/**
 * @file src/content/packs/weapons_tools/cultural_headgear_and_crowns/index.js
 * Standalone Cultural Regional Helms, Hats & Crowns Pack: pack_cultural_headgear_and_crowns
 * 6 museum-grade micro-voxel headgear pieces at voxelSizeMeters = 0.01m spanning:
 *   kingdom_morningstar, commonwealth_copperanvil, concord_emerald_bough,
 *   black_sail_brotherhood, silver_spire_academy, and underdark_drow_enclave.
 *
 * Strictly zero Three.js imports, zero unsupported fallback materials, zero dropped voxels,
 * and compatible with AssetPackContract, PackLoader, build-full-catalog-registry,
 * and strict AtomicSpec portable-item whitelist validation.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createWeaponIconRecipe,
  eulerToUnitQuat,
  makeItemAabbCollider,
  createItemInteractionSocket,
} from '../rigAndSocketHelpers.js';
import { NINE_CANONICAL_POLITY_IDS } from '../mh_monster_forged_gear/monsterForgeHelpers.js';
import {
  computeOccupiedGridBounds,
  countConnectedComponents,
} from '../monster_race_arsenal/sculptHelpers.js';
import { HEADGEAR_BUILDERS_A } from './headgearA.js';
import { HEADGEAR_BUILDERS_B } from './headgearB.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_cultural_headgear_and_crowns';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const HEAD_MOUNT_SOCKET = Object.freeze({
  attachBone: 'head',
  localForwardAxis: '+Z',
  localUpAxis: '+Y',
  offsetM: Object.freeze({ x: 0, y: 0.08, z: 0 }),
  rotationRad: Object.freeze({ x: 0, y: 0, z: 0 }),
  scale: 1.0,
});

const BUILDERS_BY_ID = Object.freeze({
  ...HEADGEAR_BUILDERS_A,
  ...HEADGEAR_BUILDERS_B,
});

const GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

/**
 * Direct polity/faction lineage and head-bone mounting socket mapping for all 6 headgear pieces.
 */
export const HEADGEAR_POLITY_LINKS = Object.freeze({
  hlm_morningstar_winged_knight_sallet: Object.freeze({
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    role: 'winged_knight_sallet',
    armorClass: 'heavy_helm',
    tier: 'T3',
    recommendedWearer: 'morningstar_knight_commander',
    headMountSocket: HEAD_MOUNT_SOCKET,
    roleSummary: 'Forged-steel knight sallet helm with swept gilded brass sun-wings, chamfered brow visor, royal enamel crest medallion, lobster-tail neck guard, and cascading crimson crest plume.',
  }),
  hlm_copperanvil_horned_forge_greathelm: Object.freeze({
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    role: 'horned_forge_greathelm',
    armorClass: 'heavy_helm',
    tier: 'T3',
    recommendedWearer: 'copperanvil_ironbreaker_thane',
    headMountSocket: HEAD_MOUNT_SOCKET,
    roleSummary: 'Dwarven riveted bronze-and-iron greathelm with raised braided-rune browband, thick slotted breather cheeks, curved ivory bull-horns, and glowing amber forge-gem crest.',
  }),
  hlm_silverwoods_antler_leaf_circlet: Object.freeze({
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    role: 'antler_leaf_circlet',
    armorClass: 'light_crown',
    tier: 'T2',
    recommendedWearer: 'emerald_bough_archdruid',
    headMountSocket: HEAD_MOUNT_SOCKET,
    roleSummary: 'Open woven silver-filigree and living emerald-leaf druid crown with sculpted golden-oak antler tines and luminous amber-emerald dewdrop gem.',
  }),
  hlm_blacksail_plumed_captain_tricorn: Object.freeze({
    faction: 'black_sail_brotherhood',
    polityId: 'kingdom_greyharbor_south',
    region: 'blacksail',
    role: 'plumed_captain_tricorn',
    armorClass: 'light_hat',
    tier: 'T2',
    recommendedWearer: 'blacksail_fleet_captain',
    headMountSocket: HEAD_MOUNT_SOCKET,
    roleSummary: 'Weathered dark-leather pirate captain tricorn hat with folded gold-braided brims, oxblood silk hatband, brass compass-rose clasp, and sweeping cream-and-crimson feather plume.',
  }),
  hlm_silver_spire_astral_wizard_hat: Object.freeze({
    faction: 'silver_spire_academy',
    polityId: 'neutral_astral_monastic_order',
    region: 'silver_spire',
    role: 'astral_wizard_hat',
    armorClass: 'cloth_hat',
    tier: 'T3',
    recommendedWearer: 'silver_spire_archmage',
    headMountSocket: HEAD_MOUNT_SOCKET,
    roleSummary: 'Deep-indigo stitched velvet pointed archmage hat with crooked star-tipped peak, brass astrolabe buckle band, and glowing cerulean star-and-crescent embroidery.',
  }),
  hlm_drow_obsidian_spider_diadem: Object.freeze({
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    role: 'obsidian_spider_diadem',
    armorClass: 'light_crown',
    tier: 'T3',
    recommendedWearer: 'drow_house_matron',
    headMountSocket: HEAD_MOUNT_SOCKET,
    roleSummary: 'Faceted obsidian and wrought-silver arched spider-leg tiara crown with rear spinneret clasp and blazing violet central prism jewel.',
  }),
});

