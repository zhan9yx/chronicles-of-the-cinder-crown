/**
 * src/world/expansions/WeaponryAndForge12Classes.js
 * Chronicles of the Cinder Crown (《烬冠之门》) - V16 Harmonized Master Blacksmith Forge Courtyard
 * & 12 Neutral-Enclave / Dark-Domain Commander Legendary Weaponry Expansion across All 12 Classes.
 *
 * Responsibilities:
 *   1. 100% backward-compatible re-export of `src/rules/WeaponBuildsAndSmithingSystem.js`.
 *   2. Calibrated V16 Oil-Painting Harmonious Forge Roof & Awning Palettes (Weathered Blue-Grey Slate,
 *      Antique Terracotta Red-Brown Brick, Smoked Aged Oak — 0 high-saturation red/blue clashing hexes)
 *      + Reinforced `-2.0m` Continuous Iron-Slag & Dressed-Bluestone Courtyard Plinth (`minY <= -2.0m`).
 *   3. 12 Signature V16 Neutral-Enclave & Hostile-Commander Legendary Weapon Blueprints (1 per Weapon Family)
 *      coupled with regional enclave specialties and 3D micro-voxel sculpting (`0.032m` resolution).
 *
 * Formatting Invariant: Strictly 0 Unicode Emojis and 0 spaced middle-dots anywhere.
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../../engine/VoxelMesherAndShaders.js';

import {
  WEAPON_VOXEL_RESOLUTION_M,
  WEAPON_FAMILIES_12,
  WEAPON_FAMILY_BY_ID,
  ALL_44_WEAPON_BLUEPRINTS,
  WEAPON_BLUEPRINTS_BY_ID,
  FORGE_BUILDING_VOXEL_SIZE,
  BLACKSMITH_FORGE_DIMENSIONS_M,
  WeaponSmithingWorkshop,
  computeWeaponCombatProfile,
  ISEKAI_SIGNATURE_WEAPONS_V18,
  ISEKAI_SIGNATURE_WEAPONS_BY_ID,
  V19_REALISTIC_ARMORY_WEAPONS_18,
  V19_REALISTIC_ARMORY_BY_ID,
  verifyPhysicalAnvilProximity,
  registerExternalWeaponBlueprints,
  resolveIsekaiMonsterCoreSpec,
  inlayMonsterCoreIntoWeapon,
  forgeIsekaiSignatureWeapon,
  registerIsekaiSignatureWeaponSculptor,
  buildMasterBlacksmithForgeBuilding3D as buildBaseMasterBlacksmithForgeBuilding3D,
  buildForgedWeaponTurntableMesh3D,
} from '../../rules/WeaponBuildsAndSmithingSystem.js';

// Preserve 100% of existing exports from WeaponBuildsAndSmithingSystem.js
export * from '../../rules/WeaponBuildsAndSmithingSystem.js';

/* ============================================================================
 * 1. V16 Harmonized Forge Roof/Awning Palettes & -2.0m Iron-Slag Bluestone Apron
 * ========================================================================== */

export const V16_FORGE_COURTYARD_FOUNDATION_DEPTH_M = 2.0;

export const V16_HARMONIZED_FORGE_PALETTES = Object.freeze({
  weathered_slate_and_terracotta: Object.freeze({
    id: 'weathered_slate_and_terracotta',
    nameZh: '风化青灰石板瓦与古陶赤褐砖谐色锻坊',
    roofSlateShingles: Object.freeze([0x52606d, 0x45525e, 0x5f6e7c, 0x39444e]),
    terracottaChimneyBrick: Object.freeze([0x8d4e38, 0x7a422f, 0x9c5a42, 0x663626]),
    smokedAgedOak: Object.freeze([0x4a3525, 0x3b2a1d, 0x5a412e]),
    canopyLinenOchre: Object.freeze([0x9c7a54, 0x846543, 0xb08d65]),
    dressedBluestonePaver: Object.freeze([0x565f69, 0x4b535c, 0x636d78, 0x414850]),
    ironSlagCinderBed: Object.freeze([0x2f3237, 0x26292e, 0x393c42, 0x202226]),
    retainingRubbleSkirt: Object.freeze([0x4c4843, 0x3f3c38, 0x59544e, 0x35322f]),
    quenchChannelTrim: 0x3c464f,
  }),
  dwarven_basalt_and_patina: Object.freeze({
    id: 'dwarven_basalt_and_patina',
    nameZh: '玄武青石与烟熏铜褐矮人重锻院坪',
    roofSlateShingles: Object.freeze([0x46505a, 0x3b434c, 0x535f6b, 0x30373f]),
    terracottaChimneyBrick: Object.freeze([0x824632, 0x6e3a29, 0x91523c, 0x592e20]),
    smokedAgedOak: Object.freeze([0x3f2d20, 0x322318, 0x4e3828]),
    canopyLinenOchre: Object.freeze([0x8c6947, 0x75573a, 0x9e7954]),
    dressedBluestonePaver: Object.freeze([0x4d555e, 0x424952, 0x59626c, 0x383e46]),
    ironSlagCinderBed: Object.freeze([0x282b30, 0x212328, 0x32363c, 0x1b1d21]),
    retainingRubbleSkirt: Object.freeze([0x43403d, 0x383532, 0x504c48, 0x2e2c29]),
    quenchChannelTrim: 0x363f47,
  }),
});

export const V16_BLACKSMITH_FORGE_COURTYARD_DIMENSIONS_M = Object.freeze({
  ...BLACKSMITH_FORGE_DIMENSIONS_M,
  courtyardWidth: 12.6,
  courtyardDepth: 10.8,
  foundationSkirtDepth: V16_FORGE_COURTYARD_FOUNDATION_DEPTH_M,
  minY: -V16_FORGE_COURTYARD_FOUNDATION_DEPTH_M,
  totalVerticalSpan: Number((BLACKSMITH_FORGE_DIMENSIONS_M.height + V16_FORGE_COURTYARD_FOUNDATION_DEPTH_M).toFixed(3)),
});

const V16_FORGE_COURTYARD_CACHE = new Map();

