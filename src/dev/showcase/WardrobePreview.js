/**
 * @file src/dev/showcase/WardrobePreview.js
 * Isolated lazy showcase preview adapter for validated
 * `pack_c7_legacy_wardrobe_zone_meta` slot-group atlas entries (`wardrobe_ui`).
 *
 * Guarantees:
 * - Strictly gates on `hasLiveWardrobeAdapter` and matching pack identity.
 * - Reads sample garments exclusively from `entry.zoneAtlasMeta.records`
 *   (`core_140_catalog` rows whose IDs resolve in `WardrobeFashionAndDyeSystem3D`
 *   with matching slots). Never fabricates substitutes, never falls back across
 *   slots or unrelated garments, and excludes non-runtime legacy/workwear rows
 *   with explicit counts.
 * - Allocates a strictly isolated `createContractCharacterRig3D`,
 *   `createGarmentFitResolver`, and `FashionVoxelPatternCompiler3D` per handle;
 *   never reads or mutates caller/player wardrobe state, shared resolver/compiler
 *   caches, or global garment registries.
 * - Supports live slot switching, sample garment switching, unequip, reversible
 *   dual-channel dye re-baking (primary and accent channels while preserving
 *   hardware-fixed vertices), bounded idle breathing motion, reset, and
 *   idempotent disposal that restores base body masks and releases owned
 *   geometries without disposing shared materials.
 */

import { replacementSystem } from '../../core/asset_runtime/WorldAssetPolicy.js';
import {
  PLAYABLE_17_RACE_IDS,
  createContractCharacterRig3D,
  createGarmentFitResolver,
} from '../../physics/GarmentFitResolver.js';
import {
  FASHION_DYES_36_CATALOG,
  FASHION_DYES_36_LIST,
  FASHION_SLOTS_7,
  FashionVoxelPatternCompiler3D,
  applyDualChannelGarmentDye,
  disposeHybridWardrobeOnRig3D,
  getFashionGarmentById,
  mountOutfitOnHeroicRig3D,
} from '../../systems/WardrobeFashionAndDyeSystem3D.js';
import { buildGarmentDisplayCardModel } from '../../ui/hud/WardrobeCatalogAdapter.js';
import { hasLiveWardrobeAdapter } from './PreviewCapabilities.js';

const LIVE_WARDROBE_PACK_ID = 'pack_c7_legacy_wardrobe_zone_meta';
const LIVE_WARDROBE_SOURCE_TIER = 'core_140_catalog';
const LIVE_WARDROBE_SOURCE_PACK_ID = 'core_wardrobe_140';
const VALID_RACE_SET = new Set(PLAYABLE_17_RACE_IDS);
const VALID_BODY_BUILDS = new Set(['balanced', 'athletic', 'slender', 'stocky', 'broad']);
const FORBIDDEN_OWN_KEYS = Object.freeze(['__proto__', 'constructor', 'prototype']);

const PREFERRED_CYCLE_DYE_IDS = Object.freeze([
  'dye_madder_crimson',
  'dye_lapis_royal_blue',
  'dye_malachite_emerald',
  'dye_turmeric_dark_gold',
  'dye_violet_amethyst',
  'dye_woad_indigo',
  'dye_ochre_terracotta',
  'dye_bone_porcelain_ivory',
]);

const CYCLE_DYE_IDS = Object.freeze(
  PREFERRED_CYCLE_DYE_IDS.filter((id) =>
    Object.prototype.hasOwnProperty.call(FASHION_DYES_36_CATALOG, id)
  ).concat(
    PREFERRED_CYCLE_DYE_IDS.length > 0
      ? []
      : FASHION_DYES_36_LIST.slice(0, 8).map((d) => d.id)
  )
);

const ATLAS_FOCUS_FRAMING = Object.freeze({
  c7_wzone_atlas_head_face: Object.freeze({ focusHeightRatio: 0.88, focusSpanM: 0.56 }),
  c7_wzone_atlas_upper_torso: Object.freeze({ focusHeightRatio: 0.58, focusSpanM: 0.92 }),
  c7_wzone_atlas_lower_foot: Object.freeze({ focusHeightRatio: 0.28, focusSpanM: 0.90 }),
  c7_wzone_atlas_cloak_waist: Object.freeze({ focusHeightRatio: 0.52, focusSpanM: 1.05 }),
});

