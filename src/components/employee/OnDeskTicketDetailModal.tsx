import React from 'react';
import { Ticket } from '../../types/itsm';

interface OnDeskTicketDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: Ticket | null;
  onPrintTicket: (ticket: Ticket) => void;
  onOpenSpec?: (ticket: Ticket) => void;
}

export const OnDeskTicketDetailModal: React.FC<OnDeskTicketDetailModalProps> = ({
  isOpen,
  onClose,
  ticket,
  onPrintTicket,
  onOpenSpec,
}) => {
  if (!isOpen || !ticket) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#060e20]/80 backdrop-blur-md overflow-y-auto animate-fadeIn select-none">
      <div className="w-full max-w-3xl bg-[#131b2e] border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff]">
              <span className="material-symbols-outlined text-2xl">confirmation_number</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-code font-bold text-sm text-[#93ccff]">
                  {ticket.referenceCode}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#222a3d] border border-[#93ccff]/40 text-[#93ccff] font-label text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#93ccff] animate-pulse"></span>
                  On Desk • Menunggu Alokasi
                </span>
              </div>
              <p className="font-body text-xs text-[#89929b] mt-0.5">
                Didaftarkan: {ticket.createdAt} • Meja Triage IT Helpdesk NOC
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPrintTicket(ticket)}
              className="px-3 py-1.5 rounded-xl bg-[#222a3d] hover:bg-[#3198dc]/30 border border-[#93ccff]/40 text-[#93ccff] font-headline text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
              title="Cetak Struk Transaksi & Work Order IT (PDF)"
            >
              <span className="material-symbols-outlined text-[17px]">print</span>
              <span>Cetak Tiket (PDF)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#bfc7d2] hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
              title="Tutup Modal"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#0b1326]/60 font-body text-xs text-[#dae2fd]">
          {/* Status SLA & Triage Banner */}
          <div className="p-4 rounded-xl bg-[#171f33] border border-[#3f4850]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#93000a]/20 border border-[#ffb4ab]/40 flex items-center justify-center text-[#ffb4ab] shrink-0">
                <span className="material-symbols-outlined text-xl">hourglass_top</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-headline font-bold text-xs text-[#dae2fd]">
                    Prioritas Penanganan: {ticket.priorityLabel || ticket.priority}
                  </span>
                  <span className="font-code text-[11px] text-[#ffb4ab] bg-[#93000a]/30 px-2 py-0.2 rounded border border-[#ffb4ab]/30 font-semibold">
                    Target SLA: &lt; {ticket.slaTargetMinutes || 60} Menit
                  </span>
                </div>
                <p className="text-[11px] text-[#89929b] mt-0.5">
                  Estimasi respon On-Desk rata-rata 18 menit. Stasiun Triage:{' '}
                  <span className="text-[#93ccff] font-medium font-code">
                    {ticket.benchStation || 'Hardware Bench #01'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-code text-[11px] text-[#68dba9] bg-[#25a475]/15 border border-[#68dba9]/30 px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span>
                CMDB Verified
              </span>
            </div>
          </div>

          {/* Grid Informasi Pemohon & Objek Perangkat */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Box 1: Info Karyawan Pemohon */}
            <div className="p-4 rounded-xl bg-[#171f33] border border-[#3f4850]/40 space-y-2.5">
              <div className="flex items-center gap-2 border-b border-[#3f4850]/40 pb-2">
                <span className="material-symbols-outlined text-[#93ccff] text-[18px]">person</span>
                <h4 className="font-headline font-bold text-xs uppercase tracking-wider text-[#dae2fd]">
                  Identitas Karyawan Pemohon
                </h4>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#89929b]">Nama Lengkap:</span>
                  <span className="font-semibold text-[#dae2fd]">{ticket.submitterName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#89929b]">Nomor Induk Karyawan:</span>
                  <span className="font-code text-[#93ccff] font-semibold">{ticket.submitterNik}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#89929b]">Departemen / Divisi:</span>
                  <span className="text-[#dae2fd]">{ticket.submitterDivision}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#89929b]">Lokasi Kerja:</span>
                  <span className="text-[#dae2fd]">{ticket.location || 'Kantor Pusat Lt. 2'}</span>
                </div>
              </div>
            </div>

            {/* Box 2: Info Perangkat & CMDB */}
            <div className="p-4 rounded-xl bg-[#171f33] border border-[#3f4850]/40 space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#3f4850]/40 pb-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#68dba9] text-[18px]">devices</span>
                  <h4 className="font-headline font-bold text-xs uppercase tracking-wider text-[#dae2fd]">
                    Perangkat & Tag CMDB
                  </h4>
                </div>
                {onOpenSpec && (
                  <button
                    type="button"
                    onClick={() => onOpenSpec(ticket)}
                    className="inline-flex items-center gap-1 text-[10px] font-code text-[#93ccff] hover:underline bg-[#3198dc]/15 px-2 py-0.5 rounded border border-[#93ccff]/30 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[12px]">memory</span>
                    <span>DxDiag / Specs</span>
                  </button>
                )}
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#89929b]">Tipe / Model:</span>
                  <span className="font-semibold text-[#dae2fd] truncate max-w-[180px]">{ticket.device}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#89929b]">Nomor Tag Aset:</span>
                  <span className="font-code text-[#68dba9] font-bold bg-[#060e20] px-1.5 py-0.2 rounded border border-[#3f4850]/50">
                    {ticket.assetTag}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#89929b]">Status Kepemilikan:</span>
                  <span className="text-[#dae2fd]">{ticket.ownership}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#89929b]">Kategori Bantuan:</span>
                  <span className="text-[#93ccff]">{ticket.category}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Rincian Kendala & Gejala */}
          <div className="p-4 rounded-xl bg-[#171f33] border border-[#3f4850]/40 space-y-3">
            <div className="flex items-center gap-2 border-b border-[#3f4850]/40 pb-2">
              <span className="material-symbols-outlined text-[#ffb870] text-[18px]">report_problem</span>
              <h4 className="font-headline font-bold text-xs uppercase tracking-wider text-[#dae2fd]">
                Rincian Keluhan & Gejala Kendala
              </h4>
            </div>

            <div className="space-y-2">
              <div>
                <span className="text-[10px] font-code text-[#89929b] uppercase block">Judul Kasus:</span>
                <p className="font-headline font-bold text-sm text-[#dae2fd]">{ticket.title}</p>
              </div>

              <div>
                <span className="text-[10px] font-code text-[#89929b] uppercase block">Ringkasan Masalah:</span>
                <p className="text-xs text-[#bfc7d2] leading-relaxed bg-[#0b1326] p-2.5 rounded-lg border border-[#3f4850]/40">
                  {ticket.description}
                </p>
              </div>

              {ticket.realityDescription && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="p-2.5 rounded-lg bg-[#93000a]/10 border border-[#ffb4ab]/30 space-y-1">
                    <span className="text-[10px] font-code font-bold text-[#ffb4ab] uppercase flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">trending_down</span>
                      Kondisi Nyata (Reality):
                    </span>
                    <p className="text-[11px] text-[#dae2fd] leading-relaxed">{ticket.realityDescription}</p>
                  </div>

                  {ticket.expectationDescription && (
                    <div className="p-2.5 rounded-lg bg-[#25a475]/10 border border-[#68dba9]/30 space-y-1">
                      <span className="text-[10px] font-code font-bold text-[#68dba9] uppercase flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">task_alt</span>
                        Ekspektasi Solusi (Expectation):
                      </span>
                      <p className="text-[11px] text-[#dae2fd] leading-relaxed">{ticket.expectationDescription}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Log Aktivitas & AI Triage */}
          <div className="p-4 rounded-xl bg-[#171f33] border border-[#3f4850]/40 space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#3f4850]/40 pb-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#93ccff] text-[18px]">terminal</span>
                <h4 className="font-headline font-bold text-xs uppercase tracking-wider text-[#dae2fd]">
                  Log Aktivitas & Audit Triage Awal
                </h4>
              </div>
              <span className="font-code text-[10px] text-[#68dba9]">
                AI Confidence: {ticket.aiConfidence || '98.6%'}
              </span>
            </div>

            <div className="space-y-1.5 font-code text-[11px]">
              {(ticket.logs || []).map((log, idx) => (
                <div key={idx} className="flex items-start gap-2 bg-[#0b1326] p-2 rounded border border-[#3f4850]/30">
                  <span className="text-[#89929b] shrink-0">{log.time}</span>
                  <span className="text-[#93ccff] font-bold shrink-0">{log.tag}</span>
                  <span className="text-[#bfc7d2] leading-snug">{log.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-[#89929b] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[#93ccff] text-[16px]">info</span>
            <span>Anda dapat mencetak struk penyerahan ini kapan saja.</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#bfc7d2] hover:text-white font-headline text-xs font-semibold transition-colors cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => onPrintTicket(ticket)}
              className="px-4 py-2 rounded-xl bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] hover:text-white font-headline text-xs font-bold shadow-lg shadow-[#3198dc]/20 flex items-center gap-2 transition-all cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-[17px]">receipt_long</span>
              <span>Cetak Struk & Work Order IT (PDF)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
