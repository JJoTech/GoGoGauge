import { Pressable, StyleSheet, Text } from 'react-native';

import { fade, type Theme } from '../core/themes';
import { nextUnit, switchLabel, UNIT_TEXT, type Unit } from '../core/units';
import { FONT } from './constants';

export const UNIT_BUTTON = { width: 92, height: 58 };

/** Shows the current unit. Each tap moves on to the next one. */
export function UnitButton({ unit, theme, onChange }: { unit: Unit; theme: Theme; onChange: (unit: Unit) => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={switchLabel(unit)}
      onPress={() => onChange(nextUnit(unit))}
      hitSlop={8}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: fade(theme.ink, pressed ? 0.24 : 0.12), borderColor: fade(theme.ink, 0.1) },
      ]}>
      <Text allowFontScaling={false} style={[styles.label, { color: theme.ink }]}>
        {UNIT_TEXT[unit].symbol}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { ...UNIT_BUTTON, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: FONT.bold, fontSize: 18 },
});
