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
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p45Mod0 from './p5r_a_cursed_weeping_obsidian_mirror.js';
import * as _p45Mod1 from './p5r_a_otherworld_pocket_chronometer.js';
import * as _p45Mod2 from './p5r_b_copperanvil_slag_fire_heartstone.js';
import * as _p45Mod3 from './p5r_b_cursed_bloodthorn_chalice.js';
import * as _p45Mod4 from './p5r_b_otherworld_leather_rucksack.js';
import * as _p45Mod5 from './p5r_c_greyharbor_black_pearl_astrolabe.js';
import * as _p45Mod6 from './p5r_c_living_armor_colony_amber_core.js';
import * as _p45Mod7 from './p5r_d_golden_belfry_sundial_compass.js';
import * as _p45Mod8 from './p5r_e_wayfarer_canvas_fold_pouch.js';
import * as _p45Mod9 from './p5r_f_calcified_slime_magic_core.js';
import * as _p45Mod10 from './p5r_s_archmage_dimensional_trunk.js';
import * as _p45Mod11 from './p5r_s_starfall_mithril_orrery_cube.js';
import * as _p45Mod12 from './p5r_ss_crimson_chimera_dragoncrystal.js';
import * as _p45Mod13 from './p5r_ss_golden_kingdom_sunken_scepter.js';
import * as _p45Mod14 from './p5r_sss_cinder_crown_orichalcum_reliquary.js';
import * as _p45Mod15 from './p5r_ancient_survey_brass_plumb_reliquary.js';
import * as _p45Mod16 from './p5r_cracked_mithril_appraiser_loupe.js';
import * as _p45Mod17 from './p5r_petrified_heartwood_amber_core.js';
import * as _p45Mod18 from './p5r_royal_wax_cipher_scroll_case.js';
import * as _p45Mod19 from './p5r_smuggler_false_bottom_ledger_box.js';
import * as _w8aMod0 from './standalone/w8_atomic_c2_relic_a_emeraldbough_moonwell_dew_vial.js';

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

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c2_relic_a_cursed_weeping_obsidian_mirror: Object.freeze({ mod: _p45Mod0, vs: 0.01, span: Object.freeze([54, 66, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.235, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.235, y: 0.65, z: 0.105 }) }) }),
  c2_relic_a_otherworld_pocket_chronometer: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([54, 38, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.138, y: 0.0, z: -0.093 }), max: Object.freeze({ x: 0.138, y: 0.192, z: 0.093 }) }) }),
  c2_relic_b_copperanvil_slag_fire_heartstone: Object.freeze({ mod: _p45Mod2, vs: 0.015, span: Object.freeze([44, 44, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2475, y: 0.0, z: -0.2475 }), max: Object.freeze({ x: 0.2475, y: 0.6, z: 0.2475 }) }) }),
  c2_relic_b_cursed_bloodthorn_chalice: Object.freeze({ mod: _p45Mod3, vs: 0.005, span: Object.freeze([48, 74, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0875, y: 0.0, z: -0.0875 }), max: Object.freeze({ x: 0.0875, y: 0.345, z: 0.0875 }) }) }),
  c2_relic_b_otherworld_leather_rucksack: Object.freeze({ mod: _p45Mod4, vs: 0.01, span: Object.freeze([58, 60, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.255, y: 0.0, z: -0.155 }), max: Object.freeze({ x: 0.255, y: 0.5, z: 0.155 }) }) }),
  c2_relic_c_greyharbor_black_pearl_astrolabe: Object.freeze({ mod: _p45Mod5, vs: 0.008, span: Object.freeze([46, 52, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.14, y: 0.0, z: -0.068 }), max: Object.freeze({ x: 0.14, y: 0.408, z: 0.068 }) }) }),
  c2_relic_c_living_armor_colony_amber_core: Object.freeze({ mod: _p45Mod6, vs: 0.014, span: Object.freeze([42, 44, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.217, y: 0.0, z: -0.217 }), max: Object.freeze({ x: 0.217, y: 0.546, z: 0.217 }) }) }),
  c2_relic_d_golden_belfry_sundial_compass: Object.freeze({ mod: _p45Mod7, vs: 0.005, span: Object.freeze([54, 44, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.1125 }), max: Object.freeze({ x: 0.1125, y: 0.205, z: 0.1125 }) }) }),
  c2_relic_e_wayfarer_canvas_fold_pouch: Object.freeze({ mod: _p45Mod8, vs: 0.008, span: Object.freeze([56, 40, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.196, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.196, y: 0.24, z: 0.108 }) }) }),
  c2_relic_f_calcified_slime_magic_core: Object.freeze({ mod: _p45Mod9, vs: 0.008, span: Object.freeze([40, 44, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.116, y: 0.0, z: -0.116 }), max: Object.freeze({ x: 0.116, y: 0.312, z: 0.116 }) }) }),
  c2_relic_s_archmage_dimensional_trunk: Object.freeze({ mod: _p45Mod10, vs: 0.02, span: Object.freeze([48, 36, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.42, y: 0.0, z: -0.28 }), max: Object.freeze({ x: 0.42, y: 0.58, z: 0.28 }) }) }),
  c2_relic_s_starfall_mithril_orrery_cube: Object.freeze({ mod: _p45Mod11, vs: 0.005, span: Object.freeze([54, 58, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1075, y: 0.0, z: -0.1075 }), max: Object.freeze({ x: 0.1075, y: 0.27, z: 0.1075 }) }) }),
  c2_relic_ss_crimson_chimera_dragoncrystal: Object.freeze({ mod: _p45Mod12, vs: 0.01, span: Object.freeze([56, 66, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.235, y: 0.0, z: -0.195 }), max: Object.freeze({ x: 0.235, y: 0.62, z: 0.195 }) }) }),
  c2_relic_ss_golden_kingdom_sunken_scepter: Object.freeze({ mod: _p45Mod13, vs: 0.008, span: Object.freeze([66, 34, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.236, y: 0.0, z: -0.1 }), max: Object.freeze({ x: 0.236, y: 0.272, z: 0.1 }) }) }),
  c2_relic_sss_cinder_crown_orichalcum_reliquary: Object.freeze({ mod: _p45Mod14, vs: 0.015, span: Object.freeze([46, 44, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.285, y: 0.0, z: -0.24 }), max: Object.freeze({ x: 0.285, y: 0.615, z: 0.24 }) }) }),
  c5_rel_ancient_survey_brass_plumb_reliquary: Object.freeze({ mod: _p45Mod15, vs: 0.005, span: Object.freeze([54, 66, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.0625 }), max: Object.freeze({ x: 0.1125, y: 0.31, z: 0.0625 }) }) }),
  c5_rel_cracked_mithril_appraiser_loupe: Object.freeze({ mod: _p45Mod16, vs: 0.008, span: Object.freeze([58, 58, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2, y: 0.0, z: -0.092 }), max: Object.freeze({ x: 0.2, y: 0.416, z: 0.092 }) }) }),
  c5_rel_petrified_heartwood_amber_core: Object.freeze({ mod: _p45Mod17, vs: 0.008, span: Object.freeze([44, 50, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.124, y: 0.0, z: -0.132 }), max: Object.freeze({ x: 0.124, y: 0.376, z: 0.132 }) }) }),
  c5_rel_royal_wax_cipher_scroll_case: Object.freeze({ mod: _p45Mod18, vs: 0.012, span: Object.freeze([54, 28, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3, y: 0.0, z: -0.162 }), max: Object.freeze({ x: 0.3, y: 0.276, z: 0.162 }) }) }),
  c5_rel_smuggler_false_bottom_ledger_box: Object.freeze({ mod: _p45Mod19, vs: 0.005, span: Object.freeze([58, 38, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.11 }), max: Object.freeze({ x: 0.1125, y: 0.17, z: 0.11 }) }) }),
  c2_relic_a_emeraldbough_moonwell_dew_vial: Object.freeze({ mod: _w8aMod0, vs: 0.008, span: Object.freeze([31, 68, 31]), bounds: Object.freeze({ min: Object.freeze({ x: -0.124, y: 0, z: -0.124 }), max: Object.freeze({ x: 0.124, y: 0.544, z: 0.124 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

function masterEntry(entry) {
  if (entry.id === 'c2_relic_ss_golden_kingdom_sunken_scepter') return upgrade(entry, wheatScepter, 0.006, [48, 162, 42]);
  return upgradeRelicPart1Entry(entry);
}
