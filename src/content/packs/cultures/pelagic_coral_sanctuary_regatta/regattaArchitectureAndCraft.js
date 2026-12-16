/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/regattaArchitectureAndCraft.js
 * Archipelago Regatta Boathall & Tidal Pearl-Carving Workshop Buildings (2, ArchitecturalMassingAndDecayBase)
 * and Shell-Inlay Craft Furnishings (2, PlaceableInteriorFurnishingBase)
 * for Track C Subagent C4-10 (`cultures/pelagic_coral_sanctuary_regatta`).
 */

import {
  ARCHITECTURAL_CONDITION_GRADES,
  ARCHITECTURAL_MASSING_TOPOLOGIES,
  ArchitecturalMassingAndDecayBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  REGATTA_MATERIAL_KEYS,
  buildRegattaVisual,
  getRegattaBlueprintMetrics,
} from './regattaVoxelMesher.js';

const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

export function makeRegattaIconRecipe(id) {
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

export function makeRegattaSocketTransform(
  socketId,
  parentBoneId,
  x,
  y,
  z,
  qx = 0,
  qy = 0,
  qz = 0,
  qw = 1
) {
  const len = Math.hypot(qx, qy, qz, qw) || 1;
  const nx = qx / len;
  const ny = qy / len;
  const nz = qz / len;
  const nw = qw / len;
  const x2 = nx + nx;
  const y2 = ny + ny;
  const z2 = nz + nz;
  const xx = nx * x2;
  const xy = nx * y2;
  const xz = nx * z2;
  const yy = ny * y2;
  const yz = ny * z2;
  const zz = nz * z2;
  const wx = nw * x2;
  const wy = nw * y2;
  const wz = nw * z2;
  const localMatrix = Object.freeze([
    +(1 - (yy + zz)).toFixed(8),
    +(xy + wz).toFixed(8),
    +(xz - wy).toFixed(8),
    0,
    +(xy - wz).toFixed(8),
    +(1 - (xx + zz)).toFixed(8),
    +(yz + wx).toFixed(8),
    0,
    +(xz + wy).toFixed(8),
    +(yz - wx).toFixed(8),
    +(1 - (xx + yy)).toFixed(8),
    0,
    +x.toFixed(6),
    +y.toFixed(6),
    +z.toFixed(6),
    1,
  ]);
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: +x.toFixed(6), y: +y.toFixed(6), z: +z.toFixed(6) }),
    rotation: Object.freeze({
      x: +nx.toFixed(8),
      y: +ny.toFixed(8),
      z: +nz.toFixed(8),
      w: +nw.toFixed(8),
    }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix,
  });
}

/* ============================================================================
 * 1. Two Regatta Boathall & Pearl Workshop Buildings (ArchitecturalMassingAndDecayBase)
 *    allowSubmergedBelowZero: true | bounds.min.y = -2.4 | doorClearWidthM >= 1.35 | 6-BFS 0 floating
 * ========================================================================== */

function createRegattaBuildingEntry(spec) {
  const iconRecipe = makeRegattaIconRecipe(spec.id);
  const budgetCap = ASSET_BUDGETS.building;
  const metrics = getRegattaBlueprintMetrics(spec.id);

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: metrics.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: metrics.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: metrics.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.BASALT_CORAL_MASONRY,
      REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
    ]),
    instanced: false,
    voxelSizeMeters: metrics.voxelSizeMeters,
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
    bounds: metrics.bounds,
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
        voxelSize: metrics.voxelSizeMeters,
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
      return buildRegattaVisual(entry, ctx);
    },
  });

  return entry;
}

