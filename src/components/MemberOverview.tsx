import { useState } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';
import { LANGUAGE_TRACKS, type LanguageTrack, formatMinutesHuman, formatNumberFr } from '../lib/ucdiStore';

interface MemberOverviewProps {
  inactivityMinutes: number;
  autoLogoutEnabled: boolean;
  onOpenSecurity: () => void;
}

export function MemberOverview({
  inactivityMinutes,
  autoLogoutEnabled,
  onOpenSecurity,
}: MemberOverviewProps) {
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const handleSpeak = (track: LanguageTrack) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(track.samplePhrase);
    utterance.lang = track.speechLang;
    utterance.rate = 0.92;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(track.id);
    window.speechSynthesis.speak(utterance);
  };

  const totalLessons = LANGUAGE_TRACKS.reduce((sum, t) => sum + t.lessons, 0);
  const totalCompleted = LANGUAGE_TRACKS.reduce((sum, t) => sum + t.completed, 0);

  return (
    <div className="space-y-8">
      {/* Compact summary row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Parcours actifs</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {LANGUAGE_TRACKS.length} langues et examens
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Progression globale</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {totalCompleted} / {totalLessons} leçons
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSecurity}
          className="group rounded-xl border border-slate-200 bg-white px-5 py-4 text-left transition-colors hover:border-[#081b4b]/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-400/50"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Déconnexion automatique
          </p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="text-lg font-bold text-[#081b4b] tabular-nums dark:text-sky-400">
              {autoLogoutEnabled ? formatMinutesHuman(inactivityMinutes) : 'Désactivée'}
            </p>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#081b4b] dark:group-hover:text-sky-400" />
          </div>
          {autoLogoutEnabled && (
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {formatNumberFr(inactivityMinutes)} minutes d’inactivité
            </p>
          )}
        </button>
      </div>

      {/* Tracks list with Web Speech synthesis */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Programme linguistique et synthèse vocale
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Cliquez sur Écouter pour entendre la phrase d’exemple via la synthèse vocale du navigateur.
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {LANGUAGE_TRACKS.map((track) => {
            const pct = Math.round((track.completed / track.lessons) * 100);
            const isSpeaking = speakingId === track.id;
            return (
              <div
                key={track.id}
                className="flex flex-col gap-4 px-6 py-5 md:flex-row md:items-center md:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                      {track.name}
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {track.level} · {track.completed}/{track.lessons} leçons ({pct}%)
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {track.samplePhrase}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {track.phonetic} — {track.translation}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  <div className="hidden w-28 sm:block">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#081b4b] dark:bg-sky-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSpeak(track)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSpeaking
                        ? 'border-[#081b4b] bg-[#081b4b] text-white dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{isSpeaking ? 'Lecture...' : 'Écouter'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
