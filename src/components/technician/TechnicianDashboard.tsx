import React, { useState } from 'react';
import { Ticket, DeviceSpecification, DevicePlatform } from '../../types/itsm';
import { getDeviceSpecification } from '../../utils/deviceSpecsHelper';
import { DeviceSpecificationWidget } from '../common/DeviceSpecificationWidget';

interface TechnicianDashboardProps {
  tickets: Ticket[];
  onSelectTicket: (ticket: Ticket) => void;
  onOpenCreateTicket: () => void;
}

export const TechnicianDashboard: React.FC<TechnicianDashboardProps> = ({
  tickets,
  onSelectTicket,
  onOpenCreateTicket,
}) => {
  const [tableFilter, setTableFilter] = useState<'all' | 'critical' | 'on_desk' | 'in_progress' | 'verification'>('all');
  const [inspectedTicket, setInspectedTicket] = useState<Ticket | null>(() => {
    return tickets.length > 0 ? tickets[0] : null;
  });

  const totalActive = tickets.filter((t) => t.status !== 'CLOSED').length;
  const criticalCount = tickets.filter((t) => (t.priority === 'P1' || t.priority === 'P2') && t.status !== 'CLOSED').length;
  const onDeskCount = tickets.filter((t) => t.status === 'ON_DESK').length;
  const inProgressCount = tickets.filter((t) => t.status === 'IN_PROGRESS').length;
  const verificationCount = tickets.filter((t) => t.status === 'UNDER_VERIFICATION').length;
  const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

  const filteredTickets = tickets.filter((t) => {
    if (tableFilter === 'critical') return (t.priority === 'P1' || t.priority === 'P2') && t.status !== 'CLOSED';
    if (tableFilter === 'on_desk') return t.status === 'ON_DESK';
    if (tableFilter === 'in_progress') return t.status === 'IN_PROGRESS';
    if (tableFilter === 'verification') return t.status === 'UNDER_VERIFICATION';
    return true;
  });

  const handleOpenSpec = (t?: Ticket) => {
    if (t) {
      setInspectedTicket(t);
    }
    const el = document.getElementById('technician-specs-inspector');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Header & Live Telemetry Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-[#3f4850]/40">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#222a3d] border border-[#3f4850]/50 text-[#93ccff] flex items-center justify-center shadow-inner">
            <span className="material-symbols-outlined text-[24px]">space_dashboard</span>
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-headline font-bold text-xl text-[#dae2fd]">
                Dashboard Operasional Teknisi
              </h2>
              {criticalCount > 0 ? (
                <span className="bg-[#93000a]/30 text-[#ffb4ab] border border-[#ffb4ab]/30 px-2.5 py-0.5 rounded text-xs font-code font-bold flex items-center gap-1.5 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab]"></span>
                  {criticalCount} Insiden Kritis Perlu Tindakan
                </span>
              ) : (
                <span className="bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 px-2.5 py-0.5 rounded text-xs font-code font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span>
                  Sistem Antrean Terkendali
                </span>
              )}
            </div>
            <p className="font-body text-xs text-[#bfc7d2] mt-0.5">
              Monitoring antrean terpusat, telemetri hardware spesifik (DxDiag / CPU-Z / System Info / Neofetch), dan alur pengerjaan.
            </p>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onOpenCreateTicket}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2a354d] text-[#93ccff] border border-[#93ccff]/40 font-headline text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">add_circle</span>
            <span>+ Tiket Baru</span>
          </button>

          {tickets.length > 0 && (
            <button
              onClick={() => onSelectTicket(tickets[0])}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#93ccff] text-[#003351] font-headline text-xs font-bold hover:bg-[#3198dc] hover:text-white transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">play_arrow</span>
              <span>Buka Triage Tiket Teratas →</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Live Hardware Specification & Telemetry Inspector (DI ATAS JUMLAH ANGKA INSIDEN) */}
      <div id="technician-specs-inspector" className="pt-1">
        <DeviceSpecificationWidget
          currentTicket={inspectedTicket}
          title="Live Hardware Diagnostic & Specification Inspector"
          subtitle={
            inspectedTicket
              ? `Spesifikasi teknis unit untuk tiket ${inspectedTicket.referenceCode} (${inspectedTicket.device}) ditampilkan langsung di dashboard tanpa pop-up modal.`
              : 'Pilih salah satu tiket di tabel antrean untuk memeriksa telemetri hardware unit target secara langsung.'
          }
          collapsible={true}
          defaultExpanded={true}
        />
      </div>

      {/* 3. Top Metric / KPI Stat Cards (Jumlah Angka Insiden) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Metric 1 */}
        <div
          onClick={() => setTableFilter('all')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            tableFilter === 'all'
              ? 'bg-[#171f33] border-[#93ccff] shadow-md shadow-[#93ccff]/10'
              : 'bg-[#0e172a] border-[#3f4850]/40 hover:border-[#89929b]'
          }`}
        >
          <div className="flex items-center justify-between text-[#89929b]">
            <span className="text-[11px] font-code font-bold uppercase tracking-wider">Total Insiden</span>
            <span className="material-symbols-outlined text-[18px] text-[#93ccff]">inbox</span>
          </div>
          <div className="mt-2 text-2xl font-headline font-bold text-white tracking-tight">
            {totalActive}
          </div>
          <p className="mt-1 text-[11px] text-[#89929b] font-body">Aktif dalam sistem</p>
        </div>

        {/* Metric 2 */}
        <div
          onClick={() => setTableFilter('critical')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            tableFilter === 'critical'
              ? 'bg-[#93000a]/20 border-[#ffb4ab] shadow-md'
              : 'bg-[#0e172a] border-[#3f4850]/40 hover:border-[#89929b]'
          }`}
        >
          <div className="flex items-center justify-between text-[#ffb4ab]">
            <span className="text-[11px] font-code font-bold uppercase tracking-wider">Kritis P1 / P2</span>
            <span className="material-symbols-outlined text-[18px]">warning</span>
          </div>
          <div className="mt-2 text-2xl font-headline font-bold text-[#ffb4ab] tracking-tight">
            {criticalCount}
          </div>
          <p className="mt-1 text-[11px] text-[#89929b] font-body">Prioritas utama SLA</p>
        </div>

        {/* Metric 3 */}
        <div
          onClick={() => setTableFilter('on_desk')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            tableFilter === 'on_desk'
              ? 'bg-[#171f33] border-[#93ccff] shadow-md'
              : 'bg-[#0e172a] border-[#3f4850]/40 hover:border-[#89929b]'
          }`}
        >
          <div className="flex items-center justify-between text-[#89929b]">
            <span className="text-[11px] font-code font-bold uppercase tracking-wider">Triage On-Desk</span>
            <span className="material-symbols-outlined text-[18px] text-[#93ccff]">desk</span>
          </div>
          <div className="mt-2 text-2xl font-headline font-bold text-white tracking-tight">
            {onDeskCount}
          </div>
          <p className="mt-1 text-[11px] text-[#89929b] font-body">Menunggu penugasan</p>
        </div>

        {/* Metric 4 */}
        <div
          onClick={() => setTableFilter('in_progress')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            tableFilter === 'in_progress'
              ? 'bg-[#171f33] border-[#3198dc] shadow-md'
              : 'bg-[#0e172a] border-[#3f4850]/40 hover:border-[#89929b]'
          }`}
        >
          <div className="flex items-center justify-between text-[#3198dc]">
            <span className="text-[11px] font-code font-bold uppercase tracking-wider">Pengerjaan</span>
            <span className="material-symbols-outlined text-[18px]">engineering</span>
          </div>
          <div className="mt-2 text-2xl font-headline font-bold text-white tracking-tight">
            {inProgressCount}
          </div>
          <p className="mt-1 text-[11px] text-[#89929b] font-body">Teknisi aktif di lab</p>
        </div>

        {/* Metric 5 */}
        <div
          onClick={() => setTableFilter('verification')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            tableFilter === 'verification'
              ? 'bg-[#25a475]/20 border-[#68dba9] shadow-md'
              : 'bg-[#0e172a] border-[#3f4850]/40 hover:border-[#89929b]'
          }`}
        >
          <div className="flex items-center justify-between text-[#68dba9]">
            <span className="text-[11px] font-code font-bold uppercase tracking-wider">Verifikasi 2-Tier</span>
            <span className="material-symbols-outlined text-[18px]">verified</span>
          </div>
          <div className="mt-2 text-2xl font-headline font-bold text-[#68dba9] tracking-tight">
            {verificationCount}
          </div>
          <p className="mt-1 text-[11px] text-[#89929b] font-body">Review Mgr & Klien</p>
        </div>
      </div>

      {/* 3. Filter Pills Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-1.5 bg-[#0e172a] p-1 rounded-xl border border-[#3f4850]/40 text-xs font-headline font-semibold">
          <button
            type="button"
            onClick={() => setTableFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              tableFilter === 'all' ? 'bg-[#3198dc] text-white shadow-sm' : 'text-[#bfc7d2] hover:text-white'
            }`}
          >
            Semua ({tickets.length})
          </button>
          <button
            type="button"
            onClick={() => setTableFilter('critical')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              tableFilter === 'critical' ? 'bg-[#93000a] text-white shadow-sm' : 'text-[#bfc7d2] hover:text-white'
            }`}
          >
            Kritis P1/P2 ({criticalCount})
          </button>
          <button
            type="button"
            onClick={() => setTableFilter('on_desk')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              tableFilter === 'on_desk' ? 'bg-[#3198dc] text-white shadow-sm' : 'text-[#bfc7d2] hover:text-white'
            }`}
          >
            On Desk ({onDeskCount})
          </button>
          <button
            type="button"
            onClick={() => setTableFilter('in_progress')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              tableFilter === 'in_progress' ? 'bg-[#3198dc] text-white shadow-sm' : 'text-[#bfc7d2] hover:text-white'
            }`}
          >
            Pengerjaan ({inProgressCount})
          </button>
          <button
            type="button"
            onClick={() => setTableFilter('verification')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              tableFilter === 'verification' ? 'bg-[#25a475] text-white shadow-sm' : 'text-[#bfc7d2] hover:text-white'
            }`}
          >
            Verifikasi ({verificationCount})
          </button>
        </div>

        <div className="text-xs font-code text-[#89929b]">
          Menampilkan <span className="text-[#dae2fd] font-bold">{filteredTickets.length}</span> tiket
        </div>
      </div>

      {/* 4. Incident Queue & Hardware Telemetry Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#3f4850]/40 bg-[#171f33] shadow-lg">
        <table className="w-full text-left border-collapse font-body text-xs">
          <thead>
            <tr className="bg-[#131b2e] border-b border-[#3f4850]/40 font-code text-[11px] text-[#89929b]">
              <th className="py-3.5 px-4">KODE TIKET</th>
              <th className="py-3.5 px-4">RINGKASAN INSIDEN</th>
              <th className="py-3.5 px-4">SPESIFIKASI PERANGKAT & TELEMETRI</th>
              <th className="py-3.5 px-4">PELAPOR & DIVISI</th>
              <th className="py-3.5 px-4">PRIORITAS</th>
              <th className="py-3.5 px-4">STATUS ALUR</th>
              <th className="py-3.5 px-4 text-right">AKSI TEKNISI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#3f4850]/30">
            {filteredTickets.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-16 px-4 text-center">
                  <div className="flex flex-col items-center justify-center max-w-md mx-auto">
                    <div className="w-14 h-14 rounded-2xl bg-[#222a3d] border border-[#3f4850]/40 flex items-center justify-center text-[#93ccff] mb-3 shadow-inner">
                      <span className="material-symbols-outlined text-3xl">inbox</span>
                    </div>
                    <h4 className="text-sm font-headline font-bold text-white mb-1">
                      Tidak Ada Tiket dalam Kategori Ini
                    </h4>
                    <p className="text-xs text-[#89929b] mb-4">
                      Belum ada insiden aktif dengan filter yang dipilih. Anda dapat membuat tiket baru melalui Portal Karyawan untuk menguji alur sistem.
                    </p>
                    <button
                      onClick={onOpenCreateTicket}
                      className="px-4 py-2 rounded-xl bg-[#3198dc] text-white text-xs font-semibold hover:bg-[#2084c7] transition-all shadow-lg shadow-[#3198dc]/20 flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">add_circle</span>
                      <span>+ Buat Tiket Karyawan</span>
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredTickets.map((t) => {
                const spec = t.deviceSpecs || getDeviceSpecification(t.device, t.assetTag);
                return (
                  <tr
                    key={t.id}
                    onClick={() => setInspectedTicket(t)}
                    className={`hover:bg-[#222a3d]/50 transition-colors cursor-pointer ${
                      inspectedTicket?.id === t.id
                        ? 'bg-[#3198dc]/15 border-l-4 border-l-[#93ccff]'
                        : t.createdAt.includes('Baru Saja')
                        ? 'bg-[#3198dc]/10'
                        : ''
                    }`}
                  >
                    {/* 1. Code */}
                    <td className="py-3.5 px-4 font-code text-xs font-bold text-[#93ccff] align-top">
                      <div className="flex items-center gap-1.5">
                        <span>{t.referenceCode}</span>
                        {t.createdAt.includes('Baru Saja') && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#68dba9]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold uppercase animate-pulse">
                            Baru
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#89929b] font-normal mt-0.5">{t.createdAt}</div>
                    </td>

                    {/* 2. Summary */}
                    <td className="py-3.5 px-4 align-top max-w-xs">
                      <div className="font-headline font-semibold text-xs text-[#dae2fd]">{t.title}</div>
                      <div className="text-[11px] text-[#89929b] truncate mt-0.5">{t.description}</div>
                    </td>

                    {/* 3. Device Specs Badge & Clickable Inspector */}
                    <td className="py-3.5 px-4 align-top">
                      <div className="space-y-1">
                        {/* Device Ownership / Target Type Chip */}
                        {t.targetDeviceType === 'other_device' ? (
                          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40 mb-1">
                            <span className="material-symbols-outlined text-[11px]">devices_other</span>
                            Perangkat Lain (Bukan Pribadi)
                          </div>
                        ) : t.targetDeviceType === 'personal_byod' ? (
                          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#d0bcff]/20 text-[#d0bcff] border border-[#d0bcff]/40 mb-1">
                            <span className="material-symbols-outlined text-[11px]">laptop_mac</span>
                            Laptop Pribadi (BYOD)
                          </div>
                        ) : t.targetDeviceType === 'non_device_service' ? (
                          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#4edea3]/20 text-[#4edea3] border border-[#4edea3]/40 mb-1">
                            <span className="material-symbols-outlined text-[11px]">cloud_done</span>
                            Layanan Sistem
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#82d3ff]/15 text-[#82d3ff] border border-[#82d3ff]/30 mb-1">
                            <span className="material-symbols-outlined text-[11px]">desktop_windows</span>
                            Aset Kantor Pelapor
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleOpenSpec(t)}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0e172a] hover:bg-[#3198dc]/20 border border-[#3f4850]/50 hover:border-[#93ccff]/50 text-left transition-all group cursor-pointer"
                          title="Klik untuk membuka laporan spesifikasi lengkap (DxDiag / CPU-Z / Specs)"
                        >
                          <span className="material-symbols-outlined text-[15px] text-[#93ccff]">
                            {spec.platform === 'windows'
                              ? 'laptop_windows'
                              : spec.platform === 'android'
                              ? 'android'
                              : spec.platform === 'huawei'
                              ? 'phone_android'
                              : spec.platform === 'mac'
                              ? 'laptop_mac'
                              : spec.platform === 'iphone'
                              ? 'phone_iphone'
                              : spec.platform === 'tablet_android' || spec.platform === 'tablet_huawei' || spec.platform === 'tablet_ios'
                              ? 'tablet'
                              : spec.platform === 'other'
                              ? 'devices_other'
                              : 'terminal'}
                          </span>
                          <span className="font-headline font-semibold text-xs text-[#dae2fd] group-hover:text-[#93ccff]">
                            {t.otherDeviceName ? t.otherDeviceName : spec.modelName.split('(')[0].trim()}
                          </span>
                          <span className="text-[10px] font-code px-1.5 py-0.2 rounded bg-[#3198dc]/20 text-[#93ccff] font-bold">
                            {spec.toolName.split(' ')[0]}
                          </span>
                        </button>
                        <div className="text-[10px] font-code text-[#89929b] truncate max-w-[220px]">
                          {spec.processor.split('(')[0].trim()} • {spec.memory.split('(')[0].trim()}
                        </div>
                      </div>
                    </td>

                    {/* 4. Submitter */}
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-xs text-[#dae2fd]">{t.submitterName}</div>
                      <div className="font-code text-[10px] text-[#89929b]">{t.submitterDivision}</div>
                    </td>

                    {/* 5. Priority */}
                    <td className="py-3.5 px-4 font-code text-xs align-top">
                      <span
                        className={`px-2 py-0.5 rounded font-bold ${
                          t.priority === 'P1'
                            ? 'bg-[#93000a]/40 text-[#ffb4ab] border border-[#ffb4ab]/40'
                            : t.priority === 'P2'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                            : 'bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40'
                        }`}
                      >
                        {t.priorityLabel}
                      </span>
                      <div className="text-[10px] text-[#89929b] mt-0.5">SLA: {t.slaTargetFormatted}</div>
                    </td>

                    {/* 6. Status */}
                    <td className="py-3.5 px-4 font-code text-xs align-top">
                      <span className="text-[#68dba9] font-medium block">{t.statusLabel}</span>
                      <div className="w-20 bg-[#222a3d] rounded-full h-1.5 mt-1 overflow-hidden">
                        <div
                          className="bg-[#68dba9] h-1.5 rounded-full"
                          style={{ width: `${t.progressPercent}%` }}
                        ></div>
                      </div>
                    </td>

                    {/* 7. Action */}
                    <td className="py-3.5 px-4 text-right align-top space-y-1">
                      <button
                        onClick={() => onSelectTicket(t)}
                        className="px-3 py-1 rounded-lg bg-[#3198dc]/20 hover:bg-[#3198dc] text-[#93ccff] hover:text-white border border-[#93ccff]/30 text-xs font-headline font-semibold transition-all cursor-pointer block ml-auto"
                      >
                        Buka Sesi →
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenSpec(t)}
                        className="text-[11px] font-code text-[#89929b] hover:text-[#93ccff] transition-colors cursor-pointer block ml-auto"
                      >
                        Lihat {spec.toolName.split(' ')[0]}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
