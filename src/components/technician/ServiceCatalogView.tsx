import React, { useState } from 'react';

export const ServiceCatalogView: React.FC = () => {
  const [filterCategory, setFilterCategory] = useState<'all' | 'install' | 'access' | 'support'>('all');

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#3f4850]/40">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-headline font-bold text-2xl text-[#dae2fd]">Katalog Layanan & Penugasan TI</h2>
            <span className="font-code text-xs px-2 py-0.5 rounded bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40">
              L2/L3 Desk
            </span>
          </div>
          <p className="font-body text-xs text-[#bfc7d2] mt-1 max-w-3xl">
            Instalasi Endpoint, Administrasi Akun & Akses, serta Dukungan Pengguna (Pengadaan & Inventaris Fisik Dikelola oleh General Affair).
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <button
            onClick={() => alert('Membuka modul koordinasi pengadaan tiket General Affair (GA)...')}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#222a3d] border border-[#3f4850]/60 text-[#dae2fd] hover:text-[#93ccff] text-xs font-label transition-colors"
          >
            <span className="material-symbols-outlined text-[17px]">handshake</span>
            <span>Koordinasi Tiket GA</span>
          </button>
          <button
            onClick={() => alert('SOP Penugasan TI & Pembagian Tugas GA telah dibuka.')}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#222a3d] border border-[#3f4850]/60 text-[#dae2fd] hover:text-[#93ccff] text-xs font-label transition-colors"
          >
            <span className="material-symbols-outlined text-[17px]">assignment_turned_in</span>
            <span>SOP Penugasan TI</span>
          </button>
          <button
            onClick={() => alert('Membuat formulir penugasan staf IT baru...')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#93ccff] text-[#003351] font-headline text-xs font-bold hover:bg-[#3198dc] hover:text-white transition-all shadow-md active:scale-95"
          >
            <span className="material-symbols-outlined text-[17px]">add_task</span>
            <span>Buat Penugasan TI</span>
          </button>
        </div>
      </div>

      {/* GA & IT Labs Synergy Banner */}
      <div className="p-3.5 rounded-2xl bg-[#171f33]/80 border border-[#93ccff]/30 flex items-start sm:items-center justify-between gap-3 text-xs shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] shrink-0">
            <span className="material-symbols-outlined text-[19px]">info</span>
          </div>
          <div>
            <strong className="text-[#93ccff] font-headline">Sinergi Divisi GA & IT Labs:</strong>
            <span className="text-[#bfc7d2] ml-1">
              Pengadaan fisik & stok gudang dikelola oleh General Affair (GA). Staf IT menangani instalasi perangkat GA, provisi akun & lisensi, serta dukungan teknis pengguna.
            </span>
          </div>
        </div>
        <span className="hidden lg:inline-flex px-2 py-0.5 rounded font-code text-[11px] bg-[#222a3d] text-[#68dba9] border border-[#68dba9]/30 shrink-0 font-semibold">
          SOP GA-IT Terpadu
        </span>
      </div>

      {/* 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#171f33] border border-[#3f4850]/40 space-y-2">
          <div className="flex justify-between items-center text-xs text-[#89929b] font-label">
            <span className="uppercase font-semibold tracking-wider">Penugasan TI Aktif</span>
            <span className="material-symbols-outlined text-[#93ccff]">engineering</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-3xl font-extrabold text-[#dae2fd]">18</span>
            <span className="text-xs text-[#bfc7d2]">Tiket Dikerjakan</span>
          </div>
          <div className="pt-2 border-t border-[#3f4850]/30 flex justify-between text-[11px] font-code text-[#bfc7d2]">
            <span className="text-[#c0c1ff]">7 Instalasi GA</span>
            <span className="text-[#93ccff]">6 Akun & Akses</span>
            <span className="text-[#68dba9]">5 Dukungan User</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#171f33] border border-[#3f4850]/40 space-y-2">
          <div className="flex justify-between items-center text-xs text-[#89929b] font-label">
            <span className="uppercase font-semibold tracking-wider">Rata-rata Waktu (MTTR)</span>
            <span className="material-symbols-outlined text-[#68dba9]">speed</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-3xl font-extrabold text-[#dae2fd]">1.8</span>
            <span className="text-xs text-[#bfc7d2]">Jam</span>
          </div>
          <div className="pt-2 border-t border-[#3f4850]/30 flex justify-between text-[11px] font-code text-[#bfc7d2]">
            <span>SLA Setup & Akun</span>
            <span className="text-[#68dba9] font-bold">99.1% Tepat Waktu</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#171f33] border border-[#3f4850]/40 space-y-2">
          <div className="flex justify-between items-center text-xs text-[#89929b] font-label">
            <span className="uppercase font-semibold tracking-wider">Otomasi Akun & Akses</span>
            <span className="material-symbols-outlined text-[#c0c1ff]">vpn_key</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-3xl font-extrabold text-[#dae2fd]">72%</span>
            <span className="text-xs text-[#c0c1ff] font-semibold">Auto-Provisioned</span>
          </div>
          <div className="pt-2 border-t border-[#3f4850]/30 flex justify-between text-[11px] font-code text-[#bfc7d2]">
            <span>SSO, VPN & M365</span>
            <span className="text-[#68dba9]">Zero-Touch</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#171f33] border border-[#3f4850]/40 space-y-2">
          <div className="flex justify-between items-center text-xs text-[#89929b] font-label">
            <span className="uppercase font-semibold tracking-wider">Dukungan Pengguna (CSAT)</span>
            <span className="material-symbols-outlined text-[#68dba9]">support_agent</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-3xl font-extrabold text-[#dae2fd]">4.9</span>
            <span className="text-xs text-[#68dba9] font-semibold">/ 5.0 Skor</span>
          </div>
          <div className="pt-2 border-t border-[#3f4850]/30 flex justify-between text-[11px] font-code text-[#bfc7d2]">
            <span>On-site & Remote</span>
            <span className="text-[#93ccff] font-bold">100% Resolved</span>
          </div>
        </div>
      </div>

      {/* Main Split: Left Service Grid (8 cols) & Right Fulfillment Panel (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: 6 Service Cards & Category Filter */}
        <div className="xl:col-span-8 space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-2 bg-[#131b2e] rounded-xl border border-[#3f4850]/40">
            <div className="flex items-center gap-1.5 text-xs font-label">
              <button
                onClick={() => setFilterCategory('all')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  filterCategory === 'all'
                    ? 'bg-[#3198dc] text-[#002c47] font-bold shadow-sm'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd]'
                }`}
              >
                Semua Layanan (24)
              </button>
              <button
                onClick={() => setFilterCategory('install')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  filterCategory === 'install'
                    ? 'bg-[#3198dc] text-[#002c47] font-bold shadow-sm'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd]'
                }`}
              >
                Instalasi & Konfigurasi (9)
              </button>
              <button
                onClick={() => setFilterCategory('access')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  filterCategory === 'access'
                    ? 'bg-[#3198dc] text-[#002c47] font-bold shadow-sm'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd]'
                }`}
              >
                Akun & Akses (8)
              </button>
              <button
                onClick={() => setFilterCategory('support')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  filterCategory === 'support'
                    ? 'bg-[#3198dc] text-[#002c47] font-bold shadow-sm'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd]'
                }`}
              >
                Dukungan Pengguna (7)
              </button>
            </div>

            <span className="font-code text-[11px] text-[#89929b] pr-2">Direktori Terintegrasi</span>
          </div>

          {/* 6 Catalog Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1 */}
            <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/50 p-5 space-y-3.5 hover:border-[#93ccff]/50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl">laptop_windows</span>
                  </div>
                  <div>
                    <span className="font-code text-[10px] text-[#93ccff] uppercase">Instalasi & Konfigurasi</span>
                    <h3 className="font-headline font-bold text-xs text-[#dae2fd]">
                      Instalasi & Setup Endpoint Baru (Perangkat dari GA)
                    </h3>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded font-code text-[10px] bg-[#3198dc]/20 text-[#93ccff]">
                  Unit dari GA
                </span>
              </div>
              <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                Setup komprehensif laptop/desktop yang telah diserahkan GA: OS imaging korporat, enkripsi BitLocker, dan registrasi domain Active Directory.
              </p>
              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 font-code text-[11px]">
                <div><span className="text-[#89929b] text-[10px] block">Target SLA:</span><span className="text-[#68dba9] font-bold">2 Jam Kerja</span></div>
                <div><span className="text-[#89929b] text-[10px] block">Prasyarat:</span><span className="text-[#dae2fd]">Handover GA</span></div>
              </div>
              <div className="pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-xs">
                <span className="font-code text-[11px] text-[#89929b]">Form Serah-Terima</span>
                <button
                  onClick={() => alert('Memulai alur setup endpoint baru untuk perangkat inventaris GA...')}
                  className="px-3 py-1.5 rounded-lg bg-[#3198dc] hover:bg-[#93ccff] hover:text-[#002c47] text-white font-headline text-xs font-bold transition-colors"
                >
                  Mulai Setup Endpoint
                </button>
              </div>
            </div>

            {/* Card 2 */}
            <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/50 p-5 space-y-3.5 hover:border-[#93ccff]/50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl">memory</span>
                  </div>
                  <div>
                    <span className="font-code text-[10px] text-[#93ccff] uppercase">Instalasi & Konfigurasi</span>
                    <h3 className="font-headline font-bold text-xs text-[#dae2fd]">
                      Instalasi Hardware Tambahan & Driver (Part dari GA)
                    </h3>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded font-code text-[10px] bg-[#25a475]/20 text-[#68dba9]">
                  On-Duty
                </span>
              </div>
              <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                Pemasangan modul RAM, SSD NVMe, atau kartu ekspansi yang telah dibeli oleh divisi GA ke perangkat staf, disertai stres-tes MemTest86.
              </p>
              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 font-code text-[11px]">
                <div><span className="text-[#89929b] text-[10px] block">Target SLA:</span><span className="text-[#68dba9] font-bold">1 Jam Kerja</span></div>
                <div><span className="text-[#89929b] text-[10px] block">Komponen:</span><span className="text-[#dae2fd]">Fisik dari GA</span></div>
              </div>
              <div className="pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-xs">
                <span className="font-code text-[11px] text-[#89929b]">Slot Bangku B-02</span>
                <button
                  onClick={() => alert('Menjadwalkan pemasangan komponen upgrade di meja bengkel IT...')}
                  className="px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs transition-colors"
                >
                  Jadwalkan Pemasangan
                </button>
              </div>
            </div>

            {/* Card 3 */}
            <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/50 p-5 space-y-3.5 hover:border-[#93ccff]/50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#3131c0]/20 text-[#c0c1ff] flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl">vpn_lock</span>
                  </div>
                  <div>
                    <span className="font-code text-[10px] text-[#c0c1ff] uppercase">Administrasi Akun & Akses</span>
                    <h3 className="font-headline font-bold text-xs text-[#dae2fd]">
                      Pengadaan Akun VPN GlobalProtect & Akses Domain
                    </h3>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded font-code text-[10px] bg-[#3131c0]/30 text-[#c0c1ff]">
                  Zero-Touch
                </span>
              </div>
              <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                Administrasi pembuatan identitas akun AD/Azure, penerbitan sertifikat gateway VPN PaloAlto, dan registrasi token MFA authenticator.
              </p>
              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 font-code text-[11px]">
                <div><span className="text-[#89929b] text-[10px] block">Target SLA:</span><span className="text-[#68dba9] font-bold">1 Jam Kerja</span></div>
                <div><span className="text-[#89929b] text-[10px] block">Keamanan:</span><span className="text-[#dae2fd]">MFA Wajib</span></div>
              </div>
              <div className="pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-xs">
                <span className="font-code text-[11px] text-[#68dba9]">IAM Synced</span>
                <button
                  onClick={() => alert('Memicu provisi akun domain & VPN secara otomatis...')}
                  className="px-3 py-1.5 rounded-lg bg-[#3131c0] hover:bg-[#c0c1ff] hover:text-[#1000a9] text-white font-headline text-xs font-bold transition-colors"
                >
                  Provisi Akun & VPN
                </button>
              </div>
            </div>

            {/* Card 4 */}
            <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/50 p-5 space-y-3.5 hover:border-[#93ccff]/50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#3131c0]/20 text-[#c0c1ff] flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl">workspace_premium</span>
                  </div>
                  <div>
                    <span className="font-code text-[10px] text-[#c0c1ff] uppercase">Administrasi Akun & Akses</span>
                    <h3 className="font-headline font-bold text-xs text-[#dae2fd]">
                      Provisioning Lisensi Software (M365 & Tools Produktivitas)
                    </h3>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded font-code text-[10px] bg-[#222a3d] text-[#bfc7d2]">
                  Lisensi Cloud
                </span>
              </div>
              <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                Administrasi pengalokasian kursi lisensi Microsoft 365 E5, Figma Enterprise, JetBrains, dan Adobe CC sesuai otorisasi departemen.
              </p>
              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 font-code text-[11px]">
                <div><span className="text-[#89929b] text-[10px] block">Target SLA:</span><span className="text-[#68dba9] font-bold">2 Jam Kerja</span></div>
                <div><span className="text-[#89929b] text-[10px] block">Otorisasi:</span><span className="text-[#dae2fd]">FinOps Approved</span></div>
              </div>
              <div className="pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-xs">
                <span className="font-code text-[11px] text-[#89929b]">Pool Lisensi Korporat</span>
                <button
                  onClick={() => alert('Membuka wizard penugasan lisensi cloud tenant...')}
                  className="px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs transition-colors"
                >
                  Tugaskan Lisensi
                </button>
              </div>
            </div>

            {/* Card 5 */}
            <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/50 p-5 space-y-3.5 hover:border-[#93ccff]/50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#25a475]/20 text-[#68dba9] flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl">support_agent</span>
                  </div>
                  <div>
                    <span className="font-code text-[10px] text-[#68dba9] uppercase">Dukungan Pengguna / Support</span>
                    <h3 className="font-headline font-bold text-xs text-[#dae2fd]">
                      Dukungan Pengguna On-Site / Remote Troubleshooting
                    </h3>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded font-code text-[10px] bg-[#25a475]/20 text-[#68dba9]">
                  Respon Cepat
                </span>
              </div>
              <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                Bantuan teknis langsung untuk kendala aplikasi kerja, konfigurasi printer jaringan, troubleshooting crash software, dan koneksi WiFi kantor.
              </p>
              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 font-code text-[11px]">
                <div><span className="text-[#89929b] text-[10px] block">Target SLA:</span><span className="text-[#68dba9] font-bold">30 Menit</span></div>
                <div><span className="text-[#89929b] text-[10px] block">Moda Bantuan:</span><span className="text-[#dae2fd]">On-Site / Remote</span></div>
              </div>
              <div className="pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-xs">
                <span className="font-code text-[11px] text-[#68dba9]">Helpdesk Siaga</span>
                <button
                  onClick={() => alert('Mengambil antrean bantuan pengguna on-site/remote...')}
                  className="px-3 py-1.5 rounded-lg bg-[#25a475] hover:bg-[#68dba9] text-[#00311f] font-headline text-xs font-bold transition-colors"
                >
                  Tangani Bantuan User
                </button>
              </div>
            </div>

            {/* Card 6 */}
            <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/50 p-5 space-y-3.5 hover:border-[#93ccff]/50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#25a475]/20 text-[#68dba9] flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl">badge</span>
                  </div>
                  <div>
                    <span className="font-code text-[10px] text-[#68dba9] uppercase">Dukungan Pengguna / Support</span>
                    <h3 className="font-headline font-bold text-xs text-[#dae2fd]">
                      Pendampingan & Setup Karyawan Baru (Onboarding Support)
                    </h3>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded font-code text-[10px] bg-[#222a3d] text-[#bfc7d2]">
                  Onboarding
                </span>
              </div>
              <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                Pendampingan hari pertama karyawan baru: pengaktifan akun, serah-terima laptop yang disiapkan GA, konfigurasi email & VPN, serta edukasi keamanan.
              </p>
              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 font-code text-[11px]">
                <div><span className="text-[#89929b] text-[10px] block">Target SLA:</span><span className="text-[#dae2fd] font-bold">1 Hari Kerja</span></div>
                <div><span className="text-[#89929b] text-[10px] block">Checklist:</span><span className="text-[#93ccff]">12 Item Standar</span></div>
              </div>
              <div className="pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-xs">
                <span className="font-code text-[11px] text-[#89929b]">Jadwal HR Terhubung</span>
                <button
                  onClick={() => alert('Membuka checklist onboarding IT untuk karyawan baru...')}
                  className="px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs transition-colors"
                >
                  Mulai Onboarding IT
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Antrean Penugasan & Status Serah-Terima GA (4 cols) */}
        <div className="xl:col-span-4 space-y-4">
          {/* Antrean Penugasan TI */}
          <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/50 p-5 space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#93ccff] text-base">assignment_late</span>
                <h3 className="font-headline font-bold text-xs text-[#dae2fd]">Antrean Penugasan TI</h3>
              </div>
              <span className="font-code text-[10px] text-[#93ccff] bg-[#3198dc]/20 px-2 py-0.5 rounded border border-[#93ccff]/30 font-semibold">
                3 Dalam Pengerjaan
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              {/* Task 1 */}
              <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between items-center font-code text-[11px]">
                  <span className="text-[#93ccff] font-bold">#TSK-IT-2025-081</span>
                  <span className="text-[#ffb4ab]">Sisa 35 Mnt</span>
                </div>
                <div className="font-headline font-semibold text-[#dae2fd]">
                  Siti Rahma (Finance)
                </div>
                <p className="text-[11px] text-[#bfc7d2]">
                  Setup ThinkPad Baru (Serah Terima Fisik dari GA Selesai)
                </p>
                <div className="pt-1 flex justify-between items-center text-[11px] font-code text-[#89929b]">
                  <span>Teknisi: Rian Anggoro</span>
                  <button onClick={() => alert('Update progress instalasi image Windows 11...')} className="text-[#93ccff] hover:underline font-bold">
                    Update Progress →
                  </button>
                </div>
              </div>

              {/* Task 2 */}
              <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between items-center font-code text-[11px]">
                  <span className="text-[#93ccff] font-bold">#TSK-IT-2025-079</span>
                  <span className="text-[#68dba9]">Siap Digunakan</span>
                </div>
                <div className="font-headline font-semibold text-[#dae2fd]">
                  Bambang Heru (SecOps)
                </div>
                <p className="text-[11px] text-[#bfc7d2]">
                  Aktivasi Akun VPN GlobalProtect & Domain Access
                </p>
                <div className="pt-1 flex justify-between items-center text-[11px] font-code text-[#89929b]">
                  <span>ID: EMP-88219</span>
                  <button onClick={() => alert('Panduan user dikirim.')} className="text-[#68dba9] hover:underline font-bold">
                    Kirim Panduan
                  </button>
                </div>
              </div>

              {/* Task 3 */}
              <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between items-center font-code text-[11px]">
                  <span className="text-[#93ccff] font-bold">#TSK-IT-2025-076</span>
                  <span className="text-[#c0c1ff]">Dukungan Pengguna</span>
                </div>
                <div className="font-headline font-semibold text-[#dae2fd]">
                  Anita W. (Tax Planning)
                </div>
                <p className="text-[11px] text-[#bfc7d2]">
                  Bantuan Konfigurasi Printer & Add-in Excel
                </p>
                <div className="pt-1 flex justify-between items-center text-[11px] font-code text-[#89929b]">
                  <span>CSAT: ★★★★★</span>
                  <button onClick={() => alert('Tiket ditutup.')} className="text-[#bfc7d2] hover:text-[#dae2fd]">
                    Tutup Tiket
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Status Serah-Terima GA -> IT */}
          <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/50 p-5 space-y-3.5 shadow-sm text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#68dba9] text-base">sync_alt</span>
                <h3 className="font-headline font-bold text-xs text-[#dae2fd]">Status Serah-Terima GA → IT</h3>
              </div>
              <span className="font-code text-[10px] text-[#68dba9] font-bold">Sinkron GA Desk</span>
            </div>

            <div className="space-y-3 p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40">
              <div className="space-y-1">
                <div className="flex justify-between font-label text-[11px]">
                  <span className="text-[#dae2fd]">Endpoint Baru Diterima dari GA</span>
                  <span className="font-code text-[#93ccff]">4 Unit (Antre Setup)</span>
                </div>
                <div className="w-full bg-[#222a3d] h-2 rounded-full overflow-hidden">
                  <div className="bg-[#3198dc] h-full rounded-full" style={{ width: '60%' }}></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-label text-[11px]">
                  <span className="text-[#dae2fd]">Komponen Upgrade dari GA</span>
                  <span className="font-code text-[#c0c1ff]">3 Part (Siap Pasang)</span>
                </div>
                <div className="w-full bg-[#222a3d] h-2 rounded-full overflow-hidden">
                  <div className="bg-[#c0c1ff] h-full rounded-full" style={{ width: '75%' }}></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-label text-[11px]">
                  <span className="text-[#dae2fd]">Jadwal Onboarding Karyawan Baru</span>
                  <span className="font-code text-[#68dba9]">2 Sesi Hari Ini</span>
                </div>
                <div className="w-full bg-[#222a3d] h-2 rounded-full overflow-hidden">
                  <div className="bg-[#68dba9] h-full rounded-full" style={{ width: '100%' }}></div>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1">
              <div className="font-headline font-semibold text-xs text-[#dae2fd]">
                Pusat Bantuan & Instalasi TI (Lt. 3)
              </div>
              <p className="text-[11px] text-[#89929b]">
                Serah terima unit fisik hardware dilakukan oleh Divisi GA di Ruang Logistik Lt. 1
              </p>
              <div className="pt-1 font-code text-[10px] text-[#68dba9]">
                Ext IT Helpdesk: #3301 | Ext GA: #1105
              </div>
            </div>

            <button
              onClick={() => alert('Konfirmasi tanda terima fisik unit baru dari General Affair dicatat ke sistem.')}
              className="w-full py-2 px-3 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd] hover:text-[#93ccff] font-headline text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">assignment_return</span>
              <span>Konfirmasi Penerimaan Unit Fisik dari GA</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
