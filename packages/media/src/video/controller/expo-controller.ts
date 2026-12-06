import { isWeb } from "@knitui/core";
/**
 * The {@link VideoController} backend over an `expo-video` `VideoPlayer`. This is
 * cross-platform: `expo-video` resolves to its native module on device and to its
 * `.web` backend (an `HTMLVideoElement` + the web `VideoView`) in the browser, so
 * the same wrapper drives both — there is no hand-written web player anymore.
 *
 * The player is created and disposed by the engine / hook; this controller only
 * wraps it, binds its events, and maps them onto the shared snapshot. Fullscreen
 * and Picture-in-Picture live on the `VideoView` (not the player) on both
 * platforms, so the surface registers a view handle and forwards the view's
 * fullscreen/PiP callbacks back in via {@link notifyFullscreen} /
 * {@link notifyPictureInPicture}.
 */
import type {
  AudioTrack as ExpoAudioTrack,
  SubtitleTrack as ExpoSubtitleTrack,
  VideoSource as ExpoVideoSource,
  VideoPlayer,
} from "@knitui/media/native/video";

import { clampSeekTarget, clampVolume, StallWatch } from "../../core/playback";
import { SamplePump } from "../../core/sample-pump";
import { ScreenWakeLock } from "../../core/wake-lock";
import { STREAM_STALL_MESSAGE, STREAM_STALL_TIMEOUT_MS } from "../../shared";
import { type Cue, NATIVE_CAPABILITIES, resolveWebRuntimeCapabilities } from "../engine";
import { withPreloadCache } from "../session/preload";
import type {
  AudioTrack,
  SubtitleTrack,
  VideoCapabilities,
  VideoControllerState,
  VideoEventType,
  VideoPlaybackOptions,
  VideoPlayerConfig,
  VideoSource,
  VideoTextTrack,
  VideoTrack,
} from "../types";
import { type CaptionHost, ensureCuesLoaded, updateActiveCue } from "./expo-captions";
import {
  bindExpoEvents,
  type ExpoEventHost,
  mapStatus,
  toVideoError,
  trackId,
} from "./expo-events";
import { BaseVideoController } from "./video-controller-base";

/** Minimal handle the `VideoView` exposes for fullscreen / PiP control. */
export interface ExpoVideoViewHandle {
  enterFullscreen(): Promise<void>;
  exitFullscreen(): Promise<void>;
  startPictureInPicture(): Promise<void>;
  stopPictureInPicture(): Promise<void>;
}

interface ExpoSubscription {
  remove(): void;
}

const DEFAULT_TIME_UPDATE_INTERVAL = 0.25;

export class ExpoVideoController extends BaseVideoController {
  // On web, refine the browser baseline with the live runtime probes (PiP /
  // fullscreen availability, the mobile-Safari volume lock); native exposes the
  // full expo-video feature set.
  readonly capabilities: VideoCapabilities = isWeb
    ? resolveWebRuntimeCapabilities()
    : NATIVE_CAPABILITIES;

  /** The wrapped expo-video player. Read by the surface to bind the view. */
  readonly player: VideoPlayer;
  private view: ExpoVideoViewHandle | null = null;
  private subscriptions: ExpoSubscription[] = [];
  /** id → expo track object, so we can select by our string id. */
  private subtitleById = new Map<string, ExpoSubtitleTrack>();
  private audioById = new Map<string, ExpoAudioTrack>();
  /** Subtitle tracks embedded in the manifest (from expo `sourceLoad`). */
  private embeddedSubtitles: SubtitleTrack[] = [];

  /* Custom caption pipeline (external sidecar `textTracks`) ------------------ */
  /** synthetic id (`custom:N`) → the sidecar track descriptor. */
  private customTrackById = new Map<string, VideoTextTrack>();
  /** synthetic id → parsed cues (lazily fetched on first selection). */
  private captionCuesById = new Map<string, Cue[]>();
  private textTracks: VideoTextTrack[] = [];
  /** The selected custom track id, or `null` when a custom track isn't active. */
  private activeCustomId: string | null = null;
  /** Generation counter so a slow cue fetch can't apply after switching away. */
  private loadToken = 0;
  /** Whether the one-time default-track auto-selection has run. */
  private autoSelectDone = false;

