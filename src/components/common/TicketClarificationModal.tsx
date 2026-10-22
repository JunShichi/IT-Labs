import React, { useState } from 'react';
import { Ticket } from '../../types/itsm';

export interface ClarificationPayload {
  type: 'clarification' | 'rejection';
  message: string;
  channels: string[];
}

interface TicketClarificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: Ticket | null;
  onSubmit: (payload: ClarificationPayload) => void;
}

export const TicketClarificationModal: React.FC<TicketClarificationModalProps> = ({
  isOpen,
  onClose,
  ticket,
  onSubmit,
}) => {
  if (!isOpen || !ticket) return null;

  const [actionType, setActionType] = useState<'clarification' | 'rejection'>('clarification');
  const [message, setMessage] = useState('');
  const [selectedChannels, setSelectedChannels] = useState<string[]>([
    'Portal Notifikasi Karyawan',
    'WhatsApp Alert Bot',
    'Email Korporat FinOps',
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');

  const clarificationChips = [
    'Perangkat fisik belum diserahkan ke meja IT Helpdesk (Gedung A, Lantai 2 Meja 04)',
    'Mohon sertakan Serial Number atau foto stiker Asset Tag yang tertempel pada unit',
    'Mohon klarifikasi apakah kendala dialami saat terhubung ke Wi-Fi kantor atau VPN rumah',
    'Mohon kirimkan tangkapan layar (screenshot) kode error atau pesan pop-up yang muncul',
    'Kredensial SSO terindikasi terkunci di Active Directory, butuh verifikasi NIK & nomor HP',
    'Software yang diminta memerlukan approval tertulis dari VP / Head of Division',
  ];

  const rejectionChips = [
    'Perangkat merupakan aset pribadi (BYOD) yang tidak terdaftar dalam kontrak servis korporat',
    'Tiket teridentifikasi sebagai duplikasi dari tiket aktif yang sedang dalam penanganan',
    'Permintaan instalasi software berada di luar katalog standar yang diizinkan IT Security',
    'Kerusakan fisik berat / insiden cairan (Force Majeure), harap ajukan penggantian unit ke GA/HC',
  ];

  const handleChipClick = (chip: string) => {
    setMessage((prev) => {
      if (!prev.trim()) return chip;
      return `${prev}\n• ${chip}`;
    });
    setValidationError('');
  };

  const toggleChannel = (channel: string) => {
    setSelectedChannels((prev) =>
      prev.includes(channel) ? prev.filter((c) => c !== channel) : [...prev, channel]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setValidationError('Catatan pesan klarifikasi atau alasan penolakan wajib diisi.');
      return;
    }
    if (selectedChannels.length === 0) {
      setValidationError('Pilih minimal satu saluran pengiriman notifikasi.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      onSubmit({
        type: actionType,
        message: message.trim(),
        channels: selectedChannels,
      });
      setIsSubmitting(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0e1626] border border-[#3f4850]/60 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Glow Header Accent */}
        <div
          className={`h-1.5 w-full transition-colors duration-300 ${
            actionType === 'clarification' ? 'bg-gradient-to-r from-[#e06d00] to-[#ffb870]' : 'bg-gradient-to-r from-[#ba1a1a] to-[#ffb4ab]'
          }`}
        />

        {/* Modal Top Bar */}
        <div className="p-5 border-b border-[#3f4850]/40 flex items-start justify-between gap-4 bg-[#131b2e]/90">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-colors ${
                actionType === 'clarification'
                  ? 'bg-[#e06d00]/20 text-[#ffb870] border border-[#ffb870]/30'
                  : 'bg-[#ba1a1a]/20 text-[#ffb4ab] border border-[#ffb4ab]/30'
              }`}
            >
              <span className="material-symbols-outlined text-2xl">
                {actionType === 'clarification' ? 'contact_support' : 'cancel'}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-code font-bold text-xs text-[#93ccff]">
                  {ticket.referenceCode}
                </span>
                <span className="text-[#3f4850] text-xs">•</span>
                <span
                  className={`font-code text-[10px] font-semibold px-2 py-0.5 rounded ${
                    actionType === 'clarification'
                      ? 'bg-[#e06d00]/15 text-[#ffb870] border border-[#ffb870]/30'
                      : 'bg-[#ba1a1a]/15 text-[#ffb4ab] border border-[#ffb4ab]/30'
                  }`}
                >
                  {actionType === 'clarification' ? 'KLARIFIKASI ON-DESK' : 'PENOLAKAN TIKET'}
                </span>
              </div>
              <h3 className="font-headline font-bold text-base text-[#dae2fd] mt-0.5">
                {actionType === 'clarification'
                  ? 'Permintaan Klarifikasi Informasi ke Klien'
                  : 'Formulir Penolakan Tiket (Di Luar SOP)'}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/40 text-[#bfc7d2] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        {/* Action Type Segmented Switcher */}
        <div className="p-4 bg-[#0a1120] border-b border-[#3f4850]/30">
          <div className="grid grid-cols-2 p-1 bg-[#131b2e] border border-[#3f4850]/40 rounded-xl text-xs font-headline">
            <button
              type="button"
              onClick={() => {
                setActionType('clarification');
                setValidationError('');
              }}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 font-semibold transition-all cursor-pointer ${
                actionType === 'clarification'
                  ? 'bg-[#e06d00] text-white shadow-md'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              <span className="material-symbols-outlined text-base">help_outline</span>
              <span>Minta Klarifikasi (Tetap On-Desk)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActionType('rejection');
                setValidationError('');
              }}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 font-semibold transition-all cursor-pointer ${
                actionType === 'rejection'
                  ? 'bg-[#ba1a1a] text-white shadow-md'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              <span className="material-symbols-outlined text-base">block</span>
              <span>Tolak Tiket (Tutup Kasus)</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Submitter & Ticket Context Card */}
          <div className="p-3.5 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-headline font-bold text-[#dae2fd] flex items-center gap-2">
                <span>{ticket.title}</span>
                <span className="px-1.5 py-0.2 rounded font-code text-[10px] bg-[#93000a]/20 text-[#ffb4ab] border border-[#ffb4ab]/30">
                  {ticket.priorityLabel}
                </span>
              </div>
              <div className="font-body text-[11px] text-[#bfc7d2] flex items-center gap-2">
                <span>Pemohon:</span>
                <strong className="text-[#dae2fd]">{ticket.submitterName}</strong>
                <span>({ticket.submitterDivision} • NIK: {ticket.submitterNik})</span>
              </div>
            </div>

            <div className="text-right sm:border-l sm:border-[#3f4850]/40 sm:pl-3 space-y-0.5">
              <div className="font-code text-[11px] text-[#93ccff] font-semibold">{ticket.device}</div>
              <div className="font-code text-[10px] text-[#89929b]">Tag: {ticket.assetTag}</div>
            </div>
          </div>

          {/* Quick Preset Chips */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-headline font-semibold text-xs text-[#dae2fd] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#ffb870]">bolt</span>
                <span>Pilih Template Instruksi Cepat (Klik untuk Mengisi):</span>
              </label>
              <span className="font-code text-[10px] text-[#89929b]">SOP Resmi IT Labs</span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
              {(actionType === 'clarification' ? clarificationChips : rejectionChips).map(
                (chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleChipClick(chip)}
                    className="text-left px-2.5 py-1.5 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/50 hover:border-[#ffb870]/60 text-[11px] text-[#bfc7d2] hover:text-[#dae2fd] transition-all cursor-pointer active:scale-98"
                  >
                    + {chip}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Textarea Detail Catatan */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-headline font-semibold text-xs text-[#dae2fd] flex items-center gap-1">
                <span>
                  {actionType === 'clarification'
                    ? 'Pesan Klarifikasi & Panduan untuk Klien:'
                    : 'Alasan Resmi Penolakan Tiket:'}
                </span>
                <span className="text-[#ffb4ab] font-bold">*</span>
              </label>
              <span className="font-code text-[10px] text-[#89929b]">
                {message.length} Karakter
              </span>
            </div>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setValidationError('');
              }}
              placeholder={
                actionType === 'clarification'
                  ? 'Jelaskan secara spesifik informasi atau tindakan fisik yang diperlukan oleh staf pemohon (misal: pengantaran unit, kelengkapan kabel power, konfirmasi kata sandi BIOS/BitLocker, dll)...'
                  : 'Jelaskan alasan penolakan tiket secara lugas dan sopan sesuai standar kebijakan Service Level Agreement IT Labs...'
              }
              className="w-full bg-[#060e20] border border-[#3f4850]/60 focus:border-[#ffb870] rounded-xl p-3 text-xs text-[#dae2fd] outline-none transition-colors resize-none placeholder:text-[#89929b]"
              required
            />
          </div>

          {/* Saluran Pengiriman Notifikasi */}
          <div className="space-y-2 pt-1 border-t border-[#3f4850]/30">
            <label className="font-headline font-semibold text-xs text-[#dae2fd] block">
              Saluran Pengiriman Notifikasi Otomatis:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { label: 'Portal Notifikasi Karyawan', icon: 'notifications_active' },
                { label: 'WhatsApp Alert Bot', icon: 'chat' },
                { label: 'Email Korporat FinOps', icon: 'mail' },
              ].map((channel, idx) => {
                const isChecked = selectedChannels.includes(channel.label);
                return (
                  <label
                    key={idx}
                    onClick={() => toggleChannel(channel.label)}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                      isChecked
                        ? 'bg-[#171f33] border-[#ffb870]/50 text-[#dae2fd]'
                        : 'bg-[#0a1120] border-[#3f4850]/30 text-[#89929b]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="accent-[#e06d00] w-3.5 h-3.5"
                    />
                    <span className="material-symbols-outlined text-sm text-[#ffb870]">
                      {channel.icon}
                    </span>
                    <span className="text-[11px] truncate">{channel.label}</span>
                  </label>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-code text-[#68dba9]">
              <span className="material-symbols-outlined text-xs">lock</span>
              <span>Audit Trail: Tindakan ini otomatis dicatat ke riwayat log tiket IT Labs.</span>
            </div>
          </div>

          {/* Validation Alert */}
          {validationError && (
            <div className="p-2.5 rounded-lg bg-[#ba1a1a]/15 border border-[#ffb4ab]/40 text-[#ffb4ab] text-xs font-body flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">warning</span>
              <span>{validationError}</span>
            </div>
          )}

          {/* Modal Footer Buttons */}
          <div className="pt-3 border-t border-[#3f4850]/40 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-[#171f33] hover:bg-[#222a3d] text-[#bfc7d2] hover:text-white border border-[#3f4850]/50 text-xs font-headline font-semibold transition-colors cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !message.trim()}
              className={`px-5 py-2.5 rounded-xl font-headline text-xs font-bold shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                actionType === 'clarification'
                  ? 'bg-[#e06d00] hover:bg-[#b85600] text-white'
                  : 'bg-[#ba1a1a] hover:bg-[#93000a] text-white'
              }`}
            >
              <span className="material-symbols-outlined text-base">
                {isSubmitting ? 'hourglass_top' : 'send'}
              </span>
              <span>
                {isSubmitting
                  ? 'Mengirimkan...'
                  : actionType === 'clarification'
                  ? 'Kirim Permintaan Klarifikasi ke Klien'
                  : 'Konfirmasi Penolakan Tiket'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
