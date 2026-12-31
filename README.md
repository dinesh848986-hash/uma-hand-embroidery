# Uma Hand Embroidery — Portfolio, Showcase & Private Studio

A warm, mobile-first hand embroidery portfolio and showcase website built as a gift for **Uma Hand Embroidery** (`@uma_hand_embroidery1628`), using **React**, **Tailwind CSS v4**, and **Supabase** (PostgreSQL + Auth + Storage).

## Pages & Features
- **Home**: Cozy editorial flat-lay hero banner, Featured Hoops showcase, craft promises, 3-step custom gift journey, and direct Instagram / Custom Order CTAs.
- **Hoop Gallery & Reels Showcase**: Instagram-style responsive grid filtered by style (`All`, `Floral`, `Lotus & Traditional`, `Custom Gifts`), Reels-only toggle, search by thread color/fabric/title, and a rich detail modal with thread swatches and Instagram Reel preview/embed.
- **Custom Order / Contact**: Friendly inquiry form with clickable thread color palette chips, hoop size selector, and instant pre-filled **WhatsApp** & **Instagram DM** handoff buttons.
- **Private Artist Studio** (Supabase Auth protected):
  - **Mobile-friendly hoop photo uploader** (`Hoops & Upload`)
  - **Project Tracker**: `Idea → Tracing → Stitching → Ready / Posted`
  - **End-to-End Encrypted (E2EE) Private Notes Vault**: Uses the browser's native Web Crypto API (`AES-GCM 256-bit` + `PBKDF2-SHA256`, 250,000 iterations, random per-note 16-byte salt & 12-byte IV). Private client notes, phone numbers, and gift messages are encrypted inside the browser *before* saving to Supabase — only `ciphertext`, `iv`, and `salt` are stored.
  - **Custom Order Inquiries Inbox** with one-click copy into the E2EE vault.

## Local Development
```bash
npm install
npm run dev
```

## Connecting Live Supabase
Out of the box, the website runs seamlessly in **Local Gift Preview Mode** using the curated seed hoops and browser `localStorage` (including real Web Crypto E2EE encryption).

To connect your own open-source Supabase backend, follow [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md) and run [`supabase/schema.sql`](./supabase/schema.sql).

