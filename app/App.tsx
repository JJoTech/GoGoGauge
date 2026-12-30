import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Linking, Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { isAnimation } from './src/core/animations';
import { PROBLEMS } from './src/core/copy';
import { fade, isThemeName, THEMES } from './src/core/themes';
import { convert, isUnit } from './src/core/units';
import { Backdrop, Grain } from './src/ui/Backdrop';
import { Background } from './src/ui/Background';
import { CogButton } from './src/ui/CogButton';
import { FONT } from './src/ui/constants';
import { useReducedMotion, useSaved, useSavedSettings, useSpeedometer } from './src/ui/hooks';
import { Message } from './src/ui/Message';
import { Settings } from './src/ui/Settings';
import { SpeedDisplay } from './src/ui/SpeedDisplay';
import { UNIT_BUTTON, UnitButton } from './src/ui/UnitButton';

// Google Play only allows its own billing for tips, so the button and its address are left out of that build.
const CoffeeButton =
  process.env.EXPO_PUBLIC_STORE === 'play'
    ? null
    : (require('./src/ui/CoffeeButton') as typeof import('./src/ui/CoffeeButton')).CoffeeButton;

const FONTS = {
  [FONT.number]: require('./assets/fonts/GoGoNumber.ttf'),
  [FONT.medium]: require('./assets/fonts/GoGoText-Medium.ttf'),
  [FONT.bold]: require('./assets/fonts/GoGoText-Bold.ttf'),
};
const MARGIN = 20;
const STATUS = 24;
/** Metres per second at which the background reaches its limit, about 130 km/h. */
const FULL_PACE = 36;

/** Keeps the background moving behind the settings, so a style can be seen while parked. */
const PREVIEW_PACE = 0.4;

export default function App() {
  const [loaded, failed] = useFonts(FONTS);
  const settingsReady = useSavedSettings('unit', 'theme', 'animation');
  return <SafeAreaProvider>{(loaded || failed) && settingsReady && <Screen />}</SafeAreaProvider>;
}

function Screen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { state, start } = useSpeedometer();
  const [unit, setUnit] = useSaved('unit', 'KMH', isUnit);
  const [themeName, setThemeName] = useSaved('theme', THEMES[0].name, isThemeName);
  const [animation, setAnimation] = useSaved('animation', 'Trails', isAnimation);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const theme = THEMES.find((t) => t.name === themeName) ?? THEMES[0];

  const wide = width > height;
  const padding = {
    paddingTop: insets.top + MARGIN,
    paddingBottom: insets.bottom + MARGIN,
    paddingLeft: insets.left + MARGIN,
    paddingRight: insets.right + MARGIN,
  };
  const mps = state.status === 'live' ? state.mps : null;
  const pace = mps === null ? 0 : Math.min(1, mps / FULL_PACE);
  // Measured from the middle of the screen, so a notch on one side does not push the speed off centre.
  const inset = { x: Math.max(insets.left, insets.right), y: Math.max(insets.top, insets.bottom) };
  const room = {
    halfWidth: width / 2 - inset.x - (wide ? MARGIN * 2 + UNIT_BUTTON.width : MARGIN * 0.75),
    halfHeight: height / 2 - inset.y - MARGIN * 1.5 - (wide ? STATUS : UNIT_BUTTON.height),
  };

  let message = null;
  if (state.status === 'idle') {
    message = <Message theme={theme} title="How fast?" actions={[{ label: 'Start', onPress: start }]} />;
  } else if (state.status === 'problem') {
    const retry = { label: 'Try again', onPress: start };
    const settings = { label: 'Open settings', onPress: () => void Linking.openSettings() };
    const inSettings = Platform.OS !== 'web' && ['blocked', 'imprecise'].includes(state.problem);
    message = <Message theme={theme} {...PROBLEMS[state.problem]} actions={inSettings ? [settings, retry] : [retry]} />;
  }

  const signal =
    state.status === 'searching'
      ? 'Finding GPS'
      : state.status === 'live' && state.accuracy !== null
        ? `GPS within ${Math.max(1, Math.round(state.accuracy))} m`
        : '';

  return (
    <View style={[styles.screen, padding, { backgroundColor: theme.to }]}>
      <Backdrop theme={theme} />
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      {!reducedMotion && (
        <Background
          animation={animation}
          color={theme.glow}
          width={width}
          height={height}
          pace={settingsOpen ? Math.max(pace, PREVIEW_PACE) : pace}
        />
      )}
      <Grain theme={theme} />
      <View style={styles.centre}>
        {message ?? (
          <SpeedDisplay
            value={mps === null ? null : Math.round(convert(mps, unit))}
            unit={unit}
            theme={theme}
            {...room}
          />
        )}
      </View>
      <View style={styles.top}>
        <View style={styles.status}>
          {signal !== '' && (
            <View style={[styles.dot, { backgroundColor: fade(theme.ink, state.status === 'live' ? 1 : 0.35) }]} />
          )}
          <Text maxFontSizeMultiplier={1.2} style={[styles.signal, { color: theme.ink }]}>
            {signal}
          </Text>
        </View>
        <CogButton theme={theme} onPress={() => setSettingsOpen(true)} />
      </View>
      <View style={{ alignItems: wide ? 'flex-end' : 'center' }}>
        {CoffeeButton && <CoffeeButton theme={theme} />}
        <UnitButton unit={unit} theme={theme} onChange={setUnit} />
      </View>
      <Settings
        visible={settingsOpen}
        theme={theme}
        animation={animation}
        wide={wide}
        insets={insets}
        reducedMotion={reducedMotion}
        onTheme={setThemeName}
        onAnimation={setAnimation}
        onClose={() => setSettingsOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'space-between' },
  centre: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: MARGIN },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  status: { height: STATUS, flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  signal: { fontFamily: FONT.medium, fontSize: 15 },
});
