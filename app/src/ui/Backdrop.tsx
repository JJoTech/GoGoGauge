import { Image, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { soft, type Theme } from '../core/themes';

const GRAIN = require('../../assets/grain.png');
const TILE = 128;

/** The theme's gradient with a soft light in one corner. */
export function Backdrop({ theme }: { theme: Theme }) {
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: theme.to,
          backgroundImage: [
            `radial-gradient(circle farthest-side at 85% 10%, ${soft(theme.glow, 0.34)})`,
            `linear-gradient(160deg, ${theme.from} 0%, ${theme.to} 100%)`,
          ].join(', '),
        },
      ]}
    />
  );
}

/** Film grain. It also hides the banding that screens show in slow gradients. */
export function Grain({ theme }: { theme: Theme }) {
  const { width, height } = useWindowDimensions();
  const opacity = theme.dark ? 0.16 : 0.22;
  if (Platform.OS !== 'android') {
    return (
      <Image
        source={GRAIN}
        resizeMode="repeat"
        accessible={false}
        style={[StyleSheet.absoluteFill, styles.grain, { opacity }]}
      />
    );
  }
  // On Android a repeated image is scaled to the screen's density after tiling, so on many phones it
  // stops short of the right and bottom and leaves a faint edge. Laying the tiles by hand does not.
  const columns = Math.ceil(width / TILE);
  const tiles = columns * Math.ceil(height / TILE);
  return (
    <View style={[StyleSheet.absoluteFill, styles.tiles, { opacity }]}>
      {Array.from({ length: tiles }, (_, i) => (
        <Image
          key={i}
          source={GRAIN}
          accessible={false}
          fadeDuration={0}
          style={[styles.tile, { left: (i % columns) * TILE, top: Math.floor(i / columns) * TILE }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grain: { width: '100%', height: '100%', pointerEvents: 'none' },
  tiles: { overflow: 'hidden', pointerEvents: 'none' },
  tile: { position: 'absolute', width: TILE, height: TILE },
});
