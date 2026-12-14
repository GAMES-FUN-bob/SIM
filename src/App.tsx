import { useEffect, useState } from 'react';
import { AboutEducationView } from './components/AboutEducationView';
import { AnimalExplorerView } from './components/AnimalExplorerView';
import { ClimateLaboratoryView } from './components/ClimateLaboratoryView';
import { Header } from './components/Header';
import { IceSheetExplorerView } from './components/IceSheetExplorerView';
import { PeriodComparisonView } from './components/PeriodComparisonView';
import { SettingsModal } from './components/SettingsModal';
import { TimelineSimulatorView } from './components/TimelineSimulatorView';
import { AppSettings, IceAgeAnimal, NavSection, SimulationRegionId } from './types/simulation';
import { clampYearBP, getLandscapeParameters, MAX_YEAR_BP } from './utils/climateMath';
import { soundEngine } from './utils/soundEngine';

const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: false,
  snowfallEnabled: true,
  animationSpeed: 1,
  graphicsQuality: 'high',
  theme: 'dark',
};

const SETTINGS_STORAGE_KEY = 'ice-age-explorer-session-settings-v1';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('timeline');
  const [yearBP, setYearBP] = useState<number>(21000);
  const [selectedRegion, setSelectedRegion] = useState<SimulationRegionId>('alpine-valley');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [selectedAnimal, setSelectedAnimal] = useState<IceAgeAnimal | null>(null);

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = sessionStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // Safe fallback inside restricted iframe contexts
    }
    return DEFAULT_SETTINGS;
  });

  // Persist session settings & sync Tailwind dark class on <html>
  useEffect(() => {
    try {
      sessionStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage restrictions in sandboxed iframes
    }
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings]);

  // Sync procedural Web Audio ambience with simulation state
  useEffect(() => {
    const landscape = getLandscapeParameters(yearBP);
    soundEngine.setEnabled(settings.soundEnabled, landscape.glacierExtentNormalized);
  }, [settings.soundEnabled]);

  useEffect(() => {
    if (settings.soundEnabled) {
      const landscape = getLandscapeParameters(yearBP);
      soundEngine.updateAmbience(landscape.glacierExtentNormalized);
    }
  }, [yearBP, settings.soundEnabled]);

  // Automatic timeline playback loop (125,000 BP -> 0 BP Present Day, ~39s at 1x speed)
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = 100;
    const yearsPerTick = 320 * settings.animationSpeed;
    const timer = window.setInterval(() => {
      setYearBP((prev) => {
        if (prev <= 0) {
          setIsPlaying(false);
          return 0;
        }
        const next = Math.max(0, prev - yearsPerTick);
        if (next === 0) setIsPlaying(false);
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, settings.animationSpeed]);

  const handleChangeYearBP = (nextYear: number) => {
    setIsPlaying(false);
    setYearBP(clampYearBP(nextYear));
    if (settings.soundEnabled) {
      soundEngine.playMilestoneChime();
    }
  };

  const handleJumpToYearAndSimulate = (nextYear: number) => {
    handleChangeYearBP(nextYear);
    setActiveSection('timeline');
  };

  const handleTogglePlay = () => {
    setIsPlaying((prev) => {
      if (!prev && yearBP <= 0) {
        setYearBP(MAX_YEAR_BP);
      }
      return !prev;
    });
  };

  const handleResetSimulation = () => {
    setIsPlaying(false);
    setYearBP(21000);
    setSettings(DEFAULT_SETTINGS);
  };

  const handleUpdateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#060D1A] dark:text-slate-100 transition-colors">
      <Header
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
        {activeSection === 'timeline' && (
          <TimelineSimulatorView
            yearBP={yearBP}
            region={selectedRegion}
            isPlaying={isPlaying}
            settings={settings}
            onChangeYearBP={handleChangeYearBP}
            onChangeRegion={setSelectedRegion}
            onTogglePlay={handleTogglePlay}
            onResetTimeline={() => {
              setIsPlaying(false);
              setYearBP(21000);
            }}
            onChangeSpeed={(spd) => handleUpdateSettings({ animationSpeed: spd })}
            onToggleSnowfall={() =>
              handleUpdateSettings({ snowfallEnabled: !settings.snowfallEnabled })
            }
            onNavigate={setActiveSection}
            onSelectAnimal={setSelectedAnimal}
          />
        )}

        {activeSection === 'ice-sheets' && (
          <IceSheetExplorerView onJumpToYearBP={handleJumpToYearAndSimulate} />
        )}

        {activeSection === 'climate-lab' && (
          <ClimateLaboratoryView
            yearBP={yearBP}
            onJumpToYearBP={handleJumpToYearAndSimulate}
          />
        )}

        {activeSection === 'animals' && (
          <AnimalExplorerView
            yearBP={yearBP}
            selectedAnimal={selectedAnimal}
            onSelectAnimal={setSelectedAnimal}
            onJumpToYearBP={handleJumpToYearAndSimulate}
          />
        )}

        {activeSection === 'comparison' && <PeriodComparisonView />}

        {activeSection === 'about' && (
          <AboutEducationView onJumpToYearBP={handleJumpToYearAndSimulate} />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-sky-400/15 py-4 px-4 sm:px-6 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>ICE AGE EXPLORER · Discover Earth&apos;s Frozen Past</span>
          <span>
            Educational paleoclimate estimates informed by NASA, NOAA &amp; British Antarctic Survey research.
          </span>
        </div>
      </footer>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetSimulation={handleResetSimulation}
      />
    </div>
  );
}
