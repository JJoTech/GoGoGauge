export interface Fix {
  latitude: number;
  longitude: number;
  /** Metres. */
  accuracy: number | null;
  /** Metres per second from the GPS chip, when it reports one. */
  speed: number | null;
  /** Milliseconds. */
  timestamp: number;
}

const MAX_ACCURACY_M = 100;
const RESET_GAP_S = 5;
/** GPS drift while parked reads as a slow crawl, so anything below this counts as stopped. */
const STOPPED_MPS = 0.5;
const MAX_ACCELERATION = 15;
const SMOOTHING_S = 0.6;
/** Without a chip speed, position is compared over this long to average out jitter. */
const WINDOW_MS = 4000;

export function distance(a: Fix, b: Fix) {
  const rad = Math.PI / 180;
  const dLat = (b.latitude - a.latitude) * rad;
  const dLon = (b.longitude - a.longitude) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Turns raw GPS fixes into a steady speed in metres per second. */
export class SpeedEstimator {
  private value: number | null = null;
  private recent: Fix[] = [];
  private rejectedLast = false;

  reset() {
    this.value = null;
    this.recent = [];
    this.rejectedLast = false;
  }

  /** Returns the current speed, or null until there is enough to go on. */
  update(fix: Fix): number | null {
    if (fix.accuracy !== null && fix.accuracy > MAX_ACCURACY_M) return this.value;

    const previous = this.recent.at(-1);
    let dt = previous ? (fix.timestamp - previous.timestamp) / 1000 : 0;
    if (previous && dt <= 0) return this.value;
    if (dt > RESET_GAP_S) {
      this.reset();
      dt = 0;
    }

    this.recent = [...this.recent.filter((f) => fix.timestamp - f.timestamp <= WINDOW_MS), fix];
    const measured = this.measure(fix);
    if (measured === null) return this.value;
    const raw = measured < STOPPED_MPS ? 0 : measured;

    if (this.value === null) {
      this.value = raw;
      return raw;
    }

    // One impossible jump is a glitch. Two in a row means the vehicle really is that fast.
    const jump = Math.abs(raw - this.value) > MAX_ACCELERATION * dt + 5;
    if (jump && !this.rejectedLast) {
      this.rejectedLast = true;
      return this.value;
    }
    this.rejectedLast = false;

    this.value += (raw - this.value) * (1 - Math.exp(-dt / SMOOTHING_S));
    if (raw === 0 && this.value < STOPPED_MPS) this.value = 0;
    return this.value;
  }

  private measure(fix: Fix): number | null {
    if (fix.speed !== null && Number.isFinite(fix.speed) && fix.speed >= 0) return fix.speed;
    const first = this.recent[0];
    if (!first || first === fix) return null;
    const metres = distance(first, fix);
    const noise = Math.min(fix.accuracy ?? 10, 20) * 0.3;
    return metres < noise ? 0 : metres / ((fix.timestamp - first.timestamp) / 1000);
  }
}
