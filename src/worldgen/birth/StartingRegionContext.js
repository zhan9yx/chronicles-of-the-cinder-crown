/**
 * @file src/worldgen/birth/StartingRegionContext.js
 * Canonical JSON-serializable StartingRegionContext builder and validator for
 * multi-homeland campaign initialization (V20 Blueprint Section 3.4 & W6-B6).
 *
 * Consumed uniformly by SaveEnvelope.extensions.startingRegionContext, HUD welcome
 * banners, local markets, inn rest points, homestead plots, camera framing, and
 * companion spawn sockets.
 */

import { validateTextHygiene } from '../../contracts/validators.js';
import { BIRTH_MODES } from './HomelandRegistry.js';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteVec3(v) {
  return (
    isPlainObject(v) &&
    typeof v.x === 'number' &&
    Number.isFinite(v.x) &&
    typeof v.y === 'number' &&
    Number.isFinite(v.y) &&
    typeof v.z === 'number' &&
    Number.isFinite(v.z)
  );
}

/**
 * Constructs a pure JSON-safe `StartingRegionContext` object.
 */
export function createStartingRegionContext({
  homeland,
  birthMode,
  settlement,
  spawnWorldPos,
  facingYaw = 0,
  nearestDungeonGateId = null,
  raceDisplayZh = '旅人',
  originTitleZh = '旅人',
  acquaintance,
  startingOpportunities = [],
} = {}) {
  const homelandId = String(homeland?.homelandId || 'homeland_morningstar_capital');
  const homelandNameZh = String(homeland?.nameZh || '晨辉王都街坊');
  const polityId = String(homeland?.polityId || settlement?.polityId || 'polity_morningstar');
  const polityNameZh = String(homeland?.polityNameZh || '晨星王国');
  const cultureId = String(homeland?.cultureId || 'culture_morningstar_urban');
  const regionId = String(homeland?.regionId || `region_${settlement?.id || 'heartland'}`);
  const regionNameZh = String(homeland?.regionNameZh || '晨星腹地平原');

  const settlementId = String(settlement?.id || 'capital_morningstar_dawncrest');
  const settlementNameZh = String(settlement?.nameZh || homelandNameZh);
  const settlementTier = String(settlement?.tier || 'medium_town');
  const districtId = `${settlementId}_arrival_plaza`;

  const pos = {
    x: Number(Number(spawnWorldPos?.x ?? 248).toFixed(2)),
    y: Number(Number(spawnWorldPos?.y ?? 6.5).toFixed(2)),
    z: Number(Number(spawnWorldPos?.z ?? 424).toFixed(2)),
  };
  const yaw = Number(Number(facingYaw || 0).toFixed(4));

  const modeLabelZh =
    birthMode === 'random_anywhere'
      ? '随处落脚'
      : birthMode === 'custom_homeland'
        ? '自选属地'
        : '故土出身';

  const welcomeSummaryZh =
    `你以${raceDisplayZh}${originTitleZh}的身份在${polityNameZh}${regionNameZh}的${settlementNameZh}安顿下来（${modeLabelZh}）。` +
    `${acquaintance?.nameZh ? `${acquaintance.nameZh}正在附近照应新来的人手，` : ''}街市、旅舍与近郊道路皆可自由往来。`;

  const cleanOpportunities = Array.isArray(startingOpportunities)
    ? startingOpportunities.map((opp) => ({
        opportunityId: String(opp.opportunityId),
        category: String(opp.category || 'livelihood'),
        titleZh: String(opp.titleZh),
        summaryZh: String(opp.summaryZh),
        rewardHintZh: String(opp.rewardHintZh || '铜币与补给'),
        recommendedLevel: Number(opp.recommendedLevel || 1),
        settlementId,
      }))
    : [];

  const cleanAcquaintance = acquaintance
    ? {
        npcId: String(acquaintance.npcId),
        nameZh: String(acquaintance.nameZh),
        roleZh: String(acquaintance.roleZh),
        settlementId,
        greetingZh: String(acquaintance.greetingZh),
      }
    : null;

  return {
    homelandId,
    homelandNameZh,
    birthMode: BIRTH_MODES.includes(birthMode) ? birthMode : 'recommended_homeland',
    polityId,
    polityNameZh,
    cultureId,
    regionId,
    regionNameZh,
    settlementId,
    settlementNameZh,
    settlementTier,
    districtId,
    spawnWorldPos: pos,
    spawn: {
      socketId: `spawn_socket_${settlementId}_gate_plaza`,
      position: { ...pos },
      facingYaw: yaw,
    },
    cameraPresetId:
      settlementTier === 'royal_capital'
        ? 'cam_arrival_city_avenue'
        : settlementTier === 'neutral_enclave'
          ? 'cam_arrival_enclave_camp'
          : 'cam_arrival_town_square',
    marketId: `market_${settlementId}`,
    guildBranchId: `guild_branch_${settlementId}`,
    nearestInnId: `inn_${settlementId}`,
    ...(nearestDungeonGateId ? { nearestDungeonGateId: String(nearestDungeonGateId) } : {}),
    availableLandIds: [`homestead_lot_${settlementId}_01`, `shop_lease_${settlementId}_01`],
    acquaintance: cleanAcquaintance,
    acquaintanceIds: cleanAcquaintance ? [cleanAcquaintance.npcId] : [],
    startingOpportunities: cleanOpportunities,
    openingOpportunityIds: cleanOpportunities.map((o) => o.opportunityId),
    companionSpawnSockets: [
      `companion_socket_${settlementId}_left`,
      `companion_socket_${settlementId}_right`,
    ],
    welcomeSummaryZh,
  };
}