function pickPaletteHex(arr, x, y, z) {
  const h = Math.abs((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0;
  return arr[h % arr.length];
}

function buildContinuousIronSlagBluestoneCourtyard3D(palette, sharedMats = null) {
  const cacheKey = `v16_forge_courtyard_2m_${palette.id}`;
  let cached = V16_FORGE_COURTYARD_CACHE.get(cacheKey);

  const pbrMat =
    sharedMats?.pbrMaterial ||
    createVoxelPBRMaterial({ roughness: 0.88, metalness: 0.08 });

  if (!cached) {
    // 12.6m x 10.8m courtyard x 2.25m vertical plinth (-2.025m .. +0.225m) at 0.075m voxel size
    const vs = FORGE_BUILDING_VOXEL_SIZE; // 0.075m
    const sx = 168; // 12.60m
    const sy = 30;  // 2.25m (groundVoxelY = 27 -> -27 * 0.075 = -2.025m!)
    const sz = 144; // 10.80m
    const groundVY = 27;

    const vol = new MicroVoxelVolume(sx, sy, sz);

    for (let x = 2; x < sx - 2; x++) {
      for (let z = 2; z < sz - 2; z++) {
        const isEdgeBorder = x <= 5 || x >= sx - 6 || z <= 5 || z >= sz - 6;
        const isInnerForgeFootprint = x >= 18 && x < sx - 18 && z >= 18 && z < sz - 18;

        // Deep -2.025m anti-float retaining stone skirt shell + solid top pavement slab
        for (let y = 0; y < groundVY; y++) {
          const onOuterShell =
            x <= 4 || x >= sx - 5 || z <= 4 || z >= sz - 5 || y >= groundVY - 3 || y === 0;
          if (!onOuterShell) continue;
          const skirtHex = isEdgeBorder
            ? pickPaletteHex(palette.dressedBluestonePaver, x, y, z)
            : pickPaletteHex(palette.retainingRubbleSkirt, x, y, z);
          vol.set(x, y, z, skirtHex, MAT_MATTE);
        }

        // Multi-tone top courtyard surface at groundVY (Y = 0.00m):
        // Outer curbstones -> dressed bluestone apron -> compacted iron-slag cinder workyard -> brick quench drain
        let topHex;
        let topMat = MAT_MATTE;
        const isQuenchDrain =
          (z === 14 || z === sz - 15) && x >= 16 && x <= sx - 17;
        const isSlagAnvilWorkzone =
          !isInnerForgeFootprint && ((x + z) % 7 < 3) && x > 10 && x < sx - 11 && z > 10 && z < sz - 11;

        if (isEdgeBorder) {
          topHex = pickPaletteHex(palette.dressedBluestonePaver, x, groundVY, z);
        } else if (isQuenchDrain) {
          topHex = palette.quenchChannelTrim;
          topMat = MAT_METAL;
        } else if (isSlagAnvilWorkzone) {
          topHex = pickPaletteHex(palette.ironSlagCinderBed, x, groundVY, z);
        } else {
          topHex = pickPaletteHex(palette.dressedBluestonePaver, x + 3, groundVY, z + 5);
        }
        vol.set(x, groundVY, z, topHex, topMat);

        // Low harmonizing terracotta-and-oak curb posts at the 4 corners of the courtyard
        const isCornerPost =
          (x >= 4 && x <= 7 && z >= 4 && z <= 7) ||
          (x >= sx - 8 && x <= sx - 5 && z >= 4 && z <= 7) ||
          (x >= 4 && x <= 7 && z >= sz - 8 && z <= sz - 5) ||
          (x >= sx - 8 && x <= sx - 5 && z >= sz - 8 && z <= sz - 5);
        if (isCornerPost) {
          vol.set(x, groundVY + 1, z, pickPaletteHex(palette.terracottaChimneyBrick, x, 1, z), MAT_MATTE);
          vol.set(x, groundVY + 2, z, pickPaletteHex(palette.smokedAgedOak, x, 2, z), MAT_MATTE);
        }
      }
    }

    // Harmonized smoked-oak & ochre-linen lean-to shade canopy beam over the forecourt tool rack
    for (let x = 22; x <= 54; x++) {
      for (let z = sz - 18; z <= sz - 8; z++) {
        if ((x === 22 || x === 54) && (z === sz - 18 || z === sz - 8)) {
          for (let y = groundVY + 1; y < sy - 1; y++) {
            vol.set(x, y, z, palette.smokedAgedOak[0], MAT_MATTE);
          }
        }
      }
    }

    const originOffset = {
      x: -0.5 * sx * vs,
      y: -groundVY * vs, // -2.025m continuous plinth below Y=0!
      z: -0.5 * sz * vs,
    };

    const built = buildVoxelMeshGroup(vol, vs, originOffset, { pbrMaterial: pbrMat });
    let solidGeom = null;
    for (const ch of built.children) {
      if (ch.isMesh && ch.geometry) {
        solidGeom = ch.geometry;
        solidGeom.computeBoundingBox();
        solidGeom.computeBoundingSphere();
        break;
      }
    }
    cached = { solidGeom };
    V16_FORGE_COURTYARD_CACHE.set(cacheKey, cached);
  }

  const apronGroup = new THREE.Group();
  apronGroup.name = `V16HarmonizedForgeCourtyardPlinth_${palette.id}`;
  if (cached.solidGeom) {
    const mesh = new THREE.Mesh(cached.solidGeom, pbrMat);
    mesh.name = 'forge_courtyard_slag_bluestone_plinth';
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    apronGroup.add(mesh);
  }
  return apronGroup;
}

/**
 * Builds the V16 Master Blacksmith Forge 3D Building with calibrated weathered slate / antique
 * terracotta / smoked oak color harmony and a continuous `-2.0m` iron-slag bluestone courtyard plinth.
 */
export function buildV16HarmonizedBlacksmithForge3D(forgeConfig = {}, sharedMats = null) {
  const baseGroup = buildBaseMasterBlacksmithForgeBuilding3D(forgeConfig, sharedMats);
  const paletteKey =
    String(forgeConfig?.theme || forgeConfig?.themeId || '').includes('dwarven')
      ? 'dwarven_basalt_and_patina'
      : 'weathered_slate_and_terracotta';
  const palette = V16_HARMONIZED_FORGE_PALETTES[paletteKey];

  const courtyardPlinth = buildContinuousIronSlagBluestoneCourtyard3D(palette, sharedMats);
  baseGroup.add(courtyardPlinth);

  baseGroup.userData = {
    ...(baseGroup.userData || {}),
    v16ColorHarmonyStandard: true,
    roofPaletteId: palette.id,
    roofPaletteNameZh: palette.nameZh,
    foundationSkirtDepthM: V16_FORGE_COURTYARD_FOUNDATION_DEPTH_M,
    courtyardDimensionsM: { ...V16_BLACKSMITH_FORGE_COURTYARD_DIMENSIONS_M },
  };
  return baseGroup;
}

export const buildHarmonizedMasterForge3D = buildV16HarmonizedBlacksmithForge3D;

/* ============================================================================
 * 2. 12 Neutral-Enclave & Hostile-Commander Legendary Weapons (All 12 Families)
 * ========================================================================== */

function defineV16LegendaryBlueprint(spec) {
  const fam = WEAPON_FAMILY_BY_ID[spec.familyId] || WEAPON_FAMILIES_12[0];
  return Object.freeze({
    ...spec,
    familyNameZh: fam.nameZh,
    defaultSlot: spec.defaultSlot || fam.defaultSlot || 'mainHand',
    twoHanded: spec.twoHanded ?? fam.twoHanded ?? false,
    isV16LegendaryExpansion: true,
    visualSculptSpec: Object.freeze({ ...spec.visualSculptSpec }),
    voxelSculptParams: Object.freeze({ ...spec.voxelSculptParams }),
    recipe: Object.freeze({
      goldCost: spec.recipe.goldCost,
      regionalSpecialtyId: spec.recipe.regionalSpecialtyId,
      regionalSpecialtyQty: spec.recipe.regionalSpecialtyQty || 2,
      materials: Object.freeze({ ...spec.recipe.materials }),
    }),
    weaponArt: Object.freeze({ ...spec.weaponArt }),
  });
}

export const V16_NEUTRAL_AND_HOSTILE_LEGENDARY_WEAPONS_12 = Object.freeze([
  // 1. 敕勒反曲复合角弓 (bows - 敕勒苍狼游牧帐邦)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_chile_horn_recurve_bow',
    familyId: 'bows',
    buildType: 'agile',
    originFactionId: 'neutral_chile_nomad_horde',
    originType: 'neutral_enclave_masterwork',
    nameZh: '敕勒苍狼反曲复合角弓',
    enName: 'Chile Steppe Wolf-Horn Composite Recurve Bow',
    rarity: 'legendary',
    oilIconKey: 'ranged_bow',
    shortSummaryZh: '盘羊黑角贴桦木牛筋反曲弓，骑射破风百步穿杨',
    coreBadgesZh: ['骑射专精', '破风穿甲', '猎隼标记'],
    structuralDescZh: '取高原岩羊黑角片、野牛背筋与西境白桦木经鱼鳔胶压合七载的反曲角弓，弓梢包嵌风化黄铜狼首弦垫。',
    tacticalSummaryZh: '骑乘骏马或双峰驼时射程 +6m 且无移动射击惩罚，命中目标后标记破绽使全队对其暴击率 +10%。',
    baseDamageDice: '1d10+2',
    damageType: '穿刺',
    rangeMeters: 32.0,
    basePoiseBreak: 18,
    recipe: {
      goldCost: 420,
      regionalSpecialtyId: 'good_nomad_chile_felt_carpet',
      regionalSpecialtyQty: 2,
      materials: { iron_ingot: 1, mithral_ingot: 2 },
    },
    weaponArt: {
      id: 'ws_chile_skywolf_volley',
      name: '苍狼追风三连射',
      enName: 'Skywolf Gale Triple-Shot',
      oilIconKey: 'ranged_bow',
      vfxKind: 'arrow_storm',
      costType: 'action',
      damage: '3d8+敏捷',
      description: '借复合弓梢强劲回弹瞬发三矢，贯穿沿途轻甲敌兵并附加断筋减速。',
    },
    visualSculptSpec: {
      sculptId: 'recurve_horn_bow',
      combatStyle: 'ranged_bow',
      primaryMetalHex: 0x9a7b4f,
      secondaryHex: 0x3b2f26,
      trimHex: 0xb5894a,
      gripHex: 0x6e3f28,
      glowHex: 0,
    },
    voxelSculptParams: {
      archetype: 'recurve_bow',
      lengthVox: 44,
      curveDepthVox: 11,
      limbHex: 0x3b2f26,
      hornBellyHex: 0x615346,
      brassTipHex: 0xb5894a,
      gripLeatherHex: 0x733e2c,
      stringHex: 0xd6cfc2,
    },
  }),

  // 2. 德鲁伊活木翡翠长杖 (staves - 翡翠古橡德鲁伊环盟)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_druid_livingwood_jade_staff',
    familyId: 'staves',
    buildType: 'elemental',
    originFactionId: 'neutral_emerald_druid_circle',
    originType: 'neutral_enclave_masterwork',
    nameZh: '古橡翡翠活木灵契长杖',
    enName: 'Ancient-Oak Livingwood Emerald Pact Staff',
    rarity: 'legendary',
    oilIconKey: 'nature_staff',
    shortSummaryZh: '盘根古橡活木自抱月泉翠珀，春风化伤万兽归心',
    coreBadgesZh: ['自然苏生', '百兽亲和', '缠根定身'],
    structuralDescZh: '千年古橡气根顺应灵脉自然盘绕而成的活木长杖，杖首三股嫩枝托起一枚温润内蕴微光的月泉翡翠琥珀。',
    tacticalSummaryZh: '所有自然治疗与药膏恢复量 +25%，野外生灵驯服检定再 +3，重击地面可唤出古橡藤根束缚群敌。',
    baseDamageDice: '1d8+2',
    damageType: '自然钝击',
    rangeMeters: 18.0,
    basePoiseBreak: 16,
    recipe: {
      goldCost: 440,
      regionalSpecialtyId: 'good_druid_beeswax_amber',
      regionalSpecialtyQty: 2,
      materials: { mithral_ingot: 2 },
    },
    weaponArt: {
      id: 'ws_druid_emerald_rootbind',
      name: '万木春生缚灵阵',
      enName: 'Emerald Rootbind Sanctuary',
      oilIconKey: 'nature_staff',
      vfxKind: 'nature_vines',
      costType: 'action',
      damage: '2d8+感知',
      description: '以杖底叩地唤起半径 6m 青藤荆棘定身敌军，同时为阵内友军持续恢复 2d6 生命值。',
    },
    visualSculptSpec: {
      sculptId: 'livingwood_jade_staff',
      combatStyle: 'arcane_staff',
      primaryMetalHex: 0x5c432c,
      secondaryHex: 0x3d5a45,
      trimHex: 0x4d8b6f,
      gripHex: 0x422f1f,
      glowHex: 0x5fa882,
    },
    voxelSculptParams: {
      archetype: 'staff',
      lengthVox: 52,
      shaftHex: 0x5c432c,
      crownHex: 0x3d5a45,
      gemHex: 0x5fa882,
      gripLeatherHex: 0x422f1f,
    },
  }),

  // 3. 云顶六环青铜禅杖 (polearms - 云顶星穹隐修院)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_astral_sixring_bronze_khakkhara',
    familyId: 'polearms',
    buildType: 'balanced',
    originFactionId: 'neutral_astral_cloud_monastery',
    originType: 'neutral_enclave_masterwork',
    nameZh: '云顶镇魂六环青铜禅杖',
    enName: 'Cloudpeak Six-Ring Astral Bronze Khakkhara',
    rarity: 'legendary',
    oilIconKey: 'holy_smite',
    shortSummaryZh: '古青铜桃形杖首悬六枚星铁响环，一振破邪涤荡死雾',
    coreBadgesZh: ['六环破邪', '亡灵克星', '镇魂清音'],
    structuralDescZh: '白蜡木铁芯长杆顶端铸古青铜莲座与桃形双轮杖首，左右分悬六枚掺陨铁青铜圆环，挥动时梵音清越震散怨魂。',
    tacticalSummaryZh: '对沉钟亡灵与深渊邪祟附加 1d8 圣音伤害，每次挥击振响铜环均可驱散近身友军的恐惧与精神侵蚀。',
    baseDamageDice: '1d10+2',
    damageType: '钝击/圣音',
    rangeMeters: 2.6,
    basePoiseBreak: 26,
    recipe: {
      goldCost: 450,
      regionalSpecialtyId: 'good_monastery_snowpeak_spirit_tea',
      regionalSpecialtyQty: 2,
      materials: { iron_ingot: 2, mithral_ingot: 2 },
    },
    weaponArt: {
      id: 'ws_astral_sixring_peal',
      name: '六环震岳涤魂杵',
      enName: 'Six-Ring Soul-Purging Peal',
      oilIconKey: 'holy_smite',
      vfxKind: 'golden_shockwave',
      costType: 'action',
      damage: '3d8+力量',
      description: '重顿禅杖荡开金色音波圆环，重创并击退周围亡灵灵体，瞬间打断敌方法术吟唱。',
    },
    visualSculptSpec: {
      sculptId: 'sixring_bronze_khakkhara',
      combatStyle: 'polearm_sweep',
      primaryMetalHex: 0x9c7c46,
      secondaryHex: 0x5c6b64,
      trimHex: 0xc2a167,
      gripHex: 0x4a3525,
      glowHex: 0xd4b475,
    },
    voxelSculptParams: {
      archetype: 'khakkhara_polearm',
      lengthVox: 56,
      shaftHex: 0x4a3525,
      bronzeHeadHex: 0x9c7c46,
      ringMetalHex: 0xc2a167,
      ferruleHex: 0x5c6b64,
    },
  }),

  // 4. 发条秘银齿轮重弩 (crossbows - 秘银发条考古团)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_clockwork_mithril_gear_arbalest',
    familyId: 'crossbows',
    buildType: 'heavy',
    originFactionId: 'neutral_mithril_clockwork_expedition',
    originType: 'neutral_enclave_masterwork',
    nameZh: '发条秘银双簧齿轮重弩',
    enName: 'Clockwork Veinsilver Twin-Mainspring Gear Arbalest',
    rarity: 'legendary',
    oilIconKey: 'crossbow_bolt',
    shortSummaryZh: '秘银行星齿轮自动上弦胡桃木重弩，钢矢贯甲碎岩',
    coreBadgesZh: ['发条速装', '重矢破甲', '构装克制'],
    structuralDescZh: '胡桃木弩托内嵌精密黄铜行星齿轮组与秘银双发条匣，扣动棘轮即可免除繁重脚踏上弦，发射钨钢破甲棱矢。',
    tacticalSummaryZh: '彻底免除重弩装填迟滞，攻击无视目标 30% 护甲值，对熔脉石像鬼与重盾兽人造成双倍削韧。',
    baseDamageDice: '2d6+2',
    damageType: '穿刺',
    rangeMeters: 30.0,
    basePoiseBreak: 28,
    recipe: {
      goldCost: 480,
      regionalSpecialtyId: 'good_clockwork_mithril_gear_assembly',
      regionalSpecialtyQty: 2,
      materials: { iron_ingot: 2, mithral_ingot: 3 },
    },
    weaponArt: {
      id: 'ws_clockwork_siege_piercer',
      name: '擒纵满弦贯甲矢',
      enName: 'Escapement Overdrive Siege Bolt',
      oilIconKey: 'crossbow_bolt',
      vfxKind: 'piercing_lance',
      costType: 'action',
      damage: '4d6+敏捷',
      description: '释放双发条全部蓄能射出旋转破城重矢，直线穿透三名敌兵并击碎重盾防御姿态。',
    },
    visualSculptSpec: {
      sculptId: 'clockwork_mithril_arbalest',
      combatStyle: 'ranged_crossbow',
      primaryMetalHex: 0xb8c4ce,
      secondaryHex: 0xa68246,
      trimHex: 0x52606d,
      gripHex: 0x4d3423,
      glowHex: 0,
    },
    voxelSculptParams: {
      archetype: 'gear_arbalest',
      stockLengthVox: 36,
      prodSpanVox: 32,
      stockWoodHex: 0x4d3423,
      mithrilProdHex: 0xb8c4ce,
      brassGearHex: 0xa68246,
    },
  }),

  // 5. 草泽淬毒吹箭短刃 (twin_daggers - 草泽炼金药师行社)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_mistfen_venom_blowpipe_dirk',
    familyId: 'twin_daggers',
    buildType: 'agile',
    originFactionId: 'neutral_fen_alchemist_apothecaries',
    originType: 'neutral_enclave_masterwork',
    nameZh: '草泽大鲵淬毒吹箭双短刃',
    enName: 'Mistfen Salamander-Venom Blowpipe & Fang-Dirk',
    rarity: 'epic',
    oilIconKey: 'twin_daggers',
    shortSummaryZh: '右执导毒血槽短匕，左持紫铜箍斑竹吹箭筒，远近封喉',
    coreBadgesZh: ['吹箭先手', '炼金萃毒', '封再生血脉'],
    structuralDescZh: '主手为带储毒中空细槽的青黑精钢蛇牙短刃，副手为外箍紫铜药阀的老斑竹吹箭短筒，可远吹麻痹细针近割动脉。',
    tacticalSummaryZh: '开战首击可远距吹射无声麻痹毒针，近战连刺叠加草泽酸蚀毒素，并有效抑制霜骸巨魔伤口再生。',
    baseDamageDice: '2d4+2',
    damageType: '穿刺/毒素',
    rangeMeters: 1.8,
    basePoiseBreak: 14,
    recipe: {
      goldCost: 390,
      regionalSpecialtyId: 'good_alchemist_crystal_medicinal_mud',
      regionalSpecialtyQty: 2,
      materials: { iron_ingot: 2, mithral_ingot: 1 },
    },
    weaponArt: {
      id: 'ws_mistfen_dart_and_fang',
      name: '雾影吹针断脉刺',
      enName: 'Mist-Dart & Venom Fang Combo',
      oilIconKey: 'twin_daggers',
      vfxKind: 'poison_fang',
      costType: 'action',
      damage: '3d6+敏捷',
      description: '先吹射大鲵麻痹针封住敌手转身，随即欺身双匕交叉疾刺，令目标中毒并攻速减半。',
    },
    visualSculptSpec: {
      sculptId: 'venom_blowpipe_dirk',
      combatStyle: 'dual_daggers',
      primaryMetalHex: 0x495854,
      secondaryHex: 0x6b7048,
      trimHex: 0x9c6644,
      gripHex: 0x333d38,
      glowHex: 0x639a78,
    },
    voxelSculptParams: {
      archetype: 'dagger_and_blowpipe',
      bladeLengthVox: 22,
      pipeLengthVox: 26,
      steelHex: 0x495854,
      bambooHex: 0x6b7048,
      copperBandHex: 0x9c6644,
    },
  }),

  // 6. 自由驿盟百炼雁翎护镖刀 (longswords - 自由行商驿盟)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_league_caravan_goosequill_saber',
    familyId: 'longswords',
    buildType: 'balanced',
    originFactionId: 'neutral_free_caravanserai_league',
    originType: 'neutral_enclave_masterwork',
    nameZh: '自由驿盟百炼雁翎护镖刀',
    enName: 'Caravanserai Folded-Steel Goosequill Escort Saber',
    rarity: 'epic',
    oilIconKey: 'melee_slash',
    shortSummaryZh: '折叠花纹钢微弧雁翎腰刀，铜盘护手斩马护镖',
    coreBadgesZh: ['护镖反击', '马上顺斩', '百炼韧钢'],
    structuralDescZh: '自由驿盟总镖头佩刀制式，百炼折叠钢锻出流水暗纹，前段反刃微翘似雁翎，配镂空铜钱圆盘护手与鲨鱼皮缠柄。',
    tacticalSummaryZh: '兼具直剑穿刺与弯刀顺劈之长，护卫商队或随行驮畜时攻击检定 +2，格挡成功后可立即发动顺势反斩。',
    baseDamageDice: '1d8+2',
    damageType: '挥砍',
    rangeMeters: 1.65,
    basePoiseBreak: 19,
    recipe: {
      goldCost: 380,
      regionalSpecialtyId: 'good_league_tungoil_salt_iron_chest',
      regionalSpecialtyQty: 2,
      materials: { iron_ingot: 3, mithral_ingot: 1 },
    },
    weaponArt: {
      id: 'ws_league_escort_counterdraw',
      name: '通镖拔刀破围斩',
      enName: 'Wayfarer Escort Counter-Cleaver',
      oilIconKey: 'melee_slash',
      vfxKind: 'crescent_steel',
      costType: 'action',
      damage: '2d10+力量或敏捷',
      description: '沉腰错步划出半月寒光横扫前方扇形劫匪，并在本回合提升自身 +2 招架护甲等级。',
    },
    visualSculptSpec: {
      sculptId: 'goosequill_escort_saber',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0xc5ced6,
      secondaryHex: 0x9e7b47,
      trimHex: 0x52606d,
      gripHex: 0x3d2e24,
      glowHex: 0,
    },
    voxelSculptParams: {
      archetype: 'curved_saber',
      lengthVox: 40,
      curveVox: 3,
      bladeHex: 0xc5ced6,
      brassGuardHex: 0x9e7b47,
      gripHex: 0x3d2e24,
    },
  }),

  // 7. 黑帆黄铜燧发刺剑铳 (rapiers - 黑帆独眼私掠舰长范德萨)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_blacksail_brass_flintlock_rapier',
    familyId: 'rapiers',
    buildType: 'agile',
    originFactionId: 'blacksail_corsair_syndicate',
    droppedByUnitId: 'blacksail_corsair_captain',
    originType: 'hostile_commander_trophy',
    nameZh: '黑帆黄铜燧发刺剑铳',
    enName: 'Blacksail Brass Flintlock Gun-Rapier',
    rarity: 'legendary',
    oilIconKey: 'melee_slash',
    shortSummaryZh: '秘银棱脊刺剑并联黄铜短管燧发铳，刺入即轰',
    coreBadgesZh: ['剑铳一体', '零距铳击', '海盗决斗'],
    structuralDescZh: '黑帆独眼舰长范德萨的压箱凶器，修长三棱决斗刺剑血槽侧铆接一管精铸黄铜燧发短铳，花篮护手内藏联动扳机。',
    tacticalSummaryZh: '近身突刺命中后可顺势扣动燧发扳机追加零距离火药破甲伤害，对轻甲与施法者极具威慑。',
    baseDamageDice: '1d8+2',
    damageType: '穿刺/火药',
    rangeMeters: 4.5,
    basePoiseBreak: 21,
    recipe: {
      goldCost: 490,
      regionalSpecialtyId: 'good_alchemist_refined_brimstone',
      regionalSpecialtyQty: 2,
      materials: { iron_ingot: 2, mithral_ingot: 2 },
    },
    weaponArt: {
      id: 'ws_blacksail_lunge_and_blast',
      name: '滑步穿心零距铳爆',
      enName: 'Corsair Lunge & Point-Blank Blast',
      oilIconKey: 'flame_cleave',
      vfxKind: 'gunpowder_flash',
      costType: 'action',
      damage: '2d8穿刺+2d6火焰',
      description: '垫步疾刺贯穿敌胸甲缝隙，同时击发剑脊燧发铳将其轰退三米并震碎专注。',
    },
    visualSculptSpec: {
      sculptId: 'brass_flintlock_rapier',
      combatStyle: 'duelist_rapier',
      primaryMetalHex: 0xd0d7de,
      secondaryHex: 0xa88448,
      trimHex: 0x3b444c,
      gripHex: 0x4a2f22,
      glowHex: 0,
    },
    voxelSculptParams: {
      archetype: 'gun_rapier',
      lengthVox: 44,
      barrelLengthVox: 16,
      bladeHex: 0xd0d7de,
      brassBarrelHex: 0xa88448,
      walnutGripHex: 0x4a2f22,
    },
  }),

  // 8. 沉钟断头处决巨钺 (battleaxes_greataxes - 沉钟亡灵天灾)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_sunken_executioner_guillotine_greataxe',
    familyId: 'battleaxes_greataxes',
    buildType: 'heavy',
    originFactionId: 'sunken_bell_scourge',
    droppedByUnitId: 'barrow_lich_warden',
    originType: 'hostile_commander_trophy',
    nameZh: '沉钟断头处决冷铁巨钺',
    enName: 'Sunken-Bell Guillotine Executioner Greataxe',
    rarity: 'legendary',
    oilIconKey: 'flame_cleave',
    shortSummaryZh: '斜刃厚背黑冷铁断头巨钺，钺身镂刻沉钟铭纹',
    coreBadgesZh: ['斩首处决', '破盾重劈', '冥寒震慑'],
    structuralDescZh: '自沉钟古冢刑台回收并经铁匠炉火净化的斜刃处决巨钺，梯形宽厚冷铁斧刃沉重如门板，钺背悬一枚止鸣青铜锁扣。',
    tacticalSummaryZh: '对生命值低于 35% 的目标伤害额外 +30%，重劈可一举劈开重盾防御并附加幽寒虚弱。',
    baseDamageDice: '1d12+3',
    damageType: '挥砍',
    rangeMeters: 2.1,
    basePoiseBreak: 32,
    recipe: {
      goldCost: 510,
      regionalSpecialtyId: 'good_monastery_star_sand_ink',
      regionalSpecialtyQty: 2,
      materials: { iron_ingot: 4, mithral_ingot: 2 },
    },
    weaponArt: {
      id: 'ws_sunken_guillotine_drop',
      name: '沉钟断罪斩首劈',
      enName: 'Sunken Bell Guillotine Execution',
      oilIconKey: 'flame_cleave',
      vfxKind: 'dark_crescent',
      costType: 'action',
      damage: '3d12+力量',
      description: '双手高举巨钺如断头铡刀轰然砸落，造成巨额削韧；若直接击倒敌人则立即返还一半耐力。',
    },
    visualSculptSpec: {
      sculptId: 'guillotine_executioner_greataxe',
      combatStyle: 'two_handed_heavy',
      primaryMetalHex: 0x4e5963,
      secondaryHex: 0x6e7880,
      trimHex: 0x688276,
      gripHex: 0x332924,
      glowHex: 0x5c8578,
    },
    voxelSculptParams: {
      archetype: 'guillotine_greataxe',
      lengthVox: 48,
      bladeWidthVox: 14,
      ironHex: 0x4e5963,
      edgeHex: 0x9aa5b1,
      patinaHex: 0x688276,
      shaftHex: 0x332924,
    },
  }),

  // 9. 裂冠熔核黑曜斩舰巨剑 (greatswords_nodachi - 烬冠血祭大司祭玛尔加斯)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_cinder_magmacore_obsidian_greatsword',
    familyId: 'greatswords_nodachi',
    buildType: 'elemental',
    originFactionId: 'cinder_crown_cult',
    droppedByUnitId: 'cinder_cult_archpriest',
    originType: 'hostile_commander_trophy',
    nameZh: '裂冠熔核黑曜重巨剑',
    enName: 'Cindercrown Magma-Core Obsidian Greatsword',
    rarity: 'legendary',
    oilIconKey: 'flame_cleave',
    shortSummaryZh: '玄武黑曜宽刃内嵌暗金熔脉，炽斩焚绝巨魔再生',
    coreBadgesZh: ['熔脉灼甲', '断绝再生', '裂地余烬'],
    structuralDescZh: '以活火山深处柱状玄武黑曜岩混入冷铁重铸的阔身巨剑，剑脊暗藏温润赤金余烬脉络，护手呈折翼龙角之形。',
    tacticalSummaryZh: '挥砍附带灼热余烬伤害，彻底封绝霜骸巨魔与腐尸魔物的再生能力，对冰霜护甲造成破防重创。',
    baseDamageDice: '2d6+3',
    damageType: '挥砍/火焰',
    rangeMeters: 2.3,
    basePoiseBreak: 30,
    recipe: {
      goldCost: 540,
      regionalSpecialtyId: 'good_alchemist_refined_brimstone',
      regionalSpecialtyQty: 3,
      materials: { iron_ingot: 3, mithral_ingot: 3 },
    },
    weaponArt: {
      id: 'ws_cinder_fissure_cleave',
      name: '烬冠裂渊熔火斩',
      enName: 'Cindercrown Fissure Magma Cleave',
      oilIconKey: 'flame_cleave',
      vfxKind: 'magma_fissure',
      costType: 'action',
      damage: '3d10+力量',
      description: '拖剑旋斩劈出六米熔岩地裂火浪，灼烧直线路径上所有敌人并融毁其冰甲护盾。',
    },
    visualSculptSpec: {
      sculptId: 'magmacore_obsidian_greatsword',
      combatStyle: 'two_handed_heavy',
      primaryMetalHex: 0x32353b,
      secondaryHex: 0x6e4230,
      trimHex: 0xc26a32,
      gripHex: 0x3d2820,
      glowHex: 0xd97236,
    },
    voxelSculptParams: {
      archetype: 'obsidian_greatsword',
      lengthVox: 52,
      bladeWidthVox: 7,
      obsidianHex: 0x32353b,
      emberVeinHex: 0xc26a32,
      bronzeGuardHex: 0x7c5838,
      gripHex: 0x3d2820,
    },
  }),

  // 10. 赤牙碎颅包铁狼首重锤 (warhammers_maces - 赤牙大督军格鲁什)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_redfang_skullcrusher_iron_maul',
    familyId: 'warhammers_maces',
    buildType: 'heavy',
    originFactionId: 'redfang_orc_horde',
    droppedByUnitId: 'crimson_fang_warchief',
    originType: 'hostile_commander_trophy',
    nameZh: '赤牙碎颅包铁狼首重锤',
    enName: 'Redfang Skullcrusher Iron-Banded Wolf Maul',
    rarity: 'epic',
    oilIconKey: 'heavy_smash',
    shortSummaryZh: '熟铁箍紧玄武巨锤头铸咆哮狼吻，一锤震塌铁壁',
    coreBadgesZh: ['极效削韧', '碎骨破甲', '震地击倒'],
    structuralDescZh: '缴获自赤牙大督军格鲁什并由矮人铁匠重新配重的双手攻城重锤，锤首为熟铁箍包裹的咆哮狼首钝棱铁砧块。',
    tacticalSummaryZh: '全百兵最高等级削韧冲击，无视骸骨、石像鬼与重甲板甲减伤，暴击时直接将中小型敌兵震倒在地。',
    baseDamageDice: '2d6+2',
    damageType: '钝击',
    rangeMeters: 2.0,
    basePoiseBreak: 36,
    recipe: {
      goldCost: 460,
      regionalSpecialtyId: 'good_nomad_dried_yak_jerky',
      regionalSpecialtyQty: 2,
      materials: { iron_ingot: 4, mithral_ingot: 1 },
    },
    weaponArt: {
      id: 'ws_redfang_earthshatter_slam',
      name: '碎颅裂地破城砸',
      enName: 'Skullcrusher Earthshatter Slam',
      oilIconKey: 'heavy_smash',
      vfxKind: 'ground_quake',
      costType: 'action',
      damage: '3d10+力量',
      description: '跃起将巨锤狠狠砸向地面激起碎石震波，对半径 3.5m 内敌群造成巨量架势削减并震落盾牌。',
    },
    visualSculptSpec: {
      sculptId: 'redfang_wolf_iron_maul',
      combatStyle: 'two_handed_heavy',
      primaryMetalHex: 0x525860,
      secondaryHex: 0x7a4434,
      trimHex: 0x8f7553,
      gripHex: 0x453022,
      glowHex: 0,
    },
    voxelSculptParams: {
      archetype: 'heavy_maul',
      lengthVox: 46,
      headWidthVox: 12,
      ironHex: 0x525860,
      rustBandHex: 0x7a4434,
      boneStudHex: 0xc8bfa8,
      shaftHex: 0x453022,
    },
  }),

  // 11. 霜骸猛犸寒玉震魂链炉 (wands_censers - 霜骸雪山巨魔氏族)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_frostbone_tuskhorn_soulbell_censer',
    familyId: 'wands_censers',
    buildType: 'elemental',
    originFactionId: 'frostbone_giant_clan',
    droppedByUnitId: 'frostbone_troll_king',
    originType: 'hostile_commander_trophy',
    nameZh: '霜骸猛犸寒玉震魂链炉',
    enName: 'Frostbone Mammoth-Ivory & Rime-Jade Flail Censer',
    rarity: 'legendary',
    oilIconKey: 'frost_nova',
    shortSummaryZh: '猛犸古牙短柄连缀玄铁锁链与寒玉冰炉，挥洒凛冬霜环',
    coreBadgesZh: ['凛霜脆化', '中距链击', '降速控场'],
    structuralDescZh: '以千年猛犸古象牙雕作握柄，前端精钢短链悬垂一具镂空青灰寒铁香炉，炉心封存永不融化的极北冰斗万年寒玉。',
    tacticalSummaryZh: '挥击可中距横扫并喷薄寒霜白雾，令命中敌军攻速移速双降，更能脆化火山熔岩石像鬼的黑曜外壳。',
    baseDamageDice: '1d8+3',
    damageType: '钝击/寒冷',
    rangeMeters: 3.2,
    basePoiseBreak: 22,
    recipe: {
      goldCost: 475,
      regionalSpecialtyId: 'good_monastery_cedar_incense_wood',
      regionalSpecialtyQty: 2,
      materials: { iron_ingot: 2, mithral_ingot: 2 },
    },
    weaponArt: {
      id: 'ws_frostbone_glacier_whirl',
      name: '极北冰斗霜环旋击',
      enName: 'Glacial Cirque Rime-Censer Whirl',
      oilIconKey: 'frost_nova',
      vfxKind: 'frost_ring',
      costType: 'action',
      damage: '3d8+感知或智力',
      description: '甩动链炉环绕周身刮起半径 4.5m 凛冽霜暴，冻结浅水并脆化周围所有重甲敌人。',
    },
    visualSculptSpec: {
      sculptId: 'mammoth_rime_flail_censer',
      combatStyle: 'flail_censer',
      primaryMetalHex: 0x627585,
      secondaryHex: 0xd6ccb8,
      trimHex: 0x89a9b8,
      gripHex: 0xc7bba4,
      glowHex: 0x89b4c4,
    },
    voxelSculptParams: {
      archetype: 'flail_censer',
      handleVox: 22,
      chainVox: 10,
      censerRadiusVox: 5,
      ivoryHex: 0xd6ccb8,
      frostIronHex: 0x627585,
      rimeJadeHex: 0x89b4c4,
    },
  }),

  // 12. 古矮人符文玄武岩重装塔盾 (shields - 秘银发条考古团/矮人古采石坑)
  defineV16LegendaryBlueprint({
    id: 'wpn_v16_quarry_runic_basalt_tower_aegis',
    familyId: 'shields',
    buildType: 'heavy',
    originFactionId: 'neutral_mithril_clockwork_expedition',
    originType: 'neutral_enclave_masterwork',
    nameZh: '古矮人符文玄武岩重装塔盾',
    enName: 'Ancient Dwarven Runic-Basalt Tower Aegis',
    rarity: 'legendary',
    oilIconKey: 'shield_bash',
    shortSummaryZh: '玄武青石镶秘银齿轮减震边框，稳若山岳反弹炮火',
    coreBadgesZh: ['护甲壁垒', '火炮减伤', '弹簧盾猛'],
    structuralDescZh: '以古采石坑高密玄武青石薄板为芯、外包铜砧熟铁与发条减震弹簧臂箍的巨型方拱塔盾，正面阴刻大地守御符文。',
    tacticalSummaryZh: '装备于副手提供 AC +3，远程箭矢与黑帆火炮轰击伤害降低 35%，架盾格挡时免疫击退与冲撞。',
    baseDamageDice: '1d8+2',
    damageType: '钝击',
    rangeMeters: 1.5,
    basePoiseBreak: 27,
    armorClassBonus: 3,
    defaultSlot: 'offHand',
    twoHanded: false,
    recipe: {
      goldCost: 465,
      regionalSpecialtyId: 'good_clockwork_ancient_rubbing_scroll',
      regionalSpecialtyQty: 2,
      materials: { iron_ingot: 3, mithral_ingot: 2 },
    },
    weaponArt: {
      id: 'ws_quarry_spring_shield_ram',
      name: '山岳发条震退盾击',
      enName: 'Mountain Spring-Piston Shield Ram',
      oilIconKey: 'shield_bash',
      vfxKind: 'earth_bulwark',
      costType: 'bonus_action',
      damage: '2d8+力量',
      description: '触发臂箍减震蓄力簧猛力顶撞面前强敌，将其震退并赋予自身 25 点临时岩晶护盾。',
    },
    visualSculptSpec: {
      sculptId: 'runic_basalt_tower_shield',
      combatStyle: 'tower_shield',
      primaryMetalHex: 0x4f5861,
      secondaryHex: 0x9c7c46,
      trimHex: 0xb4c0cb,
      gripHex: 0x3b2a1d,
      glowHex: 0xc29b59,
    },
    voxelSculptParams: {
      archetype: 'tower_shield',
      widthVox: 20,
      heightVox: 34,
      thicknessVox: 4,
      basaltHex: 0x4f5861,
      brassRimHex: 0x9c7c46,
      mithrilBossHex: 0xb4c0cb,
    },
  }),
]);

