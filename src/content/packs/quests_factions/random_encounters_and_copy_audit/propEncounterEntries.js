/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/propEncounterEntries.js
 * Group A: 16 grounded 3D micro-voxel roadside encounter & bounty scene assets
 * (13 `category: 'prop'` + 3 `category: 'relic'`, all `domain: 'quests_factions'`).
 *
 * Every entry obeys:
 * - Short human title: 2-6 Chinese characters, zero punctuation/AI cliches.
 * - Crisp roadside observation lore: 25-60 characters.
 * - 100% original worldbuilding (0 external IP proper nouns).
 * - Structured `encounterTemplate` with >= 3 distinct human-spoken approach branches.
 */

import {
  FactionTerritoryBase,
  InterconnectedSagaThreadNodeBase,
  IsekaiRelicAndGuildArtifactBase,
  QuestChainGraphBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  ENCOUNTER_PROP_BLUEPRINTS,
  buildEncounterVisual,
  freezeEncounterTemplate,
} from './encounterPropSculptor.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { upgradeEncounterPart1Entry } from './mastercraftPart1.js';
import { upgradeEncounterPart2Entry } from './mastercraftPart2.js';

const ENCOUNTER_PACK_ID = 'pack_c6_random_encounters_and_copy_audit';
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const DESCRIPTOR_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const DESCRIPTOR_METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const DESCRIPTOR_METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const DESCRIPTOR_METRICS_AXIS_KEYS = new Set(DESCRIPTOR_METRICS_AXES);
const DESCRIPTOR_METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function normalizeMetricsZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function isPlainMetricsObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnMetricsData(obj, key, label) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) {
    throw new Error(`Missing required property "${label}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
  }
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`Accessor property "${label}" is forbidden in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
  }
  return desc.value;
}

function readOptionalOwnMetricsData(obj, key, label) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return undefined;
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`Accessor property "${label}" is forbidden in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
  }
  return desc.value;
}

function assertCleanMetricsKeys(obj, allowedKeys, label) {
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    throw new TypeError(`Symbol key is forbidden in "${label}" of ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
  }
  const keys = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (DESCRIPTOR_METRICS_FORBIDDEN_KEYS.has(key)) {
      throw new TypeError(`Forbidden key "${label}.${key}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      throw new TypeError(`Unexpected key "${label}.${key}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
    }
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
      throw new TypeError(`Accessor property "${label}.${key}" is forbidden in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
    }
  }
}

function freezeMeasuredVec3(raw, label) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid vector "${label}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, DESCRIPTOR_METRICS_AXIS_KEYS, label);
  const out = {};
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    const val = readOwnMetricsData(raw, axis, `${label}.${axis}`);
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      throw new TypeError(`Non-finite coordinate "${label}.${axis}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
    }
    out[axis] = normalizeMetricsZero(val);
  }
  return Object.freeze(out);
}

function freezeMeasuredBounds(raw, id, label) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid bounds "${label}" for "${id}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, DESCRIPTOR_METRICS_BOUNDS_KEYS, label);
  const min = freezeMeasuredVec3(readOwnMetricsData(raw, 'min', `${label}.min`), `${label}.min`);
  const max = freezeMeasuredVec3(readOwnMetricsData(raw, 'max', `${label}.max`), `${label}.max`);
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    if (min[axis] > max[axis]) {
      throw new RangeError(
        `Inverted bounds for "${id}" on axis "${axis}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`
      );
    }
  }
  return Object.freeze({ min, max });
}

function readNonNegativeMetricsInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
    throw new TypeError(`Invalid integer "${label}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
  }
  return normalizeMetricsZero(val);
}

function parseOptionalNonNegativeInt(obj, key, label) {
  const val = readOptionalOwnMetricsData(obj, key, label);
  if (val === undefined) return null;
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
    throw new TypeError(`Invalid integer "${label}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
  }
  return normalizeMetricsZero(val);
}

function parseMeasuredLod(metrics, key, id, rowPath) {
  const label = `${rowPath}.metrics.${key}`;
  const raw = readOwnMetricsData(metrics, key, label);
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid LOD payload "${label}" for "${id}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, null, label);
  const bounds = freezeMeasuredBounds(
    readOwnMetricsData(raw, 'bounds', `${label}.bounds`),
    id,
    `${label}.bounds`
  );
  const buildHash = readOwnMetricsData(raw, 'buildHash', `${label}.buildHash`);
  if (typeof buildHash !== 'string' || !DESCRIPTOR_METRICS_SHA256_RE.test(buildHash)) {
    throw new TypeError(`Invalid buildHash at "${label}.buildHash" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
  }
  const vertexCount = parseOptionalNonNegativeInt(raw, 'vertexCount', `${label}.vertexCount`);
  const triangleCount = parseOptionalNonNegativeInt(raw, 'triangleCount', `${label}.triangleCount`);
  const quadCount = parseOptionalNonNegativeInt(raw, 'quadCount', `${label}.quadCount`);
  const primitiveCount = parseOptionalNonNegativeInt(raw, 'primitiveCount', `${label}.primitiveCount`);
  const drawCalls = parseOptionalNonNegativeInt(raw, 'drawCalls', `${label}.drawCalls`);
  const solidVoxels = parseOptionalNonNegativeInt(raw, 'solidVoxels', `${label}.solidVoxels`);
  const distinctColorCount = parseOptionalNonNegativeInt(
    raw,
    'distinctColorCount',
    `${label}.distinctColorCount`
  );
  const rawVs = readOptionalOwnMetricsData(raw, 'voxelSizeMeters', `${label}.voxelSizeMeters`);
  let voxelSizeMeters = null;
  if (rawVs !== undefined) {
    if (typeof rawVs !== 'number' || !Number.isFinite(rawVs) || rawVs <= 0) {
      throw new TypeError(`Invalid voxelSizeMeters at "${label}.voxelSizeMeters" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
    }
    voxelSizeMeters = rawVs;
  }
  return Object.freeze({
    bounds,
    buildHash,
    vertexCount,
    triangleCount,
    quadCount,
    primitiveCount,
    drawCalls,
    solidVoxels,
    distinctColorCount,
    voxelSizeMeters,
  });
}

