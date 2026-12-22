/**
 * @file src/dev/showcase/CharacterStudio.js
 * Modular Character Studio Preview Entrypoint (`WP-AC25`).
 *
 * Clean, zero-Three public facade ready for `WP-AC22`'s single showcase entrypoint:
 *   - `buildCharacter(recipe, loadout, catalog, options)`
 *   - `previewAppearancePatch(handle, patch, options)`
 *   - `equipPreview(handle, garmentId, options)`
 *   - `unequipPreview(handle, slotOrItemId)`
 *   - `disposeCharacter(handle)`
 *   - `createCharacterStudio({ scene, catalog, lod })` / `CharacterStudio`
 *   - `createStudioScene(name)` & `getStudioPresetOptions(catalog)`
 *
 * Isolation guarantees:
 *   - Multiple live characters may coexist simultaneously in the same studio/scene.
 *   - Patching appearance, palette, stature, or equipping/unequipping garments on Actor A
 *     never mutates Actor B's palette, recipe, mesh handles, or equipped loadout.
 *   - Fail-closed validation rejects unknown/missing garment IDs, protected-zone masking
 *     (`HEAD`/`NECK`/`HAND_L`/`HAND_R`), invalid stature/hex values, or prototype pollution.
 *   - `disposeCharacter(handle)` atomically releases all owned scene nodes, buffers,
 *     materials, and listeners (`leakedNodes === 0`).
 *
 * Zero `three` imports. 100% pure deterministic ES2020 ESM.
 */

import {
  BEARD_IDS,
  BLINK_STATES,
  BODY_BUILD_IDS,
  CANONICAL_BODY_REGION_IDS,
  EAR_HORN_ATTACHMENT_IDS,
  EXPRESSIONS_17_ORDER,
  EYEBROW_IDS,
  EYE_PUPIL_STYLES,
  FACE_PRESET_IDS,
  HAIR_RENDER_VARIANTS,
  HAIRSTYLE_IDS,
  PALETTE_CHANNEL_NAMES,
  PLAYABLE_RACE_IDS,
  PROTECTED_BODY_REGIONS,
  REV_C3_EYE_SPEC,
  RIG_VERSION,
  STEPPE_DEEL_OUTFIT_ID,
  STEPPE_FALCONER_OUTFIT_ID,
  STEPPE_NOMAD_RACE_ID,
  TATTOO_SCAR_IDS,
  VOXEL_SIZE_METERS,
  buildCharacter as assembleCharacter,
  countLiveSceneNodes,
  createDefaultCharacterCatalog,
  createStudioSceneNode,
  disposeCharacter as disposeAssembledCharacter,
  equipCharacterGarment,
  patchCharacterAppearance,
  unequipCharacterGarment,
} from '../../avatar/CharacterAssembler.js';
import {
  isValidHexColor,
  listPalettePresets,
  normalizeStrictHex,
} from '../../avatar/AppearancePalette.js';

export const CHARACTER_STUDIO_SCHEMA_VERSION = 2;

const FORBIDDEN_PATCH_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
const PALETTE_PRESETS_CACHE = listPalettePresets();
const SKIN_PRESET_ID_SET = new Set(PALETTE_PRESETS_CACHE.skinPalettes || []);
const HAIR_PRESET_ID_SET = new Set(PALETTE_PRESETS_CACHE.hairPalettes || []);
const EYE_PRESET_ID_SET = new Set(PALETTE_PRESETS_CACHE.eyeIrisPalettes || []);
const BROW_PRESET_ID_SET = new Set(PALETTE_PRESETS_CACHE.browPalettes || []);
const MARK_PRESET_ID_SET = new Set(PALETTE_PRESETS_CACHE.markPalettes || []);

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function inspectSafePlainPatch(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, reason: 'patch_must_be_plain_object' };
  }
  const proto = Object.getPrototypeOf(obj);
  if (proto !== Object.prototype && proto !== null) {
    return { ok: false, reason: 'patch_must_not_have_custom_prototype' };
  }
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (FORBIDDEN_PATCH_KEYS.has(k)) {
      return { ok: false, reason: 'forbidden_key:' + k };
    }
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (desc && (typeof desc.get === 'function' || typeof desc.set === 'function')) {
      return { ok: false, reason: 'accessor_property_not_allowed:' + k };
    }
  }
  return { ok: true };
}

