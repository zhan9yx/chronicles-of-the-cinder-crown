/**
 * @file src/domain/population/ResidentScheduleAndLivelihoodService.js
 * 24-hour x 4-season x weather resident schedule state machine, household
 * supply-demand tension evaluator, and incremental `RegionDelta` (`npc.schedule.changed`)
 * patch emitter.
 *
 * Architectural invariants:
 * - Pure deterministic domain logic (zero DOM / Three.js / UI dependencies).
 * - Emits `RegionOperation` and `RegionDeltaPatch` objects strictly matching
 *   `src/contracts/RegionDelta.d.ts` and `SettlementDelta` matching `src/contracts/WorldInstance.d.ts`.
 * - Every `nameZh`, `titleZh`, and `labelZh` is concise, natural Chinese (< 14 chars),
 *   with zero Emoji, zero spaced middle-dot separators, and zero numeric affinity values.
 */

import { computeDeterministicHash128 } from '../../core/IdentityIds.js';
import {
  CANONICAL_DAY_PHASES,
  DEFAULT_CALENDAR_ID,
  SECONDS_PER_DAY,
  deriveCalendarDate,
  deriveHourOfDayFloat,
  resolveDayPhase,
} from '../../time/CalendarRules.js';
import { readFrame } from '../world/WorldContext.js';
import { CRAFT_PROFESSIONS_CATALOG } from './HouseholdGraphGenerator.js';

export const TIME_OF_DAY_PHASES_4 = Object.freeze({
  dawn_prep: Object.freeze({
    phaseId: 'dawn_prep',
    startHour: 5,
    endHour: 8,
    labelZh: '晨起备工',
  }),
  day_labor: Object.freeze({
    phaseId: 'day_labor',
    startHour: 8,
    endHour: 17,
    labelZh: '白昼劳作',
  }),
  dusk_tavern: Object.freeze({
    phaseId: 'dusk_tavern',
    startHour: 17,
    endHour: 21.5,
    labelZh: '暮间小聚',
  }),
  night_rest: Object.freeze({
    phaseId: 'night_rest',
    startHour: 21.5,
    endHour: 5,
    labelZh: '夜深歇息',
  }),
});

export const SEASONS_4 = Object.freeze({
  spring: Object.freeze({ seasonId: 'spring', labelZh: '春汛' }),
  summer: Object.freeze({ seasonId: 'summer', labelZh: '夏旱' }),
  autumn: Object.freeze({ seasonId: 'autumn', labelZh: '秋收' }),
  winter: Object.freeze({ seasonId: 'winter', labelZh: '冬藏' }),
});

export const WEATHER_CONDITIONS = Object.freeze({
  clear: Object.freeze({ weatherId: 'clear', labelZh: '晴朗' }),
  drought: Object.freeze({ weatherId: 'drought', labelZh: '久旱' }),
  heavy_rain: Object.freeze({ weatherId: 'heavy_rain', labelZh: '暴雨' }),
  snow_frost: Object.freeze({ weatherId: 'snow_frost', labelZh: '霜雪' }),
});

const EARLY_RISER_PROFESSIONS = new Set([
  'miller',
  'stone_oven_baker',
  'vegetable_grower',
  'ferry_boatman',
  'forest_hunter',
  'tavern_keeper',
  'salt_worker',
]);

const OUTDOOR_WEATHER_SENSITIVE_PROFESSIONS = new Set([
  'vegetable_grower',
  'orchard_grower',
  'salt_worker',
  'stonemason',
  'ferry_boatman',
]);

const DAY_LABOR_ACTIVITY_BY_PROFESSION = Object.freeze({
  miller: Object.freeze({ tag: 'mill_grinding', labelZh: '水轮磨麦' }),
  stone_oven_baker: Object.freeze({ tag: 'kiln_baking', labelZh: '石窑烤饼' }),
  vegetable_grower: Object.freeze({ tag: 'tending_greens', labelZh: '引水浇畦' }),
  orchard_grower: Object.freeze({ tag: 'tending_orchard', labelZh: '修枝看果' }),
  plant_dyer: Object.freeze({ tag: 'vat_dyeing', labelZh: '草木浸染' }),
  retired_tailor: Object.freeze({ tag: 'fine_tailoring', labelZh: '裁布缝衣' }),
  apprentice_tailor: Object.freeze({ tag: 'garment_stitching', labelZh: '穿针锁边' }),
  salt_worker: Object.freeze({ tag: 'raking_salt_pans', labelZh: '盐田刮卤' }),
  ferry_boatman: Object.freeze({ tag: 'poling_ferry', labelZh: '撑篙摆渡' }),
  caravan_drover: Object.freeze({ tag: 'tending_pack_team', labelZh: '刷洗驮兽' }),
  blacksmith: Object.freeze({ tag: 'anvil_forging', labelZh: '锤铁锻器' }),
  beast_healer: Object.freeze({ tag: 'treating_pack_beasts', labelZh: '熬膏诊兽' }),
  herbalist: Object.freeze({ tag: 'sorting_dried_herbs', labelZh: '晾晒草药' }),
  tavern_keeper: Object.freeze({ tag: 'simmering_hearth_pot', labelZh: '看火炖汤' }),
  brewer: Object.freeze({ tag: 'tending_oak_casks', labelZh: '石窖看酵' }),
  forest_hunter: Object.freeze({ tag: 'patrolling_timberline', labelZh: '巡山查踪' }),
  stonemason: Object.freeze({ tag: 'dressing_quarry_stone', labelZh: '凿石修渠' }),
  clock_tinker: Object.freeze({ tag: 'calibrating_escapement', labelZh: '调校簧轮' }),
});

const DAWN_ACTIVITY_BY_PROFESSION = Object.freeze({
  miller: Object.freeze({ tag: 'dawn_sluice_check', labelZh: '升闸试水' }),
  stone_oven_baker: Object.freeze({ tag: 'dawn_kiln_firing', labelZh: '生火温窑' }),
  vegetable_grower: Object.freeze({ tag: 'dawn_canal_watering', labelZh: '晨露浇菜' }),
  ferry_boatman: Object.freeze({ tag: 'dawn_mooring_check', labelZh: '解缆备渡' }),
  forest_hunter: Object.freeze({ tag: 'dawn_trail_scout', labelZh: '晨雾巡林' }),
  tavern_keeper: Object.freeze({ tag: 'dawn_hearth_prep', labelZh: '擦桌温汤' }),
  salt_worker: Object.freeze({ tag: 'dawn_brine_draw', labelZh: '晨引卤水' }),
});

const SALTFLAT_BIOME_TAGS = new Set([
  'salt_lake',
  'salt_basin',
  'salt_estuary',
  'salt_cove',
  'salt_marsh',
]);

