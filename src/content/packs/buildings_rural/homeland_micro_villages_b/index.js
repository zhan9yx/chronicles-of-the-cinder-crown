/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/index.js
 * Wave 7 Round C7 Agent 5 / Wave R4 V2 Resculpted Asset Pack: `pack_c7_homeland_micro_villages_b`
 * 24 ten-layer four-sided MagicaVoxel homeland starter buildings spanning 8 peoples and
 * secret-realm enclaves (Drow, Duergar, Gnome, Halfling, Tiefling, Marsh Lizardfolk,
 * Catfolk, Ridgeborn & Woodland Giant) under domain `buildings_rural`.
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  LeasablePremisesArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  HOMELAND_VILLAGES_B_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_HOMELAND_B_MATERIAL_KEYS,
} from './homelandVillagesBSpecs.js';
import {
  VOXEL_SIZE_METERS,
  buildHomelandBuildingVisual,
  computeHomelandBuildingLayout,
  inspectHomelandMeshReliefMetrics,
  isCompactFishBucketHomeland,
} from './homelandVillagesBVoxelBuilder.js';
import { upgradeHomelandBEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './r18_c7_homeb_lizardfolk_smokefish_bamboo_hut.js';
import * as _p2Mod1 from './r18_c7_homeb_ridgeborn_boulder_windbreak_hall.js';
import * as _p3s2Mod0 from './p3b_c7_homeb_catfolk_canopy_walkway_house.js';
import * as _p3s2Mod1 from './p3b_c7_homeb_catfolk_treetop_lookout_lodge.js';
import * as _p3s2Mod2 from './p3b_c7_homeb_drow_fungal_stonehouse.js';
import * as _p3s2Mod3 from './p3b_c7_homeb_drow_silk_weaving_shed.js';
import * as _p3s2Mod4 from './p3b_c7_homeb_duergar_blackstone_kiln.js';
import * as _p3s2Mod5 from './p3b_c7_homeb_duergar_rail_ore_depot.js';
import * as _p3s2Mod6 from './p3b_c7_homeb_gnome_brass_pipe_organ_house.js';
import * as _p3s2Mod7 from './p3b_c7_homeb_gnome_cogwheel_horology.js';
import * as _p3s2Mod8 from './p3b_c7_homeb_halfling_creek_grist_cot.js';
import * as _p3s2Mod9 from './p3b_c7_homeb_lizardfolk_stilted_reed_lodge.js';
import * as _p3s2Mod10 from './p3b_c7_homeb_tiefling_crimson_elixir_lab.js';
import * as _p3s2Mod11 from './p3b_c7_homeb_tiefling_darkiron_spire_house.js';
import * as _p45Mod0 from './p4s2_catfolk_rattan_fish_terrace.js';
import * as _p45Mod1 from './p4s2_drow_glowcap_waypavilion.js';
import * as _p45Mod2 from './p4s2_duergar_quench_hammer_forge.js';
import * as _p45Mod3 from './p4s2_giantkin_cedar_longhall.js';
import * as _p45Mod4 from './p4s2_giantkin_mossstone_sheepfold.js';
import * as _p45Mod5 from './p4s2_gnome_clockdrive_test_shed.js';
import * as _p45Mod6 from './p4s2_halfling_thatch_jam_kitchen.js';
import * as _p45Mod7 from './p4s2_halfling_turf_archdoor_cot.js';
import * as _p45Mod8 from './p4s2_lizardfolk_fen_dugout_landing.js';
import * as _p45Mod9 from './p4s2_tiefling_cinder_spice_tavern.js';

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(position.x * 1000) / 1000,
      y: Math.round(position.y * 1000) / 1000,
      z: Math.round(position.z * 1000) / 1000,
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
        x: Math.round(minX * 1000) / 1000,
        y: Math.round(minY * 1000) / 1000,
        z: Math.round(minZ * 1000) / 1000,
      }),
      max: Object.freeze({
        x: Math.round(maxX * 1000) / 1000,
        y: Math.round(maxY * 1000) / 1000,
        z: Math.round(maxZ * 1000) / 1000,
      }),
    }),
  });
}

