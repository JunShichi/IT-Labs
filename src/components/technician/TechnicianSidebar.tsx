import React, { useState } from 'react';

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
}

export const TechnicianSidebar: React.FC<TechnicianSidebarProps> = ({
  currentMenu,
  onSelectMenu,
  onOpenDeviceSpecs,
  counts,
}) => {
  const [toolsOpen, setToolsOpen] = useState(true);

  return (
    <aside className="w-64 bg-[#060e20] border-r border-[#3f4850]/30 flex flex-col p-2.5 pt-2.5 select-none shrink-0 sticky top-16 self-start h-[calc(100vh-4rem)] overflow-y-auto">
      <div className="space-y-3">
        {/* Menu Navigasi Alur Penanganan Tiket Langsung di Kiri Atas (Tanpa tombol Diagnostik redundan di atas) */}
        <nav className="space-y-1">
          {/* 1. Dashboard (Incident Ops & Telemetry) */}
          <button
            onClick={() => onSelectMenu('queue')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
              currentMenu === 'queue'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff] shadow-sm'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[19px]">space_dashboard</span>
              <div className="flex flex-col leading-tight">
                <span>Dashboard</span>
                <span className="text-[10px] font-code text-[#89929b]">Antrean & Metrik Insiden</span>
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
            onClick={() => onSelectMenu('create_ticket')}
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
                <span className="font-semibold text-[#dae2fd]">Tiket Baru</span>
                <span className="text-[10px] font-code text-[#89929b]">Input Pelaporan Karyawan</span>
              </div>
            </div>
            {currentMenu === 'create_ticket' && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-ping mr-1"></span>
            )}
          </button>

          {/* 3. Tiket On Desk */}
          <button
            onClick={() => onSelectMenu('on_desk')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-label text-left transition-colors cursor-pointer ${
              currentMenu === 'on_desk'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff]'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px]">desk</span>
              <span>Tiket On Desk</span>
            </div>
            <span className="font-code text-[11px] bg-[#171f33] text-[#bfc7d2] px-1.5 py-0.2 rounded border border-[#3f4850]/30">
              {counts.onDesk}
            </span>
          </button>

          {/* 3. Tiket Dalam Pengerjaan */}
          <button
            onClick={() => onSelectMenu('in_progress')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-label text-left transition-colors cursor-pointer ${
              currentMenu === 'in_progress'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff]'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px]">checklist</span>
              <span>Tiket Dalam Pengerjaan</span>
            </div>
            <span className="font-code text-[11px] bg-[#3198dc]/20 text-[#93ccff] px-1.5 py-0.2 rounded border border-[#93ccff]/40 font-semibold">
              {counts.inProgress}
            </span>
          </button>

          {/* 4. Verifikasi (2-Tier Sign-off) */}
          <button
            onClick={() => onSelectMenu('verification')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-label text-left transition-colors cursor-pointer ${
              currentMenu === 'verification'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff]'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px]">hourglass_top</span>
              <span>Verifikasi</span>
            </div>
            <span className="font-code text-[10px] bg-[#3131c0]/25 text-[#c0c1ff] border border-[#c0c1ff]/30 px-1.5 py-0.2 rounded font-semibold">
              {counts.verification} Menunggu
            </span>
          </button>

          {/* 5. Riwayat Selesai */}
          <button
            onClick={() => onSelectMenu('resolved_history')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-label text-left transition-colors cursor-pointer ${
              currentMenu === 'resolved_history'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff]'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px]">task_alt</span>
              <span>Riwayat Selesai</span>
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
              {/* Diagnostik AI (Tersedia resmi di bawah Peralatan Sistem & Audit) */}
              <button
                onClick={() => onSelectMenu('ai_diagnostic')}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-label text-left transition-colors cursor-pointer ${
                  currentMenu === 'ai_diagnostic'
                    ? 'bg-[#3198dc]/20 text-[#93ccff] font-semibold'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">psychology</span>
                <span>Diagnostik AI</span>
              </button>

              {/* Katalog Layanan & Penanganan */}
              <button
                onClick={() => onSelectMenu('service_catalog')}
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
                onClick={() => onSelectMenu('automation_scripts')}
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
                onClick={() => onSelectMenu('sla_monitor')}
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
                onClick={() => onSelectMenu('audit_logs')}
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
                onClick={() => onSelectMenu('office_inventory')}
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
      </div>
    </aside>
  );
};
