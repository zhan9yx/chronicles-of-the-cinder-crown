/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/index.js
 * Wave 8 Track C Round C10 Subagent 3/10 Asset Pack: `pack_c10_coastal_saltmarsh_and_reefs`
 * 32 micro-voxel coastal saltmarsh, saltpan village works (10), intertidal reef bay ecology (12),
 * and fishing harbor shoreworks & navigation aids (10) under domain `maritime`.
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  BiomeAndLandformBase,
  OffshoreIslandAndSeaEncounterBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  COASTAL_SALTMARSH_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_COASTAL_MATERIAL_KEYS,
} from './coastalSaltmarshSpecs.js';
import {
  buildCoastalClusterVisual,
  computeCoastalClusterLayout,
  inspectCoastalClusterMetrics,
} from './coastalSaltmarshVoxelBuilder.js';
import { upgradeCoastalPart1Entry } from './mastercraftPart1.js';
import { upgradeCoastalPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_wooden_saltrake_rack.js';
import * as _p3Mod0 from './p3a_brine_lift_windwheel.js';
import * as _p3Mod1 from './p3a_ironpan_salt_hearth.js';
import * as _p45Mod0 from './p5p_bamboo_crabpot_stack.js';
import * as _p45Mod1 from './p5p_burlap_salt_barrow.js';
import * as _p45Mod2 from './p5p_hawser_wrapped_piling.js';
import * as _p45Mod3 from './p5p_matted_white_saltmound.js';
import * as _p45Mod4 from './p5p_salinity_float_vat.js';
import * as _p45Mod5 from './p5p_sunfish_bamboo_trestle.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c10_cst_barnacle_shell_reef.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c10_cst_breakwater_wave_blocks.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c10_cst_chain_bell_channel_buoy.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c10_cst_cobblestone_sea_dike.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c10_cst_driftwood_plank_jetty.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c10_cst_fishing_net_dryrack.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c10_cst_kelp_laver_reefbed.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c10_cst_mangrove_stilted_grove.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c10_cst_pitch_hull_careen_cradle.js';
import * as _w7bS2Mod9 from './standalone/w7_wonder_c10_cst_reef_stone_beacon_post.js';
import * as _w7bS2Mod10 from './standalone/w7_wonder_c10_cst_saltworker_thatch_shade.js';
import * as _w7bS2Mod11 from './standalone/w7_wonder_c10_cst_shoal_coral_shingle.js';
import * as _w7bS2Mod12 from './standalone/w7_wonder_c10_cst_stepped_brine_saltpan.js';
import * as _w7bS2Mod13 from './standalone/w7_wonder_c10_cst_stranded_whalebone_dune.js';
import * as _w7bS2Mod14 from './standalone/w7_wonder_c10_cst_tidal_starfish_pool.js';
import * as _w7bS2Mod15 from './standalone/w7_wonder_c10_cst_wave_carved_seastack.js';
import * as _w7bS2Mod16 from './standalone/w7_wonder_c10_cst_whitesand_conch_bank.js';
import * as _w7bS2Mod17 from './standalone/w7_wonder_c10_cst_windbent_coastal_palm.js';
import * as _w8aMod0 from './standalone/w8_atomic_c10_cst_brine_timber_flume.js';
import * as _w8aMod1 from './standalone/w8_atomic_c10_cst_dune_marram_tuft.js';
import * as _w8aMod2 from './standalone/w8_atomic_c10_cst_saltbush_scrub_ledge.js';
import * as _w8aMod3 from './standalone/w8_atomic_c10_cst_swaying_seareed_clump.js';
const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  const sinHalf = round4(Math.sin(halfYaw));
  const cosHalf = round4(Math.cos(halfYaw));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(position.x);
  const py = round4(position.y);
  const pz = round4(position.z);

  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

function makeAabbCollider(id, ownerId, floorId, tag, minX, minY, minZ, maxX, maxY, maxZ) {
  return Object.freeze({
    id,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId,
    floorId,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({
        x: round4(minX),
        y: round4(minY),
        z: round4(minZ),
      }),
      max: Object.freeze({
        x: round4(maxX),
        y: round4(maxY),
        z: round4(maxZ),
      }),
    }),
  });
}

