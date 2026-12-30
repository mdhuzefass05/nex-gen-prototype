# NexGen Creators on Netlify + Supabase

This edition hosts the dashboard on Netlify and uses Supabase Auth + Postgres for shared, cross-device data. Admins enter `salman11` or `huzefa05`; a Netlify Function privately maps each username to the corresponding Supabase email identity. Only the two Auth user IDs inserted into `app_admins` can read or change the shared dashboard row.

## Local review

Use Node.js 22 and Chrome. Run `npm ci` on a fresh checkout, then `npm run preview` and open [the local studio](http://127.0.0.1:4173). The preview starts signed in. It serves fictional records in memory on the loopback interface and replaces the Supabase client and login function locally. Restart the command to reset the records. Use `/?user=login` to inspect sign-in. Enter `studio` and a made-up password in this preview. Never enter real credentials or import a real backup here.

Run `npm test` for data, sync, build and isolated database tests. Run `npm run test:browser` for Chrome workflows and responsive layouts. See [the review notes](REVIEW.md) for the visual checks, release sequence and limitations.

The reference kit, review images and tests stay outside `public/`. Keep the existing Netlify publish path.

## Before you start

- A GitHub account connected to Netlify.
- A Supabase account.
- A real email address for each admin. These are used by Supabase Auth behind the username login.
- New, unique admin passwords. The old prototype passwords were embedded in browser code, so rotate them before using this publicly.

## 1. Create the Supabase project

1. In Supabase, create a new project and choose a region reasonably close to your agency.
2. Save the database password in your password manager.
3. Wait for the project to finish provisioning.

## 2. Create the two admin accounts

1. Open **Authentication → Users → Add user → Create new user**.
2. Create one user with Salman’s real email address and a new password. Create the second user with Huzefa’s real email and a different password. Keep email confirmation enabled; mark these dashboard-created users confirmed if the form offers that option.
3. In **Authentication → Settings**, turn off **Allow new users to sign up** after both accounts exist. Keep email/password sign-in enabled and email confirmation enabled. The app has no sign-up screen; this prevents visitors from creating accounts.
4. Copy each user's UUID from **Authentication → Users**. The app’s usernames remain `salman11` and `huzefa05`; the email addresses are just their Supabase identities.

Supabase password sign-in uses email or phone, so a private Netlify Function maps the two usernames to real email identities before calling Supabase Auth. [Supabase password authentication](https://supabase.com/docs/guides/auth/passwords) · [Supabase user management](https://supabase.com/docs/guides/auth/users)

## 3. Create the shared table and access rules

1. Open **SQL Editor → New query**.
2. Open `supabase/001_shared_workspace.sql` from this package and paste it into the query editor.
3. Before running the query, uncomment the insert block at the bottom, replace its two UUID placeholders with the user UUIDs you copied, and keep the matching usernames exactly as written.
4. Run the full SQL file. It creates one shared JSONB workspace row and Row Level Security policies that allow only the two listed Auth users.
5. Confirm that `public.app_admins` contains two rows, and `public.app_state` contains one row with `id = 1`.
6. In **Project Settings → API → Data API**, make sure the `public` schema is exposed so the Supabase client can reach these two tables. Keep the SQL grants and RLS policies in place; do not expose the `auth` schema.
7. For the updated studio, test `supabase/002_workspace_format.sql` in staging before release. This protects new histories from older tabs. See [release and rollback](REVIEW.md#release-and-rollback).

Keep RLS enabled. The browser receives only Supabase's publishable key; never put a Supabase secret/service-role key in the Netlify variables or frontend. Supabase documents publishable keys as suitable for browser apps only when RLS is enabled and correctly configured. [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

## 4. Put the package in GitHub

1. Create a **private** GitHub repository for the site.
2. Upload the contents of this folder to the repository root, including `netlify.toml`, `public/`, `scripts/`, and `supabase/`.
3. Do not commit `public/supabase-config.js`; the build script creates it from Netlify variables. The `.gitignore` already excludes it.

## 5. Connect Netlify and set the Supabase variables

1. In Netlify, select **Add new project → Import an existing project** and connect the GitHub repository.
2. In Supabase **Project Settings → API Keys**, copy the **Project URL** and **Publishable key**. Do not copy a secret/service-role key.
3. In Netlify, open **Project configuration → Environment variables** and add:

   | Variable | Value |
   | --- | --- |
   | `SUPABASE_URL` | Your Supabase Project URL |
   | `SUPABASE_PUBLISHABLE_KEY` | Your Supabase publishable key |
   | `SUPABASE_ADMIN1_EMAIL` | Salman’s Supabase Auth email; set scope to **Functions** only |
   | `SUPABASE_ADMIN2_EMAIL` | Huzefa’s Supabase Auth email; set scope to **Functions** only |

4. Make `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` available to **Builds** and **Functions**. Keep the two admin email variables scoped to **Functions** only.
5. In the Netlify build settings, use **Base directory:** repository root, **Build command:** `npm run build`, **Publish directory:** `public`, and **Functions directory:** `netlify/functions`. The included `netlify.toml` sets these values. Netlify installs the Supabase JS dependency and builds the frontend and private username-to-email login function. [Netlify build settings](https://docs.netlify.com/build/configure-builds/overview/) · [Netlify Functions](https://docs.netlify.com/build/functions/get-started/) · [Netlify environment variables](https://docs.netlify.com/build/environment-variables/get-started/)
6. Deploy the site. If you add or change any variables later, trigger a new deploy so the generated browser config is rebuilt.

The Supabase URL and publishable key appear in the generated public config because the browser needs them; they are safe to expose only with the RLS rules from step 3. Admin emails stay in Netlify’s function environment, and passwords stay in Supabase Auth. Never add a Supabase secret/service-role key to the frontend or Netlify build variables.

## 6. Set the Supabase site URL

After Netlify gives you a `https://...netlify.app` address, open **Supabase → Authentication → URL Configuration**. Set **Site URL** to the Netlify address and add it to **Redirect URLs**. Add your custom domain there too if you later connect one. This helps Supabase Auth links use the right site address.

## 7. Sign in and check shared data

1. Open the Netlify URL and sign in as `salman11` using the first admin’s Supabase password.
2. In an isolated staging workspace, add a test project and wait for **All changes saved**.
3. Open an incognito window or another device, sign in as `huzefa05`, and confirm the same project appears. Updates are refreshed every three seconds.
4. Sign out on shared computers when finished.

## 8. Move data from the old standalone app

1. Open the old standalone tracker in the browser that contains its saved data.
2. Click **Full backup** to download `nexgen-creators-backup.json`.
3. Sign in to the Netlify app and open **Data tools → Import JSON backup**. On smaller screens, use the account menu.
4. Inspect the counts, download the current backup, then confirm only if you intend to replace the shared workspace for both admins.

## What Netlify is hosting

Netlify hosts the static HTML/CSS/JavaScript dashboard. Supabase handles login and the shared database; there is no Python server in this Netlify version. The Docker package is for VPS hosting and is not the one to connect to Netlify.