function hasOwn(obj, key) {
  return Boolean(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

function isPlainObject(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

function isCleanPlainRecord(val) {
  if (!isPlainObject(val)) return false;
  if (Object.getOwnPropertySymbols(val).length > 0) return false;
  for (let i = 0; i < FORBIDDEN_OWN_KEYS.length; i += 1) {
    if (hasOwn(val, FORBIDDEN_OWN_KEYS[i])) return false;
  }
  return true;
}

function readOwnEnumerableData(obj, key) {
  if (!obj || typeof obj !== 'object') return { ok: false, exists: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, exists: false, value: undefined };
  if (!desc.enumerable || 'get' in desc || 'set' in desc) {
    return { ok: false, exists: true, value: undefined };
  }
  return { ok: true, exists: true, value: desc.value };
}

function readOwnString(obj, key) {
  const prop = readOwnEnumerableData(obj, key);
  if (!prop.ok) return { ok: false, value: '' };
  if (!prop.exists || prop.value === undefined || prop.value === null) return { ok: true, value: '' };
  return typeof prop.value === 'string' ? { ok: true, value: prop.value } : { ok: false, value: '' };
}

function makeRejection(message, code, reason, target = null, detail = null) {
  const err = new Error(message);
  err.code = code;
  err.reason = reason;
  err.target = target;
  if (detail !== null) err.detail = detail;
  return err;
}

function resolvePackId(entry, opts) {
  const optPackProp = readOwnString(opts, 'packId');
  const entryPackProp = readOwnString(entry, 'packId');
  if (!optPackProp.ok || !entryPackProp.ok) return { ok: false, packId: '' };
  if (optPackProp.value && entryPackProp.value && optPackProp.value !== entryPackProp.value) {
    return { ok: false, packId: '' };
  }
  if (optPackProp.value) {
    return optPackProp.value === LIVE_WARDROBE_PACK_ID
      ? { ok: true, packId: optPackProp.value }
      : { ok: false, packId: '' };
  }
  const packProp = readOwnEnumerableData(opts, 'pack');
  if (!packProp.ok) return { ok: false, packId: '' };
  const packObj = packProp.exists && packProp.value && typeof packProp.value === 'object' ? packProp.value : null;
  if (packObj) {
    const direct = readOwnString(packObj, 'packId');
    if (direct.ok && direct.value) {
      if (entryPackProp.value && direct.value !== entryPackProp.value) {
        return { ok: false, packId: '' };
      }
      return direct.value === LIVE_WARDROBE_PACK_ID
        ? { ok: true, packId: direct.value }
        : { ok: false, packId: '' };
    }
    const descProp = readOwnEnumerableData(packObj, 'descriptor');
    if (descProp.ok && descProp.exists && descProp.value && typeof descProp.value === 'object') {
      const desc = readOwnString(descProp.value, 'packId');
      if (desc.ok && desc.value) {
        if (entryPackProp.value && desc.value !== entryPackProp.value) {
          return { ok: false, packId: '' };
        }
        return desc.value === LIVE_WARDROBE_PACK_ID
          ? { ok: true, packId: desc.value }
          : { ok: false, packId: '' };
      }
    }
  }
  if (entryPackProp.value && entryPackProp.value !== LIVE_WARDROBE_PACK_ID) {
    return { ok: false, packId: '' };
  }
  return { ok: true, packId: entryPackProp.value };
}

function isDescendantOf(root, node) {
  let cur = node;
  while (cur) {
    if (cur === root) return true;
    cur = cur.parent;
  }
  return false;
}

function collectAtlasSamplePool(entry) {
  const meta = entry.zoneAtlasMeta;
  const coveredSlots = [...meta.coveredSlots];
  const samplesBySlot = new Map();
  const sampleById = new Map();
  for (let i = 0; i < coveredSlots.length; i += 1) {
    samplesBySlot.set(coveredSlots[i], []);
  }

  let excludedRecordCount = 0;
  let excludedLegacyCount = 0;
  let excludedWorkwearCount = 0;
  let liveSampleCount = 0;

  for (let i = 0; i < meta.records.length; i += 1) {
    const rec = meta.records[i];
    const isCore =
      rec.sourceTier === LIVE_WARDROBE_SOURCE_TIER &&
      rec.sourcePackId === LIVE_WARDROBE_SOURCE_PACK_ID;
    if (!isCore) {
      excludedRecordCount += 1;
      if (rec.sourceTier === 'legacy_c1_c6') excludedLegacyCount += 1;
      else if (rec.sourceTier === 'c7_daily_workwear') excludedWorkwearCount += 1;
      continue;
    }

    const bp = getFashionGarmentById(rec.garmentId);
    if (!bp || bp.slot !== rec.slot) {
      return { ok: false, reason: 'unregistered_core_garment', detail: rec.garmentId };
    }
    const priDyeId = bp.defaultPrimaryDye;
    const accDyeId = bp.defaultAccentDye;
    if (!hasOwn(FASHION_DYES_36_CATALOG, priDyeId) || !hasOwn(FASHION_DYES_36_CATALOG, accDyeId)) {
      return { ok: false, reason: 'invalid_default_dye', detail: rec.garmentId };
    }

    const sample = Object.freeze({
      garmentId: bp.id,
      slot: rec.slot,
      nameZh: bp.nameZh || bp.id,
      collectionId: bp.collectionId || '',
      blueprint: bp,
      defaultPrimaryDyeId: priDyeId,
      defaultAccentDyeId: accDyeId,
      shellLayer: rec.shellLayer,
      canToggleRouteC: rec.canToggleRouteC === true,
      rigidZoneCount: rec.rigidMicroVoxelZones.length,
      softClothZoneCount: rec.routeCSoftClothZones.length,
    });
    samplesBySlot.get(rec.slot).push(sample);
    sampleById.set(bp.id, sample);
    liveSampleCount += 1;
  }

  for (let i = 0; i < coveredSlots.length; i += 1) {
    const list = samplesBySlot.get(coveredSlots[i]);
    if (!list || list.length === 0) {
      return { ok: false, reason: 'missing_live_garment_samples', detail: coveredSlots[i] };
    }
  }

  return {
    ok: true,
    coveredSlots,
    samplesBySlot,
    sampleById,
    liveSampleCount,
    excludedRecordCount,
    excludedLegacyCount,
    excludedWorkwearCount,
    totalRecordCount: meta.records.length,
  };
}

function freezeCardSummary(garmentId, primaryDyeId, accentDyeId) {
  const card = buildGarmentDisplayCardModel(garmentId, { primaryDyeId, accentDyeId });
  return Object.freeze({
    garmentId: card.garmentId,
    atlasKey: card.atlasKey,
    iconRecipeId: card.iconRecipeId,
    name: card.name,
    slotId: card.slotId,
    slotLabelZh: card.slotLabelZh,
    collectionNameZh: card.collectionNameZh,
    primaryDyeId: card.primaryDyeId,
    accentDyeId: card.secondaryDyeId,
    primaryDyeNameZh: card.primaryDyeNameZh,
    secondaryDyeNameZh: card.secondaryDyeNameZh,
    primaryHex: card.primaryHex,
    secondaryHex: card.secondaryHex,
  });
}

/**
 * Lazily build an isolated, reversible wardrobe try-on preview handle for a
 * validated `wardrobe_ui` slot-group atlas entry.
 *
 * @param {object} entry
 * @param {object} [options]
 * @returns {Promise<{ note: string, update: Function, dispose: Function, handle: object }>}
 */
export async function buildWardrobePreview(entry, options = {}) {
  if (options !== undefined && options !== null && !isCleanPlainRecord(options)) {
    throw makeRejection(
      '衣橱预览选项无效',
      'INVALID_WARDROBE_PREVIEW_OPTIONS',
      'invalid_options'
    );
  }
  const opts = options && typeof options === 'object' ? options : {};
  const idProp = readOwnString(entry, 'id');
  const catProp = readOwnString(entry, 'category');
  const baseProp = readOwnString(entry, 'baseClass');
  const craftProp = readOwnString(entry, 'craftTier');
  const entryId = idProp.ok ? idProp.value : '';
  const packRes = resolvePackId(entry, opts);
  const resolvedPackId = packRes.ok ? packRes.packId : '';
  const summary = {
    id: entryId,
    category: catProp.ok ? catProp.value : undefined,
    baseClass: baseProp.ok ? baseProp.value : undefined,
  };
  const resolvedSystem =
    packRes.ok && idProp.ok && catProp.ok && baseProp.ok
      ? replacementSystem(resolvedPackId, summary)
      : null;

  if (!packRes.ok || !craftProp.ok || !hasLiveWardrobeAdapter(entry, resolvedSystem)) {
    throw makeRejection(
      '缺少完整的衣橱分区、槽位、成衣样本或染区元数据，无法开启实时预览',
      'UNSUPPORTED_WARDROBE_PREVIEW',
      'unsupported_wardrobe_preview',
      entryId || null
    );
  }

  const isStaleProp = readOwnEnumerableData(opts, 'isStale');
  const signalProp = readOwnEnumerableData(opts, 'signal');
  const raceProp = readOwnEnumerableData(opts, 'raceId');
  const heightProp = readOwnEnumerableData(opts, 'heightScale');
  const buildProp = readOwnEnumerableData(opts, 'bodyBuildId');
  if (!isStaleProp.ok || !signalProp.ok || !raceProp.ok || !heightProp.ok || !buildProp.ok) {
    throw makeRejection(
      '衣橱预览选项无效',
      'INVALID_WARDROBE_PREVIEW_OPTIONS',
      'invalid_options',
      entryId
    );
  }

  const isStale = typeof isStaleProp.value === 'function' ? isStaleProp.value : null;
  const signal = signalProp.value && typeof signalProp.value === 'object' ? signalProp.value : null;
  if (isStale?.() || signal?.aborted) {
    throw makeRejection('衣橱试穿预览已取消', 'WARDROBE_PREVIEW_STALE', 'stale_generation', entryId);
  }

  const raceId = raceProp.exists && raceProp.value !== undefined ? raceProp.value : 'human';
  if (typeof raceId !== 'string' || !VALID_RACE_SET.has(raceId)) {
    throw makeRejection('衣橱试穿种族参数无效', 'INVALID_WARDROBE_RACE', 'invalid_race_id', entryId);
  }

  const heightScale = heightProp.exists && heightProp.value !== undefined ? heightProp.value : 1.0;
  if (typeof heightScale !== 'number' || !Number.isFinite(heightScale) || heightScale < 0.88 || heightScale > 1.14) {
    throw makeRejection('衣橱试穿身高比例无效', 'INVALID_WARDROBE_HEIGHT', 'invalid_height_scale', entryId);
  }

  const bodyBuildId = buildProp.exists && buildProp.value !== undefined ? buildProp.value : 'balanced';
  if (typeof bodyBuildId !== 'string' || !VALID_BODY_BUILDS.has(bodyBuildId)) {
    throw makeRejection('衣橱试穿体型参数无效', 'INVALID_WARDROBE_BUILD', 'invalid_body_build', entryId);
  }

  const pool = collectAtlasSamplePool(entry);
  if (!pool.ok) {
    throw makeRejection(
      '衣橱分区缺少可绑定的运行时成衣样本，无法开启实时预览',
      'UNSUPPORTED_WARDROBE_PREVIEW',
      pool.reason,
      entryId,
      pool.detail ?? null
    );
  }

  if (CYCLE_DYE_IDS.length < 2) {
    throw makeRejection(
      '缺少可用的植物与矿物染料目录，无法开启染区预览',
      'UNSUPPORTED_WARDROBE_PREVIEW',
      'missing_dye_catalog',
      entryId
    );
  }

  let rig = null;
  let fitResolver = null;
  let compiler = null;
  const baseBodyGeometries = new Set();
  const compiledPrototypeGeometries = new Set();
  let aborted = false;
  const onAbort = () => {
    aborted = true;
  };
  if (signal && typeof signal.addEventListener === 'function') {
    signal.addEventListener('abort', onAbort, { once: true });
  }

  const cleanupOwnedResources = () => {
    if (rig && fitResolver && compiler) {
      try {
        mountOutfitOnHeroicRig3D(rig, {}, { fitResolver, compiler });
      } catch (_err) {}
    }
    if (rig) {
      try {
        disposeHybridWardrobeOnRig3D(rig);
      } catch (_err) {}
    }
    if (fitResolver) {
      try {
        fitResolver.dispose();
      } catch (_err) {}
    }
    for (const geo of compiledPrototypeGeometries) {
      try {
        geo.dispose();
      } catch (_err) {}
    }
    compiledPrototypeGeometries.clear();
    for (const geo of baseBodyGeometries) {
      try {
        geo.dispose();
      } catch (_err) {}
    }
    baseBodyGeometries.clear();
    if (rig?.root) {
      rig.root.removeFromParent();
      rig.root.clear();
    }
  };

  try {
    rig = createContractCharacterRig3D({ raceId, heightScale, bodyBuildId });
    const regionValues = Object.values(rig.regionNodes || {});
    for (let i = 0; i < regionValues.length; i += 1) {
      const geo = regionValues[i]?.geometry;
      if (geo && typeof geo.dispose === 'function') baseBodyGeometries.add(geo);
    }
    fitResolver = createGarmentFitResolver({ maxCacheEntries: 24 });
    const rawCompiler = new FashionVoxelPatternCompiler3D();
    compiler = {
      compilePrototypePartSpecs(blueprint) {
        const specs = rawCompiler.compilePrototypePartSpecs(blueprint);
        for (let i = 0; i < specs.length; i += 1) {
          const geo = specs[i]?.geometry;
          if (geo && typeof geo.dispose === 'function') compiledPrototypeGeometries.add(geo);
        }
        return specs;
      },
    };

    if (aborted || isStale?.() || signal?.aborted) {
      throw makeRejection('衣橱试穿预览已取消', 'WARDROBE_PREVIEW_STALE', 'stale_generation', entryId);
    }
  } catch (err) {
    cleanupOwnedResources();
    throw err;
  } finally {
    if (signal && typeof signal.removeEventListener === 'function') {
      signal.removeEventListener('abort', onAbort);
    }
  }

  const coveredSlotSet = new Set(pool.coveredSlots);
  const bindRotations = {
    torsoX: rig.torsoMesh ? rig.torsoMesh.rotation.x : 0,
    torsoY: rig.torsoMesh ? rig.torsoMesh.rotation.y : 0,
    headY: rig.headPivot ? rig.headPivot.rotation.y : 0,
    capeX: rig.capePivot ? rig.capePivot.rotation.x : 0,
  };

  const loadoutBySlot = new Map();
  for (let i = 0; i < pool.coveredSlots.length; i += 1) {
    loadoutBySlot.set(pool.coveredSlots[i], null);
  }

  let activeSlot = pool.coveredSlots[0];
  let activeMounted = {};
  let lastDyeStats = null;
  let elapsed = 0;
  let suspended = false;
  let disposed = false;

  function applyBindPose() {
    if (rig.torsoMesh) {
      rig.torsoMesh.rotation.x = bindRotations.torsoX;
      rig.torsoMesh.rotation.y = bindRotations.torsoY;
    }
    if (rig.headPivot) {
      rig.headPivot.rotation.y = bindRotations.headY;
    }
    if (rig.capePivot) {
      rig.capePivot.rotation.x = bindRotations.capeX;
    }
  }

  function syncMount() {
    const slotMap = {};
    for (let i = 0; i < pool.coveredSlots.length; i += 1) {
      const slotId = pool.coveredSlots[i];
      const item = loadoutBySlot.get(slotId);
      if (item) {
        slotMap[slotId] = {
          garmentId: item.garmentId,
          primaryDyeId: item.primaryDyeId,
          accentDyeId: item.accentDyeId,
        };
      }
    }
    activeMounted = mountOutfitOnHeroicRig3D(rig, slotMap, { fitResolver, compiler }) || {};
  }

  function countMountedMeshes(slotId) {
    const rec = activeMounted[slotId];
    if (!rec || !Array.isArray(rec.partMeshes)) return 0;
    let count = 0;
    for (let i = 0; i < rec.partMeshes.length; i += 1) {
      if (isDescendantOf(rig.root, rec.partMeshes[i])) count += 1;
    }
    return count;
  }

  function buildSlotResult(slotId) {
    const equipped = loadoutBySlot.get(slotId) || null;
    if (!equipped) {
      return Object.freeze({ ok: true, slotId, equipped: false, garmentId: null });
    }
    const pri = FASHION_DYES_36_CATALOG[equipped.primaryDyeId];
    const acc = FASHION_DYES_36_CATALOG[equipped.accentDyeId];
    return Object.freeze({
      ok: true,
      slotId,
      equipped: true,
      garmentId: equipped.garmentId,
      primaryDyeId: equipped.primaryDyeId,
      accentDyeId: equipped.accentDyeId,
      primaryHex: pri ? pri.hex : null,
      secondaryHex: acc ? acc.hex : null,
      partMeshCount: countMountedMeshes(slotId),
    });
  }

  function selectGarment(garmentId, slotId = activeSlot, selectOpts = {}) {
    if (disposed) return Object.freeze({ ok: false, reason: 'disposed' });
    if (typeof slotId !== 'string' || !coveredSlotSet.has(slotId)) {
      return Object.freeze({ ok: false, reason: 'unsupported_slot' });
    }
    if (typeof garmentId !== 'string' || !garmentId) {
      return Object.freeze({ ok: false, reason: 'unknown_garment_in_atlas' });
    }
    const sample = pool.sampleById.get(garmentId);
    if (!sample || sample.slot !== slotId) {
      return Object.freeze({ ok: false, reason: 'unknown_garment_in_atlas' });
    }
    if (selectOpts !== undefined && selectOpts !== null && !isCleanPlainRecord(selectOpts)) {
      return Object.freeze({ ok: false, reason: 'invalid_options' });
    }
    const preserveProp = selectOpts ? readOwnEnumerableData(selectOpts, 'preserveDyes') : { ok: true, exists: false, value: false };
    if (!preserveProp.ok) return Object.freeze({ ok: false, reason: 'invalid_options' });
    const preserveDyes = preserveProp.value === true;
    const prev = loadoutBySlot.get(slotId);
    const nextPri = preserveDyes && prev ? prev.primaryDyeId : sample.defaultPrimaryDyeId;
    const nextAcc = preserveDyes && prev ? prev.accentDyeId : sample.defaultAccentDyeId;

    loadoutBySlot.set(slotId, {
      garmentId: sample.garmentId,
      primaryDyeId: nextPri,
      accentDyeId: nextAcc,
    });
    activeSlot = slotId;
    try {
      syncMount();
    } catch (_err) {
      loadoutBySlot.set(slotId, prev || null);
      try {
        syncMount();
      } catch (_rollbackErr) {}
      return Object.freeze({ ok: false, reason: 'mount_failed' });
    }
    lastDyeStats = null;
    return buildSlotResult(slotId);
  }

  function selectSlot(slotId, slotOpts = {}) {
    if (disposed) return Object.freeze({ ok: false, reason: 'disposed' });
    if (typeof slotId !== 'string' || !coveredSlotSet.has(slotId)) {
      return Object.freeze({ ok: false, reason: 'unsupported_slot' });
    }
    if (slotOpts !== undefined && slotOpts !== null && !isCleanPlainRecord(slotOpts)) {
      return Object.freeze({ ok: false, reason: 'invalid_options' });
    }
    const autoProp = slotOpts ? readOwnEnumerableData(slotOpts, 'autoEquip') : { ok: true, exists: false, value: true };
    if (!autoProp.ok) return Object.freeze({ ok: false, reason: 'invalid_options' });
    activeSlot = slotId;
    const autoEquip = autoProp.value !== false;
    if (autoEquip && !loadoutBySlot.get(slotId)) {
      const first = pool.samplesBySlot.get(slotId)[0];
      return selectGarment(first.garmentId, slotId);
    }
    return buildSlotResult(slotId);
  }

  function cycleGarment(delta = 1, slotId = activeSlot) {
    if (disposed) return Object.freeze({ ok: false, reason: 'disposed' });
    if (typeof slotId !== 'string' || !coveredSlotSet.has(slotId)) {
      return Object.freeze({ ok: false, reason: 'unsupported_slot' });
    }
    const step = Number.isSafeInteger(delta) ? delta : 1;
    const list = pool.samplesBySlot.get(slotId);
    const cur = loadoutBySlot.get(slotId);
    const curIdx = cur ? list.findIndex((s) => s.garmentId === cur.garmentId) : -1;
    const nextIdx = ((curIdx < 0 ? 0 : curIdx + step) % list.length + list.length) % list.length;
    return selectGarment(list[nextIdx].garmentId, slotId);
  }

  function unequipSlot(slotId = activeSlot) {
    if (disposed) return Object.freeze({ ok: false, reason: 'disposed' });
    if (typeof slotId !== 'string' || !coveredSlotSet.has(slotId)) {
      return Object.freeze({ ok: false, reason: 'unsupported_slot' });
    }
    loadoutBySlot.set(slotId, null);
    syncMount();
    lastDyeStats = null;
    return Object.freeze({ ok: true, slotId, equipped: false, garmentId: null });
  }

  function setDye(dyeInput = {}) {
    if (disposed) return Object.freeze({ ok: false, reason: 'disposed' });
    if (!isCleanPlainRecord(dyeInput)) {
      return Object.freeze({ ok: false, reason: 'invalid_options' });
    }
    const slotProp = readOwnEnumerableData(dyeInput, 'slotId');
    const priProp = readOwnEnumerableData(dyeInput, 'primaryDyeId');
    const accProp = readOwnEnumerableData(dyeInput, 'accentDyeId');
    const secProp = readOwnEnumerableData(dyeInput, 'secondaryDyeId');
    if (!slotProp.ok || !priProp.ok || !accProp.ok || !secProp.ok) {
      return Object.freeze({ ok: false, reason: 'invalid_options' });
    }
    const slotId = slotProp.exists && slotProp.value !== undefined ? slotProp.value : activeSlot;
    if (typeof slotId !== 'string' || !coveredSlotSet.has(slotId)) {
      return Object.freeze({ ok: false, reason: 'unsupported_slot' });
    }
    const current = loadoutBySlot.get(slotId);
    if (!current) {
      return Object.freeze({ ok: false, reason: 'slot_empty' });
    }

    const rawPri = priProp.exists ? priProp.value : undefined;
    const rawAcc = accProp.exists ? accProp.value : secProp.exists ? secProp.value : undefined;
    if (rawPri === undefined && rawAcc === undefined) {
      return Object.freeze({ ok: false, reason: 'missing_dye_input' });
    }

    let nextPri = current.primaryDyeId;
    if (rawPri !== undefined) {
      if (typeof rawPri !== 'string' || !hasOwn(FASHION_DYES_36_CATALOG, rawPri)) {
        return Object.freeze({ ok: false, reason: 'unknown_dye' });
      }
      nextPri = rawPri;
    }

    let nextAcc = current.accentDyeId;
    if (rawAcc !== undefined) {
      if (typeof rawAcc !== 'string' || !hasOwn(FASHION_DYES_36_CATALOG, rawAcc)) {
        return Object.freeze({ ok: false, reason: 'unknown_dye' });
      }
      nextAcc = rawAcc;
    }

    const mountedRec = activeMounted[slotId];
    if (!mountedRec || !Array.isArray(mountedRec.partMeshes) || mountedRec.partMeshes.length === 0) {
      return Object.freeze({ ok: false, reason: 'slot_not_mounted' });
    }

    let updatedMeshes = 0;
    let updatedVertices = 0;
    let primaryVertices = 0;
    let accentVertices = 0;
    let hardwareProtectedVertices = 0;
    for (let i = 0; i < mountedRec.partMeshes.length; i += 1) {
      const mesh = mountedRec.partMeshes[i];
      const res = applyDualChannelGarmentDye(mesh, {
        primaryDyeId: nextPri,
        accentDyeId: nextAcc,
      });
      updatedMeshes += res.updatedMeshes;
      updatedVertices += res.updatedVertices;
      primaryVertices += res.primaryVertices;
      accentVertices += res.accentVertices;
      hardwareProtectedVertices += res.hardwareProtectedVertices;
    }
    mountedRec.primaryDyeId = nextPri;
    mountedRec.accentDyeId = nextAcc;

    loadoutBySlot.set(slotId, {
      garmentId: current.garmentId,
      primaryDyeId: nextPri,
      accentDyeId: nextAcc,
    });

    const priEntry = FASHION_DYES_36_CATALOG[nextPri];
    const accEntry = FASHION_DYES_36_CATALOG[nextAcc];
    lastDyeStats = Object.freeze({
      slotId,
      garmentId: current.garmentId,
      primaryDyeId: nextPri,
      accentDyeId: nextAcc,
      updatedMeshes,
      updatedVertices,
      primaryVertices,
      accentVertices,
      hardwareProtectedVertices,
    });

    return Object.freeze({
      ok: true,
      slotId,
      garmentId: current.garmentId,
      primaryDyeId: nextPri,
      accentDyeId: nextAcc,
      primaryHex: priEntry.hex,
      secondaryHex: accEntry.hex,
      updatedMeshes,
      updatedVertices,
      primaryVertices,
      accentVertices,
      hardwareProtectedVertices,
    });
  }

  function cycleDye(channel = 'primary', slotId = activeSlot) {
    if (disposed) return Object.freeze({ ok: false, reason: 'disposed' });
    if (channel !== 'primary' && channel !== 'accent' && channel !== 'secondary') {
      return Object.freeze({ ok: false, reason: 'invalid_dye_channel' });
    }
    const current = loadoutBySlot.get(slotId);
    if (!current) {
      return Object.freeze({ ok: false, reason: 'slot_empty' });
    }
    const currentId = channel === 'primary' ? current.primaryDyeId : current.accentDyeId;
    const idx = CYCLE_DYE_IDS.indexOf(currentId);
    let nextId = CYCLE_DYE_IDS[(idx + 1) % CYCLE_DYE_IDS.length];
    if (nextId === currentId) {
      nextId = CYCLE_DYE_IDS[(idx + 2) % CYCLE_DYE_IDS.length];
    }
    return channel === 'primary'
      ? setDye({ slotId, primaryDyeId: nextId })
      : setDye({ slotId, accentDyeId: nextId });
  }

  function reset() {
    if (disposed) return;
    elapsed = 0;
    suspended = false;
    activeSlot = pool.coveredSlots[0];
    for (let i = 0; i < pool.coveredSlots.length; i += 1) {
      loadoutBySlot.set(pool.coveredSlots[i], null);
    }
    const first = pool.samplesBySlot.get(activeSlot)[0];
    loadoutBySlot.set(activeSlot, {
      garmentId: first.garmentId,
      primaryDyeId: first.defaultPrimaryDyeId,
      accentDyeId: first.defaultAccentDyeId,
    });
    syncMount();
    applyBindPose();
    lastDyeStats = null;
  }

  function update(dt = 0) {
    if (disposed || suspended) return;
    const safeDt = typeof dt === 'number' && Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    if (safeDt <= 0) return;
    elapsed += safeDt;
    fitResolver.beginAnimationFrame();
    try {
      const sway = Math.sin(elapsed * 1.4);
      if (rig.torsoMesh) {
        rig.torsoMesh.rotation.x = bindRotations.torsoX + sway * 0.012;
        rig.torsoMesh.rotation.y = bindRotations.torsoY + Math.sin(elapsed * 0.65) * 0.025;
      }
      if (rig.headPivot) {
        rig.headPivot.rotation.y = bindRotations.headY + Math.sin(elapsed * 0.85) * 0.035;
      }
      if (rig.capePivot) {
        rig.capePivot.rotation.x = bindRotations.capeX + (0.5 + 0.5 * Math.sin(elapsed * 1.9)) * 0.035;
      }
    } finally {
      fitResolver.endAnimationFrame();
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    loadoutBySlot.clear();
    activeMounted = {};
    lastDyeStats = null;
    cleanupOwnedResources();
  }

  const framing = ATLAS_FOCUS_FRAMING[entryId] || { focusHeightRatio: 0.52, focusSpanM: 1.0 };

  const choices =
    pool.coveredSlots.length > 1
      ? pool.coveredSlots.map((slotId) => [
          FASHION_SLOTS_7[slotId]?.nameZh || slotId,
          () => selectSlot(slotId),
        ])
      : pool.samplesBySlot
          .get(pool.coveredSlots[0])
          .slice(0, 4)
          .map((sample) => [sample.nameZh, () => selectGarment(sample.garmentId, sample.slot)]);

  const stage = {
    focusHeightRatio: framing.focusHeightRatio,
    focusSpanM: framing.focusSpanM,
    get active() {
      return !disposed && !suspended;
    },
    get status() {
      const slotLabel = FASHION_SLOTS_7[activeSlot]?.nameZh || '服饰';
      const cur = loadoutBySlot.get(activeSlot);
      if (!cur) {
        return `试穿：${slotLabel} / 未穿戴${suspended ? '（已暂停）' : ''}`;
      }
      const sample = pool.sampleById.get(cur.garmentId);
      const priName = FASHION_DYES_36_CATALOG[cur.primaryDyeId]?.nameZh || '原色';
      const accName = FASHION_DYES_36_CATALOG[cur.accentDyeId]?.nameZh || '滚边';
      const garmentLabel = sample ? sample.nameZh : cur.garmentId;
      return `试穿：${slotLabel} / ${garmentLabel} | 主色 ${priName} | 副色 ${accName}${suspended ? '（已暂停）' : ''}`;
    },
    get inspection() {
      const equippedSlots = {};
      for (let i = 0; i < pool.coveredSlots.length; i += 1) {
        const slotId = pool.coveredSlots[i];
        const cur = loadoutBySlot.get(slotId);
        if (!cur || disposed) {
          equippedSlots[slotId] = null;
          continue;
        }
        const sample = pool.sampleById.get(cur.garmentId);
        const pri = FASHION_DYES_36_CATALOG[cur.primaryDyeId];
        const acc = FASHION_DYES_36_CATALOG[cur.accentDyeId];
        equippedSlots[slotId] = Object.freeze({
          garmentId: cur.garmentId,
          nameZh: sample ? sample.nameZh : cur.garmentId,
          atlasKey: `garment:${cur.garmentId}`,
          primaryDyeId: cur.primaryDyeId,
          accentDyeId: cur.accentDyeId,
          primaryHex: pri ? pri.hex : null,
          secondaryHex: acc ? acc.hex : null,
          shellLayer: sample ? sample.shellLayer : null,
          canToggleRouteC: sample ? sample.canToggleRouteC : false,
          rigidZoneCount: sample ? sample.rigidZoneCount : 0,
          softClothZoneCount: sample ? sample.softClothZoneCount : 0,
          partMeshCount: countMountedMeshes(slotId),
        });
      }
      const activeCur = disposed ? null : loadoutBySlot.get(activeSlot) || null;
      const activeCard = activeCur
        ? freezeCardSummary(activeCur.garmentId, activeCur.primaryDyeId, activeCur.accentDyeId)
        : null;
      return Object.freeze({
        kind: 'wardrobe',
        entryId,
        packId: resolvedPackId || LIVE_WARDROBE_PACK_ID,
        raceId,
        activeSlot,
        coveredSlots: Object.freeze([...pool.coveredSlots]),
        equippedSlots: Object.freeze(equippedSlots),
        liveSampleCount: pool.liveSampleCount,
        excludedRecordCount: pool.excludedRecordCount,
        excludedLegacyCount: pool.excludedLegacyCount,
        excludedWorkwearCount: pool.excludedWorkwearCount,
        totalRecordCount: pool.totalRecordCount,
        activeCard,
        lastDyeStats,
        suspended,
        disposed,
        ready: !disposed,
      });
    },
    listSamples(slotId = activeSlot) {
      if (disposed || typeof slotId !== 'string' || !coveredSlotSet.has(slotId)) {
        return Object.freeze([]);
      }
      return Object.freeze(
        pool.samplesBySlot.get(slotId).map((s) =>
          Object.freeze({
            garmentId: s.garmentId,
            slot: s.slot,
            nameZh: s.nameZh,
            defaultPrimaryDyeId: s.defaultPrimaryDyeId,
            defaultAccentDyeId: s.defaultAccentDyeId,
            canToggleRouteC: s.canToggleRouteC,
          })
        )
      );
    },
    choices,
    commands: [
      ['换一款成衣', () => cycleGarment(1)],
      ['换主色染区', () => cycleDye('primary')],
      ['换副色染区', () => cycleDye('accent')],
      ['卸下当前槽位', () => unequipSlot(activeSlot)],
      ['重置试穿', () => reset()],
    ],
    selectSlot,
    selectGarment,
    cycleGarment,
    unequipSlot,
    setDye,
    cycleDye,
    setSuspended(next) {
      if (!disposed) suspended = Boolean(next);
    },
    reset,
    advance: update,
    update,
  };

  reset();
  const initialMountCount = countMountedMeshes(activeSlot);
  if (initialMountCount <= 0) {
    dispose();
    throw makeRejection(
      '衣橱试穿初始成衣未能挂载到角色骨骼',
      'WARDROBE_MOUNT_FAILED',
      'initial_mount_empty',
      entryId
    );
  }

  return {
    note: `隔离衣橱试穿预览，收录 ${pool.liveSampleCount} 件可试穿成衣，另 ${pool.excludedRecordCount} 条历史或陈列分区记录不含实时试穿蓝图。`,
    update,
    dispose,
    handle: {
      assetId: entryId,
      nativePreview: true,
      ephemeralPreview: true,
      craftTier: craftProp.value || undefined,
      engineEffect: '衣橱试穿',
      group: rig.root,
      stage,
      update,
      dispose,
    },
  };
}
