# @knitui/sheet

## 1.3.3

### Patch Changes

- Updated dependencies [faa5422]
- Updated dependencies [31a25b3]
- Updated dependencies [cf1bbb5]
  - @knitui/core@1.5.0
  - @knitui/hooks@1.5.0
  - @knitui/components@1.5.0
  - @knitui/icons@1.5.0

## 1.3.2

### Patch Changes

- Updated dependencies [75aa131]
  - @knitui/components@1.4.0
  - @knitui/core@1.4.0
  - @knitui/hooks@1.4.0
  - @knitui/icons@1.4.0

## 1.3.1

### Patch Changes

- Updated dependencies [f473a94]
  - @knitui/components@1.3.1
  - @knitui/core@1.3.1
  - @knitui/hooks@1.3.1
  - @knitui/icons@1.3.1

## 1.3.0

### Minor Changes

- e992532: - New `closeOnBrowserBack` (web, off by default): the browser's Back closes the open sheet, as Android's hardware back does. While open, the sheet owns one history entry and leaves the URL alone. It removes that entry when it closes any other way, and copies the router's own history state into it.
  - On touch web, a drag down in a `Sheet.ScrollView` or `Sheet.FlatList` whose list is at its top now moves the sheet. So does any vertical drag while the sheet isn't at its most-open snap. Before, the browser scrolled the list and the sheet never moved.
  - A double tap on a sheet's opener leaves the sheet open: a scrim tap in the first 400 ms after opening is ignored.
  - Opening a sheet by tap or click focuses the panel rather than ✕, so no focus ring shows on ✕. Opened from the keyboard, ✕ still takes focus.

### Patch Changes

- e992532: Escape now closes only the topmost overlay, and focus returns to that layer's own opener. This covers a stack of `Modal`s and `Drawer`s, and a modal `Sheet` stacked with either of them; previously every open layer closed on one press. A top layer with `closeOnEscape={false}` swallows Escape instead of letting it close the layer beneath. New exports: `useEscapeLayer` puts a custom modal layer on the same stack, and `hasOpenEscapeLayer` reports whether one is open.
- Updated dependencies [e992532]
- Updated dependencies [e992532]
- Updated dependencies [e992532]
- Updated dependencies [e992532]
- Updated dependencies [e992532]
  - @knitui/components@1.3.0
  - @knitui/hooks@1.3.0
  - @knitui/core@1.3.0
  - @knitui/icons@1.3.0

## 1.2.1

### Patch Changes

- 757bec6: A modal sheet opened from a scrolled list now reaches the keyboard. The sheet read that list's scroll offset as a gap below its layer, so the panel stopped short of the keyboard and a composer in it sat behind the keyboard.

## 1.2.0

### Minor Changes

