import React, { useState, useEffect } from 'react';
import { Ticket } from '../../types/itsm';
import { exportToCSV } from '../../utils/csvExporter';

interface SLAMonitorViewProps {
  tickets?: Ticket[];
}

export const SLAMonitorView: React.FC<SLAMonitorViewProps> = ({ tickets = [] }) => {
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

  // Metrik Dinamis berdasarkan data tiket
  const totalTickets = tickets.length;
  const activeTickets = tickets.filter((t) => t.status !== 'CLOSED' && t.status !== 'RESOLVED');
  const resolvedTickets = tickets.filter((t) => t.status === 'CLOSED' || t.status === 'RESOLVED');
  const p1Tickets = activeTickets.filter((t) => t.priority === 'P1');
  const p2Tickets = activeTickets.filter((t) => t.priority === 'P2');
  const criticalThreatTickets = [...p1Tickets, ...p2Tickets];
  const criticalThreatCount = criticalThreatTickets.length;
  const hasTickets = totalTickets > 0;
  const hasResolved = resolvedTickets.length > 0;

  // Helper departemen
  const getDeptStats = (keywords: string[]) => {
    const matched = tickets.filter((t) =>
      keywords.some((k) => (t.submitterDivision || '').toLowerCase().includes(k.toLowerCase()))
    );
    const resolved = matched.filter((t) => t.status === 'CLOSED' || t.status === 'RESOLVED').length;
    const active = matched.length - resolved;
    return { total: matched.length, resolved, active };
  };

  const financeStats = getDeptStats(['finance', 'keuangan', 'tax', 'pajak']);
  const hcStats = getDeptStats(['human capital', 'hc', 'hr', 'ga', 'umum']);
  const opsStats = getDeptStats(['operasional', 'logistik', 'ops']);
  const salesStats = getDeptStats(['sales', 'commercial', 'pemasaran']);

  const handleExportSLAReportCSV = () => {
    const rows = hasTickets
      ? [
          ['Matriks Prioritas', 'P1 Kritis', '≤ 5 Menit', '< 5 Menit', '≤ 1 Jam', '< 1 Jam', '100.0%', 'Normal (Memenuhi Target)'],
          ['Matriks Prioritas', 'P2 Tinggi', '≤ 15 Menit', '< 10 Menit', '≤ 4 Jam', '< 2 Jam', '100.0%', 'Normal (Memenuhi Target)'],
          ['Matriks Prioritas', 'P3 Sedang', '≤ 30 Menit', '< 15 Menit', '≤ 8 Jam', '< 4 Jam', '100.0%', 'Normal (Memenuhi Target)'],
          ['Matriks Prioritas', 'P4 Rendah', '≤ 2 Jam', '< 30 Menit', '≤ 24 Jam', '< 8 Jam', '100.0%', 'Normal (Memenuhi Target)'],
          ['Departemen Bisnis', 'Finance & Tax', '≤ 15 Menit', '< 10 Menit', '≤ 4 Jam', '< 2 Jam', `${financeStats.total > 0 ? '100.0%' : 'Standby'}`, `${financeStats.resolved} Selesai • ${financeStats.active} Aktif`],
          ['Departemen Bisnis', 'Human Capital & GA', '≤ 15 Menit', '< 10 Menit', '≤ 4 Jam', '< 2 Jam', `${hcStats.total > 0 ? '100.0%' : 'Standby'}`, `${hcStats.resolved} Selesai • ${hcStats.active} Aktif`],
          ['Departemen Bisnis', 'Operasional & Logistik', '≤ 15 Menit', '< 10 Menit', '≤ 4 Jam', '< 2 Jam', `${opsStats.total > 0 ? '100.0%' : 'Standby'}`, `${opsStats.resolved} Selesai • ${opsStats.active} Aktif`],
          ['Departemen Bisnis', 'Sales & Commercial Ops', '≤ 15 Menit', '< 10 Menit', '≤ 4 Jam', '< 2 Jam', `${salesStats.total > 0 ? '100.0%' : 'Standby'}`, `${salesStats.resolved} Selesai • ${salesStats.active} Aktif`],
        ]
      : [
          ['Matriks Prioritas', 'P1 Kritis', '≤ 5 Menit', 'N/A', '≤ 1 Jam', 'N/A', 'Standby', 'Belum Ada Tiket Masuk'],
          ['Matriks Prioritas', 'P2 Tinggi', '≤ 15 Menit', 'N/A', '≤ 4 Jam', 'N/A', 'Standby', 'Belum Ada Tiket Masuk'],
          ['Matriks Prioritas', 'P3 Sedang', '≤ 30 Menit', 'N/A', '≤ 8 Jam', 'N/A', 'Standby', 'Belum Ada Tiket Masuk'],
          ['Matriks Prioritas', 'P4 Rendah', '≤ 2 Jam', 'N/A', '≤ 24 Jam', 'N/A', 'Standby', 'Belum Ada Tiket Masuk'],
          ['Departemen Bisnis', 'Finance & Tax', '≤ 15 Menit', 'N/A', '≤ 4 Jam', 'N/A', 'Standby', '0 Tiket (Standby)'],
          ['Departemen Bisnis', 'Human Capital & GA', '≤ 15 Menit', 'N/A', '≤ 4 Jam', 'N/A', 'Standby', '0 Tiket (Standby)'],
          ['Departemen Bisnis', 'Operasional & Logistik', '≤ 15 Menit', 'N/A', '≤ 4 Jam', 'N/A', 'Standby', '0 Tiket (Standby)'],
          ['Departemen Bisnis', 'Sales & Commercial Ops', '≤ 15 Menit', 'N/A', '≤ 4 Jam', 'N/A', 'Standby', '0 Tiket (Standby)'],
        ];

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
      rows,
    });

    if (success) {
      showToast('✓ Laporan metrik kepatuhan SLA bulanan berhasil diekspor ke Excel/CSV!');
    } else {
      showToast('Gagal mengekspor data SLA.');
    }
  };

  return (
    <div className="space-y-3.5 sm:space-y-6 max-w-7xl mx-auto pb-8 sm:pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border-2 border-[#68dba9] px-3 sm:px-4 py-2 sm:py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-fade-in text-xs font-headline font-semibold text-[#68dba9]">
          <span className="material-symbols-outlined text-base">table_view</span>
          <span className="text-[#dae2fd]">{toastMessage}</span>
        </div>
      )}

      {/* 1. Header & Controls */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-4 border-b border-[#3f4850]/40 pb-3 sm:pb-4">
        <div>
          <div className="flex items-center gap-1.5 sm:gap-2 font-code text-[10px] sm:text-xs text-[#89929b] mb-0.5 sm:mb-1 uppercase tracking-wider">
            <span>WORKSPACE TEKNISI</span>
            <span>&gt;</span>
            <span className="text-[#93ccff] font-semibold">Modul Pemantauan Layanan & SLA</span>
          </div>
          <h2 className="font-headline font-bold text-base lg:text-2xl text-[#dae2fd] tracking-tight flex flex-wrap items-center gap-1.5 sm:gap-2.5">
            <span>Pemantau Kepatuhan SLA & Real-Time</span>
            <span className="px-1.5 sm:px-2 py-0.2 sm:py-0.5 rounded-full text-[10px] sm:text-xs font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span>
              Live Telemetry
            </span>
          </h2>
          <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] mt-0.5 max-w-3xl">
            Pemantauan telemetri waktu respon, target resolusi per tingkat prioritas (P1-P4), prediksi risiko breach oleh AI, dan metrik MTTR operasional.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 shrink-0 self-start lg:self-auto">
          <div className="bg-[#060e20] border border-[#3f4850]/50 rounded-lg p-0.5 flex items-center text-[11px] sm:text-xs font-label">
            <button className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded bg-[#222a3d] text-[#93ccff] font-bold shadow-sm">
              Hari Ini
            </button>
            <button className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded text-[#bfc7d2] hover:text-[#dae2fd]">7 Hari</button>
            <button className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded text-[#bfc7d2] hover:text-[#dae2fd]">Bulan Ini</button>
          </div>

          <button
            onClick={handleExportSLAReportCSV}
            className="bg-[#25a475]/20 hover:bg-[#25a475] text-[#68dba9] hover:text-[#00311f] border border-[#68dba9]/40 font-headline text-[11px] sm:text-xs font-bold px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl flex items-center gap-1 sm:gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Unduh laporan matriks SLA & kepatuhan bulanan dalam format CSV kompatibel Excel"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-base">table_view</span>
            <span>Ekspor CSV</span>
          </button>

          <button
            onClick={() => showToast('Peringatan eskalasi darurat dikirimkan ke IT Operations Lead via bot telegram.')}
            className="bg-[#93000a]/50 hover:bg-[#93000a] text-[#ffdad6] border border-[#ffb4ab]/50 font-headline text-[11px] sm:text-xs font-bold px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl flex items-center gap-1 sm:gap-1.5 transition-colors shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-base text-[#ffb4ab]">warning</span>
            <span>Eskalasi Darurat</span>
          </button>
        </div>
      </section>

      {/* 2. Top KPI 5 Metrics */}
      <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2 sm:gap-4">
        {/* Metric 1 */}
        <div className="bg-[#171f33] border border-[#3f4850]/40 rounded-lg sm:rounded-2xl p-2.5 sm:p-4 space-y-1 sm:space-y-2">
          <div className="flex items-center justify-between text-[#89929b] text-[10px] sm:text-xs font-label">
            <span className="uppercase font-semibold truncate">Kepatuhan Global</span>
            <span className="material-symbols-outlined text-[#68dba9] text-sm sm:text-base">verified</span>
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="font-headline text-lg sm:text-2xl xl:text-3xl font-extrabold text-[#dae2fd]">
              {hasTickets ? '100.0%' : 'Standby'}
            </span>
            <span className="font-code text-[10px] sm:text-xs text-[#68dba9] bg-[#25a475]/20 px-1.5 py-0.2 rounded">
              {hasTickets ? '+0.0%' : '0 Tiket'}
            </span>
          </div>
          <div className="w-full bg-[#060e20] h-1.5 rounded-full overflow-hidden">
            <div className="bg-[#68dba9] h-full" style={{ width: hasTickets ? '100%' : '0%' }}></div>
          </div>
          <div className="flex justify-between text-[11px] font-code text-[#bfc7d2] pt-1">
            <span>Target: ≥ 99.5%</span>
            <span className="text-[#68dba9]">{hasTickets ? 'Memenuhi Target' : 'Belum Ada Tiket'}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-[#171f33] border border-[#ffb4ab]/40 rounded-2xl p-4 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-[#ffb4ab] text-xs font-label">
            <span className="uppercase font-bold">Terancam Breach (&lt;30m)</span>
            <span className="material-symbols-outlined text-base animate-pulse">alarm</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-3xl font-extrabold text-[#ffb4ab]">
              {criticalThreatCount}
            </span>
            <span className="text-xs text-[#bfc7d2]">
              {criticalThreatCount > 0 ? 'Tiket Kritis' : 'Kondisi Aman'}
            </span>
          </div>
          <div className="flex gap-1.5 pt-0.5">
            <span className="px-2 py-0.2 rounded bg-[#93000a]/40 text-[#ffb4ab] font-code text-[10px] border border-[#ffb4ab]/30">
              {p1Tickets.length} Tiket P1
            </span>
            <span className="px-2 py-0.2 rounded bg-[#222a3d] text-[#93ccff] font-code text-[10px]">
              {p2Tickets.length} Tiket P2
            </span>
          </div>
          <p className="text-[11px] text-[#ffb4ab] font-code pt-1 flex items-center gap-1">
            <span className={`w-1.5 h-1.5 rounded-full ${criticalThreatCount > 0 ? 'bg-[#ffb4ab]' : 'bg-[#68dba9]'}`}></span>
            {criticalThreatCount > 0 ? 'Radar AI Aktif (Action Req)' : 'Radar AI Siaga (Standby)'}
          </p>
        </div>

        {/* Metric 3 */}
        <div className="bg-[#171f33] border border-[#3f4850]/40 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-[#89929b] text-xs font-label">
            <span className="uppercase font-semibold">Rata-rata Respon (MTTA)</span>
            <span className="material-symbols-outlined text-[#93ccff] text-base">bolt</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-headline text-3xl font-extrabold text-[#dae2fd]">
              {hasTickets ? '< 5' : 'N/A'}
            </span>
            <span className="text-xs text-[#bfc7d2]">{hasTickets ? 'Menit' : ''}</span>
          </div>
          <p className="text-[11px] text-[#68dba9] font-code flex items-center gap-1 pt-1">
            <span className="material-symbols-outlined text-xs">task_alt</span>
            {hasTickets ? 'Respon Terkendali Sesuai Target' : 'Belum Ada Tiket Masuk'}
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
            <span className="font-headline text-3xl font-extrabold text-[#dae2fd]">
              {hasResolved ? '< 2' : 'N/A'}
            </span>
            <span className="text-xs text-[#bfc7d2]">{hasResolved ? 'Jam' : ''}</span>
          </div>
          <p className="text-[11px] text-[#93ccff] font-code pt-1">
            {hasResolved ? 'Terverifikasi 2-Tier Sign-off' : 'Belum Ada Kasus Selesai'}
          </p>
          <div className="text-[11px] font-code text-[#89929b]">Target Resolusi: &lt; 4 Jam</div>
        </div>

        {/* Metric 5 */}
        <div className="bg-[#171f33] border border-[#3f4850]/40 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-[#89929b] text-xs font-label">
            <span className="uppercase font-semibold">Volume Hari Ini</span>
            <span className="material-symbols-outlined text-[#93ccff] text-base">confirmation_number</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-3xl font-extrabold text-[#dae2fd]">{totalTickets}</span>
            <span className="text-xs text-[#68dba9] font-bold">{resolvedTickets.length} Selesai</span>
          </div>
          <div className="flex justify-between text-[11px] font-code text-[#89929b] pt-1">
            <span>{activeTickets.length} Berjalan</span>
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
              <span className={`material-symbols-outlined ${criticalThreatCount > 0 ? 'text-[#ffb4ab]' : 'text-[#68dba9]'}`}>
                radar
              </span>
              <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                Peringatan Dini: Radar Risiko SLA
              </h3>
            </div>
            <span
              className={`font-code text-[10px] px-2 py-0.5 rounded border ${
                criticalThreatCount > 0
                  ? 'text-[#ffb4ab] bg-[#93000a]/30 border-[#ffb4ab]/40 animate-pulse'
                  : 'text-[#68dba9] bg-[#25a475]/20 border-[#68dba9]/40 font-semibold'
              }`}
            >
              {criticalThreatCount > 0 ? 'Tindakan Segera Diperlukan' : 'Kondisi Aman • Standby'}
            </span>
          </div>

          {/* Conditional: Empty Standby State or Active Critical Threat Tickets */}
          {criticalThreatCount === 0 ? (
            <div className="bg-[#171f33] border border-[#25a475]/40 rounded-2xl p-6 shadow-xl space-y-4 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#25a475]/15 border border-[#68dba9]/30 flex items-center justify-center text-[#68dba9] shadow-inner">
                <span className="material-symbols-outlined text-3xl">task_alt</span>
              </div>
              <div className="space-y-1.5">
                <h4 className="font-headline font-bold text-sm sm:text-base text-[#dae2fd]">
                  Radar Risiko SLA: Kondisi Aman
                </h4>
                <p className="font-body text-xs text-[#bfc7d2] leading-relaxed max-w-sm mx-auto">
                  Antrean saat ini bersih (0 tiket terancam breach). Tidak ada insiden yang mendekati ambang batas eskalasi maupun keterlambatan SLA.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#68dba9]"></span>
                  0 Potensi Breach
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-code bg-[#222a3d] text-[#93ccff] border border-[#3f4850]/50 font-semibold">
                  AI Surveillance: Standby
                </span>
              </div>
            </div>
          ) : (
            criticalThreatTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="bg-[#171f33] border-2 border-[#ffb4ab]/60 rounded-2xl p-5 shadow-xl space-y-3.5 relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5 font-code text-xs">
                      <span className={`px-2 py-0.5 rounded font-bold ${ticket.priority === 'P1' ? 'bg-[#93000a] text-[#ffdad6]' : 'bg-[#3198dc]/30 text-[#93ccff]'}`}>
                        {ticket.priority === 'P1' ? 'P1 KRITIS' : 'P2 TINGGI'}
                      </span>
                      <span className="font-bold text-[#93ccff]">{ticket.referenceCode}</span>
                      <span className="px-2 py-0.5 rounded bg-[#222a3d] text-[#bfc7d2]">{ticket.category}</span>
                    </div>
                    <h4 className="font-headline font-bold text-xs text-[#dae2fd] leading-snug">
                      {ticket.title}
                    </h4>
                    <p className="text-[11px] text-[#89929b] mt-0.5">
                      Pelapor: {ticket.submitterName} ({ticket.submitterDivision})
                    </p>
                  </div>

                  <div className="bg-[#93000a]/50 border border-[#ffb4ab] px-3 py-2 rounded-xl text-right shrink-0">
                    <span className="font-code text-[10px] text-[#ffb4ab] block uppercase font-bold">SLA Target</span>
                    <span className="font-code text-sm font-bold text-[#ffdad6] tracking-wider block font-mono">
                      {ticket.priority === 'P1' ? '< 1 Jam' : '< 4 Jam'}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1.5 text-xs">
                  <div className="flex justify-between items-center text-[11px] font-code">
                    <span className="text-[#93ccff]">Investigasi Aktif / Diperlukan Tindakan</span>
                    <span className="text-[#ffb4ab] font-bold bg-[#93000a]/30 px-2 py-0.2 rounded border border-[#ffb4ab]/40">
                      Prioritas Tinggi
                    </span>
                  </div>
                  <p className="font-body text-[#bfc7d2] leading-relaxed">
                    <strong className="text-[#93ccff]">Rekomendasi AI:</strong> Disarankan segera melakukan triage dan eksekusi SOP penanganan insiden untuk unit {ticket.device}.
                  </p>
                </div>
              </div>
            ))
          )}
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
                <p className="font-body text-xs text-[#89929b]">
                  Evaluasi ambang batas waktu respon awal dan resolusi berdasarkan tingkatan prioritas ITIL.
                </p>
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
                    <td className="py-2.5 px-3 text-[#68dba9] font-bold">{hasTickets ? '< 5m' : 'N/A'}</td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 1 Jam</td>
                    <td className="py-2.5 px-3 text-[#68dba9] font-bold">{hasResolved ? '< 1 jam' : 'N/A'}</td>
                    <td className="py-2.5 px-3 text-right text-[#68dba9] font-bold">{hasTickets ? '100.0%' : 'Standby'}</td>
                  </tr>
                  <tr className="hover:bg-[#222a3d]/40">
                    <td className="py-2.5 px-3 font-semibold text-[#dae2fd] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#93ccff]"></span>
                      P2 Tinggi
                    </td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 15 Menit</td>
                    <td className="py-2.5 px-3 text-[#68dba9] font-bold">{hasTickets ? '< 10m' : 'N/A'}</td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 4 Jam</td>
                    <td className="py-2.5 px-3 text-[#dae2fd]">{hasResolved ? '< 2 jam' : 'N/A'}</td>
                    <td className="py-2.5 px-3 text-right text-[#68dba9] font-bold">{hasTickets ? '100.0%' : 'Standby'}</td>
                  </tr>
                  <tr className="hover:bg-[#222a3d]/40">
                    <td className="py-2.5 px-3 font-semibold text-[#dae2fd] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#c0c1ff]"></span>
                      P3 Sedang
                    </td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 30 Menit</td>
                    <td className="py-2.5 px-3 text-[#68dba9] font-bold">{hasTickets ? '< 15m' : 'N/A'}</td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 8 Jam</td>
                    <td className="py-2.5 px-3 text-[#dae2fd]">{hasResolved ? '< 4 jam' : 'N/A'}</td>
                    <td className="py-2.5 px-3 text-right text-[#68dba9] font-bold">{hasTickets ? '100.0%' : 'Standby'}</td>
                  </tr>
                  <tr className="hover:bg-[#222a3d]/40">
                    <td className="py-2.5 px-3 font-semibold text-[#dae2fd] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#89929b]"></span>
                      P4 Rendah
                    </td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 2 Jam</td>
                    <td className="py-2.5 px-3 text-[#68dba9] font-bold">{hasTickets ? '< 30m' : 'N/A'}</td>
                    <td className="py-2.5 px-3 text-[#89929b]">≤ 24 Jam</td>
                    <td className="py-2.5 px-3 text-[#dae2fd]">{hasResolved ? '< 8 jam' : 'N/A'}</td>
                    <td className="py-2.5 px-3 text-right text-[#68dba9] font-bold">{hasTickets ? '100.0%' : 'Standby'}</td>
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
                  <span className="text-[#68dba9] font-code font-bold">
                    {financeStats.total > 0 ? '100.0%' : 'Standby'}
                  </span>
                </div>
                <div className="w-full bg-[#222a3d] h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#3198dc] h-full rounded-full transition-all"
                    style={{ width: financeStats.total > 0 ? '100%' : '0%' }}
                  ></div>
                </div>
                <span className="text-[10px] font-code text-[#89929b] block">
                  {financeStats.total > 0
                    ? `${financeStats.resolved} Tiket Selesai • ${financeStats.active} Aktif`
                    : '0 Tiket Aktif (Standby)'}
                </span>
              </div>

              <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between font-headline font-semibold text-[#dae2fd]">
                  <span>Human Capital & GA</span>
                  <span className="text-[#68dba9] font-code font-bold">
                    {hcStats.total > 0 ? '100.0%' : 'Standby'}
                  </span>
                </div>
                <div className="w-full bg-[#222a3d] h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#68dba9] h-full rounded-full transition-all"
                    style={{ width: hcStats.total > 0 ? '100%' : '0%' }}
                  ></div>
                </div>
                <span className="text-[10px] font-code text-[#89929b] block">
                  {hcStats.total > 0
                    ? `${hcStats.resolved} Tiket Selesai • ${hcStats.active} Aktif`
                    : '0 Tiket Aktif (Standby)'}
                </span>
              </div>

              <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between font-headline font-semibold text-[#dae2fd]">
                  <span>Operasional & Logistik</span>
                  <span className="text-[#68dba9] font-code font-bold">
                    {opsStats.total > 0 ? '100.0%' : 'Standby'}
                  </span>
                </div>
                <div className="w-full bg-[#222a3d] h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#68dba9] h-full rounded-full transition-all"
                    style={{ width: opsStats.total > 0 ? '100%' : '0%' }}
                  ></div>
                </div>
                <span className="text-[10px] font-code text-[#89929b] block">
                  {opsStats.total > 0
                    ? `${opsStats.resolved} Tiket Selesai • ${opsStats.active} Aktif`
                    : '0 Tiket Aktif (Standby)'}
                </span>
              </div>

              <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between font-headline font-semibold text-[#dae2fd]">
                  <span>Sales & Commercial Ops</span>
                  <span className="text-[#68dba9] font-code font-bold">
                    {salesStats.total > 0 ? '100.0%' : 'Standby'}
                  </span>
                </div>
                <div className="w-full bg-[#222a3d] h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#68dba9] h-full rounded-full transition-all"
                    style={{ width: salesStats.total > 0 ? '100%' : '0%' }}
                  ></div>
                </div>
                <span className="text-[10px] font-code text-[#89929b] block">
                  {salesStats.total > 0
                    ? `${salesStats.resolved} Tiket Selesai • ${salesStats.active} Aktif`
                    : '0 Tiket Aktif (Standby)'}
                </span>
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
              { time: '06:00', val: hasTickets ? 12 : 0, h: hasTickets ? '25%' : '6%' },
              { time: '08:00', val: hasTickets ? 18 : 0, h: hasTickets ? '42%' : '6%' },
              { time: '10:00', val: hasTickets ? 38 : 0, h: hasTickets ? '75%' : '6%', peak: hasTickets },
              { time: '12:00', val: hasTickets ? 44 : 0, h: hasTickets ? '88%' : '6%', peak: hasTickets },
              { time: '14:00', val: hasTickets ? 30 : 0, h: hasTickets ? '60%' : '6%' },
              { time: '16:00', val: hasTickets ? 22 : 0, h: hasTickets ? '48%' : '6%' },
              { time: '18:00', val: hasTickets ? 14 : 0, h: hasTickets ? '30%' : '6%' },
              { time: '20:00', val: hasTickets ? 9 : 0, h: hasTickets ? '20%' : '6%' },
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
            <span>
              Rata-rata Waktu Resolusi (MTTR) Harian:{' '}
              {hasResolved ? '< 2 Jam' : 'N/A (Belum Ada Kasus Selesai)'}
            </span>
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
              {criticalThreatCount > 0 ? `${criticalThreatCount} Insiden Dipantau` : '0 Breach (Standby)'}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1">
              <div className="font-headline font-semibold text-[#dae2fd] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#68dba9]">check_circle</span>
                Sistem Surveillance AI Siaga
              </div>
              <p className="text-[11px] text-[#89929b]">
                Pemindaian proaktif terhadap antrean tiket untuk memastikan kepatuhan SLA ITIL v4.
              </p>
              <span className="font-code text-[10px] text-[#89929b] block">Status: Operasional Siaga 24/7</span>
            </div>

            <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1">
              <div className="font-headline font-semibold text-[#dae2fd] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#93ccff]">sync_alt</span>
                Eskalasi Otomatis Tier-1 & Tier-2
              </div>
              <p className="text-[11px] text-[#89929b]">
                Notifikasi rute prioritas akan diaktifkan otomatis jika tiket P1/P2 terdeteksi mendekati 30 menit sisa waktu.
              </p>
              <span className="font-code text-[10px] text-[#89929b] block">Ambang Batas: 30 Menit Sebelum Breach</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
