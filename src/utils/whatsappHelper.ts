import { Ticket } from '../types/itsm';

/**
 * Pemetaan Nomor WhatsApp Resmi Staf IT Labs
 */
export const TECHNICIAN_WHATSAPP_DIRECTORY: Record<string, string> = {
  'Budi Santoso': '6281200000001',
  'Staf IT Support': '6281200000001',
  'Administrator IT': '6281200000000',
  'IT Manager': '6281200000000',
};

export const DEFAULT_IT_HELPDESK_WHATSAPP = '6281200000000';

/**
 * Format nomor telepon klien berdasarkan NIK atau submitter
 */
export const CLIENT_WHATSAPP_DIRECTORY: Record<string, string> = {
  'Ahmad Fauzi': '6281200000010',
  'Siti Rahma': '6281200000011',
  'Dewi Lestari': '6281200000012',
  'Rizky Pratama': '6281200000013',
  'Alex Wijaya': '6281200000014',
};

export const DEFAULT_CLIENT_WHATSAPP = '6281200000099';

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

  const portalUrl = typeof window !== 'undefined' && window.location?.origin ? `${window.location.origin}/user` : 'https://itlabs.example.com/user';
  const message =
`Halo Rekan ${clientName},
Salam dari Tim IT Labs Support.

Pengerjaan untuk tiket Anda:
📌 *No. Tiket:* ${refCode}
📝 *Kasus:* ${title}

Telah *TUNTAS DISELESAIKAN* oleh teknisi ${techName} dan telah melalui validasi QC IT Manager.
Mohon kesediaannya untuk masuk ke *Portal Karyawan IT Labs* guna melakukan peninjauan akhir dan konfirmasi penyelesaian agar tiket dapat ditutup secara resmi.

Link Portal: ${portalUrl}

Terima kasih atas kerja samanya! 🙏`.trim();

  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}
