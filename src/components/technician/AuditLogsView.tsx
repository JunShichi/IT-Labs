import React, { useState } from 'react';
import { AUDIT_LOGS } from '../../data/mockData';
import { AuditLogItem } from '../../types/itsm';
import { AuditLogViewerModal } from '../common/AuditLogViewerModal';

export const AuditLogsView: React.FC = () => {
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [verifyToast, setVerifyToast] = useState(false);
  const [bundleToast, setBundleToast] = useState(false);

  const filteredLogs = AUDIT_LOGS.filter((l) => {
    const matchesSearch =
      l.actor.toLowerCase().includes(searchFilter.toLowerCase()) ||
      l.action.toLowerCase().includes(searchFilter.toLowerCase()) ||
      l.details.toLowerCase().includes(searchFilter.toLowerCase()) ||
      l.hash.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus = statusFilter === 'all' || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-[#3f4850]/40">
        <div>
          <div className="flex items-center gap-2 font-code text-xs text-[#89929b] mb-1 uppercase tracking-wider">
            <span>WORKSPACE TEKNISI</span>
            <span>&gt;</span>
            <span className="text-[#93ccff] font-semibold">Peralatan Sistem & Audit</span>
          </div>
          <h2 className="font-headline font-bold text-2xl text-[#dae2fd] tracking-tight flex items-center gap-2.5">
            Log Audit & Rekam Jejak Kepatuhan (SOC-2)
            <span className="px-2 py-0.5 rounded-full text-xs font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-semibold">
              Immutable Hash Verified
            </span>
          </h2>
          <p className="font-body text-xs text-[#bfc7d2] mt-0.5 max-w-3xl">
            Bukti forensik tidak dapat dimanipulasi (tamper-proof) dengan penandatanganan SHA-256 dan generator bundle audit kepatuhan SOC-2 / ISO 27001.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => {
              setVerifyToast(true);
              setTimeout(() => setVerifyToast(false), 3500);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#222a3d] border border-[#3f4850]/60 text-[#dae2fd] hover:text-[#68dba9] font-label text-xs transition-colors flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[17px] text-[#68dba9]">verified</span>
            <span>Verifikasi Integritas</span>
          </button>
          <button
            onClick={() => {
              setBundleToast(true);
              setTimeout(() => setBundleToast(false), 3500);
            }}
            className="px-4 py-2 rounded-xl bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white font-headline text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">download</span>
            <span>Unduh SOC-2 Bundle</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#171f33] border border-[#3f4850]/40 space-y-1">
          <span className="font-code text-[11px] uppercase tracking-wider text-[#89929b] block">Total Log Terekam</span>
          <div className="font-headline text-2xl font-bold text-[#dae2fd]">1,420 Entri</div>
          <p className="text-[11px] text-[#68dba9] font-code">Semua tersimpan di immutable vault</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#171f33] border border-[#3f4850]/40 space-y-1">
          <span className="font-code text-[11px] uppercase tracking-wider text-[#89929b] block">Checksum Integrity</span>
          <div className="font-headline text-2xl font-bold text-[#68dba9]">100% Lolos</div>
          <p className="text-[11px] text-[#89929b] font-code">SHA-256 chain verification valid</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#171f33] border border-[#3f4850]/40 space-y-1">
          <span className="font-code text-[11px] uppercase tracking-wider text-[#89929b] block">Standar Kepatuhan</span>
          <div className="font-headline text-2xl font-bold text-[#93ccff]">SOC-2 & ISO 27001</div>
          <p className="text-[11px] text-[#bfc7d2] font-code">Pre-configured audit bundle</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-[#131b2e] rounded-xl border border-[#3f4850]/40">
        <div className="relative w-full sm:w-80">
          <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#89929b] text-base">search</span>
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Cari aktor, tipe aksi, atau hash SHA-256..."
            className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#dae2fd] placeholder-[#89929b] focus:outline-none focus:border-[#93ccff]"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto text-xs font-label">
          <span className="text-[#89929b]">Filter Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-2.5 py-1.5 text-[#dae2fd] text-xs focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="SUCCESS">Success</option>
            <option value="WARNING">Warning</option>
            <option value="ALERT">Alert</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#3f4850]/40 bg-[#171f33] shadow-sm">
        <table className="w-full text-left border-collapse font-body text-xs">
          <thead>
            <tr className="bg-[#131b2e] border-b border-[#3f4850]/40 font-code text-[11px] text-[#89929b]">
              <th className="py-3 px-4">TIMESTAMP</th>
              <th className="py-3 px-4">AKTOR & ROLE</th>
              <th className="py-3 px-4">TIPE TINDAKAN</th>
              <th className="py-3 px-4">DETAIL FORENSIK</th>
              <th className="py-3 px-4">STATUS</th>
              <th className="py-3 px-4">SHA-256 HASH</th>
              <th className="py-3 px-4 text-right">IP ADDRESS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#3f4850]/30 font-code text-xs">
            {filteredLogs.map((log) => (
              <tr
                key={log.id}
                onClick={() => {
                  setSelectedLog(log);
                  setIsModalOpen(true);
                }}
                className="hover:bg-[#222a3d]/80 transition-colors cursor-pointer group"
                title="Klik untuk membuka detail forensik entri audit ini"
              >
                <td className="py-3 px-4 text-[#89929b] whitespace-nowrap">{log.timestamp}</td>
                <td className="py-3 px-4 text-[#dae2fd] font-medium whitespace-nowrap">{log.actor}</td>
                <td className="py-3 px-4 text-[#93ccff] font-semibold whitespace-nowrap">{log.action}</td>
                <td className="py-3 px-4 font-body text-xs text-[#bfc7d2] min-w-[220px] group-hover:text-[#dae2fd]">{log.details}</td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      log.status === 'SUCCESS'
                        ? 'bg-[#25a475]/20 text-[#68dba9]'
                        : log.status === 'WARNING'
                        ? 'bg-[#3198dc]/20 text-[#93ccff]'
                        : 'bg-[#93000a]/30 text-[#ffb4ab]'
                    }`}
                  >
                    {log.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-[#89929b] font-mono text-[11px] group-hover:text-[#93ccff]">{log.hash}</td>
                <td className="py-3 px-4 text-right text-[#bfc7d2] font-mono text-[11px]">{log.ipAddress}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Floating Toast Verifikasi */}
      {verifyToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border border-[#68dba9]/50 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-bounce">
          <div className="w-7 h-7 rounded bg-[#25a475]/20 text-[#68dba9] flex items-center justify-center">
            <span className="material-symbols-outlined text-base">verified</span>
          </div>
          <div>
            <div className="font-headline font-bold text-xs text-[#dae2fd]">Integritas Hash 100% Valid</div>
            <div className="font-body text-[11px] text-[#bfc7d2]">
              Seluruh 1,420 blok log audit terverifikasi SHA-256 tanpa indikasi manipulasi (Tamper-Free).
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Bundle Download */}
      {bundleToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border border-[#93ccff]/50 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-bounce">
          <div className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center">
            <span className="material-symbols-outlined text-base">download_done</span>
          </div>
          <div>
            <div className="font-headline font-bold text-xs text-[#dae2fd]">SOC-2 Bundle Berhasil Dibuat</div>
            <div className="font-body text-[11px] text-[#bfc7d2]">
              Arsip zip kepatuhan ISO 27001 / SOC-2 terenkripsi siap diserahkan kepada auditor eksternal.
            </div>
          </div>
        </div>
      )}

      {/* Modal Penampil Log Audit Komprehensif */}
      <AuditLogViewerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        auditItem={selectedLog}
        allAuditLogs={filteredLogs}
        title={selectedLog ? `Inspeksi Forensik Log: ${selectedLog.id}` : 'Inspeksi Rekam Jejak Audit SOC-2'}
      />
    </div>
  );
};
