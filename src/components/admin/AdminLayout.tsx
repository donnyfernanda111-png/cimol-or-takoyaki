import React, { useState } from 'react';
import {
  BarChart3,
  Clock,
  Compass,
  FolderKanban,
  LayoutDashboard,
  Map,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Store,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminPage } from '../../types';
import { AdminCategories } from './AdminCategories';
import { AdminCustomerMap } from './AdminCustomerMap';
import { AdminCustomers } from './AdminCustomers';
import { AdminDashboard } from './AdminDashboard';
import { AdminGeoAnalysis } from './AdminGeoAnalysis';
import { AdminOpsPayments } from './AdminOpsPayments';
import { AdminOrders } from './AdminOrders';
import { AdminProducts } from './AdminProducts';
import { AdminSalesReport } from './AdminSalesReport';
import { AdminStoreSettings } from './AdminStoreSettings';

const ADMIN_NAV: { id: AdminPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'produk', label: 'Kelola Produk', icon: Package },
  { id: 'kategori', label: 'Kelola Kategori', icon: FolderKanban },
  { id: 'pesanan', label: 'Kelola Pesanan', icon: ShoppingBag },
  { id: 'pelanggan', label: 'Kelola Pelanggan', icon: Users },
  { id: 'peta-pelanggan', label: 'Peta Pelanggan', icon: Map },
  { id: 'pengaturan-lokasi', label: 'Lokasi & Wilayah', icon: Settings },
  { id: 'operasional-pembayaran', label: 'Jam, Delivery & Bayar', icon: Clock },
  { id: 'laporan', label: 'Laporan Penjualan', icon: BarChart3 },
  { id: 'analisis-geospatial', label: 'Analisis Geospatial', icon: Compass },
];

export const AdminLayout: React.FC = () => {
  const { adminPage, setAdminPage, setMode, setCustomerPage } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentLabel =
    ADMIN_NAV.find((n) => n.id === adminPage)?.label ?? 'Dashboard';

  const renderPage = () => {
    switch (adminPage) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'produk':
        return <AdminProducts />;
      case 'kategori':
        return <AdminCategories />;
      case 'pesanan':
        return <AdminOrders />;
      case 'pelanggan':
        return <AdminCustomers />;
      case 'peta-pelanggan':
        return <AdminCustomerMap />;
      case 'pengaturan-lokasi':
        return <AdminStoreSettings />;
      case 'operasional-pembayaran':
        return <AdminOpsPayments />;
      case 'laporan':
        return <AdminSalesReport />;
      case 'analisis-geospatial':
        return <AdminGeoAnalysis />;
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#2B170A] text-[#FAF8F5]">
      <div className="px-5 py-5 border-b border-white/10">
        <p className="text-[11px] font-medium text-[#FACC15]">Panel Pengelola UMKM</p>
        <p className="font-display font-bold text-base tracking-tight mt-0.5">
          CIMOL OR TAKOYAKI
        </p>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = adminPage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setAdminPage(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#EA580C] text-white'
                  : 'text-[#EADDD0] hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2.5">
        <div className="rounded-xl bg-white/5 border border-white/10 p-3 text-[11px] text-[#EADDD0] leading-relaxed">
          <strong className="text-[#FACC15]">Mode Demo:</strong> Perubahan tersimpan di
          memori browser. Hubungkan PHP API &amp; MySQL untuk persistensi penuh.
        </div>
        <button
          type="button"
          onClick={() => {
            setMode('customer');
            setCustomerPage('beranda');
          }}
          className="w-full py-2.5 px-3 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-[#2B170A] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <Store className="w-4 h-4" />
          <span>Lihat Toko Pelanggan</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF8F5]">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[#2B170A]/60"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="w-68 h-full" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-full">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu admin"
                className="absolute top-4 right-3 z-10 p-1.5 rounded-lg bg-white/10 text-white"
              >
                <X className="w-4 h-4" />
              </button>
              {SidebarContent}
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E7DDD3] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu admin"
              className="lg:hidden p-2 rounded-lg border border-[#E7DDD3] text-[#451A03]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs text-[#78350F] truncate">
              <span>Admin</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[#2B170A]">{currentLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-block text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-3 py-1 rounded-lg">
              DATA DEMO (PHP/MySQL Belum Terhubung)
            </span>
            <button
              type="button"
              onClick={() => {
                setMode('customer');
                setCustomerPage('beranda');
              }}
              className="px-3.5 py-2 rounded-lg border border-[#E7DDD3] text-xs font-semibold text-[#451A03] hover:bg-[#FAF8F5] whitespace-nowrap"
            >
              Tampilan Pelanggan
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};
