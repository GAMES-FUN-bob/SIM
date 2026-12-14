import React, { useState } from 'react';
import { X, Volume2, VolumeX, Snowflake, Sun, Moon, Maximize2, Minimize2, RotateCcw, Monitor } from 'lucide-react';
import { AppSettings, GraphicsQuality } from '../types/simulation';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onResetSimulation: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetSimulation,
}) => {
  const [fullscreenNote, setFullscreenNote] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(
    typeof document !== 'undefined' && Boolean(document.fullscreenElement)
  );

  if (!isOpen) return null;

  const handleToggleFullscreen = async () => {
    setFullscreenNote(null);
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setFullscreenNote(
        'Fullscreen was blocked by the host frame. Use your browser or Google Sites expand control if embedded.'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-sky-400/25 bg-white dark:bg-[#0B172A] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 id="settings-modal-title" className="font-display font-semibold text-lg">
              Simulation Settings & Controls
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Preferences apply immediately and persist for your session.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Audio & Snowfall toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
              aria-pressed={settings.soundEnabled}
              className={`flex items-center justify-between p-3.5 rounded-lg border text-left transition-colors ${
                settings.soundEnabled
                  ? 'border-sky-500/50 bg-sky-500/10 text-sky-700 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60'
              }`}
            >
              <div>
                <div className="text-sm font-medium">Sound Effects</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {settings.soundEnabled ? 'Arctic wind & chimes on' : 'Muted'}
                </div>
              </div>
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-sky-500 shrink-0" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-400 shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ snowfallEnabled: !settings.snowfallEnabled })}
              aria-pressed={settings.snowfallEnabled}
              className={`flex items-center justify-between p-3.5 rounded-lg border text-left transition-colors ${
                settings.snowfallEnabled
                  ? 'border-sky-500/50 bg-sky-500/10 text-sky-700 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60'
              }`}
            >
              <div>
                <div className="text-sm font-medium">3D Snowfall</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {settings.snowfallEnabled ? 'Active particle snow' : 'Disabled'}
                </div>
              </div>
              <Snowflake
                className={`w-5 h-5 shrink-0 ${
                  settings.snowfallEnabled ? 'text-sky-500' : 'text-slate-400'
                }`}
              />
            </button>
          </div>

          {/* Theme Mode */}
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              Display Theme
            </div>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`inline-flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-semibold transition-colors ${
                  settings.theme === 'dark'
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Deep Navy (Dark)</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`inline-flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-semibold transition-colors ${
                  settings.theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Glacial Daylight (Light)</span>
              </button>
            </div>
          </div>

          {/* Animation Speed */}
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              Timeline Playback Speed
            </div>
            <div className="grid grid-cols-4 gap-2">
              {([0.5, 1, 2, 4] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => onUpdateSettings({ animationSpeed: spd })}
                  className={`py-2 px-3 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                    settings.animationSpeed === spd
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-sky-400/50'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Graphics Quality */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5" />
                3D Graphics Quality
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Use Simplified for older Chromebooks
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['high', 'balanced', 'simplified'] as GraphicsQuality[]).map((qual) => (
                <button
                  key={qual}
                  type="button"
                  onClick={() => onUpdateSettings({ graphicsQuality: qual })}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold capitalize border transition-colors ${
                    settings.graphicsQuality === qual
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-sky-400/50'
                  }`}
                >
                  {qual}
                </button>
              ))}
            </div>
          </div>

          {/* Actions: Fullscreen & Reset */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span>{isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onResetSimulation();
                onClose();
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Simulation</span>
            </button>
          </div>

          {fullscreenNote && (
            <p className="text-xs text-amber-600 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg p-2.5">
              {fullscreenNote}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
