export const habitats = {
  reef: { name: 'Coral Kingdom', color: '#12538b', sand: '#e7b66c' },
  fresh: { name: 'Freshwater Haven', color: '#176b65', sand: '#9a9368' },
  ocean: { name: 'Ocean Wonders', color: '#172e70', sand: '#9189bd' },
} as const;
export type Habitat = keyof typeof habitats;
export const species = {
  finn: {
    name: 'Finn',
    label: 'Clownfish',
    habitat: 'reef',
    speed: 65,
    depth: 0.46,
    food: 'Shrimp',
  },
  bubbles: {
    name: 'Bubblegum',
    label: 'Axolotl (girl)',
    habitat: 'fresh',
    speed: 35,
    depth: 0.72,
    food: 'Worms',
  },
  nola: {
    name: 'Nola',
    label: 'Axolotl (boy)',
    habitat: 'fresh',
    speed: 35,
    depth: 0.72,
    food: 'Worms',
  },
  shelly: {
    name: 'Shelly',
    label: 'Sea turtle',
    habitat: 'ocean',
    speed: 40,
    depth: 0.4,
    food: 'Sea greens',
  },
  inky: { name: 'Inky', label: 'Octopus', habitat: 'reef', speed: 45, depth: 0.65, food: 'Crab' },
  jelly: {
    name: 'Jelly',
    label: 'Jellyfish',
    habitat: 'ocean',
    speed: 25,
    depth: 0.35,
    food: 'Plankton',
  },
  sunny: {
    name: 'Sunny',
    label: 'Seahorse',
    habitat: 'reef',
    speed: 30,
    depth: 0.55,
    food: 'Tiny shrimp',
  },
  cherry: {
    name: 'Cherry',
    label: 'Cherry shrimp',
    habitat: 'fresh',
    speed: 30,
    depth: 0.76,
    food: 'Algae',
  },
  eli: {
    name: 'Eli',
    label: 'Electric eel',
    habitat: 'fresh',
    speed: 55,
    depth: 0.4,
    food: 'Small worms',
  },
} as const;
export type SpeciesId = keyof typeof species;
export const speciesIds = Object.keys(species) as SpeciesId[];
