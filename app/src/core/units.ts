export const UNITS = ['KMH', 'MPH', 'KNTS', 'MPS'] as const;
export type Unit = (typeof UNITS)[number];

/** Symbols follow ISO 80000 (kn, not kt or kts). Names are for screen readers. */
export const UNIT_TEXT: Record<Unit, { symbol: string; name: string }> = {
  KMH: { symbol: 'km/h', name: 'kilometres per hour' },
  MPH: { symbol: 'mph', name: 'miles per hour' },
  KNTS: { symbol: 'kn', name: 'knots' },
  MPS: { symbol: 'm/s', name: 'metres per second' },
};

const PER_MPS: Record<Unit, number> = {
  KMH: 3.6,
  MPH: 3600 / 1609.344,
  KNTS: 3600 / 1852,
  MPS: 1,
};

export const convert = (mps: number, unit: Unit) => mps * PER_MPS[unit];

export const nextUnit = (unit: Unit): Unit => UNITS[(UNITS.indexOf(unit) + 1) % UNITS.length];

export const isUnit = (value: unknown): value is Unit => UNITS.includes(value as Unit);

/** What a screen reader says for the button that switches the unit. */
export const switchLabel = (unit: Unit) =>
  `Unit: ${UNIT_TEXT[unit].name}. Switch to ${UNIT_TEXT[nextUnit(unit)].name}`;
