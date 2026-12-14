/**
 * @file src/features/index.js
 * Public barrel for the Tiered Feature Flag, Registry, and Lazy Loader spine.
 *
 * Contains ZERO static imports of any expansion module in src/systems/** or src/world/**.
 */

export {
  FEATURE_TIERS,
  DEFAULT_FEATURE_FLAGS,
  FeatureFlags,
  createFeatureFlags,
} from './FeatureFlags.js';

export {
  FEATURE_STATES,
  DEFAULT_FEATURE_DEFINITIONS,
  FeatureDependencyError,
  FeatureRegistry,
  createFeatureRegistry,
} from './FeatureRegistry.js';

export {
  FeatureLoadError,
  FeatureLoader,
  createFeatureLoader,
} from './FeatureLoader.js';

export {
  SERIAL_ACTIVATION_STAGES,
  SerialFeatureActivator,
  createSerialFeatureActivator,
} from './SerialFeatureActivator.js';
