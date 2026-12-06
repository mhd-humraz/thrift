import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MessageCircle, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { SeoHead } from '@/components/common/SeoHead';
import { EmptyState } from '@/components/common/EmptyState';
import { useCartStore } from '@/features/cart/cartStore';
import { checkoutSchema, type CheckoutFormValues } from '@/schemas/checkoutSchema';
import { createWhatsAppOrderRequest, validateDiscountCode } from '@/services/orderService';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '@/utils/whatsapp';
import { formatINR } from '@/utils/currency';
import { useStoreSettings } from '@/hooks/useStoreSettings';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, getSubtotal, clearCart } = useCartStore();
  const { data: settings } = useStoreSettings();
  const [discountInfo, setDiscountInfo] = useState<{ code: string; amount: number } | null>(null);

  const subtotal = getSubtotal();
  const whatsappNumber = settings?.contact?.whatsapp_number || '919000000000';

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
  });

  const discountCodeInput = watch('discountCode');

  const handleApplyDiscount = async () => {
    if (!discountCodeInput?.trim()) return;
    try {
      const res = await validateDiscountCode(discountCodeInput.trim(), subtotal);
      if (res.valid && res.discount_amount) {
        setDiscountInfo({ code: res.code ?? discountCodeInput.trim(), amount: res.discount_amount });
        toast.success(`Discount applied: -${formatINR(res.discount_amount)}`);
      } else {
        setDiscountInfo(null);
        toast.error(res.error || 'Invalid discount code');
      }
    } catch {
      toast.error('Could not validate discount code');
    }
  };

  const onSubmit = async (values: CheckoutFormValues) => {
    try {
      const orderRes = await createWhatsAppOrderRequest({
        customerName: values.customerName,
        phone: values.phone,
        deliveryAddress: values.deliveryAddress,
        city: values.city,
        district: values.district,
        state: values.state,
        postalCode: values.postalCode,
        customerNotes: values.customerNotes,
        discountCode: discountInfo?.code,
        items,
      });

      const fullAddress = `${values.deliveryAddress}, ${values.city}, ${values.district}, ${values.state} - ${values.postalCode}`;
      const message = buildWhatsAppOrderMessage({
        orderNumber: orderRes.order_number,
        items: orderRes.items.map((i) => ({
          productName: i.product_name,
          sku: i.sku,
          size: i.size,
          quantity: i.quantity,
          unitPrice: i.unit_price,
        })),
        subtotal: orderRes.subtotal,
        shippingCharge: orderRes.shipping_charge,
        discount: orderRes.discount,
        customerName: values.customerName,
        phone: values.phone,
        deliveryAddress: fullAddress,
        notes: values.customerNotes,
      });

      const waUrl = buildWhatsAppUrl(whatsappNumber, message);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      clearCart();
      navigate('/order-success', {
        state: {
          orderNumber: orderRes.order_number,
          total: orderRes.total,
          whatsappUrl: waUrl,
        },
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Unable to create order request. Please check stock.'
      );
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="No Items To Checkout"
          description="Add items to your bag before proceeding to WhatsApp checkout."
          actionLabel="Shop The Drop"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <SeoHead title="WhatsApp Checkout" canonicalPath="/checkout" />
      <h1 className="font-display text-4xl sm:text-5xl uppercase mb-8">WhatsApp Checkout</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 border-2 border-[#101010] bg-white p-6 space-y-4">
          <h2 className="font-display text-2xl uppercase">Delivery Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-mono text-xs uppercase block mb-1">Customer Name *</label>
              <input {...register('customerName')} className="w-full px-3 py-2 border border-[#101010] text-sm" />
              {errors.customerName && <p className="text-xs text-[#DC2626] mt-1">{errors.customerName.message}</p>}
            </div>
            <div>
              <label className="font-mono text-xs uppercase block mb-1">Phone / WhatsApp *</label>
              <input {...register('phone')} placeholder="+91 98XXXXXXXX" className="w-full px-3 py-2 border border-[#101010] text-sm" />
              {errors.phone && <p className="text-xs text-[#DC2626] mt-1">{errors.phone.message}</p>}
            </div>
          </div>

          <div>
            <label className="font-mono text-xs uppercase block mb-1">Full Address *</label>
            <input {...register('deliveryAddress')} className="w-full px-3 py-2 border border-[#101010] text-sm" />
            {errors.deliveryAddress && <p className="text-xs text-[#DC2626] mt-1">{errors.deliveryAddress.message}</p>}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="font-mono text-xs uppercase block mb-1">City *</label>
              <input {...register('city')} className="w-full px-3 py-2 border border-[#101010] text-sm" />
              {errors.city && <p className="text-xs text-[#DC2626] mt-1">{errors.city.message}</p>}
            </div>
            <div>
              <label className="font-mono text-xs uppercase block mb-1">District *</label>
              <input {...register('district')} className="w-full px-3 py-2 border border-[#101010] text-sm" />
              {errors.district && <p className="text-xs text-[#DC2626] mt-1">{errors.district.message}</p>}
            </div>
            <div>
              <label className="font-mono text-xs uppercase block mb-1">State *</label>
              <input {...register('state')} className="w-full px-3 py-2 border border-[#101010] text-sm" />
              {errors.state && <p className="text-xs text-[#DC2626] mt-1">{errors.state.message}</p>}
            </div>
            <div>
              <label className="font-mono text-xs uppercase block mb-1">PIN Code *</label>
              <input {...register('postalCode')} className="w-full px-3 py-2 border border-[#101010] text-sm" />
              {errors.postalCode && <p className="text-xs text-[#DC2626] mt-1">{errors.postalCode.message}</p>}
            </div>
          </div>

          <div>
            <label className="font-mono text-xs uppercase block mb-1">Order Notes</label>
            <textarea rows={2} {...register('customerNotes')} className="w-full px-3 py-2 border border-[#101010] text-sm" />
          </div>

          <div className="border-t border-[#D9D9D9] pt-4">
            <label className="flex items-start gap-2.5 text-xs cursor-pointer">
              <input type="checkbox" {...register('consentAccepted')} className="mt-0.5 w-4 h-4 accent-[#101010]" />
              <span>
                I consent to Thrift Brands saving my order request and opening WhatsApp with my
                order & delivery details for manual availability and payment confirmation.
              </span>
            </label>
            {errors.consentAccepted && (
              <p className="text-xs text-[#DC2626] mt-1">{errors.consentAccepted.message}</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="border-2 border-[#101010] bg-white p-6 space-y-4 brutal-shadow-sm">
            <h2 className="font-display text-2xl uppercase">Order Summary</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto divide-y divide-[#D9D9D9]">
              {items.map((item) => (
                <div key={item.variantId} className="pt-2 flex justify-between text-sm">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="font-mono text-xs text-[#737373]">
                      {item.size} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono font-semibold">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <input
                {...register('discountCode')}
                placeholder="Discount code"
                className="flex-1 px-3 py-2 border border-[#101010] text-xs font-mono uppercase"
              />
              <button
                type="button"
                onClick={handleApplyDiscount}
                className="px-4 py-2 border border-[#101010] bg-[#F5F3ED] font-heading text-xs uppercase hover:bg-[#C4FF45]"
              >
                Apply
              </button>
            </div>

            <div className="border-t border-[#101010] pt-3 space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono">{formatINR(subtotal)}</span>
              </div>
              {discountInfo && (
                <div className="flex justify-between text-[#16A34A]">
                  <span>Discount ({discountInfo.code})</span>
                  <span className="font-mono">-{formatINR(discountInfo.amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#737373] text-xs">
                <span>Shipping</span>
                <span>Calculated server-side / confirmed on WhatsApp</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-[#101010] text-[#C4FF45] font-heading font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#16A34A] hover:text-white transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              {isSubmitting ? 'Validating Inventory...' : 'Place Order via WhatsApp'}
            </button>

            <div className="flex items-start gap-2 text-[11px] text-[#737373]">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Submitting creates a pending order request. Stock is reserved only after our team
                confirms your order on WhatsApp.
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
