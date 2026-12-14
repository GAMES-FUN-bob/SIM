import { HistoricalEvent } from '../types/simulation';

export const HISTORICAL_EVENTS: HistoricalEvent[] = [
  {
    id: 'eemian-interglacial',
    yearBP: 125000,
    dateLabel: '125,000 years ago',
    title: 'Eemian Last Interglacial Optimum',
    stageTag: 'Last Interglacial',
    summary:
      'Before the last major glaciation, Earth experienced a warm interglacial phase with smaller polar ice sheets and slightly higher seas than today.',
    climateConditions:
      'Estimated global mean anomaly around +1.1 °C (±1.0 °C) above the 1961–1990 baseline; atmospheric CO₂ stood near 284 ppm.',
    environmentalChanges:
      'Reduced Greenland and West Antarctic ice raised global sea level roughly +5 m above present, flooding Beringia and low coastal basins while temperate forests spread far north.',
    scientificDiscoveries:
      'Eemian fossil coral reefs and deep Greenland ice layers (NEEM) provide key benchmarks for how polar ice sheets respond to modest warming.',
  },
  {
    id: 'glacial-inception',
    yearBP: 115000,
    dateLabel: '115,000 years ago',
    title: 'Glacial Inception Begins',
    stageTag: 'Orbital Cooling',
    summary:
      'Weakened Northern Hemisphere summer sunlight prevented winter snow from melting across northern Canada and Scandinavia, sparking permanent ice-cap growth.',
    climateConditions:
      'Estimated global anomaly cooled to ~ -1.8 °C (±1.1 °C) while atmospheric CO₂ dropped toward ~245 ppm.',
    environmentalChanges:
      'Expanding snowfields boosted planetary reflectivity (albedo), accelerating cooling and lowering global sea level ~24 m below present.',
    scientificDiscoveries:
      'Marine δ¹⁸O curves and Milankovitch insolation calculations align precisely with this ~115,000 BP glacial onset.',
  },
  {
    id: 'mis4-advance',
    yearBP: 65000,
    dateLabel: '65,000 years ago',
    title: 'Marine Isotope Stage 4 Advance',
    stageTag: 'MIS 4 Glaciation',
    summary:
      'Severe cold returned across high northern latitudes, driving major Laurentide and Eurasian ice-sheet surges and lowering oceans sharply.',
    climateConditions:
      'Estimated global anomaly reached ~ -4.8 °C (±1.2 °C); CO₂ fell below ~200 ppm under strong ocean carbon storage.',
    environmentalChanges:
      'Sea level fell roughly 88 m below today, opening wide continental corridors across Beringia and Sundaland as steppe biomes spread.',
    scientificDiscoveries:
      'Antarctic EPICA Dome C and marine foraminifera archives preserve the sharp cold pulse of Marine Isotope Stage 4.',
  },
  {
    id: 'mis3-mammoth-steppe',
    yearBP: 45000,
    dateLabel: '45,000 years ago',
    title: 'MIS 3 Mammoth Steppe Peak',
    stageTag: 'Steppe Ecosystems',
    summary:
      'Partial warming during Marine Isotope Stage 3 stabilized vast cold grasslands stretching from Western Europe across Siberia to Alaska.',
    climateConditions:
      'Estimated global anomaly hovered around -3.9 °C (±1.1 °C) with frequent millennial shifts (Dansgaard-Oeschger events) and CO₂ ~210 ppm.',
    environmentalChanges:
      'Dense herds of woolly mammoths, steppe bison, and woolly rhinos grazed dry, nutrient-rich mammoth steppe across exposed Beringia.',
    scientificDiscoveries:
      'Permafrost sediments and ancient environmental DNA (eDNA) reveal extraordinary plant and megafaunal diversity across MIS 3.',
  },
  {
    id: 'lgm-developing',
    yearBP: 26000,
    dateLabel: '26,000 years ago',
    title: 'Last Glacial Maximum Developing',
    stageTag: 'Glacial Expansion',
    summary:
      'Orbital cooling and ice-albedo feedbacks drove massive ice sheets outward across northern North America, Scandinavia, and the Andes.',
    climateConditions:
      'Estimated global mean temperature anomaly around -5.1 °C (±1.1 °C) below the 1961–1990 baseline; atmospheric CO₂ near 192 ppm.',
    environmentalChanges:
      'Global sea level dropped roughly 120 meters below today as water locked into continental ice, exposing the Beringia land bridge between Asia and Alaska.',
    scientificDiscoveries:
      'Marine oxygen-isotope records (δ¹⁸O) from deep-sea foraminifera shells preserve the timing of rapid global ice-volume growth.',
  },
  {
    id: 'lgm-peak',
    yearBP: 21000,
    dateLabel: '21,000 years ago',
    title: 'Last Glacial Maximum (LGM)',
    stageTag: 'Peak Glaciation',
    summary:
      'Ice sheets reached their greatest global volume of the last glacial cycle, covering roughly 30% of Earth’s total land surface.',
    climateConditions:
      'Estimated global mean temperature anomaly around -5.8 °C (±1.0 °C) below baseline; CO₂ fell to ~186 ppm while dust levels rose.',
    environmentalChanges:
      'Sea level stood ~125 m lower than today. Vast mammoth-steppe grasslands stretched across cold, dry Eurasia and Beringia.',
    scientificDiscoveries:
      'Antarctic ice cores (EPICA Dome C, Vostok) and glacial moraines mapped worldwide define the ~21,000 BP LGM benchmark.',
  },
  {
    id: 'major-deglaciation',
    yearBP: 19000,
    dateLabel: '19,000 years ago',
    title: 'Major Deglaciation Underway',
    stageTag: 'Orbital Retreat',
    summary:
      'Increasing Northern Hemisphere summer insolation triggered steady retreat of the Laurentide and Fennoscandian ice margins.',
    climateConditions:
      'Estimated global anomaly warmed toward -5.0 °C; rising greenhouse gases amplified initial orbital warming.',
    environmentalChanges:
      'Meltwater rivers carved deep glacial valleys and fed proglacial lakes; sea level rose ~7 meters from its LGM lowstand.',
    scientificDiscoveries:
      'Radiocarbon dating of submerged coral terraces and North Atlantic sediment layers captures the earliest sustained meltwater pulses.',
  },
  {
    id: 'late-glacial',
    yearBP: 15000,
    dateLabel: '15,000 years ago',
    title: 'Late Glacial Conditions & Warming',
    stageTag: 'Rapid Meltwater',
    summary:
      'Accelerating warming during the Late Glacial transition caused dramatic ice-sheet thinning and rising oceans.',
    climateConditions:
      'Estimated global anomaly reached ~ -3.1 °C (±0.8 °C) with atmospheric CO₂ rising past 220 ppm.',
    environmentalChanges:
      'Around 14,600 years ago (Meltwater Pulse 1A), sea level jumped roughly 16–20 m in only a few centuries, flooding low coastal plains.',
    scientificDiscoveries:
      'Tahiti and Barbados fossil coral cores document the abrupt pace of Meltwater Pulse 1A alongside Greenland ice-core warming.',
  },
  {
    id: 'younger-dryas',
    yearBP: 12200,
    dateLabel: '12,900–11,700 years ago',
    title: 'Younger Dryas Cold Reversal',
    stageTag: 'Abrupt Cooling',
    summary:
      'A sudden thousand-year return to near-glacial cold across the North Atlantic interrupted the warming trend.',
    climateConditions:
      'Global mean anomaly cooled to ~ -2.9 °C, while regional North Atlantic and European temperatures dropped far more sharply (up to 4–8 °C regionally).',
    environmentalChanges:
      'Arctic wildflowers such as Dryas octopetala returned to temperate Europe, mountain glaciers re-advanced, and northern forests retreated.',
    scientificDiscoveries:
      'Greenland ice cores (GISP2, NGRIP) show this climate shift occurred within decades, likely linked to freshwater disrupting Atlantic ocean circulation (AMOC).',
  },
  {
    id: 'holocene-start',
    yearBP: 11700,
    dateLabel: '11,700 years ago',
    title: 'Beginning of the Holocene',
    stageTag: 'Interglacial Onset',
    summary:
      'The Younger Dryas ended abruptly, ushering in the warm, relatively stable Holocene interglacial epoch inside the Quaternary Ice Age.',
    climateConditions:
      'Global anomaly rose swiftly toward -1.1 °C (±0.5 °C) and CO₂ reached ~262 ppm; Greenland warmed ~8–10 °C regionally in just decades.',
    environmentalChanges:
      'Temperate birch and pine forests colonized newly ice-free lands, while sea level stood ~56 m below present.',
    scientificDiscoveries:
      'The International Commission on Stratigraphy defines 11,700 calendar years before 2000 CE using the NGRIP Greenland ice core as the official Holocene boundary.',
  },
  {
    id: 'early-mid-holocene',
    yearBP: 8000,
    dateLabel: '8,000 years ago',
    title: 'Early to Middle Holocene',
    stageTag: 'Warm Optimum',
    summary:
      'Remnant Laurentide ice collapsed over Hudson Bay while warm summer insolation supported lush forests and a greener Sahara.',
    climateConditions:
      'Estimated global mean temperature anomaly near +0.2 °C (±0.3 °C) relative to 1961–1990; atmospheric CO₂ ~260 ppm.',
    environmentalChanges:
      'Sea level climbed to within ~14 m of today, submerging Doggerland between Britain and mainland Europe.',
    scientificDiscoveries:
      'Lake-sediment pollen records and cave stalagmites reveal northward-shifted monsoons and expanded boreal tree lines.',
  },
  {
    id: 'late-holocene',
    yearBP: 4000,
    dateLabel: '4,000 years ago',
    title: 'Late Holocene Stabilization',
    stageTag: 'Modern Coastlines',
    summary:
      'Global ice sheets and coastlines stabilized near their present configuration, though isolated woolly mammoths persisted on Wrangel Island.',
    climateConditions:
      'Estimated global anomaly near +0.1 °C (±0.3 °C); CO₂ near 274 ppm.',
    environmentalChanges:
      'Sea level approached within ~1.5 m of modern levels, establishing modern river deltas, estuaries, and temperate biomes.',
    scientificDiscoveries:
      'Radiocarbon dating on Wrangel Island in the Arctic Ocean confirms small mammoth populations survived until roughly 4,000 years ago.',
  },
  {
    id: 'present-day',
    yearBP: 0,
    dateLabel: 'Present Day',
    title: 'Modern Interglacial Conditions',
    stageTag: 'Current Interglacial',
    summary:
      'Earth remains inside the Quaternary Ice Age because polar ice sheets persist on Antarctica and Greenland, even though we live in a warm interglacial.',
    climateConditions:
      'Observed global mean temperature anomaly has reached ~ +0.9 °C above the 1961–1990 baseline (~ +1.2 °C above 1850–1900), with CO₂ around 422 ppm.',
    environmentalChanges:
      'Land ice covers ~10.2% of continents (Antarctica, Greenland, and alpine glaciers), which are now losing mass rapidly under human-driven warming.',
    scientificDiscoveries:
      'Satellite gravimetry (NASA GRACE), direct Mauna Loa CO₂ monitoring, and ice-core comparisons show modern CO₂ rising far faster than natural deglacial transitions.',
  },
];