function createPolymorphicCoastalInstance(spec, layout) {
  if (spec.baseClass === 'OffshoreIslandAndSeaEncounterBase') {
    const spanRadius = Math.max(
      12,
      Math.ceil(Math.max(layout.bounds.max.x, layout.bounds.max.z) + 10)
    );
    return new OffshoreIslandAndSeaEncounterBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      siteKind: spec.siteKind || 'offshore_island',
      minOffshoreDistanceM: 90,
      anchorageDepthM: spec.anchorageDepthM ?? 1.8,
      islandFootprintRadiusM: spanRadius,
      salvageAndResourceIds: ['sea_salt_coarse', 'dried_kelp_bundle'],
      landingCoveLocalOffset: {
        x: 0,
        y: 0.25,
        z: round4(layout.bounds.max.z + 0.5),
      },
    });
  }

  return new BiomeAndLandformBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    icon: `icon_${spec.id}`,
    tags: [...spec.tags],
    biomeKey: 'coastal_saltmarsh',
    elevationRange: [-0.8, 4.5],
    moistureRange: [0.55, 0.95],
    temperatureRange: [0.45, 0.8],
    topTurfPalette: [spec.palette.sandDry, spec.palette.saltWhite, spec.palette.foliage],
    subSoilPalette: [spec.palette.sandWet, spec.palette.timberDark],
    cliffStrataPalette: [spec.palette.baseDark, spec.palette.stoneMain, spec.palette.saltCrust],
    weatherPreference: 'maritime_breezy',
    ambientMood: 'explore',
    floraTypes: ['seareed', 'mangrove', 'marram_grass', 'saltbush'],
  });
}

function createCoastalEntryDescriptor(spec) {
  const layout = computeCoastalClusterLayout(spec);
  const cap = ASSET_BUDGETS[spec.category];
  const i18nKey = `pack.c10.maritime.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.maritime.${spec.id}.lore`;
  const allowSubmergedBelowZero = spec.minVy < 0;

  const colliders = Object.freeze([
    makeAabbCollider(
      `col_${spec.id}_main`,
      spec.id,
      0,
      spec.clusterVariant,
      layout.bounds.min.x,
      Math.max(0, layout.bounds.min.y),
      layout.bounds.min.z,
      layout.bounds.max.x,
      layout.bounds.max.y,
      layout.bounds.max.z
    ),
  ]);

  const frontZ = round4(layout.bounds.max.z + 0.5);
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `sock_${spec.id}_inspect`,
      socketRole: 'coastal_feature_interact',
      entityId: spec.id,
      floorId: 0,
      actionId: `interact_${spec.clusterVariant}`,
      approachLocal: makeSocketTransform(
        `sock_${spec.id}_approach`,
        { x: 0, y: 0, z: round4(frontZ + 0.45) },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        `sock_${spec.id}_contact`,
        { x: 0, y: 0, z: frontZ },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        `sock_${spec.id}_exit`,
        { x: 0, y: 0, z: round4(frontZ + 0.6) },
        Math.PI
      ),
      actorAnchor: 'feet',
      approachRadius: 0.9,
      facingTolerance: 0.5,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 40,
    elevationDeg: 32,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_COASTAL_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_COASTAL_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([SHARED_COASTAL_MATERIAL_KEYS[1]]),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([...SHARED_COASTAL_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters: spec.voxelSizeM,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze(['coastal_saltmarsh', 'tidal_reef_bay']),
    climateTags: Object.freeze(['maritime_breezy']),
    cultureTags: Object.freeze([
      'neutral_free_caravan_harbor_league',
      'kingdom_greyharbor_south',
    ]),
    hubAnchorTag: 'hub_grand_freeport',
    interactionPurpose: spec.interactionPurpose,
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey,
    i18nLoreKey,
    category: spec.category,
    domain: 'maritime',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero,
    bounds: layout.bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    discoveryMeta,

    createInstance() {
      return createPolymorphicCoastalInstance(spec, layout);
    },

    buildVisual(ctx = {}) {
      return buildCoastalClusterVisual(spec, ctx);
    },
  });
}

