import React, { useState } from 'react';
import { Ticket } from '../../types/itsm';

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

  const inProgressAndActive = tickets.filter(
    (t) => t.status === 'IN_PROGRESS' || t.status === 'UNDER_VERIFICATION'
  );

  const dynamicSlides = inProgressAndActive.map((t) => ({
    code: t.referenceCode,
    badge: t.priorityLabel,
    status: t.statusLabel,
    title: t.title,
    desc: t.description,
    nodeA: {
      name: t.device,
      icon: t.device.toLowerCase().includes('laptop') || t.device.toLowerCase().includes('pc') ? 'laptop_mac' : t.device.toLowerCase().includes('printer') ? 'print' : t.device.toLowerCase().includes('router') || t.device.toLowerCase().includes('wifi') ? 'router' : 'devices',
    },
    channel: t.currentStepLabel || 'Pengerjaan Spesialis IT Lab',
    nodeB: { name: t.benchStation || 'Lab Klinik IT', icon: 'build' },
    stageLabel: t.currentStepLabel || (t.status === 'UNDER_VERIFICATION' ? 'Tuntas - Menunggu Verifikasi Klien' : `Progres: ${t.progressPercent}%`),
    progress: t.progressPercent,
    tech: `${t.technicianName} (${t.technicianRole})`,
    targetSla: t.slaTargetFormatted || `${t.slaRemainingMinutes || 45} Menit`,
    logs: t.logs.map((l) => ({ time: l.time, tag: l.tag, text: l.message })),
  }));

  const slides = dynamicSlides.length > 0 ? dynamicSlides : [
    {
      code: '#INC-84920',
      badge: 'P1 Kritis',
      status: 'Investigasi Aktif',
      title: 'Koneksi Database SAP S/4HANA Finance Terputus (Timeout 504)',
      desc: 'Cluster instance database gagal merespons request pool batch approval anggaran divisi Finance.',
      nodeA: { name: 'DB-S4-PRD-02', icon: 'dns' },
      channel: 'Port 3389 Failover',
      nodeB: { name: 'VPC Gateway', icon: 'router' },
      stageLabel: 'Tahap 3 dari 5: Investigasi Listener & Socket DB',
      progress: 60,
      tech: 'Dimas Anggara (DBA IT NOC)',
      targetSla: '< 45 Menit',
      logs: [
        { time: '08:35:10', tag: '[SYSTEM]', text: 'Insiden dibuat otomatis via portal mandiri finance (Severity: Critical).' },
        { time: '08:37:42', tag: '[AI-TRIAGE]', text: 'Auto-probe SAP gateway response timeout 504 pada host DB-S4-PRD-02.' },
      ]
    }
  ];

  const safeActiveSlide = Math.min(activeSlide, Math.max(0, slides.length - 1));
  const currentSlideData = slides[safeActiveSlide] || slides[0];

  const filteredTickets = tickets.filter((t) => {
    if (tableFilter === 'in_progress') return t.status === 'IN_PROGRESS';
    if (tableFilter === 'waiting') return t.status === 'UNDER_VERIFICATION' || t.status === 'ON_DESK';
    if (tableFilter === 'resolved') return t.status === 'RESOLVED' || t.status === 'CLOSED';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Status & Shortcuts Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-1">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[#222a3d] border border-[#3f4850]/40 text-[#93ccff]">
            <span className="material-symbols-outlined text-[24px]">confirmation_number</span>
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-headline font-bold text-xl text-[#dae2fd]">Monitoring & Status Tiket IT</h2>
              <span className="bg-[#93000a]/30 text-[#ffb4ab] border border-[#ffb4ab]/30 px-2 py-0.5 rounded text-[11px] font-code font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab] animate-ping"></span>
                1 Tiket Kritis Aktif
              </span>
            </div>
            <p className="font-body text-xs text-[#bfc7d2]">
              Pantau progres penanganan langsung, telemetri perbaikan teknisi real-time, dan status SLA.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenCreateTicket}
            className="flex items-center gap-2 bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white px-3.5 py-2 rounded-lg font-headline text-xs font-bold transition-all shadow-md active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>+ Buat Tiket Baru</span>
          </button>
          <button
            onClick={onRefresh}
            className="flex items-center gap-1.5 bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 px-3 py-2 rounded-lg text-[#dae2fd] text-xs font-label transition-colors"
          >
            <span className="material-symbols-outlined text-[17px] text-[#68dba9]">refresh</span>
            <span>Segarkan Status</span>
          </button>
        </div>
      </div>

      {/* Hero Carousel: Tiket Aktif Sedang Ditangani */}
      <div className="bg-[#171f33] rounded-2xl border border-[#93ccff]/40 shadow-xl p-5 lg:p-6 relative overflow-hidden space-y-5">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-[#3198dc]/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Carousel Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3f4850]/40 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#222a3d] border border-[#93ccff]/30 flex items-center justify-center text-[#93ccff]">
              <span className="material-symbols-outlined text-[19px]">engineering</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">Tiket Aktif Sedang Ditangani</h3>
                <span className="bg-[#25a475]/15 text-[#68dba9] border border-[#68dba9]/30 px-2 py-0.5 rounded-full text-[11px] font-code font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span>
                  3 Penanganan Berjalan
                </span>
              </div>
              <p className="font-body text-xs text-[#89929b]">
                Pantau tahapan teknis, ilustrasi progres, dan logger live real-time teknisi.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-code text-xs text-[#93ccff] bg-[#222a3d] px-2.5 py-1 rounded border border-[#3f4850]/40 font-medium">
              Tiket {activeSlide + 1} dari {slides.length} Sedang Ditangani
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                className="w-8 h-8 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 flex items-center justify-center text-[#dae2fd] hover:text-[#93ccff] transition-colors"
                title="Tiket Sebelumnya"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              <button
                onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
                className="w-8 h-8 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 flex items-center justify-center text-[#dae2fd] hover:text-[#93ccff] transition-colors"
                title="Tiket Selanjutnya"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
          </div>
        </div>

        {/* Slide Content: Left Diagram + Right Logger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Card Diagram & Progress (6 cols) */}
          <div className="lg:col-span-6 bg-[#131b2e] border border-[#3f4850]/40 rounded-xl p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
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
                  <div className="w-12 h-12 rounded-xl bg-[#3198dc]/15 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] shadow-sm">
                    <span className="material-symbols-outlined text-[24px]">{currentSlideData.nodeA.icon}</span>
                  </div>
                  <span className="font-code text-[10px] text-[#89929b] truncate max-w-[100px]">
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
            <button
              onClick={() => alert(`Membuka live chat dengan ${currentSlideData.tech}`)}
              className="flex items-center gap-1.5 bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white px-3 py-1.5 rounded-lg font-headline text-xs font-bold transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-[16px]">chat</span>
              <span>Chat Teknisi Aktif</span>
            </button>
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
                Daftar seluruh laporan gangguan dan permohonan layanan Anda yang tercatat di Klinik IT.
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center bg-[#060e20] border border-[#3f4850]/50 rounded-lg p-0.5 text-xs font-label">
            <button
              onClick={() => setTableFilter('all')}
              className={`px-3 py-1 rounded transition-colors ${
                tableFilter === 'all'
                  ? 'bg-[#222a3d] text-[#93ccff] font-bold shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              Semua Tiket ({tickets.length})
            </button>
            <button
              onClick={() => setTableFilter('in_progress')}
              className={`px-3 py-1 rounded transition-colors flex items-center gap-1.5 ${
                tableFilter === 'in_progress'
                  ? 'bg-[#222a3d] text-[#93ccff] font-bold shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              Sedang Ditangani ({tickets.filter((t) => t.status === 'IN_PROGRESS').length})
              <span className="w-1.5 h-1.5 rounded-full bg-[#93ccff]"></span>
            </button>
            <button
              onClick={() => setTableFilter('waiting')}
              className={`px-3 py-1 rounded transition-colors ${
                tableFilter === 'waiting'
                  ? 'bg-[#222a3d] text-[#93ccff] font-bold shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              Menunggu Karyawan ({tickets.filter((t) => t.status === 'UNDER_VERIFICATION' || t.status === 'ON_DESK').length})
            </button>
            <button
              onClick={() => setTableFilter('resolved')}
              className={`px-3 py-1 rounded transition-colors ${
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
        <div className="overflow-x-auto rounded-xl border border-[#3f4850]/40 bg-[#171f33] shadow-sm">
          <table className="w-full text-left border-collapse font-body text-xs">
            <thead>
              <tr className="bg-[#131b2e] border-b border-[#3f4850]/40 font-code text-[11px] text-[#89929b]">
                <th className="py-3 px-4">NOMOR TIKET</th>
                <th className="py-3 px-4">RINGKASAN MASALAH</th>
                <th className="py-3 px-4">KATEGORI & TANGGAL</th>
                <th className="py-3 px-4">STATUS PENANGANAN</th>
                <th className="py-3 px-4">TEKNISI DITUGASKAN</th>
                <th className="py-3 px-4 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3f4850]/30">
              {filteredTickets.map((t) => (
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
                        className="inline-flex items-center gap-1 bg-[#3198dc]/20 hover:bg-[#3198dc] text-[#93ccff] hover:text-white border border-[#93ccff]/30 px-2.5 py-1 rounded text-[11px] font-headline font-semibold transition-all"
                      >
                        <span className="material-symbols-outlined text-[13px]">visibility</span>
                        <span>Detail</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Operational Footer Bar */}
      <footer className="pt-4 pb-4 border-t border-[#3f4850]/30 flex flex-wrap items-center justify-between text-[#89929b] text-xs font-label gap-4">
        <div className="flex items-center gap-3">
          <span>Klinik IT / IT Labs by Bantu Teman © 2025</span>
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
