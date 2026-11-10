import React, { useState, useEffect } from 'react';
import { Ticket, UserRole } from '../../types/itsm';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  tickets: Ticket[];
  onSelectTicket: (ticket: Ticket) => void;
  onNavigateScreen: (screenId: string) => void;
  currentRole?: UserRole;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  tickets,
  onSelectTicket,
  onNavigateScreen,
  currentRole,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open handled by parent
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredTickets = tickets.filter(
    (t) =>
      t.referenceCode.toLowerCase().includes(query.toLowerCase()) ||
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.assetTag.toLowerCase().includes(query.toLowerCase()) ||
      t.submitterName.toLowerCase().includes(query.toLowerCase())
  );

  const quickNavItems = [
    { id: 'dashboard', label: 'Dashboard IT & Monitoring', icon: 'space_dashboard', portal: 'Karyawan' },
    { id: 'create_ticket', label: 'Buat Tiket Baru (Form Pelaporan)', icon: 'add_circle', portal: 'Karyawan' },
    { id: 'my_tickets_progress', label: 'Tiket Saya: Dalam Pengerjaan (2D Workbench Lab)', icon: 'engineering', portal: 'Karyawan' },
    { id: 'my_tickets_done', label: 'Tiket Saya: Selesai & Verifikasi Kasus', icon: 'task_alt', portal: 'Karyawan' },
    { id: 'ticket_history', label: 'Riwayat Tiket: Arsip Kasus & Tinjauan Selesai', icon: 'history', portal: 'Karyawan' },
    { id: 'tech_queue', label: 'Workspace Teknisi: Antrean Tiket Global', icon: 'inbox', portal: 'Teknisi' },
    { id: 'tech_create_ticket', label: 'Workspace Teknisi: Tiket Baru (Input Pelaporan Karyawan)', icon: 'add_circle', portal: 'Teknisi' },
    { id: 'tech_desk', label: 'Workspace Teknisi: Tiket On Desk & Planner', icon: 'desk', portal: 'Teknisi' },
    { id: 'tech_execution', label: 'Workspace Teknisi: Checklist Eksekusi & Bypass', icon: 'checklist', portal: 'Teknisi' },
    { id: 'tech_verification', label: 'Workspace Teknisi: Verifikasi 2-Tahap & Galeri Bukti', icon: 'verified', portal: 'Teknisi' },
    { id: 'tech_resolved', label: 'Workspace Teknisi: Riwayat Selesai & Closed Vault', icon: 'task_alt', portal: 'Teknisi' },
    { id: 'mgr_verification', label: 'Portal IT Manager: Verifikasi & Approval Tiket', icon: 'fact_check', portal: 'IT Manager' },
    { id: 'mgr_employee_db', label: 'Portal IT Manager: Database Karyawan (Google Admin Sync)', icon: 'badge', portal: 'IT Manager' },
    { id: 'mgr_digital_assets', label: 'Portal IT Manager: Database Aset Digital (Sandi Vault)', icon: 'key', portal: 'IT Manager' },
    { id: 'mgr_office_inventory', label: 'Portal IT Manager: Database Inventaris Kantor (CMDB IT × GA)', icon: 'inventory_2', portal: 'IT Manager' },
    { id: 'mgr_ecosystem_status', label: 'Portal IT Manager: Status Platform Ekosistem Enterprise', icon: 'hub', portal: 'IT Manager' },
    { id: 'ai_diagnostic', label: 'Peralatan: Diagnostik AI & RCA (Fitur Non-Aktif)', icon: 'psychology', portal: 'Teknisi' },
    { id: 'service_catalog', label: 'Peralatan: Katalog Layanan & GA Coordination', icon: 'dns', portal: 'Teknisi' },
    { id: 'automation_scripts', label: 'Peralatan: Skrip Otomasi & Runbook TTY', icon: 'terminal', portal: 'Teknisi' },
    { id: 'sla_monitor', label: 'Peralatan: Pemantau SLA & Radar Risiko', icon: 'timer', portal: 'Teknisi' },
    { id: 'ga_office_inventory', label: 'Portal GA / HC: Database Inventaris Kantor (CMDB IT × GA)', icon: 'inventory_2', portal: 'GA / HC' },
    { id: 'ga_employee_db', label: 'Portal GA / HC: Database Karyawan (Human Capital & Google Sync)', icon: 'badge', portal: 'GA / HC' },
    { id: 'ga_digital_assets', label: 'Portal GA / HC: Database Aset Digital (Sandi Vault & Lisensi)', icon: 'key', portal: 'GA / HC' },
  ];

  const targetPortal =
    currentRole === 'EMPLOYEE'
      ? 'Karyawan'
      : currentRole === 'IT_MANAGER'
      ? 'IT Manager'
      : currentRole === 'GENERAL_AFFAIRS'
      ? 'GA / HC'
      : currentRole === 'TECHNICIAN'
      ? 'Teknisi'
      : null;
  const filteredNavItems = quickNavItems
    .filter((item) => (targetPortal ? item.portal === targetPortal : true))
    .filter(
      (item) =>
        item.label.toLowerCase().includes(query.toLowerCase()) ||
        item.portal.toLowerCase().includes(query.toLowerCase())
    );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-[#060e20]/80 backdrop-blur-md">
      <div
        className="w-full max-w-2xl bg-[#131b2e]/90 backdrop-blur-xl border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[#3f4850]/50 bg-[#0b1326]/85 backdrop-blur-md">
          <span className="material-symbols-outlined text-[#93ccff] text-[22px] mr-3">search</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari ID tiket, serial aset, masalah, atau buka modul..."
            className="w-full bg-transparent border-0 text-[#dae2fd] placeholder-[#89929b] text-sm focus:outline-none focus:ring-0 font-body"
            autoFocus
          />
          <kbd className="px-2 py-0.5 rounded bg-[#222a3d] border border-[#3f4850] text-[#bfc7d2] font-code text-[11px]">
            ESC
          </kbd>
        </div>

        {/* Search Results / Quick Jumps */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {/* Matching Tickets */}
          {filteredTickets.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-[10px] font-code font-bold uppercase tracking-wider text-[#89929b]">
                Tiket ITSM Ditemukan ({filteredTickets.length})
              </p>
              <div className="space-y-1">
                {filteredTickets.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      onSelectTicket(t);
                      onClose();
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-[#171f33]/70 hover:bg-[#222a3d] border border-[#3f4850]/30 hover:border-[#93ccff]/40 flex items-center justify-between gap-3 transition-colors group"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-code text-xs font-bold text-[#93ccff]">{t.referenceCode}</span>
                        <span
                          className={`text-[10px] font-code px-1.5 py-0.2 rounded font-semibold ${
                            t.priority === 'P1'
                              ? 'bg-[#93000a]/50 text-[#ffb4ab] border border-[#93000a]'
                              : 'bg-[#3198dc]/20 text-[#93ccff]'
                          }`}
                        >
                          {t.priorityLabel}
                        </span>
                        <span className="text-[11px] font-body text-[#89929b] truncate">{t.assetTag}</span>
                      </div>
                      <p className="font-body text-xs font-medium text-[#dae2fd] group-hover:text-[#93ccff] truncate">
                        {t.title}
                      </p>
                    </div>
                    <span className="text-xs font-code text-[#68dba9] shrink-0 font-semibold">{t.statusLabel}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Module Navigation */}
          <div>
            <p className="px-2 pb-1.5 text-[10px] font-code font-bold uppercase tracking-wider text-[#89929b]">
              Pintasan Modul & Layar
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {filteredNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigateScreen(item.id);
                    onClose();
                  }}
                  className="text-left p-2 rounded-lg hover:bg-[#222a3d] text-[#dae2fd] text-xs font-label flex items-center gap-2.5 border border-transparent hover:border-[#3f4850]/40 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#93ccff]">{item.icon}</span>
                  <div className="truncate">
                    <span className="block truncate font-medium">{item.label}</span>
                    <span className="text-[10px] text-[#89929b] font-code">{item.portal}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2.5 bg-[#0b1326] border-t border-[#3f4850]/40 flex items-center justify-between text-[11px] text-[#89929b] font-code">
          <span>IT Labs Command Omnibox</span>
          <span>Tekan ↵ untuk memilih • ESC untuk tutup</span>
        </div>
      </div>
    </div>
  );
};
