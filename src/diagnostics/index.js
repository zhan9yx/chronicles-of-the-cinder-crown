/**
 * @file src/diagnostics/index.js
 * Public entry point for WP-00-03 runtime diagnostics & frame telemetry.
 */

export {
  FrameProbe,
  createGlobalFrameProbe,
  computePercentileSorted,
  DEFAULT_FRAME_PROBE_CAPACITY,
  DEFAULT_LONG_FRAME_THRESHOLD_MS,
  GLOBAL_FRAME_PROBE_KEY,
  BUILTIN_SPAN_NAMES,
  SPAN_SAMPLE_KEYS,
} from './FrameProbe.js';