function buildHomelandColliders(spec, layout) {
  const { halfW, halfD, doorHalfVox, storyVox, partitionIz } = layout;
  const wallT = layout.wallThicknessM ?? VOXEL_SIZE_METERS * 3;
  const wallTopY = Math.round(spec.stories * storyVox * VOXEL_SIZE_METERS * 1000) / 1000;
  const doorHalfM = Math.round(doorHalfVox * VOXEL_SIZE_METERS * 1000) / 1000;
  const partZ = Math.round(partitionIz * VOXEL_SIZE_METERS * 1000) / 1000;
  const storyHeightM = Math.round(storyVox * VOXEL_SIZE_METERS * 1000) / 1000;

  return Object.freeze([
    makeAabbCollider(
      `${spec.id}_col_back`,
      spec.id,
      0,
      'exterior_wall_back',
      -halfW,
      0,
      -halfD,
      halfW,
      wallTopY,
      -halfD + wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_left`,
      spec.id,
      0,
      'exterior_wall_left',
      -halfW,
      0,
      -halfD + wallT,
      -halfW + wallT,
      wallTopY,
      halfD - wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_right`,
      spec.id,
      0,
      'exterior_wall_right',
      halfW - wallT,
      0,
      -halfD + wallT,
      halfW,
      wallTopY,
      halfD - wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_front_left`,
      spec.id,
      0,
      'exterior_wall_front_left',
      -halfW,
      0,
      halfD - wallT,
      -doorHalfM,
      wallTopY,
      halfD
    ),
    makeAabbCollider(
      `${spec.id}_col_front_right`,
      spec.id,
      0,
      'exterior_wall_front_right',
      doorHalfM,
      0,
      halfD - wallT,
      halfW,
      wallTopY,
      halfD
    ),
    makeAabbCollider(
      `${spec.id}_col_front_lintel`,
      spec.id,
      0,
      'exterior_door_lintel',
      -doorHalfM,
      layout.doorClearHeightM,
      halfD - wallT,
      doorHalfM,
      wallTopY,
      halfD
    ),
    makeAabbCollider(
      `${spec.id}_col_partition_left`,
      spec.id,
      0,
      'interior_partition_left',
      -halfW + wallT,
      0,
      partZ,
      -0.75,
      storyHeightM,
      partZ + VOXEL_SIZE_METERS * 2
    ),
    makeAabbCollider(
      `${spec.id}_col_partition_right`,
      spec.id,
      0,
      'interior_partition_right',
      0.75,
      0,
      partZ,
      halfW - wallT,
      storyHeightM,
      partZ + VOXEL_SIZE_METERS * 2
    ),
  ]);
}

function buildHomelandFloors(spec, layout, indexSeed) {
  const ownerNum = 9750 + indexSeed;
  const storyHeightM = layout.storyVox * VOXEL_SIZE_METERS;
  const groundBottomY = layout.gameplayMinY ?? layout.bounds.min.y;
  const spans = [];

  for (let f = 0; f < spec.stories; f += 1) {
    const topY = Math.round(f * storyHeightM * 1000) / 1000;
    const bottomY = f === 0 ? groundBottomY : Math.round((topY - 0.22) * 1000) / 1000;
    spans.push(
      Object.freeze({
        id: ownerNum * 10 + f + 1,
        domainId: 0,
        floorId: f,
        ownerId: ownerNum,
        bottomY,
        topY,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17,
        revision: 1,
      })
    );
  }
  return Object.freeze(spans);
}

function buildHomelandPortalsAndRooms(spec, layout) {
  const { halfW, halfD, doorClearWidthM, doorClearHeightM, storyVox, partitionIz } = layout;
  const storyHeightM = storyVox * VOXEL_SIZE_METERS;
  const partZ = Math.round(partitionIz * VOXEL_SIZE_METERS * 1000) / 1000;
  const mainPortalId = `${spec.id}_portal_main_entrance`;
  const innerPortalId = `${spec.id}_portal_partition`;

  const portals = [
    Object.freeze({
      id: mainPortalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorClearHeightM * 0.5 * 1000) / 1000, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
    Object.freeze({
      id: innerPortalId,
      fromRoom: 1,
      toRoom: 2,
      center: Object.freeze({ x: 0, y: 1.05, z: Math.round((partZ + VOXEL_SIZE_METERS) * 1000) / 1000 }),
      normal: Object.freeze({ x: 0, y: 0, z: -1 }),
      width: 1.54,
      height: 2.09,
      thresholdY: 0,
      doorState: 'open',
    }),
  ];

  const rooms = [
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({
          x: 0,
          y: Math.round(storyHeightM * 0.5 * 1000) / 1000,
          z: Math.round(((halfD + partZ) * 0.5) * 1000) / 1000,
        }),
        halfExtents: Object.freeze({
          x: Math.round((halfW - 0.5) * 1000) / 1000,
          y: Math.round((storyHeightM * 0.5) * 1000) / 1000,
          z: Math.max(0.75, Math.round(((halfD - partZ) * 0.5 - 0.25) * 1000) / 1000),
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([2, 3, 4, 5]),
      adjacentPortals: Object.freeze([mainPortalId, innerPortalId]),
    }),
    Object.freeze({
      roomId: 2,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({
          x: 0,
          y: Math.round(storyHeightM * 0.5 * 1000) / 1000,
          z: Math.round(((-halfD + partZ) * 0.5) * 1000) / 1000,
        }),
        halfExtents: Object.freeze({
          x: Math.round((halfW - 0.5) * 1000) / 1000,
          y: Math.round((storyHeightM * 0.5) * 1000) / 1000,
          z: Math.max(0.75, Math.round(((partZ + halfD) * 0.5 - 0.25) * 1000) / 1000),
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3]),
      adjacentPortals: Object.freeze([innerPortalId]),
    }),
  ];

  return {
    portals: Object.freeze(portals),
    rooms: Object.freeze(rooms),
  };
}

function buildHomelandSockets(spec, layout) {
  const sb = layout.signboardLocalOffset;
  const { halfD } = layout;

  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_homeland_doorway`,
      socketRole: 'homeland_doorway',
      entityId: spec.id,
      floorId: 0,
      actionId: 'cross_homeland_doorway',
      approachLocal: makeSocketTransform('door_approach', { x: 0, y: 0, z: halfD + 1.1 }, Math.PI),
      contactLocal: makeSocketTransform('door_contact', { x: 0, y: 0, z: halfD }, Math.PI),
      exitLocal: makeSocketTransform('door_exit', { x: 0, y: 0, z: halfD - 0.9 }, Math.PI),
      actorAnchor: 'root',
      approachRadius: 1.25,
      facingTolerance: 0.75,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_homeland_hearth_bench`,
      socketRole: 'homeland_hearth_bench',
      entityId: spec.id,
      floorId: 0,
      actionId: 'use_homeland_craft_station',
      approachLocal: makeSocketTransform('bench_approach', { x: -1.25, y: 0, z: 0.75 }, Math.PI),
      contactLocal: makeSocketTransform('bench_contact', { x: -1.25, y: 0.25, z: 0 }, 0),
      exitLocal: makeSocketTransform('bench_exit', { x: -0.5, y: 0, z: 0.75 }, 0),
      actorAnchor: 'root',
      approachRadius: 1.0,
      facingTolerance: 0.5,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_homeland_plaque_post`,
      socketRole: 'homeland_plaque_post',
      entityId: spec.id,
      floorId: 0,
      actionId: 'read_homeland_house_plaque',
      approachLocal: makeSocketTransform('plaque_approach', { x: sb.x, y: 0, z: sb.z + 0.8 }, Math.PI),
      contactLocal: makeSocketTransform('plaque_contact', { x: sb.x, y: sb.y, z: sb.z }, 0),
      exitLocal: makeSocketTransform('plaque_exit', { x: sb.x, y: 0, z: sb.z + 1.0 }, 0),
      actorAnchor: 'root',
      approachRadius: 1.1,
      facingTolerance: 0.55,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function createPolymorphicHomelandInstance(spec, layout) {
  const storyHeightM = Math.round(layout.storyVox * VOXEL_SIZE_METERS * 1000) / 1000;

  if (spec.baseClass === 'LeasablePremisesArchetypeBase') {
    const isCommercial = spec.premisesCategory !== 'courtyard_cottage';
    const gridW = Math.max(8, Math.round(layout.widthM / 0.75));
    const gridD = Math.max(8, Math.round(layout.depthM / 0.75));
    return new LeasablePremisesArchetypeBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      premisesCategory: spec.premisesCategory,
      isCommercialAllowed: isCommercial,
      isResidentialAllowed: true,
      weeklyRentGp: spec.weeklyRentGp,
      securityDepositGp: spec.weeklyRentGp * 2,
      minLeaseWeeks: 1,
      weeklyUpkeepGp: Math.max(3, Math.round(spec.weeklyRentGp * 0.12)),
      landlordNpcId: spec.landlordNpcId,
      strictRentBounds: true,
      interiorGridSpec: {
        gridW,
        gridD,
        ceilingH: storyHeightM,
        cellSizeM: 0.75,
        entranceCell: { x: Math.floor(gridW * 0.5), z: gridD - 1 },
      },
      signboardAnchorSpec: {
        localOffset: layout.signboardLocalOffset,
        yawRad: 0,
        vacantPlaqueTextZh: `${spec.name}招租—周租${spec.weeklyRentGp}金`,
        defaultShopPlaqueZh: `${spec.name}门牌`,
      },
      workstationAndTrafficSpec: {
        maxWorkstationSlots: isCommercial ? 5 : 1,
        maxStaffHeadcount: isCommercial ? 4 : 1,
        baseDailyCustomerFootfall: isCommercial ? 16 : 0,
        maxConcurrentPatrons: isCommercial ? 10 : 4,
        avgSpendPerCustomerGp: isCommercial ? 2.4 : 0.4,
      },
    });
  }

  return new ArchitecturalBuildingBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    icon: `icon_${spec.id}`,
    tags: [...spec.tags],
    buildingRole: spec.buildingRole || 'homeland_dwelling',
    voxelSize: layout.visualVoxelSizeMeters,
    stories: spec.stories,
    hasDormers: true,
    hasChimney: true,
    windowStyle: spec.windowStyle || 'mullioned',
  });
}

