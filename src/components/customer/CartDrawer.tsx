import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/geo';
import { ProductVisual } from '../common/ProductVisual';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    cartSubtotal,
    storeSettings,
    setCustomerPage,
  } = useApp();

  if (!isCartOpen) return null;

  const remainingForFree = Math.max(0, storeSettings.freeDeliveryMinOrder - cartSubtotal);

  const goToCheckout = () => {
    setIsCartOpen(false);
    setCustomerPage('checkout');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2B170A]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja"
      onClick={() => setIsCartOpen(false)}
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl border-l border-[#E7DDD3] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EFE7DE] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display font-bold text-[#2B170A]">
              Keranjang Belanja
            </h2>
            <p className="text-xs text-[#78350F]">
              Simulasi keranjang lokal (DEMO)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Tutup keranjang"
            className="w-9 h-9 rounded-lg border border-[#E7DDD3] flex items-center justify-center text-[#451A03] hover:bg-[#FAF8F5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-[#FAF8F5] border border-[#E7DDD3] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#78350F]" />
              </div>
              <p className="font-display font-semibold text-[#2B170A]">
                Keranjang masih kosong
              </p>
              <p className="text-sm text-[#78350F] mt-1 max-w-xs">
                Pilih cimol renyah atau takoyaki hangat favorit Anda dari katalog menu.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  setCustomerPage('katalog');
                }}
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors"
              >
                Lihat Katalog Menu
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-xl bg-[#FEF9C3]/65 border border-[#FACC15]/60 px-4 py-3 text-xs text-[#451A03]">
                {remainingForFree === 0 ? (
                  <span>
                    Selamat! Pesanan Anda memenuhi syarat <strong>Gratis Ongkir</strong> area{' '}
                    {storeSettings.village}.
                  </span>
                ) : (
                  <span>
                    Tambah belanja{' '}
                    <strong className="tabular-nums">{formatRupiah(remainingForFree)}</strong> lagi
                    untuk gratis ongkir (minimal{' '}
                    <span className="tabular-nums">
                      {formatRupiah(storeSettings.freeDeliveryMinOrder)}
                    </span>
                    ).
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#EFE7DE]">
                {cart.map((item) => (
                  <div key={item.id} className="py-4 flex gap-3.5">
                    <div className="w-20 h-16 rounded-lg overflow-hidden border border-[#E7DDD3] shrink-0">
                      <ProductVisual product={item.product} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#2B170A] truncate">
                          {item.product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Hapus ${item.product.name}`}
                          className="text-[#78350F] hover:text-[#DC2626] p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#78350F] mt-0.5">
                        {item.selectedSpice} · {item.selectedTopping}
                      </p>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center border border-[#E7DDD3] rounded-lg bg-[#FAF8F5]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, -1)}
                            aria-label="Kurangi"
                            className="w-7 h-7 flex items-center justify-center text-[#451A03] hover:bg-[#EFE7DE]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, 1)}
                            aria-label="Tambah"
                            className="w-7 h-7 flex items-center justify-center text-[#451A03] hover:bg-[#EFE7DE]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-[#2B170A] tabular-nums">
                          {formatRupiah(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-[#EFE7DE] bg-[#FAF8F5] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#78350F]">Subtotal Produk</span>
              <span className="font-display font-bold text-lg text-[#2B170A] tabular-nums">
                {formatRupiah(cartSubtotal)}
              </span>
            </div>
            <p className="text-xs text-[#78350F]">
              Ongkos kirim &amp; kelayakan wilayah dihitung otomatis berdasarkan koordinat GPS saat
              checkout.
            </p>
            <button
              type="button"
              onClick={goToCheckout}
              className="w-full py-3 px-5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Lanjut ke Checkout &amp; Cek GIS</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
