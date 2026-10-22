import React, { useState, useEffect } from 'react';
import { exportToCSV } from '../../utils/csvExporter';

export const SLAMonitorView: React.FC = () => {
  const [countdownSeconds, setCountdownSeconds] = useState(11 * 60 + 44);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `00:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleExportSLAReportCSV = () => {
    const success = exportToCSV({
      filename: `Laporan_Kepatuhan_SLA_ITLabs_${new Date().toISOString().slice(0, 7)}`,
      headers: [
        'Kategori / Departemen',
        'Tingkat Prioritas / Tipe',
        'Target Respon Awal (MTTA)',
        'Realisasi MTTA',
        'Target Resolusi (MTTR)',
        'Realisasi MTTR',
        'Persentase Kepatuhan SLA',
        'Status Evaluasi Ambang Batas',
      ],
      rows: [
        ['Matriks Prioritas', 'P1 Kritis', '≤ 5 Menit', '3.1 Menit', '≤ 1 Jam', '42 Menit', '100.0%', 'Normal (Memenuhi Target)'],
        ['Matriks Prioritas', 'P2 Tinggi', '≤ 15 Menit', '8.4 Menit', '≤ 4 Jam', '2.1 Jam', '99.4%', 'Normal (Memenuhi Target)'],
        ['Matriks Prioritas', 'P3 Sedang', '≤ 30 Menit', '14.0 Menit', '≤ 8 Jam', '3.5 Jam', '99.8%', 'Normal (Memenuhi Target)'],
        ['Matriks Prioritas', 'P4 Rendah', '≤ 2 Jam', '28.0 Menit', '≤ 24 Jam', '11.0 Jam', '100.0%', 'Normal (Memenuhi Target)'],
        ['Departemen Bisnis', 'Finance & Tax', '≤ 15 Menit', '7.2 Menit', '≤ 4 Jam', '1.8 Jam', '99.2%', '14 Tiket Selesai • 1 Aktif'],
        ['Departemen Bisnis', 'Human Capital & GA', '≤ 15 Menit', '5.0 Menit', '≤ 4 Jam', '1.2 Jam', '100.0%', '9 Tiket Selesai • 0 Menunggu'],
        ['Departemen Bisnis', 'Operasional & Logistik', '≤ 15 Menit', '6.8 Menit', '≤ 4 Jam', '2.0 Jam', '99.9%', '18 Tiket Selesai • 3 Berjalan'],
        ['Departemen Bisnis', 'Sales & Commercial Ops', '≤ 15 Menit', '8.1 Menit', '≤ 4 Jam', '1.9 Jam', '98.8%', '12 Tiket Selesai'],
      ],
    });

    if (success) {
      showToast('✓ Laporan metrik kepatuhan SLA bulanan berhasil diekspor ke Excel/CSV!');
    } else {
      showToast('Gagal mengekspor data SLA.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border-2 border-[#68dba9] px-4 py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-fade-in text-xs font-headline font-semibold text-[#68dba9]">
          <span className="material-symbols-outlined text-base">table_view</span>
          <span className="text-[#dae2fd]">{toastMessage}</span>
        </div>
      )}

      {/* 1. Header & Controls */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#3f4850]/40 pb-4">
        <div>
          <div className="flex items-center gap-2 font-code text-xs text-[#89929b] mb-1 uppercase tracking-wider">
            <span>WORKSPACE TEKNISI</span>
            <span>&gt;</span>
            <span className="text-[#93ccff] font-semibold">Modul Pemantauan Layanan & SLA</span>
          </div>
          <h2 className="font-headline font-bold text-xl lg:text-2xl text-[#dae2fd] tracking-tight flex items-center gap-2.5">
            Pemantau Kepatuhan SLA & Pencegahan Pelanggaran Real-Time
            <span className="px-2 py-0.5 rounded-full text-xs font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span>
              Live Telemetry
            </span>
          </h2>
          <p className="font-body text-xs text-[#bfc7d2] mt-0.5 max-w-3xl">
            Pemantauan telemetri waktu respon, target resolusi per tingkat prioritas (P1-P4), prediksi risiko breach oleh AI, dan metrik MTTR operasional.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="bg-[#060e20] border border-[#3f4850]/50 rounded-lg p-0.5 flex items-center text-xs font-label">
            <button className="px-3 py-1.5 rounded bg-[#222a3d] text-[#93ccff] font-bold shadow-sm">
              Hari Ini (Shift Pagi)
            </button>
            <button className="px-3 py-1.5 rounded text-[#bfc7d2] hover:text-[#dae2fd]">7 Hari</button>
            <button className="px-3 py-1.5 rounded text-[#bfc7d2] hover:text-[#dae2fd]">Bulan Ini</button>
          </div>

          <button
            onClick={handleExportSLAReportCSV}
            className="bg-[#25a475]/20 hover:bg-[#25a475] text-[#68dba9] hover:text-[#00311f] border border-[#68dba9]/40 font-headline text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Unduh laporan matriks SLA & kepatuhan bulanan dalam format CSV kompatibel Excel"
          >
            <span className="material-symbols-outlined text-base">table_view</span>
            <span>Ekspor Rekap SLA (CSV)</span>
          </button>

          <button
            onClick={() => showToast('Peringatan eskalasi darurat dikirimkan ke IT Operations Lead via bot telegram.')}
            className="bg-[#93000a]/50 hover:bg-[#93000a] text-[#ffdad6] border border-[#ffb4ab]/50 font-headline text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-base text-[#ffb4ab]">warning</span>
            <span>Eskalasi Darurat (Breach Alert)</span>
          </button>
        </div>
      </section>

      {/* 2. Top KPI 5 Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {/* Metric 1 */}
        <div className="bg-[#171f33] border border-[#3f4850]/40 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-[#89929b] text-xs font-label">
            <span className="uppercase font-semibold">Kepatuhan Global</span>
            <span className="material-symbols-outlined text-[#68dba9] text-base">verified</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-3xl font-extrabold text-[#dae2fd]">99.8%</span>
            <span className="font-code text-xs text-[#68dba9] bg-[#25a475]/20 px-1.5 py-0.2 rounded">+0.3%</span>
          </div>
          <div className="w-full bg-[#060e20] h-1.5 rounded-full overflow-hidden">
            <div className="bg-[#68dba9] h-full" style={{ width: '99.8%' }}></div>
          </div>
          <div className="flex justify-between text-[11px] font-code text-[#bfc7d2] pt-1">
            <span>Target: ≥ 99.5%</span>
            <span className="text-[#68dba9]">Memenuhi Target</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-[#171f33] border border-[#ffb4ab]/40 rounded-2xl p-4 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-[#ffb4ab] text-xs font-label">
            <span className="uppercase font-bold">Terancam Breach (&lt;30m)</span>
            <span className="material-symbols-outlined text-base animate-pulse">alarm</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-3xl font-extrabold text-[#ffb4ab]">2</span>
            <span className="text-xs text-[#bfc7d2]">Tiket Kritis</span>
          </div>
          <div className="flex gap-1.5 pt-0.5">
            <span className="px-2 py-0.2 rounded bg-[#93000a]/40 text-[#ffb4ab] font-code text-[10px] border border-[#ffb4ab]/30">
              1 Tiket P1
            </span>
            <span className="px-2 py-0.2 rounded bg-[#222a3d] text-[#93ccff] font-code text-[10px]">
              1 Tiket P2
            </span>
          </div>
          <p className="text-[11px] text-[#ffb4ab] font-code pt-1 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab]"></span>
            Radar AI Aktif
          </p>
        </div>

        {/* Metric 3 */}
        <div className="bg-[#171f33] border border-[#3f4850]/40 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-[#89929b] text-xs font-label">
            <span className="uppercase font-semibold">Rata-rata Respon (MTTA)</span>
            <span className="material-symbols-outlined text-[#93ccff] text-base">bolt</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-headline text-3xl font-extrabold text-[#dae2fd]">4.2</span>
            <span className="text-xs text-[#bfc7d2]">Menit</span>
          </div>
          <p className="text-[11px] text-[#68dba9] font-code flex items-center gap-1 pt-1">
            <span className="material-symbols-outlined text-xs">trending_down</span>
            -2.1m lebih cepat dr target
          </p>
          <div className="text-[11px] font-code text-[#89929b]">Target SLA: &lt; 15.0m</div>
        </div>

        {/* Metric 4 */}
        <div className="bg-[#171f33] border border-[#3f4850]/40 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-[#89929b] text-xs font-label">
            <span className="uppercase font-semibold">MTTR Resolusi</span>
            <span className="material-symbols-outlined text-[#c0c1ff] text-base">schedule</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-headline text-3xl font-extrabold text-[#dae2fd]">26.5</span>
            <span className="text-xs text-[#bfc7d2]">Menit</span>
          </div>
          <p className="text-[11px] text-[#93ccff] font-code pt-1">Dibantu Diagnostik AI</p>
          <div className="text-[11px] font-code text-[#89929b]">Otomasi: 74% Kasus</div>
        </div>

        {/* Metric 5 */}
        <div className="bg-[#171f33] border border-[#3f4850]/40 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-[#89929b] text-xs font-label">
            <span className="uppercase font-semibold">Volume Hari Ini</span>
            <span className="material-symbols-outlined text-[#93ccff] text-base">confirmation_number</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-3xl font-extrabold text-[#dae2fd]">48</span>
            <span className="text-xs text-[#68dba9] font-bold">42 Selesai</span>
          </div>
          <div className="flex justify-between text-[11px] font-code text-[#89929b] pt-1">
            <span>6 Berjalan</span>
            <span className="text-[#68dba9]">0 Breach</span>
          </div>
        </div>
      </section>

      {/* 3. Main Split (Radar Risiko Left + Matrix Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left (5 cols): Peringatan Dini: Radar Risiko SLA */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#ffb4ab]">radar</span>
              <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                Peringatan Dini: Radar Risiko SLA
              </h3>
            </div>
            <span className="font-code text-[10px] text-[#ffb4ab] bg-[#93000a]/30 px-2 py-0.5 rounded border border-[#ffb4ab]/40 animate-pulse">
              Action Required Immediately
            </span>
          </div>

          {/* Kartu P1 Kritis */}
          <div className="bg-[#171f33] border-2 border-[#ffb4ab]/60 rounded-2xl p-5 shadow-xl space-y-3.5 relative overflow-hidden">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 mb-1.5 font-code text-xs">
                  <span className="px-2 py-0.5 rounded bg-[#93000a] text-[#ffdad6] font-bold">P1 KRITIS</span>
                  <span className="font-bold text-[#93ccff]">#INC-2025-0842</span>
                  <span className="px-2 py-0.5 rounded bg-[#222a3d] text-[#bfc7d2]">SAP Finance</span>
                </div>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] leading-snug">
                  Gagal Terhubung ke SAP Finance via GlobalProtect VPN
                </h4>
                <p className="text-[11px] text-[#89929b] mt-0.5">Pelapor: Siti Rahma (Manajer Keuangan)</p>
              </div>

              {/* Countdown Timer */}
              <div className="bg-[#93000a]/50 border border-[#ffb4ab] px-3 py-2 rounded-xl text-right shrink-0">
                <span className="font-code text-[10px] text-[#ffb4ab] block uppercase font-bold">SLA Tersisa</span>
                <span className="font-code text-base font-bold text-[#ffdad6] tracking-wider block font-mono">
                  {formatCountdown(countdownSeconds)}
                </span>
                <span className="text-[10px] text-[#ffb4ab] block">Target: &lt; 1 Jam</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1.5 text-xs">
              <div className="flex justify-between items-center text-[11px] font-code">
                <span className="text-[#93ccff]">Investigasi Aktif / Skrip Teruji</span>
                <span className="text-[#ffb4ab] font-bold bg-[#93000a]/30 px-2 py-0.2 rounded border border-[#ffb4ab]/40">
                  Risiko Breach 85%
                </span>
              </div>
              <p className="font-body text-[#bfc7d2] leading-relaxed">
                <strong className="text-[#93ccff]">Rekomendasi AI:</strong> Prediksi risiko breach 85% jika tidak diselesaikan sebelum 11:00 WIB. Disarankan eksekusi runbook pembaharuan sertifikat SSL PaloAlto sekarang.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-xs font-headline font-bold">
              <button
                onClick={() => alert('Menerapkan fix instan sertifikat SSL ke gateway...')}
                className="py-2 px-2 rounded-xl bg-[#3198dc] hover:bg-[#93ccff] hover:text-[#002c47] text-white transition-all shadow-sm"
              >
                Terapkan Fix
              </button>
              <button
                onClick={() => alert('Membuka detail runbook otomasi #RB-PANOS-0842')}
                className="py-2 px-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd] transition-colors"
              >
                Runbook Otomasi
              </button>
              <button
                onClick={() => alert('Eskalasi darurat dikirimkan ke IT Manager Hendra Gunawan.')}
                className="py-2 px-2 rounded-xl bg-[#93000a]/40 hover:bg-[#93000a] text-[#ffdad6] border border-[#ffb4ab]/40 transition-colors"
              >
                Eskalasi Lead
              </button>
            </div>
          </div>

          {/* Kartu P2 Tinggi */}
          <div className="bg-[#171f33] border border-[#3f4850]/50 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1 font-code text-xs">
                  <span className="px-2 py-0.5 rounded bg-[#3198dc]/20 text-[#93ccff] font-bold">P2 TINGGI</span>
                  <span className="font-bold text-[#dae2fd]">#INC-2025-0840</span>
                  <span className="text-[11px] text-[#89929b]">Exchange Online</span>
                </div>
                <h4 className="font-headline font-semibold text-xs text-[#dae2fd]">
                  Keterlambatan Pengiriman Email Exchange Online
                </h4>
              </div>

              <div className="bg-[#222a3d] px-2.5 py-1.5 rounded-lg text-right font-code text-xs shrink-0">
                <span className="text-[#93ccff] font-bold">00:34:20</span>
                <span className="text-[10px] text-[#89929b] block">Target: &lt; 4 Jam</span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#3f4850]/30 flex justify-between items-center text-xs">
              <span className="text-[#bfc7d2]">Tim Cloud sedang merestart transport connector</span>
              <button onClick={() => alert('Update diminta.')} className="text-[#93ccff] hover:underline font-semibold font-code text-[11px]">
                Minta Update
              </button>
            </div>
          </div>
        </div>

        {/* Right (7 cols): Matriks SLA & Distribusi Departemen */}
        <div className="lg:col-span-7 space-y-5">
          {/* Matriks Target SLA */}
          <div className="bg-[#171f33] border border-[#3f4850]/50 rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#3f4850]/30">
              <div>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Matriks Target SLA & Realisasi Operasional
                </h3>
                <p className="font-body text-xs text-[#89929b]">Evaluasi ambang batas waktu respon awal dan resolusi berdasarkan tingkatan prioritas ITIL.</p>
              </div>
              <span className="font-code text-[10px] text-[#89929b] bg-[#222a3d] px-2 py-0.5 rounded">
                Siklus 24 Jam
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-body text-xs">
                <thead>
                  <tr className="border-b border-[#3f4850]/40 text-[#89929b] font-code text-[11px] uppercase">
                    <th className="py-2 px-3">Tingkat Prioritas</th>
                    <th className="py-2 px-3">Target Respon</th>
                    <th className="py-2 px-3">Realisasi MTTA</th>
                    <th className="py-2 px-3">Target Resolusi</th>
                    <th className="py-2 px-3">Realisasi MTTR</th>
                    <th className="py-2 px-3 text-right">Kepatuhan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#3f4850]/30 font-code text-xs">
                  <tr className="hover:bg-[#222a3d]/40">
                    <td className="py-2.5 px-3 font-semibold text-[#dae2fd] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#ffb4ab]"></span>
                      P1 Kritis
                    </td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 5 Menit</td>
                    <td className="py-2.5 px-3 text-[#68dba9] font-bold">3.1 m</td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 1 Jam</td>
                    <td className="py-2.5 px-3 text-[#68dba9] font-bold">42 m</td>
                    <td className="py-2.5 px-3 text-right text-[#68dba9] font-bold">100.0%</td>
                  </tr>
                  <tr className="hover:bg-[#222a3d]/40">
                    <td className="py-2.5 px-3 font-semibold text-[#dae2fd] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#93ccff]"></span>
                      P2 Tinggi
                    </td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 15 Menit</td>
                    <td className="py-2.5 px-3 text-[#68dba9] font-bold">8.4 m</td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 4 Jam</td>
                    <td className="py-2.5 px-3 text-[#dae2fd]">2.1 jam</td>
                    <td className="py-2.5 px-3 text-right text-[#68dba9] font-bold">99.4%</td>
                  </tr>
                  <tr className="hover:bg-[#222a3d]/40">
                    <td className="py-2.5 px-3 font-semibold text-[#dae2fd] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#c0c1ff]"></span>
                      P3 Sedang
                    </td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 30 Menit</td>
                    <td className="py-2.5 px-3 text-[#68dba9] font-bold">14.0 m</td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 8 Jam</td>
                    <td className="py-2.5 px-3 text-[#dae2fd]">3.5 jam</td>
                    <td className="py-2.5 px-3 text-right text-[#68dba9] font-bold">99.8%</td>
                  </tr>
                  <tr className="hover:bg-[#222a3d]/40">
                    <td className="py-2.5 px-3 font-semibold text-[#dae2fd] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#89929b]"></span>
                      P4 Rendah
                    </td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 2 Jam</td>
                    <td className="py-2.5 px-3 text-[#68dba9] font-bold">28.0 m</td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 24 Jam</td>
                    <td className="py-2.5 px-3 text-[#dae2fd]">11.0 jam</td>
                    <td className="py-2.5 px-3 text-right text-[#68dba9] font-bold">100.0%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Distribusi Kepatuhan SLA per Unit Bisnis */}
          <div className="bg-[#171f33] border border-[#3f4850]/50 rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#3f4850]/30">
              <h3 className="font-headline font-bold text-xs text-[#dae2fd]">
                Distribusi Kepatuhan SLA per Unit Bisnis & Departemen
              </h3>
              <span className="font-code text-[10px] text-[#89929b]">Threshold: 98.0%</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between font-headline font-semibold text-[#dae2fd]">
                  <span>Divisi Finance & Tax</span>
                  <span className="text-[#68dba9] font-code font-bold">99.2%</span>
                </div>
                <div className="w-full bg-[#222a3d] h-2 rounded-full overflow-hidden">
                  <div className="bg-[#3198dc] h-full rounded-full" style={{ width: '99.2%' }}></div>
                </div>
                <span className="text-[10px] font-code text-[#89929b] block">14 Tiket Selesai • 1 Aktif</span>
              </div>

              <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between font-headline font-semibold text-[#dae2fd]">
                  <span>Human Capital & GA</span>
                  <span className="text-[#68dba9] font-code font-bold">100.0%</span>
                </div>
                <div className="w-full bg-[#222a3d] h-2 rounded-full overflow-hidden">
                  <div className="bg-[#68dba9] h-full rounded-full" style={{ width: '100%' }}></div>
                </div>
                <span className="text-[10px] font-code text-[#89929b] block">9 Tiket Selesai • 0 Menunggu</span>
              </div>

              <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between font-headline font-semibold text-[#dae2fd]">
                  <span>Operasional & Logistik</span>
                  <span className="text-[#68dba9] font-code font-bold">99.9%</span>
                </div>
                <div className="w-full bg-[#222a3d] h-2 rounded-full overflow-hidden">
                  <div className="bg-[#68dba9] h-full rounded-full" style={{ width: '99.9%' }}></div>
                </div>
                <span className="text-[10px] font-code text-[#89929b] block">18 Tiket Selesai • 3 Berjalan</span>
              </div>

              <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between font-headline font-semibold text-[#dae2fd]">
                  <span>Sales & Commercial Ops</span>
                  <span className="text-[#68dba9] font-code font-bold">100.0%</span>
                </div>
                <div className="w-full bg-[#222a3d] h-2 rounded-full overflow-hidden">
                  <div className="bg-[#68dba9] h-full rounded-full" style={{ width: '100%' }}></div>
                </div>
                <span className="text-[10px] font-code text-[#89929b] block">7 Tiket Selesai • 2 Berjalan</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Bottom Section: Tren Kecepatan Resolusi & Audit Logger Pencegahan AI */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tren Kecepatan Resolusi 24 Jam (7 cols) */}
        <div className="lg:col-span-7 bg-[#171f33] border border-[#3f4850]/50 rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between pb-2 border-b border-[#3f4850]/30">
            <div>
              <h4 className="font-headline font-bold text-xs text-[#dae2fd]">
                Tren Kecepatan Resolusi Tiket 24 Jam (Menit)
              </h4>
              <p className="font-body text-[11px] text-[#89929b]">Visualisasi beban triage dan durasi rata-rata penanganan per interval waktu.</p>
            </div>
            <span className="font-code text-[10px] text-[#93ccff] bg-[#222a3d] px-2 py-0.5 rounded border border-[#3f4850]/40">
              Peak: 09:00 - 14:00 WIB
            </span>
          </div>

          {/* Bar Chart Bars */}
          <div className="h-32 flex items-end justify-between gap-2 pt-4 px-2 border-b border-[#3f4850]/30">
            {[
              { time: '06:00', val: 12, h: '25%' },
              { time: '08:00', val: 18, h: '42%' },
              { time: '10:00', val: 38, h: '75%', peak: true },
              { time: '12:00', val: 44, h: '88%', peak: true },
              { time: '14:00', val: 30, h: '60%' },
              { time: '16:00', val: 22, h: '48%' },
              { time: '18:00', val: 14, h: '30%' },
              { time: '20:00', val: 9, h: '20%' },
            ].map((bar) => (
              <div key={bar.time} className="flex-1 flex flex-col items-center gap-1 group">
                <span className="text-[10px] font-code text-[#89929b] opacity-0 group-hover:opacity-100 transition-opacity">
                  {bar.val}m
                </span>
                <div
                  className={`w-full rounded-t transition-all ${
                    bar.peak ? 'bg-[#93ccff]' : 'bg-[#222a3d] group-hover:bg-[#3198dc]'
                  }`}
                  style={{ height: bar.h }}
                ></div>
                <span className="text-[10px] font-code text-[#89929b]">{bar.time}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center text-xs font-code text-[#89929b] pt-1">
            <span>Rata-rata Waktu Resolusi (MTTR) Harian: 26.5 Menit</span>
            <span className="text-[#68dba9]">Batas Toleransi SLA: 60 Menit</span>
          </div>
        </div>

        {/* Audit Logger Pencegahan AI (5 cols) */}
        <div className="lg:col-span-5 bg-[#171f33] border border-[#3f4850]/50 rounded-2xl p-5 space-y-3.5 shadow-sm">
          <div className="flex items-center justify-between pb-2 border-b border-[#3f4850]/30">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#68dba9] text-base">verified_user</span>
              <h4 className="font-headline font-bold text-xs text-[#dae2fd]">Audit Logger Pencegahan AI</h4>
            </div>
            <span className="px-2 py-0.5 rounded bg-[#25a475]/20 text-[#68dba9] font-code text-[10px] font-bold">
              3 Breach Dicegah
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1">
              <div className="font-headline font-semibold text-[#dae2fd] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#68dba9]">check_circle</span>
                Runbook Auto-Restart Service DB PostgreSQL (Finance)
              </div>
              <p className="text-[11px] text-[#89929b]">Mencegah breach SLA P1 dengan durasi eksekusi hanya 42 detik.</p>
              <span className="font-code text-[10px] text-[#89929b] block">Hari Ini • 08:14 WIB • Trigger Anomali</span>
            </div>

            <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1">
              <div className="font-headline font-semibold text-[#dae2fd] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#93ccff]">sync_alt</span>
                Re-routing Otomatis Tiket Payroll ke On-Duty Lead
              </div>
              <p className="text-[11px] text-[#89929b]">Tiket dialihkan dalam 4 menit saat teknisi primer offline.</p>
              <span className="font-code text-[10px] text-[#89929b] block">Kemarin • 17:30 WIB • Status Diselesaikan</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
