/**
 * `<MediaProvider>` with the platform flag flipped to native (rendered through
 * react-native-web, so the DOM stands in for the native view tree).
 *
 * The bugs these pin down:
 *  - Stopping the last player unmounted the portal whose content sat in that
 *    player's frame, and Fabric crashes on iOS unmounting a view that is mounted
 *    in a different parent. On native the surfaces now live as long as the
 *    provider: the SAME `<video>` node survives the last player going away.
 *  - The ONE shared surface arrives in a player's frame still showing the
 *    previous clip's last frame. It stays transparent from the source swap until
 *    the new source's first frame.
 */
import * as React from "react";

import { act, render } from "@testing-library/react";

import { Provider } from "@knitui/core";

import { styleTextOf } from "../__tests__/css-rules.test.helper";
import type { ExpoVideoController } from "../video/controller/expo-controller";
import { getSharedVideoSession } from "../video/session/video-engine";
import { MediaProvider } from "./MediaProvider";

jest.mock("@knitui/core", () => ({ ...jest.requireActual("@knitui/core"), isWeb: false }));

/** The props the surface last rendered its `VideoView` with. */
const viewProps: { current: Record<string, unknown> | null } = { current: null };
jest.mock("@knitui/media/native/video", () => {
  const actual = jest.requireActual("@knitui/media/native/video");
  const { createElement, forwardRef } = jest.requireActual("react");
  const VideoView = forwardRef((props: Record<string, unknown>, ref: unknown) => {
    viewProps.current = props;
    return createElement(actual.VideoView, { ...props, ref });
  });
  return { ...actual, VideoView };
});

const VIDEO_SRC = "https://example.com/clip.mp4";

function renderIdle(): ReturnType<typeof render> {
  return render(
    <Provider forceColorScheme="light">
      <MediaProvider>
        <div />
      </MediaProvider>
    </Provider>,
  );
}

/** Whether an ancestor of `el` (inside the surface) carries `opacity: 0`. */
function isHidden(el: Element): boolean {
  for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
    if (/opacity:\s*0(?![.\d])/.test(styleTextOf(n))) return true;
  }
  return false;
}

const flush = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

describe("<MediaProvider> (native)", () => {
  it("keeps the shared surface mounted while no player is active", () => {
    renderIdle();
    expect(document.querySelectorAll("video")).toHaveLength(1);
  });

  it("does not unmount the surface when the last player goes away", () => {
    renderIdle();
    const { session } = getSharedVideoSession();

    act(() => {
      session.register("p1", { source: VIDEO_SRC });
      session.activate("p1");
    });
    const playing = document.querySelector("video");
    expect(playing).not.toBeNull();
    act(() => session.unregister("p1"));

    expect(session.activeId).toBeNull();
    expect(playing!.isConnected).toBe(true);
    expect(document.querySelector("video")).toBe(playing);
  });

  it("hides the surface from a source swap until the new source's first frame", async () => {
    renderIdle();
    const { session } = getSharedVideoSession();
    const controller = session.controller as ExpoVideoController;
    const video = document.querySelector("video")!;
    expect(isHidden(video)).toBe(false);

    await act(async () => {
      session.register("p1", { source: VIDEO_SRC });
      session.activate("p1");
    });
    expect(isHidden(video)).toBe(true);

    // The swap lands, the view draws the new item.
    await act(flush);
    act(() => (viewProps.current?.onFirstFrameRender as () => void)());
    expect(isHidden(video)).toBe(false);
    expect(controller.showsFrame).toBe(true);

    act(() => session.unregister("p1"));
  });

  it("renders the shared view on a TextureView (Android: no hole punched per handoff)", () => {
    renderIdle();
    expect(viewProps.current?.surfaceType).toBe("textureView");
  });
});
