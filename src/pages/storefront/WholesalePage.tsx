import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MessageCircle, PackageCheck } from 'lucide-react';
import { toast } from 'sonner';
import { SeoHead } from '@/components/common/SeoHead';
import { ProductCard } from '@/components/product/ProductCard';
import { fetchProducts } from '@/services/productService';
import { submitWholesaleEnquiry } from '@/services/wholesaleService';
import { wholesaleEnquirySchema, type WholesaleEnquiryFormValues } from '@/schemas/wholesaleSchema';
import { buildWholesaleEnquiryMessage, buildWhatsAppUrl } from '@/utils/whatsapp';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { formatINR } from '@/utils/currency';

export function WholesalePage() {
  const { data: settings } = useStoreSettings();
  const whatsappNumber = settings?.contact?.whatsapp_number || '919000000000';

  const { data: bundles, isLoading } = useQuery({
    queryKey: ['wholesale-bundles'],
    queryFn: () => fetchProducts({ isWholesale: true, pageSize: 20 }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WholesaleEnquiryFormValues>({
    resolver: zodResolver(wholesaleEnquirySchema),
    defaultValues: { requiredQuantity: 15, category: 'Graphic Tees & Streetwear' },
  });

  const onSubmit = async (values: WholesaleEnquiryFormValues) => {
    try {
      await submitWholesaleEnquiry(values);
      const msg = buildWholesaleEnquiryMessage(values);
      window.open(buildWhatsAppUrl(whatsappNumber, msg), '_blank', 'noopener,noreferrer');
      toast.success('Wholesale enquiry saved! Opening WhatsApp...');
      reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit enquiry');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-14">
      <SeoHead
        title="Wholesale Portal"
        description="Bulk thrift bales and reseller bundles for thrift store owners and college pop-ups."
        canonicalPath="/wholesale"
      />

      {/* Hero */}
      <section className="bg-[#101010] text-[#F5F3ED] border-2 border-[#101010] p-8 md:p-12 brutal-shadow">
        <span className="inline-block px-3 py-1 bg-[#C4FF45] text-[#101010] font-mono text-xs font-bold uppercase mb-4">
          Thrift Brands Wholesale
        </span>
        <h1 className="font-display text-4xl sm:text-6xl uppercase leading-none mb-4">
          BUY BULK. BUILD YOUR BUSINESS.
        </h1>
        <p className="text-sm sm:text-base text-[#D9D9D9] max-w-2xl">
          Curated bulk lots for independent thrift stores, Instagram resellers, and campus pop-ups.
          Transparent piece counts, mixed sizes, and direct WhatsApp coordination.
        </p>
      </section>

      {/* Wholesale Bundles */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="font-mono text-xs uppercase text-[#2455FF]">Available Bales</p>
            <h2 className="font-display text-3xl uppercase">Wholesale Bundles</h2>
          </div>
        </div>

        {isLoading ? (
          <div className="font-mono text-xs uppercase">Loading bundles...</div>
        ) : !bundles?.items.length ? (
          <div className="border border-[#101010] bg-white p-8 text-sm text-[#737373]">
            No wholesale bundles published yet. Use the enquiry form below for custom bulk orders.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {bundles.items.map((bundle) => (
              <div key={bundle.id} className="space-y-2">
                <ProductCard product={bundle} />
                <div className="border border-[#101010] bg-white px-3 py-2 font-mono text-xs flex justify-between">
                  <span>MOQ: {bundle.minimum_order_quantity} pcs</span>
                  <span>
                    Per Pc: ~{formatINR(Math.round(bundle.price / Math.max(1, bundle.minimum_order_quantity)))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Enquiry Form & FAQs */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 border-2 border-[#101010] bg-white p-6 md:p-8 brutal-shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <PackageCheck className="w-5 h-5 text-[#2455FF]" />
            <h2 className="font-display text-2xl uppercase">Request Custom Bulk Quote</h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Your Name *</label>
                <input
                  {...register('customerName')}
                  className="w-full px-3 py-2 border border-[#101010] text-sm"
                />
                {errors.customerName && (
                  <p className="text-xs text-[#DC2626] mt-1">{errors.customerName.message}</p>
                )}
              </div>
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Store / Page Name</label>
                <input
                  {...register('businessName')}
                  className="w-full px-3 py-2 border border-[#101010] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-mono text-xs uppercase block mb-1">WhatsApp Number *</label>
                <input
                  {...register('phone')}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-3 py-2 border border-[#101010] text-sm"
                />
                {errors.phone && (
                  <p className="text-xs text-[#DC2626] mt-1">{errors.phone.message}</p>
                )}
              </div>
              <div>
                <label className="font-mono text-xs uppercase block mb-1">City / State *</label>
                <input
                  {...register('location')}
                  className="w-full px-3 py-2 border border-[#101010] text-sm"
                />
                {errors.location && (
                  <p className="text-xs text-[#DC2626] mt-1">{errors.location.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Interested Category *</label>
                <input
                  {...register('category')}
                  className="w-full px-3 py-2 border border-[#101010] text-sm"
                />
                {errors.category && (
                  <p className="text-xs text-[#DC2626] mt-1">{errors.category.message}</p>
                )}
              </div>
              <div>
                <label className="font-mono text-xs uppercase block mb-1">Required Pieces *</label>
                <input
                  type="number"
                  {...register('requiredQuantity')}
                  className="w-full px-3 py-2 border border-[#101010] text-sm"
                />
                {errors.requiredQuantity && (
                  <p className="text-xs text-[#DC2626] mt-1">{errors.requiredQuantity.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="font-mono text-xs uppercase block mb-1">Additional Notes</label>
              <textarea
                rows={3}
                {...register('message')}
                placeholder="Preferred sizes, brands, or budget per piece..."
                className="w-full px-3 py-2 border border-[#101010] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-[#101010] text-[#C4FF45] font-heading font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#2455FF] hover:text-white transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              {isSubmitting ? 'Submitting...' : 'Submit & Open WhatsApp'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 border border-[#101010] bg-white p-6 space-y-4">
          <h3 className="font-display text-2xl uppercase">Wholesale FAQs</h3>
          <div className="space-y-3 text-sm">
            <div>
              <p className="font-heading font-bold">What is the Minimum Order Quantity (MOQ)?</p>
              <p className="text-[#737373]">
                Most starter packs begin at 10–25 pieces depending on the category.
              </p>
            </div>
            <div>
              <p className="font-heading font-bold">Are sizes mixed?</p>
              <p className="text-[#737373]">
                Yes, bundles include a balanced mix (typically S–XL or 30–36 waist) as listed on
                each bundle card.
              </p>
            </div>
            <div>
              <p className="font-heading font-bold">How is payment & shipping handled?</p>
              <p className="text-[#737373]">
                Once you submit an enquiry, our team confirms bale availability, shipping cost, and
                payment details directly on WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