  /** The last source loaded, for `retry()`. */
  private lastSource: VideoSource;
  /**
   * NATIVE: the `replace()` still swapping its source in, `null` when none is.
   *
   * The native players load the new asset BEFORE they swap the item (iOS
   * `replaceAsync` awaits the asset, then replaces the `AVPlayerItem`), while
   * `play()`, `replay()` and a seek act on the spot, on whatever item is in the
   * player: the OLD one. In the shared session that is every handoff (activating
   * a player replaces the source, applies its config, seeks to where it left off
   * and plays, in one breath), so the incoming player used to start the PREVIOUS
   * clip from 0, with its sound, in its own frame until the load landed, and its
   * resume position was spent on the old item. While a swap is in flight those
   * commands only record what was asked; {@link replace} applies them to the new
   * item once the player has it. The web backend swaps `src` synchronously, so
   * there is no old item to act on there.
   */
  private swap: object | null = null;
  /** NATIVE: a seek asked for mid-swap, applied to the new item once it is in. */
  private pendingSeek: number | null = null;
  /**
   * NATIVE: whether the view shows THIS source's own picture. Dropped when
   * {@link replace} starts a swap and raised by the new item's first frame (the
   * surface's `onFirstFrameRender`, see {@link notifyFirstFrame}) or by the clip
   * moving past 0 once the swap has landed. Until then the view still holds the
   * previous source's last frame (iOS keeps the old item up while the new asset
   * loads; an Android `TextureView` keeps its last buffer), so the shared surface
   * keeps itself transparent until then.
   * Always `true` on web, where a source change clears the element.
   */
  private frameShown = true;
  private readonly frameListeners = new Set<() => void>();
  /** WEB: the screen wake lock behind `keepAwake` (native players hold their own). */
  private readonly wakeLock = isWeb ? new ScreenWakeLock() : null;
  /**
   * The sampling loop over the video's audio, the same one the audio controller
   * runs: it pulls the newest window from the player's tap once per display frame,
   * and only while a `sampleUpdate` listener is attached.
   */
  private readonly samplePump = new SamplePump(
    (target) => this.player.readAudioSamples(target),
    () => this.hasListeners("sampleUpdate"),
    () => this._state.currentTime,
    (sample) => this.emitSample(sample),
  );

  /**
   * The standing PLAY INTENT: whether playback has been asked for, independent of
   * whether it took. Set by `play`/`replay`, cleared by `pause`.
   *
   * It exists because a play call can be silently dropped. `expo-video`'s web
   * backend applies `play()` by iterating the `HTMLVideoElement`s currently
   * MOUNTED into the player, so a call made while no view is attached iterates an
   * empty set — no throw, no error status, no retry. That is not an edge case in a
   * kit whose surface is a single teleported element: it is what happens on a cold
   * mount (the call beats the view's own effect) and on every switch between
   * players in the shared session (the surface is destroyed and a NEW element is
   * built for the incoming player's frame). {@link attachView} re-applies this
   * intent, which is what makes those two cases work at all.
   */
  private wantsPlay = false;
  private readonly stallWatch = new StallWatch(STREAM_STALL_TIMEOUT_MS, () => {
    if (this._state.status !== "loading") return;
    this.setState({ status: "error", error: { message: STREAM_STALL_MESSAGE }, playing: false });
  });
  private offStallWatch: (() => void) | null = null;

  constructor(
    player: VideoPlayer,
    config: VideoPlayerConfig = {},
    initialSource: VideoSource = null,
    textTracks: VideoTextTrack[] = [],
  ) {
    super({
      volume: config.volume ?? player.volume ?? 1,
      muted: config.muted ?? player.muted ?? false,
      playbackRate: config.playbackRate ?? player.playbackRate ?? 1,
      loop: config.loop ?? player.loop ?? false,
    });
    this.player = player;
    this.lastSource = initialSource;
    player.timeUpdateEventInterval =
      config.updateInterval ?? config.timeUpdateInterval ?? DEFAULT_TIME_UPDATE_INTERVAL;
    if (config.loop != null) player.loop = config.loop;
    if (config.muted != null) player.muted = config.muted;
    if (config.volume != null) player.volume = config.volume;
    if (config.playbackRate != null) player.playbackRate = config.playbackRate;
    this.bindEvents();
    this.syncFromPlayer();
    this.setTextTracks(textTracks);
    // Through `this.play()`, not `player.play()`: a constructed-then-mounted
    // player has no view yet, so this is the canonical case of a dropped play
    // call. Recording the intent is what makes `attachView` pick it up.
    if (config.autoPlay) this.play();
  }

