import React from 'react';
import { useTranslation } from '../../i18n';

interface ITManagerSidebarProps {
  currentMenu: string;
  onSelectMenu: (menuId: string) => void;
  onTriggerDiagnostic?: () => void;
  onOpenDeviceSpecs?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  onOpenLogout?: () => void;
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
  isMobileOpen,
  onCloseMobile,
  onOpenLogout,
  counts = {
    queue: 0,
    onDesk: 0,
    inProgress: 0,
    verification: 0,
    resolvedHistory: 0,
    employeeCount: 0,
    digitalAssetsCount: 0,
    inventoryCount: 0,
  },
}) => {
  const { t, language } = useTranslation();
  const isEn = language === 'en';

  const handleItemClick = (menuId: string) => {
    onSelectMenu(menuId);
    onCloseMobile?.();
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] h-full shadow-2xl bg-[#060e20]/85 backdrop-blur-xl border-r border-[#3f4850]/40 flex flex-col shrink-0 p-2.5 pt-2 sm:pt-2.5 select-none transition-transform duration-250 ease-out ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
      } lg:translate-x-0 lg:pointer-events-auto lg:static lg:w-72 lg:h-full lg:z-auto lg:shadow-none`}
    >
      {/* Mobile Drawer Header */}
      <div className="lg:hidden flex items-center justify-between pb-3 mb-2 border-b border-[#3f4850]/40 px-1 pt-1">
        <div className="flex items-center gap-2 text-[#c0a2ff]">
          <span className="material-symbols-outlined text-[20px]">manage_accounts</span>
          <span className="font-headline font-bold text-xs uppercase tracking-wider text-[#dae2fd]">
            {isEn ? 'IT Manager Portal' : 'Menu IT Manager'}
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="w-8 h-8 rounded-lg bg-[#222a3d] border border-[#3f4850]/60 flex items-center justify-center text-[#bfc7d2] hover:text-[#ffb4ab] active:scale-95"
          aria-label={t.common.close}
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
      <div className="flex-1 space-y-5 overflow-y-auto pr-1">
        {/* 1. SEKSI UTAMA: Tinjauan & Approval */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-code font-bold uppercase tracking-wider text-[#a882ff]">
            {isEn ? 'Review & Approvals' : 'Verifikasi & Approval'}
          </p>

          <button
            onClick={() => handleItemClick('verification')}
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
              <span>{t.nav.verification}</span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-code font-bold ${
                counts.verification > 0
                  ? 'bg-[#ffb4ab] text-[#410002] animate-pulse'
                  : 'bg-[#222a3d] text-[#89929b]'
              }`}
            >
              {counts.verification} {isEn ? 'Tickets' : 'Tiket'}
            </span>
          </button>
        </div>

        {/* 2. DIREKTORI & EKOSISTEM (Pembeda Eksklusif IT Manager) */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-code font-bold uppercase tracking-wider text-[#93ccff]">
            {isEn ? 'Directory & Governance' : 'Direktori & Tata Kelola IT'}
          </p>

          {/* Database Inventaris Kantor (Kolaborasi IT Manager & General Affairs) */}
          <button
            onClick={() => handleItemClick('office_inventory')}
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
                <span>{t.nav.cmdbInventory}</span>
                <span className="text-[10px] font-code text-[#89929b] font-normal">CMDB IT × GA / HC</span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-code font-bold bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30">
              IT × GA / HC
            </span>
          </button>

          {/* Database Karyawan (Google Admin Sync) */}
          <button
            onClick={() => handleItemClick('employee_db')}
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
              <span>{t.nav.employeeDatabase}</span>
            </div>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#3198dc]/20 text-[#93ccff] font-semibold border border-[#93ccff]/30">
              Google Sync
            </span>
          </button>

          {/* Database Aset Digital (Email & Password Vault) */}
          <button
            onClick={() => handleItemClick('digital_assets')}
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
              <span>{t.nav.digitalAssets}</span>
            </div>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#e0b757]/20 text-[#e0b757] font-semibold border border-[#e0b757]/30">
              {isEn ? 'Vault' : 'Sandi Vault'}
            </span>
          </button>

          {/* Status Platform Ekosistem Enterprise */}
          <button
            onClick={() => handleItemClick('ecosystem_status')}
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
              <span>{t.nav.ecosystemStatus}</span>
            </div>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#25a475]/20 text-[#68dba9] font-bold border border-[#68dba9]/30">
              {isEn ? '6 Systems' : '6 Sistem'}
            </span>
          </button>
        </div>

        {/* 3. WORKSPACE OPERASIONAL (Sama dengan Workspace Teknisi) */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-code font-bold uppercase tracking-wider text-[#89929b]">
            {t.nav.operations}
          </p>

          <button
            onClick={() => handleItemClick('queue')}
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
              <span>{isEn ? 'Global Ticket Queue' : 'Antrean Tiket Global'}</span>
            </div>
            <span className="font-code text-[11px] text-[#89929b]">{counts.queue}</span>
          </button>

          <button
            onClick={() => handleItemClick('on_desk')}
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
              <span>{t.nav.onDesk}</span>
            </div>
            <span className="font-code text-[11px] text-[#89929b]">{counts.onDesk}</span>
          </button>

          <button
            onClick={() => handleItemClick('in_progress')}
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
              <span>{t.nav.inProgress}</span>
            </div>
            <span className="font-code text-[11px] text-[#68dba9] font-bold">{counts.inProgress}</span>
          </button>

          <button
            onClick={() => handleItemClick('resolved_history')}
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
              <span>{t.nav.resolvedHistory}</span>
            </div>
            <span className="font-code text-[11px] text-[#89929b]">{counts.resolvedHistory}</span>
          </button>
        </div>

        {/* 4. PERALATAN & ANALITIK MANAJEMEN */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-code font-bold uppercase tracking-wider text-[#89929b]">
            {t.nav.systemTools}
          </p>

          <button
            onClick={() => handleItemClick('sla_monitor')}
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
              <span>{t.nav.slaMonitor}</span>
            </div>
          </button>

          <button
            onClick={() => handleItemClick('audit_logs')}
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
              <span>{t.nav.auditLogs}</span>
            </div>
          </button>

          <button
            onClick={() => handleItemClick('ai_diagnostic')}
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
              <span>{t.nav.aiDiagnostic}</span>
            </div>
            <span className="text-[9px] font-code px-1.5 py-0.2 rounded bg-[#d97706]/20 text-[#fbbf24] border border-[#d97706]/40 font-semibold">
              Off
            </span>
          </button>

          <button
            onClick={() => handleItemClick('service_catalog')}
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
              <span>{t.nav.serviceCatalog}</span>
            </div>
          </button>

          <button
            onClick={() => handleItemClick('automation_scripts')}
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
              <span>{t.nav.automationScripts}</span>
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
          <span>{isEn ? 'Inspect Device Hardware' : 'Inspeksi Spek Perangkat'}</span>
        </button>

        {/* Tombol Logout Khusus Mobile Drawer */}
        {onOpenLogout && (
          <button
            type="button"
            onClick={() => {
              onCloseMobile?.();
              onOpenLogout();
            }}
            className="lg:hidden w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#93000a]/20 hover:bg-[#93000a]/35 text-[#ffb4ab] border border-[#ffb4ab]/40 text-xs font-headline font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>{t.common.logout}</span>
          </button>
        )}
      </div>
    </aside>
  );
};