export const V16_LEGENDARY_WEAPONS_BY_ID = Object.freeze(
  Object.fromEntries(V16_NEUTRAL_AND_HOSTILE_LEGENDARY_WEAPONS_12.map((w) => [w.id, w]))
);

export const ALL_V16_WEAPON_BLUEPRINTS = Object.freeze([
  ...ALL_44_WEAPON_BLUEPRINTS,
  ...V16_NEUTRAL_AND_HOSTILE_LEGENDARY_WEAPONS_12,
]);

export const ALL_56_V16_WEAPON_BLUEPRINTS = ALL_V16_WEAPON_BLUEPRINTS;

registerExternalWeaponBlueprints(V16_NEUTRAL_AND_HOSTILE_LEGENDARY_WEAPONS_12);

export const ALL_V16_WEAPON_BLUEPRINTS_BY_ID = Object.freeze({
  ...WEAPON_BLUEPRINTS_BY_ID,
  ...V16_LEGENDARY_WEAPONS_BY_ID,
});

/* ============================================================================
 * 3. 3D Micro-Voxel Sculptor for All 12 V16 Legendary Weapons (0.032m Voxel)
 * ========================================================================== */

export const WEAPON_STRATIFIED_PBR_SPECS = Object.freeze([
  Object.freeze({
    key: 'forged_steel_and_iron',
    index: 0,
    metalness: 0.85,
    roughness: 0.24,
    isMetallic: true,
    name: 'WeaponPBR_ForgedSteelAndIron',
  }),
  Object.freeze({
    key: 'gilded_brass_and_bronze',
    index: 1,
    metalness: 0.82,
    roughness: 0.28,
    isMetallic: true,
    name: 'WeaponPBR_GildedBrassAndBronze',
  }),
  Object.freeze({
    key: 'seasoned_timber_and_woven_matte',
    index: 2,
    metalness: 0.04,
    roughness: 0.76,
    isMetallic: false,
    name: 'WeaponPBR_SeasonedTimberAndWovenMatte',
  }),
]);

let SHARED_STRATIFIED_WEAPON_MATERIALS = null;

function createTieredWeaponStandardMaterial(spec) {
  const mat = createVoxelPBRMaterial({
    roughness: spec.roughness,
    metalness: spec.metalness,
  });
  const baseCompile = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => `cinder-crown-weapon-tier-v19-${spec.key}`;
  mat.onBeforeCompile = (shader, renderer) => {
    if (typeof baseCompile === 'function') {
      baseCompile(shader, renderer);
    }
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'float mvxBaseRough = mix( roughnessFactor, 0.24, mvxMetal );',
        'float mvxBaseRough = roughnessFactor;'
      )
      .replace('mix( metalnessFactor, 0.86, mvxMetal )', 'metalnessFactor');
  };
  mat.name = spec.name;
  mat.userData.weaponPbrTier = spec.key;
  mat.userData.physicalRoughness = spec.roughness;
  mat.userData.physicalMetalness = spec.metalness;
  return mat;
}

export function getSharedStratifiedWeaponMaterials() {
  if (SHARED_STRATIFIED_WEAPON_MATERIALS) return SHARED_STRATIFIED_WEAPON_MATERIALS;
  const tierMaterials = WEAPON_STRATIFIED_PBR_SPECS.map((s) => createTieredWeaponStandardMaterial(s));
  const emissiveMaterial = createVoxelEmissiveMaterial({ emissiveIntensity: 1.48 });
  emissiveMaterial.name = 'WeaponPBR_RunicAndFlameEmissive';
  SHARED_STRATIFIED_WEAPON_MATERIALS = {
    tierMaterials,
    steelMaterial: tierMaterials[0],
    brassMaterial: tierMaterials[1],
    matteTimberMaterial: tierMaterials[2],
    emissiveMaterial,
  };
  return SHARED_STRATIFIED_WEAPON_MATERIALS;
}

function classifyWeaponVoxelQuadTier(rawPacked) {
  const baseFlag = (rawPacked >>> 24) & 0x03;
  if (baseFlag === MAT_METAL) {
    const rgb = rawPacked & 0xffffff;
    const r = (rgb >>> 16) & 0xff;
    const g = (rgb >>> 8) & 0xff;
    const b = rgb & 0xff;
    if (r > b * 1.28 && g > b * 1.04) {
      return 1; // gilded_brass_and_bronze
    }
    return 0; // forged_steel_and_iron
  }
  return 2; // seasoned_timber_and_woven_matte
}

function buildStratifiedWeaponVoxelGroup(vol, vs, originOffset, options = {}) {
  const shared = getSharedStratifiedWeaponMaterials();
  const customSinglePbr = options.pbrMaterial || null;
  const emissiveMat = options.emissiveMaterial || shared.emissiveMaterial;

  const meshed = buildGreedyVoxelGeometry(vol, vs, originOffset);
  const group = new THREE.Group();
  group.name = 'StratifiedWeaponVoxelGroup';

  const solidGeom = meshed.geometry;
  if (solidGeom && solidGeom.getAttribute('position')?.count > 0) {
    const posAttr = solidGeom.getAttribute('position');
    const normAttr = solidGeom.getAttribute('normal');
    const colAttr = solidGeom.getAttribute('color');
    const uvAttr = solidGeom.getAttribute('uv');
    const cavAttr = solidGeom.getAttribute('aCavity');
    const idxAttr = solidGeom.getIndex();

    const vCount = posAttr.count;
    const quadCount = (vCount / 4) | 0;
    const posArr = posAttr.array;
    const normArr = normAttr.array;
    const colArr = colAttr.array;
    const uvArr = uvAttr ? uvAttr.array : new Float32Array(quadCount * 8);
    const cavArr = cavAttr ? cavAttr.array : new Float32Array(vCount);
    const idxArr = idxAttr.array;

    const numTiers = WEAPON_STRATIFIED_PBR_SPECS.length;
    const quadTiers = new Uint8Array(quadCount);
    const tierCounts = new Int32Array(numTiers);

    for (let q = 0; q < quadCount; q++) {
      const b = q * 12;
      const cx = 0.25 * (posArr[b] + posArr[b + 3] + posArr[b + 6] + posArr[b + 9]);
      const cy = 0.25 * (posArr[b + 1] + posArr[b + 4] + posArr[b + 7] + posArr[b + 10]);
      const cz = 0.25 * (posArr[b + 2] + posArr[b + 5] + posArr[b + 8] + posArr[b + 11]);
      const vx = Math.max(0, Math.min(vol.sx - 1, Math.floor((cx - originOffset.x - normArr[b] * vs * 0.5) / vs)));
      const vy = Math.max(0, Math.min(vol.sy - 1, Math.floor((cy - originOffset.y - normArr[b + 1] * vs * 0.5) / vs)));
      const vz = Math.max(0, Math.min(vol.sz - 1, Math.floor((cz - originOffset.z - normArr[b + 2] * vs * 0.5) / vs)));
      const raw = vol.data[vy * vol.strideY + vz * vol.strideZ + vx];
      const tIdx = classifyWeaponVoxelQuadTier(raw);
      quadTiers[q] = tIdx;
      tierCounts[tIdx]++;
    }

    for (let tIdx = 0; tIdx < numTiers; tIdx++) {
      const qTotal = tierCounts[tIdx];
      if (qTotal <= 0) continue;
      const spec = WEAPON_STRATIFIED_PBR_SPECS[tIdx];
      const tVCount = qTotal * 4;
      const tICount = qTotal * 6;
      const tPos = new Float32Array(qTotal * 12);
      const tNorm = new Float32Array(qTotal * 12);
      const tCol = new Float32Array(qTotal * 12);
      const tUv = new Float32Array(qTotal * 8);
      const tMetal = new Float32Array(tVCount);
      const tCav = new Float32Array(tVCount);
      const tIndices = tVCount <= 65535 ? new Uint16Array(tICount) : new Uint32Array(tICount);
      if (spec.isMetallic) tMetal.fill(1.0);

      let wq = 0;
      for (let q = 0; q < quadCount; q++) {
        if (quadTiers[q] !== tIdx) continue;
        const sP = q * 12;
        const dP = wq * 12;
        for (let k = 0; k < 12; k++) {
          tPos[dP + k] = posArr[sP + k];
          tNorm[dP + k] = normArr[sP + k];
          tCol[dP + k] = colArr[sP + k];
        }
        const sU = q * 8;
        const dU = wq * 8;
        for (let k = 0; k < 8; k++) tUv[dU + k] = uvArr[sU + k];
        const sV = q * 4;
        const dV = wq * 4;
        for (let k = 0; k < 4; k++) tCav[dV + k] = cavArr[sV + k];
        const sI = q * 6;
        const dI = wq * 6;
        for (let k = 0; k < 6; k++) tIndices[dI + k] = dV + (idxArr[sI + k] - sV);
        wq++;
      }

      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(tNorm, 3));
      g.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(tUv, 2));
      g.setAttribute('aMetal', new THREE.BufferAttribute(tMetal, 1));
      g.setAttribute('aCavity', new THREE.BufferAttribute(tCav, 1));
      g.setIndex(new THREE.BufferAttribute(tIndices, 1));
      g.computeBoundingBox();
      g.computeBoundingSphere();

      const mesh = new THREE.Mesh(g, customSinglePbr || shared.tierMaterials[tIdx]);
      mesh.name = `voxel_${spec.key}`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.weaponPbrTier = spec.key;
      group.add(mesh);
    }
  }
  if (solidGeom) {
    solidGeom.dispose();
  }

  if (meshed.emissiveGeometry && meshed.emissiveGeometry.getAttribute('position')?.count > 0) {
    meshed.emissiveGeometry.computeBoundingBox();
    meshed.emissiveGeometry.computeBoundingSphere();
    const emMesh = new THREE.Mesh(meshed.emissiveGeometry, emissiveMat);
    emMesh.name = 'voxel_emissive';
    group.add(emMesh);
  } else if (meshed.emissiveGeometry) {
    meshed.emissiveGeometry.dispose();
  }

  return group;
}

const V16_WEAPON_MESH_CACHE = new Map();

