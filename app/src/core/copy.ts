import type { Problem } from './speedometer';

export const PROBLEMS: Record<Problem, { title: string; body: string }> = {
  denied: {
    title: 'No location, no speed',
    body: 'Speed comes from GPS, so location access is needed. It is only used while the app is open.',
  },
  unanswered: {
    title: 'The location prompt did not open',
    body: 'Another app may be drawing over the screen, such as a chat bubble, screen dimmer or blue light filter. Turn it off, then try again.',
  },
  blocked: {
    title: 'Location is blocked',
    body: 'Allow location for this app in your device or browser settings, then try again.',
  },
  imprecise: {
    title: 'Precise location needed',
    body: 'An approximate location is too rough to measure speed. Turn on precise location in settings.',
  },
  off: {
    title: 'Location is switched off',
    body: 'Turn on location for your device, then try again.',
  },
  unsupported: {
    title: 'No GPS here',
    body: 'This browser cannot share a location. Try another browser or device.',
  },
};
