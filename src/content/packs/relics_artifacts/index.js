/**
 * @file src/content/packs/relics_artifacts/index.js
 * Track C C2-08 / C5-06 Asset Pack: pack_c2_relics_artifacts_curios
 * 21 Isekai relics, monster magic cores, dimensional satchels, cursed heirlooms,
 * guild investigation exhibits, and regional trade curios spanning all 9 Adventurer
 * Guild Plate Ranks (F~SSS) across all 9 canonical polities.
 */

import { upgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import { wheatScepter } from './wheatScepter.js';
import { upgradeRelicPart1Entry } from './mastercraftPart1.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  RELIC_ARTIFACT_SPECS,
  SHARED_RELIC_MATERIAL_KEYS,
} from './relicsArtifactsData.js';
import {
  RELIC_VOXEL_SIZE_METERS,
  buildRelicVisual,
  computeRelicSpatialEnvelope,
} from './relicsGreedyVoxelBuilder.js';

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(position.x * 10000) / 10000,
      y: Math.round(position.y * 10000) / 10000,
      z: Math.round(position.z * 10000) / 10000,
    }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({
            x: 0,
            y: Math.round(Math.sin(halfYaw) * 10000) / 10000,
            z: 0,
            w: Math.round(Math.cos(halfYaw) * 10000) / 10000,
          }),
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function buildRelicInteractionSockets(spec, bounds) {
  const frontZ = bounds.max.z;
  const centerY = Math.round(bounds.max.y * 0.5 * 10000) / 10000;

  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_sock_appraisal_pedestal`,
      socketRole: 'relic_appraisal_pedestal',
      entityId: spec.id,
      floorId: 0,
      actionId: 'appraise_relic_on_pedestal',
      approachLocal: makeSocketTransform(
        'relic_appraisal_pedestal_approach',
        { x: 0, y: 0, z: frontZ + 0.65 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'relic_appraisal_pedestal',
        { x: 0, y: centerY, z: frontZ + 0.05 },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        'relic_appraisal_pedestal_exit',
        { x: 0, y: 0, z: frontZ + 0.85 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 0.9,
      facingTolerance: 0.5,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),

    Object.freeze({
      id: `${spec.id}_sock_inspect_pickup`,
      socketRole: 'relic_inspect_or_equip',
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_or_equip_guild_relic',
      approachLocal: makeSocketTransform(
        'relic_inspect_pickup_approach',
        { x: 0, y: 0, z: frontZ + 0.55 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'relic_inspect_or_equip',
        { x: 0, y: centerY, z: 0 },
        0
      ),
      exitLocal: makeSocketTransform(
        'relic_inspect_pickup_exit',
        { x: 0.35, y: 0, z: frontZ + 0.65 },
        0
      ),
      actorAnchor: 'hand.R',
      approachRadius: 0.85,
      facingTolerance: 0.6,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function createRelicEntryDescriptor(spec) {
  const { bounds } = computeRelicSpatialEnvelope(spec);

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_pedestal_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'relic_display_volume',
      bounds,
    }),
  ]);

  const interactionSockets = buildRelicInteractionSockets(spec, bounds);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.82,
    safePaddingRatio: 0.1,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_RELIC_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_RELIC_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([SHARED_RELIC_MATERIAL_KEYS[0]]),
  });

  const budget = Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 72,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 3600,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([...SHARED_RELIC_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters: RELIC_VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'relic',
    domain: 'relics_artifacts',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,

    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        artifactCategory: spec.artifactCategory,
        requiredGuildPlateRank: spec.requiredGuildPlateRank,
        appraisalDifficultyDc: spec.appraisalDifficultyDc,
        requiresTrueSightEye: spec.requiresTrueSightEye,
        unidentifiedMask: spec.unidentifiedMask,
        revealedTrueState: spec.revealedTrueState,
      });
      inst.polityId = spec.polityId;
      return inst;
    },

    buildVisual(ctx = {}) {
      return buildRelicVisual(spec, ctx);
    },
  });
}

const RELIC_ENTRIES = Object.freeze(
  RELIC_ARTIFACT_SPECS.map((spec) => masterEntry(createRelicEntryDescriptor(spec)))
);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c2_relics_artifacts_curios',
  packVersion: '1.0.0',
  domain: 'relics_artifacts',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['IsekaiRelicAndGuildArtifactBase']),
  lazyLoadable: true,
  entries: RELIC_ENTRIES,

  async load(scope) {
    const instances = RELIC_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    return Object.freeze({
      packId: 'pack_c2_relics_artifacts_curios',
      entries: RELIC_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        if (disposed) return;
        disposed = true;
        if (scope && !scope.disposed && typeof scope.dispose === 'function') {
          scope.dispose();
        }
      },
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry.registerIsekaiRelicOrArtifact !== 'function') {
      throw new TypeError(
        '[pack_c2_relics_artifacts_curios] registerInto requires a WorldContentRegistry with registerIsekaiRelicOrArtifact()'
      );
    }
    let count = 0;
    for (const entry of RELIC_ENTRIES) {
      registry.registerIsekaiRelicOrArtifact(entry.createInstance());
      count += 1;
    }
    return count;
  },
});

export {
  NINE_CANONICAL_POLITY_IDS,
  RELIC_ARTIFACT_SPECS,
  SHARED_RELIC_MATERIAL_KEYS,
};

export default pack;

function masterEntry(entry) {
  if (entry.id === 'c2_relic_ss_golden_kingdom_sunken_scepter') return upgrade(entry, wheatScepter, 0.006, [48, 162, 42]);
  return upgradeRelicPart1Entry(entry);
}
