import React, { useState, useEffect } from 'react';
import { Ticket, DeviceSpecification } from '../../types/itsm';
import { DeviceSpecificationModal } from '../common/DeviceSpecificationModal';
import { OnDeskTicketDetailModal } from './OnDeskTicketDetailModal';
import { TicketIntakeDocketPrintModal } from '../common/TicketIntakeDocketPrintModal';
import { getDeviceSpecification } from '../../utils/deviceSpecsHelper';
import { openTechnicianWhatsApp } from '../../utils/whatsappHelper';

interface MyTicketsViewProps {
  initialSubTab?: 'on_desk' | 'in_progress' | 'resolved';
  tickets: Ticket[];
  onOpenCreateTicket: () => void;
  onSelectTicket: (ticket: Ticket) => void;
  onRefresh: () => void;
  onSubTabChange?: (subTab: 'on_desk' | 'in_progress' | 'resolved') => void;
  onResolveTicket?: (ticketId: string, rating: number, feedback: string) => void;
  onReopenTicket?: (ticketId: string, reason: string) => void;
  onFinalCloseTicket?: (ticketId: string) => void;
  onNavigateToHistory?: () => void;
}

export const MyTicketsView: React.FC<MyTicketsViewProps> = ({
  initialSubTab = 'in_progress',
  tickets,
  onOpenCreateTicket,
  onSelectTicket,
  onRefresh,
  onSubTabChange,
  onResolveTicket,
  onReopenTicket,
  onFinalCloseTicket,
  onNavigateToHistory,
}) => {
  const [subTab, setSubTab] = useState<'on_desk' | 'in_progress' | 'resolved'>(initialSubTab);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const handleSubTabClick = (tab: 'on_desk' | 'in_progress' | 'resolved') => {
    setSubTab(tab);
    if (onSubTabChange) onSubTabChange(tab);
  };

  const [inProgressCarouselIndex, setInProgressCarouselIndex] = useState(0);
  const [resolvedCarouselIndex, setResolvedCarouselIndex] = useState(0);
  const [resolutionChoice, setResolutionChoice] = useState<'resolved' | 'reopen'>('resolved');
  const [starRating, setStarRating] = useState(5);
  const [ratingFeedback, setRatingFeedback] = useState('');
  const [sameDeviceChoice, setSameDeviceChoice] = useState<'same_issue' | 'diff_issue'>('same_issue');
  const [reopenDetail, setReopenDetail] = useState('');
  const [showResolveSuccess, setShowResolveSuccess] = useState(false);
  const [specModalOpen, setSpecModalOpen] = useState(false);
  const [activeSpec, setActiveSpec] = useState<DeviceSpecification | undefined>(undefined);
  const [activeRefCode, setActiveRefCode] = useState<string | undefined>(undefined);

  // States for On-Desk Ticket Detail Overlay & IT Ticket Docket Print Modal
  const [selectedOnDeskTicket, setSelectedOnDeskTicket] = useState<Ticket | null>(null);
  const [isDocketPrintOpen, setIsDocketPrintOpen] = useState(false);
  const [ticketForDocketPrint, setTicketForDocketPrint] = useState<Ticket | null>(null);

  const handleOpenSpec = (t: Ticket) => {
    setActiveSpec(t.deviceSpecs || getDeviceSpecification(t.device, t.assetTag));
    setActiveRefCode(t.referenceCode);
    setSpecModalOpen(true);
  };

  // Dynamic ticket filtering from actual tickets prop
  const onDeskTickets = tickets.filter((t) => t.status === 'ON_DESK');
  const inProgressTickets = tickets.filter((t) => t.status === 'IN_PROGRESS');
  const resolvedTickets = tickets.filter(
    (t) => t.status === 'UNDER_VERIFICATION' && !t.isFinalClosed
  );

  const activeInProgressTicket =
    inProgressTickets[inProgressCarouselIndex] || inProgressTickets[0] || null;

  const activeResolvedTicket =
    resolvedTickets[resolvedCarouselIndex] || resolvedTickets[0] || null;

  const handleResolveSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeResolvedTicket) return;
    if (onResolveTicket) {
      onResolveTicket(activeResolvedTicket.id, starRating, ratingFeedback);
    }
    if (onFinalCloseTicket) {
      onFinalCloseTicket(activeResolvedTicket.id);
    }
    setShowResolveSuccess(true);
    if (onNavigateToHistory) {
      onNavigateToHistory();
    }
  };

  const handleReopenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeResolvedTicket) return;
    if (!reopenDetail.trim()) {
      alert('Mohon cantumkan deskripsi detail kendala sebelum mengirim.');
      return;
    }
    if (onReopenTicket) {
      onReopenTicket(activeResolvedTicket.id, reopenDetail);
    }
    alert(
      `Permintaan tindak lanjut terkirim ke meja kerja teknisi ${activeResolvedTicket.technicianName} untuk unit ${activeResolvedTicket.device}.`
    );
    setReopenDetail('');
    setResolutionChoice('resolved');
    setSubTab('in_progress');
    if (onSubTabChange) onSubTabChange('in_progress');
  };

  return (
    <div className="space-y-3.5 sm:space-y-6">
      {/* 1. Header Halaman */}
      <div className="space-y-2.5 sm:space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-4 border-b border-[#3f4850]/40 pb-3 sm:pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
              <span className="px-2 py-0.5 rounded font-code text-[10px] sm:text-[11px] font-semibold bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30">
                CLIENT PORTAL
              </span>
              <span className="text-[#3f4850] text-xs">•</span>
              <span className="font-body text-[11px] sm:text-xs text-[#bfc7d2]">Zona Layanan IT Helpdesk FinOps</span>
              <span className="text-[#3f4850] text-xs">•</span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#3131c0]/30 border border-[#c0c1ff]/40 text-[#c0c1ff] font-code text-[10px] sm:text-[11px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c0c1ff] animate-ping"></span>
                Live Tracking Mode
              </span>
            </div>
            <h2 className="font-headline font-bold text-lg sm:text-2xl text-[#dae2fd] mt-1">Tiket Saya (My IT Tickets)</h2>
            <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] max-w-3xl mt-0.5">
              Pantau status penanganan kendala perangkat kerja Anda, riwayat pengerjaan teknisi, dan konfirmasi penyelesaian kasus secara transparan.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={onRefresh}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/40 text-[#dae2fd] font-label text-[11px] sm:text-xs transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] sm:text-base text-[#93ccff]">sync</span>
              <span>Refresh Status</span>
            </button>
            <button
              onClick={onOpenCreateTicket}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] font-headline text-[11px] sm:text-xs font-bold shadow-sm transition-transform active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] sm:text-base font-bold">add_task</span>
              <span>Buat Tiket Baru</span>
            </button>
          </div>
        </div>

        {/* 3 Sub-Tabs Navigation */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 pt-0.5 sm:pt-1">
          <div className="flex p-1 rounded-lg sm:rounded-xl bg-[#060e20] border border-[#3f4850]/50 gap-1 overflow-x-auto no-scrollbar scrollbar-none max-w-full min-w-0" role="tablist">
            {/* Tab 1: On Desk */}
            <button
              onClick={() => handleSubTabClick('on_desk')}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-md sm:rounded-lg font-headline text-[11px] sm:text-xs transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                subTab === 'on_desk'
                  ? 'bg-[#3198dc] text-[#002c47] font-bold shadow-md border border-[#93ccff]/40'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#222a3d]/60 font-medium'
              }`}
            >
              <span className="material-symbols-outlined text-[14px] sm:text-sm">hourglass_top</span>
              <span>On Desk</span>
              <span className="ml-0.5 sm:ml-1 px-1.5 py-0.2 rounded font-code text-[10px] sm:text-[11px] bg-[#002c47]/20 font-bold">
                {onDeskTickets.length}
              </span>
            </button>

            {/* Tab 2: Dalam Pengerjaan */}
            <button
              onClick={() => handleSubTabClick('in_progress')}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-md sm:rounded-lg font-headline text-[11px] sm:text-xs transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                subTab === 'in_progress'
                  ? 'bg-[#3198dc] text-[#002c47] font-bold shadow-md border border-[#93ccff]/40'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#222a3d]/60 font-medium'
              }`}
            >
              <span className="material-symbols-outlined text-[14px] sm:text-sm">build_circle</span>
              <span>Dalam Pengerjaan</span>
              <span className="ml-0.5 sm:ml-1 px-1.5 sm:px-2 py-0.5 rounded font-code text-[10px] sm:text-[11px] bg-[#3131c0] text-[#dae2fd] font-bold border border-[#c0c1ff]/30 shadow-sm">
                {inProgressTickets.length} Berjalan
              </span>
            </button>

            {/* Tab 3: Selesai */}
            <button
              onClick={() => handleSubTabClick('resolved')}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-md sm:rounded-lg font-headline text-[11px] sm:text-xs transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                subTab === 'resolved'
                  ? 'bg-[#25a475] text-[#00311f] font-bold shadow-md border border-[#68dba9]/40'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#222a3d]/60 font-medium'
              }`}
            >
              <span className="material-symbols-outlined text-[14px] sm:text-sm">task_alt</span>
              <span>Selesai</span>
              <span className="ml-0.5 sm:ml-1 px-1.5 py-0.2 rounded font-code text-[10px] sm:text-[11px] bg-[#00311f]/20 font-bold">
                {resolvedTickets.length}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select className="bg-[#131b2e] border border-[#3f4850]/50 text-[#dae2fd] font-label text-[11px] sm:text-xs rounded-lg py-1.5 pl-2.5 pr-7 outline-none">
              <option value="all">Semua Kategori (Hardware, Software, Akses)</option>
              <option value="hw">Hardware & Jaringan</option>
              <option value="sw">Software Korporat</option>
              <option value="access">Hak Akses & Token</option>
            </select>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* SUB-TAB 1: ON DESK (SCREEN_16)                                  */}
      {/* ============================================================== */}
      {subTab === 'on_desk' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl bg-[#131b2e]/90 border border-[#3f4850]/40 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff]">
                <span className="material-symbols-outlined">inbox</span>
              </div>
              <div>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Daftar Tiket On Desk - Menunggu Alokasi & Verifikasi Awal Teknisi
                </h3>
                <p className="font-body text-xs text-[#bfc7d2]">
                  {onDeskTickets.length} laporan tercatat dalam antrean triage IT Labs. Verifikasi CMDB otomatis aktif.
                </p>
              </div>
            </div>
            <div className="mt-3 sm:mt-0 flex items-center gap-2">
              <span className="font-code text-xs text-[#89929b]">Rata-rata Respon On-Desk:</span>
              <span className="font-code text-xs font-semibold text-[#68dba9] px-2 py-0.5 rounded bg-[#25a475]/20 border border-[#68dba9]/30">
                18 Menit
              </span>
            </div>
          </div>

          {/* Alert Banner Butuh Klarifikasi Klien */}
          {onDeskTickets.some((t) => t.clarificationRequest && !t.clarificationRequest.isResolved) && (
            <div className="p-4 rounded-xl bg-[#2a1708] border border-[#ffb870]/50 flex items-start justify-between gap-3 shadow-lg">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#e06d00]/25 text-[#ffb870] flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-xl">contact_support</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-headline font-bold text-xs text-[#ffb870]">
                      Perhatian: Tim IT Labs Memerlukan Klarifikasi Tambahan
                    </span>
                    <span className="font-code text-[10px] text-[#89929b]">Action Required</span>
                  </div>
                  <p className="font-body text-xs text-[#dae2fd]">
                    {onDeskTickets.find((t) => t.clarificationRequest && !t.clarificationRequest.isResolved)?.clarificationRequest?.message}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  const target = onDeskTickets.find((t) => t.clarificationRequest && !t.clarificationRequest.isResolved);
                  if (target) {
                    setSelectedOnDeskTicket(target);
                    onSelectTicket(target);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-[#e06d00] hover:bg-[#b85600] text-white font-headline text-xs font-semibold shadow-sm transition-all shrink-0 cursor-pointer"
              >
                Buka Tiket
              </button>
            </div>
          )}

          {/* On-Desk Table or Empty State */}
          {onDeskTickets.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#131b2e] border border-[#3f4850]/40 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#3198dc]/15 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] mx-auto shadow-sm">
                <span className="material-symbols-outlined text-3xl">inbox</span>
              </div>
              <div className="space-y-1">
                <h3 className="font-headline font-bold text-lg text-[#dae2fd]">
                  Belum Ada Tiket dalam Antrean On-Desk
                </h3>
                <p className="font-body text-xs text-[#bfc7d2] max-w-lg mx-auto">
                  Seluruh tiket yang Anda buat akan masuk ke antrean awal ini sebelum ditugaskan dan dikerjakan oleh teknisi IT Helpdesk.
                </p>
              </div>
              <div className="flex justify-center pt-2">
                <button
                  onClick={onOpenCreateTicket}
                  className="px-4 py-2 rounded-xl bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] hover:text-white font-headline text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">add_task</span>
                  <span>+ Buat Tiket Baru Sekarang</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#3f4850]/40 bg-[#171f33] shadow-sm">
              <table className="w-full text-left border-collapse font-body text-xs">
                <thead>
                  <tr className="border-b border-[#3f4850]/50 bg-[#131b2e] font-code text-[11px] text-[#89929b]">
                    <th className="py-3 px-4 font-semibold">ID TIKET & TANGGAL</th>
                    <th className="py-3 px-4 font-semibold">JUDUL KENDALA & RINGKASAN</th>
                    <th className="py-3 px-4 font-semibold">KATEGORI BANTUAN</th>
                    <th className="py-3 px-4 font-semibold">PERANGKAT & ASSET TAG</th>
                    <th className="py-3 px-4 font-semibold">URGENSI & SLA</th>
                    <th className="py-3 px-4 font-semibold">STATUS ON DESK</th>
                    <th className="py-3 px-4 font-semibold text-right">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#3f4850]/30">
                  {onDeskTickets.map((t) => (
                    <tr key={t.id} className="hover:bg-[#222a3d]/50 transition-colors group">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-code font-bold text-xs text-[#93ccff]">{t.referenceCode}</span>
                        <div className="text-[10px] text-[#89929b] font-code">{t.createdAt}</div>
                      </td>
                      <td className="py-3.5 px-4 min-w-[240px]">
                        <p className="font-headline font-semibold text-[#dae2fd] text-xs group-hover:text-[#93ccff] transition-colors">
                          {t.title}
                        </p>
                        <p className="text-[11px] text-[#bfc7d2] line-clamp-1">{t.description}</p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#222a3d] border border-[#3f4850]/50 text-[11px] font-label text-[#dae2fd]">
                          <span className="material-symbols-outlined text-xs text-[#93ccff]">memory</span>
                          {t.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="text-xs font-semibold text-[#dae2fd]">{t.device}</div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="font-code text-[10px] text-[#bfc7d2] bg-[#222a3d] px-1.5 py-0.5 rounded border border-[#3f4850]/40">
                            {t.assetTag}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenSpec(t)}
                            className="inline-flex items-center gap-0.5 text-[10px] font-code text-[#93ccff] hover:underline bg-[#3198dc]/15 px-1.5 py-0.5 rounded border border-[#93ccff]/30 cursor-pointer"
                            title="Buka Diagnostik Hardware (DxDiag / CPU-Z / System Info / Neofetch)"
                          >
                            <span className="material-symbols-outlined text-[11px]">memory</span>
                            <span>{t.deviceSpecs?.toolName.split(' ')[0] || (t.device.toLowerCase().includes('android') ? 'CPU-Z' : t.device.toLowerCase().includes('mac') || t.device.toLowerCase().includes('apple') ? 'Mac' : t.device.toLowerCase().includes('iphone') ? 'iOS' : t.device.toLowerCase().includes('linux') ? 'Linux' : 'DxDiag')}</span>
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#93000a]/20 border border-[#ffb4ab]/30 text-[#ffb4ab] font-code text-[11px] font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab]"></span>
                          {t.priorityLabel} [&lt; {t.slaTargetMinutes}m]
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {t.clarificationRequest && !t.clarificationRequest.isResolved ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e06d00]/20 border border-[#ffb870]/40 text-[#ffb870] font-label text-[11px]">
                            <span className="material-symbols-outlined text-[13px]">contact_support</span>
                            Butuh Klarifikasi Klien
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#222a3d] border border-[#93ccff]/40 text-[#93ccff] font-label text-[11px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#93ccff] animate-pulse"></span>
                            Menunggu Penugasan
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOnDeskTicket(t);
                              onSelectTicket(t);
                            }}
                            className="px-2.5 py-1 rounded bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer active:scale-95"
                          >
                            <span className="material-symbols-outlined text-[14px] text-[#93ccff]">visibility</span>
                            <span>Lihat Detail</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTicketForDocketPrint(t);
                              setIsDocketPrintOpen(true);
                            }}
                            className="p-1 rounded bg-[#222a3d] hover:bg-[#3198dc]/30 border border-[#3f4850]/50 text-[#93ccff] hover:text-white transition-colors cursor-pointer active:scale-95 flex items-center justify-center"
                            title="Cetak Tiket IT / Struk Transaksi & Work Order (PDF)"
                          >
                            <span className="material-symbols-outlined text-[15px]">print</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ============================================================== */}
      {/* SUB-TAB 2: DALAM PENGERJAAN (SCREEN_15)                          */}
      {/* ============================================================== */}
      {subTab === 'in_progress' && (
        <section className="space-y-6">
          {inProgressTickets.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#131b2e] border border-[#3f4850]/40 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#3198dc]/15 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] mx-auto shadow-sm">
                <span className="material-symbols-outlined text-3xl">task_alt</span>
              </div>
              <div className="space-y-1">
                <h3 className="font-headline font-bold text-lg text-[#dae2fd]">
                  Tidak Ada Tiket yang Sedang Dikerjakan Saat Ini
                </h3>
                <p className="font-body text-xs text-[#bfc7d2] max-w-lg mx-auto">
                  Semua penanganan teknisi telah tuntas dan siap Anda verifikasi, atau tiket baru Anda masih berada dalam antrean On Desk menunggu persetujuan alur kerja.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => handleSubTabClick('resolved')}
                  className="px-4 py-2 rounded-xl bg-[#25a475] hover:bg-[#1f8760] text-white font-headline text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">verified</span>
                  <span>Tinjau Tiket Selesai & Verifikasi ({resolvedTickets.length})</span>
                </button>
                <button
                  onClick={() => handleSubTabClick('on_desk')}
                  className="px-4 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">hourglass_top</span>
                  <span>Periksa Antrean On Desk ({onDeskTickets.length})</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Coverflow Carousel */}
              <div className="p-4 md:p-5 rounded-2xl bg-[#060e20] border border-[#3f4850]/50 shadow-md space-y-4 overflow-hidden relative">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#3f4850]/30">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#c0c1ff] text-xl">view_carousel</span>
                      <h3 className="font-headline font-bold text-sm text-[#dae2fd]">Carousel Tiket Aktif Anda</h3>
                      <span className="px-2 py-0.5 rounded-full font-code text-[11px] bg-[#3131c0]/30 text-[#c0c1ff] border border-[#c0c1ff]/30 font-semibold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#c0c1ff] animate-pulse"></span>
                        Tiket {inProgressCarouselIndex + 1} dari {inProgressTickets.length} Sedang Diproses
                      </span>
                    </div>
                    <p className="font-body text-xs text-[#89929b]">
                      Pilih kartu tiket di carousel untuk beralih detail inspeksi lab secara langsung.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <div className="flex items-center bg-[#222a3d] rounded-lg p-0.5 border border-[#3f4850]/40 shadow-sm">
                      <button
                        onClick={() =>
                          setInProgressCarouselIndex(
                            (prev) => (prev - 1 + inProgressTickets.length) % inProgressTickets.length
                          )
                        }
                        className="p-1.5 rounded-md hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#dae2fd] transition-colors cursor-pointer"
                        title="Tiket Sebelumnya"
                      >
                        <span className="material-symbols-outlined text-base">chevron_left</span>
                      </button>
                      <span className="px-2 font-code text-xs text-[#dae2fd] font-semibold">
                        {inProgressCarouselIndex + 1} / {inProgressTickets.length}
                      </span>
                      <button
                        onClick={() =>
                          setInProgressCarouselIndex((prev) => (prev + 1) % inProgressTickets.length)
                        }
                        className="p-1.5 rounded-md hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#dae2fd] transition-colors cursor-pointer"
                        title="Tiket Selanjutnya"
                      >
                        <span className="material-symbols-outlined text-base">chevron_right</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Dynamic Cards Carousel Track */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {inProgressTickets.map((card, i) => (
                    <div
                      key={card.id}
                      onClick={() => {
                        setInProgressCarouselIndex(i);
                        onSelectTicket(card);
                      }}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                        inProgressCarouselIndex === i
                          ? 'border-2 border-[#93ccff] bg-[#3198dc]/20 shadow-lg ring-1 ring-[#93ccff]/40'
                          : 'border-[#3f4850]/40 bg-[#131b2e]/70 hover:border-[#89929b] opacity-80 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-code text-xs font-bold text-[#93ccff]">{card.referenceCode}</span>
                        <span
                          className={`text-[10px] font-code px-2 py-0.5 rounded font-bold ${
                            inProgressCarouselIndex === i
                              ? 'bg-[#93ccff] text-[#003351]'
                              : 'bg-[#222a3d] text-[#bfc7d2]'
                          }`}
                        >
                          {card.priorityLabel}
                        </span>
                      </div>
                      <h4 className="font-headline font-semibold text-xs text-[#dae2fd] truncate">{card.title}</h4>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#3f4850]/30 font-code text-[11px] text-[#89929b]">
                        <span className="truncate max-w-[140px]">{card.technicianName}</span>
                        <span className="text-[#68dba9] font-bold">Progress: {card.progressPercent || 65}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Ticket Banner */}
              {activeInProgressTicket && (
                <>
                  <div className="p-5 rounded-2xl bg-[#131b2e]/95 border border-[#93ccff]/40 backdrop-blur-md shadow-lg space-y-4">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded font-code text-xs font-bold bg-[#3131c0]/50 text-[#c0c1ff] border border-[#c0c1ff]/50 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#c0c1ff] animate-ping"></span>
                            AKTIF DIKERJAKAN
                          </span>
                          <span className="font-code text-sm text-[#93ccff] font-bold">
                            {activeInProgressTicket.referenceCode}
                          </span>
                          <span className="text-[#3f4850]">•</span>
                          <span className="font-code text-xs text-[#bfc7d2] bg-[#222a3d] px-2 py-0.5 rounded border border-[#3f4850]/40 inline-flex items-center gap-1.5">
                            <span>S/N: {activeInProgressTicket.assetTag} ({activeInProgressTicket.device})</span>
                            <button
                              type="button"
                              onClick={() => handleOpenSpec(activeInProgressTicket)}
                              className="text-[10px] text-[#93ccff] hover:underline flex items-center gap-0.5 font-code ml-1 bg-[#3198dc]/20 px-1.5 py-0.5 rounded border border-[#93ccff]/30 cursor-pointer"
                              title="Buka Diagnostik Hardware (DxDiag / CPU-Z / Specs)"
                            >
                              <span className="material-symbols-outlined text-[12px]">memory</span>
                              <span>{activeInProgressTicket.deviceSpecs?.toolName.split(' ')[0] || (activeInProgressTicket.device.toLowerCase().includes('android') ? 'CPU-Z' : activeInProgressTicket.device.toLowerCase().includes('mac') ? 'Mac' : activeInProgressTicket.device.toLowerCase().includes('iphone') ? 'iOS' : activeInProgressTicket.device.toLowerCase().includes('linux') ? 'Linux' : 'DxDiag')}</span>
                            </button>
                          </span>
                          <span className="text-[#3f4850]">•</span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#93000a]/30 border border-[#ffb4ab]/40 text-[#ffb4ab] font-code text-xs font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab] animate-ping"></span>
                            {activeInProgressTicket.priorityLabel}
                          </span>
                        </div>
                        <h3 className="font-headline font-bold text-lg md:text-xl text-[#dae2fd]">
                          {activeInProgressTicket.referenceCode}: {activeInProgressTicket.title}
                        </h3>
                        <p className="font-body text-xs text-[#bfc7d2] max-w-4xl">
                          {activeInProgressTicket.description}
                        </p>
                      </div>

                      {/* Target SLA Countdown */}
                      <div className="flex flex-col items-end p-3.5 rounded-xl bg-[#060e20] border border-[#3f4850]/50 min-w-[200px]">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[#68dba9] text-base">alarm</span>
                          <span className="font-code text-xs text-[#89929b]">Target SLA Countdown:</span>
                        </div>
                        <div className="font-headline text-xl font-extrabold text-[#68dba9] tracking-tight mt-0.5">
                          {activeInProgressTicket.slaTargetFormatted || '01 Jam 24 Menit'}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] font-code text-[#68dba9] mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span>
                          <span>Status: On Track</span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Action Intercom */}
                    <div className="pt-3 border-t border-[#3f4850]/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#3131c0]/40 border border-[#c0c1ff]/60 flex items-center justify-center font-bold text-[#c0c1ff] text-sm shadow-inner">
                          {activeInProgressTicket.technicianAvatar || 'IT'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-headline text-xs font-bold text-[#dae2fd]">
                              {activeInProgressTicket.technicianName}
                            </span>
                            <span className="text-[10px] font-code px-1.5 py-0.2 rounded bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30">
                              {activeInProgressTicket.technicianRole}
                            </span>
                          </div>
                          <p className="font-code text-[11px] text-[#89929b]">
                            {activeInProgressTicket.benchStation || 'IT Labs Lt. 1 Workbench #04'} •{' '}
                            <span className="text-[#68dba9] font-medium">Sedang Aktif di Meja Kerja</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openTechnicianWhatsApp(activeInProgressTicket)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25d366]/15 hover:bg-[#25d366] text-[#25d366] hover:text-[#003814] border border-[#25d366]/40 font-headline text-xs font-semibold transition-all active:scale-95 cursor-pointer shadow-sm"
                          title="Buka obrolan WhatsApp langsung dengan teknisi yang menangani tiket ini"
                        >
                          <span className="material-symbols-outlined text-sm">chat</span>
                          <span>Hubungi Teknisi via WhatsApp</span>
                        </button>
                        <button
                          onClick={() =>
                            alert(
                              `Permintaan update status cepat untuk ${activeInProgressTicket.referenceCode} telah dikirim ke monitor teknisi.`
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm text-[#c0c1ff]">bolt</span>
                          <span>Minta Update Status</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 2D ANIMATED HARDWARE WORKBENCH SVG CANVAS */}
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#060e20] via-[#131b2e] to-[#171f33] border border-[#3f4850]/50 p-5 md:p-6 shadow-2xl">
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#3131c0]/25 border border-[#c0c1ff]/50 text-[#c0c1ff] font-headline text-xs font-bold shadow-sm">
                        <span className="material-symbols-outlined text-base">precision_manufacturing</span>
                        <span>LIVE FIX IN PROGRESS: Inspeksi & Diagnostic Testing</span>
                      </div>
                      <div className="flex items-center gap-3 font-code text-xs">
                        <span className="text-[#89929b] flex items-center gap-1.5 bg-[#222a3d] px-2 py-0.5 rounded border border-[#3f4850]/40">
                          <span className="w-2 h-2 rounded-full bg-[#68dba9]"></span>
                          Sensor ESD: <strong className="text-[#dae2fd]">Active Safe</strong>
                        </span>
                        <span className="text-[#89929b] flex items-center gap-1.5 bg-[#222a3d] px-2 py-0.5 rounded border border-[#3f4850]/40">
                          <span className="w-2 h-2 rounded-full bg-[#93ccff] animate-pulse"></span>
                          CCTV Lab: <strong className="text-[#dae2fd]">Bench Live</strong>
                        </span>
                      </div>
                    </div>

                    {/* SVG Illustration Container with Laser Scanner */}
                    <div className="relative w-full max-w-3xl mx-auto h-72 md:h-80 rounded-xl bg-[#060e20]/95 border border-[#3f4850]/50 p-4 overflow-hidden flex items-center justify-center shadow-inner">
                      <div className="laser-line absolute left-24 right-24 md:left-36 md:right-36 h-0.5 bg-gradient-to-r from-transparent via-[#93ccff] to-transparent shadow-[0_0_14px_#93ccff] pointer-events-none z-20"></div>

                      <svg className="w-full h-full max-h-72" fill="none" viewBox="0 0 740 300" xmlns="http://www.w3.org/2000/svg">
                        {/* Desk Surface */}
                        <rect fill="#131b2e" height="48" rx="4" stroke="#3f4850" strokeWidth="1.5" width="680" x="30" y="224" />
                        <line stroke="#222a3d" strokeWidth="2" x1="30" x2="710" y1="234" y2="234" />
                        <circle cx="50" cy="248" fill="#25a475" r="4.5" />
                        <text fill="#89929b" fontFamily="JetBrains Mono" fontSize="9" x="62" y="251">
                          ESD SAFE WORKBENCH • CLINIC LAB LT.1
                        </text>
                        <text fill="#3198dc" fontFamily="JetBrains Mono" fontSize="9" fontWeight="bold" x="550" y="251">
                          GROUND: 0.8Ω PASS
                        </text>

                        {/* Oscilloscope Mini Screen */}
                        <rect fill="#0b1326" height="74" rx="4" stroke="#3f4850" strokeWidth="1.5" width="112" x="45" y="140" />
                        <rect fill="#060e20" height="52" rx="2" stroke="#222a3d" width="98" x="52" y="148" />
                        <path className="wave-flow" d="M 54 174 Q 66 156 78 174 T 102 174 T 126 174 T 148 174" fill="none" stroke="#68dba9" strokeLinecap="round" strokeWidth="1.5" />
                        <text fill="#68dba9" fontFamily="JetBrains Mono" fontSize="7" fontWeight="bold" x="55" y="157">SIGNAL: eDP / BUS</text>
                        <text fill="#93ccff" fontFamily="JetBrains Mono" fontSize="7" x="110" y="196">60Hz SYNC</text>
                        <path d="M 95 214 L 107 214 L 104 224 L 98 224 Z" fill="#2d3449" />

                        {/* Opened Device Chassis */}
                        <path d="M 195 224 L 245 110 L 515 110 L 565 224 Z" fill="#171f33" stroke="#3f4850" strokeWidth="2" />
                        <path d="M 245 110 L 268 25 L 492 25 L 515 110 Z" fill="#0b1326" stroke="#3198dc" strokeDasharray="3 3" strokeWidth="1.5" />

                        {/* Screen Rendering Diagnostic Test */}
                        <rect fill="#060e20" height="66" rx="2" stroke="#004b73" width="194" x="283" y="36" />
                        <polygon fill="none" points="380,50 420,64 380,82 340,64" stroke="#93ccff" strokeWidth="1" />
                        <line stroke="#93ccff" strokeDasharray="2 2" strokeWidth="0.8" x1="380" x2="380" y1="82" y2="96" />
                        <line stroke="#93ccff" strokeDasharray="2 2" strokeWidth="0.8" x1="340" x2="340" y1="64" y2="78" />
                        <line stroke="#93ccff" strokeDasharray="2 2" strokeWidth="0.8" x1="420" x2="420" y1="64" y2="78" />
                        <polygon fill="none" points="380,96 420,78 380,82 340,78" stroke="#3198dc" strokeWidth="1" />
                        <text fill="#93ccff" fontFamily="JetBrains Mono" fontSize="8" fontWeight="bold" x="290" y="48">GPU & DISPLAY BUS</text>
                        <text fill="#68dba9" fontFamily="JetBrains Mono" fontSize="8" fontWeight="bold" x="422" y="48">FLICKER: 0%</text>

                        {/* Base Tray with Motherboard Dies */}
                        <rect fill="#0b1326" height="74" rx="3" stroke="#2d3449" strokeWidth="1.5" width="270" x="245" y="135" />

                        {/* CPU Die */}
                        <rect fill="#222a3d" height="42" rx="2" stroke="#93ccff" strokeWidth="1.5" width="44" x="278" y="150" />
                        <circle cx="300" cy="171" fill="#3198dc" opacity="0.75" r="9" />
                        <text fill="#93ccff" fontFamily="JetBrains Mono" fontSize="7" fontWeight="bold" x="282" y="202">CPU CORE</text>

                        {/* GPU Die */}
                        <rect fill="#222a3d" height="42" rx="2" stroke="#c0c1ff" strokeWidth="1.5" width="48" x="340" y="150" />
                        <circle cx="364" cy="171" fill="#3131c0" opacity="0.8" r="10" />
                        <text fill="#c0c1ff" fontFamily="JetBrains Mono" fontSize="7" fontWeight="bold" x="342" y="202">GPU / VRAM</text>
                        <rect fill="#68dba9" height="5" rx="1" width="16" x="356" y="142" />

                        {/* Dual Rotating Cooling Fans */}
                        <g className="gear-spin" style={{ transformOrigin: '470px 172px' }}>
                          <circle cx="470" cy="172" fill="#131b2e" r="21" stroke="#3f4850" />
                          <line stroke="#93ccff" strokeWidth="2.5" x1="470" x2="470" y1="151" y2="193" />
                          <line stroke="#93ccff" strokeWidth="2.5" x1="449" x2="491" y1="172" y2="172" />
                        </g>
                        <g className="gear-spin-rev" style={{ transformOrigin: '418px 172px' }}>
                          <circle cx="418" cy="172" fill="#131b2e" r="14" stroke="#3f4850" />
                          <line stroke="#68dba9" strokeWidth="2" x1="418" x2="418" y1="158" y2="186" />
                        </g>

                        {/* Copper Heatpipe */}
                        <path d="M 322 163 H 450" stroke="#d97706" strokeLinecap="round" strokeWidth="3.5" />
                        <path d="M 322 176 H 450" stroke="#d97706" strokeLinecap="round" strokeWidth="3.5" />

                        {/* Precision Tool Hover */}
                        <g className="hover-tool">
                          <path d="M 230 135 L 252 110 L 258 115 L 235 140 Z" fill="#38bdf8" />
                          <rect fill="#64748b" height="7" rx="2" transform="rotate(45 220 135)" width="28" x="220" y="135" />
                          <text fill="#89929b" fontFamily="JetBrains Mono" fontSize="7" x="195" y="160">iFixit PH00</text>
                        </g>

                        {/* Arctic Thermal Syringe */}
                        <rect fill="#e2e8f0" height="9" rx="2" stroke="#0284c7" width="42" x="590" y="178" />
                        <text fill="#38bdf8" fontFamily="JetBrains Mono" fontSize="8" x="585" y="172">Arctic MX-6</text>
                      </svg>

                      {/* Floating Badges */}
                      <div className="absolute bottom-3 left-4 flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#171f33]/90 border border-[#3f4850]/50 font-code text-[10px] text-[#68dba9] font-semibold">
                          DUAL FAN: 5,120 RPM (ACTIVE)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#171f33]/90 border border-[#3f4850]/50 font-code text-[10px] text-[#93ccff] font-semibold">
                          GPU/CHIP TEMP: 58.4°C STABLE
                        </span>
                      </div>
                      <div className="absolute bottom-3 right-4">
                        <span className="px-2.5 py-0.5 rounded bg-[#171f33]/90 border border-[#c0c1ff]/50 font-code text-[10px] text-[#c0c1ff] font-bold">
                          PROGRESS: {activeInProgressTicket.progressPercent || 65}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stepper & Live Technical Worklog */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Live Worklog Timeline (2 cols) */}
                    <div className="lg:col-span-2 rounded-2xl bg-[#060e20] border border-[#3f4850]/40 p-5 space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[#93ccff] text-lg">terminal</span>
                          <h4 className="font-headline font-bold text-sm text-[#dae2fd]">
                            Live Technical Worklog Timeline ({activeInProgressTicket.referenceCode})
                          </h4>
                        </div>
                        <span className="font-code text-[11px] text-[#68dba9] flex items-center gap-1.5 bg-[#25a475]/15 px-2 py-0.5 rounded border border-[#68dba9]/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span>
                          Sinkronisasi Live
                        </span>
                      </div>

                      <div className="relative border-l-2 border-[#3f4850]/40 ml-3 space-y-4 pl-4 font-body text-xs max-h-80 overflow-y-auto pr-1">
                        {activeInProgressTicket.logs && activeInProgressTicket.logs.length > 0 ? (
                          activeInProgressTicket.logs.map((log, lIdx) => (
                            <div key={lIdx} className="relative">
                              <span
                                className={`absolute -left-6 top-1 w-3.5 h-3.5 rounded-full border-2 border-[#060e20] ${
                                  lIdx === activeInProgressTicket.logs.length - 1
                                    ? 'bg-[#3131c0] ring-2 ring-[#c0c1ff]'
                                    : 'bg-[#68dba9]'
                                }`}
                              ></span>
                              <div className="flex items-center gap-2">
                                <span className="font-code text-xs font-bold text-[#c0c1ff]">{log.time}</span>
                                <span className="px-2 py-0.2 rounded font-code text-[10px] bg-[#3131c0]/20 text-[#c0c1ff] border border-[#c0c1ff]/30">
                                  {log.tag}
                                </span>
                                {lIdx === activeInProgressTicket.logs.length - 1 && (
                                  <span className="text-[11px] text-[#68dba9]">Aktivitas Terkini</span>
                                )}
                              </div>
                              <p className="font-headline font-semibold text-[#dae2fd] mt-1">{log.message}</p>
                            </div>
                          ))
                        ) : (
                          <div className="text-xs text-[#89929b] py-2">Belum ada catatan teknis live.</div>
                        )}
                      </div>
                    </div>

                    {/* Diagnostic Parameters (1 col) */}
                    <div className="rounded-2xl bg-[#131b2e] border border-[#3f4850]/40 p-5 space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-[#3f4850]/30">
                        <span className="material-symbols-outlined text-[#c0c1ff]">speed</span>
                        <h4 className="font-headline font-bold text-sm text-[#dae2fd]">Parameter Diagnostik & SLA</h4>
                      </div>

                      <div className="space-y-3 font-body text-xs">
                        <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1">
                          <span className="text-[#89929b] font-label text-[11px] block">Estimasi Selesai Pengerjaan</span>
                          <span className="font-headline text-lg font-bold text-[#93ccff]">
                            {activeInProgressTicket.slaTargetFormatted || '~40 Menit Lagi'}
                          </span>
                          <span className="font-code text-[11px] text-[#68dba9] block">
                            Status SLA: Terjaga Aman
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-2">
                          <span className="text-[#89929b] font-label text-[11px] block font-semibold">
                            Sensor & Status Endpoint
                          </span>
                          <div className="space-y-1 font-code text-[11px]">
                            <div className="flex justify-between">
                              <span className="text-[#89929b]">Endpoint:</span>
                              <span className="text-[#93ccff] font-bold truncate max-w-[140px]">
                                {activeInProgressTicket.assetTag}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#89929b]">Suhu Perangkat:</span>
                              <span className="text-[#68dba9] font-bold">58.4°C (Stabil)</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#89929b]">Diagnostic Bus:</span>
                              <span className="text-[#68dba9] font-bold">Synchronized</span>
                            </div>
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-[#222a3d]/60 border border-[#3f4850]/40">
                          <span className="font-headline font-semibold text-[#93ccff] flex items-center gap-1.5 text-xs">
                            <span className="material-symbols-outlined text-sm">headset_mic</span>
                            Catatan Khusus Karyawan
                          </span>
                          <p className="text-[11px] text-[#bfc7d2] mt-1 leading-relaxed">
                            Unit akan dikirimkan ke alur Verifikasi Klien setelah teknisi menyelesaikan seluruh tahapan perbaikan.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      )}

      {/* ============================================================== */}
      {/* SUB-TAB 3: SELESAI & VERIFIKASI KLIEN (SCREEN_14)                */}
      {/* ============================================================== */}
      {subTab === 'resolved' && (
        <section className="space-y-6">
          {/* Header Subcard */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-[#131b2e]/90 border border-[#3f4850]/40 shadow-sm backdrop-blur-md">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#68dba9] text-xl">verified</span>
                <h3 className="font-headline font-bold text-lg text-[#dae2fd]">
                  Tiket Selesai — Konfirmasi Penyelesaian Kasus & Riwayat Servis
                </h3>
              </div>
              <p className="font-body text-xs text-[#bfc7d2] max-w-3xl leading-relaxed">
                Teknisi IT Labs telah menyelesaikan perbaikan perangkat Anda. Silakan verifikasi hasil pengujian, konfirmasi apakah kendala telah terselesaikan sepenuhnya, atau teruskan catatan untuk perangkat yang sama.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-3 py-1.5 rounded-lg bg-[#25a475]/25 border border-[#68dba9]/40 text-[#68dba9] font-code text-xs font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#68dba9] pulse-dot"></span>
                {resolvedTickets.filter((t) => t.status === 'UNDER_VERIFICATION').length} Menunggu Konfirmasi Anda
              </span>
            </div>
          </div>

          {/* Success Banner when ticket confirmed resolved */}
          {showResolveSuccess && (
            <div className="p-4 rounded-xl bg-[#25a475]/20 border border-[#68dba9]/50 flex items-center justify-between gap-3 text-xs text-[#68dba9] animate-fade-in shadow-lg">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-xl">check_circle</span>
                <span className="font-headline font-semibold text-[#dae2fd]">
                  Terima kasih! Tiket {activeResolvedTicket?.referenceCode} telah resmi ditutup dengan konfirmasi kepuasan bintang {starRating}.
                </span>
              </div>
              <span className="font-code text-[11px] text-[#68dba9]">Log Audit ITSM diperbarui</span>
            </div>
          )}

          {resolvedTickets.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#131b2e] border border-[#3f4850]/40 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#25a475]/15 border border-[#68dba9]/40 flex items-center justify-center text-[#68dba9] mx-auto shadow-sm">
                <span className="material-symbols-outlined text-3xl">verified</span>
              </div>
              <div className="space-y-1">
                <h3 className="font-headline font-bold text-lg text-[#dae2fd]">
                  Belum Ada Tiket yang Menunggu Verifikasi
                </h3>
                <p className="font-body text-xs text-[#bfc7d2] max-w-lg mx-auto">
                  Tiket yang sedang dikerjakan oleh teknisi akan muncul di sini secara otomatis segera setelah pekerjaan di lab selesai dan siap Anda konfirmasi.
                </p>
              </div>
              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    if (onNavigateToHistory) onNavigateToHistory();
                  }}
                  className="px-4 py-2 rounded-xl bg-[#25a475] hover:bg-[#68dba9] text-[#003825] font-headline text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">history</span>
                  <span>Lihat Riwayat Tiket Selesai</span>
                </button>
                <button
                  onClick={() => handleSubTabClick('in_progress')}
                  className="px-4 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-headline text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">build_circle</span>
                  <span>Lihat Tiket Dalam Pengerjaan ({inProgressTickets.length})</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Carousel Tiket Selesai Siap Verifikasi */}
              <div className="p-4 md:p-5 rounded-2xl bg-[#060e20] border border-[#3f4850]/40 shadow-md space-y-4 overflow-hidden relative">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#3f4850]/30">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#68dba9] text-xl">view_carousel</span>
                      <h4 className="font-headline font-bold text-sm text-[#dae2fd]">
                        Carousel Tiket Selesai Siap Verifikasi
                      </h4>
                      <span className="px-2 py-0.5 rounded-full font-code text-[11px] bg-[#25a475]/30 text-[#68dba9] border border-[#68dba9]/40 font-semibold">
                        Tiket {resolvedCarouselIndex + 1} dari {resolvedTickets.length}
                      </span>
                    </div>
                    <p className="font-body text-xs text-[#89929b]">
                      Pilih kartu tiket di carousel untuk membuka detail ringkasan uji lab dan formulir verifikasi serah terima.
                    </p>
                  </div>

                  <div className="flex items-center bg-[#222a3d] rounded-lg p-0.5 border border-[#3f4850]/40">
                    <button
                      onClick={() =>
                        setResolvedCarouselIndex(
                          (prev) => (prev - 1 + resolvedTickets.length) % resolvedTickets.length
                        )
                      }
                      className="p-1.5 rounded-md hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#dae2fd] transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base">chevron_left</span>
                    </button>
                    <span className="px-2 font-code text-xs text-[#dae2fd] font-semibold">
                      {resolvedCarouselIndex + 1} / {resolvedTickets.length}
                    </span>
                    <button
                      onClick={() =>
                        setResolvedCarouselIndex((prev) => (prev + 1) % resolvedTickets.length)
                      }
                      className="p-1.5 rounded-md hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#dae2fd] transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base">chevron_right</span>
                    </button>
                  </div>
                </div>

                {/* Dynamic Cards Carousel */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {resolvedTickets.map((card, idx) => {
                    const isSelected = resolvedCarouselIndex === idx;
                    const isWaitingClient = card.status === 'UNDER_VERIFICATION';
                    return (
                      <div
                        key={card.id}
                        onClick={() => {
                          setResolvedCarouselIndex(idx);
                          onSelectTicket(card);
                        }}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                          isSelected
                            ? 'border-2 border-[#68dba9] bg-[#25a475]/20 shadow-lg ring-1 ring-[#68dba9]/40'
                            : 'border-[#3f4850]/40 bg-[#131b2e]/70 hover:border-[#89929b] opacity-80 hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-code text-xs font-bold text-[#68dba9]">{card.referenceCode}</span>
                          <span
                            className={`text-[10px] font-code px-2 py-0.5 rounded font-bold ${
                              isSelected ? 'bg-[#68dba9] text-[#003825]' : 'bg-[#222a3d] text-[#bfc7d2]'
                            }`}
                          >
                            {isWaitingClient ? 'SIAP VERIFIKASI' : 'SELESAI LOLOS QC'}
                          </span>
                        </div>
                        <h4 className="font-headline font-semibold text-xs text-[#dae2fd] truncate">{card.title}</h4>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#3f4850]/30 font-code text-[11px] text-[#89929b]">
                          <span className="truncate max-w-[130px]">{card.technicianName}</span>
                          <span className="text-[#68dba9] font-bold">
                            {isWaitingClient ? 'Menunggu Konfirmasi' : 'QC Passed'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Ringkasan Solusi Teknis Kasus */}
              {activeResolvedTicket && (
                <>
                  <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/40 p-5 md:p-6 shadow-md space-y-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-[#3f4850]/40 gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded font-code text-xs font-bold bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-xs font-bold">check_circle</span>
                            {activeResolvedTicket.status === 'UNDER_VERIFICATION'
                              ? 'STATUS: SERVIS TUNTAS • MENUNGGU VERIFIKASI KLIEN'
                              : 'STATUS: SELESAI & TERVERIFIKASI RESMI'}
                          </span>
                          <span className="font-code text-xs text-[#bfc7d2] bg-[#222a3d] px-2 py-0.5 rounded border border-[#3f4850]/30 inline-flex items-center gap-1.5">
                            <span>{activeResolvedTicket.device} • S/N: {activeResolvedTicket.assetTag}</span>
                            <button
                              type="button"
                              onClick={() => handleOpenSpec(activeResolvedTicket)}
                              className="text-[10px] text-[#93ccff] hover:underline flex items-center gap-0.5 font-code ml-1 bg-[#3198dc]/20 px-1.5 py-0.5 rounded border border-[#93ccff]/30 cursor-pointer"
                              title="Buka Diagnostik Hardware (DxDiag / CPU-Z / Specs)"
                            >
                              <span className="material-symbols-outlined text-[12px]">memory</span>
                              <span>{activeResolvedTicket.deviceSpecs?.toolName.split(' ')[0] || (activeResolvedTicket.device.toLowerCase().includes('android') ? 'CPU-Z' : activeResolvedTicket.device.toLowerCase().includes('mac') ? 'Mac' : activeResolvedTicket.device.toLowerCase().includes('iphone') ? 'iOS' : activeResolvedTicket.device.toLowerCase().includes('linux') ? 'Linux' : 'DxDiag')}</span>
                            </button>
                          </span>
                          <span className="font-code text-xs text-[#bfc7d2] bg-[#222a3d] px-2 py-0.5 rounded border border-[#3f4850]/30">
                            Lokasi: {activeResolvedTicket.location || 'FinOps Lt. 3 Meja 12-A'}
                          </span>
                        </div>
                        <h4 className="font-headline font-bold text-base text-[#dae2fd] mt-1">
                          Ringkasan Solusi Teknis Kasus {activeResolvedTicket.referenceCode}: {activeResolvedTicket.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#131b2e] border border-[#3f4850]/30 shrink-0">
                        <div className="w-8 h-8 rounded-full bg-[#3131c0]/40 border border-[#c0c1ff]/60 flex items-center justify-center font-bold text-[#c0c1ff] text-xs">
                          {activeResolvedTicket.technicianAvatar || 'IT'}
                        </div>
                        <div className="text-xs font-code">
                          <p className="text-[#dae2fd] font-semibold">{activeResolvedTicket.technicianName}</p>
                          <p className="text-[#89929b]">{activeResolvedTicket.technicianRole}</p>
                        </div>
                      </div>
                    </div>

                    {/* Tindakan & Bukti QC Benchmarking */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                      <div className="lg:col-span-2 space-y-4">
                        <div className="p-4 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 space-y-2">
                          <div className="flex items-center gap-2 text-[#68dba9] font-headline text-xs font-bold">
                            <span className="material-symbols-outlined text-base">fact_check</span>
                            <span>Tindakan Solusi yang Telah Dieksekusi:</span>
                          </div>
                          <p className="font-body text-xs text-[#dae2fd] leading-relaxed">
                            {activeResolvedTicket.title.toLowerCase().includes('flicker') ||
                            activeResolvedTicket.title.toLowerCase().includes('layar')
                              ? 'Validasi display bus eDP/HDMI, update driver Nvidia Studio via DDU, sinkronisasi refresh rate 60Hz, repasting pasta termal Arctic MX-6, pembersihan heatsink dual fan, serta lolos uji render 3DMark/CAD tanpa blackout.'
                              : activeResolvedTicket.rcaAnalysis?.recommendation
                              ? `${activeResolvedTicket.rcaAnalysis.recommendation}. Seluruh alur pekerjaan teknis telah diselesaikan dan divalidasi sesuai SOP IT Labs.`
                              : `Perbaikan teknis telah selesai dieksekusi secara tuntas oleh teknisi ${activeResolvedTicket.technicianName}. Seluruh verifikasi fungsional telah lolos pengujian lab.`}
                          </p>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                          <div className="p-3 rounded-xl bg-[#222a3d]/50 border border-[#3f4850]/40 space-y-1">
                            <span className="font-label text-[11px] text-[#89929b] block">Uji Stabilitas QC</span>
                            <span className="font-headline text-base font-bold text-[#68dba9]">99.4%</span>
                            <span className="font-code text-[10px] text-[#68dba9] block">Passed Benchmark</span>
                          </div>
                          <div className="p-3 rounded-xl bg-[#222a3d]/50 border border-[#3f4850]/40 space-y-1">
                            <span className="font-label text-[11px] text-[#89929b] block">Suhu Peak Operasional</span>
                            <span className="font-headline text-base font-bold text-[#93ccff]">58.4°C</span>
                            <span className="font-code text-[10px] text-[#89929b] block">Stabil Normal</span>
                          </div>
                          <div className="p-3 rounded-xl bg-[#222a3d]/50 border border-[#3f4850]/40 space-y-1">
                            <span className="font-label text-[11px] text-[#89929b] block">Status Serah Terima</span>
                            <span className="font-headline text-base font-bold text-[#dae2fd]">
                              {activeResolvedTicket.status === 'UNDER_VERIFICATION'
                                ? 'Siap Verifikasi Klien'
                                : 'Selesai & Terverifikasi'}
                            </span>
                            <span className="font-code text-[10px] text-[#68dba9] block">
                              {activeResolvedTicket.location || 'FinOps Lt. 3'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* QC Report File */}
                      <div className="p-4 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-headline text-xs font-bold text-[#dae2fd] flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-sm text-[#68dba9]">verified_user</span>
                              Bukti Pengujian QC Lab
                            </span>
                            <span className="px-1.5 py-0.2 rounded font-code text-[10px] bg-[#25a475]/30 text-[#68dba9] font-bold">
                              QC PASSED
                            </span>
                          </div>
                          <div className="h-24 rounded-lg bg-[#060e20] border border-[#3f4850]/50 flex flex-col items-center justify-center p-2 text-center">
                            <span className="material-symbols-outlined text-2xl text-[#93ccff] mb-1">monitoring</span>
                            <p className="font-code text-[11px] text-[#dae2fd] font-semibold">
                              {activeResolvedTicket.referenceCode}_QC_Verification_Pass.pdf
                            </p>
                            <p className="font-code text-[10px] text-[#89929b]">Digital Sign: QC-BENCH-04 • 1.4 MB</p>
                          </div>
                        </div>
                        <button
                          onClick={() => alert('Mengunduh berkas bukti telemetri & laporan QC perbaikan...')}
                          className="w-full py-1.5 px-3 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">download</span>
                          <span>Unduh Log Lengkap QC Lab</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Form Verifikasi 2 Opsi */}
                  <div className="rounded-2xl bg-[#131b2e] border-2 border-[#93ccff]/40 p-5 md:p-6 shadow-xl space-y-5">
                    <div className="space-y-1 border-b border-[#3f4850]/30 pb-3">
                      <h4 className="font-headline font-bold text-base text-[#dae2fd] flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#93ccff]">help_center</span>
                        Verifikasi Klien: Apakah kendala pada perangkat ini ({activeResolvedTicket.referenceCode}) sudah terselesaikan dengan baik?
                      </h4>
                      <p className="font-body text-xs text-[#bfc7d2]">
                        Pilih salah satu dari 2 opsi konfirmasi berikut untuk menentukan alur tiket Anda:
                      </p>
                    </div>

                    {activeResolvedTicket.status === 'UNDER_VERIFICATION' ? (
                      !activeResolvedTicket.verificationTier1Approved ? (
                        <div className="p-6 rounded-2xl bg-[#060e20] border-2 border-[#a882ff]/50 space-y-4 text-center">
                          <div className="w-14 h-14 rounded-2xl bg-[#a882ff]/15 border border-[#a882ff]/40 flex items-center justify-center text-[#c0a2ff] mx-auto shadow-md">
                            <span className="material-symbols-outlined text-3xl">hourglass_top</span>
                          </div>
                          <div className="space-y-1.5 max-w-lg mx-auto">
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-code bg-[#a882ff]/20 text-[#c0a2ff] border border-[#a882ff]/40 font-bold">
                              MENUNGGU VERIFIKASI IT MANAGER (TIER-1)
                            </span>
                            <h5 className="font-headline font-bold text-sm text-[#dae2fd]">
                              Pekerjaan Staf IT Sedang Ditinjau oleh IT Operations Manager
                            </h5>
                            <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                              Staf IT telah menyelesaikan perbaikan teknis pada unit <strong>{activeResolvedTicket.device}</strong>. Sesuai tata tertib SOP, hasil pekerjaan wajib diverifikasi dan disetujui terlebih dahulu oleh IT Operations Manager. 
                              Setelah disetujui, tombol konfirmasi penyelesaian akan otomatis aktif di sini untuk Anda.
                            </p>
                          </div>
                          <div className="pt-2 flex justify-center items-center gap-2 text-[11px] font-code text-[#89929b]">
                            <span className="w-2 h-2 rounded-full bg-[#e0b757] animate-pulse"></span>
                            <span>Status: Peninjauan Kepatuhan SOP & Dokumen Pengujian</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* Banner Disetujui IT Manager */}
                          <div className="p-3.5 rounded-xl bg-[#25a475]/15 border border-[#68dba9]/50 flex items-center gap-2.5 text-xs text-[#68dba9]">
                            <span className="material-symbols-outlined text-base">verified</span>
                            <span className="font-headline font-semibold text-[#dae2fd]">
                              Disetujui oleh IT Operations Manager! Silakan lakukan peninjauan dan konfirmasi hasil perbaikan perangkat Anda.
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Opsi 1: Selesai Sepenuhnya */}
                          <div
                            onClick={() => setResolutionChoice('resolved')}
                            className={`p-4 rounded-xl border-2 transition-all cursor-pointer space-y-3 ${
                              resolutionChoice === 'resolved'
                                ? 'border-[#68dba9] bg-[#25a475]/15 shadow-md'
                                : 'border-[#3f4850]/50 bg-[#060e20] hover:border-[#89929b]'
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#68dba9] text-[#003825] flex items-center justify-center font-bold text-xs">
                                  ✓
                                </span>
                                <div>
                                  <h5 className="font-headline font-bold text-xs text-[#68dba9]">
                                    Ya, Kendala Sudah Selesai Sepenuhnya
                                  </h5>
                                  <span className="font-code text-[10px] text-[#68dba9]/80">
                                    Konfirmasi Penyelesaian Kasus
                                  </span>
                                </div>
                              </div>
                              <input
                                type="radio"
                                checked={resolutionChoice === 'resolved'}
                                onChange={() => setResolutionChoice('resolved')}
                                className="text-[#68dba9] focus:ring-[#68dba9]"
                              />
                            </div>
                            <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                              Perangkat berfungsi normal kembali tanpa kendala. Tiket akan resmi ditutup dan Anda dapat memberikan ulasan bintang kepuasan teknisi.
                            </p>

                            {/* Rating Bintang */}
                            <div className="pt-2 border-t border-[#68dba9]/20 space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-label text-[#dae2fd] font-semibold">Beri Rating Kepuasan:</span>
                                <div className="flex items-center gap-1 text-[#68dba9]">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setStarRating(star);
                                      }}
                                      className={`material-symbols-outlined text-base cursor-pointer ${
                                        star <= starRating ? 'fill' : ''
                                      }`}
                                    >
                                      star
                                    </button>
                                  ))}
                                  <span className="font-code font-bold ml-1">{starRating}.0 / 5</span>
                                </div>
                              </div>
                              <input
                                type="text"
                                value={ratingFeedback}
                                onChange={(e) => setRatingFeedback(e.target.value)}
                                placeholder={`Tulis apresiasi atau feedback untuk Teknisi ${activeResolvedTicket.technicianName} (opsional)...`}
                                className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg text-xs text-[#dae2fd] px-3 py-1.5 outline-none focus:border-[#68dba9]"
                              />
                            </div>
                          </div>

                          {/* Opsi 2: Belum Selesai */}
                          <div
                            onClick={() => setResolutionChoice('reopen')}
                            className={`p-4 rounded-xl border-2 transition-all cursor-pointer space-y-3 ${
                              resolutionChoice === 'reopen'
                                ? 'border-[#ffb4ab] bg-[#93000a]/20 shadow-md'
                                : 'border-[#3f4850]/50 bg-[#060e20] hover:border-[#89929b]'
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#ffb4ab] text-[#690005] flex items-center justify-center font-bold text-xs">
                                  ↺
                                </span>
                                <div>
                                  <h5 className="font-headline font-bold text-xs text-[#ffb4ab]">
                                    Belum Selesai / Kendala Masih Muncul
                                  </h5>
                                  <span className="font-code text-[10px] text-[#ffb4ab]/80">Alur Investigasi Lanjutan</span>
                                </div>
                              </div>
                              <input
                                type="radio"
                                checked={resolutionChoice === 'reopen'}
                                onChange={() => setResolutionChoice('reopen')}
                                className="text-[#ffb4ab] focus:ring-[#ffb4ab]"
                              />
                            </div>
                            <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                              Kembalikan tiket langsung ke status "Dalam Pengerjaan" pada meja kerja teknisi {activeResolvedTicket.technicianName} tanpa perlu antre ulang di On Desk.
                            </p>
                            <div className="pt-2 border-t border-[#ffb4ab]/20 text-[11px] font-code text-[#ffb4ab] font-medium flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-sm">priority_high</span>
                              <span>Prioritas Tinggi: Tiket dikembalikan langsung ke {activeResolvedTicket.technicianName}</span>
                            </div>
                          </div>
                        </div>

                        {/* Quick Action Button for Verification */}
                        <div className="pt-2 flex justify-end">
                          {resolutionChoice === 'resolved' ? (
                            <button
                              type="button"
                              onClick={handleResolveSubmit}
                              className="px-6 py-2.5 rounded-xl bg-[#25a475] hover:bg-[#68dba9] text-[#00311f] font-headline text-xs font-bold shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-base">task_alt</span>
                              <span>Tutup Kasus & Konfirmasi Selesai</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                if (onReopenTicket) {
                                  onReopenTicket(
                                    activeResolvedTicket.id,
                                    'Kendala masih muncul pasca pengerjaan teknisi'
                                  );
                                }
                                alert(
                                  `Kasus ${activeResolvedTicket.referenceCode} dikembalikan ke meja teknisi ${activeResolvedTicket.technicianName} untuk investigasi lanjutan.`
                                );
                                setSubTab('in_progress');
                                if (onSubTabChange) onSubTabChange('in_progress');
                              }}
                              className="px-6 py-2.5 rounded-xl bg-[#93000a] hover:bg-[#ffb4ab] hover:text-[#690005] text-[#ffdad6] font-headline text-xs font-bold shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-base">replay</span>
                              <span>Kembalikan Tiket ke Teknisi</span>
                            </button>
                          )}
                        </div>
                      </>
                    )) : (
                      /* If already RESOLVED or CLOSED */
                      <div className="p-4 rounded-xl bg-[#25a475]/15 border border-[#68dba9]/40 space-y-2">
                        <div className="flex items-center gap-2 text-[#68dba9] font-headline text-xs font-bold">
                          <span className="material-symbols-outlined text-base">verified</span>
                          <span>Tiket {activeResolvedTicket.referenceCode} Telah Resmi Diverifikasi & Ditutup</span>
                        </div>
                        <p className="font-body text-xs text-[#dae2fd] leading-relaxed">
                          Penyelesaian masalah telah diverifikasi oleh pemohon dan tercatat dalam arsip riwayat resmi IT Labs.
                        </p>
                        <div className="pt-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => {
                              if (onNavigateToHistory) onNavigateToHistory();
                            }}
                            className="px-4 py-1.5 rounded-lg bg-[#3198dc]/20 hover:bg-[#3198dc] text-[#93ccff] hover:text-[#002c47] font-headline text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                          >
                            <span className="material-symbols-outlined text-sm">history</span>
                            <span>Buka di Riwayat Tiket</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (onReopenTicket) {
                                onReopenTicket(activeResolvedTicket.id, 'Permintaan reopen oleh karyawan');
                              }
                              setSubTab('in_progress');
                              if (onSubTabChange) onSubTabChange('in_progress');
                            }}
                            className="px-4 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#bfc7d2] hover:text-[#dae2fd] text-xs font-label flex items-center gap-1.5 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-sm">replay</span>
                            <span>Buka Kembali Kasus Ini</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bagian Note / Catatan Khusus Perangkat yang Sama */}
                  <div className="rounded-2xl border border-[#93ccff]/40 bg-[#131b2e]/95 p-5 md:p-6 shadow-xl space-y-4">
                    <div className="flex items-start gap-3.5 pb-3 border-b border-[#3f4850]/40">
                      <div className="w-9 h-9 rounded-xl bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-xl">devices_other</span>
                      </div>
                      <div>
                        <h4 className="font-headline font-bold text-sm text-[#dae2fd] flex items-center gap-2">
                          Catatan Kendala Lanjutan / Masalah pada Perangkat yang Sama
                          <span className="px-2 py-0.5 rounded font-code text-[10px] bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30">
                            Quick Asset Link
                          </span>
                        </h4>
                        <p className="font-body text-xs text-[#bfc7d2] leading-relaxed mt-0.5">
                          Jika Anda menemukan kendala yang terkait dengan perangkat yang sama (
                          <strong className="text-[#93ccff] font-code">
                            {activeResolvedTicket.device} • S/N: {activeResolvedTicket.assetTag}
                          </strong>
                          ), Anda tidak perlu membuat tiket baru dari awal. Gunakan form ini untuk meneruskan pelaporan langsung.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleReopenSubmit} className="space-y-3.5">
                      <div className="space-y-1.5">
                        <label className="font-label text-xs font-bold text-[#dae2fd]">
                          Tentukan Status Kendala Perangkat:
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <label
                            onClick={() => setSameDeviceChoice('same_issue')}
                            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                              sameDeviceChoice === 'same_issue'
                                ? 'border-[#93ccff] bg-[#3198dc]/15 text-[#dae2fd]'
                                : 'border-[#3f4850]/40 bg-[#060e20] text-[#bfc7d2]'
                            }`}
                          >
                            <input
                              type="radio"
                              checked={sameDeviceChoice === 'same_issue'}
                              onChange={() => setSameDeviceChoice('same_issue')}
                              className="mt-0.5 text-[#3198dc] focus:ring-[#3198dc]"
                            />
                            <div>
                              <strong className="block font-headline text-xs">
                                Permasalahan MASIH SAMA dengan judul tiket sebelumnya
                              </strong>
                              <span className="text-[11px] text-[#89929b] mt-0.5 block">
                                Kasus kambuh atau belum tuntas. Tiket otomatis diprioritaskan kembali ke teknisi {activeResolvedTicket.technicianName} tanpa re-triage.
                              </span>
                            </div>
                          </label>

                          <label
                            onClick={() => setSameDeviceChoice('diff_issue')}
                            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                              sameDeviceChoice === 'diff_issue'
                                ? 'border-[#93ccff] bg-[#3198dc]/15 text-[#dae2fd]'
                                : 'border-[#3f4850]/40 bg-[#060e20] text-[#bfc7d2]'
                            }`}
                          >
                            <input
                              type="radio"
                              checked={sameDeviceChoice === 'diff_issue'}
                              onChange={() => setSameDeviceChoice('diff_issue')}
                              className="mt-0.5 text-[#3198dc] focus:ring-[#3198dc]"
                            />
                            <div>
                              <strong className="block font-headline text-xs">
                                Terdapat PERMASALAHAN LAIN pada perangkat yang sama
                              </strong>
                              <span className="text-[11px] text-[#89929b] mt-0.5 block">
                                Muncul gejala baru pada unit yang sama (misal: keyboard/audio/port/display).
                              </span>
                            </div>
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className="font-label text-xs font-semibold text-[#dae2fd] flex items-center justify-between mb-1">
                          <span>Deskripsikan detail kendala baru atau catatan tambahan:</span>
                          <span className="font-code text-[11px] text-[#89929b]">
                            Asset Tag: {activeResolvedTicket.assetTag} terhubung otomatis
                          </span>
                        </label>
                        <textarea
                          value={reopenDetail}
                          onChange={(e) => setReopenDetail(e.target.value)}
                          rows={3}
                          placeholder="Contoh: Layar masih sempat berkedip saat render CAD, atau kendala baru pada konektor HDMI..."
                          className="w-full p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/60 text-[#dae2fd] text-xs font-body focus:outline-none focus:border-[#93ccff] transition-colors"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                        <span className="font-code text-[11px] text-[#89929b] flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm text-[#68dba9]">bolt</span>
                          Tiket akan langsung disinkronkan ke ITSM Gateway & Telemetri Lab Workbench.
                        </span>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-xl bg-[#3198dc] hover:bg-[#93ccff] hover:text-[#003351] text-white font-headline text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base">send</span>
                          <span>Kirim Pembaharuan Tiket Perangkat</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      )}

      {/* Hardware Diagnostic & DxDiag Modal */}
      <DeviceSpecificationModal
        isOpen={specModalOpen}
        onClose={() => setSpecModalOpen(false)}
        initialSpec={activeSpec}
        ticketReferenceCode={activeRefCode}
      />

      {/* Modal Overlay Detail Tiket On-Desk */}
      <OnDeskTicketDetailModal
        isOpen={!!selectedOnDeskTicket}
        ticket={selectedOnDeskTicket}
        onClose={() => setSelectedOnDeskTicket(null)}
        onPrintTicket={(t) => {
          setTicketForDocketPrint(t);
          setIsDocketPrintOpen(true);
        }}
        onOpenSpec={handleOpenSpec}
      />

      {/* Modal Cetak Struk & Work Order IT (PDF) */}
      <TicketIntakeDocketPrintModal
        isOpen={isDocketPrintOpen}
        ticket={ticketForDocketPrint}
        onClose={() => setIsDocketPrintOpen(false)}
      />
    </div>
  );
};
