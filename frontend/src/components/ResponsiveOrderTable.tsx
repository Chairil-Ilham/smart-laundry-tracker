import React, { useState } from 'react';
import type { OrderItem } from '../types/laundry';
import { StatusBadge } from './StatusBadge';

interface ResponsiveOrderTableProps {
  orders: OrderItem[];
  onCompleteOrder: (orderId: string) => Promise<void>;
  isLoading?: boolean;
}

export const ResponsiveOrderTable: React.FC<ResponsiveOrderTableProps> = ({
  orders,
  onCompleteOrder,
  isLoading = false,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'IN_PROGRESS' | 'COMPLETED'>(
    'ALL',
  );

  const filteredOrders = orders.filter((o) => {
    if (filter === 'ALL') return true;
    if (filter === 'IN_PROGRESS') return o.orderStatus === 'IN_PROGRESS';
    return o.orderStatus !== 'IN_PROGRESS';
  });

  return (
    <div className="bg-white border border-slate-300 rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Tabel Riwayat & Antrean Pesanan
          </h2>
          <p className="text-xs text-slate-500">
            Menampilkan {filteredOrders.length} dari {orders.length} transaksi
          </p>
        </div>

        <div className="flex gap-1.5 bg-slate-100 p-1 rounded-lg self-start">
          {(['ALL', 'IN_PROGRESS', 'COMPLETED'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                filter === tab
                  ? 'bg-white text-sky-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'ALL'
                ? 'Semua'
                : tab === 'IN_PROGRESS'
                  ? 'Proses'
                  : 'Selesai'}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop View: Multi-column Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
              <th className="py-3 px-4">ID Order</th>
              <th className="py-3 px-4">Pelanggan</th>
              <th className="py-3 px-4">Layanan</th>
              <th className="py-3 px-4">Berat</th>
              <th className="py-3 px-4">Biaya</th>
              <th className="py-3 px-4">Mesin</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {filteredOrders.map((order) => (
              <tr key={order.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-mono font-semibold text-sky-700">
                  {order.id}
                </td>
                <td className="py-3 px-4">
                  <div className="font-semibold text-slate-900">
                    {order.customerName}
                  </div>
                  <div className="text-xs font-mono text-slate-500">
                    {order.phone}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {order.serviceType}
                  </span>
                </td>
                <td className="py-3 px-4 font-mono">{order.weightKg} kg</td>
                <td className="py-3 px-4 font-mono font-medium">
                  Rp {order.totalPrice.toLocaleString('id-ID')}
                </td>
                <td className="py-3 px-4 font-medium">{order.machineName}</td>
                <td className="py-3 px-4">
                  <StatusBadge
                    status={order.status}
                    label={
                      order.orderStatus === 'IN_PROGRESS' ? 'Proses' : 'Selesai'
                    }
                  />
                </td>
                <td className="py-3 px-4 text-right">
                  {order.orderStatus === 'IN_PROGRESS' ? (
                    <button
                      disabled={isLoading}
                      onClick={() => onCompleteOrder(order.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition disabled:opacity-50"
                    >
                      Selesaikan
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile View: Compact Cards */}
      <div className="md:hidden divide-y divide-slate-200">
        {filteredOrders.map((order) => (
          <div key={order.id} className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-sky-700">
                {order.id} • {order.machineName}
              </span>
              <StatusBadge status={order.status} />
            </div>
            <div className="flex justify-between items-baseline">
              <span className="font-semibold text-sm text-slate-900">
                {order.customerName}
              </span>
              <span className="font-mono text-xs font-semibold text-slate-700">
                {order.weightKg} kg • Rp {order.totalPrice.toLocaleString('id-ID')}
              </span>
            </div>
            {order.orderStatus === 'IN_PROGRESS' && (
              <button
                disabled={isLoading}
                onClick={() => onCompleteOrder(order.id)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2 rounded-lg transition disabled:opacity-50"
              >
                Tandai Pesanan Selesai
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};