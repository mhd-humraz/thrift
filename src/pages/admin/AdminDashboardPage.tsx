import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { fetchDashboardMetrics } from '@/services/adminService';
import { formatINR } from '@/utils/currency';
import { fetchOrdersAdmin } from '@/services/orderService';

export function AdminDashboardPage() {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ['admin-dashboard-metrics'],
    queryFn: fetchDashboardMetrics,
  });

  const { data: recentOrders = [] } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: fetchOrdersAdmin,
  });

  const cards = [
    { label: 'Total Products', value: metrics?.totalProducts ?? 0 },
    { label: 'Active Products', value: metrics?.activeProducts ?? 0 },
    { label: 'Sold-Out Products', value: metrics?.soldOutProducts ?? 0 },
    { label: 'Low-Stock (≤2)', value: metrics?.lowStockProducts ?? 0 },
    { label: 'Pending Orders', value: metrics?.pendingOrders ?? 0 },
    { label: 'Confirmed Orders', value: metrics?.confirmedOrders ?? 0 },
    { label: 'Completed Orders', value: metrics?.completedOrders ?? 0 },
    { label: 'Wholesale Enquiries', value: metrics?.wholesaleEnquiries ?? 0 },
    {
      label: 'Confirmed Revenue (Paid)',
      value: formatINR(metrics?.confirmedRevenuePaise ?? 0),
      accent: true,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase text-[#2455FF]">Dashboard</p>
          <h1 className="font-display text-3xl sm:text-4xl uppercase">Store Overview</h1>
        </div>
        <Link
          to="/admin/products/new"
          className="px-5 py-3 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#2455FF] hover:text-white"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </Link>
      </div>

      {isLoading ? (
        <div className="font-mono text-xs uppercase">Loading live database metrics...</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {cards.map((c) => (
            <div
              key={c.label}
              className={`border border-[#101010] p-4 ${
                c.accent ? 'bg-[#C4FF45]' : 'bg-white'
              }`}
            >
              <p className="font-mono text-[11px] uppercase text-[#737373]">{c.label}</p>
              <p className="font-display text-3xl mt-1">{c.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="border border-[#101010] bg-white p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl uppercase">Recent Order Requests</h2>
          <Link to="/admin/orders" className="font-mono text-xs underline text-[#2455FF]">
            View All Orders
          </Link>
        </div>
        {!recentOrders.length ? (
          <p className="text-sm text-[#737373]">No order requests yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="border-b border-[#101010] text-[#737373] uppercase">
                <tr>
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9D9D9]">
                {recentOrders.slice(0, 6).map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 pr-4">
                      <Link to={`/admin/orders/${o.id}`} className="underline text-[#2455FF]">
                        {o.order_number}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-4">{o.customer_name}</td>
                    <td className="py-2.5 pr-4">{formatINR(o.total)}</td>
                    <td className="py-2.5 pr-4 uppercase">{o.order_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