export function buildV16LegendaryWeaponVoxelMesh3D(weaponIdOrSpec, options = {}) {
  const rawId = typeof weaponIdOrSpec === 'string' ? weaponIdOrSpec : (weaponIdOrSpec?.blueprintId || weaponIdOrSpec?.id || '');
  if (V19_REALISTIC_ARMORY_BY_ID[rawId] || weaponIdOrSpec?.isV19PracticalArmoryWeapon) {
    return buildV19RealisticWeapon3D(weaponIdOrSpec, options);
  }
  if (ISEKAI_SIGNATURE_WEAPONS_BY_ID[rawId] || weaponIdOrSpec?.isIsekaiSignatureWeaponV18) {
    return buildIsekaiSignatureWeapon3D(weaponIdOrSpec, options);
  }
  const bp =
    typeof weaponIdOrSpec === 'string'
      ? V16_LEGENDARY_WEAPONS_BY_ID[weaponIdOrSpec] || WEAPON_BLUEPRINTS_BY_ID[weaponIdOrSpec]
      : weaponIdOrSpec;

  if (!bp) {
    return buildForgedWeaponTurntableMesh3D('wpn_longsword_agile', options);
  }
  if (!bp.isV16LegendaryExpansion) {
    return buildForgedWeaponTurntableMesh3D(bp, options);
  }

  const cacheKey = `${bp.id}::${options.pbrMaterial ? 'custom' : 'stratified'}`;

  let cached = V16_WEAPON_MESH_CACHE.get(cacheKey);
  if (!cached) {
    const p = bp.voxelSculptParams;
    const sx = 28;
    const sy = 60;
    const sz = 18;
    const cx = 14;
    const cz = 8;
    const vol = new MicroVoxelVolume(sx, sy, sz);

    if (p.archetype === 'tower_shield') {
      const hw = Math.floor(p.widthVox / 2);
      const hh = Math.floor(p.heightVox / 2);
      // Oak forearm grip board & piston spring brackets behind curved basalt-and-brass tower shield
      vol.box(cx - 3, 28, cz - 2, cx + 3, 32, cz - 1, bp.visualSculptSpec.gripHex || 0x4b3522, MAT_MATTE);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const curveZ = cz + 1 - Math.round(((x - cx) * (x - cx)) / 42);
        for (let y = 30 - hh; y <= 30 + hh; y++) {
          const isRim = x === cx - hw || x === cx + hw || y === 30 - hh || y === 30 + hh;
          const isBoss = Math.abs(x - cx) <= 2 && Math.abs(y - 30) <= 3;
          const isRune = !isBoss && Math.abs(x - cx) === 4 && Math.abs(y - 30) <= 6 && y % 3 === 0;
          const hex = isRune
            ? (bp.visualSculptSpec.glowHex || 0xc29b59)
            : isBoss
              ? p.mithrilBossHex
              : isRim
                ? p.brassRimHex
                : p.basaltHex;
          const mat = isRune ? MAT_EMISSIVE : isBoss || isRim ? MAT_METAL : MAT_MATTE;
          vol.set(x, y, curveZ, hex, mat);
          vol.set(x, y, curveZ + 1, hex, mat);
        }
      }
    } else if (p.archetype === 'recurve_bow') {
      for (let dy = -20; dy <= 20; dy++) {
        const t = Math.abs(dy) / 20;
        const curveX = Math.round(cx + (1 - t * t) * 5 - (t > 0.82 ? (t - 0.82) * 16 : 0));
        const hex = Math.abs(dy) <= 3 ? p.gripLeatherHex : t > 0.85 ? p.brassTipHex : p.limbHex;
        vol.box(curveX, 30 + dy, cz, curveX, 30 + dy, cz + 1, hex, t > 0.85 ? MAT_METAL : MAT_MATTE);
        vol.set(curveX + 1, 30 + dy, cz, p.hornBellyHex, MAT_MATTE);
        vol.set(cx - 2, 30 + dy, cz, p.stringHex, MAT_MATTE);
      }
    } else if (p.archetype === 'gear_arbalest') {
      for (let y = 12; y <= 46; y++) {
        vol.box(cx - 1, y, cz, cx + 1, y, cz + 1, p.stockWoodHex, MAT_MATTE);
      }
      for (let dx = -12; dx <= 12; dx++) {
        const bendY = 44 - Math.round((dx * dx) / 36);
        vol.box(cx + dx, bendY, cz, cx + dx, bendY + 1, cz + 1, p.mithrilProdHex, MAT_METAL);
      }
      for (let gx = -2; gx <= 2; gx++) {
        for (let gz = -1; gz <= 2; gz++) {
          vol.set(cx + gx, 30, cz + gz, p.brassGearHex, MAT_METAL);
        }
      }
    } else if (p.archetype === 'flail_censer') {
      // Carved bone/timber haft + forged iron chain + hollow frost-iron soulbell censer
      for (let y = 12; y <= 34; y++) {
        const isRing = y === 12 || y === 24 || y === 34;
        vol.box(cx, y, cz, cx + 1, y, cz + 1, isRing ? p.frostIronHex : p.ivoryHex, isRing ? MAT_METAL : MAT_MATTE);
      }
      for (let c = 1; c <= 8; c++) {
        vol.set(cx + Math.min(4, (c >> 1)), 35 + (c <= 4 ? c : 8 - c), cz, p.frostIronHex, MAT_METAL);
      }
      vol.box(cx + 3, 27, cz - 2, cx + 7, 33, cz + 3, p.frostIronHex, MAT_METAL);
      vol.box(cx + 4, 29, cz - 1, cx + 6, 31, cz + 2, p.rimeJadeHex, MAT_EMISSIVE);
    } else {
      // Rich multi-material 3D bladed / polearm / maul / livingwood-staff / khakkhara sculpts
      const len = Math.min(54, Number(p.lengthVox || 46));
      const yStart = Math.max(2, Math.floor((60 - len) / 2));
      const yEnd = yStart + len;
      const isLongHaft = bp.familyId === 'staves' || bp.familyId === 'polearms' || bp.familyId === 'hammers' || bp.familyId === 'greataxes';
      const gripTop = yStart + Math.floor(len * (isLongHaft ? 0.68 : 0.28));
      const primaryHex = bp.visualSculptSpec.primaryMetalHex;
      const secHex = bp.visualSculptSpec.secondaryHex;
      const trimHex = bp.visualSculptSpec.trimHex || secHex;
      const gripHex = bp.visualSculptSpec.gripHex;

      // Pommel + wooden/leather grip or long ash polearm/staff shaft (MAT_MATTE)
      vol.box(cx - 1, yStart, cz, cx + 1, yStart + 1, cz + 1, trimHex, MAT_METAL);
      for (let y = yStart + 2; y <= gripTop; y++) {
        const isBand = (y - yStart) % 9 === 0;
        vol.box(cx, y, cz, cx + 1, y, cz + 1, isBand ? trimHex : gripHex, isBand ? MAT_METAL : MAT_MATTE);
      }
      // Crossguard / flintlock side-barrel / khakkhara rings / maul block
      vol.box(cx - 4, gripTop + 1, cz, cx + 5, gripTop + 2, cz + 1, trimHex, MAT_METAL);
      if (bp.familyId === 'hammers') {
        vol.box(cx - 5, gripTop + 2, cz - 2, cx + 6, Math.min(58, gripTop + 9), cz + 3, primaryHex, MAT_METAL);
        vol.box(cx - 6, gripTop + 4, cz - 1, cx + 7, Math.min(57, gripTop + 7), cz + 2, secHex, MAT_METAL);
      } else {
        for (let y = gripTop + 2; y <= yEnd; y++) {
          const taper = y >= yEnd - 4 ? Math.max(0, yEnd - y) : (p.bladeWidthVox ? Math.min(4, Math.max(1, Math.floor(p.bladeWidthVox / 3))) : 2);
          for (let dx = -taper; dx <= taper; dx++) {
            const isCoreGlow = bp.visualSculptSpec.glowHex && dx === 0 && y % 4 === 0 && y < yEnd - 2;
            const col = isCoreGlow ? bp.visualSculptSpec.glowHex : dx === 0 ? primaryHex : secHex;
            const mat = isCoreGlow ? MAT_EMISSIVE : (bp.familyId === 'staves' && Math.abs(dx) > 1 ? MAT_MATTE : MAT_METAL);
            vol.set(cx + dx, y, cz, col, mat);
            if (dx === 0) vol.set(cx, y, cz + 1, primaryHex, bp.familyId === 'staves' ? MAT_MATTE : MAT_METAL);
          }
        }
      }
    }

    const vs = WEAPON_VOXEL_RESOLUTION_M;
    const offset = { x: -0.5 * sx * vs, y: -0.5 * sy * vs, z: -0.5 * sz * vs };
    cached = buildStratifiedWeaponVoxelGroup(vol, vs, offset, options);
    V16_WEAPON_MESH_CACHE.set(cacheKey, cached);
  }

  const clone = cached.clone(true);
  clone.name = `V16LegendaryWeapon3D_${bp.id}`;
  clone.userData = {
    weaponId: bp.id,
    familyId: bp.familyId,
    nameZh: bp.nameZh,
    originFactionId: bp.originFactionId,
    rarity: bp.rarity,
  };
  return clone;
}

/* ============================================================================
 * 4. V16 Extended Smithing Workshop Coupled with Regional Enclave Trade Goods
 * ========================================================================== */

export class V16WeaponryAndForgeWorkshop extends WeaponSmithingWorkshop {
  constructor(options = {}) {
    super(options);
    this.v16LegendaryCatalog = V16_LEGENDARY_WEAPONS_BY_ID;
    this.regionalSpecialtyStock = new Map();
    if (options.initialRegionalSpecialties && typeof options.initialRegionalSpecialties === 'object') {
      for (const [gid, qty] of Object.entries(options.initialRegionalSpecialties)) {
        this.regionalSpecialtyStock.set(gid, Math.max(0, Number(qty) || 0));
      }
    }
  }

  depositRegionalSpecialtyForForging(goodId, quantity = 1) {
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const next = (this.regionalSpecialtyStock.get(goodId) || 0) + qty;
    this.regionalSpecialtyStock.set(goodId, next);
    return { ok: true, goodId, availableQty: next };
  }

  listV16LegendaryWeapons(filterFactionId = null) {
    if (!filterFactionId) return [...V16_NEUTRAL_AND_HOSTILE_LEGENDARY_WEAPONS_12];
    return V16_NEUTRAL_AND_HOSTILE_LEGENDARY_WEAPONS_12.filter(
      (w) => w.originFactionId === filterFactionId || w.droppedByUnitId === filterFactionId
    );
  }

  forgeV16LegendaryWeapon(weaponId, partyOrEconomyContext = {}, options = {}) {
    const anvilCheck = verifyPhysicalAnvilProximity(
      options && options.requiresPhysicalAnvilProximity !== undefined ? options : partyOrEconomyContext
    );
    if (!anvilCheck.ok) return anvilCheck;
    const bp = V16_LEGENDARY_WEAPONS_BY_ID[weaponId];
    if (!bp) {
      return { ok: false, reason: 'UNKNOWN_V16_LEGENDARY_WEAPON', weaponId };
    }

    const reqGoodId = bp.recipe.regionalSpecialtyId;
    const reqGoodQty = bp.recipe.regionalSpecialtyQty || 2;
    const externalGoodQty =
      typeof partyOrEconomyContext.getSpecialtyQty === 'function'
        ? partyOrEconomyContext.getSpecialtyQty(reqGoodId)
        : Number(partyOrEconomyContext.regionalSpecialties?.[reqGoodId] || 0);
    const workshopGoodQty = this.regionalSpecialtyStock.get(reqGoodId) || 0;
    const totalGoodAvail = workshopGoodQty + externalGoodQty;

    if (!partyOrEconomyContext.waiveSpecialtyRequirement && totalGoodAvail < reqGoodQty) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_REGIONAL_SPECIALTY',
        weaponId,
        requiredSpecialtyId: reqGoodId,
        requiredQty: reqGoodQty,
        availableQty: totalGoodAvail,
      };
    }

    const availGold = Number(partyOrEconomyContext.gold ?? 2000);
    if (availGold < bp.recipe.goldCost) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_GOLD',
        requiredGold: bp.recipe.goldCost,
        availableGold: availGold,
      };
    }

    if (typeof partyOrEconomyContext.gold === 'number') {
      partyOrEconomyContext.gold -= bp.recipe.goldCost;
    }
    if (!partyOrEconomyContext.waiveSpecialtyRequirement) {
      const fromWorkshop = Math.min(workshopGoodQty, reqGoodQty);
      if (fromWorkshop > 0) {
        this.regionalSpecialtyStock.set(reqGoodId, workshopGoodQty - fromWorkshop);
      }
      const rem = reqGoodQty - fromWorkshop;
      if (rem > 0 && typeof partyOrEconomyContext.consumeSpecialty === 'function') {
        partyOrEconomyContext.consumeSpecialty(reqGoodId, rem);
      }
    }

    const forgedInstance = {
      instanceId: `forged_${bp.id}_${Date.now() % 100000}`,
      blueprintId: bp.id,
      familyId: bp.familyId,
      nameZh: bp.nameZh,
      enName: bp.enName,
      rarity: bp.rarity,
      originFactionId: bp.originFactionId,
      baseDamageDice: bp.baseDamageDice,
      damageType: bp.damageType,
      rangeMeters: bp.rangeMeters,
      basePoiseBreak: bp.basePoiseBreak,
      armorClassBonus: bp.armorClassBonus || 0,
      weaponArt: { ...bp.weaponArt },
      combatProfile: computeWeaponCombatProfile({ level: 6, str: 16, dex: 16, wis: 15 }, bp),
    };

    return {
      ok: true,
      weaponId: bp.id,
      forgedWeapon: forgedInstance,
      goldSpent: bp.recipe.goldCost,
      consumedSpecialty: { goodId: reqGoodId, quantity: reqGoodQty },
      messageZh: `炉火纯青！于风化青灰石板铁匠锻坊耗费 ${reqGoodQty} 份区域风物与 ${bp.recipe.goldCost} 金镑，成功锻出传奇兵刃【${bp.nameZh}】（${bp.familyNameZh}）！`,
    };
  }

  listV18IsekaiSignatureWeapons() {
    return [...ISEKAI_SIGNATURE_WEAPONS_V18];
  }

  buildIsekaiSignatureWeaponMesh3D(weaponIdOrObj, options = {}) {
    return buildIsekaiSignatureWeapon3D(weaponIdOrObj, options);
  }

  listV19RealisticArmoryWeapons() {
    return [...V19_REALISTIC_ARMORY_WEAPONS_18];
  }

  listAll91WeaponBlueprints() {
    return [...ALL_91_V19_WEAPON_BLUEPRINTS];
  }

  buildV19RealisticWeaponMesh3D(weaponIdOrObj, options = {}) {
    return buildV19RealisticWeapon3D(weaponIdOrObj, options);
  }
}

/* ============================================================================
 * 5. V18 R3-03: 12 Signature Isekai & Delicious-in-Dungeon 3D Micro-Voxel
 *    Weapon & Wok-Shield Sculptor (`buildIsekaiSignatureWeapon3D`, 0.032m Voxel,
 *    0 Smooth Low-Poly Primitives, Right-Hand / Left-Hand Grip Anchor Ready!)
 * ========================================================================== */

export const ALL_68_V18_WEAPON_BLUEPRINTS = Object.freeze([
  ...ALL_V16_WEAPON_BLUEPRINTS,
  ...ISEKAI_SIGNATURE_WEAPONS_V18,
]);

export const ALL_91_V19_WEAPON_BLUEPRINTS = Object.freeze([
  ...ALL_68_V18_WEAPON_BLUEPRINTS,
  ...V19_REALISTIC_ARMORY_WEAPONS_18,
]);

export const ALL_91_V19_WEAPON_BLUEPRINTS_BY_ID = Object.freeze(
  Object.fromEntries(ALL_91_V19_WEAPON_BLUEPRINTS.map((w) => [w.id, w]))
);

const V18_ISEKAI_WEAPON_GEOM_CACHE = new Map();

