import React, { useState } from 'react';
import { TicketPriority, Ticket, DeviceSpecification } from '../../types/itsm';
import { TicketIntakeDocketPrintModal } from '../common/TicketIntakeDocketPrintModal';

interface TicketCreatedSuccessProps {
  ticketData: {
    referenceCode: string;
    title: string;
    category: string;
    device: string;
    assetTag: string;
    ownership?: string;
    priority: TicketPriority;
    description: string;
    realityDescription?: string;
    expectationDescription?: string;
    deviceSpecs?: DeviceSpecification;
  };
  onCreateAnother: () => void;
  onViewMyTickets: () => void;
}

export const TicketCreatedSuccess: React.FC<TicketCreatedSuccessProps> = ({
  ticketData,
  onCreateAnother,
  onViewMyTickets,
}) => {
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(ticketData.referenceCode);
    alert(`Nomor tiket ${ticketData.referenceCode} berhasil disalin ke clipboard!`);
  };

  const ticketToPrint: Ticket = {
    id: `tkt-${ticketData.referenceCode}`,
    referenceCode: ticketData.referenceCode,
    title: ticketData.title,
    description: ticketData.description,
    realityDescription: ticketData.realityDescription,
    expectationDescription: ticketData.expectationDescription,
    category: ticketData.category,
    device: ticketData.device,
    assetTag: ticketData.assetTag,
    ownership: ticketData.ownership || 'Milik Perusahaan (Aset Inventaris)',
    priority: ticketData.priority,
    priorityLabel:
      ticketData.priority === 'P1'
        ? 'P1 Kritis'
        : ticketData.priority === 'P2'
        ? 'P2 Tinggi'
        : ticketData.priority === 'P3'
        ? 'P3 Normal'
        : 'P4 Rendah',
    submitterName: 'Pemohon IT Labs',
    submitterDivision: 'Divisi Karyawan',
    submitterNik: 'EMP-TICKET',
    technicianName: 'Meja Triage IT Desk',
    technicianRole: 'On-Desk Triage',
    status: 'ON_DESK',
    statusLabel: 'Menunggu Alokasi & Review On-Desk',
    createdAt: 'Hari ini, Baru Saja',
    slaTargetMinutes: ticketData.priority === 'P1' ? 60 : ticketData.priority === 'P2' ? 240 : 480,
    slaRemainingMinutes: ticketData.priority === 'P1' ? 60 : ticketData.priority === 'P2' ? 240 : 480,
    slaTargetFormatted: ticketData.priority === 'P1' ? '< 1 Jam' : ticketData.priority === 'P2' ? '< 4 Jam' : '< 8 Jam',
    progressPercent: 5,
    location: 'Workstation Karyawan',
    benchStation: 'Hardware Bench #01 (Lab NOC)',
    aiConfidence: '98.5%',
    logs: [
      {
        time: 'Baru Saja',
        tag: '[SUBMIT]',
        message: 'Tiket baru didaftarkan via Portal Karyawan.',
        type: 'system',
      },
    ],
    deviceSpecs: ticketData.deviceSpecs,
  };

  return (
    <div className="space-y-6 pb-12 select-none">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center space-x-2 font-label text-xs text-[#89929b]">
        <span className="flex items-center space-x-1 text-[#bfc7d2]">
          <span className="material-symbols-outlined text-[15px]">home</span>
          <span>Portal Karyawan</span>
        </span>
        <span className="text-[#3f4850]">/</span>
        <span className="text-[#bfc7d2]">Tiket Baru</span>
        <span className="text-[#3f4850]">/</span>
        <span className="text-[#68dba9] font-semibold flex items-center space-x-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] mr-1"></span>
          Tiket Berhasil Dibuat
        </span>
      </nav>

      {/* Main Success Container */}
      <div className="relative bg-[#171f33]/80 border border-[#68dba9]/35 rounded-2xl p-8 lg:p-10 shadow-2xl backdrop-blur-xl overflow-hidden space-y-8">
        {/* Top subtle glow accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#68dba9] to-transparent opacity-80"></div>
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#25a475]/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Success Icon & Headline */}
        <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto space-y-3">
          <div className="relative mb-2">
            <div className="w-20 h-20 rounded-full bg-[#131b2e] border-2 border-[#68dba9] flex items-center justify-center shadow-[0_0_30px_rgba(104,219,169,0.35)]">
              <span className="material-symbols-outlined text-5xl text-[#68dba9]">check_circle</span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#25a475] border-2 border-[#0b1326] flex items-center justify-center text-[#00311f] shadow-sm">
              <span className="material-symbols-outlined text-base font-bold">bolt</span>
            </div>
          </div>

          <h2 className="font-headline font-bold text-2xl text-[#dae2fd] tracking-tight">
            Tiket Telah Berhasil Dibuat!
          </h2>
          <p className="font-body text-xs text-[#bfc7d2] max-w-xl leading-relaxed">
            Laporan kendala Anda telah diterima oleh sistem ITSM dan dialokasikan ke antrean teknisi On Desk secara real-time. Anda juga dapat mengunjungi meja staf IT untuk penjelasan masalah detail secara verbal.
          </p>
        </div>

        {/* Ticket Reference Code Bar */}
        <div className="relative z-10 bg-[#060e20]/90 border border-[#3f4850]/50 rounded-xl p-4 shadow-inner">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-[#222a3d] border border-[#3f4850]/60 text-[#68dba9]">
                <span className="material-symbols-outlined text-[20px]">tag</span>
              </div>
              <div>
                <span className="font-code text-[10px] text-[#89929b] block uppercase tracking-wider font-semibold">
                  Nomor Referensi Tiket
                </span>
                <div className="flex items-center space-x-2 mt-0.5">
                  <span className="font-code font-bold text-base text-[#dae2fd] tracking-wide">
                    {ticketData.referenceCode}
                  </span>
                  <button
                    onClick={copyCode}
                    className="px-2 py-0.5 rounded bg-[#222a3d] hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#93ccff] border border-[#3f4850]/50 transition-colors font-code text-[11px] flex items-center space-x-1"
                  >
                    <span className="material-symbols-outlined text-[13px]">content_copy</span>
                    <span>Salin</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="px-3 py-1.5 rounded-full bg-[#3198dc]/15 border border-[#93ccff]/30 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#93ccff] animate-ping"></span>
                <span className="font-label text-xs text-[#93ccff] font-semibold">Menunggu Antrean (On Desk)</span>
              </div>
              <div className="px-3 py-1.5 rounded-full bg-[#93000a]/25 border border-[#ffb4ab]/30 flex items-center space-x-1.5">
                <span className="material-symbols-outlined text-[14px] text-[#ffb4ab]">schedule</span>
                <span className="font-label text-xs text-[#ffb4ab] font-medium">Tinggi (P2 - SLA &lt; 4 Jam)</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2x2 Breakdown Grid */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Perangkat & S/N */}
          <div className="p-4 rounded-xl bg-[#131b2e]/90 border border-[#3f4850]/40 flex flex-col justify-between">
            <div className="flex items-center space-x-2 mb-2 text-[#89929b]">
              <span className="material-symbols-outlined text-lg">laptop_mac</span>
              <span className="font-code text-[10px] uppercase tracking-wider font-semibold">Perangkat & S/N</span>
            </div>
            <div>
              <p className="font-headline font-semibold text-sm text-[#dae2fd]">{ticketData.device}</p>
              <p className="font-code text-xs text-[#bfc7d2] mt-0.5">
                S/N: {ticketData.assetTag} • {ticketData.ownership || 'Milik Perusahaan (Aset Inventaris)'}
              </p>
            </div>
          </div>

          {/* Estimasi Mulai Penanganan */}
          <div className="p-4 rounded-xl bg-[#131b2e]/90 border border-[#3f4850]/40 flex flex-col justify-between">
            <div className="flex items-center space-x-2 mb-2 text-[#68dba9]">
              <span className="material-symbols-outlined text-lg">hourglass_top</span>
              <span className="font-code text-[10px] uppercase tracking-wider font-semibold">
                Estimasi Mulai Penanganan
              </span>
            </div>
            <div>
              <p className="font-headline font-bold text-sm text-[#68dba9] flex items-center space-x-2">
                <span>&lt; 15 Menit</span>
                <span className="font-body text-xs font-normal text-[#89929b]">(Prioritas Kerja)</span>
              </p>
              <p className="font-body text-xs text-[#bfc7d2] mt-0.5">Meja Staf L1/L2 IT Labs • Lantai 3</p>
            </div>
          </div>

          {/* Judul Masalah & Gejala */}
          <div className="p-4 rounded-xl bg-[#131b2e]/90 border border-[#3f4850]/40 md:col-span-2">
            <div className="flex items-center space-x-2 mb-1.5 text-[#89929b]">
              <span className="material-symbols-outlined text-lg">report_problem</span>
              <span className="font-code text-[10px] uppercase tracking-wider font-semibold">
                Judul Masalah & Gejala
              </span>
            </div>
            <p className="font-body text-xs text-[#dae2fd] font-medium leading-relaxed">"{ticketData.title}"</p>
          </div>

          {/* AI Pre-Assessment */}
          <div className="p-4 rounded-xl bg-[#222a3d]/60 border border-[#93ccff]/30 md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-lg bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30 shrink-0">
                <span className="material-symbols-outlined text-lg">psychology</span>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-headline text-xs font-bold text-[#93ccff]">AI Diagnostic Pre-Assessment</span>
                  <span className="px-1.5 py-0.2 bg-[#3198dc]/20 text-[#93ccff] rounded font-code text-[10px]">
                    Keyakinan 89%
                  </span>
                </div>
                <p className="font-body text-xs text-[#dae2fd] mt-0.5">
                  Laporan telah diverifikasi oleh AI Diagnostic Analyzer dan diteruskan ke tim IT Helpdesk untuk penanganan antrean.
                </p>
              </div>
            </div>
            <button
              onClick={() => alert('Script Self-Fix diunduh ke workstation klien.')}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-[#171f33] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#93ccff] font-code text-xs flex items-center space-x-1.5 transition-colors self-start sm:self-center"
            >
              <span className="material-symbols-outlined text-[15px]">terminal</span>
              <span>Self-Fix Script</span>
            </button>
          </div>
        </div>

        {/* Action CTAs */}
        <div className="relative z-10 flex flex-col-reverse sm:flex-row items-center justify-end gap-3.5 pt-4 border-t border-[#3f4850]/40">
          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#222a3d] hover:bg-[#3198dc]/30 border border-[#93ccff]/40 text-[#93ccff] font-headline text-xs font-semibold flex items-center justify-center space-x-2 transition-all active:scale-95 cursor-pointer shadow-sm"
          >
            <span className="material-symbols-outlined text-base">receipt_long</span>
            <span>Cetak Struk Tiket (PDF)</span>
          </button>
          <button
            onClick={onCreateAnother}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd] font-headline text-xs font-semibold flex items-center justify-center space-x-2 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-base">add</span>
            <span>Buat Tiket Lain</span>
          </button>
          <button
            onClick={onViewMyTickets}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#25a475] hover:bg-[#68dba9] text-[#00311f] font-headline text-xs font-bold flex items-center justify-center space-x-2 shadow-lg shadow-[#25a475]/30 transition-all active:scale-95"
          >
            <span>Lihat Tiket Saya</span>
            <span className="material-symbols-outlined text-base font-bold">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Helpful Notification Assist Banner */}
      <div className="p-4 rounded-xl bg-[#131b2e]/60 border border-[#3f4850]/30 flex items-start space-x-3.5">
        <div className="p-1.5 rounded-lg bg-[#222a3d] text-[#93ccff] shrink-0">
          <span className="material-symbols-outlined text-lg">info</span>
        </div>
        <div className="text-[#bfc7d2] font-body text-xs space-y-0.5">
          <p className="font-headline font-semibold text-[#dae2fd]">Pemberitahuan Otomatis Aktif</p>
          <p className="leading-relaxed">
            Notifikasi progres penanganan akan dikirimkan otomatis ke <strong className="text-[#dae2fd]">Slack #it-alerts</strong> & akun email korporat Anda. Teknisi mungkin menghubungi Anda via chat internal jika dibutuhkan remote troubleshooting langsung.
          </p>
        </div>
      </div>

      {/* Modal Cetak Struk Tiket & Work Order (PDF) */}
      <TicketIntakeDocketPrintModal
        isOpen={isPrintModalOpen}
        ticket={ticketToPrint}
        onClose={() => setIsPrintModalOpen(false)}
      />
    </div>
  );
};
