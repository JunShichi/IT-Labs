import React, { useState, useEffect, useMemo } from 'react';
import { Ticket, AuditLogItem } from '../../types/itsm';

interface AuditLogViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket?: Ticket | null;
  auditItem?: AuditLogItem | null;
  allAuditLogs?: AuditLogItem[];
  title?: string;
}

export const AuditLogViewerModal: React.FC<AuditLogViewerModalProps> = ({
  isOpen,
  onClose,
  ticket,
  auditItem,
  allAuditLogs,
  title,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'system' | 'ai' | 'tech' | 'live'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [activeViewMode, setActiveViewMode] = useState<'logs' | 'workflow_trail'>('logs');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen && e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Construct normalized logs
  const normalizedLogs = useMemo(() => {
    if (ticket && ticket.logs && ticket.logs.length > 0) {
      return ticket.logs.map((l, idx) => ({
        id: `tkt-log-${idx}`,
        time: l.time,
        tag: l.tag,
        message: l.message,
        type: l.type || 'system',
        hash: `SHA256:${(idx + 1) * 9871}a92b${ticket.referenceCode.replace('#', '')}fe7`,
      }));
    }

    if (auditItem) {
      return [
        {
          id: auditItem.id,
          time: auditItem.timestamp,
          tag: `[${auditItem.action}]`,
          message: `${auditItem.actor} (${auditItem.ipAddress}): ${auditItem.details}`,
          type: (auditItem.status === 'ALERT' ? 'live' : auditItem.status === 'WARNING' ? 'ai' : 'tech') as 'system' | 'ai' | 'tech' | 'live',
          hash: auditItem.hash,
        },
      ];
    }

    if (allAuditLogs && allAuditLogs.length > 0) {
      return allAuditLogs.map((a) => ({
        id: a.id,
        time: a.timestamp,
        tag: `[${a.action}]`,
        message: `${a.actor} (${a.ipAddress}): ${a.details}`,
        type: (a.status === 'ALERT' ? 'live' : a.status === 'WARNING' ? 'ai' : 'tech') as 'system' | 'ai' | 'tech' | 'live',
        hash: a.hash,
      }));
    }

    // Fallback Mock logs if empty
    return [
      {
        id: 'mock-1',
        time: '08:30 WIB',
        tag: '[SYS-INTAKE]',
        message: 'Tiket didaftarkan ke sistem IT Labs melalui integrasi Helpdesk FinOps.',
        type: 'system' as const,
        hash: 'SHA256:7a810f2c001',
      },
      {
        id: 'mock-2',
        time: '08:31 WIB',
        tag: '[AI-AGENT]',
        message: 'Sentinel AI mendeteksi anomali telemetri perangkat dan menyusun pola diagnosa awal.',
        type: 'ai' as const,
        hash: 'SHA256:9b4221da002',
      },
      {
        id: 'mock-3',
        time: '08:35 WIB',
        tag: '[DISPATCH]',
        message: 'Penugasan otomatis diberikan kepada teknisi tersertifikasi L2.',
        type: 'tech' as const,
        hash: 'SHA256:119c84fa003',
      },
    ];
  }, [ticket, auditItem, allAuditLogs]);

  // Counts
  const counts = {
    all: normalizedLogs.length,
    system: normalizedLogs.filter((l) => l.type === 'system').length,
    ai: normalizedLogs.filter((l) => l.type === 'ai').length,
    tech: normalizedLogs.filter((l) => l.type === 'tech').length,
    live: normalizedLogs.filter((l) => l.type === 'live').length,
  };

  // Filtered
  const filteredLogs = normalizedLogs.filter((log) => {
    const matchesTab = activeTab === 'all' || log.type === activeTab;
    const matchesSearch =
      log.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.time.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.hash.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const sessionHash = ticket
    ? `SHA256: ${ticket.referenceCode.replace('#', '')}-8b91-4c92-a1f0-008291a`
    : auditItem
    ? auditItem.hash
    : 'SHA256: GLOBAL-SOC2-AUDIT-VAULT-CHAIN-9912';

  const handleCopyHash = () => {
    navigator.clipboard?.writeText(sessionHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2500);
  };

  const handleCopyAll = () => {
    const textDump = normalizedLogs
      .map((l) => `[${l.time}] ${l.tag} ${l.message} (Hash: ${l.hash})`)
      .join('\n');
    navigator.clipboard?.writeText(textDump);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2500);
  };

  const handleDownloadJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(normalizedLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `${ticket ? ticket.referenceCode.replace('#', '') : 'audit-log'}-forensic-dump.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleDownloadTXT = () => {
    const textContent = `==========================================================\nIT LABS - AUDIT TRAIL FORENSIK (SOC-2 & ISO 27001)\nRef: ${
      ticket ? ticket.referenceCode : 'System Audit'
    }\nTanggal Ekspor: ${new Date().toLocaleString('id-ID')}\nIntegritas Hash: ${sessionHash}\n==========================================================\n\n` +
      normalizedLogs.map((l) => `[${l.time}] [${l.type.toUpperCase()}] ${l.tag}\n  Pesan : ${l.message}\n  Hash  : ${l.hash}\n`).join('\n----------------------------------------------------------\n');

    const element = document.createElement('a');
    const file = new Blob([textContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${ticket ? ticket.referenceCode.replace('#', '') : 'audit'}-log-export.txt`;
    document.body.appendChild(element);
    element.click();
    element.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#0b1326] border border-[#3f4850]/60 rounded-2xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh]">
        {/* Top Header */}
        <div className="p-4 sm:p-5 bg-[#131b2e] border-b border-[#3f4850]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">receipt_long</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-code text-xs font-bold text-[#93ccff]">
                  {ticket ? ticket.referenceCode : 'SOC-2 AUDIT VAULT'}
                </span>
                <span className="text-[#3f4850]">•</span>
                <span className="font-code text-[10px] px-2 py-0.5 rounded bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-semibold">
                  IMMUTABLE LOG RECORD
                </span>
              </div>
              <h3 className="font-headline font-bold text-base text-[#dae2fd] mt-0.5">
                {title || (ticket ? `Rekam Jejak Log Audit Tiket: ${ticket.title}` : 'Peninjau Log Forensik Kepatuhan')}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={handleCopyHash}
              className="px-2.5 py-1.5 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/50 text-[11px] font-code text-[#bfc7d2] hover:text-[#93ccff] flex items-center gap-1 transition-colors cursor-pointer"
              title="Salin Hash SHA-256 Integritas"
            >
              <span className="material-symbols-outlined text-xs">
                {copiedHash ? 'check' : 'content_copy'}
              </span>
              <span>{copiedHash ? 'Hash Tersalin' : 'Salin SHA-256'}</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/50 text-[#bfc7d2] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        </div>

        {/* Forensic Metadata Strip */}
        <div className="p-3 bg-[#060e20] border-b border-[#3f4850]/40 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 font-code text-[11px] text-[#89929b]">
              <span className="material-symbols-outlined text-xs text-[#68dba9]">verified_user</span>
              <span>Kepatuhan: <strong className="text-[#dae2fd]">SOC-2 & ISO 27001</strong></span>
            </div>
            <span className="text-[#3f4850]">•</span>
            <div className="flex items-center gap-1.5 font-code text-[11px] text-[#89929b]">
              <span className="material-symbols-outlined text-xs text-[#93ccff]">fingerprint</span>
              <span className="truncate max-w-[280px]" title={sessionHash}>
                {sessionHash}
              </span>
            </div>
          </div>

          {ticket && ticket.workflowSteps && (
            <div className="inline-flex p-0.5 rounded-lg bg-[#131b2e] border border-[#3f4850]/50 text-xs">
              <button
                type="button"
                onClick={() => setActiveViewMode('logs')}
                className={`px-2.5 py-1 rounded-md font-headline text-[11px] font-semibold transition-colors cursor-pointer ${
                  activeViewMode === 'logs'
                    ? 'bg-[#3198dc] text-[#002c47]'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd]'
                }`}
              >
                Log Event ({normalizedLogs.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveViewMode('workflow_trail')}
                className={`px-2.5 py-1 rounded-md font-headline text-[11px] font-semibold transition-colors cursor-pointer ${
                  activeViewMode === 'workflow_trail'
                    ? 'bg-[#3198dc] text-[#002c47]'
                    : 'text-[#bfc7d2] hover:text-[#dae2fd]'
                }`}
              >
                Workflow Trail ({ticket.workflowSteps.length} Steps)
              </button>
            </div>
          )}
        </div>

        {/* Filter Bar & Search */}
        <div className="p-3.5 bg-[#0f172a] border-b border-[#3f4850]/40 flex flex-col md:flex-row items-center justify-between gap-3 shrink-0">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1 w-full md:w-auto">
            {[
              { id: 'all', label: 'Semua', count: counts.all },
              { id: 'system', label: 'System', count: counts.system },
              { id: 'ai', label: 'AI Telemetry', count: counts.ai },
              { id: 'tech', label: 'Technician', count: counts.tech },
              { id: 'live', label: 'Live Events', count: counts.live },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-2.5 py-1 rounded-lg text-xs font-headline font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/40 shadow-sm'
                    : 'text-[#89929b] hover:text-[#dae2fd] hover:bg-[#171f33]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-code text-[10px] px-1 rounded bg-[#060e20] text-[#89929b]">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[#89929b] text-sm">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari tag, pesan log, hash..."
              className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#dae2fd] placeholder:text-[#89929b] focus:outline-none focus:border-[#93ccff]"
            />
          </div>
        </div>

        {/* Content Body: Terminal Log Stream or Workflow Trail */}
        <div className="p-4 overflow-y-auto flex-1 space-y-2 bg-[#060e20]">
          {activeViewMode === 'workflow_trail' && ticket && ticket.workflowSteps ? (
            <div className="space-y-3 font-body text-xs">
              <div className="p-3 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 flex items-center justify-between text-xs">
                <span className="text-[#bfc7d2]">
                  Rekam jejak eksekusi workflow diagnosa & perbaikan untuk unit{' '}
                  <strong className="text-[#93ccff]">{ticket.device}</strong> ({ticket.assetTag}):
                </span>
                <span className="font-code font-bold text-[#68dba9]">
                  {ticket.workflowSteps.filter((s) => s.status === 'COMPLETED' || s.status === 'BYPASSED').length}/
                  {ticket.workflowSteps.length} Rampung
                </span>
              </div>

              <div className="space-y-2">
                {ticket.workflowSteps.map((st) => (
                  <div
                    key={st.stepNumber}
                    className="p-3 rounded-xl bg-[#0a1120] border border-[#3f4850]/40 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-code text-xs font-bold shrink-0 mt-0.5 ${
                          st.status === 'COMPLETED'
                            ? 'bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40'
                            : st.status === 'BYPASSED'
                            ? 'bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40'
                            : 'bg-[#222a3d] text-[#89929b] border border-[#3f4850]/40'
                        }`}
                      >
                        {st.status === 'COMPLETED' ? '✓' : st.status === 'BYPASSED' ? '⚡' : st.stepNumber}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-headline font-bold text-xs text-[#dae2fd]">
                            {st.title}
                          </span>
                          <span
                            className={`font-code text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                              st.status === 'COMPLETED'
                                ? 'bg-[#25a475]/20 text-[#68dba9]'
                                : st.status === 'BYPASSED'
                                ? 'bg-[#ffb77c]/20 text-[#ffb77c]'
                                : 'bg-[#222a3d] text-[#89929b]'
                            }`}
                          >
                            {st.status}
                          </span>
                        </div>
                        <p className="font-body text-xs text-[#bfc7d2]">{st.description}</p>
                        {st.justification && (
                          <div className="p-2 rounded bg-[#060e20] border-l-2 border-[#68dba9] font-code text-[11px] text-[#68dba9]">
                            Justifikasi: "{st.justification}"
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0 font-code text-[11px] text-[#89929b] space-y-0.5">
                      <div>~{st.estimatedMinutes} Menit</div>
                      <div className="text-[#dae2fd]">{st.type}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#89929b] space-y-2">
              <span className="material-symbols-outlined text-3xl text-[#3f4850]">filter_alt_off</span>
              <p>Tidak ada entri log audit yang sesuai dengan filter atau kata kunci "{searchQuery}".</p>
            </div>
          ) : (
            <div className="font-code text-xs space-y-1.5">
              {filteredLogs.map((log, idx) => (
                <div
                  key={log.id || idx}
                  className="p-2.5 rounded-lg bg-[#0a1120] hover:bg-[#10192e] border border-[#3f4850]/30 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-2 group"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="text-[#89929b] shrink-0 font-semibold text-[11px]">
                      [{log.time}]
                    </span>

                    <span
                      className={`px-1.5 py-0.2 rounded font-bold text-[10px] shrink-0 ${
                        log.type === 'system'
                          ? 'bg-[#3198dc]/20 text-[#93ccff]'
                          : log.type === 'ai'
                          ? 'bg-[#3131c0]/30 text-[#c0c1ff]'
                          : log.type === 'tech'
                          ? 'bg-[#25a475]/20 text-[#68dba9]'
                          : 'bg-[#ffb4ab]/20 text-[#ffb4ab]'
                      }`}
                    >
                      {log.tag}
                    </span>

                    <span className="font-body text-xs text-[#dae2fd] leading-relaxed">
                      {log.message}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 opacity-60 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] text-[#89929b] font-mono hidden md:inline">
                      {log.hash}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(`[${log.time}] ${log.tag} ${log.message}`);
                      }}
                      className="text-[#89929b] hover:text-[#93ccff] p-1 rounded hover:bg-[#171f33] transition-colors cursor-pointer"
                      title="Salin Baris Log Ini"
                    >
                      <span className="material-symbols-outlined text-xs">content_copy</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Bottom Footer */}
        <div className="p-3.5 sm:p-4 bg-[#131b2e] border-t border-[#3f4850]/40 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs font-code text-[#89929b]">
            <span className="w-2 h-2 rounded-full bg-[#68dba9] animate-pulse"></span>
            <span>Real-time Stream Protected • Total {normalizedLogs.length} Baris Log</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyAll}
              className="px-3 py-1.5 rounded-xl bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/50 text-xs font-headline font-semibold text-[#dae2fd] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">
                {copiedAll ? 'check' : 'copy_all'}
              </span>
              <span>{copiedAll ? 'Semua Tersalin' : 'Salin Seluruh Log'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadJSON}
              className="px-3 py-1.5 rounded-xl bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/50 text-xs font-headline font-semibold text-[#93ccff] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">data_object</span>
              <span>Ekspor JSON</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadTXT}
              className="px-3 py-1.5 rounded-xl bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/50 text-xs font-headline font-semibold text-[#dae2fd] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">download</span>
              <span>Unduh TXT</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-[#3198dc] hover:bg-[#93ccff] text-[#002c47] font-headline text-xs font-bold transition-all active:scale-95 cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
