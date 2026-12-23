/**
 * @file src/content/packs/cultures/pelagic_eight_isles/pelagicArchitectureAndHome.js
 * Buildings (2, ArchitecturalMassingAndDecayBase) and Interior Furnishings
 * (2, PlaceableInteriorFurnishingBase) for Track C Subagent C3-10 (`cultures/pelagic_eight_isles`).
 */

import {
  ARCHITECTURAL_CONDITION_GRADES,
  ARCHITECTURAL_MASSING_TOPOLOGIES,
  ArchitecturalMassingAndDecayBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import {
  PELAGIC_MATERIAL_KEYS,
  buildPelagicVisual,
} from './pelagicVoxelMesher.js';

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeIconRecipe(id) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 35,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 96,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });
}

function makeSocketTransform(socketId, parentBoneId, x, y, z, qx = 0, qy = 0, qz = 0, qw = 1) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: qx, y: qy, z: qz, w: qw }),
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

/* ============================================================================
 * 1. Two Pelagic Eight Isles Buildings (ArchitecturalMassingAndDecayBase)
 *    allowSubmergedBelowZero: true | bounds.min.y = -2.4 | doorClearWidthM >= 1.6 | 6-BFS 0 floating
 * ========================================================================== */

function createPelagicBuildingEntry(spec) {
  const iconRecipe = makeIconRecipe(spec.id);
  const budgetCap = ASSET_BUDGETS.building;

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze([
      PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY,
      PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
      PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE,
    ]),
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: 'kingdom_greyharbor_south',
    stories: spec.stories,
    prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
    floors: Object.freeze(spec.floors),
    colliders: Object.freeze(spec.colliders),
    portals: Object.freeze(spec.portals),
    zeroFloatingVoxelsVerified: true,
  });

  const entry = Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'building',
    domain: 'cultures',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: spec.bounds,
    colliders: buildingMeta.colliders,
    budget,
    iconRecipe,
    buildingMeta,
    createInstance() {
      return new ArchitecturalMassingAndDecayBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        voxelSize: spec.voxelSizeMeters,
        stories: spec.stories,
        massingTopology: spec.massingTopology,
        defaultConditionGrade: ARCHITECTURAL_CONDITION_GRADES.PROSPEROUS_DRESSED_STONE,
        primaryWidthM: spec.primaryWidthM,
        primaryDepthM: spec.primaryDepthM,
        primaryWallHeightM: spec.primaryWallHeightM,
        foundationSkirtDepthM: 2.4,
        doorSide: '+z',
        diegeticAnchors: spec.diegeticAnchors,
      });
    },
    buildVisual(ctx = {}) {
      return buildPelagicVisual(entry, ctx);
    },
  });

  return entry;
}

