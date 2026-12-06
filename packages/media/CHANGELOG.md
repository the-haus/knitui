# @knitui/media

## 2.0.5

### Patch Changes

- 48f998d: Native fixes for the one shared video surface.

  - iOS: the app crashed when the last playing player went away ("Attempt to unmount a view which is mounted inside a different view"). On native the provider now keeps its surfaces mounted for its whole life, and an idle one waits out of sight. The web still renders nothing while no player is active, so server rendering is unchanged.
  - Android: the shared video renders on a `TextureView`. A `SurfaceView` flashed black each time the video moved to another player.
  - Switching to another video, or changing a player's source, no longer plays the previous video from the start with its sound until the new one has loaded. iOS loads the new video before it swaps it in, and `play()`, `replay()` and seeks used to reach the old one meanwhile. They now wait and apply to the new video once it is in, so a player that resumes from where it left off resumes there too.
  - The shared surface no longer shows the previous video's last frame in the next player. It stays transparent from a source change until the new video's first frame, and whatever is under it in the player's frame shows until then.

- Updated dependencies [faa5422]
- Updated dependencies [31a25b3]
- Updated dependencies [cf1bbb5]
  - @knitui/core@1.5.0
  - @knitui/hooks@1.5.0
  - @knitui/components@1.5.0
  - @knitui/icons@1.5.0

## 2.0.4

### Patch Changes

- Updated dependencies [75aa131]
  - @knitui/components@1.4.0
  - @knitui/core@1.4.0
  - @knitui/hooks@1.4.0
  - @knitui/icons@1.4.0

## 2.0.3

### Patch Changes

- Updated dependencies [f473a94]
  - @knitui/components@1.3.1
  - @knitui/core@1.3.1
  - @knitui/hooks@1.3.1
  - @knitui/icons@1.3.1

## 2.0.2

### Patch Changes

- e992532: A playlist no longer goes deaf in React StrictMode. `useAudioPlaylistController` keeps its controller across an effect that React cleans up and runs again (StrictMode in development, a tree hidden and shown again), and the cleanup disposed it for good: the tracks played, while `playing` stayed false, the clock stayed at 0:00 and the queue did not advance. The controller now reconnects when the effect runs again.
- e992532: `<Video>` with its controls no longer fails hydration on a server-rendered page. What the browser can do (Picture in Picture, fullscreen) is read off `document`, so the server rendered the chrome without those buttons and the client rendered it with them. The first client frame now takes the server's answer and the browser's follows in the next render.
- e992532: Web: pressing play on a second `<Video>` now starts it. Two players share one engine, so playing the second swaps the source and plays in the same step; the load cut that play short ("The play() request was interrupted by a new load request") and nothing started it again, and after that neither player would play. A play asked for while a source is loading now starts when the source has loaded.
- Updated dependencies [e992532]
- Updated dependencies [e992532]
- Updated dependencies [e992532]
- Updated dependencies [e992532]
- Updated dependencies [e992532]
  - @knitui/components@1.3.0
  - @knitui/hooks@1.3.0
  - @knitui/core@1.3.0
  - @knitui/icons@1.3.0

## 2.0.1

### Patch Changes

- 600e9ba: Fixes for players that share one engine.

  - Web: a video without CORS headers played without sound when an earlier video on the same player had been sampled for a visualizer. The player now renders a new `<video>` element for such a source.
  - iOS: playing a preloaded audio source that has to be streamed directly (a live or chunked stream) failed. It now plays, as it does without preloading.
  - A video's `buffer` and `audioMixingMode` no longer carry over to the next video that set none. `buffer: null` in `setPlaybackOptions` goes back to the player's own buffering.
  - With exclusive playback on, unmuting a video that started muted (or raising its volume from zero) now pauses the audio, as starting it with sound does.

## 2.0.0

### Major Changes

