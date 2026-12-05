import React, { useState } from 'react';
import { LogOut, Shield, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BALUN_IJUK_PRESETS } from '../../data/demoData';

export const AuthView: React.FC = () => {
  const { session, loginDemo, registerDemo, logoutDemo, setMode, setAdminPage } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>('login');

  const [loginEmail, setLoginEmail] = useState('rizky.ubb@contoh.id');
  const [loginPassword, setLoginPassword] = useState('demo1234');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regPresetIdx, setRegPresetIdx] = useState(0);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginEmail.toLowerCase().includes('admin')) {
      loginDemo('admin', loginEmail, 'Admin UMKM Balun Ijuk');
    } else {
      loginDemo('pelanggan', loginEmail);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const preset = BALUN_IJUK_PRESETS[regPresetIdx] ?? BALUN_IJUK_PRESETS[0];
    registerDemo({
      name: regName,
      email: regEmail,
      phone: regPhone,
      address: regAddress || preset.name,
      areaName: preset.areaName,
      lat: preset.lat,
      lng: preset.lng,
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-950">
        <strong>Mode Autentikasi DEMO:</strong> Halaman masuk dan pendaftaran ini berjalan di
        memori browser untuk simulasi antarmuka. Integrasi otentikasi nyata disiapkan melalui
        endpoint PHP REST API &amp; MySQL.
      </div>

      {session && (
        <div className="bg-white border border-[#E7DDD3] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#451A03] text-[#FACC15] flex items-center justify-center shrink-0">
              {session.role === 'admin' ? (
                <Shield className="w-5 h-5" />
              ) : (
                <User className="w-5 h-5" />
              )}
            </div>
            <div>
              <p className="text-xs text-[#78350F]">
                Sesi Aktif · Peran: <strong className="uppercase">{session.role}</strong>
              </p>
              <h2 className="font-display font-bold text-lg text-[#2B170A]">
                {session.name}
              </h2>
              <p className="text-xs text-[#5C3D28]">
                {session.email} · {session.defaultAddress}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMode('admin');
                setAdminPage('dashboard');
              }}
              className="px-4 py-2 rounded-xl bg-[#451A03] text-[#FACC15] text-xs font-semibold hover:bg-[#2B170A] whitespace-nowrap"
            >
              Masuk Panel Admin (Demo)
            </button>
            <button
              type="button"
              onClick={logoutDemo}
              className="px-4 py-2 rounded-xl border border-[#E7DDD3] text-[#451A03] text-xs font-semibold hover:bg-[#FAF8F5] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      )}

      <div className="bg-white border border-[#E7DDD3] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5 bg-[#451A03] text-white p-7 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[#FACC15] font-medium">Akses Cepat Demo</p>
            <h1 className="font-display font-bold text-2xl mt-2 leading-snug">
              CIMOL OR TAKOYAKI Balun Ijuk
            </h1>
            <p className="text-sm text-[#EADDD0] mt-3 leading-relaxed">
              Uji alur pemesanan pelanggan berbasis GIS maupun pengelolaan usaha, produk, dan
              analisis persebaran pelanggan oleh Admin UMKM.
            </p>
          </div>

          <div className="space-y-2.5 mt-8">
            <button
              type="button"
              onClick={() => loginDemo('pelanggan')}
              className="w-full py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold text-left transition-colors"
            >
              Masuk Cepat: Pelanggan (Mahasiswa UBB)
            </button>
            <button
              type="button"
              onClick={() => loginDemo('admin')}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-[#2B170A] text-xs font-semibold text-left transition-colors"
            >
              Masuk Cepat: Admin &amp; Pengelola GIS
            </button>
          </div>
        </div>

        <div className="md:col-span-7 p-7">
          <div className="flex gap-2 p-1 bg-[#FAF8F5] border border-[#EFE7DE] rounded-xl w-fit mb-6">
            <button
              type="button"
              onClick={() => setTab('login')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'login' ? 'bg-white text-[#2B170A] shadow-sm' : 'text-[#78350F]'
              }`}
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() => setTab('register')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'register' ? 'bg-white text-[#2B170A] shadow-sm' : 'text-[#78350F]'
              }`}
            >
              Registrasi Pelanggan
            </button>
          </div>

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-1.5">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors"
              >
                Masuk (Mode Demo)
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#451A03] mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#451A03] mb-1">
                    No. HP / WhatsApp
                  </label>
                  <input
                    type="text"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="nama@contoh.id"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-1">
                  Wilayah Tempat Tinggal (Titik Koordinat Awal)
                </label>
                <select
                  value={regPresetIdx}
                  onChange={(e) => setRegPresetIdx(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                >
                  {BALUN_IJUK_PRESETS.slice(0, 5).map((p, idx) => (
                    <option key={p.name} value={idx}>
                      {p.name} ({p.areaName})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#451A03] mb-1">
                  Detail Alamat / Patokan
                </label>
                <input
                  type="text"
                  required
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder="Nama kos, gang, atau nomor rumah"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#E7DDD3] bg-[#FAF8F5]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#451A03] hover:bg-[#2B170A] text-[#FACC15] text-sm font-semibold transition-colors"
              >
                Daftar Pelanggan (Simulasi Demo)
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
