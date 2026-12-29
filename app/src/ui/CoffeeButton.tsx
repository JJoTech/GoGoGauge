import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { fade, type Theme } from '../core/themes';
import { UNIT_BUTTON } from './UnitButton';

const SIZE = 44;

/** A plain link to the tip page. Nothing from that site is loaded in the app. */
export function CoffeeButton({ theme }: { theme: Theme }) {
  const ink = { backgroundColor: theme.ink };
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Buy me a coffee"
      onPress={() => void Linking.openURL('https://buymeacoffee.com/justjordan').catch(() => {})}
      hitSlop={6}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: fade(theme.ink, pressed ? 0.24 : 0.12), borderColor: fade(theme.ink, 0.1) },
      ]}>
      <View style={styles.steam}>
        <View style={[styles.wisp, ink]} />
        <View style={[styles.wisp, ink]} />
      </View>
      <View>
        <View style={[styles.handle, { borderColor: theme.ink }]} />
        <View style={[styles.cup, ink]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Lines up with the middle of the unit button.
  button: {
    position: 'absolute',
    left: 0,
    bottom: (UNIT_BUTTON.height - SIZE) / 2,
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingRight: 3,
  },
  steam: { flexDirection: 'row', gap: 3 },
  wisp: { width: 2, height: 4, borderRadius: 1 },
  cup: { width: 16, height: 12, borderRadius: 2, borderBottomLeftRadius: 6, borderBottomRightRadius: 6 },
  handle: { position: 'absolute', left: 12, top: 1, width: 9, height: 8, borderRadius: 4, borderWidth: 2 },
});
