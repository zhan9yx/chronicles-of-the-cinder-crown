/**
 * @file src/resources/index.js
 * Public barrel for WP-01-08 WKWebView capability probing, reference-counted
 * GPU resource registry, and runtime lifecycle guards.
 */

export {
  RENDER_BUDGET_PRESETS,
  SHADER_QUALITY_PRESETS,
  SOFTWARE_RENDERER_PATTERNS,
  classifySoftwareRenderer,
  detectHostPlatform,
  probeWebGLContext,
  recommendQualityFromCapabilities,
  WebGLCapabilityProfile,
  detectWebGLCapabilityProfile,
  formatCapabilitySummary,
} from './WebGLCapabilityProfile.js';

export {
  OWNER_SHARED,
  OWNER_TITLE,
  KNOWN_LEAKED_SCENE_ROOT_NAMES,
  KNOWN_LEAKED_VEIN_NAME_PREFIXES,
  GPU_RESOURCE_KINDS,
  DISPOSAL_PHASE_ORDER,
  sessionOwnerId,
  normalizeOwnerId,
  isProtectedOwner,
  isSessionOwner,
  isKnownLeakedSceneRoot,
  isMineralVeinMesh,
  GpuResourceRegistry,
  createGpuResourceRegistry,
} from './GpuResourceRegistry.js';

export {
  LIFECYCLE_MODES,
  DEFAULT_RESIZE_DEBOUNCE_MS,
  DEFAULT_BLUR_FPS_CAP,
  LifecycleGuard,
  createLifecycleGuard,
} from './LifecycleGuard.js';
