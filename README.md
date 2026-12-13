# Rasa — Food & Recipes Discovery App

A cross-platform React Native (Expo) app for IN3210 Assignment 2. Users sign in, browse
recipes from [TheMealDB](https://www.themealdb.com/), open recipe details, and save
favourites. The **twist** (index 2nd-last digit 9) lets users attach a **personal note and
photo** (camera or gallery) to any favourite.

- **Domain (last digit 5):** Food & Recipes — TheMealDB
- **Twist (2nd-last digit 9):** Personal notes & photos
- **Bonus:** Dark mode toggle, remembered after restart

---

## Screenshots

| Get Started | Sign In | Sign Up |
|:-----------:|:-------:|:-------:|
| <img src="assets/images/getStarted.jpeg" width="220" /> | <img src="assets/images/signin.jpeg" width="220" /> | <img src="assets/images/signup.jpeg" width="220" /> |

| Recipe Details | Twist — Notes & Photo |
|:--------------:|:---------------------:|
| <img src="assets/images/details.jpeg" width="220" /> | <img src="assets/images/myNotes.jpeg" width="220" /> |

| Light theme | Dark theme (bonus) |
|:-----------:|:------------------:|
| <img src="assets/images/lightTheme.jpeg" width="220" /> | <img src="assets/images/darktheme.jpeg" width="220" /> |

---

## Setup

Requires Node 18+ and the Expo Go app (or an Android/iOS emulator).

```bash
npm install
npm start          # then press "a" for Android, "i" for iOS, or scan the QR in Expo Go
```

Other scripts:

```bash
npm test           # Jest unit tests
npm run lint       # ESLint (passes with no errors)
npx tsc --noEmit   # TypeScript type-check
```

**Demo login (DummyJSON):** `emilys` / `emilyspass`

---

## Architecture overview

Feature-based folder structure under `src/`:

```
src/
  app/         Redux store, persistence, typed hooks
  theme/       Design tokens + ThemeContext (light/dark)
  components/  Reusable UI (Button, Input, Card, Icon, Screen, StateView)
  navigation/  Root / Auth / Tabs / Home-stack navigators + typed params
  features/
    auth/        DummyJSON login/register, secure token, zod validation
    meals/       TheMealDB RTK Query API, Home + Details screens
    favourites/  favourites slice (+ twist note/photo data), Favourites screen, image storage
    settings/    Profile + dark-mode toggle + logout
```

**Layering is deliberately decoupled:** API calls (RTK Query / `authApi`), state (Redux
slices) and UI (screens/components) are kept in separate files so each is independently
testable.

### Technology map (where each library is used)

| Concern | Library | Where |
|---|---|---|
| Navigation | React Navigation (native-stack + bottom-tabs) | `src/navigation/*` |
| State / async | Redux Toolkit + **RTK Query** | `src/app/store.ts`, `features/*/*.Api.ts` |
| API layer | RTK Query `fetchBaseQuery` | `features/meals/mealsApi.ts`, `features/auth/authApi.ts` |
| Secure token | **expo-secure-store** (Keychain/Keystore) | `features/auth/secureToken.ts` |
| Favourites persistence | redux-persist + AsyncStorage | `src/app/store.ts` |
| Forms + validation | react-hook-form + **zod** | `features/auth/screens/*`, `features/auth/validation.ts` |
| Icons | Feather via `@expo/vector-icons` | `src/components/Icon.tsx` |
| Twist — camera/gallery | **expo-image-picker** | `features/favourites/components/NoteEditor.tsx` |
| Twist — photo persistence | **expo-file-system** | `features/favourites/imageStorage.ts` |
| Testing | Jest (jest-expo) | `src/**/__tests__/*` |

---

## State management choice

**Redux Toolkit with RTK Query.** The app is read-heavy (browse categories, filter by
category, look up a recipe by id), which is exactly what RTK Query is built for: it gives us
request de-duplication, caching, and `isLoading` / `isError` / `refetch` flags for free, so
the Home and Details screens stay thin. Local app state that isn't server data — favourites
and the attached notes/photos — lives in a plain `createSlice` reducer, persisted with
redux-persist. This keeps server cache and client state cleanly separated.

---

## Key decisions

1. **RTK Query over hand-written thunks for the API.** TheMealDB endpoints are simple reads,
   so the value is in caching and loading/error handling rather than complex control flow.
   RTK Query removes a lot of boilerplate (no manual `pending/fulfilled/rejected` reducers)
   and its generated hooks (`useGetMealsByCategoryQuery`) drive the UI state directly. Auth
   mutations (`login`, `register`) use the same API layer for consistency.

2. **Two different persistence layers, on purpose.** The auth **token** is stored in
   `expo-secure-store` (iOS Keychain / Android Keystore) because the assignment forbids
   AsyncStorage/MMKV for tokens, while **favourites** (non-sensitive) use redux-persist over
   AsyncStorage. The store's `persistConfig` whitelists only the `favourites` slice, so the
   token never touches insecure storage and API caches aren't needlessly persisted.

3. **How the twist works (notes & photos).** The note and photo live on each favourite entry
   in the favourites slice, so they persist with the rest of the favourites. Because photos
   picked from the camera/gallery sit in a temporary cache the OS can clear, `imageStorage.ts`
   **copies the picked file into the app's permanent document directory** (`expo-file-system`)
   and stores that stable URI — this is what makes the photo survive a restart. The
   `NoteEditor` component requests camera/library permissions on demand and handles denial
   gracefully (an alert with a shortcut to Settings), and supports editing/removing both the
   note and the photo (removing a photo also deletes the copied file).

---

## Testing

Three Jest suites (16 assertions):

- `features/auth/__tests__/validation.test.ts` — zod login/register rules.
- `features/favourites/__tests__/favouritesSlice.test.ts` — add/remove/toggle favourites and
  set/clear the twist's note & photo.
- `features/meals/__tests__/mapMeal.test.ts` — TheMealDB → UI normalisation utility.

Run with `npm test`.