export const PELAGIC_BUILDING_ENTRIES = Object.freeze([
  // 1A. c3_pi_bld_obsidian_coral_navigator_shrine (turret_gable, 0.10m, 12,416v)
  createPelagicBuildingEntry({
    id: 'c3_pi_bld_obsidian_coral_navigator_shrine',
    name: '外海黑曜珊瑚海盘引航祠',
    nameEn: 'Pelagic Obsidian-Coral Sea-Compass Navigator Shrine',
    lore:
      '外海八秘岛领航祭司观星测浪的海岬圣祠。底层以火山黑曜石与洁白珊瑚礁条石混砌抗浪阶梯深基座（下探 -2.4 米防悬空），主殿覆漂流船肋与椰棕陡坡顶，东北隅拔起八岛星盘引航角塔，门楣高悬珍珠母贝与海龟甲护航图腾。',
    buildingRole: 'sacred_navigator_shrine',
    massingTopology: ARCHITECTURAL_MASSING_TOPOLOGIES.TURRET_GABLE,
    stories: 2,
    primaryWidthM: 6.4,
    primaryDepthM: 4.8,
    primaryWallHeightM: 5.0,
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.4,
    voxelSizeMeters: 0.10,
    declaredPrimitives: 118,
    declaredVertices: 12416,
    tags: [
      'culture_pelagic_eight_isles',
      'building',
      'turret_gable',
      'navigator_shrine',
      'obsidian_coral',
      'greyharbor_south',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.85, y: -2.4, z: -2.1 }),
      max: Object.freeze({ x: 2.85, y: 5.4, z: 2.1 }),
    }),
    floors: [
      Object.freeze({
        id: 1,
        domainId: 0,
        floorId: 0,
        ownerId: 301,
        bottomY: -2.4,
        topY: 0.0,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17,
        revision: 1,
      }),
      Object.freeze({
        id: 2,
        domainId: 0,
        floorId: 1,
        ownerId: 301,
        bottomY: 4.0,
        topY: 4.2,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 1,
        revision: 1,
      }),
    ],
    colliders: [
      Object.freeze({
        id: 'col_c3_pi_shrine_plinth',
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: 'c3_pi_bld_obsidian_coral_navigator_shrine',
        floorId: 0,
        revision: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: -2.8, y: -2.4, z: -2.0 }),
          max: Object.freeze({ x: 2.8, y: 0.0, z: 2.0 }),
        }),
      }),
      Object.freeze({
        id: 'col_c3_pi_shrine_rear_wall',
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: 'c3_pi_bld_obsidian_coral_navigator_shrine',
        floorId: 0,
        revision: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: -2.4, y: 0.0, z: -1.8 }),
          max: Object.freeze({ x: 1.4, y: 2.6, z: -1.4 }),
        }),
      }),
      Object.freeze({
        id: 'col_c3_pi_shrine_turret',
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: 'c3_pi_bld_obsidian_coral_navigator_shrine',
        floorId: 1,
        revision: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: 1.3, y: 0.0, z: -1.0 }),
          max: Object.freeze({ x: 2.7, y: 4.8, z: 1.0 }),
        }),
      }),
    ],
    portals: [
      Object.freeze({
        id: 'portal_c3_pi_shrine_front_entry',
        fromRoom: 0,
        toRoom: 1,
        center: Object.freeze({ x: 0.0, y: 1.2, z: 1.4 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        width: 1.8,
        height: 2.4,
        thresholdY: 0.0,
        doorState: 'open',
      }),
    ],
    diegeticAnchors: [
      {
        anchorId: 'c3_pi_shrine_star_compass_altar',
        anchorType: 'counter',
        labelZh: '黑曜石海盘定星祭坛',
        localOffset: { x: 0.0, y: 0.0, z: -0.4 },
        yawRad: 0.0,
        linkedInteraction: 'navigator_star_chart_altar',
      },
      {
        anchorId: 'c3_pi_shrine_beacon_watch',
        anchorType: 'lease_signboard',
        labelZh: '角塔珍珠引航火盆位',
        localOffset: { x: 2.0, y: 4.2, z: 0.0 },
        yawRad: 0.0,
        linkedInteraction: 'turret_beacon_brazier',
      },
    ],
  }),

  // 1B. c3_pi_bld_palm_thatch_pearl_diver_lodge (L_wing, 0.10m, 12,552v)
  createPelagicBuildingEntry({
    id: 'c3_pi_bld_palm_thatch_pearl_diver_lodge',
    name: '珍珠湾椰棕高脚采珠人长屋',
    nameEn: 'Pearl-Bay Palm-Thatch Stilt Diver Longhouse',
    lore:
      '八秘岛浅滩采珠氏族聚居的 L 型高脚通风长屋。水下以黑曜珊瑚防浪堤与粗壮铁木桩柱直抵 -2.4 米礁床，架空柚木地板隔绝潮气，前廊悬挂晒珠蚌架与双舷外浮舟修船索具，双坡椰棕顶兼具遮阳与泄雨之效。',
    buildingRole: 'pearl_diver_stilt_lodge',
    massingTopology: ARCHITECTURAL_MASSING_TOPOLOGIES.L_WING,
    stories: 1,
    primaryWidthM: 6.4,
    primaryDepthM: 4.8,
    primaryWallHeightM: 3.0,
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.1,
    voxelSizeMeters: 0.10,
    declaredPrimitives: 112,
    declaredVertices: 12552,
    tags: [
      'culture_pelagic_eight_isles',
      'building',
      'L_wing',
      'pearl_diver_lodge',
      'palm_thatch',
      'greyharbor_south',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.85, y: -2.4, z: -2.1 }),
      max: Object.freeze({ x: 2.85, y: 3.0, z: 2.1 }),
    }),
    floors: [
      Object.freeze({
        id: 1,
        domainId: 0,
        floorId: 0,
        ownerId: 302,
        bottomY: -0.2,
        topY: 0.0,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17,
        revision: 1,
      }),
    ],
    colliders: [
      Object.freeze({
        id: 'col_c3_pi_lodge_stilts_and_deck',
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: 'c3_pi_bld_palm_thatch_pearl_diver_lodge',
        floorId: 0,
        revision: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: -2.8, y: -2.4, z: -2.0 }),
          max: Object.freeze({ x: 2.8, y: 0.0, z: 2.0 }),
        }),
      }),
      Object.freeze({
        id: 'col_c3_pi_lodge_rear_wall',
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: 'c3_pi_bld_palm_thatch_pearl_diver_lodge',
        floorId: 0,
        revision: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: -2.5, y: 0.0, z: -1.8 }),
          max: Object.freeze({ x: 2.2, y: 2.3, z: -1.4 }),
        }),
      }),
    ],
    portals: [
      Object.freeze({
        id: 'portal_c3_pi_lodge_veranda_door',
        fromRoom: 0,
        toRoom: 1,
        center: Object.freeze({ x: -0.5, y: 1.05, z: 0.3 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        width: 1.8,
        height: 2.1,
        thresholdY: 0.0,
        doorState: 'open',
      }),
    ],
    diegeticAnchors: [
      {
        anchorId: 'c3_pi_lodge_pearl_sorting_counter',
        anchorType: 'counter',
        labelZh: '采珠分拣易物长案',
        localOffset: { x: -0.6, y: 0.0, z: -0.4 },
        yawRad: 0.0,
        linkedInteraction: 'shop_or_inn_counter',
      },
      {
        anchorId: 'c3_pi_lodge_hammock_bunk',
        anchorType: 'bed_rest',
        labelZh: '侧翼藤编凉席歇脚位',
        localOffset: { x: 1.5, y: 0.0, z: 1.1 },
        yawRad: 1.5708,
        linkedInteraction: 'rest_recovery_bed',
      },
    ],
  }),
]);