function sculptSingleIsekaiWeaponVolume(weaponId, coreGlowOverride = 0) {
  // Generous 32 x 66 x 28 micro-voxel canvas at 0.032m/vox; grip anchor (gx, gy, gz) sits at character palm origin (0,0,0)
  const sx = 32;
  const sy = 66;
  const sz = 28;
  const vol = new MicroVoxelVolume(sx, sy, sz);

  let gx = 16;
  let gy = 14;
  let gz = 14;
  let defaultHandSlot = 'right';
  let spinCoreSubVol = null;
  let spinCorePivotVox = null;

  const pickGlow = (fallbackHex) => (coreGlowOverride ? coreGlowOverride : fallbackHex);

  switch (weaponId) {
    // 1) 森西的秘传精金大铁锅盾 (Senshi's Heirloom Adamantite Wok-Shield)
    case 'senshi_adamantite_wok_shield': {
      defaultHandSlot = 'left';
      gx = 16;
      gy = 30;
      gz = 11;
      const ironBlack = 0x1e2229;
      const ironOil = 0x2c323c;
      const ironGlint = 0x414a58;
      const brassRivet = 0xc89648;
      const walnutWrap = 0x5c3a21;

      // Inner forearm leather & iron shield-grip handle right at (gx, gy, gz)
      vol.box(gx - 1, gy - 3, gz, gx + 1, gy + 3, gz, walnutWrap, MAT_MATTE);
      vol.box(gx - 1, gy - 3, gz + 1, gx + 1, gy - 2, gz + 2, ironOil, MAT_METAL);
      vol.box(gx - 1, gy + 2, gz + 1, gx + 1, gy + 3, gz + 2, ironOil, MAT_METAL);

      // Curved-bottom micro-voxel Adamantite Wok dome (radius = 10 voxels, dished depth = 5 voxels toward +Z)
      const rad = 9.6;
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rad * rad) continue;
          const normR = d2 / (rad * rad);
          // Stepped spherical-paraboloid wok curvature in pure micro-voxels
          const bowlZ = gz + 2 + Math.round((1.0 - normR) * 4.4);
          const isRim = normR >= 0.78;
          const isOilHighlight = (dx + dy >= 2 && dx + dy <= 6 && dx > 0 && dy > 0);
          const col = isRim ? ironOil : isOilHighlight ? ironGlint : (((dx ^ dy) & 1) === 0 ? ironBlack : ironOil);
          vol.box(gx + dx, gy + dy, bowlZ, gx + dx, gy + dy, Math.min(sz - 2, bowlZ + 1), col, MAT_METAL);
        }
      }

      // Riveted dual forged-iron loop ears (铆钉双耳) on left & right rim (-X and +X)
      for (const side of [-1, 1]) {
        const earBaseX = gx + side * 10;
        vol.box(earBaseX - side, gy - 2, gz + 2, earBaseX, gy + 2, gz + 3, brassRivet, MAT_METAL);
        vol.set(earBaseX + side, gy - 2, gz + 2, ironOil, MAT_METAL);
        vol.set(earBaseX + side, gy + 2, gz + 2, ironOil, MAT_METAL);
        vol.box(earBaseX + side * 2, gy - 2, gz + 2, earBaseX + side * 2, gy + 2, gz + 2, ironOil, MAT_METAL);
      }

      // Wood-wrapped iron heat-insulated wok cooking handle (木包铁隔热长柄) extending downward (-Y)
      vol.box(gx - 1, gy - 13, gz + 2, gx + 1, gy - 10, gz + 3, ironOil, MAT_METAL);
      vol.box(gx - 1, gy - 22, gz + 1, gx + 1, gy - 14, gz + 3, walnutWrap, MAT_MATTE);
      vol.box(gx - 1, gy - 18, gz + 1, gx + 1, gy - 18, gz + 3, brassRivet, MAT_METAL);
      vol.box(gx - 1, gy - 24, gz + 1, gx + 1, gy - 23, gz + 2, ironOil, MAT_METAL);
      if (coreGlowOverride) {
        vol.box(gx, gy - 1, gz + 7, gx, gy + 1, gz + 7, coreGlowOverride, MAT_EMISSIVE);
      }
      break;
    }

    // 2) 矮人秘银庖丁宽刃厨刀 (Dwarven Mithril Chef Cleaver)
    case 'senshi_mithril_chef_cleaver': {
      gx = 16;
      gy = 14;
      gz = 14;
      const mithrilEdge = 0xf1f5f9;
      const damascusBlue = 0x93c5fd;
      const damascusSteel = 0x64748b;
      const spineIron = 0x3f4856;
      const walnutGrip = 0x5c3820;
      const brassPin = 0xd99b38;

      // Full-tang riveted walnut handle with 3 brass pins around palm origin (gy - 6 .. gy + 3)
      vol.box(gx, gy - 6, gz - 1, gx, gy + 3, gz + 1, spineIron, MAT_METAL);
      vol.box(gx - 1, gy - 6, gz - 1, gx + 1, gy + 3, gz + 1, walnutGrip, MAT_MATTE);
      for (const py of [gy - 4, gy - 1, gy + 2]) {
        vol.box(gx - 1, py, gz, gx + 1, py, gz, brassPin, MAT_METAL);
      }
      // Brass bolster collar & monster-core socket at blade heel
      vol.box(gx - 1, gy + 4, gz - 2, gx + 1, gy + 5, gz + 2, brassPin, MAT_METAL);
      vol.set(gx, gy + 5, gz, pickGlow(0x60a5fa), MAT_EMISSIVE);

      // Thick-spined wide rectangular butcher/chef cleaver blade (gy + 6 .. gy + 30, gz - 1 .. gz + 6)
      for (let y = gy + 6; y <= gy + 30; y++) {
        const zFront = y >= gy + 29 ? gz + 5 : gz + 6;
        // Thick reinforced spine along gz - 1..gz
        vol.box(gx - 1, y, gz - 1, gx + 1, y, gz, spineIron, MAT_METAL);
        // Wide cleaver flat with silver-blue Damascus ripple bands (银蓝波纹)
        for (let z = gz + 1; z <= zFront; z++) {
          const isHangingHole = y >= gy + 26 && y <= gy + 27 && z >= gz + 3 && z <= gz + 4;
          if (isHangingHole) continue;
          if (z === zFront) {
            vol.set(gx, y, z, mithrilEdge, MAT_METAL);
          } else {
            const wave = Math.sin(y * 0.65 + z * 0.95);
            const col = wave > 0.25 ? damascusBlue : wave < -0.25 ? damascusSteel : 0xcbd5e1;
            vol.set(gx, y, z, col, MAT_METAL);
          }
        }
      }
      break;
    }

    // 3) 封印勇者圣剑·晓光 (Sealed Hero Holy Sword: Dawnlight)
    case 'holy_sword_dawnlight_excalibur': {
      gx = 16;
      gy = 13;
      gz = 14;
      const royalGrip = 0x1e3a8a;
      const wingGold = 0xfacc15;
      const deepGold = 0xd97706;
      const silverBlade = 0xf8fafc;
      const fullerBlue = 0x93c5fd;
      const starCore = pickGlow(0x38bdf8);

      // Winged golden pommel & royal blue cord-wrapped grip
      vol.box(gx - 2, gy - 7, gz, gx + 2, gy - 6, gz, wingGold, MAT_METAL);
      vol.set(gx, gy - 8, gz, starCore, MAT_EMISSIVE);
      for (let y = gy - 5; y <= gy + 3; y++) {
        vol.box(gx, y, gz - 1, gx, y, gz + 1, (y & 1) ? royalGrip : deepGold, (y & 1) ? MAT_MATTE : MAT_METAL);
      }

      // Cruciform Golden-Wing Crossguard (十字金翼护手) + Central Inlaid Azure Star-Core (镶嵌苍蓝星核)
      vol.box(gx - 2, gy + 4, gz - 1, gx + 2, gy + 6, gz + 1, wingGold, MAT_METAL);
      vol.box(gx - 1, gy + 5, gz - 1, gx + 1, gy + 6, gz + 1, starCore, MAT_EMISSIVE);
      for (let span = 3; span <= 8; span++) {
        const lift = Math.floor((span - 2) * 0.6);
        vol.box(gx - span, gy + 4 + lift, gz, gx - span, gy + 6 + lift, gz, span >= 6 ? wingGold : deepGold, MAT_METAL);
        vol.box(gx + span, gy + 4 + lift, gz, gx + span, gy + 6 + lift, gz, span >= 6 ? wingGold : deepGold, MAT_METAL);
      }

      // Double-edged knightly silver blade with glowing sacred rune fuller (微光圣纹双刃)
      for (let i = 1; i <= 40; i++) {
        const y = gy + 6 + i;
        const halfW = i <= 32 ? 2 : i <= 37 ? 1 : 0;
        for (let dx = -halfW; dx <= halfW; dx++) {
          if (dx === 0 && i <= 34) {
            const isRune = i % 3 !== 0;
            vol.box(gx, y, gz, gx, y, gz, isRune ? starCore : fullerBlue, isRune ? MAT_EMISSIVE : MAT_METAL);
          } else {
            vol.set(gx + dx, y, gz, Math.abs(dx) === halfW ? silverBlade : 0xcbd5e1, MAT_METAL);
          }
        }
      }
      break;
    }

    // 4) 托比亚斯凹面水银反射圆盾 (Tobias Concave Mercury-Mirror Buckler)
    case 'tobias_concave_silver_mirror_buckler': {
      defaultHandSlot = 'left';
      gx = 16;
      gy = 30;
      gz = 13;
      const mirrorBright = 0xf8fafc;
      const mirrorSilver = 0xdbe4ee;
      const mirrorShade = 0x94a3b8;
      const bronzeRim = 0xb5894a;
      const oakLeafPatina = 0x6f7f54;

      // Rear leather & oak buckler fist-grip at (gx, gy, gz)
      vol.box(gx - 1, gy - 3, gz - 1, gx + 1, gy + 3, gz, 0x4a3525, MAT_MATTE);
      vol.box(gx - 1, gy - 3, gz + 1, gx + 1, gy - 2, gz + 2, bronzeRim, MAT_METAL);
      vol.box(gx - 1, gy + 2, gz + 1, gx + 1, gy + 3, gz + 2, bronzeRim, MAT_METAL);

      // Concave stepped mercury-mirror dish (outer rim projects further forward +Z than the dished focal center!)
      const rad = 9.2;
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rad * rad) continue;
          const normR = d2 / (rad * rad);
          // Concave parabolic profile: center at gz + 2, outer rim curves forward to gz + 5!
          const dishZ = gz + 2 + Math.round(normR * 3.2);
          const isRim = normR >= 0.74;
          let col;
          let mat = MAT_METAL;
          if (isRim) {
            // Chiseled oak-leaf wreath motif around bronze border (边缘錾刻橡叶纹)
            const angleStep = Math.round(Math.atan2(dy, dx) * 6);
            col = ((angleStep + dx + dy) & 1) === 0 ? bronzeRim : oakLeafPatina;
          } else {
            // Diagonal stepped specular mirror-highlight bands
            const band = dx - dy;
            col = (band >= -2 && band <= 1) || (band >= 5 && band <= 6)
              ? mirrorBright
              : (band < -4 ? mirrorShade : mirrorSilver);
          }
          vol.box(gx + dx, gy + dy, dishZ, gx + dx, gy + dy, dishZ + 1, col, mat);
        }
      }
      // Focal mirror refraction star glint at center
      vol.set(gx, gy, gz + 3, pickGlow(0xe0f2fe), MAT_EMISSIVE);
      break;
    }

    // 5) 深渊炎龙逆鳞熔炉巨剑 (Abyssal Red-Dragon Reverse-Scale Furnace Greatsword)
    case 'red_dragon_reverse_scale_greatsword': {
      gx = 16;
      gy = 12;
      gz = 14;
      const obsidianEdge = 0x2c3038;
      const scaleCrimson = 0x991b1b;
      const scaleDeep = 0x671212;
      const darkGold = 0xc2852c;
      const magmaGlow = pickGlow(0xf97316);

      // Dragon-claw dark-gold pommel & two-handed heat-wrapped leather hilt
      vol.box(gx - 2, gy - 9, gz - 1, gx + 2, gy - 7, gz + 1, darkGold, MAT_METAL);
      vol.set(gx, gy - 8, gz, magmaGlow, MAT_EMISSIVE);
      for (let y = gy - 6; y <= gy + 4; y++) {
        vol.box(gx - 1, y, gz, gx + 1, y, gz, (y % 3 === 0) ? darkGold : 0x3b1d16, (y % 3 === 0) ? MAT_METAL : MAT_MATTE);
      }

      // Swept Dragon-Horn Furnace Crossguard with glowing furnace heart
      vol.box(gx - 3, gy + 5, gz - 1, gx + 3, gy + 8, gz + 1, darkGold, MAT_METAL);
      vol.box(gx - 1, gy + 6, gz - 1, gx + 1, gy + 7, gz + 1, magmaGlow, MAT_EMISSIVE);
      for (let h = 1; h <= 6; h++) {
        const hy = gy + 5 + Math.floor(h * 0.7);
        vol.box(gx - 3 - h, hy, gz, gx - 3 - h, hy + 1, gz, h >= 5 ? scaleCrimson : obsidianEdge, MAT_METAL);
        vol.box(gx + 3 + h, hy, gz, gx + 3 + h, hy + 1, gz, h >= 5 ? scaleCrimson : obsidianEdge, MAT_METAL);
      }

      // Massive broad greatsword blade: layered crimson dragon-scale ridge + dark-gold molten magma veins
      for (let i = 1; i <= 44; i++) {
        const y = gy + 8 + i;
        const halfW = i <= 34 ? 4 : i <= 39 ? 3 : i <= 42 ? 2 : 1;
        for (let dx = -halfW; dx <= halfW; dx++) {
          const adx = Math.abs(dx);
          if (adx === 0 && i <= 39) {
            // Molten magma core vein pulsing up the spine
            const isMagma = i % 2 === 0;
            vol.box(gx, y, gz - 1, gx, y, gz + 1, isMagma ? magmaGlow : darkGold, isMagma ? MAT_EMISSIVE : MAT_METAL);
          } else if (adx <= 2 && i <= 38) {
            // Overlapping chevron crimson reverse dragon scales (层叠赤红逆鳞剑脊)
            const chevron = ((i + adx) % 3 === 0);
            vol.box(gx + dx, y, gz - 1, gx + dx, y, gz + 1, chevron ? scaleCrimson : scaleDeep, MAT_MATTE);
          } else {
            // Razor dark-obsidian forged steel outer cutting bevels
            const notch = (i % 7 === 0 && adx === halfW && i < 34);
            if (!notch) {
              vol.set(gx + dx, y, gz, adx === halfW ? 0x64748b : obsidianEdge, MAT_METAL);
            }
          }
        }
      }
      break;
    }

    // 6) 悬浮苍蓝史莱姆魔核法杖 (Levitating Azure-Slime Octahedron Core Staff)
    case 'slime_core_alchemical_staff': {
      gx = 16;
      gy = 22;
      gz = 14;
      const vineDark = 0x4a311d;
      const vineMid = 0x66462c;
      const mossLeaf = 0x4d7347;
      const slimeShellA = 0x38bdf8;
      const slimeShellB = 0x0284c7;
      const coreRadiance = pickGlow(0xe0f2fe);

      // Gnarled S-curving vinewood long staff (y = 2 .. 46)
      for (let y = 2; y <= 46; y++) {
        const swayX = gx + Math.round(Math.sin((y - gy) * 0.14) * 1.4);
        const swayZ = gz + Math.round(Math.cos((y - gy) * 0.12) * 0.8);
        const isGrip = Math.abs(y - gy) <= 4;
        vol.box(swayX, y, swayZ, swayX + 1, y, swayZ + 1, isGrip ? 0x2c3e50 : ((y & 1) ? vineDark : vineMid), MAT_MATTE);
        if (y % 9 === 0 && y > 10 && y < 44) {
          vol.set(swayX + 2, y, swayZ, mossLeaf, MAT_MATTE);
        }
      }

      // Three curving wooden cradle claws embracing the suspended azure slime orb (y = 46 .. 58)
      for (let dy = 0; dy <= 11; dy++) {
        const y = 46 + dy;
        const spread = Math.round(Math.sin((dy / 11) * Math.PI) * 5.2);
        vol.box(gx - spread - 1, y, gz, gx - spread, y, gz + 1, vineDark, MAT_MATTE);
        vol.box(gx + spread, y, gz, gx + spread + 1, y, gz + 1, vineMid, MAT_MATTE);
        vol.box(gx, y, gz - spread, gx + 1, y, gz - spread + 1, vineDark, MAT_MATTE);
      }

      // Translucent-feel perforated azure slime jelly envelope around crown center (gx, 52, gz)
      for (let dy = -4; dy <= 4; dy++) {
        for (let dz = -4; dz <= 4; dz++) {
          for (let dx = -4; dx <= 4; dx++) {
            const dist = Math.hypot(dx, dy, dz);
            // Outer porous jelly membrane shell leaving open windows to inspect rotating core inside!
            if (dist >= 3.1 && dist <= 4.2 && ((dx + dy + dz) & 1) === 0) {
              vol.set(gx + dx, 52 + dy, gz + dz, ((dx ^ dy) & 1) ? slimeShellA : slimeShellB, MAT_MATTE);
            }
          }
        }
      }

      // Separate animated rotating glowing octahedral monster core sub-volume!
      spinCoreSubVol = new MicroVoxelVolume(9, 9, 9);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dz = -3; dz <= 3; dz++) {
          for (let dx = -3; dx <= 3; dx++) {
            const manhattan = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
            if (manhattan <= 3) {
              const col = manhattan <= 1 ? 0xffffff : (manhattan === 2 ? coreRadiance : 0x38bdf8);
              spinCoreSubVol.set(4 + dx, 4 + dy, 4 + dz, col, MAT_EMISSIVE);
            }
          }
        }
      }
      spinCorePivotVox = { x: gx, y: 52, z: gz };
      break;
    }

    // 7) 群生铠甲琥珀节肢战戟 (Colonial Living-Armor Amber-Sinew Halberd)
    case 'living_armor_mollusk_halberd': {
      gx = 16;
      gy = 20;
      gz = 14;
      const gothicSteel = 0x2a2e37;
      const edgeSteel = 0x8b95a5;
      const brassTrim = 0xb47b2a;
      const amberGlow = pickGlow(0xf59e0b);
      const molluskTissue = 0x9a3412;

      // Long gothic segmented black-steel shaft with amber mollusk sinew joints (y = 2 .. 61)
      for (let y = 2; y <= 61; y++) {
        const isAmberJoint = (y === 34 || y === 41 || y === 48);
        if (isAmberJoint) {
          vol.box(gx, y, gz, gx + 1, y, gz + 1, amberGlow, MAT_EMISSIVE);
        } else {
          const isGrip = Math.abs(y - gy) <= 5;
          vol.box(gx, y, gz, gx + 1, y, gz + 1, isGrip ? 0x3b281c : gothicSteel, isGrip ? MAT_MATTE : MAT_METAL);
        }
        if (y % 8 === 0 && y <= 36) {
          vol.box(gx - 1, y, gz, gx + 2, y, gz + 1, brassTrim, MAT_METAL);
        }
      }

      // Top Gothic armor-piercing spike (y = 52 .. 64)
      for (let y = 52; y <= 64; y++) {
        const w = y < 58 ? 1 : 0;
        vol.box(gx - w, y, gz, gx + w, y, gz, y >= 61 ? edgeSteel : gothicSteel, MAT_METAL);
      }

      // Forward Gothic black-steel crescent halberd blade (+Z: gz + 2 .. gz + 9, y = 41 .. 55) + Amber Sinew Strands!
      for (let y = 41; y <= 55; y++) {
        const dyMid = Math.abs(y - 48);
        const reachZ = gz + 5 + Math.round(dyMid * 0.55);
        // Glowing amber muscle sinew filaments bridging shaft to floating gothic axe-plate!
        if (y % 2 === 1 && y >= 43 && y <= 53) {
          vol.box(gx, y, gz + 2, gx, y, gz + 4, (y % 4 === 1) ? amberGlow : molluskTissue, (y % 4 === 1) ? MAT_EMISSIVE : MAT_MATTE);
        }
        vol.box(gx, y, gz + 4, gx, y, reachZ, gothicSteel, MAT_METAL);
        vol.set(gx, y, reachZ + 1, edgeSteel, MAT_METAL);
      }

      // Rear articulated armor-piercing beak (-Z: gz - 5 .. gz - 1, y = 45 .. 50)
      for (let step = 1; step <= 5; step++) {
        const by = 49 - Math.floor(step * 0.6);
        vol.set(gx, by, gz - step, step >= 4 ? edgeSteel : gothicSteel, MAT_METAL);
        if (step <= 3) vol.set(gx, by + 1, gz - step, amberGlow, MAT_EMISSIVE);
      }
      break;
    }

    // 8) 无头骑士杜拉汉·守夜冥焰魔剑 (Dullahan Twilight Vigil Netherfire Spine-Blade)
    case 'dullahan_twilight_spine_blade': {
      gx = 16;
      gy = 13;
      gz = 14;
      const blackIron = 0x22262e;
      const spineSteel = 0x47505e;
      const lilyWhite = 0xf1f5f9;
      const lilyPetalShade = 0xcbd5e1;
      const netherFire = pickGlow(0x2dd4bf);

      // Skull-lanthorn black-iron pommel & dark leather grip
      vol.box(gx - 1, gy - 7, gz - 1, gx + 1, gy - 5, gz + 1, blackIron, MAT_METAL);
      vol.set(gx, gy - 6, gz, netherFire, MAT_EMISSIVE);
      for (let y = gy - 4; y <= gy + 3; y++) {
        vol.box(gx, y, gz - 1, gx, y, gz + 1, (y & 1) ? 0x181c22 : spineSteel, (y & 1) ? MAT_MATTE : MAT_METAL);
      }

      // Black-Iron & Blooming White-Lily Crossguard (黑铁白百合护手)
      vol.box(gx - 3, gy + 4, gz - 1, gx + 3, gy + 5, gz + 1, blackIron, MAT_METAL);
      for (const side of [-1, 1]) {
        // Sculpted 3-petal white lily blooming from each black-iron quillon
        vol.box(gx + side * 4, gy + 4, gz - 1, gx + side * 6, gy + 6, gz + 1, lilyPetalShade, MAT_MATTE);
        vol.set(gx + side * 7, gy + 6, gz, lilyWhite, MAT_MATTE);
        vol.set(gx + side * 5, gy + 7, gz + 1, lilyWhite, MAT_MATTE);
        vol.set(gx + side * 5, gy + 7, gz - 1, lilyWhite, MAT_MATTE);
        vol.set(gx + side * 5, gy + 5, gz, netherFire, MAT_EMISSIVE);
      }

      // Articulated spine-vertebrae dark blade wreathed in spectral cyan-teal netherfire (幽青冥火刃锋)
      for (let i = 1; i <= 40; i++) {
        const y = gy + 5 + i;
        const isVertebraNode = (i % 3 === 0 && i <= 34);
        vol.box(gx, y, gz, gx, y, gz, isVertebraNode ? blackIron : spineSteel, MAT_METAL);
        if (isVertebraNode) {
          vol.set(gx - 1, y, gz, spineSteel, MAT_METAL);
          vol.set(gx + 1, y, gz, spineSteel, MAT_METAL);
        }
        // Spectral cyan netherfire licks flaring along both edges
        if (i <= 38) {
          const flameSpan = (i % 4 === 1 && i <= 32) ? 3 : 2;
          vol.set(gx - 1, y, gz, netherFire, MAT_EMISSIVE);
          vol.set(gx + 1, y, gz, netherFire, MAT_EMISSIVE);
          if (i <= 34) {
            vol.set(gx - flameSpan, y, gz, (i & 1) ? netherFire : 0x38bdf8, MAT_EMISSIVE);
            vol.set(gx + flameSpan, y, gz, (i & 1) ? 0x38bdf8 : netherFire, MAT_EMISSIVE);
          }
        }
      }
      break;
    }

    // 9) 异界观星者·十九石齿轮刺剑 (Otherworld Stargazer 19-Jewel Astrolabe Rapier)
    case 'hoshino_astrolabe_rapier': {
      gx = 16;
      gy = 14;
      gz = 14;
      const brassBright = 0xd4a64a;
      const brassAged = 0x9a7230;
      const starSteel = 0xf1f5f9;
      const starRidge = 0x94a3b8;
      const rubyBearing = 0xe11d48;
      const astralJewel = pickGlow(0x38bdf8);

      // Brass counterweight pommel & navy-leather wire-wrapped duelist grip
      vol.box(gx - 1, gy - 6, gz - 1, gx + 1, gy - 5, gz + 1, brassBright, MAT_METAL);
      for (let y = gy - 4; y <= gy + 3; y++) {
        vol.set(gx, y, gz, (y & 1) ? 0x1e293b : brassAged, (y & 1) ? MAT_MATTE : MAT_METAL);
      }
      // Swept brass knuckle-bow protecting the right hand (+Z side, gy - 4 .. gy + 4)
      for (let y = gy - 4; y <= gy + 4; y++) {
        const bowZ = gz + 2 + Math.round(Math.sin(((y - (gy - 4)) / 8) * Math.PI) * 2);
        vol.set(gx, y, bowZ, brassBright, MAT_METAL);
      }

      // Brass Astrolabe & 19-Jewel Clockwork Gear Basket Hilt (黄铜星盘钟表齿轮篮式护手, gy + 4 .. gy + 8)
      for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -4; dz <= 4; dz++) {
          const r = Math.hypot(dx, dz);
          // Toothed outer gear wheel at gy + 4
          if (r >= 2.8 && r <= 4.3) {
            const isTooth = ((Math.abs(dx) + Math.abs(dz)) & 1) === 0;
            if (isTooth || r <= 3.6) {
              vol.set(gx + dx, gy + 4, gz + dz, isTooth ? brassBright : brassAged, MAT_METAL);
            }
          }
          // Tilted astrolabe meridian basket ring rising gy + 5 .. gy + 7
          if (Math.abs(r - 3.2) <= 0.65 && (dx === 0 || dz === 0 || Math.abs(dx) === Math.abs(dz))) {
            vol.set(gx + dx, gy + 5 + (Math.abs(dx) > 2 ? 1 : 0), gz + dz, brassBright, MAT_METAL);
          }
        }
      }
      // 19-Jewel ruby & astral sapphire bearings embedded in gear basket
      for (const [jx, jz, jCol] of [[-3, 0, rubyBearing], [3, 0, rubyBearing], [0, 3, astralJewel], [0, -3, astralJewel], [0, 0, astralJewel]]) {
        vol.set(gx + jx, gy + 5, gz + jz, jCol, MAT_EMISSIVE);
      }
      // Long S-curved quillons
      vol.box(gx - 6, gy + 4, gz, gx + 6, gy + 4, gz, brassBright, MAT_METAL);

      // Slender high-precision triangular star-steel rapier blade (细长星钢剑身, gy + 6 .. gy + 48)
      for (let i = 1; i <= 42; i++) {
        const y = gy + 6 + i;
        const isStarTick = (i <= 24 && i % 6 === 0);
        vol.set(gx, y, gz, isStarTick ? astralJewel : starSteel, isStarTick ? MAT_EMISSIVE : MAT_METAL);
        if (i <= 26) {
          vol.set(gx, y, gz - 1, starRidge, MAT_METAL);
        }
      }
      break;
    }

    // 10) 宝箱怪巨螯破甲重弩 (Golden-Mimic Hermit-Claw Siege Crossbow)
    case 'mimic_chitin_heavy_crossbow': {
      gx = 16;
      gy = 24;
      gz = 7;
      const chestOak = 0x5c3a21;
      const chestDark = 0x3b2415;
      const ironStrap = 0x2c323d;
      const goldLock = 0xd99b26;
      const crabChitinA = 0xa83226;
      const crabChitinB = 0x7f231a;
      const clawTooth = 0xe7dec8;
      const spatialGlow = pickGlow(0xc084fc);

      // Pistol grip descending to palm anchor (gx, gy - 5 .. gy + 1, gz) + golden lockplate trigger!
      vol.box(gx - 1, gy - 5, gz - 1, gx + 1, gy + 1, gz + 1, chestDark, MAT_MATTE);
      vol.set(gx, gy - 1, gz + 2, goldLock, MAT_METAL);

      // Heavy iron-banded treasure-chest oak stock extending forward along +Z (gz - 3 .. gz + 18, gy + 1 .. gy + 4)
      for (let z = gz - 3; z <= gz + 18; z++) {
        const isIronBand = (z - gz) % 5 === 0;
        vol.box(
          gx - 2,
          gy + 1,
          z,
          gx + 2,
          gy + 3,
          z,
          isIronBand ? ironStrap : (((z >> 1) & 1) ? chestOak : chestDark),
          isIronBand ? MAT_METAL : MAT_MATTE
        );
      }
      // Golden mimic keyhole crest & spatial core embedded in top of chest stock
      vol.box(gx - 2, gy + 4, gz + 4, gx + 2, gy + 4, gz + 8, goldLock, MAT_METAL);
      vol.set(gx, gy + 4, gz + 6, spatialGlow, MAT_EMISSIVE);

      // Twin curved crimson hermit-crab mimic chitin pincer bow-limbs (赤红寄居蟹甲壳弓臂) at front of stock (gz + 16)
      for (const side of [-1, 1]) {
        for (let span = 2; span <= 13; span++) {
          const limbX = gx + side * span;
          const curveZ = gz + 17 - Math.round((span * span) / 22);
          const thick = span <= 8 ? 2 : 1;
          const col = (span % 3 === 0) ? crabChitinB : crabChitinA;
          vol.box(limbX, gy + 2, curveZ, limbX, gy + 1 + thick, curveZ + 1, col, MAT_MATTE);
          // Serrated ivory pincer teeth along inner claw edge
          if (span >= 5 && span <= 11 && (span & 1) === 1) {
            vol.set(limbX, gy + 2, curveZ + 2, clawTooth, MAT_MATTE);
          }
        }
      }

      // Drawn sinew bowstring & loaded heavy steel armor-piercing siege bolt
      for (let dx = -12; dx <= 12; dx++) {
        const strZ = gz + 6 + Math.round((Math.abs(dx) / 12) * 4);
        vol.set(gx + dx, gy + 4, strZ, 0xd6cfc2, MAT_MATTE);
      }
      for (let z = gz + 6; z <= gz + 20; z++) {
        vol.set(gx, gy + 4, z, z >= gz + 18 ? 0xe2e8f0 : chestDark, z >= gz + 18 ? MAT_METAL : MAT_MATTE);
      }
      break;
    }

    // 11) 植物羊巴罗梅茨翠藤棘刃 (Barometz Fleece-Hilt Emerald Vine-Thorn Whip-Blade)
    case 'barometz_vine_thorn_whip_blade': {
      gx = 16;
      gy = 13;
      gz = 14;
      const woolCream = 0xeee8d8;
      const woolShade = 0xd6ccb8;
      const amberFruit = 0xe08e36;
      const vineGreen = 0x3f6e3e;
      const vineBright = 0x588f4e;
      const thornSteel = 0xdbe4ee;
      const roseBarb = 0x9f2b2b;

      // Fluffy white Barometz wool-fleece wrapped hilt & golden-fruit amber guard
      vol.box(gx - 1, gy - 6, gz - 1, gx + 1, gy - 5, gz + 1, amberFruit, MAT_MATTE);
      for (let y = gy - 4; y <= gy + 3; y++) {
        vol.box(gx - 1, y, gz - 1, gx + 1, y, gz + 1, ((y & 1) === 0) ? woolCream : woolShade, MAT_MATTE);
      }
      // Curled sheep-horn & golden orchard-fruit crossguard
      vol.box(gx - 4, gy + 4, gz - 1, gx + 4, gy + 5, gz + 1, vineGreen, MAT_MATTE);
      vol.box(gx - 1, gy + 4, gz - 1, gx + 1, gy + 6, gz + 1, pickGlow(amberFruit), MAT_EMISSIVE);
      vol.set(gx - 4, gy + 3, gz, woolCream, MAT_MATTE);
      vol.set(gx + 4, gy + 3, gz, woolCream, MAT_MATTE);

      // S-curving living emerald vine core linking 7 articulated razor steel whip-blade segments & crimson thorns
      for (let i = 1; i <= 43; i++) {
        const y = gy + 5 + i;
        const waveZ = gz + Math.round(Math.sin(i * 0.24) * 2.2);
        const waveX = gx + Math.round(Math.cos(i * 0.24) * 0.8);
        vol.box(waveX, y, waveZ, waveX, y, waveZ + 1, (i & 1) ? vineGreen : vineBright, MAT_MATTE);

        // 7 articulated silver-steel whip-blade fins + crimson rose-thorns
        const segPhase = i % 6;
        if (segPhase >= 1 && segPhase <= 4 && i <= 41) {
          vol.set(waveX, y, waveZ + 2, thornSteel, MAT_METAL);
          vol.set(waveX, y, waveZ - 1, thornSteel, MAT_METAL);
          if (segPhase === 2) {
            vol.set(waveX, y, waveZ + 3, roseBarb, MAT_MATTE);
            vol.set(waveX, y, waveZ - 2, roseBarb, MAT_MATTE);
          }
        }
      }
      break;
    }

    // 12) 静谧药师·安魂铜铃权杖 (Silent Apothecary Earmuff-Aegis & Soulbell Mace)
    case 'mandrake_resonance_earmuff_mace':
    default: {
      gx = 16;
      gy = 16;
      gz = 14;
      const ashShaft = 0x5c4028;
      const bronzeBell = 0xb88e44;
      const bronzeDark = 0x85642c;
      const earmuffIron = 0x475569;
      const woolPad = 0xdfd6c3;
      const sootheGlow = pickGlow(0x6ee7b7);

      // Ash-wood & bronze-collared apothecary scepter shaft (y = 6 .. 36)
      for (let y = 6; y <= 36; y++) {
        const isCollar = (y === 6 || y === 12 || y === 20 || y === 30 || y === 36);
        vol.box(gx, y, gz, gx + 1, y, gz + 1, isCollar ? bronzeBell : ashShaft, isCollar ? MAT_METAL : MAT_MATTE);
      }

      // Acoustic Earmuff-Arch Headband & Padded Sound-Damping Ear-Cup Wings (隔音耳罩式护翼, y = 37 .. 48)
      vol.box(gx - 6, 47, gz, gx + 7, 48, gz + 1, earmuffIron, MAT_METAL);
      for (const [sideX, padDir] of [[gx - 7, 1], [gx + 8, -1]]) {
        // Outer bronze-iron ear-cup dome + thick quilted wool inner acoustic cushion
        vol.box(sideX, 38, gz - 1, sideX, 46, gz + 2, earmuffIron, MAT_METAL);
        vol.box(sideX + padDir, 39, gz - 1, sideX + padDir, 45, gz + 2, woolPad, MAT_MATTE);
        vol.box(sideX, 41, gz, sideX, 43, gz + 1, bronzeBell, MAT_METAL);
      }
      // Supporting lower bronze crossbar connecting shaft to earmuff arch
      vol.box(gx - 6, 37, gz, gx + 7, 37, gz + 1, bronzeDark, MAT_METAL);

      // Suspended Hollow Runic Antique Bronze Soul-Bell inside Arch (安魂古铜铃, y = 39 .. 46)
      vol.box(gx, 45, gz, gx + 1, 46, gz + 1, bronzeDark, MAT_METAL);
      for (let by = 40; by <= 44; by++) {
        const r = by <= 41 ? 3 : 2;
        for (let dx = -r; dx <= r + 1; dx++) {
          for (let dz = -r; dz <= r + 1; dz++) {
            const onShell = dx === -r || dx === r + 1 || dz === -r || dz === r + 1 || by === 44;
            if (onShell) {
              vol.set(gx + dx, by, gz + dz, ((dx + by) & 1) ? bronzeBell : bronzeDark, MAT_METAL);
            }
          }
        }
      }
      // Glowing emerald-gold mandrake soothing clapper suspended at bell mouth (y = 39..41)
      vol.box(gx, 39, gz, gx + 1, 41, gz + 1, sootheGlow, MAT_EMISSIVE);
      break;
    }
  }

  return { vol, gx, gy, gz, defaultHandSlot, spinCoreSubVol, spinCorePivotVox };
}

