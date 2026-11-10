import React, { useState } from 'react';
import { Ticket, DeviceSpecification } from '../../types/itsm';
import { COMPANY_CONFIG } from '../../config/company.config';
import { DeviceSpecificationWidget } from '../common/DeviceSpecificationWidget';
import { getDeviceSpecification } from '../../utils/deviceSpecsHelper';

interface EmployeeDashboardProps {
  tickets: Ticket[];
  onOpenCreateTicket: () => void;
  onSelectTicket: (ticket: Ticket) => void;
  onRefresh: () => void;
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({
  tickets,
  onOpenCreateTicket,
  onSelectTicket,
  onRefresh,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [tableFilter, setTableFilter] = useState<'all' | 'in_progress' | 'waiting' | 'resolved'>('all');
  const [inspectedTicket, setInspectedTicket] = useState<Ticket | null>(null);

  const handleOpenSpec = (t?: Ticket) => {
    if (t) {
      setInspectedTicket(t);
    }
    const el = document.getElementById('device-specs-dashboard-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const inProgressAndActive = tickets.filter(
    (t) => t.status === 'IN_PROGRESS' || t.status === 'UNDER_VERIFICATION' || t.status === 'ON_DESK'
  );

  const dynamicSlides = inProgressAndActive.map((t) => ({
    code: t.referenceCode,
    badge: t.priorityLabel,
    status: t.statusLabel,
    title: t.title,
    desc: t.description,
    nodeA: {
      name: t.otherDeviceName ? t.otherDeviceName : t.device,
      icon: t.targetDeviceType === 'other_device'
        ? 'devices_other'
        : t.targetDeviceType === 'non_device_service'
        ? 'cloud_done'
        : t.device.toLowerCase().includes('laptop') || t.device.toLowerCase().includes('pc')
        ? 'laptop_mac'
        : t.device.toLowerCase().includes('printer')
        ? 'print'
        : t.device.toLowerCase().includes('router') || t.device.toLowerCase().includes('wifi')
        ? 'router'
        : 'devices',
      contextBadge: t.targetDeviceType === 'other_device'
        ? 'Perangkat Lain'
        : t.targetDeviceType === 'personal_byod'
        ? 'BYOD Pribadi'
        : t.targetDeviceType === 'non_device_service'
        ? 'Layanan Sistem'
        : 'Aset Dinas',
    },
    channel: t.status === 'ON_DESK'
      ? 'Antrean Masuk On-Desk (Menunggu Triage Meja IT)'
      : (t.currentStepLabel || 'Pengerjaan Spesialis IT Lab'),
    nodeB: {
      name: t.benchStation || 'Lab IT Labs',
      icon: t.status === 'ON_DESK' ? 'desk' : 'build'
    },
    stageLabel: t.status === 'ON_DESK'
      ? 'Tiket Diterima - Menunggu Triage & Alokasi Teknisi'
      : (t.currentStepLabel || (t.status === 'UNDER_VERIFICATION' ? 'Tuntas - Menunggu Verifikasi Klien' : `Progres: ${t.progressPercent}%`)),
    progress: t.status === 'ON_DESK' ? 10 : t.progressPercent,
    tech: t.status === 'ON_DESK' ? 'Menunggu Penugasan Staf IT' : `${t.technicianName} (${t.technicianRole})`,
    targetSla: t.slaTargetFormatted || `${t.slaRemainingMinutes || 45} Menit`,
    logs: t.logs.map((l) => ({ time: l.time, tag: l.tag, text: l.message })),
  }));

  const slides = dynamicSlides;
  const safeActiveSlide = Math.min(activeSlide, Math.max(0, slides.length - 1));
  const currentSlideData = slides[safeActiveSlide];

  const criticalActiveCount = tickets.filter(
    (t) => (t.status === 'IN_PROGRESS' || t.status === 'ON_DESK') && t.priority === 'P1'
  ).length;

  const filteredTickets = tickets.filter((t) => {
    if (tableFilter === 'in_progress') return t.status === 'IN_PROGRESS';
    if (tableFilter === 'waiting') return t.status === 'UNDER_VERIFICATION' || t.status === 'ON_DESK';
    if (tableFilter === 'resolved') return t.status === 'RESOLVED' || t.status === 'CLOSED';
    return true;
  });

  return (
    <div className="space-y-3.5 sm:space-y-6 w-full max-w-full min-w-0">
      {/* INLINE TELEMETRY & DEVICE SPECIFICATION WIDGET (DI ATAS MONITORING & STATUS TIKET IT) */}
      <div id="device-specs-dashboard-section" className="pt-0.5 sm:pt-1">
        <DeviceSpecificationWidget
          currentTicket={inspectedTicket || (inProgressAndActive.length > 0 ? inProgressAndActive[safeActiveSlide] : null)}
          title="Telemetri & Spesifikasi Perangkat Karyawan"
          subtitle="Data spesifikasi teknis dan diagnostik hardware terintegrasi langsung di dashboard tanpa overlay pop-up."
          collapsible={true}
          defaultExpanded={true}
        />
      </div>

      {/* Top Status & Shortcuts Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 pb-0.5 sm:pb-1">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-[#222a3d] border border-[#3f4850]/40 text-[#93ccff]">
            <span className="material-symbols-outlined text-[20px] sm:text-[24px]">confirmation_number</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-headline font-bold text-base sm:text-xl text-[#dae2fd]">Monitoring & Status Tiket IT</h2>
              {criticalActiveCount > 0 ? (
                <span className="bg-[#93000a]/30 text-[#ffb4ab] border border-[#ffb4ab]/30 px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-code font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab] animate-ping"></span>
                  {criticalActiveCount} Tiket Kritis Aktif
                </span>
              ) : (
                <span className="bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-code font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span>
                  Semua Sistem Normal
                </span>
              )}
            </div>
            <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2]">
              Pantau progres penanganan langsung, telemetri perbaikan teknisi real-time, dan status SLA.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenCreateTicket}
            className="flex items-center gap-1.5 sm:gap-2 bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg font-headline text-[11px] sm:text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] sm:text-[18px]">add_circle</span>
            <span>+ Buat Tiket Baru</span>
          </button>
          <button
            onClick={onRefresh}
            className="flex items-center gap-1 sm:gap-1.5 bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg text-[#dae2fd] text-[11px] sm:text-xs font-label transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-[17px] text-[#68dba9]">refresh</span>
            <span>Segarkan Status</span>
          </button>
        </div>
      </div>

      {/* Hero Carousel: Tiket Aktif Sedang Ditangani or Empty State */}
      {dynamicSlides.length === 0 ? (
        <div className="bg-[#171f33] rounded-xl sm:rounded-2xl border border-[#3f4850]/40 p-5 sm:p-8 text-center space-y-3 sm:space-y-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-[#3198dc]/15 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] mx-auto shadow-sm">
            <span className="material-symbols-outlined text-2xl sm:text-3xl">task_alt</span>
          </div>
          <div className="space-y-1">
            <h3 className="font-headline font-bold text-base sm:text-lg text-[#dae2fd]">
              Tidak Ada Tiket yang Sedang Aktif Ditangani
            </h3>
            <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] max-w-md mx-auto">
              Database mock telah dibersihkan. Buat tiket baru melalui tombol di bawah untuk menguji alur triage otomatis, monitoring telemetri, dan workbench teknisi.
            </p>
          </div>
          <div className="pt-1 sm:pt-2">
            <button
              onClick={onOpenCreateTicket}
              className="inline-flex items-center gap-2 bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] hover:text-white px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-headline text-[11px] sm:text-xs font-bold transition-all shadow-md active:scale-95"
            >
              <span className="material-symbols-outlined text-sm">add_circle</span>
              <span>+ Buat Tiket Pertama Saya</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[#171f33] rounded-xl sm:rounded-2xl border border-[#93ccff]/40 shadow-xl p-3.5 sm:p-5 lg:p-6 relative overflow-hidden space-y-3.5 sm:space-y-5">
          <div className="absolute -right-16 -top-16 w-64 h-64 bg-[#3198dc]/10 rounded-full blur-3xl pointer-events-none"></div>

          {/* Carousel Header */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 border-b border-[#3f4850]/40 pb-2.5 sm:pb-3">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#222a3d] border border-[#93ccff]/30 flex items-center justify-center text-[#93ccff]">
                <span className="material-symbols-outlined text-[17px] sm:text-[19px]">engineering</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <h3 className="font-headline font-bold text-xs sm:text-sm text-[#dae2fd]">Tiket Aktif Sedang Ditangani</h3>
                  <span className="bg-[#25a475]/15 text-[#68dba9] border border-[#68dba9]/30 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-code font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span>
                    {dynamicSlides.length} Berjalan
                  </span>
                </div>
                <p className="font-body text-[11px] sm:text-xs text-[#89929b]">
                  Pantau tahapan teknis, ilustrasi progres, dan logger live real-time teknisi.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <span className="font-code text-[11px] sm:text-xs text-[#93ccff] bg-[#222a3d] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded border border-[#3f4850]/40 font-medium">
                {activeSlide + 1} / {slides.length}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 flex items-center justify-center text-[#dae2fd] hover:text-[#93ccff] transition-colors"
                  title="Tiket Sebelumnya"
                >
                  <span className="material-symbols-outlined text-[16px] sm:text-[18px]">chevron_left</span>
                </button>
                <button
                  onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 flex items-center justify-center text-[#dae2fd] hover:text-[#93ccff] transition-colors"
                  title="Tiket Selanjutnya"
                >
                  <span className="material-symbols-outlined text-[16px] sm:text-[18px]">chevron_right</span>
                </button>
              </div>
            </div>
          </div>

          {/* Slide Content: Left Diagram + Right Logger */}
          {currentSlideData && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
              {/* Left: Card Diagram & Progress (6 cols) */}
              <div className="lg:col-span-6 bg-[#131b2e] border border-[#3f4850]/40 rounded-lg sm:rounded-xl p-3 sm:p-4 flex flex-col justify-between space-y-3 sm:space-y-4">
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="font-code text-xs text-[#93ccff] bg-[#93ccff]/15 border border-[#93ccff]/30 px-2 py-0.5 rounded font-bold">
                      {currentSlideData.code}
                    </span>
                    <span className="bg-[#93000a]/30 text-[#ffb4ab] border border-[#ffb4ab]/30 font-label text-xs px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">priority_high</span>
                      {currentSlideData.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#222a3d] border border-[#3f4850]/40 font-code text-[11px] text-[#68dba9]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span>
                      {currentSlideData.status}
                    </span>
                  </div>
                  <h4 className="font-headline font-bold text-sm text-[#dae2fd]">{currentSlideData.title}</h4>
                  <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">{currentSlideData.desc}</p>
                </div>

                {/* Diagnostic Topology Flow Graphic */}
                <div className="bg-[#060e20]/90 border border-[#3f4850]/40 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-3 py-2 px-1 relative">
                    {/* Node A */}
                    <div className="flex flex-col items-center gap-1 text-center">
                      <span className="text-[9px] font-code px-1.5 py-0.2 rounded font-bold bg-[#222a3d] border border-[#3f4850]/50 text-[#bfc7d2]">
                        {currentSlideData.nodeA.contextBadge}
                      </span>
                      <div className="w-12 h-12 rounded-xl bg-[#3198dc]/15 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] shadow-sm">
                        <span className="material-symbols-outlined text-[24px]">{currentSlideData.nodeA.icon}</span>
                      </div>
                      <span className="font-code text-[10px] text-[#dae2fd] truncate max-w-[110px] font-medium" title={currentSlideData.nodeA.name}>
                        {currentSlideData.nodeA.name}
                      </span>
                    </div>

                    {/* Connecting Bus Line */}
                    <div className="flex-1 flex flex-col items-center px-2">
                      <div className="flex items-center gap-1 text-[#68dba9] font-code text-[11px] font-semibold mb-1">
                        <span className="material-symbols-outlined text-[15px] animate-pulse">lan</span>
                        <span>{currentSlideData.channel}</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#222a3d] rounded-full overflow-hidden relative">
                        <div
                          className="bg-gradient-to-r from-[#3198dc] to-[#68dba9] h-full rounded-full transition-all duration-500"
                          style={{ width: `${currentSlideData.progress}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Node B */}
                    <div className="flex flex-col items-center gap-1 text-center">
                      <div className="w-12 h-12 rounded-xl bg-[#25a475]/15 border border-[#68dba9]/40 flex items-center justify-center text-[#68dba9] shadow-sm">
                        <span className="material-symbols-outlined text-[24px]">{currentSlideData.nodeB.icon}</span>
                      </div>
                      <span className="font-code text-[10px] text-[#68dba9] font-semibold truncate max-w-[100px]">
                        {currentSlideData.nodeB.name}
                      </span>
                    </div>
                  </div>

                  {/* Progress Stepper & Technician Info */}
                  <div className="space-y-1.5 border-t border-[#3f4850]/30 pt-2.5">
                    <div className="flex items-center justify-between font-label text-xs">
                      <span className="text-[#dae2fd] font-semibold flex items-center gap-1.5 truncate">
                        <span className="material-symbols-outlined text-[#93ccff] text-[15px]">route</span>
                        {currentSlideData.stageLabel}
                      </span>
                      <span className="font-code text-xs text-[#68dba9] font-bold shrink-0">
                        {currentSlideData.progress}% Selesai
                      </span>
                    </div>
                    <div className="w-full bg-[#2d3449] h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-[#93ccff] to-[#68dba9] h-full rounded-full transition-all duration-300"
                        style={{ width: `${currentSlideData.progress}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between text-[#89929b] font-code text-[11px] pt-0.5">
                      <span>Teknisi: {currentSlideData.tech}</span>
                      <span className="text-[#93ccff] font-medium">{currentSlideData.targetSla}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Live Telemetry Logger (6 cols) */}
              <div className="lg:col-span-6 bg-[#060e20] border border-[#3f4850]/40 rounded-xl p-4 flex flex-col justify-between space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-[#3f4850]/30">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#68dba9] pulse-dot"></span>
                    <span className="font-code text-xs text-[#dae2fd] font-bold uppercase tracking-wider">
                      Live Telemetry & Logger Penanganan
                    </span>
                  </div>
                  <span className="font-code text-[10px] text-[#89929b]">Stream: NOC Gateway</span>
                </div>

                {/* Terminal Log Stream */}
                <div className="font-code text-[12px] space-y-2 h-56 overflow-y-auto pr-1">
                  {currentSlideData.logs.map((log, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-2 ${
                        log.tag === '[LIVE NOW]'
                          ? 'text-[#68dba9] bg-[#25a475]/10 p-2 rounded border border-[#68dba9]/30'
                          : 'text-[#89929b]'
                      }`}
                    >
                      <span className="text-[#3f4850] select-none shrink-0 font-mono">{log.time}</span>
                      <span
                        className={`font-bold shrink-0 ${
                          log.tag === '[SYSTEM]'
                            ? 'text-[#93ccff]'
                            : log.tag === '[AI-TRIAGE]'
                            ? 'text-[#68dba9]'
                            : log.tag === '[DISPATCH]'
                            ? 'text-[#c0c1ff]'
                            : log.tag === '[TEKNISI]'
                            ? 'text-[#93ccff]'
                            : 'text-[#68dba9]'
                        }`}
                      >
                        {log.tag}
                      </span>
                      <span className={log.tag === '[LIVE NOW]' ? 'text-[#dae2fd] font-medium' : ''}>{log.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Carousel Pagination & Quick Action */}
          <div className="flex items-center justify-between pt-2 border-t border-[#3f4850]/30">
            <div className="flex items-center gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSlide(i)}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    activeSlide === i ? 'w-6 bg-[#93ccff]' : 'w-2 bg-[#2d3449] hover:bg-[#89929b]'
                  }`}
                  title={`Lihat Tiket ${slides[i].code}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {currentSlideData && (
                <button
                  onClick={() => alert(`Membuka live chat dengan ${currentSlideData.tech}`)}
                  className="flex items-center gap-1.5 bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white px-3 py-1.5 rounded-lg font-headline text-xs font-bold transition-all shadow-sm"
                >
                  <span className="material-symbols-outlined text-[16px]">chat</span>
                  <span>Chat Teknisi Aktif</span>
                </button>
              )}
              <button
                onClick={() => alert('Logger berhasil disinkronisasi ke telemetry server terkini.')}
                className="flex items-center gap-1.5 bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 px-3 py-1.5 rounded-lg text-[#dae2fd] font-code text-xs transition-all"
              >
                <span className="material-symbols-outlined text-[16px] text-[#68dba9]">sync</span>
                <span>Sinkronisasi Logger</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Table: Tiket Saya */}
      <section className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#222a3d] border border-[#3f4850]/40 flex items-center justify-center text-[#93ccff]">
              <span className="material-symbols-outlined text-[18px]">confirmation_number</span>
            </div>
            <div>
              <h3 className="font-headline font-bold text-lg text-[#dae2fd]">Tiket Saya</h3>
              <p className="font-body text-xs text-[#bfc7d2]">
                Daftar seluruh laporan gangguan dan permohonan layanan Anda yang tercatat di IT Labs.
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center bg-[#060e20] border border-[#3f4850]/50 rounded-lg p-0.5 text-xs font-label max-w-full overflow-x-auto no-scrollbar scrollbar-none py-1 min-w-0">
            <button
              onClick={() => setTableFilter('all')}
              className={`px-3 py-1 rounded transition-colors shrink-0 whitespace-nowrap ${
                tableFilter === 'all'
                  ? 'bg-[#222a3d] text-[#93ccff] font-bold shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              Semua Tiket ({tickets.length})
            </button>
            <button
              onClick={() => setTableFilter('in_progress')}
              className={`px-3 py-1 rounded transition-colors shrink-0 whitespace-nowrap ${
                tableFilter === 'in_progress'
                  ? 'bg-[#222a3d] text-[#93ccff] font-bold shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              Sedang Ditangani ({tickets.filter((t) => t.status === 'IN_PROGRESS').length})
            </button>
            <button
              onClick={() => setTableFilter('waiting')}
              className={`px-3 py-1 rounded transition-colors shrink-0 whitespace-nowrap ${
                tableFilter === 'waiting'
                  ? 'bg-[#222a3d] text-[#93ccff] font-bold shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              Menunggu Karyawan ({tickets.filter((t) => t.status === 'UNDER_VERIFICATION' || t.status === 'ON_DESK').length})
            </button>
            <button
              onClick={() => setTableFilter('resolved')}
              className={`px-3 py-1 rounded transition-colors shrink-0 whitespace-nowrap ${
                tableFilter === 'resolved'
                  ? 'bg-[#222a3d] text-[#93ccff] font-bold shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              Selesai ({tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length})
            </button>
          </div>
        </div>

        {/* Tickets Table */}
        <div className="w-full max-w-full overflow-x-auto rounded-xl border border-[#3f4850]/40 bg-[#171f33] shadow-sm">
          <table className="w-full min-w-[700px] text-left border-collapse font-body text-xs">
            <thead>
              <tr className="bg-[#131b2e] border-b border-[#3f4850]/40 font-code text-[11px] text-[#89929b]">
                <th className="py-3 px-4">NOMOR TIKET</th>
                <th className="py-3 px-4">RINGKASAN MASALAH</th>
                <th className="py-3 px-4">PERANGKAT & DIAGNOSTIK</th>
                <th className="py-3 px-4">KATEGORI & TANGGAL</th>
                <th className="py-3 px-4">STATUS PENANGANAN</th>
                <th className="py-3 px-4">TEKNISI DITUGASKAN</th>
                <th className="py-3 px-4 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3f4850]/30">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#89929b]">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <span className="material-symbols-outlined text-3xl text-[#3f4850]">inbox</span>
                      <p className="text-xs text-[#bfc7d2] font-medium">Belum ada tiket yang terdaftar.</p>
                      <p className="text-[11px] text-[#89929b]">Klik "+ Buat Tiket Baru" di atas untuk memulai simulasi pengujian dengan input Anda sendiri.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => (
                <tr
                  key={t.id}
                  className="hover:bg-[#222a3d]/50 transition-colors group cursor-pointer"
                  onClick={() => onSelectTicket(t)}
                >
                  <td className="py-3.5 px-4 font-code text-xs font-semibold text-[#93ccff]">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`material-symbols-outlined text-[15px] ${
                          t.priority === 'P1' ? 'text-[#ffb4ab]' : 'text-[#68dba9]'
                        }`}
                      >
                        {t.priority === 'P1' ? 'error' : 'schedule'}
                      </span>
                      <span>{t.referenceCode}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-headline font-semibold text-[#dae2fd] text-xs group-hover:text-[#93ccff] transition-colors">
                      {t.title}
                    </div>
                    <div
                      className={`text-[11px] ${
                        t.priority === 'P1' ? 'text-[#ffb4ab]' : 'text-[#89929b]'
                      }`}
                    >
                      Prioritas: {t.priorityLabel} • SLA {t.slaTargetMinutes}m
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    {/* Device Ownership / Target Type Chip */}
                    {t.targetDeviceType === 'other_device' ? (
                      <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40 mb-1">
                        Perangkat Lain
                      </span>
                    ) : t.targetDeviceType === 'personal_byod' ? (
                      <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#d0bcff]/20 text-[#d0bcff] border border-[#d0bcff]/40 mb-1">
                        Laptop Pribadi (BYOD)
                      </span>
                    ) : t.targetDeviceType === 'non_device_service' ? (
                      <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#4edea3]/20 text-[#4edea3] border border-[#4edea3]/40 mb-1">
                        Layanan Sistem
                      </span>
                    ) : (
                      <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#82d3ff]/15 text-[#82d3ff] border border-[#82d3ff]/30 mb-1">
                        Aset Kantor
                      </span>
                    )}
                    <div className="text-xs text-[#dae2fd] font-medium truncate max-w-[170px]">
                      {t.otherDeviceName ? t.otherDeviceName : t.device}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="font-code text-[10px] text-[#89929b] bg-[#222a3d] px-1.5 py-0.5 rounded border border-[#3f4850]/40">
                        {t.assetTag}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenSpec(t);
                        }}
                        className="inline-flex items-center gap-0.5 text-[10px] font-code text-[#93ccff] hover:underline bg-[#3198dc]/15 px-1.5 py-0.5 rounded border border-[#93ccff]/30 cursor-pointer"
                        title="Buka Diagnostik Hardware (DxDiag / CPU-Z / System Info / Neofetch)"
                      >
                        <span className="material-symbols-outlined text-[11px]">memory</span>
                        <span>{t.deviceSpecs?.toolName.split(' ')[0] || (t.device.toLowerCase().includes('android') ? 'CPU-Z' : t.device.toLowerCase().includes('mac') || t.device.toLowerCase().includes('apple') ? 'Mac' : t.device.toLowerCase().includes('iphone') ? 'iOS' : t.device.toLowerCase().includes('linux') ? 'Linux' : 'DxDiag')}</span>
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="text-xs text-[#dae2fd] font-medium">{t.category}</div>
                    <div className="font-code text-[10px] text-[#89929b]">{t.createdAt}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-label font-semibold border ${
                        t.status === 'IN_PROGRESS'
                          ? 'bg-[#3198dc]/15 text-[#93ccff] border-[#93ccff]/30'
                          : t.status === 'ON_DESK'
                          ? 'bg-[#3131c0]/20 text-[#c0c1ff] border-[#c0c1ff]/30'
                          : 'bg-[#25a475]/15 text-[#68dba9] border-[#68dba9]/30'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          t.status === 'IN_PROGRESS'
                            ? 'bg-[#93ccff] pulse-dot'
                            : t.status === 'ON_DESK'
                            ? 'bg-[#c0c1ff]'
                            : 'bg-[#68dba9]'
                        }`}
                      ></span>
                      {t.statusLabel}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#222a3d] border border-[#3f4850]/60 flex items-center justify-center font-bold text-[11px] text-[#93ccff]">
                        {t.technicianAvatar || 'IT'}
                      </div>
                      <div>
                        <div className="font-label text-xs text-[#dae2fd] font-semibold">{t.technicianName}</div>
                        <div className="font-code text-[10px] text-[#89929b]">{t.technicianRole}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onSelectTicket(t)}
                        className="inline-flex items-center gap-1 bg-[#3198dc]/20 hover:bg-[#3198dc] text-[#93ccff] hover:text-white border border-[#93ccff]/30 px-2.5 py-1 rounded text-[11px] font-headline font-semibold transition-all cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[13px]">visibility</span>
                        <span>Detail</span>
                      </button>
                    </div>
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Operational Footer Bar */}
      <footer className="pt-4 pb-4 border-t border-[#3f4850]/30 flex flex-wrap items-center justify-between text-[#89929b] text-xs font-label gap-4">
        <div className="flex items-center gap-3">
          <span>{COMPANY_CONFIG.brand.name} {COMPANY_CONFIG.brand.tagline} © {COMPANY_CONFIG.brand.copyrightYear}</span>
          <span>•</span>
          <a href="#sop" className="hover:text-[#93ccff] transition-colors">Kebijakan Privasi Korporat</a>
          <span>•</span>
          <a href="#sop" className="hover:text-[#93ccff] transition-colors">Standar Operasional Prosedur (SOP) ITSM</a>
        </div>
        <div className="flex items-center gap-3 font-code text-[11px]">
          <span>Telemetry Latency: <strong className="text-[#68dba9]">14ms</strong></span>
          <span>|</span>
          <span>Cluster: <strong className="text-[#93ccff]">JKT-DC2-PROD</strong></span>
        </div>
      </footer>
    </div>
  );
};
