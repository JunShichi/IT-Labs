import React, { useState } from 'react';
import { Ticket } from '../../types/itsm';
import { getTicketWorkflow } from '../../utils/workflowEngine';
import { EvidencePreviewModal, EvidenceFileItem } from '../common/EvidencePreviewModal';
import { AuditLogViewerModal } from '../common/AuditLogViewerModal';

interface ITManagerVerificationViewProps {
  ticket: Ticket | null;
  availableTickets: Ticket[];
  onSelectTicket: (ticket: Ticket) => void;
  onApprove: (ticketId: string) => void;
  onRequestRevision: (ticketId: string, notes: string) => void;
  onOpenDeviceSpecs?: (ticket: Ticket) => void;
}

export const ITManagerVerificationView: React.FC<ITManagerVerificationViewProps> = ({
  ticket,
  availableTickets,
  onSelectTicket,
  onApprove,
  onRequestRevision,
  onOpenDeviceSpecs,
}) => {
  // Filter tickets that are strictly under verification (never show CLOSED, RESOLVED, or other history tickets)
  const verificationTickets = availableTickets.filter(
    (t) => t.status === 'UNDER_VERIFICATION' && !t.isFinalClosed
  );
  const activeTicket: Ticket | null =
    ticket &&
    ticket.status === 'UNDER_VERIFICATION' &&
    !ticket.isFinalClosed &&
    verificationTickets.some((t) => t.id === ticket.id)
      ? ticket
      : verificationTickets.length > 0
      ? verificationTickets[0]
      : null;

  // Auto-sync parent selected ticket if active ticket resolved to a different UNDER_VERIFICATION ticket
  React.useEffect(() => {
    if (activeTicket && (!ticket || ticket.id !== activeTicket.id) && onSelectTicket) {
      onSelectTicket(activeTicket);
    }
  }, [activeTicket?.id]);

  // Modal State for Revision Notes
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState('');
  const [selectedQuickChip, setSelectedQuickChip] = useState('');
  const [isSubmittingRevision, setIsSubmittingRevision] = useState(false);

  // Evidence Preview Modal State
  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState(false);
  const [selectedEvidenceIndex, setSelectedEvidenceIndex] = useState(0);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  const defaultEvidenceList: EvidenceFileItem[] = [
    { name: 'hwmonitor_telemetry_dump.csv', size: '28 KB', type: 'log' },
    { name: 'esd_safety_checklist.pdf', size: '85 KB', type: 'doc' },
    { name: 'chassis_fan_cleaning_photo.jpg', size: '420 KB', type: 'image' },
    { name: 'thermal_paste_pattern.png', size: '310 KB', type: 'image' },
    { name: 'sap_finance_handshake_audit.log', size: '14 KB', type: 'log' },
  ];
  const evidenceList: EvidenceFileItem[] = (activeTicket?.evidenceFiles && activeTicket.evidenceFiles.length > 0)
    ? activeTicket.evidenceFiles
    : defaultEvidenceList;

  const quickRevisionChips = [
    'Lakukan stress-test beban suhu & stabilitas GPU minimal 15 menit',
    'Uji ping kontinuitas koneksi VPN 100 paket tanpa ada packet loss',
    'Sertakan screenshot verifikasi handshake TLS 1.3 cert-root-2025',
    'Uji coba handshake modul SAP Finance dengan kredensial uji coba',
    'Lengkapi dokumentasi dan justifikasi teknis pada checklist workflow',
  ];

  const handleChipClick = (chip: string) => {
    setSelectedQuickChip(chip);
    setRevisionNotes((prev) => (prev ? `${prev}\n• ${chip}` : `• ${chip}`));
  };

  const handleSubmitRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    if (!revisionNotes.trim()) {
      alert('Mohon cantumkan notes atau arahan perbaikan sebelum melempar kembali tiket ke teknisi.');
      return;
    }

    setIsSubmittingRevision(true);
    setTimeout(() => {
      onRequestRevision(activeTicket.id, revisionNotes.trim());
      setIsSubmittingRevision(false);
      setIsRevisionModalOpen(false);
      setRevisionNotes('');
      setSelectedQuickChip('');
    }, 400);
  };

  if (!activeTicket) {
    return (
      <div className="max-w-md mx-auto space-y-3 sm:space-y-6 pt-2 sm:pt-4">
        <div className="p-4 sm:p-8 rounded-xl sm:rounded-2xl bg-[#131b2e] border border-[#3f4850]/40 text-center space-y-2.5 sm:space-y-4 shadow-lg">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-[#a882ff]/15 border border-[#a882ff]/40 flex items-center justify-center text-[#c0a2ff] mx-auto shadow-sm">
            <span className="material-symbols-outlined text-xl sm:text-3xl">task_alt</span>
          </div>
          <div className="space-y-1">
            <h3 className="font-headline font-bold text-sm sm:text-base md:text-lg text-[#dae2fd]">
              Semua Tiket Telah Selesai Ditinjau (Zero Pending Approval)
            </h3>
            <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] max-w-sm mx-auto leading-relaxed">
              Tidak ada tiket staf IT yang saat ini menunggu verifikasi kepatuhan SOP dari IT Operations Manager. Anda dapat memantau antrean tiket global atau log audit.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const steps = activeTicket.workflowSteps && activeTicket.workflowSteps.length > 0
    ? activeTicket.workflowSteps
    : getTicketWorkflow(activeTicket);

  const completedStepsCount = steps.filter((s) => s.status === 'COMPLETED').length;
  const isAllStepsCompleted = completedStepsCount === steps.length;
  const revisionCount = activeTicket.revisionCount || 0;

  return (
    <div className="space-y-3.5 sm:space-y-6 max-w-7xl mx-auto pb-8 sm:pb-12">
      {/* Top Breadcrumb & Authority Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#89929b] border-b border-[#3f4850]/40 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[#a882ff] font-semibold flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">verified_user</span>
            Portal IT Manager
          </span>
          <span>/</span>
          <span>Verifikasi & Review Pekerjaan</span>
          <span>/</span>
          <span className="font-code text-[#93ccff] font-bold">{activeTicket.referenceCode}</span>
          {revisionCount > 0 && (
            <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#ffb4ab]/20 text-[#ffb4ab] border border-[#ffb4ab]/40 font-bold">
              Revisi Ke-{revisionCount}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2 font-code text-[11px]">
          <span className="px-2.5 py-0.5 rounded-full bg-[#a882ff]/20 border border-[#a882ff]/40 text-[#c0a2ff] font-bold">
            Supervisor Gate: IT Operations Manager
          </span>
        </div>
      </div>

      {/* TOP CAROUSEL: Antrean Tiket Menunggu Review IT Manager */}
      <section className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 backdrop-blur-md space-y-2.5 sm:space-y-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 border-b border-[#3f4850]/30 pb-2.5 sm:pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-[#a882ff]/15 border border-[#a882ff]/30 flex items-center justify-center text-[#c0a2ff]">
              <span className="material-symbols-outlined text-lg sm:text-xl">fact_check</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-headline font-bold text-xs sm:text-sm text-[#dae2fd]">
                  Tiket Menunggu Verifikasi IT Manager
                </h3>
                <span className="px-1.5 sm:px-2 py-0.2 sm:py-0.5 rounded text-[9px] sm:text-[10px] font-code bg-[#a882ff]/20 text-[#c0a2ff] border border-[#a882ff]/30 font-bold">
                  {verificationTickets.length} Menunggu
                </span>
              </div>
              <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2]">
                Tinjau kepatuhan to-do list, telemetri, dan kelengkapan bukti sebelum persetujuan.
              </p>
            </div>
          </div>

          <div className="text-[10px] sm:text-[11px] font-code text-[#89929b]">
            Pilih tiket untuk review
          </div>
        </div>

        {/* Carousel Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3">
          {verificationTickets.map((t) => {
            const isSelected = t.id === activeTicket.id;
            const revNum = t.revisionCount || 0;
            return (
              <div
                key={t.id}
                onClick={() => onSelectTicket(t)}
                className={`p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-2 sm:space-y-2.5 relative ${
                  isSelected
                    ? 'border-2 border-[#a882ff] bg-[#222a3d] shadow-lg ring-1 ring-[#a882ff]/30'
                    : 'border-[#3f4850]/40 bg-[#131b2e]/70 hover:border-[#89929b] opacity-85 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-code text-xs font-bold text-[#93ccff]">{t.referenceCode}</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#ffb4ab]/20 text-[#ffb4ab] font-bold">
                      {t.priority}
                    </span>
                  </div>
                  {revNum > 0 ? (
                    <span className="px-2 py-0.5 rounded text-[9px] font-code bg-[#ffb4ab]/20 text-[#ffb4ab] font-bold border border-[#ffb4ab]/40">
                      Revisi #{revNum}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[9px] font-code bg-[#68dba9]/20 text-[#68dba9] font-bold">
                      Baru Selesai
                    </span>
                  )}
                </div>

                <h4 className="font-headline font-semibold text-xs text-[#dae2fd] line-clamp-2">
                  {t.title}
                </h4>

                <div className="pt-1.5 sm:pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-[10px] sm:text-[11px] font-code text-[#89929b]">
                  <span className="truncate max-w-[120px] text-[#bfc7d2]">{t.submitterName}</span>
                  <span className="text-[#a882ff] font-semibold">PIC: {t.technicianName}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Review Section: Split into 2 Columns */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* KOLOM KIRI (7 Kolom): Detail Tiket, To-Do List Workflow & Bukti */}
        <div className="xl:col-span-7 space-y-3.5 sm:space-y-5">
          {/* Active Ticket Card Header */}
          <div className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 backdrop-blur-md space-y-3 sm:space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center gap-2">
                <span className="font-code text-sm font-bold text-[#93ccff] bg-[#222a3d] px-2.5 py-1 rounded border border-[#3f4850]/40">
                  {activeTicket.referenceCode}
                </span>
                <span className="px-2.5 py-1 rounded text-xs font-code font-bold bg-[#ffb4ab]/20 text-[#ffb4ab] border border-[#ffb4ab]/30">
                  {activeTicket.priorityLabel}
                </span>
                <span className="px-2.5 py-1 rounded text-xs font-code font-bold bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30">
                  {activeTicket.category}
                </span>
              </div>
              {onOpenDeviceSpecs && (
                <button
                  onClick={() => onOpenDeviceSpecs(activeTicket)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-xs font-code text-[#93ccff] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">devices</span>
                  <span>Spek Hardware</span>
                </button>
              )}
            </div>

            <div>
              <h3 className="font-headline font-bold text-base text-[#dae2fd]">
                {activeTicket.title}
              </h3>
              <p className="font-body text-xs text-[#bfc7d2] mt-1.5 leading-relaxed">
                {activeTicket.description}
              </p>
            </div>

            {/* Reporter & Unit Information Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1">
                <span className="font-label text-[11px] text-[#89929b] block">Karyawan Pelapor</span>
                <div className="font-headline font-semibold text-[#dae2fd]">{activeTicket.submitterName}</div>
                <div className="font-code text-[11px] text-[#93ccff]">
                  {activeTicket.submitterDivision} ({activeTicket.submitterNik})
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1">
                <span className="font-label text-[11px] text-[#89929b] block">Perangkat & S/N Tag</span>
                <div className="font-headline font-semibold text-[#dae2fd] truncate">{activeTicket.device}</div>
                <div className="font-code text-[11px] text-[#68dba9]">
                  Asset S/N: {activeTicket.assetTag}
                </div>
              </div>
            </div>

            {/* Banner PIC Staf IT */}
            <div className="p-3 rounded-xl bg-[#222a3d]/70 border border-[#3f4850]/40 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#25a475]/20 border border-[#68dba9]/40 flex items-center justify-center text-[#68dba9] font-bold text-xs">
                  {activeTicket.technicianAvatar || 'IT'}
                </div>
                <div>
                  <div className="font-headline font-bold text-xs text-[#dae2fd]">
                    Dikerjakan oleh: {activeTicket.technicianName}
                  </div>
                  <div className="font-code text-[11px] text-[#89929b]">
                    {activeTicket.technicianRole} • Selesai 100%
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded font-code text-[10px] bg-[#25a475]/20 text-[#68dba9] font-bold border border-[#68dba9]/30">
                Pengerjaan Selesai
              </span>
            </div>

            {/* Riwayat Catatan Revisi Sebelumnya (Jika Ada) */}
            {revisionCount > 0 && activeTicket.managerRevisionNotes && (
              <div className="p-4 rounded-xl bg-[#ffb4ab]/10 border border-[#ffb4ab]/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#ffb4ab] font-headline font-bold text-xs">
                    <span className="material-symbols-outlined text-sm">history_edu</span>
                    <span>Arahan Revisi Sebelumnya (Iterasi #{revisionCount})</span>
                  </div>
                  <span className="text-[10px] font-code text-[#ffb4ab] bg-[#ffb4ab]/20 px-2 py-0.5 rounded">
                    Telah Disempurnakan Teknisi
                  </span>
                </div>
                <p className="font-body text-xs text-[#dae2fd] bg-[#060e20] p-2.5 rounded-lg border border-[#3f4850]/40 whitespace-pre-line">
                  {activeTicket.managerRevisionNotes}
                </p>
              </div>
            )}
          </div>

          {/* CHECKLIST TO-DO LIST & WORKFLOW STAF IT */}
          <div className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-2xl p-5 backdrop-blur-md space-y-4 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#68dba9]">checklist</span>
                <div>
                  <h4 className="font-headline font-bold text-sm text-[#dae2fd]">
                    Verifikasi Kepatuhan To-Do List & Workflow
                  </h4>
                  <p className="font-body text-[11px] text-[#89929b]">
                    Tinjau penyelesaian setiap langkah SOP yang dieksekusi staf IT
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded font-code text-xs bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold">
                {completedStepsCount} / {steps.length} Selesai
              </span>
            </div>

            <div className="space-y-3 font-body text-xs">
              {steps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-md bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 flex items-center justify-center font-bold text-xs shrink-0">
                        ✓
                      </div>
                      <div>
                        <span className="font-code text-[11px] text-[#93ccff] font-semibold block">
                          Langkah 0{step.stepNumber}: {step.type}
                        </span>
                        <h5 className="font-headline font-bold text-xs text-[#dae2fd]">
                          {step.title}
                        </h5>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] font-bold border border-[#68dba9]/30 shrink-0">
                      COMPLETED
                    </span>
                  </div>

                  <p className="text-[11px] text-[#bfc7d2] pl-8">
                    {step.description}
                  </p>

                  {step.logSnippet && (
                    <div className="ml-8 p-2 rounded bg-[#131b2e] border border-[#3f4850]/30 font-code text-[11px] text-[#68dba9]">
                      $ {step.logSnippet}
                    </div>
                  )}

                  {step.justification && (
                    <div className="ml-8 p-2 rounded bg-[#222a3d]/70 border border-[#3f4850]/30 text-[11px] text-[#bfc7d2]">
                      <strong className="text-[#93ccff]">Justifikasi Teknisi:</strong> "{step.justification}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* TELEMETRI & GALERI BUKTI PENGERJAAN */}
          <div className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-2xl p-5 backdrop-blur-md space-y-4 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#93ccff]">photo_library</span>
                <div>
                  <h4 className="font-headline font-bold text-sm text-[#dae2fd]">
                    Dokumentasi Bukti & Telemetri Pengujian
                  </h4>
                  <p className="font-body text-[11px] text-[#89929b]">
                    Arsip log telemetri hardware, checklist ESD, dan dokumentasi foto pengerjaan
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedEvidenceIndex(0);
                  setIsEvidenceModalOpen(true);
                }}
                className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/15 text-[#68dba9] border border-[#68dba9]/30 font-semibold hover:bg-[#25a475]/25 transition-colors cursor-pointer flex items-center gap-1"
                title="Klik untuk membuka lightbox pratinjau"
              >
                <span className="material-symbols-outlined text-xs">open_in_full</span>
                <span>{evidenceList.length} Berkas Terverifikasi</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {evidenceList.slice(0, 4).map((file, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedEvidenceIndex(idx);
                    setIsEvidenceModalOpen(true);
                  }}
                  className="p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 hover:border-[#a882ff]/50 transition-colors cursor-pointer space-y-1 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="material-symbols-outlined text-[#a882ff] text-base">
                      {file.type === 'image' ? 'image' : file.type === 'log' ? 'terminal' : 'description'}
                    </span>
                    <span className="font-code text-[9px] text-[#89929b]">{file.size}</span>
                  </div>
                  <div className="font-headline font-semibold text-[11px] text-[#dae2fd] group-hover:text-[#a882ff] truncate" title={file.name}>
                    {file.name}
                  </div>
                  <span className="font-code text-[10px] text-[#68dba9] block">Terverifikasi SOP</span>
                </div>
              ))}
            </div>

            <div className="pt-1 flex items-center justify-between text-[11px] font-code">
              <button
                onClick={() => {
                  setSelectedEvidenceIndex(0);
                  setIsEvidenceModalOpen(true);
                }}
                className="text-[#c0a2ff] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-xs">open_in_full</span>
                Buka Pratinjau Artefak Bukti ({evidenceList.length} Berkas)
              </button>
              <button
                type="button"
                onClick={() => setIsAuditModalOpen(true)}
                className="text-[#93ccff] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                title="Buka Log Audit Forensik & Rekam Jejak Tiket"
              >
                <span className="material-symbols-outlined text-xs">receipt_long</span>
                Log Audit ({activeTicket?.logs?.length || 0})
              </button>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN (5 Kolom): Panel Keputusan Approval IT Manager (Bagian Inti) */}
        <div className="xl:col-span-5 space-y-5">
          {/* Action Approval Card */}
          <div className="bg-[#171f33] border-2 border-[#a882ff]/50 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md space-y-3.5 sm:space-y-5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#a882ff]/10 rounded-full blur-2xl pointer-events-none"></div>

            <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-[#3f4850]/30">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#a882ff]/20 text-[#c0a2ff] flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-base sm:text-lg">gavel</span>
                </div>
                <div>
                  <h4 className="font-headline font-bold text-xs sm:text-sm text-[#dae2fd]">
                    Keputusan Approval IT Manager
                  </h4>
                  <p className="font-body text-[10px] sm:text-[11px] text-[#bfc7d2]">
                    Otoritas Penentu Kelayakan SOP
                  </p>
                </div>
              </div>
              <span className="px-2 sm:px-2.5 py-0.5 rounded text-[9px] sm:text-[10px] font-code bg-[#a882ff]/20 text-[#c0a2ff] font-bold border border-[#a882ff]/30">
                TIER-1 GATE
              </span>
            </div>

            {/* Approval Status Banner if already approved */}
            {activeTicket.verificationTier1Approved && (
              <div className="p-3 sm:p-3.5 rounded-xl bg-[#25a475]/15 border border-[#68dba9]/40 flex items-start gap-2.5 sm:gap-3 text-xs text-[#68dba9]">
                <span className="material-symbols-outlined text-base sm:text-lg mt-0.5 shrink-0">check_circle</span>
                <div>
                  <strong className="font-headline font-bold block text-xs sm:text-sm text-white">
                    Pekerjaan Telah Anda Setujui (Tier-1 Pass)
                  </strong>
                  <span className="text-[10px] sm:text-[11px] text-emerald-200">
                    SOP telah diverifikasi. Tiket saat ini menunggu validasi akhir pemohon ({activeTicket.submitterName}) di Portal Karyawan.
                  </span>
                </div>
              </div>
            )}

            <div className="p-3 sm:p-3.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1.5 sm:space-y-2 text-xs">
              <span className="font-headline font-semibold text-[11px] sm:text-xs text-[#dae2fd] block">
                Aturan & Tata Alir Verifikasi:
              </span>
              <ul className="space-y-1 sm:space-y-1.5 text-[10px] sm:text-[11px] text-[#bfc7d2] font-body list-disc pl-4">
                <li>
                  <strong className="text-[#68dba9]">Setujui Pekerjaan:</strong> Jika disetujui, tiket baru dapat diverifikasi & divalidasi oleh karyawan di Portal Karyawan.
                </li>
                <li>
                  <strong className="text-[#ffb4ab]">Perlu Perbaikan / Revisi:</strong> Status Staf IT dikembalikan ke <em>"Dalam Pengerjaan"</em> beserta catatan perbaikan to-do list.
                </li>
              </ul>
            </div>

            {/* Dua Tombol Keputusan Utama */}
            <div className="space-y-2.5 sm:space-y-3 pt-1 sm:pt-2">
              {/* OPSI 1: SETUJUI PEKERJAAN */}
              <button
                type="button"
                onClick={() => {
                  onApprove(activeTicket.id);
                  alert(
                    `Pekerjaan Staf IT pada tiket #${activeTicket.referenceCode} berhasil disetujui! Notifikasi validasi pekerjaan dialirkan ke Portal Karyawan (${activeTicket.submitterName}).`
                  );
                }}
                className={`w-full p-3 sm:p-4 rounded-xl font-headline font-bold text-xs sm:text-sm shadow-lg transition-all active:scale-[0.98] flex items-center justify-between group cursor-pointer border ${
                  activeTicket.verificationTier1Approved
                    ? 'bg-[#1e4a38] hover:bg-[#25a475] text-white border-[#68dba9]/50'
                    : 'bg-gradient-to-r from-[#25a475] to-[#208c63] hover:from-[#208c63] hover:to-[#1a7351] text-[#00311f] border-[#68dba9]/40'
                }`}
              >
                <div className="flex items-center gap-2.5 sm:gap-3 text-left">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#00311f]/20 flex items-center justify-center text-white shrink-0">
                    <span className="material-symbols-outlined text-xl sm:text-2xl group-hover:scale-110 transition-transform">
                      task_alt
                    </span>
                  </div>
                  <div>
                    <div className="text-white font-bold leading-tight">
                      {activeTicket.verificationTier1Approved ? 'Perbarui Persetujuan SOP' : 'Setujui Pekerjaan'}
                    </div>
                    <div className="text-emerald-100 text-[10px] sm:text-[11px] font-normal">
                      {activeTicket.verificationTier1Approved
                        ? 'Kepatuhan SOP sudah lolos verifikasi Anda'
                        : 'Lolos SOP • Lanjutkan ke Verifikasi Klien'}
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-white text-lg sm:text-xl group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>

              {/* OPSI 2: PERLU PERBAIKAN / REVISI */}
              <button
                type="button"
                onClick={() => setIsRevisionModalOpen(true)}
                className="w-full p-3 sm:p-4 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border-2 border-[#ffb4ab]/40 hover:border-[#ffb4ab] text-[#ffb4ab] font-headline font-bold text-xs sm:text-sm shadow-md transition-all active:scale-[0.98] flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-2.5 sm:gap-3 text-left">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#ffb4ab]/20 flex items-center justify-center text-[#ffb4ab] shrink-0">
                    <span className="material-symbols-outlined text-xl sm:text-2xl group-hover:rotate-45 transition-transform">
                      published_with_changes
                    </span>
                  </div>
                  <div>
                    <div className="text-[#ffb4ab] font-bold leading-tight">
                      Perlu Perbaikan / Revisi
                    </div>
                    <div className="text-[#bfc7d2] text-[10px] sm:text-[11px] font-normal">
                      Lempar kembali ke Teknisi dengan Notes Perbaikan
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[#ffb4ab] text-lg sm:text-xl group-hover:-translate-x-1 transition-transform">
                  replay
                </span>
              </button>
            </div>

            {/* Audit Log Note */}
            <div className="pt-3 border-t border-[#3f4850]/40 flex items-center justify-between text-[11px] font-code text-[#89929b]">
              <span>Kepatuhan ITIL 4 • Service Transition</span>
              <span className="text-[#a882ff]">Otentikasi: 2FA Active</span>
            </div>
          </div>

          {/* Telemetri SLA Penanganan Kasus */}
          <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-[#bfc7d2]">Performa SLA Kasus Ini:</span>
              <span className="font-code text-[#68dba9] font-bold">18 Menit (Batas: 45 Menit)</span>
            </div>
            <div className="w-full bg-[#060e20] rounded-full h-2.5 overflow-hidden flex border border-[#3f4850]/30">
              <div className="bg-[#68dba9] h-2.5 rounded-full" style={{ width: '40%' }}></div>
              <div className="bg-[#3f4850]/30 h-2.5" style={{ width: '60%' }}></div>
            </div>
            <p className="text-[11px] font-code text-[#89929b]">
              Tidak ada pelanggaran batas waktu SLA insiden yang terdeteksi.
            </p>
          </div>
        </div>
      </div>

      {/* MODAL INPUT ARAHAN PERBAIKAN / REVISI DARI IT MANAGER */}
      {isRevisionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-xl bg-[#131b2e] border-2 border-[#ffb4ab]/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#dae2fd] animate-scaleUp">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#ffb4ab]/20 text-[#ffb4ab] border border-[#ffb4ab]/40 flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">rate_review</span>
                </div>
                <div>
                  <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                    Instruksi Perbaikan / Revisi Staf IT
                  </h3>
                  <p className="font-code text-[11px] text-[#ffb4ab]">
                    Tiket #{activeTicket.referenceCode} • Revisi Ke-{(activeTicket.revisionCount || 0) + 1}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRevisionModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/40 flex items-center justify-center text-[#89929b] hover:text-[#dae2fd] transition-colors"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmitRevision} className="p-6 space-y-4">
              <div className="p-3.5 rounded-xl bg-[#93000a]/15 border border-[#ffb4ab]/30 space-y-1 text-xs text-[#ffb4ab]">
                <div className="font-headline font-bold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">info</span>
                  <span>Efek Tindakan:</span>
                </div>
                <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
                  Status tiket akan otomatis dilempar kembali ke <strong>"Dalam Pengerjaan"</strong> pada meja kerja teknisi <strong>{activeTicket.technicianName}</strong>. Jumlah revisi akan bertambah, dan teknisi wajib melakukan verifikasi ulang ke IT Manager setelah perbaikan selesai.
                </p>
              </div>

              {/* Quick Template Chips */}
              <div className="space-y-1.5">
                <span className="font-label text-xs text-[#89929b] block">
                  Pilihan Cepat Catatan Arahan IT Manager (Klik untuk menambahkan):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {quickRevisionChips.map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleChipClick(chip)}
                      className="px-2.5 py-1 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[11px] font-body text-[#bfc7d2] hover:text-[#dae2fd] transition-all text-left cursor-pointer active:scale-95"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Textarea Notes */}
              <div className="space-y-1.5">
                <label className="font-headline font-semibold text-xs text-[#dae2fd] flex items-center justify-between">
                  <span>Catatan & Instruksi Perbaikan untuk Staf IT:</span>
                  <span className="font-code text-[10px] text-[#ffb4ab]">Wajib Diisi</span>
                </label>
                <textarea
                  rows={4}
                  value={revisionNotes}
                  onChange={(e) => setRevisionNotes(e.target.value)}
                  placeholder="Tuliskan instruksi penyempurnaan to-do list / workflow teknisi secara spesifik (misal: pengujian kestabilan suhu, uji coba akses SAP, atau bukti log yang belum lengkap)..."
                  className="w-full bg-[#060e20] border border-[#3f4850]/60 focus:border-[#ffb4ab] rounded-xl p-3 text-xs text-[#dae2fd] outline-none transition-colors resize-none placeholder:text-[#89929b]"
                  required
                />
              </div>

              {/* Modal Footer */}
              <div className="pt-3 border-t border-[#3f4850]/40 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRevisionModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#171f33] hover:bg-[#222a3d] text-[#bfc7d2] hover:text-[#dae2fd] border border-[#3f4850]/50 text-xs font-headline font-semibold transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingRevision || !revisionNotes.trim()}
                  className="px-5 py-2 rounded-xl bg-[#ba1a1a] hover:bg-[#93000a] text-white font-headline text-xs font-bold shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-base">send</span>
                  <span>{isSubmittingRevision ? 'Mengirim...' : 'Kirim Perintah Revisi ke Staf IT'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Lightbox Pratinjau Bukti */}
      {activeTicket && (
        <EvidencePreviewModal
          isOpen={isEvidenceModalOpen}
          onClose={() => setIsEvidenceModalOpen(false)}
          files={evidenceList}
          initialIndex={selectedEvidenceIndex}
          ticketReferenceCode={activeTicket.referenceCode}
        />
      )}

      {/* Modal Log Audit Komprehensif */}
      {activeTicket && (
        <AuditLogViewerModal
          isOpen={isAuditModalOpen}
          onClose={() => setIsAuditModalOpen(false)}
          ticket={activeTicket}
          title={`Log Audit Peninjauan Manager: ${activeTicket.referenceCode}`}
        />
      )}
    </div>
  );
};
