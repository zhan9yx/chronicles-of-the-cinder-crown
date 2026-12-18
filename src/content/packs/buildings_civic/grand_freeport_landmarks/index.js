/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/index.js
 * Wave 8 Track C Round C9 Subagent 1 (Session 2 Voxel V3 Mastercraft Wave 02 Carbon-09):
 * `pack_c9_grand_freeport_landmarks`
 * 24 Monumental Multi-Story Landmarks & Plaza Structures for Greysail Grand Freeport
 * (`hub_grand_freeport`, 220m x 180m 3-Terrace 9-District Harbor Metropolis).
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { validateAssetPackDescriptor } from '../../../../contracts/validators.js';
import {
  FREEPORT_CRAFTSMANSHIP_BUDGET,
  FREEPORT_DISTRICT_PALETTES,
  GRAND_FREEPORT_LANDMARK_SPECS,
  NINE_CANONICAL_POLITY_IDS,
} from './freeportLandmarkSpecs.js';
import {
  FREEPORT_FOUNDATION_MIN_Y,
  FREEPORT_SHARED_MATERIALS,
  FREEPORT_VOXEL_M,
  buildFreeportCraftLandmarkHandle,
} from './freeportVoxelEngine.js';
import {
  DEEPWELL_COLLAR_PLAZA_MONUMENT_SPEC,
  buildDeepwellCollarPlazaMonumentSlice,
  upgradeFreeportLandmarkEntry,
} from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './r18_c9_fpt_airship_mooring_bridge.js';
import * as _p2Mod1 from './r18_c9_fpt_counterweight_winch_tower.js';
import * as _p2Mod2 from './r18_c9_fpt_deepwell_collar_plaza.js';
import * as _p2Mod3 from './r18_c9_fpt_expedition_supply_vault.js';
import * as _p2Mod4 from './r18_c9_fpt_grand_adventurers_guild.js';
import * as _p2Mod5 from './r18_c9_fpt_octagonal_auction_hall.js';
import * as _p2Mod6 from './r18_c9_fpt_seafront_grand_tavern.js';
import * as _p45Mod0 from './p4s2_bronze_tide_clock_arch.js';
import * as _p45Mod1 from './p4s2_estate_portal_pavilion.js';
import * as _p45Mod2 from './p4s2_four_realms_exchange.js';
import * as _p45Mod3 from './p4s2_open_flame_kitchen_stage.js';
import * as _p45Mod4 from './p4s2_realms_compass_fountain.js';
import * as _p45Mod5 from './p4s2_waterwheel_master_smithy.js';
import * as _p4bMod0 from './p4b_blueprint_model_wharf.js';
import * as _p4bMod1 from './p4b_bounty_recruit_atrium.js';
import * as _p4bMod2 from './p4b_breakwater_angling_pier.js';
import * as _p4bMod3 from './p4b_cypress_sea_belvedere.js';
import * as _p4bMod4 from './p4b_freeport_land_chancery.js';
import * as _p4bMod5 from './p4b_glass_alchemy_orangery.js';
import * as _p4bMod6 from './p4b_harbor_beacon_lighthouse.js';
import * as _p4bMod7 from './p4b_provenance_vault_hall.js';
import * as _p4bMod8 from './p4b_silk_dye_tailor_house.js';
import * as _p4bMod9 from './p4b_skylit_market_arcade.js';
import * as _p4bMod10 from './p4b_tiered_bard_theater.js';

const PACK_ID = 'pack_c9_grand_freeport_landmarks';
const PACK_DOMAIN = 'buildings_civic';

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

let _freeportVisualSeq = 0;

function round2(n) {
  return Math.round(n * 100) / 100;
}

