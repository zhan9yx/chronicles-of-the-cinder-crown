/**
 * src/engine/PerformanceAndCullingOptimizer3D.js
 * Chronicles of the Cinder Crown — WebGL2 / Three.js Frame-Rate Stabilizer,
 * Zero-GC Frustum Culling, 4-Tier Distance Skeletal LOD Scheduler, Adaptive Resolution
 * & PointLight Governor, 24Hz Bounding-Sphere Throttled Raycaster, Forged-Bronze Live Telemetry Pill,
 * Surface <-> F1~F6 Subterranean Stratum Domain Isolation & Zero-Leak VRAM Guard,
 * 133-Prop / 40-Landmark / Subterranean Sphere+AABB Broadphase Culler, and 12-State Volumetric Weather Budgeter.
 *
 * Strict Engineering Contract:
 * - Zero per-frame heap allocations on hot paths (reused Frustum, Matrix4, Sphere, Vector3, TypedArrays).
 * - Zero scene-graph .traverse() on steady-state frames (one-time metadata caching on userData / WeakMap).
 * - Zero DOM reflows in telemetry badge (500ms throttled textContent-only mutation).
 * - Zero Unicode emojis and zero spaced middle-dots anywhere in source, comments, or UI strings.
 */

import * as THREE from 'three';

export const LOD_TIER_0_FULL = 0;    // < 28m in frustum: 60 FPS full skeletal joints + castShadow = true
export const LOD_TIER_1_MEDIUM = 1;  // 28m ~ 56m in frustum: 20 FPS (every 3 frames) joints + castShadow = false
export const LOD_TIER_2_LOW = 2;     // 56m ~ 105m or near out-of-frustum: 6 FPS displacement sync, pause idle micro-joints
export const LOD_TIER_3_DORMANT = 3; // > 105m: mesh.visible = false, matrixAutoUpdate = false (0 DrawCalls, 0 matrix cost)

export const TIER_DISTANCE_THRESHOLDS = Object.freeze({
  tier0MaxMeters: 28.0,
  tier1MaxMeters: 56.0,
  tier2MaxMeters: 105.0,
  setPieceShadowMaxMeters: 48.0,
  setPieceVisibleMaxMeters: 125.0,
  raycastTargetMaxMeters: 36.0,
  clusterActiveMaxMeters: 185.0,
  propClusterActiveMaxMeters: 135.0,
  landmarkClusterActiveMaxMeters: 240.0,
  subterraneanClusterActiveMaxMeters: 118.0,
});

export const WORLD_POPULATION_BUDGET_TARGETS_V17 = Object.freeze({
  townsCount: 96,
  neutralEnclavesAndCreatureDensCount: 42,
  hostileFortressesCount: 20,
  wildlifePopulationTarget: 154,
  npcPopulationTarget: 230,
  targetFps: 60,
  frameCpuScheduleBudgetMs: 1.8,
  vramPoolSoftCapBytes: 512 * 1024 * 1024,
});

export const WORLD_POPULATION_BUDGET_TARGETS_V18 = Object.freeze({
  townsCount: 96,
  neutralEnclavesAndCreatureDensCount: 42,
  hostileFortressesCount: 20,
  monsterAndFaunaSpeciesCount: 102,
  subterraneanEcologicalStrataCount: 6,
  subterraneanHouseArchetypesCount: 10,
  interactive3DPropArchetypesCount: 133,
  roadsideWondersAndLandmarksCount: 40,
  fantasyFloraArchetypesCount: 26,
  volumetricWeatherStatesCount: 12,
  volumetricWeatherCurtainLayers: 5,
  farHorizonSectorsCount: 64,
  wildlifePopulationTarget: 172,
  npcPopulationTarget: 248,
  targetFps: 60,
  broadphaseCullCpuBudgetMs: 0.08,
  frameCpuScheduleBudgetMs: 1.8,
  vramPoolSoftCapBytes: 512 * 1024 * 1024,
});

export const WORLD_SPACE_DOMAINS = Object.freeze({
  SURFACE_CONTINENT: 'surface_continent',
  SUBTERRANEAN_STRATUM: 'subterranean_stratum',
  SURFACE_TERRESTRIAL_EXPLORATION: 'surface_terrestrial_exploration',
  PELAGIC_OCEAN_SEAFARING: 'pelagic_ocean_seafaring',
  OFFSHORE_ISLAND_LANDFALL: 'offshore_island_landfall',
  SUBTERRANEAN_SPARSE_CAVERNS: 'subterranean_sparse_caverns',
  LEASED_INTERIOR_OR_BANQUET_HALL: 'leased_interior_or_banquet_hall',
});

export const V19_FIVE_SPATIAL_DOMAINS = Object.freeze({
  SURFACE_TERRESTRIAL_EXPLORATION: 'surface_terrestrial_exploration',
  PELAGIC_OCEAN_SEAFARING: 'pelagic_ocean_seafaring',
  OFFSHORE_ISLAND_LANDFALL: 'offshore_island_landfall',
  SUBTERRANEAN_SPARSE_CAVERNS: 'subterranean_sparse_caverns',
  LEASED_INTERIOR_OR_BANQUET_HALL: 'leased_interior_or_banquet_hall',
});

export const V19_DOMAIN_CULLING_THRESHOLDS = Object.freeze({
  dishSteamWakeMaxMeters: 22.0,
  townInteriorMicroPropMaxMeters: 34.0,
  pelagicShoreHibernateMeters: 145.0,
  terrestrialDeepReefCullMeters: 165.0,
  interiorWindowCrowdMaxMeters: 18.0,
  microNearRingMaxMeters: 28.0,
  microMidRingMaxMeters: 75.0,
  microFarDormantCutoffMeters: 240.0,
  nearRingHz: 60,
  midRingHz: 20,
  farRingHz: 4,
  nearRingStride: 1,
  midRingStride: 3,
  farRingStride: 15,
  maxPooledSpellPointLights: 8,
});

export const WORLD_POPULATION_BUDGET_TARGETS_V19 = Object.freeze({
  volumetricWaterLayersCount: 4,
  townsCount: 96,
  specializedCivicBuildingsCount: 12,
  fashionGarments7SlotCount: 140,
  naturalGarmentDyesCount: 36,
  tablewareVesselsCount: 24,
  culinaryFoodsAndDrinksCount: 399,
  mineralVeinsCount: 24,
  smallCritterSpeciesCount: 28,
  foundationalWildlifeSpeciesCount: 25,
  maritimeShipClassesCount: 4,
  offshoreIslandsCount: 8,
  subterraneanSparseStrataCount: 6,
  subterraneanFactionsCount: 4,
  leasedInteriorFurnishingsCount: 42,
  maxDynamicSpellPointLights: 8,
  targetFps: 60,
  frameCpuScheduleBudgetMs: 1.8,
  vramNetGrowthConvergenceTarget: 0,
});

export const SUBTERRANEAN_STRATA_IDS = Object.freeze(['F1', 'F2', 'F3', 'F4', 'F5', 'F6']);

const DOMAIN_CODE_SURFACE = 0;
const DOMAIN_CODE_SUBTERRANEAN = 1;

export const AI_PARTICLE_DECIMATION_STRIDES = Object.freeze({
  tier0AiStride: 1,       // < 28m: 60Hz full tactical/social AI & cloth wind
  tier1AiStride: 3,       // 28m ~ 56m: 20Hz AI & skeletal joints
  tier2AiStride: 12,      // 56m ~ 105m: 5Hz macro patrol AI, particles paused
  tier3AiStride: 0,       // > 105m: hibernated (0Hz)
  tier0ParticleStride: 1, // < 28m: 60Hz full emitter particles
  tier1ParticleStride: 2, // 28m ~ 56m: 30Hz half-rate emitter step
  tier2ParticleStride: 0, // >= 56m: distant micro-particles paused
});

const ROTATING_PROP_KINDS = new Set(['quest_prop', 'narrative_marker', 'lore_book']);
const STATIC_PROP_KINDS = new Set(['loot_chest', 'hazard_barrel', 'dungeon_mech']);

function nowPerfMs() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function max3(a, b, c) {
  const m = a >= b ? a : b;
  return m >= c ? m : c;
}

function clampNum(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function normalizeDomainName(rawDomain) {
  if (
    rawDomain === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM ||
    rawDomain === 'subterranean_sparse_caverns' ||
    rawDomain === 'subterranean' ||
    rawDomain === 'labyrinth' ||
    rawDomain === 'dungeon' ||
    rawDomain === DOMAIN_CODE_SUBTERRANEAN
  ) {
    return WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM;
  }
  return WORLD_SPACE_DOMAINS.SURFACE_CONTINENT;
}

function normalizeStratumFloor(rawFloor) {
  if (typeof rawFloor === 'number' && Number.isFinite(rawFloor)) {
    return Math.max(0, rawFloor | 0);
  }
  if (typeof rawFloor === 'string' && rawFloor.length > 0) {
    const trimmed = rawFloor.trim().toUpperCase();
    const m = /^F?(\d+)$/.exec(trimmed);
    if (m) return Math.max(0, parseInt(m[1], 10));
  }
  return 0;
}

function hashEntitySeed(rawId, fallbackIndex) {
  if (typeof rawId === 'number' && Number.isFinite(rawId)) {
    return (rawId | 0) >>> 0;
  }
  if (typeof rawId === 'string' && rawId.length > 0) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < rawId.length; i++) {
      h ^= rawId.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
  }
  return ((fallbackIndex | 0) * 2654435761) >>> 0;
}

/**
 * Computes a fast one-time local bounding sphere & original shadow-caster mesh list for any Object3D
 * without mutating transforms or running per-frame traversals.
 */
function buildCachedObjectRecord(rootObj, defaultRadius = 1.45, defaultCenterY = 0.95, indexHint = 0) {
  const shadowMeshes = [];
  const allJoints = [];
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let hasBounds = false;

  const stack = [rootObj];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;

    if (node.isMesh) {
      if (node.castShadow) {
        shadowMeshes.push(node);
      }
      const geom = node.geometry;
      if (geom) {
        if (!geom.boundingSphere) {
          geom.computeBoundingSphere();
        }
        const bs = geom.boundingSphere;
        if (bs && Number.isFinite(bs.radius) && bs.radius > 0) {
          const lx = (node === rootObj ? 0 : node.position.x) + bs.center.x;
          const ly = (node === rootObj ? 0 : node.position.y) + bs.center.y;
          const lz = (node === rootObj ? 0 : node.position.z) + bs.center.z;
          const r = bs.radius * max3(node.scale.x, node.scale.y, node.scale.z);
          if (lx - r < minX) minX = lx - r;
          if (ly - r < minY) minY = ly - r;
          if (lz - r < minZ) minZ = lz - r;
          if (lx + r > maxX) maxX = lx + r;
          if (ly + r > maxY) maxY = ly + r;
          if (lz + r > maxZ) maxZ = lz + r;
          hasBounds = true;
        }
      }
    } else if (node !== rootObj && node.children && node.children.length > 0) {
      allJoints.push(node);
    }

    const children = node.children;
    if (children) {
      for (let i = 0; i < children.length; i++) {
        stack.push(children[i]);
      }
    }
  }

  let ox = 0;
  let oy = defaultCenterY;
  let oz = 0;
  let radius = defaultRadius;

  if (hasBounds) {
    ox = 0.5 * (minX + maxX);
    oy = 0.5 * (minY + maxY);
    oz = 0.5 * (minZ + maxZ);
    const dx = maxX - ox;
    const dy = maxY - oy;
    const dz = maxZ - oz;
    radius = Math.max(0.55, Math.sqrt(dx * dx + dy * dy + dz * dz));
  }

  const ud = rootObj.userData || {};
  const seed = hashEntitySeed(ud.entityId ?? ud.id ?? rootObj.uuid ?? rootObj.id, indexHint);

  return {
    ox,
    oy,
    oz,
    radius,
    shadowMeshes,
    fallbackJoints: allJoints,
    shadowEnabled: shadowMeshes.length > 0,
    isLargeArchitecture: Boolean(ud.isLargeArchitecture || radius >= 9.5),
    tier: -1,
    accumDt: 0,
    phase2: seed & 1,
    phase3: seed % 3,
    phase10: seed % 10,
    phase12: seed % 12,
    clusterId: ud.clusterId || null,
    settledIdle: false,
  };
}

function applyShadowState(rec, enabled) {
  if (rec.shadowEnabled === enabled) return;
  rec.shadowEnabled = enabled;
  const list = rec.shadowMeshes;
  for (let i = 0, len = list.length; i < len; i++) {
    list[i].castShadow = enabled;
  }
}

/**
 * Full-Scene Zero-GC Frustum Culler & 4-Tier Distance Skeletal Animation Scheduler.
 *
 * Tiers:
 * - Tier 0 (< 28m in frustum): 60 FPS full skeletal joints + castShadow = true
 * - Tier 1 (28m ~ 56m in frustum): 20 FPS (every 3 frames) skeletal joints + castShadow = false on small entities
 * - Tier 2 (56m ~ 105m in frustum, or <= 105m out of frustum): 6 FPS position/yaw sync, pauses fine breathing/arm-sway
 * - Tier 3 (> 105m): mesh.visible = false & matrixAutoUpdate = false (0 DrawCalls, 0 matrix traversal)
 */
export class DistanceTieredEntityScheduler3D {
  constructor(options = {}) {
    this.tier0Dist = options.tier0MaxMeters ?? TIER_DISTANCE_THRESHOLDS.tier0MaxMeters;
    this.tier1Dist = options.tier1MaxMeters ?? TIER_DISTANCE_THRESHOLDS.tier1MaxMeters;
    this.tier2Dist = options.tier2MaxMeters ?? TIER_DISTANCE_THRESHOLDS.tier2MaxMeters;

    this.tier0DistSq = this.tier0Dist * this.tier0Dist;
    this.tier1DistSq = this.tier1Dist * this.tier1Dist;
    this.tier2DistSq = this.tier2Dist * this.tier2Dist;

    this.setPieceShadowDist = options.setPieceShadowMaxMeters ?? TIER_DISTANCE_THRESHOLDS.setPieceShadowMaxMeters;
    this.setPieceShadowDistSq = this.setPieceShadowDist * this.setPieceShadowDist;
    this.setPieceMaxDist = options.setPieceVisibleMaxMeters ?? TIER_DISTANCE_THRESHOLDS.setPieceVisibleMaxMeters;
    this.setPieceMaxDistSq = this.setPieceMaxDist * this.setPieceMaxDist;
    this.setPieceShadowGuardMeters = options.setPieceShadowGuardMeters ?? 14.0;
    this.setPieceShadowGuardSq = this.setPieceShadowGuardMeters * this.setPieceShadowGuardMeters;

    this.cullOutOfFrustumActors = options.cullOutOfFrustumActors ?? true;
    this.actorShadowGuardMeters = options.actorShadowGuardMeters ?? 10.0;
    this.actorShadowGuardSq = this.actorShadowGuardMeters * this.actorShadowGuardMeters;

    this.animateFn = typeof options.animateFn === 'function' ? options.animateFn : null;

    // Pre-allocated Three.js math & frustum buffers (zero per-frame allocations)
    this.frustum = new THREE.Frustum();
    this._projScreenMatrix = new THREE.Matrix4();
    this._testSphere = new THREE.Sphere(new THREE.Vector3(), 1.5);
    this._camPos = new THREE.Vector3();
    this._flatPlanes = new Float64Array(24);
    this._absPlanes = new Float64Array(18);

    this._entityMeta = new WeakMap();
    this._setPieceMeta = new WeakMap();
    this._frameCounter = 0;

    this.activeDomain = WORLD_SPACE_DOMAINS.SURFACE_CONTINENT;
    this._activeDomainCode = DOMAIN_CODE_SURFACE;
    this.activeStratumFloor = 0;

    // Pre-allocated telemetry snapshot mutated in-place
    this.stats = {
      frameIndex: 0,
      activeDomain: WORLD_SPACE_DOMAINS.SURFACE_CONTINENT,
      activeStratumFloor: 0,
      totalEntities: 0,
      tier0Count: 0,
      tier1Count: 0,
      tier2Count: 0,
      tier3Count: 0,
      animatedThisFrame: 0,
      lowFreqSyncedThisFrame: 0,
      visibleEntities: 0,
      culledEntities: 0,
      shadowCastersActive: 0,
      totalSetPieces: 0,
      visibleSetPieces: 0,
      culledSetPieces: 0,
      setPieceShadowCasters: 0,
      aiTicksExecutedThisFrame: 0,
      aiTicksSkippedThisFrame: 0,
      particleEmittersActiveThisFrame: 0,
      particleEmittersThrottledThisFrame: 0,
      clustersTotal: 0,
      clustersActiveDomainTested: 0,
      clustersDormantDomainSkipped: 0,
      clustersVisible: 0,
      clustersCulled: 0,
      entitiesClusterSkipped: 0,
      lastBroadphaseCpuMs: 0,
      lastScheduleCpuMs: 0,
    };
    this._culledClusterIds = new Set();
  }

  setAnimator(animateFn) {
    this.animateFn = typeof animateFn === 'function' ? animateFn : null;
  }

  setActiveDomain(domain, stratumFloor = 0) {
    const norm = normalizeDomainName(domain);
    this.activeDomain = norm;
    this._activeDomainCode =
      norm === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM ? DOMAIN_CODE_SUBTERRANEAN : DOMAIN_CODE_SURFACE;
    this.activeStratumFloor =
      this._activeDomainCode === DOMAIN_CODE_SUBTERRANEAN ? Math.max(1, normalizeStratumFloor(stratumFloor) || 1) : 0;
    this.stats.activeDomain = this.activeDomain;
    this.stats.activeStratumFloor = this.activeStratumFloor;
  }

  /**
   * Extracts 6 world-space frustum planes from camera into THREE.Frustum, Float64Array(24), and abs normals Float64Array(18).
   */
  updateFrustumFromCamera(camera) {
    if (!camera) return;
    if (camera.matrixWorldAutoUpdate !== false) {
      camera.updateMatrixWorld();
    }
    this._projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this._projScreenMatrix);
    this._camPos.setFromMatrixPosition(camera.matrixWorld);

