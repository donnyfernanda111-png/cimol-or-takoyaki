import React from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/geo';
import { CategoryShareChart, RevenueTrendChart } from '../charts/SalesCharts';

export const AdminSalesReport: React.FC = () => {
  const { orders, products, categories, notify } = useApp();

  const validOrders = orders.filter((o) => o.status !== 'ditolak_luar_wilayah');
  const rejectedOrders = orders.filter((o) => o.status === 'ditolak_luar_wilayah');
  const totalSales = validOrders.reduce((sum, o) => sum + o.total, 0);
  const totalDeliveryFee = validOrders.reduce((sum, o) => sum + o.deliveryFee, 0);
  const avgOrder = validOrders.length > 0 ? totalSales / validOrders.length : 0;

  const trendLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const trendValues = [110000, 145000, 132000, 168000, 194000, 236000, Math.max(185000, totalSales)];

  const catLabels = categories.map((c) => c.name);
  const catValues = categories.map((cat) =>
    products
      .filter((p) => p.categoryId === cat.id)
      .reduce((sum, p) => sum + p.soldCount * p.price, 0)
  );

  const exportCsv = () => {
    const header = [
      'ID_Pesanan',
      'Tanggal',
      'Pelanggan',
      'Kawasan',
      'Jarak_KM',
      'Metode_Bayar',
      'Subtotal',
      'Ongkir',
      'Total',
      'Status',
    ];
    const rows = orders.map((o) => [
      o.id,
      o.createdAt,
      `"${o.customerName}"`,
      `"${o.areaName}"`,
      o.distanceKm,
      o.paymentMethod,
      o.subtotal,
      o.deliveryFee,
      o.total,
      o.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'laporan-penjualan-demo-cimol-takoyaki.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('File CSV laporan penjualan (Data Demo) berhasil diunduh.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#78350F]">
            Statistik Keuangan &amp; Produk · Data Contoh (DEMO)
          </p>
          <h1 className="text-2xl font-display font-bold text-[#2B170A]">
            Laporan Penjualan
          </h1>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="px-4 py-2.5 rounded-xl bg-[#451A03] hover:bg-[#2B170A] text-[#FACC15] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Unduh CSV (Demo)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5">
          <p className="text-xs text-[#78350F]">Total Penjualan Valid</p>
          <p className="text-xl font-display font-bold text-[#2B170A] mt-1.5 tabular-nums">
            {formatRupiah(totalSales)}
          </p>
        </div>
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5">
          <p className="text-xs text-[#78350F]">Rata-rata Nilai Pesanan</p>
          <p className="text-xl font-display font-bold text-[#2B170A] mt-1.5 tabular-nums">
            {formatRupiah(Math.round(avgOrder))}
          </p>
        </div>
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5">
          <p className="text-xs text-[#78350F]">Total Ongkos Kirim</p>
          <p className="text-xl font-display font-bold text-[#2B170A] mt-1.5 tabular-nums">
            {formatRupiah(totalDeliveryFee)}
          </p>
        </div>
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5">
          <p className="text-xs text-[#78350F]">Pesanan Ditolak GIS</p>
          <p className="text-xl font-display font-bold text-red-700 mt-1.5 tabular-nums">
            {rejectedOrders.length} pesanan
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E7DDD3] rounded-2xl p-6">
          <h2 className="font-display font-bold text-base text-[#2B170A] mb-4">
            Grafik Penjualan Mingguan (Chart.js · Demo)
          </h2>
          <div className="h-[270px]">
            <RevenueTrendChart labels={trendLabels} values={trendValues} />
          </div>
        </div>
        <div className="lg:col-span-5 bg-white border border-[#E7DDD3] rounded-2xl p-6">
          <h2 className="font-display font-bold text-base text-[#2B170A] mb-4">
            Kontribusi Omzet per Kategori (Demo)
          </h2>
          <div className="h-[270px]">
            <CategoryShareChart labels={catLabels} values={catValues} />
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#E7DDD3] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFE7DE]">
          <h2 className="font-display font-bold text-base text-[#2B170A]">
            Performa Menu Terlaris (Data Contoh Demo)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] text-xs text-[#78350F] border-b border-[#EFE7DE]">
              <tr>
                <th className="py-3 px-5 font-semibold">Nama Menu</th>
                <th className="py-3 px-4 font-semibold text-right">Harga Satuan</th>
                <th className="py-3 px-4 font-semibold text-right">Porsi Terjual</th>
                <th className="py-3 px-5 font-semibold text-right">Estimasi Omzet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DE]">
              {[...products]
                .sort((a, b) => b.soldCount - a.soldCount)
                .map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-5 font-semibold text-[#2B170A]">{p.name}</td>
                    <td className="py-3 px-4 text-right tabular-nums">
                      {formatRupiah(p.price)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {p.soldCount}
                    </td>
                    <td className="py-3 px-5 text-right font-semibold tabular-nums text-[#EA580C]">
                      {formatRupiah(p.price * p.soldCount)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