- 9aaf679: `@knitui/media` now ships its own native module. The audio and video players that used to come from `expo-audio` and `expo-video` are part of this package, in one module for iOS and Android, and the JavaScript API is the same on web and React Native.

  **Migrating**

  - Remove `expo-audio` and `expo-video` from your dependencies, and install `expo-asset` if you don't have it.
  - Replace the `expo-audio` and `expo-video` entries in your `app.json` `plugins` with one `["@knitui/media", { ... }]` entry. Its options are `microphonePermission`, `recordAudioAndroid`, `backgroundPlayback`, `backgroundRecording` and `pictureInPicture`.
  - Rebuild the native app. Components, hooks and controllers are unchanged.

  **What you get**

  - The native fixes this kit depended on are now in the package itself. They used to live in a patch that only applied inside this repository, so apps on the published package never had them: a duration and working seek for iOS audio on servers without `Accept-Ranges`, Android waveform sampling without the `RECORD_AUDIO` permission, HLS behind a URL without `.m3u8`, and status updates that keep flowing through a stall.
  - iOS video gets the same byte-range handling as audio. A file on a server that ignores `Range` used to fail or play with no duration and no seeking. The player now detects that case and serves the file through the shared loader, and leaves every other source on the native path.
  - Android video retries a source as HLS when the URL did not reveal it, as audio already did.
  - Sampling is pull-based and shared by audio and video. A visualizer reads the newest decoded audio straight into a `Float32Array` once per drawn frame, where the players used to push a 2048-element array through the bridge at 60 Hz. The sampler does nothing while no `sampleUpdate` listener is attached.
  - Video can be sampled. `VideoController` has `setSamplingEnabled` and the `sampleUpdate` event, `capabilities.canSample` says whether the platform supports it, and `useAudioSpectrum` accepts a video controller. It is also exported from `@knitui/media/video`.
  - One control point. `useMediaHub()` (and `getSharedMediaHub()` outside React) returns a hub over both engines: `focus`, `active`, `togglePlay()`, `pauseAll()` and `preload()`. `useMediaState()` now includes `focus`.
  - Preloading for video, to match audio. `preload`, `clearPreloadedSource`, `clearAllPreloadedSources` and `getPreloadedSources` are exported from `@knitui/media/video`, `preloadMedia(source)` from the root picks the right one, and `<Audio>` and `<Video>` take a `preload` prop. On iOS and Android a preloaded video is read back from the on-disk cache.
  - Video playback options: `maxResolution`, `keepAwake`, `backgroundPlayback`, `buffer` and `audioMixingMode`, as `<Video>` props and through `controller.setPlaybackOptions()`, with a capability for each. On web `keepAwake` holds a Screen Wake Lock.
  - Fixed: on iOS, playing an audio source after preloading it threw a native exception.
  - Fixed: on iOS, a recorder now records without the app first calling `setAudioMode({ allowsRecording: true })`. It used to fail with "Recording not allowed on iOS". An audio mode you set yourself still decides.
  - `crossOrigin` on a video source. It was audio-only; a CORS video on web can now be sampled, including one loaded with `controller.replace()`.
  - HLS in browsers that cannot play it themselves (Chrome, Firefox, Edge) goes through `hls.js`, loaded on demand the first time such a source plays. The source's `headers` are sent with the playlist and every segment.

  **Changed**

  - Audio and video no longer play over each other by default. Audible playback starting in one pauses the other; a muted video takes nothing over. Pass `exclusive={false}` to `<MediaProvider>` for the old behaviour.
  - `sampleUpdate` carries one mono channel. `channels` used to hold one array per channel on some platforms.
  - `sampleUpdate`'s `timestamp` is the playback position in seconds on every platform.
  - The native modules are named `KnitAudio` and `KnitVideo`, in the `dev.knitui.media` Android package, so an app that also installs `expo-audio` or `expo-video` for another library builds without a clash.

### Patch Changes

- @knitui/components@1.2.2

## 1.1.5

### Patch Changes

- 7306fd9: A playlist no longer shows "The connection was lost before the track finished." when it moves to the next track on iOS. A track's finish report could reach the controller twice (its own listener, then the iOS status bridge); the second one arrived after the next track had loaded, and read against that track's position it looked like a stream that gave out. The player then stayed in the error state while the next track played, and the queue stopped advancing. A finish report that follows a load is now ignored until the new source has reported itself loaded. Each status object is also taken once, however many feeds deliver it, so the bridge's later copy of any status can no longer overwrite newer state.

  A play request the backend dropped is repeated once. On iOS a play made as a track ends can lose to AVFoundation's own pause-at-end, which left the next track of a playlist loaded but silent; when a source reports loaded, idle and not buffering while play is still wanted and was never reported as started, the controller asks again.

