import { Link } from 'react-router-dom';
import { ArrowUp, Instagram, MessageCircle } from 'lucide-react';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { buildWhatsAppUrl } from '@/utils/whatsapp';

export function Footer() {
  const { data: settings } = useStoreSettings();
  const brandName = settings?.brand?.name || 'Thrift Brands';
  const instagramUrl =
    settings?.brand?.instagram_url || 'https://www.instagram.com/thriftbrand.s_/';
  const whatsappNumber = settings?.contact?.whatsapp_number || '919000000000';
  const email = settings?.contact?.email || 'hello@thriftbrands.example';
  const address = settings?.contact?.address || '';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#101010] text-[#F5F3ED] border-t-2 border-[#101010] mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <Link to="/" className="font-display text-3xl uppercase tracking-wide block">
            {brandName}
          </Link>
          <p className="font-mono text-xs text-[#C4FF45] uppercase tracking-wider">
            NOT NEW. STILL ICONIC.
          </p>
          <p className="text-sm text-[#A3A3A3]">
            Curated streetwear, vintage clothing, and wholesale fashion bundles.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Thrift Brands Instagram"
              className="p-2 border border-[#F5F3ED]/30 hover:bg-[#C4FF45] hover:text-[#101010] transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href={buildWhatsAppUrl(whatsappNumber, 'Hello Thrift Brands!')}
              target="_blank"
              rel="noreferrer"
              aria-label="Thrift Brands WhatsApp"
              className="p-2 border border-[#F5F3ED]/30 hover:bg-[#C4FF45] hover:text-[#101010] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-heading text-xs uppercase tracking-widest text-[#C4FF45] mb-4">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm text-[#D9D9D9]">
            <li><Link to="/shop" className="hover:text-[#C4FF45]">Shop All</Link></li>
            <li><Link to="/new-drops" className="hover:text-[#C4FF45]">New Drops</Link></li>
            <li><Link to="/collections" className="hover:text-[#C4FF45]">Collections</Link></li>
            <li><Link to="/wholesale" className="hover:text-[#C4FF45]">Wholesale Portal</Link></li>
            <li><Link to="/about" className="hover:text-[#C4FF45]">About Us</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-xs uppercase tracking-widest text-[#C4FF45] mb-4">
            Support & Policies
          </h3>
          <ul className="space-y-2 text-sm text-[#D9D9D9]">
            <li><Link to="/size-guide" className="hover:text-[#C4FF45]">Size Guide</Link></li>
            <li><Link to="/faq" className="hover:text-[#C4FF45]">FAQs</Link></li>
            <li><Link to="/shipping-policy" className="hover:text-[#C4FF45]">Shipping Policy</Link></li>
            <li><Link to="/return-policy" className="hover:text-[#C4FF45]">Return Policy</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-[#C4FF45]">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-[#C4FF45]">Terms & Conditions</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-xs uppercase tracking-widest text-[#C4FF45] mb-4">
            Contact & Wholesale
          </h3>
          <p className="text-sm text-[#D9D9D9]">
            Email: <a href={`mailto:${email}`} className="underline hover:text-[#C4FF45]">{email}</a>
          </p>
          {address && <p className="text-sm text-[#A3A3A3]">{address}</p>}
          <Link
            to="/contact"
            className="inline-block px-4 py-2 border border-[#F5F3ED] font-heading text-xs uppercase tracking-wider hover:bg-[#C4FF45] hover:text-[#101010] hover:border-[#C4FF45] transition-colors"
          >
            Contact Support
          </Link>
        </div>
      </div>

      <div className="border-t border-white/15 px-4 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-mono text-xs text-[#A3A3A3]">
            © {new Date().getFullYear()} {brandName}. All rights reserved.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#C4FF45] hover:underline"
          >
            Back to Top <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
