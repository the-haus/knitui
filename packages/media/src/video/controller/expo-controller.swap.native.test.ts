/**
 * The NATIVE source swap, run here with the platform flag flipped and a fake
 * player that behaves like iOS: `replaceAsync` loads the new asset first and only
 * then swaps the item, while `play()`, `replay()` and a seek act on the spot, on
 * whatever item is in the player.
 *
 * The bug these pin down: in the shared session every handoff replaces the
 * source and plays (or replays, or seeks to where the player left off) in the
 * same breath. Those commands reached the OLD item, so the incoming player
 * started the previous clip from 0, with its sound, until the load landed.
 *
 * Also here: the "frame shown" signal the shared surface hides behind, so the
 * previous clip's last frame never shows in the incoming player's frame.
 */
import type { VideoPlayer } from "@knitui/media/native/video";

import { ExpoVideoController, type ExpoVideoViewHandle } from "./expo-controller";

jest.mock("@knitui/core", () => ({ ...jest.requireActual("@knitui/core"), isWeb: false }));

/** What a command reached: the item in the player at the time. */
interface Hit {
  command: "play" | "replay" | "seek";
  item: string;
  at?: number;
}

/** iOS-like: the item changes only when the load resolves. */
class SwappingPlayer {
  status = "readyToPlay";
  playing = false;
  currentTime = 0;
  duration = 30;
  bufferedPosition = -1;
  volume = 1;
  muted = false;
  playbackRate = 1;
  loop = false;
  isLive = false;
  timeUpdateEventInterval = 0;
  subtitleTrack: unknown = null;
  audioTrack: unknown = null;

  /** The item in the player: what a command acts on. */
  item = "old";
  hits: Hit[] = [];
  private loads: Array<{ uri: string; land: () => void; fail: (e: Error) => void }> = [];
  private listeners = new Map<string, Array<(payload: unknown) => void>>();

  play(): void {
    this.hits.push({ command: "play", item: this.item });
    this.playing = true;
  }
  pause(): void {
    this.playing = false;
  }
  replay(): void {
    this.hits.push({ command: "replay", item: this.item });
    this.currentTime = 0;
    this.playing = true;
  }

  replaceAsync(source: { uri?: string } | string | null): Promise<void> {
    const uri = typeof source === "string" ? source : (source?.uri ?? "none");
    return new Promise<void>((resolve, reject) => {
      this.loads.push({
        uri,
        land: () => {
          this.item = uri;
          resolve();
        },
        fail: reject,
      });
    });
  }

  /** Let the oldest outstanding load land. */
  async landNext(): Promise<void> {
    this.loads.shift()?.land();
    await flush();
  }

  async failNext(): Promise<void> {
    this.loads.shift()?.fail(new Error("load failed"));
    await flush();
  }

  addListener(event: string, cb: (payload: unknown) => void): { remove(): void } {
    const existing = this.listeners.get(event) ?? [];
    existing.push(cb);
    this.listeners.set(event, existing);
    return {
      remove: () => {
        this.listeners.set(
          event,
          (this.listeners.get(event) ?? []).filter((l) => l !== cb),
        );
      },
    };
  }

  emit(event: string, payload: unknown): void {
    for (const l of this.listeners.get(event) ?? []) l(payload);
  }
}

const VIEW: ExpoVideoViewHandle = {
  enterFullscreen: async () => {},
  exitFullscreen: async () => {},
  startPictureInPicture: async () => {},
  stopPictureInPicture: async () => {},
};

const flush = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

function make(): { player: SwappingPlayer; controller: ExpoVideoController } {
  const player = new SwappingPlayer();
  // `currentTime` is what the controller seeks through: record each seek with
  // the item it reached.
  let time = 0;
  Object.defineProperty(player, "currentTime", {
    get: () => time,
    set: (value: number) => {
      time = value;
      if (value > 0) player.hits.push({ command: "seek", item: player.item, at: value });
    },
  });
  const controller = new ExpoVideoController(player as unknown as VideoPlayer);
  controller.attachView(VIEW);
  return { player, controller };
}

