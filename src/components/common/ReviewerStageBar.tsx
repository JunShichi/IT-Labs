import React, { useState } from 'react';
import { Ticket } from '../../types/itsm';

interface ReviewerStageBarProps {
  currentTicket: Ticket | null;
  ticketCount?: number;
  onClearDatabase?: () => void;
  onLoadSampleData?: () => void;
  onOpenCreateTicket?: () => void;
  onSetStage?: (stage: 'ON_DESK' | 'IN_PROGRESS' | 'UNDER_VERIFICATION' | 'CLOSED') => void;
  onResetTicket?: () => void;
  currentRole?: string;
  onSwitchRole?: (role: any) => void;
}

export const ReviewerStageBar: React.FC<ReviewerStageBarProps> = ({
  currentTicket,
  ticketCount = 0,
  onClearDatabase,
  onLoadSampleData,
  onOpenCreateTicket,
  onSetStage,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Deteksi apakah tiket saat ini adalah Tiket Sampel/Demo atau Tiket Baru buatan pengguna
  const isDemoTicket = Boolean(
    currentTicket?.isDemoTicket === true ||
    currentTicket?.id === 'tkt-004' ||
    currentTicket?.referenceCode?.includes('0855')
  );

  const status = currentTicket?.status || 'ON_DESK';

  const stages: {
    key: 'ON_DESK' | 'IN_PROGRESS' | 'UNDER_VERIFICATION' | 'CLOSED';
    label: string;
    stepNumber: string;
    icon: string;
    color: string;
    bgColor: string;
    borderColor: string;
  }[] = [
    {
      key: 'ON_DESK',
      label: '1. On-Desk & Triage',
      stepNumber: '01',
      icon: 'inbox',
      color: 'text-[#93ccff]',
      bgColor: 'bg-[#3198dc]/20',
      borderColor: 'border-[#93ccff]/40',
    },
    {
      key: 'IN_PROGRESS',
      label: '2. Pengerjaan / Eksekusi',
      stepNumber: '02',
      icon: 'engineering',
      color: 'text-[#e0b757]',
      bgColor: 'bg-[#e0b757]/20',
      borderColor: 'border-[#e0b757]/40',
    },
    {
      key: 'UNDER_VERIFICATION',
      label: '3. Verifikasi 2-Tahap',
      stepNumber: '03',
      icon: 'verified_user',
      color: 'text-[#a882ff]',
      bgColor: 'bg-[#a882ff]/20',
      borderColor: 'border-[#a882ff]/40',
    },
    {
      key: 'CLOSED',
      label: '4. Selesai & Ditutup',
      stepNumber: '04',
      icon: 'task_alt',
      color: 'text-[#68dba9]',
      bgColor: 'bg-[#25a475]/20',
      borderColor: 'border-[#68dba9]/40',
    },
  ];

  if (isCollapsed) {
    return (
      <aside aria-label="Reviewer Status Panel" className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsCollapsed(false)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#131b2e] border-2 border-[#93ccff]/60 text-[#dae2fd] shadow-2xl hover:border-[#93ccff] hover:bg-[#1a233a] transition-all cursor-pointer backdrop-blur-md group"
          title="Buka Panel Status & Database"
        >
          <span className="material-symbols-outlined text-[#93ccff] text-[18px]">
            dataset
          </span>
          <span className="font-headline font-bold text-xs tracking-wide">
            {isDemoTicket ? 'Demo Case' : 'Tiket Baru'} ({ticketCount} Tiket)
          </span>
          <span className="w-2 h-2 rounded-full bg-[#68dba9] animate-pulse"></span>
        </button>
      </aside>
    );
  }

  return (
    <aside aria-label="Reviewer Status Panel" className="w-full bg-[#0d1527] border-b border-[#3f4850]/50 shadow-md px-3 sm:px-4 py-1.5 z-30 select-none backdrop-blur-md">
      <div className="max-w-[1720px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Left: Active Ticket Status Indicator */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 overflow-x-auto no-scrollbar py-0.5">
          <div className="flex items-center gap-1.5 shrink-0">
            {currentTicket ? (
              <div className="flex items-center gap-1.5">
                <span className="font-headline font-semibold text-[11px] text-[#89929b] hidden md:inline">
                  {isDemoTicket ? 'Kasus Sampel (Demo):' : 'Tiket Baru (Inputan Karyawan):'}
                </span>
                <span className={`px-1.5 py-0.5 rounded font-code text-[11px] font-bold border ${
                  isDemoTicket
                    ? 'bg-[#a882ff]/15 text-[#c0a2ff] border-[#a882ff]/30'
                    : 'bg-[#93ccff]/15 text-[#93ccff] border-[#93ccff]/30'
                }`}>
                  {currentTicket.referenceCode}
                </span>
                <span className="text-[11px] font-body text-[#dae2fd] max-w-[240px] truncate hidden sm:inline">
                  {currentTicket.title}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-code font-bold ml-1 ${
                  currentTicket.status === 'CLOSED'
                    ? 'bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30'
                    : currentTicket.status === 'UNDER_VERIFICATION'
                    ? 'bg-[#a882ff]/20 text-[#c0a2ff] border border-[#a882ff]/30'
                    : currentTicket.status === 'IN_PROGRESS'
                    ? 'bg-[#e0b757]/20 text-[#ffe082] border border-[#e0b757]/30'
                    : 'bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30'
                }`}>
                  {currentTicket.statusLabel}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#68dba9] animate-ping"></span>
                <span className="px-2 py-0.5 rounded font-code text-[11px] font-bold bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40">
                  Database Kosong (0 Tiket - Siap Uji Alur Mandiri)
                </span>
                {onOpenCreateTicket && (
                  <button
                    type="button"
                    onClick={onOpenCreateTicket}
                    className="px-2.5 py-0.5 rounded-lg bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] hover:text-white font-headline text-xs font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">add_circle</span>
                    <span>+ Input Tiket Baru</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* SIMULASI TAHAP: HANYA DITAMPILKAN PADA KASUS SAMPEL / DEMO TICKET.
              PADA TIKET BARU BUATAN PENGGUNA, TOMBOL SIMULASI INI DITIADAKAN */}
          {isDemoTicket && currentTicket && onSetStage && (
            <div className="flex items-center gap-1.5 shrink-0 pl-2 border-l border-[#3f4850]/50">
              <span className="text-[10px] font-code text-[#89929b] font-medium mr-0.5 whitespace-nowrap">
                SIMULASI TAHAP:
              </span>
              {stages.map((stg) => {
                const isActive =
                  stg.key === status ||
                  (stg.key === 'CLOSED' && currentTicket?.isFinalClosed);

                return (
                  <button
                    key={stg.key}
                    type="button"
                    onClick={() => onSetStage(stg.key)}
                    className={`px-2.5 py-1 rounded-lg font-headline text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer whitespace-nowrap ${
                      isActive
                        ? `${stg.bgColor} ${stg.borderColor} ${stg.color} ring-1 ring-current shadow-sm`
                        : 'bg-[#171f33]/80 hover:bg-[#222a3d] border-[#3f4850]/40 text-[#bfc7d2] hover:text-[#dae2fd]'
                    }`}
                    title={`Simulasikan tiket demo ke ${stg.label}`}
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      {stg.icon}
                    </span>
                    <span>{stg.label}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Indikator Alur Murni (Jika Tiket Baru) */}
          {!isDemoTicket && currentTicket && (
            <div className="hidden lg:flex items-center gap-1.5 shrink-0 pl-2 border-l border-[#3f4850]/50 text-[11px] font-code text-[#68dba9]">
              <span className="flex items-center gap-1.5 bg-[#25a475]/15 border border-[#68dba9]/30 px-2 py-0.5 rounded-md">
                <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span>
                <span>Alur Alami Aktif (Simulasi Tahap Ditiadakan)</span>
              </span>
            </div>
          )}
        </div>

        {/* Right: Database Controls (Kosongkan DB & Muat Demo) & Collapse Toggle */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          {/* Tombol Kosongkan Database untuk Uji Alur Mandiri */}
          {onClearDatabase && (
            <button
              type="button"
              onClick={onClearDatabase}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-headline font-semibold transition-all cursor-pointer whitespace-nowrap ${
                ticketCount === 0
                  ? 'bg-[#25a475]/15 border-[#68dba9]/40 text-[#68dba9]'
                  : 'bg-[#222a3d] hover:bg-[#93000a]/30 border-[#3f4850]/50 hover:border-[#ffb4ab]/50 text-[#bfc7d2] hover:text-[#ffb4ab]'
              }`}
              title="Kosongkan database (0 tiket) untuk memulai pengujian alur tiket baru secara mandiri"
            >
              <span className="material-symbols-outlined text-[15px]">delete_sweep</span>
              <span>Kosongkan DB</span>
            </button>
          )}

          {/* Tombol Muat Data Demo Sampel */}
          {onLoadSampleData && (
            <button
              type="button"
              onClick={onLoadSampleData}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#222a3d] hover:bg-[#3198dc]/30 border border-[#3f4850]/50 hover:border-[#93ccff]/50 text-[#bfc7d2] hover:text-[#93ccff] transition-all cursor-pointer font-headline text-xs font-semibold whitespace-nowrap"
              title="Muat data sampel demo (#TKT-2023-0855) untuk demo atau referensi"
            >
              <span className="material-symbols-outlined text-[15px]">dataset</span>
              <span>Muat Demo</span>
            </button>
          )}

          {/* Collapse button */}
          <button
            type="button"
            onClick={() => setIsCollapsed(true)}
            className="p-1 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#89929b] hover:text-[#dae2fd] transition-all cursor-pointer flex items-center justify-center ml-1"
            title="Sembunyikan bilah status ini"
          >
            <span className="material-symbols-outlined text-[16px]">expand_less</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
