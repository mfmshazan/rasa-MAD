# AI Usage

AI coding assistance (Claude) was used while building this project. I reviewed and understand
every line that was submitted.

## What I used AI for

- Scaffolding the Expo + TypeScript project and wiring the standard libraries (Redux Toolkit,
  RTK Query, React Navigation, react-hook-form + zod, redux-persist).
- Drafting boilerplate-heavy files: the theme tokens, reusable components, RTK Query API
  definitions, and the navigator setup with typed route params.
- Writing the first draft of the Jest tests and the README/architecture notes.

## A case where I corrected / changed the AI output

**Photo persistence across restarts.** The initial draft stored the raw URI returned by
`expo-image-picker` directly in the favourites slice. I changed this because camera/gallery
URIs point at a temporary cache the OS can reclaim, so the photo would disappear after an app
restart — which would fail the twist requirement. I added `features/favourites/imageStorage.ts`
to **copy the picked image into the app's permanent document directory** with `expo-file-system`
and store that stable URI instead, plus a matching delete so removing a photo also deletes the
file. (Related: I also fixed a provider-ordering bug where the `PersistGate` loading fallback
rendered outside the `ThemeProvider` and crashed because it called `useTheme()`.)

## Other adjustments I made

- Swapped the deprecated TypeScript `baseUrl` path setup for `paths`-only resolution so the
  type-check passes on TS 6.
- Removed an unnecessary `useEffect`/`setState` in the note editor flagged by ESLint, since the
  editor only mounts after a meal is favourited and can seed its draft at mount time.
- Added `immer` (and related RTK deps) to the Jest `transformIgnorePatterns` so the slice tests
  run under jest-expo.
