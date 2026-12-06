import type { OrderStatus } from '@/types/domain';

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string; nextAllowed: OrderStatus[] }
> = {
  pending_confirmation: {
    label: 'Pending Confirmation',
    colorClass: 'bg-amber-100 text-amber-900 border-amber-400',
    nextAllowed: ['confirmed', 'cancelled'],
  },
  confirmed: {
    label: 'Confirmed',
    colorClass: 'bg-[#2455FF] text-white border-[#2455FF]',
    nextAllowed: ['awaiting_payment', 'paid', 'processing', 'cancelled'],
  },
  awaiting_payment: {
    label: 'Awaiting Payment',
    colorClass: 'bg-orange-100 text-orange-900 border-orange-400',
    nextAllowed: ['paid', 'cancelled'],
  },
  paid: {
    label: 'Paid',
    colorClass: 'bg-[#16A34A] text-white border-[#16A34A]',
    nextAllowed: ['processing', 'shipped', 'cancelled'],
  },
  processing: {
    label: 'Processing',
    colorClass: 'bg-indigo-100 text-indigo-900 border-indigo-400',
    nextAllowed: ['shipped', 'cancelled'],
  },
  shipped: {
    label: 'Shipped',
    colorClass: 'bg-cyan-100 text-cyan-900 border-cyan-500',
    nextAllowed: ['delivered', 'cancelled'],
  },
  delivered: {
    label: 'Delivered',
    colorClass: 'bg-[#C4FF45] text-[#101010] border-[#101010]',
    nextAllowed: [],
  },
  cancelled: {
    label: 'Cancelled',
    colorClass: 'bg-[#DC2626] text-white border-[#DC2626]',
    nextAllowed: [],
  },
};

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_STATUS_META[from].nextAllowed.includes(to);
}