function buildDescriptorMetricsIndex(doc) {
  if (!isPlainMetricsObject(doc)) {
    throw new TypeError(`${ENCOUNTER_PACK_ID} descriptorMetrics.json root must be a plain object`);
  }
  assertCleanMetricsKeys(doc, DESCRIPTOR_METRICS_TOP_KEYS, '$');
  const version = readOwnMetricsData(doc, 'version', '$.version');
  if (version !== 1) {
    throw new Error(`Unsupported ${ENCOUNTER_PACK_ID} descriptorMetrics.json version: ${JSON.stringify(version)}`);
  }
  const packId = readOwnMetricsData(doc, 'packId', '$.packId');
  if (packId !== ENCOUNTER_PACK_ID) {
    throw new Error(
      `Mismatched descriptorMetrics.json packId: expected "${ENCOUNTER_PACK_ID}", got ${JSON.stringify(packId)}`
    );
  }
  const rows = readOwnMetricsData(doc, 'rows', '$.rows');
  if (!Array.isArray(rows)) {
    throw new TypeError(`${ENCOUNTER_PACK_ID} descriptorMetrics.json rows must be an array`);
  }
  const metricsById = new Map();
  let prevId = null;
  for (let i = 0; i < rows.length; i += 1) {
    const rowPath = `$.rows[${i}]`;
    const row = readOwnMetricsData(rows, String(i), rowPath);
    if (!isPlainMetricsObject(row)) {
      throw new TypeError(`${ENCOUNTER_PACK_ID} descriptorMetrics.json ${rowPath} must be a plain object`);
    }
    assertCleanMetricsKeys(row, DESCRIPTOR_METRICS_ROW_KEYS, rowPath);
    const id = readOwnMetricsData(row, 'id', `${rowPath}.id`);
    if (typeof id !== 'string' || id.length === 0 || id !== id.trim() || /\s/.test(id)) {
      throw new TypeError(`Invalid entry id at ${rowPath}.id in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
    }
    if (metricsById.has(id)) {
      throw new Error(`Duplicate descriptorMetrics.json row id "${id}" in ${ENCOUNTER_PACK_ID}`);
    }
    if (prevId !== null && prevId > id) {
      throw new Error(
        `Unsorted descriptorMetrics.json rows in ${ENCOUNTER_PACK_ID}: "${id}" after "${prevId}"`
      );
    }
    prevId = id;
    const inputDigest = readOwnMetricsData(row, 'inputDigest', `${rowPath}.inputDigest`);
    if (typeof inputDigest !== 'string' || !DESCRIPTOR_METRICS_SHA256_RE.test(inputDigest)) {
      throw new TypeError(`Invalid inputDigest for "${id}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
    }
    const metrics = readOwnMetricsData(row, 'metrics', `${rowPath}.metrics`);
    if (!isPlainMetricsObject(metrics)) {
      throw new TypeError(`Invalid metrics payload for "${id}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
    }
    assertCleanMetricsKeys(metrics, null, `${rowPath}.metrics`);
    const bounds = freezeMeasuredBounds(
      readOwnMetricsData(metrics, 'bounds', `${rowPath}.metrics.bounds`),
      id,
      `${rowPath}.metrics.bounds`
    );
    const declaredVertices = readNonNegativeMetricsInt(
      metrics,
      'declaredVertices',
      `${rowPath}.metrics.declaredVertices`
    );
    const declaredPrimitives = readNonNegativeMetricsInt(
      metrics,
      'declaredPrimitives',
      `${rowPath}.metrics.declaredPrimitives`
    );
    const declaredDrawCalls = readNonNegativeMetricsInt(
      metrics,
      'declaredDrawCalls',
      `${rowPath}.metrics.declaredDrawCalls`
    );
    const voxelSizeMeters = readOwnMetricsData(
      metrics,
      'voxelSizeMeters',
      `${rowPath}.metrics.voxelSizeMeters`
    );
    if (typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters < 0) {
      throw new TypeError(`Invalid voxelSizeMeters for "${id}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`);
    }
    const lod0 = parseMeasuredLod(metrics, 'lod0', id, rowPath);
    const lod1 = parseMeasuredLod(metrics, 'lod1', id, rowPath);
    metricsById.set(
      id,
      Object.freeze({
        bounds,
        declaredVertices,
        declaredPrimitives,
        declaredDrawCalls,
        voxelSizeMeters: normalizeMetricsZero(voxelSizeMeters),
        lod0,
        lod1,
      })
    );
  }
  return metricsById;
}

const DESCRIPTOR_METRICS_BY_ID = buildDescriptorMetricsIndex(DESCRIPTOR_METRICS);

function getMeasuredPropMetrics(spec, blueprint) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${ENCOUNTER_PACK_ID}`);
  }
  const expectedVoxelSize = Number(blueprint.voxelSizeMeters);
  if (
    !Number.isFinite(expectedVoxelSize) ||
    expectedVoxelSize <= 0 ||
    measured.voxelSizeMeters <= 0 ||
    Math.abs(measured.voxelSizeMeters - expectedVoxelSize) > DESCRIPTOR_METRICS_EPSILON
  ) {
    throw new Error(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${spec.id}": stored=${measured.voxelSizeMeters}, expected=${expectedVoxelSize}`
    );
  }
  if (measured.bounds.min.y !== 0) {
    throw new Error(
      `Invalid grounded bounds.min.y for "${spec.id}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json: ${measured.bounds.min.y}`
    );
  }
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    if (
      Math.abs(measured.bounds.min[axis] - measured.lod0.bounds.min[axis]) > DESCRIPTOR_METRICS_EPSILON ||
      Math.abs(measured.bounds.max[axis] - measured.lod0.bounds.max[axis]) > DESCRIPTOR_METRICS_EPSILON
    ) {
      throw new Error(
        `Mismatched bounds vs lod0.bounds for "${spec.id}" on axis "${axis}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`
      );
    }
  }
  if (measured.lod0.vertexCount === null || measured.lod0.vertexCount <= 0) {
    throw new Error(
      `Missing required positive lod0.vertexCount for "${spec.id}" in ${ENCOUNTER_PACK_ID} descriptorMetrics.json`
    );
  }
  const expectedDrawCalls = blueprint.sharedMaterialKeys.length;
  if (measured.lod0.drawCalls === null || measured.lod0.drawCalls !== expectedDrawCalls) {
    throw new Error(
      `descriptorMetrics.json lod0.drawCalls mismatch for "${spec.id}": stored=${measured.lod0.drawCalls}, expected=${expectedDrawCalls}`
    );
  }
  if (
    measured.lod0.voxelSizeMeters === null ||
    Math.abs(measured.lod0.voxelSizeMeters - expectedVoxelSize) > DESCRIPTOR_METRICS_EPSILON
  ) {
    throw new Error(
      `descriptorMetrics.json lod0.voxelSizeMeters mismatch for "${spec.id}": stored=${measured.lod0.voxelSizeMeters}, expected=${expectedVoxelSize}`
    );
  }
  const expectedDeclaredVertices = Math.min(
    3100,
    Math.max(blueprint.declaredVertices, measured.lod0.vertexCount + 100)
  );
  if (measured.declaredVertices !== expectedDeclaredVertices) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}, expected=${expectedDeclaredVertices}`
    );
  }
  if (measured.declaredPrimitives !== blueprint.declaredPrimitives) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${spec.id}": stored=${measured.declaredPrimitives}, expected=${blueprint.declaredPrimitives}`
    );
  }
  if (measured.declaredDrawCalls !== expectedDrawCalls) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${expectedDrawCalls}`
    );
  }
  return measured;
}

function createEncounterPropOrRelicEntry(spec) {
  if (!spec || typeof spec !== 'object' || typeof spec.id !== 'string' || !spec.id.trim()) {
    throw new TypeError(`Valid encounter prop spec with non-empty id is required in ${ENCOUNTER_PACK_ID}`);
  }
  const category = spec.category || 'prop';
  const budgetCap = ASSET_BUDGETS[category];
  if (!budgetCap) {
    throw new Error(`Unknown asset budget category "${String(category)}" for "${spec.id}" in ${ENCOUNTER_PACK_ID}`);
  }
  const blueprint = ENCOUNTER_PROP_BLUEPRINTS[spec.blueprintKey];
  if (!blueprint) {
    throw new Error(`Unknown encounter blueprint "${String(spec.blueprintKey)}" for "${spec.id}" in ${ENCOUNTER_PACK_ID}`);
  }
  const measured = getMeasuredPropMetrics(spec, blueprint);
  const { bounds, voxelSizeMeters, declaredPrimitives, declaredVertices, declaredDrawCalls } = measured;
  const encounterTemplate = freezeEncounterTemplate(spec.encounterTemplate);

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_solid`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ ...bounds.min }),
        max: Object.freeze({ ...bounds.max }),
      }),
    }),
  ]);

  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls,
    sharedMaterialKeys: blueprint.sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 35,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 96,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const entry = Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category,
    domain: 'quests_factions',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    encounterTemplate,
    createInstance() {
      const instance = spec.buildPolymorphicInstance(spec, encounterTemplate);
      instance.encounterTemplate = encounterTemplate;
      return instance;
    },
    buildVisual(ctx = {}) {
      return buildEncounterVisual(entry, spec.blueprintKey, spec.palette, ctx);
    },
  });

  return entry;
}