/* ============================================================================
 * 2. Two Pelagic Interior Furnishings (PlaceableInteriorFurnishingBase)
 *    bounds.min.y = 0 | complete furnishingMeta & interactionSockets
 * ========================================================================== */

function createPelagicFurnishingEntry(spec) {
  const iconRecipe = makeIconRecipe(spec.id);
  const budgetCap = ASSET_BUDGETS.furnishing;

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_solid`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: spec.bounds,
    }),
  ]);

  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `sock_${spec.id}_primary`,
      entityId: spec.id,
      floorId: 0,
      actionId: spec.actionId,
      approachLocal: makeSocketTransform(
        `sock_${spec.id}_approach`,
        'root',
        spec.approachPos.x,
        0,
        spec.approachPos.z
      ),
      contactLocal: makeSocketTransform(
        `sock_${spec.id}_contact`,
        'root',
        spec.contactPos.x,
        spec.contactPos.y,
        spec.contactPos.z
      ),
      exitLocal: makeSocketTransform(
        `sock_${spec.id}_exit`,
        'root',
        spec.approachPos.x,
        0,
        spec.approachPos.z
      ),
      actorAnchor: 'root',
      approachRadius: 0.85,
      facingTolerance: 0.55,
      alignDuration: 0.25,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  const furnishingMeta = Object.freeze({
    functionalSlotType: spec.functionalSlotType,
    footprintW: spec.footprintW,
    footprintD: spec.footprintD,
    heightM: spec.heightM,
    requiresFrontAccessClearance: true,
    colliders,
    interactionSockets,
    contributionSpec: Object.freeze({ ...spec.contributionSpec }),
    iconRecipe,
  });

  const budget = Object.freeze({
    category: 'furnishing',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([...spec.sharedMaterialKeys]),
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const entry = Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'furnishing',
    domain: 'cultures',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: spec.bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    furnishingMeta,
    createInstance() {
      return new PlaceableInteriorFurnishingBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        functionalSlotType: spec.functionalSlotType,
        footprintW: spec.footprintW,
        footprintD: spec.footprintD,
        heightM: spec.heightM,
        voxelSize: spec.voxelSizeMeters,
        purchaseCostGp: spec.purchaseCostGp,
        requiresFrontAccessClearance: true,
        contributionSpec: spec.contributionSpec,
        voxelPalette: spec.voxelPalette,
      });
    },
    buildVisual(ctx = {}) {
      return buildPelagicVisual(entry, ctx);
    },
  });

  return entry;
}


function _w26dBuildHammockDaybed(ctx = {}) {
  const vs = 0.018;
  const g = new VoxelCraftGrid(44, 52, 114, {
    voxelSizeMeters: vs,
    materialKeys: ['stone', 'ashlar', 'timber', 'fabric', 'foliage', 'brass', 'iron'],
  });
  const cx = 22;
  // Twin coral stone plinth piers grounded flush at y=0
  for (const pz of [14, 98]) {
    g.box(cx - 12, 0, pz - 7, cx + 12, 4, pz + 7, 0xd4cfc2, 'stone');
    g.box(cx - 10, 5, pz - 6, cx + 10, 9, pz + 6, 0xc7c0b0, 'ashlar');
    // Coconut-palm twin upright posts rising from stone piers to y=44
    for (const dx of [-8, 8]) {
      g.box(cx + dx - 1, 8, pz - 2, cx + dx + 1, 44, pz + 2, 0x6b4e35, 'timber');
      // Brass collar & cap
      g.box(cx + dx - 2, 34, pz - 3, cx + dx + 2, 35, pz + 3, 0xb89648, 'brass');
      g.box(cx + dx - 2, 44, pz - 3, cx + dx + 2, 46, pz + 3, 0x85603e, 'timber');
    }
    // Cross-rail tying left & right posts together
    g.box(cx - 10, 36, pz - 2, cx + 10, 39, pz + 2, 0x7a593c, 'timber');
    g.box(cx - 9, 10, pz - 2, cx + 9, 12, pz + 2, 0x5c422c, 'timber');
    // Diagonal timber knee braces
    for (let i = 0; i <= 7; i += 1) {
      g.box(cx - 7 + i, 12 + i, pz - 1, cx - 6 + i, 14 + i, pz + 1, 0x63462e, 'timber');
      g.box(cx + 6 - i, 12 + i, pz - 1, cx + 7 - i, 14 + i, pz + 1, 0x63462e, 'timber');
    }
  }
  // Longitudinal side stretcher rails connecting both piers at low frame height (y=8..11) for rock-solid grounding & 6-connectivity
  for (const dx of [-8, 8]) {
    g.box(cx + dx - 1, 8, 14, cx + dx + 1, 11, 98, 0x5c422c, 'timber');
  }
  // Continuous braided hemp suspension ropes + side hammock cradle rails anchored into cross-rails (y=36 -> sag y=18 -> y=36)
  for (let z = 14; z <= 98; z += 1) {
    const t = (z - 56) / 42;
    const sagY = Math.round(17 + 19 * (t * t));
    // Thick woven rattan side rails
    g.box(cx - 10, sagY, z, cx - 8, sagY + 2, z, 0xb59560, 'fabric');
    g.box(cx + 8, sagY, z, cx + 10, sagY + 2, z, 0xb59560, 'fabric');
    // Sagging woven rattan bed deck
    if (z >= 22 && z <= 90) {
      const weave = (z & 2) === 0 ? 0xc9b386 : 0xbca372;
      g.box(cx - 9, sagY, z, cx + 9, sagY + 1, z, weave, 'fabric');
    } else {
      // Knotted suspension rope lashings converging to cross-rail iron rings
      const spread = Math.max(2, Math.round(Math.abs(t) * 8));
      g.box(cx - spread - 1, sagY, z, cx - spread + 1, sagY + 2, z, 0x9c865e, 'fabric');
      g.box(cx + spread - 1, sagY, z, cx + spread + 1, sagY + 2, z, 0x9c865e, 'fabric');
      // Center braided rope connecting seamlessly to crossbeam
      g.box(cx - 2, sagY + 1, z, cx + 2, sagY + 2, z, 0x9c865e, 'fabric');
    }
  }
  // Tie lashings directly down onto the lower cross-rail center post support
  for (const pz of [14, 98]) {
    g.box(cx - 10, 35, pz - 1, cx + 10, 38, pz + 1, 0x8f774d, 'iron');
  }
  // Woven pandanus bolster pillow & folded turquoise island throw blanket resting on the hammock deck
  for (let x = cx - 7; x <= cx + 7; x += 1) {
    g.box(x, 26, 26, x, 30, 34, (x & 1) === 0 ? 0xe5dcc3 : 0xd2c49e, 'fabric');
  }
  for (let z = 62; z <= 82; z += 1) {
    const t = (z - 56) / 42;
    const by = Math.round(17 + 19 * (t * t)) + 2;
    g.box(cx - 8, by, z, cx + 8, by + 1, z, (z & 2) === 0 ? 0x3b8a84 : 0x2f706b, 'fabric');
  }
  g.pruneFloatingVoxels({ anchorY0: true });
  const h = buildCraftAssetHandle('c3_pi_furn_woven_rattan_hammock_daybed', g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.95,
    heightGroundShade: 0.08,
  });
  h.voxelSizeM = vs;
  h.voxelSizeMeters = vs;
  h.atomicSpec = Object.freeze({
    schemaVersion: 1,
    entryId: 'c3_pi_furn_woven_rattan_hammock_daybed',
    slotType: 'bed_rest',
    supportPlaneY: 0,
    seatSurfaceY: 0.34,
    ports: Object.freeze([
      Object.freeze({ id: 'rest_approach_east', role: 'bed_rest', position: Object.freeze([0.75, 0, 0]) }),
      Object.freeze({ id: 'rest_approach_west', role: 'bed_rest', position: Object.freeze([-0.75, 0, 0]) }),
    ]),
  });
  return h;
}

const _w26d_raw_pelagic_furnishing = [
  // 2A. c3_pi_furn_driftwood_pearl_barter_counter (counter, 3x1, 0.035m, 3,896v)
  createPelagicFurnishingEntry({
    id: 'c3_pi_furn_driftwood_pearl_barter_counter',
    name: '漂流柚木镶珍珠母贝易物台',
    nameEn: 'Driftwood Teak and Mother-of-Pearl Barter Counter',
    lore:
      '以远洋退役古船漂流厚柚木拼合、四角包镶磨光黑曜石的海岛三格易物柜台。正面嵌有海龟甲纹与虹彩珍珠母贝拼花，台面陈列砗磲分珠盘与贝壳天平。',
    functionalSlotType: 'counter',
    footprintW: 3,
    footprintD: 1,
    heightM: 1.26,
    voxelSizeMeters: 0.035,
    purchaseCostGp: 42,
    declaredPrimitives: 38,
    declaredVertices: 3896,
    actionId: 'trade_or_manage_counter',
    approachPos: { x: 0.0, z: 0.78 },
    contactPos: { x: 0.0, y: 0.0, z: 0.52 },
    sharedMaterialKeys: [
      PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
      PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
    ],
    tags: ['culture_pelagic_eight_isles', 'furnishing', 'counter', 'driftwood', 'mother_of_pearl'],
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.015, y: 0, z: -0.2975 }),
      max: Object.freeze({ x: 1.015, y: 1.26, z: 0.2975 }),
    }),
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 3,
      storageSlotCapacity: 4,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    voxelPalette: {
      primaryHex: 0x75553c,
      secondaryHex: 0x383c45,
      accentHex: 0xdfeee8,
      emissiveHex: 0xb59148,
    },
  }),

  // 2B. c3_pi_furn_woven_rattan_hammock_daybed (bed_rest, 1x3, 0.032m, 4,188v)
  createPelagicFurnishingEntry({
    id: 'c3_pi_furn_woven_rattan_hammock_daybed',
    name: '海风藤编椰木凉席歇脚榻',
    nameEn: 'Sea-Breeze Woven Rattan and Palm-Timber Hammock Daybed',
    lore:
      '八岛采珠人午后避暑歇脚的低矮悬空藤编凉榻。两端以白珊瑚石墩与椰木立柱承托微弧阶梯凉席，配露兜树叶编织凉枕与海龟纹床屏，透气清爽。',
    functionalSlotType: 'bed_rest',
    footprintW: 1,
    footprintD: 3,
    heightM: 0.864,
    voxelSizeMeters: 0.018,
    purchaseCostGp: 36,
    declaredPrimitives: 36,
    declaredVertices: 4188,
    actionId: 'rest_on_daybed',
    approachPos: { x: 0.75, z: 0.0 },
    contactPos: { x: 0.0, y: 0.35, z: 0.0 },
    sharedMaterialKeys: [
      PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
      PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
    ],
    tags: ['culture_pelagic_eight_isles', 'furnishing', 'bed_rest', 'rattan_hammock', 'palm_wood'],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.352, y: 0, z: -0.992 }),
      max: Object.freeze({ x: 0.352, y: 0.864, z: 0.992 }),
    }),
    contributionSpec: {
      comfortScoreDelta: 8,
      displaySlotCapacity: 0,
      storageSlotCapacity: 0,
      customerSeatCapacity: 1,
      lightRadiusM: 0,
    },
    voxelPalette: {
      primaryHex: 0x6b4e35,
      secondaryHex: 0xd4cfc2,
      accentHex: 0xc9b386,
      emissiveHex: 0x4f7868,
    },
  }),
];
export const PELAGIC_FURNISHING_ENTRIES = Object.freeze(_w26d_raw_pelagic_furnishing.map((e) => {
  if (e.id !== 'c3_pi_furn_woven_rattan_hammock_daybed') return e;
  return Object.freeze({
    ...e,
    voxelSizeMeters: 0.018,
    atomicSpec: Object.freeze({
      schemaVersion: 1,
      entryId: e.id,
      slotType: 'bed_rest',
      supportPlaneY: 0,
      seatSurfaceY: 0.34,
      ports: Object.freeze([
        Object.freeze({ id: 'rest_approach_east', role: 'bed_rest', position: Object.freeze([0.75, 0, 0]) }),
      ]),
    }),
    buildVisual: _w26dBuildHammockDaybed,
    build: _w26dBuildHammockDaybed,
  });
}));

export { IDENTITY_QUAT, UNIT_SCALE, makeIconRecipe, makeSocketTransform };
