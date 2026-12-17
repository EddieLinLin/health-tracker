# Health tracker

A phone-friendly tracker for weight, intake (kJ or Cal), sleep score and steps, with weekly averages and phase-based colour checks. Each person signs in with their **first name and a 4-digit PIN** and only ever sees their own log. The data lives in your own Supabase database, and the site is hosted free on GitHub Pages.

## How sign-in works
- Each person creates their log once with their first name and a PIN they choose. Each phone stays signed in after that (for up to 180 days) until they tap **Sign out**.
- Names are not case-sensitive, so "eddie" and "Eddie" are the same person. Each name can only be used once, so if two friends share a first name, the second adds a last initial, like "Sam T".
- PINs are stored scrambled (bcrypt), never as the digits themselves.
- After **5 wrong PINs**, that name is locked for 15 minutes, which stops anyone guessing their way in.
- The app can't read the tables directly. It can only call a few database functions, and each one checks who's signed in and returns or changes only that person's data.

## What's in this repository

| File | What it does |
|---|---|
| `index.html` | The app |
| `config.js` | Connects the app to the Supabase project `health-tracker` (Sydney) |
| `manifest.webmanifest`, `sw.js`, `icons/` | Let the app install to a phone's home screen with its own icon |
| `supabase/schema.sql` | The database setup, already applied to the project. Kept here for reference or to rebuild it |

Personal data is never stored in this repository. It lives only in Supabase. The key in `config.js` is meant to be public: with it, the app can only call the sign-in and logging functions. Never commit the **service_role** key.

## Add it to your home screen
- **iPhone (Safari):** open the site, tap **Share → Add to Home Screen**.
- **Android (Chrome):** open the site, tap **⋮ → Install app** (or **Add to Home screen**).

It opens full screen with its own icon. Sign in once inside the installed app.

## Inviting family and friends
Send them the link. They tap **Create new user**, enter their first name, and choose a PIN. They can only see their own entries.

As the project owner, you can see everyone's entries in the Supabase dashboard. Let them know that.

## Managing it (Supabase → SQL Editor)

```sql
-- Everyone's entries, with names
select p.display_name, e.*
from entries e join profiles p on p.id = e.profile_id
order by p.display_name, e.date;

-- Weekly averages for one person
select date_trunc('week', e.date)::date as week_of,
       round(avg(e.weight)::numeric, 2) as avg_kg,
       round(avg(e.kj)) as avg_kj,
       round(avg(e.sleep)) as avg_sleep
from entries e join profiles p on p.id = e.profile_id
where p.name_key = 'eddie'
group by 1 order by 1 desc;

-- Reset someone's forgotten PIN (and unlock them). Change the name and new PIN.
update profiles
set pin_hash = extensions.crypt('1234', extensions.gen_salt('bf', 8)),
    failed_attempts = 0, locked_until = null
where name_key = 'sam';

-- Sign someone out on every device
delete from sessions where profile_id = (select id from profiles where name_key = 'sam');

-- Remove a person and all their entries (can't be undone)
delete from profiles where name_key = 'sam';
```

In **Table Editor**: `profiles` lists each person, `entries` holds the daily log (linked by `profile_id`), and `sessions` holds signed-in devices. `kj` is always stored in kilojoules; the app's Cal switch only changes how numbers are shown and typed.

## Things to know
- **Free-plan limits.** Supabase can pause free projects that go unused for a while, and its limits change over time. Check its current plan page, and keep using the app regularly or upgrade if you rely on it.
- **Updating the app.** Replace `index.html` in the repo. Phones pick up the new version the next time they open the app online.
- **A 4-digit PIN is a light lock.** It suits family and friends, and the lockout stops guessing. It isn't bank-grade, though, so don't reuse a PIN that protects anything important.
- **Backups.** Run the "everyone's entries" query above and use the download button on the results to save a CSV.