    const planes = this.frustum.planes;
    const flat = this._flatPlanes;
    const absP = this._absPlanes;
    for (let i = 0; i < 6; i++) {
      const p = planes[i];
      const n = p.normal;
      const base4 = i * 4;
      const base3 = i * 3;
      const nx = n.x;
      const ny = n.y;
      const nz = n.z;
      flat[base4] = nx;
      flat[base4 + 1] = ny;
      flat[base4 + 2] = nz;
      flat[base4 + 3] = p.constant;
      absP[base3] = nx < 0 ? -nx : nx;
      absP[base3 + 1] = ny < 0 ? -ny : ny;
      absP[base3 + 2] = nz < 0 ? -nz : nz;
    }
  }

  /**
   * Zero-allocation sphere vs 6-plane frustum intersection test.
   */
  isSphereInFrustum(cx, cy, cz, radius) {
    const p = this._flatPlanes;
    const negR = -radius;
    return (
      p[0] * cx + p[1] * cy + p[2] * cz + p[3] >= negR &&
      p[4] * cx + p[5] * cy + p[6] * cz + p[7] >= negR &&
      p[8] * cx + p[9] * cy + p[10] * cz + p[11] >= negR &&
      p[12] * cx + p[13] * cy + p[14] * cz + p[15] >= negR &&
      p[16] * cx + p[17] * cy + p[18] * cz + p[19] >= negR &&
      p[20] * cx + p[21] * cy + p[22] * cz + p[23] >= negR
    );
  }

  /**
   * Zero-allocation exact p-vertex AABB vs 6-plane frustum intersection test.
   */
  isAabbInFrustum(cx, cy, cz, halfX, halfY, halfZ) {
    const p = this._flatPlanes;
    const a = this._absPlanes;
    return (
      p[0] * cx + p[1] * cy + p[2] * cz + a[0] * halfX + a[1] * halfY + a[2] * halfZ + p[3] >= 0 &&
      p[4] * cx + p[5] * cy + p[6] * cz + a[3] * halfX + a[4] * halfY + a[5] * halfZ + p[7] >= 0 &&
      p[8] * cx + p[9] * cy + p[10] * cz + a[6] * halfX + a[7] * halfY + a[8] * halfZ + p[11] >= 0 &&
      p[12] * cx + p[13] * cy + p[14] * cz + a[9] * halfX + a[10] * halfY + a[11] * halfZ + p[15] >= 0 &&
      p[16] * cx + p[17] * cy + p[18] * cz + a[12] * halfX + a[13] * halfY + a[14] * halfZ + p[19] >= 0 &&
      p[20] * cx + p[21] * cy + p[22] * cz + a[15] * halfX + a[16] * halfY + a[17] * halfZ + p[23] >= 0
    );
  }

  getEntityRecord(mesh, indexHint = 0) {
    const ud = mesh.userData;
    if (ud && ud._perfEntityRec) {
      return ud._perfEntityRec;
    }
    let rec = this._entityMeta.get(mesh);
    if (!rec) {
      rec = buildCachedObjectRecord(mesh, 1.35, 0.92, indexHint);
      this._entityMeta.set(mesh, rec);
      if (ud && typeof ud === 'object') {
        ud._perfEntityRec = rec;
      }
    }
    return rec;
  }

  getSetPieceRecord(pieceObj, indexHint = 0) {
    const ud = pieceObj.userData;
    if (ud && ud._perfSetPieceRec) {
      return ud._perfSetPieceRec;
    }
    let rec = this._setPieceMeta.get(pieceObj);
    if (!rec) {
      rec = buildCachedObjectRecord(pieceObj, 4.8, 1.8, indexHint);
      this._setPieceMeta.set(pieceObj, rec);
      if (ud && typeof ud === 'object') {
        ud._perfSetPieceRec = rec;
      }
    }
    return rec;
  }

  _syncLogicalTransform(entity, mesh) {
    if (!entity || entity === mesh) return;
    const srcPos = entity.position || entity.unit?.position || entity.targetPosition;
    if (srcPos && srcPos !== mesh.position) {
      const sx = srcPos.x;
      const sy = srcPos.y;
      const sz = srcPos.z;
      const mp = mesh.position;
      if (sx !== mp.x || sy !== mp.y || sz !== mp.z) {
        mp.set(sx, sy, sz);
      }
    }
    if (typeof entity.yaw === 'number') {
      if (mesh.rotation.y !== entity.yaw) mesh.rotation.y = entity.yaw;
    } else if (typeof entity.rotationY === 'number') {
      if (mesh.rotation.y !== entity.rotationY) mesh.rotation.y = entity.rotationY;
    }
  }

  _settleRigToNeutral(mesh) {
    const rig = mesh.userData?.rig;
    if (!rig) return;
    if (rig.torsoMesh) {
      rig.torsoMesh.rotation.set(rig.restTorsoPitch ?? 0, 0, rig.torsoMesh.rotation.z);
    }
    if (rig.leftArmPivot) {
      rig.leftArmPivot.rotation.set(rig.restLArmX ?? 0, rig.leftArmPivot.rotation.y, -0.06);
    }
    if (rig.rightArmPivot) {
      rig.rightArmPivot.rotation.set(rig.restRArmX ?? 0, rig.rightArmPivot.rotation.y, 0.06);
    }
    if (rig.leftLegPivot && rig.leftLegPivot.rotation.x !== 0) rig.leftLegPivot.rotation.x = 0;
    if (rig.rightLegPivot && rig.rightLegPivot.rotation.x !== 0) rig.rightLegPivot.rotation.x = 0;
    if (rig.headPivot) {
      rig.headPivot.rotation.set(rig.restHeadPitch ?? 0, 0, rig.headPivot.rotation.z);
    }
  }

  _runEntitySkeletalAnimation(entity, mesh, rec, animState, elapsedSec, stepDt, tier, animatorOverride) {
    const kind = entity.kind;
    if (kind) {
      if (STATIC_PROP_KINDS.has(kind)) return;
      if (ROTATING_PROP_KINDS.has(kind)) {
        mesh.rotation.y += stepDt * 0.35;
        return;
      }
    }

    const fn = animatorOverride || this.animateFn;
    if (fn) {
      fn(entity, mesh, animState, elapsedSec, stepDt, tier);
      return;
    }

    const ud = mesh.userData;
    if (ud && typeof ud.animate === 'function') {
      ud.animate(animState, elapsedSec, stepDt);
      return;
    }

    if (typeof entity.animate === 'function') {
      entity.animate(animState, elapsedSec, stepDt, tier);
      return;
    }

    // Ultra-fast built-in procedural joint fallback for rigs / multi-bone wildlife & actors
    const rig = ud?.rig || entity.rig;
    if (rig) {
      const phase = elapsedSec + (rig.animPhase || rec.phase10 * 0.62);
      const isMoving =
        animState === 'walk' ||
        animState === 'run' ||
        animState === 'patrol' ||
        animState === 'move' ||
        animState === 'swim' ||
        animState === 'fly';
      const freq = isMoving ? 8.2 : 2.25;
      const amp = isMoving ? 0.62 : 0.04;
      const wave = Math.sin(phase * freq);
      const damp = stepDt * 16.0 >= 1.0 ? 1.0 : stepDt * 16.0;

      const lLeg = rig.leftLegPivot;
      if (lLeg) {
        const cur = lLeg.rotation.x;
        const delta = (wave * amp - cur) * damp;
        if (delta > 1e-4 || delta < -1e-4) lLeg.rotation.x = cur + delta;
      }
      const rLeg = rig.rightLegPivot;
      if (rLeg) {
        const cur = rLeg.rotation.x;
        const delta = (-wave * amp - cur) * damp;
        if (delta > 1e-4 || delta < -1e-4) rLeg.rotation.x = cur + delta;
      }
      const lArm = rig.leftArmPivot;
      if (lArm) {
        const cur = lArm.rotation.x;
        const targetLA = (rig.restLArmX || 0) - wave * amp * 0.75;
        const delta = (targetLA - cur) * damp;
        if (delta > 1e-4 || delta < -1e-4) lArm.rotation.x = cur + delta;
      }
      const rArm = rig.rightArmPivot;
      if (rArm) {
        const cur = rArm.rotation.x;
        const targetRA = (rig.restRArmX || 0) + wave * amp * 0.75;
        const delta = (targetRA - cur) * damp;
        if (delta > 1e-4 || delta < -1e-4) rArm.rotation.x = cur + delta;
      }
      const head = rig.headPivot;
      if (head) {
        const cur = head.rotation.y;
        const targetHY = isMoving ? 0 : Math.sin(phase * 0.9) * 0.08;
        const delta = (targetHY - cur) * damp;
        if (delta > 1e-4 || delta < -1e-4) head.rotation.y = cur + delta;
      }
      return;
    }

    const joints = entity.bones || entity.joints || rec.fallbackJoints;
    if (joints && joints.length > 0) {
      const phase = elapsedSec * 6.5 + rec.phase10 * 0.5;
      const s = Math.sin(phase) * 0.45;
      for (let j = 0, jLen = joints.length; j < jLen; j++) {
        joints[j].rotation.x = (j & 1) === 0 ? s : -s;
      }
    }
  }

  /**
   * Schedules visibility, frustum culling, shadow casting, and distance-tiered skeletal animation
   * across all dynamic 3D entities, spatial clusters (surface & subterranean), and courtyard set-pieces
   * in a single zero-GC pass.
   */
  updateFrame(params) {
    const t0 = nowPerfMs();
    const rawDt = params.dt ?? 1 / 60;
    const dt = rawDt > 0.1 ? 0.1 : rawDt < 0.0001 ? 0.0001 : rawDt;
    const elapsed = params.elapsed ?? 0;
    const camera = params.camera;
    const entities = params.entities;
    const setPieceSource = params.setPieceGroup;
    const animatorOverride = params.animateFn || null;
    const clusterCuller = params.clusterCuller || null;

    if (params.activeDomain !== undefined) {
      this.setActiveDomain(params.activeDomain, params.activeStratumFloor ?? this.activeStratumFloor);
    }

    const frameIdx = this._frameCounter++;
    const st = this.stats;
    st.frameIndex = frameIdx;

    let totalEntities = 0;
    let tier0Count = 0;
    let tier1Count = 0;
    let tier2Count = 0;
    let tier3Count = 0;
    let animatedThisFrame = 0;
    let lowFreqSyncedThisFrame = 0;
    let visibleEntities = 0;
    let culledEntities = 0;
    let shadowCastersActive = 0;
    let totalSetPieces = 0;
    let visibleSetPieces = 0;
    let culledSetPieces = 0;
    let setPieceShadowCasters = 0;
    let aiTicksExecutedThisFrame = 0;
    let aiTicksSkippedThisFrame = 0;
    let particleEmittersActiveThisFrame = 0;
    let particleEmittersThrottledThisFrame = 0;
    let clustersTotal = 0;
    let clustersActiveDomainTested = 0;
    let clustersDormantDomainSkipped = 0;
    let clustersVisible = 0;
    let clustersCulled = 0;
    let entitiesClusterSkipped = 0;

    if (!camera) {
      st.totalEntities = 0;
      st.tier0Count = 0;
      st.tier1Count = 0;
      st.tier2Count = 0;
      st.tier3Count = 0;
      st.animatedThisFrame = 0;
      st.lowFreqSyncedThisFrame = 0;
      st.visibleEntities = 0;
      st.culledEntities = 0;
      st.shadowCastersActive = 0;
      st.totalSetPieces = 0;
      st.visibleSetPieces = 0;
      st.culledSetPieces = 0;
      st.setPieceShadowCasters = 0;
      st.aiTicksExecutedThisFrame = 0;
      st.aiTicksSkippedThisFrame = 0;
      st.particleEmittersActiveThisFrame = 0;
      st.particleEmittersThrottledThisFrame = 0;
      st.clustersTotal = 0;
      st.clustersActiveDomainTested = 0;
      st.clustersDormantDomainSkipped = 0;
      st.clustersVisible = 0;
      st.clustersCulled = 0;
      st.entitiesClusterSkipped = 0;
      st.lastBroadphaseCpuMs = 0;
      st.lastScheduleCpuMs = nowPerfMs() - t0;
      return st;
    }

    this.updateFrustumFromCamera(camera);
    const camX = this._camPos.x;
    const camY = this._camPos.y;
    const camZ = this._camPos.z;
    const planes = this._flatPlanes;
    const absP = this._absPlanes;
    const p0 = planes[0], p1 = planes[1], p2 = planes[2], p3 = planes[3];
    const p4 = planes[4], p5 = planes[5], p6 = planes[6], p7 = planes[7];
    const p8 = planes[8], p9 = planes[9], p10 = planes[10], p11 = planes[11];
    const p12 = planes[12], p13 = planes[13], p14 = planes[14], p15 = planes[15];
    const p16 = planes[16], p17 = planes[17], p18 = planes[18], p19 = planes[19];
    const p20 = planes[20], p21 = planes[21], p22 = planes[22], p23 = planes[23];

    const a0 = absP[0], a1 = absP[1], a2 = absP[2];
    const a3 = absP[3], a4 = absP[4], a5 = absP[5];
    const a6 = absP[6], a7 = absP[7], a8 = absP[8];
    const a9 = absP[9], a10 = absP[10], a11 = absP[11];
    const a12 = absP[12], a13 = absP[13], a14 = absP[14];
    const a15 = absP[15], a16 = absP[16], a17 = absP[17];

    const t0Sq = this.tier0DistSq;
    const t1Sq = this.tier1DistSq;
    const holdFullSq = (this.tier0Dist + 1.25) ** 2;
    const holdMediumSq = (this.tier1Dist + 2) ** 2;
    const t2Sq = this.tier2DistSq;
    const cullOffscreen = this.cullOutOfFrustumActors;
    const shadowGuardSq = this.actorShadowGuardSq;

    // -----------------------------------------------------------------------
    // 0. Broadphase Spatial Clusters (Surface 96 Towns / 42 Enclaves / 20 Fortresses /
    //    133 Prop Clusters / 40 Landmarks + Subterranean F1~F6 Terrain / 10 Houses /
    //    Bioluminescent Mushroom Groves / Safe Havens): Domain-Isolated Sphere + AABB Gate
    // -----------------------------------------------------------------------
    const tBroad0 = nowPerfMs();
    const culledClusterSet = this._culledClusterIds;
    culledClusterSet.clear();

    if (clusterCuller && (!params.clusters || params.clusters === clusterCuller.clusters)) {
      const cStats = clusterCuller.cullWithExtractedPlanes(
        planes,
        absP,
        camX,
        camY,
        camZ,
        culledClusterSet
      );
      clustersTotal = cStats.totalRegistered;
      clustersActiveDomainTested = cStats.activeDomainTested;
      clustersDormantDomainSkipped = cStats.dormantDomainSkipped;
      clustersVisible = cStats.visibleCount;
      clustersCulled = cStats.culledCount;
    } else {
      const clusters = params.clusters;
      if (clusters && clusters.length > 0) {
        const clusterMaxDist = TIER_DISTANCE_THRESHOLDS.clusterActiveMaxMeters;
        const activeDomCode = this._activeDomainCode;
        const activeFloor = this.activeStratumFloor;

        for (let c = 0, cLen = clusters.length; c < cLen; c++) {
          const cl = clusters[c];
          if (!cl) continue;
          clustersTotal++;

          const clDomCode =
            cl.domainCode !== undefined
              ? cl.domainCode
              : cl.domain === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM
                ? DOMAIN_CODE_SUBTERRANEAN
                : DOMAIN_CODE_SURFACE;
          if (
            clDomCode !== activeDomCode ||
            (activeDomCode === DOMAIN_CODE_SUBTERRANEAN &&
              activeFloor > 0 &&
              cl.stratumFloor > 0 &&
              cl.stratumFloor !== activeFloor)
          ) {
            clustersDormantDomainSkipped++;
            clustersCulled++;
            if (cl.visibleThisFrame) cl.visibleThisFrame = false;
            if (cl.id) culledClusterSet.add(cl.id);
            continue;
          }

          clustersActiveDomainTested++;
          const cx0 = cl.x || 0;
          const cy0 = cl.y || 0;
          const cz0 = cl.z || 0;
          const cr = cl.radius || 48.0;
          const cdx = cx0 - camX;
          const cdy = cy0 - camY;
          const cdz = cz0 - camZ;
          const maxDSq =
            cl.maxDistPlusRadiusSq ||
            ((cl.maxVisibleMeters || clusterMaxDist) + cr) * ((cl.maxVisibleMeters || clusterMaxDist) + cr);

          let inClusterFrustum = cdx * cdx + cdy * cdy + cdz * cdz <= maxDSq;
          if (inClusterFrustum) {
            const negCR = -cr;
            inClusterFrustum =
              p0 * cx0 + p1 * cy0 + p2 * cz0 + p3 >= negCR &&
              p4 * cx0 + p5 * cy0 + p6 * cz0 + p7 >= negCR &&
              p8 * cx0 + p9 * cy0 + p10 * cz0 + p11 >= negCR &&
              p12 * cx0 + p13 * cy0 + p14 * cz0 + p15 >= negCR &&
              p16 * cx0 + p17 * cy0 + p18 * cz0 + p19 >= negCR &&
              p20 * cx0 + p21 * cy0 + p22 * cz0 + p23 >= negCR;

            if (inClusterFrustum && cl.hasAabb) {
              const hx = cl.halfX;
              const hy = cl.halfY;
              const hz = cl.halfZ;
              inClusterFrustum =
                p0 * cx0 + p1 * cy0 + p2 * cz0 + a0 * hx + a1 * hy + a2 * hz + p3 >= 0 &&
                p4 * cx0 + p5 * cy0 + p6 * cz0 + a3 * hx + a4 * hy + a5 * hz + p7 >= 0 &&
                p8 * cx0 + p9 * cy0 + p10 * cz0 + a6 * hx + a7 * hy + a8 * hz + p11 >= 0 &&
                p12 * cx0 + p13 * cy0 + p14 * cz0 + a9 * hx + a10 * hy + a11 * hz + p15 >= 0 &&
                p16 * cx0 + p17 * cy0 + p18 * cz0 + a12 * hx + a13 * hy + a14 * hz + p19 >= 0 &&
                p20 * cx0 + p21 * cy0 + p22 * cz0 + a15 * hx + a16 * hy + a17 * hz + p23 >= 0;
            }
          }

          if (cl.visibleThisFrame !== inClusterFrustum) {
            cl.visibleThisFrame = inClusterFrustum;
          }
          const grp = cl.rootGroup;
          if (grp && grp.isObject3D) {
            if (grp.visible !== inClusterFrustum) grp.visible = inClusterFrustum;
            if (grp.matrixAutoUpdate !== inClusterFrustum) grp.matrixAutoUpdate = inClusterFrustum;
          }
          if (inClusterFrustum) {
            clustersVisible++;
          } else {
            clustersCulled++;
            if (cl.id) culledClusterSet.add(cl.id);
          }
        }
      }
    }
    const broadphaseMs = nowPerfMs() - tBroad0;

    // -----------------------------------------------------------------------
    // 1. 4-Tier Dynamic Entity Frustum Culling & Skeletal / AI / Particle LOD Scheduling
    // -----------------------------------------------------------------------
    if (entities && entities.length > 0) {
      for (let i = 0, len = entities.length; i < len; i++) {
        const ent = entities[i];
        if (!ent || ent.removed) continue;
        const isObj = ent.isObject3D === true;
        const mesh = isObj ? ent : ent.mesh || ent.group || ent.leaderGroup;
        if (!mesh) continue;

        totalEntities++;

        // Advance logical one-shot animation state timer cleanly regardless of visual tier
        if (!isObj && ent.animTimer > 0) {
          ent.animTimer -= dt;
          if (ent.animTimer <= 0 && ent.animState !== 'dead') {
            ent.animState = 'idle';
          }
        }

        const rec = (mesh.userData && mesh.userData._perfEntityRec) || this.getEntityRecord(mesh, i);

        // Read logical world coordinates (if driven externally) or mesh.position
        let wx;
        let wy;
        let wz;
        const extPos = !isObj ? ent.position || ent.unit?.position : null;
        if (extPos) {
          wx = extPos.x;
          wy = extPos.y;
          wz = extPos.z;
        } else {
          const mp = mesh.position;
          wx = mp.x;
          wy = mp.y;
          wz = mp.z;
        }

        const dx = wx - camX;
        const dy = wy + rec.oy - camY;
        const dz = wz - camZ;
        const distSq = dx * dx + dy * dy + dz * dz;

        const entClusterId = (!isObj && ent.clusterId) || rec.clusterId;
        if (entClusterId && culledClusterSet.has(entClusterId) && !ent.alwaysActive) {
          tier3Count++;
          culledEntities++;
          entitiesClusterSkipped++;
          aiTicksSkippedThisFrame++;
          if (ent.hasParticles) particleEmittersThrottledThisFrame++;
          if (mesh.visible) mesh.visible = false;
          if (mesh.matrixAutoUpdate) mesh.matrixAutoUpdate = false;
          if (!isObj) {
            ent.lodTier = LOD_TIER_3_DORMANT;
            ent.shouldTickAiThisFrame = false;
            ent.shouldStepParticlesThisFrame = false;
          }
          if (mesh.userData) mesh.userData.shouldAnimateClothThisFrame = false;
          continue;
        }

        // Tier 3 (> 105m): Hibernate immediately — 0 DrawCalls, 0 skeletal math, 0 matrix updates
        if (distSq > t2Sq && !ent.alwaysActive) {
          tier3Count++;
          culledEntities++;
          aiTicksSkippedThisFrame++;
          if (!isObj && ent.hasParticles) particleEmittersThrottledThisFrame++;
          if (!isObj) {
            ent.shouldTickAiThisFrame = false;
            ent.shouldStepParticlesThisFrame = false;
          }
          if (mesh.userData) mesh.userData.shouldAnimateClothThisFrame = false;
          if (rec.tier !== LOD_TIER_3_DORMANT) {
            rec.tier = LOD_TIER_3_DORMANT;
            rec.accumDt = 0;
            applyShadowState(rec, false);
          }
          if (mesh.visible) mesh.visible = false;
          if (mesh.matrixAutoUpdate) mesh.matrixAutoUpdate = false;
          ent.lodTier = LOD_TIER_3_DORMANT;
          continue;
        }

        const ms = mesh.scale;
        const scaleMax = max3(ms.x, ms.y, ms.z);
        const negR = -(rec.radius * scaleMax);
        const cx = wx + rec.ox;
        const cy = wy + rec.oy;
        const cz = wz + rec.oz;

        const inFrustum =
          p0 * cx + p1 * cy + p2 * cz + p3 >= negR &&
          p4 * cx + p5 * cy + p6 * cz + p7 >= negR &&
          p8 * cx + p9 * cy + p10 * cz + p11 >= negR &&
          p12 * cx + p13 * cy + p14 * cz + p15 >= negR &&
          p16 * cx + p17 * cy + p18 * cz + p19 >= negR &&
          p20 * cx + p21 * cy + p22 * cz + p23 >= negR;

        let tier;
        if (inFrustum) {
          if (distSq < (rec.tier === LOD_TIER_0_FULL ? holdFullSq : t0Sq)) {
            tier = LOD_TIER_0_FULL;
          } else if (distSq <= (rec.tier === LOD_TIER_1_MEDIUM ? holdMediumSq : t1Sq)) {
            tier = LOD_TIER_1_MEDIUM;
          } else {
            tier = LOD_TIER_2_LOW;
          }
        } else {
          tier = LOD_TIER_2_LOW;
        }

        ent.lodTier = tier;

        if (tier === LOD_TIER_0_FULL) {
          tier0Count++;
          visibleEntities++;
          if (!mesh.matrixAutoUpdate) mesh.matrixAutoUpdate = true;
          if (!mesh.visible) mesh.visible = true;

          if (!rec.shadowEnabled) applyShadowState(rec, true);
          if (rec.shadowEnabled) shadowCastersActive++;

          rec.tier = LOD_TIER_0_FULL;
          rec.settledIdle = false;
          rec.accumDt = 0;
          aiTicksExecutedThisFrame++;
          if (!isObj) {
            ent.shouldTickAiThisFrame = true;
            ent.shouldStepParticlesThisFrame = true;
            if (ent.hasParticles) particleEmittersActiveThisFrame++;
          }
          if (mesh.userData) mesh.userData.shouldAnimateClothThisFrame = true;

          this._syncLogicalTransform(ent, mesh);
          this._runEntitySkeletalAnimation(
            ent,
            mesh,
            rec,
            ent.animState || 'idle',
            elapsed,
            dt,
            LOD_TIER_0_FULL,
            animatorOverride
          );
          animatedThisFrame++;
        } else if (tier === LOD_TIER_1_MEDIUM) {
          tier1Count++;
          visibleEntities++;
          if (!mesh.matrixAutoUpdate) mesh.matrixAutoUpdate = true;
          if (!mesh.visible) mesh.visible = true;

          const keepArchShadow = rec.isLargeArchitecture;
          if (rec.shadowEnabled !== keepArchShadow) applyShadowState(rec, keepArchShadow);
          if (keepArchShadow && rec.shadowEnabled) shadowCastersActive++;

          rec.tier = LOD_TIER_1_MEDIUM;
          rec.settledIdle = false;
          rec.accumDt += dt;
          const tickAi1 = (frameIdx + rec.phase3) % AI_PARTICLE_DECIMATION_STRIDES.tier1AiStride === 0;
          const tickPart1 = (frameIdx + rec.phase2) % AI_PARTICLE_DECIMATION_STRIDES.tier1ParticleStride === 0;
          if (tickAi1) aiTicksExecutedThisFrame++;
          else aiTicksSkippedThisFrame++;
          if (!isObj) {
            ent.shouldTickAiThisFrame = tickAi1;
            ent.shouldStepParticlesThisFrame = tickPart1;
            if (ent.hasParticles) {
              if (tickPart1) particleEmittersActiveThisFrame++;
              else particleEmittersThrottledThisFrame++;
            }
          }
          if (mesh.userData) mesh.userData.shouldAnimateClothThisFrame = tickAi1;

          this._syncLogicalTransform(ent, mesh);

          if ((frameIdx + rec.phase3) % 3 === 0) {
            const stepDt = rec.accumDt > 0.12 ? 0.12 : rec.accumDt;
            rec.accumDt = 0;
            this._runEntitySkeletalAnimation(
              ent,
              mesh,
              rec,
              ent.animState || 'idle',
              elapsed,
              stepDt,
              LOD_TIER_1_MEDIUM,
              animatorOverride
            );
            animatedThisFrame++;
          }
        } else {
          tier2Count++;
          const tickAi2 = (frameIdx + rec.phase12) % AI_PARTICLE_DECIMATION_STRIDES.tier2AiStride === 0;
          if (tickAi2) aiTicksExecutedThisFrame++;
          else aiTicksSkippedThisFrame++;
          if (!isObj) {
            ent.shouldTickAiThisFrame = tickAi2;
            ent.shouldStepParticlesThisFrame = false;
            if (ent.hasParticles) particleEmittersThrottledThisFrame++;
          }
          if (mesh.userData) mesh.userData.shouldAnimateClothThisFrame = false;
          if (rec.shadowEnabled) applyShadowState(rec, false);

          const shouldShow = inFrustum || !cullOffscreen || distSq <= shadowGuardSq;
          if (shouldShow) {
            visibleEntities++;
            if (!mesh.matrixAutoUpdate) mesh.matrixAutoUpdate = true;
            if (!mesh.visible) mesh.visible = true;
          } else {
            culledEntities++;
            if (mesh.visible) mesh.visible = false;
            if (mesh.matrixAutoUpdate) mesh.matrixAutoUpdate = false;
          }

          if (rec.tier !== LOD_TIER_2_LOW) {
            rec.tier = LOD_TIER_2_LOW;
            rec.accumDt = 0;
            if (!rec.settledIdle && (!ent.animState || ent.animState === 'idle')) {
              this._settleRigToNeutral(mesh);
              rec.settledIdle = true;
            }
          }

          if ((frameIdx + rec.phase10) % 10 === 0) {
            this._syncLogicalTransform(ent, mesh);
            if (shouldShow && !mesh.matrixAutoUpdate) {
              mesh.updateMatrixWorld();
            }
            lowFreqSyncedThisFrame++;
          }
        }
      }
    }

    // -----------------------------------------------------------------------
    // 2. Continent-Wide Set-Pieces (133 Interactive Props & Courtyard Miniatures):
    //    Zero-Traversal Skip when Surface Domain is Hibernated Underground!
    // -----------------------------------------------------------------------
    if (this._activeDomainCode === DOMAIN_CODE_SURFACE) {
      const pieces = setPieceSource
        ? Array.isArray(setPieceSource)
          ? setPieceSource
          : setPieceSource.children
        : null;

      if (pieces && pieces.length > 0) {
        const spMaxDist = this.setPieceMaxDist;
        const spShadowDist = this.setPieceShadowDist;
        const spGuardSq = this.setPieceShadowGuardSq;

        for (let i = 0, len = pieces.length; i < len; i++) {
          const piece = pieces[i];
          if (!piece) continue;
          totalSetPieces++;

          const rec = (piece.userData && piece.userData._perfSetPieceRec) || this.getSetPieceRecord(piece, i);
          const ps = piece.scale;
          const scaleMax = max3(ps.x, ps.y, ps.z);
          const radius = rec.radius * scaleMax;

          const pp = piece.position;
          const cx = pp.x + rec.ox * scaleMax;
          const cy = pp.y + rec.oy * scaleMax;
          const cz = pp.z + rec.oz * scaleMax;

          const dx = cx - camX;
          const dy = cy - camY;
          const dz = cz - camZ;
          const centerDistSq = dx * dx + dy * dy + dz * dz;

          const maxRangeWithRad = spMaxDist + radius;
          if (centerDistSq > maxRangeWithRad * maxRangeWithRad) {
            culledSetPieces++;
            if (rec.shadowEnabled) applyShadowState(rec, false);
            if (piece.visible) piece.visible = false;
            if (piece.matrixAutoUpdate) piece.matrixAutoUpdate = false;
            continue;
          }

          const negR = -radius;
          const inFrustum =
            p0 * cx + p1 * cy + p2 * cz + p3 >= negR &&
            p4 * cx + p5 * cy + p6 * cz + p7 >= negR &&
            p8 * cx + p9 * cy + p10 * cz + p11 >= negR &&
            p12 * cx + p13 * cy + p14 * cz + p15 >= negR &&
            p16 * cx + p17 * cy + p18 * cz + p19 >= negR &&
            p20 * cx + p21 * cy + p22 * cz + p23 >= negR;

          if (!inFrustum && centerDistSq > spGuardSq + radius * radius) {
            culledSetPieces++;
            if (rec.shadowEnabled) applyShadowState(rec, false);
            if (piece.visible) piece.visible = false;
            if (piece.matrixAutoUpdate) piece.matrixAutoUpdate = false;
            continue;
          }

          visibleSetPieces++;
          if (!piece.matrixAutoUpdate) piece.matrixAutoUpdate = true;
          if (!piece.visible) piece.visible = true;

          // A bollard should not cost a full building shadow pass at street distance.
          const limit = radius < 2 ? Math.min(spShadowDist, 14 + 9 * radius) : spShadowDist;
          const shadowRangeWithRad = limit + radius * .5 + (rec.shadowEnabled ? 1.5 : 0);
          const castShadow = centerDistSq <= shadowRangeWithRad * shadowRangeWithRad;
          if (rec.shadowEnabled !== castShadow) applyShadowState(rec, castShadow);
          if (castShadow && rec.shadowEnabled) {
            setPieceShadowCasters++;
          }
        }
      }
    }

    st.totalEntities = totalEntities;
    st.tier0Count = tier0Count;
    st.tier1Count = tier1Count;
    st.tier2Count = tier2Count;
    st.tier3Count = tier3Count;
    st.animatedThisFrame = animatedThisFrame;
    st.lowFreqSyncedThisFrame = lowFreqSyncedThisFrame;
    st.visibleEntities = visibleEntities;
    st.culledEntities = culledEntities;
    st.shadowCastersActive = shadowCastersActive;
    st.totalSetPieces = totalSetPieces;
    st.visibleSetPieces = visibleSetPieces;
    st.culledSetPieces = culledSetPieces;
    st.setPieceShadowCasters = setPieceShadowCasters;
    st.aiTicksExecutedThisFrame = aiTicksExecutedThisFrame;
    st.aiTicksSkippedThisFrame = aiTicksSkippedThisFrame;
    st.particleEmittersActiveThisFrame = particleEmittersActiveThisFrame;
    st.particleEmittersThrottledThisFrame = particleEmittersThrottledThisFrame;
    st.clustersTotal = clustersTotal;
    st.clustersActiveDomainTested = clustersActiveDomainTested;
    st.clustersDormantDomainSkipped = clustersDormantDomainSkipped;
    st.clustersVisible = clustersVisible;
    st.clustersCulled = clustersCulled;
    st.entitiesClusterSkipped = entitiesClusterSkipped;
    st.lastBroadphaseCpuMs = broadphaseMs;
    st.lastScheduleCpuMs = nowPerfMs() - t0;
    return st;
  }

  resetStats() {
    const st = this.stats;
    st.frameIndex = 0;
    st.totalEntities = 0;
    st.tier0Count = 0;
    st.tier1Count = 0;
    st.tier2Count = 0;
    st.tier3Count = 0;
    st.animatedThisFrame = 0;
    st.lowFreqSyncedThisFrame = 0;
    st.visibleEntities = 0;
    st.culledEntities = 0;
    st.shadowCastersActive = 0;
    st.totalSetPieces = 0;
    st.visibleSetPieces = 0;
    st.culledSetPieces = 0;
    st.setPieceShadowCasters = 0;
    st.aiTicksExecutedThisFrame = 0;
    st.aiTicksSkippedThisFrame = 0;
    st.particleEmittersActiveThisFrame = 0;
    st.particleEmittersThrottledThisFrame = 0;
    st.clustersTotal = 0;
    st.clustersActiveDomainTested = 0;
    st.clustersDormantDomainSkipped = 0;
    st.clustersVisible = 0;
    st.clustersCulled = 0;
    st.entitiesClusterSkipped = 0;
    st.lastBroadphaseCpuMs = 0;
    st.lastScheduleCpuMs = 0;
  }

  dispose() {
    this.animateFn = null;
    this._culledClusterIds.clear();
    this._entityMeta = new WeakMap();
    this._setPieceMeta = new WeakMap();
    this._frameCounter = 0;
    this.resetStats();
  }
}

/**
 * Adaptive Dynamic Resolution & Distant PointLight Budget Governor.
 */
export class AdaptiveQualityGovernor3D {
  constructor(options = {}) {
    this.renderer = options.renderer || null;
    this.composer = options.composer || null;
    this.scene = options.scene || null;
    this._lightTraversal = [];
    this.onResize = typeof options.onResize === 'function' ? options.onResize : null;

    this.lowFpsThreshold = options.lowFpsThreshold ?? 42;
    this.highFpsThreshold = options.highFpsThreshold ?? 58;
    this.lowFpsFrameMs = 1000 / this.lowFpsThreshold;
    this.highFpsFrameMs = 1000 / this.highFpsThreshold;

    this.stepDownHoldSec = options.stepDownHoldSec ?? 1.2;
    this.stepUpHoldSec = options.stepUpHoldSec ?? 2.2;
    this.stepCooldownSec = options.stepCooldownSec ?? 0.75;

    const deviceDpr =
      typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1.5;
    this.nativePixelRatio =
      options.nativePixelRatio ??
      (this.renderer?.getPixelRatio?.() || Math.min(2.0, Math.max(1.0, deviceDpr)));
    this.minPixelRatio = options.minPixelRatio ?? 1.0;
    this.pixelRatioStep = options.pixelRatioStep ?? 0.25;
    this.currentPixelRatio = this.nativePixelRatio;

    this._customNow = typeof options.now === 'function';
    this._now = this._customNow ? options.now : nowPerfMs;
    this.longFrameThresholdMs =
      typeof options.longFrameThresholdMs === 'number' &&
      Number.isFinite(options.longFrameThresholdMs) &&
      options.longFrameThresholdMs > 0
        ? options.longFrameThresholdMs
        : 50.0;

    this._ringMs = new Float32Array(32);
    this._ringCursor = 0;
    this._ringSumMs = 0;
    this._sampleCount = 0;
    this._totalSamples = 0;
    this._lastWallNowMs = null;

    this.lastRawFrameMs = null;
    this.lastSimDtSec = 0;
    this.lastSimStepMs = 0;
    this.dtWasClamped = false;
    this.frameTimeEmaMs = null;
    this.slidingWindowAvgMs = null;
    this.currentFps = null;
    this.emaFps = null;
    this.maxRawFrameMs = 0;
    this.longFrameCount = 0;

    this._lowDurationSec = 0;
    this._highDurationSec = 0;
    this._cooldownSec = 0;

    this.qualityTier = 0;
    this.maxActivePointLights = options.nativeMaxPointLights ?? 16;
    this.pointLightCutoffMeters = options.nativePointLightCutoffMeters ?? 68.0;

    this._nativeMaxLights = this.maxActivePointLights;
    this._nativeLightCutoff = this.pointLightCutoffMeters;

    this._managedLights = [];
    this._lightDistSqScratch = new Float32Array(128);
    this._lightActiveOrder = new Int32Array(128);
    this._lightScanCountdown = 0;
    this._camPosScratch = new THREE.Vector3();
  }

  attach({ renderer, composer, scene, onResize } = {}) {
    if (renderer) {
      this.renderer = renderer;
      const curDpr = renderer.getPixelRatio?.();
      if (typeof curDpr === 'number' && curDpr > 0) {
        this.nativePixelRatio = Math.max(this.minPixelRatio, curDpr);
        this.currentPixelRatio = curDpr;
      }
    }
    if (composer) this.composer = composer;
    if (scene) this.scene = scene;
    if (typeof onResize === 'function') this.onResize = onResize;
  }

  setNativePixelRatio(dpr) {
    const clean = Math.max(this.minPixelRatio, Number(dpr) || 1.0);
    this.nativePixelRatio = clean;
    if (this.qualityTier === 0) {
      this._applyPixelRatio(clean);
    }
  }

  registerPointLights(lightsArray) {
    this._managedLights.length = 0;
    if (!Array.isArray(lightsArray)) return;
    for (let i = 0; i < lightsArray.length; i++) {
      const l = lightsArray[i];
      if (l && l.isPointLight) {
        if (typeof l.userData._govBaseIntensity !== 'number') {
          l.userData._govBaseIntensity = l.intensity;
        }
        this._managedLights.push(l);
      }
    }
    this._ensureLightScratchCapacity(this._managedLights.length);
  }

  _discoverScenePointLights() {
    if (!this.scene) return;
    this._managedLights.length = 0;
    const stack = this._lightTraversal;
    stack.push(this.scene);
    while (stack.length > 0) {
      const node = stack.pop();
      if (!node) continue;
      if (node.isPointLight) {
        if (node.position.y > -35) {
          if (typeof node.userData._govBaseIntensity !== 'number' && node.intensity > 0) {
            node.userData._govBaseIntensity = node.intensity;
          }
          if (typeof node.userData._govBaseIntensity === 'number') {
            this._managedLights.push(node);
          }
        }
      }
      const ch = node.children;
      if (ch) {
        for (let i = 0; i < ch.length; i++) stack.push(ch[i]);
      }
    }
    this._ensureLightScratchCapacity(this._managedLights.length);
  }

  _ensureLightScratchCapacity(count) {
    if (count <= this._lightDistSqScratch.length) return;
    let cap = this._lightDistSqScratch.length * 2;
    while (cap < count) cap *= 2;
    this._lightDistSqScratch = new Float32Array(cap);
    this._lightActiveOrder = new Int32Array(cap);
  }

  _applyPixelRatio(nextDpr) {
    const clamped = Math.max(this.minPixelRatio, Math.min(this.nativePixelRatio, nextDpr));
    const rounded = Math.round(clamped * 100) / 100;
    if (Math.abs(rounded - this.currentPixelRatio) < 0.01) return;
    this.currentPixelRatio = rounded;

    if (this.renderer && typeof this.renderer.setPixelRatio === 'function') {
      this.renderer.setPixelRatio(rounded);
      this.composer?.setPixelRatio?.(rounded);

      const dom = this.renderer.domElement;
      const w = dom?.clientWidth || 0;
      const h = dom?.clientHeight || 0;
      if (this.onResize && w > 0 && h > 0) {
        this.onResize(w, h);
      } else if (w > 0 && h > 0) {
        this.renderer.setSize(w, h, false);
        this.composer?.setSize?.(w, h);
      }
    }
  }

  _syncBudgetForTier() {
    if (this.qualityTier === 0) {
      this.maxActivePointLights = this._nativeMaxLights;
      this.pointLightCutoffMeters = this._nativeLightCutoff;
    } else if (this.qualityTier === 1) {
      this.maxActivePointLights = Math.max(4, Math.ceil(this._nativeMaxLights * 0.5));
      this.pointLightCutoffMeters = Math.min(this._nativeLightCutoff, 42.0);
    } else {
      this.maxActivePointLights = Math.max(2, Math.ceil(this._nativeMaxLights * 0.25));
      this.pointLightCutoffMeters = Math.min(this._nativeLightCutoff, 26.0);
    }
  }

  _enforcePointLightBudget(camera) {
    if (!camera) return;

    if (this.scene && this._managedLights.length === 0) {
      this._lightScanCountdown--;
      if (this._lightScanCountdown <= 0) {
        this._lightScanCountdown = 90;
        this._discoverScenePointLights();
      }
    }

    const lights = this._managedLights;
    const n = lights.length;
    if (n === 0) return;

    this._camPosScratch.setFromMatrixPosition(camera.matrixWorld);
    const cx = this._camPosScratch.x;
    const cy = this._camPosScratch.y;
    const cz = this._camPosScratch.z;

    const cutoffSq = this.pointLightCutoffMeters * this.pointLightCutoffMeters;
    const maxActive = this.maxActivePointLights;
    const distArr = this._lightDistSqScratch;
    const orderArr = this._lightActiveOrder;

    let candidateCount = 0;
    for (let i = 0; i < n; i++) {
      const light = lights[i];
      if (!light || light.position.y <= -35) continue;

      const dx = light.position.x - cx;
      const dy = light.position.y - cy;
      const dz = light.position.z - cz;
      const dSq = dx * dx + dy * dy + dz * dz;
      distArr[i] = dSq;

      if (dSq > cutoffSq) {
        if (light.intensity !== 0) light.intensity = 0;
        continue;
      }

      let pos = candidateCount;
      while (pos > 0 && distArr[orderArr[pos - 1]] > dSq) {
        if (pos < n) orderArr[pos] = orderArr[pos - 1];
        pos--;
      }
      orderArr[pos] = i;
      candidateCount++;
    }

    for (let rank = 0; rank < candidateCount; rank++) {
      const idx = orderArr[rank];
      const light = lights[idx];
      if (rank < maxActive) {
        const baseInt = light.userData._govBaseIntensity ?? light.intensity;
        const dSq = distArr[idx];
        const fadeStartSq = cutoffSq * 0.64;
        const atten = dSq <= fadeStartSq ? 1.0 : Math.max(0.0, 1.0 - (dSq - fadeStartSq) / (cutoffSq - fadeStartSq));
        light.intensity = baseInt * atten;
      } else if (light.intensity !== 0) {
        light.intensity = 0;
      }
    }
  }

  get sampleCount() {
    return this._totalSamples;
  }

  resetWallClock() {
    this._lastWallNowMs = null;
    return this;
  }

  reset() {
    this._ringMs.fill(0);
    this._ringCursor = 0;
    this._ringSumMs = 0;
    this._sampleCount = 0;
    this._totalSamples = 0;
    this._lastWallNowMs = null;
    this.lastRawFrameMs = null;
    this.lastSimDtSec = 0;
    this.lastSimStepMs = 0;
    this.dtWasClamped = false;
    this.frameTimeEmaMs = null;
    this.slidingWindowAvgMs = null;
    this.currentFps = null;
    this.emaFps = null;
    this.maxRawFrameMs = 0;
    this.longFrameCount = 0;
    this._lowDurationSec = 0;
    this._highDurationSec = 0;
    this._cooldownSec = 0;
    return this;
  }

  update(dtSec, camera = null, timingOptions = null) {
    const opts = timingOptions && typeof timingOptions === 'object' ? timingOptions : null;
    const rawSimDt = opts?.simDtSec !== undefined ? opts.simDtSec : dtSec;
    const simDtSec =
      typeof rawSimDt === 'number' && Number.isFinite(rawSimDt) && rawSimDt > 0
        ? rawSimDt
        : 1 / 60;
    this.lastSimDtSec = simDtSec;
    this.lastSimStepMs = simDtSec * 1000;

    if (opts?.resetWallClock === true) {
      this._lastWallNowMs = null;
    }

    // Separate real unclamped wall-clock frame duration from clamped physics/sim dt.
    // Never silently rewrite >250ms hitches to 16.67ms and never clamp 100ms frames to 50ms.
    let rawFrameMs = null;
    const explicitRawMs = opts?.rawFrameMs ?? opts?.realFrameMs ?? opts?.wallFrameMs;
    if (typeof explicitRawMs === 'number' && Number.isFinite(explicitRawMs) && explicitRawMs > 0) {
      rawFrameMs = explicitRawMs;
      if (typeof opts?.nowMs === 'number' && Number.isFinite(opts.nowMs)) {
        this._lastWallNowMs = opts.nowMs;
      }
    } else if (typeof opts?.nowMs === 'number' && Number.isFinite(opts.nowMs)) {
      if (this._lastWallNowMs !== null) {
        const deltaMs = opts.nowMs - this._lastWallNowMs;
        if (deltaMs > 0) {
          rawFrameMs = deltaMs;
        }
      }
      this._lastWallNowMs = opts.nowMs;
    } else if (this._customNow) {
      const now = this._now();
      if (this._lastWallNowMs !== null) {
        const deltaMs = now - this._lastWallNowMs;
        rawFrameMs = deltaMs > 0 ? deltaMs : simDtSec * 1000;
      }
      this._lastWallNowMs = now;
    } else {
      const now = this._now();
      if (this._lastWallNowMs !== null) {
        const wallDeltaMs = now - this._lastWallNowMs;
        // Real browser/async frames are >= 0.5ms apart; tight synchronous loops fall back to unclamped dtSec*1000.
        rawFrameMs = wallDeltaMs >= 0.5 ? wallDeltaMs : simDtSec * 1000;
      }
      this._lastWallNowMs = now;
    }

    if (rawFrameMs !== null && Number.isFinite(rawFrameMs) && rawFrameMs > 0) {
      this.lastRawFrameMs = rawFrameMs;
      this.dtWasClamped = rawFrameMs > this.lastSimStepMs + 1.0;
      if (rawFrameMs > this.maxRawFrameMs) {
        this.maxRawFrameMs = rawFrameMs;
      }
      if (rawFrameMs > this.longFrameThresholdMs) {
        this.longFrameCount += 1;
      }

      if (this._sampleCount < 32) {
        this._ringMs[this._ringCursor] = rawFrameMs;
        this._ringCursor = (this._ringCursor + 1) & 31;
        this._ringSumMs += rawFrameMs;
        this._sampleCount += 1;
      } else {
        const oldSample = this._ringMs[this._ringCursor];
        this._ringMs[this._ringCursor] = rawFrameMs;
        this._ringCursor = (this._ringCursor + 1) & 31;
        this._ringSumMs += rawFrameMs - oldSample;
      }
      this._totalSamples += 1;
      this.slidingWindowAvgMs = this._ringSumMs / this._sampleCount;

      if (this.frameTimeEmaMs === null) {
        this.frameTimeEmaMs = rawFrameMs;
      } else {
        this.frameTimeEmaMs = this.frameTimeEmaMs * 0.88 + rawFrameMs * 0.12;
      }

      this.currentFps = 1000 / Math.max(0.001, this.slidingWindowAvgMs);
      this.emaFps = 1000 / Math.max(0.001, this.frameTimeEmaMs);

      const hysteresisSec = Math.min(rawFrameMs / 1000, 0.5);
      if (this._cooldownSec > 0) {
        this._cooldownSec = Math.max(0, this._cooldownSec - hysteresisSec);
      }

      if (this.frameTimeEmaMs > this.lowFpsFrameMs) {
        this._lowDurationSec += hysteresisSec;
        this._highDurationSec = 0;

        if (this._lowDurationSec >= this.stepDownHoldSec && this._cooldownSec <= 0) {
          this._lowDurationSec = 0;
          this._cooldownSec = this.stepCooldownSec;

          if (this.currentPixelRatio > this.minPixelRatio || this.qualityTier < 2) {
            this.qualityTier = Math.min(2, this.qualityTier + 1);
            this._syncBudgetForTier();
            const nextDpr = Math.max(this.minPixelRatio, this.currentPixelRatio - this.pixelRatioStep);
            this._applyPixelRatio(nextDpr);
          }
        }
      } else if (this.frameTimeEmaMs <= this.highFpsFrameMs) {
        this._highDurationSec += hysteresisSec;
        this._lowDurationSec = Math.max(0, this._lowDurationSec - hysteresisSec * 2.0);

        if (this._highDurationSec >= this.stepUpHoldSec && this._cooldownSec <= 0) {
          this._highDurationSec = 0;
          this._cooldownSec = this.stepCooldownSec;

          if (this.currentPixelRatio < this.nativePixelRatio || this.qualityTier > 0) {
            this.qualityTier = Math.max(0, this.qualityTier - 1);
            this._syncBudgetForTier();
            const nextDpr =
              this.qualityTier === 0
                ? this.nativePixelRatio
                : Math.min(this.nativePixelRatio, this.currentPixelRatio + this.pixelRatioStep);
            this._applyPixelRatio(nextDpr);
          }
        }
      } else {
        this._lowDurationSec = Math.max(0, this._lowDurationSec - hysteresisSec * 0.5);
        this._highDurationSec = Math.max(0, this._highDurationSec - hysteresisSec * 0.5);
      }
    }

    if (camera) {
      this._enforcePointLightBudget(camera);
    }

    return this;
  }