function looksLikeHexInput(val) {
  if (typeof val === 'number') return true;
  if (typeof val !== 'string') return false;
  const s = val.trim();
  return s.startsWith('#') || s.startsWith('0x') || s.startsWith('0X') || isValidHexColor(s);
}

/**
 * Normalizes ergonomic studio appearance patch aliases (e.g. `face`, `hair`, `brow`,
 * `earHorn`, `tattoo`, `skin`, `hairColor`, `eyeColor`, `height`, `build`) into the
 * canonical `CharacterAssembler.patchCharacterAppearance` patch contract while remaining
 * strictly fail-closed on invalid values.
 */
function normalizeStudioAppearancePatch(rawPatch) {
  const safe = inspectSafePlainPatch(rawPatch);
  if (!safe.ok) {
    return { ok: false, code: 'INVALID_APPEARANCE_PATCH', reason: safe.reason };
  }

  const out = {};
  const keys = Object.keys(rawPatch);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    const v = rawPatch[k];

    if (k === 'face' || k === 'faceId') {
      out.facePresetId = v;
      continue;
    }
    if (k === 'hairstyle') {
      out.hairstyleId = v;
      continue;
    }
    if (k === 'hair') {
      if (v === null) {
        out.hairstyleId = null;
      } else if (looksLikeHexInput(v)) {
        out.hairColorHex = v;
      } else if (typeof v === 'string' && HAIR_PRESET_ID_SET.has(v.trim())) {
        out.hairPaletteId = v.trim();
      } else {
        out.hairstyleId = v;
      }
      continue;
    }
    if (k === 'hairColor') {
      if (typeof v === 'string' && HAIR_PRESET_ID_SET.has(v.trim())) {
        out.hairPaletteId = v.trim();
      } else {
        out.hairColorHex = v;
      }
      continue;
    }
    if (k === 'brow' || k === 'eyebrow') {
      if (v === null) {
        out.eyebrowId = null;
      } else if (looksLikeHexInput(v)) {
        out.eyebrowColorHex = v;
      } else if (typeof v === 'string' && BROW_PRESET_ID_SET.has(v.trim())) {
        out.browPaletteId = v.trim();
      } else {
        out.eyebrowId = v;
      }
      continue;
    }
    if (k === 'browColor' || k === 'eyebrowColor') {
      if (typeof v === 'string' && BROW_PRESET_ID_SET.has(v.trim())) {
        out.browPaletteId = v.trim();
      } else {
        out.eyebrowColorHex = v;
      }
      continue;
    }
    if (k === 'beard') {
      if (v === null) {
        out.beardId = null;
      } else if (looksLikeHexInput(v)) {
        out.beardColorHex = v;
      } else {
        out.beardId = v;
      }
      continue;
    }
    if (k === 'beardColor') {
      out.beardColorHex = v;
      continue;
    }
    if (k === 'earHorn' || k === 'ears' || k === 'horns') {
      out.earHornAttachmentId = v;
      continue;
    }
    if (k === 'tattoo' || k === 'scar' || k === 'tattooScar' || k === 'mark') {
      out.tattooScarId = v;
      continue;
    }
    if (k === 'markColor' || k === 'tattooColor') {
      if (typeof v === 'string' && MARK_PRESET_ID_SET.has(v.trim())) {
        out.markPaletteId = v.trim();
      } else {
        out.markColorHex = v;
      }
      continue;
    }
    if (k === 'skin' || k === 'skinColor' || k === 'skinTone') {
      if (typeof v === 'string' && SKIN_PRESET_ID_SET.has(v.trim())) {
        out.skinPaletteId = v.trim();
      } else {
        out.skinToneHex = v;
      }
      continue;
    }
    if (k === 'eyeColor' || k === 'irisColor' || k === 'eyeIris') {
      if (typeof v === 'string' && EYE_PRESET_ID_SET.has(v.trim())) {
        out.eyePaletteId = v.trim();
      } else {
        out.eyeIrisHex = v;
      }
      continue;
    }
    if (k === 'height') {
      out.heightScale = v;
      continue;
    }
    if (k === 'build') {
      out.buildId = v;
      continue;
    }
    if (k === 'race') {
      out.raceId = v;
      continue;
    }
    if (k === 'pupilStyle') {
      out.eyePupilStyle = v;
      continue;
    }
    if (k === 'blink') {
      out.blinkState = v;
      continue;
    }

    // Pass canonical keys through directly
    out[k] = v;
  }

  // Validate explicit hex conversions up front for consistent error codes
  const explicitHexKeys = [
    'skinToneHex', 'hairColorHex', 'eyebrowColorHex',
    'beardColorHex', 'eyeIrisHex', 'markColorHex', 'scleraHex',
  ];
  for (let i = 0; i < explicitHexKeys.length; i += 1) {
    const hk = explicitHexKeys[i];
    if (hasOwn(out, hk) && out[hk] !== undefined && out[hk] !== null) {
      if (!normalizeStrictHex(out[hk])) {
        return {
          ok: false,
          code: 'INVALID_HEX_COLOR',
          reason: 'Invalid hex color for ' + hk + ': ' + String(out[hk]),
        };
      }
    }
  }

  return { ok: true, patch: out };
}

