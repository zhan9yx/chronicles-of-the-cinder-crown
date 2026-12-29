/**
 * @file src/avatar/AppearancePalette.js
 * Isolated Per-Instance 15-Channel Linear/sRGB Character Appearance Palette (WP-AC25).
 *
 * Implements:
 *   - 15 canonical per-instance channels:
 *       skin_living, hair, eyebrow, beard, eye_iris, eye_sclera, tattoo_mark,
 *       cloth_primary, cloth_secondary, cloth_accent, leather, metal, fur, emissive, trim
 *   - Resolution from `data/characters/palette_sets.json` & `data/characters/steppe_outfits.json`
 *     plus validated custom sRGB hex overrides.
 *   - Exact linear-space color math (`C_final = C_palette * C_localDetail * AO`, Astra Plan 12.3).
 *   - Strict instance isolation: every instance owns private channel maps and `Float32Array`
 *     linear/sRGB blocks. Mutating Actor A can never mutate Actor B or any shared preset object.
 *   - Seamless bridge to `appearance.schema.json` `PerInstancePaletteChannels` and
 *     Steppe/Humanoid voxel sculptor option bags.
 *
 * Zero `three` imports. 100% pure deterministic ESM.
 */

import paletteSetsData from '../../data/characters/palette_sets.json' with { type: 'json' };
import steppeOutfitsData from '../../data/characters/steppe_outfits.json' with { type: 'json' };
import {
  blendLinearHex,
  clamp,
  hexNumberToString,
  linearChannelToSrgb,
  scaleLinearHex,
  srgbChannelToLinear,
} from './HumanoidBodyCage.js';

export const APPEARANCE_PALETTE_SCHEMA_VERSION = 2;

export const PALETTE_CHANNEL_NAMES = Object.freeze([
  'skin_living',
  'hair',
  'eyebrow',
  'beard',
  'eye_iris',
  'eye_sclera',
  'tattoo_mark',
  'cloth_primary',
  'cloth_secondary',
  'cloth_accent',
  'leather',
  'metal',
  'fur',
  'emissive',
  'trim',
]);

export const PALETTE_CHANNEL_COUNT = PALETTE_CHANNEL_NAMES.length;

export const PALETTE_CHANNEL_INDEX = Object.freeze(
  Object.fromEntries(PALETTE_CHANNEL_NAMES.map((name, idx) => [name, idx]))
);

export const DEFAULT_PALETTE_CHANNELS = Object.freeze({
  skin_living: '#dca57c',
  hair: '#201916',
  eyebrow: '#1e1612',
  beard: '#201916',
  eye_iris: '#a16220',
  eye_sclera: '#e6dfd3',
  tattoo_mark: '#2d4c68',
  cloth_primary: '#264666',
  cloth_secondary: '#9b2c26',
  cloth_accent: '#dca846',
  leather: '#3a2417',
  metal: '#e0ae4b',
  fur: '#764c2d',
  emissive: '#e2b25c',
  trim: '#825e3c',
});

const CHANNEL_ALIAS_MAP = Object.freeze({
  // Canonical 15 channels
  skin_living: 'skin_living',
  hair: 'hair',
  eyebrow: 'eyebrow',
  beard: 'beard',
  eye_iris: 'eye_iris',
  eye_sclera: 'eye_sclera',
  tattoo_mark: 'tattoo_mark',
  cloth_primary: 'cloth_primary',
  cloth_secondary: 'cloth_secondary',
  cloth_accent: 'cloth_accent',
  leather: 'leather',
  metal: 'metal',
  fur: 'fur',
  emissive: 'emissive',
  trim: 'trim',
  // Schema / sculptor / recipe aliases
  skin: 'skin_living',
  skin_base: 'skin_living',
  skinBase: 'skin_living',
  skinToneHex: 'skin_living',
  skinColorHex: 'skin_living',
  hair_base: 'hair',
  hairBase: 'hair',
  hairColorHex: 'hair',
  brow: 'eyebrow',
  browColor: 'eyebrow',
  eyebrowColorHex: 'eyebrow',
  beardColor: 'beard',
  beardColorHex: 'beard',
  iris: 'eye_iris',
  iris_bright: 'eye_iris',
  irisBright: 'eye_iris',
  eyeIrisHex: 'eye_iris',
  eyeColorHex: 'eye_iris',
  sclera: 'eye_sclera',
  scleraHex: 'eye_sclera',
  tattoo: 'tattoo_mark',
  scar: 'tattoo_mark',
  tattooHex: 'tattoo_mark',
  scarHex: 'tattoo_mark',
  markColorHex: 'tattoo_mark',
  primary: 'cloth_primary',
  fabric_primary: 'cloth_primary',
  fabricPrimary: 'cloth_primary',
  fabricPrimaryHex: 'cloth_primary',
  clothPrimaryHex: 'cloth_primary',
  secondary: 'cloth_secondary',
  clothSecondaryHex: 'cloth_secondary',
  accent: 'cloth_accent',
  clothAccentHex: 'cloth_accent',
  leatherHex: 'leather',
  metalHex: 'metal',
  furHex: 'fur',
  emissiveHex: 'emissive',
  eyeGlowHex: 'emissive',
  fabric_trim: 'trim',
  fabricTrim: 'trim',
  fabricTrimHex: 'trim',
  trimHex: 'trim',
});

const FORBIDDEN_OWN_KEYS = Object.freeze(['__proto__', 'constructor', 'prototype']);
const STRICT_HEX_RE = /^(?:#|0x)?([0-9a-f]{6})$/i;

function hasOwn(obj, key) {
  return Boolean(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

function deepFreeze(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key], seen);
  }
  return Object.freeze(value);
}

function clonePlainData(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => clonePlainData(item));
  const out = {};
  for (const key of Object.keys(value)) {
    out[key] = clonePlainData(value[key]);
  }
  return out;
}

function inspectSafePlainRecord(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, reason: 'not_plain_object' };
  }
  const proto = Object.getPrototypeOf(obj);
  if (proto !== Object.prototype && proto !== null) {
    return { ok: false, reason: 'non_plain_prototype' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, reason: 'symbol_property_forbidden' };
  }
  for (let i = 0; i < FORBIDDEN_OWN_KEYS.length; i += 1) {
    if (hasOwn(obj, FORBIDDEN_OWN_KEYS[i])) {
      return { ok: false, reason: 'forbidden_prototype_key' };
    }
  }
  const names = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < names.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(obj, names[i]);
    if (!desc || !desc.enumerable || 'get' in desc || 'set' in desc) {
      return { ok: false, reason: 'accessor_or_non_enumerable_property' };
    }
  }
  return { ok: true, reason: null };
}

