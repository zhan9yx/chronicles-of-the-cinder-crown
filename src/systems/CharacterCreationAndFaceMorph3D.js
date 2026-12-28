/**
 * src/systems/CharacterCreationAndFaceMorph3D.js
 * 《烬冠之门》(Chronicles of the Cinder Crown) - V19 R4-01
 * Character Creation, 3D Micro-Voxel Face/Hair/Beast-Ear Sculptor,
 * D&D 5e Bounded 27-Point Ability Builder, Grounded Origins & Allegiance Factions,
 * and Low-Density Four-Step Studio UI Controller with Real-Time 360-Deg 3D Stage.
 *
 * Strict Architectural & Visual Invariants:
 * - 100% Stepped Greedy-Merged Micro-Voxel BufferGeometry (MicroVoxelVolume + buildGreedyVoxelGeometry).
 * - ZERO smooth primitives anywhere in meshes, plinths, or props.
 * - ZERO Unicode Emoji characters anywhere in code, strings, or comments.
 * - ZERO spaced middle-dot (' \u00b7 ') strings anywhere in code, strings, or comments.
 * - ZERO Gaussian glass filters.
 * - Strict D&D 5e ability bounds: 8 <= score <= 17 (including all racial/subrace bonuses).
 * - Low-density four-step split UI: central unobstructed 3D rotating stage + slim side rails,
 *   with every option card displaying a 3D voxel icon + 4-char title + <= 22-char single-line flavor.
 */

import * as THREE from 'three';
import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial
} from '../engine/VoxelMesherAndShaders.js';
import {
  EXPANDED_PLAYABLE_RACES,
  resolveCanonicalRaceId,
  resolveLegacyRaceAlias,
  resolveRaceAndSubrace
} from '../rules/expansions/PlayableRacesAndMorphs.js';
import {
  resolveTerm
} from '../i18n/index.js';
import {
  EXPANDED_CLASSES,
  EXPANDED_CLASS_LIST,
  buildExpandedClassCharacter
} from '../rules/expansions/ClassesSubclassesAndFeats.js';
import {
  renderVoxelIconImgHtml
} from '../ui/VoxelIsometricIconRenderer.js';
import {
  BODY_BUILD_IDS,
  validateBodyProfile,
  validateAppearanceMorph,
  validateCharacterRecord
} from '../contracts/validators.js';
import {
  OPTION3_FACE_STYLE_ID,
  OPTION3_VOXEL_PITCH_M,
  OPTION3_FACE_SHAPES_8,
  OPTION3_HAIRSTYLES_20,
  OPTION3_BEARDS_8,
  OPTION3_EYEBROWS_10,
  OPTION3_EYE_SHAPES_10,
  OPTION3_NOSES_8,
  OPTION3_MOUTHS_8,
  buildOption3HeadGrid,
  listOption3Presets
} from '../avatar/AppearanceComponents.js';
import {
  OPTION3_HAIR_COLORS_16,
  OPTION3_IRIS_COLORS_16,
  OPTION3_LIP_COLORS_12
} from '../avatar/AppearancePalette.js';
import {
  OPTION3_EXPRESSION_IDS_12,
  OPTION3_EXPRESSION_PRESETS_12
} from '../avatar/raceFacialExpressionData.js';

export const OPTION3_APPEARANCE_CATALOG = listOption3Presets();

/* ============================================================================
 * SECTION 1: COLOR & DETERMINISTIC SEED UTILITIES
 * ========================================================================== */

function clampNum(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return n < min ? min : n > max ? max : n;
}

