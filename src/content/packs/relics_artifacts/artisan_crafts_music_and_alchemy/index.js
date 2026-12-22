/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/index.js
 * Wave 8 Round C8 Agent 6 Lazy-Loadable Asset Pack (Session 2 Voxel V3 Mastercraft Wave 04 Carbon-01 Part 1/2):
 * `pack_c8_artisan_crafts_music_and_alchemy` (domain: 'relics_artifacts').
 *
 * Exports 32 masterwork artisan crafts, playable musical instruments (`weapon_tool`),
 * brewed alchemical elixirs, enchanted travel lanterns, astrolabe navigation tools,
 * and naturalist collector journals (`relic`) with stable i18n keys (`i18nKey` / `i18nLoreKey`),
 * `artisanMasterworkMeta`, 6-neighbor grounded Baked-AO micro-voxel geometry, and >= 8 distinct colors.
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ARTISAN_SHARED_MATERIAL_KEYS,
  buildArtisanVisualHandle,
  clearCompiledArtisanCache,
} from './artisanVoxelMesher.js';
import RAW_DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { CRAFTS_AND_MUSIC_SPECS } from './sculptorsCraftsAndMusic.js';
import { ALCHEMY_AND_CURIOS_SPECS } from './sculptorsAlchemyAndCurios.js';
import { upgradeArtisanPart1Entry } from './mastercraftPart1.js';
import { upgradeArtisanPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p45Mod0 from './p5r_ancient_coin_collector_tray.js';
import * as _p45Mod1 from './p5r_astral_brass_compass.js';
import * as _p45Mod2 from './p5r_aurora_mending_elixir.js';
import * as _p45Mod3 from './p5r_brass_chime_music_box.js';
import * as _p45Mod4 from './p5r_carved_wood_vanity_box.js';
import * as _p45Mod5 from './p5r_celadon_twin_lug_vase.js';
import * as _p45Mod6 from './p5r_clarity_mana_draught.js';
import * as _p45Mod7 from './p5r_enchanted_storm_lantern.js';
import * as _p45Mod8 from './p5r_filigree_enamel_platter.js';
import * as _p45Mod9 from './p5r_firefly_wicker_lantern.js';
import * as _p45Mod10 from './p5r_frostward_warming_cordial.js';
import * as _p45Mod11 from './p5r_insect_amber_display_case.js';
import * as _p45Mod12 from './p5r_muttonfat_porcelain_pot.js';
import * as _p45Mod13 from './p5r_nautical_brass_sextant.js';
import * as _p45Mod14 from './p5r_nightvision_cateye_tonic.js';
import * as _p45Mod15 from './p5r_openwork_pocket_watch.js';
import * as _p45Mod16 from './p5r_pestward_incense_casket.js';
import * as _p45Mod17 from './p5r_purifying_crystal_pitcher.js';
import * as _p45Mod18 from './p5r_quill_crystal_inkstand.js';
import * as _p45Mod19 from './p5r_sealing_wax_stamp_kit.js';
import * as _p45Mod20 from './p5r_stained_glaze_goblet.js';
import * as _p45Mod21 from './p5r_vein_prospector_hammer.js';
import * as _p4wMod0 from './p4w_bellows_reed_accordion.js';
import * as _p4wMod1 from './p4w_brass_bar_marimba_frame.js';
import * as _p4wMod2 from './p4w_brass_coiled_hunt_horn.js';
import * as _p4wMod3 from './p4w_carved_wood_frame_harp.js';
import * as _p4wMod4 from './p4w_oxhide_double_headed_drum.js';
import * as _p4wMod5 from './p4w_pearwood_bentneck_lute.js';
import * as _p4wMod6 from './p4w_purple_bamboo_long_flute.js';
import * as _p4wMod7 from './p4w_six_chord_classical_guitar.js';
import * as _w8aMod0 from './standalone/w8_atomic_c8_art_botanical_herbarium_tome.js';
import * as _w8aMod1 from './standalone/w8_atomic_c8_art_goldthread_brocade_rug.js';

export const ARTISAN_POLITY_IDS = Object.freeze([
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

export const BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

const PACK_ID = 'pack_c8_artisan_crafts_music_and_alchemy';
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const VOXEL_SIZE_EPSILON = 1e-6;
const METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const METRICS_AXIS_KEYS = new Set(METRICS_AXES);

function normalizeZero(value) {
  return value === 0 ? 0 : value;
}

function readOwnMetricsData(obj, key, label) {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) {
    throw new Error(`Missing required property "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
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
    throw new TypeError(`Symbol keys are forbidden at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  const keys = Object.getOwnPropertyNames(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (METRICS_FORBIDDEN_KEYS.has(key)) {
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

function freezeValidatedVec3(raw, label) {
  assertPlainMetricsObject(raw, label, METRICS_AXIS_KEYS);
  const out = {};
  for (let i = 0; i < METRICS_AXES.length; i += 1) {
    const axis = METRICS_AXES[i];
    const val = readOwnMetricsData(raw, axis, `${label}.${axis}`);
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      throw new TypeError(`Non-finite coordinate "${label}.${axis}" in ${PACK_ID} descriptorMetrics.json`);
    }
    out[axis] = normalizeZero(val);
  }
  return Object.freeze(out);
}

function freezeValidatedBounds(raw, label) {
  assertPlainMetricsObject(raw, label, METRICS_BOUNDS_KEYS);
  const min = freezeValidatedVec3(readOwnMetricsData(raw, 'min', `${label}.min`), `${label}.min`);
  const max = freezeValidatedVec3(readOwnMetricsData(raw, 'max', `${label}.max`), `${label}.max`);
  for (let i = 0; i < METRICS_AXES.length; i += 1) {
    const axis = METRICS_AXES[i];
    if (min[axis] > max[axis]) {
      throw new RangeError(`Inverted bounds at "${label}" on axis "${axis}" in ${PACK_ID} descriptorMetrics.json`);
    }
  }
  return Object.freeze({ min, max });
}

function readNonNegativeSafeInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
    throw new TypeError(`Expected non-negative safe integer at "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  return val;
}

function indexDescriptorMetrics(doc, expectedSpecs) {
  assertPlainMetricsObject(doc, '$', METRICS_TOP_KEYS);
  const version = readOwnMetricsData(doc, 'version', '$.version');
  if (version !== 1) {
    throw new Error(`Unsupported ${PACK_ID} descriptorMetrics.json version: ${JSON.stringify(version)}`);
  }
  const packId = readOwnMetricsData(doc, 'packId', '$.packId');
  if (packId !== PACK_ID) {
    throw new Error(`Mismatched descriptorMetrics.json packId: expected "${PACK_ID}", got ${JSON.stringify(packId)}`);
  }
  const rows = readOwnMetricsData(doc, 'rows', '$.rows');
  if (!Array.isArray(rows)) {
    throw new TypeError(`${PACK_ID} descriptorMetrics.json rows must be an array`);
  }

  const expectedIds = new Set();
  for (let i = 0; i < expectedSpecs.length; i += 1) {
    const specId = expectedSpecs[i].id;
    if (expectedIds.has(specId)) {
      throw new Error(`Duplicate artisan spec id "${specId}" in ${PACK_ID}`);
    }
    expectedIds.add(specId);
  }

  const byId = new Map();
  let prevId = null;
  for (let i = 0; i < rows.length; i += 1) {
    const rowPath = `$.rows[${i}]`;
    const row = readOwnMetricsData(rows, String(i), rowPath);
    assertPlainMetricsObject(row, rowPath, METRICS_ROW_KEYS);

    const id = readOwnMetricsData(row, 'id', `${rowPath}.id`);
    if (typeof id !== 'string' || id.length === 0 || id !== id.trim() || /\s/.test(id)) {
      throw new TypeError(`Invalid entry id at "${rowPath}.id" in ${PACK_ID} descriptorMetrics.json`);
    }
    if (byId.has(id)) {
      throw new Error(`Duplicate descriptorMetrics.json row id "${id}" in ${PACK_ID}`);
    }
    if (prevId !== null && prevId > id) {
      throw new Error(`Unsorted descriptorMetrics.json rows in ${PACK_ID}: "${id}" after "${prevId}"`);
    }
    prevId = id;

    const inputDigest = readOwnMetricsData(row, 'inputDigest', `${rowPath}.inputDigest`);
    if (typeof inputDigest !== 'string' || !DESCRIPTOR_METRICS_SHA256_RE.test(inputDigest)) {
      throw new TypeError(`Invalid inputDigest for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    if (!expectedIds.has(id)) {
      throw new Error(`Unexpected descriptorMetrics.json row "${id}" not present in ${PACK_ID}`);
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
    if (declaredDrawCalls !== ARTISAN_SHARED_MATERIAL_KEYS.length) {
      throw new RangeError(
        `Mismatched declaredDrawCalls for "${id}" in ${PACK_ID}: stored=${declaredDrawCalls}, expected=${ARTISAN_SHARED_MATERIAL_KEYS.length}`
      );
    }
    const voxelSizeMeters = readOwnMetricsData(metrics, 'voxelSizeMeters', `${metricsPath}.voxelSizeMeters`);
    if (typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0) {
      throw new RangeError(`Invalid voxelSizeMeters for "${id}" in ${PACK_ID} descriptorMetrics.json`);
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
    const specId = expectedSpecs[i].id;
    if (!byId.has(specId)) {
      throw new Error(`Missing descriptorMetrics.json row for "${specId}" in ${PACK_ID}`);
    }
  }
  if (byId.size !== expectedIds.size) {
    throw new Error(
      `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${expectedIds.size}, got ${byId.size}`
    );
  }
  return byId;
}

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(position.x * 10000) / 10000,
      y: Math.round(position.y * 10000) / 10000,
      z: Math.round(position.z * 10000) / 10000,
    }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({
            x: 0,
            y: Math.round(Math.sin(halfYaw) * 10000) / 10000,
            z: 0,
            w: Math.round(Math.cos(halfYaw) * 10000) / 10000,
          }),
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function buildArtisanInteractionSockets(spec, bounds) {
  const frontZ = bounds.max.z;
  const centerY = Math.round(bounds.max.y * 0.5 * 10000) / 10000;
  const isInstrument = spec.category === 'weapon_tool';

  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_sock_appraisal_pedestal`,
      socketRole: 'relic_appraisal_pedestal',
      entityId: spec.id,
      floorId: 0,
      actionId: 'appraise_artisan_masterwork',
      approachLocal: makeSocketTransform(
        'relic_appraisal_pedestal_approach',
        { x: 0, y: 0, z: frontZ + 0.65 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'relic_appraisal_pedestal',
        { x: 0, y: centerY, z: frontZ + 0.05 },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        'relic_appraisal_pedestal_exit',
        { x: 0, y: 0, z: frontZ + 0.85 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 0.9,
      facingTolerance: 0.5,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_sock_pickup_or_perform`,
      socketRole: isInstrument ? 'instrument_grip_perform' : 'relic_inspect_or_equip',
      entityId: spec.id,
      floorId: 0,
      actionId: isInstrument ? 'perform_artisan_instrument' : 'inspect_or_trade_masterwork',
      approachLocal: makeSocketTransform(
        'artisan_pickup_approach',
        { x: 0, y: 0, z: frontZ + 0.55 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        isInstrument ? 'instrument_grip_perform' : 'relic_inspect_or_equip',
        { x: 0, y: centerY, z: 0 },
        0
      ),
      exitLocal: makeSocketTransform(
        'artisan_pickup_exit',
        { x: 0.35, y: 0, z: frontZ + 0.65 },
        0
      ),
      actorAnchor: isInstrument && spec.instrumentPlayMeta
        ? spec.instrumentPlayMeta.gripSocket === 'grip.L'
          ? 'hand.L'
          : 'hand.R'
        : 'hand.R',
      approachRadius: 0.85,
      facingTolerance: 0.6,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function freezeArtisanMasterworkMeta(raw) {
  return Object.freeze({
    craftProfession: raw.craftProfession,
    masterworkTier: raw.masterworkTier,
    tradeBaseValueGp: raw.tradeBaseValueGp,
    regionalDemandPolities: Object.freeze([...raw.regionalDemandPolities]),
    collectionSetId: raw.collectionSetId,
  });
}

function freezeInstrumentPlayMeta(raw) {
  if (!raw) return null;
  return Object.freeze({
    gripSocket: raw.gripSocket,
    offhandSocket: raw.offhandSocket,
    performancePosture: raw.performancePosture,
    acousticTimbre: raw.acousticTimbre,
    tempoRangeBpm: Object.freeze([raw.tempoRangeBpm[0], raw.tempoRangeBpm[1]]),
    audibleRadiusM: raw.audibleRadiusM,
  });
}

function createArtisanEntryDescriptor(spec) {
  const i18nKey = `pack.c8.relics_artifacts.${spec.id}.name`;
  const i18nLoreKey = `pack.c8.relics_artifacts.${spec.id}.lore`;

  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${PACK_ID}`);
  }
  const expectedVoxelSize = Number(spec.voxelSizeMeters);
  if (
    !Number.isFinite(expectedVoxelSize) ||
    Math.abs(measured.voxelSizeMeters - expectedVoxelSize) > VOXEL_SIZE_EPSILON
  ) {
    throw new RangeError(
      `Mismatched voxelSizeMeters for "${spec.id}" in ${PACK_ID}: stored=${measured.voxelSizeMeters}, expected=${expectedVoxelSize}`
    );
  }
  const bounds = measured.bounds;

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_display_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: spec.category === 'weapon_tool' ? 'artisan_instrument_volume' : 'artisan_craft_volume',
      bounds,
    }),
  ]);

  const interactionSockets = buildArtisanInteractionSockets(spec, bounds);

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
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([ARTISAN_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([ARTISAN_SHARED_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([ARTISAN_SHARED_MATERIAL_KEYS[1]]),
  });

  const isWeaponTool = spec.category === 'weapon_tool';
  const maxPrimitives = isWeaponTool ? 64 : 72;
  const maxVertices = isWeaponTool ? 3000 : 3600;
  if (measured.declaredPrimitives > maxPrimitives) {
    throw new RangeError(
      `declaredPrimitives out of range for "${spec.id}" in ${PACK_ID}: ${measured.declaredPrimitives} > ${maxPrimitives}`
    );
  }
  if (measured.declaredVertices > maxVertices) {
    throw new RangeError(
      `declaredVertices out of range for "${spec.id}" in ${PACK_ID}: ${measured.declaredVertices} > ${maxVertices}`
    );
  }
  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives,
    declaredPrimitives: measured.declaredPrimitives,
    maxVertices,
    declaredVertices: measured.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: measured.declaredDrawCalls,
    sharedMaterialKeys: ARTISAN_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: measured.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const artisanMasterworkMeta = freezeArtisanMasterworkMeta(spec.artisanMasterworkMeta);
  const instrumentPlayMeta = freezeInstrumentPlayMeta(spec.instrumentPlayMeta);

  const frozenSpec = Object.freeze({
    ...spec,
    voxelSizeMeters: measured.voxelSizeMeters,
    artisanMasterworkMeta,
    instrumentPlayMeta,
  });

  function createInstance() {
    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: spec.artifactCategory,
      requiredGuildPlateRank: spec.guildRank,
      appraisalDifficultyDc: spec.guildRank === 'B' ? 14 : spec.guildRank === 'C' ? 12 : 10,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `待鉴定的${spec.name}`,
        maskedLoreZh: '包裹在防潮油纸与软绒布中的匠造器物，拆封擦拭后即可辨认落款印记。',
        apparentRarity: 'uncommon',
        disguisedStats: {
          craftProfession: artisanMasterworkMeta.craftProfession,
          estimatedValueGp: Math.round(artisanMasterworkMeta.tradeBaseValueGp * 0.5),
        },
        suspiciousAuraHintZh: '落款刀工细腻规整，选材成色上佳',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: spec.alignmentAspect,
        trueRarity: spec.guildRank === 'B' ? 'epic' : spec.guildRank === 'C' ? 'rare' : 'uncommon',
        trueStats: {
          polityId: spec.polityId,
          craftProfession: artisanMasterworkMeta.craftProfession,
          masterworkTier: artisanMasterworkMeta.masterworkTier,
          tradeBaseValueGp: artisanMasterworkMeta.tradeBaseValueGp,
        },
        passivePowers: [`artisan_masterwork_${artisanMasterworkMeta.craftProfession}`],
      },
    });
  }

  function buildVisual(ctx = {}) {
    return buildArtisanVisualHandle(frozenSpec, null, ctx);
  }

  const entryObj = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'relics_artifacts',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    artisanMasterworkMeta,
    createInstance,
    buildVisual,
  };

  if (instrumentPlayMeta) {
    entryObj.instrumentPlayMeta = instrumentPlayMeta;
  }

  return Object.freeze(entryObj);
}

const ALL_ARTISAN_SPECS = [...CRAFTS_AND_MUSIC_SPECS, ...ALCHEMY_AND_CURIOS_SPECS];
const DESCRIPTOR_METRICS_BY_ID = indexDescriptorMetrics(RAW_DESCRIPTOR_METRICS, ALL_ARTISAN_SPECS);

export const ARTISAN_MASTERWORK_ENTRIES = Object.freeze(
  ALL_ARTISAN_SPECS.map((spec) =>
    upgradeArtisanPart2Entry(upgradeArtisanPart1Entry(createArtisanEntryDescriptor(spec)))
  )
);

export { ARTISAN_SHARED_MATERIAL_KEYS };

const activePackDisposers = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c8_artisan_crafts_music_and_alchemy',
  packVersion: '1.0.0',
  domain: 'relics_artifacts',
  polityIds: ARTISAN_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ARTISAN_MASTERWORK_ENTRIES,

  async load(scope) {
    const instances = ARTISAN_MASTERWORK_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let cancelHook = null;

    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      activePackDisposers.delete(disposeLoaded);
      const fn = cancelHook;
      cancelHook = null;
      try {
        if (typeof fn === 'function') {
          fn();
        }
      } finally {
        instances.length = 0;
      }
    };

    activePackDisposers.add(disposeLoaded);
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      try {
        const cancel = scope.onDispose(() => {
          cancelHook = null;
          disposeLoaded();
        });
        if (typeof cancel === 'function' && !disposed) {
          cancelHook = cancel;
        }
      } catch (err) {
        disposeLoaded();
        throw err;
      }
    }

    return Object.freeze({
      packId: 'pack_c8_artisan_crafts_music_and_alchemy',
      entries: ARTISAN_MASTERWORK_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a valid WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of ARTISAN_MASTERWORK_ENTRIES) {
      registry.registerIsekaiRelicOrArtifact(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    let firstError = null;
    try {
      for (const fn of Array.from(activePackDisposers)) {
        try {
          fn();
        } catch (err) {
          if (firstError === null) firstError = err;
        }
      }
    } finally {
      activePackDisposers.clear();
      clearCompiledArtisanCache();
    }
    if (firstError !== null) {
      throw firstError;
    }
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c8_art_ancient_coin_collector_tray: Object.freeze({ mod: _p45Mod0, vs: 0.005, span: Object.freeze([94, 34, 78]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2175, y: 0.0, z: -0.175 }), max: Object.freeze({ x: 0.2175, y: 0.125, z: 0.175 }) }) }),
  c8_art_astral_brass_compass: Object.freeze({ mod: _p45Mod1, vs: 0.008333, span: Object.freeze([48, 48, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1458, y: 0.0, z: -0.2 }), max: Object.freeze({ x: 0.1458, y: 0.35, z: 0.2 }) }) }),
  c8_art_aurora_mending_elixir: Object.freeze({ mod: _p45Mod2, vs: 0.007812, span: Object.freeze([48, 64, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1758, y: 0.0, z: -0.1367 }), max: Object.freeze({ x: 0.1758, y: 0.4766, z: 0.1367 }) }) }),
  c8_art_brass_chime_music_box: Object.freeze({ mod: _p45Mod3, vs: 0.007812, span: Object.freeze([66, 48, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2109, y: 0.0, z: -0.1523 }), max: Object.freeze({ x: 0.2109, y: 0.3516, z: 0.1523 }) }) }),
  c8_art_carved_wood_vanity_box: Object.freeze({ mod: _p45Mod4, vs: 0.005, span: Object.freeze([86, 82, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1775, y: 0.0, z: -0.1425 }), max: Object.freeze({ x: 0.1775, y: 0.37, z: 0.1425 }) }) }),
  c8_art_celadon_twin_lug_vase: Object.freeze({ mod: _p45Mod5, vs: 0.01, span: Object.freeze([38, 58, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.145, y: 0.0, z: -0.145 }), max: Object.freeze({ x: 0.145, y: 0.56, z: 0.145 }) }) }),
  c8_art_clarity_mana_draught: Object.freeze({ mod: _p45Mod6, vs: 0.007812, span: Object.freeze([44, 68, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1133, y: 0.0, z: -0.1289 }), max: Object.freeze({ x: 0.1133, y: 0.5156, z: 0.1289 }) }) }),
  c8_art_enchanted_storm_lantern: Object.freeze({ mod: _p45Mod7, vs: 0.007812, span: Object.freeze([40, 62, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1211, y: 0.0, z: -0.1211 }), max: Object.freeze({ x: 0.1211, y: 0.4609, z: 0.1211 }) }) }),
  c8_art_filigree_enamel_platter: Object.freeze({ mod: _p45Mod8, vs: 0.005, span: Object.freeze([92, 92, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2025, y: 0.0, z: -0.12 }), max: Object.freeze({ x: 0.2025, y: 0.435, z: 0.12 }) }) }),
  c8_art_firefly_wicker_lantern: Object.freeze({ mod: _p45Mod9, vs: 0.01, span: Object.freeze([36, 58, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.155, y: 0.0, z: -0.155 }), max: Object.freeze({ x: 0.155, y: 0.57, z: 0.155 }) }) }),
  c8_art_frostward_warming_cordial: Object.freeze({ mod: _p45Mod10, vs: 0.007812, span: Object.freeze([56, 58, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1797, y: 0.0, z: -0.0898 }), max: Object.freeze({ x: 0.1797, y: 0.4375, z: 0.0898 }) }) }),
  c8_art_insect_amber_display_case: Object.freeze({ mod: _p45Mod11, vs: 0.007812, span: Object.freeze([56, 46, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1836, y: 0.0, z: -0.1523 }), max: Object.freeze({ x: 0.1836, y: 0.3281, z: 0.1523 }) }) }),
  c8_art_muttonfat_porcelain_pot: Object.freeze({ mod: _p45Mod12, vs: 0.005, span: Object.freeze([96, 96, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.205, y: 0.0, z: -0.1175 }), max: Object.freeze({ x: 0.205, y: 0.45, z: 0.1175 }) }) }),
  c8_art_nautical_brass_sextant: Object.freeze({ mod: _p45Mod13, vs: 0.008333, span: Object.freeze([56, 54, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1833, y: 0.0, z: -0.075 }), max: Object.freeze({ x: 0.1833, y: 0.4167, z: 0.075 }) }) }),
  c8_art_nightvision_cateye_tonic: Object.freeze({ mod: _p45Mod14, vs: 0.007812, span: Object.freeze([50, 60, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1445, y: 0.0, z: -0.0742 }), max: Object.freeze({ x: 0.1445, y: 0.4531, z: 0.0742 }) }) }),
  c8_art_openwork_pocket_watch: Object.freeze({ mod: _p45Mod15, vs: 0.007812, span: Object.freeze([62, 54, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1602, y: 0.0, z: -0.0977 }), max: Object.freeze({ x: 0.1602, y: 0.3906, z: 0.0977 }) }) }),
  c8_art_pestward_incense_casket: Object.freeze({ mod: _p45Mod16, vs: 0.005, span: Object.freeze([86, 64, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1725, y: 0.0, z: -0.1125 }), max: Object.freeze({ x: 0.1725, y: 0.29, z: 0.1125 }) }) }),
  c8_art_purifying_crystal_pitcher: Object.freeze({ mod: _p45Mod17, vs: 0.01, span: Object.freeze([32, 54, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.125, y: 0.0, z: -0.215 }), max: Object.freeze({ x: 0.125, y: 0.54, z: 0.215 }) }) }),
  c8_art_quill_crystal_inkstand: Object.freeze({ mod: _p45Mod18, vs: 0.007812, span: Object.freeze([64, 58, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.207, y: 0.0, z: -0.1172 }), max: Object.freeze({ x: 0.207, y: 0.4297, z: 0.1172 }) }) }),
  c8_art_sealing_wax_stamp_kit: Object.freeze({ mod: _p45Mod19, vs: 0.007812, span: Object.freeze([64, 40, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2148, y: 0.0, z: -0.1445 }), max: Object.freeze({ x: 0.2148, y: 0.2813, z: 0.1445 }) }) }),
  c8_art_stained_glaze_goblet: Object.freeze({ mod: _p45Mod20, vs: 0.005, span: Object.freeze([54, 76, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1025, y: 0.0, z: -0.1025 }), max: Object.freeze({ x: 0.1025, y: 0.365, z: 0.1025 }) }) }),
  c8_art_vein_prospector_hammer: Object.freeze({ mod: _p45Mod21, vs: 0.005, span: Object.freeze([92, 44, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.195, y: 0.0, z: -0.1075 }), max: Object.freeze({ x: 0.195, y: 0.14, z: 0.1075 }) }) }),
  c8_art_bellows_reed_accordion: Object.freeze({ mod: _p4wMod0, vs: 0.0125, span: Object.freeze([46, 34, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2625, y: 0, z: -0.1187 }), max: Object.freeze({ x: 0.2625, y: 0.375, z: 0.1188 }) }) }),
  c8_art_brass_bar_marimba_frame: Object.freeze({ mod: _p4wMod1, vs: 0.015625, span: Object.freeze([80, 58, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5469, y: 0, z: -0.2656 }), max: Object.freeze({ x: 0.5469, y: 0.8438, z: 0.2656 }) }) }),
  c8_art_brass_coiled_hunt_horn: Object.freeze({ mod: _p4wMod2, vs: 0.0125, span: Object.freeze([54, 48, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2563, y: 0, z: -0.15 }), max: Object.freeze({ x: 0.2563, y: 0.6, z: 0.15 }) }) }),
  c8_art_carved_wood_frame_harp: Object.freeze({ mod: _p4wMod3, vs: 0.0125, span: Object.freeze([54, 76, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2625, y: 0, z: -0.0938 }), max: Object.freeze({ x: 0.2625, y: 0.95, z: 0.0938 }) }) }),
  c8_art_oxhide_double_headed_drum: Object.freeze({ mod: _p4wMod4, vs: 0.0125, span: Object.freeze([40, 36, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2313, y: 0, z: -0.2063 }), max: Object.freeze({ x: 0.2313, y: 0.4, z: 0.2062 }) }) }),
  c8_art_pearwood_bentneck_lute: Object.freeze({ mod: _p4wMod5, vs: 0.0125, span: Object.freeze([34, 66, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1812, y: 0, z: -0.1188 }), max: Object.freeze({ x: 0.1813, y: 0.7875, z: 0.1188 }) }) }),
  c8_art_purple_bamboo_long_flute: Object.freeze({ mod: _p4wMod6, vs: 0.007813, span: Object.freeze([112, 14, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4102, y: 0, z: -0.1094 }), max: Object.freeze({ x: 0.4102, y: 0.0703, z: 0.1094 }) }) }),
  c8_art_six_chord_classical_guitar: Object.freeze({ mod: _p4wMod7, vs: 0.01, span: Object.freeze([44, 102, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.185, y: 0, z: -0.065 }), max: Object.freeze({ x: 0.185, y: 1, z: 0.065 }) }) }),
  c8_art_botanical_herbarium_tome: Object.freeze({ mod: _w8aMod0, vs: 0.01, span: Object.freeze([64, 46, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.32, y: 0, z: -0.17 }), max: Object.freeze({ x: 0.32, y: 0.46, z: 0.17 }) }) }),
  c8_art_goldthread_brocade_rug: Object.freeze({ mod: _w8aMod1, vs: 0.014, span: Object.freeze([90, 24, 86]), bounds: Object.freeze({ min: Object.freeze({ x: -0.63, y: 0, z: -0.602 }), max: Object.freeze({ x: 0.63, y: 0.336, z: 0.602 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
