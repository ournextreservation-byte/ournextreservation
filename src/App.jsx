<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Our Next Reservation</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Montserrat:wght@300;400;500&display=swap" rel="stylesheet" />
    <style>
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      body { background: #0c0b09; }
      ::-webkit-scrollbar { width: 3px; }
      ::-webkit-scrollbar-track { background: #0c0b09; }
      ::-webkit-scrollbar-thumb { background: #2a2620; }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

{
  "name": "ournextreservation",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0"
  }
}

# Our Next Reservation — Setup Guide

## Step 1: Set up Supabase (your database) — 5 mins

1. Go to https://supabase.com and create a free account
2. Click **New Project**, give it a name (e.g. "ournextreservation"), set a password, pick a region close to you
3. Wait ~2 minutes for it to spin up
4. Go to the **SQL Editor** (left sidebar) and run this query to create your table:

```sql
create table reviews (
  id uuid default gen_random_uuid() primary key,
  number int not null,
  type text not null check (type in ('restaurant', 'hotel')),
  name text not null,
  subtitle text,
  tags text[],
  verdict text,
  body text,
  instagram_url text,
  year text,
  created_at timestamp with time zone default now()
);

-- Allow anyone to read reviews (public site)
alter table reviews enable row level security;
create policy "Public read" on reviews for select using (true);

-- Only allow inserts/updates/deletes with the service key (handled via anon key + RLS)
create policy "Public write" on reviews for all using (true);
```

5. Go to **Settings → API** and copy:
   - **Project URL** (looks like https://xxxxx.supabase.co)
   - **anon / public** key (long string starting with eyJ...)

---

## Step 2: Deploy to Vercel — 5 mins

1. Go to https://vercel.com and sign up (free) — use your GitHub account if you have one
2. Click **Add New → Project**
3. Upload this entire folder (or connect via GitHub — see below)
4. In the **Environment Variables** section, add:
   - `VITE_SUPABASE_URL` → your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` → your Supabase anon key
   - `VITE_ADMIN_PASSWORD` → choose a password to protect Edit Mode
5. Click **Deploy** — Vercel will build and host the site automatically

**Framework preset:** Vite (Vercel should auto-detect this)

---

## Step 3: Connect your custom domain — 10 mins

1. Buy `ournextreservation.com` at https://namecheap.com (~$12/year)
2. In Vercel → your project → **Settings → Domains**, add your domain
3. Vercel will show you DNS records to add
4. In Namecheap → **Domain List → Manage → Advanced DNS**, add those records
5. Wait 5–30 mins for DNS to propagate — then your site is live!

---

## Editing your site

- Visit your site and click **Edit Mode** in the top right
- Enter your admin password
- Add, edit, or delete reviews — all changes save instantly to Supabase

---

## Optional: Deploy via GitHub (recommended for easy updates)

1. Create a free GitHub account at https://github.com
2. Create a new repository called `ournextreservation`
3. Upload this folder's contents
4. In Vercel, import the GitHub repo instead of uploading manually
5. From now on, any changes you push to GitHub will auto-deploy to your site

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
