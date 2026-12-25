import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  KeyRound,
  LogOut,
  Monitor,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  type ActiveDevice,
  type SecuritySettings,
  JS_MAX_TIMEOUT_MS,
  MAX_INACTIVITY_MINUTES,
  MIN_INACTIVITY_MINUTES,
  THREE_MONTHS_MINUTES,
  TIMEOUT_PRESETS,
  formatDateTimeFr,
  formatMinutesHuman,
  formatNumberFr,
  formatRemainingMs,
} from '../lib/ucdiStore';

interface SecuritySettingsPanelProps {
  security: SecuritySettings;
  lastActivityAt: number;
  nowMs: number;
  devices: ActiveDevice[];
  onSaveSecurity: (next: SecuritySettings) => void;
  onRefreshActivity: () => void;
  onTriggerLogout: () => void;
  onRevokeDevice: (deviceId: string) => void;
}

export function SecuritySettingsPanel({
  security,
  lastActivityAt,
  nowMs,
  devices,
  onSaveSecurity,
  onRefreshActivity,
  onTriggerLogout,
  onRevokeDevice,
}: SecuritySettingsPanelProps) {
  const [draft, setDraft] = useState<SecuritySettings>(security);
  const [minutesInput, setMinutesInput] = useState<string>(String(security.inactivityMinutes));
  const [warningInput, setWarningInput] = useState<string>(String(security.warningMinutes));
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Password form state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMessage, setPwdMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setDraft(security);
    setMinutesInput(String(security.inactivityMinutes));
    setWarningInput(String(security.warningMinutes));
  }, [security]);

  const parsedMinutes = Number(minutesInput);
  const isMinutesValid =
    Number.isFinite(parsedMinutes) &&
    parsedMinutes >= MIN_INACTIVITY_MINUTES &&
    parsedMinutes <= MAX_INACTIVITY_MINUTES;

  const isDirty =
    draft.autoLogoutEnabled !== security.autoLogoutEnabled ||
    Math.round(parsedMinutes) !== security.inactivityMinutes ||
    Math.round(Number(warningInput)) !== security.warningMinutes ||
    draft.persistAcrossRestarts !== security.persistAcrossRestarts ||
    draft.requireReauthForChanges !== security.requireReauthForChanges;

  const effectiveTimeoutMs = security.inactivityMinutes * 60_000;
  const expiresAt = lastActivityAt + effectiveTimeoutMs;
  const remainingMs = Math.max(0, expiresAt - nowMs);
  const draftUsesTimestampMode = isMinutesValid && parsedMinutes * 60_000 > JS_MAX_TIMEOUT_MS;

  const handleSelectPreset = (minutes: number) => {
    setMinutesInput(String(minutes));
    setDraft((prev) => ({
      ...prev,
      inactivityMinutes: minutes,
      warningMinutes: Math.min(prev.warningMinutes, minutes),
    }));
    setWarningInput((prev) => String(Math.min(Number(prev) || 60, minutes)));
    setErrorNotice(null);
    setSavedNotice(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const minVal = Math.round(Number(minutesInput));
    if (!Number.isFinite(minVal) || minVal < MIN_INACTIVITY_MINUTES || minVal > MAX_INACTIVITY_MINUTES) {
      setErrorNotice(
        `Veuillez saisir une durée entre ${MIN_INACTIVITY_MINUTES} et ${formatNumberFr(MAX_INACTIVITY_MINUTES)} minutes.`
      );
      setSavedNotice(null);
      return;
    }

    const rawWarn = Math.round(Number(warningInput));
    const safeWarn = Number.isFinite(rawWarn) && rawWarn >= 1 ? Math.min(rawWarn, minVal) : Math.min(60, minVal);

    const updated: SecuritySettings = {
      ...draft,
      inactivityMinutes: minVal,
      warningMinutes: safeWarn,
    };

    onSaveSecurity(updated);
    setMinutesInput(String(minVal));
    setWarningInput(String(safeWarn));
    setErrorNotice(null);
    setSavedNotice(
      `Paramètres enregistrés : déconnexion après ${formatNumberFr(minVal)} minutes (${formatMinutesHuman(minVal)}).`
    );
  };

  const handleResetToThreeMonths = () => {
    const next: SecuritySettings = {
      ...draft,
      autoLogoutEnabled: true,
      inactivityMinutes: THREE_MONTHS_MINUTES,
      warningMinutes: 60,
    };
    setDraft(next);
    setMinutesInput(String(THREE_MONTHS_MINUTES));
    setWarningInput('60');
    onSaveSecurity(next);
    setErrorNotice(null);
    setSavedNotice('Délai d’inactivité réglé sur 3 mois (129 600 minutes).');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPwd.trim()) {
      setPwdMessage({ type: 'err', text: 'Veuillez indiquer votre mot de passe actuel.' });
      return;
    }
    if (newPwd.length < 8) {
      setPwdMessage({ type: 'err', text: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' });
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdMessage({ type: 'err', text: 'La confirmation ne correspond pas au nouveau mot de passe.' });
      return;
    }
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    setPwdMessage({ type: 'ok', text: 'Mot de passe mis à jour pour cette session locale.' });
  };

  return (
    <div className="space-y-8">
      {/* Main section: Déconnexion automatique */}
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-start sm:justify-between dark:border-slate-800">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#081b4b] dark:text-sky-400" strokeWidth={2} />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                Déconnexion automatique
              </h2>
            </div>
            <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Définissez le délai d’inactivité avant la fermeture automatique de votre session membre U.C.D.I.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={draft.autoLogoutEnabled}
            onClick={() => {
              setDraft((prev) => ({ ...prev, autoLogoutEnabled: !prev.autoLogoutEnabled }));
              setSavedNotice(null);
            }}
            className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081b4b] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>{draft.autoLogoutEnabled ? 'Activée' : 'Désactivée'}</span>
            <span
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                draft.autoLogoutEnabled
                  ? 'bg-[#081b4b] dark:bg-sky-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                  draft.autoLogoutEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </span>
          </button>
        </div>

        <div className="space-y-6 px-6 py-6">
          {/* Inactivity minutes field */}
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-1.5 lg:col-span-5">
              <label
                htmlFor="inactivity-minutes"
                className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                Inactivité (minutes)
              </label>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Durée avant déconnexion automatique en l’absence d’activité. Réglage actuel :{' '}
                <span className="font-medium text-slate-900 tabular-nums dark:text-slate-100">
                  {formatMinutesHuman(security.inactivityMinutes)}
                </span>
                .
              </p>
            </div>

            <div className="space-y-3 lg:col-span-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1 max-w-xs">
                  <input
                    id="inactivity-minutes"
                    type="number"
                    min={MIN_INACTIVITY_MINUTES}
                    max={MAX_INACTIVITY_MINUTES}
                    step={1}
                    disabled={!draft.autoLogoutEnabled}
                    value={minutesInput}
                    onChange={(e) => {
                      setMinutesInput(e.target.value);
                      setErrorNotice(null);
                      setSavedNotice(null);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-20 text-base font-semibold text-slate-900 tabular-nums transition-colors focus:border-[#081b4b] focus:outline-none focus:ring-2 focus:ring-[#081b4b]/15 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50 dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    minutes
                  </span>
                </div>

                <div className="text-sm text-slate-600 tabular-nums dark:text-slate-400">
                  {isMinutesValid ? (
                    <>
                      Équivalent :{' '}
                      <strong className="font-semibold text-slate-900 dark:text-slate-100">
                        {formatMinutesHuman(parsedMinutes)}
                      </strong>
                    </>
                  ) : (
                    <span className="text-red-600 dark:text-red-400">
                      Entre {MIN_INACTIVITY_MINUTES} et {formatNumberFr(MAX_INACTIVITY_MINUTES)} min
                    </span>
                  )}
                </div>
              </div>

              {/* Preset segmented buttons */}
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Raccourcis de durée d’inactivité"
              >
                {TIMEOUT_PRESETS.map((preset) => {
                  const active = Math.round(parsedMinutes) === preset.minutes;
                  return (
                    <button
                      key={preset.minutes}
                      type="button"
                      disabled={!draft.autoLogoutEnabled}
                      onClick={() => handleSelectPreset(preset.minutes)}
                      className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors tabular-nums disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081b4b] ${
                        active
                          ? 'bg-[#081b4b] text-white dark:bg-sky-500 dark:text-slate-950'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {preset.label}
                      {preset.minutes === THREE_MONTHS_MINUTES ? ' · 129 600' : ''}
                    </button>
                  );
                })}
              </div>

              {draftUsesTimestampMode && (
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Suivi par horodatage actif : les durées supérieures à 24 jours sont vérifiées via{' '}
                  <span className="font-mono text-slate-700 dark:text-slate-300">Date.now()</span>{' '}
                  pour contourner la limite de 32 bits de{' '}
                  <span className="font-mono text-slate-700 dark:text-slate-300">setTimeout</span>.
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800" />

          {/* Additional options */}
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-1 lg:col-span-5">
              <label
                htmlFor="warning-minutes"
                className="block text-sm font-medium text-slate-900 dark:text-slate-100"
              >
                Avertissement avant expiration
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nombre de minutes avant la déconnexion pour afficher un rappel.
              </p>
            </div>
            <div className="flex items-center gap-3 lg:col-span-7">
              <input
                id="warning-minutes"
                type="number"
                min={1}
                max={isMinutesValid ? Math.round(parsedMinutes) : MAX_INACTIVITY_MINUTES}
                disabled={!draft.autoLogoutEnabled}
                value={warningInput}
                onChange={(e) => {
                  setWarningInput(e.target.value);
                  setSavedNotice(null);
                }}
                className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 tabular-nums focus:border-[#081b4b] focus:outline-none focus:ring-2 focus:ring-[#081b4b]/15 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <span className="text-sm text-slate-500 dark:text-slate-400">minutes avant la fin</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-slate-200 px-4 py-3.5 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50">
              <div className="space-y-0.5">
                <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                  Maintenir la session après fermeture
                </span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Conserve votre connexion jusqu’à la fin du délai de 3 mois.
                </span>
              </div>
              <input
                type="checkbox"
                checked={draft.persistAcrossRestarts}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, persistAcrossRestarts: e.target.checked }));
                  setSavedNotice(null);
                }}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#081b4b] focus:ring-[#081b4b] dark:border-slate-600 dark:bg-slate-950"
              />
            </label>

            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-slate-200 px-4 py-3.5 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50">
              <div className="space-y-0.5">
                <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                  Protection des actions sensibles
                </span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Demande une confirmation lors de la modification du mot de passe.
                </span>
              </div>
              <input
                type="checkbox"
                checked={draft.requireReauthForChanges}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, requireReauthForChanges: e.target.checked }));
                  setSavedNotice(null);
                }}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#081b4b] focus:ring-[#081b4b] dark:border-slate-600 dark:bg-slate-950"
              />
            </label>
          </div>

          {errorNotice && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
            >
              {errorNotice}
            </p>
          )}

          {savedNotice && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <Check className="h-4 w-4 shrink-0" />
              <span>{savedNotice}</span>
            </p>
          )}
        </div>

        {/* Footer action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4 rounded-b-xl dark:border-slate-800 dark:bg-slate-900/60">
          <button
            type="button"
            onClick={handleResetToThreeMonths}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Réinitialiser à 3 mois</span>
          </button>

          <div className="flex items-center gap-2.5">
            {isDirty && (
              <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                Modifications non enregistrées
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#081b4b] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0d2769] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081b4b] dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              <Check className="h-4 w-4" />
              <span>Enregistrer</span>
            </button>
          </div>
        </div>
      </form>

      {/* Live session summary */}
      <section className="rounded-xl border border-slate-200 bg-white px-6 py-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                État de la session en cours
              </h3>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {security.autoLogoutEnabled
                ? 'Le compte à rebours se réinitialise automatiquement à chaque interaction.'
                : 'La déconnexion automatique est actuellement désactivée.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onRefreshActivity}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Prolonger la session</span>
            </button>
            <button
              type="button"
              onClick={onTriggerLogout}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Se déconnecter</span>
            </button>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-slate-800">
          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Dernière activité
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatDateTimeFr(lastActivityAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Déconnexion prévue
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {security.autoLogoutEnabled ? formatDateTimeFr(expiresAt) : 'Jamais (désactivée)'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Temps restant
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#081b4b] tabular-nums dark:text-sky-400">
              {security.autoLogoutEnabled ? formatRemainingMs(remainingMs) : 'Illimité'}
            </dd>
          </div>
        </dl>
      </section>

      {/* Active sessions & password grid */}
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Appareils connectés
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Gérez les sessions autorisées à rester connectées jusqu’à 3 mois.
            </p>
          </div>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {devices.map((device) => (
              <li key={device.id} className="flex items-center justify-between gap-4 px-6 py-4">
                <div className="flex items-start gap-3 min-w-0">
                  {device.current ? (
                    <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-[#081b4b] dark:text-sky-400" />
                  ) : (
                    <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {device.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {device.browser} · {device.location} · {device.lastSeenLabel}
                    </p>
                  </div>
                </div>

                {device.current ? (
                  <span className="shrink-0 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Session active
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRevokeDevice(device.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Révoquer</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        <form
          onSubmit={handlePasswordSubmit}
          className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <KeyRound className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Mot de passe du compte
              </h3>
            </div>
          </div>

          <div className="space-y-4 px-6 py-5">
            <div>
              <label
                htmlFor="current-pwd"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Mot de passe actuel
              </label>
              <input
                id="current-pwd"
                type="password"
                autoComplete="current-password"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#081b4b] focus:outline-none focus:ring-2 focus:ring-[#081b4b]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="new-pwd"
                  className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Nouveau mot de passe
                </label>
                <input
                  id="new-pwd"
                  type="password"
                  autoComplete="new-password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#081b4b] focus:outline-none focus:ring-2 focus:ring-[#081b4b]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label
                  htmlFor="confirm-pwd"
                  className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Confirmation
                </label>
                <input
                  id="confirm-pwd"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#081b4b] focus:outline-none focus:ring-2 focus:ring-[#081b4b]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            {pwdMessage && (
              <p
                className={`text-xs font-medium ${
                  pwdMessage.type === 'ok'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {pwdMessage.text}
              </p>
            )}

            <button
              type="submit"
              className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Mettre à jour le mot de passe
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
