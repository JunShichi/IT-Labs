import React from 'react';

interface ITManagerSidebarProps {
  currentMenu: string;
  onSelectMenu: (menuId: string) => void;
  onTriggerDiagnostic?: () => void;
  onOpenDeviceSpecs?: () => void;
  counts?: {
    queue: number;
    onDesk: number;
    inProgress: number;
    verification: number;
    resolvedHistory: number;
    employeeCount?: number;
    digitalAssetsCount?: number;
    inventoryCount?: number;
  };
}

export const ITManagerSidebar: React.FC<ITManagerSidebarProps> = ({
  currentMenu,
  onSelectMenu,
  onTriggerDiagnostic,
  onOpenDeviceSpecs,
  counts = {
    queue: 4,
    onDesk: 1,
    inProgress: 2,
    verification: 1,
    resolvedHistory: 5,
    employeeCount: 14,
    digitalAssetsCount: 8,
    inventoryCount: 12,
  },
}) => {
  return (
    <aside className="w-64 lg:w-72 bg-[#060e20] border-r border-[#3f4850]/40 flex flex-col shrink-0 sticky top-16 self-start h-[calc(100vh-4rem)] p-4 select-none">
      <div className="flex-1 space-y-5 overflow-y-auto pr-1">
        {/* 1. SEKSI UTAMA: Tinjauan & Approval */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-code font-bold uppercase tracking-wider text-[#a882ff]">
            Verifikasi & Approval
          </p>

          <button
            onClick={() => onSelectMenu('verification')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-headline font-bold text-left transition-all ${
              currentMenu === 'verification'
                ? 'bg-[#a882ff]/20 text-[#dae2fd] border border-[#a882ff]/60 shadow-lg shadow-[#a882ff]/10 ring-1 ring-[#a882ff]/30'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-white border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[19px] ${
                  currentMenu === 'verification' ? 'text-[#c0a2ff]' : 'text-[#89929b]'
                }`}
              >
                fact_check
              </span>
              <span>Verifikasi & Review Pekerjaan</span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-code font-bold ${
                counts.verification > 0
                  ? 'bg-[#ffb4ab] text-[#410002] animate-pulse'
                  : 'bg-[#222a3d] text-[#89929b]'
              }`}
            >
              {counts.verification} Tiket
            </span>
          </button>
        </div>

        {/* 2. DIREKTORI & EKOSISTEM (Pembeda Eksklusif IT Manager) */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-code font-bold uppercase tracking-wider text-[#93ccff]">
            Direktori & Tata Kelola IT
          </p>

          {/* Database Inventaris Kantor (Kolaborasi IT Manager & General Affairs) */}
          <button
            onClick={() => onSelectMenu('office_inventory')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-headline font-bold text-left transition-all cursor-pointer ${
              currentMenu === 'office_inventory'
                ? 'bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/60 shadow-lg shadow-[#25a475]/10 ring-1 ring-[#68dba9]/30'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[19px] ${
                  currentMenu === 'office_inventory' ? 'text-[#68dba9]' : 'text-[#89929b]'
                }`}
              >
                inventory_2
              </span>
              <div className="flex flex-col leading-tight">
                <span>Database Inventaris Kantor</span>
                <span className="text-[10px] font-code text-[#89929b] font-normal">CMDB IT × GA / HC</span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-code font-bold bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30">
              IT × GA / HC
            </span>
          </button>

          {/* Database Karyawan (Google Admin Sync) */}
          <button
            onClick={() => onSelectMenu('employee_db')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'employee_db'
                ? 'bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'employee_db' ? 'text-[#93ccff]' : 'text-[#89929b]'
                }`}
              >
                badge
              </span>
              <span>Database Karyawan</span>
            </div>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#3198dc]/20 text-[#93ccff] font-semibold border border-[#93ccff]/30">
              Google Sync
            </span>
          </button>

          {/* Database Aset Digital (Email & Password Vault) */}
          <button
            onClick={() => onSelectMenu('digital_assets')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'digital_assets'
                ? 'bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'digital_assets' ? 'text-[#93ccff]' : 'text-[#89929b]'
                }`}
              >
                key
              </span>
              <span>Database Aset Digital</span>
            </div>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#e0b757]/20 text-[#e0b757] font-semibold border border-[#e0b757]/30">
              Sandi Vault
            </span>
          </button>

          {/* Status Platform Ekosistem Bantu Teman */}
          <button
            onClick={() => onSelectMenu('ecosystem_status')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'ecosystem_status'
                ? 'bg-[#222a3d] text-[#68dba9] border border-[#68dba9]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'ecosystem_status' ? 'text-[#68dba9]' : 'text-[#89929b]'
                }`}
              >
                hub
              </span>
              <span>Ekosistem Bantu Teman</span>
            </div>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#25a475]/20 text-[#68dba9] font-bold border border-[#68dba9]/30">
              6 Sistem
            </span>
          </button>
        </div>

        {/* 3. WORKSPACE OPERASIONAL (Sama dengan Workspace Teknisi) */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-code font-bold uppercase tracking-wider text-[#89929b]">
            Operasional Tiket
          </p>

          <button
            onClick={() => onSelectMenu('queue')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'queue'
                ? 'bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'queue' ? 'text-[#93ccff]' : 'text-[#89929b]'
                }`}
              >
                inbox
              </span>
              <span>Antrean Tiket Global</span>
            </div>
            <span className="font-code text-[11px] text-[#89929b]">{counts.queue}</span>
          </button>

          <button
            onClick={() => onSelectMenu('on_desk')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'on_desk'
                ? 'bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'on_desk' ? 'text-[#93ccff]' : 'text-[#89929b]'
                }`}
              >
                desktop_windows
              </span>
              <span>On Desk & Planner</span>
            </div>
            <span className="font-code text-[11px] text-[#89929b]">{counts.onDesk}</span>
          </button>

          <button
            onClick={() => onSelectMenu('in_progress')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'in_progress'
                ? 'bg-[#222a3d] text-[#68dba9] border border-[#68dba9]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'in_progress' ? 'text-[#68dba9]' : 'text-[#89929b]'
                }`}
              >
                construction
              </span>
              <span>Dalam Pengerjaan (Live)</span>
            </div>
            <span className="font-code text-[11px] text-[#68dba9] font-bold">{counts.inProgress}</span>
          </button>

          <button
            onClick={() => onSelectMenu('resolved_history')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'resolved_history'
                ? 'bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'resolved_history' ? 'text-[#93ccff]' : 'text-[#89929b]'
                }`}
              >
                history_edu
              </span>
              <span>Riwayat Selesai (Vault)</span>
            </div>
            <span className="font-code text-[11px] text-[#89929b]">{counts.resolvedHistory}</span>
          </button>
        </div>

        {/* 4. PERALATAN & ANALITIK MANAJEMEN */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-code font-bold uppercase tracking-wider text-[#89929b]">
            Analitik & Kepatuhan SOP
          </p>

          <button
            onClick={() => onSelectMenu('sla_monitor')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'sla_monitor'
                ? 'bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'sla_monitor' ? 'text-[#93ccff]' : 'text-[#89929b]'
                }`}
              >
                monitoring
              </span>
              <span>Pemantau SLA & KPI</span>
            </div>
          </button>

          <button
            onClick={() => onSelectMenu('audit_logs')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'audit_logs'
                ? 'bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'audit_logs' ? 'text-[#93ccff]' : 'text-[#89929b]'
                }`}
              >
                receipt_long
              </span>
              <span>Log Audit Sistem</span>
            </div>
          </button>

          <button
            onClick={() => onSelectMenu('ai_diagnostic')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'ai_diagnostic'
                ? 'bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'ai_diagnostic' ? 'text-[#93ccff]' : 'text-[#89929b]'
                }`}
              >
                psychology
              </span>
              <span>Diagnostik AI & RCA</span>
            </div>
          </button>

          <button
            onClick={() => onSelectMenu('service_catalog')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'service_catalog'
                ? 'bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'service_catalog' ? 'text-[#93ccff]' : 'text-[#89929b]'
                }`}
              >
                menu_book
              </span>
              <span>Katalog Layanan</span>
            </div>
          </button>

          <button
            onClick={() => onSelectMenu('automation_scripts')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all ${
              currentMenu === 'automation_scripts'
                ? 'bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/40 font-semibold'
                : 'text-[#bfc7d2] hover:bg-[#131b2e] hover:text-[#dae2fd] border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[18px] ${
                  currentMenu === 'automation_scripts' ? 'text-[#93ccff]' : 'text-[#89929b]'
                }`}
              >
                terminal
              </span>
              <span>Skrip Otomasi</span>
            </div>
          </button>
        </div>
      </div>

      {/* Quick Action Footer */}
      <div className="pt-3 border-t border-[#3f4850]/40 space-y-2 mt-auto shrink-0">
        <button
          onClick={onOpenDeviceSpecs}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#131b2e] hover:bg-[#222a3d] text-[#bfc7d2] hover:text-[#dae2fd] border border-[#3f4850]/50 text-xs font-headline font-semibold transition-colors"
        >
          <span className="material-symbols-outlined text-sm text-[#93ccff]">devices</span>
          <span>Inspeksi Spek Perangkat</span>
        </button>
      </div>
    </aside>
  );
};
