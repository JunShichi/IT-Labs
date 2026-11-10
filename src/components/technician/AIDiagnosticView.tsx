import React from 'react';
import { Ticket } from '../../types/itsm';

interface AIDiagnosticViewProps {
  ticket: Ticket | null;
  onApplySolution?: () => void;
}

export const AIDiagnosticView: React.FC<AIDiagnosticViewProps> = ({ ticket }) => {
  return (
    <div className="space-y-3.5 sm:space-y-6 max-w-7xl mx-auto pb-8 sm:pb-12">
      {/* 1. Header Bar */}
      <section className="p-3.5 sm:p-6 rounded-xl sm:rounded-2xl bg-[#171f33]/90 border border-[#3f4850]/40 shadow-sm backdrop-blur-md space-y-3 sm:space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-[#222a3d] text-[#89929b] border border-[#3f4850]/50 shadow-sm">
              <span className="material-symbols-outlined text-xl sm:text-2xl">psychology</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                <h2 className="font-headline font-bold text-base sm:text-xl text-[#dae2fd]">
                  Diagnostik AI & Root Cause Analysis (RCA)
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-[#d97706]/20 border border-[#d97706]/40 text-[#fbbf24] font-code text-[10px] sm:text-xs font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px]">hourglass_empty</span>
                  AI DINONAKTIFKAN
                </span>
              </div>
              <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] mt-0.5">
                Kontainer inferensi AI, failure tree, dan analisis akar masalah otomatis ditiadakan sementara.
              </p>
            </div>
          </div>

          {ticket && (
            <div className="flex items-center gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#060e20] border border-[#3f4850]/50 text-[11px] sm:text-xs shrink-0 font-code">
              <span className="material-symbols-outlined text-sm text-[#93ccff]">confirmation_number</span>
              <span className="text-[#93ccff] font-bold">{ticket.referenceCode}</span>
              <span className="text-[#89929b]">|</span>
              <span className="truncate max-w-[180px] sm:max-w-[220px] text-[#dae2fd]">{ticket.title}</span>
            </div>
          )}
        </div>
      </section>

      {/* 2. Main Empty State Container */}
      <section className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-xl sm:rounded-2xl p-4 sm:p-8 md:p-14 shadow-xl text-center">
        <div className="max-w-2xl mx-auto flex flex-col items-center justify-center space-y-2.5 sm:space-y-4">
          <div className="w-12 h-12 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl bg-[#3131c0]/15 border border-[#c0c1ff]/30 flex items-center justify-center text-[#c0c1ff] shadow-lg">
            <span className="material-symbols-outlined text-2xl sm:text-4xl">psychology_alt</span>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-headline font-bold text-lg text-[#dae2fd]">
              Pengetesan Demo Diagnostik AI & RCA
            </h3>
            <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-code bg-[#222a3d] text-[#93ccff] border border-[#3f4850]/60 font-semibold">
              Status: Menunggu Modelling AI
            </span>
          </div>

          <p className="text-xs text-[#bfc7d2] leading-relaxed max-w-xl">
            Saat ini hanya pengetesan demo, jadi AI Analyzer, Diagnostik AI Multi-Vektor, dan Root Cause Analysis (RCA) belum berjalan. DIperlukan modelling agar dapat difungsikan.
          </p>

          {/* Fallback Operational Protocols */}
          <div className="w-full pt-4 text-left grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[#e0b757] font-semibold text-xs font-headline">
                <span className="material-symbols-outlined text-base">terminal</span>
                <span>Triage Manual On Desk</span>
              </div>
              <p className="text-[11px] text-[#89929b] leading-relaxed">
                Pemeriksaan fisik dan analisis kendala perangkat ditangani langsung oleh teknisi melalui pengujian perangkat keras dan jaringan di meja servis.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[#93ccff] font-semibold text-xs font-headline">
                <span className="material-symbols-outlined text-base">hub</span>
                <span>Workflow Terstruktur</span>
              </div>
              <p className="text-[11px] text-[#89929b] leading-relaxed">
                Penyusunan urutan langkah eksekusi dikelola secara manual pada kanvas On Desk Planner sesuai kebutuhan riil kasus yang dihadapi.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[#68dba9] font-semibold text-xs font-headline">
                <span className="material-symbols-outlined text-base">verified_user</span>
                <span>Validasi QC Internal</span>
              </div>
              <p className="text-[11px] text-[#89929b] leading-relaxed">
                Hasil perbaikan diverifikasi berpedoman pada SOP resmi IT Operations dan ditandatangani oleh pemegang otorisasi IT Operations Manager.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0b1326] border border-[#3f4850]/30 text-[11px] text-[#89929b] max-w-lg w-full flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-[#e0b757] text-base">lightbulb</span>
            <span>
              Kontainer ini siap menerima data dan model resmi segera setelah arsitektur model AI selesai dimodelkan.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