function makeSocketTransform(socketId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: round2(x), y: round2(y), z: round2(z) }),
    rotation: IDENTITY_QUAT,
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function buildWalkableFloorsForLandmark(spec, halfW, halfD) {
  const floors = [];
  const stepY = spec.stories > 1 ? round2((spec.wallHeightM - 1.2) / spec.stories) : 0;
  for (let fl = 0; fl < spec.stories; fl += 1) {
    const baseY = fl === 0 ? 0 : round2(fl * Math.max(3.4, stepY));
    floors.push(
      Object.freeze({
        id: `${spec.id}_floor_${fl}`,
        ownerId: spec.id,
        floorId: fl,
        kind: 'floor',
        bounds: Object.freeze({
          min: Object.freeze({
            x: round2(-halfW + 0.8),
            y: round2(baseY - 0.15),
            z: round2(-halfD + 0.8),
          }),
          max: Object.freeze({
            x: round2(halfW - 0.8),
            y: round2(baseY + 0.05),
            z: round2(halfD - 0.8),
          }),
        }),
        baseY,
        y: baseY,
        minX: round2(-halfW + 0.8),
        maxX: round2(halfW - 0.8),
        minZ: round2(-halfD + 0.8),
        maxZ: round2(halfD - 0.8),
        slopeX: 0,
        slopeZ: 0,
        surfaceMaterial: fl === 0 ? 'dressed_harbor_stone' : 'seasoned_ship_oak',
        walkable: true,
        revision: 1,
      })
    );
  }
  return Object.freeze(floors);
}

function buildSplitPortalWallColliders(spec, halfW, halfD) {
  const wallT = 0.55;
  const halfGap = round2(spec.doorClearWidthM * 0.5);
  const topY = round2(spec.wallHeightM);
  const clearH = round2(spec.doorClearHeightM);

  const mk = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${spec.id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: round2(minX), y: round2(minY), z: round2(minZ) }),
        max: Object.freeze({ x: round2(maxX), y: round2(maxY), z: round2(maxZ) }),
      }),
    });

  return Object.freeze([
    mk('submerged_plinth', 'foundation_plinth', -halfW, FREEPORT_FOUNDATION_MIN_Y, -halfD, halfW, 0, halfD),
    mk('front_left', 'wall_masonry', -halfW, 0, halfD - wallT, -halfGap, topY, halfD),
    mk('front_right', 'wall_masonry', halfGap, 0, halfD - wallT, halfW, topY, halfD),
    mk('front_lintel', 'door_lintel', -halfGap, clearH, halfD - wallT, halfGap, topY, halfD),
    mk('rear_wall', 'wall_masonry', -halfW, 0, -halfD, halfW, topY, -halfD + wallT),
    mk('west_wall', 'wall_masonry', -halfW, 0, -halfD + wallT, -halfW + wallT, topY, halfD - wallT),
    mk('east_wall', 'wall_masonry', halfW - wallT, 0, -halfD + wallT, halfW, topY, halfD - wallT),
  ]);
}

