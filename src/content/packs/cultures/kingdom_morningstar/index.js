/**
 * @file src/content/packs/cultures/kingdom_morningstar/index.js
 * Track C Carbon Subagent C3-01: Morningstar Crown Lands Cultural Theme Asset Pack
 * (`pack_c3_culture_kingdom_morningstar`).
 *
 * Exports 12 multi-category cultural micro-voxel assets (buildings, furnishings,
 * ceremonial garments, weapon & musical instrument, royal cuisine & tableware,
 * A-rank royal signet relic, and 3-stage branching autonomy charter quest).
 */

import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  QuestChainGraphBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  MORNINGSTAR_PALETTE,
  buildCultureVoxelHandle,
  sculptAbbeyChimePsaltery,
  sculptAbbeyMeadCarafe,
  sculptAbbeyMeaderyCloister,
  sculptChancellorSurcoat,
  sculptFirstKingSignet,
  sculptGriffinChanceryManor,
  sculptGriffinCoronet,
  sculptRoyalSealOakDesk,
  sculptStainedHeraldicHearth,
  sculptSunbladeClaymore,
  sculptVenisonWellington,
  sculptWheatwindCharterCasket,
} from './voxelCultureEngine.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgradeMorningstarEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './at4_p2_c3_ms_furn_royal_seal_oak_high_desk.js';
import * as _p3Mod0 from './p3w_inst_abbey_chime_psaltery.js';
import * as _p3Mod1 from './p3w_wep_sunblade_ceremonial_claymore.js';
import * as _p3s2Mod0 from './p3b_c3_ms_bld_abbey_meadery_cloister.js';
import * as _p3s2Mod1 from './p3b_c3_ms_bld_griffin_chancery_manor.js';
import * as _p45Mod0 from './p5d_gilded_venison_wellington.js';
import * as _p45Mod1 from './p5d_spiced_abbey_mead_carafe.js';
import * as _p45Mod2 from './p5f_stained_heraldic_hearth.js';
import * as _p45Mod3 from './p5r_first_king_sun_signet.js';
import * as _p6aMod0 from './p6a_c3_ms_quest_charter_of_wheatwind_valley.js';

const POLITY_ID = 'kingdom_morningstar';
const PACK_DOMAIN = 'cultures';

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeIconRecipe(id, azimuthDeg = 38, elevationDeg = 30) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });
}

function makeAabbCollider(ownerId, suffix, min, max, floorId = 0) {
  return Object.freeze({
    id: `${ownerId}_col_${suffix}`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId,
    floorId,
    revision: 1,
    bounds: Object.freeze({
      min: Object.freeze({ ...min }),
      max: Object.freeze({ ...max }),
    }),
  });
}

function makeSocketTransform(
  socketId,
  parentBoneId,
  pos,
  inheritScale = false,
  rot = IDENTITY_QUAT
) {
  const qx = rot?.x ?? 0;
  const qy = rot?.y ?? 0;
  const qz = rot?.z ?? 0;
  const qw = rot?.w ?? 1;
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
  const px = +(pos.x ?? 0).toFixed(6);
  const py = +(pos.y ?? 0).toFixed(6);
  const pz = +(pos.z ?? 0).toFixed(6);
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
    px,
    py,
    pz,
    1,
  ]);
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Object.freeze({
      x: +nx.toFixed(8),
      y: +ny.toFixed(8),
      z: +nz.toFixed(8),
      w: +nw.toFixed(8),
    }),
    scale: UNIT_SCALE,
    inheritScale,
    localMatrix,
  });
}

