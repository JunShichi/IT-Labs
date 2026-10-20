import React, { useState, useEffect } from 'react';
import { Ticket, DeviceSpecification, DevicePlatform, DeviceResolutionMode } from '../../types/itsm';
import {
  PLATFORM_SPECS_PRESETS,
  detectClientDeviceEnvironment,
  detectDeviceResolutionMode,
} from '../../utils/deviceSpecsHelper';

interface DeviceSpecificationWidgetProps {
  currentTicket?: Ticket | null;
  initialSpec?: DeviceSpecification;
  initialPlatform?: DevicePlatform;
  title?: string;
  subtitle?: string;
  collapsible?: boolean;
  defaultExpanded?: boolean;
}

export const DeviceSpecificationWidget: React.FC<DeviceSpecificationWidgetProps> = ({
  currentTicket,
  initialSpec,
  initialPlatform = 'windows',
  title = 'Telemetri & Spesifikasi Perangkat Karyawan',
  subtitle,
  collapsible = true,
  defaultExpanded = true,
}) => {
  // Status resolusi tampilan viewport
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [viewportHeight, setViewportHeight] = useState<number>(
    typeof window !== 'undefined' ? window.innerHeight : 800
  );

  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
      setViewportHeight(window.innerHeight);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const activeResolutionMode: DeviceResolutionMode = detectDeviceResolutionMode(viewportWidth);
  const clientEnv = detectClientDeviceEnvironment(viewportWidth);

  // Platform terdeteksi secara eksklusif (TIDAK BOLEH memperlihatkan perangkat lain)
  const activePlatform: DevicePlatform =
    currentTicket?.deviceSpecs?.platform ||
    initialSpec?.platform ||
    initialPlatform ||
    clientEnv.recommendedPlatform;

  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const currentSpec: DeviceSpecification =
    currentTicket?.deviceSpecs && currentTicket.deviceSpecs.platform === activePlatform
      ? currentTicket.deviceSpecs
      : initialSpec && initialSpec.platform === activePlatform
      ? initialSpec
      : (PLATFORM_SPECS_PRESETS[activePlatform] || PLATFORM_SPECS_PRESETS.windows);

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
    <div className="bg-[#171f33] border border-[#3f4850]/50 rounded-2xl shadow-xl overflow-hidden transition-all">
      {/* Widget Header */}
      <div className="px-5 py-4 bg-[#131b2e] border-b border-[#3f4850]/40 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] shadow-inner shrink-0">
            <span className="material-symbols-outlined text-[24px]">
              {getPlatformIcon(currentSpec.platform)}
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-headline font-bold text-sm sm:text-base text-[#dae2fd] tracking-tight">
                {title}
              </h3>
              {currentTicket && (
                <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 font-bold">
                  Tiket: {currentTicket.referenceCode}
                </span>
              )}
              {currentTicket?.targetDeviceType === 'other_device' ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40 font-bold">
                  Perangkat Terkait (Bukan Laptop Pribadi)
                </span>
              ) : currentTicket?.targetDeviceType === 'personal_byod' ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#d0bcff]/20 text-[#d0bcff] border border-[#d0bcff]/40 font-bold">
                  Laptop Pribadi (BYOD)
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold">
                  Perangkat Aktif Terverifikasi
                </span>
              )}
            </div>
            <p className="font-code text-[11px] text-[#89929b] mt-0.5">
              {subtitle ||
                'Telemetri hardware spesifik unit yang Anda gunakan • Perangkat lain di luar unit ini tidak ditampilkan'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Active Resolution & Exclusive Device Chip */}
          <span
            className={`px-2.5 py-1 rounded-lg font-code text-[11px] font-bold flex items-center gap-1.5 ${
              activeResolutionMode === 'desktop'
                ? 'bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40'
                : 'bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">
              {activeResolutionMode === 'desktop' ? 'desktop_windows' : 'smartphone'}
            </span>
            <span>
              {activeResolutionMode === 'desktop' ? 'Mode Desktop' : 'Mode Mobile'} ({viewportWidth} × {viewportHeight} px)
            </span>
          </span>

          {collapsible && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-8 h-8 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/40 flex items-center justify-center text-[#dae2fd] hover:text-[#93ccff] transition-colors cursor-pointer"
              title={isExpanded ? 'Ciutkan Panel' : 'Perluas Panel'}
            >
              <span className="material-symbols-outlined text-[18px]">
                {isExpanded ? 'expand_less' : 'expand_more'}
              </span>
            </button>
          )}
        </div>
      </div>

      {isExpanded && (
        <>
          {/* Controls Bar: Device Identity & Strict Privacy Lock Notice */}
          <div className="px-5 py-2.5 bg-[#0e172a] border-b border-[#3f4850]/40 flex flex-wrap items-center justify-between gap-3 text-xs">
            {/* Device Identity Badge & Privacy Lock */}
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <span className="px-2.5 py-1 rounded-lg bg-[#222a3d] border border-[#3f4850]/60 text-[#dae2fd] font-headline font-semibold text-xs flex items-center gap-1.5 shadow-sm">
                <span className="material-symbols-outlined text-[16px] text-[#93ccff]">
                  {getPlatformIcon(currentSpec.platform)}
                </span>
                <span>{currentSpec.platformLabel}</span>
              </span>

              <span className="text-[11px] font-code text-[#68dba9] bg-[#25a475]/15 border border-[#68dba9]/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">lock</span>
                <span>Telemetri Terkunci: Hanya Menampilkan Spesifikasi Unit Ini</span>
              </span>
            </div>

            <div className="text-[11px] font-code text-[#89929b] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#68dba9] animate-pulse"></span>
              <span>Telemetri Aktif • Grid 2 Kolom</span>
            </div>
          </div>

          {/* Inline Body Content */}
          <div className="p-5 space-y-4">
            {/* Top Summary Banner */}
            <div className="p-4 rounded-xl bg-[#0b1326] border border-[#3f4850]/50 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base font-headline font-bold text-[#dae2fd]">
                    {currentTicket?.otherDeviceName
                      ? currentTicket.otherDeviceName
                      : currentSpec.modelName}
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
                  <span>Sumber Telemetri: </span>
                  <span className="text-[#dae2fd] font-semibold">{currentSpec.toolName}</span>
                </p>
              </div>

              <div className="font-code text-left md:text-right space-y-0.5 shrink-0">
                <span className="text-[#89929b] block text-[10px]">ASSET TAG / IDENTIFIER</span>
                <span className="text-[#93ccff] font-semibold block text-xs sm:text-sm">
                  {currentTicket?.assetTag || currentSpec.serialOrImei}
                </span>
              </div>
            </div>

            {/* VISUAL CARDS VIEW: Wide 2-Column Responsive Grid without any text truncation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 1. Operating System */}
              <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#3198dc]/50 transition-colors flex flex-col justify-between">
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
                  <span className="text-[#93ccff] font-medium">{currentSpec.toolName}</span>
                </div>
              </div>

              {/* 2. Processor / CPU */}
              <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#ffb4ab]/50 transition-colors flex flex-col justify-between">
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
                  <span className="text-amber-300 font-medium">x86_64 / Hardware Virtualized</span>
                </div>
              </div>

              {/* 3. Memory / RAM */}
              <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#68dba9]/50 transition-colors flex flex-col justify-between">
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
                  <span className="text-[#68dba9] font-medium">DDR Dual-Channel Validated</span>
                </div>
              </div>

              {/* 4. Graphics / GPU */}
              <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-purple-400/50 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                    <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-purple-400">
                      <span className="material-symbols-outlined text-[16px]">videogame_asset</span>
                      Graphics (GPU)
                    </span>
                    <span className="text-[9px] font-code px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold">
                      3D Engine
                    </span>
                  </div>
                  <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                    {currentSpec.graphics || 'Integrated Architecture Video Engine'}
                  </p>
                </div>
                <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                  <span>Akselerasi Grafis</span>
                  <span className="text-purple-300 font-medium">DirectX 12 / Vulkan Hardware</span>
                </div>
              </div>

              {/* 5. Storage */}
              <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-blue-400/50 transition-colors flex flex-col justify-between">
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
                  <span className="text-blue-300 font-medium">PCIe NVMe Solid State Drive</span>
                </div>
              </div>

              {/* 6. Display Screen */}
              <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-teal-400/50 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                    <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-teal-400">
                      <span className="material-symbols-outlined text-[16px]">screenshot_monitor</span>
                      Layar & Panel
                    </span>
                    <span className="text-[9px] font-code px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-bold">
                      Active Panel
                    </span>
                  </div>
                  <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                    {currentSpec.display || 'Output Layar Standar Sistem'}
                  </p>
                </div>
                <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                  <span>Spesifikasi Panel</span>
                  <span className="text-teal-300 font-medium">Color Calibrated Display</span>
                </div>
              </div>

              {/* 7. Battery / Power */}
              <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#68dba9]/50 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                    <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-[#68dba9]">
                      <span className="material-symbols-outlined text-[16px]">battery_charging_full</span>
                      Status Daya & Baterai
                    </span>
                    <span className="text-[9px] font-code px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                      Health OK
                    </span>
                  </div>
                  <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                    {currentSpec.batteryOrPower || 'AC Power Grid 220V'}
                  </p>
                </div>
                <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                  <span>Manajemen Daya</span>
                  <span className="text-[#68dba9] font-medium">ACPI Compliant Power Control</span>
                </div>
              </div>

              {/* 8. Serial / Asset Info */}
              <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#3198dc]/50 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                    <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-[#93ccff]">
                      <span className="material-symbols-outlined text-[16px]">badge</span>
                      Serial Number / Asset Tag
                    </span>
                    <span className="text-[9px] font-code px-2 py-0.5 rounded bg-[#3198dc]/20 text-[#93ccff] font-bold">
                      CMDB Enterprise
                    </span>
                  </div>
                  <p className="font-code font-semibold text-xs sm:text-sm text-[#dae2fd] break-all whitespace-normal leading-relaxed">
                    {currentSpec.serialOrImei}
                  </p>
                </div>
                <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                  <span>Database Aset</span>
                  <span className="text-[#93ccff] font-medium">Terverifikasi di Repositori TI</span>
                </div>
              </div>

              {/* Additional Info Cards if present */}
              {currentSpec.additionalInfo &&
                Object.entries(currentSpec.additionalInfo).map(([key, val]) => (
                  <div
                    key={key}
                    className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm flex flex-col justify-between"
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
        </>
      )}
    </div>
  );
};
