/** Background animations. Any of them works with any theme. */
export const ANIMATIONS = ['Trails', 'Drift', 'Beams', 'Road', 'Stars', 'Off'] as const;
export type Animation = (typeof ANIMATIONS)[number];

export const isAnimation = (value: unknown): value is Animation => ANIMATIONS.includes(value as Animation);
