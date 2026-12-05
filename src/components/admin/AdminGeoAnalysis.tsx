import React, { useMemo } from 'react';
import { Award, Compass, Navigation, TrendingUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { checkDeliveryCoverage, formatRupiah } from '../../utils/geo';
import { GeoZoneBarChart } from '../charts/SalesCharts';

interface ZoneSummary {
  areaName: string;
  customerCount: number;
  totalOrders: number;
  totalRevenue: number;
  avgDistanceKm: number;
  insideCount: number;
}

export const AdminGeoAnalysis: React.FC = () => {
  const { customers, orders, storeSettings } = useApp();

  const analysis = useMemo(() => {
    const map = new Map<string, ZoneSummary & { distSum: number }>();

    customers.forEach((c) => {
      const cov = checkDeliveryCoverage(c.latitude, c.longitude, storeSettings);
      const current = map.get(c.areaName) ?? {
        areaName: c.areaName,
        customerCount: 0,
        totalOrders: 0,
        totalRevenue: 0,
        avgDistanceKm: 0,
        insideCount: 0,
        distSum: 0,
      };
      current.customerCount += 1;
      current.totalOrders += c.totalOrders;
      current.totalRevenue += c.totalSpent;
      current.distSum += cov.distanceKm;
      if (cov.isWithinZone) current.insideCount += 1;
      map.set(c.areaName, current);
    });

    const zones: ZoneSummary[] = Array.from(map.values())
      .map((z) => ({
        areaName: z.areaName,
        customerCount: z.customerCount,
        totalOrders: z.totalOrders,
        totalRevenue: z.totalRevenue,
        insideCount: z.insideCount,
        avgDistanceKm: Number((z.distSum / z.customerCount).toFixed(2)),
      }))
      .sort((a, b) => b.customerCount - a.customerCount || b.totalOrders - a.totalOrders);

    const topArea = zones[0];
    const totalAvgDist =
      customers.length > 0
        ? Number(
            (
              customers.reduce(
                (s, c) =>
                  s +
                  checkDeliveryCoverage(c.latitude, c.longitude, storeSettings).distanceKm,
                0
              ) / customers.length
            ).toFixed(2)
          )
        : 0;

    const rejectedCount = orders.filter((o) => o.status === 'ditolak_luar_wilayah').length;

    return { zones, topArea, totalAvgDist, rejectedCount };
  }, [customers, orders, storeSettings]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#78350F]">
          Kecerdasan Spasial UMKM · Dihitung Real-time dari Koordinat (Data Demo)
        </p>
        <h1 className="text-2xl font-display font-bold text-[#2B170A]">
          Analisis Geospatial Pelanggan
        </h1>
        <p className="text-sm text-[#5C3D28] mt-1">
          Mengidentifikasi kawasan dengan konsentrasi pelanggan tertinggi serta mengevaluasi
          efektivitas radius atau poligon wilayah pengiriman di sekitar Balun Ijuk.
        </p>
      </div>

      {/* Top Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#78350F]">
            <span className="text-xs font-medium">Wilayah Pelanggan Terbanyak</span>
            <Award className="w-4 h-4 text-[#EA580C]" />
          </div>
          <p className="text-xl font-display font-bold text-[#2B170A] mt-2">
            {analysis.topArea?.areaName ?? '-'}
          </p>
          <p className="text-xs text-[#78350F] mt-1 tabular-nums">
            {analysis.topArea?.customerCount ?? 0} pelanggan ·{' '}
            {analysis.topArea?.totalOrders ?? 0} total pesanan
          </p>
        </div>

        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#78350F]">
            <span className="text-xs font-medium">Rata-rata Jarak Pelanggan</span>
            <Navigation className="w-4 h-4 text-[#EA580C]" />
          </div>
          <p className="text-xl font-display font-bold text-[#2B170A] mt-2 tabular-nums">
            {analysis.totalAvgDist} km
          </p>
          <p className="text-xs text-[#78350F] mt-1">
            Dari titik outlet {storeSettings.village}
          </p>
        </div>

        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#78350F]">
            <span className="text-xs font-medium">Permintaan di Luar Layanan</span>
            <Compass className="w-4 h-4 text-[#EA580C]" />
          </div>
          <p className="text-xl font-display font-bold text-[#2B170A] mt-2 tabular-nums">
            {analysis.rejectedCount} transaksi
          </p>
          <p className="text-xs text-[#78350F] mt-1">
            Potensi ekspansi ke Air Anyir &amp; sekitarnya
          </p>
        </div>
      </div>

      {/* Chart.js Geo Distribution */}
      <div className="bg-white border border-[#E7DDD3] rounded-2xl p-6">
        <h2 className="font-display font-bold text-base text-[#2B170A] mb-1">
          Perbandingan Pelanggan &amp; Pesanan per Wilayah
        </h2>
        <p className="text-xs text-[#78350F] mb-4">
          Visualisasi kawasan paling potensial di sekitar Balun Ijuk dan Merawang
        </p>
        <div className="h-[300px]">
          <GeoZoneBarChart
            labels={analysis.zones.map((z) => z.areaName)}
            customerCounts={analysis.zones.map((z) => z.customerCount)}
            orderCounts={analysis.zones.map((z) => z.totalOrders)}
          />
        </div>
      </div>

      {/* Ranking Table + Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E7DDD3] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#EFE7DE]">
            <h2 className="font-display font-bold text-base text-[#2B170A]">
              Peringkat Wilayah Berdasarkan Kepadatan Pelanggan
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF8F5] text-xs text-[#78350F] border-b border-[#EFE7DE]">
                <tr>
                  <th className="py-3 px-5 font-semibold">Peringkat &amp; Wilayah</th>
                  <th className="py-3 px-4 font-semibold text-right">Pelanggan</th>
                  <th className="py-3 px-4 font-semibold text-right">Total Order</th>
                  <th className="py-3 px-4 font-semibold text-right">Rata Jarak</th>
                  <th className="py-3 px-5 font-semibold text-right">Total Belanja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DE]">
                {analysis.zones.map((z, idx) => (
                  <tr key={z.areaName} className="hover:bg-[#FAF8F5]/70">
                    <td className="py-3 px-5 font-semibold text-[#2B170A]">
                      {idx + 1}. {z.areaName}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {z.customerCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {z.totalOrders}x
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {z.avgDistanceKm} km
                    </td>
                    <td className="py-3 px-5 text-right font-semibold tabular-nums text-[#EA580C]">
                      {formatRupiah(z.totalRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#451A03] text-white rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#FACC15]">
            <TrendingUp className="w-5 h-5" />
            <h2 className="font-display font-bold text-base">
              Rekomendasi Strategi Wilayah
            </h2>
          </div>
          <p className="text-xs text-[#EADDD0] leading-relaxed">
            Kawasan <strong className="text-white">{analysis.topArea?.areaName}</strong>{' '}
            menyumbang volume pesanan tertinggi dengan jarak tempuh rata-rata hanya{' '}
            <strong className="text-white">{analysis.topArea?.avgDistanceKm} km</strong>.
          </p>
          <ul className="text-xs text-[#EADDD0] space-y-2.5 list-disc pl-4 leading-relaxed">
            <li>
              Pertahankan promo gratis ongkir di radius dekat kampus UBB untuk menjaga
              frekuensi repeat order mahasiswa.
            </li>
            <li>
              Jika pesanan dari luar batas (mis. Air Anyir) terus meningkat, pertimbangkan
              menambah kurir sore hari atau membuka cabang mini.
            </li>
            <li>
              Gunakan mode Poligon pada menu Pengaturan Lokasi untuk memetakan jalur jalan
              raya utama secara lebih spesifik.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