export const REGATTA_BUILDING_ENTRIES = Object.freeze([
  // 1A. c4_pi_bld_canoehouse_outrigger_boathall (T_junction)
  createRegattaBuildingEntry({
    id: 'c4_pi_bld_canoehouse_outrigger_boathall',
    name: '八岛漂流巨木图腾竞舟大船棚',
    nameEn: 'Eight-Isles Driftwood Totem Regatta Outrigger Boathall',
    lore:
      '八秘岛乘风竞舟节期间停放与彩绘双舷外竞速轻舟的 T 型巨木礼仪大船棚。底部以抗潮火山玄武岩与白珊瑚条石下筑 -2.4 米防悬空滑道斜基，正面设 2.0 米宽敞推舟大门，高耸纵深主脊昂起舟首龙骨飞檐并镶嵌巨型砗磲护航徽记。',
    buildingRole: 'regatta_outrigger_boathall',
    massingTopology: ARCHITECTURAL_MASSING_TOPOLOGIES.T_JUNCTION,
    stories: 1,
    primaryWidthM: 6.8,
    primaryDepthM: 6.2,
    primaryWallHeightM: 3.4,
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.6,
    declaredPrimitives: 22,
    declaredVertices: 596,
    tags: [
      'culture_pelagic_regatta',
      'building',
      'T_junction',
      'canoehouse_boathall',
      'driftwood_totem',
      'greyharbor_south',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: -2.4, z: -3.4 }),
      max: Object.freeze({ x: 3.4, y: 5.0, z: 2.8 }),
    }),
    floors: [
      Object.freeze({
        id: 1,
        domainId: 0,
        floorId: 0,
        ownerId: 401,
        bottomY: -2.4,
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
        id: 'col_c4_pi_boathall_plinth',
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: 'c4_pi_bld_canoehouse_outrigger_boathall',
        floorId: 0,
        revision: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: -3.2, y: -2.4, z: -3.2 }),
          max: Object.freeze({ x: 3.2, y: 0.0, z: 2.8 }),
        }),
      }),
      Object.freeze({
        id: 'col_c4_pi_boathall_rear_nave_wall',
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: 'c4_pi_bld_canoehouse_outrigger_boathall',
        floorId: 0,
        revision: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: -1.6, y: 0.0, z: -3.0 }),
          max: Object.freeze({ x: 1.6, y: 3.2, z: -2.6 }),
        }),
      }),
    ],
    portals: [
      Object.freeze({
        id: 'portal_c4_pi_boathall_slipway_gate',
        fromRoom: 0,
        toRoom: 1,
        center: Object.freeze({ x: 0.0, y: 1.3, z: 1.6 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        width: 2.0,
        height: 2.6,
        thresholdY: 0.0,
        doorState: 'open',
      }),
    ],
    diegeticAnchors: [
      {
        anchorId: 'c4_pi_boathall_rigging_bench',
        anchorType: 'smithing_anvil',
        labelZh: '竞舟桅帆彩绘修整架',
        localOffset: { x: 0.0, y: 0.0, z: -1.8 },
        yawRad: 0.0,
        linkedInteraction: 'artisan_anvil_station',
      },
      {
        anchorId: 'c4_pi_boathall_regatta_roster',
        anchorType: 'lease_signboard',
        labelZh: '乘风竞舟节报名木榜',
        localOffset: { x: -1.6, y: 0.0, z: 2.1 },
        yawRad: 0.0,
        linkedInteraction: 'premises_lease_plaque',
      },
    ],
  }),

  // 1B. c4_pi_bld_basalt_tidal_pearl_workshop (jettied_upper)
  createRegattaBuildingEntry({
    id: 'c4_pi_bld_basalt_tidal_pearl_workshop',
    name: '火山玄武岩潮汐贝雕珍珠坊',
    nameEn: 'Volcanic Basalt Tidal Shell-Carving and Pearl Workshop',
    lore:
      '群岛砗磲与珍珠母贝名匠坐镇的上挑楼阁式两层工坊。首层以厚重火山玄武岩砌筑带潮汐磨珠水槽的阴凉石室（地基深扎 -2.4 米），二层以漂流硬木挑梁向外悬挑出采光镶嵌画廊，侧配外挂石梯与椰棕陡坡屋顶。',
    buildingRole: 'tidal_pearl_carving_workshop',
    massingTopology: ARCHITECTURAL_MASSING_TOPOLOGIES.JETTIED_UPPER,
    stories: 2,
    primaryWidthM: 5.8,
    primaryDepthM: 4.2,
    primaryWallHeightM: 5.2,
    doorClearWidthM: 1.6,
    doorClearHeightM: 2.4,
    declaredPrimitives: 23,
    declaredVertices: 500,
    tags: [
      'culture_pelagic_regatta',
      'building',
      'jettied_upper',
      'pearl_workshop',
      'basalt_masonry',
      'greyharbor_south',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.8, y: -2.4, z: -2.2 }),
      max: Object.freeze({ x: 3.2, y: 6.6, z: 2.0 }),
    }),
    floors: [
      Object.freeze({
        id: 1,
        domainId: 0,
        floorId: 0,
        ownerId: 402,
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
        ownerId: 402,
        bottomY: 2.8,
        topY: 3.2,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17,
        revision: 1,
      }),
    ],
    colliders: [
      Object.freeze({
        id: 'col_c4_pi_workshop_plinth',
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: 'c4_pi_bld_basalt_tidal_pearl_workshop',
        floorId: 0,
        revision: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: -2.6, y: -2.4, z: -2.0 }),
          max: Object.freeze({ x: 3.0, y: 0.0, z: 2.0 }),
        }),
      }),
      Object.freeze({
        id: 'col_c4_pi_workshop_rear_wall',
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: 'c4_pi_bld_basalt_tidal_pearl_workshop',
        floorId: 0,
        revision: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: -2.2, y: 0.0, z: -1.8 }),
          max: Object.freeze({ x: 2.2, y: 2.8, z: -1.4 }),
        }),
      }),
    ],
    portals: [
      Object.freeze({
        id: 'portal_c4_pi_workshop_ground_entry',
        fromRoom: 0,
        toRoom: 1,
        center: Object.freeze({ x: 0.0, y: 1.2, z: 1.2 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        width: 1.6,
        height: 2.4,
        thresholdY: 0.0,
        doorState: 'open',
      }),
    ],
    diegeticAnchors: [
      {
        anchorId: 'c4_pi_workshop_pearl_counter',
        anchorType: 'counter',
        labelZh: '砗磲珠饰展销柜台',
        localOffset: { x: 0.4, y: 0.0, z: 0.3 },
        yawRad: 0.0,
        linkedInteraction: 'shop_or_inn_counter',
      },
      {
        anchorId: 'c4_pi_workshop_upper_inlay_desk',
        anchorType: 'smithing_anvil',
        labelZh: '二楼母贝精雕镶嵌席',
        localOffset: { x: -0.4, y: 3.2, z: 0.2 },
        yawRad: 0.0,
        linkedInteraction: 'artisan_anvil_station',
      },
    ],
  }),
]);

