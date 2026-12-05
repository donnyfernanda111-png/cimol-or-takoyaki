import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Clock,
  Crosshair,
  Landmark,
  MapPin,
  Navigation,
  ShoppingBag,
  Smartphone,
  Store,
  Truck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BALUN_IJUK_PRESETS } from '../../data/demoData';
import { DeliveryType, Order, PaymentMethod } from '../../types';
import {
  checkDeliveryCoverage,
  checkStoreOperationalStatus,
  formatCoord,
  formatRupiah,
} from '../../utils/geo';
import { LeafletMap } from '../maps/LeafletMap';

export const CheckoutView: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    storeSettings,
    session,
    submitOrderDemo,
    setCustomerPage,
    notify,
  } = useApp();

  const [customerName, setCustomerName] = useState(
    session?.name.replace(' (Akun Demo)', '') || 'Rizky Pratama'
  );
  const [customerPhone, setCustomerPhone] = useState(session?.phone || '0852-6810-1122');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('kurir');
  const [address, setAddress] = useState(
    session?.defaultAddress || 'Kos Gang Cendana, Dekat Gerbang UBB, Balun Ijuk'
  );
  const [areaName, setAreaName] = useState(session?.defaultArea || 'Kawasan Kampus UBB');
  const [lat, setLat] = useState<number>(session?.latitude ?? -2.0658);
  const [lng, setLng] = useState<number>(session?.longitude ?? 106.0792);

  const activeWallets = storeSettings.paymentConfig.eWallets.filter((w) => w.isActive);
  const activeBanks = storeSettings.paymentConfig.banks.filter((b) => b.isActive);

  const availableMethods = useMemo(() => {
    const list: PaymentMethod[] = [];
    if (storeSettings.paymentConfig.qrisEnabled) list.push('QRIS');
    if (activeWallets.length > 0) list.push('E-Wallet');
    if (activeBanks.length > 0) list.push('Transfer Bank');
    if (storeSettings.paymentConfig.codEnabled) list.push('COD');
    return list;
  }, [storeSettings.paymentConfig, activeWallets.length, activeBanks.length]);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    availableMethods[0] ?? 'COD'
  );
  const [selectedWalletId, setSelectedWalletId] = useState<string>(
    activeWallets[0]?.id ?? ''
  );
  const [selectedBankId, setSelectedBankId] = useState<string>(activeBanks[0]?.id ?? '');
  const [notes, setNotes] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const opStatus = checkStoreOperationalStatus(storeSettings);
  const coverage = checkDeliveryCoverage(
    lat,
    lng,
    storeSettings,
    cartSubtotal,
    areaName,
    deliveryType
  );
  const grandTotal = cartSubtotal + (coverage.isWithinZone ? coverage.deliveryFee : 0);

  const selectedWallet =
    activeWallets.find((w) => w.id === selectedWalletId) ?? activeWallets[0];
  const selectedBank = activeBanks.find((b) => b.id === selectedBankId) ?? activeBanks[0];

  const getPaymentChannelDetail = () => {
    if (paymentMethod === 'QRIS') return storeSettings.paymentConfig.qrisLabel;
    if (paymentMethod === 'E-Wallet' && selectedWallet) {
      return `${selectedWallet.provider} · ${selectedWallet.accountNumber} (${selectedWallet.accountName})`;
    }
    if (paymentMethod === 'Transfer Bank' && selectedBank) {
      return `${selectedBank.bankName} · ${selectedBank.accountNumber} (a.n. ${selectedBank.accountHolder})`;
    }
    return 'Bayar di Tempat (COD)';
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      notify('Browser tidak mendukung GPS. Silakan klik titik di peta.', 'error');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(6)));
        setLng(Number(pos.coords.longitude.toFixed(6)));
        setAreaName('Titik GPS Perangkat');
        setIsLocating(false);
        notify('Koordinat GPS perangkat berhasil diambil.', 'success');
      },
      () => {
        setIsLocating(false);
        notify(
          'Izin GPS ditolak atau tidak tersedia. Pilih titik preset Balun Ijuk atau klik peta.',
          'info'
        );
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = submitOrderDemo({
      customerName,
      customerPhone,
      address,
      areaName,
      latitude: lat,
      longitude: lng,
      deliveryType,
      paymentMethod,
      paymentChannelDetail: getPaymentChannelDetail(),
      notes,
    });
    if (!res.ok) {
      setErrorMsg(res.message);
      notify(res.message, 'error');
      return;
    }
    if (res.order) {
      setConfirmedOrder(res.order);
      notify(res.message, 'success');
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-7 md:p-9 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6 text-emerald-700" />
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md inline-block">
                SIMULASI DEMO — Belum tersimpan ke database MySQL/PHP
              </p>
              <h1 className="text-2xl font-display font-bold text-[#2B170A] mt-2">
                Pesanan #{confirmedOrder.id} Tercatat (Demo)
              </h1>
              <p className="text-sm text-[#5C3D28] mt-1">
                {confirmedOrder.deliveryType === 'ambil_outlet'
                  ? 'Mode Ambil Sendiri di Outlet Balun Ijuk.'
                  : `Lokasi berada di dalam jangkauan layanan (${confirmedOrder.distanceKm} km dari outlet).`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FAF8F5] border border-[#EFE7DE] text-sm">
            <div>
              <p className="text-xs text-[#78350F]">Pemesan &amp; Tujuan Delivery</p>
              <p className="font-semibold text-[#2B170A] mt-0.5">
                {confirmedOrder.customerName}
              </p>
              <p className="text-xs text-[#5C3D28] mt-0.5">{confirmedOrder.address}</p>
            </div>
            <div>
              <p className="text-xs text-[#78350F]">Pembayaran &amp; Total</p>
              <p className="text-xs font-semibold text-[#2B170A] mt-0.5">
                {confirmedOrder.paymentMethod} — {confirmedOrder.paymentChannelDetail}
              </p>
              <p className="text-xs text-[#5C3D28] mt-1">
                Ongkir: {formatRupiah(confirmedOrder.deliveryFee)} · Total:{' '}
                <strong className="tabular-nums text-[#EA580C]">
                  {formatRupiah(confirmedOrder.total)}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setCustomerPage('riwayat')}
              className="px-5 py-2.5 rounded-xl bg-[#451A03] text-[#FACC15] text-sm font-semibold hover:bg-[#2B170A] transition-colors"
            >
              Lihat Riwayat Pesanan
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                setCustomerPage('katalog');
              }}
              className="px-5 py-2.5 rounded-xl border border-[#E7DDD3] text-[#451A03] text-sm font-semibold hover:bg-[#FAF8F5]"
            >
              Kembali ke Katalog
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 text-center">
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-10">
          <ShoppingBag className="w-10 h-10 text-[#EA580C] mx-auto mb-3" />
          <h1 className="text-xl font-display font-bold text-[#2B170A]">
            Keranjang Belanja Kosong
          </h1>
          <p className="text-sm text-[#78350F] mt-1">
            Tambahkan cimol atau takoyaki terlebih dahulu sebelum melakukan checkout GIS.
          </p>
          <button
            type="button"
            onClick={() => setCustomerPage('katalog')}
            className="mt-5 px-5 py-2.5 rounded-xl bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C]"
          >
            Buka Katalog Menu
          </button>
        </div>
      </div>
    );
  }

  const canSubmit = opStatus.isOpen && coverage.isWithinZone;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="text-xs font-medium text-[#78350F]">
          Checkout, Ongkir &amp; Validasi GIS · Mode Simulasi DEMO
        </p>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-[#2B170A] mt-1">
          Selesaikan Pesanan &amp; Pembayaran
        </h1>
      </div>

      {!opStatus.isOpen && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3">
          <Clock className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <div className="text-xs text-red-950 leading-relaxed">
            <p className="font-bold">Outlet Sedang {opStatus.label}</p>
            <p className="mt-0.5">
              {opStatus.detail} Checkout sementara dinonaktifkan sampai toko dibuka kembali
              oleh Admin.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Form */}
        <div className="lg:col-span-6 space-y-6">
          {/* 1. Data Penerima & Jenis Pengiriman */}
          <div className="bg-white border border-[#E7DDD3] rounded-2xl p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#2B170A]">
              1. Data Penerima &amp; Opsi Delivery
            </h2>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeliveryType('kurir')}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  deliveryType === 'kurir'
                    ? 'bg-[#451A03] text-white border-[#451A03]'
                    : 'bg-[#FAF8F5] text-[#451A03] border-[#E7DDD3]'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Truck className="w-4 h-4 text-[#FACC15]" />
                  <span>Diantar Kurir UMKM</span>
                </div>
                <p
                  className={`text-[11px] mt-1 ${
                    deliveryType === 'kurir' ? 'text-[#EADDD0]' : 'text-[#78350F]'
                  }`}
                >
                  Pengantaran ke alamat &amp; GPS
                </p>
              </button>

              {storeSettings.allowSelfPickup && (
                <button
                  type="button"
                  onClick={() => setDeliveryType('ambil_outlet')}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    deliveryType === 'ambil_outlet'
                      ? 'bg-[#451A03] text-white border-[#451A03]'
                      : 'bg-[#FAF8F5] text-[#451A03] border-[#E7DDD3]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <Store className="w-4 h-4 text-[#FACC15]" />
                    <span>Ambil di Outlet</span>
                  </div>
                  <p
                    className={`text-[11px] mt-1 ${
                      deliveryType === 'ambil_outlet' ? 'text-[#EADDD0]' : 'text-[#78350F]'
                    }`}
                  >
                    Gratis ongkir · Ambil langsung
                  </p>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-1.5">
                  Nomor WhatsApp / HP
                </label>
                <input
                  type="text"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
            </div>

            {deliveryType === 'kurir' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#451A03] mb-1.5">
                    Pilih Wilayah Tujuan Delivery
                  </label>
                  <select
                    value={areaName}
                    onChange={(e) => setAreaName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                  >
                    {storeSettings.deliveryAreas
                      .filter((a) => a.isActive)
                      .map((a) => (
                        <option key={a.id} value={a.areaName}>
                          {a.areaName} — {a.subLocations}
                        </option>
                      ))}
                    <option value="Titik Pilihan Peta">Area Lain (Sesuai Pin Peta)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#451A03] mb-1.5">
                    Alamat Lengkap / Patokan (Kos, Gang, RT/RW)
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                  />
                </div>
              </>
            )}
          </div>

          {/* 2. Koordinat GPS Pengiriman */}
          {deliveryType === 'kurir' && (
            <div className="bg-white border border-[#E7DDD3] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display font-bold text-lg text-[#2B170A]">
                  2. Koordinat GPS Pengiriman
                </h2>
                <button
                  type="button"
                  onClick={handleUseGPS}
                  disabled={isLocating}
                  className="px-3.5 py-2 rounded-lg bg-[#451A03] text-[#FACC15] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#2B170A] transition-colors"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>{isLocating ? 'Mencari GPS...' : 'Gunakan GPS Saya'}</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {BALUN_IJUK_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setLat(preset.lat);
                      setLng(preset.lng);
                      setAreaName(preset.areaName);
                      setAddress(`${preset.name} (${preset.note})`);
                      setErrorMsg(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      Math.abs(lat - preset.lat) < 0.0005 &&
                      Math.abs(lng - preset.lng) < 0.0005
                        ? 'bg-[#EA580C] text-white border-[#EA580C]'
                        : 'bg-[#FAF8F5] text-[#451A03] border-[#E7DDD3] hover:border-[#EA580C]'
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-[#451A03] mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={lat}
                    onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#451A03] mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={lng}
                    onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 3. Metode Pembayaran (QRIS, E-Wallet, Bank, COD) */}
          <div className="bg-white border border-[#E7DDD3] rounded-2xl p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#2B170A]">
              3. Metode Pembayaran
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {availableMethods.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                    paymentMethod === m
                      ? 'bg-[#451A03] text-[#FACC15] border-[#451A03]'
                      : 'bg-[#FAF8F5] text-[#451A03] border-[#E7DDD3] hover:border-[#EA580C]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {paymentMethod === 'E-Wallet' && activeWallets.length > 0 && (
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EFE7DE] space-y-3">
                <p className="text-xs font-bold text-[#2B170A] flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#EA580C]" />
                  <span>Pilih Dompet Digital (E-Wallet)</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeWallets.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setSelectedWalletId(w.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        selectedWallet?.id === w.id
                          ? 'bg-[#EA580C] text-white border-[#EA580C]'
                          : 'bg-white text-[#451A03] border-[#E7DDD3]'
                      }`}
                    >
                      {w.provider}
                    </button>
                  ))}
                </div>
                {selectedWallet && (
                  <div className="text-xs text-[#5C3D28] bg-white border border-[#E7DDD3] rounded-lg p-3 space-y-0.5">
                    <p>
                      Nomor {selectedWallet.provider}:{' '}
                      <strong className="font-mono text-[#2B170A]">
                        {selectedWallet.accountNumber}
                      </strong>
                    </p>
                    <p>Atas Nama: {selectedWallet.accountName}</p>
                  </div>
                )}
              </div>
            )}

            {paymentMethod === 'Transfer Bank' && activeBanks.length > 0 && (
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EFE7DE] space-y-3">
                <p className="text-xs font-bold text-[#2B170A] flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-[#EA580C]" />
                  <span>Pilih Rekening Bank Tujuan</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeBanks.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBankId(b.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        selectedBank?.id === b.id
                          ? 'bg-[#EA580C] text-white border-[#EA580C]'
                          : 'bg-white text-[#451A03] border-[#E7DDD3]'
                      }`}
                    >
                      {b.bankName}
                    </button>
                  ))}
                </div>
                {selectedBank && (
                  <div className="text-xs text-[#5C3D28] bg-white border border-[#E7DDD3] rounded-lg p-3 space-y-0.5">
                    <p>
                      No. Rekening {selectedBank.bankName}:{' '}
                      <strong className="font-mono text-[#2B170A]">
                        {selectedBank.accountNumber}
                      </strong>
                    </p>
                    <p>Atas Nama: {selectedBank.accountHolder}</p>
                  </div>
                )}
              </div>
            )}

            {paymentMethod === 'QRIS' && (
              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EFE7DE] text-xs text-[#5C3D28]">
                <strong className="text-[#2B170A]">QRIS:</strong>{' '}
                {storeSettings.paymentConfig.qrisLabel}. Scan kode QR yang ditampilkan kurir atau
                di kasir outlet (Simulasi Demo).
              </div>
            )}

            {paymentMethod === 'COD' && (
              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EFE7DE] text-xs text-[#5C3D28] flex items-center gap-2">
                <Banknote className="w-4 h-4 text-[#EA580C] shrink-0" />
                <span>Siapkan uang pas saat kurir tiba di lokasi Anda.</span>
              </div>
            )}

            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan untuk kurir atau dapur (opsional)"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
            />
          </div>
        </div>

        {/* Right: Map & Summary */}
        <div className="lg:col-span-6 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white border border-[#E7DDD3] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-base text-[#2B170A] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#EA580C]" />
                  <span>Peta Validasi Wilayah Pengiriman</span>
                </h2>
                <p className="text-xs text-[#78350F]">
                  {deliveryType === 'ambil_outlet'
                    ? 'Anda memilih Ambil di Outlet Balun Ijuk.'
                    : 'Klik peta untuk memindahkan pin titik antar Anda.'}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-[#451A03] bg-[#FAF8F5] px-2.5 py-1 rounded-lg border border-[#E7DDD3]">
                Jarak: {coverage.distanceKm} km
              </span>
            </div>

            <LeafletMap
              storeSettings={storeSettings}
              customerPoint={deliveryType === 'kurir' ? { lat, lng } : null}
              customerLabel="Lokasi Anda"
              onMapClick={(clickedLat, clickedLng) => {
                if (deliveryType === 'kurir') {
                  setLat(clickedLat);
                  setLng(clickedLng);
                  setAreaName('Titik Pilihan Peta');
                  setErrorMsg(null);
                }
              }}
              heightClass="h-[300px]"
              zoom={13}
            />

            {coverage.isWithinZone ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed text-emerald-950">
                  <p className="font-bold">
                    {deliveryType === 'ambil_outlet'
                      ? 'Siap Diambil di Outlet'
                      : 'Lokasi Terjangkau Layanan Pengiriman'}
                  </p>
                  <p className="mt-0.5">{coverage.reason}</p>
                  <p className="mt-1 font-medium">
                    Estimasi siap/tiba: ~{coverage.estimatedMinutes} menit.
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed text-red-950">
                  <p className="font-bold">
                    Checkout Ditolak — Lokasi di Luar Wilayah Layanan
                  </p>
                  <p className="mt-0.5">{coverage.reason}</p>
                  <p className="mt-1 font-medium">
                    Pilih titik di dalam batas wilayah atau gunakan opsi Ambil di Outlet.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E7DDD3] rounded-2xl p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#2B170A]">
              Ringkasan Pesanan ({cart.length} item)
            </h2>
            <div className="divide-y divide-[#EFE7DE] max-h-44 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="py-2.5 flex justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-[#2B170A]">
                      {item.quantity}x {item.product.name}
                    </p>
                    <p className="text-xs text-[#78350F]">
                      {item.selectedSpice} · {item.selectedTopping}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums text-[#2B170A]">
                    {formatRupiah(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#EFE7DE] pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#5C3D28]">
                <span>Subtotal Produk</span>
                <span className="tabular-nums font-medium">{formatRupiah(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between items-start text-[#5C3D28]">
                <div>
                  <span>Ongkos Kirim</span>
                  <p className="text-[11px] text-[#78350F]">{coverage.feeExplanation}</p>
                </div>
                <span className="tabular-nums font-medium">
                  {!coverage.isWithinZone
                    ? 'Tidak tersedia'
                    : coverage.deliveryFee === 0
                    ? 'Gratis Ongkir'
                    : formatRupiah(coverage.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-display font-bold text-[#2B170A] pt-2 border-t border-[#EFE7DE]">
                <span>Total Bayar</span>
                <span className="tabular-nums text-[#EA580C]">
                  {formatRupiah(grandTotal)}
                </span>
              </div>
            </div>

            {errorMsg && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full py-3.5 px-5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:bg-neutral-300 disabled:text-neutral-600 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>
                {!opStatus.isOpen
                  ? 'Toko Sedang Tutup Operasional'
                  : coverage.isWithinZone
                  ? `Buat Pesanan (${paymentMethod} · Demo)`
                  : 'Tidak Dapat Checkout (Di Luar Wilayah)'}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