/**
 * Validates a `StartingRegionContext` for contract completeness, JSON safety,
 * coordinate validity, and text hygiene.
 */
export function validateStartingRegionContext(ctx, path = 'startingRegionContext') {
  const errors = [];
  if (!isPlainObject(ctx)) {
    errors.push({ path, code: 'INVALID_CONTEXT', message: 'StartingRegionContext must be a plain object' });
    return { ok: false, errors };
  }

  const requiredStrings = [
    'homelandId',
    'birthMode',
    'polityId',
    'polityNameZh',
    'regionId',
    'regionNameZh',
    'settlementId',
    'settlementNameZh',
    'welcomeSummaryZh',
  ];
  for (const key of requiredStrings) {
    if (!isNonEmptyString(ctx[key])) {
      errors.push({
        path: `${path}.${key}`,
        code: 'MISSING_REQUIRED_STRING',
        message: `${key} must be a non-empty string`,
      });
    }
  }

  if (!BIRTH_MODES.includes(ctx.birthMode)) {
    errors.push({
      path: `${path}.birthMode`,
      code: 'INVALID_BIRTH_MODE',
      message: `Unsupported birthMode "${String(ctx.birthMode)}"`,
    });
  }

  if (!isFiniteVec3(ctx.spawnWorldPos)) {
    errors.push({
      path: `${path}.spawnWorldPos`,
      code: 'INVALID_SPAWN_VEC3',
      message: 'spawnWorldPos must be a finite { x, y, z } vector',
    });
  }

  if (!isPlainObject(ctx.spawn) || !isFiniteVec3(ctx.spawn.position)) {
    errors.push({
      path: `${path}.spawn.position`,
      code: 'INVALID_SPAWN_SOCKET_VEC3',
      message: 'spawn.position must be a finite { x, y, z } vector',
    });
  }

  if (!Array.isArray(ctx.startingOpportunities) || ctx.startingOpportunities.length < 2) {
    errors.push({
      path: `${path}.startingOpportunities`,
      code: 'INSUFFICIENT_STARTING_OPPORTUNITIES',
      message: 'startingOpportunities must contain at least 2 grounded Lv.1 local hooks',
    });
  }

  const hygiene = validateTextHygiene(ctx, path);
  if (!hygiene.ok) {
    errors.push(...hygiene.errors);
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}
