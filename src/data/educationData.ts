import { GlossaryTerm, QuizQuestion, ScientificReference } from '../types/simulation';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Ice Age (Icehouse State)',
    definition:
      'A long geological interval lasting millions of years during which Earth maintains permanent continental ice sheets. Earth is currently in the Quaternary Ice Age, which began ~2.58 million years ago.',
  },
  {
    term: 'Glacial Period',
    definition:
      'A colder phase within an ice age when continental ice sheets expand across mid-latitudes and global sea levels fall substantially (for example, peaking ~21,000 years ago).',
  },
  {
    term: 'Interglacial Period',
    definition:
      'A warmer interval within an ice age when ice sheets retreat toward the poles and sea levels rise. The Holocene (the last ~11,700 years) is our current interglacial period.',
  },
  {
    term: 'Last Glacial Maximum (LGM)',
    definition:
      'The period around 21,000 years ago when global ice sheets reached their maximum extent of the last glacial cycle and sea level stood roughly 125 meters lower than today.',
  },
  {
    term: 'Milankovitch Cycles',
    definition:
      'Predictable variations in Earth’s orbit—eccentricity (shape), obliquity (axial tilt), and precession (axial wobble)—that alter seasonal sunlight distribution at high northern latitudes.',
  },
  {
    term: 'Ice-Albedo Feedback',
    definition:
      'A climate feedback loop where bright snow and ice reflect incoming solar radiation back to space; as ice melts, darker land and ocean absorb more heat, accelerating warming.',
  },
  {
    term: 'Temperature Anomaly',
    definition:
      'The difference between a reconstructed or measured temperature and a defined reference baseline (such as 1961–1990 CE), allowing scientists to compare changes across regions and eras.',
  },
  {
    term: 'Younger Dryas',
    definition:
      'An abrupt ~1,200-year return to cold conditions (12,900–11,700 years ago) during the last deglaciation, strongly expressed around the North Atlantic.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Glacial vs. Interglacial',
    question: 'What is a glacial period?',
    options: [
      'A colder phase inside an ice age when continental ice sheets expand and sea levels fall',
      'A period when the entire planet freezes completely from pole to equator',
      'Any winter season that lasts longer than six months',
      'The interval only after all polar ice caps have completely melted',
    ],
    correctIndex: 0,
    explanation:
      'A glacial period is a colder phase within a broader ice age, marked by expanding ice sheets, lower global temperatures, and sea levels dropping up to ~125 m.',
  },
  {
    id: 'q2',
    topic: 'Glacial vs. Interglacial',
    question: 'What is an interglacial period, and are we in one today?',
    options: [
      'A warm interval between glacial peaks; yes, Earth is currently in the Holocene interglacial',
      'A period outside any ice age; no, the Quaternary Ice Age ended 21,000 years ago',
      'A brief 10-year warming spike caused by volcanoes',
      'A glacial phase affecting only the Southern Hemisphere',
    ],
    correctIndex: 0,
    explanation:
      'Because permanent ice sheets still cover Antarctica and Greenland, Earth remains in the Quaternary Ice Age—specifically within its warm Holocene interglacial period.',
  },
  {
    id: 'q3',
    topic: 'Timeline Milestones',
    question: 'Approximately when did the Holocene epoch begin?',
    options: [
      'About 11,700 years ago',
      'About 21,000 years ago',
      'About 100,000 years ago',
      'About 2,000 years ago',
    ],
    correctIndex: 0,
    explanation:
      'Stratigraphic evidence from the North Greenland Ice Core Project (NGRIP) dates the end of the Younger Dryas and start of the Holocene to approximately 11,700 years ago.',
  },
  {
    id: 'q4',
    topic: 'Timeline Milestones',
    question: 'What happened during the Last Glacial Maximum (~21,000 years ago)?',
    options: [
      'Ice sheets reached their greatest extent of the cycle and sea level dropped ~125 meters',
      'Global atmospheric CO₂ reached 420 ppm for the first time',
      'The Laurentide Ice Sheet had already melted away completely',
      'Global sea level was 50 meters higher than today',
    ],
    correctIndex: 0,
    explanation:
      'Around 21,000 years ago, huge ice sheets covered ~30% of Earth’s land surface, locking away ocean water and lowering global sea level by ~125 meters.',
  },
  {
    id: 'q5',
    topic: 'Paleoclimate Evidence',
    question: 'Which physical records do scientists analyze to study ancient Ice Age climates?',
    options: [
      'Trapped air bubbles and isotopes in polar ice cores, marine sediment cores, and glacial landforms',
      'Written thermometer logs kept across the Pleistocene',
      'Only surface air temperatures measured by satellites since 1979',
      'Tree rings older than 500,000 years from Antarctica',
    ],
    correctIndex: 0,
    explanation:
      'Paleoclimatologists combine Antarctic and Greenland ice cores (which trap ancient air), ocean sediment cores, fossil corals, pollen, and glacial moraines.',
  },
  {
    id: 'q6',
    topic: 'Climate Drivers',
    question: 'How do Milankovitch orbital cycles trigger glacial-interglacial shifts?',
    options: [
      'Changes in Earth’s orbit, axial tilt, and wobble alter summer sunlight at high northern latitudes, amplified by CO₂ and albedo feedbacks',
      'They stop Earth from orbiting the Sun every 20,000 years',
      'They directly heat the ocean floor through volcanic fissures',
      'They only change rainfall at the equator without affecting ice sheets',
    ],
    correctIndex: 0,
    explanation:
      'Orbital variations act as the pacemaker by changing high-latitude summer insolation, while greenhouse gases (CO₂, CH₄), ocean circulation, and ice-albedo feedbacks amplify the change globally.',
  },
  {
    id: 'q7',
    topic: 'Data Literacy',
    question: 'Why do climate scientists report temperature anomalies instead of only absolute temperatures?',
    options: [
      'Anomalies measure departures from a shared reference baseline, making regional and global comparisons consistent',
      'Absolute temperatures cannot be measured in degrees Celsius',
      'Anomalies always show warmer numbers than absolute temperatures',
      'Regional and global temperatures are identical everywhere on Earth',
    ],
    correctIndex: 0,
    explanation:
      'Comparing changes relative to a reference baseline (such as 1961–1990 CE) allows scientists to combine proxies from different altitudes, latitudes, and climates accurately.',
  },
  {
    id: 'q8',
    topic: 'Abrupt Climate Change',
    question: 'What made the Younger Dryas (12,900–11,700 years ago) scientifically remarkable?',
    options: [
      'It was an abrupt return to cold conditions around the North Atlantic mid-way through deglaciation',
      'It was the warmest interval of the entire Holocene epoch',
      'It lasted for over 200,000 years without interruption',
      'It caused sea levels to rise 100 meters in one year',
    ],
    correctIndex: 0,
    explanation:
      'Ice cores show the Younger Dryas cooled the North Atlantic region dramatically within decades, demonstrating that ocean circulation shifts can trigger rapid climate reversals.',
  },
];