// Build deeply frozen immutable lookup indices so cached presets can never be mutated
const SKIN_PRESETS = deepFreeze(
  Object.fromEntries((paletteSetsData.skinPalettes || []).map((p) => [p.id, clonePlainData(p)]))
);
const HAIR_PRESETS = deepFreeze(
  Object.fromEntries((paletteSetsData.hairPalettes || []).map((p) => [p.id, clonePlainData(p)]))
);
const EYE_IRIS_PRESETS = deepFreeze(
  Object.fromEntries((paletteSetsData.eyeIrisPalettes || []).map((p) => [p.id, clonePlainData(p)]))
);
const BROW_PRESETS = deepFreeze(
  Object.fromEntries((paletteSetsData.browPalettes || []).map((p) => [p.id, clonePlainData(p)]))
);
const MARK_PRESETS = deepFreeze(
  Object.fromEntries((paletteSetsData.markPalettes || []).map((p) => [p.id, clonePlainData(p)]))
);

const mergedRegionalDyes = {};
for (const rec of paletteSetsData.regionalDyePalettes || []) {
  mergedRegionalDyes[rec.id] = clonePlainData(rec);
}
for (const [id, rec] of Object.entries(steppeOutfitsData.regionalDyePalettes || {})) {
  mergedRegionalDyes[id] = {
    ...(mergedRegionalDyes[id] || {}),
    ...clonePlainData(rec),
    id,
  };
}
const REGIONAL_DYE_PRESETS = deepFreeze(mergedRegionalDyes);

// ============================================================================
// Option-3 (1.25 cm / 16x20 Skull) Canonical Color Palettes
// (16 Hair Colors, 16 Multi-Voxel Iris Palettes, 12 Lip Colors, Skin Tones)
// ============================================================================

export const OPTION3_HAIR_COLORS_16 = Object.freeze([
  Object.freeze({ id: 'obsidian_black', labelZh: '乌木墨黑', label: 'Obsidian Black', baseHex: '#242022', highlightHex: '#463f42', shadowHex: '#151214', browHex: '#1f1b1c', beardHex: '#221e20' }),
  Object.freeze({ id: 'espresso_dark', labelZh: '浓焙深褐', label: 'Espresso Dark', baseHex: '#38261e', highlightHex: '#5c4034', shadowHex: '#231610', browHex: '#2d1e17', beardHex: '#33221b' }),
  Object.freeze({ id: 'chestnut_warm', labelZh: '暖栗棕', label: 'Warm Chestnut', baseHex: '#573626', highlightHex: '#80543d', shadowHex: '#3a2217', browHex: '#44291d', beardHex: '#4e3022' }),
  Object.freeze({ id: 'walnut_brown', labelZh: '胡桃棕', label: 'Walnut Brown', baseHex: '#6e4a32', highlightHex: '#986b4a', shadowHex: '#4c311f', browHex: '#543724', beardHex: '#63422c' }),
  Object.freeze({ id: 'copper_auburn', labelZh: '赤铜红褐', label: 'Copper Auburn', baseHex: '#984228', highlightHex: '#c45f3f', shadowHex: '#692b18', browHex: '#73311d', beardHex: '#893b24' }),
  Object.freeze({ id: 'crimson_flame', labelZh: '绯焰红', label: 'Crimson Flame', baseHex: '#ad322c', highlightHex: '#d9544a', shadowHex: '#751e1a', browHex: '#822420', beardHex: '#9b2c27' }),
  Object.freeze({ id: 'ginger_amber', labelZh: '姜琥珀', label: 'Ginger Amber', baseHex: '#c26d2d', highlightHex: '#e3924d', shadowHex: '#88491b', browHex: '#945220', beardHex: '#b06127' }),
  Object.freeze({ id: 'honey_blonde', labelZh: '蜂蜜金', label: 'Honey Blonde', baseHex: '#cfa04e', highlightHex: '#edd07c', shadowHex: '#967030', browHex: '#8f6c32', beardHex: '#bc9044' }),
  Object.freeze({ id: 'wheat_flaxen', labelZh: '麦穗浅金', label: 'Wheat Flaxen', baseHex: '#dbc384', highlightHex: '#f4e2b4', shadowHex: '#a38d58', browHex: '#947e50', beardHex: '#c7b074' }),
  Object.freeze({ id: 'ash_blonde', labelZh: '亚麻灰金', label: 'Ash Blonde', baseHex: '#b8ad94', highlightHex: '#dcd3be', shadowHex: '#837965', browHex: '#7c7260', beardHex: '#a69c84' }),
  Object.freeze({ id: 'silver_mist', labelZh: '银霜雾', label: 'Silver Mist', baseHex: '#cfd6e0', highlightHex: '#eef3f9', shadowHex: '#929ba8', browHex: '#8892a0', beardHex: '#bcc4cf' }),
  Object.freeze({ id: 'snow_white', labelZh: '霜雪白', label: 'Snow White', baseHex: '#e8e6e2', highlightHex: '#fcfbf8', shadowHex: '#b0aea9', browHex: '#9e9c98', beardHex: '#dad8d3' }),
  Object.freeze({ id: 'iron_slate', labelZh: '铁岩灰', label: 'Iron Slate', baseHex: '#5e6672', highlightHex: '#858fa0', shadowHex: '#3d434c', browHex: '#484f59', beardHex: '#545c67' }),
  Object.freeze({ id: 'midnight_indigo', labelZh: '午夜靛蓝', label: 'Midnight Indigo', baseHex: '#273859', highlightHex: '#415b8c', shadowHex: '#172238', browHex: '#1f2d47', beardHex: '#233250' }),
  Object.freeze({ id: 'forest_pine', labelZh: '松林深翠', label: 'Forest Pine', baseHex: '#2c5944', highlightHex: '#468265', shadowHex: '#1b3a2c', browHex: '#224535', beardHex: '#274f3c' }),
  Object.freeze({ id: 'amethyst_dusk', labelZh: '暮紫晶', label: 'Amethyst Dusk', baseHex: '#5c3e75', highlightHex: '#845ea6', shadowHex: '#3b264d', browHex: '#472f5c', beardHex: '#523769' }),
]);

