/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/index.js
 * Track C Round C6 Agent 5 Isolated Polymorphic Asset Pack:
 * pack_c6_mh_monster_forged_gear (24 monster-forged weapons across 8 archetypes
 * paired 1-to-1 with Agent 4's 24 original monsters + 8 Route-C monster armors = 32 assets,
 * 100% V3 Mastercraft 32/32 Finale preserving Golden Exemplar frosthorn.js & Part 1 untouched).
 */

import { MASTER, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import { frosthorn } from './frosthorn.js';
import { upgradeMonsterForgedPart1Entry } from './mastercraftPart1.js';
import { upgradeMonsterForgedPart2Entry } from './mastercraftPart2.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { MONSTER_FORGED_ARMOR_SPECS } from './armorSpecs.js';
import {
  MONSTER_GARMENT_MATERIAL_KEYS,
  MONSTER_WEAPON_MATERIAL_KEYS,
  NINE_CANONICAL_POLITY_IDS,
  buildMonsterGarmentMeta,
  buildMonsterWeaponAttachment,
  buildRouteCHybridRenderHints,
  createGearInteractionSocket,
  createMonsterGearIconRecipe,
  createMonsterGearVoxelBudget,
  makeGearAabbCollider,
} from './monsterForgeHelpers.js';
import {
  buildMonsterForgedGearVisual,
  clearMonsterForgedGearSculptCache,
} from './monsterVoxelMesher.js';
import rawDescriptorMetrics from './descriptorMetrics.json' with { type: 'json' };
import { MONSTER_FORGED_WEAPON_SPECS } from './weaponSpecs.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p4wMod0 from './p4w_shd_ironscale_pangolin_greatshield.js';
import * as _p4wMod1 from './p4w_shd_mire_crab_greatshield.js';
import * as _p4wMod2 from './p4w_shd_mossback_bear_greatshield.js';
import * as _p4wMod3 from './p4w_wep_cragback_warhammer.js';
import * as _p4wMod4 from './p4w_wep_frosthorn_greatsword.js';
import * as _p4wMod5 from './p4w_wep_gale_hawk_bow.js';
import * as _p4wMod6 from './p4w_wep_gloomglow_medusa_staff.js';
import * as _p4wMod7 from './p4w_wep_goldhorn_drill_lance.js';
import * as _p4wMod8 from './p4w_wep_greywing_stonebeast_greatsword.js';
import * as _p4wMod9 from './p4w_wep_jadescale_waterbeast_katana.js';
import * as _p4wMod10 from './p4w_wep_lantern_shark_staff.js';
import * as _p4wMod11 from './p4w_wep_magmacore_staff.js';
import * as _p4wMod12 from './p4w_wep_mist_mantis_twinblades.js';
import * as _p4wMod13 from './p4w_wep_obsidian_boar_warhammer.js';
import * as _p4wMod14 from './p4w_wep_prism_beetle_lance.js';
import * as _p4wMod15 from './p4w_wep_redhorn_aurochs_greatsword.js';
import * as _p4wMod16 from './p4w_wep_redscale_katana.js';
import * as _p4wMod17 from './p4w_wep_sand_scorpion_lance.js';
import * as _p4wMod18 from './p4w_wep_sandstone_boa_bow.js';
import * as _p4wMod19 from './p4w_wep_silversilk_spider_bow.js';
import * as _p4wMod20 from './p4w_wep_snow_ape_bone_hammer.js';
import * as _p4wMod21 from './p4w_wep_strigibear_talon_twinblades.js';
import * as _p4wMod22 from './p4w_wep_thundermane_greatsword.js';
import * as _p4wMod23 from './p4w_wep_venomcrest_katana.js';

export const PACK_ID = 'pack_c6_mh_monster_forged_gear';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const WEAPON_ARCHETYPES = Object.freeze([
  'warhammer',
  'greatsword',
  'katana',
  'greatshield',
  'lance',
  'twin_blades',
  'arcane_staff',
  'composite_bow',
]);

export const TWENTY_FOUR_SOURCE_MONSTERS = Object.freeze(
  MONSTER_FORGED_WEAPON_SPECS.map((s) => s.monsterForgeMeta.sourceMonsterSlug)
);

const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const VOXEL_SIZE_EPSILON = 1e-6;
const EXPECTED_DECLARED_DRAW_CALLS = 2;
const FORBIDDEN_METRICS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ALLOWED_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const ALLOWED_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const ALLOWED_METRICS_BODY_KEYS = new Set([
  'bounds',
  'declaredVertices',
  'declaredPrimitives',
  'declaredDrawCalls',
  'voxelSizeMeters',
  'lod0',
  'lod1',
]);
const ALLOWED_BOUNDS_KEYS = new Set(['min', 'max']);
const ALLOWED_VEC3_KEYS = new Set(['x', 'y', 'z']);

function normalizeZero(n) {
  return Object.is(n, -0) ? 0 : n;
}

function readOwnMetricsData(obj, key, label) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) {
    throw new Error(`Missing required field "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`Accessor property forbidden at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  return desc.value;
}

function assertPlainMetricsObject(value, label, allowedKeys = null) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`Expected plain object at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    throw new TypeError(`Expected plain object at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  if (Object.getOwnPropertySymbols(value).length > 0) {
    throw new TypeError(`Symbol property forbidden at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  const keys = Object.getOwnPropertyNames(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (FORBIDDEN_METRICS_KEYS.has(key)) {
      throw new TypeError(`Forbidden key "${label}.${key}" in ${PACK_ID} descriptorMetrics.json`);
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      throw new TypeError(`Unexpected key "${label}.${key}" in ${PACK_ID} descriptorMetrics.json`);
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
      throw new TypeError(`Accessor property forbidden at "${label}.${key}" in ${PACK_ID} descriptorMetrics.json`);
    }
  }
}

function freezeValidatedBounds(rawBounds, label) {
  assertPlainMetricsObject(rawBounds, label, ALLOWED_BOUNDS_KEYS);
  const minRaw = readOwnMetricsData(rawBounds, 'min', `${label}.min`);
  const maxRaw = readOwnMetricsData(rawBounds, 'max', `${label}.max`);
  assertPlainMetricsObject(minRaw, `${label}.min`, ALLOWED_VEC3_KEYS);
  assertPlainMetricsObject(maxRaw, `${label}.max`, ALLOWED_VEC3_KEYS);
  const minX = readOwnMetricsData(minRaw, 'x', `${label}.min.x`);
  const minY = readOwnMetricsData(minRaw, 'y', `${label}.min.y`);
  const minZ = readOwnMetricsData(minRaw, 'z', `${label}.min.z`);
  const maxX = readOwnMetricsData(maxRaw, 'x', `${label}.max.x`);
  const maxY = readOwnMetricsData(maxRaw, 'y', `${label}.max.y`);
  const maxZ = readOwnMetricsData(maxRaw, 'z', `${label}.max.z`);
  const coords = [minX, minY, minZ, maxX, maxY, maxZ];
  if (!coords.every((n) => typeof n === 'number' && Number.isFinite(n))) {
    throw new TypeError(`Bounds must contain finite numbers at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  if (minX > maxX || minY > maxY || minZ > maxZ) {
    throw new RangeError(`Inverted bounds at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  return Object.freeze({
    min: Object.freeze({
      x: normalizeZero(minX),
      y: normalizeZero(minY),
      z: normalizeZero(minZ),
    }),
    max: Object.freeze({
      x: normalizeZero(maxX),
      y: normalizeZero(maxY),
      z: normalizeZero(maxZ),
    }),
  });
}

function readNonNegativeSafeInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
    throw new RangeError(`Expected non-negative safe integer at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  return val;
}

function validateOptionalLodMetrics(metrics, lodKey, metricsPath) {
  if (!Object.prototype.hasOwnProperty.call(metrics, lodKey)) return;
  const lodPath = `${metricsPath}.${lodKey}`;
  const lod = readOwnMetricsData(metrics, lodKey, lodPath);
  assertPlainMetricsObject(lod, lodPath);
  if (Object.prototype.hasOwnProperty.call(lod, 'bounds')) {
    freezeValidatedBounds(readOwnMetricsData(lod, 'bounds', `${lodPath}.bounds`), `${lodPath}.bounds`);
  }
}

function indexDescriptorMetrics(table, expectedPackId, expectedSpecs) {
  assertPlainMetricsObject(table, '$', ALLOWED_METRICS_TOP_KEYS);
  const version = readOwnMetricsData(table, 'version', '$.version');
  if (version !== 1) {
    throw new Error(`Unsupported ${expectedPackId} descriptorMetrics.json version: ${String(version)}`);
  }
  const packId = readOwnMetricsData(table, 'packId', '$.packId');
  if (packId !== expectedPackId) {
    throw new Error(
      `Mismatched descriptorMetrics.json packId: expected "${expectedPackId}", got "${String(packId)}"`
    );
  }
  const rows = readOwnMetricsData(table, 'rows', '$.rows');
  if (!Array.isArray(rows)) {
    throw new TypeError(`${expectedPackId} descriptorMetrics.json $.rows must be an array`);
  }

  const expectedIds = new Set(expectedSpecs.map((spec) => spec.id));
  const byId = new Map();
  let prevId = null;

  for (let i = 0; i < rows.length; i += 1) {
    const rowPath = `$.rows[${i}]`;
    const row = readOwnMetricsData(rows, String(i), rowPath);
    assertPlainMetricsObject(row, rowPath, ALLOWED_METRICS_ROW_KEYS);
    const id = readOwnMetricsData(row, 'id', `${rowPath}.id`);
    if (typeof id !== 'string' || id.length === 0 || id !== id.trim() || /\s/.test(id)) {
      throw new TypeError(`Invalid row id at "${rowPath}.id" in ${expectedPackId} descriptorMetrics.json`);
    }
    if (byId.has(id)) {
      throw new Error(`Duplicate descriptorMetrics.json row id "${id}" in "${expectedPackId}"`);
    }
    if (prevId !== null && prevId > id) {
      throw new Error(
        `Unsorted descriptorMetrics.json rows: "${id}" follows "${prevId}" in "${expectedPackId}"`
      );
    }
    prevId = id;

    const inputDigest = readOwnMetricsData(row, 'inputDigest', `${rowPath}.inputDigest`);
    if (typeof inputDigest !== 'string' || !SHA256_HEX_RE.test(inputDigest)) {
      throw new TypeError(`Invalid inputDigest for "${id}" in ${expectedPackId} descriptorMetrics.json`);
    }
    if (!expectedIds.has(id)) {
      throw new Error(`Unexpected descriptorMetrics.json row "${id}" not present in "${expectedPackId}"`);
    }

    const metricsPath = `${rowPath}.metrics`;
    const metrics = readOwnMetricsData(row, 'metrics', metricsPath);
    assertPlainMetricsObject(metrics, metricsPath, ALLOWED_METRICS_BODY_KEYS);

    const bounds = freezeValidatedBounds(
      readOwnMetricsData(metrics, 'bounds', `${metricsPath}.bounds`),
      `${metricsPath}.bounds`
    );
    const declaredPrimitives = readNonNegativeSafeInt(
      metrics,
      'declaredPrimitives',
      `${metricsPath}.declaredPrimitives`
    );
    const declaredVertices = readNonNegativeSafeInt(
      metrics,
      'declaredVertices',
      `${metricsPath}.declaredVertices`
    );
    const declaredDrawCalls = readNonNegativeSafeInt(
      metrics,
      'declaredDrawCalls',
      `${metricsPath}.declaredDrawCalls`
    );
    if (declaredDrawCalls !== EXPECTED_DECLARED_DRAW_CALLS) {
      throw new RangeError(
        `descriptorMetrics.json declaredDrawCalls mismatch for "${id}": stored=${declaredDrawCalls}, expected=${EXPECTED_DECLARED_DRAW_CALLS}`
      );
    }
    const voxelSizeMeters = readOwnMetricsData(
      metrics,
      'voxelSizeMeters',
      `${metricsPath}.voxelSizeMeters`
    );
    if (typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0) {
      throw new RangeError(`Invalid voxelSizeMeters for "${id}" in ${expectedPackId} descriptorMetrics.json`);
    }
    validateOptionalLodMetrics(metrics, 'lod0', metricsPath);
    validateOptionalLodMetrics(metrics, 'lod1', metricsPath);

    byId.set(
      id,
      Object.freeze({
        bounds,
        primitiveCount: declaredPrimitives,
        vertexCount: declaredVertices,
        drawCallCount: declaredDrawCalls,
        voxelSizeMeters: normalizeZero(voxelSizeMeters),
        inputDigest,
      })
    );
  }

  for (let i = 0; i < expectedSpecs.length; i += 1) {
    const id = expectedSpecs[i].id;
    if (!byId.has(id)) {
      throw new Error(`Missing descriptorMetrics.json row for "${id}" in "${expectedPackId}"`);
    }
  }
  if (byId.size !== expectedSpecs.length) {
    throw new Error(
      `Unexpected descriptorMetrics.json row count for "${expectedPackId}": expected ${expectedSpecs.length}, got ${byId.size}`
    );
  }

  return byId;
}

const ALL_MONSTER_GEAR_SPECS = Object.freeze([
  ...MONSTER_FORGED_WEAPON_SPECS,
  ...MONSTER_FORGED_ARMOR_SPECS,
]);

const DESCRIPTOR_METRICS_BY_ID = indexDescriptorMetrics(
  rawDescriptorMetrics,
  PACK_ID,
  ALL_MONSTER_GEAR_SPECS
);

function materializeMonsterGearEntry(spec) {
  const sharedMaterialKeys =
    spec.category === 'garment'
      ? MONSTER_GARMENT_MATERIAL_KEYS
      : MONSTER_WEAPON_MATERIAL_KEYS;
  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in "${PACK_ID}"`);
  }
  const expectedVoxelSize = Number(spec.voxelSizeMeters);
  if (
    !Number.isFinite(expectedVoxelSize) ||
    Math.abs(measured.voxelSizeMeters - expectedVoxelSize) > VOXEL_SIZE_EPSILON
  ) {
    throw new RangeError(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${spec.id}": stored=${measured.voxelSizeMeters}, expected=${expectedVoxelSize}`
    );
  }
  const bounds = measured.bounds;

  const budget = createMonsterGearVoxelBudget({
    category: spec.category,
    declaredPrimitives: measured.primitiveCount,
    declaredVertices: measured.vertexCount,
    voxelSizeMeters: spec.voxelSizeMeters,
  });

  const iconRecipe = createMonsterGearIconRecipe(spec.id, {
    category: spec.category,
    azimuthDeg: spec.azimuthDeg,
    elevationDeg: spec.elevationDeg,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
  });

  let attachmentProfile = null;
  let gripSockets = null;
  let colliders;
  let interactionSockets;
  let garmentMeta = null;
  let hybridRenderHints = null;

  if (spec.category === 'weapon_tool') {
    const built = buildMonsterWeaponAttachment({
      id: spec.id,
      bounds,
      ...spec.attachment,
    });
    attachmentProfile = built.attachmentProfile;
    gripSockets = built.gripSockets;
    colliders = built.colliders;
    interactionSockets = built.interactionSockets;
  } else {
    colliders = Object.freeze([
      makeGearAabbCollider(`${spec.id}_col_main`, spec.id, bounds, 'monster_armor_solid'),
    ]);
    interactionSockets = Object.freeze([
      createGearInteractionSocket({
        id: `${spec.id}_sock_equip`,
        entityId: spec.id,
        actionId: 'equip_monster_forged_garment',
        contactPos: {
          x: 0,
          y: Math.round((bounds.max.y - bounds.min.y) * 500) / 1000,
          z: 0,
        },
        actorAnchor: 'hand.R',
      }),
      createGearInteractionSocket({
        id: `${spec.id}_sock_appraise`,
        entityId: spec.id,
        actionId: 'appraise_monster_forged_gear',
        contactPos: {
          x: 0,
          y: Math.round((bounds.max.y - bounds.min.y) * 500) / 1000,
          z: 0,
        },
        approachOffset: { x: 0, y: 0.15, z: 0.55 },
        actorAnchor: 'feet',
      }),
    ]);
    garmentMeta = buildMonsterGarmentMeta({
      ...spec.garmentSpec,
      iconRecipe,
    });
    hybridRenderHints = buildRouteCHybridRenderHints(spec.hybridHintsSpec);
  }

  const dnd = spec.dndEquipment;
  const equipmentMeta = Object.freeze({
    polityId: spec.polityId,
    equipmentSlot: dnd.equipmentSlot,
    itemClass: dnd.itemClass,
    handedness: dnd.handedness,
    damageDice: dnd.damageDice || null,
    damageType: dnd.damageType || null,
    rangeMeters: dnd.rangeMeters || null,
    acBonus: dnd.acBonus ?? 0,
    enchantmentBonus: dnd.enchantmentBonus,
    buyPrice: dnd.buyPrice,
    sellPrice: dnd.sellPrice,
    weightKg: dnd.weightKg,
    requiredGuildPlateRank: dnd.requiredGuildPlateRank,
  });

  const buildSpec = Object.freeze({
    id: spec.id,
    category: spec.category,
    polityId: spec.polityId,
    sculptKind: spec.sculptKind,
    voxelSizeMeters: spec.voxelSizeMeters,
    sharedMaterialKeys,
    palette: Object.freeze({ ...spec.palette }),
    budget,
    monsterForgeMeta: spec.monsterForgeMeta,
    hybridRenderHints,
  });

  const descriptor = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    tags: Object.freeze([...spec.tags]),
    monsterForgeMeta: spec.monsterForgeMeta,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    equipmentMeta,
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
          maskedLoreZh: '带有魔物骨鳞锻痕与猎人火漆印记，经公会铁匠查验即可辨明素材出处。',
          apparentRarity: 'uncommon',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '魔物素材余温未散，重心沉实趁手',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: dnd.enchantmentBonus >= 3 ? 'very_rare' : 'rare',
          trueStats: {
            polityId: spec.polityId,
            sourceMonsterSlug: spec.monsterForgeMeta.sourceMonsterSlug,
            weaponArchetype: spec.monsterForgeMeta.weaponArchetype,
            equipmentSlot: dnd.equipmentSlot,
            handedness: dnd.handedness,
            damageDice: dnd.damageDice || null,
            damageType: dnd.damageType || null,
            acBonus: dnd.acBonus ?? 0,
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
      inst.monsterForgeMeta = spec.monsterForgeMeta;
      inst.equipmentMeta = equipmentMeta;
      if (attachmentProfile) {
        inst.attachmentProfile = attachmentProfile;
        inst.gripSockets = gripSockets;
      }
      if (garmentMeta) {
        inst.garmentMeta = garmentMeta;
        inst.hybridRenderHints = hybridRenderHints;
      }
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildMonsterForgedGearVisual(buildSpec, ctx);
    },
  };

  if (attachmentProfile) {
    descriptor.attachmentProfile = attachmentProfile;
    descriptor.gripSockets = gripSockets;
  }
  if (garmentMeta) {
    descriptor.garmentMeta = garmentMeta;
    descriptor.hybridRenderHints = hybridRenderHints;
  }

  return Object.freeze(descriptor);
}

export const MONSTER_WEAPON_ENTRIES = Object.freeze(
  MONSTER_FORGED_WEAPON_SPECS.map((spec) => masterEntry(materializeMonsterGearEntry(spec)))
);

export const MONSTER_ARMOR_ENTRIES = Object.freeze(
  MONSTER_FORGED_ARMOR_SPECS.map((spec) => masterEntry(materializeMonsterGearEntry(spec)))
);

const _baseEntries = Object.freeze([
  ...MONSTER_WEAPON_ENTRIES,
  ...MONSTER_ARMOR_ENTRIES,
]);

const _activeLoadRecords = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  craftTier: MASTER,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: _baseEntries,
  async load(scope = null) {
    let disposed = false;
    let cancelScope = null;
    const instances = Object.freeze(_baseEntries.map((entry) => entry.createInstance()));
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
      entries: _baseEntries,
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
        // Continue releasing remaining load records and cached sculpts.
      }
    }
    _activeLoadRecords.clear();
    clearMonsterForgedGearSculptCache();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c6_mhg_shd_ironscale_pangolin_greatshield: Object.freeze({ mod: _p4wMod0, vs: 0.015625, span: Object.freeze([48, 82, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3516, y: 0, z: -0.1328 }), max: Object.freeze({ x: 0.3516, y: 1.2656, z: 0.1328 }) }) }),
  c6_mhg_shd_mire_crab_greatshield: Object.freeze({ mod: _p4wMod1, vs: 0.015625, span: Object.freeze([50, 82, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3672, y: 0, z: -0.125 }), max: Object.freeze({ x: 0.3672, y: 1.25, z: 0.125 }) }) }),
  c6_mhg_shd_mossback_bear_greatshield: Object.freeze({ mod: _p4wMod2, vs: 0.015625, span: Object.freeze([56, 82, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3672, y: 0, z: -0.1172 }), max: Object.freeze({ x: 0.3672, y: 1.2188, z: 0.1172 }) }) }),
  c6_mhg_wep_cragback_warhammer: Object.freeze({ mod: _p4wMod3, vs: 0.015625, span: Object.freeze([48, 98, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2813, y: 0, z: -0.1406 }), max: Object.freeze({ x: 0.2813, y: 1.4688, z: 0.1406 }) }) }),
  c6_mhg_wep_frosthorn_greatsword: Object.freeze({ mod: _p4wMod4, vs: 0.0125, span: Object.freeze([56, 132, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2687, y: 0, z: -0.0688 }), max: Object.freeze({ x: 0.2687, y: 1.6, z: 0.0688 }) }) }),
  c6_mhg_wep_gale_hawk_bow: Object.freeze({ mod: _p4wMod5, vs: 0.0125, span: Object.freeze([24, 116, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0812, y: 0, z: -0.1937 }), max: Object.freeze({ x: 0.0813, y: 1.425, z: 0.1938 }) }) }),
  c6_mhg_wep_gloomglow_medusa_staff: Object.freeze({ mod: _p4wMod6, vs: 0.015625, span: Object.freeze([36, 110, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1797, y: 0, z: -0.1797 }), max: Object.freeze({ x: 0.1797, y: 1.6719, z: 0.1797 }) }) }),
  c6_mhg_wep_goldhorn_drill_lance: Object.freeze({ mod: _p4wMod7, vs: 0.015625, span: Object.freeze([36, 114, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1953, y: 0, z: -0.1953 }), max: Object.freeze({ x: 0.1953, y: 1.7188, z: 0.1953 }) }) }),
  c6_mhg_wep_greywing_stonebeast_greatsword: Object.freeze({ mod: _p4wMod8, vs: 0.0125, span: Object.freeze([58, 130, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2813, y: 0, z: -0.0562 }), max: Object.freeze({ x: 0.2813, y: 1.575, z: 0.0562 }) }) }),
  c6_mhg_wep_jadescale_waterbeast_katana: Object.freeze({ mod: _p4wMod9, vs: 0.010417, span: Object.freeze([28, 142, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0885, y: 0, z: -0.1042 }), max: Object.freeze({ x: 0.0885, y: 1.4479, z: 0.1042 }) }) }),
  c6_mhg_wep_lantern_shark_staff: Object.freeze({ mod: _p4wMod10, vs: 0.015625, span: Object.freeze([44, 112, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2422, y: 0, z: -0.0859 }), max: Object.freeze({ x: 0.2422, y: 1.7031, z: 0.0859 }) }) }),
  c6_mhg_wep_magmacore_staff: Object.freeze({ mod: _p4wMod11, vs: 0.015625, span: Object.freeze([32, 108, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1641, y: 0, z: -0.1641 }), max: Object.freeze({ x: 0.1641, y: 1.6406, z: 0.1641 }) }) }),
  c6_mhg_wep_mist_mantis_twinblades: Object.freeze({ mod: _p4wMod12, vs: 0.0125, span: Object.freeze([68, 82, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1938, y: 0, z: -0.0562 }), max: Object.freeze({ x: 0.1937, y: 0.925, z: 0.0562 }) }) }),
  c6_mhg_wep_obsidian_boar_warhammer: Object.freeze({ mod: _p4wMod13, vs: 0.015625, span: Object.freeze([36, 96, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2734, y: 0, z: -0.2578 }), max: Object.freeze({ x: 0.2734, y: 1.4844, z: 0.2578 }) }) }),
  c6_mhg_wep_prism_beetle_lance: Object.freeze({ mod: _p4wMod14, vs: 0.015625, span: Object.freeze([36, 116, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1719, y: 0, z: -0.1719 }), max: Object.freeze({ x: 0.1719, y: 1.75, z: 0.1719 }) }) }),
  c6_mhg_wep_redhorn_aurochs_greatsword: Object.freeze({ mod: _p4wMod15, vs: 0.015625, span: Object.freeze([44, 104, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2734, y: 0, z: -0.0547 }), max: Object.freeze({ x: 0.2734, y: 1.5781, z: 0.0547 }) }) }),
  c6_mhg_wep_redscale_katana: Object.freeze({ mod: _p4wMod16, vs: 0.0125, span: Object.freeze([38, 120, 18]), bounds: Object.freeze({ min: Object.freeze({ x: -0.125, y: 0, z: -0.0688 }), max: Object.freeze({ x: 0.125, y: 1.4375, z: 0.0687 }) }) }),
  c6_mhg_wep_sand_scorpion_lance: Object.freeze({ mod: _p4wMod17, vs: 0.015625, span: Object.freeze([30, 114, 30]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1953, y: 0, z: -0.1953 }), max: Object.freeze({ x: 0.1953, y: 1.75, z: 0.1953 }) }) }),
  c6_mhg_wep_sandstone_boa_bow: Object.freeze({ mod: _p4wMod18, vs: 0.015625, span: Object.freeze([38, 96, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2031, y: 0, z: -0.0547 }), max: Object.freeze({ x: 0.2031, y: 1.4375, z: 0.0547 }) }) }),
  c6_mhg_wep_silversilk_spider_bow: Object.freeze({ mod: _p4wMod19, vs: 0.0125, span: Object.freeze([28, 116, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.05, y: 0, z: -0.2 }), max: Object.freeze({ x: 0.05, y: 1.4125, z: 0.2 }) }) }),
  c6_mhg_wep_snow_ape_bone_hammer: Object.freeze({ mod: _p4wMod20, vs: 0.0125, span: Object.freeze([58, 118, 30]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2813, y: 0, z: -0.1062 }), max: Object.freeze({ x: 0.2813, y: 1.425, z: 0.1063 }) }) }),
  c6_mhg_wep_strigibear_talon_twinblades: Object.freeze({ mod: _p4wMod21, vs: 0.0125, span: Object.freeze([68, 16, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3625, y: 0, z: -0.1938 }), max: Object.freeze({ x: 0.3625, y: 0.1125, z: 0.1938 }) }) }),
  c6_mhg_wep_thundermane_greatsword: Object.freeze({ mod: _p4wMod22, vs: 0.015625, span: Object.freeze([38, 106, 18]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2578, y: 0, z: -0.0859 }), max: Object.freeze({ x: 0.2578, y: 1.5938, z: 0.0859 }) }) }),
  c6_mhg_wep_venomcrest_katana: Object.freeze({ mod: _p4wMod23, vs: 0.0125, span: Object.freeze([44, 116, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.175, y: 0, z: -0.0437 }), max: Object.freeze({ x: 0.175, y: 1.425, z: 0.0438 }) }) }),
});
import { applyWave11cV2Pack } from '../../wardrobe/wave11c_v2/wire.js';
import * as _w11cMod0 from '../../wardrobe/wave11c_v2/c6_mhg_arm_frosthorn_helm.js';
import * as _w11cMod1 from '../../wardrobe/wave11c_v2/c6_mhg_arm_prism_greaves.js';
const _WAVE11C_V2_OVERRIDES = Object.freeze({
  c6_mhg_arm_frosthorn_helm: _w11cMod0,
  c6_mhg_arm_prism_greaves: _w11cMod1,
});
import { applyWave15aV2Pack } from '../../wardrobe/wave15a_v2/wire.js';
import * as _w15aMod0 from '../../wardrobe/wave15a_v2/c6_mhg_arm_cragback_pauldrons.js';
import * as _w15aMod1 from '../../wardrobe/wave15a_v2/c6_mhg_arm_magmacore_heavy_plate.js';
import * as _w15aMod2 from '../../wardrobe/wave15a_v2/c6_mhg_arm_strigibear_plume_cloak.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c6_mhg_arm_cragback_pauldrons: _w15aMod0,
  c6_mhg_arm_magmacore_heavy_plate: _w15aMod1,
  c6_mhg_arm_strigibear_plume_cloak: _w15aMod2,
});
import { applyWave15bV2Pack } from '../../wardrobe/wave15b_v2/wire.js';
import * as _w15bMod0 from '../../wardrobe/wave15b_v2/c6_mhg_arm_redscale_cuirass.js';
import * as _w15bMod1 from '../../wardrobe/wave15b_v2/c6_mhg_arm_thundermane_cape.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c6_mhg_arm_redscale_cuirass: _w15bMod0,
  c6_mhg_arm_thundermane_cape: _w15bMod1,
});
import { applyWave17bV2Pack } from '../../wardrobe/wave17b_v2/wire.js';
import * as _w17bMod0 from '../../wardrobe/wave17b_v2/c6_mhg_arm_ironscale_sabatons.js';
const _WAVE17B_V2_OVERRIDES = Object.freeze({
  c6_mhg_arm_ironscale_sabatons: _w17bMod0,
});
export const pack = applyWave17bV2Pack(
  applyWave15bV2Pack(
  applyWave15aV2Pack(
  applyWave11cV2Pack(
    applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES),
    _WAVE11C_V2_OVERRIDES
  ),
  _WAVE15A_V2_OVERRIDES
),
  _WAVE15B_V2_OVERRIDES
),
  _WAVE17B_V2_OVERRIDES
);
export const entries = pack.entries;

export default pack;

function masterEntry(entry) {
  if (entry.id === 'c6_mhg_wep_frosthorn_greatsword') return upgrade(entry, frosthorn, 0.008, [59, 211, 19]);
  return upgradeMonsterForgedPart2Entry(upgradeMonsterForgedPart1Entry(entry));
}