function makeInteractionSocket(entityId, suffix, actionId, approachZ, contactZ, actorAnchor = 'root') {
  return Object.freeze({
    id: `${entityId}_sock_${suffix}`,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: makeSocketTransform(`${suffix}_approach`, 'root', { x: 0, y: 0, z: approachZ }),
    contactLocal: makeSocketTransform(`${suffix}_contact`, 'root', { x: 0, y: 0, z: contactZ }),
    exitLocal: makeSocketTransform(`${suffix}_exit`, 'root', { x: 0, y: 0, z: approachZ + 0.25 }),
    actorAnchor,
    approachRadius: 1.2,
    facingTolerance: 0.55,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

/* ============================================================================
 * 1 & 2. Cultural Buildings (`ArchitecturalMassingAndDecayBase`, category: 'building')
 * ========================================================================== */

const ENTRY_BLD_CHANCERY = (() => {
  const id = 'c3_ms_bld_griffin_chancery_manor';
  const grid = Object.freeze({ sx: 60, sy: 86, sz: 54, voxelSizeMeters: 0.12, originY: -2.4 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'plinth', { x: -3.8, y: -2.4, z: -3.2 }, { x: 4.8, y: 0.0, z: 3.8 }, 0),
    makeAabbCollider(id, 'rear_hall', { x: -3.8, y: 0.0, z: -3.2 }, { x: 4.8, y: 3.0, z: 2.2 }, 0),
    makeAabbCollider(id, 'front_left_pier', { x: -3.8, y: 0.0, z: 2.2 }, { x: -0.8, y: 3.0, z: 3.2 }, 0),
    makeAabbCollider(id, 'front_right_pier', { x: 0.8, y: 0.0, z: 2.2 }, { x: 4.8, y: 3.0, z: 3.2 }, 0),
    makeAabbCollider(id, 'door_lintel', { x: -0.8, y: 2.4, z: 2.2 }, { x: 0.8, y: 3.0, z: 3.2 }, 0),
    makeAabbCollider(id, 'jettied_upper', { x: -3.8, y: 3.0, z: -3.2 }, { x: 4.8, y: 9.2, z: 3.8 }, 1),
  ]);
  const floors = Object.freeze([
    Object.freeze({
      id: 101,
      domainId: 0,
      floorId: 0,
      ownerId: 101,
      bottomY: -0.2,
      topY: 0.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 1,
      revision: 1,
    }),
    Object.freeze({
      id: 102,
      domainId: 0,
      floorId: 1,
      ownerId: 101,
      bottomY: 3.0,
      topY: 3.2,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);
  const portals = Object.freeze([
    Object.freeze({
      id: `${id}_portal_front_arch`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: 1.2, z: 2.6 }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: 1.6,
      height: 2.4,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  return Object.freeze({
    id,
    name: '晨星狮鹫枢密半木挑楼官邸',
    nameEn: 'Morningstar Griffin Chancery Jettied Manor',
    lore: '暖白切角灰岩拱门承托悬挑深橡木雕花二层议事厅，风化青灰板岩陡坡顶悬挂狮鹫王冠金线纹章。',
    category: 'building',
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: Object.freeze(['culture', 'morningstar', 'building', 'jettied_upper', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.18, y: -2.4, z: -2.82 }),
      max: Object.freeze({ x: 3.18, y: 7.56, z: 2.82 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'building',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 320,
      declaredPrimitives: 64,
      maxVertices: 24000,
      declaredVertices: 13084,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: Object.freeze([
        'voxel_morningstar_ashlar_shared',
        'voxel_morningstar_slate_oak_shared',
      ]),
      instanced: false,
      voxelSizeMeters: 0.12,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 38, 28),
    buildingMeta: Object.freeze({
      buildingRole: 'civic_chancery_manor',
      polityId: POLITY_ID,
      stories: 2,
      prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
      doorClearWidthM: 1.6,
      doorClearHeightM: 2.4,
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    }),
    createInstance() {
      return new ArchitecturalMassingAndDecayBase({
        id,
        name: '晨星狮鹫枢密半木挑楼官邸',
        nameEn: 'Morningstar Griffin Chancery Jettied Manor',
        lore: '暖白切角灰岩拱门承托悬挑深橡木雕花二层议事厅，风化青灰板岩陡坡顶悬挂狮鹫王冠金线纹章。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'building', 'jettied_upper', POLITY_ID],
        buildingRole: 'civic_chancery_manor',
        massingTopology: 'jettied_upper',
        defaultConditionGrade: 'prosperous_dressed_stone',
        stories: 2,
        voxelSize: 0.20,
        primaryWidthM: 6.8,
        primaryDepthM: 5.6,
        primaryWallHeightM: 6.2,
        foundationSkirtDepthM: 2.4,
        doorSide: '+z',
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'building',
          sharedMaterialKeys: [
            'voxel_morningstar_ashlar_shared',
            'voxel_morningstar_slate_oak_shared',
          ],
          grid,
          sculptFn: sculptGriffinChanceryManor,
        },
        ctx
      );
    },
  });
})();

const ENTRY_BLD_CLOISTER = (() => {
  const id = 'c3_ms_bld_abbey_meadery_cloister';
  const grid = Object.freeze({ sx: 66, sy: 74, sz: 64, voxelSizeMeters: 0.12, originY: -2.4 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'plinth', { x: -4.6, y: -2.4, z: -4.6 }, { x: 4.8, y: 0.0, z: 4.8 }, 0),
    makeAabbCollider(id, 'abbey_nave', { x: -4.6, y: 0.0, z: -4.6 }, { x: 4.8, y: 7.2, z: -1.0 }, 0),
    makeAabbCollider(id, 'cloister_west_wing', { x: -4.6, y: 0.0, z: -1.0 }, { x: -2.4, y: 3.4, z: 4.2 }, 0),
    makeAabbCollider(id, 'cloister_east_wing', { x: 2.4, y: 0.0, z: -1.0 }, { x: 4.8, y: 3.4, z: 4.2 }, 0),
    makeAabbCollider(id, 'gatehouse_left', { x: -2.4, y: 0.0, z: 3.0 }, { x: -0.8, y: 3.0, z: 4.2 }, 0),
    makeAabbCollider(id, 'gatehouse_right', { x: 0.8, y: 0.0, z: 3.0 }, { x: 2.4, y: 3.0, z: 4.2 }, 0),
    makeAabbCollider(id, 'gatehouse_lintel', { x: -0.8, y: 2.0, z: 3.0 }, { x: 0.8, y: 3.0, z: 4.2 }, 0),
  ]);
  const floors = Object.freeze([
    Object.freeze({
      id: 201,
      domainId: 0,
      floorId: 0,
      ownerId: 201,
      bottomY: -0.2,
      topY: 0.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 1,
      revision: 1,
    }),
  ]);
  const portals = Object.freeze([
    Object.freeze({
      id: `${id}_portal_cloister_gate`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: 1.0, z: 3.4 }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: 1.6,
      height: 2.0,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  return Object.freeze({
    id,
    name: '金穗修道院蜂蜜酿酒回廊坊',
    nameEn: 'Golden-Ear Abbey Meadery Cloister',
    lore: '围合式暖白灰岩修道院酿酒坊，中庭设橡木蜜槽与药草苔坪，后殿高耸青灰板岩山墙与石砌烟囱。',
    category: 'building',
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: Object.freeze(['culture', 'morningstar', 'building', 'courtyard_compound', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.54, y: -2.4, z: -3.42 }),
      max: Object.freeze({ x: 3.54, y: 6, z: 3.42 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'building',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 320,
      declaredPrimitives: 49,
      maxVertices: 24000,
      declaredVertices: 13348,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: Object.freeze([
        'voxel_morningstar_ashlar_shared',
        'voxel_morningstar_slate_oak_shared',
      ]),
      instanced: false,
      voxelSizeMeters: 0.12,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 40, 30),
    buildingMeta: Object.freeze({
      buildingRole: 'abbey_meadery_cloister',
      polityId: POLITY_ID,
      stories: 2,
      prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
      doorClearWidthM: 1.6,
      doorClearHeightM: 2.0,
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    }),
    createInstance() {
      return new ArchitecturalMassingAndDecayBase({
        id,
        name: '金穗修道院蜂蜜酿酒回廊坊',
        nameEn: 'Golden-Ear Abbey Meadery Cloister',
        lore: '围合式暖白灰岩修道院酿酒坊，中庭设橡木蜜槽与药草苔坪，后殿高耸青灰板岩山墙与石砌烟囱。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'building', 'courtyard_compound', POLITY_ID],
        buildingRole: 'abbey_meadery_cloister',
        massingTopology: 'courtyard_compound',
        defaultConditionGrade: 'weathered_commoner',
        stories: 2,
        voxelSize: 0.20,
        primaryWidthM: 8.4,
        primaryDepthM: 8.2,
        primaryWallHeightM: 5.6,
        foundationSkirtDepthM: 2.4,
        doorSide: '+z',
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'building',
          sharedMaterialKeys: [
            'voxel_morningstar_ashlar_shared',
            'voxel_morningstar_slate_oak_shared',
          ],
          grid,
          sculptFn: sculptAbbeyMeaderyCloister,
        },
        ctx
      );
    },
  });
})();

/* ============================================================================
 * 3 & 4. Interior Furnishings (`PlaceableInteriorFurnishingBase`, category: 'furnishing')
 * ========================================================================== */

const ENTRY_FURN_HIGH_DESK = (() => {
  const id = 'c3_ms_furn_royal_seal_oak_high_desk';
  const grid = Object.freeze({ sx: 68, sy: 42, sz: 28, voxelSizeMeters: 0.032, originY: 0 });
  const iconRecipe = makeIconRecipe(id, 36, 28);
  const colliders = Object.freeze([
    makeAabbCollider(id, 'desk_body', { x: -1.08, y: 0, z: -0.38 }, { x: 1.08, y: 1.25, z: 0.38 }, 0),
  ]);
  const interactionSockets = Object.freeze([
    makeInteractionSocket(id, 'patron_front', 'petition_counter', 0.88, 0.52),
  ]);
  const contributionSpec = Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 3,
    storageSlotCapacity: 6,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  });

  return Object.freeze({
    id,
    name: '王冠火漆雕花橡木签押高案',
    nameEn: 'Royal Seal Carved Oak Chancery High Desk',
    lore: '深色陈年橡木精雕而成的枢密签押高案，正面镶蓝底金线狮鹫纹章板，案面陈列羊皮宪章与绯红火漆铜印。',
    category: 'furnishing',
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze(['culture', 'morningstar', 'furnishing', 'counter', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.04, y: 0, z: -0.368 }),
      max: Object.freeze({ x: 1.04, y: 1.28, z: 0.368 }),
    }),
    colliders,
    interactionSockets,
    budget: Object.freeze({
      category: 'furnishing',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 96,
      declaredPrimitives: 49,
      maxVertices: 4800,
      declaredVertices: 4144,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_furnishing_shared']),
      instanced: false,
      voxelSizeMeters: 0.032,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe,
    furnishingMeta: Object.freeze({
      functionalSlotType: 'counter',
      footprintW: 3,
      footprintD: 1,
      heightM: 1.25,
      requiresFrontAccessClearance: true,
      colliders,
      interactionSockets,
      contributionSpec,
      iconRecipe,
    }),
    createInstance() {
      return new PlaceableInteriorFurnishingBase({
        id,
        name: '王冠火漆雕花橡木签押高案',
        nameEn: 'Royal Seal Carved Oak Chancery High Desk',
        lore: '深色陈年橡木精雕而成的枢密签押高案，正面镶蓝底金线狮鹫纹章板，案面陈列羊皮宪章与绯红火漆铜印。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'furnishing', 'counter', POLITY_ID],
        functionalSlotType: 'counter',
        footprintW: 3,
        footprintD: 1,
        heightM: 1.25,
        voxelSize: 0.05,
        purchaseCostGp: 42,
        requiresFrontAccessClearance: true,
        contributionSpec,
        voxelPalette: {
          primaryHex: MORNINGSTAR_PALETTE.carvedOak,
          secondaryHex: MORNINGSTAR_PALETTE.darkOak,
          accentHex: MORNINGSTAR_PALETTE.griffinGold,
          emissiveHex: MORNINGSTAR_PALETTE.crimsonSeal,
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'furnishing',
          sharedMaterialKeys: ['voxel_morningstar_furnishing_shared'],
          grid,
          sculptFn: sculptRoyalSealOakDesk,
        },
        ctx
      );
    },
  });
})();

const ENTRY_FURN_HEARTH = (() => {
  const id = 'c3_ms_furn_stained_heraldic_hearth';
  const grid = Object.freeze({ sx: 44, sy: 62, sz: 36, voxelSizeMeters: 0.038, originY: 0 });
  const iconRecipe = makeIconRecipe(id, 34, 26);
  const colliders = Object.freeze([
    makeAabbCollider(id, 'hearth_masonry', { x: -0.78, y: 0, z: -0.60 }, { x: 0.78, y: 2.25, z: 0.60 }, 0),
  ]);
  const interactionSockets = Object.freeze([
    makeInteractionSocket(id, 'cook_front', 'hearth_cook_and_warm', 0.95, 0.62),
  ]);
  const contributionSpec = Object.freeze({
    comfortScoreDelta: 8,
    displaySlotCapacity: 1,
    storageSlotCapacity: 0,
    customerSeatCapacity: 0,
    lightRadiusM: 7.5,
  });

  return Object.freeze({
    id,
    name: '狮鹫彩窗切石暖炉壁炉',
    nameEn: 'Griffin Heraldic Dressed-Stone Hearth',
    lore: '暖白切角灰岩砌筑的王都厅堂壁炉，横架深橡木雕梁壁炉台，烟道正面嵌有皇家蓝金狮鹫彩绘纹章。',
    category: 'furnishing',
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze(['culture', 'morningstar', 'furnishing', 'cooking_hearth', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.779, y: 0, z: -0.551 }),
      max: Object.freeze({ x: 0.779, y: 2.28, z: 0.551 }),
    }),
    colliders,
    interactionSockets,
    budget: Object.freeze({
      category: 'furnishing',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 96,
      declaredPrimitives: 24,
      maxVertices: 4800,
      declaredVertices: 2748,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_furnishing_shared']),
      instanced: false,
      voxelSizeMeters: 0.038,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe,
    furnishingMeta: Object.freeze({
      functionalSlotType: 'cooking_hearth',
      footprintW: 2,
      footprintD: 2,
      heightM: 2.25,
      requiresFrontAccessClearance: true,
      colliders,
      interactionSockets,
      contributionSpec,
      iconRecipe,
    }),
    createInstance() {
      return new PlaceableInteriorFurnishingBase({
        id,
        name: '狮鹫彩窗切石暖炉壁炉',
        nameEn: 'Griffin Heraldic Dressed-Stone Hearth',
        lore: '暖白切角灰岩砌筑的王都厅堂壁炉，横架深橡木雕梁壁炉台，烟道正面嵌有皇家蓝金狮鹫彩绘纹章。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'furnishing', 'cooking_hearth', POLITY_ID],
        functionalSlotType: 'cooking_hearth',
        footprintW: 2,
        footprintD: 2,
        heightM: 2.25,
        voxelSize: 0.05,
        purchaseCostGp: 68,
        requiresFrontAccessClearance: true,
        contributionSpec,
        voxelPalette: {
          primaryHex: MORNINGSTAR_PALETTE.ashlarLight,
          secondaryHex: MORNINGSTAR_PALETTE.darkOak,
          accentHex: MORNINGSTAR_PALETTE.royalAzure,
          emissiveHex: MORNINGSTAR_PALETTE.warmEmber,
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'furnishing',
          sharedMaterialKeys: ['voxel_morningstar_furnishing_shared'],
          grid,
          sculptFn: sculptStainedHeraldicHearth,
        },
        ctx
      );
    },
  });
})();

/* ============================================================================
 * 5 & 6. Cultural Garments (`IsekaiRelicAndGuildArtifactBase`, category: 'garment')
 * ========================================================================== */

const ENTRY_GARMENT_SURCOAT = (() => {
  const id = 'c3_ms_garment_suncrest_chancellor_surcoat';
  const grid = Object.freeze({ sx: 22, sy: 34, sz: 18, voxelSizeMeters: 0.024, originY: 0 });
  const iconRecipe = makeIconRecipe(id, 32, 22);
  const colliders = Object.freeze([
    makeAabbCollider(id, 'surcoat_stand', { x: -0.40, y: 0, z: -0.24 }, { x: 0.40, y: 1.10, z: 0.24 }, 0),
  ]);

  return Object.freeze({
    id,
    name: '晨曦金穗礼仪罩袍',
    nameEn: 'Suncrest Golden-Ear Chancellor Surcoat',
    lore: '晨星枢密院典礼官出席宪章宣读时披挂的双色金线刺绣罩袍，胸前织有破晓麦穗与翼狮王冠纹样。',
    category: 'garment',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(['culture', 'morningstar', 'garment', 'upper_outfit', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.18, y: 0, z: -0.096 }),
      max: Object.freeze({ x: 0.18, y: 0.72, z: 0.096 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'garment',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 84,
      declaredPrimitives: 12,
      maxVertices: 4200,
      declaredVertices: 1516,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_garment_shared']),
      instanced: false,
      voxelSizeMeters: 0.024,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe,
    garmentMeta: Object.freeze({
      slot: 'upper_outfit',
      shellLayer: 3,
      shellOffsetMeters: 0.036,
      bodyMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
      preserveMask: Object.freeze(['NECK', 'HAND_L', 'HAND_R']),
      requiredBones: Object.freeze([
        'spine',
        'chest',
        'shoulder.L',
        'shoulder.R',
        'upperArm.L',
        'upperArm.R',
      ]),
      clearanceByRegion: Object.freeze({
        CHEST: 0.036,
        BACK: 0.036,
        ABDOMEN: 0.034,
        UPPER_ARM_L: 0.032,
        UPPER_ARM_R: 0.032,
      }),
      incompatibleTags: Object.freeze(['bulky_spiked_pauldron']),
      dyeChannels: Object.freeze({
        primary: true,
        secondary: true,
        hardwareFixed: true,
      }),
      defaultPrimaryDyeId: 'dye_morningstar_royal_azure',
      defaultSecondaryDyeId: 'dye_wheatgold_embroidery',
      collectionId: 'col_morningstar_chancery_regalia',
      acquisitionChannels: Object.freeze(['morningstar_royal_tailor', 'chancery_quest_reward']),
      iconRecipe,
    }),
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name: '晨曦金穗礼仪罩袍',
        nameEn: 'Suncrest Golden-Ear Chancellor Surcoat',
        lore: '晨星枢密院典礼官出席宪章宣读时披挂的双色金线刺绣罩袍，胸前织有破晓麦穗与翼狮王冠纹样。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'garment', 'upper_outfit', POLITY_ID],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'D',
        appraisalDifficultyDc: 11,
        unidentifiedMask: {
          maskedNameZh: '折叠整齐的蓝金纹章礼袍',
          apparentRarity: 'uncommon',
        },
        revealedTrueState: {
          trueNameZh: '晨曦金穗礼仪罩袍',
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: { persuasionBonus: 2, armorBonus: 1 },
          passivePowers: ['courtly_dignity_presence'],
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'garment',
          sharedMaterialKeys: ['voxel_morningstar_garment_shared'],
          grid,
          sculptFn: sculptChancellorSurcoat,
        },
        ctx
      );
    },
  });
})();

const ENTRY_GARMENT_CORONET = (() => {
  const id = 'c3_ms_garment_griffin_coronet_circlet';
  const grid = Object.freeze({ sx: 22, sy: 20, sz: 22, voxelSizeMeters: 0.020, originY: 0 });
  const iconRecipe = makeIconRecipe(id, 36, 30);
  const colliders = Object.freeze([
    makeAabbCollider(id, 'coronet_cushion', { x: -0.26, y: 0, z: -0.26 }, { x: 0.26, y: 0.54, z: 0.26 }, 0),
  ]);

  return Object.freeze({
    id,
    name: '王廷翼狮鎏金礼冠',
    nameEn: 'Royal Court Winged-Griffin Gilded Coronet',
    lore: '以赤金锻打阶梯状翼狮冠叶并镶嵌晨星蓝宝石的王廷礼冠，内衬绯红天鹅绒软垫。',
    category: 'garment',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(['culture', 'morningstar', 'garment', 'headwear_hat', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.13, y: 0, z: -0.12 }),
      max: Object.freeze({ x: 0.13, y: 0.34, z: 0.12 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'garment',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 84,
      declaredPrimitives: 8,
      maxVertices: 4200,
      declaredVertices: 1248,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_garment_shared']),
      instanced: false,
      voxelSizeMeters: 0.02,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe,
    garmentMeta: Object.freeze({
      slot: 'headwear_hat',
      shellLayer: 2,
      shellOffsetMeters: 0.024,
      bodyMask: Object.freeze(['NECK']),
      preserveMask: Object.freeze(['CHEST', 'HAND_L', 'HAND_R']),
      requiredBones: Object.freeze(['neck', 'head']),
      clearanceByRegion: Object.freeze({ NECK: 0.024 }),
      incompatibleTags: Object.freeze(['closed_visor_greathelm']),
      dyeChannels: Object.freeze({
        primary: true,
        secondary: true,
        hardwareFixed: true,
      }),
      defaultPrimaryDyeId: 'dye_morningstar_velvet_crimson',
      defaultSecondaryDyeId: 'dye_suncrest_ivory',
      collectionId: 'col_morningstar_chancery_regalia',
      acquisitionChannels: Object.freeze(['morningstar_royal_jeweler', 'crown_envoy_commendation']),
      iconRecipe,
    }),
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name: '王廷翼狮鎏金礼冠',
        nameEn: 'Royal Court Winged-Griffin Gilded Coronet',
        lore: '以赤金锻打阶梯状翼狮冠叶并镶嵌晨星蓝宝石的王廷礼冠，内衬绯红天鹅绒软垫。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'garment', 'headwear_hat', POLITY_ID],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'C',
        appraisalDifficultyDc: 13,
        unidentifiedMask: {
          maskedNameZh: '天鹅绒托盘上的鎏金冠箍',
          apparentRarity: 'uncommon',
        },
        revealedTrueState: {
          trueNameZh: '王廷翼狮鎏金礼冠',
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: { charismaCheckBonus: 2 },
          passivePowers: ['griffin_heraldic_authority'],
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'garment',
          sharedMaterialKeys: ['voxel_morningstar_garment_shared'],
          grid,
          sculptFn: sculptGriffinCoronet,
        },
        ctx
      );
    },
  });
})();

/* ============================================================================
 * 7 & 8. Ceremonial Weapon & Musical Instrument (`IsekaiRelicAndGuildArtifactBase`, category: 'weapon_tool')
 * ========================================================================== */

const ENTRY_WEP_CLAYMORE = (() => {
  const id = 'c3_ms_wep_sunblade_ceremonial_claymore';
  const grid = Object.freeze({ sx: 24, sy: 80, sz: 16, voxelSizeMeters: 0.018, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'claymore_stand', { x: -0.28, y: 0, z: -0.16 }, { x: 0.28, y: 1.48, z: 0.16 }, 0),
  ]);
  const interactionSockets = Object.freeze([
    makeInteractionSocket(id, 'inspect_wield', 'equip_ceremonial_claymore', 0.65, 0.30, 'hand.R'),
  ]);
  const attachmentProfile = Object.freeze({
    primarySocket: 'grip.R',
    primaryGrip: makeSocketTransform('grip.R', 'hand.R', { x: 0, y: 1.18, z: 0 }, false),
    secondarySocket: 'grip.L',
    secondaryGrip: makeSocketTransform('grip.L', 'hand.L', { x: 0, y: 1.06, z: 0 }, false),
    stowSocket: 'back.high',
    stowGrip: makeSocketTransform('back.high', 'chest', { x: 0, y: 0.85, z: -0.06 }, false),
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze(['HAND_R', 'HAND_L', 'BACK_CENTER']),
  });

  return Object.freeze({
    id,
    name: '破晓圣纹双手礼仪大剑',
    nameEn: 'Dawn Sun-Crested Ceremonial Claymore',
    lore: '剑脊嵌有赤金破晓血槽的晨星近卫双手礼仪大剑，翼狮黄铜护手象征守护麦风河谷的古老王室誓约。',
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(['culture', 'morningstar', 'weapon_tool', 'claymore', 'two_handed', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.171, y: 0, z: -0.081 }),
      max: Object.freeze({ x: 0.171, y: 1.386, z: 0.081 }),
    }),
    colliders,
    interactionSockets,
    gripSockets: Object.freeze([
      attachmentProfile.primaryGrip,
      attachmentProfile.secondaryGrip,
      attachmentProfile.stowGrip,
    ]),
    attachmentProfile,
    budget: Object.freeze({
      category: 'weapon_tool',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 64,
      declaredPrimitives: 8,
      maxVertices: 3000,
      declaredVertices: 1268,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_armament_shared']),
      instanced: false,
      voxelSizeMeters: 0.018,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 34, 24),
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name: '破晓圣纹双手礼仪大剑',
        nameEn: 'Dawn Sun-Crested Ceremonial Claymore',
        lore: '剑脊嵌有赤金破晓血槽的晨星近卫双手礼仪大剑，翼狮黄铜护手象征守护麦风河谷的古老王室誓约。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'weapon_tool', 'claymore', 'two_handed', POLITY_ID],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'C',
        appraisalDifficultyDc: 13,
        unidentifiedMask: {
          maskedNameZh: '金槽翼狮护手双手长剑',
          apparentRarity: 'uncommon',
        },
        revealedTrueState: {
          trueNameZh: '破晓圣纹双手礼仪大剑',
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: {
            enhancementBonus: 2,
            damageDice: '2d6',
            damageType: 'slashing',
            radiantBonusDamage: 2,
          },
          passivePowers: ['dawn_sunblade_gleam'],
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'weapon_tool',
          sharedMaterialKeys: ['voxel_morningstar_armament_shared'],
          grid,
          sculptFn: sculptSunbladeClaymore,
        },
        ctx
      );
    },
  });
})();

const ENTRY_INST_PSALTERY = (() => {
  const id = 'c3_ms_inst_abbey_chime_psaltery';
  const grid = Object.freeze({ sx: 36, sy: 38, sz: 20, voxelSizeMeters: 0.018, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'psaltery_body', { x: -0.32, y: 0, z: -0.16 }, { x: 0.32, y: 0.80, z: 0.16 }, 0),
  ]);
  const interactionSockets = Object.freeze([
    makeInteractionSocket(id, 'play_psaltery', 'perform_abbey_hymn', 0.60, 0.26, 'hand.L'),
  ]);
  const attachmentProfile = Object.freeze({
    primarySocket: 'grip.L',
    primaryGrip: makeSocketTransform('grip.L', 'hand.L', { x: -0.14, y: 0.36, z: 0 }, false),
    secondarySocket: 'grip.R',
    secondaryGrip: makeSocketTransform('grip.R', 'hand.R', { x: 0.14, y: 0.42, z: 0.04 }, false),
    stowSocket: 'back.low',
    stowGrip: makeSocketTransform('back.low', 'pelvis', { x: 0, y: 0.32, z: -0.08 }, false),
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R', 'BACK_LEFT']),
  });

  return Object.freeze({
    id,
    name: '修道院银弦诗琴',
    nameEn: 'Abbey Silver-String Chime Psaltery',
    lore: '金穗修道院唱诗班以云杉共鸣箱与陈年橡木雕制的梯形银弦诗琴，拨奏时音色清越如晨钟回荡。',
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(['culture', 'morningstar', 'instrument', 'psaltery', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.261, y: 0, z: -0.081 }),
      max: Object.freeze({ x: 0.261, y: 0.594, z: 0.081 }),
    }),
    colliders,
    interactionSockets,
    gripSockets: Object.freeze([
      attachmentProfile.primaryGrip,
      attachmentProfile.secondaryGrip,
      attachmentProfile.stowGrip,
    ]),
    attachmentProfile,
    budget: Object.freeze({
      category: 'weapon_tool',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 64,
      declaredPrimitives: 64,
      maxVertices: 3000,
      declaredVertices: 2328,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_armament_shared']),
      instanced: false,
      voxelSizeMeters: 0.018,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 36, 28),
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name: '修道院银弦诗琴',
        nameEn: 'Abbey Silver-String Chime Psaltery',
        lore: '金穗修道院唱诗班以云杉共鸣箱与陈年橡木雕制的梯形银弦诗琴，拨奏时音色清越如晨钟回荡。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'instrument', 'psaltery', POLITY_ID],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'D',
        appraisalDifficultyDc: 11,
        unidentifiedMask: {
          maskedNameZh: '雕花梯形多弦木琴',
          apparentRarity: 'uncommon',
        },
        revealedTrueState: {
          trueNameZh: '修道院银弦诗琴',
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: {
            enhancementBonus: 2,
            spellSaveDcBonus: 1,
            performanceBonus: 2,
          },
          passivePowers: ['cloister_soothing_chime'],
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'weapon_tool',
          sharedMaterialKeys: ['voxel_morningstar_armament_shared'],
          grid,
          sculptFn: sculptAbbeyChimePsaltery,
        },
        ctx
      );
    },
  });
})();

/* ============================================================================
 * 9 & 10. Royal Cuisine & Tableware (`MonsterCulinaryIngredientAndDishBase`, category: 'dish_tableware')
 * ========================================================================== */

const ENTRY_DISH_WELLINGTON = (() => {
  const id = 'c3_ms_dish_gilded_venison_wellington';
  const grid = Object.freeze({ sx: 28, sy: 14, sz: 22, voxelSizeMeters: 0.015, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'platter', { x: -0.26, y: 0, z: -0.20 }, { x: 0.26, y: 0.28, z: 0.20 }, 0),
  ]);

  return Object.freeze({
    id,
    name: '银托盘酥皮松露烤鹿排',
    nameEn: 'Silver-Platter Puff-Pastry Truffle Venison Wellington',
    lore: '以黄油格纹酥皮包裹白垩林地嫩鹿里脊与黑松露蘑菇泥烤制而成的晨星王廷主菜，盛于鎏金边银托盘之上。',
    category: 'dish_tableware',
    domain: PACK_DOMAIN,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: Object.freeze(['culture', 'morningstar', 'dish_tableware', 'dish', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.2025, y: 0, z: -0.1425 }),
      max: Object.freeze({ x: 0.2025, y: 0.12, z: 0.1425 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 9,
      maxVertices: 2400,
      declaredVertices: 1724,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_banquet_shared']),
      instanced: false,
      voxelSizeMeters: 0.015,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 38, 34),
    createInstance() {
      return new MonsterCulinaryIngredientAndDishBase({
        id,
        name: '银托盘酥皮松露烤鹿排',
        nameEn: 'Silver-Platter Puff-Pastry Truffle Venison Wellington',
        lore: '以黄油格纹酥皮包裹白垩林地嫩鹿里脊与黑松露蘑菇泥烤制而成的晨星王廷主菜，盛于鎏金边银托盘之上。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'dish_tableware', 'dish', POLITY_ID],
        entryKind: 'dish',
        prepRequirements: [
          {
            stepId: 'sear_venison_tenderloin',
            method: 'bloodlet',
            labelZh: '快煎锁汁并涂抹松露菌泥裹入酥皮',
            checkSkill: '求生',
            checkDc: 12,
          },
        ],
        cookwareAndHeatSpec: {
          cookwareType: 'stone_oven',
          heatLevel: 'medium_braise',
          cookDurationSec: 18,
          requiredIngredients: [
            { ingredientId: 'ing_chalkwood_venison_loin', qty: 2 },
            { ingredientId: 'ing_oak_black_truffle', qty: 1 },
          ],
          optionalSeasonings: ['morningstar_thyme_butter'],
        },
        nutritionAndBuffs: {
          caloriesKcal: 920,
          satietyRestore: 68,
          hpRestore: 24,
          manaRestore: 10,
          durationMinutes: 45,
          statModifiers: { CON: 1, CHA: 1 },
          wellFedBuffId: 'buff_morningstar_royal_venison',
          wellFedBuffNameZh: '王廷盛宴振奋',
        },
        defaultTastingLineZh: '酥皮金黄焦脆，切开后松露菌香与柔嫩多汁的鹿肉完美交融！',
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'dish_tableware',
          sharedMaterialKeys: ['voxel_morningstar_banquet_shared'],
          grid,
          sculptFn: sculptVenisonWellington,
        },
        ctx
      );
    },
  });
})();

const ENTRY_DISH_MEAD = (() => {
  const id = 'c3_ms_dish_spiced_abbey_mead_carafe';
  const grid = Object.freeze({ sx: 26, sy: 26, sz: 22, voxelSizeMeters: 0.015, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'carafe_tray', { x: -0.22, y: 0, z: -0.18 }, { x: 0.22, y: 0.50, z: 0.18 }, 0),
  ]);

  return Object.freeze({
    id,
    name: '狮鹫锡盖玻璃壶肉桂蜂蜜酒',
    nameEn: 'Griffin Pewter-Lidded Spiced Abbey Mead Carafe',
    lore: '金穗修道院以草甸百花蜜与肉桂丁香陈酿的琥珀蜂蜜酒，盛于狮鹫锡制铰链盖玻璃醒酒壶中。',
    category: 'dish_tableware',
    domain: PACK_DOMAIN,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: Object.freeze(['culture', 'morningstar', 'dish_tableware', 'dish', 'mead', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.1725, y: 0, z: -0.1425 }),
      max: Object.freeze({ x: 0.1725, y: 0.36, z: 0.1425 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 15,
      maxVertices: 2400,
      declaredVertices: 1976,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_banquet_shared']),
      instanced: false,
      voxelSizeMeters: 0.015,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 36, 30),
    createInstance() {
      return new MonsterCulinaryIngredientAndDishBase({
        id,
        name: '狮鹫锡盖玻璃壶肉桂蜂蜜酒',
        nameEn: 'Griffin Pewter-Lidded Spiced Abbey Mead Carafe',
        lore: '金穗修道院以草甸百花蜜与肉桂丁香陈酿的琥珀蜂蜜酒，盛于狮鹫锡制铰链盖玻璃醒酒壶中。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'dish_tableware', 'dish', 'mead', POLITY_ID],
        entryKind: 'dish',
        prepRequirements: [
          {
            stepId: 'steep_cinnamon_clover_mead',
            method: 'parboil',
            labelZh: '温火浸萃肉桂丁香与金穗百花蜜酿',
            checkSkill: '自然',
            checkDc: 10,
          },
        ],
        cookwareAndHeatSpec: {
          cookwareType: 'dwarven_stockpot',
          heatLevel: 'gentle_simmer',
          cookDurationSec: 12,
          requiredIngredients: [
            { ingredientId: 'ing_wheatwind_clover_honey', qty: 2 },
            { ingredientId: 'ing_southport_cinnamon_bark', qty: 1 },
          ],
          optionalSeasonings: ['clove_blossom'],
        },
        nutritionAndBuffs: {
          caloriesKcal: 420,
          satietyRestore: 28,
          hpRestore: 14,
          manaRestore: 22,
          durationMinutes: 40,
          resistancesGranted: ['cold'],
          wellFedBuffId: 'buff_abbey_spiced_mead',
          wellFedBuffNameZh: '修道院暖蜜回甘',
        },
        defaultTastingLineZh: '温热的琥珀蜜酒带着肉桂甜香滑入喉间，寒意顿消！',
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'dish_tableware',
          sharedMaterialKeys: ['voxel_morningstar_banquet_shared'],
          grid,
          sculptFn: sculptAbbeyMeadCarafe,
        },
        ctx
      );
    },
  });
})();

/* ============================================================================
 * 11 & 12. Royal Relic & Cultural Quest (`relic` / `prop`)
 * ========================================================================== */

const ENTRY_RELIC_SIGNET = (() => {
  const id = 'c3_ms_relic_first_king_sun_signet';
  const grid = Object.freeze({ sx: 24, sy: 22, sz: 22, voxelSizeMeters: 0.016, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'reliquary_box', { x: -0.20, y: 0, z: -0.18 }, { x: 0.20, y: 0.42, z: 0.18 }, 0),
  ]);

  return Object.freeze({
    id,
    name: '先王破晓金印戒盒',
    nameEn: 'First King Dawn Sun-Signet Reliquary',
    lore: '晨星开国先王签署初代河谷盟约所用的破晓赤金印戒，安放于深橡木鎏金天鹅绒圣物匣内，须持 A 级冒险铭牌方可奉敕佩用。',
    category: 'relic',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(['culture', 'morningstar', 'relic', 'rank_a', 'royal_signet', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.136, y: 0, z: -0.12 }),
      max: Object.freeze({ x: 0.136, y: 0.32, z: 0.12 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'relic',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 72,
      declaredPrimitives: 14,
      maxVertices: 3600,
      declaredVertices: 940,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_relic_shared']),
      instanced: false,
      voxelSizeMeters: 0.016,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 35, 32),
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name: '先王破晓金印戒盒',
        nameEn: 'First King Dawn Sun-Signet Reliquary',
        lore: '晨星开国先王签署初代河谷盟约所用的破晓赤金印戒，安放于深橡木鎏金天鹅绒圣物匣内，须持 A 级冒险铭牌方可奉敕佩用。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'relic', 'rank_a', 'royal_signet', POLITY_ID],
        artifactCategory: 'unidentified_relic',
        requiredGuildPlateRank: 'A',
        appraisalDifficultyDc: 17,
        unidentifiedMask: {
          maskedNameZh: '封印狮鹫火漆的古旧橡木戒匣',
          maskedLoreZh: '盒盖内侧刻着褪色的古晨星王室箴言，封印处隐约散发温暖破晓辉光。',
          apparentRarity: 'rare',
        },
        revealedTrueState: {
          trueNameZh: '先王破晓金印戒盒',
          trueLoreZh: '开国先王奥蕾利安一世亲佩之破晓金印戒，凡持印者可调阅枢密古卷并获王冠近卫军团礼遇。',
          alignmentAspect: 'ancient_golden_kingdom',
          trueRarity: 'very_rare',
          trueStats: {
            charismaSaveBonus: 2,
            diplomacyAuthorityBonus: 3,
          },
          passivePowers: ['first_king_charter_seal', 'dawnlight_courage_ward'],
          otherworldInscriptionZh: '愿破晓之光永照耕者与守望者之盟。',
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'relic',
          sharedMaterialKeys: ['voxel_morningstar_relic_shared'],
          grid,
          sculptFn: sculptFirstKingSignet,
        },
        ctx
      );
    },
  });
})();

const ENTRY_QUEST_CHARTER = (() => {
  const id = 'c3_ms_quest_charter_of_wheatwind_valley';
  const grid = Object.freeze({ sx: 28, sy: 24, sz: 22, voxelSizeMeters: 0.020, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'charter_casket', { x: -0.34, y: 0, z: -0.26 }, { x: 0.34, y: 0.56, z: 0.26 }, 0),
  ]);
  const interactionSockets = Object.freeze([
    makeInteractionSocket(id, 'read_charter', 'inspect_wheatwind_charter', 0.68, 0.32),
  ]);

  const stages = Object.freeze([
    Object.freeze({
      id: 'stage_1_chancery_audit',
      title: '第一阶段：枢密院残卷勘验',
      objectiveZh: '在晨星狮鹫枢密官邸核查失踪的麦风河谷免税自治宪章抄本与火漆印痕。',
      skillChecks: Object.freeze([
        Object.freeze({ skill: '调查', dc: 13, successNextStage: 'stage_2_abbey_cellar_trace' }),
        Object.freeze({ skill: '历史', dc: 12, successNextStage: 'stage_2_abbey_cellar_trace' }),
      ]),
      nextStageIds: Object.freeze(['stage_2_abbey_cellar_trace']),
    }),
    Object.freeze({
      id: 'stage_2_abbey_cellar_trace',
      title: '第二阶段：修道院酒窖密匣追索',
      objectiveZh: '前往金穗修道院酿酒回廊寻访守窖老修士，或勘破蜜酒桶后的切石暗格取回宪章真本。',
      skillChecks: Object.freeze([
        Object.freeze({ skill: '游说', dc: 14, successNextStage: 'stage_3_charter_adjudication' }),
        Object.freeze({ skill: '巧手', dc: 14, successNextStage: 'stage_3_charter_adjudication' }),
      ]),
      nextStageIds: Object.freeze(['stage_3_charter_adjudication']),
    }),
    Object.freeze({
      id: 'stage_3_charter_adjudication',
      title: '第三阶段：麦风河谷宪章裁定',
      objectiveZh: '决定将自治宪章公开归还麦风河谷农会、呈交王廷枢密院共管备案，或当众揭发私扣宪章的税吏。',
      branches: Object.freeze([
        Object.freeze({
          branchId: 'return_to_valley_yeomen',
          labelZh: '归还河谷自治农会',
          worldFlagSet: 'wheatwind_charter_yeomen_autonomy',
          standingDelta: 15,
        }),
        Object.freeze({
          branchId: 'joint_chancery_ratification',
          labelZh: '促成王廷与农会双印共管',
          worldFlagSet: 'wheatwind_charter_dual_seal_compact',
          standingDelta: 20,
        }),
        Object.freeze({
          branchId: 'expose_corrupt_tax_reeve',
          labelZh: '以先王金印弹劾贪腐税吏',
          worldFlagSet: 'wheatwind_tax_reeve_indicted',
          standingDelta: 18,
        }),
      ]),
      nextStageIds: Object.freeze([]),
    }),
  ]);

  return Object.freeze({
    id,
    name: '麦风河谷自治宪章寻回记陈列匣',
    nameEn: 'Charter of Wheatwind Valley Quest Casket',
    lore: '盛放《麦风河谷自治宪章》彩绘羊皮真本与双枚狮鹫王冠火漆印的切石橡木陈列匣，串联枢密院与修道院三阶段分支公案。',
    category: 'prop',
    domain: PACK_DOMAIN,
    baseClass: 'QuestChainGraphBase',
    tags: Object.freeze(['culture', 'morningstar', 'quest', 'prop', 'wheatwind_charter', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.23, y: 0, z: -0.18 }),
      max: Object.freeze({ x: 0.23, y: 0.42, z: 0.18 }),
    }),
    colliders,
    interactionSockets,
    budget: Object.freeze({
      category: 'prop',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 64,
      declaredPrimitives: 27,
      maxVertices: 3200,
      declaredVertices: 1240,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_relic_shared']),
      instanced: false,
      voxelSizeMeters: 0.02,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 36, 32),
    createInstance() {
      return new QuestChainGraphBase({
        id,
        name: '麦风河谷自治宪章寻回记',
        nameEn: 'Recovery of the Charter of Wheatwind Valley',
        lore: '追查晨星王冠领麦风河谷失落百年的免税自治羊皮宪章，在王廷法统、修道院秘藏与农会民生之间作出裁断。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'quest', 'wheatwind_charter', POLITY_ID],
        regionId: 'wheatwind_valley_morningstar',
        factionId: POLITY_ID,
        recommendedLevel: 3,
        prerequisiteFlags: [],
        linkedQuestIds: ['c3_ms_relic_first_king_sun_signet'],
        yieldsExhibitIds: ['exhibit_wheatwind_royal_charter'],
        startStageId: 'stage_1_chancery_audit',
        stages: stages.map((st) => ({ ...st })),
      });
    },
    buildVisual(ctx = {}) {
      return buildCultureVoxelHandle(
        {
          assetId: id,
          category: 'prop',
          sharedMaterialKeys: ['voxel_morningstar_relic_shared'],
          grid,
          sculptFn: sculptWheatwindCharterCasket,
        },
        ctx
      );
    },
  });
})();

