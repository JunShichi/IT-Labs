import { Ticket } from '../types/itsm';

/**
 * Pemetaan Nomor WhatsApp Resmi Staf IT Labs
 */
export const TECHNICIAN_WHATSAPP_DIRECTORY: Record<string, string> = {
  'Reza Pratama': '6281298765401',
  'Dimas Aditya': '6281298765402',
  'Bayu Tri Atmojo': '6281298765403',
  'Fajar Nugroho': '6281298765404',
  'Siti Rahmawati': '6281298765405',
  'Budi Prasetyo': '6281298765406',
  'Rian Anggoro': '6281298765407',
  'Hendra Gunawan': '6281298765400',
  'Budi Santoso': '6281298765400',
};

export const DEFAULT_IT_HELPDESK_WHATSAPP = '6281298765400';

/**
 * Format nomor telepon klien berdasarkan NIK atau submitter
 */
export const CLIENT_WHATSAPP_DIRECTORY: Record<string, string> = {
  'Siti Nurhaliza': '6281311223344',
  'Rian Anggoro': '6281311223345',
  'Dewi Lestari': '6281311223346',
  'Ahmad Zaky': '6281311223347',
  'Budi Santoso': '6281311223348',
  'Ibu Ratna Paramitha': '6281311223349',
};

export const DEFAULT_CLIENT_WHATSAPP = '6281311223300';

/**
 * Membuka WhatsApp langsung ke nomor teknisi dengan pesan tiket terformat rapi
 */
export function openTechnicianWhatsApp(ticket: Partial<Ticket>, customSenderName?: string): void {
  const techName = ticket.technicianName || 'Teknisi IT Labs';
  const phone = TECHNICIAN_WHATSAPP_DIRECTORY[techName] || DEFAULT_IT_HELPDESK_WHATSAPP;
  const senderName = customSenderName || ticket.submitterName || 'Karyawan';
  const division = ticket.submitterDivision ? `(${ticket.submitterDivision})` : '';
  const refCode = ticket.referenceCode || 'TIKET-IT';
  const title = ticket.title || 'Layanan IT';
  const device = ticket.device || 'Perangkat Kantor';
  const assetTag = ticket.assetTag ? ` [${ticket.assetTag}]` : '';

  const message = 
`Halo Mas/Mbak ${techName},
Saya ${senderName} ${division}.

Menghubungi Anda terkait pengerjaan tiket IT Labs:
📌 *No. Tiket:* ${refCode}
📝 *Kendala:* ${title}
💻 *Perangkat:* ${device}${assetTag}

Apakah ada informasi atau update terkini yang bisa saya bantu terkait penanganan unit ini?
Terima kasih!`.trim();

  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Membuka WhatsApp untuk mengirimkan pengingat verifikasi tiket dari teknisi ke pemohon/klien
 */
export function openClientReminderWhatsApp(ticket: Partial<Ticket>): void {
  const clientName = ticket.submitterName || 'Rekan Karyawan';
  const phone = CLIENT_WHATSAPP_DIRECTORY[clientName] || DEFAULT_CLIENT_WHATSAPP;
  const techName = ticket.technicianName || 'Tim IT Support';
  const refCode = ticket.referenceCode || 'TIKET-IT';
  const title = ticket.title || 'Layanan IT';

  const message =
`Halo Rekan ${clientName},
Salam dari Tim IT Labs Support.

Pengerjaan untuk tiket Anda:
📌 *No. Tiket:* ${refCode}
📝 *Kasus:* ${title}

Telah *TUNTAS DISELESAIKAN* oleh teknisi ${techName} dan telah melalui validasi QC IT Manager.
Mohon kesediaannya untuk masuk ke *Portal Karyawan IT Labs* guna melakukan peninjauan akhir dan konfirmasi penyelesaian agar tiket dapat ditutup secara resmi.

Link Portal: https://itlabs.kantor.co.id/my-tickets

Terima kasih atas kerja samanya! 🙏`.trim();

  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}
