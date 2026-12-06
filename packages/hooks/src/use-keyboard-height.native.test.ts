/**
 * Tests for the native keyboard tracker's timing. RN's `Keyboard.isVisible()` /
 * `metrics()` change only on `keyboardDidShow` / `keyboardDidHide`, so the tracker
 * must answer from the events it hears instead: on iOS `keyboardWillShow` arrives a
 * whole slide earlier, and a reader that waited for `did*` lagged the keyboard both
 * ways.
 */

import type * as Tracker from "./use-keyboard-height.native";

type Listener = (event: { endCoordinates: { height: number } }) => void;

const mockListeners = new Map<string, Listener[]>();
let mockVisible: { height: number } | null = null;

const mockKeyboard = {
  addListener: (name: string, listener: Listener) => {
    mockListeners.set(name, [...(mockListeners.get(name) ?? []), listener]);
    return { remove: () => {} };
  },
  isVisible: () => mockVisible !== null,
  metrics: () => mockVisible ?? undefined,
};

// The test build maps `react-native` to react-native-web, whose babel plugin
// rewrites `import { Keyboard } from "react-native"` to the export's own module.
jest.mock("react-native-web/dist/exports/Keyboard", () => mockKeyboard);
jest.mock("react-native-web/dist/cjs/exports/Keyboard", () => mockKeyboard);
jest.mock("react-native", () => ({ Keyboard: mockKeyboard }));

function emit(name: string, height = 0) {
  if (name === "keyboardDidShow") mockVisible = { height };
  if (name === "keyboardDidHide") mockVisible = null;
  for (const listener of mockListeners.get(name) ?? []) listener({ endCoordinates: { height } });
}

function load() {
  let tracker!: typeof Tracker;
  jest.isolateModules(() => {
    tracker = jest.requireActual("./use-keyboard-height.native");
  });
  return tracker;
}

beforeEach(() => {
  mockListeners.clear();
  mockVisible = null;
});

describe("getKeyboardHeight (native)", () => {
  it("reports the height on keyboardWillShow, before RN calls the keyboard visible", () => {
    const { getKeyboardHeight } = load();
    expect(getKeyboardHeight()).toBe(0);
    emit("keyboardWillShow", 336);
    expect(getKeyboardHeight()).toBe(336);
    emit("keyboardDidShow", 336);
    expect(getKeyboardHeight()).toBe(336);
  });

  it("reports 0 on keyboardWillHide, while RN still calls the keyboard visible", () => {
    const { getKeyboardHeight } = load();
    expect(getKeyboardHeight()).toBe(0);
    emit("keyboardWillShow", 336);
    emit("keyboardDidShow", 336);
    emit("keyboardWillHide");
    expect(getKeyboardHeight()).toBe(0);
    emit("keyboardDidHide");
    expect(getKeyboardHeight()).toBe(0);
  });

  it("starts from RN's resting frame when the keyboard was up before the first read", () => {
    mockVisible = { height: 291 };
    const { getKeyboardHeight } = load();
    expect(getKeyboardHeight()).toBe(291);
  });

  it("tells subscribers on the early event", () => {
    const { getKeyboardHeight, subscribeKeyboardHeight } = load();
    const heard: number[] = [];
    subscribeKeyboardHeight(() => heard.push(getKeyboardHeight()));
    emit("keyboardWillShow", 300);
    emit("keyboardDidShow", 300);
    emit("keyboardWillHide");
    expect(heard).toEqual([300, 0]);
  });
});
