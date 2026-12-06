# THRIFT BRANDS — NOT NEW. STILL ICONIC.

Production-oriented, responsive full-stack thrift fashion, streetwear, vintage clothing, and wholesale e-commerce platform built with React, Vite, TypeScript, Tailwind CSS, Supabase (PostgreSQL, Auth, Storage, RLS, RPCs), and Cloudflare Pages.

## Quick Start
1. Install Node.js 18+ and run `npm install`.
2. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Apply SQL migrations in `supabase/migrations/` (`001` → `004`) in your Supabase SQL Editor.
4. Optional (development only): run `supabase/seed.sql` for 30 demo products, 10 categories, and 5 collections. Run `supabase/remove_demo_data.sql` before production launch.
5. Run `npm run dev` locally or `npm run build` for production.

## Documentation
- [Deployment & Free-Tier Operations Guide](docs/DEPLOYMENT.md)
- [Business Owner Handover Guide](docs/OWNER_GUIDE.md)
- [Development Phase Checklist](docs/CHECKLIST.md)
