import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SpeedEstimator, type Fix } from './estimator';
import { Speedometer, STALE_MS, type Gps, type Problem, type SpeedState } from './speedometer';
import { convert, nextUnit } from './units';

const fix = (seconds: number, speed: number | null, extra: Partial<Fix> = {}): Fix => ({
  latitude: 52.5,
  longitude: 13.4,
  accuracy: 5,
  speed,
  timestamp: seconds * 1000,
  ...extra,
});
const metresNorth = (metres: number) => 52.5 + metres / 111195;

describe('units', () => {
  it('converts from metres per second', () => {
    const mps = 100 / 3.6;
    expect(convert(mps, 'KMH')).toBeCloseTo(100);
    expect(convert(mps, 'MPH')).toBeCloseTo(62.137, 2);
    expect(convert(mps, 'KNTS')).toBeCloseTo(53.996, 2);
    expect(convert(mps, 'MPS')).toBeCloseTo(27.778, 2);
  });
  it('cycles through them all', () => {
    expect(nextUnit('KMH')).toBe('MPH');
    expect(nextUnit('MPH')).toBe('KNTS');
    expect(nextUnit('KNTS')).toBe('MPS');
    expect(nextUnit('MPS')).toBe('KMH');
  });
});

describe('SpeedEstimator', () => {
  it('uses the chip speed and settles on it', () => {
    const e = new SpeedEstimator();
    expect(e.update(fix(0, 20))).toBe(20);
    for (let s = 1; s <= 5; s++) e.update(fix(s, 25));
    expect(e.update(fix(6, 25))).toBeCloseTo(25, 1);
  });
  it('reads zero when parked with GPS drift', () => {
    const e = new SpeedEstimator();
    e.update(fix(0, 5));
    let v: number | null = null;
    for (let s = 1; s <= 8; s++) v = e.update(fix(s, 0.3));
    expect(v).toBe(0);
  });
  it.each([null, -1, NaN])('falls back to position when chip speed is %s', (speed) => {
    const e = new SpeedEstimator();
    expect(e.update(fix(0, speed))).toBeNull();
    let v: number | null = null;
    for (let s = 1; s <= 10; s++) v = e.update(fix(s, speed, { latitude: metresNorth(s * 15) }));
    expect(v).toBeCloseTo(15, 0);
  });
  it('ignores position jitter when parked', () => {
    const e = new SpeedEstimator();
    let v: number | null = null;
    for (let s = 0; s <= 10; s++) v = e.update(fix(s, null, { latitude: metresNorth(s % 2) }));
    expect(v).toBe(0);
  });
  it('drops a single glitch but accepts a sustained change', () => {
    const e = new SpeedEstimator();
    e.update(fix(0, 10));
    expect(e.update(fix(1, 80))).toBe(10);
    expect(e.update(fix(2, 10))).toBeCloseTo(10);
    e.update(fix(3, 80));
    expect(e.update(fix(4, 80))).toBeGreaterThan(50);
  });
  it('ignores very inaccurate and out of order fixes', () => {
    const e = new SpeedEstimator();
    e.update(fix(5, 10));
    expect(e.update(fix(6, 30, { accuracy: 500 }))).toBe(10);
    expect(e.update(fix(4, 30))).toBe(10);
  });
  it('starts over after a long gap', () => {
    const e = new SpeedEstimator();
    e.update(fix(0, 30));
    expect(e.update(fix(60, 2))).toBe(2);
  });
});

describe('Speedometer', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  function setup() {
    const stop = vi.fn();
    let send!: (f: Fix) => void;
    let fail!: (p: Problem) => void;
    const gps: Gps = {
      isAllowed: async () => true,
      watch: async (onFix, onProblem) => ((send = onFix), (fail = onProblem), stop),
    };
    const states: SpeedState[] = [];
    const speedo = new Speedometer(gps, (s) => states.push(s));
    return { speedo, stop, states, send: (f: Fix) => send(f), fail: (p: Problem) => fail(p) };
  }

  it('goes from searching to live, then back when the signal is lost', async () => {
    const t = setup();
    await t.speedo.start();
    t.send(fix(0, 12));
    expect(t.states).toEqual([{ status: 'searching' }, { status: 'live', mps: 12, accuracy: 5 }]);
    vi.advanceTimersByTime(STALE_MS);
    expect(t.states.at(-1)).toEqual({ status: 'searching' });
  });
  it('reports a refusal and releases the GPS', async () => {
    const t = setup();
    await t.speedo.start();
    t.fail('denied');
    expect(t.states.at(-1)).toEqual({ status: 'problem', problem: 'denied' });
    expect(t.stop).toHaveBeenCalledOnce();
  });
  it('releases the GPS when stopped before the prompt is answered', async () => {
    const t = setup();
    const starting = t.speedo.start();
    t.speedo.stop();
    await starting;
    expect(t.stop).toHaveBeenCalledOnce();
    t.send(fix(0, 12));
    expect(t.states.at(-1)).toEqual({ status: 'idle' });
  });
  it('keeps waiting for the answer when the prompt covers the app', async () => {
    const t = setup();
    const starting = t.speedo.start();
    t.speedo.pause();
    await starting;
    t.send(fix(0, 12));
    expect(t.states.at(-1)).toMatchObject({ status: 'live' });
    t.speedo.pause();
    expect(t.states.at(-1)).toEqual({ status: 'idle' });
    expect(t.stop).toHaveBeenCalledOnce();
  });
  it('keeps showing a refusal when the app comes back from the prompt', async () => {
    const t = setup();
    await t.speedo.start();
    t.fail('denied');
    t.speedo.pause();
    expect(t.states.at(-1)).toEqual({ status: 'problem', problem: 'denied' });
  });
});
