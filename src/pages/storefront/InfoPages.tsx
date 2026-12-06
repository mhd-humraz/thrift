import { SeoHead } from '@/components/common/SeoHead';
import { CONDITION_META } from '@/constants/conditions';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { MessageCircle } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <SeoHead title="About Us" canonicalPath="/about" />
      <p className="font-mono text-xs uppercase text-[#2455FF]">NOT NEW. STILL ICONIC.</p>
      <h1 className="font-display text-4xl sm:text-6xl uppercase">About Thrift Brands</h1>
      <div className="border-2 border-[#101010] bg-white p-6 md:p-8 space-y-4 text-sm leading-relaxed">
        <p>
          Thrift Brands curates streetwear, vintage clothing, and wholesale fashion bundles for
          Gen Z, students, vintage collectors, and independent resellers.
        </p>
        <p>
          Our mission is simple: <strong>Thrift More. Waste Less.</strong> Every piece is inspected,
          graded transparently, and listed with honest measurements and wear notes.
        </p>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { data: settings } = useStoreSettings();
  const whatsapp = settings?.contact?.whatsapp_number || '919000000000';
  const email = settings?.contact?.email || 'hello@thriftbrands.example';
  const address = settings?.contact?.address || '';
  const ig = settings?.brand?.instagram_url || 'https://www.instagram.com/thriftbrand.s_/';

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <SeoHead title="Contact" canonicalPath="/contact" />
      <h1 className="font-display text-4xl sm:text-5xl uppercase">Contact Us</h1>
      <div className="border-2 border-[#101010] bg-white p-6 md:p-8 space-y-4">
        <p className="text-sm">
          <strong>Email:</strong> {email}
        </p>
        {address && (
          <p className="text-sm">
            <strong>Address:</strong> {address}
          </p>
        )}
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={buildWhatsAppUrl(whatsapp, 'Hello Thrift Brands! I have a question.')}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-3 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase tracking-wider inline-flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" /> Message on WhatsApp
          </a>
          <a
            href={ig}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-3 border border-[#101010] bg-white font-heading text-xs uppercase tracking-wider"
          >
            Instagram @thriftbrand.s_
          </a>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const faqs = [
    {
      q: 'How does WhatsApp checkout work?',
      a: 'You submit your cart and delivery details on the checkout page. This creates a pending order request and opens WhatsApp with a pre-filled summary so our team can confirm stock and share payment details.',
    },
    {
      q: 'Are thrift pieces one-of-one?',
      a: 'Many vintage items have only 1 piece in stock. Inventory is deducted once an order is confirmed by our team.',
    },
    {
      q: 'How do you grade product condition?',
      a: 'We use four transparent grades: Like New, Excellent, Good, and Fair—with measurements and any visible wear noted on each product page.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <SeoHead title="FAQs" canonicalPath="/faq" />
      <h1 className="font-display text-4xl sm:text-5xl uppercase">Frequently Asked Questions</h1>
      <div className="space-y-4">
        {faqs.map((f) => (
          <div key={f.q} className="border border-[#101010] bg-white p-5 space-y-1.5">
            <h2 className="font-heading font-bold text-base">{f.q}</h2>
            <p className="text-sm text-[#737373]">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SizeGuidePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <SeoHead title="Size & Condition Guide" canonicalPath="/size-guide" />
      <h1 className="font-display text-4xl sm:text-5xl uppercase">Size & Condition Guide</h1>

      <div className="border-2 border-[#101010] bg-white overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#101010] text-[#F5F3ED] font-mono text-xs uppercase">
            <tr>
              <th className="p-3">Tag Size</th>
              <th className="p-3">Chest (Inches)</th>
              <th className="p-3">Length (Inches)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D9D9D9] font-mono text-xs">
            <tr><td className="p-3">S</td><td className="p-3">38–40"</td><td className="p-3">26–27"</td></tr>
            <tr><td className="p-3">M</td><td className="p-3">40–42"</td><td className="p-3">27–28"</td></tr>
            <tr><td className="p-3">L</td><td className="p-3">42–44"</td><td className="p-3">28–29.5"</td></tr>
            <tr><td className="p-3">XL</td><td className="p-3">44–48"</td><td className="p-3">29.5–31"</td></tr>
          </tbody>
        </table>
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-2xl uppercase">Thrift Condition Grading</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries(CONDITION_META).map(([key, meta]) => (
            <div key={key} className="border border-[#101010] bg-white p-4 space-y-1">
              <span className={`inline-block px-2 py-0.5 border font-mono text-xs uppercase ${meta.badgeClass}`}>
                {meta.label}
              </span>
              <p className="text-xs text-[#737373] pt-1">{meta.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PolicyPage({
  type,
  title,
}: {
  type: 'shipping' | 'return' | 'privacy' | 'terms';
  title: string;
}) {
  const { data: settings } = useStoreSettings();

  const body =
    type === 'shipping'
      ? settings?.shipping?.coverage || 'Configure shipping policy in Admin Settings.'
      : type === 'return'
      ? settings?.policies?.return_policy
      : type === 'privacy'
      ? settings?.policies?.privacy_policy
      : settings?.policies?.terms;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <SeoHead title={title} canonicalPath={`/${type === 'terms' ? 'terms' : `${type}-policy`}`} />
      <h1 className="font-display text-4xl sm:text-5xl uppercase">{title}</h1>
      <div className="border-2 border-[#101010] bg-white p-6 md:p-8 text-sm leading-relaxed whitespace-pre-line">
        {body || 'Policy details can be configured by the store owner in Admin Settings.'}
      </div>
    </div>
  );
}
