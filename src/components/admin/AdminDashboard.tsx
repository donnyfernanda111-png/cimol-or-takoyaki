import React from 'react';
import { ArrowUpRight, MapPin, ShoppingBag, Users, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { checkDeliveryCoverage, formatRupiah } from '../../utils/geo';
import { CategoryShareChart, RevenueTrendChart } from '../charts/SalesCharts';

export const AdminDashboard: React.FC = () => {
  const {
    orders,
    customers,
    products,
    categories,
    storeSettings,
    setAdminPage,
  } = useApp();

  const validOrders = orders.filter((o) => o.status !== 'ditolak_luar_wilayah');
  const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const activeOrders = orders.filter(
    (o) => o.status === 'menunggu' || o.status === 'diproses' || o.status === 'dikirim'
  ).length;
  const insideZoneCustomers = customers.filter(
    (c) => checkDeliveryCoverage(c.latitude, c.longitude, storeSettings).isWithinZone
  ).length;

  const trendLabels = ['28 Nov', '29 Nov', '30 Nov', '01 Des', '02 Des', '03 Des', '04 Des'];
  const trendValues = [96000, 124000, 108000, 142000, 138000, 156000, totalRevenue > 180000 ? 188000 : totalRevenue];

  const catLabels = categories.map((c) => c.name);
  const catValues = categories.map((cat) =>
    products
      .filter((p) => p.categoryId === cat.id)
      .reduce((sum, p) => sum + p.soldCount, 0)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#78350F]">
            Ringkasan Operasional · Data Contoh (DEMO)
          </p>
          <h1 className="text-2xl font-display font-bold text-[#2B170A] mt-0.5">
            Dashboard UMKM CIMOL OR TAKOYAKI
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setAdminPage('analisis-geospatial')}
          className="px-4 py-2 rounded-xl bg-[#451A03] text-[#FACC15] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#2B170A] transition-colors"
        >
          <span>Lihat Analisis Geospatial</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#78350F]">
            <span className="text-xs font-medium">Omzet Tercatat (Demo)</span>
            <Wallet className="w-4 h-4 text-[#EA580C]" />
          </div>
          <p className="text-2xl font-display font-bold text-[#2B170A] mt-2 tabular-nums">
            {formatRupiah(totalRevenue)}
          </p>
          <p className="text-xs text-[#78350F] mt-1 tabular-nums">
            Dari {validOrders.length} pesanan valid
          </p>
        </div>

        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#78350F]">
            <span className="text-xs font-medium">Pesanan Perlu Proses</span>
            <ShoppingBag className="w-4 h-4 text-[#EA580C]" />
          </div>
          <p className="text-2xl font-display font-bold text-[#2B170A] mt-2 tabular-nums">
            {activeOrders}
          </p>
          <p className="text-xs text-[#78350F] mt-1">
            Menunggu, dimasak, &amp; dikirim
          </p>
        </div>

        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#78350F]">
            <span className="text-xs font-medium">Total Pelanggan (Demo)</span>
            <Users className="w-4 h-4 text-[#EA580C]" />
          </div>
          <p className="text-2xl font-display font-bold text-[#2B170A] mt-2 tabular-nums">
            {customers.length}
          </p>
          <p className="text-xs text-[#78350F] mt-1 tabular-nums">
            {insideZoneCustomers} di dalam wilayah layanan
          </p>
        </div>

        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#78350F]">
            <span className="text-xs font-medium">Cakupan Wilayah GIS</span>
            <MapPin className="w-4 h-4 text-[#EA580C]" />
          </div>
          <p className="text-2xl font-display font-bold text-[#2B170A] mt-2 tabular-nums">
            {storeSettings.boundaryType === 'radius'
              ? `${storeSettings.deliveryRadiusKm} km`
              : `${storeSettings.deliveryPolygon.length} titik`}
          </p>
          <p className="text-xs text-[#78350F] mt-1">
            Mode: {storeSettings.boundaryType === 'radius' ? 'Radius Lingkaran' : 'Poligon'}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-[#E7DDD3] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-base text-[#2B170A]">
                Tren Pendapatan 7 Hari Terakhir (Data Demo)
              </h2>
              <p className="text-xs text-[#78350F]">
                Visualisasi statistik Chart.js untuk omzet harian UMKM
              </p>
            </div>
          </div>
          <div className="h-[260px]">
            <RevenueTrendChart labels={trendLabels} values={trendValues} />
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E7DDD3] rounded-2xl p-6">
          <h2 className="font-display font-bold text-base text-[#2B170A] mb-1">
            Porsi Penjualan Kategori
          </h2>
          <p className="text-xs text-[#78350F] mb-4">Berdasarkan total porsi terjual</p>
          <div className="h-[250px]">
            <CategoryShareChart labels={catLabels} values={catValues} />
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white border border-[#E7DDD3] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFE7DE] flex items-center justify-between">
          <h2 className="font-display font-bold text-base text-[#2B170A]">
            Pesanan Terbaru (Data Contoh Demo)
          </h2>
          <button
            type="button"
            onClick={() => setAdminPage('pesanan')}
            className="text-xs font-semibold text-[#EA580C] hover:underline"
          >
            Kelola Semua Pesanan
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] text-xs text-[#78350F] border-b border-[#EFE7DE]">
              <tr>
                <th className="py-3 px-5 font-semibold">ID Pesanan</th>
                <th className="py-3 px-4 font-semibold">Pelanggan</th>
                <th className="py-3 px-4 font-semibold">Kawasan</th>
                <th className="py-3 px-4 font-semibold text-right">Jarak</th>
                <th className="py-3 px-4 font-semibold text-right">Total</th>
                <th className="py-3 px-5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DE]">
              {orders.slice(0, 5).map((o) => (
                <tr key={o.id} className="hover:bg-[#FAF8F5]/70">
                  <td className="py-3 px-5 font-mono text-xs font-semibold text-[#2B170A]">
                    {o.id}
                  </td>
                  <td className="py-3 px-4 text-[#2B170A]">{o.customerName}</td>
                  <td className="py-3 px-4 text-xs text-[#78350F]">{o.areaName}</td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                    {o.distanceKm} km
                  </td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">
                    {formatRupiah(o.total)}
                  </td>
                  <td className="py-3 px-5 text-xs font-medium text-[#451A03]">
                    {o.status.replace(/_/g, ' ')}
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
