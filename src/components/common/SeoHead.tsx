import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description?: string;
  canonicalPath?: string;
  ogImage?: string;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
}

export function SeoHead({
  title,
  description = 'Discover curated streetwear, vintage finds and affordable fashion at Thrift Brands.',
  canonicalPath = '/',
  ogImage,
  structuredData,
}: SeoHeadProps) {
  const siteUrl = (import.meta.env.VITE_SITE_URL as string) || window.location.origin;
  const fullUrl = `${siteUrl.replace(/\/$/, '')}${canonicalPath}`;

  useEffect(() => {
    document.title = `${title} | THRIFT BRANDS`;

    const setMeta = (selector: string, attr: string, content: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('property=')) {
          el.setAttribute('property', selector.match(/property="([^"]+)"/)?.[1] ?? '');
        } else {
          el.setAttribute('name', selector.match(/name="([^"]+)"/)?.[1] ?? '');
        }
        document.head.appendChild(el);
      }
      el.setAttribute(attr, content);
    };

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', `${title} | THRIFT BRANDS`);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', fullUrl);
    if (ogImage) {
      setMeta('meta[property="og:image"]', 'content', ogImage);
    }

    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', fullUrl);

    const scriptId = 'tb-structured-data';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) existingScript.remove();

    if (structuredData) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }
  }, [title, description, fullUrl, ogImage, structuredData]);

  return null;
}