/**
 * Builds the 3D micro-voxel mesh group (`0.032m` voxel size, 0 smooth low-poly primitives)
 * for any of the 12 V18 Signature Isekai & Delicious-in-Dungeon Weapons, with exact
 * Right-Hand / Left-Hand character palm grip anchor positioning and optional Turntable centering.
 */
export function buildIsekaiSignatureWeapon3D(weaponIdOrObj, options = {}) {
  const rawId =
    typeof weaponIdOrObj === 'string'
      ? weaponIdOrObj
      : (weaponIdOrObj?.blueprintId || weaponIdOrObj?.id || 'holy_sword_dawnlight_excalibur');
  if (V19_REALISTIC_ARMORY_BY_ID[rawId] || weaponIdOrObj?.isV19PracticalArmoryWeapon) {
    return buildV19RealisticWeapon3D(weaponIdOrObj, options);
  }
  const bp = ISEKAI_SIGNATURE_WEAPONS_BY_ID[rawId];
  if (!bp) {
    return buildV16LegendaryWeaponVoxelMesh3D(weaponIdOrObj, options);
  }

  const inlaidCoreSpec = resolveIsekaiMonsterCoreSpec(
    options.inlaidCoreId ||
      (typeof weaponIdOrObj === 'object' ? weaponIdOrObj?.inlaidMonsterCore : null)
  );
  const coreGlowHex = Number(options.coreGlowHex || inlaidCoreSpec?.socketGlowHex || 0);
  const cacheKey = `${bp.id}::glow_${coreGlowHex.toString(16)}::${options.pbrMaterial ? 'custom' : 'stratified'}`;

  let cached = V18_ISEKAI_WEAPON_GEOM_CACHE.get(cacheKey);
  if (!cached) {
    const sculpted = sculptSingleIsekaiWeaponVolume(bp.id, coreGlowHex);
    const vs = WEAPON_VOXEL_RESOLUTION_M;
    // Anchor originOffset directly at (gx, gy, gz) so local (0, 0, 0) IS the exact palm grip anchor!
    const gripOriginOffset = {
      x: -sculpted.gx * vs,
      y: -sculpted.gy * vs,
      z: -sculpted.gz * vs,
    };

    const builtMain = buildStratifiedWeaponVoxelGroup(sculpted.vol, vs, gripOriginOffset, options);

    let builtSpinner = null;
    let spinnerLocalPos = null;
    if (sculpted.spinCoreSubVol && sculpted.spinCorePivotVox) {
      const subOffset = { x: -4.5 * vs, y: -4.5 * vs, z: -4.5 * vs };
      builtSpinner = buildStratifiedWeaponVoxelGroup(sculpted.spinCoreSubVol, vs, subOffset, options);
      spinnerLocalPos = {
        x: (sculpted.spinCorePivotVox.x - sculpted.gx + 0.5) * vs,
        y: (sculpted.spinCorePivotVox.y - sculpted.gy + 0.5) * vs,
        z: (sculpted.spinCorePivotVox.z - sculpted.gz + 0.5) * vs,
      };
    }

    cached = {
      builtMain,
      builtSpinner,
      spinnerLocalPos,
      defaultHandSlot: sculpted.defaultHandSlot,
    };
    V18_ISEKAI_WEAPON_GEOM_CACHE.set(cacheKey, cached);
  }

  const requestedHandSlot = options.handSlot || options.handAnchor || cached.defaultHandSlot;
  const root = new THREE.Group();
  root.name = `IsekaiSignatureWeapon3D_${bp.id}`;

  const bodyClone = cached.builtMain.clone(true);
  bodyClone.name = `isekai_voxel_body_${bp.id}`;
  // Mirror across X cleanly when equipping a left-handed shield on right hand or a right-handed blade on left hand
  if (
    (requestedHandSlot === 'left' && cached.defaultHandSlot === 'right') ||
    (requestedHandSlot === 'right' && cached.defaultHandSlot === 'left')
  ) {
    bodyClone.scale.x = -1;
  }
  root.add(bodyClone);

  let spinnerClone = null;
  if (cached.builtSpinner && cached.spinnerLocalPos) {
    spinnerClone = cached.builtSpinner.clone(true);
    spinnerClone.name = 'isekai_slime_octahedral_core_spinner';
    spinnerClone.position.set(
      cached.spinnerLocalPos.x * bodyClone.scale.x,
      cached.spinnerLocalPos.y,
      cached.spinnerLocalPos.z
    );
    root.add(spinnerClone);
  }

  // Explicit Right-Hand & Left-Hand attachment anchor markers at palm origin (0, 0, 0)
  const rightGripAnchor = new THREE.Object3D();
  rightGripAnchor.name = 'right_hand_grip_anchor';
  rightGripAnchor.position.set(0, 0, 0);
  const leftGripAnchor = new THREE.Object3D();
  leftGripAnchor.name = 'left_hand_grip_anchor';
  leftGripAnchor.position.set(0, 0, 0);
  root.add(rightGripAnchor, leftGripAnchor);

  if (options.centerForTurntable) {
    root.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(bodyClone);
    if (!bb.isEmpty()) {
      const center = new THREE.Vector3();
      bb.getCenter(center);
      bodyClone.position.sub(center);
      if (spinnerClone) spinnerClone.position.sub(center);
    }
  }

  let triCount = 0;
  root.traverse((node) => {
    if (node.isMesh && node.geometry) {
      node.castShadow = true;
      node.receiveShadow = true;
      const idx = node.geometry.index;
      triCount += idx ? idx.count / 3 : (node.geometry.attributes.position?.count || 0) / 3;
    }
  });

  const updateWeaponAnim = (dt = 0.016) => {
    if (spinnerClone) {
      spinnerClone.rotation.y += dt * 1.45;
      spinnerClone.rotation.x = Math.sin(spinnerClone.rotation.y * 0.7) * 0.25;
    }
  };

  root.userData = {
    weaponId: bp.id,
    familyId: bp.familyId,
    nameZh: bp.nameZh,
    enName: bp.enName,
    rarity: bp.rarity,
    isIsekaiSignatureWeaponV18: true,
    voxelSizeM: WEAPON_VOXEL_RESOLUTION_M,
    triCount: Math.round(triCount),
    handSlot: requestedHandSlot,
    defaultHandSlot: cached.defaultHandSlot,
    inlaidCoreId: inlaidCoreSpec?.id || null,
    inlaidCoreRank: inlaidCoreSpec?.coreRank || null,
    gripAnchors: {
      activeHandSlot: requestedHandSlot,
      rightHandLocal: { x: 0, y: 0, z: 0 },
      leftHandLocal: { x: 0, y: 0, z: 0 },
    },
    animatedCore: spinnerClone,
    update: updateWeaponAnim,
  };
  root.update = updateWeaponAnim;

  return root;
}

/* ============================================================================
 * 6. V19 R2-08: 18 Realistic Cold Weapons, Ranged Bows/Slings, Shields &
 *    Expedition Offhands 3D Micro-Voxel Sculptor (`0.032m` Stepped Voxel,
 *    0 Smooth Primitives, Exact Palm Grip Anchor)
 * ========================================================================== */

const V19_REALISTIC_WEAPON_GEOM_CACHE = new Map();

