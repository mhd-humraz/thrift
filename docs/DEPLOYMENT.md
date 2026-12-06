# Deployment & Free-Tier Infrastructure Guide

## Step-by-Step Setup (₹0 Initial Infrastructure)
1. **Install Node.js**: Install Node.js v18+ LTS (`node -v`).
2. **Clone Repository**: `git clone <your-repo-url> && cd thrift-brands`
3. **Install Dependencies**: `npm install`
4. **Create Supabase Project**: Create a free-tier project at supabase.com.
5. **Apply Database Migrations**: Open Supabase SQL Editor and run in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_functions_and_triggers.sql`
6. **Configure Storage Buckets & Policies**: Run `supabase/migrations/004_storage_buckets.sql`.
7. **Verify RLS Policies**: Confirm RLS is enabled on all 16 tables in the Supabase Table Editor.
8. **Create First Admin Account Securely**:
   - In Supabase Dashboard → Authentication → Users, click **Add User** (disable public signups in Auth settings).
   - Run in SQL Editor:
     ```sql
     UPDATE public.profiles SET role = 'admin', full_name = 'Store Owner'
     WHERE id = '<USER_UUID_FROM_AUTH>';
     ```
9. **Configure Environment Variables**: Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never place service role keys in `VITE_` variables.
10. **Run Locally**: `npm run dev`
11. **Run Tests & Build**: `npm run typecheck && npm test && npm run build`
12. **Connect GitHub to Cloudflare Pages**: Create a Pages project connected to your GitHub repo.
13. **Configure Build Commands**: Build command `npm run build`, output directory `dist`.
14. **SPA Route Fallback**: `public/_redirects` (`/* /index.html 200`) handles all React Router paths automatically.
15. **Production Environment Variables**: Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_SITE_URL` in Cloudflare Pages → Settings → Environment Variables.
16. **Deploy**: Push to `main` (deploys to `https://thriftbrands.pages.dev` or assigned `.pages.dev` URL; admin at `/admin`).
17. **Verify Production**: Test storefront, WhatsApp checkout, and `/admin/login`.
18. **Custom Domain**: Add your domain in Cloudflare Pages → Custom Domains when ready.

## Open Graph Previews (WhatsApp / Social Sharing)
Deploy `supabase/functions/og-product/index.ts` via Supabase CLI (`supabase functions deploy og-product`) and route crawler user-agents to it if rich WhatsApp link cards are needed for `/product/:slug`.

## Free-Tier Monitoring, Backups & Limits
- **Monitoring**: Check Supabase Dashboard → Settings → Usage for database size, storage, and egress bandwidth.
- **Database Backups**: Export SQL dumps periodically via `pg_dump` or Supabase CSV/SQL exports; export Orders & Inventory CSVs from `/admin/orders` and `/admin/inventory`.
- **Image Backups**: Periodically sync the `product-images` bucket using the Supabase CLI or Dashboard.
- **Inactivity**: Supabase free-tier projects pause after 7 days of inactivity—restore from the Supabase Dashboard if paused. Do not use artificial keep-alive traffic to bypass provider terms.
- **Future Paid Migration**: Upgrade Supabase/Cloudflare plans in-place or point `VITE_SUPABASE_URL` to a dedicated instance without rebuilding the frontend.
