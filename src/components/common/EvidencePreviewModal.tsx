import React, { useState, useEffect } from 'react';

export interface EvidenceFileItem {
  name: string;
  size: string;
  type: string; // 'image' | 'log' | 'doc' | string
  url?: string;
  verified?: boolean;
}

interface EvidencePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: EvidenceFileItem[];
  initialIndex?: number;
  ticketReferenceCode?: string;
}

export const EvidencePreviewModal: React.FC<EvidencePreviewModalProps> = ({
  isOpen,
  onClose,
  files = [],
  initialIndex = 0,
  ticketReferenceCode = '#TKT-2023-0855',
}) => {
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const [copiedHash, setCopiedHash] = useState(false);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  useEffect(() => {
    setSelectedIndex(initialIndex);
  }, [initialIndex, isOpen]);

  // Handle keyboard escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev + 1) % files.length);
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev - 1 + files.length) % files.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, files.length, onClose]);

  if (!isOpen || files.length === 0) return null;

  const currentFile = files[selectedIndex] || files[0];
  const fileHash = `SHA256: 7f8a92e10c${(selectedIndex + 1) * 314}bc489a029fe8`;

  const handleCopyHash = () => {
    navigator.clipboard?.writeText(fileHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2500);
  };

  const handleDownload = () => {
    setDownloadToast(`Mengunduh berkas ${currentFile.name} (${currentFile.size})...`);
    setTimeout(() => setDownloadToast(null), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#060e20]/85 backdrop-blur-md animate-fadeIn select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-[#131b2e] border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="px-5 py-3.5 bg-[#0b1326] border-b border-[#3f4850]/50 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] shrink-0">
              <span className="material-symbols-outlined text-[19px]">
                {currentFile.type === 'image' ? 'photo_camera' : currentFile.type === 'log' ? 'terminal' : 'description'}
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-headline font-bold text-sm text-[#dae2fd] truncate">
                  {currentFile.name}
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold shrink-0">
                  ✓ VERIFIKASI SOP
                </span>
              </div>
              <p className="font-code text-[11px] text-[#89929b]">
                {ticketReferenceCode} • Ukuran: {currentFile.size} • Berkas {selectedIndex + 1} dari {files.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyHash}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#bfc7d2] hover:text-[#dae2fd] text-xs font-code transition-all cursor-pointer"
              title="Salin Hash Integritas Berkas"
            >
              <span className="material-symbols-outlined text-[15px]">
                {copiedHash ? 'check_circle' : 'fingerprint'}
              </span>
              <span>{copiedHash ? 'Hash Disalin!' : 'Hash SHA-256'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#3198dc] hover:bg-[#1a7bbd] text-[#002c47] hover:text-white font-headline text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">download</span>
              <span className="hidden sm:inline">Unduh Berkas</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#bfc7d2] hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
              title="Tutup (ESC)"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Main Lightbox Content Canvas */}
        <div className="flex-1 bg-[#060e20] p-4 sm:p-6 overflow-y-auto flex items-center justify-center min-h-[320px] relative">
          {/* Navigation Chevron Left */}
          {files.length > 1 && (
            <button
              type="button"
              onClick={() => setSelectedIndex((prev) => (prev - 1 + files.length) % files.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#131b2e]/90 hover:bg-[#222a3d] border border-[#3f4850]/60 text-[#dae2fd] flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 z-10 cursor-pointer"
              title="Berkas Sebelumnya (←)"
            >
              <span className="material-symbols-outlined text-lg">chevron_left</span>
            </button>
          )}

          {/* Navigation Chevron Right */}
          {files.length > 1 && (
            <button
              type="button"
              onClick={() => setSelectedIndex((prev) => (prev + 1) % files.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#131b2e]/90 hover:bg-[#222a3d] border border-[#3f4850]/60 text-[#dae2fd] flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 z-10 cursor-pointer"
              title="Berkas Berikutnya (→)"
            >
              <span className="material-symbols-outlined text-lg">chevron_right</span>
            </button>
          )}

          {/* Type-Specific Viewer */}
          {currentFile.type === 'image' ? (
            /* IMAGE PREVIEW VIEWER */
            <div className="max-w-2xl w-full flex flex-col items-center space-y-3">
              <div className="w-full bg-[#0b1326] border border-[#3f4850]/60 rounded-xl overflow-hidden shadow-2xl relative flex flex-col items-center justify-center p-6 text-center group">
                {/* Simulated photo visual canvas with realistic hardware components */}
                <div className="w-full h-64 sm:h-72 rounded-lg bg-gradient-to-br from-[#1a233a] via-[#10182b] to-[#080d1a] border border-[#3f4850]/40 flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 grid-lines opacity-30"></div>

                  {currentFile.name.includes('paste') ? (
                    /* Thermal Paste Application Schematic Visual */
                    <div className="relative flex flex-col items-center">
                      <div className="w-32 h-32 rounded-xl bg-[#222a3d] border-2 border-[#93ccff]/60 flex items-center justify-center shadow-xl relative">
                        <div className="text-[10px] font-code text-[#93ccff] absolute top-1 font-bold">CPU DIE (LGA1700)</div>
                        <div className="w-14 h-14 rounded-full bg-[#3198dc]/40 border-2 border-[#68dba9] flex items-center justify-center shadow-lg animate-pulse">
                          <span className="w-6 h-6 rounded-full bg-[#68dba9] shadow-inner"></span>
                        </div>
                        <div className="text-[9px] font-code text-[#68dba9] absolute bottom-1">MX-6 PEA-DOT (0.8g)</div>
                      </div>
                      <span className="text-[11px] font-code text-[#68dba9] mt-3 font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">verified</span>
                        Pola Tekanan Rata 100% Bebas Bubble Udara
                      </span>
                    </div>
                  ) : (
                    /* Fan Cleaning & Radiator Heatsink Visual */
                    <div className="relative flex flex-col items-center">
                      <div className="flex items-center gap-6">
                        <div className="w-24 h-24 rounded-full border-4 border-dashed border-[#93ccff]/40 bg-[#171f33] flex items-center justify-center relative animate-spin [animation-duration:12s]">
                          <span className="material-symbols-outlined text-4xl text-[#93ccff]">mode_fan</span>
                        </div>
                        <div className="w-24 h-24 rounded-full border-4 border-dashed border-[#68dba9]/40 bg-[#171f33] flex items-center justify-center relative animate-spin [animation-duration:12s]">
                          <span className="material-symbols-outlined text-4xl text-[#68dba9]">mode_fan</span>
                        </div>
                      </div>
                      <div className="mt-4 px-3 py-1 rounded bg-[#060e20] border border-[#3f4850]/50 text-xs font-code text-[#bfc7d2] space-y-0.5">
                        <div className="text-[#68dba9] font-bold">Dual Blower Fan Cleaned • Zero Dust Residue</div>
                        <div className="text-[10px] text-[#89929b]">Airflow Restored: 34.2 CFM @ 2100 RPM (Normal)</div>
                      </div>
                    </div>
                  )}

                  {/* Watermark Stamp Overlay */}
                  <div className="absolute top-3 right-3 px-2 py-1 rounded bg-[#060e20]/80 border border-[#68dba9]/40 text-[#68dba9] text-[10px] font-code font-bold flex items-center gap-1 backdrop-blur-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span>
                    QC PASSED • LAB STATION #04
                  </div>

                  <div className="absolute bottom-2 left-3 text-[10px] font-code text-[#89929b]">
                    Camera: Olympus Workstation Macro Cam (f/2.8, 1/120s)
                  </div>
                </div>

                <div className="w-full flex items-center justify-between text-[11px] text-[#bfc7d2] pt-2 px-1">
                  <span>Resolusi: 1920 × 1080 (FHD Raw Image)</span>
                  <span className="text-[#68dba9] font-code font-semibold">Metadata EXIF Terverifikasi</span>
                </div>
              </div>
            </div>
          ) : currentFile.type === 'log' ? (
            /* LOG / TERMINAL SNIPPET VIEWER */
            <div className="w-full max-w-3xl bg-[#0b1326] border border-[#3f4850]/60 rounded-xl overflow-hidden shadow-2xl flex flex-col font-code text-xs">
              <div className="px-4 py-2.5 bg-[#171f33] border-b border-[#3f4850]/40 flex items-center justify-between text-[#89929b] text-[11px]">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]"></span>
                  </div>
                  <span className="text-[#dae2fd] font-semibold ml-2">telemetry-audit-stream.log</span>
                </div>
                <span>Encoding: UTF-8 CRLF</span>
              </div>

              <div className="p-4 bg-[#060e20] text-[#bfc7d2] space-y-1.5 max-h-[340px] overflow-y-auto leading-relaxed text-[11px]">
                <div className="text-[#89929b]">[2026-10-22 15:40:02.104 WIB] [INIT] Connecting to sensor bus I2C @ addr 0x34...</div>
                <div className="text-[#68dba9]">[2026-10-22 15:40:02.320 WIB] [I2C] Sensor bus initialized. Found EC chip: IT8586E.</div>
                <div className="text-[#93ccff]">[2026-10-22 15:40:03.011 WIB] [TEMP] CPU Package: 42.1°C (Baseline Normal)</div>
                <div className="text-[#93ccff]">[2026-10-22 15:40:03.012 WIB] [TEMP] GPU Diode: 47.8°C (Baseline Normal)</div>
                <div className="text-[#93ccff]">[2026-10-22 15:40:03.014 WIB] [FAN] CPU Fan Tachometer: 1,842 RPM (Target: 1,850 RPM)</div>
                <div className="text-[#93ccff]">[2026-10-22 15:40:03.015 WIB] [VOLT] VCore: 1.214V | VDDQ: 1.350V | PCH: 1.050V</div>
                <div className="text-[#dae2fd]">[2026-10-22 15:45:00.000 WIB] [STRESS] Running 100% Synthetic Stress Test (Prime95 Small FFTs 15 Min)...</div>
                <div className="text-[#68dba9]">[2026-10-22 16:00:00.000 WIB] [STRESS] Completed 15 min stress test with 0 errors, 0 warnings.</div>
                <div className="text-[#68dba9]">[2026-10-22 16:00:00.002 WIB] [THROTTLE] Thermal Throttling Count: 0 times (No thermal drop).</div>
                <div className="text-[#68dba9] font-bold">[2026-10-22 16:00:01.000 WIB] [AUDIT] Telemetry dump signed and exported with exit code 0.</div>
              </div>
            </div>
          ) : (
            /* DOCUMENT / CHECKLIST VIEWER */
            <div className="w-full max-w-2xl bg-white text-slate-900 border border-slate-200 rounded-xl p-6 shadow-2xl font-body text-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h4 className="font-headline font-bold text-sm text-slate-900">
                    ESD SAFETY & WORKBENCH QUALITY CHECKLIST
                  </h4>
                  <p className="text-[10px] text-slate-500 font-code">Form No: ITL-SOP-ESD-2026 • Standar Mutu Lab Hardware</p>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-code font-bold text-[10px]">
                  ✓ 100% COMPLIANT
                </span>
              </div>

              <div className="space-y-2 text-[11px]">
                <div className="flex items-center gap-2 p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="text-emerald-700 font-bold">☑</span>
                  <span>1. Gelang Antistatis (ESD Wrist Strap) terhubung ke ground terverifikasi (1MΩ).</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="text-emerald-700 font-bold">☑</span>
                  <span>2. Mat antistatis workbench resistansi di bawah batas aman ANSI/ESD S20.20.</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="text-emerald-700 font-bold">☑</span>
                  <span>3. Baterai utama laptop diputuskan terlebih dahulu sebelum membuka heatsink.</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="text-emerald-700 font-bold">☑</span>
                  <span>4. Pembersihan sisa pasta termal lama menggunakan cairan Isopropyl Alcohol 99.8%.</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="text-emerald-700 font-bold">☑</span>
                  <span>5. Baut heatsink dikencangkan sesuai urutan silang diagonal (Torsi: 0.25 Nm).</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-code">
                <span>Inspektor: Reza Pratama (TECH-99104)</span>
                <span>Disetujui: Bpk. Hendra Gunawan (IT Manager)</span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Filmstrip Thumbnails Selector */}
        <div className="px-5 py-3 bg-[#0b1326] border-t border-[#3f4850]/50 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <span className="text-[10px] font-code text-[#89929b] mr-1 hidden sm:inline">PILIH BUKTI:</span>
            {files.map((file, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-label flex items-center gap-1.5 transition-all cursor-pointer shrink-0 border ${
                  idx === selectedIndex
                    ? 'bg-[#3198dc]/25 text-[#93ccff] border-[#93ccff] font-semibold shadow-sm'
                    : 'bg-[#222a3d] text-[#bfc7d2] border-[#3f4850]/40 hover:bg-[#2d3449]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">
                  {file.type === 'image' ? 'photo_camera' : file.type === 'log' ? 'terminal' : 'description'}
                </span>
                <span className="truncate max-w-[140px]">{file.name}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-[11px] font-code text-[#89929b] shrink-0">
            <span>Navigasi: [←] [→] [ESC]</span>
          </div>
        </div>

        {/* Download Feedback Toast */}
        {downloadToast && (
          <div className="absolute bottom-16 right-6 z-50 bg-[#131b2e] border border-[#68dba9] text-[#68dba9] px-4 py-2.5 rounded-xl shadow-2xl text-xs font-body flex items-center gap-2 animate-bounce">
            <span className="material-symbols-outlined text-sm">download_done</span>
            <span>{downloadToast}</span>
          </div>
        )}
      </div>
    </div>
  );
};