/**
 * Creates a lightweight pure scene root compatible with both `CharacterStudio` and
 * Three.js-style `scene.add` / `scene.remove` / `scene.traverse` inspection.
 */
export function createStudioScene(name = 'character_studio_scene') {
  return createStudioSceneNode(name, 'Scene', { isStudioScene: true });
}

/**
 * Returns a frozen catalog of all valid character customization & wardrobe options
 * ready for `WP-AC22` showcase UI controls.
 */
export function getStudioPresetOptions(catalog = null) {
  const cat = catalog || createDefaultCharacterCatalog();
  const garmentIds = typeof cat.list === 'function' ? cat.list() : Object.freeze([]);
  const outfitIds = typeof cat.outfits === 'function'
    ? cat.outfits()
    : Object.freeze([STEPPE_DEEL_OUTFIT_ID, STEPPE_FALCONER_OUTFIT_ID, 'bare']);

  return Object.freeze({
    schemaVersion: CHARACTER_STUDIO_SCHEMA_VERSION,
    rigVersion: RIG_VERSION,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    races: PLAYABLE_RACE_IDS,
    defaultRaceId: STEPPE_NOMAD_RACE_ID,
    builds: BODY_BUILD_IDS,
    heightScaleRange: Object.freeze({ min: 0.88, max: 1.14 }),
    facePresets: FACE_PRESET_IDS,
    hairstyles: HAIRSTYLE_IDS,
    hairRenderVariants: HAIR_RENDER_VARIANTS,
    eyebrows: EYEBROW_IDS,
    beards: BEARD_IDS,
    earHornAttachments: EAR_HORN_ATTACHMENT_IDS,
    tattooScars: TATTOO_SCAR_IDS,
    expressions: EXPRESSIONS_17_ORDER,
    blinkStates: BLINK_STATES,
    eyePupilStyles: EYE_PUPIL_STYLES,
    eyeSpec: REV_C3_EYE_SPEC,
    paletteChannels: PALETTE_CHANNEL_NAMES,
    palettePresets: listPalettePresets(),
    bodyRegions: CANONICAL_BODY_REGION_IDS,
    protectedRegions: PROTECTED_BODY_REGIONS,
    outfitIds,
    garmentIds,
  });
}

// ============================================================================
// Top-Level Functional Public API (WP-AC25 / WP-AC22 Contract)
// ============================================================================

/**
 * Builds a complete, isolated live character handle ready for studio preview.
 *
 * @param {object} [recipe]
 * @param {string|string[]|object|null} [loadout]
 * @param {object|Map|Function|null} [catalog]
 * @param {object} [options]
 */
export function buildCharacter(recipe = {}, loadout = null, catalog = null, options = {}) {
  return assembleCharacter(recipe, loadout, catalog, options);
}

/**
 * Previews an appearance patch on a single character handle (face, hair, brow, beard,
 * ear/horn, tattoo/scar, skin/hairColor/eyeColor/palette, expression, blink, height, build, race)
 * without mutating any other character handle in the studio or scene.
 */
