import { IceSheetEra, IceSheetRegion } from '../types/simulation';

/**
 * Equirectangular projection world map (1000 x 500 viewBox):
 * x = (lon + 180) * (1000 / 360)
 * y = (90 - lat) * (500 / 180)
 * Continental outlines and glacial ice-sheet reconstructions are geographically grounded approximations
 * based on Dyke (2004), Hughes et al. (2016), and Clark et al. (2009).
 */

export const CONTINENT_PATHS: { id: string; name: string; d: string }[] = [
  {
    id: 'north-america',
    name: 'North America',
    d: 'M 42,72 L 75,55 L 125,58 L 165,52 L 210,48 L 245,56 L 265,78 L 285,68 L 328,72 L 342,96 L 312,115 L 296,136 L 282,155 L 274,180 L 266,162 L 248,166 L 232,175 L 236,192 L 254,195 L 242,208 L 266,222 L 282,226 L 276,232 L 250,222 L 228,205 L 204,192 L 185,172 L 176,158 L 154,126 L 146,104 L 118,92 L 82,88 L 48,84 Z',
  },
  {
    id: 'greenland',
    name: 'Greenland',
    d: 'M 358,76 L 366,46 L 392,24 L 442,21 L 454,36 L 440,56 L 418,68 L 395,86 L 372,82 Z',
  },
  {
    id: 'south-america',
    name: 'South America',
    d: 'M 282,226 L 306,220 L 336,234 L 366,246 L 404,266 L 396,294 L 378,318 L 352,338 L 332,366 L 318,396 L 304,404 L 294,386 L 292,352 L 288,318 L 274,274 L 276,246 Z',
  },
  {
    id: 'europe',
    name: 'Europe',
    d: 'M 472,144 L 474,128 L 494,124 L 498,108 L 516,84 L 542,60 L 574,52 L 608,60 L 632,64 L 656,64 L 650,92 L 632,114 L 598,124 L 574,132 L 562,146 L 544,140 L 534,126 L 520,136 L 502,138 L 486,148 Z',
  },
  {
    id: 'british-isles',
    name: 'British Isles',
    d: 'M 474,104 L 484,96 L 496,86 L 500,98 L 494,108 L 480,110 Z',
  },
  {
    id: 'africa',
    name: 'Africa',
    d: 'M 484,152 L 518,150 L 546,158 L 588,162 L 602,188 L 622,208 L 642,218 L 628,244 L 614,276 L 596,306 L 568,342 L 548,344 L 538,312 L 532,278 L 522,248 L 498,234 L 472,226 L 452,208 L 456,184 L 474,164 Z',
  },
  {
    id: 'asia',
    name: 'Asia',
    d: 'M 656,64 L 692,56 L 748,48 L 796,38 L 848,46 L 912,56 L 986,66 L 972,88 L 932,102 L 896,124 L 872,144 L 856,166 L 832,184 L 816,204 L 802,226 L 786,246 L 766,226 L 746,204 L 732,216 L 716,232 L 698,202 L 674,196 L 644,204 L 622,194 L 606,172 L 592,158 L 606,142 L 632,124 L 650,92 Z',
  },
  {
    id: 'japan',
    name: 'Japan',
    d: 'M 886,128 L 896,136 L 888,154 L 876,156 L 882,140 Z',
  },
  {
    id: 'maritime-se-asia',
    name: 'Maritime Southeast Asia',
    d: 'M 776,248 L 794,264 L 808,266 L 818,248 L 836,252 L 848,264 L 826,272 L 794,270 Z',
  },
  {
    id: 'australia',
    name: 'Australia',
    d: 'M 816,312 L 852,286 L 884,282 L 896,294 L 918,318 L 916,348 L 894,358 L 872,346 L 842,342 L 818,346 L 812,328 Z',
  },
  {
    id: 'new-zealand',
    name: 'New Zealand',
    d: 'M 968,354 L 980,362 L 972,378 L 958,376 Z',
  },
  {
    id: 'antarctica',
    name: 'Antarctica',
    d: 'M 40,456 L 140,452 L 220,458 L 306,442 L 328,426 L 344,444 L 386,460 L 456,448 L 542,442 L 640,438 L 748,434 L 840,444 L 920,452 L 980,460 L 980,492 L 40,492 Z',
  },
];

