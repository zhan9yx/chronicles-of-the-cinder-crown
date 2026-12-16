/**
 * @file src/dev/showcase/ThermalPreview.js
 * Isolated, read-only thermal & meal-status preview stage for `asset-viewer.html`.
 * Reuses the real shared `EnvironmentSample`, `StatusEffects`, `WorldContext`,
 * `MealEffects`, and `ServingTransfer` pure modules with an isolated preview clock
 * (never mutating any live world, actor, or inventory).
 */

import { createThermalPreview } from '../../core/asset_runtime/ThermalVisual.js';
import { compileStatuses } from '../../domain/world/StatusEffects.js';
import { subject } from '../../domain/world/WorldContext.js';
import {
  consumptionEdits,
  mealEffects,
  mealRows,
  servingFact,
} from '../../domain/dining/MealEffects.js';
import { startMealTemperature } from '../../domain/dining/ThermalStatus.js';
import { commitServing, recordServing } from '../../domain/dining/ServingTransfer.js';
import { sampleEnvironment } from '../../world/EnvironmentSample.js';

const PREVIEW_WORLD_ID = 'showcase_preview';
const EATER_ID = 'preview_eater';
const BYSTANDER_ID = 'preview_bystander';
const PREVIEW_PORTIONS = 4;

const compiledStatuses = compileStatuses(mealEffects);

