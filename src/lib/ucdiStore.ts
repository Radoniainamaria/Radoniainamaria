export type ThemeMode = 'light' | 'dark' | 'auto';
export type FontSizeMode = 'n' | 'l' | 'xl';

export const THREE_MONTHS_DAYS = 90;
export const THREE_MONTHS_MINUTES = THREE_MONTHS_DAYS * 24 * 60; // 129 600 min
export const MAX_INACTIVITY_MINUTES = 365 * 24 * 60; // 525 600 min (1 an)
export const MIN_INACTIVITY_MINUTES = 1;
export const JS_MAX_TIMEOUT_MS = 2_147_483_647; // ~24,85 jours (limite 32 bits de setTimeout)

export const PREFS_KEY = 'ucdi_adv_v1';
export const SESSION_KEY = 'ucdi_session_v1';

export interface SecuritySettings {
  autoLogoutEnabled: boolean;
  inactivityMinutes: number;
  warningMinutes: number;
  persistAcrossRestarts: boolean;
  requireReauthForChanges: boolean;
}

export interface UcdiPreferences {
  theme: ThemeMode;
  fs: FontSizeMode;
  security: SecuritySettings;
}

export interface MemberProfile {
  fullName: string;
  email: string;
  role: string;
  memberCode: string;
  primaryTrack: string;
}

export interface ActiveDevice {
  id: string;
  name: string;
  browser: string;
  location: string;
  lastSeenLabel: string;
  current: boolean;
}

export interface TimeoutPreset {
  label: string;
  minutes: number;
  note: string;
}

export const TIMEOUT_PRESETS: TimeoutPreset[] = [
  { label: '30 min', minutes: 30, note: 'Session courte' },
  { label: '2 h', minutes: 120, note: '120 min' },
  { label: '24 h', minutes: 1440, note: '1 jour' },
  { label: '7 j', minutes: 10080, note: '1 semaine' },
  { label: '30 j', minutes: 43200, note: '1 mois' },
  { label: '3 mois', minutes: THREE_MONTHS_MINUTES, note: '90 jours' },
];

export const DEFAULT_PREFS: UcdiPreferences = {
  theme: 'light',
  fs: 'n',
  security: {
    autoLogoutEnabled: true,
    inactivityMinutes: THREE_MONTHS_MINUTES,
    warningMinutes: 60,
    persistAcrossRestarts: true,
    requireReauthForChanges: true,
  },
};

export const DEFAULT_MEMBER: MemberProfile = {
  fullName: 'Jean-Claude Lala',
  email: 'lalajeanclaude08@gmail.com',
  role: 'Membre U.C.D.I',
  memberCode: 'UCDI-2026-0418',
  primaryTrack: 'Coréen & TOPIK I',
};

export const DEFAULT_DEVICES: ActiveDevice[] = [
  {
    id: 'dev-current',
    name: 'Poste actuel',
    browser: 'Navigateur web',
    location: 'Session locale',
    lastSeenLabel: 'Actif maintenant',
    current: true,
  },
  {
    id: 'dev-mobile',
    name: 'Téléphone mobile',
    browser: 'Safari iOS',
    location: 'Application web',
    lastSeenLabel: 'Il y a 2 jours',
    current: false,
  },
];

export function loadPreferences(): UcdiPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UcdiPreferences>;
    const rawMin = Number(parsed.security?.inactivityMinutes);
    const validMin =
      Number.isFinite(rawMin) && rawMin >= MIN_INACTIVITY_MINUTES
        ? Math.min(Math.round(rawMin), MAX_INACTIVITY_MINUTES)
        : THREE_MONTHS_MINUTES;

    return {
      theme: parsed.theme === 'dark' || parsed.theme === 'auto' ? parsed.theme : 'light',
      fs: parsed.fs === 'l' || parsed.fs === 'xl' ? parsed.fs : 'n',
      security: {
        autoLogoutEnabled:
          typeof parsed.security?.autoLogoutEnabled === 'boolean'
            ? parsed.security.autoLogoutEnabled
            : DEFAULT_PREFS.security.autoLogoutEnabled,
        inactivityMinutes: validMin,
        warningMinutes:
          typeof parsed.security?.warningMinutes === 'number' &&
          Number.isFinite(parsed.security.warningMinutes)
            ? Math.max(1, Math.min(Math.round(parsed.security.warningMinutes), validMin))
            : DEFAULT_PREFS.security.warningMinutes,
        persistAcrossRestarts:
          typeof parsed.security?.persistAcrossRestarts === 'boolean'
            ? parsed.security.persistAcrossRestarts
            : DEFAULT_PREFS.security.persistAcrossRestarts,
        requireReauthForChanges:
          typeof parsed.security?.requireReauthForChanges === 'boolean'
            ? parsed.security.requireReauthForChanges
            : DEFAULT_PREFS.security.requireReauthForChanges,
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: UcdiPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyThemeAndFontSize(theme: ThemeMode, fs: FontSizeMode): void {
  const root = document.documentElement;
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'auto' && prefersDark);

  root.classList.toggle('dark', isDark);

  if (fs === 'l' || fs === 'xl') {
    root.setAttribute('data-fs', fs);
  } else {
    root.removeAttribute('data-fs');
  }
}

export function loadLastActivity(): number {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return Date.now();
    const parsed = JSON.parse(raw) as { lastActivityAt?: number };
    if (typeof parsed.lastActivityAt === 'number' && Number.isFinite(parsed.lastActivityAt)) {
      return parsed.lastActivityAt;
    }
    return Date.now();
  } catch {
    return Date.now();
  }
}

