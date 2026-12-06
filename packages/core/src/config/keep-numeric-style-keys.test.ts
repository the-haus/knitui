import { holdEmittedNumericKeys, keepNumericStyleKeys } from "./keep-numeric-style-keys";

describe("keepNumericStyleKeys", () => {
  it("holds a dropped key at its resting value", () => {
    const seen = new Set<string>();
    keepNumericStyleKeys({ opacity: 0.6, borderTopLeftRadius: 8 }, seen);

    expect(keepNumericStyleKeys({ backgroundColor: "red" }, seen)).toEqual({
      backgroundColor: "red",
      opacity: 1,
      borderTopLeftRadius: 0,
    });
  });

  it("returns the same style when nothing dropped out", () => {
    const seen = new Set<string>();
    const style = { opacity: 0.6, width: 10 };

    expect(keepNumericStyleKeys(style, seen)).toBe(style);
    expect(keepNumericStyleKeys(style, seen)).toBe(style);
  });

  it("leaves keys alone that are safe to clear", () => {
    const seen = new Set<string>();
    keepNumericStyleKeys({ width: 10, height: 10 }, seen);

    expect(keepNumericStyleKeys({}, seen)).toEqual({});
  });
});

describe("holdEmittedNumericKeys", () => {
  it("holds a key a pseudo style emitted once it drops out", () => {
    let emit: ((style: Record<string, unknown>, pseudo?: boolean) => void) | undefined;
    const useStyleEmitter = (
      listener: (style: Record<string, unknown>, pseudo?: boolean) => void,
    ) => {
      emit = listener;
    };
    const received: [Record<string, unknown>, boolean | undefined][] = [];
    const seen = new Set<string>();

    holdEmittedNumericKeys(
      useStyleEmitter,
      seen,
    )((style, pseudo) => received.push([style, pseudo]));
    emit?.({ opacity: 0.8 }, true);
    emit?.({ backgroundColor: "red" }, false);

    expect(received).toEqual([
      [{ opacity: 0.8 }, true],
      [{ backgroundColor: "red", opacity: 1 }, false],
    ]);
  });

  it("shares the render path's seen set", () => {
    let emit: ((style: Record<string, unknown>) => void) | undefined;
    const seen = new Set<string>();
    keepNumericStyleKeys({ zIndex: 2 }, seen);

    const received: Record<string, unknown>[] = [];
    holdEmittedNumericKeys<Record<string, unknown>, []>((listener) => {
      emit = listener;
    }, seen)((style) => received.push(style));
    emit?.({});

    expect(received).toEqual([{ zIndex: 0 }]);
  });
});
