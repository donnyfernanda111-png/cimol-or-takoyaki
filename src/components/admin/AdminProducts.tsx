import React, { useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { formatRupiah } from '../../utils/geo';
import { ProductVisual } from '../common/ProductVisual';

export const AdminProducts: React.FC = () => {
  const { products, categories, saveProduct, deleteProduct } = useApp();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id ?? 1);
  const [price, setPrice] = useState(15000);
  const [stock, setStock] = useState(25);
  const [unitLabel, setUnitLabel] = useState('1 Porsi');
  const [description, setDescription] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  const openNew = () => {
    setEditing(null);
    setName('');
    setCategoryId(categories[0]?.id ?? 1);
    setPrice(15000);
    setStock(25);
    setUnitLabel('1 Porsi');
    setDescription('');
    setIsAvailable(true);
    setIsFeatured(false);
    setIsModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setName(p.name);
    setCategoryId(p.categoryId);
    setPrice(p.price);
    setStock(p.stock);
    setUnitLabel(p.unitLabel);
    setDescription(p.description);
    setIsAvailable(p.isAvailable);
    setIsFeatured(p.isFeatured);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveProduct({
      id: editing?.id,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      categoryId,
      price: Number(price),
      stock: Number(stock),
      unitLabel,
      description,
      imageUrl: editing?.imageUrl ?? null,
      visualType: editing?.visualType ?? 'combo',
      spiceLevels: editing?.spiceLevels ?? ['Original', 'Sedang', 'Pedas'],
      toppings: editing?.toppings ?? ['Standar', 'Ekstra Saos'],
      isAvailable,
      isFeatured,
    });
    setIsModalOpen(false);
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#78350F]">
            Manajemen Menu · Mode Demo (In-Memory)
          </p>
          <h1 className="text-2xl font-display font-bold text-[#2B170A]">
            Kelola Produk Cimol &amp; Takoyaki
          </h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Produk</span>
        </button>
      </div>

      <div className="bg-white border border-[#E7DDD3] rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-[#EFE7DE] flex items-center justify-between gap-4">
          <div className="relative w-full max-w-xs">
            <Search className="w-4 h-4 text-[#78350F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
            />
          </div>
          <span className="text-xs text-[#78350F] tabular-nums">
            {filtered.length} produk
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] text-xs text-[#78350F] border-b border-[#EFE7DE]">
              <tr>
                <th className="py-3 px-5 font-semibold">Produk</th>
                <th className="py-3 px-4 font-semibold">Kategori</th>
                <th className="py-3 px-4 font-semibold text-right">Harga</th>
                <th className="py-3 px-4 font-semibold text-right">Stok</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DE]">
              {filtered.map((p) => {
                const catName =
                  categories.find((c) => c.id === p.categoryId)?.name ?? '-';
                return (
                  <tr key={p.id} className="hover:bg-[#FAF8F5]/70">
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 rounded-lg overflow-hidden border border-[#E7DDD3] shrink-0">
                          <ProductVisual product={p} />
                        </div>
                        <div>
                          <p className="font-semibold text-[#2B170A]">{p.name}</p>
                          <p className="text-xs text-[#78350F]">{p.unitLabel}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5C3D28]">{catName}</td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums">
                      {formatRupiah(p.price)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {p.stock}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                          p.isAvailable
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                        }`}
                      >
                        {p.isAvailable ? 'Tersedia' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          aria-label={`Ubah ${p.name}`}
                          className="p-2 rounded-lg border border-[#E7DDD3] text-[#451A03] hover:bg-[#FAF8F5]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          aria-label={`Hapus ${p.name}`}
                          className="p-2 rounded-lg border border-[#E7DDD3] text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B170A]/55 p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E7DDD3] rounded-2xl max-w-lg w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#2B170A]">
                {editing ? 'Edit Produk (Demo)' : 'Tambah Produk Baru (Demo)'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg border border-[#E7DDD3]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-1">
                  Nama Produk
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#451A03] mb-1">
                    Kategori
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#451A03] mb-1">
                    Satuan / Porsi
                  </label>
                  <input
                    type="text"
                    required
                    value={unitLabel}
                    onChange={(e) => setUnitLabel(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#451A03] mb-1">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E7DDD3] bg-[#FAF8F5] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#451A03] mb-1">
                    Stok Harian
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E7DDD3] bg-[#FAF8F5] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-1">
                  Deskripsi Menu
                </label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B170A]">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="accent-[#EA580C]"
                  />
                  Tersedia untuk dipesan
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B170A]">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="accent-[#EA580C]"
                  />
                  Tampilkan di Beranda
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#EFE7DE]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E7DDD3] text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-semibold"
                >
                  Simpan Produk (Demo)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
