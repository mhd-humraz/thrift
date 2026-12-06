import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { fetchAllProductsAdmin } from '@/services/adminService';
import { fetchWholesaleEnquiriesAdmin, updateWholesaleEnquiryStatusAdmin } from '@/services/wholesaleService';
import { formatINR } from '@/utils/currency';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import type { EnquiryStatus } from '@/types/domain';

export function AdminWholesalePage() {
  const { data: products = [] } = useQuery({
    queryKey: ['admin-products'],
    queryFn: fetchAllProductsAdmin,
  });

  const bundles = products.filter((p) => p.is_wholesale);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl uppercase">Wholesale Bundles ({bundles.length})</h1>
        <Link
          to="/admin/products/new"
          className="px-4 py-2.5 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create Bundle
        </Link>
      </div>
      <div className="border border-[#101010] bg-white divide-y divide-[#D9D9D9]">
        {bundles.map((b) => (
          <div key={b.id} className="p-4 flex items-center justify-between">
            <div>
              <p className="font-heading font-bold">{b.name}</p>
              <p className="font-mono text-xs text-[#737373]">
                MOQ: {b.minimum_order_quantity} pcs · Bundle: {formatINR(b.price)}
              </p>
            </div>
            <Link to={`/admin/products/${b.id}/edit`} className="px-3 py-1 border border-[#101010] font-mono text-xs">
              Edit
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminEnquiriesPage() {
  const queryClient = useQueryClient();
  const { data: enquiries = [] } = useQuery({
    queryKey: ['admin-enquiries'],
    queryFn: fetchWholesaleEnquiriesAdmin,
  });

  const handleStatus = async (id: string, status: EnquiryStatus) => {
    await updateWholesaleEnquiryStatusAdmin(id, status);
    toast.success('Enquiry status updated');
    queryClient.invalidateQueries({ queryKey: ['admin-enquiries'] });
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl uppercase">Wholesale Enquiries ({enquiries.length})</h1>
      <div className="space-y-3">
        {enquiries.map((e) => (
          <div key={e.id} className="border border-[#101010] bg-white p-4 flex flex-col sm:flex-row justify-between gap-4">
            <div className="space-y-1 text-sm">
              <p className="font-heading font-bold">
                {e.customer_name} {e.business_name ? `(${e.business_name})` : ''}
              </p>
              <p className="font-mono text-xs text-[#737373]">
                {e.phone} · {e.location} · Qty: {e.required_quantity} ({e.category})
              </p>
              {e.message && <p className="text-xs">{e.message}</p>}
            </div>
            <div className="flex items-center gap-2 self-start">
              <select
                value={e.status}
                onChange={(ev) => handleStatus(e.id, ev.target.value as EnquiryStatus)}
                className="px-2 py-1.5 border border-[#101010] font-mono text-xs uppercase"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="quoted">Quoted</option>
                <option value="closed">Closed</option>
              </select>
              <a
                href={buildWhatsAppUrl(e.phone, `Hi ${e.customer_name}, following up on your Thrift Brands wholesale enquiry.`)}
                target="_blank"
                rel="noreferrer"
                className="p-2 bg-[#C4FF45] border border-[#101010]"
                aria-label="WhatsApp reseller"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
