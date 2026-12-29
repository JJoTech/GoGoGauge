export interface Theme {
  name: string;
  /** Start and end of the background gradient, top left to bottom right. */
  from: string;
  to: string;
  /** Light that sits in the background and that every animation is drawn with. */
  glow: string;
  ink: string;
  /** Text on top of an ink coloured button. */
  onInk: string;
  /** Settings panel. */
  sheet: string;
  dark: boolean;
}

export const THEMES: readonly Theme[] = [
  { name: 'Ember', from: '#ff9266', to: '#f2566f', glow: '#ffd0a1', ink: '#2a0713', onInk: '#ffffff', sheet: '#ffb39a', dark: false },
  { name: 'Graphite', from: '#2c2e36', to: '#15161a', glow: '#8b93a7', ink: '#ffffff', onInk: '#17181c', sheet: '#24262d', dark: true },
  { name: 'Ocean', from: '#0f6b78', to: '#0a2f57', glow: '#5fd0d6', ink: '#ffffff', onInk: '#0a2f57', sheet: '#0d4463', dark: true },
  { name: 'Dusk', from: '#6d3a66', to: '#2b2257', glow: '#f09ab0', ink: '#ffffff', onInk: '#33255a', sheet: '#48305f', dark: true },
  { name: 'Mint', from: '#e0f5ea', to: '#a4d9c8', glow: '#ffffff', ink: '#0c2e2a', onInk: '#ffffff', sheet: '#d3eee2', dark: false },
  { name: 'Paper', from: '#ffffff', to: '#dde1e8', glow: '#aab6cc', ink: '#14161b', onInk: '#ffffff', sheet: '#f4f5f8', dark: false },
];

export const isThemeName = (value: unknown): value is string => THEMES.some((t) => t.name === value);

/** Gradient stops that ease out to nothing, so the light has no visible edge. */
export const soft = (hex: string, opacity: number) =>
  [1, 0.92, 0.71, 0.43, 0.18, 0.04, 0].map((part, i) => `${fade(hex, opacity * part)} ${Math.round((i / 6) * 100)}%`).join(', ');

/** A #rrggbb colour at the given opacity. */
export const fade = (hex: string, opacity: number) =>
  `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')}, ${opacity})`;
