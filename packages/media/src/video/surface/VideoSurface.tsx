/**
 * The video surface: the `expo-video` `VideoView`, bound to the
 * {@link ExpoVideoController}. Cross-platform — `expo-video` resolves to its
 * native `VideoView` on device and to its `.web` `VideoView` (an `HTMLVideoElement`
 * wrapper) in the browser, so this one file drives both.
 *
 * The view (not the player) owns fullscreen and Picture-in-Picture on both
 * platforms, so we register the view ref as the controller's view handle and
 * forward the view's fullscreen/PiP callbacks back into the controller. Sidecar
 * caption files (`textTracks`) are pushed into the controller, which fetches,
 * parses, and paints them with the kit's own overlay.
 *
 * NATIVE, because this ONE view is re-parented into every player it plays for:
 *
 *  - Android renders it on a `TextureView`. A `SurfaceView` punches a hole in the
 *    window each time it attaches, a black flash over the incoming player's
 *    poster on every handoff; a `TextureView` also takes the view's opacity,
 *    which the next point relies on.
 *  - It stays transparent (frame and backdrop) from a source swap until the new
 *    source's first frame. Until then the view still holds the previous clip's
 *    last frame (iOS keeps the old item up while the new asset loads; a
 *    `TextureView` keeps its last buffer), which would show in the new player's
 *    frame. Hidden, what the player's frame has under the surface shows instead:
 *    its poster layer, or the app's own cover behind a transparent frame.
 */
import "../../shared/expo-globals";

import * as React from "react";

import { isWeb } from "@knitui/core";
import { VideoView, type VideoViewProps } from "@knitui/media/native/video";

import { type ExpoVideoController } from "../controller/expo-controller";
import { VideoSurfaceFrame } from "../Video.shared";
import type { VideoSurfaceProps } from "./VideoSurface.shared";

/** Fill the teleport host on both platforms (RN flex box + web absolute box). */
export const SURFACE_FILL = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: "100%",
  height: "100%",
} as const;

/** The surface while it has no frame of the current source (see the file header). */
const HIDDEN = { opacity: 0 } as const;

const alwaysShown = (): boolean => true;
const subscribeNever = (): (() => void) => () => {};

export function VideoSurface(props: VideoSurfaceProps): React.ReactElement {
  const {
    controller,
    contentFit,
    nativeControls = false,
    allowsPictureInPicture = true,
    textTracks,
    crossOrigin,
    frameProps,
  } = props;
  const expo = controller as ExpoVideoController;
  const viewRef = React.useRef<VideoView | null>(null);

  React.useEffect(() => {
    expo.attachView(viewRef.current);
    return () => expo.attachView(null);
  }, [expo]);

  // Register the sidecar caption files with the controller (it owns the
  // fetch/parse + overlay pipeline on every platform now).
  React.useEffect(() => {
    expo.setTextTracks(textTracks ?? []);
  }, [expo, textTracks]);

  // Web: a source change clears the element, so there is no stale frame to hide.
  const showsFrame = React.useSyncExternalStore(
    isWeb ? subscribeNever : expo.subscribeFrame,
    isWeb ? alwaysShown : () => expo.showsFrame,
    alwaysShown,
  );

  const fullscreenOptions: VideoViewProps["fullscreenOptions"] = { enable: true };

  return (
    // Hidden frame and all: its black backdrop would cover the poster just the same.
    <VideoSurfaceFrame {...frameProps} {...(showsFrame ? null : HIDDEN)}>
      <VideoView
        ref={viewRef}
        player={expo.player}
        style={SURFACE_FILL}
        contentFit={contentFit}
        surfaceType="textureView"
        crossOrigin={crossOrigin}
        nativeControls={nativeControls}
        allowsPictureInPicture={allowsPictureInPicture}
        fullscreenOptions={fullscreenOptions}
        onFullscreenEnter={() => expo.notifyFullscreen(true)}
        onFullscreenExit={() => expo.notifyFullscreen(false)}
        onPictureInPictureStart={() => expo.notifyPictureInPicture(true)}
        onPictureInPictureStop={() => expo.notifyPictureInPicture(false)}
        onFirstFrameRender={() => expo.notifyFirstFrame()}
      />
    </VideoSurfaceFrame>
  );
}