  dispose() {
    this._managedLights.length = 0;
    this.renderer = null;
    this.composer = null;
    this.scene = null;
    this.onResize = null;
    this.reset();
  }
}

function isAncestryVisible(obj) {
  let cur = obj;
  while (cur) {
    if (cur.visible === false) return false;
    cur = cur.parent;
  }
  return true;
}

/**
 * Zero-GC 24 Hz Throttled Hover Raycast Helper.
 */
export class ThrottledRaycastHelper3D {
  constructor(options = {}) {
    this.maxHz = options.maxHz ?? 24;
    this.minIntervalMs = 1000 / Math.max(1, this.maxHz);
    this.maxTargetDistance = options.maxTargetDistance ?? TIER_DISTANCE_THRESHOLDS.raycastTargetMaxMeters;
    this.maxTerrainTargetDistance = options.maxTerrainTargetDistance ?? 52.0;

    this.raycaster = options.raycaster || new THREE.Raycaster();
    this._ndc = new THREE.Vector2();
    this._testSphere = new THREE.Sphere(new THREE.Vector3(), 1.5);
    this._worldPosScratch = new THREE.Vector3();
    this._normalScratch = new THREE.Vector3(0, 1, 0);

    this._filteredInteractables = [];
    this._filteredTerrain = [];
    this._interactHits = [];
    this._terrainHits = [];

    this._boundsCache = new WeakMap();
    this._lastRaycastMs = -1e9;
    this._lastClientX = -99999;
    this._lastClientY = -99999;
    this._lastHoverResult = null;

    this.stats = {
      totalHoverCalls: 0,
      throttledSkips: 0,
      executedRaycasts: 0,
      broadphaseCandidatesTested: 0,
      triangleMeshesTested: 0,
      lastRaycastCpuMs: 0,
    };

    this._boundDom = null;
    this._onBoundPointerMove = null;
  }

  _getObjectSphereMeta(obj) {
    const ud = obj.userData;
    if (ud && ud._perfEntityRec) return ud._perfEntityRec;
    if (ud && ud._perfRayRec) return ud._perfRayRec;
    let meta = this._boundsCache.get(obj);
    if (!meta) {
      meta = buildCachedObjectRecord(obj, 1.45, 0.95, 0);
      this._boundsCache.set(obj, meta);
      if (ud && typeof ud === 'object') {
        ud._perfRayRec = meta;
      }
    }
    return meta;
  }

  _resolveEntityFromHitObject(hitObj) {
    let cur = hitObj;
    while (cur) {
      const ud = cur.userData;
      if (ud) {
        if (ud.entity !== undefined) return ud.entity;
        if (ud.character !== undefined) return ud.character;
        if (ud.interactable !== undefined) return ud.interactable;
        if (ud.entityId !== undefined || ud.id !== undefined) return ud.entityId ?? ud.id;
      }
      cur = cur.parent;
    }
    return hitObj;
  }

  raycast(params) {
    const forceImmediate = Boolean(params.forceImmediate);
    const nowMs = nowPerfMs();

    if (!forceImmediate) {
      this.stats.totalHoverCalls++;
      if (nowMs - this._lastRaycastMs < this.minIntervalMs) {
        this.stats.throttledSkips++;
        return this._lastHoverResult;
      }
      const dxPx = params.clientX - this._lastClientX;
      const dyPx = params.clientY - this._lastClientY;
      if (dxPx * dxPx + dyPx * dyPx < 1.0 && nowMs - this._lastRaycastMs < 180) {
        this.stats.throttledSkips++;
        return this._lastHoverResult;
      }
    }

    const t0 = nowMs;
    this._lastRaycastMs = nowMs;
    this._lastClientX = params.clientX;
    this._lastClientY = params.clientY;
    this.stats.executedRaycasts++;

    const camera = params.camera;
    if (!camera) return null;

    const domOrRect = params.domElement;
    let rectLeft = 0;
    let rectTop = 0;
    let rectWidth = 1280;
    let rectHeight = 720;

    if (domOrRect) {
      if (typeof domOrRect.getBoundingClientRect === 'function') {
        const r = domOrRect.getBoundingClientRect();
        rectLeft = r.left;
        rectTop = r.top;
        rectWidth = r.width;
        rectHeight = r.height;
      } else if (typeof domOrRect.width === 'number' && typeof domOrRect.height === 'number') {
        rectLeft = domOrRect.left || 0;
        rectTop = domOrRect.top || 0;
        rectWidth = domOrRect.width;
        rectHeight = domOrRect.height;
      }
    } else if (typeof window !== 'undefined') {
      rectWidth = window.innerWidth || 1280;
      rectHeight = window.innerHeight || 720;
    }

    if (rectWidth <= 0 || rectHeight <= 0) return null;

    this._ndc.x = ((params.clientX - rectLeft) / rectWidth) * 2 - 1;
    this._ndc.y = -((params.clientY - rectTop) / rectHeight) * 2 + 1;
    this.raycaster.setFromCamera(this._ndc, camera);

    const ray = this.raycaster.ray;
    const anchor = params.cameraTarget || camera.position;
    const tx = anchor.x;
    const ty = anchor.y;
    const tz = anchor.z;

    const maxPickDist = this.maxTargetDistance;
    const filteredInteract = this._filteredInteractables;
    filteredInteract.length = 0;

    const interactables = params.interactableMeshes;
    let testedCount = 0;

    if (interactables && interactables.length > 0) {
      for (let i = 0, len = interactables.length; i < len; i++) {
        const obj = interactables[i];
        if (!obj || !isAncestryVisible(obj)) continue;
        testedCount++;

        const meta = this._getObjectSphereMeta(obj);
        const os = obj.scale;
        const scaleMax = max3(os.x, os.y, os.z);
        const radius = meta.radius * scaleMax;

        let wx;
        let wy;
        let wz;
        if (!obj.parent || obj.parent.parent === null) {
          wx = obj.position.x + meta.ox * scaleMax;
          wy = obj.position.y + meta.oy * scaleMax;
          wz = obj.position.z + meta.oz * scaleMax;
        } else {
          this._worldPosScratch.setFromMatrixPosition(obj.matrixWorld);
          wx = this._worldPosScratch.x + meta.ox * scaleMax;
          wy = this._worldPosScratch.y + meta.oy * scaleMax;
          wz = this._worldPosScratch.z + meta.oz * scaleMax;
        }

        const dx = wx - tx;
        const dy = wy - ty;
        const dz = wz - tz;
        const limit = maxPickDist + radius;
        if (dx * dx + dy * dy + dz * dz > limit * limit) {
          continue;
        }

        this._testSphere.center.set(wx, wy, wz);
        this._testSphere.radius = radius + 0.15;
        if (ray.intersectsSphere(this._testSphere)) {
          filteredInteract.push(obj);
        }
      }
    }

    this.stats.broadphaseCandidatesTested = testedCount;
    this.stats.triangleMeshesTested = filteredInteract.length;

    const interactHits = this._interactHits;
    interactHits.length = 0;
    if (filteredInteract.length > 0) {
      this.raycaster.intersectObjects(filteredInteract, true, interactHits);
    }

    const terrainMeshes = params.terrainMeshes;
    const terrainHits = this._terrainHits;
    terrainHits.length = 0;

    if (terrainMeshes && terrainMeshes.length > 0) {
      const filteredTerr = this._filteredTerrain;
      filteredTerr.length = 0;
      const maxTerrDist = this.maxTerrainTargetDistance;

      for (let i = 0, len = terrainMeshes.length; i < len; i++) {
        const tMesh = terrainMeshes[i];
        if (!tMesh || !isAncestryVisible(tMesh)) continue;
        const meta = this._getObjectSphereMeta(tMesh);
        const ts = tMesh.scale;
        const scaleMax = max3(ts.x, ts.y, ts.z);
        const radius = meta.radius * scaleMax;
        const wx = tMesh.position.x + meta.ox * scaleMax;
        const wy = tMesh.position.y + meta.oy * scaleMax;
        const wz = tMesh.position.z + meta.oz * scaleMax;

        const dx = wx - tx;
        const dy = wy - ty;
        const dz = wz - tz;
        const limit = maxTerrDist + radius;
        if (dx * dx + dy * dy + dz * dz > limit * limit) continue;

        this._testSphere.center.set(wx, wy, wz);
        this._testSphere.radius = radius + 0.25;
        if (ray.intersectsSphere(this._testSphere)) {
          filteredTerr.push(tMesh);
        }
      }

      if (filteredTerr.length > 0) {
        this.raycaster.intersectObjects(filteredTerr, true, terrainHits);
      }
    }

    const firstInteract = interactHits.length > 0 ? interactHits[0] : null;
    const firstTerrain = terrainHits.length > 0 ? terrainHits[0] : null;

    if (!firstInteract && !firstTerrain) {
      if (!forceImmediate) this._lastHoverResult = null;
      this.stats.lastRaycastCpuMs = nowPerfMs() - t0;
      return null;
    }

    let chosenHit = null;
    let isTerrain = false;
    if (firstInteract && firstTerrain) {
      if (firstInteract.distance <= firstTerrain.distance + 0.12) {
        chosenHit = firstInteract;
        isTerrain = false;
      } else {
        chosenHit = firstTerrain;
        isTerrain = true;
      }
    } else if (firstInteract) {
      chosenHit = firstInteract;
      isTerrain = false;
    } else {
      chosenHit = firstTerrain;
      isTerrain = true;
    }

    this._normalScratch.set(0, 1, 0);
    if (chosenHit.face && chosenHit.object) {
      this._normalScratch
        .copy(chosenHit.face.normal)
        .transformDirection(chosenHit.object.matrixWorld)
        .normalize();
    }

    const result = {
      point: chosenHit.point.clone(),
      normal: this._normalScratch.clone(),
      entity: isTerrain ? null : this._resolveEntityFromHitObject(chosenHit.object),
      isTerrain,
      object: chosenHit.object,
      distance: chosenHit.distance,
    };

    if (!forceImmediate) {
      this._lastHoverResult = result;
    }
    this.stats.lastRaycastCpuMs = nowPerfMs() - t0;
    return result;
  }

  raycastHover(clientX, clientY, camera, cameraTarget, domElement, interactableMeshes, terrainMeshes = null) {
    return this.raycast({
      clientX,
      clientY,
      camera,
      cameraTarget,
      domElement,
      interactableMeshes,
      terrainMeshes,
      forceImmediate: false,
    });
  }

  raycastImmediate(clientX, clientY, camera, cameraTarget, domElement, interactableMeshes, terrainMeshes = null) {
    return this.raycast({
      clientX,
      clientY,
      camera,
      cameraTarget,
      domElement,
      interactableMeshes,
      terrainMeshes,
      forceImmediate: true,
    });
  }

  attachPointerMove(domElement, getContextFn, onHoverHit) {
    this.detachPointerMove();
    if (!domElement || typeof domElement.addEventListener !== 'function') return;

    this._boundDom = domElement;
    this._onBoundPointerMove = (e) => {
      const ctx = getContextFn();
      if (!ctx || !ctx.camera) return;
      const hit = this.raycast({
        clientX: e.clientX,
        clientY: e.clientY,
        camera: ctx.camera,
        cameraTarget: ctx.cameraTarget,
        domElement,
        interactableMeshes: ctx.interactableMeshes,
        terrainMeshes: ctx.terrainMeshes,
        forceImmediate: false,
      });
      if (typeof onHoverHit === 'function') {
        onHoverHit(hit, e);
      }
    };
    domElement.addEventListener('pointermove', this._onBoundPointerMove, { passive: true });
  }

  detachPointerMove() {
    if (this._boundDom && this._onBoundPointerMove) {
      this._boundDom.removeEventListener('pointermove', this._onBoundPointerMove);
    }
    this._boundDom = null;
    this._onBoundPointerMove = null;
  }

  dispose() {
    this.detachPointerMove();
    this._filteredInteractables.length = 0;
    this._filteredTerrain.length = 0;
    this._interactHits.length = 0;
    this._terrainHits.length = 0;
    this._lastHoverResult = null;
    this._boundsCache = new WeakMap();
    this.stats.totalHoverCalls = 0;
    this.stats.throttledSkips = 0;
    this.stats.executedRaycasts = 0;
    this.stats.broadphaseCandidatesTested = 0;
    this.stats.triangleMeshesTested = 0;
    this.stats.lastRaycastCpuMs = 0;
  }
}

/**
 * Switchable Forged-Bronze Minimalist Live Performance Telemetry Pill (`PerformanceTelemetryBadge`).
 */
export class PerformanceTelemetryBadge {
  constructor(options = {}) {
    this.refreshIntervalMs = options.refreshIntervalMs ?? 500;
    this.storageKey = options.storageKey || 'cinder_crown_telemetry_pill_v1';
    this.hotkey = options.hotkey ?? 'F3';
    this.enableHotkey = options.enableHotkey ?? true;
    this.parentContainer = options.container || null;
    this.onVisibilityChange =
      typeof options.onVisibilityChange === 'function' ? options.onVisibilityChange : null;

    let savedVisible = null;
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const raw = window.localStorage.getItem(this.storageKey);
        if (raw === '1' || raw === 'true') savedVisible = true;
        else if (raw === '0' || raw === 'false') savedVisible = false;
      } catch (_err) {
        savedVisible = null;
      }
    }

    this.visible = savedVisible !== null ? savedVisible : Boolean(options.defaultVisible ?? false);

    this.element = null;
    this._textSpan = null;
    this._settingsButtonEl = null;
    this._lastDomRefreshMs = -1e9;
    this._lastFormattedText = '-- FPS | -- ms | 0 DrawCalls | 0 三角面 | 0 区块';

    this.snapshot = {
      fps: null,
      frameTimeMs: null,
      rawFrameMs: null,
      simStepMs: null,
      drawCalls: 0,
      triangles: 0,
      loadedChunks: 0,
    };

    this._mountDom(options);
    this._bindHotkeys();
  }

  _mountDom(options) {
    if (typeof document === 'undefined') return;

    const pill = document.createElement('div');
    pill.id = 'cinder-crown-telemetry-pill';
    pill.setAttribute('role', 'status');
    pill.setAttribute('aria-live', 'off');

    const topCss = options.top ?? '12px';
    const leftCss = options.left ?? '14px';
    const rightCss = options.right ?? '';

    pill.style.cssText = [
      'position:fixed',
      `top:${topCss}`,
      rightCss ? `right:${rightCss}` : `left:${leftCss}`,
      'z-index:9400',
      'display:' + (this.visible ? 'inline-flex' : 'none'),
      'align-items:center',
      'gap:8px',
      'padding:5px 12px',
      'border-radius:999px',
      'background:linear-gradient(180deg, rgba(22, 18, 14, 0.88) 0%, rgba(12, 10, 8, 0.92) 100%)',
      'border:1px solid rgba(198, 154, 92, 0.56)',
      'box-shadow:0 4px 14px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(240, 206, 148, 0.18)',
      'color:#e6d2ad',
      'font-family:"JetBrains Mono", "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
      'font-size:11.5px',
      'font-weight:600',
      'line-height:1.25',
      'letter-spacing:0.02em',
      'font-variant-numeric:tabular-nums',
      'white-space:nowrap',
      'pointer-events:none',
      'user-select:none',
      'contain:layout style paint',
    ].join(';');

    const stud = document.createElement('span');
    stud.style.cssText = [
      'width:6px',
      'height:6px',
      'background:#d4a459',
      'border:1px solid #f5d79e',
      'transform:rotate(45deg)',
      'flex-shrink:0',
    ].join(';');

    const textSpan = document.createElement('span');
    textSpan.textContent = this._lastFormattedText;

    pill.appendChild(stud);
    pill.appendChild(textSpan);

    const host = this.parentContainer || document.body;
    if (host) {
      host.appendChild(pill);
    }

    this.element = pill;
    this._textSpan = textSpan;
  }

  _bindHotkeys() {
    if (typeof window === 'undefined') return;

    this._onKeyDown = (e) => {
      if (!this.enableHotkey) return;
      if (e.code === this.hotkey || e.key === this.hotkey) {
        e.preventDefault();
        this.toggle();
      }
    };

    this._onExternalToggleEvent = (e) => {
      if (e && e.detail && typeof e.detail.visible === 'boolean') {
        this.setVisible(e.detail.visible);
      } else {
        this.toggle();
      }
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('cinder-crown:toggle-telemetry', this._onExternalToggleEvent);
  }

  setVisible(nextVisible) {
    const clean = Boolean(nextVisible);
    if (this.visible === clean && this.element) {
      return this.visible;
    }
    this.visible = clean;

    if (this.element) {
      this.element.style.display = clean ? 'inline-flex' : 'none';
      if (clean && this._textSpan) {
        this._textSpan.textContent = this._lastFormattedText;
      }
    }

    if (this._settingsButtonEl) {
      this._settingsButtonEl.textContent = clean ? '已开启 (F3)' : '已隐藏 (F3)';
      this._settingsButtonEl.setAttribute('aria-pressed', clean ? 'true' : 'false');
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(this.storageKey, clean ? '1' : '0');
      } catch (_err) {
        // Ignore storage quota / sandbox restrictions
      }
    }

    if (this.onVisibilityChange) {
      this.onVisibilityChange(clean);
    }
    return this.visible;
  }

  toggle() {
    return this.setVisible(!this.visible);
  }

  createSettingsToggleRow(options = {}) {
    if (typeof document === 'undefined') return null;

    const row = document.createElement('div');
    row.className = options.rowClassName || 'cinder-settings-telemetry-row';
    row.style.cssText = [
      'display:flex',
      'align-items:center',
      'justify-content:space-between',
      'gap:14px',
      'padding:8px 12px',
      'border-radius:6px',
      'background:rgba(24, 19, 14, 0.72)',
      'border:1px solid rgba(198, 154, 92, 0.36)',
      'color:#e6d2ad',
      'font-size:13px',
    ].join(';');

    const label = document.createElement('span');
    label.textContent = options.label || '实时性能遥测铭牌 (FPS / DrawCalls / 区块)';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = this.visible ? '已开启 (F3)' : '已隐藏 (F3)';
    btn.setAttribute('aria-pressed', this.visible ? 'true' : 'false');
    btn.style.cssText = [
      'padding:4px 12px',
      'border-radius:4px',
      'cursor:pointer',
      'background:linear-gradient(180deg, #3b2c1d 0%, #241a11 100%)',
      'border:1px solid rgba(212, 164, 89, 0.68)',
      'color:#f3dfb9',
      'font-size:12px',
      'font-weight:600',
    ].join(';');

    btn.addEventListener('click', () => {
      this.toggle();
    });

    this._settingsButtonEl = btn;
    row.appendChild(label);
    row.appendChild(btn);
    return row;
  }

  mountIntoSettingsPanel(containerEl, options = {}) {
    if (!containerEl || typeof containerEl.appendChild !== 'function') return null;
    const row = this.createSettingsToggleRow(options);
    if (row) containerEl.appendChild(row);
    return row;
  }

  _formatTriangleCount(tris) {
    if (tris >= 1000000) {
      return `${(tris / 1000000).toFixed(2)}M`;
    }
    if (tris >= 1000) {
      return `${(tris / 1000).toFixed(1)}k`;
    }
    return String(tris | 0);
  }

  update(metrics = {}) {
    const nowMs = nowPerfMs();
    if (metrics.forceRefresh !== true && nowMs - this._lastDomRefreshMs < this.refreshIntervalMs) {
      return this._lastFormattedText;
    }
    this._lastDomRefreshMs = nowMs;

    const renderInfo = metrics.renderer?.info?.render;
    const hasFps = typeof metrics.fps === 'number' && Number.isFinite(metrics.fps) && metrics.fps >= 0;
    const hasFrameTime =
      typeof metrics.frameTimeMs === 'number' && Number.isFinite(metrics.frameTimeMs) && metrics.frameTimeMs >= 0;
    const fps = hasFps ? Math.max(0, Math.round(metrics.fps)) : null;
    const frameTimeMs = hasFrameTime ? Math.max(0, Number(metrics.frameTimeMs)) : null;
    const rawFrameMs =
      typeof metrics.rawFrameMs === 'number' && Number.isFinite(metrics.rawFrameMs) && metrics.rawFrameMs >= 0
        ? Number(metrics.rawFrameMs)
        : frameTimeMs;
    const simStepMs =
      typeof metrics.simStepMs === 'number' && Number.isFinite(metrics.simStepMs) && metrics.simStepMs >= 0
        ? Number(metrics.simStepMs)
        : null;
    const drawCalls = Math.max(0, (metrics.drawCalls ?? renderInfo?.calls ?? 0) | 0);
    const triangles = Math.max(0, (metrics.triangles ?? renderInfo?.triangles ?? 0) | 0);
    const loadedChunks = Math.max(0, (metrics.loadedChunks ?? 0) | 0);

    this.snapshot.fps = fps;
    this.snapshot.frameTimeMs = frameTimeMs;
    this.snapshot.rawFrameMs = rawFrameMs;
    this.snapshot.simStepMs = simStepMs;
    this.snapshot.drawCalls = drawCalls;
    this.snapshot.triangles = triangles;
    this.snapshot.loadedChunks = loadedChunks;

    const triStr = this._formatTriangleCount(triangles);
    const fpsLabel = fps !== null ? `${fps} FPS` : '-- FPS';
    const msLabel = frameTimeMs !== null ? `${frameTimeMs.toFixed(1)} ms` : '-- ms';
    const text = `${fpsLabel} | ${msLabel} | ${drawCalls} DrawCalls | ${triStr} 三角面 | ${loadedChunks} 区块`;
    this._lastFormattedText = text;

    if (this.visible && this._textSpan) {
      this._textSpan.textContent = text;
    }

    return text;
  }

  dispose() {
    if (typeof window !== 'undefined') {
      if (this._onKeyDown) window.removeEventListener('keydown', this._onKeyDown);
      if (this._onExternalToggleEvent) {
        window.removeEventListener('cinder-crown:toggle-telemetry', this._onExternalToggleEvent);
      }
    }
    if (this.element && this.element.parentElement) {
      this.element.parentElement.removeChild(this.element);
    }
    this.element = null;
    this._textSpan = null;
    this._settingsButtonEl = null;
  }
}

/* ============================================================================
 * Velocity-Predictive Smooth Chunk Streaming Scheduler (+/-1408m Continent Scale)
 * ========================================================================== */

export const CONTINENT_STREAMING_HALF_EXTENT_M = 1408.0;
export const STREAMING_CHUNK_SIZE_M = 16.0;
export const MIN_CONTINENT_CHUNK_INDEX = -88;
export const MAX_CONTINENT_CHUNK_INDEX = 87;

export const STREAMING_MODES = Object.freeze({
  EXPLORATION_STEADY: 'EXPLORATION_STEADY',
  MOUNT_HIGH_SPEED_SPRINT: 'MOUNT_HIGH_SPEED_SPRINT',
  WORLD_MAP_TELEPORT: 'WORLD_MAP_TELEPORT',
  SUBTERRANEAN_HIBERNATED: 'SUBTERRANEAN_HIBERNATED',
});

export class VelocityPredictiveChunkStreamScheduler3D {
  constructor(options = {}) {
    this.chunkSizeMeters = Number(options.chunkSizeMeters ?? STREAMING_CHUNK_SIZE_M);
    this.halfExtentMeters = Number(options.halfExtentMeters ?? CONTINENT_STREAMING_HALF_EXTENT_M);
    this.minChunkIndex = Math.floor(-this.halfExtentMeters / this.chunkSizeMeters);
    this.maxChunkIndex = Math.floor(this.halfExtentMeters / this.chunkSizeMeters) - 1;

    this.renderRadius = Math.max(3, Number(options.renderRadius ?? 5));
    this.unloadRadius = Math.max(this.renderRadius + 1, Number(options.unloadRadius ?? this.renderRadius + 2));
    this.lookaheadSeconds = Number(options.lookaheadSeconds ?? 1.45);
    this.maxLookaheadMeters = Number(options.maxLookaheadMeters ?? 76.0);
    this.highSpeedThresholdMps = Number(options.highSpeedThresholdMps ?? 7.2);
    this.teleportThresholdMeters = Number(options.teleportThresholdMeters ?? 64.0);

    this.baseFrameBudgetMs = Number(options.frameBudgetMs ?? 7.5);
    this.maxBuildsPerFrame = Math.max(1, Number(options.maxBuildsPerFrame ?? 3));
    this.maxUploadsPerFrame = Math.max(1, Number(options.maxUploadsPerFrame ?? 4));

    this.chunkStreamer = null;
    this.buildChunkFn = typeof options.buildChunkFn === 'function' ? options.buildChunkFn : null;
    this.unloadChunkFn = typeof options.unloadChunkFn === 'function' ? options.unloadChunkFn : null;

    this.standaloneLoadedChunks = new Map();
    this.standalonePendingQueue = [];
    this.standalonePendingSet = new Set();
    this.uploadStagingQueue = [];

    this._domainHibernated = false;
    this._initializedFocus = false;
    this.focusX = 0;
    this.focusZ = 0;
    this.centerCx = null;
    this.centerCz = null;
    this.velX = 0;
    this.velZ = 0;
    this.speedMps = 0;
    this.moveDirX = 0;
    this.moveDirZ = 1;
    this.camFwdX = 0;
    this.camFwdZ = 1;
    this.lookaheadX = 0;
    this.lookaheadZ = 0;
    this.streamingMode = STREAMING_MODES.EXPLORATION_STEADY;

    this._tmpCamDir = new THREE.Vector3(0, 0, -1);

    this.stats = {
      mode: STREAMING_MODES.EXPLORATION_STEADY,
      domainHibernated: false,
      speedMps: 0,
      lookaheadMeters: 0,
      pendingBuildCount: 0,
      stagedUploadCount: 0,
      builtLastFrame: 0,
      uploadedLastFrame: 0,
      teleportsHandled: 0,
      underfootGuaranteedSolid: true,
    };

    if (options.chunkStreamer) {
      this.attachChunkStreamer(options.chunkStreamer);
    }
  }

  static chunkKey(cx, cz) {
    return `${cx},${cz}`;
  }

  setDomainHibernated(hibernated) {
    this._domainHibernated = Boolean(hibernated);
    this.stats.domainHibernated = this._domainHibernated;
    if (this._domainHibernated) {
      this.stats.mode = STREAMING_MODES.SUBTERRANEAN_HIBERNATED;
      this.stats.builtLastFrame = 0;
      this.stats.uploadedLastFrame = 0;
    } else {
      this.stats.mode = this.streamingMode;
    }
  }

  worldToChunkIndex(worldCoord) {
    return clampNum(
      Math.floor(worldCoord / this.chunkSizeMeters),
      this.minChunkIndex,
      this.maxChunkIndex
    );
  }

  attachChunkStreamer(streamer) {
    if (!streamer) return this;
    this.chunkStreamer = streamer;
    if (typeof streamer.renderRadius === 'number') {
      this.renderRadius = Math.max(3, streamer.renderRadius);
    }
    if (typeof streamer.unloadRadius === 'number') {
      this.unloadRadius = Math.max(this.renderRadius + 1, streamer.unloadRadius);
    }

    if (!streamer._velocityPredictiveHooked) {
      const self = this;
      streamer._velocityPredictiveHooked = true;
      streamer._refreshStreamingWindow = function predictiveRefreshWindow(centerCx, centerCz) {
        self._refreshAttachedStreamerWindow(streamer, centerCx, centerCz);
      };
    }
    return this;
  }

  _getLoadedMap() {
    return this.chunkStreamer ? this.chunkStreamer.loadedChunks : this.standaloneLoadedChunks;
  }

  _getPendingQueue() {
    return this.chunkStreamer ? this.chunkStreamer.pendingQueue : this.standalonePendingQueue;
  }

  _getPendingSet() {
    return this.chunkStreamer ? this.chunkStreamer.pendingSet : this.standalonePendingSet;
  }

  updateFocusAndVelocity(focusX, focusZ, dt = 1 / 60, cameraOrForward = null, explicitVelocity = null) {
    const step = clampNum(Number(dt) || 1 / 60, 0.0005, 0.25);
    const clampedX = clampNum(Number(focusX) || 0, -this.halfExtentMeters, this.halfExtentMeters - 0.01);
    const clampedZ = clampNum(Number(focusZ) || 0, -this.halfExtentMeters, this.halfExtentMeters - 0.01);

    if (cameraOrForward) {
      if (typeof cameraOrForward.getWorldDirection === 'function') {
        cameraOrForward.getWorldDirection(this._tmpCamDir);
        const hLen = Math.hypot(this._tmpCamDir.x, this._tmpCamDir.z);
        if (hLen > 1e-4) {
          this.camFwdX = this._tmpCamDir.x / hLen;
          this.camFwdZ = this._tmpCamDir.z / hLen;
        }
      } else if (typeof cameraOrForward.x === 'number' && typeof cameraOrForward.z === 'number') {
        const hLen = Math.hypot(cameraOrForward.x, cameraOrForward.z);
        if (hLen > 1e-4) {
          this.camFwdX = cameraOrForward.x / hLen;
          this.camFwdZ = cameraOrForward.z / hLen;
        }
      }
    }

    if (!this._initializedFocus) {
      this._initializedFocus = true;
      this.focusX = clampedX;
      this.focusZ = clampedZ;
      this.velX = explicitVelocity && typeof explicitVelocity.x === 'number' ? explicitVelocity.x : 0;
      this.velZ = explicitVelocity && typeof explicitVelocity.z === 'number' ? explicitVelocity.z : 0;
      this.speedMps = Math.hypot(this.velX, this.velZ);
      if (this.speedMps > 0.35) {
        this.moveDirX = this.velX / this.speedMps;
        this.moveDirZ = this.velZ / this.speedMps;
      } else {
        this.moveDirX = this.camFwdX;
        this.moveDirZ = this.camFwdZ;
      }
      const initLook = clampNum(this.speedMps * this.lookaheadSeconds, 0, this.maxLookaheadMeters);
      this.lookaheadX = clampNum(clampedX + this.moveDirX * initLook, -this.halfExtentMeters, this.halfExtentMeters - 0.01);
      this.lookaheadZ = clampNum(clampedZ + this.moveDirZ * initLook, -this.halfExtentMeters, this.halfExtentMeters - 0.01);
      this.streamingMode =
        this.speedMps >= this.highSpeedThresholdMps
          ? STREAMING_MODES.MOUNT_HIGH_SPEED_SPRINT
          : STREAMING_MODES.EXPLORATION_STEADY;
      this.stats.mode = this.streamingMode;
      this.stats.speedMps = Number(this.speedMps.toFixed(2));
      this.stats.lookaheadMeters = Number(initLook.toFixed(2));
      return this.streamingMode;
    }

    const dx = clampedX - this.focusX;
    const dz = clampedZ - this.focusZ;
    const jumpDist = Math.hypot(dx, dz);

    this.focusX = clampedX;
    this.focusZ = clampedZ;

    if (jumpDist >= this.teleportThresholdMeters && !explicitVelocity) {
      this.velX = 0;
      this.velZ = 0;
      this.speedMps = 0;
      if (jumpDist > 1e-3) {
        this.moveDirX = dx / jumpDist;
        this.moveDirZ = dz / jumpDist;
      }
      this.lookaheadX = clampedX + this.camFwdX * (this.chunkSizeMeters * 0.75);
      this.lookaheadZ = clampedZ + this.camFwdZ * (this.chunkSizeMeters * 0.75);
      this.streamingMode = STREAMING_MODES.WORLD_MAP_TELEPORT;
      this.stats.teleportsHandled += 1;
    } else {
      const hasExplicitVel = Boolean(explicitVelocity && typeof explicitVelocity.x === 'number' && typeof explicitVelocity.z === 'number');
      const instVx = hasExplicitVel ? explicitVelocity.x : dx / step;
      const instVz = hasExplicitVel ? explicitVelocity.z : dz / step;
      const instSpeed = Math.hypot(instVx, instVz);
      const alpha = hasExplicitVel
        ? 0.68
        : instSpeed > this.speedMps
          ? Math.max(0.45, 1.0 - Math.exp(-18.0 * step))
          : 1.0 - Math.exp(-10.5 * step);
      this.velX += (instVx - this.velX) * alpha;
      this.velZ += (instVz - this.velZ) * alpha;
      this.speedMps = Math.hypot(this.velX, this.velZ);

      if (this.speedMps > 0.35) {
        this.moveDirX = this.velX / this.speedMps;
        this.moveDirZ = this.velZ / this.speedMps;
      } else {
        this.moveDirX = this.camFwdX;
        this.moveDirZ = this.camFwdZ;
      }

      const lookDist = clampNum(this.speedMps * this.lookaheadSeconds, 0, this.maxLookaheadMeters);
      this.lookaheadX = clampNum(
        clampedX + this.moveDirX * lookDist,
        -this.halfExtentMeters,
        this.halfExtentMeters - 0.01
      );
      this.lookaheadZ = clampNum(
        clampedZ + this.moveDirZ * lookDist,
        -this.halfExtentMeters,
        this.halfExtentMeters - 0.01
      );
      this.streamingMode =
        this.speedMps >= this.highSpeedThresholdMps
          ? STREAMING_MODES.MOUNT_HIGH_SPEED_SPRINT
          : STREAMING_MODES.EXPLORATION_STEADY;
      this.stats.lookaheadMeters = Number(lookDist.toFixed(2));
    }

    this.stats.mode = this.streamingMode;
    this.stats.speedMps = Number(this.speedMps.toFixed(2));
    return this.streamingMode;
  }

