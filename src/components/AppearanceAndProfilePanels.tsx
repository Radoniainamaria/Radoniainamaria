import { useState } from 'react';
import { Check, Moon, Sun, Monitor } from 'lucide-react';
import {
  type FontSizeMode,
  type MemberProfile,
  type ThemeMode,
  LANGUAGE_TRACKS,
} from '../lib/ucdiStore';

interface AppearancePanelProps {
  theme: ThemeMode;
  fs: FontSizeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeFontSize: (fs: FontSizeMode) => void;
}

export function AppearancePanel({
  theme,
  fs,
  onChangeTheme,
  onChangeFontSize,
}: AppearancePanelProps) {
  const themeOptions: { value: ThemeMode; label: string; desc: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Clair', desc: 'Surface blanche haute lisibilité.', icon: Sun },
    { value: 'dark', label: 'Sombre', desc: 'Confort visuel en faible luminosité.', icon: Moon },
    { value: 'auto', label: 'Système', desc: 'Suit la préférence de votre appareil.', icon: Monitor },
  ];

  const sizeOptions: { value: FontSizeMode; label: string; sample: string }[] = [
    { value: 'n', label: 'Normal', sample: '16 px' },
    { value: 'l', label: 'Grand', sample: '17,5 px' },
    { value: 'xl', label: 'Très grand', sample: '19 px' },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white px-6 py-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Thème de l’interface
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Préférence enregistrée dans <span className="font-mono">ucdi_adv_v1</span> et appliquée dès le chargement.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeTheme(opt.value)}
                className={`flex flex-col items-start gap-2 rounded-lg border px-4 py-3.5 text-left transition-colors ${
                  active
                    ? 'border-[#081b4b] bg-[#081b4b]/5 dark:border-sky-400 dark:bg-sky-500/10'
                    : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-[#081b4b] dark:text-sky-400' : 'text-slate-500 dark:text-slate-400'
                  }`}
                />
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {opt.label}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{opt.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white px-6 py-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Taille du texte
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Ajuste la taille d’affichage pour la lecture des caractères coréens, chinois et japonais.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {sizeOptions.map((opt) => {
            const active = fs === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeFontSize(opt.value)}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-4 py-2 text-sm font-medium transition-colors tabular-nums ${
                  active
                    ? 'border-[#081b4b] bg-[#081b4b] text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label} · {opt.sample}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

interface ProfilePanelProps {
  profile: MemberProfile;
  onSaveProfile: (next: MemberProfile) => void;
}

export function ProfilePanel({ profile, onSaveProfile }: ProfilePanelProps) {
  const [draft, setDraft] = useState<MemberProfile>(profile);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    setSaved(true);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Profil membre U.C.D.I
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Code membre : <span className="font-mono tabular-nums">{profile.memberCode}</span> · {profile.role}
        </p>
      </div>

      <div className="grid gap-5 px-6 py-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="member-name"
            className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Nom complet
          </label>
          <input
            id="member-name"
            type="text"
            value={draft.fullName}
            onChange={(e) => {
              setDraft((prev) => ({ ...prev, fullName: e.target.value }));
              setSaved(false);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#081b4b] focus:outline-none focus:ring-2 focus:ring-[#081b4b]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="member-email"
            className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Adresse e-mail
          </label>
          <input
            id="member-email"
            type="email"
            value={draft.email}
            onChange={(e) => {
              setDraft((prev) => ({ ...prev, email: e.target.value }));
              setSaved(false);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#081b4b] focus:outline-none focus:ring-2 focus:ring-[#081b4b]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="member-track"
            className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Parcours principal
          </label>
          <select
            id="member-track"
            value={draft.primaryTrack}
            onChange={(e) => {
              setDraft((prev) => ({ ...prev, primaryTrack: e.target.value }));
              setSaved(false);
            }}
            className="w-full max-w-md rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#081b4b] focus:outline-none focus:ring-2 focus:ring-[#081b4b]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="Coréen & TOPIK I">Coréen & TOPIK I</option>
            {LANGUAGE_TRACKS.map((t) => (
              <option key={t.id} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        {saved && (
          <p className="sm:col-span-2 flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <Check className="h-4 w-4" />
            <span>Profil enregistré localement.</span>
          </p>
        )}
      </div>

      <div className="flex justify-end border-t border-slate-200 bg-slate-50/70 px-6 py-4 rounded-b-xl dark:border-slate-800 dark:bg-slate-900/60">
        <button
          type="submit"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#081b4b] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0d2769] dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
        >
          <Check className="h-4 w-4" />
          <span>Enregistrer le profil</span>
        </button>
      </div>
    </form>
  );
}