export const OPTION3_IRIS_COLORS_16 = Object.freeze([
  Object.freeze({ id: 'sapphire_blue', labelZh: '蓝宝石', label: 'Sapphire Blue', irisHex: '#3882c6', deepHex: '#1f4e82', brightHex: '#62abf0', scleraHex: '#f5f7fb', glintHex: '#ffffff' }),
  Object.freeze({ id: 'emerald_green', labelZh: '翡翠绿', label: 'Emerald Green', irisHex: '#2f9960', deepHex: '#1a5c38', brightHex: '#58ca8a', scleraHex: '#f5f7fb', glintHex: '#ffffff' }),
  Object.freeze({ id: 'amber_gold', labelZh: '琥珀金', label: 'Amber Gold', irisHex: '#d4922a', deepHex: '#875512', brightHex: '#f5be54', scleraHex: '#f8f6f0', glintHex: '#ffffff' }),
  Object.freeze({ id: 'warm_hazel', labelZh: '暖榛棕', label: 'Warm Hazel', irisHex: '#7a512e', deepHex: '#452a14', brightHex: '#a87448', scleraHex: '#f7f8fc', glintHex: '#ffffff' }),
  Object.freeze({ id: 'obsidian_dark', labelZh: '黑曜墨', label: 'Obsidian Dark', irisHex: '#2e313d', deepHex: '#14161c', brightHex: '#52576b', scleraHex: '#f4f6fa', glintHex: '#ffffff' }),
  Object.freeze({ id: 'silver_mist', labelZh: '银雾冷', label: 'Silver Mist', irisHex: '#9aa8b8', deepHex: '#5b6778', brightHex: '#c8d4e2', scleraHex: '#f6f8fc', glintHex: '#ffffff' }),
  Object.freeze({ id: 'crimson_ruby', labelZh: '绯红玉', label: 'Crimson Ruby', irisHex: '#c4343c', deepHex: '#751920', brightHex: '#ee5e66', scleraHex: '#f8f4f5', glintHex: '#ffffff' }),
  Object.freeze({ id: 'violet_amethyst', labelZh: '紫晶暮', label: 'Violet Amethyst', irisHex: '#7d4cc2', deepHex: '#482678', brightHex: '#a878ec', scleraHex: '#f7f5fb', glintHex: '#ffffff' }),
  Object.freeze({ id: 'frost_cyan', labelZh: '霜冰青', label: 'Frost Cyan', irisHex: '#38b4cc', deepHex: '#1d6b7d', brightHex: '#70ddf0', scleraHex: '#f4f9fc', glintHex: '#ffffff' }),
  Object.freeze({ id: 'forest_jade', labelZh: '苍翠玉', label: 'Forest Jade', irisHex: '#488a4c', deepHex: '#27542b', brightHex: '#74b878', scleraHex: '#f5f8f5', glintHex: '#ffffff' }),
  Object.freeze({ id: 'copper_bronze', labelZh: '赤铜金', label: 'Copper Bronze', irisHex: '#b56436', deepHex: '#6e3719', brightHex: '#df8b5a', scleraHex: '#f8f6f2', glintHex: '#ffffff' }),
  Object.freeze({ id: 'sunlit_honey', labelZh: '日光蜜', label: 'Sunlit Honey', irisHex: '#c99c42', deepHex: '#7d5c1e', brightHex: '#ecc26c', scleraHex: '#f8f7f2', glintHex: '#ffffff' }),
  Object.freeze({ id: 'twilight_indigo', labelZh: '暮靛星', label: 'Twilight Indigo', irisHex: '#4358a8', deepHex: '#253266', brightHex: '#6f86da', scleraHex: '#f5f6fb', glintHex: '#ffffff' }),
  Object.freeze({ id: 'rose_quartz', labelZh: '蔷薇晶', label: 'Rose Quartz', irisHex: '#cc6888', deepHex: '#823850', brightHex: '#f094b2', scleraHex: '#faf5f7', glintHex: '#ffffff' }),
  Object.freeze({ id: 'arcane_teal', labelZh: '秘法青', label: 'Arcane Teal', irisHex: '#26a69a', deepHex: '#14635c', brightHex: '#56d6ca', scleraHex: '#f2faf9', glintHex: '#ffffff' }),
  Object.freeze({ id: 'gilded_dragon', labelZh: '鎏金龙', label: 'Gilded Dragon', irisHex: '#e6b328', deepHex: '#8c580e', brightHex: '#ffe26a', scleraHex: '#faf7ec', glintHex: '#ffffff' }),
]);

export const OPTION3_LIP_COLORS_12 = Object.freeze([
  Object.freeze({ id: 'natural_warm', labelZh: '自然暖唇', label: 'Natural Warm', lipHex: '#c9886a', lowerLipHex: '#d8a084', shadeHex: '#a3684e' }),
  Object.freeze({ id: 'rose_petal', labelZh: '蔷薇花瓣', label: 'Rose Petal', lipHex: '#d87d7b', lowerLipHex: '#e69b98', shadeHex: '#b05d5c' }),
  Object.freeze({ id: 'coral_peach', labelZh: '珊瑚暖桃', label: 'Coral Peach', lipHex: '#df8a74', lowerLipHex: '#eba592', shadeHex: '#b86854' }),
  Object.freeze({ id: 'muted_terracotta', labelZh: '素陶赤褐', label: 'Muted Terracotta', lipHex: '#b56b56', lowerLipHex: '#c98470', shadeHex: '#8c4e3d' }),
  Object.freeze({ id: 'berry_wine', labelZh: '浆果醇红', label: 'Berry Wine', lipHex: '#8e354a', lowerLipHex: '#ab4e64', shadeHex: '#662233' }),
  Object.freeze({ id: 'pale_frost', labelZh: '霜露淡唇', label: 'Pale Frost', lipHex: '#d4a8a2', lowerLipHex: '#e2beb8', shadeHex: '#ae827c' }),
  Object.freeze({ id: 'dusk_plum', labelZh: '暮梅暗紫', label: 'Dusk Plum', lipHex: '#7d4862', lowerLipHex: '#99627e', shadeHex: '#593044' }),
  Object.freeze({ id: 'sunlit_nude', labelZh: '浅杏裸色', label: 'Sunlit Nude', lipHex: '#cfa086', lowerLipHex: '#deb69f', shadeHex: '#aa7d65' }),
  Object.freeze({ id: 'copper_bronze', labelZh: '古铜暖棕', label: 'Copper Bronze', lipHex: '#a66248', lowerLipHex: '#be7b62', shadeHex: '#7d4631' }),
  Object.freeze({ id: 'crimson_royal', labelZh: '宫廷正红', label: 'Crimson Royal', lipHex: '#b83038', lowerLipHex: '#d44d55', shadeHex: '#881f26' }),
  Object.freeze({ id: 'soft_pink', labelZh: '柔粉樱色', label: 'Soft Pink', lipHex: '#e0949c', lowerLipHex: '#edb0b7', shadeHex: '#b87179' }),
  Object.freeze({ id: 'ash_slate', labelZh: '苍岩冷灰', label: 'Ash Slate', lipHex: '#7d6e74', lowerLipHex: '#96878d', shadeHex: '#594c52' }),
]);

const OPTION3_HAIR_BY_ID = Object.freeze(Object.fromEntries(OPTION3_HAIR_COLORS_16.map((p) => [p.id, p])));
const OPTION3_IRIS_BY_ID = Object.freeze(Object.fromEntries(OPTION3_IRIS_COLORS_16.map((p) => [p.id, p])));
const OPTION3_LIP_BY_ID = Object.freeze(Object.fromEntries(OPTION3_LIP_COLORS_12.map((p) => [p.id, p])));

export function getOption3HairColor(idOrHex) {
  if (typeof idOrHex === 'string') {
    const clean = idOrHex.trim().toLowerCase();
    if (hasOwn(OPTION3_HAIR_BY_ID, clean)) return OPTION3_HAIR_BY_ID[clean];
    const hex = normalizeStrictHex(clean);
    if (hex) {
      const num = parseStrictHexNumber(hex);
      return Object.freeze({
        id: 'custom',
        labelZh: '自选发色',
        label: 'Custom Hair',
        baseHex: hex,
        highlightHex: hexNumberToString(scaleLinearHex(num, 1.65)),
        shadowHex: hexNumberToString(scaleLinearHex(num, 0.62)),
        browHex: hexNumberToString(scaleLinearHex(num, 0.80)),
        beardHex: hexNumberToString(scaleLinearHex(num, 0.90)),
      });
    }
  }
  return OPTION3_HAIR_COLORS_16[0];
}

