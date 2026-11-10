import React from 'react';
import { useTranslation } from '../../i18n';

interface EmployeeSidebarProps {
  currentTab: string; // 'dashboard' | 'create_ticket' | 'my_tickets' | 'ticket_history' | 'self_service'
  myTicketSubTab: 'on_desk' | 'in_progress' | 'resolved';
  onSelectTab: (tab: string, subTab?: 'on_desk' | 'in_progress' | 'resolved') => void;
  onOpenDeviceSpecs?: () => void;
  counts: {
    totalMyTickets: number;
    onDesk: number;
    inProgress: number;
    resolved: number;
    history?: number;
  };
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  onOpenLogout?: () => void;
}

export const EmployeeSidebar: React.FC<EmployeeSidebarProps> = ({
  currentTab,
  myTicketSubTab,
  onSelectTab,
  onOpenDeviceSpecs,
  counts,
  isMobileOpen,
  onCloseMobile,
  onOpenLogout,
}) => {
  const { t, language } = useTranslation();
  const handleTabClick = (tab: string, subTab?: 'on_desk' | 'in_progress' | 'resolved') => {
    onSelectTab(tab, subTab);
    onCloseMobile?.();
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] h-full shadow-2xl bg-[#060e20] border-r border-[#3f4850]/40 flex flex-col p-2.5 pt-2 sm:pt-2.5 select-none shrink-0 overflow-y-auto transition-transform duration-250 ease-out ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
      } lg:translate-x-0 lg:pointer-events-auto lg:static lg:w-64 lg:h-full lg:z-auto lg:shadow-none`}
    >
      {/* Mobile Drawer Header */}
      <div className="lg:hidden flex items-center justify-between pb-3 mb-2 border-b border-[#3f4850]/40 px-1 pt-1">
        <div className="flex items-center gap-2 text-[#93ccff]">
          <span className="material-symbols-outlined text-[20px]">badge</span>
          <span className="font-headline font-bold text-xs uppercase tracking-wider text-[#dae2fd]">
            Menu Karyawan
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

      {/* Menu Navigasi Langsung di Kiri Atas */}
      <nav className="space-y-1">
        {/* 1. Dashboard IT */}
        <button
          onClick={() => handleTabClick('dashboard')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
            currentTab === 'dashboard'
              ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff] shadow-sm'
              : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
          }`}
        >
          <span className="material-symbols-outlined text-[19px]">space_dashboard</span>
          <div className="flex flex-col flex-1 leading-tight">
            <span>{t.nav.dashboard}</span>
            <span className="text-[10px] font-code text-[#89929b]">{language === 'en' ? 'Live Telemetry' : 'Monitoring Aktif'}</span>
          </div>
          {currentTab === 'dashboard' && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-ping"></span>
          )}
        </button>

        {/* 2. Tiket Baru */}
        <button
          onClick={() => handleTabClick('create_ticket')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
            currentTab === 'create_ticket'
              ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff] shadow-sm'
              : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
          }`}
        >
          <span className="material-symbols-outlined text-[19px]">add_circle</span>
          <div className="flex flex-col flex-1 leading-tight">
            <span>{t.nav.newTicket}</span>
            <span className="text-[10px] font-code text-[#89929b]">{language === 'en' ? 'AI-Assisted Intake' : 'Form Pelaporan AI-Assisted'}</span>
          </div>
        </button>

        {/* 3. Tiket Saya & 3 Sub-Status Breakdown */}
        <div className="space-y-1 pt-0.5">
          <button
            onClick={() => handleTabClick('my_tickets', myTicketSubTab || 'in_progress')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
              currentTab === 'my_tickets'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff]'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[19px]">confirmation_number</span>
              <span>{language === 'en' ? 'My Tickets' : 'Tiket Saya'}</span>
            </div>
            <span className="font-code text-[11px] bg-[#171f33] text-[#93ccff] px-1.5 py-0.2 rounded font-bold border border-[#3f4850]/50">
              {counts.totalMyTickets}
            </span>
          </button>

          {/* Sub-Status: On Desk, Dalam Pengerjaan, Selesai & Verifikasi */}
          <div className="ml-4 pl-3 border-l border-[#3f4850]/40 space-y-1 py-1">
            {/* On Desk */}
            <button
              onClick={() => handleTabClick('my_tickets', 'on_desk')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] font-label text-left transition-colors cursor-pointer ${
                currentTab === 'my_tickets' && myTicketSubTab === 'on_desk'
                  ? 'bg-[#3198dc]/20 text-[#93ccff] font-semibold border border-[#93ccff]/40 shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[15px] text-[#89929b]">schedule</span>
                <span>{language === 'en' ? 'On Desk' : 'On Desk'}</span>
              </div>
              <span className="font-code text-[10px] bg-[#171f33] text-[#bfc7d2] px-1.5 py-0.2 rounded">
                {counts.onDesk}
              </span>
            </button>

            {/* Dalam Pengerjaan */}
            <button
              onClick={() => handleTabClick('my_tickets', 'in_progress')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] font-label text-left transition-colors cursor-pointer ${
                currentTab === 'my_tickets' && myTicketSubTab === 'in_progress'
                  ? 'bg-[#3131c0]/30 text-[#c0c1ff] font-semibold border border-[#c0c1ff]/40 shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[15px] text-[#c0c1ff] animate-pulse">engineering</span>
                <span>{language === 'en' ? 'In Progress' : 'Dalam Pengerjaan'}</span>
              </div>
              <span className="inline-flex items-center gap-1 font-code text-[10px] text-[#68dba9] bg-[#25a475]/15 border border-[#68dba9]/30 px-1.5 py-0.2 rounded font-semibold">
                <span className="w-1 h-1 rounded-full bg-[#68dba9] pulse-dot"></span>
                {counts.inProgress}
              </span>
            </button>

            {/* Selesai & Verifikasi */}
            <button
              onClick={() => handleTabClick('my_tickets', 'resolved')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] font-label text-left transition-colors cursor-pointer ${
                currentTab === 'my_tickets' && myTicketSubTab === 'resolved'
                  ? 'bg-[#25a475]/20 text-[#68dba9] font-semibold border border-[#68dba9]/40 shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[15px] text-[#68dba9]">check_circle</span>
                <span>{language === 'en' ? 'Resolved & Review' : 'Selesai & Verifikasi'}</span>
              </div>
              <span className="font-code text-[10px] bg-[#171f33] text-[#68dba9] px-1.5 py-0.2 rounded font-semibold">
                {counts.resolved}
              </span>
            </button>
          </div>
        </div>

        {/* 4. Riwayat Tiket */}
        <button
          onClick={() => handleTabClick('ticket_history')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
            currentTab === 'ticket_history'
              ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff] shadow-sm'
              : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
          }`}
        >
          <span className="material-symbols-outlined text-[19px]">history</span>
          <div className="flex flex-col flex-1 leading-tight">
            <span>{t.nav.resolvedHistory}</span>
            <span className="text-[10px] font-code text-[#89929b]">{language === 'en' ? 'Audit & Sign-Off' : 'Arsip & Bukti Selesai'}</span>
          </div>
          <span className="font-code text-[10px] bg-[#171f33] text-[#68dba9] px-1.5 py-0.2 rounded font-semibold border border-[#3f4850]/30">
            {counts.history ?? 18}
          </span>
        </button>

        {/* 5. Solusi Mandiri */}
        <button
          onClick={() => handleTabClick('self_service')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
            currentTab === 'self_service'
              ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff]'
              : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
          }`}
        >
          <span className="material-symbols-outlined text-[19px]">menu_book</span>
          <div className="flex flex-col flex-1 leading-tight">
            <span>Solusi Mandiri (KB)</span>
            <span className="text-[10px] font-code text-[#89929b]">Panduan Masalah Harian</span>
          </div>
        </button>
      </nav>

      {/* Tombol Logout Khusus Mobile Drawer */}
      {onOpenLogout && (
        <div className="lg:hidden pt-3 mt-auto border-t border-[#3f4850]/40 px-1">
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
    </aside>
  );
};