// Exposed continental shelves during low sea level (-125 m at LGM)
export const EXPOSED_SHELF_PATHS: { id: string; name: string; d: string }[] = [
  {
    id: 'beringia',
    name: 'Beringia Land Bridge',
    d: 'M 0,58 L 48,58 L 48,92 L 0,92 Z M 970,58 L 1000,58 L 1000,92 L 970,92 Z',
  },
  {
    id: 'doggerland',
    name: 'Doggerland Shelf',
    d: 'M 472,96 L 516,88 L 518,120 L 474,122 Z',
  },
  {
    id: 'sundaland',
    name: 'Sundaland Shelf',
    d: 'M 772,226 L 832,228 L 838,268 L 774,266 Z',
  },
  {
    id: 'sahul',
    name: 'Sahul Shelf (Australia–New Guinea)',
    d: 'M 836,262 L 902,264 L 906,294 L 834,296 Z',
  },
];

export const ERA_METADATA: Record<
  IceSheetEra,
  { label: string; yearBP: number; seaLevelM: number; summary: string }
> = {
  lgm: {
    label: 'Last Glacial Maximum (~21,000 BP)',
    yearBP: 21000,
    seaLevelM: -125,
    summary:
      'Maximum continental ice volume (~45M km²). Massive ice sheets covered northern North America and Northern Europe; sea level stood ~125 m lower, exposing Beringia and Doggerland.',
  },
  'late-glacial': {
    label: 'Late Glacial Period (~15,000 BP)',
    yearBP: 15000,
    seaLevelM: -96,
    summary:
      'Cordilleran and Laurentide sheets began separating along the Rocky Mountain corridor; the British-Irish and Patagonian ice sheets shrank markedly.',
  },
  'early-holocene': {
    label: 'Beginning of Holocene (~11,700 BP)',
    yearBP: 11700,
    seaLevelM: -56,
    summary:
      'Fennoscandian ice retreated rapidly into Scandinavian mountains; the Laurentide Ice Sheet remained centered over Hudson Bay before final collapse ~8,000–7,000 BP.',
  },
  present: {
    label: 'Present Day (Modern Interglacial)',
    yearBP: 0,
    seaLevelM: 0,
    summary:
      'Only Antarctica (~14M km²) and Greenland (~1.7M km²) retain continental ice sheets, alongside alpine ice fields in Patagonia, Alaska, and high Asia.',
  },
};

