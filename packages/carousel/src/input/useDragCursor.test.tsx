import * as React from "react";

import { Text } from "@knitui/components";

import { Carousel, SwipeDeck } from "../index";
import { render, screen } from "../test-utils";
import type { CarouselProps } from "../types";

/**
 * The web `grabbing` affordance (`useDragCursor`). Driven through the real
 * carousel so the host element and the `enabled` wiring are covered too.
 *
 * jsdom has no `PointerEvent` constructor, so RTL's `fireEvent.pointerDown`
 * would drop `pointerType`/`button`/`clientX` (the fields the hook keys off).
 * Dispatch a plain `Event` with those fields pinned on instead.
 */
function pointer(type: string, init: Partial<PointerEvent> = {}) {
  return Object.assign(new Event(type, { bubbles: true }), {
    pointerType: "mouse",
    button: 0,
    pointerId: 1,
    clientX: 0,
    clientY: 0,
    ...init,
  });
}

function mount(props: Partial<CarouselProps<number>> = {}) {
  render(
    <Carousel
      data={[0, 1, 2]}
      itemSize={100}
      testID="carousel"
      style={{ width: 100, height: 100 }}
      renderItem={({ item }) => <Text>{`slide-${item}`}</Text>}
      {...props}
    />,
  );
  return screen.getByTestId("carousel") as HTMLElement;
}

describe("useDragCursor (web)", () => {
  it("leaves the idle cursor alone — nothing changes on hover or on a press", () => {
    const el = mount();
    expect(el.style.cursor).toBe("");

    // A press is not yet a drag, and neither is a sub-threshold twitch.
    el.dispatchEvent(pointer("pointerdown"));
    expect(el.style.cursor).toBe("");
    document.dispatchEvent(pointer("pointermove", { clientX: 3 }));
    expect(el.style.cursor).toBe("");

    // Releasing it stays a click: still no cursor change at any point.
    document.dispatchEvent(pointer("pointerup", { clientX: 3 }));
    expect(el.style.cursor).toBe("");
  });

  it("paints `grabbing` once travel passes the drag threshold, then restores it", () => {
    const el = mount();
    el.dispatchEvent(pointer("pointerdown"));
    document.dispatchEvent(pointer("pointermove", { clientX: 40 }));
    expect(el.style.cursor).toBe("grabbing");

    // Releases are heard on the document: a drag routinely ends outside the rail.
    document.dispatchEvent(pointer("pointerup", { clientX: 40 }));
    expect(el.style.cursor).toBe("");
  });

  it("restores the cursor when the gesture is cancelled", () => {
    const el = mount();
    el.dispatchEvent(pointer("pointerdown"));
    document.dispatchEvent(pointer("pointermove", { clientY: 40 }));
    expect(el.style.cursor).toBe("grabbing");
    document.dispatchEvent(pointer("pointercancel", { clientY: 40 }));
    expect(el.style.cursor).toBe("");
  });

  it("ignores moves and releases from a different pointer", () => {
    const el = mount();
    el.dispatchEvent(pointer("pointerdown", { pointerId: 1 }));
    document.dispatchEvent(pointer("pointermove", { pointerId: 7, clientX: 40 }));
    expect(el.style.cursor).toBe("");

    document.dispatchEvent(pointer("pointermove", { pointerId: 1, clientX: 40 }));
    document.dispatchEvent(pointer("pointerup", { pointerId: 7, clientX: 40 }));
    expect(el.style.cursor).toBe("grabbing");
  });

  it("leaves the cursor alone for touch/pen and for secondary buttons", () => {
    const el = mount();
    el.dispatchEvent(pointer("pointerdown", { pointerType: "touch" }));
    document.dispatchEvent(pointer("pointermove", { clientX: 40 }));
    expect(el.style.cursor).toBe("");

    el.dispatchEvent(pointer("pointerdown", { button: 2 }));
    document.dispatchEvent(pointer("pointermove", { clientX: 80 }));
    expect(el.style.cursor).toBe("");
  });

  it("cancels native drag-and-drop inside the frame (an image press must still drag the track)", () => {
    const host = mount();
    const inner = screen.getByText("slide-0");
    const e = new Event("dragstart", { bubbles: true, cancelable: true });
    inner.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
    expect(host).toBeTruthy();
  });

  it("adds no affordance when dragging is disabled", () => {
    const el = mount({ enabled: false });
    el.dispatchEvent(pointer("pointerdown"));
    document.dispatchEvent(pointer("pointermove", { clientX: 40 }));
    expect(el.style.cursor).toBe("");
  });

  it("adds no affordance in native scroll mode (the scroll surface owns it)", () => {
    // `useDragScroll` paints the cursor on the inner scroll node instead, so the
    // frame itself stays untouched.
    const el = mount({ scrollMode: "native" });
    el.dispatchEvent(pointer("pointerdown"));
    document.dispatchEvent(pointer("pointermove", { clientX: 40 }));
    expect(el.style.cursor).toBe("");
  });
});

