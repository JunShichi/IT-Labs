import React, { useState } from 'react';
import { Ticket } from '../../types/itsm';
import { getTicketWorkflow, getTicketRCA } from '../../utils/workflowEngine';

interface TechnicianVerificationViewProps {
  ticket: Ticket | null;
  onSendReminderToClient: () => void;
  onReturnToQueue: () => void;
  onSelectTicket: (ticket: Ticket) => void;
  availableTickets: Ticket[];
  onApproveITManager?: (ticketId: string) => void;
  onApproveClientVerification?: (ticketId: string) => void;
  onFinalCloseTicket?: (ticketId: string) => void;
}

export const TechnicianVerificationView: React.FC<TechnicianVerificationViewProps> = ({
  ticket,
  onSendReminderToClient,
  onReturnToQueue,
  onSelectTicket,
  availableTickets,
  onApproveITManager,
  onApproveClientVerification,
  onFinalCloseTicket,
}) => {
  const [showToast, setShowToast] = useState(false);

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[480px] p-8 text-center bg-slate-900/40 border border-slate-800 rounded-2xl">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 shadow-lg shadow-emerald-500/5">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Tidak Ada Tiket dalam Tahap Verifikasi</h3>
        <p className="text-sm text-slate-400 max-w-md">
          Belum ada tiket yang berada dalam tahap verifikasi 2 langkah (IT Manager & Klien).
        </p>
      </div>
    );
  }

  // Filter all UNDER_VERIFICATION tickets
  const verificationTickets = availableTickets.filter((t) => t.status === 'UNDER_VERIFICATION');
  const displayTickets = verificationTickets.some((t) => t.id === ticket.id)
    ? verificationTickets
    : [ticket, ...verificationTickets];

  const handleRemindClick = () => {
    setShowToast(true);
    onSendReminderToClient();
    setTimeout(() => setShowToast(false), 3500);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#89929b] border-b border-[#3f4850]/40 pb-3">
        <div className="flex items-center space-x-2">
          <span>Workspace Teknisi</span>
          <span>/</span>
          <span>Tiket On Desk</span>
          <span>/</span>
          <span className="font-code text-[#93ccff] font-semibold">{ticket.referenceCode}</span>
          <span>/</span>
          <span className="text-[#68dba9] font-medium">Verifikasi 2 Tahap (IT Manager & Klien)</span>
        </div>
        <div className="flex items-center space-x-2 font-code text-[11px]">
          <span className="px-2 py-0.5 rounded bg-[#222a3d] border border-[#3f4850]/40 text-[#dae2fd]">
            Host: PaloAlto-GW02.JKT-CORE
          </span>
          <span>|</span>
          <span>Sesi ID: #SES-9941</span>
        </div>
      </div>

      {/* TOP CAROUSEL: Antrean Tiket Menunggu Verifikasi */}
      <section className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-xl p-5 backdrop-blur-md space-y-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3f4850]/30 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#3198dc]/15 border border-[#93ccff]/30 flex items-center justify-center text-[#93ccff]">
              <span className="material-symbols-outlined text-lg">view_carousel</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Antrean Tiket Menunggu Verifikasi
                </h3>
                <span className="px-2 py-0.2 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30 font-bold">
                  {displayTickets.length} Tiket Aktif
                </span>
              </div>
              <p className="font-body text-xs text-[#bfc7d2]">
                Navigasi instan antar-kasus yang selesai dikerjakan teknisi dan sedang dalam alur verifikasi klien/manajer.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-[11px] font-code text-[#89929b]">Klik kartu tiket untuk meninjau status verifikasi</span>
          </div>
        </div>

        {/* 3-Card Carousel Track */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {displayTickets.slice(0, 6).map((c) => {
            const isSelected = c.id === ticket.id;
            return (
              <div
                key={c.id}
                onClick={() => onSelectTicket(c)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 relative ${
                  isSelected
                    ? 'border-2 border-[#93ccff] bg-[#222a3d] shadow-lg ring-1 ring-[#93ccff]/30'
                    : 'border-[#3f4850]/40 bg-[#131b2e]/70 hover:border-[#89929b] opacity-80 hover:opacity-100'
                }`}
              >
                {isSelected && (
                  <div className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full text-[9px] font-code bg-[#93ccff] text-[#003351] font-bold uppercase shadow-sm">
                    Sedang Ditinjau
                  </div>
                )}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-code text-xs font-bold text-[#93ccff]">{c.referenceCode}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30 font-semibold">
                      {c.priorityLabel}
                    </span>
                  </div>
                  <h4 className="font-headline font-semibold text-xs text-[#dae2fd] line-clamp-1">{c.title}</h4>
                  <p className="font-body text-xs text-[#bfc7d2] truncate">{c.submitterName} ({c.submitterDivision})</p>
                </div>

                <div className="pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-[11px] font-code">
                  <span className="text-[#68dba9] flex items-center gap-1 font-medium">
                    <span className="material-symbols-outlined text-xs">check_circle</span>
                    {c.verificationTier1Approved ? 'Mgr Approved' : 'Menunggu Mgr'}
                  </span>
                  <span className="text-[#89929b]">{c.slaTargetFormatted}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HERO ALERT: Pekerjaan Selesai & Menunggu Verifikasi 2 Tahap */}
      <section className="relative overflow-hidden rounded-2xl border border-[#68dba9]/35 bg-[#171f33]/90 backdrop-blur-xl p-6 lg:p-8 shadow-xl space-y-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-[#25a475]/20 border border-[#68dba9]/50 flex items-center justify-center text-[#68dba9] shadow-lg shrink-0 mt-1">
              <span className="material-symbols-outlined text-3xl font-bold">task_alt</span>
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded font-code text-xs bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-semibold">
                  Pekerjaan Selesai & Menunggu Verifikasi 2 Tahap
                </span>
                <span className="px-2.5 py-0.5 rounded font-code text-xs bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40">
                  Tiket {ticket.referenceCode}
                </span>
                <span className="px-2.5 py-0.5 rounded font-code text-xs bg-[#222a3d] text-[#bfc7d2] border border-[#3f4850]/40">
                  Priority: High (P2)
                </span>
              </div>
              <h2 className="font-headline font-bold text-xl lg:text-2xl text-[#dae2fd] tracking-tight">
                Pekerjaan Anda pada Tiket {ticket.referenceCode} Telah Selesai
              </h2>
              <p className="font-body text-xs text-[#bfc7d2] leading-relaxed max-w-4xl">
                Tiket kini memasuki alur <strong className="text-[#93ccff] font-semibold">Verifikasi Dua Tahap</strong>: Tahap 1 Verifikasi & Persetujuan IT Manager dan Tahap 2 Verifikasi & Konfirmasi Klien. Notifikasi peninjauan otomatis telah dialirkan ke antrean manajerial dan pemohon.
              </p>
            </div>
          </div>
        </div>

        <div className="p-3.5 bg-[#222a3d]/60 border border-[#93ccff]/30 rounded-xl flex items-center space-x-3 text-xs">
          <span className="material-symbols-outlined text-[#93ccff] text-lg shrink-0">rule</span>
          <p className="text-[#bfc7d2] font-body leading-relaxed">
            <strong className="text-[#dae2fd] font-semibold">Ketentuan Bisnis Penyelesaian:</strong> "Jika pihak IT Manager telah menyetujui dan pihak klien telah memverifikasi penyelesaian masalah, maka tiket ini dipindahkan ke Riwayat Selesai."
          </p>
        </div>
      </section>

      {/* MAIN TWO-COLUMN BENTO GRID */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* KOLOM KIRI (7 Kolom): Ringkasan Eksekusi + Catatan Prompt + Artefak Bukti + Rekam Interaksi */}
        <div className="lg:col-span-7 bg-[#171f33]/90 border border-[#3f4850]/50 rounded-2xl p-6 backdrop-blur-md space-y-5">
          <div className="flex items-center justify-between border-b border-[#3f4850]/30 pb-3">
            <div className="flex items-center space-x-2.5">
              <span className="material-symbols-outlined text-[#93ccff] text-xl">checklist_rtl</span>
              <div>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Ringkasan Eksekusi Workflow & Tindakan Teknisi
                </h3>
                <p className="font-body text-xs text-[#89929b]">Audit lengkap otomasi, perbaikan sertifikat gateway, dan justifikasi bypass.</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/15 text-[#68dba9] border border-[#68dba9]/30 font-semibold">
              COMPLIANT
            </span>
          </div>

          {/* Micro Metrics SLA */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#131b2e] rounded-xl p-3.5 border border-[#3f4850]/40">
              <span className="font-label text-xs text-[#89929b] block mb-1">Durasi Penanganan Aktual</span>
              <div className="flex items-baseline space-x-1.5 font-code">
                <span className="font-headline text-lg font-bold text-[#dae2fd]">18m</span>
                <span className="text-xs text-[#68dba9] font-bold">(-27m)</span>
              </div>
              <span className="text-[11px] text-[#68dba9] font-code block mt-1">Surplus Waktu: 27 Menit</span>
            </div>

            <div className="bg-[#131b2e] rounded-xl p-3.5 border border-[#3f4850]/40">
              <span className="font-label text-xs text-[#89929b] block mb-1">Target SLA Maksimum</span>
              <div className="flex items-baseline space-x-1.5 font-code">
                <span className="font-headline text-lg font-bold text-[#dae2fd]">45m</span>
                <span className="text-xs text-[#89929b]">Gold Tier</span>
              </div>
              <span className="text-[11px] text-[#89929b] font-code block mt-1">SLA Breach: 0% (Aman)</span>
            </div>

            <div className="bg-[#131b2e] rounded-xl p-3.5 border border-[#3f4850]/40">
              <span className="font-label text-xs text-[#89929b] block mb-1">Workflow Steps</span>
              <div className="flex items-baseline space-x-1 font-code">
                <span className="font-headline text-lg font-bold text-[#93ccff]">
                  {Math.max(1, (ticket.workflowSteps || getTicketWorkflow(ticket)).length - 1)}/{(ticket.workflowSteps || getTicketWorkflow(ticket)).length}
                </span>
                <span className="text-xs text-[#bfc7d2]">+ 1 Bypass</span>
              </div>
              <span className="text-[11px] text-[#93ccff] font-code block mt-1">Valid Justified</span>
            </div>
          </div>

          {/* Log Langkah Penanganan */}
          <div className="space-y-2">
            <span className="font-code text-[11px] uppercase tracking-wider text-[#89929b] block">
              Log Langkah Penanganan AI & Manual
            </span>
            <div className="space-y-1.5 font-body text-xs">
              {(ticket.workflowSteps || getTicketWorkflow(ticket)).map((st, sIdx, allSt) => {
                const isLast = sIdx === allSt.length - 1;
                if (!isLast) {
                  return (
                    <div key={st.stepNumber} className="flex items-start justify-between bg-[#131b2e] p-2.5 rounded-lg border border-[#3f4850]/30">
                      <div className="flex items-start space-x-2">
                        <span className="material-symbols-outlined text-[#68dba9] text-base mt-0.5">check_circle</span>
                        <div>
                          <span className="font-semibold text-[#dae2fd]">Langkah {st.stepNumber}: {st.title}</span>
                          <p className="text-[11px] text-[#89929b] font-code">{st.logSnippet || st.description}</p>
                        </div>
                      </div>
                      <span className="font-code text-[11px] text-[#68dba9]">{st.timestamp || 'Verified'}</span>
                    </div>
                  );
                }

                return (
                  <div key={st.stepNumber} className="flex items-start justify-between bg-[#222a3d] p-2.5 rounded-lg border border-[#93ccff]/40">
                    <div className="flex items-start space-x-2">
                      <span className="material-symbols-outlined text-[#93ccff] text-base mt-0.5">alt_route</span>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-[#dae2fd]">Langkah {st.stepNumber}: {st.title}</span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] font-semibold">
                            BYPASS DISETUJUI
                          </span>
                        </div>
                        <p className="text-[11px] text-[#bfc7d2]">
                          Langkah dilewati melalui Justification Prompt setelah konfirmasi verbal stabilitas sistem dari pelapor.
                        </p>
                      </div>
                    </div>
                    <span className="font-code text-[11px] text-[#93ccff]">Terverifikasi</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Catatan Prompt Penyelesaian Teknisi (Bypass Justification Note) */}
          <div className="bg-[#131b2e] rounded-xl p-4 border border-[#3f4850]/50 space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#3f4850]/30 pb-2">
              <div className="flex items-center space-x-2 text-[#93ccff] font-headline text-xs font-bold">
                <span className="material-symbols-outlined text-base">clinical_notes</span>
                <span>Catatan Prompt Penyelesaian Teknisi (Bypass Justification Note)</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-semibold">
                Audit Sign-off Valid
              </span>
            </div>

            <div className="bg-[#060e20] p-3 rounded-lg border border-[#3f4850]/40 space-y-2">
              <p className="text-xs leading-relaxed text-[#dae2fd] font-body italic">
                "Klien telah mengonfirmasi langsung via panggilan ekstensi internal bahwa aplikasi SAP Finance sudah dapat diakses dengan lancar pasca sinkronisasi CA-bundle gateway PaloAlto."
              </p>
              <div className="pt-2 border-t border-[#3f4850]/30 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-code text-[#bfc7d2]">
                <div>
                  <span className="text-[#89929b] block text-[10px]">ID Tiket & Eksekusi:</span>
                  <span>INC-2025-0842 • Task #4 Skipped</span>
                </div>
                <div>
                  <span className="text-[#89929b] block text-[10px]">Otorisasi Manajerial:</span>
                  <span className="text-[#68dba9]">Approved by Hendra G. (16:25 WIB)</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-[#222a3d] border border-[#3f4850]/30 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-[#dae2fd]">Rian Anggoro</div>
                  <div className="text-[10px] text-[#89929b] font-code">Tech L2 (ID: TECH-772)</div>
                </div>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-code bg-[#25a475]/20 text-[#68dba9]">Verified</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#222a3d] border border-[#3f4850]/30 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-[#dae2fd]">Voice PBX Ext #304</div>
                  <div className="text-[10px] text-[#89929b] font-code">Rec: #PBX-9982-REC.flac</div>
                </div>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-code bg-[#3198dc]/20 text-[#93ccff]">Logged</span>
              </div>
            </div>
          </div>

          {/* Artefak Bukti Penyelesaian & Telemetri Pasca-Remediasi */}
          <div className="bg-[#131b2e] rounded-xl p-4 border border-[#3f4850]/50 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between border-b border-[#3f4850]/30 pb-2 gap-2">
              <div className="flex items-center space-x-2 text-[#93ccff] font-headline text-xs font-bold">
                <span className="material-symbols-outlined text-base">inventory_2</span>
                <span>Artefak Bukti Penyelesaian & Telemetri Pasca-Remediasi</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">verified</span>
                Terverifikasi Otomatis (4 Lampiran & Telemetri)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* Telemetri 1: Ping */}
              <div className="p-3 rounded-lg bg-[#060e20] border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-[#dae2fd] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm text-[#68dba9]">network_check</span>
                    Ping & Handshake Gateway
                  </span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#25a475]/20 text-[#68dba9] font-bold">PASS</span>
                </div>
                <div className="font-code text-[11px] text-[#bfc7d2] space-y-0.5">
                  <div className="flex justify-between"><span className="text-[#89929b]">Latency / RTT:</span><span className="text-[#68dba9] font-semibold">14ms (0% Loss)</span></div>
                  <div className="flex justify-between"><span className="text-[#89929b]">Handshake TLS:</span><span className="text-[#dae2fd]">TLS 1.3 Berhasil</span></div>
                </div>
              </div>

              {/* Telemetri 2: Diff CA */}
              <div className="p-3 rounded-lg bg-[#060e20] border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-[#dae2fd] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm text-[#93ccff]">difference</span>
                    Diff CA-Bundle Trust Store
                  </span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#3198dc]/20 text-[#93ccff] font-bold">UPDATED</span>
                </div>
                <div className="font-code text-[11px] text-[#bfc7d2] space-y-0.5">
                  <div className="flex justify-between"><span className="text-[#89929b]">File Target:</span><span className="text-[#dae2fd]">cert-root-2025.crt</span></div>
                  <div className="flex justify-between"><span className="text-[#89929b]">Signer:</span><span className="text-[#93ccff] font-semibold">GlobalSign Root CA</span></div>
                </div>
              </div>

              {/* Telemetri 3: GlobalProtect */}
              <div className="p-3 rounded-lg bg-[#060e20] border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-[#dae2fd] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm text-[#c0c1ff]">screenshot_monitor</span>
                    Telemetri Klien GlobalProtect
                  </span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#25a475]/20 text-[#68dba9] font-bold">HEALTHY</span>
                </div>
                <div className="font-code text-[11px] text-[#bfc7d2] space-y-0.5">
                  <div className="flex justify-between"><span className="text-[#89929b]">Status VPN:</span><span className="text-[#68dba9] font-semibold">Connected (10.240.12.88)</span></div>
                  <div className="flex justify-between"><span className="text-[#89929b]">Endpoint Check:</span><span className="text-[#dae2fd]">Compliant (InTune OK)</span></div>
                </div>
              </div>

              {/* Telemetri 4: SAP API */}
              <div className="p-3 rounded-lg bg-[#060e20] border border-[#3f4850]/40 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-[#dae2fd] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm text-[#68dba9]">api</span>
                    Log Audit API SAP ERP
                  </span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#25a475]/20 text-[#68dba9] font-bold">HTTP 200</span>
                </div>
                <div className="font-code text-[11px] text-[#bfc7d2] space-y-0.5">
                  <div className="flex justify-between"><span className="text-[#89929b]">Port Handshake:</span><span className="text-[#dae2fd]">Port 443 (Authorized)</span></div>
                  <div className="flex justify-between"><span className="text-[#89929b]">Auth Token:</span><span className="text-[#68dba9] font-semibold">s.rahma (Valid)</span></div>
                </div>
              </div>
            </div>

            {/* Rekam Interaksi Teknisi ke Klien */}
            <div className="p-3 rounded-lg bg-[#060e20] border border-[#3f4850]/30 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#dae2fd] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#93ccff]">forum</span>
                  Rekam Interaksi Teknisi ke Klien (Intercom / Slack)
                </span>
                <span className="font-code text-[10px] text-[#68dba9] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span>
                  Terkirim ke Slack & Portal (16:26 WIB)
                </span>
              </div>
              <div className="p-2 rounded bg-[#131b2e] border border-[#3f4850]/30 font-body text-[#bfc7d2] flex items-start space-x-2">
                <span className="material-symbols-outlined text-xs text-[#89929b] mt-0.5">chat_bubble_outline</span>
                <p>
                  <strong className="text-[#dae2fd]">Rian Anggoro → Siti Rahma:</strong> "Sertifikat root telah diperbarui dan tunnel VPN aktif. Mohon uji coba akses modul SAP Finance Anda pada portal klien."
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN (5 Kolom): Tahapan Verifikasi 2-Tahap, Live Client Portal Sync, & Galeri Bukti 2x2 */}
        <div className="lg:col-span-5 space-y-4">
          {/* Tahapan Verifikasi 2-Tahap Status Card */}
          <div className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-2xl p-5 backdrop-blur-md space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#3f4850]/30 pb-3">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-[#93ccff] text-lg">schema</span>
                <div>
                  <h4 className="font-headline font-bold text-xs text-[#dae2fd]">
                    Tahapan Verifikasi & Persetujuan (Dua Pihak)
                  </h4>
                  <p className="font-body text-[11px] text-[#89929b]">Alur berjenjang sebelum masuk ke Riwayat Selesai</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/15 text-[#68dba9] border border-[#68dba9]/30 font-semibold">
                2 TAHAP RESMI
              </span>
            </div>

            <div className="space-y-3 text-xs">
              {/* Tahap 1: IT Manager */}
              <div className="p-3 rounded-xl bg-[#131b2e] border border-[#68dba9]/40 space-y-1.5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 rounded-full bg-[#25a475]/20 text-[#68dba9] flex items-center justify-center font-bold text-xs">
                      ✓
                    </div>
                    <div>
                      <div className="font-headline font-bold text-xs text-[#dae2fd]">
                        Tahap 1: Verifikasi & Persetujuan IT Manager
                      </div>
                      <div className="text-[11px] text-[#89929b]">Bpk. Hendra Gunawan · IT Operations Manager</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] font-bold">
                    Disetujui
                  </span>
                </div>
                <div className="text-[11px] text-[#68dba9] font-code pl-8">
                  Bypass skrip disetujui & konfigurasi gateway divalidasi pukul 16:25 WIB
                </div>
              </div>

              {/* Tahap 2: Klien */}
              <div className="p-3 rounded-xl bg-[#222a3d] border-2 border-[#93ccff]/50 space-y-1.5 shadow-md">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 rounded-full bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center font-bold text-xs">
                      2
                    </div>
                    <div>
                      <div className="font-headline font-bold text-xs text-[#dae2fd]">
                        Tahap 2: Verifikasi & Konfirmasi Klien
                      </div>
                      <div className="text-[11px] text-[#89929b]">Siti Rahma, S.E. · Manajer Keuangan (FinOps)</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] font-semibold animate-pulse">
                    Menunggu Klien
                  </span>
                </div>
                <p className="text-[11px] text-[#bfc7d2] pl-8 leading-relaxed">
                  Tiket telah dialirkan ke portal klien setelah IT Manager memberikan persetujuan. Menunggu konfirmasi kelancaran akses SAP Finance.
                </p>
              </div>
            </div>
          </div>

          {/* Sinkronisasi Portal Klien Preview */}
          <div className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-2xl p-5 backdrop-blur-md space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#3f4850]/30 pb-2.5">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-[#c0c1ff] text-lg">preview</span>
                <div>
                  <h4 className="font-headline font-bold text-xs text-[#dae2fd]">
                    Sinkronisasi Portal Klien (Tahap 2)
                  </h4>
                  <p className="font-body text-[11px] text-[#89929b]">Simulasi tampilan langsung pada layar Siti Rahma</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#222a3d] text-[#93ccff] border border-[#3f4850]/40 flex items-center gap-1 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#93ccff] pulse-dot"></span>
                LIVE SYNC
              </span>
            </div>

            {/* Mini Simulated Screen */}
            <div className="rounded-xl border border-[#3f4850]/60 bg-[#060e20] p-4 space-y-3 shadow-inner text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-[#3f4850]/30 text-[10px] text-[#89929b] font-code">
                <span>portal.itlabs.internal/karyawan/tiket/{ticket.referenceCode.replace('#', '')}</span>
                <span className="text-[#dae2fd]">Portal Karyawan</span>
              </div>

              <div className="p-3 bg-[#131b2e] rounded-lg border border-[#3f4850]/40 space-y-2">
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-code text-[#68dba9] bg-[#25a475]/15 px-2 py-0.5 rounded border border-[#68dba9]/30">
                    Menunggu Persetujuan Anda
                  </span>
                  <span className="text-[10px] font-code text-[#89929b]">Baru Saja</span>
                </div>
                <div className="font-headline font-bold text-xs text-[#dae2fd]">
                  {ticket.title}
                </div>
                <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
                  Disetujui oleh IT Manager Hendra Gunawan. Teknisi <strong className="text-[#dae2fd]">{ticket.technicianName}</strong> telah menyelesaikan penanganan masalah untuk {ticket.device}. Silakan klik konfirmasi di bawah ini.
                </p>
                <div className="pt-1.5 flex gap-2">
                  <button
                    onClick={() => {
                      if (onApproveClientVerification) {
                        onApproveClientVerification(ticket.id);
                        alert(`Tiket ${ticket.referenceCode} berhasil diverifikasi dan dipindahkan ke Riwayat Selesai.`);
                      }
                    }}
                    className="flex-1 bg-[#25a475] hover:bg-[#208c63] text-[#00311f] py-1.5 px-3 rounded text-center font-headline text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-sm">thumb_up</span>
                    <span>Konfirmasi Masalah Teratasi</span>
                  </button>
                  <button
                    onClick={() => alert(`Pengingat peninjauan kembali telah disiapkan untuk klien ${ticket.submitterName}.`)}
                    className="bg-[#222a3d] hover:bg-[#2d3449] text-[#ffb4ab] py-1.5 px-3 rounded text-center font-headline text-xs font-medium border border-[#3f4850]/40 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">replay</span>
                    <span>Buka Kembali</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Efisiensi SLA Penanganan Tiket Ini */}
          <div className="p-4 bg-[#171f33]/90 border border-[#3f4850]/40 rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-[#bfc7d2]">Efisiensi SLA Penanganan Tiket Ini:</span>
              <span className="font-code text-[#68dba9] font-bold">+60% Lebih Cepat</span>
            </div>
            <div className="w-full bg-[#060e20] rounded-full h-2 overflow-hidden flex border border-[#3f4850]/30">
              <div className="bg-[#68dba9] h-2 rounded-full" style={{ width: '40%' }}></div>
              <div className="bg-[#3f4850]/30 h-2" style={{ width: '60%' }}></div>
            </div>
            <div className="flex justify-between text-[11px] font-code text-[#89929b]">
              <span>Selesai: 18 Menit</span>
              <span>Batas SLA: 45 Menit</span>
            </div>
          </div>

          {/* WIDGET GALERI BUKTI DOKUMENTASI TEKNISI (2x2 Grid) */}
          <div className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-2xl p-4 backdrop-blur-md space-y-3 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#3f4850]/30 pb-2.5">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-[#93ccff] text-base">photo_library</span>
                <div>
                  <h4 className="font-headline font-bold text-xs text-[#dae2fd]">
                    Galeri Bukti & Dokumentasi Pengerjaan
                  </h4>
                  <p className="font-body text-[10px] text-[#89929b]">Arsip visual & tangkapan layar telemetri Rian Anggoro.</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/15 text-[#68dba9] border border-[#68dba9]/30 font-semibold shrink-0">
                4 Bukti Terverifikasi
              </span>
            </div>

            {/* 2x2 Mini Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div
                onClick={() => alert('Pratinjau Terminal TLS Handshake 1.3 PASS')}
                className="p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 hover:border-[#93ccff]/50 transition-colors cursor-pointer space-y-1 group"
              >
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-[#68dba9] text-base">terminal</span>
                  <span className="font-code text-[9px] text-[#89929b]">240 KB</span>
                </div>
                <div className="font-headline font-semibold text-[11px] text-[#dae2fd] group-hover:text-[#93ccff] truncate">
                  Terminal TLS Handshake 1.3 PASS
                </div>
                <span className="font-code text-[10px] text-[#68dba9] block">Screenshot Valid</span>
              </div>

              <div
                onClick={() => alert('Pratinjau GlobalProtect VPN Adapter Config')}
                className="p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 hover:border-[#93ccff]/50 transition-colors cursor-pointer space-y-1 group"
              >
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-[#93ccff] text-base">vpn_lock</span>
                  <span className="font-code text-[9px] text-[#89929b]">1.2 MB</span>
                </div>
                <div className="font-headline font-semibold text-[11px] text-[#dae2fd] group-hover:text-[#93ccff] truncate">
                  GlobalProtect VPN Adapter Config
                </div>
                <span className="font-code text-[10px] text-[#93ccff] block">Telemetry Raw</span>
              </div>

              <div
                onClick={() => alert('Pratinjau Diff Root CA-Bundle Installed')}
                className="p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 hover:border-[#93ccff]/50 transition-colors cursor-pointer space-y-1 group"
              >
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-[#c0c1ff] text-base">difference</span>
                  <span className="font-code text-[9px] text-[#89929b]">88 KB</span>
                </div>
                <div className="font-headline font-semibold text-[11px] text-[#dae2fd] group-hover:text-[#93ccff] truncate">
                  Diff Root CA-Bundle Installed
                </div>
                <span className="font-code text-[10px] text-[#c0c1ff] block">Config Patch</span>
              </div>

              <div
                onClick={() => alert('Pratinjau SAP GUI Handshake 200 OK')}
                className="p-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 hover:border-[#93ccff]/50 transition-colors cursor-pointer space-y-1 group"
              >
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-[#68dba9] text-base">task_alt</span>
                  <span className="font-code text-[9px] text-[#89929b]">310 KB</span>
                </div>
                <div className="font-headline font-semibold text-[11px] text-[#dae2fd] group-hover:text-[#93ccff] truncate">
                  SAP GUI Handshake 200 OK
                </div>
                <span className="font-code text-[10px] text-[#68dba9] block">App Audit Log</span>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-[11px] font-code">
              <button
                onClick={() => alert('Menampilkan seluruh 4 berkas artefak bukti.')}
                className="text-[#93ccff] hover:underline flex items-center gap-1 font-semibold"
              >
                <span className="material-symbols-outlined text-xs">open_in_full</span>
                Lihat Semua (4 Berkas)
              </button>
              <button
                onClick={() => alert('Mengunduh bundle arsip bukti zip: INC-2025-0842-evidence.zip')}
                className="text-[#bfc7d2] hover:text-white flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-xs">download</span>
                Unduh Arsip .ZIP
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER ACTION BUTTONS UNTUK STAF IT */}
      <section className="bg-[#131b2e] border border-[#3f4850]/50 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 text-xs text-[#bfc7d2]">
          <div className="w-8 h-8 rounded-lg bg-[#222a3d] flex items-center justify-center text-[#93ccff] shrink-0 border border-[#3f4850]/40">
            <span className="material-symbols-outlined text-base">lock_clock</span>
          </div>
          <div>
            <span className="font-headline font-semibold text-[#dae2fd] block">Tiket Ini Dalam Kunci Verifikasi 2 Tahap</span>
            <span className="text-[#89929b]">
              Jika IT Manager telah menyetujui dan klien telah memverifikasi penyelesaian, sistem otomatis memindahkan tiket ke <strong className="text-[#dae2fd]">Riwayat Selesai</strong>.
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          <button
            onClick={handleRemindClick}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#222a3d] border border-[#3f4850]/60 hover:bg-[#2d3449] hover:border-[#93ccff]/50 text-[#dae2fd] text-xs font-headline font-semibold transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[#93ccff] text-base">send</span>
            <span>Kirim Pengingat ke Klien</span>
          </button>

          <button
            onClick={() => alert('Log Audit 2 Tahap: Hendra Gunawan (IT Mgr) Approved @16:25 WIB, Client Notification Dispatched @16:26 WIB.')}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#222a3d] border border-[#3f4850]/60 hover:bg-[#2d3449] text-[#dae2fd] text-xs font-label transition-all"
          >
            <span className="material-symbols-outlined text-base text-[#89929b]">history_edu</span>
            <span>Log Audit 2 Tahap</span>
          </button>

          <button
            onClick={() => alert('Menyiapkan dokumen cetak formal PDF verifikasi ITSM...')}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#222a3d] border border-[#3f4850]/60 hover:bg-[#2d3449] text-[#dae2fd] text-xs font-label transition-all"
          >
            <span className="material-symbols-outlined text-base text-[#89929b]">picture_as_pdf</span>
            <span>Cetak Laporan</span>
          </button>

          <button
            onClick={onReturnToQueue}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] hover:text-white font-headline font-bold text-xs transition-all shadow-md active:scale-95"
          >
            <span className="material-symbols-outlined text-base font-bold">arrow_forward</span>
            <span>Kembali ke Antrean Tiket Lain (Ambil Tiket Berikutnya)</span>
          </button>
        </div>
      </section>

      {/* Floating Notification Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border border-[#93ccff]/50 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-bounce">
          <div className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center">
            <span className="material-symbols-outlined text-base">mark_email_read</span>
          </div>
          <div>
            <div className="font-headline font-bold text-xs text-[#dae2fd]">Notifikasi Terkirim!</div>
            <div className="font-body text-[11px] text-[#bfc7d2]">
              Ping WhatsApp internal & Email dialirkan ke Siti Rahma (Ext #304).
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
