# @knitui/carousel

## 1.3.7

### Patch Changes

- 06e7929: Web: letting go of a dragged slide no longer presses it.

  - `Carousel` in its default (transform) mode and `SwipeDeck`: the browser's `click` after a mouse drag is swallowed, so dragging a card that is a link no longer opens it. A plain click, touch, Enter and screen reader presses are unchanged.
  - `SwipeDeck`: the top card shows the `grabbing` cursor while a mouse drags it, and a press on an image in it no longer starts the browser's own image drag.

## 1.3.6

### Patch Changes

- Updated dependencies [faa5422]
- Updated dependencies [31a25b3]
- Updated dependencies [cf1bbb5]
  - @knitui/core@1.5.0
  - @knitui/hooks@1.5.0
  - @knitui/components@1.5.0
  - @knitui/icons@1.5.0

## 1.3.5

### Patch Changes

- Updated dependencies [75aa131]
  - @knitui/components@1.4.0
  - @knitui/core@1.4.0
  - @knitui/hooks@1.4.0
  - @knitui/icons@1.4.0

## 1.3.4

### Patch Changes

- Updated dependencies [f473a94]
  - @knitui/components@1.3.1
  - @knitui/core@1.3.1
  - @knitui/hooks@1.3.1
  - @knitui/icons@1.3.1

## 1.3.3

### Patch Changes

- e992532: With the keyboard up on native, the first tap on a control in a teleported layer (a `Sheet`, `Modal`, `Drawer` or dropdown) now presses it, even when that layer was rendered inside a `ScrollArea`, `VirtualList` or native-scroll `Carousel`. While such a layer is open, those scrollers use `keyboardShouldPersistTaps="handled"` unless you set the prop yourself; before, they captured the tap only to dismiss the keyboard. New exports: `useTeleportedLayerScope` and `resolvePersistTaps` give a raw `ScrollView` of your own the same behaviour, and `useRegisterTeleportedLayer` marks a custom portal layer.
- Updated dependencies [e992532]
- Updated dependencies [e992532]
- Updated dependencies [e992532]
- Updated dependencies [e992532]
- Updated dependencies [e992532]
  - @knitui/components@1.3.0
  - @knitui/hooks@1.3.0
  - @knitui/core@1.3.0
  - @knitui/icons@1.3.0

## 1.3.2

### Patch Changes