const CANONICAL_PHASE_SET = new Set(CANONICAL_DAY_PHASES);
const SCHEDULE_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const CANONICAL_FRAME_KEYS = new Set([
  'worldId',
  'authority',
  'tick',
  'gameSec',
  'simMs',
  'round',
  'paused',
  'phase',
  'hour',
]);

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function compareCodeUnit(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnField(obj, key) {
  if (obj === null || typeof obj !== 'object') return { present: false };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { present: false };
  if (!hasOwn(desc, 'value')) return { present: true, accessor: true };
  return { present: true, accessor: false, value: desc.value };
}

function isReadonlyClockLike(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof value.getState === 'function' &&
    typeof value.getCalendarDate === 'function' &&
    typeof value.getTotalGameSeconds === 'function'
  );
}

function rejectSchedule(reason) {
  return Object.freeze({ ok: false, reason });
}

function validateCanonicalFrame(frame) {
  if (!frame || typeof frame !== 'object' || Array.isArray(frame)) {
    return rejectSchedule('invalid_frame');
  }
  const okField = readOwnField(frame, 'ok');
  if (okField.present && !okField.accessor && okField.value === false) {
    const reasonField = readOwnField(frame, 'reason');
    const reason =
      reasonField.present && !reasonField.accessor && typeof reasonField.value === 'string'
        ? reasonField.value
        : 'invalid_frame';
    return rejectSchedule(reason);
  }
  if (!isPlainObject(frame)) return rejectSchedule('invalid_frame');
  const keys = Reflect.ownKeys(frame);
  if (keys.length !== CANONICAL_FRAME_KEYS.size) return rejectSchedule('invalid_frame');
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || !CANONICAL_FRAME_KEYS.has(k)) {
      return rejectSchedule('invalid_frame');
    }
    const desc = Object.getOwnPropertyDescriptor(frame, k);
    if (!desc || !hasOwn(desc, 'value') || !desc.enumerable) {
      return rejectSchedule('invalid_frame');
    }
  }
  const { worldId, authority, tick, gameSec, simMs, round, paused, phase, hour } = frame;
  if (typeof worldId !== 'string' || worldId.length === 0 || worldId.trim() !== worldId) {
    return rejectSchedule('invalid_frame');
  }
  if (typeof authority !== 'string' || !SCHEDULE_AUTHORITIES.has(authority)) {
    return rejectSchedule('invalid_frame');
  }
  if (!Number.isSafeInteger(tick) || tick < 0) return rejectSchedule('invalid_frame');
  if (!Number.isSafeInteger(gameSec) || gameSec < 0) return rejectSchedule('invalid_frame');
  if (typeof simMs !== 'number' || !Number.isFinite(simMs) || simMs < 0) {
    return rejectSchedule('invalid_frame');
  }
  if (round !== null && (!Number.isSafeInteger(round) || round < 0)) {
    return rejectSchedule('invalid_frame');
  }
  if (typeof paused !== 'boolean') return rejectSchedule('invalid_frame');
  if (typeof phase !== 'string' || !CANONICAL_PHASE_SET.has(phase)) {
    return rejectSchedule('invalid_frame');
  }
  if (typeof hour !== 'number' || !Number.isFinite(hour) || hour < 0 || hour >= 24) {
    return rejectSchedule('invalid_frame');
  }
  const expected = deriveCalendarDate(gameSec, 0, DEFAULT_CALENDAR_ID);
  if (phase !== expected.phase) return rejectSchedule('invalid_frame');
  const secDiff = hour * 3600 - expected.secondOfDay;
  if (secDiff < -1e-6 || secDiff >= 1 + 1e-6) return rejectSchedule('invalid_frame');
  return {
    ok: true,
    worldId,
    gameSec,
    hour,
    paused,
    secondOfDay: expected.secondOfDay,
  };
}

function validateCalendarDate(date) {
  if (!isPlainObject(date)) return rejectSchedule('invalid_calendar_date');
  const dayField = readOwnField(date, 'day');
  const secField = readOwnField(date, 'secondOfDay');
  const seasonField = readOwnField(date, 'season');
  const phaseField = readOwnField(date, 'phase');
  if (
    !dayField.present ||
    dayField.accessor ||
    !secField.present ||
    secField.accessor ||
    !seasonField.present ||
    seasonField.accessor ||
    (phaseField.present && phaseField.accessor)
  ) {
    return rejectSchedule('invalid_calendar_date');
  }
  if (!Number.isSafeInteger(dayField.value) || dayField.value < 0) {
    return rejectSchedule('invalid_calendar_date');
  }
  if (
    !Number.isSafeInteger(secField.value) ||
    secField.value < 0 ||
    secField.value >= SECONDS_PER_DAY
  ) {
    return rejectSchedule('invalid_calendar_date');
  }
  if (typeof seasonField.value !== 'string' || !hasOwn(SEASONS_4, seasonField.value)) {
    return rejectSchedule('invalid_calendar_date');
  }
  if (phaseField.present && phaseField.value !== resolveDayPhase(secField.value)) {
    return rejectSchedule('invalid_calendar_date');
  }
  return {
    ok: true,
    day: dayField.value,
    secondOfDay: secField.value,
    season: seasonField.value,
  };
}

function readClockCalendarMeta(clock) {
  if (!isReadonlyClockLike(clock)) return null;
  try {
    const state = clock.getState();
    if (!isPlainObject(state)) return null;
    const epochField = readOwnField(state, 'epochDay');
    const calField = readOwnField(state, 'calendarId');
    if (
      !epochField.present ||
      epochField.accessor ||
      !Number.isSafeInteger(epochField.value) ||
      epochField.value < 0
    ) {
      return null;
    }
    const calendarId =
      calField.present && !calField.accessor && calField.value !== undefined
        ? calField.value
        : DEFAULT_CALENDAR_ID;
    if (typeof calendarId !== 'string' || calendarId.length === 0 || calendarId.trim() !== calendarId) {
      return null;
    }
    return { epochDay: epochField.value, calendarId };
  } catch {
    return null;
  }
}

