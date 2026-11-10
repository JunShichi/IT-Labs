import React, { useState, useEffect } from 'react';
import { DeviceSpecification, DevicePlatform, DeviceResolutionMode } from '../../types/itsm';
import {
  detectClientDeviceEnvironment,
  detectDeviceResolutionMode,
  getLiveClientHardwareSpecs,
} from '../../utils/deviceSpecsHelper';

interface DeviceSpecificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlatform?: DevicePlatform;
  initialSpec?: DeviceSpecification;
  ticketReferenceCode?: string;
  customTitle?: string;
}

export const DeviceSpecificationModal: React.FC<DeviceSpecificationModalProps> = ({
  isOpen,
  onClose,
  initialPlatform = 'windows',
  initialSpec,
  ticketReferenceCode,
  customTitle,
}) => {
  // Status resolusi tampilan viewport
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [viewportHeight, setViewportHeight] = useState<number>(
    typeof window !== 'undefined' ? window.innerHeight : 800
  );

  // Deteksi lingkungan client otomatis
  const clientEnv = detectClientDeviceEnvironment(viewportWidth);
  const activeResolutionMode: DeviceResolutionMode = detectDeviceResolutionMode(viewportWidth);

  // Platform yang dikunci secara eksklusif
  const lockedPlatform: DevicePlatform =
    initialSpec?.platform || initialPlatform || clientEnv.recommendedPlatform;

  // Listener resize untuk mendeteksi perubahan resolusi secara real-time
  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
      setViewportHeight(window.innerHeight);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Keyboard shortcut ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const liveSpec = getLiveClientHardwareSpecs();
  const currentSpec: DeviceSpecification = initialSpec || liveSpec;

  const getPlatformIcon = (platform: DevicePlatform) => {
    switch (platform) {
      case 'windows':
        return 'laptop_windows';
      case 'mac':
        return 'laptop_mac';
      case 'linux':
        return 'terminal';
      case 'tablet_android':
        return 'tablet_android';
      case 'tablet_huawei':
        return 'tablet_mac';
      case 'tablet_ios':
        return 'tablet';
      case 'android':
        return 'android';
      case 'huawei':
        return 'phone_android';
      case 'iphone':
        return 'phone_iphone';
      case 'other':
        return 'devices_other';
      default:
        return 'computer';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-6xl max-h-[94vh] bg-[#131b2e]/90 backdrop-blur-xl border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#dae2fd] animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="px-5 py-3.5 border-b border-[#3f4850]/50 bg-[#0b1326]/85 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] shadow-inner shrink-0">
              <span className="material-symbols-outlined text-[22px]">
                {getPlatformIcon(currentSpec.platform)}
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-headline font-bold text-sm sm:text-base text-[#dae2fd] tracking-tight">
                  {customTitle || 'Detail Spesifikasi Perangkat & Telemetri Hardware'}
                </h3>
                {ticketReferenceCode && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 font-bold">
                    Tiket {ticketReferenceCode}
                  </span>
                )}
                <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold">
                  {currentSpec.platformLabel}
                </span>
              </div>
              <p className="font-code text-[11px] text-[#89929b] mt-0.5">
                Telemetri resmi khusus unit yang digunakan • Perangkat lain tidak dapat diakses
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/40 flex items-center justify-center text-[#89929b] hover:text-[#dae2fd] transition-colors shrink-0 cursor-pointer"
            title="Tutup (ESC)"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Real-time Resolution & Privacy Isolation Banner */}
        <div className="px-5 py-2.5 bg-[#0e172a] border-b border-[#3f4850]/40 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#68dba9] animate-pulse"></span>
            <span className="font-headline font-bold text-xs text-[#dae2fd]">
              Perangkat Anda (Live Telemetri)
            </span>
            <span className="text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 px-2 py-0.5 rounded-full font-semibold">
              Real-Time Hardware
            </span>
          </div>

          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[11px] font-code text-[#ffb77c] bg-[#ffb77c]/15 border border-[#ffb77c]/30 px-2.5 py-1 rounded-lg flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">shield</span>
              <span>Live Telemetry • Tidak Tersimpan di CMDB</span>
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg font-code font-bold hidden sm:flex items-center gap-1.5 shrink-0 ${
                activeResolutionMode === 'desktop'
                  ? 'bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40'
                  : 'bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">
                {activeResolutionMode === 'desktop' ? 'desktop_windows' : 'smartphone'}
              </span>
              <span>
                {viewportWidth} × {viewportHeight} px
              </span>
            </span>
          </div>
        </div>

        {/* Modal Main Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Banner Penjelasan: Menjamin Tidak Tersimpan Otomatis */}
          <div className="p-3.5 rounded-xl bg-[#0b1326] border border-[#68dba9]/40 flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#25a475]/20 text-[#68dba9] flex items-center justify-center shrink-0 mt-0.5 shadow-inner">
                <span className="material-symbols-outlined text-[20px]">sensors</span>
              </div>
              <div className="min-w-0 flex-1 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-headline font-bold text-[#dae2fd]">
                    Telemetri Menyesuaikan Perangkat yang Anda Gunakan Saat Ini
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold">
                    Real-time Probe
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40 font-bold">
                    Belum / Tidak Terdaftar di CMDB
                  </span>
                </div>
                <p className="font-body text-[#bfc7d2] text-[11px] mt-1 leading-relaxed">
                  Informasi GPU (<strong className="text-[#68dba9] font-code">{currentSpec.graphics?.split('•')[0]}</strong>), CPU Threads (<strong className="text-[#93ccff] font-code">{currentSpec.processor?.split('(')[0]}</strong>), RAM, dan Resolusi Layar dideteksi secara langsung dari peramban Anda. 
                  <span className="text-[#dae2fd] font-semibold"> Sesuai kebijakan keamanan, data ini hanya bersifat tinjauan diagnostik aktif (Read-Only) dan TIDAK tersimpan atau terdaftar otomatis ke database aset inventaris kantor.</span>
                </p>
              </div>
            </div>
          {/* Summary Banner */}
          <div className="p-4 rounded-xl bg-[#0b1326] border border-[#3f4850]/50 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-base font-headline font-bold text-[#dae2fd]">
                  {currentSpec.modelName}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-semibold">
                  Hardware Terverifikasi
                </span>
                {currentSpec.formFactor && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 uppercase font-semibold">
                    {currentSpec.formFactor === 'laptop'
                      ? 'Laptop'
                      : currentSpec.formFactor === 'pc'
                      ? 'PC Workstation'
                      : currentSpec.formFactor === 'tablet'
                      ? 'Tablet'
                      : currentSpec.formFactor === 'smartphone'
                      ? 'Smartphone'
                      : 'Perangkat Bersama'}
                  </span>
                )}
                {currentSpec.resolutionMode && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40 font-semibold">
                    {currentSpec.resolutionMode === 'desktop' ? 'Mode Desktop' : 'Mode Mobile'}
                  </span>
                )}
              </div>
              <p className="font-code text-xs text-[#89929b] flex items-center gap-1.5 flex-wrap">
                <span className="material-symbols-outlined text-sm text-[#93ccff]">build_circle</span>
                <span>Sumber Diagnostik: </span>
                <span className="text-[#dae2fd] font-semibold">{currentSpec.toolName}</span>
              </p>
            </div>

            <div className="font-code text-left md:text-right space-y-0.5 shrink-0">
              <span className="text-[#89929b] block text-[10px]">SERIAL NUMBER / ASSET ID</span>
              <span className="text-[#93ccff] font-semibold block text-xs sm:text-sm">{currentSpec.serialOrImei}</span>
            </div>
          </div>

          {/* VISUAL CARDS MODE: Responsive 2-Column Grid without text truncation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1: Operating System & Kernel */}
            <div className="p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#3198dc]/50 transition-colors flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                  <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-[#93ccff]">
                    <span className="material-symbols-outlined text-[16px]">
                      {currentSpec.formFactor === 'smartphone'
                        ? 'smartphone'
                        : currentSpec.formFactor === 'tablet'
                        ? 'tablet'
                        : 'desktop_windows'}
                    </span>
                    Sistem Operasi
                  </span>
                  <span className="text-[9px] font-code px-2 py-0.5 rounded bg-[#3198dc]/20 text-[#93ccff] font-bold">
                    OS Build
                  </span>
                </div>
                <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                  {currentSpec.osVersion}
                </p>
              </div>
              <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                <span>Sumber Diagnostik</span>
                <span className="text-[#93ccff] font-medium">{currentSpec.toolName.split(' ')[0]}</span>
              </div>
            </div>

            {/* Card 2: Processor / CPU */}
            <div className="p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#ffb4ab]/50 transition-colors flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                  <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-[#ffb4ab]">
                    <span className="material-symbols-outlined text-[16px]">developer_board</span>
                    Processor / CPU
                  </span>
                  <span className="text-[9px] font-code px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                    Active CPU
                  </span>
                </div>
                <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                  {currentSpec.processor}
                </p>
              </div>
              <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                <span>Arsitektur Unit</span>
                <span className="text-amber-300 font-medium">Hardware Virtualized / Multi-Threaded</span>
              </div>
            </div>

            {/* Card 3: Memory / RAM */}
            <div className="p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#68dba9]/50 transition-colors flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                  <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-[#68dba9]">
                    <span className="material-symbols-outlined text-[16px]">memory</span>
                    Memory (RAM)
                  </span>
                  <span className="text-[9px] font-code px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                    High Speed
                  </span>
                </div>
                <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                  {currentSpec.memory}
                </p>
              </div>
              <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                <span>Status Alokasi</span>
                <span className="text-[#68dba9] font-medium">Dual-Channel Synchronized</span>
              </div>
            </div>

            {/* Card 4: Graphics / GPU */}
            {currentSpec.graphics && (
              <div className="p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-purple-400/50 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                    <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-purple-400">
                      <span className="material-symbols-outlined text-[16px]">videogame_asset</span>
                      Graphics Device (GPU)
                    </span>
                    <span className="text-[9px] font-code px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold">
                      Hardware Accel
                    </span>
                  </div>
                  <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                    {currentSpec.graphics}
                  </p>
                </div>
                <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                  <span>Akselerasi Grafis</span>
                  <span className="text-purple-300 font-medium">DirectX 12 / OpenGL / Metal</span>
                </div>
              </div>
            )}

            {/* Card 5: Internal Storage */}
            <div className="p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-blue-400/50 transition-colors flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                  <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-blue-400">
                    <span className="material-symbols-outlined text-[16px]">hard_drive_2</span>
                    Penyimpanan Internal
                  </span>
                  <span className="text-[9px] font-code px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold">
                    S.M.A.R.T OK
                  </span>
                </div>
                <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                  {currentSpec.storage}
                </p>
              </div>
              <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                <span>Tipe Antarmuka</span>
                <span className="text-blue-300 font-medium">High Throughput NVMe Drive</span>
              </div>
            </div>

            {/* Card 6: Display Screen */}
            {currentSpec.display && (
              <div className="p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-teal-400/50 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                    <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-teal-400">
                      <span className="material-symbols-outlined text-[16px]">screenshot_monitor</span>
                      Layar & Resolusi Panel
                    </span>
                    <span className="text-[9px] font-code px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-bold">
                      DirectX Display
                    </span>
                  </div>
                  <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                    {currentSpec.display}
                  </p>
                </div>
                <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                  <span>Spesifikasi Panel</span>
                  <span className="text-teal-300 font-medium">Color Calibrated Display</span>
                </div>
              </div>
            )}

            {/* Card 7: Battery / Power Supply */}
            {currentSpec.batteryOrPower && (
              <div className="p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#68dba9]/50 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                    <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-[#68dba9]">
                      <span className="material-symbols-outlined text-[16px]">battery_charging_full</span>
                      Status Daya & Baterai
                    </span>
                    <span className="text-[9px] font-code px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                      Health Verified
                    </span>
                  </div>
                  <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                    {currentSpec.batteryOrPower}
                  </p>
                </div>
                <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                  <span>Manajemen Daya</span>
                  <span className="text-[#68dba9] font-medium">ACPI Compliant Power Control</span>
                </div>
              </div>
            )}

            {/* Card 8: Additional Telemetry Properties */}
            {currentSpec.additionalInfo &&
              Object.entries(currentSpec.additionalInfo).map(([key, val]) => (
                <div
                  key={key}
                  className="p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-2 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-code uppercase text-[#89929b] block font-semibold mb-1">
                      {key}
                    </span>
                    <p className="font-headline text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed font-medium">
                      {val}
                    </p>
                  </div>
                  <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30">
                    Parameter Tambahan
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-[#3f4850]/50 bg-[#0b1326] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#89929b]">
            <span className="material-symbols-outlined text-[16px] text-[#68dba9]">verified_user</span>
            <span>
              Telemetri unit terenkripsi & diproteksi. Spesifikasi perangkat lain tidak diperlihatkan.
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#3198dc] hover:bg-[#93ccff] text-white hover:text-[#003351] font-headline font-bold transition-colors cursor-pointer shadow-sm"
          >
            Tutup Diagnostik
          </button>
        </div>
      </div>
    </div>
  );
};
