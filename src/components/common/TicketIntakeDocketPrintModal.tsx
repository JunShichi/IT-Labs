import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Ticket } from '../../types/itsm';

interface TicketIntakeDocketPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: Ticket | null;
}

export const TicketIntakeDocketPrintModal: React.FC<TicketIntakeDocketPrintModalProps> = ({
  isOpen,
  onClose,
  ticket,
}) => {
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let node = document.getElementById('print-portal-root');
    if (!node) {
      node = document.createElement('div');
      node.id = 'print-portal-root';
      document.body.appendChild(node);
    }
    setMountNode(node);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('has-print-modal-open');
    } else {
      document.body.classList.remove('has-print-modal-open');
    }
    return () => {
      document.body.classList.remove('has-print-modal-open');
    };
  }, [isOpen]);

  if (!isOpen || !ticket || !mountNode) return null;

  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const nowTimeStr =
    new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB';

  const docNumber = `WO/ITL/${new Date().getFullYear()}/${ticket.referenceCode
    .replace('#', '')
    .replace(/-/g, '/')}`;

  return createPortal(
    <div className="print-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#060e20]/80 backdrop-blur-md overflow-y-auto animate-fadeIn select-none print:p-0 print:m-0 print:bg-white print:static print:overflow-visible">
      <div className="print-modal-container w-full max-w-4xl bg-[#131b2e] border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] print:max-h-none print:border-0 print:shadow-none print:rounded-none print:w-full print:bg-white print:p-0 print:m-0 print:overflow-visible">
        {/* Top Control Bar (Hidden on print) */}
        <div className="px-6 py-3.5 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff]">
              <span className="material-symbols-outlined text-[19px]">receipt_long</span>
            </div>
            <div>
              <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                Struk Tanda Terima Servis & Work Order Meja Teknisi (PDF)
              </h3>
              <p className="font-code text-[11px] text-[#89929b]">
                {ticket.referenceCode} • Format Struk Konsumen & Slip Meja Kerja (Chef Docket)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-[#93ccff] hover:bg-[#3198dc] text-[#003351] hover:text-white font-headline text-xs font-bold shadow-lg shadow-[#3198dc]/20 flex items-center gap-2 transition-all cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-[17px]">print</span>
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#bfc7d2] hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
              title="Tutup Pratinjau"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Printable Document Sheet (Standard Paper-Like Styling) */}
        <div className="print-modal-body flex-1 overflow-y-auto p-4 sm:p-8 bg-[#0b1326]/50 print:p-0 print:m-0 print:overflow-visible print:bg-white">
          <div
            id="printable-intake-docket-document"
            className="w-full max-w-[800px] mx-auto bg-white text-slate-900 p-8 sm:p-10 rounded-xl shadow-xl font-body text-xs leading-relaxed border border-slate-200 print:shadow-none print:border-0 print:p-0 print:m-0 print:max-w-none print:w-full select-text"
          >
            {/* Header / Kop Surat Resmi IT Helpdesk */}
            <div className="border-b-2 border-slate-900 pb-4 mb-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xl font-headline tracking-tighter">
                    ITL
                  </div>
                  <div>
                    <h1 className="font-headline font-extrabold text-lg text-slate-900 tracking-tight leading-tight">
                      IT LABS SERVICE MANAGEMENT
                    </h1>
                    <p className="text-[11px] font-semibold text-slate-600">
                      Helpdesk & Technical Support Operations • Meja Triage NOC
                    </p>
                    <p className="text-[10px] text-slate-500 font-code mt-0.5">
                      Sistem Manajemen Layanan Terakreditasi ISO/IEC 20000-1
                    </p>
                  </div>
                </div>

                <div className="text-right text-[10px] font-code space-y-0.5">
                  <div className="font-bold text-slate-900">FORMULIR INTAKE & WORK ORDER</div>
                  <div className="text-slate-600">
                    No. Dok: <span className="font-semibold text-slate-800">{docNumber}</span>
                  </div>
                  <div className="text-slate-500">Tanggal: {todayStr} • {nowTimeStr}</div>
                  <div className="inline-block px-2 py-0.5 mt-1 rounded bg-amber-50 text-amber-800 border border-amber-300 font-bold text-[9px] uppercase">
                    Status: {ticket.statusLabel || 'ON-DESK TRIAGE'}
                  </div>
                </div>
              </div>

              <div className="text-center mt-3 pt-2.5 border-t border-slate-200">
                <h2 className="font-headline font-bold text-sm tracking-wider uppercase text-slate-900">
                  SURAT TANDA TERIMA SERVIS & DOCKET PERINTAH KERJA (WORK ORDER)
                </h2>
                <p className="text-[10px] text-slate-500">
                  Tanda bukti penyerahan kendala IT resmi dan instruksi kerja meja penanganan teknisi
                </p>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* BAGIAN I: LEMBAR TANDA TERIMA KARYAWAN (CUSTOMER COPY / STRUK PENYERAHAN) */}
            {/* ========================================================================= */}
            <div className="mb-6 p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3 print:bg-white print:border-slate-300 print:p-4 print:mb-4 print:break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-300 pb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-800"></span>
                  <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-slate-900">
                    BAGIAN A: BUKTI TANDA TERIMA PEMOHON (CUSTOMER INTAKE RECEIPT)
                  </h3>
                </div>
                <span className="font-code text-[10px] text-slate-600 font-semibold bg-white px-2 py-0.5 rounded border border-slate-300">
                  LEMBAR UNTUK KARYAWAN
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-[11px]">
                <div className="space-y-1">
                  <div>
                    <span className="text-slate-500 font-medium">Nomor Tiket:</span>{' '}
                    <strong className="font-code text-indigo-700 font-bold text-xs">
                      {ticket.referenceCode}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Nama Pemohon:</span>{' '}
                    <span className="font-semibold text-slate-900">{ticket.submitterName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">NIK / Akun:</span>{' '}
                    <span className="font-code text-slate-700">{ticket.submitterNik}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Divisi / Dept:</span>{' '}
                    <span className="text-slate-800">{ticket.submitterDivision}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Lokasi Stasiun Kerja:</span>{' '}
                    <span className="text-slate-800">{ticket.location || 'Kantor Pusat Lt. 2'}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div>
                    <span className="text-slate-500 font-medium">Waktu Lapor:</span>{' '}
                    <span className="font-code text-slate-800">{ticket.createdAt}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Kategori Permintaan:</span>{' '}
                    <span className="font-semibold text-slate-900">{ticket.category}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Tingkat Urgensi (SLA):</span>{' '}
                    <span className="font-bold text-rose-700 font-code">
                      {ticket.priorityLabel || ticket.priority} (&lt; {ticket.slaTargetMinutes}m)
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Estimasi Respons On-Desk:</span>{' '}
                    <span className="text-emerald-700 font-semibold">18 Menit</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Status Intake:</span>{' '}
                    <span className="text-slate-800">Tercatat di Antrean Triage IT Desk</span>
                  </div>
                </div>
              </div>

              {/* Tabel Menu Layanan / Detail Kendala yang Dipesan */}
              <div className="pt-2 border-t border-slate-200">
                <div className="text-[10px] font-bold text-slate-600 uppercase mb-1">
                  Menu Permohonan Layanan & Gejala Kendala:
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <div className="font-bold text-slate-900 text-xs">{ticket.title}</div>
                  <p className="text-slate-700 mt-1 text-[11px] leading-relaxed">
                    {ticket.description}
                  </p>
                  {ticket.realityDescription && (
                    <div className="mt-1 text-[10px] text-slate-600 bg-slate-50 p-1.5 rounded border border-slate-200">
                      <span className="font-semibold text-rose-700">Kondisi Saat Ini:</span>{' '}
                      {ticket.realityDescription}
                    </div>
                  )}
                </div>
              </div>

              {/* Tautan Pelacakan Mandiri Publik (Tanpa Login) */}
              <div className="p-2 bg-indigo-50/70 border border-indigo-200 rounded text-[11px] flex items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-indigo-950">Lacak Status & Progres Mandiri (Tanpa Login):</span>{' '}
                  <span className="font-code text-indigo-700 font-bold select-all">
                    {typeof window !== 'undefined' ? `${window.location.origin}/track/${ticket.referenceCode.replace('#', '')}` : `/track/${ticket.referenceCode.replace('#', '')}`}
                  </span>
                </div>
                <span className="font-code text-[10px] bg-indigo-200/60 text-indigo-900 px-2 py-0.5 rounded font-bold shrink-0">
                  KODE: {ticket.referenceCode}
                </span>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 italic">
                <span>
                  * Simpan bukti struk dan KODE UNIK ini. Cek progres real-time tanpa login melalui tautan web di atas.
                </span>
                <span className="font-code font-bold">IT LABS INTAKE CONFIRMATION</span>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* GARIS POTONG STRUK / TEAR-OFF LINE SEPERTI SLIP MEJA CHEF RESTORAN        */}
            {/* ========================================================================= */}
            <div className="relative my-6 select-none print:my-4 print:break-inside-avoid">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-dashed border-slate-400"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-code font-bold text-slate-500">
                <span className="bg-white px-3 py-0.5 border border-slate-300 rounded-full flex items-center gap-1.5 shadow-sm">
                  <span className="material-symbols-outlined text-[12px]">content_cut</span>
                  <span>POTONG DI SINI / TEAR HERE • DITEMPELKAN PADA UNIT / MEJA HARDWARE LAB</span>
                </span>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* BAGIAN II: SLIP ORDER MEJA TEKNISI (CHEF / BENCH WORK ORDER DOCKET)       */}
            {/* ========================================================================= */}
            <div className="p-4 rounded-lg bg-indigo-50/40 border border-indigo-200 space-y-3 print:bg-white print:border-slate-300 print:p-4 print:break-inside-avoid">
              <div className="flex items-center justify-between border-b border-indigo-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-700"></span>
                  <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-indigo-950">
                    BAGIAN B: SURAT PERINTAH KERJA MEJA TEKNISI (BENCH WORK ORDER DOCKET)
                  </h3>
                </div>
                <span className="font-code text-[10px] text-indigo-800 font-bold bg-indigo-100 px-2.5 py-0.5 rounded border border-indigo-300">
                  LEMBAR FISIK MEJA TRIAGE & LAB HARDWARE
                </span>
              </div>

              {/* Barcode & Key Identifiers */}
              <div className="bg-white p-3 rounded border border-indigo-200 flex flex-wrap items-center justify-between gap-3 font-code">
                <div>
                  <span className="text-[10px] text-slate-500 block">KODE IDENTIFIKASI TIKET</span>
                  <span className="text-sm font-bold text-slate-900 tracking-wider">
                    {ticket.referenceCode}
                  </span>
                  <div className="text-[9px] text-slate-500 mt-0.5">
                    ||||| |||| ||||||| |||| ||||| |||||||| ||||
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 block">STASIUN MEJA KERJA (BENCH)</span>
                  <span className="text-xs font-bold text-indigo-700">
                    {ticket.benchStation || 'Hardware Bench #01 (Lab NOC)'}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 block">TAG ASET CMDB</span>
                  <span className="text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-300">
                    {ticket.assetTag}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 block">TARGET WAKTU SLA</span>
                  <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    {ticket.slaTargetFormatted || `${ticket.slaTargetMinutes} Menit`}
                  </span>
                </div>
              </div>

              {/* Rincian Perangkat & Diagnosa Hardware */}
              <div className="bg-white p-3 rounded border border-indigo-200 space-y-2 text-[11px]">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-500 block text-[10px] font-semibold">Tipe Perangkat Fisik:</span>
                    <strong className="text-slate-900">{ticket.device}</strong>
                    <div className="text-[10px] text-slate-600 mt-0.5">Kepemilikan: {ticket.ownership}</div>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] font-semibold">Triage Awal Helpdesk:</span>
                    <span className="text-slate-700 font-bold font-code text-[11px]">
                      Verifikasi Manual On Desk
                    </span>
                    <div className="text-[10px] text-slate-600 mt-0.5">Kategori: {ticket.category}</div>
                  </div>
                </div>

                {ticket.deviceSpecs && (
                  <div className="pt-2 border-t border-slate-200 grid grid-cols-3 gap-2 font-code text-[10px] text-slate-700 bg-slate-50 p-2 rounded">
                    <div>CPU: {ticket.deviceSpecs.processor || 'Intel Core i7 Gen 13'}</div>
                    <div>RAM: {ticket.deviceSpecs.memory || '32 GB DDR5'}</div>
                    <div>OS: {ticket.deviceSpecs.osVersion || 'Windows 11 Pro 23H2'}</div>
                  </div>
                )}
              </div>

              {/* Checklist SOP Meja Teknisi (Sama seperti tahapan memasak para chef di dapur) */}
              <div className="bg-white p-3 rounded border border-indigo-200 space-y-2 text-[11px]">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1">
                  <span className="font-headline font-bold text-xs uppercase tracking-wider text-slate-900">
                    CHECKLIST RUNBOOK MEJA KERJA TEKNISI:
                  </span>
                  <span className="font-code text-[10px] text-slate-500">Form Checklist SOP-IT-04</span>
                </div>

                <div className="space-y-1.5 pt-1 text-[11px]">
                  <div className="flex items-start gap-2">
                    <span className="w-3.5 h-3.5 rounded border border-slate-400 flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                      [ ]
                    </span>
                    <div>
                      <strong className="text-slate-900">01. Diagnostik Awal & Verifikasi Sensor Telemetri:</strong>
                      <span className="text-slate-600 block text-[10px]">
                        Uji suhu, kestabilan voltase, dan konfirmasi gejala error sesuai laporan pemohon.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <span className="w-3.5 h-3.5 rounded border border-slate-400 flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                      [ ]
                    </span>
                    <div>
                      <strong className="text-slate-900">02. Tindakan Remediasi / Bongkar & Pembersihan Hardware:</strong>
                      <span className="text-slate-600 block text-[10px]">
                        Pembersihan debu heatsink/fan, penggantian thermal paste, atau perbaikan komponen terkait.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <span className="w-3.5 h-3.5 rounded border border-slate-400 flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                      [ ]
                    </span>
                    <div>
                      <strong className="text-slate-900">03. Stress Test & Pengujian Kestabilan Sistem:</strong>
                      <span className="text-slate-600 block text-[10px]">
                        Benchmarking beban kerja tinggi, logging sensor suhu di bawah ambang batas toleransi.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <span className="w-3.5 h-3.5 rounded border border-slate-400 flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                      [ ]
                    </span>
                    <div>
                      <strong className="text-slate-900">04. QC Final & Serah Terima Verifikasi 2-Tahap:</strong>
                      <span className="text-slate-600 block text-[10px]">
                        Kirim hasil kerja ke review IT Operations Manager dan persetujuan tanda tangan klien.
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Kolom Tanda Tangan Paraf Serah Terima */}
              <div className="pt-2 border-t border-indigo-200 print:border-slate-300 print:break-inside-avoid">
                <div className="grid grid-cols-3 gap-3 text-center text-[10px]">
                  <div className="p-2 border border-slate-300 rounded bg-white space-y-7">
                    <div className="font-semibold text-slate-700">Karyawan Pemohon</div>
                    <div className="border-t border-dashed border-slate-400 pt-1 font-bold text-slate-900">
                      {ticket.submitterName}
                    </div>
                  </div>

                  <div className="p-2 border border-slate-300 rounded bg-white space-y-7">
                    <div className="font-semibold text-slate-700">Petugas Penerima IT Desk</div>
                    <div className="border-t border-dashed border-slate-400 pt-1 font-bold text-slate-900">
                      Meja Triage IT NOC
                    </div>
                  </div>

                  <div className="p-2 border border-slate-300 rounded bg-white space-y-7">
                    <div className="font-semibold text-slate-700">Teknisi PIC Pelaksana</div>
                    <div className="border-t border-dashed border-slate-400 pt-1 font-bold text-slate-900">
                      {ticket.technicianName || 'Staf IT Support'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Cetak ISO / Audit Trail */}
            <div className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between text-[9px] text-slate-400 font-code print:break-inside-avoid">
              <div>IT Labs Clinical Ops v2.4 • Cetak Dokumen Resmi Triage & Work Order</div>
              <div>Kode Verifikasi Keamanan: SHA256:{ticket.id.slice(0, 12).toUpperCase()}</div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    mountNode
  );
};
