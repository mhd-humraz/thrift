// Supabase Edge Function: og-product
// Serves server-rendered Open Graph HTML for social crawlers (WhatsApp, Instagram, Twitter)
// so shared product links (/product/:slug) render rich previews even on a client-rendered SPA.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CRAWLER_UA = /WhatsApp|facebookexternalhit|Facebot|Twitterbot|LinkedInBot|Slackbot|TelegramBot|Discordbot/i;

Deno.serve(async (req: Request) => {
  const url = new URL(req.url);
  const slug = url.searchParams.get('slug');
  const siteUrl = Deno.env.get('PUBLIC_SITE_URL') ?? 'https://thriftbrands.pages.dev';
  const ua = req.headers.get('user-agent') ?? '';

  if (!slug) {
    return Response.redirect(siteUrl, 302);
  }

  // Non-crawlers redirect straight to the SPA product route
  if (!CRAWLER_UA.test(ua)) {
    return Response.redirect(`${siteUrl}/product/${encodeURIComponent(slug)}`, 302);
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  );

  const { data: product } = await supabase
    .from('products')
    .select('name, description, price, brand, product_images(storage_path, is_primary)')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if (!product) {
    return Response.redirect(`${siteUrl}/product/${encodeURIComponent(slug)}`, 302);
  }

  const images = (product.product_images as Array<{ storage_path: string; is_primary: boolean }>) ?? [];
  const primaryImg = images.find((i) => i.is_primary)?.storage_path ?? images[0]?.storage_path ?? '';
  const priceInr = `₹${Math.round(product.price / 100)}`;
  const title = `${product.name} (${priceInr}) — Thrift Brands`;
  const desc = (product.description || 'Curated thrift streetwear on Thrift Brands.').slice(0, 160);

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <meta property="og:type" content="product" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(desc)}" />
  <meta property="og:image" content="${escapeHtml(primaryImg)}" />
  <meta property="og:url" content="${siteUrl}/product/${encodeURIComponent(slug)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta http-equiv="refresh" content="0;url=${siteUrl}/product/${encodeURIComponent(slug)}" />
</head>
<body>Redirecting to <a href="${siteUrl}/product/${encodeURIComponent(slug)}">${escapeHtml(product.name)}</a>...</body>
</html>`;

  return new Response(html, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' },
  });
});

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
