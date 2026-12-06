# Thrift Brands — Development Phase Checklist

- [x] **Phase 1 — Foundation**: React + Vite + TypeScript + Tailwind CSS, brutalist design tokens, Supabase client, 16-table PostgreSQL schema, RLS policies, atomic RPCs, storage buckets, responsive layouts.
- [x] **Phase 2 — Storefront**: All 22 customer routes, editorial homepage, database-paginated catalog with filters/sorting, product detail gallery + zoom + condition grading, persistent wishlist, cart drawer + cart page.
- [x] **Phase 3 — Admin Dashboard**: Protected routes with DB role check, live metrics overview, product CRUD + mobile WebP uploader + live preview, categories, collections, inventory adjustments + CSV export, appearance & store settings.
- [x] **Phase 4 — Orders & Wholesale**: Server-validated WhatsApp checkout RPC, URL-encoded WhatsApp order message, atomic stock deduction on confirm, stock restoration on cancel, wholesale portal & enquiry management.
- [x] **Phase 5 — Optimization**: Lazy-loaded admin routes, WebP compression, SEO/JSON-LD structured data, OG Edge Function, WCAG focus & reduced-motion support, Vitest unit tests & Playwright E2E specs.
- [x] **Phase 6 — Deployment**: `_redirects` SPA fallback, `.env.example`, `seed.sql` + `remove_demo_data.sql`, `DEPLOYMENT.md`, `OWNER_GUIDE.md`.
