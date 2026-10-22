import React, { useState, useEffect } from 'react';
import { OfficeAssetRecord } from '../manager/OfficeInventoryDatabaseView';
import { Ticket } from '../../types/itsm';

export interface AssetAssignPayload {
  mode: 'reassign_asset' | 'buffer_stock';
  assetTag: string;
  assetName: string;
  assignedTo: string;
  userRoleDept: string;
  location: string;
  bastNumber?: string;
  notes?: string;
  ticketId?: string;
}

interface AssetAssignModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset?: OfficeAssetRecord | null;
  ticket?: Ticket | null;
  mode?: 'reassign_asset' | 'buffer_stock';
  onAssignSuccess?: (payload: AssetAssignPayload) => void;
}

// Preset Daftar Karyawan Korporat untuk Penautan Cepat
const EMPLOYEE_PRESETS = [
  { name: 'Rian Anggoro', roleDept: 'FinOps & Keuangan (EMP-88204)', location: 'Gedung Utama, Lt. 2 - Sayap Barat Meja W-14' },
  { name: 'Dewi Lestari', roleDept: 'Human Capital & General Affairs (GA-55409)', location: 'Gedung Utama, Lt. 1 - Meja GA / Asset Ops' },
  { name: 'Budi Santoso', roleDept: 'General Affairs & Logistik (GA-33105)', location: 'Gedung Utama, Lt. 1 - Gudang Logistik' },
  { name: 'Siti Nurhaliza', roleDept: 'Human Capital & Talent (EMP-77102)', location: 'Gedung Utama, Lt. 2 - HR Corner Meja H-03' },
  { name: 'Ibu Ratna Paramitha', roleDept: 'Head of HC & GA (HC-00105)', location: 'Gedung Utama, Lt. 2 - Ruang Eksekutif HC' },
  { name: 'Ahmad Zaky', roleDept: 'Software Engineering (TECH-1092)', location: 'Gedung Utama, Lt. 3 - Tech Hub Desk E-09' },
  { name: 'Reza Pratama', roleDept: 'IT Support & Operations (TECH-0912)', location: 'Lab NOC Triage Meja #02' },
  { name: 'Ruang Rapat Utama (Boardroom)', roleDept: 'Fasilitas Rapat Bersama Lantai 2', location: 'Gedung Utama, Lt. 2 - Boardroom' },
  { name: 'Ruang Rapat Eksekutif', roleDept: 'Fasilitas Rapat Bersama Lantai 3', location: 'Gedung Utama, Lt. 3 - Executive Room' },
];

// Preset Buffer Stock Units jika dipanggil dari mode teknisi tiket
const BUFFER_STOCK_UNITS = [
  {
    tagNumber: 'ITL-BUF-2025-01',
    name: 'Laptop Lenovo ThinkPad T14 Gen 4 (Buffer Stock #01)',
    serialNumber: 'LNV-BUF-T14-001',
    specs: 'Intel Core i7-1365U • 16GB DDR5 • 512GB SSD • Win 11 Pro',
    condition: 'GRADE_A',
  },
  {
    tagNumber: 'ITL-BUF-2025-02',
    name: 'Laptop Dell Latitude 5430 (Buffer Stock #02)',
    serialNumber: 'DEL-BUF-LAT-002',
    specs: 'Intel Core i5-1245U • 16GB RAM • 512GB SSD • Win 11 Pro',
    condition: 'GRADE_A',
  },
  {
    tagNumber: 'ITL-BUF-2025-03',
    name: 'Monitor Dell 24" P2422H FHD (Buffer Peripheral #03)',
    serialNumber: 'DEL-MON-BUF-003',
    specs: '23.8" IPS 1080p • Height Adjustable • HDMI/DP/VGA',
    condition: 'GRADE_A',
  },
];