export function getOption3IrisColor(idOrHex) {
  if (typeof idOrHex === 'string') {
    const clean = idOrHex.trim().toLowerCase();
    if (hasOwn(OPTION3_IRIS_BY_ID, clean)) return OPTION3_IRIS_BY_ID[clean];
    const hex = normalizeStrictHex(clean);
    if (hex) {
      const num = parseStrictHexNumber(hex);
      return Object.freeze({
        id: 'custom',
        labelZh: '自选瞳色',
        label: 'Custom Iris',
        irisHex: hex,
        deepHex: hexNumberToString(scaleLinearHex(num, 0.48)),
        brightHex: hexNumberToString(scaleLinearHex(num, 1.48)),
        scleraHex: '#f5f7fb',
        glintHex: '#ffffff',
      });
    }
  }
  return OPTION3_IRIS_COLORS_16[0];
}

export function getOption3LipColor(idOrHex) {
  if (typeof idOrHex === 'string') {
    const clean = idOrHex.trim().toLowerCase();
    if (hasOwn(OPTION3_LIP_BY_ID, clean)) return OPTION3_LIP_BY_ID[clean];
    const hex = normalizeStrictHex(clean);
    if (hex) {
      const num = parseStrictHexNumber(hex);
      return Object.freeze({
        id: 'custom',
        labelZh: '自选唇色',
        label: 'Custom Lip',
        lipHex: hex,
        lowerLipHex: hexNumberToString(scaleLinearHex(num, 1.22)),
        shadeHex: hexNumberToString(scaleLinearHex(num, 0.72)),
      });
    }
  }
  return OPTION3_LIP_COLORS_12[0];
}

export function listOption3ColorPalettes() {
  return Object.freeze({
    hairColors: OPTION3_HAIR_COLORS_16,
    irisColors: OPTION3_IRIS_COLORS_16,
    lipColors: OPTION3_LIP_COLORS_12,
  });
}

function rgbOfHexNum(hexNum) {
  return [(hexNum >>> 16) & 255, (hexNum >>> 8) & 255, hexNum & 255];
}

function packRgbNum(r, g, b) {
  return (
    ((clamp(Math.round(r), 0, 255) << 16) |
      (clamp(Math.round(g), 0, 255) << 8) |
      clamp(Math.round(b), 0, 255)) >>>
    0
  );
}

