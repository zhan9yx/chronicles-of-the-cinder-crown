// src/world/expansions/CreatureAndMonsterSculpts.js
// High-Density 3D Micro-Voxel Creature, Beast & Monster Rig Sculptor (0.075m - 0.09m)
// Chronicles of the Cinder Crown (《烬冠之门》)
// Coordinate Contract: Right-handed Three.js space (+Y UP, +Z FORWARD when rotation.y === 0).
// Geometry Caching Contract: All sculpted limb/body BufferGeometries are cached per creatureId
// so spawning 40+ creatures across the open world executes in < 8ms.

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../../engine/VoxelMesherAndShaders.js';
import {
  ArticulatedCreatureSculptBase,
  GLOBAL_CONTENT_REGISTRY,
} from '../../registry/PolymorphicBaseClasses.js';

/* ============================================================================
 * 1. Shared Material Bootstrap & Per-Creature BufferGeometry Cache
 * ========================================================================== */

export const CREATURE_GEOMETRY_CACHE = new Map();
const PART_TEMPLATE_CACHE = new Map();

let SHARED_DEFAULT_MATERIALS = null;

function getSharedDefaultMaterials() {
  if (SHARED_DEFAULT_MATERIALS) return SHARED_DEFAULT_MATERIALS;
  const bootVol = new MicroVoxelVolume(2, 1, 1);
  bootVol.set(0, 0, 0, 0x808080, MAT_MATTE);
  bootVol.set(1, 0, 0, 0xffffff, MAT_EMISSIVE);
  const bootGroup = buildVoxelMeshGroup(bootVol, 0.08, { x: 0, y: 0, z: 0 }, {});
  let pbrMaterial = null;
  let emissiveMaterial = null;
  for (const child of bootGroup.children) {
    if (child.name === 'voxel_solid') {
      pbrMaterial = child.material;
      if (child.geometry) child.geometry.dispose();
    } else if (child.name === 'voxel_emissive') {
      emissiveMaterial = child.material;
      if (child.geometry) child.geometry.dispose();
    }
  }
  SHARED_DEFAULT_MATERIALS = { pbrMaterial, emissiveMaterial };
  return SHARED_DEFAULT_MATERIALS;
}

function resolveRigMaterials(materials) {
  const defaults = getSharedDefaultMaterials();
  if (!materials || materials === defaults) return defaults;
  if (materials.isMaterial) {
    return {
      pbrMaterial: materials,
      emissiveMaterial: defaults.emissiveMaterial,
    };
  }
  if (
    materials.pbrMaterial === defaults.pbrMaterial &&
    materials.emissiveMaterial === defaults.emissiveMaterial
  ) {
    return defaults;
  }
  return {
    pbrMaterial: materials.pbrMaterial || materials.solid || defaults.pbrMaterial,
    emissiveMaterial: materials.emissiveMaterial || materials.emissive || defaults.emissiveMaterial,
  };
}

/**
 * Sculpts a MicroVoxelVolume once per (creatureId, partKey, voxelSize) and caches
 * its greedy-meshed solid and emissive BufferGeometries.
 */
function buildPartTemplate(creatureId, partKey, voxelSize, originOffset, volume) {
  const fullKey = `${creatureId}:${partKey}:${voxelSize}`;
  let template = PART_TEMPLATE_CACHE.get(fullKey);
  if (template) return template;

  const defaults = getSharedDefaultMaterials();
  const builtGroup = buildVoxelMeshGroup(volume, voxelSize, originOffset, defaults);
  const stats = builtGroup.userData.voxelStats || { solidQuads: 0, emissiveQuads: 0 };

  let solidGeometry = null;
  let emissiveGeometry = null;
  for (const child of builtGroup.children) {
    if (child.name === 'voxel_solid') {
      if (stats.solidQuads > 0) {
        solidGeometry = child.geometry;
      } else if (child.geometry) {
        child.geometry.dispose();
      }
    } else if (child.name === 'voxel_emissive') {
      if (stats.emissiveQuads > 0) {
        emissiveGeometry = child.geometry;
      } else if (child.geometry) {
        child.geometry.dispose();
      }
    }
  }

  template = {
    key: fullKey,
    creatureId,
    partKey,
    solidName: `${partKey}_solid`,
    emissiveName: `${partKey}_emissive`,
    solidGeometry,
    emissiveGeometry,
    hasSolid: Boolean(solidGeometry && stats.solidQuads > 0),
    hasEmissive: Boolean(emissiveGeometry && stats.emissiveQuads > 0),
    stats,
  };
  PART_TEMPLATE_CACHE.set(fullKey, template);
  return template;
}

/**
 * Retrieves or builds the complete cached geometry bundle for a creatureId in a single Map lookup.
 */
function getOrBuildCreatureParts(creatureId, voxelSize, buildPartsBundleFn) {
  const bundleKey = `${creatureId}:${voxelSize}`;
  let bundle = CREATURE_GEOMETRY_CACHE.get(bundleKey);
  if (bundle) return bundle;
  bundle = buildPartsBundleFn();
  CREATURE_GEOMETRY_CACHE.set(bundleKey, bundle);
  if (!CREATURE_GEOMETRY_CACHE.has(creatureId)) {
    CREATURE_GEOMETRY_CACHE.set(creatureId, bundle);
  }
  const baseId = String(creatureId).split('__m')[0];
  if (baseId && !CREATURE_GEOMETRY_CACHE.has(baseId)) {
    CREATURE_GEOMETRY_CACHE.set(baseId, bundle);
  }
  return bundle;
}

/**
 * Creates a pivoted THREE.Group and directly attaches cached solid & emissive Meshes
 * without extra intermediate wrapper Groups.
 */
function makePartPivot(pivotName, x, y, z, template, resolvedMats) {
  const pivot = new THREE.Group();
  pivot.name = pivotName;
  pivot.position.set(x, y, z);

  if (template.hasSolid) {
    const solid = new THREE.Mesh(template.solidGeometry, resolvedMats.pbrMaterial);
    solid.name = template.solidName;
    solid.castShadow = true;
    solid.receiveShadow = true;
    pivot.add(solid);
  }
  if (template.hasEmissive) {
    const emissive = new THREE.Mesh(template.emissiveGeometry, resolvedMats.emissiveMaterial);
    emissive.name = template.emissiveName;
    pivot.add(emissive);
  }
  return pivot;
}

/* ============================================================================
 * 2. Micro-Voxel Anatomical Sculpting & Palette Helpers
 * ========================================================================== */

function hashCoords(x, y, z) {
  return (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) & 0xff;
}

function dither2(cA, cB, threshold = 128) {
  return (x, y, z) => (hashCoords(x, y, z) < threshold ? cA : cB);
}

function dither3(cA, cB, cC) {
  return (x, y, z) => {
    const h = hashCoords(x, y, z);
    if (h < 96) return cA;
    if (h < 188) return cB;
    return cC;
  };
}

function seedToPhase(variantSeed = 0) {
  const h = (((Number(variantSeed) || 0) * 2654435761) >>> 0) / 4294967296;
  return h * Math.PI * 2;
}

function hashPhenotypeSeed(seedVal = 0, salt = 0, speciesKey = '') {
  let spHash = 2166136261 >>> 0;
  const str = String(speciesKey || '');
  for (let i = 0; i < str.length; i++) {
    spHash ^= str.charCodeAt(i);
    spHash = Math.imul(spHash, 16777619) >>> 0;
  }
  let h = ((Math.trunc(Number(seedVal) || 0) ^ spHash ^ Math.imul(salt + 1, 0x9e3779b9)) >>> 0);
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export const SPECIES_GENETIC_MORPH_CATALOG = Object.freeze({
  wild_mustang_herd: Object.freeze([
    { id: 'bay_chestnut', labelZh: '枣红黑鬃烈骏', bodyA: 0x8b3416, bodyB: 0xa6421d, belly: 0x5c200c, mane: 0x18181b, sock: 0xf8fafc, pattern: 'blaze' },
    { id: 'obsidian_black', labelZh: '乌黑墨玉骏马', bodyA: 0x18181b, bodyB: 0x27272a, belly: 0x0f172a, mane: 0x09090b, sock: 0xe2e8f0, pattern: 'star' },
    { id: 'snow_dapple_grey', labelZh: '雪青连钱斑骏', bodyA: 0xd1d5db, bodyB: 0xf1f5f9, belly: 0xf8fafc, mane: 0x64748b, sock: 0x475569, pattern: 'dapple', spotHex: 0x94a3b8 },
    { id: 'sand_gold_palomino', labelZh: '沙金白鬃骏马', bodyA: 0xc68a36, bodyB: 0xdfaa4f, belly: 0xf3d49b, mane: 0xfef9c3, sock: 0xffffff, pattern: 'blaze' },
    { id: 'chestnut_pinto', labelZh: '赤白花斑骏马', bodyA: 0x9a3d1c, bodyB: 0xb4532a, belly: 0xffffff, mane: 0xf8fafc, sock: 0xffffff, pattern: 'pinto', spotHex: 0xffffff },
  ]),
  meadow_donkey: Object.freeze([
    { id: 'ash_grey_cross', labelZh: '浅灰褐背十字纹毛驴', bodyA: 0x9ca3af, bodyB: 0xb0b7c3, belly: 0xf1f5f9, crossHex: 0x4b3628, muzzle: 0xf8fafc },
    { id: 'chestnut_dorsal_cross', labelZh: '栗褐黑十字纹草甸驴', bodyA: 0x7c5338, bodyB: 0x936648, belly: 0xe7dfd5, crossHex: 0x271c15, muzzle: 0xf5f5f4 },
    { id: 'roan_dappled_donkey', labelZh: '青沙麻点长耳毛驴', bodyA: 0x78716c, bodyB: 0xa8a29e, belly: 0xf5f5f4, crossHex: 0x3f3a36, muzzle: 0xffffff },
    { id: 'sooty_dun_donkey', labelZh: '乌褐白吻健壮毛驴', bodyA: 0x574c43, bodyB: 0x6b5d52, belly: 0xe7e5e4, crossHex: 0x1c1917, muzzle: 0xfafaf9 },
  ]),
  pasture_wool_sheep: Object.freeze([
    { id: 'cream_fleece', labelZh: '奶油白绒绵羊', woolA: 0xf8fafc, woolB: 0xe7e5e4, skin: 0xfda4af, hoof: 0x3f3f46 },
    { id: 'suffolk_blackface', labelZh: '黑面乌蹄绵羊', woolA: 0xf5f5f4, woolB: 0xd6d3d1, skin: 0x18181b, hoof: 0x09090b },
    { id: 'hebridean_brown', labelZh: '暖褐卷毛高地羊', woolA: 0x78553a, woolB: 0x926a4b, skin: 0x3b2618, hoof: 0x1c1917 },
    { id: 'spotted_jacob', labelZh: '黑白花斑牧场羊', woolA: 0xf8fafc, woolB: 0x3f3f46, skin: 0x27272a, hoof: 0x18181b },
  ]),
  shepherd_collie_dog: Object.freeze([
    { id: 'border_black_white', labelZh: '黑白边境巡牧犬', coatA: 0x18181b, coatB: 0x27272a, ruff: 0xffffff, tan: 0x27272a },
    { id: 'sable_gold_white', labelZh: '金貂白领牧羊犬', coatA: 0xb45309, coatB: 0xd97706, ruff: 0xffffff, tan: 0xfef3c7 },
    { id: 'tricolor_herder', labelZh: '黑褐白三色巡牧犬', coatA: 0x1e293b, coatB: 0x334155, ruff: 0xf8fafc, tan: 0xc2410c },
    { id: 'blue_merle_collie', labelZh: '银蓝云斑牧羊犬', coatA: 0x64748b, coatB: 0x94a3b8, ruff: 0xffffff, tan: 0xb45309 },
  ]),
  coastal_seagull: Object.freeze([
    { id: 'herring_silver_gull', labelZh: '银背黑尖海鸥', mantleA: 0xcbd5e1, mantleB: 0x94a3b8, body: 0xffffff, tip: 0x18181b, bill: 0xfacc15 },
    { id: 'golden_crown_gannet', labelZh: '金冠雪羽塘鹅', mantleA: 0xf8fafc, mantleB: 0xfef3c7, body: 0xffffff, tip: 0x0f172a, bill: 0x93c5fd },
    { id: 'slate_backed_gull', labelZh: '深岩灰背黑尾鸥', mantleA: 0x475569, mantleB: 0x64748b, body: 0xf8fafc, tip: 0x09090b, bill: 0xf59e0b },
    { id: 'dappled_coastal_gull', labelZh: '褐斑海风亚成鸥', mantleA: 0xa8a29e, mantleB: 0x78716c, body: 0xf5f5f4, tip: 0x292524, bill: 0xd97706 },
  ]),
  beach_sand_crab: Object.freeze([
    { id: 'coral_orange_crab', labelZh: '赤陶赭沙海蚀蟹', shellA: 0xb85d34, shellB: 0xd48c54, claw: 0xf3e5c8 },
    { id: 'golden_ghost_crab', labelZh: '沙金疾行幽灵蟹', shellA: 0xc2954e, shellB: 0xe2c792, claw: 0xf7f2e8 },
    { id: 'tide_turquoise_crab', labelZh: '潮汐苍青梭子蟹', shellA: 0x4b6b5c, shellB: 0x739483, claw: 0xdfc298 },
    { id: 'crimson_reef_crab', labelZh: '暗褐赭红礁石蟹', shellA: 0x8f3d2e, shellB: 0xb55845, claw: 0xebd9b7 },
  ]),
  offshore_leaping_dolphin: Object.freeze([
    { id: 'azure_bottlenose', labelZh: '海岩灰蓝宽吻海豚', backA: 0x3d5a73, backB: 0x5c7c96, belly: 0xf1f5f8 },
    { id: 'silver_spinner', labelZh: '银灰飞旋近海海豚', backA: 0x52606d, backB: 0x8b9aa8, belly: 0xf8fafc },
    { id: 'dusk_striped_dolphin', labelZh: '暮青双带跃波海豚', backA: 0x2e475e, backB: 0x64829c, belly: 0xe2eaf0 },
    { id: 'pearl_coastal_dolphin', labelZh: '珍珠霜灰海湾海豚', backA: 0x7c8b99, backB: 0xc5d0d9, belly: 0xf5f3f0 },
  ]),
  plateau_woolly_yak: Object.freeze([
    { id: 'obsidian_shaggy_yak', labelZh: '乌黑披毛高原牦牛', coatA: 0x1c1917, coatB: 0x292524, skirt: 0x0f0e0d, horn: 0xe7e5e4 },
    { id: 'snow_white_yak', labelZh: '雪域天祝白牦牛', coatA: 0xf5f5f4, coatB: 0xd6d3d1, skirt: 0xe7e5e4, horn: 0x78716c },
    { id: 'golden_wild_yak', labelZh: '金褐巨角野牦牛', coatA: 0x5c3a1e, coatB: 0x7c4f2b, skirt: 0x3b2310, horn: 0xfef3c7 },
    { id: 'piebald_plateau_yak', labelZh: '黑白花斑断层牦牛', coatA: 0x27272a, coatB: 0xf8fafc, skirt: 0x18181b, horn: 0xd6d3d1 },
  ]),
  wild_cliff_griffon: Object.freeze([
    { id: 'snow_gold_royal', labelZh: '雪冠金狮高崖狮鹫', lionA: 0xc28128, lionB: 0xdf9f3d, plume: 0xffffff, wingA: 0x92400e },
    { id: 'storm_slate_griffon', labelZh: '雷云铁羽孤峰狮鹫', lionA: 0x475569, lionB: 0x64748b, plume: 0xe2e8f0, wingA: 0x1e293b },
    { id: 'amber_falcon_griffon', labelZh: '赤金游隼断崖狮鹫', lionA: 0x9a3412, lionB: 0xc2410c, plume: 0xfef3c7, wingA: 0x7c2d12 },
    { id: 'frost_silver_griffon', labelZh: '霜羽银鬃雪巅狮鹫', lionA: 0xcbd5e1, lionB: 0xe2e8f0, plume: 0xffffff, wingA: 0x93c5fd },
  ]),
  highland_hunting_falcon: Object.freeze([
    { id: 'peregrine_slate', labelZh: '铁灰黑颊高原游隼', backA: 0x334155, backB: 0x475569, breast: 0xf1f5f9, beak: 0xfacc15 },
    { id: 'golden_steppe_falcon', labelZh: '金褐疾风草原猎隼', backA: 0x78350f, backB: 0xb45309, breast: 0xfef3c7, beak: 0xf59e0b },
    { id: 'gyrfalcon_white', labelZh: '雪羽海东青猎隼', backA: 0xe2e8f0, backB: 0xf8fafc, breast: 0xffffff, beak: 0x94a3b8 },
    { id: 'rust_crag_kestrel', labelZh: '赤褐岩栖红隼', backA: 0x9a3412, backB: 0xd97706, breast: 0xfde68a, beak: 0xfacc15 },
  ]),
  glacial_mammoth_calf: Object.freeze([
    { id: 'russet_woolly_calf', labelZh: '棕红长绒猛犸幼象', furA: 0x6b3418, furB: 0x854321, under: 0x4a220e, tusk: 0xfef9c3 },
    { id: 'frost_ash_calf', labelZh: '霜灰披毛猛犸幼象', furA: 0x64748b, furB: 0x94a3b8, under: 0x475569, tusk: 0xffffff },
    { id: 'umbrian_brown_calf', labelZh: '深褐冰原猛犸幼象', furA: 0x452715, furB: 0x5c351d, under: 0x29170c, tusk: 0xf5f5f4 },
    { id: 'amber_shaggy_calf', labelZh: '琥珀金绒猛犸幼象', furA: 0x925422, furB: 0xb46b2e, under: 0x683914, tusk: 0xfef08a },
  ]),
  magma_salamander: Object.freeze([
    { id: 'obsidian_magma_vein', labelZh: '黑曜赤脉火蜥蜴', hideA: 0x18181b, hideB: 0x292524, glow: 0xff5722, crest: 0xf97316 },
    { id: 'sulfur_gold_flare', labelZh: '硫金炽焰火蜥蜴', hideA: 0x27272a, hideB: 0x422006, glow: 0xfacc15, crest: 0xfef08a },
    { id: 'crimson_cinder_crest', labelZh: '绯红余烬冠火蜥蜴', hideA: 0x450a0a, hideB: 0x7f1d1d, glow: 0xff3d00, crest: 0xfb923c },
    { id: 'basalt_amber_ember', labelZh: '玄武琥珀熔火蜥蜴', hideA: 0x1c1917, hideB: 0x3f3f46, glow: 0xf59e0b, crest: 0xef4444 },
  ]),
  obsidian_lava_scorpion: Object.freeze([
    { id: 'mirror_obsidian_orange', labelZh: '黑曜熔橙甲壳巨蝎', shellA: 0x18181b, shellB: 0x27272a, stingGlow: 0xff5722 },
    { id: 'crimson_slag_scorpion', labelZh: '赤铁熔渣重螯巨蝎', shellA: 0x3b0d0c, shellB: 0x5c1916, stingGlow: 0xfacc15 },
    { id: 'ash_basalt_scorpion', labelZh: '灰玄武炽尾巨蝎', shellA: 0x334155, shellB: 0x1e293b, stingGlow: 0xf97316 },
    { id: 'cinder_gold_scorpion', labelZh: '烬金黑甲熔岩巨蝎', shellA: 0x292524, shellB: 0x44403c, stingGlow: 0xfef08a },
  ]),
  cinderwing_fire_crow: Object.freeze([
    { id: 'charcoal_ember_crow', labelZh: '炭羽火星烬翼鸦', plumeA: 0x18181b, plumeB: 0x27272a, ember: 0xff5722 },
    { id: 'crimson_pinion_crow', labelZh: '绯翼熔火渡鸦', plumeA: 0x2a0e0e, plumeB: 0x7f1d1d, ember: 0xf97316 },
    { id: 'ash_gold_spark_crow', labelZh: '灰烬金芒火鸦', plumeA: 0x3f3f46, plumeB: 0x27272a, ember: 0xfacc15 },
    { id: 'obsidian_flame_crow', labelZh: '黑曜赤瞳火鸦', plumeA: 0x09090b, plumeB: 0x1e1b4b, ember: 0xef4444 },
  ]),
  marsh_giant_crocodile: Object.freeze([
    { id: 'moss_olive_croc', labelZh: '苔绿重鳞沼泽巨鳄', scaleA: 0x365314, scaleB: 0x4d7c0f, belly: 0xa3a380 },
    { id: 'peat_mud_croc', labelZh: '泥炭暗褐深泽巨鳄', scaleA: 0x3b2f26, scaleB: 0x574639, belly: 0xa89f91 },
    { id: 'slate_brackish_croc', labelZh: '铁青咸水装甲巨鳄', scaleA: 0x1e3a3a, scaleB: 0x334e4e, belly: 0xcbd5c0 },
    { id: 'pale_bog_elder_croc', labelZh: '苍苔古泽白腹巨鳄', scaleA: 0x526348, scaleB: 0x6b7f5e, belly: 0xe2e8d5 },
  ]),
  venom_mist_lizard: Object.freeze([
    { id: 'amethyst_emerald_frill', labelZh: '苍苔紫褐颈褶蜥', skinA: 0x3b5938, skinB: 0x53465e, frill: 0x7a6288, glow: 0x7da876 },
    { id: 'chartreuse_bog_lizard', labelZh: '橄榄赭斑颈褶蜥', skinA: 0x465929, skinB: 0x355e3b, frill: 0xb89c46, glow: 0x94b85c },
    { id: 'cyan_spore_lizard', labelZh: '青苔石纹沼泽蜥', skinA: 0x2d544e, skinB: 0x33414d, frill: 0x568c82, glow: 0x76a8b8 },
    { id: 'crimson_mire_lizard', labelZh: '泥炭赭纹幽沼蜥', skinA: 0x36312d, skinB: 0x4a5729, frill: 0x9e4b3b, glow: 0xc99a42 },
  ]),
  goblin_warg_raider: Object.freeze([
    { id: 'iron_spiked_brown_warg', labelZh: '赤铁刺甲褐鬃座狼骑兽', furA: 0x4a3222, furB: 0x63442e, armor: 0x7f1d1d, eye: 0xef4444 },
    { id: 'ashen_scarred_warg', labelZh: '灰鬃刀疤赤牙座狼骑兽', furA: 0x475569, furB: 0x64748b, armor: 0x991b1b, eye: 0xf97316 },
    { id: 'black_fang_alpha_warg', labelZh: '黑毛督军重装座狼骑兽', furA: 0x18181b, furB: 0x27272a, armor: 0xb91c1c, eye: 0xfacc15 },
    { id: 'rust_chain_savage_warg', labelZh: '锈链赤褐劫掠座狼骑兽', furA: 0x5c2d16, furB: 0x7c3f20, armor: 0x57534e, eye: 0xff3d00 },
  ]),
  skeletal_dreadsteed: Object.freeze([
    { id: 'soulfire_cyan_steed', labelZh: '幽青冥火骸骨战马', boneA: 0xe7e5e4, boneB: 0xcbd5e1, armor: 0x1e293b, fire: 0x38bdf8 },
    { id: 'plague_emerald_steed', labelZh: '瘟疫绿焰骸骨战马', boneA: 0xd6d3d1, boneB: 0xa8a29e, armor: 0x1f2937, fire: 0x4ade80 },
    { id: 'bloodmoon_crimson_steed', labelZh: '血月暗铠骸骨战马', boneA: 0xe5e7eb, boneB: 0x9ca3af, armor: 0x450a0a, fire: 0xef4444 },
    { id: 'ancient_barrow_steed', labelZh: '古冢紫焰骸骨战马', boneA: 0xf5f5f4, boneB: 0xd4d4d8, armor: 0x312e81, fire: 0xc084fc },
  ]),
  carrion_plague_hound: Object.freeze([
    { id: 'necrotic_green_hound', labelZh: '腐骨瘟疫绿焰猎犬', hideA: 0x3f3f46, hideB: 0x27272a, bone: 0xd6d3d1, glow: 0x4ade80 },
    { id: 'ashen_crypt_hound', labelZh: '墓穴惨白腐尸猎犬', hideA: 0x57534e, hideB: 0x44403c, bone: 0xf5f5f4, glow: 0x38bdf8 },
    { id: 'blight_mire_hound', labelZh: '枯萎尸毒暗褐猎犬', hideA: 0x3b2f2f, hideB: 0x1c1917, bone: 0xe7e5e4, glow: 0xa3e635 },
    { id: 'wraith_violet_hound', labelZh: '怨魂紫磷腐尸猎犬', hideA: 0x2e2638, hideB: 0x18181b, bone: 0xe2e8f0, glow: 0xc084fc },
  ]),
  abyssal_hellhound: Object.freeze([
    { id: 'cinder_crown_hellhound', labelZh: '烬冠熔脉深渊猎魔犬', hideA: 0x18181b, hideB: 0x450a0a, fire: 0xff5722, collar: 0x52525b },
    { id: 'obsidian_flame_hound', labelZh: '黑曜金焰教团猎魔犬', hideA: 0x09090b, hideB: 0x27272a, fire: 0xfacc15, collar: 0x71717a },
    { id: 'crimson_fang_fiendhound', labelZh: '赤狱裂甲深渊猎魔犬', hideA: 0x3b0a0a, hideB: 0x7f1d1d, fire: 0xf97316, collar: 0x27272a },
    { id: 'void_ember_hellhound', labelZh: '虚空暗火深渊猎魔犬', hideA: 0x1e1b4b, hideB: 0x31102f, fire: 0xf43f5e, collar: 0x3f3f46 },
  ]),
  red_stag: Object.freeze([
    { id: 'autumn_russet_stag', labelZh: '金秋枣红皇冠牡鹿', upperA: 0x923c16, upperB: 0xac4a1c, lower: 0xc9723b, antler: 0xe7d7be },
    { id: 'dark_timber_monarch', labelZh: '深林暗褐巨角鹿王', upperA: 0x5c2b16, upperB: 0x78381d, lower: 0x9a5533, antler: 0xd6c3a5 },
    { id: 'amber_dappled_stag', labelZh: '琥珀金斑叉角赤鹿', upperA: 0xb45309, upperB: 0xd97706, lower: 0xeab308, antler: 0xfef3c7 },
    { id: 'frost_ash_hart', labelZh: '银霜灰褐高地雄鹿', upperA: 0x78685a, upperB: 0x948272, lower: 0xb8a99a, antler: 0xf8fafc },
  ]),
  forest_doe: Object.freeze([
    { id: 'dappled_chestnut_doe', labelZh: '暖栗梅花斑纹牝鹿', upperA: 0xc26a28, upperB: 0xda7d32, lower: 0xe8a35c },
    { id: 'honey_fawn_doe', labelZh: '蜜金浅斑林间牝鹿', upperA: 0xd97706, upperB: 0xf59e0b, lower: 0xfde68a },
    { id: 'russet_wood_doe', labelZh: '深秋红褐橡林牝鹿', upperA: 0x9a3412, upperB: 0xb45309, lower: 0xd98a43 },
    { id: 'mist_tawny_doe', labelZh: '晨雾浅褐溪畔牝鹿', upperA: 0xa17c5b, upperB: 0xb8926f, lower: 0xdcc0a3 },
  ]),
  highland_ibex: Object.freeze([
    { id: 'slate_crag_ibex', labelZh: '岩灰黑脊螺旋角盘羊', flankA: 0x6e6052, flankB: 0x827363, cape: 0x3b332c, horn: 0xe7dbc6 },
    { id: 'ochre_cliff_ibex', labelZh: '赭石金角断崖盘羊', flankA: 0x8c5a32, flankB: 0xa66e3f, cape: 0x4a2c16, horn: 0xfef3c7 },
    { id: 'silver_frost_ibex', labelZh: '霜白银背雪峰盘羊', flankA: 0x94a3b8, flankB: 0xcbd5e1, cape: 0x475569, horn: 0xf8fafc },
    { id: 'charcoal_basalt_ibex', labelZh: '玄武乌褐巨角盘羊', flankA: 0x44403c, flankB: 0x57534e, cape: 0x1c1917, horn: 0xd6c7b2 },
  ]),
  frost_winter_wolf: Object.freeze([
    { id: 'glacial_white_wolf', labelZh: '极寒霜白巨冬狼', coatA: 0xf8fafc, coatB: 0xdbeafe, accent: 0x93c5fd },
    { id: 'silver_mane_winter_wolf', labelZh: '银鬃苍蓝冰原头狼', coatA: 0xcbd5e1, coatB: 0x94a3b8, accent: 0x38bdf8 },
    { id: 'storm_ash_winter_wolf', labelZh: '暴雪铁灰极北冬狼', coatA: 0x64748b, coatB: 0x94a3b8, accent: 0xe0f2fe },
    { id: 'aurora_pale_wolf', labelZh: '极光冰青雪原狼', coatA: 0xe0f2fe, coatB: 0xbae6fd, accent: 0x7dd3fc },
  ]),
  wild_boar: Object.freeze([
    { id: 'oak_dark_bristle', labelZh: '乌褐刚毛橡林野猪', coatA: 0x3f2a1d, coatB: 0x543826, mane: 0x1c130d },
    { id: 'rust_ridge_boar', labelZh: '赤褐铁鬃山地野猪', coatA: 0x5c2d16, coatB: 0x783c1e, mane: 0x29150c },
    { id: 'grizzled_ash_boar', labelZh: '霜鬃灰背老野猪', coatA: 0x57534e, coatB: 0x44403c, mane: 0xa8a29e },
    { id: 'striped_young_sounder', labelZh: '金纹褐毛林间野猪', coatA: 0x6b4423, coatB: 0x8c5a2b, mane: 0xd97706 },
  ]),
  red_fox: Object.freeze([
    { id: 'vermilion_meadow_fox', labelZh: '火红白尖蓬尾赤狐', coatA: 0xd9480f, coatB: 0xf97316, sock: 0x18181b },
    { id: 'cross_dark_saddle_fox', labelZh: '十字乌背金腹灵狐', coatA: 0x9a3412, coatB: 0x431407, sock: 0x09090b },
    { id: 'golden_amber_fox', labelZh: '金琥珀浅绒草甸狐', coatA: 0xd97706, coatB: 0xfbbf24, sock: 0x292524 },
    { id: 'silver_tip_russet_fox', labelZh: '银霜暗红橡林狐', coatA: 0x991b1b, coatB: 0x64748b, sock: 0x0f172a },
  ]),
  snow_hare: Object.freeze([
    { id: 'pure_arctic_white', labelZh: '纯白黑耳尖雪兔', coatA: 0xffffff, coatB: 0xf1f5f9, earTip: 0x0f172a },
    { id: 'blue_rime_hare', labelZh: '冰蓝霜影长耳雪兔', coatA: 0xe0f2fe, coatB: 0xcbd5e1, earTip: 0x1e293b },
    { id: 'molting_grey_snow_hare', labelZh: '银灰换毛高山雪兔', coatA: 0xe2e8f0, coatB: 0x94a3b8, earTip: 0x09090b },
    { id: 'cream_alpen_hare', labelZh: '暖白绒毛雪线兔', coatA: 0xfefce8, coatB: 0xe7e5e4, earTip: 0x292524 },
  ]),
  bactrian_pack_camel: Object.freeze([
    { id: 'sand_gold_caravan_camel', labelZh: '沙金织毯双峰行商驼', coatA: 0xb8864b, coatB: 0xd1a368, mane: 0x6e4726, rugA: 0x7f2b24, rugB: 0xb88635, copper: 0xb88946 },
    { id: 'walnut_steppe_camel', labelZh: '胡桃深褐波斯商队驼', coatA: 0x7c5333, coatB: 0x966946, mane: 0x422917, rugA: 0x274059, rugB: 0xc29243, copper: 0xc49552 },
    { id: 'frost_cream_bactrian', labelZh: '瀚海霜白重装双峰驼', coatA: 0xd6cbb8, coatB: 0xebe3d5, mane: 0x9e8c75, rugA: 0x6e2c26, rugB: 0x3b5466, copper: 0xb5833e },
    { id: 'ochre_gobi_camel', labelZh: '戈壁赭棕铜壶行商驼', coatA: 0x9c6639, coatB: 0xb57d4c, mane: 0x543319, rugA: 0x3d5438, rugB: 0xb87d32, copper: 0xc9964c },
  ]),
  steppe_hunting_falcon: Object.freeze([
    { id: 'chestnut_wind_saker', labelZh: '苍风栗褐游牧猎隼', backA: 0x6e472b, backB: 0x8c5e3c, breast: 0xebe1d1, beak: 0xc99a3e },
    { id: 'dapple_slate_saker', labelZh: '青骢岩灰金帐猎隼', backA: 0x4a5866, backB: 0x687887, breast: 0xedf0f2, beak: 0xb88c38 },
    { id: 'gobi_sand_falcon', labelZh: '瀚海沙金疾风猎隼', backA: 0x9e7444, backB: 0xba905e, breast: 0xf5eee0, beak: 0xc49335 },
    { id: 'frost_plume_gyrfalcon', labelZh: '霜羽银斑高原猎隼', backA: 0xbec8d1, backB: 0xdde3e8, breast: 0xf7f9fa, beak: 0x8c96a1 },
  ]),
  ancient_moss_treant: Object.freeze([
    { id: 'elder_oak_jade_moss', labelZh: '古橡苍苔琥珀瞳树人', barkA: 0x4a3b2c, barkB: 0x5e4c3a, mossA: 0x4d6b3c, mossB: 0x688750, eye: 0xd99b38 },
    { id: 'silver_birch_fern_treant', labelZh: '银桦翠藓林环古树人', barkA: 0x6e685f, barkB: 0x878177, mossA: 0x527344, mossB: 0x70915c, eye: 0xc99236 },
    { id: 'heartwood_autumn_moss', labelZh: '沉木金苔德鲁伊树人', barkA: 0x3b2d22, barkB: 0x524032, mossA: 0x6b7038, mossB: 0x878c4a, eye: 0xe0a642 },
    { id: 'hemlock_deep_lichen', labelZh: '铁杉青藓幽谷古树人', barkA: 0x383d36, barkB: 0x4d544a, mossA: 0x436345, mossB: 0x5c805e, eye: 0xc48c32 },
  ]),
  snow_crane: Object.freeze([
    { id: 'cloud_peak_cinnabar_crane', labelZh: '云顶雪羽朱砂丹顶鹤', plumeA: 0xf4f5f6, plumeB: 0xe2e6ea, wingBlack: 0x1e2229, crown: 0xa83228 },
    { id: 'frost_moon_silver_crane', labelZh: '霜月银翎高山丹顶鹤', plumeA: 0xe6ebf0, plumeB: 0xcfd8e2, wingBlack: 0x262b33, crown: 0x992e24 },
    { id: 'alpen_warm_ivory_crane', labelZh: '晴雪素白修颈丹顶鹤', plumeA: 0xf7f5ef, plumeB: 0xe6e1d6, wingBlack: 0x1c1f24, crown: 0xb0382c },
    { id: 'star_vault_mist_crane', labelZh: '星穹冰羽隐修仙鹤', plumeA: 0xedf2f7, plumeB: 0xd5e0eb, wingBlack: 0x222830, crown: 0x9e3229 },
  ]),
  clockwork_carrier_beetle: Object.freeze([
    { id: 'antique_bronze_gear_beetle', labelZh: '古铜黄铜发条勘探甲虫', shellA: 0x8c6239, shellB: 0xb5894c, gear: 0xc99e52, lens: 0xd99636 },
    { id: 'mithril_steel_beetle', labelZh: '秘银暗钢发条驮甲虫', shellA: 0x5c6873, shellB: 0x84929e, gear: 0xb89248, lens: 0xd19438 },
    { id: 'patina_copper_beetle', labelZh: '铜绿古锈考古发条甲虫', shellA: 0x6e5239, shellB: 0x4f7363, gear: 0xb58842, lens: 0xc98c32 },
    { id: 'black_iron_brass_beetle', labelZh: '黑铁黄铜重装勘探甲虫', shellA: 0x3b3835, shellB: 0x59534d, gear: 0xc49446, lens: 0xde9e3b },
  ]),
  mistfen_giant_salamander: Object.freeze([
    { id: 'peat_ochre_spotted_olm', labelZh: '泥炭赭金斑纹大鲵', skinA: 0x4a3d33, skinB: 0x615043, spot: 0xa67c46, gill: 0x8f4b43 },
    { id: 'olive_moss_fen_salamander', labelZh: '苍苔暗橄榄草泽灵螈', skinA: 0x3b4738, skinB: 0x50614c, spot: 0x8a9966, gill: 0x854942 },
    { id: 'slate_stream_giant_newt', labelZh: '溪石青褐羽鳃大鲵', skinA: 0x454c52, skinB: 0x5c656e, spot: 0x9c8668, gill: 0x94524a },
    { id: 'amber_silt_alchemist_axolotl', labelZh: '琥珀泥褐炼金灵螈', skinA: 0x594230, skinB: 0x735640, spot: 0xb88c52, gill: 0x994f45 },
  ]),
  river_beaver: Object.freeze([
    { id: 'chestnut_gloss_beaver', labelZh: '油亮栗褐筑坝河狸', furA: 0x5c3c24, furB: 0x754f33, belly: 0x8f6b4e, tail: 0x382e28 },
    { id: 'walnut_timber_beaver', labelZh: '胡桃深褐啃木河狸', furA: 0x452d1c, furB: 0x5e3e28, belly: 0x785840, tail: 0x2e2520 },
    { id: 'amber_creek_beaver', labelZh: '暖棕金绒溪湾河狸', furA: 0x734b2b, furB: 0x8f613b, belly: 0xa87f5a, tail: 0x3d322b },
    { id: 'grizzled_lodge_beaver', labelZh: '霜褐老练水坝河狸', furA: 0x574a3f, furB: 0x706154, belly: 0x918274, tail: 0x332c28 },
  ]),
  snow_leopard: Object.freeze([
    { id: 'silver_rosette_ounce', labelZh: '银灰炭黑玫瑰斑雪豹', coatA: 0xc4c9ce, coatB: 0xdde2e6, belly: 0xf2f4f7, rosette: 0x33383d },
    { id: 'frost_smoke_snow_leopard', labelZh: '霜白烟灰长尾雪豹', coatA: 0xd8dde2, coatB: 0xedf0f2, belly: 0xf7f9fa, rosette: 0x3d434a },
    { id: 'alpen_buff_snow_leopard', labelZh: '暖沙银灰高岩雪豹', coatA: 0xbcb4a8, coatB: 0xd6cfc4, belly: 0xefeae2, rosette: 0x38332e },
    { id: 'crag_slate_snow_leopard', labelZh: '苍岩铁灰冰峰雪豹', coatA: 0x9da5ad, coatB: 0xb8c0c7, belly: 0xe6eaed, rosette: 0x292d33 },
  ]),
  alpine_marmot: Object.freeze([
    { id: 'warm_umber_sentry_marmot', labelZh: '暖褐奶油腹放哨旱獭', furA: 0x785538, furB: 0x946b48, belly: 0xd9c2a3, cap: 0x422f20 },
    { id: 'slate_buff_meadow_marmot', labelZh: '岩灰黄褐草甸旱獭', furA: 0x6e6256, furB: 0x8a7b6c, belly: 0xd4c7b8, cap: 0x3b352f },
    { id: 'golden_chestnut_marmot', labelZh: '金栗肥硕高山旱獭', furA: 0x8a5c32, furB: 0xa87444, belly: 0xe3cca8, cap: 0x4a3019 },
    { id: 'frosted_ridge_marmot', labelZh: '霜背深褐雪线旱獭', furA: 0x574333, furB: 0x78624e, belly: 0xc9b8a6, cap: 0x2e231b },
  ]),
  coastal_sea_turtle: Object.freeze([
    { id: 'olive_amber_loggerhead', labelZh: '古橄榄琥珀盾板海龟', shellA: 0x4a593d, shellB: 0x786b43, skin: 0x6b7558, plastron: 0xd6c79c },
    { id: 'kelp_slate_green_turtle', labelZh: '海藻青褐巨型海龟', shellA: 0x3b4f4f, shellB: 0x5e6e54, skin: 0x596b61, plastron: 0xcfc4a3 },
    { id: 'ochre_reef_hawksbill', labelZh: '礁石赭褐花纹海龟', shellA: 0x634832, shellB: 0x8a6848, skin: 0x78624a, plastron: 0xdecba6 },
    { id: 'moss_sand_sea_turtle', labelZh: '苔绿沙金浅滩海龟', shellA: 0x4f6342, shellB: 0x8c7b4f, skin: 0x6e7856, plastron: 0xe0d2ad },
  ]),
  truffle_wild_boar: Object.freeze([
    { id: 'oakroot_dark_truffler', labelZh: '橡根乌褐寻松露野猪', coatA: 0x3b2a1e, coatB: 0x523b2b, mane: 0x211710, tusk: 0xe6dac6 },
    { id: 'peat_grizzled_boar', labelZh: '泥炭霜鬃拱土老野猪', coatA: 0x4a433d, coatB: 0x635a52, mane: 0x8c8278, tusk: 0xded4c3 },
    { id: 'chestnut_bristle_truffler', labelZh: '栗棕金鬃敏鼻松露猪', coatA: 0x593822, coatB: 0x754c30, mane: 0x382214, tusk: 0xede2ce },
    { id: 'timber_iron_tusk_boar', labelZh: '深林铁灰巨牙松露猪', coatA: 0x363432, coatB: 0x4f4b47, mane: 0x1c1b1a, tusk: 0xe3d8c6 },
  ]),
  steppe_saiga_antelope: Object.freeze([
    { id: 'sand_camel_saiga', labelZh: '沙驼黄环角高鼻羚羊', coatA: 0xb88e58, coatB: 0xcfa66e, belly: 0xefe7da, horn: 0xd9c29c },
    { id: 'ochre_steppe_saiga', labelZh: '荒原暖赭迁徙赛加羚', coatA: 0xa67346, coatB: 0xbf8a5a, belly: 0xebe0d0, horn: 0xcfb68e },
    { id: 'winter_silver_saiga', labelZh: '冬毛银沙寒原高鼻羚', coatA: 0xcfc8bc, coatB: 0xe3ddd3, belly: 0xf5f2ed, horn: 0xd4c3a8 },
    { id: 'amber_plateau_saiga', labelZh: '戈壁琥珀黄疾驰羚羊', coatA: 0xc29652, coatB: 0xd9b06c, belly: 0xf2eadc, horn: 0xdec8a0 },
  ]),
  forest_badger: Object.freeze([
    { id: 'silver_striped_set_badger', labelZh: '银灰背黑白面纹花獾', coatA: 0x5c6066, coatB: 0x7d828a, stripeLight: 0xf2f0eb, stripeDark: 0x1f2124 },
    { id: 'charcoal_oak_badger', labelZh: '炭黑橡林掘穴花獾', coatA: 0x3d4045, coatB: 0x595e66, stripeLight: 0xebe8e1, stripeDark: 0x17181a },
    { id: 'umber_woodland_badger', labelZh: '暖灰褐林间夜巡獾', coatA: 0x665c52, coatB: 0x85796d, stripeLight: 0xf0ece3, stripeDark: 0x26211d },
    { id: 'frosted_elder_badger', labelZh: '霜白银背古林老獾', coatA: 0x737880, coatB: 0x999fa8, stripeLight: 0xf7f5f0, stripeDark: 0x242629 },
  ]),
  meadow_ringneck_pheasant: Object.freeze([
    { id: 'ochre_gold_ringneck', labelZh: '暗金赭栗白颈环草甸雉', plumeA: 0x8c5228, plumeB: 0xb57438, neckHex: 0x244738, wattle: 0x993329 },
    { id: 'bronze_olive_pheasant', labelZh: '古铜橄榄长尾环颈雉', plumeA: 0x755832, plumeB: 0x997545, neckHex: 0x28453d, wattle: 0x8c3228 },
    { id: 'russet_autumn_pheasant', labelZh: '霜秋赤栗金斑草甸雉', plumeA: 0x7d3b24, plumeB: 0xa35636, neckHex: 0x1f4033, wattle: 0xa1382e },
    { id: 'wheaten_hen_pheasant', labelZh: '麦金褐斑草甸雌羽雉', plumeA: 0x8f734c, plumeB: 0xb09268, neckHex: 0x6e583b, wattle: 0x7d4b3a },
  ]),
  coastal_pelican: Object.freeze([
    { id: 'ivory_ochre_pouch_pelican', labelZh: '素白灰翼赭黄囊鹈鹕', plumeA: 0xebeef2, plumeB: 0xc2c9d1, wingTip: 0x333942, pouch: 0xc98a3c },
    { id: 'silver_brown_bay_pelican', labelZh: '银褐海湾木栈大鹈鹕', plumeA: 0xd4d0c8, plumeB: 0x9e988e, wingTip: 0x2e2c29, pouch: 0xb87d35 },
    { id: 'sand_white_harbor_pelican', labelZh: '暖白沙金喉囊港湾鹈鹕', plumeA: 0xf2efe9, plumeB: 0xcfc8bc, wingTip: 0x383633, pouch: 0xd49642 },
    { id: 'dusk_slate_pier_pelican', labelZh: '暮灰乌羽渔港大鹈鹕', plumeA: 0xc4cbd1, plumeB: 0x7a848f, wingTip: 0x22262b, pouch: 0xbf8339 },
  ]),
  coral_giant_hermit_crab: Object.freeze([
    { id: 'terracotta_conch_hermit', labelZh: '赤陶沙赭旋螺寄居蟹', crabA: 0x9e4e33, crabB: 0xb86648, shellA: 0xc4a47c, shellB: 0x8c6d4b },
    { id: 'umber_ivory_whelk_hermit', labelZh: '暗棕象牙塔螺寄居蟹', crabA: 0x7d4432, crabB: 0x995843, shellA: 0xd9cbb8, shellB: 0x9e8c75 },
    { id: 'kelp_olive_spiral_hermit', labelZh: '海藻橄榄青螺寄居蟹', crabA: 0x596648, crabB: 0x73825e, shellA: 0xadb8a0, shellB: 0x727d66 },
    { id: 'amber_sandstone_hermit', labelZh: '琥珀砂岩海螺寄居蟹', crabA: 0x8c6239, crabB: 0xa8794a, shellA: 0xcfb58c, shellB: 0x947952 },
  ]),
  lake_black_swan: Object.freeze([
    { id: 'velvet_ebony_black_swan', labelZh: '丝绒炭黑雪边黑天鹅', plumeA: 0x22252a, plumeB: 0x32363d, trim: 0xedeff2, bill: 0x9e342b },
    { id: 'dusk_slate_black_swan', labelZh: '暮灰乌羽明镜湖黑天鹅', plumeA: 0x2e3238, plumeB: 0x434952, trim: 0xe6e9ed, bill: 0x943129 },
    { id: 'peat_ink_black_swan', labelZh: '墨褐暗羽芦荡黑天鹅', plumeA: 0x292422, plumeB: 0x3d3633, trim: 0xebe6df, bill: 0xa3392e },
    { id: 'iron_mist_black_swan', labelZh: '苍铁乌金双栖黑天鹅', plumeA: 0x1c2026, plumeB: 0x2e3540, trim: 0xf0f4f7, bill: 0x96322a },
  ]),
  obsidian_basilisk: Object.freeze([
    { id: 'cracked_basalt_hexapod', labelZh: '干裂玄武六足黑曜巨蜥', scaleA: 0x26272b, scaleB: 0x3b3d42, ridge: 0x525459, eye: 0xd98a2b },
    { id: 'volcanic_ash_basilisk', labelZh: '火山灰褐重鳞六足巨蜥', scaleA: 0x332e2b, scaleB: 0x4a433e, ridge: 0x665c54, eye: 0xc97f28 },
    { id: 'slag_iron_basilisk', labelZh: '铁渣青黑玄武岩巨蜥', scaleA: 0x1f2429, scaleB: 0x323a42, ridge: 0x4b5661, eye: 0xde9232 },
    { id: 'cinder_ochre_basilisk', labelZh: '赭炭熔渣脊刺六足巨蜥', scaleA: 0x2e2522, scaleB: 0x473934, ridge: 0x695248, eye: 0xd4862a },
  ]),
  ash_cinder_vulture: Object.freeze([
    { id: 'soot_ruff_cinder_vulture', labelZh: '炭褐灰白颈绒火山秃鹫', plumeA: 0x38322e, plumeB: 0x524943, ruff: 0xcfc9c0, skin: 0xb8a396 },
    { id: 'basalt_slate_vulture', labelZh: '玄武铁灰热流盘旋秃鹫', plumeA: 0x33363b, plumeB: 0x4d5259, ruff: 0xd6dce0, skin: 0xafa39c },
    { id: 'scorched_umber_vulture', labelZh: '焦土暗棕宽翼火山鹫', plumeA: 0x45352b, plumeB: 0x614c3e, ruff: 0xd9cfc2, skin: 0xc2ab9b },
    { id: 'ash_mantle_elder_vulture', labelZh: '苍灰霜领高空老秃鹫', plumeA: 0x4a4a48, plumeB: 0x696865, ruff: 0xe3e1dc, skin: 0xb5a69e },
  ]),
  swamp_snapping_turtle: Object.freeze([
    { id: 'peat_moss_spiked_snapper', labelZh: '泥炭苔绿三棱棘背鳄龟', shellA: 0x384232, shellB: 0x4f5c43, skin: 0x4a523e, belly: 0x9e9478 },
    { id: 'deadwood_umber_snapper', labelZh: '枯木暗褐重甲沼泽鳄龟', shellA: 0x3d3228, shellB: 0x57483a, skin: 0x4f4336, belly: 0x998b73 },
    { id: 'silt_iron_elder_snapper', labelZh: '铁泥青灰古泽巨鳄龟', shellA: 0x333b3b, shellB: 0x4a5454, skin: 0x424a4a, belly: 0x969487 },
    { id: 'leaf_olive_bog_snapper', labelZh: '腐叶橄榄锯齿棘鳄龟', shellA: 0x474a32, shellB: 0x636647, skin: 0x575940, belly: 0xa89f80 },
  ]),
  cavern_crystal_stag_beetle: Object.freeze([
    { id: 'iron_amber_quartz_stag', labelZh: '黑铁古铜烟琥珀锹甲虫', shellA: 0x2b2927, shellB: 0x473f38, horn: 0x5e4938, crystal: 0xc98a38 },
    { id: 'steel_olive_mineral_stag', labelZh: '暗钢橄榄矿晶巨锹甲', shellA: 0x262e33, shellB: 0x3d4a52, horn: 0x4f5e66, crystal: 0x9eb078 },
    { id: 'bronze_ochre_vein_stag', labelZh: '深褐赤铜矿脉锹甲虫', shellA: 0x382820, shellB: 0x543c30, horn: 0x73523d, crystal: 0xd49642 },
    { id: 'basalt_smoky_crystal_stag', labelZh: '玄武墨黑烟晶锹甲虫', shellA: 0x1f2024, shellB: 0x33353b, horn: 0x45474f, crystal: 0xb89a68 },
  ]),
  frost_musk_ox: Object.freeze([
    { id: 'tundra_dark_skirt_muskox', labelZh: '深褐长裙雪鞍极北麝牛', coatA: 0x382a20, coatB: 0x4f3c2e, saddle: 0xcfc4b2, horn: 0xd9ccb2 },
    { id: 'rime_ash_shaggy_muskox', labelZh: '霜灰乌褐冰原厚毛麝牛', coatA: 0x423d38, coatB: 0x5c554e, saddle: 0xdde0e3, horn: 0xd4c9b8 },
    { id: 'umbra_gold_saddle_muskox', labelZh: '黑棕金鞍冻原巨角麝牛', coatA: 0x2b211a, coatB: 0x403126, saddle: 0xc9b38c, horn: 0xe0d2b5 },
    { id: 'hoarfrost_elder_muskox', labelZh: '苍白霜披寒风头领麝牛', coatA: 0x59524a, coatB: 0x786f65, saddle: 0xebe8e4, horn: 0xded5c3 },
  ]),
  dune_fennec_fox: Object.freeze([
    { id: 'cream_sand_dune_fennec', labelZh: '奶油沙金大耳海岸沙狐', coatA: 0xd9b88c, coatB: 0xebd2ad, innerEar: 0xfaf6ee, tailTip: 0x38291e },
    { id: 'apricot_ochre_fennec', labelZh: '暖杏浅赭沙丘大耳灵狐', coatA: 0xcfa372, coatB: 0xe3be94, innerEar: 0xf7f1e6, tailTip: 0x332318 },
    { id: 'moon_sand_pale_fennec', labelZh: '银白月沙海风大耳狐', coatA: 0xe3dacb, coatB: 0xf2ece1, innerEar: 0xfcfaf5, tailTip: 0x423830 },
    { id: 'amber_driftwood_fennec', labelZh: '琥珀浅棕滩涂大耳沙狐', coatA: 0xc49562, coatB: 0xd9b082, innerEar: 0xf5eee2, tailTip: 0x2e2017 },
  ]),
  riverbank_otter: Object.freeze([
    { id: 'glossy_chestnut_otter', labelZh: '油亮栗褐白喉抱石水獭', furA: 0x593e2b, furB: 0x73523a, throat: 0xe8dfd3, stone: 0x787d82 },
    { id: 'walnut_stream_otter', labelZh: '深胡桃色清溪捕鱼水獭', furA: 0x422f21, furB: 0x5c4230, throat: 0xded4c6, stone: 0x697075 },
    { id: 'warm_amber_cream_otter', labelZh: '暖棕奶油颊浅滩水獭', furA: 0x6b4b32, furB: 0x856042, throat: 0xf0e7da, stone: 0x858a8f },
    { id: 'frosted_whisker_otter', labelZh: '银霜灰褐老练抱石水獭', furA: 0x574d45, furB: 0x70645a, throat: 0xe6e2dc, stone: 0x73787d },
  ]),

  // --- V18 18 Classic Isekai & Delicious-in-Dungeon Monsters / Creatures ---
  gelatinous_mana_slime: Object.freeze([
    { id: 'azure_pure_water_slime', labelZh: '苍蓝净水魔核凝胶史莱姆', jellyA: 0x2f7ea8, jellyB: 0x53a7cf, jellyC: 0x1d5575, gleam: 0xbfe8fa, core: 0x7dd3fc },
    { id: 'emerald_herb_slime', labelZh: '翠绿药草魔核凝胶史莱姆', jellyA: 0x2f7d4e, jellyB: 0x52a872, jellyC: 0x1e5435, gleam: 0xc2f0d1, core: 0x6ee7b7 },
    { id: 'crimson_fire_oil_slime', labelZh: '绯红火油魔核凝胶史莱姆', jellyA: 0x9e362f, jellyB: 0xc95649, jellyC: 0x6e221d, gleam: 0xf7cbc4, core: 0xfda4af },
  ]),
  walking_shriek_mushroom: Object.freeze([
    { id: 'brown_white_spot_shroom', labelZh: '褐伞白斑迷宫阔伞走路菇', capA: 0x7a4a2b, capB: 0x965f3a, spot: 0xf2ece1, gill: 0xd9cbb8, stalk: 0xebe3d5 },
    { id: 'biolum_azure_cap_shroom', labelZh: '荧光幽蓝夜光阔伞走路菇', capA: 0x264b6e, capB: 0x386d9c, spot: 0x93e2fa, gill: 0x9abfd4, stalk: 0xdbe7ed, glowSpot: true },
    { id: 'ochre_chanterelle_shroom', labelZh: '金褐杏香阔伞走路菇', capA: 0x9c6b28, capB: 0xbd8738, spot: 0xf7efd9, gill: 0xe3cfab, stalk: 0xf0e7d2 },
  ]),
  treasure_chest_mimic: Object.freeze([
    { id: 'oak_crimson_hermit_mimic', labelZh: '橡木铁箍赤甲寄居蟹宝箱怪', woodA: 0x693f24, woodB: 0x4f2e19, band: 0x2c3036, shellA: 0xa83228, shellB: 0xc94a3a, tooth: 0xdbeafe, gem: 0xf43f5e },
    { id: 'walnut_amber_hermit_mimic', labelZh: '深檀黄铜琥珀螯寄居宝箱怪', woodA: 0x4a2f20, woodB: 0x362116, band: 0x997941, shellA: 0xb55d24, shellB: 0xd47a39, tooth: 0xfef3c7, gem: 0x38bdf8 },
    { id: 'blackiron_coral_hermit_mimic', labelZh: '黑铁秘箱绯珊寄居宝箱怪', woodA: 0x2e3238, woodB: 0x1f2328, band: 0x6b7885, shellA: 0x992b3d, shellB: 0xbd4257, tooth: 0xe0f2fe, gem: 0xfbbf24 },
  ]),
  screaming_mandrake: Object.freeze([
    { id: 'aged_ginseng_mandrake', labelZh: '黄褐老参尖叫曼德拉草', rootA: 0xb08959, rootB: 0x8f6b3e, leafA: 0x3b6e38, leafB: 0x558f4d, mouth: 0x5c2320 },
    { id: 'cream_tender_mandrake', labelZh: '乳白嫩根尖叫曼德拉草', rootA: 0xd9c5a3, rootB: 0xb8a07a, leafA: 0x467d42, leafB: 0x66a35e, mouth: 0x6e2b27 },
    { id: 'crimson_bloodroot_mandrake', labelZh: '赤参秘药尖叫曼德拉草', rootA: 0x8c4638, rootB: 0x693126, leafA: 0x2f5c3b, leafB: 0x467a52, mouth: 0x381210 },
  ]),
  colonial_living_armor: Object.freeze([
    { id: 'gothic_steel_violet_colony', labelZh: '哥特冷钢暗紫软体群生铠甲', plateA: 0x7d8a96, plateB: 0x586470, trim: 0x9e824c, fleshA: 0x6b326e, fleshGlow: 0xa855f7 },
    { id: 'verdigris_amber_colony', labelZh: '古青铜琥珀软体群生铠甲', plateA: 0x5f7367, plateB: 0x43544a, trim: 0xb08f4f, fleshA: 0x8c4f20, fleshGlow: 0xf59e0b },
    { id: 'blacksteel_crimson_colony', labelZh: '玄黑重钢绯红贝肉群生铠甲', plateA: 0x3d434a, plateB: 0x282c32, trim: 0x967a47, fleshA: 0x7d2633, fleshGlow: 0xef4444 },
  ]),
  basilisk_cockatrice: Object.freeze([
    { id: 'scarlet_comb_jade_cockatrice', labelZh: '鲜红锯冠翠斑蛇尾鸡蛇兽', plumeA: 0x6e533b, plumeB: 0x8a6a4d, comb: 0xc22929, beak: 0xd49b35, snakeA: 0x3c5e42, snakeB: 0x738c4a },
    { id: 'ashen_slate_viper_cockatrice', labelZh: '苍灰石羽紫斑蛇尾鸡蛇兽', plumeA: 0x5c636b, plumeB: 0x78808a, comb: 0xb5263b, beak: 0xc99332, snakeA: 0x464259, snakeB: 0x736b8c },
    { id: 'ochre_rooster_banded_cockatrice', labelZh: '赤褐雄羽金环蛇尾鸡蛇兽', plumeA: 0x7d462d, plumeB: 0x9c5b3b, comb: 0xd12c2c, beak: 0xdea53b, snakeA: 0x59482b, snakeB: 0x9c7f46 },
  ]),
  giant_dungeon_scorpion: Object.freeze([
    { id: 'obsidian_amber_broth_scorpion', labelZh: '黑曜重甲琥珀毒针迷宫大蝎', shellA: 0x23252b, shellB: 0x363a42, joint: 0x4d4339, sting: 0xf59e0b },
    { id: 'lacquer_crimson_cavern_scorpion', labelZh: '暗赤漆甲金针深层大蝎子', shellA: 0x451f22, shellB: 0x632d31, joint: 0x523c33, sting: 0xfbbf24 },
    { id: 'bronze_slate_emperor_scorpion', labelZh: '青铜岩甲翠毒迷宫帝王蝎', shellA: 0x2e3633, shellB: 0x44524c, joint: 0x595447, sting: 0xd97706 },
  ]),
  kelpie_water_steed: Object.freeze([
    { id: 'kelp_emerald_phosphor_kelpie', labelZh: '墨绿藻鬃幽蓝磷光水栖凯尔派', coatA: 0x264859, coatB: 0x36657a, kelpA: 0x224731, kelpB: 0x356948, glow: 0x38bdf8, fin: 0x5ca4b8 },
    { id: 'abyss_teal_siren_kelpie', labelZh: '深渊青蓝珊瑚藻鬃凯尔派', coatA: 0x1e3a4a, coatB: 0x2c556b, kelpA: 0x1d3d3b, kelpB: 0x2d5e59, glow: 0x67e8f9, fin: 0x4d8fa3 },
    { id: 'jade_torrent_foam_kelpie', labelZh: '碧涧翠影银沫藻鬃魔马', coatA: 0x2e5752, coatB: 0x437871, kelpA: 0x2a5233, kelpB: 0x3f754a, glow: 0x7dd3fc, fin: 0x7ab8b0 },
  ]),
  barometz_plant_lamb: Object.freeze([
    { id: 'gold_green_pod_cream_barometz', labelZh: '金绿果荚绵白植物羊巴罗梅茨', podA: 0x628238, podB: 0x8ca346, vine: 0x3e5929, wool: 0xf2eadc, skin: 0xd6b89c },
    { id: 'rose_calyx_apricot_barometz', labelZh: '绯绿花萼暖杏绒毛植物羊', podA: 0x6e6e36, podB: 0x997a45, vine: 0x42542b, wool: 0xf5e3ce, skin: 0xcfa98c },
    { id: 'jade_pod_silver_wool_barometz', labelZh: '翠玉果荚银绒秘境植物羊', podA: 0x457348, podB: 0x679663, vine: 0x2e4d31, wool: 0xe8ecf0, skin: 0xc7b8ad },
  ]),
  crimson_labyrinth_red_dragon: Object.freeze([
    { id: 'crimson_furnace_labyrinth_dragon', labelZh: '赤红层鳞熔金胸炉深渊炎龙', scaleA: 0x8c2320, scaleB: 0xb0322c, scaleC: 0x5e1614, belly: 0x9e7649, horn: 0xd4c3a3, furnace: 0xf59e0b, memA: 0x73201d, memB: 0x4d1513 },
    { id: 'obsidian_ember_vein_dragon', labelZh: '黑曜赤脉炽炉迷宫古炎龙', scaleA: 0x422121, scaleB: 0x692927, scaleC: 0x291617, belly: 0x825f3d, horn: 0xc2b093, furnace: 0xf97316, memA: 0x57201e, memB: 0x361414 },
    { id: 'burnished_cinder_sovereign_dragon', labelZh: '古铜赤金胸炉深层霸主炎龙', scaleA: 0x963824, scaleB: 0xbd4c31, scaleC: 0x6b2618, belly: 0xb08a58, horn: 0xe0d0b4, furnace: 0xfbbf24, memA: 0x803020, memB: 0x541f15 },
  ]),
  dungeon_cleaner_beetle: Object.freeze([
    { id: 'mossy_ashlar_cleaner_beetle', labelZh: '青苔灰石砖拟态迷宫清道夫', stoneA: 0x646a70, stoneB: 0x4e5459, mortar: 0x363a3e, moss: 0x4b6e3d, shell: 0x2e2a27 },
    { id: 'sandstone_ruin_cleaner_beetle', labelZh: '黄砂古砖拟态遗迹清道夫虫', stoneA: 0x8c7a5b, stoneB: 0x706046, mortar: 0x4a3f2f, moss: 0x5c733d, shell: 0x382e24 },
    { id: 'basalt_crypt_cleaner_beetle', labelZh: '玄武暗砖拟态深渊清道夫虫', stoneA: 0x41464d, stoneB: 0x2f3338, mortar: 0x1f2226, moss: 0x3b5e47, shell: 0x212326 },
  ]),
  appraisal_grimoire_beholder: Object.freeze([
    { id: 'crimson_gilt_grimoire_eye', labelZh: '绯皮烫金禁忌魔导书凝视魔', coverA: 0x6e2226, coverB: 0x4f171a, gold: 0xb89248, page: 0xe8dec8, iris: 0x38bdf8, pupil: 0x1e1b4b },
    { id: 'indigo_astral_grimoire_eye', labelZh: '深靛星纹古魔导书凝视魔', coverA: 0x253352, coverB: 0x192338, gold: 0xc29d52, page: 0xebe3d0, iris: 0xf59e0b, pupil: 0x3b0764 },
    { id: 'obsidian_forbidden_grimoire_eye', labelZh: '黑曜秘银禁咒魔导书凝视魔', coverA: 0x2b2d33, coverB: 0x1b1d21, gold: 0x9fb1bd, page: 0xded5c1, iris: 0xef4444, pupil: 0x09090b },
  ]),
  horned_almiraj_rabbit: Object.freeze([
    { id: 'snow_pearl_horn_almiraj', labelZh: '雪白绒毛珍珠金角一角兔', furA: 0xf0ede6, furB: 0xdcd6ca, innerEar: 0xe3b8b3, hornA: 0xd9b466, hornB: 0xf7eed7, eye: 0xb91c1c },
    { id: 'chestnut_fawn_horn_almiraj', labelZh: '浅栗暖绒螺旋金角一角兔', furA: 0xb88f69, furB: 0x997350, innerEar: 0xdba8a2, hornA: 0xc9a04f, hornB: 0xf2e4c4, eye: 0x7c2d12 },
    { id: 'cream_cloud_horn_almiraj', labelZh: '奶油绒毛琥珀独角草原兔', furA: 0xe8dcc4, furB: 0xcfbe9f, innerEar: 0xe0b1ab, hornA: 0xd1a756, hornB: 0xfaf2de, eye: 0x991b1b },
  ]),
  dungeon_orc_forager: Object.freeze([
    { id: 'olive_spice_sack_orc_forager', labelZh: '橄榄绿皮背袋半兽人采食兵', skinA: 0x586e46, skinB: 0x445735, leather: 0x5c3e28, sack: 0xa8926d, wood: 0x6e492c, steel: 0x8e9ba6 },
    { id: 'ochre_tusker_orc_forager', labelZh: '灰褐巨牙山岳半兽人采食兵', skinA: 0x6b614b, skinB: 0x544b39, leather: 0x4d3321, sack: 0x9c8663, wood: 0x5e3d24, steel: 0x7d8994 },
    { id: 'moss_deep_orc_provisioner', labelZh: '深苔暗绿迷宫半兽人膳猎兵', skinA: 0x455c47, skinB: 0x334735, leather: 0x63442d, sack: 0xb39d78, wood: 0x754e30, steel: 0x98a5b0 },
  ]),
  kobold_trapwright: Object.freeze([
    { id: 'russet_hound_kobold_trapwright', labelZh: '赤褐犬吻迷宫狗头人机关匠', furA: 0x8f5634, furB: 0x6e4025, muzzle: 0xd4b896, vest: 0x4a3525, iron: 0x636c75, lamp: 0xfbbf24 },
    { id: 'sand_jackal_kobold_sapper', labelZh: '沙黄尖耳坑道狗头人机关师', furA: 0xa88254, furB: 0x87663f, muzzle: 0xe3cca8, vest: 0x543c2b, iron: 0x586069, lamp: 0xf59e0b },
    { id: 'soot_slate_kobold_tinker', labelZh: '煤灰黑背深层狗头人锁匠', furA: 0x524c47, furB: 0x3b3633, muzzle: 0xc7b6a1, vest: 0x5e3d28, iron: 0x737d87, lamp: 0x38bdf8 },
  ]),
  harpy_cliff_songstress: Object.freeze([
    { id: 'azure_windcrest_harpy', labelZh: '苍青风冠渐层羽翼断崖歌姬', skin: 0xe3c8b2, plumeA: 0x355c7d, plumeB: 0x5b89a6, plumeTip: 0xc7e2f0, crest: 0xd4a853, talon: 0x8c6d3f },
    { id: 'amber_dawn_plume_harpy', labelZh: '暖金霞羽风冠鹰身女妖歌姬', skin: 0xdfc2ab, plumeA: 0x82442b, plumeB: 0xb0653e, plumeTip: 0xf0d5b8, crest: 0xd9b05b, talon: 0x7a5c32 },
    { id: 'storm_silver_plume_harpy', labelZh: '银岚灰羽断崖风咏鹰身女妖', skin: 0xdcd0c6, plumeA: 0x4b5563, plumeB: 0x717d8c, plumeTip: 0xe2e8f0, crest: 0x9ec5db, talon: 0x6e6252 },
  ]),
  dryad_blossom_spirit: Object.freeze([
    { id: 'birch_sakura_antler_dryad', labelZh: '白桦木纹粉樱鹿角古树花灵', barkA: 0xd9d2c5, barkB: 0xa89f91, woodHorn: 0x6e4f36, leaf: 0x4b7845, blossomA: 0xd98a9c, blossomB: 0xf2c9d2, glow: 0xfef08a },
    { id: 'golden_maple_antler_dryad', labelZh: '金桦秋枫鹿角古树花灵树精', barkA: 0xd4c8b4, barkB: 0x9e907a, woodHorn: 0x5c3f28, leaf: 0x8c622b, blossomA: 0xc9643b, blossomB: 0xebad6b, glow: 0xfde047 },
    { id: 'moon_wisteria_antler_dryad', labelZh: '月桦紫藤鹿角幽林花灵树精', barkA: 0xe0ddd7, barkB: 0xaba69e, woodHorn: 0x57483d, leaf: 0x3d6b58, blossomA: 0x8e74b8, blossomB: 0xc7b8e6, glow: 0xa5f3fc },
  ]),
  demon_general_dullahan: Object.freeze([
    { id: 'darkgold_hellfire_dullahan', labelZh: '暗金裂甲幽蓝冥火无头统帅', armorA: 0x32363d, armorB: 0x202329, goldCrack: 0xa88746, cape: 0x5e2424, bone: 0xcfc4b0, flame: 0x38bdf8 },
    { id: 'crimson_eclipse_dullahan', labelZh: '玄钢裂金绯狱冥火无头骑士', armorA: 0x2b2629, armorB: 0x1a1719, goldCrack: 0xb58d43, cape: 0x471c22, bone: 0xc7b9a3, flame: 0xef4444 },
    { id: 'verdigris_soulfire_dullahan', labelZh: '古铜裂纹幽绿魂火杜拉汉', armorA: 0x293633, armorB: 0x1b2422, goldCrack: 0x9c8249, cape: 0x38283b, bone: 0xd1c8b6, flame: 0x34d399 },
  ]),

  // --- V19 R2-04: 24 Plain-Named Foundational 5-Tier Natural Fauna Morphs ---
  sparrow: Object.freeze([
    { id: 'tree_brown_sparrow', labelZh: '褐羽麻雀', backA: 0x7c5335, backB: 0x5c3c24, belly: 0xe5ddd0, cheek: 0xf8fafc,spot: 0x26201c, beak: 0x443931 },
    { id: 'russet_house_sparrow', labelZh: '栗冠麻雀', backA: 0x8c4e2b, backB: 0x69391f, belly: 0xded6c8, cheek: 0xf1f5f9, spot: 0x1f1b18, beak: 0x3b332c },
  ]),
  crow: Object.freeze([
    { id: 'gloss_black_crow', labelZh: '乌鸦', backA: 0x1c2026, backB: 0x2a303a, belly: 0x171a20, beak: 0x383d45 },
    { id: 'hooded_ash_crow', labelZh: '灰背乌鸦', backA: 0x4b525c, backB: 0x23272e, belly: 0x3c424a, beak: 0x2b3038 },
  ]),
  squirrel: Object.freeze([
    { id: 'red_pine_squirrel', labelZh: '红棕松鼠', furA: 0xa64b24, furB: 0xc26232, belly: 0xf3ece1, cone: 0x5c3a21 },
    { id: 'grey_oak_squirrel', labelZh: '灰褐松鼠', furA: 0x6e6a64, furB: 0x8a847c, belly: 0xf1eee9, cone: 0x54351e },
  ]),
  frog: Object.freeze([
    { id: 'pond_green_frog', labelZh: '池塘青蛙', skinA: 0x4a7c38, skinB: 0x659949, belly: 0xdce6b8, stripe: 0x2f4f24 },
    { id: 'reed_olive_frog', labelZh: '芦苇青蛙', skinA: 0x5c6e35, skinB: 0x788c46, belly: 0xe2dfc0, stripe: 0x3a4522 },
  ]),
  river_crab: Object.freeze([
    { id: 'olive_brook_crab', labelZh: '青背河蟹', shellA: 0x4d5942, shellB: 0x667356, belly: 0xd6ceb8, claw: 0x7c6244 },
    { id: 'ochre_stream_crab', labelZh: '赭壳河蟹', shellA: 0x785236, shellB: 0x946846, belly: 0xded4c1, claw: 0xa36f46 },
  ]),
  field_mouse: Object.freeze([
    { id: 'wheat_field_mouse', labelZh: '褐毛田鼠', furA: 0x7c634c, furB: 0x94785e, belly: 0xe3dad0, ear: 0xc49c8e },
    { id: 'grey_meadow_vole', labelZh: '灰毛田鼠', furA: 0x686560, furB: 0x807c76, belly: 0xdedbd6, ear: 0xb8968a },
  ]),
  hedgehog: Object.freeze([
    { id: 'woodland_hedgehog', labelZh: '林间刺猬', spineA: 0x524234, spineB: 0xcbbfa8, face: 0x8c755e, belly: 0xd9cbb8 },
    { id: 'sandy_meadow_hedgehog', labelZh: '草甸刺猬', spineA: 0x665442, spineB: 0xded2bc, face: 0x9e856c, belly: 0xe6dac8 },
  ]),
  wild_hare: Object.freeze([
    { id: 'tawny_meadow_hare', labelZh: '草甸野兔', furA: 0x94714b, furB: 0xb08a60, belly: 0xede6dc, earTip: 0x26211d },
    { id: 'russet_hill_hare', labelZh: '丘陵野兔', furA: 0x825a3a, furB: 0x9e714c, belly: 0xe8dfd3, earTip: 0x1f1b18 },
  ]),
  hen_and_rooster: Object.freeze([
    { id: 'farmyard_hen', labelZh: '农家母鸡', plumeA: 0xa86438, plumeB: 0xc47e4e, tail: 0x6e3f22, comb: 0xc22b2b, beak: 0xd99f36 },
    { id: 'farmyard_rooster', labelZh: '红冠公鸡', plumeA: 0x9e3e1f, plumeB: 0xd47a2c, tail: 0x1c362e, comb: 0xd62424, beak: 0xe0a838 },
  ]),
  mallard_duck: Object.freeze([
    { id: 'drake_emerald_mallard', labelZh: '绿头公野鸭', head: 0x1d5c3f, breast: 0x6b3a26, bodyA: 0x9aa1a8, bodyB: 0x7d858c, speculum: 0x25568a, bill: 0xd9a62e },
    { id: 'mottled_brown_hen_duck', labelZh: '麻羽母野鸭', head: 0x785a3f, breast: 0x8c6b4a, bodyA: 0x9c7b58, bodyB: 0x6e5238, speculum: 0x25568a, bill: 0xb87e32 },
  ]),
  seagull: Object.freeze([
    { id: 'white_silver_seagull', labelZh: '白羽海鸥', mantleA: 0xbec8d4, mantleB: 0x9aa6b5, body: 0xf8fafc, tip: 0x1e2229, bill: 0xe5a928 },
    { id: 'slate_wing_seagull', labelZh: '灰翼海鸥', mantleA: 0x738091, mantleB: 0x596575, body: 0xf4f6f8, tip: 0x14171c, bill: 0xd99824 },
  ]),
  badger: Object.freeze([
    { id: 'striped_eurasian_badger', labelZh: '黑白纹狗獾', coatA: 0x5c6066, coatB: 0x787d85, white: 0xf2f0eb, black: 0x1c1e22 },
    { id: 'brown_hill_badger', labelZh: '灰褐狗獾', coatA: 0x695e54, coatB: 0x85786c, white: 0xede9e1, black: 0x24201c },
  ]),
  salmon_trout: Object.freeze([
    { id: 'rainbow_stream_trout', labelZh: '溪流虹鳟', backA: 0x3b5949, backB: 0x567865, stripe: 0xc96b6b, belly: 0xe3e8eb, spot: 0x262e2a },
    { id: 'silver_river_salmon', labelZh: '银鳞鳟鱼', backA: 0x455869, backB: 0x6b8294, stripe: 0xb87b6a, belly: 0xedf2f5, spot: 0x242c33 },
  ]),
  sheep: Object.freeze([
    { id: 'white_pasture_sheep', labelZh: '白毛绵羊', woolA: 0xf4f3ee, woolB: 0xdedad0, skin: 0xd9b8a6, hoof: 0x3a3836 },
    { id: 'blackface_pasture_sheep', labelZh: '黑面绵羊', woolA: 0xf0eee8, woolB: 0xd6d1c7, skin: 0x242220, hoof: 0x1c1b1a },
  ]),
  goat: Object.freeze([
    { id: 'white_bearded_goat', labelZh: '白毛山羊', coatA: 0xebe8e1, coatB: 0xd4cfc5, horn: 0x8c7b65, beard: 0xf7f5f0, hoof: 0x383430 },
    { id: 'brown_ridge_goat', labelZh: '褐毛山羊', coatA: 0x855e3f, coatB: 0x9e7350, horn: 0x594c3d, beard: 0x453122, hoof: 0x292420 },
  ]),
  spotted_deer: Object.freeze([
    { id: 'chestnut_sika_deer', labelZh: '栗毛梅花鹿', coatA: 0xb8662c, coatB: 0xcf7a3c, spot: 0xf7f3eb, belly: 0xede4d5, antler: 0xd9c8ae },
    { id: 'amber_sika_doe', labelZh: '暖棕梅花鹿', coatA: 0xa65824, coatB: 0xbf6c34, spot: 0xf5efe4, belly: 0xe8dece, antler: 0xcfbda2 },
  ]),
  gray_wolf: Object.freeze([
    { id: 'timber_gray_wolf', labelZh: '森林灰狼', coatA: 0x5c6169, coatB: 0x7c828c, ruff: 0xcfd4dc, belly: 0xdde1e6, eye: 0xd99b26 },
    { id: 'dark_alpha_gray_wolf', labelZh: '深灰头狼', coatA: 0x3d424a, coatB: 0x59606b, ruff: 0xb8c0cc, belly: 0xcad0d9, eye: 0xe0a62b },
  ]),
  brown_bear: Object.freeze([
    { id: 'grizzly_brown_bear', labelZh: '棕熊', furA: 0x593a24, furB: 0x734d32, muzzle: 0x9c7858, claw: 0x2b2520 },
    { id: 'cinnamon_timber_bear', labelZh: '深褐棕熊', furA: 0x472d1c, furB: 0x613f28, muzzle: 0x8a684c, claw: 0x241f1b },
  ]),
  farm_ox: Object.freeze([
    { id: 'yellow_draft_ox', labelZh: '黄毛耕牛', coatA: 0x9e6b3b, coatB: 0xb8804c, muzzle: 0x523c2d, horn: 0xd9cdb8 },
    { id: 'dark_water_ox', labelZh: '乌褐耕牛', coatA: 0x4a423b, coatB: 0x61574e, muzzle: 0x2e2925, horn: 0xc4b8a3 },
  ]),
  moose_elk: Object.freeze([
    { id: 'northern_bull_moose', labelZh: '宽角驼鹿', coatA: 0x4a3322, coatB: 0x634630, leg: 0x9c8b78, antler: 0xd9cab2 },
    { id: 'dark_forest_moose', labelZh: '深林驼鹿', coatA: 0x3b291c, coatB: 0x523928, leg: 0x8c7c6b, antler: 0xcfc0a8 },
  ]),
  harbor_seal: Object.freeze([
    { id: 'spotted_silver_seal', labelZh: '斑纹海豹', skinA: 0x6e7882, skinB: 0x8c96a1, spot: 0x383f47, belly: 0xcfd6de },
    { id: 'slate_coastal_seal', labelZh: '灰背海豹', skinA: 0x555e69, skinB: 0x707b87, spot: 0x2b3038, belly: 0xbec7d1 },
  ]),
  baleen_whale: Object.freeze([
    { id: 'ocean_blue_slate_rorqual', labelZh: '深海须鲸', backA: 0x2c4257, backB: 0x3d5973, pleatA: 0xc8d4de, pleatB: 0x8fa3b5, mist: 0xf0f7fc },
    { id: 'humpback_dark_whale', labelZh: '灰黑须鲸', backA: 0x232c36, backB: 0x364352, pleatA: 0xdce4eb, pleatB: 0x9aa8b5, mist: 0xf5fafe },
  ]),
  giant_sea_turtle: Object.freeze([
    { id: 'ancient_green_sea_turtle', labelZh: '大海龟', shellA: 0x3d5238, shellB: 0x5c6e46, scute: 0x786842, skin: 0x5b6b53, plastron: 0xd6c9a3 },
    { id: 'deep_reef_giant_turtle', labelZh: '深海大海龟', shellA: 0x354a4a, shellB: 0x4f665c, scute: 0x6e5e3e, skin: 0x4e6159, plastron: 0xcfc29d },
  ]),
  woolly_mammoth: Object.freeze([
    { id: 'tundra_shaggy_mammoth', labelZh: '长毛猛犸象', furA: 0x59361e, furB: 0x73482a, skirt: 0x3b2212, tusk: 0xf2ead7 },
    { id: 'frost_umber_mammoth', labelZh: '霜褐长毛猛犸象', furA: 0x4a3222, furB: 0x634531, skirt: 0x2e1e14, tusk: 0xebe3d0 },
  ]),
});

export const FIVE_TIER_SIZE_CLASSES = Object.freeze({
  tiny_critter: Object.freeze({
    id: 'tiny_critter',
    tierIndex: 1,
    labelZh: '微型生物',
    minExtentM: 0.15,
    maxExtentM: 0.35,
    voxelSizeRange: Object.freeze([0.015, 0.018]),
    speciesIds: Object.freeze(['sparrow', 'crow', 'squirrel', 'frog', 'river_crab', 'field_mouse', 'hedgehog']),
  }),
  small_fauna: Object.freeze({
    id: 'small_fauna',
    tierIndex: 2,
    labelZh: '小型生物',
    minExtentM: 0.40,
    maxExtentM: 0.80,
    voxelSizeRange: Object.freeze([0.028, 0.032]),
    speciesIds: Object.freeze(['wild_hare', 'hen_and_rooster', 'mallard_duck', 'seagull', 'badger', 'salmon_trout']),
  }),
  medium_herd_predator: Object.freeze({
    id: 'medium_herd_predator',
    tierIndex: 3,
    labelZh: '中型群居与掠食生物',
    minExtentM: 0.90,
    maxExtentM: 1.60,
    voxelSizeRange: Object.freeze([0.050, 0.052]),
    speciesIds: Object.freeze(['sheep', 'goat', 'spotted_deer', 'wild_boar', 'gray_wolf']),
  }),
  large_beast: Object.freeze({
    id: 'large_beast',
    tierIndex: 4,
    labelZh: '大型兽类',
    minExtentM: 1.80,
    maxExtentM: 2.80,
    voxelSizeRange: Object.freeze([0.076, 0.084]),
    speciesIds: Object.freeze(['brown_bear', 'farm_ox', 'moose_elk', 'harbor_seal']),
  }),
  colossal_megafauna: Object.freeze({
    id: 'colossal_megafauna',
    tierIndex: 5,
    labelZh: '巨型自然巨兽',
    minExtentM: 4.20,
    maxExtentM: 13.50,
    voxelSizeRange: Object.freeze([0.145, 0.210]),
    speciesIds: Object.freeze(['baleen_whale', 'giant_sea_turtle', 'woolly_mammoth']),
  }),
});

export const FIVE_TIER_NATURAL_FAUNA_IDS = Object.freeze([
  ...FIVE_TIER_SIZE_CLASSES.tiny_critter.speciesIds,
  ...FIVE_TIER_SIZE_CLASSES.small_fauna.speciesIds,
  ...FIVE_TIER_SIZE_CLASSES.medium_herd_predator.speciesIds,
  ...FIVE_TIER_SIZE_CLASSES.large_beast.speciesIds,
  ...FIVE_TIER_SIZE_CLASSES.colossal_megafauna.speciesIds,
]);

export const FIVE_TIER_NATURAL_FAUNA_ID_SET = new Set(FIVE_TIER_NATURAL_FAUNA_IDS);

const SPECIES_TO_FIVE_TIER_CLASS = Object.freeze(
  Object.values(FIVE_TIER_SIZE_CLASSES).reduce((acc, tier) => {
    for (const sid of tier.speciesIds) acc[sid] = tier;
    return acc;
  }, {})
);

export function resolveFiveTierSizeClassForSpecies(creatureId = '') {
  const baseId = String(creatureId || '').split('__m')[0].trim().toLowerCase();
  return SPECIES_TO_FIVE_TIER_CLASS[baseId] || null;
}

const ISEKAI_V18_KINEMATIC_SPECIES_SET = new Set([
  'gelatinous_mana_slime',
  'walking_shriek_mushroom',
  'treasure_chest_mimic',
  'screaming_mandrake',
  'colonial_living_armor',
  'basilisk_cockatrice',
  'giant_dungeon_scorpion',
  'kelpie_water_steed',
  'barometz_plant_lamb',
  'crimson_labyrinth_red_dragon',
  'dungeon_cleaner_beetle',
  'appraisal_grimoire_beholder',
  'horned_almiraj_rabbit',
  'dungeon_orc_forager',
  'kobold_trapwright',
  'harpy_cliff_songstress',
  'dryad_blossom_spirit',
  'demon_general_dullahan',
]);

const HORNED_ASYMMETRY_SPECIES = new Set([
  'red_stag',
  'highland_ibex',
  'plateau_woolly_yak',
  'glacial_mammoth_calf',
  'wild_boar',
  'truffle_wild_boar',
  'steppe_saiga_antelope',
  'frost_musk_ox',
  'cavern_crystal_stag_beetle',
  'abyssal_hellhound',
  'skeletal_dreadsteed',
]);

/**
 * Deterministically derives an individual creature's genetic phenotype from `variantSeed`:
 *   - Stature / height / girth polymorphism spanning `0.76x ~ 1.34x` (eliminating clone uniformity!)
 *   - Multi-allele coat / plumage color morph (`coatMorphIndex`, `coatMorphId`, `coatLabelZh`)
 *   - Left/Right horn, antler, or tusk asymmetry (`leftHornScale`, `rightHornScale`, `tineDelta`)
 */
export function resolveCreatureGeneticPhenotype(creatureId = '', variantSeed = 0, options = {}) {
  const baseId = String(creatureId || 'wild_fauna').split('__m')[0];
  const s = Math.trunc(Number(variantSeed) || 0);
  const morphList = SPECIES_GENETIC_MORPH_CATALOG[baseId] || null;
  const morphCount = morphList ? morphList.length : 4;

  if (s === 0 && !options.forceRandomOnZero) {
    const m0 = morphList ? morphList[0] : null;
    return {
      creatureId: baseId,
      variantSeed: 0,
      overallScale: 1.0,
      heightScale: 1.0,
      girthScale: 1.0,
      lengthScale: 1.0,
      ageRankTier: 'prime_adult',
      ageRankLabelZh: '壮年体',
      coatMorphIndex: 0,
      coatMorphId: m0 ? m0.id : 'canonical_morph_0',
      coatLabelZh: m0 ? m0.labelZh : '原生毛色',
      morphSpec: m0,
      hasCargoPanniers: Boolean(options.hasCargoPanniers),
      hornAsymmetry: {
        leftHornScale: 1.0,
        rightHornScale: 1.0,
        leftBranchBonus: 0,
        rightBranchBonus: 0,
        isAsymmetric: false,
      },
    };
  }

  const hScale = hashPhenotypeSeed(s, 11, baseId);
  const hBuild = hashPhenotypeSeed(s, 29, baseId);
  const hCoat = hashPhenotypeSeed(s, 47, baseId);
  const hHorn = hashPhenotypeSeed(s, 71, baseId);

  // Full biological stature spectrum (0.82x..1.28x for V18 Isekai/Dungeon species, 0.76x..1.34x for legacy fauna)
  const isIsekaiV18 = ISEKAI_V18_MONSTER_ID_SET.has(baseId);
  const isFiveTierNatural = FIVE_TIER_NATURAL_FAUNA_ID_SET.has(baseId);
  const minScaleLim = isFiveTierNatural ? 0.92 : isIsekaiV18 ? 0.82 : 0.76;
  const maxScaleLim = isFiveTierNatural ? 1.08 : isIsekaiV18 ? 1.28 : 1.34;
  const uScale = (hScale % 10000) / 9999.0;
  const rawOverall = minScaleLim + uScale * (maxScaleLim - minScaleLim);
  const overallScale = Number(Math.max(minScaleLim, Math.min(maxScaleLim, Number(options.overrideOverallScale || rawOverall))).toFixed(3));

  // Independent lean/leggy vs stocky/broad body build anisotropy clamped to [minScaleLim, maxScaleLim]
  const leanBias = (((hBuild & 0x3ff) / 1023.0) - 0.5) * 0.14;
  const lengthBias = ((((hBuild >>> 10) & 0x3ff) / 1023.0) - 0.5) * 0.10;
  const heightScale = Number(Math.max(minScaleLim, Math.min(maxScaleLim, overallScale * (1.0 + leanBias * 0.65))).toFixed(3));
  const girthScale = Number(Math.max(minScaleLim, Math.min(maxScaleLim, overallScale * (1.0 - leanBias * 0.75))).toFixed(3));
  const lengthScale = Number(Math.max(minScaleLim, Math.min(maxScaleLim, overallScale * (1.0 + lengthBias * 0.55))).toFixed(3));

  let ageRankTier = 'prime_adult';
  let ageRankLabelZh = '壮年体';
  if (overallScale <= 0.86) {
    ageRankTier = 'juvenile';
    ageRankLabelZh = '幼年体';
  } else if (overallScale <= 0.95) {
    ageRankTier = 'subadult';
    ageRankLabelZh = '青年体';
  } else if (overallScale >= 1.24) {
    ageRankTier = 'alpha_leader';
    ageRankLabelZh = '族群头领';
  } else if (overallScale >= 1.13) {
    ageRankTier = 'veteran';
    ageRankLabelZh = '健硕成体';
  }

  const coatMorphIndex = options.coatMorphIndex !== undefined
    ? Math.abs(Math.trunc(options.coatMorphIndex)) % morphCount
    : hCoat % morphCount;
  const mSpec = morphList ? morphList[coatMorphIndex] : null;

  const isHorned = HORNED_ASYMMETRY_SPECIES.has(baseId);
  let leftHornScale = 1.0;
  let rightHornScale = 1.0;
  let leftBranchBonus = 0;
  let rightBranchBonus = 0;
  if (isHorned) {
    const hornFactor = overallScale < 0.88 ? 0.68 : overallScale > 1.20 ? 1.18 : 0.96;
    const asymDelta = (((hHorn % 100) / 99.0) - 0.5) * 0.34;
    leftHornScale = Number(Math.max(0.56, Math.min(1.32, hornFactor + asymDelta)).toFixed(3));
    rightHornScale = Number(Math.max(0.56, Math.min(1.32, hornFactor - asymDelta * 0.85)).toFixed(3));
    leftBranchBonus = (hHorn & 3) === 0 ? -1 : (hHorn & 3) === 3 ? 1 : 0;
    rightBranchBonus = ((hHorn >>> 3) & 3) === 1 ? -1 : ((hHorn >>> 3) & 3) === 2 ? 1 : 0;
  }

  const hasCargoPanniers = Boolean(options.hasCargoPanniers || (baseId === 'meadow_donkey' && Math.abs(s) >= 900000));

  return {
    creatureId: baseId,
    variantSeed: s,
    overallScale,
    heightScale,
    girthScale,
    lengthScale,
    ageRankTier,
    ageRankLabelZh,
    coatMorphIndex,
    coatMorphId: mSpec ? mSpec.id : `morph_${coatMorphIndex}`,
    coatLabelZh: mSpec ? mSpec.labelZh : `多态色型${coatMorphIndex + 1}`,
    morphSpec: mSpec,
    hasCargoPanniers,
    hornAsymmetry: {
      leftHornScale,
      rightHornScale,
      leftBranchBonus,
      rightBranchBonus,
      isAsymmetric: Math.abs(leftHornScale - rightHornScale) >= 0.06 || leftBranchBonus !== rightBranchBonus,
    },
  };
}

function seedToScaleJitter(variantSeed = 0) {
  return resolveCreatureGeneticPhenotype('generic', variantSeed).overallScale;
}

/**
 * Sculpts a smoothly tapered 3D bone/capsule segment between (x0,y0,z0) and (x1,y1,z1)
 * interpolating radius from r0 to r1.
 */
function sculptTaperedSegment(vol, x0, y0, z0, x1, y1, z1, r0, r1, colOrFn, matFlag) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const dist = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(dist * 1.85));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    const r = r0 + (r1 - r0) * t;
    if (r <= 0.72) {
      vol.set(
        Math.round(cx),
        Math.round(cy),
        Math.round(cz),
        typeof colOrFn === 'function' ? colOrFn(cx | 0, cy | 0, cz | 0) : colOrFn,
        matFlag
      );
    } else {
      vol.sphere(cx, cy, cz, r, colOrFn, matFlag);
    }
  }
  return vol;
}

/**
 * Sculpts a multi-spar dragon wing with positive winding (no negative scale).
 */
function sculptDragonWingVolume(isLeft, sparHex, sparMat, memA, memB, clawHex, emberTipHex = 0) {
  const sx = 15;
  const sy = 11;
  const sz = 11;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const rootX = isLeft ? sx - 2 : 1;
  const dir = isLeft ? -1 : 1;

  const elbowX = rootX + dir * 5;
  const wristX = rootX + dir * 9;
  const tipX = rootX + dir * 13;

  sculptTaperedSegment(vol, rootX, 5, 6, elbowX, 7, 7, 1.25, 1.05, sparHex, sparMat);
  sculptTaperedSegment(vol, elbowX, 7, 7, wristX, 9, 8, 1.05, 0.9, sparHex, sparMat);
  sculptTaperedSegment(vol, wristX, 9, 8, tipX, 7, 5, 0.85, 0.65, sparHex, sparMat);

  vol.line(wristX, 9, 8, wristX, 10, 10, 0.6, clawHex, MAT_MATTE);

  const f1X = rootX + dir * 11;
  const f2X = rootX + dir * 8;
  const f3X = rootX + dir * 4;
  vol.line(wristX, 9, 8, f1X, 4, 2, 0.6, sparHex, sparMat);
  vol.line(wristX, 9, 8, f2X, 2, 1, 0.6, sparHex, sparMat);
  vol.line(elbowX, 7, 7, f3X, 2, 2, 0.6, sparHex, sparMat);

  const memFn = dither2(memA, memB, 140);
  const fillTri = (ax, ay, az, bx, by, bz, cx, cy, cz) => {
    const stepsU = 14;
    for (let iu = 0; iu <= stepsU; iu++) {
      const u = iu / stepsU;
      const stepsV = Math.max(1, Math.ceil((1 - u) * 14));
      for (let iv = 0; iv <= stepsV; iv++) {
        const v = (1 - u) * (iv / stepsV);
        const w = 1 - u - v;
        const px = Math.round(ax * u + bx * v + cx * w);
        const py = Math.round(ay * u + by * v + cy * w);
        const pz = Math.round(az * u + bz * v + cz * w);
        if (vol.inBounds(px, py, pz) && vol.get(px, py, pz) === 0) {
          vol.set(px, py, pz, memFn(px, py, pz), MAT_MATTE);
        }
      }
    }
  };

  fillTri(wristX, 9, 8, tipX, 7, 5, f1X, 4, 2);
  fillTri(wristX, 9, 8, f1X, 4, 2, f2X, 2, 1);
  fillTri(wristX, 9, 8, elbowX, 7, 7, f2X, 2, 1);
  fillTri(elbowX, 7, 7, f2X, 2, 1, f3X, 2, 2);
  fillTri(rootX, 5, 6, elbowX, 7, 7, f3X, 2, 2);

  if (emberTipHex) {
    vol.set(tipX, 7, 5, emberTipHex, MAT_EMISSIVE);
    vol.set(f1X, 4, 2, emberTipHex, MAT_EMISSIVE);
  }

  return {
    vol,
    offset: { x: -rootX, y: -5, z: -6 },
  };
}

function faceDirectionOnRig(rigGroup, dx, dz, turnSpeed = 12.0, dt = 0.016) {
  if (!rigGroup || (Math.abs(dx) < 1e-5 && Math.abs(dz) < 1e-5)) return;
  const targetYaw = Math.atan2(dx, dz);
  if (!turnSpeed || turnSpeed <= 0) {
    rigGroup.rotation.y = targetYaw;
    return;
  }
  let diff = targetYaw - rigGroup.rotation.y;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  rigGroup.rotation.y += diff * Math.min(1, turnSpeed * dt);
}

function attachStandardRigBindings(root, creatureId, rigCategory, voxelSize, variantSeed, rigData, animateFn) {
  const baseCreatureId = String(creatureId).split('__m')[0];
  root.name = `CreatureRig_${baseCreatureId}`;
  const phenotype = rigData.geneticPhenotype || resolveCreatureGeneticPhenotype(baseCreatureId, variantSeed);
  rigData.geneticPhenotype = phenotype;
  if (
    phenotype.girthScale !== 1.0 ||
    phenotype.heightScale !== 1.0 ||
    phenotype.lengthScale !== 1.0
  ) {
    root.scale.set(phenotype.girthScale, phenotype.heightScale, phenotype.lengthScale);
  }

  root.bodyGroup = rigData.bodyGroup;
  root.headPivot = rigData.headPivot;
  root.limbFL = rigData.limbFL;
  root.limbFR = rigData.limbFR;
  root.limbBL = rigData.limbBL;
  root.limbBR = rigData.limbBR;

  if (rigData.leftArmPivot) root.leftArmPivot = rigData.leftArmPivot;
  if (rigData.rightArmPivot) root.rightArmPivot = rigData.rightArmPivot;
  if (rigData.leftLegPivot) root.leftLegPivot = rigData.leftLegPivot;
  if (rigData.rightLegPivot) root.rightLegPivot = rigData.rightLegPivot;
  if (rigData.jawPivot) root.jawPivot = rigData.jawPivot;
  if (rigData.tailPivot) root.tailPivot = rigData.tailPivot;
  if (rigData.wingL) root.wingL = rigData.wingL;
  if (rigData.wingR) root.wingR = rigData.wingR;
  if (rigData.legs) root.legs = rigData.legs;
  if (rigData.eyestalks) root.eyestalks = rigData.eyestalks;
  if (rigData.abdomenPivot) root.abdomenPivot = rigData.abdomenPivot;
  if (rigData.crownHaloPivot) root.crownHaloPivot = rigData.crownHaloPivot;
  if (rigData.capePivot) root.capePivot = rigData.capePivot;
  if (rigData.earLPivot) root.earLPivot = rigData.earLPivot;
  if (rigData.earRPivot) root.earRPivot = rigData.earRPivot;
  if (rigData.corePivot) root.corePivot = rigData.corePivot;
  if (rigData.crownPivot) root.crownPivot = rigData.crownPivot;
  if (rigData.upperLidPivot) root.upperLidPivot = rigData.upperLidPivot;
  if (rigData.tonguePivot) root.tonguePivot = rigData.tonguePivot;
  if (rigData.clawLPivot) root.clawLPivot = rigData.clawLPivot;
  if (rigData.clawRPivot) root.clawRPivot = rigData.clawRPivot;
  if (rigData.fishPivots) root.fishPivots = rigData.fishPivots;
  if (rigData.innerGelPivot) root.innerGelPivot = rigData.innerGelPivot;
  if (rigData.ripplePivot) root.ripplePivot = rigData.ripplePivot;
  if (rigData.spoutPivot) root.spoutPivot = rigData.spoutPivot;
  if (rigData.trunkPivot) root.trunkPivot = rigData.trunkPivot;
  if (rigData.pineconePivot) root.pineconePivot = rigData.pineconePivot;

  rigData.creatureId = creatureId;
  rigData.rigCategory = rigCategory;
  rigData.voxelSize = voxelSize;
  rigData.variantSeed = variantSeed;
  rigData.animPhase = seedToPhase(variantSeed);
  rigData.animateFn = animateFn;

  const capturePivotRest = (piv) => {
    if (!piv || !piv.isObject3D) return piv;
    if (!piv.userData.restPos) {
      piv.userData.restPos = { x: piv.position.x, y: piv.position.y, z: piv.position.z };
    }
    if (!piv.userData.restRot) {
      piv.userData.restRot = { x: piv.rotation.x, y: piv.rotation.y, z: piv.rotation.z };
    }
    if (!piv.userData.restScale) {
      piv.userData.restScale = { x: piv.scale.x, y: piv.scale.y, z: piv.scale.z };
    }
    return piv;
  };

  const rigPivots = Object.assign({}, rigData.rigPivots || {});
  for (const [k, val] of Object.entries(rigData)) {
    if (k === 'rootRef' || k === 'rigPivots') continue;
    if (val && val.isObject3D) {
      capturePivotRest(val);
      if (!rigPivots[k]) rigPivots[k] = val;
    } else if (Array.isArray(val) && val.length > 0 && val[0]?.isObject3D) {
      val.forEach((item) => capturePivotRest(item));
      if (!rigPivots[k]) rigPivots[k] = val;
    }
  }
  for (const pv of Object.values(rigPivots)) {
    if (pv && pv.isObject3D) capturePivotRest(pv);
    else if (Array.isArray(pv)) pv.forEach((item) => capturePivotRest(item));
  }
  rigData.rigPivots = rigPivots;

  const ud = root.userData;
  ud.creatureId = baseCreatureId;
  ud.morphCacheId = creatureId;
  ud.rigCategory = rigCategory;
  ud.variantSeed = variantSeed;
  ud.geneticPhenotype = phenotype;
  ud.coatMorphId = phenotype.coatMorphId;
  ud.coatLabelZh = phenotype.coatLabelZh;
  ud.rig = rigData;
  ud.rigPivots = rigPivots;
  ud.animate = boundRigAnimate;
  ud.faceDirection = boundRigFaceDirection;
  return root;
}

function boundRigAnimate(state, elapsed, dt) {
  // Works if invoked via root.userData.animate(...) or via CreatureSculptFactory
  if (this && this.rig && this.rig.animateFn) {
    this.rig.animateFn(this.rig.rootRef, state, elapsed, dt);
  }
}

function boundRigFaceDirection(dx, dz, speed, dt) {
  if (this && this.rig && this.rig.rootRef) {
    faceDirectionOnRig(this.rig.rootRef, dx, dz, speed, dt);
  }
}

function dampValue(cur, target, rate, dt) {
  const k = Math.min(1, Math.max(0.01, dt * rate));
  return cur + (target - cur) * k;
}

/* ============================================================================
 * 3. Shared Procedural Rig Animators (Idle / Walk / Attack / Cast / Dead)
 * ========================================================================== */

function normalizeAnimState(rawState) {
  const s = String(rawState || 'idle').toLowerCase();
  if (s === 'run' || s === 'move' || s === 'patrol' || s === 'sprint') return 'walk';
  if (s === 'swing' || s === 'melee' || s === 'bite' || s === 'slash') return 'attack';
  if (s === 'casting' || s === 'spell' || s === 'roar' || s === 'breath' || s === 'howl') return 'cast';
  if (s === 'death' || s === 'downed' || s === 'corpse') return 'dead';
  if (s === 'walk' || s === 'attack' || s === 'cast' || s === 'dead') return s;
  return 'idle';
}

/**
 * Animator A: Biped / Giant / Colossus / Myconid / Boss Rig Animator
 */
function animateBipedOrColossusRig(group, rawState = 'idle', elapsed = 0, dt = 0.016) {
  const rig = group?.userData?.rig;
  if (!rig) return;
  const state = normalizeAnimState(rawState);
  const t = elapsed + rig.animPhase;
  const rate = rig.dampRate || 15.0;

  let bodyPitch = rig.restBodyPitch || 0;
  let bodyRoll = 0;
  let bodyYaw = 0;
  let bobY = 0;
  let headX = 0;
  let headY = 0;
  let headZ = 0;
  let lArmX = rig.restLArmX || 0;
  let rArmX = rig.restRArmX || 0;
  let lArmZ = rig.restLArmZ ?? 0.08;
  let rArmZ = rig.restRArmZ ?? -0.08;
  let lLegX = 0;
  let rLegX = 0;
  let rootFallX = 0;
  let rootFallZ = 0;
  let rootDropY = 0;

  const style = rig.combatStyle || 'heavy';

  if (state === 'dead') {
    rootFallX = -Math.PI * 0.46;
    rootDropY = rig.deadDropY ?? 0.14;
    lArmX = -0.35;
    rArmX = -0.25;
    lArmZ = 0.35;
    rArmZ = -0.35;
    headX = 0.28;
  } else if (state === 'walk') {
    const freq = rig.walkFreq || 7.2;
    const amp = rig.walkAmp || 0.62;
    const s = Math.sin(t * freq);
    lLegX = s * amp;
    rLegX = -s * amp;
    lArmX += -s * amp * 0.78;
    rArmX += s * amp * 0.78;
    bobY = Math.abs(Math.cos(t * freq)) * (rig.walkBob || 0.048);
    bodyRoll = s * 0.045;
    bodyPitch += 0.06;
    headY = -s * 0.05;
  } else if (state === 'attack') {
    const speed = style === 'dual' ? 6.8 : style === 'colossus' ? 3.8 : 4.8;
    const phase = ((elapsed * speed) % 1.0 + 1.0) % 1.0;
    if (style === 'dual') {
      const sA = Math.sin(phase * Math.PI * 2);
      rArmX = -1.35 + sA * 1.15;
      lArmX = -1.35 - sA * 1.15;
      bodyYaw = sA * 0.24;
      bodyPitch += 0.14;
      lLegX = 0.25;
      rLegX = -0.25;
    } else if (style === 'claw_rend') {
      const arc = phase < 0.38
        ? -2.35 * (phase / 0.38)
        : -2.35 + 2.95 * Math.min(1, (phase - 0.38) / 0.38);
      lArmX = arc;
      rArmX = arc * 0.94;
      lArmZ = 0.22;
      rArmZ = -0.22;
      bodyPitch += phase < 0.38 ? -0.14 : 0.24;
      headX = -0.25;
    } else {
      const arc = phase < 0.4
        ? -2.25 * (phase / 0.4)
        : -2.25 + 3.05 * Math.min(1, (phase - 0.4) / 0.36);
      rArmX = arc;
      lArmX = style === 'shield' ? -0.72 : -0.45;
      bodyYaw = phase < 0.4 ? -0.18 : 0.22;
      bodyPitch += phase < 0.4 ? -0.08 : 0.16;
      lLegX = 0.24;
      rLegX = -0.24;
    }
  } else if (state === 'cast') {
    const pulse = Math.sin(t * 5.6);
    if (style === 'fungal') {
      lArmX = -1.45 + pulse * 0.16;
      rArmX = -1.45 - pulse * 0.16;
      lArmZ = 0.55;
      rArmZ = -0.55;
      headZ = Math.sin(t * 3.8) * 0.14;
      headX = -0.18 + pulse * 0.08;
      bobY = 0.035 + Math.abs(pulse) * 0.03;
    } else {
      rArmX = -2.18 + pulse * 0.15;
      lArmX = -1.82 - pulse * 0.15;
      lArmZ = 0.34;
      rArmZ = -0.34;
      headX = -0.28;
      bobY = 0.05 + Math.sin(t * 4.2) * 0.035;
    }
  } else {
    const breath = Math.sin(t * (rig.idleFreq || 2.1));
    bobY = breath * (rig.idleBob || 0.016);
    lArmX += breath * 0.045;
    rArmX += -breath * 0.045;
    lArmZ += breath * 0.02;
    rArmZ += -breath * 0.02;
    headY = Math.sin(t * 0.85) * 0.09;
    if (style === 'fungal') {
      headZ = Math.sin(t * 1.35) * 0.07;
    }
  }

  group.rotation.x = dampValue(group.rotation.x, rootFallX, rate, dt);
  group.rotation.z = dampValue(group.rotation.z, rootFallZ, rate, dt);

  rig.bodyGroup.position.y = dampValue(rig.bodyGroup.position.y, rig.baseBodyY + bobY + rootDropY, rate, dt);
  rig.bodyGroup.rotation.x = dampValue(rig.bodyGroup.rotation.x, bodyPitch, rate, dt);
  rig.bodyGroup.rotation.y = dampValue(rig.bodyGroup.rotation.y, bodyYaw, rate, dt);
  rig.bodyGroup.rotation.z = dampValue(rig.bodyGroup.rotation.z, bodyRoll, rate, dt);

  rig.headPivot.position.y = dampValue(rig.headPivot.position.y, rig.baseHeadY + bobY + rootDropY, rate, dt);
  rig.headPivot.rotation.x = dampValue(rig.headPivot.rotation.x, headX, rate, dt);
  rig.headPivot.rotation.y = dampValue(rig.headPivot.rotation.y, headY, rate, dt);
  rig.headPivot.rotation.z = dampValue(rig.headPivot.rotation.z, headZ, rate, dt);

  rig.limbFL.position.y = dampValue(rig.limbFL.position.y, rig.baseShoulderY + bobY + rootDropY, rate, dt);
  rig.limbFR.position.y = dampValue(rig.limbFR.position.y, rig.baseShoulderY + bobY + rootDropY, rate, dt);
  rig.limbFL.rotation.x = dampValue(rig.limbFL.rotation.x, lArmX, rate, dt);
  rig.limbFR.rotation.x = dampValue(rig.limbFR.rotation.x, rArmX, rate, dt);
  rig.limbFL.rotation.z = dampValue(rig.limbFL.rotation.z, lArmZ, rate, dt);
  rig.limbFR.rotation.z = dampValue(rig.limbFR.rotation.z, rArmZ, rate, dt);

  rig.limbBL.position.y = dampValue(rig.limbBL.position.y, rig.baseHipY + rootDropY, rate, dt);
  rig.limbBR.position.y = dampValue(rig.limbBR.position.y, rig.baseHipY + rootDropY, rate, dt);
  rig.limbBL.rotation.x = dampValue(rig.limbBL.rotation.x, lLegX, rate, dt);
  rig.limbBR.rotation.x = dampValue(rig.limbBR.rotation.x, rLegX, rate, dt);

  if (rig.capePivot) {
    const capeWave = state === 'walk'
      ? 0.34 + Math.sin(t * 9.0) * 0.14
      : state === 'attack' || state === 'cast'
        ? 0.42 + Math.sin(t * 11.0) * 0.16
        : 0.12 + Math.sin(t * 2.2) * 0.05;
    rig.capePivot.rotation.x = dampValue(rig.capePivot.rotation.x, capeWave, rate, dt);
  }

  if (rig.crownHaloPivot) {
    const spinSpeed = state === 'cast' || state === 'attack' ? 3.4 : state === 'dead' ? 0.0 : 0.95;
    rig.crownHaloPivot.rotation.y += dt * spinSpeed;
    const haloLift = state === 'cast'
      ? 0.22 + Math.sin(t * 7.5) * 0.06
      : state === 'attack'
        ? 0.14
        : Math.sin(t * 2.5) * 0.045;
    rig.crownHaloPivot.position.y = dampValue(
      rig.crownHaloPivot.position.y,
      rig.baseHaloY + bobY + haloLift,
      rate,
      dt
    );
    rig.crownHaloPivot.rotation.z = Math.sin(t * 1.9) * 0.09;
  }
}

/**
 * Animator B: Quadruped & Winged Dragon Rig Animator (Owlbear, Dire Wolf, Bronze/Red Wyrmlings)
 */
function animateQuadrupedOrDragonRig(group, rawState = 'idle', elapsed = 0, dt = 0.016) {
  const rig = group?.userData?.rig;
  if (!rig) return;
  const state = normalizeAnimState(rawState);
  const t = elapsed + rig.animPhase;
  const rate = 15.0;

  let bodyY = rig.baseBodyY;
  let bodyZ = 0;
  let bodyPitch = 0;
  let bodyRoll = 0;
  let headY = rig.baseHeadY;
  let headZ = rig.baseHeadZ;
  let headPitch = 0;
  let headYaw = 0;
  let headRoll = 0;
  let jawOpen = 0;

  let flX = 0;
  let frX = 0;
  let blX = 0;
  let brX = 0;
  let flZ = 0;
  let frZ = 0;
  let flY = rig.baseFrontLegY;
  let frY = rig.baseFrontLegY;

  let tailYaw = 0;
  let tailPitch = rig.restTailPitch || 0;
  let wingFlap = rig.restWingAngle || 0.22;
  let wingPitch = 0;
  let rootRoll = 0;
  let rootDropY = 0;

  if (state === 'dead') {
    rootRoll = Math.PI * 0.46;
    rootDropY = -rig.baseBodyY * 0.52;
    flX = 0.35;
    frX = -0.25;
    blX = -0.32;
    brX = 0.28;
    headPitch = 0.22;
    wingFlap = -0.35;
  } else if (state === 'walk') {
    const freq = rig.walkFreq || 9.2;
    const amp = rig.walkAmp || 0.65;
    const s = Math.sin(t * freq);
    const c = Math.cos(t * freq);
    if (rig.gait === 'gallop') {
      flX = s * amp;
      frX = Math.sin(t * freq + 0.55) * amp;
      blX = -s * amp * 0.95;
      brX = -Math.sin(t * freq + 0.55) * amp * 0.95;
      bodyPitch = c * 0.085;
      bodyY += Math.abs(c) * 0.065;
    } else {
      flX = s * amp;
      brX = s * amp;
      frX = -s * amp;
      blX = -s * amp;
      bodyRoll = s * 0.05;
      bodyY += Math.abs(c) * 0.045;
    }
    headY += Math.abs(c) * 0.04;
    headPitch = 0.06;
    tailYaw = s * 0.32;
    wingFlap = 0.28 + Math.sin(t * freq) * 0.38;
  } else if (state === 'attack') {
    const phase = ((elapsed * 4.2) % 1.0 + 1.0) % 1.0;
    if (rig.rearsOnAttack) {
      const rear = phase < 0.72 ? Math.min(1, phase / 0.24) : Math.max(0, (1 - phase) / 0.28);
      bodyPitch = -0.82 * rear;
      bodyY += 0.36 * rear;
      headY += 0.48 * rear;
      headZ -= 0.16 * rear;
      headPitch = 0.42 * rear;
      jawOpen = 0.48 * rear;
      const slash = Math.sin(phase * Math.PI * 4) * 0.65 * rear;
      flY += 0.38 * rear;
      frY += 0.38 * rear;
      flX = -1.65 * rear + slash;
      frX = -1.65 * rear - slash;
      flZ = 0.28 * rear;
      frZ = -0.28 * rear;
      blX = 0.28 * rear;
      brX = 0.28 * rear;
    } else if (rig.hasWings) {
      const lunge = Math.sin(phase * Math.PI);
      bodyY += lunge * 0.22;
      bodyZ = lunge * 0.18;
      headZ += lunge * 0.18;
      jawOpen = phase > 0.2 && phase < 0.7 ? 0.62 : 0.12;
      wingFlap = 0.65 + Math.sin(phase * Math.PI * 2) * 0.55;
      flX = -0.95 * lunge;
      frX = -0.95 * lunge;
      tailPitch += 0.22 * lunge;
    } else {
      const lunge = phase < 0.45 ? phase / 0.45 : Math.max(0, (1 - phase) / 0.55);
      bodyZ = lunge * 0.24;
      headZ += lunge * 0.26;
      headPitch = -0.18 * lunge;
      jawOpen = phase < 0.42 ? 0.68 : 0.08;
      flX = -0.58 * lunge;
      frX = -0.42 * lunge;
      blX = 0.42 * lunge;
      brX = 0.42 * lunge;
      tailPitch += 0.25 * lunge;
    }
  } else if (state === 'cast') {
    const pulse = Math.sin(t * 6.4);
    if (rig.hasWings) {
      bodyY += 0.24 + Math.sin(t * 8.5) * 0.05;
      wingFlap = 0.45 + Math.sin(t * 11.0) * 0.58;
      wingPitch = 0.18;
      headPitch = 0.14;
      headZ += 0.12;
      jawOpen = 0.68 + pulse * 0.08;
      tailYaw = Math.sin(t * 5.0) * 0.28;
    } else {
      headPitch = -0.62;
      headY += 0.12;
      jawOpen = 0.56 + pulse * 0.08;
      flX = -0.15;
      frX = -0.15;
      tailPitch += 0.18;
    }
  } else {
    const breath = Math.sin(t * 2.3);
    bodyY += breath * 0.018;
    headY += breath * 0.016;
    headYaw = Math.sin(t * 0.9) * 0.11;
    if (rig.rearsOnAttack) {
      headRoll = Math.sin(t * 1.1) * 0.09;
    }
    jawOpen = Math.max(0, breath) * 0.12;
    tailYaw = Math.sin(t * 1.9) * 0.18;
    wingFlap = (rig.restWingAngle || 0.22) + breath * 0.11;
  }

  group.rotation.z = dampValue(group.rotation.z, rootRoll, rate, dt);

  rig.bodyGroup.position.y = dampValue(rig.bodyGroup.position.y, bodyY + rootDropY, rate, dt);
  rig.bodyGroup.position.z = dampValue(rig.bodyGroup.position.z, bodyZ, rate, dt);
  rig.bodyGroup.rotation.x = dampValue(rig.bodyGroup.rotation.x, bodyPitch, rate, dt);
  rig.bodyGroup.rotation.z = dampValue(rig.bodyGroup.rotation.z, bodyRoll, rate, dt);

  rig.headPivot.position.y = dampValue(rig.headPivot.position.y, headY, rate, dt);
  rig.headPivot.position.z = dampValue(rig.headPivot.position.z, headZ, rate, dt);
  rig.headPivot.rotation.x = dampValue(rig.headPivot.rotation.x, headPitch, rate, dt);
  rig.headPivot.rotation.y = dampValue(rig.headPivot.rotation.y, headYaw, rate, dt);
  rig.headPivot.rotation.z = dampValue(rig.headPivot.rotation.z, headRoll, rate, dt);

  if (rig.jawPivot) {
    rig.jawPivot.rotation.x = dampValue(rig.jawPivot.rotation.x, jawOpen, rate, dt);
  }

  rig.limbFL.position.y = dampValue(rig.limbFL.position.y, flY, rate, dt);
  rig.limbFR.position.y = dampValue(rig.limbFR.position.y, frY, rate, dt);
  rig.limbFL.rotation.x = dampValue(rig.limbFL.rotation.x, flX, rate, dt);
  rig.limbFR.rotation.x = dampValue(rig.limbFR.rotation.x, frX, rate, dt);
  rig.limbFL.rotation.z = dampValue(rig.limbFL.rotation.z, flZ, rate, dt);
  rig.limbFR.rotation.z = dampValue(rig.limbFR.rotation.z, frZ, rate, dt);
  rig.limbBL.rotation.x = dampValue(rig.limbBL.rotation.x, blX, rate, dt);
  rig.limbBR.rotation.x = dampValue(rig.limbBR.rotation.x, brX, rate, dt);

  if (rig.tailPivot) {
    rig.tailPivot.rotation.y = dampValue(rig.tailPivot.rotation.y, tailYaw, rate, dt);
    rig.tailPivot.rotation.x = dampValue(rig.tailPivot.rotation.x, tailPitch, rate, dt);
  }

  if (rig.isFlipperCrawler) {
    const flipSweep = (norm === 'walk' || raw === 'flee' || raw === 'startled_flee')
      ? Math.cos(t * (rig.walkFreq || 5.4)) * 0.36
      : Math.sin(t * 1.8) * 0.06;
    rig.limbFL.rotation.y = dampValue(rig.limbFL.rotation.y, flipSweep, rate, dt);
    rig.limbFR.rotation.y = dampValue(rig.limbFR.rotation.y, -flipSweep, rate, dt);
  }
  if (rig.midLimbL && rig.midLimbR) {
    const midTargetL = -flX * 0.92;
    const midTargetR = -frX * 0.92;
    rig.midLimbL.rotation.x = dampValue(rig.midLimbL.rotation.x, midTargetL, rate, dt);
    rig.midLimbR.rotation.x = dampValue(rig.midLimbR.rotation.x, midTargetR, rate, dt);
  }
  if (rig.gearPivot && norm !== 'dead') {
    const spinSpeed = (norm === 'walk' || raw === 'sprint' || raw === 'flee') ? 3.2 : 1.15;
    rig.gearPivot.rotation.y += dt * spinSpeed;
  }
  if (rig.wingL && rig.wingR) {
    rig.wingL.rotation.z = dampValue(rig.wingL.rotation.z, -wingFlap, rate, dt);
    rig.wingR.rotation.z = dampValue(rig.wingR.rotation.z, wingFlap, rate, dt);
    rig.wingL.rotation.x = dampValue(rig.wingL.rotation.x, wingPitch, rate, dt);
    rig.wingR.rotation.x = dampValue(rig.wingR.rotation.x, wingPitch, rate, dt);
  }
}

/**
 * Animator C: 8-Legged Phase Spider Animator
 */
function animatePhaseSpiderRig(group, rawState = 'idle', elapsed = 0, dt = 0.016) {
  const rig = group?.userData?.rig;
  if (!rig) return;
  const state = normalizeAnimState(rawState);
  const t = elapsed + rig.animPhase;
  const rate = 16.0;

  let bodyY = rig.baseBodyY;
  let bodyX = 0;
  let bodyZ = 0;
  let bodyPitch = 0;
  let headPitch = 0;
  let abdPitch = 0.08;
  let abdYaw = 0;

  if (state === 'dead') {
    bodyY = rig.baseBodyY * 0.42;
    abdPitch = -0.25;
    for (let i = 0; i < 4; i++) {
      rig.leftLegs[i].rotation.z = dampValue(rig.leftLegs[i].rotation.z, 0.88, rate, dt);
      rig.rightLegs[i].rotation.z = dampValue(rig.rightLegs[i].rotation.z, -0.88, rate, dt);
      rig.leftLegs[i].rotation.y = dampValue(rig.leftLegs[i].rotation.y, rig.restLegYaws[i], rate, dt);
      rig.rightLegs[i].rotation.y = dampValue(rig.rightLegs[i].rotation.y, -rig.restLegYaws[i], rate, dt);
    }
  } else if (state === 'walk') {
    const freq = 12.5;
    const phaseA = Math.sin(t * freq);
    const liftA = Math.max(0, Math.cos(t * freq));
    const phaseB = -phaseA;
    const liftB = Math.max(0, -Math.cos(t * freq));
    bodyY += Math.abs(phaseA) * 0.03;
    abdYaw = phaseA * 0.08;

    for (let i = 0; i < 4; i++) {
      const lIsA = i % 2 === 0;
      const lSweep = (lIsA ? phaseA : phaseB) * 0.28;
      const lLift = (lIsA ? liftA : liftB) * 0.26;
      const rSweep = (lIsA ? phaseB : phaseA) * 0.28;
      const rLift = (lIsA ? liftB : liftA) * 0.26;

      rig.leftLegs[i].rotation.y = dampValue(rig.leftLegs[i].rotation.y, rig.restLegYaws[i] + lSweep, rate, dt);
      rig.leftLegs[i].rotation.z = dampValue(rig.leftLegs[i].rotation.z, -lLift, rate, dt);
      rig.rightLegs[i].rotation.y = dampValue(rig.rightLegs[i].rotation.y, -rig.restLegYaws[i] - rSweep, rate, dt);
      rig.rightLegs[i].rotation.z = dampValue(rig.rightLegs[i].rotation.z, rLift, rate, dt);
    }
  } else if (state === 'attack') {
    const phase = ((elapsed * 4.8) % 1.0 + 1.0) % 1.0;
    const strike = phase < 0.42 ? phase / 0.42 : Math.max(0, (1 - phase) / 0.58);
    bodyPitch = -0.32 * strike;
    bodyZ = 0.22 * strike;
    headPitch = 0.26 * strike;
    abdPitch = 0.34 * strike;

    for (let i = 0; i < 4; i++) {
      const rearLift = i < 2 ? 0.65 * strike : 0.08 * strike;
      const fwdAim = i === 0 ? -0.35 * strike : 0;
      rig.leftLegs[i].rotation.z = dampValue(rig.leftLegs[i].rotation.z, -rearLift, rate, dt);
      rig.rightLegs[i].rotation.z = dampValue(rig.rightLegs[i].rotation.z, rearLift, rate, dt);
      rig.leftLegs[i].rotation.y = dampValue(rig.leftLegs[i].rotation.y, rig.restLegYaws[i] + fwdAim, rate, dt);
      rig.rightLegs[i].rotation.y = dampValue(rig.rightLegs[i].rotation.y, -rig.restLegYaws[i] - fwdAim, rate, dt);
    }
  } else if (state === 'cast') {
    bodyY += 0.22 + Math.sin(t * 7.5) * 0.06;
    bodyX = Math.sin(t * 28.0) * 0.045;
    abdPitch = 0.38 + Math.sin(t * 9.0) * 0.1;
    for (let i = 0; i < 4; i++) {
      const floatCurl = 0.24 + Math.sin(t * 6.0 + i) * 0.12;
      rig.leftLegs[i].rotation.z = dampValue(rig.leftLegs[i].rotation.z, floatCurl, rate, dt);
      rig.rightLegs[i].rotation.z = dampValue(rig.rightLegs[i].rotation.z, -floatCurl, rate, dt);
    }
  } else {
    const breath = Math.sin(t * 2.4);
    bodyY += breath * 0.022;
    abdPitch = 0.1 + breath * 0.06;
    headPitch = Math.sin(t * 3.8) * 0.05;
    for (let i = 0; i < 4; i++) {
      rig.leftLegs[i].rotation.y = dampValue(rig.leftLegs[i].rotation.y, rig.restLegYaws[i], rate, dt);
      rig.rightLegs[i].rotation.y = dampValue(rig.rightLegs[i].rotation.y, -rig.restLegYaws[i], rate, dt);
      rig.leftLegs[i].rotation.z = dampValue(rig.leftLegs[i].rotation.z, breath * 0.04, rate, dt);
      rig.rightLegs[i].rotation.z = dampValue(rig.rightLegs[i].rotation.z, -breath * 0.04, rate, dt);
    }
  }

  rig.bodyGroup.position.x = dampValue(rig.bodyGroup.position.x, bodyX, rate, dt);
  rig.bodyGroup.position.y = dampValue(rig.bodyGroup.position.y, bodyY, rate, dt);
  rig.bodyGroup.position.z = dampValue(rig.bodyGroup.position.z, bodyZ, rate, dt);
  rig.bodyGroup.rotation.x = dampValue(rig.bodyGroup.rotation.x, bodyPitch, rate, dt);
  rig.headPivot.rotation.x = dampValue(rig.headPivot.rotation.x, headPitch, rate, dt);
  rig.abdomenPivot.rotation.x = dampValue(rig.abdomenPivot.rotation.x, abdPitch, rate, dt);
  rig.abdomenPivot.rotation.y = dampValue(rig.abdomenPivot.rotation.y, abdYaw, rate, dt);
}

/**
 * Animator D: Floating Spectator Beholder Animator
 */
function animateGlassbackRig(group, rawState = 'idle', elapsed = 0, dt = 0.016) {
  const rig = group?.userData?.rig;
  if (!rig) return;
  const state = normalizeAnimState(rawState);
  const t = elapsed + rig.animPhase;
  const rate = 14.0;

  let hoverY = rig.baseHoverY + Math.sin(t * 2.2) * 0.11;
  let bodyPitch = 0;
  let bodyRoll = Math.sin(t * 1.4) * 0.06;
  let eyeYaw = Math.sin(t * 1.1) * 0.16;
  let eyePitch = Math.cos(t * 0.9) * 0.08;
  let jawOpen = 0.14 + Math.sin(t * 2.2) * 0.06;

  if (state === 'dead') {
    hoverY = 0.42;
    bodyPitch = 0.58;
    bodyRoll = 1.12;
    jawOpen = 0.35;
    eyeYaw = 0;
    eyePitch = 0.25;
  } else if (state === 'walk') {
    hoverY = rig.baseHoverY + Math.sin(t * 5.2) * 0.08;
    bodyPitch = 0.22;
    eyeYaw = 0;
    eyePitch = -0.14;
  } else if (state === 'attack') {
    const phase = ((elapsed * 4.5) % 1.0 + 1.0) % 1.0;
    const snap = Math.sin(phase * Math.PI);
    bodyPitch = 0.18 * snap;
    jawOpen = phase < 0.45 ? 0.68 : 0.06;
    eyePitch = 0.08;
  } else if (state === 'cast') {
    hoverY = rig.baseHoverY + 0.24 + Math.sin(t * 8.0) * 0.05;
    bodyRoll = Math.sin(t * 7.0) * 0.1;
    jawOpen = 0.52 + Math.sin(t * 9.0) * 0.08;
    eyeYaw = 0;
    eyePitch = 0;
  }

  rig.bodyGroup.position.y = dampValue(rig.bodyGroup.position.y, hoverY, rate, dt);
  rig.bodyGroup.rotation.x = dampValue(rig.bodyGroup.rotation.x, bodyPitch, rate, dt);
  rig.bodyGroup.rotation.z = dampValue(rig.bodyGroup.rotation.z, bodyRoll, rate, dt);

  rig.headPivot.rotation.y = dampValue(rig.headPivot.rotation.y, eyeYaw, rate, dt);
  rig.headPivot.rotation.x = dampValue(rig.headPivot.rotation.x, eyePitch, rate, dt);
  rig.jawPivot.rotation.x = dampValue(rig.jawPivot.rotation.x, jawOpen, rate, dt);

  for (let i = 0; i < rig.eyestalks.length; i++) {
    const stalk = rig.eyestalks[i];
    const pOff = i * 1.57;
    let sx = Math.sin(t * 2.8 + pOff) * 0.25;
    let sz = rig.stalkBaseRoll[i] + Math.cos(t * 2.3 + pOff) * 0.22;
    if (state === 'cast' || state === 'attack') {
      sx = 0.68 + Math.sin(t * 10.0 + pOff) * 0.1;
      sz = rig.stalkBaseRoll[i] * 0.45;
    } else if (state === 'dead') {
      sx = 0.85;
      sz = rig.stalkBaseRoll[i] * 1.45;
    }
    stalk.rotation.x = dampValue(stalk.rotation.x, sx, rate, dt);
    stalk.rotation.z = dampValue(stalk.rotation.z, sz, rate, dt);
  }
}

/* ============================================================================
 * 4. Individual High-Density Micro-Voxel Creature Builders (All 20 Rigs)
 * ========================================================================== */

function buildCustomHumanoidMonsterRig(id, rigCategory, vs, materials, variantSeed, spec) {
  const mats = resolveRigMaterials(materials);
  const parts = getOrBuildCreatureParts(id, vs, () => ({
    body: buildPartTemplate(
      id,
      'body',
      vs,
      { x: -spec.bodyCenter.x * vs, y: -spec.bodyCenter.y * vs, z: -spec.bodyCenter.z * vs },
      spec.sculptBody()
    ),
    head: buildPartTemplate(
      id,
      'head',
      vs,
      { x: -spec.headCenter.x * vs, y: -spec.headCenter.y * vs, z: -spec.headCenter.z * vs },
      spec.sculptHead()
    ),
    armL: buildPartTemplate(
      id,
      'armL',
      vs,
      { x: -spec.armLCenter.x * vs, y: -spec.armLCenter.y * vs, z: -spec.armLCenter.z * vs },
      spec.sculptArmL()
    ),
    armR: buildPartTemplate(
      id,
      'armR',
      vs,
      { x: -spec.armRCenter.x * vs, y: -spec.armRCenter.y * vs, z: -spec.armRCenter.z * vs },
      spec.sculptArmR()
    ),
    leg: buildPartTemplate(
      id,
      'leg',
      vs,
      { x: -spec.legCenter.x * vs, y: -spec.legCenter.y * vs, z: -spec.legCenter.z * vs },
      spec.sculptLeg()
    ),
    cape: spec.sculptCape
      ? buildPartTemplate(
          id,
          'cape',
          vs,
          { x: -spec.capeCenter.x * vs, y: -spec.capeCenter.y * vs, z: -spec.capeCenter.z * vs },
          spec.sculptCape()
        )
      : null,
    crownHalo: spec.sculptCrownHalo
      ? buildPartTemplate(
          id,
          'crownHalo',
          vs,
          { x: -spec.haloCenter.x * vs, y: -spec.haloCenter.y * vs, z: -spec.haloCenter.z * vs },
          spec.sculptCrownHalo()
        )
      : null,
  }));

  const root = new THREE.Group();
  const hipY = spec.hipY * vs;
  const shoulderY = spec.shoulderY * vs;
  const neckY = spec.neckY * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, hipY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, neckY, (spec.neckZ || 0) * vs, parts.head, mats);
  const leftArmPivot = makePartPivot('leftArmPivot', -spec.shoulderX * vs, shoulderY, 0, parts.armL, mats);
  const rightArmPivot = makePartPivot('rightArmPivot', spec.shoulderX * vs, shoulderY, 0, parts.armR, mats);
  const leftLegPivot = makePartPivot('leftLegPivot', -spec.hipX * vs, hipY, 0, parts.leg, mats);
  const rightLegPivot = makePartPivot('rightLegPivot', spec.hipX * vs, hipY, 0, parts.leg, mats);

  root.add(bodyGroup, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);

  const rigData = {
    rootRef: root,
    bodyGroup,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    limbFL: leftArmPivot,
    limbFR: rightArmPivot,
    limbBL: leftLegPivot,
    limbBR: rightLegPivot,
    baseBodyY: hipY,
    baseHeadY: neckY,
    baseShoulderY: shoulderY,
    baseHipY: hipY,
    combatStyle: spec.combatStyle || 'heavy',
    walkFreq: spec.walkFreq || 7.4,
    walkAmp: spec.walkAmp || 0.62,
    walkBob: spec.walkBob || 0.048,
    restBodyPitch: spec.restBodyPitch || 0,
    restLArmX: spec.restLArmX || 0,
    restRArmX: spec.restRArmX || 0,
    restLArmZ: spec.restLArmZ ?? 0.09,
    restRArmZ: spec.restRArmZ ?? -0.09,
  };

  if (parts.cape) {
    const capePivot = makePartPivot(
      'capePivot',
      0,
      (spec.shoulderY - spec.hipY) * vs,
      spec.capeAttachZ * vs,
      parts.cape,
      mats
    );
    bodyGroup.add(capePivot);
    rigData.capePivot = capePivot;
  }

  if (parts.crownHalo) {
    const baseHaloY = spec.haloY * vs;
    const crownHaloPivot = makePartPivot('crownHaloPivot', 0, baseHaloY, 0, parts.crownHalo, mats);
    root.add(crownHaloPivot);
    rigData.crownHaloPivot = crownHaloPivot;
    rigData.baseHaloY = baseHaloY;
  }

  return attachStandardRigBindings(root, id, rigCategory, vs, variantSeed, rigData, animateBipedOrColossusRig);
}

/* ----------------------------------------------------------------------------
 * 1. owlbear (枭熊 — 巨型德鲁伊变形/森林霸主)
 * -------------------------------------------------------------------------- */
function buildOwlbearRig(materials, vs, variantSeed = 0) {
  const id = 'owlbear';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const furFn = dither3(0x4a3020, 0x634028, 0x7c5334);
    const featherFn = dither2(0xd6c3a5, 0xbca37f, 136);

    const bodyVol = new MicroVoxelVolume(14, 12, 18);
    bodyVol.ellipsoid(7, 6, 9, 5.6, 4.8, 7.2, furFn);
    bodyVol.ellipsoid(7, 7, 12, 6.0, 5.1, 4.6, furFn);
    bodyVol.ellipsoid(7, 5.5, 14.2, 4.2, 3.8, 2.4, featherFn);
    bodyVol.box(4, 5, 0, 10, 7, 3, dither2(0x3f281a, 0xd6c3a5, 165));

    const headVol = new MicroVoxelVolume(12, 11, 11);
    headVol.ellipsoid(6, 5, 5, 4.8, 4.2, 4.3, furFn);
    headVol.ellipsoid(6, 5, 8.2, 4.0, 3.3, 1.4, featherFn);
    headVol.box(3, 5, 9, 4, 6, 9, 0xf59e0b, MAT_EMISSIVE);
    headVol.box(8, 5, 9, 9, 6, 9, 0xf59e0b, MAT_EMISSIVE);
    headVol.line(3, 7, 8, 1, 10, 6, 0.9, 0x3b2416);
    headVol.line(9, 7, 8, 11, 10, 6, 0.9, 0x3b2416);
    headVol.box(5, 4, 9, 7, 5, 10, 0xca8a04);
    headVol.set(6, 3, 10, 0xeab308);

    const jawVol = new MicroVoxelVolume(4, 2, 4);
    jawVol.box(1, 0, 0, 2, 1, 3, 0xa16207);

    const foreVol = new MicroVoxelVolume(6, 12, 8);
    foreVol.cylinder(3, 3, 2, 11, 2.2, 2.5, furFn);
    foreVol.box(1, 5, 2, 4, 9, 5, dither2(0x7c5334, 0xd6c3a5, 175));
    foreVol.box(1, 0, 2, 4, 2, 5, 0x3f281a);
    for (const cx of [1, 3, 4]) {
      foreVol.box(cx, 0, 6, cx, 1, 7, 0xe7e5e4);
    }

    const hindVol = new MicroVoxelVolume(6, 11, 7);
    hindVol.cylinder(3, 3, 2, 10, 2.1, 2.6, furFn);
    hindVol.box(1, 0, 2, 4, 2, 5, 0x3f281a);
    hindVol.set(1, 0, 6, 0xe7e5e4);
    hindVol.set(4, 0, 6, 0xe7e5e4);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -7 * vs, y: -5 * vs, z: -9 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -6 * vs, y: -4 * vs, z: -2 * vs }, headVol),
      jaw: buildPartTemplate(id, 'jaw', vs, { x: -2 * vs, y: -1 * vs, z: 0 }, jawVol),
      fore: buildPartTemplate(id, 'forelimb', vs, { x: -3 * vs, y: -10 * vs, z: -3 * vs }, foreVol),
      hind: buildPartTemplate(id, 'hindlimb', vs, { x: -3 * vs, y: -9 * vs, z: -3 * vs }, hindVol),
    };
  });

  const root = new THREE.Group();
  const bodyY = 10.5 * vs;
  const frontY = 10.0 * vs;
  const hindY = 9.0 * vs;
  const headY = 12.8 * vs;
  const headZ = 6.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const jawPivot = makePartPivot('jawPivot', 0, -1.2 * vs, 5.8 * vs, parts.jaw, mats);
  headPivot.add(jawPivot);

  const limbFL = makePartPivot('limbFL', -5.2 * vs, frontY, 4.2 * vs, parts.fore, mats);
  const limbFR = makePartPivot('limbFR', 5.2 * vs, frontY, 4.2 * vs, parts.fore, mats);
  const limbBL = makePartPivot('limbBL', -4.8 * vs, hindY, -4.6 * vs, parts.hind, mats);
  const limbBR = makePartPivot('limbBR', 4.8 * vs, hindY, -4.6 * vs, parts.hind, mats);

  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'quadruped',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      jawPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: frontY,
      walkFreq: 7.4,
      walkAmp: 0.58,
      rearsOnAttack: true,
    },
    animateQuadrupedOrDragonRig
  );
}

/* ----------------------------------------------------------------------------
 * 2. dire_wolf (霜松恐狼 — 游侠伙伴/德鲁伊变形/荒野狼群)
 * -------------------------------------------------------------------------- */
function buildDireWolfRig(materials, vs, variantSeed = 0) {
  const id = 'dire_wolf';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const furDark = dither3(0x334155, 0x475569, 0x1e293b);
    const furBelly = dither2(0x94a3b8, 0xcbd5e1, 140);

    const bodyVol = new MicroVoxelVolume(10, 10, 18);
    bodyVol.ellipsoid(5, 4.5, 11.5, 4.2, 3.8, 5.2, furDark);
    bodyVol.ellipsoid(5, 4.5, 5.5, 3.4, 3.1, 4.8, furDark);
    bodyVol.ellipsoid(5, 3.0, 9.5, 2.8, 1.8, 6.2, furBelly);
    for (const sz of [4, 7, 10, 13, 15]) {
      bodyVol.line(5, 7, sz, 5, 9, sz - 1, 0.75, 0xe2e8f0);
      bodyVol.set(3, 8, sz, 0x94a3b8);
      bodyVol.set(7, 8, sz, 0x94a3b8);
    }

    const headVol = new MicroVoxelVolume(9, 9, 11);
    headVol.ellipsoid(4.5, 4, 4, 3.6, 3.0, 3.4, furDark);
    headVol.box(3, 3, 6, 5, 5, 10, furDark);
    headVol.set(4, 5, 10, 0x0f172a);
    headVol.set(3, 2, 9, 0xf8fafc);
    headVol.set(5, 2, 9, 0xf8fafc);
    headVol.set(2, 5, 6, 0xfbbf24, MAT_EMISSIVE);
    headVol.set(6, 5, 6, 0xfbbf24, MAT_EMISSIVE);
    headVol.box(1, 6, 2, 2, 8, 4, 0x334155);
    headVol.box(6, 6, 2, 7, 8, 4, 0x334155);

    const jawVol = new MicroVoxelVolume(4, 2, 6);
    jawVol.box(1, 0, 0, 2, 1, 5, 0x475569);
    jawVol.set(1, 1, 4, 0xf8fafc);
    jawVol.set(2, 1, 4, 0xf8fafc);

    const tailVol = new MicroVoxelVolume(4, 4, 10);
    sculptTaperedSegment(tailVol, 2, 2, 9, 2, 1.5, 1, 1.4, 0.85, dither2(0x475569, 0xcbd5e1, 150));

    const legVol = new MicroVoxelVolume(4, 10, 5);
    sculptTaperedSegment(legVol, 2, 9, 2, 2, 4, 1.5, 1.5, 1.05, furDark);
    sculptTaperedSegment(legVol, 2, 4, 1.5, 2, 1, 2.5, 1.0, 0.95, furBelly);
    legVol.box(1, 0, 2, 2, 1, 4, 0x1e293b);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -5 * vs, y: -4 * vs, z: -9 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -4.5 * vs, y: -3 * vs, z: -2 * vs }, headVol),
      jaw: buildPartTemplate(id, 'jaw', vs, { x: -2 * vs, y: -1 * vs, z: 0 }, jawVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -9 * vs }, tailVol),
      leg: buildPartTemplate(id, 'leg', vs, { x: -2 * vs, y: -9 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyY = 9.5 * vs;
  const legY = 9.0 * vs;
  const headY = 11.8 * vs;
  const headZ = 6.8 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const jawPivot = makePartPivot('jawPivot', 0, -1.0 * vs, 3.6 * vs, parts.jaw, mats);
  headPivot.add(jawPivot);

  const tailPivot = makePartPivot('tailPivot', 0, 1.4 * vs, -7.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -3.3 * vs, legY, 4.6 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.3 * vs, legY, 4.6 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.1 * vs, legY, -4.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.1 * vs, legY, -4.8 * vs, parts.leg, mats);

  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'quadruped',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      jawPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 10.6,
      walkAmp: 0.72,
      gait: 'gallop',
      restTailPitch: -0.18,
    },
    animateQuadrupedOrDragonRig
  );
}

/* ----------------------------------------------------------------------------
 * 3. giant_phase_spider (幽暗相位巨蛛)
 * -------------------------------------------------------------------------- */
function buildGiantPhaseSpiderRig(materials, vs, variantSeed = 0) {
  const id = 'giant_phase_spider';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const chitinFn = dither3(0x1e1b4b, 0x312e81, 0x0f172a);

    const thoraxVol = new MicroVoxelVolume(10, 7, 10);
    thoraxVol.ellipsoid(5, 3.5, 5, 4.2, 2.6, 4.4, chitinFn);
    thoraxVol.box(4, 6, 3, 5, 6, 7, 0xc7d2fe);
    thoraxVol.set(3, 6, 5, 0x38bdf8, MAT_EMISSIVE);
    thoraxVol.set(6, 6, 5, 0x38bdf8, MAT_EMISSIVE);

    const abdVol = new MicroVoxelVolume(12, 10, 13);
    abdVol.ellipsoid(6, 5, 6.5, 5.2, 4.3, 6.0, (x, y, z) => {
      const h = hashCoords(x, y, z);
      if (y >= 7 && (x === 5 || x === 6) && z >= 3 && z <= 10) return 0xc084fc;
      return h < 110 ? 0x2e1065 : 0x4c1d95;
    });
    for (const sz of [3, 5, 7, 9]) {
      abdVol.box(5, 8, sz, 6, 9, sz, 0xa855f7, MAT_EMISSIVE);
      abdVol.set(2, 5, sz, 0xa855f7, MAT_EMISSIVE);
      abdVol.set(9, 5, sz, 0xa855f7, MAT_EMISSIVE);
    }
    abdVol.box(5, 4, 0, 6, 5, 1, 0x38bdf8, MAT_EMISSIVE);

    const headVol = new MicroVoxelVolume(8, 6, 6);
    headVol.box(1, 1, 0, 6, 4, 3, chitinFn);
    for (const ex of [2, 3, 4, 5]) {
      headVol.set(ex, 3, 4, 0x22d3ee, MAT_EMISSIVE);
    }
    headVol.set(2, 4, 3, 0x38bdf8, MAT_EMISSIVE);
    headVol.set(5, 4, 3, 0x38bdf8, MAT_EMISSIVE);
    headVol.box(2, 1, 3, 2, 2, 5, 0x6366f1, MAT_METAL);
    headVol.box(5, 1, 3, 5, 2, 5, 0x6366f1, MAT_METAL);
    headVol.set(2, 0, 5, 0x06b6d4, MAT_EMISSIVE);
    headVol.set(5, 0, 5, 0x06b6d4, MAT_EMISSIVE);

    const legLVol = new MicroVoxelVolume(13, 13, 4);
    sculptTaperedSegment(legLVol, 11, 6, 2, 7, 11, 2, 1.15, 1.0, chitinFn);
    sculptTaperedSegment(legLVol, 7, 11, 2, 1, 0, 2, 1.0, 0.65, 0x312e81);
    legLVol.set(7, 11, 2, 0xa855f7, MAT_EMISSIVE);
    legLVol.set(1, 0, 2, 0x22d3ee, MAT_EMISSIVE);

    const legRVol = new MicroVoxelVolume(13, 13, 4);
    sculptTaperedSegment(legRVol, 1, 6, 2, 5, 11, 2, 1.15, 1.0, chitinFn);
    sculptTaperedSegment(legRVol, 5, 11, 2, 11, 0, 2, 1.0, 0.65, 0x312e81);
    legRVol.set(5, 11, 2, 0xa855f7, MAT_EMISSIVE);
    legRVol.set(11, 0, 2, 0x22d3ee, MAT_EMISSIVE);

    return {
      thorax: buildPartTemplate(id, 'thorax', vs, { x: -5 * vs, y: -3 * vs, z: -5 * vs }, thoraxVol),
      abdomen: buildPartTemplate(id, 'abdomen', vs, { x: -6 * vs, y: -4 * vs, z: -12 * vs }, abdVol),
      head: buildPartTemplate(id, 'head', vs, { x: -4 * vs, y: -2 * vs, z: -1 * vs }, headVol),
      legL: buildPartTemplate(id, 'legL', vs, { x: -11 * vs, y: -6 * vs, z: -2 * vs }, legLVol),
      legR: buildPartTemplate(id, 'legR', vs, { x: -1 * vs, y: -6 * vs, z: -2 * vs }, legRVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 6.0 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 1.5 * vs, parts.thorax, mats);
  const headPivot = makePartPivot('headPivot', 0, 0.4 * vs, 3.6 * vs, parts.head, mats);
  const abdomenPivot = makePartPivot('abdomenPivot', 0, 1.2 * vs, -3.5 * vs, parts.abdomen, mats);
  bodyGroup.add(headPivot, abdomenPivot);

  const socketZs = [2.6, 0.9, -0.8, -2.5];
  const restLegYaws = [-0.45, -0.14, 0.18, 0.5];
  const leftLegs = [];
  const rightLegs = [];

  for (let i = 0; i < 4; i++) {
    const legL = makePartPivot(`legL${i + 1}`, -3.6 * vs, 0, socketZs[i] * vs, parts.legL, mats);
    const legR = makePartPivot(`legR${i + 1}`, 3.6 * vs, 0, socketZs[i] * vs, parts.legR, mats);
    legL.rotation.y = restLegYaws[i];
    legR.rotation.y = -restLegYaws[i];
    bodyGroup.add(legL, legR);
    leftLegs.push(legL);
    rightLegs.push(legR);
  }

  root.add(bodyGroup);

  return attachStandardRigBindings(
    root,
    id,
    'arachnid',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      abdomenPivot,
      leftLegs,
      rightLegs,
      legs: [...leftLegs, ...rightLegs],
      restLegYaws,
      limbFL: leftLegs[0],
      limbFR: rightLegs[0],
      limbBL: leftLegs[3],
      limbBR: rightLegs[3],
      baseBodyY,
    },
    animatePhaseSpiderRig
  );
}

/* ----------------------------------------------------------------------------
 * 4. myconid_sovereign (蕈人共鸣长老)
 * -------------------------------------------------------------------------- */
function buildMyconidSovereignRig(materials, vs, variantSeed = 0) {
  const stalkFn = dither3(0xcbd5e1, 0x94a3b8, 0x6d28d9);
  const capTopFn = dither3(0x0f766e, 0x5b21b6, 0x115e59);
  return buildCustomHumanoidMonsterRig('myconid_sovereign', 'biped', vs, materials, variantSeed, {
    hipY: 9,
    hipX: 2.5,
    shoulderY: 18.5,
    shoulderX: 5.5,
    neckY: 19.5,
    combatStyle: 'fungal',
    walkFreq: 5.4,
    walkAmp: 0.45,
    bodyCenter: { x: 5.5, y: 0, z: 4.5 },
    headCenter: { x: 8.5, y: 0, z: 8.5 },
    armLCenter: { x: 2.5, y: 9, z: 2.5 },
    armRCenter: { x: 3.5, y: 12, z: 4.5 },
    legCenter: { x: 2.5, y: 9, z: 2.5 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(11, 11, 9);
      vol.cylinder(5.5, 4.5, 0, 10, 4.2, 3.4, stalkFn);
      vol.ellipsoid(2, 7, 4.5, 2.2, 0.8, 2.4, 0x0d9488);
      vol.ellipsoid(9, 8, 4.5, 2.2, 0.8, 2.4, 0x7c3aed);
      vol.set(4, 6, 8, 0x2dd4bf, MAT_EMISSIVE);
      vol.set(7, 4, 8, 0xe879f9, MAT_EMISSIVE);
      vol.set(5, 8, 8, 0x5eead4, MAT_EMISSIVE);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(17, 11, 17);
      vol.cylinder(8.5, 8.5, 0, 4, 3.2, 3.6, stalkFn);
      vol.set(7, 2, 12, 0x5eead4, MAT_EMISSIVE);
      vol.set(10, 2, 12, 0x5eead4, MAT_EMISSIVE);
      vol.cylinder(8.5, 8.5, 4, 5.2, 7.6, 7.8, (x, y, z) => (((x + z) & 1) === 0 ? 0xddd6fe : 0xa78bfa));
      vol.cylinder(8.5, 8.5, 5, 7.5, 8.0, 5.6, capTopFn);
      vol.cylinder(8.5, 8.5, 7.5, 10, 5.4, 1.8, capTopFn);
      for (const [gx, gy, gz, col] of [
        [5, 7, 13, 0x5eead4],
        [12, 7, 12, 0xe879f9],
        [8, 9, 11, 0x2dd4bf],
        [4, 7, 6, 0xc084fc],
        [13, 7, 6, 0x5eead4],
        [8, 10, 8, 0x5eead4],
      ]) {
        vol.set(gx, gy, gz, col, MAT_EMISSIVE);
      }
      return vol;
    },
    sculptArmL: () => {
      const vol = new MicroVoxelVolume(5, 11, 5);
      vol.cylinder(2.5, 2.5, 1, 10, 1.5, 1.8, stalkFn);
      vol.set(1, 0, 3, 0x5eead4, MAT_EMISSIVE);
      vol.set(3, 0, 3, 0xe879f9, MAT_EMISSIVE);
      return vol;
    },
    sculptArmR: () => {
      const vol = new MicroVoxelVolume(7, 20, 11);
      vol.cylinder(3.5, 4, 4, 13, 1.5, 1.8, stalkFn);
      vol.box(3, 0, 7, 3, 16, 7, 0x4c1d95);
      vol.cylinder(3.5, 7.5, 16, 19, 2.6, 0.9, 0x0d9488);
      vol.box(3, 15, 7, 4, 16, 8, 0x5eead4, MAT_EMISSIVE);
      vol.set(2, 17, 9, 0xe879f9, MAT_EMISSIVE);
      return vol;
    },
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(5, 10, 6);
      vol.cylinder(2.5, 2.5, 1, 9, 1.9, 1.7, stalkFn);
      vol.box(1, 0, 1, 3, 1, 4, 0x4c1d95);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 5. myconid_sprout (荧光蕈人仆)
 * -------------------------------------------------------------------------- */
function buildMyconidSproutRig(materials, vs, variantSeed = 0) {
  const stemFn = dither2(0xe2e8f0, 0xc4b5fd, 150);
  const capFn = dither2(0x0d9488, 0x7c3aed, 132);
  return buildCustomHumanoidMonsterRig('myconid_sprout', 'biped', vs, materials, variantSeed, {
    hipY: 5,
    hipX: 1.8,
    shoulderY: 10.5,
    shoulderX: 3.8,
    neckY: 11.0,
    combatStyle: 'fungal',
    walkFreq: 9.6,
    walkAmp: 0.58,
    bodyCenter: { x: 4, y: 0, z: 4 },
    headCenter: { x: 6.5, y: 0, z: 6.5 },
    armLCenter: { x: 2, y: 6, z: 2 },
    armRCenter: { x: 2, y: 6, z: 2 },
    legCenter: { x: 2, y: 5, z: 2 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(8, 7, 8);
      vol.ellipsoid(4, 3.5, 4, 3.2, 3.2, 3.2, stemFn);
      vol.set(3, 4, 7, 0x5eead4, MAT_EMISSIVE);
      vol.set(5, 3, 7, 0xf472b6, MAT_EMISSIVE);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(13, 9, 13);
      vol.cylinder(6.5, 6.5, 0, 3, 2.8, 3.0, stemFn);
      vol.set(5, 1, 9, 0x2dd4bf, MAT_EMISSIVE);
      vol.set(8, 1, 9, 0x2dd4bf, MAT_EMISSIVE);
      vol.cylinder(6.5, 6.5, 3, 4, 5.8, 6.0, (x, y, z) => (((x + z) & 1) === 0 ? 0xede9fe : 0xa78bfa));
      vol.ellipsoid(6.5, 4.5, 6.5, 6.0, 3.8, 6.0, capFn);
      vol.set(4, 6, 10, 0x5eead4, MAT_EMISSIVE);
      vol.set(9, 6, 9, 0xf472b6, MAT_EMISSIVE);
      vol.set(6, 8, 6, 0x5eead4, MAT_EMISSIVE);
      vol.set(5, 6, 3, 0xe879f9, MAT_EMISSIVE);
      return vol;
    },
    sculptArmL: () => {
      const vol = new MicroVoxelVolume(4, 7, 4);
      vol.cylinder(2, 2, 1, 6, 1.3, 1.4, stemFn);
      vol.box(1, 0, 2, 2, 1, 3, 0x5eead4, MAT_EMISSIVE);
      return vol;
    },
    sculptArmR: () => {
      const vol = new MicroVoxelVolume(4, 7, 4);
      vol.cylinder(2, 2, 1, 6, 1.3, 1.4, stemFn);
      vol.box(1, 0, 2, 2, 1, 3, 0xf472b6, MAT_EMISSIVE);
      return vol;
    },
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(4, 6, 5);
      vol.cylinder(2, 2, 0, 5, 1.5, 1.4, stemFn);
      vol.box(1, 0, 2, 2, 1, 4, 0x6d28d9);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 6. spectator_beholder (浮空眼魔守卫)
 * -------------------------------------------------------------------------- */
function buildSpectatorGlassbackRig(materials, vs, variantSeed = 0) {
  const id = 'spectator_beholder';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const hideFn = dither3(0x581c87, 0x6b21a8, 0x3b0764);

    const bodyVol = new MicroVoxelVolume(14, 14, 14);
    bodyVol.sphere(7, 7, 7, 6.2, hideFn);
    bodyVol.sphere(7, 8, 11.5, 3.2, 0);
    bodyVol.box(4, 3, 10, 9, 5, 13, 0);
    for (const fx of [4, 6, 8, 9]) {
      bodyVol.set(fx, 5, 12, 0xfef3c7);
    }

    const eyeVol = new MicroVoxelVolume(6, 6, 5);
    eyeVol.sphere(3, 3, 2.2, 2.6, 0xf8fafc);
    eyeVol.box(1, 1, 4, 4, 4, 4, 0x10b981, MAT_EMISSIVE);
    eyeVol.box(2, 2, 4, 3, 3, 4, 0x34d399, MAT_EMISSIVE);
    eyeVol.box(3, 2, 4, 3, 3, 4, 0x064e3b, MAT_MATTE);

    const jawVol = new MicroVoxelVolume(8, 4, 6);
    jawVol.box(1, 0, 0, 6, 1, 5, hideFn);
    for (const fx of [1, 3, 4, 6]) {
      jawVol.set(fx, 2, 4, 0xfef3c7);
    }

    const stalkColors = [0x38bdf8, 0xf59e0b, 0xef4444, 0xa855f7];
    const stalks = stalkColors.map((rayHex, idx) => {
      const sVol = new MicroVoxelVolume(5, 10, 6);
      sculptTaperedSegment(sVol, 2, 0, 2, 2, 6, 2.5, 1.25, 0.9, hideFn);
      sculptTaperedSegment(sVol, 2, 6, 2.5, 2, 8, 4, 0.9, 1.3, 0x4c1d95);
      sVol.set(2, 8, 5, rayHex, MAT_EMISSIVE);
      sVol.set(3, 8, 5, 0xf8fafc);
      return buildPartTemplate(id, `stalk_${idx}`, vs, { x: -2 * vs, y: 0, z: -2 * vs }, sVol);
    });

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -7 * vs, y: -7 * vs, z: -7 * vs }, bodyVol),
      eye: buildPartTemplate(id, 'centralEye', vs, { x: -3 * vs, y: -3 * vs, z: -2 * vs }, eyeVol),
      jaw: buildPartTemplate(id, 'jaw', vs, { x: -4 * vs, y: -2 * vs, z: 0 }, jawVol),
      stalks,
    };
  });

  const root = new THREE.Group();
  const baseHoverY = 16.5 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseHoverY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 1.0 * vs, 3.6 * vs, parts.eye, mats);
  const jawPivot = makePartPivot('jawPivot', 0, -3.2 * vs, 2.2 * vs, parts.jaw, mats);
  bodyGroup.add(headPivot, jawPivot);

  const stalkPositions = [
    [-2.8, 5.2, 1.4],
    [2.8, 5.2, 1.4],
    [-3.2, 5.0, -1.8],
    [3.2, 5.0, -1.8],
  ];
  const stalkNames = ['stalkFL', 'stalkFR', 'stalkBL', 'stalkBR'];
  const stalkBaseRoll = [0.35, -0.35, 0.52, -0.52];
  const eyestalks = stalkNames.map((sName, i) => {
    const [sx, sy, sz] = stalkPositions[i];
    const p = makePartPivot(sName, sx * vs, sy * vs, sz * vs, parts.stalks[i], mats);
    p.rotation.z = stalkBaseRoll[i];
    bodyGroup.add(p);
    return p;
  });

  root.add(bodyGroup);

  return attachStandardRigBindings(
    root,
    id,
    'floating',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      jawPivot,
      eyestalks,
      stalkBaseRoll,
      limbFL: eyestalks[0],
      limbFR: eyestalks[1],
      limbBL: eyestalks[2],
      limbBR: eyestalks[3],
      baseHoverY,
    },
    animateGlassbackRig
  );
}

/* ----------------------------------------------------------------------------
 * 7. quicksilver_golem (裂冠水银构装魔像)
 * -------------------------------------------------------------------------- */
function buildQuicksilverGolemRig(materials, vs, variantSeed = 0) {
  const plateFn = dither2(0x94a3b8, 0xcbd5e1, 145);
  return buildCustomHumanoidMonsterRig('quicksilver_golem', 'colossus', vs, materials, variantSeed, {
    hipY: 10,
    hipX: 3.2,
    shoulderY: 20,
    shoulderX: 7.2,
    neckY: 21,
    combatStyle: 'heavy',
    walkFreq: 5.2,
    walkAmp: 0.48,
    bodyCenter: { x: 6, y: 0, z: 4.5 },
    headCenter: { x: 4.5, y: 0, z: 4.5 },
    armLCenter: { x: 3, y: 11, z: 3 },
    armRCenter: { x: 3, y: 11, z: 3 },
    legCenter: { x: 2.5, y: 10, z: 3 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(12, 12, 9);
      vol.box(1, 0, 2, 10, 10, 6, plateFn, MAT_METAL);
      vol.box(0, 5, 1, 11, 11, 7, plateFn, MAT_METAL);
      vol.box(3, 1, 1, 8, 9, 7, 0x334155, MAT_METAL);
      vol.box(4, 4, 7, 7, 8, 8, 0x67e8f9, MAT_EMISSIVE);
      vol.box(5, 2, 7, 6, 10, 7, 0x22d3ee, MAT_EMISSIVE);
      vol.box(2, 7, 7, 9, 7, 7, 0x38bdf8, MAT_EMISSIVE);
      vol.box(5, 4, 1, 6, 9, 1, 0x22d3ee, MAT_EMISSIVE);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(9, 9, 9);
      vol.box(1, 0, 1, 7, 6, 7, plateFn, MAT_METAL);
      vol.box(2, 3, 7, 6, 4, 8, 0x67e8f9, MAT_EMISSIVE);
      vol.box(1, 7, 7, 1, 8, 7, 0xcbd5e1, MAT_METAL);
      vol.box(4, 7, 7, 4, 8, 7, 0x22d3ee, MAT_EMISSIVE);
      vol.box(7, 7, 7, 7, 8, 7, 0xcbd5e1, MAT_METAL);
      return vol;
    },
    sculptArmL: () => {
      const vol = new MicroVoxelVolume(6, 13, 6);
      vol.box(0, 8, 0, 5, 12, 5, 0x64748b, MAT_METAL);
      vol.box(1, 0, 1, 4, 8, 4, plateFn, MAT_METAL);
      vol.box(2, 2, 5, 3, 7, 5, 0x22d3ee, MAT_EMISSIVE);
      return vol;
    },
    sculptArmR: () => {
      const vol = new MicroVoxelVolume(6, 13, 8);
      vol.box(0, 8, 0, 5, 12, 5, 0x64748b, MAT_METAL);
      vol.box(1, 0, 1, 4, 8, 4, plateFn, MAT_METAL);
      vol.box(2, 0, 5, 3, 5, 7, 0xe2e8f0, MAT_METAL);
      vol.box(2, 3, 5, 3, 8, 5, 0x67e8f9, MAT_EMISSIVE);
      return vol;
    },
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(5, 11, 6);
      vol.box(0, 2, 1, 4, 10, 4, plateFn, MAT_METAL);
      vol.box(0, 0, 0, 4, 2, 5, 0x475569, MAT_METAL);
      vol.set(2, 5, 4, 0x22d3ee, MAT_EMISSIVE);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 8. gnoll_fang_lord (荒原豺狼人督军)
 * -------------------------------------------------------------------------- */
function buildGnollFangLordRig(materials, vs, variantSeed = 0) {
  const hyenaFur = (x, y, z) => {
    const h = hashCoords(x, y, z);
    if (h < 52) return 0x451a03;
    return h < 165 ? 0xb45309 : 0x92400e;
  };
  return buildCustomHumanoidMonsterRig('gnoll_fang_lord', 'biped', vs, materials, variantSeed, {
    hipY: 9,
    hipX: 2.3,
    shoulderY: 16.5,
    shoulderX: 5.2,
    neckY: 17.2,
    neckZ: 1.2,
    restBodyPitch: 0.14,
    combatStyle: 'heavy',
    walkFreq: 8.6,
    walkAmp: 0.68,
    bodyCenter: { x: 5, y: 0, z: 4 },
    headCenter: { x: 4.5, y: 1, z: 3 },
    armLCenter: { x: 3, y: 10, z: 4 },
    armRCenter: { x: 3, y: 12, z: 5 },
    legCenter: { x: 2, y: 9, z: 2.5 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(10, 9, 8);
      vol.box(1, 0, 2, 8, 8, 6, hyenaFur);
      vol.box(4, 3, 0, 5, 8, 2, 0x292524);
      vol.box(2, 2, 6, 7, 6, 6, 0x57534e, MAT_METAL);
      vol.box(3, 5, 7, 6, 6, 7, 0xe7e5e4);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(9, 9, 11);
      vol.box(2, 1, 1, 6, 6, 6, hyenaFur);
      vol.box(3, 1, 6, 5, 4, 10, 0x78350f);
      vol.set(4, 4, 10, 0x1c1917);
      vol.set(3, 1, 9, 0xfafaf9);
      vol.set(5, 1, 9, 0xfafaf9);
      vol.set(2, 4, 6, 0xf97316, MAT_EMISSIVE);
      vol.set(6, 4, 6, 0xf97316, MAT_EMISSIVE);
      vol.box(1, 6, 2, 2, 8, 4, 0x451a03);
      vol.box(6, 6, 2, 7, 8, 4, 0x451a03);
      vol.box(4, 6, 1, 4, 8, 5, 0x1c1917);
      return vol;
    },
    sculptArmL: () => {
      const vol = new MicroVoxelVolume(6, 16, 11);
      vol.box(1, 8, 3, 4, 11, 6, 0x52525b, MAT_METAL);
      vol.set(0, 11, 4, 0xe7e5e4);
      vol.box(2, 3, 3, 4, 8, 5, hyenaFur);
      vol.line(3, 1, 6, 3, 7, 10, 0.7, 0x78350f);
      vol.line(3, 7, 10, 3, 15, 6, 0.7, 0x78350f);
      vol.line(3, 1, 6, 3, 15, 6, 0.45, 0xe5e7eb);
      return vol;
    },
    sculptArmR: () => {
      const vol = new MicroVoxelVolume(6, 25, 12);
      vol.box(1, 10, 4, 4, 13, 7, 0x52525b, MAT_METAL);
      vol.set(5, 13, 5, 0xe7e5e4);
      vol.box(2, 5, 4, 4, 10, 6, hyenaFur);
      vol.box(3, 0, 7, 3, 18, 7, 0x5c2d0c);
      vol.box(3, 17, 7, 3, 24, 9, 0xa1a1aa, MAT_METAL);
      vol.set(3, 19, 10, 0xe4e4e7, MAT_METAL);
      vol.set(3, 22, 10, 0xe4e4e7, MAT_METAL);
      return vol;
    },
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(4, 10, 6);
      vol.box(1, 4, 1, 3, 9, 3, hyenaFur);
      vol.box(1, 1, 2, 3, 4, 4, 0x78350f);
      vol.box(1, 0, 2, 3, 1, 5, 0x292524);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 9. bugbear_chieftain (断崖熊地精酋长)
 * -------------------------------------------------------------------------- */
function buildBugbearChieftainRig(materials, vs, variantSeed = 0) {
  const shaggyFur = dither3(0x7c2d12, 0x9a3412, 0x57534e);
  return buildCustomHumanoidMonsterRig('bugbear_chieftain', 'biped', vs, materials, variantSeed, {
    hipY: 9,
    hipX: 3.0,
    shoulderY: 18.5,
    shoulderX: 6.8,
    neckY: 19.2,
    combatStyle: 'shield',
    walkFreq: 6.2,
    walkAmp: 0.56,
    bodyCenter: { x: 6.5, y: 0, z: 4.5 },
    headCenter: { x: 5.5, y: 0, z: 4.5 },
    armLCenter: { x: 3.5, y: 11, z: 4.5 },
    armRCenter: { x: 4.5, y: 12, z: 5 },
    legCenter: { x: 2.5, y: 9, z: 2.5 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(13, 11, 9);
      vol.box(1, 0, 2, 11, 10, 6, shaggyFur);
      vol.box(0, 7, 1, 12, 10, 7, dither2(0x44403c, 0x78716c, 130));
      vol.box(2, 1, 2, 10, 3, 7, 0x3f2e21);
      vol.box(4, 1, 7, 8, 4, 7, 0x71717a, MAT_METAL);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(11, 8, 9);
      vol.box(2, 0, 2, 8, 6, 7, shaggyFur);
      vol.box(0, 3, 4, 1, 5, 5, 0xb45309);
      vol.box(9, 3, 4, 10, 5, 5, 0xb45309);
      vol.set(10, 2, 5, 0xd4d4d8, MAT_METAL);
      vol.set(3, 1, 8, 0xfef3c7);
      vol.set(7, 1, 8, 0xfef3c7);
      vol.set(3, 4, 7, 0xeab308, MAT_EMISSIVE);
      vol.set(7, 4, 7, 0xeab308, MAT_EMISSIVE);
      vol.box(3, 6, 2, 7, 7, 6, 0x52525b, MAT_METAL);
      return vol;
    },
    sculptArmL: () => {
      const vol = new MicroVoxelVolume(7, 13, 11);
      vol.box(2, 1, 3, 5, 12, 6, shaggyFur);
      vol.box(0, 3, 4, 1, 10, 10, 0x78350f);
      vol.box(0, 6, 6, 0, 7, 8, 0xa1a1aa, MAT_METAL);
      return vol;
    },
    sculptArmR: () => {
      const vol = new MicroVoxelVolume(9, 23, 13);
      vol.box(3, 4, 4, 6, 13, 7, shaggyFur);
      vol.box(4, 3, 7, 4, 16, 7, 0x5c2d0c);
      vol.sphere(4.5, 18.5, 7.5, 2.8, 0x52525b, MAT_METAL);
      for (const [sx, sy, sz] of [
        [4, 22, 7],
        [1, 18, 7],
        [8, 18, 7],
        [4, 18, 11],
        [4, 18, 4],
      ]) {
        vol.set(sx, sy, sz, 0xe4e4e7, MAT_METAL);
      }
      return vol;
    },
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(5, 10, 6);
      vol.box(1, 2, 1, 4, 9, 4, shaggyFur);
      vol.box(1, 0, 1, 4, 2, 5, 0x292524);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 10. duergar_hammerer (灰矮人重锤卫)
 * -------------------------------------------------------------------------- */
function buildDuergarHammererRig(materials, vs, variantSeed = 0) {
  const darkIron = dither2(0x27272a, 0x3f3f46, 140);
  return buildCustomHumanoidMonsterRig('duergar_hammerer', 'biped', vs, materials, variantSeed, {
    hipY: 7,
    hipX: 2.6,
    shoulderY: 14.5,
    shoulderX: 5.8,
    neckY: 15.2,
    combatStyle: 'shield',
    walkFreq: 7.8,
    walkAmp: 0.56,
    bodyCenter: { x: 5.5, y: 0, z: 4 },
    headCenter: { x: 4.5, y: 1, z: 4.5 },
    armLCenter: { x: 3.5, y: 9, z: 4 },
    armRCenter: { x: 4.5, y: 10, z: 5 },
    legCenter: { x: 2.5, y: 7, z: 2.5 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(11, 9, 8);
      vol.box(1, 0, 1, 9, 8, 6, darkIron, MAT_METAL);
      vol.box(2, 1, 6, 8, 2, 7, 0xb45309, MAT_METAL);
      vol.box(4, 4, 6, 6, 6, 7, 0xf97316, MAT_EMISSIVE);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(9, 9, 10);
      vol.box(2, 2, 2, 6, 7, 7, 0x64748b);
      vol.box(1, 5, 1, 7, 6, 8, 0x27272a, MAT_METAL);
      vol.set(3, 4, 7, 0xfb923c, MAT_EMISSIVE);
      vol.set(5, 4, 7, 0xfb923c, MAT_EMISSIVE);
      vol.box(2, 0, 6, 6, 3, 8, 0xe2e8f0);
      vol.box(2, 0, 8, 3, 2, 9, 0xcbd5e1);
      vol.box(5, 0, 8, 6, 2, 9, 0xcbd5e1);
      return vol;
    },
    sculptArmL: () => {
      const vol = new MicroVoxelVolume(7, 11, 10);
      vol.box(2, 2, 2, 5, 10, 5, darkIron, MAT_METAL);
      vol.box(0, 1, 3, 1, 9, 9, 0x27272a, MAT_METAL);
      vol.box(0, 4, 5, 0, 6, 7, 0xb45309, MAT_METAL);
      return vol;
    },
    sculptArmR: () => {
      const vol = new MicroVoxelVolume(9, 21, 13);
      vol.box(3, 3, 3, 6, 11, 6, darkIron, MAT_METAL);
      vol.box(4, 2, 7, 4, 15, 7, 0x52525b, MAT_METAL);
      vol.box(2, 15, 4, 6, 19, 10, 0x3f3f46, MAT_METAL);
      vol.box(2, 15, 10, 6, 19, 11, 0xef4444, MAT_EMISSIVE);
      vol.box(3, 16, 11, 5, 18, 11, 0xfef08a, MAT_EMISSIVE);
      vol.box(2, 16, 3, 6, 18, 4, 0xf97316, MAT_EMISSIVE);
      return vol;
    },
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(5, 8, 6);
      vol.box(1, 2, 1, 4, 7, 4, darkIron, MAT_METAL);
      vol.box(1, 0, 1, 4, 2, 5, 0x18181b, MAT_METAL);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 11. drow_shadowblade (卓尔影刃刺客)
 * -------------------------------------------------------------------------- */
function buildDrowShadowbladeRig(materials, vs, variantSeed = 0) {
  const drowArmor = dither2(0x1e1b4b, 0x3b0764, 145);
  const buildPoisonDaggerArm = () => {
    const vol = new MicroVoxelVolume(5, 13, 15);
    vol.box(1, 7, 2, 3, 11, 4, 0x312e81);
    vol.box(1, 4, 2, 3, 7, 4, drowArmor);
    vol.box(1, 3, 2, 3, 4, 4, 0x475569);
    vol.box(2, 3, 4, 2, 4, 7, 0x94a3b8, MAT_METAL);
    vol.box(2, 3, 7, 2, 4, 13, 0x18181b, MAT_METAL);
    vol.box(2, 4, 8, 2, 4, 14, 0x10b981, MAT_EMISSIVE);
    vol.set(2, 4, 14, 0x4ade80, MAT_EMISSIVE);
    return vol;
  };

  return buildCustomHumanoidMonsterRig('drow_shadowblade', 'biped', vs, materials, variantSeed, {
    hipY: 9,
    hipX: 2.0,
    shoulderY: 16.5,
    shoulderX: 4.4,
    neckY: 17.2,
    combatStyle: 'dual',
    walkFreq: 10.2,
    walkAmp: 0.72,
    restBodyPitch: 0.08,
    bodyCenter: { x: 4.5, y: 0, z: 3.5 },
    headCenter: { x: 5.5, y: 0, z: 4.5 },
    armLCenter: { x: 2, y: 10, z: 3 },
    armRCenter: { x: 2, y: 10, z: 3 },
    legCenter: { x: 2, y: 9, z: 2 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(9, 9, 7);
      vol.box(1, 0, 2, 7, 8, 5, drowArmor);
      vol.box(3, 4, 5, 5, 7, 5, 0x94a3b8, MAT_METAL);
      vol.set(4, 6, 6, 0x10b981, MAT_EMISSIVE);
      vol.box(1, 0, 1, 7, 7, 1, 0x0f172a);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(11, 9, 9);
      vol.box(3, 0, 2, 7, 6, 7, 0x475569);
      vol.box(0, 3, 4, 2, 4, 5, 0x475569);
      vol.box(8, 3, 4, 10, 4, 5, 0x475569);
      vol.box(3, 0, 6, 7, 2, 8, 0x1e1b4b);
      vol.set(4, 3, 7, 0xf43f5e, MAT_EMISSIVE);
      vol.set(6, 3, 7, 0xf43f5e, MAT_EMISSIVE);
      vol.box(2, 5, 1, 8, 8, 7, 0xf1f5f9);
      vol.box(2, 1, 1, 8, 6, 3, 0xe2e8f0);
      return vol;
    },
    sculptArmL: buildPoisonDaggerArm,
    sculptArmR: buildPoisonDaggerArm,
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(4, 10, 5);
      vol.box(1, 2, 1, 2, 9, 3, 0x1e1b4b);
      vol.box(1, 0, 1, 2, 2, 4, 0x0f172a);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 12. wight_death_knight (断剑冢尸妖骑士)
 * -------------------------------------------------------------------------- */
function buildWightDeathKnightRig(materials, vs, variantSeed = 0) {
  const blackPlate = dither2(0x18181b, 0x27272a, 138);
  return buildCustomHumanoidMonsterRig('wight_death_knight', 'biped', vs, materials, variantSeed, {
    hipY: 9.5,
    hipX: 2.4,
    shoulderY: 17.5,
    shoulderX: 5.4,
    neckY: 18.2,
    combatStyle: 'heavy',
    walkFreq: 6.4,
    walkAmp: 0.58,
    bodyCenter: { x: 5, y: 0, z: 4 },
    headCenter: { x: 5.5, y: 0, z: 4.5 },
    armLCenter: { x: 3, y: 10, z: 4 },
    armRCenter: { x: 3.5, y: 11, z: 5 },
    legCenter: { x: 2, y: 9.5, z: 2.5 },
    capeAttachZ: -2.2,
    capeCenter: { x: 4.5, y: 12, z: 1 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(10, 10, 8);
      vol.box(1, 0, 2, 8, 9, 6, blackPlate, MAT_METAL);
      vol.box(3, 2, 6, 6, 7, 6, 0x7f1d1d);
      vol.box(4, 5, 6, 5, 7, 7, 0x38bdf8, MAT_EMISSIVE);
      vol.box(2, 8, 6, 7, 8, 6, 0xa16207, MAT_METAL);
      return vol;
    },
    sculptCape: () => {
      const vol = new MicroVoxelVolume(9, 13, 2);
      for (let x = 0; x < 9; x++) {
        const minY = (x * 3) % 4;
        vol.box(x, minY, 0, x, 12, 1, (x + minY) % 2 === 0 ? 0x7f1d1d : 0x450a0a);
      }
      vol.box(3, 7, 0, 5, 9, 0, 0xa16207);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(11, 11, 9);
      vol.box(2, 0, 2, 8, 7, 7, blackPlate, MAT_METAL);
      vol.box(3, 3, 7, 4, 3, 8, 0x38bdf8, MAT_EMISSIVE);
      vol.box(6, 3, 7, 7, 3, 8, 0x38bdf8, MAT_EMISSIVE);
      vol.line(2, 6, 5, 0, 10, 3, 0.95, 0x3f3f46, MAT_METAL);
      vol.line(8, 6, 5, 10, 10, 3, 0.95, 0x3f3f46, MAT_METAL);
      return vol;
    },
    sculptArmL: () => {
      const vol = new MicroVoxelVolume(6, 12, 8);
      vol.box(1, 7, 2, 4, 11, 6, blackPlate, MAT_METAL);
      vol.box(2, 2, 3, 4, 7, 5, 0x27272a, MAT_METAL);
      vol.box(2, 0, 4, 4, 2, 7, 0x38bdf8, MAT_EMISSIVE);
      return vol;
    },
    sculptArmR: () => {
      const vol = new MicroVoxelVolume(7, 26, 12);
      vol.box(2, 8, 3, 5, 12, 7, blackPlate, MAT_METAL);
      vol.box(2, 4, 4, 4, 8, 6, 0x27272a, MAT_METAL);
      vol.box(3, 4, 3, 3, 4, 8, 0x450a0a);
      vol.box(1, 5, 8, 5, 6, 8, 0xa16207, MAT_METAL);
      vol.box(3, 6, 8, 3, 25, 10, 0x27272a, MAT_METAL);
      vol.box(3, 8, 10, 3, 23, 10, 0x38bdf8, MAT_EMISSIVE);
      vol.set(3, 15, 10, 0);
      return vol;
    },
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(4, 10, 6);
      vol.box(1, 2, 1, 3, 9, 4, blackPlate, MAT_METAL);
      vol.box(1, 0, 1, 3, 2, 5, 0x18181b, MAT_METAL);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 13. swamp_hag (芦苇沼泽鬼婆)
 * -------------------------------------------------------------------------- */
function buildSwampHagRig(materials, vs, variantSeed = 0) {
  const bogCloak = dither3(0x365314, 0x3f3f46, 0x422006);
  return buildCustomHumanoidMonsterRig('swamp_hag', 'biped', vs, materials, variantSeed, {
    hipY: 8,
    hipX: 2.0,
    shoulderY: 15,
    shoulderX: 4.6,
    neckY: 15.4,
    neckZ: 1.4,
    restBodyPitch: 0.24,
    combatStyle: 'heavy',
    walkFreq: 6.0,
    walkAmp: 0.52,
    bodyCenter: { x: 4.5, y: 0, z: 4 },
    headCenter: { x: 4.5, y: 1, z: 3.5 },
    armLCenter: { x: 2.5, y: 10, z: 3 },
    armRCenter: { x: 3, y: 11, z: 4 },
    legCenter: { x: 2, y: 8, z: 2 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(9, 9, 8);
      vol.box(1, 0, 1, 7, 8, 6, bogCloak);
      vol.box(2, 5, 0, 6, 8, 3, 0x365314);
      vol.set(2, 2, 6, 0xa3e635, MAT_EMISSIVE);
      vol.set(6, 3, 6, 0x2dd4bf, MAT_EMISSIVE);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(9, 9, 10);
      vol.box(1, 1, 1, 7, 8, 6, bogCloak);
      vol.box(2, 1, 3, 6, 6, 7, 0x65a30d);
      vol.box(4, 2, 7, 4, 3, 9, 0x4d7c0f);
      vol.set(3, 4, 7, 0xbef264, MAT_EMISSIVE);
      vol.set(5, 4, 7, 0xbef264, MAT_EMISSIVE);
      vol.box(1, 0, 3, 2, 5, 7, 0x52525b);
      vol.box(6, 0, 3, 7, 5, 7, 0x52525b);
      return vol;
    },
    sculptArmL: () => {
      const vol = new MicroVoxelVolume(5, 12, 7);
      vol.box(1, 5, 2, 3, 11, 4, bogCloak);
      vol.box(1, 2, 2, 3, 5, 4, 0x65a30d);
      vol.box(1, 0, 4, 1, 2, 6, 0xd6d3d1);
      vol.box(3, 0, 4, 3, 2, 6, 0xd6d3d1);
      vol.set(2, 0, 6, 0x84cc16, MAT_EMISSIVE);
      return vol;
    },
    sculptArmR: () => {
      const vol = new MicroVoxelVolume(7, 23, 12);
      vol.box(2, 6, 3, 4, 12, 5, bogCloak);
      vol.box(2, 4, 4, 4, 6, 6, 0x65a30d);
      sculptTaperedSegment(vol, 3, 0, 7, 3, 18, 7, 0.85, 0.75, 0x422006);
      sculptTaperedSegment(vol, 3, 18, 7, 3, 21, 10, 0.75, 0.65, 0x422006);
      vol.box(2, 16, 9, 4, 19, 11, 0x3f3f46, MAT_METAL);
      vol.box(2, 17, 9, 4, 18, 11, 0x2dd4bf, MAT_EMISSIVE);
      return vol;
    },
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(4, 9, 5);
      vol.box(1, 1, 1, 3, 8, 3, bogCloak);
      vol.box(1, 0, 1, 3, 1, 4, 0x4d7c0f);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 14. inquisitor_justiciar (白银黎明审判骑士)
 * -------------------------------------------------------------------------- */
function buildInquisitorJusticiarRig(materials, vs, variantSeed = 0) {
  const silverPlate = dither2(0xe2e8f0, 0xcbd5e1, 150);
  return buildCustomHumanoidMonsterRig('inquisitor_justiciar', 'biped', vs, materials, variantSeed, {
    hipY: 9.5,
    hipX: 2.3,
    shoulderY: 17.5,
    shoulderX: 5.4,
    neckY: 18.3,
    combatStyle: 'shield',
    walkFreq: 7.0,
    walkAmp: 0.6,
    bodyCenter: { x: 5, y: 0, z: 4 },
    headCenter: { x: 4.5, y: 0, z: 4.5 },
    armLCenter: { x: 4, y: 10, z: 4.5 },
    armRCenter: { x: 3.5, y: 11, z: 4.5 },
    legCenter: { x: 2, y: 9.5, z: 2.5 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(10, 10, 8);
      vol.box(1, 0, 2, 8, 9, 6, silverPlate, MAT_METAL);
      vol.box(3, 0, 6, 6, 7, 6, 0x991b1b);
      vol.box(4, 4, 6, 5, 7, 7, 0xf59e0b, MAT_METAL);
      vol.box(1, 0, 1, 8, 8, 1, 0x991b1b);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(9, 10, 9);
      vol.box(2, 0, 2, 6, 7, 7, silverPlate, MAT_METAL);
      vol.box(3, 4, 7, 5, 4, 8, 0xfef08a, MAT_EMISSIVE);
      vol.box(4, 2, 7, 4, 5, 8, 0xfef08a, MAT_EMISSIVE);
      vol.box(1, 7, 5, 7, 9, 5, 0xf59e0b, MAT_METAL);
      return vol;
    },
    sculptArmL: () => {
      const vol = new MicroVoxelVolume(8, 14, 12);
      vol.box(3, 6, 3, 6, 12, 6, silverPlate, MAT_METAL);
      vol.box(3, 2, 3, 5, 6, 5, 0x991b1b);
      vol.box(0, 1, 2, 2, 12, 11, silverPlate, MAT_METAL);
      vol.box(0, 2, 3, 1, 11, 10, 0x991b1b);
      vol.box(0, 5, 6, 0, 8, 8, 0xfbbf24, MAT_EMISSIVE);
      vol.box(0, 7, 4, 0, 9, 5, 0xf59e0b, MAT_METAL);
      vol.box(0, 7, 9, 0, 9, 10, 0xf59e0b, MAT_METAL);
      return vol;
    },
    sculptArmR: () => {
      const vol = new MicroVoxelVolume(7, 22, 11);
      vol.box(2, 7, 3, 5, 12, 6, silverPlate, MAT_METAL);
      vol.box(2, 4, 3, 4, 7, 5, silverPlate, MAT_METAL);
      vol.box(3, 3, 7, 3, 15, 7, 0x78350f);
      vol.box(2, 15, 6, 4, 19, 8, 0xf59e0b, MAT_METAL);
      vol.box(1, 16, 7, 5, 18, 7, silverPlate, MAT_METAL);
      vol.box(3, 16, 5, 3, 18, 9, silverPlate, MAT_METAL);
      vol.set(3, 20, 7, 0xfef08a, MAT_EMISSIVE);
      return vol;
    },
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(4, 10, 6);
      vol.box(1, 2, 1, 3, 9, 4, silverPlate, MAT_METAL);
      vol.box(1, 6, 4, 3, 9, 4, 0x991b1b);
      vol.box(1, 0, 1, 3, 2, 5, 0xf59e0b, MAT_METAL);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 15. blackwake_corsair (黑帆走私海盗)
 * -------------------------------------------------------------------------- */
function buildBlackwakeCorsairRig(materials, vs, variantSeed = 0) {
  const navyCoat = dither2(0x0f172a, 0x1e3a8a, 145);
  return buildCustomHumanoidMonsterRig('blackwake_corsair', 'biped', vs, materials, variantSeed, {
    hipY: 9,
    hipX: 2.1,
    shoulderY: 16.5,
    shoulderX: 4.8,
    neckY: 17.2,
    combatStyle: 'dual',
    walkFreq: 8.8,
    walkAmp: 0.66,
    bodyCenter: { x: 4.5, y: 0, z: 3.5 },
    headCenter: { x: 5.5, y: 0, z: 5.5 },
    armLCenter: { x: 2.5, y: 9, z: 3 },
    armRCenter: { x: 2.5, y: 10, z: 3.5 },
    legCenter: { x: 2, y: 9, z: 2.5 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(9, 9, 7);
      vol.box(1, 0, 1, 7, 8, 5, navyCoat);
      vol.box(3, 3, 5, 5, 8, 5, 0xe7e5e4);
      vol.box(1, 1, 1, 7, 2, 5, 0xdc2626);
      vol.set(2, 5, 5, 0xf59e0b, MAT_METAL);
      vol.set(6, 5, 5, 0xf59e0b, MAT_METAL);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(11, 9, 11);
      vol.box(3, 0, 3, 7, 5, 8, 0xc28e66);
      vol.set(4, 3, 8, 0x0f172a);
      vol.set(6, 3, 8, 0x1e293b);
      vol.box(3, 0, 7, 7, 1, 8, 0x292524);
      vol.box(2, 4, 2, 8, 5, 8, 0xdc2626);
      vol.box(1, 5, 2, 9, 7, 5, 0x1e293b);
      vol.box(2, 5, 5, 8, 7, 8, 0x1e293b);
      vol.box(4, 5, 8, 6, 7, 10, 0x1e293b);
      vol.set(5, 6, 10, 0xf59e0b, MAT_METAL);
      return vol;
    },
    sculptArmL: () => {
      const vol = new MicroVoxelVolume(7, 12, 13);
      vol.box(2, 5, 2, 4, 10, 4, navyCoat);
      vol.box(2, 3, 2, 4, 5, 4, 0xc28e66);
      vol.box(3, 4, 4, 3, 5, 11, 0x78350f);
      vol.box(0, 5, 8, 6, 5, 9, 0x94a3b8, MAT_METAL);
      vol.set(3, 5, 12, 0x38bdf8, MAT_EMISSIVE);
      return vol;
    },
    sculptArmR: () => {
      const vol = new MicroVoxelVolume(5, 20, 12);
      vol.box(1, 6, 2, 3, 11, 5, navyCoat);
      vol.box(1, 4, 3, 3, 6, 5, 0xc28e66);
      vol.box(2, 3, 5, 2, 6, 7, 0xf59e0b, MAT_METAL);
      vol.box(2, 6, 7, 2, 15, 9, 0xe2e8f0, MAT_METAL);
      vol.box(2, 14, 8, 2, 19, 10, 0xf8fafc, MAT_METAL);
      return vol;
    },
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(4, 10, 6);
      vol.box(1, 4, 1, 3, 9, 4, 0x334155);
      vol.box(1, 0, 1, 3, 4, 5, 0x451a03);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 16. ice_troll (霜脊寒冰巨魔)
 * -------------------------------------------------------------------------- */
function buildIceTrollRig(materials, vs, variantSeed = 0) {
  const frostSkin = dither3(0x0284c7, 0x0369a1, 0x38bdf8);
  const buildLongTrollArm = (isLeft) => () => {
    const vol = new MicroVoxelVolume(6, 21, 7);
    sculptTaperedSegment(vol, 3, 18, 3, 3, 10, 3.5, 2.2, 1.8, frostSkin);
    sculptTaperedSegment(vol, 3, 10, 3.5, 3, 2, 4.5, 1.8, 2.0, frostSkin);
    vol.line(isLeft ? 1 : 4, 18, 3, isLeft ? 0 : 5, 20, 2, 0.7, 0xe0f2fe, MAT_EMISSIVE);
    for (const cx of [1, 3, 4]) {
      vol.box(cx, 0, 5, cx, 2, 6, 0xe0f2fe, MAT_EMISSIVE);
    }
    return vol;
  };

  return buildCustomHumanoidMonsterRig('ice_troll', 'colossus', vs, materials, variantSeed, {
    hipY: 11,
    hipX: 3.2,
    shoulderY: 20.5,
    shoulderX: 6.8,
    neckY: 20.8,
    neckZ: 2.2,
    restBodyPitch: 0.22,
    restLArmX: -0.14,
    restRArmX: -0.14,
    combatStyle: 'claw_rend',
    walkFreq: 5.8,
    walkAmp: 0.64,
    bodyCenter: { x: 6, y: 0, z: 4.5 },
    headCenter: { x: 5, y: 1, z: 3.5 },
    armLCenter: { x: 3, y: 18, z: 3 },
    armRCenter: { x: 3, y: 18, z: 3 },
    legCenter: { x: 2.5, y: 11, z: 3 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(12, 12, 9);
      vol.ellipsoid(6, 6, 4.5, 5.2, 5.5, 4.0, frostSkin);
      for (const [ix, iy, iz] of [
        [4, 10, 2],
        [6, 11, 1],
        [8, 10, 2],
        [6, 8, 1],
      ]) {
        vol.line(ix, iy - 2, iz + 1, ix, iy, iz, 0.8, 0xbae6fd, MAT_EMISSIVE);
      }
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(10, 10, 11);
      vol.box(2, 1, 2, 7, 7, 7, frostSkin);
      vol.box(4, 3, 7, 5, 5, 10, 0x0369a1);
      vol.set(2, 1, 8, 0xf0f9ff);
      vol.set(7, 1, 8, 0xf0f9ff);
      vol.set(3, 5, 7, 0x67e8f9, MAT_EMISSIVE);
      vol.set(6, 5, 7, 0x67e8f9, MAT_EMISSIVE);
      vol.box(0, 4, 4, 1, 5, 5, 0x0284c7);
      vol.box(8, 4, 4, 9, 5, 5, 0x0284c7);
      vol.box(2, 7, 1, 7, 9, 6, 0xf0f9ff);
      return vol;
    },
    sculptArmL: buildLongTrollArm(true),
    sculptArmR: buildLongTrollArm(false),
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(5, 12, 7);
      sculptTaperedSegment(vol, 2.5, 11, 3, 2.5, 2, 3, 2.1, 1.7, frostSkin);
      vol.box(1, 0, 2, 4, 2, 5, 0x0c4a6e);
      vol.set(1, 0, 6, 0xe0f2fe, MAT_EMISSIVE);
      vol.set(4, 0, 6, 0xe0f2fe, MAT_EMISSIVE);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 17 & 18. Shared Winged Wyrmling Builder (bronze_wyrmling & red_wyrmling)
 * -------------------------------------------------------------------------- */
function buildWyrmlingDragonRig(id, materials, vs, variantSeed, palette) {
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const scaleFn = dither3(palette.scaleA, palette.scaleB, palette.scaleC);

    const bodyVol = new MicroVoxelVolume(10, 9, 16);
    bodyVol.ellipsoid(5, 4.5, 8.5, 4.0, 3.4, 6.6, scaleFn, palette.scaleMat);
    bodyVol.ellipsoid(5, 2.6, 8.8, 2.6, 1.6, 5.5, palette.bellyHex, MAT_MATTE);
    for (const sz of [3, 6, 9, 12]) {
      bodyVol.box(4, 7, sz, 5, 8, sz + 1, palette.crestHex, MAT_MATTE);
    }

    const headVol = new MicroVoxelVolume(9, 10, 12);
    sculptTaperedSegment(headVol, 4.5, 1.5, 2, 4.5, 5, 5, 2.4, 2.6, scaleFn, palette.scaleMat);
    headVol.box(2, 4, 5, 6, 7, 11, scaleFn, palette.scaleMat);
    headVol.set(3, 6, 11, palette.breathHex, MAT_EMISSIVE);
    headVol.set(5, 6, 11, palette.breathHex, MAT_EMISSIVE);
    headVol.set(2, 6, 7, palette.eyeHex, MAT_EMISSIVE);
    headVol.set(6, 6, 7, palette.eyeHex, MAT_EMISSIVE);
    headVol.line(2, 7, 5, 1, 9, 1, 0.85, palette.hornHex, MAT_MATTE);
    headVol.line(6, 7, 5, 7, 9, 1, 0.85, palette.hornHex, MAT_MATTE);
    if (palette.frillHex) {
      headVol.box(1, 5, 3, 1, 8, 5, palette.frillHex);
      headVol.box(7, 5, 3, 7, 8, 5, palette.frillHex);
    }

    const jawVol = new MicroVoxelVolume(5, 3, 7);
    jawVol.box(1, 0, 0, 3, 1, 6, palette.scaleA, palette.scaleMat);
    jawVol.box(2, 1, 2, 2, 1, 5, palette.breathHex, MAT_EMISSIVE);
    jawVol.set(1, 1, 5, 0xfef3c7);
    jawVol.set(3, 1, 5, 0xfef3c7);

    const tailVol = new MicroVoxelVolume(5, 5, 13);
    sculptTaperedSegment(tailVol, 2.5, 2.5, 12, 2.5, 2.0, 1, 2.0, 0.75, scaleFn, palette.scaleMat);
    tailVol.box(1, 2, 0, 3, 3, 2, palette.crestHex);

    const wingLData = sculptDragonWingVolume(
      true,
      palette.scaleA,
      palette.scaleMat,
      palette.memA,
      palette.memB,
      palette.hornHex,
      palette.wingEmberHex
    );
    const wingRData = sculptDragonWingVolume(
      false,
      palette.scaleA,
      palette.scaleMat,
      palette.memA,
      palette.memB,
      palette.hornHex,
      palette.wingEmberHex
    );

    const legVol = new MicroVoxelVolume(5, 9, 6);
    sculptTaperedSegment(legVol, 2.5, 8, 2.5, 2.5, 2, 2.5, 1.7, 1.25, scaleFn, palette.scaleMat);
    legVol.box(1, 0, 2, 3, 1, 4, palette.scaleB, palette.scaleMat);
    legVol.set(1, 0, 5, palette.hornHex);
    legVol.set(3, 0, 5, palette.hornHex);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -5 * vs, y: -4 * vs, z: -8 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -4.5 * vs, y: -2 * vs, z: -2 * vs }, headVol),
      jaw: buildPartTemplate(id, 'jaw', vs, { x: -2.5 * vs, y: -1 * vs, z: 0 }, jawVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -2.5 * vs, y: -2.5 * vs, z: -12 * vs }, tailVol),
      wingL: buildPartTemplate(
        id,
        'wingL',
        vs,
        { x: wingLData.offset.x * vs, y: wingLData.offset.y * vs, z: wingLData.offset.z * vs },
        wingLData.vol
      ),
      wingR: buildPartTemplate(
        id,
        'wingR',
        vs,
        { x: wingRData.offset.x * vs, y: wingRData.offset.y * vs, z: wingRData.offset.z * vs },
        wingRData.vol
      ),
      leg: buildPartTemplate(id, 'leg', vs, { x: -2.5 * vs, y: -8 * vs, z: -2.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyY = 8.5 * vs;
  const legY = 8.0 * vs;
  const headY = 10.5 * vs;
  const headZ = 5.6 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const jawPivot = makePartPivot('jawPivot', 0, 1.5 * vs, 3.2 * vs, parts.jaw, mats);
  headPivot.add(jawPivot);

  const tailPivot = makePartPivot('tailPivot', 0, 0.5 * vs, -6.2 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -3.2 * vs, 2.6 * vs, 2.0 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 3.2 * vs, 2.6 * vs, 2.0 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const limbFL = makePartPivot('limbFL', -3.5 * vs, legY, 3.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.5 * vs, legY, 3.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.6 * vs, legY, -3.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.6 * vs, legY, -3.8 * vs, parts.leg, mats);

  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'quadruped',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      jawPivot,
      tailPivot,
      wingL,
      wingR,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      hasWings: true,
      restWingAngle: 0.24,
      restTailPitch: -0.08,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 8.6,
      walkAmp: 0.62,
    },
    animateQuadrupedOrDragonRig
  );
}

/* ----------------------------------------------------------------------------
 * 19. treant_guardian (古橡树人守卫)
 * -------------------------------------------------------------------------- */
function buildTreantGuardianRig(materials, vs, variantSeed = 0) {
  const barkFn = (x, y, z) => {
    const h = hashCoords(x, y, z);
    if (h < 34) return 0x4d7c0f;
    return ((x + z) & 1) === 0 ? 0x451a03 : 0x5c4033;
  };
  const autumnLeaves = dither3(0xd97706, 0xf59e0b, 0xea580c);

  const buildBranchArm = (leafSideX) => () => {
    const vol = new MicroVoxelVolume(9, 20, 9);
    sculptTaperedSegment(vol, 4.5, 16, 4.5, 4.5, 3, 5, 2.3, 1.9, barkFn);
    vol.line(4, 15, 4, leafSideX, 18, 3, 1.1, 0x451a03);
    vol.sphere(leafSideX, 18, 3, 2.2, autumnLeaves);
    vol.box(2, 0, 5, 3, 3, 7, 0x3f2e21);
    vol.box(5, 0, 5, 6, 3, 7, 0x3f2e21);
    return vol;
  };

  return buildCustomHumanoidMonsterRig('treant_guardian', 'colossus', vs, materials, variantSeed, {
    hipY: 11,
    hipX: 3.4,
    shoulderY: 22,
    shoulderX: 7.5,
    neckY: 22.5,
    combatStyle: 'claw_rend',
    walkFreq: 4.4,
    walkAmp: 0.46,
    bodyCenter: { x: 6.5, y: 0, z: 5 },
    headCenter: { x: 7.5, y: 0, z: 7.5 },
    armLCenter: { x: 4.5, y: 16, z: 4.5 },
    armRCenter: { x: 4.5, y: 16, z: 4.5 },
    legCenter: { x: 3, y: 11, z: 3.5 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(13, 13, 10);
      vol.cylinder(6.5, 5, 0, 12, 5.2, 4.6, barkFn);
      vol.box(5, 4, 8, 7, 8, 9, 0xf59e0b, MAT_EMISSIVE);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(15, 14, 15);
      vol.cylinder(7.5, 7.5, 0, 7, 4.2, 4.5, barkFn);
      vol.box(5, 4, 11, 6, 5, 12, 0xfbbf24, MAT_EMISSIVE);
      vol.box(9, 4, 11, 10, 5, 12, 0xfbbf24, MAT_EMISSIVE);
      vol.box(6, 1, 11, 9, 2, 12, 0xf59e0b, MAT_EMISSIVE);
      vol.ellipsoid(7.5, 9.5, 7.5, 6.8, 3.8, 6.8, autumnLeaves);
      vol.sphere(4, 9, 10, 3.2, autumnLeaves);
      vol.sphere(11, 9, 10, 3.2, autumnLeaves);
      vol.sphere(7.5, 11, 6, 3.4, dither2(0xf59e0b, 0xb45309, 140));
      return vol;
    },
    sculptArmL: buildBranchArm(1.5),
    sculptArmR: buildBranchArm(7.5),
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(6, 12, 8);
      vol.cylinder(3, 3.5, 1, 11, 2.5, 2.2, barkFn);
      vol.box(1, 0, 1, 4, 1, 7, 0x3f2e21);
      vol.box(0, 0, 4, 5, 1, 6, 0x451a03);
      return vol;
    },
  });
}

/* ----------------------------------------------------------------------------
 * 20. obsidian_avatar (烬冠深渊化身 — 终局巨型 Boss 形态)
 * -------------------------------------------------------------------------- */
function buildObsidianAvatarRig(materials, vs, variantSeed = 0) {
  const obsidianPlate = dither3(0x09090b, 0x18181b, 0x27272a);
  return buildCustomHumanoidMonsterRig('obsidian_avatar', 'colossus', vs, materials, variantSeed, {
    hipY: 13,
    hipX: 3.8,
    shoulderY: 25.5,
    shoulderX: 8.4,
    neckY: 26.5,
    haloY: 35.5,
    combatStyle: 'colossus',
    walkFreq: 4.8,
    walkAmp: 0.52,
    bodyCenter: { x: 7, y: 0, z: 5 },
    headCenter: { x: 6.5, y: 0, z: 5.5 },
    haloCenter: { x: 8, y: 2, z: 8 },
    armLCenter: { x: 4, y: 14, z: 4.5 },
    armRCenter: { x: 4.5, y: 15, z: 5.5 },
    legCenter: { x: 3, y: 13, z: 3.5 },
    sculptBody: () => {
      const vol = new MicroVoxelVolume(14, 14, 10);
      vol.box(2, 0, 2, 11, 12, 7, obsidianPlate, MAT_METAL);
      vol.box(0, 6, 1, 13, 13, 8, obsidianPlate, MAT_METAL);
      vol.box(5, 5, 8, 8, 10, 9, 0xff3d00, MAT_EMISSIVE);
      vol.box(6, 7, 9, 7, 9, 9, 0xfef08a, MAT_EMISSIVE);
      vol.box(3, 8, 8, 10, 8, 8, 0xf97316, MAT_EMISSIVE);
      vol.box(6, 2, 8, 7, 12, 8, 0xff6d00, MAT_EMISSIVE);
      vol.line(3, 9, 1, 2, 13, 0, 0.9, 0x18181b, MAT_METAL);
      vol.line(10, 9, 1, 11, 13, 0, 0.9, 0x18181b, MAT_METAL);
      vol.box(6, 5, 1, 7, 11, 1, 0xff3d00, MAT_EMISSIVE);
      return vol;
    },
    sculptHead: () => {
      const vol = new MicroVoxelVolume(13, 12, 11);
      vol.box(3, 0, 3, 9, 8, 8, obsidianPlate, MAT_METAL);
      vol.box(4, 4, 8, 5, 5, 9, 0xfef08a, MAT_EMISSIVE);
      vol.box(7, 4, 8, 8, 5, 9, 0xfef08a, MAT_EMISSIVE);
      vol.box(5, 1, 8, 7, 2, 9, 0xff3d00, MAT_EMISSIVE);
      sculptTaperedSegment(vol, 3, 7, 6, 0, 11, 2, 1.35, 0.7, 0x18181b, MAT_METAL);
      sculptTaperedSegment(vol, 9, 7, 6, 12, 11, 2, 1.35, 0.7, 0x18181b, MAT_METAL);
      vol.set(0, 11, 2, 0xff3d00, MAT_EMISSIVE);
      vol.set(12, 11, 2, 0xff3d00, MAT_EMISSIVE);
      return vol;
    },
    sculptCrownHalo: () => {
      const vol = new MicroVoxelVolume(16, 6, 16);
      const shards = 10;
      for (let i = 0; i < shards; i++) {
        const ang = (i / shards) * Math.PI * 2;
        const sx = Math.round(8 + Math.cos(ang) * 6.2);
        const sz = Math.round(8 + Math.sin(ang) * 6.2);
        const isTall = i % 2 === 0;
        vol.box(sx, 1, sz, sx, isTall ? 4 : 3, sz, 0x27272a, MAT_METAL);
        vol.set(sx, isTall ? 5 : 4, sz, isTall ? 0xff3d00 : 0xfbbf24, MAT_EMISSIVE);
        vol.set(sx, 0, sz, 0xff6d00, MAT_EMISSIVE);
      }
      return vol;
    },
    sculptArmL: () => {
      const vol = new MicroVoxelVolume(8, 17, 10);
      vol.box(1, 11, 2, 6, 16, 7, obsidianPlate, MAT_METAL);
      vol.set(0, 16, 4, 0xff3d00, MAT_EMISSIVE);
      vol.box(2, 3, 3, 5, 11, 6, obsidianPlate, MAT_METAL);
      vol.box(2, 0, 6, 5, 3, 9, 0xff3d00, MAT_EMISSIVE);
      vol.set(3, 1, 8, 0xfef08a, MAT_EMISSIVE);
      return vol;
    },
    sculptArmR: () => {
      const vol = new MicroVoxelVolume(9, 32, 14);
      vol.box(2, 12, 3, 7, 17, 8, obsidianPlate, MAT_METAL);
      vol.set(8, 17, 5, 0xff3d00, MAT_EMISSIVE);
      vol.box(3, 5, 4, 6, 12, 7, obsidianPlate, MAT_METAL);
      vol.box(4, 5, 2, 4, 5, 9, 0x27272a, MAT_METAL);
      vol.box(1, 6, 9, 7, 7, 10, 0x3f3f46, MAT_METAL);
      vol.box(4, 7, 9, 4, 30, 12, 0x18181b, MAT_METAL);
      vol.box(4, 8, 11, 4, 29, 12, 0xff3d00, MAT_EMISSIVE);
      vol.box(4, 11, 12, 4, 26, 12, 0xfef08a, MAT_EMISSIVE);
      return vol;
    },
    sculptLeg: () => {
      const vol = new MicroVoxelVolume(6, 14, 7);
      vol.box(1, 2, 1, 5, 13, 5, obsidianPlate, MAT_METAL);
      vol.box(1, 0, 1, 5, 2, 6, 0x09090b, MAT_METAL);
      vol.box(2, 6, 5, 4, 9, 5, 0xff3d00, MAT_EMISSIVE);
      return vol;
    },
  });
}

/* ============================================================================
 * 4B. Ecological Wildlife, Underwater 3D Fish & JRPG Fantasy Monster Expansion
 *     High-Precision Micro-Voxel Sculpting & Vivid Ecological Micro-Behaviors
 *     Micro-Voxel Precision: 0.042m ~ 0.055m (20 Cached Articulated Rigs)
 * ========================================================================== */

let SHARED_SLIME_JELLY_MATERIAL = null;
let SHARED_SLIME_INNER_GEL_MATERIAL = null;
let SHARED_WATER_RIPPLE_MATERIAL = null;

function getSharedSlimeJellyMaterial() {
  if (SHARED_SLIME_JELLY_MATERIAL) return SHARED_SLIME_JELLY_MATERIAL;
  SHARED_SLIME_JELLY_MATERIAL = new THREE.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.74,
    roughness: 0.09,
    metalness: 0.08,
    depthWrite: false,
  });
  SHARED_SLIME_JELLY_MATERIAL.name = 'SlimeTranslucentJellyMaterial';
  return SHARED_SLIME_JELLY_MATERIAL;
}

function getSharedSlimeInnerGelMaterial() {
  if (SHARED_SLIME_INNER_GEL_MATERIAL) return SHARED_SLIME_INNER_GEL_MATERIAL;
  SHARED_SLIME_INNER_GEL_MATERIAL = new THREE.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.46,
    roughness: 0.06,
    metalness: 0.14,
    depthWrite: false,
  });
  SHARED_SLIME_INNER_GEL_MATERIAL.name = 'SlimeInnerRefractionGelMaterial';
  return SHARED_SLIME_INNER_GEL_MATERIAL;
}

function getSharedWaterRippleMaterial() {
  if (SHARED_WATER_RIPPLE_MATERIAL) return SHARED_WATER_RIPPLE_MATERIAL;
  SHARED_WATER_RIPPLE_MATERIAL = new THREE.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.12,
    depthWrite: false,
  });
  SHARED_WATER_RIPPLE_MATERIAL.name = 'WaterfowlSurfaceRippleMaterial';
  return SHARED_WATER_RIPPLE_MATERIAL;
}

function makeJellyShellPivot(pivotName, x, y, z, template, resolvedMats, useInnerGelMat = false) {
  const pivot = new THREE.Group();
  pivot.name = pivotName;
  pivot.position.set(x, y, z);
  if (template.hasSolid) {
    const mat = useInnerGelMat ? getSharedSlimeInnerGelMaterial() : getSharedSlimeJellyMaterial();
    const jellyMesh = new THREE.Mesh(template.solidGeometry, mat);
    jellyMesh.name = template.solidName;
    jellyMesh.castShadow = !useInnerGelMat;
    jellyMesh.receiveShadow = false;
    jellyMesh.renderOrder = useInnerGelMat ? 2 : 3;
    pivot.add(jellyMesh);
  }
  if (template.hasEmissive) {
    const emissive = new THREE.Mesh(template.emissiveGeometry, resolvedMats.emissiveMaterial);
    emissive.name = template.emissiveName;
    emissive.renderOrder = 1;
    pivot.add(emissive);
  }
  return pivot;
}

function makeWaterRipplePivot(pivotName, x, y, z, template, resolvedMats) {
  const pivot = new THREE.Group();
  pivot.name = pivotName;
  pivot.position.set(x, y, z);
  if (template.hasSolid) {
    const rippleMesh = new THREE.Mesh(template.solidGeometry, getSharedWaterRippleMaterial());
    rippleMesh.name = template.solidName;
    rippleMesh.castShadow = false;
    rippleMesh.receiveShadow = false;
    rippleMesh.renderOrder = 2;
    pivot.add(rippleMesh);
  }
  if (template.hasEmissive) {
    const emissive = new THREE.Mesh(template.emissiveGeometry, resolvedMats.emissiveMaterial);
    emissive.name = template.emissiveName;
    pivot.add(emissive);
  }
  return pivot;
}

/**
 * Positive-winding multi-layered feathered bird / griffon wing volume builder (no negative scales).
 */
function sculptFeatheredWingVolume(isLeft, sx, sy, sz, covertFn, primaryFn, tipHex = 0, speculumFn = null) {
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const rootX = isLeft ? sx - 2 : 1;
  const dir = isLeft ? -1 : 1;
  const midX = rootX + dir * Math.floor((sx - 3) * 0.48);
  const tipX = rootX + dir * (sx - 3);
  const leadZ = sz - 3;

  sculptTaperedSegment(vol, rootX, sy - 4, leadZ - 1, midX, sy - 2, leadZ, 1.2, 0.98, covertFn);
  sculptTaperedSegment(vol, midX, sy - 2, leadZ, tipX, sy - 3, Math.max(2, leadZ - 3), 0.94, 0.65, primaryFn);

  const featherCount = Math.max(5, Math.min(7, Math.floor(sx * 0.42)));
  for (let f = 0; f < featherCount; f++) {
    const u = f / (featherCount - 1);
    const startX = Math.round(rootX + (midX - rootX) * (0.25 + u * 0.75));
    const startY = Math.round(sy - 3 + Math.sin(u * Math.PI) * 1.1);
    const endX = Math.round(rootX + dir * (3 + u * (sx - 4)));
    const endY = Math.max(1, Math.round(1.8 + u * 2.6));
    const endZ = Math.max(1, Math.round(1 + u * 2.2));
    const featherCol = speculumFn && u >= 0.22 && u <= 0.58 ? speculumFn : u > 0.46 ? primaryFn : covertFn;
    const matFlag = speculumFn && u >= 0.28 && u <= 0.52 ? MAT_METAL : MAT_MATTE;
    sculptTaperedSegment(vol, startX, startY, leadZ - 1, endX, endY, endZ, 0.88, 0.56, featherCol, matFlag);
    if (tipHex && f >= featherCount - 3 && vol.inBounds(endX, endY, endZ)) {
      vol.set(endX, endY, endZ, tipHex, MAT_MATTE);
    }
  }
  return {
    vol,
    offset: { x: -rootX, y: -(sy - 4), z: -(leadZ - 1) },
  };
}

/**
 * Animator E: Wild Herbivores, Foragers, Alpine Beasts, Griffons, Winter Wolves & Mossback Tortoises
 * Supports: idle, graze, graze_lookout, drink, forage, fox_hop, fox_pounce, overlook,
 *           alert, pacified, walk, startled_flee, flee, hop, attack, cast, dead
 */
function animateWildHerbivoreOrBeastRig(group, rawState = 'idle', elapsed = 0, dt = 0.016) {
  const rig = group?.userData?.rig;
  if (!rig) return;
  const raw = String(rawState || 'idle').toLowerCase();
  const norm = normalizeAnimState(raw);
  const t = elapsed + rig.animPhase;
  const rate = rig.dampRate || 15.0;

  let bodyY = rig.baseBodyY;
  let bodyZ = 0;
  let bodyPitch = rig.restBodyPitch || 0;
  let bodyRoll = 0;
  let headY = rig.baseHeadY;
  let headZ = rig.baseHeadZ;
  let headPitch = 0;
  let headYaw = 0;
  let headRoll = 0;
  let jawOpen = 0;

  let flX = 0;
  let frX = 0;
  let blX = 0;
  let brX = 0;
  let flY = rig.baseFrontLegY;
  let frY = rig.baseFrontLegY;

  let tailYaw = 0;
  let tailPitch = rig.restTailPitch || 0;
  let earLPitch = rig.restEarPitch || 0;
  let earRPitch = rig.restEarPitch || 0;
  let earFlare = rig.restEarFlare || 0.16;
  let wingFlap = rig.restWingAngle || 0.18;
  let wingPitch = 0;
  let rootRoll = 0;
  let rootDropY = 0;

  if (norm === 'dead') {
    rootRoll = Math.PI * 0.47;
    rootDropY = -rig.baseBodyY * 0.54;
    flX = 0.34;
    frX = -0.24;
    blX = -0.3;
    brX = 0.26;
    headPitch = 0.24;
    earFlare = 0.45;
    wingFlap = -0.28;
  } else if (raw === 'startled_flee' || raw === 'flee' || raw === 'sprint') {
    const freq = (rig.walkFreq || 9.5) * 1.48;
    const amp = (rig.walkAmp || 0.62) * 1.32;
    const s = Math.sin(t * freq);
    const c = Math.cos(t * freq);
    if (rig.gait === 'hop') {
      const jumpArc = Math.max(0, s);
      bodyY += jumpArc * 0.14;
      bodyPitch = -c * 0.28;
      flX = -s * amp * 1.1;
      frX = -s * amp * 1.1;
      blX = s * amp * 1.25;
      brX = s * amp * 1.25;
    } else {
      const leap = Math.max(0, c);
      bodyY += leap * (rig.fleeLeapHeight || 0.12);
      bodyPitch = -s * 0.16;
      flX = s * amp;
      frX = Math.sin(t * freq + 0.38) * amp;
      blX = -s * amp * 1.05;
      brX = -Math.sin(t * freq + 0.38) * amp * 1.05;
    }
    headY += Math.max(0, c) * 0.06 + 0.04;
    headPitch = -0.22;
    earLPitch = -0.2;
    earRPitch = -0.2;
    earFlare = 0.06;
    tailPitch = 0.65;
    tailYaw = Math.sin(t * 16.0) * 0.22;
    if (rig.hasWings) {
      wingFlap = 0.45 + Math.sin(t * freq * 1.2) * 0.62;
      wingPitch = 0.14;
    }
  } else if (
    raw === 'sentry_stand' ||
    (rig.isBipedalSentry && (raw === 'alert' || raw === 'overlook' || raw === 'graze_lookout'))
  ) {
    // Upright bipedal sentry lookout (alpine marmot standing on hind legs scanning horizon)
    const vsLocal = rig.voxelSize || 0.044;
    const scan = Math.sin(t * 2.15);
    bodyY += 3.8 * vsLocal;
    bodyPitch = -1.08 + Math.sin(t * 3.1) * 0.04;
    headY += 5.4 * vsLocal;
    headZ -= 3.6 * vsLocal;
    headPitch = 0.14 + Math.sin(t * 4.2) * 0.05;
    headYaw = scan * 0.44;
    flX = -0.82 + Math.sin(t * 5.0) * 0.08;
    frX = -0.82 - Math.sin(t * 5.0) * 0.08;
    blX = 1.04;
    brX = 1.04;
    earLPitch = -0.22;
    earRPitch = -0.22;
    tailPitch = 0.78;
    tailYaw = scan * 0.18;
  } else if (raw === 'defensive_circle' || (rig.isDefensivePhalanx && raw === 'alert')) {
    // Musk-ox defensive circular phalanx: lowered horn-boss shield & planted forelegs
    const snort = Math.sin(t * 4.2);
    bodyY -= 0.015;
    bodyPitch = 0.14;
    headY -= 0.065;
    headZ += 0.045;
    headPitch = 0.42 + snort * 0.05;
    headYaw = Math.sin(t * 1.8) * 0.16;
    flX = -0.16;
    frX = 0.12;
    tailPitch = -0.18;
  } else if (rig.isBeaverGnawer && (raw === 'gnaw_wood' || raw === 'forage' || raw === 'graze')) {
    // River beaver crouched holding timber branch & gnawing while flat paddle tail pats riverbank
    const gnaw = Math.sin(t * 15.0);
    bodyPitch = -0.18;
    bodyY += 0.014;
    headY -= 0.015;
    headZ += 0.03;
    headPitch = 0.28 + gnaw * 0.075;
    jawOpen = Math.abs(gnaw) * 0.24;
    flX = -0.72 + gnaw * 0.06;
    frX = -0.72 - gnaw * 0.06;
    tailPitch = -0.06 + Math.abs(Math.sin(t * 3.4)) * 0.22;
    tailYaw = Math.sin(t * 2.2) * 0.12;
  } else if (raw === 'alert' || raw === 'graze_lookout') {
    const isLookout = raw === 'graze_lookout';
    const chew = isLookout ? Math.sin(t * 6.4) * 0.028 : 0;
    const tremor = isLookout ? 0 : Math.sin(t * 14.0) * 0.014;
    bodyY += 0.016;
    headY += 0.052;
    headPitch = -0.22 + chew;
    headYaw = Math.sin(t * (isLookout ? 1.85 : 4.2)) * 0.28 + tremor;
    // Crisp upright alert ear-perk with subtle independent radar twitch
    earLPitch = -0.28 + Math.sin(t * 5.2) * 0.05;
    earRPitch = -0.28 - Math.sin(t * 4.7 + 0.8) * 0.05;
    earFlare = 0.05;
    tailPitch = isLookout ? 0.18 : 0.48;
    tailYaw = Math.sin(t * 3.2) * 0.16;
  } else if (raw === 'fox_pounce') {
    // Nimble red-fox meadow listen-and-pounce micro-hop (feet return cleanly to y=0 on stance)
    const cycle = ((t * 0.85) % 1.0 + 1.0) % 1.0;
    if (cycle < 0.38) {
      // Curious ear-perked crouch & head-tilt listening to grass rustle
      const crouch = Math.sin((cycle / 0.38) * Math.PI);
      bodyY -= crouch * 0.025;
      bodyPitch = 0.12 * crouch;
      headRoll = Math.sin(cycle * Math.PI * 2.5) * 0.24;
      headPitch = 0.16;
      earLPitch = -0.28;
      earRPitch = -0.22;
      earFlare = 0.06;
      tailPitch = 0.15 + crouch * 0.22;
      tailYaw = Math.sin(t * 9.0) * 0.24;
    } else if (cycle < 0.82) {
      // Light parabolic vulpine pounce arc
      const airU = (cycle - 0.38) / 0.44;
      const parabola = 4.0 * airU * (1.0 - airU);
      bodyY += parabola * 0.115;
      bodyPitch = (0.45 - airU) * 0.46;
      headY += parabola * 0.105;
      headPitch = (airU - 0.3) * 0.32;
      flX = -0.62 * parabola;
      frX = -0.54 * parabola;
      blX = 0.58 * parabola;
      brX = 0.58 * parabola;
      earLPitch = -0.24;
      earRPitch = -0.24;
      earFlare = 0.07;
      tailPitch = 0.42 * parabola;
      tailYaw = Math.sin(t * 7.5) * 0.2;
    } else {
      // Soft cushioned landing & proud tail swish
      const settle = 1.0 - (cycle - 0.82) / 0.18;
      headPitch = -0.1 * settle;
      tailYaw = Math.sin(t * 10.0) * 0.32 * settle;
      earLPitch = -0.18;
      earRPitch = -0.18;
    }
  } else if (raw === 'fox_hop') {
    // Light springy vulpine trot-hop stride
    const freq = (rig.walkFreq || 11.2) * 0.96;
    const amp = (rig.walkAmp || 0.66) * 0.94;
    const phase = t * freq;
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    const hopArc = Math.max(0, s);
    bodyY += hopArc * 0.072;
    bodyPitch = -c * 0.14;
    flX = -s * amp * 0.92;
    frX = -Math.sin(phase + 0.32) * amp * 0.92;
    blX = s * amp * 1.02;
    brX = Math.sin(phase + 0.32) * amp * 1.02;
    headY += hopArc * 0.055;
    headPitch = -0.06 + c * 0.06;
    earLPitch = -0.16 + s * 0.06;
    earRPitch = -0.16 - s * 0.06;
    earFlare = 0.09;
    tailPitch = 0.14 + c * 0.14;
    tailYaw = Math.sin(phase * 0.5) * 0.32;
  } else if (raw === 'graze' || raw === 'drink' || raw === 'forage') {
    if (rig.isAgileFox) {
      // Fox meadow sniffing interspersed with playful micro-hops
      const sub = ((t * 0.26) % 1.0 + 1.0) % 1.0;
      if (sub > 0.72) {
        const u = (sub - 0.72) / 0.28;
        const arc = Math.sin(u * Math.PI);
        bodyY += arc * 0.095;
        bodyPitch = (0.5 - u) * 0.36;
        headY += arc * 0.085;
        flX = -0.52 * arc;
        frX = -0.46 * arc;
        blX = 0.5 * arc;
        brX = 0.5 * arc;
        earLPitch = -0.24;
        earRPitch = -0.24;
        earFlare = 0.07;
        tailPitch = 0.36 * arc;
        tailYaw = Math.sin(t * 8.0) * 0.25;
      } else {
        const sniff = Math.sin(t * 8.4);
        headY -= 2.4 * (rig.voxelSize || 0.044);
        headZ += 0.05;
        headPitch = 0.42 + sniff * 0.06;
        headRoll = Math.sin(t * 2.4) * 0.16;
        headYaw = Math.sin(t * 3.1) * 0.2;
        earLPitch = -0.16 + Math.sin(t * 5.5) * 0.09;
        earRPitch = -0.16 - Math.sin(t * 4.8) * 0.09;
        tailYaw = Math.sin(t * 4.2) * 0.28;
      }
    } else if (rig.hasGrazingLookoutCycle && raw !== 'forage') {
      // Natural 2-phase cervine grazing rhythm: ~66% low-head nibbling + ~34% ear-perked vigilant head-raise!
      const cycle = ((t * 0.185) % 1.0 + 1.0) % 1.0;
      let downBlend = 1.0;
      if (cycle > 0.62 && cycle < 0.70) {
        downBlend = 0.5 * (1.0 + Math.cos(((cycle - 0.62) / 0.08) * Math.PI));
      } else if (cycle >= 0.70 && cycle <= 0.92) {
        downBlend = 0.0;
      } else if (cycle > 0.92) {
        downBlend = 0.5 * (1.0 - Math.cos(((cycle - 0.92) / 0.08) * Math.PI));
      }
      const upBlend = 1.0 - downBlend;
      const nibble = Math.sin(t * 5.6) + 0.35 * Math.sin(t * 11.2);
      const headDrop = (rig.grazeHeadDrop ?? rig.baseHeadY * 0.48) * downBlend;

      headY = rig.baseHeadY - headDrop + upBlend * 0.036;
      headZ = rig.baseHeadZ + (rig.grazeHeadForward ?? 0.09) * downBlend;
      headPitch = downBlend * ((rig.grazePitch ?? 0.78) + nibble * 0.055) + upBlend * (-0.16 + Math.sin(t * 6.0) * 0.024);
      headYaw = downBlend * (Math.sin(t * 1.35) * 0.09) + upBlend * (Math.sin(t * 2.1) * 0.27);
      bodyPitch += 0.085 * downBlend;
      flX = 0.13 * downBlend;
      frX = -0.07 * downBlend;

      // Asymmetric ear-flick during grazing vs crisp upright ear-perk on head-raise
      const flickL = Math.pow(Math.max(0, Math.sin(t * 3.7)), 6) * 0.26;
      const flickR = Math.pow(Math.max(0, Math.sin(t * 2.9 + 1.7)), 6) * 0.26;
      earLPitch = downBlend * (0.08 - flickL) + upBlend * (-0.27 + Math.sin(t * 4.8) * 0.04);
      earRPitch = downBlend * (0.08 - flickR) + upBlend * (-0.27 - Math.sin(t * 4.3) * 0.04);
      earFlare = downBlend * (0.24 + flickL * 0.2) + upBlend * 0.055;
      tailYaw = Math.sin(t * 3.8) * (0.22 + upBlend * 0.08);
      tailPitch = (rig.restTailPitch || -0.12) + upBlend * 0.14;
    } else {
      const nibble = Math.sin(t * (raw === 'forage' ? 9.5 : 5.2));
      const headDrop = rig.grazeHeadDrop ?? (rig.baseHeadY * 0.48);
      headY -= headDrop;
      headZ += rig.grazeHeadForward ?? 0.09;
      headPitch = (rig.grazePitch ?? 0.72) + nibble * 0.07;
      headYaw = raw === 'forage' ? Math.sin(t * 6.8) * 0.18 : Math.sin(t * 1.4) * 0.08;
      bodyPitch += 0.08;
      flX = 0.12;
      frX = -0.06;
      earLPitch = Math.sin(t * 3.1) * 0.12;
      earRPitch = Math.sin(t * 3.1 + 0.9) * 0.12;
      earFlare = 0.22 + Math.sin(t * 2.3) * 0.06;
      tailYaw = Math.sin(t * 3.6) * 0.24;
    }
  } else if (raw === 'pacified') {
    const happy = Math.sin(t * 5.8);
    bodyY += Math.abs(happy) * 0.025;
    headPitch = 0.16 + happy * 0.14;
    headRoll = Math.sin(t * 2.9) * 0.12;
    tailYaw = Math.sin(t * 9.5) * 0.42;
    tailPitch = 0.35;
    earFlare = 0.14;
  } else if (raw === 'soar' || raw === 'glide' || raw === 'circle_fly') {
    const glideWave = Math.sin(t * 2.1);
    const flapPulse = ((t * 0.32) % 1.0) > 0.72 ? Math.sin(t * 9.5) * 0.42 : glideWave * 0.08;
    bodyY += 0.08 + glideWave * 0.04;
    bodyPitch = -0.05 + Math.cos(t * 1.6) * 0.04;
    bodyRoll = Math.sin(t * 1.1) * 0.18;
    headPitch = -0.08;
    headYaw = Math.sin(t * 0.85) * 0.14;
    flX = 0.68;
    frX = 0.68;
    blX = 0.74;
    brX = 0.74;
    tailPitch = 0.08;
    wingFlap = 0.06 + flapPulse;
    wingPitch = 0.08;
  } else if (raw === 'overlook') {
    const wind = Math.sin(t * 1.8);
    bodyPitch = -0.06;
    headY += 0.035;
    headPitch = -0.14 + wind * 0.03;
    headYaw = Math.sin(t * 0.7) * 0.22;
    tailYaw = wind * 0.15;
    if (rig.hasWings) {
      wingFlap = 0.28 + wind * 0.08;
    }
  } else if (norm === 'walk' || raw === 'hop') {
    const freq = rig.walkFreq || 8.6;
    const amp = rig.walkAmp || 0.56;
    const s = Math.sin(t * freq);
    const c = Math.cos(t * freq);
    if (rig.gait === 'hop' || raw === 'hop') {
      const arc = Math.max(0, s);
      bodyY += arc * 0.095;
      bodyPitch = -c * 0.2;
      flX = -s * amp;
      frX = -s * amp;
      blX = s * amp * 1.15;
      brX = s * amp * 1.15;
    } else if (rig.gait === 'gallop') {
      flX = s * amp;
      frX = Math.sin(t * freq + 0.5) * amp;
      blX = -s * amp * 0.95;
      brX = -Math.sin(t * freq + 0.5) * amp * 0.95;
      bodyY += Math.abs(c) * 0.05;
      bodyPitch = c * 0.07;
    } else {
      flX = s * amp;
      brX = s * amp;
      frX = -s * amp;
      blX = -s * amp;
      bodyRoll = s * (rig.isHeavyTortoise ? 0.03 : 0.045);
      bodyY += Math.abs(c) * (rig.isHeavyTortoise ? 0.018 : 0.038);
    }
    headY += Math.abs(c) * 0.028;
    headPitch = 0.05;
    tailYaw = s * 0.26;
    earLPitch = Math.sin(t * freq * 0.5) * 0.08;
    earRPitch = -Math.sin(t * freq * 0.5) * 0.08;
    if (rig.hasWings) {
      wingFlap = 0.34 + Math.sin(t * freq) * 0.44;
    }
  } else if (norm === 'attack') {
    const phase = ((elapsed * 4.4) % 1.0 + 1.0) % 1.0;
    const lunge = phase < 0.42 ? phase / 0.42 : Math.max(0, (1 - phase) / 0.58);
    if (rig.hasWings) {
      bodyY += lunge * 0.28;
      bodyZ = lunge * 0.2;
      bodyPitch = -0.24 * lunge;
      wingFlap = 0.72 + Math.sin(phase * Math.PI * 2) * 0.58;
      flX = -1.15 * lunge;
      frX = -1.15 * lunge;
      jawOpen = phase < 0.55 ? 0.56 : 0.1;
    } else {
      bodyZ = lunge * 0.22;
      headZ += lunge * 0.22;
      headPitch = rig.goreAttack ? 0.52 * (1 - lunge) - 0.38 * lunge : -0.18 * lunge;
      jawOpen = phase < 0.45 ? 0.58 : 0.06;
      flX = -0.52 * lunge;
      frX = -0.38 * lunge;
      blX = 0.38 * lunge;
      brX = 0.38 * lunge;
    }
    tailPitch += 0.24 * lunge;
  } else if (norm === 'cast') {
    const pulse = Math.sin(t * 6.5);
    headPitch = -0.58;
    headY += 0.09;
    jawOpen = 0.54 + pulse * 0.09;
    if (rig.hasWings) {
      bodyY += 0.24 + Math.sin(t * 9.0) * 0.05;
      wingFlap = 0.52 + Math.sin(t * 11.5) * 0.56;
    }
  } else {
    const breath = Math.sin(t * (rig.idleFreq || 2.2));
    bodyY += breath * (rig.isHeavyTortoise ? 0.008 : 0.014);
    headY += breath * 0.012;
    headYaw = Math.sin(t * 0.95) * 0.14;
    earLPitch = Math.sin(t * 2.7) * 0.07;
    earRPitch = Math.sin(t * 2.3 + 1.1) * 0.07;
    earFlare = (rig.restEarFlare || 0.16) + Math.sin(t * 1.9) * 0.04;
    tailYaw = Math.sin(t * 1.8) * 0.16;
    jawOpen = rig.pantInIdle ? Math.max(0, breath) * 0.1 : 0;
    if (rig.hasWings) {
      wingFlap = (rig.restWingAngle || 0.18) + breath * 0.08;
    }
  }

  group.rotation.z = dampValue(group.rotation.z, rootRoll, rate, dt);

  rig.bodyGroup.position.y = dampValue(rig.bodyGroup.position.y, bodyY + rootDropY, rate, dt);
  rig.bodyGroup.position.z = dampValue(rig.bodyGroup.position.z, bodyZ, rate, dt);
  rig.bodyGroup.rotation.x = dampValue(rig.bodyGroup.rotation.x, bodyPitch, rate, dt);
  rig.bodyGroup.rotation.z = dampValue(rig.bodyGroup.rotation.z, bodyRoll, rate, dt);

  rig.headPivot.position.y = dampValue(rig.headPivot.position.y, headY, rate, dt);
  rig.headPivot.position.z = dampValue(rig.headPivot.position.z, headZ, rate, dt);
  rig.headPivot.rotation.x = dampValue(rig.headPivot.rotation.x, headPitch, rate, dt);
  rig.headPivot.rotation.y = dampValue(rig.headPivot.rotation.y, headYaw, rate, dt);
  rig.headPivot.rotation.z = dampValue(rig.headPivot.rotation.z, headRoll, rate, dt);

  if (rig.jawPivot) {
    rig.jawPivot.rotation.x = dampValue(rig.jawPivot.rotation.x, jawOpen, rate, dt);
  }
  if (rig.earLPivot && rig.earRPivot) {
    rig.earLPivot.rotation.x = dampValue(rig.earLPivot.rotation.x, earLPitch, rate, dt);
    rig.earRPivot.rotation.x = dampValue(rig.earRPivot.rotation.x, earRPitch, rate, dt);
    rig.earLPivot.rotation.z = dampValue(rig.earLPivot.rotation.z, earFlare, rate, dt);
    rig.earRPivot.rotation.z = dampValue(rig.earRPivot.rotation.z, -earFlare, rate, dt);
  }

  rig.limbFL.position.y = dampValue(rig.limbFL.position.y, flY, rate, dt);
  rig.limbFR.position.y = dampValue(rig.limbFR.position.y, frY, rate, dt);
  rig.limbFL.rotation.x = dampValue(rig.limbFL.rotation.x, flX, rate, dt);
  rig.limbFR.rotation.x = dampValue(rig.limbFR.rotation.x, frX, rate, dt);
  rig.limbBL.rotation.x = dampValue(rig.limbBL.rotation.x, blX, rate, dt);
  rig.limbBR.rotation.x = dampValue(rig.limbBR.rotation.x, brX, rate, dt);

  if (rig.tailPivot) {
    rig.tailPivot.rotation.y = dampValue(rig.tailPivot.rotation.y, tailYaw, rate, dt);
    rig.tailPivot.rotation.x = dampValue(rig.tailPivot.rotation.x, tailPitch, rate, dt);
  }
  if (rig.wingL && rig.wingR) {
    rig.wingL.rotation.z = dampValue(rig.wingL.rotation.z, -wingFlap, rate, dt);
    rig.wingR.rotation.z = dampValue(rig.wingR.rotation.z, wingFlap, rate, dt);
    rig.wingL.rotation.x = dampValue(rig.wingL.rotation.x, wingPitch, rate, dt);
    rig.wingR.rotation.x = dampValue(rig.wingR.rotation.x, wingPitch, rate, dt);
  }
}

/**
 * Animator F: Waterfowl Buoyant Ripple Floating, Wading Single-Leg Heron & Woodland Pheasant Animator
 */
function animateWaterfowlWaderRig(group, rawState = 'idle', elapsed = 0, dt = 0.016) {
  const rig = group?.userData?.rig;
  if (!rig) return;
  const raw = String(rawState || 'idle').toLowerCase();
  const norm = normalizeAnimState(raw);
  const t = elapsed + rig.animPhase;
  const rate = 15.0;

  let bodyY = rig.baseBodyY;
  let bodyPitch = 0;
  let bodyRoll = 0;
  let headY = rig.baseHeadY;
  let headZ = rig.baseHeadZ;
  let headPitch = 0;
  let headYaw = 0;
  let legLX = 0;
  let legRX = 0;
  let legLY = rig.baseLegY;
  let legRY = rig.baseLegY;
  let wingFlap = 0.06;
  let tailPitch = rig.restTailPitch || 0.14;
  let tailYaw = 0;
  let rootRoll = 0;
  let showRipple = false;
  let rippleScale = 1.0;

  if (norm === 'dead') {
    rootRoll = Math.PI * 0.48;
    bodyY = rig.baseBodyY * 0.35;
    wingFlap = 0.42;
    headPitch = 0.45;
  } else if (raw === 'soar' || raw === 'glide' || raw === 'circle_fly') {
    const thermal = Math.sin(t * 2.0);
    const occasionalBeat = ((t * 0.35) % 1.0) > 0.74 ? Math.sin(t * 11.0) * 0.44 : thermal * 0.07;
    bodyY += 0.12 + thermal * 0.045;
    bodyPitch = -0.04 + Math.cos(t * 1.5) * 0.04;
    bodyRoll = Math.sin(t * 1.05) * 0.22;
    wingFlap = 0.05 + occasionalBeat;
    legLX = 0.75;
    legRX = 0.75;
    headPitch = -0.06;
    tailPitch = 0.08;
  } else if (raw === 'startled_flee' || raw === 'flee' || raw === 'fly') {
    const flap = Math.sin(t * 19.0);
    bodyY += 0.22 + Math.abs(flap) * 0.09;
    bodyPitch = -0.18;
    wingFlap = 0.58 + flap * 0.65;
    legLX = 0.58;
    legRX = 0.58;
    headPitch = -0.15;
    tailPitch = 0.26;
  } else if (raw === 'swim' || raw === 'swim_dabble') {
    // Multi-harmonic water surface buoyancy, alternating paddle strokes & periodic surface beak-dip
    const rippleA = Math.sin(t * 2.75);
    const rippleB = Math.cos(t * 4.3 + 0.6);
    const dabbleCycle = ((t * 0.24) % 1.0 + 1.0) % 1.0;
    const dabbleAmt =
      raw === 'swim_dabble'
        ? Math.sin(((t * 1.8) % 1.0) * Math.PI)
        : dabbleCycle > 0.78
          ? Math.sin(((dabbleCycle - 0.78) / 0.22) * Math.PI)
          : 0;

    bodyY = rig.swimBodyY + rippleA * 0.016 + rippleB * 0.006;
    bodyPitch = Math.cos(t * 2.4) * 0.038 + dabbleAmt * 0.28;
    bodyRoll = Math.sin(t * 1.95) * 0.044;
    headY = rig.swimHeadY + rippleA * 0.015 - dabbleAmt * 0.095;
    headZ = rig.baseHeadZ + dabbleAmt * 0.065;
    headPitch = dabbleAmt * 0.58;
    headYaw = (1.0 - dabbleAmt) * Math.sin(t * 1.15) * 0.2;

    // Webbed orange paddles kicking smoothly in anti-phase below waterline
    legLY = rig.swimLegY;
    legRY = rig.swimLegY;
    legLX = 0.48 + Math.sin(t * 7.8) * 0.44;
    legRX = 0.48 - Math.sin(t * 7.8) * 0.44;
    tailPitch = 0.24 + rippleA * 0.05 + dabbleAmt * 0.22;
    tailYaw = Math.sin(t * 8.5) * (0.08 + dabbleAmt * 0.18);
    showRipple = true;
    rippleScale = 0.94 + Math.sin(t * 2.75) * 0.14 + dabbleAmt * 0.12;
  } else if (raw === 'graze' || raw === 'drink' || raw === 'dabble' || raw === 'wade_strike') {
    if (rig.isWadingHeron) {
      // Single-leg wading poise with periodic lightning-fast fish-spearing strike
      const cycle = ((t * 0.42) % 1.0 + 1.0) % 1.0;
      const strike =
        raw === 'wade_strike'
          ? Math.pow(Math.max(0, Math.sin(t * 3.4)), 2)
          : cycle > 0.76
            ? Math.sin(((cycle - 0.76) / 0.24) * Math.PI)
            : 0;
      legLX = -0.92;
      legLY = rig.baseLegY + 0.11;
      bodyPitch = strike * 0.46;
      headPitch = strike * 0.86;
      headY -= strike * 0.165;
      headZ += strike * 0.145;
      headYaw = (1.0 - strike) * Math.sin(t * 0.9) * 0.15;
    } else {
      const peck = Math.abs(Math.sin(t * 6.4));
      bodyPitch = 0.36 * peck;
      headPitch = 0.62 * peck;
      headY -= 0.08 * peck;
      tailPitch = 0.34 * peck;
    }
  } else if (norm === 'walk') {
    const freq = rig.isWadingHeron ? 6.2 : 10.4;
    const s = Math.sin(t * freq);
    legLX = s * 0.56;
    legRX = -s * 0.56;
    bodyY += Math.abs(Math.cos(t * freq)) * 0.032;
    bodyRoll = s * 0.055;
    headZ += Math.sin(t * freq * 2) * 0.025;
    tailPitch = 0.18 + Math.sin(t * freq * 2) * 0.08;
  } else if (norm === 'attack') {
    const phase = ((elapsed * 5.0) % 1.0 + 1.0) % 1.0;
    const strike = Math.sin(phase * Math.PI);
    bodyPitch = 0.25 * strike;
    headZ += 0.16 * strike;
    headPitch = 0.48 * strike;
    wingFlap = 0.55 * strike;
  } else {
    const breath = Math.sin(t * 2.2);
    bodyY += breath * 0.01;
    headY += breath * 0.01;
    headYaw = Math.sin(t * 0.95) * 0.22;
    if (rig.isWadingHeron) {
      legLX = -0.92;
      legLY = rig.baseLegY + 0.11;
    }
  }

  group.rotation.z = dampValue(group.rotation.z, rootRoll, rate, dt);
  rig.bodyGroup.position.y = dampValue(rig.bodyGroup.position.y, bodyY, rate, dt);
  rig.bodyGroup.rotation.x = dampValue(rig.bodyGroup.rotation.x, bodyPitch, rate, dt);
  rig.bodyGroup.rotation.z = dampValue(rig.bodyGroup.rotation.z, bodyRoll, rate, dt);

  rig.headPivot.position.y = dampValue(rig.headPivot.position.y, headY, rate, dt);
  rig.headPivot.position.z = dampValue(rig.headPivot.position.z, headZ, rate, dt);
  rig.headPivot.rotation.x = dampValue(rig.headPivot.rotation.x, headPitch, rate, dt);
  rig.headPivot.rotation.y = dampValue(rig.headPivot.rotation.y, headYaw, rate, dt);

  rig.limbBL.position.y = dampValue(rig.limbBL.position.y, legLY, rate, dt);
  rig.limbBR.position.y = dampValue(rig.limbBR.position.y, legRY, rate, dt);
  rig.limbBL.rotation.x = dampValue(rig.limbBL.rotation.x, legLX, rate, dt);
  rig.limbBR.rotation.x = dampValue(rig.limbBR.rotation.x, legRX, rate, dt);

  if (raw === 'wing_spread' || (rig.isGracefulCrane && raw === 'pacified')) {
    wingFlap = 0.66 + Math.sin(t * 2.6) * 0.16;
  }
  if (rig.wingL && rig.wingR) {
    rig.wingL.rotation.z = dampValue(rig.wingL.rotation.z, -wingFlap, rate, dt);
    rig.wingR.rotation.z = dampValue(rig.wingR.rotation.z, wingFlap, rate, dt);
  }
  if (rig.gularPouchPivot) {
    const pouchScale = 1.0 + Math.max(0, Math.sin(t * 2.8)) * 0.14;
    rig.gularPouchPivot.scale.y = dampValue(rig.gularPouchPivot.scale.y, pouchScale, rate, dt);
  }
  if (rig.tailPivot) {
    rig.tailPivot.rotation.x = dampValue(rig.tailPivot.rotation.x, tailPitch, rate, dt);
    rig.tailPivot.rotation.y = dampValue(rig.tailPivot.rotation.y, tailYaw, rate, dt);
  }
  if (rig.ripplePivot) {
    rig.ripplePivot.visible = showRipple;
    if (showRipple) {
      const rs = dampValue(rig.ripplePivot.scale.x, rippleScale, 8.0, dt);
      rig.ripplePivot.scale.set(rs, 1.0, rs);
      rig.ripplePivot.rotation.y += dt * 0.45;
    }
  }
}

/**
 * Animator G: Underwater 3D Micro-Voxel Swimming Fish School & Monarch Koi Animator
 */
function animateUnderwaterFishSchoolRig(group, rawState = 'swim', elapsed = 0, dt = 0.016) {
  const rig = group?.userData?.rig;
  if (!rig || !rig.fishEntries) return;
  const raw = String(rawState || 'swim').toLowerCase();
  const fastMult = raw === 'startled_flee' || raw === 'flee' || raw === 'bite_bait' ? 1.95 : 1.0;
  const t = elapsed + rig.animPhase;

  for (let i = 0; i < rig.fishEntries.length; i++) {
    const f = rig.fishEntries[i];
    const phase = t * (f.swimFreq * fastMult) + f.phaseOffset;
    const s = Math.sin(phase);
    const c = Math.cos(phase * 0.5);
    f.fishPivot.position.x = f.baseX + Math.sin(t * 1.7 + f.phaseOffset) * 0.045;
    f.fishPivot.position.y = f.baseY + c * 0.022;
    f.fishPivot.position.z = f.baseZ + Math.cos(t * 1.3 + f.phaseOffset) * 0.04;
    f.fishPivot.rotation.y = s * (0.16 * fastMult);
    f.fishPivot.rotation.z = c * 0.06;
    if (f.tailFin) {
      f.tailFin.rotation.y = -Math.sin(phase - 0.85) * (0.48 * Math.min(1.4, fastMult));
    }
    if (f.finL && f.finR) {
      const finSweep = 0.25 + Math.sin(phase * 0.5) * 0.18;
      f.finL.rotation.z = -finSweep;
      f.finR.rotation.z = finSweep;
    }
  }
}

/**
 * Animator H: JRPG Elemental & Metal King Slime Visco-Elastic Squash-and-Stretch Animator
 */
function animateJrpgSlimeRig(group, rawState = 'idle', elapsed = 0, dt = 0.016) {
  const rig = group?.userData?.rig;
  if (!rig) return;
  const raw = String(rawState || 'idle').toLowerCase();
  const norm = normalizeAnimState(raw);
  const t = elapsed + rig.animPhase;
  const rate = 18.0;

  let jumpY = 0;
  let scaleY = 1.0;
  let scaleXZ = 1.0;
  let pitch = 0;
  let rollZ = 0;
  let coreSpin = dt * 1.85;
  let crownTilt = 0;
  let crownLift = 0;
  let innerGelPulse = 1.0;

  if (norm === 'dead') {
    scaleY = 0.28;
    scaleXZ = 1.48;
    jumpY = 0;
    coreSpin = 0;
    crownTilt = 0.62;
  } else if (norm === 'walk' || raw === 'slime_hop' || raw === 'hop' || raw === 'startled_flee' || raw === 'flee') {
    const isFlee = raw === 'startled_flee' || raw === 'flee';
    const hopFreq = (rig.hopFreq || 2.35) * (isFlee ? 1.65 : 1.0);
    const cycle = ((t * hopFreq) % 1.0 + 1.0) % 1.0;

    if (cycle < 0.22) {
      // Pre-jump anticipation squash anchored cleanly on turf (y = 0)
      const u = Math.sin((cycle / 0.22) * Math.PI);
      scaleY = 1.0 - 0.29 * u;
      scaleXZ = 1.0 / Math.sqrt(scaleY);
      pitch = 0.09 * u;
      innerGelPulse = 1.0 + 0.08 * u;
    } else if (cycle < 0.76) {
      // Airborne parabolic jump with vertical elastic stretch at launch/descent
      const airU = (cycle - 0.22) / 0.54;
      const parabola = 4.0 * airU * (1.0 - airU);
      const velStretch = Math.abs(1.0 - 2.0 * airU);
      jumpY = parabola * (isFlee ? 0.36 : rig.hopHeight || 0.24);
      scaleY = 1.05 + 0.24 * velStretch;
      scaleXZ = 1.0 / Math.sqrt(scaleY);
      pitch = (0.5 - airU) * 0.26;
      crownTilt = -parabola * 0.18;
      crownLift = parabola * 0.024;
      innerGelPulse = 0.96 + parabola * 0.08;
    } else {
      // Cushioned landing squash & damped harmonic jelly wobble
      const landU = (cycle - 0.76) / 0.24;
      const wobble = Math.sin(landU * Math.PI * 2.5) * (1.0 - landU);
      scaleY = 1.0 - 0.25 * wobble;
      scaleXZ = 1.0 / Math.sqrt(Math.max(0.55, scaleY));
      rollZ = wobble * 0.05;
      crownTilt = wobble * 0.24;
      crownLift = Math.max(0, -wobble * 0.018);
      innerGelPulse = 1.0 + wobble * 0.07;
    }
    coreSpin = dt * (isFlee ? 5.4 : 3.1);
  } else if (norm === 'attack' || norm === 'cast') {
    const phase = ((elapsed * 3.8) % 1.0 + 1.0) % 1.0;
    const slam = Math.sin(phase * Math.PI);
    jumpY = slam * 0.32;
    scaleY = phase < 0.5 ? 1.28 : 0.74;
    scaleXZ = 1.0 / Math.sqrt(scaleY);
    pitch = phase > 0.35 && phase < 0.75 ? 0.32 : -0.1;
    coreSpin = dt * 6.4;
    crownTilt = slam * 0.28;
    crownLift = slam * 0.03;
  } else {
    // Multi-harmonic visco-elastic gelatinous breathing deformation (slime_breathe / idle)
    const primaryBreath = Math.sin(t * 3.35) * 0.092;
    const harmonicRipple = Math.sin(t * 6.7 + 0.65) * 0.028;
    const jellyBreath = primaryBreath + harmonicRipple;
    scaleY = 1.0 + jellyBreath;
    scaleXZ = 1.0 / Math.sqrt(scaleY);
    rollZ = Math.sin(t * 2.15) * 0.028;
    pitch = Math.cos(t * 1.85) * 0.022;
    crownTilt = Math.sin(t * 2.15) * 0.068;
    crownLift = Math.max(0, -primaryBreath * 0.12);
    innerGelPulse = 1.0 - primaryBreath * 0.36;
  }

  rig.bodyGroup.position.y = dampValue(rig.bodyGroup.position.y, jumpY, rate, dt);
  rig.bodyGroup.rotation.x = dampValue(rig.bodyGroup.rotation.x, pitch, rate, dt);
  rig.bodyGroup.rotation.z = dampValue(rig.bodyGroup.rotation.z, rollZ, rate, dt);
  rig.bodyGroup.scale.x = dampValue(rig.bodyGroup.scale.x, scaleXZ, rate, dt);
  rig.bodyGroup.scale.y = dampValue(rig.bodyGroup.scale.y, scaleY, rate, dt);
  rig.bodyGroup.scale.z = dampValue(rig.bodyGroup.scale.z, scaleXZ, rate, dt);

  if (rig.innerGelPivot) {
    const gs = dampValue(rig.innerGelPivot.scale.y, innerGelPulse, rate, dt);
    const gxz = 1.0 / Math.sqrt(Math.max(0.6, gs));
    rig.innerGelPivot.scale.set(gxz, gs, gxz);
    rig.innerGelPivot.rotation.y -= dt * 0.55;
  }

  if (rig.corePivot) {
    rig.corePivot.rotation.y += coreSpin;
    rig.corePivot.rotation.x = Math.sin(t * 2.7) * 0.28;
    rig.corePivot.rotation.z = Math.cos(t * 2.1) * 0.22;
    rig.corePivot.position.y = dampValue(
      rig.corePivot.position.y,
      rig.baseCoreY + Math.sin(t * 4.2) * 0.028,
      rate,
      dt
    );
  }
  if (rig.crownPivot) {
    const crownTargetY = rig.baseCrownY * scaleY + jumpY + crownLift;
    rig.crownPivot.position.y = dampValue(rig.crownPivot.position.y, crownTargetY, rate, dt);
    rig.crownPivot.rotation.z = dampValue(rig.crownPivot.rotation.z, crownTilt, rate, dt);
    rig.crownPivot.rotation.x = dampValue(rig.crownPivot.rotation.x, pitch * 0.85, rate, dt);
  }
}

/**
 * Animator I: Disguised Greedy Treasure Mimic Animator
 */
function animateTreasureMimicRig(group, rawState = 'idle', elapsed = 0, dt = 0.016) {
  const rig = group?.userData?.rig;
  if (!rig) return;
  const raw = String(rawState || 'idle').toLowerCase();
  const norm = normalizeAnimState(raw);
  const t = elapsed + rig.animPhase;
  const rate = 16.0;

  let lidOpen = -0.62;
  let tongueScale = 1.0;
  let tonguePitch = 0.18;
  let tongueYaw = 0;
  let hopY = 0;
  let bodyPitch = 0;
  let bodyRoll = 0;

  if (raw === 'disguise' || raw === 'dormant' || raw === 'hidden') {
    const peekCycle = (t * 0.2) % 1.0;
    const sneakPeek = peekCycle > 0.92 ? Math.sin(((peekCycle - 0.92) / 0.08) * Math.PI) : 0;
    lidOpen = -0.09 * sneakPeek;
    tongueScale = 0.02;
    tonguePitch = -0.35;
  } else if (norm === 'dead') {
    lidOpen = -1.28;
    tongueScale = 1.0;
    tonguePitch = 0.55;
    tongueYaw = 0.35;
    bodyRoll = 0.18;
  } else if (norm === 'walk') {
    const hop = Math.abs(Math.sin(t * 7.2));
    hopY = hop * 0.18;
    bodyPitch = Math.cos(t * 7.2) * 0.16;
    lidOpen = -0.45 - hop * 0.52;
    tongueYaw = Math.sin(t * 9.0) * 0.36;
    tonguePitch = 0.12 + hop * 0.25;
  } else if (norm === 'attack' || raw === 'ambush_chomp') {
    const phase = ((elapsed * 4.8) % 1.0 + 1.0) % 1.0;
    const chomp = phase < 0.45 ? phase / 0.45 : Math.max(0, (1.0 - phase) / 0.35);
    lidOpen = phase < 0.45 ? -1.24 * chomp : -0.08;
    hopY = Math.sin(phase * Math.PI) * 0.16;
    tongueYaw = Math.sin(t * 16.0) * 0.52;
    tonguePitch = -0.15 + chomp * 0.48;
  } else {
    const pant = Math.sin(t * 3.4);
    lidOpen = -0.58 + pant * 0.14;
    tongueYaw = Math.sin(t * 2.8) * 0.28;
    tonguePitch = 0.18 + pant * 0.1;
  }

  rig.bodyGroup.position.y = dampValue(rig.bodyGroup.position.y, rig.baseBodyY + hopY, rate, dt);
  rig.bodyGroup.rotation.x = dampValue(rig.bodyGroup.rotation.x, bodyPitch, rate, dt);
  rig.bodyGroup.rotation.z = dampValue(rig.bodyGroup.rotation.z, bodyRoll, rate, dt);
  rig.upperLidPivot.rotation.x = dampValue(rig.upperLidPivot.rotation.x, lidOpen, rate, dt);

  if (rig.tonguePivot) {
    const s = dampValue(rig.tonguePivot.scale.z, tongueScale, rate, dt);
    rig.tonguePivot.scale.set(Math.max(0.02, s), Math.max(0.02, s), Math.max(0.02, s));
    rig.tonguePivot.rotation.x = dampValue(rig.tonguePivot.rotation.x, tonguePitch, rate, dt);
    rig.tonguePivot.rotation.y = dampValue(rig.tonguePivot.rotation.y, tongueYaw, rate, dt);
  }
}

/**
 * Animator J: 8-Legged Asymmetric Giant River Crab Animator
 */
function animateGiantCrabRig(group, rawState = 'idle', elapsed = 0, dt = 0.016) {
  const rig = group?.userData?.rig;
  if (!rig) return;
  const raw = String(rawState || 'idle').toLowerCase();
  const norm = normalizeAnimState(raw);
  const t = elapsed + rig.animPhase;
  const rate = 16.0;

  let bodyY = rig.baseBodyY;
  let bodyRoll = 0;
  let bodyPitch = 0;
  let clawRPitch = -0.22;
  let clawRYaw = -0.24;
  let clawLPitch = -0.12;
  let clawLYaw = 0.22;
  let pincerOpen = 0.16;

  if (norm === 'dead') {
    bodyY = rig.baseBodyY * 0.36;
    bodyRoll = Math.PI * 0.92;
    clawRPitch = 0.35;
    clawLPitch = 0.35;
    const deadLegCount = Math.min(rig.leftLegs ? rig.leftLegs.length : 0, rig.rightLegs ? rig.rightLegs.length : 0);
    for (let i = 0; i < deadLegCount; i++) {
      rig.leftLegs[i].rotation.z = dampValue(rig.leftLegs[i].rotation.z, 0.72, rate, dt);
      rig.rightLegs[i].rotation.z = dampValue(rig.rightLegs[i].rotation.z, -0.72, rate, dt);
    }
  } else if (norm === 'walk' || raw === 'crab_walk' || raw === 'crab_patrol') {
    const freq = 13.0;
    const s = Math.sin(t * freq);
    bodyY += Math.abs(s) * 0.022;
    bodyRoll = s * 0.055;
    clawRPitch = -0.34 + Math.sin(t * 5.2) * 0.08;
    clawLPitch = -0.22 - Math.sin(t * 5.2) * 0.08;
    pincerOpen = 0.18 + Math.abs(Math.sin(t * 6.5)) * 0.2;

    const walkLegCount = Math.min(rig.leftLegs ? rig.leftLegs.length : 0, rig.rightLegs ? rig.rightLegs.length : 0);
    for (let i = 0; i < walkLegCount; i++) {
      const even = i % 2 === 0;
      const liftL = Math.max(0, even ? s : -s) * 0.32;
      const liftR = Math.max(0, even ? -s : s) * 0.32;
      const sweep = (even ? s : -s) * 0.22;
      const restYaw = (rig.restLegYaws && rig.restLegYaws[i]) || 0;
      rig.leftLegs[i].rotation.z = dampValue(rig.leftLegs[i].rotation.z, -liftL, rate, dt);
      rig.rightLegs[i].rotation.z = dampValue(rig.rightLegs[i].rotation.z, liftR, rate, dt);
      rig.leftLegs[i].rotation.y = dampValue(rig.leftLegs[i].rotation.y, restYaw + sweep, rate, dt);
      rig.rightLegs[i].rotation.y = dampValue(rig.rightLegs[i].rotation.y, -restYaw - sweep, rate, dt);
    }
  } else if (norm === 'attack') {
    const phase = ((elapsed * 4.2) % 1.0 + 1.0) % 1.0;
    const windup = phase < 0.42 ? phase / 0.42 : 0;
    const slam = phase >= 0.42 ? Math.max(0, 1.0 - (phase - 0.42) / 0.38) : 0;
    bodyPitch = -0.18 * windup + 0.16 * slam;
    clawRPitch = -0.95 * windup + 0.42 * slam;
    clawRYaw = -0.05 * slam;
    clawLPitch = -0.45 * slam;
    pincerOpen = phase < 0.46 ? 0.58 : 0.02;
  } else {
    const breath = Math.sin(t * 2.5);
    bodyY += breath * 0.014;
    clawRPitch = -0.24 + breath * 0.06;
    clawLPitch = -0.14 - breath * 0.05;
    pincerOpen = 0.14 + Math.max(0, Math.sin(t * 3.8)) * 0.16;
    const idleLegCount = Math.min(rig.leftLegs ? rig.leftLegs.length : 0, rig.rightLegs ? rig.rightLegs.length : 0);
    for (let i = 0; i < idleLegCount; i++) {
      rig.leftLegs[i].rotation.z = dampValue(rig.leftLegs[i].rotation.z, breath * 0.03, rate, dt);
      rig.rightLegs[i].rotation.z = dampValue(rig.rightLegs[i].rotation.z, -breath * 0.03, rate, dt);
    }
  }

  rig.bodyGroup.position.y = dampValue(rig.bodyGroup.position.y, bodyY, rate, dt);
  rig.bodyGroup.rotation.x = dampValue(rig.bodyGroup.rotation.x, bodyPitch, rate, dt);
  rig.bodyGroup.rotation.z = dampValue(rig.bodyGroup.rotation.z, bodyRoll, rate, dt);

  rig.clawRPivot.rotation.x = dampValue(rig.clawRPivot.rotation.x, clawRPitch, rate, dt);
  rig.clawRPivot.rotation.y = dampValue(rig.clawRPivot.rotation.y, clawRYaw, rate, dt);
  rig.clawLPivot.rotation.x = dampValue(rig.clawLPivot.rotation.x, clawLPitch, rate, dt);
  rig.clawLPivot.rotation.y = dampValue(rig.clawLPivot.rotation.y, clawLYaw, rate, dt);
  if (rig.jawPivot) {
    rig.jawPivot.rotation.x = dampValue(rig.jawPivot.rotation.x, -pincerOpen, rate, dt);
  }
}

/* ----------------------------------------------------------------------------
 * 21. red_stag & 22. forest_doe (金秋叉角赤鹿与梅花牝鹿 — 0.052m / 0.048m)
 *     Slender jointed cervine limbs, multi-tined crown antlers, snowy sika spots & glossy wet muzzle
 * -------------------------------------------------------------------------- */
function buildCervidDeerRig(id, hasAntlers, materials, vs, variantSeed = 0) {
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const asymBucket = hasAntlers ? (Math.abs(Math.trunc(Number(variantSeed) || 0)) % 3) : 0;
  const cacheId = pheno.coatMorphIndex === 0 && asymBucket === 0
    ? id
    : `${id}__m${pheno.coatMorphIndex}a${asymBucket}`;
  const ms = pheno.morphSpec;

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatUpper = ms
      ? dither3(ms.upperA, ms.upperB, ms.upperA)
      : hasAntlers
        ? dither3(0x923c16, 0xac4a1c, 0x7c2d12)
        : dither3(0xc26a28, 0xda7d32, 0xa8551e);
    const coatLower = ms
      ? dither2(ms.upperB, ms.lower, 140)
      : hasAntlers
        ? dither2(0xb45b28, 0xc9723b, 140)
        : dither2(0xd98a43, 0xe8a35c, 140);
    const spineHex = hasAntlers ? 0x5c200c : 0x7c3715;
    const maneRuffFn = dither2(0x5c240f, 0x783217, 138);

    // Longitudinal rows of snow-white sika plum-blossom spots along dorsal/upper flanks
    const isPlumSpot = (x, y, z) => {
      if (z < 4 || z > 15 || y < 5 || y > 9) return false;
      const rowA = y === 8 && (z === 5 || z === 8 || z === 11 || z === 14);
      const rowB = y === 7 && (z === 6 || z === 9 || z === 12 || z === 15);
      const rowC = !hasAntlers && y === 6 && (z === 5 || z === 8 || z === 11 || z === 13);
      return rowA || rowB || rowC;
    };

    const bodyVol = new MicroVoxelVolume(11, 11, 20);
    const coatFn = (x, y, z) => {
      if (y <= 3 && x >= 3 && x <= 7) return 0xffffff; // pure snow-white belly
      if (z <= 2 && y >= 4 && y <= 7 && x >= 3 && x <= 7) return 0xffffff; // white cervine rump shield
      if (y >= 8 && x === 5 && z >= 3 && z <= 16) return spineHex; // dark dorsal spine line
      if (hasAntlers && z >= 15 && y <= 6) return maneRuffFn(x, y, z); // stag autumn neck-chest mane
      if ((x <= 2 || x >= 8 || y >= 8) && isPlumSpot(x, y, z)) {
        return y === 8 ? 0xffffff : 0xfef9c3;
      }
      return y <= 5 ? coatLower(x, y, z) : coatUpper(x, y, z);
    };

    // Sleek tucked waist, deep brisket chest & muscular haunches
    bodyVol.ellipsoid(5.0, 5.6, 10.2, 3.9, 3.8, 7.8, coatFn);
    bodyVol.ellipsoid(5.0, 6.1, 14.4, 4.15, 4.1, 3.8, coatFn);
    bodyVol.ellipsoid(5.0, 6.0, 5.2, 4.0, 3.9, 3.6, coatFn);
    bodyVol.ellipsoid(5.0, 3.1, 10.2, 2.7, 1.4, 6.5, 0xf8fafc);

    // Re-stamp crisp snow-white plum-blossom spots on outer surface voxels so ellipsoid curvature never clips them
    for (let z = 4; z <= 15; z++) {
      for (let y = 6; y <= 9; y++) {
        if (!isPlumSpot(1, y, z)) continue;
        const spotHex = y >= 8 ? 0xffffff : 0xfef9c3;
        for (let x = 1; x <= 3; x++) {
          if (bodyVol.get(x, y, z) !== 0) {
            bodyVol.set(x, y, z, spotHex, MAT_MATTE);
            break;
          }
        }
        for (let x = 9; x >= 7; x--) {
          if (bodyVol.get(x, y, z) !== 0) {
            bodyVol.set(x, y, z, spotHex, MAT_MATTE);
            break;
          }
        }
      }
    }

    const headSX = hasAntlers ? 19 : 9;
    const headSY = hasAntlers ? 21 : 11;
    const headSZ = 14;
    const cx = Math.floor(headSX * 0.5);
    const headVol = new MicroVoxelVolume(headSX, headSY, headSZ);

    // Graceful upright cervine neck + stag mane or doe snow-white throat bib
    sculptTaperedSegment(headVol, cx, 0.5, 2.6, cx, 6.4, 5.2, 2.15, 1.62, hasAntlers ? maneRuffFn : coatUpper);
    headVol.box(cx - 1, 1, 5, cx + 1, 5, 6, hasAntlers ? 0xe7d5b8 : 0xffffff);
    // Sculpted cervine cranium, brow ridge & slender tapered muzzle
    headVol.ellipsoid(cx, 7.0, 6.2, 2.4, 2.15, 2.9, coatUpper);
    sculptTaperedSegment(headVol, cx, 6.6, 7.6, cx, 5.7, 11.6, 1.65, 1.02, coatLower);
    headVol.box(cx - 1, 5, 8, cx + 1, 5, 11, 0xf8fafc); // pale lower jaw & chin
    // Glossy wet black rhinarium nose pad + dark nostrils
    headVol.box(cx - 1, 5, 12, cx + 1, 6, 12, 0x0f172a, MAT_METAL);
    headVol.set(cx, 6, 13, 0x09090b, MAT_METAL);
    // Expressive dark cervine eyes with warm amber iris rim & bright white catchlight
    headVol.box(cx - 2, 7, 7, cx - 2, 8, 8, 0x18181b);
    headVol.box(cx + 2, 7, 7, cx + 2, 8, 8, 0x18181b);
    headVol.set(cx - 2, 8, 8, 0xffffff);
    headVol.set(cx + 2, 8, 8, 0xffffff);
    headVol.set(cx - 2, 7, 6, 0xfef3c7);
    headVol.set(cx + 2, 7, 6, 0xfef3c7);

    if (hasAntlers) {
      // Regal multi-tined crown antlers with natural genetic L/R branch & length asymmetry
      const beamCol = dither2(0xc9b393, ms?.antler || 0xe7d7be, 145);
      const tineTipHex = 0xffffff;
      for (const side of [-1, 1]) {
        const sideFactor = asymBucket === 1 && side === -1 ? 0.84 : asymBucket === 2 && side === 1 ? 0.82 : 1.0;
        const pedX = cx + side * 1.4;
        const m1x = cx + side * (4.4 * sideFactor);
        const m2x = cx + side * (6.8 * sideFactor);
        const m3x = cx + side * (7.4 * sideFactor);
        const topY = 8.8 + (18.0 - 8.8) * sideFactor;
        headVol.sphere(pedX, 8.6, 5.6, 1.05, 0x6b4c35, MAT_MATTE);
        sculptTaperedSegment(headVol, pedX, 8.8, 5.6, m1x, 12.2, 4.2, 0.92, 0.8, beamCol);
        sculptTaperedSegment(headVol, m1x, 12.2, 4.2, m2x, 8.8 + (15.6 - 8.8) * sideFactor, 4.6, 0.8, 0.72, beamCol);
        sculptTaperedSegment(headVol, m2x, 8.8 + (15.6 - 8.8) * sideFactor, 4.6, m3x, topY, 5.8, 0.72, 0.64, 0xfef3c7);
        sculptTaperedSegment(headVol, cx + side * 2.5, 10.1, 5.0, cx + side * 3.0, 11.8, 8.8, 0.7, 0.52, tineTipHex);
        sculptTaperedSegment(headVol, m1x, 12.5, 4.3, cx + side * (5.2 * sideFactor), 14.8 * sideFactor + 1.5, 7.8, 0.68, 0.52, tineTipHex);
        if (!(asymBucket === 1 && side === -1)) {
          sculptTaperedSegment(headVol, cx + side * (5.8 * sideFactor), 14.4, 4.4, cx + side * (6.5 * sideFactor), 16.8 * sideFactor + 1.2, 7.4, 0.66, 0.5, tineTipHex);
        }
        sculptTaperedSegment(headVol, m3x, topY, 5.8, cx + side * (5.8 * sideFactor), Math.min(20.0, topY + 2.0), 6.8, 0.62, 0.48, tineTipHex);
        if (!(asymBucket === 2 && side === 1)) {
          sculptTaperedSegment(headVol, m3x, topY, 5.8, cx + side * (8.4 * sideFactor), Math.min(19.8, topY + 1.8), 5.6, 0.62, 0.48, tineTipHex);
        }
        sculptTaperedSegment(headVol, m2x, topY - 1.4, 4.8, cx + side * (7.6 * sideFactor), Math.min(18.8, topY + 0.8), 2.6, 0.6, 0.48, tineTipHex);
      }
    }

    const earVol = new MicroVoxelVolume(3, 6, 3);
    sculptTaperedSegment(earVol, 1, 0, 1, 1, 5, 1, 1.08, 0.62, coatUpper);
    earVol.box(1, 1, 2, 1, 4, 2, 0xfef3c7);
    earVol.set(1, 5, 1, 0x291c14); // dark ear tip edge

    const tailVol = new MicroVoxelVolume(3, 5, 5);
    sculptTaperedSegment(tailVol, 1, 3, 4, 1, 1, 1, 1.2, 0.72, 0xffffff);
    tailVol.box(1, 3, 2, 1, 4, 4, coatUpper);

    // Slender articulated forelimb (defined carpal/knee joint at y=7, cannon bone, dewclaw & glossy cloven hoof)
    const legH = hasAntlers ? 15 : 14;
    const foreLegVol = new MicroVoxelVolume(4, legH, 5);
    sculptTaperedSegment(foreLegVol, 2, legH - 1, 2.2, 2, 7.2, 2.0, 1.38, 0.88, coatUpper);
    foreLegVol.sphere(2, 7.0, 2.4, 0.96, coatLower); // subtle knee/carpal joint articulation
    sculptTaperedSegment(foreLegVol, 2, 6.8, 2.3, 2, 1.5, 2.4, 0.82, 0.68, dither2(0xc98a55, 0xfef3c7, 145));
    foreLegVol.set(2, 2, 1, 0x27272a); // rear dewclaw
    foreLegVol.box(1, 0, 2, 2, 1, 3, 0x18181b, MAT_METAL); // glossy split cloven hoof

    // Slender articulated hindlimb (muscular thigh, rear-angled hock joint at y=7.5, cannon bone & cloven hoof)
    const hindLegVol = new MicroVoxelVolume(4, legH, 6);
    sculptTaperedSegment(hindLegVol, 2, legH - 1, 2.8, 2, 7.6, 1.3, 1.52, 0.92, coatUpper);
    hindLegVol.sphere(2, 7.6, 1.2, 1.02, coatLower); // distinct cervine calcaneus hock joint
    sculptTaperedSegment(hindLegVol, 2, 7.4, 1.3, 2, 1.5, 2.8, 0.84, 0.68, dither2(0xc98a55, 0xfef3c7, 145));
    hindLegVol.set(2, 2, 1, 0x27272a);
    hindLegVol.box(1, 0, 2, 2, 1, 4, 0x18181b, MAT_METAL);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -5.0 * vs, y: -4.8 * vs, z: -10.0 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -cx * vs, y: -1.0 * vs, z: -3.0 * vs }, headVol),
      ear: buildPartTemplate(id, 'ear', vs, { x: -1.0 * vs, y: 0, z: -1.0 * vs }, earVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -1.0 * vs, y: -2.5 * vs, z: -4.0 * vs }, tailVol),
      foreLeg: buildPartTemplate(id, 'foreLeg', vs, { x: -2.0 * vs, y: -(legH - 1) * vs, z: -2.2 * vs }, foreLegVol),
      hindLeg: buildPartTemplate(id, 'hindLeg', vs, { x: -2.0 * vs, y: -(legH - 1) * vs, z: -2.6 * vs }, hindLegVol),
    };
  });

  const root = new THREE.Group();
  const legUnits = hasAntlers ? 14.0 : 13.0;
  const legY = legUnits * vs;
  const bodyY = (legUnits + 1.1) * vs;
  const headY = (legUnits + 3.4) * vs;
  const headZ = 6.5 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -1.9 * vs, 7.2 * vs, 2.4 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 1.9 * vs, 7.2 * vs, 2.4 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);

  const tailPivot = makePartPivot('tailPivot', 0, 2.1 * vs, -7.6 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.6 * vs, legY, 5.3 * vs, parts.foreLeg, mats);
  const limbFR = makePartPivot('limbFR', 2.6 * vs, legY, 5.3 * vs, parts.foreLeg, mats);
  const limbBL = makePartPivot('limbBL', -2.5 * vs, legY, -5.5 * vs, parts.hindLeg, mats);
  const limbBR = makePartPivot('limbBR', 2.5 * vs, legY, -5.5 * vs, parts.hindLeg, mats);

  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'quadruped',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 9.2,
      walkAmp: 0.62,
      gait: 'gallop',
      fleeLeapHeight: 0.16,
      grazeHeadDrop: 7.8 * vs,
      grazeHeadForward: 2.4 * vs,
      grazePitch: 0.86,
      hasGrazingLookoutCycle: true,
      goreAttack: hasAntlers,
      restTailPitch: -0.15,
      restEarFlare: 0.22,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildRedStagRig(materials, vs, variantSeed = 0) {
  return buildCervidDeerRig('red_stag', true, materials, vs, variantSeed);
}

function buildForestDoeRig(materials, vs, variantSeed = 0) {
  return buildCervidDeerRig('forest_doe', false, materials, vs, variantSeed);
}

/* ----------------------------------------------------------------------------
 * 23. wild_boar (橡林獠牙野猪 — 0.050m)
 * -------------------------------------------------------------------------- */
function buildWildBoarRig(materials, vs, variantSeed = 0) {
  const id = 'wild_boar';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const bristleFn = dither3(0x3f2a1d, 0x543826, 0x291c14);
    const maneHex = 0x1c130d;

    const bodyVol = new MicroVoxelVolume(12, 11, 17);
    bodyVol.ellipsoid(6, 5, 9, 4.8, 4.2, 7.0, bristleFn);
    bodyVol.ellipsoid(6, 5.6, 11.8, 5.2, 4.6, 4.4, bristleFn);
    for (let z = 3; z <= 15; z += 2) {
      bodyVol.box(5, 9, z, 6, 10, z, maneHex);
    }

    const headVol = new MicroVoxelVolume(10, 9, 12);
    headVol.ellipsoid(5, 4.5, 4.2, 3.8, 3.4, 3.6, bristleFn);
    sculptTaperedSegment(headVol, 5, 4.0, 5.0, 5, 3.0, 10.2, 2.7, 1.75, bristleFn);
    headVol.box(4, 2, 10, 6, 4, 11, 0xa6745b);
    headVol.set(4, 3, 11, 0x291c14);
    headVol.set(6, 3, 11, 0x291c14);
    headVol.box(2, 2, 8, 2, 5, 9, 0xfefce8);
    headVol.set(2, 5, 10, 0xffffff);
    headVol.box(8, 2, 8, 8, 5, 9, 0xfefce8);
    headVol.set(8, 5, 10, 0xffffff);
    headVol.set(2, 5, 6, 0xf59e0b, MAT_EMISSIVE);
    headVol.set(8, 5, 6, 0xf59e0b, MAT_EMISSIVE);
    headVol.box(2, 7, 2, 3, 8, 4, bristleFn);
    headVol.box(7, 7, 2, 8, 8, 4, bristleFn);
    headVol.box(4, 7, 2, 6, 8, 6, maneHex);

    const tailVol = new MicroVoxelVolume(3, 4, 5);
    sculptTaperedSegment(tailVol, 1, 2, 4, 1, 3, 1, 0.85, 0.65, maneHex);

    const legVol = new MicroVoxelVolume(4, 8, 5);
    sculptTaperedSegment(legVol, 2, 7, 2, 2, 1, 2.2, 1.5, 1.05, bristleFn);
    legVol.box(1, 0, 2, 2, 1, 4, 0x18181b, MAT_METAL);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -6 * vs, y: -4.5 * vs, z: -8.5 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -5 * vs, y: -4.0 * vs, z: -2.0 * vs }, headVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -1 * vs, y: -2 * vs, z: -4 * vs }, tailVol),
      leg: buildPartTemplate(id, 'leg', vs, { x: -2 * vs, y: -7 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyY = 7.8 * vs;
  const legY = 7.0 * vs;
  const headY = 8.4 * vs;
  const headZ = 6.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 1.4 * vs, -7.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -3.4 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.4 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.2 * vs, legY, -4.4 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.2 * vs, legY, -4.4 * vs, parts.leg, mats);

  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'quadruped',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 10.4,
      walkAmp: 0.62,
      grazeHeadDrop: 3.4 * vs,
      grazePitch: 0.48,
      goreAttack: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

/* ----------------------------------------------------------------------------
 * 24. red_fox (灵动蓬尾赤狐 — 0.044m)
 *     4-tone russet-to-snow-white belly gradient, jet-black stocking paws & oversized white-tipped brush tail
 * -------------------------------------------------------------------------- */
function buildRedFoxRig(materials, vs, variantSeed = 0) {
  const id = 'red_fox';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const dorsalCrimson = dither2(0xb93815, 0xd9480f, 140);
    const midVermilion = dither2(0xea580c, 0xf97316, 142);
    const sideApricot = dither2(0xf97316, 0xfb923c, 136);

    const coatFn = (x, y, z) => {
      if (y <= 2 && x >= 2 && x <= 6) return 0xffffff; // snow-white underbelly
      if (z >= 11 && y <= 4 && x >= 2 && x <= 6) return 0xffffff; // plush white chest bib
      if (y >= 6) return dorsalCrimson(x, y, z);
      if (y <= 3) return sideApricot(x, y, z);
      return midVermilion(x, y, z);
    };

    const bodyVol = new MicroVoxelVolume(9, 8, 16);
    bodyVol.ellipsoid(4.0, 4.1, 8.0, 3.1, 2.8, 6.6, coatFn);
    bodyVol.ellipsoid(4.0, 2.4, 8.8, 2.25, 1.35, 5.6, 0xffffff);

    const headVol = new MicroVoxelVolume(9, 9, 11);
    headVol.ellipsoid(4.0, 4.0, 4.2, 3.4, 2.75, 3.2, midVermilion);
    headVol.ellipsoid(4.0, 5.4, 3.8, 2.4, 1.4, 2.4, dorsalCrimson);
    // Fluffy snow-white vulpine cheek ruffs & throat
    headVol.box(1, 2, 3, 7, 3, 6, 0xffffff);
    // Pointed slender muzzle with white upper lip & glossy wet black nose
    sculptTaperedSegment(headVol, 4.0, 3.5, 5.6, 4.0, 2.9, 9.6, 1.85, 0.85, midVermilion);
    headVol.box(3, 2, 6, 5, 2, 9, 0xffffff);
    headVol.set(4, 3, 10, 0x0f172a, MAT_METAL); // glossy black nose tip
    // Bright amber eyes with dark pupil accent
    headVol.set(2, 4, 6, 0xfbbf24, MAT_EMISSIVE);
    headVol.set(6, 4, 6, 0xfbbf24, MAT_EMISSIVE);
    headVol.set(1, 4, 5, 0x18181b);
    headVol.set(7, 4, 5, 0x18181b);

    // Upright triangular ears with jet-black backs/tips & cream inner fur
    const earVol = new MicroVoxelVolume(3, 6, 3);
    earVol.box(0, 0, 1, 2, 2, 2, 0xd9480f);
    earVol.box(0, 2, 1, 2, 3, 1, 0x18181b);
    earVol.box(1, 4, 1, 1, 5, 1, 0x0f172a); // sharp black fox ear tip
    earVol.box(1, 1, 2, 1, 3, 2, 0xfef3c7);

    // Oversized plush white-tipped fox brush tail with feathered chevron fur transition
    const tailVol = new MicroVoxelVolume(7, 7, 14);
    const tailBrushFn = (x, y, z) => {
      const radialBias = Math.abs(x - 3) + Math.abs(y - 3) * 0.5;
      if (z <= 4 || (z === 5 && radialBias <= 1.6) || (z === 6 && radialBias <= 0.8)) {
        return z <= 3 ? 0xffffff : 0xf8fafc;
      }
      if (z >= 10) return dorsalCrimson(x, y, z);
      return y <= 2 ? sideApricot(x, y, z) : midVermilion(x, y, z);
    };
    sculptTaperedSegment(tailVol, 3, 3, 13, 3, 3.2, 6.5, 1.35, 2.55, tailBrushFn);
    sculptTaperedSegment(tailVol, 3, 3.2, 6.5, 3, 3.6, 1.0, 2.55, 1.05, tailBrushFn);
    tailVol.set(3, 4, 0, 0xffffff);

    // Agile fore/hind legs with russet thighs & crisp jet-black stocking socks + black-clawed paws
    const legVol = new MicroVoxelVolume(3, 8, 4);
    sculptTaperedSegment(legVol, 1, 7, 2, 1, 4.2, 1.9, 1.25, 0.92, midVermilion);
    legVol.set(1, 4, 2, 0x9a3412); // transition band above black sock
    legVol.box(1, 1, 1, 1, 3, 2, 0x18181b); // black stocking shin
    legVol.box(0, 0, 1, 2, 1, 3, 0x18181b); // black sock paw
    legVol.set(0, 0, 3, 0x09090b, MAT_METAL); // black claw tips
    legVol.set(2, 0, 3, 0x09090b, MAT_METAL);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -4.0 * vs, y: -3.6 * vs, z: -8.0 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -4.0 * vs, y: -3.2 * vs, z: -2.2 * vs }, headVol),
      ear: buildPartTemplate(id, 'ear', vs, { x: -1 * vs, y: 0, z: -1 * vs }, earVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -3 * vs, y: -3 * vs, z: -13 * vs }, tailVol),
      leg: buildPartTemplate(id, 'leg', vs, { x: -1 * vs, y: -7 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 7.0 * vs;
  const bodyY = 7.4 * vs;
  const headY = 9.0 * vs;
  const headZ = 5.6 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -2.0 * vs, 3.0 * vs, 1.5 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 2.0 * vs, 3.0 * vs, 1.5 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);

  const tailPivot = makePartPivot('tailPivot', 0, 0.9 * vs, -6.5 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.2 * vs, legY, 4.2 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.2 * vs, legY, 4.2 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.1 * vs, legY, -4.4 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.1 * vs, legY, -4.4 * vs, parts.leg, mats);

  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'quadruped',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 11.4,
      walkAmp: 0.68,
      gait: 'gallop',
      isAgileFox: true,
      restTailPitch: -0.1,
      restEarFlare: 0.13,
    },
    animateWildHerbivoreOrBeastRig
  );
}

/* ----------------------------------------------------------------------------
 * 25. snow_hare (霜原长耳雪兔 — 0.042m)
 *     Snow-white to glacial silver-blue fur shading, black-tipped tall arctic ears & snowshoe hind feet
 * -------------------------------------------------------------------------- */
function buildSnowHareRig(materials, vs, variantSeed = 0) {
  const id = 'snow_hare';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const dorsalSnow = dither2(0xffffff, 0xf8fafc, 185);
    const frostShade = dither2(0xe2e8f0, 0xdbeafe, 148);
    const coatFn = (x, y, z) => (y <= 2 ? frostShade(x, y, z) : y <= 4 && (x <= 1 || x >= 7) ? 0xf1f5f9 : dorsalSnow(x, y, z));

    const bodyVol = new MicroVoxelVolume(9, 9, 12);
    bodyVol.ellipsoid(4.0, 4.2, 5.8, 3.35, 3.2, 4.9, coatFn);
    bodyVol.ellipsoid(4.0, 4.6, 4.2, 3.5, 3.3, 3.4, coatFn); // rounded bunny hindquarters

    const headVol = new MicroVoxelVolume(7, 8, 9);
    headVol.ellipsoid(3.0, 3.6, 4.0, 2.85, 2.6, 3.2, dorsalSnow);
    headVol.box(1, 2, 5, 5, 3, 7, 0xffffff); // plump white whisker cheeks
    headVol.set(3, 3, 8, 0xfb7185); // rosy-pink rabbit nose
    headVol.set(1, 4, 6, 0x0f172a);
    headVol.set(5, 4, 6, 0x0f172a);
    headVol.set(1, 5, 6, 0xffffff); // snow catchlight
    headVol.set(5, 5, 6, 0xffffff);

    const earVol = new MicroVoxelVolume(3, 9, 3);
    sculptTaperedSegment(earVol, 1, 0, 1, 1, 7, 1, 1.08, 0.72, dorsalSnow);
    earVol.box(1, 2, 2, 1, 6, 2, 0xfda4af); // soft shell-pink inner conch
    earVol.box(1, 7, 1, 1, 8, 1, 0x0f172a); // crisp arctic black ear tip

    const tailVol = new MicroVoxelVolume(4, 4, 4);
    tailVol.sphere(2, 2, 2, 1.75, 0xffffff);

    const foreLegVol = new MicroVoxelVolume(3, 5, 3);
    foreLegVol.box(1, 1, 1, 1, 4, 2, dorsalSnow);
    foreLegVol.box(0, 0, 1, 2, 0, 2, 0xf1f5f9);

    const hindLegVol = new MicroVoxelVolume(3, 6, 6);
    hindLegVol.ellipsoid(1, 3.6, 2.4, 1.25, 1.85, 1.85, coatFn);
    hindLegVol.box(0, 0, 1, 2, 1, 5, 0xf8fafc); // wide plush snowshoe hind foot

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -4.0 * vs, y: -3.8 * vs, z: -5.8 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -3.0 * vs, y: -3.0 * vs, z: -2.0 * vs }, headVol),
      ear: buildPartTemplate(id, 'ear', vs, { x: -1 * vs, y: 0, z: -1 * vs }, earVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -3 * vs }, tailVol),
      fore: buildPartTemplate(id, 'fore', vs, { x: -1 * vs, y: -4 * vs, z: -1 * vs }, foreLegVol),
      hind: buildPartTemplate(id, 'hind', vs, { x: -1 * vs, y: -5 * vs, z: -2 * vs }, hindLegVol),
    };
  });

  const root = new THREE.Group();
  const foreY = 4.0 * vs;
  const hindY = 5.0 * vs;
  const bodyY = 5.0 * vs;
  const headY = 6.9 * vs;
  const headZ = 3.8 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -1.4 * vs, 2.8 * vs, 1.0 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 1.4 * vs, 2.8 * vs, 1.0 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);

  const tailPivot = makePartPivot('tailPivot', 0, 0.9 * vs, -4.7 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -1.8 * vs, foreY, 2.6 * vs, parts.fore, mats);
  const limbFR = makePartPivot('limbFR', 1.8 * vs, foreY, 2.6 * vs, parts.fore, mats);
  const limbBL = makePartPivot('limbBL', -2.2 * vs, hindY, -2.2 * vs, parts.hind, mats);
  const limbBR = makePartPivot('limbBR', 2.2 * vs, hindY, -2.2 * vs, parts.hind, mats);

  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'quadruped',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: foreY,
      walkFreq: 11.8,
      walkAmp: 0.75,
      gait: 'hop',
      grazeHeadDrop: 2.2 * vs,
      grazePitch: 0.45,
      hasGrazingLookoutCycle: true,
      restEarFlare: 0.12,
    },
    animateWildHerbivoreOrBeastRig
  );
}

/* ----------------------------------------------------------------------------
 * 26. highland_ibex (断崖弯角高山盘羊 — 0.052m)
 *     Layered alpine saddle/flank/cream-belly coat & massive transverse-ridged helical spiral horns
 * -------------------------------------------------------------------------- */
function buildHighlandIbexRig(materials, vs, variantSeed = 0) {
  const id = 'highland_ibex';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const asymBucket = Math.abs(Math.trunc(Number(variantSeed) || 0)) % 3;
  const cacheId = pheno.coatMorphIndex === 0 && asymBucket === 0 ? id : `${id}__m${pheno.coatMorphIndex}a${asymBucket}`;
  const ms = pheno.morphSpec;

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const alpineFlank = ms ? dither3(ms.flankA, ms.flankB, ms.flankA) : dither3(0x6e6052, 0x827363, 0x574c41);
    const darkCape = ms ? dither2(ms.cape, ms.flankA, 140) : dither2(0x3b332c, 0x4a4037, 140);
    const frostWool = dither2(0xf5f5f4, 0xe7e5e4, 165);

    const coatFn = (x, y, z) => {
      if (y <= 2 && x >= 3 && x <= 7) return frostWool(x, y, z);
      if (y === 3 && (x <= 2 || x >= 8)) return 0x3b332c; // crisp dark alpine flank stripe
      if (y >= 8 || (z >= 12 && y >= 5)) return darkCape(x, y, z); // dark dorsal saddle & chest cape
      return alpineFlank(x, y, z);
    };

    const bodyVol = new MicroVoxelVolume(11, 11, 18);
    bodyVol.ellipsoid(5.0, 5.4, 9.0, 4.35, 4.0, 7.3, coatFn);
    bodyVol.ellipsoid(5.0, 6.0, 12.8, 4.5, 4.2, 3.8, coatFn);
    bodyVol.ellipsoid(5.0, 2.9, 9.0, 2.8, 1.45, 5.8, frostWool);

    const headVol = new MicroVoxelVolume(15, 17, 15);
    sculptTaperedSegment(headVol, 7, 1, 4.5, 7, 5.8, 6.8, 2.35, 1.85, darkCape);
    headVol.box(6, 2, 7, 8, 5, 8, frostWool); // frost-dusted throat ruff
    headVol.ellipsoid(7, 6.4, 7.4, 2.6, 2.25, 3.1, alpineFlank);
    sculptTaperedSegment(headVol, 7, 5.8, 8.8, 7, 4.8, 12.0, 1.75, 1.15, alpineFlank);
    headVol.set(7, 5, 12, 0x18181b, MAT_METAL); // dark muzzle tip
    headVol.box(6, 1, 10, 8, 3, 11, 0x292524); // shaggy ibex beard
    bakeAnatomicalContactAO(bodyVol, { strength: 0.25 });
    headVol.set(5, 6, 9, 0xd99b38, MAT_EMISSIVE);
    headVol.set(9, 6, 9, 0xd99b38, MAT_EMISSIVE);

    // Massive 3D helical spiral horns with genetic battle-chipped / asymmetric curl variation
    for (const side of [-1, 1]) {
      const steps = asymBucket === 1 && side === -1 ? 14 : asymBucket === 2 && side === 1 ? 15 : 18;
      const spanScale = asymBucket === 1 && side === -1 ? 0.85 : asymBucket === 2 && side === 1 ? 0.88 : 1.0;
      let px = 7 + side * 1.4;
      let py = 7.8;
      let pz = 7.0;
      for (let i = 1; i <= steps; i++) {
        const u = i / 18;
        const ang = u * Math.PI * 1.34;
        const nx = 7 + side * (1.4 + Math.sin(u * Math.PI * 0.85) * 4.4 * spanScale + u * 0.9);
        const ny = 7.8 + Math.sin(ang * 0.88) * 7.8 * spanScale;
        const nz = 7.0 + (Math.cos(ang) - 1.0) * 4.4 * spanScale;
        const isRidge = (i & 1) === 0;
        const rBase = Math.max(0.55, 1.32 - u * 0.68) + (isRidge ? 0.14 : -0.04);
        const segHex = isRidge ? (ms?.horn || 0xe7dbc6) : 0x6b5c4c;
        sculptTaperedSegment(headVol, px, py, pz, nx, ny, nz, rBase, Math.max(0.52, rBase - 0.05), segHex);
        px = nx;
        py = ny;
        pz = nz;
      }
    }

    const earVol = new MicroVoxelVolume(3, 4, 3);
    sculptTaperedSegment(earVol, 1, 0, 1, 1, 3, 1, 0.95, 0.6, alpineFlank);

    const tailVol = new MicroVoxelVolume(3, 4, 4);
    tailVol.box(1, 1, 1, 1, 3, 3, 0x3b332c);

    const legVol = new MicroVoxelVolume(4, 12, 5);
    sculptTaperedSegment(legVol, 2, 11, 2.2, 2, 6, 2.0, 1.5, 0.98, alpineFlank);
    legVol.sphere(2, 6, 2.3, 1.02, darkCape); // mountain knee/hock joint
    sculptTaperedSegment(legVol, 2, 5.8, 2.2, 2, 1.5, 2.3, 0.92, 0.78, darkCape);
    legVol.box(1, 2, 2, 2, 2, 3, frostWool); // pale fetlock band
    legVol.box(1, 0, 2, 2, 1, 4, 0x18181b, MAT_METAL); // chiseled split climbing hooves

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -5.0 * vs, y: -4.8 * vs, z: -9.0 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -7.0 * vs, y: -1.5 * vs, z: -5.0 * vs }, headVol),
      ear: buildPartTemplate(id, 'ear', vs, { x: -1 * vs, y: 0, z: -1 * vs }, earVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -1 * vs, y: -2 * vs, z: -3 * vs }, tailVol),
      leg: buildPartTemplate(id, 'leg', vs, { x: -2 * vs, y: -11 * vs, z: -2.2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 11.0 * vs;
  const bodyY = 11.8 * vs;
  const headY = 13.8 * vs;
  const headZ = 5.8 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -2.2 * vs, 5.2 * vs, 1.8 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 2.2 * vs, 5.2 * vs, 1.8 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);

  const tailPivot = makePartPivot('tailPivot', 0, 1.8 * vs, -7.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.8 * vs, legY, 4.6 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.8 * vs, legY, 4.6 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.7 * vs, legY, -4.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.7 * vs, legY, -4.8 * vs, parts.leg, mats);

  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'quadruped',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 8.8,
      walkAmp: 0.58,
      gait: 'gallop',
      grazeHeadDrop: 5.5 * vs,
      grazePitch: 0.72,
      hasGrazingLookoutCycle: true,
      goreAttack: true,
      restEarFlare: 0.26,
    },
    animateWildHerbivoreOrBeastRig
  );
}

/* ----------------------------------------------------------------------------
 * 27. river_mallard (碧波绿头野鸭 — 0.042m)
 *     Iridescent MAT_METAL emerald head & neck, crisp white neck ring, blue speculum & water ripple ring
 * -------------------------------------------------------------------------- */
function buildRiverMallardRig(materials, vs, variantSeed = 0) {
  const id = 'river_mallard';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const pearlFlankFn = dither2(0xe7e5e4, 0xa8a29e, 152);
    const backBrownFn = dither2(0x78716c, 0x57534e, 140);
    const chestnutBreastFn = dither2(0x7c2d12, 0x9a3412, 145);
    const emeraldIridescentFn = dither3(0x047857, 0x10b981, 0x0f766e);

    const bodyVol = new MicroVoxelVolume(9, 8, 14);
    bodyVol.ellipsoid(4.0, 3.6, 6.8, 3.55, 2.65, 5.6, (x, y, z) => (y >= 5 ? backBrownFn(x, y, z) : pearlFlankFn(x, y, z)));
    bodyVol.ellipsoid(4.0, 3.6, 10.4, 3.2, 2.45, 2.6, chestnutBreastFn); // rich burgundy-chestnut breast
    bodyVol.ellipsoid(4.0, 1.8, 6.6, 2.8, 1.1, 4.6, 0xf5f5f4); // pale buoyant belly

    const headVol = new MicroVoxelVolume(7, 9, 10);
    // Metallic iridescent emerald upper neck
    sculptTaperedSegment(headVol, 3, 0.5, 3.2, 3, 4.8, 4.2, 1.68, 1.52, emeraldIridescentFn, MAT_METAL);
    // Crisp unbroken 360-degree snow-white neck collar ring!
    headVol.cylinder(3, 3.4, 1, 1, 1.82, 1.82, 0xffffff, MAT_MATTE);
    // Glossy metallic-emerald drake crown & cheeks
    headVol.ellipsoid(3, 5.5, 4.5, 2.25, 2.05, 2.45, emeraldIridescentFn, MAT_METAL);
    // Spatulate olive-gold duck bill with dark tip nail
    headVol.box(2, 4, 7, 4, 5, 9, 0xfacc15, MAT_MATTE);
    headVol.set(3, 5, 9, 0x18181b, MAT_METAL);
    // Glossy dark eyes with tiny white highlight
    headVol.set(1, 6, 5, 0x09090b, MAT_METAL);
    headVol.set(5, 6, 5, 0x09090b, MAT_METAL);
    headVol.set(1, 6, 6, 0xffffff);
    headVol.set(5, 6, 6, 0xffffff);

    // White outer tail rectrices + iconic upward-curled black drake tail-curl
    const tailVol = new MicroVoxelVolume(5, 5, 5);
    sculptTaperedSegment(tailVol, 2, 1, 4, 2, 2.4, 1, 1.6, 0.85, 0xf8fafc);
    tailVol.box(2, 2, 1, 2, 4, 2, 0x18181b, MAT_METAL);

    // White-bordered royal-blue metallic speculum wing feathers
    const speculumFn = (x, y, z) => (z <= 2 || z >= 6 ? 0xffffff : 0x1d4ed8);
    const wingL = sculptFeatheredWingVolume(true, 9, 6, 9, backBrownFn, pearlFlankFn, 0xf8fafc, speculumFn);
    const wingR = sculptFeatheredWingVolume(false, 9, 6, 9, backBrownFn, pearlFlankFn, 0xf8fafc, speculumFn);

    const footVol = new MicroVoxelVolume(4, 5, 5);
    footVol.box(1, 1, 2, 2, 4, 2, 0xf97316);
    footVol.box(0, 0, 2, 3, 0, 4, 0xea580c);

    // Concentric translucent water-surface ripple wake ring
    const rippleVol = new MicroVoxelVolume(17, 1, 21);
    for (let z = 0; z < 21; z++) {
      for (let x = 0; x < 17; x++) {
        const nx = (x - 8) / 7.5;
        const nz = (z - 10) / 9.5;
        const r = Math.hypot(nx, nz);
        if ((r >= 0.56 && r <= 0.67) || (r >= 0.86 && r <= 0.96)) {
          rippleVol.set(x, 0, z, r > 0.8 ? 0xe0f2fe : 0xbae6fd, MAT_MATTE);
        }
      }
    }

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -4.0 * vs, y: -3.2 * vs, z: -6.8 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -3.0 * vs, y: -0.5 * vs, z: -3.5 * vs }, headVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -2.0 * vs, y: -1.0 * vs, z: -4.0 * vs }, tailVol),
      wingL: buildPartTemplate(id, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(id, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      foot: buildPartTemplate(id, 'foot', vs, { x: -1.5 * vs, y: -4.5 * vs, z: -2.0 * vs }, footVol),
      ripple: buildPartTemplate(id, 'ripple', vs, { x: -8.0 * vs, y: 0, z: -10.0 * vs }, rippleVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 4.5 * vs;
  const baseBodyY = 5.5 * vs;
  const baseHeadY = 6.9 * vs;
  const baseHeadZ = 3.7 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.9 * vs, -4.8 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -3.0 * vs, 1.4 * vs, 1.2 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 3.0 * vs, 1.4 * vs, 1.2 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const limbBL = makePartPivot('limbBL', -1.6 * vs, baseLegY, -0.5 * vs, parts.foot, mats);
  const limbBR = makePartPivot('limbBR', 1.6 * vs, baseLegY, -0.5 * vs, parts.foot, mats);
  const ripplePivot = makeWaterRipplePivot('ripplePivot', 0, 0.012, 0, parts.ripple, mats);
  ripplePivot.visible = false;

  root.add(bodyGroup, headPivot, limbBL, limbBR, ripplePivot);

  return attachStandardRigBindings(
    root,
    id,
    'waterfowl',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      ripplePivot,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: 1.9 * vs,
      swimHeadY: 3.3 * vs,
      swimLegY: 1.0 * vs,
      isWadingHeron: false,
      canSurfaceDabble: true,
    },
    animateWaterfowlWaderRig
  );
}

/* ----------------------------------------------------------------------------
 * 28. white_heron (浅滩修长白鹭 — 0.045m)
 *     Layered snowy plumage, graceful S-neck, twin occipital crest plumes & jointed single-leg wading stilts
 * -------------------------------------------------------------------------- */
function buildWhiteHeronRig(materials, vs, variantSeed = 0) {
  const id = 'white_heron';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const snowyPlume = dither2(0xffffff, 0xf8fafc, 196);
    const pearlMist = dither2(0xf1f5f9, 0xe2e8f0, 150);

    const bodyVol = new MicroVoxelVolume(8, 9, 14);
    bodyVol.ellipsoid(4, 4.4, 7.0, 3.05, 2.9, 5.7, (x, y, z) => (y <= 3 ? pearlMist(x, y, z) : snowyPlume(x, y, z)));
    // Layered breast scapular plumes hanging gracefully at chest front
    sculptTaperedSegment(bodyVol, 4, 3.8, 12.2, 4, 1.4, 11.4, 1.5, 0.7, 0xffffff);

    // Graceful S-curved neck + twin trailing snowy occipital breeding plumes + rapier fish-spear bill
    const headVol = new MicroVoxelVolume(7, 16, 13);
    sculptTaperedSegment(headVol, 3, 0.5, 4.8, 3, 5.8, 2.2, 1.45, 1.15, snowyPlume);
    sculptTaperedSegment(headVol, 3, 5.8, 2.2, 3, 11.8, 5.2, 1.15, 1.08, snowyPlume);
    headVol.ellipsoid(3, 12.4, 5.6, 1.85, 1.65, 2.1, snowyPlume);
    // Twin trailing snowy breeding crest plumes
    sculptTaperedSegment(headVol, 2.4, 13.2, 4.2, 2.1, 10.6, 0.5, 0.68, 0.45, 0xffffff);
    sculptTaperedSegment(headVol, 3.6, 13.2, 4.2, 3.9, 11.2, 0.8, 0.65, 0.45, 0xf8fafc);
    // Golden-green lores &rapier saffron-gold bill with dark tip
    headVol.set(2, 12, 7, 0xa3e635);
    headVol.set(4, 12, 7, 0xa3e635);
    sculptTaperedSegment(headVol, 3, 12.1, 7.2, 3, 11.7, 12.0, 0.88, 0.48, 0xf59e0b);
    headVol.set(3, 12, 12, 0x451a03);
    headVol.set(1, 13, 6, 0xfacc15, MAT_EMISSIVE);
    headVol.set(5, 13, 6, 0xfacc15, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(5, 3, 5);
    sculptTaperedSegment(tailVol, 2, 2, 4, 2, 1, 1, 1.65, 0.8, snowyPlume);

    const wingL = sculptFeatheredWingVolume(true, 12, 7, 10, snowyPlume, pearlMist);
    const wingR = sculptFeatheredWingVolume(false, 12, 7, 10, snowyPlume, pearlMist);

    // Feathered tibia cuff + articulated intertarsal joint + spread 4-toe wading foot at y=0
    const legVol = new MicroVoxelVolume(3, 13, 6);
    legVol.box(1, 11, 2, 1, 12, 2, 0xffffff); // white feathered upper thigh cuff
    legVol.box(1, 1, 2, 1, 10, 2, 0x334155);
    legVol.set(1, 6, 1, 0x475569); // articulated tarsal joint
    legVol.box(1, 0, 1, 1, 0, 5, 0x1e293b); // center long toe + hind hallux
    legVol.set(0, 0, 4, 0x1e293b);
    legVol.set(2, 0, 4, 0x1e293b);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -4 * vs, y: -3.8 * vs, z: -7.0 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -3 * vs, y: -0.5 * vs, z: -4.8 * vs }, headVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -2 * vs, y: -1.5 * vs, z: -4 * vs }, tailVol),
      wingL: buildPartTemplate(id, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(id, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      leg: buildPartTemplate(id, 'leg', vs, { x: -1 * vs, y: -12 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 12.0 * vs;
  const baseBodyY = 13.0 * vs;
  const baseHeadY = 14.3 * vs;
  const baseHeadZ = 3.8 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.2 * vs, -5.0 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -2.6 * vs, 1.5 * vs, 1.0 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 2.6 * vs, 1.5 * vs, 1.0 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const limbBL = makePartPivot('limbBL', -1.3 * vs, baseLegY, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.3 * vs, baseLegY, 0, parts.leg, mats);

  root.add(bodyGroup, headPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'waterfowl',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: 9.5 * vs,
      swimHeadY: 10.8 * vs,
      swimLegY: 8.5 * vs,
      isWadingHeron: true,
      restTailPitch: -0.1,
    },
    animateWaterfowlWaderRig
  );
}

/* ----------------------------------------------------------------------------
 * 29. woodland_pheasant (金翎林间锦鸡 — 0.042m)
 * -------------------------------------------------------------------------- */
function buildWoodlandPheasantRig(materials, vs, variantSeed = 0) {
  const id = 'woodland_pheasant';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const copperPlume = dither3(0xb45309, 0xd97706, 0x991b1b);
    const bodyVol = new MicroVoxelVolume(8, 7, 11);
    bodyVol.ellipsoid(4, 3.5, 5.5, 2.8, 2.5, 4.4, copperPlume);

    const headVol = new MicroVoxelVolume(5, 8, 7);
    sculptTaperedSegment(headVol, 2, 0, 2, 2, 4.5, 3, 1.3, 1.2, 0x244738, MAT_METAL);
    headVol.box(1, 2, 2, 3, 2, 4, 0xf2f0eb);
    headVol.ellipsoid(2, 5.2, 3.2, 1.7, 1.5, 1.8, 0x1f3d30, MAT_METAL);
    headVol.box(1, 4, 4, 3, 5, 4, 0x9e342b);
    headVol.box(2, 6, 1, 2, 7, 3, 0xfacc15);
    headVol.box(2, 5, 5, 2, 5, 6, 0xfef08a);

    const tailVol = new MicroVoxelVolume(3, 4, 12);
    sculptTaperedSegment(tailVol, 1, 1, 11, 1, 3, 0, 1.1, 0.55, (x, y, z) => ((z & 1) === 0 ? 0xd97706 : 0x292524));

    const wingL = sculptFeatheredWingVolume(true, 8, 5, 8, copperPlume, 0x78350f);
    const wingR = sculptFeatheredWingVolume(false, 8, 5, 8, copperPlume, 0x78350f);

    const legVol = new MicroVoxelVolume(3, 6, 4);
    legVol.box(1, 1, 1, 1, 5, 1, 0x78716c);
    legVol.box(0, 0, 1, 2, 0, 3, 0x78716c);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -4 * vs, y: -3 * vs, z: -5.5 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -2 * vs, y: -0.5 * vs, z: -2.5 * vs }, headVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -1 * vs, y: -1 * vs, z: -11 * vs }, tailVol),
      wingL: buildPartTemplate(id, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(id, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      leg: buildPartTemplate(id, 'leg', vs, { x: -1 * vs, y: -5 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 5.0 * vs;
  const baseBodyY = 6.0 * vs;
  const baseHeadY = 7.4 * vs;
  const baseHeadZ = 3.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.8 * vs, -4.2 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -2.4 * vs, 1.2 * vs, 1.0 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 2.4 * vs, 1.2 * vs, 1.0 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const limbBL = makePartPivot('limbBL', -1.3 * vs, baseLegY, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.3 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'waterfowl',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: baseBodyY,
      swimHeadY: baseHeadY,
      swimLegY: baseLegY,
      isWadingHeron: false,
      restTailPitch: 0.18,
    },
    animateWaterfowlWaderRig
  );
}

/* ----------------------------------------------------------------------------
 * 30. swimming_fish_school & 31. golden_koi_solo (水下 3D 游鱼群与锦鲤王 — 0.042m / 0.045m)
 * -------------------------------------------------------------------------- */
function sculptSingleFishTemplates(id, speciesKey, vs, palette) {
  const bodyVol = new MicroVoxelVolume(5, 6, 11);
  bodyVol.ellipsoid(
    2.0,
    2.8,
    5.6,
    1.65,
    1.9,
    4.6,
    (x, y, z) => {
      if (y === 3 && palette.stripeHex) return palette.stripeHex;
      if (y <= 1) return palette.bellyHex;
      return palette.scaleFn(x, y, z);
    },
    palette.matFlag || MAT_MATTE
  );
  bodyVol.box(2, 4, 3, 2, 5, 6, palette.finHex);
  bodyVol.set(0, 2, 6, palette.finHex);
  bodyVol.set(4, 2, 6, palette.finHex);
  bodyVol.set(1, 3, 9, 0x0f172a);
  bodyVol.set(3, 3, 9, 0x0f172a);

  const tailVol = new MicroVoxelVolume(3, 6, 5);
  tailVol.box(1, 2, 3, 1, 3, 4, palette.finHex);
  tailVol.box(1, 1, 1, 1, 2, 2, palette.finHex);
  tailVol.box(1, 3, 1, 1, 4, 2, palette.finHex);
  tailVol.set(1, 0, 0, palette.finTipHex || palette.finHex);
  tailVol.set(1, 5, 0, palette.finTipHex || palette.finHex);

  return {
    body: buildPartTemplate(id, speciesKey + '_body', vs, { x: -2 * vs, y: -2.8 * vs, z: -5.5 * vs }, bodyVol),
    tail: buildPartTemplate(id, speciesKey + '_tail', vs, { x: -1 * vs, y: -2.8 * vs, z: -4.5 * vs }, tailVol),
  };
}

function buildSwimmingFishSchoolRig(materials, vs, variantSeed = 0) {
  const id = 'swimming_fish_school';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => ({
    trout: sculptSingleFishTemplates(id, 'rainbow_trout', vs, {
      scaleFn: dither2(0x4d7c0f, 0x94a3b8, 140),
      stripeHex: 0xf43f5e,
      bellyHex: 0xf1f5f9,
      finHex: 0xfda4af,
    }),
    koi: sculptSingleFishTemplates(id, 'golden_koi', vs, {
      scaleFn: dither3(0xf97316, 0xfbbf24, 0xffffff),
      stripeHex: 0,
      bellyHex: 0xfef3c7,
      finHex: 0xffffff,
      finTipHex: 0xf97316,
    }),
    salmon: sculptSingleFishTemplates(id, 'silver_salmon', vs, {
      scaleFn: dither2(0x38bdf8, 0xcbd5e1, 145),
      stripeHex: 0xe2e8f0,
      bellyHex: 0xf8fafc,
      finHex: 0x7dd3fc,
      matFlag: MAT_METAL,
    }),
  }));

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'bodyGroup';
  root.add(bodyGroup);

  const formation = [
    { tpl: parts.trout, name: 'fish_rainbow_trout', x: 0.0, y: 0.0, z: 0.24, freq: 11.5, phase: 0.0, scale: 1.05 },
    { tpl: parts.koi, name: 'fish_golden_koi', x: -0.34, y: -0.05, z: -0.18, freq: 10.2, phase: 2.1, scale: 1.0 },
    { tpl: parts.salmon, name: 'fish_silver_salmon', x: 0.32, y: 0.04, z: -0.24, freq: 12.2, phase: 4.2, scale: 0.96 },
  ];

  const fishEntries = [];
  const fishPivots = [];
  for (let i = 0; i < formation.length; i++) {
    const spec = formation[i];
    const fishPivot = makePartPivot(spec.name, spec.x, spec.y, spec.z, spec.tpl.body, mats);
    fishPivot.scale.setScalar(spec.scale);
    const tailFin = makePartPivot(spec.name + '_tail', 0, 0, -4.4 * vs, spec.tpl.tail, mats);
    fishPivot.add(tailFin);
    bodyGroup.add(fishPivot);
    fishPivots.push(fishPivot);
    fishEntries.push({
      fishPivot,
      tailFin,
      baseX: spec.x,
      baseY: spec.y,
      baseZ: spec.z,
      swimFreq: spec.freq,
      phaseOffset: spec.phase,
    });
  }

  return attachStandardRigBindings(
    root,
    id,
    'aquatic_school',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot: fishPivots[0],
      tailPivot: fishEntries[0].tailFin,
      limbFL: fishPivots[1],
      limbFR: fishPivots[2],
      limbBL: fishEntries[1].tailFin,
      limbBR: fishEntries[2].tailFin,
      fishPivots,
      fishEntries,
    },
    animateUnderwaterFishSchoolRig
  );
}

function buildGoldenKoiSoloRig(materials, vs, variantSeed = 0) {
  const id = 'golden_koi_solo';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const koiFn = (x, y, z) => {
      if ((z >= 9 && z <= 12 && y >= 4) || (z >= 4 && z <= 7 && x >= 2 && x <= 4)) return 0xdc2626;
      if (y <= 2) return 0xffffff;
      return hashCoords(x, y, z) < 140 ? 0xf59e0b : 0xffffff;
    };
    const bodyVol = new MicroVoxelVolume(7, 7, 15);
    bodyVol.ellipsoid(3.0, 3.2, 7.8, 2.4, 2.4, 6.2, koiFn);
    bodyVol.box(3, 5, 4, 3, 6, 9, 0xfef3c7);
    bodyVol.set(1, 2, 13, 0xf59e0b);
    bodyVol.set(5, 2, 13, 0xf59e0b);
    bodyVol.set(1, 4, 12, 0x0f172a);
    bodyVol.set(5, 4, 12, 0x0f172a);

    const finLVol = new MicroVoxelVolume(4, 2, 4);
    finLVol.box(0, 0, 1, 3, 1, 3, 0xffffff);
    const finRVol = new MicroVoxelVolume(4, 2, 4);
    finRVol.box(0, 0, 1, 3, 1, 3, 0xffffff);

    const tailVol = new MicroVoxelVolume(3, 7, 6);
    tailVol.box(1, 2, 4, 1, 4, 5, 0xf59e0b);
    tailVol.box(1, 1, 1, 1, 2, 3, 0xffffff);
    tailVol.box(1, 4, 1, 1, 5, 3, 0xffffff);
    tailVol.set(1, 0, 0, 0xfbbf24, MAT_EMISSIVE);
    tailVol.set(1, 6, 0, 0xfbbf24, MAT_EMISSIVE);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -3 * vs, y: -3.2 * vs, z: -7.5 * vs }, bodyVol),
      finL: buildPartTemplate(id, 'finL', vs, { x: -3.5 * vs, y: -0.5 * vs, z: -2 * vs }, finLVol),
      finR: buildPartTemplate(id, 'finR', vs, { x: -0.5 * vs, y: -0.5 * vs, z: -2 * vs }, finRVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -1 * vs, y: -3.2 * vs, z: -5.5 * vs }, tailVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'bodyGroup';
  root.add(bodyGroup);

  const fishPivot = makePartPivot('monarch_koi', 0, 0, 0, parts.body, mats);
  const finL = makePartPivot('finL', -2.0 * vs, -0.8 * vs, 2.2 * vs, parts.finL, mats);
  const finR = makePartPivot('finR', 2.0 * vs, -0.8 * vs, 2.2 * vs, parts.finR, mats);
  const tailFin = makePartPivot('tailPivot', 0, 0, -6.2 * vs, parts.tail, mats);
  fishPivot.add(finL, finR, tailFin);
  bodyGroup.add(fishPivot);

  const fishEntries = [
    { fishPivot, tailFin, finL, finR, baseX: 0, baseY: 0, baseZ: 0, swimFreq: 9.2, phaseOffset: 0 },
  ];

  return attachStandardRigBindings(
    root,
    id,
    'aquatic_school',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot: fishPivot,
      tailPivot: tailFin,
      wingL: finL,
      wingR: finR,
      limbFL: finL,
      limbFR: finR,
      limbBL: tailFin,
      limbBR: tailFin,
      fishPivots: [fishPivot],
      fishEntries,
    },
    animateUnderwaterFishSchoolRig
  );
}

/* ----------------------------------------------------------------------------
 * 32..35. JRPG Elemental & Royal Metal King Slimes (0.046m ~ 0.050m)
 *         Plump dual-layer crystalline jelly gleam, suspended octahedral star core
 *         & exquisite 3-pointed jeweled golden crown on Metal King Slime!
 * -------------------------------------------------------------------------- */
function buildElementalSlimeRig(id, materials, vs, variantSeed, spec) {
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const matFlag = spec.isMetallic ? MAT_METAL : MAT_MATTE;
    const jellyGradFn = (x, y, z) => {
      if (y >= 10) return spec.jellyB;
      if (y <= 3) return spec.jellyC;
      return dither3(spec.jellyA, spec.jellyB, spec.jellyC)(x, y, z);
    };

    // Ultra-smooth plump 17x16x17 JRPG teardrop silhouette
    const shellVol = new MicroVoxelVolume(17, 16, 17);
    shellVol.ellipsoid(8, 5.6, 8, 7.0, 5.1, 7.0, jellyGradFn, matFlag);
    shellVol.ellipsoid(8, 8.6, 8, 5.1, 4.0, 5.1, jellyGradFn, matFlag);
    // Iconic top droplet spire
    sculptTaperedSegment(
      shellVol,
      8,
      11.2,
      8,
      8,
      14.7,
      8,
      2.3,
      0.72,
      spec.tipHex || spec.jellyB,
      spec.tipEmissive ? MAT_EMISSIVE : matFlag
    );
    if (spec.tipEmissive) {
      // Flickering flame-lotus wisp curl on Ruby Flame Slime peak
      shellVol.set(9, 15, 8, 0xfef08a, MAT_EMISSIVE);
    }
    // Flat cushioned bottom contact at y=1 -> maps cleanly to 0.000m world ground
    shellVol.box(0, 0, 0, 16, 0, 16, 0);

    // Outer Layer 1 Specular Jelly Crescent Window Highlight (upper-left brow) + Secondary Rim Gleam (lower-right)
    shellVol.line(4.5, 8.8, 12.6, 5.8, 10.6, 11.4, 0.95, spec.gleamHex, MAT_METAL);
    shellVol.set(5, 10, 12, 0xffffff, spec.isMetallic ? MAT_EMISSIVE : MAT_METAL);
    shellVol.line(11.4, 3.6, 12.6, 12.5, 5.2, 11.5, 0.72, spec.gleamHex, matFlag);

    let innerGelTpl = null;
    if (spec.isMetallic) {
      // Liquid-mithril mirror chrome vents glinting inner starlight
      shellVol.set(8, 5, 14, spec.coreGlowHex, MAT_EMISSIVE);
      shellVol.set(5, 9, 13, 0xffffff, MAT_EMISSIVE);
    } else {
      // Carve clean interior refraction cavity so inner gel layer + suspended crystal core shine through
      shellVol.ellipsoid(8, 5.8, 8, 4.7, 3.7, 4.7, 0);

      // Inner Layer 2 Translucent Jelly Refraction Shell + Floating Elemental Micro-Bubbles
      const innerVol = new MicroVoxelVolume(11, 10, 11);
      innerVol.ellipsoid(5, 4.6, 5, 4.1, 3.3, 4.1, dither2(spec.jellyB, spec.gleamHex, 155), MAT_MATTE);
      innerVol.ellipsoid(5, 4.6, 5, 3.0, 2.4, 3.0, 0);
      // Inner specular refraction crescent arc + suspended glowing elemental motes
      innerVol.box(3, 6, 7, 4, 7, 8, 0xffffff, MAT_EMISSIVE);
      innerVol.set(7, 3, 7, spec.coreGlowHex, MAT_EMISSIVE);
      innerVol.set(2, 4, 4, spec.coreGlowHex, MAT_EMISSIVE);
      innerVol.set(8, 6, 4, spec.coreGlowHex, MAT_EMISSIVE);
      innerGelTpl = buildPartTemplate(id, 'innerGel', vs, { x: -5 * vs, y: 0.8 * vs, z: -5 * vs }, innerVol);
    }

    // Expressive JRPG anime eyes + twin star catchlights + happy curved smile & glowing rosy cheeks
    const faceVol = new MicroVoxelVolume(11, 7, 4);
    faceVol.box(2, 3, 2, 3, 5, 2, spec.eyeIrisHex);
    faceVol.set(2, 5, 3, 0xffffff, MAT_EMISSIVE);
    faceVol.set(3, 3, 3, spec.gleamHex);
    faceVol.box(7, 3, 2, 8, 5, 2, spec.eyeIrisHex);
    faceVol.set(7, 5, 3, 0xffffff, MAT_EMISSIVE);
    faceVol.set(8, 3, 3, spec.gleamHex);
    faceVol.box(4, 1, 2, 6, 1, 2, spec.mouthHex);
    faceVol.set(3, 2, 2, spec.mouthHex);
    faceVol.set(7, 2, 2, spec.mouthHex);
    faceVol.set(1, 2, 2, spec.cheekHex, MAT_EMISSIVE);
    faceVol.set(9, 2, 2, spec.cheekHex, MAT_EMISSIVE);

    // Suspended 3D Multi-Faceted Octahedral Elemental Star Crystal Core + Orbiting Elemental Satellites
    const coreVol = new MicroVoxelVolume(9, 9, 9);
    coreVol.box(3, 3, 3, 5, 5, 5, spec.coreBaseHex, MAT_METAL);
    coreVol.box(4, 1, 4, 4, 7, 4, spec.coreGlowHex, MAT_EMISSIVE);
    coreVol.box(1, 4, 4, 7, 4, 4, spec.coreGlowHex, MAT_EMISSIVE);
    coreVol.box(4, 4, 1, 4, 4, 7, spec.coreGlowHex, MAT_EMISSIVE);
    coreVol.box(3, 4, 3, 5, 4, 5, 0xffffff, MAT_EMISSIVE);
    // Orbiting elemental crystal motes around the central core
    coreVol.set(1, 6, 6, spec.gleamHex, MAT_EMISSIVE);
    coreVol.set(7, 2, 2, spec.gleamHex, MAT_EMISSIVE);
    coreVol.set(7, 6, 2, spec.coreGlowHex, MAT_EMISSIVE);

    let crownTpl = null;
    if (spec.hasRoyalCrown) {
      // Exquisite Three-Pointed Jeweled Golden Crown (精巧三尖宝石金冠)
      const crownVol = new MicroVoxelVolume(11, 8, 11);
      const royalGoldFn = dither2(0xfacc15, 0xd97706, 160);
      // Burnished gold base circlet + crimson royal velvet inner cushion
      crownVol.cylinder(5, 5, 0, 1, 3.6, 3.8, royalGoldFn, MAT_METAL);
      crownVol.cylinder(5, 5, 1, 2, 2.8, 2.5, 0x991b1b, MAT_MATTE);
      // Low gilded rear filigree rim
      crownVol.box(3, 2, 2, 7, 2, 2, 0xeab308, MAT_METAL);
      crownVol.set(5, 3, 2, 0xfacc15, MAT_METAL);

      // Peak 1 (Center Sovereign Spire): tall sculpted gold peak + crimson ruby + star-pearl finial
      crownVol.box(4, 2, 8, 6, 3, 8, 0xfacc15, MAT_METAL);
      crownVol.box(5, 3, 8, 5, 6, 9, 0xfef08a, MAT_METAL);
      crownVol.set(5, 2, 9, 0xff2a55, MAT_EMISSIVE); // radiant crimson ruby brow jewel
      crownVol.set(5, 7, 9, 0xffffff, MAT_EMISSIVE); // central sovereign pearl finial

      // Peak 2 (Left Flared Royal Peak): sapphire-inlaid golden peak + pearl tip
      crownVol.box(1, 2, 5, 2, 3, 6, 0xfacc15, MAT_METAL);
      crownVol.box(1, 3, 6, 1, 5, 6, 0xfef08a, MAT_METAL);
      crownVol.set(1, 2, 7, 0x38bdf8, MAT_EMISSIVE); // azure sapphire side jewel
      crownVol.set(1, 6, 6, 0xfef9c3, MAT_EMISSIVE);

      // Peak 3 (Right Flared Royal Peak): emerald-inlaid golden peak + pearl tip
      crownVol.box(8, 2, 5, 9, 3, 6, 0xfacc15, MAT_METAL);
      crownVol.box(9, 3, 6, 9, 5, 6, 0xfef08a, MAT_METAL);
      crownVol.set(9, 2, 7, 0x34d399, MAT_EMISSIVE); // emerald star side jewel
      crownVol.set(9, 6, 6, 0xfef9c3, MAT_EMISSIVE);

      crownTpl = buildPartTemplate(id, 'crown', vs, { x: -5 * vs, y: 0, z: -5 * vs }, crownVol);
    }

    return {
      shell: buildPartTemplate(id, 'shell', vs, { x: -8 * vs, y: -1 * vs, z: -8 * vs }, shellVol),
      innerGel: innerGelTpl,
      face: buildPartTemplate(id, 'face', vs, { x: -5 * vs, y: -2 * vs, z: 0 }, faceVol),
      core: buildPartTemplate(id, 'core', vs, { x: -4 * vs, y: -4 * vs, z: -4 * vs }, coreVol),
      crown: crownTpl,
    };
  });

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'bodyGroup';
  root.add(bodyGroup);

  const shellPivot = spec.isMetallic
    ? makePartPivot('jellyShell', 0, 0, 0, parts.shell, mats)
    : makeJellyShellPivot('jellyShell', 0, 0, 0, parts.shell, mats, false);

  let innerGelPivot = null;
  if (parts.innerGel) {
    innerGelPivot = makeJellyShellPivot('innerGelPivot', 0, 0, 0, parts.innerGel, mats, true);
  }

  const baseCoreY = 5.0 * vs;
  const corePivot = makePartPivot('corePivot', 0, baseCoreY, 0, parts.core, mats);
  const headPivot = makePartPivot('headPivot', 0, 4.6 * vs, 5.4 * vs, parts.face, mats);
  if (innerGelPivot) {
    bodyGroup.add(corePivot, innerGelPivot, shellPivot, headPivot);
  } else {
    bodyGroup.add(corePivot, shellPivot, headPivot);
  }

  let crownPivot = null;
  const baseCrownY = 13.5 * vs;
  if (parts.crown) {
    crownPivot = makePartPivot('crownPivot', 0, baseCrownY, 0, parts.crown, mats);
    root.add(crownPivot);
  }

  return attachStandardRigBindings(
    root,
    id,
    'slime',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      corePivot,
      innerGelPivot,
      crownPivot,
      limbFL: shellPivot,
      limbFR: corePivot,
      limbBL: headPivot,
      limbBR: crownPivot || shellPivot,
      baseCoreY,
      baseCrownY,
      hopFreq: spec.hopFreq || 2.3,
      hopHeight: spec.hopHeight || 0.24,
    },
    animateJrpgSlimeRig
  );
}

/* ----------------------------------------------------------------------------
 * 36. treasure_mimic (伪装贪婪宝箱怪 — 0.050m)
 *     Riveted ironbound oak chest, spilled gold & gems, double staggered fangs, abyssal eyes & S-whip tongue
 * -------------------------------------------------------------------------- */
function buildTreasureMimicRig(materials, vs, variantSeed = 0) {
  const id = 'treasure_mimic';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const oakPlankFn = (x, y, z) => (((y + z) & 1) === 0 ? 0x704225 : 0x522e18);
    const ironBand = 0x27272a;
    const rivetSilver = 0x94a3b8;
    const goldTrim = 0xfacc15;

    const baseVol = new MicroVoxelVolume(15, 9, 12);
    baseVol.box(0, 0, 0, 14, 7, 11, oakPlankFn, MAT_MATTE);
    for (const bx of [0, 1, 7, 13, 14]) {
      baseVol.box(bx, 0, 0, bx, 7, 11, ironBand, MAT_METAL);
    }
    // Silver iron rivets & ornate gilded lock plate
    for (const rx of [1, 13]) {
      baseVol.set(rx, 2, 11, rivetSilver, MAT_METAL);
      baseVol.set(rx, 6, 11, rivetSilver, MAT_METAL);
    }
    baseVol.box(6, 4, 11, 8, 7, 11, goldTrim, MAT_METAL);
    baseVol.set(7, 5, 11, 0x09090b, MAT_METAL); // keyhole

    // Carve dark interior abyss + glittering spilled treasure hoard along inner throat
    baseVol.box(2, 2, 2, 12, 7, 9, 0x160712, MAT_MATTE);
    baseVol.box(3, 2, 8, 11, 3, 9, 0xeab308, MAT_METAL); // spilled gold coins
    baseVol.set(5, 3, 9, 0xff2a55, MAT_EMISSIVE); // ruby gem bait
    baseVol.set(9, 3, 9, 0x38bdf8, MAT_EMISSIVE); // sapphire gem bait

    // Abyssal golden-crimson cyclops eye + flanking violet demon eyes
    baseVol.box(6, 5, 5, 8, 6, 6, 0xfbbf24, MAT_EMISSIVE);
    baseVol.set(7, 5, 7, 0xdc2626, MAT_EMISSIVE);
    baseVol.set(3, 5, 6, 0xc084fc, MAT_EMISSIVE);
    baseVol.set(11, 5, 6, 0xc084fc, MAT_EMISSIVE);

    // Staggered curved ivory lower fangs
    for (const fx of [2, 4, 6, 8, 10, 12]) {
      baseVol.box(fx, 7, 10, fx, 8, 10, 0xfef3c7, MAT_MATTE);
    }
    for (const fz of [4, 6, 8]) {
      baseVol.set(1, 8, fz, 0xfef3c7, MAT_MATTE);
      baseVol.set(13, 8, fz, 0xfef3c7, MAT_MATTE);
    }

    // Hinged barrel-vaulted upper chest lid
    const lidVol = new MicroVoxelVolume(15, 8, 12);
    lidVol.box(0, 2, 0, 14, 5, 11, oakPlankFn, MAT_MATTE);
    lidVol.box(0, 6, 2, 14, 7, 9, oakPlankFn, MAT_MATTE);
    for (const bx of [0, 1, 7, 13, 14]) {
      lidVol.box(bx, 2, 0, bx, 5, 11, ironBand, MAT_METAL);
      lidVol.box(bx, 6, 2, bx, 7, 9, ironBand, MAT_METAL);
    }
    lidVol.set(1, 4, 11, rivetSilver, MAT_METAL);
    lidVol.set(13, 4, 11, rivetSilver, MAT_METAL);
    lidVol.box(6, 1, 11, 8, 3, 11, goldTrim, MAT_METAL);
    lidVol.box(2, 2, 2, 12, 4, 9, 0x2a0a18, MAT_MATTE);
    for (const fx of [3, 5, 7, 9, 11]) {
      lidVol.box(fx, 0, 10, fx, 1, 10, 0xffffff, MAT_MATTE);
    }
    for (const fz of [5, 7, 9]) {
      lidVol.set(1, 1, fz, 0xfef3c7, MAT_MATTE);
      lidVol.set(13, 1, fz, 0xfef3c7, MAT_MATTE);
    }

    // Sinuous S-curved glistening crimson whip tongue
    const tongueVol = new MicroVoxelVolume(5, 6, 13);
    const tongueFn = dither2(0xdc2626, 0xb91c1c, 148);
    sculptTaperedSegment(tongueVol, 2, 2, 1, 2, 4.2, 6.5, 1.55, 1.25, tongueFn);
    sculptTaperedSegment(tongueVol, 2, 4.2, 6.5, 2, 1.5, 10.5, 1.25, 0.85, 0xef4444);
    sculptTaperedSegment(tongueVol, 2, 1.5, 10.5, 2, 2.8, 12.0, 0.82, 0.55, 0xf87171);

    return {
      base: buildPartTemplate(id, 'base', vs, { x: -7.5 * vs, y: 0, z: -6 * vs }, baseVol),
      lid: buildPartTemplate(id, 'lid', vs, { x: -7.5 * vs, y: -2 * vs, z: 0 }, lidVol),
      tongue: buildPartTemplate(id, 'tongue', vs, { x: -2.5 * vs, y: -2 * vs, z: 0 }, tongueVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 0;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.base, mats);
  const upperLidPivot = makePartPivot('upperLidPivot', 0, 7.6 * vs, -5.5 * vs, parts.lid, mats);
  const tonguePivot = makePartPivot('tonguePivot', 0, 5.2 * vs, -1.0 * vs, parts.tongue, mats);
  bodyGroup.add(upperLidPivot, tonguePivot);
  root.add(bodyGroup);

  return attachStandardRigBindings(
    root,
    id,
    'mimic',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot: upperLidPivot,
      jawPivot: upperLidPivot,
      upperLidPivot,
      tonguePivot,
      limbFL: upperLidPivot,
      limbFR: tonguePivot,
      limbBL: bodyGroup,
      limbBR: bodyGroup,
      baseBodyY,
    },
    animateTreasureMimicRig
  );
}

/* ----------------------------------------------------------------------------
 * 37. giant_river_crab (灰港巨型铁钳河蟹 — 0.052m)
 * -------------------------------------------------------------------------- */
function buildGiantRiverCrabRig(materials, vs, variantSeed = 0) {
  const id = 'giant_river_crab';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const shellFn = dither3(0x9a3412, 0x1e3a4c, 0xc2410c);
    const bellyHex = 0xd6c7b2;

    const bodyVol = new MicroVoxelVolume(17, 8, 13);
    bodyVol.ellipsoid(8, 3.8, 6.5, 7.4, 3.0, 5.4, shellFn);
    bodyVol.ellipsoid(8, 2.0, 6.5, 5.6, 1.4, 4.2, bellyHex);
    for (const sx of [1, 3, 13, 15]) {
      bodyVol.set(sx, 4, 9, 0xea580c);
    }
    bodyVol.box(6, 5, 11, 6, 7, 11, 0x1e293b);
    bodyVol.box(10, 5, 11, 10, 7, 11, 0x1e293b);
    bodyVol.set(6, 7, 12, 0xfbbf24, MAT_EMISSIVE);
    bodyVol.set(10, 7, 12, 0xfbbf24, MAT_EMISSIVE);

    const clawRVol = new MicroVoxelVolume(8, 7, 13);
    sculptTaperedSegment(clawRVol, 2, 3, 1, 4, 3.5, 5, 1.5, 2.2, shellFn);
    clawRVol.ellipsoid(4, 3.2, 8.2, 3.0, 2.5, 3.8, dither2(0xc2410c, 0xea580c, 150));
    clawRVol.box(3, 1, 9, 5, 2, 12, 0xfef3c7);
    const dactylRVol = new MicroVoxelVolume(4, 4, 6);
    sculptTaperedSegment(dactylRVol, 2, 1, 0, 2, 2, 5, 1.3, 0.8, 0xea580c);
    dactylRVol.box(1, 0, 2, 2, 0, 5, 0xfef3c7);

    const clawLVol = new MicroVoxelVolume(5, 5, 10);
    sculptTaperedSegment(clawLVol, 3, 2.5, 1, 2, 2.5, 5, 1.1, 1.5, shellFn);
    clawLVol.ellipsoid(2, 2.5, 7.2, 1.8, 1.6, 2.4, 0xc2410c);
    clawLVol.box(2, 1, 8, 2, 3, 9, 0xfef3c7);

    const legLVol = new MicroVoxelVolume(10, 8, 3);
    sculptTaperedSegment(legLVol, 8, 4, 1, 4, 6.5, 1, 1.05, 0.9, shellFn);
    sculptTaperedSegment(legLVol, 4, 6.5, 1, 1, 0, 1, 0.9, 0.65, 0x7c2d12);

    const legRVol = new MicroVoxelVolume(10, 8, 3);
    sculptTaperedSegment(legRVol, 1, 4, 1, 5, 6.5, 1, 1.05, 0.9, shellFn);
    sculptTaperedSegment(legRVol, 5, 6.5, 1, 8, 0, 1, 0.9, 0.65, 0x7c2d12);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -8 * vs, y: -3 * vs, z: -6.5 * vs }, bodyVol),
      clawR: buildPartTemplate(id, 'clawR', vs, { x: -2 * vs, y: -3 * vs, z: -1 * vs }, clawRVol),
      dactylR: buildPartTemplate(id, 'dactylR', vs, { x: -2 * vs, y: -1 * vs, z: 0 }, dactylRVol),
      clawL: buildPartTemplate(id, 'clawL', vs, { x: -3 * vs, y: -2.5 * vs, z: -1 * vs }, clawLVol),
      legL: buildPartTemplate(id, 'legL', vs, { x: -8 * vs, y: -4 * vs, z: -1 * vs }, legLVol),
      legR: buildPartTemplate(id, 'legR', vs, { x: -1 * vs, y: -4 * vs, z: -1 * vs }, legRVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 4.5 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);

  const clawLPivot = makePartPivot('clawLPivot', -5.4 * vs, 0.5 * vs, 3.6 * vs, parts.clawL, mats);
  const clawRPivot = makePartPivot('clawRPivot', 5.6 * vs, 0.8 * vs, 3.8 * vs, parts.clawR, mats);
  const jawPivot = makePartPivot('jawPivot', 2.0 * vs, 1.5 * vs, 7.2 * vs, parts.dactylR, mats);
  clawRPivot.add(jawPivot);
  bodyGroup.add(clawLPivot, clawRPivot);

  const socketZs = [2.4, 0.8, -0.8, -2.4];
  const restLegYaws = [-0.32, -0.1, 0.14, 0.36];
  const leftLegs = [];
  const rightLegs = [];
  for (let i = 0; i < 4; i++) {
    const legL = makePartPivot('crabLegL' + (i + 1), -5.8 * vs, -0.5 * vs, socketZs[i] * vs, parts.legL, mats);
    const legR = makePartPivot('crabLegR' + (i + 1), 5.8 * vs, -0.5 * vs, socketZs[i] * vs, parts.legR, mats);
    legL.rotation.y = restLegYaws[i];
    legR.rotation.y = -restLegYaws[i];
    bodyGroup.add(legL, legR);
    leftLegs.push(legL);
    rightLegs.push(legR);
  }

  root.add(bodyGroup);

  return attachStandardRigBindings(
    root,
    id,
    'crustacean',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot: bodyGroup,
      jawPivot,
      clawLPivot,
      clawRPivot,
      leftLegs,
      rightLegs,
      legs: [...leftLegs, ...rightLegs],
      restLegYaws,
      limbFL: clawLPivot,
      limbFR: clawRPivot,
      limbBL: leftLegs[3],
      limbBR: rightLegs[3],
      baseBodyY,
    },
    animateGiantCrabRig
  );
}

/* ----------------------------------------------------------------------------
 * 38. griffon_skyhunter (狮鹫巡天兽 — 0.055m)
 *     Regal aquiline raptor crest & hooked golden beak, layered snow-and-gold wings & leonine hindquarters
 * -------------------------------------------------------------------------- */
function buildGriffonSkyhunterRig(materials, vs, variantSeed = 0) {
  const id = 'griffon_skyhunter';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const lionFur = dither3(0xb87b28, 0xdc9e3a, 0x8f5b1d);
    const lionBelly = dither2(0xfef3c7, 0xe7d2a8, 150);
    const eagleChest = dither2(0xffffff, 0xe2e8f0, 178);
    const wingCovert = dither3(0x78350f, 0xb45309, 0xd97706);

    const bodyVol = new MicroVoxelVolume(13, 12, 21);
    // Muscular tawny lion hindquarters & pale belly
    bodyVol.ellipsoid(6, 5.5, 6.8, 4.5, 3.9, 5.8, (x, y, z) => (y <= 3 ? lionBelly(x, y, z) : lionFur(x, y, z)));
    // Layered snowy-white & chestnut-gold feathered eagle breast & mantle
    bodyVol.ellipsoid(6, 6.2, 14.2, 4.9, 4.5, 5.4, (x, y, z) =>
      z >= 14 || y <= 4 || ((z + y) & 1) === 0 && z >= 12 ? eagleChest(x, y, z) : wingCovert(x, y, z)
    );

    const headVol = new MicroVoxelVolume(9, 11, 14);
    sculptTaperedSegment(headVol, 4, 1, 3.2, 4, 5.8, 5.6, 2.5, 2.25, eagleChest);
    headVol.ellipsoid(4, 6.4, 6.4, 2.95, 2.6, 3.3, eagleChest);
    // Swept aquiline ear-crest plumes
    sculptTaperedSegment(headVol, 2, 7.6, 5.2, 0.6, 10.0, 1.6, 0.9, 0.55, 0xf8fafc);
    sculptTaperedSegment(headVol, 6, 7.6, 5.2, 7.4, 10.0, 1.6, 0.9, 0.55, 0xf8fafc);
    // Sculpted golden cere & hooked dark-tipped raptor beak
    headVol.box(3, 5, 9, 5, 7, 10, 0xf59e0b);
    headVol.box(3, 5, 11, 5, 6, 12, 0xfacc15, MAT_METAL);
    headVol.set(4, 4, 13, 0x18181b, MAT_METAL); // sharp dark raptor beak hook
    // Fierce brow & glowing amber raptor eyes
    headVol.set(1, 7, 8, 0xcbd5e1);
    headVol.set(7, 7, 8, 0xcbd5e1);
    headVol.set(2, 6, 8, 0xfbbf24, MAT_EMISSIVE);
    headVol.set(6, 6, 8, 0xfbbf24, MAT_EMISSIVE);

    const jawVol = new MicroVoxelVolume(3, 2, 4);
    jawVol.box(1, 0, 0, 1, 1, 3, 0xca8a04);

    const wingL = sculptFeatheredWingVolume(true, 18, 12, 12, wingCovert, eagleChest, 0x3b1704);
    const wingR = sculptFeatheredWingVolume(false, 18, 12, 12, wingCovert, eagleChest, 0x3b1704);

    // Feathered thighs + golden scaled eagle forelegs + curved obsidian talons at y=0
    const foreVol = new MicroVoxelVolume(5, 12, 7);
    sculptTaperedSegment(foreVol, 2, 11, 2.5, 2, 5.2, 2.4, 1.85, 1.25, eagleChest);
    sculptTaperedSegment(foreVol, 2, 5.2, 2.4, 2, 1.2, 3.0, 1.05, 0.9, 0xeab308);
    for (const tx of [0, 2, 4]) {
      foreVol.box(tx, 0, 4, tx, 1, 6, 0x18181b, MAT_METAL);
    }

    // Muscular leonine hindlegs + tufted paws at y=0
    const hindVol = new MicroVoxelVolume(5, 12, 6);
    sculptTaperedSegment(hindVol, 2, 11, 2.6, 2, 5.5, 1.8, 1.95, 1.15, lionFur);
    sculptTaperedSegment(hindVol, 2, 5.5, 1.8, 2, 1.2, 2.8, 1.1, 0.95, lionFur);
    hindVol.box(1, 0, 2, 3, 1, 5, 0x92400e);

    // Flowing lion tail with dark chestnut brush tuft
    const tailVol = new MicroVoxelVolume(5, 5, 13);
    sculptTaperedSegment(tailVol, 2, 2, 12, 2, 2.8, 3.5, 1.05, 0.78, lionFur);
    tailVol.ellipsoid(2, 2.8, 1.8, 1.5, 1.5, 2.0, 0x451a03);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -6 * vs, y: -5.2 * vs, z: -10.5 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -4 * vs, y: -1.5 * vs, z: -3.2 * vs }, headVol),
      jaw: buildPartTemplate(id, 'jaw', vs, { x: -1 * vs, y: -1 * vs, z: 0 }, jawVol),
      wingL: buildPartTemplate(id, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(id, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      fore: buildPartTemplate(id, 'fore', vs, { x: -2 * vs, y: -11 * vs, z: -2.5 * vs }, foreVol),
      hind: buildPartTemplate(id, 'hind', vs, { x: -2 * vs, y: -11 * vs, z: -2.5 * vs }, hindVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -12 * vs }, tailVol),
    };
  });

  const root = new THREE.Group();
  const legY = 11.0 * vs;
  const bodyY = 11.7 * vs;
  const headY = 14.2 * vs;
  const headZ = 7.6 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const jawPivot = makePartPivot('jawPivot', 0, 3.2 * vs, 5.8 * vs, parts.jaw, mats);
  headPivot.add(jawPivot);

  const wingL = makePartPivot('wingL', -4.3 * vs, 3.5 * vs, 3.4 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 4.3 * vs, 3.5 * vs, 3.4 * vs, parts.wingR, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 1.5 * vs, -9.2 * vs, parts.tail, mats);
  bodyGroup.add(wingL, wingR, tailPivot);

  const limbFL = makePartPivot('limbFL', -3.6 * vs, legY, 5.4 * vs, parts.fore, mats);
  const limbFR = makePartPivot('limbFR', 3.6 * vs, legY, 5.4 * vs, parts.fore, mats);
  const limbBL = makePartPivot('limbBL', -3.4 * vs, legY, -5.8 * vs, parts.hind, mats);
  const limbBR = makePartPivot('limbBR', 3.4 * vs, legY, -5.8 * vs, parts.hind, mats);

  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'quadruped',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      jawPivot,
      wingL,
      wingR,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      hasWings: true,
      restWingAngle: 0.24,
      walkFreq: 8.6,
      walkAmp: 0.62,
      gait: 'gallop',
    },
    animateWildHerbivoreOrBeastRig
  );
}

/* ----------------------------------------------------------------------------
 * 39. frost_winter_wolf (霜脊极寒冬狼 — 0.054m)
 * -------------------------------------------------------------------------- */
function buildFrostWinterWolfRig(materials, vs, variantSeed = 0) {
  const id = 'frost_winter_wolf';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = pheno.coatMorphIndex === 0 ? id : `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec;

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const winterCoat = ms ? dither3(ms.coatA, ms.coatB, ms.accent) : dither3(0xf8fafc, 0xdbeafe, 0x93c5fd);
    const frostBelly = 0xffffff;

    const bodyVol = new MicroVoxelVolume(11, 11, 19);
    bodyVol.ellipsoid(5.5, 5.0, 12.0, 4.5, 4.1, 5.5, winterCoat);
    bodyVol.ellipsoid(5.5, 4.8, 5.8, 3.7, 3.3, 5.0, winterCoat);
    bodyVol.ellipsoid(5.5, 3.0, 10.0, 3.0, 1.8, 6.6, frostBelly);
    for (const sz of [5, 8, 11, 14, 16]) {
      bodyVol.line(5.5, 8, sz, 5.5, 10, sz - 1, 0.85, 0xe0f2fe);
      bodyVol.set(3, 8, sz, 0x7dd3fc);
      bodyVol.set(8, 8, sz, 0x7dd3fc);
    }

    const headVol = new MicroVoxelVolume(10, 10, 12);
    headVol.ellipsoid(5, 4.5, 4.5, 4.0, 3.4, 3.8, winterCoat);
    headVol.box(1, 3, 3, 2, 6, 5, 0xe0f2fe);
    headVol.box(8, 3, 3, 9, 6, 5, 0xe0f2fe);
    sculptTaperedSegment(headVol, 5, 4.0, 6.2, 5, 3.6, 10.6, 2.2, 1.3, winterCoat);
    headVol.set(5, 4, 11, 0x1e293b, MAT_METAL);
    headVol.set(4, 2, 10, 0xffffff);
    headVol.set(6, 2, 10, 0xffffff);
    headVol.set(3, 5, 7, 0x38bdf8, MAT_EMISSIVE);
    headVol.set(7, 5, 7, 0x38bdf8, MAT_EMISSIVE);
    headVol.box(2, 7, 2, 3, 9, 4, 0xdbeafe);
    headVol.box(7, 7, 2, 8, 9, 4, 0xdbeafe);

    const jawVol = new MicroVoxelVolume(4, 2, 6);
    jawVol.box(1, 0, 0, 2, 1, 5, 0xe2e8f0);
    jawVol.set(1, 1, 3, 0x7dd3fc, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(5, 5, 12);
    sculptTaperedSegment(tailVol, 2.5, 2.5, 11, 2.5, 2.0, 1, 1.8, 1.1, dither2(0xffffff, 0xbae6fd, 160));

    const legVol = new MicroVoxelVolume(4, 11, 5);
    sculptTaperedSegment(legVol, 2, 10, 2, 2, 2, 2.2, 1.65, 1.05, winterCoat);
    legVol.box(1, 0, 2, 2, 1, 4, 0xcbd5e1);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -5.5 * vs, y: -4.5 * vs, z: -9.5 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -5 * vs, y: -3.5 * vs, z: -2.5 * vs }, headVol),
      jaw: buildPartTemplate(id, 'jaw', vs, { x: -2 * vs, y: -1 * vs, z: 0 }, jawVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -2.5 * vs, y: -2.5 * vs, z: -11 * vs }, tailVol),
      leg: buildPartTemplate(id, 'leg', vs, { x: -2 * vs, y: -10 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 10.0 * vs;
  const bodyY = 10.6 * vs;
  const headY = 12.8 * vs;
  const headZ = 7.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const jawPivot = makePartPivot('jawPivot', 0, -0.8 * vs, 4.2 * vs, parts.jaw, mats);
  headPivot.add(jawPivot);

  const tailPivot = makePartPivot('tailPivot', 0, 1.5 * vs, -8.0 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -3.5 * vs, legY, 4.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.5 * vs, legY, 4.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.3 * vs, legY, -5.0 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.3 * vs, legY, -5.0 * vs, parts.leg, mats);

  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'quadruped',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      jawPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 10.2,
      walkAmp: 0.72,
      gait: 'gallop',
      pantInIdle: true,
      restTailPitch: -0.16,
    },
    animateWildHerbivoreOrBeastRig
  );
}

/* ----------------------------------------------------------------------------
 * 40. mossback_tortoise (苔背古树巨陆龟 — 0.055m)
 *     Hexagonal rocky carapace crowned with an exquisite miniature bonsai maple tree,
 *     glowing mithril/amethyst crystal clusters & bioluminescent spirit mushrooms!
 * -------------------------------------------------------------------------- */
function buildMossbackTortoiseRig(materials, vs, variantSeed = 0) {
  const id = 'mossback_tortoise';
  const mats = resolveRigMaterials(materials);

  const parts = getOrBuildCreatureParts(id, vs, () => {
    const scuteFn = (x, y, z) => {
      const gx = (x + (z >> 1)) % 4 === 0;
      const gz = z % 4 === 0;
      if (gx || gz) return 0x292524; // carved hexagonal scute grooves
      return dither2(0x44403c, 0x57534e, 145)(x, y, z);
    };
    const mossTurf = dither3(0x3f6212, 0x4d7c0f, 0x65a30d);
    const bonsaiBark = dither2(0x452c1e, 0x5c3a28, 140);
    const crimsonMaple = dither3(0xb91c1c, 0xdc2626, 0xea580c);
    const goldenMaple = dither3(0xd97706, 0xf59e0b, 0xfacc15);
    const scaleSkin = dither2(0x3f4e38, 0x526348, 145);

    const bodyVol = new MicroVoxelVolume(21, 22, 23);
    // Flanged marginal carapace rim, hexagonal rocky dome & weathered tan plastron
    bodyVol.ellipsoid(10, 3.2, 11.5, 9.3, 1.8, 10.2, scuteFn);
    bodyVol.ellipsoid(10, 4.8, 11.5, 8.6, 4.3, 9.6, scuteFn);
    bodyVol.ellipsoid(10, 1.8, 11.5, 7.2, 1.4, 8.0, 0xa89070);
    // Lush emerald moss cushion draping across upper carapace
    bodyVol.ellipsoid(10, 7.6, 11.5, 7.3, 2.3, 8.2, mossTurf);

    // Exquisite Gnarled Miniature Bonsai Maple Tree (exposed roots + S-curved trunk + 3 cloud foliage tiers)
    sculptTaperedSegment(bodyVol, 7, 8.2, 13.5, 9.2, 9.2, 11.5, 1.0, 1.3, bonsaiBark);
    sculptTaperedSegment(bodyVol, 12.2, 8.2, 10.0, 9.6, 9.2, 11.2, 0.95, 1.25, bonsaiBark);
    sculptTaperedSegment(bodyVol, 9.4, 8.6, 11.4, 7.6, 12.8, 10.2, 1.6, 1.18, bonsaiBark);
    sculptTaperedSegment(bodyVol, 7.6, 12.8, 10.2, 9.2, 16.5, 11.4, 1.15, 0.85, bonsaiBark);
    // Three asymmetrical windswept bonsai branches
    sculptTaperedSegment(bodyVol, 8.0, 12.4, 10.4, 4.8, 14.0, 9.2, 0.9, 0.62, bonsaiBark);
    sculptTaperedSegment(bodyVol, 8.4, 14.2, 10.8, 13.2, 15.6, 12.6, 0.85, 0.6, bonsaiBark);
    sculptTaperedSegment(bodyVol, 9.2, 16.5, 11.4, 8.6, 18.2, 12.0, 0.78, 0.55, bonsaiBark);

    // Tiered Japanese bonsai maple cloud-pads (scarlet-crimson & autumn-gold maple layers)
    bodyVol.ellipsoid(4.6, 14.8, 9.0, 3.2, 1.7, 2.9, crimsonMaple);
    bodyVol.ellipsoid(13.4, 16.3, 12.8, 3.4, 1.8, 3.0, goldenMaple);
    bodyVol.ellipsoid(8.6, 19.0, 11.6, 3.9, 2.1, 3.5, crimsonMaple);
    bodyVol.ellipsoid(9.8, 19.6, 12.4, 2.4, 1.4, 2.2, goldenMaple);

    // Multi-Spire Bioluminescent Mithril & Amethyst Crystal Geode Clusters on Carapace
    bodyVol.box(11, 8, 4, 14, 9, 7, 0x94a3b8, MAT_METAL); // metallic ore geode matrix
    sculptTaperedSegment(bodyVol, 12.5, 9, 5.5, 13.8, 14.2, 3.8, 1.05, 0.55, 0x38bdf8, MAT_EMISSIVE);
    sculptTaperedSegment(bodyVol, 11.6, 9, 5.0, 10.6, 12.8, 3.6, 0.88, 0.52, 0x7dd3fc, MAT_EMISSIVE);
    sculptTaperedSegment(bodyVol, 13.6, 9, 6.4, 15.2, 12.2, 6.8, 0.85, 0.5, 0xe0f2fe, MAT_EMISSIVE);

    // Secondary glowing amethyst crystal cluster on front-left shoulder ridge
    bodyVol.box(5, 8, 15, 6, 9, 16, 0x64748b, MAT_METAL);
    sculptTaperedSegment(bodyVol, 5.5, 9, 15.5, 4.2, 12.4, 16.8, 0.9, 0.52, 0xc084fc, MAT_EMISSIVE);
    bodyVol.set(6, 11, 16, 0xe9d5ff, MAT_EMISSIVE);

    // Glowing bioluminescent spirit mushrooms nestled in moss
    const shroomSpots = [
      [15, 8, 9, 0x2dd4bf],
      [6, 8, 7, 0x34d399],
      [13, 8, 16, 0xfbbf24],
    ];
    for (const [mx, my, mz, glowHex] of shroomSpots) {
      bodyVol.box(mx, my, mz, mx, my + 1, mz, 0xf1f5f9);
      bodyVol.box(mx - 1, my + 2, mz - 1, mx + 1, my + 2, mz + 1, glowHex, MAT_EMISSIVE);
    }

    const headVol = new MicroVoxelVolume(7, 7, 11);
    sculptTaperedSegment(headVol, 3, 2.5, 1, 3, 3.6, 6.5, 1.95, 2.15, scaleSkin);
    headVol.ellipsoid(3, 3.7, 7.4, 2.45, 2.15, 2.75, scaleSkin);
    headVol.box(2, 2, 9, 4, 3, 10, 0x292524); // ancient horned tortoise beak
    headVol.box(2, 5, 5, 4, 5, 8, mossTurf);
    headVol.set(1, 4, 8, 0xfbbf24, MAT_EMISSIVE);
    headVol.set(5, 4, 8, 0xfbbf24, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(4, 4, 6);
    sculptTaperedSegment(tailVol, 2, 2, 5, 2, 1.5, 1, 1.35, 0.7, scaleSkin);

    // Heavy scaled pillar legs with 3 distinct ivory claws flush at y = 0
    const legVol = new MicroVoxelVolume(5, 8, 6);
    legVol.cylinder(2, 2.5, 0, 7, 2.1, 1.9, scaleSkin);
    legVol.set(0, 0, 5, 0xe7e5e4);
    legVol.set(2, 0, 5, 0xe7e5e4);
    legVol.set(4, 0, 5, 0xe7e5e4);

    return {
      body: buildPartTemplate(id, 'body', vs, { x: -10 * vs, y: -2.4 * vs, z: -11.5 * vs }, bodyVol),
      head: buildPartTemplate(id, 'head', vs, { x: -3 * vs, y: -3 * vs, z: -1 * vs }, headVol),
      tail: buildPartTemplate(id, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -5 * vs }, tailVol),
      leg: buildPartTemplate(id, 'leg', vs, { x: -2 * vs, y: -7 * vs, z: -2.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 7.0 * vs;
  const bodyY = 7.2 * vs;
  const headY = 7.2 * vs;
  const headZ = 9.0 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.2 * vs, -9.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -6.6 * vs, legY, 5.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 6.6 * vs, legY, 5.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -6.4 * vs, legY, -5.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 6.4 * vs, legY, -5.8 * vs, parts.leg, mats);

  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    id,
    'quadruped',
    vs,
    variantSeed,
    {
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 4.8,
      walkAmp: 0.42,
      isHeavyTortoise: true,
      grazeHeadDrop: 2.2 * vs,
      grazePitch: 0.35,
    },
    animateWildHerbivoreOrBeastRig
  );
}

const EMERALD_SLIME_SPEC = {
  jellyA: 0x10b981,
  jellyB: 0x34d399,
  jellyC: 0x059669,
  tipHex: 0x6ee7b7,
  gleamHex: 0xd1fae5,
  eyeIrisHex: 0x064e3b,
  mouthHex: 0x065f46,
  cheekHex: 0x6ee7b7,
  coreBaseHex: 0x047857,
  coreGlowHex: 0xa7f3d0,
  hopFreq: 2.25,
  hopHeight: 0.23,
};

const RUBY_FLAME_SLIME_SPEC = {
  jellyA: 0xdc2626,
  jellyB: 0xf97316,
  jellyC: 0xb91c1c,
  tipHex: 0xff6d00,
  tipEmissive: true,
  gleamHex: 0xfef08a,
  eyeIrisHex: 0x450a0a,
  mouthHex: 0x7f1d1d,
  cheekHex: 0xfbbf24,
  coreBaseHex: 0x991b1b,
  coreGlowHex: 0xfef08a,
  hopFreq: 2.55,
  hopHeight: 0.27,
};

const SAPPHIRE_FROST_SLIME_SPEC = {
  jellyA: 0x0284c7,
  jellyB: 0x38bdf8,
  jellyC: 0x0369a1,
  tipHex: 0xbae6fd,
  gleamHex: 0xe0f2fe,
  eyeIrisHex: 0x0c4a6e,
  mouthHex: 0x075985,
  cheekHex: 0x7dd3fc,
  coreBaseHex: 0x0284c7,
  coreGlowHex: 0xe0f2fe,
  hopFreq: 2.15,
  hopHeight: 0.22,
};

const METAL_KING_SLIME_SPEC = {
  isMetallic: true,
  hasRoyalCrown: true,
  jellyA: 0xe2e8f0,
  jellyB: 0xf8fafc,
  jellyC: 0x94a3b8,
  tipHex: 0xffffff,
  gleamHex: 0xffffff,
  eyeIrisHex: 0x0f172a,
  mouthHex: 0x1e293b,
  cheekHex: 0x38bdf8,
  coreBaseHex: 0xcbd5e1,
  coreGlowHex: 0x7dd3fc,
  hopFreq: 3.1,
  hopHeight: 0.28,
};

/* ----------------------------------------------------------------------------
 * 41..60. V15 Nine-Terrain Biodiversity, Tameable Utility Mounts/Pack-Beasts,
 *         Marine/Volcanic/Alpine Fauna & Five Hostile Faction War-Beasts
 * -------------------------------------------------------------------------- */

function buildWildMustangHerdRig(materials, vs, variantSeed = 0) {
  const id = 'wild_mustang_herd';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const hasRelayBlanket = Math.abs(Math.trunc(Number(variantSeed) || 0)) >= 800000;
  const cacheId = `${id}__m${pheno.coatMorphIndex}${hasRelayBlanket ? '_relay' : ''}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.wild_mustang_herd[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatBase = dither2(ms.bodyA, ms.bodyB, 142);
    const coatFn = (x, y, z) => {
      if (ms.pattern === 'pinto' && ((z >= 7 && z <= 12 && y >= 5) || (x <= 2 && z >= 10))) {
        return ms.spotHex || 0xffffff;
      }
      if (ms.pattern === 'dapple' && ((x * 5 + y * 3 + z * 7) % 7 === 0) && y >= 4) {
        return ms.spotHex || 0x94a3b8;
      }
      if (y <= 2) return ms.belly;
      return coatBase(x, y, z);
    };

    const bodyVol = new MicroVoxelVolume(11, 12, 22);
    bodyVol.ellipsoid(5, 5.8, 11.0, 4.1, 3.9, 8.8, coatFn);
    bodyVol.ellipsoid(5, 6.4, 15.6, 4.3, 4.1, 4.2, coatFn);
    bodyVol.ellipsoid(5, 6.2, 5.6, 4.2, 4.0, 4.0, coatFn);
    if (hasRelayBlanket) {
      // Courier post saddle-cloth & rolled leather travel Satchel for roadside relay horses
      bodyVol.box(2, 8, 9, 8, 10, 14, dither2(0x1e3a8a, 0xb45309, 128), MAT_MATTE);
      bodyVol.box(1, 5, 10, 2, 8, 13, 0x78350f, MAT_MATTE);
      bodyVol.box(8, 5, 10, 9, 8, 13, 0x78350f, MAT_MATTE);
    }
    bakeAnatomicalContactAO(bodyVol, { strength: 0.28 });

    const headVol = new MicroVoxelVolume(9, 15, 14);
    sculptTaperedSegment(headVol, 4, 1, 2.8, 4, 8.8, 6.4, 2.45, 1.95, coatBase, MAT_MATTE);
    // Flowing mustang mane crest along dorsal neck
    for (let ny = 2; ny <= 10; ny++) {
      const mz = Math.max(1, Math.round(1.6 + (ny / 10) * 3.4));
      headVol.box(3, ny, mz, 5, ny + 1, mz + 1, ms.mane, MAT_MATTE);
    }
    headVol.ellipsoid(4, 9.6, 7.2, 2.35, 2.15, 3.0, coatBase);
    sculptTaperedSegment(headVol, 4, 9.0, 8.6, 4, 7.2, 12.6, 1.85, 1.25, coatBase, MAT_MATTE);
    if (ms.pattern === 'blaze' || ms.pattern === 'star') {
      headVol.box(4, 8, 9, 4, 10, ms.pattern === 'blaze' ? 12 : 10, 0xffffff, MAT_MATTE);
    }
    headVol.box(3, 6, 12, 5, 7, 13, 0x27272a, MAT_MATTE);
    headVol.set(2, 10, 8, 0x18181b, MAT_METAL);
    headVol.set(6, 10, 8, 0x18181b, MAT_METAL);
    headVol.set(2, 10, 9, 0xffffff);
    headVol.set(6, 10, 9, 0xffffff);
    bakeAnatomicalContactAO(headVol, { strength: 0.24 });

    const earVol = new MicroVoxelVolume(3, 5, 3);
    sculptTaperedSegment(earVol, 1, 0, 1, 1, 4, 1, 0.9, 0.55, coatBase);

    const tailVol = new MicroVoxelVolume(5, 10, 9);
    sculptTaperedSegment(tailVol, 2, 8, 8, 2, 5, 3, 1.35, 1.65, ms.mane, MAT_MATTE);
    sculptTaperedSegment(tailVol, 2, 5, 3, 2, 1, 1, 1.6, 0.95, ms.mane, MAT_MATTE);

    const legVol = new MicroVoxelVolume(4, 15, 5);
    sculptTaperedSegment(legVol, 2, 14, 2.4, 2, 7.2, 2.2, 1.52, 0.98, coatBase);
    sculptTaperedSegment(legVol, 2, 7.2, 2.2, 2, 2.0, 2.4, 0.95, 0.82, coatBase);
    legVol.box(1, 1, 2, 2, 3, 3, ms.sock);
    legVol.box(1, 0, 2, 2, 1, 4, 0x18181b, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -5.2 * vs, z: -11 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -1.5 * vs, z: -3.2 * vs }, headVol),
      ear: buildPartTemplate(cacheId, 'ear', vs, { x: -1 * vs, y: 0, z: -1 * vs }, earVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -8 * vs, z: -8 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -14 * vs, z: -2.4 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 14.0 * vs;
  const bodyY = 14.8 * vs;
  const headY = 16.8 * vs;
  const headZ = 7.4 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -1.6 * vs, 10.2 * vs, 3.6 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 1.6 * vs, 10.2 * vs, 3.6 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 2.6 * vs, -9.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.8 * vs, legY, 6.2 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.8 * vs, legY, 6.2 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.7 * vs, legY, -6.2 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.7 * vs, legY, -6.2 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 9.6,
      walkAmp: 0.66,
      gait: 'gallop',
      grazeHeadDrop: 8.4 * vs,
      grazePitch: 0.82,
      hasGrazingLookoutCycle: true,
      restEarFlare: 0.16,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildMeadowDonkeyRig(materials, vs, variantSeed = 0) {
  const id = 'meadow_donkey';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const hasPanniers = pheno.hasCargoPanniers;
  const cacheId = `${id}__m${pheno.coatMorphIndex}${hasPanniers ? '_pack' : ''}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.meadow_donkey[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatBase = dither2(ms.bodyA, ms.bodyB, 144);
    const coatFn = (x, y, z) => {
      if (y <= 2 && x >= 3 && x <= 7) return ms.belly;
      // Authentic donkey dorsal stripe + transverse shoulder cross-stripe (褐背十字纹)
      if (y >= 8 && x === 5 && z >= 3 && z <= 16) return ms.crossHex;
      if (z >= 12 && z <= 13 && y >= 5 && (x <= 2 || x >= 8 || y >= 8)) return ms.crossHex;
      return coatBase(x, y, z);
    };

    const bodyVol = new MicroVoxelVolume(15, 13, 19);
    bodyVol.ellipsoid(7, 5.4, 9.5, 3.9, 3.6, 7.6, (x, y, z) => coatFn(x - 2, y, z));
    bodyVol.ellipsoid(7, 3.0, 9.5, 2.8, 1.4, 6.2, ms.belly);

    if (hasPanniers) {
      // Wandering peddler woven bamboo cargo panniers, rolled dyed cloth bolts & brass trail bell
      const basketFn = dither2(0xb45309, 0xd97706, 136);
      bodyVol.box(4, 8, 6, 10, 10, 13, 0x7c2d12, MAT_MATTE); // saddle blanket
      bodyVol.box(1, 4, 6, 3, 9, 13, basketFn, MAT_MATTE); // left cargo pannier
      bodyVol.box(11, 4, 6, 13, 9, 13, basketFn, MAT_MATTE); // right cargo pannier
      bodyVol.box(2, 9, 7, 3, 11, 11, 0x2563eb, MAT_MATTE); // blue cloth roll
      bodyVol.box(11, 9, 7, 12, 11, 11, 0xdc2626, MAT_MATTE); // crimson spice sack
      bodyVol.box(5, 10, 8, 9, 12, 11, 0xfef3c7, MAT_MATTE); // top bedroll
      bodyVol.set(7, 5, 16, 0xfacc15, MAT_METAL); // brass donkey neck bell
    }
    bakeAnatomicalContactAO(bodyVol, { strength: 0.28 });

    const headVol = new MicroVoxelVolume(9, 12, 13);
    sculptTaperedSegment(headVol, 4, 1, 2.6, 4, 6.6, 5.6, 2.3, 1.9, coatBase);
    headVol.box(4, 3, 1, 4, 9, 4, ms.crossHex); // upright bristle donkey mane
    headVol.ellipsoid(4, 7.2, 6.6, 2.5, 2.3, 3.1, coatBase);
    sculptTaperedSegment(headVol, 4, 6.6, 8.0, 4, 5.4, 11.4, 1.95, 1.45, ms.muzzle);
    headVol.box(3, 4, 10, 5, 6, 12, ms.muzzle); // iconic mealy white donkey muzzle
    headVol.set(2, 8, 7, 0xffffff);
    headVol.set(6, 8, 7, 0xffffff);
    headVol.set(2, 7, 8, 0x18181b, MAT_METAL);
    headVol.set(6, 7, 8, 0x18181b, MAT_METAL);

    // Oversized expressive long donkey ears
    const earVol = new MicroVoxelVolume(3, 9, 3);
    sculptTaperedSegment(earVol, 1, 0, 1, 1, 8, 1, 1.05, 0.68, coatBase);
    earVol.box(1, 2, 2, 1, 6, 2, ms.muzzle);
    earVol.set(1, 8, 1, ms.crossHex);

    const tailVol = new MicroVoxelVolume(3, 7, 5);
    sculptTaperedSegment(tailVol, 1, 6, 4, 1, 2, 1, 0.85, 0.65, coatBase);
    tailVol.ellipsoid(1, 1.5, 1, 1.1, 1.3, 1.1, ms.crossHex); // tufted donkey tail switch

    const legVol = new MicroVoxelVolume(4, 11, 4);
    sculptTaperedSegment(legVol, 2, 10, 2, 2, 1.5, 2, 1.35, 0.85, coatBase);
    legVol.box(1, 0, 1, 2, 1, 3, 0x1c1917, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -4.8 * vs, z: -9.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -1.2 * vs, z: -3.0 * vs }, headVol),
      ear: buildPartTemplate(cacheId, 'ear', vs, { x: -1 * vs, y: 0, z: -1 * vs }, earVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -6 * vs, z: -4 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -10 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 10.0 * vs;
  const bodyY = 10.8 * vs;
  const headY = 12.6 * vs;
  const headZ = 6.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -1.8 * vs, 7.6 * vs, 3.0 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 1.8 * vs, 7.6 * vs, 3.0 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 1.8 * vs, -7.8 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.5 * vs, legY, 4.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.5 * vs, legY, 4.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.4 * vs, legY, -5.0 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.4 * vs, legY, -5.0 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: hasPanniers ? 7.2 : 8.4,
      walkAmp: 0.54,
      grazeHeadDrop: 6.2 * vs,
      grazePitch: 0.74,
      hasGrazingLookoutCycle: true,
      restEarFlare: 0.28,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildPastureWoolSheepRig(materials, vs, variantSeed = 0) {
  const id = 'pasture_wool_sheep';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.pasture_wool_sheep[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const fleeceFn = dither2(ms.woolA, ms.woolB, 150);
    const bodyVol = new MicroVoxelVolume(12, 11, 16);
    bodyVol.ellipsoid(5.5, 5.5, 8.0, 4.8, 4.3, 6.6, fleeceFn);
    bodyVol.ellipsoid(5.5, 6.2, 11.2, 4.5, 3.9, 3.6, fleeceFn);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.26 });

    const headVol = new MicroVoxelVolume(8, 8, 10);
    headVol.ellipsoid(3.5, 4.2, 4.2, 2.7, 2.4, 2.8, ms.skin);
    headVol.ellipsoid(3.5, 6.0, 3.8, 2.4, 1.5, 2.3, fleeceFn); // woolly crown cap
    sculptTaperedSegment(headVol, 3.5, 3.8, 5.4, 3.5, 3.2, 8.4, 1.8, 1.2, ms.skin);
    headVol.box(0, 4, 3, 1, 5, 5, ms.skin);
    headVol.box(6, 4, 3, 7, 5, 5, ms.skin);
    headVol.set(1, 5, 6, 0xfbbf24, MAT_EMISSIVE);
    headVol.set(6, 5, 6, 0xfbbf24, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(4, 4, 4);
    tailVol.sphere(2, 2, 2, 1.6, fleeceFn);

    const legVol = new MicroVoxelVolume(3, 8, 4);
    legVol.box(1, 5, 1, 2, 7, 2, fleeceFn);
    legVol.box(1, 1, 1, 2, 4, 2, ms.skin);
    legVol.box(1, 0, 1, 2, 1, 3, ms.hoof, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5.5 * vs, y: -4.8 * vs, z: -8 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3.5 * vs, y: -2.2 * vs, z: -2.2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -3 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1.5 * vs, y: -7 * vs, z: -1.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 7.0 * vs;
  const bodyY = 8.0 * vs;
  const headY = 9.4 * vs;
  const headZ = 5.4 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 1.2 * vs, -6.4 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);
  const limbFL = makePartPivot('limbFL', -2.5 * vs, legY, 3.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.5 * vs, legY, 3.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.4 * vs, legY, -4.0 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.4 * vs, legY, -4.0 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 7.8,
      walkAmp: 0.50,
      grazeHeadDrop: 4.8 * vs,
      grazePitch: 0.76,
      hasGrazingLookoutCycle: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildShepherdCollieDogRig(materials, vs, variantSeed = 0) {
  const id = 'shepherd_collie_dog';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.shepherd_collie_dog[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = (x, y, z) => {
      if (z >= 11 || y <= 2) return ms.ruff;
      return dither2(ms.coatA, ms.coatB, 144)(x, y, z);
    };
    const bodyVol = new MicroVoxelVolume(9, 9, 16);
    bodyVol.ellipsoid(4, 4.4, 8.0, 3.2, 3.0, 6.5, coatFn);
    bodyVol.ellipsoid(4, 4.8, 12.2, 3.5, 3.3, 3.0, ms.ruff); // plush white collie mane collar
    bakeAnatomicalContactAO(bodyVol, { strength: 0.24 });

    const headVol = new MicroVoxelVolume(9, 9, 11);
    headVol.ellipsoid(4, 4.2, 4.4, 3.1, 2.7, 3.2, dither2(ms.coatA, ms.tan, 160));
    headVol.box(4, 4, 4, 4, 7, 9, ms.ruff); // collie white blaze
    sculptTaperedSegment(headVol, 4, 3.6, 5.8, 4, 3.1, 9.8, 1.7, 0.95, ms.ruff);
    headVol.set(4, 3, 10, 0x09090b, MAT_METAL);
    headVol.set(2, 5, 6, 0x18181b, MAT_METAL);
    headVol.set(6, 5, 6, 0x18181b, MAT_METAL);
    headVol.set(2, 5, 7, 0xffffff);
    headVol.set(6, 5, 7, 0xffffff);
    headVol.box(1, 6, 3, 2, 8, 4, ms.coatA);
    headVol.box(6, 6, 3, 7, 8, 4, ms.coatA);

    const tailVol = new MicroVoxelVolume(4, 5, 11);
    sculptTaperedSegment(tailVol, 2, 3, 10, 2, 2, 3, 1.2, 1.4, ms.coatA);
    sculptTaperedSegment(tailVol, 2, 2, 3, 2, 3, 0, 1.3, 0.8, ms.ruff);

    const legVol = new MicroVoxelVolume(3, 9, 4);
    sculptTaperedSegment(legVol, 1, 8, 2, 1, 2, 2, 1.2, 0.85, ms.coatA);
    legVol.box(0, 0, 1, 2, 2, 3, ms.ruff);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3.8 * vs, z: -8 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -3 * vs, z: -2.4 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2.5 * vs, z: -10 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -8 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 8.0 * vs;
  const bodyY = 8.4 * vs;
  const headY = 10.2 * vs;
  const headZ = 5.8 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 1.2 * vs, -6.6 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);
  const limbFL = makePartPivot('limbFL', -2.2 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.2 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.1 * vs, legY, -4.5 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.1 * vs, legY, -4.5 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 11.2,
      walkAmp: 0.68,
      gait: 'gallop',
      pantInIdle: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildCoastalSeagullRig(materials, vs, variantSeed = 0) {
  const id = 'coastal_seagull';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.coastal_seagull[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const mantleFn = dither2(ms.mantleA, ms.mantleB, 145);
    const bodyVol = new MicroVoxelVolume(8, 7, 13);
    bodyVol.ellipsoid(4, 3.5, 6.5, 2.8, 2.5, 5.2, (x, y, z) => (y >= 4 && z <= 9 ? mantleFn(x, y, z) : ms.body));

    const headVol = new MicroVoxelVolume(6, 7, 9);
    sculptTaperedSegment(headVol, 3, 0.5, 3, 3, 4.2, 4.2, 1.5, 1.4, ms.body);
    headVol.ellipsoid(3, 4.8, 4.5, 1.9, 1.7, 2.1, ms.body);
    headVol.box(2, 4, 6, 3, 5, 8, ms.bill);
    headVol.set(3, 3, 8, 0xef4444); // classic red gonys spot on lower gull bill
    headVol.set(1, 5, 5, 0x0f172a, MAT_METAL);
    headVol.set(4, 5, 5, 0x0f172a, MAT_METAL);

    const tailVol = new MicroVoxelVolume(5, 3, 5);
    sculptTaperedSegment(tailVol, 2, 1.5, 4, 2, 1.5, 0, 1.6, 0.9, ms.body);

    const wingL = sculptFeatheredWingVolume(true, 15, 7, 10, mantleFn, ms.body, ms.tip);
    const wingR = sculptFeatheredWingVolume(false, 15, 7, 10, mantleFn, ms.body, ms.tip);

    const legVol = new MicroVoxelVolume(3, 5, 4);
    legVol.box(1, 1, 1, 1, 4, 1, 0xf59e0b);
    legVol.box(0, 0, 1, 2, 0, 3, 0xf59e0b);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3 * vs, z: -6.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -0.5 * vs, z: -3.5 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1.5 * vs, z: -4 * vs }, tailVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -4 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 4.0 * vs;
  const baseBodyY = 5.0 * vs;
  const baseHeadY = 6.2 * vs;
  const baseHeadZ = 3.5 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.5 * vs, -4.8 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -2.4 * vs, 1.4 * vs, 1.2 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 2.4 * vs, 1.4 * vs, 1.2 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);
  const limbBL = makePartPivot('limbBL', -1.2 * vs, baseLegY, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.2 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'waterfowl',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: 2.2 * vs,
      swimHeadY: 3.4 * vs,
      swimLegY: 1.2 * vs,
      isWadingHeron: false,
    },
    animateWaterfowlWaderRig
  );
}

function buildBeachSandCrabRig(materials, vs, variantSeed = 0) {
  const id = 'beach_sand_crab';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.beach_sand_crab[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const shellFn = dither2(ms.shellA, ms.shellB, 146);
    const bodyVol = new MicroVoxelVolume(13, 8, 11);
    bodyVol.ellipsoid(6, 3.4, 5.5, 5.2, 2.4, 4.2, shellFn);
    bodyVol.box(4, 5, 8, 4, 7, 8, ms.shellA);
    bodyVol.box(8, 5, 8, 8, 7, 8, ms.shellA);
    bodyVol.set(4, 7, 9, 0x09090b, MAT_METAL);
    bodyVol.set(8, 7, 9, 0x09090b, MAT_METAL);

    const clawVol = new MicroVoxelVolume(5, 5, 9);
    sculptTaperedSegment(clawVol, 2, 2, 1, 2, 2.5, 5, 1.1, 1.5, shellFn);
    clawVol.ellipsoid(2, 2.4, 6.8, 1.7, 1.5, 2.0, ms.claw);

    const legLVol = new MicroVoxelVolume(8, 6, 3);
    sculptTaperedSegment(legLVol, 6, 3, 1, 3, 5, 1, 0.9, 0.75, shellFn);
    sculptTaperedSegment(legLVol, 3, 5, 1, 1, 0, 1, 0.75, 0.55, ms.claw);

    const legRVol = new MicroVoxelVolume(8, 6, 3);
    sculptTaperedSegment(legRVol, 1, 3, 1, 4, 5, 1, 0.9, 0.75, shellFn);
    sculptTaperedSegment(legRVol, 4, 5, 1, 6, 0, 1, 0.75, 0.55, ms.claw);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -2.6 * vs, z: -5.5 * vs }, bodyVol),
      claw: buildPartTemplate(cacheId, 'claw', vs, { x: -2 * vs, y: -2 * vs, z: -1 * vs }, clawVol),
      legL: buildPartTemplate(cacheId, 'legL', vs, { x: -6 * vs, y: -3 * vs, z: -1 * vs }, legLVol),
      legR: buildPartTemplate(cacheId, 'legR', vs, { x: -1 * vs, y: -3 * vs, z: -1 * vs }, legRVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 3.5 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const clawLPivot = makePartPivot('clawLPivot', -4.0 * vs, 0.4 * vs, 2.8 * vs, parts.claw, mats);
  const clawRPivot = makePartPivot('clawRPivot', 4.0 * vs, 0.4 * vs, 2.8 * vs, parts.claw, mats);
  bodyGroup.add(clawLPivot, clawRPivot);

  const socketZs = [1.8, 0.6, -0.6, -1.8];
  const restLegYaws = [-0.3, -0.1, 0.12, 0.32];
  const leftLegs = [];
  const rightLegs = [];
  for (let i = 0; i < 4; i++) {
    const lL = makePartPivot('crabLegL' + (i + 1), -4.2 * vs, -0.4 * vs, socketZs[i] * vs, parts.legL, mats);
    const lR = makePartPivot('crabLegR' + (i + 1), 4.2 * vs, -0.4 * vs, socketZs[i] * vs, parts.legR, mats);
    lL.rotation.y = restLegYaws[i];
    lR.rotation.y = -restLegYaws[i];
    bodyGroup.add(lL, lR);
    leftLegs.push(lL);
    rightLegs.push(lR);
  }
  root.add(bodyGroup);

  return attachStandardRigBindings(
    root,
    cacheId,
    'crustacean',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot: bodyGroup,
      clawLPivot,
      clawRPivot,
      leftLegs,
      rightLegs,
      legs: [...leftLegs, ...rightLegs],
      restLegYaws,
      limbFL: clawLPivot,
      limbFR: clawRPivot,
      limbBL: leftLegs[3],
      limbBR: rightLegs[3],
      baseBodyY,
    },
    animateGiantCrabRig
  );
}

function buildOffshoreLeapingDolphinRig(materials, vs, variantSeed = 0) {
  const id = 'offshore_leaping_dolphin';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.offshore_leaping_dolphin[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const backFn = dither2(ms.backA, ms.backB, 146);
    const bodyVol = new MicroVoxelVolume(9, 10, 22);
    bodyVol.ellipsoid(4, 4.2, 11.2, 3.1, 2.8, 8.2, (x, y, z) => (y <= 3 ? ms.belly : backFn(x, y, z)));
    // Bottlenose dolphin rostrum beak & curved falcate dorsal fin
    sculptTaperedSegment(bodyVol, 4, 3.8, 17.8, 4, 3.5, 21.0, 1.5, 0.85, backFn);
    sculptTaperedSegment(bodyVol, 4, 6.5, 11.0, 4, 9.2, 8.4, 1.2, 0.55, ms.backA);
    bodyVol.set(2, 5, 17, 0x09090b, MAT_METAL);
    bodyVol.set(6, 5, 17, 0x09090b, MAT_METAL);

    const finLVol = new MicroVoxelVolume(5, 2, 5);
    sculptTaperedSegment(finLVol, 4, 1, 3, 0, 0, 1, 1.1, 0.55, ms.backA);
    const finRVol = new MicroVoxelVolume(5, 2, 5);
    sculptTaperedSegment(finRVol, 0, 1, 3, 4, 0, 1, 1.1, 0.55, ms.backA);

    const flukeVol = new MicroVoxelVolume(9, 2, 5);
    sculptTaperedSegment(flukeVol, 4, 1, 4, 0, 1, 1, 1.1, 0.6, ms.backA);
    sculptTaperedSegment(flukeVol, 4, 1, 4, 8, 1, 1, 1.1, 0.6, ms.backA);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -4 * vs, z: -11 * vs }, bodyVol),
      finL: buildPartTemplate(cacheId, 'finL', vs, { x: -4 * vs, y: -1 * vs, z: -2.5 * vs }, finLVol),
      finR: buildPartTemplate(cacheId, 'finR', vs, { x: 0, y: -1 * vs, z: -2.5 * vs }, finRVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -4 * vs, y: -1 * vs, z: -4.5 * vs }, flukeVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'bodyGroup';
  root.add(bodyGroup);

  const fishPivot = makePartPivot('dolphin_body', 0, 0, 0, parts.body, mats);
  const finL = makePartPivot('finL', -2.6 * vs, -1.0 * vs, 3.0 * vs, parts.finL, mats);
  const finR = makePartPivot('finR', 2.6 * vs, -1.0 * vs, 3.0 * vs, parts.finR, mats);
  const tailFin = makePartPivot('tailPivot', 0, -0.4 * vs, -8.5 * vs, parts.tail, mats);
  fishPivot.add(finL, finR, tailFin);
  bodyGroup.add(fishPivot);

  const fishEntries = [
    { fishPivot, tailFin, finL, finR, baseX: 0, baseY: 0, baseZ: 0, swimFreq: 6.4, phaseOffset: 0 },
  ];

  return attachStandardRigBindings(
    root,
    cacheId,
    'aquatic_school',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot: fishPivot,
      tailPivot: tailFin,
      wingL: finL,
      wingR: finR,
      limbFL: finL,
      limbFR: finR,
      limbBL: tailFin,
      limbBR: tailFin,
      fishPivots: [fishPivot],
      fishEntries,
    },
    animateUnderwaterFishSchoolRig
  );
}

function buildPlateauWoollyYakRig(materials, vs, variantSeed = 0) {
  const id = 'plateau_woolly_yak';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const asymBucket = Math.abs(Math.trunc(Number(variantSeed) || 0)) % 3;
  const cacheId = `${id}__m${pheno.coatMorphIndex}a${asymBucket}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.plateau_woolly_yak[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = dither2(ms.coatA, ms.coatB, 140);
    const bodyVol = new MicroVoxelVolume(15, 14, 21);
    bodyVol.ellipsoid(7, 7.2, 10.5, 5.8, 4.8, 8.6, coatFn);
    bodyVol.ellipsoid(7, 9.4, 14.2, 5.2, 4.4, 4.6, coatFn); // massive plateau yak shoulder hump
    // Shaggy ground-draping flank & belly wool skirt
    bodyVol.box(2, 2, 4, 12, 6, 17, ms.skirt, MAT_MATTE);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.32 });

    const headVol = new MicroVoxelVolume(17, 13, 12);
    headVol.ellipsoid(8, 5.6, 5.2, 3.8, 3.6, 3.8, coatFn);
    sculptTaperedSegment(headVol, 8, 4.6, 6.6, 8, 3.6, 10.2, 2.8, 2.1, ms.skirt);
    headVol.set(5, 6, 7, 0xfbbf24, MAT_EMISSIVE);
    headVol.set(11, 6, 7, 0xfbbf24, MAT_EMISSIVE);
    // Asymmetric sweeping curved yak horns
    for (const side of [-1, 1]) {
      const hScale = asymBucket === 1 && side === -1 ? 0.82 : asymBucket === 2 && side === 1 ? 0.84 : 1.0;
      const midX = 8 + side * (5.2 * hScale);
      const tipX = 8 + side * (6.8 * hScale);
      sculptTaperedSegment(headVol, 8 + side * 2.4, 7.4, 5.0, midX, 7.8, 6.2, 1.25, 0.95, ms.horn, MAT_METAL);
      sculptTaperedSegment(headVol, midX, 7.8, 6.2, tipX, 11.4 * hScale, 7.6, 0.95, 0.55, ms.horn, MAT_METAL);
    }

    const tailVol = new MicroVoxelVolume(5, 8, 6);
    sculptTaperedSegment(tailVol, 2, 7, 5, 2, 1, 1, 1.8, 2.2, ms.skirt);

    const legVol = new MicroVoxelVolume(5, 10, 5);
    legVol.cylinder(2, 2, 1, 9, 2.0, 1.8, ms.skirt);
    legVol.box(1, 0, 1, 3, 1, 4, 0x18181b, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -5.2 * vs, z: -10.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -8 * vs, y: -4.2 * vs, z: -2.4 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -7 * vs, z: -5 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -9 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 9.0 * vs;
  const bodyY = 9.6 * vs;
  const headY = 10.6 * vs;
  const headZ = 8.0 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 2.2 * vs, -8.8 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);
  const limbFL = makePartPivot('limbFL', -3.8 * vs, legY, 5.4 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.8 * vs, legY, 5.4 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.6 * vs, legY, -5.6 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.6 * vs, legY, -5.6 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 6.4,
      walkAmp: 0.48,
      grazeHeadDrop: 3.6 * vs,
      grazePitch: 0.52,
      goreAttack: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildWildCliffGriffonRig(materials, vs, variantSeed = 0) {
  const id = 'wild_cliff_griffon';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.wild_cliff_griffon[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const lionFur = dither2(ms.lionA, ms.lionB, 145);
    const eagleChest = dither2(ms.plume, 0xe2e8f0, 175);
    const wingCovert = dither2(ms.wingA, ms.lionA, 142);

    const bodyVol = new MicroVoxelVolume(13, 12, 21);
    bodyVol.ellipsoid(6, 5.5, 6.8, 4.5, 3.9, 5.8, lionFur);
    bodyVol.ellipsoid(6, 6.3, 14.2, 4.9, 4.5, 5.4, (x, y, z) => (z >= 14 || y <= 4 ? eagleChest(x, y, z) : wingCovert(x, y, z)));
    bakeAnatomicalContactAO(bodyVol, { strength: 0.28 });

    const headVol = new MicroVoxelVolume(9, 11, 14);
    sculptTaperedSegment(headVol, 4, 1, 3.2, 4, 5.8, 5.6, 2.5, 2.25, eagleChest);
    headVol.ellipsoid(4, 6.4, 6.4, 2.95, 2.6, 3.3, eagleChest);
    sculptTaperedSegment(headVol, 2, 7.6, 5.2, 0.5, 10.4, 1.4, 0.92, 0.52, ms.plume);
    sculptTaperedSegment(headVol, 6, 7.6, 5.2, 7.5, 10.4, 1.4, 0.92, 0.52, ms.plume);
    headVol.box(3, 5, 9, 5, 7, 10, 0xf59e0b);
    headVol.box(3, 5, 11, 5, 6, 12, 0xfacc15, MAT_METAL);
    headVol.set(4, 4, 13, 0x18181b, MAT_METAL);
    headVol.set(2, 6, 8, 0xfbbf24, MAT_EMISSIVE);
    headVol.set(6, 6, 8, 0xfbbf24, MAT_EMISSIVE);

    const jawVol = new MicroVoxelVolume(3, 2, 4);
    jawVol.box(1, 0, 0, 1, 1, 3, 0xca8a04);

    const wingL = sculptFeatheredWingVolume(true, 19, 12, 12, wingCovert, eagleChest, 0x1e293b);
    const wingR = sculptFeatheredWingVolume(false, 19, 12, 12, wingCovert, eagleChest, 0x1e293b);

    const foreVol = new MicroVoxelVolume(5, 12, 7);
    sculptTaperedSegment(foreVol, 2, 11, 2.5, 2, 5.2, 2.4, 1.85, 1.25, eagleChest);
    sculptTaperedSegment(foreVol, 2, 5.2, 2.4, 2, 1.2, 3.0, 1.05, 0.9, 0xeab308);
    for (const tx of [0, 2, 4]) foreVol.box(tx, 0, 4, tx, 1, 6, 0x18181b, MAT_METAL);

    const hindVol = new MicroVoxelVolume(5, 12, 6);
    sculptTaperedSegment(hindVol, 2, 11, 2.6, 2, 1.2, 2.6, 1.9, 0.95, lionFur);
    hindVol.box(1, 0, 2, 3, 1, 5, ms.wingA);

    const tailVol = new MicroVoxelVolume(5, 5, 13);
    sculptTaperedSegment(tailVol, 2, 2, 12, 2, 2.8, 3.5, 1.05, 0.78, lionFur);
    tailVol.ellipsoid(2, 2.8, 1.8, 1.5, 1.5, 2.0, ms.wingA);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -5.2 * vs, z: -10.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -1.5 * vs, z: -3.2 * vs }, headVol),
      jaw: buildPartTemplate(cacheId, 'jaw', vs, { x: -1 * vs, y: -1 * vs, z: 0 }, jawVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      fore: buildPartTemplate(cacheId, 'fore', vs, { x: -2 * vs, y: -11 * vs, z: -2.5 * vs }, foreVol),
      hind: buildPartTemplate(cacheId, 'hind', vs, { x: -2 * vs, y: -11 * vs, z: -2.5 * vs }, hindVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -12 * vs }, tailVol),
    };
  });

  const root = new THREE.Group();
  const legY = 11.0 * vs;
  const bodyY = 11.7 * vs;
  const headY = 14.2 * vs;
  const headZ = 7.6 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const jawPivot = makePartPivot('jawPivot', 0, 3.2 * vs, 5.8 * vs, parts.jaw, mats);
  headPivot.add(jawPivot);
  const wingL = makePartPivot('wingL', -4.3 * vs, 3.5 * vs, 3.4 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 4.3 * vs, 3.5 * vs, 3.4 * vs, parts.wingR, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 1.5 * vs, -9.2 * vs, parts.tail, mats);
  bodyGroup.add(wingL, wingR, tailPivot);

  const limbFL = makePartPivot('limbFL', -3.6 * vs, legY, 5.4 * vs, parts.fore, mats);
  const limbFR = makePartPivot('limbFR', 3.6 * vs, legY, 5.4 * vs, parts.fore, mats);
  const limbBL = makePartPivot('limbBL', -3.4 * vs, legY, -5.8 * vs, parts.hind, mats);
  const limbBR = makePartPivot('limbBR', 3.4 * vs, legY, -5.8 * vs, parts.hind, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      jawPivot,
      wingL,
      wingR,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      hasWings: true,
      restWingAngle: 0.22,
      walkFreq: 8.4,
      walkAmp: 0.62,
      gait: 'gallop',
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildHighlandHuntingFalconRig(materials, vs, variantSeed = 0) {
  const id = 'highland_hunting_falcon';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.highland_hunting_falcon[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const backFn = dither2(ms.backA, ms.backB, 146);
    const bodyVol = new MicroVoxelVolume(8, 8, 12);
    bodyVol.ellipsoid(4, 4.0, 6.0, 2.7, 2.7, 4.8, (x, y, z) => (y <= 3 || z >= 9 ? ms.breast : backFn(x, y, z)));

    const headVol = new MicroVoxelVolume(6, 7, 8);
    headVol.ellipsoid(3, 4.0, 4.0, 2.0, 1.9, 2.2, backFn);
    headVol.box(2, 2, 4, 4, 4, 5, ms.breast);
    headVol.set(1, 3, 5, 0x09090b); // peregrine dark malar tear stripe
    headVol.set(5, 3, 5, 0x09090b);
    headVol.box(3, 3, 6, 3, 4, 7, ms.beak, MAT_METAL);
    headVol.set(3, 2, 7, 0x18181b, MAT_METAL);
    headVol.set(1, 4, 5, 0xfbbf24, MAT_EMISSIVE);
    headVol.set(5, 4, 5, 0xfbbf24, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(5, 3, 7);
    sculptTaperedSegment(tailVol, 2, 1.5, 6, 2, 1.5, 0, 1.5, 0.85, backFn);

    const wingL = sculptFeatheredWingVolume(true, 14, 7, 9, backFn, ms.backA, 0x0f172a);
    const wingR = sculptFeatheredWingVolume(false, 14, 7, 9, backFn, ms.backA, 0x0f172a);

    const legVol = new MicroVoxelVolume(3, 5, 4);
    legVol.box(1, 1, 1, 1, 4, 1, 0xfacc15);
    legVol.box(0, 0, 1, 2, 0, 3, 0x18181b, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3.5 * vs, z: -6 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -1 * vs, z: -3 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1.5 * vs, z: -6 * vs }, tailVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -4 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 4.0 * vs;
  const baseBodyY = 5.2 * vs;
  const baseHeadY = 6.8 * vs;
  const baseHeadZ = 3.2 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.4 * vs, -4.4 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -2.4 * vs, 1.4 * vs, 1.2 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 2.4 * vs, 1.4 * vs, 1.2 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);
  const limbBL = makePartPivot('limbBL', -1.2 * vs, baseLegY, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.2 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'waterfowl',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: baseBodyY,
      swimHeadY: baseHeadY,
      swimLegY: baseLegY,
      isWadingHeron: false,
    },
    animateWaterfowlWaderRig
  );
}

function buildGlacialMammothCalfRig(materials, vs, variantSeed = 0) {
  const id = 'glacial_mammoth_calf';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.glacial_mammoth_calf[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const furFn = dither2(ms.furA, ms.furB, 142);
    const bodyVol = new MicroVoxelVolume(14, 14, 18);
    bodyVol.ellipsoid(6.5, 6.8, 9.0, 5.4, 5.0, 7.6, furFn);
    bodyVol.ellipsoid(6.5, 9.2, 12.6, 4.8, 4.2, 4.2, furFn); // characteristic high woolly mammoth shoulder dome
    bodyVol.box(2, 2, 4, 11, 5, 14, ms.under, MAT_MATTE);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.30 });

    const headVol = new MicroVoxelVolume(11, 14, 14);
    headVol.ellipsoid(5, 8.8, 4.8, 3.8, 4.0, 3.8, furFn);
    // Articulated curling woolly baby mammoth trunk
    sculptTaperedSegment(headVol, 5, 7.2, 7.2, 5, 3.2, 10.4, 2.0, 1.35, furFn);
    sculptTaperedSegment(headVol, 5, 3.2, 10.4, 5, 2.2, 12.2, 1.3, 1.0, furFn);
    // Budding curved ivory calf tusks
    sculptTaperedSegment(headVol, 3, 5.2, 7.6, 2.2, 4.8, 11.2, 0.9, 0.55, ms.tusk, MAT_METAL);
    sculptTaperedSegment(headVol, 7, 5.2, 7.6, 7.8, 4.8, 11.2, 0.9, 0.55, ms.tusk, MAT_METAL);
    headVol.box(0, 6, 3, 1, 10, 6, ms.under); // small frost-proof mammoth ears
    headVol.box(9, 6, 3, 10, 10, 6, ms.under);
    headVol.set(3, 8, 7, 0x18181b, MAT_METAL);
    headVol.set(7, 8, 7, 0x18181b, MAT_METAL);

    const tailVol = new MicroVoxelVolume(3, 6, 4);
    sculptTaperedSegment(tailVol, 1, 5, 3, 1, 1, 1, 1.0, 1.2, ms.under);

    const legVol = new MicroVoxelVolume(5, 10, 5);
    legVol.cylinder(2, 2, 0, 9, 2.1, 2.0, furFn);
    legVol.set(1, 0, 4, ms.tusk);
    legVol.set(3, 0, 4, ms.tusk);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6.5 * vs, y: -5.4 * vs, z: -9 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -5.6 * vs, z: -2.4 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -5 * vs, z: -3 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -9 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 9.0 * vs;
  const bodyY = 9.8 * vs;
  const headY = 11.6 * vs;
  const headZ = 6.8 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 1.4 * vs, -7.4 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);
  const limbFL = makePartPivot('limbFL', -3.6 * vs, legY, 4.6 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.6 * vs, legY, 4.6 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.5 * vs, legY, -4.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.5 * vs, legY, -4.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 5.8,
      walkAmp: 0.44,
      isHeavyTortoise: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildMagmaSalamanderRig(materials, vs, variantSeed = 0) {
  const id = 'magma_salamander';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.magma_salamander[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const hideFn = dither2(ms.hideA, ms.hideB, 144);
    const bodyVol = new MicroVoxelVolume(11, 8, 19);
    bodyVol.ellipsoid(5, 3.6, 9.5, 4.0, 2.6, 8.2, hideFn);
    // Glowing magma veins & dorsal flame fin spine
    for (let z = 3; z <= 16; z += 2) {
      bodyVol.set(5, 6, z, ms.glow, MAT_EMISSIVE);
      bodyVol.set(3 + (z % 3), 5, z, ms.crest, MAT_EMISSIVE);
    }
    bakeAnatomicalContactAO(bodyVol, { strength: 0.25 });

    const headVol = new MicroVoxelVolume(11, 8, 11);
    headVol.ellipsoid(5, 3.6, 5.2, 3.6, 2.3, 4.4, hideFn);
    // Glowing external fire-gill frills
    sculptTaperedSegment(headVol, 2, 4.5, 3.5, 0, 6.5, 1.5, 0.9, 0.55, ms.glow, MAT_EMISSIVE);
    sculptTaperedSegment(headVol, 8, 4.5, 3.5, 10, 6.5, 1.5, 0.9, 0.55, ms.glow, MAT_EMISSIVE);
    headVol.set(3, 5, 7, 0xfef08a, MAT_EMISSIVE);
    headVol.set(7, 5, 7, 0xfef08a, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(5, 5, 14);
    sculptTaperedSegment(tailVol, 2, 2.5, 13, 2, 1.8, 1, 2.1, 0.65, hideFn);
    for (let tz = 2; tz <= 12; tz += 3) tailVol.set(2, 4, tz, ms.glow, MAT_EMISSIVE);

    const legVol = new MicroVoxelVolume(5, 6, 5);
    sculptTaperedSegment(legVol, 1, 5, 2, 3, 1, 3, 1.3, 0.95, hideFn);
    legVol.set(4, 0, 4, ms.glow, MAT_EMISSIVE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -2.8 * vs, z: -9.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -2.6 * vs, z: -2.2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -13 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -5 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 5.0 * vs;
  const bodyY = 5.2 * vs;
  const headY = 5.6 * vs;
  const headZ = 7.4 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.4 * vs, -8.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);
  const limbFL = makePartPivot('limbFL', -3.8 * vs, legY, 4.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.8 * vs, legY, 4.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.8 * vs, legY, -4.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.8 * vs, legY, -4.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 9.2,
      walkAmp: 0.58,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildObsidianLavaScorpionRig(materials, vs, variantSeed = 0) {
  const id = 'obsidian_lava_scorpion';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.obsidian_lava_scorpion[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const shellFn = dither2(ms.shellA, ms.shellB, 140);
    const bodyVol = new MicroVoxelVolume(15, 16, 19);
    bodyVol.ellipsoid(7, 3.8, 9.5, 5.2, 2.6, 6.8, shellFn, MAT_METAL);
    // Overhead segmented scorpion metasoma tail + glowing magma venom stinger
    sculptTaperedSegment(bodyVol, 7, 4.5, 3.0, 7, 10.5, 1.2, 1.7, 1.3, shellFn, MAT_METAL);
    sculptTaperedSegment(bodyVol, 7, 10.5, 1.2, 7, 14.2, 5.8, 1.3, 1.1, shellFn, MAT_METAL);
    bodyVol.sphere(7, 14.0, 7.2, 1.5, ms.stingGlow, MAT_EMISSIVE);
    bodyVol.box(7, 12, 8, 7, 14, 9, 0x18181b, MAT_METAL);
    bodyVol.set(5, 5, 15, ms.stingGlow, MAT_EMISSIVE);
    bodyVol.set(9, 5, 15, ms.stingGlow, MAT_EMISSIVE);

    const clawVol = new MicroVoxelVolume(6, 5, 11);
    sculptTaperedSegment(clawVol, 3, 2.5, 1, 3, 2.5, 6, 1.3, 1.8, shellFn, MAT_METAL);
    clawVol.ellipsoid(3, 2.5, 8.0, 2.1, 1.7, 2.6, shellFn, MAT_METAL);
    clawVol.set(3, 3, 9, ms.stingGlow, MAT_EMISSIVE);

    const legLVol = new MicroVoxelVolume(8, 7, 3);
    sculptTaperedSegment(legLVol, 6, 3.5, 1, 3, 5.8, 1, 0.95, 0.8, shellFn, MAT_METAL);
    sculptTaperedSegment(legLVol, 3, 5.8, 1, 1, 0, 1, 0.8, 0.6, ms.shellA, MAT_METAL);
    const legRVol = new MicroVoxelVolume(8, 7, 3);
    sculptTaperedSegment(legRVol, 1, 3.5, 1, 4, 5.8, 1, 0.95, 0.8, shellFn, MAT_METAL);
    sculptTaperedSegment(legRVol, 4, 5.8, 1, 6, 0, 1, 0.8, 0.6, ms.shellA, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -3 * vs, z: -9.5 * vs }, bodyVol),
      claw: buildPartTemplate(cacheId, 'claw', vs, { x: -3 * vs, y: -2.5 * vs, z: -1 * vs }, clawVol),
      legL: buildPartTemplate(cacheId, 'legL', vs, { x: -6 * vs, y: -3.5 * vs, z: -1 * vs }, legLVol),
      legR: buildPartTemplate(cacheId, 'legR', vs, { x: -1 * vs, y: -3.5 * vs, z: -1 * vs }, legRVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 4.0 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const clawLPivot = makePartPivot('clawLPivot', -4.6 * vs, 0.5 * vs, 4.6 * vs, parts.claw, mats);
  const clawRPivot = makePartPivot('clawRPivot', 4.6 * vs, 0.5 * vs, 4.6 * vs, parts.claw, mats);
  bodyGroup.add(clawLPivot, clawRPivot);

  const socketZs = [2.6, 0.8, -1.0, -2.8];
  const restLegYaws = [-0.28, -0.08, 0.12, 0.32];
  const leftLegs = [];
  const rightLegs = [];
  for (let i = 0; i < 4; i++) {
    const lL = makePartPivot('scorpLegL' + (i + 1), -4.6 * vs, -0.5 * vs, socketZs[i] * vs, parts.legL, mats);
    const lR = makePartPivot('scorpLegR' + (i + 1), 4.6 * vs, -0.5 * vs, socketZs[i] * vs, parts.legR, mats);
    lL.rotation.y = restLegYaws[i];
    lR.rotation.y = -restLegYaws[i];
    bodyGroup.add(lL, lR);
    leftLegs.push(lL);
    rightLegs.push(lR);
  }
  root.add(bodyGroup);

  return attachStandardRigBindings(
    root,
    cacheId,
    'crustacean',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot: bodyGroup,
      clawLPivot,
      clawRPivot,
      leftLegs,
      rightLegs,
      legs: [...leftLegs, ...rightLegs],
      restLegYaws,
      limbFL: clawLPivot,
      limbFR: clawRPivot,
      limbBL: leftLegs[3],
      limbBR: rightLegs[3],
      baseBodyY,
    },
    animateGiantCrabRig
  );
}

function buildCinderwingFireCrowRig(materials, vs, variantSeed = 0) {
  const id = 'cinderwing_fire_crow';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.cinderwing_fire_crow[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const plumeFn = dither2(ms.plumeA, ms.plumeB, 145);
    const bodyVol = new MicroVoxelVolume(8, 7, 12);
    bodyVol.ellipsoid(4, 3.5, 6.0, 2.7, 2.5, 4.8, plumeFn);
    bodyVol.set(4, 5, 4, ms.ember, MAT_EMISSIVE);

    const headVol = new MicroVoxelVolume(6, 7, 9);
    headVol.ellipsoid(3, 3.8, 4.0, 2.0, 1.9, 2.3, plumeFn);
    sculptTaperedSegment(headVol, 3, 3.5, 5.6, 3, 3.2, 8.4, 1.0, 0.52, 0x18181b, MAT_METAL);
    headVol.set(1, 4, 5, ms.ember, MAT_EMISSIVE);
    headVol.set(5, 4, 5, ms.ember, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(5, 3, 6);
    sculptTaperedSegment(tailVol, 2, 1.5, 5, 2, 1.5, 0, 1.6, 0.9, plumeFn);
    tailVol.set(2, 1, 0, ms.ember, MAT_EMISSIVE);

    const wingL = sculptFeatheredWingVolume(true, 13, 6, 9, plumeFn, ms.plumeA, ms.ember);
    const wingR = sculptFeatheredWingVolume(false, 13, 6, 9, plumeFn, ms.plumeA, ms.ember);

    const legVol = new MicroVoxelVolume(3, 5, 4);
    legVol.box(1, 1, 1, 1, 4, 1, 0x27272a);
    legVol.box(0, 0, 1, 2, 0, 3, 0x18181b, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3 * vs, z: -6 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -1 * vs, z: -3 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1.5 * vs, z: -5 * vs }, tailVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -4 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 4.0 * vs;
  const baseBodyY = 5.0 * vs;
  const baseHeadY = 6.4 * vs;
  const baseHeadZ = 3.2 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.4 * vs, -4.4 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -2.3 * vs, 1.3 * vs, 1.0 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 2.3 * vs, 1.3 * vs, 1.0 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);
  const limbBL = makePartPivot('limbBL', -1.2 * vs, baseLegY, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.2 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'waterfowl',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: baseBodyY,
      swimHeadY: baseHeadY,
      swimLegY: baseLegY,
    },
    animateWaterfowlWaderRig
  );
}

function buildMarshGiantCrocodileRig(materials, vs, variantSeed = 0) {
  const id = 'marsh_giant_crocodile';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.marsh_giant_crocodile[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const scaleFn = dither2(ms.scaleA, ms.scaleB, 142);
    const bodyVol = new MicroVoxelVolume(13, 8, 23);
    bodyVol.ellipsoid(6, 3.6, 11.5, 4.8, 2.7, 9.8, (x, y, z) => (y <= 2 ? ms.belly : scaleFn(x, y, z)));
    // Raised double osteoderm armored dorsal ridges
    for (let z = 3; z <= 19; z += 2) {
      bodyVol.box(4, 6, z, 4, 7, z, ms.scaleA);
      bodyVol.box(8, 6, z, 8, 7, z, ms.scaleA);
    }
    bakeAnatomicalContactAO(bodyVol, { strength: 0.28 });

    const headVol = new MicroVoxelVolume(9, 6, 15);
    headVol.ellipsoid(4, 3.2, 4.2, 3.4, 2.1, 3.6, scaleFn);
    sculptTaperedSegment(headVol, 4, 3.0, 5.5, 4, 2.6, 13.6, 2.6, 1.8, scaleFn);
    for (let z = 6; z <= 13; z += 2) {
      headVol.set(2, 1, z, 0xf8fafc);
      headVol.set(6, 1, z, 0xf8fafc);
    }
    headVol.set(2, 5, 4, 0xfacc15, MAT_EMISSIVE);
    headVol.set(6, 5, 4, 0xfacc15, MAT_EMISSIVE);

    const jawVol = new MicroVoxelVolume(7, 2, 12);
    jawVol.box(1, 0, 0, 5, 1, 10, ms.belly);

    const tailVol = new MicroVoxelVolume(7, 6, 16);
    sculptTaperedSegment(tailVol, 3, 2.6, 15, 3, 1.8, 1, 2.8, 0.7, scaleFn);
    for (let z = 3; z <= 14; z += 2) tailVol.set(3, 5, z, ms.scaleA);

    const legVol = new MicroVoxelVolume(5, 6, 6);
    sculptTaperedSegment(legVol, 2, 5, 2.5, 2.5, 1, 3.2, 1.6, 1.2, scaleFn);
    legVol.box(1, 0, 2, 4, 1, 5, 0x1c1917, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -2.8 * vs, z: -11.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -2 * vs, z: -1.8 * vs }, headVol),
      jaw: buildPartTemplate(cacheId, 'jaw', vs, { x: -3 * vs, y: -1 * vs, z: 0 }, jawVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -3 * vs, y: -2 * vs, z: -15 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2.5 * vs, y: -5 * vs, z: -2.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 5.0 * vs;
  const bodyY = 5.2 * vs;
  const headY = 5.4 * vs;
  const headZ = 9.6 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const jawPivot = makePartPivot('jawPivot', 0, -0.8 * vs, 2.2 * vs, parts.jaw, mats);
  headPivot.add(jawPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 0.2 * vs, -9.8 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);
  const limbFL = makePartPivot('limbFL', -4.8 * vs, legY, 5.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 4.8 * vs, legY, 5.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -4.8 * vs, legY, -5.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 4.8 * vs, legY, -5.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      jawPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 6.2,
      walkAmp: 0.46,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildVenomMistLizardRig(materials, vs, variantSeed = 0) {
  const id = 'venom_mist_lizard';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.venom_mist_lizard[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const skinFn = dither2(ms.skinA, ms.skinB, 140);
    const bodyVol = new MicroVoxelVolume(9, 8, 17);
    bodyVol.ellipsoid(4, 3.8, 8.5, 3.2, 2.5, 7.2, skinFn);
    for (let z = 4; z <= 14; z += 3) bodyVol.set(4, 6, z, ms.glow, MAT_EMISSIVE);

    const headVol = new MicroVoxelVolume(13, 11, 10);
    // Flared bioluminescent venom-mist umbrella neck frill
    headVol.cylinder(6, 5, 2, 2, 5.2, 4.8, ms.frill, MAT_MATTE);
    headVol.set(2, 8, 3, ms.glow, MAT_EMISSIVE);
    headVol.set(10, 8, 3, ms.glow, MAT_EMISSIVE);
    headVol.ellipsoid(6, 5.2, 5.4, 2.4, 2.0, 3.4, skinFn);
    headVol.set(4, 6, 7, ms.glow, MAT_EMISSIVE);
    headVol.set(8, 6, 7, ms.glow, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(4, 4, 14);
    sculptTaperedSegment(tailVol, 2, 2, 13, 2, 2, 0, 1.5, 0.48, skinFn);

    const legVol = new MicroVoxelVolume(4, 7, 4);
    sculptTaperedSegment(legVol, 1, 6, 2, 2, 1, 2, 1.1, 0.8, skinFn);
    legVol.box(1, 0, 1, 3, 0, 3, ms.frill);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3 * vs, z: -8.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -6 * vs, y: -4.5 * vs, z: -2.5 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -13 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1.5 * vs, y: -6 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 6.0 * vs;
  const bodyY = 6.2 * vs;
  const headY = 7.4 * vs;
  const headZ = 6.5 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.4 * vs, -7.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);
  const limbFL = makePartPivot('limbFL', -3.0 * vs, legY, 4.2 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.0 * vs, legY, 4.2 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.0 * vs, legY, -4.4 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.0 * vs, legY, -4.4 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 11.4,
      walkAmp: 0.64,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildGoblinWargRaiderRig(materials, vs, variantSeed = 0) {
  const id = 'goblin_warg_raider';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.goblin_warg_raider[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const furFn = dither2(ms.furA, ms.furB, 142);
    const bodyVol = new MicroVoxelVolume(13, 19, 20);
    bodyVol.ellipsoid(6, 5.4, 10.2, 4.8, 4.2, 8.2, furFn);
    bodyVol.ellipsoid(6, 6.2, 13.8, 5.1, 4.6, 4.6, furFn);
    // Spiked crimson-iron warg harness + mounted goblin raider scout atop war-saddle
    bodyVol.box(2, 7, 7, 10, 10, 14, ms.armor, MAT_METAL);
    bodyVol.set(1, 9, 13, 0xe7e5e4, MAT_METAL);
    bodyVol.set(11, 9, 13, 0xe7e5e4, MAT_METAL);
    // Mounted goblin rider torso, pointed ears, iron helm & raised jagged scimitar
    bodyVol.box(4, 10, 8, 8, 14, 11, 0x3f6212, MAT_MATTE);
    bodyVol.box(4, 10, 8, 8, 13, 11, 0x78350f, MAT_MATTE);
    bodyVol.sphere(6, 15.5, 9.8, 2.0, 0x65a30d, MAT_MATTE);
    bodyVol.box(4, 16, 8, 8, 18, 11, 0x27272a, MAT_METAL); // goblin raider iron skullcap
    bodyVol.box(2, 15, 9, 3, 16, 10, 0x65a30d); // goblin left ear
    bodyVol.box(9, 15, 9, 10, 16, 10, 0x65a30d); // goblin right ear
    bodyVol.set(5, 15, 11, 0xfef08a, MAT_EMISSIVE);
    bodyVol.set(7, 15, 11, 0xfef08a, MAT_EMISSIVE);
    sculptTaperedSegment(bodyVol, 9, 12, 11, 11, 18, 15, 0.85, 0.55, 0xd4d4d8, MAT_METAL); // raised raider scimitar
    bakeAnatomicalContactAO(bodyVol, { strength: 0.32 });

    const headVol = new MicroVoxelVolume(11, 11, 13);
    headVol.ellipsoid(5, 5.0, 4.8, 4.2, 3.6, 4.0, furFn);
    headVol.box(3, 7, 5, 7, 9, 9, ms.armor, MAT_METAL); // warg iron nasal plate
    sculptTaperedSegment(headVol, 5, 4.2, 6.6, 5, 3.6, 11.4, 2.5, 1.5, furFn);
    headVol.set(3, 2, 10, 0xffffff, MAT_METAL);
    headVol.set(7, 2, 10, 0xffffff, MAT_METAL);
    headVol.set(3, 6, 8, ms.eye, MAT_EMISSIVE);
    headVol.set(7, 6, 8, ms.eye, MAT_EMISSIVE);
    headVol.box(2, 8, 2, 3, 10, 4, furFn);
    headVol.box(7, 8, 2, 8, 10, 4, furFn);

    const jawVol = new MicroVoxelVolume(5, 2, 6);
    jawVol.box(1, 0, 0, 3, 1, 5, ms.furA);

    const tailVol = new MicroVoxelVolume(5, 5, 11);
    sculptTaperedSegment(tailVol, 2, 2.5, 10, 2, 2.0, 1, 1.6, 0.9, furFn);

    const legVol = new MicroVoxelVolume(4, 11, 5);
    sculptTaperedSegment(legVol, 2, 10, 2, 2, 1.5, 2.2, 1.7, 1.1, furFn);
    legVol.box(1, 0, 2, 2, 1, 4, 0x18181b, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -4.8 * vs, z: -10 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -4 * vs, z: -2.5 * vs }, headVol),
      jaw: buildPartTemplate(cacheId, 'jaw', vs, { x: -2.5 * vs, y: -1 * vs, z: 0 }, jawVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2.5 * vs, z: -10 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -10 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 10.0 * vs;
  const bodyY = 10.6 * vs;
  const headY = 12.6 * vs;
  const headZ = 7.6 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const jawPivot = makePartPivot('jawPivot', 0, -1.0 * vs, 4.4 * vs, parts.jaw, mats);
  headPivot.add(jawPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 1.4 * vs, -8.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);
  const limbFL = makePartPivot('limbFL', -3.8 * vs, legY, 5.2 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.8 * vs, legY, 5.2 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.6 * vs, legY, -5.4 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.6 * vs, legY, -5.4 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      jawPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 10.0,
      walkAmp: 0.72,
      gait: 'gallop',
    },
    animateQuadrupedOrDragonRig
  );
}

function buildSkeletalDreadsteedRig(materials, vs, variantSeed = 0) {
  const id = 'skeletal_dreadsteed';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.skeletal_dreadsteed[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const boneFn = dither2(ms.boneA, ms.boneB, 148);
    const bodyVol = new MicroVoxelVolume(11, 12, 21);
    // Exposed spine & ribcage arches enclosing flickering soulfire core
    sculptTaperedSegment(bodyVol, 5, 9.2, 3, 5, 9.6, 18, 1.1, 1.25, boneFn);
    for (let rz = 5; rz <= 16; rz += 2) {
      bodyVol.line(5, 9, rz, 1, 5, rz, 0.75, boneFn);
      bodyVol.line(5, 9, rz, 9, 5, rz, 0.75, boneFn);
    }
    bodyVol.ellipsoid(5, 6.4, 12.0, 2.1, 1.8, 3.6, ms.fire, MAT_EMISSIVE); // soulfire heart core
    // Tattered dark-iron warhorse barding plates
    bodyVol.box(2, 8, 8, 8, 11, 14, ms.armor, MAT_METAL);
    bodyVol.ellipsoid(5, 7.6, 4.5, 3.2, 2.4, 2.4, boneFn); // skeletal pelvis

    const headVol = new MicroVoxelVolume(9, 14, 14);
    sculptTaperedSegment(headVol, 4, 1, 3, 4, 8.5, 6.2, 1.4, 1.2, boneFn);
    for (let ny = 2; ny <= 9; ny += 2) headVol.set(4, ny + 1, 3, ms.fire, MAT_EMISSIVE);
    headVol.ellipsoid(4, 9.4, 7.2, 2.3, 2.0, 3.0, boneFn);
    sculptTaperedSegment(headVol, 4, 8.8, 8.6, 4, 7.2, 12.6, 1.7, 1.1, boneFn);
    headVol.box(3, 10, 6, 5, 12, 10, ms.armor, MAT_METAL);
    headVol.set(2, 9, 8, ms.fire, MAT_EMISSIVE);
    headVol.set(6, 9, 8, ms.fire, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(3, 8, 7);
    sculptTaperedSegment(tailVol, 1, 7, 6, 1, 1, 1, 0.9, 0.6, ms.fire, MAT_EMISSIVE);

    const legVol = new MicroVoxelVolume(4, 14, 4);
    sculptTaperedSegment(legVol, 2, 13, 2, 2, 7, 2, 1.0, 0.75, boneFn);
    legVol.sphere(2, 7, 2, 0.95, boneFn);
    sculptTaperedSegment(legVol, 2, 7, 2, 2, 1, 2, 0.75, 0.65, boneFn);
    legVol.box(1, 0, 1, 2, 1, 3, ms.fire, MAT_EMISSIVE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -5.2 * vs, z: -10.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -1.5 * vs, z: -3.2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -7 * vs, z: -6 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -13 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 13.0 * vs;
  const bodyY = 13.8 * vs;
  const headY = 15.8 * vs;
  const headZ = 7.2 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 2.4 * vs, -8.8 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);
  const limbFL = makePartPivot('limbFL', -2.8 * vs, legY, 6.0 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.8 * vs, legY, 6.0 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.7 * vs, legY, -6.0 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.7 * vs, legY, -6.0 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 9.8,
      walkAmp: 0.68,
      gait: 'gallop',
      rearsOnAttack: true,
    },
    animateQuadrupedOrDragonRig
  );
}

function buildCarrionPlagueHoundRig(materials, vs, variantSeed = 0) {
  const id = 'carrion_plague_hound';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.carrion_plague_hound[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const hideFn = dither2(ms.hideA, ms.hideB, 140);
    const bodyVol = new MicroVoxelVolume(11, 11, 18);
    bodyVol.ellipsoid(5, 4.8, 9.5, 3.8, 3.4, 7.2, hideFn);
    for (let z = 4; z <= 15; z += 2) {
      bodyVol.box(5, 8, z, 5, 10, z, ms.bone); // protruding skeletal spine spikes
      bodyVol.line(5, 7, z, 2, 4, z, 0.65, ms.bone);
      bodyVol.line(5, 7, z, 8, 4, z, 0.65, ms.bone);
    }
    bodyVol.set(5, 5, 11, ms.glow, MAT_EMISSIVE);

    const headVol = new MicroVoxelVolume(9, 9, 12);
    headVol.ellipsoid(4, 4.4, 4.4, 3.4, 2.9, 3.4, ms.bone);
    sculptTaperedSegment(headVol, 4, 3.8, 6.0, 4, 3.2, 10.4, 2.0, 1.2, ms.bone);
    headVol.set(2, 5, 7, ms.glow, MAT_EMISSIVE);
    headVol.set(6, 5, 7, ms.glow, MAT_EMISSIVE);
    headVol.set(4, 2, 9, ms.glow, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(3, 4, 9);
    sculptTaperedSegment(tailVol, 1, 2, 8, 1, 1, 1, 0.9, 0.55, ms.bone);

    const legVol = new MicroVoxelVolume(4, 10, 4);
    sculptTaperedSegment(legVol, 2, 9, 2, 2, 1, 2, 1.3, 0.85, hideFn);
    legVol.box(1, 0, 1, 2, 1, 3, ms.bone, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -4.2 * vs, z: -9 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -3.2 * vs, z: -2.4 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -2 * vs, z: -8 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -9 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 9.0 * vs;
  const bodyY = 9.6 * vs;
  const headY = 11.2 * vs;
  const headZ = 6.8 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 1.2 * vs, -7.4 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);
  const limbFL = makePartPivot('limbFL', -3.0 * vs, legY, 4.6 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.0 * vs, legY, 4.6 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.9 * vs, legY, -4.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.9 * vs, legY, -4.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 10.6,
      walkAmp: 0.70,
      gait: 'gallop',
    },
    animateQuadrupedOrDragonRig
  );
}

function buildAbyssalHellhoundRig(materials, vs, variantSeed = 0) {
  const id = 'abyssal_hellhound';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.abyssal_hellhound[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const hideFn = dither2(ms.hideA, ms.hideB, 144);
    const bodyVol = new MicroVoxelVolume(11, 11, 19);
    bodyVol.ellipsoid(5, 5.2, 9.8, 4.2, 3.8, 7.6, hideFn);
    bodyVol.cylinder(5, 5.4, 14, 2, 4.5, 4.5, ms.collar, MAT_METAL); // spiked obsidian cult chain collar
    for (let z = 5; z <= 14; z += 3) {
      bodyVol.set(5, 9, z, ms.fire, MAT_EMISSIVE);
      bodyVol.set(2, 6, z, ms.fire, MAT_EMISSIVE);
      bodyVol.set(8, 6, z, ms.fire, MAT_EMISSIVE);
    }
    bakeAnatomicalContactAO(bodyVol, { strength: 0.30 });

    const headVol = new MicroVoxelVolume(11, 11, 12);
    headVol.ellipsoid(5, 4.6, 4.6, 3.8, 3.2, 3.6, hideFn);
    // Swept abyssal devil horns
    sculptTaperedSegment(headVol, 3, 7, 4, 1, 10, 1, 1.0, 0.55, ms.collar, MAT_METAL);
    sculptTaperedSegment(headVol, 7, 7, 4, 9, 10, 1, 1.0, 0.55, ms.collar, MAT_METAL);
    sculptTaperedSegment(headVol, 5, 4.0, 6.2, 5, 3.5, 10.8, 2.2, 1.35, hideFn);
    headVol.set(3, 5, 7, ms.fire, MAT_EMISSIVE);
    headVol.set(7, 5, 7, ms.fire, MAT_EMISSIVE);
    headVol.set(5, 3, 10, ms.fire, MAT_EMISSIVE);

    const jawVol = new MicroVoxelVolume(5, 2, 6);
    jawVol.box(1, 0, 0, 3, 1, 5, ms.hideA);
    jawVol.set(2, 1, 3, ms.fire, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(4, 4, 11);
    sculptTaperedSegment(tailVol, 2, 2, 10, 2, 2.5, 1, 1.1, 0.65, hideFn);
    tailVol.set(2, 2, 1, ms.fire, MAT_EMISSIVE);

    const legVol = new MicroVoxelVolume(4, 11, 5);
    sculptTaperedSegment(legVol, 2, 10, 2, 2, 1.5, 2.2, 1.55, 1.0, hideFn);
    legVol.box(1, 0, 2, 2, 1, 4, ms.fire, MAT_EMISSIVE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -4.5 * vs, z: -9.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -3.5 * vs, z: -2.5 * vs }, headVol),
      jaw: buildPartTemplate(cacheId, 'jaw', vs, { x: -2.5 * vs, y: -1 * vs, z: 0 }, jawVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -10 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -10 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 10.0 * vs;
  const bodyY = 10.6 * vs;
  const headY = 12.6 * vs;
  const headZ = 7.2 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const jawPivot = makePartPivot('jawPivot', 0, -0.9 * vs, 4.2 * vs, parts.jaw, mats);
  headPivot.add(jawPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 1.4 * vs, -7.8 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);
  const limbFL = makePartPivot('limbFL', -3.4 * vs, legY, 4.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.4 * vs, legY, 4.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.2 * vs, legY, -5.0 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.2 * vs, legY, -5.0 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      jawPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 10.4,
      walkAmp: 0.72,
      gait: 'gallop',
    },
    animateQuadrupedOrDragonRig
  );
}


/* ----------------------------------------------------------------------------
 * 61..84. V16 All-Terrain Wild & Neutral Companion Fauna Expansion (+24 Species)
 *         Harmonious Organic Palettes, Neutral Enclave Companions & 9-Terrain Residents
 * -------------------------------------------------------------------------- */

function buildBactrianPackCamelRig(materials, vs, variantSeed = 0) {
  const id = 'bactrian_pack_camel';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.bactrian_pack_camel[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = dither2(ms.coatA, ms.coatB, 144);
    const woolFn = dither2(ms.mane, ms.coatA, 132);
    const rugPatternFn = (x, y, z) => {
      const band = (Math.abs(x - 6) + Math.abs(z - 12)) % 3;
      if (band === 0) return ms.rugB;
      if (y % 2 === 0 && z % 3 === 0) return 0xe8dcc4;
      return ms.rugA;
    };

    const bodyVol = new MicroVoxelVolume(13, 17, 25);
    // Deep barrel torso
    bodyVol.ellipsoid(6, 6.2, 12.2, 4.4, 4.1, 9.2, coatFn);
    // Iconic twin tall Bactrian humps (fore hump & hind hump)
    bodyVol.ellipsoid(6, 11.6, 15.6, 2.5, 3.6, 2.7, coatFn);
    bodyVol.ellipsoid(6, 11.4, 8.6, 2.45, 3.4, 2.65, coatFn);
    bodyVol.box(5, 14, 15, 7, 15, 16, woolFn);
    bodyVol.box(5, 14, 8, 7, 15, 9, woolFn);
    // Woven Persian carpet saddle blanket draped between & across twin humps + side cargo bags
    bodyVol.box(2, 8, 10, 10, 10, 14, rugPatternFn, MAT_MATTE);
    bodyVol.box(1, 4, 9, 2, 9, 15, rugPatternFn, MAT_MATTE);
    bodyVol.box(10, 4, 9, 11, 9, 15, rugPatternFn, MAT_MATTE);
    // Leather cinch straps & rolled bedroll
    bodyVol.box(2, 3, 12, 10, 4, 12, 0x4a2e1b);
    bodyVol.box(3, 10, 11, 9, 11, 13, 0xcfc2a8);
    // Hammered antique copper water flasks hanging on both flanks
    bodyVol.cylinder(0.8, 8.8, 5, 8, 1.05, 0.75, ms.copper, MAT_METAL);
    bodyVol.cylinder(11.2, 8.8, 5, 8, 1.05, 0.75, ms.copper, MAT_METAL);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.28 });

    // U-curved thick shaggy wool-draped camel neck & cleft-lip desert muzzle
    const headVol = new MicroVoxelVolume(9, 17, 16);
    sculptTaperedSegment(headVol, 4, 3.5, 2.2, 4, 1.8, 6.0, 2.6, 2.35, coatFn);
    sculptTaperedSegment(headVol, 4, 1.8, 6.0, 4, 10.6, 9.2, 2.4, 1.9, coatFn);
    // Thick winter neck-beard wool tuft underneath the curved neck
    sculptTaperedSegment(headVol, 4, 1.0, 4.4, 4, 7.6, 8.2, 1.85, 1.45, woolFn);
    headVol.ellipsoid(4, 11.6, 9.8, 2.35, 2.1, 2.8, coatFn);
    sculptTaperedSegment(headVol, 4, 11.0, 11.2, 4, 9.6, 14.4, 1.75, 1.3, coatFn);
    headVol.box(3, 9, 14, 5, 10, 15, 0x3b2a1e);
    // Brow ridges & calm dark desert eyes + brass halter ring
    headVol.box(1, 12, 9, 2, 12, 11, woolFn);
    headVol.box(6, 12, 9, 7, 12, 11, woolFn);
    headVol.set(2, 11, 10, 0x18181b, MAT_METAL);
    headVol.set(6, 11, 10, 0x18181b, MAT_METAL);
    headVol.box(2, 10, 11, 6, 10, 12, ms.rugA);
    headVol.set(2, 9, 12, ms.copper, MAT_METAL);
    headVol.set(6, 9, 12, ms.copper, MAT_METAL);
    bakeAnatomicalContactAO(headVol, { strength: 0.24 });

    const earVol = new MicroVoxelVolume(3, 4, 3);
    earVol.box(1, 0, 1, 1, 3, 2, woolFn);

    const tailVol = new MicroVoxelVolume(3, 8, 5);
    sculptTaperedSegment(tailVol, 1, 7, 4, 1, 2, 1, 0.95, 0.75, coatFn);
    tailVol.box(0, 0, 0, 2, 2, 2, woolFn);

    // Long jointed desert legs with calloused knee pads & broad two-toed cushioned sand pads
    const legVol = new MicroVoxelVolume(5, 16, 6);
    sculptTaperedSegment(legVol, 2, 15, 2.6, 2, 8.0, 2.4, 1.55, 1.05, woolFn);
    legVol.box(1, 7, 2, 3, 8, 3, 0x4a3b30);
    sculptTaperedSegment(legVol, 2, 7.5, 2.4, 2, 1.5, 2.6, 0.95, 0.88, coatFn);
    legVol.box(1, 0, 1, 3, 1, 4, 0x5c4938);
    legVol.set(1, 0, 5, 0x2e241d);
    legVol.set(3, 0, 5, 0x2e241d);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -5.5 * vs, z: -12 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -2.0 * vs, z: -2.2 * vs }, headVol),
      ear: buildPartTemplate(cacheId, 'ear', vs, { x: -1 * vs, y: 0, z: -1 * vs }, earVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -7 * vs, z: -4 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -15 * vs, z: -2.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 15.0 * vs;
  const bodyY = 15.8 * vs;
  const headY = 17.2 * vs;
  const headZ = 9.4 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -2.2 * vs, 10.5 * vs, 6.8 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 2.2 * vs, 10.5 * vs, 6.8 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 1.8 * vs, -9.8 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -3.2 * vs, legY, 6.2 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.2 * vs, legY, 6.2 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.1 * vs, legY, -6.4 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.1 * vs, legY, -6.4 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 6.4,
      walkAmp: 0.52,
      grazeHeadDrop: 7.2 * vs,
      grazePitch: 0.64,
      hasGrazingLookoutCycle: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildSteppeHuntingFalconRig(materials, vs, variantSeed = 0) {
  const id = 'steppe_hunting_falcon';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.steppe_hunting_falcon[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const mantleFn = dither2(ms.backA, ms.backB, 142);
    const breastFn = (x, y, z) => ((x + y + z) % 3 === 0 ? ms.backA : ms.breast);

    const bodyVol = new MicroVoxelVolume(7, 8, 12);
    bodyVol.ellipsoid(3, 4.0, 6.0, 2.5, 2.6, 4.6, (x, y, z) => (y >= 4 ? mantleFn(x, y, z) : breastFn(x, y, z)));
    // Nomad braided leather jess ankle-band accent on chest harness
    bodyVol.box(2, 4, 8, 4, 5, 9, 0x8c5828);

    const headVol = new MicroVoxelVolume(5, 6, 7);
    headVol.ellipsoid(2, 3.0, 3.0, 1.85, 1.8, 2.0, mantleFn);
    headVol.box(1, 2, 4, 3, 2, 4, ms.breast);
    headVol.set(0, 2, 3, 0x262220); // raptor malar cheek stripe
    headVol.set(4, 2, 3, 0x262220);
    headVol.box(2, 2, 5, 2, 3, 6, ms.beak);
    headVol.set(2, 1, 6, 0x1c1917, MAT_METAL);
    headVol.set(0, 3, 4, 0xd99b26, MAT_EMISSIVE);
    headVol.set(4, 3, 4, 0xd99b26, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(5, 2, 7);
    sculptTaperedSegment(tailVol, 2, 1, 6, 2, 0.8, 0, 1.75, 1.2, (x, y, z) => (z % 2 === 0 ? ms.backA : ms.backB));

    const wingL = sculptFeatheredWingVolume(true, 12, 4, 8, mantleFn, breastFn, 0x262320);
    const wingR = sculptFeatheredWingVolume(false, 12, 4, 8, mantleFn, breastFn, 0x262320);

    const legVol = new MicroVoxelVolume(3, 5, 4);
    legVol.box(1, 2, 1, 1, 4, 2, mantleFn);
    legVol.set(1, 2, 2, 0xb88635, MAT_METAL); // nomad falconry bronze leg ring
    legVol.box(0, 0, 1, 2, 1, 3, ms.beak);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -3 * vs, y: -3.5 * vs, z: -6 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -2 * vs, y: -1 * vs, z: -2.5 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1 * vs, z: -6 * vs }, tailVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -4 * vs, z: -1.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 4.0 * vs;
  const baseBodyY = 5.4 * vs;
  const baseHeadY = 7.4 * vs;
  const baseHeadZ = 3.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.2 * vs, -4.4 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -2.1 * vs, 1.3 * vs, 1.0 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 2.1 * vs, 1.3 * vs, 1.0 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const limbBL = makePartPivot('limbBL', -1.1 * vs, baseLegY, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.1 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'waterfowl',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: baseBodyY,
      swimHeadY: baseHeadY,
      swimLegY: baseLegY,
    },
    animateWaterfowlWaderRig
  );
}

function buildAncientMossTreantRig(materials, vs, variantSeed = 0) {
  const id = 'ancient_moss_treant';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.ancient_moss_treant[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const barkFn = (x, y, z) => ((x * 3 + z * 5) % 4 === 0 ? ms.barkA : ms.barkB);
    const mossFn = dither2(ms.mossA, ms.mossB, 145);

    const bodyVol = new MicroVoxelVolume(15, 16, 12);
    sculptTaperedSegment(bodyVol, 7, 1, 5.5, 7, 13, 6.0, 4.2, 5.4, barkFn);
    // Draped emerald moss mantle & hanging moss beard strands
    bodyVol.ellipsoid(7, 13.0, 6.0, 5.6, 2.4, 4.4, mossFn);
    for (const bx of [3, 5, 7, 9, 11]) {
      bodyVol.box(bx, 6 + (bx % 3), 9, bx, 12, 10, mossFn);
    }
    // Warm amber sap heart-knot nestled in hollow oak chest
    bodyVol.box(6, 7, 8, 8, 9, 9, 0x3b281c);
    bodyVol.set(7, 8, 9, ms.eye, MAT_EMISSIVE);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.30 });

    const headVol = new MicroVoxelVolume(13, 14, 11);
    sculptTaperedSegment(headVol, 6, 1, 5, 6, 8, 5.5, 3.6, 3.2, barkFn);
    // Antler-like oak boughs & lush leafy moss canopy crown
    sculptTaperedSegment(headVol, 4, 8, 5, 1, 12.5, 4, 1.3, 0.75, barkFn);
    sculptTaperedSegment(headVol, 8, 8, 5, 11, 12.5, 4, 1.3, 0.75, barkFn);
    headVol.ellipsoid(2.5, 11.5, 4.5, 2.3, 1.8, 2.2, mossFn);
    headVol.ellipsoid(9.5, 11.5, 4.5, 2.3, 1.8, 2.2, mossFn);
    headVol.ellipsoid(6.0, 11.8, 5.2, 3.2, 2.0, 2.6, mossFn);
    // Gentle warm-amber sap eyes & long hanging moss whiskers
    headVol.set(4, 5, 8, ms.eye, MAT_EMISSIVE);
    headVol.set(8, 5, 8, ms.eye, MAT_EMISSIVE);
    headVol.box(4, 0, 8, 5, 3, 9, mossFn);
    headVol.box(7, 0, 8, 8, 3, 9, mossFn);
    bakeAnatomicalContactAO(headVol, { strength: 0.25 });

    const armVol = new MicroVoxelVolume(6, 15, 6);
    sculptTaperedSegment(armVol, 3, 13.5, 3, 2.5, 2.0, 3.4, 2.0, 1.45, barkFn);
    armVol.ellipsoid(3, 13.5, 3, 2.3, 1.6, 2.2, mossFn);
    armVol.box(1, 0, 2, 4, 2, 4, barkFn);

    const legVol = new MicroVoxelVolume(6, 12, 8);
    sculptTaperedSegment(legVol, 3, 11, 3.5, 3, 1.5, 3.5, 2.2, 2.4, barkFn);
    legVol.box(1, 0, 1, 5, 1, 6, barkFn);
    legVol.box(2, 1, 5, 4, 2, 7, mossFn);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: 0, z: -5.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -6 * vs, y: 0, z: -5.0 * vs }, headVol),
      arm: buildPartTemplate(cacheId, 'arm', vs, { x: -3 * vs, y: -13 * vs, z: -3 * vs }, armVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -3 * vs, y: -11 * vs, z: -3.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const hipY = 11.0 * vs;
  const bodyY = 10.5 * vs;
  const shoulderY = 23.0 * vs;
  const headY = 24.0 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, 0.5 * vs, parts.head, mats);
  const limbFL = makePartPivot('limbFL', -6.8 * vs, shoulderY, 0.4 * vs, parts.arm, mats);
  const limbFR = makePartPivot('limbFR', 6.8 * vs, shoulderY, 0.4 * vs, parts.arm, mats);
  const limbBL = makePartPivot('limbBL', -3.4 * vs, hipY, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.4 * vs, hipY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'biped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseShoulderY: shoulderY,
      baseHipY: hipY,
      combatStyle: 'colossus',
      walkFreq: 4.4,
      walkAmp: 0.42,
      idleFreq: 1.5,
    },
    animateBipedOrColossusRig
  );
}

function buildSnowCraneRig(materials, vs, variantSeed = 0) {
  const id = 'snow_crane';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.snow_crane[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const whitePlume = dither2(ms.plumeA, ms.plumeB, 175);
    const inkBlack = ms.wingBlack;

    const bodyVol = new MicroVoxelVolume(9, 9, 15);
    bodyVol.ellipsoid(4, 4.5, 7.8, 3.1, 2.9, 5.6, whitePlume);
    // Bustle of black secondary plumes draped over the snowy tail coverts
    bodyVol.ellipsoid(4, 4.2, 3.0, 2.7, 2.2, 2.6, inkBlack);

    const headVol = new MicroVoxelVolume(7, 18, 13);
    // Charcoal-black upper neck Band transitioning into snowy lower neck
    sculptTaperedSegment(headVol, 3, 0.5, 4.6, 3, 6.4, 2.4, 1.4, 1.15, whitePlume);
    sculptTaperedSegment(headVol, 3, 6.4, 2.4, 3, 13.0, 5.4, 1.15, 1.05, inkBlack);
    headVol.ellipsoid(3, 13.8, 5.8, 1.85, 1.65, 2.1, whitePlume);
    // Subtle organic cinnabar-red crown cap
    headVol.box(2, 15, 5, 4, 15, 7, ms.crown);
    sculptTaperedSegment(headVol, 3, 13.5, 7.6, 3, 13.1, 12.2, 0.85, 0.46, 0x8f8c78);
    headVol.set(1, 14, 6, 0x18181b, MAT_METAL);
    headVol.set(5, 14, 6, 0x18181b, MAT_METAL);

    const tailVol = new MicroVoxelVolume(5, 4, 5);
    sculptTaperedSegment(tailVol, 2, 2.4, 4, 2, 1.0, 0.5, 1.8, 0.9, inkBlack);

    const wingL = sculptFeatheredWingVolume(true, 14, 7, 11, whitePlume, ms.plumeB, inkBlack);
    const wingR = sculptFeatheredWingVolume(false, 14, 7, 11, whitePlume, ms.plumeB, inkBlack);

    const legVol = new MicroVoxelVolume(3, 15, 6);
    legVol.box(1, 13, 2, 1, 14, 2, whitePlume);
    legVol.box(1, 1, 2, 1, 12, 2, 0x2b3036);
    legVol.box(1, 0, 1, 1, 0, 5, 0x1f2429);
    legVol.set(0, 0, 4, 0x1f2429);
    legVol.set(2, 0, 4, 0x1f2429);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -4.0 * vs, z: -7.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -0.5 * vs, z: -4.6 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -4 * vs }, tailVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -14 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 14.0 * vs;
  const baseBodyY = 15.0 * vs;
  const baseHeadY = 16.4 * vs;
  const baseHeadZ = 4.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.3 * vs, -5.4 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -2.7 * vs, 1.6 * vs, 1.0 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 2.7 * vs, 1.6 * vs, 1.0 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const limbBL = makePartPivot('limbBL', -1.4 * vs, baseLegY, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.4 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'waterfowl',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: 10.5 * vs,
      swimHeadY: 11.9 * vs,
      swimLegY: 9.5 * vs,
      isWadingHeron: true,
      isGracefulCrane: true,
    },
    animateWaterfowlWaderRig
  );
}

function buildClockworkCarrierBeetleRig(materials, vs, variantSeed = 0) {
  const id = 'clockwork_carrier_beetle';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.clockwork_carrier_beetle[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const bronzeShell = dither2(ms.shellA, ms.shellB, 138);

    const bodyVol = new MicroVoxelVolume(13, 10, 17);
    bodyVol.ellipsoid(6, 4.6, 8.2, 5.2, 3.8, 7.0, bronzeShell, MAT_METAL);
    // Central elytra seam, brass rivets & archaeological survey scroll canisters
    bodyVol.box(6, 7, 2, 6, 8, 12, 0x2e2620, MAT_METAL);
    for (const rz of [3, 6, 9, 12]) {
      bodyVol.set(4, 8, rz, ms.gear, MAT_METAL);
      bodyVol.set(8, 8, rz, ms.gear, MAT_METAL);
    }
    bodyVol.box(1, 5, 6, 2, 7, 11, 0x6e4e32, MAT_MATTE);
    bodyVol.box(10, 5, 6, 11, 7, 11, 0x6e4e32, MAT_MATTE);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.28 });

    // Rotating dorsal antique brass clockwork gear & winding key
    const gearVol = new MicroVoxelVolume(9, 4, 9);
    gearVol.cylinder(4, 4, 0, 1, 3.2, 3.2, ms.gear, MAT_METAL);
    for (const [gx, gz] of [[4, 0], [4, 8], [0, 4], [8, 4], [1, 1], [7, 1], [1, 7], [7, 7]]) {
      gearVol.box(gx, 0, gz, gx, 1, gz, ms.gear, MAT_METAL);
    }
    gearVol.box(4, 1, 4, 4, 3, 4, ms.shellA, MAT_METAL);
    gearVol.box(2, 3, 4, 6, 3, 4, ms.gear, MAT_METAL);

    const headVol = new MicroVoxelVolume(9, 7, 9);
    headVol.ellipsoid(4, 3.4, 3.6, 3.2, 2.4, 2.8, bronzeShell, MAT_METAL);
    // Twin warm-amber optical prospecting lenses + caliper horn
    headVol.box(1, 3, 5, 2, 4, 6, ms.lens, MAT_EMISSIVE);
    headVol.box(6, 3, 5, 7, 4, 6, ms.lens, MAT_EMISSIVE);
    sculptTaperedSegment(headVol, 4, 3.8, 5.2, 4, 6.0, 8.2, 1.1, 0.65, ms.gear, MAT_METAL);

    const legVol = new MicroVoxelVolume(4, 7, 4);
    sculptTaperedSegment(legVol, 2, 6, 2, 1, 3.5, 2, 1.0, 0.85, ms.shellA, MAT_METAL);
    sculptTaperedSegment(legVol, 1, 3.5, 2, 1, 0, 2, 0.85, 0.65, ms.gear, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -3.5 * vs, z: -8.2 * vs }, bodyVol),
      gear: buildPartTemplate(cacheId, 'gear', vs, { x: -4 * vs, y: 0, z: -4 * vs }, gearVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -3 * vs, z: -2 * vs }, headVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -6 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 6.0 * vs;
  const bodyY = 6.4 * vs;
  const headY = 6.8 * vs;
  const headZ = 6.6 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const gearPivot = makePartPivot('gearPivot', 0, 4.8 * vs, -0.6 * vs, parts.gear, mats);
  bodyGroup.add(gearPivot);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);

  const limbFL = makePartPivot('limbFL', -4.6 * vs, legY, 3.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 4.6 * vs, legY, 3.8 * vs, parts.leg, mats);
  const midLimbL = makePartPivot('midLimbL', -4.9 * vs, legY, 0.0, parts.leg, mats);
  const midLimbR = makePartPivot('midLimbR', 4.9 * vs, legY, 0.0, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -4.5 * vs, legY, -4.0 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 4.5 * vs, legY, -4.0 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, midLimbL, midLimbR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      gearPivot,
      headPivot,
      limbFL,
      limbFR,
      midLimbL,
      midLimbR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 10.5,
      walkAmp: 0.48,
      isHeavyTortoise: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildMistfenGiantSalamanderRig(materials, vs, variantSeed = 0) {
  const id = 'mistfen_giant_salamander';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.mistfen_giant_salamander[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const mottledFn = (x, y, z) => {
      if (y <= 1) return 0xb8ad9c;
      if (((x * 5 + z * 3 + y * 2) % 6) === 0) return ms.spot;
      return (x + z) % 2 === 0 ? ms.skinA : ms.skinB;
    };

    const bodyVol = new MicroVoxelVolume(11, 6, 18);
    bodyVol.ellipsoid(5, 2.8, 9.0, 4.2, 2.1, 7.6, mottledFn);
    // Low dorsal amphibian tail-fin crest
    bodyVol.box(5, 4, 2, 5, 5, 13, ms.skinB);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.22 });

    // Broad flat amphibian smile head + 3 pairs of feathery external gills
    const headVol = new MicroVoxelVolume(13, 7, 9);
    headVol.ellipsoid(6, 2.8, 4.5, 4.1, 2.0, 3.6, mottledFn);
    for (const side of [-1, 1]) {
      const gx = 6 + side * 4;
      sculptTaperedSegment(headVol, gx, 4.2, 3.0, gx + side * 1.8, 5.8, 1.8, 0.75, 0.45, ms.gill);
      sculptTaperedSegment(headVol, gx, 3.2, 3.2, gx + side * 2.0, 4.0, 2.0, 0.75, 0.45, ms.gill);
      sculptTaperedSegment(headVol, gx, 2.2, 3.4, gx + side * 1.6, 2.4, 2.2, 0.72, 0.45, ms.gill);
    }
    headVol.set(3, 4, 6, 0x18181b, MAT_METAL);
    headVol.set(9, 4, 6, 0x18181b, MAT_METAL);
    headVol.set(3, 4, 7, ms.spot);
    headVol.set(9, 4, 7, ms.spot);

    const tailVol = new MicroVoxelVolume(5, 6, 14);
    sculptTaperedSegment(tailVol, 2, 2.8, 13, 2, 2.6, 1, 1.8, 0.65, mottledFn);
    tailVol.box(2, 1, 1, 2, 5, 12, ms.skinB); // paddle tail fin

    const legVol = new MicroVoxelVolume(4, 4, 4);
    legVol.box(1, 1, 1, 2, 3, 2, ms.skinA);
    legVol.box(0, 0, 1, 3, 0, 3, ms.spot);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -2.5 * vs, z: -9 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -6 * vs, y: -2.5 * vs, z: -2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2.8 * vs, z: -13 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -3 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 3.0 * vs;
  const bodyY = 3.2 * vs;
  const headY = 3.4 * vs;
  const headZ = 6.8 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.0, -7.8 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -3.8 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.8 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.6 * vs, legY, -4.6 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.6 * vs, legY, -4.6 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 7.4,
      walkAmp: 0.54,
      isHeavyTortoise: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildRiverBeaverRig(materials, vs, variantSeed = 0) {
  const id = 'river_beaver';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.river_beaver[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const furFn = dither2(ms.furA, ms.furB, 146);
    const paddleFn = (x, y, z) => ((x + z) % 2 === 0 ? ms.tail : 0x4a3e37);

    const bodyVol = new MicroVoxelVolume(11, 9, 14);
    bodyVol.ellipsoid(5, 4.4, 6.8, 4.1, 3.6, 5.8, (x, y, z) => (y <= 2 ? ms.belly : furFn(x, y, z)));
    bodyVol.ellipsoid(5, 4.8, 4.5, 4.3, 3.8, 3.8, furFn);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.24 });

    const headVol = new MicroVoxelVolume(9, 7, 9);
    headVol.ellipsoid(4, 3.4, 3.8, 3.1, 2.5, 3.0, furFn);
    headVol.box(2, 2, 6, 6, 3, 7, ms.belly);
    headVol.set(4, 3, 7, 0x18181b, MAT_METAL);
    // Iconic orange-ochre wood-chiseling beaver incisors + peeled willow branch held in jaws
    headVol.box(3, 0, 6, 5, 1, 6, 0xd9822b);
    headVol.box(0, 1, 7, 8, 2, 8, 0xb89c6e);
    headVol.set(0, 2, 8, 0x5c7342);
    headVol.set(2, 4, 5, 0x18181b, MAT_METAL);
    headVol.set(6, 4, 5, 0x18181b, MAT_METAL);

    // Wide, flat, scaly oval beaver paddle tail!
    const tailVol = new MicroVoxelVolume(9, 3, 12);
    tailVol.ellipsoid(4, 1.2, 6.0, 3.6, 0.85, 5.4, paddleFn);

    const legVol = new MicroVoxelVolume(3, 5, 4);
    legVol.box(1, 1, 1, 1, 4, 2, furFn);
    legVol.box(0, 0, 1, 2, 0, 3, ms.tail);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -3.8 * vs, z: -6.8 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -2.8 * vs, z: -2.0 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -4 * vs, y: -1.0 * vs, z: -11.0 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -4 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 4.0 * vs;
  const bodyY = 4.6 * vs;
  const headY = 5.8 * vs;
  const headZ = 4.8 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, -1.2 * vs, -5.6 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.6 * vs, legY, 3.2 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.6 * vs, legY, 3.2 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.8 * vs, legY, -3.2 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.8 * vs, legY, -3.2 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 9.2,
      walkAmp: 0.56,
      isBeaverGnawer: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildSnowLeopardRig(materials, vs, variantSeed = 0) {
  const id = 'snow_leopard';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.snow_leopard[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const baseFur = dither2(ms.coatA, ms.coatB, 148);
    const rosetteFn = (x, y, z) => {
      if (y <= 2) return ms.belly;
      const gx = x % 4;
      const gz = z % 5;
      if ((gx === 1 || gx === 2) && (gz === 1 || gz === 3) && !((gx === 1 && gz === 2))) {
        return ms.rosette;
      }
      return baseFur(x, y, z);
    };

    const bodyVol = new MicroVoxelVolume(11, 10, 21);
    bodyVol.ellipsoid(5, 5.0, 10.5, 3.7, 3.4, 8.6, rosetteFn);
    bodyVol.ellipsoid(5, 5.4, 15.0, 3.9, 3.6, 3.8, rosetteFn);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.25 });

    const headVol = new MicroVoxelVolume(9, 8, 10);
    headVol.ellipsoid(4, 4.0, 4.2, 3.1, 2.7, 3.2, rosetteFn);
    sculptTaperedSegment(headVol, 4, 3.2, 6.2, 4, 2.8, 8.6, 1.9, 1.4, ms.belly);
    headVol.set(4, 3, 9, 0x262220, MAT_METAL);
    headVol.set(2, 4, 7, 0x9ab8c9, MAT_EMISSIVE); // pale ice-slate snow-leopard eyes
    headVol.set(6, 4, 7, 0x9ab8c9, MAT_EMISSIVE);

    const earVol = new MicroVoxelVolume(3, 3, 3);
    earVol.box(0, 0, 1, 2, 2, 1, ms.rosette);
    earVol.set(1, 1, 2, ms.coatB);

    // Extra-long, thick plush balancing snow-leopard tail (nearly full body length!)
    const tailVol = new MicroVoxelVolume(7, 7, 19);
    sculptTaperedSegment(tailVol, 3, 4.5, 18, 3, 2.4, 8, 1.65, 1.95, rosetteFn);
    sculptTaperedSegment(tailVol, 3, 2.4, 8, 3, 3.2, 1, 1.95, 1.6, rosetteFn);

    const legVol = new MicroVoxelVolume(4, 10, 5);
    sculptTaperedSegment(legVol, 2, 9, 2.4, 2, 2.0, 2.4, 1.45, 1.15, rosetteFn);
    legVol.box(1, 0, 1, 3, 1, 4, ms.belly); // broad furry snow-paws

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -4.2 * vs, z: -10.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -3.2 * vs, z: -2.2 * vs }, headVol),
      ear: buildPartTemplate(cacheId, 'ear', vs, { x: -1 * vs, y: 0, z: -1 * vs }, earVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -3 * vs, y: -4.2 * vs, z: -18 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -9 * vs, z: -2.4 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 9.0 * vs;
  const bodyY = 9.4 * vs;
  const headY = 11.2 * vs;
  const headZ = 7.8 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -2.2 * vs, 2.4 * vs, 1.6 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 2.2 * vs, 2.4 * vs, 1.6 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 0.8 * vs, -8.8 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.8 * vs, legY, 5.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.8 * vs, legY, 5.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.7 * vs, legY, -6.0 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.7 * vs, legY, -6.0 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 9.8,
      walkAmp: 0.66,
      gait: 'gallop',
      restTailPitch: -0.14,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildAlpineMarmotRig(materials, vs, variantSeed = 0) {
  const id = 'alpine_marmot';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.alpine_marmot[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const furFn = dither2(ms.furA, ms.furB, 146);

    const bodyVol = new MicroVoxelVolume(9, 9, 13);
    bodyVol.ellipsoid(4, 4.2, 6.2, 3.6, 3.4, 5.2, (x, y, z) => (y <= 2 || (z >= 8 && x >= 2 && x <= 6 && y <= 5) ? ms.belly : furFn(x, y, z)));
    bakeAnatomicalContactAO(bodyVol, { strength: 0.22 });

    const headVol = new MicroVoxelVolume(7, 7, 8);
    headVol.ellipsoid(3, 3.2, 3.6, 2.8, 2.3, 2.8, furFn);
    headVol.box(1, 5, 2, 5, 5, 5, ms.cap);
    headVol.box(2, 2, 5, 4, 3, 6, ms.belly);
    headVol.set(3, 1, 6, 0xf5efe6); // pale marmot incisors
    headVol.set(3, 3, 7, 0x18181b, MAT_METAL);
    headVol.set(1, 4, 5, 0x18181b, MAT_METAL);
    headVol.set(5, 4, 5, 0x18181b, MAT_METAL);

    const tailVol = new MicroVoxelVolume(5, 4, 7);
    sculptTaperedSegment(tailVol, 2, 2, 6, 2, 1.6, 1, 1.35, 1.0, ms.cap);

    const legVol = new MicroVoxelVolume(3, 5, 4);
    legVol.box(1, 1, 1, 1, 4, 2, furFn);
    legVol.box(0, 0, 1, 2, 0, 3, ms.cap);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3.8 * vs, z: -6.2 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -2.5 * vs, z: -2.0 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -6 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -4 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 4.0 * vs;
  const bodyY = 4.4 * vs;
  const headY = 5.8 * vs;
  const headZ = 4.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.2 * vs, -4.8 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.1 * vs, legY, 2.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.1 * vs, legY, 2.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.2 * vs, legY, -3.0 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.2 * vs, legY, -3.0 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 11.5,
      walkAmp: 0.62,
      isBipedalSentry: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildCoastalSeaTurtleRig(materials, vs, variantSeed = 0) {
  const id = 'coastal_sea_turtle';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.coastal_sea_turtle[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const scuteFn = (x, y, z) => {
      if (y <= 1) return ms.plastron;
      const hexCell = ((Math.floor(x / 3) + Math.floor(z / 4)) % 2 === 0);
      return hexCell ? ms.shellA : ms.shellB;
    };

    const bodyVol = new MicroVoxelVolume(15, 7, 19);
    bodyVol.ellipsoid(7, 3.0, 9.5, 6.4, 2.6, 8.2, scuteFn);
    bodyVol.ellipsoid(7, 1.4, 9.5, 5.4, 1.0, 7.0, ms.plastron);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.24 });

    const headVol = new MicroVoxelVolume(7, 6, 8);
    headVol.ellipsoid(3, 2.8, 4.0, 2.4, 2.0, 3.0, ms.skin);
    headVol.box(2, 2, 6, 4, 3, 7, ms.shellB);
    headVol.set(1, 3, 5, 0x18181b, MAT_METAL);
    headVol.set(5, 3, 5, 0x18181b, MAT_METAL);

    // Swept wing-like marine fore-flippers & smaller hind steering flippers
    const foreFlipperL = new MicroVoxelVolume(9, 2, 6);
    sculptTaperedSegment(foreFlipperL, 8, 1, 3, 1, 0.5, 1, 1.6, 0.75, ms.skin);
    const foreFlipperR = new MicroVoxelVolume(9, 2, 6);
    sculptTaperedSegment(foreFlipperR, 0, 1, 3, 7, 0.5, 1, 1.6, 0.75, ms.skin);

    const hindFlipperVol = new MicroVoxelVolume(4, 2, 5);
    hindFlipperVol.box(0, 0, 0, 3, 1, 4, ms.skin);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -2.2 * vs, z: -9.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -2.2 * vs, z: -1.5 * vs }, headVol),
      flipL: buildPartTemplate(cacheId, 'flipL', vs, { x: -8 * vs, y: -1 * vs, z: -3 * vs }, foreFlipperL),
      flipR: buildPartTemplate(cacheId, 'flipR', vs, { x: 0, y: -1 * vs, z: -3 * vs }, foreFlipperR),
      hind: buildPartTemplate(cacheId, 'hind', vs, { x: -2 * vs, y: -1 * vs, z: -4 * vs }, hindFlipperVol),
    };
  });

  const root = new THREE.Group();
  const legY = 1.6 * vs;
  const bodyY = 2.6 * vs;
  const headY = 3.0 * vs;
  const headZ = 8.0 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const limbFL = makePartPivot('limbFL', -5.4 * vs, legY, 4.4 * vs, parts.flipL, mats);
  const limbFR = makePartPivot('limbFR', 5.4 * vs, legY, 4.4 * vs, parts.flipR, mats);
  const limbBL = makePartPivot('limbBL', -3.8 * vs, legY, -7.2 * vs, parts.hind, mats);
  const limbBR = makePartPivot('limbBR', 3.8 * vs, legY, -7.2 * vs, parts.hind, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 5.2,
      walkAmp: 0.44,
      isHeavyTortoise: true,
      isFlipperCrawler: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildTruffleWildBoarRig(materials, vs, variantSeed = 0) {
  const id = 'truffle_wild_boar';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.truffle_wild_boar[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const bristleFn = dither2(ms.coatA, ms.coatB, 142);

    const bodyVol = new MicroVoxelVolume(11, 11, 17);
    bodyVol.ellipsoid(5, 5.2, 8.5, 4.3, 4.0, 7.0, bristleFn);
    bodyVol.ellipsoid(5, 5.8, 11.4, 4.6, 4.4, 4.2, bristleFn);
    // Stiff dorsal razorback ridge mane
    for (let z = 4; z <= 14; z++) {
      bodyVol.box(4, 9, z, 6, 10, z, ms.mane);
    }
    bakeAnatomicalContactAO(bodyVol, { strength: 0.28 });

    const headVol = new MicroVoxelVolume(9, 9, 12);
    sculptTaperedSegment(headVol, 4, 4.4, 1.5, 4, 3.0, 9.8, 3.2, 1.65, bristleFn);
    // Earth-dusted sensitive truffle-rooting snout disc & curved ivory tusks
    headVol.cylinder(4, 3.0, 10, 11, 1.55, 1.45, 0x6e5544);
    headVol.box(1, 2, 7, 1, 5, 8, ms.tusk);
    headVol.box(7, 2, 7, 7, 5, 8, ms.tusk);
    headVol.set(2, 5, 5, 0x18181b, MAT_METAL);
    headVol.set(6, 5, 5, 0x18181b, MAT_METAL);

    const earVol = new MicroVoxelVolume(3, 4, 3);
    earVol.box(0, 0, 1, 2, 3, 2, ms.coatA);

    const tailVol = new MicroVoxelVolume(3, 4, 5);
    sculptTaperedSegment(tailVol, 1, 3, 4, 1, 1, 0, 0.75, 0.55, ms.mane);

    const legVol = new MicroVoxelVolume(4, 7, 4);
    sculptTaperedSegment(legVol, 2, 6, 2, 2, 1, 2, 1.35, 0.95, bristleFn);
    legVol.box(1, 0, 1, 2, 1, 3, 0x241f1c);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -4.5 * vs, z: -8.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -3.5 * vs, z: -1.5 * vs }, headVol),
      ear: buildPartTemplate(cacheId, 'ear', vs, { x: -1 * vs, y: 0, z: -1 * vs }, earVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -3 * vs, z: -4 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -6 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 6.0 * vs;
  const bodyY = 6.6 * vs;
  const headY = 6.8 * vs;
  const headZ = 6.6 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -2.4 * vs, 2.8 * vs, 1.5 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 2.4 * vs, 2.8 * vs, 1.5 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 0.8 * vs, -7.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.8 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.8 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.7 * vs, legY, -4.6 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.7 * vs, legY, -4.6 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 10.2,
      walkAmp: 0.62,
      grazeHeadDrop: 2.8 * vs,
      grazePitch: 0.58,
      goreAttack: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildSteppeSaigaAntelopeRig(materials, vs, variantSeed = 0) {
  const id = 'steppe_saiga_antelope';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.steppe_saiga_antelope[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = dither2(ms.coatA, ms.coatB, 146);

    const bodyVol = new MicroVoxelVolume(10, 10, 18);
    bodyVol.ellipsoid(4.5, 5.2, 9.0, 3.6, 3.5, 7.4, (x, y, z) => (y <= 2 ? ms.belly : coatFn(x, y, z)));
    bakeAnatomicalContactAO(bodyVol, { strength: 0.24 });

    // Iconic bulbous downward-arched dust-filtering saiga proboscis + amber ringed lyre horns
    const headVol = new MicroVoxelVolume(9, 15, 12);
    sculptTaperedSegment(headVol, 4, 1.0, 3.0, 4, 6.4, 5.8, 2.0, 1.65, coatFn);
    headVol.ellipsoid(4, 7.2, 6.4, 2.3, 2.0, 2.8, coatFn);
    // Swollen flexible saiga trunk snout overhanging lower lip
    headVol.ellipsoid(4, 6.4, 9.2, 1.85, 2.0, 2.2, coatFn);
    headVol.box(3, 4, 10, 5, 5, 11, 0x3b3028);
    // Upright ringed amber-ivory lyre horns
    for (const sx of [2.4, 5.6]) {
      sculptTaperedSegment(headVol, sx, 8.6, 6.0, sx + (sx < 4 ? -0.6 : 0.6), 14.0, 4.6, 0.85, 0.48, ms.horn);
    }
    headVol.set(2, 7, 7, 0x18181b, MAT_METAL);
    headVol.set(6, 7, 7, 0x18181b, MAT_METAL);

    const earVol = new MicroVoxelVolume(3, 4, 3);
    earVol.box(1, 0, 1, 1, 3, 1, coatFn);

    const tailVol = new MicroVoxelVolume(3, 4, 4);
    tailVol.box(1, 1, 1, 1, 3, 3, ms.belly);

    const legVol = new MicroVoxelVolume(3, 12, 4);
    sculptTaperedSegment(legVol, 1, 11, 2, 1, 1.5, 2, 1.15, 0.72, coatFn);
    legVol.box(1, 0, 1, 1, 1, 3, 0x292524);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4.5 * vs, y: -4.4 * vs, z: -9 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -1.0 * vs, z: -3 * vs }, headVol),
      ear: buildPartTemplate(cacheId, 'ear', vs, { x: -1 * vs, y: 0, z: -1 * vs }, earVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -2 * vs, z: -3 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -11 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 11.0 * vs;
  const bodyY = 11.6 * vs;
  const headY = 13.0 * vs;
  const headZ = 6.8 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -2.0 * vs, 7.4 * vs, 2.2 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 2.0 * vs, 7.4 * vs, 2.2 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 0.8 * vs, -7.8 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.3 * vs, legY, 5.2 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.3 * vs, legY, 5.2 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.2 * vs, legY, -5.4 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.2 * vs, legY, -5.4 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 11.2,
      walkAmp: 0.72,
      gait: 'gallop',
      fleeLeapHeight: 0.16,
      grazeHeadDrop: 6.2 * vs,
      hasGrazingLookoutCycle: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildForestBadgerRig(materials, vs, variantSeed = 0) {
  const id = 'forest_badger';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.forest_badger[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const grizzledBack = dither2(ms.coatA, ms.coatB, 145);

    const bodyVol = new MicroVoxelVolume(11, 8, 15);
    bodyVol.ellipsoid(5, 3.8, 7.2, 4.3, 3.0, 6.2, (x, y) => (y <= 2 ? ms.stripeDark : grizzledBack(x, y, 0)));
    bakeAnatomicalContactAO(bodyVol, { strength: 0.24 });

    // Iconic black-and-white longitudinally striped badger wedge head
    const headVol = new MicroVoxelVolume(7, 6, 10);
    const faceStripeFn = (x, y) => {
      if (y <= 1) return ms.stripeDark;
      if (x === 3 || x <= 0 || x >= 6) return ms.stripeLight;
      return ms.stripeDark;
    };
    sculptTaperedSegment(headVol, 3, 2.8, 1.5, 3, 2.2, 8.5, 2.6, 1.25, faceStripeFn);
    headVol.set(3, 2, 9, 0x18181b, MAT_METAL);
    headVol.set(1, 3, 5, 0x18181b, MAT_METAL);
    headVol.set(5, 3, 5, 0x18181b, MAT_METAL);

    const tailVol = new MicroVoxelVolume(5, 3, 5);
    sculptTaperedSegment(tailVol, 2, 1.5, 4, 2, 1.2, 0.5, 1.4, 0.9, grizzledBack);

    const legVol = new MicroVoxelVolume(3, 5, 4);
    legVol.box(1, 1, 1, 1, 4, 2, ms.stripeDark);
    legVol.box(0, 0, 1, 2, 0, 3, 0x3b3530); // stout digging claws

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -3.2 * vs, z: -7.2 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -2.2 * vs, z: -1.5 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1.5 * vs, z: -4 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -4 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 4.0 * vs;
  const bodyY = 4.4 * vs;
  const headY = 4.8 * vs;
  const headZ = 5.8 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.0, -6.0 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.8 * vs, legY, 3.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.8 * vs, legY, 3.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.8 * vs, legY, -3.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.8 * vs, legY, -3.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 10.6,
      walkAmp: 0.56,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildMeadowRingneckPheasantRig(materials, vs, variantSeed = 0) {
  const id = 'meadow_ringneck_pheasant';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.meadow_ringneck_pheasant[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const copperPlume = dither2(ms.plumeA, ms.plumeB, 142);

    const bodyVol = new MicroVoxelVolume(8, 7, 12);
    bodyVol.ellipsoid(4, 3.5, 6.0, 2.8, 2.5, 4.6, (x, y, z) => ((x + z) % 4 === 0 && y >= 4 ? 0x2b211a : copperPlume(x, y, z)));

    const headVol = new MicroVoxelVolume(5, 8, 7);
    sculptTaperedSegment(headVol, 2, 0, 2.2, 2, 4.6, 3.0, 1.3, 1.2, ms.neckHex, MAT_METAL);
    // Crisp white pheasant neck-ring
    headVol.box(1, 2, 2, 3, 2, 4, 0xf5f3ed);
    headVol.ellipsoid(2, 5.2, 3.2, 1.65, 1.5, 1.8, ms.neckHex, MAT_METAL);
    headVol.box(1, 4, 4, 3, 5, 4, ms.wattle);
    headVol.box(2, 5, 5, 2, 5, 6, 0xd9c79e);

    // Long barred pheasant tail feather train
    const tailVol = new MicroVoxelVolume(3, 4, 14);
    sculptTaperedSegment(tailVol, 1, 2, 13, 1, 3.2, 0, 1.15, 0.45, (x, y, z) => (z % 2 === 0 ? ms.plumeB : 0x38281c));

    const wingL = sculptFeatheredWingVolume(true, 7, 4, 7, copperPlume, ms.plumeA);
    const wingR = sculptFeatheredWingVolume(false, 7, 4, 7, copperPlume, ms.plumeA);

    const legVol = new MicroVoxelVolume(3, 6, 4);
    legVol.box(1, 1, 1, 1, 5, 1, 0x6e655c);
    legVol.box(0, 0, 1, 2, 0, 3, 0x575049);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3 * vs, z: -6 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -2 * vs, y: -0.5 * vs, z: -2.5 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -2 * vs, z: -13 * vs }, tailVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -5 * vs, z: -1.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 5.0 * vs;
  const baseBodyY = 5.8 * vs;
  const baseHeadY = 7.4 * vs;
  const baseHeadZ = 3.6 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.5 * vs, -4.4 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -2.4 * vs, 1.2 * vs, 0.8 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 2.4 * vs, 1.2 * vs, 0.8 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const limbBL = makePartPivot('limbBL', -1.2 * vs, baseLegY, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.2 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'waterfowl',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: baseBodyY,
      swimHeadY: baseHeadY,
      swimLegY: baseLegY,
    },
    animateWaterfowlWaderRig
  );
}

function buildCoastalPelicanRig(materials, vs, variantSeed = 0) {
  const id = 'coastal_pelican';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.coastal_pelican[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const plumeFn = dither2(ms.plumeA, ms.plumeB, 165);

    const bodyVol = new MicroVoxelVolume(10, 9, 15);
    bodyVol.ellipsoid(5, 4.4, 7.5, 3.8, 3.2, 6.0, plumeFn);

    const headVol = new MicroVoxelVolume(7, 11, 14);
    sculptTaperedSegment(headVol, 3, 0.5, 3.2, 3, 6.8, 4.8, 1.7, 1.5, plumeFn);
    headVol.ellipsoid(3, 7.6, 5.2, 2.0, 1.8, 2.2, ms.plumeA);
    // Long flat upper pelican bill with hooked nail tip
    headVol.box(2, 7, 7, 4, 7, 13, 0xd9b36c);
    headVol.set(3, 6, 13, 0xb85d34);
    headVol.set(1, 8, 6, 0x18181b, MAT_METAL);
    headVol.set(5, 8, 6, 0x18181b, MAT_METAL);

    // Elastic ochre gular throat pouch suspended beneath the long bill!
    const pouchVol = new MicroVoxelVolume(5, 5, 8);
    pouchVol.ellipsoid(2, 2.4, 4.0, 1.75, 2.1, 3.6, ms.pouch);

    const tailVol = new MicroVoxelVolume(5, 3, 5);
    sculptTaperedSegment(tailVol, 2, 1.5, 4, 2, 1.2, 1, 1.8, 1.0, ms.plumeB);

    const wingL = sculptFeatheredWingVolume(true, 12, 6, 10, plumeFn, ms.plumeB, ms.wingTip);
    const wingR = sculptFeatheredWingVolume(false, 12, 6, 10, plumeFn, ms.plumeB, ms.wingTip);

    const legVol = new MicroVoxelVolume(4, 6, 5);
    legVol.box(1, 1, 2, 2, 5, 2, 0xc48b3b);
    legVol.box(0, 0, 1, 3, 0, 4, 0xb57d32);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -3.8 * vs, z: -7.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -0.5 * vs, z: -3.2 * vs }, headVol),
      pouch: buildPartTemplate(cacheId, 'pouch', vs, { x: -2 * vs, y: -4.2 * vs, z: 0 }, pouchVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1.5 * vs, z: -4 * vs }, tailVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -5 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 5.0 * vs;
  const baseBodyY = 6.2 * vs;
  const baseHeadY = 7.8 * vs;
  const baseHeadZ = 4.4 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const gularPouchPivot = makePartPivot('gularPouchPivot', 0, 6.6 * vs, 2.8 * vs, parts.pouch, mats);
  headPivot.add(gularPouchPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 0.4 * vs, -5.6 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -3.2 * vs, 1.4 * vs, 1.0 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 3.2 * vs, 1.4 * vs, 1.0 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const limbBL = makePartPivot('limbBL', -1.8 * vs, baseLegY, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.8 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'waterfowl',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      gularPouchPivot,
      tailPivot,
      wingL,
      wingR,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: 2.6 * vs,
      swimHeadY: 4.2 * vs,
      swimLegY: 1.4 * vs,
    },
    animateWaterfowlWaderRig
  );
}

function buildCoralGiantHermitCrabRig(materials, vs, variantSeed = 0) {
  const id = 'coral_giant_hermit_crab';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.coral_giant_hermit_crab[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const crabFn = dither2(ms.crabA, ms.crabB, 146);
    const conchFn = (x, y, z) => ((y + z) % 3 === 0 ? ms.shellB : ms.shellA);

    const bodyVol = new MicroVoxelVolume(15, 14, 17);
    // Front crustacean cephalothorax emerging from the spiral sea-conch aperture
    bodyVol.ellipsoid(7, 3.4, 11.2, 4.4, 2.5, 3.8, crabFn);
    // Large tiered spiral sea-conch shell carried obliquely on the crab's back!
    sculptTaperedSegment(bodyVol, 7, 5.2, 9.8, 7, 7.6, 5.6, 5.2, 3.9, conchFn);
    sculptTaperedSegment(bodyVol, 7, 7.6, 5.6, 7.4, 10.4, 2.4, 3.8, 2.2, conchFn);
    sculptTaperedSegment(bodyVol, 7.4, 10.4, 2.4, 7.8, 12.4, 0.8, 2.1, 0.85, ms.shellB);
    // Stalked hermit-crab eyes & antennae
    bodyVol.box(5, 5, 14, 5, 7, 14, ms.crabA);
    bodyVol.box(9, 5, 14, 9, 7, 14, ms.crabA);
    bodyVol.set(5, 7, 15, 0x18181b, MAT_METAL);
    bodyVol.set(9, 7, 15, 0x18181b, MAT_METAL);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.28 });

    const clawRVol = new MicroVoxelVolume(7, 6, 11);
    sculptTaperedSegment(clawRVol, 2, 3, 1, 3.5, 3.0, 5, 1.4, 2.0, crabFn);
    clawRVol.ellipsoid(3.5, 2.8, 7.5, 2.6, 2.2, 3.0, crabFn);
    const dactylRVol = new MicroVoxelVolume(3, 3, 5);
    dactylRVol.box(1, 0, 0, 2, 2, 4, ms.crabB);

    const clawLVol = new MicroVoxelVolume(5, 5, 9);
    sculptTaperedSegment(clawLVol, 2, 2.5, 1, 2, 2.5, 6.5, 1.2, 1.6, crabFn);

    const legLVol = new MicroVoxelVolume(9, 7, 3);
    sculptTaperedSegment(legLVol, 7, 3.5, 1, 4, 5.8, 1, 1.0, 0.85, crabFn);
    sculptTaperedSegment(legLVol, 4, 5.8, 1, 1, 0, 1, 0.85, 0.65, ms.crabA);

    const legRVol = new MicroVoxelVolume(9, 7, 3);
    sculptTaperedSegment(legRVol, 1, 3.5, 1, 4, 5.8, 1, 1.0, 0.85, crabFn);
    sculptTaperedSegment(legRVol, 4, 5.8, 1, 7, 0, 1, 0.85, 0.65, ms.crabA);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -2.8 * vs, z: -9.5 * vs }, bodyVol),
      clawR: buildPartTemplate(cacheId, 'clawR', vs, { x: -2 * vs, y: -2.8 * vs, z: -1 * vs }, clawRVol),
      dactylR: buildPartTemplate(cacheId, 'dactylR', vs, { x: -1.5 * vs, y: -1 * vs, z: 0 }, dactylRVol),
      clawL: buildPartTemplate(cacheId, 'clawL', vs, { x: -2.5 * vs, y: -2.5 * vs, z: -1 * vs }, clawLVol),
      legL: buildPartTemplate(cacheId, 'legL', vs, { x: -7 * vs, y: -3.5 * vs, z: -1 * vs }, legLVol),
      legR: buildPartTemplate(cacheId, 'legR', vs, { x: -1 * vs, y: -3.5 * vs, z: -1 * vs }, legRVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 4.0 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);

  const clawLPivot = makePartPivot('clawLPivot', -4.2 * vs, 0.3 * vs, 3.4 * vs, parts.clawL, mats);
  const clawRPivot = makePartPivot('clawRPivot', 4.4 * vs, 0.5 * vs, 3.6 * vs, parts.clawR, mats);
  const jawPivot = makePartPivot('jawPivot', 1.6 * vs, 1.2 * vs, 6.2 * vs, parts.dactylR, mats);
  clawRPivot.add(jawPivot);
  bodyGroup.add(clawLPivot, clawRPivot);

  const socketZs = [2.6, 1.2, -0.2, -1.6];
  const restLegYaws = [-0.28, -0.08, 0.14, 0.32];
  const leftLegs = [];
  const rightLegs = [];
  for (let i = 0; i < 4; i++) {
    const legL = makePartPivot('crabLegL' + (i + 1), -4.5 * vs, -0.5 * vs, socketZs[i] * vs, parts.legL, mats);
    const legR = makePartPivot('crabLegR' + (i + 1), 4.5 * vs, -0.5 * vs, socketZs[i] * vs, parts.legR, mats);
    legL.rotation.y = restLegYaws[i];
    legR.rotation.y = -restLegYaws[i];
    bodyGroup.add(legL, legR);
    leftLegs.push(legL);
    rightLegs.push(legR);
  }
  root.add(bodyGroup);

  return attachStandardRigBindings(
    root,
    cacheId,
    'crustacean',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot: bodyGroup,
      jawPivot,
      clawLPivot,
      clawRPivot,
      leftLegs,
      rightLegs,
      legs: [...leftLegs, ...rightLegs],
      restLegYaws,
      limbFL: clawLPivot,
      limbFR: clawRPivot,
      limbBL: leftLegs[3],
      limbBR: rightLegs[3],
      baseBodyY,
    },
    animateGiantCrabRig
  );
}

function buildLakeBlackSwanRig(materials, vs, variantSeed = 0) {
  const id = 'lake_black_swan';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.lake_black_swan[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const ebonyPlume = dither2(ms.plumeA, ms.plumeB, 152);

    const bodyVol = new MicroVoxelVolume(10, 9, 16);
    bodyVol.ellipsoid(5, 4.0, 8.0, 3.8, 3.0, 6.5, ebonyPlume);
    // Ruffled swan wing-covert arch with crisp white flight-feather edging
    bodyVol.ellipsoid(5, 5.4, 6.8, 4.1, 2.4, 4.6, (x, y) => (y === 4 && (x <= 1 || x >= 9) ? ms.trim : ebonyPlume(x, y, 0)));

    // Graceful tall S-curved black swan neck & warm carmine bill with white terminal bar
    const headVol = new MicroVoxelVolume(7, 15, 11);
    sculptTaperedSegment(headVol, 3, 0.5, 3.8, 3, 5.8, 1.8, 1.5, 1.2, ebonyPlume);
    sculptTaperedSegment(headVol, 3, 5.8, 1.8, 3, 11.4, 4.6, 1.2, 1.1, ebonyPlume);
    headVol.ellipsoid(3, 12.2, 5.0, 1.8, 1.65, 2.0, ebonyPlume);
    headVol.box(2, 11, 7, 4, 12, 9, ms.bill);
    headVol.set(3, 12, 9, ms.trim); // iconic white bar near black-swan bill tip
    headVol.set(1, 12, 5, 0x18181b, MAT_METAL);
    headVol.set(5, 12, 5, 0x18181b, MAT_METAL);

    const tailVol = new MicroVoxelVolume(5, 4, 5);
    sculptTaperedSegment(tailVol, 2, 1.4, 4, 2, 2.8, 0.8, 1.7, 0.85, ebonyPlume);

    const wingL = sculptFeatheredWingVolume(true, 11, 6, 10, ebonyPlume, ms.plumeB, ms.trim);
    const wingR = sculptFeatheredWingVolume(false, 11, 6, 10, ebonyPlume, ms.plumeB, ms.trim);

    const footVol = new MicroVoxelVolume(4, 5, 5);
    footVol.box(1, 1, 2, 2, 4, 2, 0x2b2e33);
    footVol.box(0, 0, 2, 3, 0, 4, 0x22252a);

    const rippleVol = new MicroVoxelVolume(17, 1, 21);
    for (let z = 0; z < 21; z++) {
      for (let x = 0; x < 17; x++) {
        const r = Math.hypot((x - 8) / 7.5, (z - 10) / 9.5);
        if ((r >= 0.56 && r <= 0.66) || (r >= 0.86 && r <= 0.95)) {
          rippleVol.set(x, 0, z, 0xd8e6f0, MAT_MATTE);
        }
      }
    }

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -3.4 * vs, z: -8 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -0.5 * vs, z: -3.5 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1.2 * vs, z: -4 * vs }, tailVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      foot: buildPartTemplate(cacheId, 'foot', vs, { x: -1.5 * vs, y: -4.5 * vs, z: -2 * vs }, footVol),
      ripple: buildPartTemplate(cacheId, 'ripple', vs, { x: -8 * vs, y: 0, z: -10 * vs }, rippleVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 4.5 * vs;
  const baseBodyY = 5.6 * vs;
  const baseHeadY = 7.0 * vs;
  const baseHeadZ = 4.6 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 1.0 * vs, -5.8 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -3.2 * vs, 1.5 * vs, 1.0 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 3.2 * vs, 1.5 * vs, 1.0 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const limbBL = makePartPivot('limbBL', -1.6 * vs, baseLegY, -0.5 * vs, parts.foot, mats);
  const limbBR = makePartPivot('limbBR', 1.6 * vs, baseLegY, -0.5 * vs, parts.foot, mats);
  const ripplePivot = makeWaterRipplePivot('ripplePivot', 0, 0.012, 0, parts.ripple, mats);
  ripplePivot.visible = false;
  root.add(bodyGroup, headPivot, limbBL, limbBR, ripplePivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'waterfowl',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      ripplePivot,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: 2.0 * vs,
      swimHeadY: 3.4 * vs,
      swimLegY: 1.0 * vs,
      canSurfaceDabble: true,
    },
    animateWaterfowlWaderRig
  );
}

function buildObsidianBasiliskRig(materials, vs, variantSeed = 0) {
  const id = 'obsidian_basilisk';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.obsidian_basilisk[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const basaltFn = dither2(ms.scaleA, ms.scaleB, 140);

    const bodyVol = new MicroVoxelVolume(13, 9, 22);
    bodyVol.ellipsoid(6, 4.0, 11.0, 4.8, 3.1, 9.4, basaltFn);
    // Craggy obsidian-basalt dorsal ridge spines
    for (let z = 3; z <= 18; z += 2) {
      bodyVol.box(5, 7, z, 7, 8, z + 1, ms.ridge, MAT_METAL);
    }
    bakeAnatomicalContactAO(bodyVol, { strength: 0.30 });

    const headVol = new MicroVoxelVolume(11, 8, 11);
    sculptTaperedSegment(headVol, 5, 3.6, 1.5, 5, 3.2, 9.2, 3.6, 2.1, basaltFn);
    headVol.box(2, 6, 2, 3, 7, 5, ms.ridge, MAT_METAL);
    headVol.box(7, 6, 2, 8, 7, 5, ms.ridge, MAT_METAL);
    headVol.set(2, 4, 6, ms.eye, MAT_EMISSIVE);
    headVol.set(8, 4, 6, ms.eye, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(7, 6, 15);
    sculptTaperedSegment(tailVol, 3, 3, 14, 3, 2, 1, 2.4, 0.75, basaltFn);

    const legVol = new MicroVoxelVolume(4, 6, 4);
    sculptTaperedSegment(legVol, 2, 5, 2, 1.5, 1, 2, 1.4, 1.0, basaltFn);
    legVol.box(0, 0, 1, 2, 0, 3, ms.ridge, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -3.4 * vs, z: -11 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -3 * vs, z: -1.5 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -3 * vs, y: -3 * vs, z: -14 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -5 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 5.0 * vs;
  const bodyY = 5.4 * vs;
  const headY = 5.8 * vs;
  const headZ = 9.0 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.0, -9.6 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  // Authentic 6-legged hexapod basilisk anatomy (fore, mid, hind pairs)
  const limbFL = makePartPivot('limbFL', -4.4 * vs, legY, 5.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 4.4 * vs, legY, 5.8 * vs, parts.leg, mats);
  const midLimbL = makePartPivot('midLimbL', -4.7 * vs, legY, 0.0, parts.leg, mats);
  const midLimbR = makePartPivot('midLimbR', 4.7 * vs, legY, 0.0, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -4.3 * vs, legY, -5.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 4.3 * vs, legY, -5.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, midLimbL, midLimbR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      midLimbL,
      midLimbR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 8.6,
      walkAmp: 0.56,
      isHeavyTortoise: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildAshCinderVultureRig(materials, vs, variantSeed = 0) {
  const id = 'ash_cinder_vulture';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.ash_cinder_vulture[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const plumeFn = dither2(ms.plumeA, ms.plumeB, 146);

    const bodyVol = new MicroVoxelVolume(9, 8, 13);
    bodyVol.ellipsoid(4, 4.0, 6.5, 3.2, 2.8, 5.0, plumeFn);
    // Fluffy pale-ash down collar ruff at base of neck
    bodyVol.cylinder(4, 8.8, 4, 6, 2.4, 2.2, ms.ruff);

    const headVol = new MicroVoxelVolume(5, 8, 8);
    sculptTaperedSegment(headVol, 2, 0.5, 2.2, 2, 4.6, 3.8, 1.2, 1.0, ms.skin);
    headVol.ellipsoid(2, 5.2, 4.2, 1.5, 1.4, 1.8, ms.skin);
    headVol.box(2, 4, 6, 2, 5, 7, 0x524c46);
    headVol.set(2, 3, 7, 0x262320);
    headVol.set(0, 5, 5, 0xc99236, MAT_EMISSIVE);
    headVol.set(4, 5, 5, 0xc99236, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(5, 2, 6);
    sculptTaperedSegment(tailVol, 2, 1, 5, 2, 1, 0, 2.0, 1.4, ms.plumeA);

    const wingL = sculptFeatheredWingVolume(true, 15, 5, 10, plumeFn, ms.plumeB, 0x1c1a19);
    const wingR = sculptFeatheredWingVolume(false, 15, 5, 10, plumeFn, ms.plumeB, 0x1c1a19);

    const legVol = new MicroVoxelVolume(3, 5, 4);
    legVol.box(1, 1, 1, 1, 4, 2, ms.plumeA);
    legVol.box(0, 0, 1, 2, 0, 3, 0x736960);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3.5 * vs, z: -6.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -2 * vs, y: -0.5 * vs, z: -2.2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1 * vs, z: -5 * vs }, tailVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -4 * vs, z: -1.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseLegY = 4.0 * vs;
  const baseBodyY = 5.4 * vs;
  const baseHeadY = 7.0 * vs;
  const baseHeadZ = 3.8 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, baseHeadZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.2 * vs, -4.8 * vs, parts.tail, mats);
  const wingL = makePartPivot('wingL', -2.8 * vs, 1.4 * vs, 1.0 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 2.8 * vs, 1.4 * vs, 1.0 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const limbBL = makePartPivot('limbBL', -1.3 * vs, baseLegY, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.3 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'waterfowl',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      limbFL: wingL,
      limbFR: wingR,
      limbBL,
      limbBR,
      baseBodyY,
      baseHeadY,
      baseHeadZ,
      baseLegY,
      swimBodyY: baseBodyY,
      swimHeadY: baseHeadY,
      swimLegY: baseLegY,
    },
    animateWaterfowlWaderRig
  );
}

function buildSwampSnappingTurtleRig(materials, vs, variantSeed = 0) {
  const id = 'swamp_snapping_turtle';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.swamp_snapping_turtle[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const shellFn = dither2(ms.shellA, ms.shellB, 140);

    const bodyVol = new MicroVoxelVolume(15, 8, 17);
    bodyVol.ellipsoid(7, 3.4, 8.5, 6.2, 2.8, 7.2, shellFn);
    bodyVol.ellipsoid(7, 1.5, 8.5, 5.2, 1.0, 6.2, ms.belly);
    // 3 longitudinal rows of jagged alligator-snapper dorsal carapace keels
    for (const kx of [4, 7, 10]) {
      for (const kz of [4, 7, 10, 13]) {
        bodyVol.box(kx, 6, kz, kx, 7, kz + 1, ms.shellA);
      }
    }
    bakeAnatomicalContactAO(bodyVol, { strength: 0.28 });

    const headVol = new MicroVoxelVolume(7, 6, 9);
    sculptTaperedSegment(headVol, 3, 2.8, 1.5, 3, 2.6, 7.6, 2.5, 1.7, ms.skin);
    headVol.set(3, 1, 8, ms.shellA); // sharp hooked snapper beak
    headVol.set(1, 3, 5, 0xc99a3e, MAT_EMISSIVE);
    headVol.set(5, 3, 5, 0xc99a3e, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(3, 4, 9);
    sculptTaperedSegment(tailVol, 1, 2, 8, 1, 1.2, 0.5, 1.3, 0.55, ms.skin);
    tailVol.set(1, 3, 6, ms.shellA);
    tailVol.set(1, 3, 3, ms.shellA);

    const legVol = new MicroVoxelVolume(4, 5, 4);
    legVol.box(1, 1, 1, 2, 4, 2, ms.skin);
    legVol.box(0, 0, 1, 3, 0, 3, ms.belly);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -2.8 * vs, z: -8.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -2.5 * vs, z: -1.5 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -2 * vs, z: -8 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -4 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 4.0 * vs;
  const bodyY = 4.5 * vs;
  const headY = 4.8 * vs;
  const headZ = 7.0 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, -0.4 * vs, -7.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -5.2 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 5.2 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -5.0 * vs, legY, -4.6 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 5.0 * vs, legY, -4.6 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 5.4,
      walkAmp: 0.44,
      isHeavyTortoise: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildCavernCrystalStagBeetleRig(materials, vs, variantSeed = 0) {
  const id = 'cavern_crystal_stag_beetle';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.cavern_crystal_stag_beetle[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const chitinFn = dither2(ms.shellA, ms.shellB, 140);

    const bodyVol = new MicroVoxelVolume(13, 10, 16);
    bodyVol.ellipsoid(6, 4.4, 8.0, 5.0, 3.4, 6.8, chitinFn, MAT_METAL);
    // Natural smoky-amber mineral crystal clusters growing along dorsal carapace
    sculptTaperedSegment(bodyVol, 4.5, 7.0, 8.0, 3.2, 9.6, 6.5, 1.2, 0.55, ms.crystal, MAT_METAL);
    sculptTaperedSegment(bodyVol, 7.5, 7.0, 6.5, 8.8, 9.4, 5.0, 1.1, 0.5, ms.crystal, MAT_METAL);
    bodyVol.set(3, 9, 6, ms.crystal, MAT_EMISSIVE);
    bodyVol.set(8, 9, 5, ms.crystal, MAT_EMISSIVE);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.26 });

    // Branched stag-beetle antler mandibles
    const headVol = new MicroVoxelVolume(11, 7, 13);
    headVol.ellipsoid(5, 3.0, 3.0, 3.2, 2.1, 2.5, chitinFn, MAT_METAL);
    for (const side of [-1, 1]) {
      const sx = 5 + side * 2.0;
      const mx = 5 + side * 3.8;
      const ex = 5 + side * 1.4;
      sculptTaperedSegment(headVol, sx, 2.8, 4.5, mx, 3.4, 8.5, 0.95, 0.85, ms.horn, MAT_METAL);
      sculptTaperedSegment(headVol, mx, 3.4, 8.5, ex, 4.2, 12.0, 0.85, 0.52, ms.horn, MAT_METAL);
      headVol.box(Math.round(5 + side * 2.6), 3, 8, Math.round(5 + side * 2.6), 4, 9, ms.horn, MAT_METAL);
    }
    headVol.set(2, 4, 4, ms.crystal, MAT_EMISSIVE);
    headVol.set(8, 4, 4, ms.crystal, MAT_EMISSIVE);

    const legVol = new MicroVoxelVolume(4, 7, 4);
    sculptTaperedSegment(legVol, 2, 6, 2, 1, 0, 2, 0.95, 0.65, ms.shellA, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -3.5 * vs, z: -8 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -2.8 * vs, z: -2 * vs }, headVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -6 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 6.0 * vs;
  const bodyY = 6.2 * vs;
  const headY = 6.4 * vs;
  const headZ = 6.4 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);

  const limbFL = makePartPivot('limbFL', -4.4 * vs, legY, 3.6 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 4.4 * vs, legY, 3.6 * vs, parts.leg, mats);
  const midLimbL = makePartPivot('midLimbL', -4.7 * vs, legY, 0.0, parts.leg, mats);
  const midLimbR = makePartPivot('midLimbR', 4.7 * vs, legY, 0.0, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -4.3 * vs, legY, -3.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 4.3 * vs, legY, -3.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, midLimbL, midLimbR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      limbFL,
      limbFR,
      midLimbL,
      midLimbR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 10.2,
      walkAmp: 0.48,
      goreAttack: true,
      isHeavyTortoise: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildFrostMuskOxRig(materials, vs, variantSeed = 0) {
  const id = 'frost_musk_ox';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.frost_musk_ox[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = dither2(ms.coatA, ms.coatB, 140);

    const bodyVol = new MicroVoxelVolume(13, 14, 21);
    bodyVol.ellipsoid(6, 7.6, 10.5, 5.2, 4.8, 8.8, coatFn);
    // Massive muscular shoulder hump + pale cream-grey dorsal saddle patch
    bodyVol.ellipsoid(6, 10.4, 14.5, 4.6, 3.2, 4.2, coatFn);
    bodyVol.ellipsoid(6, 11.2, 9.2, 3.2, 1.4, 2.8, ms.saddle);
    // Floor-sweeping qiviut winter wool skirt hanging down both flanks
    bodyVol.box(1, 1, 3, 11, 5, 17, ms.coatA);
    bakeAnatomicalContactAO(bodyVol, { strength: 0.30 });

    // Broad keratin horn boss meeting across forehead & downward-then-upward curved musk-ox horns
    const headVol = new MicroVoxelVolume(13, 10, 11);
    headVol.ellipsoid(6, 4.8, 4.8, 3.6, 3.4, 3.6, coatFn);
    sculptTaperedSegment(headVol, 6, 4.0, 6.5, 6, 3.2, 9.4, 2.6, 2.0, coatFn);
    // Thick fused cream-keratin brow boss + swooping side horns
    headVol.box(3, 7, 4, 9, 8, 7, ms.horn);
    for (const side of [-1, 1]) {
      sculptTaperedSegment(headVol, 6 + side * 3, 7.4, 5.5, 6 + side * 5.2, 3.4, 6.2, 1.25, 0.9, ms.horn);
      sculptTaperedSegment(headVol, 6 + side * 5.2, 3.4, 6.2, 6 + side * 5.6, 5.8, 8.2, 0.85, 0.5, 0x26221e);
    }
    headVol.set(3, 5, 7, 0x18181b, MAT_METAL);
    headVol.set(9, 5, 7, 0x18181b, MAT_METAL);
    bakeAnatomicalContactAO(headVol, { strength: 0.25 });

    const tailVol = new MicroVoxelVolume(3, 5, 3);
    tailVol.box(1, 0, 1, 1, 4, 2, ms.coatA);

    const legVol = new MicroVoxelVolume(4, 9, 5);
    sculptTaperedSegment(legVol, 2, 8, 2.4, 2, 1.5, 2.4, 1.65, 1.25, ms.coatA);
    legVol.box(1, 0, 1, 3, 1, 4, 0xe3dcd2); // white hair above dark arctic hooves

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -6.2 * vs, z: -10.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -6 * vs, y: -4.5 * vs, z: -2.0 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -4 * vs, z: -2 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -8 * vs, z: -2.4 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 8.0 * vs;
  const bodyY = 8.4 * vs;
  const headY = 9.6 * vs;
  const headZ = 8.4 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 0.8 * vs, -9.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -3.4 * vs, legY, 5.4 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.4 * vs, legY, 5.4 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.3 * vs, legY, -5.6 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.3 * vs, legY, -5.6 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 7.0,
      walkAmp: 0.52,
      grazeHeadDrop: 3.4 * vs,
      goreAttack: true,
      isDefensivePhalanx: true,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildDuneFennecFoxRig(materials, vs, variantSeed = 0) {
  const id = 'dune_fennec_fox';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.dune_fennec_fox[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const sandCoat = dither2(ms.coatA, ms.coatB, 152);

    const bodyVol = new MicroVoxelVolume(8, 7, 13);
    bodyVol.ellipsoid(3.5, 3.5, 6.5, 2.8, 2.5, 5.2, (x, y, z) => (y <= 2 ? ms.innerEar : sandCoat(x, y, z)));

    const headVol = new MicroVoxelVolume(7, 6, 9);
    headVol.ellipsoid(3, 3.0, 3.6, 2.6, 2.2, 2.6, sandCoat);
    sculptTaperedSegment(headVol, 3, 2.4, 5.2, 3, 2.0, 8.0, 1.4, 0.72, ms.innerEar);
    headVol.set(3, 2, 8, 0x18181b, MAT_METAL);
    headVol.set(1, 3, 5, 0x18181b, MAT_METAL);
    headVol.set(5, 3, 5, 0x18181b, MAT_METAL);

    // Oversized dish-like radar ears lined with cream desert fluff!
    const earVol = new MicroVoxelVolume(5, 9, 3);
    sculptTaperedSegment(earVol, 2, 0, 1, 2, 8, 1, 2.0, 0.85, sandCoat);
    earVol.box(1, 1, 2, 3, 6, 2, ms.innerEar);

    const tailVol = new MicroVoxelVolume(5, 5, 11);
    sculptTaperedSegment(tailVol, 2, 2.5, 10, 2, 2.5, 1, 1.3, 1.75, (x, y, z) => (z <= 2 ? ms.tailTip : sandCoat(x, y, z)));

    const legVol = new MicroVoxelVolume(3, 6, 3);
    legVol.box(1, 1, 1, 1, 5, 1, sandCoat);
    legVol.box(0, 0, 1, 2, 0, 2, ms.innerEar);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -3.5 * vs, y: -3 * vs, z: -6.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -2.4 * vs, z: -2 * vs }, headVol),
      ear: buildPartTemplate(cacheId, 'ear', vs, { x: -2 * vs, y: 0, z: -1 * vs }, earVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2.5 * vs, z: -10 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -5 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 5.0 * vs;
  const bodyY = 5.4 * vs;
  const headY = 6.8 * vs;
  const headZ = 4.8 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -2.0 * vs, 2.4 * vs, 1.4 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 2.0 * vs, 2.4 * vs, 1.4 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 0.5 * vs, -5.4 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -1.8 * vs, legY, 3.4 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 1.8 * vs, legY, 3.4 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -1.8 * vs, legY, -3.6 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.8 * vs, legY, -3.6 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 12.2,
      walkAmp: 0.66,
      gait: 'gallop',
      isAgileFox: true,
      restEarFlare: 0.34,
    },
    animateWildHerbivoreOrBeastRig
  );
}

function buildRiverbankOtterRig(materials, vs, variantSeed = 0) {
  const id = 'riverbank_otter';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG.riverbank_otter[0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const sleekFur = dither2(ms.furA, ms.furB, 146);

    const bodyVol = new MicroVoxelVolume(8, 7, 17);
    bodyVol.ellipsoid(3.5, 3.4, 8.5, 2.8, 2.4, 7.2, (x, y, z) => (y <= 1 || (z >= 12 && y <= 3) ? ms.throat : sleekFur(x, y, z)));
    // Favorite smooth river pebble tucked at chest!
    bodyVol.ellipsoid(3.5, 2.0, 13.0, 1.1, 0.9, 1.1, ms.stone);

    const headVol = new MicroVoxelVolume(7, 6, 8);
    headVol.ellipsoid(3, 2.8, 3.8, 2.6, 2.0, 2.8, sleekFur);
    headVol.box(1, 1, 5, 5, 2, 7, ms.throat);
    headVol.set(3, 3, 7, 0x18181b, MAT_METAL);
    headVol.set(1, 3, 5, 0x18181b, MAT_METAL);
    headVol.set(5, 3, 5, 0x18181b, MAT_METAL);

    const tailVol = new MicroVoxelVolume(5, 4, 12);
    sculptTaperedSegment(tailVol, 2, 2.2, 11, 2, 1.2, 1, 1.7, 0.65, sleekFur);

    const legVol = new MicroVoxelVolume(3, 4, 4);
    legVol.box(1, 1, 1, 1, 3, 2, sleekFur);
    legVol.box(0, 0, 1, 2, 0, 3, 0x38281e);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -3.5 * vs, y: -2.8 * vs, z: -8.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -2.2 * vs, z: -2.0 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2.0 * vs, z: -11 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -3 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const legY = 3.0 * vs;
  const bodyY = 3.6 * vs;
  const headY = 4.6 * vs;
  const headZ = 6.6 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, -0.3 * vs, -7.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.2 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.2 * vs, legY, 4.4 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.2 * vs, legY, -4.6 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.2 * vs, legY, -4.6 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 11.4,
      walkAmp: 0.62,
      gait: 'gallop',
    },
    animateWildHerbivoreOrBeastRig
  );
}

export const WILDERNESS_FAUNA_AND_JRPG_IDS = Object.freeze([
  'red_stag',
  'forest_doe',
  'wild_boar',
  'red_fox',
  'snow_hare',
  'highland_ibex',
  'river_mallard',
  'white_heron',
  'woodland_pheasant',
  'swimming_fish_school',
  'golden_koi_solo',
  'emerald_slime',
  'ruby_flame_slime',
  'sapphire_frost_slime',
  'metal_king_slime',
  'treasure_mimic',
  'giant_river_crab',
  'griffon_skyhunter',
  'frost_winter_wolf',
  'mossback_tortoise',
  'wild_mustang_herd',
  'meadow_donkey',
  'pasture_wool_sheep',
  'shepherd_collie_dog',
  'coastal_seagull',
  'beach_sand_crab',
  'offshore_leaping_dolphin',
  'plateau_woolly_yak',
  'wild_cliff_griffon',
  'highland_hunting_falcon',
  'glacial_mammoth_calf',
  'magma_salamander',
  'obsidian_lava_scorpion',
  'cinderwing_fire_crow',
  'marsh_giant_crocodile',
  'venom_mist_lizard',
  'goblin_warg_raider',
  'skeletal_dreadsteed',
  'carrion_plague_hound',
  'abyssal_hellhound',
  'bactrian_pack_camel',
  'steppe_hunting_falcon',
  'ancient_moss_treant',
  'snow_crane',
  'clockwork_carrier_beetle',
  'mistfen_giant_salamander',
  'river_beaver',
  'snow_leopard',
  'alpine_marmot',
  'coastal_sea_turtle',
  'truffle_wild_boar',
  'steppe_saiga_antelope',
  'forest_badger',
  'meadow_ringneck_pheasant',
  'coastal_pelican',
  'coral_giant_hermit_crab',
  'lake_black_swan',
  'obsidian_basilisk',
  'ash_cinder_vulture',
  'swamp_snapping_turtle',
  'cavern_crystal_stag_beetle',
  'frost_musk_ox',
  'dune_fennec_fox',
  'riverbank_otter',
  'sparrow',
  'crow',
  'squirrel',
  'frog',
  'river_crab',
  'field_mouse',
  'hedgehog',
  'wild_hare',
  'hen_and_rooster',
  'mallard_duck',
  'seagull',
  'badger',
  'salmon_trout',
  'sheep',
  'goat',
  'spotted_deer',
  'gray_wolf',
  'brown_bear',
  'farm_ox',
  'moose_elk',
  'harbor_seal',
  'baleen_whale',
  'giant_sea_turtle',
  'woolly_mammoth',
]);

/* ============================================================================
 * 5. Complete 20-Creature Polymorphic Catalog & Global Registry Registration
 * ========================================================================== */

const BRONZE_WYRMLING_PALETTE = {
  scaleA: 0xb45309,
  scaleB: 0xd97706,
  scaleC: 0x92400e,
  scaleMat: MAT_METAL,
  bellyHex: 0xfde68a,
  crestHex: 0x0d9488,
  frillHex: 0x14b8a6,
  hornHex: 0xfef3c7,
  eyeHex: 0x38bdf8,
  breathHex: 0x7dd3fc,
  memA: 0x115e59,
  memB: 0xb45309,
  wingEmberHex: 0,
};

const RED_WYRMLING_PALETTE = {
  scaleA: 0x991b1b,
  scaleB: 0xdc2626,
  scaleC: 0x7f1d1d,
  scaleMat: MAT_MATTE,
  bellyHex: 0xf59e0b,
  crestHex: 0x18181b,
  frillHex: 0,
  hornHex: 0x27272a,
  eyeHex: 0xfef08a,
  breathHex: 0xff3d00,
  memA: 0x7f1d1d,
  memB: 0xea580c,
  wingEmberHex: 0xff6d00,
};


/* ============================================================================
 * V18 WAVE-1 (R1-02): 18 ISEKAI & DELICIOUS-IN-DUNGEON 3D MICRO-VOXEL MONSTERS
 * Pure stepped MicroVoxelVolume greedy meshes — 0 smooth primitives, 0 Emoji.
 * ========================================================================== */

const ISEKAI_V18_MONSTER_ID_SET = new Set([
  'gelatinous_mana_slime',
  'walking_shriek_mushroom',
  'treasure_chest_mimic',
  'screaming_mandrake',
  'colonial_living_armor',
  'basilisk_cockatrice',
  'giant_dungeon_scorpion',
  'kelpie_water_steed',
  'barometz_plant_lamb',
  'crimson_labyrinth_red_dragon',
  'dungeon_cleaner_beetle',
  'appraisal_grimoire_beholder',
  'horned_almiraj_rabbit',
  'dungeon_orc_forager',
  'kobold_trapwright',
  'harpy_cliff_songstress',
  'dryad_blossom_spirit',
  'demon_general_dullahan'
]);

function normalizeIsekaiKinematicState(rawState) {
  const s = String(rawState || 'idle').trim().toLowerCase();
  if (s === 'run' || s === 'move' || s === 'patrol' || s === 'sprint' || s === 'swim' || s === 'fly') return 'walk';
  if (s === 'alert' || s === 'warn' || s === 'aggro' || s === 'threat' || s === 'startle' || s === 'ambush_ready') return 'alert';
  if (s === 'hit' || s === 'hurt' || s === 'damaged' || s === 'stagger' || s === 'flinch' || s === 'recoil') return 'hit';
  if (s === 'attack' || s === 'swing' || s === 'melee' || s === 'bite' || s === 'slash' || s === 'cast' || s === 'casting' || s === 'spell' || s === 'roar' || s === 'breath') return 'attack';
  if (s === 'dead' || s === 'death' || s === 'downed' || s === 'corpse') return 'dead';
  return 'idle';
}

function safeFinite(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function setPivotPoseOffset(piv, dx = 0, dy = 0, dz = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  if (!piv || !piv.isObject3D) return;
  const rp = piv.userData?.restPos || { x: piv.position.x, y: piv.position.y, z: piv.position.z };
  const rr = piv.userData?.restRot || { x: piv.rotation.x, y: piv.rotation.y, z: piv.rotation.z };
  const rs = piv.userData?.restScale || { x: piv.scale.x, y: piv.scale.y, z: piv.scale.z };
  if (!piv.userData.restPos) piv.userData.restPos = rp;
  if (!piv.userData.restRot) piv.userData.restRot = rr;
  if (!piv.userData.restScale) piv.userData.restScale = rs;

  piv.position.set(
    safeFinite(rp.x + dx, rp.x),
    safeFinite(rp.y + dy, rp.y),
    safeFinite(rp.z + dz, rp.z)
  );
  piv.rotation.set(
    safeFinite(rr.x + rx, rr.x),
    safeFinite(rr.y + ry, rr.y),
    safeFinite(rr.z + rz, rr.z)
  );
  const clampedSx = Math.max(0.05, safeFinite(rs.x * sx, rs.x));
  const clampedSy = Math.max(0.05, safeFinite(rs.y * sy, rs.y));
  const clampedSz = Math.max(0.05, safeFinite(rs.z * sz, rs.z));
  piv.scale.set(clampedSx, clampedSy, clampedSz);
}

/**
 * Unified V18 Kinematic Pose Driver for all 18 Light-Anime Isekai & Delicious-in-Dungeon Micro-Voxel Monsters.
 * Supports idle / walk / alert / attack / hit / dead with volume-conserving elasticity, zero NaN, and full
 * backward compatibility with animateCreaturePose3D & CreatureSculptFactory.animateCreature.
 */
export function updateIsekaiMonsterKinematicPose(
  entityRoot,
  speciesId = null,
  animState = 'idle',
  elapsedSec = 0,
  stepPhase = 0
) {
  let root = entityRoot;
  let rawSpecies = speciesId;
  if (typeof entityRoot === 'string' && speciesId && typeof speciesId === 'object' && speciesId.isObject3D) {
    root = speciesId;
    rawSpecies = entityRoot;
  }
  if (!root || !root.isObject3D) return null;

  const rig = root.userData?.rig || null;
  const pivots = root.userData?.rigPivots || rig?.rigPivots || rig || {};
  const resolvedSpecies = String(rawSpecies || root.userData?.creatureId || rig?.creatureId || '')
    .split('__m')[0]
    .trim();

  const tBase = safeFinite(elapsedSec, 0);
  const phaseOffset = safeFinite(stepPhase, 0) + safeFinite(rig?.animPhase, 0);
  const t = tBase + phaseOffset;
  const state = normalizeIsekaiKinematicState(animState);

  if (!ISEKAI_V18_KINEMATIC_SPECIES_SET.has(resolvedSpecies)) {
    if (rig?.animateFn && rig.animateFn !== boundIsekaiRigAnimator) {
      rig.animateFn(root, animState, tBase, 0.016);
    } else if (resolvedSpecies) {
      const legacyEntry = CREATURE_SCULPT_BY_ID?.[resolvedSpecies];
      legacyEntry?.animateThreeRig?.(root, animState, tBase, 0.016);
    }
    root.updateMatrixWorld(true);
    return pivots;
  }

  // Common dead pose handling with species-appropriate collapse
  if (state === 'dead') {
    const body = pivots.bodyGroup || root.bodyGroup;
    if (resolvedSpecies === 'gelatinous_mana_slime') {
      setPivotPoseOffset(body, 0, -0.05, 0, 0, 0, 0, 1.36, 0.42, 1.36);
      setPivotPoseOffset(pivots.manaCorePivot || pivots.corePivot, 0, -0.10, 0, 0.5, 0.3, 0.4, 0.85, 0.85, 0.85);
    } else if (resolvedSpecies === 'treasure_chest_mimic') {
      setPivotPoseOffset(body, 0, -0.02, 0, 0, 0, 0.06);
      setPivotPoseOffset(pivots.upperLidPivot, 0, 0, 0, -0.24, 0, 0);
      setPivotPoseOffset(pivots.clawLPivot, 0, -0.04, 0.14, 0.34, -0.18, -0.2);
      setPivotPoseOffset(pivots.clawRPivot, 0, -0.04, 0.14, 0.34, 0.18, 0.2);
    } else {
      setPivotPoseOffset(body, 0, -0.18, 0, 0, 0, 1.28);
    }
    root.updateMatrixWorld(true);
    return pivots;
  }

  const hitJolt = state === 'hit' ? Math.sin(t * 28.0) * 0.14 : 0;
  const hitLeanBack = state === 'hit' ? -0.22 - Math.abs(Math.sin(t * 16.0)) * 0.12 : 0;

  switch (resolvedSpecies) {
    // 1. gelatinous_mana_slime: Volume-conserving elastic breathing (Y compress -> XZ bulge) + octahedral mana core spin & bob!
    case 'gelatinous_mana_slime': {
      const shell = pivots.jellyShell || pivots.limbFL;
      const innerGel = pivots.innerGelPivot;
      const core = pivots.manaCorePivot || pivots.corePivot;
      const artifacts = pivots.artifactsPivot;
      const face = pivots.facePivot || pivots.headPivot;
      const body = pivots.bodyGroup;

      let sy = 1.0 + Math.sin(t * 2.8) * 0.095;
      let hopY = 0;
      let leanX = 0;
      let coreSpinRate = 1.85;
      if (state === 'walk') {
        const hopPhase = (t * 4.4) % (Math.PI * 2);
        const s = Math.sin(hopPhase);
        if (s > 0) {
          hopY = s * 0.22;
          sy = 1.0 + s * 0.20;
          leanX = 0.12 * s;
        } else {
          hopY = 0;
          sy = 1.0 + s * 0.22; // squash on landing!
        }
      } else if (state === 'alert') {
        sy = 1.0 + Math.sin(t * 7.5) * 0.14;
        coreSpinRate = 3.2;
      } else if (state === 'attack') {
        const strike = Math.sin(t * 9.0);
        hopY = Math.max(0, strike) * 0.16;
        sy = 1.0 + strike * 0.24;
        leanX = Math.max(0, strike) * 0.28;
        coreSpinRate = 4.6;
      } else if (state === 'hit') {
        sy = 0.82 + Math.sin(t * 26.0) * 0.16;
        leanX = hitLeanBack;
      }
      sy = Math.max(0.58, Math.min(1.48, sy));
      // Strict volume conservation: sx * sy * sz === 1.0 => sx = sz = 1 / sqrt(sy)
      const sxz = 1.0 / Math.sqrt(sy);

      setPivotPoseOffset(body, 0, hopY, 0, leanX, 0, hitJolt * 0.5);
      setPivotPoseOffset(shell, 0, 0, 0, 0, 0, 0, sxz, sy, sxz);
      const innerSy = Math.max(0.62, 1.0 + (sy - 1.0) * 0.78);
      const innerSxz = 1.0 / Math.sqrt(innerSy);
      setPivotPoseOffset(innerGel, 0, 0, 0, 0, -t * 0.35, 0, innerSxz, innerSy, innerSxz);

      const coreBob = Math.sin(t * 3.4 + 0.6) * 0.032;
      setPivotPoseOffset(core, 0, coreBob, 0, Math.sin(t * 2.1) * 0.26, t * coreSpinRate, Math.cos(t * 2.5) * 0.22);
      setPivotPoseOffset(
        artifacts,
        Math.sin(t * 1.5) * 0.012,
        Math.sin(t * 2.2 + 1.4) * 0.026,
        0,
        Math.cos(t * 1.3) * 0.12,
        Math.sin(t * 1.1) * 0.28,
        0.34 + Math.sin(t * 1.8) * 0.14
      );
      setPivotPoseOffset(face, 0, (sy - 1.0) * 0.08, (sxz - 1.0) * 0.14, 0, 0, 0);
      break;
    }

    // 2. walking_shriek_mushroom: Alternating stubby mushroom feet waddle + plump spotted cap cute nod!
    case 'walking_shriek_mushroom': {
      const stalk = pivots.stalkPivot || pivots.bodyGroup;
      const cap = pivots.capPivot || pivots.headPivot;
      const footL = pivots.leftFootPivot || pivots.leftLegPivot;
      const footR = pivots.rightFootPivot || pivots.rightLegPivot;

      if (state === 'walk') {
        const stride = t * 9.2;
        const swingL = Math.sin(stride);
        const swingR = -swingL;
        const waddleRoll = Math.cos(stride) * 0.14;
        const bounceY = Math.abs(Math.sin(stride)) * 0.038;
        setPivotPoseOffset(stalk, 0, bounceY, 0, 0.06, 0, waddleRoll);
        // Plump cap follows with charming delayed nod & counter-tilt
        const capNod = Math.sin(stride * 2.0 - 0.55) * 0.11;
        setPivotPoseOffset(cap, 0, bounceY + Math.sin(stride * 2.0 - 0.4) * 0.018, 0, 0.05 + capNod, Math.sin(stride * 0.5) * 0.08, waddleRoll * 1.25);
        setPivotPoseOffset(footL, 0, Math.max(0, swingL) * 0.045, swingL * 0.03, swingL * 0.62, 0, waddleRoll * 0.3);
        setPivotPoseOffset(footR, 0, Math.max(0, swingR) * 0.045, swingR * 0.03, swingR * 0.62, 0, waddleRoll * 0.3);
      } else if (state === 'alert' || state === 'attack') {
        const puff = Math.sin(t * 14.0);
        const hop = Math.abs(Math.sin(t * 7.0)) * 0.05;
        setPivotPoseOffset(stalk, 0, hop, 0, -0.06, 0, puff * 0.08, 1.04, 0.96, 1.04);
        setPivotPoseOffset(cap, 0, hop + 0.02, 0, -0.12 + puff * 0.16, Math.sin(t * 11.0) * 0.12, -puff * 0.12, 1.06, 0.94, 1.06);
        setPivotPoseOffset(footL, 0, hop * 0.5, 0, puff * 0.35, 0, -0.10);
        setPivotPoseOffset(footR, 0, hop * 0.5, 0, -puff * 0.35, 0, 0.10);
      } else if (state === 'hit') {
        setPivotPoseOffset(stalk, 0, -0.03, 0, hitLeanBack, 0, hitJolt, 1.10, 0.86, 1.10);
        setPivotPoseOffset(cap, 0, -0.05, 0, hitLeanBack * 1.2, 0, -hitJolt * 1.2, 1.12, 0.84, 1.12);
        setPivotPoseOffset(footL, 0, 0, 0, -0.18, 0, -0.12);
        setPivotPoseOffset(footR, 0, 0, 0, 0.18, 0, 0.12);
      } else {
        const breath = Math.sin(t * 2.4);
        const cuteNod = Math.pow(Math.max(0, Math.sin(t * 1.7)), 3) * 0.10;
        setPivotPoseOffset(stalk, 0, breath * 0.008, 0, 0, 0, Math.sin(t * 1.3) * 0.04);
        setPivotPoseOffset(cap, 0, breath * 0.012, 0, cuteNod, Math.sin(t * 1.1) * 0.09, Math.sin(t * 1.3 - 0.3) * 0.065);
        setPivotPoseOffset(footL, 0, 0, 0, Math.sin(t * 1.3) * 0.06, 0, 0);
        setPivotPoseOffset(footR, 0, 0, 0, -Math.sin(t * 1.3) * 0.06, 0, 0);
      }
      break;
    }

    // 3. treasure_chest_mimic: Idle disguised as closed oak chest (subtle rare breathing seam); alert/attack lid wide open, hermit crab claws scissoring & crimson tongue whipping!
    case 'treasure_chest_mimic': {
      const body = pivots.bodyGroup;
      const lid = pivots.upperLidPivot;
      const clawL = pivots.clawLPivot;
      const clawR = pivots.clawRPivot;
      const dactylL = pivots.pincerDactylLPivot;
      const dactylR = pivots.pincerDactylRPivot;
      const tongue = pivots.tonguePivot;
      const legs = Array.isArray(pivots.legs) ? pivots.legs : [];

      if (state === 'idle') {
        // Stealth chest disguise! Almost completely shut; subtle micro-peek gap every ~4.6s
        const stealthBreath = Math.pow(Math.max(0, Math.sin(t * 1.36)), 10) * 0.075 + 0.012;
        setPivotPoseOffset(body, 0, -0.045, 0, 0, 0, 0);
        setPivotPoseOffset(lid, 0, 0, 0, -stealthBreath, 0, 0);
        // Tuck claws & tongue deep inside oak chest cavity while disguised
        setPivotPoseOffset(clawL, 0.08, -0.02, -0.26, 0.15, 0.45, 0, 0.35, 0.35, 0.35);
        setPivotPoseOffset(clawR, -0.08, -0.02, -0.26, 0.15, -0.45, 0, 0.35, 0.35, 0.35);
        setPivotPoseOffset(dactylL, 0, 0, 0, 0, 0, 0);
        setPivotPoseOffset(dactylR, 0, 0, 0, 0, 0, 0);
        setPivotPoseOffset(tongue, 0, -0.03, -0.18, 0.25, 0, 0, 0.28, 0.28, 0.28);
        for (let i = 0; i < legs.length; i++) {
          setPivotPoseOffset(legs[i], 0, 0.05, 0, 0, 0, (i % 2 === 0 ? 1 : -1) * 0.55, 0.45, 0.45, 0.45);
        }
      } else {
        const isAttack = state === 'attack';
        const isWalk = state === 'walk';
        const isHit = state === 'hit';
        const strike = Math.sin(t * (isAttack ? 10.5 : 5.4));
        const lidOpen = isHit
          ? -0.92 + hitJolt * 0.6
          : isAttack
            ? -1.24 - Math.max(0, strike) * 0.22
            : isWalk
              ? -0.82 - Math.abs(Math.sin(t * 7.6)) * 0.18
              : -1.06 - Math.sin(t * 3.8) * 0.10;
        const bodyLift = isWalk ? 0.03 + Math.abs(Math.cos(t * 7.6)) * 0.038 : 0.025 + Math.sin(t * 3.4) * 0.014;

        setPivotPoseOffset(body, 0, bodyLift, 0, isHit ? hitLeanBack * 0.7 : 0, 0, hitJolt * 0.5);
        setPivotPoseOffset(lid, 0, 0, 0, lidOpen, 0, 0);

        const clawSweepL = isAttack ? Math.sin(t * 10.5) * 0.52 : Math.sin(t * 4.2) * 0.20;
        const clawSweepR = isAttack ? -Math.sin(t * 10.5) * 0.52 : -Math.sin(t * 4.2) * 0.20;
        const pincerSnap = isAttack ? Math.abs(Math.sin(t * 14.0)) * 0.52 : 0.18 + Math.sin(t * 5.6) * 0.16;

        setPivotPoseOffset(clawL, -0.03, 0.02, 0.09, -0.34 + clawSweepL * 0.6, -0.26 - clawSweepL * 0.45, -0.14);
        setPivotPoseOffset(clawR, 0.03, 0.02, 0.09, -0.34 + clawSweepR * 0.6, 0.26 - clawSweepR * 0.45, 0.14);
        setPivotPoseOffset(dactylL, 0, 0, 0, -pincerSnap, 0.12 * pincerSnap, 0);
        setPivotPoseOffset(dactylR, 0, 0, 0, -pincerSnap, -0.12 * pincerSnap, 0);

        const tongueFlickPitch = -0.18 + Math.sin(t * (isAttack ? 15.0 : 7.5)) * 0.34;
        const tongueFlickYaw = Math.cos(t * (isAttack ? 12.5 : 6.2)) * (isAttack ? 0.48 : 0.28);
        setPivotPoseOffset(tongue, 0, 0.02, isAttack ? 0.08 : 0.03, tongueFlickPitch, tongueFlickYaw, 0);

        for (let i = 0; i < legs.length; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const gait = Math.sin(t * (isWalk ? 11.0 : 5.5) + i * 1.15) * (isWalk ? 0.32 : 0.12);
          setPivotPoseOffset(legs[i], 0, 0, 0, gait * 0.35, gait * 0.25 * side, gait * side);
        }
      }
      break;
    }

    // 4. colonial_living_armor: Helmet visor glow pulsing + asynchronous mollusk joint-tendril quiver + sword-and-shield parry stance!
    case 'colonial_living_armor': {
      const body = pivots.bodyGroup;
      const head = pivots.headPivot;
      const visor = pivots.visorGlowPivot;
      const tNeck = pivots.neckTendrilPivot;
      const tShL = pivots.shoulderTendrilLPivot;
      const tShR = pivots.shoulderTendrilRPivot;
      const tWaist = pivots.waistTendrilPivot;
      const armL = pivots.leftArmPivot;
      const armR = pivots.rightArmPivot;
      const legL = pivots.leftLegPivot;
      const legR = pivots.rightLegPivot;

      // Helmet visor glow pulse (头盔护面微光明灭)
      const visorPulse = 0.72 + 0.36 * (0.5 + 0.5 * Math.sin(t * (state === 'attack' || state === 'alert' ? 7.8 : 2.9)));
      setPivotPoseOffset(visor, 0, 0, (visorPulse - 1.0) * 0.015, 0, 0, 0, visorPulse, visorPulse * 0.92, visorPulse);

      // Asynchronous mollusk tendrils quivering in armor gaps (关节缝隙软体触须异步微颤)
      const qGain = state === 'hit' ? 2.4 : state === 'attack' || state === 'alert' ? 1.65 : 1.0;
      setPivotPoseOffset(tNeck, 0, Math.sin(t * 7.3 + 0.4) * 0.008 * qGain, 0, Math.sin(t * 8.1) * 0.14 * qGain, Math.cos(t * 6.7) * 0.18 * qGain, 0);
      setPivotPoseOffset(tShL, Math.sin(t * 8.9 + 1.7) * 0.007 * qGain, 0, 0, 0, 0, Math.sin(t * 9.4 + 1.1) * 0.22 * qGain);
      setPivotPoseOffset(tShR, Math.sin(t * 7.9 + 3.1) * 0.007 * qGain, 0, 0, 0, 0, Math.cos(t * 8.6 + 2.5) * 0.22 * qGain);
      setPivotPoseOffset(tWaist, 0, 0, Math.sin(t * 6.4 + 2.2) * 0.008 * qGain, Math.sin(t * 7.7 + 2.0) * 0.15 * qGain, Math.sin(t * 5.9) * 0.12 * qGain, 0);

      if (state === 'walk') {
        const g = t * 7.4;
        const step = Math.sin(g);
        const bob = Math.abs(Math.cos(g)) * 0.032;
        setPivotPoseOffset(body, 0, bob, 0, 0.06, Math.sin(g) * 0.06, 0);
        setPivotPoseOffset(head, 0, bob, 0, 0.04, -Math.sin(g) * 0.05, 0);
        // Advancing shield-guard march
        setPivotPoseOffset(armL, 0, bob, 0.02, -0.46 + step * 0.16, 0.34, 0.06);
        setPivotPoseOffset(armR, 0, bob, 0, -0.44 - step * 0.24, -0.16, -0.14);
        setPivotPoseOffset(legL, 0, 0, 0, -step * 0.56, 0, 0);
        setPivotPoseOffset(legR, 0, 0, 0, step * 0.56, 0, 0);
      } else if (state === 'attack') {
        const swing = Math.sin(t * 8.4);
        setPivotPoseOffset(body, 0, 0.02, 0, swing * 0.14, -swing * 0.22, 0);
        setPivotPoseOffset(head, 0, 0.02, 0, 0.05, swing * 0.12, 0);
        // Shield braces wide while right longsword cleaves from high guard
        setPivotPoseOffset(armL, 0, 0, 0.03, -0.58, 0.44, 0.10);
        setPivotPoseOffset(armR, 0, 0.02, 0, -0.85 + swing * 1.05, -0.18, -0.18);
        setPivotPoseOffset(legL, 0, 0, 0.03, -0.22, 0, 0);
        setPivotPoseOffset(legR, 0, 0, -0.03, 0.22, 0, 0);
      } else if (state === 'hit') {
        // Mollusk colony momentarily loosens under blunt shock — plates sag slightly apart!
        setPivotPoseOffset(body, 0, -0.03, 0, hitLeanBack, 0, hitJolt);
        setPivotPoseOffset(head, 0, 0.025, 0, hitLeanBack * 0.8, hitJolt * 1.4, -hitJolt);
        setPivotPoseOffset(armL, -0.02, -0.02, 0, -0.20, 0.15, -0.22);
        setPivotPoseOffset(armR, 0.02, -0.02, 0, -0.12, -0.10, 0.26);
        setPivotPoseOffset(legL, 0, 0, 0, 0.12, 0, 0);
        setPivotPoseOffset(legR, 0, 0, 0, -0.10, 0, 0);
      } else {
        // Disciplined knight sword-and-shield parry stance (持剑格挡姿态)
        const guardBreath = Math.sin(t * 2.1);
        const isAlert = state === 'alert';
        setPivotPoseOffset(body, 0, guardBreath * 0.012, 0, isAlert ? 0.07 : 0.03, isAlert ? 0.14 : 0.08, 0);
        setPivotPoseOffset(head, 0, guardBreath * 0.014, 0, isAlert ? 0.05 : 0.02, Math.sin(t * 1.2) * 0.12, 0);
        setPivotPoseOffset(armL, 0, guardBreath * 0.01, 0.03, isAlert ? -0.62 : -0.48, isAlert ? 0.46 : 0.36, 0.08);
        setPivotPoseOffset(armR, 0, guardBreath * 0.014, 0.01, isAlert ? -0.74 : -0.54, -0.22, -0.18 + Math.sin(t * 2.1) * 0.04);
        setPivotPoseOffset(legL, 0, 0, 0.015, -0.10, 0, 0);
        setPivotPoseOffset(legR, 0, 0, -0.015, 0.10, 0, 0);
      }
      break;
    }

    // 5. screaming_mandrake: Uprooted panic carrot-root legs rapid flailing + serrated green leaf crown high-frequency flutter!
    case 'screaming_mandrake': {
      const body = pivots.bodyGroup;
      const head = pivots.headPivot;
      const crown = pivots.leafCrownPivot || pivots.crownPivot;
      const armL = pivots.leftArmPivot;
      const armR = pivots.rightArmPivot;
      const legL = pivots.leftRootLegPivot || pivots.leftLegPivot;
      const legR = pivots.rightRootLegPivot || pivots.rightLegPivot;

      const isPanic = state === 'alert' || state === 'attack' || state === 'walk' || state === 'hit';
      const legKickFreq = state === 'attack' || state === 'alert' ? 22.0 : state === 'walk' ? 16.5 : 4.2;
      const crownJitterFreq = isPanic ? 31.0 : 7.5;
      const crownAmp = isPanic ? 0.24 : 0.055;

      const kick = Math.sin(t * legKickFreq);
      const hopY = isPanic ? Math.abs(Math.sin(t * 11.0)) * 0.055 : Math.sin(t * 2.6) * 0.008;

      setPivotPoseOffset(
        body,
        0,
        hopY,
        0,
        state === 'hit' ? hitLeanBack : isPanic ? -0.08 + Math.sin(t * 15.0) * 0.06 : 0,
        isPanic ? Math.sin(t * 12.0) * 0.12 : 0,
        isPanic ? Math.sin(t * 18.0) * 0.09 : Math.sin(t * 2.2) * 0.03
      );
      setPivotPoseOffset(
        head,
        0,
        hopY,
        0,
        state === 'attack' || state === 'alert' ? -0.32 + Math.sin(t * 19.0) * 0.09 : 0,
        Math.sin(t * (isPanic ? 14.0 : 1.8)) * (isPanic ? 0.16 : 0.08),
        Math.sin(t * (isPanic ? 24.0 : 4.0)) * (isPanic ? 0.11 : 0.025)
      );
      // High-frequency top emerald leaf-crown vibration!
      setPivotPoseOffset(
        crown,
        0,
        0,
        0,
        Math.cos(t * crownJitterFreq) * crownAmp * 0.7,
        Math.sin(t * (crownJitterFreq * 0.65)) * (isPanic ? 0.32 : 0.10),
        Math.sin(t * crownJitterFreq) * crownAmp,
        1.0 + (isPanic ? Math.sin(t * 26.0) * 0.06 : 0),
        1.0,
        1.0 + (isPanic ? Math.cos(t * 26.0) * 0.06 : 0)
      );

      if (isPanic) {
        // Root arms flailing wildly + carrot root legs frantic alternating kicking!
        setPivotPoseOffset(armL, 0, hopY, 0, Math.sin(t * 19.0) * 0.55, 0, -0.85 - Math.cos(t * 17.0) * 0.35);
        setPivotPoseOffset(armR, 0, hopY, 0, -Math.sin(t * 19.0) * 0.55, 0, 0.85 + Math.cos(t * 17.0) * 0.35);
        setPivotPoseOffset(legL, 0, hopY * 0.7, 0, kick * 0.86, 0, -0.14 + kick * 0.16);
        setPivotPoseOffset(legR, 0, hopY * 0.7, 0, -kick * 0.86, 0, 0.14 + kick * 0.16);
      } else {
        setPivotPoseOffset(armL, 0, 0, 0, Math.sin(t * 2.4) * 0.08, 0, -0.08);
        setPivotPoseOffset(armR, 0, 0, 0, -Math.sin(t * 2.4) * 0.08, 0, 0.08);
        setPivotPoseOffset(legL, 0, 0, 0, kick * 0.10, 0, 0);
        setPivotPoseOffset(legR, 0, 0, 0, -kick * 0.10, 0, 0);
      }
      break;
    }

    // 6. basilisk_cockatrice: Rooster comb-head staccato pecking + threat wing spread + independent serpentine S-wave tail!
    case 'basilisk_cockatrice': {
      const body = pivots.bodyGroup;
      const head = pivots.roosterHeadPivot || pivots.headPivot;
      const wingL = pivots.wingL;
      const wingR = pivots.wingR;
      const tail = pivots.tailPivot;
      const tailTip = pivots.serpentTailTipPivot;
      const legL = pivots.leftLegPivot;
      const legR = pivots.rightLegPivot;

      // Staccato rooster pecking & jerky avian head-tilt
      const peckPulse = state === 'attack'
        ? Math.sin(t * 11.5) * 0.58
        : Math.pow(Math.max(0, Math.sin(t * 3.1)), 6) * 0.36;
      const avianTilt = Math.round(Math.sin(t * 1.45)) * 0.14;

      // Threat wing display (双翼威慑展开)
      const wingFlare = state === 'attack' || state === 'alert'
        ? 0.68 + Math.sin(t * 10.2) * 0.28
        : state === 'walk'
          ? 0.28 + Math.abs(Math.sin(t * 9.0)) * 0.18
          : 0.14 + Math.sin(t * 2.2) * 0.06;

      // Independent serpent tail traveling sine wave (蛇尾独立正弦摆动)
      const snakeFreq = state === 'attack' || state === 'alert' ? 6.4 : 3.4;
      const snakeYawBase = Math.sin(t * snakeFreq + 0.9) * (state === 'attack' ? 0.46 : 0.32);
      const snakeYawTip = Math.sin(t * snakeFreq - 0.85) * (state === 'attack' ? 0.54 : 0.38);
      const snakePitch = state === 'attack' ? 0.36 + Math.cos(t * snakeFreq) * 0.22 : 0.10 + Math.cos(t * 2.5) * 0.10;

      const stride = state === 'walk' ? Math.sin(t * 9.0) * 0.62 : 0;
      const bobY = state === 'walk' ? Math.abs(Math.cos(t * 9.0)) * 0.036 : Math.sin(t * 2.6) * 0.01;

      setPivotPoseOffset(body, 0, bobY, 0, state === 'hit' ? hitLeanBack : peckPulse * 0.22, 0, hitJolt);
      setPivotPoseOffset(head, 0, bobY, peckPulse * 0.05, peckPulse, Math.sin(t * 2.0) * 0.16, avianTilt);
      setPivotPoseOffset(wingL, 0, 0, 0, 0.12 * wingFlare, -0.18 * wingFlare, -wingFlare);
      setPivotPoseOffset(wingR, 0, 0, 0, 0.12 * wingFlare, 0.18 * wingFlare, wingFlare);
      setPivotPoseOffset(tail, 0, 0, 0, snakePitch, snakeYawBase, 0);
      setPivotPoseOffset(tailTip, 0, 0, 0, snakePitch * 0.45, snakeYawTip, 0);
      setPivotPoseOffset(legL, 0, 0, 0, -stride, 0, 0);
      setPivotPoseOffset(legR, 0, 0, 0, stride, 0, 0);
      break;
    }

    // 7. giant_dungeon_scorpion: 8-leg arachnid wave gait + crushing chela guard + arched venom stinger whip!
    case 'giant_dungeon_scorpion': {
      const body = pivots.bodyGroup;
      const tail = pivots.tailPivot;
      const stinger = pivots.stingerTipPivot;
      const clawL = pivots.clawLPivot;
      const clawR = pivots.clawRPivot;
      const leftLegs = pivots.leftLegs || [];
      const rightLegs = pivots.rightLegs || [];

      const isWalk = state === 'walk';
      const isAttack = state === 'attack';
      const isAlert = state === 'alert';
      const bobY = isWalk ? Math.sin(t * 10.0) * 0.018 : Math.sin(t * 2.3) * 0.008;

      const tailCurl = isAttack
        ? 0.56 + Math.sin(t * 9.5) * 0.48
        : isAlert
          ? 0.34 + Math.sin(t * 4.5) * 0.12
          : 0.08 + Math.sin(t * 2.1) * 0.07;
      const stingerWhip = isAttack ? 0.44 + Math.sin(t * 9.5 + 0.6) * 0.38 : Math.sin(t * 2.8) * 0.12;
      const clawPinch = isAttack ? Math.sin(t * 10.0) * 0.38 : Math.sin(t * 2.5) * 0.10;

      setPivotPoseOffset(body, 0, bobY, 0, state === 'hit' ? hitLeanBack * 0.6 : 0, 0, hitJolt * 0.5);
      setPivotPoseOffset(tail, 0, 0, 0, tailCurl, Math.sin(t * 1.9) * 0.10, 0);
      setPivotPoseOffset(stinger, 0, 0, 0, stingerWhip, 0, 0);
      setPivotPoseOffset(clawL, 0, 0, isAttack ? 0.04 : 0, -0.14 + clawPinch * 0.4, 0.18 + clawPinch, 0);
      setPivotPoseOffset(clawR, 0, 0, isAttack ? 0.04 : 0, -0.14 - clawPinch * 0.4, -0.18 - clawPinch, 0);

      for (let i = 0; i < 4; i++) {
        const wave = Math.sin(t * (isWalk ? 11.5 : 3.0) + i * 1.45) * (isWalk ? 0.28 : 0.04);
        setPivotPoseOffset(leftLegs[i], 0, 0, 0, 0, wave, wave * 0.65);
        setPivotPoseOffset(rightLegs[i], 0, 0, 0, 0, wave, wave * 0.65);
      }
      break;
    }

    // 8. kelpie_water_steed: Flowing seaweed mane wave undulation + front-hoof water pawing!
    case 'kelpie_water_steed': {
      const body = pivots.bodyGroup;
      const head = pivots.headPivot;
      const mane = pivots.kelpManePivot;
      const tail = pivots.tailPivot;
      const fl = pivots.limbFL;
      const fr = pivots.limbFR;
      const bl = pivots.limbBL;
      const br = pivots.limbBR;

      // Flowing kelp-mane & kelp-tail underwater wave undulation (水草鬣毛波浪起伏)
      const kelpWaveA = Math.sin(t * 3.8);
      const kelpWaveB = Math.cos(t * 3.8 - 0.9);
      setPivotPoseOffset(mane, 0, 0, 0, 0.08 + kelpWaveB * 0.14, kelpWaveA * 0.26, kelpWaveB * 0.16);
      setPivotPoseOffset(tail, 0, 0, 0, -0.12 + kelpWaveA * 0.18, -kelpWaveB * 0.30, 0);

      if (state === 'walk') {
        const g = t * 9.4;
        const s = Math.sin(g);
        const c = Math.cos(g);
        const bob = Math.abs(s) * 0.045;
        setPivotPoseOffset(body, 0, bob, 0, c * 0.06, 0, 0);
        setPivotPoseOffset(head, 0, bob + c * 0.025, 0, -c * 0.10, 0, 0);
        setPivotPoseOffset(fl, 0, 0, 0, s * 0.64, 0, 0);
        setPivotPoseOffset(br, 0, 0, 0, s * 0.60, 0, 0);
        setPivotPoseOffset(fr, 0, 0, 0, -s * 0.64, 0, 0);
        setPivotPoseOffset(bl, 0, 0, 0, -s * 0.60, 0, 0);
      } else if (state === 'attack') {
        // Aquatic predator rear-up & dual forehoof plunge!
        const rear = Math.max(0, Math.sin(t * 6.8));
        setPivotPoseOffset(body, 0, rear * 0.12, 0, -rear * 0.38, 0, 0);
        setPivotPoseOffset(head, 0, rear * 0.18, -rear * 0.04, -0.18 + rear * 0.25, 0, 0);
        setPivotPoseOffset(fl, 0, rear * 0.10, 0, -0.82 * rear + Math.sin(t * 13.0) * 0.22, 0, 0);
        setPivotPoseOffset(fr, 0, rear * 0.10, 0, -0.82 * rear - Math.sin(t * 13.0) * 0.22, 0, 0);
        setPivotPoseOffset(bl, 0, 0, 0, rear * 0.32, 0, 0);
        setPivotPoseOffset(br, 0, 0, 0, rear * 0.32, 0, 0);
      } else {
        // Idle / Alert / Hit: Rhythmic front-hoof water pawing (前蹄刨水)
        const pawCycle = (t * (state === 'alert' ? 5.2 : 3.0)) % (Math.PI * 2);
        const pawActive = pawCycle < Math.PI ? Math.sin(pawCycle) : 0;
        setPivotPoseOffset(body, 0, Math.sin(t * 2.1) * 0.014, 0, state === 'hit' ? hitLeanBack : -pawActive * 0.04, 0, hitJolt);
        setPivotPoseOffset(head, 0, Math.sin(t * 2.1 - 0.4) * 0.02, 0, pawActive * 0.12, Math.sin(t * 1.4) * 0.16, 0);
        setPivotPoseOffset(fl, 0, pawActive * 0.045, pawActive * 0.03, -pawActive * 0.62, 0, 0);
        setPivotPoseOffset(fr, 0, 0, 0, Math.sin(t * 1.5) * 0.04, 0, 0);
        setPivotPoseOffset(bl, 0, 0, 0, 0, 0, 0);
        setPivotPoseOffset(br, 0, 0, 0, 0, 0, 0);
      }
      break;
    }

    // 9. barometz_plant_lamb: Gentle woolly lamb breathing + umbilical vine sway + fruit-pod valve respiration!
    case 'barometz_plant_lamb': {
      const stem = pivots.umbilicalStemPivot || pivots.bodyGroup;
      const lamb = pivots.woollyLambPivot || pivots.headPivot;
      const podLid = pivots.podCanopyPivot || pivots.upperLidPivot;
      const earL = pivots.earLPivot;
      const earR = pivots.earRPivot;

      const vineSway = Math.sin(t * (state === 'walk' || state === 'alert' ? 4.4 : 1.75)) * (state === 'hit' ? 0.18 : 0.065);
      const lambBreath = 1.0 + Math.sin(t * 2.5) * 0.048;
      const podOpen = state === 'hit'
        ? -0.05 // closes pod defensively when struck!
        : state === 'attack' || state === 'alert'
          ? 0.34 + Math.sin(t * 5.8) * 0.14
          : 0.12 + Math.sin(t * 2.0) * 0.055;

      setPivotPoseOffset(stem, 0, 0, 0, Math.cos(t * 1.5) * 0.04 + (state === 'hit' ? hitLeanBack * 0.5 : 0), 0, vineSway + hitJolt * 0.4);
      setPivotPoseOffset(podLid, 0, 0, 0, -podOpen, 0, 0);
      setPivotPoseOffset(
        lamb,
        0,
        Math.sin(t * 2.5) * 0.016,
        0,
        Math.sin(t * 2.2) * 0.06,
        Math.sin(t * 1.3) * 0.16,
        0,
        lambBreath,
        2.0 - lambBreath,
        lambBreath
      );
      const earFlick = Math.pow(Math.max(0, Math.sin(t * 2.9)), 8) * 0.26;
      setPivotPoseOffset(earL, 0, 0, 0, 0, 0, earFlick);
      setPivotPoseOffset(earR, 0, 0, 0, 0, 0, -earFlick * 0.8);
      break;
    }

    // 10. crimson_labyrinth_red_dragon: Molten furnace chest breathing pulse + broad wing unfurl + long tail sweep!
    case 'crimson_labyrinth_red_dragon': {
      const body = pivots.bodyGroup;
      const furnace = pivots.furnaceCorePivot;
      const head = pivots.headPivot;
      const jaw = pivots.jawPivot;
      const wingL = pivots.wingL;
      const wingR = pivots.wingR;
      const tail = pivots.tailPivot;
      const tailTip = pivots.tailTipPivot;
      const fl = pivots.limbFL;
      const fr = pivots.limbFR;
      const bl = pivots.limbBL;
      const br = pivots.limbBR;

      const isAttack = state === 'attack';
      const isAlert = state === 'alert';
      const isWalk = state === 'walk';

      // Molten furnace chest pulse (熔岩胸腔呼吸明暗)
      const furnacePulse = isAttack
        ? 1.14 + Math.sin(t * 10.0) * 0.14
        : 1.0 + Math.sin(t * 2.2) * 0.09;
      setPivotPoseOffset(furnace, 0, 0, (furnacePulse - 1.0) * 0.04, 0, 0, 0, furnacePulse, furnacePulse, furnacePulse);

      // Broad wing unfurl & beat (双翼舒展)
      const wingBeat = isAttack
        ? 0.48 + Math.sin(t * 6.5) * 0.36
        : isAlert
          ? 0.42 + Math.sin(t * 3.8) * 0.16
          : isWalk
            ? 0.22 + Math.sin(t * 7.2) * 0.14
            : 0.16 + Math.sin(t * 1.9) * 0.08;
      setPivotPoseOffset(wingL, 0, 0, 0, 0.08 * wingBeat, -0.14 * wingBeat, -wingBeat);
      setPivotPoseOffset(wingR, 0, 0, 0, 0.08 * wingBeat, 0.14 * wingBeat, wingBeat);

      // Long tail heavy sweep (长尾扫动)
      const tailSweepA = Math.sin(t * (isAttack ? 5.2 : 2.1)) * (isAttack ? 0.44 : 0.26);
      const tailSweepB = Math.sin(t * (isAttack ? 5.2 : 2.1) - 0.8) * (isAttack ? 0.48 : 0.30);
      setPivotPoseOffset(tail, 0, 0, 0, -0.05 + Math.cos(t * 2.1) * 0.06, tailSweepA, 0);
      setPivotPoseOffset(tailTip, 0, 0, 0, 0, tailSweepB, 0);

      const stride = isWalk ? Math.sin(t * 7.2) * 0.52 : 0;
      const bobY = isWalk ? Math.abs(Math.cos(t * 7.2)) * 0.04 : Math.sin(t * 2.2) * 0.018;
      const jawOpen = isAttack ? 0.56 + Math.sin(t * 11.0) * 0.12 : isAlert ? 0.28 : 0.05 + Math.max(0, Math.sin(t * 2.2)) * 0.06;

      setPivotPoseOffset(body, 0, bobY, 0, state === 'hit' ? hitLeanBack * 0.6 : isAttack ? -0.08 : 0, 0, hitJolt * 0.4, 1.0 + (furnacePulse - 1.0) * 0.25, 1.0, 1.0);
      setPivotPoseOffset(head, 0, bobY, isAttack ? 0.08 : 0, isAttack ? -0.16 : Math.sin(t * 2.2 - 0.3) * 0.06, Math.sin(t * 1.4) * 0.12, 0);
      setPivotPoseOffset(jaw, 0, 0, 0, jawOpen, 0, 0);
      setPivotPoseOffset(fl, 0, 0, 0, stride, 0, 0);
      setPivotPoseOffset(br, 0, 0, 0, stride, 0, 0);
      setPivotPoseOffset(fr, 0, 0, 0, -stride, 0, 0);
      setPivotPoseOffset(bl, 0, 0, 0, -stride, 0, 0);
      break;
    }

    // 11. dungeon_cleaner_beetle: Masonry-flush hunkering + alternating floor-scrubbing brush palps + 6-leg scuttle!
    case 'dungeon_cleaner_beetle': {
      const body = pivots.brickCarapacePivot || pivots.bodyGroup;
      const palpL = pivots.palpLPivot || pivots.clawLPivot;
      const palpR = pivots.palpRPivot || pivots.clawRPivot;
      const leftLegs = pivots.leftLegs || [];
      const rightLegs = pivots.rightLegs || [];

      const isWalk = state === 'walk';
      const scrubRate = state === 'attack' || isWalk ? 11.0 : 4.2;
      const scrub = Math.sin(t * scrubRate);

      setPivotPoseOffset(
        body,
        0,
        state === 'hit' ? -0.035 : isWalk ? Math.abs(Math.sin(t * 10.0)) * 0.016 : -0.012,
        0,
        0,
        0,
        isWalk ? Math.cos(t * 10.0) * 0.05 : hitJolt * 0.4
      );
      setPivotPoseOffset(palpL, 0, 0, 0, 0.08 + Math.abs(scrub) * 0.12, scrub * 0.32, 0);
      setPivotPoseOffset(palpR, 0, 0, 0, 0.08 + Math.abs(scrub) * 0.12, scrub * 0.32, 0);

      for (let i = 0; i < 3; i++) {
        const g = isWalk ? Math.sin(t * 12.0 + i * 2.1) * 0.26 : 0;
        setPivotPoseOffset(leftLegs[i], 0, 0, 0, g * 0.3, g, g * 0.5);
        setPivotPoseOffset(rightLegs[i], 0, 0, 0, -g * 0.3, g, g * 0.5);
      }
      break;
    }

    // 12. appraisal_grimoire_beholder: Micro-voxel covers & inner pages beat like butterfly wings + central eye gaze tracking!
    case 'appraisal_grimoire_beholder': {
      const spine = pivots.spinePivot || pivots.bodyGroup;
      const wingL = pivots.leftPageWingPivot || pivots.wingL;
      const wingR = pivots.rightPageWingPivot || pivots.wingR;
      const innerL = pivots.innerPageLPivot;
      const innerR = pivots.innerPageRPivot;
      const eye = pivots.mainEyePivot || pivots.headPivot;
      const ribbon = pivots.ribbonTailPivot || pivots.tailPivot;

      const flapFreq = state === 'attack' ? 10.4 : state === 'walk' || state === 'alert' ? 6.8 : 3.2;
      const flapAmp = state === 'attack' ? 0.44 : state === 'walk' ? 0.30 : 0.22;
      const flap = Math.sin(t * flapFreq) * flapAmp;
      const innerFlap = Math.sin(t * flapFreq * 1.5 + 0.55) * (flapAmp * 0.85);
      const hoverY = Math.sin(t * 2.7) * 0.065;

      setPivotPoseOffset(spine, 0, hoverY, 0, state === 'attack' ? 0.22 : state === 'hit' ? hitLeanBack : 0.08, 0, Math.sin(t * 1.6) * 0.06 + hitJolt);
      setPivotPoseOffset(wingL, 0, 0, 0, 0, 0.28 + flap, 0);
      setPivotPoseOffset(wingR, 0, 0, 0, 0, -0.28 - flap, 0);
      setPivotPoseOffset(innerL, 0, 0, 0, 0, 0.16 + innerFlap, 0);
      setPivotPoseOffset(innerR, 0, 0, 0, 0, -0.16 - innerFlap, 0);

      // Cyclops eye smooth gaze tracking + sharp appraisal saccades
      const gazeYaw = state === 'attack'
        ? Math.sin(t * 8.0) * 0.08
        : Math.sin(t * 1.85) * 0.34 + Math.round(Math.sin(t * 0.9)) * 0.10;
      const gazePitch = state === 'attack' ? -0.06 : Math.cos(t * 2.2) * 0.16;
      const eyeScale = state === 'attack' || state === 'alert' ? 1.12 + Math.sin(t * 12.0) * 0.05 : 1.0;
      setPivotPoseOffset(eye, 0, 0, state === 'attack' ? 0.04 : 0, gazePitch, gazeYaw, 0, eyeScale, eyeScale, eyeScale);
      setPivotPoseOffset(ribbon, 0, 0, 0, Math.cos(t * 2.7 - 0.8) * 0.16, 0, Math.sin(t * 3.9) * 0.24);
      break;
    }

    // 13. horned_almiraj_rabbit: Alert asymmetric ear twitch + bounding lagomorph hop + golden unicorn horn skewer charge!
    case 'horned_almiraj_rabbit': {
      const body = pivots.bodyGroup;
      const head = pivots.headPivot;
      const earL = pivots.earLPivot;
      const earR = pivots.earRPivot;
      const tail = pivots.tailPivot;
      const fl = pivots.limbFL;
      const fr = pivots.limbFR;
      const bl = pivots.limbBL;
      const br = pivots.limbBR;

      const earTwitchL = Math.pow(Math.max(0, Math.sin(t * 3.7)), 6) * 0.28;
      const earTwitchR = Math.pow(Math.max(0, Math.cos(t * 3.1 + 1.2)), 6) * 0.26;
      setPivotPoseOffset(tail, 0, 0, 0, Math.sin(t * 8.0) * 0.12, Math.cos(t * 9.0) * 0.16, 0);

      if (state === 'walk') {
        // Paired-limb bounding rabbit hop!
        const bound = t * 10.5;
        const arc = Math.max(0, Math.sin(bound));
        const pitch = Math.cos(bound) * 0.22;
        setPivotPoseOffset(body, 0, arc * 0.14, 0, pitch, 0, 0);
        setPivotPoseOffset(head, 0, arc * 0.14, 0, -pitch * 0.5, 0, 0);
        setPivotPoseOffset(earL, 0, 0, 0, -0.24 - arc * 0.18, 0, 0);
        setPivotPoseOffset(earR, 0, 0, 0, -0.24 - arc * 0.18, 0, 0);
        setPivotPoseOffset(fl, 0, 0, 0, -Math.sin(bound) * 0.68, 0, 0);
        setPivotPoseOffset(fr, 0, 0, 0, -Math.sin(bound) * 0.68, 0, 0);
        setPivotPoseOffset(bl, 0, 0, 0, Math.sin(bound) * 0.76, 0, 0);
        setPivotPoseOffset(br, 0, 0, 0, Math.sin(bound) * 0.76, 0, 0);
      } else if (state === 'attack' || state === 'alert') {
        // Lowers head aiming golden unicorn horn forward for skewer dash!
        const thrust = state === 'attack' ? Math.sin(t * 11.0) : 0;
        setPivotPoseOffset(body, 0, Math.max(0, thrust) * 0.08, Math.max(0, thrust) * 0.10, 0.14, 0, 0);
        setPivotPoseOffset(head, 0, -0.03, Math.max(0, thrust) * 0.12, 0.46 + thrust * 0.14, 0, 0);
        setPivotPoseOffset(earL, 0, 0, 0, -0.42, 0, 0.08);
        setPivotPoseOffset(earR, 0, 0, 0, -0.42, 0, -0.08);
        setPivotPoseOffset(fl, 0, 0, 0, -0.35 - thrust * 0.35, 0, 0);
        setPivotPoseOffset(fr, 0, 0, 0, -0.35 - thrust * 0.35, 0, 0);
        setPivotPoseOffset(bl, 0, 0, 0, 0.42 + thrust * 0.42, 0, 0);
        setPivotPoseOffset(br, 0, 0, 0, 0.42 + thrust * 0.42, 0, 0);
      } else {
        const sniff = Math.sin(t * 9.5) * 0.04;
        setPivotPoseOffset(body, 0, Math.sin(t * 2.6) * 0.008, 0, state === 'hit' ? hitLeanBack : 0, 0, hitJolt);
        setPivotPoseOffset(head, 0, sniff * 0.3, 0, sniff, Math.sin(t * 1.7) * 0.18, 0);
        setPivotPoseOffset(earL, 0, 0, 0, earTwitchL, 0, earTwitchL * 0.4);
        setPivotPoseOffset(earR, 0, 0, 0, earTwitchR, 0, -earTwitchR * 0.4);
        setPivotPoseOffset(fl, 0, 0, 0, 0, 0, 0);
        setPivotPoseOffset(fr, 0, 0, 0, 0, 0, 0);
        setPivotPoseOffset(bl, 0, 0, 0, 0, 0, 0);
        setPivotPoseOffset(br, 0, 0, 0, 0, 0, 0);
      }
      break;
    }

    // 14. dungeon_orc_forager: Secondary spice-sack bounce + mushroom-sniffing look + heavy butcher-cleaver chop!
    case 'dungeon_orc_forager': {
      const body = pivots.bodyGroup;
      const sack = pivots.spiceSackPivot;
      const head = pivots.headPivot;
      const armL = pivots.leftArmPivot;
      const armR = pivots.rightArmPivot;
      const legL = pivots.leftLegPivot;
      const legR = pivots.rightLegPivot;

      const isWalk = state === 'walk';
      const isAttack = state === 'attack';
      const g = t * 7.8;
      const stride = isWalk ? Math.sin(g) * 0.58 : 0;
      const bob = isWalk ? Math.abs(Math.cos(g)) * 0.042 : Math.sin(t * 2.2) * 0.012;
      const sackBounce = isWalk ? Math.sin(g * 2.0 - 0.65) * 0.032 : Math.sin(t * 2.2 - 0.5) * 0.008;

      setPivotPoseOffset(body, 0, bob, 0, state === 'hit' ? hitLeanBack : isWalk ? 0.08 : 0.03, isAttack ? Math.sin(t * 8.5) * -0.20 : 0, hitJolt);
      setPivotPoseOffset(sack, 0, sackBounce, 0, isWalk ? Math.sin(g * 2.0 - 0.6) * 0.10 : 0, 0, isWalk ? Math.sin(g) * 0.08 : 0);
      setPivotPoseOffset(head, 0, bob, 0, isAttack ? 0.08 : Math.sin(t * 2.5) * 0.05, Math.sin(t * 1.4) * 0.16, 0);

      if (isAttack) {
        const chop = Math.sin(t * 8.5);
        setPivotPoseOffset(armL, 0, bob, 0.02, -0.45, 0.32, 0.08);
        setPivotPoseOffset(armR, 0, bob, 0, -0.75 + chop * 1.08, -0.10, -0.14);
      } else {
        setPivotPoseOffset(armL, 0, bob, 0, -0.24 + stride * 0.45, 0.20, 0.06);
        setPivotPoseOffset(armR, 0, bob, 0, -0.22 - stride * 0.45, -0.10, -0.08);
      }
      setPivotPoseOffset(legL, 0, 0, 0, -stride, 0, 0);
      setPivotPoseOffset(legR, 0, 0, 0, stride, 0, 0);
      break;
    }

    // 15. kobold_trapwright: Crouched scout sneak + swinging brass oil lantern pendulum + canine tail wag & wrench tinker!
    case 'kobold_trapwright': {
      const body = pivots.bodyGroup;
      const head = pivots.headPivot;
      const tail = pivots.tailPivot;
      const armL = pivots.leftArmPivot;
      const lantern = pivots.lanternPivot;
      const armR = pivots.rightArmPivot;
      const legL = pivots.leftLegPivot;
      const legR = pivots.rightLegPivot;

      const isWalk = state === 'walk';
      const isAttack = state === 'attack';
      const g = t * 10.2;
      const stride = isWalk ? Math.sin(g) * 0.64 : 0;
      const bob = isWalk ? Math.abs(Math.cos(g)) * 0.036 : Math.sin(t * 2.6) * 0.01;

      setPivotPoseOffset(body, 0, bob - 0.015, 0, state === 'hit' ? hitLeanBack : 0.12, 0, hitJolt);
      setPivotPoseOffset(head, 0, bob - 0.015, 0, -0.06, Math.sin(t * (state === 'alert' ? 5.2 : 2.1)) * 0.28, Math.sin(t * 2.1) * 0.08);
      setPivotPoseOffset(tail, 0, 0, 0, 0.08, Math.sin(t * (isWalk ? 10.2 : 4.8)) * 0.34, 0);

      // Left arm holds lantern forward; lantern swings like a physical pendulum!
      setPivotPoseOffset(armL, 0, bob - 0.015, 0, -0.56 + stride * 0.18, 0.12, 0);
      setPivotPoseOffset(
        lantern,
        0,
        0,
        0,
        Math.sin(t * (isWalk ? 10.2 : 3.2) - 0.7) * (isWalk ? 0.30 : 0.14),
        0,
        Math.cos(t * (isWalk ? 5.1 : 2.5)) * (isWalk ? 0.22 : 0.10)
      );

      if (isAttack) {
        const wrench = Math.sin(t * 11.0);
        setPivotPoseOffset(armR, 0, bob - 0.015, 0, -0.72 + wrench * 0.96, -0.14, 0);
      } else {
        setPivotPoseOffset(armR, 0, bob - 0.015, 0, -0.26 - stride * 0.45, -0.08, 0.08);
      }
      setPivotPoseOffset(legL, 0, 0, 0, -stride, 0, 0);
      setPivotPoseOffset(legR, 0, 0, 0, stride, 0, 0);
      break;
    }

    // 16. harpy_cliff_songstress: Rhythmic wing-arm beats + siren song head vibrato + aerial talon dive-slash!
    case 'harpy_cliff_songstress': {
      const body = pivots.bodyGroup;
      const head = pivots.headPivot;
      const wingL = pivots.wingL || pivots.leftArmPivot;
      const wingR = pivots.wingR || pivots.rightArmPivot;
      const tail = pivots.tailPivot;
      const legL = pivots.leftLegPivot;
      const legR = pivots.rightLegPivot;

      const isFlight = state === 'walk' || state === 'attack' || state === 'alert';
      const flapFreq = state === 'attack' ? 10.2 : isFlight ? 7.4 : 2.8;
      const flapAmp = state === 'attack' ? 0.62 : isFlight ? 0.46 : 0.18;
      const flap = Math.sin(t * flapFreq) * flapAmp;
      const hoverY = isFlight ? 0.12 + Math.sin(t * flapFreq) * 0.055 : Math.sin(t * 2.8) * 0.016;

      setPivotPoseOffset(body, 0, hoverY, 0, state === 'hit' ? hitLeanBack : state === 'attack' ? 0.28 : 0.08, 0, hitJolt);
      setPivotPoseOffset(head, 0, hoverY, 0, state === 'alert' ? -0.18 : -0.04, Math.sin(t * 2.2) * 0.18, Math.sin(t * 4.4) * 0.07);
      setPivotPoseOffset(wingL, 0, hoverY, 0, 0.12, -0.14 * flap, -0.28 - flap);
      setPivotPoseOffset(wingR, 0, hoverY, 0, 0.12, 0.14 * flap, 0.28 + flap);
      setPivotPoseOffset(tail, 0, 0, 0, -0.12 + flap * 0.22, 0, 0);

      const talonStrike = state === 'attack' ? -0.58 + Math.sin(t * 10.2) * 0.35 : isFlight ? 0.24 : 0;
      setPivotPoseOffset(legL, 0, hoverY * 0.85, 0, talonStrike + Math.sin(t * 3.5) * 0.08, 0, -0.06);
      setPivotPoseOffset(legR, 0, hoverY * 0.85, 0, talonStrike - Math.sin(t * 3.5) * 0.08, 0, 0.06);
      break;
    }

    // 17. dryad_blossom_spirit: Weightless sylvan sway + blooming antler flower crown nod + pollen-casting arm gestures!
    case 'dryad_blossom_spirit': {
      const body = pivots.bodyGroup;
      const head = pivots.headPivot;
      const crown = pivots.blossomCrownPivot;
      const armL = pivots.leftArmPivot;
      const armR = pivots.rightArmPivot;
      const legL = pivots.leftLegPivot;
      const legR = pivots.rightLegPivot;

      const floatY = Math.sin(t * 2.3) * 0.032;
      const breeze = Math.sin(t * 1.7) * 0.065;
      const isCast = state === 'attack' || state === 'alert';
      const stride = state === 'walk' ? Math.sin(t * 6.8) * 0.42 : 0;

      setPivotPoseOffset(body, 0, floatY, 0, state === 'hit' ? hitLeanBack : 0.03, Math.sin(t * 1.2) * 0.06, breeze + hitJolt);
      setPivotPoseOffset(head, 0, floatY, 0, Math.sin(t * 2.0 - 0.4) * 0.06, Math.sin(t * 1.4) * 0.14, breeze * 0.8);
      setPivotPoseOffset(crown, 0, 0, 0, Math.sin(t * 2.8) * 0.05, Math.cos(t * 2.1) * 0.06, -breeze * 0.6, 1.0 + (isCast ? Math.sin(t * 8.0) * 0.05 : 0), 1.0, 1.0 + (isCast ? Math.sin(t * 8.0) * 0.05 : 0));

      if (isCast) {
        const wave = Math.sin(t * 6.2);
        setPivotPoseOffset(armL, 0, floatY, 0, -0.82 + wave * 0.26, 0.24, -0.34 - wave * 0.18);
        setPivotPoseOffset(armR, 0, floatY, 0, -0.82 - wave * 0.26, -0.24, 0.34 + wave * 0.18);
      } else {
        setPivotPoseOffset(armL, 0, floatY, 0, -0.18 + stride * 0.4, 0, -0.16 - Math.sin(t * 2.3) * 0.08);
        setPivotPoseOffset(armR, 0, floatY, 0, -0.18 - stride * 0.4, 0, 0.16 + Math.sin(t * 2.3) * 0.08);
      }
      setPivotPoseOffset(legL, 0, floatY * 0.6, 0, -stride, 0, 0);
      setPivotPoseOffset(legR, 0, floatY * 0.6, 0, stride, 0, 0);
      break;
    }

    // 18. demon_general_dullahan: Left arm cradling severed helm with flickering soulfire + billowing cape + right obsidian greatsword windup/cleave!
    case 'demon_general_dullahan': {
      const body = pivots.bodyGroup;
      const neckFlame = pivots.neckFlamePivot || pivots.headPivot;
      const cape = pivots.capePivot;
      const armL = pivots.leftArmPivot;
      const heldHelm = pivots.heldHelmPivot;
      const soulFlame = pivots.soulFlamePivot;
      const armR = pivots.rightArmPivot;
      const legL = pivots.leftLegPivot;
      const legR = pivots.rightLegPivot;

      const isWalk = state === 'walk';
      const isAttack = state === 'attack';
      const isAlert = state === 'alert';
      const g = t * 6.6;
      const stride = isWalk ? Math.sin(g) * 0.52 : 0;
      const bob = isWalk ? Math.abs(Math.cos(g)) * 0.036 : Math.sin(t * 2.0) * 0.012;

      // Soulfire flicker on both collar neck-stump & held severed helmet!
      const flameScaleY = 0.88 + 0.28 * (0.5 + 0.5 * Math.sin(t * 13.5));
      const flameScaleXZ = 0.92 + 0.16 * Math.cos(t * 11.2);
      setPivotPoseOffset(neckFlame, 0, bob, 0, 0, t * 2.4, Math.sin(t * 9.8) * 0.16, flameScaleXZ, flameScaleY, flameScaleXZ);
      setPivotPoseOffset(soulFlame, 0, 0, 0, Math.cos(t * 10.5) * 0.14, -t * 1.8, Math.sin(t * 12.0) * 0.18, flameScaleXZ, flameScaleY * (isAttack || isAlert ? 1.25 : 1.0), flameScaleXZ);

      // Billowing warlord cape
      const capeBillow = (isWalk ? 0.32 : isAttack ? 0.46 : 0.16) + Math.sin(t * (isWalk ? 6.6 : 3.1)) * 0.10;
      setPivotPoseOffset(cape, 0, 0, 0, capeBillow, Math.sin(t * 2.3) * 0.08, 0);

      // Left arm cradles severed helmet aloft; gazes menacingly
      const helmHoldPitch = isAlert ? -0.45 + Math.sin(t * 4.5) * 0.08 : isAttack ? -0.32 : -0.04 + Math.sin(t * 2.1) * 0.06;
      setPivotPoseOffset(armL, 0, bob, 0, helmHoldPitch, 0.16, -0.06);
      setPivotPoseOffset(heldHelm, 0, Math.sin(t * 3.0) * 0.012, 0, 0.08, Math.sin(t * 1.8) * 0.22, Math.cos(t * 2.4) * 0.08);

      // Right arm obsidian/spine greatsword poised windup & heavy cleave!
      if (isAttack) {
        const cleave = Math.sin(t * 7.6);
        setPivotPoseOffset(body, 0, bob, 0, cleave * 0.14, -cleave * 0.26, 0);
        setPivotPoseOffset(armR, 0, bob, 0, -0.95 + cleave * 1.22, -0.20, -0.22);
      } else if (isAlert) {
        // Two-stage heavy sword windup coiled back over right shoulder!
        setPivotPoseOffset(body, 0, bob, 0, -0.05, 0.18, 0);
        setPivotPoseOffset(armR, 0, bob, 0, -1.08 + Math.sin(t * 3.5) * 0.08, -0.28, -0.26);
      } else {
        setPivotPoseOffset(body, 0, bob, 0, state === 'hit' ? hitLeanBack : 0.03, 0, hitJolt);
        setPivotPoseOffset(armR, 0, bob, 0, -0.34 - stride * 0.35 + Math.sin(t * 2.0) * 0.05, -0.18, -0.16);
      }
      setPivotPoseOffset(legL, 0, 0, 0, -stride, 0, 0);
      setPivotPoseOffset(legR, 0, 0, 0, stride, 0, 0);
      break;
    }

    default:
      break;
  }

  root.updateMatrixWorld(true);
  return pivots;
}

/**
 * Universal Creature Pose Animator compatible with both legacy (group, state, elapsed, dt)
 * and explicit (entityRoot, speciesId, animState, elapsedSec, stepPhase) call signatures.
 */
export function animateCreaturePose3D(
  entityRootOrId,
  speciesIdOrRoot = null,
  animState = 'idle',
  elapsedSec = 0,
  dtOrStepPhase = 0.016
) {
  // Signature A: animateCreaturePose3D(group, 'walk', elapsed, dt)
  if (
    entityRootOrId &&
    typeof entityRootOrId === 'object' &&
    entityRootOrId.isObject3D &&
    (typeof speciesIdOrRoot === 'string' || speciesIdOrRoot === null) &&
    typeof animState === 'number'
  ) {
    const grp = entityRootOrId;
    const st = speciesIdOrRoot || 'idle';
    const el = safeFinite(animState, 0);
    const cid = String(grp.userData?.creatureId || '').split('__m')[0];
    if (FIVE_TIER_NATURAL_FAUNA_ID_SET.has(cid) && grp.userData?.rig?.animateFn === animateFiveTierNaturalFaunaRig) {
      animateFiveTierNaturalFaunaRig(grp, st, el, safeFinite(elapsedSec, 0.016));
      return grp.userData.rigPivots || {};
    }
    return updateIsekaiMonsterKinematicPose(grp, grp.userData?.creatureId || null, st, el, 0);
  }
  // Signature B: animateCreaturePose3D(entityRoot, speciesId, animState, elapsedSec, stepPhase)
  const baseCid = String(speciesIdOrRoot || entityRootOrId?.userData?.creatureId || '').split('__m')[0];
  if (entityRootOrId?.isObject3D && FIVE_TIER_NATURAL_FAUNA_ID_SET.has(baseCid) && entityRootOrId.userData?.rig?.animateFn === animateFiveTierNaturalFaunaRig) {
    animateFiveTierNaturalFaunaRig(entityRootOrId, animState, safeFinite(elapsedSec, 0), safeFinite(dtOrStepPhase, 0.016));
    return entityRootOrId.userData.rigPivots || {};
  }
  return updateIsekaiMonsterKinematicPose(entityRootOrId, speciesIdOrRoot, animState, elapsedSec, 0);
}

function boundIsekaiRigAnimator(group, rawState = 'idle', elapsed = 0, _dt = 0.016) {
  if (!group) return;
  const cid = group.userData?.creatureId || group.userData?.rig?.creatureId || '';
  updateIsekaiMonsterKinematicPose(group, cid, rawState, elapsed, 0);
}

const animateIsekaiManaSlimeRig = boundIsekaiRigAnimator;
const animateHermitChestMimicRig = boundIsekaiRigAnimator;
const animateScreamingMandrakeRig = boundIsekaiRigAnimator;
const animateBarometzPodLambRig = boundIsekaiRigAnimator;
const animateAppraisalGrimoireGlassbackRig = boundIsekaiRigAnimator;
const animateDullahanCommanderRig = boundIsekaiRigAnimator;

/* 1. gelatinous_mana_slime (异界魔核凝胶史莱姆) */
function buildGelatinousManaSlimeRig(materials, vs = 0.048, variantSeed = 0) {
  const id = 'gelatinous_mana_slime';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const jellyFn = dither3(ms.jellyA, ms.jellyB, ms.jellyC);
    const shellVol = new MicroVoxelVolume(19, 17, 19);
    shellVol.ellipsoid(9, 6.2, 9, 7.8, 5.6, 7.8, jellyFn, MAT_MATTE);
    shellVol.ellipsoid(9, 9.8, 9, 5.6, 4.2, 5.6, jellyFn, MAT_MATTE);
    sculptTaperedSegment(shellVol, 9, 12.2, 9, 9, 15.6, 9, 2.2, 0.75, ms.gleam, MAT_MATTE);
    shellVol.box(0, 0, 0, 18, 0, 18, 0);
    shellVol.line(5, 10, 14, 6.8, 12, 12.8, 0.9, ms.gleam, MAT_METAL);
    shellVol.ellipsoid(9, 6.5, 9, 5.5, 4.3, 5.5, 0);

    const innerVol = new MicroVoxelVolume(13, 11, 13);
    innerVol.ellipsoid(6, 5.2, 6, 4.8, 3.8, 4.8, dither2(ms.jellyB, ms.gleam, 145), MAT_MATTE);
    innerVol.ellipsoid(6, 5.2, 6, 3.6, 2.8, 3.6, 0);
    innerVol.set(3, 6, 8, ms.core, MAT_EMISSIVE);
    innerVol.set(9, 4, 8, ms.core, MAT_EMISSIVE);

    const coreVol = new MicroVoxelVolume(9, 9, 9);
    coreVol.box(3, 3, 3, 5, 5, 5, ms.jellyC, MAT_METAL);
    coreVol.box(4, 1, 4, 4, 7, 4, ms.core, MAT_EMISSIVE);
    coreVol.box(1, 4, 4, 7, 4, 4, ms.core, MAT_EMISSIVE);
    coreVol.box(4, 4, 1, 4, 4, 7, ms.core, MAT_EMISSIVE);
    coreVol.set(4, 4, 4, 0xffffff, MAT_EMISSIVE);

    const artVol = new MicroVoxelVolume(13, 12, 9);
    artVol.set(2, 9, 4, 0xd4a84f, MAT_METAL);
    artVol.line(3, 8, 4, 4, 7, 4, 0.7, 0x5c3a24, MAT_MATTE);
    artVol.line(3, 6, 4, 6, 8, 4, 0.75, 0xc2963e, MAT_METAL);
    artVol.line(5, 6, 4, 10, 2, 4, 0.82, 0xcbd5e1, MAT_METAL);
    artVol.box(2, 3, 5, 3, 4, 5, 0xeab308, MAT_METAL);
    artVol.box(9, 7, 3, 10, 8, 3, 0xfacc15, MAT_METAL);
    artVol.set(7, 3, 6, 0xd97706, MAT_METAL);

    const faceVol = new MicroVoxelVolume(9, 5, 3);
    faceVol.box(1, 2, 1, 2, 3, 1, 0x111827, MAT_MATTE);
    faceVol.set(1, 3, 2, 0xffffff, MAT_EMISSIVE);
    faceVol.box(6, 2, 1, 7, 3, 1, 0x111827, MAT_MATTE);
    faceVol.set(6, 3, 2, 0xffffff, MAT_EMISSIVE);

    return {
      shell: buildPartTemplate(cacheId, 'shell', vs, { x: -9 * vs, y: -1 * vs, z: -9 * vs }, shellVol),
      innerGel: buildPartTemplate(cacheId, 'innerGel', vs, { x: -6 * vs, y: 0.9 * vs, z: -6 * vs }, innerVol),
      core: buildPartTemplate(cacheId, 'core', vs, { x: -4 * vs, y: -4 * vs, z: -4 * vs }, coreVol),
      artifacts: buildPartTemplate(cacheId, 'artifacts', vs, { x: -6 * vs, y: -5 * vs, z: -4 * vs }, artVol),
      face: buildPartTemplate(cacheId, 'face', vs, { x: -4 * vs, y: -2 * vs, z: 0 }, faceVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'bodyGroup';
  root.add(bodyGroup);

  const shellPivot = makeJellyShellPivot('jellyShell', 0, 0, 0, parts.shell, mats, false);
  const innerGelPivot = makeJellyShellPivot('innerGelPivot', 0, 0, 0, parts.innerGel, mats, true);
  const baseCoreY = 5.6 * vs;
  const baseArtifactsY = 5.2 * vs;
  const corePivot = makePartPivot('corePivot', -1.2 * vs, baseCoreY, -0.5 * vs, parts.core, mats);
  const artifactsPivot = makePartPivot('artifactsPivot', 1.4 * vs, baseArtifactsY, 0.8 * vs, parts.artifacts, mats);
  const headPivot = makePartPivot('headPivot', 0, 5.2 * vs, 6.4 * vs, parts.face, mats);
  bodyGroup.add(corePivot, artifactsPivot, innerGelPivot, shellPivot, headPivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'slime',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      facePivot: headPivot,
      jellyShell: shellPivot,
      corePivot,
      manaCorePivot: corePivot,
      artifactsPivot,
      innerGelPivot,
      limbFL: shellPivot,
      limbFR: corePivot,
      limbBL: artifactsPivot,
      limbBR: headPivot,
      baseCoreY,
      baseArtifactsY,
      hopFreq: 2.2,
      hopHeight: 0.22,
    },
    boundIsekaiRigAnimator
  );
}

/* 2. walking_shriek_mushroom (《迷宫饭》阔伞走路菇) */
function buildWalkingShriekMushroomRig(materials, vs = 0.052, variantSeed = 0) {
  const id = 'walking_shriek_mushroom';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const capFn = dither2(ms.capA, ms.capB, 142);
    const stalkVol = new MicroVoxelVolume(11, 12, 11);
    sculptTaperedSegment(stalkVol, 5, 1, 5, 5, 10, 5, 3.8, 2.7, ms.stalk, MAT_MATTE);
    stalkVol.ellipsoid(5, 4.2, 5, 4.1, 3.2, 4.1, ms.stalk, MAT_MATTE);
    stalkVol.set(3, 6, 8, 0x1f2937, MAT_MATTE);
    stalkVol.set(7, 6, 8, 0x1f2937, MAT_MATTE);

    const capVol = new MicroVoxelVolume(19, 10, 19);
    capVol.ellipsoid(9, 2.2, 9, 8.2, 1.8, 8.2, ms.gill, MAT_MATTE);
    for (let gx = 2; gx <= 16; gx += 2) {
      capVol.line(9, 1, 9, gx, 1, 2, 0.55, dither2(ms.gill, ms.capA, 96), MAT_MATTE);
      capVol.line(9, 1, 9, gx, 1, 16, 0.55, dither2(ms.gill, ms.capA, 96), MAT_MATTE);
    }
    capVol.ellipsoid(9, 4.2, 9, 8.6, 4.2, 8.6, capFn, MAT_MATTE);
    capVol.ellipsoid(9, 6.8, 9, 5.4, 2.5, 5.4, capFn, MAT_MATTE);
    const spotMat = ms.glowSpot ? MAT_EMISSIVE : MAT_MATTE;
    for (const [sx, sy, sz] of [[5, 6, 13], [13, 5, 12], [9, 8, 9], [4, 5, 6], [14, 6, 6], [8, 6, 15], [10, 7, 4]]) {
      capVol.box(sx, sy, sz, sx + 1, sy + 1, sz + 1, ms.spot, spotMat);
    }

    const footVol = new MicroVoxelVolume(5, 6, 7);
    sculptTaperedSegment(footVol, 2, 5, 3, 2, 1, 3.5, 1.6, 1.3, ms.stalk, MAT_MATTE);
    footVol.box(1, 0, 2, 3, 1, 5, dither2(ms.stalk, ms.capA, 170), MAT_MATTE);

    return {
      stalk: buildPartTemplate(cacheId, 'stalk', vs, { x: -5 * vs, y: 0, z: -5 * vs }, stalkVol),
      cap: buildPartTemplate(cacheId, 'cap', vs, { x: -9 * vs, y: -1 * vs, z: -9 * vs }, capVol),
      foot: buildPartTemplate(cacheId, 'foot', vs, { x: -2 * vs, y: -5 * vs, z: -3 * vs }, footVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 4.2 * vs;
  const baseHeadY = 12.6 * vs;
  const baseLegY = 4.5 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.stalk, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, 0, parts.cap, mats);
  const leftLegPivot = makePartPivot('leftLegPivot', -2.3 * vs, baseLegY, 0, parts.foot, mats);
  const rightLegPivot = makePartPivot('rightLegPivot', 2.3 * vs, baseLegY, 0, parts.foot, mats);
  root.add(bodyGroup, headPivot, leftLegPivot, rightLegPivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'biped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      stalkPivot: bodyGroup,
      headPivot,
      capPivot: headPivot,
      leftLegPivot,
      rightLegPivot,
      leftFootPivot: leftLegPivot,
      rightFootPivot: rightLegPivot,
      limbFL: leftLegPivot,
      limbFR: rightLegPivot,
      limbBL: leftLegPivot,
      limbBR: rightLegPivot,
      baseBodyY,
      baseHeadY,
      baseLegY,
      walkFreq: 9.2,
      walkAmp: 0.65,
    },
    boundIsekaiRigAnimator
  );
}

/* 3. treasure_chest_mimic (《迷宫饭》寄居蟹宝箱怪) */
function buildHermitTreasureChestMimicRig(materials, vs = 0.052, variantSeed = 0) {
  const id = 'treasure_chest_mimic';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const woodFn = (x, y, z) => (((y + z) & 1) === 0 ? ms.woodA : ms.woodB);
    const shellFn = dither2(ms.shellA, ms.shellB, 138);

    const baseVol = new MicroVoxelVolume(17, 11, 15);
    baseVol.box(1, 1, 1, 15, 8, 12, woodFn, MAT_MATTE);
    for (const bx of [1, 2, 8, 14, 15]) {
      baseVol.box(bx, 1, 1, bx, 8, 12, ms.band, MAT_METAL);
    }
    baseVol.box(7, 5, 12, 9, 8, 12, 0xc99a3e, MAT_METAL);
    baseVol.box(3, 3, 3, 13, 8, 10, 0x1a0e12, MAT_MATTE);
    baseVol.ellipsoid(8, 5.5, 8.5, 4.2, 2.8, 3.6, shellFn, MAT_METAL);
    baseVol.line(6, 7, 10, 5, 9, 11, 0.75, ms.shellB, MAT_METAL);
    baseVol.line(10, 7, 10, 11, 9, 11, 0.75, ms.shellB, MAT_METAL);
    baseVol.set(5, 9, 11, 0xfef08a, MAT_EMISSIVE);
    baseVol.set(11, 9, 11, 0xfef08a, MAT_EMISSIVE);
    for (const tx of [3, 5, 7, 9, 11, 13]) {
      baseVol.box(tx, 8, 11, tx, 8, 11, ms.tooth, MAT_METAL);
    }

    const lidVol = new MicroVoxelVolume(17, 8, 14);
    lidVol.box(1, 2, 1, 15, 5, 12, woodFn, MAT_MATTE);
    lidVol.box(1, 6, 3, 15, 7, 10, woodFn, MAT_MATTE);
    for (const bx of [1, 2, 8, 14, 15]) {
      lidVol.box(bx, 2, 1, bx, 5, 12, ms.band, MAT_METAL);
      lidVol.box(bx, 6, 3, bx, 7, 10, ms.band, MAT_METAL);
    }
    for (const tx of [4, 6, 8, 10, 12]) {
      lidVol.box(tx, 1, 11, tx, 1, 11, ms.tooth, MAT_METAL);
    }

    const clawVol = new MicroVoxelVolume(8, 7, 14);
    sculptTaperedSegment(clawVol, 4, 3, 1, 4, 3.5, 6.5, 1.5, 2.1, shellFn, MAT_METAL);
    clawVol.ellipsoid(4, 3.0, 9.5, 2.5, 1.9, 3.3, shellFn, MAT_METAL);
    clawVol.box(3, 2, 11, 5, 3, 13, ms.tooth, MAT_METAL);

    // Articulated upper pincer dactyl for scissoring crab-claw snap!
    const dactylVol = new MicroVoxelVolume(5, 5, 7);
    sculptTaperedSegment(dactylVol, 2, 2, 1, 2, 3, 5.5, 1.4, 0.75, shellFn, MAT_METAL);
    dactylVol.box(1, 1, 5, 3, 2, 6, ms.tooth, MAT_METAL);

    const legVol = new MicroVoxelVolume(7, 7, 4);
    sculptTaperedSegment(legVol, 1, 4, 2, 4, 6, 2, 1.0, 0.85, shellFn, MAT_METAL);
    sculptTaperedSegment(legVol, 4, 6, 2, 6, 0, 2, 0.85, 0.6, ms.shellA, MAT_METAL);

    const tongueVol = new MicroVoxelVolume(5, 6, 13);
    sculptTaperedSegment(tongueVol, 2, 2, 1, 2, 4, 7, 1.1, 0.8, 0xbe123c, MAT_MATTE);
    sculptTaperedSegment(tongueVol, 2, 4, 7, 2, 2.5, 10.5, 0.8, 0.65, 0xe11d48, MAT_MATTE);
    tongueVol.box(1, 2, 10, 3, 4, 12, ms.gem, MAT_EMISSIVE);

    return {
      base: buildPartTemplate(cacheId, 'base', vs, { x: -8.5 * vs, y: 0, z: -7 * vs }, baseVol),
      lid: buildPartTemplate(cacheId, 'lid', vs, { x: -8.5 * vs, y: -2 * vs, z: 0 }, lidVol),
      claw: buildPartTemplate(cacheId, 'claw', vs, { x: -4 * vs, y: -3 * vs, z: -1 * vs }, clawVol),
      dactyl: buildPartTemplate(cacheId, 'dactyl', vs, { x: -2 * vs, y: -1 * vs, z: 0 }, dactylVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -4 * vs, z: -2 * vs }, legVol),
      tongue: buildPartTemplate(cacheId, 'tongue', vs, { x: -2.5 * vs, y: -2 * vs, z: 0 }, tongueVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 2.6 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.base, mats);
  // Rest state lid closed (0 rad) so idle pose disguises cleanly as an oak-and-iron chest!
  const upperLidPivot = makePartPivot('upperLidPivot', 0, 8.2 * vs, -6.0 * vs, parts.lid, mats);
  const tonguePivot = makePartPivot('tonguePivot', 0, 5.4 * vs, 2.5 * vs, parts.tongue, mats);
  const clawLPivot = makePartPivot('clawLPivot', -5.4 * vs, 4.4 * vs, 4.5 * vs, parts.claw, mats);
  const clawRPivot = makePartPivot('clawRPivot', 5.4 * vs, 4.4 * vs, 4.5 * vs, parts.claw, mats);
  const pincerDactylLPivot = makePartPivot('pincerDactylLPivot', 0, 1.2 * vs, 7.2 * vs, parts.dactyl, mats);
  const pincerDactylRPivot = makePartPivot('pincerDactylRPivot', 0, 1.2 * vs, 7.2 * vs, parts.dactyl, mats);
  clawLPivot.add(pincerDactylLPivot);
  clawRPivot.add(pincerDactylRPivot);
  bodyGroup.add(upperLidPivot, tonguePivot, clawLPivot, clawRPivot);

  const legs = [];
  for (let i = 0; i < 3; i++) {
    const lz = (2.5 - i * 2.8) * vs;
    const legL = makePartPivot(`mimicLegL${i}`, -6.5 * vs, 1.5 * vs, lz, parts.leg, mats);
    legL.rotation.y = Math.PI;
    const legR = makePartPivot(`mimicLegR${i}`, 6.5 * vs, 1.5 * vs, lz, parts.leg, mats);
    bodyGroup.add(legL, legR);
    legs.push(legL, legR);
  }
  root.add(bodyGroup);

  const bound = attachStandardRigBindings(
    root,
    cacheId,
    'mimic',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot: upperLidPivot,
      jawPivot: upperLidPivot,
      upperLidPivot,
      tonguePivot,
      clawLPivot,
      clawRPivot,
      pincerDactylLPivot,
      pincerDactylRPivot,
      legs,
      limbFL: clawLPivot,
      limbFR: clawRPivot,
      limbBL: legs[0],
      limbBR: legs[1],
      baseBodyY,
    },
    boundIsekaiRigAnimator
  );
  updateIsekaiMonsterKinematicPose(bound, id, 'idle', 0, 0);
  return bound;
}

/* 4. screaming_mandrake (尖叫曼德拉草) */
function buildScreamingMandrakeRig(materials, vs = 0.045, variantSeed = 0) {
  const id = 'screaming_mandrake';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const rootFn = dither2(ms.rootA, ms.rootB, 140);
    const leafFn = dither2(ms.leafA, ms.leafB, 136);

    const bodyVol = new MicroVoxelVolume(11, 12, 10);
    bodyVol.ellipsoid(5, 6, 5, 4.2, 5.2, 3.9, rootFn, MAT_MATTE);
    for (const ry of [3, 6, 9]) {
      bodyVol.box(2, ry, 8, 8, ry, 8, ms.rootB, MAT_MATTE);
    }
    bodyVol.set(1, 5, 5, ms.rootB, MAT_MATTE);
    bodyVol.set(9, 7, 5, ms.rootB, MAT_MATTE);

    const headVol = new MicroVoxelVolume(11, 10, 10);
    headVol.ellipsoid(5, 5, 5, 4.3, 4.2, 4.1, rootFn, MAT_MATTE);
    headVol.line(2, 7, 8, 4, 6, 8.5, 0.65, ms.rootB, MAT_MATTE);
    headVol.line(8, 7, 8, 6, 6, 8.5, 0.65, ms.rootB, MAT_MATTE);
    headVol.set(3, 5, 8, 0x1f2937, MAT_MATTE);
    headVol.set(7, 5, 8, 0x1f2937, MAT_MATTE);
    headVol.box(3, 2, 7, 7, 4, 9, ms.mouth, MAT_MATTE);
    headVol.set(5, 2, 8, 0xc25959, MAT_MATTE);

    const crownVol = new MicroVoxelVolume(15, 11, 15);
    sculptTaperedSegment(crownVol, 7, 0, 7, 7, 4, 7, 1.4, 1.0, ms.leafA, MAT_MATTE);
    for (const [dx, dz] of [[-5, 0], [5, 0], [0, -5], [0, 5], [-4, 4], [4, -4]]) {
      sculptTaperedSegment(crownVol, 7, 3, 7, 7 + dx, 9, 7 + dz, 1.5, 0.65, leafFn, MAT_MATTE);
      crownVol.set(7 + Math.trunc(dx * 0.7), 7, 7 + Math.trunc(dz * 0.7), ms.leafB, MAT_MATTE);
    }

    const limbVol = new MicroVoxelVolume(5, 9, 5);
    sculptTaperedSegment(limbVol, 2, 8, 2, 2, 2, 2.5, 1.3, 0.65, rootFn, MAT_MATTE);
    limbVol.line(2, 3, 2, 0, 0, 3, 0.55, ms.rootB, MAT_MATTE);
    limbVol.line(2, 2, 2, 4, 0, 1, 0.55, ms.rootB, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -5 * vs, z: -5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -2 * vs, z: -5 * vs }, headVol),
      crown: buildPartTemplate(cacheId, 'crown', vs, { x: -7 * vs, y: 0, z: -7 * vs }, crownVol),
      limb: buildPartTemplate(cacheId, 'limb', vs, { x: -2 * vs, y: -8 * vs, z: -2 * vs }, limbVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 10.5 * vs;
  const baseHeadY = 15.8 * vs;
  const baseArmY = 13.5 * vs;
  const baseLegY = 7.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, 0, parts.head, mats);
  const crownPivot = makePartPivot('crownPivot', 0, 7.2 * vs, 0, parts.crown, mats);
  headPivot.add(crownPivot);

  const leftArmPivot = makePartPivot('leftArmPivot', -4.2 * vs, baseArmY, 0, parts.limb, mats);
  const rightArmPivot = makePartPivot('rightArmPivot', 4.2 * vs, baseArmY, 0, parts.limb, mats);
  leftArmPivot.rotation.z = -0.45;
  rightArmPivot.rotation.z = 0.45;
  const leftLegPivot = makePartPivot('leftLegPivot', -2.2 * vs, baseLegY, 0, parts.limb, mats);
  const rightLegPivot = makePartPivot('rightLegPivot', 2.2 * vs, baseLegY, 0, parts.limb, mats);

  root.add(bodyGroup, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'biped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      crownPivot,
      leafCrownPivot: crownPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      leftRootLegPivot: leftLegPivot,
      rightRootLegPivot: rightLegPivot,
      limbFL: leftArmPivot,
      limbFR: rightArmPivot,
      limbBL: leftLegPivot,
      limbBR: rightLegPivot,
      baseBodyY,
      baseHeadY,
      baseArmY,
      baseLegY,
      walkFreq: 11.5,
      walkAmp: 0.72,
    },
    boundIsekaiRigAnimator
  );
}

/* 5. colonial_living_armor (《迷宫饭》群生软体活动铠甲) */
function buildColonialLivingArmorRig(materials, vs = 0.068, variantSeed = 0) {
  const id = 'colonial_living_armor';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const plateFn = dither2(ms.plateA, ms.plateB, 148);
    const fleshFn = dither2(ms.fleshA, ms.fleshGlow, 175);

    const bodyVol = new MicroVoxelVolume(15, 16, 11);
    bodyVol.box(3, 2, 3, 11, 4, 7, fleshFn, MAT_MATTE);
    bodyVol.box(2, 4, 2, 12, 13, 8, plateFn, MAT_METAL);
    bodyVol.box(6, 5, 8, 8, 12, 9, ms.trim, MAT_METAL);

    const headVol = new MicroVoxelVolume(11, 11, 11);
    headVol.box(2, 1, 2, 8, 8, 8, plateFn, MAT_METAL);
    headVol.box(3, 8, 3, 7, 10, 7, ms.trim, MAT_METAL);
    headVol.box(3, 4, 8, 7, 5, 9, 0x111827, MAT_METAL);

    // Independent pulsing visor mollusk glow-eyes!
    const visorGlowVol = new MicroVoxelVolume(7, 3, 3);
    visorGlowVol.set(1, 1, 1, ms.fleshGlow, MAT_EMISSIVE);
    visorGlowVol.set(2, 1, 1, ms.fleshA, MAT_MATTE);
    visorGlowVol.set(4, 1, 1, ms.fleshA, MAT_MATTE);
    visorGlowVol.set(5, 1, 1, ms.fleshGlow, MAT_EMISSIVE);

    // Independent asynchronous joint-gap mollusk tendril clusters!
    const tendrilVol = new MicroVoxelVolume(7, 5, 5);
    sculptTaperedSegment(tendrilVol, 1, 2, 2, 5, 2, 2, 1.3, 1.1, fleshFn, MAT_MATTE);
    tendrilVol.set(2, 3, 3, ms.fleshGlow, MAT_EMISSIVE);
    tendrilVol.set(4, 1, 3, ms.fleshGlow, MAT_EMISSIVE);

    const armLVol = new MicroVoxelVolume(11, 18, 13);
    armLVol.box(5, 13, 4, 9, 17, 8, plateFn, MAT_METAL);
    armLVol.box(6, 10, 5, 8, 12, 7, ms.fleshA, MAT_MATTE);
    armLVol.set(7, 11, 7, ms.fleshGlow, MAT_EMISSIVE);
    armLVol.box(6, 5, 5, 8, 9, 8, plateFn, MAT_METAL);
    armLVol.box(1, 1, 2, 4, 15, 11, plateFn, MAT_METAL);
    armLVol.box(1, 1, 2, 4, 1, 11, ms.trim, MAT_METAL);
    armLVol.box(1, 15, 2, 4, 15, 11, ms.trim, MAT_METAL);
    armLVol.box(0, 7, 6, 1, 9, 7, ms.trim, MAT_METAL);
    armLVol.set(4, 8, 8, ms.fleshGlow, MAT_EMISSIVE);

    const armRVol = new MicroVoxelVolume(9, 24, 16);
    armRVol.box(1, 13, 3, 5, 17, 7, plateFn, MAT_METAL);
    armRVol.box(2, 10, 4, 4, 12, 6, ms.fleshA, MAT_MATTE);
    armRVol.set(3, 11, 6, ms.fleshGlow, MAT_EMISSIVE);
    armRVol.box(2, 5, 4, 4, 9, 7, plateFn, MAT_METAL);
    armRVol.box(3, 5, 7, 3, 7, 10, ms.trim, MAT_METAL);
    armRVol.box(1, 8, 9, 5, 8, 10, ms.trim, MAT_METAL);
    sculptTaperedSegment(armRVol, 3, 9, 10, 3, 22, 14, 1.1, 0.55, 0xdbe4eb, MAT_METAL);
    armRVol.set(3, 9, 10, ms.fleshGlow, MAT_EMISSIVE);

    const legVol = new MicroVoxelVolume(6, 13, 8);
    legVol.box(1, 8, 2, 4, 12, 5, plateFn, MAT_METAL);
    legVol.box(2, 6, 2, 3, 7, 5, ms.fleshA, MAT_MATTE);
    legVol.set(2, 7, 5, ms.fleshGlow, MAT_EMISSIVE);
    legVol.box(1, 1, 2, 4, 5, 5, plateFn, MAT_METAL);
    legVol.box(1, 0, 2, 4, 1, 7, ms.plateB, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7.5 * vs, y: -2 * vs, z: -5.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5.5 * vs, y: -1 * vs, z: -5.5 * vs }, headVol),
      visorGlow: buildPartTemplate(cacheId, 'visorGlow', vs, { x: -3.5 * vs, y: -1 * vs, z: -1 * vs }, visorGlowVol),
      tendril: buildPartTemplate(cacheId, 'tendril', vs, { x: -3.5 * vs, y: -2 * vs, z: -2 * vs }, tendrilVol),
      armL: buildPartTemplate(cacheId, 'armL', vs, { x: -8 * vs, y: -15 * vs, z: -6 * vs }, armLVol),
      armR: buildPartTemplate(cacheId, 'armR', vs, { x: -2 * vs, y: -15 * vs, z: -5 * vs }, armRVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2.5 * vs, y: -12 * vs, z: -3.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 13.0 * vs;
  const baseHeadY = 26.2 * vs;
  const baseArmY = 24.5 * vs;
  const baseLegY = 12.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const neckTendrilPivot = makePartPivot('neckTendrilPivot', 0, 12.0 * vs, 0, parts.tendril, mats);
  const shoulderTendrilLPivot = makePartPivot('shoulderTendrilLPivot', -5.4 * vs, 10.2 * vs, 0, parts.tendril, mats);
  const shoulderTendrilRPivot = makePartPivot('shoulderTendrilRPivot', 5.4 * vs, 10.2 * vs, 0, parts.tendril, mats);
  const waistTendrilPivot = makePartPivot('waistTendrilPivot', 0, 0.8 * vs, 1.4 * vs, parts.tendril, mats);
  bodyGroup.add(neckTendrilPivot, shoulderTendrilLPivot, shoulderTendrilRPivot, waistTendrilPivot);

  const headPivot = makePartPivot('headPivot', 0, baseHeadY, 0, parts.head, mats);
  const visorGlowPivot = makePartPivot('visorGlowPivot', 0, 3.2 * vs, 3.2 * vs, parts.visorGlow, mats);
  headPivot.add(visorGlowPivot);

  const leftArmPivot = makePartPivot('leftArmPivot', -6.2 * vs, baseArmY, 0, parts.armL, mats);
  const rightArmPivot = makePartPivot('rightArmPivot', 6.2 * vs, baseArmY, 0, parts.armR, mats);
  const leftLegPivot = makePartPivot('leftLegPivot', -2.8 * vs, baseLegY, 0, parts.leg, mats);
  const rightLegPivot = makePartPivot('rightLegPivot', 2.8 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);

  const bound = attachStandardRigBindings(
    root,
    cacheId,
    'biped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      visorGlowPivot,
      neckTendrilPivot,
      shoulderTendrilLPivot,
      shoulderTendrilRPivot,
      waistTendrilPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      limbFL: leftArmPivot,
      limbFR: rightArmPivot,
      limbBL: leftLegPivot,
      limbBR: rightLegPivot,
      baseBodyY,
      baseHeadY,
      baseArmY,
      baseLegY,
      walkFreq: 7.4,
      walkAmp: 0.56,
    },
    boundIsekaiRigAnimator
  );
  updateIsekaiMonsterKinematicPose(bound, id, 'idle', 0, 0);
  return bound;
}

/* 6. basilisk_cockatrice (石化鸡蛇兽) */
function buildBasiliskCockatriceRig(materials, vs = 0.056, variantSeed = 0) {
  const id = 'basilisk_cockatrice';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const plumeFn = dither2(ms.plumeA, ms.plumeB, 140);
    const snakeFn = (x, y, z) => (((y + z) % 3) === 0 ? ms.snakeB : ms.snakeA);

    const bodyVol = new MicroVoxelVolume(13, 12, 15);
    bodyVol.ellipsoid(6, 6, 8, 4.8, 4.5, 5.8, plumeFn, MAT_MATTE);
    bodyVol.ellipsoid(6, 5, 4, 3.6, 3.4, 3.8, snakeFn, MAT_MATTE);

    const headVol = new MicroVoxelVolume(9, 13, 12);
    sculptTaperedSegment(headVol, 4, 1, 3, 4, 7, 5, 2.3, 2.1, plumeFn, MAT_MATTE);
    headVol.ellipsoid(4, 7.5, 5.5, 2.6, 2.4, 2.8, plumeFn, MAT_MATTE);
    for (const [cy, cz] of [[10, 4], [11, 5], [10, 6], [11, 7], [9, 3]]) {
      headVol.box(4, 9, cz, 4, cy, cz, ms.comb, MAT_MATTE);
    }
    headVol.box(4, 4, 7, 4, 5, 8, ms.comb, MAT_MATTE);
    sculptTaperedSegment(headVol, 4, 7.2, 8, 4, 6.2, 11, 1.25, 0.55, ms.beak, MAT_METAL);
    headVol.set(2, 8, 7, 0xfef08a, MAT_EMISSIVE);
    headVol.set(6, 8, 7, 0xfef08a, MAT_EMISSIVE);

    // 2-segment articulated serpent tail for independent S-curve sine motion!
    const tailBaseVol = new MicroVoxelVolume(9, 7, 11);
    sculptTaperedSegment(tailBaseVol, 4, 4, 9, 4, 3, 1, 2.5, 1.85, snakeFn, MAT_MATTE);

    const tailTipVol = new MicroVoxelVolume(9, 8, 11);
    sculptTaperedSegment(tailTipVol, 4, 3, 9, 4, 5.5, 2, 1.8, 1.15, snakeFn, MAT_MATTE);
    tailTipVol.ellipsoid(4, 5.8, 1.8, 1.6, 1.3, 1.9, snakeFn, MAT_MATTE);
    tailTipVol.set(3, 6, 1, 0xfef08a, MAT_EMISSIVE);
    tailTipVol.set(5, 6, 1, 0xfef08a, MAT_EMISSIVE);

    const wingL = sculptFeatheredWingVolume(true, 13, 8, 11, plumeFn, ms.plumeB, ms.snakeB);
    const wingR = sculptFeatheredWingVolume(false, 13, 8, 11, plumeFn, ms.plumeB, ms.snakeB);

    const legVol = new MicroVoxelVolume(5, 10, 7);
    sculptTaperedSegment(legVol, 2, 9, 3, 2, 4, 2.5, 1.4, 0.95, plumeFn, MAT_MATTE);
    legVol.box(2, 1, 3, 2, 4, 3, ms.beak, MAT_MATTE);
    legVol.box(1, 0, 2, 3, 0, 5, ms.beak, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -5 * vs, z: -7.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -1 * vs, z: -4 * vs }, headVol),
      tailBase: buildPartTemplate(cacheId, 'tailBase', vs, { x: -4 * vs, y: -3.5 * vs, z: -9 * vs }, tailBaseVol),
      tailTip: buildPartTemplate(cacheId, 'tailTip', vs, { x: -4 * vs, y: -3 * vs, z: -9 * vs }, tailTipVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -9 * vs, z: -3 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 10.5 * vs;
  const baseHeadY = 13.5 * vs;
  const baseLegY = 9.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, 4.6 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, -0.8 * vs, -5.5 * vs, parts.tailBase, mats);
  const serpentTailTipPivot = makePartPivot('serpentTailTipPivot', 0, -0.4 * vs, -7.8 * vs, parts.tailTip, mats);
  tailPivot.add(serpentTailTipPivot);

  const wingL = makePartPivot('wingL', -4.2 * vs, 1.8 * vs, 1.2 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 4.2 * vs, 1.8 * vs, 1.2 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const leftLegPivot = makePartPivot('leftLegPivot', -2.8 * vs, baseLegY, 0.8 * vs, parts.leg, mats);
  const rightLegPivot = makePartPivot('rightLegPivot', 2.8 * vs, baseLegY, 0.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, leftLegPivot, rightLegPivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'biped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      roosterHeadPivot: headPivot,
      tailPivot,
      serpentTailTipPivot,
      wingL,
      wingR,
      leftArmPivot: wingL,
      rightArmPivot: wingR,
      leftLegPivot,
      rightLegPivot,
      limbFL: wingL,
      limbFR: wingR,
      limbBL: leftLegPivot,
      limbBR: rightLegPivot,
      baseBodyY,
      baseHeadY,
      baseArmY: 1.8 * vs,
      baseLegY,
      walkFreq: 9.0,
      walkAmp: 0.62,
    },
    boundIsekaiRigAnimator
  );
}

/* 7. giant_dungeon_scorpion (迷宫黑曜大蝎子 — 《迷宫饭》经典高汤主材) */
function buildGiantDungeonScorpionRig(materials, vs = 0.058, variantSeed = 0) {
  const id = 'giant_dungeon_scorpion';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const shellFn = dither2(ms.shellA, ms.shellB, 144);
    const bodyVol = new MicroVoxelVolume(17, 9, 21);
    bodyVol.ellipsoid(8, 4.2, 10.5, 6.2, 2.8, 8.0, shellFn, MAT_METAL);
    for (const sz of [5, 8, 11, 14]) {
      bodyVol.box(4, 6, sz, 12, 7, sz, ms.shellB, MAT_METAL);
    }
    bodyVol.set(6, 5, 18, ms.sting, MAT_EMISSIVE);
    bodyVol.set(10, 5, 18, ms.sting, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(7, 15, 11);
    sculptTaperedSegment(tailVol, 3, 1, 3, 3, 9, 1, 2.1, 1.6, shellFn, MAT_METAL);
    sculptTaperedSegment(tailVol, 3, 9, 1, 3, 14, 7, 1.6, 1.25, shellFn, MAT_METAL);

    const stingerVol = new MicroVoxelVolume(5, 6, 7);
    stingerVol.ellipsoid(2, 3, 2.2, 1.7, 1.6, 2.0, ms.sting, MAT_EMISSIVE);
    sculptTaperedSegment(stingerVol, 2, 2.8, 3.6, 2, 0.5, 5.6, 0.9, 0.45, 0x111827, MAT_METAL);

    const clawVol = new MicroVoxelVolume(8, 6, 14);
    sculptTaperedSegment(clawVol, 4, 3, 1, 4, 3, 7, 1.4, 2.0, shellFn, MAT_METAL);
    clawVol.ellipsoid(4, 3, 10, 2.7, 2.0, 3.2, shellFn, MAT_METAL);
    clawVol.box(2, 3, 12, 3, 3, 13, ms.shellB, MAT_METAL);
    clawVol.box(5, 3, 12, 6, 3, 13, ms.shellB, MAT_METAL);

    const legLVol = new MicroVoxelVolume(9, 8, 3);
    sculptTaperedSegment(legLVol, 7, 4, 1, 3, 6.5, 1, 1.0, 0.85, ms.joint, MAT_METAL);
    sculptTaperedSegment(legLVol, 3, 6.5, 1, 1, 0, 1, 0.85, 0.6, ms.shellA, MAT_METAL);
    const legRVol = new MicroVoxelVolume(9, 8, 3);
    sculptTaperedSegment(legRVol, 1, 4, 1, 5, 6.5, 1, 1.0, 0.85, ms.joint, MAT_METAL);
    sculptTaperedSegment(legRVol, 5, 6.5, 1, 7, 0, 1, 0.85, 0.6, ms.shellA, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -8 * vs, y: -3.5 * vs, z: -10.5 * vs }, bodyVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -3 * vs, y: 0, z: -3 * vs }, tailVol),
      stinger: buildPartTemplate(cacheId, 'stinger', vs, { x: -2 * vs, y: -3 * vs, z: -1 * vs }, stingerVol),
      claw: buildPartTemplate(cacheId, 'claw', vs, { x: -4 * vs, y: -3 * vs, z: -1 * vs }, clawVol),
      legL: buildPartTemplate(cacheId, 'legL', vs, { x: -7 * vs, y: -4 * vs, z: -1 * vs }, legLVol),
      legR: buildPartTemplate(cacheId, 'legR', vs, { x: -1 * vs, y: -4 * vs, z: -1 * vs }, legRVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 4.5 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 1.5 * vs, -6.5 * vs, parts.tail, mats);
  const stingerTipPivot = makePartPivot('stingerTipPivot', 0, 14.0 * vs, 4.2 * vs, parts.stinger, mats);
  tailPivot.add(stingerTipPivot);

  const clawLPivot = makePartPivot('clawLPivot', -5.2 * vs, 0.6 * vs, 5.8 * vs, parts.claw, mats);
  const clawRPivot = makePartPivot('clawRPivot', 5.2 * vs, 0.6 * vs, 5.8 * vs, parts.claw, mats);
  bodyGroup.add(tailPivot, clawLPivot, clawRPivot);

  const socketZs = [3.6, 1.2, -1.2, -3.6];
  const restLegYaws = [-0.28, -0.09, 0.12, 0.32];
  const leftLegs = [];
  const rightLegs = [];
  for (let i = 0; i < 4; i++) {
    const lL = makePartPivot(`dungScorpLegL${i}`, -5.4 * vs, -0.4 * vs, socketZs[i] * vs, parts.legL, mats);
    const lR = makePartPivot(`dungScorpLegR${i}`, 5.4 * vs, -0.4 * vs, socketZs[i] * vs, parts.legR, mats);
    lL.rotation.y = restLegYaws[i];
    lR.rotation.y = -restLegYaws[i];
    bodyGroup.add(lL, lR);
    leftLegs.push(lL);
    rightLegs.push(lR);
  }
  root.add(bodyGroup);

  return attachStandardRigBindings(
    root,
    cacheId,
    'crustacean',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot: bodyGroup,
      tailPivot,
      stingerTipPivot,
      clawLPivot,
      clawRPivot,
      leftLegs,
      rightLegs,
      legs: [...leftLegs, ...rightLegs],
      restLegYaws,
      limbFL: clawLPivot,
      limbFR: clawRPivot,
      limbBL: leftLegs[3],
      limbBR: rightLegs[3],
      baseBodyY,
    },
    boundIsekaiRigAnimator
  );
}

/* 8. kelpie_water_steed (水栖凯尔派藻鬃魔马) */
function buildKelpieWaterSteedRig(materials, vs = 0.062, variantSeed = 0) {
  const id = 'kelpie_water_steed';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = dither2(ms.coatA, ms.coatB, 145);
    const kelpFn = dither2(ms.kelpA, ms.kelpB, 132);

    const bodyVol = new MicroVoxelVolume(11, 10, 20);
    bodyVol.ellipsoid(5, 5, 10, 4.1, 3.8, 8.4, coatFn, MAT_MATTE);
    for (const wz of [5, 9, 13, 16]) {
      bodyVol.set(1, 5 + (wz & 1), wz, ms.glow, MAT_EMISSIVE);
      bodyVol.set(9, 5 + (wz & 1), wz, ms.glow, MAT_EMISSIVE);
    }
    bodyVol.box(4, 8, 5, 6, 9, 14, kelpFn, MAT_MATTE);

    const headVol = new MicroVoxelVolume(9, 15, 13);
    sculptTaperedSegment(headVol, 4, 1, 3, 4, 10, 6, 2.5, 2.1, coatFn, MAT_MATTE);
    sculptTaperedSegment(headVol, 4, 10, 6, 4, 8.5, 11.5, 2.1, 1.35, coatFn, MAT_MATTE);
    headVol.box(3, 12, 5, 3, 14, 6, ms.fin, MAT_MATTE);
    headVol.box(5, 12, 5, 5, 14, 6, ms.fin, MAT_MATTE);
    headVol.set(2, 10, 8, ms.glow, MAT_EMISSIVE);
    headVol.set(6, 10, 8, ms.glow, MAT_EMISSIVE);

    // Independent flowing seaweed-kelp mane pivot!
    const maneVol = new MicroVoxelVolume(7, 12, 7);
    for (let ky = 1; ky <= 10; ky += 2) {
      sculptTaperedSegment(maneVol, 3, ky + 1, 5, 3, ky, 0, 1.6, 0.9, kelpFn, MAT_MATTE);
    }
    maneVol.set(3, 6, 1, ms.glow, MAT_EMISSIVE);

    const tailVol = new MicroVoxelVolume(7, 11, 11);
    sculptTaperedSegment(tailVol, 3, 9, 9, 3, 3, 2, 1.7, 2.4, kelpFn, MAT_MATTE);
    tailVol.set(3, 4, 3, ms.glow, MAT_EMISSIVE);

    const legVol = new MicroVoxelVolume(5, 13, 8);
    sculptTaperedSegment(legVol, 2, 12, 3, 2, 2, 3, 1.45, 1.0, coatFn, MAT_MATTE);
    legVol.box(1, 0, 2, 3, 1, 4, 0x1e293b, MAT_METAL);
    legVol.box(2, 2, 0, 2, 6, 2, ms.fin, MAT_MATTE);
    legVol.set(2, 4, 0, ms.glow, MAT_EMISSIVE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -4.5 * vs, z: -10 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -1 * vs, z: -3 * vs }, headVol),
      mane: buildPartTemplate(cacheId, 'mane', vs, { x: -3 * vs, y: -5 * vs, z: -5 * vs }, maneVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -3 * vs, y: -9 * vs, z: -9 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -12 * vs, z: -3 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyY = 13.2 * vs;
  const legY = 12.0 * vs;
  const headY = 15.8 * vs;
  const headZ = 7.4 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const kelpManePivot = makePartPivot('kelpManePivot', 0, 6.2 * vs, 1.2 * vs, parts.mane, mats);
  headPivot.add(kelpManePivot);

  const tailPivot = makePartPivot('tailPivot', 0, 2.0 * vs, -7.8 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.8 * vs, legY, 5.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.8 * vs, legY, 5.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.9 * vs, legY, -5.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.9 * vs, legY, -5.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      kelpManePivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      restTailPitch: -0.14,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 9.4,
      walkAmp: 0.64,
    },
    boundIsekaiRigAnimator
  );
}

/* 9. barometz_plant_lamb (《迷宫饭》植物羊巴罗梅茨 / 食人花果荚) */
function buildBarometzPlantLambRig(materials, vs = 0.052, variantSeed = 0) {
  const id = 'barometz_plant_lamb';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const podFn = dither2(ms.podA, ms.podB, 140);

    const stemVol = new MicroVoxelVolume(17, 15, 17);
    stemVol.ellipsoid(8, 1, 8, 5.8, 1.4, 5.8, ms.vine, MAT_MATTE);
    sculptTaperedSegment(stemVol, 8, 1, 8, 8, 8, 7, 2.3, 1.8, ms.vine, MAT_MATTE);
    for (const [lx, lz] of [[2, 8], [14, 8], [8, 2], [8, 14]]) {
      sculptTaperedSegment(stemVol, 8, 7, 8, lx, 10, lz, 2.0, 0.8, ms.podA, MAT_MATTE);
    }
    stemVol.ellipsoid(8, 10.5, 8, 6.2, 3.6, 6.2, podFn, MAT_MATTE);
    stemVol.ellipsoid(8, 11.8, 8, 4.8, 2.6, 4.8, 0);

    const lidVol = new MicroVoxelVolume(15, 8, 15);
    lidVol.ellipsoid(7, 3, 7, 6.0, 3.4, 6.0, podFn, MAT_MATTE);
    lidVol.box(0, 0, 0, 14, 2, 14, 0);
    lidVol.set(7, 7, 7, ms.podB, MAT_MATTE);

    const lambVol = new MicroVoxelVolume(11, 9, 13);
    lambVol.ellipsoid(5, 4, 5.5, 3.8, 3.1, 4.2, ms.wool, MAT_MATTE);
    lambVol.ellipsoid(5, 5.2, 9.2, 2.2, 2.0, 2.4, ms.skin, MAT_MATTE);
    lambVol.box(3, 7, 8, 7, 8, 9, ms.wool, MAT_MATTE);
    lambVol.set(3, 5, 11, 0x1f2937, MAT_MATTE);
    lambVol.set(7, 5, 11, 0x1f2937, MAT_MATTE);

    const earVol = new MicroVoxelVolume(3, 3, 3);
    earVol.box(0, 1, 1, 2, 2, 2, ms.skin, MAT_MATTE);

    return {
      stem: buildPartTemplate(cacheId, 'stem', vs, { x: -8 * vs, y: 0, z: -8 * vs }, stemVol),
      lid: buildPartTemplate(cacheId, 'lid', vs, { x: -7 * vs, y: 0, z: 0 }, lidVol),
      lamb: buildPartTemplate(cacheId, 'lamb', vs, { x: -5 * vs, y: -2 * vs, z: -6 * vs }, lambVol),
      ear: buildPartTemplate(cacheId, 'ear', vs, { x: -1 * vs, y: -1 * vs, z: -1 * vs }, earVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 0;
  const baseHeadY = 10.6 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.stem, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, 0.8 * vs, parts.lamb, mats);
  const earLPivot = makePartPivot('earLPivot', -2.8 * vs, 3.6 * vs, 2.6 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 2.8 * vs, 3.6 * vs, 2.6 * vs, parts.ear, mats);
  headPivot.add(earLPivot, earRPivot);

  const upperLidPivot = makePartPivot('upperLidPivot', 0, 11.2 * vs, -5.2 * vs, parts.lid, mats);
  upperLidPivot.rotation.x = -0.22;
  bodyGroup.add(headPivot, upperLidPivot);
  root.add(bodyGroup);

  return attachStandardRigBindings(
    root,
    cacheId,
    'flora',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      umbilicalStemPivot: bodyGroup,
      headPivot,
      woollyLambPivot: headPivot,
      upperLidPivot,
      podCanopyPivot: upperLidPivot,
      earLPivot,
      earRPivot,
      limbFL: upperLidPivot,
      limbFR: headPivot,
      limbBL: bodyGroup,
      limbBR: bodyGroup,
      baseBodyY,
      baseHeadY,
    },
    boundIsekaiRigAnimator
  );
}

/* 10. crimson_labyrinth_red_dragon (深渊迷宫炎龙) */
function buildCrimsonLabyrinthRedDragonRig(materials, vs = 0.086, variantSeed = 0) {
  const id = 'crimson_labyrinth_red_dragon';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const scaleFn = dither3(ms.scaleA, ms.scaleB, ms.scaleC);

    const bodyVol = new MicroVoxelVolume(15, 13, 22);
    bodyVol.ellipsoid(7, 6.5, 11, 5.8, 4.8, 9.4, scaleFn, MAT_MATTE);
    bodyVol.ellipsoid(7, 4.0, 11.5, 3.8, 2.4, 7.8, ms.belly, MAT_MATTE);
    for (const sz of [3, 6, 9, 12, 15, 18]) {
      bodyVol.box(6, 10, sz, 8, 12, sz + 1, ms.horn, MAT_MATTE);
    }

    // Independent molten furnace chest-core pivot shining between dragon ribs!
    const furnaceVol = new MicroVoxelVolume(9, 6, 13);
    for (const fz of [2, 5, 8, 10]) {
      furnaceVol.box(2, 1, fz, 6, 4, fz, ms.furnace, MAT_EMISSIVE);
    }
    furnaceVol.box(3, 2, 2, 5, 3, 10, 0xfef08a, MAT_EMISSIVE);

    const headVol = new MicroVoxelVolume(13, 13, 15);
    sculptTaperedSegment(headVol, 6, 2, 2, 6, 7, 6, 3.4, 3.2, scaleFn, MAT_MATTE);
    headVol.box(3, 5, 6, 9, 9, 13, scaleFn, MAT_MATTE);
    headVol.set(4, 7, 13, ms.furnace, MAT_EMISSIVE);
    headVol.set(8, 7, 13, ms.furnace, MAT_EMISSIVE);
    headVol.set(3, 8, 8, 0xfef08a, MAT_EMISSIVE);
    headVol.set(9, 8, 8, 0xfef08a, MAT_EMISSIVE);
    sculptTaperedSegment(headVol, 3, 9, 6, 1, 11, 2, 1.2, 0.85, ms.horn, MAT_MATTE);
    sculptTaperedSegment(headVol, 1, 11, 2, 2, 12, 0, 0.85, 0.45, ms.horn, MAT_MATTE);
    sculptTaperedSegment(headVol, 9, 9, 6, 11, 11, 2, 1.2, 0.85, ms.horn, MAT_MATTE);
    sculptTaperedSegment(headVol, 11, 11, 2, 10, 12, 0, 0.85, 0.45, ms.horn, MAT_MATTE);

    const jawVol = new MicroVoxelVolume(7, 4, 9);
    jawVol.box(1, 0, 0, 5, 1, 7, ms.scaleA, MAT_MATTE);
    jawVol.box(2, 1, 2, 4, 2, 6, ms.furnace, MAT_EMISSIVE);
    jawVol.set(1, 2, 6, ms.horn, MAT_MATTE);
    jawVol.set(5, 2, 6, ms.horn, MAT_MATTE);

    const tailBaseVol = new MicroVoxelVolume(7, 7, 11);
    sculptTaperedSegment(tailBaseVol, 3, 3.5, 9, 3, 3.0, 1, 2.8, 1.8, scaleFn, MAT_MATTE);

    const tailTipVol = new MicroVoxelVolume(7, 7, 11);
    sculptTaperedSegment(tailTipVol, 3, 3.0, 9, 3, 2.5, 1, 1.8, 0.9, scaleFn, MAT_MATTE);
    tailTipVol.box(1, 2, 0, 5, 3, 3, ms.horn, MAT_MATTE);

    const wingLData = sculptDragonWingVolume(true, ms.scaleA, MAT_MATTE, ms.memA, ms.memB, ms.horn, ms.furnace);
    const wingRData = sculptDragonWingVolume(false, ms.scaleA, MAT_MATTE, ms.memA, ms.memB, ms.horn, ms.furnace);

    const legVol = new MicroVoxelVolume(7, 11, 8);
    sculptTaperedSegment(legVol, 3, 10, 3, 3, 2, 3.5, 2.2, 1.5, scaleFn, MAT_MATTE);
    legVol.box(1, 0, 2, 5, 1, 6, ms.scaleB, MAT_MATTE);
    legVol.set(1, 0, 7, ms.horn, MAT_MATTE);
    legVol.set(3, 0, 7, ms.horn, MAT_MATTE);
    legVol.set(5, 0, 7, ms.horn, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -5.5 * vs, z: -11 * vs }, bodyVol),
      furnace: buildPartTemplate(cacheId, 'furnace', vs, { x: -4 * vs, y: -2.5 * vs, z: -6 * vs }, furnaceVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -6 * vs, y: -2 * vs, z: -2 * vs }, headVol),
      jaw: buildPartTemplate(cacheId, 'jaw', vs, { x: -3 * vs, y: -1 * vs, z: 0 }, jawVol),
      tailBase: buildPartTemplate(cacheId, 'tailBase', vs, { x: -3 * vs, y: -3.5 * vs, z: -9 * vs }, tailBaseVol),
      tailTip: buildPartTemplate(cacheId, 'tailTip', vs, { x: -3 * vs, y: -3 * vs, z: -9 * vs }, tailTipVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingLData.offset.x * vs, y: wingLData.offset.y * vs, z: wingLData.offset.z * vs }, wingLData.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingRData.offset.x * vs, y: wingRData.offset.y * vs, z: wingRData.offset.z * vs }, wingRData.vol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -3 * vs, y: -10 * vs, z: -3 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyY = 11.2 * vs;
  const legY = 10.0 * vs;
  const headY = 14.0 * vs;
  const headZ = 8.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const furnaceCorePivot = makePartPivot('furnaceCorePivot', 0, -1.6 * vs, 2.2 * vs, parts.furnace, mats);
  bodyGroup.add(furnaceCorePivot);

  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const jawPivot = makePartPivot('jawPivot', 0, 2.2 * vs, 4.2 * vs, parts.jaw, mats);
  headPivot.add(jawPivot);

  const tailPivot = makePartPivot('tailPivot', 0, 0.6 * vs, -9.2 * vs, parts.tailBase, mats);
  const tailTipPivot = makePartPivot('tailTipPivot', 0, -0.4 * vs, -8.2 * vs, parts.tailTip, mats);
  tailPivot.add(tailTipPivot);

  const wingL = makePartPivot('wingL', -4.8 * vs, 3.8 * vs, 2.8 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 4.8 * vs, 3.8 * vs, 2.8 * vs, parts.wingR, mats);
  bodyGroup.add(tailPivot, wingL, wingR);

  const limbFL = makePartPivot('limbFL', -4.8 * vs, legY, 5.2 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 4.8 * vs, legY, 5.2 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -5.0 * vs, legY, -5.2 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 5.0 * vs, legY, -5.2 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      furnaceCorePivot,
      headPivot,
      jawPivot,
      tailPivot,
      tailTipPivot,
      wingL,
      wingR,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      hasWings: true,
      restWingAngle: 0.28,
      restTailPitch: -0.06,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 7.2,
      walkAmp: 0.56,
    },
    boundIsekaiRigAnimator
  );
}

/* 11. dungeon_cleaner_beetle (迷宫清道夫拟态砖甲虫) */
function buildDungeonCleanerBeetleRig(materials, vs = 0.048, variantSeed = 0) {
  const id = 'dungeon_cleaner_beetle';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const stoneFn = dither2(ms.stoneA, ms.stoneB, 138);

    const bodyVol = new MicroVoxelVolume(15, 10, 17);
    bodyVol.box(2, 1, 2, 12, 3, 14, ms.shell, MAT_METAL);
    bodyVol.box(1, 3, 1, 13, 8, 15, stoneFn, MAT_MATTE);
    bodyVol.box(1, 8, 8, 13, 8, 8, ms.mortar, MAT_MATTE);
    bodyVol.box(7, 8, 1, 7, 8, 8, ms.mortar, MAT_MATTE);
    bodyVol.box(2, 8, 2, 5, 9, 5, ms.moss, MAT_MATTE);
    bodyVol.box(10, 8, 10, 12, 9, 13, ms.moss, MAT_MATTE);
    bodyVol.set(5, 2, 15, 0xfbbf24, MAT_EMISSIVE);
    bodyVol.set(9, 2, 15, 0xfbbf24, MAT_EMISSIVE);

    const palpVol = new MicroVoxelVolume(5, 4, 8);
    sculptTaperedSegment(palpVol, 2, 2, 1, 2, 1, 6, 1.0, 1.4, ms.moss, MAT_MATTE);
    palpVol.line(2, 3, 2, 2, 3, 7, 0.55, ms.shell, MAT_METAL);

    const legVol = new MicroVoxelVolume(5, 5, 3);
    sculptTaperedSegment(legVol, 1, 3, 1, 4, 0, 1, 0.85, 0.55, ms.shell, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -1 * vs, z: -8 * vs }, bodyVol),
      palp: buildPartTemplate(cacheId, 'palp', vs, { x: -2 * vs, y: -2 * vs, z: 0 }, palpVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -3 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 2.2 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const clawLPivot = makePartPivot('clawLPivot', -2.6 * vs, 0.8 * vs, 6.8 * vs, parts.palp, mats);
  const clawRPivot = makePartPivot('clawRPivot', 2.6 * vs, 0.8 * vs, 6.8 * vs, parts.palp, mats);
  bodyGroup.add(clawLPivot, clawRPivot);

  const leftLegs = [];
  const rightLegs = [];
  for (let i = 0; i < 3; i++) {
    const lz = (3.5 - i * 3.5) * vs;
    const lL = makePartPivot(`cleanLegL${i}`, -5.8 * vs, 0.4 * vs, lz, parts.leg, mats);
    lL.rotation.y = Math.PI;
    const lR = makePartPivot(`cleanLegR${i}`, 5.8 * vs, 0.4 * vs, lz, parts.leg, mats);
    bodyGroup.add(lL, lR);
    leftLegs.push(lL);
    rightLegs.push(lR);
  }
  root.add(bodyGroup);

  return attachStandardRigBindings(
    root,
    cacheId,
    'crustacean',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      brickCarapacePivot: bodyGroup,
      headPivot: bodyGroup,
      clawLPivot,
      clawRPivot,
      palpLPivot: clawLPivot,
      palpRPivot: clawRPivot,
      leftLegs,
      rightLegs,
      legs: [...leftLegs, ...rightLegs],
      restLegYaws: [-0.2, 0, 0.2],
      limbFL: clawLPivot,
      limbFR: clawRPivot,
      limbBL: leftLegs[2],
      limbBR: rightLegs[2],
      baseBodyY,
    },
    boundIsekaiRigAnimator
  );
}

/* 12. appraisal_grimoire_beholder (异界禁忌魔导书凝视魔) */
function buildAppraisalGrimoireGlassbackRig(materials, vs = 0.048, variantSeed = 0) {
  const id = 'appraisal_grimoire_beholder';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coverFn = dither2(ms.coverA, ms.coverB, 145);

    const spineVol = new MicroVoxelVolume(5, 13, 7);
    spineVol.box(1, 1, 1, 3, 11, 4, coverFn, MAT_MATTE);
    for (const ry of [2, 6, 10]) {
      spineVol.box(1, ry, 1, 3, ry, 4, ms.gold, MAT_METAL);
    }

    const buildPageWing = (isLeft) => {
      const wVol = new MicroVoxelVolume(11, 13, 6);
      const x0 = isLeft ? 1 : 0;
      const x1 = isLeft ? 10 : 9;
      wVol.box(x0, 1, 1, x1, 11, 2, coverFn, MAT_MATTE);
      wVol.box(x0, 1, 1, x1, 1, 2, ms.gold, MAT_METAL);
      wVol.box(x0, 11, 1, x1, 11, 2, ms.gold, MAT_METAL);
      const edgeX = isLeft ? x0 : x1;
      wVol.box(edgeX, 1, 1, edgeX, 11, 2, ms.gold, MAT_METAL);
      wVol.box(x0 + 1, 2, 3, x1 - 1, 10, 4, ms.page, MAT_MATTE);
      for (const py of [4, 6, 8]) {
        wVol.box(x0 + 2, py, 5, x1 - 2, py, 5, py === 6 ? ms.iris : 0x475569, py === 6 ? MAT_EMISSIVE : MAT_MATTE);
      }
      return wVol;
    };

    const buildInnerLeaf = (isLeft) => {
      const leafVol = new MicroVoxelVolume(9, 10, 3);
      const x0 = isLeft ? 1 : 0;
      const x1 = isLeft ? 8 : 7;
      leafVol.box(x0, 1, 1, x1, 8, 1, ms.page, MAT_MATTE);
      leafVol.box(x0 + 1, 4, 2, x1 - 1, 5, 2, ms.iris, MAT_EMISSIVE);
      return leafVol;
    };

    const eyeVol = new MicroVoxelVolume(9, 9, 9);
    eyeVol.ellipsoid(4, 4, 4, 3.2, 3.2, 3.2, 0xf8fafc, MAT_MATTE);
    eyeVol.box(2, 2, 7, 6, 6, 7, ms.iris, MAT_EMISSIVE);
    eyeVol.box(3, 3, 8, 5, 5, 8, ms.pupil, MAT_METAL);
    eyeVol.set(3, 5, 8, 0xffffff, MAT_EMISSIVE);
    for (const [rx, ry] of [[0, 4], [8, 4], [4, 0], [4, 8]]) {
      eyeVol.set(rx, ry, 4, ms.gold, MAT_EMISSIVE);
    }

    const ribbonVol = new MicroVoxelVolume(5, 9, 4);
    sculptTaperedSegment(ribbonVol, 2, 8, 2, 2, 2, 2, 0.85, 0.75, ms.coverA, MAT_MATTE);
    ribbonVol.box(1, 0, 2, 3, 1, 2, ms.gold, MAT_METAL);

    return {
      spine: buildPartTemplate(cacheId, 'spine', vs, { x: -2 * vs, y: -6 * vs, z: -2.5 * vs }, spineVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: -10 * vs, y: -6 * vs, z: -2 * vs }, buildPageWing(true)),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: 0, y: -6 * vs, z: -2 * vs }, buildPageWing(false)),
      innerL: buildPartTemplate(cacheId, 'innerL', vs, { x: -8 * vs, y: -4.5 * vs, z: 0 }, buildInnerLeaf(true)),
      innerR: buildPartTemplate(cacheId, 'innerR', vs, { x: 0, y: -4.5 * vs, z: 0 }, buildInnerLeaf(false)),
      eye: buildPartTemplate(cacheId, 'eye', vs, { x: -4 * vs, y: -4 * vs, z: -4 * vs }, eyeVol),
      ribbon: buildPartTemplate(cacheId, 'ribbon', vs, { x: -2 * vs, y: -8 * vs, z: -2 * vs }, ribbonVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 14.0 * vs;
  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.spine, mats);
  const wingL = makePartPivot('wingL', -1.2 * vs, 0, 0, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 1.2 * vs, 0, 0, parts.wingR, mats);
  const innerPageLPivot = makePartPivot('innerPageLPivot', -1.0 * vs, 0, 1.1 * vs, parts.innerL, mats);
  const innerPageRPivot = makePartPivot('innerPageRPivot', 1.0 * vs, 0, 1.1 * vs, parts.innerR, mats);
  const headPivot = makePartPivot('headPivot', 0, 1.0 * vs, 4.2 * vs, parts.eye, mats);
  const tailPivot = makePartPivot('tailPivot', 0, -5.0 * vs, 0, parts.ribbon, mats);
  bodyGroup.add(wingL, wingR, innerPageLPivot, innerPageRPivot, headPivot, tailPivot);
  root.add(bodyGroup);

  return attachStandardRigBindings(
    root,
    cacheId,
    'beholder',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      spinePivot: bodyGroup,
      headPivot,
      mainEyePivot: headPivot,
      corePivot: headPivot,
      wingL,
      wingR,
      leftPageWingPivot: wingL,
      rightPageWingPivot: wingR,
      innerPageLPivot,
      innerPageRPivot,
      tailPivot,
      ribbonTailPivot: tailPivot,
      limbFL: wingL,
      limbFR: wingR,
      limbBL: tailPivot,
      limbBR: headPivot,
      baseBodyY,
    },
    boundIsekaiRigAnimator
  );
}

/* 13. horned_almiraj_rabbit (异界草原一角兔阿尔米拉奇) */
function buildHornedAlmirajRabbitRig(materials, vs = 0.042, variantSeed = 0) {
  const id = 'horned_almiraj_rabbit';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const furFn = dither2(ms.furA, ms.furB, 150);
    const hornFn = (x, y, z) => (((y + z) & 1) === 0 ? ms.hornA : ms.hornB);

    const bodyVol = new MicroVoxelVolume(9, 8, 12);
    bodyVol.ellipsoid(4, 4, 6, 3.3, 3.0, 4.8, furFn, MAT_MATTE);

    const headVol = new MicroVoxelVolume(9, 12, 13);
    headVol.ellipsoid(4, 3.5, 4.5, 2.8, 2.5, 3.1, furFn, MAT_MATTE);
    headVol.set(4, 3, 8, ms.innerEar, MAT_MATTE);
    headVol.set(2, 4, 6, ms.eye, MAT_EMISSIVE);
    headVol.set(6, 4, 6, ms.eye, MAT_EMISSIVE);
    sculptTaperedSegment(headVol, 4, 5.5, 5.5, 4, 10.8, 11.2, 1.05, 0.42, hornFn, MAT_METAL);

    const earVol = new MicroVoxelVolume(4, 9, 4);
    sculptTaperedSegment(earVol, 2, 0, 2, 2, 7.8, 1.5, 1.15, 0.65, furFn, MAT_MATTE);
    earVol.box(2, 2, 3, 2, 6, 3, ms.innerEar, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(5, 5, 5);
    tailVol.ellipsoid(2, 2, 2, 1.8, 1.8, 1.8, ms.furA, MAT_MATTE);

    const pawVol = new MicroVoxelVolume(4, 6, 5);
    sculptTaperedSegment(pawVol, 2, 5, 2, 2, 1, 2.5, 1.15, 0.9, furFn, MAT_MATTE);
    pawVol.box(1, 0, 2, 3, 1, 4, ms.furA, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3.5 * vs, z: -6 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -2 * vs, z: -3 * vs }, headVol),
      ear: buildPartTemplate(cacheId, 'ear', vs, { x: -2 * vs, y: 0, z: -2 * vs }, earVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -2 * vs }, tailVol),
      paw: buildPartTemplate(cacheId, 'paw', vs, { x: -2 * vs, y: -5 * vs, z: -2 * vs }, pawVol),
    };
  });

  const root = new THREE.Group();
  const bodyY = 5.5 * vs;
  const legY = 4.8 * vs;
  const headY = 7.6 * vs;
  const headZ = 4.5 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
  const earLPivot = makePartPivot('earLPivot', -1.4 * vs, 3.2 * vs, 0.5 * vs, parts.ear, mats);
  const earRPivot = makePartPivot('earRPivot', 1.4 * vs, 3.2 * vs, 0.5 * vs, parts.ear, mats);
  earLPivot.rotation.z = 0.14;
  earRPivot.rotation.z = -0.14;
  headPivot.add(earLPivot, earRPivot);

  const tailPivot = makePartPivot('tailPivot', 0, 1.2 * vs, -5.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const limbFL = makePartPivot('limbFL', -2.0 * vs, legY, 3.2 * vs, parts.paw, mats);
  const limbFR = makePartPivot('limbFR', 2.0 * vs, legY, 3.2 * vs, parts.paw, mats);
  const limbBL = makePartPivot('limbBL', -2.2 * vs, legY, -3.0 * vs, parts.paw, mats);
  const limbBR = makePartPivot('limbBR', 2.2 * vs, legY, -3.0 * vs, parts.paw, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      earLPivot,
      earRPivot,
      tailPivot,
      limbFL,
      limbFR,
      limbBL,
      limbBR,
      baseBodyY: bodyY,
      baseHeadY: headY,
      baseHeadZ: headZ,
      baseFrontLegY: legY,
      walkFreq: 12.0,
      walkAmp: 0.72,
    },
    boundIsekaiRigAnimator
  );
}

/* 14. dungeon_orc_forager (迷宫半兽人采食猎兵) */
function buildDungeonOrcForagerRig(materials, vs = 0.066, variantSeed = 0) {
  const id = 'dungeon_orc_forager';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const skinFn = dither2(ms.skinA, ms.skinB, 142);

    const bodyVol = new MicroVoxelVolume(17, 16, 12);
    bodyVol.box(3, 2, 2, 13, 13, 8, skinFn, MAT_MATTE);
    bodyVol.box(3, 2, 2, 13, 7, 8, ms.leather, MAT_MATTE);
    bodyVol.line(4, 13, 8, 12, 5, 8, 0.85, ms.leather, MAT_MATTE);
    bodyVol.set(8, 8, 9, 0xc29b48, MAT_METAL);

    // Separate dorsal bulging burlap spice & mushroom sack pivot!
    const sackVol = new MicroVoxelVolume(13, 13, 8);
    sackVol.ellipsoid(6, 6.2, 4, 4.8, 5.0, 3.0, ms.sack, MAT_MATTE);
    sackVol.box(4, 11, 3, 8, 12, 5, 0x8c3b2b, MAT_MATTE);

    const headVol = new MicroVoxelVolume(11, 11, 11);
    headVol.ellipsoid(5, 5, 5, 3.8, 3.8, 3.8, skinFn, MAT_MATTE);
    headVol.box(3, 3, 8, 7, 5, 10, ms.skinA, MAT_MATTE);
    headVol.box(3, 2, 9, 3, 4, 10, 0xf5ebd6, MAT_MATTE);
    headVol.box(7, 2, 9, 7, 4, 10, 0xf5ebd6, MAT_MATTE);
    headVol.box(2, 7, 2, 8, 8, 8, ms.leather, MAT_MATTE);
    headVol.set(3, 6, 8, 0xf59e0b, MAT_EMISSIVE);
    headVol.set(7, 6, 8, 0xf59e0b, MAT_EMISSIVE);

    const armLVol = new MicroVoxelVolume(11, 16, 12);
    sculptTaperedSegment(armLVol, 7, 14, 5, 6, 5, 6, 2.1, 1.7, skinFn, MAT_MATTE);
    armLVol.ellipsoid(2.5, 7.5, 6.5, 1.4, 5.2, 5.0, ms.wood, MAT_MATTE);
    armLVol.box(1, 6, 5, 2, 9, 8, ms.steel, MAT_METAL);

    const armRVol = new MicroVoxelVolume(9, 18, 16);
    sculptTaperedSegment(armRVol, 2, 14, 4, 3, 5, 6, 2.1, 1.7, skinFn, MAT_MATTE);
    armRVol.box(3, 5, 6, 3, 6, 9, ms.wood, MAT_MATTE);
    armRVol.box(3, 4, 10, 3, 10, 15, ms.steel, MAT_METAL);
    armRVol.box(3, 4, 10, 3, 4, 15, 0xdbe4eb, MAT_METAL);
    armRVol.set(3, 9, 14, 0);

    const legVol = new MicroVoxelVolume(6, 12, 8);
    sculptTaperedSegment(legVol, 3, 11, 3, 3, 2, 3, 2.1, 1.6, ms.leather, MAT_MATTE);
    legVol.box(1, 0, 2, 4, 2, 6, 0x3b2618, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -8 * vs, y: -2 * vs, z: -5 * vs }, bodyVol),
      sack: buildPartTemplate(cacheId, 'sack', vs, { x: -6 * vs, y: -5 * vs, z: -4 * vs }, sackVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -1 * vs, z: -5 * vs }, headVol),
      armL: buildPartTemplate(cacheId, 'armL', vs, { x: -8 * vs, y: -14 * vs, z: -5 * vs }, armLVol),
      armR: buildPartTemplate(cacheId, 'armR', vs, { x: -2 * vs, y: -14 * vs, z: -4 * vs }, armRVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -3 * vs, y: -11 * vs, z: -3 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 12.0 * vs;
  const baseHeadY = 24.5 * vs;
  const baseArmY = 23.2 * vs;
  const baseLegY = 11.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const spiceSackPivot = makePartPivot('spiceSackPivot', 0, 6.2 * vs, -4.4 * vs, parts.sack, mats);
  bodyGroup.add(spiceSackPivot);

  const headPivot = makePartPivot('headPivot', 0, baseHeadY, 1.0 * vs, parts.head, mats);
  const leftArmPivot = makePartPivot('leftArmPivot', -6.2 * vs, baseArmY, 0.5 * vs, parts.armL, mats);
  const rightArmPivot = makePartPivot('rightArmPivot', 6.2 * vs, baseArmY, 0.5 * vs, parts.armR, mats);
  const leftLegPivot = makePartPivot('leftLegPivot', -2.8 * vs, baseLegY, 0.5 * vs, parts.leg, mats);
  const rightLegPivot = makePartPivot('rightLegPivot', 2.8 * vs, baseLegY, 0.5 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'biped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      spiceSackPivot,
      headPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      limbFL: leftArmPivot,
      limbFR: rightArmPivot,
      limbBL: leftLegPivot,
      limbBR: rightLegPivot,
      baseBodyY,
      baseHeadY,
      baseArmY,
      baseLegY,
      walkFreq: 7.8,
      walkAmp: 0.60,
    },
    boundIsekaiRigAnimator
  );
}

/* 15. kobold_trapwright (迷宫狗头人机关匠) */
function buildKoboldTrapwrightRig(materials, vs = 0.052, variantSeed = 0) {
  const id = 'kobold_trapwright';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const furFn = dither2(ms.furA, ms.furB, 142);

    const bodyVol = new MicroVoxelVolume(13, 14, 14);
    bodyVol.box(3, 2, 5, 9, 12, 10, ms.vest, MAT_MATTE);
    bodyVol.ellipsoid(6, 8, 3, 3.8, 3.8, 1.2, ms.iron, MAT_METAL);
    for (const ty of [5, 7, 9, 11]) {
      bodyVol.set(3, ty, 2, 0xdbe4eb, MAT_METAL);
      bodyVol.set(9, ty, 2, 0xdbe4eb, MAT_METAL);
    }
    bodyVol.box(5, 7, 1, 7, 9, 2, 0xb89248, MAT_METAL);

    const headVol = new MicroVoxelVolume(11, 13, 13);
    headVol.ellipsoid(5, 5, 5, 3.3, 3.1, 3.4, furFn, MAT_MATTE);
    sculptTaperedSegment(headVol, 5, 4.2, 7.5, 5, 3.8, 11.5, 2.0, 1.1, ms.muzzle, MAT_MATTE);
    headVol.set(5, 4, 12, 0x111827, MAT_MATTE);
    sculptTaperedSegment(headVol, 2, 7, 4, 1, 12, 3, 1.2, 0.5, furFn, MAT_MATTE);
    sculptTaperedSegment(headVol, 8, 7, 4, 9, 12, 3, 1.2, 0.5, furFn, MAT_MATTE);
    headVol.box(2, 6, 7, 8, 7, 8, 0xb89248, MAT_METAL);
    headVol.set(3, 5, 8, ms.lamp, MAT_EMISSIVE);
    headVol.set(7, 5, 8, ms.lamp, MAT_EMISSIVE);

    const armLVol = new MicroVoxelVolume(7, 11, 11);
    sculptTaperedSegment(armLVol, 4, 9, 3, 3, 3, 7, 1.4, 1.1, furFn, MAT_MATTE);

    // Independent swinging brass oil lantern pivot!
    const lanternVol = new MicroVoxelVolume(5, 7, 5);
    lanternVol.box(1, 0, 1, 3, 5, 3, 0xb89248, MAT_METAL);
    lanternVol.box(1, 1, 2, 3, 4, 2, ms.lamp, MAT_EMISSIVE);
    lanternVol.set(2, 6, 2, 0xb89248, MAT_METAL);

    const armRVol = new MicroVoxelVolume(7, 16, 13);
    sculptTaperedSegment(armRVol, 2, 13, 3, 3, 7, 7, 1.4, 1.1, furFn, MAT_MATTE);
    armRVol.box(3, 5, 7, 3, 13, 8, ms.iron, MAT_METAL);
    armRVol.box(3, 13, 6, 3, 14, 11, ms.iron, MAT_METAL);

    const tailVol = new MicroVoxelVolume(5, 6, 10);
    sculptTaperedSegment(tailVol, 2, 3, 8, 2, 5, 1, 1.2, 0.7, furFn, MAT_MATTE);

    const legVol = new MicroVoxelVolume(5, 10, 7);
    sculptTaperedSegment(legVol, 2, 9, 3, 2, 2, 2, 1.4, 1.0, furFn, MAT_MATTE);
    legVol.box(1, 0, 2, 3, 1, 5, ms.furB, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -2 * vs, z: -7 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -1 * vs, z: -4 * vs }, headVol),
      armL: buildPartTemplate(cacheId, 'armL', vs, { x: -4 * vs, y: -9 * vs, z: -3 * vs }, armLVol),
      lantern: buildPartTemplate(cacheId, 'lantern', vs, { x: -2 * vs, y: -6 * vs, z: -2 * vs }, lanternVol),
      armR: buildPartTemplate(cacheId, 'armR', vs, { x: -2 * vs, y: -13 * vs, z: -3 * vs }, armRVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -3 * vs, z: -8 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -9 * vs, z: -3 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 10.2 * vs;
  const baseHeadY = 21.0 * vs;
  const baseArmY = 19.8 * vs;
  const baseLegY = 9.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, 1.2 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 1.0 * vs, -2.5 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const leftArmPivot = makePartPivot('leftArmPivot', -4.2 * vs, baseArmY, 0.5 * vs, parts.armL, mats);
  const lanternPivot = makePartPivot('lanternPivot', -1.0 * vs, -6.0 * vs, 4.2 * vs, parts.lantern, mats);
  leftArmPivot.add(lanternPivot);

  const rightArmPivot = makePartPivot('rightArmPivot', 4.2 * vs, baseArmY, 0.5 * vs, parts.armR, mats);
  const leftLegPivot = makePartPivot('leftLegPivot', -2.1 * vs, baseLegY, 0.5 * vs, parts.leg, mats);
  const rightLegPivot = makePartPivot('rightLegPivot', 2.1 * vs, baseLegY, 0.5 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'biped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      leftArmPivot,
      lanternPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      limbFL: leftArmPivot,
      limbFR: rightArmPivot,
      limbBL: leftLegPivot,
      limbBR: rightLegPivot,
      baseBodyY,
      baseHeadY,
      baseArmY,
      baseLegY,
      walkFreq: 10.2,
      walkAmp: 0.68,
    },
    boundIsekaiRigAnimator
  );
}

/* 16. harpy_cliff_songstress (断崖歌姬鹰身女妖) */
function buildHarpyCliffSongstressRig(materials, vs = 0.060, variantSeed = 0) {
  const id = 'harpy_cliff_songstress';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const plumeFn = dither2(ms.plumeA, ms.plumeB, 138);

    const bodyVol = new MicroVoxelVolume(11, 14, 10);
    bodyVol.ellipsoid(5, 7, 5, 3.6, 5.2, 3.2, plumeFn, MAT_MATTE);
    bodyVol.box(3, 9, 6, 7, 12, 8, ms.skin, MAT_MATTE);
    bodyVol.box(3, 7, 6, 7, 9, 8, ms.crest, MAT_METAL);

    const headVol = new MicroVoxelVolume(11, 12, 11);
    headVol.ellipsoid(5, 5, 5, 3.2, 3.3, 3.3, ms.skin, MAT_MATTE);
    headVol.ellipsoid(5, 6.2, 4.2, 3.5, 3.3, 3.4, ms.plumeA, MAT_MATTE);
    headVol.box(3, 7, 8, 7, 8, 8, ms.crest, MAT_METAL);
    sculptTaperedSegment(headVol, 2, 6, 5, 0, 11, 1, 1.0, 0.5, ms.plumeTip, MAT_MATTE);
    sculptTaperedSegment(headVol, 8, 6, 5, 10, 11, 1, 1.0, 0.5, ms.plumeTip, MAT_MATTE);
    headVol.set(3, 5, 8, 0x38bdf8, MAT_EMISSIVE);
    headVol.set(7, 5, 8, 0x38bdf8, MAT_EMISSIVE);

    const wingL = sculptFeatheredWingVolume(true, 16, 9, 11, ms.plumeA, ms.plumeB, ms.plumeTip);
    const wingR = sculptFeatheredWingVolume(false, 16, 9, 11, ms.plumeA, ms.plumeB, ms.plumeTip);

    const tailVol = new MicroVoxelVolume(9, 4, 10);
    sculptTaperedSegment(tailVol, 4, 2, 9, 4, 1, 1, 2.8, 3.8, plumeFn, MAT_MATTE);

    const legVol = new MicroVoxelVolume(6, 13, 8);
    sculptTaperedSegment(legVol, 3, 12, 3, 3, 6, 3, 1.9, 1.3, plumeFn, MAT_MATTE);
    sculptTaperedSegment(legVol, 3, 6, 3, 3, 1, 3.5, 1.0, 0.85, ms.talon, MAT_MATTE);
    legVol.box(1, 0, 2, 5, 1, 6, ms.talon, MAT_METAL);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -3 * vs, z: -5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -1 * vs, z: -5 * vs }, headVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wingL.offset.x * vs, y: wingL.offset.y * vs, z: wingL.offset.z * vs }, wingL.vol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wingR.offset.x * vs, y: wingR.offset.y * vs, z: wingR.offset.z * vs }, wingR.vol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -4 * vs, y: -2 * vs, z: -9 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -3 * vs, y: -12 * vs, z: -3 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 14.0 * vs;
  const baseHeadY = 24.5 * vs;
  const baseArmY = 22.8 * vs;
  const baseLegY = 12.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, 0.4 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, -1.0 * vs, -3.2 * vs, parts.tail, mats);
  bodyGroup.add(tailPivot);

  const wingL = makePartPivot('leftArmPivot', -4.2 * vs, baseArmY, 0, parts.wingL, mats);
  const wingR = makePartPivot('rightArmPivot', 4.2 * vs, baseArmY, 0, parts.wingR, mats);
  const leftLegPivot = makePartPivot('leftLegPivot', -2.3 * vs, baseLegY, 0, parts.leg, mats);
  const rightLegPivot = makePartPivot('rightLegPivot', 2.3 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, wingL, wingR, leftLegPivot, rightLegPivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'biped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      tailPivot,
      wingL,
      wingR,
      leftArmPivot: wingL,
      rightArmPivot: wingR,
      leftLegPivot,
      rightLegPivot,
      limbFL: wingL,
      limbFR: wingR,
      limbBL: leftLegPivot,
      limbBR: rightLegPivot,
      baseBodyY,
      baseHeadY,
      baseArmY,
      baseLegY,
      walkFreq: 8.4,
      walkAmp: 0.62,
    },
    boundIsekaiRigAnimator
  );
}

/* 17. dryad_blossom_spirit (古树花灵树精) */
function buildDryadBlossomSpiritRig(materials, vs = 0.058, variantSeed = 0) {
  const id = 'dryad_blossom_spirit';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const birchFn = (x, y, z) => ((y % 4 === 0 && ((x + z) & 1) === 0) ? ms.barkB : ms.barkA);
    const blossomFn = dither2(ms.blossomA, ms.blossomB, 138);

    const bodyVol = new MicroVoxelVolume(13, 16, 11);
    sculptTaperedSegment(bodyVol, 6, 1, 5, 6, 8, 5, 4.6, 2.8, ms.leaf, MAT_MATTE);
    sculptTaperedSegment(bodyVol, 6, 8, 5, 6, 14, 5, 2.6, 3.2, birchFn, MAT_MATTE);
    bodyVol.box(4, 10, 7, 8, 13, 8, ms.leaf, MAT_MATTE);
    bodyVol.set(6, 12, 8, ms.glow, MAT_EMISSIVE);

    const headVol = new MicroVoxelVolume(11, 10, 11);
    headVol.ellipsoid(5, 4.5, 5.5, 3.0, 3.2, 3.1, birchFn, MAT_MATTE);
    headVol.set(3, 5, 8, ms.glow, MAT_EMISSIVE);
    headVol.set(7, 5, 8, ms.glow, MAT_EMISSIVE);

    // Independent blooming antler flower-crown pivot!
    const crownVol = new MicroVoxelVolume(19, 11, 11);
    sculptTaperedSegment(crownVol, 7, 1, 5, 2, 7, 4, 1.0, 0.55, ms.woodHorn, MAT_MATTE);
    sculptTaperedSegment(crownVol, 4, 4, 5, 5, 8, 6, 0.8, 0.45, ms.woodHorn, MAT_MATTE);
    sculptTaperedSegment(crownVol, 11, 1, 5, 16, 7, 4, 1.0, 0.55, ms.woodHorn, MAT_MATTE);
    sculptTaperedSegment(crownVol, 14, 4, 5, 13, 8, 6, 0.8, 0.45, ms.woodHorn, MAT_MATTE);
    for (const [bx, by, bz] of [[2, 7, 4], [5, 8, 6], [16, 7, 4], [13, 8, 6], [9, 2, 6]]) {
      crownVol.ellipsoid(bx, by, bz, 1.8, 1.5, 1.8, blossomFn, MAT_MATTE);
      crownVol.set(bx, by + 1, bz + 1, ms.glow, MAT_EMISSIVE);
    }

    const armVol = new MicroVoxelVolume(5, 13, 6);
    sculptTaperedSegment(armVol, 2, 12, 2, 2, 1, 3.5, 1.2, 0.8, birchFn, MAT_MATTE);
    armVol.box(1, 7, 2, 3, 9, 3, ms.leaf, MAT_MATTE);
    armVol.set(2, 2, 4, ms.blossomA, MAT_MATTE);

    const legVol = new MicroVoxelVolume(5, 12, 6);
    sculptTaperedSegment(legVol, 2, 11, 2, 2, 0, 3, 1.5, 0.9, birchFn, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -2 * vs, z: -5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -1 * vs, z: -5 * vs }, headVol),
      crown: buildPartTemplate(cacheId, 'crown', vs, { x: -9 * vs, y: 0, z: -5 * vs }, crownVol),
      arm: buildPartTemplate(cacheId, 'arm', vs, { x: -2 * vs, y: -12 * vs, z: -2 * vs }, armVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -11 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 12.5 * vs;
  const baseHeadY = 25.5 * vs;
  const baseArmY = 24.0 * vs;
  const baseLegY = 11.2 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, 0, parts.head, mats);
  const blossomCrownPivot = makePartPivot('blossomCrownPivot', 0, 6.0 * vs, 0, parts.crown, mats);
  headPivot.add(blossomCrownPivot);

  const leftArmPivot = makePartPivot('leftArmPivot', -4.2 * vs, baseArmY, 0, parts.arm, mats);
  const rightArmPivot = makePartPivot('rightArmPivot', 4.2 * vs, baseArmY, 0, parts.arm, mats);
  const leftLegPivot = makePartPivot('leftLegPivot', -2.0 * vs, baseLegY, 0, parts.leg, mats);
  const rightLegPivot = makePartPivot('rightLegPivot', 2.0 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'biped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      blossomCrownPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      limbFL: leftArmPivot,
      limbFR: rightArmPivot,
      limbBL: leftLegPivot,
      limbBR: rightLegPivot,
      baseBodyY,
      baseHeadY,
      baseArmY,
      baseLegY,
      walkFreq: 6.8,
      walkAmp: 0.48,
    },
    boundIsekaiRigAnimator
  );
}

/* 18. demon_general_dullahan (魔王军第七干部 - 无头骑士杜拉汉) */
function buildDemonGeneralDullahanRig(materials, vs = 0.076, variantSeed = 0) {
  const id = 'demon_general_dullahan';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const armorFn = (x, y, z) => (((x + y * 2 + z) % 7 === 0) ? ms.goldCrack : (((y + z) & 1) === 0 ? ms.armorA : ms.armorB));

    const bodyVol = new MicroVoxelVolume(17, 16, 12);
    bodyVol.box(3, 1, 3, 13, 13, 8, armorFn, MAT_METAL);
    bodyVol.box(1, 11, 2, 4, 15, 9, ms.goldCrack, MAT_METAL);
    bodyVol.box(12, 11, 2, 15, 15, 9, ms.goldCrack, MAT_METAL);
    bodyVol.line(5, 4, 9, 11, 12, 9, 0.75, ms.goldCrack, MAT_METAL);
    bodyVol.box(6, 13, 4, 10, 14, 7, ms.armorB, MAT_METAL);

    const capeVol = new MicroVoxelVolume(15, 17, 5);
    for (let y = 1; y <= 15; y++) {
      for (let x = 2; x <= 12; x++) {
        if (y <= 3 && ((x + y) & 1) === 1) continue;
        capeVol.set(x, y, 2 + Math.round(Math.sin(x * 0.8) * 0.6), y === 2 ? ms.goldCrack : ms.cape, MAT_MATTE);
      }
    }

    const armLVol = new MicroVoxelVolume(11, 13, 11);
    armLVol.box(5, 8, 3, 9, 12, 7, armorFn, MAT_METAL);
    sculptTaperedSegment(armLVol, 7, 8, 5, 6, 2, 9, 1.8, 1.5, armorFn, MAT_METAL);

    // Independent severed knight helmet pivot cradled in left gauntlet!
    const helmVol = new MicroVoxelVolume(11, 11, 10);
    helmVol.box(2, 1, 1, 8, 7, 7, armorFn, MAT_METAL);
    helmVol.box(3, 7, 2, 7, 8, 6, ms.goldCrack, MAT_METAL);
    helmVol.line(2, 7, 3, 0, 10, 1, 0.8, ms.goldCrack, MAT_METAL);
    helmVol.line(8, 7, 3, 10, 10, 1, 0.8, ms.goldCrack, MAT_METAL);
    helmVol.box(3, 4, 7, 7, 5, 8, ms.flame, MAT_EMISSIVE);

    // Independent flickering soul-flame plume erupting from the held severed helm!
    const soulFlameVol = new MicroVoxelVolume(7, 8, 7);
    sculptTaperedSegment(soulFlameVol, 3, 0, 3, 3, 6.5, 2.5, 2.0, 0.55, ms.flame, MAT_EMISSIVE);
    soulFlameVol.set(3, 3, 4, 0xffffff, MAT_EMISSIVE);

    const armRVol = new MicroVoxelVolume(9, 28, 19);
    armRVol.box(1, 12, 3, 5, 16, 7, armorFn, MAT_METAL);
    sculptTaperedSegment(armRVol, 3, 12, 5, 3, 6, 8, 1.8, 1.5, armorFn, MAT_METAL);
    armRVol.box(3, 5, 8, 3, 7, 11, ms.goldCrack, MAT_METAL);
    armRVol.box(1, 8, 10, 5, 9, 11, ms.bone, MAT_MATTE);
    sculptTaperedSegment(armRVol, 3, 9, 11, 3, 26, 17, 1.35, 0.6, ms.bone, MAT_MATTE);
    for (let v = 11; v <= 23; v += 3) {
      const vz = 11 + Math.round(((v - 9) / 17) * 6);
      armRVol.box(2, v, vz - 1, 4, v, vz + 1, ms.bone, MAT_MATTE);
      armRVol.set(3, v, vz, ms.flame, MAT_EMISSIVE);
    }

    const legVol = new MicroVoxelVolume(7, 14, 9);
    legVol.box(1, 1, 2, 5, 13, 6, armorFn, MAT_METAL);
    legVol.box(1, 0, 2, 5, 2, 8, ms.goldCrack, MAT_METAL);

    const neckFlameVol = new MicroVoxelVolume(5, 7, 5);
    sculptTaperedSegment(neckFlameVol, 2, 0, 2, 2, 5.5, 2, 1.7, 0.55, ms.flame, MAT_EMISSIVE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -8.5 * vs, y: -2 * vs, z: -6 * vs }, bodyVol),
      cape: buildPartTemplate(cacheId, 'cape', vs, { x: -7.5 * vs, y: -15 * vs, z: -2 * vs }, capeVol),
      neckFlame: buildPartTemplate(cacheId, 'neckFlame', vs, { x: -2 * vs, y: 0, z: -2 * vs }, neckFlameVol),
      armL: buildPartTemplate(cacheId, 'armL', vs, { x: -8 * vs, y: -10 * vs, z: -5 * vs }, armLVol),
      helm: buildPartTemplate(cacheId, 'helm', vs, { x: -5 * vs, y: -3 * vs, z: -3 * vs }, helmVol),
      soulFlame: buildPartTemplate(cacheId, 'soulFlame', vs, { x: -3 * vs, y: 0, z: -3 * vs }, soulFlameVol),
      armR: buildPartTemplate(cacheId, 'armR', vs, { x: -2 * vs, y: -14 * vs, z: -5 * vs }, armRVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -3 * vs, y: -13 * vs, z: -4 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const baseBodyY = 14.0 * vs;
  const baseHeadY = 26.5 * vs;
  const baseArmY = 26.0 * vs;
  const baseLegY = 13.0 * vs;

  const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
  const capePivot = makePartPivot('capePivot', 0, 12.0 * vs, -3.2 * vs, parts.cape, mats);
  bodyGroup.add(capePivot);
  const headPivot = makePartPivot('headPivot', 0, baseHeadY, 0, parts.neckFlame, mats);

  const leftArmPivot = makePartPivot('leftArmPivot', -7.2 * vs, baseArmY, 0.5 * vs, parts.armL, mats);
  leftArmPivot.rotation.x = -0.68;
  const heldHelmPivot = makePartPivot('heldHelmPivot', -1.8 * vs, -7.8 * vs, 5.2 * vs, parts.helm, mats);
  const soulFlamePivot = makePartPivot('soulFlamePivot', 0, 5.2 * vs, 0.8 * vs, parts.soulFlame, mats);
  heldHelmPivot.add(soulFlamePivot);
  leftArmPivot.add(heldHelmPivot);

  const rightArmPivot = makePartPivot('rightArmPivot', 7.2 * vs, baseArmY, 0.5 * vs, parts.armR, mats);
  const leftLegPivot = makePartPivot('leftLegPivot', -3.1 * vs, baseLegY, 0, parts.leg, mats);
  const rightLegPivot = makePartPivot('rightLegPivot', 3.1 * vs, baseLegY, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'biped',
    vs,
    variantSeed,
    {
      geneticPhenotype: pheno,
      rootRef: root,
      bodyGroup,
      headPivot,
      neckFlamePivot: headPivot,
      capePivot,
      leftArmPivot,
      heldHelmPivot,
      soulFlamePivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      limbFL: leftArmPivot,
      limbFR: rightArmPivot,
      limbBL: leftLegPivot,
      limbBR: rightLegPivot,
      baseBodyY,
      baseHeadY,
      baseArmY,
      baseLegY,
      walkFreq: 6.6,
      walkAmp: 0.54,
    },
    boundIsekaiRigAnimator
  );
}
/* ============================================================================
 * V19 WAVE-2 (R2-04): 24 PLAIN-NAMED 5-TIER FOUNDATIONAL NATURAL FAUNA SCULPTS
 * 100% Stepped Micro-Voxel BufferGeometry — 0 Smooth Primitives, 0 Emoji.
 * ========================================================================== */

function resetRigPivotsToRest(rig) {
  const pivots = rig?.rigPivots || {};
  for (const pv of Object.values(pivots)) {
    const list = Array.isArray(pv) ? pv : [pv];
    for (const item of list) {
      if (!item || !item.isObject3D) continue;
      if (item.userData.restPos) {
        item.position.set(item.userData.restPos.x, item.userData.restPos.y, item.userData.restPos.z);
      }
      if (item.userData.restRot) {
        item.rotation.set(item.userData.restRot.x, item.userData.restRot.y, item.userData.restRot.z);
      }
      if (item.userData.restScale) {
        item.scale.set(item.userData.restScale.x, item.userData.restScale.y, item.userData.restScale.z);
      }
      if (item.name === 'spoutPivot') {
        item.visible = false;
      }
    }
  }
}

export function animateFiveTierNaturalFaunaRig(group, rawState = 'idle', elapsed = 0, _dt = 0.016) {
  if (!group || !group.userData?.rig) return;
  const rig = group.userData.rig;
  resetRigPivotsToRest(rig);

  const t = safeFinite(elapsed, 0) + safeFinite(rig.animPhase, 0);
  const vs = safeFinite(rig.voxelSize, 0.04);
  const st = String(rawState || 'idle').trim().toLowerCase();
  const body = rig.bodyGroup;
  const head = rig.headPivot;
  const tail = rig.tailPivot;
  const wingL = rig.wingL;
  const wingR = rig.wingR;
  const fl = rig.limbFL;
  const fr = rig.limbFR;
  const bl = rig.limbBL;
  const br = rig.limbBR;

  if (st === 'dead') {
    if (body) {
      body.rotation.z = 1.42;
      body.position.y = Math.max(vs * 1.5, (body.userData.restPos?.y || 0) * 0.35);
    }
    group.updateMatrixWorld(true);
    return;
  }

  // Tier 1: Tiny Critter Specialized Poses
  if (st === 'tiny_perch_peck' || st === 'chicken_scratch_peck') {
    const peckPulse = Math.max(0, Math.sin(t * 9.5));
    if (head) head.rotation.x = 0.55 * peckPulse;
    if (body) body.rotation.x = 0.22 * peckPulse;
    if (tail) tail.rotation.x = -0.25 * peckPulse;
    if (st === 'chicken_scratch_peck' && fl && fr) {
      const scr = Math.sin(t * 14.0) * 0.45;
      fl.rotation.x = scr;
      fr.rotation.x = -scr;
    }
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'tiny_startled_fly_treetop' || st === 'wing_flap_ascend' || st === 'soar' || st === 'fly') {
    const fast = st === 'tiny_startled_fly_treetop' || st === 'wing_flap_ascend';
    const flapFreq = fast ? 24.0 : 9.0;
    const flapAmp = fast ? 0.85 : 0.48;
    const flap = Math.sin(t * flapFreq) * flapAmp;
    if (wingL) wingL.rotation.z = flap;
    if (wingR) wingR.rotation.z = -flap;
    if (body) {
      body.rotation.x = fast ? -0.28 : -0.06;
      body.position.y = (body.userData.restPos?.y || 0) + Math.cos(t * flapFreq) * vs * 0.8;
    }
    if (tail) tail.rotation.x = 0.14 * Math.sin(t * 6.0);
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'tiny_treetop_perch') {
    if (head) head.rotation.y = Math.sin(t * 2.8) * 0.42;
    if (tail) tail.rotation.x = Math.sin(t * 3.5) * 0.12;
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'squirrel_hold_pinecone') {
    if (body) body.rotation.x = -0.58;
    if (head) head.rotation.x = 0.34 + Math.sin(t * 16.0) * 0.10;
    if (fl) fl.rotation.x = -0.95 + Math.sin(t * 16.0) * 0.12;
    if (fr) fr.rotation.x = -0.95 - Math.sin(t * 16.0) * 0.12;
    if (tail) tail.rotation.x = 0.42 + Math.sin(t * 4.5) * 0.12;
    if (rig.pineconePivot) rig.pineconePivot.visible = true;
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'squirrel_climb_trunk') {
    const scr = Math.sin(t * 18.0) * 0.65;
    if (body) body.rotation.x = -1.25;
    if (head) head.rotation.x = -0.35;
    if (fl) fl.rotation.x = scr;
    if (fr) fr.rotation.x = -scr;
    if (bl) bl.rotation.x = -scr;
    if (br) br.rotation.x = scr;
    if (tail) tail.rotation.x = -0.45 + Math.sin(t * 10.0) * 0.18;
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'frog_shore_hop' || st === 'frog_plop_shallow_dive' || st === 'hop') {
    const hopFreq = st === 'frog_plop_shallow_dive' ? 10.5 : 6.4;
    const arc = Math.max(0, Math.sin(t * hopFreq));
    if (body) {
      body.position.y = (body.userData.restPos?.y || 0) + arc * vs * 3.2;
      body.rotation.x = st === 'frog_plop_shallow_dive' ? 0.38 : -arc * 0.32;
    }
    if (head) {
      head.position.y = (head.userData.restPos?.y || 0) + arc * vs * 3.2;
    }
    if (bl) bl.rotation.x = arc * 0.85;
    if (br) br.rotation.x = arc * 0.85;
    if (fl) fl.rotation.x = -arc * 0.45;
    if (fr) fr.rotation.x = -arc * 0.45;
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'crab_sideways_scuttle' || st === 'crab_walk') {
    const sc = Math.sin(t * 16.0) * 0.36;
    if (body) body.rotation.z = Math.sin(t * 8.0) * 0.08;
    if (fl) fl.rotation.z = sc;
    if (fr) fr.rotation.z = -sc;
    if (bl) bl.rotation.z = -sc;
    if (br) br.rotation.z = sc;
    if (rig.clawLPivot) rig.clawLPivot.rotation.y = 0.22 + Math.sin(t * 9.0) * 0.16;
    if (rig.clawRPivot) rig.clawRPivot.rotation.y = -0.22 - Math.sin(t * 9.0) * 0.16;
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'crab_sand_burrow') {
    const sink = 0.55 + 0.15 * Math.sin(t * 8.0);
    if (body) {
      body.position.y = Math.max(vs * 0.5, (body.userData.restPos?.y || 0) * (1.0 - sink));
      body.rotation.z = Math.sin(t * 14.0) * 0.12;
    }
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'hedgehog_curl_ball') {
    if (body) {
      body.position.y = Math.max(vs * 2.2, (body.userData.restPos?.y || 0) * 0.72);
      body.rotation.x = 0.48;
      body.scale.set(1.06, 1.08, 0.82);
    }
    if (head) {
      head.position.y = Math.max(vs * 1.4, (head.userData.restPos?.y || 0) * 0.45);
      head.rotation.x = 0.95;
    }
    if (fl) fl.scale.set(0.5, 0.4, 0.5);
    if (fr) fr.scale.set(0.5, 0.4, 0.5);
    if (bl) bl.scale.set(0.5, 0.4, 0.5);
    if (br) br.scale.set(0.5, 0.4, 0.5);
    group.updateMatrixWorld(true);
    return;
  }

  // Tier 2: Duck upend dabble
  if (st === 'duck_upend_dabble' || st === 'swim_dabble') {
    const dip = 0.75 + 0.18 * Math.sin(t * 5.0);
    if (body) {
      body.rotation.x = dip * 1.12;
      body.position.y = (body.userData.restPos?.y || 0) - vs * 1.4;
    }
    if (head) {
      head.rotation.x = 0.65;
      head.position.y = (head.userData.restPos?.y || 0) - vs * 3.5;
    }
    if (tail) tail.rotation.x = -0.35 + Math.sin(t * 11.0) * 0.16;
    if (bl) bl.rotation.x = Math.sin(t * 14.0) * 0.55;
    if (br) br.rotation.x = -Math.sin(t * 14.0) * 0.55;
    group.updateMatrixWorld(true);
    return;
  }

  // Tier 3: Herd alert & Wolf fan flank / howl
  if (st === 'herd_ears_up_alert' || st === 'alert' || st === 'graze_lookout') {
    if (head) {
      head.position.y = (head.userData.restPos?.y || 0) + vs * 1.1;
      head.rotation.x = -0.22;
      head.rotation.y = Math.sin(t * 4.2) * 0.25;
    }
    if (rig.earLPivot) rig.earLPivot.rotation.z = 0.28;
    if (rig.earRPivot) rig.earRPivot.rotation.z = -0.28;
    if (tail) tail.rotation.x = 0.32;
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'wolf_pack_howl') {
    if (body) body.rotation.x = -0.22;
    if (head) {
      head.position.y = (head.userData.restPos?.y || 0) + vs * 1.4;
      head.rotation.x = -0.78 + Math.sin(t * 3.5) * 0.06;
    }
    if (tail) tail.rotation.x = -0.24;
    group.updateMatrixWorld(true);
    return;
  }

  // Tier 4: Brown bear stream fish-swipe, tree back-scratch, standing warning growl; Farm ox lying cud rumination
  if (st === 'bear_stream_swipe_fish') {
    const swipe = Math.sin(t * 6.5);
    if (body) body.rotation.x = 0.16;
    if (head) {
      head.rotation.x = 0.36;
      head.rotation.y = swipe * 0.18;
    }
    if (fr) {
      fr.rotation.x = -0.75 + swipe * 0.65;
      fr.rotation.z = -0.25 * Math.max(0, swipe);
    }
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'bear_tree_back_scratch') {
    const rub = Math.sin(t * 5.2);
    if (body) {
      body.rotation.x = -0.72;
      body.position.y = (body.userData.restPos?.y || 0) + vs * (3.2 + rub * 0.9);
      body.rotation.z = rub * 0.12;
    }
    if (head) {
      head.position.y = (head.userData.restPos?.y || 0) + vs * (4.4 + rub * 0.9);
      head.rotation.x = -0.28;
    }
    if (fl) fl.rotation.x = -0.55;
    if (fr) fr.rotation.x = -0.55;
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'bear_rear_warning_growl') {
    const breathe = Math.sin(t * 6.0) * 0.08;
    if (body) {
      body.rotation.x = -0.92 + breathe;
      body.position.y = (body.userData.restPos?.y || 0) + vs * 4.6;
    }
    if (head) {
      head.position.y = (head.userData.restPos?.y || 0) + vs * 6.2;
      head.position.z = (head.userData.restPos?.z || 0) - vs * 2.4;
      head.rotation.x = 0.18 + breathe;
    }
    if (fl) {
      fl.position.y = (fl.userData.restPos?.y || 0) + vs * 4.0;
      fl.rotation.x = -0.85 + Math.sin(t * 7.5) * 0.22;
      fl.rotation.z = 0.28;
    }
    if (fr) {
      fr.position.y = (fr.userData.restPos?.y || 0) + vs * 4.0;
      fr.rotation.x = -0.85 - Math.sin(t * 7.5) * 0.22;
      fr.rotation.z = -0.28;
    }
    group.updateMatrixWorld(true);
    return;
  }

  if (st === 'ox_lie_ruminate_swish_tail') {
    const drop = vs * 5.2;
    if (body) body.position.y = Math.max(vs * 3.2, (body.userData.restPos?.y || 0) - drop);
    if (head) {
      head.position.y = Math.max(vs * 4.2, (head.userData.restPos?.y || 0) - drop * 0.82);
      head.rotation.z = Math.sin(t * 6.4) * 0.07;
      head.rotation.x = 0.12 + Math.sin(t * 3.2) * 0.05;
    }
    if (fl) { fl.position.y = Math.max(vs * 1.5, (fl.userData.restPos?.y || 0) - drop); fl.rotation.x = 1.28; }
    if (fr) { fr.position.y = Math.max(vs * 1.5, (fr.userData.restPos?.y || 0) - drop); fr.rotation.x = 1.28; }
    if (bl) { bl.position.y = Math.max(vs * 1.5, (bl.userData.restPos?.y || 0) - drop); bl.rotation.x = -1.24; }
    if (br) { br.position.y = Math.max(vs * 1.5, (br.userData.restPos?.y || 0) - drop); br.rotation.x = -1.24; }
    if (tail) {
      tail.position.y = Math.max(vs * 3.0, (tail.userData.restPos?.y || 0) - drop);
      tail.rotation.z = Math.sin(t * 7.8) * 0.58;
    }
    group.updateMatrixWorld(true);
    return;
  }

  // Tier 5: Baleen Whale pelagic breach, blowhole water-mist spout & tail-fluke wave slap
  if (st === 'whale_breach_ascend' || st === 'whale_surface_spout' || st === 'whale_fluke_slap_dive') {
    if (st === 'whale_breach_ascend') {
      if (body) body.rotation.x = -0.24;
      if (tail) tail.rotation.x = Math.sin(t * 3.8) * 0.34;
    } else if (st === 'whale_surface_spout') {
      if (body) body.rotation.x = -0.04 + Math.sin(t * 1.8) * 0.04;
      if (tail) tail.rotation.x = Math.sin(t * 2.4) * 0.18;
      if (rig.spoutPivot) {
        rig.spoutPivot.visible = true;
        const pulse = 0.82 + 0.24 * Math.sin(t * 8.5);
        rig.spoutPivot.scale.set(pulse, 0.85 + 0.32 * Math.abs(Math.sin(t * 4.2)), pulse);
      }
    } else if (st === 'whale_fluke_slap_dive') {
      const slap = Math.sin(t * 5.2);
      if (body) body.rotation.x = 0.32;
      if (tail) tail.rotation.x = -0.48 + slap * 0.56;
      if (fl) fl.rotation.z = 0.25;
      if (fr) fr.rotation.z = -0.25;
    }
    group.updateMatrixWorld(true);
    return;
  }

  // Generic graze / forage
  if (st === 'graze' || st === 'forage') {
    if (head) {
      head.rotation.x = 0.42 + Math.sin(t * 4.8) * 0.08;
      head.position.y = (head.userData.restPos?.y || 0) - vs * 1.2;
    }
    if (tail) tail.rotation.z = Math.sin(t * 3.6) * 0.18;
    if (rig.trunkPivot) rig.trunkPivot.rotation.x = 0.32 + Math.sin(t * 3.2) * 0.18;
    group.updateMatrixWorld(true);
    return;
  }

  // Swim (fish, ducks, seals, whales, sea turtles)
  if (st === 'swim') {
    const sw = Math.sin(t * (rig.walkFreq || 6.5));
    if (tail) {
      if (rig.isHorizontalFluke) {
        tail.rotation.x = sw * 0.32;
      } else {
        tail.rotation.y = sw * 0.38;
      }
    }
    if (fl) fl.rotation.z = sw * 0.28;
    if (fr) fr.rotation.z = -sw * 0.28;
    if (body) body.position.y = (body.userData.restPos?.y || 0) + Math.sin(t * 2.6) * vs * 0.35;
    group.updateMatrixWorld(true);
    return;
  }

  // Walk / Run / Stampede / Fan-Flank Stalk
  if (
    st === 'walk' ||
    st === 'run' ||
    st === 'startled_flee' ||
    st === 'herd_stampede_flee' ||
    st === 'wolf_fan_flank_stalk' ||
    st === 'attack'
  ) {
    const isSprint = st === 'startled_flee' || st === 'herd_stampede_flee' || st === 'run';
    const isStalk = st === 'wolf_fan_flank_stalk';
    const freq = (rig.walkFreq || 7.5) * (isSprint ? 1.55 : isStalk ? 0.78 : 1.0);
    const amp = (rig.walkAmp || 0.52) * (isSprint ? 1.35 : isStalk ? 0.72 : 1.0);
    const s = Math.sin(t * freq) * amp;
    if (fl) fl.rotation.x = s;
    if (fr) fr.rotation.x = -s;
    if (bl) bl.rotation.x = -s;
    if (br) br.rotation.x = s;
    if (body) {
      body.position.y = (body.userData.restPos?.y || 0) + Math.abs(Math.cos(t * freq)) * vs * 0.65 - (isStalk ? vs * 1.1 : 0);
    }
    if (head) {
      head.rotation.x = isStalk ? 0.22 : Math.sin(t * freq * 2.0) * 0.06;
      if (isStalk) head.position.y = (head.userData.restPos?.y || 0) - vs * 1.2;
    }
    if (tail) tail.rotation.z = Math.sin(t * freq) * 0.22;
    if (rig.trunkPivot) rig.trunkPivot.rotation.x = Math.sin(t * freq) * 0.24;
    group.updateMatrixWorld(true);
    return;
  }

  // Idle breathing
  const brth = Math.sin(t * 2.4);
  if (body) body.position.y = (body.userData.restPos?.y || 0) + brth * vs * 0.22;
  if (head) head.rotation.y = Math.sin(t * 1.3) * 0.08;
  if (tail) tail.rotation.z = Math.sin(t * 2.8) * 0.14;
  if (rig.trunkPivot) rig.trunkPivot.rotation.x = Math.sin(t * 1.9) * 0.14;
  group.updateMatrixWorld(true);
}

/* --- TIER 1: TINY CRITTERS (0.15m ~ 0.35m, voxelSize 0.015m ~ 0.018m) --- */

function buildPasserineSmallBirdRig(id, defaultVs, materials, vs = defaultVs, variantSeed = 0) {
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];
  const isCrow = id === 'crow';

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const backFn = dither2(ms.backA, ms.backB, 132);
    const bodyVol = new MicroVoxelVolume(9, 8, 11);
    bodyVol.ellipsoid(4, 4, 5, 2.6, 2.3, 3.6, backFn, MAT_MATTE);
    bodyVol.ellipsoid(4, 3, 5.5, 2.1, 1.6, 2.8, ms.belly, MAT_MATTE);

    const headVol = new MicroVoxelVolume(7, 7, 8);
    headVol.ellipsoid(3, 3.2, 3.5, 2.1, 2.0, 2.2, ms.backA, MAT_MATTE);
    if (!isCrow && ms.cheek) {
      headVol.set(1, 3, 4, ms.cheek, MAT_MATTE);
      headVol.set(5, 3, 4, ms.cheek, MAT_MATTE);
    }
    headVol.box(3, 2, 5, 3, 3, isCrow ? 7 : 6, ms.beak, MAT_MATTE);
    headVol.set(1, 4, 4, 0x111317, MAT_MATTE);
    headVol.set(5, 4, 4, 0x111317, MAT_MATTE);

    const wingLVol = new MicroVoxelVolume(6, 4, 8);
    wingLVol.box(1, 1, 1, 5, 2, 6, backFn, MAT_MATTE);
    wingLVol.box(0, 1, 0, 2, 1, 3, ms.backB, MAT_MATTE);

    const wingRVol = new MicroVoxelVolume(6, 4, 8);
    wingRVol.box(0, 1, 1, 4, 2, 6, backFn, MAT_MATTE);
    wingRVol.box(3, 1, 0, 5, 1, 3, ms.backB, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(5, 3, 6);
    tailVol.box(1, 1, 0, 3, 1, 5, ms.backB, MAT_MATTE);

    const legVol = new MicroVoxelVolume(3, 4, 4);
    legVol.line(1, 3, 1, 1, 0, 2, 0.55, ms.beak, MAT_MATTE);
    legVol.box(0, 0, 1, 2, 0, 3, ms.beak, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3 * vs, z: -5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -1 * vs, z: -2 * vs }, headVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: -5 * vs, y: -2 * vs, z: -4 * vs }, wingLVol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: 0, y: -2 * vs, z: -4 * vs }, wingRVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1 * vs, z: -5 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -3 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 5.2 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 6.8 * vs, 2.8 * vs, parts.head, mats);
  const wingL = makePartPivot('wingL', -2.4 * vs, 6.0 * vs, 0.4 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 2.4 * vs, 6.0 * vs, 0.4 * vs, parts.wingR, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 5.4 * vs, -3.4 * vs, parts.tail, mats);
  const limbBL = makePartPivot('limbBL', -1.2 * vs, 3.0 * vs, 0.2 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.2 * vs, 3.0 * vs, 0.2 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, wingL, wingR, tailPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'avian',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, wingL, wingR, tailPivot, limbBL, limbBR, walkFreq: 13.0, walkAmp: 0.45 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildSparrowRig(materials, vs = 0.016, variantSeed = 0) {
  return buildPasserineSmallBirdRig('sparrow', 0.016, materials, vs, variantSeed);
}

function buildCrowRig(materials, vs = 0.017, variantSeed = 0) {
  return buildPasserineSmallBirdRig('crow', 0.017, materials, vs, variantSeed);
}

function buildSquirrelRig(materials, vs = 0.016, variantSeed = 0) {
  const id = 'squirrel';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const furFn = dither2(ms.furA, ms.furB, 136);
    const bodyVol = new MicroVoxelVolume(7, 7, 10);
    bodyVol.ellipsoid(3, 3.2, 4.5, 2.2, 2.1, 3.5, furFn, MAT_MATTE);
    bodyVol.ellipsoid(3, 2.2, 4.8, 1.5, 1.2, 2.6, ms.belly, MAT_MATTE);

    const headVol = new MicroVoxelVolume(7, 7, 7);
    headVol.ellipsoid(3, 3, 3.2, 2.0, 1.8, 2.3, furFn, MAT_MATTE);
    headVol.box(1, 5, 2, 1, 6, 3, ms.furB, MAT_MATTE);
    headVol.box(5, 5, 2, 5, 6, 3, ms.furB, MAT_MATTE);
    headVol.set(1, 3, 5, 0x141414, MAT_MATTE);
    headVol.set(5, 3, 5, 0x141414, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(7, 10, 8);
    sculptTaperedSegment(tailVol, 3, 1, 6, 3, 7, 2, 1.8, 2.4, furFn, MAT_MATTE);
    tailVol.ellipsoid(3, 8, 3, 2.2, 1.6, 2.0, ms.furB, MAT_MATTE);

    const limbVol = new MicroVoxelVolume(3, 4, 4);
    limbVol.box(1, 0, 1, 1, 3, 2, ms.furA, MAT_MATTE);

    const coneVol = new MicroVoxelVolume(4, 4, 4);
    coneVol.ellipsoid(1.5, 1.5, 1.5, 1.4, 1.6, 1.4, ms.cone, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -3 * vs, y: -2 * vs, z: -4.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -2 * vs, z: -2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -3 * vs, y: -1 * vs, z: -6 * vs }, tailVol),
      limb: buildPartTemplate(cacheId, 'limb', vs, { x: -1 * vs, y: -3 * vs, z: -1 * vs }, limbVol),
      cone: buildPartTemplate(cacheId, 'cone', vs, { x: -1.5 * vs, y: -1.5 * vs, z: -1.5 * vs }, coneVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 3.8 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 5.5 * vs, 3.4 * vs, parts.head, mats);
  const pineconePivot = makePartPivot('pineconePivot', 0, -1.4 * vs, 3.2 * vs, parts.cone, mats);
  headPivot.add(pineconePivot);
  const tailPivot = makePartPivot('tailPivot', 0, 4.2 * vs, -3.5 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -1.6 * vs, 3.0 * vs, 2.2 * vs, parts.limb, mats);
  const limbFR = makePartPivot('limbFR', 1.6 * vs, 3.0 * vs, 2.2 * vs, parts.limb, mats);
  const limbBL = makePartPivot('limbBL', -1.8 * vs, 3.0 * vs, -2.0 * vs, parts.limb, mats);
  const limbBR = makePartPivot('limbBR', 1.8 * vs, 3.0 * vs, -2.0 * vs, parts.limb, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, pineconePivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 14.0, walkAmp: 0.58 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildFrogRig(materials, vs = 0.017, variantSeed = 0) {
  const id = 'frog';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const skinFn = dither2(ms.skinA, ms.skinB, 128);
    const bodyVol = new MicroVoxelVolume(9, 6, 10);
    bodyVol.ellipsoid(4, 2.8, 4.5, 3.1, 2.0, 3.6, skinFn, MAT_MATTE);
    bodyVol.ellipsoid(4, 1.8, 4.8, 2.4, 1.1, 2.8, ms.belly, MAT_MATTE);
    bodyVol.line(4, 4, 2, 4, 4, 7, 0.6, ms.stripe, MAT_MATTE);

    const headVol = new MicroVoxelVolume(9, 6, 7);
    headVol.ellipsoid(4, 2.4, 3, 3.0, 1.7, 2.5, skinFn, MAT_MATTE);
    headVol.sphere(2, 4, 4, 1.1, ms.belly, MAT_MATTE);
    headVol.sphere(6, 4, 4, 1.1, ms.belly, MAT_MATTE);
    headVol.set(2, 4, 5, 0x111111, MAT_MATTE);
    headVol.set(6, 4, 5, 0x111111, MAT_MATTE);

    const foreVol = new MicroVoxelVolume(3, 4, 4);
    foreVol.line(1, 3, 1, 1, 0, 2, 0.7, ms.skinA, MAT_MATTE);

    const hindVol = new MicroVoxelVolume(4, 4, 6);
    sculptTaperedSegment(hindVol, 1, 3, 2, 2, 1, 0, 1.1, 0.8, ms.skinA, MAT_MATTE);
    hindVol.box(1, 0, 0, 3, 0, 4, ms.skinB, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -2 * vs, z: -4.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -2 * vs, z: -2 * vs }, headVol),
      fore: buildPartTemplate(cacheId, 'fore', vs, { x: -1 * vs, y: -3 * vs, z: -1 * vs }, foreVol),
      hind: buildPartTemplate(cacheId, 'hind', vs, { x: -1.5 * vs, y: -3 * vs, z: -2 * vs }, hindVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 3.2 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 3.8 * vs, 3.0 * vs, parts.head, mats);
  const limbFL = makePartPivot('limbFL', -2.4 * vs, 3.0 * vs, 2.2 * vs, parts.fore, mats);
  const limbFR = makePartPivot('limbFR', 2.4 * vs, 3.0 * vs, 2.2 * vs, parts.fore, mats);
  const limbBL = makePartPivot('limbBL', -2.8 * vs, 3.0 * vs, -2.0 * vs, parts.hind, mats);
  const limbBR = makePartPivot('limbBR', 2.8 * vs, 3.0 * vs, -2.0 * vs, parts.hind, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 9.5, walkAmp: 0.6 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildRiverCrabRig(materials, vs = 0.016, variantSeed = 0) {
  const id = 'river_crab';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const shellFn = dither2(ms.shellA, ms.shellB, 130);
    const bodyVol = new MicroVoxelVolume(11, 5, 9);
    bodyVol.ellipsoid(5, 2.3, 4, 4.2, 1.6, 3.2, shellFn, MAT_MATTE);
    bodyVol.box(2, 1, 2, 8, 1, 6, ms.belly, MAT_MATTE);
    bodyVol.set(3, 4, 7, 0x111111, MAT_MATTE);
    bodyVol.set(7, 4, 7, 0x111111, MAT_MATTE);

    const clawVol = new MicroVoxelVolume(4, 3, 6);
    clawVol.ellipsoid(2, 1.2, 3.2, 1.3, 1.0, 2.1, ms.claw, MAT_MATTE);

    const legBankVol = new MicroVoxelVolume(5, 4, 7);
    for (const lz of [1, 3, 5]) {
      legBankVol.line(0, 3, lz, 4, 0, lz, 0.65, ms.shellB, MAT_MATTE);
    }

    const legBankLVol = new MicroVoxelVolume(5, 4, 7);
    for (const lz of [1, 3, 5]) {
      legBankLVol.line(4, 3, lz, 0, 0, lz, 0.65, ms.shellB, MAT_MATTE);
    }

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -2 * vs, z: -4 * vs }, bodyVol),
      claw: buildPartTemplate(cacheId, 'claw', vs, { x: -2 * vs, y: -1 * vs, z: -1 * vs }, clawVol),
      legsL: buildPartTemplate(cacheId, 'legsL', vs, { x: -4 * vs, y: -3 * vs, z: -3 * vs }, legBankLVol),
      legsR: buildPartTemplate(cacheId, 'legsR', vs, { x: 0, y: -3 * vs, z: -3 * vs }, legBankVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 3.2 * vs, 0, parts.body, mats);
  const clawLPivot = makePartPivot('clawLPivot', -3.4 * vs, 3.0 * vs, 2.4 * vs, parts.claw, mats);
  const clawRPivot = makePartPivot('clawRPivot', 3.4 * vs, 3.0 * vs, 2.4 * vs, parts.claw, mats);
  const limbFL = makePartPivot('limbFL', -3.6 * vs, 3.0 * vs, 0, parts.legsL, mats);
  const limbFR = makePartPivot('limbFR', 3.6 * vs, 3.0 * vs, 0, parts.legsR, mats);
  root.add(bodyGroup, clawLPivot, clawRPivot, limbFL, limbFR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'crustacean',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, clawLPivot, clawRPivot, limbFL, limbFR, limbBL: limbFL, limbBR: limbFR, walkFreq: 15.0, walkAmp: 0.45 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildFieldMouseRig(materials, vs = 0.015, variantSeed = 0) {
  const id = 'field_mouse';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const furFn = dither2(ms.furA, ms.furB, 132);
    const bodyVol = new MicroVoxelVolume(7, 6, 9);
    bodyVol.ellipsoid(3, 2.8, 4, 2.2, 1.9, 3.4, furFn, MAT_MATTE);
    bodyVol.box(2, 1, 2, 4, 1, 6, ms.belly, MAT_MATTE);

    const headVol = new MicroVoxelVolume(7, 6, 6);
    sculptTaperedSegment(headVol, 3, 2.5, 1, 3, 2.0, 4.5, 1.9, 0.8, furFn, MAT_MATTE);
    headVol.box(1, 4, 1, 2, 5, 2, ms.ear, MAT_MATTE);
    headVol.box(4, 4, 1, 5, 5, 2, ms.ear, MAT_MATTE);
    headVol.set(2, 3, 3, 0x111111, MAT_MATTE);
    headVol.set(4, 3, 3, 0x111111, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(3, 3, 6);
    tailVol.line(1, 1, 5, 1, 1, 0, 0.55, ms.ear, MAT_MATTE);

    const legVol = new MicroVoxelVolume(3, 3, 3);
    legVol.box(1, 0, 1, 1, 2, 1, ms.ear, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -3 * vs, y: -2 * vs, z: -4 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -2 * vs, z: -1 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -1 * vs, z: -5 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -2 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 2.8 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 3.2 * vs, 3.2 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 2.6 * vs, -3.2 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -1.4 * vs, 2.0 * vs, 1.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 1.4 * vs, 2.0 * vs, 1.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -1.5 * vs, 2.0 * vs, -1.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.5 * vs, 2.0 * vs, -1.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 16.0, walkAmp: 0.45 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildHedgehogRig(materials, vs = 0.016, variantSeed = 0) {
  const id = 'hedgehog';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const spineFn = (x, y, z) => (((x + y + z) & 1) === 0 ? ms.spineA : ms.spineB);
    const bodyVol = new MicroVoxelVolume(9, 7, 11);
    bodyVol.ellipsoid(4, 3.0, 5.0, 3.5, 2.8, 4.4, spineFn, MAT_MATTE);
    bodyVol.box(2, 1, 2, 6, 1, 8, ms.belly, MAT_MATTE);

    const headVol = new MicroVoxelVolume(7, 5, 6);
    sculptTaperedSegment(headVol, 3, 2.2, 1, 3, 1.8, 4.8, 2.1, 0.85, ms.face, MAT_MATTE);
    headVol.set(3, 2, 5, 0x181512, MAT_MATTE);
    headVol.set(1, 3, 3, 0x111111, MAT_MATTE);
    headVol.set(5, 3, 3, 0x111111, MAT_MATTE);

    const legVol = new MicroVoxelVolume(3, 3, 3);
    legVol.box(1, 0, 1, 1, 2, 1, ms.face, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -2 * vs, z: -5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -2 * vs, z: -1 * vs }, headVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -2 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 3.0 * vs, -0.4 * vs, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 2.8 * vs, 3.6 * vs, parts.head, mats);
  const limbFL = makePartPivot('limbFL', -2.0 * vs, 2.0 * vs, 2.0 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.0 * vs, 2.0 * vs, 2.0 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.0 * vs, 2.0 * vs, -2.2 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.0 * vs, 2.0 * vs, -2.2 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 13.5, walkAmp: 0.42 },
    animateFiveTierNaturalFaunaRig
  );
}

/* --- TIER 2: SMALL FAUNA (0.40m ~ 0.80m, voxelSize 0.028m ~ 0.032m) --- */

function buildWildHareRig(materials, vs = 0.030, variantSeed = 0) {
  const id = 'wild_hare';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const furFn = dither2(ms.furA, ms.furB, 134);
    const bodyVol = new MicroVoxelVolume(9, 9, 13);
    bodyVol.ellipsoid(4, 4.2, 6, 3.1, 2.9, 4.9, furFn, MAT_MATTE);
    bodyVol.ellipsoid(4, 2.8, 6.2, 2.3, 1.6, 3.8, ms.belly, MAT_MATTE);

    const headVol = new MicroVoxelVolume(7, 11, 8);
    headVol.ellipsoid(3, 3.2, 3.8, 2.3, 2.1, 2.8, furFn, MAT_MATTE);
    headVol.box(1, 5, 2, 2, 9, 3, ms.furB, MAT_MATTE);
    headVol.box(4, 5, 2, 5, 9, 3, ms.furB, MAT_MATTE);
    headVol.set(1, 10, 2, ms.earTip, MAT_MATTE);
    headVol.set(5, 10, 2, ms.earTip, MAT_MATTE);
    headVol.set(1, 4, 5, 0x181512, MAT_MATTE);
    headVol.set(5, 4, 5, 0x181512, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(4, 4, 4);
    tailVol.sphere(1.5, 1.5, 1.5, 1.5, ms.belly, MAT_MATTE);

    const foreVol = new MicroVoxelVolume(3, 6, 4);
    foreVol.line(1, 5, 1, 1, 0, 2, 0.85, ms.furA, MAT_MATTE);

    const hindVol = new MicroVoxelVolume(4, 6, 6);
    sculptTaperedSegment(hindVol, 1.5, 5, 2, 1.5, 1, 1, 1.4, 0.9, ms.furA, MAT_MATTE);
    hindVol.box(1, 0, 1, 2, 1, 5, ms.belly, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3 * vs, z: -6 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -2 * vs, z: -2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1.5 * vs, y: -1.5 * vs, z: -2 * vs }, tailVol),
      fore: buildPartTemplate(cacheId, 'fore', vs, { x: -1 * vs, y: -5 * vs, z: -1 * vs }, foreVol),
      hind: buildPartTemplate(cacheId, 'hind', vs, { x: -1.5 * vs, y: -5 * vs, z: -2 * vs }, hindVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 5.5 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 7.6 * vs, 4.4 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 6.2 * vs, -5.0 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -2.0 * vs, 5.0 * vs, 3.0 * vs, parts.fore, mats);
  const limbFR = makePartPivot('limbFR', 2.0 * vs, 5.0 * vs, 3.0 * vs, parts.fore, mats);
  const limbBL = makePartPivot('limbBL', -2.3 * vs, 5.0 * vs, -2.8 * vs, parts.hind, mats);
  const limbBR = makePartPivot('limbBR', 2.3 * vs, 5.0 * vs, -2.8 * vs, parts.hind, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 11.0, walkAmp: 0.62 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildHenAndRoosterRig(materials, vs = 0.030, variantSeed = 0) {
  const id = 'hen_and_rooster';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];
  const isRooster = pheno.coatMorphIndex === 1;

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const plumeFn = dither2(ms.plumeA, ms.plumeB, 134);
    const bodyVol = new MicroVoxelVolume(10, 9, 12);
    bodyVol.ellipsoid(4.5, 4.5, 5.5, 3.5, 3.2, 4.5, plumeFn, MAT_MATTE);

    const headVol = new MicroVoxelVolume(7, 9, 8);
    sculptTaperedSegment(headVol, 3, 1, 2, 3, 5, 3.5, 2.1, 1.6, ms.plumeB, MAT_MATTE);
    headVol.box(3, 6, 2, 3, isRooster ? 8 : 7, 5, ms.comb, MAT_MATTE);
    headVol.box(3, 3, 5, 3, 4, 5, ms.comb, MAT_MATTE);
    headVol.box(3, 4, 5, 3, 5, 7, ms.beak, MAT_MATTE);
    headVol.set(1, 5, 4, 0x111111, MAT_MATTE);
    headVol.set(5, 5, 4, 0x111111, MAT_MATTE);

    const wingVol = new MicroVoxelVolume(3, 5, 7);
    wingVol.ellipsoid(1, 2.2, 3.2, 1.1, 1.9, 2.8, ms.plumeA, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(5, 8, 7);
    sculptTaperedSegment(tailVol, 2, 1, 5, 2, isRooster ? 7 : 5, 1, 1.8, 1.0, ms.tail, MAT_MATTE);

    const legVol = new MicroVoxelVolume(3, 5, 4);
    legVol.line(1, 4, 1, 1, 0, 2, 0.7, ms.beak, MAT_MATTE);
    legVol.box(0, 0, 1, 2, 0, 3, ms.beak, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4.5 * vs, y: -3.5 * vs, z: -5.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -1 * vs, z: -2 * vs }, headVol),
      wing: buildPartTemplate(cacheId, 'wing', vs, { x: -1 * vs, y: -2 * vs, z: -3 * vs }, wingVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1 * vs, z: -5 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -4 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 6.8 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 8.8 * vs, 3.8 * vs, parts.head, mats);
  const wingL = makePartPivot('wingL', -3.4 * vs, 7.2 * vs, 0.2 * vs, parts.wing, mats);
  const wingR = makePartPivot('wingR', 3.4 * vs, 7.2 * vs, 0.2 * vs, parts.wing, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 7.8 * vs, -4.2 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -1.5 * vs, 4.0 * vs, 0.4 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 1.5 * vs, 4.0 * vs, 0.4 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, wingL, wingR, tailPivot, limbFL, limbFR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'avian',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, wingL, wingR, tailPivot, limbFL, limbFR, limbBL: limbFL, limbBR: limbFR, walkFreq: 10.5, walkAmp: 0.5 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildMallardDuckRig(materials, vs = 0.030, variantSeed = 0) {
  const id = 'mallard_duck';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const bodyFn = dither2(ms.bodyA, ms.bodyB, 130);
    const bodyVol = new MicroVoxelVolume(10, 8, 14);
    bodyVol.ellipsoid(4.5, 3.8, 6.5, 3.6, 2.7, 5.4, bodyFn, MAT_MATTE);
    bodyVol.ellipsoid(4.5, 3.8, 10.2, 2.9, 2.2, 2.2, ms.breast, MAT_MATTE);

    const headVol = new MicroVoxelVolume(7, 9, 9);
    sculptTaperedSegment(headVol, 3, 1, 2, 3, 5.5, 3.5, 1.9, 1.8, ms.head, MAT_MATTE);
    if (pheno.coatMorphIndex === 0) {
      headVol.box(2, 2, 2, 4, 2, 4, 0xf8fafc, MAT_MATTE);
    }
    headVol.box(2, 4, 5, 4, 5, 8, ms.bill, MAT_MATTE);
    headVol.set(1, 6, 4, 0x111111, MAT_MATTE);
    headVol.set(5, 6, 4, 0x111111, MAT_MATTE);

    const wingVol = new MicroVoxelVolume(3, 4, 9);
    wingVol.ellipsoid(1, 1.8, 4, 1.0, 1.5, 3.6, bodyFn, MAT_MATTE);
    wingVol.box(0, 1, 2, 2, 2, 4, ms.speculum, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(5, 4, 5);
    sculptTaperedSegment(tailVol, 2, 1, 4, 2, 3, 0, 1.8, 0.7, ms.bodyB, MAT_MATTE);

    const footVol = new MicroVoxelVolume(4, 4, 5);
    footVol.line(1.5, 3, 1, 1.5, 0, 2, 0.7, ms.bill, MAT_MATTE);
    footVol.box(0, 0, 1, 3, 0, 4, ms.bill, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4.5 * vs, y: -2.5 * vs, z: -6.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -1 * vs, z: -2 * vs }, headVol),
      wing: buildPartTemplate(cacheId, 'wing', vs, { x: -1 * vs, y: -2 * vs, z: -4 * vs }, wingVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1 * vs, z: -4 * vs }, tailVol),
      foot: buildPartTemplate(cacheId, 'foot', vs, { x: -1.5 * vs, y: -3 * vs, z: -1 * vs }, footVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 4.2 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 6.2 * vs, 4.8 * vs, parts.head, mats);
  const wingL = makePartPivot('wingL', -3.5 * vs, 4.8 * vs, -0.2 * vs, parts.wing, mats);
  const wingR = makePartPivot('wingR', 3.5 * vs, 4.8 * vs, -0.2 * vs, parts.wing, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 4.8 * vs, -5.4 * vs, parts.tail, mats);
  const limbBL = makePartPivot('limbBL', -1.6 * vs, 2.6 * vs, -0.6 * vs, parts.foot, mats);
  const limbBR = makePartPivot('limbBR', 1.6 * vs, 2.6 * vs, -0.6 * vs, parts.foot, mats);
  root.add(bodyGroup, headPivot, wingL, wingR, tailPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'avian',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, wingL, wingR, tailPivot, limbBL, limbBR, walkFreq: 8.5, walkAmp: 0.45 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildCompactSeagullRig(materials, vs = 0.030, variantSeed = 0) {
  const id = 'seagull';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const mantleFn = dither2(ms.mantleA, ms.mantleB, 128);
    const bodyVol = new MicroVoxelVolume(9, 8, 14);
    bodyVol.ellipsoid(4, 4, 6.5, 3.0, 2.6, 5.2, ms.body, MAT_MATTE);
    bodyVol.ellipsoid(4, 5.2, 6.0, 2.7, 1.4, 4.2, mantleFn, MAT_MATTE);

    const headVol = new MicroVoxelVolume(7, 8, 8);
    sculptTaperedSegment(headVol, 3, 1, 2, 3, 5, 3.5, 1.9, 1.7, ms.body, MAT_MATTE);
    headVol.box(3, 4, 5, 3, 5, 7, ms.bill, MAT_MATTE);
    headVol.set(1, 5, 4, 0x111111, MAT_MATTE);
    headVol.set(5, 5, 4, 0x111111, MAT_MATTE);

    const wingLVol = new MicroVoxelVolume(8, 3, 9);
    wingLVol.box(2, 1, 1, 7, 2, 7, mantleFn, MAT_MATTE);
    wingLVol.box(0, 1, 0, 2, 1, 4, ms.tip, MAT_MATTE);

    const wingRVol = new MicroVoxelVolume(8, 3, 9);
    wingRVol.box(0, 1, 1, 5, 2, 7, mantleFn, MAT_MATTE);
    wingRVol.box(5, 1, 0, 7, 1, 4, ms.tip, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(5, 3, 6);
    tailVol.box(1, 1, 0, 3, 1, 5, ms.body, MAT_MATTE);

    const legVol = new MicroVoxelVolume(3, 5, 4);
    legVol.line(1, 4, 1, 1, 0, 2, 0.65, ms.bill, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -4 * vs, y: -3 * vs, z: -6.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -1 * vs, z: -2 * vs }, headVol),
      wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: -7 * vs, y: -1.5 * vs, z: -4 * vs }, wingLVol),
      wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: 0, y: -1.5 * vs, z: -4 * vs }, wingRVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -1 * vs, z: -5 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -4 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 6.2 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 8.0 * vs, 4.6 * vs, parts.head, mats);
  const wingL = makePartPivot('wingL', -2.6 * vs, 7.2 * vs, 0.2 * vs, parts.wingL, mats);
  const wingR = makePartPivot('wingR', 2.6 * vs, 7.2 * vs, 0.2 * vs, parts.wingR, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 6.4 * vs, -5.2 * vs, parts.tail, mats);
  const limbBL = makePartPivot('limbBL', -1.3 * vs, 4.0 * vs, 0, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 1.3 * vs, 4.0 * vs, 0, parts.leg, mats);
  root.add(bodyGroup, headPivot, wingL, wingR, tailPivot, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'avian',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, wingL, wingR, tailPivot, limbBL, limbBR, walkFreq: 9.0, walkAmp: 0.48 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildCompactBadgerRig(materials, vs = 0.028, variantSeed = 0) {
  const id = 'badger';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = dither2(ms.coatA, ms.coatB, 132);
    const bodyVol = new MicroVoxelVolume(11, 8, 15);
    bodyVol.ellipsoid(5, 3.8, 7, 4.2, 3.0, 6.2, coatFn, MAT_MATTE);
    bodyVol.box(3, 1, 3, 7, 2, 11, ms.black, MAT_MATTE);

    const headVol = new MicroVoxelVolume(8, 7, 9);
    sculptTaperedSegment(headVol, 3.5, 3.2, 1, 3.5, 2.2, 7.2, 2.8, 1.2, ms.white, MAT_MATTE);
    headVol.line(2, 4, 1, 2, 3, 6, 0.85, ms.black, MAT_MATTE);
    headVol.line(5, 4, 1, 5, 3, 6, 0.85, ms.black, MAT_MATTE);
    headVol.set(3, 2, 8, ms.black, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(5, 4, 6);
    sculptTaperedSegment(tailVol, 2, 2, 5, 2, 1.5, 1, 1.5, 1.0, coatFn, MAT_MATTE);

    const legVol = new MicroVoxelVolume(4, 5, 4);
    legVol.box(1, 0, 1, 2, 4, 2, ms.black, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -3 * vs, z: -7 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3.5 * vs, y: -3 * vs, z: -1 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -5 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1.5 * vs, y: -4 * vs, z: -1.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 5.2 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 5.6 * vs, 5.8 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 5.2 * vs, -6.2 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -2.8 * vs, 4.0 * vs, 3.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.8 * vs, 4.0 * vs, 3.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.8 * vs, 4.0 * vs, -3.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.8 * vs, 4.0 * vs, -3.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 9.5, walkAmp: 0.46 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildSalmonTroutRig(materials, vs = 0.029, variantSeed = 0) {
  const id = 'salmon_trout';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const backFn = (x, y, z) => (((x + z * 3) % 5 === 0) ? ms.spot : (((y + z) & 1) === 0 ? ms.backA : ms.backB));
    const bodyVol = new MicroVoxelVolume(7, 8, 16);
    bodyVol.ellipsoid(3, 3.8, 8, 2.2, 2.6, 6.8, backFn, MAT_MATTE);
    bodyVol.box(2, 1, 3, 4, 2, 13, ms.belly, MAT_MATTE);
    bodyVol.line(1, 4, 3, 1, 4, 13, 0.65, ms.stripe, MAT_MATTE);
    bodyVol.line(5, 4, 3, 5, 4, 13, 0.65, ms.stripe, MAT_MATTE);
    bodyVol.box(3, 6, 6, 3, 7, 9, ms.backA, MAT_MATTE);
    bodyVol.set(1, 4, 13, 0x111111, MAT_MATTE);
    bodyVol.set(5, 4, 13, 0x111111, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(3, 7, 6);
    tailVol.box(1, 2, 3, 1, 4, 5, ms.backB, MAT_MATTE);
    tailVol.line(1, 3, 3, 1, 6, 0, 0.75, ms.backA, MAT_MATTE);
    tailVol.line(1, 3, 3, 1, 0, 0, 0.75, ms.backA, MAT_MATTE);

    const finVol = new MicroVoxelVolume(4, 3, 4);
    finVol.box(0, 1, 1, 3, 1, 3, ms.stripe, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -3 * vs, y: -3.5 * vs, z: -8 * vs }, bodyVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -3 * vs, z: -5 * vs }, tailVol),
      fin: buildPartTemplate(cacheId, 'fin', vs, { x: -1.5 * vs, y: -1 * vs, z: -2 * vs }, finVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 4.0 * vs, 1.5 * vs, parts.body, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 4.0 * vs, -5.4 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -2.0 * vs, 2.8 * vs, 3.5 * vs, parts.fin, mats);
  const limbFR = makePartPivot('limbFR', 2.0 * vs, 2.8 * vs, 3.5 * vs, parts.fin, mats);
  root.add(bodyGroup, tailPivot, limbFL, limbFR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'aquatic',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, tailPivot, limbFL, limbFR, walkFreq: 9.0, walkAmp: 0.45 },
    animateFiveTierNaturalFaunaRig
  );
}

/* --- TIER 3: MEDIUM HERD & PREDATOR FAUNA (0.90m ~ 1.60m, voxelSize 0.050m ~ 0.052m) --- */

function buildMediumSheepRig(materials, vs = 0.050, variantSeed = 0) {
  const id = 'sheep';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const woolFn = dither2(ms.woolA, ms.woolB, 136);
    const bodyVol = new MicroVoxelVolume(13, 12, 18);
    bodyVol.ellipsoid(6, 6, 8.5, 5.2, 4.6, 7.5, woolFn, MAT_MATTE);

    const headVol = new MicroVoxelVolume(9, 9, 10);
    sculptTaperedSegment(headVol, 4, 4.5, 2, 4, 3.2, 7.5, 2.6, 1.8, ms.skin, MAT_MATTE);
    headVol.ellipsoid(4, 6.5, 3, 2.4, 1.5, 2.2, woolFn, MAT_MATTE);
    headVol.box(0, 4, 2, 1, 5, 4, ms.skin, MAT_MATTE);
    headVol.box(7, 4, 2, 8, 5, 4, ms.skin, MAT_MATTE);
    headVol.set(2, 5, 5, 0x141414, MAT_MATTE);
    headVol.set(6, 5, 5, 0x141414, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(5, 5, 5);
    tailVol.ellipsoid(2, 2, 2, 1.6, 1.8, 1.6, woolFn, MAT_MATTE);

    const legVol = new MicroVoxelVolume(4, 9, 4);
    legVol.box(1, 2, 1, 2, 8, 2, ms.skin, MAT_MATTE);
    legVol.box(1, 0, 1, 2, 1, 2, ms.hoof, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -5 * vs, z: -8.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -3 * vs, z: -2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -3 * vs, z: -3 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1.5 * vs, y: -8 * vs, z: -1.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 11.5 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 13.8 * vs, 7.2 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 12.2 * vs, -7.8 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -3.0 * vs, 8.0 * vs, 4.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.0 * vs, 8.0 * vs, 4.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.0 * vs, 8.0 * vs, -4.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.0 * vs, 8.0 * vs, -4.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 7.4, walkAmp: 0.48 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildGoatRig(materials, vs = 0.050, variantSeed = 0) {
  const id = 'goat';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = dither2(ms.coatA, ms.coatB, 132);
    const bodyVol = new MicroVoxelVolume(11, 10, 18);
    bodyVol.ellipsoid(5, 5, 8.5, 3.8, 3.6, 7.4, coatFn, MAT_MATTE);

    const headVol = new MicroVoxelVolume(9, 12, 10);
    sculptTaperedSegment(headVol, 4, 2, 2, 4, 6, 4, 2.1, 2.2, coatFn, MAT_MATTE);
    sculptTaperedSegment(headVol, 4, 5.5, 4, 4, 4.2, 8.2, 2.0, 1.3, coatFn, MAT_MATTE);
    headVol.box(4, 1, 6, 4, 3, 7, ms.beard, MAT_MATTE);
    sculptTaperedSegment(headVol, 2.5, 7, 3.5, 1.5, 10.5, 0.5, 0.9, 0.55, ms.horn, MAT_MATTE);
    sculptTaperedSegment(headVol, 5.5, 7, 3.5, 6.5, 10.5, 0.5, 0.9, 0.55, ms.horn, MAT_MATTE);
    headVol.set(2, 6, 5, 0x1a1714, MAT_MATTE);
    headVol.set(6, 6, 5, 0x1a1714, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(3, 5, 4);
    sculptTaperedSegment(tailVol, 1, 1, 2, 1, 4, 0.5, 1.0, 0.6, ms.coatB, MAT_MATTE);

    const legVol = new MicroVoxelVolume(4, 10, 4);
    legVol.box(1, 2, 1, 2, 9, 2, ms.coatA, MAT_MATTE);
    legVol.box(1, 0, 1, 2, 1, 2, ms.hoof, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -4.5 * vs, z: -8.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -2 * vs, z: -2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -1 * vs, z: -2 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1.5 * vs, y: -9 * vs, z: -1.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 12.2 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 14.5 * vs, 7.2 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 14.2 * vs, -7.6 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -2.4 * vs, 9.0 * vs, 5.2 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.4 * vs, 9.0 * vs, 5.2 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.4 * vs, 9.0 * vs, -5.2 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.4 * vs, 9.0 * vs, -5.2 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 7.8, walkAmp: 0.52 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildSpottedDeerRig(materials, vs = 0.050, variantSeed = 0) {
  const id = 'spotted_deer';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];
  const hasAntlers = pheno.coatMorphIndex === 0;

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = (x, y, z) => ((y >= 5 && ((x * 3 + z * 5 + y) % 11 === 0)) ? ms.spot : (((x + z) & 1) === 0 ? ms.coatA : ms.coatB));
    const bodyVol = new MicroVoxelVolume(11, 10, 19);
    bodyVol.ellipsoid(5, 5.2, 9, 3.6, 3.5, 7.8, coatFn, MAT_MATTE);
    bodyVol.box(3, 2, 4, 7, 3, 14, ms.belly, MAT_MATTE);

    const headVol = new MicroVoxelVolume(11, 13, 11);
    sculptTaperedSegment(headVol, 5, 1, 2, 5, 6.5, 4.2, 2.0, 2.0, ms.coatA, MAT_MATTE);
    sculptTaperedSegment(headVol, 5, 6.2, 4.2, 5, 5.2, 8.8, 1.9, 1.1, ms.coatB, MAT_MATTE);
    headVol.box(1, 6, 3, 2, 8, 4, ms.coatA, MAT_MATTE);
    headVol.box(8, 6, 3, 9, 8, 4, ms.coatA, MAT_MATTE);
    if (hasAntlers) {
      sculptTaperedSegment(headVol, 3.5, 8, 3.5, 1.5, 12, 2.0, 0.75, 0.5, ms.antler, MAT_MATTE);
      sculptTaperedSegment(headVol, 6.5, 8, 3.5, 8.5, 12, 2.0, 0.75, 0.5, ms.antler, MAT_MATTE);
      headVol.line(2.5, 10, 3, 3.0, 11.5, 5.0, 0.55, ms.antler, MAT_MATTE);
      headVol.line(7.5, 10, 3, 7.0, 11.5, 5.0, 0.55, ms.antler, MAT_MATTE);
    }
    headVol.set(3, 6, 6, 0x161311, MAT_MATTE);
    headVol.set(7, 6, 6, 0x161311, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(3, 4, 4);
    tailVol.box(1, 1, 0, 1, 3, 2, ms.belly, MAT_MATTE);

    const legVol = new MicroVoxelVolume(3, 12, 3);
    legVol.line(1, 11, 1, 1, 1, 1, 0.9, ms.coatB, MAT_MATTE);
    legVol.set(1, 0, 1, 0x26221e, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -4.5 * vs, z: -9 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -1 * vs, z: -2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -1 * vs, z: -2 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -11 * vs, z: -1 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 14.2 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 16.5 * vs, 7.4 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 15.6 * vs, -8.2 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -2.3 * vs, 11.0 * vs, 5.6 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.3 * vs, 11.0 * vs, 5.6 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.3 * vs, 11.0 * vs, -5.6 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.3 * vs, 11.0 * vs, -5.6 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 8.2, walkAmp: 0.56 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildGrayWolfRig(materials, vs = 0.050, variantSeed = 0) {
  const id = 'gray_wolf';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = dither2(ms.coatA, ms.coatB, 132);
    const bodyVol = new MicroVoxelVolume(11, 10, 19);
    sculptTaperedSegment(bodyVol, 5, 5, 3, 5, 5.5, 15, 3.0, 3.9, coatFn, MAT_MATTE);
    bodyVol.ellipsoid(5, 5.6, 14, 4.1, 3.8, 3.5, ms.ruff, MAT_MATTE);
    bodyVol.box(3, 2, 4, 7, 3, 14, ms.belly, MAT_MATTE);

    const headVol = new MicroVoxelVolume(9, 10, 10);
    headVol.ellipsoid(4, 4.5, 3.5, 3.0, 2.6, 2.8, coatFn, MAT_MATTE);
    sculptTaperedSegment(headVol, 4, 4.0, 4.5, 4, 3.4, 8.8, 2.0, 1.1, ms.coatB, MAT_MATTE);
    headVol.box(3, 2, 5, 5, 2, 8, ms.belly, MAT_MATTE);
    headVol.box(1, 7, 2, 2, 9, 3, ms.coatA, MAT_MATTE);
    headVol.box(6, 7, 2, 7, 9, 3, ms.coatA, MAT_MATTE);
    headVol.set(2, 5, 6, ms.eye, MAT_MATTE);
    headVol.set(6, 5, 6, ms.eye, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(5, 5, 9);
    sculptTaperedSegment(tailVol, 2, 3.5, 7.5, 2, 1.5, 1, 1.6, 1.1, coatFn, MAT_MATTE);

    const legVol = new MicroVoxelVolume(3, 10, 4);
    legVol.line(1, 9, 1.5, 1, 1, 1.5, 1.05, ms.coatB, MAT_MATTE);
    legVol.box(1, 0, 1, 1, 1, 2, ms.belly, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -4.5 * vs, z: -9.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -3 * vs, z: -2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -3.5 * vs, z: -7.5 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1 * vs, y: -9 * vs, z: -1.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 12.2 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 14.0 * vs, 7.8 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 12.8 * vs, -6.6 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -2.4 * vs, 9.0 * vs, 5.5 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 2.4 * vs, 9.0 * vs, 5.5 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -2.4 * vs, 9.0 * vs, -5.5 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 2.4 * vs, 9.0 * vs, -5.5 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 8.6, walkAmp: 0.56 },
    animateFiveTierNaturalFaunaRig
  );
}

/* --- TIER 4: LARGE BEASTS (1.80m ~ 2.80m, voxelSize 0.076m ~ 0.084m) --- */

function buildBrownBearRig(materials, vs = 0.080, variantSeed = 0) {
  const id = 'brown_bear';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const furFn = dither2(ms.furA, ms.furB, 134);
    const bodyVol = new MicroVoxelVolume(15, 14, 21);
    bodyVol.ellipsoid(7, 7, 10, 5.8, 5.4, 9.0, furFn, MAT_MATTE);
    bodyVol.ellipsoid(7, 10.5, 14.5, 4.6, 2.6, 3.8, ms.furA, MAT_MATTE);

    const headVol = new MicroVoxelVolume(11, 10, 10);
    headVol.ellipsoid(5, 4.8, 4, 3.8, 3.4, 3.4, furFn, MAT_MATTE);
    sculptTaperedSegment(headVol, 5, 4.0, 5, 5, 3.6, 8.8, 2.3, 1.5, ms.muzzle, MAT_MATTE);
    headVol.sphere(2, 8, 3.5, 1.4, ms.furA, MAT_MATTE);
    headVol.sphere(8, 8, 3.5, 1.4, ms.furA, MAT_MATTE);
    headVol.set(5, 4, 9, ms.claw, MAT_MATTE);
    headVol.set(3, 5, 6, 0x141210, MAT_MATTE);
    headVol.set(7, 5, 6, 0x141210, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(5, 5, 4);
    tailVol.sphere(2, 2, 1.5, 1.7, ms.furA, MAT_MATTE);

    const legVol = new MicroVoxelVolume(6, 11, 6);
    sculptTaperedSegment(legVol, 2.5, 10, 2.5, 2.5, 1.5, 2.5, 2.3, 1.9, furFn, MAT_MATTE);
    legVol.box(1, 0, 1, 4, 1, 5, ms.furA, MAT_MATTE);
    legVol.set(1, 0, 5, ms.claw, MAT_MATTE);
    legVol.set(2, 0, 5, ms.claw, MAT_MATTE);
    legVol.set(4, 0, 5, ms.claw, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -6 * vs, z: -10 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -3.5 * vs, z: -2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2 * vs, z: -2 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2.5 * vs, y: -10 * vs, z: -2.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 13.5 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 15.6 * vs, 8.8 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 14.0 * vs, -9.2 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -3.8 * vs, 10.0 * vs, 6.2 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.8 * vs, 10.0 * vs, 6.2 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -4.0 * vs, 10.0 * vs, -6.0 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 4.0 * vs, 10.0 * vs, -6.0 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 5.8, walkAmp: 0.48 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildFarmOxRig(materials, vs = 0.082, variantSeed = 0) {
  const id = 'farm_ox';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = dither2(ms.coatA, ms.coatB, 132);
    const bodyVol = new MicroVoxelVolume(15, 13, 22);
    bodyVol.ellipsoid(7, 6.5, 10.5, 5.6, 5.0, 9.6, coatFn, MAT_MATTE);
    bodyVol.ellipsoid(7, 10.0, 15.5, 4.2, 2.4, 3.4, ms.coatA, MAT_MATTE);
    bodyVol.box(6, 1, 13, 8, 4, 19, ms.coatB, MAT_MATTE);

    const headVol = new MicroVoxelVolume(15, 10, 10);
    sculptTaperedSegment(headVol, 7, 5, 2, 7, 3.6, 8.2, 3.2, 2.4, coatFn, MAT_MATTE);
    headVol.box(5, 2, 7, 9, 4, 9, ms.muzzle, MAT_MATTE);
    sculptTaperedSegment(headVol, 4, 6.5, 3, 0.5, 8.5, 5.0, 1.15, 0.65, ms.horn, MAT_MATTE);
    sculptTaperedSegment(headVol, 10, 6.5, 3, 13.5, 8.5, 5.0, 1.15, 0.65, ms.horn, MAT_MATTE);
    headVol.set(4, 5, 5, 0x161412, MAT_MATTE);
    headVol.set(10, 5, 5, 0x161412, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(3, 10, 4);
    tailVol.line(1, 9, 2, 1, 2, 1, 0.75, ms.coatA, MAT_MATTE);
    tailVol.ellipsoid(1, 1.2, 1, 1.1, 1.4, 1.1, ms.muzzle, MAT_MATTE);

    const legVol = new MicroVoxelVolume(5, 11, 5);
    sculptTaperedSegment(legVol, 2, 10, 2, 2, 2, 2, 1.8, 1.3, coatFn, MAT_MATTE);
    legVol.box(1, 0, 1, 3, 1, 3, ms.muzzle, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -5.5 * vs, z: -10.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -7 * vs, y: -4 * vs, z: -2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -9 * vs, z: -2 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -10 * vs, z: -2 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 14.0 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 15.0 * vs, 9.5 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 16.0 * vs, -9.8 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -3.6 * vs, 10.0 * vs, 6.8 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.6 * vs, 10.0 * vs, 6.8 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.6 * vs, 10.0 * vs, -6.8 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.6 * vs, 10.0 * vs, -6.8 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 5.5, walkAmp: 0.44 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildMooseElkRig(materials, vs = 0.080, variantSeed = 0) {
  const id = 'moose_elk';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const coatFn = dither2(ms.coatA, ms.coatB, 130);
    const bodyVol = new MicroVoxelVolume(13, 12, 21);
    bodyVol.ellipsoid(6, 6, 10, 4.6, 4.6, 9.0, coatFn, MAT_MATTE);
    bodyVol.ellipsoid(6, 9.8, 14.5, 3.8, 2.4, 3.6, ms.coatA, MAT_MATTE);

    const headVol = new MicroVoxelVolume(21, 13, 12);
    sculptTaperedSegment(headVol, 10, 4.5, 2, 10, 3.8, 10.0, 2.8, 2.2, coatFn, MAT_MATTE);
    headVol.box(10, 0, 4, 10, 3, 5, ms.coatA, MAT_MATTE);
    headVol.box(1, 7, 2, 6, 10, 6, ms.antler, MAT_MATTE);
    headVol.box(14, 7, 2, 19, 10, 6, ms.antler, MAT_MATTE);
    headVol.line(7, 6.5, 3.5, 2, 8, 4, 1.0, ms.antler, MAT_MATTE);
    headVol.line(13, 6.5, 3.5, 18, 8, 4, 1.0, ms.antler, MAT_MATTE);
    for (const tx of [1, 3, 5, 15, 17, 19]) {
      headVol.box(tx, 10, 3, tx, 12, 5, ms.antler, MAT_MATTE);
    }
    headVol.set(8, 5, 6, 0x141210, MAT_MATTE);
    headVol.set(12, 5, 6, 0x141210, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(3, 4, 3);
    tailVol.box(1, 1, 0, 1, 3, 2, ms.coatA, MAT_MATTE);

    const legVol = new MicroVoxelVolume(4, 14, 4);
    sculptTaperedSegment(legVol, 1.5, 13, 1.5, 1.5, 1, 1.5, 1.4, 1.0, ms.leg, MAT_MATTE);
    legVol.box(1, 0, 1, 2, 1, 2, 0x26221e, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -5 * vs, z: -10 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -10 * vs, y: -3 * vs, z: -2 * vs }, headVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -2 * vs, z: -2 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -1.5 * vs, y: -13 * vs, z: -1.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 17.0 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 19.5 * vs, 8.8 * vs, parts.head, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 18.0 * vs, -9.2 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -3.0 * vs, 13.0 * vs, 6.4 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 3.0 * vs, 13.0 * vs, 6.4 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -3.0 * vs, 13.0 * vs, -6.4 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 3.0 * vs, 13.0 * vs, -6.4 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 6.2, walkAmp: 0.50 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildHarborSealRig(materials, vs = 0.076, variantSeed = 0) {
  const id = 'harbor_seal';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const skinFn = (x, y, z) => (((x * 3 + y * 5 + z * 7) % 11 === 0) ? ms.spot : (((x + z) & 1) === 0 ? ms.skinA : ms.skinB));
    const bodyVol = new MicroVoxelVolume(11, 8, 19);
    sculptTaperedSegment(bodyVol, 5, 3.8, 2, 5, 4.0, 15, 2.4, 4.2, skinFn, MAT_MATTE);
    bodyVol.box(3, 1, 4, 7, 2, 15, ms.belly, MAT_MATTE);

    const headVol = new MicroVoxelVolume(9, 8, 8);
    headVol.ellipsoid(4, 3.8, 3.5, 3.0, 2.7, 3.0, skinFn, MAT_MATTE);
    headVol.ellipsoid(4, 3.0, 6.2, 2.0, 1.5, 1.6, ms.belly, MAT_MATTE);
    headVol.set(4, 3, 7, 0x16181c, MAT_MATTE);
    headVol.set(2, 5, 5, 0x111317, MAT_MATTE);
    headVol.set(6, 5, 5, 0x111317, MAT_MATTE);

    const foreFlipperLVol = new MicroVoxelVolume(6, 3, 6);
    foreFlipperLVol.box(0, 1, 1, 5, 1, 4, ms.skinA, MAT_MATTE);

    const foreFlipperRVol = new MicroVoxelVolume(6, 3, 6);
    foreFlipperRVol.box(0, 1, 1, 5, 1, 4, ms.skinA, MAT_MATTE);

    const tailFlukeVol = new MicroVoxelVolume(9, 3, 6);
    tailFlukeVol.box(1, 1, 2, 3, 1, 5, ms.skinA, MAT_MATTE);
    tailFlukeVol.box(5, 1, 2, 7, 1, 5, ms.skinA, MAT_MATTE);
    tailFlukeVol.box(0, 1, 0, 3, 1, 2, ms.skinB, MAT_MATTE);
    tailFlukeVol.box(5, 1, 0, 8, 1, 2, ms.skinB, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -3 * vs, z: -9.5 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -3 * vs, z: -2 * vs }, headVol),
      flipL: buildPartTemplate(cacheId, 'flipL', vs, { x: -5 * vs, y: -1 * vs, z: -2.5 * vs }, foreFlipperLVol),
      flipR: buildPartTemplate(cacheId, 'flipR', vs, { x: 0, y: -1 * vs, z: -2.5 * vs }, foreFlipperRVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -4 * vs, y: -1 * vs, z: -5 * vs }, tailFlukeVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 3.8 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 5.2 * vs, 7.6 * vs, parts.head, mats);
  const limbFL = makePartPivot('limbFL', -3.6 * vs, 2.2 * vs, 3.6 * vs, parts.flipL, mats);
  const limbFR = makePartPivot('limbFR', 3.6 * vs, 2.2 * vs, 3.6 * vs, parts.flipR, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 2.6 * vs, -8.2 * vs, parts.tail, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, tailPivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, limbFL, limbFR, tailPivot, isHorizontalFluke: true, walkFreq: 6.4, walkAmp: 0.36 },
    animateFiveTierNaturalFaunaRig
  );
}

/* --- TIER 5: COLOSSAL MEGAFAUNA (4.20m ~ 13.50m, voxelSize 0.145m ~ 0.21m) --- */

function buildBaleenWhaleRig(materials, vs = 0.195, variantSeed = 0) {
  const id = 'baleen_whale';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const backFn = dither2(ms.backA, ms.backB, 132);
    // Streamlined stepped micro-voxel whale hull + pleated ventral throat grooves!
    const bodyVol = new MicroVoxelVolume(19, 14, 38);
    sculptTaperedSegment(bodyVol, 9, 7.5, 3, 9, 7.5, 22, 2.8, 6.8, backFn, MAT_MATTE);
    sculptTaperedSegment(bodyVol, 9, 7.2, 22, 9, 6.2, 36, 6.8, 3.2, backFn, MAT_MATTE);
    // Pleated ventral throat grooves (alternating longitudinal micro-voxel ridges along lower jaw & throat)
    for (let z = 17; z <= 35; z++) {
      for (let x = 4; x <= 14; x++) {
        const pleatCol = (x & 1) === 0 ? ms.pleatA : ms.pleatB;
        const grooveY = z >= 31 ? 4 : (x & 1) === 0 ? 2 : 3;
        bodyVol.box(x, grooveY, z, x, 5, z, pleatCol, MAT_MATTE);
      }
    }
    // Small dorsal fin aft & paired blowholes on crown
    bodyVol.box(9, 12, 10, 9, 13, 13, ms.backA, MAT_MATTE);
    bodyVol.set(8, 12, 27, 0x101820, MAT_MATTE);
    bodyVol.set(10, 12, 27, 0x101820, MAT_MATTE);
    bodyVol.set(3, 7, 29, 0x0f172a, MAT_MATTE);
    bodyVol.set(15, 7, 29, 0x0f172a, MAT_MATTE);

    // Long scalloped pectoral flippers
    const finLVol = new MicroVoxelVolume(12, 3, 7);
    sculptTaperedSegment(finLVol, 11, 1, 4, 1, 1, 1, 2.1, 0.85, ms.backB, MAT_MATTE);
    finLVol.box(1, 1, 2, 8, 1, 3, ms.pleatA, MAT_MATTE);

    const finRVol = new MicroVoxelVolume(12, 3, 7);
    sculptTaperedSegment(finRVol, 0, 1, 4, 10, 1, 1, 2.1, 0.85, ms.backB, MAT_MATTE);
    finRVol.box(3, 1, 2, 10, 1, 3, ms.pleatA, MAT_MATTE);

    // Articulated tail peduncle + wide notched horizontal tail flukes!
    const tailFlukeVol = new MicroVoxelVolume(23, 5, 16);
    sculptTaperedSegment(tailFlukeVol, 11, 2, 14, 11, 2, 5, 2.6, 1.3, backFn, MAT_MATTE);
    sculptTaperedSegment(tailFlukeVol, 10, 2, 5, 1, 2, 1, 2.2, 0.9, ms.backA, MAT_MATTE);
    sculptTaperedSegment(tailFlukeVol, 12, 2, 5, 21, 2, 1, 2.2, 0.9, ms.backA, MAT_MATTE);
    // Central V-notch between left & right flukes
    tailFlukeVol.set(11, 2, 1, 0, 0);
    tailFlukeVol.set(11, 2, 2, 0, 0);

    // Stepped micro-voxel blowhole water-mist spout column!
    const spoutVol = new MicroVoxelVolume(9, 16, 9);
    sculptTaperedSegment(spoutVol, 4, 0, 4, 4, 12, 4, 1.1, 2.8, ms.mist, MAT_MATTE);
    for (const [sx, sy, sz] of [[2, 14, 4], [6, 14, 4], [4, 15, 2], [4, 15, 6], [3, 10, 6], [5, 11, 2]]) {
      spoutVol.sphere(sx, sy, sz, 1.1, 0xffffff, MAT_MATTE);
    }

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -9 * vs, y: -6.5 * vs, z: -19 * vs }, bodyVol),
      finL: buildPartTemplate(cacheId, 'finL', vs, { x: -11 * vs, y: -1 * vs, z: -3.5 * vs }, finLVol),
      finR: buildPartTemplate(cacheId, 'finR', vs, { x: 0, y: -1 * vs, z: -3.5 * vs }, finRVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -11 * vs, y: -2 * vs, z: -14 * vs }, tailFlukeVol),
      spout: buildPartTemplate(cacheId, 'spout', vs, { x: -4 * vs, y: 0, z: -4 * vs }, spoutVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 6.5 * vs, 2.0 * vs, parts.body, mats);
  const spoutPivot = makePartPivot('spoutPivot', 0, 6.2 * vs, 8.0 * vs, parts.spout, mats);
  spoutPivot.visible = false;
  bodyGroup.add(spoutPivot);
  const limbFL = makePartPivot('limbFL', -6.0 * vs, 4.2 * vs, 5.5 * vs, parts.finL, mats);
  const limbFR = makePartPivot('limbFR', 6.0 * vs, 4.2 * vs, 5.5 * vs, parts.finR, mats);
  const tailPivot = makePartPivot('tailPivot', 0, 6.5 * vs, -14.0 * vs, parts.tail, mats);
  root.add(bodyGroup, limbFL, limbFR, tailPivot);

  return attachStandardRigBindings(
    root,
    cacheId,
    'aquatic',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, spoutPivot, limbFL, limbFR, tailPivot, isHorizontalFluke: true, walkFreq: 2.8, walkAmp: 0.34 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildGiantSeaTurtleRig(materials, vs = 0.155, variantSeed = 0) {
  const id = 'giant_sea_turtle';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const shellFn = (x, y, z) => (((Math.floor(x / 4) + Math.floor(z / 5)) & 1) === 0 ? ms.shellA : ms.scute);
    const bodyVol = new MicroVoxelVolume(21, 10, 25);
    bodyVol.ellipsoid(10, 4.8, 12, 8.8, 4.0, 10.6, shellFn, MAT_MATTE);
    bodyVol.box(4, 1, 4, 16, 2, 20, ms.plastron, MAT_MATTE);

    const headVol = new MicroVoxelVolume(7, 6, 8);
    headVol.ellipsoid(3, 2.8, 4.2, 2.4, 2.1, 3.2, ms.skin, MAT_MATTE);
    headVol.set(1, 3, 6, 0x111317, MAT_MATTE);
    headVol.set(5, 3, 6, 0x111317, MAT_MATTE);

    const flipLVol = new MicroVoxelVolume(11, 3, 7);
    sculptTaperedSegment(flipLVol, 10, 1, 4, 1, 1, 1, 2.2, 0.9, ms.skin, MAT_MATTE);

    const flipRVol = new MicroVoxelVolume(11, 3, 7);
    sculptTaperedSegment(flipRVol, 0, 1, 4, 9, 1, 1, 2.2, 0.9, ms.skin, MAT_MATTE);

    const hindVol = new MicroVoxelVolume(5, 3, 6);
    hindVol.box(1, 1, 0, 3, 1, 5, ms.skin, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -10 * vs, y: -4 * vs, z: -12 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -3 * vs, y: -2.5 * vs, z: -1 * vs }, headVol),
      flipL: buildPartTemplate(cacheId, 'flipL', vs, { x: -10 * vs, y: -1 * vs, z: -3.5 * vs }, flipLVol),
      flipR: buildPartTemplate(cacheId, 'flipR', vs, { x: 0, y: -1 * vs, z: -3.5 * vs }, flipRVol),
      hind: buildPartTemplate(cacheId, 'hind', vs, { x: -2 * vs, y: -1 * vs, z: -5 * vs }, hindVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 4.8 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 4.8 * vs, 10.2 * vs, parts.head, mats);
  const limbFL = makePartPivot('limbFL', -7.2 * vs, 3.6 * vs, 5.8 * vs, parts.flipL, mats);
  const limbFR = makePartPivot('limbFR', 7.2 * vs, 3.6 * vs, 5.8 * vs, parts.flipR, mats);
  const limbBL = makePartPivot('limbBL', -4.5 * vs, 3.2 * vs, -9.8 * vs, parts.hind, mats);
  const limbBR = makePartPivot('limbBR', 4.5 * vs, 3.2 * vs, -9.8 * vs, parts.hind, mats);
  root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'aquatic',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 3.4, walkAmp: 0.40 },
    animateFiveTierNaturalFaunaRig
  );
}

function buildWoollyMammothRig(materials, vs = 0.165, variantSeed = 0) {
  const id = 'woolly_mammoth';
  const mats = resolveRigMaterials(materials);
  const pheno = resolveCreatureGeneticPhenotype(id, variantSeed);
  const cacheId = `${id}__m${pheno.coatMorphIndex}`;
  const ms = pheno.morphSpec || SPECIES_GENETIC_MORPH_CATALOG[id][0];

  const parts = getOrBuildCreatureParts(cacheId, vs, () => {
    const furFn = dither2(ms.furA, ms.furB, 134);
    const bodyVol = new MicroVoxelVolume(17, 17, 25);
    sculptTaperedSegment(bodyVol, 8, 9, 4, 8, 11, 19, 5.8, 7.2, furFn, MAT_MATTE);
    bodyVol.box(2, 2, 4, 14, 5, 20, ms.skirt, MAT_MATTE);

    const headVol = new MicroVoxelVolume(17, 15, 16);
    headVol.ellipsoid(8, 8.5, 4.5, 4.6, 5.4, 4.2, furFn, MAT_MATTE);
    headVol.box(2, 6, 2, 3, 10, 5, ms.skirt, MAT_MATTE);
    headVol.box(13, 6, 2, 14, 10, 5, ms.skirt, MAT_MATTE);
    // Long upward-curving stepped ivory tusks!
    sculptTaperedSegment(headVol, 5, 4.5, 6, 2.5, 3.0, 12.5, 1.25, 0.95, ms.tusk, MAT_MATTE);
    sculptTaperedSegment(headVol, 2.5, 3.0, 12.5, 4.0, 7.8, 14.8, 0.95, 0.6, ms.tusk, MAT_MATTE);
    sculptTaperedSegment(headVol, 11, 4.5, 6, 13.5, 3.0, 12.5, 1.25, 0.95, ms.tusk, MAT_MATTE);
    sculptTaperedSegment(headVol, 13.5, 3.0, 12.5, 12.0, 7.8, 14.8, 0.95, 0.6, ms.tusk, MAT_MATTE);
    headVol.set(5, 8, 7, 0x141210, MAT_MATTE);
    headVol.set(11, 8, 7, 0x141210, MAT_MATTE);

    const trunkVol = new MicroVoxelVolume(5, 14, 7);
    sculptTaperedSegment(trunkVol, 2, 13, 2, 2, 3, 4.5, 1.9, 1.2, furFn, MAT_MATTE);
    sculptTaperedSegment(trunkVol, 2, 3, 4.5, 2, 1, 2.5, 1.2, 0.9, ms.skirt, MAT_MATTE);

    const tailVol = new MicroVoxelVolume(3, 8, 3);
    tailVol.line(1, 7, 1, 1, 1, 1, 0.85, ms.skirt, MAT_MATTE);

    const legVol = new MicroVoxelVolume(6, 13, 6);
    sculptTaperedSegment(legVol, 2.5, 12, 2.5, 2.5, 1, 2.5, 2.5, 2.2, furFn, MAT_MATTE);
    legVol.box(1, 0, 1, 4, 2, 4, ms.skirt, MAT_MATTE);

    return {
      body: buildPartTemplate(cacheId, 'body', vs, { x: -8 * vs, y: -8 * vs, z: -12 * vs }, bodyVol),
      head: buildPartTemplate(cacheId, 'head', vs, { x: -8 * vs, y: -5 * vs, z: -2 * vs }, headVol),
      trunk: buildPartTemplate(cacheId, 'trunk', vs, { x: -2 * vs, y: -13 * vs, z: -2 * vs }, trunkVol),
      tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1 * vs, y: -7 * vs, z: -1 * vs }, tailVol),
      leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2.5 * vs, y: -12 * vs, z: -2.5 * vs }, legVol),
    };
  });

  const root = new THREE.Group();
  const bodyGroup = makePartPivot('bodyGroup', 0, 16.0 * vs, 0, parts.body, mats);
  const headPivot = makePartPivot('headPivot', 0, 19.2 * vs, 10.5 * vs, parts.head, mats);
  const trunkPivot = makePartPivot('trunkPivot', 0, 0.5 * vs, 4.8 * vs, parts.trunk, mats);
  headPivot.add(trunkPivot);
  const tailPivot = makePartPivot('tailPivot', 0, 15.0 * vs, -11.5 * vs, parts.tail, mats);
  const limbFL = makePartPivot('limbFL', -4.2 * vs, 12.0 * vs, 7.2 * vs, parts.leg, mats);
  const limbFR = makePartPivot('limbFR', 4.2 * vs, 12.0 * vs, 7.2 * vs, parts.leg, mats);
  const limbBL = makePartPivot('limbBL', -4.2 * vs, 12.0 * vs, -7.2 * vs, parts.leg, mats);
  const limbBR = makePartPivot('limbBR', 4.2 * vs, 12.0 * vs, -7.2 * vs, parts.leg, mats);
  root.add(bodyGroup, headPivot, tailPivot, limbFL, limbFR, limbBL, limbBR);

  return attachStandardRigBindings(
    root,
    cacheId,
    'quadruped',
    vs,
    variantSeed,
    { geneticPhenotype: pheno, rootRef: root, bodyGroup, headPivot, trunkPivot, tailPivot, limbFL, limbFR, limbBL, limbBR, walkFreq: 4.4, walkAmp: 0.42 },
    animateFiveTierNaturalFaunaRig
  );
}

const RAW_CREATURE_DEFINITIONS = [
  {
    id: 'owlbear',
    name: '枭熊',
    nameEn: 'Owlbear',
    rigCategory: 'quadruped',
    voxelSize: 0.086,
    icon: 'icon_skull',
    tags: ['beast', 'monstrosity', 'wild_shape', 'forest_apex'],
    lore: '兼具巨枭弯喙与暴熊躯干的森林霸主，也是高阶德鲁伊最具威慑力的荒野变形形态。',
    combatStats: {
      level: 5,
      maxHp: 59,
      ac: 14,
      speed: 10.5,
      abilities: { STR: 20, DEX: 12, CON: 17, INT: 3, WIS: 12, CHA: 7 },
      actions: ['basic_melee', 'cleave_strike', 'menacing_strike', 'act_shove'],
      xpReward: 450,
    },
    buildRigFn: buildOwlbearRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'dire_wolf',
    name: '恐狼',
    nameEn: 'Frostpine Dire Wolf',
    rigCategory: 'quadruped',
    voxelSize: 0.08,
    icon: 'icon_boot',
    tags: ['beast', 'companion', 'wild_shape', 'pack_hunter'],
    lore: '游荡于霜松峡谷的巨型恐狼，背脊耸立银霜刚毛，既可成为游侠忠实伙伴，亦成群狩猎旅人。',
    combatStats: {
      level: 3,
      maxHp: 37,
      ac: 14,
      speed: 12.0,
      abilities: { STR: 17, DEX: 15, CON: 15, INT: 3, WIS: 12, CHA: 7 },
      actions: ['basic_melee', 'menacing_strike', 'act_dash'],
      xpReward: 200,
    },
    buildRigFn: buildDireWolfRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'giant_phase_spider',
    name: '幽暗相位巨蛛',
    nameEn: 'Giant Phase Spider',
    rigCategory: 'arachnid',
    voxelSize: 0.08,
    icon: 'icon_misty',
    tags: ['monstrosity', 'underdark', 'ethereal', 'ambusher'],
    lore: '腹部流淌紫青以太裂隙的八足巨蛛，能在物质位面与以太位面间瞬移突袭猎物。',
    combatStats: {
      level: 4,
      maxHp: 36,
      ac: 14,
      speed: 10.0,
      abilities: { STR: 15, DEX: 16, CON: 13, INT: 6, WIS: 10, CHA: 6 },
      actions: ['basic_melee', 'poison_spray', 'act_jump'],
      xpReward: 320,
    },
    buildRigFn: buildGiantPhaseSpiderRig,
    animateRigFn: animatePhaseSpiderRig,
  },
  {
    id: 'myconid_sovereign',
    name: '蕈人共鸣长老',
    nameEn: 'Myconid Sovereign',
    rigCategory: 'biped',
    voxelSize: 0.085,
    icon: 'icon_heal',
    tags: ['plant', 'myconid', 'underdark', 'elder'],
    lore: '统御幽暗孢子群落的共鸣长老，宽阔菌盖下垂紫白菌褶，挥臂间散播心灵感应与幻觉孢子。',
    combatStats: {
      level: 5,
      maxHp: 54,
      ac: 13,
      speed: 7.5,
      abilities: { STR: 14, DEX: 10, CON: 16, INT: 13, WIS: 16, CHA: 12 },
      actions: ['basic_melee', 'poison_spray', 'sleep', 'healing_word'],
      xpReward: 420,
    },
    buildRigFn: buildMyconidSovereignRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'myconid_sprout',
    name: '荧光蕈人仆',
    nameEn: 'Bioluminescent Myconid Sprout',
    rigCategory: 'biped',
    voxelSize: 0.075,
    icon: 'icon_heal',
    tags: ['plant', 'myconid', 'underdark'],
    lore: '菌盖闪烁青紫微光的年幼蕈人侍从，依靠警戒孢子向群落传递入侵者的动向。',
    combatStats: {
      level: 1,
      maxHp: 14,
      ac: 11,
      speed: 6.5,
      abilities: { STR: 8, DEX: 11, CON: 12, INT: 8, WIS: 12, CHA: 7 },
      actions: ['basic_melee', 'poison_spray'],
      xpReward: 60,
    },
    buildRigFn: buildMyconidSproutRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'spectator_beholder',
    name: '镜壳兽守卫',
    nameEn: 'Glassback Sentinel',
    rigCategory: 'floating',
    voxelSize: 0.08,
    icon: 'icon_eye',
    tags: ['aberration', 'floating', 'arcane_guardian'],
    lore: '受古老契约召唤镇守秘库的浮空异怪，翡翠独眼可偏转法术，四根眼柄交替迸发射线。',
    combatStats: {
      level: 5,
      maxHp: 45,
      ac: 14,
      speed: 9.5,
      abilities: { STR: 8, DEX: 14, CON: 14, INT: 13, WIS: 14, CHA: 11 },
      actions: ['eldritch_blast', 'ray_of_frost', 'guiding_bolt', 'basic_melee'],
      xpReward: 460,
    },
    buildRigFn: buildSpectatorGlassbackRig,
    animateRigFn: animateGlassbackRig,
  },
  {
    id: 'quicksilver_golem',
    name: '裂冠水银构装魔像',
    nameEn: 'Shattered-Crown Quicksilver Golem',
    rigCategory: 'colossus',
    voxelSize: 0.088,
    icon: 'icon_shield',
    tags: ['construct', 'golem', 'heavy_armor', 'cinder_crown'],
    lore: '旧王朝铸造的重甲骑士魔像，厚重钢甲裂隙间奔涌发光炼金水银核心，不知疲倦与恐惧。',
    combatStats: {
      level: 6,
      maxHp: 78,
      ac: 18,
      speed: 7.5,
      abilities: { STR: 20, DEX: 9, CON: 19, INT: 4, WIS: 10, CHA: 3 },
      actions: ['basic_melee', 'cleave_strike', 'act_shove', 'thunderwave'],
      xpReward: 650,
    },
    buildRigFn: buildQuicksilverGolemRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'gnoll_fang_lord',
    name: '荒原豺狼人督军',
    nameEn: 'Wasteland Gnoll Fang Lord',
    rigCategory: 'biped',
    voxelSize: 0.085,
    icon: 'icon_sword',
    tags: ['humanoid', 'gnoll', 'warband_leader'],
    lore: '荒原劫掠狼群的嗜血督军，身披白骨刺甲，手持锯齿长戟与筋角长弓，击倒猎物后狂暴追击。',
    combatStats: {
      level: 4,
      maxHp: 44,
      ac: 15,
      speed: 9.5,
      abilities: { STR: 17, DEX: 14, CON: 15, INT: 8, WIS: 11, CHA: 9 },
      actions: ['basic_melee', 'cleave_strike', 'basic_ranged', 'pinning_shot'],
      xpReward: 320,
    },
    buildRigFn: buildGnollFangLordRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'bugbear_chieftain',
    name: '断崖熊地精酋长',
    nameEn: 'Crag Bugbear Chieftain',
    rigCategory: 'biped',
    voxelSize: 0.088,
    icon: 'icon_shove',
    tags: ['humanoid', 'goblinoid', 'chieftain'],
    lore: '盘踞断崖寨垒的巨型熊地精首领，臂展惊人，挥舞嵌满铁刺的晨星巨锤将敌人砸落深涧。',
    combatStats: {
      level: 4,
      maxHp: 52,
      ac: 16,
      speed: 9.0,
      abilities: { STR: 18, DEX: 14, CON: 16, INT: 9, WIS: 11, CHA: 10 },
      actions: ['basic_melee', 'menacing_strike', 'act_shove'],
      xpReward: 350,
    },
    buildRigFn: buildBugbearChieftainRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'duergar_hammerer',
    name: '灰矮人重锤卫',
    nameEn: 'Duergar Forge-Hammerer',
    rigCategory: 'biped',
    voxelSize: 0.08,
    icon: 'icon_fireball',
    tags: ['humanoid', 'dwarf', 'duergar', 'underdark'],
    lore: '来自深渊熔炉的灰肤矮人重甲卫士，白髯垂胸，手中黑铁战锤烙印着赤红炽热符文。',
    combatStats: {
      level: 4,
      maxHp: 42,
      ac: 17,
      speed: 7.5,
      abilities: { STR: 17, DEX: 11, CON: 16, INT: 11, WIS: 10, CHA: 9 },
      actions: ['basic_melee', 'burning_hands', 'act_shove', 'act_second_wind'],
      xpReward: 300,
    },
    buildRigFn: buildDuergarHammererRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'drow_shadowblade',
    name: '卓尔影刃刺客',
    nameEn: 'Drow Shadowblade Assassin',
    rigCategory: 'biped',
    voxelSize: 0.08,
    icon: 'icon_dip',
    tags: ['humanoid', 'elf', 'drow', 'underdark', 'assassin'],
    lore: '银发黑紫皮甲的幽暗地域卓尔刺客，双持涂满幽绿剧毒的黑曜短刃，自阴影中一击致命。',
    combatStats: {
      level: 5,
      maxHp: 38,
      ac: 16,
      speed: 10.5,
      abilities: { STR: 11, DEX: 18, CON: 13, INT: 13, WIS: 12, CHA: 13 },
      actions: ['basic_melee', 'sneak_attack', 'act_hide', 'poison_spray'],
      xpReward: 420,
    },
    buildRigFn: buildDrowShadowbladeRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'wight_death_knight',
    name: '断剑冢尸妖骑士',
    nameEn: 'Barrow Wight Death Knight',
    rigCategory: 'biped',
    voxelSize: 0.085,
    icon: 'icon_skull',
    tags: ['undead', 'knight', 'barrow_lord'],
    lore: '断剑古冢中苏醒的不死封臣，残破纹章披风在阴风中猎猎作响，角盔下闪烁冰蓝魂火。',
    combatStats: {
      level: 5,
      maxHp: 58,
      ac: 17,
      speed: 9.0,
      abilities: { STR: 18, DEX: 13, CON: 16, INT: 11, WIS: 12, CHA: 15 },
      actions: ['basic_melee', 'cleave_strike', 'ray_of_frost', 'hex'],
      xpReward: 500,
    },
    buildRigFn: buildWightDeathKnightRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'swamp_hag',
    name: '芦苇沼泽鬼婆',
    nameEn: 'Reedfen Swamp Hag',
    rigCategory: 'biped',
    voxelSize: 0.082,
    icon: 'icon_scroll',
    tags: ['fey', 'hag', 'spellcaster', 'swamp'],
    lore: '佝偻潜伏于芦苇毒沼的诡诈鬼婆，枯爪缠绕恶毒诅咒，手杖悬吊幽青鬼火沼灯引诱迷途者。',
    combatStats: {
      level: 5,
      maxHp: 49,
      ac: 15,
      speed: 9.0,
      abilities: { STR: 16, DEX: 13, CON: 15, INT: 14, WIS: 15, CHA: 16 },
      actions: ['basic_melee', 'eldritch_blast', 'hex', 'sleep', 'poison_spray'],
      xpReward: 480,
    },
    buildRigFn: buildSwampHagRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'inquisitor_justiciar',
    name: '白银黎明审判骑士',
    nameEn: 'Silver Dawn Inquisitor Justiciar',
    rigCategory: 'biped',
    voxelSize: 0.085,
    icon: 'icon_chalice',
    tags: ['humanoid', 'paladin', 'silver_dawn', 'radiant'],
    lore: '身披白银绯红重铠的教团审判官，高举翼日圣徽塔盾与圣光钉头锤，对一切异端降下烈阳裁决。',
    combatStats: {
      level: 5,
      maxHp: 56,
      ac: 18,
      speed: 9.0,
      abilities: { STR: 17, DEX: 10, CON: 15, INT: 11, WIS: 14, CHA: 16 },
      actions: ['basic_melee', 'guiding_bolt', 'sacred_flame', 'cure_wounds'],
      xpReward: 480,
    },
    buildRigFn: buildInquisitorJusticiarRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'blackwake_corsair',
    name: '黑帆走私海盗',
    nameEn: 'Blackwake Smuggler Corsair',
    rigCategory: 'biped',
    voxelSize: 0.082,
    icon: 'icon_sword',
    tags: ['humanoid', 'pirate', 'blackwake'],
    lore: '横行暗礁河口与黑市的黑帆海盗老手，头戴三角帽与绯红头巾，右手弯刀左手炼金手弩。',
    combatStats: {
      level: 3,
      maxHp: 32,
      ac: 15,
      speed: 9.5,
      abilities: { STR: 13, DEX: 16, CON: 13, INT: 11, WIS: 11, CHA: 13 },
      actions: ['basic_melee', 'basic_ranged', 'sneak_attack', 'act_disengage'],
      xpReward: 220,
    },
    buildRigFn: buildBlackwakeCorsairRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'ice_troll',
    name: '霜脊寒冰巨魔',
    nameEn: 'Frostridge Ice Troll',
    rigCategory: 'colossus',
    voxelSize: 0.09,
    icon: 'icon_skull',
    tags: ['giant', 'troll', 'cold', 'regenerator'],
    lore: '霜脊雪线上的佝偻冰蓝巨魔，修长利爪几近垂地，除非遭受烈焰灼烧否则伤口会急速再生。',
    combatStats: {
      level: 6,
      maxHp: 74,
      ac: 15,
      speed: 9.5,
      abilities: { STR: 19, DEX: 13, CON: 20, INT: 7, WIS: 9, CHA: 7 },
      actions: ['basic_melee', 'cleave_strike', 'ray_of_frost', 'act_second_wind'],
      xpReward: 620,
    },
    buildRigFn: buildIceTrollRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'bronze_wyrmling',
    name: '青铜幼龙',
    nameEn: 'Bronze Dragon Wyrmling',
    rigCategory: 'quadruped',
    voxelSize: 0.08,
    icon: 'icon_lightning',
    tags: ['dragon', 'metallic_dragon', 'lightning', 'flying'],
    lore: '鳞甲闪烁青铜与绿锈光泽的风暴幼龙，双翼鼓动海风，颌间凝聚刺目雷霆吐息。',
    combatStats: {
      level: 4,
      maxHp: 42,
      ac: 17,
      speed: 10.5,
      abilities: { STR: 17, DEX: 10, CON: 15, INT: 12, WIS: 11, CHA: 15 },
      actions: ['basic_melee', 'thunderwave', 'guiding_bolt', 'act_shove'],
      xpReward: 380,
    },
    buildRigFn: (materials, vs, seed) =>
      buildWyrmlingDragonRig('bronze_wyrmling', materials, vs, seed, BRONZE_WYRMLING_PALETTE),
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'red_wyrmling',
    name: '绯焰幼龙',
    nameEn: 'Crimson Flame Red Wyrmling',
    rigCategory: 'quadruped',
    voxelSize: 0.082,
    icon: 'icon_fireball',
    tags: ['dragon', 'chromatic_dragon', 'fire', 'flying'],
    lore: '盘踞余烬裂谷的暴烈红龙幼崽，绯红鳞甲间蒸腾硫磺热浪，振翼俯冲时喷吐焚尽万物的烈焰。',
    combatStats: {
      level: 5,
      maxHp: 56,
      ac: 17,
      speed: 10.5,
      abilities: { STR: 19, DEX: 10, CON: 17, INT: 12, WIS: 11, CHA: 15 },
      actions: ['basic_melee', 'burning_hands', 'fire_bolt', 'menacing_strike'],
      xpReward: 520,
    },
    buildRigFn: (materials, vs, seed) =>
      buildWyrmlingDragonRig('red_wyrmling', materials, vs, seed, RED_WYRMLING_PALETTE),
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'treant_guardian',
    name: '古橡树人守卫',
    nameEn: 'Ancient Autumn-Oak Treant Guardian',
    rigCategory: 'colossus',
    voxelSize: 0.09,
    icon: 'icon_shield',
    tags: ['plant', 'colossus', 'forest_guardian'],
    lore: '扎根秋叶古林数百年的橡木树人，金红树冠如炬，深邃树洞面孔中燃烧着琥珀林魂之光。',
    combatStats: {
      level: 6,
      maxHp: 86,
      ac: 16,
      speed: 7.5,
      abilities: { STR: 21, DEX: 8, CON: 20, INT: 12, WIS: 16, CHA: 12 },
      actions: ['basic_melee', 'cleave_strike', 'act_shove', 'healing_word'],
      xpReward: 700,
    },
    buildRigFn: buildTreantGuardianRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'obsidian_avatar',
    name: '烬冠深渊化身',
    nameEn: 'Avatar of the Cinder Crown',
    rigCategory: 'colossus',
    voxelSize: 0.09,
    icon: 'icon_fireball',
    tags: ['fiend', 'boss', 'colossus', 'cinder_crown', 'endgame'],
    lore: '《烬冠之门》终局苏醒的深渊君主化身，黑曜巨角之上悬浮破碎铁冠烈焰光环，挥动裂隙巨剑审判凡世。',
    combatStats: {
      level: 8,
      maxHp: 148,
      ac: 19,
      speed: 9.5,
      abilities: { STR: 22, DEX: 14, CON: 22, INT: 18, WIS: 17, CHA: 20 },
      actions: ['basic_melee', 'cleave_strike', 'burning_hands', 'eldritch_blast', 'thunderwave'],
      xpReward: 1800,
    },
    buildRigFn: buildObsidianAvatarRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'red_stag',
    name: '赤鹿',
    nameEn: 'Golden-Oak Antlered Red Stag',
    rigCategory: 'quadruped',
    voxelSize: 0.052,
    icon: 'icon_heal',
    tags: ['beast', 'wildlife', 'herbivore', 'huntable', 'speak_with_animals', 'forest'],
    lore: '栖息于金秋古橡圣林与翠环林间的雄壮赤鹿，头顶多叉象牙白冠冕鹿角，背缀雪白梅花夏斑与黑亮湿润鼻吻，警觉敏锐，亦会向温和的德鲁伊指引林间秘宝。',
    combatStats: {
      level: 2,
      maxHp: 22,
      ac: 13,
      speed: 12.5,
      abilities: { STR: 14, DEX: 16, CON: 13, INT: 3, WIS: 14, CHA: 10 },
      actions: ['basic_melee', 'act_dash'],
      xpReward: 75,
    },
    buildRigFn: buildRedStagRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'forest_doe',
    name: '母鹿',
    nameEn: 'Dappled Autumn Forest Doe',
    rigCategory: 'quadruped',
    voxelSize: 0.048,
    icon: 'icon_heal',
    tags: ['beast', 'wildlife', 'herbivore', 'huntable', 'speak_with_animals', 'forest'],
    lore: '毛色如暖栗流金、背缀雪白梅花斑点的温顺牝鹿，常与赤鹿结伴在林间溪畔低头饮水。',
    combatStats: {
      level: 1,
      maxHp: 15,
      ac: 13,
      speed: 13.0,
      abilities: { STR: 11, DEX: 17, CON: 12, INT: 3, WIS: 14, CHA: 11 },
      actions: ['act_dash', 'basic_melee'],
      xpReward: 45,
    },
    buildRigFn: buildForestDoeRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'wild_boar',
    name: '野猪',
    sizeTier: 'medium_herd_predator',
    nameEn: 'Oakwood Tusked Wild Boar',
    rigCategory: 'quadruped',
    voxelSize: 0.05,
    icon: 'icon_shove',
    tags: ['beast', 'wildlife', 'forager', 'huntable', 'speak_with_animals', 'truffle_finder'],
    lore: '背耸黑褐刚毛、长有上翻象牙白弯獠牙的橡木林野猪，最擅长用粗壮猪吻拱出深埋树根下的极品黑松露。',
    combatStats: {
      level: 2,
      maxHp: 24,
      ac: 12,
      speed: 10.0,
      abilities: { STR: 15, DEX: 11, CON: 15, INT: 2, WIS: 11, CHA: 5 },
      actions: ['basic_melee', 'act_shove'],
      xpReward: 85,
    },
    buildRigFn: buildWildBoarRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'red_fox',
    name: '赤狐',
    nameEn: 'Brush-Tailed Meadow Red Fox',
    rigCategory: 'quadruped',
    voxelSize: 0.044,
    icon: 'icon_boot',
    tags: ['beast', 'wildlife', 'forager', 'huntable', 'speak_with_animals', 'meadow'],
    lore: '披着火红皮毛与白尖蓬松大尾的机敏赤狐，穿梭于金麦梯田与林缘草甸，投喂浆果或交谈可获知隐秘藏宝树洞。',
    combatStats: {
      level: 1,
      maxHp: 11,
      ac: 14,
      speed: 12.5,
      abilities: { STR: 8, DEX: 17, CON: 11, INT: 4, WIS: 14, CHA: 11 },
      actions: ['basic_melee', 'act_dash'],
      xpReward: 40,
    },
    buildRigFn: buildRedFoxRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'snow_hare',
    name: '雪兔',
    nameEn: 'Frostridge Long-Eared Snow Hare',
    rigCategory: 'quadruped',
    voxelSize: 0.042,
    icon: 'icon_boot',
    tags: ['beast', 'wildlife', 'herbivore', 'huntable', 'speak_with_animals', 'alpine'],
    lore: '栖息于高地草甸与霜脊山麓的雪白长耳野兔，风吹草动便竖起黑尖长耳轻盈跳跃入林。',
    combatStats: {
      level: 1,
      maxHp: 7,
      ac: 14,
      speed: 13.0,
      abilities: { STR: 5, DEX: 18, CON: 10, INT: 2, WIS: 13, CHA: 10 },
      actions: ['act_dash'],
      xpReward: 25,
    },
    buildRigFn: buildSnowHareRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'highland_ibex',
    name: '盘羊',
    nameEn: 'Crag-Horn Highland Ibex',
    rigCategory: 'quadruped',
    voxelSize: 0.052,
    icon: 'icon_jump',
    tags: ['beast', 'wildlife', 'herbivore', 'huntable', 'speak_with_animals', 'cliff_dweller'],
    lore: '顶着巨大横棱螺旋弯角的高山盘羊，如履平地般伫立在峡谷断崖与玄武岩柱峭壁边缘俯瞰云海。',
    combatStats: {
      level: 2,
      maxHp: 24,
      ac: 13,
      speed: 11.0,
      abilities: { STR: 15, DEX: 15, CON: 15, INT: 2, WIS: 13, CHA: 7 },
      actions: ['basic_melee', 'act_shove', 'act_jump'],
      xpReward: 80,
    },
    buildRigFn: buildHighlandIbexRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'river_mallard',
    name: '野鸭',
    nameEn: 'Emerald-Crest River Mallard',
    rigCategory: 'waterfowl',
    voxelSize: 0.042,
    icon: 'icon_misty',
    tags: ['beast', 'wildlife', 'waterfowl', 'huntable', 'speak_with_animals', 'aquatic_surface'],
    lore: '鸭首闪烁翠绿缎光、黄喙橙蹼的浮水野鸭，常三五成群在水车峡谷外河湾与垂柳芦荡悠然划水。',
    combatStats: {
      level: 1,
      maxHp: 8,
      ac: 13,
      speed: 10.5,
      abilities: { STR: 5, DEX: 16, CON: 10, INT: 2, WIS: 13, CHA: 9 },
      actions: ['act_dash'],
      xpReward: 25,
    },
    buildRigFn: buildRiverMallardRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'white_heron',
    name: '白鹭',
    nameEn: 'Shoal-Wading White Heron',
    rigCategory: 'waterfowl',
    voxelSize: 0.045,
    icon: 'icon_misty',
    tags: ['beast', 'wildlife', 'waterfowl', 'wader', 'speak_with_animals', 'fishing_guide'],
    lore: '羽衣胜雪、冠羽飘逸的修长涉禽，常单腿独立于灰港三角洲与沉钟水庭浅滩，落喙之处必有肥美鱼群。',
    combatStats: {
      level: 1,
      maxHp: 10,
      ac: 13,
      speed: 11.0,
      abilities: { STR: 6, DEX: 16, CON: 10, INT: 3, WIS: 15, CHA: 11 },
      actions: ['basic_melee', 'act_dash'],
      xpReward: 30,
    },
    buildRigFn: buildWhiteHeronRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'woodland_pheasant',
    name: '锦鸡',
    nameEn: 'Gilded-Plume Woodland Pheasant',
    rigCategory: 'waterfowl',
    voxelSize: 0.042,
    icon: 'icon_boot',
    tags: ['beast', 'wildlife', 'poultry', 'huntable', 'speak_with_animals', 'meadow'],
    lore: '拖着斑斓修长尾翎与金绿冠羽的林间山鸡，是四国酒馆炉烤野禽料理最推崇的上等食材。',
    combatStats: {
      level: 1,
      maxHp: 8,
      ac: 13,
      speed: 11.0,
      abilities: { STR: 5, DEX: 16, CON: 10, INT: 2, WIS: 12, CHA: 9 },
      actions: ['act_dash'],
      xpReward: 25,
    },
    buildRigFn: buildWoodlandPheasantRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'swimming_fish_school',
    name: '游鱼群',
    nameEn: 'Underwater River Trout, Koi & Salmon School',
    rigCategory: 'aquatic_school',
    voxelSize: 0.042,
    icon: 'icon_chalice',
    tags: ['beast', 'aquatic', 'fish_school', 'fishing_target', 'underwater'],
    lore: '在水面下成群游弋摆尾的绯带虹鳟、锦鳞金鲤与急流银鲑，环绕各大垂钓点沿8字水纹穿梭觅食。',
    combatStats: {
      level: 1,
      maxHp: 6,
      ac: 12,
      speed: 9.0,
      abilities: { STR: 4, DEX: 17, CON: 10, INT: 1, WIS: 12, CHA: 6 },
      actions: ['act_dash'],
      xpReward: 20,
    },
    buildRigFn: buildSwimmingFishSchoolRig,
    animateRigFn: animateUnderwaterFishSchoolRig,
  },
  {
    id: 'golden_koi_solo',
    name: '锦鲤',
    nameEn: 'Auspicious Monarch Golden Koi',
    rigCategory: 'aquatic_school',
    voxelSize: 0.045,
    icon: 'icon_crown',
    tags: ['beast', 'aquatic', 'fish_school', 'legendary_fish', 'fishing_target', 'underwater'],
    lore: '唯有在灵泉钙华池与古老水庭深潭方能一见的红白金三色锦鲤鱼王，钓获者可烹制传说级御膳。',
    combatStats: {
      level: 2,
      maxHp: 14,
      ac: 15,
      speed: 10.5,
      abilities: { STR: 8, DEX: 18, CON: 12, INT: 3, WIS: 15, CHA: 14 },
      actions: ['act_dash'],
      xpReward: 120,
    },
    buildRigFn: buildGoldenKoiSoloRig,
    animateRigFn: animateUnderwaterFishSchoolRig,
  },
  {
    id: 'emerald_slime',
    name: '翠露结晶史莱姆',
    nameEn: 'Emerald Dew Crystal Slime',
    rigCategory: 'slime',
    voxelSize: 0.046,
    icon: 'icon_potion',
    tags: ['ooze', 'jrpg_slime', 'elemental_nature', 'culinary_gelatin'],
    lore: '日系奇幻王道森林魔物，晶莹半透明的翠绿果冻躯体中悬浮着旋转发光的风森元素晶核，跳跃时Q弹灵动。',
    combatStats: {
      level: 2,
      maxHp: 20,
      ac: 12,
      speed: 8.5,
      abilities: { STR: 11, DEX: 13, CON: 14, INT: 4, WIS: 10, CHA: 12 },
      actions: ['basic_melee', 'acid_splash', 'act_jump'],
      xpReward: 95,
    },
    buildRigFn: (materials, vs, seed) =>
      buildElementalSlimeRig('emerald_slime', materials, vs, seed, EMERALD_SLIME_SPEC),
    animateRigFn: animateJrpgSlimeRig,
  },
  {
    id: 'ruby_flame_slime',
    name: '红莲火结晶史莱姆',
    nameEn: 'Ruby Lotus Flame Slime',
    rigCategory: 'slime',
    voxelSize: 0.048,
    icon: 'icon_fireball',
    tags: ['ooze', 'jrpg_slime', 'elemental_fire', 'fire'],
    lore: '栖息于地热沸泉与黑曜裂谷的绯红果冻魔物，顶冠跳动着小巧火苗，体内赤金火莲晶核散发着辛香暖意。',
    combatStats: {
      level: 3,
      maxHp: 28,
      ac: 13,
      speed: 9.0,
      abilities: { STR: 12, DEX: 14, CON: 15, INT: 4, WIS: 10, CHA: 12 },
      actions: ['basic_melee', 'fire_bolt', 'burning_hands', 'act_jump'],
      xpReward: 165,
    },
    buildRigFn: (materials, vs, seed) =>
      buildElementalSlimeRig('ruby_flame_slime', materials, vs, seed, RUBY_FLAME_SLIME_SPEC),
    animateRigFn: animateJrpgSlimeRig,
  },
  {
    id: 'sapphire_frost_slime',
    name: '霜华冰晶史莱姆',
    nameEn: 'Sapphire Rime Frost Slime',
    rigCategory: 'slime',
    voxelSize: 0.046,
    icon: 'icon_frost',
    tags: ['ooze', 'jrpg_slime', 'elemental_cold', 'cold'],
    lore: '凝结霜脊冰川灵气的冰蓝半透明史莱姆，体内悬浮六棱寒霜晶核，其凝露是制作冰镇甜品的绝佳基底。',
    combatStats: {
      level: 3,
      maxHp: 26,
      ac: 13,
      speed: 8.5,
      abilities: { STR: 11, DEX: 14, CON: 15, INT: 4, WIS: 11, CHA: 12 },
      actions: ['basic_melee', 'ray_of_frost', 'act_jump'],
      xpReward: 160,
    },
    buildRigFn: (materials, vs, seed) =>
      buildElementalSlimeRig('sapphire_frost_slime', materials, vs, seed, SAPPHIRE_FROST_SLIME_SPEC),
    animateRigFn: animateJrpgSlimeRig,
  },
  {
    id: 'metal_king_slime',
    name: '秘银皇冠金属史莱姆',
    nameEn: 'Veinsilver-Crowned Coinclam',
    rigCategory: 'slime',
    voxelSize: 0.05,
    icon: 'icon_crown',
    tags: ['ooze', 'jrpg_slime', 'rare_metal_slime', 'high_defense', 'jackpot_xp'],
    lore: '极罕见现身于秘银矿脉与古遗迹的液态秘银史莱姆，佩戴镶嵌红蓝翠三色宝石的精巧三尖鎏金王冠，护甲奇高且机敏善逃，击败可获海量经验与纯耀秘银！',
    combatStats: {
      level: 6,
      maxHp: 18,
      ac: 22,
      speed: 14.0,
      abilities: { STR: 10, DEX: 22, CON: 18, INT: 8, WIS: 16, CHA: 18 },
      actions: ['basic_melee', 'act_dash', 'act_disengage'],
      xpReward: 2500,
    },
    buildRigFn: (materials, vs, seed) =>
      buildElementalSlimeRig('metal_king_slime', materials, vs, seed, METAL_KING_SLIME_SPEC),
    animateRigFn: animateJrpgSlimeRig,
  },
  {
    id: 'treasure_mimic',
    name: '伪装贪婪宝箱怪',
    nameEn: 'Avaricious Ironbound Treasure Mimic',
    rigCategory: 'mimic',
    voxelSize: 0.05,
    icon: 'icon_skull',
    tags: ['monstrosity', 'jrpg_classic', 'mimic', 'ambusher', 'dungeon_encounter'],
    lore: '完美伪装成铁箍橡木宝箱的贪婪魔物，一旦冒险者伸手触碰便猛然掀盖，露出交错惨白利齿、猩红长舌与箱内邪恶魔眼。',
    combatStats: {
      level: 4,
      maxHp: 48,
      ac: 15,
      speed: 7.5,
      abilities: { STR: 17, DEX: 12, CON: 16, INT: 7, WIS: 13, CHA: 8 },
      actions: ['basic_melee', 'menacing_strike', 'acid_splash'],
      xpReward: 420,
    },
    buildRigFn: buildTreasureMimicRig,
    animateRigFn: animateTreasureMimicRig,
  },
  {
    id: 'giant_river_crab',
    name: '大河蟹',
    nameEn: 'Greyhaven Ironclaw Giant Crab',
    rigCategory: 'crustacean',
    voxelSize: 0.052,
    icon: 'icon_shield',
    tags: ['beast', 'crustacean', 'river_monster', 'gourmet_seafood'],
    lore: '横行于灰港河湾与沉船浅滩的重甲巨蟹，右螯如攻城铁锤般硕大不对称，甲壳下蕴藏着令全大陆老饕垂涎的极品雪蟹黄。',
    combatStats: {
      level: 3,
      maxHp: 38,
      ac: 16,
      speed: 8.5,
      abilities: { STR: 17, DEX: 12, CON: 16, INT: 2, WIS: 11, CHA: 4 },
      actions: ['basic_melee', 'cleave_strike', 'act_shove'],
      xpReward: 240,
    },
    buildRigFn: buildGiantRiverCrabRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'griffon_skyhunter',
    name: '狮鹫巡天兽',
    nameEn: 'High-Crag Griffon Skyhunter',
    rigCategory: 'quadruped',
    voxelSize: 0.055,
    icon: 'icon_sun',
    tags: ['monstrosity', 'flying', 'highland_apex', 'griffon'],
    lore: '鹰首金喙、洁白巨翼与雄狮躯干合一的高地天空霸主，常筑巢于赤砂石桥与风车高崖，振翼俯冲之势如雷霆万钧。',
    combatStats: {
      level: 5,
      maxHp: 58,
      ac: 15,
      speed: 12.0,
      abilities: { STR: 18, DEX: 15, CON: 16, INT: 4, WIS: 14, CHA: 10 },
      actions: ['basic_melee', 'cleave_strike', 'menacing_strike', 'act_jump'],
      xpReward: 480,
    },
    buildRigFn: buildGriffonSkyhunterRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'frost_winter_wolf',
    name: '雪狼',
    nameEn: 'Frostridge Glacial Winter Wolf',
    rigCategory: 'quadruped',
    voxelSize: 0.054,
    icon: 'icon_frost',
    tags: ['monstrosity', 'cold', 'pack_hunter', 'alpine_predator'],
    lore: '统治霜脊雪线与古龙荒原的极寒巨狼，霜白鬃毛如冰晶炸立，冰蓝双眸洞穿风雪，吐息可瞬间冻结猎物。',
    combatStats: {
      level: 4,
      maxHp: 46,
      ac: 14,
      speed: 12.5,
      abilities: { STR: 18, DEX: 14, CON: 16, INT: 7, WIS: 12, CHA: 8 },
      actions: ['basic_melee', 'ray_of_frost', 'menacing_strike', 'act_dash'],
      xpReward: 360,
    },
    buildRigFn: buildFrostWinterWolfRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'mossback_tortoise',
    name: '苔背古树巨陆龟',
    nameEn: 'Ancient Bonsai-Mossback Great Tortoise',
    rigCategory: 'quadruped',
    voxelSize: 0.055,
    icon: 'icon_shield',
    tags: ['beast', 'ancient_fauna', 'living_ecosystem', 'speak_with_animals'],
    lore: '寿逾百载的温厚奇幻巨陆龟，宽阔六角岩甲上生长着微缩盆景红枫、荧光灵蕈与伴生秘银发光晶簇，宛如一座缓缓移动的微缩生态岛屿。',
    combatStats: {
      level: 5,
      maxHp: 72,
      ac: 18,
      speed: 5.5,
      abilities: { STR: 19, DEX: 7, CON: 20, INT: 5, WIS: 16, CHA: 11 },
      actions: ['basic_melee', 'act_shove'],
      xpReward: 420,
    },
    buildRigFn: buildMossbackTortoiseRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'wild_mustang_herd',
    name: '野马',
    nameEn: 'Plains Wild Mustang',
    rigCategory: 'quadruped',
    voxelSize: 0.052,
    icon: 'icon_boot',
    tags: ['beast', 'wildlife', 'herbivore', 'tameable_mount', 'plains', 'equine'],
    lore: '驰骋于冲积平原与金穗草甸的野生骏马群，拥有枣红、乌黑、雪青连钱与沙金多态毛色，投喂农庄胡萝卜或红苹果可温和驯服为骑乘坐骑。',
    combatStats: { level: 2, maxHp: 28, ac: 13, speed: 14.5, xpReward: 80 },
    buildRigFn: buildWildMustangHerdRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'meadow_donkey',
    name: '毛驴',
    nameEn: 'Meadow Dorsal-Cross Donkey',
    rigCategory: 'quadruped',
    voxelSize: 0.048,
    icon: 'icon_boot',
    tags: ['beast', 'wildlife', 'herbivore', 'tameable_pack_beast', 'hills', 'road_working_beast'],
    lore: '温顺耐劳的浅灰与栗褐十字背纹长耳毛驴，既成群栖息于丘陵草甸，亦常背负双侧竹编货篓随游方货郎行走官道，驯服后可充当队伍负重驮驴与代步坐骑。',
    combatStats: { level: 1, maxHp: 22, ac: 12, speed: 10.5, xpReward: 50 },
    buildRigFn: buildMeadowDonkeyRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'pasture_wool_sheep',
    name: '牧场绵羊',
    nameEn: 'Rolling-Meadow Wool Sheep',
    rigCategory: 'quadruped',
    voxelSize: 0.046,
    icon: 'icon_heal',
    tags: ['beast', 'wildlife', 'herbivore', 'pasture_flock', 'plains', 'hills'],
    lore: '丘陵与草场成群觅食的蓬松卷毛绵羊，具有奶油白、黑面乌蹄与暖褐花斑等遗传色型。',
    combatStats: { level: 1, maxHp: 14, ac: 11, speed: 9.0, xpReward: 30 },
    buildRigFn: buildPastureWoolSheepRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'shepherd_collie_dog',
    name: '牧羊犬',
    nameEn: 'Meadow Shepherd Collie',
    rigCategory: 'quadruped',
    voxelSize: 0.045,
    icon: 'icon_boot',
    tags: ['beast', 'companion', 'shepherd', 'plains', 'hills'],
    lore: '围绕绵羊群轻快奔跑护卫的聪明巡牧犬，披着洁白颈领毛与黑白或金貂色皮毛，对善意旅人摇尾示好。',
    combatStats: { level: 2, maxHp: 20, ac: 14, speed: 12.5, xpReward: 45 },
    buildRigFn: buildShepherdCollieDogRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'coastal_seagull',
    name: '海岸海鸥',
    nameEn: 'Sea-Cliff Soaring Gull & Gannet',
    rigCategory: 'waterfowl',
    voxelSize: 0.042,
    icon: 'icon_misty',
    tags: ['beast', 'wildlife', 'seabird', 'ocean', 'coastal'],
    lore: '仅在南部碧海、金沙滩与海蚀崖顶乘海风盘旋滑翔的海鸥与金冠塘鹅群，鸣声清越。',
    combatStats: { level: 1, maxHp: 9, ac: 13, speed: 12.5, xpReward: 25 },
    buildRigFn: buildCoastalSeagullRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'beach_sand_crab',
    name: '沙蟹',
    nameEn: 'Golden-Shoal Beach Sand Crab',
    rigCategory: 'crustacean',
    voxelSize: 0.042,
    icon: 'icon_shield',
    tags: ['beast', 'wildlife', 'crustacean', 'ocean', 'beach'],
    lore: '竖起潜望镜般高眼柄在南部海滩潮间带横向疾走的海蟹，甲壳呈珊瑚橙与沙金斑纹。',
    combatStats: { level: 1, maxHp: 12, ac: 14, speed: 9.5, xpReward: 35 },
    buildRigFn: buildBeachSandCrabRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'offshore_leaping_dolphin',
    name: '海豚',
    nameEn: 'Offshore Wave-Leaping Dolphin',
    rigCategory: 'aquatic_school',
    voxelSize: 0.050,
    icon: 'icon_chalice',
    tags: ['beast', 'aquatic', 'marine_mammal', 'ocean'],
    lore: '成双结伴游弋于南部近海深水区的流线型宽吻海豚，时而跃出碧蓝海浪划出银亮水弧。',
    combatStats: { level: 2, maxHp: 26, ac: 14, speed: 13.5, xpReward: 65 },
    buildRigFn: buildOffshoreLeapingDolphinRig,
    animateRigFn: animateUnderwaterFishSchoolRig,
  },
  {
    id: 'plateau_woolly_yak',
    name: '高原长毛牦牛',
    nameEn: 'Tectonic-Plateau Woolly Yak',
    rigCategory: 'quadruped',
    voxelSize: 0.058,
    icon: 'icon_shield',
    tags: ['beast', 'wildlife', 'herbivore', 'tameable_pack_beast', 'plateau', 'snow_mountain'],
    lore: '断层高原与寒风台地上结群缓行的披毛巨角牦牛，腹侧垂地长毛抵御严寒，投喂岩盐与牧草可驯服为重装高原骑乘驮兽。',
    combatStats: { level: 3, maxHp: 48, ac: 14, speed: 9.5, xpReward: 135 },
    buildRigFn: buildPlateauWoollyYakRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'wild_cliff_griffon',
    name: '高崖筑巢野生狮鹫',
    nameEn: 'High-Peak Nesting Wild Griffon',
    rigCategory: 'quadruped',
    voxelSize: 0.058,
    icon: 'icon_jump',
    tags: ['beast', 'monstrosity', 'flying', 'tameable_mount', 'high_mountain', 'snow_mountain'],
    lore: '筑巢并盘旋于巍峨雪山与崇山孤峰绝顶的野生狮鹫，兼具鹰首雪翼与雄狮后躯，奉上鲜嫩鹿肉并通过驯兽检定即可驯服解锁高空飞行骑乘。',
    combatStats: { level: 5, maxHp: 64, ac: 15, speed: 13.5, xpReward: 460 },
    buildRigFn: buildWildCliffGriffonRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'highland_hunting_falcon',
    name: '游隼',
    nameEn: 'Highland Sky-Scout Falcon',
    rigCategory: 'waterfowl',
    voxelSize: 0.042,
    icon: 'icon_eye',
    tags: ['beast', 'wildlife', 'raptor', 'treasure_scout', 'plateau', 'high_mountain'],
    lore: '目光如炬的高原游隼与海东青，投喂肉干后可振翅升空盘旋侦察，为队伍高亮标记附近隐藏的稀有秘银矿脉与秘境宝箱。',
    combatStats: { level: 2, maxHp: 14, ac: 15, speed: 15.0, xpReward: 55 },
    buildRigFn: buildHighlandHuntingFalconRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'glacial_mammoth_calf',
    name: '小猛犸象',
    nameEn: 'Glacial Tundra Woolly Mammoth Calf',
    rigCategory: 'quadruped',
    voxelSize: 0.056,
    icon: 'icon_frost',
    tags: ['beast', 'wildlife', 'herbivore', 'snow_mountain', 'arctic'],
    lore: '披覆厚实棕红或霜灰长绒毛的极寒冰原猛犸幼象，卷动灵活长鼻在雪松林缘刨雪觅食冰绒草。',
    combatStats: { level: 3, maxHp: 52, ac: 14, speed: 9.0, xpReward: 150 },
    buildRigFn: buildGlacialMammothCalfRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'magma_salamander',
    name: '熔岩火蜥蜴',
    nameEn: 'Caldera Magma Salamander',
    rigCategory: 'quadruped',
    voxelSize: 0.050,
    icon: 'icon_fireball',
    tags: ['elemental', 'beast', 'fire', 'volcano'],
    lore: '仅栖息于活火山破火山口与黑曜裂谷的火元素两栖爬行兽，玄武鳞皮间流淌炽热岩浆火脉。',
    combatStats: { level: 4, maxHp: 42, ac: 15, speed: 10.0, xpReward: 240 },
    buildRigFn: buildMagmaSalamanderRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'obsidian_lava_scorpion',
    name: '黑曜甲壳熔岩巨蝎',
    nameEn: 'Obsidian-Carapace Lava Scorpion',
    rigCategory: 'crustacean',
    voxelSize: 0.054,
    icon: 'icon_fireball',
    tags: ['monstrosity', 'arachnid', 'fire', 'volcano'],
    lore: '身披半镜面黑曜石重甲的火山荒原巨蝎，高举末端灼烧白炽熔岩毒囊的节肢尾刺巡弋焦土。',
    combatStats: { level: 5, maxHp: 54, ac: 17, speed: 9.5, xpReward: 340 },
    buildRigFn: buildObsidianLavaScorpionRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'cinderwing_fire_crow',
    name: '烬翼火鸦',
    nameEn: 'Cinderwing Volcanic Fire-Crow',
    rigCategory: 'waterfowl',
    voxelSize: 0.043,
    icon: 'icon_fireball',
    tags: ['beast', 'elemental', 'fire', 'volcano'],
    lore: '成群盘旋于火山烟柱与焦岩裂隙上空的炭黑渡鸦，飞羽末端闪烁不灭火星。',
    combatStats: { level: 2, maxHp: 18, ac: 14, speed: 12.5, xpReward: 95 },
    buildRigFn: buildCinderwingFireCrowRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'marsh_giant_crocodile',
    name: '鳄鱼',
    nameEn: 'Mire-Armored Giant Crocodile',
    rigCategory: 'quadruped',
    voxelSize: 0.056,
    icon: 'icon_skull',
    tags: ['beast', 'predator', 'lake', 'swamp', 'amphibious'],
    lore: '潜伏于内陆大湖芦荡与幽暗毒沼浅滩的苔鳞装甲巨鳄，闭合巨颚拥有惊人咬合力。',
    combatStats: { level: 4, maxHp: 56, ac: 15, speed: 9.5, xpReward: 290 },
    buildRigFn: buildMarshGiantCrocodileRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'venom_mist_lizard',
    name: '毒雾颈褶蜥蜴',
    nameEn: 'Venom-Mist Frilled Bog Lizard',
    rigCategory: 'quadruped',
    voxelSize: 0.046,
    icon: 'icon_dip',
    tags: ['beast', 'reptile', 'poison', 'lake', 'swamp'],
    lore: '活跃于幽暗沼泽与蕈林湿地的敏捷毒蜥，受惊时猛然撑开紫翠荧光颈伞喷吐致幻瘴雾。',
    combatStats: { level: 3, maxHp: 30, ac: 14, speed: 11.5, xpReward: 175 },
    buildRigFn: buildVenomMistLizardRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'goblin_warg_raider',
    name: '赤牙地精座狼骑手兽',
    nameEn: 'Crimson-Fang Goblin Warg Raider',
    rigCategory: 'quadruped',
    voxelSize: 0.058,
    icon: 'icon_sword',
    tags: ['hostile_legion', 'goblinoid', 'warg_cavalry', 'crimson_fang_territory'],
    lore: '赤牙地精劫掠领地专属的凶悍座狼骑兵，披挂赤铁尖刺胸甲，背负挥舞锯齿弯刀的地精狼骑斥候，专门袭扰周边商道。',
    combatStats: { level: 4, maxHp: 52, ac: 15, speed: 12.5, xpReward: 320 },
    buildRigFn: buildGoblinWargRaiderRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'skeletal_dreadsteed',
    name: '亡灵天灾骸骨战马',
    nameEn: 'Undead Scourge Skeletal Dreadsteed',
    rigCategory: 'quadruped',
    voxelSize: 0.056,
    icon: 'icon_skull',
    tags: ['hostile_legion', 'undead', 'dreadsteed', 'undead_scourge_territory'],
    lore: '亡灵天灾古冢领地游荡的不死战马，森白肋骨内跃动幽青魂火，残破黑铁马铠散发凛冽死气。',
    combatStats: { level: 5, maxHp: 54, ac: 16, speed: 13.0, xpReward: 360 },
    buildRigFn: buildSkeletalDreadsteedRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'carrion_plague_hound',
    name: '天灾腐尸猎犬',
    nameEn: 'Scourge Carrion Plague-Hound',
    rigCategory: 'quadruped',
    voxelSize: 0.050,
    icon: 'icon_skull',
    tags: ['hostile_legion', 'undead', 'plague_beast', 'undead_scourge_territory'],
    lore: '伴随骸骨战马巡逻于亡灵天灾古冢荒地的腐尸恶犬，外露白骨背刺与幽绿瘟疫磷火。',
    combatStats: { level: 3, maxHp: 36, ac: 14, speed: 12.0, xpReward: 220 },
    buildRigFn: buildCarrionPlagueHoundRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'abyssal_hellhound',
    name: '烬冠教团深渊猎魔犬',
    nameEn: 'Cinder-Crown Cult Abyssal Hellhound',
    rigCategory: 'quadruped',
    voxelSize: 0.054,
    icon: 'icon_fireball',
    tags: ['hostile_legion', 'fiend', 'cinder_crown_cult_territory', 'fire'],
    lore: '烬冠教团驯养于北方裂冠圣堂与破火山口禁区的深渊双角猎魔恶犬，黑曜铁链锁颈，颌间喷涌硫磺冥焰。',
    combatStats: { level: 5, maxHp: 58, ac: 16, speed: 12.5, xpReward: 390 },
    buildRigFn: buildAbyssalHellhoundRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'bactrian_pack_camel',
    name: '荒原双峰行商驮驼',
    nameEn: 'Steppe Caravan Bactrian Pack-Camel',
    rigCategory: 'quadruped',
    voxelSize: 0.056,
    icon: 'icon_feather',
    tags: ['beast', 'pack_beast', 'mount', 'neutral_companion', 'plateau', 'plains'],
    lore: '游牧金帐与自由行商驿站驯养的高大双峰骆驼，颈垂厚实防风驼绒，背搭波斯织毯货袋与黄铜水壶，驯服或雇佣后可提供 105 kg 超大荒原负重并可骑乘。',
    combatStats: { level: 3, maxHp: 42, ac: 13, speed: 11.5, xpReward: 90 },
    buildRigFn: buildBactrianPackCamelRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'steppe_hunting_falcon',
    name: '猎隼',
    nameEn: 'Steppe Nomad Hunting Saker Falcon',
    rigCategory: 'waterfowl',
    voxelSize: 0.043,
    icon: 'icon_feather',
    tags: ['beast', 'avian', 'scout_guide', 'neutral_companion', 'plateau'],
    lore: '盘旋于游牧金帐与断层高原上空的苍风猎隼，足系游牧黄铜脚环，投喂肉条即可高空侦察并高亮标记方圆 180m 内的秘境、矿脉与伏兵。',
    combatStats: { level: 2, maxHp: 18, ac: 15, speed: 15.0, xpReward: 75 },
    buildRigFn: buildSteppeHuntingFalconRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'ancient_moss_treant',
    name: '古橡翡翠苔须树人',
    nameEn: 'Druid Grove Ancient Moss-Beard Treant',
    rigCategory: 'biped',
    voxelSize: 0.064,
    icon: 'icon_leaf',
    tags: ['plant', 'fey', 'neutral_guardian', 'druid_enclave', 'hills'],
    lore: '德鲁伊自然圣环古林中的温和守护灵兽，苍老橡树躯干披满翡翠青苔长须，双眸闪烁温暖琥珀树脂微光，赠予草药即可获赐自然庇护。',
    combatStats: { level: 6, maxHp: 96, ac: 16, speed: 7.5, xpReward: 420 },
    buildRigFn: buildAncientMossTreantRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'snow_crane',
    name: '丹顶鹤',
    nameEn: 'Cloud-Peak Cinnabar Snow Crane',
    rigCategory: 'waterfowl',
    voxelSize: 0.048,
    icon: 'icon_feather',
    tags: ['beast', 'avian', 'neutral_companion', 'hermitage', 'snow_mountain', 'high_mountain'],
    lore: '栖息于高山星穹隐修院与雪山冰湖畔的灵秀仙鹤，素白修长羽翼缀墨黑次级飞羽，额顶一抹温润朱砂，踱步振翅姿态清雅脱俗。',
    combatStats: { level: 2, maxHp: 20, ac: 14, speed: 12.0, xpReward: 80 },
    buildRigFn: buildSnowCraneRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'clockwork_carrier_beetle',
    name: '青纹银发条勘探驮甲虫',
    nameEn: 'Veinsilver Clockwork Expedition Carrier-Beetle',
    rigCategory: 'quadruped',
    voxelSize: 0.052,
    icon: 'icon_shield',
    tags: ['construct', 'clockwork', 'neutral_companion', 'expedition_enclave', 'hills', 'plateau'],
    lore: '发条考古探险队精心打造的古铜黄铜六足驮运甲虫，背甲嵌有匀速旋转的精密黄铜齿轮与测绘卷筒，暖琥珀光学透镜可协助探测地底富矿与古遗物。',
    combatStats: { level: 4, maxHp: 52, ac: 17, speed: 8.5, xpReward: 210 },
    buildRigFn: buildClockworkCarrierBeetleRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'mistfen_giant_salamander',
    name: '大鲵',
    nameEn: 'Mistfen Feathered-Gill Giant Salamander',
    rigCategory: 'quadruped',
    voxelSize: 0.048,
    icon: 'icon_dip',
    tags: ['beast', 'amphibian', 'neutral_companion', 'alchemist_enclave', 'lake', 'river'],
    lore: '悠游于迷雾草泽炼金木栈道浅水芦苇间的斑纹六角灵螈，颈侧舒展三对羽状外鳃，泥炭赭金斑纹皮肤可温和分泌珍贵的炼金凝露粘液。',
    combatStats: { level: 2, maxHp: 26, ac: 12, speed: 8.0, xpReward: 85 },
    buildRigFn: buildMistfenGiantSalamanderRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'river_beaver',
    name: '河狸',
    nameEn: 'Riverbend Dam-Building Timber Beaver',
    rigCategory: 'quadruped',
    voxelSize: 0.045,
    icon: 'icon_leaf',
    tags: ['beast', 'rodent', 'habitat_builder', 'river'],
    lore: '世代栖息于河湾木水坝巢穴周边的勤劳河狸，拖着宽扁带鳞桨尾，常抱住削皮柳枝专心啃木修筑水坝。',
    combatStats: { level: 1, maxHp: 16, ac: 12, speed: 8.5, xpReward: 40 },
    buildRigFn: buildRiverBeaverRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'snow_leopard',
    name: '雪豹',
    nameEn: 'Northern Crag Rosette Snow Leopard',
    rigCategory: 'quadruped',
    voxelSize: 0.050,
    icon: 'icon_feather',
    tags: ['beast', 'feline', 'predator', 'snow_mountain', 'high_mountain'],
    lore: '独行于北境雪线岩窟与绝壁之巅的银灰雪豹，遍布炭黑玫瑰斑环，超长蓬松粗尾助其在险峻冰崖间轻盈腾跃。',
    combatStats: { level: 4, maxHp: 46, ac: 15, speed: 13.0, xpReward: 260 },
    buildRigFn: buildSnowLeopardRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'alpine_marmot',
    name: '旱獭',
    nameEn: 'Alpine Meadow Sentry Marmot',
    rigCategory: 'quadruped',
    voxelSize: 0.044,
    icon: 'icon_leaf',
    tags: ['beast', 'rodent', 'sentry', 'high_mountain', 'plateau'],
    lore: '群居于高山草甸石缝洞穴的肥硕旱獭家族，哨兵会稳稳双足直立站起瞭望四方，一旦察觉风吹草动便鸣哨示警。',
    combatStats: { level: 1, maxHp: 14, ac: 12, speed: 9.0, xpReward: 35 },
    buildRigFn: buildAlpineMarmotRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'coastal_sea_turtle',
    name: '海龟',
    nameEn: 'Southern Golden-Coast Loggerhead Sea Turtle',
    rigCategory: 'quadruped',
    voxelSize: 0.052,
    icon: 'icon_shield',
    tags: ['beast', 'marine', 'chelonian', 'ocean'],
    lore: '披着古橄榄琥珀盾板的南海巨型海龟，挥动宽阔前鳍在金沙海龟巢穴与浅浪潮间带之间从容爬行。',
    combatStats: { level: 3, maxHp: 44, ac: 16, speed: 6.5, xpReward: 110 },
    buildRigFn: buildCoastalSeaTurtleRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'truffle_wild_boar',
    name: '林间野猪',
    nameEn: 'Oakwood Truffle-Rooting Tusked Boar',
    rigCategory: 'quadruped',
    voxelSize: 0.050,
    icon: 'icon_leaf',
    tags: ['beast', 'forager', 'truffle_finder', 'hills', 'plains'],
    lore: '嗅觉极其敏锐的古橡林拱土野猪家族，常以沾满泥炭的厚实鼻盘在老树根旁翻拱，跟随它拱土即可发掘稀有黑松露。',
    combatStats: { level: 3, maxHp: 38, ac: 13, speed: 10.0, xpReward: 145 },
    buildRigFn: buildTruffleWildBoarRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'steppe_saiga_antelope',
    name: '高鼻羚羊',
    nameEn: 'Steppe Migratory Ring-Horned Saiga Antelope',
    rigCategory: 'quadruped',
    voxelSize: 0.050,
    icon: 'icon_feather',
    tags: ['beast', 'herbivore', 'herd_migrant', 'plateau', 'plains'],
    lore: '成群迁徙于断层高原与荒原草场的沙驼色高鼻羚羊，膨大下垂的鼻腔可过滤寒风沙尘，琥珀环纹竖琴角在阳光下温润透亮。',
    combatStats: { level: 2, maxHp: 24, ac: 13, speed: 13.5, xpReward: 70 },
    buildRigFn: buildSteppeSaigaAntelopeRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'forest_badger',
    name: '花獾',
    nameEn: 'Oakwood Striped Sett Badger',
    rigCategory: 'quadruped',
    voxelSize: 0.045,
    icon: 'icon_leaf',
    tags: ['beast', 'forager', 'burrower', 'hills'],
    lore: '栖息于丘陵橡林地穴的银灰背花獾，楔形面庞带有醒目和谐的黑白纵纹，擅长在林间苔藓下掘食块根与甲虫。',
    combatStats: { level: 2, maxHp: 22, ac: 13, speed: 9.0, xpReward: 65 },
    buildRigFn: buildForestBadgerRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'meadow_ringneck_pheasant',
    name: '雉鸡',
    nameEn: 'Meadow Ochre-Gold Ringneck Pheasant',
    rigCategory: 'waterfowl',
    voxelSize: 0.043,
    icon: 'icon_feather',
    tags: ['beast', 'avian', 'meadow_fowl', 'plains', 'hills'],
    lore: '活跃于麦浪草甸与矮灌丘陵的环颈雉鸡，披着暗金赭栗斑纹羽衣与素白颈环，拖着修长横斑尾翎在草丛间啄食谷粒。',
    combatStats: { level: 1, maxHp: 12, ac: 12, speed: 10.5, xpReward: 30 },
    buildRigFn: buildMeadowRingneckPheasantRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'coastal_pelican',
    name: '鹈鹕',
    nameEn: 'Harbor Pier Ochre-Pouched Pelican',
    rigCategory: 'waterfowl',
    voxelSize: 0.048,
    icon: 'icon_feather',
    tags: ['beast', 'avian', 'coastal_bird', 'ocean', 'lake'],
    lore: '常驻南部海港木栈道与渔船缆桩畔的大嘴鹈鹕，素白灰边羽翼宽厚，长喙下方悬着富有弹性的赭黄色大喉囊。',
    combatStats: { level: 2, maxHp: 20, ac: 13, speed: 11.0, xpReward: 60 },
    buildRigFn: buildCoastalPelicanRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'coral_giant_hermit_crab',
    name: '寄居蟹',
    nameEn: 'Coastal Spiral-Conch Giant Hermit Crab',
    rigCategory: 'crustacean',
    voxelSize: 0.050,
    icon: 'icon_shield',
    tags: ['beast', 'crustacean', 'ocean'],
    lore: '背负天然砂岩旋螺巨壳漫步于潮间礁滩的海岸寄居蟹，赤陶色不对称重螯在受惊时可严密合拢封住螺口。',
    combatStats: { level: 3, maxHp: 38, ac: 16, speed: 7.5, xpReward: 135 },
    buildRigFn: buildCoralGiantHermitCrabRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'lake_black_swan',
    name: '黑天鹅',
    nameEn: 'Mirror-Lake Velvet Black Swan',
    rigCategory: 'waterfowl',
    voxelSize: 0.046,
    icon: 'icon_feather',
    tags: ['beast', 'avian', 'waterfowl', 'lake'],
    lore: '成双成对浮游于内陆明镜湖涟漪之上的优雅灰黑天鹅，丝绒炭黑拱翼镶嵌雪白飞羽边，修长曲颈前端点缀暗绯红白斑喙。',
    combatStats: { level: 1, maxHp: 16, ac: 12, speed: 9.5, xpReward: 45 },
    buildRigFn: buildLakeBlackSwanRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'obsidian_basilisk',
    name: '活火山玄武岩六足黑曜巨蜥',
    nameEn: 'Caldera Hexapod Basalt-Obsidian Basilisk',
    rigCategory: 'quadruped',
    voxelSize: 0.055,
    icon: 'icon_skull',
    tags: ['monstrosity', 'reptile', 'hexapod', 'volcano'],
    lore: '盘踞于活火山干热玄武岩脊上的六足黑曜巨蜥，身披冷硬粗犷的干裂玄武岩背棘，暗琥珀晶瞳凝视间透出沉重威压。',
    combatStats: { level: 5, maxHp: 64, ac: 17, speed: 9.0, xpReward: 380 },
    buildRigFn: buildObsidianBasiliskRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'ash_cinder_vulture',
    name: '秃鹫',
    nameEn: 'Volcanic Thermal Ash-Cinder Vulture',
    rigCategory: 'waterfowl',
    voxelSize: 0.046,
    icon: 'icon_feather',
    tags: ['beast', 'avian', 'thermal_soarer', 'volcano', 'plateau'],
    lore: '借着火山口与干热峡谷上升热气流终日盘旋的宽翼秃鹫，炭褐飞羽稳健舒展，颈基围着一圈苍灰绒领。',
    combatStats: { level: 2, maxHp: 22, ac: 13, speed: 12.5, xpReward: 85 },
    buildRigFn: buildAshCinderVultureRig,
    animateRigFn: animateWaterfowlWaderRig,
  },
  {
    id: 'swamp_snapping_turtle',
    name: '鳄龟',
    nameEn: 'Mire Three-Keeled Spiked Snapping Turtle',
    rigCategory: 'quadruped',
    voxelSize: 0.052,
    icon: 'icon_shield',
    tags: ['beast', 'chelonian', 'ambush', 'lake', 'river'],
    lore: '伏卧于幽暗沼泽枯木浅泥间的三棱棘背巨鳄龟，背甲覆满泥炭青苔与锯齿角质棱脊，鹰钩利喙蓄势待发。',
    combatStats: { level: 4, maxHp: 52, ac: 16, speed: 6.5, xpReward: 230 },
    buildRigFn: buildSwampSnappingTurtleRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'cavern_crystal_stag_beetle',
    name: '山丘矿晶锹甲虫',
    nameEn: 'Hillside Smoky-Quartz Stag Beetle',
    rigCategory: 'quadruped',
    voxelSize: 0.050,
    icon: 'icon_shield',
    tags: ['beast', 'insect', 'mineral_carapace', 'hills', 'high_mountain'],
    lore: '栖息于山丘岩洞与矿脉露头处的重甲锹甲虫，黑铁古铜鞘翅上共生着烟琥珀色天然石英晶簇，分叉鹿角巨颚力大无穷。',
    combatStats: { level: 3, maxHp: 38, ac: 16, speed: 8.5, xpReward: 165 },
    buildRigFn: buildCavernCrystalStagBeetleRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'frost_musk_ox',
    name: '麝牛',
    nameEn: 'Far-North Tundra Qiviut Musk-Ox',
    rigCategory: 'quadruped',
    voxelSize: 0.056,
    icon: 'icon_shield',
    tags: ['beast', 'herbivore', 'defensive_herd', 'snow_mountain'],
    lore: '成群迎着极北暴风雪伫立的厚毛麝牛，垂地长绒裙毛御寒无双，遇险时家族成员会结成犄角向外的环形防御阵守护幼崽。',
    combatStats: { level: 4, maxHp: 58, ac: 15, speed: 10.0, xpReward: 240 },
    buildRigFn: buildFrostMuskOxRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'dune_fennec_fox',
    name: '耳廓狐',
    nameEn: 'Coastal Sand-Dune Radar-Eared Fennec Fox',
    rigCategory: 'quadruped',
    voxelSize: 0.042,
    icon: 'icon_feather',
    tags: ['beast', 'vulpine', 'dune_forager', 'ocean', 'plains'],
    lore: '活跃于海岸背风沙丘与灌草滩涂的奶油沙金色小灵狐，一对超大乳白内绒耳廓可精准捕捉沙层下的微弱动静。',
    combatStats: { level: 1, maxHp: 14, ac: 14, speed: 12.0, xpReward: 40 },
    buildRigFn: buildDuneFennecFoxRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  {
    id: 'riverbank_otter',
    name: '水獭',
    nameEn: 'Clearwater Pebble-Clutching River Otter',
    rigCategory: 'quadruped',
    voxelSize: 0.043,
    icon: 'icon_feather',
    tags: ['beast', 'mustelid', 'amphibious', 'river', 'lake'],
    lore: '与河狸毗邻而居的油亮栗褐溪畔水獭，胸前常揣着一枚心爱的圆润河卵石用以后仰敲开河蚌。',
    combatStats: { level: 1, maxHp: 15, ac: 13, speed: 10.5, xpReward: 40 },
    buildRigFn: buildRiverbankOtterRig,
    animateRigFn: animateWildHerbivoreOrBeastRig,
  },
  // --- V18 18 Classic Isekai & Delicious-in-Dungeon Monsters / Creatures ---
  {
    id: 'gelatinous_mana_slime',
    name: '异界魔核凝胶史莱姆',
    nameEn: 'Gelatinous Mana-Core Slime',
    rigCategory: 'slime',
    voxelSize: 0.048,
    icon: 'icon_slime',
    tags: ['ooze', 'isekai', 'dungeon_meshi', 'mana_core', 'edible_gel'],
    lore: '双层半透明果冻躯壳包裹发光八面体魔核的异界史莱姆，体内尚悬浮着半消化的冒险者短剑与古金币，滤干晾晒后可制成劲道史莱姆粉条。',
    combatStats: { level: 2, maxHp: 26, ac: 12, speed: 7.5, xpReward: 65 },
    buildRigFn: buildGelatinousManaSlimeRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'walking_shriek_mushroom',
    name: '阔伞走路菇',
    nameEn: 'Broad-Cap Walking Shriek Mushroom',
    rigCategory: 'biped',
    voxelSize: 0.052,
    icon: 'icon_leaf',
    tags: ['plant', 'fungus', 'isekai', 'dungeon_meshi', 'forageable'],
    lore: '迷宫浅层成群迈着小短根脚巡游的饱满斑点阔伞菇，菌褶厚实多汁，切片同大蝎高汤慢炖鲜美异常。',
    combatStats: { level: 1, maxHp: 18, ac: 11, speed: 7.0, xpReward: 45 },
    buildRigFn: buildWalkingShriekMushroomRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'treasure_chest_mimic',
    name: '寄居蟹宝箱怪',
    nameEn: 'Hermit-Crab Treasure Chest Mimic',
    rigCategory: 'mimic',
    voxelSize: 0.052,
    icon: 'icon_chest',
    tags: ['monstrosity', 'crustacean', 'isekai', 'dungeon_meshi', 'ambusher'],
    lore: '栖居于橡木铁箍宝箱内的巨型赤甲寄居蟹类魔物，以宝石诱饵长舌引诱贪财者，盐水煮熟后巨螯蟹肉甘甜紧实。',
    combatStats: { level: 5, maxHp: 64, ac: 16, speed: 8.5, xpReward: 240 },
    buildRigFn: buildHermitTreasureChestMimicRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'screaming_mandrake',
    name: '尖叫曼德拉草',
    nameEn: 'Screaming Mandrake Tuber',
    rigCategory: 'biped',
    voxelSize: 0.045,
    icon: 'icon_leaf',
    tags: ['plant', 'alchemical', 'isekai', 'dungeon_meshi', 'sonic'],
    lore: '拔出泥土瞬间会发出震魂尖啸的人形肥厚块根奇草，去头去须后块根脆甜微苦，既是万能炼金基材亦能与鸡蛇蛋同炒。',
    combatStats: { level: 2, maxHp: 20, ac: 12, speed: 8.0, xpReward: 75 },
    buildRigFn: buildScreamingMandrakeRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'colonial_living_armor',
    name: '群生软体活动铠甲',
    nameEn: 'Colonial Mollusk Living Armor',
    rigCategory: 'biped',
    voxelSize: 0.068,
    icon: 'icon_shield',
    tags: ['construct', 'mollusk', 'isekai', 'dungeon_meshi', 'armored'],
    lore: '看似受咒的哥特全身板甲骑士，实为成百上千发光软体贝类群生吸附于盔甲内壁牵引关节活动，撬开胸甲即可炙烤肥美贝柱。',
    combatStats: { level: 6, maxHp: 82, ac: 18, speed: 8.0, xpReward: 310 },
    buildRigFn: buildColonialLivingArmorRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'basilisk_cockatrice',
    name: '石化鸡蛇兽',
    nameEn: 'Petrifying Basilisk Cockatrice',
    rigCategory: 'biped',
    voxelSize: 0.056,
    icon: 'icon_feather',
    tags: ['monstrosity', 'avian_reptile', 'isekai', 'dungeon_meshi', 'petrify'],
    lore: '兼具鲜红锯齿鸡冠双翼与斑斓盘卷毒蛇长尾的凶猛奇兽，胸脯肉兼具走地禽香与蛇肉弹牙口感，所产大蛋更是迷宫上品。',
    combatStats: { level: 5, maxHp: 68, ac: 15, speed: 10.5, xpReward: 260 },
    buildRigFn: buildBasiliskCockatriceRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'giant_dungeon_scorpion',
    name: '迷宫黑曜大蝎子',
    nameEn: 'Giant Obsidian Dungeon Scorpion',
    rigCategory: 'crustacean',
    voxelSize: 0.058,
    icon: 'icon_claw',
    tags: ['arachnid', 'crustacean', 'isekai', 'dungeon_meshi', 'venom'],
    lore: '披覆宽厚黑曜甲壳、高举琥珀毒针的迷宫中层霸主，斩除毒囊尾节后壳肉同熬可得鲜香醇白的迷宫招牌蝎高汤。',
    combatStats: { level: 4, maxHp: 56, ac: 16, speed: 9.0, xpReward: 190 },
    buildRigFn: buildGiantDungeonScorpionRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'kelpie_water_steed',
    name: '水栖凯尔派藻鬃魔马',
    nameEn: 'Kelp-Maned Aquatic Kelpie Steed',
    rigCategory: 'quadruped',
    voxelSize: 0.062,
    icon: 'icon_wave',
    tags: ['fey', 'aquatic', 'isekai', 'dungeon_meshi', 'steed'],
    lore: '出没于地下暗河与迷雾湖泊的幽蓝磷光水马，披散墨绿海藻长鬃且四蹄生鳍，油脂富含灵力可熬制防水灯油与香皂。',
    combatStats: { level: 6, maxHp: 78, ac: 15, speed: 12.5, xpReward: 295 },
    buildRigFn: buildKelpieWaterSteedRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'barometz_plant_lamb',
    name: '植物羊巴罗梅茨',
    nameEn: 'Barometz Botanical Pod-Lamb',
    rigCategory: 'flora',
    voxelSize: 0.052,
    icon: 'icon_leaf',
    tags: ['plant', 'isekai', 'dungeon_meshi', 'gourmet_rarity'],
    lore: '由粗壮藤蔓脐带供养的金绿巨型果荚，成熟绽裂后内孕绵白绒毛小羊状果实，兼具苹果清香与羔羊排脂香的梦幻食材。',
    combatStats: { level: 4, maxHp: 46, ac: 13, speed: 3.5, xpReward: 180 },
    buildRigFn: buildBarometzPlantLambRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'crimson_labyrinth_red_dragon',
    name: '深渊迷宫炎龙',
    nameEn: 'Crimson Furnace Labyrinth Archdragon',
    rigCategory: 'quadruped',
    voxelSize: 0.086,
    icon: 'icon_dragon',
    tags: ['dragon', 'fire', 'apex_boss', 'isekai', 'dungeon_meshi'],
    lore: '盘踞于深渊迷宫古城的赤红巨龙，双角擎天，胸腔熔金炎袋如高炉鼓动，龙尾厚切牛排与炎袋耐火矿材皆为无价之宝。',
    combatStats: { level: 10, maxHp: 260, ac: 19, speed: 11.5, xpReward: 1450 },
    buildRigFn: buildCrimsonLabyrinthRedDragonRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'dungeon_cleaner_beetle',
    name: '迷宫清道夫拟态砖甲虫',
    nameEn: 'Ashlar-Mimic Dungeon Cleaner Beetle',
    rigCategory: 'crustacean',
    voxelSize: 0.048,
    icon: 'icon_shield',
    tags: ['insect', 'cleaner', 'isekai', 'dungeon_meshi', 'ecology'],
    lore: '背负与青苔迷宫石砖别无二致的方正甲壳，昼伏墙缝、夜出清扫残骸以维系迷宫洁净生态的益虫，不可轻易滥捕。',
    combatStats: { level: 2, maxHp: 28, ac: 17, speed: 6.5, xpReward: 60 },
    buildRigFn: buildDungeonCleanerBeetleRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'appraisal_grimoire_beholder',
    name: '异界禁忌魔导书凝视魔',
    nameEn: 'Forbidden Grimoire Cyclops Glassback',
    rigCategory: 'beholder',
    voxelSize: 0.048,
    icon: 'icon_book',
    tags: ['aberration', 'construct', 'isekai', 'grimoire', 'arcane'],
    lore: '游荡于古代地下书库的烫金魔导书魔物，书页如双翼扇动，中央符文独眼可看穿并反射低阶咒文。',
    combatStats: { level: 5, maxHp: 58, ac: 15, speed: 9.5, xpReward: 230 },
    buildRigFn: buildAppraisalGrimoireGlassbackRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'horned_almiraj_rabbit',
    name: '草原一角兔阿尔米拉奇',
    nameEn: 'Horned Prairie Almiraj Unicorn-Hare',
    rigCategory: 'quadruped',
    voxelSize: 0.042,
    icon: 'icon_paw',
    tags: ['beast', 'fey', 'isekai', 'plains', 'agile'],
    lore: '异界新手草原最具代表性的雪白绒毛长耳兔，额顶螺旋珍珠金独角突刺迅猛无比，后腿肉鲜嫩适合香草黄油慢煎。',
    combatStats: { level: 2, maxHp: 22, ac: 14, speed: 12.5, xpReward: 65 },
    buildRigFn: buildHornedAlmirajRabbitRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'dungeon_orc_forager',
    name: '迷宫半兽人采食猎兵',
    nameEn: 'Dungeon Orc Spice-Sack Forager',
    rigCategory: 'biped',
    voxelSize: 0.066,
    icon: 'icon_axe',
    tags: ['humanoid', 'orc', 'isekai', 'dungeon_meshi', 'forager'],
    lore: '熟谙迷宫野炊之道的半兽人部族猎兵，背负满载干制菌菇与岩盐香料的麻袋，腰跨宽刃菜刀，可交涉互换稀有调味品。',
    combatStats: { level: 4, maxHp: 54, ac: 15, speed: 9.0, xpReward: 175 },
    buildRigFn: buildDungeonOrcForagerRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'kobold_trapwright',
    name: '迷宫狗头人机关匠',
    nameEn: 'Canine Kobold Dungeon Trapwright',
    rigCategory: 'biped',
    voxelSize: 0.052,
    icon: 'icon_gear',
    tags: ['humanoid', 'kobold', 'isekai', 'trapwright', 'stealth'],
    lore: '日系犬吻尖耳血统的敏捷迷宫狗头人技师，背负精钢齿轮捕兽夹、手提黄铜探路油灯，专司维护宝箱暗锁与落石陷阱。',
    combatStats: { level: 3, maxHp: 36, ac: 14, speed: 10.0, xpReward: 120 },
    buildRigFn: buildKoboldTrapwrightRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'harpy_cliff_songstress',
    name: '断崖歌姬鹰身女妖',
    nameEn: 'Cliffside Windcrest Harpy Songstress',
    rigCategory: 'biped',
    voxelSize: 0.060,
    icon: 'icon_feather',
    tags: ['monstrosity', 'avian', 'isekai', 'aerial', 'siren'],
    lore: '筑巢于浮空断崖与高塔钟楼的鹰身歌姬，渐层宽幅羽翼可卷起裂风音刃，遗落的金冠风羽是顶级箭羽与乐器饰材。',
    combatStats: { level: 5, maxHp: 62, ac: 15, speed: 12.0, xpReward: 245 },
    buildRigFn: buildHarpyCliffSongstressRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'dryad_blossom_spirit',
    name: '古树花灵树精',
    nameEn: 'Birch-Antler Blossom Dryad Spirit',
    rigCategory: 'biped',
    voxelSize: 0.058,
    icon: 'icon_leaf',
    tags: ['fey', 'plant', 'isekai', 'dungeon_meshi', 'sylvan'],
    lore: '白桦木纹肌理与繁花鹿角华冠共生的迷宫温室花灵，凋谢结出的花灵蜜果甘冽芬芳，可酿造解除精神疲惫的灵露。',
    combatStats: { level: 5, maxHp: 56, ac: 15, speed: 9.0, xpReward: 235 },
    buildRigFn: buildDryadBlossomSpiritRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  {
    id: 'demon_general_dullahan',
    name: '魔王军第七干部·无头骑士杜拉汉',
    nameEn: 'Demon Army 7th General Dullahan',
    rigCategory: 'biped',
    voxelSize: 0.076,
    icon: 'icon_skull',
    tags: ['undead', 'fiend', 'boss', 'isekai', 'dullahan'],
    lore: '镇守深渊城门的魔王军第七干部，暗金裂纹重甲颈口燃着不灭冥火，左手提着怒目喷焰的骑士头盔，右手挥舞巨型脊骨魔剑。',
    combatStats: { level: 9, maxHp: 195, ac: 19, speed: 9.5, xpReward: 1100 },
    buildRigFn: buildDemonGeneralDullahanRig,
    animateRigFn: boundIsekaiRigAnimator,
  },
  // --- V19 R2-04: 24 Plain-Named 5-Tier Foundational Natural Fauna Sculpts ---
  {
    id: 'sparrow',
    name: '麻雀',
    nameEn: 'Sparrow',
    sizeTier: 'tiny_critter',
    rigCategory: 'avian',
    voxelSize: 0.016,
    icon: 'icon_feather',
    tags: ['beast', 'avian', 'tiny_critter', 'natural_fauna'],
    lore: '成群栖落于农庄木篱、屋檐与麦田边啄食谷粒的麻雀，有人靠近便扑翅惊飞上树梢。',
    combatStats: { level: 1, maxHp: 4, ac: 13, speed: 11.0, xpReward: 5 },
    buildRigFn: buildSparrowRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'crow',
    name: '乌鸦',
    nameEn: 'Crow',
    sizeTier: 'tiny_critter',
    rigCategory: 'avian',
    voxelSize: 0.017,
    icon: 'icon_feather',
    tags: ['beast', 'avian', 'tiny_critter', 'natural_fauna'],
    lore: '机警聪慧的乌鸦，常停驻路标木桩与屋脊张望，受惊时拍翅飞向高处树冠。',
    combatStats: { level: 1, maxHp: 6, ac: 13, speed: 11.5, xpReward: 8 },
    buildRigFn: buildCrowRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'squirrel',
    name: '松鼠',
    nameEn: 'Squirrel',
    sizeTier: 'tiny_critter',
    rigCategory: 'quadruped',
    voxelSize: 0.016,
    icon: 'icon_paw',
    tags: ['beast', 'tiny_critter', 'forest', 'natural_fauna'],
    lore: '拖着蓬松大尾在橡林与松树间窜跃的松鼠，常捧着松果低头啃食并敏捷攀爬树干。',
    combatStats: { level: 1, maxHp: 5, ac: 13, speed: 10.5, xpReward: 6 },
    buildRigFn: buildSquirrelRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'frog',
    name: '青蛙',
    nameEn: 'Frog',
    sizeTier: 'tiny_critter',
    rigCategory: 'quadruped',
    voxelSize: 0.017,
    icon: 'icon_wave',
    tags: ['beast', 'amphibian', 'tiny_critter', 'natural_fauna'],
    lore: '蹲伏在池塘荷叶边与溪岸湿石上的青蛙，受惊时噗通一声跃入浅水滩。',
    combatStats: { level: 1, maxHp: 4, ac: 12, speed: 7.5, xpReward: 5 },
    buildRigFn: buildFrogRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'river_crab',
    name: '河蟹',
    nameEn: 'River Crab',
    sizeTier: 'tiny_critter',
    rigCategory: 'crustacean',
    voxelSize: 0.016,
    icon: 'icon_claw',
    tags: ['beast', 'crustacean', 'tiny_critter', 'natural_fauna'],
    lore: '在溪流卵石滩与泥沙岸横行疾走的小河蟹，遇险便迅速钻入泥沙藏身。',
    combatStats: { level: 1, maxHp: 6, ac: 14, speed: 6.5, xpReward: 8 },
    buildRigFn: buildRiverCrabRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'field_mouse',
    name: '田鼠',
    nameEn: 'Field Mouse',
    sizeTier: 'tiny_critter',
    rigCategory: 'quadruped',
    voxelSize: 0.015,
    icon: 'icon_paw',
    tags: ['beast', 'tiny_critter', 'meadow', 'natural_fauna'],
    lore: '穿梭于草甸麦茬间的褐毛小田鼠，也是赤狐与猎隼日常捕食的基础猎物。',
    combatStats: { level: 1, maxHp: 3, ac: 13, speed: 9.0, xpReward: 4 },
    buildRigFn: buildFieldMouseRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'hedgehog',
    name: '刺猬',
    nameEn: 'Hedgehog',
    sizeTier: 'tiny_critter',
    rigCategory: 'quadruped',
    voxelSize: 0.016,
    icon: 'icon_shield',
    tags: ['beast', 'tiny_critter', 'forest', 'natural_fauna'],
    lore: '背披褐白细刺的林间刺猬，在落叶堆中觅食虫果，受惊时立刻团缩成浑圆刺球。',
    combatStats: { level: 1, maxHp: 7, ac: 15, speed: 6.0, xpReward: 8 },
    buildRigFn: buildHedgehogRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'wild_hare',
    name: '野兔',
    nameEn: 'Wild Hare',
    sizeTier: 'small_fauna',
    rigCategory: 'quadruped',
    voxelSize: 0.030,
    icon: 'icon_paw',
    tags: ['beast', 'small_fauna', 'meadow', 'natural_fauna'],
    lore: '草甸与丘陵间随处可见的长耳褐毛野兔，后腿矫健，风吹草动便折线奔逃。',
    combatStats: { level: 1, maxHp: 10, ac: 13, speed: 12.0, xpReward: 15 },
    buildRigFn: buildWildHareRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'hen_and_rooster',
    name: '母鸡与公鸡',
    nameEn: 'Hen and Rooster',
    sizeTier: 'small_fauna',
    rigCategory: 'avian',
    voxelSize: 0.030,
    icon: 'icon_feather',
    tags: ['beast', 'avian', 'small_fauna', 'farmyard', 'natural_fauna'],
    lore: '农舍院落外悠闲刨土啄虫的母鸡与红冠公鸡，为村镇带来鲜活烟火气。',
    combatStats: { level: 1, maxHp: 9, ac: 12, speed: 7.5, xpReward: 10 },
    buildRigFn: buildHenAndRoosterRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'mallard_duck',
    name: '绿头野鸭',
    nameEn: 'Mallard Duck',
    sizeTier: 'small_fauna',
    rigCategory: 'avian',
    voxelSize: 0.030,
    icon: 'icon_wave',
    tags: ['beast', 'avian', 'small_fauna', 'waterfowl', 'natural_fauna'],
    lore: '在河湖波面上成列浮游的绿头野鸭，不时把头扎进水里翘起尾巴倒立觅食水草螺虾。',
    combatStats: { level: 1, maxHp: 10, ac: 12, speed: 8.5, xpReward: 14 },
    buildRigFn: buildMallardDuckRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'seagull',
    name: '海鸥',
    nameEn: 'Seagull',
    sizeTier: 'small_fauna',
    rigCategory: 'avian',
    voxelSize: 0.030,
    icon: 'icon_feather',
    tags: ['beast', 'avian', 'small_fauna', 'coastal', 'natural_fauna'],
    lore: '在海岸沙滩、礁石与渔港栈桥上空乘风滑翔和踱步觅食的白羽海鸥。',
    combatStats: { level: 1, maxHp: 11, ac: 13, speed: 11.5, xpReward: 15 },
    buildRigFn: buildCompactSeagullRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'badger',
    name: '狗獾',
    nameEn: 'Badger',
    sizeTier: 'small_fauna',
    rigCategory: 'quadruped',
    voxelSize: 0.028,
    icon: 'icon_paw',
    tags: ['beast', 'small_fauna', 'forest', 'natural_fauna'],
    lore: '脸部带鲜明黑白条纹的林地狗獾，四肢短壮善于掘洞翻找块根与蚯蚓。',
    combatStats: { level: 2, maxHp: 18, ac: 13, speed: 8.0, xpReward: 28 },
    buildRigFn: buildCompactBadgerRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'salmon_trout',
    name: '鳟鱼',
    nameEn: 'Salmon Trout',
    sizeTier: 'small_fauna',
    rigCategory: 'aquatic',
    voxelSize: 0.029,
    icon: 'icon_wave',
    tags: ['beast', 'aquatic', 'small_fauna', 'fish', 'natural_fauna'],
    lore: '逆流游弋于清澈山溪与深潭水层下的鳟鱼，体侧泛着自然红带与细密黑斑。',
    combatStats: { level: 1, maxHp: 8, ac: 12, speed: 9.5, xpReward: 12 },
    buildRigFn: buildSalmonTroutRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'sheep',
    name: '绵羊',
    nameEn: 'Sheep',
    sizeTier: 'medium_herd_predator',
    rigCategory: 'quadruped',
    voxelSize: 0.050,
    icon: 'icon_paw',
    tags: ['beast', 'medium_herd_predator', 'herd', 'natural_fauna'],
    lore: '披着厚实白绒毛在草坡结群吃草的绵羊，听见狼嚎或脚步奔近会齐刷刷抬头竖耳并随头羊奔逃。',
    combatStats: { level: 1, maxHp: 22, ac: 11, speed: 8.5, xpReward: 25 },
    buildRigFn: buildMediumSheepRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'goat',
    name: '山羊',
    nameEn: 'Goat',
    sizeTier: 'medium_herd_predator',
    rigCategory: 'quadruped',
    voxelSize: 0.050,
    icon: 'icon_paw',
    tags: ['beast', 'medium_herd_predator', 'herd', 'natural_fauna'],
    lore: '颔下留须、头顶弯角的山地山羊，善于在陡坡岩台间结伴啃食灌木嫩叶。',
    combatStats: { level: 2, maxHp: 24, ac: 12, speed: 9.5, xpReward: 30 },
    buildRigFn: buildGoatRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'spotted_deer',
    name: '梅花鹿',
    nameEn: 'Spotted Deer',
    sizeTier: 'medium_herd_predator',
    rigCategory: 'quadruped',
    voxelSize: 0.050,
    icon: 'icon_paw',
    tags: ['beast', 'medium_herd_predator', 'herd', 'natural_fauna'],
    lore: '栗棕毛皮点缀清晰白斑的林间梅花鹿，成群在林缘草甸迁徙吃草，警觉而优雅。',
    combatStats: { level: 2, maxHp: 28, ac: 13, speed: 11.5, xpReward: 40 },
    buildRigFn: buildSpottedDeerRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'gray_wolf',
    name: '灰狼',
    nameEn: 'Gray Wolf',
    sizeTier: 'medium_herd_predator',
    rigCategory: 'quadruped',
    voxelSize: 0.050,
    icon: 'icon_paw',
    tags: ['beast', 'medium_herd_predator', 'predator', 'pack_hunter', 'natural_fauna'],
    lore: '结成小群在森林与丘陵间游猎的灰狼，懂得呈扇形包抄潜行逼近野兔与鹿群。',
    combatStats: { level: 3, maxHp: 34, ac: 13, speed: 11.5, xpReward: 90 },
    buildRigFn: buildGrayWolfRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'brown_bear',
    name: '棕熊',
    nameEn: 'Brown Bear',
    sizeTier: 'large_beast',
    rigCategory: 'quadruped',
    voxelSize: 0.080,
    icon: 'icon_paw',
    tags: ['beast', 'large_beast', 'forest_apex', 'natural_fauna'],
    lore: '体格魁梧的森林棕熊，平日站在浅溪拍水捕鱼或靠着老树干蹭背；旅人靠得太近时会先人立低吼警告，退开便恢复觅食。',
    combatStats: { level: 5, maxHp: 76, ac: 14, speed: 10.0, xpReward: 260 },
    buildRigFn: buildBrownBearRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'farm_ox',
    name: '耕牛',
    nameEn: 'Farm Ox',
    sizeTier: 'large_beast',
    rigCategory: 'quadruped',
    voxelSize: 0.082,
    icon: 'icon_paw',
    tags: ['beast', 'large_beast', 'farmyard', 'natural_fauna'],
    lore: '肩背宽厚温顺的农庄耕牛，劳作之余常卧在草地上慢条斯理地反刍，并甩动尾巴驱赶蚊蝇。',
    combatStats: { level: 3, maxHp: 64, ac: 12, speed: 8.0, xpReward: 85 },
    buildRigFn: buildFarmOxRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'moose_elk',
    name: '驼鹿',
    nameEn: 'Moose',
    sizeTier: 'large_beast',
    rigCategory: 'quadruped',
    voxelSize: 0.080,
    icon: 'icon_paw',
    tags: ['beast', 'large_beast', 'northern', 'natural_fauna'],
    lore: '顶着宽阔掌状巨角的高大驼鹿，常在寒林湖畔与浅滩涉水啃食水生嫩草。',
    combatStats: { level: 4, maxHp: 68, ac: 13, speed: 10.5, xpReward: 165 },
    buildRigFn: buildMooseElkRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'harbor_seal',
    name: '海豹',
    nameEn: 'Harbor Seal',
    sizeTier: 'large_beast',
    rigCategory: 'quadruped',
    voxelSize: 0.076,
    icon: 'icon_wave',
    tags: ['beast', 'large_beast', 'coastal', 'marine', 'natural_fauna'],
    lore: '圆润流线型的斑纹海豹，喜欢在海岸礁石滩晒太阳或潜入近海浪涌间追逐鱼群。',
    combatStats: { level: 2, maxHp: 42, ac: 12, speed: 8.5, xpReward: 65 },
    buildRigFn: buildHarborSealRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'baleen_whale',
    name: '须鲸',
    nameEn: 'Baleen Whale',
    sizeTier: 'colossal_megafauna',
    rigCategory: 'aquatic',
    voxelSize: 0.195,
    icon: 'icon_wave',
    tags: ['beast', 'colossal_megafauna', 'ocean', 'marine', 'natural_fauna'],
    lore: '巡游于远海深洋的巨型须鲸，腹下生有纵向褶沟，周期性浮出波面喷起高耸水雾气柱，并高扬宽阔尾鳍拍击海浪潜入深海。',
    combatStats: { level: 8, maxHp: 240, ac: 15, speed: 11.0, xpReward: 680 },
    buildRigFn: buildBaleenWhaleRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'giant_sea_turtle',
    name: '大海龟',
    nameEn: 'Giant Sea Turtle',
    sizeTier: 'colossal_megafauna',
    rigCategory: 'aquatic',
    voxelSize: 0.155,
    icon: 'icon_shield',
    tags: ['beast', 'colossal_megafauna', 'ocean', 'marine', 'natural_fauna'],
    lore: '背负厚重盾板甲壳在远海洋流间悠然划动双鳍的大海龟，历经百年风浪依旧沉稳从容。',
    combatStats: { level: 6, maxHp: 165, ac: 17, speed: 7.5, xpReward: 420 },
    buildRigFn: buildGiantSeaTurtleRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  },
  {
    id: 'woolly_mammoth',
    name: '长毛猛犸象',
    nameEn: 'Woolly Mammoth',
    sizeTier: 'colossal_megafauna',
    rigCategory: 'quadruped',
    voxelSize: 0.165,
    icon: 'icon_shield',
    tags: ['beast', 'colossal_megafauna', 'tundra', 'natural_fauna'],
    lore: '漫步于极北冻原与雪山脚下的长毛猛犸象，身披垂地厚绒、生有粗长弯象牙与灵活长鼻，步伐沉稳如山。',
    combatStats: { level: 8, maxHp: 225, ac: 16, speed: 8.5, xpReward: 650 },
    buildRigFn: buildWoollyMammothRig,
    animateRigFn: animateFiveTierNaturalFaunaRig,
  }
];

export const CREATURE_SCULPT_BY_ID = Object.create(null);

export const CREATURE_SCULPT_CATALOG = RAW_CREATURE_DEFINITIONS.map((def) => {
  const sculptInstance = new ArticulatedCreatureSculptBase(def);
  CREATURE_SCULPT_BY_ID[sculptInstance.id] = sculptInstance;
  GLOBAL_CONTENT_REGISTRY.registerCreatureSculpt(sculptInstance);
  return sculptInstance;
});

for (const entry of CREATURE_SCULPT_CATALOG) {
  Object.defineProperty(CREATURE_SCULPT_CATALOG, entry.id, {
    value: entry,
    enumerable: false,
    configurable: false,
    writable: false,
  });
}
Object.defineProperty(CREATURE_SCULPT_CATALOG, 'get', {
  value: (id) => CREATURE_SCULPT_BY_ID[id] || null,
  enumerable: false,
  configurable: false,
  writable: false,
});

export function registerAllCreatureSculpts(registry = GLOBAL_CONTENT_REGISTRY) {
  for (const sculpt of CREATURE_SCULPT_CATALOG) {
    registry.registerCreatureSculpt(sculpt);
  }
  return CREATURE_SCULPT_CATALOG;
}

/* ============================================================================
 * 6. Compositional 12-Archetype Anatomical Monster Engine (CreatureArchetypeBase)
 *    Deterministic Seed Affix Mutations, PBR Chitin/Metal vs Fur/Moss Contrast,
 *    Underbelly & Joint Contact AO, and Adaptive Spatial Arena Profiling
 * ========================================================================== */

export const CREATURE_SCALE_CLASSES = Object.freeze({
  critter: Object.freeze({
    id: 'critter',
    labelZh: '小型生灵',
    scaleMultiplier: 0.76,
    hpMultiplier: 0.55,
    acBonus: 0,
    damageTier: 1,
    minArenaRadius: 4.5,
    arenaMultiplier: 5.8,
    roamMultiplier: 3.2,
    cameraPullbackM: 9.5,
    isBehemothTier: false,
  }),
  standard: Object.freeze({
    id: 'standard',
    labelZh: '标准体型',
    scaleMultiplier: 1.0,
    hpMultiplier: 1.0,
    acBonus: 0,
    damageTier: 2,
    minArenaRadius: 8.5,
    arenaMultiplier: 7.5,
    roamMultiplier: 4.8,
    cameraPullbackM: 13.5,
    isBehemothTier: false,
  }),
  alpha_elite: Object.freeze({
    id: 'alpha_elite',
    labelZh: '精英首领',
    scaleMultiplier: 1.46,
    hpMultiplier: 2.15,
    acBonus: 2,
    damageTier: 3,
    minArenaRadius: 18.5,
    arenaMultiplier: 10.2,
    roamMultiplier: 9.5,
    cameraPullbackM: 22.0,
    isBehemothTier: true,
  }),
  huge_behemoth: Object.freeze({
    id: 'huge_behemoth',
    labelZh: '巨兽领主',
    scaleMultiplier: 1.98,
    hpMultiplier: 3.6,
    acBonus: 3,
    damageTier: 4,
    minArenaRadius: 25.5,
    arenaMultiplier: 11.4,
    roamMultiplier: 13.5,
    cameraPullbackM: 31.0,
    isBehemothTier: true,
  }),
  colossal_apex: Object.freeze({
    id: 'colossal_apex',
    labelZh: '天灾霸主',
    scaleMultiplier: 2.56,
    hpMultiplier: 5.4,
    acBonus: 4,
    damageTier: 5,
    minArenaRadius: 31.5,
    arenaMultiplier: 12.2,
    roamMultiplier: 17.5,
    cameraPullbackM: 42.0,
    isBehemothTier: true,
  }),
});

export const CREATURE_ELEMENTAL_AFFIXES = Object.freeze({
  natural: Object.freeze({
    id: 'natural',
    prefixZh: '荒野',
    primaryA: 0x7c4a2d,
    primaryB: 0x9a5b37,
    secondaryA: 0xc8ad88,
    bellyAoHex: 0x2c1b12,
    armorHex: 0x57534e,
    crystalHex: 0xf59e0b,
    eyeHex: 0xfbbf24,
    preferMetallicArmor: false,
  }),
  ember_cinder: Object.freeze({
    id: 'ember_cinder',
    prefixZh: '烬炎',
    primaryA: 0x7f1d1d,
    primaryB: 0xb91c1c,
    secondaryA: 0x27272a,
    bellyAoHex: 0x181012,
    armorHex: 0x3f3f46,
    crystalHex: 0xff5722,
    eyeHex: 0xfef08a,
    preferMetallicArmor: true,
  }),
  glacial_frost: Object.freeze({
    id: 'glacial_frost',
    prefixZh: '霜脊',
    primaryA: 0xcbd5e1,
    primaryB: 0xe2e8f0,
    secondaryA: 0x64748b,
    bellyAoHex: 0x334155,
    armorHex: 0x94a3b8,
    crystalHex: 0x38bdf8,
    eyeHex: 0x7dd3fc,
    preferMetallicArmor: true,
  }),
  storm_bronze: Object.freeze({
    id: 'storm_bronze',
    prefixZh: '雷铸青铜',
    primaryA: 0x92400e,
    primaryB: 0xb45309,
    secondaryA: 0x115e59,
    bellyAoHex: 0x29180b,
    armorHex: 0xd97706,
    crystalHex: 0x2dd4bf,
    eyeHex: 0x38bdf8,
    preferMetallicArmor: true,
  }),
  verdant_moss: Object.freeze({
    id: 'verdant_moss',
    prefixZh: '苍苔古林',
    primaryA: 0x3f4e38,
    primaryB: 0x4d7c0f,
    secondaryA: 0x65a30d,
    bellyAoHex: 0x1e261a,
    armorHex: 0x44403c,
    crystalHex: 0x34d399,
    eyeHex: 0xfacc15,
    preferMetallicArmor: false,
  }),
  mithril_arcane: Object.freeze({
    id: 'mithril_arcane',
    prefixZh: '秘银星辉',
    primaryA: 0x475569,
    primaryB: 0x94a3b8,
    secondaryA: 0xcbd5e1,
    bellyAoHex: 0x1e293b,
    armorHex: 0xe2e8f0,
    crystalHex: 0x60a5fa,
    eyeHex: 0xc084fc,
    preferMetallicArmor: true,
  }),
  abyssal_void: Object.freeze({
    id: 'abyssal_void',
    prefixZh: '深渊黑曜',
    primaryA: 0x1e1b4b,
    primaryB: 0x312e81,
    secondaryA: 0x4c1d95,
    bellyAoHex: 0x090818,
    armorHex: 0x27272a,
    crystalHex: 0xa855f7,
    eyeHex: 0x22d3ee,
    preferMetallicArmor: true,
  }),
  amber_spore: Object.freeze({
    id: 'amber_spore',
    prefixZh: '琥珀灵蕈',
    primaryA: 0x5c3a21,
    primaryB: 0x78350f,
    secondaryA: 0xb45309,
    bellyAoHex: 0x23140b,
    armorHex: 0x57534e,
    crystalHex: 0xf59e0b,
    eyeHex: 0x34d399,
    preferMetallicArmor: false,
  }),
});

const AFFIX_LIST = Object.freeze(Object.values(CREATURE_ELEMENTAL_AFFIXES));

function hashArchetypeSeed(seedInput = 0) {
  if (typeof seedInput === 'number' && Number.isFinite(seedInput)) {
    let h = (Math.imul(Math.floor(seedInput) ^ 0x9e3779b9, 0x85ebca6b) >>> 0);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }
  const str = String(seedInput ?? '0');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function pickSeedOption(hash, shift, list) {
  if (!Array.isArray(list) || list.length === 0) return null;
  const sub = ((hash >>> shift) ^ Math.imul(hash & 0xffff, shift + 17)) >>> 0;
  return list[sub % list.length];
}

function darkenHexColor(hex, factor = 0.68, coolTint = 0x101824, tintMix = 0.14) {
  const r0 = (hex >> 16) & 0xff;
  const g0 = (hex >> 8) & 0xff;
  const b0 = hex & 0xff;
  const tr = (coolTint >> 16) & 0xff;
  const tg = (coolTint >> 8) & 0xff;
  const tb = coolTint & 0xff;
  const r = Math.max(0, Math.min(255, Math.round(r0 * factor * (1 - tintMix) + tr * tintMix)));
  const g = Math.max(0, Math.min(255, Math.round(g0 * factor * (1 - tintMix) + tg * tintMix)));
  const b = Math.max(0, Math.min(255, Math.round(b0 * factor * (1 - tintMix) + tb * tintMix)));
  return (r << 16) | (g << 8) | b;
}

function brightenHexColor(hex, boost = 1.18) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 0xff) * boost)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 0xff) * boost)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 0xff) * boost)));
  return (r << 16) | (g << 8) | b;
}

/**
 * Bakes physically grounded underbelly, inner-joint, and crevice Contact Ambient Occlusion
 * directly into a MicroVoxelVolume while preserving HDR emissive voxels untouched.
 */
function bakeAnatomicalContactAO(vol, options = {}) {
  const bellyBandRatio = Number(options.bellyBandRatio ?? 0.32);
  const jointAxisRatio = Number(options.jointAxisRatio ?? 0.24);
  const strength = Number(options.strength ?? 0.30);
  const sx = vol.sx;
  const sy = vol.sy;
  const sz = vol.sz;
  const cx = sx * 0.5;

  let minFilledY = sy;
  let maxFilledY = 0;
  for (let y = 0; y < sy; y++) {
    for (let z = 0; z < sz; z++) {
      for (let x = 0; x < sx; x++) {
        if (vol.get(x, y, z) !== 0) {
          if (y < minFilledY) minFilledY = y;
          if (y > maxFilledY) maxFilledY = y;
        }
      }
    }
  }
  if (minFilledY > maxFilledY) return vol;
  const spanY = Math.max(1, maxFilledY - minFilledY);

  for (let y = minFilledY; y <= maxFilledY; y++) {
    const normY = (y - minFilledY) / spanY;
    for (let z = 0; z < sz; z++) {
      for (let x = 0; x < sx; x++) {
        const packed = vol.get(x, y, z);
        if (packed === 0) continue;
        const matFlag = (packed >>> 24) & 0xff;
        if (matFlag === MAT_EMISSIVE) continue;
        const rgb = packed & 0xffffff;

        // Count solid orthogonal neighbors for cavity / crease contact occlusion
        let solidNeighbors = 0;
        if (x > 0 && vol.get(x - 1, y, z) !== 0) solidNeighbors++;
        if (x + 1 < sx && vol.get(x + 1, y, z) !== 0) solidNeighbors++;
        if (y > 0 && vol.get(x, y - 1, z) !== 0) solidNeighbors++;
        if (y + 1 < sy && vol.get(x, y + 1, z) !== 0) solidNeighbors++;
        if (z > 0 && vol.get(x, y, z - 1) !== 0) solidNeighbors++;
        if (z + 1 < sz && vol.get(x, y, z + 1) !== 0) solidNeighbors++;
        if (solidNeighbors === 6) continue; // Interior hidden voxel

        const hasCeilingAbove = y + 1 < sy && vol.get(x, y + 1, z) !== 0 && (y === 0 || vol.get(x, y - 1, z) === 0);
        const isUnderbelly = normY <= bellyBandRatio && hasCeilingAbove;
        const distFromMidX = Math.abs(x - cx) / Math.max(1, cx);
        const isInnerGroinOrAxilla = normY <= bellyBandRatio + 0.16 && distFromMidX <= jointAxisRatio && solidNeighbors >= 4;

        let aoDrop = 0;
        if (isUnderbelly) aoDrop += strength * 0.85;
        if (isInnerGroinOrAxilla) aoDrop += strength * 0.48;
        if (solidNeighbors >= 5) aoDrop += strength * 0.35;

        if (aoDrop > 0.02) {
          const factor = Math.max(0.46, 1.0 - Math.min(0.48, aoDrop));
          const shaded = darkenHexColor(rgb, factor, 0x111827, matFlag === MAT_METAL ? 0.08 : 0.16);
          vol.set(x, y, z, shaded, matFlag);
        } else if (normY > 0.82 && (y + 1 >= sy || vol.get(x, y + 1, z) === 0) && matFlag === MAT_METAL) {
          // Subtle dorsal specular edge highlight on metallic plates/chitin
          vol.set(x, y, z, brightenHexColor(rgb, 1.07), MAT_METAL);
        }
      }
    }
  }
  return vol;
}

function inspectVolumeMaterialStats(volumes = []) {
  let matteVoxels = 0;
  let metalVoxels = 0;
  let emissiveVoxels = 0;
  for (let v = 0; v < volumes.length; v++) {
    const vol = volumes[v];
    if (!vol || !vol.data) continue;
    const arr = vol.data;
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      if (p === 0) continue;
      const flag = (p >>> 24) & 0xff;
      if (flag === MAT_EMISSIVE) emissiveVoxels++;
      else if (flag === MAT_METAL) metalVoxels++;
      else matteVoxels++;
    }
  }
  return {
    matteVoxels,
    metalVoxels,
    emissiveVoxels,
    hasMatteOrganicVoxels: matteVoxels > 0,
    hasSpecularMetalVoxels: metalVoxels > 0,
    hasEmissiveVoxels: emissiveVoxels > 0,
  };
}

export function normalizeScaleClass(scaleClass = 'standard') {
  const key = String(scaleClass || 'standard').trim().toLowerCase();
  if (CREATURE_SCALE_CLASSES[key]) return key;
  if (key === 'small' || key === 'tiny') return 'critter';
  if (key === 'elite' || key === 'large' || key === 'alpha') return 'alpha_elite';
  if (key === 'huge' || key === 'behemoth' || key === 'boss') return 'huge_behemoth';
  if (key === 'colossal' || key === 'titan' || key === 'apex' || key === 'gargantuan') return 'colossal_apex';
  return 'standard';
}

/**
 * Extended Animator for Multi-Head Hydra, Twin-Tail Predators, Scorpion Venom Stingers,
 * and Orbiting Fission Mini-Slimes layered seamlessly atop standard quadruped/slime/crustacean animators.
 */
function createCompositeArchetypeAnimator(baseAnimatorFn) {
  return function animateArchetypeCompositeRig(group, rawState = 'idle', elapsed = 0, dt = 0.016) {
    if (baseAnimatorFn) {
      baseAnimatorFn(group, rawState, elapsed, dt);
    }
    const rig = group?.userData?.rig;
    if (!rig) return;
    const norm = normalizeAnimState(rawState);
    const t = elapsed + (rig.animPhase || 0);
    const rate = 14.0;

    // 1. Twin-Tail opposing wave motion
    if (rig.secondaryTailPivot) {
      const primaryYaw = rig.tailPivot ? rig.tailPivot.rotation.y : Math.sin(t * 2.6) * 0.25;
      const primaryPitch = rig.tailPivot ? rig.tailPivot.rotation.x : -0.15;
      rig.secondaryTailPivot.rotation.y = dampValue(
        rig.secondaryTailPivot.rotation.y,
        -primaryYaw + Math.cos(t * 3.1) * 0.14,
        rate,
        dt
      );
      rig.secondaryTailPivot.rotation.x = dampValue(
        rig.secondaryTailPivot.rotation.x,
        primaryPitch + 0.06 * Math.sin(t * 2.4),
        rate,
        dt
      );
    }

    // 2. Multi-Head Serpentine Hydra independent neck weaving & synchronized strike
    if (Array.isArray(rig.multiHeadPivots) && rig.multiHeadPivots.length > 0) {
      for (let i = 0; i < rig.multiHeadPivots.length; i++) {
        const hp = rig.multiHeadPivots[i];
        const phaseOff = i * 1.35;
        let targetPitch = Math.sin(t * 2.2 + phaseOff) * 0.16;
        let targetYaw = (rig.multiHeadRestYaws?.[i] || 0) + Math.cos(t * 1.8 + phaseOff) * 0.22;
        let targetRoll = Math.sin(t * 1.5 + phaseOff) * 0.10;
        if (norm === 'attack') {
          const strike = Math.sin(((elapsed * 4.4 + i * 0.22) % 1.0) * Math.PI);
          targetPitch = 0.46 * strike - 0.14;
        } else if (norm === 'cast') {
          targetPitch = -0.38 + Math.sin(t * 6.0 + phaseOff) * 0.12;
        } else if (norm === 'dead') {
          targetPitch = 0.62;
          targetRoll = (i % 2 === 0 ? 1 : -1) * 0.48;
        }
        hp.rotation.x = dampValue(hp.rotation.x, targetPitch, rate, dt);
        hp.rotation.y = dampValue(hp.rotation.y, targetYaw, rate, dt);
        hp.rotation.z = dampValue(hp.rotation.z, targetRoll, rate, dt);
      }
    }

    // 3. Scorpion / Crustacean curved venom stinger poise & overhead strike
    if (rig.stingerTailPivot) {
      let stingPitch = 0.22 + Math.sin(t * 2.5) * 0.10;
      let stingYaw = Math.cos(t * 1.9) * 0.12;
      if (norm === 'attack') {
        const phase = ((elapsed * 4.5) % 1.0 + 1.0) % 1.0;
        stingPitch = phase < 0.48 ? 0.92 * (phase / 0.48) : 0.20;
      } else if (norm === 'dead') {
        stingPitch = -0.45;
      }
      rig.stingerTailPivot.rotation.x = dampValue(rig.stingerTailPivot.rotation.x, stingPitch, rate, dt);
      rig.stingerTailPivot.rotation.y = dampValue(rig.stingerTailPivot.rotation.y, stingYaw, rate, dt);
    }

    // 4. Orbiting Fission Mini-Slimelets around Mother Slime
    if (Array.isArray(rig.slimeletPivots) && rig.slimeletPivots.length > 0) {
      for (let i = 0; i < rig.slimeletPivots.length; i++) {
        const sp = rig.slimeletPivots[i];
        const baseAng = (i * Math.PI * 2) / rig.slimeletPivots.length;
        const orbitAng = baseAng + t * (norm === 'dead' ? 0.0 : 1.75);
        const orbitR = rig.slimeletOrbitR || 0.48;
        const hop = norm === 'dead' ? 0 : Math.abs(Math.sin(t * 5.2 + i * 1.7)) * 0.14;
        sp.position.x = Math.cos(orbitAng) * orbitR;
        sp.position.z = Math.sin(orbitAng) * orbitR;
        sp.position.y = hop;
        const sq = 1.0 + Math.sin(t * 6.4 + i) * 0.12;
        sp.scale.set(1.0 / Math.sqrt(sq), sq, 1.0 / Math.sqrt(sq));
      }
    }
  };
}

/**
 * Abstract Polymorphic Base Class for the 12 Compositional Anatomical Monster Archetypes.
 * Supports deterministic seed-driven affix/crown/dorsal/tail/PBR mutations and scale-tier geometry.
 */
export class CreatureArchetypeBase extends ArticulatedCreatureSculptBase {
  constructor(config = {}) {
    super({
      id: config.id,
      name: config.name || config.nameZh || config.id,
      nameEn: config.nameEn || config.id,
      rigCategory: config.rigCategory || 'quadruped',
      voxelSize: Number(config.baseVoxelSize ?? config.voxelSize ?? 0.068),
      icon: config.icon || 'icon_skull',
      tags: ['procedural_archetype', ...(config.tags || [])],
      lore: config.lore || '',
      combatStats: config.combatStats || {},
    });
    this.archetypeId = this.id;
    this.className = this.constructor.name;
    this.baseVoxelSize = Number(config.baseVoxelSize ?? this.voxelSize ?? 0.068);
    this.baseFootprintRadius = Number(config.baseFootprintRadius ?? 0.85);
    this.baseHeight = Number(config.baseHeight ?? 1.65);
    this.baseWidth = Number(config.baseWidth ?? 1.25);
    this.baseLength = Number(config.baseLength ?? 1.85);
    this.defaultScaleClass = normalizeScaleClass(config.defaultScaleClass || 'standard');
    this.preferredLairStyle = String(config.preferredLairStyle || 'behemoth_bone_totem_ring');
    this.surfaceMaterialClass = String(config.surfaceMaterialClass || 'organic_fur_and_bone');
    this.mutationPools = {
      crowns: config.crowns || ['standard_crest'],
      dorsals: config.dorsals || ['natural_ridge'],
      clusters: config.clusters || ['none', 'elemental_shards'],
      tails: config.tails || ['standard_tail'],
      finishes: config.finishes || ['matte_hide', 'hybrid_armor_ao'],
    };
  }

  resolveScaleProfile(scaleClassInput = null, variantSeed = 0, overrides = {}) {
    const scKey = normalizeScaleClass(scaleClassInput || overrides.scaleClass || this.defaultScaleClass);
    const tier = CREATURE_SCALE_CLASSES[scKey];
    const hash = hashArchetypeSeed(variantSeed);
    const microJitter = 1.0 + (((hash % 11) - 5) * 0.012);
    const scaleMultiplier = Number((tier.scaleMultiplier * microJitter).toFixed(4));
    const effectiveVoxelSize = Number(
      (Number(overrides.voxelSize || this.baseVoxelSize) * scaleMultiplier).toFixed(4)
    );

    const footprintRadius = Number((this.baseFootprintRadius * scaleMultiplier).toFixed(3));
    const height = Number((this.baseHeight * scaleMultiplier).toFixed(3));
    const width = Number((this.baseWidth * scaleMultiplier).toFixed(3));
    const length = Number((this.baseLength * scaleMultiplier).toFixed(3));

    // Adaptive combat/lair arena radius clamped cleanly into 18m..34m for Behemoth tiers
    let requiredArenaRadius = Math.max(
      tier.minArenaRadius,
      footprintRadius * tier.arenaMultiplier + length * 1.35
    );
    if (tier.isBehemothTier) {
      const tierFloor = scKey === 'colossal_apex' ? 30.5 : scKey === 'huge_behemoth' ? 24.5 : 18.0;
      const tierCeil = scKey === 'colossal_apex' ? 34.0 : scKey === 'huge_behemoth' ? 29.5 : 22.5;
      requiredArenaRadius = Math.min(34.0, Math.max(tierFloor, Math.min(tierCeil, requiredArenaRadius)));
    } else {
      requiredArenaRadius = Math.min(14.5, Math.max(tier.minArenaRadius, requiredArenaRadius));
    }
    requiredArenaRadius = Number(requiredArenaRadius.toFixed(2));

    return {
      archetypeId: this.archetypeId,
      scaleClass: scKey,
      scaleLabelZh: tier.labelZh,
      scaleMultiplier,
      voxelSize: effectiveVoxelSize,
      footprintRadius,
      capsuleRadius: Number(Math.max(0.42, footprintRadius * 0.88).toFixed(3)),
      height,
      width,
      length,
      requiredArenaRadius,
      lairClearingRadius: requiredArenaRadius,
      roamRadius: Number(
        (tier.isBehemothTier ? requiredArenaRadius * 0.54 : Math.max(3.2, footprintRadius * tier.roamMultiplier)).toFixed(2)
      ),
      cameraPullbackM: Number(Math.max(tier.cameraPullbackM, height * 4.2 + footprintRadius * 3.5).toFixed(2)),
      isBehemothTier: tier.isBehemothTier,
      preferredLairStyle: this.preferredLairStyle,
    };
  }

  resolveMutationTraits(variantSeed = 0, scaleClassInput = null, options = {}) {
    const hash = hashArchetypeSeed(variantSeed);
    const scaleClass = normalizeScaleClass(scaleClassInput || options.scaleClass || this.defaultScaleClass);
    const affixObj =
      (options.affix && CREATURE_ELEMENTAL_AFFIXES[options.affix]) ||
      pickSeedOption(hash, 3, AFFIX_LIST) ||
      CREATURE_ELEMENTAL_AFFIXES.natural;

    const crownMutation = options.crownMutation || pickSeedOption(hash, 7, this.mutationPools.crowns);
    const dorsalMutation = options.dorsalMutation || pickSeedOption(hash, 11, this.mutationPools.dorsals);
    const clusterMutation =
      options.clusterMutation ||
      (scaleClass === 'critter' && !options.clusterMutation
        ? 'none'
        : pickSeedOption(hash, 15, this.mutationPools.clusters));
    const tailMutation = options.tailMutation || pickSeedOption(hash, 19, this.mutationPools.tails);
    const finishMutation = options.surfaceFinish || pickSeedOption(hash, 23, this.mutationPools.finishes);

    const isChitinOrPlate =
      finishMutation.includes('metal') ||
      finishMutation.includes('chitin') ||
      finishMutation.includes('scale') ||
      finishMutation.includes('plate') ||
      affixObj.preferMetallicArmor;

    // Quantized cache signature so identical anatomical + affix combinations share GPU BufferGeometries
    const signatureKey = `${this.archetypeId}__${affixObj.id}__${crownMutation}__${dorsalMutation}__${clusterMutation}__${tailMutation}__${finishMutation}`;

    return {
      seed: variantSeed,
      seedHash: hash,
      scaleClass,
      affixId: affixObj.id,
      affixPrefixZh: affixObj.prefixZh,
      affix: affixObj,
      crownMutation,
      dorsalMutation,
      clusterMutation,
      tailMutation,
      finishMutation,
      armorMatFlag: isChitinOrPlate ? MAT_METAL : MAT_MATTE,
      organicMatFlag: MAT_MATTE,
      displayNameZh: `${affixObj.prefixZh}${CREATURE_SCALE_CLASSES[scaleClass].labelZh}${this.name}`,
      signatureKey,
    };
  }

  resolvePalette(traits) {
    const af = traits.affix;
    return {
      affix: af,
      armorHex: af.armorHex,
      coatFn: dither3(af.primaryA, af.primaryB, darkenHexColor(af.primaryA, 0.82)),
      undercoatFn: dither2(af.secondaryA, darkenHexColor(af.secondaryA, 0.85), 140),
      armorFn: dither2(af.armorHex, brightenHexColor(af.armorHex, 1.14), 132),
      bellyAoHex: af.bellyAoHex,
      crystalHex: af.crystalHex,
      eyeHex: af.eyeHex,
      boneHex: 0xe7e5e4,
      darkClawHex: 0x1c1917,
      armorMat: traits.armorMatFlag,
      organicMat: traits.organicMatFlag,
    };
  }

  computeCombatStats(scaleClass, traits) {
    const tier = CREATURE_SCALE_CLASSES[normalizeScaleClass(scaleClass)];
    const base = this.combatStats;
    const levelBoost = tier.damageTier - 2;
    return {
      ...base,
      level: Math.max(1, (base.level || 3) + levelBoost * 2),
      maxHp: Math.max(8, Math.round((base.maxHp || 36) * tier.hpMultiplier)),
      ac: (base.ac || 14) + tier.acBonus + (traits.armorMatFlag === MAT_METAL ? 1 : 0),
      speed: base.speed || 9.5,
      xpReward: Math.round((base.xpReward || 180) * tier.hpMultiplier * 1.15),
      scaleClass: tier.id,
      affixId: traits.affixId,
    };
  }

  // Override in each of the 12 anatomical subclasses:
  buildArchetypePartsAndRig(_mats, _vs, _traits, _palette, _scaleProfile) {
    throw new Error(`[CreatureArchetypeBase] Subclass ${this.constructor.name} must implement buildArchetypePartsAndRig`);
  }

  buildInstance(options = {}) {
    const variantSeed = options.variantSeed ?? options.seed ?? 0;
    const scaleProfile = this.resolveScaleProfile(options.scaleClass, variantSeed, options);
    const traits = this.resolveMutationTraits(variantSeed, scaleProfile.scaleClass, options);
    const palette = this.resolvePalette(traits);
    const mats = resolveRigMaterials(options.materials || null);
    const vs = scaleProfile.voxelSize;

    const root = this.buildArchetypePartsAndRig(mats, vs, traits, palette, scaleProfile);
    root.scale.setScalar(1.0); // Scale is baked cleanly into voxelSize so micro-voxel density & pivots match 1:1

    // Measure exact Three.js local bounding box and ensure feet rest cleanly at y = 0
    root.updateMatrixWorld(true);
    const bbox = new THREE.Box3().setFromObject(root);
    if (Number.isFinite(bbox.min.y) && Math.abs(bbox.min.y) > 0.002 && this.rigCategory !== 'floating') {
      const lift = -bbox.min.y;
      for (let i = 0; i < root.children.length; i++) {
        root.children[i].position.y += lift;
      }
      const rd = root.userData?.rig;
      if (rd) {
        if (typeof rd.baseBodyY === 'number') rd.baseBodyY += lift;
        if (typeof rd.baseHeadY === 'number') rd.baseHeadY += lift;
        if (typeof rd.baseShoulderY === 'number') rd.baseShoulderY += lift;
        if (typeof rd.baseHipY === 'number') rd.baseHipY += lift;
        if (typeof rd.baseFrontLegY === 'number') rd.baseFrontLegY += lift;
        if (typeof rd.baseHaloY === 'number') rd.baseHaloY += lift;
        if (typeof rd.baseCrownY === 'number') rd.baseCrownY += lift;
      }
      root.updateMatrixWorld(true);
      bbox.setFromObject(root);
    }

    const sizeVec = new THREE.Vector3();
    bbox.getSize(sizeVec);
    const measuredWidth = Number(Math.max(0.25, sizeVec.x).toFixed(3));
    const measuredHeight = Number(Math.max(0.25, sizeVec.y).toFixed(3));
    const measuredLength = Number(Math.max(0.25, sizeVec.z).toFixed(3));
    const measuredFootprint = Number(
      Math.max(scaleProfile.footprintRadius, Math.hypot(measuredWidth * 0.5, measuredLength * 0.5) * 0.76).toFixed(3)
    );

    const exactSpatialProfile = {
      ...scaleProfile,
      width: measuredWidth,
      height: measuredHeight,
      length: measuredLength,
      footprintRadius: measuredFootprint,
      capsuleRadius: Number(Math.max(0.38, measuredFootprint * 0.85).toFixed(3)),
    };

    const combatStats = this.computeCombatStats(scaleProfile.scaleClass, traits);
    root.name = `ArchetypeRig_${this.archetypeId}_${scaleProfile.scaleClass}`;
    root.userData.archetypeId = this.archetypeId;
    root.userData.archetypeClassName = this.className;
    root.userData.scaleClass = scaleProfile.scaleClass;
    root.userData.displayNameZh = traits.displayNameZh;
    root.userData.mutationTraits = traits;
    root.userData.spatialProfile = exactSpatialProfile;
    root.userData.combatStats = combatStats;
    return root;
  }

  buildThreeRig(materials = null, variantSeed = 0) {
    return this.buildInstance({ materials, variantSeed, scaleClass: this.defaultScaleClass });
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 1: CervidUngulateArchetype (偶蹄鹿/盘羊/灵兽基类)
 * Mutations: branched_antlers | spiral_ibex_horns | crystalline_spirit_antlers
 * -------------------------------------------------------------------------- */
export class CervidUngulateArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'cervid_ungulate',
      name: '偶蹄灵鹿盘羊兽',
      nameEn: 'Cervid & Highland Ungulate',
      rigCategory: 'quadruped',
      baseVoxelSize: 0.056,
      baseFootprintRadius: 0.72,
      baseHeight: 1.48,
      baseWidth: 0.76,
      baseLength: 1.56,
      defaultScaleClass: 'standard',
      preferredLairStyle: 'ancient_moss_tree_sanctum',
      crowns: ['branched_antlers', 'spiral_ibex_horns', 'crystalline_spirit_antlers'],
      dorsals: ['dappled_summer_coat', 'alpine_thick_fleece', 'moss_mantle_ridge'],
      clusters: ['none', 'dew_crystal_withers', 'starlight_antler_tips'],
      tails: ['white_flag_tail', 'tufted_mountain_tail'],
      finishes: ['matte_velvet_hide', 'hybrid_crystal_horn_ao'],
      combatStats: { level: 3, maxHp: 30, ac: 14, speed: 12.5, xpReward: 120 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal) {
    const cacheId = `arch_${traits.signatureKey}`;
    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const bodyVol = new MicroVoxelVolume(11, 11, 18);
      bodyVol.ellipsoid(5, 5.2, 9, 3.8, 3.4, 7.2, (x, y, z) => {
        if (traits.dorsalMutation === 'dappled_summer_coat' && y >= 6 && ((x * 7 + z * 13) % 11 === 0)) {
          return 0xfef3c7;
        }
        return pal.coatFn(x, y, z);
      });
      bodyVol.ellipsoid(5, 6.0, 13.0, 4.1, 3.8, 3.8, traits.dorsalMutation === 'alpine_thick_fleece' ? pal.undercoatFn : pal.coatFn);
      bodyVol.ellipsoid(5, 3.2, 9.0, 2.8, 1.5, 6.2, pal.undercoatFn);
      if (traits.clusterMutation !== 'none') {
        sculptTaperedSegment(bodyVol, 5, 8, 12, 4, 10, 11, 0.9, 0.5, pal.crystalHex, MAT_EMISSIVE);
        sculptTaperedSegment(bodyVol, 5, 8, 9, 6, 10, 8, 0.85, 0.5, pal.crystalHex, MAT_EMISSIVE);
      }
      bakeAnatomicalContactAO(bodyVol, { strength: 0.30 });

      const headVol = new MicroVoxelVolume(15, 16, 12);
      sculptTaperedSegment(headVol, 7, 2, 2, 7, 7, 5, 2.1, 1.7, pal.coatFn, MAT_MATTE);
      headVol.ellipsoid(7, 7.5, 6.2, 2.5, 2.1, 3.2, pal.coatFn);
      headVol.box(6, 6, 8, 8, 7, 11, pal.coatFn);
      headVol.set(7, 7, 11, 0x18181b, MAT_METAL);
      headVol.set(5, 8, 7, pal.eyeHex, MAT_EMISSIVE);
      headVol.set(9, 8, 7, pal.eyeHex, MAT_EMISSIVE);
      headVol.line(5, 8, 5, 2, 10, 4, 0.75, pal.coatFn);
      headVol.line(9, 8, 5, 12, 10, 4, 0.75, pal.coatFn);

      if (traits.crownMutation === 'spiral_ibex_horns') {
        sculptTaperedSegment(headVol, 6, 9, 5, 3, 14, 3, 1.15, 0.9, pal.armorFn, MAT_METAL);
        sculptTaperedSegment(headVol, 3, 14, 3, 2, 11, 0, 0.9, 0.6, pal.armorFn, MAT_METAL);
        sculptTaperedSegment(headVol, 8, 9, 5, 11, 14, 3, 1.15, 0.9, pal.armorFn, MAT_METAL);
        sculptTaperedSegment(headVol, 11, 14, 3, 12, 11, 0, 0.9, 0.6, pal.armorFn, MAT_METAL);
      } else {
        const hornHex = traits.crownMutation === 'crystalline_spirit_antlers' ? pal.crystalHex : pal.boneHex;
        const hornMat = traits.crownMutation === 'crystalline_spirit_antlers' ? MAT_EMISSIVE : pal.armorMat;
        sculptTaperedSegment(headVol, 6, 9, 5, 2, 14, 4, 0.85, 0.55, hornHex, hornMat);
        sculptTaperedSegment(headVol, 8, 9, 5, 12, 14, 4, 0.85, 0.55, hornHex, hornMat);
        headVol.line(4, 12, 5, 4, 15, 7, 0.6, hornHex, hornMat);
        headVol.line(10, 12, 5, 10, 15, 7, 0.6, hornHex, hornMat);
        headVol.line(2, 14, 4, 1, 15, 2, 0.55, hornHex, hornMat);
        headVol.line(12, 14, 4, 13, 15, 2, 0.55, hornHex, hornMat);
      }
      bakeAnatomicalContactAO(headVol, { strength: 0.24 });

      const legVol = new MicroVoxelVolume(4, 13, 4);
      sculptTaperedSegment(legVol, 2, 12, 2, 2, 5, 1.8, 1.35, 0.9, pal.coatFn, MAT_MATTE);
      sculptTaperedSegment(legVol, 2, 5, 1.8, 2, 1, 2.2, 0.88, 0.72, pal.undercoatFn, MAT_MATTE);
      legVol.box(1, 0, 1, 2, 1, 3, pal.darkClawHex, MAT_METAL);
      bakeAnatomicalContactAO(legVol, { strength: 0.22 });

      const tailVol = new MicroVoxelVolume(3, 4, 5);
      sculptTaperedSegment(tailVol, 1, 2, 4, 1, 3, 1, 1.1, 0.7, 0xf8fafc, MAT_MATTE);

      const matStats = inspectVolumeMaterialStats([bodyVol, headVol, legVol, tailVol]);
      return {
        matStats,
        body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -4.5 * vs, z: -9 * vs }, bodyVol),
        head: buildPartTemplate(cacheId, 'head', vs, { x: -7 * vs, y: -2 * vs, z: -3 * vs }, headVol),
        leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -12 * vs, z: -2 * vs }, legVol),
        tail: buildPartTemplate(cacheId, 'tail', vs, { x: -1.5 * vs, y: -2 * vs, z: -4 * vs }, tailVol),
      };
    });

    const root = new THREE.Group();
    const legY = 12.0 * vs;
    const bodyY = 12.6 * vs;
    const headY = 14.2 * vs;
    const headZ = 6.6 * vs;
    const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
    const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
    const tailPivot = makePartPivot('tailPivot', 0, 1.8 * vs, -7.5 * vs, parts.tail, mats);
    bodyGroup.add(tailPivot);
    const limbFL = makePartPivot('limbFL', -2.8 * vs, legY, 5.0 * vs, parts.leg, mats);
    const limbFR = makePartPivot('limbFR', 2.8 * vs, legY, 5.0 * vs, parts.leg, mats);
    const limbBL = makePartPivot('limbBL', -2.8 * vs, legY, -5.2 * vs, parts.leg, mats);
    const limbBR = makePartPivot('limbBR', 2.8 * vs, legY, -5.2 * vs, parts.leg, mats);
    root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);
    root.userData.pbrProfile = { surfaceType: 'fur_and_keratin_horn', contactAoStrength: 0.30, ...parts.matStats };

    return attachStandardRigBindings(
      root,
      cacheId,
      'quadruped',
      vs,
      traits.seed,
      {
        rootRef: root,
        bodyGroup,
        headPivot,
        tailPivot,
        limbFL,
        limbFR,
        limbBL,
        limbBR,
        baseBodyY: bodyY,
        baseHeadY: headY,
        baseHeadZ: headZ,
        baseFrontLegY: legY,
        walkFreq: 9.4,
        walkAmp: 0.66,
        gait: 'gallop',
      },
      animateWildHerbivoreOrBeastRig
    );
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 2: LupineFelinePredatorArchetype (狼/豹/剑齿魔兽基类)
 * Mutations: dorsal_spines | twin_whip_tails | frost_mane_saber_fangs
 * -------------------------------------------------------------------------- */
export class LupineFelinePredatorArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'lupine_feline_predator',
      name: '掠食魔狼剑齿兽',
      nameEn: 'Lupine & Sabertooth Predator',
      rigCategory: 'quadruped',
      baseVoxelSize: 0.064,
      baseFootprintRadius: 0.82,
      baseHeight: 1.38,
      baseWidth: 0.84,
      baseLength: 1.78,
      defaultScaleClass: 'standard',
      preferredLairStyle: 'frost_crystal_beast_plateau',
      crowns: ['saber_fangs', 'frost_mane_crest', 'horned_alpha_brow'],
      dorsals: ['razor_spine_spikes', 'glacial_mane_ruff', 'shadow_panther_sleek'],
      clusters: ['none', 'shoulder_ice_shards', 'cinder_spine_vents'],
      tails: ['bushy_wolf_tail', 'twin_whip_tails', 'spiked_panther_tail'],
      finishes: ['matte_predator_fur', 'hybrid_spine_chitin_ao'],
      combatStats: { level: 4, maxHp: 46, ac: 15, speed: 12.5, xpReward: 280 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal) {
    const cacheId = `arch_${traits.signatureKey}`;
    const animator = createCompositeArchetypeAnimator(animateQuadrupedOrDragonRig);
    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const bodyVol = new MicroVoxelVolume(11, 11, 19);
      bodyVol.ellipsoid(5, 4.8, 12.0, 4.4, 3.9, 5.4, pal.coatFn);
      bodyVol.ellipsoid(5, 4.6, 5.8, 3.5, 3.2, 4.8, pal.coatFn);
      bodyVol.ellipsoid(5, 3.0, 9.5, 2.9, 1.7, 6.4, pal.undercoatFn);

      if (traits.dorsalMutation === 'glacial_mane_ruff' || traits.crownMutation === 'frost_mane_crest') {
        bodyVol.ellipsoid(5, 6.2, 14.2, 4.9, 4.2, 3.4, pal.undercoatFn);
      }
      if (traits.dorsalMutation === 'razor_spine_spikes') {
        for (const sz of [4, 7, 10, 13, 16]) {
          sculptTaperedSegment(bodyVol, 5, 7.5, sz, 5, 10.2, sz - 1.2, 0.95, 0.45, pal.armorFn, MAT_METAL);
        }
      }
      if (traits.clusterMutation !== 'none') {
        sculptTaperedSegment(bodyVol, 2, 7, 13, 0, 10, 12, 0.9, 0.45, pal.crystalHex, MAT_EMISSIVE);
        sculptTaperedSegment(bodyVol, 8, 7, 13, 10, 10, 12, 0.9, 0.45, pal.crystalHex, MAT_EMISSIVE);
      }
      bakeAnatomicalContactAO(bodyVol, { strength: 0.32 });

      const headVol = new MicroVoxelVolume(11, 10, 12);
      headVol.ellipsoid(5, 4.5, 4.5, 3.9, 3.2, 3.8, pal.coatFn);
      headVol.box(3, 3, 7, 7, 5, 11, pal.coatFn);
      headVol.set(5, 5, 11, 0x0f172a, MAT_METAL);
      headVol.set(3, 6, 7, pal.eyeHex, MAT_EMISSIVE);
      headVol.set(7, 6, 7, pal.eyeHex, MAT_EMISSIVE);
      headVol.box(2, 7, 2, 3, 9, 4, pal.coatFn);
      headVol.box(7, 7, 2, 8, 9, 4, pal.coatFn);
      if (traits.crownMutation === 'saber_fangs') {
        headVol.box(3, 0, 9, 3, 3, 10, pal.boneHex, MAT_METAL);
        headVol.box(7, 0, 9, 7, 3, 10, pal.boneHex, MAT_METAL);
      } else if (traits.crownMutation === 'horned_alpha_brow') {
        headVol.line(3, 7, 5, 1, 9, 2, 0.75, pal.armorFn, MAT_METAL);
        headVol.line(7, 7, 5, 9, 9, 2, 0.75, pal.armorFn, MAT_METAL);
      }
      bakeAnatomicalContactAO(headVol, { strength: 0.26 });

      const jawVol = new MicroVoxelVolume(5, 2, 6);
      jawVol.box(1, 0, 0, 3, 1, 5, pal.undercoatFn);
      jawVol.set(1, 1, 4, pal.boneHex);
      jawVol.set(3, 1, 4, pal.boneHex);

      const tailVol = new MicroVoxelVolume(5, 5, 12);
      sculptTaperedSegment(tailVol, 2, 2.5, 11, 2, 2.0, 1, 1.55, 0.75, pal.undercoatFn, MAT_MATTE);
      if (traits.tailMutation === 'spiked_panther_tail') {
        tailVol.box(1, 2, 0, 3, 3, 2, pal.armorFn, MAT_METAL);
      }

      const legVol = new MicroVoxelVolume(4, 11, 5);
      sculptTaperedSegment(legVol, 2, 10, 2, 2, 4, 1.5, 1.6, 1.05, pal.coatFn, MAT_MATTE);
      sculptTaperedSegment(legVol, 2, 4, 1.5, 2, 1, 2.6, 1.05, 0.95, pal.undercoatFn, MAT_MATTE);
      legVol.box(1, 0, 2, 2, 1, 4, pal.darkClawHex, MAT_METAL);
      bakeAnatomicalContactAO(legVol, { strength: 0.25 });

      const matStats = inspectVolumeMaterialStats([bodyVol, headVol, jawVol, tailVol, legVol]);
      return {
        matStats,
        body: buildPartTemplate(cacheId, 'body', vs, { x: -5 * vs, y: -4.2 * vs, z: -9.5 * vs }, bodyVol),
        head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -3.5 * vs, z: -2.5 * vs }, headVol),
        jaw: buildPartTemplate(cacheId, 'jaw', vs, { x: -2.5 * vs, y: -1 * vs, z: 0 }, jawVol),
        tail: buildPartTemplate(cacheId, 'tail', vs, { x: -2 * vs, y: -2.5 * vs, z: -11 * vs }, tailVol),
        leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -10 * vs, z: -2 * vs }, legVol),
      };
    });

    const root = new THREE.Group();
    const legY = 10.0 * vs;
    const bodyY = 10.5 * vs;
    const headY = 12.6 * vs;
    const headZ = 7.0 * vs;

    const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
    const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
    const jawPivot = makePartPivot('jawPivot', 0, -1.0 * vs, 4.0 * vs, parts.jaw, mats);
    headPivot.add(jawPivot);

    const isTwinTail = traits.tailMutation === 'twin_whip_tails';
    const tailPivot = makePartPivot('tailPivot', isTwinTail ? -1.2 * vs : 0, 1.5 * vs, -7.8 * vs, parts.tail, mats);
    bodyGroup.add(tailPivot);
    let secondaryTailPivot = null;
    if (isTwinTail) {
      secondaryTailPivot = makePartPivot('secondaryTailPivot', 1.2 * vs, 1.5 * vs, -7.8 * vs, parts.tail, mats);
      bodyGroup.add(secondaryTailPivot);
    }

    const limbFL = makePartPivot('limbFL', -3.4 * vs, legY, 4.8 * vs, parts.leg, mats);
    const limbFR = makePartPivot('limbFR', 3.4 * vs, legY, 4.8 * vs, parts.leg, mats);
    const limbBL = makePartPivot('limbBL', -3.2 * vs, legY, -5.0 * vs, parts.leg, mats);
    const limbBR = makePartPivot('limbBR', 3.2 * vs, legY, -5.0 * vs, parts.leg, mats);
    root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);
    root.userData.pbrProfile = { surfaceType: 'predator_fur_and_bone_claws', contactAoStrength: 0.32, ...parts.matStats };

    return attachStandardRigBindings(
      root,
      cacheId,
      'quadruped',
      vs,
      traits.seed,
      {
        rootRef: root,
        bodyGroup,
        headPivot,
        jawPivot,
        tailPivot,
        secondaryTailPivot,
        limbFL,
        limbFR,
        limbBL,
        limbBR,
        baseBodyY: bodyY,
        baseHeadY: headY,
        baseHeadZ: headZ,
        baseFrontLegY: legY,
        walkFreq: 10.4,
        walkAmp: 0.72,
        gait: 'gallop',
        restTailPitch: -0.16,
      },
      animator
    );
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 3: WingedWyvernDraconicArchetype (双足飞龙/四足古龙基类)
 * Mutations: bone_wings | bat_wings | feathered_wings, unicorn_horn | crown_dragon_horns, tail_mace
 * -------------------------------------------------------------------------- */
export class WingedWyvernDraconicArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'winged_wyvern_draconic',
      name: '古龙双足飞龙种',
      nameEn: 'Winged Wyvern & Elder Dragon',
      rigCategory: 'quadruped',
      baseVoxelSize: 0.082,
      baseFootprintRadius: 1.28,
      baseHeight: 1.95,
      baseWidth: 2.45,
      baseLength: 2.42,
      defaultScaleClass: 'huge_behemoth',
      preferredLairStyle: 'scorched_dragon_crater',
      crowns: ['royal_crown_dragon_horns', 'unicorn_lance_horn', 'swept_frill_horns'],
      dorsals: ['bat_membrane_wings', 'skeletal_bone_wings', 'feathered_storm_wings'],
      clusters: ['dorsal_breath_crystals', 'obsidian_osteoderms', 'none'],
      tails: ['spiked_tail_mace', 'halberd_blade_tail'],
      finishes: ['metallic_dragon_scales', 'matte_elder_drake_hide'],
      combatStats: { level: 6, maxHp: 88, ac: 18, speed: 11.5, xpReward: 950 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal) {
    const cacheId = `arch_${traits.signatureKey}`;
    const scaleMat = traits.finishMutation === 'metallic_dragon_scales' ? MAT_METAL : pal.armorMat;
    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const bodyVol = new MicroVoxelVolume(13, 12, 20);
      bodyVol.ellipsoid(6, 5.5, 10.5, 4.8, 4.2, 8.0, pal.coatFn, scaleMat);
      bodyVol.ellipsoid(6, 3.2, 10.5, 3.4, 1.8, 6.8, pal.undercoatFn, MAT_MATTE);
      for (let sz = 3; sz <= 17; sz += 3) {
        const ridgeHex = traits.clusterMutation === 'dorsal_breath_crystals' ? pal.crystalHex : pal.boneHex;
        const ridgeMat = traits.clusterMutation === 'dorsal_breath_crystals' ? MAT_EMISSIVE : MAT_METAL;
        sculptTaperedSegment(bodyVol, 6, 8.5, sz, 6, 11.0, sz - 1, 0.85, 0.45, ridgeHex, ridgeMat);
      }
      bakeAnatomicalContactAO(bodyVol, { strength: 0.34 });

      const headVol = new MicroVoxelVolume(13, 12, 14);
      sculptTaperedSegment(headVol, 6, 3, 1, 6, 6, 6, 2.8, 2.5, pal.coatFn, scaleMat);
      headVol.ellipsoid(6, 6.2, 7.2, 3.4, 2.8, 3.8, pal.coatFn, scaleMat);
      headVol.box(4, 5, 9, 8, 7, 13, pal.coatFn, scaleMat);
      headVol.set(4, 7, 8, pal.eyeHex, MAT_EMISSIVE);
      headVol.set(8, 7, 8, pal.eyeHex, MAT_EMISSIVE);
      if (traits.crownMutation === 'unicorn_lance_horn') {
        sculptTaperedSegment(headVol, 6, 7.5, 8, 6, 11.2, 13, 1.15, 0.45, pal.boneHex, MAT_METAL);
      } else if (traits.crownMutation === 'royal_crown_dragon_horns') {
        for (const [hx, tx, ty] of [[4, 1, 11], [6, 6, 11.5], [8, 11, 11]]) {
          sculptTaperedSegment(headVol, hx, 8, 6, tx, ty, 1, 0.95, 0.45, pal.boneHex, MAT_METAL);
        }
      } else {
        sculptTaperedSegment(headVol, 4, 8, 6, 1, 10, 1, 0.9, 0.5, pal.boneHex, MAT_METAL);
        sculptTaperedSegment(headVol, 8, 8, 6, 11, 10, 1, 0.9, 0.5, pal.boneHex, MAT_METAL);
        headVol.box(1, 5, 4, 2, 8, 6, pal.crystalHex, MAT_EMISSIVE);
        headVol.box(10, 5, 4, 11, 8, 6, pal.crystalHex, MAT_EMISSIVE);
      }
      bakeAnatomicalContactAO(headVol, { strength: 0.28 });

      const jawVol = new MicroVoxelVolume(6, 3, 7);
      jawVol.box(1, 0, 0, 4, 1, 6, pal.coatFn, scaleMat);
      jawVol.box(2, 1, 2, 3, 2, 5, pal.crystalHex, MAT_EMISSIVE);

      const sparHex = traits.dorsalMutation === 'skeletal_bone_wings' ? pal.boneHex : traits.affix.armorHex;
      const memA =
        traits.dorsalMutation === 'feathered_storm_wings'
          ? 0xf8fafc
          : traits.dorsalMutation === 'skeletal_bone_wings'
            ? darkenHexColor(traits.affix.primaryA, 0.55)
            : traits.affix.primaryB;
      const memB = traits.dorsalMutation === 'feathered_storm_wings' ? traits.affix.secondaryA : traits.affix.secondaryA;
      const wL = sculptDragonWingVolume(true, sparHex, MAT_METAL, memA, memB, pal.boneHex, pal.crystalHex);
      const wR = sculptDragonWingVolume(false, sparHex, MAT_METAL, memA, memB, pal.boneHex, pal.crystalHex);
      if (traits.dorsalMutation === 'skeletal_bone_wings') {
        // Carve tattered bone-wing fenestrations in membrane while preserving bone spars
        for (const wv of [wL.vol, wR.vol]) {
          for (let z = 1; z < 7; z += 2) {
            for (let x = 3; x < 12; x += 3) {
              if (wv.inBounds(x, 3, z)) wv.set(x, 3, z, 0);
            }
          }
        }
      }

      const tailVol = new MicroVoxelVolume(7, 7, 15);
      sculptTaperedSegment(tailVol, 3, 3.5, 14, 3, 2.8, 3, 2.0, 1.0, pal.coatFn, scaleMat);
      if (traits.tailMutation === 'spiked_tail_mace') {
        tailVol.ellipsoid(3, 3, 2.2, 2.6, 2.2, 2.4, pal.armorFn, MAT_METAL);
        tailVol.set(0, 3, 2, pal.boneHex, MAT_METAL);
        tailVol.set(6, 3, 2, pal.boneHex, MAT_METAL);
        tailVol.set(3, 6, 2, pal.crystalHex, MAT_EMISSIVE);
      } else {
        tailVol.box(1, 3, 0, 5, 4, 4, pal.crystalHex, MAT_EMISSIVE);
      }
      bakeAnatomicalContactAO(tailVol, { strength: 0.25 });

      const legVol = new MicroVoxelVolume(5, 11, 6);
      sculptTaperedSegment(legVol, 2.5, 10, 2.5, 2.5, 4, 2, 1.9, 1.3, pal.coatFn, scaleMat);
      sculptTaperedSegment(legVol, 2.5, 4, 2, 2.5, 1, 3, 1.3, 1.15, pal.coatFn, scaleMat);
      legVol.set(1, 0, 5, pal.boneHex, MAT_METAL);
      legVol.set(3, 0, 5, pal.boneHex, MAT_METAL);
      bakeAnatomicalContactAO(legVol, { strength: 0.28 });

      const matStats = inspectVolumeMaterialStats([bodyVol, headVol, jawVol, wL.vol, tailVol, legVol]);
      return {
        matStats,
        body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -4.8 * vs, z: -10 * vs }, bodyVol),
        head: buildPartTemplate(cacheId, 'head', vs, { x: -6 * vs, y: -3 * vs, z: -1.5 * vs }, headVol),
        jaw: buildPartTemplate(cacheId, 'jaw', vs, { x: -3 * vs, y: -1 * vs, z: 0 }, jawVol),
        wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wL.offset.x * vs, y: wL.offset.y * vs, z: wL.offset.z * vs }, wL.vol),
        wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wR.offset.x * vs, y: wR.offset.y * vs, z: wR.offset.z * vs }, wR.vol),
        tail: buildPartTemplate(cacheId, 'tail', vs, { x: -3 * vs, y: -3.5 * vs, z: -14 * vs }, tailVol),
        leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2.5 * vs, y: -10 * vs, z: -2.5 * vs }, legVol),
      };
    });

    const root = new THREE.Group();
    const legY = 10.0 * vs;
    const bodyY = 10.8 * vs;
    const headY = 13.5 * vs;
    const headZ = 8.2 * vs;

    const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
    const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
    const jawPivot = makePartPivot('jawPivot', 0, 1.8 * vs, 6.6 * vs, parts.jaw, mats);
    headPivot.add(jawPivot);

    const wingL = makePartPivot('wingL', -4.2 * vs, 3.2 * vs, 3.2 * vs, parts.wingL, mats);
    const wingR = makePartPivot('wingR', 4.2 * vs, 3.2 * vs, 3.2 * vs, parts.wingR, mats);
    const tailPivot = makePartPivot('tailPivot', 0, 0.8 * vs, -8.8 * vs, parts.tail, mats);
    bodyGroup.add(wingL, wingR, tailPivot);

    const limbFL = makePartPivot('limbFL', -4.2 * vs, legY, 5.2 * vs, parts.leg, mats);
    const limbFR = makePartPivot('limbFR', 4.2 * vs, legY, 5.2 * vs, parts.leg, mats);
    const limbBL = makePartPivot('limbBL', -4.0 * vs, legY, -5.2 * vs, parts.leg, mats);
    const limbBR = makePartPivot('limbBR', 4.0 * vs, legY, -5.2 * vs, parts.leg, mats);
    root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);
    root.userData.pbrProfile = { surfaceType: 'draconic_scale_and_wing_membrane', contactAoStrength: 0.34, ...parts.matStats };

    return attachStandardRigBindings(
      root,
      cacheId,
      'quadruped',
      vs,
      traits.seed,
      {
        rootRef: root,
        bodyGroup,
        headPivot,
        jawPivot,
        wingL,
        wingR,
        tailPivot,
        limbFL,
        limbFR,
        limbBL,
        limbBR,
        hasWings: true,
        restWingAngle: 0.26,
        baseBodyY: bodyY,
        baseHeadY: headY,
        baseHeadZ: headZ,
        baseFrontLegY: legY,
        walkFreq: 7.8,
        walkAmp: 0.62,
      },
      animateQuadrupedOrDragonRig
    );
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 4: ColossalGolemTitanArchetype (重装巨像/山岭泰坦基类)
 * Mutations: rune_furnace_core, pauldron_watchtowers, asymmetric_crystal_arm
 * -------------------------------------------------------------------------- */
export class ColossalGolemTitanArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'colossal_golem_titan',
      name: '重装山岭符文泰坦',
      nameEn: 'Colossal Rune Golem Titan',
      rigCategory: 'colossus',
      baseVoxelSize: 0.088,
      baseFootprintRadius: 1.18,
      baseHeight: 2.55,
      baseWidth: 1.92,
      baseLength: 1.45,
      defaultScaleClass: 'colossal_apex',
      preferredLairStyle: 'scorched_dragon_crater',
      crowns: ['sentinel_visor_helm', 'shattered_iron_crown', 'monolith_rune_head'],
      dorsals: ['pauldron_watchtowers', 'stepped_mountain_slabs', 'furnace_chimney_stacks'],
      clusters: ['rune_furnace_core', 'astral_halo_ring'],
      tails: ['asymmetric_crystal_crusher_arm', 'twin_siege_fists'],
      finishes: ['forged_plate_metal_ao', 'basalt_stone_and_bronze'],
      combatStats: { level: 7, maxHp: 124, ac: 19, speed: 7.5, xpReward: 1400 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal) {
    const cacheId = `arch_${traits.signatureKey}`;
    const bodyMat = traits.finishMutation === 'forged_plate_metal_ao' ? MAT_METAL : MAT_MATTE;
    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const bodyVol = new MicroVoxelVolume(17, 15, 11);
      bodyVol.box(3, 1, 2, 13, 5, 8, pal.armorFn, MAT_METAL);
      bodyVol.ellipsoid(8, 9.0, 5.2, 6.8, 5.2, 4.6, pal.coatFn, bodyMat);
      // Exposed Glowing Rune Furnace Core in Chest Cavity
      bodyVol.box(6, 7, 8, 10, 11, 9, pal.bellyAoHex, MAT_METAL);
      bodyVol.box(7, 8, 9, 9, 10, 10, pal.crystalHex, MAT_EMISSIVE);
      if (traits.dorsalMutation === 'pauldron_watchtowers') {
        // Miniature crenellated watchtower battlements atop broad titan shoulders
        bodyVol.box(1, 11, 3, 4, 14, 7, pal.armorFn, MAT_METAL);
        bodyVol.box(12, 11, 3, 15, 14, 7, pal.armorFn, MAT_METAL);
        bodyVol.set(1, 14, 7, pal.crystalHex, MAT_EMISSIVE);
        bodyVol.set(15, 14, 7, pal.crystalHex, MAT_EMISSIVE);
      } else if (traits.dorsalMutation === 'furnace_chimney_stacks') {
        bodyVol.cylinder(4, 3, 11, 14, 1.3, 1.1, pal.armorFn, MAT_METAL);
        bodyVol.cylinder(12, 3, 11, 14, 1.3, 1.1, pal.armorFn, MAT_METAL);
        bodyVol.set(4, 14, 3, pal.crystalHex, MAT_EMISSIVE);
        bodyVol.set(12, 14, 3, pal.crystalHex, MAT_EMISSIVE);
      }
      bakeAnatomicalContactAO(bodyVol, { strength: 0.35 });

      const headVol = new MicroVoxelVolume(9, 9, 9);
      headVol.box(2, 1, 2, 6, 7, 6, pal.armorFn, MAT_METAL);
      headVol.box(3, 4, 7, 5, 4, 7, pal.eyeHex, MAT_EMISSIVE);
      if (traits.crownMutation === 'shattered_iron_crown') {
        headVol.set(2, 8, 6, pal.crystalHex, MAT_EMISSIVE);
        headVol.set(4, 8, 6, pal.armorHex, MAT_METAL);
        headVol.set(6, 8, 6, pal.crystalHex, MAT_EMISSIVE);
      }
      bakeAnatomicalContactAO(headVol, { strength: 0.26 });

      const armLVol = new MicroVoxelVolume(7, 15, 7);
      sculptTaperedSegment(armLVol, 3.5, 13, 3.5, 3.5, 2, 3.5, 2.4, 2.1, pal.coatFn, bodyMat);
      armLVol.box(1, 0, 1, 5, 4, 5, pal.armorFn, MAT_METAL);
      bakeAnatomicalContactAO(armLVol, { strength: 0.28 });

      // Right arm supports Asymmetric Crystal Crusher Giant Arm mutation
      const isAsymCrystal = traits.tailMutation === 'asymmetric_crystal_crusher_arm';
      const armRVol = new MicroVoxelVolume(9, 16, 9);
      sculptTaperedSegment(armRVol, 4, 14, 4, 4, 3, 4, isAsymCrystal ? 3.1 : 2.4, isAsymCrystal ? 3.4 : 2.2, pal.armorFn, MAT_METAL);
      if (isAsymCrystal) {
        sculptTaperedSegment(armRVol, 5, 9, 4, 8, 14, 5, 1.3, 0.55, pal.crystalHex, MAT_EMISSIVE);
        sculptTaperedSegment(armRVol, 4, 4, 5, 7, 7, 8, 1.2, 0.5, pal.crystalHex, MAT_EMISSIVE);
        armRVol.box(1, 0, 1, 7, 5, 7, pal.armorFn, MAT_METAL);
      } else {
        armRVol.box(2, 0, 2, 6, 4, 6, pal.armorFn, MAT_METAL);
      }
      bakeAnatomicalContactAO(armRVol, { strength: 0.30 });

      const legVol = new MicroVoxelVolume(6, 11, 7);
      legVol.cylinder(3, 3, 2, 10, 2.2, 2.3, pal.coatFn, bodyMat);
      legVol.box(1, 0, 1, 4, 2, 5, pal.armorFn, MAT_METAL);
      bakeAnatomicalContactAO(legVol, { strength: 0.30 });

      let haloTpl = null;
      if (traits.clusterMutation === 'astral_halo_ring') {
        const haloVol = new MicroVoxelVolume(11, 3, 11);
        for (let a = 0; a < 12; a++) {
          const ang = (a * Math.PI * 2) / 12;
          const hx = Math.round(5 + Math.cos(ang) * 4.2);
          const hz = Math.round(5 + Math.sin(ang) * 4.2);
          haloVol.set(hx, 1, hz, a % 2 === 0 ? pal.crystalHex : pal.boneHex, a % 2 === 0 ? MAT_EMISSIVE : MAT_METAL);
        }
        haloTpl = buildPartTemplate(cacheId, 'halo', vs, { x: -5 * vs, y: -1 * vs, z: -5 * vs }, haloVol);
      }

      const matStats = inspectVolumeMaterialStats([bodyVol, headVol, armLVol, armRVol, legVol]);
      return {
        matStats,
        body: buildPartTemplate(cacheId, 'body', vs, { x: -8 * vs, y: -1 * vs, z: -5 * vs }, bodyVol),
        head: buildPartTemplate(cacheId, 'head', vs, { x: -4.5 * vs, y: -1 * vs, z: -4.5 * vs }, headVol),
        armL: buildPartTemplate(cacheId, 'armL', vs, { x: -3.5 * vs, y: -13 * vs, z: -3.5 * vs }, armLVol),
        armR: buildPartTemplate(cacheId, 'armR', vs, { x: -4 * vs, y: -14 * vs, z: -4 * vs }, armRVol),
        leg: buildPartTemplate(cacheId, 'leg', vs, { x: -3 * vs, y: -10 * vs, z: -3 * vs }, legVol),
        halo: haloTpl,
      };
    });

    const root = new THREE.Group();
    const hipY = 10.0 * vs;
    const shoulderY = 21.5 * vs;
    const neckY = 23.0 * vs;
    const bodyGroup = makePartPivot('bodyGroup', 0, hipY, 0, parts.body, mats);
    const headPivot = makePartPivot('headPivot', 0, neckY, 0.8 * vs, parts.head, mats);
    const leftArmPivot = makePartPivot('leftArmPivot', -8.2 * vs, shoulderY, 0, parts.armL, mats);
    const rightArmPivot = makePartPivot('rightArmPivot', 8.6 * vs, shoulderY, 0, parts.armR, mats);
    const leftLegPivot = makePartPivot('leftLegPivot', -3.6 * vs, hipY, 0, parts.leg, mats);
    const rightLegPivot = makePartPivot('rightLegPivot', 3.6 * vs, hipY, 0, parts.leg, mats);
    root.add(bodyGroup, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);

    const rigData = {
      rootRef: root,
      bodyGroup,
      headPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      limbFL: leftArmPivot,
      limbFR: rightArmPivot,
      limbBL: leftLegPivot,
      limbBR: rightLegPivot,
      baseBodyY: hipY,
      baseHeadY: neckY,
      baseShoulderY: shoulderY,
      baseHipY: hipY,
      combatStyle: 'colossus',
      walkFreq: 5.2,
      walkAmp: 0.54,
      walkBob: 0.055,
      restLArmZ: 0.12,
      restRArmZ: -0.14,
    };
    if (parts.halo) {
      const baseHaloY = 30.5 * vs;
      const crownHaloPivot = makePartPivot('crownHaloPivot', 0, baseHaloY, 0, parts.halo, mats);
      root.add(crownHaloPivot);
      rigData.crownHaloPivot = crownHaloPivot;
      rigData.baseHaloY = baseHaloY;
    }
    root.userData.pbrProfile = { surfaceType: 'colossus_forged_armor_and_stone', contactAoStrength: 0.35, ...parts.matStats };
    return attachStandardRigBindings(root, cacheId, 'colossus', vs, traits.seed, rigData, animateBipedOrColossusRig);
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 5: ArachnidCrustaceanArchetype (多足甲壳巨蟹/魔蛛/巨蝎基类)
 * Mutations: asymmetric_siege_chela, crystalline_carapace, scorpion_venom_stinger
 * -------------------------------------------------------------------------- */
export class ArachnidCrustaceanArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'arachnid_crustacean',
      name: '重甲多足魔蝎巨蟹',
      nameEn: 'Arachnid & Armored Crustacean',
      rigCategory: 'crustacean',
      baseVoxelSize: 0.064,
      baseFootprintRadius: 0.98,
      baseHeight: 1.25,
      baseWidth: 1.72,
      baseLength: 1.65,
      defaultScaleClass: 'standard',
      preferredLairStyle: 'behemoth_bone_totem_ring',
      crowns: ['stalked_compound_eyes', 'eight_spider_ocelli', 'horned_carapace_rostrum'],
      dorsals: ['crystalline_carapace', 'barnacle_iron_shell', 'segmented_chitin_plates'],
      clusters: ['carapace_ore_clusters', 'venom_gland_nodes', 'none'],
      tails: ['scorpion_venom_stinger', 'broad_crab_telson', 'spinneret_abdomen'],
      finishes: ['specular_chitin_shell', 'mineral_stone_chitin'],
      combatStats: { level: 4, maxHp: 48, ac: 17, speed: 9.0, xpReward: 340 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal) {
    const cacheId = `arch_${traits.signatureKey}`;
    const animator = createCompositeArchetypeAnimator(animateGiantCrabRig);
    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const bodyVol = new MicroVoxelVolume(15, 9, 13);
      bodyVol.ellipsoid(7, 4.2, 6.5, 6.2, 3.2, 5.4, pal.coatFn, MAT_METAL);
      bodyVol.ellipsoid(7, 2.2, 6.5, 4.8, 1.3, 4.2, pal.undercoatFn, MAT_MATTE);
      if (traits.crownMutation === 'stalked_compound_eyes') {
        bodyVol.box(5, 6, 10, 5, 8, 10, pal.eyeHex, MAT_EMISSIVE);
        bodyVol.box(9, 6, 10, 9, 8, 10, pal.eyeHex, MAT_EMISSIVE);
      } else {
        for (const ex of [5, 6, 8, 9]) bodyVol.set(ex, 5, 11, pal.eyeHex, MAT_EMISSIVE);
      }
      if (traits.dorsalMutation === 'crystalline_carapace' || traits.clusterMutation !== 'none') {
        sculptTaperedSegment(bodyVol, 5, 6.5, 6, 3.5, 8.6, 5, 1.0, 0.45, pal.crystalHex, MAT_EMISSIVE);
        sculptTaperedSegment(bodyVol, 9, 6.5, 6, 10.5, 8.6, 5, 1.0, 0.45, pal.crystalHex, MAT_EMISSIVE);
      }
      bakeAnatomicalContactAO(bodyVol, { strength: 0.34 });

      // Asymmetric massive right siege pincer vs nimble left cutter pincer
      const clawRVol = new MicroVoxelVolume(9, 7, 11);
      sculptTaperedSegment(clawRVol, 2, 3.5, 1, 5, 3.5, 7, 1.8, 2.8, pal.armorFn, MAT_METAL);
      clawRVol.ellipsoid(5, 3.5, 7.5, 2.9, 2.2, 3.0, pal.coatFn, MAT_METAL);
      clawRVol.box(4, 2, 9, 6, 4, 10, pal.boneHex, MAT_METAL);
      bakeAnatomicalContactAO(clawRVol, { strength: 0.28 });

      const clawLVol = new MicroVoxelVolume(6, 5, 9);
      sculptTaperedSegment(clawLVol, 4, 2.5, 1, 2.5, 2.5, 6, 1.3, 1.7, pal.armorFn, MAT_METAL);
      clawLVol.box(2, 2, 6, 3, 3, 8, pal.boneHex, MAT_METAL);
      bakeAnatomicalContactAO(clawLVol, { strength: 0.25 });

      const legLVol = new MicroVoxelVolume(11, 10, 4);
      sculptTaperedSegment(legLVol, 9, 5, 2, 5, 8.5, 2, 1.15, 0.95, pal.coatFn, MAT_METAL);
      sculptTaperedSegment(legLVol, 5, 8.5, 2, 1, 0, 2, 0.95, 0.65, pal.armorFn, MAT_METAL);

      const legRVol = new MicroVoxelVolume(11, 10, 4);
      sculptTaperedSegment(legRVol, 1, 5, 2, 5, 8.5, 2, 1.15, 0.95, pal.coatFn, MAT_METAL);
      sculptTaperedSegment(legRVol, 5, 8.5, 2, 9, 0, 2, 0.95, 0.65, pal.armorFn, MAT_METAL);

      let stingerTpl = null;
      if (traits.tailMutation === 'scorpion_venom_stinger' || traits.tailMutation === 'spinneret_abdomen') {
        const stVol = new MicroVoxelVolume(7, 13, 11);
        if (traits.tailMutation === 'scorpion_venom_stinger') {
          sculptTaperedSegment(stVol, 3, 2, 9, 3, 7, 3, 1.9, 1.4, pal.coatFn, MAT_METAL);
          sculptTaperedSegment(stVol, 3, 7, 3, 3, 11.5, 7, 1.4, 1.0, pal.armorFn, MAT_METAL);
          sculptTaperedSegment(stVol, 3, 11.5, 7, 3, 9.5, 10, 0.95, 0.45, pal.crystalHex, MAT_EMISSIVE);
        } else {
          stVol.ellipsoid(3, 4.5, 4.5, 3.0, 3.2, 4.0, pal.coatFn, MAT_METAL);
          stVol.set(3, 5, 1, pal.crystalHex, MAT_EMISSIVE);
        }
        bakeAnatomicalContactAO(stVol, { strength: 0.25 });
        stingerTpl = buildPartTemplate(cacheId, 'stinger', vs, { x: -3 * vs, y: -2 * vs, z: -9 * vs }, stVol);
      }

      const matStats = inspectVolumeMaterialStats([bodyVol, clawRVol, clawLVol, legLVol]);
      return {
        matStats,
        body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -3 * vs, z: -6.5 * vs }, bodyVol),
        clawR: buildPartTemplate(cacheId, 'clawR', vs, { x: -2 * vs, y: -3.5 * vs, z: -1 * vs }, clawRVol),
        clawL: buildPartTemplate(cacheId, 'clawL', vs, { x: -4 * vs, y: -2.5 * vs, z: -1 * vs }, clawLVol),
        legL: buildPartTemplate(cacheId, 'legL', vs, { x: -9 * vs, y: -5 * vs, z: -2 * vs }, legLVol),
        legR: buildPartTemplate(cacheId, 'legR', vs, { x: -1 * vs, y: -5 * vs, z: -2 * vs }, legRVol),
        stinger: stingerTpl,
      };
    });

    const root = new THREE.Group();
    const baseBodyY = 5.2 * vs;
    const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.body, mats);
    const clawRPivot = makePartPivot('clawRPivot', 5.2 * vs, 0.5 * vs, 4.2 * vs, parts.clawR, mats);
    const clawLPivot = makePartPivot('clawLPivot', -5.2 * vs, 0.4 * vs, 4.2 * vs, parts.clawL, mats);
    bodyGroup.add(clawRPivot, clawLPivot);

    let stingerTailPivot = null;
    if (parts.stinger) {
      stingerTailPivot = makePartPivot('stingerTailPivot', 0, 1.5 * vs, -4.6 * vs, parts.stinger, mats);
      bodyGroup.add(stingerTailPivot);
    }

    const socketZs = [2.6, 0.9, -0.9, -2.6];
    const restLegYaws = [-0.42, -0.14, 0.16, 0.46];
    const leftLegs = [];
    const rightLegs = [];
    for (let i = 0; i < 4; i++) {
      const legL = makePartPivot(`legL${i + 1}`, -5.2 * vs, 0, socketZs[i] * vs, parts.legL, mats);
      const legR = makePartPivot(`legR${i + 1}`, 5.2 * vs, 0, socketZs[i] * vs, parts.legR, mats);
      legL.rotation.y = restLegYaws[i];
      legR.rotation.y = -restLegYaws[i];
      bodyGroup.add(legL, legR);
      leftLegs.push(legL);
      rightLegs.push(legR);
    }
    root.add(bodyGroup);
    root.userData.pbrProfile = { surfaceType: 'specular_chitin_carapace', contactAoStrength: 0.34, ...parts.matStats };

    return attachStandardRigBindings(
      root,
      cacheId,
      'crustacean',
      vs,
      traits.seed,
      {
        rootRef: root,
        bodyGroup,
        headPivot: clawRPivot,
        clawLPivot,
        clawRPivot,
        stingerTailPivot,
        tailPivot: stingerTailPivot,
        leftLegs,
        rightLegs,
        legs: [...leftLegs, ...rightLegs],
        restLegYaws,
        limbFL: leftLegs[0],
        limbFR: rightLegs[0],
        limbBL: leftLegs[3],
        limbBR: rightLegs[3],
        baseBodyY,
      },
      animator
    );
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 6: GelatinousElementalSlimeArchetype (半透明晶核史莱姆基类)
 * Mutations: royal_crown, suspended_elemental_core, fission_mini_slimelets
 * -------------------------------------------------------------------------- */
export class GelatinousElementalSlimeArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'gelatinous_elemental_slime',
      name: '元素晶核史莱姆',
      nameEn: 'Gelatinous Elemental Core Slime',
      rigCategory: 'slime',
      baseVoxelSize: 0.052,
      baseFootprintRadius: 0.56,
      baseHeight: 0.88,
      baseWidth: 0.82,
      baseLength: 0.82,
      defaultScaleClass: 'standard',
      preferredLairStyle: 'frost_crystal_beast_plateau',
      crowns: ['droplet_antenna_tip', 'royal_gem_crown', 'elemental_halo_crest'],
      dorsals: ['translucent_jelly_shell', 'liquid_mithril_sheen'],
      clusters: ['suspended_polyhedral_core', 'twin_vortex_nuclei'],
      tails: ['single_mother_body', 'orbiting_fission_slimelets'],
      finishes: ['glossy_gel_matte', 'metallic_mercury_gel'],
      combatStats: { level: 3, maxHp: 32, ac: 14, speed: 9.0, xpReward: 190 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal, scaleProfile) {
    const cacheId = `arch_${traits.signatureKey}`;
    const animator = createCompositeArchetypeAnimator(animateJrpgSlimeRig);
    const gelMat =
      traits.dorsalMutation === 'liquid_mithril_sheen' || traits.finishMutation === 'metallic_mercury_gel'
        ? MAT_METAL
        : MAT_MATTE;

    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const bodyVol = new MicroVoxelVolume(15, 14, 15);
      bodyVol.ellipsoid(7, 5.2, 7, 6.2, 5.0, 6.2, pal.coatFn, gelMat);
      sculptTaperedSegment(bodyVol, 7, 9.0, 7, 7, 13.0, 7, 2.4, 0.65, pal.crystalHex, gelMat);
      // Expressive JRPG eyes & specular highlight gleam
      bodyVol.box(4, 5, 12, 5, 6, 13, 0x0f172a, MAT_METAL);
      bodyVol.box(9, 5, 12, 10, 6, 13, 0x0f172a, MAT_METAL);
      bodyVol.set(4, 6, 13, 0xffffff, MAT_EMISSIVE);
      bodyVol.set(9, 6, 13, 0xffffff, MAT_EMISSIVE);
      bodyVol.box(4, 9, 10, 5, 10, 11, 0xffffff, MAT_METAL);
      bakeAnatomicalContactAO(bodyVol, { strength: 0.24 });

      const coreVol = new MicroVoxelVolume(7, 7, 7);
      coreVol.ellipsoid(3, 3, 3, 2.2, 2.4, 2.2, pal.crystalHex, MAT_EMISSIVE);
      if (traits.clusterMutation === 'twin_vortex_nuclei') {
        coreVol.set(1, 4, 3, pal.eyeHex, MAT_EMISSIVE);
        coreVol.set(5, 2, 3, pal.eyeHex, MAT_EMISSIVE);
      }

      let crownTpl = null;
      if (traits.crownMutation === 'royal_gem_crown' || traits.crownMutation === 'elemental_halo_crest') {
        const crVol = new MicroVoxelVolume(9, 6, 9);
        crVol.cylinder(4, 4, 0, 2, 3.2, 3.4, 0xfacc15, MAT_METAL);
        for (const [px, pz, gem] of [[4, 7, 0xef4444], [1, 4, 0x38bdf8], [7, 4, 0x10b981], [4, 1, pal.crystalHex]]) {
          crVol.box(px, 2, pz, px, 4, pz, 0xfacc15, MAT_METAL);
          crVol.set(px, 3, pz, gem, MAT_EMISSIVE);
        }
        crownTpl = buildPartTemplate(cacheId, 'crown', vs, { x: -4 * vs, y: 0, z: -4 * vs }, crVol);
      }

      let miniTpl = null;
      if (traits.tailMutation === 'orbiting_fission_slimelets') {
        const mVol = new MicroVoxelVolume(6, 6, 6);
        mVol.ellipsoid(2.5, 2.2, 2.5, 2.2, 1.9, 2.2, pal.coatFn, gelMat);
        mVol.set(2.5 | 0, 4, 2.5 | 0, pal.crystalHex, MAT_EMISSIVE);
        miniTpl = buildPartTemplate(cacheId, 'mini', vs, { x: -2.5 * vs, y: 0, z: -2.5 * vs }, mVol);
      }

      const matStats = inspectVolumeMaterialStats([bodyVol, coreVol]);
      return {
        matStats,
        body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: 0, z: -7 * vs }, bodyVol),
        core: buildPartTemplate(cacheId, 'core', vs, { x: -3 * vs, y: -3 * vs, z: -3 * vs }, coreVol),
        crown: crownTpl,
        mini: miniTpl,
      };
    });

    const root = new THREE.Group();
    const baseCoreY = 5.2 * vs;
    const baseCrownY = 11.8 * vs;
    const bodyGroup = makePartPivot('bodyGroup', 0, 0, 0, parts.body, mats);
    const corePivot = makePartPivot('corePivot', 0, baseCoreY, 0, parts.core, mats);
    root.add(bodyGroup, corePivot);

    let crownPivot = null;
    if (parts.crown) {
      crownPivot = makePartPivot('crownPivot', 0, baseCrownY, 0, parts.crown, mats);
      root.add(crownPivot);
    }

    const slimeletPivots = [];
    if (parts.mini) {
      for (let i = 0; i < 3; i++) {
        const sp = makePartPivot(`slimelet_${i}`, 0, 0, 0, parts.mini, mats);
        root.add(sp);
        slimeletPivots.push(sp);
      }
    }
    root.userData.pbrProfile = { surfaceType: 'translucent_elemental_gel', contactAoStrength: 0.24, ...parts.matStats };

    return attachStandardRigBindings(
      root,
      cacheId,
      'slime',
      vs,
      traits.seed,
      {
        rootRef: root,
        bodyGroup,
        headPivot: crownPivot || corePivot,
        corePivot,
        crownPivot,
        slimeletPivots,
        slimeletOrbitR: Math.max(0.45, scaleProfile.footprintRadius * 0.92),
        limbFL: bodyGroup,
        limbFR: bodyGroup,
        limbBL: bodyGroup,
        limbBR: bodyGroup,
        baseBodyY: 0,
        baseCoreY,
        baseCrownY,
        hopFreq: 2.35,
        hopHeight: 0.25 * scaleProfile.scaleMultiplier,
      },
      animator
    );
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 7: AvianGriffonRaptorArchetype (猛禽/狮鹫/雷鸟基类)
 * -------------------------------------------------------------------------- */
export class AvianGriffonRaptorArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'avian_griffon_raptor',
      name: '巡天狮鹫雷鸟兽',
      nameEn: 'Avian Griffon & Thunderbird Raptor',
      rigCategory: 'quadruped',
      baseVoxelSize: 0.066,
      baseFootprintRadius: 1.02,
      baseHeight: 1.68,
      baseWidth: 2.18,
      baseLength: 1.92,
      defaultScaleClass: 'alpha_elite',
      preferredLairStyle: 'behemoth_bone_totem_ring',
      crowns: ['gilded_aquila_crest', 'thunderbird_lightning_plumes', 'imperial_horned_owl_ears'],
      dorsals: ['broad_snow_pinions', 'storm_bronze_feathers', 'crimson_roc_wings'],
      clusters: ['storm_feather_sparks', 'none'],
      tails: ['fanned_raptor_tail', 'lion_tufted_whip_tail'],
      finishes: ['layered_plumage_and_talons', 'gilded_storm_armor_ao'],
      combatStats: { level: 5, maxHp: 68, ac: 16, speed: 12.5, xpReward: 620 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal) {
    const cacheId = `arch_${traits.signatureKey}`;
    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const featherBreast = dither2(0xf8fafc, pal.affix?.secondaryA || 0xe2e8f0, 145);
      const bodyVol = new MicroVoxelVolume(13, 12, 19);
      bodyVol.ellipsoid(6, 5.5, 6.5, 4.2, 3.8, 5.2, pal.coatFn, MAT_MATTE);
      bodyVol.ellipsoid(6, 6.2, 12.8, 4.8, 4.4, 4.6, featherBreast, MAT_MATTE);
      bodyVol.ellipsoid(6, 3.3, 9.5, 3.2, 1.6, 6.0, pal.undercoatFn, MAT_MATTE);
      bakeAnatomicalContactAO(bodyVol, { strength: 0.30 });

      const headVol = new MicroVoxelVolume(11, 12, 13);
      headVol.ellipsoid(5, 5.5, 5.5, 3.6, 3.4, 3.8, featherBreast, MAT_MATTE);
      // Hooked golden raptor beak
      sculptTaperedSegment(headVol, 5, 5.2, 8.5, 5, 3.8, 12, 1.6, 0.65, 0xeab308, MAT_METAL);
      headVol.set(3, 6, 8, pal.eyeHex, MAT_EMISSIVE);
      headVol.set(7, 6, 8, pal.eyeHex, MAT_EMISSIVE);
      const plumeHex = traits.crownMutation === 'thunderbird_lightning_plumes' ? pal.crystalHex : 0xfacc15;
      const plumeMat = traits.crownMutation === 'thunderbird_lightning_plumes' ? MAT_EMISSIVE : MAT_METAL;
      sculptTaperedSegment(headVol, 3, 8, 5, 1, 11, 1, 0.85, 0.45, plumeHex, plumeMat);
      sculptTaperedSegment(headVol, 7, 8, 5, 9, 11, 1, 0.85, 0.45, plumeHex, plumeMat);
      if (traits.crownMutation === 'thunderbird_lightning_plumes') {
        sculptTaperedSegment(headVol, 5, 8.5, 5, 5, 11.5, 2, 0.8, 0.4, pal.crystalHex, MAT_EMISSIVE);
      }
      bakeAnatomicalContactAO(headVol, { strength: 0.24 });

      const wL = sculptDragonWingVolume(true, 0xf8fafc, MAT_MATTE, 0xf1f5f9, traits.affix.primaryB, 0xeab308, traits.clusterMutation !== 'none' ? pal.crystalHex : 0);
      const wR = sculptDragonWingVolume(false, 0xf8fafc, MAT_MATTE, 0xf1f5f9, traits.affix.primaryB, 0xeab308, traits.clusterMutation !== 'none' ? pal.crystalHex : 0);

      const tailVol = new MicroVoxelVolume(9, 4, 11);
      if (traits.tailMutation === 'fanned_raptor_tail') {
        for (const tx of [2, 4, 6]) {
          sculptTaperedSegment(tailVol, 4, 2, 10, tx, 2, 1, 1.1, 0.75, featherBreast, MAT_MATTE);
        }
      } else {
        sculptTaperedSegment(tailVol, 4, 2, 10, 4, 2.5, 1, 1.2, 1.5, pal.coatFn, MAT_MATTE);
      }

      const legFrontVol = new MicroVoxelVolume(5, 11, 6);
      sculptTaperedSegment(legFrontVol, 2.5, 10, 2.5, 2.5, 4, 2, 1.7, 1.1, featherBreast, MAT_MATTE);
      sculptTaperedSegment(legFrontVol, 2.5, 4, 2, 2.5, 1, 3, 1.0, 0.9, 0xeab308, MAT_METAL);
      legFrontVol.set(1, 0, 5, pal.darkClawHex, MAT_METAL);
      legFrontVol.set(4, 0, 5, pal.darkClawHex, MAT_METAL);

      const legHindVol = new MicroVoxelVolume(5, 11, 6);
      sculptTaperedSegment(legHindVol, 2.5, 10, 2.5, 2.5, 1, 2.5, 1.8, 1.15, pal.coatFn, MAT_MATTE);
      legHindVol.box(1, 0, 2, 3, 1, 4, pal.darkClawHex, MAT_METAL);

      const matStats = inspectVolumeMaterialStats([bodyVol, headVol, wL.vol, legFrontVol, legHindVol]);
      return {
        matStats,
        body: buildPartTemplate(cacheId, 'body', vs, { x: -6 * vs, y: -4.8 * vs, z: -9.5 * vs }, bodyVol),
        head: buildPartTemplate(cacheId, 'head', vs, { x: -5 * vs, y: -3.5 * vs, z: -2.5 * vs }, headVol),
        wingL: buildPartTemplate(cacheId, 'wingL', vs, { x: wL.offset.x * vs, y: wL.offset.y * vs, z: wL.offset.z * vs }, wL.vol),
        wingR: buildPartTemplate(cacheId, 'wingR', vs, { x: wR.offset.x * vs, y: wR.offset.y * vs, z: wR.offset.z * vs }, wR.vol),
        tail: buildPartTemplate(cacheId, 'tail', vs, { x: -4 * vs, y: -2 * vs, z: -10 * vs }, tailVol),
        fore: buildPartTemplate(cacheId, 'fore', vs, { x: -2.5 * vs, y: -10 * vs, z: -2.5 * vs }, legFrontVol),
        hind: buildPartTemplate(cacheId, 'hind', vs, { x: -2.5 * vs, y: -10 * vs, z: -2.5 * vs }, legHindVol),
      };
    });

    const root = new THREE.Group();
    const legY = 10.0 * vs;
    const bodyY = 10.8 * vs;
    const headY = 13.8 * vs;
    const headZ = 7.2 * vs;

    const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
    const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
    const wingL = makePartPivot('wingL', -4.2 * vs, 3.0 * vs, 3.0 * vs, parts.wingL, mats);
    const wingR = makePartPivot('wingR', 4.2 * vs, 3.0 * vs, 3.0 * vs, parts.wingR, mats);
    const tailPivot = makePartPivot('tailPivot', 0, 1.2 * vs, -8.2 * vs, parts.tail, mats);
    bodyGroup.add(wingL, wingR, tailPivot);

    const limbFL = makePartPivot('limbFL', -3.8 * vs, legY, 4.8 * vs, parts.fore, mats);
    const limbFR = makePartPivot('limbFR', 3.8 * vs, legY, 4.8 * vs, parts.fore, mats);
    const limbBL = makePartPivot('limbBL', -3.6 * vs, legY, -5.0 * vs, parts.hind, mats);
    const limbBR = makePartPivot('limbBR', 3.6 * vs, legY, -5.0 * vs, parts.hind, mats);
    root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);
    root.userData.pbrProfile = { surfaceType: 'raptor_plumage_and_gilded_talons', contactAoStrength: 0.30, ...parts.matStats };

    return attachStandardRigBindings(
      root,
      cacheId,
      'quadruped',
      vs,
      traits.seed,
      {
        rootRef: root,
        bodyGroup,
        headPivot,
        wingL,
        wingR,
        tailPivot,
        limbFL,
        limbFR,
        limbBL,
        limbBR,
        hasWings: true,
        rearsOnAttack: true,
        restWingAngle: 0.28,
        baseBodyY: bodyY,
        baseHeadY: headY,
        baseHeadZ: headZ,
        baseFrontLegY: legY,
        walkFreq: 8.6,
        walkAmp: 0.64,
      },
      animateQuadrupedOrDragonRig
    );
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 8: ChelonianWorldbackArchetype (背负生态微缩景观的巨陆龟/甲龙基类)
 * Dorsal Worldback Ecosystems:
 *   autumn_tree | crystal_geode | ruined_watchtower | mushroom_forest
 * -------------------------------------------------------------------------- */
export class ChelonianWorldbackArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'chelonian_worldback',
      name: '世界背生态巨陆龟',
      nameEn: 'Worldback Ecosystem Great Tortoise',
      rigCategory: 'quadruped',
      baseVoxelSize: 0.065,
      baseFootprintRadius: 1.18,
      baseHeight: 1.62,
      baseWidth: 1.54,
      baseLength: 1.82,
      defaultScaleClass: 'huge_behemoth',
      preferredLairStyle: 'ancient_moss_tree_sanctum',
      crowns: ['ancient_horned_beak', 'ankylosaur_armored_brow'],
      dorsals: ['autumn_tree', 'crystal_geode', 'ruined_watchtower', 'mushroom_forest'],
      clusters: ['bioluminescent_lantern_moss', 'mithril_rim_veins'],
      tails: ['ankylosaur_bone_club', 'stout_tortoise_tail'],
      finishes: ['stone_carapace_and_moss', 'mineral_plate_carapace'],
      combatStats: { level: 6, maxHp: 110, ac: 19, speed: 5.5, xpReward: 860 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal) {
    const cacheId = `arch_${traits.signatureKey}`;
    const ecosystem = traits.dorsalMutation;
    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const scuteMat = traits.finishMutation === 'mineral_plate_carapace' ? MAT_METAL : MAT_MATTE;
      const mossFn = dither3(0x3f6212, 0x4d7c0f, 0x65a30d);
      const bodyVol = new MicroVoxelVolume(21, 22, 23);
      bodyVol.ellipsoid(10, 3.2, 11.5, 9.2, 1.8, 10.0, pal.armorFn, scuteMat);
      bodyVol.ellipsoid(10, 5.0, 11.5, 8.5, 4.2, 9.4, pal.armorFn, scuteMat);
      bodyVol.ellipsoid(10, 1.6, 11.5, 7.0, 1.3, 7.8, pal.undercoatFn, MAT_MATTE);
      bodyVol.ellipsoid(10, 7.6, 11.5, 7.2, 2.1, 8.0, mossFn, MAT_MATTE);

      if (ecosystem === 'autumn_tree') {
        const barkFn = dither2(0x452c1e, 0x5c3a28, 140);
        const mapleFn = dither3(0xb91c1c, 0xdc2626, 0xf59e0b);
        sculptTaperedSegment(bodyVol, 9.5, 8.5, 11.5, 8.0, 15.5, 10.5, 1.65, 0.95, barkFn, MAT_MATTE);
        sculptTaperedSegment(bodyVol, 8.2, 13.0, 10.8, 4.8, 15.0, 9.5, 0.9, 0.6, barkFn, MAT_MATTE);
        sculptTaperedSegment(bodyVol, 8.5, 14.5, 11.0, 13.5, 16.5, 12.8, 0.9, 0.6, barkFn, MAT_MATTE);
        bodyVol.ellipsoid(4.8, 15.8, 9.5, 3.2, 1.8, 2.8, mapleFn, MAT_MATTE);
        bodyVol.ellipsoid(13.5, 17.2, 12.8, 3.3, 1.8, 2.9, mapleFn, MAT_MATTE);
        bodyVol.ellipsoid(8.8, 18.5, 11.2, 4.0, 2.2, 3.6, mapleFn, MAT_MATTE);
      } else if (ecosystem === 'crystal_geode') {
        bodyVol.box(6, 8, 7, 14, 10, 15, pal.armorFn, MAT_METAL);
        const spires = [
          [10, 9, 11, 10, 19.5, 11, 1.6],
          [7.5, 9, 9.5, 5.2, 16.5, 7.8, 1.25],
          [12.5, 9, 13.0, 15.0, 17.0, 14.8, 1.25],
          [8.0, 9, 13.5, 6.2, 15.2, 15.5, 1.05],
          [12.5, 9, 9.0, 14.5, 15.0, 7.2, 1.05],
        ];
        for (const [x0, y0, z0, x1, y1, z1, r0] of spires) {
          sculptTaperedSegment(bodyVol, x0, y0, z0, x1, y1, z1, r0, 0.52, pal.crystalHex, MAT_EMISSIVE);
        }
      } else if (ecosystem === 'ruined_watchtower') {
        const stoneFn = dither3(0x78716c, 0x57534e, 0xa8a29e);
        bodyVol.cylinder(10, 11.5, 8, 16, 3.8, 3.4, stoneFn, MAT_MATTE);
        // Slanted gravity-consistent ruin breach & crenellated battlements + glowing ruin beacon
        for (let bx = 7; bx <= 13; bx += 2) {
          bodyVol.box(bx, 16, 8, bx, 18, 8, stoneFn, MAT_MATTE);
          if (bx <= 11) bodyVol.box(bx, 16, 14, bx, 17, 14, stoneFn, MAT_MATTE);
        }
        bodyVol.box(9, 11, 14, 11, 14, 15, 0x1c1917, MAT_MATTE);
        bodyVol.box(9, 13, 11, 11, 15, 12, pal.crystalHex, MAT_EMISSIVE);
        bodyVol.box(6, 9, 10, 7, 14, 13, mossFn, MAT_MATTE);
      } else {
        // Bioluminescent giant mushroom forest on shell
        const caps = [
          [10, 9, 11, 16, 3.8, pal.crystalHex],
          [6.5, 9, 8.5, 13.5, 2.5, 0x2dd4bf],
          [13.5, 9, 14.0, 14.2, 2.7, 0xfbbf24],
          [7.0, 9, 14.5, 12.5, 2.1, 0xc084fc],
        ];
        for (const [mx, y0, mz, yTop, capR, glowHex] of caps) {
          sculptTaperedSegment(bodyVol, mx, y0, mz, mx, yTop, mz, 1.15, 0.85, 0xf1f5f9, MAT_MATTE);
          bodyVol.ellipsoid(mx, yTop + 0.6, mz, capR, 1.4, capR, glowHex, MAT_EMISSIVE);
        }
      }
      bakeAnatomicalContactAO(bodyVol, { strength: 0.34 });

      const headVol = new MicroVoxelVolume(8, 8, 11);
      sculptTaperedSegment(headVol, 4, 3, 1, 4, 4, 7, 2.1, 2.3, pal.coatFn, MAT_MATTE);
      headVol.ellipsoid(4, 4, 7.5, 2.6, 2.2, 2.8, pal.coatFn, MAT_MATTE);
      headVol.box(3, 2, 9, 5, 3, 10, pal.darkClawHex, MAT_METAL);
      headVol.set(2, 5, 8, pal.eyeHex, MAT_EMISSIVE);
      headVol.set(6, 5, 8, pal.eyeHex, MAT_EMISSIVE);
      if (traits.crownMutation === 'ankylosaur_armored_brow') {
        headVol.box(1, 5, 5, 2, 7, 7, pal.armorFn, MAT_METAL);
        headVol.box(6, 5, 5, 7, 7, 7, pal.armorFn, MAT_METAL);
      }
      bakeAnatomicalContactAO(headVol, { strength: 0.26 });

      const tailVol = new MicroVoxelVolume(7, 5, 9);
      sculptTaperedSegment(tailVol, 3, 2.5, 8, 3, 2.0, 2, 1.5, 0.9, pal.coatFn, MAT_MATTE);
      if (traits.tailMutation === 'ankylosaur_bone_club') {
        tailVol.ellipsoid(3, 2.2, 1.8, 2.6, 1.5, 1.8, pal.armorFn, MAT_METAL);
      }

      const legVol = new MicroVoxelVolume(5, 8, 6);
      legVol.cylinder(2, 2.5, 0, 7, 2.1, 1.9, pal.coatFn, MAT_MATTE);
      legVol.set(0, 0, 5, pal.boneHex, MAT_METAL);
      legVol.set(2, 0, 5, pal.boneHex, MAT_METAL);
      legVol.set(4, 0, 5, pal.boneHex, MAT_METAL);
      bakeAnatomicalContactAO(legVol, { strength: 0.30 });

      const matStats = inspectVolumeMaterialStats([bodyVol, headVol, tailVol, legVol]);
      return {
        matStats,
        body: buildPartTemplate(cacheId, 'body', vs, { x: -10 * vs, y: -2.2 * vs, z: -11.5 * vs }, bodyVol),
        head: buildPartTemplate(cacheId, 'head', vs, { x: -4 * vs, y: -3.2 * vs, z: -1 * vs }, headVol),
        tail: buildPartTemplate(cacheId, 'tail', vs, { x: -3 * vs, y: -2.5 * vs, z: -8 * vs }, tailVol),
        leg: buildPartTemplate(cacheId, 'leg', vs, { x: -2 * vs, y: -7 * vs, z: -2.5 * vs }, legVol),
      };
    });

    const root = new THREE.Group();
    const legY = 7.0 * vs;
    const bodyY = 7.2 * vs;
    const headY = 7.4 * vs;
    const headZ = 9.2 * vs;
    const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
    const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
    const tailPivot = makePartPivot('tailPivot', 0, 0.4 * vs, -9.4 * vs, parts.tail, mats);
    bodyGroup.add(tailPivot);
    const limbFL = makePartPivot('limbFL', -6.6 * vs, legY, 5.8 * vs, parts.leg, mats);
    const limbFR = makePartPivot('limbFR', 6.6 * vs, legY, 5.8 * vs, parts.leg, mats);
    const limbBL = makePartPivot('limbBL', -6.4 * vs, legY, -5.8 * vs, parts.leg, mats);
    const limbBR = makePartPivot('limbBR', 6.4 * vs, legY, -5.8 * vs, parts.leg, mats);
    root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);
    root.userData.pbrProfile = {
      surfaceType: `worldback_carapace_${ecosystem}`,
      worldbackEcosystem: ecosystem,
      contactAoStrength: 0.34,
      ...parts.matStats,
    };

    return attachStandardRigBindings(
      root,
      cacheId,
      'quadruped',
      vs,
      traits.seed,
      {
        rootRef: root,
        bodyGroup,
        headPivot,
        tailPivot,
        limbFL,
        limbFR,
        limbBL,
        limbBR,
        baseBodyY: bodyY,
        baseHeadY: headY,
        baseHeadZ: headZ,
        baseFrontLegY: legY,
        walkFreq: 4.8,
        walkAmp: 0.42,
        isHeavyTortoise: true,
      },
      animateWildHerbivoreOrBeastRig
    );
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 9: SerpentineHydraArchetype (多首蛇颈/海德拉水栖巨兽基类)
 * Mutations: 1 / 3 / 5 articulated serpentine heads, dorsal fin crests, sea-paddle tail
 * -------------------------------------------------------------------------- */
export class SerpentineHydraArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'serpentine_hydra',
      name: '深泽多首海德拉巨兽',
      nameEn: 'Multi-Headed Serpentine Hydra',
      rigCategory: 'quadruped',
      baseVoxelSize: 0.076,
      baseFootprintRadius: 1.24,
      baseHeight: 2.08,
      baseWidth: 1.75,
      baseLength: 2.38,
      defaultScaleClass: 'huge_behemoth',
      preferredLairStyle: 'ancient_moss_tree_sanctum',
      crowns: ['tri_hydra_heads', 'penta_hydra_heads', 'crowned_leviathan_serpent'],
      dorsals: ['abyssal_fin_sail', 'coral_thorn_ridge'],
      clusters: ['bioluminescent_gill_lanterns', 'venom_sac_crests'],
      tails: ['finned_leviathan_fluke', 'twin_serpent_coils'],
      finishes: ['wet_iridescent_scales', 'matte_swamp_hide_ao'],
      combatStats: { level: 7, maxHp: 118, ac: 17, speed: 9.5, xpReward: 1150 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal) {
    const cacheId = `arch_${traits.signatureKey}`;
    const animator = createCompositeArchetypeAnimator(animateQuadrupedOrDragonRig);
    const scaleMat = traits.finishMutation === 'wet_iridescent_scales' ? MAT_METAL : MAT_MATTE;
    const headCount =
      traits.crownMutation === 'penta_hydra_heads' ? 5 : traits.crownMutation === 'tri_hydra_heads' ? 3 : 1;

    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const bodyVol = new MicroVoxelVolume(15, 11, 21);
      bodyVol.ellipsoid(7, 4.8, 10.5, 5.6, 3.8, 8.6, pal.coatFn, scaleMat);
      bodyVol.ellipsoid(7, 2.5, 10.5, 4.2, 1.5, 7.2, pal.undercoatFn, MAT_MATTE);
      for (let sz = 3; sz <= 17; sz += 2) {
        const finH = traits.dorsalMutation === 'abyssal_fin_sail' ? 10 : 9;
        sculptTaperedSegment(bodyVol, 7, 7.5, sz, 7, finH, sz - 0.8, 0.8, 0.45, pal.crystalHex, MAT_EMISSIVE);
      }
      bakeAnatomicalContactAO(bodyVol, { strength: 0.33 });

      const neckHeadVol = new MicroVoxelVolume(8, 16, 12);
      sculptTaperedSegment(neckHeadVol, 4, 1, 2, 4, 8, 4, 2.0, 1.55, pal.coatFn, scaleMat);
      sculptTaperedSegment(neckHeadVol, 4, 8, 4, 4, 12.5, 6.5, 1.55, 1.85, pal.coatFn, scaleMat);
      neckHeadVol.box(2, 11, 6, 6, 13, 11, pal.coatFn, scaleMat);
      neckHeadVol.set(2, 13, 8, pal.eyeHex, MAT_EMISSIVE);
      neckHeadVol.set(6, 13, 8, pal.eyeHex, MAT_EMISSIVE);
      neckHeadVol.set(2, 10, 10, pal.boneHex, MAT_METAL);
      neckHeadVol.set(6, 10, 10, pal.boneHex, MAT_METAL);
      neckHeadVol.box(1, 12, 4, 1, 15, 6, pal.crystalHex, MAT_EMISSIVE);
      neckHeadVol.box(7, 12, 4, 7, 15, 6, pal.crystalHex, MAT_EMISSIVE);
      bakeAnatomicalContactAO(neckHeadVol, { strength: 0.26 });

      const tailVol = new MicroVoxelVolume(9, 6, 14);
      sculptTaperedSegment(tailVol, 4, 3, 13, 4, 2.2, 2, 2.2, 0.9, pal.coatFn, scaleMat);
      tailVol.box(1, 2, 0, 7, 3, 4, pal.crystalHex, MAT_EMISSIVE);

      const flipperLegVol = new MicroVoxelVolume(6, 8, 7);
      sculptTaperedSegment(flipperLegVol, 3, 7, 3, 3, 1, 3.5, 1.9, 1.5, pal.coatFn, scaleMat);
      flipperLegVol.box(1, 0, 2, 5, 1, 6, pal.armorFn, MAT_METAL);
      bakeAnatomicalContactAO(flipperLegVol, { strength: 0.26 });

      const matStats = inspectVolumeMaterialStats([bodyVol, neckHeadVol, tailVol, flipperLegVol]);
      return {
        matStats,
        body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -3.8 * vs, z: -10.5 * vs }, bodyVol),
        neckHead: buildPartTemplate(cacheId, 'neckHead', vs, { x: -4 * vs, y: -1 * vs, z: -2 * vs }, neckHeadVol),
        tail: buildPartTemplate(cacheId, 'tail', vs, { x: -4 * vs, y: -3 * vs, z: -13 * vs }, tailVol),
        leg: buildPartTemplate(cacheId, 'leg', vs, { x: -3 * vs, y: -7 * vs, z: -3 * vs }, flipperLegVol),
      };
    });

    const root = new THREE.Group();
    const legY = 7.0 * vs;
    const bodyY = 7.6 * vs;
    const headBaseY = 9.2 * vs;
    const headBaseZ = 7.6 * vs;

    const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
    const tailPivot = makePartPivot('tailPivot', 0, 0.5 * vs, -9.2 * vs, parts.tail, mats);
    bodyGroup.add(tailPivot);

    const multiHeadPivots = [];
    const multiHeadRestYaws = [];
    const offsets =
      headCount === 5
        ? [[-4.8, -0.5, -0.46], [-2.4, 0.4, -0.22], [0, 1.0, 0], [2.4, 0.4, 0.22], [4.8, -0.5, 0.46]]
        : headCount === 3
          ? [[-3.2, 0.0, -0.30], [0, 0.8, 0], [3.2, 0.0, 0.30]]
          : [[0, 0.6, 0]];

    for (let i = 0; i < offsets.length; i++) {
      const [ox, oy, restYaw] = offsets[i];
      const hp = makePartPivot(`hydraHead_${i}`, ox * vs, headBaseY + oy * vs, headBaseZ, parts.neckHead, mats);
      hp.rotation.y = restYaw;
      root.add(hp);
      multiHeadPivots.push(hp);
      multiHeadRestYaws.push(restYaw);
    }
    const centerHead = multiHeadPivots[Math.floor(multiHeadPivots.length / 2)];

    const limbFL = makePartPivot('limbFL', -5.4 * vs, legY, 5.2 * vs, parts.leg, mats);
    const limbFR = makePartPivot('limbFR', 5.4 * vs, legY, 5.2 * vs, parts.leg, mats);
    const limbBL = makePartPivot('limbBL', -5.2 * vs, legY, -5.2 * vs, parts.leg, mats);
    const limbBR = makePartPivot('limbBR', 5.2 * vs, legY, -5.2 * vs, parts.leg, mats);
    root.add(bodyGroup, limbFL, limbFR, limbBL, limbBR);
    root.userData.pbrProfile = {
      surfaceType: 'hydra_iridescent_scales',
      headCount,
      contactAoStrength: 0.33,
      ...parts.matStats,
    };

    return attachStandardRigBindings(
      root,
      cacheId,
      'quadruped',
      vs,
      traits.seed,
      {
        rootRef: root,
        bodyGroup,
        headPivot: centerHead,
        multiHeadPivots,
        multiHeadRestYaws,
        tailPivot,
        limbFL,
        limbFR,
        limbBL,
        limbBR,
        baseBodyY: bodyY,
        baseHeadY: headBaseY,
        baseHeadZ: headBaseZ,
        baseFrontLegY: legY,
        walkFreq: 6.6,
        walkAmp: 0.52,
      },
      animator
    );
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 10: MimicRelicConstructArchetype (拟态宝箱/古代魔像哨卫基类)
 * -------------------------------------------------------------------------- */
export class MimicRelicConstructArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'mimic_relic_construct',
      name: '拟态秘匣古哨卫',
      nameEn: 'Mimic & Ancient Relic Sentinel',
      rigCategory: 'mimic',
      baseVoxelSize: 0.056,
      baseFootprintRadius: 0.68,
      baseHeight: 1.08,
      baseWidth: 0.96,
      baseLength: 0.88,
      defaultScaleClass: 'standard',
      preferredLairStyle: 'scorched_dragon_crater',
      crowns: ['ironbound_oak_chest', 'gilded_royal_coffer', 'runic_obsidian_sarcophagus'],
      dorsals: ['abyssal_inner_eyes', 'hoard_gold_spill'],
      clusters: ['cursed_lock_seal', 'none'],
      tails: ['crimson_whip_tongue', 'twin_tendril_tongues'],
      finishes: ['iron_banded_timber_ao', 'gilded_relic_metal'],
      combatStats: { level: 4, maxHp: 52, ac: 16, speed: 7.5, xpReward: 440 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal) {
    const cacheId = `arch_${traits.signatureKey}`;
    const isGilded = traits.crownMutation === 'gilded_royal_coffer' || traits.finishMutation === 'gilded_relic_metal';
    const trimHex = isGilded ? 0xeab308 : pal.affix.armorHex;

    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const boxVol = new MicroVoxelVolume(15, 9, 12);
      boxVol.box(1, 2, 1, 13, 7, 10, pal.coatFn, MAT_MATTE);
      // Iron/Gilded reinforcement bands & lock plate
      for (const bx of [1, 2, 12, 13]) boxVol.box(bx, 2, 1, bx, 7, 10, trimHex, MAT_METAL);
      boxVol.box(6, 5, 10, 8, 7, 11, trimHex, MAT_METAL);
      if (traits.clusterMutation !== 'none') boxVol.set(7, 6, 11, pal.crystalHex, MAT_EMISSIVE);
      // Jagged lower maw fangs & inner abyssal eyes
      for (let tx = 3; tx <= 11; tx += 2) boxVol.box(tx, 7, 9, tx, 8, 10, pal.boneHex, MAT_METAL);
      boxVol.set(5, 6, 7, pal.eyeHex, MAT_EMISSIVE);
      boxVol.set(9, 6, 7, pal.eyeHex, MAT_EMISSIVE);
      // Stubby clawed ambush feet at y = 0..1
      boxVol.box(2, 0, 2, 5, 2, 9, pal.darkClawHex, MAT_METAL);
      boxVol.box(9, 0, 2, 12, 2, 9, pal.darkClawHex, MAT_METAL);
      bakeAnatomicalContactAO(boxVol, { strength: 0.32 });

      const lidVol = new MicroVoxelVolume(15, 7, 12);
      lidVol.ellipsoid(7, 2.5, 5.5, 6.4, 3.4, 5.0, pal.coatFn, MAT_MATTE);
      for (const bx of [1, 2, 12, 13]) lidVol.box(bx, 1, 1, bx, 5, 10, trimHex, MAT_METAL);
      for (let tx = 4; tx <= 10; tx += 2) lidVol.box(tx, 0, 9, tx, 1, 10, pal.boneHex, MAT_METAL);
      bakeAnatomicalContactAO(lidVol, { strength: 0.25 });

      const tongueVol = new MicroVoxelVolume(5, 4, 11);
      sculptTaperedSegment(tongueVol, 2, 2, 1, 2, 1.5, 10, 1.35, 0.65, 0xdc2626, MAT_MATTE);
      if (traits.tailMutation === 'twin_tendril_tongues') {
        sculptTaperedSegment(tongueVol, 2, 2, 4, 0, 2.5, 10, 0.85, 0.45, pal.crystalHex, MAT_EMISSIVE);
        sculptTaperedSegment(tongueVol, 2, 2, 4, 4, 2.5, 10, 0.85, 0.45, pal.crystalHex, MAT_EMISSIVE);
      }

      const matStats = inspectVolumeMaterialStats([boxVol, lidVol, tongueVol]);
      return {
        matStats,
        baseBox: buildPartTemplate(cacheId, 'baseBox', vs, { x: -7 * vs, y: 0, z: -5.5 * vs }, boxVol),
        upperLid: buildPartTemplate(cacheId, 'upperLid', vs, { x: -7 * vs, y: -1 * vs, z: -1 * vs }, lidVol),
        tongue: buildPartTemplate(cacheId, 'tongue', vs, { x: -2 * vs, y: -1.5 * vs, z: 0 }, tongueVol),
      };
    });

    const root = new THREE.Group();
    const baseBodyY = 0;
    const bodyGroup = makePartPivot('bodyGroup', 0, baseBodyY, 0, parts.baseBox, mats);
    const upperLidPivot = makePartPivot('upperLidPivot', 0, 7.0 * vs, -4.5 * vs, parts.upperLid, mats);
    const tonguePivot = makePartPivot('tonguePivot', 0, 6.2 * vs, 1.5 * vs, parts.tongue, mats);
    bodyGroup.add(upperLidPivot, tonguePivot);
    root.add(bodyGroup);
    root.userData.pbrProfile = { surfaceType: 'mimic_timber_and_forged_bands', contactAoStrength: 0.32, ...parts.matStats };

    return attachStandardRigBindings(
      root,
      cacheId,
      'mimic',
      vs,
      traits.seed,
      {
        rootRef: root,
        bodyGroup,
        headPivot: upperLidPivot,
        upperLidPivot,
        tonguePivot,
        limbFL: bodyGroup,
        limbFR: bodyGroup,
        limbBL: bodyGroup,
        limbBR: bodyGroup,
        baseBodyY,
      },
      animateTreasureMimicRig
    );
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 11: UrsineBoarBruteArchetype (重装巨熊/獠牙野猪莽兽基类)
 * -------------------------------------------------------------------------- */
export class UrsineBoarBruteArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'ursine_boar_brute',
      name: '重装獠牙暴熊莽兽',
      nameEn: 'Armored Ursine & Tusked Boar Brute',
      rigCategory: 'quadruped',
      baseVoxelSize: 0.072,
      baseFootprintRadius: 1.04,
      baseHeight: 1.66,
      baseWidth: 1.24,
      baseLength: 1.88,
      defaultScaleClass: 'alpha_elite',
      preferredLairStyle: 'behemoth_bone_totem_ring',
      crowns: ['mammoth_curved_tusks', 'owlbear_hooked_beak', 'iron_battering_brow'],
      dorsals: ['bristle_hump_ridge', 'ironwood_saddle_plates', 'frost_grizzly_mantle'],
      clusters: ['shoulder_bone_totems', 'none'],
      tails: ['stubby_boar_curl', 'bear_tuft_tail'],
      finishes: ['coarse_bristle_hide', 'armored_warbeast_plate_ao'],
      combatStats: { level: 5, maxHp: 74, ac: 16, speed: 10.5, xpReward: 560 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal) {
    const cacheId = `arch_${traits.signatureKey}`;
    const hasPlate = traits.dorsalMutation === 'ironwood_saddle_plates' || traits.finishMutation === 'armored_warbeast_plate_ao';
    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const bodyVol = new MicroVoxelVolume(15, 13, 19);
      bodyVol.ellipsoid(7, 6.0, 9.0, 5.8, 4.8, 7.6, pal.coatFn, MAT_MATTE);
      // Massive muscular shoulder hump
      bodyVol.ellipsoid(7, 7.4, 12.8, 6.2, 5.2, 4.8, pal.coatFn, MAT_MATTE);
      bodyVol.ellipsoid(7, 3.4, 9.5, 4.2, 1.6, 6.2, pal.undercoatFn, MAT_MATTE);
      if (hasPlate) {
        bodyVol.box(3, 9, 7, 11, 12, 15, pal.armorFn, MAT_METAL);
      }
      if (traits.clusterMutation !== 'none') {
        sculptTaperedSegment(bodyVol, 3, 10, 13, 1, 12.5, 12, 0.95, 0.5, pal.crystalHex, MAT_EMISSIVE);
        sculptTaperedSegment(bodyVol, 11, 10, 13, 13, 12.5, 12, 0.95, 0.5, pal.crystalHex, MAT_EMISSIVE);
      }
      bakeAnatomicalContactAO(bodyVol, { strength: 0.34 });

      const headVol = new MicroVoxelVolume(13, 11, 13);
      headVol.ellipsoid(6, 5.2, 5.0, 4.6, 4.0, 4.2, pal.coatFn, MAT_MATTE);
      if (traits.crownMutation === 'owlbear_hooked_beak') {
        headVol.box(5, 3, 8, 7, 6, 11, 0xca8a04, MAT_METAL);
      } else {
        headVol.box(4, 3, 8, 8, 6, 11, pal.coatFn, MAT_MATTE);
        // Huge upward-curving ivory boar tusks
        sculptTaperedSegment(headVol, 3.5, 3, 9, 1.5, 7.5, 11.5, 1.05, 0.52, pal.boneHex, MAT_METAL);
        sculptTaperedSegment(headVol, 8.5, 3, 9, 10.5, 7.5, 11.5, 1.05, 0.52, pal.boneHex, MAT_METAL);
      }
      if (traits.crownMutation === 'iron_battering_brow') {
        headVol.box(3, 6, 7, 9, 9, 10, pal.armorFn, MAT_METAL);
      }
      headVol.set(3, 6, 8, pal.eyeHex, MAT_EMISSIVE);
      headVol.set(9, 6, 8, pal.eyeHex, MAT_EMISSIVE);
      headVol.box(2, 8, 3, 3, 10, 5, pal.coatFn, MAT_MATTE);
      headVol.box(9, 8, 3, 10, 10, 5, pal.coatFn, MAT_MATTE);
      bakeAnatomicalContactAO(headVol, { strength: 0.28 });

      const jawVol = new MicroVoxelVolume(5, 2, 5);
      jawVol.box(1, 0, 0, 3, 1, 4, pal.undercoatFn, MAT_MATTE);

      const foreVol = new MicroVoxelVolume(6, 11, 7);
      foreVol.cylinder(3, 3, 1, 10, 2.3, 2.5, pal.coatFn, MAT_MATTE);
      foreVol.box(1, 0, 2, 4, 2, 6, pal.darkClawHex, MAT_METAL);
      bakeAnatomicalContactAO(foreVol, { strength: 0.28 });

      const hindVol = new MicroVoxelVolume(6, 10, 7);
      hindVol.cylinder(3, 3, 1, 9, 2.2, 2.5, pal.coatFn, MAT_MATTE);
      hindVol.box(1, 0, 2, 4, 2, 5, pal.darkClawHex, MAT_METAL);
      bakeAnatomicalContactAO(hindVol, { strength: 0.28 });

      const matStats = inspectVolumeMaterialStats([bodyVol, headVol, foreVol, hindVol]);
      return {
        matStats,
        body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -5 * vs, z: -9.5 * vs }, bodyVol),
        head: buildPartTemplate(cacheId, 'head', vs, { x: -6 * vs, y: -4 * vs, z: -2.5 * vs }, headVol),
        jaw: buildPartTemplate(cacheId, 'jaw', vs, { x: -2.5 * vs, y: -1 * vs, z: 0 }, jawVol),
        fore: buildPartTemplate(cacheId, 'fore', vs, { x: -3 * vs, y: -10 * vs, z: -3 * vs }, foreVol),
        hind: buildPartTemplate(cacheId, 'hind', vs, { x: -3 * vs, y: -9 * vs, z: -3 * vs }, hindVol),
      };
    });

    const root = new THREE.Group();
    const frontY = 10.0 * vs;
    const hindY = 9.0 * vs;
    const bodyY = 10.4 * vs;
    const headY = 12.2 * vs;
    const headZ = 6.8 * vs;

    const bodyGroup = makePartPivot('bodyGroup', 0, bodyY, 0, parts.body, mats);
    const headPivot = makePartPivot('headPivot', 0, headY, headZ, parts.head, mats);
    const jawPivot = makePartPivot('jawPivot', 0, -1.2 * vs, 5.2 * vs, parts.jaw, mats);
    headPivot.add(jawPivot);
    const limbFL = makePartPivot('limbFL', -5.2 * vs, frontY, 4.4 * vs, parts.fore, mats);
    const limbFR = makePartPivot('limbFR', 5.2 * vs, frontY, 4.4 * vs, parts.fore, mats);
    const limbBL = makePartPivot('limbBL', -4.8 * vs, hindY, -4.8 * vs, parts.hind, mats);
    const limbBR = makePartPivot('limbBR', 4.8 * vs, hindY, -4.8 * vs, parts.hind, mats);
    root.add(bodyGroup, headPivot, limbFL, limbFR, limbBL, limbBR);
    root.userData.pbrProfile = { surfaceType: 'brute_bristle_fur_and_ivory_tusks', contactAoStrength: 0.34, ...parts.matStats };

    return attachStandardRigBindings(
      root,
      cacheId,
      'quadruped',
      vs,
      traits.seed,
      {
        rootRef: root,
        bodyGroup,
        headPivot,
        jawPivot,
        limbFL,
        limbFR,
        limbBL,
        limbBR,
        rearsOnAttack: traits.crownMutation === 'owlbear_hooked_beak',
        baseBodyY: bodyY,
        baseHeadY: headY,
        baseHeadZ: headZ,
        baseFrontLegY: frontY,
        walkFreq: 7.4,
        walkAmp: 0.58,
      },
      animateQuadrupedOrDragonRig
    );
  }
}

/* ----------------------------------------------------------------------------
 * Archetype 12: SylvanTreantFeyArchetype (古树精魂/森海守护者基类)
 * -------------------------------------------------------------------------- */
export class SylvanTreantFeyArchetype extends CreatureArchetypeBase {
  constructor() {
    super({
      id: 'sylvan_treant_fey',
      name: '森海古树精魂守护者',
      nameEn: 'Sylvan Treant & Fey Guardian',
      rigCategory: 'colossus',
      baseVoxelSize: 0.085,
      baseFootprintRadius: 1.15,
      baseHeight: 2.52,
      baseWidth: 1.96,
      baseLength: 1.62,
      defaultScaleClass: 'huge_behemoth',
      preferredLairStyle: 'ancient_moss_tree_sanctum',
      crowns: ['autumn_crimson_canopy', 'emerald_elder_crown', 'frost_evergreen_spires'],
      dorsals: ['hollow_amber_heartwood', 'moss_waterfall_bark'],
      clusters: ['hanging_spirit_lanterns', 'floating_fey_wisp_halo'],
      tails: ['entangling_root_claws', 'stone_bound_bough_fists'],
      finishes: ['gnarled_heartwood_matte_ao', 'amber_resin_and_runestone'],
      combatStats: { level: 6, maxHp: 98, ac: 17, speed: 7.5, xpReward: 880 },
    });
  }

  buildArchetypePartsAndRig(mats, vs, traits, pal) {
    const cacheId = `arch_${traits.signatureKey}`;
    const barkFn = dither3(0x3f2a1d, 0x5c3d28, 0x291c14);
    const leafFn =
      traits.crownMutation === 'autumn_crimson_canopy'
        ? dither3(0xb91c1c, 0xd97706, 0xf59e0b)
        : traits.crownMutation === 'frost_evergreen_spires'
          ? dither3(0x1e3a3a, 0x334155, 0xe2e8f0)
          : dither3(0x166534, 0x15803d, 0x65a30d);

    const parts = getOrBuildCreatureParts(cacheId, vs, () => {
      const bodyVol = new MicroVoxelVolume(15, 16, 13);
      sculptTaperedSegment(bodyVol, 7, 1, 6, 7, 14, 6, 4.6, 5.2, barkFn, MAT_MATTE);
      // Hollow spirit hearth cavity in trunk
      bodyVol.box(5, 6, 9, 9, 10, 11, 0x1c120c, MAT_MATTE);
      bodyVol.box(6, 7, 9, 8, 9, 10, pal.crystalHex, MAT_EMISSIVE);
      if (traits.finishMutation === 'amber_resin_and_runestone') {
        bodyVol.box(3, 8, 5, 4, 12, 8, pal.armorFn, MAT_METAL);
        bodyVol.box(10, 8, 5, 11, 12, 8, pal.armorFn, MAT_METAL);
      }
      bakeAnatomicalContactAO(bodyVol, { strength: 0.35 });

      const headVol = new MicroVoxelVolume(17, 14, 15);
      headVol.cylinder(8, 7, 0, 7, 3.6, 3.2, barkFn, MAT_MATTE);
      headVol.set(6, 4, 10, pal.eyeHex, MAT_EMISSIVE);
      headVol.set(10, 4, 10, pal.eyeHex, MAT_EMISSIVE);
      headVol.box(7, 2, 10, 9, 2, 10, pal.crystalHex, MAT_EMISSIVE);
      // Asymmetric multi-cloud canopy crown
      headVol.ellipsoid(8, 10, 7, 6.8, 3.4, 6.2, leafFn, MAT_MATTE);
      headVol.ellipsoid(4, 9, 6, 3.6, 2.5, 3.4, leafFn, MAT_MATTE);
      headVol.ellipsoid(12, 9.5, 8, 3.6, 2.5, 3.4, leafFn, MAT_MATTE);
      if (traits.clusterMutation === 'hanging_spirit_lanterns') {
        headVol.set(3, 6, 9, pal.crystalHex, MAT_EMISSIVE);
        headVol.set(13, 6, 9, pal.crystalHex, MAT_EMISSIVE);
      }
      bakeAnatomicalContactAO(headVol, { strength: 0.28 });

      const armVol = new MicroVoxelVolume(8, 15, 8);
      sculptTaperedSegment(armVol, 4, 13, 4, 3, 2, 4.5, 2.1, 1.7, barkFn, MAT_MATTE);
      armVol.ellipsoid(2.5, 12.5, 4, 2.4, 1.8, 2.2, leafFn, MAT_MATTE);
      if (traits.tailMutation === 'stone_bound_bough_fists') {
        armVol.box(1, 0, 2, 5, 4, 6, pal.armorFn, MAT_METAL);
      } else {
        armVol.line(3, 2, 4, 1, 0, 6, 0.8, barkFn, MAT_MATTE);
        armVol.line(3, 2, 4, 5, 0, 6, 0.8, barkFn, MAT_MATTE);
      }
      bakeAnatomicalContactAO(armVol, { strength: 0.28 });

      const legVol = new MicroVoxelVolume(7, 11, 8);
      sculptTaperedSegment(legVol, 3.5, 10, 3.5, 3.5, 1, 3.5, 2.4, 2.8, barkFn, MAT_MATTE);
      legVol.box(1, 0, 2, 5, 1, 7, barkFn, MAT_MATTE);
      bakeAnatomicalContactAO(legVol, { strength: 0.30 });

      const matStats = inspectVolumeMaterialStats([bodyVol, headVol, armVol, legVol]);
      return {
        matStats,
        body: buildPartTemplate(cacheId, 'body', vs, { x: -7 * vs, y: -1 * vs, z: -6 * vs }, bodyVol),
        head: buildPartTemplate(cacheId, 'head', vs, { x: -8 * vs, y: -1 * vs, z: -7 * vs }, headVol),
        arm: buildPartTemplate(cacheId, 'arm', vs, { x: -4 * vs, y: -13 * vs, z: -4 * vs }, armVol),
        leg: buildPartTemplate(cacheId, 'leg', vs, { x: -3.5 * vs, y: -10 * vs, z: -3.5 * vs }, legVol),
      };
    });

    const root = new THREE.Group();
    const hipY = 10.0 * vs;
    const shoulderY = 22.0 * vs;
    const neckY = 23.5 * vs;
    const bodyGroup = makePartPivot('bodyGroup', 0, hipY, 0, parts.body, mats);
    const headPivot = makePartPivot('headPivot', 0, neckY, 0.4 * vs, parts.head, mats);
    const leftArmPivot = makePartPivot('leftArmPivot', -7.2 * vs, shoulderY, 0, parts.arm, mats);
    const rightArmPivot = makePartPivot('rightArmPivot', 7.2 * vs, shoulderY, 0, parts.arm, mats);
    const leftLegPivot = makePartPivot('leftLegPivot', -3.6 * vs, hipY, 0, parts.leg, mats);
    const rightLegPivot = makePartPivot('rightLegPivot', 3.6 * vs, hipY, 0, parts.leg, mats);
    root.add(bodyGroup, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);
    root.userData.pbrProfile = { surfaceType: 'gnarled_bark_and_foliage_ao', contactAoStrength: 0.35, ...parts.matStats };

    return attachStandardRigBindings(
      root,
      cacheId,
      'colossus',
      vs,
      traits.seed,
      {
        rootRef: root,
        bodyGroup,
        headPivot,
        leftArmPivot,
        rightArmPivot,
        leftLegPivot,
        rightLegPivot,
        limbFL: leftArmPivot,
        limbFR: rightArmPivot,
        limbBL: leftLegPivot,
        limbBR: rightLegPivot,
        baseBodyY: hipY,
        baseHeadY: neckY,
        baseShoulderY: shoulderY,
        baseHipY: hipY,
        combatStyle: 'colossus',
        walkFreq: 4.8,
        walkAmp: 0.50,
        walkBob: 0.045,
        restLArmZ: 0.14,
        restRArmZ: -0.14,
      },
      animateBipedOrColossusRig
    );
  }
}

/* ----------------------------------------------------------------------------
 * Registry of All 12 Anatomical Archetypes + Spatial Profile Resolver
 * -------------------------------------------------------------------------- */

export const CREATURE_ARCHETYPE_CATALOG = Object.freeze([
  new CervidUngulateArchetype(),
  new LupineFelinePredatorArchetype(),
  new WingedWyvernDraconicArchetype(),
  new ColossalGolemTitanArchetype(),
  new ArachnidCrustaceanArchetype(),
  new GelatinousElementalSlimeArchetype(),
  new AvianGriffonRaptorArchetype(),
  new ChelonianWorldbackArchetype(),
  new SerpentineHydraArchetype(),
  new MimicRelicConstructArchetype(),
  new UrsineBoarBruteArchetype(),
  new SylvanTreantFeyArchetype(),
]);

export const CREATURE_ARCHETYPE_BY_ID = Object.create(null);
const ARCHETYPE_ALIAS_MAP = Object.create(null);

for (const arch of CREATURE_ARCHETYPE_CATALOG) {
  CREATURE_ARCHETYPE_BY_ID[arch.id] = arch;
  ARCHETYPE_ALIAS_MAP[arch.id.toLowerCase()] = arch;
  ARCHETYPE_ALIAS_MAP[arch.className.toLowerCase()] = arch;
  ARCHETYPE_ALIAS_MAP[arch.className.replace(/Archetype$/i, '').toLowerCase()] = arch;
}

const EXTRA_ARCHETYPE_ALIASES = {
  cervid: 'cervid_ungulate',
  ungulate: 'cervid_ungulate',
  cervidungulate: 'cervid_ungulate',
  lupine: 'lupine_feline_predator',
  feline: 'lupine_feline_predator',
  predator: 'lupine_feline_predator',
  lupinefelinepredator: 'lupine_feline_predator',
  wyvern: 'winged_wyvern_draconic',
  dragon: 'winged_wyvern_draconic',
  draconic: 'winged_wyvern_draconic',
  wingedwyverndraconic: 'winged_wyvern_draconic',
  golem_titan: 'colossal_golem_titan',
  titan: 'colossal_golem_titan',
  colossalgolemtitan: 'colossal_golem_titan',
  arachnid: 'arachnid_crustacean',
  crustacean: 'arachnid_crustacean',
  arachnidcrustacean: 'arachnid_crustacean',
  slime_archetype: 'gelatinous_elemental_slime',
  gelatinouselementalslime: 'gelatinous_elemental_slime',
  avian: 'avian_griffon_raptor',
  griffon_raptor: 'avian_griffon_raptor',
  aviangriffonraptor: 'avian_griffon_raptor',
  chelonian: 'chelonian_worldback',
  worldback: 'chelonian_worldback',
  chelonianworldback: 'chelonian_worldback',
  hydra: 'serpentine_hydra',
  serpentine: 'serpentine_hydra',
  serpentinehydra: 'serpentine_hydra',
  mimic_construct: 'mimic_relic_construct',
  mimicrelicconstruct: 'mimic_relic_construct',
  ursine: 'ursine_boar_brute',
  boar_brute: 'ursine_boar_brute',
  ursineboarbrute: 'ursine_boar_brute',
  treant_fey: 'sylvan_treant_fey',
  sylvantreantfey: 'sylvan_treant_fey',
};

for (const [alias, targetId] of Object.entries(EXTRA_ARCHETYPE_ALIASES)) {
  ARCHETYPE_ALIAS_MAP[alias] = CREATURE_ARCHETYPE_BY_ID[targetId];
}

export function resolveCreatureArchetype(archetypeIdOrName) {
  if (!archetypeIdOrName) return null;
  if (archetypeIdOrName instanceof CreatureArchetypeBase) return archetypeIdOrName;
  const raw = String(archetypeIdOrName).trim();
  if (CREATURE_ARCHETYPE_BY_ID[raw]) return CREATURE_ARCHETYPE_BY_ID[raw];
  const lower = raw.toLowerCase();
  if (ARCHETYPE_ALIAS_MAP[lower]) return ARCHETYPE_ALIAS_MAP[lower];
  const compact = lower.replace(/[^a-z0-9]/g, '');
  for (const arch of CREATURE_ARCHETYPE_CATALOG) {
    if (arch.id.replace(/_/g, '') === compact || arch.className.toLowerCase() === compact) {
      return arch;
    }
  }
  return null;
}

/**
 * Canonical mapping of all 40 named creatures to their anatomical archetype, default scale tier,
 * physical footprint radius, vertical height, and adaptive required arena clearance.
 */
const NAMED_CREATURE_SPATIAL_BASELINES = Object.freeze({
  owlbear: { archetypeId: 'ursine_boar_brute', scaleClass: 'alpha_elite', footprintRadius: 1.08, height: 1.96, requiredArenaRadius: 18.5 },
  dire_wolf: { archetypeId: 'lupine_feline_predator', scaleClass: 'standard', footprintRadius: 0.82, height: 1.38, requiredArenaRadius: 9.5 },
  giant_phase_spider: { archetypeId: 'arachnid_crustacean', scaleClass: 'alpha_elite', footprintRadius: 1.15, height: 1.28, requiredArenaRadius: 18.0 },
  myconid_sovereign: { archetypeId: 'sylvan_treant_fey', scaleClass: 'alpha_elite', footprintRadius: 0.96, height: 2.18, requiredArenaRadius: 18.5 },
  myconid_sprout: { archetypeId: 'sylvan_treant_fey', scaleClass: 'critter', footprintRadius: 0.48, height: 1.15, requiredArenaRadius: 5.5 },
  spectator_beholder: { archetypeId: 'mimic_relic_construct', scaleClass: 'alpha_elite', footprintRadius: 0.95, height: 1.95, requiredArenaRadius: 18.5 },
  quicksilver_golem: { archetypeId: 'colossal_golem_titan', scaleClass: 'huge_behemoth', footprintRadius: 1.25, height: 2.48, requiredArenaRadius: 25.0 },
  gnoll_fang_lord: { archetypeId: 'lupine_feline_predator', scaleClass: 'standard', footprintRadius: 0.68, height: 1.92, requiredArenaRadius: 9.5 },
  bugbear_chieftain: { archetypeId: 'ursine_boar_brute', scaleClass: 'standard', footprintRadius: 0.74, height: 2.04, requiredArenaRadius: 10.5 },
  duergar_hammerer: { archetypeId: 'colossal_golem_titan', scaleClass: 'standard', footprintRadius: 0.64, height: 1.56, requiredArenaRadius: 8.5 },
  drow_shadowblade: { archetypeId: 'lupine_feline_predator', scaleClass: 'standard', footprintRadius: 0.58, height: 1.78, requiredArenaRadius: 8.5 },
  wight_death_knight: { archetypeId: 'colossal_golem_titan', scaleClass: 'standard', footprintRadius: 0.68, height: 1.94, requiredArenaRadius: 10.5 },
  swamp_hag: { archetypeId: 'sylvan_treant_fey', scaleClass: 'standard', footprintRadius: 0.64, height: 1.82, requiredArenaRadius: 9.5 },
  inquisitor_justiciar: { archetypeId: 'colossal_golem_titan', scaleClass: 'standard', footprintRadius: 0.68, height: 1.96, requiredArenaRadius: 10.5 },
  blackwake_corsair: { archetypeId: 'lupine_feline_predator', scaleClass: 'standard', footprintRadius: 0.58, height: 1.80, requiredArenaRadius: 8.5 },
  ice_troll: { archetypeId: 'ursine_boar_brute', scaleClass: 'huge_behemoth', footprintRadius: 1.18, height: 2.45, requiredArenaRadius: 24.5 },
  bronze_wyrmling: { archetypeId: 'winged_wyvern_draconic', scaleClass: 'alpha_elite', footprintRadius: 1.12, height: 1.65, requiredArenaRadius: 20.0 },
  red_wyrmling: { archetypeId: 'winged_wyvern_draconic', scaleClass: 'alpha_elite', footprintRadius: 1.16, height: 1.72, requiredArenaRadius: 21.5 },
  treant_guardian: { archetypeId: 'sylvan_treant_fey', scaleClass: 'huge_behemoth', footprintRadius: 1.32, height: 2.65, requiredArenaRadius: 26.5 },
  obsidian_avatar: { archetypeId: 'colossal_golem_titan', scaleClass: 'colossal_apex', footprintRadius: 1.52, height: 3.15, requiredArenaRadius: 33.0 },
  red_stag: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.68, height: 1.42, requiredArenaRadius: 8.5 },
  forest_doe: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.62, height: 1.18, requiredArenaRadius: 7.5 },
  wild_boar: { archetypeId: 'ursine_boar_brute', scaleClass: 'standard', footprintRadius: 0.66, height: 0.92, requiredArenaRadius: 8.0 },
  red_fox: { archetypeId: 'lupine_feline_predator', scaleClass: 'critter', footprintRadius: 0.48, height: 0.62, requiredArenaRadius: 5.0 },
  snow_hare: { archetypeId: 'cervid_ungulate', scaleClass: 'critter', footprintRadius: 0.42, height: 0.52, requiredArenaRadius: 4.5 },
  highland_ibex: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.64, height: 1.24, requiredArenaRadius: 8.0 },
  river_mallard: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.45, height: 0.46, requiredArenaRadius: 4.5 },
  white_heron: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.44, height: 0.92, requiredArenaRadius: 5.0 },
  woodland_pheasant: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.42, height: 0.52, requiredArenaRadius: 4.5 },
  swimming_fish_school: { archetypeId: 'serpentine_hydra', scaleClass: 'critter', footprintRadius: 0.65, height: 0.35, requiredArenaRadius: 5.0 },
  golden_koi_solo: { archetypeId: 'serpentine_hydra', scaleClass: 'critter', footprintRadius: 0.52, height: 0.36, requiredArenaRadius: 5.0 },
  emerald_slime: { archetypeId: 'gelatinous_elemental_slime', scaleClass: 'standard', footprintRadius: 0.52, height: 0.72, requiredArenaRadius: 6.5 },
  ruby_flame_slime: { archetypeId: 'gelatinous_elemental_slime', scaleClass: 'standard', footprintRadius: 0.54, height: 0.76, requiredArenaRadius: 7.0 },
  sapphire_frost_slime: { archetypeId: 'gelatinous_elemental_slime', scaleClass: 'standard', footprintRadius: 0.52, height: 0.72, requiredArenaRadius: 6.5 },
  metal_king_slime: { archetypeId: 'gelatinous_elemental_slime', scaleClass: 'standard', footprintRadius: 0.58, height: 0.92, requiredArenaRadius: 8.5 },
  treasure_mimic: { archetypeId: 'mimic_relic_construct', scaleClass: 'standard', footprintRadius: 0.58, height: 0.88, requiredArenaRadius: 7.5 },
  giant_river_crab: { archetypeId: 'arachnid_crustacean', scaleClass: 'standard', footprintRadius: 0.68, height: 0.76, requiredArenaRadius: 8.5 },
  griffon_skyhunter: { archetypeId: 'avian_griffon_raptor', scaleClass: 'alpha_elite', footprintRadius: 1.05, height: 1.54, requiredArenaRadius: 20.5 },
  frost_winter_wolf: { archetypeId: 'lupine_feline_predator', scaleClass: 'alpha_elite', footprintRadius: 0.92, height: 1.36, requiredArenaRadius: 18.5 },
  mossback_tortoise: { archetypeId: 'chelonian_worldback', scaleClass: 'huge_behemoth', footprintRadius: 1.18, height: 1.38, requiredArenaRadius: 24.5 },
  wild_mustang_herd: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.76, height: 1.52, requiredArenaRadius: 9.0 },
  meadow_donkey: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.64, height: 1.22, requiredArenaRadius: 7.5 },
  pasture_wool_sheep: { archetypeId: 'cervid_ungulate', scaleClass: 'critter', footprintRadius: 0.52, height: 0.88, requiredArenaRadius: 5.5 },
  shepherd_collie_dog: { archetypeId: 'lupine_feline_predator', scaleClass: 'critter', footprintRadius: 0.50, height: 0.76, requiredArenaRadius: 5.5 },
  coastal_seagull: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.44, height: 0.48, requiredArenaRadius: 5.0 },
  beach_sand_crab: { archetypeId: 'arachnid_crustacean', scaleClass: 'critter', footprintRadius: 0.44, height: 0.42, requiredArenaRadius: 4.5 },
  offshore_leaping_dolphin: { archetypeId: 'serpentine_hydra', scaleClass: 'standard', footprintRadius: 0.72, height: 0.62, requiredArenaRadius: 7.5 },
  plateau_woolly_yak: { archetypeId: 'ursine_boar_brute', scaleClass: 'standard', footprintRadius: 0.88, height: 1.48, requiredArenaRadius: 10.5 },
  wild_cliff_griffon: { archetypeId: 'avian_griffon_raptor', scaleClass: 'standard', footprintRadius: 0.94, height: 1.52, requiredArenaRadius: 12.5 },
  highland_hunting_falcon: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.44, height: 0.50, requiredArenaRadius: 5.5 },
  glacial_mammoth_calf: { archetypeId: 'ursine_boar_brute', scaleClass: 'standard', footprintRadius: 0.86, height: 1.44, requiredArenaRadius: 10.5 },
  magma_salamander: { archetypeId: 'serpentine_hydra', scaleClass: 'standard', footprintRadius: 0.68, height: 0.64, requiredArenaRadius: 8.5 },
  obsidian_lava_scorpion: { archetypeId: 'arachnid_crustacean', scaleClass: 'standard', footprintRadius: 0.78, height: 0.96, requiredArenaRadius: 9.5 },
  cinderwing_fire_crow: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.44, height: 0.48, requiredArenaRadius: 5.0 },
  marsh_giant_crocodile: { archetypeId: 'serpentine_hydra', scaleClass: 'standard', footprintRadius: 0.86, height: 0.68, requiredArenaRadius: 10.0 },
  venom_mist_lizard: { archetypeId: 'serpentine_hydra', scaleClass: 'standard', footprintRadius: 0.58, height: 0.66, requiredArenaRadius: 7.5 },
  goblin_warg_raider: { archetypeId: 'lupine_feline_predator', scaleClass: 'standard', footprintRadius: 0.86, height: 1.58, requiredArenaRadius: 11.0 },
  skeletal_dreadsteed: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.78, height: 1.54, requiredArenaRadius: 10.5 },
  carrion_plague_hound: { archetypeId: 'lupine_feline_predator', scaleClass: 'standard', footprintRadius: 0.64, height: 1.02, requiredArenaRadius: 8.5 },
  abyssal_hellhound: { archetypeId: 'lupine_feline_predator', scaleClass: 'standard', footprintRadius: 0.72, height: 1.18, requiredArenaRadius: 9.5 },
  bactrian_pack_camel: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.88, height: 1.78, requiredArenaRadius: 10.5 },
  steppe_hunting_falcon: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.44, height: 0.50, requiredArenaRadius: 5.5 },
  ancient_moss_treant: { archetypeId: 'sylvan_treant_fey', scaleClass: 'alpha_elite', footprintRadius: 0.96, height: 2.25, requiredArenaRadius: 14.0 },
  snow_crane: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.46, height: 1.08, requiredArenaRadius: 5.5 },
  clockwork_carrier_beetle: { archetypeId: 'arachnid_crustacean', scaleClass: 'standard', footprintRadius: 0.66, height: 0.78, requiredArenaRadius: 7.5 },
  mistfen_giant_salamander: { archetypeId: 'serpentine_hydra', scaleClass: 'critter', footprintRadius: 0.54, height: 0.42, requiredArenaRadius: 5.5 },
  river_beaver: { archetypeId: 'ursine_boar_brute', scaleClass: 'critter', footprintRadius: 0.48, height: 0.48, requiredArenaRadius: 5.0 },
  snow_leopard: { archetypeId: 'lupine_feline_predator', scaleClass: 'standard', footprintRadius: 0.68, height: 0.94, requiredArenaRadius: 8.5 },
  alpine_marmot: { archetypeId: 'ursine_boar_brute', scaleClass: 'critter', footprintRadius: 0.42, height: 0.54, requiredArenaRadius: 4.5 },
  coastal_sea_turtle: { archetypeId: 'chelonian_worldback', scaleClass: 'standard', footprintRadius: 0.68, height: 0.48, requiredArenaRadius: 7.0 },
  truffle_wild_boar: { archetypeId: 'ursine_boar_brute', scaleClass: 'standard', footprintRadius: 0.66, height: 0.90, requiredArenaRadius: 8.0 },
  steppe_saiga_antelope: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.62, height: 1.18, requiredArenaRadius: 7.5 },
  forest_badger: { archetypeId: 'ursine_boar_brute', scaleClass: 'critter', footprintRadius: 0.46, height: 0.46, requiredArenaRadius: 5.0 },
  meadow_ringneck_pheasant: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.42, height: 0.52, requiredArenaRadius: 4.5 },
  coastal_pelican: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.48, height: 0.68, requiredArenaRadius: 5.0 },
  coral_giant_hermit_crab: { archetypeId: 'arachnid_crustacean', scaleClass: 'standard', footprintRadius: 0.64, height: 0.78, requiredArenaRadius: 7.5 },
  lake_black_swan: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.48, height: 0.68, requiredArenaRadius: 5.0 },
  obsidian_basilisk: { archetypeId: 'serpentine_hydra', scaleClass: 'standard', footprintRadius: 0.84, height: 0.78, requiredArenaRadius: 9.5 },
  ash_cinder_vulture: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.48, height: 0.56, requiredArenaRadius: 5.5 },
  swamp_snapping_turtle: { archetypeId: 'chelonian_worldback', scaleClass: 'standard', footprintRadius: 0.70, height: 0.54, requiredArenaRadius: 7.5 },
  cavern_crystal_stag_beetle: { archetypeId: 'arachnid_crustacean', scaleClass: 'standard', footprintRadius: 0.64, height: 0.72, requiredArenaRadius: 7.5 },
  frost_musk_ox: { archetypeId: 'ursine_boar_brute', scaleClass: 'standard', footprintRadius: 0.86, height: 1.38, requiredArenaRadius: 9.5 },
  dune_fennec_fox: { archetypeId: 'lupine_feline_predator', scaleClass: 'critter', footprintRadius: 0.42, height: 0.52, requiredArenaRadius: 4.5 },
  riverbank_otter: { archetypeId: 'lupine_feline_predator', scaleClass: 'critter', footprintRadius: 0.44, height: 0.42, requiredArenaRadius: 4.5 },
  gelatinous_mana_slime: { archetypeId: 'ooze_crystalline_construct', scaleClass: 'standard', footprintRadius: 0.56, height: 0.78, requiredArenaRadius: 6.5 },
  walking_shriek_mushroom: { archetypeId: 'sylvan_treant_fey', scaleClass: 'critter', footprintRadius: 0.52, height: 0.98, requiredArenaRadius: 6.0 },
  treasure_chest_mimic: { archetypeId: 'arachnid_crustacean', scaleClass: 'standard', footprintRadius: 0.72, height: 0.86, requiredArenaRadius: 8.5 },
  screaming_mandrake: { archetypeId: 'sylvan_treant_fey', scaleClass: 'critter', footprintRadius: 0.44, height: 0.92, requiredArenaRadius: 5.5 },
  colonial_living_armor: { archetypeId: 'undead_colossus_knight', scaleClass: 'standard', footprintRadius: 0.68, height: 1.88, requiredArenaRadius: 9.5 },
  basilisk_cockatrice: { archetypeId: 'avian_griffon_raptor', scaleClass: 'standard', footprintRadius: 0.76, height: 1.38, requiredArenaRadius: 9.5 },
  giant_dungeon_scorpion: { archetypeId: 'arachnid_crustacean', scaleClass: 'standard', footprintRadius: 0.84, height: 1.12, requiredArenaRadius: 9.5 },
  kelpie_water_steed: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.82, height: 1.66, requiredArenaRadius: 10.5 },
  barometz_plant_lamb: { archetypeId: 'sylvan_treant_fey', scaleClass: 'standard', footprintRadius: 0.62, height: 0.96, requiredArenaRadius: 7.0 },
  crimson_labyrinth_red_dragon: { archetypeId: 'draconic_wyrm', scaleClass: 'alpha_elite', footprintRadius: 1.48, height: 2.35, requiredArenaRadius: 18.5 },
  dungeon_cleaner_beetle: { archetypeId: 'arachnid_crustacean', scaleClass: 'critter', footprintRadius: 0.54, height: 0.52, requiredArenaRadius: 5.5 },
  appraisal_grimoire_beholder: { archetypeId: 'aberrant_eye_tyrant', scaleClass: 'standard', footprintRadius: 0.62, height: 1.18, requiredArenaRadius: 8.0 },
  horned_almiraj_rabbit: { archetypeId: 'lupine_feline_predator', scaleClass: 'critter', footprintRadius: 0.44, height: 0.62, requiredArenaRadius: 5.5 },
  dungeon_orc_forager: { archetypeId: 'ursine_boar_brute', scaleClass: 'standard', footprintRadius: 0.68, height: 1.78, requiredArenaRadius: 9.0 },
  kobold_trapwright: { archetypeId: 'lupine_feline_predator', scaleClass: 'standard', footprintRadius: 0.52, height: 1.36, requiredArenaRadius: 7.5 },
  harpy_cliff_songstress: { archetypeId: 'avian_griffon_raptor', scaleClass: 'standard', footprintRadius: 0.68, height: 1.64, requiredArenaRadius: 9.5 },
  dryad_blossom_spirit: { archetypeId: 'sylvan_treant_fey', scaleClass: 'standard', footprintRadius: 0.60, height: 1.72, requiredArenaRadius: 8.5 },
  demon_general_dullahan: { archetypeId: 'undead_colossus_knight', scaleClass: 'alpha_elite', footprintRadius: 0.88, height: 2.18, requiredArenaRadius: 14.0 },
  // V19 R2-04: 24 Plain-Named 5-Tier Foundational Natural Fauna Spatial Baselines
  sparrow: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.14, height: 0.17, requiredArenaRadius: 3.0 },
  crow: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.16, height: 0.20, requiredArenaRadius: 3.0 },
  squirrel: { archetypeId: 'lupine_feline_predator', scaleClass: 'critter', footprintRadius: 0.15, height: 0.22, requiredArenaRadius: 3.0 },
  frog: { archetypeId: 'serpentine_hydra', scaleClass: 'critter', footprintRadius: 0.14, height: 0.12, requiredArenaRadius: 2.8 },
  river_crab: { archetypeId: 'arachnid_crustacean', scaleClass: 'critter', footprintRadius: 0.15, height: 0.10, requiredArenaRadius: 2.8 },
  field_mouse: { archetypeId: 'lupine_feline_predator', scaleClass: 'critter', footprintRadius: 0.13, height: 0.10, requiredArenaRadius: 2.5 },
  hedgehog: { archetypeId: 'ursine_boar_brute', scaleClass: 'critter', footprintRadius: 0.15, height: 0.14, requiredArenaRadius: 2.8 },
  wild_hare: { archetypeId: 'cervid_ungulate', scaleClass: 'critter', footprintRadius: 0.28, height: 0.50, requiredArenaRadius: 4.0 },
  hen_and_rooster: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.28, height: 0.48, requiredArenaRadius: 4.0 },
  mallard_duck: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.30, height: 0.42, requiredArenaRadius: 4.0 },
  seagull: { archetypeId: 'avian_griffon_raptor', scaleClass: 'critter', footprintRadius: 0.32, height: 0.42, requiredArenaRadius: 4.2 },
  badger: { archetypeId: 'ursine_boar_brute', scaleClass: 'critter', footprintRadius: 0.34, height: 0.32, requiredArenaRadius: 4.2 },
  salmon_trout: { archetypeId: 'serpentine_hydra', scaleClass: 'critter', footprintRadius: 0.32, height: 0.24, requiredArenaRadius: 4.0 },
  sheep: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.56, height: 0.96, requiredArenaRadius: 6.5 },
  goat: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.54, height: 1.08, requiredArenaRadius: 6.5 },
  spotted_deer: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.60, height: 1.30, requiredArenaRadius: 7.5 },
  gray_wolf: { archetypeId: 'lupine_feline_predator', scaleClass: 'standard', footprintRadius: 0.60, height: 1.02, requiredArenaRadius: 7.5 },
  brown_bear: { archetypeId: 'ursine_boar_brute', scaleClass: 'standard', footprintRadius: 0.92, height: 1.72, requiredArenaRadius: 10.5 },
  farm_ox: { archetypeId: 'ursine_boar_brute', scaleClass: 'standard', footprintRadius: 0.96, height: 1.70, requiredArenaRadius: 10.5 },
  moose_elk: { archetypeId: 'cervid_ungulate', scaleClass: 'standard', footprintRadius: 0.96, height: 2.22, requiredArenaRadius: 11.0 },
  harbor_seal: { archetypeId: 'serpentine_hydra', scaleClass: 'standard', footprintRadius: 0.88, height: 0.72, requiredArenaRadius: 8.5 },
  baleen_whale: { archetypeId: 'serpentine_hydra', scaleClass: 'standard', footprintRadius: 3.40, height: 2.65, requiredArenaRadius: 24.0 },
  giant_sea_turtle: { archetypeId: 'chelonian_worldback', scaleClass: 'standard', footprintRadius: 1.95, height: 1.48, requiredArenaRadius: 16.0 },
  woolly_mammoth: { archetypeId: 'ursine_boar_brute', scaleClass: 'standard', footprintRadius: 1.85, height: 4.35, requiredArenaRadius: 18.0 },
});

/**
 * Procedurally builds a 3D articulated micro-voxel monster rig from any of the 12 anatomical
 * archetypes using deterministic `variantSeed` and `scaleClass` ('critter' | 'standard' |
 * 'alpha_elite' | 'huge_behemoth' | 'colossal_apex').
 */
export function buildProceduralMonsterFromArchetype(archetypeId, options = {}) {
  const arch = resolveCreatureArchetype(archetypeId);
  if (!arch) {
    // Graceful fallback if caller passes a named creatureId directly
    const named = resolveCreatureSculptEntry(archetypeId);
    if (named) {
      const baseMeta = NAMED_CREATURE_SPATIAL_BASELINES[named.id];
      const mappedArch = baseMeta ? resolveCreatureArchetype(baseMeta.archetypeId) : null;
      if (mappedArch && (options.scaleClass || options.affix || options.crownMutation || options.dorsalMutation)) {
        return mappedArch.buildInstance({
          ...options,
          scaleClass: options.scaleClass || baseMeta.scaleClass,
        });
      }
      const g = CreatureSculptFactory.buildCreature(named.id, options.materials || null, options.variantSeed || 0);
      g.userData.spatialProfile = getCreatureSpatialProfile({
        creatureId: named.id,
        scaleClass: options.scaleClass,
        variantSeed: options.variantSeed,
      });
      return g;
    }
    throw new Error(`[CreatureArchetypeBase] Unknown archetypeId: ${archetypeId}`);
  }
  return arch.buildInstance(options);
}

/**
 * Queries exact spatial bounding profile (`footprintRadius`, `height`, `requiredArenaRadius`,
 * `scaleClass`, `archetypeId`, `isBehemothTier`) for any named creature, archetype ID, config, or rig.
 */
export function getCreatureSpatialProfile(typeOrConfig) {
  if (!typeOrConfig) {
    return CREATURE_ARCHETYPE_BY_ID.lupine_feline_predator.resolveScaleProfile('standard', 0);
  }
  if (typeof typeOrConfig === 'object' && typeOrConfig.isObject3D) {
    if (typeOrConfig.userData?.spatialProfile) {
      return { ...typeOrConfig.userData.spatialProfile };
    }
    const cid = typeOrConfig.userData?.archetypeId || typeOrConfig.userData?.creatureId;
    return getCreatureSpatialProfile({
      id: cid,
      scaleClass: typeOrConfig.userData?.scaleClass,
      variantSeed: typeOrConfig.userData?.variantSeed || 0,
    });
  }

  const isObj = typeof typeOrConfig === 'object';
  const rawKey = isObj
    ? typeOrConfig.archetypeId || typeOrConfig.creatureId || typeOrConfig.type || typeOrConfig.id
    : typeOrConfig;
  const variantSeed = isObj ? (typeOrConfig.variantSeed ?? typeOrConfig.seed ?? 0) : 0;
  const explicitScale = isObj ? typeOrConfig.scaleClass : null;

  const arch = resolveCreatureArchetype(rawKey);
  if (arch) {
    return arch.resolveScaleProfile(explicitScale || arch.defaultScaleClass, variantSeed, isObj ? typeOrConfig : {});
  }

  const namedEntry = resolveCreatureSculptEntry(rawKey);
  if (namedEntry) {
    const baseline = NAMED_CREATURE_SPATIAL_BASELINES[namedEntry.id] || {
      archetypeId: 'lupine_feline_predator',
      scaleClass: 'standard',
      footprintRadius: 0.72,
      height: 1.55,
      requiredArenaRadius: 9.0,
    };
    const parentArch = CREATURE_ARCHETYPE_BY_ID[baseline.archetypeId];
    const targetScale = normalizeScaleClass(explicitScale || baseline.scaleClass);
    const baseScale = normalizeScaleClass(baseline.scaleClass);
    const ratio =
      CREATURE_SCALE_CLASSES[targetScale].scaleMultiplier /
      CREATURE_SCALE_CLASSES[baseScale].scaleMultiplier;
    const tier = CREATURE_SCALE_CLASSES[targetScale];

    const footprintRadius = Number((baseline.footprintRadius * ratio).toFixed(3));
    const height = Number((baseline.height * ratio).toFixed(3));
    let requiredArenaRadius = explicitScale
      ? Math.max(tier.minArenaRadius, baseline.requiredArenaRadius * ratio)
      : baseline.requiredArenaRadius;
    if (tier.isBehemothTier) {
      const floorR = targetScale === 'colossal_apex' ? 30.5 : targetScale === 'huge_behemoth' ? 24.5 : 18.0;
      requiredArenaRadius = Math.min(34.0, Math.max(floorR, requiredArenaRadius));
    }
    requiredArenaRadius = Number(requiredArenaRadius.toFixed(2));

    return {
      id: namedEntry.id,
      creatureId: namedEntry.id,
      archetypeId: baseline.archetypeId,
      scaleClass: targetScale,
      scaleLabelZh: tier.labelZh,
      scaleMultiplier: Number(ratio.toFixed(4)),
      voxelSize: Number((namedEntry.voxelSize * ratio).toFixed(4)),
      footprintRadius,
      capsuleRadius: Number(Math.max(0.42, footprintRadius * 0.88).toFixed(3)),
      height,
      width: Number((footprintRadius * 1.48).toFixed(3)),
      length: Number((footprintRadius * 1.82).toFixed(3)),
      requiredArenaRadius,
      lairClearingRadius: requiredArenaRadius,
      roamRadius: Number((tier.isBehemothTier ? requiredArenaRadius * 0.54 : Math.max(3.2, footprintRadius * 5.2)).toFixed(2)),
      cameraPullbackM: Number(Math.max(tier.cameraPullbackM, height * 4.2 + footprintRadius * 3.5).toFixed(2)),
      isBehemothTier: tier.isBehemothTier,
      preferredLairStyle: parentArch?.preferredLairStyle || 'behemoth_bone_totem_ring',
    };
  }

  return CREATURE_ARCHETYPE_BY_ID.lupine_feline_predator.resolveScaleProfile(explicitScale || 'standard', variantSeed);
}

/* ============================================================================
 * 7. CreatureSculptFactory (Fast Cached Spawning & Unified Rig Animation)
 * ========================================================================== */

const CREATURE_ID_ALIASES = {
  wolf: 'dire_wolf',
  phase_spider: 'giant_phase_spider',
  spider: 'giant_phase_spider',
  myconid: 'myconid_sprout',
  beholder: 'spectator_beholder',
  spectator: 'spectator_beholder',
  golem: 'quicksilver_golem',
  gnoll: 'gnoll_fang_lord',
  bugbear: 'bugbear_chieftain',
  duergar: 'duergar_hammerer',
  drow: 'drow_shadowblade',
  wight: 'wight_death_knight',
  death_knight: 'wight_death_knight',
  hag: 'swamp_hag',
  inquisitor: 'inquisitor_justiciar',
  justiciar: 'inquisitor_justiciar',
  corsair: 'blackwake_corsair',
  pirate: 'blackwake_corsair',
  troll: 'ice_troll',
  treant: 'treant_guardian',
  wyrmling: 'red_wyrmling',
  boss_avatar: 'obsidian_avatar',
  cinder_avatar: 'obsidian_avatar',
  stag: 'red_stag',
  deer: 'red_stag',
  doe: 'forest_doe',
  boar: 'wild_boar',
  fox: 'red_fox',
  hare: 'snow_hare',
  rabbit: 'snow_hare',
  ibex: 'highland_ibex',
  mountain_goat: 'highland_ibex',
  mallard: 'river_mallard',
  duck: 'river_mallard',
  heron: 'white_heron',
  egret: 'white_heron',
  pheasant: 'woodland_pheasant',
  fish_school: 'swimming_fish_school',
  fish: 'swimming_fish_school',
  golden_koi: 'golden_koi_solo',
  slime: 'emerald_slime',
  fire_slime: 'ruby_flame_slime',
  frost_slime: 'sapphire_frost_slime',
  metal_slime: 'metal_king_slime',
  mimic: 'treasure_mimic',
  giant_crab: 'giant_river_crab',
  river_crab: 'giant_river_crab',
  griffon: 'griffon_skyhunter',
  winter_wolf: 'frost_winter_wolf',
  tortoise: 'mossback_tortoise',
  mustang: 'wild_mustang_herd',
  wild_horse: 'wild_mustang_herd',
  horse: 'wild_mustang_herd',
  donkey: 'meadow_donkey',
  pack_donkey: 'meadow_donkey',
  sheep: 'pasture_wool_sheep',
  shepherd_dog: 'shepherd_collie_dog',
  collie: 'shepherd_collie_dog',
  seagull: 'coastal_seagull',
  gannet: 'coastal_seagull',
  sand_crab: 'beach_sand_crab',
  dolphin: 'offshore_leaping_dolphin',
  yak: 'plateau_woolly_yak',
  woolly_yak: 'plateau_woolly_yak',
  cliff_griffon: 'wild_cliff_griffon',
  falcon: 'highland_hunting_falcon',
  hunting_falcon: 'highland_hunting_falcon',
  mammoth_calf: 'glacial_mammoth_calf',
  salamander: 'magma_salamander',
  lava_scorpion: 'obsidian_lava_scorpion',
  fire_crow: 'cinderwing_fire_crow',
  crocodile: 'marsh_giant_crocodile',
  mist_lizard: 'venom_mist_lizard',
  warg_raider: 'goblin_warg_raider',
  dreadsteed: 'skeletal_dreadsteed',
  plague_hound: 'carrion_plague_hound',
  hellhound: 'abyssal_hellhound',
  camel: 'bactrian_pack_camel',
  pack_camel: 'bactrian_pack_camel',
  bactrian_camel: 'bactrian_pack_camel',
  steppe_falcon: 'steppe_hunting_falcon',
  moss_treant: 'ancient_moss_treant',
  druid_treant: 'ancient_moss_treant',
  crane: 'snow_crane',
  red_crowned_crane: 'snow_crane',
  clockwork_beetle: 'clockwork_carrier_beetle',
  carrier_beetle: 'clockwork_carrier_beetle',
  giant_salamander: 'mistfen_giant_salamander',
  axolotl: 'mistfen_giant_salamander',
  beaver: 'river_beaver',
  leopard: 'snow_leopard',
  ounce: 'snow_leopard',
  marmot: 'alpine_marmot',
  sea_turtle: 'coastal_sea_turtle',
  truffle_boar: 'truffle_wild_boar',
  saiga: 'steppe_saiga_antelope',
  antelope: 'steppe_saiga_antelope',
  badger: 'forest_badger',
  ringneck_pheasant: 'meadow_ringneck_pheasant',
  pelican: 'coastal_pelican',
  hermit_crab: 'coral_giant_hermit_crab',
  black_swan: 'lake_black_swan',
  swan: 'lake_black_swan',
  basilisk: 'obsidian_basilisk',
  vulture: 'ash_cinder_vulture',
  cinder_vulture: 'ash_cinder_vulture',
  snapping_turtle: 'swamp_snapping_turtle',
  stag_beetle: 'cavern_crystal_stag_beetle',
  crystal_beetle: 'cavern_crystal_stag_beetle',
  musk_ox: 'frost_musk_ox',
  muskox: 'frost_musk_ox',
  fennec_fox: 'dune_fennec_fox',
  fennec: 'dune_fennec_fox',
  otter: 'riverbank_otter',
  river_otter: 'riverbank_otter',
  mana_slime: 'gelatinous_mana_slime',
  isekai_slime: 'gelatinous_mana_slime',
  walking_mushroom: 'walking_shriek_mushroom',
  arukikinoko: 'walking_shriek_mushroom',
  hermit_mimic: 'treasure_chest_mimic',
  crab_mimic: 'treasure_chest_mimic',
  mandrake: 'screaming_mandrake',
  living_armor: 'colonial_living_armor',
  cockatrice: 'basilisk_cockatrice',
  dungeon_scorpion: 'giant_dungeon_scorpion',
  kelpie: 'kelpie_water_steed',
  barometz: 'barometz_plant_lamb',
  plant_lamb: 'barometz_plant_lamb',
  labyrinth_red_dragon: 'crimson_labyrinth_red_dragon',
  red_dragon: 'crimson_labyrinth_red_dragon',
  cleaner_beetle: 'dungeon_cleaner_beetle',
  grimoire_beholder: 'appraisal_grimoire_beholder',
  almiraj: 'horned_almiraj_rabbit',
  horned_rabbit: 'horned_almiraj_rabbit',
  orc_forager: 'dungeon_orc_forager',
  kobold_tinker: 'kobold_trapwright',
  harpy: 'harpy_cliff_songstress',
  dryad: 'dryad_blossom_spirit',
  dullahan: 'demon_general_dullahan',
  mouse: 'field_mouse',
  vole: 'field_mouse',
  chicken: 'hen_and_rooster',
  hen: 'hen_and_rooster',
  rooster: 'hen_and_rooster',
  trout: 'salmon_trout',
  salmon: 'salmon_trout',
  sika_deer: 'spotted_deer',
  timber_wolf: 'gray_wolf',
  grey_wolf: 'gray_wolf',
  bear: 'brown_bear',
  grizzly: 'brown_bear',
  ox: 'farm_ox',
  cattle: 'farm_ox',
  cow: 'farm_ox',
  moose: 'moose_elk',
  elk: 'moose_elk',
  seal: 'harbor_seal',
  whale: 'baleen_whale',
  humpback_whale: 'baleen_whale',
  giant_turtle: 'giant_sea_turtle',
  mammoth: 'woolly_mammoth',
};

function resolveCreatureSculptEntry(creatureId) {
  if (!creatureId) return null;
  if (typeof creatureId === 'string' && CREATURE_SCULPT_BY_ID[creatureId]) {
    return CREATURE_SCULPT_BY_ID[creatureId];
  }
  const raw = String(creatureId).trim().toLowerCase();
  if (CREATURE_SCULPT_BY_ID[raw]) return CREATURE_SCULPT_BY_ID[raw];
  const aliased = CREATURE_ID_ALIASES[raw];
  if (aliased && CREATURE_SCULPT_BY_ID[aliased]) return CREATURE_SCULPT_BY_ID[aliased];
  return GLOBAL_CONTENT_REGISTRY.creatureSculpts.get(raw) || null;
}

export class CreatureSculptFactory {
  static prewarmCache() {
    const mats = getSharedDefaultMaterials();
    for (let i = 0; i < CREATURE_SCULPT_CATALOG.length; i++) {
      CreatureSculptFactory.buildCreature(CREATURE_SCULPT_CATALOG[i].id, mats, 0);
    }
    return CreatureSculptFactory.getCacheStats();
  }

  static resolveGeneticPhenotype(creatureId, variantSeed = 0, options = {}) {
    return resolveCreatureGeneticPhenotype(creatureId, variantSeed, options);
  }

  static buildCreature(creatureId, materials = null, variantSeed = 0, options = null) {
    const entry = resolveCreatureSculptEntry(creatureId);
    if (entry) {
      const effectiveSeed =
        options?.hasCargoPanniers && entry.id === 'meadow_donkey' && Math.abs(Number(variantSeed) || 0) < 900000
          ? 900000 + Math.abs(Math.trunc(Number(variantSeed) || 1))
          : options?.isRelayHorse && entry.id === 'wild_mustang_herd' && Math.abs(Number(variantSeed) || 0) < 800000
            ? 800000 + Math.abs(Math.trunc(Number(variantSeed) || 1))
            : variantSeed;
      const group = entry.buildThreeRig(materials, effectiveSeed);
      const scaleOpt = options?.scaleClass || null;
      const pheno = group.userData?.geneticPhenotype || resolveCreatureGeneticPhenotype(entry.id, effectiveSeed, options || {});
      const spatial = getCreatureSpatialProfile({
        creatureId: entry.id,
        scaleClass: scaleOpt,
        variantSeed: effectiveSeed,
      });
      if (scaleOpt && Math.abs(spatial.scaleMultiplier - 1.0) > 0.02) {
        group.scale.multiplyScalar(spatial.scaleMultiplier);
      }
      group.userData.geneticPhenotype = pheno;
      group.userData.combatStats = entry.combatStats;
      group.userData.spatialProfile = {
        ...spatial,
        geneticOverallScale: pheno.overallScale,
        footprintRadius: Number((spatial.footprintRadius * pheno.overallScale).toFixed(3)),
        height: Number((spatial.height * pheno.heightScale).toFixed(3)),
      };
      group.userData.scaleClass = spatial.scaleClass;
      group.userData.archetypeId = spatial.archetypeId;
      return group;
    }

    const arch = resolveCreatureArchetype(creatureId);
    if (arch) {
      return arch.buildInstance({
        ...(options || {}),
        materials,
        variantSeed,
      });
    }

    throw new Error(`[CreatureSculptFactory] Unknown creatureId: ${creatureId}`);
  }

  static buildProceduralMonsterFromArchetype(archetypeId, options = {}) {
    return buildProceduralMonsterFromArchetype(archetypeId, options);
  }

  static getCreatureSpatialProfile(typeOrConfig) {
    return getCreatureSpatialProfile(typeOrConfig);
  }

  static listArchetypeIds() {
    return CREATURE_ARCHETYPE_CATALOG.map((a) => a.id);
  }

  static getArchetypeDefinition(archetypeId) {
    return resolveCreatureArchetype(archetypeId);
  }

  static animateCreature(creatureId, group, state = 'idle', elapsed = 0, dt = 0.016) {
    if (creatureId && typeof creatureId === 'object' && creatureId.isObject3D) {
      const actualGroup = creatureId;
      const actualState = typeof group === 'string' ? group : 'idle';
      const actualElapsed = typeof state === 'number' ? state : 0;
      const actualDt = typeof elapsed === 'number' ? elapsed : 0.016;
      if (actualGroup.userData?.rig?.animateFn) {
        actualGroup.userData.rig.animateFn(actualGroup, actualState, actualElapsed, actualDt);
        return;
      }
      const inferredEntry = resolveCreatureSculptEntry(actualGroup.userData?.creatureId);
      if (inferredEntry) {
        inferredEntry.animateThreeRig(actualGroup, actualState, actualElapsed, actualDt);
      }
      return;
    }

    if (!group) return;
    if (group.userData?.rig?.animateFn) {
      group.userData.rig.animateFn(group, state, elapsed, dt);
      return;
    }
    const entry =
      resolveCreatureSculptEntry(creatureId) ||
      resolveCreatureSculptEntry(group.userData?.creatureId);
    if (entry) {
      entry.animateThreeRig(group, state, elapsed, dt);
    }
  }

  static getSculptDefinition(creatureId) {
    return resolveCreatureSculptEntry(creatureId) || resolveCreatureArchetype(creatureId);
  }

  static listCreatureIds() {
    return CREATURE_SCULPT_CATALOG.map((c) => c.id);
  }

  static getCacheStats() {
    return {
      cachedCreatures: CREATURE_SCULPT_CATALOG.filter((c) => CREATURE_GEOMETRY_CACHE.has(c.id)).length,
      cachedArchetypes: CREATURE_ARCHETYPE_CATALOG.length,
      cachedPartGeometries: PART_TEMPLATE_CACHE.size,
    };
  }

  static clearCache() {
    for (const tpl of PART_TEMPLATE_CACHE.values()) {
      if (tpl.solidGeometry) tpl.solidGeometry.dispose();
      if (tpl.emissiveGeometry) tpl.emissiveGeometry.dispose();
    }
    PART_TEMPLATE_CACHE.clear();
    CREATURE_GEOMETRY_CACHE.clear();
  }

  buildCreature(creatureId, materials = null, variantSeed = 0, options = null) {
    return CreatureSculptFactory.buildCreature(creatureId, materials, variantSeed, options);
  }

  buildProceduralMonsterFromArchetype(archetypeId, options = {}) {
    return buildProceduralMonsterFromArchetype(archetypeId, options);
  }

  getCreatureSpatialProfile(typeOrConfig) {
    return getCreatureSpatialProfile(typeOrConfig);
  }

  animateCreature(creatureId, group, state = 'idle', elapsed = 0, dt = 0.016) {
    return CreatureSculptFactory.animateCreature(creatureId, group, state, elapsed, dt);
  }

  static buildIsekaiMonster(monsterId, options = {}) {
    return buildIsekaiMonsterSculpt3D(monsterId, options);
  }

  static listIsekaiMonsterIds() {
    return ISEKAI_AND_DUNGEON_MONSTER_CATALOG.map((m) => m.id);
  }

  static getIsekaiMonsterMetadata(monsterId) {
    const entry = resolveCreatureSculptEntry(monsterId);
    return (entry && ISEKAI_AND_DUNGEON_MONSTER_BY_ID[entry.id]) || ISEKAI_AND_DUNGEON_MONSTER_BY_ID[monsterId] || null;
  }

  static updateIsekaiMonsterKinematicPose(entityRoot, speciesId = null, animState = 'idle', elapsedSec = 0, stepPhase = 0) {
    return updateIsekaiMonsterKinematicPose(entityRoot, speciesId, animState, elapsedSec, stepPhase);
  }

  static animateCreaturePose3D(entityRoot, speciesId = null, animState = 'idle', elapsedSec = 0, dtOrStepPhase = 0.016) {
    return animateCreaturePose3D(entityRoot, speciesId, animState, elapsedSec, dtOrStepPhase);
  }

  buildIsekaiMonster(monsterId, options = {}) {
    return buildIsekaiMonsterSculpt3D(monsterId, options);
  }

  updateIsekaiMonsterKinematicPose(entityRoot, speciesId = null, animState = 'idle', elapsedSec = 0, stepPhase = 0) {
    return updateIsekaiMonsterKinematicPose(entityRoot, speciesId, animState, elapsedSec, stepPhase);
  }

  animateCreaturePose3D(entityRoot, speciesId = null, animState = 'idle', elapsedSec = 0, dtOrStepPhase = 0.016) {
    return animateCreaturePose3D(entityRoot, speciesId, animState, elapsedSec, dtOrStepPhase);
  }
}

/* ============================================================================
 * 8. V18 ISEKAI & DELICIOUS-IN-DUNGEON ECOLOGY, MANA-STONE & CULINARY CATALOG
 * ========================================================================== */

export const ISEKAI_AND_DUNGEON_MONSTER_CATALOG = Object.freeze([
  Object.freeze({
    id: 'gelatinous_mana_slime',
    nameZh: '异界魔核凝胶史莱姆',
    nameEn: 'Gelatinous Mana-Core Slime',
    family: 'ooze',
    habitatFloors: [1, 3],
    habitatBiomes: ['dungeon_upper_masonry', 'damp_aqueduct', 'herb_meadow'],
    ecologyZh: '依靠外层酸液果冻包覆猎物并缓慢消化有机质，所有魔力汇集于体腔中央悬浮的八面体魔核；一旦击碎魔核，凝胶躯壳便迅速失活坍缩。',
    weaknesses: ['Fire', 'Lightning', 'CorePiercing'],
    resistances: ['Bludgeoning', 'SlashSurface'],
    manaStoneGrade: 'E',
    manaStoneNameZh: '澄净凝胶八面小魔石',
    manaCoreValueSilver: 32,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.gelatinous_mana_slime,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_dried_slime_gelatin_strips',
        nameZh: '晾干史莱姆凝胶粉条',
        partZh: '去酸外层果冻膜',
        flavorNotesZh: '洗净酸液风干后复水爽滑弹牙，极易吸饱蝎高汤鲜味',
        recommendedDishZh: '大蝎走路菇史莱姆宽粉锅',
        nutritionTier: 'B',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'walking_shriek_mushroom',
    nameZh: '阔伞走路菇',
    nameEn: 'Broad-Cap Walking Shriek Mushroom',
    family: 'fungus',
    habitatFloors: [1, 2],
    habitatBiomes: ['dungeon_upper_masonry', 'mossy_cellar', 'mist_forest'],
    ecologyZh: '潮湿砖缝孢子萌发而成的双足步行菌类，受惊时会抖动斑点阔伞释放微弱催眠孢粉，是迷宫浅层最易获取的新鲜蔬菜替代源。',
    weaknesses: ['Slashing', 'Fire'],
    resistances: ['Poison'],
    manaStoneGrade: 'F',
    manaStoneNameZh: '微光孢子碎魔晶',
    manaCoreValueSilver: 18,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.walking_shriek_mushroom,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_walking_mushroom_cap_steak',
        nameZh: '阔伞走路菇厚切伞盖',
        partZh: '鲜嫩伞盖与白菌柄',
        flavorNotesZh: '菌褶饱含谷氨酸鲜汁，菌脚嚼劲近似杏鲍菇与鸡腿肉',
        recommendedDishZh: '炭烤黄油阔伞走路菇排',
        nutritionTier: 'A',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'treasure_chest_mimic',
    nameZh: '寄居蟹宝箱怪',
    nameEn: 'Hermit-Crab Treasure Chest Mimic',
    family: 'crustacean',
    habitatFloors: [3, 6],
    habitatBiomes: ['dungeon_treasury_vault', 'sunken_crypt'],
    ecologyZh: '并非魔法构装体，而是随体型增长不断寻觅更大橡木铁箱寄居的甲壳纲猎食者；闭合箱盖时刀剑难伤，唯沸水与缝隙突刺可逼其退壳。',
    weaknesses: ['Lightning', 'BoilingWater', 'PierceJoint'],
    resistances: ['Slashing', 'Arrows'],
    manaStoneGrade: 'C',
    manaStoneNameZh: '赤甲拟态棱魔石',
    manaCoreValueSilver: 125,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.treasure_chest_mimic,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_mimic_chela_crab_meat',
        nameZh: '宝箱怪雪白巨螯蟹肉',
        partZh: '双巨螯与步足白肉',
        flavorNotesZh: '纤维细腻甘甜胜过深海帝王蟹，箱底蟹膏浓郁醇厚',
        recommendedDishZh: '盐水清蒸宝箱怪巨螯配蒜香黄油',
        nutritionTier: 'S',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'screaming_mandrake',
    nameZh: '尖叫曼德拉草',
    nameEn: 'Screaming Mandrake Tuber',
    family: 'flora',
    habitatFloors: [2, 4],
    habitatBiomes: ['overgrown_courtyard', 'alchemist_greenhouse', 'herb_meadow'],
    ecologyZh: '根系神经高度发达的拟人块根植物，整株拔出土层瞬间会爆发致幻高频尖叫；封住耳道或趁其未醒一刀断冠即可安全采收。',
    weaknesses: ['Slashing', 'Fire', 'Silence'],
    resistances: ['Earth', 'Thunder'],
    manaStoneGrade: 'D',
    manaStoneNameZh: '草木灵根翠魔石',
    manaCoreValueSilver: 55,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.screaming_mandrake,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_deheaded_mandrake_tuber',
        nameZh: '去冠甘脆曼德拉参块',
        partZh: '肥厚人形主块根',
        flavorNotesZh: '生食微涩回甘，油煎后粉糯如山药与苹果交融且大补精力',
        recommendedDishZh: '曼德拉草与石化鸡蛇厚蛋烧',
        nutritionTier: 'A',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'colonial_living_armor',
    nameZh: '群生软体活动铠甲',
    nameEn: 'Colonial Mollusk Living Armor',
    family: 'mollusk_colony',
    habitatFloors: [4, 7],
    habitatBiomes: ['gothic_armory_corridor', 'royal_crypt_hall'],
    ecologyZh: '数以百计的发光软体贝类通过足丝彼此勾连在古骑士板甲缝隙内，模拟人类肌肉收缩挥剑举盾；震击或高温烟熏可令群体瞬间脱力松解。',
    weaknesses: ['Bludgeoning', 'Fire', 'Lightning'],
    resistances: ['Piercing', 'Poison'],
    manaStoneGrade: 'B',
    manaStoneNameZh: '群生共鸣紫珀魔石',
    manaCoreValueSilver: 195,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.colonial_living_armor,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_living_armor_abalone_muscle',
        nameZh: '活动铠甲软体鲜贝柱',
        partZh: '胸甲与肩肘关节内壁贝肉肌群',
        flavorNotesZh: '口感介于鲜鲍鱼与扇贝瑶柱之间，略带铁质矿香',
        recommendedDishZh: '头盔铁板酒蒸活动铠甲贝肉',
        nutritionTier: 'S',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'basilisk_cockatrice',
    nameZh: '石化鸡蛇兽',
    nameEn: 'Petrifying Basilisk Cockatrice',
    family: 'avian_reptile',
    habitatFloors: [4, 6],
    habitatBiomes: ['statue_garden_ruin', 'rocky_highland'],
    ecologyZh: '双目闪耀石化威吓魔光、尾部蛇首独立警戒的双重神经掠食兽；同时牵制鸡首与蛇尾可破其平衡。',
    weaknesses: ['Ice', 'Bludgeoning', 'MirrorGaze'],
    resistances: ['Petrify', 'Poison'],
    manaStoneGrade: 'C',
    manaStoneNameZh: '金瞳石化晶魔石',
    manaCoreValueSilver: 148,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.basilisk_cockatrice,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_cockatrice_breast_and_egg',
        nameZh: '鸡蛇兽嫩胸肉与斑纹巨蛋',
        partZh: '禽胸肉、去毒蛇尾段与腹内卵',
        flavorNotesZh: '禽肉鲜嫩不柴，蛇尾胶质丰盈，一兽双味',
        recommendedDishZh: '药草曼德拉炖鸡蛇亲子锅',
        nutritionTier: 'S',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'giant_dungeon_scorpion',
    nameZh: '迷宫黑曜大蝎子',
    nameEn: 'Giant Obsidian Dungeon Scorpion',
    family: 'arachnid',
    habitatFloors: [2, 5],
    habitatBiomes: ['dry_catacomb', 'lava_fissure', 'desert_ruin'],
    ecologyZh: '迷宫生态链承上启下的节肢猎手，尾端琥珀毒腺含烈性麻痹神经毒，但躯干与巨螯白肉完全无毒且富含鲜味氨基酸。',
    weaknesses: ['Bludgeoning', 'Ice'],
    resistances: ['Fire', 'Piercing'],
    manaStoneGrade: 'C',
    manaStoneNameZh: '黑曜琥珀蝎魔石',
    manaCoreValueSilver: 115,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.giant_dungeon_scorpion,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_dungeon_scorpion_broth_meat',
        nameZh: '去毒迷宫大蝎壳与螯肉',
        partZh: '背甲壳与双螯白肉（严禁混入尾端毒囊）',
        flavorNotesZh: '形似龙虾而鲜甜更甚，甲壳熬汤呈奶白浓香',
        recommendedDishZh: '经典迷宫大蝎走路菇水煮锅',
        nutritionTier: 'S',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'kelpie_water_steed',
    nameZh: '水栖凯尔派藻鬃魔马',
    nameEn: 'Kelp-Maned Aquatic Kelpie Steed',
    family: 'aquatic_fey',
    habitatFloors: [4, 7],
    habitatBiomes: ['underground_lake', 'sunken_abbey_canal', 'river_gorge'],
    ecologyZh: '伪装成温顺骏马诱使旅人骑乘后拖入深渊水底的两栖魔兽，墨绿海藻长鬃内共生着小鱼虾，警觉性极高。',
    weaknesses: ['Lightning', 'Slashing'],
    resistances: ['Cold', 'Fire'],
    manaStoneGrade: 'B',
    manaStoneNameZh: '潮汐磷光碧魔石',
    manaCoreValueSilver: 185,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.kelpie_water_steed,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_kelpie_mane_kelp_and_fat',
        nameZh: '凯尔派海藻鬃菜与灵脂肉',
        partZh: '共生嫩海藻鬃与红瘦马腩',
        flavorNotesZh: '海藻富含海洋矿盐鲜香，红肉紧致无腥，油脂可制防水灵膏',
        recommendedDishZh: '海藻鬃昆布卷炖凯尔派红肉',
        nutritionTier: 'A',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'barometz_plant_lamb',
    nameZh: '植物羊巴罗梅茨',
    nameEn: 'Barometz Botanical Pod-Lamb',
    family: 'flora_mythic',
    habitatFloors: [3, 6],
    habitatBiomes: ['sunlit_atrium_garden', 'ancient_greenhouse'],
    ecologyZh: '扎根肥沃魔力壤、由单根粗藤脐带输送养分的珍稀拟兽果荚，仅在果荚半绽呈金绿色时风味达到巅峰，切断脐带即停止生长。',
    weaknesses: ['Fire', 'Slashing'],
    resistances: ['Bludgeoning', 'Lightning'],
    manaStoneGrade: 'C',
    manaStoneNameZh: '金荚生机琥珀石',
    manaCoreValueSilver: 160,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.barometz_plant_lamb,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_barometz_fruit_lamb_chop',
        nameZh: '巴罗梅茨果荚羊排肉',
        partZh: '果荚内熟成的绵羊形果肉核',
        flavorNotesZh: '纹理宛如带骨小羊排，炙烤时散发出蜜苹果与迷迭香交织的异香',
        recommendedDishZh: '果木炭烤植物羊巴罗梅茨佐薄荷果酱',
        nutritionTier: 'S',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'crimson_labyrinth_red_dragon',
    nameZh: '深渊迷宫炎龙',
    nameEn: 'Crimson Furnace Labyrinth Archdragon',
    family: 'true_dragon',
    habitatFloors: [7, 10],
    habitatBiomes: ['sunken_golden_citadel', 'magma_sanctum', 'colossal_arena'],
    ecologyZh: '统御迷宫深层的顶级生态霸主，长期休眠后苏醒觅食，胸腔内的熔金炎袋能将吸入空气瞬间压缩引燃为毁灭龙息；下颚逆鳞与喉下炎袋连接处是唯一软肋。',
    weaknesses: ['Cold', 'Radiant', 'ReverseScalePierce'],
    resistances: ['Fire', 'Slashing', 'Fear'],
    manaStoneGrade: 'S',
    manaStoneNameZh: '太古炎龙皇极赤魔核',
    manaCoreValueSilver: 1200,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.crimson_labyrinth_red_dragon,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_red_dragon_tail_ribeye',
        nameZh: '深渊炎龙霜降厚切尾排',
        partZh: '龙尾中段运动肌与胸肋赤肉',
        flavorNotesZh: '蕴含浓郁魔力热流，以自身龙脂猛火封边慢烤后肉汁如琥珀琼浆',
        recommendedDishZh: '红酒烩炎龙厚切牛排与龙骨浓汤披萨',
        nutritionTier: 'S',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'dungeon_cleaner_beetle',
    nameZh: '迷宫清道夫拟态砖甲虫',
    nameEn: 'Ashlar-Mimic Dungeon Cleaner Beetle',
    family: 'insect_cleaner',
    habitatFloors: [1, 8],
    habitatBiomes: ['all_masonry_corridors', 'sunken_crypt'],
    ecologyZh: '迷宫自净循环系统的无名功臣，平时完美嵌合在残缺石墙或地板缺口内伪装成青苔石砖，分解腐肉与残渣防止瘟疫滋生。',
    weaknesses: ['Bludgeoning', 'FlipCarapace'],
    resistances: ['Poison', 'Acid', 'Slashing'],
    manaStoneGrade: 'E',
    manaStoneNameZh: '石纹净尘小魔石',
    manaCoreValueSilver: 28,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.dungeon_cleaner_beetle,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_cleaner_moss_mineral_salt',
        nameZh: '清道夫背壳净水青苔盐',
        partZh: '甲壳表面共生的富矿青苔（不伤本体即可刮取）',
        flavorNotesZh: '带天然岩盐与海苔清香，主虫本体泥腥不可食但背苔是绝佳调味粉',
        recommendedDishZh: '迷宫野炊海苔岩盐饭团撒料',
        nutritionTier: 'C',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'appraisal_grimoire_beholder',
    nameZh: '异界禁忌魔导书凝视魔',
    nameEn: 'Forbidden Grimoire Cyclops Glassback',
    family: 'aberration_construct',
    habitatFloors: [5, 8],
    habitatBiomes: ['forbidden_library', 'starfall_scriptorium'],
    ecologyZh: '古魔导师遗留的禁忌手稿吸收迷宫魔力后活化诞生的独眼书魔，以书页风刃与凝视射线驱逐闯入者，击败后可拓印残存的高环秘咒。',
    weaknesses: ['Fire', 'Slashing', 'Blindness'],
    resistances: ['Psychic', 'Force'],
    manaStoneGrade: 'B',
    manaStoneNameZh: '真知独眼星辉魔石',
    manaCoreValueSilver: 210,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.appraisal_grimoire_beholder,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_grimoire_pectin_eye_jelly',
        nameZh: '魔导书凝视晶球清凉冻',
        partZh: '净化魔力后的水润晶状体与羊皮胶原',
        flavorNotesZh: '冰镇后清冽无味如寒天晶冻，浇上花灵蜜露即为消暑甜品',
        recommendedDishZh: '花灵蜜露浇晶球寒天果冻（非主粮奇珍）',
        nutritionTier: 'B',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'horned_almiraj_rabbit',
    nameZh: '草原一角兔阿尔米拉奇',
    nameEn: 'Horned Prairie Almiraj Unicorn-Hare',
    family: 'fey_beast',
    habitatFloors: [1, 2],
    habitatBiomes: ['starter_meadow', 'sunlit_atrium_garden', 'highland_steppe'],
    ecologyZh: '外表可爱却性情悍勇的异界草原一角兔，遇敌时后足蹬地化作白影，以额顶螺旋金角发动直线贯通突刺。',
    weaknesses: ['NetTrap', 'Fire', 'Cold'],
    resistances: ['Charm'],
    manaStoneGrade: 'E',
    manaStoneNameZh: '螺旋金角轻风魔石',
    manaCoreValueSilver: 38,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.horned_almiraj_rabbit,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_almiraj_tender_hindquarter',
        nameZh: '一角兔鲜嫩后腿肉',
        partZh: '健硕后腿与里脊嫩肉（独角可磨制解毒散）',
        flavorNotesZh: '高蛋白低脂肪，肉质细嫩远胜寻常野兔，迷迭香煎烤最佳',
        recommendedDishZh: '迷迭香奶油白葡萄酒焖一角兔腿',
        nutritionTier: 'A',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'dungeon_orc_forager',
    nameZh: '迷宫半兽人采食猎兵',
    nameEn: 'Dungeon Orc Spice-Sack Forager',
    family: 'humanoid_orc',
    habitatFloors: [2, 6],
    habitatBiomes: ['orc_camp_alcove', 'fungal_cavern', 'border_pass'],
    ecologyZh: '在迷宫地下世代定居的智慧亚人部族采食队，重视家庭与饮食礼仪；若冒险者以美食或公道交易相待，可从其香料麻袋中换取珍贵岩盐、发酵麦酱与食谱。',
    weaknesses: ['Psychic', 'Radiant', 'CulinaryDiplomacy'],
    resistances: ['Poison', 'Exhaustion'],
    manaStoneGrade: 'D',
    manaStoneNameZh: '无体内魔石（随身携带战利魔石袋）',
    manaCoreValueSilver: 75,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.dungeon_orc_forager,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_orc_forager_fermented_spice_pouch',
        nameZh: '半兽人秘藏迷宫发酵香料包',
        partZh: '采食猎兵交易/掉落的随身香料麻袋（非亚人肉，严格遵循智慧种族伦理）',
        flavorNotesZh: '内含岩盐、干辣椒、发酵大麦味噌与迷宫野蒜粉，一勺令寡淡野炊脱胎换骨',
        recommendedDishZh: '半兽人风味香辣味噌大蝎铁锅炖',
        nutritionTier: 'A',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'kobold_trapwright',
    nameZh: '迷宫狗头人机关匠',
    nameEn: 'Canine Kobold Dungeon Trapwright',
    family: 'humanoid_kobold',
    habitatFloors: [1, 5],
    habitatBiomes: ['trapped_gallery', 'abandoned_mine', 'labyrinth_corridor'],
    ecologyZh: '嗅觉敏锐的犬系亚人机关匠，擅长利用迷宫废铁齿轮布置捕兽夹与绊索警铃；解除其陷阱或投喂烤肉干往往能令其缴械指路。',
    weaknesses: ['BlindingLight', 'Thunder', 'RoastedJerkyBribe'],
    resistances: ['TrapHazard'],
    manaStoneGrade: 'D',
    manaStoneNameZh: '无体内魔石（工具包附魔火绒石）',
    manaCoreValueSilver: 60,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.kobold_trapwright,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_kobold_refined_cooking_oil_flask',
        nameZh: '机关匠精炼胡桃清油壶',
        partZh: '狗头人补给包中的高纯度食用兼润轴植物清油（智慧亚人战利补给）',
        flavorNotesZh: '烟点极高且带淡淡坚果清香，迷宫天妇罗油炸料理必备',
        recommendedDishZh: '酥炸曼德拉与走路菇迷宫天妇罗拼盘',
        nutritionTier: 'B',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'harpy_cliff_songstress',
    nameZh: '断崖歌姬鹰身女妖',
    nameEn: 'Cliffside Windcrest Harpy Songstress',
    family: 'avian_monstrosity',
    habitatFloors: [4, 7],
    habitatBiomes: ['sky_archipelago_cliff', 'belltower_ruin', 'canyon_bridge'],
    ecologyZh: '盘旋于上升气流带的半鸟半人魔物，以共鸣风咏扰乱施法专注并俯冲抓击；巢穴中常囤积亮闪闪的饰品与硕大鸟卵。',
    weaknesses: ['Lightning', 'Piercing', 'Silence'],
    resistances: ['Wind', 'Earth'],
    manaStoneGrade: 'C',
    manaStoneNameZh: '风咏苍羽魔石',
    manaCoreValueSilver: 140,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.harpy_cliff_songstress,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_cliff_nest_giant_speckled_egg',
        nameZh: '断崖巢穴星斑鲜禽巨蛋',
        partZh: '鹰身女妖巢穴囤积/产下的无受精大型禽卵与高山野浆果',
        flavorNotesZh: '蛋黄橙红浓稠，一枚足以摊出四人份松软金黄舒芙蕾欧姆蛋',
        recommendedDishZh: '断崖巨蛋起司舒芙蕾配野莓酱',
        nutritionTier: 'A',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'dryad_blossom_spirit',
    nameZh: '古树花灵树精',
    nameEn: 'Birch-Antler Blossom Dryad Spirit',
    family: 'fey_flora',
    habitatFloors: [3, 6],
    habitatBiomes: ['emerald_grove', 'sunlit_atrium_garden'],
    ecologyZh: '迷宫古树魔力孕育的木灵精魄，以鹿角花冠播撒催眠花粉守护林地；授粉结果期后花冠自然结出甘甜花灵南瓜与蜜露果。',
    weaknesses: ['Fire', 'Cold', 'Slashing'],
    resistances: ['Water', 'Lightning', 'Charm'],
    manaStoneGrade: 'B',
    manaStoneNameZh: '繁花木灵琥珀魔石',
    manaCoreValueSilver: 175,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.dryad_blossom_spirit,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_dryad_blossom_nectar_gourd',
        nameZh: '花灵蜜露甜瓜与糖渍花瓣',
        partZh: '花冠凋谢后凝结的蜜露甜果与芳香花瓣',
        flavorNotesZh: '果肉绵密如栗子南瓜，花蜜清甜馥郁，可迅速恢复法术精神力',
        recommendedDishZh: '奶香浓汤炖花灵甜瓜盅与糖渍花茶',
        nutritionTier: 'S',
        edible: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'demon_general_dullahan',
    nameZh: '魔王军第七干部·无头骑士杜拉汉',
    nameEn: 'Demon Army 7th General Dullahan',
    family: 'undead_fiend_commander',
    habitatFloors: [8, 10],
    habitatBiomes: ['abyssal_citadel_gate', 'colossal_arena', 'sunken_abbey'],
    ecologyZh: '身披暗金裂纹重铠的魔王军高阶统帅，本体要害不在胸膛而在左手高举的冥火头盔之中；能以死亡宣告震慑勇者并挥舞脊骨魔剑斩裂城门。',
    weaknesses: ['Radiant', 'HolyWater', 'DisarmHeldHelm'],
    resistances: ['Necrotic', 'Cold', 'Slashing', 'Piercing'],
    manaStoneGrade: 'A',
    manaStoneNameZh: '魔王军干部冥焰暗金大魔核',
    manaCoreValueSilver: 780,
    subspeciesMorphs: SPECIES_GENETIC_MORPH_CATALOG.demon_general_dullahan,
    culinaryIngredients: Object.freeze([
      Object.freeze({
        itemId: 'ing_dullahan_chill_soulflame_salt',
        nameZh: '冥火冰镇结晶与暗金魔导锅具',
        partZh: '净化圣水熄灭冥火后凝结的极寒灵盐（灵体亡灵无血肉，可作冰镇秘材）',
        flavorNotesZh: '投入饮品或甜点外盘可瞬间急冻锁鲜，是迷宫深层制作冰激凌的奇材',
        recommendedDishZh: '圣水净化冥盐急冻花灵蜜果雪葩',
        nutritionTier: 'A',
        edible: true,
      }),
    ]),
  }),
]);

export const ISEKAI_AND_DUNGEON_MONSTER_BY_ID = Object.freeze(
  ISEKAI_AND_DUNGEON_MONSTER_CATALOG.reduce((acc, entry) => {
    acc[entry.id] = entry;
    return acc;
  }, {})
);

/**
 * Unified 3D Micro-Voxel Sculpt Builder for all 18 V18 Isekai & Delicious-in-Dungeon Monsters
 * (with seamless fallback to any named creature or archetype in CreatureSculptFactory).
 *
 * @param {string} monsterId One of the 18 Isekai monster IDs (or alias)
 * @param {object} [options]
 * @param {number} [options.variantSeed=0] Seed driving 0.82x~1.28x stature & subspecies morph
 * @param {number} [options.subspeciesIndex] Explicit subspecies palette index (0..2)
 * @param {number} [options.scaleOverride] Explicit overall scale override clamped to [0.82, 1.28]
 * @param {string} [options.scaleClass] Optional tactical scale tier ('critter'|'standard'|'alpha_elite'|...)
 * @param {object} [options.materials] Optional { pbrMaterial, emissiveMaterial }
 * @returns {THREE.Group} Articulated pure micro-voxel Three.js rig Group
 */
export function buildIsekaiMonsterSculpt3D(monsterId, options = {}) {
  const entry = resolveCreatureSculptEntry(monsterId);
  if (!entry) {
    throw new Error(`[buildIsekaiMonsterSculpt3D] Unknown monsterId: ${monsterId}`);
  }
  const canonicalId = entry.id;
  const isekaiMeta = ISEKAI_AND_DUNGEON_MONSTER_BY_ID[canonicalId] || null;
  const morphList = SPECIES_GENETIC_MORPH_CATALOG[canonicalId] || [];

  let effectiveSeed = Number(options.variantSeed ?? options.seed ?? 0);
  let requestedMorphIdx = typeof options.subspeciesIndex === 'number' ? Math.trunc(options.subspeciesIndex) : null;
  if (requestedMorphIdx === null && typeof options.subspeciesId === 'string' && morphList.length > 0) {
    const foundIdx = morphList.findIndex((m) => m.id === options.subspeciesId);
    if (foundIdx >= 0) requestedMorphIdx = foundIdx;
  }
  if (requestedMorphIdx !== null && morphList.length > 0) {
    const targetIdx = ((requestedMorphIdx % morphList.length) + morphList.length) % morphList.length;
    // Deterministically pick a seed whose coatMorphIndex matches targetIdx while preserving stature variation
    const baseSearch = Math.max(1, Math.abs(Math.trunc(effectiveSeed)) || 101);
    for (let probe = 0; probe < 64; probe++) {
      const candidateSeed = baseSearch + probe;
      const p = resolveCreatureGeneticPhenotype(canonicalId, candidateSeed, { forceRandomOnZero: true });
      if (p.coatMorphIndex === targetIdx) {
        effectiveSeed = candidateSeed;
        break;
      }
    }
  }

  const group = CreatureSculptFactory.buildCreature(
    canonicalId,
    options.materials || null,
    effectiveSeed,
    options
  );

  if (typeof options.scaleOverride === 'number' && Number.isFinite(options.scaleOverride)) {
    const clamped = Math.max(0.82, Math.min(1.28, options.scaleOverride));
    group.scale.set(clamped, clamped, clamped);
  }

  if (isekaiMeta) {
    group.userData.isekaiMonsterMeta = isekaiMeta;
    group.userData.manaStoneGrade = isekaiMeta.manaStoneGrade;
    group.userData.weaknesses = isekaiMeta.weaknesses;
    group.userData.culinaryIngredients = isekaiMeta.culinaryIngredients;
  }

  return group;
}

// Pre-warm sculpted BufferGeometry cache once so spawning 40+ open-world creatures runs in < 8ms.
CreatureSculptFactory.prewarmCache();

export default CreatureSculptFactory;
