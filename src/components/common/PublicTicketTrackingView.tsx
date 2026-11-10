import React, { useState, useEffect } from 'react';
import { Ticket, TicketPriority } from '../../types/itsm';
import { COMPANY_CONFIG } from '../../config/company.config';
import { TicketIntakeDocketPrintModal } from './TicketIntakeDocketPrintModal';
import { fetchTicketsFromFirestore } from '../../services/firebase';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useTranslation } from '../../i18n';

interface PublicTicketTrackingViewProps {
  initialCode?: string;
  tickets?: Ticket[];
  onNavigateToUserPortal?: () => void;
  onNavigateToLogin?: () => void;
}

export const PublicTicketTrackingView: React.FC<PublicTicketTrackingViewProps> = ({
  initialCode = '',
  tickets = [],
  onNavigateToUserPortal,
  onNavigateToLogin,
}) => {
  const { t, language } = useTranslation();
  const [searchInput, setSearchInput] = useState(initialCode);
  const [activeCode, setActiveCode] = useState(initialCode);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Normalisasi kode tiket (menghapus tanda pagar, spasi, dan case-insensitive)
  const normalizeCode = (code: string) => {
    return code.replace(/#/g, '').replace(/\s+/g, '').trim().toLowerCase();
  };

  // Cari tiket dari props memory atau Firestore
  useEffect(() => {
    if (!activeCode) {
      setActiveTicket(null);
      return;
    }

    const clean = normalizeCode(activeCode);
    if (!clean) return;

    setIsSearching(true);
    setHasSearched(true);

    // 1. Coba cari di tiket props lokal/memory terlebih dahulu
    const localMatch = tickets.find((t) => {
      const tCode = normalizeCode(t.referenceCode);
      const tId = normalizeCode(t.id);
      return tCode === clean || tId === clean || tCode.includes(clean);
    });

    if (localMatch) {
      setActiveTicket(localMatch);
      setIsSearching(false);
      return;
    }

    // 2. Jika tidak ada di memory, fetch dari Cloud Firestore
    fetchTicketsFromFirestore()
      .then((cloudTickets) => {
        const cloudMatch = cloudTickets.find((t) => {
          const tCode = normalizeCode(t.referenceCode);
          const tId = normalizeCode(t.id);
          return tCode === clean || tId === clean || tCode.includes(clean);
        });
        if (cloudMatch) {
          setActiveTicket(cloudMatch);
        } else {
          setActiveTicket(null);
        }
      })
      .catch((err) => {
        console.error('Error fetching ticket from Firestore:', err);
        setActiveTicket(null);
      })
      .finally(() => {
        setIsSearching(false);
      });
  }, [activeCode, tickets]);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = searchInput.trim();
    if (!clean) return;

    setActiveCode(clean);
    const cleanUrlCode = clean.replace(/#/g, '');
    const newPath = `/track/${cleanUrlCode}`;
    if (window.location.pathname !== newPath) {
      window.history.pushState({ trackingCode: cleanUrlCode }, '', newPath);
    }
  };

  const copyTicketCode = () => {
    if (!activeTicket) return;
    navigator.clipboard.writeText(activeTicket.referenceCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const copyTrackingLink = () => {
    if (!activeTicket) return;
    const clean = activeTicket.referenceCode.replace(/#/g, '');
    const fullUrl = `${window.location.origin}/track/${clean}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Helper kalkulasi status 4 tahap ITSM
  const getStageInfo = (ticket: Ticket) => {
    const status = ticket.status;
    let currentStepNumber = 1;
    if (status === 'ON_DESK') currentStepNumber = 1;
    else if (status === 'IN_PROGRESS') currentStepNumber = 2;
    else if (status === 'UNDER_VERIFICATION') currentStepNumber = 3;
    else if (status === 'RESOLVED' || status === 'CLOSED') currentStepNumber = 4;

    const stages = [
      {
        step: 1,
        title: 'On-Desk Triage',
        desc: 'Tiket diterima di Meja Helpdesk IT, menunggu peninjauan dan penugasan teknisi.',
        icon: 'inbox',
      },
      {
        step: 2,
        title: 'Dalam Pengerjaan',
        desc: 'Teknisi staf IT sedang melakukan perbaikan / penanganan teknis pada perangkat atau sistem.',
        icon: 'engineering',
      },
      {
        step: 3,
        title: 'Verifikasi 2-Tahap',
        desc: 'Quality control IT Manager (Tier-1) & konfirmasi pengujian oleh pelapor.',
        icon: 'verified_user',
      },
      {
        step: 4,
        title: 'Selesai & Ditutup',
        desc: 'Kendala telah terselesaikan secara tuntas dan terdokumentasi di arsip ITSM.',
        icon: 'task_alt',
      },
    ];

    return { currentStepNumber, stages };
  };

  return (
    <div className="min-h-screen bg-[#0b1326] text-[#dae2fd] flex flex-col selection:bg-[#3198dc] selection:text-[#002c47]">
      {/* Ambient Tech Grid Backdrop */}
      <div className="fixed inset-0 grid-lines pointer-events-none opacity-30 z-0"></div>

      {/* Top Public Header */}
      <header className="relative z-10 w-full border-b border-[#3f4850]/40 bg-[#0f172a]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] shadow-inner">
            <span className="material-symbols-outlined text-[20px]">track_changes</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-headline font-bold text-sm sm:text-base text-[#dae2fd] tracking-tight">
                {COMPANY_CONFIG.brand.name}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-semibold hidden sm:inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-pulse"></span>
                {language === 'en' ? 'Public Tracking (No Login)' : 'Pelacakan Publik (Tanpa Login)'}
              </span>
            </div>
            <p className="font-body text-[11px] text-[#89929b] hidden xs:block">
              {language === 'en'
                ? 'Monitor your IT incident resolution progress in real-time'
                : 'Pantau progres penanganan kendala IT Anda secara real-time'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <LanguageSwitcher variant="compact" />

          <button
            type="button"
            onClick={() => {
              if (onNavigateToUserPortal) {
                onNavigateToUserPortal();
              } else {
                window.location.href = '/user';
              }
            }}
            className="px-3.5 py-1.5 rounded-xl bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white font-headline text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#3198dc]/20 transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[16px]">add_circle</span>
            <span>{t.nav.newTicket}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onNavigateToLogin) {
                onNavigateToLogin();
              } else {
                window.location.href = '/login';
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#bfc7d2] hover:text-[#dae2fd] font-headline text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title={language === 'en' ? 'Sign in to Staff Portal' : 'Masuk ke Portal Internal Staf / Manajemen'}
          >
            <span className="material-symbols-outlined text-[16px]">login</span>
            <span className="hidden sm:inline">{language === 'en' ? 'Staff Login' : 'Login Staf'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Search Bar Panel */}
        <section className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-2xl p-4 sm:p-6 shadow-xl backdrop-blur-md space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-headline font-bold text-base sm:text-lg text-[#dae2fd] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#93ccff]">search</span>
                <span>Lacak Progres Tiket dengan Kode Unik</span>
              </h2>
              <p className="font-body text-xs text-[#bfc7d2]">
                Masukkan kode unik tiket yang Anda peroleh saat membuat tiket (contoh: <code className="text-[#93ccff]">TKT-2023-0855</code> atau <code className="text-[#93ccff]">TKT-2026-XXXX</code>)
              </p>
            </div>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <div className="relative flex-1 rounded-xl border border-[#3f4850]/70 bg-[#060e20] focus-within:border-[#93ccff] focus-within:ring-1 focus-within:ring-[#93ccff]/30 transition-all overflow-hidden flex items-center">
              <span className="material-symbols-outlined pl-3.5 text-[#89929b] text-[20px] pointer-events-none">tag</span>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Masukkan Kode Unik Tiket (contoh: TKT-2023-0855)..."
                className="w-full bg-transparent border-0 px-3 py-2.5 sm:py-3 text-[#dae2fd] text-xs sm:text-sm font-code focus:outline-none focus:ring-0 placeholder:text-[#89929b]"
                autoCapitalize="characters"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="pr-3 text-[#89929b] hover:text-[#dae2fd] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isSearching || !searchInput.trim()}
              className="px-6 py-2.5 sm:py-3 rounded-xl bg-[#25a475] hover:bg-[#68dba9] text-[#00311f] font-headline text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#25a475]/30 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            >
              {isSearching ? (
                <>
                  <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                  <span>Mencari...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">manage_search</span>
                  <span>Lacak Tiket</span>
                </>
              )}
            </button>
          </form>

          {/* Quick suggestions if available in cache */}
          {tickets.length > 0 && !activeTicket && (
            <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#89929b] font-label text-[11px]">Tiket baru-baru ini:</span>
              {tickets.slice(0, 3).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    const c = t.referenceCode.replace(/#/g, '');
                    setSearchInput(c);
                    setActiveCode(c);
                    window.history.pushState({ trackingCode: c }, '', `/track/${c}`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#93ccff] font-code text-[11px] transition-colors cursor-pointer"
                >
                  {t.referenceCode}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* State 1: Active Ticket Found */}
        {activeTicket && (
          <div className="space-y-6 animate-fadeIn">
            {/* Ticket Header & Status Overview */}
            <div className="relative bg-[#171f33]/90 border border-[#3f4850]/50 rounded-2xl p-6 lg:p-8 shadow-xl backdrop-blur-md overflow-hidden space-y-6">
              {/* Subtle accent glow line */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#93ccff] to-transparent opacity-75"></div>

              {/* Title & Metadata Top Row */}
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-4 border-b border-[#3f4850]/40">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#060e20] border border-[#3f4850]/60 font-code font-bold text-sm text-[#93ccff] flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">tag</span>
                      <span>{activeTicket.referenceCode}</span>
                    </span>

                    <button
                      type="button"
                      onClick={copyTicketCode}
                      className="px-2 py-1 rounded-md bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#bfc7d2] hover:text-[#93ccff] text-[11px] font-code flex items-center gap-1 transition-all cursor-pointer"
                      title="Salin Kode Tiket"
                    >
                      <span className="material-symbols-outlined text-[13px]">
                        {copiedCode ? 'check' : 'content_copy'}
                      </span>
                      <span>{copiedCode ? 'Tersalin' : 'Salin Kode'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={copyTrackingLink}
                      className="px-2.5 py-1 rounded-md bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#bfc7d2] hover:text-[#68dba9] text-[11px] font-code flex items-center gap-1 transition-all cursor-pointer"
                      title="Salin Tautan Web Pelacakan"
                    >
                      <span className="material-symbols-outlined text-[13px]">
                        {copiedLink ? 'check' : 'link'}
                      </span>
                      <span>{copiedLink ? 'Link Tersalin' : 'Salin Link'}</span>
                    </button>

                    <span className="px-2.5 py-1 rounded-full text-[11px] font-label font-semibold bg-[#222a3d] text-[#dae2fd] border border-[#3f4850]/50">
                      {activeTicket.category}
                    </span>
                  </div>

                  <h3 className="font-headline font-bold text-xl sm:text-2xl text-[#dae2fd] tracking-tight">
                    {activeTicket.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs font-body text-[#89929b]">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">person</span>
                      <span>Pelapor: <strong className="text-[#dae2fd]">{activeTicket.submitterName}</strong> ({activeTicket.submitterDivision})</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">schedule</span>
                      <span>Dibuat: <span className="font-code text-[#bfc7d2]">{activeTicket.createdAt}</span></span>
                    </span>
                  </div>
                </div>

                {/* Status Badge & Priority */}
                <div className="flex flex-wrap lg:flex-col items-start lg:items-end gap-2 shrink-0">
                  <div className="px-3.5 py-1.5 rounded-full bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#93ccff] animate-ping"></span>
                    <span className="font-headline text-xs font-bold text-[#93ccff]">
                      {activeTicket.status === 'ON_DESK'
                        ? '1. Menunggu Triage On-Desk'
                        : activeTicket.status === 'IN_PROGRESS'
                        ? '2. Sedang Dikerjakan Teknisi'
                        : activeTicket.status === 'UNDER_VERIFICATION'
                        ? '3. Tahap Verifikasi Kualitas'
                        : activeTicket.status === 'RESOLVED'
                        ? '4. Selesai (Menunggu Tutup)'
                        : '4. Tiket Telah Ditutup'}
                    </span>
                  </div>

                  <div className="px-3 py-1 rounded-full bg-[#222a3d] border border-[#3f4850]/60 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-[#e0b757]">flag</span>
                    <span className="font-code text-xs text-[#e0b757] font-semibold">
                      Urgensi: {activeTicket.priorityLabel || activeTicket.priority} (SLA: {activeTicket.slaTargetFormatted})
                    </span>
                  </div>
                </div>
              </div>

              {/* 4-Stage ITSM Stepper Progress */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="font-headline font-semibold text-xs text-[#dae2fd] uppercase tracking-wider">
                    Tahapan Alur Pengerjaan (ITSM 4-Stage Progression)
                  </span>
                  <span className="font-code text-xs font-bold text-[#68dba9]">
                    Progres: {activeTicket.progressPercent}%
                  </span>
                </div>

                {/* Progress Bar Container */}
                <div className="w-full h-2 rounded-full bg-[#060e20] overflow-hidden border border-[#3f4850]/40">
                  <div
                    className="h-full bg-gradient-to-r from-[#3198dc] via-[#25a475] to-[#68dba9] rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(104,219,169,0.5)]"
                    style={{ width: `${Math.max(10, activeTicket.progressPercent)}%` }}
                  ></div>
                </div>

                {/* Stepper Cards */}
                {(() => {
                  const { currentStepNumber, stages } = getStageInfo(activeTicket);
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2">
                      {stages.map((stage) => {
                        const isDone = stage.step < currentStepNumber;
                        const isCurrent = stage.step === currentStepNumber;
                        const isUpcoming = stage.step > currentStepNumber;

                        return (
                          <div
                            key={stage.step}
                            className={`p-3.5 rounded-xl border transition-all ${
                              isCurrent
                                ? 'bg-[#3198dc]/15 border-[#93ccff]/60 shadow-[0_0_15px_rgba(49,152,220,0.15)] ring-1 ring-[#93ccff]/40'
                                : isDone
                                ? 'bg-[#25a475]/10 border-[#68dba9]/40'
                                : 'bg-[#060e20]/60 border-[#3f4850]/40 opacity-70'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center font-code text-[11px] font-bold ${
                                  isDone
                                    ? 'bg-[#25a475] text-[#00311f]'
                                    : isCurrent
                                    ? 'bg-[#93ccff] text-[#003351] animate-pulse'
                                    : 'bg-[#222a3d] text-[#89929b]'
                                }`}
                              >
                                {isDone ? '✓' : stage.step}
                              </span>

                              <span className="material-symbols-outlined text-[18px] text-[#89929b]">
                                {stage.icon}
                              </span>
                            </div>

                            <p
                              className={`font-headline font-bold text-xs ${
                                isCurrent
                                  ? 'text-[#93ccff]'
                                  : isDone
                                  ? 'text-[#68dba9]'
                                  : 'text-[#bfc7d2]'
                              }`}
                            >
                              {stage.title}
                            </p>
                            <p className="font-body text-[10px] text-[#89929b] mt-0.5 leading-relaxed">
                              {stage.desc}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {/* 2-Column Details: PIC / Hardware / Activity */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#3f4850]/40">
                {/* Left: Perangkat & Petugas Teknisi */}
                <div className="space-y-4">
                  {/* PIC Teknisi Card */}
                  <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-headline font-semibold text-xs text-[#89929b] uppercase tracking-wider">
                        Teknisi Penanggung Jawab (PIC)
                      </span>
                      <span className="w-2 h-2 rounded-full bg-[#68dba9]" title="PIC Online"></span>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <div className="w-10 h-10 rounded-xl bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] font-bold text-sm shadow-inner">
                        {activeTicket.technicianAvatar || 'IT'}
                      </div>
                      <div className="leading-tight">
                        <p className="font-headline font-bold text-sm text-[#dae2fd]">
                          {activeTicket.technicianName || 'Meja Triage IT Desk'}
                        </p>
                        <p className="font-body text-xs text-[#93ccff] mt-0.5">
                          {activeTicket.technicianRole || 'Staf IT Support'}
                        </p>
                        <p className="font-code text-[11px] text-[#89929b] mt-0.5">
                          Lokasi: {activeTicket.benchStation || 'Hardware Lab Meja #01 (Lantai 2)'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Device Specification */}
                  <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/50 space-y-2">
                    <span className="font-headline font-semibold text-xs text-[#89929b] uppercase tracking-wider block">
                      Perangkat & Kepemilikan
                    </span>
                    <div className="space-y-1">
                      <p className="font-headline font-bold text-sm text-[#dae2fd]">
                        {activeTicket.device}
                      </p>
                      <p className="font-code text-xs text-[#bfc7d2]">
                        S/N / Tag: <span className="text-[#93ccff]">{activeTicket.assetTag}</span> • {activeTicket.ownership || 'Aset Kantor'}
                      </p>
                      {activeTicket.location && (
                        <p className="font-body text-[11px] text-[#89929b]">
                          Stasiun Kerja: {activeTicket.location}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Deskripsi Masalah */}
                  <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/50 space-y-2">
                    <span className="font-headline font-semibold text-xs text-[#89929b] uppercase tracking-wider block">
                      Ringkasan Kendala
                    </span>
                    <p className="font-body text-xs text-[#dae2fd] leading-relaxed whitespace-pre-line">
                      {activeTicket.realityDescription || activeTicket.description}
                    </p>
                  </div>
                </div>

                {/* Right: Live Progress Activity Timeline */}
                <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/50 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#3f4850]/40">
                      <span className="font-headline font-semibold text-xs text-[#89929b] uppercase tracking-wider flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-[#93ccff]">history</span>
                        <span>Catatan & Linimasa Progres</span>
                      </span>
                      <span className="font-code text-[11px] text-[#68dba9] flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-pulse"></span>
                        Live Update
                      </span>
                    </div>

                    {/* Timeline List */}
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                      {activeTicket.logs && activeTicket.logs.length > 0 ? (
                        activeTicket.logs.map((log, idx) => (
                          <div key={idx} className="relative pl-5 pb-3 border-l-2 border-[#3f4850]/60 last:border-0 last:pb-0">
                            <span className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-[#93ccff]"></span>
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="font-code text-[10px] text-[#68dba9] font-bold">{log.tag}</span>
                              <span className="font-code text-[10px] text-[#89929b]">{log.time}</span>
                            </div>
                            <p className="font-body text-xs text-[#dae2fd] leading-relaxed">
                              {log.message}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-6 text-xs text-[#89929b]">
                          Belum ada catatan aktivitas tambahan untuk tiket ini.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions Toolbar */}
                  <div className="pt-4 border-t border-[#3f4850]/40 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPrintModalOpen(true)}
                      className="px-3.5 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">print</span>
                      <span>Cetak Struk Tiket (PDF)</span>
                    </button>

                    <button
                      type="button"
                      onClick={copyTrackingLink}
                      className="px-3.5 py-2 rounded-xl bg-[#3198dc]/20 hover:bg-[#3198dc]/30 border border-[#93ccff]/40 text-[#93ccff] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">share</span>
                      <span>{copiedLink ? 'Tautan Tersalin!' : 'Bagikan Link'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* State 2: Searching or Initial Blank */}
        {!activeTicket && (
          <div className="bg-[#171f33]/60 border border-[#3f4850]/40 rounded-2xl p-8 sm:p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#222a3d] border border-[#3f4850]/60 flex items-center justify-center mx-auto text-[#93ccff]">
              <span className="material-symbols-outlined text-3xl">
                {hasSearched ? 'search_off' : 'qr_code_scanner'}
              </span>
            </div>

            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="font-headline font-bold text-lg text-[#dae2fd]">
                {hasSearched
                  ? `Tiket "${activeCode}" Tidak Ditemukan`
                  : 'Lacak Perkembangan Tiket Anda'}
              </h3>
              <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                {hasSearched
                  ? 'Pastikan nomor referensi yang Anda masukkan sudah benar (contoh format: TKT-2023-0855). Anda juga dapat menghubungi meja IT Support jika tiket baru saja dibuat secara manual.'
                  : 'Halaman ini dapat diakses kapan pun oleh seluruh karyawan tanpa harus melakukan login. Cukup simpan tautan unik atau kode tiket Anda.'}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (onNavigateToUserPortal) {
                    onNavigateToUserPortal();
                  } else {
                    window.location.href = '/user';
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-[#25a475] hover:bg-[#68dba9] text-[#00311f] font-headline text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#25a475]/30 transition-all cursor-pointer active:scale-95"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Laporkan Kendala / Buat Tiket Baru</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Modal Cetak Struk Tiket (PDF) */}
      {activeTicket && (
        <TicketIntakeDocketPrintModal
          isOpen={isPrintModalOpen}
          ticket={activeTicket}
          onClose={() => setIsPrintModalOpen(false)}
        />
      )}
    </div>
  );
};