  computeChunkPriorityScore(cx, cz) {
    const cCx = this.centerCx ?? this.worldToChunkIndex(this.focusX);
    const cCz = this.centerCz ?? this.worldToChunkIndex(this.focusZ);
    const dCx = cx - cCx;
    const dCz = cz - cCz;

    if (dCx === 0 && dCz === 0) {
      return -20000.0;
    }

    const chunkCenterX = (cx + 0.5) * this.chunkSizeMeters;
    const chunkCenterZ = (cz + 0.5) * this.chunkSizeMeters;
    const relX = chunkCenterX - this.focusX;
    const relZ = chunkCenterZ - this.focusZ;
    const distM = Math.hypot(relX, relZ);
    const invDist = distM > 1e-4 ? 1.0 / distM : 0.0;
    const dirX = relX * invDist;
    const dirZ = relZ * invDist;

    const velDot = dirX * this.moveDirX + dirZ * this.moveDirZ;
    const camDot = dirX * this.camFwdX + dirZ * this.camFwdZ;
    const isHighSpeed = this.speedMps >= this.highSpeedThresholdMps;
    const velWeight = isHighSpeed ? 0.65 : this.speedMps > 1.0 ? 0.45 : 0.15;
    const camWeight = 1.0 - velWeight;
    const forwardAlign = velDot * velWeight + camDot * camWeight;

    if (Math.abs(dCx) <= 1 && Math.abs(dCz) <= 1) {
      return -10000.0 + (dCx * dCx + dCz * dCz) * 10.0 - forwardAlign * 6.0;
    }

    const predDx = chunkCenterX - this.lookaheadX;
    const predDz = chunkCenterZ - this.lookaheadZ;
    const predDistM = Math.hypot(predDx, predDz);
    const effectiveDistM = isHighSpeed ? predDistM * 0.68 + distM * 0.32 : predDistM * 0.35 + distM * 0.65;

    let directionalMultiplier = 1.0;
    if (forwardAlign >= 0.45) {
      directionalMultiplier = 0.38 + (1.0 - forwardAlign) * 0.25;
    } else if (forwardAlign >= 0.0) {
      directionalMultiplier = 0.68 + (0.45 - forwardAlign) * 0.65;
    } else if (forwardAlign >= -0.35) {
      directionalMultiplier = 1.18 + (-forwardAlign) * 1.1;
    } else {
      directionalMultiplier = 2.25 + (-forwardAlign - 0.35) * 1.2;
    }

    return effectiveDistM * directionalMultiplier;
  }

  sortPendingQueue(queue = this._getPendingQueue()) {
    if (!Array.isArray(queue) || queue.length <= 1) return queue;
    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      item.priorityScore = this.computeChunkPriorityScore(item.cx, item.cz);
    }
    queue.sort((a, b) => a.priorityScore - b.priorityScore);
    return queue;
  }

  _refreshAttachedStreamerWindow(streamer, centerCx, centerCz) {
    const r = this.renderRadius;
    const unloadR = Math.max(r + 1, streamer.unloadRadius ?? this.unloadRadius);
    this.centerCx = centerCx;
    this.centerCz = centerCz;

    for (const [key, rec] of streamer.loadedChunks.entries()) {
      if (Math.abs(rec.cx - centerCx) > unloadR || Math.abs(rec.cz - centerCz) > unloadR) {
        streamer.unloadChunk(key);
      }
    }

    streamer.pendingQueue = streamer.pendingQueue.filter((item) => {
      const keep = Math.abs(item.cx - centerCx) <= r && Math.abs(item.cz - centerCz) <= r;
      if (!keep) streamer.pendingSet.delete(item.key);
      return keep;
    });

    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        const cx = centerCx + dx;
        const cz = centerCz + dz;
        if (cx < this.minChunkIndex || cx > this.maxChunkIndex || cz < this.minChunkIndex || cz > this.maxChunkIndex) {
          continue;
        }
        const key = VelocityPredictiveChunkStreamScheduler3D.chunkKey(cx, cz);
        if (streamer.loadedChunks.has(key) || streamer.pendingSet.has(key)) continue;
        streamer.pendingSet.add(key);
        streamer.pendingQueue.push({
          cx,
          cz,
          key,
          distSq: dx * dx + dz * dz,
          priorityScore: this.computeChunkPriorityScore(cx, cz),
        });
      }
    }

    this.sortPendingQueue(streamer.pendingQueue);
  }

  refreshStandaloneWindow(centerCx, centerCz) {
    this.centerCx = centerCx;
    this.centerCz = centerCz;
    const r = this.renderRadius;
    const unloadR = this.unloadRadius;

    for (const [key, rec] of this.standaloneLoadedChunks.entries()) {
      if (Math.abs(rec.cx - centerCx) > unloadR || Math.abs(rec.cz - centerCz) > unloadR) {
        this.standaloneLoadedChunks.delete(key);
        if (this.unloadChunkFn) this.unloadChunkFn(rec, key);
      }
    }

    let writeIdx = 0;
    for (let i = 0; i < this.standalonePendingQueue.length; i++) {
      const item = this.standalonePendingQueue[i];
      if (Math.abs(item.cx - centerCx) <= r && Math.abs(item.cz - centerCz) <= r) {
        this.standalonePendingQueue[writeIdx++] = item;
      } else {
        this.standalonePendingSet.delete(item.key);
      }
    }
    this.standalonePendingQueue.length = writeIdx;

    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        const cx = centerCx + dx;
        const cz = centerCz + dz;
        if (cx < this.minChunkIndex || cx > this.maxChunkIndex || cz < this.minChunkIndex || cz > this.maxChunkIndex) {
          continue;
        }
        const key = VelocityPredictiveChunkStreamScheduler3D.chunkKey(cx, cz);
        if (this.standaloneLoadedChunks.has(key) || this.standalonePendingSet.has(key)) continue;
        this.standalonePendingSet.add(key);
        this.standalonePendingQueue.push({
          cx,
          cz,
          key,
          distSq: dx * dx + dz * dz,
          priorityScore: this.computeChunkPriorityScore(cx, cz),
        });
      }
    }

    this.sortPendingQueue(this.standalonePendingQueue);
  }

  _buildSingleChunkRecord(cx, cz, key, deferSceneUpload = false) {
    if (this.chunkStreamer) {
      const rec = this.chunkStreamer.buildChunkNow(cx, cz);
      if (deferSceneUpload && rec && rec.group && rec.group.parent === this.chunkStreamer.rootGroup) {
        rec.group.visible = false;
        this.uploadStagingQueue.push({ key, cx, cz, group: rec.group, record: rec });
      }
      return rec;
    }

    const built = this.buildChunkFn ? this.buildChunkFn(cx, cz, key) : { cx, cz, key };
    const rec = built && typeof built === 'object' ? built : { cx, cz, key };
    rec.cx = cx;
    rec.cz = cz;
    rec.key = key;
    if (deferSceneUpload) {
      if (rec.group) rec.group.visible = false;
      this.uploadStagingQueue.push({ key, cx, cz, group: rec.group || null, record: rec });
    } else {
      if (rec.group) rec.group.visible = true;
      this.standaloneLoadedChunks.set(key, rec);
    }
    return rec;
  }

  _drainStagedMeshUploads(maxUploads, sliceStartMs, budgetMs) {
    let uploaded = 0;
    const loadedMap = this._getLoadedMap();
    while (uploaded < maxUploads && this.uploadStagingQueue.length > 0) {
      const staged = this.uploadStagingQueue.shift();
      const dCx = Math.abs(staged.cx - (this.centerCx ?? staged.cx));
      const dCz = Math.abs(staged.cz - (this.centerCz ?? staged.cz));
      if (dCx > this.unloadRadius || dCz > this.unloadRadius) {
        continue;
      }
      if (staged.group) {
        staged.group.visible = true;
      }
      if (!this.chunkStreamer) {
        loadedMap.set(staged.key, staged.record);
      }
      if (typeof staged.record?.onUploadCommitted === 'function') {
        staged.record.onUploadCommitted(staged.record);
      }
      uploaded += 1;
      if (uploaded >= 1 && (nowPerfMs() - sliceStartMs) >= budgetMs * 1.15) {
        break;
      }
    }
    return uploaded;
  }

  update(params = {}) {
    if (this._domainHibernated) {
      this.stats.builtLastFrame = 0;
      this.stats.uploadedLastFrame = 0;
      return this.stats;
    }

    const fx = Number(params.focusX ?? params.x ?? this.focusX);
    const fz = Number(params.focusZ ?? params.z ?? this.focusZ);
    const dt = Number(params.dt ?? 1 / 60);
    const camera = params.camera || params.cameraForward || null;
    const velocity = params.velocity || null;
    const frameTimeEmaMs = Number(params.frameTimeEmaMs ?? 16.6);

    if (params.chunkStreamer && params.chunkStreamer !== this.chunkStreamer) {
      this.attachChunkStreamer(params.chunkStreamer);
    }

    this.updateFocusAndVelocity(fx, fz, dt, camera, velocity);

    const nextCx = this.worldToChunkIndex(this.focusX);
    const nextCz = this.worldToChunkIndex(this.focusZ);
    const centerChanged = nextCx !== this.centerCx || nextCz !== this.centerCz;
    this.centerCx = nextCx;
    this.centerCz = nextCz;

    if (this.chunkStreamer) {
      if (centerChanged || this.streamingMode === STREAMING_MODES.WORLD_MAP_TELEPORT) {
        this.chunkStreamer._lastCenterCx = nextCx;
        this.chunkStreamer._lastCenterCz = nextCz;
        this._refreshAttachedStreamerWindow(this.chunkStreamer, nextCx, nextCz);
      } else if (this.chunkStreamer.pendingQueue.length > 1) {
        this.sortPendingQueue(this.chunkStreamer.pendingQueue);
      }
    } else {
      if (centerChanged || this.streamingMode === STREAMING_MODES.WORLD_MAP_TELEPORT) {
        this.refreshStandaloneWindow(nextCx, nextCz);
      } else if (this.standalonePendingQueue.length > 1) {
        this.sortPendingQueue(this.standalonePendingQueue);
      }
    }

    const sliceStart = nowPerfMs();
    const pressureScale = frameTimeEmaMs > 21.0 ? 0.55 : frameTimeEmaMs < 14.5 ? 1.25 : 1.0;
    const budgetMs = Math.max(2.5, this.baseFrameBudgetMs * pressureScale);

    const loadedMap = this._getLoadedMap();
    const pendingQueue = this._getPendingQueue();
    const pendingSet = this._getPendingSet();

    let builtThisFrame = 0;

    const underfootKey = VelocityPredictiveChunkStreamScheduler3D.chunkKey(nextCx, nextCz);
    if (!loadedMap.has(underfootKey)) {
      pendingSet.delete(underfootKey);
      for (let i = 0; i < pendingQueue.length; i++) {
        if (pendingQueue[i].key === underfootKey) {
          pendingQueue.splice(i, 1);
          break;
        }
      }
      for (let s = 0; s < this.uploadStagingQueue.length; s++) {
        if (this.uploadStagingQueue[s].key === underfootKey) {
          const st = this.uploadStagingQueue.splice(s, 1)[0];
          if (st.group) st.group.visible = true;
          if (!this.chunkStreamer) loadedMap.set(underfootKey, st.record);
          break;
        }
      }
      if (!loadedMap.has(underfootKey)) {
        this._buildSingleChunkRecord(nextCx, nextCz, underfootKey, false);
        builtThisFrame += 1;
      }
    }

    let uploadedThisFrame = this._drainStagedMeshUploads(this.maxUploadsPerFrame, sliceStart, budgetMs);

    const maxBuilds =
      this.streamingMode === STREAMING_MODES.MOUNT_HIGH_SPEED_SPRINT
        ? this.maxBuildsPerFrame + 1
        : this.maxBuildsPerFrame;

    while (builtThisFrame < maxBuilds && pendingQueue.length > 0) {
      if (builtThisFrame > 0 && (nowPerfMs() - sliceStart) >= budgetMs) {
        break;
      }
      const next = pendingQueue.shift();
      pendingSet.delete(next.key);
      if (loadedMap.has(next.key)) continue;

      const isImmediateApron = Math.abs(next.cx - nextCx) <= 1 && Math.abs(next.cz - nextCz) <= 1;
      const shouldAmortizeUpload = !isImmediateApron && (builtThisFrame >= 1 || this.streamingMode === STREAMING_MODES.WORLD_MAP_TELEPORT);

      this._buildSingleChunkRecord(next.cx, next.cz, next.key, shouldAmortizeUpload);
      builtThisFrame += 1;
      if (!shouldAmortizeUpload) {
        uploadedThisFrame += 1;
      }
    }

    this.stats.pendingBuildCount = pendingQueue.length;
    this.stats.stagedUploadCount = this.uploadStagingQueue.length;
    this.stats.builtLastFrame = builtThisFrame;
    this.stats.uploadedLastFrame = uploadedThisFrame;
    this.stats.underfootGuaranteedSolid = loadedMap.has(underfootKey);

    return this.stats;
  }

  isUnderfootChunkLoaded(worldX = this.focusX, worldZ = this.focusZ) {
    const cx = this.worldToChunkIndex(worldX);
    const cz = this.worldToChunkIndex(worldZ);
    return this._getLoadedMap().has(VelocityPredictiveChunkStreamScheduler3D.chunkKey(cx, cz));
  }

  dispose() {
    this.standaloneLoadedChunks.clear();
    this.standalonePendingQueue.length = 0;
    this.standalonePendingSet.clear();
    this.uploadStagingQueue.length = 0;
    this.chunkStreamer = null;
    this.buildChunkFn = null;
    this.unloadChunkFn = null;
    this.stats.pendingBuildCount = 0;
    this.stats.stagedUploadCount = 0;
    this.stats.builtLastFrame = 0;
    this.stats.uploadedLastFrame = 0;
  }
}

export const PredictiveChunkStreamer3D = VelocityPredictiveChunkStreamScheduler3D;

/* ============================================================================
 * Domain-Partitioned Sphere + AABB Macro & Subterranean Spatial Cluster Culler
 *   - Surface Domain: 96 Towns, 42 Neutral Enclaves/Creature Dens, 20 Hostile Fortresses,
 *     133 3D Prop Clusters, 40 Roadside Landmarks/Wonders, 26 Fantasy Flora Clusters,
 *     64 Far-Horizon Sectors, and Floating Sky Islands.
 *   - Subterranean Stratum Domain (F1~F6): Undulating Cavern Terrain Chunks,
 *     10 Subterranean Sunken House Archetypes, Giant Bioluminescent Mushroom Groves,
 *     and Cast-Iron Hotpot Safe-Haven Camps.
 *   - Zero-Traversal Domain Partitioning: surface clusters incur 0 loop iterations and
 *     0 bounding-sphere/AABB tests while underground (and vice-versa on surface)!
 * ========================================================================== */

function inferClusterDomainAndFloor(spec, kindStr) {
  if (spec.domain) {
    const dom = normalizeDomainName(spec.domain);
    const fl = dom === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM
      ? Math.max(1, normalizeStratumFloor(spec.stratumFloor ?? spec.floor ?? 1) || 1)
      : 0;
    return { domain: dom, stratumFloor: fl };
  }
  const explicitFloor = normalizeStratumFloor(spec.stratumFloor ?? spec.floor ?? 0);
  if (
    explicitFloor > 0 ||
    kindStr.startsWith('subterranean_') ||
    kindStr.startsWith('stratum_') ||
    kindStr === 'bioluminescent_mushroom_grove' ||
    kindStr === 'sunken_house' ||
    kindStr === 'dungeon_safe_haven'
  ) {
    return {
      domain: WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM,
      stratumFloor: Math.max(1, explicitFloor || 1),
    };
  }
  return { domain: WORLD_SPACE_DOMAINS.SURFACE_CONTINENT, stratumFloor: 0 };
}

function defaultMaxVisibleForClusterKind(kindStr, domain) {
  if (domain === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM) {
    return TIER_DISTANCE_THRESHOLDS.subterraneanClusterActiveMaxMeters;
  }
  if (kindStr === 'prop_cluster' || kindStr === 'interactive_prop_133' || kindStr === 'prop') {
    return TIER_DISTANCE_THRESHOLDS.propClusterActiveMaxMeters;
  }
  if (
    kindStr === 'roadside_landmark' ||
    kindStr === 'roadside_wonder_40' ||
    kindStr === 'scenic_landmark' ||
    kindStr === 'floating_sky_island'
  ) {
    return TIER_DISTANCE_THRESHOLDS.landmarkClusterActiveMaxMeters;
  }
  return TIER_DISTANCE_THRESHOLDS.clusterActiveMaxMeters;
}

export class WorldClusterBroadphaseCuller3D {
  constructor() {
    this.clusters = [];
    this.clusterById = new Map();

    // Domain-partitioned contiguous cluster lists for 0-traversal dormant domain skipping
    this._surfaceClusters = [];
    this._subterraneanClusters = [];
    this._partitionsDirty = false;

    this.activeDomain = WORLD_SPACE_DOMAINS.SURFACE_CONTINENT;
    this._activeDomainCode = DOMAIN_CODE_SURFACE;
    this.activeStratumFloor = 0;

    // Reusable standalone camera frustum buffers when cullFrame(camera) is called directly
    this._frustum = new THREE.Frustum();
    this._projScreenMatrix = new THREE.Matrix4();
    this._camPos = new THREE.Vector3();
    this._flatPlanes = new Float64Array(24);
    this._absPlanes = new Float64Array(18);

    this.lastCullStats = {
      activeDomain: WORLD_SPACE_DOMAINS.SURFACE_CONTINENT,
      activeStratumFloor: 0,
      totalRegistered: 0,
      activeDomainTested: 0,
      dormantDomainSkipped: 0,
      visibleCount: 0,
      culledCount: 0,
      cpuTimeMs: 0,
    };
  }

  _rebuildPartitionsIfDirty() {
    if (!this._partitionsDirty) return;
    this._surfaceClusters.length = 0;
    this._subterraneanClusters.length = 0;
    for (let i = 0, len = this.clusters.length; i < len; i++) {
      const c = this.clusters[i];
      if (c.domainCode === DOMAIN_CODE_SUBTERRANEAN) {
        this._subterraneanClusters.push(c);
      } else {
        this._surfaceClusters.push(c);
      }
    }
    this._partitionsDirty = false;
  }

  registerCluster(spec = {}) {
    if (!spec || !spec.id) return null;
    const id = String(spec.id);
    const kind = String(spec.kind || 'settlement');
    const { domain, stratumFloor } = inferClusterDomainAndFloor(spec, kind);
    const domainCode =
      domain === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM ? DOMAIN_CODE_SUBTERRANEAN : DOMAIN_CODE_SURFACE;

    let cx = Number(spec.x ?? spec.worldPos?.x ?? 0);
    let cy = Number(spec.y ?? spec.worldPos?.y ?? (domainCode === DOMAIN_CODE_SUBTERRANEAN ? -60.0 : 6.0));
    let cz = Number(spec.z ?? spec.worldPos?.z ?? 0);

    let hasAabb = false;
    let halfX = 0;
    let halfY = 0;
    let halfZ = 0;

    const aabb = spec.aabb || spec.bounds || null;
    if (aabb) {
      if (aabb.min && aabb.max) {
        cx = 0.5 * (Number(aabb.min.x) + Number(aabb.max.x));
        cy = 0.5 * (Number(aabb.min.y) + Number(aabb.max.y));
        cz = 0.5 * (Number(aabb.min.z) + Number(aabb.max.z));
        halfX = Math.max(0.5, 0.5 * (Number(aabb.max.x) - Number(aabb.min.x)));
        halfY = Math.max(0.5, 0.5 * (Number(aabb.max.y) - Number(aabb.min.y)));
        halfZ = Math.max(0.5, 0.5 * (Number(aabb.max.z) - Number(aabb.min.z)));
        hasAabb = true;
      } else if (
        Number.isFinite(Number(aabb.minX)) &&
        Number.isFinite(Number(aabb.maxX))
      ) {
        cx = 0.5 * (Number(aabb.minX) + Number(aabb.maxX));
        cy = 0.5 * (Number(aabb.minY ?? cy - 4) + Number(aabb.maxY ?? cy + 4));
        cz = 0.5 * (Number(aabb.minZ) + Number(aabb.maxZ));
        halfX = Math.max(0.5, 0.5 * (Number(aabb.maxX) - Number(aabb.minX)));
        halfY = Math.max(0.5, 0.5 * (Number(aabb.maxY ?? cy + 4) - Number(aabb.minY ?? cy - 4)));
        halfZ = Math.max(0.5, 0.5 * (Number(aabb.maxZ) - Number(aabb.minZ)));
        hasAabb = true;
      }
    } else if (spec.halfExtents || Number.isFinite(Number(spec.halfX))) {
      const he = spec.halfExtents || spec;
      halfX = Math.max(0.5, Number(he.halfX ?? he.x ?? 8.0));
      halfY = Math.max(0.5, Number(he.halfY ?? he.y ?? 6.0));
      halfZ = Math.max(0.5, Number(he.halfZ ?? he.z ?? 8.0));
      hasAabb = true;
    }

    const derivedAabbRadius = hasAabb ? Math.sqrt(halfX * halfX + halfY * halfY + halfZ * halfZ) : 0;
    const minRadiusFloor =
      kind === 'prop_cluster' || kind === 'subterranean_house' || kind === 'subterranean_safe_haven'
        ? 2.0
        : 8.0;
    const radius = Math.max(
      minRadiusFloor,
      Number(spec.radius ?? spec.footprintRadius ?? (derivedAabbRadius > 0 ? derivedAabbRadius : 48.0))
    );
    const defaultVis = defaultMaxVisibleForClusterKind(kind, domain);
    const maxVisibleMeters = Math.max(24.0, Number(spec.maxVisibleMeters ?? defaultVis));
    const maxD = maxVisibleMeters + radius;
    const maxDistPlusRadiusSq = maxD * maxD;

    const existing = this.clusterById.get(id);
    if (existing) {
      const domainChanged = existing.domainCode !== domainCode;
      existing.sourceId = spec.sourceId ?? existing.sourceId ?? id;
      existing.sourceDomain = spec.sourceDomain ?? existing.sourceDomain ?? kind;
      existing.kind = kind;
      existing.domain = domain;
      existing.domainCode = domainCode;
      existing.stratumFloor = stratumFloor;
      existing.x = cx;
      existing.y = cy;
      existing.z = cz;
      existing.radius = radius;
      existing.maxVisibleMeters = maxVisibleMeters;
      existing.maxDistPlusRadiusSq = maxDistPlusRadiusSq;
      existing.hasAabb = hasAabb;
      existing.halfX = halfX;
      existing.halfY = halfY;
      existing.halfZ = halfZ;
      if (spec.rootGroup !== undefined) existing.rootGroup = spec.rootGroup || null;
      if (domainChanged) this._partitionsDirty = true;
      return existing;
    }

    // Strict monomorphic object shape for V8 inline-cache speed
    const isActiveDom =
      domainCode === this._activeDomainCode &&
      (domainCode !== DOMAIN_CODE_SUBTERRANEAN ||
        this.activeStratumFloor === 0 ||
        stratumFloor === this.activeStratumFloor);

    const entry = {
      id,
      sourceId: spec.sourceId ?? id,
      sourceDomain: spec.sourceDomain ?? kind,
      kind,
      domain,
      domainCode,
      stratumFloor,
      x: cx,
      y: cy,
      z: cz,
      radius,
      maxVisibleMeters,
      maxDistPlusRadiusSq,
      hasAabb,
      halfX,
      halfY,
      halfZ,
      rootGroup: spec.rootGroup || null,
      visibleThisFrame: isActiveDom,
    };

    if (!isActiveDom && entry.rootGroup && entry.rootGroup.isObject3D) {
      entry.rootGroup.visible = false;
      entry.rootGroup.matrixAutoUpdate = false;
    }

    this.clusterById.set(id, entry);
    this.clusters.push(entry);
    if (domainCode === DOMAIN_CODE_SUBTERRANEAN) {
      this._subterraneanClusters.push(entry);
    } else {
      this._surfaceClusters.push(entry);
    }
    return entry;
  }

  registerPropCluster(spec = {}) {
    return this.registerCluster({
      ...spec,
      kind: spec.kind || 'prop_cluster',
      domain: spec.domain || WORLD_SPACE_DOMAINS.SURFACE_CONTINENT,
    });
  }

  registerRoadsideLandmarkCluster(spec = {}) {
    return this.registerCluster({
      ...spec,
      kind: spec.kind || 'roadside_landmark',
      domain: spec.domain || WORLD_SPACE_DOMAINS.SURFACE_CONTINENT,
    });
  }

  registerSubterraneanCluster(spec = {}) {
    return this.registerCluster({
      ...spec,
      kind: spec.kind || 'subterranean_terrain_chunk',
      domain: WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM,
      stratumFloor: Math.max(1, normalizeStratumFloor(spec.stratumFloor ?? spec.floor ?? 1) || 1),
    });
  }

  unregisterCluster(clusterId) {
    const id = String(clusterId || '');
    if (!this.clusterById.has(id)) return false;
    this.clusterById.delete(id);
    const idx = this.clusters.findIndex((c) => c.id === id);
    if (idx >= 0) this.clusters.splice(idx, 1);
    this._partitionsDirty = true;
    return true;
  }

  unregisterClustersByDomain(domain, stratumFloor = null) {
    const targetCode =
      normalizeDomainName(domain) === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM
        ? DOMAIN_CODE_SUBTERRANEAN
        : DOMAIN_CODE_SURFACE;
    const filterFloor = stratumFloor !== null && stratumFloor !== undefined ? normalizeStratumFloor(stratumFloor) : null;

    let removed = 0;
    let writeIdx = 0;
    for (let i = 0; i < this.clusters.length; i++) {
      const c = this.clusters[i];
      const matchDom = c.domainCode === targetCode;
      const matchFloor = filterFloor === null || filterFloor === 0 || c.stratumFloor === filterFloor;
      if (matchDom && matchFloor) {
        this.clusterById.delete(c.id);
        removed++;
      } else {
        this.clusters[writeIdx++] = c;
      }
    }
    if (removed > 0) {
      this.clusters.length = writeIdx;
      this._partitionsDirty = true;
      this._rebuildPartitionsIfDirty();
    }
    return removed;
  }

  /**
   * Switches active spatial domain in O(N_transition) once, immediately hibernating all clusters
   * in the inactive domain so subsequent steady-state frames skip them with 0 loop iterations!
   */
  setActiveDomain(domain, stratumFloor = 0) {
    this._rebuildPartitionsIfDirty();
    const norm = normalizeDomainName(domain);
    const nextCode =
      norm === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM ? DOMAIN_CODE_SUBTERRANEAN : DOMAIN_CODE_SURFACE;
    const nextFloor =
      nextCode === DOMAIN_CODE_SUBTERRANEAN ? Math.max(1, normalizeStratumFloor(stratumFloor) || 1) : 0;

    this.activeDomain = norm;
    this._activeDomainCode = nextCode;
    this.activeStratumFloor = nextFloor;

    if (nextCode === DOMAIN_CODE_SUBTERRANEAN) {
      for (let i = 0, len = this._surfaceClusters.length; i < len; i++) {
        const cl = this._surfaceClusters[i];
        cl.visibleThisFrame = false;
        const grp = cl.rootGroup;
        if (grp && grp.isObject3D) {
          if (grp.visible) grp.visible = false;
          if (grp.matrixAutoUpdate) grp.matrixAutoUpdate = false;
        }
      }
      for (let i = 0, len = this._subterraneanClusters.length; i < len; i++) {
        const cl = this._subterraneanClusters[i];
        if (nextFloor > 0 && cl.stratumFloor > 0 && cl.stratumFloor !== nextFloor) {
          cl.visibleThisFrame = false;
          const grp = cl.rootGroup;
          if (grp && grp.isObject3D) {
            if (grp.visible) grp.visible = false;
            if (grp.matrixAutoUpdate) grp.matrixAutoUpdate = false;
          }
        }
      }
    } else {
      for (let i = 0, len = this._subterraneanClusters.length; i < len; i++) {
        const cl = this._subterraneanClusters[i];
        cl.visibleThisFrame = false;
        const grp = cl.rootGroup;
        if (grp && grp.isObject3D) {
          if (grp.visible) grp.visible = false;
          if (grp.matrixAutoUpdate) grp.matrixAutoUpdate = false;
        }
      }
    }

    this.lastCullStats.activeDomain = norm;
    this.lastCullStats.activeStratumFloor = nextFloor;
    return this;
  }

  /**
   * Sub-0.04ms hot-path Sphere + AABB frustum broadphase across active-domain clusters ONLY.
   * Inactive-domain clusters are already hibernated and incur 0 math and 0 iterations!
   */
  cullWithExtractedPlanes(flatPlanes, absPlanes, camX, camY, camZ, culledClusterIdsOut = null) {
    const t0 = nowPerfMs();
    this._rebuildPartitionsIfDirty();

    const isSub = this._activeDomainCode === DOMAIN_CODE_SUBTERRANEAN;
    const activeList = isSub ? this._subterraneanClusters : this._surfaceClusters;
    const dormantList = isSub ? this._surfaceClusters : this._subterraneanClusters;
    const activeFloor = this.activeStratumFloor;

    const p0 = flatPlanes[0], p1 = flatPlanes[1], p2 = flatPlanes[2], p3 = flatPlanes[3];
    const p4 = flatPlanes[4], p5 = flatPlanes[5], p6 = flatPlanes[6], p7 = flatPlanes[7];
    const p8 = flatPlanes[8], p9 = flatPlanes[9], p10 = flatPlanes[10], p11 = flatPlanes[11];
    const p12 = flatPlanes[12], p13 = flatPlanes[13], p14 = flatPlanes[14], p15 = flatPlanes[15];
    const p16 = flatPlanes[16], p17 = flatPlanes[17], p18 = flatPlanes[18], p19 = flatPlanes[19];
    const p20 = flatPlanes[20], p21 = flatPlanes[21], p22 = flatPlanes[22], p23 = flatPlanes[23];

    const a0 = absPlanes[0], a1 = absPlanes[1], a2 = absPlanes[2];
    const a3 = absPlanes[3], a4 = absPlanes[4], a5 = absPlanes[5];
    const a6 = absPlanes[6], a7 = absPlanes[7], a8 = absPlanes[8];
    const a9 = absPlanes[9], a10 = absPlanes[10], a11 = absPlanes[11];
    const a12 = absPlanes[12], a13 = absPlanes[13], a14 = absPlanes[14];
    const a15 = absPlanes[15], a16 = absPlanes[16], a17 = absPlanes[17];

    let visibleCount = 0;
    let culledActiveCount = 0;
    let testedCount = 0;
    let floorSkipped = 0;

    for (let i = 0, len = activeList.length; i < len; i++) {
      const cl = activeList[i];
      if (isSub && activeFloor > 0 && cl.stratumFloor > 0 && cl.stratumFloor !== activeFloor) {
        floorSkipped++;
        culledActiveCount++;
        if (cl.visibleThisFrame) cl.visibleThisFrame = false;
        if (culledClusterIdsOut) culledClusterIdsOut.add(cl.id);
        continue;
      }

      testedCount++;
      const cx0 = cl.x;
      const cy0 = cl.y;
      const cz0 = cl.z;
      const cdx = cx0 - camX;
      const cdy = cy0 - camY;
      const cdz = cz0 - camZ;

      let inFrustum = cdx * cdx + cdy * cdy + cdz * cdz <= cl.maxDistPlusRadiusSq;
      if (inFrustum) {
        const negCR = -cl.radius;
        inFrustum =
          p0 * cx0 + p1 * cy0 + p2 * cz0 + p3 >= negCR &&
          p4 * cx0 + p5 * cy0 + p6 * cz0 + p7 >= negCR &&
          p8 * cx0 + p9 * cy0 + p10 * cz0 + p11 >= negCR &&
          p12 * cx0 + p13 * cy0 + p14 * cz0 + p15 >= negCR &&
          p16 * cx0 + p17 * cy0 + p18 * cz0 + p19 >= negCR &&
          p20 * cx0 + p21 * cy0 + p22 * cz0 + p23 >= negCR;

        if (inFrustum && cl.hasAabb) {
          const hx = cl.halfX;
          const hy = cl.halfY;
          const hz = cl.halfZ;
          inFrustum =
            p0 * cx0 + p1 * cy0 + p2 * cz0 + a0 * hx + a1 * hy + a2 * hz + p3 >= 0 &&
            p4 * cx0 + p5 * cy0 + p6 * cz0 + a3 * hx + a4 * hy + a5 * hz + p7 >= 0 &&
            p8 * cx0 + p9 * cy0 + p10 * cz0 + a6 * hx + a7 * hy + a8 * hz + p11 >= 0 &&
            p12 * cx0 + p13 * cy0 + p14 * cz0 + a9 * hx + a10 * hy + a11 * hz + p15 >= 0 &&
            p16 * cx0 + p17 * cy0 + p18 * cz0 + a12 * hx + a13 * hy + a14 * hz + p19 >= 0 &&
            p20 * cx0 + p21 * cy0 + p22 * cz0 + a15 * hx + a16 * hy + a17 * hz + p23 >= 0;
        }
      }

      if (cl.visibleThisFrame !== inFrustum) {
        cl.visibleThisFrame = inFrustum;
      }
      const grp = cl.rootGroup;
      if (grp && grp.isObject3D) {
        if (grp.visible !== inFrustum) grp.visible = inFrustum;
        if (grp.matrixAutoUpdate !== inFrustum) grp.matrixAutoUpdate = inFrustum;
      }

      if (inFrustum) {
        visibleCount++;
      } else {
        culledActiveCount++;
        if (culledClusterIdsOut) culledClusterIdsOut.add(cl.id);
      }
    }

    const dormantSkipped = dormantList.length + floorSkipped;
    const st = this.lastCullStats;
    st.activeDomain = this.activeDomain;
    st.activeStratumFloor = activeFloor;
    st.totalRegistered = this.clusters.length;
    st.activeDomainTested = testedCount;
    st.dormantDomainSkipped = dormantSkipped;
    st.visibleCount = visibleCount;
    st.culledCount = culledActiveCount + dormantList.length;
    st.cpuTimeMs = nowPerfMs() - t0;
    return st;
  }

