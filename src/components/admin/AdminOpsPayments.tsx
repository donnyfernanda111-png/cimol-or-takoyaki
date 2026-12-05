import React, { useState } from 'react';
import {
  Banknote,
  Clock,
  Landmark,
  MapPin,
  Plus,
  Save,
  Smartphone,
  Trash2,
  Truck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  BankChannel,
  DeliveryDestinationArea,
  EWalletChannel,
  ShippingFeeMode,
  StoreOpenMode,
  StoreSettings,
} from '../../types';
import { checkStoreOperationalStatus, formatRupiah } from '../../utils/geo';

export const AdminOpsPayments: React.FC = () => {
  const { storeSettings, updateStoreSettings, notify } = useApp();
  const [draft, setDraft] = useState<StoreSettings>(storeSettings);

  // Simulator Ongkir
  const [simDistKm, setSimDistKm] = useState(2.2);
  const [simSubtotal, setSimSubtotal] = useState(32000);
  const [simArea, setSimArea] = useState(
    storeSettings.deliveryAreas[0]?.areaName ?? 'Kawasan Kampus UBB'
  );

  // Tambah area delivery baru
  const [newAreaName, setNewAreaName] = useState('');
  const [newSubLoc, setNewSubLoc] = useState('');
  const [newZoneFee, setNewZoneFee] = useState(5000);
  const [newEta, setNewEta] = useState(15);

  // Tambah e-wallet baru
  const [newWalletProvider, setNewWalletProvider] = useState('');
  const [newWalletNumber, setNewWalletNumber] = useState('');
  const [newWalletName, setNewWalletName] = useState('');

  // Tambah bank baru
  const [newBankName, setNewBankName] = useState('');
  const [newBankAcc, setNewBankAcc] = useState('');
  const [newBankHolder, setNewBankHolder] = useState('');

  const opPreview = checkStoreOperationalStatus(draft);

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedHours = `${draft.openTime.replace(':', '.')} – ${draft.closeTime.replace(
      ':',
      '.'
    )} WIB`;
    updateStoreSettings({
      ...draft,
      operatingHours: formattedHours,
    });
  };

  const addDeliveryArea = () => {
    if (!newAreaName.trim()) {
      notify('Nama kawasan tujuan delivery wajib diisi.', 'error');
      return;
    }
    const item: DeliveryDestinationArea = {
      id: `area-${Date.now()}`,
      areaName: newAreaName.trim(),
      subLocations: newSubLoc.trim() || 'Sekitar area tujuan',
      customFee: Number(newZoneFee) || 0,
      estimatedMinutes: Number(newEta) || 15,
      isActive: true,
    };
    setDraft((prev) => ({
      ...prev,
      deliveryAreas: [...prev.deliveryAreas, item],
    }));
    setNewAreaName('');
    setNewSubLoc('');
  };

  const addEWallet = () => {
    if (!newWalletProvider.trim() || !newWalletNumber.trim()) {
      notify('Nama E-Wallet dan nomor tujuan wajib diisi.', 'error');
      return;
    }
    const item: EWalletChannel = {
      id: `ew-${Date.now()}`,
      provider: newWalletProvider.trim(),
      accountNumber: newWalletNumber.trim(),
      accountName: newWalletName.trim() || draft.storeName,
      isActive: true,
    };
    setDraft((prev) => ({
      ...prev,
      paymentConfig: {
        ...prev.paymentConfig,
        eWallets: [...prev.paymentConfig.eWallets, item],
      },
    }));
    setNewWalletProvider('');
    setNewWalletNumber('');
    setNewWalletName('');
  };

  const addBank = () => {
    if (!newBankName.trim() || !newBankAcc.trim()) {
      notify('Nama Bank dan nomor rekening wajib diisi.', 'error');
      return;
    }
    const item: BankChannel = {
      id: `bank-${Date.now()}`,
      bankName: newBankName.trim(),
      accountNumber: newBankAcc.trim(),
      accountHolder: newBankHolder.trim() || draft.storeName,
      isActive: true,
    };
    setDraft((prev) => ({
      ...prev,
      paymentConfig: {
        ...prev.paymentConfig,
        banks: [...prev.paymentConfig.banks, item],
      },
    }));
    setNewBankName('');
    setNewBankAcc('');
    setNewBankHolder('');
  };

  // Hitung simulasi ongkir langsung
  const simulatedFee = (() => {
    if (
      draft.freeDeliveryEnabled &&
      draft.freeDeliveryMinOrder > 0 &&
      simSubtotal >= draft.freeDeliveryMinOrder
    ) {
      return 0;
    }
    if (draft.shippingFeeMode === 'flat') return draft.flatDeliveryFee;
    if (draft.shippingFeeMode === 'zona') {
      const z = draft.deliveryAreas.find((a) => a.areaName === simArea);
      return z ? z.customFee : draft.baseDeliveryFee;
    }
    return draft.baseDeliveryFee + Math.ceil(Math.max(0, simDistKm - 1)) * draft.feePerKm;
  })();

  return (
    <form onSubmit={handleSaveAll} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#78350F]">
            Kontrol Toko, Delivery &amp; Pembayaran · Mode Demo
          </p>
          <h1 className="text-2xl font-display font-bold text-[#2B170A]">
            Jam Operasional, Tujuan Delivery, Ongkir &amp; Pembayaran
          </h1>
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Semua Pengaturan</span>
        </button>
      </div>

      {/* 1. Jam Operasional & Tutup Toko Mandiri */}
      <section className="bg-white border border-[#E7DDD3] rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE7DE] pb-4">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#EA580C] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-display font-bold text-lg text-[#2B170A]">
                1. Jam Operasional &amp; Tutup Toko Mandiri
              </h2>
              <p className="text-xs text-[#78350F]">
                Atur jam buka-tutup harian atau tutup operasional sementara kapan saja.
              </p>
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
              opPreview.isOpen
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            Status Saat Ini: {opPreview.label}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-4 space-y-3">
            <label className="block text-xs font-semibold text-[#451A03]">
              Mode Status Operasional
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#FAF8F5] border border-[#EFE7DE] rounded-xl">
              {(
                [
                  ['buka', 'Buka'],
                  ['otomatis', 'Sesuai Jam'],
                  ['tutup', 'Tutup'],
                ] as [StoreOpenMode, string][]
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setDraft({ ...draft, openMode: val })}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors ${
                    draft.openMode === val
                      ? val === 'tutup'
                        ? 'bg-red-700 text-white'
                        : 'bg-[#451A03] text-[#FACC15]'
                      : 'text-[#78350F]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#78350F]">
              Jika memilih <strong>Tutup</strong>, pelanggan tidak dapat menyelesaikan checkout
              hingga toko dibuka kembali.
            </p>
          </div>

          <div className="md:col-span-4 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#451A03] mb-1.5">
                Jam Buka (WIB)
              </label>
              <input
                type="time"
                value={draft.openTime}
                onChange={(e) => setDraft({ ...draft, openTime: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#451A03] mb-1.5">
                Jam Tutup (WIB)
              </label>
              <input
                type="time"
                value={draft.closeTime}
                onChange={(e) => setDraft({ ...draft, closeTime: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
              />
            </div>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-[#451A03] mb-1.5">
              Pesan Keterangan Saat Tutup
            </label>
            <textarea
              rows={2}
              value={draft.closedMessage}
              onChange={(e) => setDraft({ ...draft, closedMessage: e.target.value })}
              placeholder="Contoh: Sedang tutup sementara / stok habis hari ini."
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
            />
          </div>
        </div>
      </section>

      {/* 2. Fitur Delivery ke Mana & Tarif Ongkir */}
      <section className="bg-white border border-[#E7DDD3] rounded-2xl p-6 space-y-6">
        <div className="flex items-start gap-3 border-b border-[#EFE7DE] pb-4">
          <Truck className="w-5 h-5 text-[#EA580C] mt-0.5 shrink-0" />
          <div>
            <h2 className="font-display font-bold text-lg text-[#2B170A]">
              2. Tujuan Delivery &amp; Pengaturan Ongkos Kirim (Ongkir)
            </h2>
            <p className="text-xs text-[#78350F]">
              Tentukan ke mana saja layanan delivery mengantar pesanan serta metode perhitungan
              ongkirnya.
            </p>
          </div>
        </div>

        {/* Mode Ongkir + Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#451A03] mb-2">
                Metode Perhitungan Ongkir
              </label>
              <div className="grid grid-cols-3 gap-2 p-1 bg-[#FAF8F5] border border-[#EFE7DE] rounded-xl">
                {(
                  [
                    ['per_km', 'Berdasarkan Jarak (km)'],
                    ['zona', 'Berdasarkan Wilayah Tujuan'],
                    ['flat', 'Tarif Flat Semua Area'],
                  ] as [ShippingFeeMode, string][]
                ).map(([modeKey, lbl]) => (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => setDraft({ ...draft, shippingFeeMode: modeKey })}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                      draft.shippingFeeMode === modeKey
                        ? 'bg-[#451A03] text-[#FACC15]'
                        : 'text-[#78350F]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#451A03] mb-1">
                  Ongkir Dasar (Rp)
                </label>
                <input
                  type="number"
                  step={500}
                  value={draft.baseDeliveryFee}
                  onChange={(e) =>
                    setDraft({ ...draft, baseDeliveryFee: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#451A03] mb-1">
                  Tambahan / km (Rp)
                </label>
                <input
                  type="number"
                  step={500}
                  value={draft.feePerKm}
                  onChange={(e) => setDraft({ ...draft, feePerKm: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#451A03] mb-1">
                  Tarif Flat (Rp)
                </label>
                <input
                  type="number"
                  step={500}
                  value={draft.flatDeliveryFee}
                  onChange={(e) =>
                    setDraft({ ...draft, flatDeliveryFee: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#451A03] mb-1">
                  Min. Gratis Ongkir
                </label>
                <input
                  type="number"
                  step={5000}
                  value={draft.freeDeliveryMinOrder}
                  onChange={(e) =>
                    setDraft({ ...draft, freeDeliveryMinOrder: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B170A]">
                <input
                  type="checkbox"
                  checked={draft.freeDeliveryEnabled}
                  onChange={(e) =>
                    setDraft({ ...draft, freeDeliveryEnabled: e.target.checked })
                  }
                  className="accent-[#EA580C]"
                />
                Aktifkan Gratis Ongkir di atas minimal belanja
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B170A]">
                <input
                  type="checkbox"
                  checked={draft.allowSelfPickup}
                  onChange={(e) =>
                    setDraft({ ...draft, allowSelfPickup: e.target.checked })
                  }
                  className="accent-[#EA580C]"
                />
                Izinkan Ambil Sendiri di Outlet (Rp 0)
              </label>
            </div>
          </div>

          {/* Simulator Ongkir */}
          <div className="lg:col-span-5 bg-[#FAF8F5] border border-[#EFE7DE] rounded-xl p-4 space-y-3">
            <p className="text-xs font-bold text-[#2B170A]">Simulasi Hitung Ongkir</p>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="block text-[11px] text-[#78350F] mb-1">Jarak (km)</label>
                <input
                  type="number"
                  step={0.5}
                  min={0.1}
                  value={simDistKm}
                  onChange={(e) => setSimDistKm(parseFloat(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E7DDD3] bg-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#78350F] mb-1">Subtotal (Rp)</label>
                <input
                  type="number"
                  step={2000}
                  value={simSubtotal}
                  onChange={(e) => setSimSubtotal(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E7DDD3] bg-white font-mono"
                />
              </div>
            </div>
            {draft.shippingFeeMode === 'zona' && (
              <div className="text-xs">
                <label className="block text-[11px] text-[#78350F] mb-1">Pilih Area</label>
                <select
                  value={simArea}
                  onChange={(e) => setSimArea(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E7DDD3] bg-white"
                >
                  {draft.deliveryAreas.map((a) => (
                    <option key={a.id} value={a.areaName}>
                      {a.areaName} ({formatRupiah(a.customFee)})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="pt-2 border-t border-[#E7DDD3] flex items-center justify-between text-sm">
              <span className="text-xs text-[#78350F]">Ongkir Terhitung:</span>
              <span className="font-display font-bold text-[#EA580C] tabular-nums">
                {simulatedFee === 0 ? 'Gratis Ongkir (Rp 0)' : formatRupiah(simulatedFee)}
              </span>
            </div>
          </div>
        </div>

        {/* Daftar Wilayah Tujuan Delivery */}
        <div className="border-t border-[#EFE7DE] pt-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-[#2B170A] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#EA580C]" />
              <span>Daftar Tujuan Delivery (Area yang Dilayani)</span>
            </h3>
          </div>

          <div className="overflow-x-auto border border-[#EFE7DE] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] text-[#78350F] border-b border-[#EFE7DE]">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Kawasan / Desa</th>
                  <th className="py-2.5 px-4 font-semibold">Titik Antar Spesifik</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Tarif Zona</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Estimasi</th>
                  <th className="py-2.5 px-4 font-semibold">Status</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DE]">
                {draft.deliveryAreas.map((area) => (
                  <tr key={area.id}>
                    <td className="py-2.5 px-4 font-semibold text-[#2B170A]">
                      {area.areaName}
                    </td>
                    <td className="py-2.5 px-4 text-[#5C3D28]">{area.subLocations}</td>
                    <td className="py-2.5 px-4 text-right">
                      <input
                        type="number"
                        step={500}
                        value={area.customFee}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            deliveryAreas: prev.deliveryAreas.map((a) =>
                              a.id === area.id
                                ? { ...a, customFee: Number(e.target.value) }
                                : a
                            ),
                          }))
                        }
                        className="w-24 px-2 py-1 text-right font-mono tabular-nums rounded border border-[#E7DDD3] bg-[#FAF8F5]"
                      />
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {area.estimatedMinutes} mnt
                    </td>
                    <td className="py-2.5 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            deliveryAreas: prev.deliveryAreas.map((a) =>
                              a.id === area.id ? { ...a, isActive: !a.isActive } : a
                            ),
                          }))
                        }
                        className={`px-2.5 py-1 rounded-md font-semibold border ${
                          area.isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                        }`}
                      >
                        {area.isActive ? 'Dilayani' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            deliveryAreas: prev.deliveryAreas.filter((a) => a.id !== area.id),
                          }))
                        }
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end bg-[#FAF8F5] p-3.5 rounded-xl border border-[#EFE7DE]">
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-[#451A03] mb-1">
                Kawasan / Desa Baru
              </label>
              <input
                type="text"
                value={newAreaName}
                onChange={(e) => setNewAreaName(e.target.value)}
                placeholder="Mis. Simpang Merawang"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#E7DDD3] bg-white"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-semibold text-[#451A03] mb-1">
                Keterangan Titik Antar
              </label>
              <input
                type="text"
                value={newSubLoc}
                onChange={(e) => setNewSubLoc(e.target.value)}
                placeholder="Kos, sekolah, kantor desa..."
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#E7DDD3] bg-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-[#451A03] mb-1">
                Ongkir Zona
              </label>
              <input
                type="number"
                step={500}
                value={newZoneFee}
                onChange={(e) => setNewZoneFee(Number(e.target.value))}
                className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-[#E7DDD3] bg-white"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="block text-[11px] font-semibold text-[#451A03] mb-1">
                Menit
              </label>
              <input
                type="number"
                value={newEta}
                onChange={(e) => setNewEta(Number(e.target.value))}
                className="w-full px-2 py-1.5 text-xs font-mono rounded-lg border border-[#E7DDD3] bg-white"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={addDeliveryArea}
                className="w-full py-1.5 px-3 rounded-lg bg-[#451A03] text-[#FACC15] text-xs font-semibold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Pengaturan Pembayaran E-Wallet, Bank, QRIS, COD */}
      <section className="bg-white border border-[#E7DDD3] rounded-2xl p-6 space-y-6">
        <div className="flex items-start gap-3 border-b border-[#EFE7DE] pb-4">
          <Banknote className="w-5 h-5 text-[#EA580C] mt-0.5 shrink-0" />
          <div>
            <h2 className="font-display font-bold text-lg text-[#2B170A]">
              3. Metode Pembayaran (E-Wallet, Transfer Bank, QRIS &amp; COD)
            </h2>
            <p className="text-xs text-[#78350F]">
              Kelola rekening bank dan akun E-Wallet yang ditampilkan kepada pelanggan saat
              checkout.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex items-center justify-between p-4 rounded-xl border border-[#EFE7DE] bg-[#FAF8F5]">
            <div>
              <p className="text-sm font-bold text-[#2B170A]">Bayar di Tempat (COD)</p>
              <p className="text-xs text-[#78350F]">
                Pelanggan membayar tunai langsung ke kurir saat tiba.
              </p>
            </div>
            <input
              type="checkbox"
              checked={draft.paymentConfig.codEnabled}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  paymentConfig: {
                    ...draft.paymentConfig,
                    codEnabled: e.target.checked,
                  },
                })
              }
              className="w-4 h-4 accent-[#EA580C]"
            />
          </label>

          <div className="p-4 rounded-xl border border-[#EFE7DE] bg-[#FAF8F5] space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-[#2B170A]">QRIS Statis / Dinamis</p>
              <input
                type="checkbox"
                checked={draft.paymentConfig.qrisEnabled}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    paymentConfig: {
                      ...draft.paymentConfig,
                      qrisEnabled: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-[#EA580C]"
              />
            </div>
            <input
              type="text"
              value={draft.paymentConfig.qrisLabel}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  paymentConfig: {
                    ...draft.paymentConfig,
                    qrisLabel: e.target.value,
                  },
                })
              }
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#E7DDD3] bg-white"
            />
          </div>
        </div>

        {/* E-Wallets & Banks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* E-Wallets */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-sm text-[#2B170A] flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#EA580C]" />
              <span>Akun E-Wallet (DANA, OVO, GoPay, ShopeePay)</span>
            </h3>
            <div className="space-y-2">
              {draft.paymentConfig.eWallets.map((ew) => (
                <div
                  key={ew.id}
                  className="p-3 rounded-xl border border-[#EFE7DE] bg-[#FAF8F5] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#2B170A]">{ew.provider}</p>
                    <p className="font-mono text-[#451A03]">{ew.accountNumber}</p>
                    <p className="text-[11px] text-[#78350F] truncate">{ew.accountName}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          paymentConfig: {
                            ...prev.paymentConfig,
                            eWallets: prev.paymentConfig.eWallets.map((w) =>
                              w.id === ew.id ? { ...w, isActive: !w.isActive } : w
                            ),
                          },
                        }))
                      }
                      className={`px-2.5 py-1 rounded-md font-semibold border ${
                        ew.isActive
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-white text-neutral-600 border-neutral-200'
                      }`}
                    >
                      {ew.isActive ? 'Aktif' : 'Nonaktif'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          paymentConfig: {
                            ...prev.paymentConfig,
                            eWallets: prev.paymentConfig.eWallets.filter((w) => w.id !== ew.id),
                          },
                        }))
                      }
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <input
                type="text"
                value={newWalletProvider}
                onChange={(e) => setNewWalletProvider(e.target.value)}
                placeholder="Nama E-Wallet"
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
              />
              <input
                type="text"
                value={newWalletNumber}
                onChange={(e) => setNewWalletNumber(e.target.value)}
                placeholder="No. HP / Akun"
                className="px-2.5 py-1.5 text-xs font-mono rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
              />
              <button
                type="button"
                onClick={addEWallet}
                className="py-1.5 px-3 rounded-lg bg-[#451A03] text-[#FACC15] text-xs font-semibold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            </div>
          </div>

          {/* Bank Accounts */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-sm text-[#2B170A] flex items-center gap-2">
              <Landmark className="w-4 h-4 text-[#EA580C]" />
              <span>Rekening Transfer Bank</span>
            </h3>
            <div className="space-y-2">
              {draft.paymentConfig.banks.map((bk) => (
                <div
                  key={bk.id}
                  className="p-3 rounded-xl border border-[#EFE7DE] bg-[#FAF8F5] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#2B170A]">{bk.bankName}</p>
                    <p className="font-mono text-[#451A03]">{bk.accountNumber}</p>
                    <p className="text-[11px] text-[#78350F] truncate">a.n. {bk.accountHolder}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          paymentConfig: {
                            ...prev.paymentConfig,
                            banks: prev.paymentConfig.banks.map((b) =>
                              b.id === bk.id ? { ...b, isActive: !b.isActive } : b
                            ),
                          },
                        }))
                      }
                      className={`px-2.5 py-1 rounded-md font-semibold border ${
                        bk.isActive
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-white text-neutral-600 border-neutral-200'
                      }`}
                    >
                      {bk.isActive ? 'Aktif' : 'Nonaktif'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          paymentConfig: {
                            ...prev.paymentConfig,
                            banks: prev.paymentConfig.banks.filter((b) => b.id !== bk.id),
                          },
                        }))
                      }
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-2 pt-1">
              <input
                type="text"
                value={newBankName}
                onChange={(e) => setNewBankName(e.target.value)}
                placeholder="Nama Bank"
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
              />
              <input
                type="text"
                value={newBankAcc}
                onChange={(e) => setNewBankAcc(e.target.value)}
                placeholder="No. Rekening"
                className="px-2.5 py-1.5 text-xs font-mono rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
              />
              <input
                type="text"
                value={newBankHolder}
                onChange={(e) => setNewBankHolder(e.target.value)}
                placeholder="Atas Nama"
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
              />
              <button
                type="button"
                onClick={addBank}
                className="py-1.5 px-3 rounded-lg bg-[#451A03] text-[#FACC15] text-xs font-semibold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </form>
  );
};
