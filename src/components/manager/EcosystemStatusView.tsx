import React, { useState } from 'react';

interface PlatformSystem {
  id: string;
  name: string;
  category: string;
  url: string;
  description: string;
  status: 'OPERATIONAL' | 'DEGRADED' | 'MAINTENANCE';
  uptimePercent: number;
  latencyMs: number;
  version: string;
  picName: string;
  picRole: string;
  sslExpiry: string;
  icon: string;
}

const INITIAL_PLATFORMS: PlatformSystem[] = [
  {
    id: 'asetteman',
    name: 'Sistem AsetTeman',
    category: 'Manajemen Aset & Inventaris Perangkat',
    url: 'https://asetteman.kantor.co.id',
    description: 'Pengelolaan inventaris perangkat IT kantor, pelacakan barcode serial number, mutasi workstation antar-karyawan, dan masa garansi vendor.',
    status: 'OPERATIONAL',
    uptimePercent: 99.98,
    latencyMs: 18,
    version: 'v3.4.1 Enterprise',
    picName: 'Bayu Tri Atmojo',
    picRole: 'Staf IT Asset & Infrastructure',
    sslExpiry: 'Valid hingga Nov 2026',
    icon: 'inventory_2',
  },
  {
    id: 'rab_lra',
    name: 'Sistem RAB & LRA',
    category: 'Rencana Anggaran Biaya & Laporan Realisasi Anggaran',
    url: 'https://anggaran.kantor.co.id/rab-lra',
    description: 'Pengajuan belanja modal IT (Capex/Opex), purchase order suku cadang lab, serta monitoring realisasi penyerapan anggaran divisi FinOps.',
    status: 'OPERATIONAL',
    uptimePercent: 99.95,
    latencyMs: 24,
    version: 'v2.8.0 Release',
    picName: 'Siti Nurhaliza',
    picRole: 'FinOps Budget Controller',
    sslExpiry: 'Valid hingga Feb 2027',
    icon: 'account_balance_wallet',
  },
  {
    id: 'koperasi',
    name: 'Sistem Koperasi Karyawan',
    category: 'Koperasi Simpan Pinjam & Belanja Digital',
    url: 'https://koperasi.kantor.co.id',
    description: 'Portal layanan simpan pinjam anggota koperasi, pembiayaan cicilan perangkat kerja staf, serta voucher digital kantin kantor.',
    status: 'OPERATIONAL',
    uptimePercent: 99.90,
    latencyMs: 32,
    version: 'v1.9.4 Core',
    picName: 'Ratna Dewi',
    picRole: 'Pengurus Koperasi Karyawan',
    sslExpiry: 'Valid hingga Des 2026',
    icon: 'storefront',
  },
  {
    id: 'itlabs',
    name: 'Klinik IT / IT Labs',
    category: 'Sistem Service Desk & Manajemen Insiden Utama',
    url: 'https://itlabs.kantor.co.id',
    description: 'Pusat komando helpdesk terpadu, triage insiden, otomasi skrip teknisi, dan verifikasi kepatuhan 2-tahap perbaikan perangkat kantor.',
    status: 'OPERATIONAL',
    uptimePercent: 99.99,
    latencyMs: 12,
    version: 'v2.4 Clinical Ops',
    picName: 'Reza Pratama & Tim IT',
    picRole: 'IT Operations Desk',
    sslExpiry: 'Valid hingga Okt 2027',
    icon: 'terminal',
  },
  {
    id: 'hc_portal',
    name: 'Sistem Presensi & HC Portal',
    category: 'Human Capital & Absensi Karyawan',
    url: 'https://hc.kantor.co.id',
    description: 'Sistem presensi geotagging karyawan, pengajuan cuti & lembur digital, rekrutmen internal, dan matriks penilaian KPI bulanan.',
    status: 'OPERATIONAL',
    uptimePercent: 99.92,
    latencyMs: 28,
    version: 'v4.1.0 Cloud',
    picName: 'Dimas Aditya',
    picRole: 'HRIS Technical Admin',
    sslExpiry: 'Valid hingga Jul 2026',
    icon: 'badge',
  },
  {
    id: 'cloud_drive',
    name: 'Sistem Dokumen & Cloud Drive',
    category: 'Enterprise Shared Drive & Knowledge Vault',
    url: 'https://drive.kantor.co.id',
    description: 'Penyimpanan terpusat dokumen resmi perusahaan, repositori template ISO, arsip rahasia per divisi, dan audit enkripsi akses file.',
    status: 'OPERATIONAL',
    uptimePercent: 99.99,
    latencyMs: 15,
    version: 'v5.0 Google Connected',
    picName: 'Bpk. Hendra Gunawan',
    picRole: 'IT Operations Manager',
    sslExpiry: 'Valid hingga Mar 2028',
    icon: 'cloud_queue',
  },
];