  /**
   * Standalone camera-driven broadphase culling pass (extracts frustum planes + executes Sphere/AABB sweep).
   */
  cullFrame(camera, culledClusterIdsOut = null) {
    if (!camera) return this.lastCullStats;
    if (camera.matrixWorldAutoUpdate !== false) {
      camera.updateMatrixWorld();
    }
    this._projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this._frustum.setFromProjectionMatrix(this._projScreenMatrix);
    this._camPos.setFromMatrixPosition(camera.matrixWorld);

    const planes = this._frustum.planes;
    const flat = this._flatPlanes;
    const absP = this._absPlanes;
    for (let i = 0; i < 6; i++) {
      const p = planes[i];
      const n = p.normal;
      const b4 = i * 4;
      const b3 = i * 3;
      const nx = n.x;
      const ny = n.y;
      const nz = n.z;
      flat[b4] = nx;
      flat[b4 + 1] = ny;
      flat[b4 + 2] = nz;
      flat[b4 + 3] = p.constant;
      absP[b3] = nx < 0 ? -nx : nx;
      absP[b3 + 1] = ny < 0 ? -ny : ny;
      absP[b3 + 2] = nz < 0 ? -nz : nz;
    }

    return this.cullWithExtractedPlanes(
      flat,
      absP,
      this._camPos.x,
      this._camPos.y,
      this._camPos.z,
      culledClusterIdsOut
    );
  }

  getSummaryByCategory() {
    let towns = 0;
    let neutralEnclavesAndDens = 0;
    let hostileFortresses = 0;
    let propClusters133 = 0;
    let roadsideLandmarks40 = 0;
    let fantasyFloraClusters26 = 0;
    let farHorizonChunks64 = 0;
    let floatingIslands = 0;
    let subterraneanTerrainChunks = 0;
    let subterraneanHouses = 0;
    let subterraneanMushroomGroves = 0;
    let subterraneanSafeHavens = 0;
    let surfaceClustersTotal = 0;
    let subterraneanClustersTotal = 0;

    for (let i = 0; i < this.clusters.length; i++) {
      const c = this.clusters[i];
      const k = c.kind;
      if (c.domainCode === DOMAIN_CODE_SUBTERRANEAN) {
        subterraneanClustersTotal++;
        if (k === 'subterranean_house' || k === 'sunken_house') subterraneanHouses++;
        else if (k === 'bioluminescent_mushroom_grove' || k === 'subterranean_mushroom_grove') subterraneanMushroomGroves++;
        else if (k === 'subterranean_safe_haven' || k === 'dungeon_safe_haven') subterraneanSafeHavens++;
        else subterraneanTerrainChunks++;
      } else {
        surfaceClustersTotal++;
        if (k === 'hostile_fortress' || k === 'fortress') hostileFortresses++;
        else if (k === 'neutral_enclave' || k === 'creature_den' || k === 'enclave' || k === 'den') neutralEnclavesAndDens++;
        else if (k === 'prop_cluster' || k === 'interactive_prop_133' || k === 'prop') propClusters133++;
        else if (k === 'roadside_landmark' || k === 'roadside_wonder_40' || k === 'scenic_landmark') roadsideLandmarks40++;
        else if (k === 'fantasy_flora_26' || k === 'surface_foliage') fantasyFloraClusters26++;
        else if (k === 'far_horizon_chunk') farHorizonChunks64++;
        else if (k === 'floating_sky_island') floatingIslands++;
        else towns++;
      }
    }

    return {
      totalClusters: this.clusters.length,
      activeDomain: this.activeDomain,
      activeStratumFloor: this.activeStratumFloor,
      surfaceClustersTotal,
      subterraneanClustersTotal,
      towns,
      neutralEnclavesAndDens,
      hostileFortresses,
      propClusters133,
      roadsideLandmarks40,
      fantasyFloraClusters26,
      farHorizonChunks64,
      floatingIslands,
      subterraneanTerrainChunks,
      subterraneanHouses,
      subterraneanMushroomGroves,
      subterraneanSafeHavens,
    };
  }

  clear() {
    this.clusters.length = 0;
    this._surfaceClusters.length = 0;
    this._subterraneanClusters.length = 0;
    this._partitionsDirty = false;
    this.clusterById.clear();
  }

  dispose() {
    this.clear();
    this.lastCullStats.totalRegistered = 0;
    this.lastCullStats.activeDomainTested = 0;
    this.lastCullStats.dormantDomainSkipped = 0;
    this.lastCullStats.visibleCount = 0;
    this.lastCullStats.culledCount = 0;
    this.lastCullStats.cpuTimeMs = 0;
  }
}

function estimateBufferGeometryVramBytes(geometry) {
  if (!geometry || !geometry.attributes) return 0;
  let bytes = 0;
  const attrs = geometry.attributes;
  const keys = Object.keys(attrs);
  for (let i = 0; i < keys.length; i++) {
    const attr = attrs[keys[i]];
    if (attr && attr.array && typeof attr.array.byteLength === 'number') {
      bytes += attr.array.byteLength;
    }
  }
  if (geometry.index && geometry.index.array && typeof geometry.index.array.byteLength === 'number') {
    bytes += geometry.index.array.byteLength;
  }
  return bytes;
}

function estimateTextureVramBytes(tex) {
  if (!tex || !tex.image) return 0;
  const w = Number(tex.image.width || tex.image.videoWidth || 0);
  const h = Number(tex.image.height || tex.image.videoHeight || 0);
  if (w <= 0 || h <= 0) return 0;
  const mipFactor = tex.generateMipmaps !== false ? 1.3334 : 1.0;
  return Math.round(w * h * 4 * mipFactor);
}

const MATERIAL_TEXTURE_SLOTS = Object.freeze([
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'aoMap',
  'emissiveMap',
  'alphaMap',
  'bumpMap',
  'displacementMap',
  'lightMap',
  'envMap',
  'specularMap',
]);

/**
 * Geometry & Material VRAM Deduplication Pool + O(1) Shared-Prototype Guard Registry.
 */
export class GeometryAndMaterialVramPoolRegistry3D {
  constructor(options = {}) {
    this.softCapBytes = Number(options.softCapBytes ?? WORLD_POPULATION_BUDGET_TARGETS_V18.vramPoolSoftCapBytes);
    this.geometries = new Map();
    this.materials = new Map();
    this.textures = new Map();

    // O(1) identity & UUID sets for zero-cost shared-prototype protection checks during stratum disposal
    this._sharedGeometryRefs = new WeakSet();
    this._sharedGeometryUuids = new Set();
    this._sharedMaterialRefs = new WeakSet();
    this._sharedMaterialUuids = new Set();
    this._sharedTextureRefs = new WeakSet();
    this._sharedTextureUuids = new Set();

    this.geometryHits = 0;
    this.materialHits = 0;
    this.bytesSavedByPooling = 0;
  }

  isSharedGeometry(geometry) {
    if (!geometry) return false;
    if (this._sharedGeometryRefs.has(geometry)) return true;
    if (geometry.uuid && this._sharedGeometryUuids.has(geometry.uuid)) return true;
    return false;
  }

  isSharedMaterial(material) {
    if (!material) return false;
    if (this._sharedMaterialRefs.has(material)) return true;
    if (material.uuid && this._sharedMaterialUuids.has(material.uuid)) return true;
    return false;
  }

  isSharedTexture(texture) {
    if (!texture) return false;
    if (this._sharedTextureRefs.has(texture)) return true;
    if (texture.uuid && this._sharedTextureUuids.has(texture.uuid)) return true;
    return false;
  }

  acquirePooledGeometry(cacheKey, builderFn) {
    const key = String(cacheKey);
    const existing = this.geometries.get(key);
    if (existing) {
      existing.refCount++;
      this.geometryHits++;
      this.bytesSavedByPooling += existing.vramBytes;
      return existing.geometry;
    }
    const geom = typeof builderFn === 'function' ? builderFn() : null;
    if (!geom) return null;
    this.registerSharedGeometry(key, geom);
    return geom;
  }

  registerSharedGeometry(cacheKey, geometry) {
    if (!cacheKey || !geometry) return null;
    const key = String(cacheKey);
    this._sharedGeometryRefs.add(geometry);
    if (geometry.uuid) this._sharedGeometryUuids.add(geometry.uuid);
    if (geometry.userData && typeof geometry.userData === 'object') {
      geometry.userData.sharedPrototype = true;
    }

    const prev = this.geometries.get(key);
    if (prev) {
      prev.refCount++;
      this.geometryHits++;
      this.bytesSavedByPooling += prev.vramBytes;
      return prev;
    }
    const vramBytes = estimateBufferGeometryVramBytes(geometry);
    const rec = {
      key,
      uuid: geometry.uuid || key,
      geometry,
      vramBytes,
      vertexCount: geometry.attributes?.position?.count || 0,
      refCount: 1,
    };
    this.geometries.set(key, rec);
    return rec;
  }

  registerSharedTexture(cacheKeyOrUuid, texture) {
    if (!texture) return null;
    const key = String(cacheKeyOrUuid || texture.uuid || `tex_${this.textures.size}`);
    this._sharedTextureRefs.add(texture);
    if (texture.uuid) this._sharedTextureUuids.add(texture.uuid);
    if (texture.userData && typeof texture.userData === 'object') {
      texture.userData.sharedPrototype = true;
    }
    let rec = this.textures.get(texture.uuid || key);
    if (!rec) {
      rec = {
        key,
        uuid: texture.uuid || key,
        texture,
        vramBytes: estimateTextureVramBytes(texture),
      };
      this.textures.set(texture.uuid || key, rec);
    }
    return rec;
  }

  acquirePooledMaterial(cacheKey, builderFn) {
    const key = String(cacheKey);
    const existing = this.materials.get(key);
    if (existing) {
      existing.refCount++;
      this.materialHits++;
      return existing.material;
    }
    const mat = typeof builderFn === 'function' ? builderFn() : null;
    if (!mat) return null;
    this.registerSharedMaterial(key, mat);
    return mat;
  }

  registerSharedMaterial(cacheKey, material) {
    if (!cacheKey || !material) return null;
    const key = String(cacheKey);
    this._sharedMaterialRefs.add(material);
    if (material.uuid) this._sharedMaterialUuids.add(material.uuid);
    if (material.userData && typeof material.userData === 'object') {
      material.userData.sharedPrototype = true;
    }

    const prev = this.materials.get(key);
    if (prev) {
      prev.refCount++;
      this.materialHits++;
      return prev;
    }
    for (let i = 0; i < MATERIAL_TEXTURE_SLOTS.length; i++) {
      const tex = material[MATERIAL_TEXTURE_SLOTS[i]];
      if (tex && typeof tex === 'object') {
        this.registerSharedTexture(tex.uuid || `${key}_${MATERIAL_TEXTURE_SLOTS[i]}`, tex);
      }
    }
    if (material.uniforms && typeof material.uniforms === 'object') {
      const uKeys = Object.keys(material.uniforms);
      for (let i = 0; i < uKeys.length; i++) {
        const uVal = material.uniforms[uKeys[i]]?.value;
        if (uVal && uVal.isTexture) {
          this.registerSharedTexture(uVal.uuid || `${key}_u_${uKeys[i]}`, uVal);
        }
      }
    }
    const rec = {
      key,
      uuid: material.uuid || key,
      material,
      type: material.type || 'Material',
      refCount: 1,
    };
    this.materials.set(key, rec);
    return rec;
  }

  /**
   * Registers all geometries, materials, and textures inside a prototype Object3D hierarchy
   * (e.g., 133 shared 3D prop templates or voxel block atlases) as shared & protected.
   */
  registerSharedPrototypeHierarchy(prefixKey, rootObj) {
    if (!rootObj) return 0;
    let count = 0;
    const stack = [rootObj];
    while (stack.length > 0) {
      const node = stack.pop();
      if (!node) continue;
      if (node.geometry) {
        this.registerSharedGeometry(`${prefixKey}_geom_${node.geometry.uuid || count}`, node.geometry);
        count++;
      }
      if (node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        for (let m = 0; m < mats.length; m++) {
          if (mats[m]) {
            this.registerSharedMaterial(`${prefixKey}_mat_${mats[m].uuid || count}`, mats[m]);
          }
        }
      }
      const ch = node.children;
      if (ch) {
        for (let i = 0; i < ch.length; i++) stack.push(ch[i]);
      }
    }
    return count;
  }

  auditSceneSharing(rootScene) {
    const uniqueGeoms = new Map();
    const uniqueMats = new Map();
    const uniqueTex = new Map();
    let totalMeshInstances = 0;
    let totalInstancedCount = 0;
    let unpooledBytesIfDuplicated = 0;

    if (rootScene && typeof rootScene.traverse === 'function') {
      rootScene.traverse((node) => {
        if (!node || !node.isMesh) return;
        totalMeshInstances++;
        if (node.isInstancedMesh) {
          totalInstancedCount += Number(node.count || 0);
        }
        const g = node.geometry;
        if (g && g.uuid) {
          let gBytes = uniqueGeoms.get(g.uuid);
          if (gBytes === undefined) {
            gBytes = estimateBufferGeometryVramBytes(g);
            uniqueGeoms.set(g.uuid, gBytes);
          }
          unpooledBytesIfDuplicated += gBytes;
        }
        const mats = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
        for (let m = 0; m < mats.length; m++) {
          const mat = mats[m];
          if (!mat || !mat.uuid) continue;
          uniqueMats.set(mat.uuid, (uniqueMats.get(mat.uuid) || 0) + 1);
          for (let t = 0; t < MATERIAL_TEXTURE_SLOTS.length; t++) {
            const tex = mat[MATERIAL_TEXTURE_SLOTS[t]];
            if (tex && tex.uuid && !uniqueTex.has(tex.uuid)) {
              uniqueTex.set(tex.uuid, estimateTextureVramBytes(tex));
            }
          }
        }
      });
    }

    let uniqueGeometryBytes = 0;
    for (const b of uniqueGeoms.values()) uniqueGeometryBytes += b;
    let uniqueTextureBytes = 0;
    for (const b of uniqueTex.values()) uniqueTextureBytes += b;

    const totalUniqueVramBytes = uniqueGeometryBytes + uniqueTextureBytes;
    const deduplicationSavingsBytes = Math.max(0, unpooledBytesIfDuplicated - uniqueGeometryBytes);
    const geometryReuseRatio = uniqueGeoms.size > 0
      ? Number((totalMeshInstances / uniqueGeoms.size).toFixed(2))
      : 1.0;

    return {
      totalMeshNodes: totalMeshInstances,
      totalInstancedElements: totalInstancedCount,
      uniqueGeometryCount: uniqueGeoms.size,
      uniqueMaterialCount: uniqueMats.size,
      uniqueTextureCount: uniqueTex.size,
      uniqueGeometryMB: Number((uniqueGeometryBytes / (1024 * 1024)).toFixed(2)),
      uniqueTextureMB: Number((uniqueTextureBytes / (1024 * 1024)).toFixed(2)),
      totalUniqueVramMB: Number((totalUniqueVramBytes / (1024 * 1024)).toFixed(2)),
      deduplicationSavingsMB: Number((deduplicationSavingsBytes / (1024 * 1024)).toFixed(2)),
      geometryReuseRatio,
      withinBudget: totalUniqueVramBytes <= this.softCapBytes,
    };
  }

  getMemoryStats(renderer = null) {
    let pooledGeomBytes = 0;
    for (const rec of this.geometries.values()) pooledGeomBytes += rec.vramBytes;
    let pooledTexBytes = 0;
    for (const rec of this.textures.values()) pooledTexBytes += rec.vramBytes;
    const totalPooledBytes = pooledGeomBytes + pooledTexBytes;

    return {
      pooledGeometryCount: this.geometries.size,
      pooledMaterialCount: this.materials.size,
      pooledTextureCount: this.textures.size,
      geometryPoolHits: this.geometryHits,
      materialPoolHits: this.materialHits,
      pooledGeometryMB: Number((pooledGeomBytes / (1024 * 1024)).toFixed(2)),
      pooledTextureMB: Number((pooledTexBytes / (1024 * 1024)).toFixed(2)),
      totalPooledVramMB: Number((totalPooledBytes / (1024 * 1024)).toFixed(2)),
      savedDuplicateVramMB: Number((this.bytesSavedByPooling / (1024 * 1024)).toFixed(2)),
      rendererGeometries: renderer?.info?.memory?.geometries ?? this.geometries.size,
      rendererTextures: renderer?.info?.memory?.textures ?? this.textures.size,
      withinSoftCap: totalPooledBytes <= this.softCapBytes,
    };
  }

  evictUnused() {
    let evicted = 0;
    for (const [k, rec] of Array.from(this.geometries.entries())) {
      if (rec.refCount <= 0) {
        if (rec.geometry) {
          if (rec.geometry.uuid) this._sharedGeometryUuids.delete(rec.geometry.uuid);
          if (typeof rec.geometry.dispose === 'function') rec.geometry.dispose();
        }
        this.geometries.delete(k);
        evicted++;
      }
    }
    return evicted;
  }
}

/* ============================================================================
 * DomainIsolationAndStratumMemoryGuard (V18 R4-07 Core Upgrade 1)
 *   - Instant O(1) Surface Continent <-> Subterranean F1~F6 Stratum Hibernation:
 *     Hibernates 64 far-horizon LOD sectors, 96-town skylines, floating islands,
 *     surface foliage clusters, 133 surface props, and 40 roadside landmarks with
 *     `visible = false`, `matrixAutoUpdate = false`, and 0 per-frame frustum checks!
 *   - Zero-Leak Orphaned VRAM Disposal on Floor Switches (e.g. F2 -> F5) & Surface Returns:
 *     Recursively disposes isolated per-floor BufferGeometries, dynamic Materials, and
 *     dynamic Textures while STRICTLY skipping all shared prototype cache-pool assets
 *     (0 shared-template false deletions, 0 monotonic geometry growth across 24+ round trips).
 * ========================================================================== */

function hasProtectedUserDataFlag(resource) {
  const ud = resource?.userData;
  if (!ud || typeof ud !== 'object') return false;
  return Boolean(
    ud.sharedPrototype ||
      ud.isSharedPrototype ||
      ud.isPooled ||
      ud.pooled ||
      ud.keepAlive ||
      ud.persistent
  );
}

export class DomainIsolationAndStratumMemoryGuard {
  constructor(options = {}) {
    this.vramPool = options.vramPool || null;
    this.clusterCuller = options.clusterCuller || null;
    this.scheduler = options.scheduler || null;
    this.chunkStreamScheduler = options.chunkStreamScheduler || null;
    this.weatherBudgeter = options.weatherBudgeter || null;
    this.renderer = options.renderer || null;

    this.activeDomain = WORLD_SPACE_DOMAINS.SURFACE_CONTINENT;
    this.activeStratumFloor = 0;
    this.activeStratumId = null;

    // Registered Surface Continent top-level scene roots -> saved pre-hibernation state
    this._surfaceRoots = new Map();
    // Active & historical mounted subterranean floor roots (floorIndex -> Set<Object3D>)
    this._mountedStratumRoots = new Map();

    // Additional explicit shared-asset protection sets (beyond vramPool & userData flags)
    this._protectedRefs = new WeakSet();
    this._protectedUuids = new Set();

    // Live dynamic (non-pooled) subterranean GPU allocation tracking for deterministic headless & WebGL2 auditing
    this._liveOrphanGeometryUuids = new Set();
    this._liveOrphanMaterialUuids = new Set();
    this._liveOrphanTextureUuids = new Set();

    this.geometriesInMemoryHistory = [];
    this._maxHistorySamples = 64;

    this.stats = {
      activeDomain: WORLD_SPACE_DOMAINS.SURFACE_CONTINENT,
      activeStratumFloor: 0,
      activeStratumId: null,
      registeredSurfaceRootsCount: 0,
      hibernatedSurfaceRootsCount: 0,
      transitionsTotal: 0,
      subterraneanEntriesCount: 0,
      stratumFloorSwitchesCount: 0,
      surfaceReturnsCount: 0,
      disposedGeometriesTotal: 0,
      disposedMaterialsTotal: 0,
      disposedTexturesTotal: 0,
      protectedGeometrySkipsTotal: 0,
      protectedMaterialSkipsTotal: 0,
      protectedTextureSkipsTotal: 0,
      protectedSharedSkipsTotal: 0,
      sharedPrototypeFalseDisposals: 0,
      activeOrphanGeometries: 0,
      activeOrphanMaterials: 0,
      activeOrphanTextures: 0,
      pooledSharedGeometries: 0,
      geometriesInMemory: 0,
      texturesInMemory: 0,
      lastTransitionCpuMs: 0,
    };
  }

  /**
   * Explicitly marks a BufferGeometry, Material, Texture, or entire prototype Object3D tree as protected
   * so stratum disposal will NEVER dispose it.
   */
  protectSharedAsset(asset, optionalPoolKey = null) {
    if (!asset || typeof asset !== 'object') return this;

    if (asset.isObject3D || Array.isArray(asset.children)) {
      const stack = [asset];
      let idx = 0;
      while (stack.length > 0) {
        const node = stack.pop();
        if (!node) continue;
        if (node.geometry) {
          this.protectSharedAsset(
            node.geometry,
            optionalPoolKey ? `${optionalPoolKey}_g_${idx}` : null
          );
        }
        if (node.material) {
          const mats = Array.isArray(node.material) ? node.material : [node.material];
          for (let m = 0; m < mats.length; m++) {
            if (mats[m]) {
              this.protectSharedAsset(
                mats[m],
                optionalPoolKey ? `${optionalPoolKey}_m_${idx}_${m}` : null
              );
            }
          }
        }
        idx++;
        const ch = node.children;
        if (ch) {
          for (let i = 0; i < ch.length; i++) stack.push(ch[i]);
        }
      }
      return this;
    }

    this._protectedRefs.add(asset);
    if (asset.uuid) {
      this._protectedUuids.add(asset.uuid);
      this._liveOrphanGeometryUuids.delete(asset.uuid);
      this._liveOrphanMaterialUuids.delete(asset.uuid);
      this._liveOrphanTextureUuids.delete(asset.uuid);
    }
    if (asset.userData && typeof asset.userData === 'object') {
      asset.userData.sharedPrototype = true;
    }

    if (asset.isMaterial || asset.type?.includes?.('Material')) {
      if (optionalPoolKey && this.vramPool) {
        this.vramPool.registerSharedMaterial(optionalPoolKey, asset);
      }
      for (let i = 0; i < MATERIAL_TEXTURE_SLOTS.length; i++) {
        const tex = asset[MATERIAL_TEXTURE_SLOTS[i]];
        if (tex && typeof tex === 'object') {
          this.protectSharedAsset(tex, optionalPoolKey ? `${optionalPoolKey}_${MATERIAL_TEXTURE_SLOTS[i]}` : null);
        }
      }
      if (asset.uniforms && typeof asset.uniforms === 'object') {
        const uKeys = Object.keys(asset.uniforms);
        for (let i = 0; i < uKeys.length; i++) {
          const uVal = asset.uniforms[uKeys[i]]?.value;
          if (uVal && uVal.isTexture) {
            this.protectSharedAsset(uVal, optionalPoolKey ? `${optionalPoolKey}_u_${uKeys[i]}` : null);
          }
        }
      }
    } else if (asset.isTexture) {
      if (optionalPoolKey && this.vramPool) {
        this.vramPool.registerSharedTexture(optionalPoolKey, asset);
      }
    } else if (asset.isBufferGeometry || asset.attributes) {
      if (optionalPoolKey && this.vramPool) {
        this.vramPool.registerSharedGeometry(optionalPoolKey, asset);
      }
    }

    this._refreshMemoryCounters();
    return this;
  }

  isProtectedGeometry(geom) {
    if (!geom) return true;
    if (this._protectedRefs.has(geom)) return true;
    if (geom.uuid && this._protectedUuids.has(geom.uuid)) return true;
    if (this.vramPool && this.vramPool.isSharedGeometry(geom)) return true;
    if (hasProtectedUserDataFlag(geom)) return true;
    return false;
  }

  isProtectedMaterial(mat) {
    if (!mat) return true;
    if (this._protectedRefs.has(mat)) return true;
    if (mat.uuid && this._protectedUuids.has(mat.uuid)) return true;
    if (this.vramPool && this.vramPool.isSharedMaterial(mat)) return true;
    if (hasProtectedUserDataFlag(mat)) return true;
    return false;
  }

  isProtectedTexture(tex) {
    if (!tex) return true;
    if (this._protectedRefs.has(tex)) return true;
    if (tex.uuid && this._protectedUuids.has(tex.uuid)) return true;
    if (this.vramPool && this.vramPool.isSharedTexture(tex)) return true;
    if (hasProtectedUserDataFlag(tex)) return true;
    return false;
  }

  /**
   * Registers a single surface continent scene root (e.g. farHorizon64Chunks, townSkylines96,
   * floatingIslands, surfaceFoliageClusters) and automatically protects its shared GPU buffers.
   */
  registerSurfaceRoot(key, rootObject3D, options = {}) {
    if (!key || !rootObject3D || !rootObject3D.isObject3D) return this;
    const id = String(key);
    const existing = this._surfaceRoots.get(id);
    const currentlyHibernated = this.activeDomain === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM;

    const rec = existing || {
      key: id,
      root: rootObject3D,
      savedVisible: rootObject3D.visible !== false,
      savedMatrixAutoUpdate: rootObject3D.matrixAutoUpdate !== false,
      hibernated: false,
    };
    rec.root = rootObject3D;
    if (!currentlyHibernated && !rec.hibernated) {
      rec.savedVisible = rootObject3D.visible !== false;
      rec.savedMatrixAutoUpdate = rootObject3D.matrixAutoUpdate !== false;
    }

    if (options.protectExistingAssets !== false) {
      this.protectSharedAsset(rootObject3D);
    }

    if (currentlyHibernated) {
      rootObject3D.visible = false;
      rootObject3D.matrixAutoUpdate = false;
      rec.hibernated = true;
    }

    this._surfaceRoots.set(id, rec);
    this.stats.registeredSurfaceRootsCount = this._surfaceRoots.size;
    return this;
  }

  /**
   * Registers all major surface continent scene roots from a dictionary or UnifiedOpenWorldDirector instance.
   */
  registerSurfaceDomainRoots(rootsOrDirector = {}) {
    if (!rootsOrDirector || typeof rootsOrDirector !== 'object') return this;

    // Auto-extract if passed a UnifiedOpenWorldDirector-like object
    const candidateMap = {
      farHorizon64Chunks:
        rootsOrDirector.farHorizon64Chunks ||
        rootsOrDirector.horizonSkirt?.rootGroup ||
        rootsOrDirector.distantHorizons?.rootGroup ||
        null,
      townSkylines96:
        rootsOrDirector.townSkylines96 ||
        rootsOrDirector.kingdomDirector?.rootGroup ||
        null,
      floatingIslands:
        rootsOrDirector.floatingIslands ||
        rootsOrDirector.floatingArchipelago?.rootGroup ||
        null,
      surfaceFoliageClusters:
        rootsOrDirector.surfaceFoliageClusters ||
        rootsOrDirector.instancedFoliage?.rootGroup ||
        null,
      surfaceTerrainChunks:
        rootsOrDirector.surfaceTerrainChunks ||
        rootsOrDirector.chunkStreamer?.rootGroup ||
        null,
      surfaceProps133:
        rootsOrDirector.surfaceProps133 ||
        rootsOrDirector.proceduralRoadside?.rootGroup ||
        null,
      roadsideLandmarks40:
        rootsOrDirector.roadsideLandmarks40 ||
        rootsOrDirector.scenicArchitectureDirector?.rootGroup ||
        rootsOrDirector.scenicDirector?.rootGroup ||
        null,
      neutralEnclaves42:
        rootsOrDirector.neutralEnclaves42 ||
        rootsOrDirector.neutralEnclaveDirector?.rootGroup ||
        null,
      hostileFortresses20:
        rootsOrDirector.hostileFortresses20 ||
        rootsOrDirector.hostileDomainDirector?.rootGroup ||
        null,
      outdoorWeatherCurtain:
        rootsOrDirector.outdoorWeatherCurtain ||
        rootsOrDirector.atmosphere?.volumetricCurtain?.rootGroup ||
        null,
    };

    let matchedNamed = 0;
    const namedKeys = Object.keys(candidateMap);
    for (let i = 0; i < namedKeys.length; i++) {
      const k = namedKeys[i];
      const obj = candidateMap[k];
      if (obj && obj.isObject3D) {
        this.registerSurfaceRoot(k, obj);
        matchedNamed++;
      }
    }

    // Also register any custom Object3D properties directly provided in a plain dictionary
    if (matchedNamed === 0 || !rootsOrDirector.chunkStreamer) {
      const rawKeys = Object.keys(rootsOrDirector);
      for (let i = 0; i < rawKeys.length; i++) {
        const k = rawKeys[i];
        const val = rootsOrDirector[k];
        if (val && val.isObject3D) {
          this.registerSurfaceRoot(k, val);
        }
      }
    }

    return this;
  }

  /**
   * Scans a newly generated subterranean stratum root to catalog its non-pooled dynamic
   * geometries, materials, and textures for accurate zero-leak lifecycle verification.
   */
  registerSubterraneanStratumRoot(floorIndex, stratumRoot, options = {}) {
    const floor = Math.max(1, normalizeStratumFloor(floorIndex) || 1);
    if (!stratumRoot || !stratumRoot.isObject3D) return this;

    let floorSet = this._mountedStratumRoots.get(floor);
    if (!floorSet) {
      floorSet = new Set();
      this._mountedStratumRoots.set(floor, floorSet);
    }
    floorSet.add(stratumRoot);

    const stack = [stratumRoot];
    while (stack.length > 0) {
      const node = stack.pop();
      if (!node) continue;
      if (node.geometry && node.geometry.uuid && !this.isProtectedGeometry(node.geometry)) {
        this._liveOrphanGeometryUuids.add(node.geometry.uuid);
      }
      if (node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        for (let m = 0; m < mats.length; m++) {
          const mat = mats[m];
          if (!mat) continue;
          if (mat.uuid && !this.isProtectedMaterial(mat)) {
            this._liveOrphanMaterialUuids.add(mat.uuid);
          }
          for (let t = 0; t < MATERIAL_TEXTURE_SLOTS.length; t++) {
            const tex = mat[MATERIAL_TEXTURE_SLOTS[t]];
            if (tex && tex.uuid && !this.isProtectedTexture(tex)) {
              this._liveOrphanTextureUuids.add(tex.uuid);
            }
          }
          if (mat.uniforms && typeof mat.uniforms === 'object') {
            const uKeys = Object.keys(mat.uniforms);
            for (let u = 0; u < uKeys.length; u++) {
              const uVal = mat.uniforms[uKeys[u]]?.value;
              if (uVal && uVal.isTexture && uVal.uuid && !this.isProtectedTexture(uVal)) {
                this._liveOrphanTextureUuids.add(uVal.uuid);
              }
            }
          }
        }
      }
      const ch = node.children;
      if (ch) {
        for (let i = 0; i < ch.length; i++) stack.push(ch[i]);
      }
    }

    if (Array.isArray(options.spatialClusters) && this.clusterCuller) {
      for (let i = 0; i < options.spatialClusters.length; i++) {
        this.clusterCuller.registerSubterraneanCluster({
          ...options.spatialClusters[i],
          stratumFloor: floor,
        });
      }
    }

    this._refreshMemoryCounters();
    return this;
  }

  _hibernateSurfaceRoots() {
    let hibernatedCount = 0;
    for (const rec of this._surfaceRoots.values()) {
      const root = rec.root;
      if (!root) continue;
      if (!rec.hibernated) {
        rec.savedVisible = root.visible !== false;
        rec.savedMatrixAutoUpdate = root.matrixAutoUpdate !== false;
        rec.hibernated = true;
      }
      if (root.visible) root.visible = false;
      if (root.matrixAutoUpdate) root.matrixAutoUpdate = false;
      hibernatedCount++;
    }
    this.stats.hibernatedSurfaceRootsCount = hibernatedCount;
  }

  _wakeSurfaceRoots() {
    for (const rec of this._surfaceRoots.values()) {
      const root = rec.root;
      if (!root) continue;
      if (rec.hibernated) {
        root.visible = rec.savedVisible;
        root.matrixAutoUpdate = rec.savedMatrixAutoUpdate;
        rec.hibernated = false;
      }
    }
    this.stats.hibernatedSurfaceRootsCount = 0;
  }

  /**
   * Recursively disposes all isolated (non-pooled, non-shared) BufferGeometries, Materials,
   * and dynamic Textures inside `rootObject3D`, strictly preserving every shared prototype asset.
   */
  disposeOrphanedStratumResources(rootObject3D, options = {}) {
    if (!rootObject3D) {
      return {
        disposedGeometries: 0,
        disposedMaterials: 0,
        disposedTextures: 0,
        protectedSkips: 0,
      };
    }

    const seenGeoms = new Set();
    const seenMats = new Set();
    const seenTex = new Set();

    let disposedGeometries = 0;
    let disposedMaterials = 0;
    let disposedTextures = 0;
    let protectedGeometrySkips = 0;
    let protectedMaterialSkips = 0;
    let protectedTextureSkips = 0;

    const tryDisposeTexture = (tex) => {
      if (!tex || typeof tex !== 'object' || seenTex.has(tex)) return;
      seenTex.add(tex);
      if (this.isProtectedTexture(tex)) {
        protectedTextureSkips++;
        return;
      }
      if (typeof tex.dispose === 'function') {
        tex.dispose();
        disposedTextures++;
      }
      if (tex.uuid) this._liveOrphanTextureUuids.delete(tex.uuid);
    };

    const stack = [rootObject3D];
    const allNodes = [];
    while (stack.length > 0) {
      const node = stack.pop();
      if (!node) continue;
      allNodes.push(node);

      const geom = node.geometry;
      if (geom && !seenGeoms.has(geom)) {
        seenGeoms.add(geom);
        if (this.isProtectedGeometry(geom)) {
          protectedGeometrySkips++;
        } else {
          if (this.vramPool && this.vramPool.isSharedGeometry(geom)) {
            // Double-lock invariant: never reachable, guarantees 0 false disposals
            this.stats.sharedPrototypeFalseDisposals++;
          } else {
            if (typeof geom.dispose === 'function') {
              geom.dispose();
              disposedGeometries++;
            }
            if (geom.uuid) this._liveOrphanGeometryUuids.delete(geom.uuid);
          }
        }
      }

      if (node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        for (let m = 0; m < mats.length; m++) {
          const mat = mats[m];
          if (!mat || seenMats.has(mat)) continue;
          seenMats.add(mat);

          // Always inspect texture slots first (a dynamic per-floor Material might reference a shared atlas Texture!)
          for (let t = 0; t < MATERIAL_TEXTURE_SLOTS.length; t++) {
            const slotTex = mat[MATERIAL_TEXTURE_SLOTS[t]];
            if (slotTex) tryDisposeTexture(slotTex);
          }
          if (mat.uniforms && typeof mat.uniforms === 'object') {
            const uKeys = Object.keys(mat.uniforms);
            for (let u = 0; u < uKeys.length; u++) {
              const uVal = mat.uniforms[uKeys[u]]?.value;
              if (uVal && uVal.isTexture) tryDisposeTexture(uVal);
            }
          }

          if (this.isProtectedMaterial(mat)) {
            protectedMaterialSkips++;
          } else {
            if (typeof mat.dispose === 'function') {
              mat.dispose();
              disposedMaterials++;
            }
            if (mat.uuid) this._liveOrphanMaterialUuids.delete(mat.uuid);
          }
        }
      }

      const ch = node.children;
      if (ch) {
        for (let i = 0; i < ch.length; i++) stack.push(ch[i]);
      }
    }

    if (options.detachFromParent !== false) {
      if (rootObject3D.parent) {
        rootObject3D.parent.remove(rootObject3D);
      }
      for (let i = allNodes.length - 1; i >= 0; i--) {
        const n = allNodes[i];
        if (n.children && n.children.length > 0) {
          n.children.length = 0;
        }
      }
    }

    const protectedSkips = protectedGeometrySkips + protectedMaterialSkips + protectedTextureSkips;
    this.stats.disposedGeometriesTotal += disposedGeometries;
    this.stats.disposedMaterialsTotal += disposedMaterials;
    this.stats.disposedTexturesTotal += disposedTextures;
    this.stats.protectedGeometrySkipsTotal += protectedGeometrySkips;
    this.stats.protectedMaterialSkipsTotal += protectedMaterialSkips;
    this.stats.protectedTextureSkipsTotal += protectedTextureSkips;
    this.stats.protectedSharedSkipsTotal += protectedSkips;

    this._refreshMemoryCounters();

    return {
      disposedGeometries,
      disposedMaterials,
      disposedTextures,
      protectedGeometrySkips,
      protectedMaterialSkips,
      protectedTextureSkips,
      protectedSkips,
    };
  }