function createHomelandEntryDescriptor(spec, indexSeed) {
  const layout = computeHomelandBuildingLayout(spec);
  const colliders = buildHomelandColliders(spec, layout);
  const floors = buildHomelandFloors(spec, layout, indexSeed);
  const { portals, rooms } = buildHomelandPortalsAndRooms(spec, layout);
  const interactionSockets = buildHomelandSockets(spec, layout);
  const cap = ASSET_BUDGETS.building;
  const isCompactDiorama = isCompactFishBucketHomeland(spec);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 32,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_HOMELAND_B_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_HOMELAND_B_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([
      SHARED_HOMELAND_B_MATERIAL_KEYS[2],
      SHARED_HOMELAND_B_MATERIAL_KEYS[3],
      SHARED_HOMELAND_B_MATERIAL_KEYS[4],
    ]),
  });

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: isCompactDiorama ? 4500 : spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...SHARED_HOMELAND_B_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters: layout.visualVoxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole || spec.premisesCategory || 'homeland_dwelling',
    homelandGroup: spec.homelandGroup,
    polityId: spec.polityId,
    stories: spec.stories,
    roofStyle: spec.roofStyle,
    signatureMotif: spec.signatureMotif,
    prosperityStatesSupported: Object.freeze([
      'ruined',
      'weathered',
      'flourishing',
      'prosperous',
    ]),
    doorClearWidthM: layout.doorClearWidthM,
    doorClearHeightM: layout.doorClearHeightM,
    foundationSkirtMinY: layout.gameplayMinY,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey: `pack.c7.buildings_rural.${spec.id}.name`,
    i18nLoreKey: `pack.c7.buildings_rural.${spec.id}.lore`,
    category: 'building',
    domain: 'buildings_rural',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: layout.bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,

    createInstance() {
      return createPolymorphicHomelandInstance(spec, layout);
    },

    buildVisual(ctx = {}) {
      return buildHomelandBuildingVisual(spec, ctx);
    },
  });
}

export const HOMELAND_VILLAGES_B_ENTRIES = Object.freeze(
  HOMELAND_VILLAGES_B_SPECS.map((spec, idx) =>
    upgradeHomelandBEntry(createHomelandEntryDescriptor(spec, idx + 1))
  )
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c7_homeland_micro_villages_b',
  packVersion: '1.0.0',
  domain: 'buildings_rural',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'ArchitecturalBuildingBase',
    'LeasablePremisesArchetypeBase',
  ]),
  lazyLoadable: true,
  entries: HOMELAND_VILLAGES_B_ENTRIES,

  async load(scope) {
    const instances = HOMELAND_VILLAGES_B_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    return Object.freeze({
      packId: 'pack_c7_homeland_micro_villages_b',
      entries: HOMELAND_VILLAGES_B_ENTRIES,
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
        '[pack_c7_homeland_micro_villages_b] registerInto requires a WorldContentRegistry'
      );
    }
    let count = 0;
    for (const entry of HOMELAND_VILLAGES_B_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'LeasablePremisesArchetypeBase') {
        registry.registerLeasablePremisesArchetype(inst);
      } else {
        registry.registerBuildingArchetype(inst);
      }
      count += 1;
    }
    return count;
  },
});

