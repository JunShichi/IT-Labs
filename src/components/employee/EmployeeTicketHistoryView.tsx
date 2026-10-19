import React, { useState } from 'react';
import { Ticket } from '../../types/itsm';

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
}

export const EmployeeTicketHistoryView: React.FC<EmployeeTicketHistoryViewProps> = ({
  onOpenCreateTicket,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [selectedTicketDetail, setSelectedTicketDetail] = useState<CompletedTicketRecord | null>(null);

  const COMPLETED_EMPLOYEE_TICKETS: CompletedTicketRecord[] = [
    {
      id: 'emp-tkt-0835',
      referenceCode: '#TKT-2023-0835',
      title: 'BSOD Memory Management & Thermal Repaste Workstation',
      description: 'Perangkat ThinkPad P1 Gen 5 mengalami restart otomatis dan blue screen saat eksekusi model reporting. Telah dilakukan thermal overhaul.',
      category: 'Hardware & Lab',
      device: 'Laptop ThinkPad P1 Gen 5',
      assetTag: 'ITL-NBK-2023-0492',
      technicianName: 'Dimas Prasetyo',
      technicianRole: 'Senior Hardware Lab Technician',
      technicianAvatar: 'DP',
      completedAt: '24 Okt 2025, 11:45 WIB',
      duration: '1 Jam 25 Menit',
      rating: 5,
      ratingReview: 'Unit kembali senyap, suhu stabil di bawah 65°C saat render CAD. Pengerjaan sangat cepat!',
      managerSignOff: 'Hendra Wijaya (Hardware Lead) • QC Approved',
      remediationSummary: 'Pembersihan debu heatsink ganda, repasting Arctic MX-6, pengencangan baut eDP, dan uji stabilitas 3DMark 20-loop stability pass 99.4%.',
      evidenceItems: [
        { name: '3DMark_Stress_Pass_Report.pdf', size: '1.4 MB', type: 'pdf' },
        { name: 'foto_heatsink_repaste.png', size: '820 KB', type: 'image' },
        { name: 'telemetri_suhu_58c.csv', size: '12 KB', type: 'data' },
      ],
    },
    {
      id: 'emp-tkt-0795',
      referenceCode: '#TKT-2023-0795',
      title: 'Koneksi VPN Korporat Drop & Token Error',
      description: 'Koneksi tunnel GlobalProtect VPN terputus saat WFH. Diperbarui profil sertifikat digital dan MTU adaptor.',
      category: 'Jaringan & Keamanan',
      device: 'Laptop ThinkPad P1 Gen 5',
      assetTag: 'ITL-NBK-2023-0492',
      technicianName: 'Sarah Amelia',
      technicianRole: 'Network Sec Ops',
      technicianAvatar: 'SA',
      completedAt: '24 Okt 2025, 09:30 WIB',
      duration: '35 Menit',
      rating: 5,
      ratingReview: 'Koneksi VPN kini lancar dan tidak lagi sering timeout saat akses shared folder.',
      managerSignOff: 'Agus Subekti (IT SecOps Lead) • Digitally Signed',
      remediationSummary: 'Re-bind sertifikat TLS intermediate pada endpoint klien, reset socket Winsock TCP/IP, dan setting MTU 1420.',
      evidenceItems: [
        { name: 'vpn_tunnel_handshake.log', size: '45 KB', type: 'log' },
        { name: 'cert_fingerprint.log', size: '14 KB', type: 'log' },
      ],
    },
    {
      id: 'emp-tkt-0761',
      referenceCode: '#TKT-2023-0761',
      title: 'Instalasi Software Tableau Desktop License',
      description: 'Permintaan aktivasi lisensi Tableau Desktop FinOps dan konfigurasi ODBC connector data warehouse.',
      category: 'Software Korporat',
      device: 'PC Desktop FinOps Workstation',
      assetTag: 'ITL-DT-2022-1088',
      technicianName: 'Budi Santoso',
      technicianRole: 'Client Software Support',
      technicianAvatar: 'BS',
      completedAt: '22 Okt 2025, 14:10 WIB',
      duration: '50 Menit',
      rating: 5,
      ratingReview: 'Lisensi aktif dan database query terhubung normal.',
      managerSignOff: 'Lina Marlina (Application Manager) • Signed',
      remediationSummary: 'Provisioning lisensi resmi korporat melalui Microsoft Intune portal dan pembuatan DSN ODBC Postgres.',
      evidenceItems: [
        { name: 'license_activation_receipt.pdf', size: '110 KB', type: 'pdf' },
      ],
    },
    {
      id: 'emp-tkt-0690',
      referenceCode: '#TKT-2023-0690',
      title: 'Penggantian Kabel DisplayPort & Dual Monitor Setup',
      description: 'Layar monitor kedua berkedip saat resolusi diatur ke 4K 60Hz. Diganti kabel bersertifikasi VESA.',
      category: 'Hardware & Lab',
      device: 'Dell UltraSharp 27"',
      assetTag: 'MON-DELL-27-BYOD',
      technicianName: 'Dimas Prasetyo',
      technicianRole: 'Senior Hardware Lab Technician',
      technicianAvatar: 'DP',
      completedAt: '15 Okt 2025, 16:20 WIB',
      duration: '40 Menit',
      rating: 5,
      ratingReview: 'Monitor berjalan stabil tanpa kedip sama sekali. Terima kasih Mas Dimas!',
      managerSignOff: 'Hendra Wijaya (Hardware Lead) • Signed',
      remediationSummary: 'Penggantian kabel display ke DisplayPort 1.4 braided dan update firmware dock Thunderbolt 4.',
      evidenceItems: [
        { name: 'display_handshake_edid.log', size: '18 KB', type: 'log' },
      ],
    },
  ];

  const filteredTickets = COMPLETED_EMPLOYEE_TICKETS.filter((t) => {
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
    <div className="space-y-6">
      {/* 1. Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#3f4850]/40">
        <div>
          <div className="flex items-center gap-2 text-xs font-code text-[#89929b] mb-1">
            <span>Portal Karyawan</span>
            <span>/</span>
            <span className="text-[#93ccff]">Tiket Saya</span>
            <span>/</span>
            <span className="text-[#68dba9] font-bold">Riwayat Tiket Selesai</span>
          </div>
          <h2 className="font-headline font-bold text-2xl text-[#dae2fd]">
            Riwayat Tiket (Kasus yang Telah Selesai)
          </h2>
          <p className="font-body text-xs text-[#bfc7d2] mt-1 max-w-3xl">
            Arsip seluruh tiket kendala perangkat dan permohonan layanan IT Anda yang telah rampung dikerjakan oleh tim IT Labs. Anda dapat meninjau ulang langkah penanganan teknisi, mengunduh bukti QC, atau mengajukan tiket lanjutan.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenCreateTicket}
            className="px-4 py-2 rounded-xl bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] font-headline text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">add_circle</span>
            <span>Buat Tiket Baru</span>
          </button>
        </div>
      </div>

      {/* 2. Search & Filter Bar */}
      <div className="p-3.5 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#89929b] text-[18px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ID tiket, nama kendala, perangkat, atau teknisi..."
            className="w-full bg-[#060e20] border border-[#3f4850]/60 rounded-lg pl-9 pr-3 py-2 text-xs font-body text-[#dae2fd] placeholder-[#89929b] focus:outline-none focus:border-[#93ccff]"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-code text-[#89929b] shrink-0">Kategori:</span>
          {['ALL', 'Hardware & Lab', 'Jaringan & Keamanan', 'Software Korporat'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-label whitespace-nowrap transition-colors cursor-pointer ${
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTickets.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-2xl bg-[#131b2e] border border-[#3f4850]/40 hover:border-[#93ccff]/50 transition-all flex flex-col justify-between space-y-4 shadow-lg group"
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
                <span className="text-[#89929b] block text-[10px]">PERANGKAT</span>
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
        ))}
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
                  <span className="text-[#89929b] block text-[10px]">PERANGKAT</span>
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
              <button
                type="button"
                onClick={() => alert(`Berita Acara Serah Terima (BAST) untuk tiket ${selectedTicketDetail.referenceCode} berhasil diunduh.`)}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px] text-[#93ccff]">download</span>
                <span>Unduh Berita Acara (BAST PDF)</span>
              </button>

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
    </div>
  );
};
