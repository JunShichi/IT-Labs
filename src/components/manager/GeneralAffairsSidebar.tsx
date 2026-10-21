import React, { useState } from 'react';

interface GeneralAffairsSidebarProps {
  currentMenu?: string;
  onSelectMenu?: (menuId: string) => void;
  inventoryCount?: number;
  employeeCount?: number;
  digitalAssetsCount?: number;
}

export const GeneralAffairsSidebar: React.FC<GeneralAffairsSidebarProps> = ({
  currentMenu = 'office_inventory',
  onSelectMenu,
  inventoryCount = 12,
  employeeCount = 10,
  digitalAssetsCount = 8,
}) => {
  const [restrictedNotice, setRestrictedNotice] = useState<string | null>(null);

  const handleRestrictedClick = (moduleName: string, requiredRole: string = 'IT Operations Desk / IT Manager') => {
    setRestrictedNotice(
      `Akses Ditolak: Modul "${moduleName}" memerlukan wewenang ${requiredRole}. Akun General Affairs di bawah naungan Human Capital memiliki otorisasi penuh untuk Database Inventaris Kantor, Database Karyawan, dan Database Aset Digital.`
    );
  };

  return (
    <aside className="w-64 lg:w-72 bg-[#060e20] border-r border-[#3f4850]/40 flex flex-col shrink-0 sticky top-16 self-start h-[calc(100vh-4rem)] p-4 select-none">
      <div className="flex-1 space-y-5 overflow-y-auto pr-1">
        {/* Role Badge Indicator: General Affairs (Human Capital Directorate) */}
        <div className="p-3.5 rounded-xl bg-[#222a3d]/70 border border-[#e0b757]/50 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[#ffe082]">
              <span className="material-symbols-outlined text-[18px]">badge</span>
              <span className="font-code text-[11px] font-bold uppercase tracking-wider">
                Hak Akses: GA / HC
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-[#e0b757]/20 text-[#ffe082] border border-[#e0b757]/40 text-[9px] font-code font-bold">
              HC Sub-Unit
            </span>
          </div>
          <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
            Sebagai bagian dari direktorat <strong>Human Capital</strong>, staf General Affairs berwenang mengelola data karyawan, lisensi aset digital korporat, dan inventaris fasilitas kantor fisik.
          </p>
        </div>

        {/* Section: DIREKTORI & TATA KELOLA IT */}
        <div className="space-y-2">
          <p className="px-3 text-[10px] font-code font-bold uppercase tracking-wider text-[#93ccff]">
            Direktori & Tata Kelola IT
          </p>

          {/* 1. Database Inventaris Kantor (CMDB IT x General Affairs) */}
          <button
            type="button"
            onClick={() => onSelectMenu && onSelectMenu('office_inventory')}
            className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-headline font-bold text-left transition-all cursor-pointer ${
              currentMenu === 'office_inventory'
                ? 'bg-[#25a475]/15 text-[#68dba9] border-2 border-[#68dba9]/70 shadow-lg shadow-[#25a475]/15 ring-1 ring-[#68dba9]/40'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  currentMenu === 'office_inventory'
                    ? 'bg-[#25a475]/25 border-[#68dba9]/60 text-[#68dba9]'
                    : 'bg-[#222a3d] border-[#3f4850]/50 text-[#89929b]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">inventory_2</span>
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-[#dae2fd] text-xs font-bold">Database Inventaris Kantor</span>
                <span className="text-[10px] font-code text-[#89929b] font-normal mt-0.5">
                  CMDB IT × GA / HC
                </span>
              </div>
            </div>
            <span
              className={`px-2 py-1 rounded-lg text-[10px] font-code font-bold border text-center leading-tight ${
                currentMenu === 'office_inventory'
                  ? 'bg-[#25a475]/25 text-[#68dba9] border-[#68dba9]/40'
                  : 'bg-[#222a3d] text-[#89929b] border-[#3f4850]/40'
              }`}
            >
              IT ×<br />GA
            </span>
          </button>

          {/* 2. Database Karyawan (Akses Terbuka untuk HC & General Affairs) */}
          <button
            type="button"
            onClick={() => onSelectMenu && onSelectMenu('employee_db')}
            className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-headline font-bold text-left transition-all cursor-pointer ${
              currentMenu === 'employee_db'
                ? 'bg-[#3198dc]/20 text-[#93ccff] border-2 border-[#93ccff]/70 shadow-lg shadow-[#3198dc]/15 ring-1 ring-[#93ccff]/40'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  currentMenu === 'employee_db'
                    ? 'bg-[#3198dc]/25 border-[#93ccff]/60 text-[#93ccff]'
                    : 'bg-[#222a3d] border-[#3f4850]/50 text-[#89929b]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">badge</span>
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-[#dae2fd] text-xs font-bold">Database Karyawan</span>
                <span className="text-[10px] font-code text-[#89929b] font-normal mt-0.5">
                  Human Capital & Google Sync
                </span>
              </div>
            </div>
            <span
              className={`px-2 py-1 rounded-lg text-[10px] font-code font-bold border text-center leading-tight ${
                currentMenu === 'employee_db'
                  ? 'bg-[#3198dc]/25 text-[#93ccff] border-[#93ccff]/40'
                  : 'bg-[#222a3d] text-[#89929b] border-[#3f4850]/40'
              }`}
            >
              Google<br />Sync
            </span>
          </button>

          {/* 3. Database Aset Digital (Akses Terbuka untuk HC & General Affairs) */}
          <button
            type="button"
            onClick={() => onSelectMenu && onSelectMenu('digital_assets')}
            className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-headline font-bold text-left transition-all cursor-pointer ${
              currentMenu === 'digital_assets'
                ? 'bg-[#e0b757]/20 text-[#ffe082] border-2 border-[#e0b757]/70 shadow-lg shadow-[#e0b757]/15 ring-1 ring-[#e0b757]/40'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  currentMenu === 'digital_assets'
                    ? 'bg-[#e0b757]/25 border-[#e0b757]/60 text-[#ffe082]'
                    : 'bg-[#222a3d] border-[#3f4850]/50 text-[#89929b]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">key</span>
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-[#dae2fd] text-xs font-bold">Database Aset Digital</span>
                <span className="text-[10px] font-code text-[#89929b] font-normal mt-0.5">
                  Sandi Vault & Lisensi Akun
                </span>
              </div>
            </div>
            <span
              className={`px-2 py-1 rounded-lg text-[10px] font-code font-bold border text-center leading-tight ${
                currentMenu === 'digital_assets'
                  ? 'bg-[#e0b757]/25 text-[#ffe082] border-[#e0b757]/40'
                  : 'bg-[#222a3d] text-[#89929b] border-[#3f4850]/40'
              }`}
            >
              Sandi<br />Vault
            </span>
          </button>

          {/* 4. Ekosistem Bantu Teman (Terkunci Khusus IT Operations Desk) */}
          <button
            type="button"
            onClick={() => handleRestrictedClick('Ekosistem Platform Bantu Teman', 'IT Operations NOC / IT Manager')}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-label text-left transition-all text-[#89929b] hover:text-[#bfc7d2] hover:bg-[#131b2e]/60 border border-transparent cursor-not-allowed group opacity-60"
            title="Akses telemetri backend dibatasi untuk IT Operations Manager"
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px] text-[#89929b] group-hover:text-[#dae2fd]">
                hub
              </span>
              <span>Ekosistem Bantu Teman</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[14px] text-[#ffb4ab]">lock</span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-code bg-[#25a475]/15 text-[#68dba9] font-semibold border border-[#68dba9]/30">
                6 Sistem
              </span>
            </div>
          </button>
        </div>

        {/* Ringkasan Data Terpadu HC & GA */}
        <div className="p-3.5 rounded-xl bg-[#0b1326] border border-[#3f4850]/50 space-y-2 mt-4">
          <div className="text-[10px] font-code uppercase text-[#93ccff] font-bold tracking-wider">
            Ringkasan Pengawasan HC & GA
          </div>
          <div className="flex items-center justify-between text-[11px] font-code text-[#dae2fd]">
            <span className="text-[#89929b]">Aset Fisik Kantor:</span>
            <span className="font-bold text-[#68dba9]">{inventoryCount} Unit</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-code text-[#dae2fd]">
            <span className="text-[#89929b]">Data Karyawan HC:</span>
            <span className="font-bold text-[#93ccff]">{employeeCount} Akun</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-code text-[#dae2fd]">
            <span className="text-[#89929b]">Brankas Sandi & SaaS:</span>
            <span className="font-bold text-[#ffe082]">{digitalAssetsCount} Lisensi</span>
          </div>
        </div>
      </div>

      {/* Modal / Alert Notifikasi Pembatasan Hak Akses (RBAC Alert) */}
      {restrictedNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-sm animate-fadeIn"
          onClick={() => setRestrictedNotice(null)}
          role="dialog"
        >
          <div
            className="w-full max-w-md bg-[#131b2e] border-2 border-[#ffb4ab]/50 rounded-2xl shadow-2xl p-5 space-y-4 animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#93000a]/20 border border-[#ffb4ab]/40 flex items-center justify-center text-[#ffb4ab] shrink-0">
                <span className="material-symbols-outlined text-[24px]">lock_person</span>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-headline font-bold text-sm text-[#ffb4ab]">
                  Pembatasan Otoritas Akses (RBAC)
                </h4>
                <p className="font-body text-xs text-[#dae2fd] mt-1 leading-relaxed">
                  {restrictedNotice}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/50 text-[11px] font-code text-[#89929b] space-y-1">
              <div>Sesi Login: <span className="text-[#ffe082]">Staf GA / HC (Human Capital Directorate)</span></div>
              <div>Modul Berwenang: <span className="text-[#68dba9]">Inventaris Kantor, Karyawan, Aset Digital</span></div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setRestrictedNotice(null)}
                className="px-4 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850] text-[#dae2fd] font-label text-xs font-semibold transition-all cursor-pointer"
              >
                Saya Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