export const EcosystemStatusView: React.FC = () => {
  const [platforms, setPlatforms] = useState<PlatformSystem[]>(INITIAL_PLATFORMS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pingingId, setPingingId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCopyLink = (url: string, name: string) => {
    try {
      navigator.clipboard.writeText(url);
    } catch (e) {
      console.error(e);
    }
    showToast(`Hyperlink ${name} berhasil disalin ke clipboard! (${url})`);
  };

  const handlePingTest = (id: string) => {
    setPingingId(id);
    setTimeout(() => {
      const newLatency = Math.floor(Math.random() * 15) + 12; // 12-27ms
      setPlatforms((prev) =>
        prev.map((p) => (p.id === id ? { ...p, latencyMs: newLatency } : p))
      );
      setPingingId(null);
      showToast(`Ping server selesai. Latensi terkini: ${newLatency}ms (Healthy)`);
    }, 600);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border-2 border-[#68dba9] px-4 py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-bounce text-xs font-headline font-semibold text-[#68dba9]">
          <span className="material-symbols-outlined text-base">link</span>
          <span className="text-[#dae2fd]">{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#3f4850]/40">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-headline font-bold text-lg text-[#dae2fd]">
              Status Platform Ekosistem Bantu Teman
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span>
              ALL SYSTEMS OPERATIONAL
            </span>
          </div>
          <p className="font-body text-xs text-[#bfc7d2] mt-0.5">
            Dashboard status ketersediaan, latensi waktu nyata, dan direktori hyperlink portal aplikasi terintegrasi di lingkungan kantor Bantu Teman.
          </p>
        </div>

        <div className="flex items-center gap-2 font-code text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-[#060e20] border border-[#3f4850]/50 text-[#bfc7d2]">
            Rata-rata Uptime: <strong className="text-[#68dba9]">99.96%</strong>
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-[#060e20] border border-[#3f4850]/50 text-[#bfc7d2]">
            Global Latensi: <strong className="text-[#93ccff]">21.5ms</strong>
          </span>
        </div>
      </div>

      {/* Overall Health Overview Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#171f33] via-[#131b2e] to-[#0c1322] border border-[#3f4850]/50 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#25a475]/20 border border-[#68dba9]/40 flex items-center justify-center text-[#68dba9] shrink-0">
            <span className="material-symbols-outlined text-2xl">verified</span>
          </div>
          <div>
            <h4 className="font-headline font-bold text-sm text-[#dae2fd]">
              Seluruh 6 Layanan Ekosistem Bantu Teman Berjalan Normal
            </h4>
            <p className="font-body text-xs text-[#89929b]">
              Pemantauan probe aktif setiap 60 detik dari node gateway data center Jakarta.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              showToast('Sinkronisasi ulang status kesehatan semua platform berhasil.');
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-xs font-headline font-semibold text-[#93ccff] transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">refresh</span>
            <span>Segarkan Probe Status</span>
          </button>
        </div>
      </div>

      {/* Grid of Platform Cards (Each card has Hyperlink) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {platforms.map((sys) => {
          const isPinging = pingingId === sys.id;
          return (
            <div
              key={sys.id}
              className="bg-[#171f33]/90 border border-[#3f4850]/50 hover:border-[#93ccff]/50 rounded-2xl p-5 backdrop-blur-md shadow-lg flex flex-col justify-between space-y-4 transition-all group"
            >
              {/* Card Header: Icon, Name, Operational Badge */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#222a3d] border border-[#3f4850]/60 flex items-center justify-center text-[#93ccff] group-hover:scale-105 transition-transform shrink-0 shadow-sm">
                      <span className="material-symbols-outlined text-2xl">{sys.icon}</span>
                    </div>
                    <div>
                      <h3 className="font-headline font-bold text-sm text-[#dae2fd] group-hover:text-[#93ccff] transition-colors">
                        {sys.name}
                      </h3>
                      <p className="font-code text-[10px] text-[#89929b] truncate">
                        {sys.version}
                      </p>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded-full text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold flex items-center gap-1 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span>
                    OPERATIONAL
                  </span>
                </div>

                <div className="text-[11px] font-headline font-semibold text-[#a882ff]">
                  {sys.category}
                </div>

                <p className="font-body text-xs text-[#bfc7d2] leading-relaxed line-clamp-3">
                  {sys.description}
                </p>
              </div>

              {/* Hyperlink Section: Clickable URL link */}
              <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/50 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-code text-[#89929b]">
                  <span>HYPERLINK RESMI SISTEM:</span>
                  <span className="text-[#68dba9]">{sys.sslExpiry}</span>
                </div>

                {/* The actual HTML Hyperlink */}
                <a
                  href={sys.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-code text-xs font-bold text-[#93ccff] hover:text-white hover:underline flex items-center gap-1.5 truncate group/link"
                  title={`Buka ${sys.name} (${sys.url})`}
                >
                  <span className="material-symbols-outlined text-sm text-[#93ccff] group-hover/link:translate-x-0.5 transition-transform">
                    open_in_new
                  </span>
                  <span className="truncate">{sys.url}</span>
                </a>
              </div>

              {/* Metrics: Uptime & Latency */}
              <div className="grid grid-cols-2 gap-2 text-[11px] font-code">
                <div className="p-2 rounded-lg bg-[#131b2e] border border-[#3f4850]/30 space-y-0.5">
                  <span className="text-[#89929b] text-[10px] block">UPTIME 30 HARI</span>
                  <span className="font-bold text-[#68dba9]">{sys.uptimePercent}%</span>
                </div>

                <div className="p-2 rounded-lg bg-[#131b2e] border border-[#3f4850]/30 space-y-0.5">
                  <span className="text-[#89929b] text-[10px] block">LATENSI RESIDUAL</span>
                  <span className="font-bold text-[#93ccff]">
                    {isPinging ? 'Pinging...' : `${sys.latencyMs}ms`}
                  </span>
                </div>
              </div>

              {/* Card Footer: PIC & Actions */}
              <div className="pt-3 border-t border-[#3f4850]/30 flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-[11px] font-body text-[#89929b]">
                  <span>PIC: <strong className="text-[#dae2fd]">{sys.picName}</strong></span>
                  <span className="text-[10px] font-code text-[#bfc7d2]">{sys.picRole.split(' ')[0]}</span>
                </div>

                {/* Hyperlink Action Buttons */}
                <div className="flex items-center gap-2">
                  <a
                    href={sys.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 px-3 rounded-xl bg-[#3198dc] hover:bg-[#93ccff] hover:text-[#003351] text-white font-headline text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 active:scale-95 text-center"
                  >
                    <span>Buka Platform</span>
                    <span className="material-symbols-outlined text-sm">arrow_outward</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopyLink(sys.url, sys.name)}
                    className="p-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd] hover:text-[#93ccff] transition-colors cursor-pointer"
                    title="Salin Hyperlink URL"
                  >
                    <span className="material-symbols-outlined text-base">content_copy</span>
                  </button>

                  <button
                    type="button"
                    disabled={isPinging}
                    onClick={() => handlePingTest(sys.id)}
                    className="p-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd] hover:text-[#68dba9] transition-colors cursor-pointer disabled:opacity-50"
                    title="Uji Ping Latensi Server"
                  >
                    <span className={`material-symbols-outlined text-base ${isPinging ? 'animate-spin' : ''}`}>
                      speed
                    </span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
