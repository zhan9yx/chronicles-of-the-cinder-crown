/**
 * @file src/content/packs/index.js
 * Public barrel for Track C isolated Lazy Asset Pack Registry and Loader.
 */

export {
  defaultManifest,
  validateManifest,
  PackRegistry,
  createPackRegistry,
} from './PackRegistry.js';

export {
  BASE_CLASS_REGISTRY_METHODS,
  PackLoadError,
  AssetPackValidationError,
  registerIntoWorldContentRegistry,
  PackLoader,
  createPackLoader,
} from './PackLoader.js';

// Read-only legacy wrapper proof lookup forwarded for MotionPreview and CLI diagnostics;
// pack registration (`applyPhase2Pack`) remains internal to src/content/packs/**.
export { getProvenLegacyWrappers } from './phase2Wire.js';