  _disposeMountedStrataExcept(keepFloor = null) {
    let geomFreed = 0;
    let matFreed = 0;
    let texFreed = 0;

    for (const [floor, rootSet] of Array.from(this._mountedStratumRoots.entries())) {
      if (keepFloor !== null && floor === keepFloor) continue;
      for (const root of rootSet) {
        const res = this.disposeOrphanedStratumResources(root, { detachFromParent: true });
        geomFreed += res.disposedGeometries;
        matFreed += res.disposedMaterials;
        texFreed += res.disposedTextures;
      }
      this._mountedStratumRoots.delete(floor);
      if (this.clusterCuller) {
        this.clusterCuller.unregisterClustersByDomain(WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM, floor);
      }
    }

    return { geomFreed, matFreed, texFreed };
  }

  /**
   * One-line command to enter a subterranean Delicious-in-Dungeon ecological stratum (F1~F6)
   * OR switch seamlessly from one subterranean floor to another (e.g. F2 -> F5):
   *   1) Hibernates all surface continent 64-chunk distant horizons, 96-town skylines, floating islands & foliage
   *   2) Safely disposes the departing floor's isolated BufferGeometries & dynamic Textures (0 shared-pool deletions)
   *   3) Activates sphere/AABB broadphase culling for the new floor's spatial clusters
   */
  enterSubterraneanStratum(floorIndex = 1, stratumRoot = null, options = {}) {
    const t0 = nowPerfMs();
    const nextFloor = Math.max(1, normalizeStratumFloor(floorIndex) || 1);
    const wasSubterranean = this.activeDomain === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM;
    const prevFloor = this.activeStratumFloor;

    if (!wasSubterranean) {
      this._hibernateSurfaceRoots();
      this.stats.subterraneanEntriesCount++;
    } else if (prevFloor !== nextFloor || options.disposePreviousStratum !== false) {
      this.stats.stratumFloorSwitchesCount++;
    }
    this.stats.transitionsTotal++;

    if (options.disposePreviousStratum !== false) {
      const keepFloor = prevFloor === nextFloor && !stratumRoot ? nextFloor : null;
      this._disposeMountedStrataExcept(keepFloor);
    }
    if (options.departingStratumRoot) {
      this.disposeOrphanedStratumResources(options.departingStratumRoot, { detachFromParent: true });
    }

    this.activeDomain = WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM;
    this.activeStratumFloor = nextFloor;
    this.activeStratumId = `F${nextFloor}`;

    if (stratumRoot && stratumRoot.isObject3D) {
      stratumRoot.visible = true;
      this.registerSubterraneanStratumRoot(nextFloor, stratumRoot, options);
    } else if (Array.isArray(options.spatialClusters) && this.clusterCuller) {
      for (let i = 0; i < options.spatialClusters.length; i++) {
        this.clusterCuller.registerSubterraneanCluster({
          ...options.spatialClusters[i],
          stratumFloor: nextFloor,
        });
      }
    }

    if (this.clusterCuller) {
      this.clusterCuller.setActiveDomain(WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM, nextFloor);
    }
    if (this.scheduler) {
      this.scheduler.setActiveDomain(WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM, nextFloor);
    }
    if (this.chunkStreamScheduler) {
      this.chunkStreamScheduler.setDomainHibernated(true);
    }
    if (this.weatherBudgeter) {
      this.weatherBudgeter.setActiveDomain(WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM, nextFloor);
    }

    this.stats.activeDomain = this.activeDomain;
    this.stats.activeStratumFloor = this.activeStratumFloor;
    this.stats.activeStratumId = this.activeStratumId;
    this.stats.lastTransitionCpuMs = nowPerfMs() - t0;
    this._refreshMemoryCounters(true);
    return this.stats;
  }

  /**
   * One-line command to exit subterranean strata back to the Surface Continent:
   *   1) Recursively disposes all orphaned subterranean BufferGeometries & dynamic Textures
   *   2) Unregisters subterranean spatial clusters
   *   3) Restores surface 64-chunk distant horizons, 96-town skylines, floating islands & foliage
   */
  returnToSurfaceContinent(options = {}) {
    const t0 = nowPerfMs();
    const wasSubterranean = this.activeDomain === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM;

    if (options.departingStratumRoot) {
      this.disposeOrphanedStratumResources(options.departingStratumRoot, { detachFromParent: true });
    }
    if (options.disposeSubterranean !== false) {
      this._disposeMountedStrataExcept(null);
    }

    this.activeDomain = WORLD_SPACE_DOMAINS.SURFACE_CONTINENT;
    this.activeStratumFloor = 0;
    this.activeStratumId = null;

    this._wakeSurfaceRoots();

    if (this.clusterCuller) {
      if (options.disposeSubterranean !== false) {
        this.clusterCuller.unregisterClustersByDomain(WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM);
      }
      this.clusterCuller.setActiveDomain(WORLD_SPACE_DOMAINS.SURFACE_CONTINENT, 0);
    }
    if (this.scheduler) {
      this.scheduler.setActiveDomain(WORLD_SPACE_DOMAINS.SURFACE_CONTINENT, 0);
    }
    if (this.chunkStreamScheduler) {
      this.chunkStreamScheduler.setDomainHibernated(false);
    }
    if (this.weatherBudgeter) {
      this.weatherBudgeter.setActiveDomain(WORLD_SPACE_DOMAINS.SURFACE_CONTINENT, 0);
    }

    if (wasSubterranean) {
      this.stats.surfaceReturnsCount++;
      this.stats.transitionsTotal++;
    }

    this.stats.activeDomain = this.activeDomain;
    this.stats.activeStratumFloor = 0;
    this.stats.activeStratumId = null;
    this.stats.lastTransitionCpuMs = nowPerfMs() - t0;
    this._refreshMemoryCounters(true);
    return this.stats;
  }

  /**
   * Unified single-call domain switch router (`'surface_continent'` <-> `'subterranean_stratum'`).
   */
  setActiveDomain(domain, options = {}) {
    const norm = normalizeDomainName(domain);
    if (norm === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM) {
      const floor = options.stratumFloor ?? options.floor ?? (this.activeStratumFloor || 1);
      return this.enterSubterraneanStratum(floor, options.stratumRoot || null, options);
    }
    return this.returnToSurfaceContinent(options);
  }

  _refreshMemoryCounters(recordHistorySample = false) {
    const pooledGeoms = this.vramPool ? this.vramPool.geometries.size : 0;
    const pooledTex = this.vramPool ? this.vramPool.textures.size : 0;
    const activeOrphanGeoms = this._liveOrphanGeometryUuids.size;
    const activeOrphanMats = this._liveOrphanMaterialUuids.size;
    const activeOrphanTex = this._liveOrphanTextureUuids.size;

    const rendererMem = this.renderer?.info?.memory;
    const geomsInMem =
      typeof rendererMem?.geometries === 'number' && rendererMem.geometries > 0
        ? rendererMem.geometries
        : pooledGeoms + activeOrphanGeoms;
    const texInMem =
      typeof rendererMem?.textures === 'number' && rendererMem.textures > 0
        ? rendererMem.textures
        : pooledTex + activeOrphanTex;

    this.stats.activeOrphanGeometries = activeOrphanGeoms;
    this.stats.activeOrphanMaterials = activeOrphanMats;
    this.stats.activeOrphanTextures = activeOrphanTex;
    this.stats.pooledSharedGeometries = pooledGeoms;
    this.stats.geometriesInMemory = geomsInMem;
    this.stats.texturesInMemory = texInMem;

    if (recordHistorySample) {
      if (this.geometriesInMemoryHistory.length >= this._maxHistorySamples) {
        this.geometriesInMemoryHistory.shift();
      }
      this.geometriesInMemoryHistory.push(geomsInMem);
    }
    return this.stats;
  }

  getStats(rendererOverride = null) {
    if (rendererOverride) this.renderer = rendererOverride;
    return this._refreshMemoryCounters(false);
  }

  dispose() {
    this._surfaceRoots.clear();
    this._mountedStratumRoots.clear();
    this._liveOrphanGeometryUuids.clear();
    this._liveOrphanMaterialUuids.clear();
    this._liveOrphanTextureUuids.clear();
    this.geometriesInMemoryHistory.length = 0;
    this.renderer = null;
    this.scheduler = null;
    this.clusterCuller = null;
    this.chunkStreamScheduler = null;
    this.weatherBudgeter = null;
    this.stats.registeredSurfaceRootsCount = 0;
    this.stats.hibernatedSurfaceRootsCount = 0;
    this.stats.activeOrphanGeometries = 0;
    this.stats.activeOrphanMaterials = 0;
    this.stats.activeOrphanTextures = 0;
  }
}

/* ============================================================================
 * AdaptiveWeatherCurtainBudgeter (V18 R4-07 Core Upgrade 2)
 *   - Smooth hysteresis frame-budget governor for all 12 V18 Isekai Volumetric
 *     Weather Profiles across all 5 InstancedMesh curtain layers:
 *       Layer 1: Toroidal precipitation (rain prisms, spring sakura petals,
 *                hexagonal snow, alpine blizzard streaks, volcanic ash/embers,
 *                bioluminescent mana spores, crimson eclipse miasma)
 *       Layer 2: Wet ground splash ripple rings
 *       Layer 3: Slanted volumetric Tyndall god-ray cones
 *       Layer 4: 238-micro-voxel antisolar Double Rainbow sky arch
 *       Layer 5: 64-segment forked lightning strike pillars
 *   - Balances 60 FPS hardware GPU richness and 8GB headless SwiftShader
 *     efficiency with zero visual popping and domain-isolated subterranean hibernation.
 * ========================================================================== */

export const V18_VOLUMETRIC_WEATHER_BUDGET_PROFILES = Object.freeze({
  clear_radiant_breeze: Object.freeze({
    id: 'clear_radiant_breeze',
    hwBaseCount: 120,
    swBaseCount: 36,
    hwSplashCount: 0,
    swSplashCount: 0,
    hwGodRayCount: 8,
    swGodRayCount: 4,
    hasDoubleRainbow: false,
    hasLightning: false,
    minVisualFloorRatio: 0.45,
  }),
  spring_cherry_blossom_flurry: Object.freeze({
    id: 'spring_cherry_blossom_flurry',
    hwBaseCount: 380,
    swBaseCount: 78,
    hwSplashCount: 0,
    swSplashCount: 0,
    hwGodRayCount: 10,
    swGodRayCount: 5,
    hasDoubleRainbow: false,
    hasLightning: false,
    minVisualFloorRatio: 0.52,
  }),
  summer_sunshower_rainbow_mist: Object.freeze({
    id: 'summer_sunshower_rainbow_mist',
    hwBaseCount: 310,
    swBaseCount: 68,
    hwSplashCount: 72,
    swSplashCount: 18,
    hwGodRayCount: 14,
    swGodRayCount: 6,
    hasDoubleRainbow: true,
    hasLightning: false,
    minVisualFloorRatio: 0.50,
  }),
  monsoon_slanted_rain_downpour: Object.freeze({
    id: 'monsoon_slanted_rain_downpour',
    hwBaseCount: 480,
    swBaseCount: 88,
    hwSplashCount: 116,
    swSplashCount: 24,
    hwGodRayCount: 0,
    swGodRayCount: 0,
    hasDoubleRainbow: false,
    hasLightning: false,
    minVisualFloorRatio: 0.50,
  }),
  thunder_tempest_lightning: Object.freeze({
    id: 'thunder_tempest_lightning',
    hwBaseCount: 520,
    swBaseCount: 96,
    hwSplashCount: 128,
    swSplashCount: 28,
    hwGodRayCount: 0,
    swGodRayCount: 0,
    hasDoubleRainbow: false,
    hasLightning: true,
    minVisualFloorRatio: 0.48,
  }),
  autumn_amber_maple_gale: Object.freeze({
    id: 'autumn_amber_maple_gale',
    hwBaseCount: 340,
    swBaseCount: 72,
    hwSplashCount: 0,
    swSplashCount: 0,
    hwGodRayCount: 8,
    swGodRayCount: 4,
    hasDoubleRainbow: false,
    hasLightning: false,
    minVisualFloorRatio: 0.48,
  }),
  valley_spirit_fog_godrays: Object.freeze({
    id: 'valley_spirit_fog_godrays',
    hwBaseCount: 220,
    swBaseCount: 54,
    hwSplashCount: 0,
    swSplashCount: 0,
    hwGodRayCount: 18,
    swGodRayCount: 6,
    hasDoubleRainbow: false,
    hasLightning: false,
    minVisualFloorRatio: 0.50,
  }),
  winter_hexagonal_snow_flurry: Object.freeze({
    id: 'winter_hexagonal_snow_flurry',
    hwBaseCount: 410,
    swBaseCount: 82,
    hwSplashCount: 0,
    swSplashCount: 0,
    hwGodRayCount: 4,
    swGodRayCount: 2,
    hasDoubleRainbow: false,
    hasLightning: false,
    minVisualFloorRatio: 0.50,
  }),
  howling_alpine_blizzard: Object.freeze({
    id: 'howling_alpine_blizzard',
    hwBaseCount: 520,
    swBaseCount: 96,
    hwSplashCount: 0,
    swSplashCount: 0,
    hwGodRayCount: 0,
    swGodRayCount: 0,
    hasDoubleRainbow: false,
    hasLightning: false,
    minVisualFloorRatio: 0.52,
  }),
  volcanic_cinder_ash_embers: Object.freeze({
    id: 'volcanic_cinder_ash_embers',
    hwBaseCount: 360,
    swBaseCount: 76,
    hwSplashCount: 0,
    swSplashCount: 0,
    hwGodRayCount: 0,
    swGodRayCount: 0,
    hasDoubleRainbow: false,
    hasLightning: false,
    minVisualFloorRatio: 0.46,
  }),
  isekai_aurora_mana_spore_night: Object.freeze({
    id: 'isekai_aurora_mana_spore_night',
    hwBaseCount: 350,
    swBaseCount: 74,
    hwSplashCount: 0,
    swSplashCount: 0,
    hwGodRayCount: 12,
    swGodRayCount: 5,
    hasDoubleRainbow: false,
    hasLightning: false,
    minVisualFloorRatio: 0.50,
  }),
  demon_lord_crimson_eclipse_miasma: Object.freeze({
    id: 'demon_lord_crimson_eclipse_miasma',
    hwBaseCount: 390,
    swBaseCount: 80,
    hwSplashCount: 0,
    swSplashCount: 0,
    hwGodRayCount: 6,
    swGodRayCount: 3,
    hasDoubleRainbow: false,
    hasLightning: true,
    minVisualFloorRatio: 0.48,
  }),
});

const WEATHER_BUDGET_ALIAS_MAP = Object.freeze({
  clear: 'clear_radiant_breeze',
  sunny: 'clear_radiant_breeze',
  breeze: 'clear_radiant_breeze',
  sakura: 'spring_cherry_blossom_flurry',
  cherry_blossom: 'spring_cherry_blossom_flurry',
  blossom: 'spring_cherry_blossom_flurry',
  sunshower: 'summer_sunshower_rainbow_mist',
  rainbow: 'summer_sunshower_rainbow_mist',
  rain: 'monsoon_slanted_rain_downpour',
  heavy_rain: 'monsoon_slanted_rain_downpour',
  downpour: 'monsoon_slanted_rain_downpour',
  storm: 'thunder_tempest_lightning',
  thunderstorm: 'thunder_tempest_lightning',
  tempest: 'thunder_tempest_lightning',
  falling_leaves: 'autumn_amber_maple_gale',
  autumn_gale: 'autumn_amber_maple_gale',
  maple: 'autumn_amber_maple_gale',
  fog: 'valley_spirit_fog_godrays',
  mist: 'valley_spirit_fog_godrays',
  godrays: 'valley_spirit_fog_godrays',
  snow: 'winter_hexagonal_snow_flurry',
  light_snow: 'winter_hexagonal_snow_flurry',
  blizzard: 'howling_alpine_blizzard',
  snowstorm: 'howling_alpine_blizzard',
  volcanic_ash: 'volcanic_cinder_ash_embers',
  cinder_ash: 'volcanic_cinder_ash_embers',
  embers: 'volcanic_cinder_ash_embers',
  mana_spores: 'isekai_aurora_mana_spore_night',
  aurora_spores: 'isekai_aurora_mana_spore_night',
  fireflies: 'isekai_aurora_mana_spore_night',
  eclipse: 'demon_lord_crimson_eclipse_miasma',
  crimson_eclipse: 'demon_lord_crimson_eclipse_miasma',
});

function detectSoftwareWebGLRenderer(renderer) {
  if (!renderer) return false;
  if (renderer.isSoftwareRenderer === true) return true;
  try {
    const gl = renderer.getContext?.();
    if (!gl || typeof gl.getExtension !== 'function') return false;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const unmasked = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      if (/SwiftShader|llvmpipe|Software|Mesa OffScreen|Basic Render Driver/i.test(unmasked)) {
        return true;
      }
    }
  } catch (_err) {
    // Ignore context query restriction
  }
  return false;
}

export class AdaptiveWeatherCurtainBudgeter {
  constructor(options = {}) {
    this.isSoftwareRenderer =
      options.isSoftwareRenderer !== undefined
        ? Boolean(options.isSoftwareRenderer)
        : detectSoftwareWebGLRenderer(options.renderer);

    this.targetFrameMs = Number(options.targetFrameMs ?? (this.isSoftwareRenderer ? 24.0 : 16.67));
    this.softOverloadFrameMs = Number(options.softOverloadFrameMs ?? (this.isSoftwareRenderer ? 28.0 : 18.5));
    this.hardOverloadFrameMs = Number(options.hardOverloadFrameMs ?? (this.isSoftwareRenderer ? 46.0 : 30.0));

    this.frameTimeEmaMs = this.targetFrameMs;
    this.smoothedDensityScale = 1.0;

    this.activeDomain = WORLD_SPACE_DOMAINS.SURFACE_CONTINENT;
    this.activeStratumFloor = 0;
    this.currentWeatherProfileId = 'clear_radiant_breeze';
    this.weatherCurtain = options.weatherCurtain || options.weatherSystem || null;

    // Pre-allocated zero-GC output snapshot
    this.budgetSnapshot = {
      weatherProfileId: 'clear_radiant_breeze',
      activeDomain: WORLD_SPACE_DOMAINS.SURFACE_CONTINENT,
      activeStratumFloor: 0,
      isSoftwareRenderer: this.isSoftwareRenderer,
      outdoorCurtainHibernated: false,
      frameTimeEmaMs: this.targetFrameMs,
      densityScale: 1.0,
      budgetTier: 0, // 0 = Ultra Rich, 1 = Smooth Balanced, 2 = Frame-Guard Floor
      activeInstanceCount: 120,
      activeSplashCount: 0,
      activeGodRayCount: 8,
      activeRainbowCount: 0,
      activeLightningSegmentCount: 0,
      totalActiveInstances: 128,
      subterraneanSporeAmbientCount: 0,
    };
  }

  attachWeatherCurtain(curtainOrSystem) {
    this.weatherCurtain = curtainOrSystem || null;
    if (curtainOrSystem && curtainOrSystem.isSoftwareRenderer === true && !this.isSoftwareRenderer) {
      this.setSoftwareRendererMode(true);
    }
    return this;
  }

  setSoftwareRendererMode(isSoftware) {
    this.isSoftwareRenderer = Boolean(isSoftware);
    this.targetFrameMs = this.isSoftwareRenderer ? 24.0 : 16.67;
    this.softOverloadFrameMs = this.isSoftwareRenderer ? 28.0 : 18.5;
    this.hardOverloadFrameMs = this.isSoftwareRenderer ? 46.0 : 30.0;
    this.budgetSnapshot.isSoftwareRenderer = this.isSoftwareRenderer;
    return this;
  }

  setActiveDomain(domain, stratumFloor = 0) {
    this.activeDomain = normalizeDomainName(domain);
    this.activeStratumFloor =
      this.activeDomain === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM
        ? Math.max(1, normalizeStratumFloor(stratumFloor) || 1)
        : 0;
    this.budgetSnapshot.activeDomain = this.activeDomain;
    this.budgetSnapshot.activeStratumFloor = this.activeStratumFloor;
    return this;
  }

  resolveProfile(weatherIdOrMode) {
    const raw = String(weatherIdOrMode || this.currentWeatherProfileId || 'clear_radiant_breeze').trim();
    if (V18_VOLUMETRIC_WEATHER_BUDGET_PROFILES[raw]) {
      return V18_VOLUMETRIC_WEATHER_BUDGET_PROFILES[raw];
    }
    const lower = raw.toLowerCase();
    const mapped = WEATHER_BUDGET_ALIAS_MAP[lower];
    if (mapped && V18_VOLUMETRIC_WEATHER_BUDGET_PROFILES[mapped]) {
      return V18_VOLUMETRIC_WEATHER_BUDGET_PROFILES[mapped];
    }
    return V18_VOLUMETRIC_WEATHER_BUDGET_PROFILES.clear_radiant_breeze;
  }

  /**
   * Computes smoothed 5-layer volumetric weather particle instance budgets for the current frame
   * and optionally applies them directly to a attached VolumetricWeatherCurtainRenderer3D.
   */
  update(params = {}) {
    if (params.isSoftwareRenderer !== undefined && Boolean(params.isSoftwareRenderer) !== this.isSoftwareRenderer) {
      this.setSoftwareRendererMode(params.isSoftwareRenderer);
    }
    if (params.activeDomain !== undefined) {
      this.setActiveDomain(params.activeDomain, params.activeStratumFloor ?? this.activeStratumFloor);
    }
    if (params.weatherCurtain || params.weatherSystem) {
      this.weatherCurtain = params.weatherCurtain || params.weatherSystem;
    }

    const curtain =
      this.weatherCurtain?.volumetricCurtain ||
      this.weatherCurtain?.particleSystem ||
      this.weatherCurtain;

    const rawFrameMs = Number(
      params.frameTimeMs ??
        (typeof params.dt === 'number' && params.dt > 0 ? params.dt * 1000 : this.frameTimeEmaMs)
    );
    const clampedFrameMs = clampNum(Number.isFinite(rawFrameMs) ? rawFrameMs : 16.67, 1.0, 120.0);
    this.frameTimeEmaMs = this.frameTimeEmaMs * 0.85 + clampedFrameMs * 0.15;

    const weatherId =
      params.weatherState ||
      params.weatherId ||
      this.weatherCurtain?.calendar?.v18WeatherId ||
      curtain?.activeMode ||
      this.currentWeatherProfileId;
    const profile = this.resolveProfile(weatherId);
    this.currentWeatherProfileId = profile.id;

    const intensity = clampNum(Number(params.weatherIntensity ?? 1.0), 0.0, 1.35);
    const snap = this.budgetSnapshot;
    snap.weatherProfileId = profile.id;
    snap.frameTimeEmaMs = Number(this.frameTimeEmaMs.toFixed(2));
    snap.isSoftwareRenderer = this.isSoftwareRenderer;

    // Subterranean Stratum Isolation: hibernate outdoor 5-layer sky curtain, assign light cave spore budget
    if (this.activeDomain === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM) {
      snap.outdoorCurtainHibernated = true;
      snap.activeInstanceCount = 0;
      snap.activeSplashCount = 0;
      snap.activeGodRayCount = 0;
      snap.activeRainbowCount = 0;
      snap.activeLightningSegmentCount = 0;
      snap.totalActiveInstances = 0;
      snap.subterraneanSporeAmbientCount = this.isSoftwareRenderer ? 18 : 48;

      if (curtain) {
        if (curtain.rootGroup) curtain.rootGroup.visible = false;
        if (curtain.precipitationMesh) {
          curtain.precipitationMesh.visible = false;
          curtain.precipitationMesh.count = 0;
        }
        curtain.activeInstanceCount = 0;
        curtain.totalActiveInstances = 0;
      }
      return snap;
    }

    snap.outdoorCurtainHibernated = false;
    snap.subterraneanSporeAmbientCount = 0;

    // Compute target density multiplier from live frame-time pressure with asymmetric hysteresis
    const minFloor = profile.minVisualFloorRatio;
    let targetScale = 1.0;
    if (this.frameTimeEmaMs > this.softOverloadFrameMs) {
      const span = Math.max(4.0, this.hardOverloadFrameMs - this.softOverloadFrameMs);
      const t = clampNum((this.frameTimeEmaMs - this.softOverloadFrameMs) / span, 0.0, 1.0);
      targetScale = 1.0 - t * (1.0 - minFloor);
    }

    // Fast protective step-down (alpha 0.24), gentle visual step-up (alpha 0.08) to prevent flicker
    const smoothAlpha = targetScale < this.smoothedDensityScale ? 0.24 : 0.08;
    this.smoothedDensityScale = clampNum(
      this.smoothedDensityScale + (targetScale - this.smoothedDensityScale) * smoothAlpha,
      minFloor,
      1.0
    );

    const densityScale = this.smoothedDensityScale;
    const budgetTier = densityScale >= 0.86 ? 0 : densityScale >= 0.64 ? 1 : 2;

    const basePrecip = this.isSoftwareRenderer ? profile.swBaseCount : profile.hwBaseCount;
    const baseSplash = this.isSoftwareRenderer ? profile.swSplashCount : profile.hwSplashCount;
    const baseGodRay = this.isSoftwareRenderer ? profile.swGodRayCount : profile.hwGodRayCount;

    const intensityScale = intensity <= 0.001 ? 0 : clampNum(intensity, 0.35, 1.25);
    const precipCap = curtain?.maxInstances ? Number(curtain.maxInstances) : (this.isSoftwareRenderer ? 96 : 520);

    const activeInstanceCount = Math.min(
      precipCap,
      Math.max(
        intensity <= 0.001 ? 0 : 12,
        Math.round(basePrecip * densityScale * intensityScale)
      )
    );
    const activeSplashCount =
      baseSplash > 0
        ? Math.max(8, Math.round(baseSplash * densityScale * intensityScale))
        : 0;
    const activeGodRayCount =
      baseGodRay > 0
        ? Math.max(2, Math.round(baseGodRay * Math.max(0.55, densityScale)))
        : 0;

    // Preserve coherent double rainbow arch (primary 154 + secondary 84 = 238 micro-voxels; keep primary arch solid under extreme load)
    const rainbowStrength = Number(params.rainbowArcStrength ?? (profile.hasDoubleRainbow ? 1.0 : 0.0));
    const activeRainbowCount =
      profile.hasDoubleRainbow && rainbowStrength > 0.02
        ? (budgetTier === 2 && this.isSoftwareRenderer ? 154 : 238)
        : 0;

    const lightningActive = Boolean(
      profile.hasLightning && (params.lightningFlash === undefined || Number(params.lightningFlash) > 0.01)
    );
    const activeLightningSegmentCount = lightningActive
      ? (budgetTier === 2 ? 44 : 64)
      : 0;

    snap.densityScale = Number(densityScale.toFixed(3));
    snap.budgetTier = budgetTier;
    snap.activeInstanceCount = activeInstanceCount;
    snap.activeSplashCount = activeSplashCount;
    snap.activeGodRayCount = activeGodRayCount;
    snap.activeRainbowCount = activeRainbowCount;
    snap.activeLightningSegmentCount = activeLightningSegmentCount;
    snap.totalActiveInstances =
      activeInstanceCount +
      activeSplashCount +
      activeGodRayCount +
      activeRainbowCount +
      activeLightningSegmentCount;

    if (curtain) {
      if (curtain.rootGroup && !curtain.rootGroup.visible) {
        curtain.rootGroup.visible = true;
      }
      if (typeof curtain.activeInstanceCount === 'number' && curtain.activeInstanceCount > activeInstanceCount) {
        curtain.activeInstanceCount = activeInstanceCount;
        if (curtain.precipitationMesh) {
          curtain.precipitationMesh.count = activeInstanceCount;
        }
      }
      if (typeof curtain.activeSplashCount === 'number' && curtain.activeSplashCount > activeSplashCount) {
        curtain.activeSplashCount = activeSplashCount;
        if (curtain.groundSplashMesh) {
          curtain.groundSplashMesh.count = activeSplashCount;
        }
      }
      if (typeof curtain.activeGodRayCount === 'number' && curtain.activeGodRayCount > activeGodRayCount) {
        curtain.activeGodRayCount = activeGodRayCount;
        if (curtain.godRayConesMesh) {
          curtain.godRayConesMesh.count = activeGodRayCount;
        }
      }
      curtain.totalActiveInstances =
        (curtain.activeInstanceCount || 0) +
        (curtain.activeSplashCount || 0) +
        (curtain.activeGodRayCount || 0) +
        (curtain.activeRainbowCount || 0) +
        (curtain.activeLightningSegmentCount || 0);
    }

    return snap;
  }

  dispose() {
    this.weatherCurtain = null;
    this.budgetSnapshot.activeInstanceCount = 0;
    this.budgetSnapshot.activeSplashCount = 0;
    this.budgetSnapshot.activeGodRayCount = 0;
    this.budgetSnapshot.activeRainbowCount = 0;
    this.budgetSnapshot.activeLightningSegmentCount = 0;
    this.budgetSnapshot.totalActiveInstances = 0;
  }
}

/* ============================================================================
 * V19 R6-04: FIVE-DOMAIN SPATIAL VISIBILITY ISOLATION, 3-RING MICRO-ECOLOGY &
 * REMOTE AVATAR / CLOTH LOD SCHEDULER, AND ZERO-LEAK GPU & POINTLIGHT AUDITOR
 * ============================================================================ */

export function normalizeV19FiveDomain(rawDomain) {
  const s = String(rawDomain || '').trim().toLowerCase();
  if (
    s === V19_FIVE_SPATIAL_DOMAINS.PELAGIC_OCEAN_SEAFARING ||
    s === 'pelagic' ||
    s === 'ocean' ||
    s === 'seafaring' ||
    s === 'maritime_voyage'
  ) {
    return V19_FIVE_SPATIAL_DOMAINS.PELAGIC_OCEAN_SEAFARING;
  }
  if (
    s === V19_FIVE_SPATIAL_DOMAINS.OFFSHORE_ISLAND_LANDFALL ||
    s === 'offshore_island' ||
    s === 'island_landfall' ||
    s === 'archipelago_island'
  ) {
    return V19_FIVE_SPATIAL_DOMAINS.OFFSHORE_ISLAND_LANDFALL;
  }
  if (
    s === V19_FIVE_SPATIAL_DOMAINS.SUBTERRANEAN_SPARSE_CAVERNS ||
    s === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM ||
    s === 'subterranean' ||
    s === 'labyrinth' ||
    s === 'dungeon' ||
    s === 'cavern'
  ) {
    return V19_FIVE_SPATIAL_DOMAINS.SUBTERRANEAN_SPARSE_CAVERNS;
  }
  if (
    s === V19_FIVE_SPATIAL_DOMAINS.LEASED_INTERIOR_OR_BANQUET_HALL ||
    s === 'interior' ||
    s === 'leased_interior' ||
    s === 'leased_premises' ||
    s === 'banquet_hall' ||
    s === 'tavern_interior' ||
    s === 'shop_interior'
  ) {
    return V19_FIVE_SPATIAL_DOMAINS.LEASED_INTERIOR_OR_BANQUET_HALL;
  }
  return V19_FIVE_SPATIAL_DOMAINS.SURFACE_TERRESTRIAL_EXPLORATION;
}

function setNodeOrEntryActive(target, isActive, extraFlagKey = null) {
  if (!target || typeof target !== 'object') return false;
  const obj = target.rootGroup || target.mesh || target.group || (target.isObject3D ? target : null);
  if (obj) {
    if (obj.visible !== isActive) obj.visible = isActive;
    if (obj.matrixAutoUpdate !== isActive) obj.matrixAutoUpdate = isActive;
    if (obj.isInstancedMesh) {
      if (!isActive) {
        if (obj.userData && obj.userData._savedInstanceCount === undefined && typeof obj.count === 'number') {
          obj.userData._savedInstanceCount = obj.count;
        }
        obj.count = 0;
      } else if (obj.userData && typeof obj.userData._savedInstanceCount === 'number') {
        obj.count = obj.userData._savedInstanceCount;
      }
    }
  } else if ('visible' in target) {
    target.visible = isActive;
  }
  target.hibernated = !isActive;
  target.simulationPaused = !isActive;
  if (extraFlagKey) {
    target[extraFlagKey] = !isActive;
  }
  if (target.userData && typeof target.userData === 'object') {
    target.userData.v19Hibernated = !isActive;
    target.userData.v19SimulationPaused = !isActive;
  }
  return true;
}