export function saveLastActivity(timestampMs: number): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ lastActivityAt: timestampMs }));
  } catch {
    // Ignore storage errors
  }
}

export function loadMemberProfile(): MemberProfile {
  try {
    const raw = localStorage.getItem('ucdi_member_v1');
    if (!raw) return DEFAULT_MEMBER;
    const parsed = JSON.parse(raw) as Partial<MemberProfile>;
    return {
      fullName: parsed.fullName?.trim() || DEFAULT_MEMBER.fullName,
      email: parsed.email?.trim() || DEFAULT_MEMBER.email,
      role: parsed.role?.trim() || DEFAULT_MEMBER.role,
      memberCode: parsed.memberCode?.trim() || DEFAULT_MEMBER.memberCode,
      primaryTrack: parsed.primaryTrack?.trim() || DEFAULT_MEMBER.primaryTrack,
    };
  } catch {
    return DEFAULT_MEMBER;
  }
}

export function saveMemberProfile(profile: MemberProfile): void {
  try {
    localStorage.setItem('ucdi_member_v1', JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

export function formatNumberFr(value: number): string {
  return new Intl.NumberFormat('fr-FR').format(value);
}

export function formatMinutesHuman(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return '0 minute';
  const total = Math.round(minutes);
  if (total === THREE_MONTHS_MINUTES) return '3 mois (90 jours)';
  if (total % (30 * 24 * 60) === 0) {
    const months = total / (30 * 24 * 60);
    return `${months} mois (${formatNumberFr(months * 30)} jours)`;
  }
  const days = Math.floor(total / 1440);
  const hours = Math.floor((total % 1440) / 60);
  const mins = total % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${formatNumberFr(days)} ${days > 1 ? 'jours' : 'jour'}`);
  if (hours > 0) parts.push(`${hours} h`);
  if (mins > 0) parts.push(`${mins} min`);
  return parts.join(' ');
}

export function formatRemainingMs(ms: number): string {
  if (ms <= 0) return 'Expirée';
  const totalMinutes = Math.floor(ms / 60_000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const mins = totalMinutes % 60;
  const secs = Math.floor((ms % 60_000) / 1000);

  if (days > 0) {
    return `${formatNumberFr(days)} j ${String(hours).padStart(2, '0')} h ${String(mins).padStart(2, '0')} min`;
  }
  if (hours > 0) {
    return `${hours} h ${String(mins).padStart(2, '0')} min ${String(secs).padStart(2, '0')} s`;
  }
  return `${mins} min ${String(secs).padStart(2, '0')} s`;
}

export function formatDateTimeFr(timestampMs: number): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestampMs));
}

export interface LanguageTrack {
  id: string;
  name: string;
  level: string;
  lessons: number;
  completed: number;
  speechLang: string;
  samplePhrase: string;
  phonetic: string;
  translation: string;
}

export const LANGUAGE_TRACKS: LanguageTrack[] = [
  {
    id: 'ko',
    name: 'Coréen',
    level: 'Débutant à intermédiaire',
    lessons: 24,
    completed: 14,
    speechLang: 'ko-KR',
    samplePhrase: '안녕하세요, 만나서 반갑습니다.',
    phonetic: 'Annyeonghaseyo, mannaseo bangapseumnida.',
    translation: 'Bonjour, ravi de vous rencontrer.',
  },
  {
    id: 'zh',
    name: 'Chinois',
    level: 'Bases & oral',
    lessons: 20,
    completed: 11,
    speechLang: 'zh-CN',
    samplePhrase: '你好，欢迎来到U.C.D.I。',
    phonetic: 'Nǐ hǎo, huānyíng lái dào U.C.D.I.',
    translation: 'Bonjour, bienvenue à U.C.D.I.',
  },
  {
    id: 'en',
    name: 'Anglais',
    level: 'Communication courante',
    lessons: 18,
    completed: 15,
    speechLang: 'en-US',
    samplePhrase: 'Good morning, let us practice speaking together.',
    phonetic: 'Pratique orale et compréhension',
    translation: 'Bonjour, pratiquons l’oral ensemble.',
  },
  {
    id: 'hsk',
    name: 'HSK 1–5',
    level: 'Préparation aux examens',
    lessons: 30,
    completed: 8,
    speechLang: 'zh-CN',
    samplePhrase: '我每天都练习中文。',
    phonetic: 'Wǒ měitiān dōu liànxí zhōngwén.',
    translation: 'Je pratique le chinois chaque jour.',
  },
  {
    id: 'ja',
    name: 'Japonais',
    level: 'Kana & conversation',
    lessons: 22,
    completed: 6,
    speechLang: 'ja-JP',
    samplePhrase: 'おはようございます。よろしくお願いします。',
    phonetic: 'Ohayō gozaimasu. Yoroshiku onegaishimasu.',
    translation: 'Bonjour, enchanté de travailler avec vous.',
  },
  {
    id: 'topik',
    name: 'TOPIK I',
    level: 'Niveaux 1 et 2',
    lessons: 16,
    completed: 9,
    speechLang: 'ko-KR',
    samplePhrase: '한국어 시험을 열심히 준비하고 있어요.',
    phonetic: 'Hangugeo siheomeul yeolsimhi junbihago isseoyo.',
    translation: 'Je prépare sérieusement l’examen de coréen.',
  },
];