  /**
   * Called by the surface to register (or clear) the `VideoView` handle.
   *
   * This is also the only moment the controller learns that the thing playing its
   * media has been swapped, so it does two things beyond storing the handle:
   *
   *  1. **Detach means nothing is playing.** The surface is destroyed whenever the
   *     shared session hands the element to another player, and the outgoing
   *     element takes its playback with it while never reporting a `pause` (it is
   *     unmounted from the player first, so its events no longer count). Left
   *     alone, the snapshot keeps claiming `playing: true` over a torn-down
   *     element — and every consumer that branches on it, a play/pause toggle most
   *     of all, then does the opposite of what it should.
   *  2. **Attach re-applies the standing play intent.** See {@link wantsPlay}: a
   *     `play()` that landed before this view existed reached no element and was
   *     dropped in silence. Re-issuing it here is what lets a player mount and
   *     autoplay, and what lets playback follow the element as the session moves
   *     it from one player to the next.
   *
   * Idempotent by construction — `player.play()` on an already-playing player is a
   * no-op on both backends, and a paused intent re-applies nothing.
   */
  attachView(view: ExpoVideoViewHandle | null): void {
    this.view = view;
    if (!view) {
      this.setState({ playing: false });
      return;
    }
    if (this.wantsPlay) this.startPlayback();
  }

  /* custom captions --------------------------------------------------------- */

  /**
   * Register the external (sidecar) caption files. `expo-video` can't load these
   * itself, so we expose them as selectable subtitle tracks and render their
   * cues with our own overlay. Re-runnable: the React hook calls this whenever
   * the `textTracks` prop changes.
   */
  setTextTracks(tracks: VideoTextTrack[]): void {
    this.textTracks = tracks;
    this.customTrackById.clear();
    this.captionCuesById.clear();
    tracks.forEach((track, i) => this.customTrackById.set(`custom:${i}`, track));

    // Drop an active custom selection that no longer exists.
    if (this.activeCustomId !== null && !this.customTrackById.has(this.activeCustomId)) {
      this.activeCustomId = null;
      this.player.subtitleTrack = null;
      this.setState({ subtitleTrackId: null, activeCueText: null });
    }

    this.publishSubtitleTracks();

    // Auto-show a `default` track once, mirroring web's `<track default>`.
    if (!this.autoSelectDone && tracks.length > 0) {
      this.autoSelectDone = true;
      const defaultIndex = tracks.findIndex((t) => t.default);
      if (defaultIndex !== -1 && this._state.subtitleTrackId === null) {
        this.selectSubtitleTrack(`custom:${defaultIndex}`);
      }
    }
  }

  /** Publish the merged subtitle list (embedded + custom) into state. */
  private publishSubtitleTracks(): void {
    const custom: SubtitleTrack[] = this.textTracks.map((track, i) => ({
      id: `custom:${i}`,
      label: track.label,
      language: track.language ?? "",
      isDefault: track.default,
    }));
    const availableSubtitleTracks = [...this.embeddedSubtitles, ...custom];
    this.setState({ availableSubtitleTracks });
    this.emitEvent("tracksChange", {
      availableAudioTracks: this._state.availableAudioTracks,
      availableSubtitleTracks,
      availableVideoTracks: this._state.availableVideoTracks,
    });
  }