export const ICE_SHEETS: IceSheetRegion[] = [
  {
    id: 'laurentide',
    name: 'Laurentide Ice Sheet',
    hemisphere: 'Northern Hemisphere',
    maxAreaMillionKm2: 13.4,
    presentAreaMillionKm2: 0.0,
    maxThicknessMeters: 3500,
    seaLevelEquivalentM: 70,
    description:
      'The largest Northern Hemisphere ice sheet of the last glacial cycle, centered over Hudson Bay and extending south to the Great Lakes and Long Island.',
    climateImpact:
      'Its ~3.5 km elevation deflected the polar jet stream southward, reorganizing North American storm tracks and North Atlantic ocean currents.',
    modernRemnant: 'Completely melted by ~6,500 years ago (small Baffin Island ice caps remain nearby).',
    labelPos: { x: 256, y: 92 },
    paths: {
      lgm: 'M 178,54 L 248,48 L 328,62 L 344,98 L 308,128 L 266,138 L 222,134 L 188,118 L 166,86 Z',
      'late-glacial': 'M 198,58 L 258,54 L 322,68 L 332,96 L 298,116 L 254,122 L 214,112 L 190,88 Z',
      'early-holocene': 'M 222,64 L 274,60 L 314,74 L 316,96 L 284,108 L 244,108 L 218,92 Z',
      present: '',
    },
  },
  {
    id: 'cordilleran',
    name: 'Cordilleran Ice Sheet',
    hemisphere: 'Northern Hemisphere',
    maxAreaMillionKm2: 2.5,
    presentAreaMillionKm2: 0.09,
    maxThicknessMeters: 2200,
    seaLevelEquivalentM: 8,
    description:
      'Covered the Coast Mountains and Canadian Rockies from southern Alaska through British Columbia into Washington State.',
    climateImpact:
      'Merged intermittently with the western Laurentide margin during LGM before opening an ice-free interior corridor during deglaciation.',
    modernRemnant: 'Retreated to Alaskan, Yukon, and British Columbia mountain glaciers.',
    labelPos: { x: 148, y: 90 },
    paths: {
      lgm: 'M 98,74 L 138,68 L 172,78 L 174,116 L 154,122 L 134,102 L 104,88 Z',
      'late-glacial': 'M 108,76 L 140,74 L 164,84 L 162,110 L 144,112 L 122,94 Z',
      'early-holocene': 'M 118,78 L 144,78 L 154,94 L 140,100 L 122,90 Z',
      present: 'M 122,80 L 136,80 L 138,87 L 124,87 Z',
    },
  },
  {
    id: 'greenland',
    name: 'Greenland Ice Sheet',
    hemisphere: 'Northern Hemisphere',
    maxAreaMillionKm2: 2.3,
    presentAreaMillionKm2: 1.71,
    maxThicknessMeters: 3200,
    seaLevelEquivalentM: 7.4,
    description:
      'One of only two surviving continental ice sheets today; during the LGM it expanded onto the surrounding continental shelves.',
    climateImpact:
      'Ice cores drilled at GISP2, GRIP, and NGRIP provide high-resolution annual climate records across the last 120,000 years.',
    modernRemnant: 'Covers ~80% of Greenland today, holding ~7.4 m of potential sea-level rise.',
    labelPos: { x: 404, y: 52 },
    paths: {
      lgm: 'M 352,78 L 362,42 L 392,20 L 448,18 L 460,36 L 444,60 L 416,74 L 388,90 L 364,86 Z',
      'late-glacial': 'M 358,74 L 368,44 L 394,24 L 444,22 L 452,38 L 436,58 L 410,72 L 386,84 L 368,80 Z',
      'early-holocene': 'M 364,72 L 372,46 L 396,26 L 438,24 L 444,40 L 428,58 L 404,70 L 382,80 Z',
      present: 'M 368,70 L 376,46 L 398,28 L 432,28 L 436,42 L 420,58 L 398,68 L 380,76 Z',
    },
  },
  {
    id: 'fennoscandian',
    name: 'Fennoscandian Ice Sheet',
    hemisphere: 'Northern Hemisphere',
    maxAreaMillionKm2: 6.6,
    presentAreaMillionKm2: 0.0,
    maxThicknessMeters: 3000,
    seaLevelEquivalentM: 21,
    description:
      'Enveloped Norway, Sweden, Finland, the Baltic Basin, and reached south into northern Germany, Poland, and northwestern Russia.',
    climateImpact:
      'Depressed Scandinavia’s crust by hundreds of meters—a process called glacial isostatic rebound still lifting the Baltic today.',
    modernRemnant: 'Vanished by ~9,000 years ago; only small Norwegian plateau glaciers (e.g., Jostedalsbreen) survive.',
    labelPos: { x: 562, y: 80 },
    paths: {
      lgm: 'M 510,84 L 538,54 L 598,48 L 642,60 L 634,94 L 596,108 L 548,112 L 516,102 Z',
      'late-glacial': 'M 514,84 L 540,58 L 588,54 L 614,68 L 598,94 L 558,100 L 522,94 Z',
      'early-holocene': 'M 522,82 L 546,62 L 574,60 L 580,78 L 556,88 L 528,88 Z',
      present: '',
    },
  },
  {
    id: 'british-irish',
    name: 'British-Irish Ice Sheet',
    hemisphere: 'Northern Hemisphere',
    maxAreaMillionKm2: 0.84,
    presentAreaMillionKm2: 0.0,
    maxThicknessMeters: 1200,
    seaLevelEquivalentM: 2.0,
    description:
      'Covered Scotland, Ireland, Wales, and northern England, coalescing briefly with the Fennoscandian Ice Sheet across the dry North Sea basin.',
    climateImpact:
      'Carved deep Scottish sea lochs, Lake District valleys, and Irish drumlin fields during rapid marine-terminating retreat.',
    modernRemnant: 'Completely melted by ~11,500 years ago (briefly regrew small Highland glaciers during the Younger Dryas).',
    labelPos: { x: 486, y: 98 },
    paths: {
      lgm: 'M 472,106 L 478,92 L 496,82 L 506,94 L 496,110 L 478,112 Z',
      'late-glacial': 'M 480,100 L 488,88 L 498,86 L 500,96 L 488,102 Z',
      'early-holocene': '',
      present: '',
    },
  },
  {
    id: 'patagonian',
    name: 'Patagonian Ice Sheet',
    hemisphere: 'Southern Hemisphere',
    maxAreaMillionKm2: 0.48,
    presentAreaMillionKm2: 0.02,
    maxThicknessMeters: 1800,
    seaLevelEquivalentM: 1.3,
    description:
      'Stretched ~1,800 km along the southern Andes of Chile and Argentina from 38°S to Tierra del Fuego.',
    climateImpact:
      'Provides a crucial Southern Hemisphere paleoclimate archive showing glacial cooling synchronized across both hemispheres.',
    modernRemnant: 'Survives today as the Northern and Southern Patagonian Ice Fields.',
    labelPos: { x: 298, y: 374 },
    paths: {
      lgm: 'M 290,348 L 302,348 L 308,386 L 314,404 L 298,404 L 290,378 Z',
      'late-glacial': 'M 292,356 L 300,356 L 305,386 L 306,398 L 296,398 L 292,378 Z',
      'early-holocene': 'M 294,366 L 300,366 L 302,388 L 295,388 Z',
      present: 'M 295,370 L 299,370 L 300,382 L 295,382 Z',
    },
  },
  {
    id: 'antarctic',
    name: 'Antarctic Ice Sheet',
    hemisphere: 'Southern Hemisphere',
    maxAreaMillionKm2: 16.5,
    presentAreaMillionKm2: 13.8,
    maxThicknessMeters: 4776,
    seaLevelEquivalentM: 58,
    description:
      'Earth’s largest ice sheet. During the LGM it grounded across the Ross and Weddell Sea continental shelves before retreating inland.',
    climateImpact:
      'Contains ~90% of Earth’s present-day glacier ice; EPICA Dome C cores preserve atmospheric CO₂ history back 800,000 years.',
    modernRemnant: 'Covers ~98% of the Antarctic continent today.',
    labelPos: { x: 545, y: 468 },
    paths: {
      lgm: 'M 36,448 L 140,444 L 224,450 L 304,432 L 326,418 L 348,436 L 390,450 L 460,440 L 542,434 L 644,430 L 752,426 L 844,436 L 924,444 L 984,452 L 984,494 L 36,494 Z',
      'late-glacial': 'M 40,452 L 140,448 L 222,454 L 306,438 L 328,422 L 346,440 L 388,456 L 458,444 L 542,438 L 642,434 L 750,430 L 842,440 L 922,448 L 982,456 L 982,494 L 40,494 Z',
      'early-holocene': 'M 42,456 L 140,452 L 220,458 L 308,442 L 330,428 L 346,444 L 388,460 L 458,448 L 542,442 L 640,438 L 748,434 L 840,444 L 920,452 L 980,460 L 980,492 L 42,492 Z',
      present: 'M 46,458 L 140,455 L 220,461 L 310,446 L 332,432 L 348,448 L 392,464 L 460,452 L 542,445 L 640,441 L 748,437 L 840,447 L 920,455 L 976,462 L 976,492 L 46,492 Z',
    },
  },
];
