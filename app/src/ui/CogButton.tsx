import { Pressable, StyleSheet, View } from 'react-native';

import { fade, type Theme } from '../core/themes';

const TEETH = ['0deg', '45deg', '90deg', '135deg'];

export function CogButton({ theme, onPress }: { theme: Theme; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Settings"
      onPress={onPress}
      hitSlop={6}
      style={[styles.button, { backgroundColor: fade(theme.ink, 0.12), borderColor: fade(theme.ink, 0.1) }]}>
      {TEETH.map((rotate) => (
        <View key={rotate} style={[styles.tooth, { transform: [{ rotate }] }]}>
          <View style={[styles.tip, { backgroundColor: theme.ink }]} />
          <View style={[styles.tip, { backgroundColor: theme.ink }]} />
        </View>
      ))}
      <View style={[styles.ring, { borderColor: theme.ink }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  tooth: { position: 'absolute', width: 6, height: 26, justifyContent: 'space-between' },
  tip: { width: 6, height: 6, borderRadius: 2 },
  ring: { position: 'absolute', width: 19, height: 19, borderRadius: 10, borderWidth: 5 },
});
