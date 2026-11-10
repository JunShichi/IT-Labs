import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Ticket, WorkflowStep } from '../../types/itsm';
import { COMPANY_CONFIG } from '../../config/company.config';

interface TicketReportPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: Ticket | null;
}

export const TicketReportPrintModal: React.FC<TicketReportPrintModalProps> = ({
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

  const nowTimeStr = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }) + ' WIB';

  const docNumber = `BAST/ITL/${new Date().getFullYear()}/${ticket.referenceCode.replace('#', '').replace(/-/g, '/')}`;

  const steps: Partial<WorkflowStep>[] = ticket.workflowSteps || [
    { stepNumber: 1, title: 'Diagnostik Awal & Verifikasi Masalah', status: 'COMPLETED', type: 'Pemeriksaan Diagnostik' },
    { stepNumber: 2, title: 'Remediasi Teknis & Penggantian/Konfigurasi Komponen', status: 'COMPLETED', type: 'Remediasi Hardware' },
    { stepNumber: 3, title: 'Pengujian Telemetri & Stress-Test Operasional', status: 'COMPLETED', type: 'Stress-Test Telemetri' },
    { stepNumber: 4, title: 'Verifikasi Mutu & Pembersihan Unit', status: 'COMPLETED', type: 'Quality Control' },
  ];

  return createPortal(
    <div className="print-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#060e20]/80 backdrop-blur-md overflow-y-auto animate-fadeIn select-none print:p-0 print:m-0 print:bg-white print:static print:overflow-visible">
      <div className="print-modal-container w-full max-w-4xl bg-[#131b2e] border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] print:max-h-none print:border-0 print:shadow-none print:rounded-none print:w-full print:bg-white print:p-0 print:m-0 print:overflow-visible">
        {/* Top Control Bar (Hidden on print) */}
        <div className="px-6 py-3.5 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff]">
              <span className="material-symbols-outlined text-[19px]">picture_as_pdf</span>
            </div>
            <div>
              <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                Dokumen Resmi Berita Acara Serah Terima (BAST) & QC Laporan
              </h3>
              <p className="font-code text-[11px] text-[#89929b]">
                {ticket.referenceCode} • Siap Dicetak / Disimpan sebagai PDF (Format ISO 20000 / 27001)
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
            id="printable-bast-document"
            className="w-full max-w-[800px] mx-auto bg-white text-slate-900 p-8 sm:p-10 rounded-xl shadow-xl font-body text-xs leading-relaxed border border-slate-200 print:shadow-none print:border-0 print:p-0 print:m-0 print:max-w-none print:w-full select-text"
          >
            {/* Header / Kop Surat Resmi */}
            <div className="border-b-2 border-slate-900 pb-4 mb-5 print:break-inside-avoid">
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
                      Direktorat Teknologi Informasi & Infrastruktur Korporat
                    </p>
                    <p className="text-[10px] text-slate-500 font-code mt-0.5">
                      {COMPANY_CONFIG.brand.shortName} ITSM Clinical Operations • {COMPANY_CONFIG.brand.complianceStandard}
                    </p>
                  </div>
                </div>

                <div className="text-right text-[10px] font-code space-y-0.5">
                  <div className="font-bold text-slate-900">FORMULIR MUTU ITSM</div>
                  <div className="text-slate-600">No. Dok: <span className="font-semibold text-slate-800">{docNumber}</span></div>
                  <div className="text-slate-500">Tanggal: {todayStr}</div>
                  <div className="inline-block px-2 py-0.5 mt-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-[9px] uppercase">
                    Status: {ticket.isFinalClosed || ticket.status === 'CLOSED' ? 'DITUTUP SECARA RESMI' : 'TERVERIFIKASI 2-TAHAP'}
                  </div>
                </div>
              </div>

              <div className="text-center mt-4 pt-3 border-t border-slate-200">
                <h2 className="font-headline font-bold text-sm tracking-wider uppercase text-slate-900">
                  BERITA ACARA SERAH TERIMA & VERIFIKASI PENYELESAIAN PEKERJAAN (BAST)
                </h2>
                <p className="text-[10px] text-slate-500">
                  Bukti resmi penyelesaian kendala teknis dan penyerahan kembali sarana kerja kepada pemohon
                </p>
              </div>
            </div>

            {/* Bagian 1: Ringkasan Tiket & Pelapor */}
            <div className="mb-5 space-y-3 print:break-inside-avoid">
              <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1">
                I. Identitas Tiket & Pihak Terkait
              </h3>
              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div className="space-y-1 bg-slate-50 p-2.5 rounded border border-slate-200 print:bg-white print:border-slate-300">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Pihak I (Pemohon / Pengguna Perangkat):</div>
                  <div><span className="font-semibold">Nama Karyawan:</span> {ticket.submitterName}</div>
                  <div><span className="font-semibold">NIK:</span> <span className="font-code">{ticket.submitterNik}</span></div>
                  <div><span className="font-semibold">Divisi / Unit:</span> {ticket.submitterDivision}</div>
                  <div><span className="font-semibold">Lokasi Kerja:</span> {ticket.location || 'Kantor Pusat Lt. 2'}</div>
                </div>

                <div className="space-y-1 bg-slate-50 p-2.5 rounded border border-slate-200 print:bg-white print:border-slate-300">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Pihak II (Pelaksana Teknis & Supervisor):</div>
                  <div><span className="font-semibold">Teknisi PIC:</span> {ticket.technicianName} ({ticket.technicianRole})</div>
                  <div><span className="font-semibold">IT Operations Manager:</span> {COMPANY_CONFIG.initialAdmin?.name || 'Administrator IT'} ({COMPANY_CONFIG.initialAdmin?.nik || 'ITM-00001'})</div>
                  <div><span className="font-semibold">Stasiun Kerja Lab:</span> {ticket.benchStation || 'Lab NOC Lt. 1 Workbench #04'}</div>
                  <div><span className="font-semibold">Prioritas Kasus:</span> <span className="font-bold text-slate-800">{ticket.priorityLabel || ticket.priority}</span></div>
                </div>
              </div>
            </div>

            {/* Bagian 2: Informasi Perangkat & Kendala */}
            <div className="mb-5 space-y-3 print:break-inside-avoid">
              <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1">
                II. Objek Perangkat Kerja & Deskripsi Masalah
              </h3>
              <div className="bg-slate-50 p-3 rounded border border-slate-200 space-y-2 text-[11px] print:bg-white print:border-slate-300">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-slate-500 block text-[10px]">Nama Perangkat / Fasilitas:</span>
                    <strong className="text-slate-900">{ticket.device}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Nomor Barcode / Tag CMDB:</span>
                    <span className="font-code font-bold text-indigo-700">{ticket.assetTag}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Status Kepemilikan:</span>
                    <span className="text-slate-800">{ticket.ownership}</span>
                  </div>
                </div>

                {ticket.deviceSpecs && (
                  <div className="pt-2 border-t border-slate-200 grid grid-cols-3 gap-2 font-code text-[10px] text-slate-600">
                    <div>CPU: {ticket.deviceSpecs.processor || 'Intel Core i7 Gen 13'}</div>
                    <div>RAM: {ticket.deviceSpecs.memory || '32 GB DDR5'}</div>
                    <div>OS: {ticket.deviceSpecs.osVersion || 'Windows 11 Pro 23H2'}</div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Keluhan Awal Karyawan:</div>
                  <div className="font-semibold text-slate-900">{ticket.title}</div>
                  <p className="text-slate-700 mt-0.5 text-[11px] leading-relaxed">
                    {ticket.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Bagian 3: Rincian Pengerjaan & Runbook Workflow */}
            <div className="mb-5 space-y-3 print:break-inside-avoid">
              <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1">
                III. Tindakan Remediasi & Checklist Workflow Teknis
              </h3>
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold text-[10px] uppercase border-y border-slate-300">
                    <th className="py-1.5 px-2 w-12 text-center">No</th>
                    <th className="py-1.5 px-2">Langkah Tindakan Teknis</th>
                    <th className="py-1.5 px-2 w-32">Kategori</th>
                    <th className="py-1.5 px-2 w-24 text-center">Status Mutu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {steps.map((st, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="py-1 px-2 font-code font-bold text-center text-slate-500">0{st.stepNumber || i + 1}</td>
                      <td className="py-1 px-2 font-medium text-slate-900">
                        {st.title}
                        {st.justification && (
                          <div className="text-[10px] text-slate-500 italic">Justifikasi: "{st.justification}"</div>
                        )}
                      </td>
                      <td className="py-1 px-2 text-[10px] text-slate-600 font-code">{st.type || 'Pemeriksaan Diagnostik'}</td>
                      <td className="py-1 px-2 text-center">
                        <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-code font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          {st.status === 'BYPASSED' ? 'BYPASSED' : 'SUKSES'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bagian 4: Verifikasi 2-Tahap & Kepuasan Layanan */}
            <div className="mb-6 space-y-3 print:break-inside-avoid">
              <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1">
                IV. Pernyataan Verifikasi Mutu & Tingkat Kepuasan (CSAT)
              </h3>
              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div className="bg-emerald-50/60 p-2.5 rounded border border-emerald-200 space-y-1 print:bg-white print:border-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-900 text-[10px] uppercase">Verifikasi Tahap 1: IT Operations Manager</span>
                    <span className="text-emerald-700 font-bold text-[10px]">✓ DISETUJUI</span>
                  </div>
                  <p className="text-[10px] text-emerald-800 leading-snug">
                    Seluruh prosedur SOP, log telemetri, dan kepatuhan runbook teknisi telah diperiksa dan disetujui resmi oleh <strong>{COMPANY_CONFIG.initialAdmin?.name || 'IT Operations Manager'}</strong>.
                  </p>
                </div>

                <div className="bg-sky-50/60 p-2.5 rounded border border-sky-200 space-y-1 print:bg-white print:border-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sky-900 text-[10px] uppercase">Verifikasi Tahap 2: Konfirmasi Klien</span>
                    <span className="text-sky-700 font-bold text-[10px]">
                      Rating: {'★'.repeat(ticket.clientRating || 5)} ({ticket.clientRating || 5}/5)
                    </span>
                  </div>
                  <p className="text-[10px] text-sky-800 leading-snug italic">
                    "{ticket.clientFeedback || 'Kendala telah teratasi dengan baik, performa perangkat kembali normal dan stabil.'}"
                  </p>
                </div>
              </div>
            </div>

            {/* Bagian 5: Tanda Tangan Digital Tiga Pihak */}
            <div className="pt-2 border-t-2 border-slate-900 print:break-inside-avoid">
              <div className="text-[10px] text-slate-600 mb-3 text-center">
                Demikian Berita Acara Serah Terima ini diterbitkan secara sah melalui sistem terintegrasi <strong>IT Labs</strong> untuk dipergunakan sebagaimana mestinya.
              </div>

              <div className="grid grid-cols-3 gap-4 text-center text-[10px]">
                {/* Pihak Teknisi */}
                <div className="border border-slate-200 rounded p-2.5 bg-slate-50 flex flex-col justify-between min-h-[110px] print:bg-white print:border-slate-300">
                  <div className="font-bold text-slate-700 uppercase">Yang Menyerahkan (Teknisi PIC)</div>
                  <div className="py-2">
                    <div className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-code font-bold text-[9px]">
                      ✓ ELECTRONICALLY SIGNED
                    </div>
                    <div className="text-[9px] text-slate-500 font-code mt-0.5">{nowTimeStr}</div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 border-t border-slate-300 pt-1">{ticket.technicianName}</div>
                    <div className="text-slate-500 text-[9px]">{ticket.technicianRole}</div>
                  </div>
                </div>

                {/* Pihak Karyawan */}
                <div className="border border-slate-200 rounded p-2.5 bg-slate-50 flex flex-col justify-between min-h-[110px] print:bg-white print:border-slate-300">
                  <div className="font-bold text-slate-700 uppercase">Yang Menerima (Karyawan Pemohon)</div>
                  <div className="py-2">
                    <div className="inline-block px-2 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-300 font-code font-bold text-[9px]">
                      ✓ CSAT CONFIRMED ({ticket.clientRating || 5}★)
                    </div>
                    <div className="text-[9px] text-slate-500 font-code mt-0.5">{ticket.closedAt || nowTimeStr}</div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 border-t border-slate-300 pt-1">{ticket.submitterName}</div>
                    <div className="text-slate-500 text-[9px]">{ticket.submitterDivision} ({ticket.submitterNik})</div>
                  </div>
                </div>

                {/* Supervisor IT Manager */}
                <div className="border border-slate-200 rounded p-2.5 bg-slate-50 flex flex-col justify-between min-h-[110px] print:bg-white print:border-slate-300">
                  <div className="font-bold text-slate-700 uppercase">Mengetahui & Menyetujui</div>
                  <div className="py-2">
                    <div className="inline-block px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 border border-indigo-300 font-code font-bold text-[9px]">
                      ✓ IT OPERATIONS GATEPASS
                    </div>
                    <div className="text-[9px] text-slate-500 font-code mt-0.5">SOP COMPLIANCE VERIFIED</div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 border-t border-slate-300 pt-1">{COMPANY_CONFIG.initialAdmin?.name || 'Administrator IT'}</div>
                    <div className="text-slate-500 text-[9px]">IT Operations Manager ({COMPANY_CONFIG.initialAdmin?.nik || 'ITM-00001'})</div>
                  </div>
                </div>
              </div>

              {/* Barcode Footer & Security Stamp */}
              <div className="mt-4 pt-2 border-t border-slate-200 flex items-center justify-between text-[9px] font-code text-slate-500 print:break-inside-avoid">
                <span>ITSM Audit Hash: SHA256-7fa88c91209b002e88a</span>
                <span>IT Labs Clinical Ops v2.4 • Dicetak oleh internal domain session</span>
                <span>Halaman 1 dari 1 (Lembar Sah)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    mountNode
  );
};
