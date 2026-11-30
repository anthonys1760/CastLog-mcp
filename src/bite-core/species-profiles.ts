/**
 * Species profiles ported from castlogappbuild lib/fish-score.ts at main 799442b.
 * The app-only IMAGES map and every require() of a species image are omitted.
 * Scoring uses tempSweetF and lightPref only.
 */

export type SpeciesKey =
  | 'largemouth-bass'
  | 'smallmouth-bass'
  | 'striped-bass'
  | 'white-bass'
  | 'bluegill'
  | 'pumpkinseed'
  | 'redear-sunfish'
  | 'black-crappie'
  | 'white-crappie'
  | 'yellow-perch'
  | 'walleye'
  | 'sauger'
  | 'northern-pike'
  | 'muskellunge'
  | 'chain-pickerel'
  | 'channel-catfish'
  | 'blue-catfish'
  | 'flathead-catfish'
  | 'rainbow-trout'
  | 'brown-trout'
  | 'brook-trout'
  | 'lake-trout'
  | 'cutthroat-trout'
  | 'chinook-salmon'
  | 'coho-salmon'
  | 'atlantic-salmon'
  | 'common-carp'
  | 'freshwater-drum'
  | 'bowfin'
  | 'longnose-gar'
  | 'alligator-gar'
  | 'red-drum'
  | 'spotted-seatrout'
  | 'bluefish';

export type SpeciesArt = {
  gradient: [string, string];
  bodyColor: string;
  accentColor: string;
  pattern: 'solid' | 'vStripes' | 'hStripe' | 'spots' | 'mottled';
  bodyShape: 'chunky' | 'slim' | 'broad' | 'torpedo' | 'whiskered';
};

export type SpeciesProfile = {
  key: SpeciesKey;
  displayName: string;
  latinName: string;
  art: SpeciesArt;
  tempSweetF: [number, number];
  lightPref: 'low' | 'mid' | 'high';
};