function buildEncounterQuestInstance(spec, encounterTemplate) {
  const stageId = `${spec.id}_stage_1`;
  const followupId = `${spec.id}_stage_2`;
  const choices = encounterTemplate.branches.map((br) => ({
    id: br.branchId,
    label: br.labelZh,
    skill: br.checkAbility,
    dc: br.dc,
    requiredTag: null,
    nextStageId: followupId,
    setWorldFlags: [`${spec.id}_${br.branchId}_taken`],
    factionDeltas: {},
    xpReward: 65 + spec.encounterTemplate.minPartyLevel * 20,
    goldReward: 14 + spec.encounterTemplate.minPartyLevel * 6,
    itemRewardId: null,
    yieldsExhibitId: `exhibit_${spec.id}`,
    spawnCombatArchetypes: [],
    outcomeText: br.outcomeSummaryZh,
  }));

  return new QuestChainGraphBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    regionId: spec.regionId || 'morningstar_trade_road',
    factionId: spec.factionId || 'c2_qf_faction_wayfarer_cartographer_guild',
    recommendedLevel: spec.encounterTemplate.minPartyLevel,
    prerequisiteFlags: [],
    linkedQuestIds: [],
    yieldsExhibitIds: [`exhibit_${spec.id}`],
    startStageId: stageId,
    stages: [
      {
        id: stageId,
        title: spec.name,
        settlementId: spec.regionId || 'morningstar_trade_road',
        worldPos: spec.worldPos || { x: 18, z: -14 },
        npcSpeaker: spec.npcSpeaker || '路旁当事人',
        propKind: spec.blueprintKey,
        sceneText: spec.lore,
        choices,
      },
      {
        id: followupId,
        title: `${spec.name}收尾`,
        settlementId: spec.regionId || 'morningstar_trade_road',
        worldPos: spec.worldPos || { x: 20, z: -12 },
        npcSpeaker: spec.npcSpeaker || '路旁当事人',
        propKind: spec.blueprintKey,
        sceneText: '现场风波暂告段落，旅队清点所得并决定后续去向。',
        choices: [
          {
            id: `${spec.id}_end_report`,
            label: '记下路况报备邻近驿站领取赏银',
            skill: 'WIS',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [`${spec.id}_reported`],
            factionDeltas: {},
            xpReward: 50,
            goldReward: 18,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '驿站录事核验印记后爽快结清了路况赏钱。',
          },
          {
            id: `${spec.id}_end_depart`,
            label: '收好现场所得低调赶路',
            skill: 'DEX',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [`${spec.id}_quiet_exit`],
            factionDeltas: {},
            xpReward: 45,
            goldReward: 12,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '队伍趁天色未暗悄然重返主道，不留多余痕迹。',
          },
        ],
      },
    ],
  });
}

function buildEncounterFactionInstance(spec) {
  return new FactionTerritoryBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    bannerColorHex: spec.palette.layer1WaxHex,
    capitalSettlementId: spec.regionId || 'anchor_mill_gorge',
    controlledSettlementIds: [spec.regionId || 'anchor_mill_gorge'],
    territoryCenters: [spec.territoryCenter || { x: 52, z: -34, radius: 48 }],
    initialStanding: 8,
    allies: [],
    rivals: [],
    patrolRoutes: [
      {
        id: `${spec.id}_patrol`,
        label: `${spec.name}巡哨线`,
        waypoints: [
          { x: 44, z: -30 },
          { x: 60, z: -38 },
        ],
        archetype: 'roadside_watch_band',
        unitCount: 3,
      },
    ],
    rankRewards: [
      { standingThreshold: 25, rewardId: `${spec.id}_pass_token`, titleZh: '通行木牌' },
      { standingThreshold: 50, rewardId: `${spec.id}_supply_discount`, titleZh: '路哨补给优待' },
    ],
    philosophy: spec.lore,
  });
}

function buildEncounterSagaInstance(spec) {
  return new InterconnectedSagaThreadNodeBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    sagaArcId: spec.sagaArcId || 'saga_roadside_rumor_threads',
    chapterOrder: spec.chapterOrder || 1,
    anchorMedium: 'overworld_event',
    regionOrStratumId: spec.regionId || 'morningstar_trade_road',
    actorOrObjectId: spec.id,
    echoPrerequisites: {
      requiredFlags: [],
      forbiddenFlags: [],
      requiredPriorNodeIds: [],
      anyOfNodeIds: [],
      requiredExhibitIds: [],
      requiredAppraisedRelicIds: [],
      requiredDishTastedIds: [],
      minEchoResonanceScore: 0,
    },
    worldEchoMutations: {
      setFlags: { [`${spec.id}_echo_heard`]: true },
      clearFlags: [],
      factionStandingDeltas: {},
      settlementProsperityDeltas: {},
      unlockLabyrinthShortcuts: [],
      spawnEchoEncounters: [],
      yieldsExhibitId: `exhibit_${spec.id}`,
      rumorBroadcastZh: spec.rumorBroadcastZh || spec.lore,
      echoResonanceGain: 1,
    },
    clueCrossReferences: [
      {
        targetNodeId: 'c5_qf_saga_weathered_crossroads_oath_stele',
        targetMedium: 'overworld_event',
        targetLocationZh: '古驿道分岔界碑',
        connectionSummaryZh: '路旁见闻与旧驿道界碑刻痕相互印证。',
        deductionExhibitId: `exhibit_${spec.id}`,
      },
    ],
  });
}

function buildEncounterRelicInstance(spec) {
  return new IsekaiRelicAndGuildArtifactBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    artifactCategory: spec.artifactCategory || 'unidentified_relic',
    requiredGuildPlateRank: spec.requiredGuildPlateRank || 'D',
    appraisalDifficultyDc: spec.appraisalDifficultyDc || 14,
    requiresTrueSightEye: false,
    unidentifiedMask: {
      maskedNameZh: `沾泥的${spec.name}`,
      maskedLoreZh: spec.lore,
      apparentRarity: 'uncommon',
      disguisedStats: { weightKg: 2.8, buyPriceGp: 80, sellPriceGp: 48 },
      suspiciousAuraHintZh: '近看可见器物接缝处留有清晰的匠造暗记与微光。',
    },
    revealedTrueState: {
      trueNameZh: spec.name,
      trueLoreZh: spec.lore,
      alignmentAspect: 'blessed',
      trueRarity: 'rare',
      trueStats: {
        weightKg: 2.6,
        buyPriceGp: spec.buyPriceGp || 160,
        sellPriceGp: spec.sellPriceGp || 110,
        maxEffectiveAc: 22,
        saveDc: 15,
      },
      passivePowers: [spec.passivePowerZh || '持此物证可在沿途行会分舵换取悬赏赏银与路引便利'],
      cursePenalty: null,
      curseRemovalRitualId: null,
      dimensionalCarryBonusKg: 0,
      spatialSlotBonus: 0,
      otherworldInscriptionZh: spec.inscriptionZh || '官道巡检司核验暗记',
    },
  });
}