export function previewAppearancePatch(handle, patch = {}, options = {}) {
  if (!handle || handle.disposed) {
    return Object.freeze({ ok: false, code: 'DISPOSED', reason: 'character_disposed' });
  }
  const norm = normalizeStudioAppearancePatch(patch);
  if (!norm.ok) {
    return Object.freeze({ ok: false, code: norm.code, reason: norm.reason });
  }
  return patchCharacterAppearance(handle, norm.patch, options);
}

/**
 * Equips a garment ID, outfit preset ID, garment descriptor, or array of garments onto
 * `handle`. Fail-closed on invalid/missing garment IDs, protected-zone masking attempts,
 * or concentric layer collisions; never mutates `handle.recipe.hairstyleId`.
 */
export function equipPreview(handle, garmentId, options = {}) {
  if (!handle || handle.disposed) {
    return Object.freeze({ ok: false, code: 'DISPOSED', reason: 'character_disposed' });
  }
  if (garmentId === null || garmentId === undefined || garmentId === '') {
    return Object.freeze({
      ok: false,
      code: 'UNKNOWN_GARMENT_ID',
      reason: 'garmentId must be a non-empty garment ID, preset ID, or descriptor',
    });
  }
  return equipCharacterGarment(handle, garmentId, options);
}

/**
 * Unequips a garment by `itemId`, any of the 30 canonical `mountSlots`, `hostSlot`, or `'*'`/`'all'`.
 * Restores refcounted `bodyMask` visibility and restores saved hairstyle (`hair.default`) when
 * headwear is removed, leaving 0 leftover scene nodes.
 */
export function unequipPreview(handle, slotOrItemId) {
  if (!handle || handle.disposed) {
    return Object.freeze({ ok: false, code: 'DISPOSED', reason: 'character_disposed' });
  }
  return unequipCharacterGarment(handle, slotOrItemId);
}

/**
 * Atomically disposes a character handle, detaching its subtree from its parent scene
 * and releasing all owned nodes, buffers, materials, palette state, and listeners
 * (`leakedNodes === 0`).
 */
export function disposeCharacter(handle) {
  return disposeAssembledCharacter(handle);
}

// ============================================================================
// Stateful Multi-Character Studio Controller (WP-AC22 Ready)
// ============================================================================

export class CharacterStudio {
  constructor(options = {}) {
    const opts = options && typeof options === 'object' ? options : {};
    this.schemaVersion = CHARACTER_STUDIO_SCHEMA_VERSION;
    this.scene = opts.scene && typeof opts.scene.add === 'function'
      ? opts.scene
      : createStudioScene(opts.sceneName || 'character_studio_scene');
    this.catalog = opts.catalog || createDefaultCharacterCatalog();
    this.defaultLod = Math.max(0, Math.min(2, Number(opts.lod ?? opts.lodLevel ?? 0) | 0));
    this._handlesById = new Map();
    this._handlesByActorId = new Map();
    this._disposed = false;
  }

  get disposed() {
    return this._disposed;
  }

  get characterCount() {
    return this._handlesById.size;
  }

  _resolveHandle(handleOrId) {
    if (!handleOrId) return null;
    if (typeof handleOrId === 'string') {
      return this._handlesById.get(handleOrId) || this._handlesByActorId.get(handleOrId) || null;
    }
    return handleOrId;
  }

  buildCharacter(recipe = {}, loadout = null, catalog = null, options = {}) {
    if (this._disposed) {
      throw new Error('CharacterStudio has been disposed');
    }
    const opts = options && typeof options === 'object' ? options : {};
    const effectiveCatalog = catalog || this.catalog;
    const attachToScene = opts.attachToScene !== false;
    const targetScene = opts.scene || (attachToScene ? this.scene : null);

    const handle = buildCharacter(recipe, loadout, effectiveCatalog, {
      ...opts,
      lod: opts.lod ?? opts.lodLevel ?? this.defaultLod,
      scene: targetScene,
    });

    this._handlesById.set(handle.handleId, handle);
    this._handlesByActorId.set(handle.actorId, handle);
    return handle;
  }

  previewAppearancePatch(handleOrId, patch = {}, options = {}) {
    if (this._disposed) {
      return Object.freeze({ ok: false, code: 'STUDIO_DISPOSED', reason: 'studio_disposed' });
    }
    const handle = this._resolveHandle(handleOrId);
    if (!handle) {
      return Object.freeze({ ok: false, code: 'UNKNOWN_CHARACTER', reason: 'character_handle_not_found' });
    }
    return previewAppearancePatch(handle, patch, options);
  }

