# DOLA FASHION — Angular 19 clickable demo (Phase 1: design)

A standalone-components Angular 19 demo built on the office's v7 design, logic and structure.
**Everything here is a front-end demo.** No payment, SMS, WhatsApp, email or server is connected. Orders, bookings
and measurement versions are kept in your browser (localStorage / IndexedDB) only. Contact numbers and social links are placeholders.

## Run locally
```bash
npm ci
npm start          # http://localhost:4200
npm run build      # output: dist/dola-angular/browser
```

## Publish on GitHub Pages
1. Create a GitHub repository and push this folder to the `main` branch.
2. In the repository open **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow `.github/workflows/deploy.yml` builds with `--base-href ./` and publishes. Your site appears at
   `https://<user>.github.io/<repo>/`. The app uses hash routes (`#/shop`), so refreshing any page works.

## What is in this demo
**Public site:** Home (hero, ticker, Try the Look, fabric fan, rack, muse arc and film, reels, bridal, "How it is made" steps,
Eid countdown, price list, reviews, outlet), Shop (filters across the top), Collections (Eid, Pohela Boishakh, Wedding, with
countdown), Product (Front/Back/Side/Detail/Fabric gallery, size, quantity, demo upload for missing views), Design Gallery,
Custom Tailoring, 6-step Booking wizard (fabric swatches with composition and care, simulated verified-female-staff roster,
double-booking prevention), Measurement demo lab, Measure guide, Bag, Checkout, Order tracking (custom vs ready-made
workflows), Outlet, Contact, FAQ, policies, and a **Demo notes** page (`/#/demo-notes`) listing what is simulated.

**Portals (sample data, in-browser only):** use **View as** in the top bar to switch role.
| Role | Opens |
|---|---|
| Guest | public site (portals show a sign-in gate) |
| Customer | `/#/account`: 12 tabs incl. measurement profiles with version history, orders, returns |
| Admin | `/#/admin`: 21 modules, KPI cards, 6 charts, staff assignment, production with QC gate, inventory, finance, reports; also POS |
| Manager | Admin + POS |
| Sales | `/#/pos`: outlet point of sale, 10% discount cap, receipt |
| Tailor | `/#/staff`: home visits (9-step workflow, measurement form, customer OTP approval) and production tasks |
| Delivery, Rider | `/#/staff`: parcels |

The role switcher is demo-only. The live system uses JWT login with refresh tokens, and the API checks the role on every request.

## Replace placeholders
Contact number, WhatsApp, email, Facebook, Instagram, TikTok, outlet shop number, map link and hours are all in one file:
`src/app/site.config.ts`. Replace the values, rebuild, push.

## Not in this phase
The ASP.NET Core 10 API with SQL Server 2022 (JWT + refresh tokens, roles Guest/Customer/Admin/Tailor/Manager/Sales/
Delivery/Rider), real payments (bKash, Nagad, card), SMS, WhatsApp and email. These follow design approval. Orders, bookings
and measurement versions are stored only in the visitor's browser.

## Photos
Product photos came from the client. Please confirm you hold the rights to publish them. Back/side views are shown as
"not photographed yet" until real photos are added.
