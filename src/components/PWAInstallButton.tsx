import { useState } from 'react';
import { Download, Share2, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#081b4b] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0d2769] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081b4b] dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Installer</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Smartphone className="h-5 w-5 text-[#081b4b] dark:text-sky-400" />
                <h2
                  id="pwa-guide-title"
                  className="text-base font-semibold text-slate-900 dark:text-slate-50"
                >
                  Installer l’application U.C.D.I
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-[#081b4b] tabular-nums dark:text-sky-400">1.</span>
                  <span>
                    Ouvrez ce lien dans <strong>Safari</strong> sur votre iPhone ou iPad.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-[#081b4b] tabular-nums dark:text-sky-400">2.</span>
                  <span>
                    Touchez le bouton <Share2 className="inline h-3.5 w-3.5 align-text-bottom" />{' '}
                    <strong>Partager</strong> en bas de l’écran.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-[#081b4b] tabular-nums dark:text-sky-400">3.</span>
                  <span>
                    Sélectionnez <strong>Sur l’écran d’accueil</strong> puis touchez{' '}
                    <strong>Ajouter</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                <p>
                  Pour télécharger et installer <strong>U.C.D.I – Espace membres</strong> sur votre
                  téléphone ou ordinateur :
                </p>
                <ol className="space-y-2.5">
                  <li className="flex items-start gap-2.5">
                    <span className="font-semibold text-[#081b4b] tabular-nums dark:text-sky-400">1.</span>
                    <span>
                      <strong>Android (Chrome) :</strong> ouvrez le menu <strong>⋮</strong> puis
                      appuyez sur <strong>Installer l’application</strong> ou{' '}
                      <strong>Ajouter à l’écran d’accueil</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-semibold text-[#081b4b] tabular-nums dark:text-sky-400">2.</span>
                    <span>
                      <strong>Ordinateur (Chrome / Edge) :</strong> cliquez sur l’icône
                      d’installation située à droite de la barre d’adresse.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-semibold text-[#081b4b] tabular-nums dark:text-sky-400">3.</span>
                    <span>
                      <strong>iPhone / iPad (Safari) :</strong> appuyez sur <strong>Partager</strong>{' '}
                      puis <strong>Sur l’écran d’accueil</strong>.
                    </span>
                  </li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full whitespace-nowrap rounded-lg bg-[#081b4b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0d2769] dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
}
