import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/geo';
import { ProductVisual } from '../common/ProductVisual';

export const CatalogView: React.FC = () => {
  const { products, categories, setSelectedProduct, addToCart } = useApp();
  const [search, setSearch] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState<number | 'all'>('all');

  const activeCategories = categories.filter((c) => c.isActive);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = activeCategoryId === 'all' || p.categoryId === activeCategoryId;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, activeCategoryId, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#78350F]">
            Katalog Menu · Data Contoh (DEMO)
          </p>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-[#2B170A] mt-1">
            Katalog Cimol &amp; Takoyaki
          </h1>
          <p className="text-sm text-[#5C3D28] mt-1">
            Pilih varian rasa, tingkat kepedasan, dan topping sesuai selera Anda.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#78350F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari cimol bojot, takoyaki..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#E7DDD3] bg-white text-[#2B170A] focus:outline-none focus:border-[#EA580C]"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#EFE7DE]/70 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setActiveCategoryId('all')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeCategoryId === 'all'
              ? 'bg-white text-[#2B170A] shadow-sm'
              : 'text-[#78350F] hover:text-[#2B170A]'
          }`}
        >
          Semua Menu ({products.length})
        </button>
        {activeCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategoryId(cat.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeCategoryId === cat.id
                ? 'bg-white text-[#2B170A] shadow-sm'
                : 'text-[#78350F] hover:text-[#2B170A]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-12 text-center">
          <p className="font-display font-semibold text-[#2B170A]">
            Menu tidak ditemukan
          </p>
          <p className="text-sm text-[#78350F] mt-1">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setActiveCategoryId('all');
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-[#451A03] text-[#FACC15] text-xs font-semibold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => {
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
                  className="aspect-[4/3] w-full overflow-hidden bg-[#FAF8F5] text-left relative"
                >
                  <ProductVisual product={product} />
                  {!product.isAvailable && (
                    <div className="absolute inset-0 bg-[#2B170A]/65 flex items-center justify-center">
                      <span className="px-3 py-1.5 rounded-lg bg-white text-[#2B170A] text-xs font-bold">
                        Stok Sedang Habis
                      </span>
                    </div>
                  )}
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#78350F]">
                      {cat} · {product.unitLabel} · Stok{' '}
                      <span className="tabular-nums">{product.stock}</span>
                    </p>
                    <h2
                      onClick={() => setSelectedProduct(product)}
                      className="font-display font-bold text-lg text-[#2B170A] mt-1 cursor-pointer hover:text-[#EA580C] transition-colors"
                    >
                      {product.name}
                    </h2>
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
                        disabled={!product.isAvailable || product.stock === 0}
                        onClick={() =>
                          addToCart(
                            product,
                            1,
                            product.spiceLevels[0] ?? 'Original',
                            product.toppings[0] ?? 'Standar'
                          )
                        }
                        className="px-3.5 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] disabled:bg-neutral-300 text-white text-xs font-semibold whitespace-nowrap transition-colors"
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
      )}
    </div>
  );
};
