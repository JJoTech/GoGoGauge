import { useEffect, useRef, type RefObject } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import type { Animation } from '../core/animations';
import { fade, soft } from '../core/themes';
import { NATIVE_DRIVER } from './constants';

const SLOWEST_MS = 6500;
const FASTEST_MS = 1500;
const RESTING_CHECK_MS = 700;
/** How much longer a shape gets along its path at full pace. */
const MOTION_BLUR = 0.6;

interface Props {
  animation: Animation;
  color: string;
  width: number;
  height: number;
  /** 0 is standing still, which lets everything leave the screen and stay away. */
  pace: number;
}

export function Background({ animation, color, width, height, pace }: Props) {
  const latest = useRef(pace);
  useEffect(() => {
    latest.current = pace;
  }, [pace]);
  if (animation === 'Off') return null;
  const { Shape, items } = STYLES[animation];
  return (
    <View style={[StyleSheet.absoluteFill, styles.clip]} aria-hidden>
      {items.map((item, i) => (
        <Shape
          key={`${animation}-${i}-${width}`}
          item={item}
          index={i}
          color={color}
          width={width}
          height={height}
          pace={latest}
        />
      ))}
    </View>
  );
}

interface Item {
  /** Where it sits across its direction of travel, 0 to 1. */
  at: number;
  size: number;
  /** Higher is slower, which reads as further away. */
  drag: number;
  length?: number;
}

interface ShapeProps {
  item: Item;
  index: number;
  color: string;
  width: number;
  height: number;
  pace: RefObject<number>;
}

/**
 * Runs 0 to 1 over and over. Each pass takes its pace at the start, so it drifts instead of jerking.
 * `blur` is how far that pace smears a shape along its path.
 */
function usePasses({ item, index, pace }: ShapeProps) {
  const progress = useRef(new Animated.Value(0)).current;
  const blur = useRef(new Animated.Value(1)).current;
  const { drag } = item;
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const pass = () => {
      if (!active) return;
      progress.setValue(0);
      if (pace.current <= 0) {
        timer = setTimeout(pass, RESTING_CHECK_MS + index * 130);
        return;
      }
      blur.setValue(1 + pace.current * MOTION_BLUR);
      Animated.timing(progress, {
        toValue: 1,
        duration: (SLOWEST_MS + (FASTEST_MS - SLOWEST_MS) * Math.sqrt(pace.current)) * drag,
        easing: Easing.linear,
        useNativeDriver: NATIVE_DRIVER,
      }).start(({ finished }) => finished && pass());
    };
    timer = setTimeout(pass, index * 350);
    return () => {
      active = false;
      clearTimeout(timer);
      progress.stopAnimation();
    };
  }, [blur, drag, index, pace, progress]);
  return {
    progress,
    blur,
    between: (from: number, to: number) => progress.interpolate({ inputRange: [0, 1], outputRange: [from, to] }),
  };
}

const glow = (color: string, opacity: number) => `radial-gradient(ellipse closest-side at 50% 50%, ${soft(color, opacity)})`;

/** A streak of light, out of focus and stretched along its path. */
function Trail(props: ShapeProps) {
  const { item, color, width, height } = props;
  const { between, blur } = usePasses(props);
  const length = width * (item.length ?? 0.5);
  const thickness = Math.max(6, height * item.size * 3);
  const reach = length * MOTION_BLUR * 0.5;
  return (
    <Animated.View
      style={[
        styles.shape,
        {
          top: height * item.at - thickness / 2,
          width: length,
          height: thickness,
          backgroundImage: glow(color, 0.6),
          transform: [{ translateX: between(width + reach, -length - reach) }, { scaleX: blur }],
        },
      ]}
    />
  );
}

/** Large pools of light that cross slowly. */
function Pool(props: ShapeProps) {
  const { item, color, width, height } = props;
  const { between, blur } = usePasses(props);
  const size = Math.max(width, height) * item.size;
  const reach = size * MOTION_BLUR * 0.5;
  return (
    <Animated.View
      style={[
        styles.shape,
        {
          top: height * item.at - size / 2,
          width: size,
          height: size,
          backgroundImage: glow(color, 0.4),
          transform: [{ translateX: between(width + reach, -size - reach) }, { scaleX: blur }],
        },
      ]}
    />
  );
}