function resolveScheduleClock(context, defaultHour, defaultWorldId) {
  if (context === null || context === undefined) {
    return {
      ok: true,
      canonical: false,
      hour: defaultHour,
      dayNumber: 1,
      seasonId: 'spring',
      gameSeconds: 0,
      paused: false,
      worldId: null,
    };
  }

  if (isReadonlyClockLike(context)) {
    const frame = readFrame({
      worldId: defaultWorldId,
      authority: 'solo',
      clock: context,
      tick: 0,
      simMs: 0,
      round: 0,
    });
    if (frame.ok === false) return frame;
    const date = context.getCalendarDate();
    return {
      ok: true,
      canonical: true,
      hour: frame.hour,
      dayNumber: date.day + 1,
      seasonId: normalizeSeasonId(date.season),
      gameSeconds: frame.gameSec,
      paused: frame.paused,
      worldId: frame.worldId,
    };
  }

  if (isPlainObject(context)) {
    const directOk = readOwnField(context, 'ok');
    if (directOk.present && !directOk.accessor && directOk.value === false) {
      return validateCanonicalFrame(context);
    }
    if (
      hasOwn(context, 'gameSec') &&
      hasOwn(context, 'hour') &&
      hasOwn(context, 'phase') &&
      hasOwn(context, 'worldId') &&
      hasOwn(context, 'authority') &&
      !hasOwn(context, 'frame')
    ) {
      const checked = validateCanonicalFrame(context);
      if (checked.ok === false) return checked;
      const date = deriveCalendarDate(checked.gameSec, 0, DEFAULT_CALENDAR_ID);
      return {
        ok: true,
        canonical: true,
        hour: checked.hour,
        dayNumber: date.day + 1,
        seasonId: normalizeSeasonId(date.season),
        gameSeconds: checked.gameSec,
        paused: checked.paused,
        worldId: checked.worldId,
      };
    }
    if (
      hasOwn(context, 'secondOfDay') &&
      hasOwn(context, 'season') &&
      hasOwn(context, 'day') &&
      !hasOwn(context, 'calendarDate') &&
      !hasOwn(context, 'frame') &&
      !hasOwn(context, 'clock') &&
      !hasOwn(context, 'worldClock')
    ) {
      const cd = validateCalendarDate(context);
      if (cd.ok === false) return cd;
      return {
        ok: true,
        canonical: true,
        hour: deriveHourOfDayFloat(cd.secondOfDay, 0),
        dayNumber: cd.day + 1,
        seasonId: normalizeSeasonId(cd.season),
        gameSeconds: cd.day * SECONDS_PER_DAY + cd.secondOfDay,
        paused: false,
        worldId: null,
      };
    }

    const frameField = readOwnField(context, 'frame');
    if (frameField.present && frameField.accessor) return rejectSchedule('invalid_frame');
    if (frameField.present && frameField.value !== undefined) {
      const checked = validateCanonicalFrame(frameField.value);
      if (checked.ok === false) return checked;
      const clockField = readOwnField(context, 'clock');
      const worldClockField = readOwnField(context, 'worldClock');
      if (
        (clockField.present && clockField.accessor) ||
        (worldClockField.present && worldClockField.accessor)
      ) {
        return rejectSchedule('invalid_clock');
      }
      const companionClock =
        clockField.present && clockField.value !== undefined
          ? clockField.value
          : worldClockField.present
            ? worldClockField.value
            : undefined;
      const calField = readOwnField(context, 'calendarDate');
      if (calField.present && calField.accessor) return rejectSchedule('invalid_calendar_date');
      let date;
      if (companionClock !== undefined) {
        const meta = readClockCalendarMeta(companionClock);
        if (!meta) return rejectSchedule('invalid_clock');
        date = deriveCalendarDate(checked.gameSec, meta.epochDay, meta.calendarId);
      } else if (calField.present && calField.value !== undefined) {
        const cd = validateCalendarDate(calField.value);
        if (cd.ok === false || cd.secondOfDay !== checked.secondOfDay) {
          return rejectSchedule('invalid_calendar_date');
        }
        date = cd;
      } else {
        date = deriveCalendarDate(checked.gameSec, 0, DEFAULT_CALENDAR_ID);
      }
      return {
        ok: true,
        canonical: true,
        hour: checked.hour,
        dayNumber: date.day + 1,
        seasonId: normalizeSeasonId(date.season),
        gameSeconds: checked.gameSec,
        paused: checked.paused,
        worldId: checked.worldId,
      };
    }

    const clockField = readOwnField(context, 'clock');
    const worldClockField = readOwnField(context, 'worldClock');
    if (
      (clockField.present && clockField.accessor) ||
      (worldClockField.present && worldClockField.accessor)
    ) {
      return rejectSchedule('invalid_clock');
    }
    const rawClock =
      clockField.present && clockField.value !== undefined
        ? clockField.value
        : worldClockField.present
          ? worldClockField.value
          : undefined;
    if (rawClock !== undefined) {
      const worldIdField = readOwnField(context, 'worldId');
      if (worldIdField.present && worldIdField.accessor) return rejectSchedule('invalid_world_id');
      const targetWorldId =
        worldIdField.present && worldIdField.value !== undefined
          ? worldIdField.value
          : defaultWorldId;
      const frame = readFrame({
        worldId: targetWorldId,
        authority: 'solo',
        clock: rawClock,
        tick: 0,
        simMs: 0,
        round: 0,
      });
      if (frame.ok === false) return frame;
      const date = rawClock.getCalendarDate();
      return {
        ok: true,
        canonical: true,
        hour: frame.hour,
        dayNumber: date.day + 1,
        seasonId: normalizeSeasonId(date.season),
        gameSeconds: frame.gameSec,
        paused: frame.paused,
        worldId: frame.worldId,
      };
    }

    const calField = readOwnField(context, 'calendarDate');
    if (calField.present && calField.accessor) return rejectSchedule('invalid_calendar_date');
    if (calField.present && calField.value !== undefined) {
      const cd = validateCalendarDate(calField.value);
      if (cd.ok === false) return cd;
      const rawGameSec = readOwnField(context, 'gameSeconds');
      const resolvedSec =
        rawGameSec.present &&
        !rawGameSec.accessor &&
        Number.isFinite(Number(rawGameSec.value))
          ? Math.max(0, Math.floor(Number(rawGameSec.value)))
          : cd.day * SECONDS_PER_DAY + cd.secondOfDay;
      return {
        ok: true,
        canonical: true,
        hour: deriveHourOfDayFloat(cd.secondOfDay, 0),
        dayNumber: cd.day + 1,
        seasonId: normalizeSeasonId(cd.season),
        gameSeconds: resolvedSec,
        paused: false,
        worldId: null,
      };
    }
  }

  return {
    ok: true,
    canonical: false,
    hour: context.hourOfDay ?? defaultHour,
    dayNumber: Math.max(1, Math.floor(Number(context.dayNumber ?? 1))),
    seasonId: normalizeSeasonId(context.seasonId),
    gameSeconds: Math.max(0, Math.floor(Number(context.gameSeconds || 0))),
    paused: false,
    worldId: null,
  };
}

/**
 * Normalizes a numeric hour [0..24) or canonical frame/clock/calendar context into one of the
 * 4 canonical schedule phases.
 *
 * @param {number | object} hourOfDay
 * @returns {'dawn_prep' | 'day_labor' | 'dusk_tavern' | 'night_rest'}
 */
export function resolveTimeOfDayPhase(hourOfDay) {
  let source = hourOfDay;
  if (hourOfDay !== null && typeof hourOfDay === 'object' && !Array.isArray(hourOfDay)) {
    const resolved = resolveScheduleClock(hourOfDay, 8, 'world_local_default');
    if (resolved.ok === true) {
      source = resolved.hour;
    }
  }
  const numeric = Number.isFinite(Number(source)) ? Number(source) : 8;
  const h = ((numeric % 24) + 24) % 24;
  if (h >= 5 && h < 8) return 'dawn_prep';
  if (h >= 8 && h < 17) return 'day_labor';
  if (h >= 17 && h < 21.5) return 'dusk_tavern';
  return 'night_rest';
}

