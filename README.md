# TourPro — PH Tour Management System (Website)

The website for **TourPro**, a tour booking platform for small-group trips across Bangladesh: a public site for
travelers, a personal account area, and an admin dashboard for the team that runs the tours.

It talks to the API in **[PH-Tour-Management-System-Backend](https://github.com/MRS028/PH-Tour-Management-System-Backend)**.

**Stack:** React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · shadcn/ui (Radix) · React Router 7 · TanStack Query &
Table · React Hook Form + Zod · Recharts · Socket.IO client · Vitest

---

## What's inside

### Public site
- **Home, Tours, Destinations** — search and filter by division, kind of trip, price and date; live seats left.
- **Tour page** — itinerary, stays and transport, guide, reviews, and a booking panel with travelers, promo code and
  price breakdown.
- **Booking** — details for every co-traveler (name, age, gender, optional phone and ID), the tour's minimum age
  checked before sending, then payment on SSLCommerz and a success / fail / cancel page with the invoice.
- **Offers** — current promo codes; picking one fills it in on the next tour.
- **About, Contact** (with FAQ), **Terms of Service**, **Privacy Policy**.
- **AI assistant** — a chat button on every page. It finds tours, checks seats and prepares bookings, payments,
  cancellations and messages; nothing happens until the traveler presses the button it shows. Chat history is kept
  per account in the current tab and cleared on sign-out.

### Account (`/account`)
- **My bookings** — status, payment, co-travelers, pay later, cancel unpaid bookings, download invoices, write reviews.
- **Profile** and **Security** (password).
- **ID verification** — NID number, NID front and back, and a selfie from the phone camera or webcam (photos are
  resized before upload).
- **My tours** for guides — every tour they lead with the full traveler list.

### Admin dashboard (`/admin`)
- **Overview** with live numbers and a **Needs attention** list (IDs to check, departures missing a guide, transport
  or stay, new messages, unanswered reviews, unpaid bookings, refunds, hotel contracts ending).
- **Tours & Packages, Destinations, Bookings** (with refunds), **Users, Tour Guides, ID verification**.
- **Transportation, Hotels & stays, Payments, Reviews, Inbox, Offers**.
- **Reports** with charts and CSV export, **Settings** (profile, company, appearance, notifications, payments &
  invoices, ID verification mode), and an **Activity log** for the super admin.
- Live notifications and counts over Socket.IO, a command menu (Ctrl/⌘ + K), light and dark themes.

---

## Getting started

Requirements: **Node.js 22+** and the TourPro API running (locally on port 5000 by default).

```bash
git clone https://github.com/MRS028/Tour_Management_Client.git
cd Tour_Management_Client
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api/v1
npm run dev               # http://localhost:3000
```

With the API's demo data loaded (`npm run seed:demo` in the backend), sign in as any demo traveler or guide — the
seed prints a couple of their `@demo.tourpro.app` emails — with the password `Demo@1234`.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the tests once (Vitest + Testing Library) |
| `npm run lint` | ESLint |

### Environment variables

| Variable | Example | Purpose |
|---|---|---|
| `VITE_API_URL` | `https://ph-tour-management-system-backend-woiu.onrender.com/api/v1` | API base URL. Live updates connect to the same host. |

---

## Project structure

```
src/
├── main.tsx, App.tsx       # providers (TanStack Query, auth, theme) and the app shell
├── routes/                 # every route, lazy-loaded
├── api/                    # one file per backend area: TanStack Query hooks + types
├── pages/
│   ├── public/             # Home, Tours, TourDetail, Destinations, Offers, Contact, Terms, Privacy, PaymentResult
│   ├── account/            # MyBookings, Profile, Security, Verification, GuideTours
│   └── dashboard/          # Overview, Tours, Bookings, Verifications, Reports, Settings, ActivityLog, …
├── components/
│   ├── ui/                 # shadcn/ui building blocks
│   ├── public/  account/  dashboard/  auth/  reviews/  data-table/
│   ├── assistant/          # the AI chat widget and action cards
│   └── layout/             # navbar, footer, admin layout
├── providers/  hooks/  context/
├── lib/                    # API client, formatting, image resizing, co-traveler checks
├── config/                 # dashboard and public navigation
└── __tests__/              # Vitest tests
```

Design: Gloock for headings, Onest for text and Noto Sans Bengali for Bangla, with a palette taken from the
Bangladesh flag (green `#006A4E`, red `#F42A41`).

---

## Testing

```bash
npm test
```

GitHub Actions installs from `package-lock.json` (`npm ci`), then runs lint, the tests and a production build on
every push (`.github/workflows/ci.yml`).

## Deployment — Vercel

1. Import this repo in Vercel (it detects Vite: build `npm run build`, output `dist`).
2. Add the environment variable `VITE_API_URL=https://<your-api>/api/v1`.
3. In `vercel.json`, point the `/sitemap.xml` rewrite at your API host.
4. Put the site's URL into the API's `FRONTEND_URL` (and the SSLCommerz frontend URLs) and redeploy the API.

`vercel.json` sends every route to `index.html` for client-side routing, caches built assets for a year and adds
security headers. The full guide for the API, database and website is in the backend repo's
[DEPLOYMENT.md](https://github.com/MRS028/PH-Tour-Management-System-Backend/blob/part-7/DEPLOYMENT.md).

## Author

**Md. Rifat Sheikh** — [@MRS028](https://github.com/MRS028)
