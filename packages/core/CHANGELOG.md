# @knitui/core

## 1.5.0

### Patch Changes

- faa5422: On native, a numeric style key that a hover, press or focus style set and then dropped (`pressStyle={{ opacity: 0.8 }}`, a `zIndex` or a radius) is now held at its resting value instead of being cleared to `null`. The `null` aborted Android apps in Reanimated's sync-props path ("expected dynamic type … but had type 'null'"). The render path already did this; the style emitter that pure pseudo changes use did not. Apps no longer need a `@tamagui/animations-reanimated` patch for this crash.

## 1.4.0

## 1.3.1

## 1.3.0

## 1.2.2

### Patch Changes

- b3248ba: Fix sizing, layout and styling issues across controls and fields.

  - `Avatar` keeps a border inside its size, and the new `getAvatarSize()` returns the
    rendered diameter of each step, so spacers can match it.
  - `UnstyledButton` removes the browser's button padding and margin, and honours padding
    and margin props.
  - `Button`, `ActionIcon` and other controls keep their height under `flex: 1 1 0` in a
    column. Setting a `height` below the size step now needs a matching `minHeight`.
  - `TextInput` and other `InputBase` fields apply `flex`, `alignSelf`, `width` and margin
    props to the outer field, so they size as expected in a row.
  - `Input` lets caller styles beat its focused and error states. Set a `focus:` clause to
    keep a focus colour alongside your own `borderColor`.
  - Icons resolve theme colour names, such as `color="blue9"`, as other components do.
  - Fix an Android crash when a numeric style key left a component using the reanimated
    driver, for every frame on the kit's `animations` config.

## 1.2.1

## 1.2.0

## 1.1.0

### Minor Changes

- 475f89d: Knit UI now targets Expo SDK 58: React Native 0.88, React 19.3, Reanimated 4.7, Worklets 0.13, React Native Gesture Handler 3.3 and Skia 2.14. Apps must be on SDK 58. Apps still on SDK 57 should pin `@knitui/*` to `~1.0.0` until they upgrade Expo. See the "Upgrading to Knit UI 1.1" guide.

  **Peer and dependency changes**

  - `@knitui/icons` and `@knitui/emoji` peer on `react@19.3.0` and `react-native-svg@15.16.0`.
  - `@knitui/graphics` peers on `@shopify/react-native-skia@2.14.0`.
  - `@knitui/components` depends on `expo-image ~58.0.15`.
  - `@knitui/media` depends on `expo-audio ~58.0.9` and `expo-video ~58.0.11`. The Android playback-sampling and iOS duration patches were ported to expo-audio 58.0.9.

  **React Native 0.88 fix in `@knitui/media`**

  `Audio`, `Video`, `AudioPlaylist` and `AudioRecorder` crashed on native with "undefined is not a function". They detected their web DOM element by checking for an `addEventListener` key, and React Native 0.88 elements now carry that key (set to `undefined`). They now check the platform instead.

  **Skia 2.14 fix in `@knitui/graphics`**

  `AudioMesh` crashed native apps with "Incorrect uniform size for: u_points. Expected 12 got 4". React Native Skia 2.14's native recorder reads only the first 4 values of a typed-array uniform. The mesh now passes its uniforms as plain arrays, still reused across frames.

  **Web fixes**

  - `@knitui/media` no longer crashes web apps without the `expo` entry (such as Next) with "Cannot read properties of undefined (reading 'SharedObject')". expo-audio 58's web player, recorder and playlist need `globalThis.expo` when they load, as expo-video's already did. The kit now installs it before both. On SDK 58, `expo-modules-core` resolves to a build entry that its `sideEffects` list leaves out, so production bundlers dropped the old bare import.
  - `@knitui/plugins/next-plugin` also maps `@react-native/assets-registry/registry` to react-native-web's asset registry. Its 0.88 source mixes ESM and CommonJS, which broke `react-native-svg` on web with "ES Modules may not assign module.exports".

  **Known iOS issue on SDK 58:** React Native 0.88 builds React from a precompiled framework, and both `react-native-teleport@1.2.2` (used by Portal) and `@maplibre/maplibre-react-native@11.5.0` fail to compile because of it. They import `"RCTFabricComponentsPlugins.h"` instead of `<React/RCTFabricComponentsPlugins.h>`. Until upstream fixes land, apply the same one-line include change with a pnpm or patch-package patch, or set `ios.buildReactNativeFromSource` to `true`.

  The precompiled framework also leaves out React Native's `SampleTurboModule`, which `react-native@0.88.0` still lists as a module to set up on the main queue at startup. Debug builds then show an "Unable to find module for SampleTurboModule" red box on every launch (release builds only log it). Remove the `SampleTurboModule` entry from `codegenConfig.libraries[0].ios.modules` in `react-native/package.json` with a patch and re-run `pod install`, or build React Native from source.

  **Gesture Handler 3**

  Every kit gesture now uses the Gesture Handler 3 hook API (`usePanGesture`, `useNativeGesture`) instead of the deprecated `Gesture.*` builder. This covers Modal and Drawer drag-to-dismiss, the ScrollArea 2D pan, Sheet drag, Carousel drag and SwipeCard.

  Reanimated 4.7 ignores hook dependency arrays on native and logs a warning when one is passed. The kit now passes them on the web only, so apps no longer see "Dependencies should only be used on the web" from kit components.

  Breaking change in `@knitui/carousel`: `gestureConfig` is now a config object (the new `CarouselGestureConfig` type) instead of a builder callback. Migrate like this:

  ```tsx
  // before
  <Carousel gestureConfig={(g) => g.activeOffsetX([-10, 10]).simultaneousWithExternalGesture(other)} />
  // after
  <Carousel gestureConfig={{ activeOffsetX: [-10, 10], simultaneousWith: other }} />
  ```

  **React Native 0.88 types**

  The kit's native ref types now use RN's instance types (`ScrollViewInstance`, `ViewInstance`). `EffectView`'s `ref` and `KeyboardAwareScrollView`'s forwarded ref are typed with these instance types. The `Input` `verticalAlign` prop still works: React Native 0.88 dropped it, so the kit now maps it onto `textAlignVertical`.