describe("ExpoVideoController source swap (native)", () => {
  it("starts a play() asked for mid-swap on the NEW item, not the old one", async () => {
    const { player, controller } = make();

    void controller.replace("new");
    controller.play();
    expect(player.hits).toEqual([]);
    // The snapshot still says what was asked for.
    expect(controller.state.playing).toBe(true);

    await player.landNext();
    expect(player.hits).toEqual([{ command: "play", item: "new" }]);
  });

  it("holds a replay() mid-swap: the new item starts from 0 once it is in", async () => {
    const { player, controller } = make();

    void controller.replace("new");
    controller.replay();
    expect(player.hits).toEqual([]);

    await player.landNext();
    expect(player.hits).toEqual([{ command: "play", item: "new" }]);
  });

  it("holds the play an attaching view re-applies mid-swap", async () => {
    const { player, controller } = make();
    controller.play();
    player.hits = [];

    void controller.replace("new");
    controller.attachView(null);
    controller.attachView(VIEW);
    expect(player.hits).toEqual([]);

    await player.landNext();
    expect(player.hits).toEqual([{ command: "play", item: "new" }]);
  });

  it("applies a seek asked for mid-swap (a resume position) to the new item", async () => {
    const { player, controller } = make();

    // The session's handoff: replace, seek to where the player left off, play.
    void controller.replace("new");
    controller.seekTo(12);
    controller.play();
    expect(player.hits).toEqual([]);
    expect(controller.state.currentTime).toBe(12);

    await player.landNext();
    expect(player.hits).toEqual([
      { command: "seek", item: "new", at: 12 },
      { command: "play", item: "new" },
    ]);
  });

  it("drops a pending seek when a replay() follows it", async () => {
    const { player, controller } = make();

    void controller.replace("new");
    controller.seekTo(12);
    controller.replay();

    await player.landNext();
    expect(player.hits).toEqual([{ command: "play", item: "new" }]);
  });

  it("lets the newest replace() own the swap: only its source is started", async () => {
    const { player, controller } = make();

    void controller.replace("b");
    controller.play();
    void controller.replace("c");

    // b lands first: c is still loading, so nothing may start on b.
    await player.landNext();
    expect(player.hits).toEqual([]);

    await player.landNext();
    expect(player.hits).toEqual([{ command: "play", item: "c" }]);
  });

  it("starts nothing when the load fails", async () => {
    const { player, controller } = make();

    void controller.replace("new");
    controller.play();
    await player.failNext();

    expect(player.hits).toEqual([]);
    expect(controller.state.status).toBe("error");
  });

  it("plays at once outside a swap", async () => {
    const { player, controller } = make();
    void controller.replace("new");
    await player.landNext();

    controller.play();
    expect(player.hits).toEqual([{ command: "play", item: "new" }]);
  });

  describe("frame shown", () => {
    it("drops when a swap starts and rises on the new item's first frame", async () => {
      const { player, controller } = make();
      const changes = jest.fn();
      controller.subscribeFrame(changes);
      expect(controller.showsFrame).toBe(true);

      void controller.replace("new");
      expect(controller.showsFrame).toBe(false);

      // A frame reported mid-swap is the old item's.
      controller.notifyFirstFrame();
      expect(controller.showsFrame).toBe(false);

      await player.landNext();
      expect(controller.showsFrame).toBe(false);
      controller.notifyFirstFrame();
      expect(controller.showsFrame).toBe(true);
      expect(changes).toHaveBeenCalledTimes(2);
    });

    it("rises when the new item ticks past 0, even with no frame event", async () => {
      const { player, controller } = make();

      void controller.replace("new");
      // A tick of the old item mid-swap does not count.
      player.emit("timeUpdate", { currentTime: 3, bufferedPosition: 4 });
      expect(controller.showsFrame).toBe(false);

      await player.landNext();
      player.emit("statusChange", { status: "readyToPlay" });
      player.emit("timeUpdate", { currentTime: 0, bufferedPosition: 1 });
      expect(controller.showsFrame).toBe(false);
      player.emit("timeUpdate", { currentTime: 0.25, bufferedPosition: 1 });
      expect(controller.showsFrame).toBe(true);
    });

    it("does not rise on a seek alone", async () => {
      const { player, controller } = make();
      void controller.replace("new");
      await player.landNext();
      player.emit("statusChange", { status: "readyToPlay" });

      controller.seekTo(10);
      expect(controller.showsFrame).toBe(false);
    });

    it("stops notifying once unsubscribed", () => {
      const { controller } = make();
      const changes = jest.fn();
      const off = controller.subscribeFrame(changes);
      off();
      void controller.replace("new");
      expect(changes).not.toHaveBeenCalled();
    });
  });
});
