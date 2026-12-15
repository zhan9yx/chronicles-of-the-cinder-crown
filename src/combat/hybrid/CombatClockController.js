const modes = new Set(['REALTIME', 'ACTIVE_PAUSE', 'TURN_BASED']);
const roundMs = 6000;

export class CombatClockController {
  constructor({ mode = 'REALTIME' } = {}) {
    if (!modes.has(mode)) throw new RangeError('Invalid combat mode');
    this.mode = mode;
    this.simMs = 0;
    this.remainder = 0;
  }

  setMode(mode, authorized) {
    if (!modes.has(mode)) return { ok: false, code: 'INVALID_MODE', reasonZh: '未知战斗模式。' };
    if (authorized !== true && mode !== 'REALTIME') {
      return { ok: false, code: 'UNAUTHORIZED', reasonZh: '调整战斗时速需要主机授权。' };
    }
    this.mode = mode;
    return { ok: true, value: mode };
  }

  advance(realDtMs, { planning = false, speed = 1 } = {}) {
    if (!Number.isFinite(realDtMs) || realDtMs < 0 || !Number.isFinite(speed)) {
      throw new RangeError('Invalid clock input');
    }
    const rate = this.mode === 'REALTIME' ? 1 : this.mode === 'ACTIVE_PAUSE' ? (planning ? 0 : 0.05)
      : planning ? 0 : Math.max(1, Math.min(2.5, speed));
    const scaled = realDtMs * rate + this.remainder;
    // Snap only floating point noise at integer boundaries (e.g. 60 steps at 60 Hz).
    const dtMs = Math.floor(scaled + 1e-10);
    const simMs = this.simMs + dtMs;
    if (!Number.isSafeInteger(simMs)) throw new RangeError('Clock overflow');
    const roundsCrossed = Math.floor(simMs / roundMs) - Math.floor(this.simMs / roundMs);
    this.remainder = Math.max(0, scaled - dtMs);
    this.simMs = simMs;
    return { simMs, dtMs, roundsCrossed };
  }

  serialize() {
    const { mode, remainder, simMs } = this;
    return { schemaVersion: 1, data: { mode, remainder, simMs } };
  }

  restore(save) {
    const { mode, remainder, simMs } = save?.data ?? {};
    if (save?.schemaVersion !== 1 || !modes.has(mode) || !Number.isSafeInteger(simMs) || simMs < 0 ||
        !Number.isFinite(remainder) || remainder < 0 || remainder >= 1) {
      throw new TypeError('Invalid combat clock save');
    }
    Object.assign(this, { mode, remainder, simMs });
  }
}
