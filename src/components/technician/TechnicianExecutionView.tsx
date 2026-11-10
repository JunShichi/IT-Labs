import React, { useState, useEffect } from 'react';
import { Ticket, WorkflowStep } from '../../types/itsm';
import { getTicketWorkflow, getTicketRCA } from '../../utils/workflowEngine';
import { DeviceSpecificationModal } from '../common/DeviceSpecificationModal';
import { getDeviceSpecification } from '../../utils/deviceSpecsHelper';
import { IT_STAFF_MEMBERS, ITStaffMember } from '../../data/mockData';
import { AuditLogViewerModal } from '../common/AuditLogViewerModal';
import { AssetAssignModal, AssetAssignPayload } from '../common/AssetAssignModal';
import { openClientReminderWhatsApp } from '../../utils/whatsappHelper';

interface TechnicianExecutionViewProps {
  ticket: Ticket | null;
  onCompleteAndSendToVerification: (bypassPrompt?: string) => void;
  onSelectTicket: (ticket: Ticket) => void;
  availableTickets: Ticket[];
  onAddManualStep?: (ticketId: string, newStep: WorkflowStep) => void;
  onStepJustification?: (ticketId: string, stepNumber: number, justification: string) => void;
  onEscalateTicket?: (ticketId: string, specialist: string, reason: string) => void;
  onTakeoverTicket?: (
    ticketId: string,
    newTechnician: { name: string; role: string; avatar: string; nik: string },
    reason: string
  ) => void;
}

