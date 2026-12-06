# Third-party patches

The kit repo carries pnpm patches for a few of its dependencies (`patches/`,
registered under `pnpm.patchedDependencies` in the root `package.json`). **A
patch in this repo is not shipped with the packages**: pnpm applies it only
when installing this workspace. An app that hits one of the bugs below needs
the same patch in its own `patches/` folder (copy the file, add it to its own
`patchedDependencies`, and run `pnpm install`).

Where the kit can work around a bug in its own source, it does, and no patch is
needed. Everything else is listed here with the reason, so you can decide
whether your app needs it.

The patch files are pinned to exact versions. After a version bump, re-create
the patch against the new version (`pnpm patch <pkg>@<version>`), or drop it if
the upstream release fixes the bug.

## Fixed in the kit's source (no patch needed)

### `@tamagui/animations-reanimated` — removed numeric keys cleared to `null`

When a numeric key (`opacity`, `zIndex`, `elevation`, `outlineWidth`,
`outlineOffset`, `*Radius`) drops out of an animated style, the reanimated
driver writes `null` to clear it. Reanimated's Android sync-props path reads
those keys as doubles and aborts the app (`expected dynamic type
'int/double/bool/string', but had type 'null'`).

`@knitui/core`'s native animation driver (`src/config/animations.native.ts`)
holds such a key at its resting value (`opacity: 1`, the others `0`) once it
has appeared, on both paths a style reaches the driver: the render and the
style emitter a pure hover/press/focus change uses. Apps on `@knitui/core` do
**not** need a patch to `@tamagui/animations-reanimated`.

## Patches an app may still need

| Package                                  | Platform     | Needed when                                       |
| ---------------------------------------- | ------------ | ------------------------------------------------- |
| `@maplibre/maplibre-react-native@11.5.0` | iOS          | You use `@knitui/map` on iOS                      |
| `react-native@0.88.1`                    | iOS, Android | Dev builds (both hunks are dev-only)              |
| `react-native-teleport@1.2.2`            | iOS, web SSR | iOS builds; web with streaming SSR                |
| `expo-modules-core@58.2.0`               | web          | Vite/rolldown web builds                          |
| `@tamagui/static@3.0.18`                 | build        | You run the Tamagui compiler with reanimated 4.7+ |

### `@maplibre/maplibre-react-native@11.5.0`

- **`#import "RCTFabricComponentsPlugins.h"` → `<React/RCTFabricComponentsPlugins.h>`**
  in the Fabric component views. On React Native 0.88 (Expo SDK 58) the header
  is only reachable through the `React` module, so the quoted import fails and
  the pod does not compile.
- **Camera stops land off target under pitch (iOS).**
  `ios/components/camera/CameraUpdateItem.m` fits a stop's `centerCoordinate`
  through the map's _current_ camera with the edge padding before flying there.
  With the map tilted, a point far from the view comes back as roughly the
  view's own centre, so `flyTo`/`easeTo`/`setStop` with a centre and padding
  only shifts the camera by the padding instead of going to the target. The
  patch uses the stop's centre as is; `setCamera:…edgePadding:` and
  `flyToCamera:edgePadding:` already apply the padding. Android and web are not
  affected. `@knitui/map`'s `Camera` passes stops straight to MapLibre, and any
  centre stop goes through this native path, so the kit cannot avoid it from
  JavaScript.

### `react-native@0.88.1`

- **`SampleTurboModule` removed from `unstableRequiresMainQueueSetup`** in
  `package.json`. The module does not exist in apps, and listing it shows a red
  box on iOS dev builds.
- **`deepFreezeAndThrowOnMutationInDev` is a no-op.** In `__DEV__`, Fabric's
  `completeWork` deep-freezes native-view props, which freezes the Reanimated
  style handle inside an animated `style` prop. Any offscreen reconnect (a
  revealed `<Suspense>`, `freezeOnBlur`, a React Activity remount) re-runs
  Reanimated's `useAnimatedStyle` mount effect, which writes to that frozen ref
  and throws "…set the key `current` … on an object that is meant to be
  immutable". The freeze is a dev-only assertion with no effect on release
  builds, so turning it off only drops that assertion.

### `react-native-teleport@1.2.2`

- **`#import "RCTFabricComponentsPlugins.h"` → `<React/…>`**, as for MapLibre.
- **Portal state lives in a store, not in context.** Each `PortalHost` registers
  itself in an effect, which updates a context provided above the whole app
  (`<Provider>` mounts `PortalProvider` at the root). React drops any
  server-rendered `<Suspense>` boundary that has not hydrated yet when a context
  above it changes, so on a streaming-SSR web app every host registering
  re-renders those boundaries on the client. The patch keeps the provider's
  value stable and reads the state with `useSyncExternalStore`. Native apps and
  client-only web apps do not need this part.

### `expo-modules-core@58.2.0`

- `./src/index.ts` is listed in `sideEffects`, and the imports in
  `ts-declarations/global` are type-only (source and `build/`). Without this,
  Vite/rolldown removes the import that installs `globalThis.expo`, and the
  type-only imports fail to resolve. Metro and webpack are not affected.

### `@tamagui/static@3.0.18`

- The compiler's static-evaluation bundle resolves reanimated 4.7's `.native`
  files, which touch JSI and throw in Node. The patch resolves relative imports
  inside `react-native-reanimated/src` to their platform-neutral siblings. Only
  needed when the Tamagui compiler (babel/webpack/next/vite plugins with
  extraction on) runs over code that imports reanimated.

## Tooling-only patches (not carried here)

- `@expo/cli@58.1.22`: `expo start --android` throws in
  `activateWindowAsync` when the device has no `pid` (`device.pid.match` on
  `undefined`). A one-line guard; affects the dev CLI only.
