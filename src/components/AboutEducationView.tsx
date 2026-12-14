import React, { useState } from 'react';
import {
  ExternalLink,
  Compass,
  BookOpen,
} from 'lucide-react';
import { HISTORICAL_EVENTS } from '../data/eventsData';
import { GLOSSARY_TERMS, SCIENTIFIC_REFERENCES } from '../data/educationData';
import { InteractiveQuizModule } from './InteractiveQuizModule';

interface AboutEducationViewProps {
  onJumpToYearBP: (yearBP: number) => void;
}

export const AboutEducationView: React.FC<AboutEducationViewProps> = ({
  onJumpToYearBP,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'events' | 'quiz' | 'references'>('overview');

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            About the Ice Age &amp; Educational Lab
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Learn the orbital mechanics, feedbacks, historical events, vocabulary, and primary research behind Ice Age science.
          </p>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          {(
            [
              { id: 'overview', label: 'Science & Glossary' },
              { id: 'events', label: 'Event Explorer' },
              { id: 'quiz', label: 'Student Quiz' },
              { id: 'references', label: 'References' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveSubTab(t.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                activeSubTab === t.id
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Science Overview & Vocabulary */}
      {activeSubTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-5 space-y-3">
              <h2 className="font-display font-semibold text-xl text-slate-900 dark:text-white">
                Why We Are Still in an Ice Age
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                In geology, an <strong>ice age</strong> is any long interval in Earth’s history with permanent continental ice sheets. Our current <strong>Quaternary Ice Age</strong> began about 2.58 million years ago.
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Inside an ice age, Earth cycles between cold <strong>glacial periods</strong> (such as the Last Glacial Maximum ~21,000 years ago) and warmer <strong>interglacial periods</strong>. Because large ice sheets still cover Antarctica and Greenland, Earth today is in a warm interglacial—the <strong>Holocene</strong>, which began ~11,700 years ago.
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-5 space-y-3">
              <h2 className="font-display font-semibold text-xl text-slate-900 dark:text-white">
                What Drives Glacial–Interglacial Cycles?
              </h2>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li>
                  <strong className="text-slate-900 dark:text-white">1. Earth’s Orbit (Milankovitch Cycles):</strong> Slow variations in orbital shape (eccentricity ~100k yr), axial tilt (obliquity ~41k yr), and axial wobble (precession ~23k yr) change summer sunlight at northern latitudes.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">2. Greenhouse Gases &amp; Feedbacks:</strong> As oceans warm or cool, they release or absorb CO₂ and methane, while expanding or shrinking ice alters Earth’s reflectivity (ice-albedo feedback).
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">3. Ocean Circulation:</strong> Freshwater surges from melting ice sheets can slow Atlantic overturning circulation, causing abrupt regional shifts like the Younger Dryas.
                </li>
              </ul>
            </section>
          </div>

          <section className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-sky-500" aria-hidden="true" />
              <h2 className="font-display font-semibold text-xl text-slate-900 dark:text-white">
                Key Paleoclimate Vocabulary
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {GLOSSARY_TERMS.map((item) => (
                <div
                  key={item.term}
                  className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50"
                >
                  <h3 className="font-display font-semibold text-sm text-sky-700 dark:text-sky-300">
                    {item.term}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {item.definition}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 2. Interactive Historical Event Explorer */}
      {activeSubTab === 'events' && (
        <section className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4 text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2.5">
            <Compass className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
            <span>
              Click any event card below to move the 3D Timeline Simulator directly to that geological date.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {HISTORICAL_EVENTS.map((ev) => (
              <article
                key={ev.id}
                className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="text-xs font-mono text-sky-600 dark:text-sky-400">
                    {ev.dateLabel} · {ev.stageTag}
                  </div>
                  <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
                    {ev.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {ev.summary}
                  </p>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                    <p>
                      <strong className="text-slate-800 dark:text-slate-200">Climate:</strong> {ev.climateConditions}
                    </p>
                    <p>
                      <strong className="text-slate-800 dark:text-slate-200">Environment:</strong> {ev.environmentalChanges}
                    </p>
                    <p>
                      <strong className="text-slate-800 dark:text-slate-200">Discoveries:</strong> {ev.scientificDiscoveries}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToYearBP(ev.yearBP)}
                  className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
                >
                  Open in 3D Timeline ({ev.dateLabel})
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 3. Interactive Student Quiz */}
      {activeSubTab === 'quiz' && <InteractiveQuizModule />}

      {/* 4. Reputable Scientific References */}
      {activeSubTab === 'references' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SCIENTIFIC_REFERENCES.map((ref) => (
            <article
              key={ref.id}
              className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-5 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="text-xs font-mono text-sky-600 dark:text-sky-400">
                  {ref.organization}
                </div>
                <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                  {ref.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {ref.description}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">{ref.citationNote}</span>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-300 font-semibold hover:underline whitespace-nowrap"
                >
                  <span>View Source</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
};