export function normalizeSeasonId(rawSeasonId) {
  const clean = String(rawSeasonId || 'spring').trim().toLowerCase();
  return SEASONS_4[clean] ? clean : 'spring';
}

export function normalizeWeatherId(rawWeatherId, seasonId = 'spring') {
  if (rawWeatherId) {
    const clean = String(rawWeatherId).trim().toLowerCase();
    if (WEATHER_CONDITIONS[clean]) return clean;
  }
  if (seasonId === 'winter') return 'snow_frost';
  return 'clear';
}

/**
 * Deterministically computes a resident's current spatial slot, behavior tag,
 * tavern presence, and interaction availability for a given clock & weather context.
 *
 * @param {object} resident
 * @param {object} clockContext
 * @param {number} [clockContext.hourOfDay=9]
 * @param {number} [clockContext.dayNumber=1]
 * @param {string} [clockContext.seasonId='spring']
 * @param {string} [clockContext.weatherId]
 * @param {string} [clockContext.effectiveStatus]
 */
export function computeResidentScheduleSlot(resident, clockContext = {}) {
  const resolved = resolveScheduleClock(clockContext, 9, 'world_local_default');
  if (resolved.ok === false) return resolved;
  const ctx = clockContext && typeof clockContext === 'object' ? clockContext : {};
  const phaseId = resolveTimeOfDayPhase(resolved.hour);
  const seasonId = resolved.seasonId;
  const weatherId = normalizeWeatherId(ctx.weatherId, seasonId);
  const dayNumber = resolved.dayNumber;
  const status = String(ctx.effectiveStatus || resident.status || 'active');

  if (status !== 'active') {
    const nonActiveSlot =
      status === 'imprisoned'
        ? `${resident.settlementId}::slot_guardhouse_cell`
        : status === 'traveling'
          ? `${resident.settlementId}::slot_road_gate`
          : resident.homeSlotId;
    const statusLabelMap = {
      missing: '下落不明',
      deceased: '已故停业',
      imprisoned: '羁押候审',
      incapacitated: '卧病休养',
      traveling: '远行在外',
    };
    return Object.freeze({
      actorId: resident.actorId,
      settlementId: resident.settlementId,
      regionId: resident.regionId,
      status,
      phaseId,
      seasonId,
      weatherId,
      locationSlotId: nonActiveSlot,
      locationKind: status === 'imprisoned' ? 'guardhouse' : status === 'traveling' ? 'road_transit' : 'home',
      activityTag: `unavailable_${status}`,
      activityLabelZh: statusLabelMap[status] || '暂不在岗',
      availableForInteraction: status === 'incapacitated' || status === 'imprisoned',
      isWorking: false,
      isAtTavern: false,
      tableSeatTag: null,
    });
  }

  const habitBits = Number.parseInt(
    computeDeterministicHash128(`${resident.actorId}:${dayNumber}:${seasonId}`).slice(0, 4),
    16
  );

  // Phase 1: Dawn preparation (05:00 - 08:00)
  if (phaseId === 'dawn_prep') {
    if (EARLY_RISER_PROFESSIONS.has(resident.professionId)) {
      let activity = DAWN_ACTIVITY_BY_PROFESSION[resident.professionId] || {
        tag: 'dawn_workshop_prep',
        labelZh: '晨起开铺',
      };
      if (weatherId === 'drought' && resident.professionId === 'miller') {
        activity = { tag: 'drought_sluice_hold', labelZh: '守闸蓄水' };
      } else if (weatherId === 'drought' && resident.professionId === 'vegetable_grower') {
        activity = { tag: 'drought_bucket_haul', labelZh: '挑水救苗' };
      } else if (seasonId === 'winter' && weatherId === 'snow_frost' && OUTDOOR_WEATHER_SENSITIVE_PROFESSIONS.has(resident.professionId)) {
        activity = { tag: 'winter_frost_clear', labelZh: '扫霜护棚' };
      }
      return Object.freeze({
        actorId: resident.actorId,
        settlementId: resident.settlementId,
        regionId: resident.regionId,
        status,
        phaseId,
        seasonId,
        weatherId,
        locationSlotId: resident.workplaceSlotId,
        locationKind: 'workplace',
        activityTag: activity.tag,
        activityLabelZh: activity.labelZh,
        availableForInteraction: true,
        isWorking: true,
        isAtTavern: resident.professionId === 'tavern_keeper',
        tableSeatTag: null,
      });
    }

    return Object.freeze({
      actorId: resident.actorId,
      settlementId: resident.settlementId,
      regionId: resident.regionId,
      status,
      phaseId,
      seasonId,
      weatherId,
      locationSlotId: resident.homeSlotId,
      locationKind: 'home',
      activityTag: 'morning_hearth_breakfast',
      activityLabelZh: '晨起备料',
      availableForInteraction: true,
      isWorking: false,
      isAtTavern: false,
      tableSeatTag: null,
    });
  }

  // Phase 2: Day labor (08:00 - 17:00)
  if (phaseId === 'day_labor') {
    let activity = DAY_LABOR_ACTIVITY_BY_PROFESSION[resident.professionId] || {
      tag: 'craft_work',
      labelZh: '铺面劳作',
    };

    if (weatherId === 'heavy_rain' && OUTDOOR_WEATHER_SENSITIVE_PROFESSIONS.has(resident.professionId)) {
      activity = { tag: 'rain_shelter_sorting', labelZh: '避雨整料' };
    } else if (weatherId === 'drought' && resident.professionId === 'miller') {
      activity = { tag: 'drought_sluice_rationing', labelZh: '压闸控水' };
    } else if (weatherId === 'drought' && resident.professionId === 'vegetable_grower') {
      activity = { tag: 'drought_furrow_rescue', labelZh: '护渠保苗' };
    } else if (seasonId === 'autumn' && resident.professionId === 'miller') {
      activity = { tag: 'autumn_new_grain_milling', labelZh: '秋麦新磨' };
    } else if (seasonId === 'autumn' && resident.professionId === 'orchard_grower') {
      activity = { tag: 'autumn_orchard_harvest', labelZh: '秋果入筐' };
    } else if (seasonId === 'winter' && resident.professionId === 'salt_worker') {
      activity = { tag: 'winter_salt_store_check', labelZh: '护窖盘盐' };
    }

    return Object.freeze({
      actorId: resident.actorId,
      settlementId: resident.settlementId,
      regionId: resident.regionId,
      status,
      phaseId,
      seasonId,
      weatherId,
      locationSlotId: resident.workplaceSlotId,
      locationKind: 'workplace',
      activityTag: activity.tag,
      activityLabelZh: activity.labelZh,
      availableForInteraction: true,
      isWorking: true,
      isAtTavern: resident.professionId === 'tavern_keeper',
      tableSeatTag: null,
    });
  }

  // Phase 3: Dusk social hearth & tavern hour (17:00 - 21:30)
  if (phaseId === 'dusk_tavern') {
    if (resident.professionId === 'tavern_keeper' || resident.professionId === 'brewer') {
      return Object.freeze({
        actorId: resident.actorId,
        settlementId: resident.settlementId,
        regionId: resident.regionId,
        status,
        phaseId,
        seasonId,
        weatherId,
        locationSlotId: resident.favoriteTavernSlotId,
        locationKind: 'tavern',
        activityTag: 'tavern_evening_service',
        activityLabelZh: '掌灯迎客',
        availableForInteraction: true,
        isWorking: true,
        isAtTavern: true,
        tableSeatTag: 'bar_counter',
      });
    }

    // Retired tailor stitches late by lamplight on alternating evenings
    if (resident.professionId === 'retired_tailor' && dayNumber % 2 === 1) {
      return Object.freeze({
        actorId: resident.actorId,
        settlementId: resident.settlementId,
        regionId: resident.regionId,
        status,
        phaseId,
        seasonId,
        weatherId,
        locationSlotId: resident.workplaceSlotId,
        locationKind: 'workplace',
        activityTag: 'lamplight_commission_stitching',
        activityLabelZh: '挑灯缝衣',
        availableForInteraction: true,
        isWorking: true,
        isAtTavern: false,
        tableSeatTag: null,
      });
    }

    // Youth members or storm-bound cautious residents eat supper at home; most adults gather at tavern
    const staysHomeForSupper =
      resident.ageBracket === 'youth' ||
      (weatherId === 'heavy_rain' && resident.preferences.temperamentTag === 'frugal_careful' && habitBits % 2 === 0);

    if (staysHomeForSupper) {
      return Object.freeze({
        actorId: resident.actorId,
        settlementId: resident.settlementId,
        regionId: resident.regionId,
        status,
        phaseId,
        seasonId,
        weatherId,
        locationSlotId: resident.homeSlotId,
        locationKind: 'home',
        activityTag: 'family_hearth_supper',
        activityLabelZh: '归家晚饭',
        availableForInteraction: true,
        isWorking: false,
        isAtTavern: false,
        tableSeatTag: null,
      });
    }

    return Object.freeze({
      actorId: resident.actorId,
      settlementId: resident.settlementId,
      regionId: resident.regionId,
      status,
      phaseId,
      seasonId,
      weatherId,
      locationSlotId: resident.favoriteTavernSlotId,
      locationKind: 'tavern',
      activityTag: 'tavern_hearth_supper',
      activityLabelZh: seasonId === 'winter' ? '围炉热饮' : '酒馆小酌',
      availableForInteraction: true,
      isWorking: false,
      isAtTavern: true,
      tableSeatTag: resident.preferences.preferredTableSeat,
    });
  }

  // Phase 4: Night rest (21:30 - 05:00)
  // Drovers and forest hunters take night watch if drought / autumn frontier tension
  const onNightBeastWatch =
    (resident.professionId === 'caravan_drover' || resident.professionId === 'forest_hunter') &&
    resident.householdRole === 'head' &&
    (weatherId === 'drought' || seasonId === 'autumn');

  if (onNightBeastWatch) {
    return Object.freeze({
      actorId: resident.actorId,
      settlementId: resident.settlementId,
      regionId: resident.regionId,
      status,
      phaseId,
      seasonId,
      weatherId,
      locationSlotId: resident.workplaceSlotId,
      locationKind: 'workplace',
      activityTag:
        resident.professionId === 'caravan_drover' ? 'night_pack_pen_watch' : 'night_perimeter_watch',
      activityLabelZh: resident.professionId === 'caravan_drover' ? '夜守驼栏' : '夜巡林边',
      availableForInteraction: true,
      isWorking: true,
      isAtTavern: false,
      tableSeatTag: null,
    });
  }

  return Object.freeze({
    actorId: resident.actorId,
    settlementId: resident.settlementId,
    regionId: resident.regionId,
    status,
    phaseId,
    seasonId,
    weatherId,
    locationSlotId: resident.homeSlotId,
    locationKind: 'home',
    activityTag: 'night_sleep',
    activityLabelZh: '归家歇息',
    availableForInteraction: false,
    isWorking: false,
    isAtTavern: false,
    tableSeatTag: null,
  });
}

