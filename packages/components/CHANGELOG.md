# @knitui/components

## 1.5.0

### Patch Changes

- cf1bbb5: `useMove` takes an `axis` handler option. On native, an axis-locked drag waits until it knows its direction: along the track it scrubs, across it changes nothing and gives the touch to the scroll view around it, and a touch that never moves sets the value where it landed. `Slider` and `RangeSlider` lock to their orientation, so scrolling a list of sliders no longer nudges the one the thumb lands on.
- Updated dependencies [faa5422]
- Updated dependencies [31a25b3]
- Updated dependencies [cf1bbb5]
  - @knitui/core@1.5.0
  - @knitui/hooks@1.5.0
  - @knitui/icons@1.5.0

## 1.4.0

### Minor Changes

- 75aa131: ScrollArea: control where the scrollbars sit.

  - `scrollbarInsets` sets where each scrollbar track starts and stops (`top`/`bottom` for the vertical bar, `left`/`right` for the horizontal bar, or one number for every edge), e.g. to keep the bar below a sticky header. Only the scrollbar moves; the content and scroll range are unchanged.
  - `scrollbarEdgeOffset` moves each bar in from the edge it runs along (`y` = vertical bar from the right, `x` = horizontal bar from the bottom). The corner and the `offsetScrollbars` gutter follow.

### Patch Changes

- @knitui/core@1.4.0
- @knitui/hooks@1.4.0
- @knitui/icons@1.4.0

## 1.3.1

### Patch Changes

- f473a94: The `expo-image` dependency is now `~58.0.19`, the version Expo SDK 58.1 expects. Apps on SDK 58.1 no longer get an `expo-image` mismatch from `expo doctor`. The kit is now developed and tested against Expo 58.1 and React Native 0.88.1.
  - @knitui/core@1.3.1
  - @knitui/hooks@1.3.1
  - @knitui/icons@1.3.1

## 1.3.0

### Minor Changes

- e992532: `Avatar` takes a `fallbackSrc`: an image tried when `src` fails to load, before the initials or placeholder. Changing either source starts over from `src`.
- e992532: Escape now closes only the topmost overlay, and focus returns to that layer's own opener. This covers a stack of `Modal`s and `Drawer`s, and a modal `Sheet` stacked with either of them; previously every open layer closed on one press. A top layer with `closeOnEscape={false}` swallows Escape instead of letting it close the layer beneath. New exports: `useEscapeLayer` puts a custom modal layer on the same stack, and `hasOpenEscapeLayer` reports whether one is open.
- e992532: With the keyboard up on native, the first tap on a control in a teleported layer (a `Sheet`, `Modal`, `Drawer` or dropdown) now presses it, even when that layer was rendered inside a `ScrollArea`, `VirtualList` or native-scroll `Carousel`. While such a layer is open, those scrollers use `keyboardShouldPersistTaps="handled"` unless you set the prop yourself; before, they captured the tap only to dismiss the keyboard. New exports: `useTeleportedLayerScope` and `resolvePersistTaps` give a raw `ScrollView` of your own the same behaviour, and `useRegisterTeleportedLayer` marks a custom portal layer.

### Patch Changes

- e992532: `ScrollArea` (web) no longer turns Space, Home, End, Page Up/Down or the arrow keys into a scroll when they come from a field or widget inside it (inputs, textareas, selects, buttons, contenteditable, ARIA widgets such as sliders and listboxes). Plain content and the focused viewport still scroll.
- Updated dependencies [e992532]
  - @knitui/hooks@1.3.0
  - @knitui/core@1.3.0
  - @knitui/icons@1.3.0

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

- Updated dependencies [b3248ba]
  - @knitui/core@1.2.2
  - @knitui/icons@1.2.2
  - @knitui/hooks@1.2.2

## 1.2.1

### Patch Changes

- c40136a: Make media playback hold up on real networks.

  - Fix an Android crash whenever a pressable control with an SVG icon left its
    `disabled` or `loading` state. Media hit it every time buffering ended.
  - `playing` now means playback was asked for, so Pause stays available and pressable
    through a stall. Audio and video chrome stay enabled while buffering, and video always
    shows its buffering overlay.
  - `play()` after the end restarts, `play()` after an error retries, and `retry()` picks
    up where it stopped. `replay()` no longer leaves iOS stopped at 0:00.
  - Errors no longer vanish on Android, so a dead URL shows an error instead of loading
    forever. A stream that dies mid-track is an error rather than a finished track, and on
    web a stream that stops responding fails after 30 seconds.
  - Web audio reports buffering, web video no longer sticks at `loading` or leaves
    unhandled `play()` rejections, and a finished playlist starts over.
  - The audio control row fits narrow screens.

  The repo's `expo-audio` patch also gains native fixes. On iOS, remote audio no longer
  downloads the whole file before it starts, stalls reach JS, servers without range support
  play from one sequential download, and live, chunked and extension-less HLS sources play.
  On Android, extension-less HLS plays. These apply only to apps that carry the patch.
  - @knitui/core@1.2.1
  - @knitui/hooks@1.2.1
  - @knitui/icons@1.2.1