- 7306fd9: A change of the data's shape no longer remounts the slides around the active one. The track went back to its default position in an effect, a frame after the new data had rendered around the old centre; a slide whose index moved with the data (a controlled carousel whose list was re-sorted or cut) fell outside the window for that frame and was unmounted and mounted again, reloading its pictures and losing its state. The position now changes in the render that brings the new shape, and a moved `defaultIndex` counts as a new default position.
- 7306fd9: One wheel step per gesture on web. A trackpad swipe keeps sending wheel events for a second or more of inertia, well past the cooldown, and each stretch of it over the threshold paged again: one swipe moved two or three pages. A gesture now ends on a pause, or when the deltas grow again after decaying (a second swipe made inside the first one's tail); a mouse wheel's notches still each step. A vertical carousel also leaves a mostly sideways scroll alone, so a horizontal carousel around it (a rail of vertical stacks) receives its swipes.

## 1.3.1

### Patch Changes

- 84d2f7c: Appending items no longer interrupts a drag or settle. Without `loop`, a data-length change that leaves the active item in range moves nothing: an item's offset doesn't depend on the count. Before, the carousel re-seated the offset anyway, which cancelled a settle in flight and snapped the card back. Shrinking the data under the active item still clamps to the last one.

## 1.3.0

### Minor Changes

- cc99dcd: New `invertDrag` prop: the carousel runs the other way round under a drag. A drag down (vertical) or right (horizontal) steps toward the end, and a fling likewise. Use it for a deck whose next card sits behind or above, pulled down like a pile. Only the main-axis drag flips: the `crossAxis` drag, the wheel, the arrow keys and the ref keep their directions. `scrollMode="native"` ignores it.

## 1.2.0

### Minor Changes

- bf5266f: Two-axis decks and stack fixes.

  - New `crossAxis` prop: a second drag axis on the same slides, `index` and callbacks. On a vertical stack, a vertical drag runs the stack and a horizontal drag pages sideways (`crossAxis.mode`, default `"normal"`). Each drag locks to its dominant axis over the first 10px. Wheel and arrow keys follow the same split. `next` / `prev` / `scrollTo` take `axis: "cross"` for side buttons. New types: `CarouselCrossAxis`, `CarouselAxis` and `CarouselModeConfig`.
  - New `modeConfig.exit` for the stack modes: `"back"` sends a card you step past under the incoming card and to the back of the deck, instead of flying it off over the deck (`"fly"`, the default).
  - Stack modes showed the wrong cards behind the front one. Every slide past `showLength` stayed visible at the last step, all at `zIndex` 0. They then painted in mount order, so a slide from the end of the data covered the deck. Slides past the deck now fade out and the paint order is strict. Fade, depth, flip, cube, coverflow and parallax had the same `zIndex` tie from one page out and are fixed too. Flip also hides slides a full turn away.
  - Android: slides now paint in stacking order. The track renders the window in paint order and gives each slide host a settled `zIndex` (+ `elevation`) prop. Reanimated's animated `zIndex` never re-sorted Android views.
  - The pan now activates only along the carousel's axis and fails across it (`activeOffset*` / `failOffset*`, replaced by any activation config passed in `gestureConfig`), so a page, map or outer carousel keeps the other axis.
  - A touch that never turns into a drag now settles. Each `onScrollStart` gets its `onScrollEnd`, autoplay resumes, and an animation the touch interrupted lands on a page.
  - A controlled `index` that only echoes the carousel's own last `onScrollEnd`, committed late, no longer snaps the deck back mid-drag.
  - A wheel event the carousel handles no longer reaches a parent's wheel handler, small deltas included.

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

## 0.3.16

### Patch Changes

- Updated dependencies [9955de3]
  - @knitui/components@0.14.0
  - @knitui/core@0.14.0
  - @knitui/hooks@0.14.0
  - @knitui/icons@0.14.0

## 0.3.15

### Patch Changes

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

- edcec97: Show a `grabbing` cursor while a mouse drag is actually under way

  The transform-mode track is dragged by RNGH's `Gesture.Pan()` (`useDragGesture`,
  shared with native), which knows nothing about cursors — so a mouse user got no
  feedback at all that the rail was moving with the pointer. A new web-only
  `useDragCursor` paints `grabbing` once travel passes the same 5px threshold the drag
  itself uses, and restores whatever the carousel's own styling asked for on release.

  Deliberately no idle `grab` hint: the cursor is untouched until a drag is genuinely
  in progress, so hovering a carousel and plain clicks on a slide look exactly as they
  did. The move/release listeners sit on the document rather than the host, because a
  drag routinely travels and ends outside the carousel and a `pointerup` we never heard
  would leave the cursor stuck on `grabbing` — as would unmounting mid-drag, which the
  cleanup now also covers.

  `scrollMode="native"` keeps getting its cursor from `useDragScroll` (it drags
  `scrollLeft`, not the pan gesture), which is brought in line with the same rule: it
  no longer stamps an idle `grab` on the track, and it restores the original cursor on
  release instead of resetting to `grab` — previously it overwrote the track's own
  cursor for the lifetime of the component.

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

