import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { checkDeliveryCoverage, formatCoord, formatRupiah } from '../../utils/geo';

export const AdminCustomers: React.FC = () => {
  const { customers, storeSettings } = useApp();
  const [search, setSearch] = useState('');

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      c.areaName.toLowerCase().includes(search.trim().toLowerCase()) ||
      c.address.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#78350F]">
            Basis Data Pelanggan &amp; Koordinat GPS · Data Contoh (DEMO)
          </p>
          <h1 className="text-2xl font-display font-bold text-[#2B170A]">
            Kelola Pelanggan
          </h1>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#78350F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau wilayah..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#E7DDD3] bg-white"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E7DDD3] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] text-xs text-[#78350F] border-b border-[#EFE7DE]">
              <tr>
                <th className="py-3 px-5 font-semibold">Pelanggan</th>
                <th className="py-3 px-4 font-semibold">Kawasan &amp; Alamat</th>
                <th className="py-3 px-4 font-semibold">Koordinat GPS</th>
                <th className="py-3 px-4 font-semibold text-right">Jarak</th>
                <th className="py-3 px-4 font-semibold">Status Layanan</th>
                <th className="py-3 px-4 font-semibold text-right">Order</th>
                <th className="py-3 px-5 font-semibold text-right">Total Belanja</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DE]">
              {filtered.map((cust) => {
                const cov = checkDeliveryCoverage(
                  cust.latitude,
                  cust.longitude,
                  storeSettings
                );
                return (
                  <tr key={cust.id} className="hover:bg-[#FAF8F5]/70">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-[#2B170A]">{cust.name}</p>
                      <p className="text-xs text-[#78350F]">{cust.phone}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-xs font-semibold text-[#451A03]">{cust.areaName}</p>
                      <p className="text-xs text-[#78350F] max-w-xs truncate">
                        {cust.address}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#5C3D28] tabular-nums">
                      {formatCoord(cust.latitude)}, {formatCoord(cust.longitude)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums">
                      {cov.distanceKm} km
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                          cov.isWithinZone
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                        }`}
                      >
                        {cov.isWithinZone ? 'Dalam Wilayah' : 'Luar Wilayah'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums">
                      {cust.totalOrders}x
                    </td>
                    <td className="py-3.5 px-5 text-right font-semibold tabular-nums">
                      {formatRupiah(cust.totalSpent)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