  /**
   * The caption-state view the sidecar pipeline (`expo-captions`) reads/writes.
   * Bound to this instance's private caption fields + state plumbing so the
   * pipeline's fetch/parse + active-cue logic can live outside the class. The
   * `activeCustomId`/`loadToken`/`state` getters read live (they change across
   * an `await` inside the pipeline), so the host can't be a flat snapshot.
   */
  private makeCaptionHost(): CaptionHost {
    /* eslint-disable @typescript-eslint/no-this-alias */
    const ctrl = this;
    /* eslint-enable @typescript-eslint/no-this-alias */
    return {
      captionCuesById: ctrl.captionCuesById,
      customTrackById: ctrl.customTrackById,
      get activeCustomId(): string | null {
        return ctrl.activeCustomId;
      },
      get loadToken(): number {
        return ctrl.loadToken;
      },
      set loadToken(value: number) {
        ctrl.loadToken = value;
      },
      get state(): VideoControllerState {
        return ctrl._state;
      },
      setState: (patch) => ctrl.setState(patch),
    };
  }

  /** Fetch + parse a custom track's cues once, then refresh the active cue. */
  private ensureCuesLoaded(id: string): Promise<void> {
    return ensureCuesLoaded(this.makeCaptionHost(), id);
  }

  /** Recompute the cue to paint from the active custom track + current time. */
  private updateActiveCue(): void {
    updateActiveCue(this.makeCaptionHost());
  }

  /* event binding ----------------------------------------------------------- */

  private bindEvents(): void {
    /* eslint-disable @typescript-eslint/no-this-alias */
    const ctrl = this;
    /* eslint-enable @typescript-eslint/no-this-alias */
    const sub = (subscription: ExpoSubscription): void => {
      this.subscriptions.push(subscription);
    };
    // The player-event wiring lives in `expo-events`; bridge it to the
    // controller's (protected) state plumbing + private hooks.
    const host: ExpoEventHost = {
      setState: (patch) => this.setState(patch),
      emitEvent: (type, payload) => this.emitEvent(type as VideoEventType, payload as never),
      updateActiveCue: () => this.updateActiveCue(),
      ingestTracks: (audio, subtitles, video) => this.ingestTracks(audio, subtitles, video),
      get wantsPlay(): boolean {
        return ctrl.wantsPlay;
      },
      clearPlayIntent: () => {
        this.wantsPlay = false;
      },
      get state(): VideoControllerState {
        return ctrl._state;
      },
    };
    bindExpoEvents(host, this.player, sub);
    if (!isWeb) {
      // The player ticking past 0 on the swapped-in item means a frame of it is
      // up, whether or not the view reported one (see `frameShown`). From the
      // player, not the snapshot: an optimistic seek moves `currentTime` too.
      sub(
        this.player.addListener("timeUpdate", ({ currentTime }) => {
          if (this.swap || currentTime <= 0 || this._state.status !== "readyToPlay") return;
          this.setFrameShown(true);
        }),
      );
    }
    if (isWeb) this.offStallWatch = this.subscribe(() => this.syncStallWatch());
  }

  private ingestTracks(
    audio: ExpoAudioTrack[],
    subtitles: ExpoSubtitleTrack[],
    video: VideoTrack[] | unknown[],
  ): void {
    this.audioById.clear();
    this.subtitleById.clear();

    const availableAudioTracks: AudioTrack[] = audio.map((t, i) => {
      const id = trackId(t, i);
      this.audioById.set(id, t);
      return { id, label: t.label, language: t.language, isDefault: t.isDefault };
    });
    this.embeddedSubtitles = subtitles.map((t, i) => {
      const id = trackId(t, i);
      this.subtitleById.set(id, t);
      return { id, label: t.label, language: t.language, isDefault: t.isDefault };
    });
    const availableVideoTracks = (video as VideoTrack[]).map((t, i): VideoTrack => ({
      id: t.id ?? `video-${i}`,
      size: t.size ?? { width: 0, height: 0 },
      averageBitrate: t.averageBitrate ?? null,
      peakBitrate: t.peakBitrate ?? null,
      frameRate: t.frameRate ?? null,
      mimeType: t.mimeType ?? null,
      videoRange: t.videoRange,
    }));

    this.setState({ availableAudioTracks, availableVideoTracks });
    // Publish the merged subtitle list (manifest-embedded + custom sidecar) and
    // emit `tracksChange`.
    this.publishSubtitleTracks();
  }