## 1.2.0

### Minor Changes

- 1cb50bc: Image (web): the `<img>` takes `srcSet`, `sizes`, `decoding` and `fetchPriority` (which wins over `priority`), and writes the source's intrinsic `width` / `height` (`src={{ uri, width, height }}`, or numeric `width` / `height` props) as attributes, so the browser picks the variant for the layout width and pixel ratio and knows the aspect ratio before a byte arrives. They land on the `<img>` itself, never its wrapper, and are in the server HTML, ahead of `src`, for the preload scanner. A URL or `data:` `placeholder` is now painted as a CSS background on a layer under the photo instead of a second `<img>`, so a decoded ThumbHash shows in the server HTML before any script runs; it still goes once the photo loads. Native drops the four web attributes before expo-image sees them.
- 1cb50bc: Image (web): `sources` (`{ srcSet, type, sizes?, media? }[]`) gives the `<img>` format alternatives — the standard `<picture>` fallback. Given, the `<img>` is wrapped in a `<picture>` (`display: contents`, so the box layout is unchanged) with one `<source>` per entry before it, in the server HTML too; the browser downloads the first source whose `type` it decodes, else the `<img>`'s own `src` / `srcSet`. So `sources={[{ type: "image/avif", srcSet: avif, sizes }]}` with a WebP `src` / `srcSet` fetches only the AVIF where it is supported and only the WebP elsewhere. The `<img>` keeps every attribute, the load / error events and the placeholder behaviour. After an error, `fallbackSrc` now renders alone: the failed `srcSet`, `sizes` and `sources` go with the primary, so the browser can't keep picking them. `loading` (`"lazy"` default, `"eager"` for the one LCP image) is now a typed web prop too. Native ignores `sources` and `loading` (expo-image picks its own format and loads eagerly).

### Patch Changes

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

- 475f89d: Overlays no longer draw over the screen in front of a backgrounded stack screen.

  - `@knitui/core`: `<Provider>` takes an optional `useScreenFocus` hook, such as React Navigation's or Expo Router's focus state wrapped so it returns `true` outside a navigator. `useScreenFocused()` reads the current value. Without the prop, every screen counts as focused and nothing changes.
  - `@knitui/components`: Popover, Menu, Tooltip, Combobox, Modal, Drawer and Affix render through the new `OverlayPortal`. While their screen is unfocused they stay inside that screen instead of teleporting into the shared host, and they come back, still open, when it is focused again. `OverlayPortal` is exported for custom overlays.
  - `@knitui/sheet`: a modal `Sheet` follows its screen's focus the same way.
  - `@knitui/media`: when the active player's screen is frozen in a navigation stack, the shared video surface now stays out of sight instead of drawing at the top of the app.

  See "Overlays in a navigation stack" on the Portal docs page for the Expo Router hook.

### Patch Changes

- 475f89d: `variant="gradient"` without a `gradient` prop now paints the theme gradient (`color5` to `color9` at 45°), as documented, instead of nothing. This covers `ActionIcon`, `Alert`, `Avatar`, `Badge`, `Button`, `CloseButton`, `Pill` and `ThemeIcon`. A `gradient` prop still overrides it.
- Updated dependencies [475f89d]
- Updated dependencies [475f89d]
  - @knitui/core@1.1.0
  - @knitui/hooks@1.1.0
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
  - @knitui/icons@1.0.0

## 0.14.0

### Minor Changes

- 9955de3: Image (web): the kit renders its own `<img>` on the web instead of expo-image's web build, so an image shows as soon as the browser can. expo-image added its `<img>` from an effect (a blank frame on every mount, an empty box in server-rendered HTML) and started each mount's fade at `opacity: 0`, cached or not; a virtualized list, a revisited page or a hydrating one remounts images all the time, so they blinked. The `<img>` is now in the first render and in the SSR markup, never held hidden, lazy-loaded by default (`loading`, `priority` → `fetchpriority`), with `contentFit` / `contentPosition`, `blurRadius`, URL `placeholder`s and expo-image's load / error / display payloads as before. `Image.prefetch` warms the browser cache. Native is unchanged (expo-image, `Image.native.tsx`).

  **Behaviour change (web):** `transition` no longer fades on the web; it stays a native fade. BlurHash / ThumbHash placeholders and `tintColor` do not render on the web, and the cache-management statics (`clearMemoryCache`, `clearDiskCache`, `getCachePathAsync`, `generateBlurhashAsync`, `loadAsync`) are no-ops there.

### Patch Changes

- @knitui/core@0.14.0
- @knitui/hooks@0.14.0
- @knitui/icons@0.14.0

## 0.13.0

### Patch Changes