- 34da133: `Sheet` can now be an app's only bottom surface.

  **New**

  - `snapPoints="fit"` hugs the content up to `maxHeight`, and follows content that changes height while open.
  - `Sheet.FlatList` and `renderSheetScrollComponent` give virtualized lists the scroll handoff.
  - `title`, `withCloseButton`, `closeButtonProps`, `padded` and `bottomInset` cover the common chrome, wired to the panel's accessible name.
  - `maxWidth` centres the panel on tablets and wide windows.
  - `closeOnBackPress`: Android back closes a modal sheet, topmost first. Escape now closes only the topmost modal sheet too.

  **Fixed**

  - An open panel re-settles when its snap points change, with no `snapTo` call.
  - The content region ends at the resting snap, and `Sheet.Footer` stays on screen at every snap.
  - `moveOnKeyboardChange` moves the whole panel, footer included, tracking the keyboard frame by frame while the scroller shrinks. It works on mobile web through the visual viewport, for a sheet opened over a keyboard that is already up, and for a sheet above a tab bar or inside a `KeyboardAvoidingView`.
  - Dragging a `Sheet.ScrollView` moves the panel on iOS even when the list's recognizer wins, in both directions, and two scrollers can share a panel instead of crashing.
  - A drag handed from the panel to the list now commits the snap it reached, and a panel returns to `position` when a controlled parent refuses a snap.
  - `Sheet.ScrollView` forwards `ScrollView` props on native, including `onScroll`, and a plain scroller no longer reads as a list at offset 0.
  - The last open render stays up through the close animation.
  - The focus trap ends with the close request, not the close animation.
  - With one snap point the handle is drawn, not a focusable button.
  - A closed sheet creates no gestures, shared values or listeners.

  **Behaviour changes**

  - `moveOnKeyboardChange` now defaults to the value of `modal`, so a modal sheet follows the keyboard. Pass `false` to opt out.
  - The panel's frame is sized to its tallest snap and no longer has `flex: 1`. Content sits in a new body region, so a child that relied on the frame's full height now gets the resting height.
  - `Sheet.Footer` has the panel's background and is positioned by the sheet, so it is no longer part of the content's flow.
  - With a safe-area provider mounted, the footer, or the content if there is no footer, keeps the bottom inset clear. Pass `bottomInset={0}` to opt out.
  - A persistent sheet (`modal={false}`) no longer locks page scroll on web, and the lock from stacked modal sheets now survives them closing in any order.
  - `react-native-safe-area-context` is a new peer dependency on native, where it is imported directly. Expo projects already have it; a bare React Native app has to add it. Web does not need it.

### Patch Changes

- 34da133: A sheet with no scrim no longer takes touches on the page behind it on Android. The drag gesture sat on the full-cover layer, and React Native Gesture Handler records a detector's handlers for any touch inside its child, `box-none` or not, so a persistent sheet dragged itself from a swipe on the map under it. The gesture now sits on the panel when there is no scrim.

## 1.1.3

### Patch Changes

- Updated dependencies [b3248ba]
  - @knitui/components@1.2.2
  - @knitui/core@1.2.2
  - @knitui/icons@1.2.2
  - @knitui/hooks@1.2.2

## 1.1.2

### Patch Changes

- Updated dependencies [c40136a]
  - @knitui/components@1.2.1
  - @knitui/core@1.2.1
  - @knitui/hooks@1.2.1
  - @knitui/icons@1.2.1

## 1.1.1

### Patch Changes

- Updated dependencies [1cb50bc]
- Updated dependencies [1cb50bc]
  - @knitui/components@1.2.0
  - @knitui/core@1.2.0
  - @knitui/hooks@1.2.0
  - @knitui/icons@1.2.0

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

### Patch Changes

- 475f89d: Overlays no longer draw over the screen in front of a backgrounded stack screen.

  - `@knitui/core`: `<Provider>` takes an optional `useScreenFocus` hook, such as React Navigation's or Expo Router's focus state wrapped so it returns `true` outside a navigator. `useScreenFocused()` reads the current value. Without the prop, every screen counts as focused and nothing changes.
  - `@knitui/components`: Popover, Menu, Tooltip, Combobox, Modal, Drawer and Affix render through the new `OverlayPortal`. While their screen is unfocused they stay inside that screen instead of teleporting into the shared host, and they come back, still open, when it is focused again. `OverlayPortal` is exported for custom overlays.
  - `@knitui/sheet`: a modal `Sheet` follows its screen's focus the same way.
  - `@knitui/media`: when the active player's screen is frozen in a navigation stack, the shared video surface now stays out of sight instead of drawing at the top of the app.

  See "Overlays in a navigation stack" on the Portal docs page for the Expo Router hook.

- Updated dependencies [475f89d]
- Updated dependencies [475f89d]
- Updated dependencies [475f89d]
  - @knitui/core@1.1.0
  - @knitui/hooks@1.1.0
  - @knitui/components@1.1.0
  - @knitui/icons@1.1.0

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

### Patch Changes

- Updated dependencies [af39617]
  - @knitui/core@1.0.0
  - @knitui/hooks@1.0.0
  - @knitui/components@1.0.0
  - @knitui/icons@1.0.0

