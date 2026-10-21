import React, { useState } from 'react';
import { Ticket, UserRole } from '../../types/itsm';

interface ReviewerStageBarProps {
  currentTicket: Ticket | null;
  onSetStage: (stage: 'ON_DESK' | 'IN_PROGRESS' | 'UNDER_VERIFICATION' | 'CLOSED') => void;
  onResetTicket: () => void;
}

export const ReviewerStageBar: React.FC<ReviewerStageBarProps> = ({
  currentTicket,
  onSetStage,
  onResetTicket,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const status = currentTicket?.status || 'UNDER_VERIFICATION';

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
      <aside aria-label="Reviewer Inspector Panel" className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsCollapsed(false)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#131b2e] border-2 border-[#93ccff]/60 text-[#dae2fd] shadow-2xl hover:border-[#93ccff] hover:bg-[#1a233a] transition-all cursor-pointer backdrop-blur-md group"
          title="Buka Panel Reviewer & Stage Navigator"
        >
          <span className="material-symbols-outlined text-[#93ccff] text-[18px] group-hover:rotate-45 transition-transform">
            tune
          </span>
          <span className="font-headline font-bold text-xs tracking-wide">
            Stage Reviewer (Kasus Tunggal)
          </span>
          <span className="w-2 h-2 rounded-full bg-[#68dba9] animate-pulse"></span>
        </button>
      </aside>
    );
  }

  return (
    <aside aria-label="Reviewer Inspector Panel" className="w-full bg-[#0d1527] border-b border-[#3f4850]/50 shadow-md px-3 sm:px-4 py-1.5 z-30 select-none backdrop-blur-md">
      <div className="max-w-[1720px] mx-auto flex items-center justify-between gap-3 text-xs">
        {/* Left: Identifier + Stage Buttons grouped together on the left */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 overflow-x-auto no-scrollbar py-0.5">
          {/* Ticket Identifier Badge */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-6 h-6 rounded-md bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff]">
              <span className="material-symbols-outlined text-[15px]">speed</span>
            </div>
            <span className="font-headline font-bold text-xs text-[#dae2fd] hidden md:inline">
              Inspector:
            </span>
            <span className="px-1.5 py-0.5 rounded font-code text-[11px] font-bold bg-[#93ccff]/15 text-[#93ccff] border border-[#93ccff]/30">
              #TKT-2023-0855
            </span>
          </div>

          <div className="h-4 w-[1px] bg-[#3f4850]/60 shrink-0"></div>

          {/* Stage Buttons - left-aligned */}
          <div className="flex items-center gap-1.5 shrink-0">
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
                  title={`Pindahkan tiket ini ke ${stg.label}`}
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
        </div>

        {/* Right: Reset & Collapse Controls */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          {/* Reset button */}
          <button
            type="button"
            onClick={onResetTicket}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 hover:border-[#ffb4ab]/50 text-[#bfc7d2] hover:text-[#ffb4ab] transition-all cursor-pointer font-headline text-xs font-semibold whitespace-nowrap"
            title="Reset tiket #TKT-2023-0855 kembali ke kondisi awal"
          >
            <span className="material-symbols-outlined text-[15px]">restart_alt</span>
            <span>Reset Kasus</span>
          </button>

          {/* Collapse button */}
          <button
            type="button"
            onClick={() => setIsCollapsed(true)}
            className="p-1 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#89929b] hover:text-[#dae2fd] transition-all cursor-pointer flex items-center justify-center"
            title="Sembunyikan panel inspector ke floating button"
          >
            <span className="material-symbols-outlined text-[16px]">expand_less</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