- 069938f: Avatar: the photo gets `alt=""`. The frame already carries `role="img"` and the `aria-label`; without an alt some screen readers announced the image file name (WCAG 1.1.1).
- 8626180: Card: importing the module no longer reads a token. The context default resolved `$lg` at module scope, which threw when `Card` was evaluated before the Tamagui config was registered (e.g. an SSR chunk loading ahead of the config). A `Card.Section` outside any `Card` now resolves the default padding on render.
- 633e669: Font tokens are `rem` on the web, so browser text-only zoom and a raised default font size now scale the kit's text (WCAG 1.4.4). The `size` and `lineHeight` sections of every font — the stock `fonts` and everything `createTheme` builds, including `fontSizes` and per-font `fonts.*.size` / `lineHeight` px overrides — are emitted as `px / 16` rem on the web (`$md` → `1.125rem`, its line height → `1.625rem`); native keeps numbers. With the default 16px root every size renders the same px as before. The Textarea's per-size line height is now the matching line-height token instead of a px number, so its rows grow with the text.

  **Behaviour change (web):** reading a font token's value from the config (`config.fonts.body.size.md`, `getVariableValue` on a font token) now returns a rem string instead of a number. For px math use `getFontSize` / `getLineHeight`, which stay numeric on every platform. Raw numeric `fontSize` / `lineHeight` props are untouched and stay px. No new public API; nothing to migrate for apps that only use `$` tokens.

