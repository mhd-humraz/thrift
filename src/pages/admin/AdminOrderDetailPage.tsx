import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, MessageCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import {
  cancelOrderAdmin,
  confirmOrderAdmin,
  fetchOrderByIdAdmin,
  updateOrderDetailsAdmin,
} from '@/services/orderService';
import { formatINR } from '@/utils/currency';
import { ORDER_STATUS_META } from '@/constants/orderStatus';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import type { OrderStatus, PaymentStatus } from '@/types/domain';

export function AdminOrderDetailPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const [tracking, setTracking] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  const { data: order, isLoading } = useQuery({
    queryKey: ['admin-order', id],
    queryFn: () => fetchOrderByIdAdmin(id),
    enabled: Boolean(id),
  });

  if (isLoading) return <div className="font-mono text-xs">Loading order...</div>;
  if (!order) return <div className="font-mono text-xs">Order not found.</div>;

  const meta = ORDER_STATUS_META[order.order_status];

  const handleConfirm = async () => {
    try {
      await confirmOrderAdmin(order.id);
      toast.success('Order confirmed and stock deducted atomically!');
      queryClient.invalidateQueries({ queryKey: ['admin-order', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Confirmation failed');
    }
  };

  const handleCancel = async () => {
    const reason = window.prompt('Reason for cancelling this order:') ?? 'Cancelled by admin';
    try {
      await cancelOrderAdmin(order.id, reason);
      toast.success('Order cancelled and any deducted stock restored.');
      queryClient.invalidateQueries({ queryKey: ['admin-order', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Cancellation failed');
    }
  };

  const handleStatusChange = async (nextStatus: OrderStatus) => {
    try {
      await updateOrderDetailsAdmin(order.id, { order_status: nextStatus });
      toast.success(`Status updated to ${nextStatus}`);
      queryClient.invalidateQueries({ queryKey: ['admin-order', id] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handlePaymentChange = async (paymentStatus: PaymentStatus) => {
    try {
      await updateOrderDetailsAdmin(order.id, { payment_status: paymentStatus });
      toast.success(`Payment marked ${paymentStatus}`);
      queryClient.invalidateQueries({ queryKey: ['admin-order', id] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleSaveNotes = async () => {
    try {
      await updateOrderDetailsAdmin(order.id, {
        tracking_number: tracking || order.tracking_number,
        admin_notes: adminNotes || order.admin_notes,
      });
      toast.success('Order details saved');
      queryClient.invalidateQueries({ queryKey: ['admin-order', id] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase text-[#2455FF]">Order Details</p>
          <h1 className="font-display text-3xl uppercase">{order.order_number}</h1>
        </div>
        <span className={`px-3 py-1 border font-mono text-xs uppercase ${meta.colorClass}`}>
          {meta.label}
        </span>
      </div>

      {/* Atomic Actions */}
      <div className="border-2 border-[#101010] bg-white p-5 flex flex-wrap gap-3">
        {order.order_status === 'pending_confirmation' && (
          <button
            type="button"
            onClick={handleConfirm}
            className="px-5 py-2.5 bg-[#16A34A] text-white font-heading text-xs uppercase tracking-wider inline-flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" /> Confirm Order & Deduct Stock
          </button>
        )}

        {order.order_status !== 'cancelled' && order.order_status !== 'delivered' && (
          <button
            type="button"
            onClick={handleCancel}
            className="px-5 py-2.5 bg-[#DC2626] text-white font-heading text-xs uppercase tracking-wider inline-flex items-center gap-2"
          >
            <XCircle className="w-4 h-4" /> Cancel & Restore Stock
          </button>
        )}

        <a
          href={buildWhatsAppUrl(
            order.customer_phone,
            `Hi ${order.customer_name}, regarding your Thrift Brands order ${order.order_number}:`
          )}
          target="_blank"
          rel="noreferrer"
          className="px-5 py-2.5 border border-[#101010] bg-[#C4FF45] font-heading text-xs uppercase tracking-wider inline-flex items-center gap-2"
        >
          <MessageCircle className="w-4 h-4" /> Message Customer
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-[#101010] bg-white p-5 space-y-2 text-sm">
          <h2 className="font-display text-xl uppercase mb-2">Customer & Delivery</h2>
          <p><strong>Name:</strong> {order.customer_name}</p>
          <p><strong>Phone:</strong> {order.customer_phone}</p>
          <p>
            <strong>Address:</strong> {order.delivery_address}, {order.city}, {order.district},{' '}
            {order.state} - {order.postal_code}
          </p>
          {order.customer_notes && (
            <p className="text-xs text-[#737373]"><strong>Customer Notes:</strong> {order.customer_notes}</p>
          )}
        </div>

        <div className="border border-[#101010] bg-white p-5 space-y-3 text-sm">
          <h2 className="font-display text-xl uppercase">Status & Payment</h2>
          <div>
            <label className="font-mono text-xs uppercase block mb-1">Next Order Status</label>
            <select
              value={order.order_status}
              onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
              disabled={meta.nextAllowed.length === 0}
              className="w-full px-3 py-2 border border-[#101010] text-xs font-mono"
            >
              <option value={order.order_status}>{meta.label}</option>
              {meta.nextAllowed.map((st) => (
                <option key={st} value={st}>{ORDER_STATUS_META[st].label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-mono text-xs uppercase block mb-1">Payment Status</label>
            <select
              value={order.payment_status}
              onChange={(e) => handlePaymentChange(e.target.value as PaymentStatus)}
              className="w-full px-3 py-2 border border-[#101010] text-xs font-mono"
            >
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div>
            <label className="font-mono text-xs uppercase block mb-1">Tracking Number</label>
            <input
              defaultValue={order.tracking_number}
              onChange={(e) => setTracking(e.target.value)}
              className="w-full px-3 py-2 border border-[#101010] text-xs font-mono"
            />
          </div>
          <div>
            <label className="font-mono text-xs uppercase block mb-1">Internal Admin Notes</label>
            <textarea
              rows={2}
              defaultValue={order.admin_notes}
              onChange={(e) => setAdminNotes(e.target.value)}
              className="w-full px-3 py-2 border border-[#101010] text-xs"
            />
          </div>
          <button
            type="button"
            onClick={handleSaveNotes}
            className="px-4 py-2 bg-[#101010] text-[#F5F3ED] font-mono text-xs uppercase"
          >
            Save Tracking & Notes
          </button>
        </div>
      </div>

      {/* Items */}
      <div className="border border-[#101010] bg-white p-5">
        <h2 className="font-display text-xl uppercase mb-3">Ordered Items</h2>
        <div className="divide-y divide-[#D9D9D9] text-sm">
          {(order.order_items ?? []).map((item) => (
            <div key={item.id} className="py-2.5 flex justify-between">
              <div>
                <p className="font-semibold">{item.product_name_snapshot}</p>
                <p className="font-mono text-xs text-[#737373]">
                  SKU: {item.sku_snapshot} · Size: {item.size_snapshot} · Qty: {item.quantity}
                </p>
              </div>
              <span className="font-mono font-semibold">{formatINR(item.total_price)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-[#101010] mt-3 pt-3 flex justify-between font-mono font-bold">
          <span>Total</span>
          <span>{formatINR(order.total)}</span>
        </div>
      </div>
    </div>
  );
}
