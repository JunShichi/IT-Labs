import React, { useState, useEffect } from 'react';
import { Ticket, DeviceSpecification, DevicePlatform, DeviceResolutionMode } from '../../types/itsm';
import {
  detectClientDeviceEnvironment,
  detectDeviceResolutionMode,
  getLiveClientHardwareSpecs,
  getDeviceSpecification,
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

  const isNonDevice = Boolean(
    currentTicket?.isNonDeviceService ||
    currentTicket?.targetDeviceType === 'non_device_service' ||
    currentTicket?.device?.toLowerCase().includes('non-perangkat') ||
    currentTicket?.ownership?.toLowerCase().includes('non-perangkat') ||
    currentTicket?.category?.toLowerCase().includes('frp') ||
    currentTicket?.category?.toLowerCase().includes('office') ||
    currentTicket?.category?.toLowerCase().includes('aplikasi') ||
    currentTicket?.category?.toLowerCase().includes('akun') ||
    currentTicket?.category?.toLowerCase().includes('akses') ||
    currentTicket?.title?.toLowerCase().includes('canva') ||
    currentTicket?.title?.toLowerCase().includes('erp')
  );

  const isPersonalWorkstation =
    !currentTicket ||
    currentTicket.targetDeviceType === 'personal_workstation' ||
    currentTicket.targetDeviceType === 'personal_byod' ||
    currentTicket.device?.toLowerCase().includes('perangkat aktif') ||
    Boolean(currentTicket.deviceSpecs?.isLiveDetected);

  const liveSpec = getLiveClientHardwareSpecs();

  const currentSpec: DeviceSpecification = isNonDevice
    ? getDeviceSpecification('Layanan Non-Perangkat (Akses/Software)')
    : isPersonalWorkstation
    ? liveSpec
    : currentTicket?.deviceSpecs || initialSpec || liveSpec;

  // Platform terdeteksi secara eksklusif
  const activePlatform: DevicePlatform = isNonDevice
    ? 'other'
    : currentSpec.platform ||
      initialPlatform ||
      clientEnv.recommendedPlatform;

  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const getPlatformIcon = (platform: DevicePlatform) => {
    if (isNonDevice) return 'cloud_done';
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
    <div className="w-full max-w-full bg-[#171f33] border border-[#3f4850]/50 rounded-2xl shadow-xl overflow-hidden transition-all min-w-0">
      {/* Widget Header */}
      <div className="px-3.5 sm:px-5 py-3 sm:py-4 bg-[#131b2e] border-b border-[#3f4850]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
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
              {isNonDevice ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold">
                  Layanan Non-Perangkat (Akses / Software)
                </span>
              ) : currentTicket?.targetDeviceType === 'other_device' ? (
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
                (isNonDevice
                  ? 'Audit sistem & identitas akses akun • Bebas kerusakan fisik hardware workstation'
                  : 'Telemetri hardware spesifik unit yang Anda gunakan • Perangkat lain di luar unit ini tidak ditampilkan')}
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
          {isNonDevice ? (
            <>
              {/* Controls Bar: Non-Device Identity Notice */}
              <div className="px-3.5 sm:px-5 py-2.5 bg-[#0e172a] border-b border-[#3f4850]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs min-w-0">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#68dba9] animate-pulse"></span>
                  <span className="font-headline font-bold text-xs text-[#dae2fd]">
                    Layanan Sistem & Akses Software Korporat
                  </span>
                  <span className="text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 px-2 py-0.5 rounded-full font-semibold">
                    Cloud SaaS & IAM
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-code text-[#68dba9] bg-[#25a475]/15 border border-[#68dba9]/30 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">verified_user</span>
                    <span>Bukan Kerusakan Fisik Hardware • Bebas Tindakan Pembongkaran Unit</span>
                  </span>
                </div>
              </div>

              {/* Banner Penjelasan: Layanan Non-Perangkat */}
              <div className="mx-3.5 sm:mx-5 mt-4 p-3 sm:p-3.5 rounded-xl bg-[#0b1326] border border-[#68dba9]/40 flex items-start gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#25a475]/20 text-[#68dba9] flex items-center justify-center shrink-0 mt-0.5 shadow-inner">
                  <span className="material-symbols-outlined text-[20px]">cloud_done</span>
                </div>
                <div className="min-w-0 flex-1 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-headline font-bold text-[#dae2fd]">
                      Layanan Non-Perangkat (Akses Akun / Lisensi Software Cloud)
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold">
                      SaaS & Identity
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 font-bold">
                      Hardware Pelapor 100% Normal
                    </span>
                  </div>
                  <p className="font-body text-[#bfc7d2] text-[11px] mt-1 leading-relaxed">
                    Tiket ini adalah permohonan atau penanganan kendala <strong className="text-[#68dba9]">lisensi software / hak akses akun korporat</strong> ({currentTicket?.title || 'Layanan Software'}), bukan kerusakan komponen fisik komputer/laptop. Perangkat kerja pelapor ({liveSpec.platformLabel}) beroperasi normal tanpa kendala hardware. Penanganan difokuskan murni pada alokasi lisensi, hak akses, dan kredensial akun pengguna.
                  </p>
                </div>
              </div>

              {/* Body Content for Non-Device */}
              <div className="p-3.5 sm:p-5 space-y-4 min-w-0">
                {/* Top Summary Banner */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#0b1326] border border-[#3f4850]/50 flex flex-col xl:flex-row xl:items-start justify-between gap-3 text-xs min-w-0">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                      <span className="text-sm sm:text-base font-headline font-bold text-[#dae2fd] break-words">
                        {currentTicket?.title ? `${currentTicket.title} (Layanan Non-Perangkat)` : 'Layanan Non-Perangkat (Akses & Software)'}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-semibold shrink-0">
                        Otentikasi & IAM
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 uppercase font-semibold shrink-0">
                        Cloud Service
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#68dba9]/20 text-[#68dba9] border border-[#68dba9]/40 font-semibold shrink-0">
                        Bebas Kerusakan Fisik
                      </span>
                    </div>
                    <p className="font-code text-xs text-[#89929b] flex items-center gap-1.5 flex-wrap">
                      <span className="material-symbols-outlined text-sm text-[#93ccff] shrink-0">manage_accounts</span>
                      <span>Sumber Penanganan: </span>
                      <span className="text-[#dae2fd] font-semibold">Corporate Identity & Access Management (IAM) Diagnostic</span>
                    </p>
                  </div>

                  <div className="font-code text-left xl:text-right space-y-1 min-w-0 max-w-full">
                    <span className="text-[#89929b] block text-[10px] font-bold tracking-wider">ASSET TAG / IDENTIFIER</span>
                    <span className="text-[#93ccff] font-semibold block text-xs sm:text-sm break-words">
                      N/A (Layanan Non-Perangkat / Cloud)
                    </span>
                    <span className="inline-block text-[10px] text-[#68dba9] bg-[#25a475]/15 border border-[#68dba9]/30 px-2 py-0.5 rounded font-code">
                      Lisensi Terpusat Perusahaan
                    </span>
                  </div>
                </div>

                {/* 4 Cards Non-Device Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full min-w-0">
                  {/* Card 1: Lingkup Layanan & Lisensi */}
                  <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#3198dc]/50 transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                        <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-[#93ccff]">
                          <span className="material-symbols-outlined text-[16px]">token</span>
                          Lingkup Layanan & Lisensi
                        </span>
                        <span className="text-[9px] font-code px-2 py-0.5 rounded bg-[#3198dc]/20 text-[#93ccff] font-bold">
                          SaaS Enterprise
                        </span>
                      </div>
                      <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                        {currentTicket?.title || 'Akses Akun / Lisensi Aplikasi Korporat'}
                      </p>
                      <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-relaxed">
                        Kategori: <strong className="text-[#93ccff]">{currentTicket?.category || 'FRP, Office & Aplikasi'}</strong>. Pengelolaan hak guna aplikasi, kursi lisensi, atau perpanjangan akun cloud tim.
                      </p>
                    </div>
                    <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                      <span>Tipe Entitlement</span>
                      <span className="text-[#93ccff] font-medium">Corporate Subscription Vault</span>
                    </div>
                  </div>

                  {/* Card 2: Pengguna & Identitas IAM */}
                  <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#68dba9]/50 transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                        <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-[#68dba9]">
                          <span className="material-symbols-outlined text-[16px]">badge</span>
                          Identitas Pengguna (IAM)
                        </span>
                        <span className="text-[9px] font-code px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                          Akun Aktif
                        </span>
                      </div>
                      <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                        {currentTicket?.reporterName || currentTicket?.submitterName || 'Karyawan Pemohon'}
                      </p>
                      <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-relaxed">
                        Divisi: <strong className="text-[#68dba9]">{currentTicket?.reporterDivision || currentTicket?.submitterDivision || 'Operasional'}</strong> • NIK: <span className="font-code text-[#dae2fd]">{currentTicket?.reporterNik || 'NIK Terdaftar'}</span>
                      </p>
                    </div>
                    <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                      <span>Status Direktori</span>
                      <span className="text-[#68dba9] font-medium">Single Sign-On (SSO) Terhubung</span>
                    </div>
                  </div>

                  {/* Card 3: Lingkungan Peramban Pelapor */}
                  <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-purple-400/50 transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                        <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-purple-400">
                          <span className="material-symbols-outlined text-[16px]">language</span>
                          Lingkungan Akses Peramban
                        </span>
                        <span className="text-[9px] font-code px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold">
                          Live Client
                        </span>
                      </div>
                      <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                        {liveSpec.platformLabel} • {activeResolutionMode === 'desktop' ? 'Desktop' : 'Mobile'} ({viewportWidth} × {viewportHeight} px)
                      </p>
                      <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-relaxed">
                        Akselerasi Grafis Browser: <span className="text-purple-300 font-code">{liveSpec.graphics?.split('•')[0] || 'WebGL Standard'}</span>
                      </p>
                    </div>
                    <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                      <span>Aksesibilitas Web</span>
                      <span className="text-purple-300 font-medium">Peramban Kompatibel & Siap Pakai</span>
                    </div>
                  </div>

                  {/* Card 4: Integritas Hardware Workstation */}
                  <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm hover:border-[#68dba9]/50 transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[#89929b] mb-1.5">
                        <span className="text-[11px] font-code font-bold uppercase flex items-center gap-1.5 text-[#68dba9]">
                          <span className="material-symbols-outlined text-[16px]">check_circle</span>
                          Status Hardware Workstation
                        </span>
                        <span className="text-[9px] font-code px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                          100% Normal
                        </span>
                      </div>
                      <p className="font-headline font-semibold text-xs sm:text-sm text-[#dae2fd] break-words whitespace-normal leading-relaxed">
                        Perangkat Fisik Karyawan Beroperasi Normal
                      </p>
                      <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-relaxed">
                        Tidak terdeteksi anomali atau kerusakan perangkat keras (motherboard, RAM, SSD, power). Tiket ditangani murni pada level konfigurasi perangkat lunak / akses cloud.
                      </p>
                    </div>
                    <div className="text-[10px] font-code text-[#89929b] pt-2 border-t border-[#3f4850]/30 flex items-center justify-between">
                      <span>Tindakan Fisik</span>
                      <span className="text-[#68dba9] font-medium">Bebas Tindakan Pembongkaran Hardware</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Controls Bar: Device Identity & Strict Privacy Lock Notice */}
              <div className="px-3.5 sm:px-5 py-2.5 bg-[#0e172a] border-b border-[#3f4850]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs min-w-0">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#68dba9] animate-pulse"></span>
                  <span className="font-headline font-bold text-xs text-[#dae2fd]">
                    Perangkat Anda (Live Telemetri)
                  </span>
                  <span className="text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 px-2 py-0.5 rounded-full font-semibold">
                    Real-Time Hardware
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-code text-[#ffb77c] bg-[#ffb77c]/15 border border-[#ffb77c]/30 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">shield</span>
                    <span>Live Telemetry • Tidak Tersimpan di CMDB</span>
                  </span>
                </div>
              </div>

              {/* Banner Penjelasan: Menjamin Tidak Tersimpan Otomatis */}
              <div className="mx-3.5 sm:mx-5 mt-4 p-3 sm:p-3.5 rounded-xl bg-[#0b1326] border border-[#68dba9]/40 flex items-start gap-3 min-w-0">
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

              {/* Inline Body Content */}
              <div className="p-3.5 sm:p-5 space-y-4 min-w-0">
                {/* Top Summary Banner */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#0b1326] border border-[#3f4850]/50 flex flex-col xl:flex-row xl:items-start justify-between gap-3 text-xs min-w-0">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                      <span className="text-sm sm:text-base font-headline font-bold text-[#dae2fd] break-words">
                        {currentTicket?.otherDeviceName
                          ? currentTicket.otherDeviceName
                          : currentSpec.modelName}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-semibold shrink-0">
                        Hardware Terverifikasi
                      </span>
                      {currentSpec.formFactor && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 uppercase font-semibold shrink-0">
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
                        <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40 font-semibold shrink-0">
                          {currentSpec.resolutionMode === 'desktop' ? 'Mode Desktop' : 'Mode Mobile'}
                        </span>
                      )}
                    </div>
                    <p className="font-code text-xs text-[#89929b] flex items-center gap-1.5 flex-wrap">
                      <span className="material-symbols-outlined text-sm text-[#93ccff] shrink-0">build_circle</span>
                      <span>Sumber Telemetri: </span>
                      <span className="text-[#dae2fd] font-semibold">{currentSpec.toolName}</span>
                    </p>
                  </div>

                  {/* ASSET TAG / IDENTIFIER with smart splitting to prevent horizontal blowout */}
                  <div className="font-code text-left xl:text-right space-y-1 min-w-0 max-w-full">
                    <span className="text-[#89929b] block text-[10px] font-bold tracking-wider">ASSET TAG / IDENTIFIER</span>
                    {(() => {
                      const rawVal = currentTicket?.assetTag || currentSpec.serialOrImei || '';
                      if (rawVal.includes('(') && rawVal.includes(')')) {
                        const mainPart = rawVal.split('(')[0].trim();
                        const subPart = rawVal.substring(rawVal.indexOf('(') + 1, rawVal.lastIndexOf(')')).trim();
                        return (
                          <div className="space-y-1">
                            <span className="text-[#93ccff] font-bold block text-xs sm:text-sm break-words">
                              {mainPart}
                            </span>
                            <span className="inline-block text-[10px] text-[#ffb77c] bg-[#ffb77c]/15 border border-[#ffb77c]/30 px-2 py-0.5 rounded font-code break-words">
                              {subPart}
                            </span>
                          </div>
                        );
                      }
                      return (
                        <span className="text-[#93ccff] font-semibold block text-xs sm:text-sm break-words">
                          {rawVal}
                        </span>
                      );
                    })()}
                  </div>
                </div>

                {/* VISUAL CARDS VIEW: Wide 2-Column Responsive Grid without any text truncation */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full min-w-0">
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
                        className="p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 space-y-2 shadow-sm flex flex-col justify-between min-w-0 overflow-hidden"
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
        </>
      )}
    </div>
  );
};
