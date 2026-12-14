/**
 * @file src/engine/hybrid/index.js
 * Wave 7 Track A (W7-A) — Route C Hybrid Rendering Core Modules Barrel Export.
 */

export {
  ROUTE_C_POLICY_VERSION,
  RENDER_DOMAINS,
  RENDER_DOMAIN_LIST,
  WHITELISTED_HYBRID_DOMAINS,
  RENDER_DOMAIN_POLICIES,
  isValidRenderDomain,
  getRenderDomainPolicy,
  getObjectRenderDomain,
  tagRenderDomain,
  disposeRenderDomainObject,
  createDisposalRegistry,
  validateMeshByRenderDomain,
} from './RenderDomainPolicy.js';

export {
  CANONICAL_PLAYABLE_RACE_IDS,
  EXPRESSION_STATES,
  EXPRESSION_STATE_LIST,
  EXPRESSION_STATE_ALIASES,
  RACE_FACIAL_PROFILES,
  RACE_FACIAL_ALIASES,
  resolveRaceFacialProfile,
  normalizeExpressionState,
  FacialExpressionRig,
  createFacialExpressionRig,
} from './FacialExpressionLayer3D.js';

export {
  CLOTH_LOD_TIERS,
  CLOTH_ZONE_KINDS,
  buildDefaultBodyCapsules,
  normalizeClothSpecFromHints,
  SoftClothSim,
  createSoftClothAttachment,
  createSoftClothAttachmentsForEntry,
} from './SoftClothAttachment3D.js';

export {
  WATER_BODY_PRESETS,
  createProceduralFlowMapTexture,
  createFlowWaterMaterial,
  createCascadeRibbonMesh,
} from './WaterFlowAndCascadeUpgrade.js';

export {
  WEATHER_PARTICLE_MODES,
  WEATHER_PARTICLE_MODE_LIST,
  REGION_FOG_PRESETS,
  HEIGHT_FOG_GLSL_CHUNK,
  normalizeWeatherParticleMode,
  evaluateAnalyticHeightFog,
  HeightFogAtmosphereController,
  createHeightFogAtmosphereController,
} from './HeightFogAndAtmosphereUpgrade.js';

export {
  ROUTE_C_C7_PACK_IDS,
  C7_EMOTION_TO_CANONICAL_STATE,
  CANONICAL_STATE_TO_C7_EMOTION,
  ROUTE_C_V2_ANCHOR_BONE_MAP,
  RouteCPackAdapter,
  createRouteCPackAdapter,
} from './RouteCPackAdapter.js';
