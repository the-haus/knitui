---
"@knitui/hooks": patch
---

`useKeyboardHeight` / `getKeyboardHeight` (native) answer from the keyboard events they track instead of `Keyboard.isVisible()` / `metrics()`, which React Native only updates on `keyboardDidShow` / `keyboardDidHide`. On iOS the height read 0 for the whole slide up and stayed full for the whole slide down, so a composer that drops its home-indicator inset while the keyboard is up showed a gap of that inset above the rising keyboard, then jumped shut when it landed. A keyboard already up before the first read still starts from RN's resting frame.
