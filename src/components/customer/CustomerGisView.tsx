import React, { useState } from 'react';
import { CheckCircle2, Compass, Crosshair, MapPin, Truck, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BALUN_IJUK_PRESETS } from '../../data/demoData';
import { LatLngPoint } from '../../types';
import { checkDeliveryCoverage, formatCoord, formatRupiah } from '../../utils/geo';
import { LeafletMap } from '../maps/LeafletMap';

export const CustomerGisView: React.FC = () => {
  const { storeSettings, setCustomerPage, notify } = useApp();
  const [testPoint, setTestPoint] = useState<LatLngPoint>({
    lat: -2.0658,
    lng: 106.0792,
  });
  const [selectedLabel, setSelectedLabel] = useState('Gerbang Utama Kampus UBB');
  const [selectedArea, setSelectedArea] = useState('Kawasan Kampus UBB');
  const [focusPoint, setFocusPoint] = useState<LatLngPoint | null>(null);

  const coverage = checkDeliveryCoverage(
    testPoint.lat,
    testPoint.lng,
    storeSettings,
    0,
    selectedArea
  );

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      notify('Perangkat tidak mendukung fitur GPS.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setTestPoint(pt);
        setFocusPoint(pt);
        setSelectedLabel('Lokasi GPS Anda');
        setSelectedArea('Titik GPS');
        notify('Koordinat GPS Anda berhasil dideteksi.', 'success');
      },
      () => {
        notify('Gagal mengakses GPS. Silakan klik titik di peta Balun Ijuk.', 'info');
      }
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#78350F]">
            Sistem Informasi Geografis · OpenStreetMap &amp; Leaflet
          </p>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-[#2B170A] mt-1">
            Peta Wilayah Layanan &amp; Cek Ongkir Balun Ijuk
          </h1>
          <p className="text-sm text-[#5C3D28] mt-1">
            Klik titik mana saja di peta untuk menghitung jarak, melihat status layanan, serta
            estimasi ongkos kirim ke lokasi Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={handleUseMyLocation}
          className="px-4 py-2.5 rounded-xl bg-[#451A03] text-[#FACC15] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#2B170A] transition-colors self-start whitespace-nowrap"
        >
          <Crosshair className="w-4 h-4" />
          <span>Deteksi Lokasi GPS Saya</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white border border-[#E7DDD3] rounded-2xl p-4">
            <LeafletMap
              storeSettings={storeSettings}
              customerPoint={testPoint}
              customerLabel={selectedLabel}
              focusPoint={focusPoint}
              onMapClick={(lat, lng) => {
                setTestPoint({ lat, lng });
                setSelectedLabel('Titik Pilihan Peta');
                setSelectedArea('Titik Pilihan Peta');
              }}
              heightClass="h-[460px]"
              zoom={13}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#78350F] px-1">
              <span>
                Klik area di peta untuk menguji jarak dari outlet{' '}
                <strong>{storeSettings.storeName}</strong>.
              </span>
              <span className="font-mono tabular-nums text-[#451A03]">
                Outlet: {formatCoord(storeSettings.latitude)},{' '}
                {formatCoord(storeSettings.longitude)}
              </span>
            </div>
          </div>

          <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5 space-y-3">
            <h2 className="font-display font-bold text-sm text-[#2B170A] flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#EA580C]" />
              <span>Daftar Area Tujuan Delivery Aktif</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {storeSettings.deliveryAreas
                .filter((a) => a.isActive)
                .map((area) => (
                  <div
                    key={area.id}
                    className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EFE7DE] text-xs"
                  >
                    <div className="flex justify-between font-bold text-[#2B170A]">
                      <span>{area.areaName}</span>
                      <span className="text-[#EA580C] tabular-nums">
                        {storeSettings.shippingFeeMode === 'zona'
                          ? formatRupiah(area.customFee)
                          : `~${area.estimatedMinutes} mnt`}
                      </span>
                    </div>
                    <p className="text-[#5C3D28] mt-1">{area.subLocations}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[#E7DDD3] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#2B170A]">
                Hasil Analisis Jarak &amp; Ongkir
              </h2>
              <Compass className="w-5 h-5 text-[#EA580C]" />
            </div>

            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EFE7DE] space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-[#78350F]">Titik Uji</span>
                <span className="font-semibold text-[#2B170A] text-right">{selectedLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#78350F]">Koordinat</span>
                <span className="font-mono text-xs tabular-nums text-[#451A03]">
                  {formatCoord(testPoint.lat)}, {formatCoord(testPoint.lng)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#78350F]">Jarak Lurus</span>
                <span className="font-display font-bold tabular-nums text-[#2B170A]">
                  {coverage.distanceKm} km
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#78350F]">Estimasi Ongkir</span>
                <span className="font-semibold tabular-nums text-[#EA580C]">
                  {coverage.isWithinZone ? formatRupiah(coverage.deliveryFee) : '-'}
                </span>
              </div>
              <p className="text-[11px] text-[#78350F] pt-1 border-t border-[#E7DDD3]">
                Skema: {coverage.feeExplanation}
              </p>
            </div>

            {coverage.isWithinZone ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-950 leading-relaxed">
                  <p className="font-bold">Masuk Wilayah Layanan</p>
                  <p className="mt-0.5">{coverage.reason}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <div className="text-xs text-red-950 leading-relaxed">
                  <p className="font-bold">Di Luar Wilayah Pengiriman</p>
                  <p className="mt-0.5">{coverage.reason}</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setCustomerPage('katalog')}
              className="w-full py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors"
            >
              Pilih Menu untuk Dipesan
            </button>
          </div>

          <div className="bg-white border border-[#E7DDD3] rounded-2xl p-6 space-y-3">
            <h3 className="font-display font-bold text-sm text-[#2B170A] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#EA580C]" />
              <span>Titik Uji Sekitar Balun Ijuk</span>
            </h3>
            <div className="space-y-2">
              {BALUN_IJUK_PRESETS.map((p) => {
                const cov = checkDeliveryCoverage(
                  p.lat,
                  p.lng,
                  storeSettings,
                  0,
                  p.areaName
                );
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      const pt = { lat: p.lat, lng: p.lng };
                      setTestPoint(pt);
                      setFocusPoint(pt);
                      setSelectedLabel(p.name);
                      setSelectedArea(p.areaName);
                    }}
                    className="w-full text-left p-3 rounded-xl border border-[#EFE7DE] hover:border-[#EA580C] bg-[#FAF8F5] transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#2B170A] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#78350F] truncate">{p.note}</p>
                    </div>
                    <span
                      className={`text-[11px] font-semibold tabular-nums shrink-0 ${
                        cov.isWithinZone ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {cov.distanceKm} km
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
