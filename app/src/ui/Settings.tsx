import { useEffect, useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import brand from '../../brand.json';
import { ANIMATIONS, type Animation } from '../core/animations';
import { installer } from '../core/install';
import { fade, THEMES, type Theme } from '../core/themes';
import { Backdrop } from './Backdrop';
import { Background } from './Background';
import { FONT } from './constants';

const TILE = { width: 104, height: 52 };
const PREVIEW_PACE = 0.35;
const PRIVACY = `${brand.site}${brand.path}/privacy`;

interface Props {
  visible: boolean;
  theme: Theme;
  animation: Animation;
  wide: boolean;
  reducedMotion: boolean;
  insets: { bottom: number; right: number };
  onTheme: (name: string) => void;
  onAnimation: (animation: Animation) => void;
  onClose: () => void;
}

/** Covers only part of the screen, so changes show behind it straight away. */
export function Settings(props: Props) {
  const { visible, theme, animation, wide, reducedMotion, insets, onTheme, onAnimation, onClose } = props;
  const ink = { color: theme.ink };
  const install = useInstall(visible);
  return (
    <Modal
      visible={visible}
      transparent
      animationType={reducedMotion ? 'none' : 'slide'}
      onRequestClose={onClose}
      supportedOrientations={['portrait', 'landscape']}>
      <Pressable accessibilityLabel="Close settings" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View style={[styles.panel, wide ? styles.side : styles.bottom, { backgroundColor: theme.sheet }]}>
        <ScrollView
          contentContainerStyle={{
            paddingVertical: 18,
            paddingBottom: 16 + insets.bottom,
            paddingRight: wide ? insets.right : 0,
            gap: 10,
          }}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[styles.title, ink]}>
              Settings
            </Text>
            <View style={styles.buttons}>
              {install.available && (
                <Pressable
                  accessibilityRole="button"
                  onPress={install.start}
                  style={[styles.done, { backgroundColor: fade(theme.ink, 0.12) }]}>
                  <Text style={[styles.label, ink]}>Install</Text>
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                onPress={onClose}
                style={[styles.done, { backgroundColor: theme.ink }]}>
                <Text style={[styles.label, { color: theme.onInk }]}>Done</Text>
              </Pressable>
            </View>
          </View>
          {install.steps !== null && (
            <Text accessibilityLiveRegion="polite" style={[styles.note, ink]}>
              {install.steps}
            </Text>
          )}
          <Row label="Theme" theme={theme}>
            {THEMES.map((t) => (
              <Tile key={t.name} label={t.name} selected={t === theme} theme={theme} onPress={() => onTheme(t.name)}>
                <Backdrop theme={t} />
                <Text style={[styles.sample, { color: t.ink }]}>88</Text>
              </Tile>
            ))}
          </Row>
          <Row label="Animation" theme={theme}>
            {ANIMATIONS.map((a) => (
              <Tile key={a} label={a} selected={a === animation} theme={theme} onPress={() => onAnimation(a)}>
                <Backdrop theme={theme} />
                {visible && !reducedMotion && (
                  <Background animation={a} color={theme.glow} pace={PREVIEW_PACE} {...TILE} />
                )}
              </Tile>
            ))}
          </Row>
          {reducedMotion && (
            <Text style={[styles.note, ink]}>Animations are off because your device is set to reduce motion.</Text>
          )}
          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL(PRIVACY).catch(() => {})}
            style={styles.link}>
            <Text style={[styles.linkText, ink]}>Privacy policy</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

/** The Install button, and the written steps for browsers that have no install dialog. */
function useInstall(visible: boolean) {
  const [state, setState] = useState(installer?.state());
  const [showSteps, setShowSteps] = useState(false);
  useEffect(() => installer?.subscribe(() => setState(installer?.state())), []);
  useEffect(() => {
    if (!visible) setShowSteps(false);
  }, [visible]);

  const available = state === 'available';
  return {
    available,
    steps: available && showSteps && installer ? installer.steps : null,
    start: async () => setShowSteps(!(await installer?.prompt())),
  };
}

function Row({ label, theme, children }: { label: string; theme: Theme; children: React.ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={[styles.label, styles.inset, { color: theme.ink }]}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        contentContainerStyle={styles.row}>
        {children}
      </ScrollView>
    </View>
  );
}

interface TileProps {
  label: string;
  selected: boolean;
  theme: Theme;
  onPress: () => void;
  children: React.ReactNode;
}

function Tile({ label, selected, theme, onPress, children }: TileProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      onPress={onPress}
      style={styles.tile}>
      <View style={[styles.frame, { borderColor: selected ? theme.ink : 'transparent' }]}>
        <View style={[styles.picture, { borderColor: fade(theme.ink, 0.14) }]}>{children}</View>
      </View>
      <Text style={[styles.name, { color: theme.ink, fontFamily: selected ? FONT.bold : FONT.medium }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: { position: 'absolute', overflow: 'hidden' },
  bottom: { left: 0, right: 0, bottom: 0, maxHeight: '62%', borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  side: {
    top: 0,
    right: 0,
    bottom: 0,
    width: 400,
    maxWidth: '55%',
    borderTopLeftRadius: 32,
    borderBottomLeftRadius: 32,
  },
  inset: { paddingHorizontal: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  title: { fontFamily: FONT.bold, fontSize: 26, letterSpacing: -0.5 },
  buttons: { flexDirection: 'row', gap: 8 },
  label: { fontFamily: FONT.bold, fontSize: 16 },
  done: { height: 44, paddingHorizontal: 20, borderRadius: 22, justifyContent: 'center' },
  row: { paddingHorizontal: 20, gap: 6 },
  tile: { alignItems: 'center', gap: 4 },
  frame: { padding: 2, borderWidth: 2, borderRadius: 20 },
  picture: {
    ...TILE,
    borderRadius: 15,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sample: { fontFamily: FONT.number, fontSize: 30 },
  name: { fontSize: 14 },
  link: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingHorizontal: 24 },
  linkText: { fontFamily: FONT.medium, fontSize: 14, textDecorationLine: 'underline', opacity: 0.8 },
  note: { fontFamily: FONT.medium, fontSize: 14, lineHeight: 20, paddingHorizontal: 24 },
});