const RAW_PROP_ENCOUNTER_SPECS = Object.freeze([
  // 01. 抛锚商车
  {
    id: 'c6_enc_broken_axle_wagon',
    name: '抛锚商车',
    nameEn: 'Broken-Axle Merchant Wagon',
    lore: '泥泞驿道上横着一辆断了后轴的杂货木车，车夫急得满头大汗，正四处张望求路人搭把手垫车修轴。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'broken_axle_wagon',
    regionId: 'morningstar_trade_road',
    npcSpeaker: '行商老周',
    tags: ['random_encounter', 'roadside_prop', 'merchant_cart', 'repair'],
    palette: {
      layer0PrimaryHex: 0x704e34,
      layer0SecondaryHex: 0x5c574f,
      layer0TrimHex: 0x452e1d,
      layer0MossHex: 0x4e6b40,
      layer1PrimaryHex: 0xd8c6a3,
      layer1SecondaryHex: 0x9b7a4a,
      layer1WaxHex: 0xb8292f,
      layer1DetailHex: 0xa6afb8,
    },
    buildPolymorphicInstance: buildEncounterQuestInstance,
    encounterTemplate: {
      encounterType: 'roadside_assistance',
      biomeTags: ['farmland_road', 'highland_meadow'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 3,
      triggerWeight: 18,
      branches: [
        {
          branchId: 'lift_and_wedge',
          labelZh: '合力扛起车尾塞入垫木换备轴',
          checkAbility: 'STR',
          dc: 13,
          outcomeSummaryZh: '几人呐喊发力稳住车厢，车夫顺利换上硬木备轴并奉上干粮谢礼。',
          rewardTags: ['gold_small', 'merchant_discount', 'rations'],
        },
        {
          branchId: 'carpentry_splint',
          labelZh: '用铁箍与木楔巧手加固断轴',
          checkAbility: 'INT',
          dc: 12,
          outcomeSummaryZh: '铁箍咬合严丝合缝，比原装木轴还结实，车夫挑出两件精巧杂货相赠。',
          rewardTags: ['craft_parts', 'merchant_discount'],
        },
        {
          branchId: 'haggle_salvage_buyout',
          labelZh: '趁他赶不上集市低价盘下重货',
          checkAbility: 'CHA',
          dc: 14,
          outcomeSummaryZh: '车夫权衡误期罚金后咬牙半价让出一箱盐布，减轻车重慢行回镇。',
          rewardTags: ['trade_goods_bundle', 'bargain_profit'],
        },
      ],
    },
  },

  // 02. 翻车酒桶阵
  {
    id: 'c6_enc_spilled_ale_barrels',
    name: '翻车酒桶阵',
    nameEn: 'Overturned Ale Barrel Pile',
    lore: '下坡弯道滚满撞裂的麦酒木桶，浓郁酒香引来林间野兽窥伺，押车伙计正拎着木槌拼命抢堵漏口。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'broken_axle_wagon',
    regionId: 'copperanvil_foothill_pass',
    npcSpeaker: '酿酒坊押运员葛伦',
    tags: ['random_encounter', 'roadside_prop', 'ale_convoy', 'beast_lure'],
    palette: {
      layer0PrimaryHex: 0x7d532d,
      layer0SecondaryHex: 0x676d75,
      layer0TrimHex: 0x3f2917,
      layer0MossHex: 0x557046,
      layer1PrimaryHex: 0xc99c5e,
      layer1SecondaryHex: 0x856037,
      layer1WaxHex: 0xc73828,
      layer1DetailHex: 0xc5ced6,
    },
    buildPolymorphicInstance: buildEncounterQuestInstance,
    encounterTemplate: {
      encounterType: 'convoy_hazard',
      biomeTags: ['foothill_road', 'pine_forest'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 4,
      triggerWeight: 15,
      branches: [
        {
          branchId: 'plug_and_stack',
          labelZh: '眼疾手快敲入木塞扶正完好酒桶',
          checkAbility: 'DEX',
          dc: 13,
          outcomeSummaryZh: '保住了大半车陈年黑麦酒，伙计当场开了一小桶请你痛饮并付搬运费。',
          rewardTags: ['gold_small', 'stout_ale_buff'],
        },
        {
          branchId: 'drive_off_scavengers',
          labelZh: '举火把亮兵刃驱散闻香凑近的野猪',
          checkAbility: 'STR',
          dc: 14,
          outcomeSummaryZh: '受惊的野猪群窜回灌木林，酒坊伙计感激不尽，赠予铜砧酒馆酒票。',
          rewardTags: ['tavern_voucher', 'combat_xp'],
        },
        {
          branchId: 'fill_waterskins_free',
          labelZh: '拿空水囊接满漏出的麦酒再搭把手',
          checkAbility: 'WIS',
          dc: 11,
          outcomeSummaryZh: '既没浪费淌地的佳酿，又帮伙计腾空了破桶装车，双方各得实惠。',
          rewardTags: ['ale_flasks', 'camp_morale'],
        },
      ],
    },
  },

  // 03. 清剿兽巢
  {
    id: 'c6_enc_clear_beast_den',
    name: '清剿兽巢',
    nameEn: 'Beast Den Bounty Stake',
    lore: '林口木桩钉着猎户行会的加急悬赏木牌，一箭贯穿兽皮样本，重金征募好手清理昨夜袭畜的岩穴兽窝。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'arrow_bounty_stake',
    regionId: 'ironthorn_timber_edge',
    npcSpeaker: '巡林猎户头领',
    tags: ['random_encounter', 'bounty_stake', 'monster_hunt', 'guild_commission'],
    palette: {
      layer0PrimaryHex: 0x61432c,
      layer0SecondaryHex: 0x6b7078,
      layer0TrimHex: 0x3b2819,
      layer0MossHex: 0x436339,
      layer1PrimaryHex: 0xefe2c4,
      layer1SecondaryHex: 0x998770,
      layer1WaxHex: 0xc42424,
      layer1DetailHex: 0xd9e1e8,
    },
    buildPolymorphicInstance: buildEncounterQuestInstance,
    encounterTemplate: {
      encounterType: 'bounty_hunt',
      biomeTags: ['forest_edge', 'rocky_crag'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 5,
      triggerWeight: 17,
      branches: [
        {
          branchId: 'smoke_out_den',
          labelZh: '收集湿松枝堵住上风口熏出恶兽',
          checkAbility: 'WIS',
          dc: 13,
          outcomeSummaryZh: '浓烟逼得穴中恶兽呛咳窜出，队伍以逸待劳轻松摘下赏牌换取赏银。',
          rewardTags: ['bounty_gold', 'intact_pelt'],
        },
        {
          branchId: 'frontal_spear_charge',
          labelZh: '揭下木牌提刃直闯岩穴速战速决',
          checkAbility: 'STR',
          dc: 15,
          outcomeSummaryZh: '一番硬仗斩获头兽尖牙，还在巢底翻出遇袭行商遗落的钱袋。',
          rewardTags: ['bounty_gold', 'beast_fang', 'coin_pouch'],
        },
        {
          branchId: 'set_snare_ambush',
          labelZh: '借兽径足迹布下铁夹与绊索诱捕',
          checkAbility: 'DEX',
          dc: 14,
          outcomeSummaryZh: '铁夹精准锁住头兽后腿，毫发无损完成清剿并保住上品皮毛。',
          rewardTags: ['bounty_gold', 'prime_hide'],
        },
      ],
    },
  },

  // 04. 断桥税卡
  {
    id: 'c6_enc_bridge_toll_post',
    name: '断桥税卡',
    nameEn: 'Broken Bridge Toll Post',
    lore: '石桥坍了半边，几名自称护路团的披甲汉子支起木栅拦路收修桥铜钱，过往挑夫聚在滩头敢怒不敢言。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    blueprintKey: 'arrow_bounty_stake',
    regionId: 'greyharbor_river_ford',
    territoryCenter: { x: 64, z: -22, radius: 44 },
    tags: ['random_encounter', 'roadblock', 'toll_guard', 'river_crossing'],
    palette: {
      layer0PrimaryHex: 0x574536,
      layer0SecondaryHex: 0x7a8087,
      layer0TrimHex: 0x362a20,
      layer0MossHex: 0x4b6b4b,
      layer1PrimaryHex: 0xe6d8b8,
      layer1SecondaryHex: 0x7c8691,
      layer1WaxHex: 0xa83228,
      layer1DetailHex: 0xe0b956,
    },
    buildPolymorphicInstance: buildEncounterFactionInstance,
    encounterTemplate: {
      encounterType: 'roadblock_negotiation',
      biomeTags: ['river_crossing', 'lowland_road'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 4,
      triggerWeight: 14,
      branches: [
        {
          branchId: 'inspect_official_seal',
          labelZh: '查验税牌印信当众拆穿私设关卡',
          checkAbility: 'INT',
          dc: 14,
          outcomeSummaryZh: '领头汉子见你识得州府真印心虚撤栅，挑夫们欢呼着凑钱谢你解围。',
          rewardTags: ['free_passage', 'porter_gift'],
        },
        {
          branchId: 'intimidate_brigands',
          labelZh: '亮出兵刃震慑守卡恶汉迫其让路',
          checkAbility: 'STR',
          dc: 15,
          outcomeSummaryZh: '几名散兵掂量轻重后灰溜溜退开，还丢下半袋刚收刮的过桥铜钱。',
          rewardTags: ['confiscated_toll_coins', 'free_passage'],
        },
        {
          branchId: 'scout_shallow_ford',
          labelZh: '带挑夫从下游鹅卵石浅滩涉水绕行',
          checkAbility: 'WIS',
          dc: 12,
          outcomeSummaryZh: '顺利踏出一条安全涉水线，分文未花便过了河，还在浅滩拾到河蚌。',
          rewardTags: ['shortcut_unlocked', 'river_shell'],
        },
      ],
    },
  },

  // 05. 走私营地
  {
    id: 'c6_enc_smuggler_camp',
    name: '走私营地',
    nameEn: 'Reedbank Smuggler Stash',
    lore: '芦苇滩背风处堆着盖油布的暗记木箱，两名守夜私贩正就着遮光风灯分拣未完税的私盐与铜锭。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    blueprintKey: 'smuggler_marked_crate',
    regionId: 'greyharbor_reed_shallows',
    territoryCenter: { x: -46, z: 72, radius: 42 },
    tags: ['random_encounter', 'smuggler', 'contraband', 'coastal_marsh'],
    palette: {
      layer0PrimaryHex: 0x5c4632,
      layer0SecondaryHex: 0x626a70,
      layer0TrimHex: 0x382a1e,
      layer0MossHex: 0x426149,
      layer1PrimaryHex: 0x455866,
      layer1SecondaryHex: 0x8b959e,
      layer1WaxHex: 0xd14b28,
      layer1DetailHex: 0xd9e3eb,
    },
    buildPolymorphicInstance: buildEncounterFactionInstance,
    encounterTemplate: {
      encounterType: 'contraband_discovery',
      biomeTags: ['coastal_marsh', 'riverbank'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 5,
      triggerWeight: 13,
      branches: [
        {
          branchId: 'flash_blackmarket_cant',
          labelZh: '对上黑市切口用现银挑买便宜私货',
          checkAbility: 'CHA',
          dc: 14,
          outcomeSummaryZh: '私贩把你当成熟客，按市价六折卖出一批精炼铜锭与海盐。',
          rewardTags: ['cheap_ingots', 'contraband_salt'],
        },
        {
          branchId: 'ambush_and_seize',
          labelZh: '趁夜突袭夺下违禁货箱送官领赏',
          checkAbility: 'DEX',
          dc: 15,
          outcomeSummaryZh: '两名私贩弃箱跳水逃走，巡河税吏按查获货值发给丰厚缉私赏银。',
          rewardTags: ['customs_bounty_gold', 'guard_commendation'],
        },
        {
          branchId: 'memorize_route_report',
          labelZh: '暗记船印与藏货点回港报信领线人费',
          checkAbility: 'WIS',
          dc: 12,
          outcomeSummaryZh: '不冒交手风险便拿到港务司线人赏钱，水路商船通行更稳妥。',
          rewardTags: ['informant_coin', 'harbor_permit_favor'],
        },
      ],
    },
  },

  // 06. 失窃税箱 (relic)
  {
    id: 'c6_enc_stolen_tax_chest',
    name: '失窃税箱',
    nameEn: 'Pried Tax Silver Strongbox',
    lore: '灌木丛里半掩着一只被撬弯铁箍的官府税银木箱，铅封尚存余温，泥地上留着两串仓皇分逃的深浅脚印。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    blueprintKey: 'smuggler_marked_crate',
    requiredGuildPlateRank: 'D',
    appraisalDifficultyDc: 14,
    buyPriceGp: 180,
    sellPriceGp: 120,
    inscriptionZh: '晨星度支司秋税铅封字号',
    tags: ['random_encounter', 'relic_exhibit', 'stolen_tax', 'tracking'],
    palette: {
      layer0PrimaryHex: 0x69472e,
      layer0SecondaryHex: 0x6e737b,
      layer0TrimHex: 0x3b2718,
      layer0MossHex: 0x48693e,
      layer1PrimaryHex: 0x7d342d,
      layer1SecondaryHex: 0x9aa4ad,
      layer1WaxHex: 0xc92228,
      layer1DetailHex: 0xe6edf2,
    },
    buildPolymorphicInstance: buildEncounterRelicInstance,
    encounterTemplate: {
      encounterType: 'crime_scene_exhibit',
      biomeTags: ['scrub_woodland', 'trade_road'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 6,
      triggerWeight: 12,
      branches: [
        {
          branchId: 'track_heavy_footprints',
          labelZh: '循着吃重深脚印追截携银窃贼',
          checkAbility: 'WIS',
          dc: 14,
          outcomeSummaryZh: '在干涸沟底截住气喘吁吁的盗贼，夺回原封税银锭可交官领赏。',
          rewardTags: ['recovered_tax_reward', 'guild_exhibit'],
        },
        {
          branchId: 'pry_false_lining',
          labelZh: '摸索箱底夹层起出窃贼漏掉的银票',
          checkAbility: 'INT',
          dc: 13,
          outcomeSummaryZh: '笨贼只抢了表层碎银，夹层里的官银汇票与账册完好落入你手。',
          rewardTags: ['hidden_banknote', 'tax_ledger_clue'],
        },
        {
          branchId: 'seal_and_escort_box',
          labelZh: '原样捆好空箱与铅封送交最近巡检司',
          checkAbility: 'CON',
          dc: 11,
          outcomeSummaryZh: '巡检司凭铅封编号锁定内鬼，当场发给诚实拾遗赏金与通关文书。',
          rewardTags: ['honest_finder_gold', 'road_pass'],
        },
      ],
    },
  },

  // 07. 诗人篝火
  {
    id: 'c6_enc_bard_campfire',
    name: '诗人篝火',
    nameEn: 'Wandering Bard Campfire',
    lore: '岔路石圈篝火上架着滚沸铜壶，歇脚的游吟乐师拨弄鲁特琴弦，愿用远方秘闻换一顿热汤或几枚铜币。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    blueprintKey: 'campfire_lute_stand',
    regionId: 'emerald_bough_crossroads',
    sagaArcId: 'saga_roadside_rumor_threads',
    chapterOrder: 1,
    tags: ['random_encounter', 'campfire', 'bard_rumor', 'rest_spot'],
    palette: {
      layer0PrimaryHex: 0x6e4b30,
      layer0SecondaryHex: 0x686e75,
      layer0TrimHex: 0x4d5259,
      layer0MossHex: 0x4e7044,
      layer1PrimaryHex: 0xc28546,
      layer1SecondaryHex: 0xd1a45a,
      layer1WaxHex: 0xe35622,
      layer1DetailHex: 0xffc857,
    },
    buildPolymorphicInstance: buildEncounterSagaInstance,
    encounterTemplate: {
      encounterType: 'campfire_social',
      biomeTags: ['meadow_crossroads', 'woodland_clearing'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 3,
      triggerWeight: 19,
      branches: [
        {
          branchId: 'share_hot_stew',
          labelZh: '添柴分一碗热肉汤请他细说附近秘闻',
          checkAbility: 'CHA',
          dc: 11,
          outcomeSummaryZh: '乐师吃饱喝足后标出附近一处隐秘遗迹小径，全队精神焕发。',
          rewardTags: ['map_rumor_marker', 'well_rested_buff'],
        },
        {
          branchId: 'duet_harmony_tune',
          labelZh: '拍节合唱一曲老民谣切磋音律',
          checkAbility: 'DEX',
          dc: 13,
          outcomeSummaryZh: '琴声引来同宿商队喝彩打赏，乐师与你平分赏钱并赠曲谱残页。',
          rewardTags: ['tip_jar_coins', 'inspiration_buff'],
        },
        {
          branchId: 'verify_road_hazards',
          labelZh: '花三枚铜币打听前方山道匪情与天气',
          checkAbility: 'WIS',
          dc: 10,
          outcomeSummaryZh: '摸清前方塌方路段与巡逻换班时辰，省去半日冤枉路。',
          rewardTags: ['hazard_forewarning', 'travel_speed_boost'],
        },
      ],
    },
  },

  // 08. 赌骰行商
  {
    id: 'c6_enc_dice_peddler_mat',
    name: '赌骰行商',
    nameEn: 'Roadside Dice Peddler',
    lore: '树荫下铺着画满格子的旧毡布，精明货郎摇着骨骰吆喝猜点，摊边摆着几件来路成谜的稀罕杂货。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'campfire_lute_stand',
    regionId: 'steppe_caravan_halt',
    npcSpeaker: '骨骰货郎胡克',
    tags: ['random_encounter', 'gambling_peddler', 'curio_trade', 'roadside_prop'],
    palette: {
      layer0PrimaryHex: 0x78553a,
      layer0SecondaryHex: 0x7c7263,
      layer0TrimHex: 0x4a3524,
      layer0MossHex: 0x5d7343,
      layer1PrimaryHex: 0x9e3b33,
      layer1SecondaryHex: 0xd4af63,
      layer1WaxHex: 0xe06d2b,
      layer1DetailHex: 0xf5ebd6,
    },
    buildPolymorphicInstance: buildEncounterQuestInstance,
    encounterTemplate: {
      encounterType: 'merchant_wager',
      biomeTags: ['steppe_track', 'market_outskirt'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 3,
      triggerWeight: 15,
      branches: [
        {
          branchId: 'spot_weighted_dice',
          labelZh: '听声辨出灌铅骨骰暗中迫他亮真货',
          checkAbility: 'WIS',
          dc: 14,
          outcomeSummaryZh: '货郎额头冒汗赶紧收起假骰，乖乖按成本价捧出压箱底的奇珍。',
          rewardTags: ['rare_curio_discount', 'honest_roll'],
        },
        {
          branchId: 'sleight_counter_wager',
          labelZh: '押上十枚银币凭手法堂堂正正赢彩头',
          checkAbility: 'DEX',
          dc: 14,
          outcomeSummaryZh: '三颗骨骰稳稳停出豹子点，你笑着卷走桌面彩金与精致护符。',
          rewardTags: ['wager_jackpot_gold', 'trinket_prize'],
        },
        {
          branchId: 'cash_buy_no_gamble',
          labelZh: '不碰骰碗只挑实用绳钩火绒付现钱',
          checkAbility: 'INT',
          dc: 10,
          outcomeSummaryZh: '避开赌局陷阱，用公道价补齐了耐用的探险消耗品。',
          rewardTags: ['camping_kit', 'torch_bundle'],
        },
      ],
    },
  },

  // 09. 流浪铁匠
  {
    id: 'c6_enc_wandering_smith',
    name: '流浪铁匠',
    nameEn: 'Wandering Roadside Blacksmith',
    lore: '独臂老铁匠在路边支起矮墩铁砧与手摇炭炉，正敲打烧红的蹄铁，可替旅人应急修补卷刃兵甲。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'portable_anvil_forge',
    regionId: 'copperanvil_trade_pike',
    npcSpeaker: '独臂铁匠巴尔德',
    tags: ['random_encounter', 'field_smith', 'gear_temper', 'roadside_prop'],
    palette: {
      layer0PrimaryHex: 0x63462f,
      layer0SecondaryHex: 0x585e66,
      layer0TrimHex: 0x3b2d23,
      layer0MossHex: 0x4c6642,
      layer1PrimaryHex: 0x8c6239,
      layer1SecondaryHex: 0x737b84,
      layer1WaxHex: 0xe8531e,
      layer1DetailHex: 0xbac3cc,
    },
    buildPolymorphicInstance: buildEncounterQuestInstance,
    encounterTemplate: {
      encounterType: 'artisan_service',
      biomeTags: ['mountain_pass', 'farmland_road'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 4,
      triggerWeight: 16,
      branches: [
        {
          branchId: 'pump_bellows_for_temper',
          labelZh: '替他拉风箱控火换一次兵刃免费淬火',
          checkAbility: 'CON',
          dc: 12,
          outcomeSummaryZh: '炉火青白均匀，老铁匠单锤定音替你磨亮主武器锋刃。',
          rewardTags: ['weapon_honed_buff', 'durability_restored'],
        },
        {
          branchId: 'trade_scrap_ore',
          labelZh: '掏出战利废铁与矿石请他改锻护甲片',
          checkAbility: 'INT',
          dc: 13,
          outcomeSummaryZh: '废铁回炉化作严实的铆接护肩衬片，还多出几枚备用破甲簇。',
          rewardTags: ['armor_patch_kit', 'bodkin_arrows'],
        },
        {
          branchId: 'pay_full_repair_fee',
          labelZh: '爽快付足工钱请他全面检修全队披挂',
          checkAbility: 'CHA',
          dc: 10,
          outcomeSummaryZh: '老铁匠细致紧固每一处搭扣，并指点前路哪座矿镇收精铁价最高。',
          rewardTags: ['full_gear_service', 'ore_market_tip'],
        },
      ],
    },
  },

  // 10. 河滩淘金客
  {
    id: 'c6_enc_river_gold_pan',
    name: '河滩淘金客',
    nameEn: 'Shingle-Bank Gold Panners',
    lore: '浅滩碎石间蹲着两名卷裤腿的淘砂客，铁筛里偶见金星闪烁，两人却因分界木桩快要动起铁锹。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'portable_anvil_forge',
    regionId: 'morningstar_gorge_shallows',
    npcSpeaker: '淘金老汉莫里',
    tags: ['random_encounter', 'river_gold', 'dispute_mediation', 'prospecting'],
    palette: {
      layer0PrimaryHex: 0x6e5842,
      layer0SecondaryHex: 0x6b7780,
      layer0TrimHex: 0x4a3b2c,
      layer0MossHex: 0x456e4d,
      layer1PrimaryHex: 0x99794d,
      layer1SecondaryHex: 0x7e8a94,
      layer1WaxHex: 0xd49b2a,
      layer1DetailHex: 0xf2cd5c,
    },
    buildPolymorphicInstance: buildEncounterQuestInstance,
    encounterTemplate: {
      encounterType: 'resource_dispute',
      biomeTags: ['riverbank', 'gorge_shallows'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 4,
      triggerWeight: 14,
      branches: [
        {
          branchId: 'mediate_claim_stakes',
          labelZh: '按河道弯流公平重钉界桩化解争执',
          checkAbility: 'CHA',
          dc: 13,
          outcomeSummaryZh: '两人心服口服放下铁锹，各撮了一小撮金砂塞进你掌心作公证礼。',
          rewardTags: ['gold_dust_pouch', 'peaceful_resolution'],
        },
        {
          branchId: 'read_upstream_vein',
          labelZh: '察看鹅卵石比重指点上游富砂回水湾',
          checkAbility: 'INT',
          dc: 14,
          outcomeSummaryZh: '新砂窝一筛便出豆大狗头金，两人欢天喜地分你一块原金粒。',
          rewardTags: ['raw_gold_nugget', 'prospector_map'],
        },
        {
          branchId: 'rent_pan_and_sift',
          labelZh: '付两枚铜钱借铁筛亲自下水淘半个时辰',
          checkAbility: 'CON',
          dc: 12,
          outcomeSummaryZh: '冰凉河水泡得脚踝发麻，但筛底稳稳攒出一小包亮闪闪的金砂。',
          rewardTags: ['gold_dust_pouch', 'river_quartz'],
        },
      ],
    },
  },

  // 11. 灾潮裂隙
  {
    id: 'c6_enc_blight_fissure',
    name: '灾潮裂隙',
    nameEn: 'Blight Amethyst Fissure',
    lore: '焦黑土坡裂开一道冒着紫晶寒气的地缝，草木成片枯卷，若不趁早封堵恐会引出躁动的裂隙魔物。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'amethyst_blight_fissure',
    regionId: 'ironthorn_scarred_ridge',
    npcSpeaker: '巡境守望哨兵',
    tags: ['random_encounter', 'blight_rift', 'hazard_seal', 'crystal_harvest'],
    palette: {
      layer0PrimaryHex: 0x3b353f,
      layer0SecondaryHex: 0x4f4b54,
      layer0TrimHex: 0x262129,
      layer0MossHex: 0x595e43,
      layer1PrimaryHex: 0x8c42b8,
      layer1SecondaryHex: 0x682d91,
      layer1WaxHex: 0xd9386a,
      layer1DetailHex: 0xd699ff,
    },
    buildPolymorphicInstance: buildEncounterQuestInstance,
    encounterTemplate: {
      encounterType: 'planar_hazard',
      biomeTags: ['blighted_ridge', 'highland_barrens'],
      minPartyLevel: 3,
      repeatable: true,
      cooldownDays: 5,
      triggerWeight: 13,
      branches: [
        {
          branchId: 'inscribe_warding_seal',
          labelZh: '以石灰与秘银粉勾画抑魔封口阵',
          checkAbility: 'INT',
          dc: 15,
          outcomeSummaryZh: '紫雾随阵纹闭合迅速消散，裂缝边缘凝出两枚纯净紫晶簇。',
          rewardTags: ['purified_amethyst', 'guild_hazard_bounty'],
        },
        {
          branchId: 'shatter_core_spire',
          labelZh: '屏息突入寒雾重锤砸断主晶簇根部',
          checkAbility: 'STR',
          dc: 15,
          outcomeSummaryZh: '晶簇崩碎切断魔素涌流，虽受少许寒气侵体却收获大块魔晶核。',
          rewardTags: ['raw_blight_core', 'combat_xp'],
        },
        {
          branchId: 'plant_warning_beacon',
          labelZh: '立起红布警示桩赶赴最近守军哨所报信',
          checkAbility: 'CON',
          dc: 12,
          outcomeSummaryZh: '边防法师队及时赶到接手封印，按军规发给斥候通报赏银。',
          rewardTags: ['scout_stipend_gold', 'garrison_commendation'],
        },
      ],
    },
  },

  // 12. 落雷焦树 (relic)
  {
    id: 'c6_enc_lightning_charred_tree',
    name: '落雷焦树',
    nameEn: 'Thunder-Struck Fulminite Trunk',
    lore: '昨夜暴雷劈开山脊老橡树，焦黑树心嵌着一团嗡鸣跳动的琥珀雷髓，周围空气令发丝微微竖起。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    blueprintKey: 'amethyst_blight_fissure',
    artifactCategory: 'monster_magic_core',
    requiredGuildPlateRank: 'C',
    appraisalDifficultyDc: 15,
    buyPriceGp: 240,
    sellPriceGp: 168,
    inscriptionZh: '天然天雷淬炼琥珀髓晶',
    tags: ['random_encounter', 'relic_curio', 'lightning_resin', 'natural_phenomenon'],
    palette: {
      layer0PrimaryHex: 0x2e2824,
      layer0SecondaryHex: 0x524c46,
      layer0TrimHex: 0x1c1815,
      layer0MossHex: 0x4b633c,
      layer1PrimaryHex: 0xd99b26,
      layer1SecondaryHex: 0x5bb8e6,
      layer1WaxHex: 0xe66a1f,
      layer1DetailHex: 0x9ee8ff,
    },
    buildPolymorphicInstance: buildEncounterRelicInstance,
    encounterTemplate: {
      encounterType: 'natural_curio_harvest',
      biomeTags: ['windswept_ridge', 'oak_highland'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 6,
      triggerWeight: 11,
      branches: [
        {
          branchId: 'insulated_tongs_extract',
          labelZh: '裹紧干皮手套用木夹稳稳取出雷髓',
          checkAbility: 'DEX',
          dc: 14,
          outcomeSummaryZh: '雷髓毫发无损落入木匣，是铁匠与炼金师争相收购的上等媒材。',
          rewardTags: ['intact_fulminite_amber', 'alchemy_reagent'],
        },
        {
          branchId: 'ground_charge_first',
          labelZh: '先插铁钎导走余电再劈开焦木取芯',
          checkAbility: 'INT',
          dc: 13,
          outcomeSummaryZh: '电弧顺铁钎入土炸开轻响，安全取到温润雷击木芯与碎琥珀。',
          rewardTags: ['thunderstruck_heartwood', 'amber_shards'],
        },
        {
          branchId: 'endure_shock_grab',
          labelZh: '硬扛麻痹电弧一把抓出最亮的核心',
          checkAbility: 'CON',
          dc: 15,
          outcomeSummaryZh: '掌心被电得发黑发麻，但抢在雷力散尽前夺得满蓄能的雷晶核。',
          rewardTags: ['charged_storm_core'],
        },
      ],
    },
  },

  // 13. 塌方矿洞
  {
    id: 'c6_enc_collapsed_mine',
    name: '塌方矿洞',
    nameEn: 'Collapsed Adit Shoring',
    lore: '山脚废矿坑口被落石堵死，歪斜松木顶梁下露出一盏尚亮的黄铜矿灯，石缝内隐约传来敲击求救声。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'collapsed_mine_shoring',
    regionId: 'copperanvil_outer_seams',
    npcSpeaker: '受困采矿工托尔芬',
    tags: ['random_encounter', 'mine_rescue', 'cave_in', 'roadside_prop'],
    palette: {
      layer0PrimaryHex: 0x6b4b32,
      layer0SecondaryHex: 0x636870,
      layer0TrimHex: 0x473221,
      layer0MossHex: 0x4b6344,
      layer1PrimaryHex: 0x8f99a3,
      layer1SecondaryHex: 0xb8893d,
      layer1WaxHex: 0xc92a2a,
      layer1DetailHex: 0xffcf66,
    },
    buildPolymorphicInstance: buildEncounterQuestInstance,
    encounterTemplate: {
      encounterType: 'rescue_excavation',
      biomeTags: ['mountain_foothill', 'quarry_road'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 5,
      triggerWeight: 13,
      branches: [
        {
          branchId: 'shore_beam_before_dig',
          labelZh: '先立圆木顶住危梁再逐块搬开碎石',
          checkAbility: 'INT',
          dc: 13,
          outcomeSummaryZh: '稳稳扒开逃生口救出老矿工，对方把怀里新采的富银矿块分你一半。',
          rewardTags: ['silver_ore_chunk', 'miner_gratitude'],
        },
        {
          branchId: 'heave_key_boulder',
          labelZh: '趁余震未起全力撬开卡门巨石抢人',
          checkAbility: 'STR',
          dc: 15,
          outcomeSummaryZh: '巨石轰然滚落坡下，赶在二次落石前把受困矿工连人带工具拖出。',
          rewardTags: ['silver_ore_chunk', 'brass_miner_lamp'],
        },
        {
          branchId: 'pass_air_tube_and_fetch_crew',
          labelZh: '塞入芦苇通气管安抚伤员并叫矿队驰援',
          checkAbility: 'WIS',
          dc: 12,
          outcomeSummaryZh: '邻坑矿队带着绞盘赶来救出同伴，工头当场结算救援赏银。',
          rewardTags: ['rescue_stipend_gold', 'quarry_pass'],
        },
      ],
    },
  },

  // 14. 古井异响
  {
    id: 'c6_enc_old_well_rumble',
    fluidContainers: Object.freeze([
      Object.freeze({
        id: 'fc_ancient_well_rumble_shaft',
        kind: 'village_stone_well',
        closedShell: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 1200,
        allowedKinds: Object.freeze(['water']),
      }),
    ]),
    name: '古井异响',
    nameEn: 'Rumbling Mossy Village Well',
    lore: '荒村石井口架着腐朽辘轳，井底每隔片刻便传来铁链刮擦砖壁的闷响，井沿还丢着半截新断麻绳。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    blueprintKey: 'collapsed_mine_shoring',
    regionId: 'mistfen_abandoned_hamlet',
    sagaArcId: 'saga_roadside_rumor_threads',
    chapterOrder: 2,
    tags: ['random_encounter', 'old_well', 'underground_clue', 'mystery'],
    palette: {
      layer0PrimaryHex: 0x544335,
      layer0SecondaryHex: 0x5c6663,
      layer0TrimHex: 0x382e25,
      layer0MossHex: 0x3e6947,
      layer1PrimaryHex: 0x8b9491,
      layer1SecondaryHex: 0x9c7b49,
      layer1WaxHex: 0xa63a32,
      layer1DetailHex: 0x8be0c9,
    },
    buildPolymorphicInstance: buildEncounterSagaInstance,
    encounterTemplate: {
      encounterType: 'curiosity_delve',
      biomeTags: ['ruined_hamlet', 'mistfen_edge'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 5,
      triggerWeight: 12,
      branches: [
        {
          branchId: 'belay_down_well_shaft',
          labelZh: '栓牢登山绳顺井壁滑下去探个究竟',
          checkAbility: 'DEX',
          dc: 14,
          outcomeSummaryZh: '井底暗龛里救出摔伤腿的寻宝客，并平分龛内藏着的古铜钱罐。',
          rewardTags: ['ancient_coin_jar', 'treasure_hunter_tip'],
        },
        {
          branchId: 'lower_lantern_and_hook',
          labelZh: '系风灯探明井底再用铁锚钩钓起挂物',
          checkAbility: 'WIS',
          dc: 13,
          outcomeSummaryZh: '看清井底只是卡住铁桶的大水獭，顺手钩上一只泡水的密封铁匣。',
          rewardTags: ['sealed_iron_casket', 'safe_inspection'],
        },
        {
          branchId: 'winch_chain_upward',
          labelZh: '握紧旧辘轳硬把井下铁链绞上来',
          checkAbility: 'STR',
          dc: 14,
          outcomeSummaryZh: '铁链末端拴着昔日村民沉井避祸的锡封家产包，分量沉甸甸。',
          rewardTags: ['heirloom_pouch', 'silver_spoons'],
        },
      ],
    },
  },

  // 15. 废弃哨塔
  {
    id: 'c6_enc_abandoned_watchtower',
    name: '废弃哨塔',
    nameEn: 'Derelict Border Signal Post',
    lore: '旧边墙拐角的残破石桩上仍挂着褪色号旗，塔底灰烬未冷，似有流寇或私兵借此高点盯梢商道。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    blueprintKey: 'fog_guide_lantern_post',
    regionId: 'ironthorn_old_wall',
    territoryCenter: { x: 78, z: 46, radius: 50 },
    tags: ['random_encounter', 'watchpost', 'lookout_point', 'border_road'],
    palette: {
      layer0PrimaryHex: 0x696d75,
      layer0SecondaryHex: 0x52565e,
      layer0TrimHex: 0x453528,
      layer0MossHex: 0x4b6941,
      layer1PrimaryHex: 0x8f342e,
      layer1SecondaryHex: 0x8d969e,
      layer1WaxHex: 0xc23b2b,
      layer1DetailHex: 0xf0be59,
    },
    buildPolymorphicInstance: buildEncounterFactionInstance,
    encounterTemplate: {
      encounterType: 'tactical_outpost',
      biomeTags: ['border_highland', 'old_fortification'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 4,
      triggerWeight: 14,
      branches: [
        {
          branchId: 'sneak_up_stair_capture',
          labelZh: '贴盲区摸上石阶反制盯梢暗哨',
          checkAbility: 'DEX',
          dc: 14,
          outcomeSummaryZh: '一把按住正在记账的流寇哨探，搜出附近商队埋伏点草图。',
          rewardTags: ['ambush_map_intel', 'bandit_coin_belt'],
        },
        {
          branchId: 'climb_vantage_survey',
          labelZh: '确认无人后登高俯瞰四周地形捷径',
          checkAbility: 'WIS',
          dc: 11,
          outcomeSummaryZh: '将方圆十里沟壑与营火尽收眼底，还在石缝捡到旧军官望远单筒。',
          rewardTags: ['area_map_reveal', 'brass_monocular'],
        },
        {
          branchId: 'relight_patrol_signal',
          labelZh: '点燃塔顶狼烟铜盆召来正规巡境骑兵',
          checkAbility: 'INT',
          dc: 12,
          outcomeSummaryZh: '边防骑兵循烟赶来接管哨位，赠你军粮干肉并护送一段险路。',
          rewardTags: ['escort_protection', 'army_jerky_pack'],
        },
      ],
    },
  },

  // 16. 迷雾引路灯 (relic)
  {
    id: 'c6_enc_fog_guide_lantern',
    name: '迷雾引路灯',
    nameEn: 'Mistfen Wayfinder Lantern Post',
    lore: '浓雾沼泽边立着一根爬满青苔的指路石柱，铁钩风灯无需添油仍泛暖光，灯座刻着旧驿卒的暗号。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    blueprintKey: 'fog_guide_lantern_post',
    artifactCategory: 'otherworld_hero_keepsake',
    requiredGuildPlateRank: 'C',
    appraisalDifficultyDc: 15,
    buyPriceGp: 220,
    sellPriceGp: 150,
    inscriptionZh: '雾泽义渡驿卒守灯刻铭',
    tags: ['random_encounter', 'relic_lantern', 'mistfen_guide', 'waystone'],
    palette: {
      layer0PrimaryHex: 0x5c6964,
      layer0SecondaryHex: 0x48544f,
      layer0TrimHex: 0x363f3b,
      layer0MossHex: 0x3b704c,
      layer1PrimaryHex: 0x467a78,
      layer1SecondaryHex: 0xa3894c,
      layer1WaxHex: 0xc4432b,
      layer1DetailHex: 0x9ef5d8,
    },
    buildPolymorphicInstance: buildEncounterRelicInstance,
    encounterTemplate: {
      encounterType: 'waystone_puzzle',
      biomeTags: ['mistfen_marsh', 'foggy_causeway'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 5,
      triggerWeight: 13,
      branches: [
        {
          branchId: 'decipher_post_notches',
          labelZh: '按灯座驿卒刻痕转动风灯照出干爽栈道',
          checkAbility: 'INT',
          dc: 14,
          outcomeSummaryZh: '暖光穿透浓雾映出暗桩石路，栈道尽头石匣内藏着驱瘴药剂。',
          rewardTags: ['safe_marsh_shortcut', 'miasma_antidote'],
        },
        {
          branchId: 'clean_moss_refill_wick',
          labelZh: '刮净灯罩苔垢擦亮铜镜让光束传得更远',
          checkAbility: 'WIS',
          dc: 11,
          outcomeSummaryZh: '随后赶来的采药队借灯光脱险，领队赠你一束珍稀雾泽夜光蕈。',
          rewardTags: ['glowcap_mushrooms', 'herbalist_favor'],
        },
        {
          branchId: 'pry_hidden_plinth_cache',
          labelZh: '摸索石柱底座松动砖块取出旧驿卒遗物',
          checkAbility: 'DEX',
          dc: 13,
          outcomeSummaryZh: '暗格油布包里躺着一枚防潮铜罗盘与几枚旧朝银币。',
          rewardTags: ['marsh_brass_compass', 'old_silver_coins'],
        },
      ],
    },
  },
]);

export const PROP_ENCOUNTER_ENTRIES = Object.freeze(
  RAW_PROP_ENCOUNTER_SPECS.map((spec) => upgradeEncounterPart2Entry(upgradeEncounterPart1Entry(createEncounterPropOrRelicEntry(spec))))
);
