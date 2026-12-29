import { SpeedEstimator, type Fix } from './estimator';

export type Problem =
  /** Refused, but the system will show the prompt again. */
  | 'denied'
  /** The browser could not show its prompt, or it was closed without an answer. */
  | 'unanswered'
  /** Refused for good: only settings can change it. */
  | 'blocked'
  /** Only an approximate location was allowed, which is useless for speed. */
  | 'imprecise'
  /** Location is switched off for the whole device. */
  | 'off'
  | 'unsupported';

export interface Gps {
  /** True when permission is already granted, so starting shows no prompt. */
  isAllowed(): Promise<boolean>;
  /** Asks for permission if needed, then reports fixes until the returned function is called. */
  watch(onFix: (fix: Fix) => void, onProblem: (problem: Problem) => void): Promise<() => void>;
}

export type SpeedState =
  | { status: 'idle' }
  | { status: 'searching' }
  | { status: 'live'; mps: number; accuracy: number | null }
  | { status: 'problem'; problem: Problem };

/** A speed this old is no longer true, so it is taken off the screen. */
export const STALE_MS = 5000;

export class Speedometer {
  private estimator = new SpeedEstimator();
  private stopWatch: (() => void) | null = null;
  private staleTimer: ReturnType<typeof setTimeout> | undefined;
  /** Goes up on every start and stop, so late answers from an earlier run are ignored. */
  private run = 0;

  constructor(
    private gps: Gps,
    private onChange: (state: SpeedState) => void,
  ) {}

  async start() {
    this.end();
    const run = this.run;
    const current = () => run === this.run;
    this.estimator.reset();
    this.onChange({ status: 'searching' });

    const stop = await this.gps.watch(
      (fix) => {
        if (!current()) return;
        const mps = this.estimator.update(fix);
        if (mps === null) return;
        clearTimeout(this.staleTimer);
        this.staleTimer = setTimeout(() => {
          this.estimator.reset();
          this.onChange({ status: 'searching' });
        }, STALE_MS);
        this.onChange({ status: 'live', mps, accuracy: fix.accuracy });
      },
      (problem) => {
        if (!current()) return;
        this.end();
        this.onChange({ status: 'problem', problem });
      },
    );
    if (current()) this.stopWatch = stop;
    else stop();
  }

  /**
   * Releases the GPS when the app leaves the screen. Android's own permission prompt counts as
   * leaving, so an unanswered prompt or a problem is left alone.
   */
  pause() {
    if (this.stopWatch) this.stop();
  }

  stop() {
    this.end();
    this.onChange({ status: 'idle' });
  }

  private end() {
    this.run++;
    clearTimeout(this.staleTimer);
    this.stopWatch?.();
    this.stopWatch = null;
  }
}
