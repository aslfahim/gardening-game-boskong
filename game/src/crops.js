// Moonpetal Nights — crop catalogue and the lunar calendar.
// Every crop pays off on a different schedule, so the choice is always
// "plant the quick moonpetal now, or save the bed for a slow starpetal
// that blooms on the Full Moon".

export const CROPS = {
  moonpetal: {
    key: 'moonpetal',
    name: 'Moonpetal',
    nights: 2,
    seedCost: 4,
    sell: 12,
    color: '#c9b8ff',
    petal: '#e9e2ff',
    core: '#fff3b0',
    blurb: 'Quick bloom, modest pay.',
  },
  glowberry: {
    key: 'glowberry',
    name: 'Glowberry',
    nights: 3,
    seedCost: 8,
    sell: 24,
    color: '#8ef7c1',
    petal: '#5fe3a0',
    core: '#eafff3',
    blurb: 'Sweet berries, steady gold.',
  },
  starpetal: {
    key: 'starpetal',
    name: 'Starpetal',
    nights: 4,
    seedCost: 14,
    sell: 44,
    color: '#ffd166',
    petal: '#ffe08a',
    core: '#fff6d6',
    blurb: 'Loves the Full Moon.',
  },
  nightmelon: {
    key: 'nightmelon',
    name: 'Nightmelon',
    nights: 5,
    seedCost: 20,
    sell: 78,
    color: '#7dd8ff',
    petal: '#4db8e8',
    core: '#d8f3ff',
    blurb: 'Thirsty, but worth a fortune.',
  },
};

export const CROP_KEYS = Object.keys(CROPS);

/** Growth stages every crop passes through, drawn differently per crop. */
export const STAGES = ['seed', 'sprout', 'bud', 'bloom', 'ripe'];

/** The seven nights of one lunar week. The Full Moon (night 5) is the
 *  payoff night: everything grows 60% faster and starpetals sell double. */
export const MOONS = [
  { name: 'New Moon', short: 'New', mult: 0.7, lit: 0.04 },
  { name: 'Waxing Crescent', short: 'Crescent', mult: 0.9, lit: 0.28 },
  { name: 'First Quarter', short: 'Quarter', mult: 1.0, lit: 0.5 },
  { name: 'Waxing Gibbous', short: 'Gibbous', mult: 1.15, lit: 0.78 },
  { name: 'Full Moon', short: 'Full', mult: 1.6, lit: 1.0 },
  { name: 'Waning Gibbous', short: 'Waning', mult: 1.1, lit: 0.78 },
  { name: 'Last Quarter', short: 'Last Qtr', mult: 0.9, lit: 0.5 },
];

export const SEASON_NIGHTS = 7;
export const START_COINS = 40;
export const START_WATER = 100;
export const WATER_COST = 10;
export const WATER_REFILL = 35;
export const START_SEEDS = { moonpetal: 3, glowberry: 2, starpetal: 1, nightmelon: 1 };
