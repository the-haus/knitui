/**
 * `<MediaProvider>` — the single provider for the whole media kit.
 *
 * Mount it ONCE near the app root. It owns the two shared engines (one real
 * `<audio>`, one real `<video>`) and renders BOTH real elements as surfaces that
 * are teleported — via the kit `Portal`, which re-parents the live node rather
 * than re-rendering it — into whichever player is currently active. Switching the
 * active player moves the SAME element, so playback never reloads, and there is
 * only ever one `<audio>` / one `<video>` in the tree.
 *
 * This generalizes the old per-domain `VideoEngineProvider` to cover audio too,
 * so audio + video share one provider and one source of current media state
 * ({@link useMediaState}).
 */
import * as React from "react";

import { Box, Portal } from "@knitui/components";
import { isWeb } from "@knitui/core";

import type { ExpoAudioController } from "../audio/controller/expo-controller";
import { AudioStatusBridge } from "../audio/session/AudioStatusBridge";
import { AudioSurface } from "../audio/surface/AudioSurface";
import type { VideoSurfaceConfig } from "../video/hooks/useVideoController.shared";
import { SURFACE_FILL, VideoSurface } from "../video/surface/VideoSurface";
import { audioHostName, MediaContext, type MediaEngines, videoHostName } from "./context";
import { getSharedMediaEngines } from "./shared-engines";

export interface MediaProviderProps {
  children: React.ReactNode;
  /**
   * Let only one thing be heard at a time: audible playback starting in audio
   * pauses video, and the other way round. A muted video never takes over. Turn
   * it off to mix the two yourself. Default `true`.
   */
  exclusive?: boolean;
}

/** The slice of a session this provider tracks: its active player id, reactively. */
interface ActiveIdSession {
  subscribe(listener: () => void): () => void;
  readonly activeId: string | null;
}

/** Subscribe to a session's active-player id (which host to teleport into). */
function useActiveId(session: ActiveIdSession): string | null {
  return React.useSyncExternalStore(
    React.useCallback((l) => session.subscribe(l), [session]),
    () => session.activeId,
    () => session.activeId,
  );
}

export function MediaProvider({
  children,
  exclusive = true,
}: MediaProviderProps): React.ReactElement {
  // Resolve the PROCESS-WIDE engines, never per-provider instances. There is one
  // real `<audio>` / one real `<video>` per process, period — so the engines are
  // module singletons and the provider only PUBLISHES them, it does not own their
  // lifecycle. This matters for three reasons, all of which previously spawned a
  // second, competing player (the "I hear two audios" / "chrome frozen" bugs):
  //
  //   1. StrictMode (and Next.js dev) double-invokes a `useState` initializer, so a
  //      `createAudioEngine()` there built TWO players and orphaned one, never
  //      disposed. The singleton getters are idempotent — the second call returns
  //      the same instance.
  //   2. Two `<MediaProvider>`s (nested, or one per screen) each minted their own
  //      engine; now they share the one instance.
  //   3. `useAudioEngine()` falls back to `getSharedAudioSession()` when a consumer
  //      sits outside any provider. With a per-provider engine that fallback was a
  //      DIFFERENT object, so the stray consumer drove a second player while the
  //      chrome watched the first. Provider-engine ≡ fallback-engine now.
  //
  // Because the engines are process-global, the provider does NOT dispose them on
  // unmount — tearing them down on a StrictMode unmount left the controllers deaf
  // (subscriptions gone) and froze the chrome at 0:00 across the remount.
  const engines = React.useMemo<MediaEngines>(() => getSharedMediaEngines(), []);

  // The hub is process-wide like the engines, so the last provider to render
  // decides. Assigned in an effect: a render must not write to shared state.
  React.useEffect(() => {
    engines.hub.exclusive = exclusive;
  }, [engines, exclusive]);

  // Track each session's active player so we know which host to teleport into.
  const audioActiveId = useActiveId(engines.audio.session);
  const videoActiveId = useActiveId(engines.video.session);

  // NATIVE: the parking box and both portals live as long as the provider, and an
  // idle portal names no host. Unmounting a portal whose content is teleported
  // into a player's frame crashes Fabric on iOS ("Attempt to unmount a view which
  // is mounted inside a different view"), and that is what stopping the last
  // player did. WEB: mounted only while a player is active, because the video
  // surface reads `document` and must never render on the server.
  const mountSurfaces = !isWeb || audioActiveId !== null || videoActiveId !== null;

  const videoSurface = videoActiveId
    ? (engines.video.session.getConfig(videoActiveId)?.surface as VideoSurfaceConfig | undefined)
    : undefined;

  return (
    <MediaContext.Provider value={engines}>
      {children}

      {/* Drive the shared audio player's status from a commit-phase hook — the
          controller's imperative listener doesn't fire on iOS (see AudioStatusBridge). */}
      <AudioStatusBridge controller={engines.audio.session.controller as ExpoAudioController} />

      {/* The surfaces sit in a hidden, zero-size box. A teleported surface is
          re-parented into its player's host and the box doesn't touch it; but
          while that host is missing (its screen is frozen in a navigation stack,
          or it hasn't mounted yet), teleport leaves the content in place, and in
          place used to mean the top of the app, drawn over whatever screen was in
          front. Parked here it stays mounted but out of sight until the host is
          back. On web an idle provider renders none of this (see `mountSurfaces`).
          `collapsable={false}`: the box is the surfaces' native parent, never
          flattened away. */}
      {mountSurfaces ? (
        <Box
          position="absolute"
          width={0}
          height={0}
          overflow="hidden"
          pointerEvents="none"
          collapsable={false}
        >
          {/* Audio has no element to teleport (expo-audio owns its own); the surface
          is an inert no-op, kept for symmetry with the video teleport. */}
          {audioActiveId || !isWeb ? (
            <Portal hostName={audioActiveId ? audioHostName(audioActiveId) : undefined}>
              <AudioSurface controller={engines.audio.session.controller} />
            </Portal>
          ) : null}

          {/* The single shared <video> teleports into the active video player's frame. */}
          {videoActiveId || !isWeb ? (
            <Portal hostName={videoActiveId ? videoHostName(videoActiveId) : undefined}>
              <VideoSurface
                controller={engines.video.session.controller}
                contentFit={videoSurface?.contentFit ?? "contain"}
                nativeControls={videoSurface?.nativeControls}
                allowsPictureInPicture={videoSurface?.allowsPictureInPicture}
                textTracks={videoSurface?.textTracks}
                crossOrigin={videoSurface?.crossOrigin}
                frameProps={SURFACE_FILL}
              />
            </Portal>
          ) : null}
        </Box>
      ) : null}
    </MediaContext.Provider>
  );
}