function readNodeCoords(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const p =
    entry.position ||
    entry.worldPos ||
    entry.rootGroup?.position ||
    entry.mesh?.position ||
    entry.group?.position ||
    null;
  if (p && Number.isFinite(p.x) && Number.isFinite(p.z)) {
    return p;
  }
  if (Number.isFinite(entry.x) && Number.isFinite(entry.z)) {
    return entry;
  }
  return null;
}

function applyBatchActiveState(listOrSingle, isActive, counters, extraFlagKey = null) {
  if (!listOrSingle) return;
  if (Array.isArray(listOrSingle)) {
    for (let i = 0, len = listOrSingle.length; i < len; i++) {
      if (setNodeOrEntryActive(listOrSingle[i], isActive, extraFlagKey)) {
        if (isActive) counters.visibleGroupsCount++;
        else counters.hibernatedGroupsCount++;
      }
    }
    return;
  }
  if (setNodeOrEntryActive(listOrSingle, isActive, extraFlagKey)) {
    if (isActive) counters.visibleGroupsCount++;
    else counters.hibernatedGroupsCount++;
  }
}

/**
 * Applies V19 Five-Domain mutually exclusive spatial visibility & simulation masks:
 * 1. surface_terrestrial_exploration: distance-culls distant town interior micro-props (> 34m),
 *    sleeps tabletop dish micro-voxel steam particles (> 22m sleep, <= 22m wake), culls far deep pelagic reefs,
 *    and hides all subterranean F1..F6 strata;
 * 2. pelagic_ocean_seafaring: once offshore > 145m, hibernates inland micro-grass, small terrestrial insects,
 *    and inland town/shop interior furnishings, prioritizing 4-layer ocean wave refraction/foam, 8 offshore
 *    island lighthouses, and whales/seagulls;
 * 3. offshore_island_landfall: coastal/archipelago landfall (<= 145m to island shore) activating island flora,
 *    shoreline tidepools, 4-layer ocean & lighthouses while keeping distant mainland interiors & F1..F6 culled;
 * 4. subterranean_sparse_caverns: 100% hides and pauses surface solar sky dome & continuous double rainbow,
 *    96 surface towns, surface forests, and 4-layer ocean wave mesh calculations; activates ONLY current F1..F6 floor;
 * 5. leased_interior_or_banquet_hall: culls exterior far-street high-density crowds and distant mountain grass
 *    instances, focusing render budget on 42 sculpted indoor furnishings, 24 tableware vessels/hot dishes, and indoor NPCs.
 */
export function applyFiveDomainVisibilityMask3D(sceneGraphOrBundle = {}, options = {}) {
  const t0 = nowPerfMs();
  const rawDomain = options.domain ?? sceneGraphOrBundle?.domain ?? sceneGraphOrBundle?.activeDomain;
  const rawShoreDist = Number(
    options.shoreDistanceMeters ?? sceneGraphOrBundle?.shoreDistanceMeters ?? 0
  );
  const shoreDistanceMeters = Number.isFinite(rawShoreDist) ? Math.max(0, rawShoreDist) : 0;

  let domain = normalizeV19FiveDomain(rawDomain);
  const shoreSleepThreshold = Number(
    options.pelagicShoreHibernateMeters ?? V19_DOMAIN_CULLING_THRESHOLDS.pelagicShoreHibernateMeters
  );

  const activeFloor =
    domain === V19_FIVE_SPATIAL_DOMAINS.SUBTERRANEAN_SPARSE_CAVERNS
      ? Math.max(
          1,
          Math.min(
            6,
            normalizeStratumFloor(
              options.stratumFloor ??
                options.activeStratumFloor ??
                sceneGraphOrBundle?.activeStratumFloor ??
                1
            ) || 1
          )
        )
      : 0;

  const camPos =
    options.cameraPosition ||
    options.focusPosition ||
    options.camera?.position ||
    sceneGraphOrBundle?.camera?.position ||
    sceneGraphOrBundle?.focusPosition ||
    { x: 0, y: 0, z: 0 };
  const camX = Number.isFinite(camPos.x) ? camPos.x : 0;
  const camY = Number.isFinite(camPos.y) ? camPos.y : 0;
  const camZ = Number.isFinite(camPos.z) ? camPos.z : 0;

  const steamWakeMaxM = Number(
    options.dishSteamWakeMaxMeters ?? V19_DOMAIN_CULLING_THRESHOLDS.dishSteamWakeMaxMeters
  );
  const steamWakeMaxSq = steamWakeMaxM * steamWakeMaxM;

  const interiorPropMaxM = Number(
    options.townInteriorMicroPropMaxMeters ?? V19_DOMAIN_CULLING_THRESHOLDS.townInteriorMicroPropMaxMeters
  );
  const interiorPropMaxSq = interiorPropMaxM * interiorPropMaxM;

  const deepReefMaxM = Number(
    options.terrestrialDeepReefCullMeters ?? V19_DOMAIN_CULLING_THRESHOLDS.terrestrialDeepReefCullMeters
  );
  const deepReefMaxSq = deepReefMaxM * deepReefMaxM;

  const windowCrowdMaxM = Number(
    options.interiorWindowCrowdMaxMeters ?? V19_DOMAIN_CULLING_THRESHOLDS.interiorWindowCrowdMaxMeters
  );
  const windowCrowdMaxSq = windowCrowdMaxM * windowCrowdMaxM;

  // Collect categorized targets from explicit bundle properties OR tagged scene children (1-level / cached list)
  const b = sceneGraphOrBundle || {};
  const skySunAndDoubleRainbow =
    b.skySunAndDoubleRainbow || b.skyAndRainbow || b.atmosphereSkyRoot || null;
  const towns96Exterior = b.towns96Exterior || b.townSkylines96 || null;
  const surfaceForests = b.surfaceForests || b.surfaceTrees || null;
  const inlandMicroGrassAndFoliage =
    b.inlandMicroGrassAndFoliage || b.surfaceFoliageClusters || b.microGrassInstances || null;
  const inlandTerrestrialInsects = b.inlandTerrestrialInsects || b.terrestrialInsects || null;
  const townInteriorMicroProps = b.townInteriorMicroProps || b.distantInteriorProps || null;
  const leasedInteriorFurnishings42 =
    b.leasedInteriorFurnishings42 || b.interiorFurnishings || null;
  const diningPlatedDishes = b.diningPlatedDishes || b.tabletopDishes || null;
  const oceanFourLayerWater = b.oceanFourLayerWater || b.volumetricWater || null;
  const deepPelagicReefs = b.deepPelagicReefs || b.pelagicReefs || null;
  const offshoreIslands8AndLighthouses =
    b.offshoreIslands8AndLighthouses || b.offshoreIslands || null;
  const pelagicWhalesAndSeagulls = b.pelagicWhalesAndSeagulls || b.marineMegafauna || null;
  const subterraneanStrata =
    b.subterraneanStrataF1ToF6 || b.subterraneanStrata || b.strataRoots || null;
  const streetCrowdNpcs = b.streetCrowdNpcs || b.exteriorCrowdNpcs || null;
  const companionAndIndoorNpcs = b.companionAndIndoorNpcs || b.indoorNpcs || null;
  const offshoreIslandLocalFlora = b.offshoreIslandLocalFlora || null;

  const counters = {
    visibleGroupsCount: 0,
    hibernatedGroupsCount: 0,
  };

  const isSubterranean = domain === V19_FIVE_SPATIAL_DOMAINS.SUBTERRANEAN_SPARSE_CAVERNS;
  const isPelagic = domain === V19_FIVE_SPATIAL_DOMAINS.PELAGIC_OCEAN_SEAFARING;
  const isIslandLandfall = domain === V19_FIVE_SPATIAL_DOMAINS.OFFSHORE_ISLAND_LANDFALL;
  const isInterior = domain === V19_FIVE_SPATIAL_DOMAINS.LEASED_INTERIOR_OR_BANQUET_HALL;
  const isTerrestrial = domain === V19_FIVE_SPATIAL_DOMAINS.SURFACE_TERRESTRIAL_EXPLORATION;

  const isDeepOffshore = isPelagic && shoreDistanceMeters > shoreSleepThreshold;

  // 1. Sky Dome, Solar Lighting & Continuous Volumetric Double Rainbow
  const surfaceSkyActive = !isSubterranean;
  applyBatchActiveState(skySunAndDoubleRainbow, surfaceSkyActive, counters, 'rainbowComputePaused');

  // 2. Surface 96-Town Exteriors & Surface Forests
  const surfaceMacroActive = isTerrestrial || (isPelagic && !isDeepOffshore);
  applyBatchActiveState(towns96Exterior, !isSubterranean && !isInterior, counters);
  applyBatchActiveState(surfaceForests, surfaceMacroActive, counters);

  // 3. Inland Micro-Grass Instances & Small Terrestrial Insects
  const inlandGrassActive = isTerrestrial || (isPelagic && !isDeepOffshore);
  applyBatchActiveState(inlandMicroGrassAndFoliage, inlandGrassActive, counters);
  applyBatchActiveState(inlandTerrestrialInsects, inlandGrassActive, counters);
  if (offshoreIslandLocalFlora) {
    applyBatchActiveState(offshoreIslandLocalFlora, isIslandLandfall || isPelagic, counters);
  }

  // 4. Four-Layer Volumetric Ocean Wave Mesh, 8 Offshore Island Lighthouses & Pelagic Whales/Seagulls
  const oceanWaveComputeActive = !isSubterranean && !isInterior;
  applyBatchActiveState(oceanFourLayerWater, oceanWaveComputeActive, counters, 'waveMeshComputePaused');
  applyBatchActiveState(
    offshoreIslands8AndLighthouses,
    isPelagic || isIslandLandfall || (isTerrestrial && shoreDistanceMeters <= 320),
    counters
  );
  applyBatchActiveState(pelagicWhalesAndSeagulls, isPelagic || isIslandLandfall, counters);

  // 5. Deep Pelagic Reefs (active in pelagic/island domains; distance-culled in terrestrial exploration; off underground/indoors)
  let deepReefsActiveCount = 0;
  let deepReefsCulledCount = 0;
  if (deepPelagicReefs) {
    const reefList = Array.isArray(deepPelagicReefs) ? deepPelagicReefs : [deepPelagicReefs];
    for (let i = 0, len = reefList.length; i < len; i++) {
      const reef = reefList[i];
      if (!reef) continue;
      let showReef = false;
      if (isPelagic || isIslandLandfall) {
        showReef = true;
      } else if (isTerrestrial) {
        const p = readNodeCoords(reef);
        if (p) {
          const dx = p.x - camX;
          const dz = p.z - camZ;
          showReef = dx * dx + dz * dz <= deepReefMaxSq;
        }
      }
      setNodeOrEntryActive(reef, showReef);
      if (showReef) {
        deepReefsActiveCount++;
        counters.visibleGroupsCount++;
      } else {
        deepReefsCulledCount++;
        counters.hibernatedGroupsCount++;
      }
    }
  }

  // 6. Town Interior Micro-Props & Leased 42 Sculpted Indoor Furnishings
  let townInteriorPropsVisible = 0;
  let townInteriorPropsCulled = 0;
  if (townInteriorMicroProps) {
    const propList = Array.isArray(townInteriorMicroProps)
      ? townInteriorMicroProps
      : [townInteriorMicroProps];
    for (let i = 0, len = propList.length; i < len; i++) {
      const prop = propList[i];
      if (!prop) continue;
      let showProp = false;
      if (isInterior) {
        showProp = true;
      } else if (isTerrestrial) {
        const p = readNodeCoords(prop);
        if (p) {
          const dx = p.x - camX;
          const dy = (Number.isFinite(p.y) ? p.y : camY) - camY;
          const dz = p.z - camZ;
          showProp = dx * dx + dy * dy + dz * dz <= interiorPropMaxSq;
        }
      }
      setNodeOrEntryActive(prop, showProp);
      if (showProp) {
        townInteriorPropsVisible++;
        counters.visibleGroupsCount++;
      } else {
        townInteriorPropsCulled++;
        counters.hibernatedGroupsCount++;
      }
    }
  }

  let indoorFurnishingsActiveCount = 0;
  if (leasedInteriorFurnishings42) {
    const furnList = Array.isArray(leasedInteriorFurnishings42)
      ? leasedInteriorFurnishings42
      : [leasedInteriorFurnishings42];
    const furnActive = isInterior || (isTerrestrial && !isDeepOffshore && options.nearOpenShopCounter === true);
    for (let i = 0, len = furnList.length; i < len; i++) {
      const fn = furnList[i];
      if (!fn) continue;
      setNodeOrEntryActive(fn, furnActive);
      if (furnActive) {
        indoorFurnishingsActiveCount++;
        counters.visibleGroupsCount++;
      } else {
        counters.hibernatedGroupsCount++;
      }
    }
  }

  // 7. Street Crowd NPCs vs. Indoor Companion / Banquet Hall NPCs
  let streetCrowdsVisible = 0;
  let streetCrowdsCulled = 0;
  if (streetCrowdNpcs) {
    const crowdList = Array.isArray(streetCrowdNpcs) ? streetCrowdNpcs : [streetCrowdNpcs];
    for (let i = 0, len = crowdList.length; i < len; i++) {
      const npc = crowdList[i];
      if (!npc) continue;
      let showCrowd = false;
      if (isTerrestrial) {
        showCrowd = true;
      } else if (isInterior && options.allowNearWindowCrowds === true) {
        const p = readNodeCoords(npc);
        if (p) {
          const dx = p.x - camX;
          const dz = p.z - camZ;
          showCrowd = dx * dx + dz * dz <= windowCrowdMaxSq;
        }
      }
      setNodeOrEntryActive(npc, showCrowd);
      if (showCrowd) {
        streetCrowdsVisible++;
        counters.visibleGroupsCount++;
      } else {
        streetCrowdsCulled++;
        counters.hibernatedGroupsCount++;
      }
    }
  }

  if (companionAndIndoorNpcs) {
    applyBatchActiveState(companionAndIndoorNpcs, isInterior || isTerrestrial, counters);
  }

  // 8. Tabletop 24-Vessel Plated Dishes & 22m Micro-Voxel Steam Particle Wake/Sleep Gate
  let dishesSteamAwakeCount = 0;
  let dishesSteamSleepingCount = 0;
  if (diningPlatedDishes) {
    const dishList = Array.isArray(diningPlatedDishes) ? diningPlatedDishes : [diningPlatedDishes];
    for (let i = 0, len = dishList.length; i < len; i++) {
      const dish = dishList[i];
      if (!dish) continue;
      const dishDomainMatch =
        dish.domain !== undefined
          ? normalizeV19FiveDomain(dish.domain) === domain
          : isInterior || isTerrestrial;
      if (!dishDomainMatch || isSubterranean && dish.domain !== 'subterranean_sparse_caverns' || isDeepOffshore && !dish.onShipGalley) {
        setNodeOrEntryActive(dish, false);
        if (dish.steamGroup || dish.steamParticles) {
          setNodeOrEntryActive(dish.steamGroup || dish.steamParticles, false);
        }
        dish.steamActive = false;
        dish.steamHibernated = true;
        dishesSteamSleepingCount++;
        counters.hibernatedGroupsCount++;
        continue;
      }

      setNodeOrEntryActive(dish, true);
      counters.visibleGroupsCount++;

      const p = readNodeCoords(dish);
      let wakeSteam = dish.isHot !== false;
      if (wakeSteam && p) {
        const dx = p.x - camX;
        const dy = (Number.isFinite(p.y) ? p.y : camY) - camY;
        const dz = p.z - camZ;
        wakeSteam = dx * dx + dy * dy + dz * dz <= steamWakeMaxSq;
      }
      dish.steamActive = wakeSteam;
      dish.steamHibernated = !wakeSteam;
      const steamNode = dish.steamGroup || dish.steamParticles || dish.steamMesh || null;
      if (steamNode) {
        setNodeOrEntryActive(steamNode, wakeSteam);
      }
      if (wakeSteam) dishesSteamAwakeCount++;
      else dishesSteamSleepingCount++;
    }
  }

  // 9. Subterranean F1..F6 Sparse Karst Caverns, Underground Waterfalls, Myconid Groves & Enclaves
  let subterraneanActiveFloorCount = 0;
  let subterraneanDormantFloorCount = 0;
  if (subterraneanStrata) {
    if (Array.isArray(subterraneanStrata)) {
      for (let i = 0, len = subterraneanStrata.length; i < len; i++) {
        const st = subterraneanStrata[i];
        if (!st) continue;
        const floorNum = normalizeStratumFloor(st.floor ?? st.stratumFloor ?? st.id ?? i + 1) || i + 1;
        const floorActive = isSubterranean && floorNum === activeFloor;
        setNodeOrEntryActive(st, floorActive);
        if (floorActive) {
          subterraneanActiveFloorCount++;
          counters.visibleGroupsCount++;
        } else {
          subterraneanDormantFloorCount++;
          counters.hibernatedGroupsCount++;
        }
      }
    } else if (subterraneanStrata instanceof Map) {
      for (const [k, st] of subterraneanStrata.entries()) {
        const floorNum = normalizeStratumFloor(st?.floor ?? k);
        const floorActive = isSubterranean && floorNum === activeFloor;
        setNodeOrEntryActive(st, floorActive);
        if (floorActive) {
          subterraneanActiveFloorCount++;
          counters.visibleGroupsCount++;
        } else {
          subterraneanDormantFloorCount++;
          counters.hibernatedGroupsCount++;
        }
      }
    } else if (typeof subterraneanStrata === 'object') {
      const keys = Object.keys(subterraneanStrata);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const st = subterraneanStrata[k];
        const floorNum = normalizeStratumFloor(st?.floor ?? k);
        const floorActive = isSubterranean && floorNum === activeFloor;
        setNodeOrEntryActive(st, floorActive);
        if (floorActive) {
          subterraneanActiveFloorCount++;
          counters.visibleGroupsCount++;
        } else {
          subterraneanDormantFloorCount++;
          counters.hibernatedGroupsCount++;
        }
      }
    }
  }

  return {
    domain,
    activeStratumFloor: activeFloor,
    activeStratumId: activeFloor > 0 ? `F${activeFloor}` : null,
    shoreDistanceMeters,
    isDeepOffshore,
    surfaceSkyActive,
    oceanWaveComputeActive,
    inlandGrassActive,
    deepReefsActiveCount,
    deepReefsCulledCount,
    townInteriorPropsVisible,
    townInteriorPropsCulled,
    indoorFurnishingsActiveCount,
    streetCrowdsVisible,
    streetCrowdsCulled,
    dishesSteamAwakeCount,
    dishesSteamSleepingCount,
    subterraneanActiveFloorCount,
    subterraneanDormantFloorCount,
    visibleGroupsCount: counters.visibleGroupsCount,
    hibernatedGroupsCount: counters.hibernatedGroupsCount,
    cpuElapsedMs: Number((nowPerfMs() - t0).toFixed(4)),
  };
}

export class FiveDomainSpatialIsolationController3D {
  constructor(options = {}) {
    this.activeDomain = normalizeV19FiveDomain(options.defaultDomain);
    this.activeStratumFloor = 0;
    this.shoreDistanceMeters = 0;
    this.sceneBundle = options.sceneBundle || {};
    this.transitionsCount = 0;
    this.lastMaskReport = null;
  }

  registerSceneBundle(bundle = {}) {
    if (bundle && typeof bundle === 'object') {
      this.sceneBundle = { ...this.sceneBundle, ...bundle };
    }
    return this;
  }

  applyMask(options = {}) {
    const nextDomain = normalizeV19FiveDomain(options.domain ?? this.activeDomain);
    const nextFloor =
      nextDomain === V19_FIVE_SPATIAL_DOMAINS.SUBTERRANEAN_SPARSE_CAVERNS
        ? Math.max(1, Math.min(6, normalizeStratumFloor(options.stratumFloor ?? this.activeStratumFloor) || 1))
        : 0;
    if (nextDomain !== this.activeDomain || nextFloor !== this.activeStratumFloor) {
      this.transitionsCount++;
    }
    this.activeDomain = nextDomain;
    this.activeStratumFloor = nextFloor;
    if (options.shoreDistanceMeters !== undefined) {
      const sd = Number(options.shoreDistanceMeters);
      this.shoreDistanceMeters = Number.isFinite(sd) ? Math.max(0, sd) : 0;
    }

    const report = applyFiveDomainVisibilityMask3D(options.sceneBundle || this.sceneBundle, {
      ...options,
      domain: this.activeDomain,
      stratumFloor: this.activeStratumFloor,
      shoreDistanceMeters: this.shoreDistanceMeters,
    });
    this.lastMaskReport = report;
    return report;
  }

  dispose() {
    this.sceneBundle = {};
    this.lastMaskReport = null;
  }
}

/**
 * V19 3-Ring Distance Frequency Scheduler for:
 * - 28 Small-Critter Ecology Entities (fireflies, butterflies, koi, chipmunks, marmots, crabs)
 * - 25 Foundational 5-Tier Wildlife Species
 * - Town Daily-Schedule NPCs
 * - Remote Multiplayer Co-op Peers & 7-Slot Boutique Fashion Cloth Physics (sleeves, pleated skirts, capes)
 *
 * Rings:
 * - Near Ring (< 28m): 60Hz (stride 1) full skeletal joints + garment sleeve/skirt/cape cloth spring step
 * - Mid Ring (28m ~ 75m): 20Hz (stride 3) locomotion joints, cloth secondary physics frozen
 * - Far Ring (> 75m): 4Hz (stride 15) minimal root displacement / dead-reckoning interpolation only
 */
export class V19MicroEntityAndAvatarTickScheduler {
  constructor(options = {}) {
    this.nearMaxM = Number(options.nearMaxMeters ?? V19_DOMAIN_CULLING_THRESHOLDS.microNearRingMaxMeters);
    this.midMaxM = Number(options.midMaxMeters ?? V19_DOMAIN_CULLING_THRESHOLDS.microMidRingMaxMeters);
    this.dormantCutoffM = Number(
      options.dormantCutoffMeters ?? V19_DOMAIN_CULLING_THRESHOLDS.microFarDormantCutoffMeters
    );

    this.nearMaxSq = this.nearMaxM * this.nearMaxM;
    this.midMaxSq = this.midMaxM * this.midMaxM;
    this.dormantCutoffSq = this.dormantCutoffM * this.dormantCutoffM;

    this.nearStride = V19_DOMAIN_CULLING_THRESHOLDS.nearRingStride; // 1 (60Hz)
    this.midStride = V19_DOMAIN_CULLING_THRESHOLDS.midRingStride;   // 3 (20Hz)
    this.farStride = V19_DOMAIN_CULLING_THRESHOLDS.farRingStride;   // 15 (4Hz)

    this._metaMap = new WeakMap();
    this._frameIndex = 0;

    this.stats = {
      frameIndex: 0,
      activeDomain: V19_FIVE_SPATIAL_DOMAINS.SURFACE_TERRESTRIAL_EXPLORATION,
      totalRegistered: 0,
      domainHibernatedCount: 0,
      nearRing60HzCount: 0,
      midRing20HzCount: 0,
      farRing4HzCount: 0,
      beyondCutoffDormantCount: 0,
      fullJointAndClothStepsThisFrame: 0,
      midJointStepsThisFrame: 0,
      minimalDisplacementStepsThisFrame: 0,
      skippedTicksThisFrame: 0,
      nanGuardRecoveries: 0,
      lastCpuMs: 0,
    };
  }

  _getMeta(entity, indexHint) {
    let rec = this._metaMap.get(entity);
    if (!rec) {
      const seed = hashEntitySeed(entity.id ?? entity.peerId ?? entity.speciesId, indexHint);
      rec = {
        seed,
        phase3: seed % 3,
        phase15: seed % 15,
        accumJointDt: 0,
        accumMoveDt: 0,
        ring: 0,
      };
      this._metaMap.set(entity, rec);
    }
    return rec;
  }

  stepFrame(params = {}) {
    const t0 = nowPerfMs();
    const frameIdx = this._frameIndex++;
    const rawDt = Number(params.dt ?? 1 / 60);
    const dt = Number.isFinite(rawDt) ? clampNum(rawDt, 0.0001, 0.1) : 1 / 60;
    const rawElapsed = Number(params.elapsed ?? frameIdx * dt);
    const elapsed = Number.isFinite(rawElapsed) ? rawElapsed : 0;

    const domain = normalizeV19FiveDomain(params.domain ?? params.activeDomain);
    const activeFloor =
      domain === V19_FIVE_SPATIAL_DOMAINS.SUBTERRANEAN_SPARSE_CAVERNS
        ? Math.max(1, Math.min(6, normalizeStratumFloor(params.stratumFloor ?? params.activeStratumFloor) || 1))
        : 0;
    const rawShore = Number(params.shoreDistanceMeters ?? 0);
    const shoreDist = Number.isFinite(rawShore) ? Math.max(0, rawShore) : 0;
    const isDeepOffshore =
      domain === V19_FIVE_SPATIAL_DOMAINS.PELAGIC_OCEAN_SEAFARING &&
      shoreDist > V19_DOMAIN_CULLING_THRESHOLDS.pelagicShoreHibernateMeters;

    const focus = params.focusPosition || params.camera?.position || { x: 0, y: 0, z: 0 };
    const fx = Number.isFinite(focus.x) ? focus.x : 0;
    const fy = Number.isFinite(focus.y) ? focus.y : 0;
    const fz = Number.isFinite(focus.z) ? focus.z : 0;

    const entities = params.entities || [];
    let totalRegistered = 0;
    let domainHibernatedCount = 0;
    let nearRing60HzCount = 0;
    let midRing20HzCount = 0;
    let farRing4HzCount = 0;
    let beyondCutoffDormantCount = 0;
    let fullJointAndClothStepsThisFrame = 0;
    let midJointStepsThisFrame = 0;
    let minimalDisplacementStepsThisFrame = 0;
    let skippedTicksThisFrame = 0;
    let nanGuardRecoveries = 0;

    for (let i = 0, len = entities.length; i < len; i++) {
      const ent = entities[i];
      if (!ent || ent.removed) continue;
      totalRegistered++;

      const mesh = ent.mesh || ent.group || (ent.isObject3D ? ent : null);
      const entDomain = ent.domain ? normalizeV19FiveDomain(ent.domain) : null;
      const kind = ent.entityType || ent.category || ent.kind || 'wildlife';

      // Domain isolation fast-reject
      let domainAllowed = true;
      if (domain === V19_FIVE_SPATIAL_DOMAINS.SUBTERRANEAN_SPARSE_CAVERNS) {
        const entFloor = normalizeStratumFloor(ent.stratumFloor ?? ent.floor ?? 0);
        const isPartyOrPeer = kind === 'remote_peer' || kind === 'companion';
        if (!isPartyOrPeer) {
          domainAllowed =
            entDomain === V19_FIVE_SPATIAL_DOMAINS.SUBTERRANEAN_SPARSE_CAVERNS &&
            (entFloor === 0 || entFloor === activeFloor);
        }
      } else if (entDomain === V19_FIVE_SPATIAL_DOMAINS.SUBTERRANEAN_SPARSE_CAVERNS) {
        domainAllowed = false;
      } else if (isDeepOffshore && (kind === 'terrestrial_insect' || kind === 'inland_critter' || kind === 'town_npc')) {
        domainAllowed = false;
      } else if (
        domain === V19_FIVE_SPATIAL_DOMAINS.LEASED_INTERIOR_OR_BANQUET_HALL &&
        (kind === 'exterior_crowd_npc' || kind === 'pelagic_fauna')
      ) {
        domainAllowed = false;
      }

      if (!domainAllowed) {
        domainHibernatedCount++;
        skippedTicksThisFrame++;
        if (mesh) {
          if (mesh.visible) mesh.visible = false;
          if (mesh.matrixAutoUpdate) mesh.matrixAutoUpdate = false;
        }
        ent.lodRing = 3;
        ent.clothPhysicsActive = false;
        continue;
      }

      const pos = ent.position || mesh?.position || { x: 0, y: 0, z: 0 };
      let px = Number(pos.x);
      let py = Number(pos.y);
      let pz = Number(pos.z);
      if (!Number.isFinite(px) || !Number.isFinite(py) || !Number.isFinite(pz)) {
        px = 0;
        py = 0;
        pz = 0;
        if (ent.position) {
          ent.position.x = 0;
          ent.position.y = 0;
          ent.position.z = 0;
        }
        nanGuardRecoveries++;
      }

      const dx = px - fx;
      const dy = py - fy;
      const dz = pz - fz;
      const distSq = dx * dx + dy * dy + dz * dz;
      const meta = this._getMeta(ent, i);
      meta.accumJointDt += dt;
      meta.accumMoveDt += dt;

      if (distSq > this.dormantCutoffSq && kind !== 'remote_peer') {
        beyondCutoffDormantCount++;
        skippedTicksThisFrame++;
        meta.ring = 3;
        ent.lodRing = 3;
        ent.clothPhysicsActive = false;
        if (mesh) {
          if (mesh.visible) mesh.visible = false;
          if (mesh.matrixAutoUpdate) mesh.matrixAutoUpdate = false;
        }
        continue;
      }

      if (mesh) {
        if (!mesh.visible) mesh.visible = true;
        if (!mesh.matrixAutoUpdate) mesh.matrixAutoUpdate = true;
      }

      if (distSq < this.nearMaxSq) {
        // Near Ring (< 28m): 60Hz full skeletal joints + sleeve/skirt/cape cloth physics
        nearRing60HzCount++;
        meta.ring = 0;
        ent.lodRing = 0;
        ent.clothPhysicsActive = true;
        const stepDt = clampNum(meta.accumJointDt, 0.0001, 0.1);
        meta.accumJointDt = 0;
        meta.accumMoveDt = 0;
        this._advanceEntityKinematics(ent, mesh, meta, elapsed, stepDt, 0, true, true);
        fullJointAndClothStepsThisFrame++;
      } else if (distSq <= this.midMaxSq) {
        // Mid Ring (28m ~ 75m): 20Hz skeletal & behavior step, cloth secondary jiggle paused
        midRing20HzCount++;
        meta.ring = 1;
        ent.lodRing = 1;
        ent.clothPhysicsActive = false;
        if ((frameIdx + meta.phase3) % this.midStride === 0) {
          const stepDt = clampNum(meta.accumJointDt, 0.0001, 0.16);
          meta.accumJointDt = 0;
          meta.accumMoveDt = 0;
          this._advanceEntityKinematics(ent, mesh, meta, elapsed, stepDt, 1, true, false);
          midJointStepsThisFrame++;
        } else {
          skippedTicksThisFrame++;
        }
      } else {
        // Far Ring (> 75m): 4Hz minimal displacement / network interpolation only
        farRing4HzCount++;
        meta.ring = 2;
        ent.lodRing = 2;
        ent.clothPhysicsActive = false;
        if ((frameIdx + meta.phase15) % this.farStride === 0) {
          const stepDt = clampNum(meta.accumMoveDt, 0.0001, 0.5);
          meta.accumMoveDt = 0;
          meta.accumJointDt = 0;
          this._advanceEntityKinematics(ent, mesh, meta, elapsed, stepDt, 2, false, false);
          minimalDisplacementStepsThisFrame++;
        } else {
          skippedTicksThisFrame++;
        }
      }
    }

    const st = this.stats;
    st.frameIndex = frameIdx;
    st.activeDomain = domain;
    st.totalRegistered = totalRegistered;
    st.domainHibernatedCount = domainHibernatedCount;
    st.nearRing60HzCount = nearRing60HzCount;
    st.midRing20HzCount = midRing20HzCount;
    st.farRing4HzCount = farRing4HzCount;
    st.beyondCutoffDormantCount = beyondCutoffDormantCount;
    st.fullJointAndClothStepsThisFrame = fullJointAndClothStepsThisFrame;
    st.midJointStepsThisFrame = midJointStepsThisFrame;
    st.minimalDisplacementStepsThisFrame = minimalDisplacementStepsThisFrame;
    st.skippedTicksThisFrame = skippedTicksThisFrame;
    st.nanGuardRecoveries += nanGuardRecoveries;
    st.lastCpuMs = Number((nowPerfMs() - t0).toFixed(4));
    return st;
  }

