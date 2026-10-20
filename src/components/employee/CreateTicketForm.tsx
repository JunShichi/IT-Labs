import React, { useState } from 'react';
import { TicketPriority } from '../../types/itsm';

interface CreateTicketFormProps {
  onSubmitSuccess: (ticketData: {
    referenceCode: string;
    title: string;
    category: string;
    device: string;
    assetTag: string;
    ownership: string;
    priority: TicketPriority;
    description: string;
    realityDescription?: string;
    expectationDescription?: string;
  }) => void;
  onCancel: () => void;
}

export const CreateTicketForm: React.FC<CreateTicketFormProps> = ({ onSubmitSuccess, onCancel }) => {
  const [category, setCategory] = useState<'hardware_network' | 'software' | 'access_account' | 'support_user'>('hardware_network');
  const [device, setDevice] = useState('Laptop / PC');
  const [ownership, setOwnership] = useState<'company_asset' | 'byod' | 'facility_public'>('company_asset');
  const [assetTag, setAssetTag] = useState('ITL-NBK-2023-0492');
  const [title, setTitle] = useState('Layar flickering dan blackout acak saat terhubung ke monitor eksternal HDMI di Ruang Rapat B');
  const [realityDescription, setRealityDescription] = useState(
    'Setiap kali mencolokkan kabel HDMI monitor Dell di Ruang Rapat B (Lantai 2), layar utama laptop langsung berkedip hitam (flicker) selama 3-5 detik lalu tampilan di proyektor membeku. Masalah mulai terjadi pagi ini setelah update otomatis Windows selesai. Sudah mencoba restart 2 kali dan ganti kabel HDMI cadangan namun kendala serupa tetap berulang.'
  );
  const [expectationDescription, setExpectationDescription] = useState(
    'Laptop dapat menampilkan display ke monitor eksternal/proyektor secara stabil tanpa flickering atau blackout, resolusi output 1080p 60Hz lancar untuk presentasi tim.'
  );
  const [urgency, setUrgency] = useState<TicketPriority>('P2');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selfResolved, setSelfResolved] = useState(false);

  // Kategori Perangkat & Konektivitas menentukan visibilitas pemilihan perangkat dan status kepemilikan aset
  const isHardwareCategory = category === 'hardware_network';

  const deviceList = [
    { name: 'Laptop / PC', icon: 'laptop_chromebook' },
    { name: 'Printer', icon: 'print' },
    { name: 'Router / Wifi', icon: 'router' },
    { name: 'Monitor / TV', icon: 'tv' },
    { name: 'Smartphone', icon: 'tablet_mac' },
    { name: 'Speaker / Mic', icon: 'speaker' },
    { name: 'Proyektor', icon: 'videocam' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const generatedCode = `#TKT-2023-${Math.floor(1000 + Math.random() * 9000)}`;
      const finalCategory =
        category === 'hardware_network'
          ? 'Perangkat & Konektivitas'
          : category === 'software'
          ? 'ERP, Office & Aplikasi'
          : category === 'access_account'
          ? 'Manajemen Akun & Akses'
          : 'Konsultasi & Layanan IT';

      const ownershipLabel = isHardwareCategory
        ? ownership === 'company_asset'
          ? 'Milik Perusahaan (Aset Inventaris)'
          : ownership === 'byod'
          ? 'Milik Pribadi (BYOD Terdaftar)'
          : 'Fasilitas Bersama / Publik'
        : 'Layanan Terpusat Perusahaan';

      const combinedDescription = `[Kondisi Realita Saat Ini]:\n${realityDescription}\n\n[Ekspektasi yang Diinginkan]:\n${expectationDescription}`;

      onSubmitSuccess({
        referenceCode: generatedCode,
        title,
        category: finalCategory,
        device: isHardwareCategory ? device : 'Layanan Non-Perangkat (Akses/Software)',
        assetTag: isHardwareCategory ? (assetTag || 'ASET-KANTOR-GEN') : 'N/A (Layanan Non-Perangkat)',
        ownership: ownershipLabel,
        priority: urgency,
        description: combinedDescription,
        realityDescription,
        expectationDescription,
      });
    }, 900);
  };

  const handleReset = () => {
    if (window.confirm('Bersihkan isian formulir dan kembalikan ke nilai awal?')) {
      setTitle('');
      setRealityDescription('');
      setExpectationDescription('');
      setAssetTag('');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Sub-Actions */}
      <header className="pb-5 border-b border-[#3f4850]/40 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <nav className="flex items-center gap-2 text-xs font-label text-[#89929b] mb-1.5">
            <button onClick={onCancel} className="hover:text-[#93ccff] transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">home</span>
              Portal Karyawan
            </button>
            <span className="text-[#3f4850]">/</span>
            <span className="text-[#93ccff] font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">confirmation_number</span>
              Tiket Baru
            </span>
          </nav>
          <h2 className="font-headline font-bold text-2xl text-[#dae2fd] tracking-tight flex items-center gap-3">
            Buat Tiket Permasalahan IT Baru
            <span className="px-2.5 py-0.5 rounded-full text-xs font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 font-medium">
              ITSM Intake Modul
            </span>
          </h2>
          <p className="font-body text-xs text-[#bfc7d2] mt-1 max-w-2xl">
            Laporkan kendala perangkat keras, software, jaringan, atau permintaan akses dengan bantuan AI Diagnostic Analyzer.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 self-start md:self-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#131b2e] border border-[#3f4850]/40 text-[#89929b]">
            <span className="w-2 h-2 rounded-full bg-[#68dba9]"></span>
            <span className="font-code text-[11px] text-[#dae2fd]">Draft Tersimpan Otomatis</span>
            <span className="font-code text-[10px] text-[#89929b]">14:28:10</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#222a3d]/70 hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#ffb4ab] border border-[#3f4850]/50 hover:border-[#ffb4ab]/50 font-label text-xs transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">restart_alt</span>
            <span>Reset Form</span>
          </button>
        </div>
      </header>

      {/* Single-Column Vertical Scroll Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 01: KATEGORI BANTUAN IT */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                01
              </span>
              <div>
                <label className="font-headline font-bold text-sm text-[#dae2fd] block">Kategori Bantuan IT</label>
                <span className="text-xs text-[#89929b]">Pilih domain utama kendala teknis atau layanan yang Anda butuhkan</span>
              </div>
            </div>
            <span className="text-xs font-code text-[#93ccff] bg-[#222a3d] px-2.5 py-1 rounded border border-[#3f4850]/40 font-medium">
              Wajib Dipilih
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Card 1 */}
            <div
              onClick={() => setCategory('hardware_network')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${
                category === 'hardware_network'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e]/70 hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">devices</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#93ccff]/20 text-[#93ccff] font-medium">
                    Hardware
                  </span>
                </div>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] mt-2.5">Perangkat & Konektivitas</h4>
                <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-snug">
                  Laptop/PC, monitor, printer kantor, Wi-Fi terputus, atau gangguan LAN.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-[11px] text-[#93ccff] font-medium">
                <span>{category === 'hardware_network' ? '✓ Terpilih' : 'Pilih Kategori'}</span>
                <span className="font-code text-[#89929b]">L1 Desk</span>
              </div>
            </div>

            {/* Card 2 */}
            <div
              onClick={() => setCategory('software')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${
                category === 'software'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e]/70 hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#3131c0]/20 text-[#c0c1ff] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">apps</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#c0c1ff]/20 text-[#c0c1ff] font-medium">
                    Software
                  </span>
                </div>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] mt-2.5">ERP, Office & Aplikasi</h4>
                <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-snug">
                  Crash aplikasi SAP, error Microsoft 365, lisensi kadaluarsa, freeze OS.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-[11px] text-[#bfc7d2]">
                <span>{category === 'software' ? '✓ Terpilih' : 'Pilih Kategori'}</span>
                <span className="font-code text-[#89929b]">L2 Desk</span>
              </div>
            </div>

            {/* Card 3 */}
            <div
              onClick={() => setCategory('access_account')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${
                category === 'access_account'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e]/70 hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#25a475]/20 text-[#68dba9] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#68dba9]/20 text-[#68dba9] font-medium">
                    Security
                  </span>
                </div>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] mt-2.5">Manajemen Akun & Akses</h4>
                <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-snug">
                  Reset password SSO, drive bersama, 2FA hilang, akses VPN kantor.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-[11px] text-[#bfc7d2]">
                <span>{category === 'access_account' ? '✓ Terpilih' : 'Pilih Kategori'}</span>
                <span className="font-code text-[#89929b]">IAM Desk</span>
              </div>
            </div>

            {/* Card 4 */}
            <div
              onClick={() => setCategory('support_user')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${
                category === 'support_user'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e]/70 hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#222a3d] text-[#cce5ff] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">support_agent</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#cce5ff]/20 text-[#cce5ff] font-medium">
                    Layanan
                  </span>
                </div>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] mt-2.5">Konsultasi & Onboarding</h4>
                <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-snug">
                  Setup ruang rapat digital, instalasi periferal, asistensi perangkat baru.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-[11px] text-[#bfc7d2]">
                <span>{category === 'support_user' ? '✓ Terpilih' : 'Pilih Kategori'}</span>
                <span className="font-code text-[#89929b]">Support</span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 02 & 03: JENIS PERANGKAT & IDENTITAS ASET (HANYA DITAMPILKAN JIKA KATEGORI PERANGKAT & KONEKTIVITAS) */}
        {isHardwareCategory && (
          <>
            {/* SECTION 02: JENIS PERANGKAT */}
            <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                    02
                  </span>
                  <div>
                    <label className="font-headline font-bold text-sm text-[#dae2fd] block">
                      Jenis Perangkat yang Mengalami Kendala
                    </label>
                    <span className="text-xs text-[#89929b]">Pilih jenis hardware terkait agar teknisi membawa toolkit yang sesuai</span>
                  </div>
                </div>
                <span className="text-xs font-label text-[#89929b]">Pilih 1 jenis</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                {deviceList.map((d) => (
                  <button
                    key={d.name}
                    type="button"
                    onClick={() => setDevice(d.name)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center ${
                      device === d.name
                        ? 'border-2 border-[#93ccff] bg-[#3198dc]/15 text-[#93ccff] shadow-sm'
                        : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b] text-[#bfc7d2]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[24px] mb-1.5">{d.icon}</span>
                    <span className="text-xs font-semibold leading-tight">{d.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* SECTION 03: STATUS KEPEMILIKAN & IDENTITAS PERANGKAT */}
            <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                    03
                  </span>
                  <div>
                    <label className="font-headline font-bold text-sm text-[#dae2fd] block">
                      Status Kepemilikan & Identitas Perangkat
                    </label>
                    <span className="text-xs text-[#89929b]">Klasifikasi kepemilikan dan verifikasi nomor tag serial inventaris</span>
                  </div>
                </div>
                <span className="text-xs font-code text-[#68dba9] bg-[#25a475]/15 px-2.5 py-1 rounded border border-[#68dba9]/30">
                  Auto-Verified
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label
                  onClick={() => setOwnership('company_asset')}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    ownership === 'company_asset'
                      ? 'border-[#93ccff] bg-[#3198dc]/10'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
                  }`}
                >
                  <input
                    type="radio"
                    checked={ownership === 'company_asset'}
                    onChange={() => setOwnership('company_asset')}
                    className="mt-0.5 text-[#3198dc] focus:ring-[#3198dc]"
                  />
                  <div>
                    <span className="font-headline font-semibold text-xs text-[#dae2fd] block">Aset Inventaris Kantor</span>
                    <span className="text-[11px] text-[#89929b] mt-0.5 block leading-snug">
                      Dikeluarkan resmi oleh IT Procurement Enterprise
                    </span>
                  </div>
                </label>

                <label
                  onClick={() => setOwnership('byod')}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    ownership === 'byod'
                      ? 'border-[#93ccff] bg-[#3198dc]/10'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
                  }`}
                >
                  <input
                    type="radio"
                    checked={ownership === 'byod'}
                    onChange={() => setOwnership('byod')}
                    className="mt-0.5 text-[#3198dc] focus:ring-[#3198dc]"
                  />
                  <div>
                    <span className="font-headline font-semibold text-xs text-[#dae2fd] block">Perangkat Pribadi (BYOD)</span>
                    <span className="text-[11px] text-[#89929b] mt-0.5 block leading-snug">
                      Milik karyawan untuk keperluan pekerjaan kantor
                    </span>
                  </div>
                </label>

                <label
                  onClick={() => setOwnership('facility_public')}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    ownership === 'facility_public'
                      ? 'border-[#93ccff] bg-[#3198dc]/10'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
                  }`}
                >
                  <input
                    type="radio"
                    checked={ownership === 'facility_public'}
                    onChange={() => setOwnership('facility_public')}
                    className="mt-0.5 text-[#3198dc] focus:ring-[#3198dc]"
                  />
                  <div>
                    <span className="font-headline font-semibold text-xs text-[#dae2fd] block">Fasilitas Ruang Rapat</span>
                    <span className="text-[11px] text-[#89929b] mt-0.5 block leading-snug">
                      Perangkat bersama di ruang rapat / area umum kantor
                    </span>
                  </div>
                </label>
              </div>

              <div className="pt-1">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-label font-medium text-[#dae2fd] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-[#93ccff]">barcode_scanner</span>
                    Nomor Tag Inventaris / Serial Number (S/N)
                  </label>
                  <span className="text-[11px] font-code text-[#89929b]">Tertera pada stiker barcode / BIOS perangkat</span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={assetTag}
                    onChange={(e) => setAssetTag(e.target.value)}
                    placeholder="Contoh: ITL-NBK-2023-XXXX atau S/N: C02G90..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] font-code text-xs focus:outline-none focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 transition-all"
                    required={isHardwareCategory}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-[#68dba9] text-xs font-code bg-[#25a475]/15 px-2.5 py-1 rounded-md border border-[#68dba9]/30">
                    <span className="material-symbols-outlined text-[15px]">verified</span>
                    <span>Aset Terverifikasi di Database CMDB</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* SECTION 04: DESKRIPSI MASALAH: REALITA VS EKSPEKTASI */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                {isHardwareCategory ? '04' : '02'}
              </span>
              <div>
                <label className="font-headline font-bold text-sm text-[#dae2fd] block">
                  Deskripsi Masalah: Realita Saat Ini vs Ekspektasi yang Diinginkan
                </label>
                <span className="text-xs text-[#89929b]">
                  Jelaskan kondisi riil yang sedang Anda alami dan kondisi normal yang Anda harapkan
                </span>
              </div>
            </div>
            <span className="text-xs text-[#ffb4ab] font-medium">* Wajib Diisi</span>
          </div>

          <div>
            <label className="block text-xs font-label font-medium text-[#dae2fd] mb-1.5">
              Judul Singkat Masalah <span className="text-[#ffb4ab]">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Layar flickering saat terhubung HDMI / Printer paper jam di lantai 3"
              className="w-full px-4 py-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] text-xs font-body focus:outline-none focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 transition-all"
              required
            />
          </div>

          {/* Grid Realita vs Ekspektasi */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Input Realita */}
            <div className="p-4 rounded-xl bg-[#060e20]/80 border border-[#ffb4ab]/30 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-headline font-bold text-[#ffb4ab] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  Realita Saat Ini (Kondisi Kendala) <span className="text-[#ffb4ab]">*</span>
                </label>
                <span className="text-[10px] font-code text-[#89929b]">{realityDescription.length} karakter</span>
              </div>
              <p className="text-[11px] text-[#89929b]">
                Apa yang sebenarnya sedang terjadi, pesan error yang muncul, atau perilaku tidak normal perangkat/aplikasi.
              </p>
              <textarea
                value={realityDescription}
                onChange={(e) => setRealityDescription(e.target.value)}
                rows={4}
                placeholder="Contoh: Setiap kali mencolokkan kabel HDMI, layar berkedip hitam 3 detik lalu freeze..."
                className="w-full p-3 rounded-xl bg-[#131b2e] border border-[#3f4850]/70 text-[#dae2fd] text-xs font-body leading-relaxed focus:outline-none focus:border-[#ffb4ab] focus:ring-1 focus:ring-[#ffb4ab]/40 transition-all"
                required
              />
            </div>

            {/* Input Ekspektasi */}
            <div className="p-4 rounded-xl bg-[#060e20]/80 border border-[#68dba9]/30 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-headline font-bold text-[#68dba9] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">task_alt</span>
                  Ekspektasi yang Diinginkan <span className="text-[#68dba9]">*</span>
                </label>
                <span className="text-[10px] font-code text-[#89929b]">{expectationDescription.length} karakter</span>
              </div>
              <p className="text-[11px] text-[#89929b]">
                Kondisi normal yang Anda harapkan setelah penanganan selesai oleh staf teknisi IT.
              </p>
              <textarea
                value={expectationDescription}
                onChange={(e) => setExpectationDescription(e.target.value)}
                rows={4}
                placeholder="Contoh: Laptop dapat terhubung mulus ke proyektor eksternal dengan resolusi 1080p tanpa flickering..."
                className="w-full p-3 rounded-xl bg-[#131b2e] border border-[#3f4850]/70 text-[#dae2fd] text-xs font-body leading-relaxed focus:outline-none focus:border-[#68dba9] focus:ring-1 focus:ring-[#68dba9]/40 transition-all"
                required
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#89929b] pt-1">
            <span className="material-symbols-outlined text-[16px] text-[#93ccff]">tips_and_updates</span>
            <span>Kedua deskripsi ini akan dijadikan tolak ukur penanganan teknisi serta verifikasi hasil akhir oleh Anda.</span>
          </div>
        </div>

        {/* SECTION 05: TINGKAT URGENSI & MATRIKS SLA */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                {isHardwareCategory ? '05' : '03'}
              </span>
              <div>
                <label className="font-headline font-bold text-sm text-[#dae2fd] block">
                  Tingkat Urgensi & Matriks SLA Penanganan
                </label>
                <span className="text-xs text-[#89929b]">Tingkat eskalasi SLA menentukan batas waktu penanganan awal staf teknisi</span>
              </div>
            </div>
            <span className="text-xs font-label text-[#89929b]">Pilih 1 prioritas</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* P4 */}
            <div
              onClick={() => setUrgency('P4')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${
                urgency === 'P4'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-headline font-semibold text-xs text-[#dae2fd]">Rendah</span>
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#222a3d] text-[#bfc7d2]">P4</span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-[#68dba9] font-code">
                  <span className="material-symbols-outlined text-[15px]">timer</span>
                  <span>SLA: &lt; 24 Jam</span>
                </div>
                <p className="text-[11px] text-[#89929b] mt-1 leading-snug">
                  Pekerjaan rutin tidak terhambat dan ada alternatif lain.
                </p>
              </div>
            </div>

            {/* P3 */}
            <div
              onClick={() => setUrgency('P3')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${
                urgency === 'P3'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-headline font-semibold text-xs text-[#dae2fd]">Normal</span>
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#222a3d] text-[#93ccff]">P3</span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-[#93ccff] font-code">
                  <span className="material-symbols-outlined text-[15px]">timer</span>
                  <span>SLA: &lt; 8 Jam</span>
                </div>
                <p className="text-[11px] text-[#89929b] mt-1 leading-snug">
                  Ada alternatif kerja sementara atau workaround tim.
                </p>
              </div>
            </div>

            {/* P2 (Selected) */}
            <div
              onClick={() => setUrgency('P2')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${
                urgency === 'P2'
                  ? 'border-[#93ccff] bg-[#3198dc]/20 shadow-md ring-1 ring-[#93ccff]/40'
                  : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-headline font-bold text-xs text-[#93ccff]">Tinggi</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc] text-[#002c47] font-bold">
                    P2 Terpilih
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-[#93ccff] font-code font-semibold">
                  <span className="material-symbols-outlined text-[15px]">timer</span>
                  <span>SLA: &lt; 4 Jam</span>
                </div>
                <p className="text-[11px] text-[#dae2fd] mt-1 leading-snug font-medium">
                  Aktivitas pekerjaan tim utama terganggu secara signifikan.
                </p>
              </div>
            </div>

            {/* P1 */}
            <div
              onClick={() => setUrgency('P1')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${
                urgency === 'P1'
                  ? 'border-[#ffb4ab] bg-[#93000a]/30 shadow-md'
                  : 'border-[#93000a]/40 bg-[#93000a]/10 hover:border-[#ffb4ab]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-headline font-bold text-xs text-[#ffb4ab] flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#ffb4ab] animate-ping"></span> Kritis
                  </span>
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#93000a] text-[#ffdad6] font-bold">P1</span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-[#ffb4ab] font-code font-semibold">
                  <span className="material-symbols-outlined text-[15px]">fmd_bad</span>
                  <span>SLA: &lt; 1 Jam</span>
                </div>
                <p className="text-[11px] text-[#89929b] mt-1 leading-snug">
                  Operasional departemen atau layanan klien lumpuh total.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 06: LAMPIRAN BUKTI MEDIA & AI DIAGNOSTIC ANALYZER */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                {isHardwareCategory ? '06' : '04'}
              </span>
              <div>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Lampiran Bukti Media & AI Diagnostic Analyzer
                </h3>
                <span className="text-xs text-[#89929b]">Sertakan tangkapan layar, foto perangkat, atau log error</span>
              </div>
            </div>
            <span className="text-[11px] font-code text-[#89929b] bg-[#222a3d] px-2 py-0.5 rounded border border-[#3f4850]/40">
              Opsional
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Upload Area */}
            <div className="border-2 border-dashed border-[#3f4850]/70 hover:border-[#93ccff] rounded-xl p-5 text-center bg-[#060e20]/60 flex flex-col justify-between cursor-pointer transition-colors group">
              <div className="py-2">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#222a3d] flex items-center justify-center text-[#93ccff] group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">upload_file</span>
                </div>
                <p className="font-headline font-semibold text-xs text-[#dae2fd] mt-2">
                  Seret & Lepas berkas tangkapan layar atau foto di sini
                </p>
                <p className="text-[11px] text-[#89929b] mt-0.5">
                  atau <span className="text-[#93ccff] underline">telusuri file dari perangkat</span>
                </p>
                <p className="text-[10px] text-[#89929b] font-code mt-2">
                  Format didukung: PNG, JPG, MP4 (&lt;30s), PDF, TXT Logs (Maks. 25MB)
                </p>
              </div>

              {/* Attached file preview */}
              <div className="mt-2 pt-3 border-t border-[#3f4850]/40 text-left">
                <div className="p-2.5 rounded-lg bg-[#131b2e] border border-[#3f4850]/50 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[#93ccff] text-[20px]">image</span>
                    <div>
                      <p className="font-code text-xs text-[#dae2fd] font-medium truncate max-w-[200px]">
                        foto-kabel-router-blinking.jpg
                      </p>
                      <p className="text-[10px] text-[#89929b] font-code">1.8 MB • Unggah 2 mnt lalu</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-code text-[#68dba9] bg-[#25a475]/15 px-2 py-0.5 rounded border border-[#68dba9]/30">
                    Terlampir
                  </span>
                </div>
              </div>
            </div>

            {/* AI Vision Card */}
            <div className="rounded-xl border border-[#c0c1ff]/30 bg-[#3131c0]/10 p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#3131c0]/30 text-[#c0c1ff] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[17px]">psychology</span>
                    </div>
                    <span className="font-headline font-bold text-xs text-[#dae2fd]">AI Media Diagnostic Vision</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 flex items-center gap-1 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span> Analisis Aktif
                  </span>
                </div>

                <div className="p-3.5 rounded-lg bg-[#060e20] border border-[#3f4850]/40 space-y-2">
                  <div className="flex items-start gap-2 text-xs text-[#dae2fd] leading-relaxed">
                    <span className="material-symbols-outlined text-[#c0c1ff] text-[18px] shrink-0 mt-0.5">auto_awesome</span>
                    <p>
                      AI mendeteksi kemungkinan: <strong className="text-[#93ccff]">Kerusakan Port I/O atau Driver Display tidak sinkron</strong> setelah patch OS Windows terbaru pada konektor HDMI.
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#3f4850]/30 text-[11px] font-code">
                    <span className="text-[#89929b]">Tingkat Keyakinan (Confidence Score):</span>
                    <span className="text-[#68dba9] font-bold bg-[#25a475]/15 px-2 py-0.5 rounded border border-[#68dba9]/30">
                      89% Match
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#131b2e] border-l-2 border-[#93ccff] text-[11px] text-[#bfc7d2] leading-relaxed">
                <span className="font-semibold text-[#93ccff] block mb-0.5">Catatan Verifikasi Berkas:</span>
                Jika AI tidak dapat mengenali masalah dari media secara otomatis, Staf Teknisi IT Helpdesk akan langsung memverifikasi dan menganalisis berkas secara manual.
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 07: AI PROBLEM ANALYZER & SMART SUMMARIZER */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                {isHardwareCategory ? '07' : '05'}
              </span>
              <div>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  AI Problem Analyzer & Smart Summarizer
                </h3>
                <span className="text-xs text-[#89929b]">Sintesis cerdas sebelum pengiriman tiket, panduan mandiri, dan alur eskalasi</span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded text-[10px] font-code bg-[#25a475]/15 text-[#68dba9] border border-[#68dba9]/30 font-semibold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span> Live Form Analysis
            </span>
          </div>

          {/* Sintesis Kendala */}
          <div className="p-4 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#93ccff]">
              <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
              <span>Sintesis Kendala Terdeteksi:</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-[#bfc7d2] pt-1">
              <div className="bg-[#060e20] p-3 rounded-lg border border-[#3f4850]/40">
                <strong className="text-[#dae2fd] block mb-0.5 font-headline">Kategori & Aset:</strong>
                <span>
                  {isHardwareCategory
                    ? `${device} (ThinkPad P1 Gen 5 • ${assetTag || 'ASET-IT'})`
                    : category === 'software'
                    ? 'ERP, Office & Aplikasi (Akses Cloud)'
                    : category === 'access_account'
                    ? 'Manajemen Akun & Akses (IAM Domain)'
                    : 'Konsultasi & Onboarding Layanan TI'}
                </span>
              </div>
              <div className="bg-[#060e20] p-3 rounded-lg border border-[#3f4850]/40">
                <strong className="text-[#dae2fd] block mb-0.5 font-headline">Realita Kendala:</strong>
                <span className="line-clamp-2">{realityDescription || 'Belum ada deskripsi realita kendala yang diisi.'}</span>
              </div>
              <div className="bg-[#060e20] p-3 rounded-lg border border-[#3f4850]/40">
                <strong className="text-[#dae2fd] block mb-0.5 font-headline">Ekspektasi & Target SLA:</strong>
                <span className="line-clamp-2">{urgency} ({urgency === 'P1' ? '< 1 Jam' : urgency === 'P2' ? '< 4 Jam' : urgency === 'P3' ? '< 8 Jam' : '< 24 Jam'}) • {expectationDescription || 'Belum ada ekspektasi terisi.'}</span>
              </div>
            </div>
          </div>

          {/* 3 Langkah Rekomendasi Coba Selesaikan Sendiri */}
          <div className="p-4 rounded-xl border border-[#68dba9]/30 bg-[#25a475]/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#68dba9] flex items-center gap-1.5 font-headline">
                <span className="material-symbols-outlined text-[17px]">tips_and_updates</span>
                💡 Rekomendasi Coba Selesaikan Sendiri (Self-Troubleshoot):
              </span>
              <span className="text-[11px] font-code text-[#89929b]">3 Langkah Cepat Sebelum Kirim</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#dae2fd]">
              <div className="bg-[#060e20]/80 p-3 rounded-lg border border-[#3f4850]/40 space-y-1">
                <span className="font-code text-[#68dba9] font-bold">1. Reset Driver GPU</span>
                <p className="text-[11px] text-[#bfc7d2]">
                  Tekan <kbd className="px-1.5 py-0.5 rounded bg-[#222a3d] text-[#93ccff] font-code text-[10px] border border-[#3f4850]">Win + Ctrl + Shift + B</kbd> untuk merestart driver grafik instan.
                </p>
              </div>
              <div className="bg-[#060e20]/80 p-3 rounded-lg border border-[#3f4850]/40 space-y-1">
                <span className="font-code text-[#68dba9] font-bold">2. Power-Cycle Kabel</span>
                <p className="text-[11px] text-[#bfc7d2]">
                  Lepas kabel/adapter HDMI selama 10 detik, lalu colokkan kembali ke port display alternatif.
                </p>
              </div>
              <div className="bg-[#060e20]/80 p-3 rounded-lg border border-[#3f4850]/40 space-y-1">
                <span className="font-code text-[#68dba9] font-bold">3. Refresh Rate Lock</span>
                <p className="text-[11px] text-[#bfc7d2]">
                  Ubah refresh rate monitor eksternal ke mode standar <strong>60Hz</strong> pada Display Settings.
                </p>
              </div>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSelfResolved(true);
                  alert('Luar biasa! Masalah berhasil diselesaikan sendiri. Form ditutup tanpa membuat tiket.');
                  onCancel();
                }}
                className="py-1.5 px-3.5 rounded-lg text-xs font-label font-semibold text-[#68dba9] hover:bg-[#68dba9]/15 border border-[#68dba9]/40 transition-colors flex items-center gap-1.5 active:scale-95"
              >
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>Berhasil Selesaikan Sendiri (Tutup / Batal Lapor)</span>
              </button>
            </div>
          </div>
        </div>

        {/* SECTION 08: KONFIRMASI & PENGIRIMAN TIKET */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                {isHardwareCategory ? '08' : '06'}
              </span>
              <div>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Konfirmasi & Pengiriman Tiket ke Staf IT
                </h3>
                <span className="text-xs text-[#89929b]">Verifikasi ringkasan pelapor, kepemilikan aset, dan finalisasi</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-code bg-[#25a475]/15 text-[#68dba9] border border-[#68dba9]/30 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span> Siap Dikirim
              </span>
              <span className="text-xs font-code text-[#93ccff] flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">lock</span> Terenkripsi
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#222a3d] border border-[#93ccff]/40 flex items-center justify-center font-bold text-sm text-[#93ccff]">
                  RA
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-headline font-bold text-xs text-[#dae2fd]">Rian Anggoro</span>
                    <span className="px-2 py-0.2 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9]">
                      Pelapor Terverifikasi
                    </span>
                  </div>
                  <p className="text-[11px] text-[#89929b] font-code mt-0.5">
                    ID: EMP-88204 • Divisi FinOps • Gedung Utama Lt. 2
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-code border-t md:border-t-0 md:border-l border-[#3f4850]/40 pt-2 md:pt-0 md:pl-4">
                <div>
                  <span className="text-[#89929b] block text-[10px] uppercase">
                    {isHardwareCategory ? 'Aset Terverifikasi' : 'Klasifikasi Layanan'}
                  </span>
                  <span className="text-[#93ccff] font-bold">
                    {isHardwareCategory ? assetTag || 'ASET-KANTOR-GEN' : 'Layanan Digital/Akses'}
                  </span>
                </div>
                <div>
                  <span className="text-[#89929b] block text-[10px] uppercase">Target SLA</span>
                  <span className="text-[#68dba9] font-bold">&lt; 4 Jam (P2)</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#3f4850]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-[#bfc7d2]">
                <span className="material-symbols-outlined text-[#93ccff] text-[16px]">alt_route</span>
                <span>Destinasi Routing: Tiket Saya (Portal Klien) & Incident Queue (Meja IT Desk)</span>
              </div>
              <span className="text-[#89929b] font-code text-[11px] flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-[#68dba9]">notifications_active</span>
                Notifikasi: Slack & Email
              </span>
            </div>
          </div>

          {/* Action Submit Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:flex-1 py-3 px-6 rounded-xl bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white font-headline text-sm font-bold shadow-lg shadow-[#3198dc]/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-75"
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                  <span>Mendaftarkan Tiket ke IT Desk...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">send</span>
                  <span>Kirim Laporan Tiket (Teruskan ke Staf IT)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => alert('Draf tiket berhasil disimpan secara lokal.')}
              className="w-full sm:w-auto py-3 px-5 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[17px]">bookmark_border</span>
              <span>Simpan sebagai Draf</span>
            </button>
          </div>

          <p className="text-[11px] text-center text-[#89929b]">
            Dengan mengirim laporan, data diagnostik perangkat dan log kendala dicatat ke repositori ITSM sesuai Kebijakan TI Enterprise.
          </p>
        </div>
      </form>
    </div>
  );
};