function sculptSingleV19RealisticWeaponVolume(weaponId, coreGlowOverride = 0) {
  const sx = 32;
  const sy = 66;
  const sz = 28;
  const vol = new MicroVoxelVolume(sx, sy, sz);

  let gx = 16;
  let gy = 14;
  let gz = 14;
  let defaultHandSlot = 'right';

  const maybeCoreDot = (x, y, z) => {
    if (coreGlowOverride) {
      vol.set(x, y, z, coreGlowOverride, MAT_EMISSIVE);
    }
  };

  switch (weaponId) {
    // 1) 护手细刺剑 (Cup-Hilt Duelist Rapier)
    case 'duelist_rapier': {
      gx = 16;
      gy = 13;
      gz = 14;
      const steelBright = 0xe2e8f0;
      const steelMid = 0x94a3b8;
      const cupSteel = 0x64748b;
      const brassTrim = 0xb8893a;
      const leatherGrip = 0x2a211b;

      // Pear-shaped counterweight pommel & wire-wrapped leather grip
      vol.box(gx - 1, gy - 6, gz - 1, gx + 1, gy - 5, gz + 1, brassTrim, MAT_METAL);
      for (let y = gy - 4; y <= gy + 3; y++) {
        vol.set(gx, y, gz, (y & 1) ? leatherGrip : brassTrim, (y & 1) ? MAT_MATTE : MAT_METAL);
      }
      // Swept knuckle-bow protecting fingers (+Z)
      for (let y = gy - 4; y <= gy + 4; y++) {
        const zOff = gz + 2 + Math.round(Math.sin(((y - (gy - 4)) / 8) * Math.PI) * 2);
        vol.set(gx, y, zOff, cupSteel, MAT_METAL);
      }
      // Perforated Spanish cup-hilt bowl (gy + 4 .. gy + 7) + straight quillons
      vol.box(gx - 5, gy + 4, gz, gx + 5, gy + 4, gz, steelMid, MAT_METAL);
      for (let dy = 0; dy <= 3; dy++) {
        const rad = 3.4 - dy * 0.45;
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 4; dz++) {
            const r = Math.hypot(dx, dz);
            if (Math.abs(r - rad) <= 0.65) {
              const isRim = dy === 0;
              vol.set(gx + dx, gy + 4 + dy, gz + dz, isRim ? brassTrim : cupSteel, MAT_METAL);
            }
          }
        }
      }
      maybeCoreDot(gx, gy + 5, gz + 3);
      // Slender diamond-section rapier thrusting blade (gy + 7 .. gy + 49)
      for (let i = 1; i <= 42; i++) {
        const y = gy + 7 + i;
        vol.set(gx, y, gz, steelBright, MAT_METAL);
        if (i <= 24) vol.set(gx, y, gz - 1, steelMid, MAT_METAL);
      }
      break;
    }

    // 2) 水手新月弯刀 (Mariner Boarding Cutlass)
    case 'boarding_cutlass': {
      gx = 16;
      gy = 13;
      gz = 14;
      const bladeEdge = 0xdbe3ec;
      const bladeSpine = 0x475569;
      const brassGuard = 0xc28e3a;
      const brassDark = 0x8f6624;
      const gripWood = 0x3b2618;

      vol.box(gx - 1, gy - 5, gz - 1, gx + 1, gy - 4, gz + 1, brassDark, MAT_METAL);
      for (let y = gy - 3; y <= gy + 3; y++) {
        vol.box(gx, y, gz - 1, gx, y, gz, gripWood, MAT_MATTE);
      }
      // Half-basket naval brass handguard shell (+Z & sides)
      for (let y = gy - 4; y <= gy + 4; y++) {
        const bowZ = gz + 2 + Math.round(Math.sin(((y - (gy - 4)) / 8) * Math.PI) * 2);
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) <= 1 || y >= gy - 1) {
            vol.set(gx + dx, y, bowZ - (Math.abs(dx) === 2 ? 1 : 0), brassGuard, MAT_METAL);
          }
        }
      }
      vol.box(gx - 2, gy + 4, gz - 2, gx + 2, gy + 4, gz + 3, brassGuard, MAT_METAL);
      maybeCoreDot(gx, gy + 4, gz + 3);
      // Curved single-edged heavy-backed boarding blade curving gently toward +Z tip
      for (let i = 1; i <= 32; i++) {
        const y = gy + 4 + i;
        const curveZ = gz + Math.round(Math.pow(i / 32, 2.1) * 4.2);
        const widthZ = i <= 26 ? 3 : i <= 30 ? 2 : 1;
        for (let dz = 0; dz < widthZ; dz++) {
          const isCuttingEdge = dz === widthZ - 1;
          vol.set(gx, y, curveZ - 1 + dz, isCuttingEdge ? bladeEdge : bladeSpine, MAT_METAL);
        }
      }
      break;
    }

    // 3) 重装长柄战戟 (Infantry Steel Halberd)
    case 'steel_halberd': {
      gx = 16;
      gy = 20;
      gz = 14;
      const ashShaft = 0x5c3f26;
      const ashShade = 0x47301c;
      const ironBand = 0x3b434f;
      const steelPlate = 0x7c8796;
      const razorEdge = 0xdbe3ec;

      for (let y = 2; y <= 55; y++) {
        const isBand = y === 3 || y === 14 || y === 26 || y === 38 || y >= 43;
        vol.box(gx, y, gz, gx + 1, y, gz + 1, isBand ? ironBand : ((y & 1) ? ashShaft : ashShade), isBand ? MAT_METAL : MAT_MATTE);
      }
      // Top quadrangular thrusting pike spike (y = 55 .. 64)
      for (let y = 55; y <= 64; y++) {
        const w = y <= 59 ? 1 : 0;
        vol.box(gx, y, gz, gx + w, y, gz + w, y >= 60 ? razorEdge : steelPlate, MAT_METAL);
      }
      // Crescent axe blade (+Z: gz + 2 .. gz + 8, y = 43 .. 55)
      for (let y = 43; y <= 55; y++) {
        const dy = Math.abs(y - 49);
        const reach = gz + 5 + Math.round(dy * 0.45);
        vol.box(gx, y, gz + 2, gx, y, reach, steelPlate, MAT_METAL);
        vol.set(gx, y, reach + 1, razorEdge, MAT_METAL);
      }
      // Rear armor-hooking fluke (-Z: gz - 5 .. gz - 1)
      for (let s = 1; s <= 5; s++) {
        const hy = 50 - Math.floor(s * 0.6);
        vol.set(gx, hy, gz - s, s >= 4 ? razorEdge : steelPlate, MAT_METAL);
      }
      maybeCoreDot(gx, 49, gz + 2);
      break;
    }

    // 4) 铁刺链枷 (Three-Link Spiked Iron Flail)
    case 'spiked_flail': {
      gx = 16;
      gy = 15;
      gz = 14;
      const oakHaft = 0x543821;
      const gripLeather = 0x2f1f14;
      const darkIron = 0x323842;
      const spikeSteel = 0xcbd5e1;
      const brassCap = 0x8f6b34;

      // Reinforced oak handle (y = 6 .. 34)
      vol.box(gx, 5, gz, gx + 1, 6, gz + 1, brassCap, MAT_METAL);
      for (let y = 7; y <= 34; y++) {
        const isGrip = Math.abs(y - gy) <= 4;
        const isFerrules = y === 22 || y >= 32;
        vol.box(
          gx,
          y,
          gz,
          gx + 1,
          y,
          gz + 1,
          isFerrules ? darkIron : isGrip ? gripLeather : oakHaft,
          isFerrules ? MAT_METAL : MAT_MATTE
        );
      }
      // Swivel iron ring & 3 interlocking stepped chain links curving forward/down (gz + 2 .. gz + 7, y = 35 -> 27)
      const chainNodes = [
        [gx, 35, gz + 2],
        [gx, 34, gz + 4],
        [gx, 32, gz + 5],
        [gx, 30, gz + 6],
        [gx, 28, gz + 6]
      ];
      for (const [cx, cy, cz] of chainNodes) {
        vol.box(cx, cy, cz, cx + 1, cy + 1, cz + 1, darkIron, MAT_METAL);
      }
      // Heavy morningstar iron ball centered at (gx, 24, gz + 6) with stepped iron spikes
      const bx = gx;
      const by = 24;
      const bz = gz + 6;
      for (let dx = -3; dx <= 3; dx++) {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dz = -3; dz <= 3; dz++) {
            const d = Math.hypot(dx, dy, dz);
            if (d <= 2.7) {
              vol.set(bx + dx, by + dy, bz + dz, darkIron, MAT_METAL);
            }
          }
        }
      }
      for (const [sxOff, syOff, szOff] of [
        [4, 0, 0], [-4, 0, 0], [0, 4, 0], [0, -4, 0], [0, 0, 4], [0, 0, -4],
        [3, 2, 2], [-3, 2, 2], [3, -2, -2], [-3, -2, -2]
      ]) {
        vol.set(bx + sxOff, by + syOff, bz + szOff, spikeSteel, MAT_METAL);
      }
      maybeCoreDot(bx, by, bz + 3);
      break;
    }

    // 5) 双刃伐木战斧 (Woodsman Double-Bit Broadaxe)
    case 'woodsman_broadaxe': {
      gx = 16;
      gy = 17;
      gz = 14;
      const hickoryA = 0x6b472a;
      const hickoryB = 0x54361f;
      const axeBody = 0x47505e;
      const axeEdge = 0xdbe3ec;

      for (let y = 4; y <= 49; y++) {
        const curveZ = gz + (y < 14 ? Math.round((14 - y) * 0.15) : 0);
        vol.box(gx, y, curveZ, gx + 1, y, curveZ + 1, (y & 1) ? hickoryA : hickoryB, MAT_MATTE);
      }
      vol.box(gx, 40, gz, gx + 1, 49, gz + 1, axeBody, MAT_METAL);
      // Symmetric double-bit broad flaring axe blades (+Z and -Z, y = 38 .. 50)
      for (let y = 38; y <= 50; y++) {
        const flare = Math.round(Math.pow(Math.abs(y - 44) / 6, 1.6) * 2.5);
        const maxReach = 6 + flare;
        for (let s = 2; s <= maxReach; s++) {
          const isBevel = s >= maxReach - 1;
          vol.set(gx, y, gz + 1 + s, isBevel ? axeEdge : axeBody, MAT_METAL);
          vol.set(gx, y, gz - s, isBevel ? axeEdge : axeBody, MAT_METAL);
        }
      }
      maybeCoreDot(gx + 1, 44, gz);
      break;
    }

    // 6) 破甲鹤嘴锤 (Armor-Piercing Bec de Corbin)
    case 'bec_de_corbin': {
      gx = 16;
      gy = 19;
      gz = 14;
      const shaftOak = 0x4f3520;
      const strapIron = 0x323944;
      const headSteel = 0x737e8e;
      const beakPoint = 0xe2e8f0;
      const brassRivet = 0x9e7738;

      for (let y = 3; y <= 53; y++) {
        const isStrap = y >= 38 || y % 9 === 0;
        vol.box(gx, y, gz, gx + 1, y, gz + 1, isStrap ? strapIron : shaftOak, isStrap ? MAT_METAL : MAT_MATTE);
        if (y >= 38 && y % 3 === 0) vol.set(gx + 2, y, gz, brassRivet, MAT_METAL);
      }
      // Top diamond spike (y = 53 .. 61)
      for (let y = 53; y <= 61; y++) {
        vol.set(gx, y, gz, y >= 58 ? beakPoint : headSteel, MAT_METAL);
      }
      // Heavy curved crow's-beak armor-piercing pick (+Z: gz + 2 .. gz + 10)
      for (let s = 1; s <= 9; s++) {
        const py = 49 - Math.floor((s * s) / 18);
        const thick = s <= 5 ? 2 : 1;
        vol.box(gx, py, gz + 1 + s, gx, py + thick - 1, gz + 1 + s, s >= 7 ? beakPoint : headSteel, MAT_METAL);
      }
      // Rear 4-prong meat-tenderizer plate-crushing hammer block (-Z: gz - 5 .. gz - 1, y = 47 .. 51)
      vol.box(gx - 1, 47, gz - 4, gx + 1, 51, gz - 1, headSteel, MAT_METAL);
      for (const [px, py] of [[-1, 47], [1, 47], [-1, 51], [1, 51]]) {
        vol.set(gx + px, py, gz - 5, beakPoint, MAT_METAL);
      }
      maybeCoreDot(gx, 49, gz + 1);
      break;
    }

    // 7) 猎人分叉野猪矛 (Winged Boar-Hunting Spear)
    case 'boar_hunting_spear': {
      gx = 16;
      gy = 19;
      gz = 14;
      const ashPole = 0x694a2e;
      const cordWrap = 0x3e2c1c;
      const spearSteel = 0xcbd5e1;
      const ridgeSteel = 0x64748b;

      for (let y = 3; y <= 46; y++) {
        const isWrap = (y >= 15 && y <= 25) || (y >= 36 && y <= 43);
        vol.box(gx, y, gz, gx + 1, y, gz + 1, isWrap ? cordWrap : ashPole, MAT_MATTE);
      }
      // Crossed iron boar-stopping winged lugs at socket base (y = 46 .. 48)
      vol.box(gx - 5, 47, gz, gx + 6, 48, gz + 1, ridgeSteel, MAT_METAL);
      vol.set(gx - 5, 48, gz, spearSteel, MAT_METAL);
      vol.set(gx + 6, 48, gz, spearSteel, MAT_METAL);
      // Broad leaf-shaped boar spearhead (y = 49 .. 62)
      for (let i = 0; i <= 13; i++) {
        const y = 49 + i;
        const halfW = i <= 4 ? 2 : i <= 9 ? 1 : 0;
        for (let dx = -halfW; dx <= halfW; dx++) {
          vol.set(gx + dx, y, gz, dx === 0 ? ridgeSteel : spearSteel, MAT_METAL);
        }
      }
      maybeCoreDot(gx, 47, gz + 1);
      break;
    }

    // 8) 短柄投掷手斧 (Balanced Throwing Hatchet)
    case 'throwing_hatchet': {
      gx = 16;
      gy = 14;
      gz = 14;
      const ashHaft = 0x735133;
      const leatherCord = 0x3b2618;
      const axeIron = 0x525c6b;
      const brightBevel = 0xdbe3ec;

      // Balanced curved short throwing handle (y = 8 .. 30)
      for (let y = 8; y <= 30; y++) {
        const zShift = gz + (y <= 14 ? 1 : 0);
        const isGrip = y >= 11 && y <= 17;
        vol.box(gx, y, zShift, gx + 1, y, zShift + 1, isGrip ? leatherCord : ashHaft, MAT_MATTE);
      }
      // Compact bearded throwing hatchet head (y = 24 .. 31, +Z: gz + 1 .. gz + 7)
      vol.box(gx, 26, gz - 1, gx + 1, 30, gz + 2, axeIron, MAT_METAL);
      for (let y = 23; y <= 31; y++) {
        const reach = y <= 25 ? 6 : 7;
        const startZ = y <= 25 ? gz + 3 : gz + 2;
        for (let z = startZ; z <= reach + gz; z++) {
          const isEdge = z >= gz + reach - 1;
          vol.set(gx, y, z, isEdge ? brightBevel : axeIron, MAT_METAL);
        }
      }
      maybeCoreDot(gx, 28, gz + 2);
      break;
    }

    // 9) 橡木齐眉棍 (Iron-Shod Oak Quarterstaff)
    case 'oak_quarterstaff': {
      gx = 16;
      gy = 28;
      gz = 14;
      const oakLight = 0x7c5636;
      const oakDark = 0x614228;
      const hempGrip = 0x9e845c;
      const ironFerrule = 0x4b5563;
      const brassRing = 0x9c763c;

      for (let y = 3; y <= 61; y++) {
        const isEndCap = y <= 6 || y >= 58;
        const isBrassRing = y === 7 || y === 57;
        const isMidGrip = y >= 24 && y <= 33;
        const col = isEndCap
          ? ironFerrule
          : isBrassRing
            ? brassRing
            : isMidGrip
              ? hempGrip
              : ((y >> 1) & 1)
                ? oakLight
                : oakDark;
        const mat = isEndCap || isBrassRing ? MAT_METAL : MAT_MATTE;
        vol.box(gx, y, gz, gx + 1, y, gz + 1, col, mat);
      }
      maybeCoreDot(gx, 34, gz + 1);
      break;
    }

    // 10) 水手登船短剑 (Mariner Brass-Hilt Naval Dirk)
    case 'mariner_dirk': {
      gx = 16;
      gy = 14;
      gz = 14;
      const sharkGrip = 0x28303a;
      const brassHilt = 0xc29240;
      const dirkEdge = 0xe2e8f0;
      const dirkFuller = 0x64748b;

      vol.box(gx, gy - 4, gz, gx + 1, gy - 3, gz + 1, brassHilt, MAT_METAL);
      for (let y = gy - 2; y <= gy + 3; y++) {
        vol.set(gx, y, gz, sharkGrip, MAT_MATTE);
      }
      // S-curved short naval brass crossguard
      vol.box(gx - 3, gy + 4, gz, gx + 3, gy + 4, gz, brassHilt, MAT_METAL);
      vol.set(gx - 3, gy + 3, gz, brassHilt, MAT_METAL);
      vol.set(gx + 3, gy + 5, gz, brassHilt, MAT_METAL);
      maybeCoreDot(gx, gy + 4, gz + 1);
      // Straight double-edged naval dirk blade (gy + 5 .. gy + 24)
      for (let i = 1; i <= 19; i++) {
        const y = gy + 4 + i;
        if (i <= 13) {
          vol.set(gx - 1, y, gz, dirkEdge, MAT_METAL);
          vol.set(gx, y, gz, dirkFuller, MAT_METAL);
          vol.set(gx + 1, y, gz, dirkEdge, MAT_METAL);
        } else {
          vol.set(gx, y, gz, dirkEdge, MAT_METAL);
        }
      }
      break;
    }

    // 11) 轻便单手手弩 (Compact One-Handed Pistol Crossbow)
    case 'hand_crossbow': {
      gx = 16;
      gy = 22;
      gz = 9;
      const walnutStock = 0x5c3b23;
      const walnutDark = 0x422918;
      const springSteel = 0x94a3b8;
      const brassLock = 0xc4923e;
      const hempString = 0xd6cfc2;

      // Angled pistol grip at palm (gx, gy - 5 .. gy + 1, gz) + brass trigger lever
      for (let dy = -5; dy <= 1; dy++) {
        const zOff = gz - Math.floor(Math.max(0, -dy) * 0.35);
        vol.box(gx - 1, gy + dy, zOff, gx + 1, gy + dy, zOff + 1, walnutDark, MAT_MATTE);
      }
      vol.set(gx, gy - 1, gz + 2, brassLock, MAT_METAL);
      // Compact one-handed walnut tiller stock extending along +Z (gz - 1 .. gz + 13)
      vol.box(gx - 1, gy + 1, gz - 1, gx + 1, gy + 3, gz + 13, walnutStock, MAT_MATTE);
      vol.box(gx - 1, gy + 3, gz + 3, gx + 1, gy + 3, gz + 5, brassLock, MAT_METAL);
      // Tempered steel short prod bow-limbs at front (gz + 12)
      for (const side of [-1, 1]) {
        for (let s = 2; s <= 9; s++) {
          const lx = gx + side * s;
          const lz = gz + 12 - Math.round((s * s) / 20);
          vol.box(lx, gy + 2, lz, lx, gy + 3, lz, springSteel, MAT_METAL);
        }
      }
      // Cocked bowstring & short steel quarrel bolt
      for (let dx = -8; dx <= 8; dx++) {
        const szPos = gz + 4 + Math.round((Math.abs(dx) / 8) * 4);
        vol.set(gx + dx, gy + 4, szPos, hempString, MAT_MATTE);
      }
      for (let z = gz + 4; z <= gz + 16; z++) {
        vol.set(gx, gy + 4, z, z >= gz + 14 ? 0xe2e8f0 : walnutDark, z >= gz + 14 ? MAT_METAL : MAT_MATTE);
      }
      maybeCoreDot(gx, gy + 4, gz + 3);
      break;
    }

    // 12) 牧羊人皮革投石索 (Shepherd Braided-Leather Sling)
    case 'shepherd_sling': {
      gx = 16;
      gy = 32;
      gz = 14;
      const hempCordA = 0x9c7e54;
      const hempCordB = 0x7d623e;
      const pouchLeather = 0x593a22;
      const riverStone = 0x8b95a1;
      const stoneShade = 0x646e7a;

      // Finger-loop & wrist retention knot at palm origin (gx, gy, gz)
      vol.box(gx - 1, gy - 1, gz, gx + 1, gy + 1, gz + 1, pouchLeather, MAT_MATTE);
      // Twin braided hemp sling cords hanging down in an athletic ready loop (y = gy - 1 .. gy - 18)
      for (let step = 1; step <= 18; step++) {
        const y = gy - step;
        const spreadZ = Math.round(Math.sin((step / 18) * Math.PI) * 2.4);
        const col = (step & 1) ? hempCordA : hempCordB;
        vol.set(gx, y, gz - spreadZ, col, MAT_MATTE);
        vol.set(gx, y, gz + 1 + spreadZ, col, MAT_MATTE);
      }
      // Cupped leather stone-pouch at bottom of loop (y = gy - 21 .. gy - 18) cradling a smooth river stone!
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 3; dz++) {
          vol.set(gx + dx, gy - 20, gz + dz, pouchLeather, MAT_MATTE);
          if (Math.abs(dx) === 2 || dz === -2 || dz === 3) {
            vol.set(gx + dx, gy - 19, gz + dz, pouchLeather, MAT_MATTE);
          }
        }
      }
      // Heavy grey-blue river cobble seated inside leather pouch
      vol.box(gx - 1, gy - 19, gz - 1, gx + 1, gy - 17, gz + 2, riverStone, MAT_MATTE);
      vol.set(gx, gy - 17, gz, stoneShade, MAT_MATTE);
      maybeCoreDot(gx, gy, gz + 2);
      break;
    }

    // 13) 加固紫衫复合猎弓 (Reinforced Yew Composite Hunting Bow)
    case 'yew_hunting_bow': {
      defaultHandSlot = 'left';
      gx = 16;
      gy = 32;
      gz = 15;
      const yewSapwood = 0xc99b59;
      const yewHeartwood = 0x7c4826;
      const hornTip = 0x2b2522;
      const leatherRiser = 0x452b19;
      const linenString = 0xdfd8c8;

      // Two-tone yew wood limbs (heartwood belly + pale sapwood back) with horn nocks & recurve tips
      for (let dy = -22; dy <= 22; dy++) {
        const t = Math.abs(dy) / 22;
        const archZ = Math.round(gz + 1 - t * t * 6.5 + (t > 0.84 ? (t - 0.84) * 14 : 0));
        const isGrip = Math.abs(dy) <= 3;
        const isNock = t >= 0.88;
        if (isGrip) {
          vol.box(gx, gy + dy, gz - 1, gx + 1, gy + dy, gz + 1, leatherRiser, MAT_MATTE);
        } else if (isNock) {
          vol.box(gx, gy + dy, archZ, gx, gy + dy, archZ + 1, hornTip, MAT_MATTE);
        } else {
          vol.set(gx, gy + dy, archZ + 1, yewSapwood, MAT_MATTE);
          vol.set(gx, gy + dy, archZ, yewHeartwood, MAT_MATTE);
        }
      }
      // Taut waxed linen bowstring connecting upper & lower horn nocks
      const nockZ = Math.round(gz + 1 - 6.5 + 0.16 * 14);
      for (let dy = -21; dy <= 21; dy++) {
        vol.set(gx, gy + dy, nockZ - 1, linenString, MAT_MATTE);
      }
      maybeCoreDot(gx + 1, gy + 4, gz);
      break;
    }

    // 14) 包铁圆木盾 (Iron-Rimmed Oak Buckler)
    case 'iron_rimmed_buckler': {
      defaultHandSlot = 'left';
      gx = 16;
      gy = 32;
      gz = 11;
      const oakPlankA = 0x785230;
      const oakPlankB = 0x614125;
      const ironRim = 0x525c6a;
      const ironBoss = 0x94a3b8;
      const rivetSteel = 0xcbd5e1;
      const gripBar = 0x3b2617;

      // Inner shield grip bar at (gx, gy, gz)
      vol.box(gx - 1, gy - 3, gz, gx + 1, gy + 3, gz, gripBar, MAT_MATTE);
      vol.box(gx - 1, gy - 3, gz + 1, gx + 1, gy - 2, gz + 2, ironRim, MAT_METAL);
      vol.box(gx - 1, gy + 2, gz + 1, gx + 1, gy + 3, gz + 2, ironRim, MAT_METAL);

      // Stepped round oak buckler disc (radius 8.5 voxels) with iron rim & raised central iron boss
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -9; dy <= 9; dy++) {
          const r = Math.hypot(dx, dy);
          if (r <= 8.6) {
            if (r >= 7.1) {
              const isRivet = (Math.abs(dx) + Math.abs(dy)) % 4 === 0 && r <= 8.1;
              vol.box(gx + dx, gy + dy, gz + 2, gx + dx, gy + dy, gz + 3, isRivet ? rivetSteel : ironRim, MAT_METAL);
            } else if (r <= 2.8) {
              const domeZ = r <= 1.4 ? gz + 5 : gz + 4;
              vol.box(gx + dx, gy + dy, gz + 2, gx + dx, gy + dy, domeZ, ironBoss, MAT_METAL);
            } else {
              const plankCol = ((Math.floor((dx + 10) / 3)) & 1) ? oakPlankA : oakPlankB;
              vol.box(gx + dx, gy + dy, gz + 2, gx + dx, gy + dy, gz + 3, plankCol, MAT_MATTE);
            }
          }
        }
      }
      maybeCoreDot(gx, gy, gz + 5);
      break;
    }

    // 15) 重步兵塔盾 (Heavy Infantry Pavise Tower Shield)
    case 'pavise_tower_shield': {
      defaultHandSlot = 'left';
      gx = 16;
      gy = 32;
      gz = 10;
      const plateSteel = 0x5c6776;
      const plateDark = 0x3d4552;
      const brassBorder = 0xa37c3b;
      const woodBack = 0x4f3520;

      // Forearm leather straps & grip handle at (gx, gy, gz)
      vol.box(gx - 3, gy - 2, gz, gx + 3, gy + 2, gz, woodBack, MAT_MATTE);
      vol.box(gx - 3, gy - 2, gz + 1, gx - 2, gy + 2, gz + 2, plateDark, MAT_METAL);
      vol.box(gx + 2, gy - 2, gz + 1, gx + 3, gy + 2, gz + 2, plateDark, MAT_METAL);

      // Curved semi-cylindrical tall pavise shield body (width 17 vox, height 35 vox: gy - 17 .. gy + 17)
      for (let dy = -17; dy <= 17; dy++) {
        // Top viewing notch slot at dy >= 15 and |dx| <= 1
        for (let dx = -8; dx <= 8; dx++) {
          if (dy >= 15 && Math.abs(dx) <= 1) continue;
          const curveZ = gz + 4 - Math.round((dx * dx) / 26);
          const isBorder = Math.abs(dx) === 8 || dy === -17 || dy === 17;
          const isCentralRidge = Math.abs(dx) <= 1;
          vol.set(gx + dx, gy + dy, curveZ - 1, woodBack, MAT_MATTE);
          vol.set(
            gx + dx,
            gy + dy,
            curveZ,
            isBorder ? brassBorder : isCentralRidge ? 0x94a3b8 : ((dy % 7 === 0) ? plateDark : plateSteel),
            MAT_METAL
          );
          if (isCentralRidge) {
            vol.set(gx + dx, gy + dy, curveZ + 1, brassBorder, MAT_METAL);
          }
        }
      }
      // Ground-planting iron spike at bottom center
      vol.box(gx, gy - 20, gz + 3, gx, gy - 18, gz + 4, 0xcbd5e1, MAT_METAL);
      maybeCoreDot(gx, gy + 3, gz + 5);
      break;
    }

    // 16) 防风提灯副手 (Brass Storm-Proof Oil Lantern Offhand)
    case 'storm_oil_lantern': {
      defaultHandSlot = 'left';
      gx = 16;
      gy = 38;
      gz = 14;
      const brassBody = 0xc4923a;
      const brassShade = 0x8f6624;
      const ironCage = 0x2f353f;
      const flameCore = coreGlowOverride || 0xffe082;
      const flameOuter = coreGlowOverride || 0xff9f2e;

      // Top iron bail handle held right in character's left palm at (gx, gy, gz)
      vol.box(gx - 3, gy, gz, gx + 3, gy, gz, ironCage, MAT_METAL);
      for (let y = gy - 4; y <= gy - 1; y++) {
        vol.set(gx - 3, y, gz, ironCage, MAT_METAL);
        vol.set(gx + 3, y, gz, ironCage, MAT_METAL);
      }
      // Vented brass chimney hood (y = gy - 7 .. gy - 5)
      vol.box(gx - 2, gy - 5, gz - 2, gx + 2, gy - 5, gz + 2, brassShade, MAT_METAL);
      vol.box(gx - 4, gy - 7, gz - 4, gx + 4, gy - 6, gz + 4, brassBody, MAT_METAL);

      // 4 iron storm-guard corner pillars + warm glowing oil wick flame suspended inside (y = gy - 16 .. gy - 8)
      for (let y = gy - 16; y <= gy - 8; y++) {
        for (const cxOff of [-3, 3]) {
          for (const czOff of [-3, 3]) {
            vol.set(gx + cxOff, y, gz + czOff, ironCage, MAT_METAL);
          }
        }
        if (y === gy - 12) {
          for (let d = -3; d <= 3; d++) {
            vol.set(gx + d, y, gz - 3, ironCage, MAT_METAL);
            vol.set(gx + d, y, gz + 3, ironCage, MAT_METAL);
            vol.set(gx - 3, y, gz + d, ironCage, MAT_METAL);
            vol.set(gx + 3, y, gz + d, ironCage, MAT_METAL);
          }
        }
      }
      // Stepped emissive warm oil flame inside glass chamber
      vol.box(gx - 1, gy - 15, gz - 1, gx + 1, gy - 11, gz + 1, flameOuter, MAT_EMISSIVE);
      vol.box(gx, gy - 14, gz, gx, gy - 10, gz, flameCore, MAT_EMISSIVE);

      // Sealed brass oil reservoir base (y = gy - 19 .. gy - 17)
      vol.box(gx - 4, gy - 19, gz - 4, gx + 4, gy - 17, gz + 4, brassBody, MAT_METAL);
      vol.box(gx - 3, gy - 17, gz - 3, gx + 3, gy - 17, gz + 3, brassShade, MAT_METAL);
      break;
    }

    // 17) 探险火把副手 (Pitch-Pine Expedition Torch Offhand)
    case 'pitch_pine_torch': {
      defaultHandSlot = 'left';
      gx = 16;
      gy = 18;
      gz = 14;
      const pineShaft = 0x6e4e30;
      const pineDark = 0x523922;
      const ironCradle = 0x3f4652;
      const pitchBurlap = 0x261b14;
      const emberOrange = coreGlowOverride || 0xff6b1a;
      const flameGold = 0xffc857;

      // Tapered ash/pine wooden torch handle (y = 8 .. 32)
      for (let y = 8; y <= 32; y++) {
        vol.box(gx, y, gz, gx + 1, y, gz + 1, (y & 1) ? pineShaft : pineDark, MAT_MATTE);
      }
      // Crossed iron collar clamping the pitch-soaked burlap head (y = 32 .. 38)
      vol.box(gx - 1, 31, gz - 1, gx + 2, 32, gz + 2, ironCradle, MAT_METAL);
      vol.box(gx - 1, 33, gz - 1, gx + 2, 38, gz + 2, pitchBurlap, MAT_MATTE);
      vol.box(gx - 1, 36, gz - 1, gx + 2, 36, gz + 2, ironCradle, MAT_METAL);

      // Dancing stepped micro-voxel resin flame (y = 38 .. 47)
      vol.box(gx - 1, 38, gz - 1, gx + 2, 41, gz + 2, emberOrange, MAT_EMISSIVE);
      vol.box(gx, 39, gz, gx + 1, 44, gz + 1, flameGold, MAT_EMISSIVE);
      vol.set(gx, 45, gz + 1, emberOrange, MAT_EMISSIVE);
      vol.set(gx + 1, 46, gz, flameGold, MAT_EMISSIVE);
      vol.set(gx + 1, 47, gz, emberOrange, MAT_EMISSIVE);
      break;
    }

    // 18) 老渔夫精竹钓竿 (Old Angler Brass-Reel Bamboo Fishing Rod)
    case 'bamboo_angler_rod':
    default: {
      gx = 16;
      gy = 12;
      gz = 14;
      const hempGrip = 0x543b24;
      const bambooA = 0x8a9a4b;
      const bambooB = 0x72823c;
      const bambooNode = 0x56632c;
      const brassReel = 0xc99842;
      const silkLine = 0xe2e8f0;
      const floatRed = 0xd9483b;
      const floatWhite = 0xf8fafc;

      // Hemp-wrapped butt grip (y = 5 .. 16) + small side-mounted brass hand-crank reel at y = 14..16
      for (let y = 5; y <= 16; y++) {
        vol.box(gx, y, gz, gx + 1, y, gz + 1, hempGrip, MAT_MATTE);
      }
      vol.box(gx + 2, 14, gz, gx + 3, 16, gz + 2, brassReel, MAT_METAL);
      vol.set(gx + 4, 15, gz + 1, brassReel, MAT_METAL);

      // Segmented tapering seasoned bamboo rod arching gracefully forward (+Z) toward tip (y = 17 .. 61)
      let tipZ = gz;
      for (let y = 17; y <= 61; y++) {
        const t = (y - 17) / 44;
        const bendZ = gz + Math.round(t * t * 6.0);
        tipZ = bendZ;
        const isNode = (y - 17) % 8 === 0;
        const col = isNode ? bambooNode : ((y & 1) ? bambooA : bambooB);
        if (y <= 36) {
          vol.box(gx, y, bendZ, gx + 1, y, bendZ, col, MAT_MATTE);
        } else {
          vol.set(gx, y, bendZ, col, MAT_MATTE);
        }
        if (isNode && y >= 25) {
          vol.set(gx, y, bendZ + 1, brassReel, MAT_METAL);
        }
      }

      // Hanging fishing line from rod tip (y = 60 -> 45 at tipZ + 1) with red-and-white bobber float & steel hook
      for (let ly = 46; ly <= 60; ly++) {
        vol.set(gx, ly, tipZ + 1, silkLine, MAT_MATTE);
      }
      vol.set(gx, 52, tipZ + 1, floatWhite, MAT_MATTE);
      vol.set(gx, 51, tipZ + 1, floatRed, MAT_MATTE);
      vol.set(gx, 45, tipZ + 1, 0x94a3b8, MAT_METAL);
      vol.set(gx, 45, tipZ + 2, 0x94a3b8, MAT_METAL);
      vol.set(gx, 46, tipZ + 2, 0xcbd5e1, MAT_METAL);
      maybeCoreDot(gx + 2, 15, gz + 2);
      break;
    }
  }

  return { vol, gx, gy, gz, defaultHandSlot };
}