const CULTURE_ENTRIES = Object.freeze(
  [
    ENTRY_BLD_CHANCERY,
    ENTRY_BLD_CLOISTER,
    ENTRY_FURN_HIGH_DESK,
    ENTRY_FURN_HEARTH,
    ENTRY_GARMENT_SURCOAT,
    ENTRY_GARMENT_CORONET,
    ENTRY_WEP_CLAYMORE,
    ENTRY_INST_PSALTERY,
    ENTRY_DISH_WELLINGTON,
    ENTRY_DISH_MEAD,
    ENTRY_RELIC_SIGNET,
    ENTRY_QUEST_CHARTER,
  ].map(upgradeMorningstarEntry)
);

const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'QuestChainGraphBase',
]);

const activePackDisposers = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: 1,
  packId: 'pack_c3_culture_kingdom_morningstar',
  packVersion: '1.0.0',
  craftTier: MASTER,
  domain: PACK_DOMAIN,
  polityIds: Object.freeze([POLITY_ID]),
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: CULTURE_ENTRIES,

  async load(scope) {
    const instances = CULTURE_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let cancelScopeHook = null;

    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      activePackDisposers.delete(disposeLoaded);
      if (typeof cancelScopeHook === 'function') {
        const cancel = cancelScopeHook;
        cancelScopeHook = null;
        cancel();
      }
      instances.length = 0;
    };

    activePackDisposers.add(disposeLoaded);

    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      cancelScopeHook = scope.onDispose(() => {
        cancelScopeHook = null;
        disposeLoaded();
      });
    }

    return Object.freeze({
      packId: 'pack_c3_culture_kingdom_morningstar',
      entries: CULTURE_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a valid WorldContentRegistry instance');
    }
    const dispatch = {
      ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
      PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
      IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
      MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
      QuestChainGraphBase: 'registerQuestChain',
    };
    let count = 0;
    for (const entry of CULTURE_ENTRIES) {
      const method = dispatch[entry.baseClass];
      if (!method || typeof registry[method] !== 'function') {
        throw new Error(`Registry missing method "${method}" for baseClass "${entry.baseClass}"`);
      }
      registry[method](entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const disposeFn of Array.from(activePackDisposers)) {
      disposeFn();
    }
    activePackDisposers.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c3_ms_furn_royal_seal_oak_high_desk: Object.freeze({ mod: _p2Mod0, vs: 0.016, span: Object.freeze([116, 88, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.84, y: 0.0, z: -0.384 }), max: Object.freeze({ x: 0.84, y: 1.392, z: 0.384 }) }) }),
  c3_ms_inst_abbey_chime_psaltery: Object.freeze({ mod: _p3Mod0, vs: 0.005, span: Object.freeze([96, 26, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2225, y: 0.0, z: -0.12 }), max: Object.freeze({ x: 0.2225, y: 0.125, z: 0.12 }) }) }),
  c3_ms_wep_sunblade_ceremonial_claymore: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([56, 200, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.196, y: 0.0, z: -0.036 }), max: Object.freeze({ x: 0.196, y: 1.544, z: 0.036 }) }) }),
  c3_ms_bld_abbey_meadery_cloister: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([116, 104, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -5.05, y: 0.0, z: -4.95 }), max: Object.freeze({ x: 5.05, y: 10.4, z: 4.95 }) }), kineticParts: [{"node": "abbey_honeycomb_sign", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [1.5, 3.1, 4.8], "amplitudeRad": 0.09, "frequencyHz": 0.32, "phaseRad": 0.25, "description": "Swinging forged-iron and golden honeycomb crest meadery sign suspended beside the South abbey gatehouse."}], furnishingMeta: {"interactionSockets": [{"id": "sock_abbey_gatehouse_portal", "kind": "door_entry", "label": "修院南门楼白石拱门", "approachLocal": {"position": {"x": 0, "y": 0, "z": 5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 3.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_abbey_kettle_brewing", "kind": "workstation", "label": "东北紫铜煮蜜酿酒釜", "approachLocal": {"position": {"x": 2.8, "y": 0, "z": -3}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 3.6, "y": 0.7, "z": -3.3}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 2.6, "y": 0, "z": -2.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_abbey_cistern_water", "kind": "water_trough", "label": "回廊中庭八角石砌洗瓶池", "approachLocal": {"position": {"x": 0, "y": 0, "z": 3.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0.7, "z": 2.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 3.3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_abbey_kettle_hearth", "kind": "hearth_light", "label": "酿酒厅红铜灶膛炉火", "approachLocal": {"position": {"x": 2.8, "y": 0, "z": -3.2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 3.6, "y": 0.5, "z": -3.4}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 2.6, "y": 0, "z": -3}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_abbey_vintage_ledger", "kind": "text_lectern", "label": "二层晨星年份蜜酒抄录台", "approachLocal": {"position": {"x": 2.2, "y": 3.4, "z": -2.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 2.2, "y": 4.3, "z": -2.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 2.2, "y": 3.4, "z": -2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_abbey_sign_control", "kind": "mechanism_control", "label": "门楼金穗蜂巢锻铁挂牌", "part": "abbey_honeycomb_sign", "approachLocal": {"position": {"x": 1.5, "y": 0, "z": 5.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 1.5, "y": 2.6, "z": 4.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 1.5, "y": 0, "z": 5.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}]} }),
  c3_ms_bld_griffin_chancery_manor: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([176, 148, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -6.12, y: 0.0, z: -5.0 }), max: Object.freeze({ x: 6.12, y: 9.6, z: 5.0 }) }), kineticParts: [{"node": "chancery_griffin_weathervane", "mode": "spin", "axis": [0, 1, 0], "pivot": [-0.72, 8.64, -0.64], "amplitude": 0.78, "speed": 0.35}, {"node": "chancery_portico_lantern", "mode": "hinge", "axis": [0, 0, 1], "pivot": [-0.72, 2.88, 3.52], "amplitude": 0.1, "speed": 0.8}], furnishingMeta: {"interactionSockets": [{"id": "sock_chancery_front_portal", "approachLocal": {"position": {"x": -0.72, "y": 0.16, "z": 4.28}}, "contactLocal": {"position": {"x": -0.72, "y": 0.16, "z": 2.52}}, "exitLocal": {"position": {"x": -0.72, "y": 0.16, "z": 1.56}}}, {"id": "sock_chancery_rear_portal", "approachLocal": {"position": {"x": -0.72, "y": 0.16, "z": -4.84}}, "contactLocal": {"position": {"x": -0.72, "y": 0.16, "z": -3.88}}, "exitLocal": {"position": {"x": -0.72, "y": 0.16, "z": -2.92}}}, {"id": "sock_chancery_weathervane", "approachLocal": {"position": {"x": -0.72, "y": 3.2, "z": 0.12}}, "contactLocal": {"position": {"x": -0.72, "y": 8.96, "z": -0.64}}, "exitLocal": {"position": {"x": -0.72, "y": 3.2, "z": 0.44}}, "part": "chancery_griffin_weathervane"}, {"id": "sock_chancery_portico_lantern", "approachLocal": {"position": {"x": -0.72, "y": 0.16, "z": 4.12}}, "contactLocal": {"position": {"x": -0.72, "y": 2.56, "z": 3.52}}, "exitLocal": {"position": {"x": -0.72, "y": 0.16, "z": 4.28}}, "part": "chancery_portico_lantern"}, {"id": "sock_chancery_courtyard_fountain", "approachLocal": {"position": {"x": 4.76, "y": 0.16, "z": 3.32}}, "contactLocal": {"position": {"x": 4.76, "y": 0.72, "z": 2.68}}, "exitLocal": {"position": {"x": 4.76, "y": 0.16, "z": 3.48}}}, {"id": "sock_chancery_heraldic_plaque", "approachLocal": {"position": {"x": -0.72, "y": 0.16, "z": 4.44}}, "contactLocal": {"position": {"x": -0.72, "y": 3.36, "z": 3.88}}, "exitLocal": {"position": {"x": -0.72, "y": 0.16, "z": 4.6}}}]} }),
  c3_ms_dish_gilded_venison_wellington: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([64, 22, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.177, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.177, y: 0.09, z: 0.111 }) }) }),
  c3_ms_dish_spiced_abbey_mead_carafe: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([58, 42, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.159, y: 0.24, z: 0.099 }) }) }),
  c3_ms_furn_stained_heraldic_hearth: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([104, 148, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.88, y: 0.0, z: -0.44 }), max: Object.freeze({ x: 0.88, y: 2.88, z: 0.44 }) }) }),
  c3_ms_relic_first_king_sun_signet: Object.freeze({ mod: _p45Mod3, vs: 0.005, span: Object.freeze([58, 50, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.1025 }), max: Object.freeze({ x: 0.1125, y: 0.22, z: 0.1025 }) }) }),
  c3_ms_quest_charter_of_wheatwind_valley: Object.freeze({ mod: _p6aMod0, vs: 0.02, span: Object.freeze([58, 68, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.47, y: 0, z: -0.39 }), max: Object.freeze({ x: 0.47, y: 1.26, z: 0.39 }) }) }),
});
import { applyWave10cV2Pack } from '../../wardrobe/wave10c_v2/wire.js';
import * as _w10cMod0 from '../../wardrobe/wave10c_v2/c3_ms_garment_suncrest_chancellor_surcoat.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c3_ms_garment_suncrest_chancellor_surcoat: _w10cMod0,
});
import { applyWave15aV2Pack } from '../../wardrobe/wave15a_v2/wire.js';
import * as _w15aMod0 from '../../wardrobe/wave15a_v2/c3_ms_garment_griffin_coronet_circlet.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c3_ms_garment_griffin_coronet_circlet: _w15aMod0,
});
export const pack = applyWave15aV2Pack(
  applyWave10cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE10C_V2_OVERRIDES),
  _WAVE15A_V2_OVERRIDES
);

export default pack;
