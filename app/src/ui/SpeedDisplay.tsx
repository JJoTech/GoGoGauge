import { StyleSheet, Text, View } from 'react-native';

import type { Theme } from '../core/themes';
import { UNIT_TEXT, type Unit } from '../core/units';
import { FONT } from './constants';

// GoGoNumber's own metrics, as fractions of the font size.
const DIGIT = 0.5;
const CAP = 0.73;
const ASCENT = 1.09;
const LINE = 1.41;
/** Width of km/h, the widest unit, so the number keeps its size when the unit changes. */
const UNIT_WIDTH = 2.7;
const GAP = 8;

interface Props {
  value: number | null;
  unit: Unit;
  theme: Theme;
  /** Free space on each side of the centre of the screen. */
  halfWidth: number;
  halfHeight: number;
}

/** The number is what gets centred. The unit hangs off its right side and takes up no room in the layout. */
export function SpeedDisplay({ value, unit, theme, halfWidth, halfHeight }: Props) {
  const text = value === null ? '  ' : String(value);
  const unitSize = Math.max(15, Math.min(28, halfWidth * 0.088));
  const digits = Math.max(2, text.length);
  const size = Math.min((halfWidth - GAP - unitSize * UNIT_WIDTH) / (digits * DIGIT * 0.5), (halfHeight * 2) / CAP);

  return (
    <View
      accessible
      accessibilityLabel={value === null ? 'Finding GPS' : `${value} ${UNIT_TEXT[unit].name}`}
      style={{ width: size * DIGIT * text.length, height: size * CAP }}>
      {[...text].map((digit, i) =>
        value === null ? (
          <View
            key={i}
            style={[
              styles.blank,
              {
                left: (i + 0.1) * DIGIT * size,
                width: size * DIGIT * 0.8,
                top: size * CAP * 0.47,
                height: size * 0.05,
                backgroundColor: theme.ink,
              },
            ]}
          />
        ) : (
          <Text
            key={i}
            allowFontScaling={false}
            style={{
              position: 'absolute',
              left: i * DIGIT * size,
              width: size * DIGIT,
              top: -(ASCENT - CAP) * size,
              fontFamily: FONT.number,
              fontSize: size,
              lineHeight: size * LINE,
              includeFontPadding: false,
              textAlign: 'center',
              color: theme.ink,
            }}>
            {digit}
          </Text>
        ),
      )}
      <Text
        allowFontScaling={false}
        numberOfLines={1}
        style={{
          // Wider than any unit. In a tight fit Android wraps km/h, which lifts it off its row.
          width: unitSize * 4,
          position: 'absolute',
          left: '100%',
          marginLeft: GAP,
          bottom: -unitSize * 0.24,
          fontFamily: FONT.bold,
          fontSize: unitSize,
          lineHeight: unitSize * 1.25,
          color: theme.ink,
          opacity: 0.8,
        }}>
        {UNIT_TEXT[unit].symbol}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ blank: { position: 'absolute', borderRadius: 99, opacity: 0.35 } });