function hexToInt(hexStr, fallback = 0xc8a882) {
  if (typeof hexStr === 'number' && Number.isFinite(hexStr)) {
    return hexStr & 0xffffff;
  }
  if (typeof hexStr !== 'string') return fallback;
  const clean = hexStr.trim().replace(/^#/, '');
  const parsed = Number.parseInt(clean, 16);
  return Number.isFinite(parsed) ? (parsed & 0xffffff) : fallback;
}

function shadeRgbInt(rgbInt, factor = 1.0) {
  const r = clampNum(Math.round(((rgbInt >> 16) & 0xff) * factor), 0, 255);
  const g = clampNum(Math.round(((rgbInt >> 8) & 0xff) * factor), 0, 255);
  const b = clampNum(Math.round((rgbInt & 0xff) * factor), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function mixRgbInt(rgbA, rgbB, t = 0.5) {
  const u = clampNum(t, 0, 1);
  const ar = (rgbA >> 16) & 0xff;
  const ag = (rgbA >> 8) & 0xff;
  const ab = rgbA & 0xff;
  const br = (rgbB >> 16) & 0xff;
  const bg = (rgbB >> 8) & 0xff;
  const bb = rgbB & 0xff;
  const r = clampNum(Math.round(ar + (br - ar) * u), 0, 255);
  const g = clampNum(Math.round(ag + (bg - ag) * u), 0, 255);
  const b = clampNum(Math.round(ab + (bb - ab) * u), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function createDeterministicRng(seedInput = 20261904) {
  let state = 0x9e3779b9;
  const str = String(seedInput ?? 'cinder_crown_v19');
  for (let i = 0; i < str.length; i++) {
    state ^= str.charCodeAt(i);
    state = Math.imul(state, 0x85ebca6b);
    state ^= state >>> 13;
  }
  if ((state >>> 0) === 0) state = 0x6d2b79f5;
  return function nextRand() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function escapeHtmlAttr(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ============================================================================
 * SECTION 2: APPEARANCE, MORPH & LINEAGE CATALOGS
 * (12 Faces, 20 Hairstyles, 16 Hair Colors, 12 Eyes, 12 Facial Marks,
 *  10 Skin Tones, 3 Body Builds, Height 0.88x ~ 1.14x)
 * ========================================================================== */

export const HEAD_VOXEL_SIZE_M = 0.022;
export const BODY_VOXEL_SIZE_M = 0.028;
export const PLINTH_VOXEL_SIZE_M = 0.036;

export const HEIGHT_SCALE_MIN = 0.88;
export const HEIGHT_SCALE_MAX = 1.14;
export const HEIGHT_SCALE_DEFAULT = 1.0;

export const FACE_JAW_SHAPES_12 = Object.freeze([
  Object.freeze({ id: 'face_01_balanced', titleZh: '端正清朗', halfW: 6, jawW: 5, chinLen: 1, cheekOut: 0, browDepth: 1, noseLen: 2 }),
  Object.freeze({ id: 'face_02_delicate', titleZh: '清秀窄颌', halfW: 5, jawW: 4, chinLen: 1, cheekOut: 0, browDepth: 0, noseLen: 2 }),
  Object.freeze({ id: 'face_03_resolute_square', titleZh: '刚毅方颌', halfW: 6, jawW: 6, chinLen: 1, cheekOut: 0, browDepth: 2, noseLen: 2 }),
  Object.freeze({ id: 'face_04_youthful_round', titleZh: '圆润少年', halfW: 6, jawW: 5, chinLen: 0, cheekOut: 1, browDepth: 0, noseLen: 1 }),
  Object.freeze({ id: 'face_05_high_cheek_ranger', titleZh: '高颧游侠', halfW: 6, jawW: 4, chinLen: 1, cheekOut: 1, browDepth: 1, noseLen: 2 }),
  Object.freeze({ id: 'face_06_weathered_angular', titleZh: '沧桑棱角', halfW: 6, jawW: 5, chinLen: 2, cheekOut: 1, browDepth: 2, noseLen: 3 }),
  Object.freeze({ id: 'face_07_noble_oval', titleZh: '雅致鹅蛋', halfW: 5, jawW: 4, chinLen: 2, cheekOut: 0, browDepth: 1, noseLen: 2 }),
  Object.freeze({ id: 'face_08_stern_warden', titleZh: '冷峻守卫', halfW: 6, jawW: 6, chinLen: 1, cheekOut: 1, browDepth: 2, noseLen: 2 }),
  Object.freeze({ id: 'face_09_gentle_scholar', titleZh: '温润书生', halfW: 5, jawW: 4, chinLen: 1, cheekOut: 0, browDepth: 0, noseLen: 1 }),
  Object.freeze({ id: 'face_10_broad_hearth', titleZh: '敦厚宽颜', halfW: 7, jawW: 6, chinLen: 1, cheekOut: 1, browDepth: 1, noseLen: 2 }),
  Object.freeze({ id: 'face_11_fey_tapered', titleZh: '灵秀尖颏', halfW: 5, jawW: 3, chinLen: 2, cheekOut: 0, browDepth: 0, noseLen: 2 }),
  Object.freeze({ id: 'face_12_fierce_vanguard', titleZh: '悍勇锋锐', halfW: 6, jawW: 5, chinLen: 2, cheekOut: 0, browDepth: 2, noseLen: 3 })
]);

export const HAIRSTYLES_20 = Object.freeze([
  Object.freeze({ id: 'hair_01_cropped_tidy', titleZh: '利落短发', archetype: 'cropped' }),
  Object.freeze({ id: 'hair_02_high_ponytail', titleZh: '飒爽马尾', archetype: 'high_ponytail' }),
  Object.freeze({ id: 'hair_03_twin_braids', titleZh: '双麻花辫', archetype: 'twin_braids' }),
  Object.freeze({ id: 'hair_04_elven_cascade', titleZh: '精灵披发', archetype: 'elven_cascade' }),
  Object.freeze({ id: 'hair_05_hairpin_topknot', titleZh: '挽髻发簪', archetype: 'hairpin_topknot' }),
  Object.freeze({ id: 'hair_06_wavy_ronin', titleZh: '微卷浪人', archetype: 'wavy_ronin' }),
  Object.freeze({ id: 'hair_07_twin_buns', titleZh: '双丸子头', archetype: 'twin_buns' }),
  Object.freeze({ id: 'hair_08_dwarven_warbraid', titleZh: '矮人编发', archetype: 'dwarven_warbraid' }),
  Object.freeze({ id: 'hair_09_mohawk_crest', titleZh: '莫霍克冠', archetype: 'mohawk_crest' }),
  Object.freeze({ id: 'hair_10_fringe_bob', titleZh: '刘海波波', archetype: 'fringe_bob' }),
  Object.freeze({ id: 'hair_11_single_bun', titleZh: '高盘发髻', archetype: 'single_bun' }),
  Object.freeze({ id: 'hair_12_parted_scholar', titleZh: '偏分书卷', archetype: 'parted_scholar' }),
  Object.freeze({ id: 'hair_13_swept_back_noble', titleZh: '背梳骑士', archetype: 'swept_back' }),
  Object.freeze({ id: 'hair_14_wild_wolf_shag', titleZh: '碎发狼尾', archetype: 'wolf_shag' }),
  Object.freeze({ id: 'hair_15_side_plait', titleZh: '侧肩单辫', archetype: 'side_plait' }),
  Object.freeze({ id: 'hair_16_half_up_crown', titleZh: '半束冠发', archetype: 'half_up' }),
  Object.freeze({ id: 'hair_17_curly_crop', titleZh: '蓬松卷短', archetype: 'curly_crop' }),
  Object.freeze({ id: 'hair_18_long_straight_hime', titleZh: '齐眉直发', archetype: 'hime_straight' }),
  Object.freeze({ id: 'hair_19_braided_halo', titleZh: '盘辫花冠', archetype: 'braided_halo' }),
  Object.freeze({ id: 'hair_20_shaved_monk', titleZh: '清修短茬', archetype: 'shaved_monk' })
]);

export const HAIR_COLORS_16 = Object.freeze([
  Object.freeze({ id: 'hair_col_01_raven', nameZh: '乌木墨黑', hex: '#201e24', highlightHex: '#383540' }),
  Object.freeze({ id: 'hair_col_02_chestnut', nameZh: '深栗暖褐', hex: '#4f3222', highlightHex: '#6e4731' }),
  Object.freeze({ id: 'hair_col_03_walnut', nameZh: '胡桃焦茶', hex: '#6c4932', highlightHex: '#8d6245' }),
  Object.freeze({ id: 'hair_col_04_wheat_gold', nameZh: '麦穗浅金', hex: '#d8b468', highlightHex: '#efd08a' }),
  Object.freeze({ id: 'hair_col_05_flaxen', nameZh: '亚麻淡金', hex: '#c8b68e', highlightHex: '#e0d0ab' }),
  Object.freeze({ id: 'hair_col_06_copper', nameZh: '赤铜红褐', hex: '#9c4428', highlightHex: '#bf5a39' }),
  Object.freeze({ id: 'hair_col_07_cinnabar', nameZh: '朱砂焰红', hex: '#b8362a', highlightHex: '#da5043' }),
  Object.freeze({ id: 'hair_col_08_moon_silver', nameZh: '月华银白', hex: '#d5dbe5', highlightHex: '#eef2f7' }),
  Object.freeze({ id: 'hair_col_09_wolf_ash', nameZh: '霜狼苍灰', hex: '#808894', highlightHex: '#a1aab7' }),
  Object.freeze({ id: 'hair_col_10_starleaf', nameZh: '星叶翠绿', hex: '#2f6d52', highlightHex: '#469070' }),
  Object.freeze({ id: 'hair_col_11_lapis', nameZh: '青金矿蓝', hex: '#2c4f86', highlightHex: '#426eb0' }),
  Object.freeze({ id: 'hair_col_12_amethyst', nameZh: '紫晶暮色', hex: '#5e437c', highlightHex: '#7d5ca1' }),
  Object.freeze({ id: 'hair_col_13_obsidian_indigo', nameZh: '玄铁靛黑', hex: '#1e2738', highlightHex: '#32405a' }),
  Object.freeze({ id: 'hair_col_14_honey_amber', nameZh: '琥珀蜜棕', hex: '#b77933', highlightHex: '#d89649' }),
  Object.freeze({ id: 'hair_col_15_snow_ivory', nameZh: '雪山象牙', hex: '#eae5da', highlightHex: '#faf7f0' }),
  Object.freeze({ id: 'hair_col_16_malachite', nameZh: '孔雀石青', hex: '#296b6d', highlightHex: '#3e8c8f' })
]);

export const EYE_STYLES_AND_COLORS_12 = Object.freeze([
  Object.freeze({ id: 'eye_01_dark_chestnut', titleZh: '深褐朗目', hex: '#4b2e1e', slant: 'balanced', emissive: false }),
  Object.freeze({ id: 'eye_02_amber_gold', titleZh: '琥珀金瞳', hex: '#d89b32', slant: 'upturned', emissive: false }),
  Object.freeze({ id: 'eye_03_forest_jade', titleZh: '森翠碧眸', hex: '#37885b', slant: 'upturned', emissive: false }),
  Object.freeze({ id: 'eye_04_sea_sapphire', titleZh: '海蓝清瞳', hex: '#3474b8', slant: 'balanced', emissive: false }),
  Object.freeze({ id: 'eye_05_silver_frost', titleZh: '霜银冷眸', hex: '#b9c6d6', slant: 'narrow', emissive: false }),
  Object.freeze({ id: 'eye_06_violet_star', titleZh: '紫晶星眸', hex: '#8456c4', slant: 'upturned', emissive: true }),
  Object.freeze({ id: 'eye_07_crimson_ember', titleZh: '余烬赤瞳', hex: '#c83a32', slant: 'narrow', emissive: true }),
  Object.freeze({ id: 'eye_08_hazel_olive', titleZh: '榛绿温眸', hex: '#788244', slant: 'gentle', emissive: false }),
  Object.freeze({ id: 'eye_09_obsidian_ink', titleZh: '玄墨深瞳', hex: '#1c2028', slant: 'balanced', emissive: false }),
  Object.freeze({ id: 'eye_10_turquoise_spring', titleZh: '泉青灵眸', hex: '#369c9e', slant: 'gentle', emissive: false }),
  Object.freeze({ id: 'eye_11_copper_sun', titleZh: '赤金烈眸', hex: '#c7682c', slant: 'narrow', emissive: false }),
  Object.freeze({ id: 'eye_12_moonlight_pearl', titleZh: '月白珠眸', hex: '#dfe7f2', slant: 'gentle', emissive: true })
]);

export const FACIAL_MARKS_AND_BEARDS_12 = Object.freeze([
  Object.freeze({ id: 'mark_01_clean', titleZh: '素净无饰', kind: 'none' }),
  Object.freeze({ id: 'mark_02_sun_freckles', titleZh: '鼻梁雀斑', kind: 'freckles' }),
  Object.freeze({ id: 'mark_03_beauty_mole', titleZh: '眼下泪痣', kind: 'beauty_mole' }),
  Object.freeze({ id: 'mark_04_brow_scar', titleZh: '左眉刀疤', kind: 'brow_scar' }),
  Object.freeze({ id: 'mark_05_bridge_scar', titleZh: '横鼻旧创', kind: 'bridge_scar' }),
  Object.freeze({ id: 'mark_06_stubble_jaw', titleZh: '青茬短须', kind: 'stubble' }),
  Object.freeze({ id: 'mark_07_trimmed_goatee', titleZh: '修整山羊', kind: 'goatee' }),
  Object.freeze({ id: 'mark_08_full_woodsman_beard', titleZh: '浓密络腮', kind: 'full_beard' }),
  Object.freeze({ id: 'mark_09_dwarven_twin_braid', titleZh: '双辫铜环', kind: 'dwarven_braid_beard' }),
  Object.freeze({ id: 'mark_10_steppe_war_paint', titleZh: '赭红战纹', kind: 'war_paint_red' }),
  Object.freeze({ id: 'mark_11_forest_woad_mark', titleZh: '翠林叶纹', kind: 'war_paint_green' }),
  Object.freeze({ id: 'mark_12_handlebar_mustache', titleZh: '翘八字胡', kind: 'mustache' })
]);

export const SKIN_TONES_10 = Object.freeze([
  Object.freeze({ id: 'skin_01_porcelain', nameZh: '瓷白暖肤', hex: '#f1d5c1' }),
  Object.freeze({ id: 'skin_02_ivory_peach', nameZh: '象牙浅杏', hex: '#e8c1a4' }),
  Object.freeze({ id: 'skin_03_warm_wheat', nameZh: '暖麦自然', hex: '#d6a47f' }),
  Object.freeze({ id: 'skin_04_sunlit_bronze', nameZh: '日晒古铜', hex: '#b57c54' }),
  Object.freeze({ id: 'skin_05_deep_chestnut', nameZh: '深栗棕肤', hex: '#7c4d33' }),
  Object.freeze({ id: 'skin_06_dwarven_granite', nameZh: '岩炉赭石', hex: '#c38a6d' }),
  Object.freeze({ id: 'skin_07_drow_slate', nameZh: '幽岩灰肤', hex: '#5a586e' }),
  Object.freeze({ id: 'skin_08_moon_alabaster', nameZh: '月精灵白', hex: '#e3e2ec' }),
  Object.freeze({ id: 'skin_09_dragon_brass', nameZh: '赤铜龙鳞', hex: '#9d4837' }),
  Object.freeze({ id: 'skin_10_orcish_moss', nameZh: '苍苔青褐', hex: '#7b8c63' })
]);

export const BODY_BUILDS_3 = Object.freeze([
  Object.freeze({ id: 'slender', titleZh: '纤细', torsoHalfW: 5, torsoDepth: 3, limbHalfW: 1, shoulderPad: 0 }),
  Object.freeze({ id: 'balanced', titleZh: '匀称', torsoHalfW: 6, torsoDepth: 4, limbHalfW: 2, shoulderPad: 1 }),
  Object.freeze({ id: 'sturdy', titleZh: '魁梧', torsoHalfW: 7, torsoDepth: 5, limbHalfW: 2, shoulderPad: 2 })
]);

/* ============================================================================
 * SECTION 3: PLAYABLE RACE, CLASS, 8 ORIGINS & 6 ALLEGIANCE FACTIONS METADATA
 * (Every single option card strictly guarantees:
 *  3D Voxel Icon + 4-Char Title + 1 Sentence <= 22 Chars)
 * ========================================================================== */

export const RACE_CARD_PRESENTATION = Object.freeze({
  human: Object.freeze({ titleZh: resolveTerm('race.human'), iconId: 'arm_travel_cloak_brooch', cardDescZh: '诸邦常见子民，六艺均衡适应百业。', baseHeightFactor: 1.0, lineageKind: 'humanoid' }),
  elf: Object.freeze({ titleZh: resolveTerm('race.elf'), iconId: 'wpn_longbow', cardDescZh: '长耳敏锐优雅，善弓术与自然秘法。', baseHeightFactor: 1.03, lineageKind: 'elven' }),
  dwarf: Object.freeze({ titleZh: resolveTerm('race.dwarf'), iconId: 'wpn_warhammer', cardDescZh: '体魄敦实坚韧，精于锻造与地下战阵。', baseHeightFactor: 0.84, lineageKind: 'dwarven' }),
  tiefling: Object.freeze({ titleZh: resolveTerm('race.tiefling'), iconId: 'hud_spell_fireball', cardDescZh: '额生弯角尾曳余烬，天生亲和焰咒。', baseHeightFactor: 1.0, lineageKind: 'horned_tailed' }),
  dragonborn: Object.freeze({ titleZh: resolveTerm('race.dragonborn'), iconId: 'arm_heraldic_iron_round_shield', cardDescZh: '披鳞戴角气魄威严，胸蕴龙息吐纳。', baseHeightFactor: 1.08, lineageKind: 'draconic' }),
  half_orc: Object.freeze({ titleZh: resolveTerm('race.half_orc'), iconId: 'wpn_battleaxe', cardDescZh: '筋骨雄健悍勇，重伤之际犹能死战。', baseHeightFactor: 1.06, lineageKind: 'orcish' }),
  halfling: Object.freeze({ titleZh: resolveTerm('race.halfling'), iconId: 'food_artisan_crusty_bread_loaf', cardDescZh: '身形小巧步履轻快，总有吉星眷顾。', baseHeightFactor: 0.76, lineageKind: 'smallfolk' }),
  gnome: Object.freeze({ titleZh: resolveTerm('race.gnome'), iconId: 'tool_silver_pocketwatch', cardDescZh: '心思奇巧敏慧，擅长发条机关秘术。', baseHeightFactor: 0.75, lineageKind: 'smallfolk_fey' }),
  half_elf: Object.freeze({ titleZh: resolveTerm('race.half_elf'), iconId: 'wpn_lute_instrument', cardDescZh: '兼得人类热忱与精灵清姿，善交游。', baseHeightFactor: 1.01, lineageKind: 'elven' }),
  githyanki: Object.freeze({ titleZh: resolveTerm('race.clifferry_folk'), iconId: 'wpn_greatsword', cardDescZh: '世居悬渡海崖，兼修念力身法与剑术。', baseHeightFactor: 1.02, lineageKind: 'elven' }),
  aasimar: Object.freeze({ titleZh: resolveTerm('race.lampborn'), iconId: 'hud_spell_divine_smite', cardDescZh: '眸映心灯微光，掌抚伤圣辉与光翼。', baseHeightFactor: 1.02, lineageKind: 'celestial' }),
  goliath: Object.freeze({ titleZh: resolveTerm('race.ridgeborn'), iconId: 'tool_iron_pickaxe', cardDescZh: '高山巨裔肩阔体伟，无畏严寒重负。', baseHeightFactor: 1.12, lineageKind: 'giantkin' }),
  beastkin_silverwolf_vanguard: Object.freeze({ titleZh: '霜原狼族', iconId: 'pet_hound_dog', cardDescZh: '银耳蓬尾嗅觉敏锐，疾奔猎袭如风。', baseHeightFactor: 1.04, lineageKind: 'beastkin_wolf' }),
  beastkin_ambercat_scout: Object.freeze({ titleZh: resolveTerm('race.catfolk'), iconId: 'pet_tabby_cat', cardDescZh: '绒耳轻尾夜视极佳，腾跃悄无声息。', baseHeightFactor: 0.97, lineageKind: 'beastkin_cat' }),
  half_elf_leyline_scholar: Object.freeze({ titleZh: '星叶半精灵', iconId: 'item_hexagram_mana_core', cardDescZh: '感应灵脉星辉，善于解析奥术符阵。', baseHeightFactor: 1.01, lineageKind: 'elven' }),
  hearth_dwarf_gourmet_smith: Object.freeze({ titleZh: '岩炉矮人', iconId: 'arm_adamantine_wok_shield', cardDescZh: '背负精钢铁锅，擅地热锻打与野炊。', baseHeightFactor: 0.85, lineageKind: 'dwarven' }),
  otherworld_star_traveler: Object.freeze({ titleZh: '星门旅人', iconId: 'tool_nautical_sextant', cardDescZh: '自古星门漂流至此，眼力敏锐通百语。', baseHeightFactor: 1.0, lineageKind: 'humanoid' })
});

export const CLASS_CARD_PRESENTATION = Object.freeze({
  fighter: Object.freeze({ titleZh: resolveTerm('class.fighter'), iconId: 'wpn_longsword', cardDescZh: '精通刀剑甲胄，阵前攻守稳若磐石。', recommendedBase27: { STR: 15, DEX: 13, CON: 14, INT: 8, WIS: 12, CHA: 10 } }),
  wizard: Object.freeze({ titleZh: resolveTerm('class.wizard'), iconId: 'wpn_archmage_staff', cardDescZh: '研习法典真言，以元素奥术制敌。', recommendedBase27: { STR: 8, DEX: 14, CON: 14, INT: 15, WIS: 12, CHA: 8 } }),
  ranger: Object.freeze({ titleZh: resolveTerm('class.ranger'), iconId: 'wpn_longbow', cardDescZh: '追踪猎迹百步穿杨，熟稔山林草木。', recommendedBase27: { STR: 12, DEX: 15, CON: 14, INT: 8, WIS: 14, CHA: 8 } }),
  cleric: Object.freeze({ titleZh: resolveTerm('class.cleric'), iconId: 'wpn_holy_censer_mace', cardDescZh: '奉持虔诚祷言，抚平伤痛驱散阴霾。', recommendedBase27: { STR: 14, DEX: 10, CON: 14, INT: 8, WIS: 15, CHA: 10 } }),
  rogue: Object.freeze({ titleZh: resolveTerm('class.rogue'), iconId: 'wpn_dagger_twin', cardDescZh: '潜行开锁身法轻敏，伺机一击制敌。', recommendedBase27: { STR: 8, DEX: 15, CON: 14, INT: 13, WIS: 12, CHA: 10 } }),
  warlock: Object.freeze({ titleZh: resolveTerm('class.warlock'), iconId: 'item_hexagram_mana_core', cardDescZh: '缔结烬渊古约，施展凌厉魔能爆矢。', recommendedBase27: { STR: 8, DEX: 14, CON: 14, INT: 10, WIS: 10, CHA: 15 } }),
  paladin: Object.freeze({ titleZh: resolveTerm('class.paladin'), iconId: 'arm_tower_kite_shield', cardDescZh: '披坚执锐立誓守义，剑锋附带至圣斩。', recommendedBase27: { STR: 15, DEX: 10, CON: 14, INT: 8, WIS: 10, CHA: 14 } }),
  barbarian: Object.freeze({ titleZh: resolveTerm('class.barbarian'), iconId: 'wpn_battleaxe', cardDescZh: '热血怒吼悍不畏死，重斧劈山裂石。', recommendedBase27: { STR: 15, DEX: 14, CON: 15, INT: 8, WIS: 10, CHA: 8 } }),
  bard: Object.freeze({ titleZh: resolveTerm('class.bard'), iconId: 'wpn_lute_instrument', cardDescZh: '拨弦咏唱鼓舞同伴，言辞机敏动人。', recommendedBase27: { STR: 8, DEX: 14, CON: 13, INT: 10, WIS: 10, CHA: 15 } }),
  druid: Object.freeze({ titleZh: resolveTerm('class.druid'), iconId: 'wpn_druid_living_staff', cardDescZh: '倾听四季风声，召藤蔓亦可化兽形。', recommendedBase27: { STR: 8, DEX: 14, CON: 14, INT: 10, WIS: 15, CHA: 10 } }),
  monk: Object.freeze({ titleZh: resolveTerm('class.monk'), iconId: 'wpn_quarterstaff', cardDescZh: '吐纳真气步若惊鸿，拳脚迅捷如电。', recommendedBase27: { STR: 10, DEX: 15, CON: 14, INT: 8, WIS: 15, CHA: 8 } }),
  sorcerer: Object.freeze({ titleZh: resolveTerm('class.sorcerer'), iconId: 'wpn_arcane_wand', cardDescZh: '血脉天生涌动魔力，随心塑法瞬发。', recommendedBase27: { STR: 8, DEX: 14, CON: 14, INT: 10, WIS: 10, CHA: 15 } })
});

export const ORIGIN_BACKGROUNDS_8 = Object.freeze([
  Object.freeze({
    id: 'origin_border_hunter',
    titleZh: '边村猎户',
    fullNameZh: '边村猎户',
    iconId: 'wpn_shortbow',
    cardDescZh: '熟谙山林兽径，随身携短弓与风干肉条。',
    startingGoldGp: 22,
    bonusSkills: Object.freeze(['survival', 'perception']),
    startingItems: Object.freeze(['粗麻猎装', '剥皮小刀', '捕兽麻绳', '捕宠肉干']),
    outfitAccentHex: '#5a6e43'
  }),
  Object.freeze({
    id: 'origin_smith_apprentice',
    titleZh: '铁匠学徒',
    fullNameZh: '铁匠铺学徒',
    iconId: 'tool_blacksmith_tongs_hammer',
    cardDescZh: '常年司炉锻打，自带修甲铁钳与耐火围裙。',
    startingGoldGp: 24,
    bonusSkills: Object.freeze(['athletics', 'history']),
    startingItems: Object.freeze(['厚革围裙', '锻铁火钳', '磨刀石块', '粗布衬衣']),
    outfitAccentHex: '#7d462b'
  }),
  Object.freeze({
    id: 'origin_south_sea_sailor',
    titleZh: '南洋水手',
    fullNameZh: '南洋水手',
    iconId: 'tool_brass_compass',
    cardDescZh: '惯看潮汐风向，行囊备有罗盘与缆绳钩。',
    startingGoldGp: 26,
    bonusSkills: Object.freeze(['athletics', 'perception']),
    startingItems: Object.freeze(['防潮海衫', '黄铜罗盘', '爪钩麻索', '盐渍鱼干']),
    outfitAccentHex: '#2f5d7c'
  }),
  Object.freeze({
    id: 'origin_fallen_scholar',
    titleZh: '落魄书生',
    fullNameZh: '落魄书生',
    iconId: 'wpn_grimoire_tome',
    cardDescZh: '饱读残卷古籍，仅余旧墨笔札与几枚银币。',
    startingGoldGp: 18,
    bonusSkills: Object.freeze(['arcana', 'history']),
    startingItems: Object.freeze(['洗白青衫', '手抄残卷', '火漆印卷', '羽毛墨笔']),
    outfitAccentHex: '#46586e'
  }),
  Object.freeze({
    id: 'origin_wandering_herbalist',
    titleZh: '游方草医',
    fullNameZh: '游方草医',
    iconId: 'tool_alchemy_mortar_pestle',
    cardDescZh: '识百草辨瘴毒，背负石臼药杵与止血绷带。',
    startingGoldGp: 25,
    bonusSkills: Object.freeze(['medicine', 'nature']),
    startingItems: Object.freeze(['采药布袍', '石臼药杵', '亚麻绷带', '月瓣草药']),
    outfitAccentHex: '#3f7257'
  }),
  Object.freeze({
    id: 'origin_street_urchin',
    titleZh: '市井孤儿',
    fullNameZh: '市井孤儿',
    iconId: 'tool_lockpick_piton_kit',
    cardDescZh: '混迹暗巷市集，藏着开锁细钩与防身短匕。',
    startingGoldGp: 15,
    bonusSkills: Object.freeze(['sleight_of_hand', 'stealth']),
    startingItems: Object.freeze(['补丁短褐', '开锁细针', '旧革短靴', '烤麦面包']),
    outfitAccentHex: '#594c43'
  }),
  Object.freeze({
    id: 'origin_woodland_scout',
    titleZh: '巡林斥候',
    fullNameZh: '巡林斥候',
    iconId: 'tool_brass_spyglass',
    cardDescZh: '善察远近烽烟，腰悬单筒望远镜与引火炬。',
    startingGoldGp: 28,
    bonusSkills: Object.freeze(['stealth', 'survival']),
    startingItems: Object.freeze(['灰绿斗篷', '黄铜单筒镜', '防风油灯', '野营布帐']),
    outfitAccentHex: '#4b6344'
  }),
  Object.freeze({
    id: 'origin_caravan_clerk',
    titleZh: '商队账房',
    fullNameZh: '商队账房',
    iconId: 'tool_merchant_balance_scales',
    cardDescZh: '精通算筹称量，携带黄铜天平与各地路引。',
    startingGoldGp: 42,
    bonusSkills: Object.freeze(['persuasion', 'insight']),
    startingItems: Object.freeze(['整洁绸衫', '黄铜天平', '银壳怀表', '零钱皮袋']),
    outfitAccentHex: '#826234'
  })
]);

export const STARTING_ALLEGIANCE_FACTIONS_6 = Object.freeze([
  Object.freeze({
    id: 'faction_dawncrown_realm',
    titleZh: resolveTerm('polity.kingdom_morningstar'),
    fullNameZh: resolveTerm('polity.kingdom_morningstar'),
    iconId: 'hud_crown_sovereign',
    cardDescZh: '起于水车峡谷王畿，随身披亚麻旅衫。',
    startingSettlementId: 'mill_gorge_outpost',
    startingSettlementZh: '水车峡谷哨站',
    spawnWorldPos: Object.freeze({ x: 0, y: 4.5, z: 12 }),
    regionalOutfitNameZh: '晨星亚麻旅衫',
    outfitPalette: Object.freeze({ tunicHex: '#8c3328', trimHex: '#d6ae5c', trousersHex: '#38343a', bootsHex: '#4a3222' }),
    _hiddenAffinitySeed: Object.freeze({ dawncrown_realm: 'warm_kinship', whitegull_port: 'cordial', unbound: 'neutral' })
  }),
  Object.freeze({
    id: 'faction_verdant_bough_pact',
    titleZh: resolveTerm('polity.concord_emerald_bough'),
    fullNameZh: resolveTerm('polity.concord_emerald_bough'),
    iconId: 'hud_spell_nature_vines',
    cardDescZh: '栖于古树幽林木寨，身穿轻便猎衣。',
    startingSettlementId: 'verdant_bough_glade',
    startingSettlementZh: '翠枝木寨',
    spawnWorldPos: Object.freeze({ x: -420, y: 8.2, z: -260 }),
    regionalOutfitNameZh: '林盟轻便猎衣',
    outfitPalette: Object.freeze({ tunicHex: '#2f6346', trimHex: '#b9c97a', trousersHex: '#3b3328', bootsHex: '#4f3b27' }),
    _hiddenAffinitySeed: Object.freeze({ verdant_bough_pact: 'warm_kinship', chile_steppe: 'cordial', bronze_anvil: 'reserved' })
  }),
  Object.freeze({
    id: 'faction_bronze_anvil_court',
    titleZh: resolveTerm('polity.commonwealth_copperanvil'),
    fullNameZh: resolveTerm('polity.commonwealth_copperanvil'),
    iconId: 'furn_blacksmith_iron_anvil',
    cardDescZh: '出自矿脉炉火山城，身穿厚呢工装。',
    startingSettlementId: 'bronze_anvil_hold',
    startingSettlementZh: '铜砧炉堡',
    spawnWorldPos: Object.freeze({ x: 460, y: 18.0, z: -390 }),
    regionalOutfitNameZh: '铜砧厚呢工装',
    outfitPalette: Object.freeze({ tunicHex: '#4d433d', trimHex: '#c98842', trousersHex: '#2c292b', bootsHex: '#3c2a1e' }),
    _hiddenAffinitySeed: Object.freeze({ bronze_anvil_court: 'warm_kinship', dawncrown_realm: 'cordial', verdant_bough_pact: 'reserved' })
  }),
  Object.freeze({
    id: 'faction_chile_steppe_khanate',
    titleZh: resolveTerm('polity.marches_ironthorn'),
    fullNameZh: resolveTerm('polity.marches_ironthorn'),
    iconId: 'furn_caravan_covered_wagon',
    cardDescZh: '驻守北境长风边塞，束翻毛皮领骑袍。',
    startingSettlementId: 'chile_golden_camp',
    startingSettlementZh: '铁棘边塞营地',
    spawnWorldPos: Object.freeze({ x: 520, y: 9.5, z: 240 }),
    regionalOutfitNameZh: '边塞皮领骑袍',
    outfitPalette: Object.freeze({ tunicHex: '#87572e', trimHex: '#dfd3bc', trousersHex: '#3d3126', bootsHex: '#4b311e' }),
    _hiddenAffinitySeed: Object.freeze({ chile_steppe_khanate: 'warm_kinship', unbound: 'cordial', dawncrown_realm: 'neutral' })
  }),
  Object.freeze({
    id: 'faction_whitegull_free_port',
    titleZh: '长湾船盟',
    fullNameZh: '长湾船盟',
    iconId: 'ship_lateen_sloop',
    cardDescZh: '起航长湾潮汐海港，身穿防风帆布褂。',
    startingSettlementId: 'whitegull_harbor',
    startingSettlementZh: '白鸥海港',
    spawnWorldPos: Object.freeze({ x: -340, y: 4.4, z: 620 }),
    regionalOutfitNameZh: '长湾帆布海褂',
    outfitPalette: Object.freeze({ tunicHex: '#285378', trimHex: '#e3dccb', trousersHex: '#333944', bootsHex: '#412f22' }),
    _hiddenAffinitySeed: Object.freeze({ whitegull_free_port: 'warm_kinship', dawncrown_realm: 'cordial', chile_steppe: 'cordial' })
  }),
  Object.freeze({
    id: 'faction_unbound_free_wanderer',
    titleZh: '自由行会',
    fullNameZh: '自由行会',
    iconId: 'hud_campfire_rest',
    cardDescZh: '不归属任何藩镇，披风尘斗篷独行。',
    startingSettlementId: 'mill_gorge_ferry_camp',
    startingSettlementZh: '水车峡谷渡口',
    spawnWorldPos: Object.freeze({ x: 18, y: 4.2, z: -24 }),
    regionalOutfitNameZh: '行旅粗呢短衣',
    outfitPalette: Object.freeze({ tunicHex: '#575248', trimHex: '#a89267', trousersHex: '#32302d', bootsHex: '#423022' }),
    _hiddenAffinitySeed: Object.freeze({ unbound_wanderers: 'warm_kinship', whitegull_free_port: 'cordial', dawncrown_realm: 'neutral' })
  })
]);

// Private WeakMap keeping hidden faction affinity seeds strictly non-numeric & out of UI text dumps
const _PRIVATE_CHARACTER_FACTION_RAPPORT = new WeakMap();

export function readInternalCharacterFactionSeed(characterObj) {
  return _PRIVATE_CHARACTER_FACTION_RAPPORT.get(characterObj) || null;
}

export const CANONICAL_BODY_BUILD_IDS = BODY_BUILD_IDS;

export const ORIGIN_STARTER_INVENTORY_CATALOG = Object.freeze({
  origin_border_hunter: Object.freeze([
    Object.freeze({ id: 'garment_coarse_linen_hunting_tunic', quantity: 1, metadata: Object.freeze({ labelZh: '粗麻猎装' }) }),
    Object.freeze({ id: 'tool_skinning_knife', quantity: 1, durability: 100, metadata: Object.freeze({ labelZh: '剥皮小刀' }) }),
    Object.freeze({ id: 'tool_snare_hemp_rope', quantity: 1, metadata: Object.freeze({ labelZh: '捕兽麻绳' }) }),
    Object.freeze({ id: 'item_dried_pet_bait_jerky', quantity: 3, metadata: Object.freeze({ labelZh: '捕宠肉干' }) })
  ]),
  origin_smith_apprentice: Object.freeze([
    Object.freeze({ id: 'garment_heavy_leather_smith_apron', quantity: 1, metadata: Object.freeze({ labelZh: '厚革围裙' }) }),
    Object.freeze({ id: 'tool_forging_iron_tongs', quantity: 1, durability: 100, metadata: Object.freeze({ labelZh: '锻铁火钳' }) }),
    Object.freeze({ id: 'tool_whetstone_block', quantity: 1, metadata: Object.freeze({ labelZh: '磨刀石块' }) }),
    Object.freeze({ id: 'garment_coarse_linen_undershirt', quantity: 1, metadata: Object.freeze({ labelZh: '粗布衬衣' }) })
  ]),
  origin_south_sea_sailor: Object.freeze([
    Object.freeze({ id: 'garment_sea_proof_shirt', quantity: 1, metadata: Object.freeze({ labelZh: '防潮海衫' }) }),
    Object.freeze({ id: 'tool_brass_compass', quantity: 1, metadata: Object.freeze({ labelZh: '黄铜罗盘' }) }),
    Object.freeze({ id: 'tool_grappling_hook_rope', quantity: 1, metadata: Object.freeze({ labelZh: '爪钩麻索' }) }),
    Object.freeze({ id: 'food_salted_dried_fish', quantity: 3, metadata: Object.freeze({ labelZh: '盐渍鱼干' }) })
  ]),
  origin_fallen_scholar: Object.freeze([
    Object.freeze({ id: 'garment_faded_scholar_robe', quantity: 1, metadata: Object.freeze({ labelZh: '洗白青衫' }) }),
    Object.freeze({ id: 'item_handcopied_scroll_fragment', quantity: 1, metadata: Object.freeze({ labelZh: '手抄残卷' }) }),
    Object.freeze({ id: 'item_wax_sealed_scroll', quantity: 2, metadata: Object.freeze({ labelZh: '火漆印卷' }) }),
    Object.freeze({ id: 'tool_quill_and_inkwell', quantity: 1, metadata: Object.freeze({ labelZh: '羽毛墨笔' }) })
  ]),
  origin_wandering_herbalist: Object.freeze([
    Object.freeze({ id: 'garment_herbalist_cloth_robe', quantity: 1, metadata: Object.freeze({ labelZh: '采药布袍' }) }),
    Object.freeze({ id: 'tool_stone_mortar_pestle', quantity: 1, metadata: Object.freeze({ labelZh: '石臼药杵' }) }),
    Object.freeze({ id: 'item_linen_bandage', quantity: 4, metadata: Object.freeze({ labelZh: '亚麻绷带' }) }),
    Object.freeze({ id: 'herb_moonpetal_leaf', quantity: 3, metadata: Object.freeze({ labelZh: '月瓣草药' }) })
  ]),
  origin_street_urchin: Object.freeze([
    Object.freeze({ id: 'garment_patched_short_tunic', quantity: 1, metadata: Object.freeze({ labelZh: '补丁短褐' }) }),
    Object.freeze({ id: 'tool_fine_lockpick_needles', quantity: 1, durability: 100, metadata: Object.freeze({ labelZh: '开锁细针' }) }),
    Object.freeze({ id: 'garment_worn_leather_boots', quantity: 1, metadata: Object.freeze({ labelZh: '旧革短靴' }) }),
    Object.freeze({ id: 'food_baked_wheat_loaf', quantity: 2, metadata: Object.freeze({ labelZh: '烤麦面包' }) })
  ]),
  origin_woodland_scout: Object.freeze([
    Object.freeze({ id: 'garment_ashgreen_scout_cloak', quantity: 1, metadata: Object.freeze({ labelZh: '灰绿斗篷' }) }),
    Object.freeze({ id: 'tool_brass_spyglass', quantity: 1, metadata: Object.freeze({ labelZh: '黄铜单筒镜' }) }),
    Object.freeze({ id: 'tool_windproof_oil_lantern', quantity: 1, metadata: Object.freeze({ labelZh: '防风油灯' }) }),
    Object.freeze({ id: 'tool_camp_canvas_tarp', quantity: 1, metadata: Object.freeze({ labelZh: '野营布帐' }) })
  ]),
  origin_caravan_clerk: Object.freeze([
    Object.freeze({ id: 'garment_neat_silk_shirt', quantity: 1, metadata: Object.freeze({ labelZh: '整洁绸衫' }) }),
    Object.freeze({ id: 'tool_brass_balance_scales', quantity: 1, metadata: Object.freeze({ labelZh: '黄铜天平' }) }),
    Object.freeze({ id: 'tool_silver_pocketwatch', quantity: 1, metadata: Object.freeze({ labelZh: '银壳怀表' }) }),
    Object.freeze({ id: 'item_coin_leather_pouch', quantity: 1, metadata: Object.freeze({ labelZh: '零钱皮袋' }) })
  ])
});

export const CLASS_STARTER_EQUIPMENT_CATALOG = Object.freeze({
  fighter: Object.freeze({ mainHand: 'wpn_iron_longsword', offHand: 'arm_iron_round_shield', ranged: null, armor: 'arm_chain_shirt_starter' }),
  wizard: Object.freeze({ mainHand: 'wpn_ashwood_quarterstaff', offHand: null, ranged: null, armor: null }),
  ranger: Object.freeze({ mainHand: 'wpn_hunting_shortsword', offHand: null, ranged: 'wpn_yew_hunting_shortbow', armor: 'arm_cured_leather_jerkin' }),
  cleric: Object.freeze({ mainHand: 'wpn_holy_censer_mace', offHand: 'arm_heraldic_iron_round_shield', ranged: null, armor: 'arm_scale_vest_starter' }),
  rogue: Object.freeze({ mainHand: 'wpn_dagger_twin', offHand: null, ranged: 'wpn_shortbow_starter', armor: 'arm_soft_leather_vest' }),
  warlock: Object.freeze({ mainHand: 'wpn_pact_dagger', offHand: 'item_hexagram_mana_core', ranged: null, armor: 'arm_soft_leather_vest' }),
  paladin: Object.freeze({ mainHand: 'wpn_iron_longsword', offHand: 'arm_tower_kite_shield', ranged: null, armor: 'arm_chain_shirt_starter' }),
  barbarian: Object.freeze({ mainHand: 'wpn_iron_battleaxe', offHand: null, ranged: null, armor: null }),
  bard: Object.freeze({ mainHand: 'wpn_rapier_starter', offHand: 'wpn_lute_instrument', ranged: null, armor: 'arm_soft_leather_vest' }),
  druid: Object.freeze({ mainHand: 'wpn_druid_living_staff', offHand: 'arm_wooden_buckler', ranged: null, armor: 'arm_cured_leather_jerkin' }),
  monk: Object.freeze({ mainHand: 'wpn_oak_quarterstaff', offHand: null, ranged: null, armor: null }),
  sorcerer: Object.freeze({ mainHand: 'wpn_arcane_wand', offHand: null, ranged: null, armor: null })
});

export function toCanonicalBodyBuildId(rawBuild, { strict = false } = {}) {
  if (typeof rawBuild === 'string') {
    const key = rawBuild.trim().toLowerCase();
    if (key === 'slender' || key === 'slim') return 'slender';
    if (key === 'balanced') return 'balanced';
    if (key === 'broad' || key === 'sturdy' || key === 'muscular') return 'broad';
  }
  return strict ? null : 'balanced';
}

export function toLegacySculptorBodyBuild(rawBuild) {
  const canonical = toCanonicalBodyBuildId(rawBuild, { strict: false });
  return canonical === 'broad' ? 'sturdy' : canonical;
}

export function computeAppearanceMorphHash(morphInput = {}) {
  const rf = morphInput.racialFeatures && typeof morphInput.racialFeatures === 'object'
    ? morphInput.racialFeatures
    : {};
  const payload = [
    String(morphInput.raceId || ''),
    String(morphInput.subraceId || ''),
    String(morphInput.faceShapeId || ''),
    String(morphInput.hairstyleId || ''),
    String(morphInput.hairColorId || ''),
    String(morphInput.eyeStyleId || ''),
    String(morphInput.facialMarkId || ''),
    String(morphInput.skinToneId || ''),
    String(morphInput.bodyBuildId || toCanonicalBodyBuildId(morphInput.bodyBuild)),
    Number(morphInput.heightScale ?? HEIGHT_SCALE_DEFAULT).toFixed(4),
    String(morphInput.earType || ''),
    String(morphInput.hornType || ''),
    String(morphInput.snoutType || ''),
    String(morphInput.beardType || ''),
    String(morphInput.auraType || ''),
    rf.elfEarAngle !== undefined ? Number(rf.elfEarAngle).toFixed(3) : '',
    rf.beastEarTuft !== undefined ? Number(rf.beastEarTuft).toFixed(3) : '',
    rf.tailFluffiness !== undefined ? Number(rf.tailFluffiness).toFixed(3) : '',
    rf.dwarfBeardRings !== undefined ? String(Math.round(Number(rf.dwarfBeardRings))) : '',
    rf.hornCrownStyle !== undefined ? String(Math.round(Number(rf.hornCrownStyle))) : ''
  ].join('|');

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i += 1) {
    const code = payload.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + ((i + 1) * 31);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${p1}${p2}`;
}

export function buildCanonicalBodyProfile({
  raceId = 'human',
  bodyBuildId = 'balanced',
  heightScale = HEIGHT_SCALE_DEFAULT
} = {}) {
  const cleanRaceId = String(raceId || '').trim() || 'human';
  const raceCard = RACE_CARD_PRESENTATION[cleanRaceId] || RACE_CARD_PRESENTATION.human;
  const canonicalBuild = toCanonicalBodyBuildId(bodyBuildId, { strict: false });
  const scale = clampNum(heightScale, HEIGHT_SCALE_MIN, HEIGHT_SCALE_MAX);
  const lineage = raceCard.lineageKind;

  const baseStatureM = 1.76 * raceCard.baseHeightFactor * scale;
  const buildShoulderMul = canonicalBuild === 'slender' ? 0.90 : canonicalBuild === 'broad' ? 1.15 : 1.0;
  const buildDepthMul = canonicalBuild === 'slender' ? 0.89 : canonicalBuild === 'broad' ? 1.16 : 1.0;
  const buildWaistMul = canonicalBuild === 'slender' ? 0.88 : canonicalBuild === 'broad' ? 1.18 : 1.0;
  const buildHipMul = canonicalBuild === 'slender' ? 0.92 : canonicalBuild === 'broad' ? 1.12 : 1.0;
  const lineageBroadMul = lineage === 'dwarven' ? 1.16 : lineage === 'giantkin' ? 1.12 : lineage === 'elven' ? 0.94 : 1.0;
  const headScaleBase = lineage === 'smallfolk' || lineage === 'smallfolk_fey'
    ? 1.12
    : lineage === 'dwarven'
      ? 1.06
      : lineage === 'elven'
        ? 0.97
        : lineage === 'giantkin'
          ? 0.95
          : 1.0;

  return {
    raceId: cleanRaceId,
    stature: Number(baseStatureM.toFixed(4)),
    shoulderWidth: Number((0.44 * raceCard.baseHeightFactor * scale * buildShoulderMul * lineageBroadMul).toFixed(4)),
    chestDepth: Number((0.24 * raceCard.baseHeightFactor * scale * buildDepthMul * lineageBroadMul).toFixed(4)),
    waistWidth: Number((0.31 * raceCard.baseHeightFactor * scale * buildWaistMul * lineageBroadMul).toFixed(4)),
    hipWidth: Number((0.35 * raceCard.baseHeightFactor * scale * buildHipMul * lineageBroadMul).toFixed(4)),
    armLength: Number((baseStatureM * 0.365).toFixed(4)),
    legLength: Number((baseStatureM * 0.485).toFixed(4)),
    headScale: Number(headScaleBase.toFixed(4)),
    footPlaneY: 0
  };
}

export function buildCanonicalAppearanceMorph(rawSpec = {}) {
  const face = findByIdOrFirst(FACE_JAW_SHAPES_12, rawSpec.faceShapeId);
  const hair = findByIdOrFirst(HAIRSTYLES_20, rawSpec.hairstyleId);
  const hairColor = findByIdOrFirst(HAIR_COLORS_16, rawSpec.hairColorId);
  const eye = findByIdOrFirst(EYE_STYLES_AND_COLORS_12, rawSpec.eyeStyleId);
  const mark = findByIdOrFirst(FACIAL_MARKS_AND_BEARDS_12, rawSpec.facialMarkId);
  const skin = findByIdOrFirst(SKIN_TONES_10, rawSpec.skinToneId);
  const bodyBuildId = toCanonicalBodyBuildId(rawSpec.bodyBuildId ?? rawSpec.bodyBuild, { strict: false });
  const heightScale = Number(
    clampNum(rawSpec.heightScale ?? HEIGHT_SCALE_DEFAULT, HEIGHT_SCALE_MIN, HEIGHT_SCALE_MAX).toFixed(4)
  );
  const rf = rawSpec.racialFeatures && typeof rawSpec.racialFeatures === 'object'
    ? {
        elfEarAngle: Number(clampNum(rawSpec.racialFeatures.elfEarAngle ?? 0, 0, 1).toFixed(3)),
        beastEarTuft: Number(clampNum(rawSpec.racialFeatures.beastEarTuft ?? 0, 0, 1).toFixed(3)),
        tailFluffiness: Number(clampNum(rawSpec.racialFeatures.tailFluffiness ?? 0, 0, 1).toFixed(3)),
        dwarfBeardRings: Math.round(clampNum(rawSpec.racialFeatures.dwarfBeardRings ?? 0, 0, 3)),
        hornCrownStyle: Math.round(clampNum(rawSpec.racialFeatures.hornCrownStyle ?? 0, 0, 3))
      }
    : null;

  let earType = typeof rawSpec.earType === 'string' && rawSpec.earType.trim() ? rawSpec.earType.trim() : undefined;
  if (!earType && rf) {
    if (rf.beastEarTuft > 0.08) {
      earType = rawSpec.lineageKind === 'beastkin_cat'
        ? `beastkin_cat_${rf.beastEarTuft.toFixed(2)}`
        : `beastkin_wolf_${rf.beastEarTuft.toFixed(2)}`;
    } else if (rf.elfEarAngle > 0.08) {
      earType = `elven_pointed_${rf.elfEarAngle.toFixed(2)}`;
    }
  }

  let hornType = typeof rawSpec.hornType === 'string' && rawSpec.hornType.trim() ? rawSpec.hornType.trim() : undefined;
  if (!hornType && rf && rf.hornCrownStyle > 0) {
    hornType = `horn_crown_style_${rf.hornCrownStyle}`;
  }

  let snoutType = typeof rawSpec.snoutType === 'string' && rawSpec.snoutType.trim() ? rawSpec.snoutType.trim() : undefined;
  if (!snoutType && rawSpec.lineageKind === 'draconic') {
    snoutType = 'draconic_scaled';
  }

  let beardType = typeof rawSpec.beardType === 'string' && rawSpec.beardType.trim() ? rawSpec.beardType.trim() : undefined;
  if (!beardType) {
    if (mark.kind && mark.kind.includes('beard')) {
      beardType = rf && rf.dwarfBeardRings > 0 ? `${mark.kind}_rings_${rf.dwarfBeardRings}` : mark.kind;
    } else if (rf && rf.dwarfBeardRings > 0) {
      beardType = `dwarven_clasps_${rf.dwarfBeardRings}`;
    }
  }

  let auraType = typeof rawSpec.auraType === 'string' && rawSpec.auraType.trim() ? rawSpec.auraType.trim() : undefined;
  if (!auraType && rawSpec.lineageKind === 'celestial') {
    auraType = 'celestial_halo_subtle';
  }

  const morphBase = {
    faceShapeId: face.id,
    hairstyleId: hair.id,
    hairColorId: hairColor.id,
    eyeStyleId: eye.id,
    facialMarkId: mark.id,
    skinToneId: skin.id,
    bodyBuildId,
    heightScale,
    ...(earType ? { earType } : {}),
    ...(hornType ? { hornType } : {}),
    ...(snoutType ? { snoutType } : {}),
    ...(beardType ? { beardType } : {}),
    ...(auraType ? { auraType } : {}),
    ...(rf ? { racialFeatures: rf } : {})
  };

  const morphHash = typeof rawSpec.morphHash === 'string' && rawSpec.morphHash.trim().length >= 8 && rawSpec._preserveExplicitMorphHash
    ? rawSpec.morphHash.trim()
    : computeAppearanceMorphHash({ ...morphBase, raceId: rawSpec.raceId, subraceId: rawSpec.subraceId });

  return {
    ...morphBase,
    morphHash
  };
}

export function buildStarterInventoryAndEquipment({
  classId = 'fighter',
  originId = 'origin_border_hunter',
  allegianceFactionId = 'faction_dawncrown_realm'
} = {}) {
  const originItems = ORIGIN_STARTER_INVENTORY_CATALOG[originId] || [];
  const faction = STARTING_ALLEGIANCE_FACTIONS_6.find((f) => f.id === allegianceFactionId) || STARTING_ALLEGIANCE_FACTIONS_6[0];
  const classGear = CLASS_STARTER_EQUIPMENT_CATALOG[classId] || CLASS_STARTER_EQUIPMENT_CATALOG.fighter;
  const regionalOutfitId = `outfit_${faction.id}`;

  const inventoryMap = new Map();
  const pushEntry = (entry) => {
    if (!entry || typeof entry.id !== 'string' || !entry.id.trim()) return;
    const existing = inventoryMap.get(entry.id);
    if (existing) {
      existing.quantity += Math.max(1, Math.floor(Number(entry.quantity) || 1));
      return;
    }
    const clean = {
      id: entry.id,
      quantity: Math.max(1, Math.floor(Number(entry.quantity) || 1))
    };
    if (Number.isFinite(entry.durability)) clean.durability = entry.durability;
    if (entry.metadata && typeof entry.metadata === 'object') {
      clean.metadata = { ...entry.metadata };
    }
    inventoryMap.set(entry.id, clean);
  };

  if (classGear.mainHand) pushEntry({ id: classGear.mainHand, quantity: 1, durability: 100 });
  if (classGear.offHand) pushEntry({ id: classGear.offHand, quantity: 1, durability: 100 });
  if (classGear.ranged) pushEntry({ id: classGear.ranged, quantity: 1, durability: 100 });
  if (classGear.armor) pushEntry({ id: classGear.armor, quantity: 1, durability: 100 });
  for (const item of originItems) {
    pushEntry(item);
  }
  pushEntry({
    id: regionalOutfitId,
    quantity: 1,
    metadata: { labelZh: faction.regionalOutfitNameZh, allegianceFactionId: faction.id }
  });

  const equipped = {
    mainHand: classGear.mainHand || null,
    offHand: classGear.offHand || null,
    ranged: classGear.ranged || null,
    armor: classGear.armor || null,
    upper_outfit: regionalOutfitId,
    lower_outfit: null,
    footwear_shoes: null
  };

  return {
    inventory: Array.from(inventoryMap.values()),
    equipped
  };
}

/* ============================================================================
 * SECTION 4: 3D MICRO-VOXEL FACE, HAIR, BEAST-EAR & BODY SCULPTOR ENGINE
 * (`CharacterFaceAndBodyMorphSculptor3D`)
 * ========================================================================== */

function findByIdOrFirst(list, id) {
  if (!Array.isArray(list) || list.length === 0) return null;
  const hit = list.find((entry) => entry.id === id);
  return hit || list[0];
}

function buildMeshGroupFromVolume(volume, voxelSizeM, originOffset, sharedMats, groupName) {
  const { geometry, emissiveGeometry, stats } = buildGreedyVoxelGeometry(volume, voxelSizeM, originOffset);
  const grp = new THREE.Group();
  grp.name = groupName;

  const solidMesh = new THREE.Mesh(geometry, sharedMats.pbrMaterial);
  solidMesh.name = `${groupName}_solid`;
  solidMesh.castShadow = true;
  solidMesh.receiveShadow = true;
  grp.add(solidMesh);

  if (emissiveGeometry && emissiveGeometry.attributes?.position?.count > 0) {
    const emMesh = new THREE.Mesh(emissiveGeometry, sharedMats.emissiveMaterial);
    emMesh.name = `${groupName}_emissive`;
    emMesh.castShadow = false;
    emMesh.receiveShadow = false;
    grp.add(emMesh);
  } else if (emissiveGeometry && typeof emissiveGeometry.dispose === 'function') {
    emissiveGeometry.dispose();
  }

  grp.userData.voxelStats = stats;
  return grp;
}

export class CharacterFaceAndBodyMorphSculptor3D {
  constructor(options = {}) {
    this.materials = {
      pbrMaterial: options.pbrMaterial || createVoxelPBRMaterial(),
      emissiveMaterial: options.emissiveMaterial || createVoxelEmissiveMaterial()
    };
    this.turntableYawRad = Number(options.initialYawRad) || 0.32;
    this.cameraMode = options.cameraMode === 'bust_closeup' ? 'bust_closeup' : 'full_body';
    this.activePreviewGroup = null;
    this._animElapsedSec = 0;
  }

  normalizeMorphSpec(rawSpec = {}) {
    const raceId = EXPANDED_PLAYABLE_RACES[rawSpec.raceId] ? rawSpec.raceId : 'human';
    const raceCard = RACE_CARD_PRESENTATION[raceId] || RACE_CARD_PRESENTATION.human;
    const face = findByIdOrFirst(FACE_JAW_SHAPES_12, rawSpec.faceShapeId);
    const hair = findByIdOrFirst(HAIRSTYLES_20, rawSpec.hairstyleId);
    const hairColor = findByIdOrFirst(HAIR_COLORS_16, rawSpec.hairColorId);
    const eye = findByIdOrFirst(EYE_STYLES_AND_COLORS_12, rawSpec.eyeStyleId);
    const mark = findByIdOrFirst(FACIAL_MARKS_AND_BEARDS_12, rawSpec.facialMarkId);
    const skin = findByIdOrFirst(SKIN_TONES_10, rawSpec.skinToneId);
    const resolvedSculptorBuild = toLegacySculptorBodyBuild(rawSpec.bodyBuild ?? rawSpec.bodyBuildId);
    const build = findByIdOrFirst(BODY_BUILDS_3, resolvedSculptorBuild);
    const bodyBuildId = toCanonicalBodyBuildId(rawSpec.bodyBuildId ?? build.id, { strict: false });
    const origin = findByIdOrFirst(ORIGIN_BACKGROUNDS_8, rawSpec.originId);
    const faction = findByIdOrFirst(STARTING_ALLEGIANCE_FACTIONS_6, rawSpec.factionId ?? rawSpec.allegianceFactionId);

    const lineage = raceCard.lineageKind;
    const rf = rawSpec.racialFeatures && typeof rawSpec.racialFeatures === 'object'
      ? rawSpec.racialFeatures
      : {};

    const defaultElfEar = lineage === 'elven' ? 0.72 : lineage === 'smallfolk_fey' ? 0.38 : 0.0;
    const defaultBeastEar = (lineage === 'beastkin_wolf' || lineage === 'beastkin_cat') ? 0.75 : 0.0;
    const defaultTailFluff = (lineage === 'beastkin_wolf' || lineage === 'beastkin_cat' || lineage === 'horned_tailed' || lineage === 'draconic') ? 0.7 : 0.0;
    const defaultBeardRings = lineage === 'dwarven' ? 2 : 0;
    const defaultHorns = lineage === 'horned_tailed' ? 2 : lineage === 'draconic' ? 1 : 0;

    const normalizedHeightScale = Number(
      clampNum(rawSpec.heightScale ?? HEIGHT_SCALE_DEFAULT, HEIGHT_SCALE_MIN, HEIGHT_SCALE_MAX).toFixed(4)
    );
    const normalizedRacialFeatures = {
      elfEarAngle: clampNum(rf.elfEarAngle ?? defaultElfEar, 0, 1),
      beastEarTuft: clampNum(rf.beastEarTuft ?? defaultBeastEar, 0, 1),
      tailFluffiness: clampNum(rf.tailFluffiness ?? defaultTailFluff, 0, 1),
      dwarfBeardRings: Math.round(clampNum(rf.dwarfBeardRings ?? defaultBeardRings, 0, 3)),
      hornCrownStyle: Math.round(clampNum(rf.hornCrownStyle ?? defaultHorns, 0, 3))
    };
    const morphHash = computeAppearanceMorphHash({
      raceId,
      subraceId: rawSpec.subraceId || null,
      faceShapeId: face.id,
      hairstyleId: hair.id,
      hairColorId: hairColor.id,
      eyeStyleId: eye.id,
      facialMarkId: mark.id,
      skinToneId: skin.id,
      bodyBuildId,
      heightScale: normalizedHeightScale,
      racialFeatures: normalizedRacialFeatures
    });

    return {
      raceId,
      subraceId: rawSpec.subraceId || null,
      lineageKind: lineage,
      baseHeightFactor: raceCard.baseHeightFactor,
      heightScale: normalizedHeightScale,
      bodyBuild: build.id,
      bodyBuildId,
      buildDef: build,
      faceShapeId: face.id,
      faceDef: face,
      hairstyleId: hair.id,
      hairDef: hair,
      hairColorId: hairColor.id,
      hairColorDef: hairColor,
      eyeStyleId: eye.id,
      eyeDef: eye,
      facialMarkId: mark.id,
      markDef: mark,
      skinToneId: skin.id,
      skinDef: skin,
      originId: origin.id,
      originDef: origin,
      factionId: faction.id,
      factionDef: faction,
      faceStyle: rawSpec.faceStyle === 'sculpted_c3' || rawSpec.faceStyle === 'planar_noir' ? rawSpec.faceStyle : OPTION3_FACE_STYLE_ID,
      option3FaceShapeId: OPTION3_FACE_SHAPES_8.some((p) => p.id === rawSpec.option3FaceShapeId) ? rawSpec.option3FaceShapeId : OPTION3_FACE_SHAPES_8[0].id,
      option3HairstyleId: OPTION3_HAIRSTYLES_20.some((p) => p.id === rawSpec.option3HairstyleId) ? rawSpec.option3HairstyleId : OPTION3_HAIRSTYLES_20[0].id,
      option3BeardId: OPTION3_BEARDS_8.some((p) => p.id === rawSpec.option3BeardId) ? rawSpec.option3BeardId : OPTION3_BEARDS_8[0].id,
      option3HairColorId: OPTION3_HAIR_COLORS_16.some((p) => p.id === rawSpec.option3HairColorId) ? rawSpec.option3HairColorId : OPTION3_HAIR_COLORS_16[0].id,
      option3EyebrowId: OPTION3_EYEBROWS_10.some((p) => p.id === rawSpec.option3EyebrowId) ? rawSpec.option3EyebrowId : OPTION3_EYEBROWS_10[0].id,
      option3EyeShapeId: OPTION3_EYE_SHAPES_10.some((p) => p.id === rawSpec.option3EyeShapeId) ? rawSpec.option3EyeShapeId : OPTION3_EYE_SHAPES_10[0].id,
      option3IrisColorId: OPTION3_IRIS_COLORS_16.some((p) => p.id === rawSpec.option3IrisColorId) ? rawSpec.option3IrisColorId : OPTION3_IRIS_COLORS_16[0].id,
      option3NoseStyleId: OPTION3_NOSES_8.some((p) => p.id === rawSpec.option3NoseStyleId) ? rawSpec.option3NoseStyleId : OPTION3_NOSES_8[0].id,
      option3MouthStyleId: OPTION3_MOUTHS_8.some((p) => p.id === rawSpec.option3MouthStyleId) ? rawSpec.option3MouthStyleId : OPTION3_MOUTHS_8[0].id,
      option3LipColorId: OPTION3_LIP_COLORS_12.some((p) => p.id === rawSpec.option3LipColorId) ? rawSpec.option3LipColorId : OPTION3_LIP_COLORS_12[0].id,
      expressionId: OPTION3_EXPRESSION_IDS_12.includes(rawSpec.expressionId) ? rawSpec.expressionId : 'neutral',
      blinkProgress: clampNum(rawSpec.blinkProgress ?? 0, 0, 1),
      morphHash,
      racialFeatures: normalizedRacialFeatures
    };
  }

  /**
   * Sculpts an Option-3 (1.25 cm / 16x20 skull, 4x3 Option-B eyes) THREE.Group head directly from
   * `AppearanceComponents.buildOption3HeadGrid` using stepped greedy-merged MicroVoxelVolume geometry.
   */
  buildOption3HeadGroup(normSpec) {
    const built = buildOption3HeadGrid({
      gender: normSpec.gender || 'male',
      faceShapeId: normSpec.option3FaceShapeId,
      hairstyleId: normSpec.option3HairstyleId,
      beardId: normSpec.option3BeardId,
      hairColorId: normSpec.option3HairColorId,
      eyebrowId: normSpec.option3EyebrowId,
      eyeShapeId: normSpec.option3EyeShapeId,
      irisColorId: normSpec.option3IrisColorId,
      noseStyleId: normSpec.option3NoseStyleId,
      mouthStyleId: normSpec.option3MouthStyleId,
      lipColorId: normSpec.option3LipColorId,
      expressionId: normSpec.expressionId,
      blinkProgress: normSpec.blinkProgress,
      skinToneHex: normSpec.skinDef?.hex,
      elvenEars: normSpec.lineageKind === 'elven',
    });
    const grid = built.grid;
    const vol = new MicroVoxelVolume(grid.dimX, grid.dimY, grid.dimZ);
    for (let y = 0; y < grid.dimY; y += 1) {
      for (let z = 0; z < grid.dimZ; z += 1) {
        for (let x = 0; x < grid.dimX; x += 1) {
          const packed = grid.get(x, y, z);
          if (packed === 0) continue;
          const matId = (packed >>> 24) & 0xff;
          const rgb = packed & 0xffffff;
          const matKey = grid.materialKeys[matId - 1] || 'skin_living';
          const vMat = matKey === 'emissive_lamp' ? MAT_EMISSIVE : (matKey === 'brass_metal' || matKey === 'forged_metal' ? MAT_METAL : MAT_MATTE);
          vol.set(x, y, z, rgb, vMat);
        }
      }
    }
    const [px, py, pz] = built.pivot;
    const offset = {
      x: -px * OPTION3_VOXEL_PITCH_M,
      y: -py * OPTION3_VOXEL_PITCH_M,
      z: -pz * OPTION3_VOXEL_PITCH_M,
    };
    const grp = buildMeshGroupFromVolume(vol, OPTION3_VOXEL_PITCH_M, offset, this.materials, 'cc_option3_head_and_face');
    grp.userData.option3Resolved = built.resolved;
    return grp;
  }

  /**
   * Sculpts the stepped micro-voxel turntable plinth (stone base + brass ring + cardinal notch).
   */
  buildTurntablePlinthGroup() {
    const sx = 32;
    const sy = 5;
    const sz = 32;
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const cx = 15.5;
    const cz = 15.5;
    const slateDark = 0x23262e;
    const slateMid = 0x323744;
    const brassRim = 0xc59b4f;
    const amberPip = 0xf2c66d;

    for (let y = 0; y < 4; y++) {
      const rad = 14.2 - y * 0.85;
      for (let z = 0; z < sz; z++) {
        for (let x = 0; x < sx; x++) {
          const dx = Math.abs(x - cx);
          const dz = Math.abs(z - cz);
          // Octagonal stepped stone plinth
          const octDist = Math.max(dx, dz, (dx + dz) * 0.72);
          if (octDist <= rad) {
            const isRim = octDist >= rad - 1.15 && (y === 1 || y === 3);
            if (isRim) {
              vol.set(x, y, z, brassRim, MAT_METAL);
            } else {
              const checker = ((x >> 1) + (z >> 1) + y) & 1;
              vol.set(x, y, z, checker ? slateMid : slateDark, MAT_MATTE);
            }
          }
        }
      }
    }
    // Forward direction brass arrow marker at +Z front edge
    vol.box(15, 3, 26, 16, 4, 28, amberPip, MAT_METAL);

    const offset = {
      x: -sx * 0.5 * PLINTH_VOXEL_SIZE_M,
      y: 0,
      z: -sz * 0.5 * PLINTH_VOXEL_SIZE_M
    };
    return buildMeshGroupFromVolume(vol, PLINTH_VOXEL_SIZE_M, offset, this.materials, 'cc_turntable_plinth');
  }

  /**
   * Sculpts the detailed head, jaw, nose, eyes, facial marks/beards, 20 hairstyles,
   * elven ears, beastkin wolf/cat ear tufts, dwarven bronze clasps & dragon/tiefling horns.
   * Supports `options.hatClearanceProfile` so covering hats tuck upper-crown buns/topknots
   * neatly into low nape chignons and route beast ears & draconic/tiefling horns through
   * lateral under-brim pass-through slots with zero top-dome protrusion.
   */
  buildHeadAndFaceGroup(normSpec, options = {}) {
    const hatProfile = options?.hatClearanceProfile || null;
    const hasCoveringHat = Boolean(
      hatProfile &&
      hatProfile.hasCoveringHat &&
      hatProfile.hatSilhouette !== 'coronet_circlet' &&
      hatProfile.hatSilhouette !== 'none'
    );
    const hatSilhouette = String(hatProfile?.hatSilhouette || 'none');
    const sx = 34;
    const sy = 36;
    const sz = 34;
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const cx = 17;
    const cz = 16;

    const face = normSpec.faceDef;
    const skinBase = hexToInt(normSpec.skinDef.hex, 0xd6a47f);
    const skinShadow = shadeRgbInt(skinBase, 0.84);
    const skinHighlight = shadeRgbInt(skinBase, 1.08);
    const lipCol = mixRgbInt(skinShadow, 0x9e4c46, 0.42);

    const hairMain = hexToInt(normSpec.hairColorDef.hex, 0x3b2a1e);
    const hairHi = hexToInt(normSpec.hairColorDef.highlightHex, shadeRgbInt(hairMain, 1.2));
    const hairDark = shadeRgbInt(hairMain, 0.76);
    const brassMetal = 0xd6aa58;
    const jadePin = 0x56b886;

    // 1. Neck column (y = 3..6)
    vol.box(cx - 2, 3, cz - 2, cx + 2, 6, cz + 1, skinShadow, MAT_MATTE);

    // 2. Sculpted Jaw, Chin, Cheekbones & Cranium (y = 6..21)
    const chinDrop = face.chinLen;
    const jawStart = 7 - Math.min(1, chinDrop);
    const halfW = face.halfW;
    const jawW = face.jawW;
    const frontZ = cz + 5;
    const backZ = cz - 5;

    // Chin & lower jaw (y = jawStart..10)
    for (let y = jawStart; y <= 10; y++) {
      const t = (y - jawStart) / Math.max(1, 10 - jawStart);
      const curW = Math.round(Math.max(2, jawW - (1 - t) * (2 - Math.min(1, face.cheekOut))));
      const zFrontRow = y === jawStart && chinDrop >= 2 ? frontZ + 1 : frontZ;
      vol.box(cx - curW, y, backZ + 1, cx + curW, y, zFrontRow, y < 8 ? skinShadow : skinBase, MAT_MATTE);
    }

    // Mid-face & cheekbones (y = 11..15)
    const midW = halfW + face.cheekOut;
    vol.box(cx - halfW, 11, backZ, cx + halfW, 15, frontZ, skinBase, MAT_MATTE);
    if (face.cheekOut > 0) {
      vol.box(cx - midW, 12, cz + 1, cx - halfW, 14, frontZ - 1, skinHighlight, MAT_MATTE);
      vol.box(cx + halfW, 12, cz + 1, cx + midW, 14, frontZ - 1, skinHighlight, MAT_MATTE);
    }

    // Upper cranium & forehead (y = 16..21)
    vol.box(cx - halfW, 16, backZ, cx + halfW, 20, frontZ, skinBase, MAT_MATTE);
    vol.box(cx - (halfW - 1), 21, backZ + 1, cx + (halfW - 1), 21, frontZ - 1, skinHighlight, MAT_MATTE);

    // Brow ridge & nose bridge (y = 12..16)
    if (face.browDepth > 0) {
      const browZ = frontZ + (face.browDepth >= 2 ? 1 : 0);
      vol.box(cx - 4, 16, frontZ, cx - 2, 16, browZ, skinShadow, MAT_MATTE);
      vol.box(cx + 2, 16, frontZ, cx + 4, 16, browZ, skinShadow, MAT_MATTE);
    }
    const noseTipZ = frontZ + Math.max(1, Math.min(2, face.noseLen));
    vol.box(cx, 12, frontZ, cx, 14, frontZ + 1, skinHighlight, MAT_MATTE);
    vol.set(cx, 12, noseTipZ, skinHighlight, MAT_MATTE);

    // Subtle mouth line
    vol.box(cx - 1, 9, frontZ, cx + 1, 9, frontZ, lipCol, MAT_MATTE);

    // 3. Eyes, Irises, Eyebrows (12 Eye Styles & Colors)
    const eye = normSpec.eyeDef;
    const irisCol = hexToInt(eye.hex, 0x4b2e1e);
    const scleraCol = 0xf4efe6;
    const eyeMat = eye.emissive ? MAT_EMISSIVE : MAT_MATTE;

    // Left eye (cx - 3..-2) & Right eye (cx + 2..3) at y = 14, z = frontZ
    vol.set(cx - 4, 14, frontZ, scleraCol, MAT_MATTE);
    vol.set(cx - 3, 14, frontZ, irisCol, eyeMat);
    vol.set(cx - 2, 14, frontZ, irisCol, eyeMat);

    vol.set(cx + 2, 14, frontZ, irisCol, eyeMat);
    vol.set(cx + 3, 14, frontZ, irisCol, eyeMat);
    vol.set(cx + 4, 14, frontZ, scleraCol, MAT_MATTE);

    // Eyebrow slant variation
    const browYInner = eye.slant === 'narrow' ? 15 : 16;
    const browYOuter = eye.slant === 'upturned' ? 17 : eye.slant === 'gentle' ? 15 : 16;
    vol.set(cx - 2, browYInner, frontZ, hairDark, MAT_MATTE);
    vol.set(cx - 3, 16, frontZ, hairDark, MAT_MATTE);
    vol.set(cx - 4, browYOuter, frontZ, hairDark, MAT_MATTE);
    vol.set(cx + 2, browYInner, frontZ, hairDark, MAT_MATTE);
    vol.set(cx + 3, 16, frontZ, hairDark, MAT_MATTE);
    vol.set(cx + 4, browYOuter, frontZ, hairDark, MAT_MATTE);

    // 4. Ears & Racial Ear Morphs (Human / Elven Long Ears / Wolf & Cat Beastkin Ear Tufts)
    const elfAngle = normSpec.racialFeatures.elfEarAngle;
    const beastTuft = normSpec.racialFeatures.beastEarTuft;
    const earXLeft = cx - halfW - 1;
    const earXRight = cx + halfW + 1;

    if (elfAngle > 0.08) {
      const span = 2 + Math.round(elfAngle * 4);
      for (let s = 0; s < span; s++) {
        const ey = 13 + Math.floor(s * (0.45 + elfAngle * 0.35));
        const ez = cz - Math.floor(s * 0.55);
        vol.set(earXLeft - s, ey, ez, s === span - 1 ? skinHighlight : skinBase, MAT_MATTE);
        vol.set(earXRight + s, ey, ez, s === span - 1 ? skinHighlight : skinBase, MAT_MATTE);
        if (s < span - 1) {
          vol.set(earXLeft - s, ey - 1, ez, skinShadow, MAT_MATTE);
          vol.set(earXRight + s, ey - 1, ez, skinShadow, MAT_MATTE);
        }
      }
    } else if (beastTuft <= 0.1) {
      vol.box(earXLeft, 12, cz - 1, earXLeft, 14, cz, skinShadow, MAT_MATTE);
      vol.box(earXRight, 12, cz - 1, earXRight, 14, cz, skinShadow, MAT_MATTE);
    }

    if (beastTuft > 0.08) {
      const earH = 4 + Math.round(beastTuft * 4);
      const innerFluff = 0xebd4c8;
      const isCat = normSpec.lineageKind === 'beastkin_cat';
      const baseOffset = isCat ? 4 : 3;
      if (hasCoveringHat) {
        // Fold plush wolf/cat ears gracefully outward beneath lateral hat brim slots (y <= 18)
        const latSpan = Math.min(5, 3 + Math.round(beastTuft * 2));
        for (let s = 0; s < latSpan; s++) {
          const lx = Math.max(1, earXLeft - s);
          const rx = Math.min(sx - 2, earXRight + s);
          const ey = 17 - Math.floor(s * 0.45);
          const ez = cz - Math.floor(s * 0.35);
          const tipCol = s >= latSpan - 1 ? hairHi : hairMain;
          vol.box(lx, ey, ez - 1, lx, Math.min(18, ey + 1), ez + 1, tipCol, MAT_MATTE);
          vol.box(rx, ey, ez - 1, rx, Math.min(18, ey + 1), ez + 1, tipCol, MAT_MATTE);
          if (s >= 1 && s < latSpan - 1) {
            vol.set(lx, ey, ez + 1, innerFluff, MAT_MATTE);
            vol.set(rx, ey, ez + 1, innerFluff, MAT_MATTE);
          }
        }
      } else {
        for (let dy = 0; dy < earH; dy++) {
          const halfSpan = Math.max(0, Math.floor((earH - dy) * 0.45));
          const ey = 21 + dy;
          for (let dx = -halfSpan; dx <= halfSpan; dx++) {
            vol.box(cx - baseOffset + dx, ey, cz - 1, cx - baseOffset + dx, ey, cz + 1, dy === earH - 1 ? hairHi : hairMain, MAT_MATTE);
            vol.box(cx + baseOffset + dx, ey, cz - 1, cx + baseOffset + dx, ey, cz + 1, dy === earH - 1 ? hairHi : hairMain, MAT_MATTE);
          }
          if (dy >= 1 && dy < earH - 1) {
            vol.set(cx - baseOffset, ey, cz + 1, innerFluff, MAT_MATTE);
            vol.set(cx + baseOffset, ey, cz + 1, innerFluff, MAT_MATTE);
          }
        }
      }
    }

    // 5. Dragonborn / Tiefling Stepped Horn Crowns (hornCrownStyle 1..3)
    const hornStyle = normSpec.racialFeatures.hornCrownStyle;
    if (hornStyle > 0) {
      const hornBaseCol = 0x453b38;
      const hornTipCol = 0x8f7a68;
      if (hasCoveringHat) {
        // Route stepped horns cleanly through lateral under-brim notches (y = 15..18, |x - cx| >= halfW + 1)
        for (let s = 0; s < 5; s++) {
          const col = s >= 3 ? hornTipCol : hornBaseCol;
          const outX = halfW + 1 + Math.min(5, s);
          const lx = Math.max(1, cx - outX);
          const rx = Math.min(sx - 2, cx + outX);
          if (hornStyle === 1) {
            const hz = Math.max(1, cz - s);
            const hy = 17 - (s >= 3 ? 1 : 0);
            vol.box(lx, hy, hz, lx, hy + 1, Math.min(sz - 2, hz + 1), col, MAT_MATTE);
            vol.box(rx, hy, hz, rx, hy + 1, Math.min(sz - 2, hz + 1), col, MAT_MATTE);
          } else if (hornStyle === 2) {
            const curlZ = s < 3 ? cz + 1 + s : cz + 3 - (s - 2);
            const curlY = s < 3 ? 17 : 15 + (4 - s);
            vol.box(lx, curlY, curlZ, lx, curlY + 1, Math.min(sz - 2, curlZ + 1), col, MAT_MATTE);
            vol.box(rx, curlY, curlZ, rx, curlY + 1, Math.min(sz - 2, curlZ + 1), col, MAT_MATTE);
          } else {
            const hz = Math.min(sz - 2, cz + 1 + Math.floor(s * 0.6));
            const hy = Math.min(18, 16 + Math.floor(s * 0.4));
            vol.set(lx, hy, hz, col, MAT_MATTE);
            vol.set(rx, hy, hz, col, MAT_MATTE);
          }
        }
      } else {
        for (let s = 0; s < 6; s++) {
          const col = s >= 4 ? hornTipCol : hornBaseCol;
          if (hornStyle === 1) {
            // Swept-back draconic horns
            vol.box(cx - 4 - (s >> 1), 20 + s, cz + 1 - s, cx - 3 - (s >> 1), 21 + s, cz + 2 - s, col, MAT_MATTE);
            vol.box(cx + 3 + (s >> 1), 20 + s, cz + 1 - s, cx + 4 + (s >> 1), 21 + s, cz + 2 - s, col, MAT_MATTE);
          } else if (hornStyle === 2) {
            // Tiefling ram-curl horns
            const curlZ = s < 3 ? cz + 2 + s : cz + 5 - (s - 2);
            const curlY = s < 4 ? 20 + s : 23 - (s - 4);
            vol.box(cx - 5 - (s >> 1), curlY, curlZ, cx - 4 - (s >> 1), curlY + 1, curlZ + 1, col, MAT_MATTE);
            vol.box(cx + 4 + (s >> 1), curlY, curlZ, cx + 5 + (s >> 1), curlY + 1, curlZ + 1, col, MAT_MATTE);
          } else {
            // Upright regal spire crown horns
            vol.set(cx - 4, 21 + s, cz + 2, col, MAT_MATTE);
            vol.set(cx + 4, 21 + s, cz + 2, col, MAT_MATTE);
            if (s < 4) {
              vol.set(cx - 2, 21 + s, cz + 3, col, MAT_MATTE);
              vol.set(cx + 2, 21 + s, cz + 3, col, MAT_MATTE);
            }
          }
        }
      }
    }

    // 6. Facial Marks, Scars, War-Paint & Beards (12 Options + Dwarven Bronze Beard Rings)
    const markKind = normSpec.markDef.kind;
    const scarCol = mixRgbInt(skinShadow, 0xc8786e, 0.52);
    if (markKind === 'freckles') {
      const freckleCol = shadeRgbInt(skinShadow, 0.78);
      vol.set(cx - 3, 12, frontZ, freckleCol, MAT_MATTE);
      vol.set(cx - 1, 13, frontZ, freckleCol, MAT_MATTE);
      vol.set(cx + 1, 13, frontZ, freckleCol, MAT_MATTE);
      vol.set(cx + 3, 12, frontZ, freckleCol, MAT_MATTE);
    } else if (markKind === 'beauty_mole') {
      vol.set(cx + 3, 12, frontZ, 0x2a1d18, MAT_MATTE);
    } else if (markKind === 'brow_scar') {
      for (let dy = 12; dy <= 17; dy++) {
        vol.set(cx - 3, dy, frontZ, scarCol, MAT_MATTE);
      }
    } else if (markKind === 'bridge_scar') {
      vol.box(cx - 2, 13, frontZ, cx + 2, 13, frontZ + 1, scarCol, MAT_MATTE);
    } else if (markKind === 'stubble') {
      const stubCol = mixRgbInt(skinShadow, hairDark, 0.58);
      vol.box(cx - jawW, 7, frontZ, cx + jawW, 9, frontZ, stubCol, MAT_MATTE);
      vol.box(cx - 2, 10, frontZ, cx + 2, 10, frontZ, stubCol, MAT_MATTE);
    } else if (markKind === 'goatee') {
      vol.box(cx - 2, 5, frontZ, cx + 2, 8, frontZ + 1, hairMain, MAT_MATTE);
      vol.box(cx - 2, 10, frontZ, cx + 2, 10, frontZ + 1, hairDark, MAT_MATTE);
    } else if (markKind === 'full_beard') {
      vol.box(cx - jawW, 4, cz + 1, cx + jawW, 9, frontZ + 1, hairMain, MAT_MATTE);
      vol.box(cx - 3, 3, cz + 3, cx + 3, 5, frontZ + 1, hairDark, MAT_MATTE);
      vol.box(cx - 3, 10, frontZ, cx + 3, 10, frontZ + 1, hairMain, MAT_MATTE);
    } else if (markKind === 'dwarven_braid_beard') {
      vol.box(cx - jawW, 6, cz + 2, cx + jawW, 10, frontZ + 1, hairMain, MAT_MATTE);
      // Twin hanging braided beard columns
      vol.box(cx - 3, 0, frontZ, cx - 2, 6, frontZ + 1, hairMain, MAT_MATTE);
      vol.box(cx + 2, 0, frontZ, cx + 3, 6, frontZ + 1, hairMain, MAT_MATTE);
      vol.set(cx - 3, 2, frontZ + 1, brassMetal, MAT_METAL);
      vol.set(cx + 3, 2, frontZ + 1, brassMetal, MAT_METAL);
    } else if (markKind === 'war_paint_red') {
      const paintRed = 0xb53728;
      vol.box(cx - 5, 13, frontZ, cx - 2, 13, frontZ, paintRed, MAT_MATTE);
      vol.box(cx + 2, 13, frontZ, cx + 5, 13, frontZ, paintRed, MAT_MATTE);
      vol.set(cx, 17, frontZ, paintRed, MAT_MATTE);
      vol.set(cx, 18, frontZ, paintRed, MAT_MATTE);
    } else if (markKind === 'war_paint_green') {
      const paintGreen = 0x2f7d58;
      vol.box(cx - 4, 12, frontZ, cx - 2, 13, frontZ, paintGreen, MAT_MATTE);
      vol.box(cx + 2, 12, frontZ, cx + 4, 13, frontZ, paintGreen, MAT_MATTE);
    } else if (markKind === 'mustache') {
      vol.box(cx - 4, 10, frontZ, cx + 4, 10, frontZ + 1, hairMain, MAT_MATTE);
      vol.set(cx - 4, 11, frontZ + 1, hairHi, MAT_MATTE);
      vol.set(cx + 4, 11, frontZ + 1, hairHi, MAT_MATTE);
    }

    // Extra dwarven bronze beard/sideburn rings slider (0..3)
    const ringCount = normSpec.racialFeatures.dwarfBeardRings;
    if (ringCount > 0) {
      for (let r = 0; r < ringCount; r++) {
        const ry = 5 + r * 2;
        vol.set(cx - jawW, ry, frontZ, brassMetal, MAT_METAL);
        vol.set(cx + jawW, ry, frontZ, brassMetal, MAT_METAL);
      }
    }

    // 7. 20 Stepped Micro-Voxel Hairstyles
    const hs = normSpec.hairDef.archetype;
    const hL = cx - halfW - 1;
    const hR = cx + halfW + 1;
    const hBack = backZ - 1;
    const hFront = frontZ + 1;

    if (hs === 'shaved_monk') {
      // Subtle shaved stubble cap
      vol.box(cx - (halfW - 1), 21, backZ + 1, cx + (halfW - 1), 21, frontZ - 1, mixRgbInt(skinBase, hairDark, 0.32), MAT_MATTE);
    } else {
      // Base crown cap shared by non-shaved styles (except mohawk which carves sides)
      if (hs === 'mohawk_crest') {
        vol.box(cx - 1, 20, hBack, cx + 1, 26, hFront, (x, y) => (y >= 24 ? hairHi : hairMain), MAT_MATTE);
        vol.box(cx - 1, 14, hBack - 1, cx + 1, 23, hBack, hairDark, MAT_MATTE);
      } else {
        vol.box(hL + 1, 20, hBack, hR - 1, 22, frontZ, (x, y) => (y === 22 ? hairHi : hairMain), MAT_MATTE);
        vol.box(hL, 14, hBack, hR, 20, cz - 1, hairMain, MAT_MATTE);
        // Temple sideburns
        vol.box(hL, 15, cz, hL, 20, cz + 2, hairDark, MAT_MATTE);
        vol.box(hR, 15, cz, hR, 20, cz + 2, hairDark, MAT_MATTE);
      }

      if (hs === 'cropped') {
        vol.box(cx - 4, 19, frontZ, cx + 4, 20, hFront, hairMain, MAT_MATTE);
      } else if (hs === 'high_ponytail') {
        vol.box(cx - 4, 19, frontZ, cx + 3, 20, hFront, hairMain, MAT_MATTE);
        vol.box(cx - 1, 22, hBack - 1, cx + 1, 24, hBack + 1, brassMetal, MAT_METAL);
        vol.box(cx - 2, 10, hBack - 4, cx + 2, 23, hBack - 2, (x, y) => (y > 19 ? hairHi : hairMain), MAT_MATTE);
      } else if (hs === 'twin_braids') {
        vol.box(cx - 4, 18, frontZ, cx + 4, 20, hFront, hairMain, MAT_MATTE);
        vol.box(hL - 1, 3, cz - 1, hL, 16, cz + 1, hairMain, MAT_MATTE);
        vol.box(hR, 3, cz - 1, hR + 1, 16, cz + 1, hairMain, MAT_MATTE);
        vol.set(hL, 4, cz + 1, brassMetal, MAT_METAL);
        vol.set(hR, 4, cz + 1, brassMetal, MAT_METAL);
      } else if (hs === 'elven_cascade') {
        vol.box(hL, 2, hBack - 2, hR, 19, cz - 2, (x, y) => (y > 15 ? hairHi : hairMain), MAT_MATTE);
        vol.box(cx - 5, 19, frontZ, cx - 3, 20, hFront, hairHi, MAT_MATTE);
        vol.box(cx + 3, 19, frontZ, cx + 5, 20, hFront, hairHi, MAT_MATTE);
      } else if (hs === 'hairpin_topknot') {
        vol.box(cx - 2, 23, cz - 2, cx + 2, 26, cz + 2, hairMain, MAT_MATTE);
        vol.box(cx - 5, 24, cz, cx + 5, 24, cz, jadePin, MAT_METAL);
        vol.set(cx + 5, 24, cz, brassMetal, MAT_METAL);
      } else if (hs === 'wavy_ronin') {
        vol.box(hL - 1, 8, hBack - 2, hR + 1, 19, cz, hairMain, MAT_MATTE);
        vol.box(cx - 4, 17, frontZ, cx - 1, 20, hFront, hairHi, MAT_MATTE);
        vol.box(cx + 2, 18, frontZ, cx + 5, 20, hFront, hairMain, MAT_MATTE);
      } else if (hs === 'twin_buns') {
        vol.box(cx - 5, 18, frontZ, cx + 5, 20, hFront, hairMain, MAT_MATTE);
        vol.box(cx - 6, 22, cz - 2, cx - 3, 25, cz + 1, hairHi, MAT_MATTE);
        vol.box(cx + 3, 22, cz - 2, cx + 6, 25, cz + 1, hairHi, MAT_MATTE);
      } else if (hs === 'dwarven_warbraid') {
        vol.box(hL - 1, 6, hBack - 1, hR + 1, 18, cz, hairMain, MAT_MATTE);
        vol.box(hL - 1, 7, cz + 2, hL, 16, cz + 3, hairDark, MAT_MATTE);
        vol.box(hR, 7, cz + 2, hR + 1, 16, cz + 3, hairDark, MAT_MATTE);
        vol.set(hL - 1, 8, cz + 3, brassMetal, MAT_METAL);
        vol.set(hR + 1, 8, cz + 3, brassMetal, MAT_METAL);
      } else if (hs === 'fringe_bob') {
        vol.box(cx - 5, 17, frontZ, cx + 5, 20, hFront, hairMain, MAT_MATTE);
        vol.box(hL - 1, 10, hBack, hL, 19, cz + 3, hairMain, MAT_MATTE);
        vol.box(hR, 10, hBack, hR + 1, 19, cz + 3, hairMain, MAT_MATTE);
        vol.box(hL, 10, hBack - 1, hR, 18, hBack, hairDark, MAT_MATTE);
      } else if (hs === 'single_bun') {
        vol.box(cx - 3, 23, cz - 3, cx + 3, 27, cz + 1, hairHi, MAT_MATTE);
        vol.box(cx - 4, 19, frontZ, cx + 4, 20, hFront, hairMain, MAT_MATTE);
      } else if (hs === 'parted_scholar') {
        vol.box(cx - 5, 18, frontZ, cx + 1, 20, hFront, hairHi, MAT_MATTE);
        vol.box(cx + 3, 19, frontZ, cx + 5, 20, hFront, hairMain, MAT_MATTE);
        vol.box(hL, 11, hBack - 1, hR, 16, cz - 1, hairDark, MAT_MATTE);
      } else if (hs === 'swept_back') {
        vol.box(cx - 5, 21, cz - 2, cx + 5, 23, frontZ, hairHi, MAT_MATTE);
        vol.box(hL, 9, hBack - 2, hR, 19, hBack, hairMain, MAT_MATTE);
      } else if (hs === 'wolf_shag') {
        vol.box(hL - 1, 6, hBack - 2, hR + 1, 21, cz - 1, hairMain, MAT_MATTE);
        vol.box(cx - 5, 17, frontZ, cx - 2, 20, hFront, hairHi, MAT_MATTE);
        vol.box(cx, 18, frontZ, cx + 2, 20, hFront, hairMain, MAT_MATTE);
        vol.box(cx + 3, 17, frontZ, cx + 5, 20, hFront, hairHi, MAT_MATTE);
        vol.box(cx - 3, 23, cz - 2, cx + 3, 24, cz + 2, hairHi, MAT_MATTE);
      } else if (hs === 'side_plait') {
        vol.box(cx - 4, 18, frontZ, cx + 4, 20, hFront, hairMain, MAT_MATTE);
        vol.box(hL - 2, 2, cz + 1, hL, 16, cz + 3, hairMain, MAT_MATTE);
        vol.set(hL - 1, 3, cz + 3, brassMetal, MAT_METAL);
      } else if (hs === 'half_up') {
        vol.box(cx - 2, 22, hBack - 2, cx + 2, 24, hBack, hairHi, MAT_MATTE);
        vol.box(hL, 5, hBack - 2, hR, 18, cz - 2, hairMain, MAT_MATTE);
      } else if (hs === 'curly_crop') {
        vol.box(hL - 1, 18, hBack - 1, hR + 1, 24, hFront, (x, y, z) => (((x + y + z) & 1) ? hairHi : hairMain), MAT_MATTE);
      } else if (hs === 'hime_straight') {
        vol.box(cx - 5, 17, frontZ, cx + 5, 20, hFront, hairMain, MAT_MATTE);
        vol.box(hL - 1, 10, cz + 2, hL, 19, frontZ, hairHi, MAT_MATTE);
        vol.box(hR, 10, cz + 2, hR + 1, 19, frontZ, hairHi, MAT_MATTE);
        vol.box(hL, 1, hBack - 2, hR, 19, cz - 2, hairMain, MAT_MATTE);
      } else if (hs === 'braided_halo') {
        vol.box(hL - 1, 21, hBack - 1, hR + 1, 23, hFront, (x, y, z) => (((x + z) & 1) ? hairHi : hairDark), MAT_MATTE);
      }
    }

    // 8. Hat-Crown Hair Tucking & Under-Brim Low Chignon Preservation (0 top-of-hat hair poke-through)
    if (hasCoveringHat) {
      // Clear any voxel above y = 19 (and trim outer y = 18..19 overhang outside inner headband ring)
      for (let y = 18; y < sy; y++) {
        for (let z = 0; z < sz; z++) {
          for (let x = 0; x < sx; x++) {
            if (y >= 20 || Math.abs(x - cx) > halfW || z < backZ || z > frontZ) {
              vol.set(x, y, z, 0, 0);
            }
          }
        }
      }
      // Re-sculpt a neat low nape chignon / gathered under-brim lock for high-bun & topknot archetypes
      if (hs === 'hairpin_topknot' || hs === 'single_bun') {
        const napeZ0 = Math.max(1, hBack - 2);
        const napeZ1 = Math.max(2, hBack);
        vol.box(cx - 2, 10, napeZ0, cx + 2, 14, napeZ1, hs === 'single_bun' ? hairHi : hairMain, MAT_MATTE);
        if (hs === 'hairpin_topknot') {
          vol.box(cx - 4, 12, napeZ0, cx + 4, 12, napeZ0, jadePin, MAT_METAL);
          vol.set(cx + 4, 12, napeZ0, brassMetal, MAT_METAL);
        }
      } else if (hs === 'twin_buns') {
        const napeZ0 = Math.max(1, hBack - 2);
        vol.box(cx - 5, 10, napeZ0, cx - 3, 13, hBack, hairHi, MAT_MATTE);
        vol.box(cx + 3, 10, napeZ0, cx + 5, 13, hBack, hairHi, MAT_MATTE);
      } else if (hs === 'high_ponytail' || hs === 'mohawk_crest') {
        const napeZ0 = Math.max(1, hBack - 3);
        vol.box(cx - 1, 14, hBack - 1, cx + 1, 15, hBack, brassMetal, MAT_METAL);
        vol.box(cx - 2, 8, napeZ0, cx + 2, 14, hBack - 1, hairMain, MAT_MATTE);
      }
    }

    const offset = {
      x: -cx * HEAD_VOXEL_SIZE_M,
      y: -3 * HEAD_VOXEL_SIZE_M,
      z: -cz * HEAD_VOXEL_SIZE_M
    };
    const headGroup = buildMeshGroupFromVolume(vol, HEAD_VOXEL_SIZE_M, offset, this.materials, 'cc_head_and_face');
    headGroup.userData.hatClearanceApplied = hasCoveringHat;
    headGroup.userData.hatSilhouette = hatSilhouette;
    return headGroup;
  }

  /**
   * Sculpts the stepped micro-voxel torso, regional civilian tunic, origin gear accents,
   * arms, hands, trousers, boots, and optional beastkin/tiefling/dragonborn tail.
   */
  buildBodyAndOutfitGroup(normSpec) {
    const build = normSpec.buildDef;
    const palette = normSpec.factionDef.outfitPalette;
    const skinCol = hexToInt(normSpec.skinDef.hex, 0xd6a47f);
    const skinDark = shadeRgbInt(skinCol, 0.85);
    const tunicCol = hexToInt(palette.tunicHex, 0x7a3828);
    const tunicDark = shadeRgbInt(tunicCol, 0.78);
    const trimCol = hexToInt(palette.trimHex, 0xd6ae5c);
    const accentCol = hexToInt(normSpec.originDef.outfitAccentHex, trimCol);
    const pantsCol = hexToInt(palette.trousersHex, 0x343238);
    const bootCol = hexToInt(palette.bootsHex, 0x452f20);
    const beltLeather = 0x3b2618;
    const buckleBrass = 0xd9b05c;

    const sx = 32;
    const sy = 44;
    const sz = 26;
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const cx = 16;
    const cz = 12;

    const tw = build.torsoHalfW;
    const td = build.torsoDepth;
    const lw = build.limbHalfW;

    // 1. Boots (y = 0..7) & Trousers/Legs (y = 8..18)
    const legGap = 2;
    const leftLegX0 = cx - legGap - lw * 2;
    const leftLegX1 = cx - legGap;
    const rightLegX0 = cx + legGap;
    const rightLegX1 = cx + legGap + lw * 2;

    vol.box(leftLegX0, 0, cz - 2, leftLegX1, 2, cz + 3, shadeRgbInt(bootCol, 0.8), MAT_MATTE);
    vol.box(leftLegX0, 3, cz - 2, leftLegX1, 7, cz + 2, bootCol, MAT_MATTE);
    vol.box(rightLegX0, 0, cz - 2, rightLegX1, 2, cz + 3, shadeRgbInt(bootCol, 0.8), MAT_MATTE);
    vol.box(rightLegX0, 3, cz - 2, rightLegX1, 7, cz + 2, bootCol, MAT_MATTE);

    vol.box(leftLegX0, 8, cz - 2, leftLegX1, 18, cz + 2, pantsCol, MAT_MATTE);
    vol.box(rightLegX0, 8, cz - 2, rightLegX1, 18, cz + 2, pantsCol, MAT_MATTE);

    // 2. Pelvis, Tunic Skirt, Belt & Origin Pouch (y = 18..22)
    vol.box(cx - tw, 18, cz - td, cx + tw, 20, cz + td, tunicDark, MAT_MATTE);
    vol.box(cx - tw, 21, cz - td, cx + tw, 22, cz + td, beltLeather, MAT_MATTE);
    vol.box(cx - 1, 21, cz + td, cx + 1, 22, cz + td + 1, buckleBrass, MAT_METAL);
    // Small hip utility pouch in origin accent color
    vol.box(cx + tw, 18, cz - 1, cx + tw + 1, 21, cz + 2, accentCol, MAT_MATTE);

    // 3. Chest, Regional Collar Trim & Shoulder Epaulets (y = 23..36)
    vol.box(cx - tw, 23, cz - td, cx + tw, 36, cz + td, tunicCol, MAT_MATTE);
    // Vertical tunic placket & collar trim
    vol.box(cx - 1, 23, cz + td, cx + 1, 34, cz + td, trimCol, MAT_MATTE);
    vol.box(cx - 2, 34, cz + td - 1, cx + 2, 36, cz + td, skinDark, MAT_MATTE);
    // Origin sash / shoulder scarf
    vol.box(cx - tw - build.shoulderPad, 34, cz - td, cx + tw + build.shoulderPad, 36, cz + td, accentCol, MAT_MATTE);

    // 4. Arms, Sleeves, Forearm Wraps & Hands (y = 17..35)
    const armSpan = Math.max(2, lw + 1);
    const lArmX1 = cx - tw - 1;
    const lArmX0 = lArmX1 - armSpan;
    const rArmX0 = cx + tw + 1;
    const rArmX1 = rArmX0 + armSpan;

    vol.box(lArmX0, 25, cz - 2, lArmX1, 35, cz + 2, tunicCol, MAT_MATTE);
    vol.box(rArmX0, 25, cz - 2, rArmX1, 35, cz + 2, tunicCol, MAT_MATTE);
    vol.box(lArmX0, 20, cz - 2, lArmX1, 24, cz + 2, tunicDark, MAT_MATTE);
    vol.box(rArmX0, 20, cz - 2, rArmX1, 24, cz + 2, tunicDark, MAT_MATTE);
    vol.box(lArmX0, 17, cz - 1, lArmX1, 19, cz + 2, skinCol, MAT_MATTE);
    vol.box(rArmX0, 17, cz - 1, rArmX1, 19, cz + 2, skinCol, MAT_MATTE);

    // 5. Optional Beastkin / Tiefling / Dragonborn Stepped Voxel Tail
    const tailFluff = normSpec.racialFeatures.tailFluffiness;
    const hasLineageTail =
      normSpec.lineageKind === 'beastkin_wolf' ||
      normSpec.lineageKind === 'beastkin_cat' ||
      normSpec.lineageKind === 'horned_tailed' ||
      normSpec.lineageKind === 'draconic';

    if (hasLineageTail && tailFluff > 0.05) {
      const isFurry = normSpec.lineageKind === 'beastkin_wolf' || normSpec.lineageKind === 'beastkin_cat';
      const tailMain = isFurry
        ? hexToInt(normSpec.hairColorDef.hex, 0x808894)
        : skinDark;
      const tailTip = isFurry
        ? hexToInt(normSpec.hairColorDef.highlightHex, 0xeef2f7)
        : shadeRgbInt(skinDark, 0.72);
      const thick = tailFluff >= 0.6 && isFurry ? 1 : 0;

      for (let seg = 0; seg < 8; seg++) {
        const tz = cz - td - 1 - seg;
        const ty = 19 - Math.floor(seg * 0.45) + (seg >= 5 ? seg - 4 : 0);
        if (tz >= 0 && ty >= 2) {
          const col = seg >= 6 ? tailTip : tailMain;
          vol.box(cx - thick, ty, tz, cx + thick, ty + 1 + thick, tz, col, MAT_MATTE);
        }
      }
    }

    const offset = {
      x: -cx * BODY_VOXEL_SIZE_M,
      y: 0,
      z: -cz * BODY_VOXEL_SIZE_M
    };
    const bodyGroup = buildMeshGroupFromVolume(vol, BODY_VOXEL_SIZE_M, offset, this.materials, 'cc_body_and_outfit');
    bodyGroup.userData.neckTopY = 36.5 * BODY_VOXEL_SIZE_M;
    return bodyGroup;
  }

  /**
   * Builds the complete rotatable 3D micro-voxel character preview assembly:
   * stepped turntable plinth + scaled body/outfit + sculpted head/face/hair/ears/horns.
   */
  buildCharacterPreview3D(rawSpec = {}) {
    const norm = this.normalizeMorphSpec(rawSpec);
    const root = new THREE.Group();
    root.name = 'v19_character_creation_stage_root';

    const plinthGroup = this.buildTurntablePlinthGroup();
    const plinthTopY = 4 * PLINTH_VOXEL_SIZE_M;
    root.add(plinthGroup);

    const avatarPivot = new THREE.Group();
    avatarPivot.name = 'cc_avatar_turntable_pivot';
    avatarPivot.position.set(0, plinthTopY, 0);
    avatarPivot.rotation.y = this.turntableYawRad;

    const bodyGroup = this.buildBodyAndOutfitGroup(norm);
    const headGroup = this.buildHeadAndFaceGroup(norm);
    headGroup.position.set(0, bodyGroup.userData.neckTopY, 0);

    const statureRoot = new THREE.Group();
    statureRoot.name = 'cc_avatar_stature_root';
    statureRoot.add(bodyGroup);
    statureRoot.add(headGroup);

    const combinedScale = norm.baseHeightFactor * norm.heightScale;
    const xzScale = norm.bodyBuild === 'slender'
      ? combinedScale * 0.95
      : norm.bodyBuild === 'sturdy'
        ? combinedScale * 1.05
        : combinedScale;
    statureRoot.scale.set(xzScale, combinedScale, xzScale);

    avatarPivot.add(statureRoot);
    root.add(avatarPivot);

    const approxTotalHeightM = plinthTopY + (36.5 * BODY_VOXEL_SIZE_M + 25 * HEAD_VOXEL_SIZE_M) * combinedScale;
    const approxHeadCenterY = plinthTopY + (36.5 * BODY_VOXEL_SIZE_M + 12 * HEAD_VOXEL_SIZE_M) * combinedScale;

    root.userData = {
      normalizedMorphSpec: norm,
      plinthTopY,
      approxTotalHeightM,
      approxHeadCenterY,
      avatarPivot,
      headGroup,
      bodyGroup
    };

    this.activePreviewGroup = root;
    return root;
  }

  setTurntableYawRad(yawRad) {
    const clean = Number.isFinite(Number(yawRad)) ? Number(yawRad) : 0;
    this.turntableYawRad = clean;
    if (this.activePreviewGroup?.userData?.avatarPivot) {
      this.activePreviewGroup.userData.avatarPivot.rotation.y = clean;
    }
    return this.turntableYawRad;
  }

  rotateByDragDeltaPx(deltaXPx, sensitivity = 0.011) {
    const nextYaw = this.turntableYawRad + (Number(deltaXPx) || 0) * sensitivity;
    return this.setTurntableYawRad(nextYaw);
  }

  getCameraFramingPreset(mode = this.cameraMode, previewRoot = this.activePreviewGroup) {
    const headY = previewRoot?.userData?.approxHeadCenterY ?? 1.44;
    const totalH = clampNum(previewRoot?.userData?.approxTotalHeightM ?? 1.78, 0.95, 2.55);
    const statureRatio = clampNum(totalH / 1.78, 0.62, 1.32);
    if (mode === 'bust_closeup') {
      const bustDistZ = Number((0.82 + statureRatio * 0.16).toFixed(4));
      return {
        mode: 'bust_closeup',
        cameraPosition: { x: 0, y: Number((headY + 0.025 * statureRatio).toFixed(4)), z: bustDistZ },
        lookAtTarget: { x: 0, y: Number((headY - 0.035 * statureRatio).toFixed(4)), z: 0 },
        fovDeg: 33
      };
    }
    const fullDistZ = Number((1.42 + totalH * 0.56).toFixed(4));
    return {
      mode: 'full_body',
      cameraPosition: { x: 0, y: Number((totalH * 0.575).toFixed(4)), z: fullDistZ },
      lookAtTarget: { x: 0, y: Number((totalH * 0.515).toFixed(4)), z: 0 },
      fovDeg: 37
    };
  }

  applyCameraFraming(camera, mode = this.cameraMode) {
    this.cameraMode = mode === 'bust_closeup' ? 'bust_closeup' : 'full_body';
    const preset = this.getCameraFramingPreset(this.cameraMode);
    if (camera && camera.position) {
      camera.position.set(preset.cameraPosition.x, preset.cameraPosition.y, preset.cameraPosition.z);
      if (typeof camera.fov === 'number') {
        camera.fov = preset.fovDeg;
        if (typeof camera.updateProjectionMatrix === 'function') {
          camera.updateProjectionMatrix();
        }
      }
      if (typeof camera.lookAt === 'function') {
        camera.lookAt(preset.lookAtTarget.x, preset.lookAtTarget.y, preset.lookAtTarget.z);
      }
    }
    return preset;
  }

  updatePreviewAnimation(dtSec = 0.016) {
    this._animElapsedSec += clampNum(dtSec, 0, 0.1);
    const head = this.activePreviewGroup?.userData?.headGroup;
    const baseNeckY = this.activePreviewGroup?.userData?.bodyGroup?.userData?.neckTopY;
    if (head && typeof baseNeckY === 'number') {
      head.position.y = baseNeckY + Math.sin(this._animElapsedSec * 2.1) * 0.004;
      head.rotation.y = Math.sin(this._animElapsedSec * 0.9) * 0.04;
    }
  }

  disposePreviewGroup(group = this.activePreviewGroup) {
    if (!group) return;
    group.traverse((obj) => {
      if (obj.isMesh && obj.geometry && typeof obj.geometry.dispose === 'function') {
        obj.geometry.dispose();
      }
    });
    if (group === this.activePreviewGroup) {
      this.activePreviewGroup = null;
    }
  }
}

/* ============================================================================
 * SECTION 4B: ISOLATED THREE-POINT DRAMATIC TURNTABLE STUDIO & SMART DOLLY CAMERA
 * (`createCharacterTurntableStudioRig3D` — Weather/Midnight/Underground-Isolated)
 * ========================================================================== */

export const STUDIO_THREE_POINT_DRAMATIC_LIGHTING_SPEC = Object.freeze({
  isolatedFromWorldEnvironment: true,
  ambientLight: Object.freeze({
    colorHex: 0x273142,
    intensity: 0.20
  }),
  hemisphereFill: Object.freeze({
    skyColorHex: 0xf6efe2,
    groundColorHex: 0x5c3e26,
    intensity: 0.28
  }),
  keyLight: Object.freeze({
    role: 'soft_warm_white_key',
    colorHex: 0xfff2dc,
    intensity: 2.48,
    position: Object.freeze({ x: 2.45, y: 2.68, z: 2.55 }),
    target: Object.freeze({ x: 0.0, y: 0.92, z: 0.0 })
  }),
  rimLight: Object.freeze({
    role: 'crisp_cool_contour_rim',
    colorHex: 0x78e6ff,
    intensity: 1.08,
    position: Object.freeze({ x: -2.28, y: 2.16, z: -2.52 }),
    target: Object.freeze({ x: 0.0, y: 0.96, z: 0.0 })
  }),
  woodFloorBounceFill: Object.freeze({
    role: 'warm_wood_floor_bounce',
    colorHex: 0xd99254,
    intensity: 0.44,
    distance: 6.4,
    position: Object.freeze({ x: -1.48, y: 0.28, z: 1.46 })
  }),
  plinthStage: Object.freeze({
    voxelSizeM: 0.024,
    plinthHeightVoxels: 4,
    contactShadowRadiusM: 0.46,
    contactShadowOpacity: 0.86
  })
});

export const STUDIO_WARDROBE_SLOT_CAMERA_MODE_MAP = Object.freeze({
  face: 'bust_closeup',
  hair: 'bust_closeup',
  eyes: 'bust_closeup',
  facial_mark: 'bust_closeup',
  face_morph: 'bust_closeup',
  step_2: 'bust_closeup',
  step_2_face_hair: 'bust_closeup',
  headwear_hat: 'bust_closeup',
  hat: 'bust_closeup',
  face_accessory: 'bust_closeup',
  glasses: 'bust_closeup',
  mask: 'bust_closeup',
  bust_closeup: 'bust_closeup',

  race: 'full_body',
  physique: 'full_body',
  step_1: 'full_body',
  step_1_race_physique: 'full_body',
  step_3: 'full_body',
  step_3_class_abilities: 'full_body',
  step_4: 'full_body',
  step_4_origin_faction: 'full_body',
  upper_outfit: 'full_body',
  lower_outfit: 'full_body',
  footwear_shoes: 'full_body',
  cloak_backpiece: 'full_body',
  waist_ornament: 'full_body',
  instrument: 'full_body',
  musical_instrument: 'full_body',
  full_outfit: 'full_body',
  full_body: 'full_body'
});

export function resolveStudioCameraModeForFocusTarget(slotOrSectionId) {
  if (slotOrSectionId === 2 || slotOrSectionId === '2') return 'bust_closeup';
  if (
    slotOrSectionId === 1 || slotOrSectionId === '1' ||
    slotOrSectionId === 3 || slotOrSectionId === '3' ||
    slotOrSectionId === 4 || slotOrSectionId === '4'
  ) {
    return 'full_body';
  }
  const key = String(slotOrSectionId || 'full_body').trim().toLowerCase();
  return STUDIO_WARDROBE_SLOT_CAMERA_MODE_MAP[key] || 'full_body';
}

function buildStudioContactShadowBufferGeometry(outerRadius = 0.46, segments = 28) {
  const segs = Math.max(16, Math.floor(segments));
  const ringRadii = [0.0, outerRadius * 0.28, outerRadius * 0.58, outerRadius * 0.84, outerRadius];
  const ringAlphas = [0.88, 0.74, 0.42, 0.14, 0.0];
  const ringShade = [0.02, 0.03, 0.05, 0.07, 0.09];

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];

  positions.push(0, 0, 0);
  normals.push(0, 1, 0);
  colors.push(ringShade[0], ringShade[0], ringShade[0] * 1.12, ringAlphas[0]);

  for (let rIdx = 1; rIdx < ringRadii.length; rIdx++) {
    const rad = ringRadii[rIdx];
    const alpha = ringAlphas[rIdx];
    const sh = ringShade[rIdx];
    for (let s = 0; s < segs; s++) {
      const ang = (s / segs) * Math.PI * 2;
      positions.push(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
      normals.push(0, 1, 0);
      colors.push(sh, sh, sh * 1.15, alpha);
    }
  }

  for (let s = 0; s < segs; s++) {
    const next = (s + 1) % segs;
    indices.push(0, 1 + next, 1 + s);
  }

  for (let rIdx = 1; rIdx < ringRadii.length - 1; rIdx++) {
    const baseA = 1 + (rIdx - 1) * segs;
    const baseB = 1 + rIdx * segs;
    for (let s = 0; s < segs; s++) {
      const next = (s + 1) % segs;
      const a0 = baseA + s;
      const a1 = baseA + next;
      const b0 = baseB + s;
      const b1 = baseB + next;
      indices.push(a0, a1, b1);
      indices.push(a0, b1, b0);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  geom.setIndex(indices);
  geom.computeBoundingSphere();
  return geom;
}

function buildSteppedStudioWoodAndBrassPlinth(voxelSizeM = 0.024) {
  const sx = 46;
  const sy = 4;
  const sz = 46;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const cx = (sx - 1) * 0.5;
  const cz = (sz - 1) * 0.5;

  const walnutDark = 0x261a12;
  const walnutWarm = 0x3b281b;
  const obsidianBase = 0x17181f;
  const brassInlay = 0xc99c4e;

  for (let y = 0; y < sy; y++) {
    const maxR = 21.2 - y * 1.15;
    for (let z = 0; z < sz; z++) {
      for (let x = 0; x < sx; x++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const octDist = Math.max(dx, dz, (dx + dz) * 0.715);
        if (octDist <= maxR) {
          if (octDist >= maxR - 1.15 && (y === 1 || y === 3)) {
            vol.set(x, y, z, brassInlay, MAT_METAL);
          } else if (y === 0) {
            vol.set(x, y, z, obsidianBase, MAT_MATTE);
          } else {
            const plankGrain = ((x >> 1) + (z >> 2) + y) & 1;
            vol.set(x, y, z, plankGrain ? walnutWarm : walnutDark, MAT_MATTE);
          }
        }
      }
    }
  }

  const pbrMat = createVoxelPBRMaterial();
  const emissiveMat = createVoxelEmissiveMaterial();
  const offset = {
    x: -sx * 0.5 * voxelSizeM,
    y: 0,
    z: -sz * 0.5 * voxelSizeM
  };
  const plinthMeshGroup = buildMeshGroupFromVolume(
    vol,
    voxelSizeM,
    offset,
    { pbrMaterial: pbrMat, emissiveMaterial: emissiveMat },
    'v19_studio_turntable_wood_brass_plinth'
  );
  const plinthTopY = sy * voxelSizeM;

  const aoGeom = buildStudioContactShadowBufferGeometry(
    STUDIO_THREE_POINT_DRAMATIC_LIGHTING_SPEC.plinthStage.contactShadowRadiusM,
    28
  );
  const aoMat = new THREE.MeshBasicMaterial({
    name: 'StudioTurntableContactShadowMat',
    color: 0xffffff,
    vertexColors: true,
    transparent: true,
    opacity: STUDIO_THREE_POINT_DRAMATIC_LIGHTING_SPEC.plinthStage.contactShadowOpacity,
    depthWrite: false
  });
  const contactShadowDisc = new THREE.Mesh(aoGeom, aoMat);
  contactShadowDisc.name = 'v19_studio_foot_contact_ao_disc';
  contactShadowDisc.position.set(0, plinthTopY + 0.0025, 0);
  contactShadowDisc.renderOrder = 2;
  plinthMeshGroup.add(contactShadowDisc);

  const ownedGeometries = [aoGeom];
  plinthMeshGroup.traverse((node) => {
    if (node.isMesh && node.geometry && !ownedGeometries.includes(node.geometry)) {
      ownedGeometries.push(node.geometry);
    }
  });
  const ownedMaterials = [pbrMat, emissiveMat, aoMat];

  return {
    plinthMeshGroup,
    contactShadowDisc,
    plinthTopY,
    ownedGeometries,
    ownedMaterials
  };
}

/**
 * Creates an isolated Three-Point Dramatic Portrait & 7-Slot Wardrobe Fitting 360-Deg Studio Rig
 * with an auto-framing smooth-dolly camera (`bust_closeup` <-> `full_body`).
 * Completely insulated from open-world weather, midnight darkness, or subterranean lighting.
 */
export function createCharacterTurntableStudioRig3D(options = {}) {
  const spec = STUDIO_THREE_POINT_DRAMATIC_LIGHTING_SPEC;
  const scene = options.scene && options.scene.isScene ? options.scene : new THREE.Scene();
  scene.name = options.sceneName || 'v19_character_wardrobe_turntable_studio_scene';
  scene.userData = scene.userData || {};
  scene.userData.isolatedFromWorldWeatherAndTime = true;
  scene.userData.studioLightingSpec = spec;

  const aspect = Number(options.aspect) > 0 ? Number(options.aspect) : 4 / 5;
  const camera = options.camera && options.camera.isPerspectiveCamera
    ? options.camera
    : new THREE.PerspectiveCamera(37, aspect, 0.06, 26);

  // 1. Isolated Three-Point Dramatic Studio Lighting + Wood Floor Bounce
  const ambientLight = new THREE.AmbientLight(spec.ambientLight.colorHex, spec.ambientLight.intensity);
  ambientLight.name = 'studio_isolated_slate_ambient';

  const hemisphereFill = new THREE.HemisphereLight(
    spec.hemisphereFill.skyColorHex,
    spec.hemisphereFill.groundColorHex,
    spec.hemisphereFill.intensity
  );
  hemisphereFill.name = 'studio_isolated_wood_sky_hemisphere';

  const keyLight = new THREE.DirectionalLight(spec.keyLight.colorHex, spec.keyLight.intensity);
  keyLight.name = 'studio_warm_white_dramatic_key_light';
  keyLight.position.set(spec.keyLight.position.x, spec.keyLight.position.y, spec.keyLight.position.z);
  keyLight.target.position.set(spec.keyLight.target.x, spec.keyLight.target.y, spec.keyLight.target.z);
  keyLight.castShadow = options.enableShadows !== false;
  if (keyLight.shadow) {
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
  }

  const rimLight = new THREE.DirectionalLight(spec.rimLight.colorHex, spec.rimLight.intensity);
  rimLight.name = 'studio_cool_cyan_hair_shoulder_rim_light';
  rimLight.position.set(spec.rimLight.position.x, spec.rimLight.position.y, spec.rimLight.position.z);
  rimLight.target.position.set(spec.rimLight.target.x, spec.rimLight.target.y, spec.rimLight.target.z);

  const fillLight = new THREE.PointLight(
    spec.woodFloorBounceFill.colorHex,
    spec.woodFloorBounceFill.intensity,
    spec.woodFloorBounceFill.distance
  );
  fillLight.name = 'studio_warm_wood_floor_bounce_fill_light';
  fillLight.position.set(
    spec.woodFloorBounceFill.position.x,
    spec.woodFloorBounceFill.position.y,
    spec.woodFloorBounceFill.position.z
  );

  scene.add(
    ambientLight,
    hemisphereFill,
    keyLight,
    keyLight.target,
    rimLight,
    rimLight.target,
    fillLight
  );

  // 2. Stepped Micro-Voxel Turntable Plinth & Avatar Mount Anchor (0 smooth primitives)
  const turntableRoot = new THREE.Group();
  turntableRoot.name = 'v19_studio_turntable_root';
  const initialYaw = Number.isFinite(Number(options.initialYawRad)) ? Number(options.initialYawRad) : 0.30;
  turntableRoot.rotation.y = initialYaw;

  const builtPlinth = buildSteppedStudioWoodAndBrassPlinth(spec.plinthStage.voxelSizeM);
  turntableRoot.add(builtPlinth.plinthMeshGroup);

  const avatarAnchor = new THREE.Group();
  avatarAnchor.name = 'v19_studio_avatar_mount_anchor';
  avatarAnchor.position.set(0, builtPlinth.plinthTopY, 0);
  turntableRoot.add(avatarAnchor);
  scene.add(turntableRoot);

  // 3. Smart Smooth Camera Dolly & Race-Height Auto-Framing State
  let activeFocusSlot = String(options.initialFocusSlot || 'full_body');
  let cameraMode = options.initialCameraMode === 'bust_closeup'
    ? 'bust_closeup'
    : resolveStudioCameraModeForFocusTarget(activeFocusSlot);
  let turntableYawRad = initialYaw;
  let targetYawRad = initialYaw;
  let autoRotateSpeedRad = Number.isFinite(Number(options.autoRotateSpeedRad))
    ? Number(options.autoRotateSpeedRad)
    : 0.0;
  let dollyTimeConstantSec = clampNum(options.dollyTimeConstantSec ?? 0.14, 0.04, 0.60);
  let mountedSubject = null;
  let disposed = false;

  const subjectMetrics = {
    plinthTopY: builtPlinth.plinthTopY,
    subjectHeightM: 1.68,
    worldTopY: builtPlinth.plinthTopY + 1.68,
    bustFocusY: builtPlinth.plinthTopY + 1.38,
    fullBodyFocusY: builtPlinth.plinthTopY + 0.88
  };

  const computeFramingTarget = (mode = cameraMode) => {
    const h = clampNum(subjectMetrics.subjectHeightM, 0.82, 2.45);
    const base = subjectMetrics.plinthTopY;
    if (mode === 'bust_closeup') {
      // Head, hair/hat crown, facial morphs, eyes & upper chest lapels fill golden upper-center frame
      const headChestY = subjectMetrics.bustFocusY;
      const closeupSpanM = clampNum(h * 0.36, 0.42, 0.76);
      const fovDeg = 32;
      const halfTan = Math.tan((fovDeg * 0.5 * Math.PI) / 180);
      const distZ = clampNum((closeupSpanM * 0.56) / halfTan, 0.72, 1.38);
      return {
        mode: 'bust_closeup',
        position: { x: 0.0, y: headChestY + closeupSpanM * 0.08, z: distZ },
        lookAt: { x: 0.0, y: headChestY - closeupSpanM * 0.04, z: 0.0 },
        fovDeg
      };
    }
    // Golden-ratio 0.618 full-body framing from boots/plinth up through feathered hat plumes
    const fovDeg = 36;
    const halfTan = Math.tan((fovDeg * 0.5 * Math.PI) / 180);
    const paddedSpanM = h * 1.18 + 0.14;
    const distZ = clampNum((paddedSpanM * 0.52) / halfTan, 1.72, 3.45);
    const centerFocusY = base + h * 0.535;
    return {
      mode: 'full_body',
      position: { x: 0.0, y: base + h * 0.595, z: distZ },
      lookAt: { x: 0.0, y: centerFocusY, z: 0.0 },
      fovDeg
    };
  };

  let targetFraming = computeFramingTarget(cameraMode);
  const liveCamPos = new THREE.Vector3(
    targetFraming.position.x,
    targetFraming.position.y,
    targetFraming.position.z
  );
  const liveLookAt = new THREE.Vector3(
    targetFraming.lookAt.x,
    targetFraming.lookAt.y,
    targetFraming.lookAt.z
  );
  let liveFovDeg = targetFraming.fovDeg;

  const commitCameraTransform = () => {
    camera.position.copy(liveCamPos);
    if (Math.abs(camera.fov - liveFovDeg) > 1e-4) {
      camera.fov = liveFovDeg;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(liveLookAt);
    camera.updateMatrixWorld(true);
  };
  commitCameraTransform();

  const refreshLightTargetsToSubject = () => {
    keyLight.target.position.set(0, subjectMetrics.bustFocusY * 0.82, 0);
    rimLight.target.position.set(0, subjectMetrics.bustFocusY * 0.88, 0);
    keyLight.target.updateMatrixWorld(true);
    rimLight.target.updateMatrixWorld(true);
  };
  refreshLightTargetsToSubject();

  const recomputeSubjectMetrics = (subjectObj) => {
    if (!subjectObj || !subjectObj.isObject3D) return subjectMetrics;
    subjectObj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(subjectObj);
    if (box.isEmpty()) return subjectMetrics;
    const size = new THREE.Vector3();
    box.getSize(size);
    const rawH = clampNum(size.y, 0.72, 2.55);
    const stanceSpan = clampNum(Math.max(size.x, size.z), 0.30, 1.15);

    subjectMetrics.subjectHeightM = rawH;
    subjectMetrics.worldTopY = box.max.y;

    // Prefer explicit headPivot world Y when present on HeroicMiniatureRig or CharacterCreation preview
    let resolvedHeadY = null;
    const rigRef = subjectObj.userData?.rig;
    const headNode = rigRef?.headPivot || subjectObj.userData?.headGroup || subjectObj.getObjectByName?.('headPivot');
    if (headNode && headNode.isObject3D) {
      const wp = new THREE.Vector3();
      headNode.updateMatrixWorld(true);
      headNode.getWorldPosition(wp);
      if (Number.isFinite(wp.y)) {
        resolvedHeadY = wp.y + rawH * 0.085;
      }
    }
    subjectMetrics.bustFocusY = resolvedHeadY !== null
      ? clampNum(resolvedHeadY, box.min.y + rawH * 0.58, box.max.y - 0.06)
      : box.min.y + rawH * 0.81;
    subjectMetrics.fullBodyFocusY = box.min.y + rawH * 0.52;

    const discScale = clampNum(
      (stanceSpan * 0.56) / spec.plinthStage.contactShadowRadiusM,
      0.58,
      1.32
    );
    builtPlinth.contactShadowDisc.scale.set(discScale, 1.0, discScale);
    refreshLightTargetsToSubject();
    targetFraming = computeFramingTarget(cameraMode);
    return subjectMetrics;
  };

  const mountCharacterSubject = (subjectObj, mountOpts = {}) => {
    if (disposed || !subjectObj || !subjectObj.isObject3D) return null;
    if (mountedSubject && mountedSubject !== subjectObj && mountedSubject.parent === avatarAnchor) {
      avatarAnchor.remove(mountedSubject);
    }
    // If caller passed a CharacterFaceAndBodyMorphSculptor3D preview root that already includes its own plinth,
    // hide its inner plinth so the studio wood-and-brass turntable plinth anchors the soles cleanly.
    const innerPlinth = subjectObj.getObjectByName?.('cc_turntable_plinth');
    if (innerPlinth) {
      innerPlinth.visible = false;
    }

    subjectObj.position.set(0, 0, 0);
    avatarAnchor.add(subjectObj);
    avatarAnchor.updateMatrixWorld(true);

    if (mountOpts.groundSolesToPlinth !== false) {
      const preBox = new THREE.Box3().setFromObject(subjectObj);
      if (!preBox.isEmpty() && Number.isFinite(preBox.min.y)) {
        const deltaY = builtPlinth.plinthTopY - preBox.min.y;
        subjectObj.position.y += deltaY;
      }
    }

    mountedSubject = subjectObj;
    recomputeSubjectMetrics(subjectObj);
    if (mountOpts.immediateCamera === true) {
      liveCamPos.set(targetFraming.position.x, targetFraming.position.y, targetFraming.position.z);
      liveLookAt.set(targetFraming.lookAt.x, targetFraming.lookAt.y, targetFraming.lookAt.z);
      liveFovDeg = targetFraming.fovDeg;
      commitCameraTransform();
    }
    return subjectObj;
  };

  const setCameraMode = (nextMode, modeOpts = {}) => {
    cameraMode = nextMode === 'bust_closeup' ? 'bust_closeup' : 'full_body';
    targetFraming = computeFramingTarget(cameraMode);
    if (modeOpts.immediate === true) {
      liveCamPos.set(targetFraming.position.x, targetFraming.position.y, targetFraming.position.z);
      liveLookAt.set(targetFraming.lookAt.x, targetFraming.lookAt.y, targetFraming.lookAt.z);
      liveFovDeg = targetFraming.fovDeg;
      commitCameraTransform();
    }
    return { ...targetFraming };
  };

  const focusSlotOrSection = (slotOrStepId, focusOpts = {}) => {
    activeFocusSlot = String(slotOrStepId ?? 'full_body');
    const resolvedMode = resolveStudioCameraModeForFocusTarget(slotOrStepId);
    return setCameraMode(resolvedMode, focusOpts);
  };

  const setTurntableYawRad = (yawRad, immediate = false) => {
    const clean = Number.isFinite(Number(yawRad)) ? Number(yawRad) : 0;
    targetYawRad = clean;
    if (immediate) {
      turntableYawRad = clean;
      turntableRoot.rotation.y = clean;
    }
    return targetYawRad;
  };

  const rotateByDragDeltaPx = (deltaXPx, sensitivity = 0.0115) => {
    const step = (Number(deltaXPx) || 0) * sensitivity;
    return setTurntableYawRad(targetYawRad + step, false);
  };

  const update = (dtSec = 0.016) => {
    if (disposed) return null;
    const dt = clampNum(dtSec, 0.0005, 0.25);
    const alpha = 1.0 - Math.exp(-dt / dollyTimeConstantSec);

    if (autoRotateSpeedRad !== 0) {
      targetYawRad += autoRotateSpeedRad * dt;
    }
    turntableYawRad += (targetYawRad - turntableYawRad) * Math.min(1.0, 1.0 - Math.exp(-dt / 0.065));
    turntableRoot.rotation.y = turntableYawRad;

    liveCamPos.x += (targetFraming.position.x - liveCamPos.x) * alpha;
    liveCamPos.y += (targetFraming.position.y - liveCamPos.y) * alpha;
    liveCamPos.z += (targetFraming.position.z - liveCamPos.z) * alpha;

    liveLookAt.x += (targetFraming.lookAt.x - liveLookAt.x) * alpha;
    liveLookAt.y += (targetFraming.lookAt.y - liveLookAt.y) * alpha;
    liveLookAt.z += (targetFraming.lookAt.z - liveLookAt.z) * alpha;

    liveFovDeg += (targetFraming.fovDeg - liveFovDeg) * alpha;
    commitCameraTransform();

    return {
      cameraMode,
      activeFocusSlot,
      turntableYawRad,
      cameraPosition: { x: liveCamPos.x, y: liveCamPos.y, z: liveCamPos.z },
      lookAtTarget: { x: liveLookAt.x, y: liveLookAt.y, z: liveLookAt.z },
      fovDeg: liveFovDeg
    };
  };

  const getStudioSnapshot = () => ({
    isolatedFromWorldWeatherAndTime: Boolean(scene.userData?.isolatedFromWorldWeatherAndTime),
    cameraMode,
    activeFocusSlot,
    turntableYawRad: Number(turntableYawRad.toFixed(4)),
    cameraPosition: {
      x: Number(liveCamPos.x.toFixed(4)),
      y: Number(liveCamPos.y.toFixed(4)),
      z: Number(liveCamPos.z.toFixed(4))
    },
    targetCameraPosition: { ...targetFraming.position },
    lookAtTarget: {
      x: Number(liveLookAt.x.toFixed(4)),
      y: Number(liveLookAt.y.toFixed(4)),
      z: Number(liveLookAt.z.toFixed(4))
    },
    fovDeg: Number(liveFovDeg.toFixed(3)),
    subjectHeightM: Number(subjectMetrics.subjectHeightM.toFixed(4)),
    lights: {
      keyLightIntensity: keyLight.intensity,
      keyLightColorHex: keyLight.color.getHex(),
      rimLightIntensity: rimLight.intensity,
      rimLightColorHex: rimLight.color.getHex(),
      woodBounceFillIntensity: fillLight.intensity,
      woodBounceFillColorHex: fillLight.color.getHex(),
      ambientIntensity: ambientLight.intensity
    }
  });

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (mountedSubject && mountedSubject.parent === avatarAnchor) {
      avatarAnchor.remove(mountedSubject);
    }
    mountedSubject = null;
    for (const g of builtPlinth.ownedGeometries) {
      if (g && typeof g.dispose === 'function') g.dispose();
    }
    for (const m of builtPlinth.ownedMaterials) {
      if (m && typeof m.dispose === 'function') m.dispose();
    }
    scene.remove(
      turntableRoot,
      ambientLight,
      hemisphereFill,
      keyLight,
      keyLight.target,
      rimLight,
      rimLight.target,
      fillLight
    );
  };

  if (options.subject && options.subject.isObject3D) {
    mountCharacterSubject(options.subject, { immediateCamera: true });
  }

  return {
    scene,
    camera,
    turntableRoot,
    avatarAnchor,
    plinthGroup: builtPlinth.plinthMeshGroup,
    contactShadowDisc: builtPlinth.contactShadowDisc,
    lights: {
      ambientLight,
      hemisphereFill,
      keyLight,
      rimLight,
      fillLight
    },
    mountCharacterSubject,
    recomputeSubjectMetrics,
    focusSlotOrSection,
    setCameraMode,
    setTurntableYawRad,
    rotateByDragDeltaPx,
    update,
    getStudioSnapshot,
    dispose
  };
}

/* ============================================================================
 * SECTION 5: D&D 5e BOUNDED 27-POINT BUY & CHARACTER RULE BUILDER
 * (`CharacterCreationRuleBuilder` — Strict 8 <= Final Ability <= 17)
 * ========================================================================== */

export const ABILITY_KEYS_6 = Object.freeze(['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']);

export const ABILITY_LABELS_ZH = Object.freeze({
  STR: '力量',
  DEX: '敏捷',
  CON: '体质',
  INT: '智力',
  WIS: '感知',
  CHA: '魅力'
});

export const POINT_BUY_BUDGET_27 = 27;
export const STANDARD_ARRAY_6 = Object.freeze([15, 14, 13, 12, 10, 8]);
export const MIN_CREATION_ABILITY = 8;
export const MAX_POINT_BUY_BASE = 15;
export const MAX_CREATION_FINAL_ABILITY = 17;

export const POINT_BUY_COST_TABLE = Object.freeze({
  8: 0,
  9: 1,
  10: 2,
  11: 3,
  12: 4,
  13: 5,
  14: 7,
  15: 9
});

export function computeAbilityModifier(score) {
  return Math.floor((clampNum(score, 1, 30) - 10) / 2);
}

export class CharacterCreationRuleBuilder {
  constructor(initialConfig = {}) {
    this.characterName = String(initialConfig.characterName || '艾林').trim() || '艾林';
    const resolvedInitRaceId = initialConfig.raceId ? resolveCanonicalRaceId(initialConfig.raceId) : 'human';
    this.raceId = EXPANDED_PLAYABLE_RACES[resolvedInitRaceId] ? resolvedInitRaceId : 'human';
    const raceObj = EXPANDED_PLAYABLE_RACES[this.raceId];
    const resolvedInitSubId = initialConfig.subraceId ? resolveLegacyRaceAlias(initialConfig.subraceId) : null;
    this.subraceId = resolvedInitSubId && raceObj?.subraces?.some((s) => s.id === resolvedInitSubId)
      ? resolvedInitSubId
      : (raceObj?.subraces?.[0]?.id ?? null);
    this.classId = EXPANDED_CLASSES[initialConfig.classId] ? initialConfig.classId : 'fighter';
    const clsObj = EXPANDED_CLASSES[this.classId];
    this.subclassId = initialConfig.subclassId && clsObj?.subclasses?.some((s) => s.id === initialConfig.subclassId)
      ? initialConfig.subclassId
      : (clsObj?.subclasses?.[0]?.id ?? null);
    this.originId = findByIdOrFirst(ORIGIN_BACKGROUNDS_8, initialConfig.originId).id;
    this.factionId = findByIdOrFirst(
      STARTING_ALLEGIANCE_FACTIONS_6,
      initialConfig.factionId ?? initialConfig.allegianceFactionId
    ).id;
    this.startingSkills = Array.isArray(initialConfig.startingSkills)
      ? [...initialConfig.startingSkills]
      : [];
    this.abilityMode = initialConfig.abilityMode === 'standard_array' ? 'standard_array' : 'point_buy_27';
    this.baseAbilities = { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 };
    this.applyRecommendedClassAllocation(this.classId);
  }

  getRacialAbilityBonuses(raceId = this.raceId, subraceId = this.subraceId) {
    const bonuses = { STR: 0, DEX: 0, CON: 0, INT: 0, WIS: 0, CHA: 0 };
    const { race, subrace } = resolveRaceAndSubrace(raceId, subraceId);
    if (race?.abilityBonuses) {
      for (const k of ABILITY_KEYS_6) {
        bonuses[k] += Number(race.abilityBonuses[k] || 0);
      }
    }
    if (subrace?.abilityBonuses) {
      for (const k of ABILITY_KEYS_6) {
        bonuses[k] += Number(subrace.abilityBonuses[k] || 0);
      }
    }
    return bonuses;
  }

  _clampBaseToRespectFinal17(bonuses = this.getRacialAbilityBonuses()) {
    for (const k of ABILITY_KEYS_6) {
      const maxAllowedBase = Math.min(MAX_POINT_BUY_BASE, MAX_CREATION_FINAL_ABILITY - (bonuses[k] || 0));
      this.baseAbilities[k] = clampNum(Math.round(this.baseAbilities[k]), MIN_CREATION_ABILITY, Math.max(MIN_CREATION_ABILITY, maxAllowedBase));
    }
  }

  setRace(raceId, subraceId = null) {
    const canonicalRaceId = EXPANDED_PLAYABLE_RACES[raceId]
      ? raceId
      : (EXPANDED_PLAYABLE_RACES[resolveLegacyRaceAlias(raceId)] ? resolveLegacyRaceAlias(raceId) : null);
    if (!canonicalRaceId) return false;
    this.raceId = canonicalRaceId;
    const r = EXPANDED_PLAYABLE_RACES[canonicalRaceId];
    const mappedSubId = subraceId ? resolveLegacyRaceAlias(subraceId) : null;
    if (mappedSubId && r.subraces?.some((s) => s.id === mappedSubId)) {
      this.subraceId = mappedSubId;
    } else {
      this.subraceId = r.subraces?.[0]?.id ?? null;
    }
    this._clampBaseToRespectFinal17();
    return true;
  }

  setClass(classId, subclassId = null) {
    if (!EXPANDED_CLASSES[classId]) return false;
    this.classId = classId;
    const clsObj = EXPANDED_CLASSES[classId];
    if (subclassId && clsObj?.subclasses?.some((s) => s.id === subclassId)) {
      this.subclassId = subclassId;
    } else {
      this.subclassId = clsObj?.subclasses?.[0]?.id ?? null;
    }
    return true;
  }

  setSubclass(subclassId) {
    const clsObj = EXPANDED_CLASSES[this.classId];
    if (!clsObj || !Array.isArray(clsObj.subclasses)) return false;
    const hit = clsObj.subclasses.find((s) => s.id === subclassId);
    if (!hit) return false;
    this.subclassId = hit.id;
    return true;
  }

  setStartingSkills(skills = []) {
    if (!Array.isArray(skills)) return false;
    this.startingSkills = Array.from(
      new Set(skills.filter((sk) => typeof sk === 'string' && sk.trim().length > 0).map((sk) => sk.trim()))
    );
    return true;
  }

  setOrigin(originId) {
    const hit = ORIGIN_BACKGROUNDS_8.find((o) => o.id === originId);
    if (!hit) return false;
    this.originId = hit.id;
    return true;
  }

  setAllegianceFaction(factionId) {
    const hit = STARTING_ALLEGIANCE_FACTIONS_6.find((f) => f.id === factionId);
    if (!hit) return false;
    this.factionId = hit.id;
    return true;
  }

  getSpentPoints(baseObj = this.baseAbilities) {
    let spent = 0;
    for (const k of ABILITY_KEYS_6) {
      const v = clampNum(Math.round(baseObj[k] ?? 8), MIN_CREATION_ABILITY, MAX_POINT_BUY_BASE);
      spent += POINT_BUY_COST_TABLE[v] ?? 0;
    }
    return spent;
  }

  getRemainingPoints() {
    if (this.abilityMode === 'standard_array') return 0;
    return Math.max(0, POINT_BUY_BUDGET_27 - this.getSpentPoints());
  }

  getFinalAbilities() {
    const bonuses = this.getRacialAbilityBonuses();
    const out = {};
    for (const k of ABILITY_KEYS_6) {
      const raw = (this.baseAbilities[k] || MIN_CREATION_ABILITY) + (bonuses[k] || 0);
      out[k] = clampNum(raw, MIN_CREATION_ABILITY, MAX_CREATION_FINAL_ABILITY);
    }
    return out;
  }

  canAdjustAbility(abilityKey, delta) {
    if (!ABILITY_KEYS_6.includes(abilityKey)) return false;
    if (this.abilityMode !== 'point_buy_27') return false;
    const cur = this.baseAbilities[abilityKey];
    const next = cur + (delta > 0 ? 1 : -1);
    if (next < MIN_CREATION_ABILITY || next > MAX_POINT_BUY_BASE) return false;
    const bonuses = this.getRacialAbilityBonuses();
    if (next + (bonuses[abilityKey] || 0) > MAX_CREATION_FINAL_ABILITY) return false;
    const nextCost = (this.getSpentPoints() - POINT_BUY_COST_TABLE[cur]) + POINT_BUY_COST_TABLE[next];
    return nextCost <= POINT_BUY_BUDGET_27;
  }

  adjustAbility(abilityKey, delta) {
    if (!this.canAdjustAbility(abilityKey, delta)) return false;
    this.baseAbilities[abilityKey] += delta > 0 ? 1 : -1;
    return true;
  }

  setAbilityMode(mode) {
    this.abilityMode = mode === 'standard_array' ? 'standard_array' : 'point_buy_27';
    this.applyRecommendedClassAllocation(this.classId);
    return this.abilityMode;
  }

  swapStandardArrayAbilities(keyA, keyB) {
    if (!ABILITY_KEYS_6.includes(keyA) || !ABILITY_KEYS_6.includes(keyB) || keyA === keyB) {
      return false;
    }
    const bonuses = this.getRacialAbilityBonuses();
    const aVal = this.baseAbilities[keyA];
    const bVal = this.baseAbilities[keyB];
    if (bVal + (bonuses[keyA] || 0) > MAX_CREATION_FINAL_ABILITY) return false;
    if (aVal + (bonuses[keyB] || 0) > MAX_CREATION_FINAL_ABILITY) return false;
    this.baseAbilities[keyA] = bVal;
    this.baseAbilities[keyB] = aVal;
    return true;
  }

  applyRecommendedClassAllocation(classId = this.classId) {
    const pres = CLASS_CARD_PRESENTATION[classId] || CLASS_CARD_PRESENTATION.fighter;
    const rec = pres.recommendedBase27;
    const bonuses = this.getRacialAbilityBonuses();

    // Rank abilities by class priority descending
    const rankedKeys = [...ABILITY_KEYS_6].sort((a, b) => (rec[b] || 10) - (rec[a] || 10));

    if (this.abilityMode === 'standard_array') {
      const pool = [...STANDARD_ARRAY_6];
      const assigned = {};
      for (const key of rankedKeys) {
        const maxBase = MAX_CREATION_FINAL_ABILITY - (bonuses[key] || 0);
        let pickIdx = pool.findIndex((v) => v <= maxBase);
        if (pickIdx === -1) pickIdx = pool.length - 1;
        const val = pool.splice(pickIdx, 1)[0];
        assigned[key] = Math.min(val, Math.max(MIN_CREATION_ABILITY, maxBase));
      }
      this.baseAbilities = assigned;
      return this.getFinalAbilities();
    }

    // 27-Point Buy: start from class template clamped to final <= 17, then spend remaining budget cleanly
    for (const k of ABILITY_KEYS_6) {
      const maxBase = Math.min(MAX_POINT_BUY_BASE, MAX_CREATION_FINAL_ABILITY - (bonuses[k] || 0));
      this.baseAbilities[k] = clampNum(rec[k] ?? 10, MIN_CREATION_ABILITY, Math.max(MIN_CREATION_ABILITY, maxBase));
    }

    // Top up remaining points in priority order without ever exceeding final 17 or 27 points
    let guard = 0;
    while (this.getRemainingPoints() > 0 && guard < 40) {
      guard++;
      let progressed = false;
      for (const k of rankedKeys) {
        if (this.canAdjustAbility(k, 1)) {
          this.baseAbilities[k] += 1;
          progressed = true;
          break;
        }
      }
      if (!progressed) break;
    }
    return this.getFinalAbilities();
  }

  validateCreationBounds() {
    const finalScores = this.getFinalAbilities();
    const spent = this.getSpentPoints();
    const origin = findByIdOrFirst(ORIGIN_BACKGROUNDS_8, this.originId);
    const faction = findByIdOrFirst(STARTING_ALLEGIANCE_FACTIONS_6, this.factionId);
    const violations = [];

    for (const k of ABILITY_KEYS_6) {
      const b = this.baseAbilities[k];
      const f = finalScores[k];
      if (!Number.isFinite(b) || b < MIN_CREATION_ABILITY || b > MAX_POINT_BUY_BASE) {
        violations.push(`base_${k}_out_of_range:${b}`);
      }
      if (!Number.isFinite(f) || f < MIN_CREATION_ABILITY || f > MAX_CREATION_FINAL_ABILITY) {
        violations.push(`final_${k}_out_of_range:${f}`);
      }
    }
    if (this.abilityMode === 'point_buy_27' && (spent < 0 || spent > POINT_BUY_BUDGET_27)) {
      violations.push(`point_buy_budget_exceeded:${spent}`);
    }
    if (origin.startingGoldGp < 15 || origin.startingGoldGp > 45) {
      violations.push(`origin_gold_out_of_range:${origin.startingGoldGp}`);
    }

    return {
      valid: violations.length === 0,
      violations,
      abilityMode: this.abilityMode,
      spentPoints: spent,
      remainingPoints: this.getRemainingPoints(),
      baseAbilities: { ...this.baseAbilities },
      racialBonuses: this.getRacialAbilityBonuses(),
      finalAbilities: finalScores,
      originId: origin.id,
      factionId: faction.id
    };
  }

  toCharacterDraft(morphSpec = {}) {
    const validation = this.validateCreationBounds();
    if (!validation.valid) {
      throw new Error(`Character creation bounds invalid: ${validation.violations.join(',')}`);
    }
    const { subrace } = resolveRaceAndSubrace(this.raceId, this.subraceId);
    const resolvedSubraceId = subrace?.id || this.subraceId || null;
    const appearanceMorph = buildCanonicalAppearanceMorph({
      ...morphSpec,
      raceId: this.raceId,
      subraceId: resolvedSubraceId,
      lineageKind: morphSpec.lineageKind || RACE_CARD_PRESENTATION[this.raceId]?.lineageKind
    });
    const bodyProfile = buildCanonicalBodyProfile({
      raceId: this.raceId,
      bodyBuildId: appearanceMorph.bodyBuildId,
      heightScale: appearanceMorph.heightScale
    });
    const origin = findByIdOrFirst(ORIGIN_BACKGROUNDS_8, this.originId);
    const mergedSkills = Array.from(
      new Set([...(this.startingSkills || []), ...(origin?.bonusSkills || [])])
    );

    return {
      name: this.characterName,
      raceId: this.raceId,
      subraceId: resolvedSubraceId,
      classId: this.classId,
      subclassId: this.subclassId || null,
      originId: origin.id,
      allegianceFactionId: this.factionId,
      abilities: { ...validation.finalAbilities },
      bodyProfile,
      appearanceMorph,
      startingSkills: mergedSkills
    };
  }

  buildFinalCharacterRecord(morphSpec = {}) {
    const validation = this.validateCreationBounds();
    if (!validation.valid) {
      throw new Error(`Character creation bounds invalid: ${validation.violations.join(',')}`);
    }

    const origin = findByIdOrFirst(ORIGIN_BACKGROUNDS_8, this.originId);
    const faction = findByIdOrFirst(STARTING_ALLEGIANCE_FACTIONS_6, this.factionId);
    const { race, subrace } = resolveRaceAndSubrace(this.raceId, this.subraceId);
    const resolvedSubraceId = subrace?.id || this.subraceId || null;

    // Build level-1 character sheet with baseAbilities before race, then enforce exact bounded finalAbilities
    const character = buildExpandedClassCharacter({
      id: 'player_protagonist_v19',
      name: this.characterName,
      classId: this.classId,
      subclassId: this.subclassId,
      subraceId: resolvedSubraceId,
      level: 1,
      raceId: this.raceId,
      baseAbilities: { ...this.baseAbilities },
      position: { ...faction.spawnWorldPos }
    });

    const canonicalAppearance = buildCanonicalAppearanceMorph({
      ...morphSpec,
      raceId: this.raceId,
      subraceId: resolvedSubraceId,
      lineageKind: morphSpec.lineageKind || RACE_CARD_PRESENTATION[this.raceId]?.lineageKind
    });
    const canonicalBodyProfile = buildCanonicalBodyProfile({
      raceId: this.raceId,
      bodyBuildId: canonicalAppearance.bodyBuildId,
      heightScale: canonicalAppearance.heightScale
    });
    const { inventory, equipped } = buildStarterInventoryAndEquipment({
      classId: this.classId,
      originId: origin.id,
      allegianceFactionId: faction.id
    });

    // Enforce strict <= 17 ceiling on exported character sheet and canonical contract fields
    character.level = 1;
    character.abilities = { ...validation.finalAbilities };
    character.baseAbilitiesBeforeRace = { ...this.baseAbilities };
    character.raceId = this.raceId;
    character.raceNameZh = race?.nameZh || RACE_CARD_PRESENTATION[this.raceId]?.titleZh || resolveTerm('race.human');
    character.subraceId = resolvedSubraceId;
    character.subraceNameZh = subrace?.nameZh || null;
    character.subclassId = character.subclassId || this.subclassId || null;
    character.originId = origin.id;
    character.originNameZh = origin.fullNameZh;
    character.allegianceFactionId = faction.id;
    character.allegianceFactionNameZh = faction.fullNameZh;
    character.startingSettlementId = faction.startingSettlementId;
    character.startingSettlementZh = faction.startingSettlementZh;
    character.spawnWorldPos = { ...faction.spawnWorldPos };
    character.goldGp = origin.startingGoldGp;
    character.bodyProfile = canonicalBodyProfile;
    character.appearanceMorph = canonicalAppearance;
    character.inventory = inventory;
    character.equipped = equipped;
    character.startingCivilianOutfitZh = faction.regionalOutfitNameZh;
    character.startingKitItems = [...origin.startingItems, faction.regionalOutfitNameZh];

    // Scrub any legacy aliases if present
    delete character.gold;
    delete character.balance;
    delete character.money;
    delete character.backgroundOriginId;

    const mergedSkills = new Set([
      ...(character.skills || []),
      ...(this.startingSkills || []),
      ...origin.bonusSkills
    ]);
    character.skills = Array.from(mergedSkills);

    const check = validateCharacterRecord(character);
    if (!check.ok) {
      throw new Error(
        `CharacterRecord failed contract validation: ${check.errors.map((e) => `${e.path}:${e.code}`).join(', ')}`
      );
    }

    _PRIVATE_CHARACTER_FACTION_RAPPORT.set(character, { ...faction._hiddenAffinitySeed });
    return character;
  }
}

/* ============================================================================
 * SECTION 6: ULTRA-LOW-DENSITY FOUR-STEP CHARACTER CREATION STUDIO UI
 * (`CharacterCreationStudioController`)
 * ========================================================================== */

export const CREATION_STEPS_4 = Object.freeze([
  Object.freeze({ step: 1, id: 'step_1_race_physique', tabLabelZh: '1. 种族与体魄' }),
  Object.freeze({ step: 2, id: 'step_2_face_hair', tabLabelZh: '2. 容貌与发型' }),
  Object.freeze({ step: 3, id: 'step_3_class_abilities', tabLabelZh: '3. 职业与六维' }),
  Object.freeze({ step: 4, id: 'step_4_origin_faction', tabLabelZh: '4. 出身与阵营' })
]);

export function getCharacterCreationStudioCss() {
  return `
.v19-cc-studio-shell {
  position: relative;
  display: grid;
  grid-template-rows: auto 1fr auto;
  width: 100%;
  height: 100%;
  min-height: 620px;
  color: #f3ead8;
  font-family: "Songti SC", "STSong", "Noto Serif SC", Georgia, serif;
  box-sizing: border-box;
  user-select: none;
}
.v19-cc-top-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  background: linear-gradient(180deg, #16120e 0%, #0e0b08 100%);
  border-bottom: 1px solid rgba(198, 162, 98, 0.38);
}
.v19-cc-step-tab {
  height: 32px;
  padding: 0 14px;
  background: #1a140f;
  border: 1px solid rgba(198, 162, 98, 0.34);
  border-radius: 4px;
  color: #bfb095;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}
.v19-cc-step-tab.is-active {
  background: linear-gradient(180deg, #542414 0%, #2c1209 100%);
  border-color: #f2c56b;
  color: #fff6e0;
}
.v19-cc-main-arena {
  display: grid;
  grid-template-columns: 292px minmax(320px, 1fr) 292px;
  gap: 14px;
  padding: 12px 16px;
  align-items: stretch;
  min-height: 0;
}
.v19-cc-side-rail {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  background: linear-gradient(180deg, rgba(24, 19, 14, 0.96) 0%, rgba(14, 11, 8, 0.98) 100%);
  border: 1px solid rgba(198, 162, 98, 0.42);
  border-radius: 6px;
  overflow-y: auto;
  max-height: 74vh;
  box-sizing: border-box;
}
.v19-cc-rail-heading {
  margin: 0;
  font-size: 12.5px;
  font-weight: 800;
  color: #e7c682;
  letter-spacing: 0.03em;
}
.v19-cc-center-stage {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  border: 1px solid rgba(198, 162, 98, 0.24);
  border-radius: 6px;
  background: radial-gradient(circle at 50% 62%, rgba(40, 31, 20, 0.35), rgba(10, 9, 8, 0.15));
  cursor: grab;
}
.v19-cc-stage-viewport {
  width: 100%;
  flex: 1 1 auto;
  min-height: 380px;
  position: relative;
}
.v19-cc-stage-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 10px;
  background: #120f0b;
  border: 1px solid rgba(198, 162, 98, 0.38);
  border-radius: 999px;
}
.v19-cc-mini-btn {
  height: 26px;
  padding: 0 10px;
  background: #1f1812;
  border: 1px solid rgba(198, 162, 98, 0.4);
  border-radius: 999px;
  color: #eadbc0;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}
.v19-cc-mini-btn.is-active {
  background: #4d2213;
  border-color: #f0c268;
  color: #fff5de;
}
.v19-cc-card-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.v19-cc-option-card {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  gap: 9px;
  align-items: center;
  padding: 7px 9px;
  background: radial-gradient(circle at 22% 55%, rgba(44, 34, 22, 0.92), rgba(18, 14, 11, 0.96));
  border: 1px solid rgba(198, 162, 98, 0.34);
  border-radius: 5px;
  text-align: left;
  color: #f3ead8;
  cursor: pointer;
}
.v19-cc-option-card.is-selected {
  border-color: #f2c56b;
  background: radial-gradient(circle at 22% 55%, rgba(76, 52, 28, 0.96), rgba(26, 18, 12, 0.98));
  box-shadow: inset 0 0 0 1px rgba(245, 208, 128, 0.44);
}
.v19-cc-card-icon-slot {
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 50% 62%, rgba(44, 34, 22, 0.92), rgba(18, 14, 11, 0.96));
  border: 1px solid rgba(198, 162, 98, 0.34);
  border-radius: 4px;
}
.v19-cc-card-title {
  font-size: 13px;
  font-weight: 800;
  color: #f8eed9;
  line-height: 1.25;
}
.v19-cc-card-desc {
  font-size: 11px;
  color: #bfb094;
  line-height: 1.32;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.v19-cc-compact-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.v19-cc-grid-chip {
  height: 28px;
  padding: 0 4px;
  background: #18130e;
  border: 1px solid rgba(198, 162, 98, 0.32);
  border-radius: 4px;
  color: #dfd1b8;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.v19-cc-grid-chip.is-selected {
  background: #4e2314;
  border-color: #f2c56b;
  color: #fff6e0;
}
.v19-cc-swatch-row {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.v19-cc-color-dot {
  width: 22px;
  height: 22px;
  padding: 0;
  border-radius: 50%;
  border: 1.5px solid rgba(214, 180, 114, 0.42);
  cursor: pointer;
}
.v19-cc-color-dot.is-selected {
  border: 2px solid #fff3cf;
  box-shadow: 0 0 0 2px #d8a24a;
}
.v19-cc-slider-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  color: #d8c8ab;
}
.v19-cc-ability-row {
  display: grid;
  grid-template-columns: 42px 26px 1fr 26px;
  align-items: center;
  gap: 6px;
  padding: 5px 7px;
  background: #15100c;
  border: 1px solid rgba(198, 162, 98, 0.28);
  border-radius: 4px;
}
.v19-cc-step-btn {
  width: 24px;
  height: 24px;
  background: #241b13;
  border: 1px solid rgba(198, 162, 98, 0.48);
  border-radius: 3px;
  color: #f5e7cb;
  font-weight: 800;
  cursor: pointer;
}
.v19-cc-step-btn:disabled {
  opacity: 0.36;
  cursor: not-allowed;
}
.v19-cc-bottom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px;
  background: #120e0a;
  border-top: 1px solid rgba(198, 162, 98, 0.36);
}
.v19-cc-name-input {
  height: 32px;
  width: 164px;
  padding: 0 10px;
  background: #19130e;
  border: 1px solid rgba(198, 162, 98, 0.48);
  border-radius: 4px;
  color: #fff4dc;
  font-size: 13px;
}
`;
}

export class CharacterCreationStudioController {
  constructor(options = {}) {
    this.sculptor = options.sculptor || new CharacterFaceAndBodyMorphSculptor3D(options);
    this.rules = options.rules || new CharacterCreationRuleBuilder(options);
    this.currentStep = clampNum(Math.round(options.initialStep ?? 1), 1, 4);

    this.morphState = {
      heightScale: HEIGHT_SCALE_DEFAULT,
      bodyBuild: 'balanced',
      faceStyle: OPTION3_FACE_STYLE_ID,
      skinToneId: SKIN_TONES_10[2].id,
      faceShapeId: FACE_JAW_SHAPES_12[0].id,
      hairstyleId: HAIRSTYLES_20[0].id,
      hairColorId: HAIR_COLORS_16[1].id,
      eyeStyleId: EYE_STYLES_AND_COLORS_12[0].id,
      facialMarkId: FACIAL_MARKS_AND_BEARDS_12[0].id,
      option3FaceShapeId: OPTION3_FACE_SHAPES_8[0].id,
      option3HairstyleId: OPTION3_HAIRSTYLES_20[0].id,
      option3BeardId: OPTION3_BEARDS_8[0].id,
      option3HairColorId: OPTION3_HAIR_COLORS_16[1].id,
      option3EyebrowId: OPTION3_EYEBROWS_10[0].id,
      option3EyeShapeId: OPTION3_EYE_SHAPES_10[0].id,
      option3IrisColorId: OPTION3_IRIS_COLORS_16[0].id,
      option3NoseStyleId: OPTION3_NOSES_8[0].id,
      option3MouthStyleId: OPTION3_MOUTHS_8[0].id,
      option3LipColorId: OPTION3_LIP_COLORS_12[0].id,
      expressionId: 'neutral',
      blinkProgress: 0,
      racialFeatures: {}
    };

    this.containerEl = null;
    this.onFinalize = typeof options.onFinalize === 'function' ? options.onFinalize : null;
    this._dragging = false;
    this._lastPointerX = 0;
    this._boundHandlers = null;
    this.studioRig3D = options.studioRig3D || null;
  }

  getCombinedMorphSpec() {
    return {
      raceId: this.rules.raceId,
      subraceId: this.rules.subraceId,
      originId: this.rules.originId,
      factionId: this.rules.factionId,
      ...this.morphState,
      racialFeatures: { ...this.morphState.racialFeatures }
    };
  }

  attachTurntableStudioRig3D(studioOpts = {}) {
    if (!this.studioRig3D) {
      this.studioRig3D = createCharacterTurntableStudioRig3D({
        initialFocusSlot: this.currentStep === 2 ? 'step_2_face_hair' : 'full_body',
        ...studioOpts
      });
    }
    const preview = this.sculptor.activePreviewGroup || this.rebuildPreview3D();
    this.studioRig3D.mountCharacterSubject(preview, { immediateCamera: false });
    return this.studioRig3D;
  }

  rebuildPreview3D() {
    if (this.sculptor.activePreviewGroup) {
      this.sculptor.disposePreviewGroup(this.sculptor.activePreviewGroup);
    }
    const built = this.sculptor.buildCharacterPreview3D(this.getCombinedMorphSpec());
    if (this.studioRig3D) {
      this.studioRig3D.mountCharacterSubject(built, { immediateCamera: false });
    }
    return built;
  }

  setStep(stepNum) {
    this.currentStep = clampNum(Math.round(stepNum), 1, 4);
    const autoMode = this.currentStep === 2 ? 'bust_closeup' : 'full_body';
    this.sculptor.cameraMode = autoMode;
    if (this.studioRig3D) {
      this.studioRig3D.focusSlotOrSection(this.currentStep);
    }
    this._refreshDomIfMounted();
    return this.currentStep;
  }

  nextStep() {
    return this.setStep(this.currentStep + 1);
  }

  prevStep() {
    return this.setStep(this.currentStep - 1);
  }

  selectRace(raceId, subraceId = null) {
    if (!this.rules.setRace(raceId, subraceId)) return false;
    this.morphState.racialFeatures = {};
    this.rebuildPreview3D();
    this._refreshDomIfMounted();
    return true;
  }

  setBodyStature(patch = {}) {
    if (patch.heightScale !== undefined) {
      this.morphState.heightScale = clampNum(patch.heightScale, HEIGHT_SCALE_MIN, HEIGHT_SCALE_MAX);
    }
    const incomingBuild = patch.bodyBuild ?? patch.bodyBuildId;
    if (incomingBuild && toCanonicalBodyBuildId(incomingBuild, { strict: true })) {
      this.morphState.bodyBuild = toLegacySculptorBodyBuild(incomingBuild);
    }
    if (patch.skinToneId && SKIN_TONES_10.some((s) => s.id === patch.skinToneId)) {
      this.morphState.skinToneId = patch.skinToneId;
    }
    if (patch.racialFeatures && typeof patch.racialFeatures === 'object') {
      this.morphState.racialFeatures = {
        ...this.morphState.racialFeatures,
        ...patch.racialFeatures
      };
    }
    this.rebuildPreview3D();
    this._refreshDomIfMounted();
    return this.getCombinedMorphSpec();
  }

  setFaceAndHair(patch = {}) {
    if (patch.faceShapeId && FACE_JAW_SHAPES_12.some((f) => f.id === patch.faceShapeId)) {
      this.morphState.faceShapeId = patch.faceShapeId;
    }
    if (patch.hairstyleId && HAIRSTYLES_20.some((h) => h.id === patch.hairstyleId)) {
      this.morphState.hairstyleId = patch.hairstyleId;
    }
    if (patch.hairColorId && HAIR_COLORS_16.some((c) => c.id === patch.hairColorId)) {
      this.morphState.hairColorId = patch.hairColorId;
    }
    if (patch.eyeStyleId && EYE_STYLES_AND_COLORS_12.some((e) => e.id === patch.eyeStyleId)) {
      this.morphState.eyeStyleId = patch.eyeStyleId;
    }
    if (patch.facialMarkId && FACIAL_MARKS_AND_BEARDS_12.some((m) => m.id === patch.facialMarkId)) {
      this.morphState.facialMarkId = patch.facialMarkId;
    }
    if (patch.option3FaceShapeId && OPTION3_FACE_SHAPES_8.some((p) => p.id === patch.option3FaceShapeId)) {
      this.morphState.option3FaceShapeId = patch.option3FaceShapeId;
    }
    if (patch.option3HairstyleId && OPTION3_HAIRSTYLES_20.some((p) => p.id === patch.option3HairstyleId)) {
      this.morphState.option3HairstyleId = patch.option3HairstyleId;
    }
    if (patch.option3BeardId && OPTION3_BEARDS_8.some((p) => p.id === patch.option3BeardId)) {
      this.morphState.option3BeardId = patch.option3BeardId;
    }
    if (patch.option3HairColorId && OPTION3_HAIR_COLORS_16.some((p) => p.id === patch.option3HairColorId)) {
      this.morphState.option3HairColorId = patch.option3HairColorId;
    }
    if (patch.option3EyebrowId && OPTION3_EYEBROWS_10.some((p) => p.id === patch.option3EyebrowId)) {
      this.morphState.option3EyebrowId = patch.option3EyebrowId;
    }
    if (patch.option3EyeShapeId && OPTION3_EYE_SHAPES_10.some((p) => p.id === patch.option3EyeShapeId)) {
      this.morphState.option3EyeShapeId = patch.option3EyeShapeId;
    }
    if (patch.option3IrisColorId && OPTION3_IRIS_COLORS_16.some((p) => p.id === patch.option3IrisColorId)) {
      this.morphState.option3IrisColorId = patch.option3IrisColorId;
    }
    if (patch.option3NoseStyleId && OPTION3_NOSES_8.some((p) => p.id === patch.option3NoseStyleId)) {
      this.morphState.option3NoseStyleId = patch.option3NoseStyleId;
    }
    if (patch.option3MouthStyleId && OPTION3_MOUTHS_8.some((p) => p.id === patch.option3MouthStyleId)) {
      this.morphState.option3MouthStyleId = patch.option3MouthStyleId;
    }
    if (patch.option3LipColorId && OPTION3_LIP_COLORS_12.some((p) => p.id === patch.option3LipColorId)) {
      this.morphState.option3LipColorId = patch.option3LipColorId;
    }
    if (patch.expressionId && OPTION3_EXPRESSION_IDS_12.includes(patch.expressionId)) {
      this.morphState.expressionId = patch.expressionId;
    }
    this.rebuildPreview3D();
    this._refreshDomIfMounted();
    return this.getCombinedMorphSpec();
  }

  setExpression(expressionId) {
    if (!OPTION3_EXPRESSION_IDS_12.includes(expressionId)) return false;
    this.morphState.expressionId = expressionId;
    this.rebuildPreview3D();
    this._refreshDomIfMounted();
    return true;
  }

  randomizeAppearance(seed = Date.now()) {
    const rng = createDeterministicRng(seed);
    const pick = (arr) => arr[Math.floor(rng() * arr.length) % arr.length];
    this.morphState.faceShapeId = pick(FACE_JAW_SHAPES_12).id;
    this.morphState.hairstyleId = pick(HAIRSTYLES_20).id;
    this.morphState.hairColorId = pick(HAIR_COLORS_16).id;
    this.morphState.eyeStyleId = pick(EYE_STYLES_AND_COLORS_12).id;
    this.morphState.facialMarkId = pick(FACIAL_MARKS_AND_BEARDS_12).id;
    this.morphState.skinToneId = pick(SKIN_TONES_10).id;
    this.morphState.option3FaceShapeId = pick(OPTION3_FACE_SHAPES_8).id;
    this.morphState.option3HairstyleId = pick(OPTION3_HAIRSTYLES_20).id;
    this.morphState.option3BeardId = pick(OPTION3_BEARDS_8).id;
    this.morphState.option3HairColorId = pick(OPTION3_HAIR_COLORS_16).id;
    this.morphState.option3EyebrowId = pick(OPTION3_EYEBROWS_10).id;
    this.morphState.option3EyeShapeId = pick(OPTION3_EYE_SHAPES_10).id;
    this.morphState.option3IrisColorId = pick(OPTION3_IRIS_COLORS_16).id;
    this.morphState.option3NoseStyleId = pick(OPTION3_NOSES_8).id;
    this.morphState.option3MouthStyleId = pick(OPTION3_MOUTHS_8).id;
    this.morphState.option3LipColorId = pick(OPTION3_LIP_COLORS_12).id;
    this.morphState.bodyBuild = pick(BODY_BUILDS_3).id;
    this.morphState.heightScale = Number((HEIGHT_SCALE_MIN + rng() * (HEIGHT_SCALE_MAX - HEIGHT_SCALE_MIN)).toFixed(2));
    this.rebuildPreview3D();
    this._refreshDomIfMounted();
    return this.getCombinedMorphSpec();
  }

  selectClass(classId) {
    if (!this.rules.setClass(classId)) return false;
    this.rules.applyRecommendedClassAllocation(classId);
    this._refreshDomIfMounted();
    return true;
  }

  selectOrigin(originId) {
    if (!this.rules.setOrigin(originId)) return false;
    this.rebuildPreview3D();
    this._refreshDomIfMounted();
    return true;
  }

  selectAllegianceFaction(factionId) {
    if (!this.rules.setAllegianceFaction(factionId)) return false;
    this.rebuildPreview3D();
    this._refreshDomIfMounted();
    return true;
  }

  setCameraMode(mode) {
    this.sculptor.cameraMode = mode === 'bust_closeup' ? 'bust_closeup' : 'full_body';
    if (this.studioRig3D) {
      this.studioRig3D.setCameraMode(this.sculptor.cameraMode);
    }
    this._refreshDomIfMounted();
    return this.sculptor.getCameraFramingPreset(this.sculptor.cameraMode);
  }

  focusWardrobeOrMorphSlot(slotOrSectionId) {
    const resolvedMode = resolveStudioCameraModeForFocusTarget(slotOrSectionId);
    return this.setCameraMode(resolvedMode);
  }

  _renderLowDensityOptionCard({ actionAttr, itemId, selected, iconId, titleZh, cardDescZh }) {
    const iconHtml = renderVoxelIconImgHtml(iconId, 34, 'voxel-iso-icon--sm');
    const selCls = selected ? ' is-selected' : '';
    return `<button type="button" class="v19-cc-option-card${selCls}" data-cc-card="1" ${actionAttr}="${escapeHtmlAttr(itemId)}">
      <span class="v19-cc-card-icon-slot">${iconHtml}</span>
      <span class="v19-cc-card-copy">
        <div class="v19-cc-card-title">${escapeHtmlAttr(titleZh)}</div>
        <div class="v19-cc-card-desc">${escapeHtmlAttr(cardDescZh)}</div>
      </span>
    </button>`;
  }

  _renderStep1RailsHtml() {
    const norm = this.sculptor.normalizeMorphSpec(this.getCombinedMorphSpec());
    const raceKeys = Object.keys(EXPANDED_PLAYABLE_RACES);
    const raceCardsHtml = raceKeys.map((rKey) => {
      const pres = RACE_CARD_PRESENTATION[rKey] || {
        titleZh: (EXPANDED_PLAYABLE_RACES[rKey]?.nameZh || '旅人').slice(0, 4),
        iconId: 'arm_travel_cloak_brooch',
        cardDescZh: '踏足烬冠大陆的冒险旅人。'
      };
      return this._renderLowDensityOptionCard({
        actionAttr: 'data-select-race',
        itemId: rKey,
        selected: this.rules.raceId === rKey,
        iconId: pres.iconId,
        titleZh: pres.titleZh,
        cardDescZh: pres.cardDescZh
      });
    }).join('');

    const curRace = EXPANDED_PLAYABLE_RACES[this.rules.raceId];
    const subraces = Array.isArray(curRace?.subraces) ? curRace.subraces : [];
    const subraceStripHtml = subraces.length > 0
      ? `<div class="v19-cc-rail-heading">血脉分支</div>
         <div class="v19-cc-compact-grid">
           ${subraces.map((sr) => `<button type="button" class="v19-cc-grid-chip${this.rules.subraceId === sr.id ? ' is-selected' : ''}" data-select-subrace="${escapeHtmlAttr(sr.id)}">${escapeHtmlAttr((sr.nameZh || sr.name).slice(0, 5))}</button>`).join('')}
         </div>`
      : '';

    const buildChips = BODY_BUILDS_3.map((b) => (
      `<button type="button" class="v19-cc-grid-chip${norm.bodyBuild === b.id ? ' is-selected' : ''}" data-select-build="${b.id}">${b.titleZh}</button>`
    )).join('');

    const skinDots = SKIN_TONES_10.map((sk) => (
      `<button type="button" class="v19-cc-color-dot${norm.skinToneId === sk.id ? ' is-selected' : ''}" style="background:${sk.hex};" data-select-skin="${sk.id}" title="${escapeHtmlAttr(sk.nameZh)}" aria-label="${escapeHtmlAttr(sk.nameZh)}"></button>`
    )).join('');

    let lineageSliders = '';
    if (norm.lineageKind === 'elven' || norm.lineageKind === 'smallfolk_fey') {
      lineageSliders += `<label class="v19-cc-slider-row"><span>长耳倾角</span><input type="range" min="0" max="1" step="0.05" value="${norm.racialFeatures.elfEarAngle}" data-morph-slider="elfEarAngle" /></label>`;
    }
    if (norm.lineageKind === 'beastkin_wolf' || norm.lineageKind === 'beastkin_cat') {
      lineageSliders += `<label class="v19-cc-slider-row"><span>兽耳毛簇</span><input type="range" min="0.2" max="1" step="0.05" value="${norm.racialFeatures.beastEarTuft}" data-morph-slider="beastEarTuft" /></label>`;
      lineageSliders += `<label class="v19-cc-slider-row"><span>尾巴蓬松</span><input type="range" min="0.1" max="1" step="0.05" value="${norm.racialFeatures.tailFluffiness}" data-morph-slider="tailFluffiness" /></label>`;
    }
    if (norm.lineageKind === 'dwarven') {
      lineageSliders += `<label class="v19-cc-slider-row"><span>编胡铜环</span><input type="range" min="0" max="3" step="1" value="${norm.racialFeatures.dwarfBeardRings}" data-morph-slider="dwarfBeardRings" /></label>`;
    }
    if (norm.lineageKind === 'horned_tailed' || norm.lineageKind === 'draconic') {
      lineageSliders += `<label class="v19-cc-slider-row"><span>角冠形态</span><input type="range" min="0" max="3" step="1" value="${norm.racialFeatures.hornCrownStyle}" data-morph-slider="hornCrownStyle" /></label>`;
      lineageSliders += `<label class="v19-cc-slider-row"><span>龙尾粗细</span><input type="range" min="0.1" max="1" step="0.05" value="${norm.racialFeatures.tailFluffiness}" data-morph-slider="tailFluffiness" /></label>`;
    }

    return {
      leftHtml: `<h3 class="v19-cc-rail-heading">选择种族</h3><div class="v19-cc-card-list">${raceCardsHtml}</div>`,
      rightHtml: `
        ${subraceStripHtml}
        <h3 class="v19-cc-rail-heading">体格与身高</h3>
        <div class="v19-cc-compact-grid">${buildChips}</div>
        <label class="v19-cc-slider-row">
          <span>身高 ${norm.heightScale.toFixed(2)}x</span>
          <input type="range" min="${HEIGHT_SCALE_MIN}" max="${HEIGHT_SCALE_MAX}" step="0.01" value="${norm.heightScale}" data-stature-height="1" />
        </label>
        <h3 class="v19-cc-rail-heading">肤色</h3>
        <div class="v19-cc-swatch-row">${skinDots}</div>
        ${lineageSliders ? `<h3 class="v19-cc-rail-heading">血统特征</h3>${lineageSliders}` : ''}
      `
    };
  }

  _renderStep2RailsHtml() {
    const faceChips = OPTION3_FACE_SHAPES_8.map((f) => (
      `<button type="button" class="v19-cc-grid-chip${this.morphState.option3FaceShapeId === f.id ? ' is-selected' : ''}" data-select-opt3-face="${f.id}">${f.labelZh}</button>`
    )).join('');

    const hairChips = OPTION3_HAIRSTYLES_20.map((h) => (
      `<button type="button" class="v19-cc-grid-chip${this.morphState.option3HairstyleId === h.id ? ' is-selected' : ''}" data-select-opt3-hair="${h.id}">${h.labelZh}</button>`
    )).join('');

    const beardChips = OPTION3_BEARDS_8.map((bd) => (
      `<button type="button" class="v19-cc-grid-chip${this.morphState.option3BeardId === bd.id ? ' is-selected' : ''}" data-select-opt3-beard="${bd.id}">${bd.labelZh}</button>`
    )).join('');

    const hairColorDots = OPTION3_HAIR_COLORS_16.map((hc) => (
      `<button type="button" class="v19-cc-color-dot${this.morphState.option3HairColorId === hc.id ? ' is-selected' : ''}" style="background:${hc.baseHex};" data-select-opt3-hair-color="${hc.id}" title="${escapeHtmlAttr(hc.labelZh)}" aria-label="${escapeHtmlAttr(hc.labelZh)}"></button>`
    )).join('');

    const browChips = OPTION3_EYEBROWS_10.map((br) => (
      `<button type="button" class="v19-cc-grid-chip${this.morphState.option3EyebrowId === br.id ? ' is-selected' : ''}" data-select-opt3-brow="${br.id}">${br.labelZh}</button>`
    )).join('');

    const eyeShapeChips = OPTION3_EYE_SHAPES_10.map((es) => (
      `<button type="button" class="v19-cc-grid-chip${this.morphState.option3EyeShapeId === es.id ? ' is-selected' : ''}" data-select-opt3-eye-shape="${es.id}">${es.labelZh}</button>`
    )).join('');

    const irisDots = OPTION3_IRIS_COLORS_16.map((ic) => (
      `<button type="button" class="v19-cc-color-dot${this.morphState.option3IrisColorId === ic.id ? ' is-selected' : ''}" style="background:${ic.irisHex};" data-select-opt3-iris="${ic.id}" title="${escapeHtmlAttr(ic.labelZh)}" aria-label="${escapeHtmlAttr(ic.labelZh)}"></button>`
    )).join('');

    const noseChips = OPTION3_NOSES_8.map((ns) => (
      `<button type="button" class="v19-cc-grid-chip${this.morphState.option3NoseStyleId === ns.id ? ' is-selected' : ''}" data-select-opt3-nose="${ns.id}">${ns.labelZh}</button>`
    )).join('');

    const mouthChips = OPTION3_MOUTHS_8.map((mo) => (
      `<button type="button" class="v19-cc-grid-chip${this.morphState.option3MouthStyleId === mo.id ? ' is-selected' : ''}" data-select-opt3-mouth="${mo.id}">${mo.labelZh}</button>`
    )).join('');

    const lipDots = OPTION3_LIP_COLORS_12.map((lp) => (
      `<button type="button" class="v19-cc-color-dot${this.morphState.option3LipColorId === lp.id ? ' is-selected' : ''}" style="background:${lp.lipHex};" data-select-opt3-lip="${lp.id}" title="${escapeHtmlAttr(lp.labelZh)}" aria-label="${escapeHtmlAttr(lp.labelZh)}"></button>`
    )).join('');

    const exprChips = OPTION3_EXPRESSION_IDS_12.map((eid) => {
      const ep = OPTION3_EXPRESSION_PRESETS_12[eid];
      return `<button type="button" class="v19-cc-grid-chip${this.morphState.expressionId === eid ? ' is-selected' : ''}" data-select-expression="${eid}">${ep.labelZh}</button>`;
    }).join('');

    return {
      leftHtml: `
        <h3 class="v19-cc-rail-heading">脸型</h3>
        <div class="v19-cc-compact-grid">${faceChips}</div>
        <h3 class="v19-cc-rail-heading">发型</h3>
        <div class="v19-cc-compact-grid">${hairChips}</div>
        <h3 class="v19-cc-rail-heading">胡须</h3>
        <div class="v19-cc-compact-grid">${beardChips}</div>
        <h3 class="v19-cc-rail-heading">发色</h3>
        <div class="v19-cc-swatch-row">${hairColorDots}</div>
      `,
      rightHtml: `
        <h3 class="v19-cc-rail-heading">眉毛</h3>
        <div class="v19-cc-compact-grid">${browChips}</div>
        <h3 class="v19-cc-rail-heading">眼睛</h3>
        <div class="v19-cc-compact-grid">${eyeShapeChips}</div>
        <h3 class="v19-cc-rail-heading">瞳色</h3>
        <div class="v19-cc-swatch-row">${irisDots}</div>
        <h3 class="v19-cc-rail-heading">鼻子</h3>
        <div class="v19-cc-compact-grid">${noseChips}</div>
        <h3 class="v19-cc-rail-heading">嘴巴</h3>
        <div class="v19-cc-compact-grid">${mouthChips}</div>
        <h3 class="v19-cc-rail-heading">唇色</h3>
        <div class="v19-cc-swatch-row">${lipDots}</div>
        <h3 class="v19-cc-rail-heading">神态表情</h3>
        <div class="v19-cc-compact-grid">${exprChips}</div>
      `
    };
  }

  _renderStep3RailsHtml() {
    const classCardsHtml = EXPANDED_CLASS_LIST.map((cls) => {
      const pres = CLASS_CARD_PRESENTATION[cls.id] || {
        titleZh: (cls.nameZh || cls.id).slice(0, 4),
        iconId: 'wpn_longsword',
        cardDescZh: '习练战技秘术的冒险行者。'
      };
      return this._renderLowDensityOptionCard({
        actionAttr: 'data-select-class',
        itemId: cls.id,
        selected: this.rules.classId === cls.id,
        iconId: pres.iconId,
        titleZh: pres.titleZh,
        cardDescZh: pres.cardDescZh
      });
    }).join('');

    const bonuses = this.rules.getRacialAbilityBonuses();
    const finals = this.rules.getFinalAbilities();
    const remPts = this.rules.getRemainingPoints();

    const abilityRowsHtml = ABILITY_KEYS_6.map((k) => {
      const base = this.rules.baseAbilities[k];
      const bonus = bonuses[k] || 0;
      const finalVal = finals[k];
      const mod = computeAbilityModifier(finalVal);
      const modStr = mod >= 0 ? `+${mod}` : `${mod}`;
      const bonusStr = bonus > 0 ? `+${bonus}` : '';
      const canDec = this.rules.canAdjustAbility(k, -1);
      const canInc = this.rules.canAdjustAbility(k, 1);

      return `<div class="v19-cc-ability-row" data-ability-row="${k}">
        <span>${ABILITY_LABELS_ZH[k]}</span>
        <button type="button" class="v19-cc-step-btn" data-ability-dec="${k}" ${canDec ? '' : 'disabled'}>-</button>
        <span style="text-align:center;font-variant-numeric:tabular-nums;">
          <strong>${finalVal}</strong> <small style="color:#b8a78a;">(${base}${bonusStr} / ${modStr})</small>
        </span>
        <button type="button" class="v19-cc-step-btn" data-ability-inc="${k}" ${canInc ? '' : 'disabled'}>+</button>
      </div>`;
    }).join('');

    return {
      leftHtml: `<h3 class="v19-cc-rail-heading">选择职业</h3><div class="v19-cc-card-list">${classCardsHtml}</div>`,
      rightHtml: `
        <h3 class="v19-cc-rail-heading">六维配点（上限 17）</h3>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="v19-cc-mini-btn${this.rules.abilityMode === 'point_buy_27' ? ' is-active' : ''}" data-ability-mode="point_buy_27">27点购点</button>
          <button type="button" class="v19-cc-mini-btn${this.rules.abilityMode === 'standard_array' ? ' is-active' : ''}" data-ability-mode="standard_array">标准数组</button>
          <button type="button" class="v19-cc-mini-btn" data-ability-recommend="1">职业推荐</button>
        </div>
        <div style="font-size:11.5px;color:#dfc58f;">剩余点数：<strong>${remPts}</strong> / ${POINT_BUY_BUDGET_27}</div>
        <div class="v19-cc-card-list">${abilityRowsHtml}</div>
      `
    };
  }

  _renderStep4RailsHtml() {
    const originCardsHtml = ORIGIN_BACKGROUNDS_8.map((org) => (
      this._renderLowDensityOptionCard({
        actionAttr: 'data-select-origin',
        itemId: org.id,
        selected: this.rules.originId === org.id,
        iconId: org.iconId,
        titleZh: org.titleZh,
        cardDescZh: org.cardDescZh
      })
    )).join('');

    const factionCardsHtml = STARTING_ALLEGIANCE_FACTIONS_6.map((fac) => (
      this._renderLowDensityOptionCard({
        actionAttr: 'data-select-faction',
        itemId: fac.id,
        selected: this.rules.factionId === fac.id,
        iconId: fac.iconId,
        titleZh: fac.titleZh,
        cardDescZh: fac.cardDescZh
      })
    )).join('');

    return {
      leftHtml: `<h3 class="v19-cc-rail-heading">尘世出身</h3><div class="v19-cc-card-list">${originCardsHtml}</div>`,
      rightHtml: `<h3 class="v19-cc-rail-heading">初始阵营与地域</h3><div class="v19-cc-card-list">${factionCardsHtml}</div>`
    };
  }

  renderStepHtml(stepNum = this.currentStep) {
    const step = clampNum(Math.round(stepNum), 1, 4);
    const tabsHtml = CREATION_STEPS_4.map((st) => (
      `<button type="button" class="v19-cc-step-tab${st.step === step ? ' is-active' : ''}" data-cc-step="${st.step}">${st.tabLabelZh}</button>`
    )).join('');

    let rails;
    if (step === 1) rails = this._renderStep1RailsHtml();
    else if (step === 2) rails = this._renderStep2RailsHtml();
    else if (step === 3) rails = this._renderStep3RailsHtml();
    else rails = this._renderStep4RailsHtml();

    const camMode = this.sculptor.cameraMode;
    const activeOrigin = findByIdOrFirst(ORIGIN_BACKGROUNDS_8, this.rules.originId);
    const activeFaction = findByIdOrFirst(STARTING_ALLEGIANCE_FACTIONS_6, this.rules.factionId);

    return `<section class="v19-cc-studio-shell" data-current-step="${step}">
      <header class="v19-cc-top-steps" role="tablist">${tabsHtml}</header>
      <div class="v19-cc-main-arena">
        <aside class="v19-cc-side-rail v19-cc-left-rail">${rails.leftHtml}</aside>
        <main class="v19-cc-center-stage" data-cc-turntable-stage="1">
          <div class="v19-cc-stage-viewport" data-cc-3d-mount="1"></div>
          <div class="v19-cc-stage-controls">
            <button type="button" class="v19-cc-mini-btn${camMode === 'bust_closeup' ? ' is-active' : ''}" data-cc-cam="bust_closeup">半身特写</button>
            <button type="button" class="v19-cc-mini-btn${camMode === 'full_body' ? ' is-active' : ''}" data-cc-cam="full_body">全身总览</button>
            <button type="button" class="v19-cc-mini-btn" data-cc-randomize="1">随机容貌</button>
          </div>
        </main>
        <aside class="v19-cc-side-rail v19-cc-right-rail">${rails.rightHtml}</aside>
      </div>
      <footer class="v19-cc-bottom-bar">
        <div style="display:flex;align-items:center;gap:8px;">
          <label for="v19-cc-char-name" style="font-size:12px;color:#d6c4a3;">姓名</label>
          <input id="v19-cc-char-name" class="v19-cc-name-input" type="text" maxlength="16" value="${escapeHtmlAttr(this.rules.characterName)}" data-cc-name-input="1" />
          <span style="font-size:11.5px;color:#b8a78a;">${escapeHtmlAttr(activeFaction.startingSettlementZh)} / ${activeOrigin.startingGoldGp} GP</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${step > 1 ? `<button type="button" class="v19-secondary-action-btn" data-cc-prev="1">上一步</button>` : ''}
          ${step < 4
            ? `<button type="button" class="v19-primary-action-btn" data-cc-next="1">下一步</button>`
            : `<button type="button" class="v19-primary-action-btn" data-cc-finalize="1">踏入烬冠大陆</button>`}
        </div>
      </footer>
    </section>`;
  }

  renderFullStudioHtml() {
    return this.renderStepHtml(this.currentStep);
  }

  _refreshDomIfMounted() {
    if (!this.containerEl) return;
    this.containerEl.innerHTML = this.renderStepHtml(this.currentStep);
  }

  mount(containerEl) {
    if (!containerEl) return this;
    this.unmount();
    this.containerEl = containerEl;
    if (!this.sculptor.activePreviewGroup) {
      this.rebuildPreview3D();
    }
    this._refreshDomIfMounted();

    const onClick = (ev) => {
      const target = ev.target?.closest?.('button');
      if (!target) return;
      if (target.dataset.ccStep) this.setStep(Number(target.dataset.ccStep));
      else if (target.dataset.ccPrev) this.prevStep();
      else if (target.dataset.ccNext) this.nextStep();
      else if (target.dataset.selectRace) this.selectRace(target.dataset.selectRace);
      else if (target.dataset.selectSubrace) this.selectRace(this.rules.raceId, target.dataset.selectSubrace);
      else if (target.dataset.selectBuild) this.setBodyStature({ bodyBuild: target.dataset.selectBuild });
      else if (target.dataset.selectSkin) this.setBodyStature({ skinToneId: target.dataset.selectSkin });
      else if (target.dataset.selectFace) this.setFaceAndHair({ faceShapeId: target.dataset.selectFace });
      else if (target.dataset.selectHair) this.setFaceAndHair({ hairstyleId: target.dataset.selectHair });
      else if (target.dataset.selectHairColor) this.setFaceAndHair({ hairColorId: target.dataset.selectHairColor });
      else if (target.dataset.selectEye) this.setFaceAndHair({ eyeStyleId: target.dataset.selectEye });
      else if (target.dataset.selectMark) this.setFaceAndHair({ facialMarkId: target.dataset.selectMark });
      else if (target.dataset.selectOpt3Face) this.setFaceAndHair({ option3FaceShapeId: target.dataset.selectOpt3Face });
      else if (target.dataset.selectOpt3Hair) this.setFaceAndHair({ option3HairstyleId: target.dataset.selectOpt3Hair });
      else if (target.dataset.selectOpt3Beard) this.setFaceAndHair({ option3BeardId: target.dataset.selectOpt3Beard });
      else if (target.dataset.selectOpt3HairColor) this.setFaceAndHair({ option3HairColorId: target.dataset.selectOpt3HairColor });
      else if (target.dataset.selectOpt3Brow) this.setFaceAndHair({ option3EyebrowId: target.dataset.selectOpt3Brow });
      else if (target.dataset.selectOpt3EyeShape) this.setFaceAndHair({ option3EyeShapeId: target.dataset.selectOpt3EyeShape });
      else if (target.dataset.selectOpt3Iris) this.setFaceAndHair({ option3IrisColorId: target.dataset.selectOpt3Iris });
      else if (target.dataset.selectOpt3Nose) this.setFaceAndHair({ option3NoseStyleId: target.dataset.selectOpt3Nose });
      else if (target.dataset.selectOpt3Mouth) this.setFaceAndHair({ option3MouthStyleId: target.dataset.selectOpt3Mouth });
      else if (target.dataset.selectOpt3Lip) this.setFaceAndHair({ option3LipColorId: target.dataset.selectOpt3Lip });
      else if (target.dataset.selectExpression) this.setExpression(target.dataset.selectExpression);
      else if (target.dataset.selectClass) this.selectClass(target.dataset.selectClass);
      else if (target.dataset.abilityMode) { this.rules.setAbilityMode(target.dataset.abilityMode); this._refreshDomIfMounted(); }
      else if (target.dataset.abilityRecommend) { this.rules.applyRecommendedClassAllocation(); this._refreshDomIfMounted(); }
      else if (target.dataset.abilityInc) { this.rules.adjustAbility(target.dataset.abilityInc, 1); this._refreshDomIfMounted(); }
      else if (target.dataset.abilityDec) { this.rules.adjustAbility(target.dataset.abilityDec, -1); this._refreshDomIfMounted(); }
      else if (target.dataset.selectOrigin) this.selectOrigin(target.dataset.selectOrigin);
      else if (target.dataset.selectFaction) this.selectAllegianceFaction(target.dataset.selectFaction);
      else if (target.dataset.ccCam) this.setCameraMode(target.dataset.ccCam);
      else if (target.dataset.ccRandomize) this.randomizeAppearance();
      else if (target.dataset.ccFinalize) {
        const record = this.finalizeCharacterSheet();
        if (this.onFinalize) this.onFinalize(record);
      }
    };

    const onInput = (ev) => {
      const el = ev.target;
      if (!el || !el.dataset) return;
      if (el.dataset.ccNameInput) {
        this.rules.characterName = String(el.value || '').trim() || '艾林';
      } else if (el.dataset.statureHeight) {
        this.setBodyStature({ heightScale: Number(el.value) });
      } else if (el.dataset.morphSlider) {
        this.setBodyStature({
          racialFeatures: { [el.dataset.morphSlider]: Number(el.value) }
        });
      }
    };

    const onPointerDown = (ev) => {
      if (!ev.target?.closest?.('[data-cc-turntable-stage]') || ev.target?.closest?.('button')) return;
      this._dragging = true;
      this._lastPointerX = Number(ev.clientX) || 0;
    };

    const onPointerMove = (ev) => {
      if (!this._dragging) return;
      const x = Number(ev.clientX) || 0;
      const dx = x - this._lastPointerX;
      this._lastPointerX = x;
      this.sculptor.rotateByDragDeltaPx(dx);
    };

    const onPointerUp = () => {
      this._dragging = false;
    };

    containerEl.addEventListener('click', onClick);
    containerEl.addEventListener('input', onInput);
    containerEl.addEventListener('pointerdown', onPointerDown);
    containerEl.addEventListener('pointermove', onPointerMove);
    containerEl.addEventListener('pointerup', onPointerUp);
    this._boundHandlers = { onClick, onInput, onPointerDown, onPointerMove, onPointerUp };
    return this;
  }

  unmount() {
    if (this.containerEl && this._boundHandlers) {
      const h = this._boundHandlers;
      this.containerEl.removeEventListener('click', h.onClick);
      this.containerEl.removeEventListener('input', h.onInput);
      this.containerEl.removeEventListener('pointerdown', h.onPointerDown);
      this.containerEl.removeEventListener('pointermove', h.onPointerMove);
      this.containerEl.removeEventListener('pointerup', h.onPointerUp);
    }
    this._boundHandlers = null;
    this.containerEl = null;
  }

  toCharacterDraft() {
    const normMorph = this.sculptor.normalizeMorphSpec(this.getCombinedMorphSpec());
    return this.rules.toCharacterDraft(normMorph);
  }

  finalizeCharacterSheet() {
    const normMorph = this.sculptor.normalizeMorphSpec(this.getCombinedMorphSpec());
    return this.rules.buildFinalCharacterRecord(normMorph);
  }
}

export default {
  FACE_JAW_SHAPES_12,
  HAIRSTYLES_20,
  HAIR_COLORS_16,
  EYE_STYLES_AND_COLORS_12,
  FACIAL_MARKS_AND_BEARDS_12,
  SKIN_TONES_10,
  BODY_BUILDS_3,
  CANONICAL_BODY_BUILD_IDS,
  ORIGIN_BACKGROUNDS_8,
  ORIGIN_STARTER_INVENTORY_CATALOG,
  CLASS_STARTER_EQUIPMENT_CATALOG,
  STARTING_ALLEGIANCE_FACTIONS_6,
  CREATION_STEPS_4,
  toCanonicalBodyBuildId,
  toLegacySculptorBodyBuild,
  computeAppearanceMorphHash,
  buildCanonicalBodyProfile,
  buildCanonicalAppearanceMorph,
  buildStarterInventoryAndEquipment,
  validateBodyProfile,
  validateAppearanceMorph,
  validateCharacterRecord,
  CharacterFaceAndBodyMorphSculptor3D,
  CharacterCreationRuleBuilder,
  CharacterCreationStudioController,
  getCharacterCreationStudioCss,
  STUDIO_THREE_POINT_DRAMATIC_LIGHTING_SPEC,
  STUDIO_WARDROBE_SLOT_CAMERA_MODE_MAP,
  resolveStudioCameraModeForFocusTarget,
  createCharacterTurntableStudioRig3D
};