## 1.1.4

### Patch Changes

- 97234c2: Fix a web crash in Vite-based apps, `Cannot read properties of undefined (reading 'SharedObject')`, where the bundler removed the import that installs `globalThis.expo`.

## 1.1.3

### Patch Changes

- Updated dependencies [b3248ba]
  - @knitui/components@1.2.2
  - @knitui/core@1.2.2
  - @knitui/icons@1.2.2
  - @knitui/hooks@1.2.2

## 1.1.2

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

## 0.4.10

### Patch Changes

- aa805bc: Video (web): `@knitui/media` installs the `globalThis.expo` polyfill itself before it loads `expo-video`. expo-video's web build reads `globalThis.expo.SharedObject` at import time without importing expo-modules-core, so it relied on something else having loaded it first: the `expo` entry in an Expo app, or (until `@knitui/components` 0.14 rendered its own web `<img>`) expo-image. A web app with neither (a Next app, a test) crashed with "Cannot read properties of undefined (reading 'SharedObject')". `expo-modules-core` is now a peer dependency (every Expo app already has it through `expo`).
- Updated dependencies [9955de3]
  - @knitui/components@0.14.0
  - @knitui/core@0.14.0
  - @knitui/hooks@0.14.0
  - @knitui/icons@0.14.0

## 0.4.9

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

## 0.4.8

### Patch Changes

- Updated dependencies [10b4ce3]
- Updated dependencies [784af02]
- Updated dependencies [e6492e4]
  - @knitui/components@0.12.2
  - @knitui/core@0.12.2
  - @knitui/hooks@0.12.2
  - @knitui/icons@0.12.2

## 0.4.7

### Patch Changes

- Updated dependencies [c372c5d]
  - @knitui/components@0.12.1
  - @knitui/core@0.12.1
  - @knitui/hooks@0.12.1
  - @knitui/icons@0.12.1

## 0.4.6

### Patch Changes

- Updated dependencies [8b4d429]
  - @knitui/components@0.12.0
  - @knitui/core@0.12.0
  - @knitui/hooks@0.12.0
  - @knitui/icons@0.12.0

## 0.4.5

### Patch Changes

- Updated dependencies [c843078]
- Updated dependencies [c843078]
  - @knitui/core@0.11.0
  - @knitui/hooks@0.11.0
  - @knitui/components@0.11.0
  - @knitui/icons@0.11.0

## 0.4.4

### Patch Changes

- Updated dependencies [26d50da]
- Updated dependencies [26d50da]
  - @knitui/components@0.10.0
  - @knitui/core@0.10.0
  - @knitui/hooks@0.10.0
  - @knitui/icons@0.10.0

## 0.4.3

### Patch Changes

- bf9eeb1: Refresh dependencies to the latest Expo SDK 57 releases.

  - **core / components / plugins:** Tamagui 2.4.6 → 2.7.7 (pinned exactly, so the babel plugin and runtime always match) and `react-native-teleport` 1.1.7 → 1.2.2. The teleport Android `prepareToRecycleView` fix is now upstream, so the local patch is gone. `expo-image` → ~57.0.5.
  - **map:** now targets `maplibre-gl` v6 on web (peer `^6`, was `^5`) and `@maplibre/maplibre-react-native` ^11.4.0 on native. Both use `@maplibre/maplibre-gl-style-spec` 26. maplibre v6 is ESM-only and has no default export; the map package now imports it as a namespace. If your web app imports `maplibre-gl` itself, update it to v6. The canvas-leave handlers now listen to `mouseout`: v6 only fires `mouseleave` for layer-scoped listeners, so the long-press/cursor reset on leaving the map never ran.
  - **media:** `expo-audio` → ~57.0.5, `expo-video` → ~57.0.4.

- Updated dependencies [bf9eeb1]
  - @knitui/core@0.9.0
  - @knitui/components@0.9.0
  - @knitui/hooks@0.9.0
  - @knitui/icons@0.9.0

## 0.4.2

### Patch Changes