/**
 * Builds the 3D stepped micro-voxel mesh group (`0.032m` voxel resolution, 0 smooth primitives)
 * for any of the 18 V19 Realistic Armory Weapons, Shields & Offhand Gear.
 */
export function buildV19RealisticWeapon3D(weaponIdOrObj, options = {}) {
  const rawId =
    typeof weaponIdOrObj === 'string'
      ? weaponIdOrObj
      : (weaponIdOrObj?.blueprintId || weaponIdOrObj?.id || 'duelist_rapier');
  const bp = V19_REALISTIC_ARMORY_BY_ID[rawId];
  if (!bp) {
    return buildIsekaiSignatureWeapon3D(weaponIdOrObj, options);
  }

  const inlaidCoreSpec = resolveIsekaiMonsterCoreSpec(
    options.inlaidCoreId ||
      (typeof weaponIdOrObj === 'object' ? weaponIdOrObj?.inlaidMonsterCore : null)
  );
  const coreGlowHex = Number(options.coreGlowHex || inlaidCoreSpec?.socketGlowHex || 0);
  const cacheKey = `v19::${bp.id}::glow_${coreGlowHex.toString(16)}::${options.pbrMaterial ? 'custom' : 'stratified'}`;

  let cached = V19_REALISTIC_WEAPON_GEOM_CACHE.get(cacheKey);
  if (!cached) {
    const sculpted = sculptSingleV19RealisticWeaponVolume(bp.id, coreGlowHex);
    const vs = WEAPON_VOXEL_RESOLUTION_M;
    const gripOriginOffset = {
      x: -sculpted.gx * vs,
      y: -sculpted.gy * vs,
      z: -sculpted.gz * vs,
    };
    const builtMain = buildStratifiedWeaponVoxelGroup(sculpted.vol, vs, gripOriginOffset, options);
    cached = {
      builtMain,
      defaultHandSlot: sculpted.defaultHandSlot,
    };
    V19_REALISTIC_WEAPON_GEOM_CACHE.set(cacheKey, cached);
  }

  const requestedHandSlot = options.handSlot || options.handAnchor || cached.defaultHandSlot;
  const root = new THREE.Group();
  root.name = `V19RealisticWeapon3D_${bp.id}`;

  const bodyClone = cached.builtMain.clone(true);
  bodyClone.name = `v19_voxel_body_${bp.id}`;
  if (
    (requestedHandSlot === 'left' && cached.defaultHandSlot === 'right') ||
    (requestedHandSlot === 'right' && cached.defaultHandSlot === 'left')
  ) {
    bodyClone.scale.x = -1;
  }
  root.add(bodyClone);

  const rightGripAnchor = new THREE.Object3D();
  rightGripAnchor.name = 'right_hand_grip_anchor';
  rightGripAnchor.position.set(0, 0, 0);
  const leftGripAnchor = new THREE.Object3D();
  leftGripAnchor.name = 'left_hand_grip_anchor';
  leftGripAnchor.position.set(0, 0, 0);
  root.add(rightGripAnchor, leftGripAnchor);

  if (options.centerForTurntable) {
    root.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(bodyClone);
    if (!bb.isEmpty()) {
      const center = new THREE.Vector3();
      bb.getCenter(center);
      bodyClone.position.sub(center);
    }
  }

  let triCount = 0;
  root.traverse((node) => {
    if (node.isMesh && node.geometry) {
      node.castShadow = true;
      node.receiveShadow = true;
      const idx = node.geometry.index;
      triCount += idx ? idx.count / 3 : (node.geometry.attributes.position?.count || 0) / 3;
    }
  });

  root.userData = {
    weaponId: bp.id,
    familyId: bp.familyId,
    nameZh: bp.nameZh,
    enName: bp.enName,
    rarity: bp.rarity,
    isV19PracticalArmoryWeapon: true,
    lightRadiusMeters: bp.lightRadiusMeters || 0,
    doublesAsFishingRod: Boolean(bp.doublesAsFishingRod),
    voxelSizeM: WEAPON_VOXEL_RESOLUTION_M,
    triCount: Math.round(triCount),
    handSlot: requestedHandSlot,
    defaultHandSlot: cached.defaultHandSlot,
    inlaidCoreId: inlaidCoreSpec?.id || null,
    inlaidCoreRank: inlaidCoreSpec?.coreRank || null,
    gripAnchors: {
      activeHandSlot: requestedHandSlot,
      rightHandLocal: { x: 0, y: 0, z: 0 },
      leftHandLocal: { x: 0, y: 0, z: 0 },
    },
  };

  return root;
}

/**
 * Unified 3D stepped micro-voxel builder for all 91 registered weapons, bows, shields & offhands.
 */
export function buildAnyOf91WeaponVoxelMesh3D(weaponIdOrSpec, options = {}) {
  return buildV16LegendaryWeaponVoxelMesh3D(weaponIdOrSpec, options);
}

registerIsekaiSignatureWeaponSculptor(buildIsekaiSignatureWeapon3D);

export default V16WeaponryAndForgeWorkshop;
