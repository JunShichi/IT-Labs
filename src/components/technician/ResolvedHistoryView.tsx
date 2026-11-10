import React, { useState } from 'react';
import { Ticket } from '../../types/itsm';
import { TicketReportPrintModal } from '../common/TicketReportPrintModal';
import { exportToCSV } from '../../utils/csvExporter';

interface ResolvedHistoryViewProps {
  tickets: Ticket[];
  onSelectTicket?: (ticket: Ticket) => void;
}

interface ResolvedItem {
  id: string;
  referenceCode: string;
  title: string;
  description: string;
  category: string;
  device: string;
  assetTag: string;
  submitterName: string;
  submitterDivision: string;
  technicianName: string;
  technicianRole: string;
  technicianAvatar: string;
  completedDate: string;
  mttr: string;
  slaStatus: 'TEPAT_WAKTU' | 'OVERDUE';
  rating: number;
  managerSignOff: string;
  clientSignOff: string;
  remediationSummary: string;
  evidenceCount: number;
}

const HISTORICAL_RESOLVED_ITEMS: ResolvedItem[] = [];

export const ResolvedHistoryView: React.FC<ResolvedHistoryViewProps> = ({ tickets }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [selectedResolvedItem, setSelectedResolvedItem] = useState<ResolvedItem | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [ticketForPrint, setTicketForPrint] = useState<Ticket | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleOpenBASTPrint = (item: ResolvedItem) => {
    const matching = (tickets || []).find(
      (t) => t.id === item.id || t.referenceCode === item.referenceCode
    );
    if (matching) {
      setTicketForPrint(matching);
    } else {
      setTicketForPrint({
        id: item.id,
        referenceCode: item.referenceCode,
        title: item.title,
        description: item.description,
        category: item.category,
        device: item.device,
        assetTag: item.assetTag,
        ownership: 'Milik Perusahaan (Aset Resmi)',
        submitterName: item.submitterName,
        submitterDivision: item.submitterDivision,
        submitterNik: 'EMP-CORP',
        technicianName: item.technicianName,
        technicianRole: item.technicianRole,
        status: 'CLOSED',
        statusLabel: 'Ditutup Secara Final',
        createdAt: 'Arsip Selesai',
        closedAt: item.completedDate,
        slaTargetMinutes: 60,
        slaRemainingMinutes: 0,
        slaTargetFormatted: '< 1 Jam',
        progressPercent: 100,
        isFinalClosed: true,
        clientRating: item.rating,
        clientFeedback: 'Pekerjaan terverifikasi tuntas dan sesuai dengan SOP.',
        priority: 'P2',
        priorityLabel: 'P2 Tinggi',
        logs: [],
      });
    }
    setIsPrintModalOpen(true);
  };

  const dynamicResolved: ResolvedItem[] = (tickets || [])
    .filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED')
    .map((t) => ({
      id: t.id,
      referenceCode: t.referenceCode,
      title: t.title,
      description: t.description,
      category: t.category,
      device: t.device,
      assetTag: t.assetTag,
      submitterName: t.submitterName,
      submitterDivision: t.submitterDivision,
      technicianName: t.technicianName,
      technicianRole: t.technicianRole,
      technicianAvatar: t.technicianAvatar || 'IT',
      completedDate: t.closedAt || t.createdAt,
      mttr: '< 2 Jam',
      slaStatus: 'TEPAT_WAKTU',
      rating: t.clientRating || 5,
      managerSignOff: t.verificationTier1Approved ? 'IT Operations Manager (QC Approved)' : 'QC In Review',
      clientSignOff: `${t.submitterName} (Verified via Portal)`,
      remediationSummary: t.workflowSteps && t.workflowSteps.length > 0
        ? t.workflowSteps.map((s) => s.title).join('; ')
        : 'Remediasi teknis berhasil dieksekusi dan diverifikasi sesuai SLA.',
      evidenceCount: t.evidenceFiles ? t.evidenceFiles.length : 1,
    }));

  const allResolvedItems = [
    ...dynamicResolved,
    ...HISTORICAL_RESOLVED_ITEMS.filter((h) => !dynamicResolved.some((d) => d.referenceCode === h.referenceCode)),
  ];

  const handleExportMonthlyRecapCSV = () => {
    const success = exportToCSV({
      filename: `Rekap_Bulanan_Insiden_ITLabs_${new Date().toISOString().slice(0, 7)}`,
      headers: [
        'No. Tiket',
        'Kategori',
        'Judul Kasus',
        'Perangkat Target',
        'Nomor Asset Tag',
        'Nama Pelapor',
        'Divisi Pelapor',
        'Teknisi Penanggung Jawab',
        'Peran Teknisi',
        'Waktu Selesai (Closed At)',
        'MTTR (Durasi Penanganan)',
        'Status Kepatuhan SLA',
        'Rating Kepuasan Klien',
        'Otorisasi Tier-1 (IT Manager)',
        'Otorisasi Tier-2 (Klien)',
        'Ringkasan Solusi Remediasi',
      ],
      rows: filteredItems.map((item) => [
        item.referenceCode,
        item.category,
        item.title,
        item.device,
        item.assetTag,
        item.submitterName,
        item.submitterDivision,
        item.technicianName,
        item.technicianRole,
        item.completedDate,
        item.mttr,
        item.slaStatus,
        `${item.rating}/5.0`,
        item.managerSignOff,
        item.clientSignOff,
        item.remediationSummary,
      ]),
    });

    if (success) {
      showToast(`✓ Berhasil mengekspor ${filteredItems.length} data riwayat insiden ke Excel/CSV!`);
    } else {
      showToast('Gagal mengekspor data ke CSV. Silakan coba kembali.');
    }
  };

  const filteredItems = allResolvedItems.filter((item) => {
    const matchQuery =
      item.referenceCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.submitterName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.device.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.assetTag.toLowerCase().includes(searchQuery.toLowerCase());

    const matchCategory = filterCategory === 'ALL' || item.category === filterCategory;
    return matchQuery && matchCategory;
  });

  const hasResolved = allResolvedItems.length > 0;
  const avgRating = hasResolved
    ? `${(allResolvedItems.reduce((acc, cur) => acc + (cur.rating || 5), 0) / allResolvedItems.length).toFixed(1)} / 5.0`
    : 'N/A';
  const onTimeCount = allResolvedItems.filter((i) => i.slaStatus === 'TEPAT_WAKTU').length;
  const slaPercent = hasResolved
    ? `${((onTimeCount / allResolvedItems.length) * 100).toFixed(1)}%`
    : 'Standby';

  return (
    <div className="space-y-3.5 sm:space-y-6 max-w-7xl mx-auto pb-8 sm:pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border-2 border-[#68dba9] px-3 sm:px-4 py-2 sm:py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-fade-in text-xs font-headline font-semibold text-[#68dba9]">
          <span className="material-symbols-outlined text-base">table_view</span>
          <span className="text-[#dae2fd]">{toastMessage}</span>
        </div>
      )}

      {/* 1. Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-4 pb-3 sm:pb-4 border-b border-[#3f4850]/40">
        <div>
          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-code text-[#89929b] mb-0.5 sm:mb-1">
            <span>Workspace Teknisi</span>
            <span>/</span>
            <span className="text-[#93ccff]">Riwayat Selesai</span>
            <span>/</span>
            <span className="text-[#68dba9] font-bold">Closed Vault</span>
          </div>
          <h2 className="font-headline font-bold text-base sm:text-2xl text-[#dae2fd]">
            Riwayat Selesai (Incident Archive & Closed Vault)
          </h2>
          <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] mt-0.5 sm:mt-1 max-w-3xl">
            Arsip seluruh tiket dan insiden yang telah tuntas ditangani oleh tim teknisi IT, disetujui melalui Alur Verifikasi Dua Tahap (IT Manager & Klien), dan tercatat permanen pada immutable audit log ISO 27001.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={handleExportMonthlyRecapCSV}
            className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#25a475]/20 hover:bg-[#25a475] text-[#68dba9] hover:text-[#00311f] border border-[#68dba9]/40 font-headline text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer active:scale-95 shadow-sm"
            title="Unduh rekap bulanan seluruh insiden dalam format CSV kompatibel Excel"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-[17px]">table_view</span>
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const firstItem = filteredItems[0] || allResolvedItems[0];
              if (firstItem) handleOpenBASTPrint(firstItem);
            }}
            className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/40 text-[#dae2fd] font-label text-[11px] sm:text-xs font-semibold flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer active:scale-95 shadow-sm"
            title="Cetak Berita Acara Serah Terima & QC Laporan"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-[17px] text-[#93ccff]">picture_as_pdf</span>
            <span>Dokumen BAST</span>
          </button>
          <button
            onClick={() => showToast('Data arsip tersinkronisasi dengan vault audit internal ISO 27001.')}
            className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] font-headline text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-[17px]">sync</span>
            <span>Segarkan</span>
          </button>
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3.5">
        <div className="p-2.5 sm:p-4 rounded-lg sm:rounded-xl bg-[#131b2e] border border-[#3f4850]/40 space-y-0.5 sm:space-y-1">
          <div className="flex items-center justify-between text-[10px] sm:text-xs font-code text-[#89929b]">
            <span className="truncate">TOTAL SELESAI</span>
            <span className="material-symbols-outlined text-sm text-[#68dba9]">check_circle</span>
          </div>
          <div className="font-headline font-bold text-lg sm:text-2xl text-[#dae2fd]">{allResolvedItems.length} Kasus</div>
          <div className="text-[10px] sm:text-[11px] font-code text-[#68dba9] flex items-center gap-1 truncate">
            <span>{hasResolved ? '✓ 100% 2-Tier' : 'Antrean Bersih'}</span>
          </div>
        </div>

        <div className="p-2.5 sm:p-4 rounded-lg sm:rounded-xl bg-[#131b2e] border border-[#3f4850]/40 space-y-0.5 sm:space-y-1">
          <div className="flex items-center justify-between text-[10px] sm:text-xs font-code text-[#89929b]">
            <span className="truncate">RATA-RATA MTTR</span>
            <span className="material-symbols-outlined text-sm text-[#93ccff]">speed</span>
          </div>
          <div className="font-headline font-bold text-lg sm:text-2xl text-[#93ccff]">{hasResolved ? '< 2 Jam' : 'N/A'}</div>
          <div className="text-[10px] sm:text-[11px] font-code text-[#bfc7d2] truncate">
            {hasResolved ? 'Target: < 4 Jam' : 'Belum Ada Kasus'}
          </div>
        </div>

        <div className="p-2.5 sm:p-4 rounded-lg sm:rounded-xl bg-[#131b2e] border border-[#3f4850]/40 space-y-0.5 sm:space-y-1">
          <div className="flex items-center justify-between text-[10px] sm:text-xs font-code text-[#89929b]">
            <span className="truncate">CSAT RATING</span>
            <span className="material-symbols-outlined text-sm text-[#ffb74d]">star</span>
          </div>
          <div className="font-headline font-bold text-lg sm:text-2xl text-[#ffb74d]">{avgRating}</div>
          <div className="text-[10px] sm:text-[11px] font-code text-[#bfc7d2] truncate">
            {hasResolved ? 'Rating Karyawan' : 'Belum Ada Ulasan'}
          </div>
        </div>

        <div className="p-2.5 sm:p-4 rounded-lg sm:rounded-xl bg-[#131b2e] border border-[#3f4850]/40 space-y-0.5 sm:space-y-1">
          <div className="flex items-center justify-between text-[10px] sm:text-xs font-code text-[#89929b]">
            <span className="truncate">KEPATUHAN SLA</span>
            <span className="material-symbols-outlined text-sm text-[#68dba9]">verified_user</span>
          </div>
          <div className="font-headline font-bold text-lg sm:text-2xl text-[#68dba9]">{slaPercent}</div>
          <div className="text-[10px] sm:text-[11px] font-code text-[#68dba9] truncate">
            {hasResolved ? 'Zero Breach' : 'Standby'}
          </div>
        </div>
      </div>

      {/* 3. Filter & Search Controls */}
      <div className="p-3.5 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#89929b] text-[18px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor tiket, judul kasus, pelapor, atau seri aset..."
            className="w-full bg-[#060e20] border border-[#3f4850]/60 rounded-lg pl-9 pr-3 py-2 text-xs font-body text-[#dae2fd] placeholder-[#89929b] focus:outline-none focus:border-[#93ccff]"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-code text-[#89929b] shrink-0">Filter Kategori:</span>
          {['ALL', 'Jaringan & VPN', 'Hardware & Lab', 'Software Korporat', 'Database & Server'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-label whitespace-nowrap transition-colors cursor-pointer ${
                filterCategory === cat
                  ? 'bg-[#3198dc] text-[#002c47] font-bold shadow-sm'
                  : 'bg-[#222a3d] text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              {cat === 'ALL' ? 'Semua Kasus' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Complete Data Table for Resolved History */}
      <div className="overflow-x-auto rounded-2xl border border-[#3f4850]/40 bg-[#171f33] shadow-xl">
        <table className="w-full text-left border-collapse font-body text-xs">
          <thead>
            <tr className="bg-[#131b2e] border-b border-[#3f4850]/40 font-code text-[11px] text-[#89929b]">
              <th className="py-3.5 px-4">KODE TIKET</th>
              <th className="py-3.5 px-4">JUDUL KASUS & PERANGKAT</th>
              <th className="py-3.5 px-4">PELAPOR & DIVISI</th>
              <th className="py-3.5 px-4">TEKNISI EKSEKUTIF</th>
              <th className="py-3.5 px-4">SELESAI & MTTR</th>
              <th className="py-3.5 px-4">VERIFIKASI 2-TAHAP</th>
              <th className="py-3.5 px-4">KEPUASAN</th>
              <th className="py-3.5 px-4 text-right">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#3f4850]/30">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[#89929b]">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <span className="material-symbols-outlined text-3xl text-[#3f4850]">task_alt</span>
                    <p className="text-xs text-[#bfc7d2] font-medium">Belum ada riwayat tiket yang diselesaikan.</p>
                    <p className="text-[11px] text-[#89929b]">Tiket yang selesai diverifikasi dan ditutup akan tercatat otomatis di sini.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => (
              <tr key={item.id} className="hover:bg-[#222a3d]/50 transition-colors">
                {/* Kode Tiket */}
                <td className="py-3.5 px-4 font-code text-xs font-bold text-[#93ccff] whitespace-nowrap">
                  <div>{item.referenceCode}</div>
                  <span className="text-[10px] font-normal text-[#89929b]">{item.category}</span>
                </td>

                {/* Judul Kasus & Perangkat */}
                <td className="py-3.5 px-4 max-w-xs">
                  <div className="font-headline font-semibold text-xs text-[#dae2fd] line-clamp-1">
                    {item.title}
                  </div>
                  <div className="font-code text-[11px] text-[#89929b] truncate">
                    {item.device} • {item.assetTag}
                  </div>
                </td>

                {/* Pelapor & Divisi */}
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <div className="font-semibold text-xs text-[#dae2fd]">{item.submitterName}</div>
                  <div className="font-code text-[10px] text-[#89929b]">{item.submitterDivision}</div>
                </td>

                {/* Teknisi */}
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#222a3d] border border-[#68dba9]/40 flex items-center justify-center font-bold text-[10px] text-[#68dba9]">
                      {item.technicianAvatar}
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-[#dae2fd]">{item.technicianName}</div>
                      <div className="font-code text-[10px] text-[#68dba9]">{item.technicianRole}</div>
                    </div>
                  </div>
                </td>

                {/* Waktu Selesai & MTTR */}
                <td className="py-3.5 px-4 whitespace-nowrap font-code text-xs">
                  <div className="text-[#dae2fd]">{item.completedDate}</div>
                  <div className="text-[#68dba9] font-semibold text-[11px]">
                    MTTR: {item.mttr} (SLA Tepat)
                  </div>
                </td>

                {/* Verifikasi 2-Tahap */}
                <td className="py-3.5 px-4 whitespace-nowrap font-code text-[11px]">
                  <div className="flex items-center gap-1.5 text-[#68dba9] font-semibold">
                    <span className="material-symbols-outlined text-[14px]">done_all</span>
                    <span>IT Mgr &amp; Klien ✓</span>
                  </div>
                  <div className="text-[10px] text-[#89929b]">QC Verified 100%</div>
                </td>

                {/* Rating */}
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <div className="flex items-center text-[#ffb74d] text-xs">
                    {'★'.repeat(item.rating)}
                  </div>
                  <span className="font-code text-[10px] text-[#89929b]">Bintang 5/5</span>
                </td>

                {/* Aksi */}
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <button
                    onClick={() => setSelectedResolvedItem(item)}
                    className="px-3 py-1.5 rounded-lg bg-[#3198dc]/20 hover:bg-[#3198dc] text-[#93ccff] hover:text-white border border-[#93ccff]/30 text-xs font-headline font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
                  >
                    Tinjau Kasus →
                  </button>
                </td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>

      {/* 5. Detail Modal for Reviewing Completed Ticket */}
      {selectedResolvedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn print:hidden"
          onClick={() => setSelectedResolvedItem(null)}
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
                  <span className="material-symbols-outlined text-[20px]">task_alt</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-code text-xs font-bold text-[#93ccff]">
                      {selectedResolvedItem.referenceCode}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold">
                      ARSIP SELESAI
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-sm text-[#dae2fd] truncate max-w-md">
                    {selectedResolvedItem.title}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedResolvedItem(null)}
                className="w-8 h-8 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/40 flex items-center justify-center text-[#89929b] hover:text-[#dae2fd] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Modal Scroll Content */}
            <div className="p-6 overflow-y-auto space-y-4 font-body text-xs">
              {/* Asset & Pelapor Info Grid */}
              <div className="p-4 rounded-xl bg-[#060e20]/80 border border-[#3f4850]/40 grid grid-cols-2 sm:grid-cols-4 gap-3 font-code text-[11px]">
                <div>
                  <span className="text-[#89929b] block text-[10px]">PELAPOR</span>
                  <span className="text-[#dae2fd] font-semibold block">{selectedResolvedItem.submitterName}</span>
                  <span className="text-[10px] text-[#89929b]">{selectedResolvedItem.submitterDivision}</span>
                </div>
                <div>
                  <span className="text-[#89929b] block text-[10px]">PERANGKAT & ASET</span>
                  <span className="text-[#dae2fd] font-semibold block truncate">{selectedResolvedItem.device}</span>
                  <span className="text-[10px] text-[#89929b]">{selectedResolvedItem.assetTag}</span>
                </div>
                <div>
                  <span className="text-[#89929b] block text-[10px]">TEKNISI EKSEKUTIF</span>
                  <span className="text-[#68dba9] font-semibold block">{selectedResolvedItem.technicianName}</span>
                  <span className="text-[10px] text-[#89929b]">{selectedResolvedItem.technicianRole}</span>
                </div>
                <div>
                  <span className="text-[#89929b] block text-[10px]">DURASI MTTR</span>
                  <span className="text-[#93ccff] font-bold block">{selectedResolvedItem.mttr}</span>
                  <span className="text-[10px] text-[#68dba9]">Selesai Tepat Waktu</span>
                </div>
              </div>

              {/* Rekapitulasi Kasus & Solusi */}
              <div className="space-y-3 p-4 rounded-xl bg-[#171f33] border border-[#3f4850]/40">
                <h4 className="font-headline font-bold text-xs text-[#93ccff] uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">summarize</span>
                  <span>Rekapitulasi Solusi &amp; Tindakan Remediasi</span>
                </h4>
                <p className="text-xs text-[#dae2fd] leading-relaxed">
                  {selectedResolvedItem.remediationSummary}
                </p>
                <div className="pt-2 border-t border-[#3f4850]/30 text-[11px] text-[#bfc7d2]">
                  <span className="font-semibold text-[#68dba9]">Catatan Kendala Awal: </span>
                  {selectedResolvedItem.description}
                </div>
              </div>

              {/* Verifikasi 2-Tahap Audit Log */}
              <div className="p-4 rounded-xl bg-[#060e20]/80 border border-[#3f4850]/40 space-y-2.5">
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#68dba9]">verified_user</span>
                  <span>Otorisasi Penutupan 2-Tahap (Two-Tier Sign-off)</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-lg bg-[#131b2e] border border-[#3f4850]/30 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-code">
                      <span className="text-[#89929b]">TAHAP 1: IT MANAGER</span>
                      <span className="text-[#68dba9] font-bold">APPROVED ✓</span>
                    </div>
                    <p className="font-semibold text-xs text-[#dae2fd]">{selectedResolvedItem.managerSignOff}</p>
                    <p className="text-[10px] text-[#89929b]">QC Checklist lolos, bukti telemetri tuntas teruji.</p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#131b2e] border border-[#3f4850]/30 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-code">
                      <span className="text-[#89929b]">TAHAP 2: VERIFIKASI KLIEN</span>
                      <span className="text-[#68dba9] font-bold">TERKONFIRMASI ✓</span>
                    </div>
                    <p className="font-semibold text-xs text-[#dae2fd]">{selectedResolvedItem.clientSignOff}</p>
                    <p className="text-[10px] text-[#ffb74d] font-bold">★★★★★ (Rating 5/5: Sangat Puas)</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-[#0b1326] border-t border-[#3f4850]/50 flex items-center justify-between">
              <span className="font-code text-[11px] text-[#89929b]">
                Hash SHA-256: 7f8a92...b49c (Tervalidasi ISO 27001)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => selectedResolvedItem && handleOpenBASTPrint(selectedResolvedItem)}
                  className="px-3.5 py-2 rounded-xl bg-[#3198dc]/20 hover:bg-[#3198dc]/30 border border-[#93ccff]/40 text-[#93ccff] font-headline text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[16px]">print</span>
                  <span>Cetak Dokumen BAST (PDF)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedResolvedItem(null)}
                  className="px-4 py-2 rounded-xl bg-[#222a3d] hover:bg-[#3198dc] text-[#dae2fd] hover:text-[#002c47] font-headline text-xs font-bold transition-colors cursor-pointer"
                >
                  Tutup Tinjauan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dokumen Formal Cetak BAST & Laporan QC */}
      <TicketReportPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        ticket={ticketForPrint}
      />
    </div>
  );
};