  private syncFromPlayer(): void {
    const p = this.player;
    this.setState({
      status: mapStatus(p.status),
      playing: p.playing,
      currentTime: p.currentTime,
      duration: p.duration,
      bufferedPosition: p.bufferedPosition,
      volume: p.volume,
      muted: p.muted,
      playbackRate: p.playbackRate,
      loop: p.loop,
      isLive: p.isLive,
    });
  }

  /* surface callbacks ------------------------------------------------------- */

  notifyFullscreen(fullscreen: boolean): void {
    // `fullscreenChange` fans out from the diff in `deriveEvents`.
    this.setState({ fullscreen });
  }

  notifyPictureInPicture(active: boolean): void {
    // `pictureInPictureChange` fans out from the diff in `deriveEvents`.
    this.setState({ pictureInPicture: active });
  }

  /* imperative API ---------------------------------------------------------- */

  // Each of these records the standing intent before driving the player, so a
  // call the backend drops (no element mounted yet) is re-applied the moment a
  // view attaches. See {@link wantsPlay} / {@link attachView}.
  play(): void {
    if (this._state.ended) {
      this.replay();
      return;
    }
    this.wantsPlay = true;
    if (this._state.status === "error") {
      void this.retry();
      return;
    }
    // No event follows a `play()` that lands while it's still loading.
    if (this._state.status === "loading") this.setState({ playing: true });
    this.syncStallWatch();
    this.startPlayback();
  }

  /** WEB: bound how long playback can wait on a stream that may never answer. */
  private syncStallWatch(): void {
    if (!isWeb) return;
    if (!this.wantsPlay || this._state.status !== "loading") {
      this.stallWatch.clear();
      return;
    }
    this.stallWatch.arm();
  }

  /**
   * Start the player, without leaving an unhandled rejection behind on web. expo's
   * backend discards the promise from `video.play()`, and that promise rejects
   * routinely: whenever a pause or a source change cuts it short, and whenever the
   * browser blocks autoplay. Going to the elements directly is the only way to catch
   * it, and a block is also the one case where the play intent has to be dropped.
   */
  private startPlayback(): void {
    // Mid-swap the player still holds the old item: `replace()` starts the new one.
    if (this.swap) return;
    const elements = (this.player as { _mountedVideos?: Set<HTMLVideoElement> })._mountedVideos;
    if (!isWeb || !elements) {
      this.player.play();
      return;
    }
    for (const element of elements) {
      Promise.resolve(element.play()).catch((error: unknown) => {
        if ((error as { name?: string } | null)?.name !== "NotAllowedError") return;
        this.wantsPlay = false;
        this.setState({ playing: false });
      });
    }
  }

  pause(): void {
    this.wantsPlay = false;
    this.stallWatch.clear();
    this.player.pause();
  }

  replay(): void {
    this.wantsPlay = true;
    if (isWeb) {
      this.player.currentTime = 0;
      this.setState({ currentTime: 0, ended: false });
      this.startPlayback();
      return;
    }
    if (this.swap) {
      // The new item starts from 0 anyway, once `replace()` has it in.
      this.pendingSeek = null;
      this.setState({ currentTime: 0, ended: false });
      return;
    }
    this.player.replay();
  }

  seekTo(seconds: number): void {
    if (this.swap) {
      // Not against the old item's duration, and not on the old item: held for
      // the new one (`replace()` clamps and applies it).
      this.pendingSeek = Math.max(0, seconds);
      this.setState({ currentTime: this.pendingSeek });
      return;
    }
    const target = clampSeekTarget(seconds, this.player.duration);
    this.player.currentTime = target;
    this.setState({ currentTime: target });
  }

  // No `seekBy` override: the base routes it through the clamping, optimistic
  // `seekTo` above, like every other adapter. (The removed override called the
  // raw `player.seekBy`, which skipped the [0, duration] clamp + state update.)

  setVolume(volume: number): void {
    const v = clampVolume(volume);
    this.player.volume = v;
    this.setState({ volume: v });
  }

  setMuted(muted: boolean): void {
    this.player.muted = muted;
    this.setState({ muted });
  }

  setPlaybackRate(rate: number): void {
    this.player.playbackRate = rate;
    this.setState({ playbackRate: rate });
  }

