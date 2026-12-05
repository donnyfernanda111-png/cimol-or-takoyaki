import React, { useState } from 'react';
import { MapPin, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Order, OrderStatus } from '../../types';
import { formatCoord, formatRupiah } from '../../utils/geo';

export const AdminOrders: React.FC = () => {
  const { orders, updateOrderStatus, assignOrderCourier } = useApp();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered =
    statusFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#78350F]">
          Manajemen Transaksi, Pembayaran &amp; Pengiriman · Data Contoh (DEMO)
        </p>
        <h1 className="text-2xl font-display font-bold text-[#2B170A]">
          Kelola Pesanan Pelanggan
        </h1>
      </div>

      <div className="flex flex-wrap gap-2 p-1.5 bg-[#EFE7DE]/70 rounded-xl w-fit">
        {(
          [
            ['all', 'Semua'],
            ['menunggu', 'Menunggu'],
            ['diproses', 'Diproses'],
            ['dikirim', 'Dikirim'],
            ['selesai', 'Selesai'],
            ['ditolak_luar_wilayah', 'Ditolak GIS'],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setStatusFilter(val)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              statusFilter === val
                ? 'bg-white text-[#2B170A] shadow-sm'
                : 'text-[#78350F] hover:text-[#2B170A]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#E7DDD3] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] text-xs text-[#78350F] border-b border-[#EFE7DE]">
              <tr>
                <th className="py-3 px-5 font-semibold">ID &amp; Waktu</th>
                <th className="py-3 px-4 font-semibold">Pelanggan</th>
                <th className="py-3 px-4 font-semibold">Tujuan Delivery</th>
                <th className="py-3 px-4 font-semibold">Pembayaran</th>
                <th className="py-3 px-4 font-semibold text-right">Ongkir &amp; Total</th>
                <th className="py-3 px-4 font-semibold">Kurir</th>
                <th className="py-3 px-5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DE]">
              {filtered.map((o) => (
                <tr
                  key={o.id}
                  onClick={() => setSelectedOrder(o)}
                  className="hover:bg-[#FAF8F5]/70 cursor-pointer"
                >
                  <td className="py-3 px-5">
                    <p className="font-mono text-xs font-semibold text-[#2B170A]">
                      {o.id}
                    </p>
                    <p className="text-[11px] text-[#78350F]">{o.createdAt}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#2B170A]">{o.customerName}</p>
                    <p className="text-xs text-[#78350F]">{o.customerPhone}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-xs font-medium text-[#2B170A]">
                      {o.deliveryType === 'ambil_outlet' ? 'Ambil di Outlet' : o.areaName}
                    </p>
                    <p className="font-mono text-[11px] text-[#78350F] tabular-nums">
                      {o.distanceKm} km · {formatCoord(o.latitude)}, {formatCoord(o.longitude)}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <p className="font-semibold text-[#451A03]">{o.paymentMethod}</p>
                    <p className="text-[11px] text-[#78350F] truncate max-w-[150px]">
                      {o.paymentChannelDetail || '-'}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums">
                    <p className="font-semibold text-[#2B170A]">{formatRupiah(o.total)}</p>
                    <p className="text-[11px] text-[#78350F]">
                      Ongkir: {o.deliveryFee === 0 ? 'Rp 0' : formatRupiah(o.deliveryFee)}
                    </p>
                  </td>
                  <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={o.courierName || ''}
                      disabled={o.deliveryType === 'ambil_outlet'}
                      onChange={(e) => assignOrderCourier(o.id, e.target.value)}
                      className="px-2 py-1.5 rounded-lg border border-[#E7DDD3] bg-[#FAF8F5] text-xs text-[#451A03] disabled:opacity-50"
                    >
                      <option value="">Pilih Kurir</option>
                      <option value="Kurir Bangka-01 (Ardi)">Ardi (Kurir 01)</option>
                      <option value="Kurir Bangka-02 (Fadil)">Fadil (Kurir 02)</option>
                      <option value="Kurir Internal Outlet">Kurir Outlet</option>
                    </select>
                  </td>
                  <td className="py-3 px-5" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={o.status}
                      onChange={(e) =>
                        updateOrderStatus(o.id, e.target.value as OrderStatus)
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#E7DDD3] bg-[#FAF8F5] text-xs font-semibold text-[#451A03]"
                    >
                      <option value="menunggu">Menunggu</option>
                      <option value="diproses">Diproses</option>
                      <option value="dikirim">Dikirim</option>
                      <option value="selesai">Selesai</option>
                      <option value="ditolak_luar_wilayah">Ditolak Luar Wilayah</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#78350F]">Detail Pesanan Terpilih</p>
              <h2 className="font-display font-bold text-lg text-[#2B170A]">
                {selectedOrder.id} — {selectedOrder.customerName}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="text-xs font-semibold text-[#78350F] hover:text-[#2B170A]"
            >
              Tutup
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EFE7DE] space-y-1.5">
              <p className="font-semibold text-[#2B170A] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>Tujuan Pengiriman</span>
              </p>
              <p>{selectedOrder.address}</p>
              <p className="font-mono text-[#78350F] tabular-nums">
                Lat: {selectedOrder.latitude} · Lng: {selectedOrder.longitude} · Jarak:{' '}
                {selectedOrder.distanceKm} km
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EFE7DE] space-y-1.5">
              <p className="font-semibold text-[#2B170A] flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>Pengantaran &amp; Pembayaran</span>
              </p>
              <p>
                Metode: <strong>{selectedOrder.paymentMethod}</strong> (
                {selectedOrder.paymentChannelDetail || '-'})
              </p>
              <p>Kurir: {selectedOrder.courierName || 'Belum ditugaskan'}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EFE7DE] space-y-1.5">
              <p className="font-semibold text-[#2B170A]">Item Menu</p>
              {selectedOrder.items.map((it, i) => (
                <p key={i}>
                  {it.quantity}x {it.productName} ({it.spiceLevel}) —{' '}
                  {formatRupiah(it.unitPrice * it.quantity)}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
