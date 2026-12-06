---
"@knitui/core": patch
---

On native, a numeric style key that a hover, press or focus style set and then dropped (`pressStyle={{ opacity: 0.8 }}`, a `zIndex` or a radius) is now held at its resting value instead of being cleared to `null`. The `null` aborted Android apps in Reanimated's sync-props path ("expected dynamic type … but had type 'null'"). The render path already did this; the style emitter that pure pseudo changes use did not. Apps no longer need a `@tamagui/animations-reanimated` patch for this crash.
