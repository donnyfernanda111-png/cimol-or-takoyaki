import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/geo';
import { ProductVisual } from '../common/ProductVisual';

export const ProductDetailModal: React.FC = () => {
  const { selectedProduct, setSelectedProduct, categories, addToCart, setIsCartOpen } =
    useApp();

  const [quantity, setQuantity] = useState(1);
  const [spice, setSpice] = useState('');
  const [topping, setTopping] = useState('');
  const [notes, setNotes] = useState('');

  if (!selectedProduct) return null;

  const categoryName =
    categories.find((c) => c.id === selectedProduct.categoryId)?.name ?? 'Menu';

  const activeSpice =
    spice && selectedProduct.spiceLevels.includes(spice)
      ? spice
      : selectedProduct.spiceLevels[0] ?? 'Original';

  const activeTopping =
    topping && selectedProduct.toppings.includes(topping)
      ? topping
      : selectedProduct.toppings[0] ?? 'Standar';

  const handleAdd = () => {
    addToCart(selectedProduct, quantity, activeSpice, activeTopping, notes.trim());
    setSelectedProduct(null);
    setQuantity(1);
    setNotes('');
    setIsCartOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B170A]/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${selectedProduct.name}`}
      onClick={() => setSelectedProduct(null)}
    >
      <div
        className="bg-white border border-[#E7DDD3] rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:col-span-6 bg-[#FAF8F5] relative min-h-[260px] md:min-h-[420px]">
          <ProductVisual product={selectedProduct} />
          <button
            type="button"
            onClick={() => setSelectedProduct(null)}
            aria-label="Tutup detail produk"
            className="md:hidden absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 border border-[#E7DDD3] flex items-center justify-center text-[#451A03]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="md:col-span-6 p-6 md:p-7 flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#78350F]">
                  {categoryName} · {selectedProduct.unitLabel} · Terjual{' '}
                  <span className="tabular-nums">{selectedProduct.soldCount}</span>
                </p>
                <h2 className="text-2xl font-display font-bold text-[#2B170A] mt-1.5 leading-tight">
                  {selectedProduct.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Tutup detail produk"
                className="hidden md:flex w-9 h-9 rounded-lg border border-[#E7DDD3] items-center justify-center text-[#78350F] hover:bg-[#FAF8F5] transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xl font-display font-bold text-[#EA580C] mt-3 tabular-nums">
              {formatRupiah(selectedProduct.price)}
            </p>

            <p className="text-sm text-[#5C3D28] leading-relaxed mt-3">
              {selectedProduct.description}
            </p>

            <div className="border-t border-[#EFE7DE] my-5" />

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-2">
                  Tingkat Pedas / Rasa
                </label>
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.spiceLevels.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSpice(lvl)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                        activeSpice === lvl
                          ? 'bg-[#451A03] text-[#FACC15] border-[#451A03]'
                          : 'bg-[#FAF8F5] text-[#451A03] border-[#E7DDD3] hover:border-[#EA580C]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-2">
                  Pilihan Topping
                </label>
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.toppings.map((top) => (
                    <button
                      key={top}
                      type="button"
                      onClick={() => setTopping(top)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                        activeTopping === top
                          ? 'bg-[#EA580C] text-white border-[#EA580C]'
                          : 'bg-[#FAF8F5] text-[#451A03] border-[#E7DDD3] hover:border-[#EA580C]'
                      }`}
                    >
                      {top}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="product-notes"
                  className="block text-xs font-semibold text-[#451A03] mb-1.5"
                >
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  id="product-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Misal: saus dipisah atau goreng agak garing"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E7DDD3] bg-[#FAF8F5] text-[#2B170A] focus:outline-none focus:border-[#EA580C]"
                />
              </div>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-[#EFE7DE] flex items-center justify-between gap-4">
            <div className="flex items-center border border-[#E7DDD3] rounded-lg bg-[#FAF8F5]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Kurangi jumlah"
                className="w-10 h-10 flex items-center justify-center text-[#451A03] hover:bg-[#EFE7DE] rounded-l-lg transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold tabular-nums text-[#2B170A]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(selectedProduct.stock, q + 1))}
                aria-label="Tambah jumlah"
                className="w-10 h-10 flex items-center justify-center text-[#451A03] hover:bg-[#EFE7DE] rounded-r-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!selectedProduct.isAvailable || selectedProduct.stock === 0}
              onClick={handleAdd}
              className="flex-1 py-2.5 px-5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] disabled:bg-neutral-300 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                Tambah · {formatRupiah(selectedProduct.price * quantity)}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