## 0.4.1

### Patch Changes

- Updated dependencies [9955de3]
  - @knitui/components@0.14.0
  - @knitui/core@0.14.0
  - @knitui/hooks@0.14.0
  - @knitui/icons@0.14.0

## 0.4.0

### Minor Changes

- e282fbd: Sheet: new `aria-label` / `aria-labelledby` props name the panel, on the element that carries its role (native: `aria-label` becomes the panel's `accessibilityLabel`). A modal sheet stays a dialog (`role="dialog"`, `aria-modal="true"`). A non-modal sheet (`modal={false}`, a persistent panel such as a browse sheet over a map) is no longer a dialog: it is a `role="region"` landmark when named, and has no role when not. Before, every sheet was `role="dialog"` with no way to name it (axe `aria-dialog-name`).

  **Behaviour change (web):** a `modal={false}` sheet loses `role="dialog"` and `aria-modal="false"`. If you relied on the dialog role for a non-modal sheet, set `role` through `styles.root` (it still wins).

  Tabs: a `Tabs.Tab` sets `aria-controls` only while its `Tabs.Panel` is mounted (panels register with the `Tabs` root), so a tab strip without panels, or a panel unmounted by `keepMounted={false}`, no longer points at a missing id (axe `aria-valid-attr-value`). A caller's own `aria-controls` on `Tabs.Tab` now wins over the generated one.

### Patch Changes

- 744cf71: Sheet: the handle no longer cycles the detent after a drag. On the web a mouse drag that starts on the handle ends with a `click` on it, so the sheet stepped once more after it settled (dragging from half down to peek landed on full). A press in the same pointer cycle as a drag is now ignored; a later tap and keyboard / assistive-tech activation of the handle still cycle.
- f2512b5: Sheet: a slow drag settles on the snap nearest where it was released. The fling bias ("a flick advances at least one snap") counted from the snap nearest the RELEASE point, so a drag up from the lowest of three snaps that let go just past the middle one, at any speed over 300 px/s (an unhurried touch drag), was pushed on to the top snap. The bias now counts from the snap the drag started on, only flings (500 px/s and up, was 300) are projected forward at all, and a fling lands at most one snap past the one nearest its release. `settle()` takes an optional `startOffset`; the drag gesture passes it.
- Updated dependencies [069938f]
- Updated dependencies [8626180]
- Updated dependencies [633e669]
- Updated dependencies [5991b24]
- Updated dependencies [326ce54]
- Updated dependencies [e282fbd]
- Updated dependencies [574ac98]
  - @knitui/components@0.13.0
  - @knitui/core@0.13.0
  - @knitui/hooks@0.13.0
  - @knitui/icons@0.13.0

## 0.3.14

### Patch Changes

- c135642: Sheet (native): a sheet that is open and at rest no longer vanishes. Reanimated writes the panel's `translateY` to the native view only when it changes; when the view lost that write (a modal sheet closing over a persistent one, the screen re-rendering after a sign-in: about one time in three on Android) the panel stayed at the off-screen value it started from while the sheet's state still said "open". The panel host now re-sends its transform after every render.
- Updated dependencies [10b4ce3]
- Updated dependencies [784af02]
- Updated dependencies [e6492e4]
  - @knitui/components@0.12.2
  - @knitui/core@0.12.2
  - @knitui/hooks@0.12.2
  - @knitui/icons@0.12.2

## 0.3.13

### Patch Changes

- Updated dependencies [c372c5d]
  - @knitui/components@0.12.1
  - @knitui/core@0.12.1
  - @knitui/hooks@0.12.1
  - @knitui/icons@0.12.1

## 0.3.12

### Patch Changes

- Updated dependencies [8b4d429]
  - @knitui/components@0.12.0
  - @knitui/core@0.12.0
  - @knitui/hooks@0.12.0
  - @knitui/icons@0.12.0

## 0.3.11

### Patch Changes

- Updated dependencies [c843078]
- Updated dependencies [c843078]
  - @knitui/core@0.11.0
  - @knitui/hooks@0.11.0
  - @knitui/components@0.11.0
  - @knitui/icons@0.11.0

## 0.3.10

### Patch Changes

- 26d50da: Scoped overlay hosts + a carousel `scrollsToTop` pass-through (for native modal screens and the iOS status-bar tap):

  - New `OverlayHost` (`name`, `children`): mounts a scoped `PortalHost` over its subtree, and every kit overlay inside it — `Popover` (and so `Menu`/`Combobox`/date-picker dropdowns), `Tooltip`, `Modal`/`Drawer`, `Affix`, and a modal `@knitui/sheet` `Sheet` — teleports there instead of `"root"`. Wrap an iOS `formSheet` / `fullScreenModal` screen in it so its overlays stop drawing behind the modal. Outside an `OverlayHost` nothing changes.
  - `useOverlayHost()` returns the host overlays should use at that point in the tree (`"root"` by default); `useTopmostOverlayHost()` returns the top-most mounted scoped host app-wide, for global layers (toasts) that live outside every scope. `ROOT_OVERLAY_HOST` names the default.
  - Native floating positioning measures a scoped host's window origin, so a dropdown inside a `formSheet` lands on its trigger.
  - `Carousel` takes `scrollsToTop` (iOS, `scrollMode="native"`): pass `false` on a rail so the page's own scroller keeps the status-bar tap.

- Updated dependencies [26d50da]
- Updated dependencies [26d50da]
  - @knitui/components@0.10.0
  - @knitui/core@0.10.0
  - @knitui/hooks@0.10.0
  - @knitui/icons@0.10.0

## 0.3.9

### Patch Changes

- Updated dependencies [bf9eeb1]
  - @knitui/core@0.9.0
  - @knitui/components@0.9.0
  - @knitui/hooks@0.9.0
  - @knitui/icons@0.9.0

## 0.3.8

### Patch Changes

- Updated dependencies [c25c51f]
  - @knitui/components@0.8.1
  - @knitui/core@0.8.1
  - @knitui/hooks@0.8.1
  - @knitui/icons@0.8.1

## 0.3.7

### Patch Changes

- Updated dependencies [8de27f7]
- Updated dependencies [85594a1]
  - @knitui/core@0.8.0
  - @knitui/components@0.8.0
  - @knitui/hooks@0.8.0
  - @knitui/icons@0.8.0

## 0.3.6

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

- Updated dependencies [edcec97]
- Updated dependencies [15a329c]
- Updated dependencies [59d065b]
  - @knitui/components@0.7.0
  - @knitui/core@0.7.0
  - @knitui/hooks@0.7.0
  - @knitui/icons@0.7.0

## 0.3.5

### Patch Changes

- caa2d7e: Point every `types` entry at the built declarations (`lib/typescript/*.d.ts`) instead of at the shipped TypeScript source.

  These packages ship their source and resolve it at runtime (`source`, `react-native` and `default` all still point into `src`), but `types` pointed there too — so a consumer's `tsc` typechecked the kit's raw source as part of their own build. That is slow, and it surfaces errors that depend on the consumer's own compiler settings, since `skipLibCheck` does not apply to `.ts` source files. Resolving `types` to real `.d.ts` files makes declaration handling both faster and inert.

  `@knitui/icons` also adds `lib/typescript` to `files`; its declarations were previously built but never published, so the new `types` path would not have existed in the tarball.

  `@knitui/emoji` deliberately keeps `types` on its source: its per-emoji modules ship as pre-generated `.js`/`.d.ts` pairs inside `src`, which `tsc` does not re-emit, so its built barrel cannot resolve them.

- Updated dependencies [487dce4]
- Updated dependencies [ffc254e]
- Updated dependencies [ffb4133]
- Updated dependencies [caa2d7e]
  - @knitui/components@0.6.1
  - @knitui/core@0.6.1
  - @knitui/hooks@0.6.1
  - @knitui/icons@0.6.1

## 0.3.4

### Patch Changes

- 5f44d20: Stop the icon barrel from being pulled into every component

  `@knitui/components` dragged all ~6.1k icon modules into any app that imported a
  single component. The kit SRC-SHIPS, so Metro compiles what it resolves and does
  NOT tree-shake: one line in `internal/ControlIconProvider.tsx` —
  `import { IconProvider } from "@knitui/icons"` — resolved the root barrel
  (`packages/icons/src/index.ts`, 378 KB / 6,153 export lines), and because that
  module is reachable from `Button`, `Chip`, `Accordion` and friends, every glyph
  became part of the graph. Walking the import graph from each package entry,
  honouring `exports` conditions and `.web`/`.native` order:

  | entry                | before                   | after                  |
  | -------------------- | ------------------------ | ---------------------- |
  | `@knitui/components` | 6,490 modules / 4,896 KB | 344 modules / 1,635 KB |
  | `@knitui/sheet`      | 6,506 modules / 4,960 KB | 360 modules / 1,700 KB |
  | `@knitui/carousel`   | 6,541 modules / 5,068 KB | 398 modules / 1,808 KB |
  | `@knitui/media`      | 6,530 modules / 5,056 KB | 384 modules / 1,796 KB |

  That is −94.7% modules and −3,261 KB of source off the components graph, and it
  lands on Metro cold start, on every clear-cache rebuild, and on the JS bundle
  itself for consumers whose bundler cannot shake a src-shipped barrel.

  **`@knitui/icons` gains two subpath exports** (the minor):

  - `@knitui/icons/context` — `IconProvider`, `useIconContext` and their types
  - `@knitui/icons/types` — `IconProps`, `IconNode`, `IconComponent`, `IconType`

  Per-glyph deep imports (`@knitui/icons/IconCheck`) already resolved through the
  existing `./Icon*` wildcard; the provider was the one thing that had no subpath
  and therefore forced the barrel. Nothing was removed — the root barrel still
  exports everything it did.

  **Internal import rewrites** (patch, no API change) across the shipped source of
  `@knitui/components` (`ControlIconProvider`, `Accordion`, `Checkbox/CheckIcon`,
  `Chip`, `CloseButton`, `Combobox`, `Stepper`), `@knitui/carousel` (`Carousel`)
  and `@knitui/media` (the audio/video chrome + `LiveAudioMeter`), each now naming
  the glyph module it actually uses. An ESLint `no-restricted-imports` guardrail in
  `eslint.config.base.mjs` blocks the bare `@knitui/icons` / `@knitui/emoji`
  specifier in shipped `src/**` so this cannot regress; stories, tests and the
  private `@knitui/demo` galleries (which render the whole registry on purpose) are
  exempt.

  **Bundler hygiene, same theme:**

  - `sideEffects` was missing from `@knitui/media`, `@knitui/sheet` and
    `@knitui/plugins`, so webpack/Next had to keep every module of those packages
    even when nothing referenced it. `media` and `sheet` are declared
    `sideEffects: false` (audited: their only module-scope statements are pure
    const initialisers and a `displayName` assignment — the one
    `registerProcessor()` call in `media` lives inside an AudioWorklet source
    string, not in the module). `plugins` lists just its `babel-plugin` entry,
    which really does mutate `process.env.TAMAGUI_IGNORE_BUNDLE_ERRORS` on load.
  - `@knitui/plugins/next-plugin` now sets
    `experimental.optimizePackageImports` for `@knitui/icons`, `@knitui/emoji`,
    `@knitui/components`, `@knitui/dates` and `@knitui/map`, so every Next
    consumer inherits it instead of having to know. Next has to build a barrel's
    full module graph before it can shake it, and `transpilePackages` means it
    compiles the kit's source to do so — with this, a bare-barrel glyph import in
    app code is rewritten to that glyph's own module and the other 6,145 files are
    never compiled. Any `experimental` the app already set is
    merged, not replaced, and its own `optimizePackageImports` entries are kept.

- 5f44d20: Stop overlays, scrolling and looping animations from doing per-frame work

  A pass over every hot path that runs while something is moving — a scroll, a drag,
  an open/close animation — removing work that ran once per frame and did not need to.

  **Floating overlays (web)** — `autoUpdate`'s scroll/resize/element-resize triggers are
  now coalesced into one `requestAnimationFrame`. The capture-phase `scroll` listener
  fires for every scrollable ancestor in the app, and each trigger ran a full
  `getBoundingClientRect` → `computePosition` → `setState` cycle: layout reads
  interleaved with the previous pass's style writes, i.e. a forced synchronous reflow
  per event, several per frame. The first position is still computed synchronously, so
  nothing flashes at an un-positioned origin. The repositioning bail-out also stopped
  `JSON.stringify`-ing both middleware-data bags (twice per pass, per open overlay) in
  favour of a shallow compare.

  **`ScrollArea`** — the scrollbar auto-hide no longer crosses the JS/UI boundary every
  frame on native: `type="hover"`/`"scroll"` (the default) needs only a boolean plus a
  trailing timer, so its `runOnJS` hop is rate-limited on the UI thread, while a real
  consumer (`onScrollPositionChange`, `onScrollEnd`, the reach callbacks,
  `stickToBottom`, `shadows`) still gets every sample. The thumb's per-frame animated
  style carries a transform ONLY — the hover-grow inset moved into its own style — so a
  scroll no longer pushes layout props (`left`/`right`/`height`) through Yoga on every
  frame. Edge fades (`shadows`) keep four booleans in state instead of mirroring the raw
  offset, so a fling re-renders at most once per edge crossing rather than once per
  frame. The web `ResizeObserver` is created once and its observations reconciled per
  commit, instead of being torn down and rebuilt over every child whenever the child
  count changed — which, for a windowed list inside a `ScrollArea`, happened mid-fling
  on every window advance.

  **Looping animations** — `Skeleton`, `Loader`, `Progress` and `Indicator` declare their
  loops unconditionally for stable hook order but render only some of them; every
  undisplayed loop was still scheduled, as a live compositor animation on web and a
  `withRepeat` re-evaluating a worklet every frame on native. A `Loader` paid for four,
  a static `Indicator` and a non-`animate` `Skeleton` for one each. Loops are now
  scheduled only when they actually animate.

  **`useReducedMotion`** — one shared subscription per app instead of one `matchMedia` /
  `AccessibilityInfo` listener per component (nearly every animated part in the kit calls
  it), and the correct value on first render, removing a mount-time re-render per
  instance.

  **`useElementSize`** — bails when a re-measure reports the size it already had, so a
  `ResizeObserver`/`onLayout` re-fire from a visibility flip or a sibling's reflow no
  longer re-renders `Collapse`/`Spoiler`/`Marquee` content.

  **`Sheet`** — the close watcher's gate is evaluated on the UI thread, so a dragging or
  springing panel stops waking the JS thread on every frame with an offset the
  subscriber immediately discards.

  **`Sheet`'s pan gesture was rebuilt on every render.** `animationConfig` is a flat
  record that every call site writes inline, and it is a dependency of `useSheetDrag`'s
  `useMemo` — so a fresh identity rebuilt the `Gesture.Pan()` object each render, and
  RNGH responds by tearing down and re-attaching the native gesture handler. Mid-drag,
  that is a dropped gesture. It is now collapsed to a stable reference while its values
  are unchanged, via a new internal `useStableRecord` (with tests) — the sibling of
  carousel's `modeConfig` stabilisation and map's `useStableStyleValue`.
  `withAnimation`/`gestureConfig` are deliberately left alone: they are functions
  consumed inside worklets, where a JS-thread ref wrapper would break worklet semantics.

  No public API changes; `useLoopingAnimation` (internal) gained an `enabled` option.

- Updated dependencies [5f44d20]
- Updated dependencies [5f44d20]
- Updated dependencies [5f44d20]
- Updated dependencies [5f44d20]
- Updated dependencies [5f44d20]
- Updated dependencies [5f44d20]
- Updated dependencies [5f44d20]
- Updated dependencies [5f44d20]
- Updated dependencies [5c6d758]
  - @knitui/components@0.6.0
  - @knitui/icons@0.6.0
  - @knitui/core@0.6.0
  - @knitui/hooks@0.6.0

## 0.3.3

### Patch Changes

- Updated dependencies [4f7830c]
  - @knitui/components@0.5.0
  - @knitui/core@0.5.0
  - @knitui/hooks@0.5.0
  - @knitui/icons@0.5.0

## 0.3.2

### Patch Changes

- Updated dependencies [5b5a3e0]
  - @knitui/components@0.4.0
  - @knitui/core@0.4.0
  - @knitui/hooks@0.4.0
  - @knitui/icons@0.4.0

## 0.3.1

### Patch Changes

- Updated dependencies [89f8c36]
  - @knitui/components@0.3.0
  - @knitui/core@0.3.0
  - @knitui/hooks@0.3.0
  - @knitui/icons@0.3.0

## 0.3.0

### Minor Changes

- **Sheet.Header / Sheet.Footer: fixed slots around the scrollable content.**

  The slot system gains two fixed (non-scrolling) regions that frame a
  `Sheet.ScrollView`:
  - `Sheet.Header` — pinned below the drag handle and above the content. A good
    home for a title, tabs, or a segmented control that must stay put while the
    body scrolls.
  - `Sheet.Footer` — pinned below the content. A good home for an action bar
    (e.g. a "Done" button) that stays visible regardless of scroll position.

  Both are `styled(Box)` parts with `flexShrink: 0`, so a nested
  `Sheet.ScrollView` (`flex: 1`) fills and scrolls the space between them. They
  are opt-in markers (rendered only when present) and are targetable via the
  per-slot `styles` map (`styles={{ header, footer }}`) alongside the existing
  `root` / `overlay` / `handle` slots.

## 0.2.0

### Minor Changes

- f37a436: **Sheet.ScrollView: scroll↔drag handoff on React Native (nested scroll fix).**

  A `Sheet.ScrollView` nested in the panel now cooperates with the sheet's drag gesture instead of fighting it. Previously the sheet's pan claimed every vertical drag, so the inner list wouldn't scroll on native. The two are now coordinated so a single vertical drag either moves the sheet or scrolls the list — never both:
  - At the top snap the list scrolls normally. Drag it back to the top and keep pulling down and the sheet takes over (collapses toward the next snap, then dismisses), with the panel's motion anchored to the finger so there's no jump.
  - From a partially-open snap the drag moves the sheet, and the list stays pinned to the top so it can't scroll mid-collapse.
  - A downward fling on the list no longer collapses the sheet.

  Implementation notes:
  - On native, `Sheet.ScrollView` is a purpose-built `Animated.ScrollView` bound to the sheet's `Gesture.Native` (so the two recognise simultaneously) and reports its scroll offset back to the pan; it uses the platform scroll indicators. On web it stays a `ScrollArea` wrapper (the browser owns nested scrolling), so behaviour there is unchanged.
  - The handoff decision logic lives in a pure, unit-tested engine module (`engine/handoff.ts`); no public API changed.

## 0.1.2

### Patch Changes

- Updated dependencies [c346356]
- Updated dependencies [737463e]
  - @knitui/core@0.2.0
  - @knitui/components@0.2.0
  - @knitui/hooks@0.2.0
  - @knitui/icons@0.2.0

## 0.1.1

### Patch Changes

- Updated dependencies [407bef6]
  - @knitui/components@0.1.1
  - @knitui/core@0.1.1
  - @knitui/hooks@0.1.1
  - @knitui/icons@0.1.1
