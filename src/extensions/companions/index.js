/**
 * @file src/extensions/companions/index.js
 * Public entry point for Wave 5 Companions, Mounts, Bardic Music & Implicit Affinity
 * Extension Package (WP-05-07).
 */

export {
  COMPANIONS_FEATURE_ID,
  COMPANIONS_FEATURE_TIER,
  COMPANIONS_FEATURE_DEPENDENCIES,
  CompanionsAndAffinityFeature,
  createFeature,
  verifyAllOpenInstrumentPosesRegistered,
} from './CompanionsAndAffinityFeature.js';

export {
  AFFINITY_BEHAVIOR_SHIFT_EVENT,
  ObservableAffinityBehaviorBridge,
  createObservableAffinityBehaviorBridge,
  assertZeroNumericAffinityLeak,
} from './ObservableAffinityBehaviorBridge.js';

export {
  INSTRUMENT_AUDIO_BUS_ID,
  InstrumentAudioBridge,
  createInstrumentAudioBridge,
} from './InstrumentAudioBridge.js';

export { CompanionsAndAffinityFeature as default } from './CompanionsAndAffinityFeature.js';