export const THERMAL_ENVIRONMENT_PRESETS = Object.freeze({
  cold_rain: Object.freeze({
    id: 'cold_rain',
    label: '冷雨室外',
    input: Object.freeze({
      position: { x: 0, y: 0, z: 0 },
      climate01: 0.5,
      hour: 20,
      weather: 'rain',
      shelter: 0,
      wind: { x: 4, z: 0 },
      heatSources: [],
    }),
  }),
  hearthside: Object.freeze({
    id: 'hearthside',
    label: '炉边室内',
    input: Object.freeze({
      position: { x: 0, y: 0, z: 0 },
      climate01: 0.5,
      hour: 20,
      weather: 'rain',
      shelter: 1,
      wind: { x: 4, z: 0 },
      heatSources: [
        { key: 'hearth:preview', position: { x: 0.8, y: 0, z: 0 }, radiusM: 4, deltaC: 30 },
      ],
    }),
  }),
  hearth_warm: Object.freeze({
    id: 'hearth_warm',
    label: '微温远炉',
    input: Object.freeze({
      position: { x: 0, y: 0, z: 0 },
      climate01: 0.55,
      hour: 20,
      weather: 'rain',
      shelter: 1,
      wind: { x: 4, z: 0 },
      heatSources: [
        { key: 'hearth:preview', position: { x: 2.0, y: 0, z: 0 }, radiusM: 4, deltaC: 24 },
      ],
    }),
  }),
  mild_indoor: Object.freeze({
    id: 'mild_indoor',
    label: '室内常温',
    input: Object.freeze({
      position: { x: 0, y: 0, z: 0 },
      climate01: 0.65,
      hour: 10,
      weather: 'clear',
      shelter: 1,
      wind: { x: 0, z: 0 },
      heatSources: [],
    }),
  }),
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function round3(v) {
  return Math.round(v * 1000) / 1000;
}

function formatTemp(c) {
  const n = round1(c);
  return `${Number.isInteger(n) ? n : n.toFixed(1)}℃`;
}

function computeBaseExposure(env) {
  const cold = clamp(((20 - env.ambientC) / 15) * (1 + env.rain01 * 0.35), 0, 2);
  const heat = clamp((env.ambientC - 26) / 14, 0, 2);
  return { coldExposure: round3(cold), heatExposure: round3(heat) };
}

function cloneEnvInput(input) {
  return {
    position: { x: input.position.x, y: input.position.y, z: input.position.z },
    climate01: input.climate01,
    hour: input.hour,
    weather: input.weather,
    shelter: input.shelter,
    wind: { x: input.wind.x, z: input.wind.z },
    heatSources: input.heatSources.map((src) => ({
      key: src.key,
      position: { x: src.position.x, y: src.position.y, z: src.position.z },
      radiusM: src.radiusM,
      deltaC: src.deltaC,
    })),
  };
}

// No timer or second animation loop. When no plume is visible, account for
// elapsed foreground time on the next interaction instead of rendering it.
export function attachThermalPreview(converted, assetId, now = () => performance.now(), options = {}) {
  if (!converted || converted.isDataOnly) return;
  const recipeId = String(assetId || 'preview_meal').trim();
  const preview = createThermalPreview({ root: converted.group, assetId: recipeId });
  if (!preview) return;

  const entryRef = options?.entry && typeof options.entry === 'object' ? options.entry : { id: recipeId };
  const { durationSec, thresholdC } = preview;
  const warm = preview.kind === 'warm';
  // Preserve Turn 17 choice order invariants:
  // choices[0] triggers active plume; choices[1] crosses threshold to suppress plume.
  const presets = warm
    ? [
        THERMAL_ENVIRONMENT_PRESETS.cold_rain,
        THERMAL_ENVIRONMENT_PRESETS.hearthside,
        THERMAL_ENVIRONMENT_PRESETS.hearth_warm,
      ]
    : [
        THERMAL_ENVIRONMENT_PRESETS.hearthside,
        THERMAL_ENVIRONMENT_PRESETS.cold_rain,
        THERMAL_ENVIRONMENT_PRESETS.mild_indoor,
      ];

  const binding = Object.freeze({
    version: 1,
    recipeId,
    foodItemId: recipeId,
    portions: PREVIEW_PORTIONS,
  });

  let serveGeneration = 0;
  let commandSeq = 0;
  let elapsedSec = 0;
  let tick = 0;
  let preset = presets[0];
  let paused = false;
  let idleSince = null;
  let dishUid = '';
  let dishStatus = null;
  let foodSubject = null;
  let servingState = null;
  let actorRows = Object.freeze([]);
  let lastFact = null;
  let lastAction = '';
  let state = { kind: null, remainingSec: 0, effect: null, intensity: 0 };
  let envSample = null;
  let foodProjection = null;
  let actorProjection = null;
  let bystanderProjection = null;
  let baseExposure = { coldExposure: 0, heatExposure: 0 };
  let inspection = null;

  function makeFrame() {
    const sec = elapsedSec === 0 ? 0 : elapsedSec;
    return {
      worldId: PREVIEW_WORLD_ID,
      authority: 'solo',
      tick,
      gameSec: sec,
      simMs: Math.round(sec * 1000),
      round: 0,
      paused: Boolean(paused),
    };
  }

  function buildActors() {
    const eater = subject({
      worldId: PREVIEW_WORLD_ID,
      kind: 'actor',
      id: EATER_ID,
      tags: [],
      values: baseExposure,
    });
    const bystander = subject({
      worldId: PREVIEW_WORLD_ID,
      kind: 'actor',
      id: BYSTANDER_ID,
      tags: [],
      values: baseExposure,
    });
    return { eater, bystander };
  }

  function initFreshDish({ resetActor = true } = {}) {
    serveGeneration += 1;
    dishUid = `preview_dish_${recipeId}_${serveGeneration}`;
    dishStatus = startMealTemperature(entryRef, 0) ?? Object.freeze({ kind: preview.kind, startedAtGameSec: 0 });
    foodSubject = subject({
      worldId: PREVIEW_WORLD_ID,
      kind: 'item',
      id: dishUid,
      tags: ['meal'],
      values: {},
    });
    servingState = {
      dishUid,
      tableId: 'preview_table',
      binding,
      remaining: PREVIEW_PORTIONS,
      revision: 0,
      commands: [],
      receipts: new Map(),
    };
    if (resetActor) {
      actorRows = Object.freeze([]);
      lastFact = null;
      lastAction = '';
    }
  }

  function settle() {
    if (idleSince != null) {
      elapsedSec += Math.max(0, now() - idleSince) / 1000;
      tick += 1;
    }
    idleSince = null;
  }

  function sample() {
    const sampledEnv = sampleEnvironment(cloneEnvInput(preset.input));
    envSample = sampledEnv?.ok === false
      ? Object.freeze({ ambientC: 20, rain01: 0, shelter01: 0, wind: { x: 0, z: 0 }, heatC: 0 })
      : sampledEnv;
    baseExposure = computeBaseExposure(envSample);

    const frame = makeFrame();
    const fRows = mealRows(foodSubject, dishStatus, frame);
    const validFoodRows = Array.isArray(fRows) ? fRows : [];
    const fProj = compiledStatuses.query(foodSubject, validFoodRows, frame);
    foodProjection = fProj?.ok === false ? { values: {}, tags: [], active: [] } : fProj;

    state = preview.sample({
      elapsedSec,
      ambientC: envSample.ambientC,
      projection: foodProjection,
    });

    const { eater, bystander } = buildActors();
    const aProj = compiledStatuses.query(eater, actorRows, frame);
    actorProjection = aProj?.ok === false
      ? { values: { ...baseExposure }, tags: [], active: [] }
      : aProj;
    const bProj = compiledStatuses.query(bystander, actorRows, frame);
    bystanderProjection = bProj?.ok === false
      ? { values: { ...baseExposure }, tags: [], active: [] }
      : bProj;

    const hasActorActive = actorProjection.active.length > 0;
    idleSince = !paused && !state.effect && (state.remainingSec > 0 || hasActorActive) ? now() : null;

    const primaryFoodEffect = foodProjection.active[0] || null;
    inspection = Object.freeze({
      kind: 'thermal',
      dishKind: preview.kind,
      thresholdC,
      durationSec,
      elapsedSec,
      paused,
      portionsRemaining: servingState.remaining,
      environment: Object.freeze({
        id: preset.id,
        label: preset.label,
        ambientC: round1(envSample.ambientC),
        backgroundC: round1(envSample.ambientC - envSample.heatC),
        heatC: round1(envSample.heatC),
        rain01: round3(envSample.rain01),
        shelter01: round3(envSample.shelter01),
        wind: Object.freeze({ x: round1(envSample.wind.x), z: round1(envSample.wind.z) }),
      }),
      food: Object.freeze({
        key: foodSubject.key,
        instanceId: dishUid,
        effectId: primaryFoodEffect?.effectId ?? null,
        sourceKey: primaryFoodEffect?.sourceKey ?? foodSubject.key,
        expiresAt: primaryFoodEffect?.expiresAt ?? null,
        remainingSec: state.remainingSec,
        plume: state.effect,
        intensity: round3(state.intensity),
        active: foodProjection.active,
        tags: foodProjection.tags,
      }),
      actor: Object.freeze({
        key: eater.key,
        id: EATER_ID,
        baseColdExposure: baseExposure.coldExposure,
        coldExposure: round3(actorProjection.values.coldExposure ?? baseExposure.coldExposure),
        baseHeatExposure: baseExposure.heatExposure,
        heatExposure: round3(actorProjection.values.heatExposure ?? baseExposure.heatExposure),
        active: actorProjection.active,
        tags: actorProjection.tags,
      }),
      bystander: Object.freeze({
        key: bystander.key,
        id: BYSTANDER_ID,
        coldExposure: round3(bystanderProjection.values.coldExposure ?? baseExposure.coldExposure),
        heatExposure: round3(bystanderProjection.values.heatExposure ?? baseExposure.heatExposure),
        active: bystanderProjection.active,
      }),
      lastFact,
      lastAction,
    });
  }

  function eat() {
    settle();
    sample();
    if (servingState.remaining <= 0) {
      lastAction = '展台样本份数已用完，请点击「重新上菜」。';
      sample();
      return Object.freeze({ ok: false, reason: 'dish_empty' });
    }
    const frame = makeFrame();
    const { eater } = buildActors();
    commandSeq += 1;
    const command = {
      actorId: EATER_ID,
      commandId: `preview_eat_${serveGeneration}_${commandSeq}`,
      dishUid,
      expectedRevision: servingState.revision,
    };
    let emittedFact = null;
    const result = commitServing({
      binding,
      command,
      state: servingState,
      transact(plan) {
        const receipt = recordServing(servingState, plan.command, servingState.receipts);
        return { ok: true, receipt, idempotentReplay: false };
      },
      factContext() {
        return { frame, food: foodSubject, actor: eater, actorId: EATER_ID, status: dishStatus };
      },
      onFact(fact) {
        emittedFact = fact;
      },
    });
    if (!result?.ok) {
      lastAction = '试吃未提交。';
      sample();
      return Object.freeze({ ok: false, reason: result?.reason || 'commit_failed' });
    }
    if (!emittedFact) {
      const built = servingFact(result, {
        frame,
        food: foodSubject,
        actor: eater,
        actorId: EATER_ID,
        status: dishStatus,
      });
      if (built && built.ok !== false) emittedFact = built;
    }
    lastFact = emittedFact;
    const edits = emittedFact ? consumptionEdits(emittedFact) : [];
    if (Array.isArray(edits) && edits.length > 0) {
      const reduced = compiledStatuses.reduce(actorRows, edits, frame);
      if (reduced?.ok) {
        actorRows = reduced.rows;
        const applied = edits[0];
        const effectName = applied.effectId === 'actor.warmth' ? '独立保暖' : '独立消暑';
        lastAction = `试吃成功：获得${effectName}（剩余 ${Math.ceil(applied.durationSec)} 秒）`;
      } else {
        lastAction = '试吃已记录，状态未更新。';
      }
    } else {
      lastAction = '菜品已回常温，试吃不会产生额外保暖或消暑效果。';
    }
    sample();
    return Object.freeze({
      ok: true,
      fact: lastFact,
      appliedEffects: Array.isArray(edits) ? edits : [],
      remainingPortions: servingState.remaining,
    });
  }

  function selectEnvironment(presetId) {
    const match = presets.find((p) => p.id === presetId);
    if (!match) return false;
    settle();
    preset = match;
    sample();
    return true;
  }

  function setElapsed(sec) {
    if (typeof sec !== 'number' || !Number.isFinite(sec) || sec < 0) return false;
    idleSince = null;
    elapsedSec = sec;
    tick += 1;
    sample();
    return true;
  }

  function formatStatusLine() {
    const envPart = envSample
      ? `${preset.label} ${formatTemp(envSample.ambientC)}` +
        (envSample.heatC > 0 ? `（含热源 +${formatTemp(envSample.heatC)}）` : '')
      : '';
    let dishPart;
    if (!state.remainingSec) dishPart = '菜品已回到常温';
    else if (!state.effect) dishPart = '温差不足';
    else dishPart = `${warm ? '热气' : '冷雾'}，剩余 ${Math.ceil(state.remainingSec)} 秒`;

    const actorEffect = actorProjection?.active?.[0] || null;
    const actorPart = actorEffect
      ? ` | ${actorEffect.effectId === 'actor.warmth' ? '保暖' : '消暑'} ${Math.ceil(actorEffect.remainingSec)} 秒`
      : '';
    return envPart ? `${envPart} | ${dishPart}${actorPart}` : `${dishPart}${actorPart}`;
  }

  converted.previewNote = warm
    ? `温热菜品，环境低于 ${thresholdC}℃ 时可见热气；可切换冷雨与炉边或试吃一份，查看独立保暖效果。`
    : `冰凉菜品，环境高于 ${thresholdC}℃ 时可见冷雾；可切换炉边与冷雨或试吃一份，查看独立消暑效果。`;

  initFreshDish({ resetActor: true });

  converted.stage = {
    get active() {
      return Boolean(state.effect);
    },
    get state() {
      return state;
    },
    get environment() {
      return envSample;
    },
    get inspection() {
      return inspection;
    },
    get status() {
      return formatStatusLine();
    },
    choices: presets.map((item) => [
      item.label,
      () => {
        settle();
        preset = item;
        sample();
      },
    ]),
    commands: [
      ['试吃一份', () => eat()],
      ['最后十秒', () => setElapsed(Math.max(0, durationSec - 10))],
      ['到期', () => setElapsed(durationSec)],
      [
        '重新上菜',
        () => {
          idleSince = null;
          elapsedSec = 0;
          tick += 1;
          initFreshDish({ resetActor: true });
          sample();
        },
      ],
    ],
    eat,
    selectEnvironment,
    setElapsed,
    reset() {
      paused = false;
      idleSince = null;
      elapsedSec = 0;
      tick += 1;
      preset = presets[0];
      initFreshDish({ resetActor: true });
      sample();
    },
    setSuspended(value) {
      settle();
      paused = Boolean(value);
      sample();
    },
    advance(dt) {
      const hasActorActive = Boolean(actorProjection?.active?.length);
      if (paused || (!state.effect && !hasActorActive)) return;
      if (!(dt > 0) || !Number.isFinite(dt)) return;
      elapsedSec += dt;
      tick += 1;
      sample();
    },
  };

  const dispose = converted.dispose;
  converted.dispose = () => {
    preview.dispose();
    dispose();
  };
}
