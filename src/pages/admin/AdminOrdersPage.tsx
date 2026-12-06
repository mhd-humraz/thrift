import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { fetchOrdersAdmin } from '@/services/orderService';
import { formatINR } from '@/utils/currency';
import { ORDER_STATUS_META } from '@/constants/orderStatus';
import { exportToCsv } from '@/utils/csv';

export function AdminOrdersPage() {
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: fetchOrdersAdmin,
  });

  const handleExport = () => {
    exportToCsv(
      `thrift-brands-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      orders.map((o) => ({
        order_number: o.order_number,
        customer_name: o.customer_name,
        customer_phone: o.customer_phone,
        city: o.city,
        total_inr: Math.round(o.total / 100),
        order_status: o.order_status,
        payment_status: o.payment_status,
        created_at: o.created_at,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl uppercase">Orders ({orders.length})</h1>
        <button
          type="button"
          onClick={handleExport}
          className="px-4 py-2 border border-[#101010] bg-white font-mono text-xs uppercase inline-flex items-center gap-2 hover:bg-[#C4FF45]"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {isLoading ? (
        <div className="font-mono text-xs">Loading orders...</div>
      ) : (
        <div className="border border-[#101010] bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#101010] text-[#F5F3ED] font-mono uppercase">
              <tr>
                <th className="p-3">Reference</th>
                <th className="p-3">Customer</th>
                <th className="p-3">City</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3">Payment</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9D9D9]">
              {orders.map((o) => {
                const meta = ORDER_STATUS_META[o.order_status];
                return (
                  <tr key={o.id}>
                    <td className="p-3 font-mono font-bold">{o.order_number}</td>
                    <td className="p-3">{o.customer_name}</td>
                    <td className="p-3">{o.city}</td>
                    <td className="p-3 font-mono">{formatINR(o.total)}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 border font-mono text-[10px] uppercase ${meta.colorClass}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="p-3 font-mono uppercase">{o.payment_status}</td>
                    <td className="p-3 text-right">
                      <Link
                        to={`/admin/orders/${o.id}`}
                        className="px-3 py-1 bg-[#101010] text-[#C4FF45] font-mono text-[11px] uppercase"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