  equipPreview(handleOrId, garmentId, options = {}) {
    if (this._disposed) {
      return Object.freeze({ ok: false, code: 'STUDIO_DISPOSED', reason: 'studio_disposed' });
    }
    const handle = this._resolveHandle(handleOrId);
    if (!handle) {
      return Object.freeze({ ok: false, code: 'UNKNOWN_CHARACTER', reason: 'character_handle_not_found' });
    }
    const opts = options && typeof options === 'object' ? options : {};
    return equipPreview(handle, garmentId, {
      ...opts,
      catalog: opts.catalog || this.catalog,
    });
  }

  unequipPreview(handleOrId, slotOrItemId) {
    if (this._disposed) {
      return Object.freeze({ ok: false, code: 'STUDIO_DISPOSED', reason: 'studio_disposed' });
    }
    const handle = this._resolveHandle(handleOrId);
    if (!handle) {
      return Object.freeze({ ok: false, code: 'UNKNOWN_CHARACTER', reason: 'character_handle_not_found' });
    }
    return unequipPreview(handle, slotOrItemId);
  }

  disposeCharacter(handleOrId) {
    const handle = this._resolveHandle(handleOrId);
    if (!handle) {
      return Object.freeze({
        ok: false,
        code: 'UNKNOWN_CHARACTER',
        disposed: false,
        leakedNodes: 0,
      });
    }
    const res = disposeCharacter(handle);
    this._handlesById.delete(handle.handleId);
    if (this._handlesByActorId.get(handle.actorId) === handle) {
      this._handlesByActorId.delete(handle.actorId);
    }

    // Extra scene-level leak audit against this.scene
    let sceneLeakedNodes = 0;
    if (this.scene && typeof this.scene.traverse === 'function') {
      this.scene.traverse((node) => {
        if (node === this.scene) return;
        if (
          node === handle.sceneRoot ||
          node.userData?.handleId === handle.handleId ||
          node.userData?.ownerHandleId === handle.handleId
        ) {
          sceneLeakedNodes += 1;
        }
      });
    }

    return Object.freeze({
      ...res,
      leakedNodes: Math.max(res.leakedNodes, sceneLeakedNodes),
      remainingCharacters: this._handlesById.size,
    });
  }

  getCharacter(handleOrActorId) {
    return this._resolveHandle(handleOrActorId);
  }

  listCharacters() {
    return Object.freeze([...this._handlesById.values()]);
  }

  listCatalogOptions() {
    return getStudioPresetOptions(this.catalog);
  }

  countSceneNodes() {
    return countLiveSceneNodes(this.scene);
  }

  dispose() {
    if (this._disposed) {
      return Object.freeze({ ok: true, alreadyDisposed: true, disposedCount: 0, leakedNodes: 0 });
    }
    let disposedCount = 0;
    let leakedNodes = 0;
    for (const handle of [...this._handlesById.values()]) {
      const res = this.disposeCharacter(handle);
      disposedCount += 1;
      leakedNodes += res.leakedNodes || 0;
    }
    this._handlesById.clear();
    this._handlesByActorId.clear();
    this._disposed = true;

    const leftoverSceneChildren = Array.isArray(this.scene?.children) ? this.scene.children.length : 0;
    return Object.freeze({
      ok: leakedNodes === 0 && leftoverSceneChildren === 0,
      alreadyDisposed: false,
      disposedCount,
      leakedNodes: leakedNodes + leftoverSceneChildren,
      remainingSceneChildren: leftoverSceneChildren,
    });
  }
}

export function createCharacterStudio(options = {}) {
  return new CharacterStudio(options);
}

export {
  countLiveSceneNodes,
  createDefaultCharacterCatalog,
};

export default Object.freeze({
  schemaVersion: CHARACTER_STUDIO_SCHEMA_VERSION,
  CharacterStudio,
  createCharacterStudio,
  createStudioScene,
  getStudioPresetOptions,
  buildCharacter,
  previewAppearancePatch,
  equipPreview,
  unequipPreview,
  disposeCharacter,
  countLiveSceneNodes,
  createDefaultCharacterCatalog,
});
