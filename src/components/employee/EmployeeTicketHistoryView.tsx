import React, { useState } from 'react';
import { Ticket, DeviceSpecification } from '../../types/itsm';
import { DeviceSpecificationModal } from '../common/DeviceSpecificationModal';
import { getDeviceSpecification } from '../../utils/deviceSpecsHelper';
import { TicketReportPrintModal } from '../common/TicketReportPrintModal';
import { openTechnicianWhatsApp } from '../../utils/whatsappHelper';
import { COMPANY_CONFIG } from '../../config/company.config';

interface EmployeeTicketHistoryViewProps {
  tickets: Ticket[];
  onOpenCreateTicket: () => void;
  onSelectTicket?: (ticket: Ticket) => void;
}

interface CompletedTicketRecord {
  id: string;
  referenceCode: string;
  title: string;
  description: string;
  category: string;
  device: string;
  assetTag: string;
  technicianName: string;
  technicianRole: string;
  technicianAvatar: string;
  completedAt: string;
  duration: string;
  rating: number;
  ratingReview: string;
  managerSignOff: string;
  remediationSummary: string;
  evidenceItems: { name: string; size: string; type: string }[];
  deviceSpecs?: DeviceSpecification;
}

export const EmployeeTicketHistoryView: React.FC<EmployeeTicketHistoryViewProps> = ({
  tickets = [],
  onOpenCreateTicket,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [selectedTicketDetail, setSelectedTicketDetail] = useState<CompletedTicketRecord | null>(null);
  const [specModalOpen, setSpecModalOpen] = useState(false);
  const [activeSpec, setActiveSpec] = useState<DeviceSpecification | undefined>(undefined);
  const [activeRefCode, setActiveRefCode] = useState<string | undefined>(undefined);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [ticketForPrint, setTicketForPrint] = useState<Ticket | null>(null);

  const handleOpenBASTPrint = (rec: CompletedTicketRecord) => {
    const matching = (tickets || []).find(
      (t) => t.id === rec.id || t.referenceCode === rec.referenceCode
    );
    if (matching) {
      setTicketForPrint(matching);
    } else {
      setTicketForPrint({
        id: rec.id,
        referenceCode: rec.referenceCode,
        title: rec.title,
        description: rec.description,
        category: rec.category,
        device: rec.device,
        assetTag: rec.assetTag,
        ownership: 'Milik Perusahaan (Aset Resmi)',
        submitterName: COMPANY_CONFIG.initialAdmin?.name || 'Administrator IT',
        submitterDivision: `${COMPANY_CONFIG.initialAdmin?.division || 'IT Management'} (${COMPANY_CONFIG.initialAdmin?.nik || 'ITM-00001'})`,
        submitterNik: COMPANY_CONFIG.initialAdmin?.nik || 'ITM-00001',
        technicianName: rec.technicianName,
        technicianRole: rec.technicianRole,
        status: 'CLOSED',
        statusLabel: 'Ditutup Secara Final',
        createdAt: 'Hari ini',
        closedAt: rec.completedAt,
        slaTargetMinutes: 60,
        slaRemainingMinutes: 0,
        slaTargetFormatted: '< 1 Jam',
        progressPercent: 100,
        isFinalClosed: true,
        clientRating: rec.rating,
        clientFeedback: rec.ratingReview,
        priority: 'P2',
        priorityLabel: 'P2 Tinggi',
        logs: [],
        deviceSpecs: rec.deviceSpecs,
      });
    }
    setIsPrintModalOpen(true);
  };

  const handleOpenSpec = (device: string, assetTag: string, refCode?: string, specs?: DeviceSpecification) => {
    setActiveSpec(specs || getDeviceSpecification(device, assetTag));
    setActiveRefCode(refCode);
    setSpecModalOpen(true);
  };

  const completedTickets: CompletedTicketRecord[] = (tickets || [])
    .filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED')
    .map((t) => ({
      id: t.id,
      referenceCode: t.referenceCode,
      title: t.title,
      description: t.description,
      category: t.category,
      device: t.device,
      assetTag: t.assetTag,
      technicianName: t.technicianName,
      technicianRole: t.technicianRole,
      technicianAvatar: t.technicianAvatar || 'IT',
      completedAt: t.closedAt || t.createdAt,
      duration: '< 1 Jam',
      rating: t.clientRating || 5,
      ratingReview: t.clientFeedback || 'Pengerjaan teknis tuntas dan terverifikasi oleh klien.',
      managerSignOff: t.verificationTier1Approved ? `${COMPANY_CONFIG.initialAdmin?.name || 'IT Manager'} (IT Manager) • QC Approved` : 'QC Verified',
      remediationSummary: t.workflowSteps && t.workflowSteps.length > 0
        ? t.workflowSteps.map((s) => s.title).join('; ')
        : 'Seluruh tahapan remediasi telah dieksekusi dan diverifikasi.',
      evidenceItems: (t.evidenceFiles || []).map((f) => ({
        name: f.name,
        size: f.size,
        type: f.type,
      })),
      deviceSpecs: t.deviceSpecs || getDeviceSpecification(t.device, t.assetTag),
    }));

  const filteredTickets = completedTickets.filter((t) => {
    const matchQuery =
      t.referenceCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.device.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.assetTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.technicianName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchCategory = selectedFilter === 'ALL' || t.category === selectedFilter;
    return matchQuery && matchCategory;
  });

  return (
    <div className="space-y-3.5 sm:space-y-6 pb-8 sm:pb-12">
      {/* 1. Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-4 pb-3 sm:pb-4 border-b border-[#3f4850]/40">
        <div>
          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-code text-[#89929b] mb-0.5 sm:mb-1">
            <span>Portal Karyawan</span>
            <span>/</span>
            <span className="text-[#93ccff]">Tiket Saya</span>
            <span>/</span>
            <span className="text-[#68dba9] font-bold">Riwayat Tiket Selesai</span>
          </div>
          <h2 className="font-headline font-bold text-base sm:text-2xl text-[#dae2fd]">
            Riwayat Tiket (Kasus yang Telah Selesai)
          </h2>
          <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] mt-0.5 sm:mt-1 max-w-3xl">
            Arsip seluruh tiket kendala perangkat dan permohonan layanan IT Anda yang telah rampung dikerjakan oleh tim IT Labs. Anda dapat meninjau ulang langkah penanganan teknisi, mengunduh bukti QC, atau mengajukan tiket lanjutan.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={onOpenCreateTicket}
            className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] font-headline text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-[17px]">add_circle</span>
            <span>Buat Tiket Baru</span>
          </button>
        </div>
      </div>

      {/* 2. Search & Filter Bar */}
      <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 flex flex-col md:flex-row items-center justify-between gap-2 sm:gap-3">
        <div className="relative w-full md:w-96">
          <span className="material-symbols-outlined absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-[#89929b] text-[16px] sm:text-[18px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ID tiket, nama kendala, perangkat, atau teknisi..."
            className="w-full bg-[#060e20] border border-[#3f4850]/60 rounded-lg pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-body text-[#dae2fd] placeholder-[#89929b] focus:outline-none focus:border-[#93ccff]"
          />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 no-scrollbar">
          <span className="text-[10px] sm:text-xs font-code text-[#89929b] shrink-0">Kategori:</span>
          {['ALL', 'Hardware & Lab', 'Jaringan & Keamanan', 'Software Korporat'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedFilter(cat)}
              className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-label whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                selectedFilter === cat
                  ? 'bg-[#3198dc] text-[#002c47] font-bold shadow-sm'
                  : 'bg-[#222a3d] text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              {cat === 'ALL' ? 'Semua Kasus' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Cards Grid: Finished Tickets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        {filteredTickets.length === 0 ? (
          <div className="col-span-full p-4 sm:p-8 rounded-xl sm:rounded-2xl bg-[#131b2e] border border-[#3f4850]/40 text-center space-y-2.5 sm:space-y-4 max-w-md mx-auto shadow-lg">
            <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-[#3198dc]/15 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] mx-auto shadow-sm">
              <span className="material-symbols-outlined text-xl sm:text-3xl">history</span>
            </div>
            <div className="space-y-1">
              <h3 className="font-headline font-bold text-sm sm:text-base md:text-lg text-[#dae2fd]">
                Belum Ada Riwayat Tiket Selesai
              </h3>
              <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] max-w-sm mx-auto leading-relaxed">
                Tiket yang telah berhasil ditangani oleh teknisi dan Anda verifikasi secara final akan tersimpan rapi dalam arsip riwayat ini.
              </p>
            </div>
            <div className="pt-1 sm:pt-2">
              <button
                onClick={onOpenCreateTicket}
                className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] hover:text-white font-headline text-[11px] sm:text-xs font-bold transition-all shadow-md inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">add_task</span>
                <span>+ Buat Tiket Baru Sekarang</span>
              </button>
            </div>
          </div>
        ) : (
          filteredTickets.map((item) => (
          <div
            key={item.id}
            className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-[#131b2e] border border-[#3f4850]/40 hover:border-[#93ccff]/50 transition-all flex flex-col justify-between space-y-3 sm:space-y-4 shadow-lg group"
          >
            {/* Top Bar of Card */}
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-code text-xs font-bold text-[#93ccff] bg-[#3198dc]/15 px-2 py-0.5 rounded border border-[#93ccff]/30">
                    {item.referenceCode}
                  </span>
                  <span className="inline-flex items-center gap-1 font-code text-[11px] font-semibold text-[#68dba9] bg-[#25a475]/15 border border-[#68dba9]/30 px-2 py-0.5 rounded">
                    <span className="material-symbols-outlined text-[13px]">task_alt</span>
                    <span>Terselesaikan</span>
                  </span>
                </div>
                <div className="flex items-center text-[#ffb74d] text-xs" title="Rating Anda">
                  {'★'.repeat(item.rating)}
                </div>
              </div>

              <h3 className="font-headline font-bold text-sm text-[#dae2fd] group-hover:text-[#93ccff] transition-colors leading-snug">
                {item.title}
              </h3>
              <p className="text-xs text-[#89929b] line-clamp-2 mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Middle: Asset & Tech Info */}
            <div className="p-3 rounded-xl bg-[#060e20]/80 border border-[#3f4850]/30 grid grid-cols-2 gap-2 text-[11px] font-code">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[#89929b] block text-[10px]">PERANGKAT</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenSpec(item.device, item.assetTag, item.referenceCode, item.deviceSpecs);
                    }}
                    className="text-[10px] text-[#93ccff] hover:underline flex items-center gap-0.5 cursor-pointer font-code"
                    title="Buka Diagnostik Hardware (DxDiag / CPU-Z / Specs)"
                  >
                    <span className="material-symbols-outlined text-[12px]">memory</span>
                    <span>{item.deviceSpecs?.toolName.split(' ')[0] || (item.device.toLowerCase().includes('android') ? 'CPU-Z' : item.device.toLowerCase().includes('mac') ? 'Mac' : item.device.toLowerCase().includes('iphone') ? 'iOS' : item.device.toLowerCase().includes('linux') ? 'Linux' : 'DxDiag')}</span>
                  </button>
                </div>
                <span className="text-[#dae2fd] font-medium truncate block">{item.device}</span>
                <span className="text-[10px] text-[#89929b]">{item.assetTag}</span>
              </div>
              <div>
                <span className="text-[#89929b] block text-[10px]">DITANGANI OLEH</span>
                <span className="text-[#68dba9] font-medium truncate block">{item.technicianName}</span>
                <span className="text-[10px] text-[#89929b]">{item.completedAt}</span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
              <span className="font-code text-[10px] text-[#89929b] flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px] text-[#68dba9]">verified</span>
                <span>Verifikasi 2-Tahap Disetujui</span>
              </span>

              <button
                type="button"
                onClick={() => setSelectedTicketDetail(item)}
                className="px-3.5 py-1.5 rounded-lg bg-[#3198dc]/20 hover:bg-[#3198dc] text-[#93ccff] hover:text-[#002c47] font-headline text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <span>Tinjau Ulang Detail</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>
        )))}
      </div>

      {/* 4. Interactive Review Modal */}
      {selectedTicketDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn"
          onClick={() => setSelectedTicketDetail(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl bg-[#131b2e] border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#dae2fd] max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#25a475]/20 border border-[#68dba9]/40 flex items-center justify-center text-[#68dba9]">
                  <span className="material-symbols-outlined text-[20px]">assignment_turned_in</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-code text-xs font-bold text-[#93ccff]">
                      {selectedTicketDetail.referenceCode}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold">
                      TERVERIFIKASI TUNTAS
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-sm text-[#dae2fd] truncate max-w-md">
                    {selectedTicketDetail.title}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedTicketDetail(null)}
                className="w-8 h-8 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/40 flex items-center justify-center text-[#89929b] hover:text-[#dae2fd] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 font-body text-xs">
              {/* Asset & Tech Banner */}
              <div className="p-4 rounded-xl bg-[#060e20]/80 border border-[#3f4850]/40 grid grid-cols-2 sm:grid-cols-4 gap-3 font-code text-[11px]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#89929b] block text-[10px]">PERANGKAT</span>
                    <button
                      type="button"
                      onClick={() => handleOpenSpec(selectedTicketDetail.device, selectedTicketDetail.assetTag, selectedTicketDetail.referenceCode, selectedTicketDetail.deviceSpecs)}
                      className="text-[10px] text-[#93ccff] hover:underline flex items-center gap-0.5 cursor-pointer font-code"
                      title="Buka Diagnostik Hardware (DxDiag / CPU-Z / Specs)"
                    >
                      <span className="material-symbols-outlined text-[12px]">memory</span>
                      <span>Specs</span>
                    </button>
                  </div>
                  <span className="text-[#dae2fd] font-semibold block">{selectedTicketDetail.device}</span>
                  <span className="text-[10px] text-[#89929b]">{selectedTicketDetail.assetTag}</span>
                </div>
                <div>
                  <span className="text-[#89929b] block text-[10px]">TEKNISI</span>
                  <span className="text-[#68dba9] font-semibold block">{selectedTicketDetail.technicianName}</span>
                  <span className="text-[10px] text-[#89929b]">{selectedTicketDetail.technicianRole}</span>
                </div>
                <div>
                  <span className="text-[#89929b] block text-[10px]">WAKTU TUNTAS</span>
                  <span className="text-[#dae2fd] font-semibold block">{selectedTicketDetail.completedAt}</span>
                  <span className="text-[10px] text-[#68dba9]">Durasi: {selectedTicketDetail.duration}</span>
                </div>
                <div>
                  <span className="text-[#89929b] block text-[10px]">STATUS TIKET</span>
                  <span className="text-[#68dba9] font-bold block">Ditutup &amp; Arsip</span>
                  <span className="text-[10px] text-[#ffb74d]">★★★★★ (Sangat Puas)</span>
                </div>
              </div>

              {/* Solusi Teknisi */}
              <div className="p-4 rounded-xl bg-[#171f33] border border-[#3f4850]/40 space-y-2">
                <h4 className="font-headline font-bold text-xs text-[#93ccff] uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">build</span>
                  <span>Tindakan Remediasi &amp; Solusi Teknisi</span>
                </h4>
                <p className="text-xs text-[#dae2fd] leading-relaxed">
                  {selectedTicketDetail.remediationSummary}
                </p>
                <div className="pt-2 border-t border-[#3f4850]/30 text-[11px] text-[#bfc7d2]">
                  <span className="text-[#89929b]">Kendala Awal Pelapor: </span>
                  {selectedTicketDetail.description}
                </div>
              </div>

              {/* Bukti Dokumen QC */}
              <div className="p-4 rounded-xl bg-[#060e20]/80 border border-[#3f4850]/40 space-y-2">
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#68dba9]">inventory_2</span>
                  <span>Bukti Uji Klinis &amp; Dokumen QC ({selectedTicketDetail.evidenceItems.length} Berkas)</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedTicketDetail.evidenceItems.map((f, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-[#131b2e] border border-[#3f4850]/30 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="material-symbols-outlined text-[#93ccff] text-[18px]">
                          {f.type === 'pdf' ? 'picture_as_pdf' : f.type === 'image' ? 'image' : 'description'}
                        </span>
                        <div className="truncate">
                          <p className="font-code text-[11px] text-[#dae2fd] truncate">{f.name}</p>
                          <p className="text-[10px] text-[#89929b]">{f.size}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-code text-[#68dba9]">Verified ✓</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ulasan & Rating Anda */}
              <div className="p-4 rounded-xl bg-[#222a3d]/50 border border-[#3f4850]/40 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-headline font-semibold text-[#dae2fd]">Ulasan &amp; Rating Anda:</span>
                  <span className="text-[#ffb74d] text-sm">{'★'.repeat(selectedTicketDetail.rating)}</span>
                </div>
                <p className="text-[11px] text-[#bfc7d2] italic">
                  "{selectedTicketDetail.ratingReview}"
                </p>
                <div className="pt-1 text-[10px] font-code text-[#89929b]">
                  {selectedTicketDetail.managerSignOff}
                </div>
              </div>
            </div>

            {/* Modal Footer with Action Buttons */}
            <div className="px-6 py-4 bg-[#0b1326] border-t border-[#3f4850]/50 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleOpenBASTPrint(selectedTicketDetail)}
                  className="px-3.5 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 shadow-sm"
                  title="Buka pratinjau Berita Acara Serah Terima & cetak dokumen formal PDF"
                >
                  <span className="material-symbols-outlined text-[17px] text-[#93ccff]">picture_as_pdf</span>
                  <span>Unduh / Cetak BAST</span>
                </button>

                <button
                  type="button"
                  onClick={() => openTechnicianWhatsApp({
                    referenceCode: selectedTicketDetail.referenceCode,
                    title: selectedTicketDetail.title,
                    device: selectedTicketDetail.device,
                    assetTag: selectedTicketDetail.assetTag,
                    technicianName: selectedTicketDetail.technicianName,
                    submitterName: 'Saya (Karyawan)',
                  })}
                  className="px-3.5 py-2 rounded-xl bg-[#25d366]/15 hover:bg-[#25d366] text-[#25d366] hover:text-[#003814] border border-[#25d366]/40 font-headline text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                  title="Hubungi teknisi yang menangani kasus ini via WhatsApp resmi"
                >
                  <span className="material-symbols-outlined text-[16px]">chat</span>
                  <span>Hubungi Teknisi ({selectedTicketDetail.technicianName.split(' ')[0]})</span>
                </button>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTicketDetail(null);
                    onOpenCreateTicket();
                  }}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#3198dc] hover:bg-[#1a7bbd] text-[#002c47] hover:text-white font-headline text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">report_problem</span>
                  <span>Laporkan Kendala Baru pada Unit Ini</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hardware Diagnostic & DxDiag Modal */}
      <DeviceSpecificationModal
        isOpen={specModalOpen}
        onClose={() => setSpecModalOpen(false)}
        initialSpec={activeSpec}
        ticketReferenceCode={activeRefCode}
      />

      {/* Dokumen Formal Cetak BAST & Laporan QC */}
      <TicketReportPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        ticket={ticketForPrint}
      />
    </div>
  );
};