- Updated dependencies [c25c51f]
  - @knitui/components@0.8.1
  - @knitui/core@0.8.1
  - @knitui/hooks@0.8.1
  - @knitui/icons@0.8.1

## 0.4.1

### Patch Changes

- Updated dependencies [8de27f7]
- Updated dependencies [85594a1]
  - @knitui/core@0.8.0
  - @knitui/components@0.8.0
  - @knitui/hooks@0.8.0
  - @knitui/icons@0.8.0

## 0.4.0

### Minor Changes

- edcec97: `useAudioPlaylistController` exposes the single-track player underneath the queue

  The hook now returns a third field, `player`: the `AudioController` slot the playlist
  drives, stable for the hook's lifetime.

  It exists for the surfaces that belong to the PLAYER rather than the queue, which the
  playlist contract cannot express. The motivating one is spectrum sampling —
  `useAudioSpectrum` needs `setSamplingEnabled` and `sampleUpdate`, which live on the
  single-track controller only, because a playlist has no notion of PCM. Before this
  there was no supported way to reach the sampler from a playlist at all: the facade is
  private on the controller and its slot id is an internal `useId` no caller could pass
  to `getFacade`, so a visualizer over a queue was simply not buildable.

  ```tsx
  const { controller, store, player } = useAudioPlaylistController({ sources });
  useAudioSpectrum(player, { onFrame: (bands) => viz.current?.push(bands) });
  ```

  Playback still goes through `controller`: transport calls on `player` move the slot
  without telling the queue, and the two snapshots then disagree.

### Patch Changes

- edcec97: Stop web video silently dropping a `play()` made before its view exists

  `expo-video`'s web backend applies `play()` by iterating the `HTMLVideoElement`s
  currently mounted into the player, so a call made while no view is attached iterates
  an empty set: no throw, no error status, no retry, nothing to observe. In a kit whose
  surface is a single teleported element that is not an edge case — it is what happens
  on a cold mount, where the call beats the view's own effect, and on every switch
  between players in the shared session, where the surface is destroyed and a NEW
  element is built for the incoming player's frame. `autoPlay` was the plainest
  casualty: it ran in the constructor, before any view could exist.

  The controller now tracks a standing play INTENT — set by `play()`/`replay()`,
  cleared by `pause()` and by `dispose()` — and `attachView` re-applies it, which is
  what makes both cases work. It is idempotent by construction: `player.play()` on an
  already-playing player is a no-op on both backends, and a paused intent re-applies
  nothing.

  `attachView(null)` also now marks the snapshot as not playing. Detaching is the only
  moment the controller learns its element has been handed to another player, and the
  outgoing element takes its playback with it while never reporting a `pause` — it is
  unmounted from the player first, so its events no longer count. The snapshot was left
  claiming `playing: true` over a torn-down element, and every consumer that branches
  on it — a play/pause toggle most of all — then did the opposite of what it should.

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

## 0.3.3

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

## 0.3.2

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