export const TechnicianExecutionView: React.FC<TechnicianExecutionViewProps> = ({
  ticket: selectedTicketProp,
  onCompleteAndSendToVerification,
  onSelectTicket,
  availableTickets,
  onAddManualStep,
  onStepJustification,
  onEscalateTicket,
  onTakeoverTicket,
}) => {
  // Filter all IN_PROGRESS tickets strictly
  const inProgressTickets = availableTickets.filter((t) => t.status === 'IN_PROGRESS');

  // Active ticket must be an IN_PROGRESS ticket. Never use a CLOSED, RESOLVED, or ON_DESK ticket.
  const ticket: Ticket | null =
    selectedTicketProp && selectedTicketProp.status === 'IN_PROGRESS' && inProgressTickets.some((t) => t.id === selectedTicketProp.id)
      ? selectedTicketProp
      : inProgressTickets.length > 0
      ? inProgressTickets[0]
      : null;

  const displayTickets = inProgressTickets;

  // Auto-sync parent selected ticket if active ticket resolved to a different IN_PROGRESS ticket
  useEffect(() => {
    if (ticket && (!selectedTicketProp || selectedTicketProp.id !== ticket.id) && onSelectTicket) {
      onSelectTicket(ticket);
    }
  }, [ticket?.id]);

  if (!ticket) {
    return (
      <div className="max-w-md mx-auto space-y-3 sm:space-y-6 pt-2 sm:pt-4">
        <div className="p-4 sm:p-8 rounded-xl sm:rounded-2xl bg-[#171f33] border border-[#3f4850]/40 text-center space-y-2.5 sm:space-y-4 shadow-lg">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-[#3198dc]/15 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] mx-auto shadow-sm">
            <span className="material-symbols-outlined text-xl sm:text-3xl">build_circle</span>
          </div>
          <div className="space-y-1">
            <h3 className="font-headline font-bold text-sm sm:text-base md:text-lg text-[#dae2fd]">
              Tidak Ada Tiket dalam Tahap Pengerjaan
            </h3>
            <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] max-w-sm mx-auto leading-relaxed">
              Saat ini tidak ada tiket aktif yang sedang dalam investigasi teknis. Anda dapat meninjau antrean di Tiket On Desk untuk menyetujui alur kerja baru.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const [steps, setSteps] = useState<WorkflowStep[]>(() =>
    ticket.workflowSteps && ticket.workflowSteps.length > 0 ? ticket.workflowSteps : getTicketWorkflow(ticket)
  );
  const [enableBypass, setEnableBypass] = useState(true);
  const [bypassText, setBypassText] = useState(
    'Klien telah mengonfirmasi bahwa kendala telah teratasi setelah langkah teknis, verifikasi dilanjutkan ke tahap sign-off.'
  );
  const [stepTestRan, setStepTestRan] = useState(false);

  // Modal & form states for Manual Steps
  const [showAddStepModal, setShowAddStepModal] = useState(false);
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepDesc, setNewStepDesc] = useState('');
  const [newStepDuration, setNewStepDuration] = useState(5);
  const [newStepRisk, setNewStepRisk] = useState('Rendah');

  // Modal & form states for Escalation
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [escalateSpecialist, setEscalateSpecialist] = useState('Network & Infrastructure Specialist');
  const [escalateReason, setEscalateReason] = useState('');
  const [escalateSuccessToast, setEscalateSuccessToast] = useState<string | null>(null);
  // Modal states for Specs & Audit
  const [showSpecsModal, setShowSpecsModal] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);

  // Modal & form states for Buffer Unit Assignment
  const [showBufferStockModal, setShowBufferStockModal] = useState(false);
  const [bufferLoanSuccessToast, setBufferLoanSuccessToast] = useState<string | null>(null);
  const [assignedBufferUnit, setAssignedBufferUnit] = useState<AssetAssignPayload | null>(null);

  // Modal & form states for Takeover (Serah Terima Pekerjaan ke Sesama Staf IT - Kecuali IT Manager)
  const [showTakeoverModal, setShowTakeoverModal] = useState(false);
  const [selectedTakeoverStaff, setSelectedTakeoverStaff] = useState<ITStaffMember | null>(null);
  const [takeoverReason, setTakeoverReason] = useState('');
  const [takeoverSuccessToast, setTakeoverSuccessToast] = useState<string | null>(null);

  const handleBufferAssignSuccess = (payload: AssetAssignPayload) => {
    setAssignedBufferUnit(payload);
    setBufferLoanSuccessToast(
      `Unit Pengganti ${payload.assetName} (${payload.assetTag}) berhasil dialokasikan untuk ${payload.assignedTo}. Dokumen: ${payload.bastNumber || 'BAST-REG'}`
    );
    if (ticket) {
      if (!ticket.logs) ticket.logs = [];
      const nowStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      ticket.logs.push({
        time: nowStr,
        tag: '[BUFFER-STOCK]',
        message: `Unit sementara dipinjamkan: ${payload.assetName} (${payload.assetTag}) ke ${payload.assignedTo} (BAST: ${payload.bastNumber || 'Otomatis'})`,
        type: 'tech',
      });
    }
    setTimeout(() => {
      setBufferLoanSuccessToast(null);
    }, 6000);
  };

  // Per-step justification draft state
  const [stepJustificationInput, setStepJustificationInput] = useState<Record<number, string>>({});
  const [openJustifyStep, setOpenJustifyStep] = useState<number | null>(null);

  useEffect(() => {
    if (!ticket) return;
    setSteps(ticket.workflowSteps && ticket.workflowSteps.length > 0 ? ticket.workflowSteps : getTicketWorkflow(ticket));
    setStepTestRan(false);
  }, [ticket?.id, ticket?.workflowSteps]);

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[480px] p-8 text-center bg-slate-900/40 border border-slate-800 rounded-2xl">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 shadow-lg shadow-indigo-500/5">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Tidak Ada Tiket yang Sedang Dikerjakan</h3>
        <p className="text-sm text-slate-400 max-w-md">
          Belum ada tiket aktif yang dipilih untuk eksekusi teknisi. Silakan buat tiket baru atau pilih tiket dari antrean.
        </p>
      </div>
    );
  }

  const currentRca = getTicketRCA(ticket);

  // Active step navigation / focus
  const [focusedStepNumber, setFocusedStepNumber] = useState<number | null>(null);

  const isStepDone = (st: WorkflowStep) => st.status === 'COMPLETED' || st.status === 'BYPASSED';
  const completedStepsCount = steps.filter((s) => s.status === 'COMPLETED').length;
  const bypassedStepsCount = steps.filter((s) => s.status === 'BYPASSED').length;
  const totalDoneCount = completedStepsCount + bypassedStepsCount;

  // First pending step is naturally the active step unless technician specifically focuses another pending step
  const activeStepIndex = steps.findIndex((s) => s.status === 'PENDING');
  const currentActiveStepNumber =
    focusedStepNumber && steps.find((s) => s.stepNumber === focusedStepNumber && s.status === 'PENDING')
      ? focusedStepNumber
      : activeStepIndex !== -1
      ? steps[activeStepIndex].stepNumber
      : null;


  const handleRunActiveTest = () => {
    setStepTestRan(true);
    alert(`Menjalankan synthetic test diagnostic probe ke ${ticket.assetTag || 'target host'}... Hasil: Eksekusi Berhasil (Latency 12ms, 0 Errors).`);
  };

  const handleCompleteActiveStep = (stepNumber: number) => {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    const nextSteps = steps.map((s) =>
      s.stepNumber === stepNumber
        ? {
            ...s,
            status: 'COMPLETED' as const,
            timestamp: s.timestamp || timeStr,
            logSnippet: s.logSnippet || `Pemeriksaan diagnostik Langkah 0${stepNumber} terverifikasi normal (Zero Defects).`,
          }
        : s
    );
    setSteps(nextSteps);
    setStepTestRan(false);
    setFocusedStepNumber(null);

    if (onStepJustification) {
      onStepJustification(
        ticket.id,
        stepNumber,
        'Pengujian telemetri diagnostik berhasil dieksekusi dan terverifikasi tanpa anomali.'
      );
    }
  };

  const handleBypassStep = (stepNumber: number) => {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    const nextSteps = steps.map((s) =>
      s.stepNumber === stepNumber
        ? {
            ...s,
            status: 'BYPASSED' as const,
            timestamp: s.timestamp || timeStr,
            logSnippet: s.logSnippet || `[BYPASS OVERRIDE] Langkah dilewati atas konfirmasi stabilitas operasional.`,
          }
        : s
    );
    setSteps(nextSteps);
    setStepTestRan(false);
    setFocusedStepNumber(null);

    if (onStepJustification) {
      onStepJustification(
        ticket.id,
        stepNumber,
        '[BYPASS OVERRIDE] Langkah dilewati dengan konfirmasi stabilitas operasional.'
      );
    }
  };

  const handleReopenStep = (stepNumber: number) => {
    const nextSteps = steps.map((s) =>
      s.stepNumber === stepNumber
        ? {
            ...s,
            status: 'PENDING' as const,
          }
        : s
    );
    setSteps(nextSteps);
    setFocusedStepNumber(stepNumber);
    setStepTestRan(false);

    if (onStepJustification) {
      onStepJustification(ticket.id, stepNumber, 'Langkah dibuka kembali untuk pengujian ulang oleh teknisi.');
    }
  };

  const handleFinalSubmit = () => {
    onCompleteAndSendToVerification(enableBypass ? bypassText : undefined);
  };

  const handleSaveManualStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepTitle.trim()) return;

    const newStepNum = steps.length + 1;
    const newStepItem: WorkflowStep = {
      stepNumber: newStepNum,
      title: newStepTitle,
      description: newStepDesc || 'Langkah teknis manual tambahan yang disisipkan oleh staf IT.',
      type: 'Manual Step',
      status: 'PENDING',
      estimatedMinutes: Number(newStepDuration) || 5,
      risk: newStepRisk,
      targetHost: ticket.assetTag || 'Client Endpoint',
      isManual: true,
    };

    const nextSteps = [...steps, newStepItem];
    setSteps(nextSteps);
    if (onAddManualStep) {
      onAddManualStep(ticket.id, newStepItem);
    }
    setNewStepTitle('');
    setNewStepDesc('');
    setShowAddStepModal(false);
  };

  const handleApplyJustification = (stepNumber: number) => {
    const text = stepJustificationInput[stepNumber] || '';
    if (!text.trim()) {
      alert('Mohon tulis justifikasi teknis sebelum menyimpan.');
      return;
    }
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    const nextSteps = steps.map((s) =>
      s.stepNumber === stepNumber
        ? { ...s, justification: text, status: 'COMPLETED' as const, timestamp: s.timestamp || timeStr }
        : s
    );
    setSteps(nextSteps);
    setStepTestRan(false);
    setFocusedStepNumber(null);
    if (onStepJustification) {
      onStepJustification(ticket.id, stepNumber, text);
    }
    setOpenJustifyStep(null);
  };

  const handleExecuteEscalation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!escalateReason.trim()) {
      alert('Mohon isi alasan atau detail eskalasi.');
      return;
    }
    if (onEscalateTicket) {
      onEscalateTicket(ticket.id, escalateSpecialist, escalateReason);
    }
    setEscalateSuccessToast(`Tiket ${ticket.referenceCode} berhasil dieskalasikan ke ${escalateSpecialist}!`);
    setShowEscalateModal(false);
    setTimeout(() => setEscalateSuccessToast(null), 4000);
  };

  const handleExecuteTakeover = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTakeoverStaff) {
      alert('Mohon pilih staf IT penerima takeover pekerjaan.');
      return;
    }
    if (selectedTakeoverStaff.isManager) {
      alert('IT Manager tidak dapat ditugaskan untuk pengerjaan operasional lapangan.');
      return;
    }
    if (
      selectedTakeoverStaff.name === ticket.technicianName ||
      selectedTakeoverStaff.name.toLowerCase().includes((ticket.technicianName || '').toLowerCase())
    ) {
      alert('Staf ini sudah menjadi PIC aktif tiket ini.');
      return;
    }
    if (onTakeoverTicket) {
      onTakeoverTicket(
        ticket.id,
        {
          name: selectedTakeoverStaff.name,
          role: selectedTakeoverStaff.role,
          avatar: selectedTakeoverStaff.avatar,
          nik: selectedTakeoverStaff.nik,
        },
        takeoverReason || 'Serah terima penugasan (Takeover) ke sesama staf IT lapangan.'
      );
    }
    setTakeoverSuccessToast(
      `Pekerjaan tiket #${ticket.referenceCode} berhasil dialihkan ke ${selectedTakeoverStaff.name}! Status PIC telah diperbarui.`
    );
    setShowTakeoverModal(false);
    setTakeoverReason('');
    setTimeout(() => setTakeoverSuccessToast(null), 5000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Breadcrumb & Live Context */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#3f4850]/40 pb-3">
        <div className="flex items-center space-x-2 font-code text-xs text-[#89929b]">
          <span>Workspace Teknisi</span>
          <span>/</span>
          <span>Tiket Dalam Pengerjaan</span>
          <span>/</span>
          <span className="text-[#93ccff] font-bold">{ticket.referenceCode}</span>
        </div>
        <div className="flex items-center gap-2 font-code text-xs flex-wrap">
          {/* Fitur Takeover Pekerjaan ke Sesama Staf IT */}
          <button
            type="button"
            onClick={() => {
              const firstAvailable = IT_STAFF_MEMBERS.find(
                (s) =>
                  !s.isManager &&
                  s.name !== ticket.technicianName &&
                  !s.name.toLowerCase().includes((ticket.technicianName || '').toLowerCase())
              );
              setSelectedTakeoverStaff(firstAvailable || null);
              setShowTakeoverModal(true);
            }}
            className="px-3 py-1 rounded-lg bg-gradient-to-r from-[#ffb77c]/20 to-[#f97316]/20 hover:from-[#ffb77c]/30 hover:to-[#f97316]/30 text-[#ffb77c] border border-[#ffb77c]/50 font-headline font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer active:scale-95"
            title="Alihkan tugas pengerjaan tiket ke sesama staf IT lapangan"
          >
            <span className="material-symbols-outlined text-[16px]">swap_horiz</span>
            <span>Takeover Pekerjaan</span>
          </button>
          <span className="text-[#3f4850]">|</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#3198dc]/15 text-[#93ccff] border border-[#93ccff]/30 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#93ccff] animate-ping"></span>
            Live Technician Session: Active
          </span>
          <span className="text-[#3f4850]">|</span>
          <span className="text-[#89929b]">Station: {ticket.benchStation || 'Lab NOC Lt. 1'}</span>
        </div>
      </div>

      {/* Banner Arahan Revisi IT Manager jika tiket sedang dalam siklus perbaikan */}
      {(ticket.revisionCount || 0) > 0 && ticket.managerRevisionNotes && (
        <div className="bg-[#ffb4ab]/15 border-2 border-[#ffb4ab] rounded-2xl p-5 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-[#ffb4ab] font-headline font-bold text-sm">
              <span className="material-symbols-outlined text-xl">rate_review</span>
              <span>ARAHAN PERBAIKAN IT MANAGER (Revisi Ke-{ticket.revisionCount})</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full font-code text-[11px] bg-[#93000a] text-white font-bold border border-[#ffb4ab]/40">
              Perlu Tindak Lanjut
            </span>
          </div>
          <div className="p-3.5 bg-[#060e20] rounded-xl border border-[#ffb4ab]/40 text-xs font-body text-[#dae2fd] whitespace-pre-line leading-relaxed shadow-inner">
            {ticket.managerRevisionNotes}
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#bfc7d2] font-code pt-1">
            <span>Instruksi dari: IT Operations Manager</span>
            <span className="text-[#ffb4ab] font-semibold">Wajib disempurnakan sebelum verifikasi ulang</span>
          </div>
        </div>
      )}

      {/* Multi-Client Carousel */}
      <div className="bg-[#060e20] border border-[#3f4850]/40 rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30 mb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#93ccff] text-base">view_carousel</span>
            <span className="font-headline font-bold text-xs text-[#dae2fd]">
              Tiket Aktif Dalam Penanganan (Multi-Client Carousel)
            </span>
            <span className="font-code text-[10px] text-[#93ccff] bg-[#3198dc]/15 px-2 py-0.5 rounded border border-[#93ccff]/30">
              {displayTickets.length} Tiket Antrian Teknisi
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-code text-xs text-[#89929b]">Klik tiket untuk beralih konteks</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {displayTickets.slice(0, 6).map((c) => {
            const isSelected = c.id === ticket.id;
            return (
              <div
                key={c.id}
                onClick={() => onSelectTicket(c)}
                className={`p-3 rounded-xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? 'border-2 border-[#93ccff] bg-[#171f33] shadow-md ring-1 ring-[#93ccff]/40'
                    : 'border-[#3f4850]/40 bg-[#131b2e]/70 hover:border-[#89929b] opacity-80 hover:opacity-100'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-0 right-0 px-2 py-0.5 bg-[#93ccff] text-[#003351] font-code text-[9px] font-bold uppercase rounded-bl">
                    Sedang Dibuka
                  </div>
                )}
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-code text-xs font-bold text-[#93ccff]">{c.referenceCode}</span>
                  <span className="bg-[#93000a]/30 text-[#ffb4ab] border border-[#ffb4ab]/30 px-1.5 py-0.2 rounded font-code text-[10px] font-bold">
                    {c.priorityLabel}
                  </span>
                </div>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] truncate">{c.title}</h4>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#3f4850]/30 font-code text-[11px] text-[#89929b]">
                  <span className="truncate max-w-[120px]">{c.submitterName}</span>
                  <span className="text-[#68dba9] font-bold">{c.progressPercent}% Selesai</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Takeover Success Alert Toast */}
      {takeoverSuccessToast && (
        <div className="p-4 rounded-xl bg-[#ffb77c]/20 border border-[#ffb77c]/60 text-[#ffb77c] flex items-center justify-between text-xs font-headline font-semibold shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">swap_horiz</span>
            <span>{takeoverSuccessToast}</span>
          </div>
          <span className="font-code text-[11px] text-[#68dba9]">PIC Terperbarui & Log Handover Dicatat</span>
        </div>
      )}

      {/* Buffer Unit Loan Success Alert Toast */}
      {bufferLoanSuccessToast && (
        <div className="p-4 rounded-xl bg-[#25a475]/25 border border-[#68dba9]/60 text-[#68dba9] flex items-center justify-between text-xs font-headline font-semibold shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">devices_other</span>
            <span>{bufferLoanSuccessToast}</span>
          </div>
          <span className="font-code text-[11px] text-[#dae2fd]">BAST Mutasi Diterbitkan</span>
        </div>
      )}

      {/* Escalation Success Alert Toast */}
      {escalateSuccessToast && (
        <div className="p-4 rounded-xl bg-[#3131c0]/25 border border-[#c0c1ff]/60 text-[#c0c1ff] flex items-center justify-between text-xs font-headline font-semibold shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">forward_to_inbox</span>
            <span>{escalateSuccessToast}</span>
          </div>
          <span className="font-code text-[11px] text-[#68dba9]">Audit Log Terperbarui</span>
        </div>
      )}

      {/* Escalation Active Banner */}
      {ticket.escalatedTo && (
        <div className="p-4 rounded-xl bg-[#3131c0]/20 border border-[#c0c1ff]/50 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5 text-[#c0c1ff]">
            <span className="material-symbols-outlined text-xl">forward_to_inbox</span>
            <div>
              <span className="font-headline font-bold text-[#dae2fd] text-sm">
                Tiket Sedang Dieskalasikan ke: {ticket.escalatedTo}
              </span>
              <span className="block text-[11px] text-[#bfc7d2] mt-0.5">
                Catatan Penugasan Spesialis: "{ticket.escalationReason}"
              </span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded bg-[#3131c0]/30 text-[#c0c1ff] font-code text-[10px] font-bold border border-[#c0c1ff]/40">
            ESCALATION DISPATCHED
          </span>
        </div>
      )}

      {/* Ticket Hero & SLA Countdown Banner */}
      <div className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-2xl p-5 md:p-6 shadow-md space-y-4">
        {/* Top Header Row: Badges & Title on Left, SLA Countdown on Right */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#3f4850]/40">
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-code text-xs font-bold text-[#93ccff] bg-[#222a3d] px-2.5 py-0.5 rounded border border-[#3f4850]/50">
                {ticket.referenceCode}
              </span>
              <span className="px-2.5 py-0.5 rounded font-label text-xs font-bold bg-[#93000a]/40 text-[#ffb4ab] border border-[#ffb4ab]/40 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab] animate-pulse"></span>
                {ticket.priorityLabel}
              </span>
              <span className="bg-[#222a3d] text-[#bfc7d2] px-2.5 py-0.5 rounded font-label text-xs border border-[#3f4850]/30">
                {ticket.category}
              </span>
            </div>
            <h3 className="font-headline font-bold text-xl text-[#dae2fd] leading-tight">
              Pengerjaan Tiket: {ticket.title}
            </h3>
          </div>

          {/* SLA Countdown Badge */}
          <div className="bg-[#060e20] border border-[#ffb4ab]/30 rounded-xl px-4 py-3 shrink-0 flex items-center gap-3.5 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-[#93000a]/20 border border-[#ffb4ab]/30 flex items-center justify-center text-[#ffb4ab] shrink-0">
              <span className="material-symbols-outlined text-xl animate-spin">timer</span>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end gap-2 text-xs font-code mb-0.5">
                <span className="font-bold text-[#ffb4ab] whitespace-nowrap">SLA BREACHING SOON</span>
                <span className="text-[#3f4850]">•</span>
                <span className="text-[#89929b] text-[11px] whitespace-nowrap">Target: {ticket.slaTargetFormatted}</span>
              </div>
              <div className="font-code text-2xl font-extrabold text-[#ffb4ab] tracking-wider font-mono leading-none py-0.5">
                00:32:15
              </div>
              <div className="text-[10px] text-[#89929b]">Sisa Waktu Penanganan L2</div>
            </div>
          </div>
        </div>

        {/* Full-Width Meta Cards Grid (4 Columns) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 pt-1 text-xs">
          {/* Card 1: Pelapor */}
          <div className="bg-[#060e20] p-3 rounded-xl border border-[#3f4850]/40 flex items-center justify-between gap-2.5 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-full bg-[#222a3d] border border-[#93ccff]/30 flex items-center justify-center text-[#93ccff] font-bold text-xs shrink-0">
                {ticket.submitterName.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[#89929b] text-[10px] font-code block">Pelapor</span>
                <span className="font-semibold text-[#dae2fd] text-xs truncate block" title={ticket.submitterName}>
                  {ticket.submitterName}
                </span>
                <span className="text-[11px] text-[#89929b] truncate block" title={ticket.submitterDivision}>
                  {ticket.submitterDivision}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openClientReminderWhatsApp(ticket)}
              className="w-8 h-8 rounded-lg bg-[#25d366]/15 hover:bg-[#25d366] text-[#25d366] hover:text-[#003814] border border-[#25d366]/30 flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0"
              title="Hubungi pelapor via WhatsApp resmi"
            >
              <span className="material-symbols-outlined text-[16px]">chat</span>
            </button>
          </div>

          {/* Card 2: PIC Saat Ini & Tombol Takeover */}
          <div className="bg-[#060e20] p-3 rounded-xl border border-[#ffb77c]/40 flex items-center justify-between gap-2.5 shadow-sm min-w-0">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-full bg-[#ffb77c]/20 text-[#ffb77c] flex items-center justify-center font-bold text-xs shrink-0 border border-[#ffb77c]/40">
                {ticket.technicianAvatar || 'RP'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#89929b] text-[10px] font-code">PIC Staf IT</span>
                  <span className="px-1.5 py-0.2 rounded text-[8px] font-bold bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/30">
                    Aktif
                  </span>
                </div>
                <span className="font-semibold text-[#dae2fd] text-xs truncate block mt-0.5" title={ticket.technicianName}>
                  {ticket.technicianName}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const firstAvailable = IT_STAFF_MEMBERS.find(
                  (s) =>
                    !s.isManager &&
                    s.name !== ticket.technicianName &&
                    !s.name.toLowerCase().includes((ticket.technicianName || '').toLowerCase())
                );
                setSelectedTakeoverStaff(firstAvailable || null);
                setShowTakeoverModal(true);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#ffb77c]/15 hover:bg-[#ffb77c]/25 text-[#ffb77c] border border-[#ffb77c]/40 text-[11px] font-headline font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors active:scale-95 whitespace-nowrap"
              title="Alihkan tugas atau Takeover Pekerjaan ke sesama staf IT"
            >
              <span className="material-symbols-outlined text-[14px]">swap_horiz</span>
              <span>Takeover</span>
            </button>
          </div>

          {/* Card 3: Endpoint Workstation & Specs */}
          <div className="bg-[#060e20] p-3 rounded-xl border border-[#3f4850]/40 flex items-center justify-between gap-2.5 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-lg bg-[#3198dc]/15 border border-[#93ccff]/30 flex items-center justify-center text-[#93ccff] shrink-0">
                <span className="material-symbols-outlined text-[18px]">
                  {ticket.targetDeviceType === 'other_device' ? 'devices_other' : ticket.targetDeviceType === 'non_device_service' ? 'cloud_done' : 'computer'}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#89929b] text-[10px] font-code">
                    {ticket.targetDeviceType === 'other_device' ? 'Unit Target' : ticket.targetDeviceType === 'non_device_service' ? 'Layanan' : 'Endpoint'}
                  </span>
                  {ticket.targetDeviceType === 'personal_workstation' && (
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#82d3ff]/20 text-[#82d3ff] border border-[#82d3ff]/40">
                      Aset Kantor
                    </span>
                  )}
                  {ticket.targetDeviceType === 'personal_byod' && (
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#d0bcff]/20 text-[#d0bcff] border border-[#d0bcff]/40">
                      BYOD
                    </span>
                  )}
                  {ticket.targetDeviceType === 'other_device' && (
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40">
                      Bukan Pribadi
                    </span>
                  )}
                  {ticket.targetDeviceType === 'non_device_service' && (
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#4edea3]/20 text-[#4edea3] border border-[#4edea3]/40">
                      Non-Device
                    </span>
                  )}
                </div>
                <span className="font-code text-[#dae2fd] text-xs truncate block mt-0.5" title={`${ticket.otherDeviceName ? ticket.otherDeviceName : ticket.device} • ${ticket.assetTag}`}>
                  {ticket.otherDeviceName ? ticket.otherDeviceName : ticket.device}
                </span>
                <span className="font-code text-[10px] text-[#89929b] truncate block">
                  {ticket.assetTag}
                </span>
                {assignedBufferUnit && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 mt-0.5" title={`Unit Buffer: ${assignedBufferUnit.assetName}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-pulse"></span>
                    Buffer: {assignedBufferUnit.assetTag}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowBufferStockModal(true)}
                className={`px-2 py-1.5 rounded-lg border text-[11px] font-code font-semibold flex items-center gap-1 cursor-pointer transition-colors active:scale-95 whitespace-nowrap ${
                  assignedBufferUnit
                    ? 'bg-[#25a475]/20 text-[#68dba9] border-[#68dba9]/40'
                    : 'bg-[#f59e0b]/15 text-[#fcd34d] hover:bg-[#f59e0b]/25 border-[#f59e0b]/30'
                }`}
                title="Pinjamkan Unit Cadangan Sementara (Buffer Stock Unit) kepada Pelapor"
              >
                <span className="material-symbols-outlined text-[14px]">
                  {assignedBufferUnit ? 'check_circle' : 'devices_other'}
                </span>
                <span>{assignedBufferUnit ? 'Buffer Aktif' : 'Buffer Unit'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSpecsModal(true)}
                className="px-2.5 py-1.5 rounded-lg bg-[#3198dc]/15 text-[#93ccff] hover:bg-[#3198dc]/25 border border-[#93ccff]/30 text-[11px] font-code font-semibold flex items-center gap-1 cursor-pointer transition-colors active:scale-95 whitespace-nowrap"
                title="Buka Diagnostik Hardware (DxDiag / CPU-Z / Specs)"
              >
                <span className="material-symbols-outlined text-[14px]">memory</span>
                <span>Specs</span>
              </button>
            </div>
          </div>

          {/* Card 4: Workbench Lab & Audit Log */}
          <div className="bg-[#060e20] p-3 rounded-xl border border-[#3f4850]/40 flex items-center justify-between gap-2.5 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-lg bg-[#a882ff]/15 border border-[#a882ff]/30 flex items-center justify-center text-[#c0c1ff] shrink-0">
                <span className="material-symbols-outlined text-[18px]">lan</span>
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[#89929b] text-[10px] font-code block">Workbench Lab</span>
                <span className="font-semibold text-[#dae2fd] text-xs truncate block mt-0.5">
                  {ticket.benchStation || 'Lab NOC Lt. 1'}
                </span>
                <span className="text-[10px] font-code text-[#68dba9] truncate block">
                  Hardware Bench Channel
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAuditModal(true)}
              className="px-2.5 py-1.5 rounded-lg bg-[#222a3d] text-[#93ccff] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[11px] font-code font-semibold flex items-center gap-1 shrink-0 cursor-pointer transition-colors active:scale-95 whitespace-nowrap"
              title="Buka Log Audit & Rekam Jejak Forensik Tiket"
            >
              <span className="material-symbols-outlined text-[14px]">receipt_long</span>
              <span>Log ({ticket.logs?.length || 0})</span>
            </button>
          </div>
        </div>

        {/* Device Context Notification Banner */}
        {ticket.targetDeviceType === 'other_device' ? (
          <div className="p-3 rounded-lg bg-[#ffb77c]/10 border border-[#ffb77c]/30 flex items-center gap-2.5 text-xs text-[#ffb77c]">
            <span className="material-symbols-outlined text-lg shrink-0">devices_other</span>
            <div>
              <strong className="font-semibold block">Konteks Unit: Perangkat Bersama / Fasilitas Lain (Bukan Laptop Pribadi)</strong>
              <span>
                Unit bermasalah adalah <strong>{ticket.otherDeviceName || ticket.device}</strong> ({ticket.assetTag}). Diagnostik spesifikasi di atas merupakan telemetri perangkat target, bukan workstation pribadi pelapor ({ticket.submitterName}).
              </span>
            </div>
          </div>
        ) : ticket.targetDeviceType === 'non_device_service' ? (
          <div className="p-3 rounded-lg bg-[#4edea3]/10 border border-[#4edea3]/30 flex items-center gap-2.5 text-xs text-[#4edea3]">
            <span className="material-symbols-outlined text-lg shrink-0">check_circle</span>
            <div>
              <strong className="font-semibold block">Konteks Tiket: Layanan Sistem / Akun / Software Enterprise</strong>
              <span>
                Hardware workstation pelapor dalam kondisi normal. Penanganan difokuskan pada otorisasi, hak akses, atau sinkronisasi layanan cloud.
              </span>
            </div>
          </div>
        ) : ticket.targetDeviceType === 'personal_byod' ? (
          <div className="p-3 rounded-lg bg-[#d0bcff]/10 border border-[#d0bcff]/30 flex items-center gap-2.5 text-xs text-[#d0bcff]">
            <span className="material-symbols-outlined text-lg shrink-0">laptop_mac</span>
            <div>
              <strong className="font-semibold block">Konteks Unit: Laptop Pribadi Karyawan (BYOD)</strong>
              <span>
                Unit adalah laptop milik pribadi pelapor ({ticket.submitterName}). Data spesifikasi hardware diambil langsung dari telemetri perangkat pribadi pelapor.
              </span>
            </div>
          </div>
        ) : null}

        {/* Realita vs Ekspektasi Klien Display */}
        {(ticket.realityDescription || ticket.expectationDescription) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#3f4850]/40 text-xs">
            <div className="p-2.5 rounded-lg bg-[#060e20] border border-[#ffb4ab]/30 space-y-0.5">
              <span className="text-[#ffb4ab] font-bold flex items-center gap-1 font-headline">
                <span className="material-symbols-outlined text-sm">error</span>
                Realita Kendala Klien (Sebelum Perbaikan):
              </span>
              <p className="text-[#bfc7d2] leading-snug">{ticket.realityDescription || ticket.description}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-[#060e20] border border-[#68dba9]/30 space-y-0.5">
              <span className="text-[#68dba9] font-bold flex items-center gap-1 font-headline">
                <span className="material-symbols-outlined text-sm">task_alt</span>
                Ekspektasi Hasil yang Diinginkan Klien:
              </span>
              <p className="text-[#bfc7d2] leading-snug">{ticket.expectationDescription || 'Belum diisi spesifik'}</p>
            </div>
          </div>
        )}

        {/* Progress Workflow Bar */}
        <div className="pt-2 border-t border-[#3f4850]/40">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-headline font-bold text-[#dae2fd]">
              Progress Eksekusi Workflow Diagnostik:{' '}
              <strong className="text-[#68dba9]">
                {totalDoneCount} dari {steps.length} Langkah Selesai
                {bypassedStepsCount > 0 ? ` (${bypassedStepsCount} Bypassed)` : ''}
              </strong>
            </span>
            <span className="font-code text-[#89929b]">
              Tersisa: {steps.length - totalDoneCount} Langkah
            </span>
          </div>
          <div className="w-full bg-[#060e20] h-2 rounded-full overflow-hidden flex gap-1 p-0.5 border border-[#3f4850]/40">
            {steps.map((st, pIdx) => (
              <div
                key={pIdx}
                className={`h-full rounded-sm flex-1 ${
                  st.status === 'COMPLETED'
                    ? 'bg-[#25a475]'
                    : st.status === 'BYPASSED'
                    ? 'bg-[#ffb77c]'
                    : st.stepNumber === currentActiveStepNumber
                    ? 'bg-[#3198dc]/30 relative overflow-hidden'
                    : 'bg-[#3f4850]/40'
                }`}
                title={`Langkah 0${st.stepNumber}: ${st.title} (${st.status})`}
              >
                {st.stepNumber === currentActiveStepNumber && (
                  <div className="absolute inset-0 bg-[#3198dc] animate-pulse"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Two-Column Workbench (8 Cols Left + 4 Cols Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Checklist Workflow Eksekusi */}
        <div className="xl:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#93ccff] text-xl">checklist</span>
              <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                Rincian Checklist Workflow Eksekusi ({totalDoneCount}/{steps.length} Selesai)
              </h3>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowAddStepModal(true)}
                className="px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#3198dc] text-[#93ccff] hover:text-[#002c47] font-headline text-xs font-bold border border-[#3f4850]/50 flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm active:scale-95"
              >
                <span className="material-symbols-outlined text-sm">add_circle</span>
                <span>+ Tambah Langkah Manual</span>
              </button>
              <span className="font-code text-xs text-[#89929b]">Engine: {currentRca.model}</span>
            </div>
          </div>

          {/* Steps List */}
          <div className="space-y-3.5">
            {steps.map((st, idx) => {
              const isCompleted = isStepDone(st);
              const isActive = !isCompleted && st.stepNumber === currentActiveStepNumber;
              const isQueued = !isCompleted && !isActive;

              if (isCompleted) {
                return (
                  <div key={st.stepNumber} className="bg-[#131b2e] border border-[#3f4850]/50 rounded-xl p-4 space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-6 h-6 rounded flex items-center justify-center shrink-0 border mt-0.5 ${
                            st.status === 'COMPLETED'
                              ? 'bg-[#25a475]/20 text-[#68dba9] border-[#68dba9]/40'
                              : 'bg-[#ffb77c]/20 text-[#ffb77c] border-[#ffb77c]/40'
                          }`}
                        >
                          <span className="material-symbols-outlined text-sm font-bold">
                            {st.status === 'COMPLETED' ? 'check' : 'alt_route'}
                          </span>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2 font-code text-xs">
                            <span className={st.status === 'COMPLETED' ? 'text-[#68dba9] font-bold' : 'text-[#ffb77c] font-bold'}>
                              LANGKAH 0{st.stepNumber}
                            </span>
                            <span
                              className={`px-1.5 py-0.2 rounded font-semibold ${
                                st.status === 'COMPLETED'
                                  ? 'bg-[#25a475]/15 text-[#68dba9]'
                                  : 'bg-[#ffb77c]/15 text-[#ffb77c]'
                              }`}
                            >
                              {st.status === 'COMPLETED' ? 'Selesai / Verified' : 'Bypass Override'}
                            </span>
                            {st.isManual && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#68dba9]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold">
                                Manual Step IT
                              </span>
                            )}
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff]">
                              {st.type}
                            </span>
                          </div>
                          <h4 className="font-headline font-semibold text-xs text-[#dae2fd] mt-0.5">
                            {st.title}
                          </h4>
                          <p className="font-body text-xs text-[#bfc7d2] mt-0.5 leading-relaxed">
                            {st.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-code text-[11px] text-[#89929b]">{st.timestamp || 'Verified'}</span>
                        <button
                          type="button"
                          onClick={() => handleReopenStep(st.stepNumber)}
                          title="Buka kembali langkah ini untuk dikerjakan ulang"
                          className="text-[#89929b] hover:text-[#93ccff] text-[11px] font-code flex items-center gap-0.5 px-2 py-0.5 rounded bg-[#222a3d] border border-[#3f4850]/40 transition-colors"
                        >
                          <span className="material-symbols-outlined text-xs">refresh</span>
                          <span>Uji Ulang</span>
                        </button>
                      </div>
                    </div>

                    {st.justification && (
                      <div className="ml-9 p-2.5 rounded-lg bg-[#060e20] border-l-2 border-[#68dba9] font-code text-xs text-[#68dba9] flex items-center justify-between">
                        <span>✓ Justifikasi Staf IT: <strong className="text-[#dae2fd]">"{st.justification}"</strong></span>
                        <span className="text-[#89929b]">Recorded</span>
                      </div>
                    )}

                    {st.logSnippet && (
                      <div className="ml-9 bg-[#060e20] p-2.5 rounded-lg border border-[#3f4850]/40 font-code text-[11px] text-[#68dba9] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <span className="min-w-0 break-words flex-1">✓ {st.logSnippet}</span>
                        <span className="text-[#89929b] shrink-0 text-[10px] sm:text-[11px] bg-[#131b2e] px-2 py-0.5 rounded border border-[#3f4850]/30 whitespace-nowrap">
                          {st.targetHost || 'Verified'}
                        </span>
                      </div>
                    )}

                    {/* Per-Step Attachment & Justification Edit */}
                    <div className="ml-9 pt-2 border-t border-[#3f4850]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        {st.attachments && st.attachments.length > 0 ? (
                          st.attachments.map((att, aIdx) => (
                            <span key={aIdx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#222a3d] border border-[#3f4850]/50 text-[#93ccff] font-code text-[11px]">
                              <span className="material-symbols-outlined text-xs">attach_file</span>
                              {att.name} ({att.size})
                            </span>
                          ))
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#222a3d] border border-[#3f4850]/50 text-[#93ccff] font-code text-[11px]">
                            <span className="material-symbols-outlined text-xs">attach_file</span>
                            telemetri_step_{st.stepNumber}.log (Verified)
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => alert(`Pratinjau berkas log untuk Langkah 0${st.stepNumber} dibuka.`)}
                          className="px-2 py-1 rounded bg-[#222a3d] hover:bg-[#2d3449] text-[#dae2fd] text-[11px] transition-colors"
                        >
                          Pratinjau
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setOpenJustifyStep(openJustifyStep === st.stepNumber ? null : st.stepNumber)}
                          className="text-xs text-[#93ccff] hover:underline flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">edit_note</span>
                          <span>{st.justification ? 'Ubah Justifikasi' : '+ Tambah Justifikasi'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Inline Justification Form */}
                    {openJustifyStep === st.stepNumber && (
                      <div className="ml-9 p-3 rounded-xl bg-[#060e20] border border-[#93ccff]/50 space-y-2 mt-2">
                        <label className="text-xs font-semibold text-[#93ccff] flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">edit_note</span>
                          Justifikasi Teknis untuk Langkah 0{st.stepNumber}:
                        </label>
                        <textarea
                          rows={2}
                          value={stepJustificationInput[st.stepNumber] !== undefined ? stepJustificationInput[st.stepNumber] : (st.justification || '')}
                          onChange={(e) =>
                            setStepJustificationInput({
                              ...stepJustificationInput,
                              [st.stepNumber]: e.target.value,
                            })
                          }
                          placeholder="Tulis alasan justifikasi/solusi pengganti pada langkah ini..."
                          className="w-full p-2.5 rounded-lg bg-[#131b2e] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setOpenJustifyStep(null)}
                            className="px-2.5 py-1 text-xs text-[#89929b] hover:text-[#dae2fd]"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApplyJustification(st.stepNumber)}
                            className="px-3 py-1 bg-[#25a475] hover:bg-[#68dba9] text-[#00311f] font-headline text-xs font-bold rounded-lg shadow-sm"
                          >
                            Simpan Justifikasi
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              if (isActive) {
                return (
                  <div key={st.stepNumber} className="bg-[#171f33] border-2 border-[#93ccff]/70 rounded-xl p-4 space-y-3 relative overflow-hidden shadow-lg shadow-[#3198dc]/10">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded bg-[#3198dc]/20 border border-[#93ccff] text-[#93ccff] flex items-center justify-center shrink-0 mt-0.5">
                          <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2 font-code text-xs">
                            <span className="text-[#93ccff] font-bold">LANGKAH 0{st.stepNumber}</span>
                            <span
                              className={`px-2 py-0.5 rounded font-semibold border ${
                                stepTestRan
                                  ? 'bg-[#25a475]/20 text-[#68dba9] border-[#68dba9]/40'
                                  : 'bg-[#3198dc]/20 text-[#93ccff] border-[#93ccff]/40'
                              }`}
                            >
                              {stepTestRan ? 'Uji Berhasil Dilakukan (Siap Verifikasi)' : 'Tahap Uji / In-Progress'}
                            </span>
                            {st.isManual && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#68dba9]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold">
                                Manual Step IT
                              </span>
                            )}
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff]">
                              {st.type}
                            </span>
                          </div>
                          <h4 className="font-headline font-bold text-xs text-[#dae2fd] mt-0.5">
                            {st.title}
                          </h4>
                          <p className="font-body text-xs text-[#bfc7d2] mt-0.5 leading-relaxed">
                            {st.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handleRunActiveTest}
                          className="px-3 py-1.5 rounded-lg bg-[#3198dc] hover:bg-[#93ccff] text-white hover:text-[#002c47] font-headline text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-xs">play_arrow</span>
                          <span>Jalankan Test Sekarang</span>
                        </button>
                      </div>
                    </div>

                    {st.justification && (
                      <div className="ml-9 p-2.5 rounded-lg bg-[#060e20] border-l-2 border-[#68dba9] font-code text-xs text-[#68dba9] flex items-center justify-between">
                        <span>✓ Justifikasi: <strong className="text-[#dae2fd]">"{st.justification}"</strong></span>
                        <span className="text-[#89929b]">Disimpan</span>
                      </div>
                    )}

                    {/* Terminal Snippet Box */}
                    <div className="ml-9 bg-[#060e20] p-3 rounded-lg border border-[#3f4850]/50 font-code text-xs">
                      <div className="flex justify-between text-[#89929b] pb-1 border-b border-[#3f4850]/30 text-[11px]">
                        <span>CLI Terminal Stream (Diagnostic Probe)</span>
                        <span>target: {st.targetHost || ticket.assetTag}</span>
                      </div>
                      <div className="pt-2 text-[#bfc7d2] space-y-0.5">
                        <p><span className="text-[#93ccff]">$</span> probe-diagnostic -target "{st.targetHost || ticket.assetTag}" -verify-deep</p>
                        {stepTestRan ? (
                          <p className="text-[#68dba9] font-bold">
                            &gt; [SUCCESS] Diagnostic test execution completed with ZERO defects • Signal & Service 100% OK.
                          </p>
                        ) : (
                          <p className="text-[#89929b]">
                            &gt; [STANDBY] Tekan 'Jalankan Test Sekarang' untuk pengujian otomatis, atau gunakan form Justifikasi di bawah jika ada catatan teknis penyesuaian.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Quick Action Button if Test Ran */}
                    {stepTestRan && (
                      <div className="ml-9 p-3 rounded-xl bg-[#25a475]/15 border border-[#25a475]/40 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs text-[#68dba9] font-headline font-bold">
                          <span className="material-symbols-outlined text-base">check_circle</span>
                          <span>Hasil pengujian normal. Selesaikan langkah ini untuk melanjutkan ke langkah berikutnya?</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCompleteActiveStep(st.stepNumber)}
                          className="px-3.5 py-1.5 bg-[#25a475] hover:bg-[#68dba9] text-[#00311f] font-headline text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm font-bold">done_all</span>
                          <span>Verifikasi & Selesaikan Langkah 0{st.stepNumber}</span>
                        </button>
                      </div>
                    )}

                    {/* Justifikasi Teknis Box for Active Step */}
                    <div className="ml-9 p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/60 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-headline font-bold text-[#93ccff] flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-sm">edit_note</span>
                          Form Justifikasi Teknis Staf IT (Langkah 0{st.stepNumber}):
                        </span>
                        <span className="text-[10px] font-code text-[#89929b]">Catatan sinkron ke portal klien</span>
                      </div>
                      <textarea
                        rows={2}
                        value={stepJustificationInput[st.stepNumber] !== undefined ? stepJustificationInput[st.stepNumber] : (st.justification || '')}
                        onChange={(e) =>
                          setStepJustificationInput({
                            ...stepJustificationInput,
                            [st.stepNumber]: e.target.value,
                          })
                        }
                        placeholder="Masukkan justifikasi teknis (contoh: Pengecekan sensor berhasil, pasta termal Arctic MX-6 telah diaplikasikan merata)..."
                        className="w-full p-2.5 rounded-lg bg-[#131b2e] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleBypassStep(st.stepNumber)}
                          className="text-xs text-[#ffb77c] hover:underline flex items-center gap-1 font-code"
                        >
                          <span className="material-symbols-outlined text-xs">alt_route</span>
                          <span>Bypass Langkah Ini</span>
                        </button>
                        <div className="flex items-center gap-2">
                          {!stepTestRan && (
                            <button
                              type="button"
                              onClick={() => handleCompleteActiveStep(st.stepNumber)}
                              className="px-3 py-1.5 bg-[#222a3d] hover:bg-[#3198dc] text-[#93ccff] hover:text-[#002c47] font-headline text-xs font-bold rounded-lg border border-[#3f4850]/60 flex items-center gap-1 transition-all"
                            >
                              <span className="material-symbols-outlined text-xs">check</span>
                              <span>Tandai Selesai Langsung</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleApplyJustification(st.stepNumber)}
                            className="px-3.5 py-1.5 bg-[#25a475] hover:bg-[#68dba9] text-[#00311f] font-headline text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 active:scale-95 transition-all"
                          >
                            <span className="material-symbols-outlined text-sm font-bold">check_circle</span>
                            <span>Simpan Justifikasi & Selesaikan Step</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Attachment Row */}
                    <div className="ml-9 pt-2 border-t border-[#3f4850]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => alert('Pilih screenshot hasil pengujian/terminal')}
                          className="px-2.5 py-1 rounded border border-[#3f4850]/60 hover:border-[#93ccff] bg-[#222a3d] text-xs text-[#93ccff] flex items-center gap-1.5 transition-colors"
                        >
                          <span className="material-symbols-outlined text-sm">upload_file</span>
                          <span>Lampirkan Screenshot / Trace Log</span>
                        </button>
                        <span className="font-code text-[11px] text-[#89929b]">{stepTestRan ? '1 / 1 Dokumen Terverifikasi' : '0 / 1 Dokumen Diunggah'}</span>
                      </div>
                      <span className="font-code text-[11px] text-[#ffb4ab] flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">info</span>
                        Diperlukan sebelum sign-off klien
                      </span>
                    </div>
                  </div>
                );
              }

              // Queued Pending Step (idx > activeStepIndex)
              return (
                <div key={st.stepNumber} className="bg-[#101726]/70 border border-[#3f4850]/40 rounded-xl p-4 space-y-2 opacity-75 hover:opacity-100 transition-opacity">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded bg-[#222a3d] border border-[#3f4850]/60 text-[#89929b] flex items-center justify-center shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-sm">schedule</span>
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 font-code text-xs">
                          <span className="text-[#89929b] font-bold">LANGKAH 0{st.stepNumber}</span>
                          <span className="bg-[#222a3d] text-[#89929b] px-2 py-0.5 rounded text-[11px] font-code border border-[#3f4850]/40">
                            Antrean Langkah Berikutnya
                          </span>
                          {st.isManual && (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#68dba9]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold">
                              Manual Step IT
                            </span>
                          )}
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#222a3d] text-[#89929b]">
                            {st.type}
                          </span>
                        </div>
                        <h4 className="font-headline font-semibold text-xs text-[#dae2fd]/80 mt-0.5">
                          {st.title}
                        </h4>
                        <p className="font-body text-xs text-[#89929b] mt-0.5 leading-relaxed">
                          {st.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setFocusedStepNumber(st.stepNumber)}
                        className="px-2.5 py-1 rounded-lg bg-[#222a3d] hover:bg-[#3198dc] text-[#93ccff] hover:text-[#002c47] font-headline text-xs font-semibold border border-[#3f4850]/50 flex items-center gap-1 transition-colors"
                      >
                        <span className="material-symbols-outlined text-xs">play_circle</span>
                        <span>Kerjakan Sekarang</span>
                      </button>
                    </div>
                  </div>
                  <div className="ml-9 flex items-center gap-4 text-[11px] font-code text-[#89929b]">
                    <span>Estimasi: ~{st.estimatedMinutes} Menit</span>
                    <span>•</span>
                    <span>Risiko: {st.risk}</span>
                    <span>•</span>
                    <span>Target: {st.targetHost || ticket.assetTag}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Banner Jika Semua Langkah Telah Selesai */}
          {totalDoneCount === steps.length && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-[#25a475]/20 to-[#3198dc]/20 border border-[#25a475]/40 text-[#68dba9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#25a475]/30 border border-[#68dba9]/40 flex items-center justify-center text-[#68dba9] shrink-0">
                  <span className="material-symbols-outlined text-2xl font-bold">task_alt</span>
                </div>
                <div>
                  <div className="font-headline font-bold text-sm text-[#dae2fd]">
                    Seluruh {steps.length} Langkah Workflow Telah Tuntas!
                  </div>
                  <div className="font-body text-xs text-[#bfc7d2]">
                    Seluruh prosedur diagnostik & remediasi telah berhasil dieksekusi. Silakan klik tombol di bawah untuk meneruskan ke Verifikasi IT Manager.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#25a475] to-[#3198dc] hover:brightness-110 text-white font-headline text-xs font-bold shadow-lg transition-all active:scale-95 shrink-0 flex items-center justify-center gap-2"
              >
                <span>Kirim ke Verifikasi IT Manager</span>
                <span className="material-symbols-outlined text-sm font-bold">arrow_forward</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Column (4 cols): Bypass Prompt & Completion */}
        <div className="xl:col-span-4 space-y-4">
          {/* Bypass Prompt Panel */}
          <div className="bg-[#171f33] border border-[#3f4850]/50 rounded-2xl p-5 shadow-md space-y-3.5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded bg-[#3131c0]/30 text-[#c0c1ff] flex items-center justify-center border border-[#c0c1ff]/30">
                  <span className="material-symbols-outlined text-base">bolt</span>
                </div>
                <div>
                  <h4 className="font-headline font-bold text-xs text-[#dae2fd]">Penyelesaian Cepat (Bypass Prompt)</h4>
                  <span className="font-code text-[10px] text-[#93ccff]">Manual Override Workflow</span>
                </div>
              </div>
              <span className="text-[10px] font-code bg-[#222a3d] text-[#89929b] px-2 py-0.5 rounded border border-[#3f4850]/40">
                Opsional
              </span>
            </div>

            <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
              Jika masalah sudah terbukti selesai di dunia nyata tanpa menyelesaikan langkah yang tersisa, aktifkan bypass dengan menyertakan prompt konfirmasi resmi.
            </p>

            {/* Toggle Bypass */}
            <div className="p-3 bg-[#060e20] border border-[#3f4850]/50 rounded-xl flex items-center gap-2.5">
              <input
                type="checkbox"
                id="bypassToggle"
                checked={enableBypass}
                onChange={(e) => setEnableBypass(e.target.checked)}
                className="w-4 h-4 rounded bg-[#222a3d] border-[#3f4850] text-[#3198dc] focus:ring-[#3198dc]"
              />
              <label htmlFor="bypassToggle" className="font-headline font-bold text-xs text-[#dae2fd] cursor-pointer">
                Aktifkan Bypass Selesai Tanpa Langkah Tersisa
              </label>
            </div>

            {/* Prompt Textarea */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <label className="font-label text-[#dae2fd] font-semibold">
                  Alasan / Prompt Konfirmasi <span className="text-[#ffb4ab]">*</span>
                </label>
                <span className="font-code text-[10px] text-[#68dba9]">Terisi ({bypassText.length} Karakter)</span>
              </div>
              <textarea
                value={bypassText}
                onChange={(e) => setBypassText(e.target.value)}
                rows={4}
                disabled={!enableBypass}
                className="w-full p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/60 text-[#dae2fd] text-xs font-body leading-relaxed focus:outline-none focus:border-[#93ccff] disabled:opacity-50 transition-colors"
              />
            </div>

            <div className="p-2.5 rounded-lg bg-[#222a3d]/70 border border-[#3f4850]/40 flex items-start gap-2 text-xs">
              <span className="material-symbols-outlined text-[#93ccff] text-base shrink-0 mt-0.5">security</span>
              <p className="font-code text-[10px] text-[#bfc7d2] leading-tight">
                <strong className="text-[#93ccff]">Catatan Guardrail:</strong> Prompt ini akan dicatat permanen dalam audit trail dan log pelaporan penyelesaian kepada klien.
              </p>
            </div>
          </div>

          {/* Final Closure Card */}
          <div className="bg-[#171f33] border border-[#3f4850]/50 rounded-2xl p-5 shadow-lg space-y-4">
            <div>
              <span className="font-code text-[10px] uppercase font-bold text-[#89929b] tracking-wider block">
                Aksi Final Teknisi
              </span>
              <h4 className="font-headline font-bold text-sm text-[#dae2fd] mt-0.5">Penutupan Sesi Kerja</h4>
              <p className="font-body text-xs text-[#bfc7d2] mt-1 leading-relaxed">
                Tiket akan dialihkan ke status <strong className="text-[#68dba9]">"Verifikasi"</strong> (Tahap 1: Persetujuan IT Manager, lalu Tahap 2: Verifikasi Klien sebelum dipindahkan ke Riwayat Selesai).
              </p>
            </div>

            <div className="space-y-2 py-2 border-y border-[#3f4850]/40 text-xs font-body">
              <div className="flex justify-between">
                <span className="text-[#89929b]">Langkah Workflow:</span>
                <span className="font-code font-bold text-[#68dba9]">
                  {totalDoneCount}/{steps.length} Selesai {bypassedStepsCount > 0 ? `(${bypassedStepsCount} Bypassed)` : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#89929b]">Status SLA:</span>
                <span className="font-code font-bold text-[#68dba9]">
                  Memenuhi Target ({ticket.slaRemainingMinutes > 0 ? `${ticket.slaRemainingMinutes}m Tersisa` : '< 45m'})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#89929b]">Pelapor Siap Notifikasi:</span>
                <span className="font-code font-bold text-[#93ccff]">Ya (Push & Email)</span>
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              onClick={handleFinalSubmit}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#25a475] to-[#3198dc] hover:brightness-110 text-white font-headline text-xs font-bold shadow-lg shadow-[#25a475]/30 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">
                {(ticket.revisionCount || 0) > 0 ? 'published_with_changes' : 'task_alt'}
              </span>
              <span>
                {(ticket.revisionCount || 0) > 0
                  ? `Kirim Ulang ke IT Manager (Verifikasi Revisi #${ticket.revisionCount})`
                  : 'Selesaikan Penanganan Tiket & Kirim ke Verifikasi IT Manager'}
              </span>
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                onClick={() => alert('Sesi kerja disimpan sebagai draf.')}
                className="text-[#89929b] hover:text-[#dae2fd] transition-colors"
              >
                Tunda & Simpan Draft
              </button>
              <button
                onClick={() => alert('Eskalasi darurat ke tim L3 SRE dikirimkan.')}
                className="text-[#ffb4ab] hover:underline"
              >
                Eskalasi ke L3 SRE
              </button>
            </div>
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

      {/* Modal Takeover Pekerjaan kepada Sesama Staf IT (Kecuali IT Manager) */}
      {showTakeoverModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#131b2e] border-2 border-[#ffb77c]/50 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-scale-in my-8">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-[#3f4850]/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#ffb77c]/20 border border-[#ffb77c]/50 text-[#ffb77c] flex items-center justify-center shadow-inner">
                  <span className="material-symbols-outlined text-2xl">swap_horiz</span>
                </div>
                <div>
                  <h3 className="font-headline font-bold text-base text-[#dae2fd]">
                    Takeover / Serah Terima Pekerjaan Tiket
                  </h3>
                  <p className="font-code text-xs text-[#89929b]">
                    Tiket: <span className="text-[#93ccff] font-bold">{ticket.referenceCode}</span> • PIC Saat Ini:{' '}
                    <span className="text-[#ffb77c] font-semibold">{ticket.technicianName}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowTakeoverModal(false)}
                className="text-[#89929b] hover:text-[#dae2fd] p-1 rounded-lg hover:bg-[#222a3d] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* SOP ITSM Policy Notice: Kecuali IT Manager */}
            <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#ffb77c]/40 flex items-start gap-3 text-xs">
              <span className="material-symbols-outlined text-[#ffb77c] text-lg shrink-0 mt-0.5">policy</span>
              <div className="space-y-1">
                <strong className="text-[#ffb77c] font-semibold block">
                  Ketentuan SOP Serah Terima Tugas (Handover Policy):
                </strong>
                <p className="text-[#bfc7d2] leading-relaxed">
                  Pekerjaan tiket ini hanya dapat dialihkan kepada <strong>sesama Staf IT Lapangan</strong>. Sesuai matriks peran ITSM, <strong>IT Manager dikecualikan</strong> dari penugasan teknis operasional karena memegang wewenang verifikasi & persetujuan sign-off Tier-1.
                </p>
              </div>
            </div>

            <form onSubmit={handleExecuteTakeover} className="space-y-4">
              {/* IT Staff Selection List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#dae2fd] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm text-[#93ccff]">group</span>
                    Pilih Staf IT Penerima Takeover:
                  </label>
                  <span className="text-[11px] font-code text-[#89929b]">
                    {IT_STAFF_MEMBERS.filter((s) => !s.isManager).length} Staf Lapangan Siap Ditugaskan
                  </span>
                </div>

                {IT_STAFF_MEMBERS.filter((s) => !s.isManager).length <= 1 && (
                  <p className="text-[11px] text-[#ffb77c] bg-[#ffb77c]/10 border border-[#ffb77c]/30 p-2.5 rounded-lg">
                    Saat ini hanya terdapat 1 staf teknisi IT lapangan yang terdaftar aktif di antrean standby. Pendaftaran staf teknisi baru dapat dikelola melalui Database Karyawan & Master Pengguna.
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
                  {IT_STAFF_MEMBERS.map((staff) => {
                    const isManager = staff.isManager;
                    const isCurrentPic =
                      staff.name === ticket.technicianName ||
                      (ticket.technicianName
                        ? staff.name.toLowerCase().includes(ticket.technicianName.toLowerCase()) ||
                          ticket.technicianName.toLowerCase().includes(staff.name.toLowerCase())
                        : false);
                    const isSelected = selectedTakeoverStaff?.nik === staff.nik;

                    if (isManager) {
                      return (
                        <div
                          key={staff.nik}
                          className="p-3 rounded-xl border border-[#3f4850]/40 bg-[#060e20]/60 opacity-60 cursor-not-allowed flex items-center justify-between select-none"
                          title="IT Manager tidak dapat menerima takeover pekerjaan operasional lapangan"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-[#222a3d] text-[#89929b] flex items-center justify-center font-bold text-xs shrink-0">
                              {staff.avatar}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                <span className="font-semibold text-xs text-[#89929b] truncate">
                                  {staff.name}
                                </span>
                                <span className="material-symbols-outlined text-xs text-[#ffb4ab]">lock</span>
                              </div>
                              <span className="text-[10px] text-[#89929b] block truncate">{staff.role}</span>
                            </div>
                          </div>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-code bg-[#93000a]/40 text-[#ffb4ab] border border-[#ffb4ab]/30 shrink-0 font-bold">
                            Kecuali IT Manager
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={staff.nik}
                        onClick={() => {
                          if (!isCurrentPic) {
                            setSelectedTakeoverStaff(staff);
                          }
                        }}
                        className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                          isCurrentPic
                            ? 'border-[#3f4850]/40 bg-[#060e20] opacity-70 cursor-default'
                            : isSelected
                            ? 'border-2 border-[#ffb77c] bg-[#ffb77c]/15 shadow-md ring-1 ring-[#ffb77c]/40 cursor-pointer'
                            : 'border-[#3f4850]/40 bg-[#060e20] hover:border-[#ffb77c]/60 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                              isSelected ? 'bg-[#ffb77c] text-[#410002]' : 'bg-[#222a3d] text-[#93ccff]'
                            }`}
                          >
                            {staff.avatar}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-headline font-bold text-xs text-[#dae2fd] truncate">
                                {staff.name}
                              </span>
                              {isCurrentPic && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#3198dc]/20 text-[#93ccff]">
                                  PIC Saat Ini
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-[#bfc7d2] block truncate">{staff.specialty}</span>
                          </div>
                        </div>

                        <div className="text-right shrink-0 pl-2">
                          <span className="text-[10px] font-code text-[#68dba9] block">
                            ● {staff.status}
                          </span>
                          <span className="text-[9px] font-code text-[#89929b]">
                            Beban: {staff.activeTicketsCount} Tiket
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Alasan / Catatan Serah Terima (Handover Notes) */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#dae2fd] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#93ccff]">description</span>
                  Alasan Serah Terima / Catatan Teknis Handover:
                </label>

                {/* Quick Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Pergantian Shift Kerja Teknisi',
                    'Eskalasi ke Spesialis Jaringan/DB',
                    'Inspeksi Langsung / Penanganan Fisik',
                    'Pemerataan Beban Kerja Antrean',
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setTakeoverReason(chip)}
                      className="px-2.5 py-1 rounded-lg bg-[#060e20] hover:bg-[#222a3d] text-[11px] text-[#bfc7d2] border border-[#3f4850]/50 hover:border-[#ffb77c]/50 transition-colors cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  value={takeoverReason}
                  onChange={(e) => setTakeoverReason(e.target.value)}
                  placeholder="Tuliskan catatan teknis serah terima (langkah investigasi yang sudah berjalan, kendala spesifik yang ditemukan, tindak lanjut yang diperlukan)..."
                  className="w-full p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#ffb77c] outline-none"
                  required
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#3f4850]/40">
                <button
                  type="button"
                  onClick={() => setShowTakeoverModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] text-xs text-[#bfc7d2] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!selectedTakeoverStaff || selectedTakeoverStaff.isManager || selectedTakeoverStaff.name === ticket.technicianName}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ffb77c] to-[#f97316] text-[#410002] hover:brightness-110 font-headline font-bold text-xs shadow-lg flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">swap_horiz</span>
                  <span>
                    Konfirmasi Takeover ke {selectedTakeoverStaff?.name ? selectedTakeoverStaff.name.split(' ')[0] : 'Staf IT'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah Langkah Manual */}
      {showAddStepModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#131b2e] border border-[#3f4850]/60 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-scale-in">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
              <h3 className="font-headline font-bold text-sm text-[#dae2fd] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#93ccff]">add_circle</span>
                Tambah Langkah Manual Workflow
              </h3>
              <button
                type="button"
                onClick={() => setShowAddStepModal(false)}
                className="text-[#89929b] hover:text-[#dae2fd] cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveManualStep} className="space-y-3 text-xs">
              <div>
                <label className="text-[#dae2fd] font-semibold block mb-1">Judul Langkah Teknis:</label>
                <input
                  type="text"
                  value={newStepTitle}
                  onChange={(e) => setNewStepTitle(e.target.value)}
                  placeholder="Contoh: Pengujian Kabel LAN & Port Switch"
                  className="w-full p-2.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                  required
                />
              </div>
              <div>
                <label className="text-[#dae2fd] font-semibold block mb-1">Deskripsi & Prosedur:</label>
                <textarea
                  rows={3}
                  value={newStepDesc}
                  onChange={(e) => setNewStepDesc(e.target.value)}
                  placeholder="Deskripsikan langkah teknis yang akan dilakukan..."
                  className="w-full p-2.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[#dae2fd] font-semibold block mb-1">Estimasi Waktu (Menit):</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={newStepDuration}
                    onChange={(e) => setNewStepDuration(Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[#dae2fd] font-semibold block mb-1">Tingkat Risiko:</label>
                  <select
                    value={newStepRisk}
                    onChange={(e) => setNewStepRisk(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                  >
                    <option value="Rendah">Rendah (Read-only)</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Tinggi">Tinggi</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#3f4850]/40">
                <button
                  type="button"
                  onClick={() => setShowAddStepModal(false)}
                  className="px-3.5 py-1.5 text-xs text-[#89929b] hover:text-[#dae2fd] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#25a475] hover:bg-[#68dba9] text-[#00311f] font-headline text-xs font-bold rounded-lg shadow-sm cursor-pointer"
                >
                  Tambahkan Langkah
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Penampil Log Audit Komprehensif */}
      <AuditLogViewerModal
        isOpen={showAuditModal}
        onClose={() => setShowAuditModal(false)}
        ticket={ticket}
        title={`Log Audit Pengerjaan Tiket: ${ticket.referenceCode}`}
      />

      {/* Modal Penautan Aset / Pinjamkan Unit Buffer Pengganti */}
      <AssetAssignModal
        isOpen={showBufferStockModal}
        onClose={() => setShowBufferStockModal(false)}
        ticket={ticket}
        mode="buffer_stock"
        onAssignSuccess={handleBufferAssignSuccess}
      />
    </div>
  );
};