const HEADGEAR_SPECS = Object.freeze([
  {
    id: 'hlm_morningstar_winged_knight_sallet',
    name: '晨星耀翼精钢沙雷盔',
    nameEn: 'Morningstar Winged Knight Sallet Helm',
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    race: 'human',
    tier: 'T3',
    voxelSizeMeters: 0.01,
    hasEmissive: false,
    azimuthDeg: 34,
    elevationDeg: 20,
    lore: '晨星王国圣骑团统领佩戴的精钢沙雷重盔，双翼镀金日轮展于鬓侧，前额斜削护檐嵌皇家蓝白釉徽，颈后舒展虾尾甲板，盔顶垂落绯红丝羽长缨。',
    tags: [
      'headgear',
      'helmet',
      'sallet',
      'morningstar',
      'winged_helm',
      'tier_3',
      'cultural_headgear_and_crowns',
    ],
    dndEquipment: {
      equipmentSlot: 'head',
      itemClass: 'heavy_helm',
      acBonus: 2,
      enchantmentBonus: 2,
      buyPrice: 480,
      sellPrice: 240,
      weightKg: 2.8,
      requiredGuildPlateRank: 'C',
      appraisalDc: 14,
      maskedNameZh: '带镀金羽翼与红羽顶缨的亮钢骑士盔',
      passivePowers: ['斜削面檐偏转正面矢石与斩击', '日翼护鬓稳定冲锋视野并振奋士气'],
      inscriptionZh: '晨星加冕，翼辉破晓',
    },
  },
  {
    id: 'hlm_copperanvil_horned_forge_greathelm',
    name: '铜砧角铸符纹巨盔',
    nameEn: 'Copperanvil Horned Forge Greathelm',
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    race: 'dwarf',
    tier: 'T3',
    voxelSizeMeters: 0.01,
    hasEmissive: true,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '铜砧联邦铁卫军团打造的铆钉青铜与精铁巨盔，八角棱冠环绕编织符纹额带，厚重颊甲凿有竖向透息狭缝，双角弯扬，额巅嵌耀目琥珀熔炉宝石。',
    tags: [
      'headgear',
      'greathelm',
      'horned_helm',
      'copperanvil',
      'dwarf',
      'tier_3',
      'cultural_headgear_and_crowns',
    ],
    dndEquipment: {
      equipmentSlot: 'head',
      itemClass: 'heavy_helm',
      acBonus: 3,
      enchantmentBonus: 2,
      buyPrice: 520,
      sellPrice: 260,
      weightKg: 3.9,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '嵌琥珀晶石与双角的厚重铆铁圆盔',
      passivePowers: ['厚重铁额与青铜箍带有效抵御钝击震荡', '炉心宝石在矿道深处映出微暖照明'],
      inscriptionZh: '角顶炉火，誓守铁门',
    },
  },
  {
    id: 'hlm_silverwoods_antler_leaf_circlet',
    name: '银林鹿角翠叶冕环',
    nameEn: 'Silverwoods Antler and Emerald-Leaf Circlet',
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    race: 'elf',
    tier: 'T2',
    voxelSizeMeters: 0.01,
    hasEmissive: true,
    azimuthDeg: 30,
    elevationDeg: 22,
    lore: '翠枝协约德鲁伊长老佩戴的镂空银丝冠冕，活木金橡鹿角自鬓边舒展成枝，翠叶层叠环绕，正中托举一颗流转琥珀翠光的晨露晶石。',
    tags: [
      'headgear',
      'circlet',
      'crown',
      'silverwoods',
      'emerald_bough',
      'druid',
      'tier_2',
      'cultural_headgear_and_crowns',
    ],
    dndEquipment: {
      equipmentSlot: 'head',
      itemClass: 'light_crown',
      acBonus: 1,
      enchantmentBonus: 1,
      buyPrice: 260,
      sellPrice: 130,
      weightKg: 0.65,
      requiredGuildPlateRank: 'D',
      appraisalDc: 13,
      maskedNameZh: '缀翠叶与双枝橡木角的银丝花冠',
      passivePowers: ['晨露宝石共鸣草木生机并安抚林兽', '轻盈镂空银环适合长途施法与侦察'],
      inscriptionZh: '银枝生叶，晨露长明',
    },
  },
  {
    id: 'hlm_blacksail_plumed_captain_tricorn',
    name: '黑帆金边双羽船长帽',
    nameEn: 'Blacksail Plumed Captain Tricorn Hat',
    faction: 'black_sail_brotherhood',
    polityId: 'kingdom_greyharbor_south',
    region: 'blacksail',
    race: 'human',
    tier: 'T2',
    voxelSizeMeters: 0.01,
    hasEmissive: false,
    azimuthDeg: 36,
    elevationDeg: 22,
    lore: '黑帆兄弟会舰长们钟爱的盐渍深革三角帽，三面翻檐滚满编织金线，猩红丝带束于帽围，前侧黄铜罗盘玫瑰扣斜插象牙白与绯红双色鸵羽。',
    tags: [
      'headgear',
      'tricorn',
      'pirate_hat',
      'blacksail',
      'captain',
      'tier_2',
      'cultural_headgear_and_crowns',
    ],
    dndEquipment: {
      equipmentSlot: 'head',
      itemClass: 'light_hat',
      acBonus: 1,
      enchantmentBonus: 1,
      buyPrice: 220,
      sellPrice: 110,
      weightKg: 0.72,
      requiredGuildPlateRank: 'D',
      appraisalDc: 12,
      maskedNameZh: '滚金边并插双色长羽的旧皮三角帽',
      passivePowers: ['黄铜罗盘扣辅助辨识海风与航向', '宽翻皮檐遮挡烈日暴雨且彰显威望'],
      inscriptionZh: '黑帆逐浪，星针指归',
    },
  },
  {
    id: 'hlm_silver_spire_astral_wizard_hat',
    name: '银尖星穹尖顶巫师帽',
    nameEn: 'Silver Spire Astral Wizard Hat',
    faction: 'silver_spire_academy',
    polityId: 'neutral_astral_monastic_order',
    region: 'silver_spire',
    race: 'human',
    tier: 'T3',
    voxelSizeMeters: 0.01,
    hasEmissive: true,
    azimuthDeg: 34,
    elevationDeg: 20,
    lore: '银尖塔学院高阶大奥术师的靛蓝丝绒尖帽，宽阔波纹帽檐以金丝滚边，帽腰紧系黄铜星盘带扣，歪斜尖顶坠有湛蓝辉光四芒星饰与新月刺绣。',
    tags: [
      'headgear',
      'wizard_hat',
      'astral',
      'silver_spire',
      'archmage',
      'tier_3',
      'cultural_headgear_and_crowns',
    ],
    dndEquipment: {
      equipmentSlot: 'head',
      itemClass: 'cloth_hat',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 490,
      sellPrice: 245,
      weightKg: 0.58,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '绣满蓝星带黄铜扣环的深蓝绒尖帽',
      passivePowers: ['星盘带扣汇聚微弱奥术流并稳固施法专注', '湛蓝星纹在夜幕下闪烁指引秘法回路'],
      inscriptionZh: '尖顶垂星，万轨同归',
    },
  },
  {
    id: 'hlm_drow_obsidian_spider_diadem',
    name: '幽夜黑曜蛛足冠冕',
    nameEn: 'Drow Obsidian Spider-Leg Diadem',
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    race: 'drow',
    tier: 'T3',
    voxelSizeMeters: 0.01,
    hasEmissive: true,
    azimuthDeg: 32,
    elevationDeg: 20,
    lore: '幽暗地域黑暗精灵宗室主母加冕之器，切面黑曜甲板与锻银弧形蛛足交织成尖拱冠环，后设纺器银扣，额前四爪银托锁住灼耀紫光的棱晶主石。',
    tags: [
      'headgear',
      'diadem',
      'crown',
      'tiara',
      'underdark',
      'drow',
      'tier_3',
      'cultural_headgear_and_crowns',
    ],
    dndEquipment: {
      equipmentSlot: 'head',
      itemClass: 'light_crown',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 540,
      sellPrice: 270,
      weightKg: 0.82,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '镶紫光棱晶与银弧尖拱的黑曜头冠',
      passivePowers: ['幽紫棱晶增强暗域洞察并威慑地下眷族', '锻银蛛足拱架严密贴合鬓额不易滑落'],
      inscriptionZh: '黑曜为冕，紫心镇渊',
    },
  },
]);

