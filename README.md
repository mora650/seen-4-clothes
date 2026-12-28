# SEEN Men's Wear (`@seenfor.eg`) — 3D Luxury Streetwear E-Commerce & Admin Dashboard

A zero-cost, production-grade 3D E-Commerce storefront and full Admin Dashboard built for **SEEN Men's Wear** (`@seenfor.eg`), tailored for the Egyptian streetwear market.

## Zero-Cost Free-Tier Architecture
- **Frontend & API:** Next.js 16 (App Router, TypeScript, Tailwind CSS v4) on **Vercel Hobby (Free)**.
- **3D & Motion:** Three.js + React Three Fiber + Drei (procedural studio `<Lightformer>` environment, zero external HDR fetches), GSAP `ScrollTrigger`, Framer Motion, and Lenis inertial scrolling.
- **Database & Auth:** **Supabase Free Tier** (PostgreSQL + RLS + Atomic Stock RPCs in `supabase/schema.sql`).
- **Unlimited-Feeling Free Image Pipeline:**
  - Every photo uploaded in `/admin` or `/checkout` is compressed **client-side to WebP (~80–140 KB)** via `browser-image-compression` before leaving the browser.
  - Direct upload to **Cloudinary Free Tier** (25 GB/mo) with custom Next.js loader (`src/lib/cloudinary-loader.ts`) injecting `f_auto,q_auto,c_limit,w_{width}` — consuming **0 Vercel Image Optimization quota**.

## Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Run locally (works out-of-the-box in **Local Preview Mode** even before adding env keys):
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` (Storefront) and `http://localhost:3000/admin` (Admin Dashboard).

## Going Live for Free (Supabase + Cloudinary + Vercel)
1. **Supabase:** Create a free project -> open **SQL Editor** -> paste and run `supabase/schema.sql` -> create an admin user in **Authentication -> Users** and insert their `id` & `email` into `public.admin_profiles`.
2. **Cloudinary:** Create a free account -> **Settings -> Upload -> Upload Presets -> Add upload preset** -> set Signing Mode to **Unsigned** -> copy Cloud Name & Preset Name.
3. **Vercel:** Push this repo to GitHub -> Import on Vercel Hobby -> add variables from `.env.example` -> Deploy!