export const AssetAssignModal: React.FC<AssetAssignModalProps> = ({
  isOpen,
  onClose,
  asset,
  ticket,
  mode = 'reassign_asset',
  onAssignSuccess,
}) => {
  const isBufferMode = mode === 'buffer_stock';

  const [selectedBufferUnit, setSelectedBufferUnit] = useState(BUFFER_STOCK_UNITS[0]);
  const [selectedEmployeeName, setSelectedEmployeeName] = useState('');
  const [customRoleDept, setCustomRoleDept] = useState('');
  const [customLocation, setCustomLocation] = useState('');
  const [bastNumber, setBastNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDualAuthorized, setIsDualAuthorized] = useState(true);

  // Initialize values when modal opens
  useEffect(() => {
    if (!isOpen) return;

    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const dateCode = new Date().toISOString().slice(2, 7).replace('-', '');
    setBastNumber(`BAST/MUTASI/${dateCode}/${randomSuffix}`);

    if (isBufferMode && ticket) {
      setSelectedEmployeeName(ticket.submitterName);
      setCustomRoleDept(`${ticket.submitterDivision} (NIK: ${ticket.submitterNik})`);
      setCustomLocation(ticket.location || 'Workstation Klien');
      setNotes(`Unit buffer stock dipinjamkan sementara kepada pemohon selama unit utama (${ticket.device} - ${ticket.assetTag}) dalam proses perbaikan.`);
    } else if (asset) {
      setSelectedEmployeeName(asset.assignedTo);
      setCustomRoleDept(asset.userRoleDept);
      setCustomLocation(asset.location);
      setNotes(`Penataan ulang lokasi dan penanggung jawab fisik unit ${asset.name}.`);
    } else {
      const defaultEmp = EMPLOYEE_PRESETS[0];
      setSelectedEmployeeName(defaultEmp.name);
      setCustomRoleDept(defaultEmp.roleDept);
      setCustomLocation(defaultEmp.location);
    }
  }, [isOpen, asset, ticket, isBufferMode]);

  // Handle employee preset selection
  const handleSelectPresetEmployee = (name: string) => {
    setSelectedEmployeeName(name);
    const matched = EMPLOYEE_PRESETS.find((p) => p.name === name);
    if (matched) {
      setCustomRoleDept(matched.roleDept);
      setCustomLocation(matched.location);
    }
  };

  const generateNewBast = () => {
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const dateCode = new Date().toISOString().slice(2, 7).replace('-', '');
    setBastNumber(`BAST/MUTASI/${dateCode}/${randomSuffix}`);
  };

  const handleAddQuickNote = (noteText: string) => {
    setNotes((prev) => (prev ? `${prev}\n• ${noteText}` : `• ${noteText}`));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployeeName.trim() || !customLocation.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const targetTag = isBufferMode ? selectedBufferUnit.tagNumber : asset ? asset.tagNumber : 'ITL-ASSET-MUTASI';
      const targetName = isBufferMode ? selectedBufferUnit.name : asset ? asset.name : 'Perangkat Kantor';

      if (onAssignSuccess) {
        onAssignSuccess({
          mode,
          assetTag: targetTag,
          assetName: targetName,
          assignedTo: selectedEmployeeName.trim(),
          userRoleDept: customRoleDept.trim(),
          location: customLocation.trim(),
          bastNumber,
          notes: notes.trim(),
          ticketId: ticket ? ticket.id : undefined,
        });
      }

      setIsSubmitting(false);
      onClose();
    }, 500);
  };

  if (!isOpen) return null;

  const currentTag = isBufferMode ? selectedBufferUnit.tagNumber : asset ? asset.tagNumber : 'ITL-TAG-PENDING';
  const currentName = isBufferMode ? selectedBufferUnit.name : asset ? asset.name : 'Unit Kantor';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0b1326] border border-[#3f4850]/60 rounded-2xl shadow-2xl overflow-hidden my-6 flex flex-col">
        {/* Glow Header Top Bar */}
        <div className={`h-1.5 w-full ${isBufferMode ? 'bg-gradient-to-r from-[#e0b757] to-[#ffe082]' : 'bg-gradient-to-r from-[#3198dc] to-[#93ccff]'}`} />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-[#131b2e] border-b border-[#3f4850]/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border font-bold ${
              isBufferMode ? 'bg-[#e0b757]/20 text-[#ffe082] border-[#ffe082]/30' : 'bg-[#3198dc]/20 text-[#93ccff] border-[#93ccff]/30'
            }`}>
              <span className="material-symbols-outlined text-2xl">
                {isBufferMode ? 'swap_horiz' : 'assignment_ind'}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-code text-xs font-bold text-[#93ccff]">{currentTag}</span>
                <span className="text-[#3f4850]">•</span>
                <span className={`font-code text-[10px] px-2 py-0.5 rounded font-semibold ${
                  isBufferMode ? 'bg-[#e0b757]/20 text-[#ffe082] border border-[#ffe082]/30' : 'bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30'
                }`}>
                  {isBufferMode ? 'BUFFER STOCK LOAN' : 'MUTASI / PENAUTAN CMDB'}
                </span>
              </div>
              <h3 className="font-headline font-bold text-base text-[#dae2fd] mt-0.5">
                {isBufferMode ? 'Alokasi Unit Pengganti Sementara (Buffer Stock)' : 'Formulir Penautan & Mutasi Pemegang Aset'}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/50 text-[#bfc7d2] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs font-body max-h-[75vh] overflow-y-auto">
          {/* Unit Context Card */}
          <div className="p-3.5 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-code text-[#89929b] uppercase font-bold block">
                  {isBufferMode ? 'Pilih Unit Buffer Siap Pakai:' : 'Identitas Perangkat Terpilih:'}
                </span>
                <h4 className="font-headline font-bold text-sm text-[#dae2fd]">{currentName}</h4>
              </div>

              {!isBufferMode && asset && (
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="font-code text-[11px] text-[#93ccff] bg-[#222a3d] px-2 py-0.5 rounded border border-[#3f4850]/50">
                    SN: {asset.serialNumber}
                  </span>
                  <span className="font-code text-[10px] text-[#68dba9] bg-[#25a475]/20 px-2 py-0.5 rounded border border-[#68dba9]/30 font-bold">
                    {asset.condition}
                  </span>
                </div>
              )}
            </div>

            {/* If Buffer Mode, let user switch between available buffer units */}
            {isBufferMode && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {BUFFER_STOCK_UNITS.map((buf) => (
                  <button
                    key={buf.tagNumber}
                    type="button"
                    onClick={() => setSelectedBufferUnit(buf)}
                    className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                      selectedBufferUnit.tagNumber === buf.tagNumber
                        ? 'bg-[#171f33] border-[#ffe082] text-[#ffe082] shadow-sm'
                        : 'bg-[#060e20] border-[#3f4850]/50 text-[#89929b] hover:text-[#dae2fd]'
                    }`}
                  >
                    <div className="font-code font-bold text-[11px] truncate">{buf.tagNumber}</div>
                    <div className="font-headline text-[11px] truncate text-[#dae2fd]">{buf.name.split(' (')[0]}</div>
                    <div className="text-[9px] text-[#89929b] truncate">{buf.specs}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Form Section: Penanggung Jawab / Pemegang Baru */}
          <div className="space-y-3 p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/40">
            <div className="flex items-center justify-between">
              <label className="font-headline font-semibold text-xs text-[#dae2fd] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base text-[#93ccff]">person</span>
                <span>Pilih Penanggung Jawab Baru (Karyawan / Fasilitas):</span>
                <span className="text-[#ffb4ab] font-bold">*</span>
              </label>
              <span className="font-code text-[10px] text-[#89929b]">Direktori Karyawan Aktif</span>
            </div>

            {/* Quick Employee Selector Dropdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-[11px] text-[#89929b]">Pilih dari Presets:</span>
                <select
                  value={selectedEmployeeName}
                  onChange={(e) => handleSelectPresetEmployee(e.target.value)}
                  className="w-full bg-[#131b2e] border border-[#3f4850]/60 rounded-xl px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#93ccff]"
                >
                  <option value="">-- Pilih Karyawan / Fasilitas --</option>
                  {EMPLOYEE_PRESETS.map((emp) => (
                    <option key={emp.name} value={emp.name}>
                      {emp.name} ({emp.roleDept.split(' (')[0]})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] text-[#89929b]">Atau Tulis Nama Kustom:</span>
                <input
                  type="text"
                  value={selectedEmployeeName}
                  onChange={(e) => setSelectedEmployeeName(e.target.value)}
                  placeholder="Nama karyawan atau ruangan..."
                  className="w-full bg-[#131b2e] border border-[#3f4850]/60 rounded-xl px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#93ccff]"
                  required
                />
              </div>
            </div>

            {/* Departemen & Peran */}
            <div className="space-y-1 pt-1">
              <label className="text-[11px] text-[#89929b]">Divisi / Jabatan / Identitas Pemegang:</label>
              <input
                type="text"
                value={customRoleDept}
                onChange={(e) => setCustomRoleDept(e.target.value)}
                placeholder="Contoh: FinOps & Keuangan (EMP-88204)"
                className="w-full bg-[#131b2e] border border-[#3f4850]/60 rounded-xl px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#93ccff]"
                required
              />
            </div>
          </div>

          {/* Form Section: Lokasi Fisik & Ruangan */}
          <div className="space-y-2 p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/40">
            <div className="flex items-center justify-between">
              <label className="font-headline font-semibold text-xs text-[#dae2fd] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base text-[#68dba9]">place</span>
                <span>Lokasi Fisik Penempatan Unit:</span>
                <span className="text-[#ffb4ab] font-bold">*</span>
              </label>
              <span className="font-code text-[10px] text-[#89929b]">Gedung & Lantai</span>
            </div>

            <input
              type="text"
              value={customLocation}
              onChange={(e) => setCustomLocation(e.target.value)}
              placeholder="Contoh: Gedung Utama, Lt. 2 - Sayap Barat Meja W-14"
              className="w-full bg-[#131b2e] border border-[#3f4850]/60 rounded-xl px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#93ccff]"
              required
            />

            {/* Quick Location Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[10px] font-code text-[#89929b] self-center">Pilihan Cepat:</span>
              {[
                'Lt. 2 Sayap Barat (FinOps)',
                'Lt. 2 HR Corner',
                'Lt. 3 Tech Hub',
                'Lt. 2 Boardroom',
                'Lt. 1 Meja Resepsionis / GA',
                'Lab NOC Triage Meja #01',
              ].map((loc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCustomLocation(loc)}
                  className="px-2 py-0.5 rounded text-[10px] font-code bg-[#171f33] hover:bg-[#222a3d] text-[#bfc7d2] hover:text-[#93ccff] border border-[#3f4850]/50 transition-colors cursor-pointer"
                >
                  + {loc}
                </button>
              ))}
            </div>
          </div>

          {/* Form Section: Nomor BAST & Catatan Mutasi */}
          <div className="space-y-3 p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/40">
            <div className="flex items-center justify-between">
              <label className="font-headline font-semibold text-xs text-[#dae2fd] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base text-[#ffe082]">receipt_long</span>
                <span>Nomor BAST (Berita Acara Serah Terima) Terkait:</span>
              </label>
              <button
                type="button"
                onClick={generateNewBast}
                className="text-[10px] font-code text-[#93ccff] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-xs">autorenew</span>
                <span>Regenerasi Nomor</span>
              </button>
            </div>

            <input
              type="text"
              value={bastNumber}
              onChange={(e) => setBastNumber(e.target.value)}
              placeholder="BAST/MUTASI/2026/042"
              className="w-full bg-[#131b2e] border border-[#3f4850]/60 rounded-xl px-3 py-2 text-xs font-code text-[#ffe082] outline-none focus:border-[#ffe082]"
            />

            {/* Catatan Khusus */}
            <div className="space-y-1 pt-1">
              <label className="text-[11px] text-[#89929b]">Catatan Penyerahan / Instruksi Pemakaian:</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tambahkan catatan kelengkapan (adaptor charger, tas laptop, aksesoris, dll)..."
                className="w-full bg-[#131b2e] border border-[#3f4850]/60 rounded-xl p-2.5 text-xs text-[#dae2fd] outline-none focus:border-[#93ccff] resize-none"
              />
              <div className="flex flex-wrap gap-1 pt-1">
                {[
                  'Diserahkan lengkap adaptor charger original & tas',
                  'Peminjaman sementara hingga perbaikan unit utama selesai',
                  'Mutasi resmi diverifikasi Head of Department',
                ].map((n, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAddQuickNote(n)}
                    className="px-2 py-0.5 rounded text-[10px] font-code bg-[#171f33] hover:bg-[#222a3d] text-[#89929b] hover:text-[#dae2fd] transition-colors cursor-pointer"
                  >
                    + {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Otorisasi Dual Signature GA & IT */}
          <div className="p-3 bg-[#131b2e] border border-[#3f4850]/40 rounded-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="authCheck"
                checked={isDualAuthorized}
                onChange={(e) => setIsDualAuthorized(e.target.checked)}
                className="w-4 h-4 rounded bg-[#060e20] border-[#3f4850] text-[#3198dc] focus:ring-[#3198dc] cursor-pointer"
              />
              <label htmlFor="authCheck" className="font-headline text-xs text-[#dae2fd] cursor-pointer">
                Otorisasi Kepatuhan Bersama (IT Operations & General Affairs)
              </label>
            </div>
            <span className="font-code text-[10px] text-[#68dba9] font-bold">Dual-Signed SOP</span>
          </div>

          {/* Modal Footer */}
          <div className="pt-2 border-t border-[#3f4850]/40 flex items-center justify-between gap-3">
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
              disabled={isSubmitting || !selectedEmployeeName.trim() || !customLocation.trim()}
              className={`px-5 py-2.5 rounded-xl font-headline text-xs font-bold shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                isBufferMode
                  ? 'bg-[#e0b757] hover:bg-[#c99e40] text-[#3e2000]'
                  : 'bg-[#3198dc] hover:bg-[#93ccff] text-[#002c47]'
              }`}
            >
              <span className="material-symbols-outlined text-base">
                {isSubmitting ? 'hourglass_top' : isBufferMode ? 'swap_horiz' : 'assignment_turned_in'}
              </span>
              <span>
                {isSubmitting
                  ? 'Menyimpan...'
                  : isBufferMode
                  ? 'Konfirmasi Pinjamkan Unit Buffer'
                  : 'Simpan Penautan & Perbarui CMDB'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