export const SCIENTIFIC_REFERENCES: ScientificReference[] = [
  {
    id: 'nasa-milankovitch',
    organization: 'NASA Science',
    title: 'Milankovitch (Orbital) Cycles and Their Role in Earth’s Climate',
    description:
      'Overview of eccentricity, axial obliquity, and axial precession and how orbital forcing interacts with climate feedbacks across Quaternary ice cycles.',
    citationNote: 'NASA Global Climate Change / Earth Observatory',
    url: 'https://science.nasa.gov/science-research/earth-science/milankovitch-orbital-cycles-and-their-role-in-earths-climate/',
  },
  {
    id: 'noaa-paleo',
    organization: 'NOAA National Centers for Environmental Information',
    title: 'Paleoclimatology Data & Ice Core Records',
    description:
      'Archival records of Antarctic and Greenland ice cores, atmospheric CO₂ reconstructions (EPICA Dome C, Law Dome), and sea-level datasets.',
    citationNote: 'NOAA NCEI Paleoclimatology Program',
    url: 'https://www.ncei.noaa.gov/products/paleoclimatology',
  },
  {
    id: 'bas-ice-cores',
    organization: 'British Antarctic Survey (BAS)',
    title: 'Ice Cores and Climate Change',
    description:
      'Detailed methodology explaining how trapped air bubbles and water isotopes in Antarctic ice reveal past greenhouse gas concentrations and temperatures.',
    citationNote: 'British Antarctic Survey Educational Briefing',
    url: 'https://www.bas.ac.uk/data/our-data/publication/ice-cores-and-climate-change/',
  },
  {
    id: 'osman-2021',
    organization: 'Nature (Osman et al., 2021)',
    title: 'Globally Resolved Surface Temperatures Since the Last Glacial Maximum',
    description:
      'Data-assimilated global mean surface temperature reconstruction estimating LGM cooling at roughly -6 °C relative to pre-industrial reference.',
    citationNote: 'Nature 599, 239–244 (2021)',
    url: 'https://www.nature.com/articles/s41586-021-03984-4',
  },
  {
    id: 'lambeck-2014',
    organization: 'PNAS (Lambeck et al., 2014)',
    title: 'Sea Level and Global Ice Volumes from the Last Glacial Maximum to the Holocene',
    description:
      'Reconstructed sea-level curve demonstrating ~125–130 m LGM lowering and rapid deglacial meltwater pulses.',
    citationNote: 'PNAS 111(43), 15296–15303 (2014)',
    url: 'https://www.pnas.org/doi/10.1073/pnas.1411762111',
  },
  {
    id: 'bereiter-2015',
    organization: 'Geophysical Research Letters (Bereiter et al., 2015)',
    title: 'Revision of the EPICA Dome C CO₂ Record from 800 to 600 kyr Before Present',
    description:
      'Composite Antarctic ice-core atmospheric CO₂ record spanning glacial-interglacial transitions (~185 ppm LGM to ~260–280 ppm Holocene).',
    citationNote: 'Geophys. Res. Lett. 42, 542–549 (2015)',
    url: 'https://agupubs.onlinelibrary.wiley.com/doi/10.1002/2014GL061957',
  },
];