- 5991b24: Image (web): an image the browser already had is shown. A cached image fires `load` as soon as its `<img>` is created, which in a concurrent render can land before the commit; React drops the event and expo-image's fade held the image at `opacity: 0` for good. After mount (and on each new source) a committed `<img>` that is `complete` with a `naturalWidth` and never reported `load` now gets it re-dispatched, so the fade runs and `onLoad` fires once.
- 326ce54: PinInput: new `name` and `form` props (web only). With a `name`, one `<input type="hidden">` carries the joined code, so a surrounding form submits it as a single field (what password managers and one-time-code autofill look for). The per-character boxes stay nameless; native ignores both props.
- e282fbd: Sheet: new `aria-label` / `aria-labelledby` props name the panel, on the element that carries its role (native: `aria-label` becomes the panel's `accessibilityLabel`). A modal sheet stays a dialog (`role="dialog"`, `aria-modal="true"`). A non-modal sheet (`modal={false}`, a persistent panel such as a browse sheet over a map) is no longer a dialog: it is a `role="region"` landmark when named, and has no role when not. Before, every sheet was `role="dialog"` with no way to name it (axe `aria-dialog-name`).

  **Behaviour change (web):** a `modal={false}` sheet loses `role="dialog"` and `aria-modal="false"`. If you relied on the dialog role for a non-modal sheet, set `role` through `styles.root` (it still wins).

  Tabs: a `Tabs.Tab` sets `aria-controls` only while its `Tabs.Panel` is mounted (panels register with the `Tabs` root), so a tab strip without panels, or a panel unmounted by `keepMounted={false}`, no longer points at a missing id (axe `aria-valid-attr-value`). A caller's own `aria-controls` on `Tabs.Tab` now wins over the generated one.

- 574ac98: SimpleGrid: the gutter no longer overflows the parent. The grid used a negative-margin track, so inside a fixed-width scrolling column it reached half a gap past each edge and scrolled sideways. Rows now use `rowGap`; in `cols` mode the column gap is split across each cell's inline padding by column index (equal column widths, outer columns flush); `minColWidth` mode uses `columnGap`. The API and the visual spacing are unchanged.
- Updated dependencies [633e669]
  - @knitui/core@0.13.0
  - @knitui/hooks@0.13.0
  - @knitui/icons@0.13.0

## 0.12.2

### Patch Changes

- 10b4ce3: Input / NativeSelect: the text no longer sits too far from a `leftSection`/`rightSection`. A section is a control-height square that already holds the gap around its icon, but the host still added its own horizontal padding on that side (26px icon→text vs 10px border→icon at `md`). The host padding is now dropped on any side carrying a section, loader, clear button or chevron — on web and native. A padding prop passed to the input still wins.
- 784af02: Transition (native): a `keepMounted` child no longer crashes with "Rendered more hooks than during the previous render" when `mounted` turns true. The hidden frame was returned without the Tamagui `transition` prop and got it a render later, which changes an animated view's hook order. Every element the native Transition returns now carries the `transition` key (`null` when there is nothing to animate, e.g. under reduced motion).
- e6492e4: PinInput: Backspace in an empty field works on Android. Soft keyboards (Gboard) send neither a key event nor a text change for it, so a wrong digit could not be walked back to from the keyboard. The focused empty field now holds a zero-width space on Android; deleting it steps back and clears the previous character. Also, an `onFocus`/`onBlur` passed through `getInputProps` is now called alongside the row's own handlers instead of replacing them (replacing them broke the focused-field tracking the placeholder relies on).
  - @knitui/core@0.12.2
  - @knitui/hooks@0.12.2
  - @knitui/icons@0.12.2

## 0.12.1

### Patch Changes

- c372c5d: Input (web): `placeholderTextColor` no longer leaks onto the DOM `<input>` as an unknown attribute (React "does not recognize the `placeholderTextColor` prop" warning). It now sets the placeholder color through `--t_placeholderColor`, matching native.
  - @knitui/core@0.12.1
  - @knitui/hooks@0.12.1
  - @knitui/icons@0.12.1

## 0.12.0

### Minor Changes

- 8b4d429: Add `SkeletonGroup`: a loading silhouette animated as ONE. It holds invisible for `delayMs` (default 150ms) so a fast load never flashes, fades in, then pulses every grouped block in phase — one compositor animation (web) / one reanimated shared value (native) for the whole layout instead of one loop per `Skeleton`. Grouped `Skeleton`s schedule no loop of their own and are hidden from assistive tech; the group is the single `aria-busy` region (`role="progressbar"`, `label`). Reduced motion keeps the hold and drops the fade and pulse.

### Patch Changes

- @knitui/core@0.12.0
- @knitui/hooks@0.12.0
- @knitui/icons@0.12.0

## 0.11.0

### Minor Changes

- c843078: ScrollArea + VirtualList: pull-to-refresh. New `onRefresh`, `refreshing` and `refreshColor` (theme token or concrete colour, default `$color10`) props mount a theme-tinted RN `RefreshControl` on the native single-axis scroller (and `ScrollArea.Autosize`), so consumers no longer import `RefreshControl` from `react-native` or cast it through `viewportProps`. VirtualList accepts the same three props and forwards them to its ScrollArea. Web accepts and ignores them (an inner web scroller has no pull gesture); the two-axis Pan engine has no native scroller, so it ignores them too.

### Patch Changes

- Updated dependencies [c843078]
  - @knitui/core@0.11.0
  - @knitui/hooks@0.11.0
  - @knitui/icons@0.11.0

## 0.10.0

### Minor Changes

- 26d50da: Button consistency pass (from a consumer-app button audit):

  - `Button` and `ActionIcon` take `href`: on web they render a real `<a href>` with `role="link"` (middle-click / ⌘-click / URL preview work); ignored on native and while disabled/loading.
  - `CloseButton` is now a real, keyboard-focusable `<button>` on web (it was a `<div role="button">`, so its focus ring never fired) and sets `aria-disabled`.
  - Control label at `md` is 16px (was 18px), closing the 14 → 18 gap; the `controlMetrics` docblock table is regenerated from `scales.ts`.
  - `ActionIcon` / `ThemeIcon` corners from `sm` to `xl` are `$md` (8), matching `Button` (were 4 at sm/md).
  - Disabled opacity is 0.6 everywhere (Tabs were 0.4, Pill 0.5, SegmentedControl items 0.45).
  - `Tabs.Tab` and `SegmentedControl` segments get the shared press dip.
  - A loading `Button` with no left section keeps its width: the loader overlays the (invisible, still-announced) label instead of being prepended.
  - `controlIconSize` resolves size tokens (`"$sm"`) like bare keys — Pill's remove ✕ now scales with the pill instead of always drawing at 20px.

- 26d50da: Scoped overlay hosts + a carousel `scrollsToTop` pass-through (for native modal screens and the iOS status-bar tap):

  - New `OverlayHost` (`name`, `children`): mounts a scoped `PortalHost` over its subtree, and every kit overlay inside it — `Popover` (and so `Menu`/`Combobox`/date-picker dropdowns), `Tooltip`, `Modal`/`Drawer`, `Affix`, and a modal `@knitui/sheet` `Sheet` — teleports there instead of `"root"`. Wrap an iOS `formSheet` / `fullScreenModal` screen in it so its overlays stop drawing behind the modal. Outside an `OverlayHost` nothing changes.
  - `useOverlayHost()` returns the host overlays should use at that point in the tree (`"root"` by default); `useTopmostOverlayHost()` returns the top-most mounted scoped host app-wide, for global layers (toasts) that live outside every scope. `ROOT_OVERLAY_HOST` names the default.
  - Native floating positioning measures a scoped host's window origin, so a dropdown inside a `formSheet` lands on its trigger.
  - `Carousel` takes `scrollsToTop` (iOS, `scrollMode="native"`): pass `false` on a rail so the page's own scroller keeps the status-bar tap.

### Patch Changes

- @knitui/core@0.10.0
- @knitui/hooks@0.10.0
- @knitui/icons@0.10.0

## 0.9.0

### Minor Changes

- bf9eeb1: Refresh dependencies to the latest Expo SDK 57 releases.

  - **core / components / plugins:** Tamagui 2.4.6 → 2.7.7 (pinned exactly, so the babel plugin and runtime always match) and `react-native-teleport` 1.1.7 → 1.2.2. The teleport Android `prepareToRecycleView` fix is now upstream, so the local patch is gone. `expo-image` → ~57.0.5.
  - **map:** now targets `maplibre-gl` v6 on web (peer `^6`, was `^5`) and `@maplibre/maplibre-react-native` ^11.4.0 on native. Both use `@maplibre/maplibre-gl-style-spec` 26. maplibre v6 is ESM-only and has no default export; the map package now imports it as a namespace. If your web app imports `maplibre-gl` itself, update it to v6. The canvas-leave handlers now listen to `mouseout`: v6 only fires `mouseleave` for layer-scoped listeners, so the long-press/cursor reset on leaving the map never ran.
  - **media:** `expo-audio` → ~57.0.5, `expo-video` → ~57.0.4.

### Patch Changes

- Updated dependencies [bf9eeb1]
  - @knitui/core@0.9.0
  - @knitui/hooks@0.9.0
  - @knitui/icons@0.9.0

## 0.8.1

### Patch Changes

- c25c51f: `Menu` is now operable from the keyboard: Arrow-key roving focus, focus moved into the dropdown on open, and focus returned to the trigger on close.

  `Menu` rendered `role="menu"` with `role="menuitem"` children but had no key handling at all, and `menuItemTabIndex` defaulted to `-1` — so every item was out of the tab order with nothing to put focus on them. An open menu could not be reached, navigated or activated with a keyboard, which for a `role="menu"` is worse than shipping no role: assistive technology announces a menu whose items cannot be got to. The items also carried `focusRingStyle` while being unfocusable — a dead ring, the exact invariant `src/__tests__/focus-ring.test.tsx` exists to catch, and `Menu` was missing from its case list, which is how this survived.

  What changed:

  - **Roving focus.** <kbd>↓</kbd>/<kbd>↑</kbd> move between enabled items (wrapping, unless `loop={false}`), <kbd>Home</kbd>/<kbd>End</kbd> jump to the ends. Disabled items are skipped. Items are enumerated from the DOM (`[role="menuitem"]`) rather than from cloned children, because a menu's children are arbitrary — items interleaved with labels, dividers and the consumer's own fragments.
  - **Opening from the trigger.** <kbd>↓</kbd> opens the menu focusing the first item, <kbd>↑</kbd> the last. This is also the only way to open a _hover_ menu from the keyboard without pressing it.
  - **Focus management.** `trapFocus` and `returnFocus` are now forwarded to the underlying `Popover`, which already implemented both. They default to `true` for `trigger="click"` and `false` for hover triggers: a menu opened by pointing at something never held focus, so taking it on hover-in — and pushing it onto the trigger on hover-out — would move the caret out of whatever the user was actually doing. Both are overridable per menu.

  `menuItemTabIndex` keeps its `-1` default and its meaning; it is no longer the only way to reach an item, and the docs now say so. Behaviour for pointer users is unchanged.

  `Menu` joins the focus-ring guardrail, along with `ColorPicker`, `Stepper` and `TreeSelect` — three more ring-bearing components the contract test never covered.
  - @knitui/core@0.8.1
  - @knitui/hooks@0.8.1
  - @knitui/icons@0.8.1

## 0.8.0

### Patch Changes

- Updated dependencies [8de27f7]
- Updated dependencies [85594a1]
  - @knitui/core@0.8.0
  - @knitui/hooks@0.8.0
  - @knitui/icons@0.8.0

## 0.7.0

### Minor Changes

- edcec97: `VirtualList` can page backwards and hold the reading position while it does

  `VirtualList` shipped with `onEndReached` only, which covers the ordinary infinite
  feed but not the list whose history grows at the HEAD — a chat thread loading older
  messages, a log tailing backwards. Two new props close that:

  - **`onStartReached`** (+ `onStartReachedThreshold`, default `0.5` viewports) — the
    mirror of `onEndReached`, measured from offset 0, with the same one-shot latch: it
    re-arms only once the list has scrolled back out of the threshold band, so a caller
    whose page lands while still near the top is asked once rather than every frame.
    Like `onEndReached` on a short list it fires on mount at rest, because the list
    genuinely IS at the start.
  - **`maintainVisibleContentPosition`** — holds the reading position across a layout
    change instead of letting the rows slide. Off by default: it takes over the scroll
    offset, which a list that only grows at the tail has no reason to hand over.

  Backwards pagination needs the second prop to be usable at all, because an insert at
  the head moves every row already on screen. With it on, a prepend has its inserted
  height added to the scroll offset in the same frame — pre-paint, in a layout effect,
  since a passive effect would show one frame of the content having dropped by a page's
  worth of height. The anchor is re-derived on every layout bump, because the inserted
  rows start on the ESTIMATE and each real measurement above the anchor moves it again;
  against a 25-row page, a few px of per-row error is a visible drift. It is released
  once nothing above the anchor can still move, or the moment the user's own gesture
  arrives — correcting through a live gesture would fight it.

  Two fixes fall out of the same work:

  - **The size model mis-attributed a prepend.** `resizeLayoutState` preserves
    measurements by INDEX, which is right for an append or a pop and wrong for an
    insert at the head: row 0's measured height stayed on row 0, now a different row,
    and every other measurement read off by the number of rows inserted. The list then
    reflowed for the entire first scroll back up, re-learning heights in slots that
    already claimed to know them. With a `keyExtractor`, measurements are now keyed by
    item rather than by slot, so a prepend carries each one to its row's new index —
    see the keyed size model in the same release.
  - **`scrollToEnd` landed short on unmeasured content.** The destination comes from
    the total height, and on a list opening deep into content it has never measured
    that total is mostly estimate — so hitting it once leaves the last rows short of
    the bottom by the accumulated error (25 chat bubbles a dozen px under their
    estimate is a third of a screen). Under `maintainVisibleContentPosition` a
    non-animated `scrollToEnd` now HOLDS the end and re-derives it as those rows
    measure. Animated calls stay one-shot: an animated scroll reports a stream of
    intermediate positions, and this cannot tell those apart from the user grabbing the
    list mid-flight.

  Both props need `keyExtractor`: a prepend is recognised by finding the previous head
  row at its new index (one key comparison, not a diff), and index keys carry no
  identity to recognise it by. `scrollToIndex` / `scrollToOffset` / `scrollToTop` drop
  any held anchor — an explicit destination outranks whatever the list was holding on
  to.

- 15a329c: **VirtualList: `keepMounted`, keyed identity, and cheaper re-renders.**

  `VirtualList` gained a `keepMounted` prop — an escalating ladder for how much stays
  mounted beyond the live window, so rows can keep their own state (a half-typed input,
  a playing video, in-flight work) instead of losing it the moment they scroll out:

  - `false` (default, unchanged) — pure virtualization; leaving the window unmounts.
  - a number — keep at most that many already-seen rows outside the window, evicting
    the least-recently-visible first (a bounded LRU warm pool).
  - `true` — keep every row that has ever mounted; unbounded, but still lazy.
  - `"all"` — no windowing at all: every row in `data` is mounted immediately, whether
    or not it has been on screen. Mount cost is O(data), so keep it to lists you would
    have rendered with `.map()` anyway.

  Supplying a `keyExtractor` now makes the list's caches follow **items instead of
  slots**: measured heights live in a per-key cache, so a prepend, insert, removal, sort
  or filter moves each row's height (and its retained mount) with its item rather than
  shifting them onto the wrong row. Without a `keyExtractor` the index remains the
  identity, which is only correct for append/pop — as before.

  This subsumes the index-shifting prepend the backwards-pagination work added earlier in
  this release: a prepend is one shape of data change among many, so it now goes through
  the same keyed re-sync, and `prependLayoutState` is gone. `maintainVisibleContentPosition`
  still detects the prepend by key — it needs to know how much height went in at the head
  to absorb it into the scroll offset — it just no longer moves the measurements itself.

  Rows now sit behind two memo boundaries instead of one. The inner boundary depends
  only on `{ item, index, renderItem, extraData }`, so a shifted row offset — which
  happens on every measurement in a variable-height list — or an inline
  `ItemSeparatorComponent` / `styles.item` literal re-renders only the cheap positioned
  wrapper and no longer re-runs your `renderItem`. `styles.item` is also identity-
  stabilised internally, so writing it inline is now free.

  Fixes a crash when `data` shrank below the current window (a filter, a reset, a page
  rollback): the mounted window is clamped to the data, where it previously indexed past
  the end of the array and handed `renderItem` an `undefined` item.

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

- Updated dependencies [59d065b]
  - @knitui/core@0.7.0
  - @knitui/hooks@0.7.0
  - @knitui/icons@0.7.0

## 0.6.1

### Patch Changes

- 487dce4: Fix `NaN` colour channels for an out-of-range hue.

  `hsvaToRgbaObject` picks one of six channel tuples by `hue / 60` and never normalised the hue first, so a negative one indexed off the front of those tuples and produced `NaN` for red, green and blue. `ColorPicker` reaches this on every hue change — it passes the hue straight through as a plain number — which made `convertHsvaTo` serialise `rgb(NaN, NaN, NaN)`. Hues now wrap by Euclidean remainder, so `-60` resolves as `300` and `420` as `60`.

  Colour _strings_ were never affected: a negative hue fails validation and resolves to black, as before.

- caa2d7e: Point every `types` entry at the built declarations (`lib/typescript/*.d.ts`) instead of at the shipped TypeScript source.

  These packages ship their source and resolve it at runtime (`source`, `react-native` and `default` all still point into `src`), but `types` pointed there too — so a consumer's `tsc` typechecked the kit's raw source as part of their own build. That is slow, and it surfaces errors that depend on the consumer's own compiler settings, since `skipLibCheck` does not apply to `.ts` source files. Resolving `types` to real `.d.ts` files makes declaration handling both faster and inert.

  `@knitui/icons` also adds `lib/typescript` to `files`; its declarations were previously built but never published, so the new `types` path would not have existed in the tarball.

  `@knitui/emoji` deliberately keeps `types` on its source: its per-emoji modules ship as pre-generated `.js`/`.d.ts` pairs inside `src`, which `tsc` does not re-emit, so its built barrel cannot resolve them.

- Updated dependencies [ffc254e]
- Updated dependencies [ffb4133]
- Updated dependencies [caa2d7e]
  - @knitui/core@0.6.1
  - @knitui/hooks@0.6.1
  - @knitui/icons@0.6.1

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

- 5f44d20: Stop hot components re-rendering their whole subtree on every keystroke, drag frame and scroll sample

  A pass over the components whose cost scaled with the wrong thing — the number of
  options, marks, pills, rows or tree nodes rather than the number that actually
  changed. All of these are the same shape of defect: a memo that could never hit, or a
  derivation re-run per node instead of once.

  **The select family (`Select`, `MultiSelect`, `TagsInput`, `TreeSelect`,
  `Autocomplete`)** — each Root listed `__triggerProps` in its context `useMemo` dep
  array, but the sugar wrapper assembles that object fresh on every render from a rest
  spread (`...inputProps`), so its identity can never be preserved. The context value
  was therefore new every render and every consumer re-rendered — including the
  deliberately memoized option row, because context propagation walks _past_
  `React.memo`. A comment claimed the churn was intentional; it was self-inflicted.

  `__triggerProps` now rides its own context, read by the one node that consumes it
  (`Select.Trigger`), while the option rows keep subscribing to the behaviour context.
  Removing it from the deps only helps if the memo can then be trusted, so every Root
  handler is `useCallbackRef`-stable (fixed identity, latest closure) and each dep array
  is now complete with the `eslint-disable` gone — previously a hitting memo would have
  served a stale `onSearchChange` or a stale `__triggerProps` callback. `handleSubmit`
  matters twice over: it lands on `<Combobox onOptionSubmit>`, a dep of Combobox's own
  context memo, so churn there reached every `Combobox.Option` regardless.

  **`MultiSelect` / `TagsInput` pills** — the pills were mapped un-memoized, each one
  subscribing to the context that also carries `search`, so typing one character
  re-rendered every chip (a `Pill` + `CloseButton` + icon SVG each), and each got a
  fresh `onRemove` closure because `removeValue`/`removeTag` depended on the current
  value array. Keystroke latency scaled with the number of selected values. The chips now
  subscribe to a search-free context slice and are `React.memo`'d, with a stable
  remove callback, so a keystroke re-renders the field and skips the pills.

  **`Tree`** — `isNodeChecked` and `isNodeIndeterminate` each ran a full recursive
  traversal that allocated a status object per node and did `checkedState.includes(…)`
  per leaf. The documented pattern calls both for every node, so a render was two full
  traversals _per node_: for 200 nodes with 50 checked, roughly 80k object allocations
  and 2M string compares. `useTree` now builds one `Map<value, status>` per
  `(data, checkedState)` in a single pass (with a `Set` for membership) and both helpers
  are O(1) lookups. The exported pure helpers keep their signatures and semantics.

  **`Table`** — `Table.Tbody` cloned every row to inject an index and `Table.Tr` cloned
  every cell to mark the first one, so a 500×8 composed table allocated ~4,500 extra
  element objects and re-walked its children twice per render, with no memo on the
  context-consuming rows and cells. Both walks are replaced by small internal contexts,
  and each is skipped entirely when the feature that needs it is off: zero child walking
  for a default table, 500 provider elements (not 4,000 clones) with column dividers on.
  Rows are no longer cloned, so a memoized row can finally bail out. One incidental fix:
  first-cell marking used `Children.map`'s index, which counts `null`/`false` slots, so a
  conditionally-rendered leading cell drew a divider on the wrong cell.

  **`VirtualList`** — `slots.get("item") ?? {}` allocated a fresh object every render and
  handed it to the memoized `Row`, so every mounted row re-rendered on every windowing
  render and every measurement-driven layout bump; scroll jank scaled with the window
  size instead of with rows entering and leaving. Now a module-level constant. Fixing the
  memo exposed that `extraData` — documented as the re-render trigger for `renderItem` —
  was never passed to the row and only "worked" because the memo was broken; it is now a
  real row prop. Separately, `handleScroll` changed identity every render (through
  `headerH`/`footerH` state and inline range/end-reached callbacks) and lands on
  `ScrollArea`'s `onScrollPositionChange`, which is a dep of the native
  `useAnimatedScrollHandler` — so the Reanimated worklet scroll handler was rebuilt on
  every windowing render, i.e. mid-fling. The scroll callbacks are now
  `useCallbackRef`-stable with the chrome heights mirrored into refs (written
  synchronously alongside the state, so windowing can't read a stale header height
  between a chrome commit and the effect flush).

  **`ColorPicker`** — the saturation area and both sliders mirrored their position into
  state via an effect keyed on values that change every drag frame, always with a new
  object, so each pointermove cost two renders of the whole picker subtree. `position` is
  now derived during render from the parsed colour that was already the source of truth.
  The `[]`-deps `handleChange` workaround is gone with it: the stale-setter hazard it
  papered over is fixed in `useUncontrolled`, and an honest dep list keeps its identity
  stable — which matters, because it is a dep of the `ColorPickerContext` memo.

  **`Slider` / `RangeSlider` / `AngleSlider`** — marks were re-mapped inline in the render
  body, 2–3 styled components each with no memo, so a 20-mark slider rebuilt ~45 Tamagui
  frames per pointermove. Marks moved into a memoized layer: `Slider` memoizes per mark
  with the filled span passed as two numbers (so no unstable function prop breaks
  equality) and only the 0–1 marks whose filled state actually flips re-render;
  `AngleSlider` has no value-dependent mark styling, so its whole mark subtree is skipped.
  A parent re-render that doesn't touch the value (hover, focus, label bubble) now skips
  the marks entirely. The per-move `onChange` contract is unchanged.

  **Smaller ones** — `Combobox.OptionsDropdown` built a `Set` for the selected values
  instead of `value.includes(…)` per option (500 options × 50 selected: 25k string
  compares per recompute → 500 hash lookups); the single-select path still uses a scalar
  compare and allocates nothing. `Accordion` memoized its per-item context value, which
  was an inline object literal and so re-rendered every `Accordion.Control`/`Panel` on any
  item render. `SegmentedControl` compares the measured layout before setting state, so an
  `onLayout` re-fire from a parent reflow or a font change no longer re-renders the root
  and every segment with an identical value.

  No public API changes. `Table`'s internal `__index`/`__first` props are gone (no test or
  consumer asserted on them) and `Tree` gained an exported `getCheckedNodesMap` helper.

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
- Updated dependencies [5c6d758]
  - @knitui/icons@0.6.0
  - @knitui/core@0.6.0
  - @knitui/hooks@0.6.0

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

