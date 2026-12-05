import React, { useState } from 'react';
import { Clock, MapPin, Package } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { OrderStatus } from '../../types';
import { formatCoord, formatRupiah } from '../../utils/geo';

const STATUS_LABELS: Record<OrderStatus, { label: string; style: string }> = {
  menunggu: {
    label: 'Menunggu Konfirmasi',
    style: 'text-amber-800 bg-amber-50 border-amber-200',
  },
  diproses: {
    label: 'Sedang Dimasak',
    style: 'text-orange-800 bg-orange-50 border-orange-200',
  },
  dikirim: {
    label: 'Dalam Pengiriman',
    style: 'text-blue-800 bg-blue-50 border-blue-200',
  },
  selesai: {
    label: 'Selesai Diterima',
    style: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  },
  ditolak_luar_wilayah: {
    label: 'Ditolak (Luar Wilayah)',
    style: 'text-red-800 bg-red-50 border-red-200',
  },
};

export const OrderHistoryView: React.FC = () => {
  const { orders, setCustomerPage } = useApp();
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');

  const filtered =
    filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="text-xs font-medium text-[#78350F]">
          Riwayat Transaksi · Data Contoh (DEMO)
        </p>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-[#2B170A] mt-1">
          Riwayat Pesanan Anda
        </h1>
        <p className="text-sm text-[#5C3D28] mt-1">
          Menampilkan contoh data pesanan serta simulasi pesanan baru yang dibuat di browser.
        </p>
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
        ).map(([key, text]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === key
                ? 'bg-white text-[#2B170A] shadow-sm'
                : 'text-[#78350F] hover:text-[#2B170A]'
            }`}
          >
            {text}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-10 text-center">
          <Package className="w-8 h-8 text-[#EA580C] mx-auto mb-2" />
          <p className="font-display font-semibold text-[#2B170A]">
            Belum ada pesanan pada status ini
          </p>
          <button
            type="button"
            onClick={() => setCustomerPage('katalog')}
            className="mt-4 px-5 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-semibold"
          >
            Pesan Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const st = STATUS_LABELS[order.status];
            return (
              <article
                key={order.id}
                className="bg-white border border-[#E7DDD3] rounded-2xl p-5 md:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EFE7DE]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#78350F]">
                      <span className="font-mono font-semibold text-[#2B170A]">
                        {order.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {order.createdAt}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{order.paymentMethod}</span>
                      {order.isDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#B45309]">DEMO</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#2B170A] mt-1.5">
                      {order.customerName}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-lg border text-xs font-semibold ${st.style}`}
                  >
                    {st.label}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-7 space-y-2">
                    {order.items.map((it, idx) => (
                      <div
                        key={`${order.id}-${idx}`}
                        className="flex justify-between text-sm text-[#2B170A]"
                      >
                        <span>
                          {it.quantity}x {it.productName}{' '}
                          <span className="text-xs text-[#78350F]">
                            ({it.spiceLevel}, {it.topping})
                          </span>
                        </span>
                        <span className="tabular-nums font-medium">
                          {formatRupiah(it.unitPrice * it.quantity)}
                        </span>
                      </div>
                    ))}
                    {order.notes && (
                      <p className="text-xs text-[#78350F] pt-1">
                        Catatan: {order.notes}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-5 bg-[#FAF8F5] border border-[#EFE7DE] rounded-xl p-3.5 text-xs space-y-1.5">
                    <div className="flex items-start gap-2 text-[#5C3D28]">
                      <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-[#2B170A]">{order.areaName}</p>
                        <p>{order.address}</p>
                        <p className="font-mono text-[11px] text-[#78350F] mt-0.5 tabular-nums">
                          {formatCoord(order.latitude)}, {formatCoord(order.longitude)} ·{' '}
                          {order.distanceKm} km
                        </p>
                      </div>
                    </div>
                    <div className="border-t border-[#E7DDD3] pt-2 flex justify-between text-sm font-bold text-[#2B170A]">
                      <span>Total Bayar</span>
                      <span className="tabular-nums text-[#EA580C]">
                        {formatRupiah(order.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
