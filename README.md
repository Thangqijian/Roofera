# Roofera Sdn Bhd — Interactive Website Prototype

First-draft interactive web prototype for **Roofera Sdn Bhd** (*"The New Era of Roofing"*), built with **Next.js 15 (App Router, TypeScript)**, **Tailwind CSS v4**, **Framer Motion**, and **Lucide Icons**, backed by a local JSON database (`data/db.json`).

## Features
- **Home (`/`)**: Brand heritage & achievements (25+ years, 200+ projects, ~80 installers) + interactive **spinning circular wheel** 5-category Project Reference showcase with bright background transitions and **3D flip cards** (*Housing, Warehouse, Poultry Home, Factory, Hotel Resort*).
- **Quote Builder (`/select`)**: Guided 6-step roofing specification configurator (*Roofing System → Insulation → Linear/Deck → Capping/Flashing → Foam → Coating*) with material photo cards, gamified Next coachmarks, live roof-layer preview, mandatory Project Sector + optional BQ/Drawing upload modal, Review modal, and 1–2 hour confirmation popup.
- **Contact Directory (`/contact`)**: Dynamic HQ card with Kota Kemuning embedded Google Map, 1-click Copy Address, SSM registration, and live team directory loaded from `data/db.json`.
- **Admin Demo (`/admin`)**: Synced Lead Table + **Mock Email Client** + **Mock WhatsApp Group** (accept/claim locks across all views + admin reassign), live Website Behaviour Monitoring (page views & funnel steps), and Dynamic Contact CMS.

## Getting Started

```bash
npm install
npm run dev
```

*(On Windows PowerShell if script execution policy blocks `npm`, use `npm.cmd install` and `npm.cmd run dev`.)*

Open [http://localhost:3000](http://localhost:3000) in your browser.
