import React, { useMemo, useState } from 'react';
import { Flame, Layers, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LatLngPoint } from '../../types';
import { checkDeliveryCoverage, formatRupiah } from '../../utils/geo';
import { LeafletMap } from '../maps/LeafletMap';

export const AdminCustomerMap: React.FC = () => {
  const { customers, storeSettings } = useApp();
  const [showMarkers, setShowMarkers] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [zoneFilter, setZoneFilter] = useState<'all' | 'inside' | 'outside'>('all');
  const [focusPoint, setFocusPoint] = useState<LatLngPoint | null>(null);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (zoneFilter === 'all') return true;
      const cov = checkDeliveryCoverage(c.latitude, c.longitude, storeSettings);
      return zoneFilter === 'inside' ? cov.isWithinZone : !cov.isWithinZone;
    });
  }, [customers, zoneFilter, storeSettings]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#78350F]">
            Visualisasi Spasial · Marker &amp; Heatmap Pelanggan (DEMO)
          </p>
          <h1 className="text-2xl font-display font-bold text-[#2B170A]">
            Peta Persebaran Pelanggan
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMarkers((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
              showMarkers
                ? 'bg-[#451A03] text-[#FACC15] border-[#451A03]'
                : 'bg-white text-[#451A03] border-[#E7DDD3]'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Titik Marker</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHeatmap((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
              showHeatmap
                ? 'bg-[#EA580C] text-white border-[#EA580C]'
                : 'bg-white text-[#451A03] border-[#E7DDD3]'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Heatmap Kepadatan</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E7DDD3] rounded-2xl p-4 space-y-3">
          <LeafletMap
            storeSettings={storeSettings}
            customers={filteredCustomers}
            showMarkers={showMarkers}
            showHeatmap={showHeatmap}
            focusPoint={focusPoint}
            heightClass="h-[500px]"
            zoom={13}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#78350F] px-1">
            <div className="flex flex-wrap items-center gap-4">
              <span>Oranye: Pelanggan dalam wilayah layanan</span>
              <span>Merah: Pelanggan di luar batas layanan</span>
              <span>Heatmap: Intensitas total pesanan</span>
            </div>
            <span className="font-mono tabular-nums">
              {filteredCustomers.length} titik ditampilkan
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E7DDD3] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-[#2B170A] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#EA580C]" />
              <span>Filter &amp; Daftar Titik</span>
            </h2>
          </div>

          <div className="flex gap-1 p-1 bg-[#FAF8F5] border border-[#EFE7DE] rounded-xl">
            {(
              [
                ['all', 'Semua'],
                ['inside', 'Dalam Zona'],
                ['outside', 'Luar Zona'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setZoneFilter(k)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  zoneFilter === k
                    ? 'bg-white text-[#2B170A] shadow-sm'
                    : 'text-[#78350F]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {filteredCustomers.map((c) => {
              const cov = checkDeliveryCoverage(c.latitude, c.longitude, storeSettings);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setFocusPoint({ lat: c.latitude, lng: c.longitude })}
                  className="w-full text-left p-3 rounded-xl border border-[#EFE7DE] hover:border-[#EA580C] bg-[#FAF8F5] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#2B170A] truncate">{c.name}</p>
                    <span
                      className={`text-[11px] font-mono tabular-nums font-semibold ${
                        cov.isWithinZone ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {cov.distanceKm} km
                    </span>
                  </div>
                  <p className="text-[11px] text-[#78350F] mt-0.5">
                    {c.areaName} · {c.totalOrders} pesanan · {formatRupiah(c.totalSpent)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
