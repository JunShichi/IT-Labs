import React, { useState } from 'react';
import { TicketPriority, Ticket, DeviceSpecification } from '../../types/itsm';
import { TicketIntakeDocketPrintModal } from '../common/TicketIntakeDocketPrintModal';
import { useTranslation } from '../../i18n';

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
  onViewMyTickets?: () => void;
  onOpenTracking?: (referenceCode: string) => void;
}

export const TicketCreatedSuccess: React.FC<TicketCreatedSuccessProps> = ({
  ticketData,
  onCreateAnother,
  onViewMyTickets,
  onOpenTracking,
}) => {
  const { t, language } = useTranslation();
  const isEn = language === 'en';
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const cleanCode = ticketData.referenceCode.replace(/#/g, '');
  const trackingUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/track/${cleanCode}`
    : `/track/${cleanCode}`;

  const copyCode = () => {
    navigator.clipboard.writeText(ticketData.referenceCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(trackingUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleOpenTracking = () => {
    if (onOpenTracking) {
      onOpenTracking(cleanCode);
    } else {
      window.history.pushState({ trackingCode: cleanCode }, '', `/track/${cleanCode}`);
      window.location.href = `/track/${cleanCode}`;
    }
  };

  const ticketToPrint: Ticket = {
    id: `tkt-${cleanCode}`,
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
      {/* Top Banner Navigation */}
      <nav className="flex items-center space-x-2 font-label text-xs text-[#89929b]">
        <span className="flex items-center space-x-1 text-[#bfc7d2]">
          <span className="material-symbols-outlined text-[15px]">home</span>
          <span>{t.roles.employee.portalTitle}</span>
        </span>
        <span className="text-[#3f4850]">/</span>
        <span className="text-[#bfc7d2]">{t.nav.newTicket}</span>
        <span className="text-[#3f4850]">/</span>
        <span className="text-[#68dba9] font-semibold flex items-center space-x-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] mr-1"></span>
          {isEn ? 'Ticket Registered' : 'Tiket Berhasil Dibuat'}
        </span>
      </nav>

      {/* Main Success Container */}
      <div className="relative bg-[#171f33]/90 border border-[#68dba9]/40 rounded-2xl p-6 sm:p-8 lg:p-10 shadow-2xl backdrop-blur-xl overflow-hidden space-y-7">
        {/* Top subtle glow accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#68dba9] to-transparent opacity-80"></div>
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#25a475]/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Success Icon & Headline */}
        <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto space-y-3">
          <div className="relative mb-2">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#131b2e] border-2 border-[#68dba9] flex items-center justify-center shadow-[0_0_30px_rgba(104,219,169,0.35)]">
              <span className="material-symbols-outlined text-4xl sm:text-5xl text-[#68dba9]">check_circle</span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#25a475] border-2 border-[#0b1326] flex items-center justify-center text-[#00311f] shadow-sm">
              <span className="material-symbols-outlined text-sm sm:text-base font-bold">bolt</span>
            </div>
          </div>

          <h2 className="font-headline font-bold text-xl sm:text-2xl text-[#dae2fd] tracking-tight">
            {t.ticket.createdSuccessTitle}
          </h2>
          <p className="font-body text-xs text-[#bfc7d2] max-w-xl leading-relaxed">
            {t.ticket.createdSuccessSubtitle}
          </p>
        </div>

        {/* CRITICAL WARNING / INSTRUCTION BOX: HARUS SIMPAN KODE UNIK */}
        <div className="relative z-10 p-4 sm:p-5 rounded-xl bg-[#e0b757]/15 border-2 border-[#e0b757]/60 shadow-lg space-y-2">
          <div className="flex items-center gap-2 text-[#ffe082]">
            <span className="material-symbols-outlined text-2xl font-bold animate-pulse">warning</span>
            <h3 className="font-headline font-bold text-sm sm:text-base tracking-wide uppercase">
              {isEn ? 'IMPORTANT: SAVE THIS UNIQUE TRACKING CODE!' : 'PENTING: KODE UNIK INI HARUS ANDA SIMPAN!'}
            </h3>
          </div>
          <p className="font-body text-xs text-[#dae2fd] leading-relaxed">
            {isEn
              ? 'The Employee Portal is streamlined directly for reporting issues. You can monitor technician progress, review approvals, and verify completion anytime without logging in using your unique code and private link below.'
              : 'Portal Karyawan difokuskan langsung untuk pengisian formulir tiket baru. Seluruh pemantauan progres pengerjaan teknisi, status verifikasi, dan penyelesaian kendala dapat Anda akses kapan pun tanpa harus login melalui kode unik dan alamat web khusus di bawah ini.'}
          </p>
        </div>

        {/* Ticket Reference Code Bar (Large Display) */}
        <div className="relative z-10 bg-[#060e20]/95 border border-[#3f4850]/70 rounded-xl p-4 sm:p-5 shadow-inner space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-[#222a3d] border border-[#3f4850]/70 text-[#68dba9]">
                <span className="material-symbols-outlined text-[24px]">pin</span>
              </div>
              <div>
                <span className="font-code text-[11px] text-[#89929b] block uppercase tracking-wider font-semibold">
                  {t.ticket.referenceCodeLabel}
                </span>
                <div className="flex items-center space-x-2.5 mt-0.5">
                  <span className="font-code font-extrabold text-xl sm:text-2xl text-[#68dba9] tracking-wider">
                    {ticketData.referenceCode}
                  </span>
                  <button
                    onClick={copyCode}
                    className="px-2.5 py-1 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#93ccff] border border-[#3f4850]/60 transition-all font-code text-xs flex items-center space-x-1 cursor-pointer active:scale-95 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {copiedCode ? 'check' : 'content_copy'}
                    </span>
                    <span>{copiedCode ? t.common.copied : (isEn ? 'Copy Code' : 'Salin Kode')}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="px-3 py-1.5 rounded-full bg-[#3198dc]/15 border border-[#93ccff]/30 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#93ccff] animate-ping"></span>
                <span className="font-label text-xs text-[#93ccff] font-semibold">{isEn ? 'Status: On-Desk Triage' : 'Status: On-Desk Triage'}</span>
              </div>
              <div className="px-3 py-1.5 rounded-full bg-[#93000a]/25 border border-[#ffb4ab]/30 flex items-center space-x-1.5">
                <span className="material-symbols-outlined text-[14px] text-[#ffb4ab]">schedule</span>
                <span className="font-label text-xs text-[#ffb4ab] font-medium">{isEn ? 'Urgency' : 'Urgensi'} {ticketData.priority}</span>
              </div>
            </div>
          </div>

          {/* DEDICATED TRACKING URL BOX */}
          <div className="pt-3 border-t border-[#3f4850]/50 space-y-1.5">
            <span className="font-code text-[11px] text-[#89929b] uppercase tracking-wider font-semibold block">
              {isEn ? 'Dedicated Tracking Web Address (No Login Required):' : 'Alamat Web Khusus Pelacakan Tiket (Tanpa Perlu Login):'}
            </span>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex-1 bg-[#131b2e] border border-[#3f4850]/80 rounded-xl px-3.5 py-2.5 font-code text-xs text-[#93ccff] truncate select-all">
                {trackingUrl}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={copyLink}
                  className="px-3.5 py-2.5 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/70 text-[#dae2fd] hover:text-[#68dba9] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {copiedLink ? 'check' : 'link'}
                  </span>
                  <span>{copiedLink ? (isEn ? 'Link Copied' : 'Tautan Tersalin') : (isEn ? 'Copy Link' : 'Salin Tautan')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenTracking}
                  className="px-4 py-2.5 rounded-xl bg-[#3198dc] hover:bg-[#93ccff] text-[#002b44] hover:text-[#002033] text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#3198dc]/20 transition-all cursor-pointer active:scale-95"
                >
                  <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                  <span>{isEn ? 'Open Tracking' : 'Buka Tracking'}</span>
                </button>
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
              <p className="font-body text-xs text-[#bfc7d2] mt-0.5">Meja Staf L1/L2 IT Labs • Lantai 2</p>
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
        </div>

        {/* Action CTAs */}
        <div className="relative z-10 flex flex-col-reverse sm:flex-row items-center justify-end gap-3.5 pt-4 border-t border-[#3f4850]/40">
          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#222a3d] hover:bg-[#3198dc]/30 border border-[#93ccff]/40 text-[#93ccff] font-headline text-xs font-semibold flex items-center justify-center space-x-2 transition-all active:scale-95 cursor-pointer shadow-sm"
          >
            <span className="material-symbols-outlined text-base">receipt_long</span>
            <span>{isEn ? 'Print Docket (PDF)' : 'Cetak Struk Tiket (PDF)'}</span>
          </button>

          <button
            onClick={onCreateAnother}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd] font-headline text-xs font-semibold flex items-center justify-center space-x-2 transition-all active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">add</span>
            <span>{t.ticket.createAnotherButton}</span>
          </button>

          <button
            onClick={handleOpenTracking}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#25a475] hover:bg-[#68dba9] text-[#00311f] font-headline text-xs font-bold flex items-center justify-center space-x-2 shadow-lg shadow-[#25a475]/30 transition-all active:scale-95 cursor-pointer"
          >
            <span>{t.ticket.trackTicketButton}</span>
            <span className="material-symbols-outlined text-base font-bold">arrow_forward</span>
          </button>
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