function Beam(props: ShapeProps) {
  const { item, color, width, height } = props;
  const { between, blur } = usePasses(props);
  const thickness = Math.max(width, height) * item.size;
  const reach = height * 0.3 + thickness * (1 + MOTION_BLUR * 0.5);
  return (
    <Animated.View
      style={[
        styles.shape,
        {
          top: -height * 0.15,
          width: thickness,
          height: height * 1.3,
          backgroundImage: `linear-gradient(90deg, ${BEAM.map((part, i) => `${fade(color, 0.3 * part)} ${i * 12.5}%`).join(', ')})`,
          transform: [{ translateX: between(width + reach, -reach) }, { rotate: '16deg' }, { scaleX: blur }],
        },
      ]}
    />
  );
}
const BEAM = [0, 0.1, 0.43, 0.85, 1, 0.85, 0.43, 0.1, 0];

/**
 * Lane markings that come out of the distance and pass on both sides, below the speed. Every mark
 * moves up to the place of the next one, so a pass repeats without a visible join.
 */
function Lane(props: ShapeProps) {
  const { color, width, height } = props;
  const { progress, blur } = usePasses(props);
  const length = Math.max(width, height) * 0.3;
  const reach = { x: width * 0.68, y: height * 0.5 + length / 2 };
  const angle = `${Math.atan2(reach.x, reach.y)}rad`;
  return [-1, 1].flatMap((side) =>
    Array.from({ length: MARKS }, (_, mark) => {
      const steps = [0, 0.25, 0.5, 0.75, 1];
      const near = steps.map((step) => nearness((mark + step) / MARKS));
      const follow = (at: (near: number) => number) =>
        progress.interpolate({ inputRange: steps, outputRange: near.map(at) });
      return (
        <Animated.View
          key={`${side}-${mark}`}
          style={[
            styles.shape,
            {
              left: width / 2 - length * 0.06,
              top: height * 0.5 - length / 2,
              width: length * 0.12,
              height: length,
              backgroundImage: glow(color, 0.75),
              opacity: follow((n) => Math.min(1, n * 4)),
              transform: [
                { translateX: follow((n) => side * reach.x * n) },
                { translateY: follow((n) => reach.y * n) },
                { rotate: side < 0 ? angle : `-${angle}` },
                { scale: follow((n) => 0.04 + n) },
                { scaleY: blur },
              ],
            },
          ]}
        />
      );
    }),
  );
}
const MARKS = 7;
/** Perspective: how far along the screen a mark is once it has covered this part of the road. */
const nearness = (travelled: number) => (1 / (1 + 7 * (1 - travelled)) - 1 / 8) / (1 - 1 / 8);

function Star(props: ShapeProps) {
  const { item, color, width, height } = props;
  const { between, blur } = usePasses(props);
  const length = item.size * 5;
  return (
    <Animated.View
      style={[
        styles.shape,
        {
          top: height * item.at,
          width: length,
          height: item.size * 1.6,
          backgroundImage: glow(color, 0.4 + item.size * 0.09),
          transform: [{ translateX: between(width + length, -length * 2) }, { scaleX: blur }],
        },
      ]}
    />
  );
}

const STYLES: Record<Exclude<Animation, 'Off'>, { Shape: (props: ShapeProps) => React.ReactNode; items: Item[] }> = {
  Trails: {
    Shape: Trail,
    items: [
      { at: 0.09, size: 0.004, length: 0.5, drag: 1.2 },
      { at: 0.44, size: 0.012, length: 1.1, drag: 2 },
      { at: 0.21, size: 0.008, length: 0.8, drag: 1.7 },
      { at: 0.76, size: 0.008, length: 0.9, drag: 1.5 },
      { at: 0.33, size: 0.004, length: 0.6, drag: 1 },
      { at: 0.9, size: 0.005, length: 0.7, drag: 1.3 },
      { at: 0.62, size: 0.004, length: 0.5, drag: 1.1 },
    ],
  },
  Drift: {
    Shape: Pool,
    items: [
      { at: 0.25, size: 0.8, drag: 3 },
      { at: 0.8, size: 1, drag: 3.8 },
      { at: 0.5, size: 0.6, drag: 2.5 },
    ],
  },
  Beams: {
    Shape: Beam,
    items: [
      { at: 0, size: 0.3, drag: 2.2 },
      { at: 0, size: 0.12, drag: 1.7 },
      { at: 0, size: 0.45, drag: 2.8 },
    ],
  },
  Road: { Shape: Lane, items: [{ at: 0.5, size: 1, drag: 0.3 }] },
  Stars: {
    Shape: Star,
    items: Array.from({ length: 18 }, (_, i) => ({
      at: ((i * 0.618) % 1) * 0.96 + 0.02,
      size: 2 + (i % 4) * 1.5,
      drag: 2.4 - (i % 4) * 0.4,
    })),
  },
};

const styles = StyleSheet.create({
  clip: { overflow: 'hidden', pointerEvents: 'none' },
  shape: { position: 'absolute' },
});