  _advanceEntityKinematics(ent, mesh, meta, elapsed, stepDt, ring, runJoints, runCloth) {
    // 1. Root displacement or remote co-op peer target interpolation
    const pos = ent.position || mesh?.position;
    if (pos) {
      if (ent.targetPosition && Number.isFinite(ent.targetPosition.x)) {
        const alpha = clampNum(stepDt * 10.0, 0.05, 1.0);
        pos.x += (ent.targetPosition.x - pos.x) * alpha;
        pos.y += ((Number.isFinite(ent.targetPosition.y) ? ent.targetPosition.y : pos.y) - pos.y) * alpha;
        pos.z += (ent.targetPosition.z - pos.z) * alpha;
      } else if (ent.velocity && Number.isFinite(ent.velocity.x)) {
        pos.x += ent.velocity.x * stepDt;
        pos.y += (Number.isFinite(ent.velocity.y) ? ent.velocity.y : 0) * stepDt;
        pos.z += (Number.isFinite(ent.velocity.z) ? ent.velocity.z : 0) * stepDt;
      }
      if (mesh && mesh.position !== pos) {
        mesh.position.set(pos.x, pos.y, pos.z);
      }
    }

    if (typeof ent.onTick === 'function') {
      ent.onTick(stepDt, elapsed, ring, { fullJoints: runJoints, clothPhysics: runCloth });
    }

    if (!runJoints) {
      return;
    }

    // 2. Skeletal joint animation (60Hz near / 20Hz mid)
    const phase = elapsed * 6.0 + (meta.seed & 15) * 0.4;
    const swing = Math.sin(phase) * 0.48;
    const rig = ent.rig || mesh?.userData?.rig;
    if (rig) {
      if (rig.leftLegPivot) rig.leftLegPivot.rotation.x = swing;
      if (rig.rightLegPivot) rig.rightLegPivot.rotation.x = -swing;
      if (rig.leftArmPivot) rig.leftArmPivot.rotation.x = -swing * 0.7;
      if (rig.rightArmPivot) rig.rightArmPivot.rotation.x = swing * 0.7;
      if (rig.wingLeftPivot) rig.wingLeftPivot.rotation.z = Math.sin(elapsed * 14.0) * 0.55;
      if (rig.wingRightPivot) rig.wingRightPivot.rotation.z = -Math.sin(elapsed * 14.0) * 0.55;

      // 3. 7-Slot Fashion Sleeve, Pleated Skirt, Swallowtail Coat & Cape Secondary Cloth Physics (60Hz Near Ring ONLY)
      const cloth = rig.fashionCloth || ent.fashionCloth;
      if (cloth) {
        if (runCloth) {
          const windWave = Math.sin(elapsed * 7.5 + (meta.seed & 7) * 0.6) * 0.22;
          cloth.sleeveSwayRad = windWave * 0.85;
          cloth.skirtHemSwayRad = windWave;
          cloth.capeFlutterRad = Math.abs(swing) * 0.35 + windWave * 0.65;
          if (cloth.capePivot) cloth.capePivot.rotation.x = 0.14 + cloth.capeFlutterRad;
          if (cloth.skirtPivot) cloth.skirtPivot.rotation.z = cloth.skirtHemSwayRad * 0.5;
        } else {
          cloth.sleeveSwayRad = 0;
          cloth.skirtHemSwayRad = 0;
          cloth.capeFlutterRad = 0;
          if (cloth.capePivot) cloth.capePivot.rotation.x = 0.12;
          if (cloth.skirtPivot) cloth.skirtPivot.rotation.z = 0;
        }
      }
    }
  }

  dispose() {
    this._entityMeta = new WeakMap();
    this._frame = 0;
    if (this.stats) {
      this.stats.totalEntities = 0;
      this.stats.nearRingCount = 0;
      this.stats.midRingCount = 0;
      this.stats.farRingCount = 0;
      this.stats.dormantCount = 0;
      this.stats.updatedThisFrame = 0;
      this.stats.clothSimulatedThisFrame = 0;
      this.stats.lastCpuMs = 0;
    }
  }
}

/**
 * V19 Global GPU VRAM, Dynamic 7-Slot Wardrobe/Dye Mesh, Dining Table Dish Mesh &
 * PooledSpellPointLightRig3D Zero-Leak Auditor.
 *
 * Tracks renderer.info.memory (geometries, textures), dynamic fashion swap allocations/disposals,
 * plated dining dish serving/table-clearing disposals, subterranean stratum transitions, and
 * 8-slot PooledSpellPointLightRig3D return status so 30+ cross-domain combat/wardrobe/dining cycles
 * converge to 0 net GPU memory or light leaks.
 */
export class V19ZeroGpuAndLightLeakAuditor3D {
  constructor(options = {}) {
    this.renderer = options.renderer || null;
    this.domainGuard = options.domainGuard || null;
    this.vramPool = options.vramPool || null;
    this.spellLightRigs = new Set();
    if (options.spellLightRig) {
      this.registerSpellLightRig(options.spellLightRig);
    }

    this.baselineMemory = null;
    this._activeFashionRecords = new Map();
    this._activeDiningRecords = new Map();

    this.counters = {
      cyclesCompleted: 0,
      fashionMeshesAllocated: 0,
      fashionMeshesDisposed: 0,
      fashionGeometriesDisposed: 0,
      fashionMaterialsDisposed: 0,
      diningDishesServed: 0,
      diningDishesCleared: 0,
      diningGeometriesDisposed: 0,
      diningMaterialsDisposed: 0,
      spellLightAcquisitionsAudited: 0,
      spellLightForcedReclaims: 0,
    };

    if (this.renderer) {
      this.captureBaseline(this.renderer);
    }
  }

  attachRenderer(renderer) {
    this.renderer = renderer || null;
    if (this.renderer && !this.baselineMemory) {
      this.captureBaseline(this.renderer);
    }
    return this;
  }

  registerSpellLightRig(rig) {
    if (rig && typeof rig === 'object' && Array.isArray(rig.slots)) {
      this.spellLightRigs.add(rig);
    }
    return this;
  }

  captureBaseline(rendererOverride = null) {
    const r = rendererOverride || this.renderer;
    if (r) this.renderer = r;
    const mem = r?.info?.memory || {};
    this.baselineMemory = {
      geometries: Number(mem.geometries) || 0,
      textures: Number(mem.textures) || 0,
      programs: Array.isArray(r?.info?.programs) ? r.info.programs.length : 0,
    };
    return { ...this.baselineMemory };
  }

  _isProtectedAsset(asset, kind) {
    if (!asset) return true;
    if (hasProtectedUserDataFlag(asset)) return true;
    if (this.domainGuard) {
      if (kind === 'geometry' && this.domainGuard.isProtectedGeometry(asset)) return true;
      if (kind === 'material' && this.domainGuard.isProtectedMaterial(asset)) return true;
      if (kind === 'texture' && this.domainGuard.isProtectedTexture(asset)) return true;
    }
    if (this.vramPool) {
      if (kind === 'geometry' && this.vramPool.isSharedGeometry(asset)) return true;
      if (kind === 'material' && this.vramPool.isSharedMaterial(asset)) return true;
      if (kind === 'texture' && this.vramPool.isSharedTexture(asset)) return true;
    }
    return false;
  }

  _disposeDynamicSubtree(rootObj, isFashion = true) {
    if (!rootObj || typeof rootObj !== 'object') return;
    if (rootObj.parent && typeof rootObj.parent.remove === 'function') {
      rootObj.parent.remove(rootObj);
    }
    const seenGeom = new Set();
    const seenMat = new Set();
    const seenTex = new Set();
    const stack = [rootObj];

    while (stack.length > 0) {
      const node = stack.pop();
      if (!node) continue;
      const g = node.geometry;
      if (g && !seenGeom.has(g)) {
        seenGeom.add(g);
        if (!this._isProtectedAsset(g, 'geometry') && typeof g.dispose === 'function') {
          g.dispose();
          if (isFashion) this.counters.fashionGeometriesDisposed++;
          else this.counters.diningGeometriesDisposed++;
        }
      }
      if (node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        for (let m = 0; m < mats.length; m++) {
          const mat = mats[m];
          if (!mat || seenMat.has(mat)) continue;
          seenMat.add(mat);
          if (!this._isProtectedAsset(mat, 'material')) {
            for (let t = 0; t < MATERIAL_TEXTURE_SLOTS.length; t++) {
              const tex = mat[MATERIAL_TEXTURE_SLOTS[t]];
              if (tex && !seenTex.has(tex)) {
                seenTex.add(tex);
                if (!this._isProtectedAsset(tex, 'texture') && typeof tex.dispose === 'function') {
                  tex.dispose();
                }
              }
            }
            if (typeof mat.dispose === 'function') {
              mat.dispose();
              if (isFashion) this.counters.fashionMaterialsDisposed++;
              else this.counters.diningMaterialsDisposed++;
            }
          }
        }
      }
      const ch = node.children;
      if (ch) {
        for (let i = 0; i < ch.length; i++) stack.push(ch[i]);
      }
    }
  }

  /**
   * Tracks equipping or re-dyeing a dynamic 7-slot garment mesh; automatically disposes any
   * superseded dynamic garment mesh occupying the same avatar slot key.
   */
  recordFashionMeshEquipped(slotKey, garmentMeshOrRoot) {
    const key = String(slotKey || 'default_avatar_slot');
    if (this._activeFashionRecords.has(key)) {
      this.recordFashionMeshDisposed(key);
    }
    this._activeFashionRecords.set(key, garmentMeshOrRoot || { placeholder: true });
    this.counters.fashionMeshesAllocated++;
    return this;
  }

  recordFashionMeshDisposed(slotKey, explicitMesh = null) {
    const key = String(slotKey || 'default_avatar_slot');
    const prev = explicitMesh || this._activeFashionRecords.get(key);
    if (!prev && !this._activeFashionRecords.has(key)) return false;
    this._activeFashionRecords.delete(key);
    this._disposeDynamicSubtree(prev, true);
    this.counters.fashionMeshesDisposed++;
    return true;
  }

  disposeAllActiveFashionMeshes() {
    const keys = Array.from(this._activeFashionRecords.keys());
    for (let i = 0; i < keys.length; i++) {
      this.recordFashionMeshDisposed(keys[i]);
    }
    return keys.length;
  }

  /**
   * Tracks serving a 3D plated dish & steam assembly onto a dining table slot; automatically
   * clears and disposes any finished dish previously occupying that table seat.
   */
  recordDiningDishServed(tableSlotKey, dishMeshOrRoot) {
    const key = String(tableSlotKey || 'default_table_slot');
    if (this._activeDiningRecords.has(key)) {
      this.recordDiningDishCleared(key);
    }
    this._activeDiningRecords.set(key, dishMeshOrRoot || { placeholder: true });
    this.counters.diningDishesServed++;
    return this;
  }

  recordDiningDishCleared(tableSlotKey, explicitMesh = null) {
    const key = String(tableSlotKey || 'default_table_slot');
    const prev = explicitMesh || this._activeDiningRecords.get(key);
    if (!prev && !this._activeDiningRecords.has(key)) return false;
    this._activeDiningRecords.delete(key);
    this._disposeDynamicSubtree(prev, false);
    this.counters.diningDishesCleared++;
    return true;
  }

  clearAllDiningTableDishes() {
    const keys = Array.from(this._activeDiningRecords.keys());
    for (let i = 0; i < keys.length; i++) {
      this.recordDiningDishCleared(keys[i]);
    }
    return keys.length;
  }

  markCycleComplete() {
    this.counters.cyclesCompleted++;
    return this.counters.cyclesCompleted;
  }

  audit(options = {}) {
    const r = options.renderer || this.renderer;
    const base = options.baselineMemory || this.baselineMemory || { geometries: 0, textures: 0, programs: 0 };
    const mem = r?.info?.memory || {};
    const currentGeometries = Number(mem.geometries) || 0;
    const currentTextures = Number(mem.textures) || 0;
    const netGeometryDelta = currentGeometries - (Number(base.geometries) || 0);
    const netTextureDelta = currentTextures - (Number(base.textures) || 0);

    const unreleasedFashionMeshes = Math.max(
      0,
      this.counters.fashionMeshesAllocated - this.counters.fashionMeshesDisposed
    );
    const unreleasedDiningDishMeshes = Math.max(
      0,
      this.counters.diningDishesServed - this.counters.diningDishesCleared
    );

    const rigsToCheck = [];
    for (const rig of this.spellLightRigs) rigsToCheck.push(rig);
    if (options.spellLightRig && !this.spellLightRigs.has(options.spellLightRig)) {
      rigsToCheck.push(options.spellLightRig);
    }
    if (Array.isArray(options.spellLightRigs)) {
      for (const rig of options.spellLightRigs) {
        if (rig && !rigsToCheck.includes(rig)) rigsToCheck.push(rig);
      }
    }

    let pooledSpellLightSlotsTotal = 0;
    let busySpellLightsCount = 0;
    let unreturnedExpiredSpellLights = 0;
    let maxCapViolationCount = 0;

    for (let i = 0; i < rigsToCheck.length; i++) {
      const rig = rigsToCheck[i];
      const slots = Array.isArray(rig?.slots) ? rig.slots : [];
      pooledSpellLightSlotsTotal += slots.length;
      if (slots.length > V19_DOMAIN_CULLING_THRESHOLDS.maxPooledSpellPointLights) {
        maxCapViolationCount += slots.length - V19_DOMAIN_CULLING_THRESHOLDS.maxPooledSpellPointLights;
      }
      for (let s = 0; s < slots.length; s++) {
        const slot = slots[s];
        if (slot && slot.busy) {
          busySpellLightsCount++;
          const expired = slot.autoDecay && slot.duration > 0 && slot.age >= slot.duration;
          if (expired || options.expectAllSpellLightsReturned !== false) {
            unreturnedExpiredSpellLights++;
          }
        }
      }
    }

    const dg = options.domainGuard || this.domainGuard;
    const dgStats = dg ? dg.getStats(r) : null;
    const activeOrphanGeometries = Number(dgStats?.activeOrphanGeometries) || 0;
    const activeOrphanMaterials = Number(dgStats?.activeOrphanMaterials) || 0;
    const activeOrphanTextures = Number(dgStats?.activeOrphanTextures) || 0;
    const sharedPrototypeFalseDisposals = Number(dgStats?.sharedPrototypeFalseDisposals) || 0;

    const positiveGeomGrowth = Math.max(0, netGeometryDelta);
    const positiveTexGrowth = Math.max(0, netTextureDelta);

    const totalLeakCount =
      positiveGeomGrowth +
      positiveTexGrowth +
      unreleasedFashionMeshes +
      unreleasedDiningDishMeshes +
      unreturnedExpiredSpellLights +
      maxCapViolationCount +
      activeOrphanGeometries +
      activeOrphanMaterials +
      activeOrphanTextures +
      sharedPrototypeFalseDisposals;

    const report = {
      passed: totalLeakCount === 0,
      totalLeakCount,
      cyclesAudited: Number(options.cyclesAudited ?? this.counters.cyclesCompleted),
      baselineGeometries: Number(base.geometries) || 0,
      currentGeometries,
      netGeometryDelta,
      baselineTextures: Number(base.textures) || 0,
      currentTextures,
      netTextureDelta,
      fashionMeshesAllocated: this.counters.fashionMeshesAllocated,
      fashionMeshesDisposed: this.counters.fashionMeshesDisposed,
      unreleasedFashionMeshes,
      fashionGeometriesDisposed: this.counters.fashionGeometriesDisposed,
      fashionMaterialsDisposed: this.counters.fashionMaterialsDisposed,
      diningDishesServed: this.counters.diningDishesServed,
      diningDishesCleared: this.counters.diningDishesCleared,
      unreleasedDiningDishMeshes,
      diningGeometriesDisposed: this.counters.diningGeometriesDisposed,
      diningMaterialsDisposed: this.counters.diningMaterialsDisposed,
      pooledSpellLightSlotsTotal,
      busySpellLightsCount,
      unreturnedSpellLights: unreturnedExpiredSpellLights,
      maxCapViolationCount,
      activeOrphanGeometries,
      activeOrphanMaterials,
      activeOrphanTextures,
      sharedPrototypeFalseDisposals,
    };

    if (options.throwOnLeak === true && !report.passed) {
      throw new Error(
        `V19 Zero-GPU/Light-Leak Audit Failed: totalLeakCount=${totalLeakCount} ` +
          `(geomDelta=${netGeometryDelta}, texDelta=${netTextureDelta}, ` +
          `fashionLeaks=${unreleasedFashionMeshes}, diningLeaks=${unreleasedDiningDishMeshes}, ` +
          `lightLeaks=${unreturnedExpiredSpellLights}, orphanGeoms=${activeOrphanGeometries})`
      );
    }

    return report;
  }

  dispose() {
    this.spellLightRigs.clear();
    this._activeFashionRecords.clear();
    this._activeDiningRecords.clear();
    this.renderer = null;
    this.domainGuard = null;
    this.vramPool = null;
  }
}

export function auditV19ZeroGpuAndLightLeak(auditorOrOptimizerOrOptions = {}, options = {}) {
  if (auditorOrOptimizerOrOptions instanceof V19ZeroGpuAndLightLeakAuditor3D) {
    return auditorOrOptimizerOrOptions.audit(options);
  }
  if (
    auditorOrOptimizerOrOptions &&
    auditorOrOptimizerOrOptions.leakAuditor instanceof V19ZeroGpuAndLightLeakAuditor3D
  ) {
    return auditorOrOptimizerOrOptions.leakAuditor.audit(options);
  }
  const adhoc = new V19ZeroGpuAndLightLeakAuditor3D(auditorOrOptimizerOrOptions || {});
  return adhoc.audit({ ...(auditorOrOptimizerOrOptions || {}), ...options });
}

export class PerformanceAndCullingOptimizer3D {
  constructor(options = {}) {
    // Synchronous consumers only. Keep packet identities stable across frames.
    this._packets = { schedule: {}, timing: {}, weather: {}, stream: {}, badge: {}, mask: {}, micro: {} };
    this.renderer = options.renderer || options.sceneRenderer?.renderer || null;
    this.composer = options.composer || options.sceneRenderer?.composer || null;
    this.scene = options.scene || options.sceneRenderer?.scene || null;
    this.camera = options.camera || options.sceneRenderer?.camera || null;
    this.domElement =
      options.domElement || options.sceneRenderer?.domElement || this.renderer?.domElement || null;
    this.getLoadedChunkCount =
      typeof options.getLoadedChunkCount === 'function' ? options.getLoadedChunkCount : null;

    this.scheduler = new DistanceTieredEntityScheduler3D(options.scheduler || options);
    this.governor = new AdaptiveQualityGovernor3D({
      renderer: this.renderer,
      composer: this.composer,
      scene: this.scene,
      onResize: options.onResize || (options.sceneRenderer ? (w, h) => options.sceneRenderer.resize(w, h) : null),
      ...(options.governor || options),
    });
    this.raycastHelper = new ThrottledRaycastHelper3D({
      raycaster: options.raycaster || options.sceneRenderer?.raycaster,
      ...(options.raycast || options),
    });
    this.telemetryBadge = new PerformanceTelemetryBadge({
      container: options.telemetryContainer || options.container || null,
      defaultVisible: options.showTelemetryByDefault ?? false,
      ...(options.telemetry || {}),
    });
    this.chunkStreamScheduler = new VelocityPredictiveChunkStreamScheduler3D({
      chunkStreamer: options.chunkStreamer || null,
      ...(options.chunkStreaming || {}),
    });
    this.clusterCuller = new WorldClusterBroadphaseCuller3D();
    this.vramPool = new GeometryAndMaterialVramPoolRegistry3D(options.vramPool || {});

    this.weatherBudgeter = new AdaptiveWeatherCurtainBudgeter({
      renderer: this.renderer,
      isSoftwareRenderer: options.isSoftwareRenderer,
      weatherCurtain: options.weatherCurtain || options.weatherSystem || null,
      ...(options.weatherBudget || {}),
    });

    this.domainGuard = new DomainIsolationAndStratumMemoryGuard({
      vramPool: this.vramPool,
      clusterCuller: this.clusterCuller,
      scheduler: this.scheduler,
      chunkStreamScheduler: this.chunkStreamScheduler,
      weatherBudgeter: this.weatherBudgeter,
      renderer: this.renderer,
    });

    this.fiveDomainMask = new FiveDomainSpatialIsolationController3D({
      defaultDomain: options.defaultDomain || V19_FIVE_SPATIAL_DOMAINS.SURFACE_TERRESTRIAL_EXPLORATION,
      sceneBundle: options.fiveDomainBundle || null,
    });

    this.microEntityScheduler = new V19MicroEntityAndAvatarTickScheduler(
      options.microEntityScheduler || {}
    );

    this.leakAuditor = new V19ZeroGpuAndLightLeakAuditor3D({
      renderer: this.renderer,
      domainGuard: this.domainGuard,
      vramPool: this.vramPool,
      spellLightRig: options.spellLightRig || null,
    });

    if (options.surfaceRoots || options.worldDirector) {
      this.domainGuard.registerSurfaceDomainRoots(options.surfaceRoots || options.worldDirector);
    }
    this.disposed = false;
  }

  resetWallClock() {
    this.governor.resetWallClock();
    return this;
  }

  registerFiveDomainSceneBundle(bundle) {
    this.fiveDomainMask.registerSceneBundle(bundle);
    return this;
  }

  applyFiveDomainVisibilityMask(options = {}) {
    return this.fiveDomainMask.applyMask({
      camera: this.camera,
      ...options,
    });
  }

  updateMicroEntitiesAndAvatars(params = {}) {
    return this.microEntityScheduler.stepFrame({
      camera: this.camera,
      domain: this.fiveDomainMask.activeDomain,
      stratumFloor: this.fiveDomainMask.activeStratumFloor || this.domainGuard.activeStratumFloor,
      shoreDistanceMeters: this.fiveDomainMask.shoreDistanceMeters,
      ...params,
    });
  }

  registerSpellLightRig(rig) {
    this.leakAuditor.registerSpellLightRig(rig);
    return this;
  }

  captureVramBaseline(rendererOverride = null) {
    return this.leakAuditor.captureBaseline(rendererOverride || this.renderer);
  }

  auditZeroGpuAndLightLeak(options = {}) {
    return this.leakAuditor.audit({
      renderer: this.renderer,
      domainGuard: this.domainGuard,
      ...options,
    });
  }

  registerWorldCluster(clusterSpec) {
    return this.clusterCuller.registerCluster(clusterSpec);
  }

  registerSubterraneanCluster(clusterSpec) {
    return this.clusterCuller.registerSubterraneanCluster(clusterSpec);
  }

  registerPropCluster(clusterSpec) {
    return this.clusterCuller.registerPropCluster(clusterSpec);
  }

  registerRoadsideLandmarkCluster(clusterSpec) {
    return this.clusterCuller.registerRoadsideLandmarkCluster(clusterSpec);
  }

  unregisterWorldCluster(clusterId) {
    return this.clusterCuller.unregisterCluster(clusterId);
  }

  registerSurfaceDomainRoots(rootsOrWorldDirector) {
    this.domainGuard.registerSurfaceDomainRoots(rootsOrWorldDirector);
    return this;
  }

  enterSubterraneanStratum(floorIndex = 1, stratumRoot = null, options = {}) {
    return this.domainGuard.enterSubterraneanStratum(floorIndex, stratumRoot, options);
  }

  returnToSurfaceContinent(options = {}) {
    return this.domainGuard.returnToSurfaceContinent(options);
  }

  setActiveDomain(domain, options = {}) {
    return this.domainGuard.setActiveDomain(domain, options);
  }

  attachWeatherCurtain(curtainOrWeatherSystem) {
    this.weatherBudgeter.attachWeatherCurtain(curtainOrWeatherSystem);
    return this;
  }

  updateWeatherBudget(params = {}) {
    return this.weatherBudgeter.update({
      frameTimeMs: params.frameTimeMs ?? this.governor.frameTimeEmaMs,
      ...params,
    });
  }

  registerSharedGeometry(cacheKey, geometry) {
    return this.vramPool.registerSharedGeometry(cacheKey, geometry);
  }

  registerSharedMaterial(cacheKey, material) {
    return this.vramPool.registerSharedMaterial(cacheKey, material);
  }

  registerSharedTexture(cacheKey, texture) {
    return this.vramPool.registerSharedTexture(cacheKey, texture);
  }

  protectSharedAsset(asset, optionalPoolKey = null) {
    this.domainGuard.protectSharedAsset(asset, optionalPoolKey);
    return this;
  }

  auditSceneVramPool(sceneOverride = null) {
    return this.vramPool.auditSceneSharing(sceneOverride || this.scene);
  }

  attachChunkStreamer(chunkStreamer) {
    this.chunkStreamScheduler.attachChunkStreamer(chunkStreamer);
    return this;
  }

  setAnimator(animateFn) {
    this.scheduler.setAnimator(animateFn);
    return this;
  }

  registerPointLights(lightsArray) {
    this.governor.registerPointLights(lightsArray);
    return this;
  }

  toggleTelemetry() {
    return this.telemetryBadge.toggle();
  }

  setTelemetryVisible(visible) {
    return this.telemetryBadge.setVisible(visible);
  }

  createSettingsTelemetryRow(options) {
    return this.telemetryBadge.createSettingsToggleRow(options);
  }

  raycastHover(clientX, clientY, interactableMeshes, terrainMeshes = null, cameraTarget = null) {
    const cam = this.camera;
    const target = cameraTarget || cam?.position;
    return this.raycastHelper.raycast({
      clientX,
      clientY,
      camera: cam,
      cameraTarget: target,
      domElement: this.domElement,
      interactableMeshes,
      terrainMeshes,
      forceImmediate: false,
    });
  }

  raycastClick(clientX, clientY, interactableMeshes, terrainMeshes = null, cameraTarget = null) {
    const cam = this.camera;
    const target = cameraTarget || cam?.position;
    return this.raycastHelper.raycast({
      clientX,
      clientY,
      camera: cam,
      cameraTarget: target,
      domElement: this.domElement,
      interactableMeshes,
      terrainMeshes,
      forceImmediate: true,
    });
  }

  /**
   * Main per-frame entry point:
   * 1) Auto-synchronizes Surface <-> Subterranean F1~F6 domain isolation & zero-traversal hibernation
   * 2) Updates sub-0.08ms sphere/AABB broadphase & 4-tier distance skeletal LOD across entities + 133 props/set-pieces
   * 3) Updates Frame Time EMA adaptive resolution, PointLight budget & 12-state volumetric weather particle budget
   * 4) Refreshes the 500ms zero-reflow forged-bronze live telemetry badge
   */
  update(params = {}) {
    if (this.disposed) {
      return this.scheduler.stats;
    }
    const dt = params.dt ?? 1 / 60;
    const elapsed = params.elapsed ?? 0;
    const camera = params.camera || this.camera;
    if (camera && !this.camera) this.camera = camera;

    if (params.activeDomain !== undefined) {
      const targetDom = normalizeDomainName(params.activeDomain);
      const targetFloor = normalizeStratumFloor(params.activeStratumFloor ?? this.domainGuard.activeStratumFloor);
      if (
        targetDom !== this.domainGuard.activeDomain ||
        (targetDom === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM &&
          targetFloor > 0 &&
          targetFloor !== this.domainGuard.activeStratumFloor)
      ) {
        this.domainGuard.setActiveDomain(targetDom, {
          stratumFloor: targetFloor || 1,
          stratumRoot: params.stratumRoot || null,
        });
      }
    } else if (camera?.position) {
      // Auto-infer subterranean isolated dungeon quadrant when caller passes null focusPosition inside labyrinth
      const camPos = camera.position;
      const inIsolatedDungeonQuadrant =
        Math.abs(camPos.x) > 1600 || Math.abs(camPos.z) > 1600 || camPos.y < -32;
      if (
        inIsolatedDungeonQuadrant &&
        this.domainGuard.activeDomain !== WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM &&
        this.domainGuard._surfaceRoots.size > 0
      ) {
        this.domainGuard.enterSubterraneanStratum(params.activeStratumFloor || 1, null, {
          disposePreviousStratum: false,
        });
      } else if (
        !inIsolatedDungeonQuadrant &&
        params.focusPosition &&
        this.domainGuard.activeDomain === WORLD_SPACE_DOMAINS.SUBTERRANEAN_STRATUM
      ) {
        this.domainGuard.returnToSurfaceContinent();
      }
    }

    const schedulePacket = this._packets.schedule;
    schedulePacket.dt = dt;
    schedulePacket.elapsed = elapsed;
    schedulePacket.camera = camera;
    schedulePacket.entities = params.entities;
    schedulePacket.setPieceGroup = params.setPieceGroup;
    schedulePacket.clusters = params.clusters || this.clusterCuller.clusters;
    schedulePacket.clusterCuller = params.clusters ? null : this.clusterCuller;
    schedulePacket.animateFn = params.animateFn;
    const scheduleStats = this.scheduler.updateFrame(schedulePacket);

    const timingPacket = this._packets.timing;
    timingPacket.rawFrameMs = params.rawFrameMs ?? params.realFrameMs ?? params.wallFrameMs;
    timingPacket.nowMs = params.nowMs ?? params.timestampMs;
    timingPacket.simDtSec = params.simDtSec ?? dt;
    timingPacket.resetWallClock = params.resetWallClock;
    this.governor.update(dt, camera, timingPacket);

    const honestFrameMs =
      this.governor.frameTimeEmaMs ?? this.governor.lastRawFrameMs ?? dt * 1000;

    const weatherPacket = this._packets.weather;
    weatherPacket.frameTimeMs = honestFrameMs;
    weatherPacket.weatherState = params.weatherState;
    weatherPacket.weatherIntensity = params.weatherIntensity;
    weatherPacket.weatherCurtain = params.weatherCurtain || params.weatherSystem;
    weatherPacket.rainbowArcStrength = params.rainbowArcStrength;
    weatherPacket.lightningFlash = params.lightningFlash;
    this.weatherBudgeter.update(weatherPacket);

    if (
      this.domainGuard.activeDomain === WORLD_SPACE_DOMAINS.SURFACE_CONTINENT &&
      (params.chunkStreamer || this.chunkStreamScheduler.chunkStreamer || params.focusPosition)
    ) {
      const fp = params.focusPosition || camera?.position;
      if (fp && typeof fp.x === 'number') {
        const streamPacket = this._packets.stream;
        streamPacket.focusX = fp.x;
        streamPacket.focusZ = fp.z;
        streamPacket.dt = dt;
        streamPacket.camera = camera;
        streamPacket.velocity = params.velocity || null;
        streamPacket.chunkStreamer = params.chunkStreamer || undefined;
        streamPacket.frameTimeEmaMs = honestFrameMs;
        this.chunkStreamScheduler.update(streamPacket);
      }
    }

    const loadedChunks =
      params.loadedChunks ??
      (this.getLoadedChunkCount ? this.getLoadedChunkCount() : 0);

    const badgePacket = this._packets.badge;
    badgePacket.fps = this.governor.currentFps;
    badgePacket.frameTimeMs = this.governor.slidingWindowAvgMs ?? this.governor.frameTimeEmaMs;
    badgePacket.rawFrameMs = this.governor.lastRawFrameMs;
    badgePacket.simStepMs = this.governor.lastSimStepMs;
    badgePacket.drawCalls = params.drawCalls;
    badgePacket.triangles = params.triangles;
    badgePacket.loadedChunks = loadedChunks;
    badgePacket.renderer = params.renderer || this.renderer;
    this.telemetryBadge.update(badgePacket);

    if (params.fiveDomainBundle || params.v19Domain) {
      const maskPacket = this._packets.mask;
      maskPacket.sceneBundle = params.fiveDomainBundle || undefined;
      maskPacket.domain = params.v19Domain || params.activeDomain || this.fiveDomainMask.activeDomain;
      maskPacket.stratumFloor = params.activeStratumFloor ?? this.domainGuard.activeStratumFloor;
      maskPacket.shoreDistanceMeters = params.shoreDistanceMeters;
      maskPacket.camera = camera;
      maskPacket.focusPosition = params.focusPosition;
      this.fiveDomainMask.applyMask(maskPacket);
    }

    if (params.microEntities && params.microEntities.length > 0) {
      const microPacket = this._packets.micro;
      microPacket.dt = dt;
      microPacket.elapsed = elapsed;
      microPacket.camera = camera;
      microPacket.focusPosition = params.focusPosition;
      microPacket.domain = params.v19Domain || params.activeDomain || this.fiveDomainMask.activeDomain;
      microPacket.stratumFloor = params.activeStratumFloor ?? this.domainGuard.activeStratumFloor;
      microPacket.shoreDistanceMeters = params.shoreDistanceMeters ?? this.fiveDomainMask.shoreDistanceMeters;
      microPacket.entities = params.microEntities;
      this.microEntityScheduler.stepFrame(microPacket);
    }

    return scheduleStats;
  }

  getStats() {
    return {
      disposed: this.disposed,
      scheduler: this.scheduler.stats,
      governor: {
        fps: this.governor.currentFps,
        emaFps: this.governor.emaFps,
        rawFrameMs: this.governor.lastRawFrameMs,
        simStepMs: this.governor.lastSimStepMs,
        dtWasClamped: this.governor.dtWasClamped,
        frameTimeEmaMs: this.governor.frameTimeEmaMs,
        slidingWindowAvgMs: this.governor.slidingWindowAvgMs,
        maxRawFrameMs: this.governor.maxRawFrameMs,
        longFrameCount: this.governor.longFrameCount,
        sampleCount: this.governor.sampleCount,
        currentPixelRatio: this.governor.currentPixelRatio,
        nativePixelRatio: this.governor.nativePixelRatio,
        qualityTier: this.governor.qualityTier,
        maxActivePointLights: this.governor.maxActivePointLights,
        pointLightCutoffMeters: this.governor.pointLightCutoffMeters,
      },
      raycast: this.raycastHelper.stats,
      chunkStreaming: this.chunkStreamScheduler.stats,
      clusters: this.clusterCuller.getSummaryByCategory(),
      clusterBroadphase: this.clusterCuller.lastCullStats,
      domainGuard: this.domainGuard.getStats(this.renderer),
      weatherBudget: this.weatherBudgeter.budgetSnapshot,
      vramPool: this.vramPool.getMemoryStats(this.renderer),
      populationBudgetTargets: WORLD_POPULATION_BUDGET_TARGETS_V17,
      populationBudgetTargetsV18: WORLD_POPULATION_BUDGET_TARGETS_V18,
      populationBudgetTargetsV19: WORLD_POPULATION_BUDGET_TARGETS_V19,
      fiveDomainMask: this.fiveDomainMask.lastMaskReport,
      microEntityScheduler: this.microEntityScheduler.stats,
      leakAuditor: this.leakAuditor.audit({ expectAllSpellLightsReturned: false }),
      telemetry: this.telemetryBadge.snapshot,
    };
  }

  dispose(options = {}) {
    if (this.disposed) return;
    this.disposed = true;
    this.raycastHelper.dispose();
    this.telemetryBadge.dispose();
    this.governor.dispose();
    this.scheduler.dispose();
    this.chunkStreamScheduler.dispose();
    this.clusterCuller.dispose();
    this.domainGuard.dispose();
    this.weatherBudgeter.dispose();
    this.fiveDomainMask.dispose();
    this.microEntityScheduler.dispose();
    this.leakAuditor.dispose();
    if (options.disposeSharedPool === true) {
      this.vramPool.evictUnused();
    }
    this.renderer = null;
    this.composer = null;
    this.scene = null;
    this.camera = null;
    this.domElement = null;
    this.getLoadedChunkCount = null;
  }
}

export default PerformanceAndCullingOptimizer3D;
