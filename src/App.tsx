import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Lock,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  User,
  X,
} from 'lucide-react';
import {
  type ActiveDevice,
  type FontSizeMode,
  type MemberProfile,
  type SecuritySettings,
  type ThemeMode,
  type UcdiPreferences,
  DEFAULT_DEVICES,
  applyThemeAndFontSize,
  formatMinutesHuman,
  formatNumberFr,
  loadLastActivity,
  loadMemberProfile,
  loadPreferences,
  saveLastActivity,
  saveMemberProfile,
  savePreferences,
} from './lib/ucdiStore';
import { SecuritySettingsPanel } from './components/SecuritySettingsPanel';
import { MemberOverview } from './components/MemberOverview';
import { AppearancePanel, ProfilePanel } from './components/AppearanceAndProfilePanels';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

type NavView = 'overview' | 'security' | 'appearance' | 'profile';

export default function App() {
  const [prefs, setPrefs] = useState<UcdiPreferences>(() => loadPreferences());
  const [member, setMember] = useState<MemberProfile>(() => loadMemberProfile());
  const [devices, setDevices] = useState<ActiveDevice[]>(DEFAULT_DEVICES);
  const [activeView, setActiveView] = useState<NavView>('security');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [lastActivityAt, setLastActivityAt] = useState<number>(() => {
    const stored = loadLastActivity();
    const initialPrefs = loadPreferences();
    if (
      initialPrefs.security.autoLogoutEnabled &&
      Date.now() - stored >= initialPrefs.security.inactivityMinutes * 60_000
    ) {
      return stored;
    }
    const now = Date.now();
    saveLastActivity(now);
    return now;
  });

  const [isSignedOut, setIsSignedOut] = useState<boolean>(() => {
    const initialPrefs = loadPreferences();
    const stored = loadLastActivity();
    return (
      initialPrefs.security.autoLogoutEnabled &&
      Date.now() - stored >= initialPrefs.security.inactivityMinutes * 60_000
    );
  });

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const lastWriteRef = useRef<number>(Date.now());

  // Apply theme and font-size to <html> and listen for OS scheme changes in 'auto' mode
  useEffect(() => {
    applyThemeAndFontSize(prefs.theme, prefs.fs);
    if (prefs.theme !== 'auto' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyThemeAndFontSize('auto', prefs.fs);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [prefs.theme, prefs.fs]);

  // Persist preferences to ucdi_adv_v1
  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

  // Refresh activity timestamp safely
  const refreshActivity = useCallback(() => {
    const now = Date.now();
    setLastActivityAt(now);
    lastWriteRef.current = now;
    saveLastActivity(now);
  }, []);

  // Track user interactions to reset the inactivity timer (timestamp-based, safe for 3 months+)
  useEffect(() => {
    if (isSignedOut) return;
    const handleActivity = () => {
      const now = Date.now();
      // Throttle localStorage writes to once every 15 seconds during active use
      if (now - lastWriteRef.current < 15_000) return;
      setLastActivityAt(now);
      lastWriteRef.current = now;
      saveLastActivity(now);
    };

    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, handleActivity, { passive: true }));
    return () => {
      events.forEach((evt) => window.removeEventListener(evt, handleActivity));
    };
  }, [isSignedOut]);

  // Periodically check expiration by comparing Date.now() instead of a single 32-bit setTimeout
  useEffect(() => {
    if (isSignedOut) return;
    const intervalId = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      if (
        prefs.security.autoLogoutEnabled &&
        now - lastActivityAt >= prefs.security.inactivityMinutes * 60_000
      ) {
        setIsSignedOut(true);
      }
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [isSignedOut, lastActivityAt, prefs.security.autoLogoutEnabled, prefs.security.inactivityMinutes]);

  const handleSaveSecurity = (nextSecurity: SecuritySettings) => {
    setPrefs((prev) => ({ ...prev, security: nextSecurity }));
    refreshActivity();
  };

  const handleChangeTheme = (theme: ThemeMode) => {
    setPrefs((prev) => ({ ...prev, theme }));
  };

  const handleToggleDarkQuick = () => {
    const isCurrentlyDark = document.documentElement.classList.contains('dark');
    handleChangeTheme(isCurrentlyDark ? 'light' : 'dark');
  };

  const handleChangeFontSize = (fs: FontSizeMode) => {
    setPrefs((prev) => ({ ...prev, fs }));
  };

  const handleSaveProfile = (nextProfile: MemberProfile) => {
    setMember(nextProfile);
    saveMemberProfile(nextProfile);
  };

  const handleRevokeDevice = (deviceId: string) => {
    setDevices((prev) => prev.filter((d) => d.id !== deviceId));
  };

  const handleSignBackIn = () => {
    refreshActivity();
    setNowMs(Date.now());
    setIsSignedOut(false);
    setActiveView('security');
  };

  const navItems: { id: NavView; label: string; group: string; icon: typeof ShieldCheck }[] = [
    { id: 'overview', label: 'Tableau de bord', group: 'Espace', icon: BookOpen },
    { id: 'security', label: 'Sécurité des comptes', group: 'Paramètres', icon: ShieldCheck },
    { id: 'appearance', label: 'Affichage', group: 'Paramètres', icon: SlidersHorizontal },
    { id: 'profile', label: 'Profil membre', group: 'Paramètres', icon: User },
  ];

  const pageMeta: Record<NavView, { breadcrumb: string; title: string; subtitle: string }> = {
    overview: {
      breadcrumb: 'U.C.D.I / Tableau de bord',
      title: 'Tableau de bord',
      subtitle: 'Suivez vos parcours de coréen, chinois, anglais, HSK 1–5, japonais et TOPIK I.',
    },
    security: {
      breadcrumb: 'Paramètres / Sécurité des comptes',
      title: 'Sécurité des comptes',
      subtitle: 'Configurez la déconnexion automatique et les accès de votre compte membre U.C.D.I.',
    },
    appearance: {
      breadcrumb: 'Paramètres / Affichage',
      title: 'Affichage et accessibilité',
      subtitle: 'Personnalisez le thème clair ou sombre et la taille de lecture.',
    },
    profile: {
      breadcrumb: 'Paramètres / Profil membre',
      title: 'Profil membre',
      subtitle: 'Mettez à jour vos coordonnées et votre parcours linguistique principal.',
    },
  };

  const handleSelectNav = (view: NavView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  if (isSignedOut) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white px-7 py-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/ucdi-logo_0025bb2f.png"
              alt="Logo U.C.D.I"
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
            />
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#081b4b]/10 text-[#081b4b] dark:bg-sky-500/15 dark:text-sky-400">
              <Lock className="h-4 w-4" />
            </div>
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Session verrouillée
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Votre session membre U.C.D.I est déconnectée. Le délai d’inactivité configuré est de{' '}
            <strong className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatNumberFr(prefs.security.inactivityMinutes)} minutes
            </strong>{' '}
            ({formatMinutesHuman(prefs.security.inactivityMinutes)}).
          </p>
          <button
            type="button"
            onClick={handleSignBackIn}
            className="mt-6 w-full whitespace-nowrap rounded-lg bg-[#081b4b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0d2769] dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
          >
            Se reconnecter à l’espace membres
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-16 items-center border-b border-slate-200 px-5 dark:border-slate-800">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSelectNav('overview');
            }}
            className="flex items-center gap-3 whitespace-nowrap shrink-0"
          >
            <img
              src="/assets/aistudio/ucdi-logo_0025bb2f.png"
              alt="Logo U.C.D.I"
              referrerPolicy="no-referrer"
              className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
            />
            <span className="font-display text-lg font-extrabold tracking-tight text-[#081b4b] dark:text-slate-50">
              U.C.D.I
            </span>
          </a>
        </div>

        <nav className="flex-1 space-y-6 px-4 py-6" aria-label="Navigation principale">
          <div>
            <p className="mb-2 px-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              Espace membres
            </p>
            {navItems
              .filter((item) => item.group === 'Espace')
              .map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`flex w-full items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#081b4b] text-white dark:bg-sky-500/15 dark:text-sky-300'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 px-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Settings className="h-3.5 w-3.5" />
              <span>Paramètres</span>
            </p>
            <div className="space-y-1">
              {navItems
                .filter((item) => item.group === 'Paramètres')
                .map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className={`flex w-full items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[#081b4b] text-white dark:bg-sky-500/15 dark:text-sky-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        </nav>

        <div className="border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {member.fullName}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{member.email}</p>
        </div>
      </aside>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex w-72 max-w-[85vw] flex-col bg-white dark:bg-slate-900">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/ucdi-logo_0025bb2f.png"
                  alt="Logo U.C.D.I"
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                />
                <span className="font-display text-lg font-extrabold tracking-tight text-[#081b4b] dark:text-slate-50">
                  U.C.D.I
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fermer le menu"
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`flex w-full items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? 'bg-[#081b4b] text-white dark:bg-sky-500/15 dark:text-sky-300'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-8 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu"
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="truncate text-sm font-medium text-slate-600 dark:text-slate-300">
              {pageMeta[activeView].breadcrumb}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <PWAInstallButton />
            <button
              type="button"
              onClick={handleToggleDarkQuick}
              aria-label="Changer de thème"
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Sun className="h-3.5 w-3.5 dark:hidden" />
              <Moon className="hidden h-3.5 w-3.5 dark:block" />
              <span className="hidden sm:inline dark:hidden">Mode sombre</span>
              <span className="hidden sm:dark:inline">Mode clair</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8">
          <div className="mb-8 space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
              {pageMeta[activeView].title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {pageMeta[activeView].subtitle}
            </p>
          </div>

          {activeView === 'security' && (
            <SecuritySettingsPanel
              security={prefs.security}
              lastActivityAt={lastActivityAt}
              nowMs={nowMs}
              devices={devices}
              onSaveSecurity={handleSaveSecurity}
              onRefreshActivity={refreshActivity}
              onTriggerLogout={() => setIsSignedOut(true)}
              onRevokeDevice={handleRevokeDevice}
            />
          )}

          {activeView === 'overview' && (
            <MemberOverview
              inactivityMinutes={prefs.security.inactivityMinutes}
              autoLogoutEnabled={prefs.security.autoLogoutEnabled}
              onOpenSecurity={() => handleSelectNav('security')}
            />
          )}

          {activeView === 'appearance' && (
            <AppearancePanel
              theme={prefs.theme}
              fs={prefs.fs}
              onChangeTheme={handleChangeTheme}
              onChangeFontSize={handleChangeFontSize}
            />
          )}

          {activeView === 'profile' && (
            <ProfilePanel profile={member} onSaveProfile={handleSaveProfile} />
          )}
        </main>
      </div>
      <OfflineIndicator />
    </div>
  );
}