const GOOD_SHORTAGE_TITLE_ZH = Object.freeze({
  wheat_flour: '面粉供货延误',
  bran_feed: '驮兽麸料短缺',
  canal_water: '灌溉渠水告急',
  fresh_greens: '市集鲜菜断档',
  orchard_fruit: '鲜果原料紧缺',
  plant_dye_paste: '草木染膏断供',
  dyed_linen_bolt: '细染布匹断档',
  raw_cloth: '商队生布断货',
  raw_grain: '原麦运抵延误',
  coarse_salt: '粗盐配给吃紧',
  forged_tools: '铁器修补积压',
  brass_clasps: '铜扣配件缺货',
  dried_herbs: '干草药材断供',
  wild_dye_herbs: '山野染草紧缺',
  pack_salve: '护蹄药膏短缺',
  crusty_bread: '石窑干粮断供',
  malt_ale: '麦酒窖藏见底',
  cured_venison: '熏肉货源不足',
});

/**
 * Evaluates all active household supply-demand pressures, seasonal/weather tensions,
 * and settlement prosperity deltas for a settlement graph.
 *
 * @param {object} settlementGraph
 * @param {object} [context]
 * @param {Map<string, object> | Record<string, object>} [context.actorStatesById]
 * @param {string} [context.seasonId='spring']
 * @param {string} [context.weatherId]
 * @param {number} [context.dayNumber=1]
 */
