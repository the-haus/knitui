import * as React from "react";

import type * as Hooks from "@knitui/hooks";

import { render } from "../test-utils";
import { RangeSlider, Slider } from "./Slider";

/**
 * A slider locks its drag to its track (`useMove`'s `axis`), so on native a
 * drag across it belongs to the scroll view around it: a list of sliders
 * scrolled by a thumb no longer nudges the one the thumb lands on. The lock
 * itself is tested in @knitui/hooks (use-move.native.test.ts); this pins the
 * axis each slider asks for.
 */
const mockAxes: (string | undefined)[] = [];

jest.mock("@knitui/hooks", () => {
  const actual = jest.requireActual<typeof Hooks>("@knitui/hooks");
  return {
    ...actual,
    useMove: (...args: Parameters<typeof actual.useMove>) => {
      mockAxes.push(args[1]?.axis);
      return actual.useMove(...args);
    },
  };
});

beforeEach(() => {
  mockAxes.length = 0;
});

describe("Slider axis lock", () => {
  it("a horizontal Slider moves along x only", () => {
    render(<Slider />);
    expect(new Set(mockAxes)).toEqual(new Set(["x"]));
  });

  it("a vertical Slider moves along y only", () => {
    render(<Slider orientation="vertical" />);
    expect(new Set(mockAxes)).toEqual(new Set(["y"]));
  });

  it("a horizontal RangeSlider moves along x only", () => {
    render(<RangeSlider />);
    expect(new Set(mockAxes)).toEqual(new Set(["x"]));
  });

  it("a vertical RangeSlider moves along y only", () => {
    render(<RangeSlider orientation="vertical" />);
    expect(new Set(mockAxes)).toEqual(new Set(["y"]));
  });
});
