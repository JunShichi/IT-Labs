import React, { useState } from 'react';
import { RUNBOOKS } from '../../data/mockData';

export const AutomationScriptsView: React.FC = () => {
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedRunbookId, setSelectedRunbookId] = useState(RUNBOOKS[0]?.id || '');
  const [isRunning, setIsRunning] = useState(false);
  const [hasExecuted, setHasExecuted] = useState(false);
  const [isRollbackDone, setIsRollbackDone] = useState(false);

  const selectedRunbook = RUNBOOKS.find((r) => r.id === selectedRunbookId) || RUNBOOKS[0];

  const handleExecute = (id: string) => {
    setSelectedRunbookId(id);
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
      setHasExecuted(true);
      alert('Eksekusi runbook selesai! Snapshot konfigurasi tersimpan dan exit code 0.');
    }, 1400);
  };

  const handleRollback = () => {
    setIsRollbackDone(true);
    alert('Rollback Instan Berhasil: Konfigurasi dikembalikan ke snapshot awal dalam 1.2 detik.');
  };

  return (
    <div className="space-y-3.5 sm:space-y-6 max-w-7xl mx-auto pb-8 sm:pb-12">
      {/* 1. Header Modul & Banner Eksekusi Otomasi */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-4 pb-2.5 sm:pb-3 border-b border-[#3f4850]/40">
        <div>
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            <span className="px-1.5 sm:px-2 py-0.2 sm:py-0.5 rounded bg-[#3198dc]/20 border border-[#93ccff]/30 font-code text-[10px] sm:text-[11px] text-[#93ccff] font-semibold uppercase">
              WORKSPACE TEKNISI
            </span>
            <span className="text-[#89929b]">•</span>
            <span className="font-label text-[10px] sm:text-xs text-[#89929b]">Modul L1/L2 Remediation</span>
          </div>
          <h2 className="font-headline font-bold text-base sm:text-2xl text-[#dae2fd] tracking-tight mt-1">
            Katalog Skrip Otomasi & Remediasi Cepat (Runbooks)
          </h2>
          <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] max-w-4xl mt-0.5">
            Otomasi remediasi insiden tingkat L1/L2, patching batch endpoint, flush DNS/VPN, dan sinkronisasi sertifikat dengan verifikasi AI & pengawasan RBAC.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 shrink-0 self-start lg:self-auto">
          <button
            onClick={() => alert('Membuka wizard eksekusi batch multi-host...')}
            className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#222a3d] border border-[#3f4850]/60 text-[#dae2fd] hover:text-[#93ccff] font-label text-[11px] sm:text-xs transition-colors flex items-center space-x-1.5 cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-[17px] text-[#c0c1ff]">lan</span>
            <span>Batch Multi-Host</span>
          </button>
          <button
            onClick={() => alert('Membuka asisten AI pembuatan skrip runbook baru...')}
            className="px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-gradient-to-r from-[#3131c0] to-[#3198dc] text-white font-headline text-[11px] sm:text-xs font-bold hover:brightness-110 transition-all shadow-md active:scale-95 flex items-center space-x-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-[17px]">auto_awesome</span>
            <span>+ Buat Skrip</span>
          </button>
        </div>
      </div>

      {/* Quick KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
        <div className="p-2.5 sm:p-4 rounded-lg sm:rounded-2xl bg-[#171f33] border border-[#3f4850]/40 space-y-0.5 sm:space-y-1">
          <div className="flex justify-between items-center text-[10px] sm:text-xs text-[#89929b] font-label">
            <span className="uppercase font-semibold truncate">Skrip Tersedia</span>
            <span className="material-symbols-outlined text-[#93ccff] text-sm sm:text-base">terminal</span>
          </div>
          <div className="flex items-baseline space-x-1.5 sm:space-x-2">
            <span className="font-headline text-lg sm:text-2xl xl:text-3xl font-extrabold text-[#dae2fd]">{RUNBOOKS.length}</span>
            <span className="text-[10px] sm:text-xs text-[#68dba9] font-medium truncate">Siap Pakai</span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-[#89929b] pt-0.5 sm:pt-1 border-t border-[#3f4850]/30 truncate">Tervalidasi RBAC</p>
        </div>

        <div className="p-2.5 sm:p-4 rounded-lg sm:rounded-2xl bg-[#171f33] border border-[#3f4850]/40 space-y-0.5 sm:space-y-1">
          <div className="flex justify-between items-center text-[10px] sm:text-xs text-[#89929b] font-label">
            <span className="uppercase font-semibold truncate">Keberhasilan</span>
            <span className="material-symbols-outlined text-[#68dba9] text-sm sm:text-base">check_circle</span>
          </div>
          <div className="flex items-baseline space-x-1.5 sm:space-x-2">
            <span className="font-headline text-lg sm:text-2xl xl:text-3xl font-extrabold text-[#dae2fd]">
              {hasExecuted ? '100.0%' : 'N/A'}
            </span>
            <span className="text-[10px] sm:text-xs text-[#93ccff] font-bold bg-[#3198dc]/20 px-1.5 py-0.2 rounded">
              {hasExecuted ? 'Aktif' : 'Standby'}
            </span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-[#89929b] pt-0.5 sm:pt-1 border-t border-[#3f4850]/30 truncate">
            {hasExecuted ? '1 trigger berhasil' : 'Mulai dari 0'}
          </p>
        </div>

        <div className="p-2.5 sm:p-4 rounded-lg sm:rounded-2xl bg-[#171f33] border border-[#3f4850]/40 space-y-0.5 sm:space-y-1">
          <div className="flex justify-between items-center text-[10px] sm:text-xs text-[#89929b] font-label">
            <span className="uppercase font-semibold truncate">Hemat MTTR</span>
            <span className="material-symbols-outlined text-[#93ccff] text-sm sm:text-base">timer</span>
          </div>
          <div className="flex items-baseline space-x-1.5 sm:space-x-2">
            <span className="font-headline text-lg sm:text-2xl xl:text-3xl font-extrabold text-[#dae2fd]">
              {hasExecuted ? '< 2' : 'N/A'}
            </span>
            <span className="text-[10px] sm:text-xs text-[#bfc7d2]">{hasExecuted ? 'Menit' : 'Standby'}</span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-[#89929b] pt-0.5 sm:pt-1 border-t border-[#3f4850]/30 truncate">
            {hasExecuted ? 'Penurunan latensi' : 'Belum ada riwayat'}
          </p>
        </div>

        <div className="p-2.5 sm:p-4 rounded-lg sm:rounded-2xl bg-[#171f33] border border-[#3f4850]/40 space-y-0.5 sm:space-y-1">
          <div className="flex justify-between items-center text-[10px] sm:text-xs text-[#89929b] font-label">
            <span className="uppercase font-semibold truncate">Antrean Terjadwal</span>
            <span className="material-symbols-outlined text-[#c0c1ff] text-sm sm:text-base">schedule</span>
          </div>
          <div className="flex items-baseline space-x-1.5 sm:space-x-2">
            <span className="font-headline text-lg sm:text-2xl xl:text-3xl font-extrabold text-[#dae2fd]">0</span>
            <span className="text-xs text-[#68dba9] font-bold">Siaga (Standby)</span>
          </div>
          <p className="text-[11px] text-[#89929b] pt-1 border-t border-[#3f4850]/30">Tidak ada antrean batch tertunda</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-2.5 rounded-xl bg-[#131b2e] border border-[#3f4850]/40">
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-label">
          {[
            { id: 'all', label: `Semua Kategori (${RUNBOOKS.length})` },
            { id: 'network', label: 'Jaringan & SSL' },
            { id: 'endpoint', label: 'Endpoint & OS Fix' },
            { id: 'account', label: 'Keamanan / AD' },
            { id: 'sap', label: 'Layanan SAP' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                filterCategory === cat.id
                  ? 'bg-[#3198dc] text-[#002c47] font-bold shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] text-[#89929b] font-label">Status:</span>
          <span className="px-2.5 py-1 rounded bg-[#222a3d] border border-[#3f4850]/50 text-xs font-code text-[#68dba9]">
            ✓ Tervalidasi AI
          </span>
        </div>
      </div>

      {/* 4 Featured Runbook Cards Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {RUNBOOKS.map((rb) => (
          <div
            key={rb.id}
            onClick={() => setSelectedRunbookId(rb.id)}
            className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3.5 ${
              selectedRunbookId === rb.id
                ? 'border-2 border-[#93ccff] bg-[#171f33] shadow-lg ring-1 ring-[#93ccff]/40'
                : 'border-[#3f4850]/40 bg-[#131b2e]/80 hover:border-[#89929b]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between pb-2.5 border-b border-[#3f4850]/30 mb-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#3198dc]/20 text-[#93ccff] font-code text-[11px] font-semibold">
                    {rb.category}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#25a475]/20 text-[#68dba9] font-code text-[11px] font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">bolt</span>
                    Auto-Remediasi
                  </span>
                </div>
                <span className="font-code text-[11px] text-[#68dba9] font-bold">MTTR: {rb.mttr}</span>
              </div>

              <h3 className="font-headline font-bold text-sm text-[#dae2fd]">{rb.name}</h3>
              <p className="font-body text-xs text-[#bfc7d2] mt-1 leading-relaxed">{rb.description}</p>

              {/* Command Snippet */}
              <div className="mt-3 p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/50 font-code text-xs text-[#93ccff] flex items-center justify-between">
                <span className="truncate">{rb.command}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(rb.command);
                    alert('Perintah berhasil disalin ke clipboard!');
                  }}
                  className="text-[#89929b] hover:text-[#dae2fd] ml-2 shrink-0"
                >
                  <span className="material-symbols-outlined text-sm">content_copy</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-3 pt-2 text-xs font-code text-[#bfc7d2] border-t border-[#3f4850]/20">
                <div>
                  <span className="text-[#89929b] text-[10px] block">Target Host:</span>
                  <strong className="text-[#dae2fd]">{rb.target}</strong>
                </div>
                <div>
                  <span className="text-[#89929b] text-[10px] block">Tingkat Risiko:</span>
                  <span className="text-[#68dba9] font-semibold">{rb.risk}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#3f4850]/30 text-xs">
              <span className="text-[#89929b] font-code text-[11px]">
                {rb.executionCount > 0
                  ? `Dijalankan ${rb.executionCount}x (${rb.successRate})`
                  : '0x Dieksekusi (Siap Pakai / Standby)'}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleExecute(rb.id);
                }}
                disabled={isRunning && selectedRunbookId === rb.id}
                className="px-4 py-1.5 rounded-xl bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white font-headline text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">play_arrow</span>
                <span>{isRunning && selectedRunbookId === rb.id ? 'Mengeksekusi...' : 'Eksekusi Sekarang (Dry-Run)'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Console & Live Execution Logger */}
      <div className="rounded-2xl border border-[#3f4850]/50 bg-[#060e20] overflow-hidden flex flex-col shadow-2xl">
        {/* Terminal Header */}
        <div className="px-4 py-3 bg-[#131b2e] border-b border-[#3f4850]/40 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-[#93000a]"></span>
              <span className="w-3 h-3 rounded-full bg-[#3131c0]"></span>
              <span className="w-3 h-3 rounded-full bg-[#25a475]"></span>
            </div>
            <div className="h-4 w-px bg-[#3f4850]/40"></div>
            <span className="font-code text-xs font-bold text-[#dae2fd] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#93ccff] text-base">terminal</span>
              Konsol Eksekusi Langsung & AI Safety Guard (TTY: /dev/pts/3)
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-[#68dba9] pulse-dot"></span>
              <span className="font-code text-xs text-[#68dba9] font-bold">LIVE TELEMETRY ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Split: CLI Output (8 cols) + AI Guardrail & Rollback (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#3f4850]/40">
          {/* CLI Terminal (8 cols) */}
          <div className="lg:col-span-8 p-4 font-code text-xs space-y-3 bg-[#050b18]">
            <div className="p-2.5 rounded-lg bg-[#131b2e] border border-[#3f4850]/40 flex flex-wrap items-center gap-2 text-[11px]">
              <span className="text-[#89929b]">PARAMETER INPUT:</span>
              <span className="px-2 py-0.5 rounded bg-[#222a3d] text-[#93ccff]">TARGET={selectedRunbook?.target}</span>
              <span className="px-2 py-0.5 rounded bg-[#222a3d] text-[#68dba9]">DRY_RUN=FALSE</span>
              <span className="px-2 py-0.5 rounded bg-[#222a3d] text-[#c0c1ff]">TIMEOUT=30s</span>
              <span className="px-2 py-0.5 rounded bg-[#222a3d] text-[#dae2fd]">RUNBOOK_ID={selectedRunbook?.id.toUpperCase()}</span>
            </div>

            {hasExecuted ? (
              <div className="space-y-1.5 font-code text-[11px] leading-relaxed">
                <p className="text-[#89929b]">[WAKTU EKSEKUSI: BARU SAJA] <span className="text-[#c0c1ff] font-bold">[INIT]</span> Memulai sesi eksekusi terisolasi via Secure Worker Pod (region: ap-southeast-3a)...</p>
                <p className="text-[#89929b]">[WAKTU EKSEKUSI: BARU SAJA] <span className="text-[#93ccff] font-bold">[AUTH]</span> Otorisasi Teknisi tervalidasi via HashiCorp Vault. Role: it_operations</p>
                <p className="text-[#89929b]">[WAKTU EKSEKUSI: BARU SAJA] <span className="text-[#68dba9] font-bold">[SAFETY-CHECK]</span> Memvalidasi sintaks & dependensi skrip: TIDAK ADA DAMPAK RUSAK (Zero destructive impact).</p>
                <p className="text-[#89929b]">[WAKTU EKSEKUSI: BARU SAJA] <span className="text-[#bfc7d2] font-bold">[PRE-SNAP]</span> Snapshot konfigurasi tersimpan: <strong className="text-[#93ccff]">snap-cfg-live.bak</strong></p>
                <p className="text-[#89929b]">[WAKTU EKSEKUSI: BARU SAJA] <span className="text-[#93ccff] font-bold">[EXEC]</span> Menjalankan payload remediasi ke target {selectedRunbook?.target}...</p>
                <div className="p-2 rounded bg-[#25a475]/15 border-l-2 border-[#68dba9] text-[#68dba9] font-bold">
                  [SUCCESS] Perintah {selectedRunbook?.name} selesai dieksekusi. 0 error terdeteksi. Exit code 0.
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-[#131b2e]/50 border border-[#3f4850]/30 text-center space-y-2 py-10">
                <span className="material-symbols-outlined text-[#93ccff] text-3xl">terminal</span>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd]">Konsol Eksekusi Siaga (Standby)</h4>
                <p className="font-body text-xs text-[#89929b] max-w-md mx-auto leading-relaxed">
                  Belum ada eksekusi runbook dalam sesi ini. Seluruh riwayat dan counter dimulai dari 0. Klik tombol <strong>Eksekusi Sekarang (Dry-Run)</strong> pada salah satu skrip di atas untuk menguji coba eksekusi remediasi secara langsung.
                </p>
                <div className="pt-1 flex items-center justify-center gap-2 font-code text-[11px] text-[#68dba9]">
                  <span className="w-2 h-2 rounded-full bg-[#68dba9] pulse-dot"></span>
                  Runner Pod: Siaga & Bersih (0 Log)
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[#3f4850]/30 flex justify-between items-center text-[11px] font-code text-[#89929b]">
              <span className={hasExecuted ? 'text-[#68dba9] font-bold' : 'text-[#89929b]'}>
                {hasExecuted ? 'EXIT CODE: 0 • STATUS: SELESAI DENGAN SUKSES' : 'STATUS: WORKER STANDBY (SIAGA)'}
              </span>
              <span>Worker: runner-k8s-pod-04 • Latency: 0ms</span>
            </div>
          </div>

          {/* AI Guardrail & Rollback (4 cols) */}
          <div className="lg:col-span-4 p-5 bg-[#131b2e] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-2 pb-2 border-b border-[#3f4850]/30">
                <span className="material-symbols-outlined text-[#c0c1ff] text-lg">shield</span>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd]">AI Guardrail & Rollback Plan</h4>
              </div>

              <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1 text-xs">
                <span className="font-code text-[10px] text-[#c0c1ff] font-bold uppercase block">Analisis Keamanan AI</span>
                <p className="font-body text-[11px] text-[#bfc7d2] leading-relaxed">
                  Skrip diverifikasi bebas dari manipulasi routing tabel, tidak menghapus kunci privat eksisting, dan menggunakan sinyal non-terminating SIGHUP daemon reload.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1 text-xs font-code">
                <span className="text-[10px] text-[#89929b] font-bold uppercase block">State Snapshot</span>
                <div className="flex items-center justify-between">
                  <span className="text-[#dae2fd] text-xs">{hasExecuted ? 'snap-cfg-live.bak' : 'snap-init.bak'}</span>
                  <span className="text-[#68dba9] font-bold text-[11px]">{hasExecuted ? 'READY (3.4 MB)' : 'STANDBY (0 MB)'}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#3f4850]/30">
              <button
                onClick={handleRollback}
                className="w-full py-2.5 px-3 rounded-xl bg-[#93000a]/30 hover:bg-[#93000a]/50 border border-[#ffb4ab]/40 text-[#ffb4ab] font-headline text-xs font-bold flex items-center justify-center space-x-2 transition-all active:scale-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">undo</span>
                <span>Rollback Instan (Snapshot Sebelumnya)</span>
              </button>

              <button
                onClick={() => alert('Log audit eksekusi otomatis siap disinkronkan ke sistem audit forensik.')}
                className="w-full py-2 px-3 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs transition-colors flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">post_add</span>
                <span>Ekspor Audit Log ke Insiden</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