export const COASTAL_SALTMARSH_AND_REEFS_ENTRIES = Object.freeze(
  COASTAL_SALTMARSH_SPECS.map((spec) =>
    upgradeCoastalPart2Entry(
      upgradeCoastalPart1Entry(createCoastalEntryDescriptor(spec), spec),
      spec
    )
  )
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c10_coastal_saltmarsh_and_reefs',
  packVersion: '1.0.0',
  domain: 'maritime',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'BiomeAndLandformBase',
    'OffshoreIslandAndSeaEncounterBase',
  ]),
  lazyLoadable: true,
  entries: COASTAL_SALTMARSH_AND_REEFS_ENTRIES,

  async load(scope) {
    const instances = COASTAL_SALTMARSH_AND_REEFS_ENTRIES.map((entry) =>
      entry.createInstance()
    );
    let disposed = false;
    return Object.freeze({
      packId: 'pack_c10_coastal_saltmarsh_and_reefs',
      entries: COASTAL_SALTMARSH_AND_REEFS_ENTRIES,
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
    if (!registry || typeof registry !== 'object') {
      throw new TypeError(
        '[pack_c10_coastal_saltmarsh_and_reefs] registerInto requires a WorldContentRegistry'
      );
    }
    let count = 0;
    for (const entry of COASTAL_SALTMARSH_AND_REEFS_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'OffshoreIslandAndSeaEncounterBase') {
        registry.registerOffshoreIslandOrSeaEncounter(inst);
      } else {
        registry.registerBiome(inst);
      }
      count += 1;
    }
    return count;
  },
});

