# Supabase setup (one-time)

Follow these steps once, then send me the two values in step 3 and I'll wire up and test
the real auth + cloud sync.

## 1. Create the project
1. Go to <https://supabase.com> → sign in → **New project**.
2. Name it `rasa` (or anything), choose a region close to you, set a database password
   (save it somewhere), and create. Wait ~2 minutes for it to provision.

## 2. Create the database tables, security rules and photo bucket
1. In the project, open **SQL Editor → New query**.
2. Open [`schema.sql`](./schema.sql) from this repo, copy its entire contents, paste into the
   editor, and click **Run**. You should see "Success".
   - This creates the `favourites` table, Row-Level Security policies (so each user only sees
     their own data), and a private `recipe-photos` storage bucket.

## 3. Copy the API keys  ➜  send these to me
1. Go to **Project Settings → API**.
2. Copy:
   - **Project URL** (looks like `https://abcd1234.supabase.co`)
   - **anon / public** key (a long JWT starting with `ey…`)
3. Paste both to me in chat. They're safe to share — the anon key is public and protected by
   the Row-Level Security policies you just created.

> I'll put them in a git-ignored `.env` file locally (see [`.env.example`](../../.env.example));
> they are never committed.

## 4. (Optional) Email confirmation
By default Supabase sends a confirmation email on sign-up. For easy testing you can turn this
off under **Authentication → Providers → Email → "Confirm email" = off**. Tell me which you
prefer and I'll handle the flow accordingly (either way works).

---

### What happens after you send the keys
1. I drop them into `.env` and replace the DummyJSON login/register with **real Supabase Auth**.
2. I move **favourites + notes** from device-only storage to your Supabase database (synced,
   so they follow the account across devices), keeping the local cache for offline reads.
3. I upload favourite **photos** to the `recipe-photos` bucket instead of only the device.
4. We test the whole flow end-to-end.
