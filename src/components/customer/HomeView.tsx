import React from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  MapPin,
  ShieldCheck,
  Truck,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { checkStoreOperationalStatus, formatRupiah } from '../../utils/geo';
import { ProductVisual } from '../common/ProductVisual';

export const HomeView: React.FC = () => {
  const {
    products,
    categories,
    storeSettings,
    setCustomerPage,
    setSelectedProduct,
    addToCart,
  } = useApp();

  const featuredProducts = products.filter((p) => p.isFeatured && p.isAvailable).slice(0, 3);
  const opStatus = checkStoreOperationalStatus(storeSettings);
  const activeDeliveryAreas = storeSettings.deliveryAreas.filter((a) => a.isActive);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-10">
        {!opStatus.isOpen && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 px-5 py-3.5 text-sm text-red-950 flex flex-wrap items-center justify-between gap-3">
            <div>
              <strong>{opStatus.label}:</strong> {opStatus.detail}
            </div>
            <span className="text-xs font-mono font-semibold text-red-800">
              Jadwal: {storeSettings.openTime} – {storeSettings.closeTime} WIB
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-[#E7DDD3] rounded-2xl p-7 md:p-10">
            <div>
              <p className="text-xs font-medium text-[#78350F]">
                UMKM Kuliner Balun Ijuk · {opStatus.label} · {storeSettings.openTime}–
                {storeSettings.closeTime} WIB
              </p>

              <h1
                className="font-display font-extrabold text-[#2B170A] mt-4 leading-[1.1] tracking-tight"
                style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
              >
                Cimol Renyah &amp; Takoyaki Hangat Diantar Tepat ke Lokasi Anda.
              </h1>

              <p className="text-base text-[#5C3D28] leading-relaxed mt-5 max-w-xl">
                Dipanggang dan digoreng segar setiap pesanan di sekitar Kampus UBB &amp; Balun Ijuk.
                Dilengkapi pengecekan jarak, ongkos kirim transparan, dan pembayaran QRIS, E-Wallet,
                Transfer Bank, maupun COD.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setCustomerPage('katalog')}
                  className="px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>Pesan Menu Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerPage('peta-gis')}
                  className="px-5 py-3 rounded-xl border border-[#D6C7B8] bg-[#FAF8F5] hover:border-[#EA580C] text-[#451A03] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Compass className="w-4 h-4 text-[#EA580C]" />
                  <span>Cek Jangkauan Peta GIS</span>
                </button>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#EFE7DE] flex flex-wrap items-center justify-between gap-4 text-xs text-[#78350F]">
              <span>
                Batas Wilayah Aktif:{' '}
                <strong className="text-[#2B170A]">
                  {storeSettings.boundaryType === 'radius'
                    ? `Radius ${storeSettings.deliveryRadiusKm} km`
                    : `Poligon Kustom (${storeSettings.deliveryPolygon.length} titik)`}
                </strong>
              </span>
              <span className="font-mono tabular-nums text-[#451A03]">
                {storeSettings.latitude.toFixed(4)}, {storeSettings.longitude.toFixed(4)}
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E7DDD3] relative min-h-[300px] lg:min-h-[460px] bg-[#451A03]">
            <img
              src="/src/assets/images/hero_cimol_takoyaki_1796451429047.jpg"
              alt="Cimol pedas dan takoyaki hangat khas UMKM Balun Ijuk"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2B170A]/90 via-[#2B170A]/45 to-transparent p-6 md:p-8 text-white">
              <p className="text-xs font-medium text-[#FACC15]">
                Menu Andalan Harian · Masak Dadakan
              </p>
              <p className="font-display font-bold text-lg md:text-xl mt-1">
                Cimol Bojot Chili Oil &amp; Takoyaki Gurita Klasik
              </p>
            </div>
          </div>
        </div>

        {/* 4-Column Info Strip below Hero */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="bg-white border border-[#E7DDD3] rounded-xl p-4 flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-[#78350F]">Lokasi Outlet UMKM</p>
              <p className="text-sm font-semibold text-[#2B170A] mt-0.5">
                {storeSettings.village}, {storeSettings.district}
              </p>
            </div>
          </div>
          <div className="bg-white border border-[#E7DDD3] rounded-xl p-4 flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-[#78350F]">Tarif Ongkir</p>
              <p className="text-sm font-semibold text-[#2B170A] mt-0.5 tabular-nums">
                {storeSettings.shippingFeeMode === 'flat'
                  ? `Flat ${formatRupiah(storeSettings.flatDeliveryFee)}`
                  : storeSettings.shippingFeeMode === 'zona'
                  ? 'Sesuai Zona Tujuan'
                  : `Mulai ${formatRupiah(storeSettings.baseDeliveryFee)}`}
              </p>
            </div>
          </div>
          <div className="bg-white border border-[#E7DDD3] rounded-xl p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-[#78350F]">Promo Gratis Ongkir</p>
              <p className="text-sm font-semibold text-[#2B170A] mt-0.5 tabular-nums">
                {storeSettings.freeDeliveryEnabled
                  ? `Min. ${formatRupiah(storeSettings.freeDeliveryMinOrder)}`
                  : 'Sesuai Tarif Jarak'}
              </p>
            </div>
          </div>
          <div className="bg-white border border-[#E7DDD3] rounded-xl p-4 flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-[#78350F]">Jam Operasional</p>
              <p className="text-sm font-semibold text-[#2B170A] mt-0.5">
                {storeSettings.openTime}–{storeSettings.closeTime} WIB · {opStatus.label}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Menu Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-medium text-[#78350F]">
              Pilihan Favorit Pelanggan · Data Contoh (DEMO)
            </p>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-[#2B170A] mt-1">
              Menu Cimol &amp; Takoyaki Terlaris
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCustomerPage('katalog')}
            className="text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Lihat Semua Menu ({products.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProducts.map((product) => {
            const cat =
              categories.find((c) => c.id === product.categoryId)?.name ?? 'Menu';
            return (
              <article
                key={product.id}
                className="bg-white border border-[#E7DDD3] rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  className="aspect-[4/3] w-full overflow-hidden bg-[#FAF8F5] text-left"
                >
                  <ProductVisual product={product} />
                </button>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#78350F]">
                      {cat} · {product.unitLabel}
                    </p>
                    <h3
                      onClick={() => setSelectedProduct(product)}
                      className="font-display font-bold text-lg text-[#2B170A] mt-1 cursor-pointer hover:text-[#EA580C] transition-colors"
                    >
                      {product.name}
                    </h3>
                    <p className="text-sm text-[#5C3D28] mt-2 line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#EFE7DE] flex items-center justify-between gap-3">
                    <span className="font-display font-bold text-base text-[#2B170A] tabular-nums">
                      {formatRupiah(product.price)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="px-3 py-1.5 rounded-lg border border-[#E7DDD3] text-xs font-semibold text-[#451A03] hover:bg-[#FAF8F5] whitespace-nowrap"
                      >
                        Detail
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(
                            product,
                            1,
                            product.spiceLevels[0] ?? 'Original',
                            product.toppings[0] ?? 'Standar'
                          )
                        }
                        className="px-3.5 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap transition-colors"
                      >
                        + Keranjang
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Delivery Destinations Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#78350F]">
                Jangkauan Pengantaran Kurir UMKM
              </p>
              <h2 className="text-2xl font-display font-bold text-[#2B170A] mt-1">
                Melayani Delivery ke Mana Saja?
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCustomerPage('peta-gis')}
              className="text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Cek Titik Saya di Peta GIS →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeDeliveryAreas.map((area) => (
              <div
                key={area.id}
                className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EFE7DE] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-sm text-[#2B170A]">
                      {area.areaName}
                    </h3>
                    <span className="text-xs font-mono font-semibold text-[#EA580C] tabular-nums">
                      ~{area.estimatedMinutes} mnt
                    </span>
                  </div>
                  <p className="text-xs text-[#5C3D28] mt-1.5 leading-relaxed">
                    {area.subLocations}
                  </p>
                </div>
                <p className="text-xs text-[#78350F] pt-2 border-t border-[#E7DDD3] tabular-nums">
                  {storeSettings.shippingFeeMode === 'zona'
                    ? `Ongkir Zona: ${formatRupiah(area.customFee)}`
                    : storeSettings.shippingFeeMode === 'flat'
                    ? `Ongkir Flat: ${formatRupiah(storeSettings.flatDeliveryFee)}`
                    : `Ongkir dihitung sesuai jarak km`}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* UMKM Story & GIS Integration Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#E7DDD3] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 min-h-[260px] bg-[#451A03]">
            <img
              src="/src/assets/images/story_umkm_kitchen_1796451430816.jpg"
              alt="Proses pembuatan takoyaki hangat di booth UMKM Balun Ijuk"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-7 md:p-10 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#78350F]">
              Tentang Usaha &amp; Teknologi Layanan
            </p>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-[#2B170A] mt-1.5">
              Mengapa Kami Menggunakan Sistem Informasi Geografis (GIS)?
            </h2>
            <p className="text-sm md:text-base text-[#5C3D28] leading-relaxed mt-4">
              Cimol dan takoyaki paling nikmat disantap saat masih hangat dan renyah. Dengan
              pemetaan lokasi berbasis OpenStreetMap &amp; Leaflet, sistem kami menghitung jarak
              riil antara dapur UMKM di Balun Ijuk dengan titik koordinat pelanggan sehingga
              kualitas makanan terjaga dan pengiriman tetap tepat waktu.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-[#EFE7DE]">
              <div className="flex items-start gap-3">
                <Utensils className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#2B170A]">
                    Kualitas Terjaga Saat Tiba
                  </p>
                  <p className="text-xs text-[#78350F] mt-0.5">
                    Pesanan di luar batas jangkauan ditolak otomatis agar makanan tidak dingin di
                    jalan.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#2B170A]">
                    Batas Wilayah Transparan
                  </p>
                  <p className="text-xs text-[#78350F] mt-0.5">
                    Pelanggan dapat memeriksa jarak &amp; ongkos kirim sebelum memesan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
