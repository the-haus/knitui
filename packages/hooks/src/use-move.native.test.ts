import { renderHook } from "@testing-library/react";

import { useMove } from "./use-move.native";
import type { MovePosition, UseMoveHandlers } from "./use-move.shared";

/**
 * The native axis lock: a slider in a scrolling list must not move when the
 * list is scrolled by a thumb that lands on it. The track is 200 wide at x 100.
 */
function setup(handlers: UseMoveHandlers = {}) {
  const positions: MovePosition[] = [];
  const events: string[] = [];
  const { result } = renderHook(() =>
    useMove((p) => positions.push(p), {
      ...handlers,
      onScrubStart: () => events.push("start"),
      onScrubEnd: () => events.push("end"),
    }),
  );
  const { ref, rootProps } = result.current;
  (ref as { current: unknown }).current = {
    measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) =>
      cb(100, 50, 200, 40),
  };
  const at = (pageX: number, pageY: number) => ({ nativeEvent: { pageX, pageY } });
  return { positions, events, props: rootProps, at };
}

describe("useMove (native) axis lock", () => {
  it("a drag across the track changes nothing and lets the scroll view take it", () => {
    const { positions, events, props, at } = setup({ axis: "x" });
    props.onResponderGrant?.(at(200, 70));
    props.onResponderMove?.(at(202, 90));
    props.onResponderMove?.(at(210, 200));
    expect(props.onResponderTerminationRequest?.()).toBe(true);
    props.onResponderRelease?.(at(210, 200));
    expect(positions).toEqual([]);
    expect(events).toEqual([]);
  });

  it("a drag along the track scrubs and holds the touch", () => {
    const { positions, events, props, at } = setup({ axis: "x" });
    props.onResponderGrant?.(at(200, 70));
    props.onResponderMove?.(at(203, 71));
    expect(positions).toEqual([]);
    props.onResponderMove?.(at(250, 72));
    expect(props.onResponderTerminationRequest?.()).toBe(false);
    props.onResponderRelease?.(at(300, 72));
    expect(positions.map((p) => p.x)).toEqual([0.75, 1]);
    expect(events).toEqual(["start", "end"]);
  });

  it("a tap sets the value where it landed", () => {
    const { positions, events, props, at } = setup({ axis: "x" });
    props.onResponderGrant?.(at(150, 70));
    props.onResponderRelease?.(at(151, 70));
    expect(positions.map((p) => p.x)).toEqual([0.25]);
    expect(events).toEqual(["start", "end"]);
  });

  it("without an axis every move tracks, as before", () => {
    const { positions, props, at } = setup();
    props.onResponderGrant?.(at(200, 70));
    props.onResponderMove?.(at(200, 80));
    expect(props.onResponderTerminationRequest?.()).toBe(false);
    expect(positions.length).toBe(2);
  });
});
