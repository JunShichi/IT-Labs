import React, { useState } from 'react';
import { useTranslation } from '../../i18n';

interface TechnicianSidebarProps {
  currentMenu: string; // 'queue' | 'on_desk' | 'in_progress' | 'verification' | 'resolved_history' | 'ai_diagnostic' | 'service_catalog' | 'automation_scripts' | 'sla_monitor' | 'audit_logs'
  onSelectMenu: (menuId: string) => void;
  onTriggerDiagnostic?: () => void;
  onOpenDeviceSpecs?: () => void;
  counts: {
    queue: number;
    onDesk: number;
    inProgress: number;
    verification: number;
    resolvedHistory: number;
  };
  onClearDemoTickets?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  onOpenLogout?: () => void;
}

export const TechnicianSidebar: React.FC<TechnicianSidebarProps> = ({
  currentMenu,
  onSelectMenu,
  onOpenDeviceSpecs,
  counts,
  onClearDemoTickets,
  isMobileOpen,
  onCloseMobile,
  onOpenLogout,
}) => {
  const { t, language } = useTranslation();
  const [toolsOpen, setToolsOpen] = useState(true);

  const handleItemClick = (menuId: string) => {
    onSelectMenu(menuId);
    onCloseMobile?.();
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] h-full shadow-2xl bg-[#060e20]/85 backdrop-blur-xl border-r border-[#3f4850]/40 flex flex-col p-2.5 pt-2 sm:pt-2.5 select-none shrink-0 overflow-y-auto transition-transform duration-250 ease-out ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
      } lg:translate-x-0 lg:pointer-events-auto lg:static lg:w-64 lg:h-full lg:z-auto lg:shadow-none`}
    >
      {/* Mobile Drawer Header */}
      <div className="lg:hidden flex items-center justify-between pb-3 mb-2 border-b border-[#3f4850]/40 px-1 pt-1">
        <div className="flex items-center gap-2 text-[#93ccff]">
          <span className="material-symbols-outlined text-[20px]">engineering</span>
          <span className="font-headline font-bold text-xs uppercase tracking-wider text-[#dae2fd]">
            Menu Teknisi
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="w-8 h-8 rounded-lg bg-[#222a3d] border border-[#3f4850]/60 flex items-center justify-center text-[#bfc7d2] hover:text-[#ffb4ab] active:scale-95"
          aria-label="Tutup navigasi"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>

      <div className="space-y-3">
        {/* Menu Navigasi Alur Penanganan Tiket Langsung di Kiri Atas */}
        <nav className="space-y-1">
          {/* 1. Dashboard (Incident Ops & Telemetry) */}
          <button
            onClick={() => handleItemClick('queue')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
              currentMenu === 'queue'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff] shadow-sm'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[19px]">space_dashboard</span>
              <div className="flex flex-col leading-tight">
                <span>{t.nav.dashboard}</span>
                <span className="text-[10px] font-code text-[#89929b]">{language === 'en' ? 'Incident Ops & Metrics' : 'Antrean & Metrik Insiden'}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {currentMenu === 'queue' && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-ping mr-1"></span>
              )}
              <span className="font-code text-[11px] bg-[#171f33] text-[#bfc7d2] px-1.5 py-0.2 rounded border border-[#3f4850]/30">
                {counts.queue}
              </span>
            </div>
          </button>

          {/* 2. Tiket Baru (Input Pelaporan Karyawan) */}
          <button
            onClick={() => handleItemClick('create_ticket')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
              currentMenu === 'create_ticket'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff] shadow-sm'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className={`material-symbols-outlined text-[19px] ${currentMenu === 'create_ticket' ? 'text-[#93ccff]' : 'text-[#89929b]'}`}>
                add_circle
              </span>
              <div className="flex flex-col leading-tight">
                <span className="font-semibold text-[#dae2fd]">{t.nav.newTicket}</span>
                <span className="text-[10px] font-code text-[#89929b]">{language === 'en' ? 'Direct Technical Intake' : 'Input Pelaporan Karyawan'}</span>
              </div>
            </div>
            {currentMenu === 'create_ticket' && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-ping mr-1"></span>
            )}
          </button>

          {/* 3. Tiket On Desk */}
          <button
            onClick={() => handleItemClick('on_desk')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-label text-left transition-colors cursor-pointer ${
              currentMenu === 'on_desk'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff]'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px]">desk</span>
              <span>{t.nav.onDesk}</span>
            </div>
            <span className="font-code text-[11px] bg-[#171f33] text-[#bfc7d2] px-1.5 py-0.2 rounded border border-[#3f4850]/30">
              {counts.onDesk}
            </span>
          </button>

          {/* 4. Tiket Dalam Pengerjaan */}
          <button
            onClick={() => handleItemClick('in_progress')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-label text-left transition-colors cursor-pointer ${
              currentMenu === 'in_progress'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff]'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px]">checklist</span>
              <span>{t.nav.inProgress}</span>
            </div>
            <span className="font-code text-[11px] bg-[#3198dc]/20 text-[#93ccff] px-1.5 py-0.2 rounded border border-[#93ccff]/40 font-semibold">
              {counts.inProgress}
            </span>
          </button>

          {/* 5. Verifikasi (2-Tier Sign-off) */}
          <button
            onClick={() => handleItemClick('verification')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-label text-left transition-colors cursor-pointer ${
              currentMenu === 'verification'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff]'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px]">hourglass_top</span>
              <span>{t.nav.verification}</span>
            </div>
            <span className="font-code text-[10px] bg-[#3131c0]/25 text-[#c0c1ff] border border-[#c0c1ff]/30 px-1.5 py-0.2 rounded font-semibold">
              {counts.verification} {language === 'en' ? 'Pending' : 'Menunggu'}
            </span>
          </button>

          {/* 6. Riwayat Selesai */}
          <button
            onClick={() => handleItemClick('resolved_history')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-label text-left transition-colors cursor-pointer ${
              currentMenu === 'resolved_history'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff]'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px]">task_alt</span>
              <span>{t.nav.resolvedHistory}</span>
            </div>
            <span className="font-code text-[11px] text-[#68dba9] bg-[#25a475]/15 border border-[#68dba9]/30 px-1.5 py-0.2 rounded font-bold">
              {counts.resolvedHistory}
            </span>
          </button>
        </nav>

        {/* Section: Peralatan Sistem & Audit (Collapsible Accordion dengan Diagnostik AI) */}
        <div className="pt-2 border-t border-[#3f4850]/30">
          <button
            onClick={() => setToolsOpen(!toolsOpen)}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[#131b2e] text-[#dae2fd] text-xs font-label transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[17px] text-[#93ccff]">tune</span>
              <span className="font-headline font-bold text-xs uppercase tracking-wider text-[#dae2fd]">
                Peralatan Sistem & Audit
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-code text-[10px] px-1 py-0.2 rounded bg-[#222a3d] text-[#89929b]">6 Modul</span>
              <span
                className={`material-symbols-outlined text-sm text-[#89929b] transition-transform duration-200 ${
                  toolsOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </div>
          </button>

          {toolsOpen && (
            <div className="pl-3.5 mt-1 space-y-0.5 border-l border-[#3f4850]/40 ml-3">
              {/* Diagnostik AI */}
              <button
                onClick={() => handleItemClick('ai_diagnostic')}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-label text-left transition-colors cursor-pointer ${
                  currentMenu === 'ai_diagnostic'
                    ? 'bg-[#3198dc]/20 text-[#93ccff] font-semibold'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">psychology</span>
                <span className="flex-1 truncate">Diagnostik AI</span>
                <span className="text-[9px] font-code px-1.5 py-0.2 rounded bg-[#d97706]/20 text-[#fbbf24] border border-[#d97706]/40 font-semibold">
                  Off
                </span>
              </button>

              {/* Katalog Layanan & Penanganan */}
              <button
                onClick={() => handleItemClick('service_catalog')}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-label text-left transition-colors cursor-pointer ${
                  currentMenu === 'service_catalog'
                    ? 'bg-[#3198dc]/20 text-[#93ccff] font-semibold'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">dns</span>
                <span className="truncate">Katalog Layanan & Penanganan</span>
              </button>

              {/* Skrip Otomasi */}
              <button
                onClick={() => handleItemClick('automation_scripts')}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-label text-left transition-colors cursor-pointer ${
                  currentMenu === 'automation_scripts'
                    ? 'bg-[#3198dc]/20 text-[#93ccff] font-semibold'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">terminal</span>
                <span>Skrip Otomasi</span>
              </button>

              {/* Pemantau SLA */}
              <button
                onClick={() => handleItemClick('sla_monitor')}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-label text-left transition-colors cursor-pointer ${
                  currentMenu === 'sla_monitor'
                    ? 'bg-[#3198dc]/20 text-[#93ccff] font-semibold'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">timer</span>
                <span>Pemantau SLA</span>
              </button>

              {/* Log Audit */}
              <button
                onClick={() => handleItemClick('audit_logs')}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-label text-left transition-colors cursor-pointer ${
                  currentMenu === 'audit_logs'
                    ? 'bg-[#3198dc]/20 text-[#93ccff] font-semibold'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">history</span>
                <span>Log Audit</span>
              </button>

              {/* Database Inventaris & CMDB Kantor */}
              <button
                onClick={() => handleItemClick('office_inventory')}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-label text-left transition-colors cursor-pointer ${
                  currentMenu === 'office_inventory'
                    ? 'bg-[#25a475]/20 text-[#68dba9] font-semibold'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">inventory_2</span>
                <span className="flex-1">Inventaris & CMDB</span>
                <span className="px-1 py-0.2 rounded text-[9px] font-code bg-[#25a475]/20 text-[#68dba9] font-bold">
                  IT×GA
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Action Button Staf IT: Bersihkan Tiket Demo */}
        {onClearDemoTickets && (
          <div className="pt-3 mt-2 border-t border-[#3f4850]/40">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Bersihkan seluruh tiket demo / hasil sesi interview agar database kembali kosong (0 tiket)?')) {
                  onClearDemoTickets();
                }
              }}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#222a3d] hover:bg-[#93000a]/25 text-[#bfc7d2] hover:text-[#ffb4ab] border border-[#3f4850]/50 hover:border-[#ffb4ab]/40 font-headline text-xs font-semibold transition-all shadow-sm cursor-pointer"
              title="Staf IT: Bersihkan seluruh data tiket demo setelah sesi interview"
            >
              <span className="material-symbols-outlined text-[16px] text-[#ffb4ab]">delete_sweep</span>
              <span>Bersihkan Tiket Demo</span>
            </button>
          </div>
        )}

        {/* Tombol Logout Khusus Mobile Drawer */}
        {onOpenLogout && (
          <div className="lg:hidden pt-3 mt-2 border-t border-[#3f4850]/40">
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onOpenLogout();
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#93000a]/20 hover:bg-[#93000a]/35 text-[#ffb4ab] border border-[#ffb4ab]/40 text-xs font-headline font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Keluar Sesi (Logout)</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