export {
  HOMELAND_VILLAGES_B_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_HOMELAND_B_MATERIAL_KEYS,
  inspectHomelandMeshReliefMetrics,
  isCompactFishBucketHomeland,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c7_homeb_lizardfolk_smokefish_bamboo_hut: Object.freeze({ mod: _p2Mod0, vs: 0.08, span: Object.freeze([148, 104, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2, y: 0.0, z: -4.48 }), max: Object.freeze({ x: 5.2, y: 8.08, z: 4.48 }) }), kineticParts: [{"node": "bamboo_hut_smoke_vent", "mode": "rotate", "axis": [1, 0, 0]}, {"node": "bamboo_hut_drying_arm", "mode": "rotate", "axis": [0, 1, 0]}] }),
  c7_homeb_ridgeborn_boulder_windbreak_hall: Object.freeze({ mod: _p2Mod1, vs: 0.0625, span: Object.freeze([188, 128, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0938, y: 0.0, z: -3.5625 }), max: Object.freeze({ x: 5.0938, y: 7.625, z: 3.5625 }) }), kineticParts: [{"node": "windbreak_hall_smoke_damper", "mode": "hinge", "axis": [1, 0, 0]}, {"node": "windbreak_hall_wind_vane", "mode": "hinge", "axis": [0, 1, 0]}], furnishingMeta: {"id": "c7_homeb_ridgeborn_boulder_windbreak_hall", "name": "岭裔巨石挡风长厅", "nameEn": "Ridgeborn Boulder Windbreak Hall", "category": "building", "groundOffsetY": 0, "interactionSockets": [{"id": "socket_windbreak_main_portal", "actionId": "enter_ridgeborn_windbreak_hall", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}}, {"id": "socket_smoke_damper_chain", "actionId": "adjust_hearth_smoke_damper", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0.125, "z": 0.75}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0.125, "z": 1.375}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0.125, "z": 1.375}, "yawRad": 3.141592653589793}}, {"id": "socket_wind_vane_inspect", "actionId": "check_alpine_wind_vane", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 1.25, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 1.25, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.25, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}}, {"id": "socket_ridgeborn_clan_plaque", "actionId": "read_ridgeborn_clan_plaque", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": -1.375, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -1.375, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -1.375, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}}]} }),
  c7_homeb_catfolk_canopy_walkway_house: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([128, 126, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -4.52, y: 0.0, z: -3.84 }), max: Object.freeze({ x: 4.52, y: 9.76, z: 3.84 }) }), kineticParts: [{"id": "catfolk_entry_door_leaf", "node": "catfolk_entry_door_leaf", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.8, 0.16, 2.08], "minAngleRad": 0, "maxAngleRad": 1.45, "speedRadPerSec": 1.6}, {"id": "catfolk_windchime_frame", "node": "catfolk_windchime_frame", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [0, 5.92, 3.2], "amplitudeRad": 0.14, "speedRadPerSec": 1.4}, {"id": "catfolk_loft_hammock", "node": "catfolk_loft_hammock", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [-2.24, 4, -1.68], "amplitudeRad": 0.11, "speedRadPerSec": 1.1}, {"id": "catfolk_rattan_chest", "node": "catfolk_rattan_chest", "kind": "hinged_lid", "axis": [1, 0, 0], "pivot": [-2.72, 0.88, -2.56], "minAngleRad": 0, "maxAngleRad": 1.25, "speedRadPerSec": 1.5}], furnishingMeta: {"category": "catfolk_canopy_walkway_house", "stories": 2, "floors": 2, "storageProfile": {"kind": "rattan_basket_chest", "slots": 12}, "interactionSockets": [{"id": "entry_front", "kind": "portal", "position": {"x": 0, "y": 0.16, "z": 2.4}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 3.2}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 2.4}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 1.76}}, "facingDeg": 180}, {"id": "reception_counter", "kind": "counter", "position": {"x": -2.16, "y": 0.16, "z": 0.72}, "approachLocal": {"position": {"x": -2.16, "y": 0.16, "z": 1.44}}, "contactLocal": {"position": {"x": -2.16, "y": 0.16, "z": 0.96}}, "exitLocal": {"position": {"x": -2.16, "y": 0.16, "z": 1.6}}, "facingDeg": 180}, {"id": "tea_hearth", "kind": "station", "position": {"x": -2.16, "y": 0.16, "z": -0.16}, "approachLocal": {"position": {"x": -1.44, "y": 0.16, "z": -0.16}}, "contactLocal": {"position": {"x": -1.84, "y": 0.16, "z": -0.16}}, "exitLocal": {"position": {"x": -1.28, "y": 0.16, "z": -0.16}}, "facingDeg": 270}, {"id": "rattan_storage", "kind": "storage", "position": {"x": -2.72, "y": 0.16, "z": -2.16}, "approachLocal": {"position": {"x": -2.72, "y": 0.16, "z": -1.44}}, "contactLocal": {"position": {"x": -2.72, "y": 0.16, "z": -1.76}}, "exitLocal": {"position": {"x": -2.72, "y": 0.16, "z": -1.28}}, "facingDeg": 180}, {"id": "hammock_loft", "kind": "rest", "position": {"x": -2.24, "y": 3.28, "z": -1.68}, "approachLocal": {"position": {"x": -2.24, "y": 3.28, "z": -0.96}}, "contactLocal": {"position": {"x": -2.24, "y": 3.28, "z": -1.44}}, "exitLocal": {"position": {"x": -2.24, "y": 3.28, "z": -0.8}}, "facingDeg": 180}]} }),
  c7_homeb_catfolk_treetop_lookout_lodge: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([140, 152, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -4.52, y: 0.0, z: -4.64 }), max: Object.freeze({ x: 4.52, y: 11.92, z: 4.64 }) }), kineticParts: [{"node": "catfolk_zipline_pulley", "mode": "spin", "axis": [1, 0, 0], "pivot": [0, 5.12, 4.48], "speed": 1.15}], furnishingMeta: {"interactionSockets": [{"id": "lodge_south_arch_door_socket", "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 4.16}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 3.36}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 2.4}}}, {"id": "scout_zipline_pulley_control_socket", "part": "catfolk_zipline_pulley", "approachLocal": {"position": {"x": 0, "y": 3.2, "z": 4}}, "contactLocal": {"position": {"x": 0, "y": 5.12, "z": 4.48}}, "exitLocal": {"position": {"x": 0, "y": 3.2, "z": 3.84}}}, {"id": "ranger_archery_workbench_socket", "approachLocal": {"position": {"x": 1.6, "y": 0.16, "z": 0.64}}, "contactLocal": {"position": {"x": 1.6, "y": 0.16, "z": 0}}, "exitLocal": {"position": {"x": 1.6, "y": 0.16, "z": 0.8}}}, {"id": "lookout_patrol_map_table_socket", "approachLocal": {"position": {"x": 0.96, "y": 3.2, "z": 0.48}}, "contactLocal": {"position": {"x": 0.96, "y": 4, "z": -0.32}}, "exitLocal": {"position": {"x": 0.96, "y": 3.2, "z": 0.64}}}, {"id": "treetop_guiding_beacon_socket", "approachLocal": {"position": {"x": 0, "y": 3.2, "z": 3.68}}, "contactLocal": {"position": {"x": 0, "y": 4.48, "z": 4.16}}, "exitLocal": {"position": {"x": 0, "y": 3.2, "z": 3.52}}}]} }),
  c7_homeb_drow_fungal_stonehouse: Object.freeze({ mod: _p3s2Mod2, vs: 0.1, span: Object.freeze([126, 108, 114]), bounds: Object.freeze({ min: Object.freeze({ x: -4.75, y: 0.0, z: -4.25 }), max: Object.freeze({ x: 4.75, y: 10.0, z: 4.25 }) }), kineticParts: [], furnishingMeta: {"style": "subterranean_obsidian_fungal_stonehouse", "interactionSockets": [{"id": "door_south_obsidian_arch", "kind": "door", "label": "黑曜石尖拱正门", "approachLocal": {"position": {"x": -0.4, "y": 0.2, "z": 3.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -0.4, "y": 0.2, "z": 2.7}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -0.4, "y": 0.2, "z": 2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "station_spore_alchemy", "kind": "station", "label": "一层荧光孢子炼制案台", "approachLocal": {"position": {"x": -0.3, "y": 0.2, "z": 0.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -0.3, "y": 0.9, "z": -0.5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -0.3, "y": 0.2, "z": 0.5}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "light_incense_hearth", "kind": "light", "label": "地热紫晶熏香炉灶", "approachLocal": {"position": {"x": 2.5, "y": 0.2, "z": -2.6}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 3.2, "y": 0.8, "z": -2.6}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 2.3, "y": 0.2, "z": -2.6}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "rest_fungal_loft_bed", "kind": "rest", "label": "二层紫绸菌香寝床", "approachLocal": {"position": {"x": 0.9, "y": 3.4, "z": -2.6}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 1.9, "y": 4, "z": -2.6}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 0.7, "y": 3.4, "z": -2.6}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "text_obsidian_lectern", "kind": "text", "label": "二层银纹石质书台", "approachLocal": {"position": {"x": 1.1, "y": 3.4, "z": 0.7}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 1.9, "y": 4.3, "z": 0.7}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 0.9, "y": 3.4, "z": 0.7}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "clue_spore_terrace", "kind": "clue", "label": "二层幽光石露台", "approachLocal": {"position": {"x": -0.4, "y": 3.4, "z": 3.3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": -0.4, "y": 4.3, "z": 3.7}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": -0.4, "y": 3.4, "z": 3.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}], "props": ["stepped_obsidian_buttresses", "geothermal_incense_hearth_turret", "spore_alchemy_workbench", "obsidian_cabinet_shelf", "violet_silk_canopy_bed", "silver_inlaid_stone_lectern", "bioluminescent_spore_lanterns", "tiered_fungal_cap_dome"]} }),
  c7_homeb_drow_silk_weaving_shed: Object.freeze({ mod: _p3s2Mod3, vs: 0.1, span: Object.freeze([148, 110, 116]), bounds: Object.freeze({ min: Object.freeze({ x: -6.25, y: 0.0, z: -4.35 }), max: Object.freeze({ x: 6.25, y: 10.7, z: 4.35 }) }), kineticParts: [{"node": "silk_loom_shuttle", "kind": "silk_loom_shuttle", "mode": "rotate", "axis": [0, 0, 1], "pivot": [-1.2, 2.2, -2], "amplitude": 0.12, "periodSec": 3.8, "phase": 0}, {"node": "silk_spool_spinner", "kind": "silk_spool_spinner", "mode": "rotate", "axis": [0, 1, 0], "pivot": [-1, 4.2, -0.2], "amplitude": 1.25, "periodSec": 5.4, "phase": 0.7}], furnishingMeta: {"buildingRole": "silk_weaving_atelier", "storageProfile": {"kind": "drow_silk_bolt_chest", "slots": 20}, "interactionSockets": [{"id": "socket_silk_shed_south_portal", "role": "entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.4}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.6}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.6}}}, {"id": "socket_spider_silk_loom_station", "role": "station", "approachLocal": {"position": {"x": -1.2, "y": 0, "z": -1}}, "contactLocal": {"position": {"x": -1.2, "y": 0, "z": -1.6}}, "exitLocal": {"position": {"x": -1.2, "y": 0, "z": -0.6}}}, {"id": "socket_silk_brocade_counter", "role": "counter", "approachLocal": {"position": {"x": -3, "y": 0, "z": 1.4}}, "contactLocal": {"position": {"x": -3, "y": 0, "z": 0.8}}, "exitLocal": {"position": {"x": -3, "y": 0, "z": 1.8}}}, {"id": "socket_silk_bolt_chest_storage", "role": "storage", "approachLocal": {"position": {"x": -2.8, "y": 3.4, "z": -2}}, "contactLocal": {"position": {"x": -2.8, "y": 3.4, "z": -2.6}}, "exitLocal": {"position": {"x": -2.8, "y": 3.4, "z": -1.6}}}, {"id": "socket_silk_loom_shuttle", "role": "control", "part": "silk_loom_shuttle", "approachLocal": {"position": {"x": -1.2, "y": 0, "z": -1.2}}, "contactLocal": {"position": {"x": -1.2, "y": 0, "z": -1.8}}, "exitLocal": {"position": {"x": -1.2, "y": 0, "z": -0.8}}}, {"id": "socket_silk_spool_spinner", "role": "control", "part": "silk_spool_spinner", "approachLocal": {"position": {"x": -1, "y": 3.4, "z": 0.6}}, "contactLocal": {"position": {"x": -1, "y": 3.4, "z": 0}}, "exitLocal": {"position": {"x": -1, "y": 3.4, "z": 1}}}]} }),
  c7_homeb_duergar_blackstone_kiln: Object.freeze({ mod: _p3s2Mod4, vs: 0.1, span: Object.freeze([136, 114, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -5.7, y: 0.0, z: -4.4 }), max: Object.freeze({ x: 5.7, y: 11.0, z: 4.4 }) }), kineticParts: [], furnishingMeta: {"style": "deep_forge_blackstone_coke_kiln", "interactionSockets": [{"id": "door_south_iron_arch", "kind": "door", "label": "黑石窑坊铸铁正门", "approachLocal": {"position": {"x": -1.2, "y": 0.2, "z": 4.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1.2, "y": 0.2, "z": 3.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1.2, "y": 0.2, "z": 2.7}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "station_coke_kiln", "kind": "station", "label": "一层炙橙焦炭烧结炉", "approachLocal": {"position": {"x": -2.4, "y": 0.2, "z": -1.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -2.4, "y": 0.8, "z": -2.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -2.4, "y": 0.2, "z": -1.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "water_cooling_trough", "kind": "water", "label": "东棚玄武岩淬火冷却槽", "approachLocal": {"position": {"x": 3.3, "y": 0.2, "z": 1.7}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 3.6, "y": 0.9, "z": 1.7}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 3.2, "y": 0.2, "z": 1.7}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "light_furnace_hearth", "kind": "light", "label": "东炉炉火与铸铁壁灯", "approachLocal": {"position": {"x": 0.8, "y": 0.2, "z": -1.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0.8, "y": 0.8, "z": -2.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.8, "y": 0.2, "z": -1.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "station_stoker_hopper", "kind": "station", "label": "二层高窑焦炭添料斗", "approachLocal": {"position": {"x": -1, "y": 3.4, "z": -1.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1, "y": 4.2, "z": -1.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1, "y": 3.4, "z": -1}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "text_smelting_tally", "kind": "text", "label": "熔炼炉温与矿石计重台", "approachLocal": {"position": {"x": 0.8, "y": 0.2, "z": 1.8}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 1.6, "y": 0.9, "z": 1.8}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 0.6, "y": 0.2, "z": 1.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}], "props": ["twin_blazing_coke_sinter_kilns", "twin_iron_banded_smokestacks", "ore_crushing_anvil_block", "smelting_tally_bench", "stoker_charging_hoppers", "east_ore_and_coke_bins", "basalt_ingot_cooling_trough", "forged_iron_wall_sconces"]} }),
  c7_homeb_duergar_rail_ore_depot: Object.freeze({ mod: _p3s2Mod5, vs: 0.08, span: Object.freeze([160, 136, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.76, y: 0.0, z: -4.04 }), max: Object.freeze({ x: 5.76, y: 9.84, z: 4.04 }) }), kineticParts: [{"node": "duergar_gantry_winch_wheel", "mode": "spin", "axis": [1, 0, 0], "pivot": [-0.16, 3.36, 3.84], "speed": 0.9}], furnishingMeta: {"interactionSockets": [{"id": "depot_south_freight_arch_socket", "approachLocal": {"position": {"x": -0.16, "y": 0.16, "z": 4}}, "contactLocal": {"position": {"x": -0.16, "y": 0.16, "z": 2.88}}, "exitLocal": {"position": {"x": -0.16, "y": 0.16, "z": 2.24}}}, {"id": "gantry_hoist_winch_control_socket", "part": "duergar_gantry_winch_wheel", "approachLocal": {"position": {"x": -0.16, "y": 0.16, "z": 4.16}}, "contactLocal": {"position": {"x": -0.16, "y": 3.36, "z": 3.84}}, "exitLocal": {"position": {"x": -0.16, "y": 0.16, "z": 4.32}}}, {"id": "ore_weighing_dispatch_desk_socket", "approachLocal": {"position": {"x": 1.68, "y": 0.16, "z": -0.16}}, "contactLocal": {"position": {"x": 1.68, "y": 0.16, "z": -0.8}}, "exitLocal": {"position": {"x": 1.68, "y": 0.16, "z": 0}}}, {"id": "ore_sorting_hopper_station_socket", "approachLocal": {"position": {"x": -0.56, "y": 3.2, "z": -0.8}}, "contactLocal": {"position": {"x": -0.56, "y": 3.84, "z": -1.44}}, "exitLocal": {"position": {"x": -0.56, "y": 3.2, "z": -0.64}}}, {"id": "rail_signal_beacon_light_socket", "approachLocal": {"position": {"x": -1.6, "y": 0.16, "z": 3.68}}, "contactLocal": {"position": {"x": -1.6, "y": 1.92, "z": 3.12}}, "exitLocal": {"position": {"x": -1.6, "y": 0.16, "z": 3.84}}}]} }),
  c7_homeb_gnome_brass_pipe_organ_house: Object.freeze({ mod: _p3s2Mod6, vs: 0.1, span: Object.freeze([136, 114, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -5.75, y: 0.0, z: -4.35 }), max: Object.freeze({ x: 5.75, y: 10.9, z: 4.35 }) }), kineticParts: [{"node": "organ_bellows_gear", "kind": "organ_bellows_gear", "mode": "rotate", "axis": [0, 0, 1], "pivot": [-4.9, 2, 1.6], "amplitude": 1.57, "periodSec": 6.2, "phase": 0}, {"node": "organ_bellows_lever", "kind": "organ_bellows_lever", "mode": "rotate", "axis": [1, 0, 0], "pivot": [-3.2, 1.1, -0.2], "amplitude": 0.22, "periodSec": 3.4, "phase": 0.6}], furnishingMeta: {"buildingRole": "gnome_music_atelier", "storageProfile": {"kind": "gnome_score_archive_cabinet", "slots": 20}, "interactionSockets": [{"id": "socket_organ_house_south_portal", "role": "entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.4}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.6}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.6}}}, {"id": "socket_brass_pipe_organ_console", "role": "station", "approachLocal": {"position": {"x": -0.6, "y": 0, "z": -0.8}}, "contactLocal": {"position": {"x": -0.6, "y": 0, "z": -1.4}}, "exitLocal": {"position": {"x": -0.6, "y": 0, "z": -0.4}}}, {"id": "socket_harmonic_desk_counter", "role": "counter", "approachLocal": {"position": {"x": -2.4, "y": 0, "z": 1.6}}, "contactLocal": {"position": {"x": -2.4, "y": 0, "z": 1}}, "exitLocal": {"position": {"x": -2.4, "y": 0, "z": 2}}}, {"id": "socket_harmonic_score_cabinet", "role": "storage", "approachLocal": {"position": {"x": -2.2, "y": 3.4, "z": -1.8}}, "contactLocal": {"position": {"x": -2.2, "y": 3.4, "z": -2.4}}, "exitLocal": {"position": {"x": -2.2, "y": 3.4, "z": -1.4}}}, {"id": "socket_organ_bellows_gear", "role": "control", "part": "organ_bellows_gear", "approachLocal": {"position": {"x": -4.9, "y": 0, "z": 2.2}}, "contactLocal": {"position": {"x": -4.9, "y": 0, "z": 1.8}}, "exitLocal": {"position": {"x": -4.9, "y": 0, "z": 2.6}}}, {"id": "socket_organ_bellows_lever", "role": "control", "part": "organ_bellows_lever", "approachLocal": {"position": {"x": -2.6, "y": 0, "z": -0.2}}, "contactLocal": {"position": {"x": -3, "y": 0, "z": -0.2}}, "exitLocal": {"position": {"x": -2.2, "y": 0, "z": -0.2}}}]} }),
  c7_homeb_gnome_cogwheel_horology: Object.freeze({ mod: _p3s2Mod7, vs: 0.1, span: Object.freeze([132, 122, 114]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5, y: 0.0, z: -5.0 }), max: Object.freeze({ x: 5.5, y: 12.2, z: 5.0 }) }), kineticParts: [{"node": "cogwheel_main_dial", "mode": "rotate", "axis": [0, 0, 1], "pivot": [0, 7.6, 4.4], "amplitude": 6.2832, "speed": 0.42}], furnishingMeta: {"entryId": "c7_homeb_gnome_cogwheel_horology", "stories": 2, "floors": 2, "isPureEmptyShell": true, "interactionSockets": [{"id": "sock_cogwheel_main_dial", "kind": "control", "label": "校准巨型黄铜齿轮主表盘发条", "part": "cogwheel_main_dial", "approachLocal": {"position": {"x": 1.4, "y": 0, "z": 5}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": 1.4, "y": 1.35, "z": 4.4}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": 1.4, "y": 0, "z": 5.3}, "yaw": 0}}, {"id": "sock_horology_front_portal", "kind": "door", "label": "步入侏儒齿轮钟表工坊正门", "approachLocal": {"position": {"x": 0, "y": 0, "z": 5}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.1}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 3.2}, "yaw": 3.141592653589793}}, {"id": "sock_horology_rear_door", "kind": "door", "label": "穿过钟表工坊后院检修门", "approachLocal": {"position": {"x": 0, "y": 0, "z": -5}, "yaw": 0}, "contactLocal": {"position": {"x": 0, "y": 0, "z": -4.1}, "yaw": 0}, "exitLocal": {"position": {"x": 0, "y": 0, "z": -3.2}, "yaw": 0}}, {"id": "sock_horology_timetable_plaque", "kind": "text", "label": "查阅钟表工坊报时与修表价目牌", "approachLocal": {"position": {"x": -1.4, "y": 0, "z": 4.9}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": -1.4, "y": 1.4, "z": 4.3}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": -1.4, "y": 0, "z": 5.2}, "yaw": 0}}, {"id": "sock_horology_bench_station", "kind": "station", "label": "使用齿轮擒纵精密校时工位", "approachLocal": {"position": {"x": -2.2, "y": 0, "z": -0.1}, "yaw": 0}, "contactLocal": {"position": {"x": -2.6, "y": 0, "z": -0.1}, "yaw": -1.5707963267948966}, "exitLocal": {"position": {"x": -1.8, "y": 0, "z": -0.1}, "yaw": 1.5707963267948966}}]} }),
  c7_homeb_halfling_creek_grist_cot: Object.freeze({ mod: _p3s2Mod8, vs: 0.1, span: Object.freeze([134, 104, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5, y: 0.0, z: -4.2 }), max: Object.freeze({ x: 5.5, y: 10.2, z: 4.2 }) }), kineticParts: [], furnishingMeta: {"style": "rivervale_halfling_creekside_gristmill", "interactionSockets": [{"id": "door_south_round_arch", "kind": "door", "label": "磨坊圆拱正门", "approachLocal": {"position": {"x": -0.9, "y": 0.2, "z": 3.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -0.9, "y": 0.2, "z": 3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -0.9, "y": 0.2, "z": 2.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "station_grist_millstone", "kind": "station", "label": "一层水力石磨磨盘", "approachLocal": {"position": {"x": 0.9, "y": 0.2, "z": -0.3}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 1.7, "y": 1, "z": -0.3}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 0.7, "y": 0.2, "z": -0.3}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "water_creek_millrace", "kind": "water", "label": "东侧溪畔引水槽", "approachLocal": {"position": {"x": 2.9, "y": 0.2, "z": 2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 3.3, "y": 0.8, "z": 2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 2.7, "y": 0.2, "z": 2}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "light_baking_hearth", "kind": "light", "label": "东北卵石烘焙壁炉", "approachLocal": {"position": {"x": 1.3, "y": 0.2, "z": -2.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 1.3, "y": 0.8, "z": -3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 1.3, "y": 0.2, "z": -2.1}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "rest_grain_loft_bed", "kind": "rest", "label": "二层阁楼暖被木床", "approachLocal": {"position": {"x": 0.7, "y": 3.4, "z": -2.1}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 1.5, "y": 4, "z": -2.1}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 0.5, "y": 3.4, "z": -2.1}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "text_milling_ledger", "kind": "text", "label": "磨坊收麦过磅账台", "approachLocal": {"position": {"x": 0.5, "y": 0.2, "z": 1.8}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 1.3, "y": 0.9, "z": 1.8}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 0.3, "y": 0.2, "z": 1.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}], "props": ["creek_oak_paddle_waterwheel", "headrace_timber_sluice_flume", "grist_stone_millstone_pair", "cobble_baking_hearth_chimney", "veranda_oat_grain_sacks", "milling_tally_counter", "loft_grain_sack_stacks", "cozy_loft_timber_bed"]} }),
  c7_homeb_lizardfolk_stilted_reed_lodge: Object.freeze({ mod: _p3s2Mod9, vs: 0.08, span: Object.freeze([152, 156, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -5.16, y: 0.0, z: -5.24 }), max: Object.freeze({ x: 5.16, y: 11.52, z: 5.24 }) }), kineticParts: [{"node": "lizardfolk_bone_wind_chime", "mode": "hinge", "axis": [0, 0, 1], "pivot": [1.28, 3.36, 2.56], "amplitude": 0.18, "speed": 1.65}], furnishingMeta: {"interactionSockets": [{"id": "lodge_south_boardwalk_door_socket", "approachLocal": {"position": {"x": 0, "y": 1.12, "z": 2.88}}, "contactLocal": {"position": {"x": 0, "y": 1.12, "z": 2.24}}, "exitLocal": {"position": {"x": 0, "y": 1.12, "z": 1.44}}}, {"id": "bone_wind_chime_totem_socket", "part": "lizardfolk_bone_wind_chime", "approachLocal": {"position": {"x": 1.28, "y": 1.12, "z": 2.88}}, "contactLocal": {"position": {"x": 1.28, "y": 2.88, "z": 2.56}}, "exitLocal": {"position": {"x": 1.28, "y": 1.12, "z": 3.04}}}, {"id": "marsh_fish_smoking_bench_socket", "approachLocal": {"position": {"x": 1.36, "y": 1.12, "z": 0.48}}, "contactLocal": {"position": {"x": 1.36, "y": 1.12, "z": 0}}, "exitLocal": {"position": {"x": 1.36, "y": 1.12, "z": 0.64}}}, {"id": "marsh_lagoon_water_draw_socket", "approachLocal": {"position": {"x": 1.76, "y": 0.16, "z": 3.84}}, "contactLocal": {"position": {"x": 2.24, "y": 0.128, "z": 3.84}}, "exitLocal": {"position": {"x": 1.6, "y": 0.16, "z": 3.84}}}, {"id": "marsh_smoking_hearth_light_socket", "approachLocal": {"position": {"x": 1.12, "y": 1.12, "z": -2.8}}, "contactLocal": {"position": {"x": 1.6, "y": 1.6, "z": -2.8}}, "exitLocal": {"position": {"x": 0.96, "y": 1.12, "z": -2.8}}}]} }),
  c7_homeb_tiefling_crimson_elixir_lab: Object.freeze({ mod: _p3s2Mod10, vs: 0.08, span: Object.freeze([136, 134, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -4.64, y: 0.0, z: -3.64 }), max: Object.freeze({ x: 4.64, y: 10.64, z: 3.64 }) }), kineticParts: [{"id": "tiefling_lab_portal_door", "node": "tiefling_lab_portal_door", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.8, 0.16, 2.08], "minAngleRad": 0, "maxAngleRad": 1.5, "speedRadPerSec": 1.65}, {"id": "tiefling_horned_flask_sign", "node": "tiefling_horned_flask_sign", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [0, 3.36, 3.12], "amplitudeRad": 0.14, "speedRadPerSec": 1.45}, {"id": "tiefling_alembic_cowl", "node": "tiefling_alembic_cowl", "kind": "spin", "axis": [0, 1, 0], "pivot": [-2.88, 10.08, -0.48], "speedRadPerSec": 0.55}, {"id": "tiefling_reagent_cabinet", "node": "tiefling_reagent_cabinet", "kind": "hinged_lid", "axis": [1, 0, 0], "pivot": [-2.96, 4.08, -2.56], "minAngleRad": 0, "maxAngleRad": 1.2, "speedRadPerSec": 1.5}], furnishingMeta: {"category": "tiefling_crimson_elixir_lab", "stories": 2, "floors": 2, "storageProfile": {"kind": "alchemy_reagent_cabinet", "slots": 16}, "interactionSockets": [{"id": "sock_lab_portal", "kind": "portal", "position": {"x": 0, "y": 0.16, "z": 2.4}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 3.2}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 2.4}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 1.76}}, "facingDeg": 180}, {"id": "sock_alembic_furnace", "kind": "station", "position": {"x": -2.32, "y": 0.16, "z": -0.48}, "approachLocal": {"position": {"x": -1.84, "y": 0.16, "z": -0.48}}, "contactLocal": {"position": {"x": -2.24, "y": 0.16, "z": -0.48}}, "exitLocal": {"position": {"x": -1.68, "y": 0.16, "z": -0.48}}, "facingDeg": 270}, {"id": "sock_retort_bench", "kind": "counter", "position": {"x": -1.12, "y": 0.16, "z": 0.48}, "approachLocal": {"position": {"x": -1.12, "y": 0.16, "z": 1.2}}, "contactLocal": {"position": {"x": -1.12, "y": 0.16, "z": 0.8}}, "exitLocal": {"position": {"x": -1.12, "y": 0.16, "z": 1.36}}, "facingDeg": 180}, {"id": "sock_reagent_cabinet", "kind": "storage", "position": {"x": -2.96, "y": 3.28, "z": -1.76}, "approachLocal": {"position": {"x": -2.96, "y": 3.28, "z": -1.12}}, "contactLocal": {"position": {"x": -2.96, "y": 3.28, "z": -1.6}}, "exitLocal": {"position": {"x": -2.96, "y": 3.28, "z": -0.96}}, "facingDeg": 180}, {"id": "sock_condenser_trough", "kind": "water", "position": {"x": -4.32, "y": 0.16, "z": -0.16}, "approachLocal": {"position": {"x": -5.12, "y": 0.16, "z": -0.16}}, "contactLocal": {"position": {"x": -4.8, "y": 0.16, "z": -0.16}}, "exitLocal": {"position": {"x": -5.2, "y": 0.16, "z": -0.16}}, "facingDeg": 90}]} }),
  c7_homeb_tiefling_darkiron_spire_house: Object.freeze({ mod: _p3s2Mod11, vs: 0.1, span: Object.freeze([128, 124, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -5.05, y: 0.0, z: -5.05 }), max: Object.freeze({ x: 5.05, y: 11.9, z: 5.05 }) }), kineticParts: [{"node": "darkiron_gable_lantern", "kind": "darkiron_gable_lantern", "mode": "rotate", "axis": [1, 0, 0], "pivot": [0, 6.3, 4.2], "amplitude": 0.16, "periodSec": 4.3, "phase": 0.2}, {"node": "spire_astrolabe_ring", "kind": "spire_astrolabe_ring", "mode": "rotate", "axis": [0, 1, 0], "pivot": [1, 4.3, 4], "amplitude": 1.15, "periodSec": 6.8, "phase": 0.9}], furnishingMeta: {"buildingRole": "tiefling_spire_dwelling", "storageProfile": {"kind": "tiefling_darkiron_strongbox", "slots": 20}, "interactionSockets": [{"id": "socket_darkiron_spire_south_portal", "role": "entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.8}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.8}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.8}}}, {"id": "socket_cinder_hearth_station", "role": "station", "approachLocal": {"position": {"x": -2.6, "y": 0, "z": -0.5}}, "contactLocal": {"position": {"x": -3.3, "y": 0, "z": -0.5}}, "exitLocal": {"position": {"x": -2.2, "y": 0, "z": -0.5}}}, {"id": "socket_parlor_ledger_counter", "role": "counter", "approachLocal": {"position": {"x": -1.6, "y": 0, "z": 1.4}}, "contactLocal": {"position": {"x": -1.6, "y": 0, "z": 0.8}}, "exitLocal": {"position": {"x": -1.6, "y": 0, "z": 1.8}}}, {"id": "socket_darkiron_chest_storage", "role": "storage", "approachLocal": {"position": {"x": -2, "y": 3.4, "z": -2.2}}, "contactLocal": {"position": {"x": -2, "y": 3.4, "z": -2.8}}, "exitLocal": {"position": {"x": -2, "y": 3.4, "z": -1.8}}}, {"id": "socket_darkiron_gable_lantern", "role": "control", "part": "darkiron_gable_lantern", "approachLocal": {"position": {"x": 0, "y": 3.4, "z": 4}}, "contactLocal": {"position": {"x": 0, "y": 3.4, "z": 4.2}}, "exitLocal": {"position": {"x": 0, "y": 3.4, "z": 3.8}}}, {"id": "socket_spire_astrolabe_ring", "role": "control", "part": "spire_astrolabe_ring", "approachLocal": {"position": {"x": 0.4, "y": 3.4, "z": 4}}, "contactLocal": {"position": {"x": 0.8, "y": 3.4, "z": 4}}, "exitLocal": {"position": {"x": 0.2, "y": 3.4, "z": 3.8}}}]} }),
  c7_homeb_catfolk_rattan_fish_terrace: Object.freeze({ mod: _p45Mod0, vs: 0.08, span: Object.freeze([144, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.44, y: 0.0, z: -3.84 }), max: Object.freeze({ x: 5.44, y: 6.72, z: 3.84 }) }) }),
  c7_homeb_drow_glowcap_waypavilion: Object.freeze({ mod: _p45Mod1, vs: 0.08, span: Object.freeze([112, 112, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -3.72, y: 0.0, z: -3.72 }), max: Object.freeze({ x: 3.72, y: 7.92, z: 3.72 }) }) }),
  c7_homeb_duergar_quench_hammer_forge: Object.freeze({ mod: _p45Mod2, vs: 0.0625, span: Object.freeze([173, 179, 133]), bounds: Object.freeze({ min: Object.freeze({ x: -5.4063, y: -0.875, z: -4.1563 }), max: Object.freeze({ x: 5.4063, y: 10.3125, z: 4.1563 }) }), kineticParts: [{"id":"duergar_trip_hammer_arm","node":"duergar_trip_hammer_arm","mode":"oscillate","axis":[0,0,1],"pivot":[-0.625,2.0938,0.8125],"amplitude":0.24,"speed":2.2,"phase":0},{"id":"duergar_forge_bellows","node":"duergar_forge_bellows","mode":"oscillate","axis":[0,0,1],"pivot":[-4.375,0.9688,1.375],"amplitude":0.16,"speed":1.8,"phase":0.8},{"id":"duergar_forge_portcullis","node":"duergar_forge_portcullis","mode":"actuator","travel":"rotate","axis":[0,1,0],"pivot":[-1.4375,0.25,1.9375],"range":1.48,"speed":1.9,"defaultState":"open"}], furnishingMeta: _p45Mod2.furnishingMeta }),
  c7_homeb_giantkin_cedar_longhall: Object.freeze({ mod: _p45Mod3, vs: 0.1, span: Object.freeze([140, 94, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -6.6, y: 0.0, z: -4.8 }), max: Object.freeze({ x: 6.6, y: 9.1, z: 4.8 }) }) }),
  c7_homeb_giantkin_mossstone_sheepfold: Object.freeze({ mod: _p45Mod4, vs: 0.08, span: Object.freeze([152, 112, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.12, y: 0.0, z: -4.16 }), max: Object.freeze({ x: 5.12, y: 8.16, z: 4.16 }) }) }),
  c7_homeb_gnome_clockdrive_test_shed: Object.freeze({ mod: _p45Mod5, vs: 0.08, span: Object.freeze([152, 124, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.64, y: 0.0, z: -4.36 }), max: Object.freeze({ x: 5.64, y: 8.32, z: 4.36 }) }) }),
  c7_homeb_halfling_thatch_jam_kitchen: Object.freeze({ mod: _p45Mod6, vs: 0.08, span: Object.freeze([136, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.12, y: 0.0, z: -3.84 }), max: Object.freeze({ x: 5.12, y: 6.96, z: 3.84 }) }) }),
  c7_homeb_halfling_turf_archdoor_cot: Object.freeze({ mod: _p45Mod7, vs: 0.08, span: Object.freeze([128, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -4.64, y: 0.0, z: -3.68 }), max: Object.freeze({ x: 4.64, y: 6.88, z: 3.68 }) }) }),
  c7_homeb_lizardfolk_fen_dugout_landing: Object.freeze({ mod: _p45Mod8, vs: 0.1, span: Object.freeze([128, 74, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -6.0, y: 0.0, z: -4.8 }), max: Object.freeze({ x: 6.0, y: 7.3, z: 4.8 }) }) }),
  c7_homeb_tiefling_cinder_spice_tavern: Object.freeze({ mod: _p45Mod9, vs: 0.1, span: Object.freeze([122, 108, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -5.1, y: 0.0, z: -4.1 }), max: Object.freeze({ x: 5.1, y: 9.7, z: 4.1 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
