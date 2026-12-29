import AsyncStorage from '@react-native-async-storage/async-storage';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Platform } from 'react-native';

import { gps } from '../core/gps';
import { Speedometer, type SpeedState } from '../core/speedometer';
import { webKey } from '../core/storage';

/** GPS runs only while the app is on screen. */
export function useSpeedometer() {
  const [state, setState] = useState<SpeedState>({ status: 'idle' });
  const speedo = useRef<Speedometer>(null);
  speedo.current ??= new Speedometer(gps, setState);

  useEffect(() => {
    const meter = speedo.current!;
    const resume = async () => {
      if (await gps.isAllowed().catch(() => false)) if (AppState.currentState === 'active') void meter.start();
    };
    void resume();
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'background') meter.pause();
      else if (next === 'active') void resume();
    });
    return () => {
      subscription.remove();
      meter.stop();
    };
  }, []);

  // On from the first speed, so nothing else happens while the permission prompt is open.
  const [awake, setAwake] = useState(false);
  if (state.status === 'live' ? !awake : awake && state.status !== 'searching') setAwake(!awake);
  useEffect(() => {
    if (!awake) return;
    activateKeepAwakeAsync().catch(() => {});
    return () => void deactivateKeepAwake().catch(() => {});
  }, [awake]);

  const start = async () => {
    await speedo.current!.start();
    // Left the app while the prompt was open.
    if (AppState.currentState === 'background') speedo.current!.pause();
  };
  return { state, start: () => void start() };
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => subscription.remove();
  }, []);
  return reduced;
}

const stored = (key: string) => (Platform.OS === 'web' ? webKey(key) : key);
const saved = new Map<string, string | null>();

/** Reads the saved settings. Waiting for this keeps the default look from flashing up at launch. */
export function useSavedSettings(...keys: string[]) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = async (key: string) => saved.set(key, await AsyncStorage.getItem(stored(key)));
    // A setting that can't be read falls back to its default.
    void Promise.allSettled(keys.map(read)).then(() => setReady(true));
  }, []);
  return ready;
}

/** A setting kept on this device between launches. */
export function useSaved<T extends string>(key: string, initial: T, valid: (value: unknown) => value is T) {
  const [value, setValue] = useState(() => {
    const last = saved.get(key);
    return valid(last) ? last : initial;
  });
  const save = (next: T) => {
    setValue(next);
    AsyncStorage.setItem(stored(key), next).catch(() => {});
  };
  return [value, save] as const;
}
