import * as Location from 'expo-location';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { gps } from './gps';

vi.mock('expo-location', () => ({
  Accuracy: {},
  getForegroundPermissionsAsync: vi.fn(),
  requestForegroundPermissionsAsync: vi.fn(),
  hasServicesEnabledAsync: async () => true,
  watchPositionAsync: vi.fn(async () => ({ remove() {} })),
}));

const answer = (granted: boolean, accuracy: 'fine' | 'coarse' | 'none') =>
  ({ granted, canAskAgain: true, android: { accuracy } }) as Location.LocationPermissionResponse;
const has = vi.mocked(Location.getForegroundPermissionsAsync);
const asks = vi.mocked(Location.requestForegroundPermissionsAsync);

describe('native GPS', () => {
  beforeEach(() => void vi.clearAllMocks());

  it('does not ask again once precise location is allowed', async () => {
    has.mockResolvedValue(answer(true, 'fine'));
    await gps.watch(vi.fn(), vi.fn());
    expect(asks).not.toHaveBeenCalled();
    expect(Location.watchPositionAsync).toHaveBeenCalledOnce();
  });
  it('asks once for precise location, and does not start by itself without it', async () => {
    has.mockResolvedValue(answer(true, 'coarse'));
    asks.mockResolvedValue(answer(true, 'coarse'));
    const problem = vi.fn();
    await gps.watch(vi.fn(), problem);
    expect(asks).toHaveBeenCalledOnce();
    expect(problem).toHaveBeenCalledWith('imprecise');
    expect(await gps.isAllowed()).toBe(false);
  });
});
