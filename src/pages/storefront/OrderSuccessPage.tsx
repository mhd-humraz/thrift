import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { formatINR } from '@/utils/currency';

export function OrderSuccessPage() {
  const location = useLocation();
  const state = (location.state ?? {}) as {
    orderNumber?: string;
    total?: number;
    whatsappUrl?: string;
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <SeoHead title="Order Request Submitted" canonicalPath="/order-success" />
      <div className="border-2 border-[#101010] bg-white p-8 text-center space-y-5 brutal-shadow">
        <CheckCircle2 className="w-12 h-12 text-[#16A34A] mx-auto" />
        <p className="font-mono text-xs uppercase tracking-widest text-[#2455FF]">
          Pending Confirmation
        </p>
        <h1 className="font-display text-4xl uppercase">Order Request Created</h1>

        {state.orderNumber && (
          <div className="inline-block px-4 py-2 bg-[#C4FF45] border border-[#101010] font-mono text-sm font-bold">
            Reference: {state.orderNumber}
            {typeof state.total === 'number' ? ` · ${formatINR(state.total)}` : ''}
          </div>
        )}

        <p className="text-sm text-[#737373]">
          Please send the pre-filled WhatsApp message to complete your request. Opening WhatsApp
          does not confirm payment—our team will reply with availability and payment details.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          {state.whatsappUrl && (
            <a
              href={state.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 bg-[#16A34A] text-white font-heading text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> Open WhatsApp Again
            </a>
          )}
          <Link
            to="/shop"
            className="px-6 py-3 border border-[#101010] bg-white font-heading text-xs uppercase tracking-wider hover:bg-[#F5F3ED]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