/* ============================================================================
 * 2. Two Shell-Carving Workshop Furnishings (PlaceableInteriorFurnishingBase)
 *    bounds.min.y = 0 | complete furnishingMeta & interactionSockets
 * ========================================================================== */

function createRegattaFurnishingEntry(spec) {
  const iconRecipe = makeRegattaIconRecipe(spec.id);
  const budgetCap = ASSET_BUDGETS.furnishing;
  const metrics = getRegattaBlueprintMetrics(spec.id);

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_solid`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: metrics.bounds,
    }),
  ]);

  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `sock_${spec.id}_primary`,
      entityId: spec.id,
      floorId: 0,
      actionId: spec.actionId,
      approachLocal: makeRegattaSocketTransform(
        `sock_${spec.id}_approach`,
        'root',
        spec.approachPos.x,
        0,
        spec.approachPos.z
      ),
      contactLocal: makeRegattaSocketTransform(
        `sock_${spec.id}_contact`,
        'root',
        spec.contactPos.x,
        spec.contactPos.y,
        spec.contactPos.z
      ),
      exitLocal: makeRegattaSocketTransform(
        `sock_${spec.id}_exit`,
        'root',
        spec.approachPos.x,
        0,
        spec.approachPos.z
      ),
      actorAnchor: 'root',
      approachRadius: 0.85,
      facingTolerance: 0.55,
      alignDuration: 0.24,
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
    requiresFrontAccessClearance: spec.requiresFrontAccessClearance,
    colliders,
    interactionSockets,
    contributionSpec: Object.freeze({ ...spec.contributionSpec }),
    iconRecipe,
  });

  const budget = Object.freeze({
    category: 'furnishing',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: metrics.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: metrics.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: metrics.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...spec.sharedMaterialKeys]),
    instanced: false,
    voxelSizeMeters: metrics.voxelSizeMeters,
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
    bounds: metrics.bounds,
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
        voxelSize: metrics.voxelSizeMeters,
        purchaseCostGp: spec.purchaseCostGp,
        requiresFrontAccessClearance: spec.requiresFrontAccessClearance,
        contributionSpec: spec.contributionSpec,
        voxelPalette: spec.voxelPalette,
      });
    },
    buildVisual(ctx = {}) {
      return buildRegattaVisual(entry, ctx);
    },
  });

  return entry;
}

export const REGATTA_FURNISHING_ENTRIES = Object.freeze([
  // 2A. c4_pi_furn_mother_of_pearl_inlay_bench (workbench_anvil, 2x1)
  createRegattaFurnishingEntry({
    id: 'c4_pi_furn_mother_of_pearl_inlay_bench',
    name: '珍珠母贝与黑曜石镶嵌手工台',
    nameEn: 'Mother-of-Pearl and Obsidian Craft Inlay Workbench',
    lore:
      '八岛贝雕匠师专用的双格相思木玄武岩脚工作台。台面设珊瑚细砂水磨石钵、母贝镶嵌垫板与黑曜石微雕凿架，可供工匠雇员或玩家打磨海岛护符与乐器镶饰。',
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.25,
    purchaseCostGp: 48,
    requiresFrontAccessClearance: true,
    declaredPrimitives: 9,
    declaredVertices: 236,
    actionId: 'craft_shell_inlay_workbench',
    approachPos: { x: 0.0, z: 0.76 },
    contactPos: { x: 0.0, y: 0.0, z: 0.5 },
    sharedMaterialKeys: [
      REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
      REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
    ],
    tags: [
      'culture_pelagic_regatta',
      'furnishing',
      'workbench_anvil',
      'pearl_inlay_bench',
      'obsidian_tools',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.75, y: 0, z: -0.35 }),
      max: Object.freeze({ x: 0.75, y: 1.25, z: 0.35 }),
    }),
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 1,
      storageSlotCapacity: 2,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    voxelPalette: {
      primaryHex: 0x734f34,
      secondaryHex: 0x3b3f4a,
      accentHex: 0xe6f5f0,
      emissiveHex: 0x232630,
    },
  }),

  // 2B. c4_pi_furn_giant_clam_pearl_lamp_pedestal (lighting, 1x1)
  createRegattaFurnishingEntry({
    id: 'c4_pi_furn_giant_clam_pearl_lamp_pedestal',
    name: '巨型砗磲贝壳夜明珠柔和灯座',
    nameEn: 'Giant-Clam Shell Night-Pearl Soft Lamp Pedestal',
    lore:
      '以阶梯雕琢玄武岩石柱托举天然巨型砗磲双壳的室内照明陈设。微启的洁白扇棱上壳柔和反射中央海渊夜明珠的暖碧柔光，无烟防潮，照亮海岛长屋夜色。',
    functionalSlotType: 'lighting',
    footprintW: 1,
    footprintD: 1,
    heightM: 1.15,
    purchaseCostGp: 54,
    requiresFrontAccessClearance: true,
    declaredPrimitives: 13,
    declaredVertices: 316,
    actionId: 'adjust_clam_pearl_lamp_shutter',
    approachPos: { x: 0.0, z: 0.68 },
    contactPos: { x: 0.0, y: 0.0, z: 0.45 },
    sharedMaterialKeys: [
      REGATTA_MATERIAL_KEYS.BASALT_CORAL_MASONRY,
      REGATTA_MATERIAL_KEYS.PEARL_LAGOON_EMISSIVE,
    ],
    tags: [
      'culture_pelagic_regatta',
      'furnishing',
      'lighting',
      'giant_clam_lamp',
      'night_pearl',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.35, y: 0, z: -0.3 }),
      max: Object.freeze({ x: 0.35, y: 1.15, z: 0.3 }),
    }),
    contributionSpec: {
      comfortScoreDelta: 6,
      displaySlotCapacity: 0,
      storageSlotCapacity: 0,
      customerSeatCapacity: 0,
      lightRadiusM: 6.5,
    },
    voxelPalette: {
      primaryHex: 0xebe6da,
      secondaryHex: 0x3d424d,
      accentHex: 0x99f6e4,
      emissiveHex: 0xfef3c7,
    },
  }),
]);
