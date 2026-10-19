import React, { useState, useEffect } from 'react';
import { Ticket, WorkflowStep } from '../../types/itsm';
import { getTicketWorkflow, getTicketRCA } from '../../utils/workflowEngine';

interface TechnicianExecutionViewProps {
  ticket: Ticket;
  onCompleteAndSendToVerification: (bypassPrompt?: string) => void;
  onSelectTicket: (ticket: Ticket) => void;
  availableTickets: Ticket[];
}

export const TechnicianExecutionView: React.FC<TechnicianExecutionViewProps> = ({
  ticket,
  onCompleteAndSendToVerification,
  onSelectTicket,
  availableTickets,
}) => {
  const currentRca = getTicketRCA(ticket);
  const [steps, setSteps] = useState<WorkflowStep[]>(() =>
    ticket.workflowSteps && ticket.workflowSteps.length > 0 ? ticket.workflowSteps : getTicketWorkflow(ticket)
  );
  const [enableBypass, setEnableBypass] = useState(true);
  const [bypassText, setBypassText] = useState(
    'Klien telah mengonfirmasi bahwa kendala telah teratasi setelah langkah teknis, verifikasi dilanjutkan ke tahap sign-off.'
  );
  const [stepTestRan, setStepTestRan] = useState(false);

  useEffect(() => {
    setSteps(ticket.workflowSteps && ticket.workflowSteps.length > 0 ? ticket.workflowSteps : getTicketWorkflow(ticket));
    setStepTestRan(false);
  }, [ticket.id, ticket.workflowSteps]);

  // Filter all IN_PROGRESS tickets
  const inProgressTickets = availableTickets.filter((t) => t.status === 'IN_PROGRESS');
  const displayTickets = inProgressTickets.some((t) => t.id === ticket.id)
    ? inProgressTickets
    : [ticket, ...inProgressTickets];

  const handleRunActiveTest = () => {
    setStepTestRan(true);
    alert(`Menjalankan synthetic test diagnostic probe ke ${ticket.assetTag || 'target host'}... Hasil: Eksekusi Berhasil (Latency 12ms, 0 Errors).`);
  };

  const handleFinalSubmit = () => {
    onCompleteAndSendToVerification(enableBypass ? bypassText : undefined);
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
        <div className="flex items-center gap-2 font-code text-xs">
          <span className="px-2.5 py-0.5 rounded-full bg-[#3198dc]/15 text-[#93ccff] border border-[#93ccff]/30 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#93ccff] animate-ping"></span>
            Live Technician Session: Active
          </span>
          <span className="text-[#3f4850]">|</span>
          <span className="text-[#89929b]">Station: {ticket.benchStation || 'Lab NOC Lt. 1'}</span>
        </div>
      </div>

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

      {/* Ticket Hero & SLA Countdown Banner */}
      <div className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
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
            <h3 className="font-headline font-bold text-lg text-[#dae2fd]">
              Pengerjaan Tiket: {ticket.title}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
              <div className="bg-[#060e20] p-2.5 rounded-lg border border-[#3f4850]/40 flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#222a3d] flex items-center justify-center text-[#93ccff] font-bold text-xs">
                  {ticket.technicianAvatar || 'IT'}
                </div>
                <div>
                  <span className="text-[#89929b] text-[10px] block">Pelapor</span>
                  <span className="font-semibold text-[#dae2fd] truncate block">{ticket.submitterName} ({ticket.submitterDivision})</span>
                </div>
              </div>
              <div className="bg-[#060e20] p-2.5 rounded-lg border border-[#3f4850]/40 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#93ccff] text-base">computer</span>
                <div>
                  <span className="text-[#89929b] text-[10px] block">Endpoint Host</span>
                  <span className="font-code text-[#dae2fd] truncate block">{ticket.device} • {ticket.assetTag}</span>
                </div>
              </div>
              <div className="bg-[#060e20] p-2.5 rounded-lg border border-[#3f4850]/40 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#c0c1ff] text-base">lan</span>
                <div>
                  <span className="text-[#89929b] text-[10px] block">Workbench Lab</span>
                  <span className="font-code text-[#dae2fd] truncate block">{ticket.benchStation || 'Lab NOC Lt. 1'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* SLA Countdown Badge */}
          <div className="bg-[#060e20] border border-[#ffb4ab]/30 rounded-xl p-4 min-w-[210px] text-right shrink-0">
            <div className="flex items-center justify-between text-[#ffb4ab] text-xs font-code mb-1">
              <span className="flex items-center gap-1 font-bold">
                <span className="material-symbols-outlined text-sm animate-spin">timer</span>
                SLA BREACHING SOON
              </span>
              <span className="text-[#89929b]">Target: 45m</span>
            </div>
            <div className="font-code text-2xl font-extrabold text-[#ffb4ab] tracking-wider font-mono">
              00:32:15
            </div>
            <div className="text-[11px] text-[#89929b] mt-0.5">Sisa Waktu Penanganan L2</div>
          </div>
        </div>

        {/* Progress Workflow Bar */}
        <div className="mt-4 pt-3 border-t border-[#3f4850]/40">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-headline font-bold text-[#dae2fd]">
              Progress Eksekusi Workflow Diagnostik: <strong className="text-[#68dba9]">3 dari 4 Langkah Selesai (75%)</strong>
            </span>
            <span className="font-code text-[#89929b]">Tersisa: 1 Langkah Teknis</span>
          </div>
          <div className="w-full bg-[#060e20] h-2 rounded-full overflow-hidden flex gap-1 p-0.5 border border-[#3f4850]/40">
            <div className="h-full bg-[#25a475] rounded-sm flex-1"></div>
            <div className="h-full bg-[#25a475] rounded-sm flex-1"></div>
            <div className="h-full bg-[#25a475] rounded-sm flex-1"></div>
            <div className="h-full bg-[#3198dc]/30 rounded-sm flex-1 relative overflow-hidden">
              <div className="absolute inset-0 bg-[#3198dc] animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column Workbench (8 Cols Left + 4 Cols Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Checklist Workflow Eksekusi */}
        <div className="xl:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#93ccff] text-xl">checklist</span>
              <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                Rincian Checklist Workflow Eksekusi ({steps.length} Langkah)
              </h3>
            </div>
            <span className="font-code text-xs text-[#89929b]">Engine: {currentRca.model}</span>
          </div>

          {/* Steps List */}
          <div className="space-y-3.5">
            {steps.map((st, idx) => {
              const isLast = idx === steps.length - 1;
              const isCompleted = !isLast;

              if (isCompleted) {
                return (
                  <div key={st.stepNumber} className="bg-[#131b2e] border border-[#3f4850]/50 rounded-xl p-4 space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded bg-[#25a475]/20 text-[#68dba9] flex items-center justify-center shrink-0 border border-[#68dba9]/40 mt-0.5">
                          <span className="material-symbols-outlined text-sm font-bold">check</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 font-code text-xs">
                            <span className="text-[#68dba9] font-bold">LANGKAH 0{st.stepNumber}</span>
                            <span className="bg-[#25a475]/15 text-[#68dba9] px-1.5 py-0.2 rounded">Selesai / Verified</span>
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
                      <span className="font-code text-[11px] text-[#89929b]">{st.timestamp || '10:35 WIB'}</span>
                    </div>

                    {st.logSnippet && (
                      <div className="ml-9 bg-[#060e20] p-2.5 rounded-lg border border-[#3f4850]/40 font-code text-[11px] text-[#68dba9] flex items-center justify-between">
                        <span>✓ {st.logSnippet}</span>
                        <span className="text-[#89929b]">{st.targetHost || 'Verified'}</span>
                      </div>
                    )}

                    {/* Per-Step Attachment Controls */}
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
                          onClick={() => alert(`Pratinjau berkas log untuk Langkah 0${st.stepNumber} dibuka.`)}
                          className="px-2 py-1 rounded bg-[#222a3d] hover:bg-[#2d3449] text-[#dae2fd] text-[11px] transition-colors"
                        >
                          Pratinjau
                        </button>
                      </div>
                      <button
                        onClick={() => alert(`Pilih berkas bukti tambahan untuk Langkah 0${st.stepNumber}`)}
                        className="text-xs text-[#89929b] hover:text-[#93ccff] transition-colors flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-sm">add_circle</span>
                        <span>+ Unggah Bukti Tambahan</span>
                      </button>
                    </div>
                  </div>
                );
              }

              // Active / Pending Step (Last Step)
              return (
                <div key={st.stepNumber} className="bg-[#171f33] border-2 border-[#93ccff]/50 rounded-xl p-4 space-y-3 relative overflow-hidden shadow-md">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded bg-[#222a3d] border border-[#93ccff] text-[#93ccff] flex items-center justify-center shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-sm animate-pulse">radio_button_unchecked</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 font-code text-xs">
                          <span className="text-[#93ccff] font-bold">LANGKAH 0{st.stepNumber}</span>
                          <span className="bg-[#3198dc]/20 text-[#93ccff] px-2 py-0.2 rounded font-semibold">
                            {stepTestRan ? 'Uji Berhasil Dilakukan' : 'Tahap Uji Akhir / Pending'}
                          </span>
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

                    <button
                      onClick={handleRunActiveTest}
                      className="px-3 py-1.5 rounded-lg bg-[#3198dc] hover:bg-[#93ccff] text-white hover:text-[#002c47] font-headline text-xs font-bold transition-all shadow-sm active:scale-95 shrink-0"
                    >
                      Jalankan Test Sekarang
                    </button>
                  </div>

                  {/* Terminal Snippet Box */}
                  <div className="ml-9 bg-[#060e20] p-3 rounded-lg border border-[#3f4850]/50 font-code text-xs">
                    <div className="flex justify-between text-[#89929b] pb-1 border-b border-[#3f4850]/30 text-[11px]">
                      <span>CLI Terminal Stream (Awaiting Diagnostic Probe)</span>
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
                          &gt; [STANDBY] Tekan 'Jalankan Test Sekarang' atau gunakan Bypass Override jika klien telah mengonfirmasi perbaikan berhasil.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Attachment Warning */}
                  <div className="ml-9 pt-2 border-t border-[#3f4850]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => alert('Pilih screenshot hasil pengujian/terminal')}
                        className="px-2.5 py-1 rounded border border-[#3f4850]/60 hover:border-[#93ccff] bg-[#222a3d] text-xs text-[#93ccff] flex items-center gap-1.5 transition-colors"
                      >
                        <span className="material-symbols-outlined text-sm">upload_file</span>
                        <span>Wajib Lampirkan Screenshot / Trace Log</span>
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
            })}
          </div>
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
              Jika masalah sudah terbukti selesai di dunia nyata tanpa menyelesaikan langkah 04, aktifkan bypass dengan menyertakan prompt konfirmasi resmi.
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
                Aktifkan Bypass Selesai Tanpa Langkah 04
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
                <span className="font-code font-bold text-[#68dba9]">3/4 OK (1 Bypassed)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#89929b]">Status SLA:</span>
                <span className="font-code font-bold text-[#68dba9]">Memenuhi Target (&lt; 45m)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#89929b]">Pelapor Siap Notifikasi:</span>
                <span className="font-code font-bold text-[#93ccff]">Ya (Push & Email)</span>
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              onClick={handleFinalSubmit}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#25a475] to-[#3198dc] hover:brightness-110 text-white font-headline text-xs font-bold shadow-lg shadow-[#25a475]/30 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-lg">task_alt</span>
              <span>Selesaikan Penanganan Tiket & Kirim ke Verifikasi Klien</span>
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
    </div>
  );
};