- 475f89d: Overlays no longer draw over the screen in front of a backgrounded stack screen.

  - `@knitui/core`: `<Provider>` takes an optional `useScreenFocus` hook, such as React Navigation's or Expo Router's focus state wrapped so it returns `true` outside a navigator. `useScreenFocused()` reads the current value. Without the prop, every screen counts as focused and nothing changes.
  - `@knitui/components`: Popover, Menu, Tooltip, Combobox, Modal, Drawer and Affix render through the new `OverlayPortal`. While their screen is unfocused they stay inside that screen instead of teleporting into the shared host, and they come back, still open, when it is focused again. `OverlayPortal` is exported for custom overlays.
  - `@knitui/sheet`: a modal `Sheet` follows its screen's focus the same way.
  - `@knitui/media`: when the active player's screen is frozen in a navigation stack, the shared video surface now stays out of sight instead of drawing at the top of the app.

  See "Overlays in a navigation stack" on the Portal docs page for the Expo Router hook.

## 1.0.0

### Major Changes

- af39617: Knit UI 1.0 now runs on Tamagui v3 (3.0.18). This is a breaking release: every style prop uses the v3 value syntax. Run the codemod first, then follow the upgrade guide at `/docs/guides/upgrading-to-v1`.

  **Styling syntax**

  - **Bare tokens.** `$` is gone: write `p="md"` and `bg="color3"`. A string is always a token; a number is a raw value.
  - **Conditions live inside the value.** `hoverStyle`, `pressStyle`, `focusStyle`, `focusVisibleStyle`, `disabledStyle`, `enterStyle` and `exitStyle` are removed. Write `bg="color2 hover:color3 press:color4"` instead, or the object form `{ default, hover }`. Media props become media clauses: `p="sm gtSm:lg"`.
  - **Transitions.** Use `transition="fast"` or the object form `{ preset, properties, enter, exit }`. `animateOnly` is removed; use `transition.properties`. Motion presets are now unified across web and native, so some timings change, most noticeably `bouncy`.
  - **Line height.** A numeric `lineHeight` is now a ratio of the font size. Use `"24px"` for an absolute value.

  **Component authoring**

  - `X.styleable(fn)` is replaced by `styleable(X, fn)` from `@knitui/core`. It is memoized and supports chaining.
  - Prefer plain `styled()` with variants, `styled.dynamic` or `.resolve`. The compiler can flatten these; a styleable HOC can never be flattened.
  - Many layout and typography primitives (Flex, Container, Spacer, AspectRatio, Paragraph, Kbd, Mark, VisuallyHidden, …) are now plain styled components.
  - Variant precedence follows the order props are passed. An explicit `undefined` passed to a style prop clears the base value.

  **Core**

  - **Themes.** `@tamagui/theme-builder` is replaced by `@tamagui/config-v5/builder`. Default themes are precomputed at build time.
  - **Tokens.** The `true` and `transparent` tokens are removed.
  - **New helpers:** `resolveToken`, `isToken`, `splitStyleProps`, `ThemeUpdate`, and `focusRingColor` plus focus-ring variables.
  - **Removed:** `useProps` and `usePropsAndStyle`.

  **Tooling (`@knitui/plugins`)**

  - **Native compilation** now goes through the Metro plugin (`@tamagui/cli/metro`). The babel plugin entry is a deprecated no-op.
  - **Vite** now uses `@tamagui/cli/vite`.
  - The Next and webpack adapters are on v3.

  **Fixes made along the way**

  - Hover now works on web.
  - No `name="…"` attributes leak into the DOM or FormData.
  - Overlay styles that were being wiped are restored: Modal max-width, Popover and Tooltip radius.
  - Image radius and size now resolve.
  - Text fields now show an accent focus border.
  - The `@knitui/media` `sideEffects` setting no longer drops the expo-video web global.
  - ARIA is improved in Menu, Combobox, Tree, Tabs and Stepper.

  **Map:** dependency bump only.

