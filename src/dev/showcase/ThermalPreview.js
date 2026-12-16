import { createThermalPreview } from '../../core/asset_runtime/ThermalVisual.js';

// No timer or second animation loop. When no plume is visible, account for
// elapsed foreground time on the next interaction instead of rendering it.
export function attachThermalPreview(converted, assetId, now = () => performance.now()) {
  if (converted.isDataOnly) return;
  const preview = createThermalPreview({ root: converted.group, assetId });
  if (!preview) return;
  const { durationSec, thresholdC } = preview;
  const warm = preview.kind === 'warm';
  const temperatures = warm ? [5, thresholdC, 32] : [32, thresholdC, 5];
  let elapsedSec, ambientC, state, idleSince, paused;
  function sample() {
    state = preview.sample({ elapsedSec, ambientC });
    idleSince = !paused && !state.effect && state.remainingSec > 0 ? now() : null;
  }
  function settle() {
    if (idleSince != null) elapsedSec += Math.max(0, now() - idleSince) / 1000;
    idleSince = null;
  }
  converted.previewNote = warm ? '温热菜品，环境低于' + thresholdC + '℃ 时可见热气。' :
    '冰凉菜品，环境高于' + thresholdC + '℃ 时可见冷雾。';
  converted.stage = {
    get active() { return Boolean(state.effect); },
    get state() { return state; },
    get status() {
      if (!state.remainingSec) return '已回到常温';
      if (!state.effect) return '温差不足';
      return (warm ? '热气' : '冷雾') + '，剩余 ' + Math.ceil(state.remainingSec) + ' 秒';
    },
    choices: temperatures.map(value => ['环境 ' + value + '℃', () => {
      settle();
      ambientC = value;
      sample();
    }]),
    commands: [
      ['最后十秒', () => { elapsedSec = Math.max(0, durationSec - 10); sample(); }],
      ['到期', () => { elapsedSec = durationSec; sample(); }],
      ['重新上菜', () => { elapsedSec = 0; sample(); }],
    ],
    reset() {
      paused = false;
      elapsedSec = 0;
      ambientC = temperatures[0];
      sample();
    },
    setSuspended(value) {
      settle();
      paused = value;
      sample();
    },
    advance(dt) {
      if (paused || !state.effect) return;
      elapsedSec += dt;
      sample();
    },
  };
  const dispose = converted.dispose;
  converted.dispose = () => { preview.dispose(); dispose(); };
}