- 5f44d20: Cut the per-frame and per-slide work the carousel does while scrolling

  Six verified hot paths, all in the scroll/fling loop:

  **`modeConfig` was memoized by object identity.** `modeConfig` is documented (and
  used everywhere) as an inline literal, so it was a fresh object every render and
  `useLayout` rebuilt the layout worklet every render. That closure is a dependency
  of every mounted slide's `useAnimatedStyle`, so Reanimated tore down and
  re-installed the style mapper of EVERY mounted slide on every render, the slide
  `React.memo` never held, and on web the painter ran a full `paintAll()` over all
  entries. It is now compared shallowly and collapsed to a stable reference, so an
  unchanged config produces the same worklet. The public prop is unchanged — keep
  passing it inline.

  **Every mounted slide had its own JS-thread listener on `offset` (web).**
  `scrollMode="native"` mounts all slides — `count * 3` in loop mode — and each one
  subscribed to `offset` separately. A 30-item looped rail therefore turned a single
  `offset.value` write into 90 JS callbacks and 90 shared-value writes, on the main
  thread, for every scroll event the browser fired. There is now ONE listener in the
  track over a registered-slot map (the same design the web painter uses), computing
  the scroll position once: 90 callbacks → 1, 90 writes stay but cost one loop.

  **The tracks are memoized.** `Track` / `NativeTrack` re-rendered on every settled
  index change (once per page crossed during a fling), rebuilding the element — and
  re-running `getItem` / `keyExtractor` — for every mounted slide. Both are now
  `React.memo`; combined with the `modeConfig` fix every prop is identity-stable on
  such an internal re-render, so the slides are left alone. `useResolvedSource` now
  folds the source version into its accessor identity, which is what lets a
  memoized track still notice that an async page has landed.

  Slide content is deliberately NOT insulated from a parent re-render: making
  `renderItem`'s identity permanently stable (a render-time ref proxy) would hold
  the memo across parent renders too, but it silently freezes slide content whenever
  an inline `renderItem` closes over changed state — the classic `FlatList`
  `extraData` bug. Two tests now guard that in both scroll modes.

  **`onProgressChange`'s callback form is coalesced — a cadence change.** The
  UI-thread reaction hopped to JS on every single frame while dragging or flinging;
  a consumer that puts the value in React state (the natural thing to write) paid a
  full render per frame, which is guaranteed jank on Android. The callback form is
  now throttled to ~30 Hz (one hop per 32 ms) and is always flushed with the exact
  final value when the scroll settles, so "where did we land" logic is unaffected —
  but a callback wired straight to an animation will now see roughly half as many
  samples. Pass a `SharedValue` instead for per-frame fidelity: it is written on the
  UI thread with no hop, is unthrottled, and is now documented as the preferred form.

  **Pagination derived selection per dot.** Each dot installed its own
  `useAnimatedReaction` over `progress`, which the carousel writes every frame — one
  mapper evaluation per dot per frame on the UI thread, linear in dot count. The
  selected index is now derived ONCE per row (`useSelectedIndex`) and handed down as
  a boolean; a 10-dot row goes from 10 subscriptions to 1. Each dot keeps its own
  declarative transition, and the fill variants (`Pagination.Basic` / `.Custom`)
  keep their per-dot fill `useAnimatedStyle`. Minor behaviour change: at the loop
  seam the fill variants now select dot 0 (rounding wraps into real-item space)
  instead of selecting no dot at all.

  **A side effect inside a `setState` updater.** `Track` assigned its travel
  direction inside the `setCenter` reducer, which React may invoke twice (StrictMode
  / concurrent replay); the second pass compared against the already-advanced value
  and could record the wrong direction, costing a mis-aimed prefetch. It is now
  derived outside the updater against a ref.

  Also corrected `useSharedValueListener`'s docstring, which claimed `addListener`
  works "on native and on web". In Reanimated 4 a listener can only be added on the
  UI runtime, so an ungated call from the JS thread throws on native — every call
  site is gated to web or lives in a `.web` file, and the docstring now says so.

  **The 3D layout worklets allocated a throwaway array per slide per frame.**
  `coverflow`, `flip` and `cube` built their transform as `[...persp, …]`, which
  allocates an intermediate `persp` array and then copies it element by element into the
  real one — multiplied by the mounted window size times the frame rate, on the UI thread
  on native, where the resulting GC pressure is visible as fling jank. The array is now
  built in one shot per branch, and the `perspective > 0` test and the axis/vertical
  choice are hoisted to closure-creation. The returned array stays fresh per call on
  purpose: reanimated converts it on assignment and it must not be reused or mutated.

  **The web painter rewrote four style properties per slide per painted frame.**
  `opacity`, `zIndex`, `transformOrigin` and `backfaceVisibility` were re-assigned every
  paint even though the default `normalLayout` emits none of them — four wasted CSSOM
  writes per slide per frame, each dirtying the element's inline style. They are now
  diffed against a per-entry cache, so the steady state is zero writes. `transform` is
  deliberately still written unconditionally: `Item.web` also writes it via
  `initialStyle`, so a cached value could read as already-applied and strand the slide
  at a stale transform.

  **Each pagination dot re-rendered on every page change.** Only one dot's `selected`
  flips, but every dot rebuilt its `useReducedTransition` and its Tamagui `CarouselDot`.
  `Dot` is now `React.memo`'d, with the row stabilising `onPress` (every caller writes it
  inline). `renderDot` is deliberately NOT stabilised — an inline renderer closes over
  its own state, and freezing it is the `FlatList` `extraData` trap.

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

