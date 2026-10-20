import React from 'react';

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
}

export const EmployeeSidebar: React.FC<EmployeeSidebarProps> = ({
  currentTab,
  myTicketSubTab,
  onSelectTab,
  onOpenDeviceSpecs,
  counts,
}) => {
  return (
    <aside className="w-64 bg-[#060e20] border-r border-[#3f4850]/30 flex flex-col p-2.5 pt-2.5 select-none shrink-0 sticky top-16 self-start h-[calc(100vh-4rem)] overflow-y-auto">
      {/* Menu Navigasi Langsung di Kiri Atas (tanpa spasi kosong / placeholder) */}
      <nav className="space-y-1">
        {/* 1. Dashboard IT */}
        <button
          onClick={() => onSelectTab('dashboard')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
            currentTab === 'dashboard'
              ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff] shadow-sm'
              : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
          }`}
        >
          <span className="material-symbols-outlined text-[19px]">space_dashboard</span>
          <div className="flex flex-col flex-1 leading-tight">
            <span>Dashboard IT</span>
            <span className="text-[10px] font-code text-[#89929b]">Monitoring Aktif</span>
          </div>
          {currentTab === 'dashboard' && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-ping"></span>
          )}
        </button>

        {/* 2. Tiket Baru */}
        <button
          onClick={() => onSelectTab('create_ticket')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
            currentTab === 'create_ticket'
              ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff] shadow-sm'
              : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
          }`}
        >
          <span className="material-symbols-outlined text-[19px]">add_circle</span>
          <div className="flex flex-col flex-1 leading-tight">
            <span>Tiket Baru</span>
            <span className="text-[10px] font-code text-[#89929b]">Form Pelaporan AI-Assisted</span>
          </div>
        </button>

        {/* 3. Tiket Saya & 3 Sub-Status Breakdown */}
        <div className="space-y-1 pt-0.5">
          <button
            onClick={() => onSelectTab('my_tickets', myTicketSubTab || 'in_progress')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
              currentTab === 'my_tickets'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff]'
                : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[19px]">confirmation_number</span>
              <span>Tiket Saya</span>
            </div>
            <span className="font-code text-[11px] bg-[#171f33] text-[#93ccff] px-1.5 py-0.2 rounded font-bold border border-[#3f4850]/50">
              {counts.totalMyTickets}
            </span>
          </button>

          {/* Sub-Status: On Desk, Dalam Pengerjaan, Selesai & Verifikasi */}
          <div className="ml-4 pl-3 border-l border-[#3f4850]/40 space-y-1 py-1">
            {/* On Desk */}
            <button
              onClick={() => onSelectTab('my_tickets', 'on_desk')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] font-label text-left transition-colors cursor-pointer ${
                currentTab === 'my_tickets' && myTicketSubTab === 'on_desk'
                  ? 'bg-[#3198dc]/20 text-[#93ccff] font-semibold border border-[#93ccff]/40 shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[15px] text-[#89929b]">schedule</span>
                <span>On Desk</span>
              </div>
              <span className="font-code text-[10px] bg-[#171f33] text-[#bfc7d2] px-1.5 py-0.2 rounded">
                {counts.onDesk}
              </span>
            </button>

            {/* Dalam Pengerjaan */}
            <button
              onClick={() => onSelectTab('my_tickets', 'in_progress')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] font-label text-left transition-colors cursor-pointer ${
                currentTab === 'my_tickets' && myTicketSubTab === 'in_progress'
                  ? 'bg-[#3131c0]/30 text-[#c0c1ff] font-semibold border border-[#c0c1ff]/40 shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[15px] text-[#c0c1ff] animate-pulse">engineering</span>
                <span>Dalam Pengerjaan</span>
              </div>
              <span className="inline-flex items-center gap-1 font-code text-[10px] text-[#68dba9] bg-[#25a475]/15 border border-[#68dba9]/30 px-1.5 py-0.2 rounded font-semibold">
                <span className="w-1 h-1 rounded-full bg-[#68dba9] pulse-dot"></span>
                {counts.inProgress}
              </span>
            </button>

            {/* Selesai & Verifikasi */}
            <button
              onClick={() => onSelectTab('my_tickets', 'resolved')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] font-label text-left transition-colors cursor-pointer ${
                currentTab === 'my_tickets' && myTicketSubTab === 'resolved'
                  ? 'bg-[#25a475]/20 text-[#68dba9] font-semibold border border-[#68dba9]/40 shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[15px] text-[#68dba9]">check_circle</span>
                <span>Selesai & Verifikasi</span>
              </div>
              <span className="font-code text-[10px] bg-[#171f33] text-[#68dba9] px-1.5 py-0.2 rounded font-semibold">
                {counts.resolved}
              </span>
            </button>
          </div>
        </div>

        {/* 4. Riwayat Tiket */}
        <button
          onClick={() => onSelectTab('ticket_history')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-label text-left transition-all cursor-pointer ${
            currentTab === 'ticket_history'
              ? 'bg-[#222a3d] text-[#93ccff] font-semibold border-l-2 border-[#93ccff] shadow-sm'
              : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#131b2e]'
          }`}
        >
          <span className="material-symbols-outlined text-[19px]">history</span>
          <div className="flex flex-col flex-1 leading-tight">
            <span>Riwayat Tiket</span>
            <span className="text-[10px] font-code text-[#89929b]">Arsip & Tinjau Kasus Selesai</span>
          </div>
          <span className="font-code text-[10px] bg-[#171f33] text-[#68dba9] px-1.5 py-0.2 rounded font-semibold border border-[#3f4850]/30">
            {counts.history ?? 18}
          </span>
        </button>

        {/* 5. Solusi Mandiri */}
        <button
          onClick={() => onSelectTab('self_service')}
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
    </aside>
  );
};
