import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import {
  adjustVariantStockAdmin,
  fetchAllProductsAdmin,
  fetchInventoryTransactionsAdmin,
} from '@/services/adminService';
import { exportToCsv } from '@/utils/csv';

export function AdminInventoryPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data: products = [] } = useQuery({
    queryKey: ['admin-products'],
    queryFn: fetchAllProductsAdmin,
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['admin-inventory-tx'],
    queryFn: fetchInventoryTransactionsAdmin,
  });

  const rows = products.flatMap((p) =>
    (p.variants ?? []).map((v) => ({
      productName: p.name,
      variantId: v.id,
      sku: v.sku,
      size: v.size,
      colour: v.colour,
      stock: v.stock_quantity,
    }))
  );

  const filtered = rows.filter(
    (r) =>
      !search.trim() ||
      r.productName.toLowerCase().includes(search.toLowerCase()) ||
      r.sku.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdjust = async (variantId: string, currentStock: number) => {
    const input = window.prompt('Enter new stock quantity:', String(currentStock));
    if (input === null) return;
    const qty = Number(input);
    if (Number.isNaN(qty) || qty < 0) return toast.error('Invalid quantity');
    const reason = window.prompt('Reason for adjustment:', 'Manual stock count') ?? 'Manual adjustment';
    try {
      await adjustVariantStockAdmin(variantId, qty, reason);
      toast.success('Stock updated & logged');
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-inventory-tx'] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Stock update failed');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl uppercase">Inventory</h1>
        <button
          type="button"
          onClick={() => exportToCsv('thrift-brands-inventory.csv', rows)}
          className="px-4 py-2 border border-[#101010] bg-white font-mono text-xs uppercase inline-flex items-center gap-2 hover:bg-[#C4FF45]"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search SKU or product name..."
        className="w-full max-w-md px-3 py-2 border border-[#101010] bg-white text-sm"
      />

      <div className="border border-[#101010] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#101010] text-[#F5F3ED] font-mono uppercase">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Variant SKU</th>
              <th className="p-3">Size / Colour</th>
              <th className="p-3">Stock</th>
              <th className="p-3 text-right">Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D9D9D9]">
            {filtered.map((r) => (
              <tr key={r.variantId}>
                <td className="p-3 font-medium">{r.productName}</td>
                <td className="p-3 font-mono">{r.sku}</td>
                <td className="p-3 font-mono">{r.size} · {r.colour}</td>
                <td className="p-3 font-mono font-bold">
                  {r.stock === 0 ? (
                    <span className="text-[#DC2626]">0 (Sold Out)</span>
                  ) : r.stock <= 2 ? (
                    <span className="text-amber-700">{r.stock} (Low)</span>
                  ) : (
                    r.stock
                  )}
                </td>
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleAdjust(r.variantId, r.stock)}
                    className="px-3 py-1 border border-[#101010] bg-[#F5F3ED] font-mono text-[11px] hover:bg-[#C4FF45]"
                  >
                    Adjust
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border border-[#101010] bg-white p-5">
        <h2 className="font-display text-xl uppercase mb-3">Recent Stock Transactions</h2>
        <div className="space-y-2 text-xs font-mono max-h-64 overflow-y-auto">
          {transactions.map((tx) => (
            <div key={tx.id} className="flex justify-between border-b border-[#D9D9D9] pb-1.5">
              <span>
                {tx.transaction_type} ({tx.quantity_change > 0 ? `+${tx.quantity_change}` : tx.quantity_change}) — {tx.reason}
              </span>
              <span className="text-[#737373]">{new Date(tx.created_at).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
