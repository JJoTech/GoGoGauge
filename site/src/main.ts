import { PROBLEMS } from '../../app/src/core/copy';
import { gps } from '../../app/src/core/gps.web';
import { INSTALL_STEPS, installer, platform } from '../../app/src/core/install.web';
import { Speedometer, type SpeedState } from '../../app/src/core/speedometer';
import { webKey } from '../../app/src/core/storage';
import { isThemeName, THEMES } from '../../app/src/core/themes';
import { convert, isUnit, nextUnit, switchLabel, UNIT_TEXT, type Unit } from '../../app/src/core/units';

const get = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const value = get('value');
const unitLabel = get('unit');
const signal = get('signal');
const note = get('note');
const start = get<HTMLButtonElement>('start');
const toggle = get<HTMLButtonElement>('toggle');

const FULL_PACE = 36;
const still = matchMedia('(prefers-reduced-motion: reduce)');

const trails = [...get('trails').children].map((trail, i) => {
  const move = trail.animate(
    { transform: ['translateX(0)', `translateX(calc(-100vw - 100%))`] },
    { duration: 6500 * [1.2, 1.7, 2, 1.1, 1.5][i], iterations: Infinity, delay: i * 350 },
  );
  move.pause();
  return move;
});

function setPace(pace: number) {
  for (const trail of trails) {
    if (pace <= 0 || still.matches) trail.pause();
    else {
      trail.updatePlaybackRate(0.6 + 3 * pace);
      trail.play();
    }
  }
}

// The app reads the same keys, so choices made here carry over.
function read<T>(key: string, valid: (value: unknown) => value is T, fallback: T): T {
  try {
    const saved: unknown = localStorage.getItem(webKey(key));
    return valid(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(webKey(key), value);
  } catch {}
}

let unit: Unit = read('unit', isUnit, 'KMH');
let state: SpeedState = { status: 'idle' };

const speedo = new Speedometer(gps, (next) => {
  state = next;
  draw();
});

function draw() {
  const live = state.status === 'live' ? state : null;
  const running = live !== null || state.status === 'searching';
  const text = live ? String(Math.round(convert(live.mps, unit))) : running ? '  ' : '0';
  value.replaceChildren(
    ...[...text].map((digit) => Object.assign(document.createElement('span'), { textContent: digit })),
  );
  value.toggleAttribute('data-waiting', running && !live);
  get('reading').setAttribute('aria-label', running && !live ? 'Finding GPS' : `${text} ${UNIT_TEXT[unit].name}`);
  unitLabel.textContent = UNIT_TEXT[unit].symbol;
  unitLabel.style.setProperty('--digits', String(text.length));
  toggle.textContent = UNIT_TEXT[unit].symbol;
  toggle.setAttribute('aria-label', switchLabel(unit));
  signal.toggleAttribute('data-live', live !== null);
  start.textContent = running ? 'Stop' : 'Start';

  if (state.status === 'problem') {
    signal.textContent = PROBLEMS[state.problem].title;
    note.textContent = PROBLEMS[state.problem].body;
  } else {
    const accuracy = live?.accuracy;
    signal.textContent = !running ? 'Ready' : accuracy == null ? 'Finding GPS' : `GPS within ${Math.max(1, Math.round(accuracy))} m`;
    note.textContent = '';
  }
  setPace(live ? Math.min(1, live.mps / FULL_PACE) : 0);
}

start.addEventListener('click', () => {
  if (state.status === 'live' || state.status === 'searching') speedo.stop();
  else void speedo.start();
});
toggle.addEventListener('click', () => {
  unit = nextUnit(unit);
  save('unit', unit);
  draw();
});
draw();

const tiles = THEMES.map((theme) => {
  const tile = document.createElement('button');
  tile.setAttribute('role', 'radio');
  const sample = Object.assign(document.createElement('span'), { textContent: '88', ariaHidden: 'true' });
  sample.style.setProperty('--a', theme.from);
  sample.style.setProperty('--b', theme.to);
  sample.style.setProperty('--c', theme.ink);
  tile.append(sample, theme.name);
  tile.addEventListener('click', () => {
    save('theme', theme.name);
    paint(theme.name);
  });
  return tile;
});
get('themes').append(...tiles);

function paint(name: string) {
  THEMES.forEach((theme, i) => {
    tiles[i].setAttribute('aria-checked', String(theme.name === name));
    if (theme.name !== name) return;
    const { style } = document.documentElement;
    style.setProperty('--from', theme.from);
    style.setProperty('--to', theme.to);
    style.setProperty('--glow', theme.glow);
    style.setProperty('--ink', theme.ink);
    style.setProperty('--on-ink', theme.onInk);
    style.setProperty('--grain', theme.dark ? '0.16' : '0.22');
    style.colorScheme = theme.dark ? 'dark' : 'light';
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme.from);
  });
}
paint(read('theme', isThemeName, THEMES[0].name));

const add = get<HTMLButtonElement>('add');
const steps = get('steps');
// iPhones can't open an APK, so the web app is the main choice there.
const addLabel = platform === 'iphone' ? 'Install on iPhone or iPad' : 'Or install the web app';
if (platform === 'iphone') {
  add.className = 'button';
  get('apk').replaceWith(add);
}
function drawInstall() {
  const installed = installer.state() === 'installed';
  add.disabled = installed;
  add.textContent = installed ? 'Web app installed' : addLabel;
  if (installed) steps.textContent = 'Open it from your home screen or app list.';
}
installer.subscribe(drawInstall);
drawInstall();
add.addEventListener('click', async () => {
  steps.textContent = (await installer.prompt()) ? '' : installer.steps;
  drawInstall();
});

const GUIDE = {
  Android: 'Tap Download for Android and open the file. If Android asks, allow installs from your browser.',
  'iPhone and iPad': INSTALL_STEPS.iphone,
  Computer: INSTALL_STEPS.computer,
};
for (const [device, how] of Object.entries(GUIDE)) {
  get('guide').append(
    Object.assign(document.createElement('dt'), { textContent: device }),
    Object.assign(document.createElement('dd'), { textContent: how }),
  );
}

// Saves the app for offline use now, so it is already there when it gets installed.
if (import.meta.env.PROD) {
  addEventListener('load', () => {
    navigator.serviceWorker?.register(`${import.meta.env.BASE_URL}app/sw.js`).catch(() => {});
  });
}
