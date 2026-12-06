import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchOrdersAdmin } from '@/services/orderService';
import { fetchAllProductsAdmin } from '@/services/adminService';

export function AdminAnalyticsPage() {
  const { data: orders = [] } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: fetchOrdersAdmin,
  });

  const { data: products = [] } = useQuery({
    queryKey: ['admin-products'],
    queryFn: fetchAllProductsAdmin,
  });

  // Aggregate status distribution from real database orders
  const statusMap = new Map<string, number>();
  for (const o of orders) {
    statusMap.set(o.order_status, (statusMap.get(o.order_status) ?? 0) + 1);
  }
  const orderStatusData = Array.from(statusMap.entries()).map(([status, count]) => ({
    status,
    count,
  }));

  // Revenue from actual paid orders only
  const paidOrders = orders.filter((o) => o.payment_status === 'paid' && o.order_status !== 'cancelled');
  const revenueByDateMap = new Map<string, number>();
  for (const o of paidOrders) {
    const day = new Date(o.created_at).toLocaleDateString();
    revenueByDateMap.set(day, (revenueByDateMap.get(day) ?? 0) + Math.round(o.total / 100));
  }
  const revenueData = Array.from(revenueByDateMap.entries()).map(([date, revenueInr]) => ({
    date,
    revenueInr,
  }));

  // Inventory distribution by category
  const catStockMap = new Map<string, number>();
  for (const p of products) {
    const catName = p.category?.name || 'Uncategorized';
    const qty = (p.variants ?? []).reduce((s, v) => s + v.stock_quantity, 0);
    catStockMap.set(catName, (catStockMap.get(catName) ?? 0) + qty);
  }
  const categoryStockData = Array.from(catStockMap.entries()).map(([category, stock]) => ({
    category,
    stock,
  }));

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs uppercase text-[#2455FF]">Live Database Analytics</p>
        <h1 className="font-display text-3xl uppercase">Performance & Inventory</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#101010] bg-white p-5">
          <h2 className="font-display text-xl uppercase mb-4">Confirmed Paid Revenue (₹)</h2>
          {revenueData.length === 0 ? (
            <p className="text-sm text-[#737373]">No paid orders recorded yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="revenueInr" fill="#2455FF" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="border border-[#101010] bg-white p-5">
          <h2 className="font-display text-xl uppercase mb-4">Order Status Distribution</h2>
          {orderStatusData.length === 0 ? (
            <p className="text-sm text-[#737373]">No orders recorded yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={orderStatusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#101010" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="border border-[#101010] bg-white p-5 lg:col-span-2">
          <h2 className="font-display text-xl uppercase mb-4">Inventory Stock by Category</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStockData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="stock" fill="#16A34A" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