export function evaluateSettlementLivelihoodPressures(settlementGraph, context = {}) {
  const resolved = resolveScheduleClock(context, 9, 'world_local_default');
  if (resolved.ok === false) return resolved;
  const ctx = context && typeof context === 'object' ? context : {};
  const seasonId = resolved.seasonId;
  const weatherId = normalizeWeatherId(ctx.weatherId, seasonId);
  const stateLookup = ctx.actorStatesById;

  const getActorStatus = (actorId) => {
    if (!stateLookup) return 'active';
    const rec = stateLookup instanceof Map ? stateLookup.get(actorId) : stateLookup[actorId];
    return rec?.status || 'active';
  };

  const residentById = new Map(settlementGraph.residents.map((r) => [r.actorId, r]));

  // 1. Identify which households have active adult/elder productive labor
  const activeGoodsProducers = new Map();
  const unavailableHouseholds = new Set();

  for (const hh of settlementGraph.households) {
    const activeProductiveMembers = hh.memberActorIds.filter((id) => {
      const member = residentById.get(id);
      return member && getActorStatus(id) === 'active';
    });

    if (activeProductiveMembers.length === 0) {
      unavailableHouseholds.add(hh.householdId);
      continue;
    }

    for (const good of hh.livelihoodLedger.outputGoods) {
      const list = activeGoodsProducers.get(good) || [];
      list.push(hh.householdId);
      activeGoodsProducers.set(good, list);
    }
  }

  const pressures = [];
  const crisisFlags = new Set();

  // 2. Check upstream -> downstream broken supply chains when an NPC/household fails
  const brokenSupplierEdges = settlementGraph.relations.filter(
    (rel) =>
      rel.kind === 'upstream_supplier' &&
      getActorStatus(rel.fromActorId) !== 'active'
  );

  const brokenByCommodity = new Map();
  for (const edge of brokenSupplierEdges) {
    const commodity = edge.commodityTag || 'raw_grain';
    // Only trigger acute break if no other local active household supplies this commodity
    const alternateSuppliers = activeGoodsProducers.get(commodity) || [];
    if (alternateSuppliers.length > 0) continue;

    const bucket = brokenByCommodity.get(commodity) || {
      commodity,
      failedProducerId: edge.fromActorId,
      affectedConsumerIds: [],
      edgeIds: [],
    };
    if (!bucket.affectedConsumerIds.includes(edge.toActorId)) {
      bucket.affectedConsumerIds.push(edge.toActorId);
    }
    bucket.edgeIds.push(edge.edgeId);
    brokenByCommodity.set(commodity, bucket);
  }

  for (const [commodity, info] of brokenByCommodity.entries()) {
    const failedResident = residentById.get(info.failedProducerId);
    crisisFlags.add(`shortage_${commodity}`);
    pressures.push(
      Object.freeze({
        pressureId: `press_${settlementGraph.settlementId}_supply_${commodity}`,
        settlementId: settlementGraph.settlementId,
        regionId: settlementGraph.regionId,
        kind: 'upstream_producer_unavailable',
        titleZh: GOOD_SHORTAGE_TITLE_ZH[commodity] || '作坊原料断供',
        severity: 'high',
        commodityTag: commodity,
        needTags: Object.freeze([commodity, 'supply_restoration', 'craft_substitute']),
        primaryActorId: info.affectedConsumerIds[0] || info.failedProducerId,
        failedActorId: info.failedProducerId,
        involvedActorIds: Object.freeze([info.failedProducerId, ...info.affectedConsumerIds]),
        causalEdgeIds: Object.freeze(info.edgeIds),
        priceMultiplier: 1.35,
        observableSignsZh: Object.freeze([
          `${failedResident?.nameZh || '上游匠人'}铺面停工，下游待料停摆`,
          '酒馆与集市主顾开始打听替代货源',
        ]),
      })
    );
  }

  // 3. Section 2.5 Archetype A: Canal water-rights tension (dry season / drought miller vs grower)
  const waterDisputeEdge = settlementGraph.relations.find((r) => r.kind === 'water_dispute');
  if (
    waterDisputeEdge &&
    (weatherId === 'drought' || seasonId === 'summer') &&
    getActorStatus(waterDisputeEdge.fromActorId) === 'active' &&
    getActorStatus(waterDisputeEdge.toActorId) === 'active'
  ) {
    const bakerOrTavernWitnesses = settlementGraph.residents
      .filter(
        (r) =>
          r.householdRole === 'head' &&
          (r.professionId === 'stone_oven_baker' || r.professionId === 'tavern_keeper') &&
          getActorStatus(r.actorId) === 'active'
      )
      .map((r) => r.actorId);

    crisisFlags.add('drought_canal_water_dispute');
    pressures.push(
      Object.freeze({
        pressureId: `press_${settlementGraph.settlementId}_canal_water`,
        settlementId: settlementGraph.settlementId,
        regionId: settlementGraph.regionId,
        kind: 'drought_canal_water_shortage',
        titleZh: '旱季水渠争水',
        severity: weatherId === 'drought' ? 'high' : 'moderate',
        commodityTag: 'canal_water',
        needTags: Object.freeze([
          'canal_water',
          'water_rights_mediation',
          'wheat_flour',
          'fresh_greens',
        ]),
        primaryActorId: waterDisputeEdge.toActorId,
        counterpartyActorId: waterDisputeEdge.fromActorId,
        involvedActorIds: Object.freeze([
          waterDisputeEdge.fromActorId,
          waterDisputeEdge.toActorId,
          ...bakerOrTavernWitnesses,
        ]),
        causalEdgeIds: Object.freeze([waterDisputeEdge.edgeId]),
        priceMultiplier: weatherId === 'drought' ? 1.28 : 1.15,
        observableSignsZh: Object.freeze([
          '上游水磨闸板压低，下游菜畦水沟见底',
          '烤饼铺抱怨新粉迟交，酒馆青菜涨价',
        ]),
      })
    );
  }

  // 4. Section 2.5 Archetype B: Salt-flat shrinking shore & spooked pack beasts
  const ferryDroverEdge = settlementGraph.relations.find((r) => r.kind === 'caravan_ferry_bond');
  const hasSaltFlatBiome = settlementGraph.biomeTags.some((b) => SALTFLAT_BIOME_TAGS.has(b));
  if (
    ferryDroverEdge &&
    (hasSaltFlatBiome || weatherId === 'drought' || seasonId === 'autumn' || seasonId === 'summer')
  ) {
    const hunterOrHealerIds = settlementGraph.residents
      .filter(
        (r) =>
          (r.professionId === 'forest_hunter' || r.professionId === 'beast_healer') &&
          getActorStatus(r.actorId) === 'active'
      )
      .map((r) => r.actorId);

    if (weatherId === 'drought') {
      crisisFlags.add('saltflat_beast_unrest');
    }
    pressures.push(
      Object.freeze({
        pressureId: `press_${settlementGraph.settlementId}_saltflat_tracks`,
        settlementId: settlementGraph.settlementId,
        regionId: settlementGraph.regionId,
        kind: 'pack_beasts_spooked_at_saltflat',
        titleZh: '盐滩驮兽惊夜',
        severity: weatherId === 'drought' ? 'high' : 'moderate',
        commodityTag: 'pack_salve',
        needTags: Object.freeze([
          'saltflat_track_investigation',
          'pack_beast_calm',
          'coarse_salt',
        ]),
        primaryActorId: ferryDroverEdge.toActorId,
        counterpartyActorId: ferryDroverEdge.fromActorId,
        involvedActorIds: Object.freeze([
          ferryDroverEdge.fromActorId,
          ferryDroverEdge.toActorId,
          ...hunterOrHealerIds,
        ]),
        causalEdgeIds: Object.freeze([ferryDroverEdge.edgeId]),
        priceMultiplier: 1.18,
        observableSignsZh: Object.freeze([
          '退水盐滩露出深重兽印，夜间驮兽惊嘶拒行',
          '渡口老船夫记起早年滩涂异兽旧闻',
        ]),
      })
    );
  }

  // 5. Section 2.5 Archetype C: Retired artisan's urgent last commission & estranged apprentice abroad
  const estrangedEdges = settlementGraph.relations.filter(
    (r) => r.kind === 'mentor_apprentice' && r.strengthBand === 'estranged_years'
  );
  for (const edge of estrangedEdges) {
    const mentor = residentById.get(edge.fromActorId);
    if (!mentor || getActorStatus(mentor.actorId) === 'deceased') continue;
    pressures.push(
      Object.freeze({
        pressureId: `press_${settlementGraph.settlementId}_estranged_lineage_${mentor.actorId.slice(-6)}`,
        settlementId: settlementGraph.settlementId,
        regionId: settlementGraph.regionId,
        kind: 'apprentice_estranged_abroad',
        titleZh: '老裁缝压箱急单',
        severity: getActorStatus(mentor.actorId) === 'active' ? 'moderate' : 'high',
        commodityTag: 'ceremonial_garment',
        needTags: Object.freeze([
          'ceremonial_garment',
          'apprentice_reconciliation',
          'dyed_linen_bolt',
        ]),
        primaryActorId: mentor.actorId,
        counterpartyActorId: edge.toActorId,
        distantSettlementId: edge.toSettlementId,
        involvedActorIds: Object.freeze([mentor.actorId, edge.toActorId]),
        causalEdgeIds: Object.freeze([edge.edgeId]),
        priceMultiplier: 1.12,
        observableSignsZh: Object.freeze([
          `${mentor.nameZh}夜里挑灯赶制礼服，手指僵硬难穿细针`,
          '铺角旧木匣收着远走徒弟早年针线样布',
        ]),
      })
    );
  }

  // 6. Winter fuel & fodder pinch
  if (seasonId === 'winter' || weatherId === 'snow_frost') {
    const hearthActors = settlementGraph.residents
      .filter(
        (r) =>
          r.householdRole === 'head' &&
          (r.professionId === 'tavern_keeper' ||
            r.professionId === 'stone_oven_baker' ||
            r.professionId === 'blacksmith') &&
          getActorStatus(r.actorId) === 'active'
      )
      .map((r) => r.actorId);

    if (hearthActors.length > 0) {
      pressures.push(
        Object.freeze({
          pressureId: `press_${settlementGraph.settlementId}_winter_fuel`,
          settlementId: settlementGraph.settlementId,
          regionId: settlementGraph.regionId,
          kind: 'winter_fuel_and_fodder_pinch',
          titleZh: '冬月柴炭紧缺',
          severity: 'moderate',
          commodityTag: 'firewood',
          needTags: Object.freeze(['firewood', 'charcoal', 'bran_feed', 'hot_stew_meal']),
          primaryActorId: hearthActors[0],
          involvedActorIds: Object.freeze(hearthActors),
          causalEdgeIds: Object.freeze([]),
          priceMultiplier: 1.22,
          observableSignsZh: Object.freeze([
            '霜雪封路，石窑与铁匠炉按日配给柴炭',
            '酒馆晚间围炉热汤供不应求',
          ]),
        })
      );
    }
  }

  // 7. Recompute dynamic household ledger shortages and overall settlement prosperity
  const shortageSet = new Set(pressures.map((p) => p.commodityTag).filter(Boolean));
  const householdLedgers = [];
  let activePopulationCount = 0;

  for (const r of settlementGraph.residents) {
    if (getActorStatus(r.actorId) === 'active') {
      activePopulationCount += 1;
    }
  }

  for (const hh of settlementGraph.households) {
    const hhShortages = hh.livelihoodLedger.upstreamDependencies.filter((g) => shortageSet.has(g));
    const isUnavailable = unavailableHouseholds.has(hh.householdId);
    const effectiveIncomeCp = isUnavailable
      ? 0
      : Math.max(
          20,
          Math.round(hh.livelihoodLedger.dailyIncomeCp * (1 - hhShortages.length * 0.18))
        );
    const effectiveExpenseCp = Math.round(
      hh.livelihoodLedger.dailyExpenseCp * (1 + hhShortages.length * 0.12)
    );

    householdLedgers.push(
      Object.freeze({
        householdId: hh.householdId,
        householdNameZh: hh.householdNameZh,
        primaryIndustry: hh.primaryIndustry,
        isOperational: !isUnavailable,
        shortageGoods: Object.freeze(hhShortages),
        effectiveDailyIncomeCp: effectiveIncomeCp,
        effectiveDailyExpenseCp: effectiveExpenseCp,
        effectiveNetMarginCp: effectiveIncomeCp - effectiveExpenseCp,
      })
    );
  }

  const totalRes = Math.max(1, settlementGraph.residents.length);
  const activeRatio = activePopulationCount / totalRes;
  let prosperityState = 'flourishing';
  if (activeRatio < 0.4 || crisisFlags.size >= 3) {
    prosperityState = 'ruined';
  } else if (activeRatio < 0.78 || crisisFlags.size >= 1) {
    prosperityState = 'weathered';
  } else if (pressures.every((p) => p.severity !== 'high') && settlementGraph.tier !== 'village') {
    prosperityState = 'prosperous';
  }

  return Object.freeze({
    settlementId: settlementGraph.settlementId,
    regionId: settlementGraph.regionId,
    seasonId,
    weatherId,
    activePopulationCount,
    prosperityState,
    crisisFlags: Object.freeze([...crisisFlags]),
    pressures: Object.freeze(pressures),
    householdLedgers: Object.freeze(householdLedgers),
  });
}

