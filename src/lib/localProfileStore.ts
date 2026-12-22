import type { WorksheetConfig } from '../types/worksheet';

export interface UserProfile {
  name: string;
  email: string;
  avatarId: string;
  customAvatarDataUrl: string | null;
}

export interface WorksheetHistoryItem {
  id: string;
  title: string;
  config: WorksheetConfig;
  totalPages: number;
  usedAI: boolean;
  createdAt: string; // ISO string
}

export interface PdfDownloadItem {
  id: string;
  filename: string;
  title: string;
  config: WorksheetConfig;
  totalPages: number;
  downloadedAt: string; // ISO string
}

const KEYS = {
  profile: '4ming_worksheet_profile_v1',
  profilesSeen: '4ming_worksheet_profiles_seen_v1',
  history: '4ming_worksheet_history_v1',
  pdfs: '4ming_worksheet_pdfs_v1',
} as const;

const MAX_RECORDS = 30;

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Pengguna 4MING STORE',
  email: 'orangtua@4mingstore.id',
  avatarId: 'avatar-bunda',
  customAvatarDataUrl: null,
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadUserProfile(): UserProfile {
  const stored = safeReadJson<Partial<UserProfile>>(KEYS.profile, {});
  return {
    name: typeof stored.name === 'string' && stored.name.trim() ? stored.name : DEFAULT_PROFILE.name,
    email: typeof stored.email === 'string' ? stored.email : DEFAULT_PROFILE.email,
    avatarId:
      typeof stored.avatarId === 'string' && stored.avatarId
        ? stored.avatarId
        : DEFAULT_PROFILE.avatarId,
    customAvatarDataUrl:
      typeof stored.customAvatarDataUrl === 'string' ? stored.customAvatarDataUrl : null,
  };
}

export interface RecordedUserEntry {
  key: string;
  name: string;
  email: string;
  lastUpdatedAt: string;
}

export function loadRecordedUsers(): RecordedUserEntry[] {
  const currentProfile = loadUserProfile();
  const raw = safeReadJson<RecordedUserEntry[]>(KEYS.profilesSeen, []);
  const list = Array.isArray(raw) ? raw : [];
  if (list.length === 0) {
    const initial: RecordedUserEntry = {
      key: (currentProfile.email || currentProfile.name).toLowerCase(),
      name: currentProfile.name,
      email: currentProfile.email,
      lastUpdatedAt: new Date().toISOString(),
    };
    safeWriteJson(KEYS.profilesSeen, [initial]);
    return [initial];
  }
  return list;
}

export function saveUserProfile(profile: UserProfile): boolean {
  const ok = safeWriteJson(KEYS.profile, profile);
  if (ok) {
    const current = loadRecordedUsers();
    const key = (profile.email || profile.name).trim().toLowerCase();
    const existingIdx = current.findIndex((u) => u.key === key);
    const entry: RecordedUserEntry = {
      key,
      name: profile.name,
      email: profile.email,
      lastUpdatedAt: new Date().toISOString(),
    };
    const next =
      existingIdx >= 0
        ? current.map((u, i) => (i === existingIdx ? entry : u))
        : [entry, ...current].slice(0, MAX_RECORDS);
    safeWriteJson(KEYS.profilesSeen, next);
  }
  return ok;
}

export function loadWorksheetHistory(): WorksheetHistoryItem[] {
  const list = safeReadJson<WorksheetHistoryItem[]>(KEYS.history, []);
  return Array.isArray(list) ? list : [];
}

export function addWorksheetHistory(item: WorksheetHistoryItem): WorksheetHistoryItem[] {
  const current = loadWorksheetHistory();
  const next = [item, ...current].slice(0, MAX_RECORDS);
  safeWriteJson(KEYS.history, next);
  return next;
}

export function removeWorksheetHistory(id: string): WorksheetHistoryItem[] {
  const next = loadWorksheetHistory().filter((item) => item.id !== id);
  safeWriteJson(KEYS.history, next);
  return next;
}

export function clearWorksheetHistory(): WorksheetHistoryItem[] {
  safeWriteJson(KEYS.history, []);
  return [];
}

export function loadPdfDownloads(): PdfDownloadItem[] {
  const list = safeReadJson<PdfDownloadItem[]>(KEYS.pdfs, []);
  return Array.isArray(list) ? list : [];
}

export function addPdfDownload(item: PdfDownloadItem): PdfDownloadItem[] {
  const current = loadPdfDownloads();
  const next = [item, ...current].slice(0, MAX_RECORDS);
  safeWriteJson(KEYS.pdfs, next);
  return next;
}

export function removePdfDownload(id: string): PdfDownloadItem[] {
  const next = loadPdfDownloads().filter((item) => item.id !== id);
  safeWriteJson(KEYS.pdfs, next);
  return next;
}

export function clearPdfDownloads(): PdfDownloadItem[] {
  safeWriteJson(KEYS.pdfs, []);
  return [];
}

export function formatIndonesianDateTime(iso: string): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return iso;
  }
}
