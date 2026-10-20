import React, { useState } from 'react';
import { Ticket } from '../../types/itsm';

interface AIDiagnosticViewProps {
  ticket: Ticket | null;
  onApplySolution: () => void;
}

export const AIDiagnosticView: React.FC<AIDiagnosticViewProps> = ({ ticket, onApplySolution }) => {
  const [isApplying, setIsApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[480px] p-8 text-center bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4 shadow-lg shadow-cyan-500/5">
          <span className="material-symbols-outlined text-3xl">biotech</span>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Tidak Ada Tiket yang Dianalisis</h3>
        <p className="text-sm text-slate-400 max-w-md">
          Belum ada tiket yang dipilih untuk menjalankan Diagnostik AI Multi-Vektor. Silakan buat tiket baru atau pilih tiket dari antrean.
        </p>
      </div>
    );
  }

  const handleApply = () => {
    setIsApplying(true);
    setTimeout(() => {
      setIsApplying(false);
      setApplied(true);
      onApplySolution();
    }, 1200);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* 1. Header Bar */}
      <section className="p-6 rounded-2xl bg-[#171f33]/90 border border-[#3f4850]/40 shadow-sm backdrop-blur-md space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#222a3d] text-[#93ccff] border border-[#3f4850]/50 shadow-sm">
              <span className="material-symbols-outlined text-2xl">biotech</span>
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-headline font-bold text-xl text-[#dae2fd]">Diagnostik AI Multi-Vektor</h2>
                <span className="px-2 py-0.5 rounded bg-[#93000a]/30 border border-[#ffb4ab]/40 text-[#ffb4ab] font-code text-xs font-semibold">
                  ANOMALI KRITIS P1
                </span>
              </div>
              <p className="font-body text-xs text-[#bfc7d2] mt-0.5">
                Sesi Triage Aktif: Analisis deterministik dan heuristik otomatis secara real-time
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => alert('Memulai pemindaian ulang seluruh metrik jaringan dan SSL store...')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#222a3d] border border-[#3f4850]/50 text-[#dae2fd] hover:text-[#93ccff] text-xs font-label transition-colors"
            >
              <span className="material-symbols-outlined text-base">refresh</span>
              <span>Pindai Ulang Sistem</span>
            </button>
            <button
              onClick={() => alert('Log endpoint NB-FIN-089 termuat lengkap.')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#222a3d] border border-[#3f4850]/50 text-[#dae2fd] hover:text-[#93ccff] text-xs font-label transition-colors"
            >
              <span className="material-symbols-outlined text-base">file_open</span>
              <span>Muat Draf Log Endpoint</span>
            </button>
            <button
              onClick={() => alert('Mengekspor bundel analisis lengkap dalam format JSON & PDF...')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3198dc] text-white hover:bg-[#93ccff] hover:text-[#002c47] font-headline text-xs font-bold transition-all shadow-sm active:scale-95"
            >
              <span className="material-symbols-outlined text-base">ios_share</span>
              <span>Ekspor Analisis (JSON/PDF)</span>
            </button>
          </div>
        </div>

        {/* Target Metadata & Engine Telemetry Status */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
          <div className="col-span-1 md:col-span-2 flex items-center justify-between p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40">
            <div className="flex items-center space-x-2.5 truncate">
              <span className="material-symbols-outlined text-[#93ccff] text-lg">confirmation_number</span>
              <div className="truncate">
                <span className="font-code text-xs font-bold text-[#93ccff]">{ticket.referenceCode}</span>
                <span className="font-body text-xs text-[#89929b] block truncate">{ticket.title}</span>
              </div>
            </div>
            <div className="flex items-center space-x-1.5 shrink-0 pl-2">
              <span className="font-code text-[11px] px-2 py-0.5 rounded bg-[#222a3d] text-[#bfc7d2]">
                NB-FIN-089.corp
              </span>
              <span className="font-code text-[11px] px-2 py-0.5 rounded bg-[#222a3d] text-[#bfc7d2]">
                10.24.12.x
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40">
            <div className="w-2.5 h-2.5 rounded-full bg-[#68dba9] pulse-dot"></div>
            <div>
              <div className="font-code text-[10px] text-[#89929b] uppercase">Status Mesin AI ITSM</div>
              <div className="font-body text-xs text-[#dae2fd] font-medium flex items-center space-x-1">
                <span>Aktif & Menganalisis</span>
                <span className="text-[#68dba9] font-code font-bold">(Akurasi 98.4%)</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40">
            <span className="material-symbols-outlined text-[#c0c1ff] text-xl">speed</span>
            <div>
              <div className="font-code text-[10px] text-[#89929b] uppercase">Durasi Inferensi</div>
              <div className="font-body text-xs text-[#dae2fd] font-medium flex items-center space-x-1">
                <span className="font-code text-[#93ccff] font-bold">1.2 Detik</span>
                <span className="text-[#89929b] text-[10px]">/ 48 Metrik Probe</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Three-Column Diagnostic Workspace */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* ============================================================== */}
        {/* COLUMN 1: AUTOMATED RCA & FAILURE TREE (4 cols)                */}
        {/* ============================================================== */}
        <div className="xl:col-span-4 space-y-4">
          {/* Card: Skor Keyakinan & RCA Primer */}
          <div className="rounded-2xl bg-[#171f33] border border-[#ffb4ab]/50 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-[#ffb4ab] text-xl">gavel</span>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">RCA Primer AI</h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#93000a]/30 border border-[#ffb4ab]/40 text-[#ffb4ab] font-code text-xs font-bold">
                Probabilitas: 98.2%
              </span>
            </div>

            <div>
              <span className="font-code text-[10px] uppercase tracking-wider text-[#89929b] font-bold block">
                Akar Masalah Teridentifikasi
              </span>
              <p className="font-headline font-bold text-xs text-[#dae2fd] mt-1 leading-snug">
                Kedaluwarsa Sertifikat SSL Intermediate CA pada PaloAlto GlobalProtect Gateway
              </p>
              <p className="font-body text-xs text-[#bfc7d2] mt-2 leading-relaxed">
                Rantai validasi x509 putus saat negosiasi SSL Handshake antara klien GlobalProtect (FinApps) dan gateway cluster DC-JKT-01. Sertifikat expired 14 Mei 2025 00:00:00 GMT.
              </p>
            </div>

            <div className="pt-2 border-t border-[#3f4850]/30">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-[#89929b] font-label">Tingkat Determinisme Bukti:</span>
                <span className="font-code text-[#93ccff] font-bold">98.2 / 100</span>
              </div>
              <div className="w-full h-1.5 bg-[#222a3d] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#93ccff] to-[#68dba9] rounded-full" style={{ width: '98.2%' }}></div>
              </div>
            </div>
          </div>

          {/* Card: Failure Tree */}
          <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/40 p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-[#93ccff] text-xl">account_tree</span>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">Pohon Kegagalan (Failure Tree)</h3>
              </div>
              <span className="font-code text-xs text-[#89929b]">3 Vektor Dites</span>
            </div>

            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-[#060e20] border-l-4 border-l-[#ffb4ab] border border-[#3f4850]/40 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-code text-xs font-bold text-[#ffb4ab]">#1 Kedaluwarsa SSL Intermediate CA</span>
                  <span className="font-code text-xs font-bold text-[#ffb4ab] bg-[#93000a]/30 px-1.5 py-0.2 rounded">98.2%</span>
                </div>
                <p className="font-body text-xs text-[#89929b]">Sertifikat CA tidak dapat diverifikasi oleh endpoint OS trust-store.</p>
                <div className="flex items-center gap-2 pt-1">
                  <span className="px-1.5 py-0.2 rounded bg-[#93000a]/20 text-[#ffb4ab] font-code text-[10px]">Vektor Primer</span>
                  <span className="font-code text-[10px] text-[#68dba9]">Status: Terkonfirmasi</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#060e20] border-l-4 border-l-[#89929b] border border-[#3f4850]/40 space-y-1 opacity-70">
                <div className="flex items-center justify-between">
                  <span className="font-code text-xs font-semibold text-[#dae2fd]">#2 Desinkronisasi Waktu NTP Endpoint vs GW</span>
                  <span className="font-code text-xs text-[#89929b]">12.4%</span>
                </div>
                <p className="font-body text-xs text-[#89929b]">Deviasi drift NTP lokal 42ms (di bawah batas toleransi 5000ms).</p>
                <span className="px-1.5 py-0.2 rounded bg-[#222a3d] text-[#89929b] font-code text-[10px] inline-block">
                  Dikesampingkan (Drift Nominal)
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#060e20] border-l-4 border-l-[#3f4850] border border-[#3f4850]/40 space-y-1 opacity-50">
                <div className="flex items-center justify-between">
                  <span className="font-code text-xs font-semibold text-[#dae2fd]">#3 Blokir Firewall Subnet Mikro Finance</span>
                  <span className="font-code text-xs text-[#89929b]">4.1%</span>
                </div>
                <p className="font-body text-xs text-[#89929b]">Port 443 & 4501 terbuka normal, paket SYN-ACK diterima sempurna.</p>
                <span className="px-1.5 py-0.2 rounded bg-[#222a3d] text-[#89929b] font-code text-[10px] inline-block">
                  Dikesampingkan (Port Terverifikasi)
                </span>
              </div>
            </div>

            {/* Dampak Massal Alert */}
            <div className="p-3 rounded-xl bg-[#93000a]/20 border border-[#ffb4ab]/40 text-xs text-[#ffdad6] space-y-1 mt-2">
              <span className="font-headline font-bold text-[#ffb4ab] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm">warning</span>
                Dampak Massal Terdeteksi: 14 Pengguna
              </span>
              <p className="text-[11px] text-[#bfc7d2]">
                14 klien pada subnet 10.24.12.0/24 mengalami error serupa dalam 30 menit terakhir (Indikasi Mini Outage).
              </p>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* COLUMN 2: TOPOLOGI & TERMINAL PROBE (4 cols)                   */}
        {/* ============================================================== */}
        <div className="xl:col-span-4 space-y-4">
          {/* Topologi & Sinyal Jaringan */}
          <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/40 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-[#68dba9] text-xl">hub</span>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">Topologi & Sinyal Jaringan</h3>
              </div>
              <span className="flex items-center space-x-1 font-code text-[11px] text-[#68dba9]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span>
                <span>Live Probe</span>
              </span>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/30 text-center">
                <div className="font-code text-[10px] text-[#89929b]">Latency GW</div>
                <div className="font-code text-xs font-bold text-[#68dba9] mt-0.5">0.84 ms</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/30 text-center">
                <div className="font-code text-[10px] text-[#89929b]">Packet Loss</div>
                <div className="font-code text-xs font-bold text-[#68dba9] mt-0.5">0.00 %</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#060e20] border border-[#ffb4ab]/40 text-center">
                <div className="font-code text-[10px] text-[#ffb4ab]">SSL Handshake</div>
                <div className="font-code text-xs font-bold text-[#ffb4ab] mt-0.5">FAILED</div>
              </div>
            </div>

            {/* Visual Node Topology */}
            <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-2">
              <span className="font-code text-[10px] text-[#89929b] uppercase tracking-wider block">
                Jalur Konektivitas Sesi
              </span>
              <div className="flex items-center justify-between py-2 text-center">
                {/* Node 1 */}
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-lg bg-[#222a3d] border border-[#68dba9]/60 flex items-center justify-center text-[#68dba9]">
                    <span className="material-symbols-outlined text-base">laptop_windows</span>
                  </div>
                  <span className="font-code text-[10px] text-[#dae2fd] mt-1">NB-FIN-089</span>
                  <span className="font-code text-[9px] text-[#68dba9]">Klien OK</span>
                </div>
                <span className="text-[#68dba9] text-xs">→</span>

                {/* Node 2 */}
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-lg bg-[#222a3d] border border-[#68dba9]/60 flex items-center justify-center text-[#68dba9]">
                    <span className="material-symbols-outlined text-base">alt_route</span>
                  </div>
                  <span className="font-code text-[10px] text-[#dae2fd] mt-1">SW-FIN-01</span>
                  <span className="font-code text-[9px] text-[#68dba9]">L2 Lolos</span>
                </div>
                <span className="text-[#ffb4ab] text-xs">✕</span>

                {/* Node 3 (FAILED) */}
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-lg bg-[#93000a]/30 border-2 border-[#ffb4ab] flex items-center justify-center text-[#ffb4ab] animate-pulse">
                    <span className="material-symbols-outlined text-base">security</span>
                  </div>
                  <span className="font-code text-[10px] text-[#ffb4ab] font-bold mt-1">GW-PALOALTO</span>
                  <span className="font-code text-[9px] text-[#ffb4ab] font-bold">SSL Expired</span>
                </div>
                <span className="text-[#89929b] text-xs">···</span>

                {/* Node 4 */}
                <div className="flex flex-col items-center opacity-60">
                  <div className="w-8 h-8 rounded-lg bg-[#222a3d] border border-[#3f4850] flex items-center justify-center text-[#89929b]">
                    <span className="material-symbols-outlined text-base">database</span>
                  </div>
                  <span className="font-code text-[10px] text-[#89929b] mt-1">SAP Finance</span>
                  <span className="font-code text-[9px] text-[#89929b]">Standby</span>
                </div>
              </div>
            </div>
          </div>

          {/* Terminal Probe Real-Time */}
          <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/40 p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-[#c0c1ff] text-xl">terminal</span>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">Terminal Probe Real-Time</h3>
              </div>
              <span className="font-code text-xs text-[#89929b]">CLI TTY-01</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#3f4850]/50 font-code text-[11px] space-y-1.5 overflow-x-auto max-h-56">
              <div className="text-[#89929b]"><span className="text-[#68dba9]">tech@klinik-it:~$</span> net-probe --target 10.24.12.1 --type icmp</div>
              <div className="text-[#bfc7d2]">[PROBE] 64 bytes from 10.24.12.1: icmp_seq=1 ttl=64 time=0.842 ms</div>
              <div className="text-[#68dba9]">[STATUS] traceroute -n 10.24.12.1: 1 hop(s) detected [OK]</div>
              <div className="text-[#89929b] pt-1"><span className="text-[#68dba9]">tech@klinik-it:~$</span> openssl s_client -connect gw-finance.itlabs:443 -servername gw-finance.itlabs -showcerts</div>
              <div className="text-[#bfc7d2]">CONNECTED(00000003)</div>
              <div className="text-[#ffb4ab] font-bold">verify error:num=10:certificate has expired</div>
              <div className="text-[#ffb4ab]">notAfter=May 14 00:00:00 2025 GMT</div>
              <div className="text-[#93ccff] bg-[#3198dc]/15 p-2 rounded border border-[#93ccff]/30 mt-1">
                [AI HEURISTIC] Intermediate CA bundle 'InnoTrust-Corporate-CA-G2' invalid. Klien menolak pembentukan sesi IPSec/TLS.
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                onClick={() => alert('Log terminal berhasil disalin!')}
                className="px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/40 text-xs font-label text-[#dae2fd] transition-colors"
              >
                Salin Log
              </button>
              <button
                onClick={() => alert('Menjalankan probe baru ke 10.24.12.254...')}
                className="px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/40 text-xs font-headline font-semibold text-[#93ccff] transition-colors"
              >
                Eksekusi Probe Baru
              </button>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* COLUMN 3: REMEDIATION & KDB MATCHING (4 cols)                  */}
        {/* ============================================================== */}
        <div className="xl:col-span-4 space-y-4">
          {/* Rekomendasi Tindakan 1-Klik */}
          <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/40 p-5 space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-[#93ccff] text-xl">auto_fix_high</span>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">Rekomendasi Tindakan 1-Klik</h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#3198dc]/15 text-[#93ccff] border border-[#93ccff]/30 font-code text-[11px] font-semibold">
                Tersertifikasi FinOps
              </span>
            </div>

            <div className="space-y-1.5">
              <span className="font-label text-xs text-[#89929b]">Skrip Perbaikan Gateway (PaloAlto PAN-OS):</span>
              <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/50 font-code text-xs text-[#93ccff] overflow-x-auto">
                <div className="text-[#89929b]"># Update CA bundle & reload GP daemon</div>
                <code>pan-os-cli: # cert-sync --renew ca-bundle-fin && systemctl restart gp-service</code>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                onClick={handleApply}
                disabled={isApplying || applied}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#3198dc] to-[#25a475] hover:brightness-110 text-white font-headline text-xs font-bold shadow-lg shadow-[#3198dc]/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-75"
              >
                {isApplying ? (
                  <>
                    <span className="material-symbols-outlined text-base animate-spin">sync</span>
                    <span>Menerapkan Skrip ke Gateway...</span>
                  </>
                ) : applied ? (
                  <>
                    <span className="material-symbols-outlined text-base">check_circle</span>
                    <span>Solusi Berhasil Diterapkan!</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-base">bolt</span>
                    <span>Terapkan Solusi Otomatis Sekarang</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => alert('Dry-Run Berhasil: Tidak ada sintaks error terdeteksi pada skrip cert-sync.')}
                  className="py-1.5 px-2 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/40 text-xs font-label text-[#dae2fd] transition-colors"
                >
                  Jalankan Dry-Run
                </button>
                <button
                  onClick={() => alert('Panduan dikirimkan ke email Siti Rahma.')}
                  className="py-1.5 px-2 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/40 text-xs font-label text-[#dae2fd] transition-colors"
                >
                  Kirim Panduan Klien
                </button>
              </div>
            </div>
          </div>

          {/* Pencocokan Kasus Serupa */}
          <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/40 p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-[#c0c1ff] text-xl">model_training</span>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">Pencocokan Kasus Serupa</h3>
              </div>
              <span className="font-code text-[11px] text-[#89929b]">KDB Terindeks</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 hover:border-[#93ccff]/40 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-code font-bold text-[#93ccff]">#INC-2024-9104</span>
                  <span className="font-code text-[10px] text-[#68dba9] bg-[#25a475]/20 px-1.5 py-0.2 rounded font-bold">
                    96% Cocok
                  </span>
                </div>
                <p className="font-headline font-semibold text-[#dae2fd]">
                  Sertifikat CA VPN GlobalProtect Expired (Divisi HR)
                </p>
                <div className="flex justify-between text-[#89929b] text-[11px] font-code mt-1.5">
                  <span>Solusi: Re-import bundle v3.1</span>
                  <span className="text-[#68dba9]">MTTR: 9m</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 hover:border-[#93ccff]/40 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-code font-bold text-[#dae2fd]">#INC-2024-8842</span>
                  <span className="font-code text-[10px] text-[#93ccff] bg-[#3198dc]/20 px-1.5 py-0.2 rounded font-bold">
                    92% Cocok
                  </span>
                </div>
                <p className="font-headline font-semibold text-[#dae2fd]">SAP GUI Error 10054 Connection Reset</p>
                <div className="flex justify-between text-[#89929b] text-[11px] font-code mt-1.5">
                  <span>Solusi: Flush routing table lokal</span>
                  <span>MTTR: 14m</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Worklog & Post-Mortem */}
          <div className="rounded-2xl bg-[#171f33] border border-[#3f4850]/40 p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-[#68dba9] text-xl">post_add</span>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">AI Worklog & Post-Mortem</h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#25a475]/15 border border-[#68dba9]/30 text-[#68dba9] font-code text-[10px] font-semibold">
                Audit-Ready
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1.5 text-xs">
              <div className="flex justify-between font-code text-[10px]">
                <span className="text-[#89929b]">Ringkasan Investigasi Otomatis</span>
                <span className="text-[#93ccff] font-bold">PIR-2025-0514-A</span>
              </div>
              <p className="font-body text-[#bfc7d2] leading-relaxed">
                Insiden degradasi akses SAP Finance (#INC-2025-0842) terdeteksi akibat kedaluwarsa sertifikat InnoTrust Intermediate CA G2 pada PaloAlto GP Cluster. Klien OS menolak negosiasi TLS (x509 expired).
              </p>
            </div>

            <button
              onClick={() => alert('Worklog & PIR berhasil disisipkan ke tiket #INC-2025-0842.')}
              className="w-full py-2 px-3 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#93ccff] font-headline text-xs font-bold transition-colors"
            >
              Sisipkan ke Tiket #{ticket.referenceCode}
            </button>
          </div>
        </div>
      </section>

      {/* 3. Bottom Section: Timeline Investigasi Otomatis & Telemetri Log (Trace Logger 4 Titik Jejak) */}
      <section className="p-5 rounded-2xl bg-[#171f33]/90 border border-[#3f4850]/40 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#3f4850]/30 gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded-lg bg-[#222a3d] text-[#93ccff] border border-[#3f4850]/50">
              <span className="material-symbols-outlined text-lg">history_toggle_off</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Timeline Investigasi Otomatis & Telemetri Log (Trace Logger)
                </h3>
                <span className="px-2 py-0.2 rounded bg-[#25a475]/15 border border-[#68dba9]/30 text-[#68dba9] font-code text-[10px] font-semibold">
                  4 Titik Jejak
                </span>
              </div>
              <p className="font-body text-xs text-[#89929b]">
                Kronologi deteksi anomali, isolasi heuristik multi-vektor, dan verifikasi remediasi beruntun
              </p>
            </div>
          </div>
          <span className="font-code text-xs px-2.5 py-1 rounded bg-[#060e20] text-[#89929b] border border-[#3f4850]/30">
            Window: 09:41:00 - 09:42:15 WIB
          </span>
        </div>

        {/* 4 Titik Jejak */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          {/* Event 1 */}
          <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-code font-bold text-[#ffb4ab] flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#ffb4ab] animate-pulse"></span>
                09:41:02 WIB
              </span>
              <span className="px-1.5 py-0.2 rounded bg-[#93000a]/30 text-[#ffb4ab] font-code text-[10px]">
                Alert Trigger
              </span>
            </div>
            <h4 className="font-headline font-semibold text-[#dae2fd]">Lonjakan Kegagalan Tiket FinOps</h4>
            <p className="font-body text-[#89929b] leading-relaxed">
              14 pengguna melaporkan time-out koneksi saat mengakses modul SAP Payroll.
            </p>
          </div>

          {/* Event 2 */}
          <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#ffb4ab]/40 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-code font-bold text-[#ffb4ab] flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#ffb4ab]"></span>
                09:41:14 WIB
              </span>
              <span className="px-1.5 py-0.2 rounded bg-[#93000a]/30 text-[#ffb4ab] font-code text-[10px]">
                TLS Interrupted
              </span>
            </div>
            <h4 className="font-headline font-semibold text-[#dae2fd]">Kegagalan Negosiasi SSL Handshake</h4>
            <p className="font-body text-[#89929b] leading-relaxed">
              Probe TTY mendeteksi kode verifikasi x509: <code>certificate has expired</code>.
            </p>
          </div>

          {/* Event 3 */}
          <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#93ccff]/40 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-code font-bold text-[#93ccff] flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#93ccff]"></span>
                09:41:28 WIB
              </span>
              <span className="px-1.5 py-0.2 rounded bg-[#3198dc]/20 text-[#93ccff] font-code text-[10px]">
                AI Engine RCA
              </span>
            </div>
            <h4 className="font-headline font-semibold text-[#dae2fd]">Pencocokan Pohon Kegagalan</h4>
            <p className="font-body text-[#89929b] leading-relaxed">
              Vektor Primer dikonfirmasi dengan keyakinan 98.2%. NTP drift & firewall dikesampingkan.
            </p>
          </div>

          {/* Event 4 */}
          <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#68dba9]/40 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-code font-bold text-[#68dba9] flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#68dba9]"></span>
                09:41:35 WIB
              </span>
              <span className="px-1.5 py-0.2 rounded bg-[#25a475]/20 text-[#68dba9] font-code text-[10px]">
                Solusi Tervalidasi
              </span>
            </div>
            <h4 className="font-headline font-semibold text-[#dae2fd]">Rekomendasi Remediasi Disiapkan</h4>
            <p className="font-body text-[#89929b] leading-relaxed">
              Skrip sinkronisasi sertifikat otomatis siap dijalankan 1-klik untuk teknisi FinOps.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
