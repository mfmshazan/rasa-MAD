# Rasa — Food & Recipes Discovery App

A cross-platform React Native (Expo) app for IN3210 Assignment 2. Users sign in, browse
recipes from [TheMealDB](https://www.themealdb.com/), open recipe details, and save
favourites. The **twist** (index 2nd-last digit 9) lets users attach a **personal note and
photo** (camera or gallery) to any favourite.

Authentication, favourites, notes and photos are backed by **Supabase** (Postgres + Auth +
Storage), so a user's data syncs to their account and survives reinstalling the app or signing
in on another device.

- **Domain (last digit 5):** Food & Recipes — TheMealDB
- **Twist (2nd-last digit 9):** Personal notes & photos (per favourite, camera or gallery)
- **Bonus:** Dark mode toggle, remembered after restart
- Also includes a profile with an editable name and **profile picture**

---

## Screenshots

| Get Started | Sign In | Sign Up |
|:-----------:|:-------:|:-------:|
| <img src="assets/images/getStarted.jpeg" width="220" /> | <img src="assets/images/signin.jpeg" width="220" /> | <img src="assets/images/signup.jpeg" width="220" /> |

| Recipe Details | Twist — Notes & Photo |
|:--------------:|:---------------------:|
| <img src="assets/images/details.jpeg" width="220" /> | <img src="assets/images/myNotes.jpeg" width="220" /> |

| Home — Light theme | Home — Dark theme (bonus) |
|:------------------:|:-------------------------:|
| <img src="assets/images/lightTheme.jpeg" width="220" /> | <img src="assets/images/darktheme.jpeg" width="220" /> |

---

## Setup

Requires Node 18+ and the Expo Go app (or an Android/iOS emulator).

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure Supabase.** Create a free Supabase project, then copy `.env.example` to `.env`
   and fill in the two values from *Project Settings → API* (the anon key is public and safe to
   ship — it's protected by Row-Level Security):

   ```bash
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ```

3. **Create the database + storage.** In the Supabase dashboard open *SQL Editor* and run
   [`docs/supabase/schema.sql`](docs/supabase/schema.sql) once (it's idempotent). This creates
   the `favourites` table with Row-Level Security and the `recipe-photos` / `avatars` storage
   buckets. See [`docs/supabase/SETUP.md`](docs/supabase/SETUP.md) for a walkthrough.

4. **Run the app**

   ```bash
   npm start          # then press "a" for Android, "i" for iOS, or scan the QR in Expo Go
   ```

Sign up with any email + password on the Register screen (no demo account needed).

Other scripts:

```bash
npm test           # Jest unit tests
npm run lint       # ESLint (passes with no errors)
npx tsc --noEmit   # TypeScript type-check
```

---

## Architecture overview

Feature-based folder structure under `src/`:

```
src/
  app/         Redux store, persistence, typed hooks
  config/      Environment variables (Supabase URL + anon key)
  lib/         Supabase client (with secure-store session adapter)
  theme/       Design tokens + ThemeContext (light/dark)
  components/  Reusable UI (Button, Input, Card, Icon, Screen, StateView)
  navigation/  Root / Auth / Tabs / Home- and Favourites-stack navigators + typed params
  features/
    auth/        Supabase email/password auth, zod validation, profile avatar storage
    meals/       TheMealDB RTK Query API, Home + Details screens (twist editor lives here)
    favourites/  favourites slice + thunks (Supabase sync), image + cloud photo storage
    settings/    Profile (name + avatar), dark-mode toggle, logout
```

**Layering is deliberately decoupled:** the data layer (RTK Query for TheMealDB, the Supabase
client/services for auth & favourites), state (Redux slices) and UI (screens/components) are
kept in separate files so each is independently testable.

### Technology map (where each library is used)

| Concern | Library | Where |
|---|---|---|
| Navigation | React Navigation (native-stack + bottom-tabs) | `src/navigation/*` |
| State / async | Redux Toolkit + **RTK Query** | `src/app/store.ts`, `features/meals/mealsApi.ts` |
| Recipe API | RTK Query `fetchBaseQuery` (TheMealDB) | `features/meals/mealsApi.ts` |
| Auth + backend | **Supabase** (Auth, Postgres, Storage) | `src/lib/supabase.ts`, `features/auth/authService.ts` |
| Secure session | **expo-secure-store** (Keychain/Keystore) via the Supabase auth storage adapter | `src/lib/supabase.ts` |
| Favourites sync + offline cache | Supabase Postgres + redux-persist / AsyncStorage | `features/favourites/favouritesThunks.ts`, `src/app/store.ts` |
| Forms + validation | react-hook-form + **zod** | `features/auth/screens/*`, `features/auth/validation.ts` |
| Icons | Feather via `@expo/vector-icons` | `src/components/Icon.tsx` |
| Twist — camera/gallery | **expo-image-picker** | `features/meals/screens/DetailsScreen.tsx` |
| Twist — photo persistence | **expo-file-system** (local copy) + Supabase Storage (cloud) | `features/favourites/imageStorage.ts`, `features/favourites/photoStorage.ts` |
| Testing | Jest (jest-expo) | `features/**/__tests__/*` |

---

## State management choice

**Redux Toolkit with RTK Query.** The app is read-heavy (browse categories, filter by
category, look up a recipe by id), which is exactly what RTK Query is built for: it gives us
request de-duplication, caching, and `isLoading` / `isError` / `refetch` flags for free, so
the Home and Details screens stay thin. Favourites (plus the attached notes/photos) are the
app's own data, so they live in a plain `createSlice` reducer whose **thunks write through to
Supabase** — Supabase is the source of truth that syncs across devices, while redux-persist
keeps a local copy so the Favourites tab renders instantly and works offline. This keeps the
remote recipe cache, the backend data and the UI cleanly separated.

---

## Key decisions

1. **RTK Query for the recipe API; Supabase services for auth & data.** TheMealDB endpoints
   are simple reads, so the value is in caching and loading/error handling rather than complex
   control flow — RTK Query removes a lot of boilerplate (no manual `pending/fulfilled/rejected`
   reducers) and its generated hooks (`useGetMealsByCategoryQuery`) drive the UI state directly.
   Auth and favourites are *mutations against a real backend*, so they go through thin Supabase
   service wrappers (`authService`, `favouritesThunks`) instead of RTK Query, keeping the
   third-party recipe cache separate from the app's own backend.

2. **Secure session + synced data, with an offline cache.** The Supabase auth **session** is
   persisted through an `expo-secure-store` adapter (iOS Keychain / Android Keystore) because
   the assignment forbids AsyncStorage/MMKV for tokens. Favourites, notes and photos are stored
   per-user in Supabase (Postgres + Storage, protected by Row-Level Security) so they survive a
   reinstall or a new device; redux-persist whitelists only the `favourites` slice as a local
   cache so the list shows instantly and offline, and the token never touches insecure storage.

3. **How the twist works (notes & photos).** Each favourite carries an optional note and photo.
   Because a photo picked from the camera/gallery sits in a temporary cache the OS can clear,
   `imageStorage.ts` first **copies the file into the app's permanent document directory**
   (`expo-file-system`) for an instant, offline-safe preview, then `photoStorage.ts` uploads it
   to a private Supabase Storage bucket so it syncs to the user's account. The editor (in the
   Details screen's *My Notes* tab) requests camera/library permissions on demand and handles
   denial gracefully (an alert with a shortcut to Settings), and supports editing/removing both
   the note and the photo — removing a photo (or deleting the favourite) cleans up the local
   file **and** the cloud object.

---

## Testing

Three Jest suites (16 assertions):

- `features/auth/__tests__/validation.test.ts` — zod login/register rules.
- `features/favourites/__tests__/favouritesSlice.test.ts` — add/remove/toggle favourites and
  set/clear the twist's note & photo.
- `features/meals/__tests__/mapMeal.test.ts` — TheMealDB → UI normalisation utility.

Run with `npm test`.
