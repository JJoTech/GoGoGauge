import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fade, type Theme } from '../core/themes';
import { FONT } from './constants';

interface Action {
  label: string;
  onPress: () => void;
}

export function Message(props: { theme: Theme; title: string; body?: string; actions: Action[] }) {
  const { theme, title, body, actions } = props;
  return (
    <View style={styles.box}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[styles.title, { color: theme.ink }]}>
        {title}
      </Text>
      {body && (
        <Text maxFontSizeMultiplier={1.4} style={[styles.body, { color: theme.ink }]}>
          {body}
        </Text>
      )}
      <View style={styles.actions}>
        {actions.map(({ label, onPress }, i) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            onPress={onPress}
            style={[styles.button, { backgroundColor: i === 0 ? theme.ink : fade(theme.ink, 0.12) }]}>
            <Text maxFontSizeMultiplier={1.3} style={[styles.label, { color: i === 0 ? theme.onInk : theme.ink }]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%', maxWidth: 420, gap: 14 },
  title: { fontFamily: FONT.bold, fontSize: 44, lineHeight: 48, letterSpacing: -1.4, textAlign: 'center' },
  body: { fontFamily: FONT.medium, fontSize: 18, lineHeight: 26, textAlign: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 8 },
  button: { minHeight: 58, paddingHorizontal: 32, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: FONT.bold, fontSize: 18 },
});
