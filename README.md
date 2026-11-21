# Super Saver Deals — Advertiser Dashboard

A standalone Next.js app (deploy on **Render**) where advertisers log in and
upload discount-card coupons as PNGs. An **admin** creates the advertiser
accounts (advertisers cannot self-register) and can "log in as" any advertiser.
The **website** (your existing Vercel site) reads the coupons from this app's
public API and shows them on the **Super Saver Deals** page.

```
Advertiser / Admin  →  THIS dashboard (Render)  →  Postgres (Neon) + Cloudinary (images)
                                   │
                          public /api/coupons (CORS)
                                   │
                          Website page (Vercel) ── grid of PNG cards
```

---

## What you need (3 free accounts)

1. **Neon** (Postgres database) — https://neon.tech
2. **Cloudinary** (image storage) — https://cloudinary.com
3. **Render** (hosting) — https://render.com  (you already use it)

---

## Setup — step by step

### 1. Create the database (Neon)
- New project → copy the **pooled** connection string (looks like
  `postgresql://user:pass@...neon.tech/neondb?sslmode=require`).

### 2. Create the image store (Cloudinary)
- Dashboard → **Product Environment Credentials** → copy:
  - Cloud name
  - API Key
  - API Secret

### 3. Push this repo to GitHub
Create a new **empty** GitHub repo, then from this folder:
```bash
git init
git add .
git commit -m "Super Saver Deals dashboard"
git branch -M main
git remote add origin https://github.com/<you>/supersaver-dashboard.git
git push -u origin main
```

### 4. Deploy on Render
- New → **Web Service** → connect the repo.
- Settings:
  - **Build Command:** `npm install && npm run build`
  - **Start Command:** `npm start`
- **Environment variables** (Render → Environment):

  | Key | Value |
  |-----|-------|
  | `DATABASE_URL` | your Neon pooled connection string |
  | `NEXTAUTH_SECRET` | run `openssl rand -base64 32` and paste the output |
  | `NEXTAUTH_URL` | your Render URL, e.g. `https://supersaver-dashboard.onrender.com` |
  | `CLOUDINARY_CLOUD_NAME` | from Cloudinary |
  | `CLOUDINARY_API_KEY` | from Cloudinary |
  | `CLOUDINARY_API_SECRET` | from Cloudinary |

- Click **Deploy**.

### 5. Create the tables + first admin
After the first deploy, open the Render service → **Shell** tab and run:
```bash
npx prisma db push      # creates the tables
npm run seed            # creates admin / admin123
```
(Or run `npx prisma db push` locally with `DATABASE_URL` set — it points at the
same Neon DB either way.)

> **Default admin login:** username `admin`, password `admin123`.
> Change it after first login (Advertisers → … or re-seed with a new password).

---

## Using it

- **Admin** logs in at `/login` with `admin` / your password →
  **Advertisers** tab → **+ New Advertiser** to create an account
  (business name, email, password, category). Advertisers get those
  credentials from you.
- **Advertiser** logs in with their email + password → **My Coupons** →
  pick category, choose PNG(s), **Upload**. They can hide or delete their own.
- **Admin → "Log in as"** opens any advertiser's dashboard to upload on their
  behalf.

---

## Connect the website (Vercel)

Two files are included for your existing website repo (they start with
`WEBSITE_`):

| Put this file… | …at this path in your website repo |
|---|---|
| `WEBSITE_super-saver-deals_page.js` | `app/super-saver-deals/page.js` |
| `WEBSITE_components_SuperSaverContent.js` | `components/SuperSaverContent.js` |

Then in **`components/SuperSaverContent.js`** edit one line near the top:
```js
const DASHBOARD_API = 'https://supersaver-dashboard.onrender.com'
```
Set it to your actual Render URL. Commit + push — Vercel redeploys, and
`/super-saver-deals` shows the ALL + 30 category tabs with the coupon grid.
Add a link to it in your nav/menu.

---

## Notes
- **Images never disappear**: they live on Cloudinary, not Render's disk.
- **PNG only, no size limit** (as requested).
- The category list is in `lib/categories.ts` (dashboard) and must stay
  identical to the array in `WEBSITE_components_SuperSaverContent.js`. If you
  ever add/rename a category, change both.
- Passwords are sha256-hashed. For stronger hashing later, swap `sha256()` in
  `lib/auth.ts` for bcrypt (optional).
