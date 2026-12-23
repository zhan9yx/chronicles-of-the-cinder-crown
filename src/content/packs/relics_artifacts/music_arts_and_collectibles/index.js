/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/index.js
 * Wave 8 Track C Round C11 - Subagent 4/10 (`pack_c11_music_arts_and_collectibles`):
 * 36 Slow-Life Cultural Musical Instruments (12), Fine Curios & Specimens (12),
 * and Tea Ceremony, Coffee Brewing & Tabletop Board-Game Collectibles (12).
 *
 * Upgraded in Resculpt Wave R2-07a to V2 Sculpted Baked-AO Craft (`0.014m-0.017m`).
 * Strict isolation & hygiene:
 * - Zero Unicode emoji, zero middle-dots, zero Mithril, zero external IP names
 * - Zero smooth geometry words (`usesSmoothPrimitives === false`)
 * - Zero top-level Three.js instantiations
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  COLLECTIBLE_SHARED_MATERIAL_KEYS,
  buildCollectibleVisualHandle,
  clearCompiledCollectibleCache,
} from './collectibleVoxelMesher.js';
import rawDescriptorMetrics from './descriptorMetrics.json' with { type: 'json' };
import { CURIOS_AND_ART_SPECS } from './curiosAndArtSpecs.js';
import { INSTRUMENT_COLLECTIBLE_SPECS } from './instrumentsSpecs.js';
import { TEA_AND_BOARDGAME_SPECS } from './teaAndBoardgameSpecs.js';
import { upgradeCollectiblePart1Entry } from './mastercraftPart1.js';
import { MASTER, upgradeCollectiblePart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_gilt_tiered_pastry_stand.js';
import * as _p3Mod0 from './p3w_birch_carved_panpipes.js';
import * as _p3Mod1 from './p3w_bronze_chime_bellrack.js';
import * as _p3Mod2 from './p3w_clockwork_hurdy_gurdy.js';
import * as _p3Mod3 from './p3w_crown_reed_portative.js';
import * as _p3Mod4 from './p3w_darkcrystal_string_harp.js';
import * as _p3Mod5 from './p3w_dwarf_brass_basshorn.js';
import * as _p3Mod6 from './p3w_halfling_merry_piccolo.js';
import * as _p3Mod7 from './p3w_ironthorn_oxhorn_bugle.js';
import * as _p3Mod8 from './p3w_island_cocoshell_lute.js';
import * as _p3Mod9 from './p3w_pearwood_bentneck_pipa.js';
import * as _p3Mod10 from './p3w_silverbell_hand_tambour.js';
import * as _p3Mod11 from './p3w_steppe_horsehead_fiddle.js';
import * as _p45Mod0 from './p5r_col_amber_butterfly_frame.js';
import * as _p45Mod1 from './p5r_col_bamboo_tally_chip_tray.js';
import * as _p45Mod2 from './p5r_col_bluewhite_floral_meiping.js';
import * as _p45Mod3 from './p5r_col_brass_celestial_armillary.js';
import * as _p45Mod4 from './p5r_col_dualsand_hourglass_timer.js';
import * as _p45Mod5 from './p5r_col_faceted_prism_kaleido.js';
import * as _p45Mod6 from './p5r_col_gilt_parchment_oracle.js';
import * as _p45Mod7 from './p5r_col_miniature_ship_bottle.js';
import * as _p45Mod8 from './p5r_col_obsidian_winged_lion.js';
import * as _p45Mod9 from './p5r_col_parchment_map_scrollcase.js';
import * as _p45Mod10 from './p5r_col_redcoral_jade_pedestal.js';
import * as _p45Mod11 from './p5r_col_tricolor_camel_figurine.js';
import * as _p45Mod12 from './p5r_col_twinlug_copper_warmer.js';
import * as _p45Mod13 from './p5r_col_veinsilver_star_planis.js';
import * as _p45Mod14 from './p5r_col_wroughtiron_incense_stove.js';
import * as _p6fMod0 from './p6f_c11_col_bonecarved_backgammon.js';
import * as _p6fMod1 from './p6f_c11_col_giltframe_seascape_oil.js';
import * as _p6fMod2 from './p6f_c11_col_marble_dualtone_chess.js';
import * as _p6fMod3 from './p6f_c11_col_porcelain_gaiwan_teaset.js';
import * as _p6fMod4 from './p6f_c11_col_tavern_wood_siege_game.js';
import * as _p6fMod5 from './p6f_c11_col_walnut_crank_grinder.js';
import * as _w8aMod0 from './standalone/w8_atomic_c11_col_brass_siphon_brewer.js';
import * as _w8aMod1 from './standalone/w8_atomic_c11_col_silver_iced_tea_decanter.js';

export {
  INSTRUMENT_COLLECTIBLE_SPECS,
  CURIOS_AND_ART_SPECS,
  TEA_AND_BOARDGAME_SPECS,
  COLLECTIBLE_SHARED_MATERIAL_KEYS,
};

export const PACK_ID = 'pack_c11_music_arts_and_collectibles';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });
const METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const VOXEL_SIZE_EPSILON = 1e-6;
const FORBIDDEN_METRICS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ALLOWED_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const ALLOWED_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const ALLOWED_BOUNDS_KEYS = new Set(['min', 'max']);
const ALLOWED_VEC3_KEYS = new Set(['x', 'y', 'z']);