- Updated dependencies [4f7830c]
  - @knitui/core@0.5.0
  - @knitui/hooks@0.5.0
  - @knitui/icons@0.5.0

## 0.4.0

### Minor Changes

- 5b5a3e0: Add `VirtualList` and reanimated-native scroll offsets
  - **`VirtualList`** — a new windowed list for large datasets. Renders only the
    visible slice (plus overscan) over `ScrollArea`, supports variable row heights
    via per-type average sizing, and exposes an imperative handle
    (`scrollToIndex` / `scrollToOffset`). One cross-platform component file over a
    platform-free measurement engine.
  - **`ScrollArea`** — new `scrollValueX` / `scrollValueY` props mirror the live
    scroll offset into caller-owned reanimated shared values on the UI thread, so
    parallax and collapsing-header animations run with no JS-thread round-trip.
    Native only; the web ScrollArea ignores them.
  - **`UnstyledButton`** — now carries the same reduced-motion-aware press-scale
    affordance as `Button` / `ActionIcon` / `Chip`, so custom controls built on it
    no longer read as dead on press. Descendant `pressStyle` merges with it.
  - **`Image`** — fix a crash when passing `transition` on web. expo-image's
    numeric `transition` collided with Tamagui v2's reserved animation prop, which
    marked the image animated and made the web driver call `getComputedStyle` on a
    non-DOM host. The value is now forwarded to the backend under an internal
    alias.