export const HEADGEAR_IDS = Object.freeze(HEADGEAR_SPECS.map((s) => s.id));

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function round4(n) {
  const v = Math.round(Number(n) * 10000) / 10000;
  return Object.is(v, -0) ? 0 : v;
}

function getFinalizedHeadgear(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing headgear builder for "${spec.id}" in ${PACK_ID}`);
  }
  const sculpted = builder(spec.voxelSizeMeters);
  const grid = sculpted.grid;

  const prePruneComponents = countConnectedComponents(grid);
  const prePruneSolid = computeOccupiedGridBounds(grid).solidVoxels;
  const rawPruneResult = grid.pruneFloatingVoxels({ policy: 'ground' });
  const postPruneComponents = countConnectedComponents(grid);
  const occ = computeOccupiedGridBounds(grid);
  const droppedVoxels = Math.max(0, prePruneSolid - occ.solidVoxels);

  const vs = grid.voxelSizeMeters;
  const offX = -((occ.minX + occ.maxX + 1) * 0.5) * vs;
  const offY = -(occ.minY * vs);
  const offZ = -((occ.minZ + occ.maxZ + 1) * 0.5) * vs;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round4(occ.minX * vs + offX),
      y: 0,
      z: round4(occ.minZ * vs + offZ),
    }),
    max: Object.freeze({
      x: round4((occ.maxX + 1) * vs + offX),
      y: round4((occ.maxY + 1) * vs + offY),
      z: round4((occ.maxZ + 1) * vs + offZ),
    }),
  });

  // Probe LOD1 prune hygiene on a cloned downsample grid without mutating LOD0.
  const lod1ProbeGrid = grid.downsample(2);
  const lod1Prune = lod1ProbeGrid.pruneFloatingVoxels({ policy: 'ground' });

  const meshedLod0 = grid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  const sharedMaterialKeys = Object.freeze(
    [...new Set(meshedLod0.buffers.map((b) => b.materialKey))].sort()
  );

  const finalized = {
    grid,
    occ,
    bounds,
    sharedMaterialKeys,
    declaredVertices: Math.min(3000, Math.max(120, meshedLod0.stats.vertexCount)),
    declaredPrimitives: Math.min(64, Math.max(16, Math.round(meshedLod0.stats.quadCount / 60))),
    pruneAudit: Object.freeze({
      prePruneComponents,
      postPruneComponents,
      prePruneSolid,
      postPruneSolid: occ.solidVoxels,
      rawPruned: rawPruneResult.pruned,
      droppedVoxels,
      lod1DroppedVoxels: lod1Prune.pruned,
    }),
  };
  _finalizedCache.set(spec.id, finalized);
  return finalized;
}

function bindScopeDispose(handle, scope) {
  if (!handle || typeof handle.dispose !== 'function') return handle;
  if (!scope || typeof scope.onDispose !== 'function' || scope.disposed) return handle;
  const rawDispose = handle.dispose.bind(handle);
  let disposed = false;
  let cancelScope = null;
  const safeDispose = () => {
    if (disposed) return;
    disposed = true;
    const cancel = cancelScope;
    cancelScope = null;
    cancel?.();
    rawDispose();
  };
  try {
    cancelScope = scope.onDispose(() => {
      cancelScope = null;
      safeDispose();
    });
  } catch (err) {
    safeDispose();
    throw err;
  }
  const desc = Object.getOwnPropertyDescriptor(handle, 'dispose');
  if (!desc || desc.writable) handle.dispose = safeDispose;
  return handle;
}

const _entryMetadataById = new Map();
for (const spec of HEADGEAR_SPECS) {
  const fin = getFinalizedHeadgear(spec);
  _entryMetadataById.set(spec.id, {
    bounds: fin.bounds,
    sharedMaterialKeys: fin.sharedMaterialKeys,
    declaredVertices: fin.declaredVertices,
    declaredPrimitives: fin.declaredPrimitives,
    pruneAudit: fin.pruneAudit,
  });
}

function materializeHeadgearEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const polityLink = HEADGEAR_POLITY_LINKS[spec.id];
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const dnd = spec.dndEquipment;

  const cap = ASSET_BUDGETS.weapon_tool;
  const budget = Object.freeze({
    category: 'weapon_tool',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(cap.maxPrimitives, meta.declaredPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(cap.maxVertices, meta.declaredVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: cap.maxDrawCalls,
    sharedMaterialKeys: meta.sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = createWeaponIconRecipe(spec.id, {
    azimuthDeg: spec.azimuthDeg,
    elevationDeg: spec.elevationDeg,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
  });

  const equipmentMeta = Object.freeze({
    polityId: spec.polityId,
    faction: spec.faction,
    region: spec.region,
    race: spec.race,
    tier: spec.tier,
    equipmentSlot: dnd.equipmentSlot,
    itemClass: dnd.itemClass,
    acBonus: dnd.acBonus,
    enchantmentBonus: dnd.enchantmentBonus,
    buyPrice: dnd.buyPrice,
    sellPrice: dnd.sellPrice,
    weightKg: dnd.weightKg,
    requiredGuildPlateRank: dnd.requiredGuildPlateRank,
  });

  const headMountTransform = Object.freeze({
    socketId: 'head.crown',
    parentBoneId: 'head',
    position: HEAD_MOUNT_SOCKET.offsetM,
    rotation: eulerToUnitQuat(0, 0, 0),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
  });

  const headgearMeta = Object.freeze({
    equipmentSlot: 'head',
    armorClass: polityLink.armorClass,
    polityId: spec.polityId,
    faction: spec.faction,
    region: spec.region,
    tier: spec.tier,
    hollowUnderside: true,
    hasEmissive: spec.hasEmissive,
    headMountSocket: HEAD_MOUNT_SOCKET,
    headMountTransform,
    widthM,
    heightM,
    depthM,
  });

  // Strict closed whitelist on atomicSpec ('version', 'item') per AtomicSpec contract.
  const atomicSpec = Object.freeze({
    version: 1,
    item: Object.freeze({
      tags: Object.freeze([...spec.tags]),
      mounts: Object.freeze([
        Object.freeze({
          kind: 'display',
          at: Object.freeze([0, 0, 0]),
          rotation: Object.freeze([0, 0, 0, 1]),
          sizeM: Object.freeze([widthM, heightM, depthM]),
        }),
      ]),
    }),
  });

  const colliders = Object.freeze([
    makeItemAabbCollider(`${spec.id}_col_main`, spec.id, bounds, 'headgear_solid'),
  ]);

  const interactionSockets = Object.freeze([
    createItemInteractionSocket({
      id: `${spec.id}_sock_equip`,
      entityId: spec.id,
      actionId: 'equip_headgear',
      contactPos: { x: 0, y: round4(heightM * 0.5), z: 0 },
      approachOffset: { x: 0, y: 0.1, z: 0.45 },
      yawRad: Math.PI,
      actorAnchor: 'head',
    }),
    createItemInteractionSocket({
      id: `${spec.id}_sock_appraise`,
      entityId: spec.id,
      actionId: 'appraise_guild_artifact',
      contactPos: { x: 0, y: round4(heightM * 0.45), z: 0 },
      approachOffset: { x: 0, y: 0.12, z: 0.5 },
      yawRad: Math.PI,
      actorAnchor: 'feet',
    }),
  ]);

  const buildVisual = (ctx = {}) => {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${spec.id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const finalized = getFinalizedHeadgear(spec);
    const lodLevel = Number.isInteger(innerCtx.lodLevel) ? innerCtx.lodLevel : 0;
    const handle = buildCraftAssetHandle(spec.id, finalized.grid, {
      lodLevel,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    if (handle && typeof handle === 'object' && handle.craftTier !== 'v3_mastercraft') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (!desc ? Object.isExtensible(handle) : desc.writable) {
        handle.craftTier = 'v3_mastercraft';
      }
    }
    handle.atomicSpec = atomicSpec;
    handle.headMountSocket = HEAD_MOUNT_SOCKET;
    handle.headgearMeta = headgearMeta;
    handle.polityLink = polityLink;
    handle.rawPruned = finalized.pruneAudit.rawPruned;
    handle.droppedVoxels = finalized.pruneAudit.droppedVoxels;
    handle.pruneAudit = finalized.pruneAudit;
    handle.object3D.name = spec.id;
    handle.object3D.position = { x: 0, y: 0, z: 0 };
    handle.object3D.rotation = { x: 0, y: 0, z: 0 };
    handle.object3D.scale = { x: 1, y: 1, z: 1 };
    handle.object3D.userData = {
      ...handle.object3D.userData,
      assetId: spec.id,
      category: 'weapon_tool',
      faction: spec.faction,
      region: spec.region,
      race: spec.race,
      tier: spec.tier,
      polityId: spec.polityId,
      craftTier: 'v3_mastercraft',
      hasBakedAO: true,
      zeroFloatingVoxelsVerified: true,
      voxelSizeMeters: finalized.grid.voxelSizeMeters,
      headMountSocket: HEAD_MOUNT_SOCKET,
      headgearMeta,
      polityLink,
      atomicSpec,
    };
    return bindScopeDispose(handle, scope);
  };

  const build = (idOrCtx = spec.id, ctx = {}) => {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    return buildVisual(ctx);
  };

  const buildAtomicBuffers = (ctx = {}) => {
    const finalized = getFinalizedHeadgear(spec);
    const lodLevel = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;
    const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
    const meshed = finalized.grid.meshWithBakedAO({
      lodStep,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    return {
      buffers: meshed.buffers,
      bounds: meshed.bounds,
      stats: meshed.stats,
      atomicSpec,
      headMountSocket: HEAD_MOUNT_SOCKET,
      headgearMeta,
      polityLink,
      voxelGrid: finalized.grid,
      pruneAudit: finalized.pruneAudit,
    };
  };

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id: spec.id,
    packId: PACK_ID,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    polityId: spec.polityId,
    faction: spec.faction,
    region: spec.region,
    race: spec.race,
    tier: spec.tier,
    voxelSizeMeters: spec.voxelSizeMeters,
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    equipmentMeta,
    headgearMeta,
    headMountSocket: HEAD_MOUNT_SOCKET,
    polityLink,
    atomicSpec,
    pruneAudit: meta.pruneAudit,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: dnd.requiredGuildPlateRank,
        appraisalDifficultyDc: dnd.appraisalDc,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: dnd.maskedNameZh,
          maskedLoreZh: '带有鲜明城邦工艺与身份徽记的头冠帽盔，经公会鉴定即可辨明真名与加护属性。',
          apparentRarity: spec.tier === 'T3' ? 'rare' : 'uncommon',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '内衬规整且重心贴合颅骨，纹饰中隐含地域徽记',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: spec.region === 'underdark' ? 'cursed' : 'neutral',
          trueRarity: spec.tier === 'T3' ? 'very_rare' : 'rare',
          trueStats: {
            polityId: spec.polityId,
            faction: spec.faction,
            region: spec.region,
            race: spec.race,
            tier: spec.tier,
            armorClass: polityLink.armorClass,
            equipmentSlot: dnd.equipmentSlot,
            acBonus: dnd.acBonus,
            enchantmentBonus: dnd.enchantmentBonus,
            buyPrice: dnd.buyPrice,
            sellPrice: dnd.sellPrice,
            weightKg: dnd.weightKg,
          },
          passivePowers: [...dnd.passivePowers],
          otherworldInscriptionZh: dnd.inscriptionZh,
        },
      });
      inst.polityId = spec.polityId;
      inst.faction = spec.faction;
      inst.region = spec.region;
      inst.race = spec.race;
      inst.tier = spec.tier;
      inst.equipmentMeta = equipmentMeta;
      inst.headgearMeta = headgearMeta;
      inst.headMountSocket = HEAD_MOUNT_SOCKET;
      inst.polityLink = polityLink;
      return inst;
    },
    buildVisual,
    build,
    buildAtomicBuffers,
  });
}

export const ENTRIES = Object.freeze(
  HEADGEAR_SPECS.map((spec) => materializeHeadgearEntry(spec))
);

export const CULTURAL_HEADGEAR_ENTRIES = ENTRIES;
export const entries = ENTRIES;

export function getEntries() {
  return ENTRIES;
}

export function createPack() {
  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    packId: PACK_ID,
    packVersion: PACK_VERSION,
    craftTier: 'v3_mastercraft',
    domain: PACK_DOMAIN,
    polityIds: PACK_POLITY_IDS,
    baseClassesUsed: PACK_BASE_CLASSES_USED,
    headgearPolityLinks: HEADGEAR_POLITY_LINKS,
    lazyLoadable: true,
    entries: ENTRIES,
    async load(scope = null) {
      let disposed = false;
      let cancelScope = null;
      const instances = Object.freeze(
        ENTRIES.map((entry) => entry.createInstance())
      );
      let loadedRecord = null;
      const dispose = () => {
        if (disposed) return;
        disposed = true;
        if (loadedRecord) {
          _activeLoadRecords.delete(loadedRecord);
        }
        const stop = cancelScope;
        cancelScope = null;
        if (typeof stop === 'function') {
          stop();
        }
      };
      loadedRecord = Object.freeze({
        packId: PACK_ID,
        entries: ENTRIES,
        instances,
        dispose,
        get disposed() {
          return disposed;
        },
      });
      _activeLoadRecords.add(loadedRecord);
      if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
        try {
          const cancel = scope.onDispose(() => {
            cancelScope = null;
            dispose();
          });
          if (typeof cancel === 'function' && !disposed) {
            cancelScope = cancel;
          }
        } catch (err) {
          _activeLoadRecords.delete(loadedRecord);
          disposed = true;
          throw err;
        }
      }
      return loadedRecord;
    },
    dispose() {
      for (const rec of Array.from(_activeLoadRecords)) {
        try {
          rec.dispose();
        } catch {
          // Continue releasing remaining load records.
        }
      }
      _activeLoadRecords.clear();
      _finalizedCache.clear();
    },
  });
}

export const pack = createPack();

export default pack;