export const SPECIES_PROFILES: Record<SpeciesKey, SpeciesProfile> = {
  'largemouth-bass': {
    key: 'largemouth-bass',
    displayName: 'Largemouth bass',
    latinName: 'Micropterus salmoides',
    art: {
      gradient: ['#2C4A2A', '#1A2E18'],
      bodyColor: '#7A9555',
      accentColor: '#3B4F2A',
      pattern: 'hStripe',
      bodyShape: 'chunky',
    },
    tempSweetF: [65, 80],
    lightPref: 'low',
  },
  'smallmouth-bass': {
    key: 'smallmouth-bass',
    displayName: 'Smallmouth bass',
    latinName: 'Micropterus dolomieu',
    art: {
      gradient: ['#5B4A2F', '#2E2415'],
      bodyColor: '#A48854',
      accentColor: '#604928',
      pattern: 'vStripes',
      bodyShape: 'chunky',
    },
    tempSweetF: [60, 72],
    lightPref: 'mid',
  },
  'striped-bass': {
    key: 'striped-bass',
    displayName: 'Striped bass',
    latinName: 'Morone saxatilis',
    art: {
      gradient: ['#3A4A5C', '#1C232E'],
      bodyColor: '#9DA8B5',
      accentColor: '#2A2E36',
      pattern: 'hStripe',
      bodyShape: 'torpedo',
    },
    tempSweetF: [55, 70],
    lightPref: 'low',
  },
  'white-bass': {
    key: 'white-bass',
    displayName: 'White bass',
    latinName: 'Morone chrysops',
    art: {
      gradient: ['#4A5260', '#22272F'],
      bodyColor: '#B8BEC8',
      accentColor: '#3A3F47',
      pattern: 'hStripe',
      bodyShape: 'chunky',
    },
    tempSweetF: [60, 72],
    lightPref: 'mid',
  },
  bluegill: {
    key: 'bluegill',
    displayName: 'Bluegill',
    latinName: 'Lepomis macrochirus',
    art: {
      gradient: ['#2F5970', '#17323F'],
      bodyColor: '#5A8AA6',
      accentColor: '#C98A3F',
      pattern: 'vStripes',
      bodyShape: 'broad',
    },
    tempSweetF: [68, 80],
    lightPref: 'high',
  },
  pumpkinseed: {
    key: 'pumpkinseed',
    displayName: 'Pumpkinseed',
    latinName: 'Lepomis gibbosus',
    art: {
      gradient: ['#5C4220', '#2C2010'],
      bodyColor: '#D89A4A',
      accentColor: '#2A6E80',
      pattern: 'spots',
      bodyShape: 'broad',
    },
    tempSweetF: [68, 78],
    lightPref: 'high',
  },
  'redear-sunfish': {
    key: 'redear-sunfish',
    displayName: 'Redear sunfish',
    latinName: 'Lepomis microlophus',
    art: {
      gradient: ['#4F4030', '#251E16'],
      bodyColor: '#A89060',
      accentColor: '#C04030',
      pattern: 'spots',
      bodyShape: 'broad',
    },
    tempSweetF: [70, 82],
    lightPref: 'high',
  },
  'black-crappie': {
    key: 'black-crappie',
    displayName: 'Black crappie',
    latinName: 'Pomoxis nigromaculatus',
    art: {
      gradient: ['#3A414A', '#1C2029'],
      bodyColor: '#7D8591',
      accentColor: '#2B2F36',
      pattern: 'spots',
      bodyShape: 'broad',
    },
    tempSweetF: [58, 72],
    lightPref: 'low',
  },
  'white-crappie': {
    key: 'white-crappie',
    displayName: 'White crappie',
    latinName: 'Pomoxis annularis',
    art: {
      gradient: ['#454C56', '#22272E'],
      bodyColor: '#9098A2',
      accentColor: '#363B43',
      pattern: 'vStripes',
      bodyShape: 'broad',
    },
    tempSweetF: [60, 74],
    lightPref: 'low',
  },
  'yellow-perch': {
    key: 'yellow-perch',
    displayName: 'Yellow perch',
    latinName: 'Perca flavescens',
    art: {
      gradient: ['#5C4818', '#2A2010'],
      bodyColor: '#E0B040',
      accentColor: '#3A2C10',
      pattern: 'vStripes',
      bodyShape: 'chunky',
    },
    tempSweetF: [55, 70],
    lightPref: 'mid',
  },
  walleye: {
    key: 'walleye',
    displayName: 'Walleye',
    latinName: 'Sander vitreus',
    art: {
      gradient: ['#4F4626', '#252017'],
      bodyColor: '#B0A161',
      accentColor: '#2F2A15',
      pattern: 'mottled',
      bodyShape: 'slim',
    },
    tempSweetF: [55, 70],
    lightPref: 'low',
  },
  sauger: {
    key: 'sauger',
    displayName: 'Sauger',
    latinName: 'Sander canadensis',
    art: {
      gradient: ['#503E22', '#251C13'],
      bodyColor: '#A08858',
      accentColor: '#3A2A18',
      pattern: 'mottled',
      bodyShape: 'slim',
    },
    tempSweetF: [55, 70],
    lightPref: 'low',
  },
  'northern-pike': {
    key: 'northern-pike',
    displayName: 'Northern pike',
    latinName: 'Esox lucius',
    art: {
      gradient: ['#3C4A28', '#1E2416'],
      bodyColor: '#8A9E5D',
      accentColor: '#E0DCA8',
      pattern: 'spots',
      bodyShape: 'torpedo',
    },
    tempSweetF: [55, 72],
    lightPref: 'mid',
  },
  muskellunge: {
    key: 'muskellunge',
    displayName: 'Muskellunge',
    latinName: 'Esox masquinongy',
    art: {
      gradient: ['#3F4A2F', '#1E2418'],
      bodyColor: '#90A06A',
      accentColor: '#2C3320',
      pattern: 'vStripes',
      bodyShape: 'torpedo',
    },
    tempSweetF: [60, 72],
    lightPref: 'mid',
  },
  'chain-pickerel': {
    key: 'chain-pickerel',
    displayName: 'Chain pickerel',
    latinName: 'Esox niger',
    art: {
      gradient: ['#3D4A2A', '#1D2415'],
      bodyColor: '#88985A',
      accentColor: '#1F2614',
      pattern: 'mottled',
      bodyShape: 'torpedo',
    },
    tempSweetF: [55, 70],
    lightPref: 'mid',
  },
  'channel-catfish': {
    key: 'channel-catfish',
    displayName: 'Channel catfish',
    latinName: 'Ictalurus punctatus',
    art: {
      gradient: ['#4A4332', '#24201A'],
      bodyColor: '#8C8065',
      accentColor: '#3A2E20',
      pattern: 'mottled',
      bodyShape: 'whiskered',
    },
    tempSweetF: [70, 85],
    lightPref: 'low',
  },
  'blue-catfish': {
    key: 'blue-catfish',
    displayName: 'Blue catfish',
    latinName: 'Ictalurus furcatus',
    art: {
      gradient: ['#3A4250', '#1B2028'],
      bodyColor: '#8590A0',
      accentColor: '#2A2F38',
      pattern: 'solid',
      bodyShape: 'whiskered',
    },
    tempSweetF: [70, 85],
    lightPref: 'low',
  },
  'flathead-catfish': {
    key: 'flathead-catfish',
    displayName: 'Flathead catfish',
    latinName: 'Pylodictis olivaris',
    art: {
      gradient: ['#4A3E22', '#241E13'],
      bodyColor: '#9C8550',
      accentColor: '#3A2E18',
      pattern: 'mottled',
      bodyShape: 'whiskered',
    },
    tempSweetF: [72, 85],
    lightPref: 'low',
  },
  'rainbow-trout': {
    key: 'rainbow-trout',
    displayName: 'Rainbow trout',
    latinName: 'Oncorhynchus mykiss',
    art: {
      gradient: ['#4A3748', '#26202A'],
      bodyColor: '#9D8FA0',
      accentColor: '#C85F7A',
      pattern: 'hStripe',
      bodyShape: 'torpedo',
    },
    tempSweetF: [50, 62],
    lightPref: 'mid',
  },
  'brown-trout': {
    key: 'brown-trout',
    displayName: 'Brown trout',
    latinName: 'Salmo trutta',
    art: {
      gradient: ['#4A3820', '#241B10'],
      bodyColor: '#A88058',
      accentColor: '#C03020',
      pattern: 'spots',
      bodyShape: 'torpedo',
    },
    tempSweetF: [55, 65],
    lightPref: 'low',
  },
  'brook-trout': {
    key: 'brook-trout',
    displayName: 'Brook trout',
    latinName: 'Salvelinus fontinalis',
    art: {
      gradient: ['#3A2A20', '#1B1410'],
      bodyColor: '#8A6040',
      accentColor: '#E0A030',
      pattern: 'spots',
      bodyShape: 'torpedo',
    },
    tempSweetF: [50, 60],
    lightPref: 'mid',
  },
  'lake-trout': {
    key: 'lake-trout',
    displayName: 'Lake trout',
    latinName: 'Salvelinus namaycush',
    art: {
      gradient: ['#384048', '#1B1F23'],
      bodyColor: '#7C8590',
      accentColor: '#2A2F35',
      pattern: 'spots',
      bodyShape: 'torpedo',
    },
    tempSweetF: [45, 55],
    lightPref: 'low',
  },
  'cutthroat-trout': {
    key: 'cutthroat-trout',
    displayName: 'Cutthroat trout',
    latinName: 'Oncorhynchus clarkii',
    art: {
      gradient: ['#5C4030', '#2C1E18'],
      bodyColor: '#A88060',
      accentColor: '#D04030',
      pattern: 'spots',
      bodyShape: 'torpedo',
    },
    tempSweetF: [50, 60],
    lightPref: 'mid',
  },
  'chinook-salmon': {
    key: 'chinook-salmon',
    displayName: 'Chinook salmon',
    latinName: 'Oncorhynchus tshawytscha',
    art: {
      gradient: ['#3A4250', '#1B2028'],
      bodyColor: '#8898A8',
      accentColor: '#2A2F38',
      pattern: 'spots',
      bodyShape: 'torpedo',
    },
    tempSweetF: [50, 60],
    lightPref: 'low',
  },
  'coho-salmon': {
    key: 'coho-salmon',
    displayName: 'Coho salmon',
    latinName: 'Oncorhynchus kisutch',
    art: {
      gradient: ['#3A4250', '#1B2028'],
      bodyColor: '#90A0B0',
      accentColor: '#A03020',
      pattern: 'spots',
      bodyShape: 'torpedo',
    },
    tempSweetF: [50, 60],
    lightPref: 'low',
  },
  'atlantic-salmon': {
    key: 'atlantic-salmon',
    displayName: 'Atlantic salmon',
    latinName: 'Salmo salar',
    art: {
      gradient: ['#3A4248', '#1B2024'],
      bodyColor: '#909AA4',
      accentColor: '#404548',
      pattern: 'spots',
      bodyShape: 'torpedo',
    },
    tempSweetF: [45, 60],
    lightPref: 'low',
  },
  'common-carp': {
    key: 'common-carp',
    displayName: 'Common carp',
    latinName: 'Cyprinus carpio',
    art: {
      gradient: ['#4F3E22', '#241D13'],
      bodyColor: '#A88848',
      accentColor: '#3A2E18',
      pattern: 'mottled',
      bodyShape: 'broad',
    },
    tempSweetF: [65, 80],
    lightPref: 'mid',
  },
  'freshwater-drum': {
    key: 'freshwater-drum',
    displayName: 'Freshwater drum',
    latinName: 'Aplodinotus grunniens',
    art: {
      gradient: ['#454850', '#22242A'],
      bodyColor: '#9098A0',
      accentColor: '#3A3D45',
      pattern: 'solid',
      bodyShape: 'broad',
    },
    tempSweetF: [65, 80],
    lightPref: 'low',
  },
  bowfin: {
    key: 'bowfin',
    displayName: 'Bowfin',
    latinName: 'Amia calva',
    art: {
      gradient: ['#3A4228', '#1C2014'],
      bodyColor: '#8A9560',
      accentColor: '#2A3018',
      pattern: 'mottled',
      bodyShape: 'torpedo',
    },
    tempSweetF: [70, 85],
    lightPref: 'low',
  },
  'longnose-gar': {
    key: 'longnose-gar',
    displayName: 'Longnose gar',
    latinName: 'Lepisosteus osseus',
    art: {
      gradient: ['#3F3E2E', '#1E1D17'],
      bodyColor: '#888868',
      accentColor: '#2A2918',
      pattern: 'spots',
      bodyShape: 'slim',
    },
    tempSweetF: [70, 85],
    lightPref: 'mid',
  },
  'alligator-gar': {
    key: 'alligator-gar',
    displayName: 'Alligator gar',
    latinName: 'Atractosteus spatula',
    art: {
      gradient: ['#3F3A2A', '#1E1C14'],
      bodyColor: '#909068',
      accentColor: '#2A2618',
      pattern: 'mottled',
      bodyShape: 'slim',
    },
    tempSweetF: [72, 85],
    lightPref: 'mid',
  },
  'red-drum': {
    key: 'red-drum',
    displayName: 'Red drum',
    latinName: 'Sciaenops ocellatus',
    art: {
      gradient: ['#5C2E20', '#2C1810'],
      bodyColor: '#C8704C',
      accentColor: '#202020',
      pattern: 'spots',
      bodyShape: 'chunky',
    },
    tempSweetF: [65, 80],
    lightPref: 'mid',
  },
  'spotted-seatrout': {
    key: 'spotted-seatrout',
    displayName: 'Spotted seatrout',
    latinName: 'Cynoscion nebulosus',
    art: {
      gradient: ['#3A4248', '#1B2024'],
      bodyColor: '#A0A8B0',
      accentColor: '#2A2D32',
      pattern: 'spots',
      bodyShape: 'torpedo',
    },
    tempSweetF: [65, 80],
    lightPref: 'mid',
  },
  bluefish: {
    key: 'bluefish',
    displayName: 'Bluefish',
    latinName: 'Pomatomus saltatrix',
    art: {
      gradient: ['#3A4858', '#1B222A'],
      bodyColor: '#90A0B0',
      accentColor: '#2A323A',
      pattern: 'solid',
      bodyShape: 'torpedo',
    },
    tempSweetF: [60, 75],
    lightPref: 'mid',
  },
};