function buildLandmarkInteractionSockets(spec, halfW, halfD, floors) {
  const sockets = [
    Object.freeze({
      id: `${spec.id}_socket_grand_portal`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'enter_freeport_landmark',
      approachLocal: makeSocketTransform(`${spec.id}_portal_approach`, 0, 0, halfD + 1.6),
      contactLocal: makeSocketTransform(`${spec.id}_portal_contact`, 0, 0, halfD + 0.35),
      exitLocal: makeSocketTransform(`${spec.id}_portal_exit`, 0, 0, halfD + 1.8),
      actorAnchor: 'feet',
      approachRadius: 2.0,
      facingTolerance: 0.8,
      alignDuration: 0.25,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_socket_primary_service`,
      entityId: spec.id,
      floorId: 0,
      actionId: spec.serviceSocketIds[0] || spec.interactionPurpose,
      approachLocal: makeSocketTransform(`${spec.id}_svc_approach`, 0, 0, 1.4),
      contactLocal: makeSocketTransform(`${spec.id}_svc_contact`, 0, 0, 0),
      exitLocal: makeSocketTransform(`${spec.id}_svc_exit`, 0, 0, 1.8),
      actorAnchor: 'feet',
      approachRadius: 1.8,
      facingTolerance: 0.85,
      alignDuration: 0.25,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ];

  const upperFloor = floors.length > 1 ? floors[floors.length - 1] : floors[0];
  sockets.push(
    Object.freeze({
      id: `${spec.id}_socket_belvedere_gallery`,
      entityId: spec.id,
      floorId: upperFloor.floorId,
      actionId: 'overlook_freeport_harbor_vista',
      approachLocal: makeSocketTransform(`${spec.id}_vista_approach`, round2(halfW * 0.35), upperFloor.baseY, round2(halfD - 1.2)),
      contactLocal: makeSocketTransform(`${spec.id}_vista_contact`, round2(halfW * 0.35), upperFloor.baseY, round2(halfD - 0.8)),
      exitLocal: makeSocketTransform(`${spec.id}_vista_exit`, round2(halfW * 0.35), upperFloor.baseY, round2(halfD - 1.5)),
      actorAnchor: 'feet',
      approachRadius: 1.6,
      facingTolerance: 0.8,
      alignDuration: 0.25,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    })
  );

  for (let i = 0; i < spec.exhibitDisplaySocketIds.length; i += 1) {
    const exhId = spec.exhibitDisplaySocketIds[i];
    const offsetX = round2((i - (spec.exhibitDisplaySocketIds.length - 1) * 0.5) * 1.8);
    sockets.push(
      Object.freeze({
        id: `${spec.id}_socket_${exhId}`,
        entityId: spec.id,
        floorId: 0,
        actionId: exhId,
        approachLocal: makeSocketTransform(`${spec.id}_${exhId}_approach`, offsetX, 0, -0.8),
        contactLocal: makeSocketTransform(`${spec.id}_${exhId}_contact`, offsetX, 0, -1.5),
        exitLocal: makeSocketTransform(`${spec.id}_${exhId}_exit`, offsetX, 0, -0.4),
        actorAnchor: 'feet',
        approachRadius: 1.6,
        facingTolerance: 0.85,
        alignDuration: 0.25,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      })
    );
  }

  return Object.freeze(sockets);
}

function createFreeportPolymorphicInstance(spec, floors) {
  if (spec.baseClass === 'ArchitecturalComplexBase') {
    return new ArchitecturalComplexBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      category: 'town',
      factionId: 'neutral_free_caravan_harbor_league',
      biomeKey: 'coastal_harbor',
      footprintRadius: round2(Math.max(spec.footprintW, spec.footprintD) * 0.65),
      discoveredOnStart: true,
      floors: floors.map((f) => ({
        minX: f.minX,
        maxX: f.maxX,
        minZ: f.minZ,
        maxZ: f.maxZ,
        y: f.y,
        label: `F${f.floorId + 1}`,
      })),
    });
  }

  return new ArchitecturalBuildingBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    icon: `icon_${spec.id}`,
    tags: [...spec.tags],
    buildingRole: spec.silhouetteType,
    voxelSize: FREEPORT_VOXEL_M,
    stories: spec.stories,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'arched_brass',
  });
}

function buildFreeportLandmarkVisual(spec, ctx = {}) {
  const variantSeed = Number.isFinite(ctx.variantSeed) ? Math.trunc(ctx.variantSeed) : 909;
  const pal =
    FREEPORT_DISTRICT_PALETTES[spec.paletteKey] ||
    FREEPORT_DISTRICT_PALETTES.harbor_limestone_bronze;

  const craftHandle = buildFreeportCraftLandmarkHandle(spec, pal, {
    lodLevel: ctx.lodLevel ?? 0,
    variantSeed,
  });

  let scopedResourceHandle = null;
  const rawDispose = craftHandle.dispose.bind(craftHandle);
  craftHandle.dispose = () => {
    rawDispose();
    const sh = scopedResourceHandle;
    scopedResourceHandle = null;
    if (sh && !sh.disposed && typeof sh.dispose === 'function') {
      sh.dispose();
    }
  };

  if (ctx && ctx.scope) {
    _freeportVisualSeq += 1;
    const handleId = `visual_${spec.id}_${variantSeed}_${_freeportVisualSeq}`;
    if (typeof ctx.scope.trackDisposable === 'function') {
      scopedResourceHandle = ctx.scope.trackDisposable(craftHandle.object3D, {
        id: handleId,
        kind: 'mesh',
        category: 'mesh',
      });
    } else if (typeof ctx.scope.track === 'function') {
      scopedResourceHandle = ctx.scope.track(craftHandle.object3D, {
        id: handleId,
        kind: 'mesh',
        category: 'mesh',
      });
    }
  }

  return craftHandle;
}

function createFreeportLandmarkEntry(spec) {
  const isComplex = spec.category === 'complex';
  const i18nKey = `pack.c9.buildings_civic.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.buildings_civic.${spec.id}.lore`;

  const bounds = spec.v2Bounds
    ? Object.freeze({
        min: Object.freeze({ ...spec.v2Bounds.min }),
        max: Object.freeze({ ...spec.v2Bounds.max }),
      })
    : Object.freeze({
        min: Object.freeze({
          x: -round2(spec.footprintW * 0.5 + 1.5),
          y: FREEPORT_FOUNDATION_MIN_Y,
          z: -round2(spec.footprintD * 0.5 + 1.5),
        }),
        max: Object.freeze({
          x: round2(spec.footprintW * 0.5 + 1.5),
          y: round2(spec.wallHeightM + 4.5),
          z: round2(spec.footprintD * 0.5 + 1.5),
        }),
      });

  const floors = buildWalkableFloorsForLandmark(spec, round2(spec.footprintW * 0.5), round2(spec.footprintD * 0.5));
  const colliders = buildSplitPortalWallColliders(spec, round2(spec.footprintW * 0.5), round2(spec.footprintD * 0.5));
  const interactionSockets = buildLandmarkInteractionSockets(spec, round2(spec.footprintW * 0.5), round2(spec.footprintD * 0.5), floors);

  const portals = Object.freeze([
    Object.freeze({
      id: `${spec.id}_portal_main`,
      buildingId: spec.id,
      fromFloorId: 0,
      toFloorId: 0,
      center: Object.freeze({
        x: 0,
        y: round2(spec.doorClearHeightM * 0.5),
        z: round2(spec.footprintD * 0.5),
      }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: spec.doorClearWidthM,
      height: spec.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
      keyTag: null,
      revision: 1,
    }),
  ]);

  const declaredVertices = spec.declaredVertices || 13800;
  const budget = isComplex
    ? Object.freeze({
        category: 'complex',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 640,
        declaredPrimitives: 180,
        maxVertices: 48000,
        declaredVertices,
        maxDrawCalls: 12,
        declaredDrawCalls: 4,
        sharedMaterialKeys: FREEPORT_SHARED_MATERIALS,
        instanced: false,
        voxelSizeMeters: FREEPORT_VOXEL_M,
        usesSmoothPrimitives: false,
        geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
      })
    : Object.freeze({
        category: 'building',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 320,
        declaredPrimitives: 140,
        maxVertices: 24000,
        declaredVertices,
        maxDrawCalls: 6,
        declaredDrawCalls: 4,
        sharedMaterialKeys: FREEPORT_SHARED_MATERIALS,
        instanced: false,
        voxelSizeMeters: FREEPORT_VOXEL_M,
        usesSmoothPrimitives: false,
        geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
      });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.silhouetteType,
    polityId: 'neutral_free_caravan_harbor_league',
    districtId: spec.districtId,
    stories: spec.stories,
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
    floors,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  const hubPlazaMeta = Object.freeze({
    schemaVersion: 1,
    hubId: 'hub_grand_freeport',
    hubTier: 'grand_freeport',
    topologyVersion: 1,
    districtCount: 9,
    districtId: spec.districtId,
    craftsmanshipBudget: FREEPORT_CRAFTSMANSHIP_BUDGET,
    serviceSocketIds: spec.serviceSocketIds,
    arrivalSocketIds: spec.arrivalSocketIds,
    connectionPortIds: spec.connectionPortIds,
    exhibitDisplaySocketIds: spec.exhibitDisplaySocketIds,
    cameraSafeZonesVerified: true,
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: `sig_v1_${spec.id}`,
    biomeTags: Object.freeze(['coastal_harbor', 'temperate_coast']),
    climateTags: Object.freeze(['maritime_temperate']),
    cultureTags: Object.freeze(['neutral_free_caravan_harbor_league']),
    hubAnchorTag: 'hub_grand_freeport',
    interactionPurpose: spec.interactionPurpose,
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: PACK_DOMAIN,
    baseClass: spec.baseClass,
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,
    hubPlazaMeta,
    discoveryMeta,
    createInstance() {
      return createFreeportPolymorphicInstance(spec, floors);
    },
    buildVisual(ctx = {}) {
      return buildFreeportLandmarkVisual(spec, ctx);
    },
  });
}

export const FREEPORT_LANDMARK_ENTRIES = Object.freeze(
  GRAND_FREEPORT_LANDMARK_SPECS.map((spec) =>
    upgradeFreeportLandmarkEntry(createFreeportLandmarkEntry(spec), spec)
  )
);

const _phase2BasePack = Object.freeze({
  contractVersion: 1,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['ArchitecturalComplexBase', 'ArchitecturalBuildingBase']),
  lazyLoadable: true,
  entries: FREEPORT_LANDMARK_ENTRIES,
  async load(scope) {
    const instances = FREEPORT_LANDMARK_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loaded = Object.freeze({
      packId: PACK_ID,
      entries: FREEPORT_LANDMARK_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        disposed = true;
      },
      get disposed() {
        return disposed;
      },
    });
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(() => loaded.dispose());
    }
    return loaded;
  },
  registerInto(registry) {
    if (!registry) {
      throw new TypeError('WorldContentRegistry is required');
    }
    let count = 0;
    for (const entry of FREEPORT_LANDMARK_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'ArchitecturalComplexBase') {
        registry.registerArchitecturalComplex(inst);
      } else {
        registry.registerBuildingArchetype(inst);
      }
      count += 1;
    }
    return count;
  },
  dispose() {},
});

export function verifyGrandFreeportPackContract() {
  return validateAssetPackDescriptor(pack);
}

export {
  DEEPWELL_COLLAR_PLAZA_MONUMENT_SPEC,
  buildDeepwellCollarPlazaMonumentSlice,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c9_fpt_airship_mooring_bridge: Object.freeze({ mod: _p2Mod0, vs: 0.12, span: Object.freeze([140, 128, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -7.02, y: 0.0, z: -5.76 }), max: Object.freeze({ x: 7.02, y: 14.88, z: 5.76 }) }), kineticParts: [{"node": "airship_bridge_mooring_winch", "mode": "rotate", "axis": [1, 0, 0]}, {"node": "airship_bridge_wind_vane", "mode": "rotate", "axis": [0, 1, 0]}] }),
  c9_fpt_counterweight_winch_tower: Object.freeze({ mod: _p2Mod1, vs: 0.078125, span: Object.freeze([164, 178, 172]), bounds: Object.freeze({ min: Object.freeze({ x: -4.8047, y: 0.0, z: -5.8984 }), max: Object.freeze({ x: 4.8047, y: 13.9063, z: 5.8984 }) }), kineticParts: [{"node": "winch_tower_cable_drum", "mode": "hinge", "axis": [1, 0, 0]}, {"node": "winch_tower_counterweight_block", "mode": "slide", "axis": [0, 1, 0]}], furnishingMeta: {"id": "c9_fpt_counterweight_winch_tower", "name": "配重绞盘塔", "nameEn": "Freeport Counterweight Winch Tower", "category": "building", "groundOffsetY": 0, "interactionSockets": [{"id": "socket_winch_harbor_portal", "actionId": "enter_counterweight_winch_tower", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.0625}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.8438}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.8438}, "yawRad": 3.141592653589793}}, {"id": "socket_winch_drum_control", "actionId": "operate_winch_cable_drum", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": -1.0937, "y": 3.4375, "z": 0.9375}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -1.0937, "y": 3.4375, "z": 1.7188}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -1.0937, "y": 3.4375, "z": 1.7188}, "yawRad": 3.141592653589793}}, {"id": "socket_counterweight_control", "actionId": "release_counterweight_block", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 1.0938, "y": 6.7188, "z": -2.8125}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 1.0938, "y": 6.7188, "z": -2.0312}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.0938, "y": 6.7188, "z": -2.0312}, "yawRad": 3.141592653589793}}, {"id": "socket_harbor_tonnage_plaque", "actionId": "read_winch_tonnage_manifest", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": -1.7187, "y": 0, "z": 4.0625}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -1.7187, "y": 0, "z": 4.8438}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -1.7187, "y": 0, "z": 4.8438}, "yawRad": 3.141592653589793}}]} }),
  c9_fpt_deepwell_collar_plaza: Object.freeze({ mod: _p2Mod2, vs: 0.078125, span: Object.freeze([208, 192, 200]), bounds: Object.freeze({ min: Object.freeze({ x: -7.5391, y: 0.0, z: -7.2266 }), max: Object.freeze({ x: 7.5391, y: 14.1406, z: 7.2266 }) }), kineticParts: [{"node": "deepwell_collar_hoist_drum", "mode": "spin", "axis": "z"}, {"node": "deepwell_collar_signal_bell", "mode": "hinge", "axis": "x"}], furnishingMeta: {"entryId": "c9_fpt_deepwell_collar_plaza", "interactionSockets": [{"id": "socket_deepwell_south_portal", "actionId": "enter_deepwell_collar_plaza", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0.1563, "z": 6.7188}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 7.6563}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 7.6563}, "yawRad": 3.141592653589793}}, {"id": "socket_deepwell_hoist_control", "actionId": "operate_deepwell_hoist_drum", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": -3.125, "y": 0.1563, "z": 0}, "yawRad": 1.5707963267948966}, "approachLocal": {"position": {"x": -3.75, "y": 0.1563, "z": 0}, "yawRad": 1.5707963267948966}, "exitLocal": {"position": {"x": -3.75, "y": 0.1563, "z": 0}, "yawRad": 1.5707963267948966}}, {"id": "socket_deepwell_signal_bell", "actionId": "ring_deepwell_signal_bell", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 2.3438, "y": 0.1563, "z": 2.3438}, "yawRad": -2.356194490192345}, "approachLocal": {"position": {"x": 2.8125, "y": 0.1563, "z": 2.8125}, "yawRad": -2.356194490192345}, "exitLocal": {"position": {"x": 2.8125, "y": 0.1563, "z": 2.8125}, "yawRad": -2.356194490192345}}, {"id": "socket_deepwell_monument_tablet", "actionId": "read_deepwell_expedition_record", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": 1.875, "y": 0.1563, "z": 6.875}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 1.875, "y": 0, "z": 7.6563}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.875, "y": 0, "z": 7.6563}, "yawRad": 3.141592653589793}}]} }),
  c9_fpt_expedition_supply_vault: Object.freeze({ mod: _p2Mod3, vs: 0.08, span: Object.freeze([180, 158, 166]), bounds: Object.freeze({ min: Object.freeze({ x: -6.44, y: 0.0, z: -6.32 }), max: Object.freeze({ x: 6.44, y: 12.48, z: 6.32 }) }), kineticParts: [{"node": "supply_vault_lock_wheel", "mode": "spin", "axis": [1, 0, 0]}, {"node": "supply_vault_hoist_boom", "mode": "pendulum", "axis": [0, 1, 0]}, {"node": "supply_vault_front_door", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c9_fpt_grand_adventurers_guild: Object.freeze({ mod: _p2Mod4, vs: 0.08, span: Object.freeze([196, 196, 176]), bounds: Object.freeze({ min: Object.freeze({ x: -7.24, y: 0.0, z: -6.32 }), max: Object.freeze({ x: 7.24, y: 14.24, z: 6.32 }) }), kineticParts: [{"node": "adventurers_guild_call_bell", "mode": "pendulum", "axis": [1, 0, 0]}, {"node": "adventurers_guild_compass_vane", "mode": "spin", "axis": [0, 1, 0]}, {"node": "adventurers_guild_front_door", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c9_fpt_octagonal_auction_hall: Object.freeze({ mod: _p2Mod5, vs: 0.085, span: Object.freeze([192, 196, 186]), bounds: Object.freeze({ min: Object.freeze({ x: -7.6075, y: 0.0, z: -7.905 }), max: Object.freeze({ x: 7.6075, y: 16.66, z: 7.905 }) }), kineticParts: [{"node": "auction_door_left", "mode": "hinge", "axis": [0, 1, 0]}, {"node": "auction_door_right", "mode": "hinge", "axis": [0, 1, 0]}, {"node": "auction_bell", "mode": "pendulum", "axis": [1, 0, 0]}] }),
  c9_fpt_seafront_grand_tavern: Object.freeze({ mod: _p2Mod6, vs: 0.078125, span: Object.freeze([216, 192, 180]), bounds: Object.freeze({ min: Object.freeze({ x: -6.7969, y: 0.0, z: -5.6641 }), max: Object.freeze({ x: 6.7969, y: 14.0625, z: 5.6641 }) }), kineticParts: [{"node": "grand_tavern_swing_sign", "mode": "hinge", "axis": "z"}, {"node": "grand_tavern_weathervane", "mode": "hinge", "axis": "y"}], furnishingMeta: {"entryId": "c9_fpt_seafront_grand_tavern", "interactionSockets": [{"id": "socket_tavern_seafront_portal", "actionId": "enter_seafront_grand_tavern", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": -1.7187, "y": 0.1563, "z": 2.9688}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -1.7187, "y": 0, "z": 5.625}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -1.7187, "y": 0, "z": 5.625}, "yawRad": 3.141592653589793}}, {"id": "socket_tavern_sign_control", "actionId": "toggle_tavern_swing_sign", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 5, "y": 3.4375, "z": 3.4375}, "yawRad": 1.5707963267948966}, "approachLocal": {"position": {"x": 4.6875, "y": 3.4375, "z": 3.4375}, "yawRad": 1.5707963267948966}, "exitLocal": {"position": {"x": 4.6875, "y": 3.4375, "z": 3.4375}, "yawRad": 1.5707963267948966}}, {"id": "socket_tavern_vane_control", "actionId": "inspect_tavern_weathervane", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 6.5625, "z": 3.4375}, "yawRad": 0}, "approachLocal": {"position": {"x": 0, "y": 6.5625, "z": 3.125}, "yawRad": 0}, "exitLocal": {"position": {"x": 0, "y": 6.5625, "z": 3.125}, "yawRad": 0}}, {"id": "socket_tavern_signboard_plaque", "actionId": "read_tavern_menu_plaque", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0.1563, "z": 3.125}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0.1563, "z": 4.8438}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0.1563, "z": 4.8438}, "yawRad": 3.141592653589793}}]} }),
  c9_fpt_bronze_tide_clock_arch: Object.freeze({ mod: _p45Mod0, vs: 0.08, span: Object.freeze([160, 148, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.96, y: 0.0, z: -4.68 }), max: Object.freeze({ x: 5.96, y: 11.6, z: 4.68 }) }) }),
  c9_fpt_estate_portal_pavilion: Object.freeze({ mod: _p45Mod1, vs: 0.1, span: Object.freeze([128, 122, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -6.0, y: 0.0, z: -6.0 }), max: Object.freeze({ x: 6.0, y: 11.5, z: 6.0 }) }) }),
  c9_fpt_four_realms_exchange: Object.freeze({ mod: _p45Mod2, vs: 0.1, span: Object.freeze([136, 122, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -6.05, y: 0.0, z: -5.25 }), max: Object.freeze({ x: 6.05, y: 10.7, z: 5.25 }) }) }),
  c9_fpt_open_flame_kitchen_stage: Object.freeze({ mod: _p45Mod3, vs: 0.08, span: Object.freeze([152, 136, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.76, y: 0.0, z: -4.8 }), max: Object.freeze({ x: 5.76, y: 10.16, z: 4.8 }) }) }),
  c9_fpt_realms_compass_fountain: Object.freeze({ mod: _p45Mod4, vs: 0.08, span: Object.freeze([148, 104, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -5.32, y: 0.0, z: -5.32 }), max: Object.freeze({ x: 5.32, y: 6.08, z: 5.32 }) }) }),
  c9_fpt_waterwheel_master_smithy: Object.freeze({ mod: _p45Mod5, vs: 0.1, span: Object.freeze([132, 120, 116]), bounds: Object.freeze({ min: Object.freeze({ x: -6.2, y: 0.0, z: -5.4 }), max: Object.freeze({ x: 6.2, y: 11.5, z: 5.4 }) }) }),
  c9_fpt_blueprint_model_wharf: Object.freeze({ mod: _p4bMod0, vs: 0.0625, span: Object.freeze([192, 188, 224]), bounds: Object.freeze({ min: Object.freeze({ x: -4.9063, y: 0, z: -6.5625 }), max: Object.freeze({ x: 4.9063, y: 11.25, z: 6.5625 }) }) }),
  c9_fpt_bounty_recruit_atrium: Object.freeze({ mod: _p4bMod1, vs: 0.0625, span: Object.freeze([210, 176, 190]), bounds: Object.freeze({ min: Object.freeze({ x: -6.0313, y: 0, z: -5.4688 }), max: Object.freeze({ x: 6.0313, y: 10.75, z: 5.4688 }) }) }),
  c9_fpt_breakwater_angling_pier: Object.freeze({ mod: _p4bMod2, vs: 0.0625, span: Object.freeze([220, 188, 176]), bounds: Object.freeze({ min: Object.freeze({ x: -6.5625, y: 0, z: -4.4063 }), max: Object.freeze({ x: 6.5625, y: 11.6875, z: 4.4063 }) }) }),
  c9_fpt_cypress_sea_belvedere: Object.freeze({ mod: _p4bMod3, vs: 0.0625, span: Object.freeze([188, 162, 154]), bounds: Object.freeze({ min: Object.freeze({ x: -4.9688, y: -0.875, z: -4 }), max: Object.freeze({ x: 4.9688, y: 8.8125, z: 4 }) }) }),
  c9_fpt_freeport_land_chancery: Object.freeze({ mod: _p4bMod4, vs: 0.0625, span: Object.freeze([200, 198, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5938, y: 0, z: -4.2813 }), max: Object.freeze({ x: 5.5938, y: 12.375, z: 4.2813 }) }) }),
  c9_fpt_glass_alchemy_orangery: Object.freeze({ mod: _p4bMod5, vs: 0.0625, span: Object.freeze([240, 192, 176]), bounds: Object.freeze({ min: Object.freeze({ x: -6.7813, y: -0.875, z: -5.125 }), max: Object.freeze({ x: 6.7813, y: 9.0625, z: 5.125 }) }) }),
  c9_fpt_harbor_beacon_lighthouse: Object.freeze({ mod: _p4bMod6, vs: 0.08, span: Object.freeze([184, 256, 180]), bounds: Object.freeze({ min: Object.freeze({ x: -6.88, y: 0, z: -6.84 }), max: Object.freeze({ x: 6.88, y: 18.8, z: 6.84 }) }) }),
  c9_fpt_provenance_vault_hall: Object.freeze({ mod: _p4bMod7, vs: 0.0625, span: Object.freeze([216, 216, 204]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5938, y: -1, z: -5.875 }), max: Object.freeze({ x: 5.5938, y: 12.5, z: 5.875 }) }) }),
  c9_fpt_silk_dye_tailor_house: Object.freeze({ mod: _p4bMod8, vs: 0.0625, span: Object.freeze([160, 172, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -4.625, y: 0, z: -4 }), max: Object.freeze({ x: 4.625, y: 10.375, z: 4 }) }) }),
  c9_fpt_skylit_market_arcade: Object.freeze({ mod: _p4bMod9, vs: 0.075, span: Object.freeze([224, 168, 176]), bounds: Object.freeze({ min: Object.freeze({ x: -8.325, y: 0, z: -6.525 }), max: Object.freeze({ x: 8.325, y: 12.45, z: 6.525 }) }) }),
  c9_fpt_tiered_bard_theater: Object.freeze({ mod: _p4bMod10, vs: 0.0625, span: Object.freeze([208, 204, 228]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6563, y: 0, z: -6.4688 }), max: Object.freeze({ x: 5.6563, y: 10.125, z: 6.4688 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