  setLoop(loop: boolean): void {
    this.player.loop = loop;
    this.setState({ loop });
  }

  protected override deriveEvents(prev: VideoControllerState, next: VideoControllerState): void {
    super.deriveEvents(prev, next);
    if (next.playing !== prev.playing) this.wakeLock?.setPlaying(next.playing);
  }

  /* first frame (native) ---------------------------------------------------- */

  /**
   * @internal NATIVE: whether the view shows the current source's own picture
   * (see {@link frameShown}). Read by the shared surface to keep a stale frame of
   * the previous source out of sight.
   */
  get showsFrame(): boolean {
    return this.frameShown;
  }

  /** @internal Subscribe to {@link showsFrame} (a `useSyncExternalStore` source). */
  subscribeFrame = (listener: () => void): (() => void) => {
    this.frameListeners.add(listener);
    return () => {
      this.frameListeners.delete(listener);
    };
  };

  /**
   * @internal The surface's `onFirstFrameRender`: the view has drawn a frame of
   * the item in the player. Mid-swap that item is the old one, so it is ignored.
   */
  notifyFirstFrame(): void {
    if (!this.swap) this.setFrameShown(true);
  }

  private setFrameShown(shown: boolean): void {
    if (this.frameShown === shown) return;
    this.frameShown = shown;
    for (const listener of this.frameListeners) listener();
  }

  private defaultBufferOptions: VideoPlayer["bufferOptions"] | null = null;

  setPlaybackOptions(options: VideoPlaybackOptions): void {
    const player = this.player;
    if (options.maxResolution !== undefined) player.maxResolution = options.maxResolution;
    if (options.backgroundPlayback !== undefined) {
      player.staysActiveInBackground = options.backgroundPlayback;
    }
    if (options.keepAwake !== undefined) {
      player.keepScreenOnWhilePlaying = options.keepAwake;
      this.wakeLock?.setWanted(options.keepAwake);
    }
    if (options.audioMixingMode !== undefined) player.audioMixingMode = options.audioMixingMode;
    const buffer = options.buffer;
    // What the player buffered with before anyone tuned it, kept for `null`.
    this.defaultBufferOptions ??= { ...player.bufferOptions };
    if (buffer === null) {
      player.bufferOptions = { ...this.defaultBufferOptions };
    } else if (buffer) {
      // The player replaces the whole record, so start from what it has.
      player.bufferOptions = {
        ...player.bufferOptions,
        ...(buffer.forwardDuration !== undefined && {
          preferredForwardBufferDuration: buffer.forwardDuration,
        }),
        ...(buffer.minForPlayback !== undefined && { minBufferForPlayback: buffer.minForPlayback }),
        ...(buffer.maxBytes !== undefined && { maxBufferBytes: buffer.maxBytes }),
        ...(buffer.prioritizeTime !== undefined && {
          prioritizeTimeOverSizeThreshold: buffer.prioritizeTime,
        }),
        ...(buffer.waitToMinimizeStalling !== undefined && {
          waitsToMinimizeStalling: buffer.waitToMinimizeStalling,
        }),
      };
    }
  }

  setSamplingEnabled(enabled: boolean): void {
    this.player.setAudioSamplingEnabled(enabled);
    if (enabled) this.samplePump.start();
    else this.samplePump.stop();
  }

  setNowPlayingEnabled(enabled: boolean): void {
    // Native-only. expo-video reads the displayed title/artist/artwork from the
    // source's `metadata`; these two player flags surface that as the OS
    // now-playing notification + lock-screen controls and keep playback alive in
    // the background. The web backend has no such concept, so skip it (assigning
    // would be a no-op at best).
    if (isWeb) return;
    this.player.showNowPlayingNotification = enabled;
    this.player.staysActiveInBackground = enabled;
  }

  selectSubtitleTrack(id: string | null): void {
    if (id !== null && this.customTrackById.has(id)) {
      // Custom sidecar track: turn off the native player subtitle (so it can't
      // double up) and drive our own overlay from the parsed cues.
      this.player.subtitleTrack = null;
      this.activeCustomId = id;
      this.setState({ subtitleTrackId: id, activeCueText: null });
      void this.ensureCuesLoaded(id);
      return;
    }
    // Manifest-embedded track, or "off".
    this.activeCustomId = null;
    this.player.subtitleTrack = id ? (this.subtitleById.get(id) ?? null) : null;
    this.setState({ subtitleTrackId: id, activeCueText: null });
  }