/**
 * Stateful schedule & `RegionDelta` (`npc.schedule.changed`) coordinator across
 * multiple regions and settlements.
 */
export class ResidentScheduleAndLivelihoodService {
  /**
   * @param {object} [options]
   * @param {string} [options.worldId='world_local_default']
   * @param {number} [options.domainId=0]
   * @param {number} [options.floorId=0]
   * @param {number} [options.epoch=1]
   */
  constructor(options = {}) {
    this.worldId = String(options.worldId || 'world_local_default');
    this.domainId = Number(options.domainId ?? 0);
    this.floorId = Number(options.floorId ?? 0);
    this.epoch = Number(options.epoch ?? 1);

    /** @type {Map<string, object>} actorId -> latest ScheduleSlot */
    this._scheduleByActorId = new Map();
    /** @type {Map<string, string>} actorId -> compact change signature */
    this._signatureByActorId = new Map();
    /** @type {Map<string, number>} regionId -> current revision integer */
    this._revisionByRegionId = new Map();
    /** @type {Map<string, string>} regionId -> 128-bit state hash */
    this._hashByRegionId = new Map();
    /** @type {Map<string, object>} settlementId -> latest LivelihoodEvaluation */
    this._livelihoodBySettlementId = new Map();
  }

  getResidentSchedule(actorId) {
    return this._scheduleByActorId.get(actorId) || null;
  }

  getSettlementLivelihoodReport(settlementId) {
    return this._livelihoodBySettlementId.get(settlementId) || null;
  }

  getRegionRevision(regionId) {
    return this._revisionByRegionId.get(regionId) || 0;
  }