export {
  COASTAL_SALTMARSH_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_COASTAL_MATERIAL_KEYS,
  inspectCoastalClusterMetrics,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c10_cst_wooden_saltrake_rack: Object.freeze({ mod: _p2Mod0, vs: 0.012, span: Object.freeze([92, 96, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.528, y: 0.0, z: -0.24 }), max: Object.freeze({ x: 0.528, y: 1.152, z: 0.24 }) }) }),
  c10_cst_brine_lift_windwheel: Object.freeze({ mod: _p3Mod0, vs: 0.04, span: Object.freeze([116, 128, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -2.16, y: 0.0, z: -1.68 }), max: Object.freeze({ x: 2.16, y: 4.88, z: 1.68 }) }), kineticParts: [], furnishingMeta: {"itemId": "c10_cst_brine_lift_windwheel", "category": "biome_wonder", "interactionSockets": [{"id": "catwalk_maintenance_stand", "role": "operate", "position": [-0.52, 1.84, 0.6], "facing": [0, 0, -1]}, {"id": "salt_harvest_tub_access", "role": "gather", "position": [0.92, 0.12, -1.12], "facing": [0, 0, 1]}]} }),
  c10_cst_ironpan_salt_hearth: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([148, 128, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -0.548, y: 0.0, z: -0.416 }), max: Object.freeze({ x: 0.548, y: 0.96, z: 0.416 }) }), kineticParts: [], furnishingMeta: {"interactionSockets": [{"id": "front_stoking_hearth", "actionId": "craft", "actorAnchor": "feet", "approachLocal": {"position": {"x": 0, "y": 0, "z": 0.92}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 0.62}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 0.98}, "yaw": 3.141592653589793}}]} }),
  c10_cst_bamboo_crabpot_stack: Object.freeze({ mod: _p45Mod0, vs: 0.02, span: Object.freeze([78, 82, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.64, y: 0.0, z: -0.42 }), max: Object.freeze({ x: 0.64, y: 1.52, z: 0.42 }) }) }),
  c10_cst_burlap_salt_barrow: Object.freeze({ mod: _p45Mod1, vs: 0.018, span: Object.freeze([68, 74, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -0.477, y: 0.0, z: -0.972 }), max: Object.freeze({ x: 0.477, y: 1.242, z: 0.972 }) }) }),
  c10_cst_hawser_wrapped_piling: Object.freeze({ mod: _p45Mod2, vs: 0.018, span: Object.freeze([81, 112, 77]), bounds: Object.freeze({ min: Object.freeze({ x: -0.657, y: 0.0, z: -0.621 }), max: Object.freeze({ x: 0.657, y: 1.944, z: 0.621 }) }) }),
  c10_cst_matted_white_saltmound: Object.freeze({ mod: _p45Mod3, vs: 0.025, span: Object.freeze([86, 74, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.925, y: 0.0, z: -0.9 }), max: Object.freeze({ x: 0.925, y: 1.6, z: 0.9 }) }) }),
  c10_cst_salinity_float_vat: Object.freeze({ mod: _p45Mod4, vs: 0.02, span: Object.freeze([76, 82, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.55, y: 0.0, z: -0.39 }), max: Object.freeze({ x: 0.55, y: 1.54, z: 0.39 }) }) }),
  c10_cst_sunfish_bamboo_trestle: Object.freeze({ mod: _p45Mod5, vs: 0.02, span: Object.freeze([92, 92, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.78, y: 0.0, z: -0.31 }), max: Object.freeze({ x: 0.78, y: 1.7, z: 0.31 }) }) }),
  c10_cst_barnacle_shell_reef: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([134, 47, 125]), bounds: Object.freeze({ min: Object.freeze({ x: -3.35, y: 0, z: -3.125 }), max: Object.freeze({ x: 3.35, y: 2.35, z: 3.125 }) }) }),
  c10_cst_breakwater_wave_blocks: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([148, 51, 125]), bounds: Object.freeze({ min: Object.freeze({ x: -3.7, y: 0, z: -3.125 }), max: Object.freeze({ x: 3.7, y: 2.55, z: 3.125 }) }) }),
  c10_cst_chain_bell_channel_buoy: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([65, 91, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -1.625, y: 0, z: -1.65 }), max: Object.freeze({ x: 1.625, y: 4.55, z: 1.65 }) }) }),
  c10_cst_cobblestone_sea_dike: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([136, 53, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -3.4, y: 0, z: -2.3 }), max: Object.freeze({ x: 3.4, y: 2.65, z: 2.3 }) }) }),
  c10_cst_driftwood_plank_jetty: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([136, 70, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -3.4, y: 0, z: -2.1 }), max: Object.freeze({ x: 3.4, y: 3.5, z: 2.1 }) }) }),
  c10_cst_fishing_net_dryrack: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([114, 77, 77]), bounds: Object.freeze({ min: Object.freeze({ x: -2.85, y: 0, z: -1.925 }), max: Object.freeze({ x: 2.85, y: 3.85, z: 1.925 }) }) }),
  c10_cst_kelp_laver_reefbed: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([128, 55, 116]), bounds: Object.freeze({ min: Object.freeze({ x: -3.2, y: 0, z: -2.9 }), max: Object.freeze({ x: 3.2, y: 2.75, z: 2.9 }) }) }),
  c10_cst_mangrove_stilted_grove: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([109, 85, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -2.725, y: 0, z: -2.725 }), max: Object.freeze({ x: 2.725, y: 4.25, z: 2.725 }) }) }),
  c10_cst_pitch_hull_careen_cradle: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([110, 40, 111]), bounds: Object.freeze({ min: Object.freeze({ x: -2.75, y: 0, z: -2.775 }), max: Object.freeze({ x: 2.75, y: 2, z: 2.775 }) }) }),
  c10_cst_reef_stone_beacon_post: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([104, 104, 103]), bounds: Object.freeze({ min: Object.freeze({ x: -2.6, y: 0, z: -2.575 }), max: Object.freeze({ x: 2.6, y: 5.2, z: 2.575 }) }) }),
  c10_cst_saltworker_thatch_shade: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([104, 70, 103]), bounds: Object.freeze({ min: Object.freeze({ x: -2.6, y: 0, z: -2.575 }), max: Object.freeze({ x: 2.6, y: 3.5, z: 2.575 }) }) }),
  c10_cst_shoal_coral_shingle: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([141, 24, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -3.525, y: 0, z: -3.1 }), max: Object.freeze({ x: 3.525, y: 1.2, z: 3.1 }) }) }),
  c10_cst_stepped_brine_saltpan: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([127, 31, 113]), bounds: Object.freeze({ min: Object.freeze({ x: -3.175, y: 0, z: -2.825 }), max: Object.freeze({ x: 3.175, y: 1.55, z: 2.825 }) }) }),
  c10_cst_stranded_whalebone_dune: Object.freeze({ mod: _w7bS2Mod13, vs: 0.05, span: Object.freeze([143, 89, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -3.575, y: 0, z: -2.7 }), max: Object.freeze({ x: 3.575, y: 4.45, z: 2.7 }) }) }),
  c10_cst_tidal_starfish_pool: Object.freeze({ mod: _w7bS2Mod14, vs: 0.05, span: Object.freeze([137, 22, 127]), bounds: Object.freeze({ min: Object.freeze({ x: -3.425, y: 0, z: -3.175 }), max: Object.freeze({ x: 3.425, y: 1.1, z: 3.175 }) }) }),
  c10_cst_wave_carved_seastack: Object.freeze({ mod: _w7bS2Mod15, vs: 0.05, span: Object.freeze([57, 90, 53]), bounds: Object.freeze({ min: Object.freeze({ x: -1.425, y: 0, z: -1.325 }), max: Object.freeze({ x: 1.425, y: 4.5, z: 1.325 }) }) }),
  c10_cst_whitesand_conch_bank: Object.freeze({ mod: _w7bS2Mod16, vs: 0.05, span: Object.freeze([62, 22, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -1.55, y: 0, z: -1.425 }), max: Object.freeze({ x: 1.55, y: 1.1, z: 1.425 }) }) }),
  c10_cst_windbent_coastal_palm: Object.freeze({ mod: _w7bS2Mod17, vs: 0.05, span: Object.freeze([73, 86, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -1.825, y: 0, z: -1.1 }), max: Object.freeze({ x: 1.825, y: 4.3, z: 1.1 }) }) }),
  c10_cst_brine_timber_flume: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([97, 58, 30]), bounds: Object.freeze({ min: Object.freeze({ x: -0.97, y: 0, z: -0.3 }), max: Object.freeze({ x: 0.97, y: 1.16, z: 0.3 }) }) }),
  c10_cst_dune_marram_tuft: Object.freeze({ mod: _w8aMod1, vs: 0.016, span: Object.freeze([53, 53, 51]), bounds: Object.freeze({ min: Object.freeze({ x: -0.424, y: 0, z: -0.408 }), max: Object.freeze({ x: 0.424, y: 0.848, z: 0.408 }) }) }),
  c10_cst_saltbush_scrub_ledge: Object.freeze({ mod: _w8aMod2, vs: 0.018, span: Object.freeze([60, 57, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.54, y: 0, z: -0.405 }), max: Object.freeze({ x: 0.54, y: 1.026, z: 0.405 }) }) }),
  c10_cst_swaying_seareed_clump: Object.freeze({ mod: _w8aMod3, vs: 0.024, span: Object.freeze([43, 78, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.516, y: 0, z: -0.444 }), max: Object.freeze({ x: 0.516, y: 1.872, z: 0.444 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