  selectAudioTrack(id: string | null): void {
    this.player.audioTrack = id ? (this.audioById.get(id) ?? null) : null;
    this.setState({ audioTrackId: id });
  }

  async enterFullscreen(): Promise<void> {
    await this.view?.enterFullscreen();
  }

  async exitFullscreen(): Promise<void> {
    await this.view?.exitFullscreen();
  }

  async startPictureInPicture(): Promise<void> {
    await this.view?.startPictureInPicture();
  }

  async stopPictureInPicture(): Promise<void> {
    await this.view?.stopPictureInPicture();
  }

  async replace(source: VideoSource): Promise<void> {
    this.lastSource = source;
    // Before the state change, whose listeners may well call `play()` (on web there
    // is no swap to wait for: the element takes the new `src` on the spot).
    const swap = isWeb ? null : {};
    if (swap) {
      // A new token even for the same source: the newest call owns the swap.
      this.swap = swap;
      this.pendingSeek = null;
    }
    this.setState({
      status: "loading",
      currentTime: 0,
      duration: 0,
      bufferedPosition: -1,
      ended: false,
      error: null,
    });
    if (swap) {
      this.setFrameShown(false);
      await this.loadAsync(source);
      // A newer `replace()` has taken over; it applies what was asked meanwhile.
      if (this.swap !== swap) return;
      this.swap = null;
      const seek = this.pendingSeek;
      this.pendingSeek = null;
      if (seek !== null && this._state.status !== "error") this.seekTo(seek);
    } else {
      await this.loadAsync(source);
    }
    // A play asked for while this source was still loading has been cut short by
    // the load itself: on web `video.play()` rejects ("interrupted by a new load
    // request") and nothing starts it again. That is every switch between two
    // players that share the engine: activating one swaps the source and plays in
    // the same breath. The intent still stands, so start it now that there is
    // something to play. A newer `replace()` or a pause has changed the intent or
    // the source, and then this one stays out of it.
    if (this.wantsPlay && this.lastSource === source && this._state.status !== "error") {
      this.startPlayback();
    }
  }

  async retry(): Promise<void> {
    // Pick up where it failed, and keep playing if that's what it was doing.
    const resumeAt = this._state.currentTime;
    this.setState({ status: "loading", error: null, ended: false });
    await this.loadAsync(this.lastSource);
    if (this._state.status === "error") return;
    if (resumeAt > 0) this.player.currentTime = resumeAt;
    if (this.wantsPlay) this.startPlayback();
  }

  /**
   * Swap the player source, turning a rejected `replaceAsync` into the normal
   * error status + `error` event instead of an unhandled promise rejection
   * (callers fire these as `void controller.replace(...)` / `retry()`).
   */
  private async loadAsync(source: VideoSource): Promise<void> {
    try {
      // A preloaded source is read back from the cache its preload filled.
      await this.player.replaceAsync(withPreloadCache(source) as ExpoVideoSource);
    } catch (err) {
      // The `error` + `statusChange` events fan out from the diff in
      // BaseMediaController.deriveEvents — just set the error status.
      this.setState({ status: "error", error: toVideoError(err) });
    }
  }

  override dispose(): void {
    this.samplePump.stop();
    this.wakeLock?.dispose();
    this.stallWatch.clear();
    this.offStallWatch?.();
    this.offStallWatch = null;
    for (const subscription of this.subscriptions) subscription.remove();
    this.subscriptions = [];
    this.view = null;
    this.swap = null;
    this.pendingSeek = null;
    this.frameListeners.clear();
    // Drop the play intent with the controller, so a view attaching to a disposed
    // controller can't resurrect playback.
    this.wantsPlay = false;
    // Invalidate any in-flight cue fetch and drop the caches.
    this.loadToken++;
    this.customTrackById.clear();
    this.captionCuesById.clear();
    // The player itself is owned/released by the useVideoPlayer hook.
    super.dispose();
  }
}