  /**
   * Advances schedules and livelihood tensions across all provided settlement graphs,
   * emitting `RegionOperation` (`kind: 'npc.schedule.changed'`) and `RegionDeltaPatch`
   * strictly for regions where at least one resident's schedule state transitioned.
   *
   * @param {object} params
   * @param {Iterable<object>} params.settlementGraphs
   * @param {Map<string, object>} [params.actorStatesById]
   * @param {number} [params.gameSeconds=0]
   * @param {number} [params.hourOfDay=8]
   * @param {number} [params.dayNumber=1]
   * @param {string} [params.seasonId='spring']
   * @param {Record<string, string>} [params.weatherByRegion]
   * @param {string} [params.defaultWeatherId]
   */
  advanceClock(params = {}) {
    const safeParams = params && typeof params === 'object' ? params : {};
    const resolved = resolveScheduleClock(safeParams, 8, this.worldId);
    if (resolved.ok === false) return resolved;
    if (resolved.worldId !== null && resolved.worldId !== this.worldId) {
      return rejectSchedule('cross_world_frame');
    }

    const {
      settlementGraphs,
      actorStatesById = new Map(),
      weatherByRegion = {},
      defaultWeatherId,
    } = safeParams;
    const cleanSeason = resolved.seasonId;
    const cleanSeconds = resolved.gameSeconds;
    const resolvedHour = resolved.hour;
    const resolvedDayNumber = resolved.dayNumber;
    const resolvedPhaseId = resolveTimeOfDayPhase(resolvedHour);

    if (resolved.paused) {
      return Object.freeze({
        changedCount: 0,
        seasonId: cleanSeason,
        phaseId: resolvedPhaseId,
        operationsByRegion: Object.freeze({}),
        regionDeltaPatches: Object.freeze([]),
      });
    }

    /** @type {Map<string, Array<object>>} */
    const pendingOpsByRegion = new Map();
    /** @type {Map<string, Array<string>>} */
    const regionActorSignatures = new Map();

    let changedCount = 0;

    for (const graph of settlementGraphs) {
      const regionWeather = normalizeWeatherId(
        weatherByRegion[graph.regionId] || weatherByRegion[graph.settlementId] || defaultWeatherId,
        cleanSeason
      );

      for (const resident of graph.residents) {
        const actorState = actorStatesById.get(resident.actorId);
        const slot = computeResidentScheduleSlot(resident, {
          hourOfDay: resolvedHour,
          dayNumber: resolvedDayNumber,
          seasonId: cleanSeason,
          weatherId: regionWeather,
          effectiveStatus: actorState?.status || resident.status,
        });

        const nextSig = `${slot.status}|${slot.phaseId}|${slot.seasonId}|${slot.weatherId}|${slot.locationSlotId}|${slot.activityTag}|${slot.availableForInteraction ? 1 : 0}`;
        const prevSig = this._signatureByActorId.get(resident.actorId);
        const prevSlot = this._scheduleByActorId.get(resident.actorId);

        this._scheduleByActorId.set(resident.actorId, slot);
        this._signatureByActorId.set(resident.actorId, nextSig);

        const sigBucket = regionActorSignatures.get(graph.regionId) || [];
        sigBucket.push(`${resident.actorId}:${nextSig}`);
        regionActorSignatures.set(graph.regionId, sigBucket);

        if (prevSig !== nextSig) {
          changedCount += 1;
          const regionOps = pendingOpsByRegion.get(graph.regionId) || [];
          regionOps.push({
            resident,
            prevSlot,
            nextSlot: slot,
          });
          pendingOpsByRegion.set(graph.regionId, regionOps);
        }
      }

      const report = evaluateSettlementLivelihoodPressures(graph, {
        actorStatesById,
        seasonId: cleanSeason,
        weatherId: regionWeather,
        dayNumber: resolvedDayNumber,
      });
      this._livelihoodBySettlementId.set(graph.settlementId, report);
    }

    const regionDeltaPatches = [];
    /** @type {Record<string, ReadonlyArray<object>>} */
    const operationsByRegion = {};

    const sortedRegionIds = Array.from(pendingOpsByRegion.keys()).sort(compareCodeUnit);
    for (const regionId of sortedRegionIds) {
      const rawTransitions = pendingOpsByRegion
        .get(regionId)
        .slice()
        .sort((a, b) => compareCodeUnit(a.resident.actorId, b.resident.actorId));
      const fromRevision = this._revisionByRegionId.get(regionId) || 0;
      const baseHash =
        this._hashByRegionId.get(regionId) ||
        computeDeterministicHash128(`region_schedule_genesis:${this.worldId}:${regionId}`);

      let revCursor = fromRevision;
      const operations = rawTransitions.map(({ resident, prevSlot, nextSlot }) => {
        revCursor += 1;
        const opHash = computeDeterministicHash128(
          `${this.worldId}:${regionId}:${revCursor}:${resident.actorId}:${nextSlot.locationSlotId}:${nextSlot.activityTag}`
        ).slice(0, 16);

        return Object.freeze({
          opId: `rop_sched_${opHash}`,
          kind: 'npc.schedule.changed',
          entityId: resident.actorId,
          actorId: resident.actorId,
          passportId: null,
          revision: revCursor,
          gameSeconds: cleanSeconds,
          payload: Object.freeze({
            settlementId: resident.settlementId,
            householdId: resident.householdId,
            professionId: resident.professionId,
            phaseId: nextSlot.phaseId,
            seasonId: nextSlot.seasonId,
            weatherId: nextSlot.weatherId,
            fromSlotId: prevSlot?.locationSlotId || null,
            toSlotId: nextSlot.locationSlotId,
            locationKind: nextSlot.locationKind,
            activityTag: nextSlot.activityTag,
            activityLabelZh: nextSlot.activityLabelZh,
            isAtTavern: nextSlot.isAtTavern,
            isWorking: nextSlot.isWorking,
            availableForInteraction: nextSlot.availableForInteraction,
          }),
        });
      });

      const sigList = (regionActorSignatures.get(regionId) || []).slice().sort();
      const resultHash = computeDeterministicHash128(
        `${baseHash}|rev=${revCursor}|${sigList.join(';')}`
      );

      this._revisionByRegionId.set(regionId, revCursor);
      this._hashByRegionId.set(regionId, resultHash);

      const frozenOps = Object.freeze(operations);
      operationsByRegion[regionId] = frozenOps;

      regionDeltaPatches.push(
        Object.freeze({
          worldId: this.worldId,
          domainId: this.domainId,
          floorId: this.floorId,
          regionId,
          epoch: this.epoch,
          baseHash,
          fromRevision,
          toRevision: revCursor,
          operations: frozenOps,
          resultHash,
        })
      );
    }

    return Object.freeze({
      changedCount,
      seasonId: cleanSeason,
      phaseId: resolvedPhaseId,
      operationsByRegion: Object.freeze(operationsByRegion),
      regionDeltaPatches: Object.freeze(regionDeltaPatches),
    });
  }
}

export { CRAFT_PROFESSIONS_CATALOG };
