# MotionOS

A personal daily operating system for execution. Built for someone who needs structure, not motivation.

MotionOS reduces friction, interrupts avoidance patterns, and makes action easier than overthinking.

---

## What's Inside

- **Today Screen** — Your one-page daily dashboard: Must / Should / If-extra tasks, quick action buttons
- **Morning Protocol** — Guided checklist: meds, water, protein, light, movement, task planning
- **Ugly 25 Timer** — 25-minute focused work blocks with result logging
- **Anti-Spin** — Intervention tool: "Am I doing or designing?" then find the concrete next action
- **2-Minute Grid** — Morning and evening check-ins: sleep, energy, clarity, anxiety, shame (1-5 taps)
- **Avoidance Log** — Capture what you avoided, what you did instead, and the trigger
- **Evening Reset** — Close the day, note what helped/derailed, set tomorrow's plan
- **Trends** — Charts and pattern detection across 7/14/30 days
- **External Structure** — Track scaffolding: body doubling, timers, public check-ins
- **Notes** — Quick daily context: "slept terribly", "legal fire", "body doubling helped"
- **Settings** — Timer lengths, schedule, reminders, data export

---

## Setup (Step by Step)

You do NOT need to be a programmer. Just follow these steps exactly.

### Step 1: Get the Code

If you're reading this, you probably already have the code. If not, download or clone this folder.

### Step 2: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up (free)
2. Click **New Project**
3. Give it a name (e.g., "motionos")
4. Set a database password (save this somewhere safe)
5. Choose a region close to you
6. Click **Create new project** and wait about 2 minutes

### Step 3: Set Up the Database

1. In your Supabase project, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Open the file `supabase/schema.sql` from this project in any text editor
4. Copy ALL the text and paste it into the SQL Editor
5. Click **Run** (the green play button)
6. You should see "Success. No rows returned" — that's correct

### Step 4: Configure Authentication

1. In Supabase, go to **Authentication** then **Providers**
2. Make sure **Email** is enabled
3. Go to **Authentication** then **URL Configuration**
4. Set **Site URL** to `http://localhost:3000` (for local development)
5. Add `http://localhost:3000/auth/callback` to **Redirect URLs**

### Step 5: Get Your API Keys

1. In Supabase, go to **Settings** then **API**
2. Copy the **Project URL** (looks like `https://xxxxx.supabase.co`)
3. Copy the **anon/public** key (the long string)

### Step 6: Create Your Environment File

1. In the project folder, find the file called `.env.example`
2. Make a copy of it and rename the copy to `.env.local`
3. Open `.env.local` in any text editor
4. Replace the placeholder values with your actual keys:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

5. Save the file

### Step 7: Install and Run Locally

Open Terminal (on Mac, search for "Terminal" in Spotlight). Navigate to the project folder:

```bash
cd path/to/motionos-app
```

Install dependencies (only needed once):

```bash
npm install
```

Start the app:

```bash
npm run dev
```

Open your browser and go to: **http://localhost:3000**

You will see a login screen. Enter your email — you will get a magic link to sign in.

---

## Deploy to the Internet (Vercel)

### Step 1: Push to GitHub

1. Go to [github.com](https://github.com) and create a new repository (private is fine)
2. Follow GitHub's instructions to push your code

### Step 2: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign up with GitHub
2. Click **Add New Project**
3. Import your GitHub repository
4. In **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key
5. Click **Deploy**
6. Wait about 2 minutes. Vercel will give you a URL like `https://motionos-app.vercel.app`

### Step 3: Update Supabase URLs

1. Go back to Supabase then **Authentication** then **URL Configuration**
2. Change **Site URL** to your Vercel URL (e.g., `https://motionos-app.vercel.app`)
3. Add `https://motionos-app.vercel.app/auth/callback` to **Redirect URLs**

---

## Install on iPhone

1. Open **Safari** on your iPhone
2. Go to your Vercel URL (e.g., `https://motionos-app.vercel.app`)
3. Log in with your email
4. Tap the **Share** button (the square with an arrow pointing up)
5. Scroll down and tap **Add to Home Screen**
6. Tap **Add**
7. MotionOS now appears as an app on your home screen

---

## Load Demo Data (Optional)

If you want to see what the app looks like with data:

1. Sign in to the app once (this creates your user account)
2. In Supabase, go to **Authentication** then **Users**
3. Copy your **User UID** (the long ID string)
4. Open `supabase/seed.sql` in a text editor
5. Find-and-replace `YOUR_USER_ID_HERE` with your actual User UID
6. Go to Supabase **SQL Editor**, paste the modified seed SQL, and click **Run**

---

## Update the App

If you make changes or get an update:

```bash
cd path/to/motionos-app
git pull
npm install
npm run dev
```

If deployed to Vercel, just push to GitHub — Vercel auto-deploys.

---

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS v4
- shadcn/ui components
- Supabase (auth + database)
- Recharts (trend visualization)
- PWA (installable on mobile)

---

## Privacy

- All data is stored in YOUR Supabase database
- No analytics, no tracking, no social features
- Single-user by design
- You own all your data and can export it anytime from Settings