## 0.14.0

## 0.13.0

### Minor Changes

- 633e669: Font tokens are `rem` on the web, so browser text-only zoom and a raised default font size now scale the kit's text (WCAG 1.4.4). The `size` and `lineHeight` sections of every font — the stock `fonts` and everything `createTheme` builds, including `fontSizes` and per-font `fonts.*.size` / `lineHeight` px overrides — are emitted as `px / 16` rem on the web (`$md` → `1.125rem`, its line height → `1.625rem`); native keeps numbers. With the default 16px root every size renders the same px as before. The Textarea's per-size line height is now the matching line-height token instead of a px number, so its rows grow with the text.

  **Behaviour change (web):** reading a font token's value from the config (`config.fonts.body.size.md`, `getVariableValue` on a font token) now returns a rem string instead of a number. For px math use `getFontSize` / `getLineHeight`, which stay numeric on every platform. Raw numeric `fontSize` / `lineHeight` props are untouched and stay px. No new public API; nothing to migrate for apps that only use `$` tokens.

## 0.12.2

## 0.12.1

## 0.12.0

## 0.11.0

### Minor Changes

- c843078: Platform services, so apps never import `react-native` for them.

  - `@knitui/core`: `isIos` / `isAndroid` alongside `isWeb`; a structural `PressEvent` type (like `LayoutChangeEvent`).
  - `@knitui/hooks`: `getAppState()` / `subscribeAppState()` (the imperative half of `useAppState`, which now runs on them via `useSyncExternalStore`; web also reports `pagehide` as `background`), `getViewportSize()`, `openURL()` / `canOpenURL()` / `openAppSettings()`, `share()` (native `Share` / Web Share API, per-platform URL handling), and `announce()` (VoiceOver/TalkBack on native, a lazily mounted live region on web). Web `openURL` detaches the new tab by hand instead of `noopener`, which makes `window.open` return `null` even on success.
  - `@knitui/plugins/next`: `NextTamaguiProvider` takes `config` and `exclude`, for apps that build their config at runtime.

## 0.10.0

## 0.9.0

### Minor Changes

- bf9eeb1: Refresh dependencies to the latest Expo SDK 57 releases.

  - **core / components / plugins:** Tamagui 2.4.6 → 2.7.7 (pinned exactly, so the babel plugin and runtime always match) and `react-native-teleport` 1.1.7 → 1.2.2. The teleport Android `prepareToRecycleView` fix is now upstream, so the local patch is gone. `expo-image` → ~57.0.5.
  - **map:** now targets `maplibre-gl` v6 on web (peer `^6`, was `^5`) and `@maplibre/maplibre-react-native` ^11.4.0 on native. Both use `@maplibre/maplibre-gl-style-spec` 26. maplibre v6 is ESM-only and has no default export; the map package now imports it as a namespace. If your web app imports `maplibre-gl` itself, update it to v6. The canvas-leave handlers now listen to `mouseout`: v6 only fires `mouseleave` for layer-scoped listeners, so the long-press/cursor reset on leaving the map never ran.
  - **media:** `expo-audio` → ~57.0.5, `expo-video` → ~57.0.4.

## 0.8.1

## 0.8.0

### Minor Changes

- 8de27f7: `Provider` accepts `backgroundColor` for the full-screen layer it paints behind every route. It still defaults to the theme's `$background`; hosts that paint their own page background (a web page with CSS gradients or custom properties) can now pass `"transparent"` so that background is not covered.

### Patch Changes

