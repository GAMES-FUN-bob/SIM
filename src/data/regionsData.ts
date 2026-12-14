import { SimulationRegionConfig } from '../types/simulation';

export const SIMULATION_REGIONS: SimulationRegionConfig[] = [
  {
    id: 'alpine-valley',
    name: 'Alpine Valley & Cirque Glacier',
    location: 'European Alps / Canadian Rockies',
    shortLabel: 'Alpine Valley',
    description:
      'High-relief granite peaks feed an advancing valley glacier that carves U-shaped troughs, moraines, and proglacial meltwater lakes.',
    seaLevelSensitive: false,
  },
  {
    id: 'laurentide-shield',
    name: 'Laurentide Continental Ice Margin',
    location: 'Hudson Bay / Great Lakes Shield',
    shortLabel: 'Laurentide Ice Sheet',
    description:
      'An immense continental ice wall sweeps south across rolling Precambrian bedrock, damming giant proglacial lakes and boreal spruce forests.',
    seaLevelSensitive: false,
  },
  {
    id: 'beringia-steppe',
    name: 'Beringia Land Bridge & Mammoth Steppe',
    location: 'Alaska – Chukotka Continental Shelf',
    shortLabel: 'Beringia Land Bridge',
    description:
      'As sea level falls up to 125 m during glacial peaks, a vast dry steppe bridge connects Asia and North America; warmer interglacials flood the strait.',
    seaLevelSensitive: true,
  },
  {
    id: 'patagonia-fjord',
    name: 'Patagonian Tidewater Fjord & Icefield',
    location: 'Southern Andes Coastal Fjords',
    shortLabel: 'Patagonian Fjord',
    description:
      'Steep dark volcanic cliffs plunge directly into Southern Ocean waves while calving tidewater glaciers shed tabular icebergs into deep fjords.',
    seaLevelSensitive: true,
  },
];