function normalizeZero(n) {
  return Object.is(n, -0) ? 0 : n;
}

function readOwnMetricsData(obj, key, label) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) {
    throw new Error(`Missing required property "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`Accessor property "${label}" is forbidden in ${PACK_ID} descriptorMetrics.json`);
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
      throw new TypeError(`Accessor property "${label}.${key}" is forbidden in ${PACK_ID} descriptorMetrics.json`);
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
    throw new TypeError(`Non-finite bounds coordinate at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  if (minX > maxX || minY > maxY || minZ > maxZ) {
    throw new RangeError(`Inverted bounds at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  return Object.freeze({
    min: Object.freeze({ x: normalizeZero(minX), y: normalizeZero(minY), z: normalizeZero(minZ) }),
    max: Object.freeze({ x: normalizeZero(maxX), y: normalizeZero(maxY), z: normalizeZero(maxZ) }),
  });
}

function readNonNegativeSafeInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
    throw new RangeError(`Expected non-negative safe integer at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  return normalizeZero(val);
}

function indexDescriptorMetrics(doc, expectedPackId, expectedSpecs) {
  assertPlainMetricsObject(doc, '$', ALLOWED_METRICS_TOP_KEYS);
  const version = readOwnMetricsData(doc, 'version', '$.version');
  if (version !== 1) {
    throw new Error(`Unsupported ${expectedPackId} descriptorMetrics.json version: ${JSON.stringify(version)}`);
  }
  const packId = readOwnMetricsData(doc, 'packId', '$.packId');
  if (packId !== expectedPackId) {
    throw new Error(
      `Mismatched descriptorMetrics.json packId: expected "${expectedPackId}", got ${JSON.stringify(packId)}`
    );
  }
  const rows = readOwnMetricsData(doc, 'rows', '$.rows');
  if (!Array.isArray(rows)) {
    throw new TypeError(`${expectedPackId} descriptorMetrics.json rows must be an array`);
  }

  const expectedIds = new Set(expectedSpecs.map((s) => s.id));
  const byId = new Map();
  let prevId = null;
  for (let i = 0; i < rows.length; i += 1) {
    const rowPath = `$.rows[${i}]`;
    const row = readOwnMetricsData(rows, String(i), rowPath);
    assertPlainMetricsObject(row, rowPath, ALLOWED_METRICS_ROW_KEYS);
    const id = readOwnMetricsData(row, 'id', `${rowPath}.id`);
    if (typeof id !== 'string' || id.length === 0 || id !== id.trim() || /\s/.test(id)) {
      throw new TypeError(`Invalid entry id at "${rowPath}.id" in ${expectedPackId} descriptorMetrics.json`);
    }
    if (byId.has(id)) {
      throw new Error(`Duplicate descriptorMetrics.json row id "${id}" in ${expectedPackId}`);
    }
    if (prevId !== null && prevId > id) {
      throw new Error(`Unsorted descriptorMetrics.json rows in ${expectedPackId}: "${id}" after "${prevId}"`);
    }
    prevId = id;

    const inputDigest = readOwnMetricsData(row, 'inputDigest', `${rowPath}.inputDigest`);
    if (typeof inputDigest !== 'string' || !METRICS_SHA256_RE.test(inputDigest)) {
      throw new TypeError(`Invalid inputDigest for "${id}" in ${expectedPackId} descriptorMetrics.json`);
    }
    if (!expectedIds.has(id)) {
      throw new Error(`Unexpected descriptorMetrics.json row "${id}" in ${expectedPackId}`);
    }

    const metricsPath = `${rowPath}.metrics`;
    const metrics = readOwnMetricsData(row, 'metrics', metricsPath);
    assertPlainMetricsObject(metrics, metricsPath);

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
    if (declaredDrawCalls !== COLLECTIBLE_SHARED_MATERIAL_KEYS.length) {
      throw new RangeError(
        `descriptorMetrics.json declaredDrawCalls mismatch for "${id}": stored=${declaredDrawCalls}, expected=${COLLECTIBLE_SHARED_MATERIAL_KEYS.length}`
      );
    }
    const voxelSizeMeters = readOwnMetricsData(metrics, 'voxelSizeMeters', `${metricsPath}.voxelSizeMeters`);
    if (typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0) {
      throw new RangeError(`Invalid voxelSizeMeters for "${id}" in ${expectedPackId} descriptorMetrics.json`);
    }

    byId.set(
      id,
      Object.freeze({
        bounds,
        declaredPrimitives,
        declaredVertices,
        declaredDrawCalls,
        voxelSizeMeters: normalizeZero(voxelSizeMeters),
        inputDigest,
      })
    );
  }

  for (let i = 0; i < expectedSpecs.length; i += 1) {
    const id = expectedSpecs[i].id;
    if (!byId.has(id)) {
      throw new Error(`Missing descriptorMetrics.json row for "${id}" in ${expectedPackId}`);
    }
  }
  if (byId.size !== expectedIds.size) {
    throw new Error(
      `Unexpected descriptorMetrics.json row count in ${expectedPackId}: got ${byId.size}, expected ${expectedIds.size}`
    );
  }
  return byId;
}

const ALL_COLLECTIBLE_SPECS = Object.freeze([
  ...INSTRUMENT_COLLECTIBLE_SPECS,
  ...CURIOS_AND_ART_SPECS,
  ...TEA_AND_BOARDGAME_SPECS,
]);

const DESCRIPTOR_METRICS_BY_ID = indexDescriptorMetrics(
  rawDescriptorMetrics,
  PACK_ID,
  ALL_COLLECTIBLE_SPECS
);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function makeSocketTransform(socketId, x, y, z, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({
            x: 0,
            y: round4(Math.sin(halfYaw)),
            z: 0,
            w: round4(Math.cos(halfYaw)),
          }),
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function makeCollectibleSockets(spec, bounds) {
  const frontZ = bounds.max.z;
  const centerY = round4(bounds.max.y * 0.5);
  const isInstrument = Boolean(spec.instrumentPlayMeta);

  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_sock_pedestal`,
      socketRole: 'relic_appraisal_pedestal',
      entityId: spec.id,
      floorId: 0,
      actionId: 'appraise_collectible_masterwork',
      approachLocal: makeSocketTransform('pedestal_approach', 0, 0, frontZ + 0.65, Math.PI),
      contactLocal: makeSocketTransform('relic_appraisal_pedestal', 0, centerY, frontZ + 0.05, Math.PI),
      exitLocal: makeSocketTransform('pedestal_exit', 0, 0, frontZ + 0.85, 0),
      actorAnchor: 'root',
      approachRadius: 0.9,
      facingTolerance: 0.5,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_sock_interact`,
      socketRole: isInstrument ? 'instrument_grip_perform' : 'relic_inspect_or_equip',
      entityId: spec.id,
      floorId: 0,
      actionId: isInstrument ? 'perform_cultural_instrument' : 'inspect_collectible_curio',
      approachLocal: makeSocketTransform('interact_approach', 0, 0, frontZ + 0.55, Math.PI),
      contactLocal: makeSocketTransform(
        isInstrument ? 'instrument_grip_perform' : 'relic_inspect_or_equip',
        0,
        centerY,
        0,
        0
      ),
      exitLocal: makeSocketTransform('interact_exit', 0.35, 0, frontZ + 0.65, 0),
      actorAnchor: isInstrument ? spec.instrumentPlayMeta.gripSocket : 'hand.R',
      approachRadius: 0.85,
      facingTolerance: 0.6,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function freezeInstrumentPlayMeta(raw) {
  if (!raw) return undefined;
  return Object.freeze({
    gripSocket: raw.gripSocket,
    offhandSocket: raw.offhandSocket,
    performancePosture: raw.performancePosture,
    acousticTimbre: raw.acousticTimbre,
    tempoRangeBpm: Object.freeze([raw.tempoRangeBpm[0], raw.tempoRangeBpm[1]]),
    audibleRadiusM: raw.audibleRadiusM,
  });
}

function createCollectibleEntry(spec) {
  const i18nKey = `pack.c11.relics_artifacts.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.relics_artifacts.${spec.id}.lore`;
  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${PACK_ID}`);
  }
  const expectedVoxelSize = Number(spec.voxelSizeMeters);
  if (
    !Number.isFinite(expectedVoxelSize) ||
    expectedVoxelSize <= 0 ||
    Math.abs(measured.voxelSizeMeters - expectedVoxelSize) > VOXEL_SIZE_EPSILON
  ) {
    throw new RangeError(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${spec.id}": stored=${measured.voxelSizeMeters}, expected=${expectedVoxelSize}`
    );
  }
  const bounds = measured.bounds;
  const cap = ASSET_BUDGETS[spec.category];

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: `${spec.collectibleGroup}_hitbox`,
      bounds: Object.freeze({
        min: Object.freeze({ ...bounds.min }),
        max: Object.freeze({ ...bounds.max }),
      }),
    }),
  ]);

  const interactionSockets = makeCollectibleSockets(spec, bounds);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: measured.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: measured.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: measured.declaredDrawCalls,
    sharedMaterialKeys: COLLECTIBLE_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: measured.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'life_masterwork',
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: `sig_${spec.id}_v1`,
    biomeTags: Object.freeze([...spec.biomeTags]),
    climateTags: Object.freeze(['temperate']),
    cultureTags: Object.freeze([...spec.cultureTags]),
    sourceEventTags: Object.freeze([...spec.sourceEventTags]),
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const instrumentPlayMeta = freezeInstrumentPlayMeta(spec.instrumentPlayMeta);
  const rankByRarity = spec.rarityTier >= 4 ? 'A' : spec.rarityTier === 3 ? 'B' : spec.rarityTier === 2 ? 'C' : 'D';
  const buyPriceGp = spec.rarityTier * 220;
  const sellPriceGp = Math.round(buyPriceGp * 0.65);

  function createInstance() {
    const inst = new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: rankByRarity,
      appraisalDifficultyDc: 10 + spec.rarityTier * 2,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: spec.name,
        maskedLoreZh: spec.lore,
        apparentRarity: 'uncommon',
        disguisedStats: {
          buyPriceGp,
          sellPriceGp,
        },
        suspiciousAuraHintZh: '工坊细作珍藏器物，做工考究成色温润',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'blessed',
        trueRarity: spec.rarityTier >= 4 ? 'legendary' : spec.rarityTier === 3 ? 'epic' : 'rare',
        trueStats: {
          collectibleGroup: spec.collectibleGroup,
          polityId: spec.cultureTags[0],
          buyPriceGp,
          sellPriceGp,
        },
      },
    });
    inst.discoveryMeta = discoveryMeta;
    if (instrumentPlayMeta) inst.instrumentPlayMeta = instrumentPlayMeta;
    return inst;
  }

  function buildVisual(ctx = {}) {
    return buildCollectibleVisualHandle(spec, ctx);
  }

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'relics_artifacts',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    collectibleGroup: spec.collectibleGroup,
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    discoveryMeta,
    ...(instrumentPlayMeta ? { instrumentPlayMeta } : {}),
    createInstance,
    buildVisual,
  });
}