### Patch Changes

- @knitui/core@0.4.0
- @knitui/hooks@0.4.0
- @knitui/icons@0.4.0

## 0.3.0

### Minor Changes

- 89f8c36: chore(deps): move the supported baseline to Expo SDK 57 and Next.js 16.

  Upgrades the kit's external toolchain to the latest majors:
  - **Expo SDK 56 → 57** — `react-native` 0.85.3 → 0.86.0, `react-native-reanimated`
    4.3.1 → 4.5.0, `react-native-worklets` 0.8.3 → 0.10.0,
    `react-native-gesture-handler` ~2.31 → ~2.32, `babel-preset-expo` → ^57, and all
    `expo-*` packages to their SDK 57 versions. React stays 19.2.3.
  - **Next.js 15 → 16** — the web app opts back into the webpack builder (`next build
--webpack`) so the Tamagui compiler plugin keeps running; Turbopack has no Tamagui
    loader yet.

  Consumer-facing dependency changes:
  - `@knitui/components` now depends on `expo-image` `~57.0.0` (was a stale `~2.4.1`),
    which also resolves the Expo SDK 56 Android startup crash consumers hit from the
    old pin.
  - `@knitui/media` now depends on `expo-audio` / `expo-video` `~57.0.0`.

  The two version-pinned pnpm patches (`expo-audio`, `expo-modules-core`) were migrated
  to their SDK 57 releases and still apply. Everything typechecks and builds (28/28 turbo
  tasks, the Expo app `tsc`, and the Next.js 16 production build).

### Patch Changes

- @knitui/core@0.3.0
- @knitui/hooks@0.3.0
- @knitui/icons@0.3.0

## 0.2.0

### Patch Changes

- Updated dependencies [c346356]
- Updated dependencies [737463e]
  - @knitui/core@0.2.0
  - @knitui/hooks@0.2.0
  - @knitui/icons@0.2.0

## 0.1.1

### Patch Changes

- 407bef6: UnstyledButton: reset the semantic `<button>`'s user-agent `text-align: center` on web so text content is left-aligned, matching native (React Native starts pressable text at the inline edge). The same tree no longer diverges across platforms. The reset is web-only and applied ahead of the caller's `style`, so anyone who wants centred content still overrides it explicitly. Internally the button-host wiring now reuses the shared `webButton()` helper (correctly a no-op on native) instead of hardcoding `render="button"`.
  - @knitui/core@0.1.1
  - @knitui/hooks@0.1.1
  - @knitui/icons@0.1.1
