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

export function listPalettePresets() {
  return deepFreeze({
    skinPalettes: Object.keys(SKIN_PRESETS),
    hairPalettes: Object.keys(HAIR_PRESETS),
    eyeIrisPalettes: Object.keys(EYE_IRIS_PRESETS),
    browPalettes: Object.keys(BROW_PRESETS),
    markPalettes: Object.keys(MARK_PRESETS),
    regionalDyePalettes: Object.keys(REGIONAL_DYE_PRESETS),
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
      mark: null,
      regionalDye: null,
    };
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
      if (!preset) {
        if (strict) {
          return Object.freeze({ ok: false, code: 'UNKNOWN_PALETTE_PRESET', reason: `unknown_hair_palette:${hairId}` });
        }
      } else {
        pendingPresets.hair = preset.id;
        pendingChannels.hair = normalizeStrictHex(preset.hairBase);
        if (preset.browColor) pendingChannels.eyebrow = normalizeStrictHex(preset.browColor);
        if (preset.beardColor) pendingChannels.beard = normalizeStrictHex(preset.beardColor);
      }
    }

    const eyeId = patchInput.eyePaletteId ?? patchInput.irisPaletteId ?? nestedIds?.iris ?? null;
    if (eyeId !== null && eyeId !== undefined) {
      const preset = getEyeIrisPalettePreset(eyeId);
      if (!preset) {
        if (strict) {
          return Object.freeze({ ok: false, code: 'UNKNOWN_PALETTE_PRESET', reason: `unknown_eye_palette:${eyeId}` });
        }
      } else {
        pendingPresets.iris = preset.id;
        pendingChannels.eye_iris = normalizeStrictHex(preset.irisBright);
      }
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
    this._presetIds = {
      skin: null,
      hair: null,
      iris: null,
      brow: null,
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
  AppearancePalette,
  createAppearancePalette,
  listPalettePresets,
  getSkinPalettePreset,
  getHairPalettePreset,
  getEyeIrisPalettePreset,
  getBrowPalettePreset,
  getMarkPalettePreset,
  getRegionalDyePalettePreset,
  isValidHexColor,
  normalizeStrictHex,
  parseStrictHexNumber,
  resolvePaletteChannelName,
  hexToSrgbRgb,
  hexToLinearRgb,
  linearRgbToHex,
  composeLinearPaletteColor,
});
