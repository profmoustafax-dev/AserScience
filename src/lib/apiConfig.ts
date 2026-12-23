/**
 * Dual-Target API & Asset Resolver
 * - On GitHub Pages: VITE_API_BASE_URL points to the shared Vercel fra1 server.
 * - On AI Studio / Local Express: VITE_API_BASE_URL is empty, so requests hit same-origin /api/*.
 * - Assets always resolve against import.meta.env.BASE_URL (never bare root-relative /subjects/...).
 */

const rawBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!rawBase) {
    return normalized;
  }
  return `${rawBase}${normalized}`;
}

export function assetUrl(relPath: string): string {
  const cleanRel = relPath.replace(/^\/+/, '');
  const base = (import.meta.env.BASE_URL ?? './').replace(/\/+$/, '');
  if (!base || base === '.') {
    return `./${cleanRel}`;
  }
  return `${base}/${cleanRel}`;
}

export const SUBJECT_CONFIG = {
  subjectId: 'science-prep3',
  studentAlias: 'Aser',
  examLanguage: 'en',
  totalRawMarks: 40,
  certificateMarks: 20,
  examDurationMinutes: 120,
  examDateISO: '2027-01-21T09:00:00+02:00',
  examDateLabel: 'Thu, 21 Jan 2027',
  appTitle: 'Project Aser: Prep 3 Science',
} as const;
