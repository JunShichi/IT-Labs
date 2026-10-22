import { Ticket } from '../types/itsm';

export interface DuplicateDetectionResult {
  isDuplicate: boolean;
  confidence: number; // Percentage 0 - 100
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  matchedTicket: Ticket;
  similarityScore: number;
  reason: string;
  timeDetail: string;
  reporterDetail: string;
  isExactTitle: boolean;
}

// Stop words dalam bahasa Indonesia & simbol umum
const STOP_WORDS = new Set([
  'dan', 'di', 'ke', 'dari', 'yang', 'pada', 'untuk', 'dengan', 'ini', 'itu',
  'atau', 'yg', 'dgn', 'karena', 'oleh', 'saat', 'ketika', 'adalah', 'bisa',
  'tidak', 'rusak', 'laptop', 'komputer', 'unit', 'kendala', 'masalah', 'error'
]);

/**
 * Membersihkan string dan memecahnya menjadi token kata yang relevan
 */
export function tokenizeText(text: string): string[] {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 2);
}

/**
 * Menghitung tingkat kemiripan (similarity score) antara dua judul tiket (0.0 - 1.0)
 * Menggabungkan Exact Match, Token Jaccard Similarity, dan Substring Inclusion.
 */
export function calculateTitleSimilarity(titleA: string, titleB: string): { score: number; isExact: boolean } {
  const normA = (titleA || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const normB = (titleB || '').trim().toLowerCase().replace(/\s+/g, ' ');

  if (!normA || !normB) return { score: 0, isExact: false };
  if (normA === normB) return { score: 1.0, isExact: true };

  // Substring inclusion
  if (normA.includes(normB) || normB.includes(normA)) {
    const minLen = Math.min(normA.length, normB.length);
    const maxLen = Math.max(normA.length, normB.length);
    const ratio = minLen / maxLen;
    if (ratio > 0.6) {
      return { score: Math.max(0.85, ratio), isExact: false };
    }
  }

  const tokensA = tokenizeText(normA);
  const tokensB = tokenizeText(normB);

  if (tokensA.length === 0 || tokensB.length === 0) return { score: 0, isExact: false };

  // Jaccard similarity pada kata kunci bermakna
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);

  const intersection = new Set([...setA].filter((x) => setB.has(x)));
  const union = new Set([...setA, ...setB]);

  const jaccard = union.size > 0 ? intersection.size / union.size : 0;

  // Cek kata kunci spesifik di luar stop words
  const keyTokensA = tokensA.filter((w) => !STOP_WORDS.has(w));
  const keyTokensB = tokensB.filter((w) => !STOP_WORDS.has(w));
  const keySetA = new Set(keyTokensA);
  const keySetB = new Set(keyTokensB);

  const keyIntersection = new Set([...keySetA].filter((x) => keySetB.has(x)));
  const keyUnion = new Set([...keySetA, ...keySetB]);
  const keyJaccard = keyUnion.size > 0 ? keyIntersection.size / keyUnion.size : jaccard;

  const combinedScore = Math.max(jaccard, keyJaccard * 0.9 + jaccard * 0.1);

  return {
    score: Math.min(1.0, combinedScore),
    isExact: false,
  };
}

/**
 * Mengecek apakah dua tiket diajukan oleh pelapor yang sama
 */
export function isSameReporter(
  nikA?: string,
  nameA?: string,
  nikB?: string,
  nameB?: string
): boolean {
  if (nikA && nikB && nikA.trim().toUpperCase() === nikB.trim().toUpperCase()) {
    return true;
  }
  if (nameA && nameB) {
    const cleanA = nameA.toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanB = nameB.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (cleanA === cleanB) return true;
    if (cleanA.length > 5 && cleanB.length > 5 && (cleanA.includes(cleanB) || cleanB.includes(cleanA))) {
      return true;
    }
  }
  return false;
}

/**
 * Mengecek apakah waktu pengajuan berdekatan (misal sama-sama hari ini atau dalam antrean aktif)
 */
