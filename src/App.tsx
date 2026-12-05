import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AdminLayout } from './components/admin/AdminLayout';
import { CustomerLayout } from './components/customer/CustomerLayout';

const AppShell: React.FC = () => {
  const { mode, toasts } = useApp();

  return (
    <>
      {mode === 'admin' ? <AdminLayout /> : <CustomerLayout />}

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
          aria-live="polite"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto rounded-xl px-4 py-3 text-xs font-semibold shadow-lg border ${
                t.tone === 'error'
                  ? 'bg-red-950 text-white border-red-700'
                  : t.tone === 'success'
                  ? 'bg-[#2B170A] text-[#FACC15] border-[#78350F]'
                  : 'bg-white text-[#2B170A] border-[#E7DDD3]'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
