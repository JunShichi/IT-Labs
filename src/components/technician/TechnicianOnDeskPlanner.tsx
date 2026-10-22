import React, { useState, useEffect } from 'react';
import { Ticket, WorkflowStep } from '../../types/itsm';
import { getTicketWorkflow, getTicketRCA } from '../../utils/workflowEngine';
import { DeviceSpecificationModal } from '../common/DeviceSpecificationModal';
import { getDeviceSpecification } from '../../utils/deviceSpecsHelper';
import { TicketClarificationModal, ClarificationPayload } from '../common/TicketClarificationModal';
import { AuditLogViewerModal } from '../common/AuditLogViewerModal';
import { detectDuplicateTicket, DuplicateDetectionResult } from '../../utils/duplicateDetector';

interface TechnicianOnDeskPlannerProps {
  ticket: Ticket | null;
  onApproveWorkflow: (ticketToApprove?: Ticket) => void;
  onRejectWorkflow: () => void;
  onRequestClarification?: (ticketId: string, payload: ClarificationPayload) => void;
  onSelectTicket: (ticket: Ticket) => void;
  onDeleteTicket?: (ticketId: string, reason?: string) => void;
  availableTickets: Ticket[];
}

export const TechnicianOnDeskPlanner: React.FC<TechnicianOnDeskPlannerProps> = ({
  ticket: selectedTicketProp,
  onApproveWorkflow,
  onRejectWorkflow,
  onRequestClarification,
  onSelectTicket,
  onDeleteTicket,
  availableTickets,
}) => {
  // Filter all ON_DESK tickets strictly
  const onDeskTickets = availableTickets.filter((t) => t.status === 'ON_DESK');

  // Active ticket must be an ON_DESK ticket. Never use a CLOSED, RESOLVED, or IN_PROGRESS ticket.
  const ticket: Ticket | null =
    selectedTicketProp && selectedTicketProp.status === 'ON_DESK' && onDeskTickets.some((t) => t.id === selectedTicketProp.id)
      ? selectedTicketProp
      : onDeskTickets.length > 0
      ? onDeskTickets[0]
      : null;

  const displayTickets = onDeskTickets;

  // Auto-sync parent selected ticket if active ticket resolved to a different ON_DESK ticket
  useEffect(() => {
    if (ticket && (!selectedTicketProp || selectedTicketProp.id !== ticket.id) && onSelectTicket) {
      onSelectTicket(ticket);
    }
  }, [ticket?.id]);

  if (!ticket) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        <div className="p-12 rounded-2xl bg-[#171f33] border border-[#3f4850]/40 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#3198dc]/15 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] mx-auto shadow-sm">
            <span className="material-symbols-outlined text-3xl">task_alt</span>
          </div>
          <div className="space-y-1">
            <h3 className="font-headline font-bold text-lg text-[#dae2fd]">
              Antrean On-Desk Bersih (0 Tiket Menunggu Triage)
            </h3>
            <p className="font-body text-xs text-[#bfc7d2] max-w-md mx-auto">
              Semua tiket yang diajukan telah selesai ditinjau dan dialihkan ke tahap pengerjaan atau telah ditutup. Tidak ada tiket pending di meja On-Desk.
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
  const [isClarificationModalOpen, setIsClarificationModalOpen] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);

  // State & Deteksi Duplikat Tiket Otomatis
  const [isDuplicateDismissed, setIsDuplicateDismissed] = useState(false);

  useEffect(() => {
    setIsDuplicateDismissed(false);
  }, [ticket?.id]);

  const duplicateAlert: DuplicateDetectionResult | null = ticket
    ? detectDuplicateTicket(
        {
          id: ticket.id,
          referenceCode: ticket.referenceCode,
          title: ticket.title,
          submitterNik: ticket.submitterNik,
          submitterName: ticket.submitterName,
          createdAt: ticket.createdAt,
          device: ticket.device,
        },
        availableTickets
      )
    : null;

  // State & Handler untuk Hapus Tiket (Duplikat Terinput 2 Kali)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState<Ticket | null>(null);
  const [deleteReason, setDeleteReason] = useState('Tiket duplikat (tidak sengaja terinput 2 kali oleh karyawan)');
  const [customDeleteReason, setCustomDeleteReason] = useState('');

  const handleOpenDeleteModal = (targetTicket: Ticket) => {
    setTicketToDelete(targetTicket);
    setDeleteReason('Tiket duplikat (tidak sengaja terinput 2 kali oleh karyawan)');
    setCustomDeleteReason('');
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!ticketToDelete) return;
    const finalReason = deleteReason === 'Lainnya' ? (customDeleteReason.trim() || 'Dihapus oleh staf IT') : deleteReason;
    if (onDeleteTicket) {
      onDeleteTicket(ticketToDelete.id, finalReason);
    }
    setIsDeleteModalOpen(false);
    setFeedbackToast(`Tiket #${ticketToDelete.referenceCode} berhasil dihapus dari antrean On-Desk.`);
    setTicketToDelete(null);
    setTimeout(() => setFeedbackToast(null), 3500);
  };

  // State untuk Modal Edit Parameter Langkah Kerja
  const [editingStep, setEditingStep] = useState<WorkflowStep | null>(null);
  const [editStepTitle, setEditStepTitle] = useState('');
  const [editStepDesc, setEditStepDesc] = useState('');
  const [editStepType, setEditStepType] = useState('Manual Check');
  const [editStepDuration, setEditStepDuration] = useState(5);
  const [editStepRisk, setEditStepRisk] = useState('Rendah');
  const [editStepTarget, setEditStepTarget] = useState('');

  const handleOpenEditStep = (step: WorkflowStep) => {
    setEditingStep(step);
    setEditStepTitle(step.title || '');
    setEditStepDesc(step.description || '');
    setEditStepType(step.type || 'Manual Check');
    setEditStepDuration(step.estimatedMinutes || 5);

    // Normalisasi tingkat risiko
    const r = (step.risk || '').toLowerCase();
    if (r.includes('tinggi')) {
      setEditStepRisk('Tinggi');
    } else if (r.includes('sedang')) {
      setEditStepRisk('Sedang');
    } else {
      setEditStepRisk('Rendah');
    }

    setEditStepTarget(step.targetHost || ticket.assetTag || 'Workstation Client');
  };

  const handleSaveEditStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStep) return;
    const updatedStep: WorkflowStep = {
      ...editingStep,
      title: editStepTitle.trim() || editingStep.title,
      description: editStepDesc.trim() || editingStep.description,
      type: editStepType,
      estimatedMinutes: Number(editStepDuration) || 5,
      risk: editStepRisk,
      targetHost: editStepTarget.trim() || editingStep.targetHost || ticket.assetTag || 'Workstation Client',
    };
    const nextSteps = steps.map((s) => (s.stepNumber === editingStep.stepNumber ? updatedStep : s));
    setSteps(nextSteps);
    if (ticket) {
      ticket.workflowSteps = nextSteps;
    }
    setEditingStep(null);
    setFeedbackToast(`Parameter langkah #0${editingStep.stepNumber} ("${updatedStep.title}") berhasil disimpan!`);
    setTimeout(() => setFeedbackToast(null), 3500);
  };

  const handleClarificationSubmit = (payload: ClarificationPayload) => {
    if (onRequestClarification) {
      onRequestClarification(ticket.id, payload);
    } else {
      onRejectWorkflow();
    }
    setFeedbackToast(
      payload.type === 'clarification'
        ? `Permintaan klarifikasi berhasil dikirimkan ke pemohon (${ticket.submitterName}) via ${payload.channels.join(', ')}!`
        : `Tiket ${ticket.referenceCode} telah ditolak sesuai ketentuan SOP IT Labs.`
    );
    setTimeout(() => setFeedbackToast(null), 4000);
  };

  // Sync steps and RCA whenever selected ticket changes
  useEffect(() => {
    setSteps(ticket.workflowSteps && ticket.workflowSteps.length > 0 ? ticket.workflowSteps : getTicketWorkflow(ticket));
  }, [ticket.id, ticket.workflowSteps]);


  const handleRegenerateWorkflow = () => {
    setIsRegenerating(true);
    setTimeout(() => {
      const regeneratedSteps = getTicketWorkflow(ticket);
      setSteps(regeneratedSteps);
      if (ticket) {
        ticket.workflowSteps = regeneratedSteps;
      }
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
      estimatedMinutes: 5,
      risk: 'Rendah',
      targetHost: ticket.assetTag || 'Workstation Client',
      isManual: true,
    };
    const nextSteps = [...steps, newStep];
    setSteps(nextSteps);
    if (ticket) {
      ticket.workflowSteps = nextSteps;
    }
    handleOpenEditStep(newStep);
  };

  const handleDeleteStep = (stepNum: number) => {
    const remaining = steps.filter((s) => s.stepNumber !== stepNum);
    const reindexed = remaining.map((s, idx) => ({ ...s, stepNumber: idx + 1 }));
    setSteps(reindexed);
    if (ticket) {
      ticket.workflowSteps = reindexed;
    }
    setFeedbackToast(`Langkah #${stepNum} berhasil dihapus dari rantai eksekusi.`);
    setTimeout(() => setFeedbackToast(null), 3000);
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

        {/* Status Banner Permintaan Klarifikasi Aktif */}
        {ticket.clarificationRequest && (
          <div
            className={`p-4 rounded-xl border flex items-start justify-between gap-3 shadow-md ${
              ticket.clarificationRequest.type === 'rejection'
                ? 'bg-[#ba1a1a]/15 border-[#ffb4ab]/40 text-[#ffb4ab]'
                : 'bg-[#e06d00]/15 border-[#ffb870]/40 text-[#ffb870]'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  ticket.clarificationRequest.type === 'rejection'
                    ? 'bg-[#ba1a1a]/30 text-[#ffb4ab]'
                    : 'bg-[#e06d00]/30 text-[#ffb870]'
                }`}
              >
                <span className="material-symbols-outlined text-lg">
                  {ticket.clarificationRequest.type === 'rejection' ? 'cancel' : 'contact_support'}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-headline font-bold text-xs text-[#dae2fd]">
                    {ticket.clarificationRequest.type === 'rejection'
                      ? 'Tiket Berstatus Ditolak (Kasus Ditutup)'
                      : 'Menunggu Tanggapan Klarifikasi dari Pemohon'}
                  </span>
                  <span className="font-code text-[10px] text-[#89929b]">
                    • {ticket.clarificationRequest.requestedAt} oleh {ticket.clarificationRequest.technicianName}
                  </span>
                </div>
                <p className="font-body text-xs text-[#dae2fd] whitespace-pre-line">
                  "{ticket.clarificationRequest.message}"
                </p>
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] font-code text-[#bfc7d2]">
                  <span>Saluran terkirim:</span>
                  {ticket.clarificationRequest.channels.map((ch, idx) => (
                    <span
                      key={idx}
                      className="px-1.5 py-0.5 rounded bg-[#131b2e] border border-[#3f4850]/40 text-[#dae2fd]"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsClarificationModalOpen(true)}
              className="text-[11px] font-headline font-semibold text-[#93ccff] hover:underline shrink-0 flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-xs">edit</span>
              <span>Ubah Catatan</span>
            </button>
          </div>
        )}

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

      {/* Banner Peringatan Deteksi Tiket Duplikat Otomatis */}
      {duplicateAlert && !isDuplicateDismissed && (
        <div className="p-4 rounded-xl bg-[#ba1a1a]/15 border-2 border-[#ffb4ab]/60 shadow-xl space-y-3 animate-fadeIn">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#ba1a1a]/30 text-[#ffb4ab] flex items-center justify-center shrink-0 border border-[#ffb4ab]/50 mt-0.5">
                <span className="material-symbols-outlined text-xl animate-pulse">difference</span>
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-code font-bold bg-[#ba1a1a] text-white">
                    {duplicateAlert.severity} ALERT ({duplicateAlert.confidence}% KEMIRIPAN)
                  </span>
                  <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                    Peringatan Sistem: Terdeteksi Tiket Duplikat dari Pelapor yang Sama
                  </h3>
                </div>
                <p className="font-body text-xs text-[#ffb4ab] leading-relaxed">
                  {duplicateAlert.reason}.
                </p>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-code text-[#bfc7d2] pt-0.5">
                  <span className="text-[#93ccff] font-bold">Pelapor: {duplicateAlert.reporterDetail}</span>
                  <span>•</span>
                  <span>{duplicateAlert.timeDetail}</span>
                  <span>•</span>
                  <span className="bg-[#131b2e] px-2 py-0.5 rounded border border-[#3f4850]/50 text-[#dae2fd]">
                    Tiket Kembar: <strong className="text-[#93ccff]">#{duplicateAlert.matchedTicket.referenceCode}</strong> ({duplicateAlert.matchedTicket.statusLabel})
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
              <button
                type="button"
                onClick={() => onSelectTicket(duplicateAlert.matchedTicket)}
                className="px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#93ccff]/40 text-[#93ccff] font-headline text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                title="Buka tiket pasangan yang serupa"
              >
                <span className="material-symbols-outlined text-sm">visibility</span>
                <span>Lihat #{duplicateAlert.matchedTicket.referenceCode}</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenDeleteModal(ticket)}
                className="px-3 py-1.5 rounded-lg bg-[#ba1a1a] hover:bg-[#ff5449] text-white font-headline text-xs font-bold flex items-center gap-1 shadow-md transition-all active:scale-95 cursor-pointer"
                title="Hapus tiket duplikat ini"
              >
                <span className="material-symbols-outlined text-sm">delete_forever</span>
                <span>Hapus Tiket Ini</span>
              </button>
              <button
                type="button"
                onClick={() => setIsDuplicateDismissed(true)}
                className="p-1.5 text-[#89929b] hover:text-[#dae2fd] hover:bg-[#222a3d] rounded-lg transition-colors cursor-pointer"
                title="Abaikan peringatan ini"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>
          </div>
        </div>
      )}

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

            const cardDuplicateAlert = detectDuplicateTicket(
              {
                id: c.id,
                referenceCode: c.referenceCode,
                title: c.title,
                submitterNik: c.submitterNik,
                submitterName: c.submitterName,
                createdAt: c.createdAt,
                device: c.device,
              },
              availableTickets
            );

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
                  {cardDuplicateAlert && (
                    <div className="flex items-center gap-1 text-[10px] font-code text-[#ffb4ab] bg-[#ba1a1a]/25 px-1.5 py-0.5 rounded border border-[#ffb4ab]/40">
                      <span className="material-symbols-outlined text-[12px] animate-pulse">warning</span>
                      <span className="font-bold">Duplikat Terdeteksi</span>
                      <span className="text-[9px] text-[#bfc7d2]">({cardDuplicateAlert.confidence}%)</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[#3f4850]/30 flex items-center justify-between font-body text-xs text-[#89929b]">
                  <span className="truncate max-w-[130px]">{c.submitterName}</span>
                  <div className="flex items-center space-x-1.5 shrink-0">
                    <span className="font-code text-[11px] text-[#ffb4ab] font-bold">{c.slaTargetFormatted}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenDeleteModal(c);
                      }}
                      className="p-1 rounded hover:bg-[#ba1a1a]/30 text-[#89929b] hover:text-[#ffb4ab] transition-colors cursor-pointer"
                      title="Hapus Tiket (Duplikat / Tidak Sengaja Terinput)"
                    >
                      <span className="material-symbols-outlined text-[15px]">delete</span>
                    </button>
                  </div>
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
            <div className="flex items-center space-x-2.5">
              {duplicateAlert && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ba1a1a]/25 border border-[#ffb4ab]/50 text-[#ffb4ab] font-code text-[11px] font-bold">
                  <span className="material-symbols-outlined text-[13px] animate-pulse">warning</span>
                  Duplikat #{duplicateAlert.matchedTicket.referenceCode}
                </span>
              )}
              <span className="font-code text-xs text-[#89929b]">Kategori: {ticket.category}</span>
              <button
                type="button"
                onClick={() => handleOpenDeleteModal(ticket)}
                className="px-2.5 py-1 rounded-lg bg-[#ba1a1a]/15 hover:bg-[#ba1a1a]/30 border border-[#ffb4ab]/40 text-[#ffb4ab] font-headline text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                title="Hapus tiket jika karyawan tidak sengaja menginput 2 kali"
              >
                <span className="material-symbols-outlined text-sm">delete</span>
                <span>Hapus Tiket</span>
              </button>
            </div>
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
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#222a3d] text-[#68dba9] border border-[#68dba9]/30">
                  Auto-Pulled
                </span>
                <button
                  type="button"
                  onClick={() => setShowAuditModal(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-code text-[#93ccff] hover:underline cursor-pointer"
                  title="Buka Rekam Jejak Log Audit Forensik"
                >
                  <span className="material-symbols-outlined text-xs">open_in_new</span>
                  <span>Buka Log ({ticket.logs?.length || 3})</span>
                </button>
              </div>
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
                    type="button"
                    onClick={() => handleOpenEditStep(st)}
                    className="p-1.5 rounded-lg bg-[#222a3d] hover:bg-[#3198dc]/30 hover:text-[#93ccff] text-[#89929b] border border-[#3f4850]/50 hover:border-[#93ccff]/50 transition-colors cursor-pointer"
                    title="Edit Parameter Langkah Kerja"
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
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => setIsClarificationModalOpen(true)}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-[#222a3d] border border-[#ffb870]/40 text-[#ffb870] font-headline text-xs font-semibold hover:bg-[#e06d00]/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">contact_support</span>
              <span>Tolak / Minta Klarifikasi</span>
            </button>
            <button
              type="button"
              onClick={() => handleOpenDeleteModal(ticket)}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-[#ba1a1a]/15 hover:bg-[#ba1a1a]/25 border border-[#ffb4ab]/40 text-[#ffb4ab] font-headline text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              title="Hapus tiket jika karyawan tidak sengaja mengajukan 2 kali (duplikat)"
            >
              <span className="material-symbols-outlined text-sm">delete_forever</span>
              <span>Hapus Tiket Duplikat</span>
            </button>
            <button
              onClick={() => alert('Tiket dialihkan ke Tim L3 Network Security Ops.')}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-[#222a3d] border border-[#3f4850] text-[#bfc7d2] font-headline text-xs font-semibold hover:text-[#dae2fd] transition-colors"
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

      {/* Dialog Klarifikasi / Penolakan Tiket On-Desk */}
      <TicketClarificationModal
        isOpen={isClarificationModalOpen}
        onClose={() => setIsClarificationModalOpen(false)}
        ticket={ticket}
        onSubmit={handleClarificationSubmit}
      />

      {/* Modal Log Audit Komprehensif */}
      <AuditLogViewerModal
        isOpen={showAuditModal}
        onClose={() => setShowAuditModal(false)}
        ticket={ticket}
        title={`Log Audit Tiket On-Desk: ${ticket.referenceCode}`}
      />

      {/* Modal Edit Parameter Langkah Kerja */}
      {editingStep && (
        <div
          className="fixed inset-0 z-[80] bg-[#060e20]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingStep(null);
          }}
        >
          <div className="bg-[#131b2e] border border-[#3f4850]/80 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center border border-[#93ccff]/40">
                  <span className="material-symbols-outlined text-base">tune</span>
                </div>
                <div>
                  <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                    Edit Parameter Langkah Kerja
                  </h3>
                  <p className="font-code text-[11px] text-[#89929b]">
                    Langkah #0{editingStep.stepNumber} • {ticket.referenceCode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingStep(null)}
                className="text-[#89929b] hover:text-[#dae2fd] cursor-pointer p-1 rounded-lg hover:bg-[#222a3d] transition-colors"
                title="Tutup Modal"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveEditStep} className="space-y-3.5 text-xs">
              <div>
                <label className="text-[#dae2fd] font-semibold block mb-1">Judul Langkah Kerja:</label>
                <input
                  type="text"
                  value={editStepTitle}
                  onChange={(e) => setEditStepTitle(e.target.value)}
                  placeholder="Contoh: Pengujian Kabel LAN & Port Switch"
                  className="w-full p-2.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[#dae2fd] font-semibold block mb-1">Tipe / Kategori Eksekusi:</label>
                <select
                  value={editStepType}
                  onChange={(e) => setEditStepType(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                >
                  <option value="Manual Check">Manual Check (Pemeriksaan Manual / Visual)</option>
                  <option value="Automated Script">Automated Script (Skrip Diagnostik Otomatis)</option>
                  <option value="Physical Inspection">Physical Inspection (Inspeksi Fisik Hardware)</option>
                  <option value="Thermal & Cooling">Thermal & Cooling (Pengujian Suhu & Heatsink)</option>
                  <option value="Network Validation">Network Validation (Validasi Port Jaringan & Ping)</option>
                  <option value="Software / OS Patch">Software / OS Patch (Instalasi & Konfigurasi)</option>
                  <option value="Component Replacement">Component Replacement (Penggantian Komponen/Sparepart)</option>
                  {![
                    'Manual Check',
                    'Automated Script',
                    'Physical Inspection',
                    'Thermal & Cooling',
                    'Network Validation',
                    'Software / OS Patch',
                    'Component Replacement',
                  ].includes(editStepType) && (
                    <option value={editStepType}>{editStepType} (Custom)</option>
                  )}
                </select>
              </div>

              <div>
                <label className="text-[#dae2fd] font-semibold block mb-1">Deskripsi Prosedur Langkah:</label>
                <textarea
                  rows={3}
                  value={editStepDesc}
                  onChange={(e) => setEditStepDesc(e.target.value)}
                  placeholder="Deskripsikan prosedur pengerjaan langkah teknis ini..."
                  className="w-full p-2.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[#dae2fd] font-semibold block mb-1">Estimasi Durasi (Menit):</label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    value={editStepDuration}
                    onChange={(e) => setEditStepDuration(Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-[#dae2fd] font-semibold block mb-1">Tingkat Risiko:</label>
                  <select
                    value={editStepRisk}
                    onChange={(e) => setEditStepRisk(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                  >
                    <option value="Rendah">Rendah (Non-intrusive)</option>
                    <option value="Sedang">Sedang (Perlu restart/service reload)</option>
                    <option value="Tinggi">Tinggi (Bongkar hardware / potong koneksi)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[#dae2fd] font-semibold block mb-1">Target Host / Perangkat:</label>
                <input
                  type="text"
                  value={editStepTarget}
                  onChange={(e) => setEditStepTarget(e.target.value)}
                  placeholder="Contoh: ITL-NBK-2023-55409 / Workstation Client"
                  className="w-full p-2.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#93ccff] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#3f4850]/40">
                <button
                  type="button"
                  onClick={() => setEditingStep(null)}
                  className="px-4 py-2 text-xs text-[#89929b] hover:text-[#dae2fd] bg-[#222a3d] hover:bg-[#2d3449] rounded-lg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] hover:text-white font-headline text-xs font-bold rounded-lg transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">save</span>
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Tiket Duplikat */}
      {isDeleteModalOpen && ticketToDelete && (
        <div
          className="fixed inset-0 z-[85] bg-[#060e20]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsDeleteModalOpen(false);
          }}
        >
          <div className="bg-[#131b2e] border border-[#ffb4ab]/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#ba1a1a]/25 text-[#ffb4ab] flex items-center justify-center border border-[#ffb4ab]/40">
                  <span className="material-symbols-outlined text-xl">delete_forever</span>
                </div>
                <div>
                  <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                    Hapus Tiket On-Desk
                  </h3>
                  <p className="font-code text-[11px] text-[#ffb4ab]">
                    Kasus: #{ticketToDelete.referenceCode} • {ticketToDelete.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="text-[#89929b] hover:text-[#dae2fd] cursor-pointer p-1 rounded-lg hover:bg-[#222a3d] transition-colors"
                title="Tutup Modal"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#ba1a1a]/10 border border-[#ffb4ab]/30 text-[#dae2fd] space-y-1.5">
                <div className="flex items-center gap-1.5 text-[#ffb4ab] font-bold">
                  <span className="material-symbols-outlined text-sm">warning</span>
                  <span>Perhatian: Penghapusan Tiket Antrean</span>
                </div>
                <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
                  Fitur ini digunakan jika <strong>karyawan ({ticketToDelete.submitterName}) tidak sengaja menginput tiket 2 kali (duplikat)</strong>, atau tiket yang diajukan keliru. Tiket ini akan dihapus dari antrean On-Desk staf IT.
                </p>
                <div className="pt-1.5 flex items-center gap-2 font-code text-[10px] text-[#89929b]">
                  <span>Pelapor: {ticketToDelete.submitterName} ({ticketToDelete.submitterDivision})</span>
                  <span>•</span>
                  <span>NIK: {ticketToDelete.submitterNik}</span>
                </div>
              </div>

              <div>
                <label className="text-[#dae2fd] font-semibold block mb-1.5">
                  Pilih Alasan Penghapusan:
                </label>
                <div className="space-y-2">
                  {[
                    'Tiket duplikat (tidak sengaja terinput 2 kali oleh karyawan)',
                    'Pelaporan kendala yang sama sudah aktif ditangani di tiket lain',
                    'Salah input perangkat atau kategori oleh karyawan',
                    'Lainnya',
                  ].map((opt) => (
                    <label
                      key={opt}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                        deleteReason === opt
                          ? 'bg-[#ba1a1a]/15 border-[#ffb4ab]/60 text-[#dae2fd]'
                          : 'bg-[#060e20] border-[#3f4850]/50 text-[#bfc7d2] hover:border-[#89929b]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="deleteReasonOption"
                        value={opt}
                        checked={deleteReason === opt}
                        onChange={(e) => setDeleteReason(e.target.value)}
                        className="text-[#ffb4ab] focus:ring-[#ba1a1a]"
                      />
                      <span className="text-xs">
                        {opt === 'Lainnya' ? 'Lainnya (Tulis alasan khusus di bawah)' : opt}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {deleteReason === 'Lainnya' && (
                <div>
                  <label className="text-[#dae2fd] font-semibold block mb-1">
                    Detail Alasan Khusus:
                  </label>
                  <textarea
                    rows={2}
                    value={customDeleteReason}
                    onChange={(e) => setCustomDeleteReason(e.target.value)}
                    placeholder="Tuliskan keterangan mengapa tiket ini dihapus..."
                    className="w-full p-2.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] focus:border-[#ffb4ab] outline-none"
                    required
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#3f4850]/40">
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-4 py-2 text-xs text-[#89929b] hover:text-[#dae2fd] bg-[#222a3d] hover:bg-[#2d3449] rounded-lg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 bg-[#ba1a1a] hover:bg-[#ff5449] text-white font-headline text-xs font-bold rounded-lg transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                  <span>Hapus Tiket Permanen</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Feedback Toast */}
      {feedbackToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border border-[#ffb870]/50 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-bounce">
          <div className="w-7 h-7 rounded bg-[#e06d00]/20 text-[#ffb870] flex items-center justify-center">
            <span className="material-symbols-outlined text-base">send</span>
          </div>
          <div className="font-headline font-semibold text-xs text-[#dae2fd]">
            {feedbackToast}
          </div>
        </div>
      )}
    </div>
  );
};
