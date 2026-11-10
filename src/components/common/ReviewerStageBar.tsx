import React, { useState } from 'react';
import { Ticket } from '../../types/itsm';

interface ReviewerStageBarProps {
  currentTicket: Ticket | null;
  ticketCount?: number;
  onClearDatabase?: () => void;
  onOpenCreateTicket?: () => void;
  currentRole?: string;
  onSwitchRole?: (role: any) => void;
}

export const ReviewerStageBar: React.FC<ReviewerStageBarProps> = ({
  currentTicket,
  ticketCount = 0,
  onClearDatabase,
  onOpenCreateTicket,
  currentRole,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const status = currentTicket?.status || 'ON_DESK';

  const stages: {
    key: 'ON_DESK' | 'IN_PROGRESS' | 'UNDER_VERIFICATION' | 'CLOSED';
    label: string;
    stepNumber: string;
    icon: string;
  }[] = [
    {
      key: 'ON_DESK',
      label: 'On-Desk Triage',
      stepNumber: '1',
      icon: 'inbox',
    },
    {
      key: 'IN_PROGRESS',
      label: 'Dalam Pengerjaan',
      stepNumber: '2',
      icon: 'engineering',
    },
    {
      key: 'UNDER_VERIFICATION',
      label: 'Verifikasi 2-Tahap',
      stepNumber: '3',
      icon: 'verified_user',
    },
    {
      key: 'CLOSED',
      label: 'Selesai & Ditutup',
      stepNumber: '4',
      icon: 'task_alt',
    },
  ];

  if (isCollapsed) {
    return (
      <aside aria-label="Reviewer Status Panel" className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsCollapsed(false)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#131b2e] border-2 border-[#93ccff]/60 text-[#dae2fd] shadow-2xl hover:border-[#93ccff] hover:bg-[#1a233a] transition-all cursor-pointer backdrop-blur-md group"
          title="Buka Panel Status Sesi Demo"
        >
          <span className="material-symbols-outlined text-[#93ccff] text-[18px]">
            quiz
          </span>
          <span className="font-headline font-bold text-xs tracking-wide">
            Mode Usability Test ({ticketCount} Tiket)
          </span>
          <span className="w-2 h-2 rounded-full bg-[#68dba9] animate-pulse"></span>
        </button>
      </aside>
    );
  }

  return (
    <aside aria-label="Reviewer Status Panel" className="w-full max-w-full overflow-hidden bg-[#0d1527]/85 border-b border-[#3f4850]/50 shadow-md px-2 sm:px-4 py-1 sm:py-1.5 z-30 select-none backdrop-blur-md">
      <div className="max-w-[1720px] mx-auto flex items-center justify-between gap-1.5 sm:gap-2.5 text-[10px] sm:text-xs py-0.5 min-w-0">
        {/* Left: Mode Demo & Active Ticket Status Indicator */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 overflow-hidden">
          {/* Badge Mode Usability Testing */}
          <div className="flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md sm:rounded-lg bg-[#3198dc]/15 border border-[#93ccff]/40 text-[#93ccff] font-code text-[10px] sm:text-[11px] font-bold shrink-0">
            <span className="material-symbols-outlined text-[13px] sm:text-[14px]">quiz</span>
            <span className="hidden xl:inline">USABILITY TEST: ALUR ISIAN MANUAL KARYAWAN</span>
            <span className="xl:hidden font-mono">USABILITY TEST</span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 shrink-0 pl-1 border-l border-[#3f4850]/50">
            {currentTicket ? (
              <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                <span className="px-1.5 py-0.2 sm:py-0.5 rounded font-code text-[10px] sm:text-[11px] font-bold bg-[#93ccff]/15 text-[#93ccff] border border-[#93ccff]/30 shrink-0">
                  {currentTicket.referenceCode}
                </span>
                <span className="text-[11px] font-body text-[#dae2fd] max-w-[140px] md:max-w-[200px] truncate hidden md:inline">
                  {currentTicket.title}
                </span>
                <span className={`px-1.5 sm:px-2 py-0.2 sm:py-0.5 rounded text-[9px] sm:text-[10px] font-code font-bold ml-0.5 sm:ml-1 shrink-0 ${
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

                {/* Real-time lifecycle step tracker (Read-Only) */}
                <div className="hidden 2xl:flex items-center gap-1 pl-2 border-l border-[#3f4850]/40 text-[10px] font-code">
                  {stages.map((stg, idx) => {
                    const isPassed =
                      (stg.key === 'ON_DESK') ||
                      (stg.key === 'IN_PROGRESS' && (status === 'IN_PROGRESS' || status === 'UNDER_VERIFICATION' || status === 'CLOSED')) ||
                      (stg.key === 'UNDER_VERIFICATION' && (status === 'UNDER_VERIFICATION' || status === 'CLOSED')) ||
                      (stg.key === 'CLOSED' && status === 'CLOSED');

                    const isCurrent = stg.key === status;

                    return (
                      <React.Fragment key={stg.key}>
                        {idx > 0 && <span className="text-[#89929b]">→</span>}
                        <span className={`px-1.5 py-0.5 rounded flex items-center gap-1 ${
                          isCurrent
                            ? 'bg-[#93ccff]/25 text-[#93ccff] font-bold border border-[#93ccff]/40 ring-1 ring-[#93ccff]/30'
                            : isPassed
                            ? 'bg-[#25a475]/15 text-[#68dba9]'
                            : 'text-[#89929b] opacity-60'
                        }`}>
                          <span>{stg.stepNumber}. {stg.label}</span>
                        </span>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-ping shrink-0"></span>
                <span className="px-1.5 py-0.2 sm:px-2 sm:py-0.5 rounded font-code text-[9px] sm:text-[10px] font-bold bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 truncate">
                  <span className="hidden xl:inline">Database Bersih (0 Tiket) • Siap Diisi Manual oleh Peserta Interview</span>
                  <span className="hidden md:inline xl:hidden">Database Bersih (0 Tiket)</span>
                  <span className="md:hidden">Bersih (0 Tiket)</span>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Action Buttons for Staf IT & Participant */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 ml-auto">
          {/* Quick Create Ticket for Interview Participant */}
          {onOpenCreateTicket && (
            <button
              type="button"
              onClick={onOpenCreateTicket}
              className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] hover:text-white font-headline text-[10px] sm:text-xs font-bold transition-all shadow-sm flex items-center gap-0.5 sm:gap-1 cursor-pointer whitespace-nowrap shrink-0"
              title="Buka form input tiket baru untuk sesi interview karyawan"
            >
              <span className="material-symbols-outlined text-[13px] sm:text-[15px]">add_circle</span>
              <span className="hidden sm:inline">+ Input Tiket Baru</span>
              <span className="sm:hidden">+ Tiket</span>
            </button>
          )}

          {/* Tombol Staf IT: Bersihkan Data Tiket Demo */}
          {onClearDatabase && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Bersihkan seluruh data tiket demo & pengujian agar database kembali bersih (0 tiket)?')) {
                  onClearDatabase();
                }
              }}
              className={`flex items-center gap-0.5 sm:gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg border text-[10px] sm:text-xs font-headline font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                ticketCount === 0
                  ? 'bg-[#222a3d] border-[#3f4850]/40 text-[#89929b] opacity-60'
                  : 'bg-[#222a3d] hover:bg-[#93000a]/30 border-[#3f4850]/50 hover:border-[#ffb4ab]/50 text-[#ffb4ab]'
              }`}
              title="Staf IT: Bersihkan seluruh data tiket demo dan kembalikan ke 0 tiket"
            >
              <span className="material-symbols-outlined text-[13px] sm:text-[15px]">delete_sweep</span>
              <span className="hidden sm:inline">Reset ({ticketCount})</span>
              <span className="sm:hidden">Reset</span>
            </button>
          )}

          {/* Collapse button */}
          <button
            type="button"
            onClick={() => setIsCollapsed(true)}
            className="p-0.5 sm:p-1 rounded-md sm:rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#89929b] hover:text-[#dae2fd] transition-all cursor-pointer flex items-center justify-center ml-0.5 shrink-0"
            title="Sembunyikan bilah status ini"
          >
            <span className="material-symbols-outlined text-[14px] sm:text-[16px]">expand_less</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