function mixHexNum(a, b, t) {
  const [ar, ag, ab] = rgbOfHexNum(a);
  const [br, bg, bb] = rgbOfHexNum(b);
  return packRgbNum(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

function shadeHexNum(hex, factor) {
  const [r, g, b] = rgbOfHexNum(hex);
  return packRgbNum(r * factor, g * factor, b * factor);
}

function shiftTempHexNum(hex, warmAmt = 0.0) {
  const [r, g, b] = rgbOfHexNum(hex);
  if (warmAmt >= 0) {
    return packRgbNum(r + 20 * warmAmt, g + 9 * warmAmt, b - 9 * warmAmt);
  }
  const c = -warmAmt;
  return packRgbNum(r - 10 * c, g - 5 * c, b + 15 * c);
}

function srgbLuminance(hex) {
  const [r, g, b] = rgbOfHexNum(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/**
 * SSOT hair-luminance-harmonized eyebrow, lash, and facial shading color derivation
 * for the V7 Hybrid Option-3 system.
 * Ensures blonde, ginger, silver, white, chestnut, and dark hair always produce
 * natural harmonized brows and lashes (zero harsh pitch-black caterpillar bars).
 */
export function deriveHarmonizedFacialColors(skinHex, hairBaseHex) {
  const skinNum = parseStrictHexNumber(skinHex) ?? 0xe7b894;
  const hairNum = parseStrictHexNumber(hairBaseHex) ?? 0x573626;
  const hairLum = srgbLuminance(hairNum);

  let browMain;
  if (hairLum > 0.62) {
    // Silver / Snow White / Flaxen -> soft cool-warm ash taupe
    browMain = mixHexNum(shadeHexNum(hairNum, 0.70), shadeHexNum(skinNum, 0.62), 0.28);
  } else if (hairLum > 0.40) {
    // Honey blonde / Ginger -> warm golden-caramel brown
    browMain = mixHexNum(shadeHexNum(hairNum, 0.70), 0x6b4728, 0.24);
  } else if (hairLum > 0.20) {
    // Chestnut / Walnut / Auburn / Crimson -> rich deeper shade of hair
    browMain = shadeHexNum(hairNum, 0.76);
  } else {
    // Espresso / Obsidian / Indigo -> rich warm charcoal-brown
    browMain = mixHexNum(hairNum, 0x2b201b, 0.35);
  }

  const browSoft = mixHexNum(browMain, skinNum, 0.42);
  const lashCol = mixHexNum(browMain, 0x261a17, hairLum > 0.45 ? 0.30 : 0.46);

  const skinShade = shiftTempHexNum(shadeHexNum(skinNum, 0.88), 0.12);
  const skinDeepShade = shiftTempHexNum(shadeHexNum(skinNum, 0.80), 0.08);
  const skinHi = mixHexNum(skinNum, 0xfff5e8, 0.15);
  // Scale-invariant warm subsurface ambient occlusion under overhanging chin & upper neck (~19% luma drop, warm flesh bounce)
  const [sr, sg, sb] = rgbOfHexNum(skinNum);
  const subChinAo = packRgbNum(sr * 0.80 * 1.035, sg * 0.80 * 0.985, sb * 0.80 * 0.945);
  const neckClavicleShade = packRgbNum(sr * 0.90 * 1.018, sg * 0.90 * 0.992, sb * 0.90 * 0.972);
  const browShadowSkin = mixHexNum(skinNum, skinShade, 0.58);
  const lidCrease = mixHexNum(skinNum, skinShade, 0.46);
  const shutterLidCrease = mixHexNum(skinNum, skinShade, 0.36);

  return Object.freeze({
    hairLuminance: hairLum,
    browMain,
    browSoft,
    lashCol,
    skinShade,
    skinDeepShade,
    skinHi,
    subChinAo,
    neckClavicleShade,
    browShadowSkin,
    lidCrease,
    shutterLidCrease,
    browMainHex: hexNumberToString(browMain),
    browSoftHex: hexNumberToString(browSoft),
    lashColHex: hexNumberToString(lashCol),
    skinShadeHex: hexNumberToString(skinShade),
    skinDeepShadeHex: hexNumberToString(skinDeepShade),
    skinHiHex: hexNumberToString(skinHi),
    subChinAoHex: hexNumberToString(subChinAo),
    neckClavicleShadeHex: hexNumberToString(neckClavicleShade),
    browShadowSkinHex: hexNumberToString(browShadowSkin),
    lidCreaseHex: hexNumberToString(lidCrease),
    shutterLidCreaseHex: hexNumberToString(shutterLidCrease),
  });
}

export function listPalettePresets() {
  return deepFreeze({
    skinPalettes: Object.keys(SKIN_PRESETS),
    hairPalettes: Object.keys(HAIR_PRESETS),
    eyeIrisPalettes: Object.keys(EYE_IRIS_PRESETS),
    browPalettes: Object.keys(BROW_PRESETS),
    markPalettes: Object.keys(MARK_PRESETS),
    regionalDyePalettes: Object.keys(REGIONAL_DYE_PRESETS),
    option3HairColors: OPTION3_HAIR_COLORS_16.map((p) => p.id),
    option3IrisColors: OPTION3_IRIS_COLORS_16.map((p) => p.id),
    option3LipColors: OPTION3_LIP_COLORS_12.map((p) => p.id),
  });
}

export function getSkinPalettePreset(id) {
  if (typeof id !== 'string') return null;
  const clean = id.trim();
  return hasOwn(SKIN_PRESETS, clean) ? deepFreeze(clonePlainData(SKIN_PRESETS[clean])) : null;
}

export function getHairPalettePreset(id) {
  if (typeof id !== 'string') return null;
  const clean = id.trim();
  return hasOwn(HAIR_PRESETS, clean) ? deepFreeze(clonePlainData(HAIR_PRESETS[clean])) : null;
}

export function getEyeIrisPalettePreset(id) {
  if (typeof id !== 'string') return null;
  const clean = id.trim();
  return hasOwn(EYE_IRIS_PRESETS, clean) ? deepFreeze(clonePlainData(EYE_IRIS_PRESETS[clean])) : null;
}

export function getBrowPalettePreset(id) {
  if (typeof id !== 'string') return null;
  const clean = id.trim();
  return hasOwn(BROW_PRESETS, clean) ? deepFreeze(clonePlainData(BROW_PRESETS[clean])) : null;
}

export function getMarkPalettePreset(id) {
  if (typeof id !== 'string') return null;
  const clean = id.trim();
  return hasOwn(MARK_PRESETS, clean) ? deepFreeze(clonePlainData(MARK_PRESETS[clean])) : null;
}

export function getRegionalDyePalettePreset(id) {
  if (typeof id !== 'string') return null;
  const clean = id.trim();
  return hasOwn(REGIONAL_DYE_PRESETS, clean) ? deepFreeze(clonePlainData(REGIONAL_DYE_PRESETS[clean])) : null;
}

// ============================================================================
// Linear / sRGB Color Conversion Utilities (Zero `three`)
// ============================================================================

export function parseStrictHexNumber(value) {
  if (typeof value === 'number') {
    if (!Number.isInteger(value) || value < 0 || value > 0xffffff) return null;
    return value >>> 0;
  }
  if (typeof value === 'string') {
    const m = STRICT_HEX_RE.exec(value.trim());
    if (!m) return null;
    return parseInt(m[1], 16) >>> 0;
  }
  return null;
}

export function normalizeStrictHex(value) {
  const num = parseStrictHexNumber(value);
  return num === null ? null : hexNumberToString(num);
}

export function isValidHexColor(value) {
  return parseStrictHexNumber(value) !== null;
}

export function resolvePaletteChannelName(nameOrAlias) {
  if (typeof nameOrAlias !== 'string') return null;
  const clean = nameOrAlias.trim();
  return hasOwn(CHANNEL_ALIAS_MAP, clean) ? CHANNEL_ALIAS_MAP[clean] : null;
}

export function hexToSrgbRgb(hex) {
  const num = parseStrictHexNumber(hex);
  if (num === null) return null;
  const r = ((num >>> 16) & 0xff) / 255;
  const g = ((num >>> 8) & 0xff) / 255;
  const b = (num & 0xff) / 255;
  return [r, g, b];
}

export function hexToLinearRgb(hex) {
  const srgb = hexToSrgbRgb(hex);
  if (!srgb) return null;
  return [
    srgbChannelToLinear(srgb[0]),
    srgbChannelToLinear(srgb[1]),
    srgbChannelToLinear(srgb[2]),
  ];
}

export function linearRgbToHex(lr, lg, lb) {
  const r = Math.round(linearChannelToSrgb(clamp(Number(lr) || 0, 0, 1)) * 255);
  const g = Math.round(linearChannelToSrgb(clamp(Number(lg) || 0, 0, 1)) * 255);
  const b = Math.round(linearChannelToSrgb(clamp(Number(lb) || 0, 0, 1)) * 255);
  return hexNumberToString(((r << 16) | (g << 8) | b) >>> 0);
}

/**
 * Computes Astra Plan Section 12.3 linear-space shaded surface color:
 *   C_final = C_palette * C_localDetail * AO
 */
export function composeLinearPaletteColor(paletteHex, localDetailHex = '#ffffff', ao01 = 1.0) {
  const pLin = hexToLinearRgb(paletteHex);
  const dLin = hexToLinearRgb(localDetailHex);
  if (!pLin || !dLin) return null;
  const ao = clamp(Number.isFinite(Number(ao01)) ? Number(ao01) : 1.0, 0, 1);
  return linearRgbToHex(
    pLin[0] * dLin[0] * ao,
    pLin[1] * dLin[1] * ao,
    pLin[2] * dLin[2] * ao
  );
}

// ============================================================================
// AppearancePalette Class (Strictly Isolated Per-Instance State)
// ============================================================================

let nextPaletteInstanceSeq = 1;

export class AppearancePalette {
  constructor(options = {}) {
    const safeCheck = options === undefined || options === null
      ? { ok: true }
      : inspectSafePlainRecord(options);
    if (!safeCheck.ok) {
      throw Object.assign(new TypeError(`Invalid AppearancePalette options: ${safeCheck.reason}`), {
        code: 'INVALID_PALETTE_OPTIONS',
        reason: safeCheck.reason,
      });
    }

    const opts = options || {};
    this._instanceId = `pal_${nextPaletteInstanceSeq++}`;
    this._actorId = typeof opts.actorId === 'string' && opts.actorId.trim() ? opts.actorId.trim() : null;
    this._revision = 0;
    this._disposed = false;

    // Strictly owned private storage (zero shared mutable references)
    this._presetIds = {
      skin: null,
      hair: null,
      iris: null,
      brow: null,
      lip: null,
      mark: null,
      regionalDye: null,
    };
    this._lipColorHex = OPTION3_LIP_COLORS_12[0].lipHex;
    this._srgb = {};
    this._srgbHexNum = {};
    this._linearBuffer = new Float32Array(PALETTE_CHANNEL_COUNT * 4);
    this._srgbBuffer = new Float32Array(PALETTE_CHANNEL_COUNT * 4);

    // Seed all 15 channels with clean default values
    for (let i = 0; i < PALETTE_CHANNEL_COUNT; i += 1) {
      const ch = PALETTE_CHANNEL_NAMES[i];
      this._writeChannelRaw(ch, DEFAULT_PALETTE_CHANNELS[ch]);
    }

    const res = this.patch(opts, { strict: Boolean(opts.strict), isInit: true });
    if (!res.ok) {
      throw Object.assign(new Error(res.reason || 'Failed to initialize AppearancePalette'), {
        code: res.code || 'INVALID_PALETTE_OPTIONS',
        reason: res.reason,
        detail: res.detail || null,
      });
    }
    this._revision = 1;
  }

  get instanceId() {
    return this._instanceId;
  }

  get actorId() {
    return this._actorId;
  }

  get revision() {
    return this._revision;
  }

  get disposed() {
    return this._disposed;
  }

  _writeChannelRaw(channelName, hexStr) {
    const idx = PALETTE_CHANNEL_INDEX[channelName];
    const num = parseStrictHexNumber(hexStr);
    const norm = hexNumberToString(num);
    this._srgb[channelName] = norm;
    this._srgbHexNum[channelName] = num;

    const r = ((num >>> 16) & 0xff) / 255;
    const g = ((num >>> 8) & 0xff) / 255;
    const b = (num & 0xff) / 255;
    const off = idx * 4;
    this._srgbBuffer[off] = r;
    this._srgbBuffer[off + 1] = g;
    this._srgbBuffer[off + 2] = b;
    this._srgbBuffer[off + 3] = 1.0;

    this._linearBuffer[off] = srgbChannelToLinear(r);
    this._linearBuffer[off + 1] = srgbChannelToLinear(g);
    this._linearBuffer[off + 2] = srgbChannelToLinear(b);
    this._linearBuffer[off + 3] = 1.0;
  }

  getChannel(channelOrAlias) {
    if (this._disposed) return null;
    const ch = resolvePaletteChannelName(channelOrAlias);
    return ch ? this._srgb[ch] : null;
  }

  getChannelHex(channelOrAlias) {
    return this.getChannel(channelOrAlias);
  }

  getChannelHexNumber(channelOrAlias) {
    if (this._disposed) return null;
    const ch = resolvePaletteChannelName(channelOrAlias);
    return ch ? this._srgbHexNum[ch] : null;
  }

  getChannelLinear(channelOrAlias) {
    if (this._disposed) return null;
    const ch = resolvePaletteChannelName(channelOrAlias);
    if (!ch) return null;
    const off = PALETTE_CHANNEL_INDEX[ch] * 4;
    return [
      this._linearBuffer[off],
      this._linearBuffer[off + 1],
      this._linearBuffer[off + 2],
    ];
  }

  getChannelSrgb(channelOrAlias) {
    if (this._disposed) return null;
    const ch = resolvePaletteChannelName(channelOrAlias);
    if (!ch) return null;
    const off = PALETTE_CHANNEL_INDEX[ch] * 4;
    return [
      this._srgbBuffer[off],
      this._srgbBuffer[off + 1],
      this._srgbBuffer[off + 2],
    ];
  }

  getLinearBlockCopy() {
    if (this._disposed) return new Float32Array(0);
    return new Float32Array(this._linearBuffer);
  }

  getSrgbBlockCopy() {
    if (this._disposed) return new Float32Array(0);
    return new Float32Array(this._srgbBuffer);
  }

  setChannel(channelOrAlias, hexValue) {
    if (this._disposed) {
      return Object.freeze({ ok: false, code: 'DISPOSED', reason: 'palette_disposed' });
    }
    const ch = resolvePaletteChannelName(channelOrAlias);
    if (!ch) {
      return Object.freeze({
        ok: false,
        code: 'UNKNOWN_PALETTE_CHANNEL',
        reason: `unknown_channel:${String(channelOrAlias)}`,
      });
    }
    const norm = normalizeStrictHex(hexValue);
    if (!norm) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_HEX_COLOR',
        reason: `invalid_hex_for_${ch}`,
      });
    }
    const changed = this._srgb[ch] !== norm;
    this._writeChannelRaw(ch, norm);
    if (changed) this._revision += 1;
    return Object.freeze({
      ok: true,
      channel: ch,
      hex: norm,
      changed,
      revision: this._revision,
    });
  }

  applyPaletteSet(paletteSetId) {
    if (this._disposed) {
      return Object.freeze({ ok: false, code: 'DISPOSED', reason: 'palette_disposed' });
    }
    const preset = getRegionalDyePalettePreset(paletteSetId);
    if (!preset) {
      return Object.freeze({
        ok: false,
        code: 'UNKNOWN_PALETTE_SET',
        reason: `unknown_palette_set:${String(paletteSetId)}`,
      });
    }
    return this.patch({ paletteSetId: preset.id }, { strict: true });
  }

  /**
   * Atomically validates and applies preset IDs and/or explicit channel hex overrides.
   * Fail-closed: if ANY field is invalid, ZERO channels on this instance are mutated.
   */
  patch(patchInput = {}, options = {}) {
    if (this._disposed) {
      return Object.freeze({ ok: false, code: 'DISPOSED', reason: 'palette_disposed' });
    }
    const safeCheck = inspectSafePlainRecord(patchInput);
    if (!safeCheck.ok) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_PALETTE_PATCH',
        reason: safeCheck.reason,
      });
    }

    const strict = options.strict !== false && !options.isInit;
    const pendingChannels = {};
    const pendingPresets = { ...this._presetIds };

    const queueChannel = (alias, rawVal) => {
      if (rawVal === undefined || rawVal === null) return { ok: true };
      const ch = resolvePaletteChannelName(alias);
      if (!ch) {
        return { ok: false, code: 'UNKNOWN_PALETTE_CHANNEL', reason: `unknown_channel:${String(alias)}` };
      }
      const norm = normalizeStrictHex(rawVal);
      if (!norm) {
        return { ok: false, code: 'INVALID_HEX_COLOR', reason: `invalid_hex_for_${ch}`, detail: String(rawVal) };
      }
      pendingChannels[ch] = norm;
      return { ok: true };
    };

    const nestedIds = patchInput.paletteIds && typeof patchInput.paletteIds === 'object' ? patchInput.paletteIds : null;
    if (nestedIds) {
      const checkNested = inspectSafePlainRecord(nestedIds);
      if (!checkNested.ok) {
        return Object.freeze({ ok: false, code: 'INVALID_PALETTE_PATCH', reason: checkNested.reason });
      }
    }

    // 1. Resolve palette presets from data/characters/palette_sets.json & steppe_outfits.json
    const skinId = patchInput.skinPaletteId ?? nestedIds?.skin ?? null;
    if (skinId !== null && skinId !== undefined) {
      const preset = getSkinPalettePreset(skinId);
      if (!preset) {
        if (strict) {
          return Object.freeze({ ok: false, code: 'UNKNOWN_PALETTE_PRESET', reason: `unknown_skin_palette:${skinId}` });
        }
      } else {
        pendingPresets.skin = preset.id;
        pendingChannels.skin_living = normalizeStrictHex(preset.skinBase);
      }
    }

    const hairId = patchInput.hairPaletteId ?? nestedIds?.hair ?? null;
    if (hairId !== null && hairId !== undefined) {
      const preset = getHairPalettePreset(hairId);
      const opt3Hair = !preset && typeof hairId === 'string' && hasOwn(OPTION3_HAIR_BY_ID, hairId.trim().toLowerCase())
        ? OPTION3_HAIR_BY_ID[hairId.trim().toLowerCase()]
        : null;
      if (!preset && !opt3Hair) {
        if (strict) {
          return Object.freeze({ ok: false, code: 'UNKNOWN_PALETTE_PRESET', reason: `unknown_hair_palette:${hairId}` });
        }
      } else if (preset) {
        pendingPresets.hair = preset.id;
        pendingChannels.hair = normalizeStrictHex(preset.hairBase);
        if (preset.browColor) pendingChannels.eyebrow = normalizeStrictHex(preset.browColor);
        if (preset.beardColor) pendingChannels.beard = normalizeStrictHex(preset.beardColor);
      } else {
        pendingPresets.hair = opt3Hair.id;
        pendingChannels.hair = normalizeStrictHex(opt3Hair.baseHex);
        pendingChannels.eyebrow = normalizeStrictHex(opt3Hair.browHex);
        pendingChannels.beard = normalizeStrictHex(opt3Hair.beardHex);
      }
    }

    const eyeId = patchInput.eyePaletteId ?? patchInput.irisPaletteId ?? nestedIds?.iris ?? null;
    if (eyeId !== null && eyeId !== undefined) {
      const preset = getEyeIrisPalettePreset(eyeId);
      const opt3Iris = !preset && typeof eyeId === 'string' && hasOwn(OPTION3_IRIS_BY_ID, eyeId.trim().toLowerCase())
        ? OPTION3_IRIS_BY_ID[eyeId.trim().toLowerCase()]
        : null;
      if (!preset && !opt3Iris) {
        if (strict) {
          return Object.freeze({ ok: false, code: 'UNKNOWN_PALETTE_PRESET', reason: `unknown_eye_palette:${eyeId}` });
        }
      } else if (preset) {
        pendingPresets.iris = preset.id;
        pendingChannels.eye_iris = normalizeStrictHex(preset.irisBright);
      } else {
        pendingPresets.iris = opt3Iris.id;
        pendingChannels.eye_iris = normalizeStrictHex(opt3Iris.irisHex);
      }
    }

    let pendingLipHex = this._lipColorHex;
    const lipId = patchInput.lipPaletteId ?? nestedIds?.lip ?? null;
    if (lipId !== null && lipId !== undefined) {
      const cleanLip = typeof lipId === 'string' ? lipId.trim().toLowerCase() : '';
      const opt3Lip = hasOwn(OPTION3_LIP_BY_ID, cleanLip) ? OPTION3_LIP_BY_ID[cleanLip] : null;
      if (!opt3Lip) {
        if (strict) {
          return Object.freeze({ ok: false, code: 'UNKNOWN_PALETTE_PRESET', reason: `unknown_lip_palette:${lipId}` });
        }
      } else {
        pendingPresets.lip = opt3Lip.id;
        pendingLipHex = normalizeStrictHex(opt3Lip.lipHex);
      }
    }
    if (patchInput.lipColorHex !== undefined && patchInput.lipColorHex !== null) {
      const normLip = normalizeStrictHex(patchInput.lipColorHex);
      if (!normLip) {
        return Object.freeze({ ok: false, code: 'INVALID_HEX_COLOR', reason: 'invalid_hex_for_lip', detail: String(patchInput.lipColorHex) });
      }
      pendingLipHex = normLip;
    }

    const browId = patchInput.browPaletteId ?? nestedIds?.brow ?? null;
    if (browId !== null && browId !== undefined) {
      const preset = getBrowPalettePreset(browId);
      if (!preset) {
        if (strict) {
          return Object.freeze({ ok: false, code: 'UNKNOWN_PALETTE_PRESET', reason: `unknown_brow_palette:${browId}` });
        }
      } else {
        pendingPresets.brow = preset.id;
        if (preset.colorHex) {
          pendingChannels.eyebrow = normalizeStrictHex(preset.colorHex);
        } else {
          pendingChannels.eyebrow = pendingChannels.hair || this._srgb.hair;
        }
      }
    }

    const markId = patchInput.markPaletteId ?? patchInput.tattooColorId ?? null;
    if (markId !== null && markId !== undefined) {
      const preset = getMarkPalettePreset(markId);
      if (!preset) {
        if (strict) {
          return Object.freeze({ ok: false, code: 'UNKNOWN_PALETTE_PRESET', reason: `unknown_mark_palette:${markId}` });
        }
      } else {
        pendingPresets.mark = preset.id;
        pendingChannels.tattoo_mark = normalizeStrictHex(preset.colorHex);
      }
    }

    const dyeSetId = patchInput.paletteSetId ?? patchInput.regionalDyePaletteId ?? patchInput.dyePaletteId ?? null;
    if (dyeSetId !== null && dyeSetId !== undefined) {
      const preset = getRegionalDyePalettePreset(dyeSetId);
      if (!preset) {
        if (strict) {
          return Object.freeze({ ok: false, code: 'UNKNOWN_PALETTE_SET', reason: `unknown_palette_set:${dyeSetId}` });
        }
      } else {
        pendingPresets.regionalDye = preset.id;
        const pri = normalizeStrictHex(preset.primary || preset.fabricPrimary);
        const sec = normalizeStrictHex(preset.secondary);
        const acc = normalizeStrictHex(preset.accent || preset.fabricTrim);
        const trim = normalizeStrictHex(preset.fabricTrim || preset.accent);
        const lth = normalizeStrictHex(preset.leather);
        const met = normalizeStrictHex(preset.metal);
        const fur = normalizeStrictHex(preset.fur);
        if (pri) pendingChannels.cloth_primary = pri;
        if (sec) pendingChannels.cloth_secondary = sec;
        if (acc) pendingChannels.cloth_accent = acc;
        if (trim) pendingChannels.trim = trim;
        if (lth) pendingChannels.leather = lth;
        if (met) pendingChannels.metal = met;
        if (fur) pendingChannels.fur = fur;
      }
    }

    // 2. Collect nested override bags (`channels`, `overrides`, `dyePalette`, `paletteChannels`)
    const nestedBags = [
      patchInput.paletteChannels,
      patchInput.dyePalette,
      patchInput.overrides,
      patchInput.channels,
    ];
    for (let b = 0; b < nestedBags.length; b += 1) {
      const bag = nestedBags[b];
      if (bag === undefined || bag === null) continue;
      const checkBag = inspectSafePlainRecord(bag);
      if (!checkBag.ok) {
        return Object.freeze({ ok: false, code: 'INVALID_PALETTE_PATCH', reason: checkBag.reason });
      }
      const keys = Object.keys(bag);
      for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        if (k === 'paletteSetId') continue;
        // Skip derived schema-only keys when ingesting full PerInstancePaletteChannels snapshots
        if (k === 'skin_warm' || k === 'skin_shadow' || k === 'hair_highlight' || k === 'iris_dark') {
          continue;
        }
        const q = queueChannel(k, bag[k]);
        if (!q.ok) return Object.freeze(q);
      }
    }

    // 3. Collect direct flat channel / alias keys on patchInput
    const flatKeys = Object.keys(patchInput);
    for (let i = 0; i < flatKeys.length; i += 1) {
      const k = flatKeys[i];
      if (!hasOwn(CHANNEL_ALIAS_MAP, k)) continue;
      const q = queueChannel(k, patchInput[k]);
      if (!q.ok) return Object.freeze(q);
    }

    // 4. Commit all validated updates atomically
    const changedChannels = [];
    for (const ch of Object.keys(pendingChannels)) {
      const nextHex = pendingChannels[ch];
      if (this._srgb[ch] !== nextHex) {
        changedChannels.push(ch);
      }
      this._writeChannelRaw(ch, nextHex);
    }
    if (this._lipColorHex !== pendingLipHex) {
      this._lipColorHex = pendingLipHex;
      changedChannels.push('lip');
    }
    this._presetIds = pendingPresets;
    if (changedChannels.length > 0 && !options.isInit) {
      this._revision += 1;
    }

    return Object.freeze({
      ok: true,
      revision: this._revision,
      changedChannels: Object.freeze(changedChannels),
      snapshot: this.snapshot(),
    });
  }

  /**
   * Produces the frozen 15-key `PerInstancePaletteChannels` block defined in
   * `data/characters/appearance.schema.json` using linear-space tone derivation.
   */
  toSchemaPaletteChannels() {
    const skinNum = this._srgbHexNum.skin_living;
    const hairNum = this._srgbHexNum.hair;
    const irisNum = this._srgbHexNum.eye_iris;
    const tattooNum = this._srgbHexNum.tattoo_mark;
    const scarNum = blendLinearHex(skinNum, 0x8f5446, 0.42);
    return Object.freeze({
      skin_base: this._srgb.skin_living,
      skin_warm: hexNumberToString(scaleLinearHex(skinNum, 0.80)),
      skin_shadow: hexNumberToString(scaleLinearHex(skinNum, 0.58)),
      hair_base: this._srgb.hair,
      hair_highlight: hexNumberToString(scaleLinearHex(hairNum, 1.85)),
      iris_dark: hexNumberToString(scaleLinearHex(irisNum, 0.48)),
      iris_bright: this._srgb.eye_iris,
      brow: this._srgb.eyebrow,
      beard: this._srgb.beard,
      tattoo: hexNumberToString(tattooNum),
      scar: hexNumberToString(scarNum),
      fabric_primary: this._srgb.cloth_primary,
      fabric_trim: this._srgb.trim,
      leather: this._srgb.leather,
      metal: this._srgb.metal,
    });
  }

  /**
   * Produces an isolated, frozen dye palette map consumable by Steppe/modular outfit sculptors.
   */
  toDyePalette() {
    return Object.freeze({
      paletteSetId: this._presetIds.regionalDye || 'custom_instance',
      primary: this._srgb.cloth_primary,
      secondary: this._srgb.cloth_secondary,
      accent: this._srgb.cloth_accent,
      leather: this._srgb.leather,
      metal: this._srgb.metal,
      fur: this._srgb.fur,
      emissive: this._srgb.emissive,
      trim: this._srgb.trim,
    });
  }

  /**
   * Produces a fresh, frozen option bag consumable by `SteppeNomadBody`, `HeadModule`,
   * `AppearanceComponents`, and `ReusableHumanoidAnatomyCore`.
   */
  toSculptorOptions() {
    return Object.freeze({
      skinToneHex: this._srgb.skin_living,
      hairColorHex: this._srgb.hair,
      eyebrowColorHex: this._srgb.eyebrow,
      beardColorHex: this._srgb.beard,
      eyeIrisHex: this._srgb.eye_iris,
      scleraHex: this._srgb.eye_sclera,
      lipColorHex: this._lipColorHex,
      markColorHex: this._srgb.tattoo_mark,
      eyeGlowHex: this._srgb.emissive,
      dyePalette: this.toDyePalette(),
    });
  }

  /**
   * Returns a deeply frozen immutable snapshot (zero shared mutable references).
   */
  snapshot() {
    const channels = {};
    const linear = {};
    const srgb = {};
    for (let i = 0; i < PALETTE_CHANNEL_COUNT; i += 1) {
      const ch = PALETTE_CHANNEL_NAMES[i];
      const off = i * 4;
      channels[ch] = this._srgb[ch];
      linear[ch] = Object.freeze([
        this._linearBuffer[off],
        this._linearBuffer[off + 1],
        this._linearBuffer[off + 2],
      ]);
      srgb[ch] = Object.freeze([
        this._srgbBuffer[off],
        this._srgbBuffer[off + 1],
        this._srgbBuffer[off + 2],
      ]);
    }
    return deepFreeze({
      schemaVersion: APPEARANCE_PALETTE_SCHEMA_VERSION,
      instanceId: this._instanceId,
      actorId: this._actorId,
      revision: this._revision,
      presetIds: { ...this._presetIds },
      channels,
      lipColorHex: this._lipColorHex,
      linear,
      srgb,
      schemaChannels: this.toSchemaPaletteChannels(),
    });
  }

  /**
   * Clones this palette into a completely independent per-instance block.
   */
  clone(newActorId = this._actorId) {
    if (this._disposed) {
      throw Object.assign(new Error('Cannot clone a disposed AppearancePalette'), { code: 'DISPOSED' });
    }
    const copy = new AppearancePalette({
      actorId: newActorId,
      channels: { ...this._srgb },
      lipColorHex: this._lipColorHex,
    });
    copy._presetIds = { ...this._presetIds };
    return copy;
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._linearBuffer.fill(0);
    this._srgbBuffer.fill(0);
    this._srgb = {};
    this._srgbHexNum = {};
    this._lipColorHex = OPTION3_LIP_COLORS_12[0].lipHex;
    this._presetIds = {
      skin: null,
      hair: null,
      iris: null,
      brow: null,
      lip: null,
      mark: null,
      regionalDye: null,
    };
  }
}

export function createAppearancePalette(options = {}) {
  return new AppearancePalette(options);
}

export default Object.freeze({
  schemaVersion: APPEARANCE_PALETTE_SCHEMA_VERSION,
  channelNames: PALETTE_CHANNEL_NAMES,
  defaultChannels: DEFAULT_PALETTE_CHANNELS,
  option3HairColors: OPTION3_HAIR_COLORS_16,
  option3IrisColors: OPTION3_IRIS_COLORS_16,
  option3LipColors: OPTION3_LIP_COLORS_12,
  AppearancePalette,
  createAppearancePalette,
  listPalettePresets,
  listOption3ColorPalettes,
  getSkinPalettePreset,
  getHairPalettePreset,
  getEyeIrisPalettePreset,
  getBrowPalettePreset,
  getMarkPalettePreset,
  getRegionalDyePalettePreset,
  getOption3HairColor,
  getOption3IrisColor,
  getOption3LipColor,
  deriveHarmonizedFacialColors,
  isValidHexColor,
  normalizeStrictHex,
  parseStrictHexNumber,
  resolvePaletteChannelName,
  hexToSrgbRgb,
  hexToLinearRgb,
  linearRgbToHex,
  composeLinearPaletteColor,
});