- 5f44d20: Take the allocations out of the audio sampler and the Skia visualizer's paint

  The media store's design was already right — per-field channels, auto-tracked
  selectors, one FFT per painted frame — so this is a pass over the two paths that run
  at 60 Hz rather than at tick rate: the PCM sample bridge and the visualizer painter.

  **The sampler did full peak/RMS work per frame, before the silence gate, and even
  when nothing was listening.** The backend posts a ~2048-frame window per display
  frame for as long as sampling is on, and `setSamplingEnabled` is driven by mount
  effects that can outlive the visualizer that asked for it — so with no
  `sampleUpdate` listener at all, every frame still allocated a channel array (`.map`)
  plus a result object and walked every frame twice (`peakOf` then `rmsOf`, ≈245k
  typed-array reads/second on a stereo source), only for `emitSample` to then drop it
  at the silence gate. The handler now returns on `hasListeners("sampleUpdate")` as its
  first statement (the same gate `timeUpdate` already had), fuses peak and RMS into ONE
  pass over the frames (≈123k reads/second, byte-identical results — the per-channel
  clamps land exactly where `peakOf`/`rmsOf` applied them), and refills a reused channel
  list + envelope instead of allocating two objects per frame. `AudioSampleData` already
  documented its buffers as read-synchronously; that now explicitly covers the channel
  list too. `mixChannels` takes an optional result object for the same reason.

  **Time labels subscribed to a raw float although `formatTime` floors to seconds.**
  `useAudioState(s => s.currentTime)` fails `Object.is` on every tick, so the `<Text>`
  re-rendered at tick rate — 4 Hz on video, higher on native audio — and 3 of every 4
  renders produced a byte-identical string. The five timecode labels (`TimeCurrent` and
  `TimeDisplay` on `<Audio>`, `<Video>` and `<AudioPlaylist>`) now select
  `Math.floor(s.currentTime)`. The scrubbers keep the float — they need sub-second
  thumb positions.

  **`useMediaSelector` allocated a `Proxy` and a sorted key signature per notification
  AND per render.** Every store change per subscribed leaf built a fresh tracking
  `Proxy` in `runTracked`, a `[...keys].map(String).sort().join()` in `register()`, then
  a second `Proxy` + signature during the re-render and a third signature in the
  post-commit effect — ≈3 proxies and 3 sorted strings per leaf per tick. Snapshots are
  immutable, so the tracking proxy is now cached per snapshot identity in a `WeakMap`
  (one proxy serves every leaf that reads that snapshot, and it dies with it) and the
  tracked key set is compared by size + membership against the registered list, so the
  steady state allocates nothing. This is noise at the current 4 Hz tick and stops being
  noise the moment a caller drives position at frame rate.

  **The visualizer built 2 Skia host objects per bar, per frame.** `Skia.XYWHRect` +
  `Skia.RRectXY` each return a real host object — a JSI `HostObject` holding a C++
  `shared_ptr` on native, a `JsiSkRect` wrapping a fresh `Float32Array` on web — so
  `variant="mirror"` at the default `count=48` created and discarded 96 of them per
  painted frame, ≈5,800/second, on the UI thread. Both bindings also accept a plain
  object and copy out of it synchronously (`JsiSkRect::fromValue` / `JsiSkRRect::fromValue`,
  and their web twins), so the fill builder now reuses ONE mutable rect/rrect pair for
  the whole frame: 96 host objects per frame → 2 plain objects. The resulting `SkRRect`
  comes from the identical `SkRRect::MakeRectXY` call, and a zero radius takes `addRect`,
  which is what Skia's `addRRect` degenerates to for a radius-less rrect — the drawn
  path is unchanged, and a new suite records the exact op sequence (`addRRect`/`addRect`/
  `addCircle`/`moveTo`/`lineTo`/`close`) with the values each call received to keep it that
  way.

  **And it rebuilt the whole shape list as objects every frame to hand it to the
  builder in the next statement.** A `useDerivedValue` published `count` fresh
  `{kind,x,y,w,h,r}` objects plus a fresh array into a SharedValue per frame (≈2,900
  objects/second at the default `count`, plus another array whenever `gain`/`floor`/
  `reverse` was set), read once by the two path worklets and thrown away. Each variant
  now also exists as a writer into a flat `Float64Array` that the component owns and
  reuses forever, and geometry + path building are fused into the two path worklets, so
  the intermediate never exists: the steady-state paint allocates nothing but the
  `SkPath` itself. `strokeWidth` no longer builds a `count`-length zero array and runs
  the whole variant to read one number either. The cost is one extra variant pass per
  frame (pure arithmetic into a buffer) in exchange for a SharedValue write, a mapper,
  and every allocation on the path. `Float64Array` rather than `Float32Array` so the
  coordinates round-trip exactly.

  `VisualizerVariant`, `registerVisualizerVariant` and the six exported variants are
  UNCHANGED — the object-shaped variants are now thin decoders over their writers (one
  implementation of each variant's geometry, so the two forms cannot drift), and a
  foreign variant is adapted by a shim that encodes its returned shapes, paying exactly
  the allocation it paid before.

  **`<AudioMesh>` repainted a full-canvas fragment shader 60 times a second even with
  its drift frozen.** It drove its uniforms from Skia's `useClock()`, whose frame
  callback runs for as long as the component is mounted; every tick dirtied the uniforms
  mapper, so `prefers-reduced-motion` (which pins the drift at `t = 0`) and `speed={0}`
  (documented as "freezes the orbit") both kept rebuilding uniforms and repainting
  pixel-identical output forever. The clock is now local and stopped whenever the drift
  is frozen — no writes, so no mapper run, so no repaint — and a frozen mesh repaints
  only when the AUDIO moves it. Its uniforms also go into buffers the component owns
  (`buildMeshUniformsInto`): 3 arrays + a `[w, h]` tuple + the record per frame → just
  the record, which has to stay fresh or reanimated skips the SharedValue write and
  `<Shader>` never sees the frame. `buildMeshUniforms` keeps its exact allocating shape
  for other callers, over the same single implementation of the math.

  Also, in the same spirit:

  - `useVisualizerSource` built a `${count}|${fftScale}|…|${bins}` memo key on EVERY
    pushed FFT row (up to display rate) to prove nothing had changed; the mapper cache
    now lives in the reducer's closure, keyed by the settings, so only the pushed length
    is compared.
  - `TypedEmitter.emit` copied its listener `Set` into a fresh array on every emit —
    including per audio frame. The single-listener case (a visualizer on `sampleUpdate`,
    a scrubber on `timeUpdate`) now dispatches without the copy, with identical
    semantics: a listener it removes was already dispatched, and one it ADDS is still not
    delivered to in the same emit (which plain live iteration WOULD do — a `Set` grown
    during iteration yields the new entries; there is a test for exactly that).
  - The mic-stream reductions (`frameFromTimeDomain`, native `useAudioStream`) write the
    envelope straight into the frame/level object through a reused one-slot channel
    list: 3 allocations per captured buffer → 1 (the level object stays fresh — it is
    handed to `onLevel` and to React state).

  No public API changes in either package.

  Deferred: moving `useLevelTransition`'s smoother from the JS thread onto the UI thread,
  and/or publishing its eased row as a ping-ponged typed array (today: 60 boxed
  48-element arrays per second, each converted element-by-element into a reanimated
  serializable on native — a shared `ArrayBuffer` would skip both). The allocation counts
  are certain, but it touches the documented Reanimated-4 SharedValue rules, changes the
  public `SharedValue<number[]>` level type, and trades a fresh-array-per-frame guarantee
  for double buffering, so the win wants on-device measurement first.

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

## 0.3.1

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
  - @knitui/components@0.5.0
  - @knitui/core@0.5.0
  - @knitui/hooks@0.5.0
  - @knitui/icons@0.5.0

## 0.3.0

### Minor Changes

- 5b5a3e0: Expose the media store for custom chrome, and harden the audio recorder
  - **Selector hooks** — `useMediaSelector`, `shallowEqual` and the `MediaStore`
    contract are now public from both `@knitui/media/audio` and
    `@knitui/media/video`, alongside per-surface `useAudioState`,
    `useVideoState`, `useRecorderState` and `usePlaylistState` (plus
    `AudioContext`). Custom chrome can now subscribe to exactly the fields it
    renders instead of re-rendering on every controller tick.
  - **`setAudioMode`** — fix a hard webpack/Next build failure. The web backend
    does not export `requestNotificationPermissionsAsync`, and a named import of
    a missing binding is an "Attempted import error" even behind a runtime guard.
    The module now takes a namespace import so the lookup defers to runtime.
  - **`AudioRecorder`** — a denied mic prompt or a faulted `stop()` no longer
    strands the recorder mid-`recording` or surfaces as an unhandled rejection;
    both land in the terminal `error` state and recover on retry.
  - **`shouldCorrectPitch`** — seed the initial state from the browser default on
    web rather than from expo's `player.shouldCorrectPitch`, which reads `false`
    until the first `setPlaybackRate` and so misreported correction as off.
  - **`useAudioStream`** — document that `channels` is native-only; the web
    backend always down-mixes to mono and reports `1` regardless of the request.

### Patch Changes

- Updated dependencies [5b5a3e0]
  - @knitui/components@0.4.0
  - @knitui/core@0.4.0
  - @knitui/hooks@0.4.0
  - @knitui/icons@0.4.0

## 0.2.0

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

- Updated dependencies [89f8c36]
  - @knitui/components@0.3.0
  - @knitui/core@0.3.0
  - @knitui/hooks@0.3.0
  - @knitui/icons@0.3.0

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