- 85594a1: `<Provider>` now registers the config it is handed as the active Tamagui config, and `setConfig` joins `getConfig` in the `@knitui/core` surface.

  Tamagui keeps one config per process and `createTamagui` registers its result as a side effect of being called, but `<TamaguiProvider config={…}>` does not register what it is passed — it only reads `getCSS()` and `animations`. So an app that built its own config with `createTheme` was in a two-writer race with the kit's built-in config (the `config` prop's default), and which one ended up resolving `$token`s was decided by module evaluation order:

  - webpack evaluates the built-in config eagerly, so in a Next app the app's config could win during SSR and lose on the client — raw colour tokens resolved in the server HTML and silently stopped resolving after hydration.
  - Metro's `inlineRequires` defers that import to its first use, so any code that merely touched the built-in config (a diagnostic comparing it against `getConfig()`, say) evaluated it at that moment and clobbered the app's config mid-render.

  Only raw tokens were affected, which is what made it hard to spot: theme values (`$background`, `$color10`, `$borderColor`) resolve through the theme and both configs ship the same theme names, so the app looked correct while every custom `$brandColor` resolved to nothing. The provider is where a consumer states which config is theirs, so it is now where that becomes true; it also re-asserts on later renders, so a stray late `createTamagui` no longer poisons the session.

## 0.7.0

### Patch Changes

- 59d065b: Dependency refresh, all within the current majors and validated against Expo SDK 57
  (`expo install --check` reports the workspace aligned):

  - `react-native` 0.86.0 → 0.86.2 (and `@react-native/metro-config` to match; both stay
    pinned as singletons in the root `pnpm.overrides`)
  - `react-native-reanimated` 4.5.0 → 4.5.1 and `react-native-worklets` 0.10.0 → 0.10.1 —
    the versions Expo SDK 57 expects
  - `expo` 57.0.7 → 57.0.9 and the SDK-managed modules along with it (`expo-router`,
    `expo-constants`, `expo-linking`, `expo-system-ui`, `expo-video`,
    `@expo/metro-runtime`, `expo-build-properties`)
  - `babel-preset-expo` 57.0.3 → 57.0.5, Storybook 10.5.3 → 10.5.5,
    `@vitejs/plugin-react` 6.0.3 → 6.0.4, `next` 16.2.10 → 16.2.12,
    `@react-navigation/*` patch bumps

  The vendored `expo-modules-core` patch was re-pointed from 57.0.6 to 57.0.8 and still
  applies cleanly. `expo-audio` deliberately stays on 57.0.2, where our native sampling
  patch is pinned. Peer requirements for consumers are unchanged.

## 0.6.1

### Patch Changes

- ffc254e: Keep the Tamagui module augmentation reachable from the built declarations.

  `config/config.ts` carries the `declare module "@tamagui/core"` augmentation that teaches Tamagui this kit's token and shorthand vocabulary (`maw`, the `$token` unions). Nothing else on the barrel imported that module, so once consumers resolve the package by its built `index.d.ts` the augmentation was unreachable and every shorthand silently disappeared. A type-only re-export pulls it back in without eagerly evaluating the config at module load.

- caa2d7e: Point every `types` entry at the built declarations (`lib/typescript/*.d.ts`) instead of at the shipped TypeScript source.

  These packages ship their source and resolve it at runtime (`source`, `react-native` and `default` all still point into `src`), but `types` pointed there too — so a consumer's `tsc` typechecked the kit's raw source as part of their own build. That is slow, and it surfaces errors that depend on the consumer's own compiler settings, since `skipLibCheck` does not apply to `.ts` source files. Resolving `types` to real `.d.ts` files makes declaration handling both faster and inert.

  `@knitui/icons` also adds `lib/typescript` to `files`; its declarations were previously built but never published, so the new `types` path would not have existed in the tarball.

  `@knitui/emoji` deliberately keeps `types` on its source: its per-emoji modules ship as pre-generated `.js`/`.d.ts` pairs inside `src`, which `tsc` does not re-emit, so its built barrel cannot resolve them.

## 0.6.0

### Minor Changes