/** A mouse click carries `detail` 1; Enter and assistive tech send 0. */
const click = (detail = 1) => new MouseEvent("click", { bubbles: true, cancelable: true, detail });

describe("a drag is never a press (web)", () => {
  // jsdom has no pointer capture, which RNGH takes when a press starts on a
  // slide itself.
  const proto = HTMLElement.prototype as Partial<HTMLElement>;
  beforeAll(() => {
    proto.setPointerCapture = () => {};
    proto.releasePointerCapture = () => {};
    proto.hasPointerCapture = () => false;
  });
  afterAll(() => {
    delete proto.setPointerCapture;
    delete proto.releasePointerCapture;
    delete proto.hasPointerCapture;
  });

  /** Press on slide 0, move `dx`, release; every event from the slide itself. */
  function dragSlide(slide: HTMLElement, dx: number, release = "pointerup") {
    slide.dispatchEvent(pointer("pointerdown"));
    slide.dispatchEvent(pointer("pointermove", { clientX: dx }));
    slide.dispatchEvent(pointer(release, { clientX: dx }));
  }

  function mountPressable() {
    const onPress = jest.fn();
    mount({
      renderItem: ({ item }) => <a href="#slide" onClick={onPress}>{`slide-${item}`}</a>,
    });
    return { slide: screen.getByText("slide-0"), onPress };
  }

  it("swallows the click that follows a drag, link default included", () => {
    const { slide, onPress } = mountPressable();
    dragSlide(slide, -40);
    const e = click();
    slide.dispatchEvent(e);
    expect(onPress).not.toHaveBeenCalled();
    expect(e.defaultPrevented).toBe(true);

    // That one only: the next press opens the slide.
    dragSlide(slide, 0);
    slide.dispatchEvent(click());
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("keeps a press that twitched under the threshold", () => {
    const { slide, onPress } = mountPressable();
    dragSlide(slide, 3);
    slide.dispatchEvent(click());
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("a drag that got no click never costs the next press", () => {
    const { slide, onPress } = mountPressable();
    dragSlide(slide, -40); // let go outside the window: no click
    dragSlide(slide, 0);
    slide.dispatchEvent(click());
    dragSlide(slide, -40, "pointercancel");
    slide.dispatchEvent(click());
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it("lets a click without a pointer through (Enter, a screen reader)", () => {
    const { slide, onPress } = mountPressable();
    dragSlide(slide, -40);
    slide.dispatchEvent(click(0));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("holds for the top card of a SwipeDeck", () => {
    const onPress = jest.fn();
    render(
      <SwipeDeck
        data={[0, 1]}
        style={{ width: 100, height: 100 }}
        renderCard={(item) => <a href="#card" onClick={onPress}>{`card-${item}`}</a>}
      />,
    );
    const card = screen.getByText("card-0");
    dragSlide(card, 20);
    card.dispatchEvent(click());
    expect(onPress).not.toHaveBeenCalled();
    dragSlide(card, 0);
    card.dispatchEvent(click());
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