- 05b8d7b: feat(carousel): add `SwipeDeck` — a Tinder-style, cross-platform (React Native + Web) swipe deck.

  The top card free-drags in 2-D and commits a like / nope / super-like past a directional
  threshold (distance or flick velocity), flying off while the next card rises. The visual is a
  pluggable **effect** (`tinder` / `stack` / `fan` / `swipe`, or a custom worklet), driven by a
  richer `DeckCardState` (animated stack `depth` + live drag) — the deck's analogue of the
  carousel's scalar `progress`.

  Includes per-direction **stamps** (custom `renderStamp` or built-in `stampLabels`), an imperative
  `ref` (`swipe` / `swipeLeft` / `swipeRight` / `swipeUp` / `getActiveIndex`), `onSwipe*` /
  `onActiveIndexChange` / `onEmpty` callbacks, `renderEmpty`, a mounted-window `stackSize`, and the
  kit's standard `styles` per-slot map (`root` / `card` / `stamp`). Additive — no changes to the
  existing `<Carousel>` / `<Pagination>` surface.

## 0.2.0

### Minor Changes

- ef6db30: feat(carousel): support `loop` in `scrollMode="native"`

  Native scroll mode now honours `loop` instead of forcing it off (and no longer
  warns when `loop` is requested). Looping is realised by cloning the data ring
  `LOOP_COPIES` times in the scroll content and silently recentring the scroll
  position into the middle copy on settle — the jump is exactly one ring of
  pixel-identical clones, so it's invisible, and mod-invariant to the engine's
  progress/index math. Programmatic `next`/`prev`/`scrollTo` travel to the
  nearest ring copy (shortest visual path). Works on web and native, horizontal
  and vertical; `loop={false}` keeps the finite start-aligned behaviour.

## 0.1.2

### Patch Changes

- 77ee0bb: Carousel: add `scrollMode="native"` — an opt-in "normal scroll" mode backed by a
  real platform scroll container (an `Animated.ScrollView` on native, an
  overflow-scroll surface with CSS scroll-snap on web). Scrolling, momentum and
  rubber-band overscroll are the OS's own and nothing runs per frame on the JS
  thread. The live scroll position is mirrored into the same scroll-offset shared
  value the transform engine uses, so pagination, `progress`/`onProgressChange`,
  the active index, controlled `index` and the imperative `ref`
  (`next`/`prev`/`scrollTo`) keep working. `snapEnabled` / `pagingEnabled` /
  `overscrollEnabled`, `vertical` and `itemSize`/`itemWidth`/`itemHeight` are
  honoured. Native mode mounts every slide (no windowed virtualization), forces
  `loop` off, and ignores the transition `mode`/`customAnimation` (slides lay out
  in normal flow). Default stays `scrollMode="transform"` — no behaviour change for
  existing usage.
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
