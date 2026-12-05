import React, { useState } from 'react';
import { MapPin, RotateCcw, Save, Undo2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INITIAL_STORE_SETTINGS } from '../../data/demoData';
import { BoundaryType, LatLngPoint, StoreSettings } from '../../types';
import { LeafletMap } from '../maps/LeafletMap';

export const AdminStoreSettings: React.FC = () => {
  const { storeSettings, updateStoreSettings, notify } = useApp();
  const [draft, setDraft] = useState<StoreSettings>(storeSettings);
  const [mapClickMode, setMapClickMode] = useState<'store' | 'polygon'>('store');

  const handleMapClick = (lat: number, lng: number) => {
    if (mapClickMode === 'store') {
      setDraft((prev) => ({
        ...prev,
        latitude: lat,
        longitude: lng,
        isUsingDefaultCoord: false,
      }));
      notify(`Titik outlet dipindahkan ke ${lat}, ${lng} (klik Simpan untuk menerapkan).`, 'info');
    } else {
      setDraft((prev) => ({
        ...prev,
        boundaryType: 'polygon',
        deliveryPolygon: [...prev.deliveryPolygon, { lat, lng }],
      }));
    }
  };

  const handleBoundaryChange = (type: BoundaryType) => {
    setDraft((prev) => ({ ...prev, boundaryType: type }));
    if (type === 'polygon') {
      setMapClickMode('polygon');
    } else {
      setMapClickMode('store');
    }
  };

  const undoPolygonPoint = () => {
    setDraft((prev) => ({
      ...prev,
      deliveryPolygon: prev.deliveryPolygon.slice(0, -1),
    }));
  };

  const clearPolygon = () => {
    setDraft((prev) => ({ ...prev, deliveryPolygon: [] }));
  };

  const resetDefaultPolygon = () => {
    setDraft((prev) => ({
      ...prev,
      deliveryPolygon: INITIAL_STORE_SETTINGS.deliveryPolygon,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.boundaryType === 'polygon' && draft.deliveryPolygon.length < 3) {
      notify('Poligon wilayah minimal membutuhkan 3 titik koordinat di peta.', 'error');
      return;
    }
    updateStoreSettings(draft);
  };

  const previewSettings: StoreSettings = draft;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#78350F]">
          Konfigurasi Outlet &amp; Batas Pengiriman GIS · Aktif Langsung di Checkout Demo
        </p>
        <h1 className="text-2xl font-display font-bold text-[#2B170A]">
          Pengaturan Lokasi Usaha &amp; Wilayah Pengiriman
        </h1>
        <p className="text-sm text-[#5C3D28] mt-1">
          Masukkan koordinat tepat lokasi UMKM Anda atau klik langsung di peta. Perubahan batas
          radius atau poligon langsung memengaruhi validasi checkout pelanggan.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Form Controls */}
        <div className="lg:col-span-5 bg-white border border-[#E7DDD3] rounded-2xl p-6 space-y-5">
          <div className="space-y-3">
            <h2 className="font-display font-bold text-base text-[#2B170A]">
              Identitas &amp; Koordinat Outlet
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#451A03] mb-1">
                Nama Usaha
              </label>
              <input
                type="text"
                required
                value={draft.storeName}
                onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#451A03] mb-1">
                Alamat Lengkap Outlet
              </label>
              <input
                type="text"
                required
                value={draft.address}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-1">
                  Latitude Outlet
                </label>
                <input
                  type="number"
                  step="0.000001"
                  required
                  value={draft.latitude}
                  onChange={(e) =>
                    setDraft({ ...draft, latitude: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-1">
                  Longitude Outlet
                </label>
                <input
                  type="number"
                  step="0.000001"
                  required
                  value={draft.longitude}
                  onChange={(e) =>
                    setDraft({ ...draft, longitude: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-[#EFE7DE] pt-4 space-y-3">
            <h2 className="font-display font-bold text-base text-[#2B170A]">
              Mode Batas Wilayah Pengiriman
            </h2>
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#FAF8F5] border border-[#EFE7DE] rounded-xl">
              <button
                type="button"
                onClick={() => handleBoundaryChange('radius')}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  draft.boundaryType === 'radius'
                    ? 'bg-[#451A03] text-[#FACC15]'
                    : 'text-[#78350F]'
                }`}
              >
                Mode Radius (km)
              </button>
              <button
                type="button"
                onClick={() => handleBoundaryChange('polygon')}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  draft.boundaryType === 'polygon'
                    ? 'bg-[#451A03] text-[#FACC15]'
                    : 'text-[#78350F]'
                }`}
              >
                Mode Poligon Peta
              </button>
            </div>

            {draft.boundaryType === 'radius' ? (
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#451A03] mb-1.5">
                  <span>Radius Maksimal Pengiriman</span>
                  <span className="font-mono tabular-nums text-[#EA580C]">
                    {draft.deliveryRadiusKm} km
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={0.5}
                  value={draft.deliveryRadiusKm}
                  onChange={(e) =>
                    setDraft({ ...draft, deliveryRadiusKm: parseFloat(e.target.value) })
                  }
                  className="w-full accent-[#EA580C]"
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-[#5C3D28]">
                  Aktifkan mode klik <strong>Tambah Titik Poligon</strong> lalu klik area di peta
                  untuk menggambar batas kelurahan/jalan secara presisi ({draft.deliveryPolygon.length}{' '}
                  titik).
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={undoPolygonPoint}
                    className="px-3 py-1.5 rounded-lg border border-[#E7DDD3] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#FAF8F5]"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>Hapus Titik Terakhir</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearPolygon}
                    className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                  >
                    Kosongkan
                  </button>
                  <button
                    type="button"
                    onClick={resetDefaultPolygon}
                    className="px-3 py-1.5 rounded-lg border border-[#E7DDD3] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#FAF8F5]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Poligon Awal</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-[#EFE7DE] pt-4 space-y-3">
            <h2 className="font-display font-bold text-base text-[#2B170A]">
              Tarif Ongkos Kirim
            </h2>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#451A03] mb-1">
                  Dasar (Rp)
                </label>
                <input
                  type="number"
                  step={500}
                  value={draft.baseDeliveryFee}
                  onChange={(e) =>
                    setDraft({ ...draft, baseDeliveryFee: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-2 text-xs font-mono tabular-nums rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#451A03] mb-1">
                  Per km (Rp)
                </label>
                <input
                  type="number"
                  step={500}
                  value={draft.feePerKm}
                  onChange={(e) =>
                    setDraft({ ...draft, feePerKm: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-2 text-xs font-mono tabular-nums rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#451A03] mb-1">
                  Gratis Min.
                </label>
                <input
                  type="number"
                  step={5000}
                  value={draft.freeDeliveryMinOrder}
                  onChange={(e) =>
                    setDraft({ ...draft, freeDeliveryMinOrder: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-2 text-xs font-mono tabular-nums rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Pengaturan Lokasi &amp; Wilayah (Demo)</span>
          </button>
        </div>

        {/* Right: Interactive Map Editor */}
        <div className="lg:col-span-7 bg-white border border-[#E7DDD3] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-base text-[#2B170A] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#EA580C]" />
                <span>Editor Peta Outlet &amp; Batas Layanan</span>
              </h2>
              <p className="text-xs text-[#78350F]">
                Pilih aksi klik peta di bawah sebelum mengklik area di peta Balun Ijuk.
              </p>
            </div>

            <div className="flex gap-1.5 p-1 bg-[#FAF8F5] border border-[#EFE7DE] rounded-xl">
              <button
                type="button"
                onClick={() => setMapClickMode('store')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  mapClickMode === 'store'
                    ? 'bg-[#451A03] text-[#FACC15]'
                    : 'text-[#78350F]'
                }`}
              >
                Pindah Pin Outlet
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft((prev) => ({ ...prev, boundaryType: 'polygon' }));
                  setMapClickMode('polygon');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  mapClickMode === 'polygon'
                    ? 'bg-[#EA580C] text-white'
                    : 'text-[#78350F]'
                }`}
              >
                Tambah Titik Poligon
              </button>
            </div>
          </div>

          <LeafletMap
            storeSettings={previewSettings}
            polygonPreview={
              draft.boundaryType === 'polygon' ? draft.deliveryPolygon : undefined
            }
            onMapClick={handleMapClick}
            heightClass="h-[500px]"
            zoom={13}
          />
        </div>
      </form>
    </div>
  );
};