export const INSTRUMENT_ENTRIES = Object.freeze(
  INSTRUMENT_COLLECTIBLE_SPECS.map((spec) =>
    upgradeCollectiblePart2Entry(createCollectibleEntry(spec), spec, makeCollectibleSockets)
  )
);
export const CURIOS_AND_ART_ENTRIES = Object.freeze(
  CURIOS_AND_ART_SPECS.map((spec) =>
    upgradeCollectiblePart1Entry(createCollectibleEntry(spec), spec, makeCollectibleSockets)
  )
);
export const TEA_AND_BOARDGAME_ENTRIES = Object.freeze(
  TEA_AND_BOARDGAME_SPECS.map((spec) =>
    upgradeCollectiblePart2Entry(
      upgradeCollectiblePart1Entry(createCollectibleEntry(spec), spec, makeCollectibleSockets),
      spec,
      makeCollectibleSockets
    )
  )
);

const ALL_ENTRIES = Object.freeze([
  ...INSTRUMENT_ENTRIES,
  ...CURIOS_AND_ART_ENTRIES,
  ...TEA_AND_BOARDGAME_ENTRIES,
]);

const _activeLoadRecords = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  craftTier: MASTER,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'relics_artifacts',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['IsekaiRelicAndGuildArtifactBase']),
  lazyLoadable: true,
  entries: ALL_ENTRIES,

  async load(scope = null) {
    const instances = ALL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let cancelScope = null;
    const loadedRecord = Object.freeze({
      packId: PACK_ID,
      entries: ALL_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        _activeLoadRecords.delete(loadedRecord);
        const cancel = cancelScope;
        cancelScope = null;
        if (typeof cancel === 'function') {
          cancel();
        }
        instances.length = 0;
      },
    });
    _activeLoadRecords.add(loadedRecord);
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      try {
        const unsub = scope.onDispose(() => {
          cancelScope = null;
          loadedRecord.dispose();
        });
        if (typeof unsub === 'function' && !disposed) {
          cancelScope = unsub;
        }
      } catch (err) {
        _activeLoadRecords.delete(loadedRecord);
        disposed = true;
        instances.length = 0;
        throw err;
      }
    }
    return loadedRecord;
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Target WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of ALL_ENTRIES) {
      registry.registerIsekaiRelicOrArtifact(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const rec of Array.from(_activeLoadRecords)) {
      try {
        rec.dispose();
      } catch (_err) {
        // Continue releasing remaining load records and compiled cache.
      }
    }
    _activeLoadRecords.clear();
    clearCompiledCollectibleCache();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c11_col_gilt_tiered_pastry_stand: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([54, 68, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.147 }), max: Object.freeze({ x: 0.147, y: 0.402, z: 0.147 }) }) }),
  c11_col_birch_carved_panpipes: Object.freeze({ mod: _p3Mod0, vs: 0.005, span: Object.freeze([62, 54, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1375, y: 0.0, z: -0.025 }), max: Object.freeze({ x: 0.1375, y: 0.255, z: 0.025 }) }) }),
  c11_col_bronze_chime_bellrack: Object.freeze({ mod: _p3Mod1, vs: 0.006, span: Object.freeze([104, 76, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.279, y: 0.0, z: -0.084 }), max: Object.freeze({ x: 0.279, y: 0.432, z: 0.084 }) }) }),
  c11_col_clockwork_hurdy_gurdy: Object.freeze({ mod: _p3Mod2, vs: 0.006, span: Object.freeze([122, 38, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.348, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.348, y: 0.186, z: 0.117 }) }) }),
  c11_col_crown_reed_portative: Object.freeze({ mod: _p3Mod3, vs: 0.007, span: Object.freeze([64, 82, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.189, y: 0.0, z: -0.126 }), max: Object.freeze({ x: 0.189, y: 0.532, z: 0.126 }) }) }),
  c11_col_darkcrystal_string_harp: Object.freeze({ mod: _p3Mod4, vs: 0.008, span: Object.freeze([58, 86, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.208, y: 0.0, z: -0.052 }), max: Object.freeze({ x: 0.208, y: 0.664, z: 0.052 }) }) }),
  c11_col_dwarf_brass_basshorn: Object.freeze({ mod: _p3Mod5, vs: 0.008, span: Object.freeze([64, 100, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.208, y: 0.0, z: -0.148 }), max: Object.freeze({ x: 0.208, y: 0.768, z: 0.148 }) }) }),
  c11_col_halfling_merry_piccolo: Object.freeze({ mod: _p3Mod6, vs: 0.005, span: Object.freeze([84, 14, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2, y: 0.0, z: -0.03 }), max: Object.freeze({ x: 0.2, y: 0.04, z: 0.03 }) }) }),
  c11_col_ironthorn_oxhorn_bugle: Object.freeze({ mod: _p3Mod7, vs: 0.006, span: Object.freeze([76, 44, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.192, y: 0.0, z: -0.06 }), max: Object.freeze({ x: 0.192, y: 0.18, z: 0.06 }) }) }),
  c11_col_island_cocoshell_lute: Object.freeze({ mod: _p3Mod8, vs: 0.007, span: Object.freeze([40, 94, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1225, y: 0.0, z: -0.0455 }), max: Object.freeze({ x: 0.1225, y: 0.63, z: 0.0455 }) }) }),
  c11_col_pearwood_bentneck_pipa: Object.freeze({ mod: _p3Mod9, vs: 0.006, span: Object.freeze([160, 34, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.441, y: 0.0, z: -0.147 }), max: Object.freeze({ x: 0.441, y: 0.144, z: 0.147 }) }) }),
  c11_col_silverbell_hand_tambour: Object.freeze({ mod: _p3Mod10, vs: 0.005, span: Object.freeze([76, 18, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1875, y: 0.0, z: -0.1375 }), max: Object.freeze({ x: 0.1875, y: 0.065, z: 0.1375 }) }) }),
  c11_col_steppe_horsehead_fiddle: Object.freeze({ mod: _p3Mod11, vs: 0.007, span: Object.freeze([56, 152, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.063 }), max: Object.freeze({ x: 0.147, y: 1.022, z: 0.063 }) }) }),
  c11_col_amber_butterfly_frame: Object.freeze({ mod: _p45Mod0, vs: 0.008, span: Object.freeze([46, 52, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.14, y: 0.0, z: -0.06 }), max: Object.freeze({ x: 0.14, y: 0.408, z: 0.06 }) }) }),
  c11_col_bamboo_tally_chip_tray: Object.freeze({ mod: _p45Mod1, vs: 0.01, span: Object.freeze([48, 16, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.22, y: 0.0, z: -0.15 }), max: Object.freeze({ x: 0.22, y: 0.09, z: 0.15 }) }) }),
  c11_col_bluewhite_floral_meiping: Object.freeze({ mod: _p45Mod2, vs: 0.006, span: Object.freeze([46, 74, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.096, y: 0.0, z: -0.081 }), max: Object.freeze({ x: 0.096, y: 0.426, z: 0.081 }) }) }),
  c11_col_brass_celestial_armillary: Object.freeze({ mod: _p45Mod3, vs: 0.008, span: Object.freeze([54, 62, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.156, y: 0.0, z: -0.132 }), max: Object.freeze({ x: 0.156, y: 0.48, z: 0.132 }) }) }),
  c11_col_dualsand_hourglass_timer: Object.freeze({ mod: _p45Mod4, vs: 0.008, span: Object.freeze([36, 58, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.116, y: 0.0, z: -0.116 }), max: Object.freeze({ x: 0.116, y: 0.464, z: 0.116 }) }) }),
  c11_col_faceted_prism_kaleido: Object.freeze({ mod: _p45Mod5, vs: 0.012, span: Object.freeze([54, 26, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.258, y: 0.0, z: -0.09 }), max: Object.freeze({ x: 0.258, y: 0.264, z: 0.09 }) }) }),
  c11_col_gilt_parchment_oracle: Object.freeze({ mod: _p45Mod6, vs: 0.005, span: Object.freeze([68, 26, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1575, y: 0.0, z: -0.1175 }), max: Object.freeze({ x: 0.1575, y: 0.105, z: 0.1175 }) }) }),
  c11_col_miniature_ship_bottle: Object.freeze({ mod: _p45Mod7, vs: 0.006, span: Object.freeze([70, 38, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.174, y: 0.0, z: -0.069 }), max: Object.freeze({ x: 0.174, y: 0.192, z: 0.069 }) }) }),
  c11_col_obsidian_winged_lion: Object.freeze({ mod: _p45Mod8, vs: 0.008, span: Object.freeze([36, 44, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.124, y: 0.0, z: -0.148 }), max: Object.freeze({ x: 0.124, y: 0.328, z: 0.148 }) }) }),
  c11_col_parchment_map_scrollcase: Object.freeze({ mod: _p45Mod9, vs: 0.012, span: Object.freeze([54, 26, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.258, y: 0.0, z: -0.192 }), max: Object.freeze({ x: 0.258, y: 0.252, z: 0.192 }) }) }),
  c11_col_redcoral_jade_pedestal: Object.freeze({ mod: _p45Mod10, vs: 0.005, span: Object.freeze([54, 66, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1075, y: 0.0, z: -0.0675 }), max: Object.freeze({ x: 0.1075, y: 0.315, z: 0.0675 }) }) }),
  c11_col_tricolor_camel_figurine: Object.freeze({ mod: _p45Mod11, vs: 0.008, span: Object.freeze([52, 60, 30]), bounds: Object.freeze({ min: Object.freeze({ x: -0.164, y: 0.0, z: -0.084 }), max: Object.freeze({ x: 0.164, y: 0.448, z: 0.084 }) }) }),
  c11_col_twinlug_copper_warmer: Object.freeze({ mod: _p45Mod12, vs: 0.008, span: Object.freeze([42, 54, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.14, y: 0.0, z: -0.128 }), max: Object.freeze({ x: 0.14, y: 0.416, z: 0.128 }) }) }),
  c11_col_veinsilver_star_planis: Object.freeze({ mod: _p45Mod13, vs: 0.012, span: Object.freeze([48, 44, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.198, y: 0.0, z: -0.114 }), max: Object.freeze({ x: 0.198, y: 0.456, z: 0.114 }) }) }),
  c11_col_wroughtiron_incense_stove: Object.freeze({ mod: _p45Mod14, vs: 0.005, span: Object.freeze([48, 54, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0975, y: 0.0, z: -0.0725 }), max: Object.freeze({ x: 0.0975, y: 0.255, z: 0.0725 }) }) }),
  c11_col_bonecarved_backgammon: Object.freeze({ mod: _p6fMod0, vs: 0.01, span: Object.freeze([62, 26, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.29, y: 0, z: -0.215 }), max: Object.freeze({ x: 0.29, y: 0.18, z: 0.215 }) }) }),
  c11_col_giltframe_seascape_oil: Object.freeze({ mod: _p6fMod1, vs: 0.015, span: Object.freeze([58, 88, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3525, y: 0, z: -0.2325 }), max: Object.freeze({ x: 0.3525, y: 1.32, z: 0.2325 }) }) }),
  c11_col_marble_dualtone_chess: Object.freeze({ mod: _p6fMod2, vs: 0.01, span: Object.freeze([58, 34, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.27, y: 0, z: -0.27 }), max: Object.freeze({ x: 0.27, y: 0.28, z: 0.27 }) }) }),
  c11_col_porcelain_gaiwan_teaset: Object.freeze({ mod: _p6fMod3, vs: 0.009, span: Object.freeze([58, 32, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.243, y: 0, z: -0.171 }), max: Object.freeze({ x: 0.243, y: 0.189, z: 0.171 }) }) }),
  c11_col_tavern_wood_siege_game: Object.freeze({ mod: _p6fMod4, vs: 0.01, span: Object.freeze([60, 36, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.29, y: 0, z: -0.27 }), max: Object.freeze({ x: 0.29, y: 0.3, z: 0.27 }) }) }),
  c11_col_walnut_crank_grinder: Object.freeze({ mod: _p6fMod5, vs: 0.009, span: Object.freeze([38, 54, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1305, y: 0, z: -0.135 }), max: Object.freeze({ x: 0.1305, y: 0.396, z: 0.135 }) }) }),
  c11_col_brass_siphon_brewer: Object.freeze({ mod: _w8aMod0, vs: 0.012, span: Object.freeze([55, 52, 31]), bounds: Object.freeze({ min: Object.freeze({ x: -0.33, y: 0, z: -0.186 }), max: Object.freeze({ x: 0.33, y: 0.624, z: 0.186 }) }) }),
  c11_col_silver_iced_tea_decanter: Object.freeze({ mod: _w8aMod1, vs: 0.008, span: Object.freeze([63, 56, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.252, y: 0, z: -0.164 }), max: Object.freeze({ x: 0.252, y: 0.448, z: 0.164 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