- 5f44d20: Cut the shipped theme suite from 440 themes to 22, and stop the mediaquery hooks re-parsing / re-rendering per frame

  ## `@knitui/core` — 418 generated themes removed

  `config/themes.ts` called `createThemes(...)` without a `componentThemes`
  argument, so it inherited Tamagui's `defaultComponentThemes` — a 19-entry map
  that is itself `@deprecated` upstream ("component themes are no longer
  recommended"). Those entries cross-multiply with every scheme × palette, so the
  kit shipped **2 × 11 × 20 = 440 themes**, all built eagerly at module scope on
  every app start and again by the Tamagui babel/static compiler.

  Measured against the kit's real inputs (interpreter-only, `node --jitless`):

  |        | themes | theme keys | resolved `Variable`s  | heap     | build   |
  | ------ | ------ | ---------- | --------------------- | -------- | ------- |
  | before | 440    | 37,708     | 37,708 (2,822 unique) | 2,513 KB | 12.1 ms |
  | after  | 22     | 1,870      | 1,870 (1,010 unique)  | 208 KB   | 2.8 ms  |

  `componentThemes: false` is set both in the stock `config/themes.ts` and in
  `createTheme()`, so a consumer-built config has the same theme set as the shipped
  one (24 names there — the stock 22 plus the `brand` alias in both schemes).

  ### BREAKING for anyone naming a component theme

  Themes named `<scheme>[_<palette>]_<Component>` no longer exist. If you
  reference one by name — `<Theme name="light_Button">`, a `themes` override keyed
  `dark_gray_Card`, or a `createTheme({ themeBuilder: { componentThemes: … } })`
  extension — it will no longer resolve and the nearest parent theme is used
  instead. The removed names are the 20 Tamagui defaults (`Button`, `Card`,
  `Checkbox`, `Input`, `ListItem`, `Progress`, `ProgressIndicator`,
  `RadioGroupItem`, `SelectItem`, `SelectTrigger`, `SliderThumb`, `SliderTrack`,
  `SliderTrackActive`, `Switch`, `SwitchThumb`, `TextArea`, `Tooltip`,
  `TooltipArrow`, `TooltipContent`) × 22 scheme/palette combinations.

  To get them back, pass your own map:

  ```ts
  createTheme({ themeBuilder: { componentThemes: { Card: { template: "surface1" } } } });
  ```

  ### `@knitui/components` — offsets that were implicit are now explicit

  Nine of the kit's `styled()` names collided with that default map and were
  silently receiving a template offset. Every one of them has been PINNED so the
  rendered colour is unchanged — verified value-by-value across `light`, `dark`,
  `light_blue` and `dark_red` (100 probes, 0 differences):

  | component     | template | change                                                                                                                                                     |
  | ------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `ListItem`    | surface1 | none — the frame paints nothing, and `surface*` leaves `$color1…$color12` and `$color` alone                                                               |
  | `Progress`    | surface1 | none — already explicit `$colorN`                                                                                                                          |
  | `Button`      | surface3 | `variant="default"` border pinned `$borderColor` → `$color7` (the only variant reading `$borderColor`)                                                     |
  | `Card`        | surface1 | frame + `Card.Section` border pinned to `$color2` / `$color5`                                                                                              |
  | `Checkbox`    | surface2 | unchecked box pinned to `$color3` / `$color6`                                                                                                              |
  | `SliderTrack` | inverse  | ramp steps written pre-mirrored (`$color3`→`$color10`; child `SliderBar` `$color9`→`$color4`)                                                              |
  | `SliderThumb` | inverse  | pre-mirrored (`$color1`→`$color12`, `$color9`→`$color4`, hover `$color10`→`$color3`; child `SliderLabelBubble` too)                                        |
  | `SwitchThumb` | inverse  | child `SwitchThumbIndicator` pre-mirrored (`$color5`→`$color8`, on `$color9`→`$color4`). The thumb itself uses `$white`, a token, so it was never inverted |
  | `Tooltip`     | inverse  | frame `$color9`→`$color4`, `Tooltip.Text` `$color1`→`$color12`                                                                                             |

  Two things worth flagging to whoever owns the visual design:

  1. The four `inverse` collisions were **reversing the entire `$color1…$color12`
     ramp** under those subtrees, not offsetting one step. So `Tooltip` was authored
     `$color9` fill + `$color1` label (the kit's canonical filled pairing) and
     actually painted step 4 + step 12; the slider's track/bar/thumb were likewise
     inverted. The pins preserve the shipped pixels, but they codify an appearance
     that came from a deprecated Tamagui default rather than a design decision.
     Un-mirroring them (back to `$color9`/`$color1` etc.) is a deliberate follow-up.
  2. **Descendants** of those nine frames no longer inherit the offset theme. A
     component placed inside a `Card` used to resolve `$background` one ramp step up
     (`$color2`); it now gets the page value (`$color1`). Only the nine frames' own
     painted surfaces are pinned — arbitrary user content inside them shifts by one
     step (or un-inverts, inside the Slider/Tooltip parts).

  `config/OVER_MEDIA` also moved to its own module (`config/over-media.ts`) so
  importing those five scrim literals no longer drags in the whole theme
  generation. No export surface change.

  ## `@knitui/mediaquery` — no per-render parsing, 3N listeners → 3
  - **`matchesQuery` no longer re-parses on every call.** The native `useMediaQuery`
    evaluated its query on the render path, and a string query re-ran the full
    parser each time: for `"(min-width: 768px) and (orientation: landscape)"` that
    is ~6 regex executions plus ~10 allocations, per render, per hook instance — so
    a 50-row list did ~300 regex ops per render pass to produce 50 identical
    booleans. Parses are now memoised in a bounded module-level cache
    (`parseMediaQuery` hands out copies, so a caller can't poison it).
  - **One shared environment store on native.** Each call site used to register
    THREE native subscriptions (`Dimensions`, `Appearance`,
    `AccessibilityInfo.reduceMotionChanged`) plus an `isReduceMotionEnabled()`
    promise — 20 call sites meant 60 live listeners. Worse, every handler did
    `setEnv(prev => ({ ...prev, … }))`, always a NEW object, so one rotation
    re-rendered every instance even though the boolean each derives almost never
    flips. There is now one store with three listeners total, read through
    `useSyncExternalStore` whose snapshot is the resolved **boolean**, so React
    bails per component unless that component's answer actually changed.
  - **`useBreakpoint` renders on band crossings, not resize pixels.** It was backed
    by `useViewportSize`, whose untreated `resize` listener allocates a fresh
    `{ width, height }` ~60×/s during a window drag, forcing a re-render at every
    call site before the band was even derived — though `resolveBreakpoint` yields
    only 8 values across 7 thresholds. `mediaquery` now owns a viewport store that
    wakes subscribers only when the band changes, and the hook's snapshot is the
    `BreakpointKey` string. (`@knitui/hooks`' `useViewportSize` is untouched — it
    has other consumers that want the pixel width.)
  - **`useSystemColorScheme`** builds its `MediaQueryList` once at module scope
    instead of constructing a live, document-registered query object inside
    `getSnapshot` (which React calls per render and per store-change check, twice
    over in StrictMode) and again in `subscribe`.

  No public API change in `@knitui/mediaquery`; `useBreakpoint` keeps its SSR
  contract (the server snapshot and first hydrating render both resolve the
  `MediaQueryProvider` seed).

- 5f44d20: Memoize `.styleable()` output so a parent render stops re-rendering the whole kit

  Tamagui memoizes the component `styled()` returns unconditionally
  (`createComponent.tsx`: `res = React.memo(res)`). It does **not** memoize the
  component `.styleable()` returns — that is gated behind a flag:

  ```js
  // @tamagui/web/src/createComponent.tsx:1906
  if (extendedConfig.memo || process.env.TAMAGUI_MEMOIZE_STYLEABLE) {
    out = React.memo(out);
  }
  ```

  Every public component in this kit is `styled(...).styleable(...)`, and the
  `.styleable()` HOC **is** the exported component — 155 sites across
  `@knitui/components` (139) and `@knitui/dates` (16). The kit passed neither
  `memo` nor the env var, so the kit's own layer was the only unmemoized layer in
  the stack: any parent state change re-rendered every kit component in the
  subtree even when not one of its props had changed.

  Measured in jsdom on a 300-instance tree (100 rows × `Button` + `Badge` +
  `Text`), one parent `setState` with **identical** child props, median of 21 runs:

  |        | median update |
  | ------ | ------------- |
  | before | 86.9 ms       |
  | after  | 3.8 ms        |

  ≈23× on that shape. With props that genuinely change every render (an inline
  `onPress` per row) the win narrows to the low tens of percent — memo then pays
  for a comparison it cannot skip on. It is not meaningfully negative in either
  case, because the inner frame is _already_ memoized, so prop-equality skipping is
  already how this stack behaves.

  **`@knitui/core` now exports its own `styled`** (`src/styled.ts`), which is
  Tamagui's factory plus `staticConfig.memo = true` on the frame it returns.
  `styleable()` reads the flag off `extendStyledConfig()`, which spreads the
  frame's own `staticConfig` first and the per-call `options.staticConfig` second —
  so setting it on the frame reaches every `.styleable()` call from one place,
  including components added later, and a call site can still opt out explicitly
  with `.styleable(render, { staticConfig: { memo: false } })` because its spread
  wins. `styled()` does not forward a `memo` key into `staticConfig` (verified), so
  this is a post-hoc assignment rather than an option passed through, and
  `src/essentials.ts` no longer re-exports the raw Tamagui `styled` — there is one
  `styled` on the `@knitui/core` surface.

  `memo` is read in exactly **one** place in all of `@tamagui/web` — the branch
  quoted above — so setting it has precisely that one effect and no other
  behavioural change. The env var in the same condition is not a shipping option:
  it is read at module scope in the consumer's bundle, and neither Metro nor
  webpack reliably defines it.

  Verified: the full suite is green (27/27 packages; `@knitui/components` 120
  suites / 1606 tests, `@knitui/dates` 49 / 853), the Next production build
  succeeds, and the extracted CSS is **byte-identical** to before (69,935 B) — so
  the Tamagui compiler treats the wrapped factory exactly as it did the raw one.

- 5c6d758: Retune the line-height ladder so leading tracks font size consistently

  `lineHeightRatios` climbed with font size (1.35 → 1.65), so the largest text got
  the loosest leading and the smallest got the tightest — the opposite of what
  typography needs. `$xxl` headings rendered a 46px line box at 28px, reading as
  double-spaced, while several steps landed on odd pixel values (23px, 31px).

  The ladder is now a hump — 1.35 at the caption end, peaking at 1.5 for body,
  tapering to 1.3 for display — which matches the shape Mantine (body `lineHeights`
  plus `headings.sizes`) and Tailwind both use. Derived line heights per font step:

  | token | font | before | after |
  | ----- | ---- | ------ | ----- |
  | xxs   | 12   | 16     | 16    |
  | xs    | 14   | 20     | 20    |
  | sm    | 16   | 23     | 24    |
  | md    | 18   | 27     | 26    |
  | lg    | 20   | 31     | 28    |
  | xl    | 24   | 38     | 32    |
  | xxl   | 28   | 46     | 36    |

  Every value is now even, so a `(height − lineHeight) / 2` centering gap stays on
  whole pixels, and each one matches the leading Tailwind or Mantine gives that same
  font size.

  Also fixed: `getLineHeight()` multiplied a raw numeric size by the `md` ratio
  regardless of the number, so `fontSize={28}` and `fontSize="$xxl"` (also 28)
  produced different line heights. A number now takes the ratio of the nearest step
  on the font scale, so both resolve to 36. `TableOfContents` hardcoded its own
  `value * 1.4` for numeric sizes and now goes through the same ladder.

  This shifts rendered text metrics across the kit — anything measuring or pinning
  line boxes (notably `Textarea` row heights, which derive from `rows × lineHeight`)
  will lay out slightly differently. Consumers on `^0.5.x` opt in explicitly rather
  than picking it up as a patch.

### Patch Changes

- 5f44d20: Stop the shared per-render path from doing work no component asked for

  These paths run for every one of the ~103 components on every render, so the
  waste multiplied. None of it is behavioural — the rendered output is unchanged.

  **`useGradient` read the theme for a feature that was off.** `useTheme()` was
  called before the `if (!gradient) return` bail, so `Button`, `ActionIcon`,
  `Badge`, `Avatar`, `CloseButton`, `ThemeIcon`, `Pill` and `Alert` each paid a full
  `useThemeWithState` — `useId` + `useRef` + `useReducer` + a dependency-less
  `useEffect` that fires after every render + snapshot bookkeeping — unless the
  caller actually passed `variant="gradient"`. On web the theme was never needed at
  all: a `$token` resolves to its CSS custom property by pure string transform, so
  there is now a theme-free `theme-color-web.ts` and the web path reads no context.
  On native the theme read moved into `<GradientLayer>`, which only mounts when a
  gradient exists. The bail path returns a frozen constant instead of two fresh
  objects.

  **`ControlIconProvider` made every icon-bearing control a theme subscriber.** It
  resolved its icon colour through `useTheme()` once per control _section_, so a
  `Button` with both a left and a right section instantiated two on top of its own
  frame. On native that read trips Tamagui's `track()`, which registers the instance
  in the global theme-listener map — 100 icon sites meant 100 listener entries and
  100 dependency-less effect fires per render pass. Web now resolves the token to
  `var(--…)` with no hook; native keeps the theme read, behind a new
  `use-icon-color` split.

  **`renderTextChild` cloned every child to answer a question it already knew.**
  `React.Children.toArray` flattens _and clones_ each element child, and the common
  branch then discarded the whole cloned array — for containers with element
  children (`Center`, `Modal.Body`, `Card`) that was pure waste on every render, and
  for a single string child it allocated an array to learn what `typeof children`
  already told it. Now: string/number, single-element and nullish children take fast
  paths before `toArray`, and the array scan is one loop instead of `some` + `every`.
  28 call sites.

  **`slotStyles` allocated for the case where there is nothing to do.** Called at
  ~105 sites, several of them per item (`Tree`'s memoized `TreeNode`, `TreeSelect`,
  and 6× each in `TagsInput`/`MultiSelect`/`ColorPicker`), it built an object plus
  two closures on every call even when no `styles` prop was passed. The empty case
  now returns one shared frozen accessor, and `merge` only builds a new object when
  both sides are present — which also means the props spread onto a part keep a
  stable identity, so downstream `React.memo` and Tamagui prop comparisons can bail
  out. (Verified safe: no call site mutates an accessor result.) The dev-only
  known-slot `Set` is cached in a `WeakMap` keyed by the `*_SLOT_KEYS` constant
  instead of being rebuilt per render.

  **`Button`'s slot collection re-walked its children every render.** An inline
  options literal, a `visit` closure, a per-child linear scan of the slot registry
  and a rest-spread per marker child — and because the pooled array became the
  label's children, the label's `children` identity changed on every render even for
  `<Button>Save</Button>`. Marker matching is now a `Map` built once in
  `defineSlots`, the options object is a module constant, and a non-array child with
  no marker skips collection entirely.

  **`useSlotTextWrapper` was remounting the text it exists to keep mounted.** The
  memo keyed on `slotProps` _identity_, but the documented usage is an inline
  `styles={{ label: { … } }}` — a fresh object every render. So the wrapper was a new
  element _type_ each render and React unmounted and remounted the wrapped text,
  which is precisely the failure the hook was written to prevent, affecting only the
  callers who used the feature. Slot props are now compared by shallow value.

  **Objects that never varied are now module constants.** `webButton()`,
  `webButtonTextReset()` and `Button`'s native id props were rebuilt per render even
  though `isWeb` is fixed at build time; `UnstyledButton` also built a fresh style
  _array_ every render, which defeated Tamagui's style caching. `Group`'s `grow`
  style and the `Tooltip`/`HoverCard` trigger-clone handler bundles are memoized, so
  cloning a child no longer hands it a new style object and break its `React.memo`
  — which is what was re-rendering memoized icons inside a `<Group grow>`.

  **`Paper` and `Typography` dropped a component layer each.** Both were
  `.styleable` wrappers that added zero or one prop, so they are now plain `styled()`
  exports.

## 0.5.0

### Patch Changes

- 4f7830c: Align published dependency ranges with Expo SDK 57

  The SDK pins exact versions for its native modules, and several of our
  published ranges had drifted from that set. Consumers on SDK 57 were
  resolving versions the SDK's prebuilt binaries don't expect, which fails at
  runtime rather than at build time.

  - `@knitui/components`: `expo-image` `~57.0.0` → `~57.0.1`
  - `@knitui/core`: `@tamagui/*` `^2.3.0` → `^2.4.6`
  - `@knitui/media`: `expo-audio` `~57.0.0` → `~57.0.2`, `expo-video` `~57.0.0` → `~57.0.1`
  - `@knitui/plugins`: `@tamagui/babel-plugin` `^2.3.0` → `^2.4.6`

  `@knitui/graphics` is a minor rather than a patch because its
  `@shopify/react-native-skia` peer is an exact pin and moves `2.6.6` → `2.6.2`,
  which is the version Expo SDK 57 expects. Consumers currently pinned to
  `2.6.6` will need to move to `2.6.2` to satisfy the peer.

## 0.4.0

## 0.3.0

## 0.2.0

### Minor Changes

- 737463e: Add the theme builder to `@knitui/core`, so consumers can brand and extend the
  kit's theme without editing source. New exports:
  - `createTheme(options)` — build a fully-configured Tamagui config from brand
    inputs. Every option is optional and layers onto the kit's stock defaults:
    `brand` / `neutral` / `accents` palettes (a hex seed with an auto-derived
    12-step ramp, a `@tamagui/colors` name, `{ light, dark }` seeds, or explicit
    ramps), `includeDefaultAccents` / `includeTamaguiColors`, `radius` / `space` /
    `size` / `fontSizes` scale presets or per-step overrides, `zIndex`, raw
    `colors`, `fonts`, `breakpoints` / `media`, `animations` / `shorthands` /
    `settings`, and `themeBuilder` / `themes` / `tamagui` escape hatches.
  - `extendTheme(...optionSets)` — deep-merge option sets left-to-right, then build.
  - `mergeThemeOptions(...optionSets)` — same merge, returns the options (no build).
  - `defineTheme(options)` — identity helper that preserves literal types.
  - `themePresets` — curated starting points (`minimal` / `vibrant` /
    `professional`).
  - Palette utilities: `resolvePalette`, `rampFromHex`, `isColorName`, `isHex`,
    `TAMAGUI_COLOR_NAMES`, the scale presets, and `validateThemeOptions`.

  Options are strictly validated (unknown option / scale step / preset, malformed
  hex, unknown color name, wrong-length ramp, reserved accent name, undefined
  `defaultFont`) with actionable "did you mean …?" messages.

  `<Provider>` now accepts an optional `config` prop (falls back to the built-in
  config) so builder output can be applied. The existing stock config is unchanged.

### Patch Changes

- c346356: Add `@knitui/mediaquery`: cross-platform, SSR-safe media queries and responsive
  breakpoints for web (Next.js) and React Native (Expo). Ships `useMediaQuery`
  (matchMedia string or structured descriptor), `useBreakpoint` /
  `useBreakpointValue` over the shared `@knitui/core` breakpoint scale, an optional
  `MediaQueryProvider` with `User-Agent` device seeding for SSR, and a pure query
  engine (`parseMediaQuery` / `matchesQuery` / `queryToString`). `@knitui/core` now
  re-exports its `breakpoints` scale.

## 0.1.1
