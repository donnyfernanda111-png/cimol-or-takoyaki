import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomerPage } from '../../types';
import { AuthView } from './AuthView';
import { CartDrawer } from './CartDrawer';
import { CatalogView } from './CatalogView';
import { CheckoutView } from './CheckoutView';
import { CustomerGisView } from './CustomerGisView';
import { HomeView } from './HomeView';
import { OrderHistoryView } from './OrderHistoryView';
import { ProductDetailModal } from './ProductDetailModal';

const CUSTOMER_LINKS: { id: CustomerPage; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'katalog', label: 'Katalog' },
  { id: 'peta-gis', label: 'Peta GIS' },
  { id: 'riwayat', label: 'Riwayat' },
  { id: 'akun', label: 'Akun' },
];

export const CustomerLayout: React.FC = () => {
  const {
    customerPage,
    setCustomerPage,
    cartTotalCount,
    setIsCartOpen,
    storeSettings,
    setMode,
    setAdminPage,
  } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const renderPage = () => {
    switch (customerPage) {
      case 'beranda':
        return <HomeView />;
      case 'katalog':
        return <CatalogView />;
      case 'peta-gis':
        return <CustomerGisView />;
      case 'checkout':
        return <CheckoutView />;
      case 'riwayat':
        return <OrderHistoryView />;
      case 'akun':
        return <AuthView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      {/* Slim Demo Disclaimer Bar */}
      <div className="bg-[#451A03] text-[#FAF8F5] text-xs px-4 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="truncate">
            <strong className="text-[#FACC15]">DATA CONTOH (DEMO):</strong> Tampilan frontend
            aktif · Backend PHP &amp; MySQL belum terhubung.
          </p>
          <button
            type="button"
            onClick={() => {
              setMode('admin');
              setAdminPage('dashboard');
            }}
            className="text-[#FACC15] hover:underline font-semibold whitespace-nowrap shrink-0"
          >
            Buka Panel Admin →
          </button>
        </div>
      </div>

      {/* Main Top Navigation (3-zone contract) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E7DDD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setCustomerPage('beranda')}
            className="font-display font-extrabold text-lg tracking-tight text-[#2B170A] whitespace-nowrap shrink-0 text-left"
          >
            CIMOL OR TAKOYAKI
          </button>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C3D28]">
            {CUSTOMER_LINKS.map((link) => {
              const active = customerPage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => setCustomerPage(link.id)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-[#EA580C] border-[#EA580C] font-semibold'
                      : 'border-transparent hover:text-[#2B170A]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">Keranjang ({cartTotalCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle navigasi"
              className="md:hidden p-2 rounded-xl border border-[#E7DDD3] text-[#451A03]"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Menu */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#EFE7DE] bg-white px-4 py-3 space-y-1">
            {CUSTOMER_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  setCustomerPage(link.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  customerPage === link.id
                    ? 'bg-[#FAF8F5] text-[#EA580C] font-semibold'
                    : 'text-[#451A03]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{renderPage()}</main>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-[#E7DDD3] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <p className="font-display font-extrabold text-base text-[#2B170A]">
              CIMOL OR TAKOYAKI
            </p>
            <p className="text-xs text-[#5C3D28] mt-2 leading-relaxed">
              {storeSettings.address}, {storeSettings.village}, Kec. {storeSettings.district},{' '}
              {storeSettings.regency}, {storeSettings.province}.
            </p>
          </div>
          <div className="space-y-2 text-xs text-[#5C3D28]">
            <p className="font-semibold text-[#2B170A]">Navigasi Pelanggan</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {CUSTOMER_LINKS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setCustomerPage(l.id)}
                  className="hover:text-[#EA580C]"
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          <div className="text-xs text-[#78350F] space-y-1.5">
            <p className="font-semibold text-[#2B170A]">Informasi Layanan &amp; Demo</p>
            <p>Jam Buka: {storeSettings.operatingHours}</p>
            <p>
              Seluruh data transaksi &amp; pengguna saat ini berlabel DEMO dan belum terhubung ke
              database MySQL/PHP.
            </p>
          </div>
        </div>
      </footer>

      <CartDrawer />
      <ProductDetailModal />
    </div>
  );
};