export function evaluateTimeProximity(
  createdAtA?: string,
  createdAtB?: string,
  statusB?: string
): { isProximate: boolean; detail: string } {
  const normA = (createdAtA || '').toLowerCase();
  const normB = (createdAtB || '').toLowerCase();

  const isTodayA = normA.includes('hari ini') || normA.includes('baru saja') || normA.includes('today');
  const isTodayB = normB.includes('hari ini') || normB.includes('baru saja') || normB.includes('today');

  if (isTodayA && isTodayB) {
    return {
      isProximate: true,
      detail: 'Keduanya diajukan pada hari yang sama dalam waktu berdekatan',
    };
  }

  // Jika tiket pembanding masih berstatus ON_DESK atau IN_PROGRESS
  if (statusB === 'ON_DESK' || statusB === 'IN_PROGRESS') {
    return {
      isProximate: true,
      detail: `Tiket sebelumnya masih aktif dalam antrean (${statusB === 'ON_DESK' ? 'On-Desk Triage' : 'Pengerjaan Teknisi'})`,
    };
  }

  if (isTodayA || isTodayB) {
    return {
      isProximate: true,
      detail: 'Diajukan dalam rentang waktu berdekatan dengan kasus aktif',
    };
  }

  return {
    isProximate: false,
    detail: 'Waktu pengajuan berbeda hari',
  };
}

/**
 * Pendeteksi Utama Tiket Duplikat
 * Memeriksa target tiket terhadap daftar seluruh tiket yang ada
 */
export function detectDuplicateTicket(
  target: {
    id?: string;
    referenceCode?: string;
    title: string;
    submitterNik?: string;
    submitterName?: string;
    createdAt?: string;
    device?: string;
  },
  existingTickets: Ticket[]
): DuplicateDetectionResult | null {
  if (!target.title || !existingTickets || existingTickets.length === 0) {
    return null;
  }

  let highestResult: DuplicateDetectionResult | null = null;

  for (const t of existingTickets) {
    // Lewati tiket itu sendiri
    if (target.id && t.id === target.id) continue;
    if (target.referenceCode && t.referenceCode === target.referenceCode) continue;

    // Periksa apakah pelapor sama
    const sameReporter = isSameReporter(
      target.submitterNik,
      target.submitterName,
      t.submitterNik,
      t.submitterName
    );

    if (!sameReporter) continue;

    // Periksa kemiripan judul
    const { score, isExact } = calculateTitleSimilarity(target.title, t.title);

    // Threshold kemiripan: jika judul sama persis (1.0), atau kemiripan token kata >= 0.5
    // Jika perangkat sama, ambang batas bisa lebih sensitif
    const sameDevice =
      target.device && t.device
        ? target.device.toLowerCase().trim() === t.device.toLowerCase().trim()
        : false;

    const threshold = sameDevice ? 0.45 : 0.55;

    if (isExact || score >= threshold) {
      const timeProx = evaluateTimeProximity(target.createdAt, t.createdAt, t.status);

      if (timeProx.isProximate) {
        const confidence = isExact
          ? 99
          : Math.min(98, Math.round(score * 100 + (sameDevice ? 5 : 0)));

        const severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' =
          confidence >= 90 ? 'CRITICAL' : confidence >= 70 ? 'HIGH' : 'MEDIUM';

        const reason = isExact
          ? `Judul kendala sama persis (100% identik) dengan tiket #${t.referenceCode} yang diajukan oleh ${t.submitterName}`
          : `Judul kendala memiliki kemiripan ${confidence}% dengan tiket #${t.referenceCode} ("${t.title}") yang diajukan oleh ${t.submitterName}`;

        const result: DuplicateDetectionResult = {
          isDuplicate: true,
          confidence,
          severity,
          matchedTicket: t,
          similarityScore: score,
          reason,
          timeDetail: timeProx.detail,
          reporterDetail: `${t.submitterName} (NIK: ${t.submitterNik || '-'})`,
          isExactTitle: isExact,
        };

        // Ambil match dengan confidence tertinggi
        if (!highestResult || result.confidence > highestResult.confidence) {
          highestResult = result;
        }
      }
    }
  }

  return highestResult;
}
