import React, { useState, useEffect } from 'react';
import { Ticket, WorkflowStep } from '../../types/itsm';
import { getTicketWorkflow, getTicketRCA } from '../../utils/workflowEngine';
import { DeviceSpecificationModal } from '../common/DeviceSpecificationModal';
import { getDeviceSpecification } from '../../utils/deviceSpecsHelper';

interface TechnicianOnDeskPlannerProps {
  ticket: Ticket | null;
  onApproveWorkflow: (ticketToApprove?: Ticket) => void;
  onRejectWorkflow: () => void;
  onSelectTicket: (ticket: Ticket) => void;
  availableTickets: Ticket[];
}

export const TechnicianOnDeskPlanner: React.FC<TechnicianOnDeskPlannerProps> = ({
  ticket,
  onApproveWorkflow,
  onRejectWorkflow,
  onSelectTicket,
  availableTickets,
}) => {
  if (!ticket) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        <div className="p-12 rounded-2xl bg-[#171f33] border border-[#3f4850]/40 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#3198dc]/15 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] mx-auto shadow-sm">
            <span className="material-symbols-outlined text-3xl">inbox</span>
          </div>
          <div className="space-y-1">
            <h3 className="font-headline font-bold text-lg text-[#dae2fd]">
              Belum Ada Tiket dalam Antrean On-Desk
            </h3>
            <p className="font-body text-xs text-[#bfc7d2] max-w-md mx-auto">
              Database mock telah dibersihkan. Tiket baru yang dilaporkan oleh karyawan akan masuk ke antrean ini untuk pemeriksaan RCA dan persetujuan SOP rencana langkah kerja.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currentRca = getTicketRCA(ticket);
  const [steps, setSteps] = useState<WorkflowStep[]>(() =>
    ticket.workflowSteps && ticket.workflowSteps.length > 0 ? ticket.workflowSteps : getTicketWorkflow(ticket)
  );
  const [isCompliantConfirmed, setIsCompliantConfirmed] = useState(true);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [showSpecsModal, setShowSpecsModal] = useState(false);

  // Sync steps and RCA whenever selected ticket changes
  useEffect(() => {
    setSteps(ticket.workflowSteps && ticket.workflowSteps.length > 0 ? ticket.workflowSteps : getTicketWorkflow(ticket));
  }, [ticket.id, ticket.workflowSteps]);

  // Filter all ON_DESK tickets. Ensure the selected ticket is included.
  const onDeskTickets = availableTickets.filter((t) => t.status === 'ON_DESK');
  const displayTickets = onDeskTickets.some((t) => t.id === ticket.id)
    ? onDeskTickets
    : [ticket, ...onDeskTickets];

  const handleRegenerateWorkflow = () => {
    setIsRegenerating(true);
    setTimeout(() => {
      const regeneratedSteps = getTicketWorkflow(ticket);
      setSteps(regeneratedSteps);
      setIsRegenerating(false);
      setFeedbackToast(`Alur workflow AI berhasil diregenerasi secara presisi untuk tiket ${ticket.referenceCode}!`);
      setTimeout(() => setFeedbackToast(null), 3500);
    }, 600);
  };

  const handleAddStep = () => {
    const newStepNum = steps.length + 1;
    const newStep: WorkflowStep = {
      stepNumber: newStepNum,
      title: 'Langkah Verifikasi Tambahan',
      description: 'Langkah pengujian tambahan dimasukkan secara manual oleh teknisi on-duty.',
      type: 'Manual Check',
      status: 'PENDING',
      estimatedMinutes: 3,
      risk: 'Rendah',
      targetHost: ticket.assetTag || 'Workstation Client',
    };
    setSteps([...steps, newStep]);
  };

  const handleDeleteStep = (stepNum: number) => {
    setSteps(steps.filter((s) => s.stepNumber !== stepNum));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header & SLA Mission Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#3f4850]/40">
        <div>
          <div className="flex items-center space-x-2 text-[#89929b] font-code text-xs mb-1">
            <span>Workspace Teknisi</span>
            <span>/</span>
            <span>Tiket On Desk</span>
            <span>/</span>
            <span className="font-code text-[#93ccff] font-bold bg-[#3198dc]/15 px-1.5 py-0.5 rounded border border-[#93ccff]/30">
              {ticket.referenceCode}
            </span>
          </div>
          <h2 className="font-headline font-bold text-xl lg:text-2xl text-[#dae2fd] tracking-tight">
            Tinjauan Tiket Masuk & Pembuatan Workflow AI Penanganan
          </h2>
        </div>

        {/* SLA Countdown Banner */}
        <div className="flex items-center space-x-3 bg-[#93000a]/20 border border-[#ffb4ab]/40 px-4 py-2.5 rounded-xl shadow-lg">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#93000a]/40 text-[#ffb4ab]">
            <span className="material-symbols-outlined text-xl animate-pulse">timer</span>
          </div>
          <div>
            <div className="font-code text-[10px] text-[#ffb4ab] uppercase font-bold tracking-wider">
              SLA Target Resolution
            </div>
            <div className="font-headline text-base font-bold text-[#ffb4ab] font-code flex items-center space-x-1.5">
              <span>{ticket.slaTargetFormatted}</span>
              <span className="text-xs font-normal text-[#bfc7d2] font-body">({ticket.priorityLabel})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Ticket Selector Carousel (Semua Tiket On Desk) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-[#93ccff] text-base">view_carousel</span>
            <span className="font-headline font-bold text-xs uppercase tracking-wider text-[#dae2fd]">
              Carousel Tiket Aktif & Konteks Penanganan
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30 font-semibold">
              {displayTickets.length} Tiket On Desk
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <span className="hidden md:inline font-body text-xs text-[#89929b]">
              Klik kartu tiket untuk meninjau detail dan merancang workflow
            </span>
          </div>
        </div>

        {/* Carousel Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {displayTickets.slice(0, 6).map((c) => {
            const isSelected = c.id === ticket.id;
            const priorityClass =
              c.priority === 'P1'
                ? 'bg-[#93000a]/40 text-[#ffb4ab] border border-[#ffb4ab]/50'
                : c.priority === 'P2'
                ? 'bg-[#3131c0]/20 text-[#c0c1ff] border border-[#c0c1ff]/30'
                : 'bg-[#222a3d] text-[#bfc7d2] border border-[#3f4850]/50';

            return (
              <div
                key={c.id}
                onClick={() => onSelectTicket(c)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 relative ${
                  isSelected
                    ? 'border-2 border-[#93ccff] bg-[#171f33] shadow-lg ring-1 ring-[#93ccff]/40'
                    : 'border-[#3f4850]/40 bg-[#131b2e]/70 hover:border-[#89929b] opacity-80 hover:opacity-100'
                }`}
              >
                {isSelected && (
                  <div className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full bg-[#93ccff] text-[#003351] font-code text-[10px] font-bold uppercase tracking-wider shadow-sm flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#003351] animate-ping"></span>
                    <span>Sedang Ditinjau</span>
                  </div>
                )}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-code text-xs font-bold text-[#93ccff]">{c.referenceCode}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-label font-bold ${priorityClass}`}>
                      {c.priorityLabel}
                    </span>
                  </div>
                  <h4 className="font-headline font-bold text-xs text-[#dae2fd] line-clamp-1">{c.title}</h4>
                </div>

                <div className="pt-2 border-t border-[#3f4850]/30 flex items-center justify-between font-body text-xs text-[#89929b]">
                  <span className="truncate max-w-[140px]">{c.submitterName}</span>
                  <span className="font-code text-[11px] text-[#ffb4ab] font-bold shrink-0">{c.slaTargetFormatted}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ROW 1: Triage Overview (7 cols left + 5 cols right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Incoming Ticket Details */}
        <div className="lg:col-span-7 bg-[#171f33]/90 border border-[#3f4850]/50 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center space-x-2">
              <span
                className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded font-label text-xs font-bold ${
                  ticket.priority === 'P1'
                    ? 'bg-[#93000a]/30 border border-[#ffb4ab]/50 text-[#ffb4ab]'
                    : ticket.priority === 'P2'
                    ? 'bg-[#3131c0]/20 border border-[#c0c1ff]/40 text-[#c0c1ff]'
                    : 'bg-[#222a3d] border border-[#3f4850]/50 text-[#bfc7d2]'
                }`}
              >
                {ticket.priority === 'P1' && <span className="w-2 h-2 rounded-full bg-[#ffb4ab] animate-ping mr-1"></span>}
                {ticket.priorityLabel}
              </span>
              <span className="px-2 py-1 rounded bg-[#222a3d] border border-[#3f4850]/40 font-code text-xs text-[#bfc7d2]">
                Waktu Masuk: {ticket.createdAt}
              </span>
            </div>
            <span className="font-code text-xs text-[#89929b]">Kategori: {ticket.category}</span>
          </div>

          <div>
            <h3 className="font-headline font-bold text-base text-[#93ccff] mb-2.5">
              "{ticket.title}"
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-[#060e20]/80 rounded-xl border border-[#3f4850]/30 font-body text-xs">
              <div>
                <span className="block text-[#89929b] text-[10px] uppercase font-semibold">Pelapor (Klien)</span>
                <span className="font-semibold text-[#dae2fd]">{ticket.submitterName}</span>
                <span className="block text-[11px] text-[#bfc7d2]">{ticket.submitterDivision}</span>
              </div>
              <div>
                <span className="block text-[#89929b] text-[10px] uppercase font-semibold">Identitas Pegawai</span>
                <span className="font-code text-[#93ccff]">NIK: {ticket.submitterNik}</span>
                <span className="block text-[11px] text-[#68dba9]">Status: Akun Aktif</span>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="block text-[#89929b] text-[10px] uppercase font-semibold">Unit Target</span>
                  <button
                    type="button"
                    onClick={() => setShowSpecsModal(true)}
                    className="text-[10px] text-[#93ccff] hover:underline flex items-center gap-0.5 font-code cursor-pointer"
                    title="Buka Diagnostik Hardware (DxDiag / CPU-Z / Specs)"
                  >
                    <span className="material-symbols-outlined text-[13px]">memory</span>
                    Specs
                  </button>
                </div>
                <span className="font-code text-[#dae2fd] truncate block font-medium">{ticket.device}</span>
                <div className="flex items-center gap-1.5 mt-1">
                  {ticket.isOtherDevice || ticket.ownership?.toLowerCase().includes('perangkat lain') || ticket.ownership?.toLowerCase().includes('bersama') ? (
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#ffb74d]/20 text-[#ffb74d] border border-[#ffb74d]/40 font-bold">
                      Perangkat Lain / Bersama
                    </span>
                  ) : ticket.isNonDeviceService || ticket.ownership?.toLowerCase().includes('non-perangkat') ? (
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold">
                      Layanan Sistem (Bukan Laptop)
                    </span>
                  ) : ticket.ownership?.toLowerCase().includes('pribadi') || ticket.ownership?.toLowerCase().includes('byod') ? (
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#3131c0]/30 text-[#c0c1ff] border border-[#c0c1ff]/40 font-bold">
                      Laptop Pribadi (BYOD)
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 font-bold">
                      Aset Inventaris Dinas
                    </span>
                  )}
                  <span className="text-[10px] font-code text-[#89929b] truncate max-w-[100px]">{ticket.assetTag}</span>
                </div>
              </div>
            </div>

            {/* Context Badge: Perangkat Pribadi vs Perangkat Lain vs Non-Perangkat */}
            {ticket.isOtherDevice || ticket.ownership?.toLowerCase().includes('perangkat lain') || ticket.ownership?.toLowerCase().includes('bersama') ? (
              <div className="p-3 rounded-xl bg-[#ffb74d]/10 border border-[#ffb74d]/30 text-xs text-[#ffb74d] flex items-start gap-2.5">
                <span className="material-symbols-outlined text-base mt-0.5 shrink-0">devices_other</span>
                <div className="space-y-0.5">
                  <span className="font-headline font-bold block text-[#dae2fd]">
                    Konteks: Keluhan Mengenai Perangkat Lain / Fasilitas Bersama
                  </span>
                  <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
                    Tiket ini <strong>bukan mengenai laptop pribadi karyawan</strong> ({ticket.submitterName}), melainkan mengenai unit bersama / fasilitas kantor (<em>{ticket.otherDeviceName || ticket.device}</em>). Telemetri dan toolkit teknisi disiapkan untuk unit target tersebut.
                  </p>
                </div>
              </div>
            ) : ticket.isNonDeviceService || ticket.ownership?.toLowerCase().includes('non-perangkat') ? (
              <div className="p-3 rounded-xl bg-[#25a475]/10 border border-[#68dba9]/30 text-xs text-[#68dba9] flex items-start gap-2.5">
                <span className="material-symbols-outlined text-base mt-0.5 shrink-0">verified_user</span>
                <div className="space-y-0.5">
                  <span className="font-headline font-bold block text-[#dae2fd]">
                    Konteks: Layanan Sistem / Hak Akses Korporat
                  </span>
                  <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
                    Tiket ini <strong>bukan kerusakan hardware</strong>. Perangkat laptop pribadi/dinas karyawan dalam kondisi operasional normal. Penanganan difokuskan pada konfigurasi akun, aplikasi, atau hak akses.
                  </p>
                </div>
              </div>
            ) : ticket.ownership?.toLowerCase().includes('pribadi') || ticket.ownership?.toLowerCase().includes('byod') ? (
              <div className="p-3 rounded-xl bg-[#3131c0]/20 border border-[#c0c1ff]/30 text-xs text-[#c0c1ff] flex items-start gap-2.5">
                <span className="material-symbols-outlined text-base mt-0.5 shrink-0">devices</span>
                <div className="space-y-0.5">
                  <span className="font-headline font-bold block text-[#dae2fd]">
                    Konteks: Laptop / Perangkat Pribadi (BYOD) Pelapor
                  </span>
                  <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
                    Keluhan terjadi pada laptop pribadi yang digunakan karyawan untuk bekerja. Telemetri hardware ({ticket.deviceSpecs?.toolName.split(' ')[0] || 'DxDiag'}) diambil dari perangkat aktif pelapor.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-[#3198dc]/10 border border-[#93ccff]/30 text-xs text-[#93ccff] flex items-start gap-2.5">
                <span className="material-symbols-outlined text-base mt-0.5 shrink-0">computer</span>
                <div className="space-y-0.5">
                  <span className="font-headline font-bold block text-[#dae2fd]">
                    Konteks: Aset Inventaris Kantor Resmi Pelapor
                  </span>
                  <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
                    Unit terdaftar resmi dalam inventaris IT korporat pelapor. Telemetri DxDiag/hardware aktif terlampir.
                  </p>
                </div>
              </div>
            )}
          </div>

          {ticket.realityDescription || ticket.expectationDescription ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="text-xs bg-[#060e20] p-3 rounded-xl border border-[#ffb4ab]/30 space-y-1">
                <span className="font-semibold text-[#ffb4ab] flex items-center gap-1 font-headline">
                  <span className="material-symbols-outlined text-[15px]">error</span>
                  Realita Kendala Klien:
                </span>
                <p className="text-[#bfc7d2] leading-relaxed">{ticket.realityDescription || ticket.description}</p>
              </div>
              <div className="text-xs bg-[#060e20] p-3 rounded-xl border border-[#68dba9]/30 space-y-1">
                <span className="font-semibold text-[#68dba9] flex items-center gap-1 font-headline">
                  <span className="material-symbols-outlined text-[15px]">task_alt</span>
                  Ekspektasi Hasil Klien:
                </span>
                <p className="text-[#bfc7d2] leading-relaxed">{ticket.expectationDescription || 'Belum dicantumkan secara spesifik'}</p>
              </div>
            </div>
          ) : (
            <div className="text-[#bfc7d2] text-xs bg-[#222a3d]/50 p-3.5 rounded-xl border-l-2 border-[#93ccff]">
              <span className="font-semibold text-[#dae2fd] block mb-1">Catatan Pelapor:</span>
              "{ticket.description}"
            </div>
          )}
        </div>

        {/* Right: Device Log & AI Telemetry */}
        <div className="lg:col-span-5 bg-[#171f33]/90 border border-[#3f4850]/50 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#3f4850]/30">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-[#93ccff] text-lg">terminal</span>
                <span className="font-headline font-bold text-xs uppercase tracking-wider text-[#dae2fd]">
                  Device Log & AI Telemetry
                </span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#222a3d] text-[#68dba9] border border-[#68dba9]/30">
                Auto-Pulled
              </span>
            </div>

            {/* Terminal Box */}
            <div className="bg-[#060e20] border border-[#3f4850]/40 rounded-xl p-3 font-code text-xs text-[#bfc7d2] space-y-1 overflow-x-auto max-h-36">
              {ticket.logs && ticket.logs.length > 0 ? (
                ticket.logs.map((log, i) => (
                  <div key={i} className={log.type === 'ai' ? 'text-[#c0c1ff]' : log.type === 'tech' ? 'text-[#68dba9]' : 'text-[#89929b]'}>
                    <span className="font-semibold text-[#93ccff] mr-1">[{log.time}]</span>
                    <span className="mr-1 text-[#ffb4ab] font-bold">{log.tag}</span>
                    <span>{log.message}</span>
                  </div>
                ))
              ) : (
                <>
                  <div className="text-[#89929b]">[SYS] Probe status connection to target endpoint {ticket.assetTag}...</div>
                  <div className="text-[#68dba9] font-medium">[OK] Device heartbeat ping responded in 18ms.</div>
                  <div className="text-[#c0c1ff] font-medium">[AI-AGENT] Telemetry data matched ITSM diagnostic pattern for {ticket.category}.</div>
                </>
              )}
            </div>

            {/* AI RCA Predictor */}
            <div className="p-3 bg-[#3131c0]/20 rounded-xl border border-[#c0c1ff]/30 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-xs text-[#c0c1ff] font-bold">
                  <span className="material-symbols-outlined text-sm">auto_awesome</span>
                  <span>ROOT CAUSE ANALYSIS (RCA) PREDICTOR</span>
                </div>
                <span className="text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] px-1.5 py-0.2 rounded border border-[#68dba9]/30">
                  {currentRca.confidence}
                </span>
              </div>
              <p className="text-xs text-[#bfc7d2] leading-relaxed">
                {currentRca.rootCause}
              </p>
              {currentRca.targetSubsystem && (
                <div className="text-[11px] font-code text-[#93ccff] pt-1 border-t border-[#c0c1ff]/20">
                  Subsystem: {currentRca.targetSubsystem}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#3f4850]/30 font-code text-xs text-[#89929b]">
            <span>Confidence: {currentRca.confidence}</span>
            <span>Station: {ticket.benchStation || 'Lab NOC Lt. 1'}</span>
            <span className="text-[#68dba9]">Status: {ticket.statusLabel}</span>
          </div>
        </div>
      </div>

      {/* ROW 2: AI Workflow Generator & RCA Assistant */}
      <div className="bg-[#171f33]/90 border border-[#93ccff]/40 rounded-2xl p-6 shadow-xl space-y-6">
        {feedbackToast && (
          <div className="p-3 bg-[#25a475]/20 border border-[#68dba9] rounded-xl text-xs font-headline text-[#68dba9] flex items-center space-x-2 animate-fadeIn">
            <span className="material-symbols-outlined text-sm">verified</span>
            <span>{feedbackToast}</span>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-[#3f4850]/40 gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3131c0] to-[#3198dc] flex items-center justify-center text-white shadow-md">
              <span className="material-symbols-outlined text-2xl">psychology</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-headline font-bold text-base text-[#dae2fd]">
                  AI Workflow Generator & RCA Assistant
                </h3>
                <span className="px-2 py-0.5 rounded text-[11px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30 font-semibold">
                  Model: {currentRca.model}
                </span>
              </div>
              <p className="font-body text-xs text-[#bfc7d2]">
                Algoritma orkestrator ITIL mengurai log kesalahan dan merekomendasikan rantai remediasi deterministik.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleRegenerateWorkflow}
              disabled={isRegenerating}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#222a3d] border border-[#3f4850]/60 text-[#dae2fd] font-label text-xs hover:border-[#93ccff] transition-all disabled:opacity-50"
            >
              <span className={`material-symbols-outlined text-sm ${isRegenerating ? 'animate-spin text-[#93ccff]' : ''}`}>
                refresh
              </span>
              <span>{isRegenerating ? 'Menganalisis...' : 'Regenerate AI Workflow'}</span>
            </button>
            <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#25a475]/20 border border-[#68dba9]/40 text-[#68dba9] font-code text-xs font-semibold">
              <span className="material-symbols-outlined text-sm">check_circle</span>
              <span>Execution Plan Ready ({steps.length} Langkah Terverifikasi)</span>
            </div>
          </div>
        </div>

        {/* RCA Insight Deep-Dive Card */}
        <div className="p-4 rounded-xl bg-[#060e20] border border-[#3198dc]/40 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3f4850]/40 pb-2.5">
            <div className="flex items-center space-x-2">
              <span className="material-symbols-outlined text-[#93ccff] text-base">manage_search</span>
              <span className="font-headline font-bold text-xs uppercase tracking-wider text-[#dae2fd]">
                Temuan Investigasi Root Cause Analysis (RCA) & Prescriptive Guide
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-semibold">
                Match: {currentRca.confidence}
              </span>
            </div>
            {currentRca.targetSubsystem && (
              <span className="text-[11px] font-code text-[#bfc7d2] bg-[#171f33] px-2.5 py-0.5 rounded border border-[#3f4850]/50">
                Target: {currentRca.targetSubsystem}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1 bg-[#131b2e] p-3 rounded-lg border border-[#3f4850]/30">
              <span className="font-code font-bold text-[#ffb4ab] text-[11px] flex items-center space-x-1">
                <span className="material-symbols-outlined text-xs">error_outline</span>
                <span>Akar Masalah (Root Cause Diagnostic):</span>
              </span>
              <p className="font-body text-[#dae2fd] leading-relaxed">
                {currentRca.rootCause}
              </p>
            </div>

            <div className="space-y-1 bg-[#131b2e] p-3 rounded-lg border border-[#3f4850]/30">
              <span className="font-code font-bold text-[#68dba9] text-[11px] flex items-center space-x-1">
                <span className="material-symbols-outlined text-xs">task_alt</span>
                <span>Rekomendasi Rantai Remediasi Otomatis:</span>
              </span>
              <p className="font-body text-[#bfc7d2] leading-relaxed">
                {currentRca.recommendation}
              </p>
            </div>
          </div>
        </div>

        {/* Workflow Steps Canvas */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-headline font-bold text-xs text-[#dae2fd] uppercase tracking-wider">
                Rantai Langkah Eksekusi Terstruktur (Review & Sesuaikan)
              </span>
              <p className="font-body text-xs text-[#89929b]">
                Teknisi berwenang memodifikasi urutan parameter, durasi, skrip otomatisasi, atau menambahkan langkah manual.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddStep}
              className="inline-flex items-center space-x-1 text-[#93ccff] hover:text-[#cce5ff] font-headline text-xs font-bold"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              <span>Tambah Langkah Manual</span>
            </button>
          </div>

          <div className="space-y-3">
            {steps.map((st) => (
              <div
                key={st.stepNumber}
                className="p-4 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 hover:border-[#93ccff]/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start space-x-3.5">
                  <div className="w-8 h-8 rounded-lg bg-[#222a3d] border border-[#3f4850]/60 flex items-center justify-center font-code text-xs font-bold text-[#93ccff] shrink-0">
                    0{st.stepNumber}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-headline font-bold text-xs text-[#dae2fd]">{st.title}</span>
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff]">
                        {st.type}
                      </span>
                    </div>
                    <p className="font-body text-xs text-[#bfc7d2]">{st.description}</p>
                    <div className="flex items-center space-x-3 text-[11px] font-code text-[#89929b] pt-0.5">
                      <span>Est: {st.estimatedMinutes} Menit</span>
                      <span className="text-[#68dba9]">Risiko: {st.risk}</span>
                      <span>Target: {st.targetHost}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0 self-end md:self-center">
                  <button
                    onClick={() => alert(`Parameter langkah ${st.stepNumber} siap dikonfigurasi.`)}
                    className="p-1.5 rounded-lg bg-[#222a3d] hover:text-[#93ccff] text-[#89929b] border border-[#3f4850]/50 transition-colors"
                    title="Edit Step Parameters"
                  >
                    <span className="material-symbols-outlined text-sm">edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteStep(st.stepNumber)}
                    className="p-1.5 rounded-lg bg-[#222a3d] hover:text-[#ffb4ab] text-[#89929b] border border-[#3f4850]/50 transition-colors"
                    title="Hapus Step"
                  >
                    <span className="material-symbols-outlined text-sm">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 text-xs">
            <div className="flex items-center space-x-3">
              <span className="text-[#bfc7d2]">
                Total Estimasi Durasi: <strong className="text-[#dae2fd] font-code">~12 Menit</strong>
              </span>
              <span className="text-[#3f4850]">•</span>
              <span className="text-[#bfc7d2]">
                Batas Aman SLA Selesai: <strong className="text-[#68dba9] font-code">11:15 WIB</strong>
              </span>
            </div>
            <span className="text-[#89929b] font-code text-[11px]">ITIL Compliance: Change Model CHG-STD-NET-09</span>
          </div>
        </div>

        {/* Compliance Checkbox */}
        <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/60 space-y-2">
          <label className="flex items-start space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isCompliantConfirmed}
              onChange={(e) => setIsCompliantConfirmed(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded bg-[#222a3d] border-[#3f4850] text-[#3198dc] focus:ring-[#3198dc]"
            />
            <div className="space-y-0.5">
              <span className="font-headline font-bold text-xs text-[#dae2fd] block">
                Saya telah memvalidasi alur eksekusi ini aman dan sesuai prosedur ITIL
              </span>
              <p className="font-body text-xs text-[#89929b]">
                Konfirmasi ini akan tercatat dalam audit trail permanen sistem Bantu Teman ITSM untuk tiket{' '}
                <strong className="text-[#93ccff]">{ticket.referenceCode}</strong> atas nama pelapor{' '}
                <strong className="text-[#dae2fd]">{ticket.submitterName} ({ticket.submitterDivision})</strong>.
              </p>
            </div>
          </label>
        </div>

        {/* Primary Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#3f4850]/40">
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <button
              onClick={onRejectWorkflow}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#222a3d] border border-[#3f4850] text-[#ffb4ab] font-headline text-xs font-semibold hover:bg-[#93000a]/20 transition-colors"
            >
              Tolak / Minta Klarifikasi ke Klien
            </button>
            <button
              onClick={() => alert('Tiket dialihkan ke Tim L3 Network Security Ops.')}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#222a3d] border border-[#3f4850] text-[#bfc7d2] font-headline text-xs font-semibold hover:text-[#dae2fd] transition-colors"
            >
              Alihkan ke L3 Specialist
            </button>
          </div>

          <button
            onClick={() =>
              onApproveWorkflow({
                ...ticket,
                workflowSteps: steps,
                rcaAnalysis: currentRca,
              })
            }
            disabled={!isCompliantConfirmed}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] hover:text-white font-headline text-xs font-bold shadow-lg shadow-[#3198dc]/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            <span className="material-symbols-outlined text-base font-bold">play_arrow</span>
            <span>Setujui Workflow & Pindahkan ke 'Pengerjaan'</span>
          </button>
        </div>
      </div>

      {/* ROW 3: Audit Trail & Real-Time Sync Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 flex items-center space-x-3">
          <span className="material-symbols-outlined text-2xl text-[#68dba9]">sync_saved_locally</span>
          <div>
            <div className="font-headline font-bold text-xs text-[#dae2fd]">Client Portal Live Sync</div>
            <div className="font-code text-[11px] text-[#89929b]">Klien melihat: "Teknisi menyetujui diagnosa & memulai remediasi"</div>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 flex items-center space-x-3">
          <span className="material-symbols-outlined text-2xl text-[#93ccff]">shield</span>
          <div>
            <div className="font-headline font-bold text-xs text-[#dae2fd]">ITIL Change Policy</div>
            <div className="font-code text-[11px] text-[#89929b]">Pre-approved Emergency Change RFC-2025-091</div>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 flex items-center space-x-3">
          <span className="material-symbols-outlined text-2xl text-[#c0c1ff]">forum</span>
          <div>
            <div className="font-headline font-bold text-xs text-[#dae2fd]">Kanal Komunikasi Klien</div>
            <div className="font-code text-[11px] text-[#89929b]">Slack & Intercom notifikasi siap ditembak otomatis</div>
          </div>
        </div>
      </div>

      {/* Hardware Diagnostic & DxDiag Modal */}
      <DeviceSpecificationModal
        isOpen={showSpecsModal}
        onClose={() => setShowSpecsModal(false)}
        initialSpec={ticket.deviceSpecs || getDeviceSpecification(ticket.device)}
        ticketReferenceCode={ticket.referenceCode}
      />
    </div>
  );
};