const SPECIES_NAME_TO_KEY: Record<string, SpeciesKey> = {
  'largemouth bass': 'largemouth-bass',
  'smallmouth bass': 'smallmouth-bass',
  'striped bass': 'striped-bass',
  striper: 'striped-bass',
  'white bass': 'white-bass',
  bluegill: 'bluegill',
  bream: 'bluegill',
  pumpkinseed: 'pumpkinseed',
  'redear sunfish': 'redear-sunfish',
  redear: 'redear-sunfish',
  'black crappie': 'black-crappie',
  'white crappie': 'white-crappie',
  crappie: 'black-crappie',
  'yellow perch': 'yellow-perch',
  perch: 'yellow-perch',
  walleye: 'walleye',
  sauger: 'sauger',
  'northern pike': 'northern-pike',
  pike: 'northern-pike',
  muskellunge: 'muskellunge',
  musky: 'muskellunge',
  muskie: 'muskellunge',
  'chain pickerel': 'chain-pickerel',
  pickerel: 'chain-pickerel',
  'channel catfish': 'channel-catfish',
  catfish: 'channel-catfish',
  'blue catfish': 'blue-catfish',
  'flathead catfish': 'flathead-catfish',
  flathead: 'flathead-catfish',
  'rainbow trout': 'rainbow-trout',
  steelhead: 'rainbow-trout',
  trout: 'rainbow-trout',
  'brown trout': 'brown-trout',
  'brook trout': 'brook-trout',
  'lake trout': 'lake-trout',
  'cutthroat trout': 'cutthroat-trout',
  cutthroat: 'cutthroat-trout',
  'chinook salmon': 'chinook-salmon',
  chinook: 'chinook-salmon',
  king: 'chinook-salmon',
  'coho salmon': 'coho-salmon',
  coho: 'coho-salmon',
  'atlantic salmon': 'atlantic-salmon',
  salmon: 'chinook-salmon',
  'common carp': 'common-carp',
  carp: 'common-carp',
  'freshwater drum': 'freshwater-drum',
  drum: 'freshwater-drum',
  bowfin: 'bowfin',
  'longnose gar': 'longnose-gar',
  gar: 'longnose-gar',
  'alligator gar': 'alligator-gar',
  'red drum': 'red-drum',
  redfish: 'red-drum',
  'spotted seatrout': 'spotted-seatrout',
  seatrout: 'spotted-seatrout',
  'speckled trout': 'spotted-seatrout',
  bluefish: 'bluefish',
};

export function speciesKeyFromName(name: string): SpeciesKey | undefined {
  return SPECIES_NAME_TO_KEY[name.trim().toLowerCase()];
}
