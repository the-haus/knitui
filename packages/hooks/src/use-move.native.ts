import * as React from "react";

import type { TamaguiElement } from "@knitui/core";

import {
  clampMovePosition,
  type GestureResponderEvent,
  type MovePosition,
  type MoveRootProps,
  type UseMoveHandlers,
  type UseMoveReturn,
} from "./use-move.shared";

/** The subset of the RN host node we need — present on the View the ref lands on. */
interface MeasurableNode {
  measureInWindow?: (
    callback: (x: number, y: number, width: number, height: number) => void,
  ) => void;
}

/**
 * Track touch dragging over an element and report the normalized `[0, 1]`
 * position. Native implementation — mirrors Mantine's `useMove` and the web
 * counterpart in `use-move.ts`.
 *
 * Uses the React Native gesture-responder system: spread the returned
 * `rootProps` onto the move area so it captures the touch, and the responder is
 * held for the whole drag so moves outside still track.
 *
 * Position is derived from the touch's window-absolute `pageX`/`pageY` against
 * the move area's measured window origin — exactly like the web side reads
 * `clientX - getBoundingClientRect().left`. We deliberately do NOT use
 * `locationX`/`locationY`: RN reports those relative to whatever child the touch
 * is currently over, so as the finger passes over the thumb/marks the value
 * snaps toward that child's origin — the "flickers and jumps left" bug.
 *
 * `react-native` is imported for types only — the handlers are plain props, so
 * nothing here pulls a runtime dependency into a bundle.
 */
export function useMove(
  onChange: (position: MovePosition) => void,
  handlers?: UseMoveHandlers,
): UseMoveReturn {
  const ref = React.useRef<TamaguiElement | null>(null);
  // Window-absolute origin + size of the move area, refreshed by measuring the
  // responder node. Position is `(pageX - x) / width`, mirroring the web rect.
  const rectRef = React.useRef({ x: 0, y: 0, width: 0, height: 0 });

  // Mutable mirror so the (stable) handlers never read stale callbacks.
  const stateRef = React.useRef({ onChange, handlers });
  stateRef.current = { onChange, handlers };

  const rootProps = React.useMemo<MoveRootProps>(() => {
    // Refresh the cached window rect, then run `next` once it's current. Falls
    // back to the last known rect when the node can't be measured.
    const measureThen = (next: () => void): void => {
      const node = ref.current as (MeasurableNode & TamaguiElement) | null;
      if (typeof node?.measureInWindow === "function") {
        node.measureInWindow((x, y, width, height) => {
          rectRef.current = { x, y, width, height };
          next();
        });
      } else {
        next();
      }
    };

    const positionFromPage = (pageX: number, pageY: number): MovePosition => {
      const { x, y, width, height } = rectRef.current;
      return clampMovePosition({
        x: width ? (pageX - x) / width : 0,
        y: height ? (pageY - y) / height : 0,
      });
    };

    const emit = (event: GestureResponderEvent): void => {
      const { pageX, pageY } = event.nativeEvent;
      stateRef.current.onChange(positionFromPage(pageX, pageY));
    };

    // An axis-locked drag (`handlers.axis`) holds its first moves until it
    // knows which way it goes: along the track it scrubs, across it is a
    // scroll that started on the slider, which then changes nothing and lets
    // the scroll view take the touch. A list of sliders scrolled by a thumb
    // used to nudge whichever one the thumb landed on.
    const SLOP = 8;
    const drag = { startX: 0, startY: 0, mode: "free" as "free" | "pending" | "along" | "across" };

    return {
      onLayout: () => {
        // Pre-resolve the window origin/size so the first touch maps correctly.
        measureThen(() => {});
      },
      // Claim the gesture in the CAPTURE phase (touch-down, top-down) so the
      // slider owns it before an ancestor ScrollView's delayed content-touch /
      // pan logic can begin scrolling. Paired with the termination refusal
      // below, this lets the thumb drag freely inside a ScrollView.
      onStartShouldSetResponderCapture: () => true,
      onStartShouldSetResponder: () => true,
      onMoveShouldSetResponder: () => true,
      // Keep the responder for the whole drag so moves outside still track and
      // a parent ScrollView can never steal it mid-slide. An axis-locked drag
      // that hasn't gone along its track yet gives it up.
      onResponderTerminationRequest: () => drag.mode !== "free" && drag.mode !== "along",
      onResponderGrant: (event) => {
        // Capture coords before the async measure (the event may be recycled).
        const { pageX, pageY } = event.nativeEvent;
        if (stateRef.current.handlers?.axis) {
          drag.startX = pageX;
          drag.startY = pageY;
          drag.mode = "pending";
          measureThen(() => {});
          return;
        }
        drag.mode = "free";
        stateRef.current.handlers?.onScrubStart?.();
        // Re-measure on grant: the area may have moved (scroll, layout shift)
        // since `onLayout`, and a tap-to-set must land on the right value.
        measureThen(() => stateRef.current.onChange(positionFromPage(pageX, pageY)));
      },
      onResponderMove: (event) => {
        if (drag.mode === "across") return;
        if (drag.mode === "pending") {
          const { pageX, pageY } = event.nativeEvent;
          const dx = Math.abs(pageX - drag.startX);
          const dy = Math.abs(pageY - drag.startY);
          if (Math.max(dx, dy) < SLOP) return;
          const alongX = stateRef.current.handlers?.axis === "x";
          if (alongX ? dx < dy : dy < dx) {
            drag.mode = "across";
            return;
          }
          drag.mode = "along";
          stateRef.current.handlers?.onScrubStart?.();
        }
        emit(event);
      },
      onResponderRelease: (event) => {
        const mode = drag.mode;
        drag.mode = "free";
        if (mode === "across") return;
        if (mode === "pending") {
          // A tap: set the value where the finger landed.
          const { startX, startY } = drag;
          stateRef.current.handlers?.onScrubStart?.();
          stateRef.current.onChange(positionFromPage(startX, startY));
          stateRef.current.handlers?.onScrubEnd?.();
          return;
        }
        emit(event);
        stateRef.current.handlers?.onScrubEnd?.();
      },
      onResponderTerminate: () => {
        const mode = drag.mode;
        drag.mode = "free";
        if (mode === "free" || mode === "along") stateRef.current.handlers?.onScrubEnd?.();
      },
    };
  }, []);

  return { ref, rootProps };
}
