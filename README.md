# 🏡 Cozy Stays

A sleek, modern dashboard for managing your rental houses — properties, bookings,
calendars, guests and money, all in one beautiful place.

**Cozy Stays runs entirely in your browser.** There is no server and no
database: every property and booking is saved in your browser's `localStorage`.
That means it's free to host, private by default, and works offline once
loaded — but it also means **your data lives on one device until you back it
up** (see [Backing up your data](#-backing-up-your-data)).

![Front-end only](https://img.shields.io/badge/front--end-only-7C3AED) ![React + Vite](https://img.shields.io/badge/React-Vite-2563EB) ![Hosted on GitHub Pages](https://img.shields.io/badge/host-GitHub%20Pages-10B981)

---

## ✨ Features

- **Dashboard** — revenue collected, outstanding balances, this month's
  revenue and occupancy, a "needs attention" list, upcoming check-ins/outs,
  and revenue + occupancy charts.
- **Properties** — full create / edit / archive / delete, a photo card grid,
  and a detail page with the property's own calendar, booking history and
  earnings.
- **Calendar** — a colour-coded month view per house (free / paid / partial /
  unpaid / blocked) plus an "all houses" availability overview. Click a free
  day to book it. **Double-bookings are blocked automatically.**
- **Reservations** — search & filter, auto-calculated nights / totals /
  balances, partial payments, and a printable invoice for each booking.
- **Guests** — an auto-built directory with contact info, stay history, total
  spent and a "returning guest" badge.
- **Finances** — collected vs outstanding, revenue by property / month /
  source, and CSV export.
- **Settings & data** — business profile, light/dark mode, JSON backup &
  restore, clear demo data, and full reset.

All prices are in **Algerian Dinar** (e.g. `15,000 DA`).

---

## 🚀 Run it locally

You'll need [Node.js](https://nodejs.org) 18+ installed.

```bash
npm install     # install dependencies
npm run dev     # start the dev server  →  http://localhost:5173
```

To build a production bundle and preview it:

```bash
npm run build
npm run preview
```

---

## 🌍 Deploy to GitHub Pages (push-button)

This repo ships with a GitHub Actions workflow
(`.github/workflows/deploy.yml`) that **builds and deploys automatically every
time you push to `main`** — you never have to run a deploy command yourself.

### One-time setup

1. **Create a repository** on GitHub (any name, e.g. `cozy-stays`).

2. **Push this code** to it:

   ```bash
   git init
   git add .
   git commit -m "Initial commit: Cozy Stays"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

3. **Enable Pages**: on GitHub, go to **Settings → Pages**, and under
   **Build and deployment → Source**, choose **GitHub Actions**.

4. That's it. Every push to `main` triggers a build. Watch progress in the
   **Actions** tab.

### Where's my live site?

Once the workflow finishes (green check), your app is live at:

```
https://<your-username>.github.io/<your-repo>/
```

You can also find the exact URL under **Settings → Pages** or in the
**Deploy** step of the latest Actions run.

> **How the base path works:** the workflow sets Vite's `base` to your repo
> name automatically (`VITE_BASE=/<repo>/`), and the app uses a `HashRouter`,
> so refreshing or deep-linking any page works without 404s. If you use a
> **custom domain** or a `<username>.github.io` root repo, set `base` to `'/'`
> in `vite.config.js`.

---

## 💾 Backing up your data

Because everything is stored in your browser, **clearing your browser data or
switching devices will lose your bookings** unless you back them up.

- **Export:** Settings → *Backup & data* → **Export backup**. This downloads a
  `cozy-stays-backup-YYYY-MM-DD.json` file with everything in it.
- **Import:** On any device/browser, Settings → **Import backup** → choose that
  JSON file. This replaces the current data with your backup.
- **CSV:** Finances (or Reservations) → **Export CSV** gives you a spreadsheet
  of all reservations for accounting.

💡 *Tip: export a backup every now and then, and always before clearing data or
resetting.*

### First-run demo data

On first load the app seeds a few realistic demo properties and bookings so it
never looks empty. Remove them anytime from **Settings → Danger zone → Clear
demo data**, or restore them with **Reset everything**.

### A note on photos

Property cover photos can be a URL (recommended — keeps storage tiny) or an
uploaded image. Uploaded images are stored as base64 inside your browser, which
can fill up storage quickly, so prefer smaller images or URLs.

---

## 🛠 Tech stack

React + Vite · Tailwind CSS · React Router (HashRouter) · date-fns · Recharts ·
lucide-react · Fraunces + Nunito (Google Fonts).

```
src/
  lib/         storage · db (single source of truth) · format · calendar · csv · seed · stats
  context/     DataContext · ModalContext
  hooks/       useLocalStorage · useTheme
  components/  layout/ · ui/ · forms/ · charts, cards, calendars
  pages/       Dashboard · Properties · PropertyDetail · Calendar ·
               Reservations · Guests · Finances · Settings · Invoice
```

The **data layer** (`src/lib/db.js`) is the single source of truth: it owns all
persistence (through `src/lib/storage.js`, the only file that touches
`localStorage`), CRUD, derived fields and the double-booking guard. UI code
never touches storage directly.

---

Built with care. ✦
