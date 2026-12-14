/**
 * @file src/core/HiddenLuckService.js
 * Private Hidden Fortune / Luck System for Chronicles of the Cinder Crown.
 *
 * Design philosophy:
 * - Stored privately on `CharacterPassport.hiddenFortune` as an internal multi-axis vector
 *   (`baseLuck`, `karmaStreak`, `blessingShift`, `fateTurbulence`, `misfortuneDebt`).
 * - STRICT UI PRIVACY: `getPublicFortuneView()` NEVER exposes raw numbers or hidden stats.
 *   Fortune-tellers, shrines, and rumors only express one of 5 subtle i18n-keyed omen bands
 *   with grounded, natural flavor text.
 * - Subtly shapes BOTH random encounter generation (`computeEncounterGenerationBias`) AND
 *   how active events unfold (`evaluateEventDevelopmentTwist`):
 *   - Favorable fortune nudges serendipitous clues, hidden third branches, and wandering masters.
 *   - Unfavorable / turbulent fortune opens vivid grim twists (cursed relic detours, rival
 *     escalations, unstable anomalies) so even low luck creates memorable stories and rare rewards.
 * - Mean-reverting karmic drift (`recordOutcomeEcho`) prevents permanent lockouts or runaway jackpots.
 */

import { computeDeterministicHash128 } from './IdentityIds.js';
import { DEFAULT_RARITY_TUNING_PROFILE } from './RarityTuningConfig.js';
import { defaultI18n } from '../i18n/index.js';

export const HIDDEN_FORTUNE_VERSION = 1;

export const FORTUNE_OMEN_BANDS = Object.freeze([
  'quiet_stars',
  'warm_breeze',
  'keen_wind',
  'gilded_omen',
  'storm_shadow',
]);

export const FORTUNE_OMEN_METADATA = Object.freeze({
  quiet_stars: Object.freeze({
    omenBand: 'quiet_stars',
    labelKey: 'fortune.omen.quiet_stars.label',
    labelZh: '星象沉静',
    labelEn: 'Quiet Stars',
    readingKey: 'fortune.omen.quiet_stars.reading',
    readingZh: '今日风平星稳，道路如常，循步而行自有本分收获。',
    readingEn: 'The stars rest still tonight. Steady roads bring earned, honest returns.',
  }),
  warm_breeze: Object.freeze({
    omenBand: 'warm_breeze',
    labelKey: 'fortune.omen.warm_breeze.label',
    labelZh: '和风顺途',
    labelEn: 'Warm Breeze',
    readingKey: 'fortune.omen.warm_breeze.reading',
    readingZh: '檐下风暖，行旅顺遂，留心街巷闲谈或许能遇上合拍的人。',
    readingEn: 'A warm breeze follows your steps. Casual talk along the road may point somewhere worthwhile.',
  }),
  keen_wind: Object.freeze({
    omenBand: 'keen_wind',
    labelKey: 'fortune.omen.keen_wind.label',
    labelZh: '风向微起',
    labelEn: 'Keen Wind',
    readingKey: 'fortune.omen.keen_wind.reading',
    readingZh: '云脚渐移，山道与港口皆有异动，多看一眼岔路不会吃亏。',
    readingEn: 'Shifting gusts stir the passes and quays. Glancing down side trails could pay off.',
  }),
  gilded_omen: Object.freeze({
    omenBand: 'gilded_omen',
    labelKey: 'fortune.omen.gilded_omen.label',
    labelZh: '金芒隐现',
    labelEn: 'Gilded Omen',
    readingKey: 'fortune.omen.gilded_omen.reading',
    readingZh: '晨光透云而落，近期容易撞见难得一遇的机缘与稀客。',
    readingEn: 'Clear light breaks through the clouds. Rare company and uncommon finds draw near.',
  }),
  storm_shadow: Object.freeze({
    omenBand: 'storm_shadow',
    labelKey: 'fortune.omen.storm_shadow.label',
    labelZh: '暗云压檐',
    labelEn: 'Storm Shadow',
    readingKey: 'fortune.omen.storm_shadow.reading',
    readingZh: '低云聚在远山，前路多半横生波折，但险处往往埋着旁人不敢碰的旧物。',
    readingEn: 'Low clouds gather on the ridge. Expect sharp turns ahead, along with sealed secrets others avoid.',
  }),
});

export const EVENT_TWIST_DEFINITIONS = Object.freeze({
  none: Object.freeze({
    twistKind: 'none',
    polarity: 'neutral',
    titleKey: 'fortune.twist.none.title',
    titleZh: '循常推进',
    hintKey: 'fortune.twist.none.hint',
    hintZh: '事态按原有脉络展开。',
    unlockedBranchTag: null,
    rewardOpportunityBonus: 0,
    riskModifier: 0,
  }),
  serendipitous_clue: Object.freeze({
    twistKind: 'serendipitous_clue',
    polarity: 'serendipitous',
    titleKey: 'fortune.twist.serendipitous_clue.title',
    titleZh: '偶得隐秘物证',
    hintKey: 'fortune.twist.serendipitous_clue.hint',
    hintZh: '角落里遗落的旧账页或足迹拼出了关键缺口。',
    unlockedBranchTag: 'branch_serendipitous_clue',
    rewardOpportunityBonus: 0.12,
    riskModifier: -0.05,
  }),
  hidden_third_branch: Object.freeze({
    twistKind: 'hidden_third_branch',
    polarity: 'serendipitous',
    titleKey: 'fortune.twist.hidden_third_branch.title',
    titleZh: '柳暗花明新路',
    hintKey: 'fortune.twist.hidden_third_branch.hint',
    hintZh: '原本非此即彼的局面露出了两全其美的第三条解法。',
    unlockedBranchTag: 'branch_hidden_third_way',
    rewardOpportunityBonus: 0.20,
    riskModifier: 0,
  }),
  wandering_master_intervention: Object.freeze({
    twistKind: 'wandering_master_intervention',
    polarity: 'serendipitous',
    titleKey: 'fortune.twist.wandering_master.title',
    titleZh: '游方匠师相助',
    hintKey: 'fortune.twist.wandering_master.hint',
    hintZh: '途经此地的老行家或商队掌柜恰好认出了门道，愿顺手搭一把手。',
    unlockedBranchTag: 'branch_wandering_master',
    rewardOpportunityBonus: 0.18,
    riskModifier: -0.08,
  }),
  cursed_relic_detour: Object.freeze({
    twistKind: 'cursed_relic_detour',
    polarity: 'grim',
    titleKey: 'fortune.twist.cursed_relic_detour.title',
    titleZh: '暗印遗藏裂隙',
    hintKey: 'fortune.twist.cursed_relic_detour.hint',
    hintZh: '意外塌陷或旧封印松动露出险峻密室，高风险背后藏着罕见暗器或古物。',
    unlockedBranchTag: 'branch_cursed_treasure_detour',
    rewardOpportunityBonus: 0.24,
    riskModifier: 0.28,
  }),
  rival_faction_escalation: Object.freeze({
    twistKind: 'rival_faction_escalation',
    polarity: 'grim',
    titleKey: 'fortune.twist.rival_escalation.title',
    titleZh: '半路劲敌横插',
    hintKey: 'fortune.twist.rival_escalation.hint',
    hintZh: '不速之客提前盯上了同一目标，周旋反制将开启更丰厚的险中求胜分支。',
    unlockedBranchTag: 'branch_rival_counterplay',
    rewardOpportunityBonus: 0.20,
    riskModifier: 0.22,
  }),
  unstable_anomaly_surge: Object.freeze({
    twistKind: 'unstable_anomaly_surge',
    polarity: 'grim',
    titleKey: 'fortune.twist.anomaly_surge.title',
    titleZh: '天时异象骤起',
    hintKey: 'fortune.twist.anomaly_surge.hint',
    hintZh: '风候与生态忽然突变，原本寻常的采集或追踪转而引出罕见变种。',
    unlockedBranchTag: 'branch_volatile_rare_specimen',
    rewardOpportunityBonus: 0.22,
    riskModifier: 0.18,
  }),
});

export const OUTCOME_ECHO_TYPES = Object.freeze([
  'dry_streak',
  'missed_clue',
  'grim_setback',
  'cursed_cost',
  'minor_find',
  'rare_find',
  'mythic_jackpot',
  'heirloom_claim',
  'shrine_blessing',
  'festival_toast',
  'ominous_pact',
  'cursed_artifact',
  'world_day_tick',
]);

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function round4(v) {
  return Math.round(v * 10000) / 10000;
}

function createSeededFloatRng(seedString) {
  const hex = computeDeterministicHash128(`cinder:fortune_rng:v1:${seedString}`);
  let state = parseInt(hex.slice(0, 8), 16) >>> 0;
  if (state === 0) state = 0x6d2b79f5;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function resolveFloatDraw(seedOrRng) {
  if (typeof seedOrRng === 'function') return seedOrRng;
  if (seedOrRng && typeof seedOrRng.nextFloat === 'function') return () => seedOrRng.nextFloat();
  if (seedOrRng && typeof seedOrRng.next === 'function') return () => seedOrRng.next();
  if (typeof seedOrRng === 'string' || typeof seedOrRng === 'number') {
    return createSeededFloatRng(String(seedOrRng));
  }
  return () => {
    if (
      typeof globalThis !== 'undefined' &&
      globalThis.crypto &&
      typeof globalThis.crypto.getRandomValues === 'function'
    ) {
      const buf = new Uint32Array(1);
      globalThis.crypto.getRandomValues(buf);
      return buf[0] / 4294967296;
    }
    return Math.random();
  };
}

function normalizeFortuneVector(fortune) {
  const src = fortune && typeof fortune === 'object' ? fortune : {};
  return {
    version: HIDDEN_FORTUNE_VERSION,
    baseLuck: clamp(Number(src.baseLuck) || 0, -1.0, 1.0),
    karmaStreak: clamp(Number(src.karmaStreak) || 0, -1.0, 1.0),
    blessingShift: clamp(Number(src.blessingShift) || 0, -0.5, 0.5),
    fateTurbulence: clamp(Number(src.fateTurbulence ?? 0.35), 0.0, 1.0),
    misfortuneDebt: clamp(Number(src.misfortuneDebt) || 0, 0.0, 1.0),
    echoCount: Math.max(0, Math.floor(Number(src.echoCount) || 0)),
    lastOutcomeTag: typeof src.lastOutcomeTag === 'string' && src.lastOutcomeTag.trim()
      ? src.lastOutcomeTag.trim()
      : 'none',
  };
}

/**
 * Private internal composite luck index in [-1, +1].
 * Never exported to UI layers directly.
 */
function computeInternalEffectiveLuck(fortune) {
  const f = normalizeFortuneVector(fortune);
  const raw =
    f.baseLuck * 0.55 +
    f.karmaStreak * 0.25 +
    f.blessingShift * 0.45 +
    f.misfortuneDebt * 0.35;
  return clamp(raw, -1.0, 1.0);
}

/**
 * Creates a brand-new private `hiddenFortune` vector for a `CharacterPassport`.
 * `baseLuck` follows a centered bell curve around 0.0 so most characters start near neutral
 * while rare characters naturally carry bright or turbulent stars.
 *
 * @param {string | number | Function | { nextFloat?: Function, next?: Function }} [seedOrRng]
 */
export function createInitialHiddenFortune(seedOrRng) {
  const next = resolveFloatDraw(seedOrRng);
  // 3-sample Irwin-Hall centered bell curve mapped into [-0.85, +0.85]
  const u1 = clamp(Number(next()) || 0, 0, 0.999999);
  const u2 = clamp(Number(next()) || 0, 0, 0.999999);
  const u3 = clamp(Number(next()) || 0, 0, 0.999999);
  const centered = ((u1 + u2 + u3) / 3 - 0.5) * 2.0 * 0.85;

  const t1 = clamp(Number(next()) || 0, 0, 0.999999);
  const t2 = clamp(Number(next()) || 0, 0, 0.999999);
  const turbulence = 0.15 + ((t1 + t2) / 2) * 0.60;

  return Object.freeze({
    version: HIDDEN_FORTUNE_VERSION,
    baseLuck: round4(clamp(centered, -1.0, 1.0)),
    karmaStreak: 0,
    blessingShift: 0,
    fateTurbulence: round4(clamp(turbulence, 0.0, 1.0)),
    misfortuneDebt: 0,
    echoCount: 0,
    lastOutcomeTag: 'none',
  });
}

/**
 * Produces the ONLY player-facing view of hidden fortune (for fortune-tellers, shrines, rumors).
 * STRICT PRIVACY INVARIANT: contains ZERO raw numbers, ZERO numeric scores, ZERO internal vector fields.
 *
 * @param {object} fortune Private CharacterPassport.hiddenFortune
 * @param {object} [options]
 * @param {'shrine' | 'fortune_teller' | 'traveler_hint'} [options.sourceTone='shrine']
 * @param {object} [options.i18n=defaultI18n]
 */
export function getPublicFortuneView(fortune, options = {}) {
  const f = normalizeFortuneVector(fortune);
  const effective = computeInternalEffectiveLuck(f);
  const i18n = options?.i18n || defaultI18n;
  const sourceTone =
    options?.sourceTone === 'fortune_teller' || options?.sourceTone === 'traveler_hint'
      ? options.sourceTone
      : 'shrine';

  let omenBand = 'quiet_stars';
  if (effective <= -0.32 || (effective <= -0.15 && f.fateTurbulence >= 0.65)) {
    omenBand = 'storm_shadow';
  } else if (effective >= 0.38) {
    omenBand = 'gilded_omen';
  } else if (f.fateTurbulence >= 0.62 || effective >= 0.20) {
    omenBand = 'keen_wind';
  } else if (effective >= 0.04) {
    omenBand = 'warm_breeze';
  }

  const meta = FORTUNE_OMEN_METADATA[omenBand];
  const locale = typeof i18n?.getLocale === 'function' ? i18n.getLocale() : 'zh-CN';
  const fallbackLabel = locale.startsWith('en') ? meta.labelEn : meta.labelZh;
  const fallbackReading = locale.startsWith('en') ? meta.readingEn : meta.readingZh;

  const labelText = typeof i18n?.t === 'function' ? i18n.t(meta.labelKey, null, fallbackLabel) : fallbackLabel;
  const readingText = typeof i18n?.t === 'function' ? i18n.t(meta.readingKey, null, fallbackReading) : fallbackReading;

  return Object.freeze({
    omenBand,
    labelKey: meta.labelKey,
    labelText,
    readingKey: meta.readingKey,
    readingText,
    sourceTone,
  });
}

/**
 * Pure deterministic hook that subtly biases random encounter selection weights and
 * rare-variant / color-morph spawn chances within world rarity budgets.
 *
 * @param {object} fortune
 * @param {object} [encounterSpec]
 * @param {number} [encounterSpec.tier=1]
 * @param {boolean} [encounterSpec.isRareVariant=false]
 * @param {boolean} [encounterSpec.colorMorphCandidate=false]
 * @param {number} [encounterSpec.remainingBudget] When <= 0, bias collapses to 0 so budget is never exceeded
 * @param {object} [rarityTuning=DEFAULT_RARITY_TUNING_PROFILE]
 */
export function computeEncounterGenerationBias(
  fortune,
  encounterSpec = {},
  rarityTuning = DEFAULT_RARITY_TUNING_PROFILE
) {
  const f = normalizeFortuneVector(fortune);
  const spec = encounterSpec && typeof encounterSpec === 'object' ? encounterSpec : {};
  const tuning = rarityTuning || DEFAULT_RARITY_TUNING_PROFILE;

  const tier = clamp(Math.round(Number(spec.tier ?? 1)), 0, 4);
  const tierCfg = tuning.encounterTiers?.[tier] ?? DEFAULT_RARITY_TUNING_PROFILE.encounterTiers[tier];
  const clamps = tuning.luckClamps ?? DEFAULT_RARITY_TUNING_PROFILE.luckClamps;

  if (spec.remainingBudget !== undefined && Number(spec.remainingBudget) <= 0) {
    return Object.freeze({
      effectiveTier: tier,
      budgetExhausted: true,
      weightMultiplier: 0,
      rareVariantMultiplier: 0,
      colorMorphChanceBonus: 0,
      clueVisibilityBonus: 0,
    });
  }

  const effectiveLuck = computeInternalEffectiveLuck(f);
  const directionalSign = tier === 0 ? -0.35 : 1.0;
  const turbulenceLift = tier >= 2 ? f.fateTurbulence * tierCfg.luckSensitivity * 0.16 : 0;

  const rawWeightMult = 1.0 + effectiveLuck * tierCfg.luckSensitivity * directionalSign + turbulenceLift;
  const weightMultiplier = round4(
    clamp(rawWeightMult, clamps.minEffectiveWeightMultiplier, clamps.maxEffectiveWeightMultiplier)
  );

  const variantBase =
    1.0 +
    effectiveLuck * (spec.isRareVariant ? 0.38 : 0.24) +
    (f.fateTurbulence - 0.35) * 0.20;
  const rareVariantMultiplier = round4(
    clamp(variantBase, clamps.minRareVariantMultiplier, clamps.maxRareVariantMultiplier)
  );

  const colorMorphChanceBonus = spec.colorMorphCandidate
    ? round4(clamp(effectiveLuck * 0.045 + f.fateTurbulence * 0.015, -0.02, 0.06))
    : 0;

  const clueVisibilityBonus = round4(clamp(effectiveLuck * 0.14 + f.misfortuneDebt * 0.06, -0.10, 0.20));

  return Object.freeze({
    effectiveTier: tier,
    budgetExhausted: false,
    weightMultiplier,
    rareVariantMultiplier,
    colorMorphChanceBonus,
    clueVisibilityBonus,
  });
}

/**
 * Pure deterministic hook evaluating mid-event development twists.
 * - Positive fortune + accumulated misfortuneDebt favors serendipitous turns (clue, hidden 3rd branch,
 *   wandering master intervention).
 * - Low fortune OR elevated fateTurbulence opens vivid grim twists (cursed relic detour, rival
 *   faction escalation, unstable anomaly surge) so bad luck creates high-stakes stories and unique loot!
 *
 * @param {object} fortune
 * @param {object} [eventContext]
 * @param {number} [eventContext.tier=1]
 * @param {'investigation' | 'climax' | 'resolution' | 'craft'} [eventContext.stage='investigation']
 * @param {'adventure' | 'life' | 'social'} [eventContext.domain='adventure']
 * @param {boolean} [eventContext.allowGrimTwist=true]
 * @param {Function | { nextFloat?: Function, next?: Function }} [rng]
 * @param {object} [rarityTuning=DEFAULT_RARITY_TUNING_PROFILE]
 */
export function evaluateEventDevelopmentTwist(
  fortune,
  eventContext = {},
  rng = null,
  rarityTuning = DEFAULT_RARITY_TUNING_PROFILE
) {
  const f = normalizeFortuneVector(fortune);
  const ctx = eventContext && typeof eventContext === 'object' ? eventContext : {};
  const tuning = rarityTuning || DEFAULT_RARITY_TUNING_PROFILE;
  const clamps = tuning.luckClamps ?? DEFAULT_RARITY_TUNING_PROFILE.luckClamps;

  const tier = clamp(Math.round(Number(ctx.tier ?? 1)), 0, 4);
  const stage = typeof ctx.stage === 'string' ? ctx.stage : 'investigation';
  const domain = typeof ctx.domain === 'string' ? ctx.domain : 'adventure';
  const allowGrimTwist = ctx.allowGrimTwist !== false;

  const next = resolveFloatDraw(
    rng ||
      `twist:${ctx.encounterId || 'anon'}:${tier}:${stage}:${f.echoCount}:${f.baseLuck}`
  );

  const effectiveLuck = computeInternalEffectiveLuck(f);
  const tierFactor = 0.75 + tier * 0.15;

  const rawSerendipityChance =
    clamps.baseSerendipityChance * tierFactor +
    Math.max(0, effectiveLuck) * 0.16 +
    f.misfortuneDebt * 0.08;

  const rawGrimChance = allowGrimTwist
    ? clamps.baseGrimTwistChance * tierFactor +
      Math.max(0, -effectiveLuck) * 0.18 +
      Math.max(0, f.fateTurbulence - 0.30) * 0.16
    : 0;

  // Cap combined trigger chance so normal authored branches remain the backbone
  const maxCombined = clamps.maxTwistTriggerChance ?? 0.42;
  const combined = rawSerendipityChance + rawGrimChance;
  const scale = combined > maxCombined && combined > 0 ? maxCombined / combined : 1.0;

  const serendipityChance = clamp(rawSerendipityChance * scale, 0, maxCombined);
  const grimChance = clamp(rawGrimChance * scale, 0, maxCombined);

  const rollTrigger = clamp(Number(next()) || 0, 0, 0.999999);
  const rollPick = clamp(Number(next()) || 0, 0, 0.999999);

  let chosenDef = EVENT_TWIST_DEFINITIONS.none;

  if (rollTrigger < serendipityChance) {
    if (stage === 'investigation' && rollPick < 0.48) {
      chosenDef = EVENT_TWIST_DEFINITIONS.serendipitous_clue;
    } else if (domain === 'life' || stage === 'craft') {
      chosenDef =
        rollPick < 0.55
          ? EVENT_TWIST_DEFINITIONS.wandering_master_intervention
          : EVENT_TWIST_DEFINITIONS.hidden_third_branch;
    } else if (rollPick < 0.34) {
      chosenDef = EVENT_TWIST_DEFINITIONS.serendipitous_clue;
    } else if (rollPick < 0.68) {
      chosenDef = EVENT_TWIST_DEFINITIONS.hidden_third_branch;
    } else {
      chosenDef = EVENT_TWIST_DEFINITIONS.wandering_master_intervention;
    }
  } else if (rollTrigger < serendipityChance + grimChance) {
    if (domain === 'life' && rollPick < 0.52) {
      chosenDef = EVENT_TWIST_DEFINITIONS.unstable_anomaly_surge;
    } else if (rollPick < 0.38) {
      chosenDef = EVENT_TWIST_DEFINITIONS.cursed_relic_detour;
    } else if (rollPick < 0.72) {
      chosenDef = EVENT_TWIST_DEFINITIONS.rival_faction_escalation;
    } else {
      chosenDef = EVENT_TWIST_DEFINITIONS.unstable_anomaly_surge;
    }
  }

  return Object.freeze({
    triggered: chosenDef.twistKind !== 'none',
    twistKind: chosenDef.twistKind,
    polarity: chosenDef.polarity,
    titleKey: chosenDef.titleKey,
    titleZh: chosenDef.titleZh,
    hintKey: chosenDef.hintKey,
    hintZh: chosenDef.hintZh,
    unlockedBranchTag: chosenDef.unlockedBranchTag,
    rewardOpportunityBonus: chosenDef.rewardOpportunityBonus,
    riskModifier: chosenDef.riskModifier,
    stage,
    domain,
    tier,
  });
}

/**
 * Applies subtle, mean-reverting karmic drift after an encounter or world outcome.
 * Pure function: returns a brand-new frozen fortune vector without mutating the input.
 * Note: `baseLuck` is a permanent character trait and is never overwritten by routine echoes.
 *
 * @param {object} fortune
 * @param {string} outcomeType
 * @param {object} [options]
 * @param {number} [options.magnitude=1.0] Optional intensity multiplier in [0.25, 2.0]
 */
export function recordOutcomeEcho(fortune, outcomeType, options = {}) {
  const f = normalizeFortuneVector(fortune);
  const mag = clamp(Number(options?.magnitude ?? 1.0) || 1.0, 0.25, 2.0);
  const tag = typeof outcomeType === 'string' && outcomeType.trim() ? outcomeType.trim() : 'minor_find';

  let karmaStreak = f.karmaStreak;
  let blessingShift = f.blessingShift;
  let fateTurbulence = f.fateTurbulence;
  let misfortuneDebt = f.misfortuneDebt;

  switch (tag) {
    case 'dry_streak':
    case 'missed_clue':
      misfortuneDebt += 0.12 * mag;
      karmaStreak += 0.08 * mag;
      blessingShift *= 0.92;
      break;
    case 'grim_setback':
    case 'cursed_cost':
      misfortuneDebt += 0.18 * mag;
      karmaStreak += 0.10 * mag;
      fateTurbulence += 0.05 * mag;
      break;
    case 'minor_find':
      karmaStreak *= 0.85;
      blessingShift *= 0.88;
      misfortuneDebt = Math.max(0, misfortuneDebt - 0.05 * mag);
      break;
    case 'rare_find':
      karmaStreak = karmaStreak * 0.78 - 0.12 * mag;
      misfortuneDebt = Math.max(0, misfortuneDebt - 0.30 * mag);
      blessingShift *= 0.75;
      break;
    case 'mythic_jackpot':
    case 'heirloom_claim':
      karmaStreak = karmaStreak * 0.65 - 0.28 * mag;
      misfortuneDebt = Math.max(0, misfortuneDebt - 0.65 * mag);
      blessingShift *= 0.50;
      fateTurbulence = fateTurbulence * 0.90 + 0.03;
      break;
    case 'shrine_blessing':
    case 'festival_toast':
      blessingShift += 0.18 * mag;
      fateTurbulence *= 0.94;
      break;
    case 'ominous_pact':
    case 'cursed_artifact':
      blessingShift -= 0.18 * mag;
      fateTurbulence += 0.12 * mag;
      break;
    case 'world_day_tick':
      karmaStreak *= 0.88;
      blessingShift *= 0.82;
      fateTurbulence = 0.35 + (fateTurbulence - 0.35) * 0.92;
      break;
    default:
      karmaStreak *= 0.92;
      blessingShift *= 0.92;
      break;
  }

  return Object.freeze({
    version: HIDDEN_FORTUNE_VERSION,
    baseLuck: round4(f.baseLuck),
    karmaStreak: round4(clamp(karmaStreak, -1.0, 1.0)),
    blessingShift: round4(clamp(blessingShift, -0.5, 0.5)),
    fateTurbulence: round4(clamp(fateTurbulence, 0.0, 1.0)),
    misfortuneDebt: round4(clamp(misfortuneDebt, 0.0, 1.0)),
    echoCount: f.echoCount + 1,
    lastOutcomeTag: tag,
  });
}

/**
 * Stateful-configuration wrapper over the pure Hidden Luck / Fortune functions.
 * Holds a reference to a tunable `rarityTuning` profile and optional `i18n` service.
 */
export class HiddenLuckService {
  /**
   * @param {object} [options]
   * @param {object} [options.rarityTuning=DEFAULT_RARITY_TUNING_PROFILE]
   * @param {object} [options.i18n=defaultI18n]
   */
  constructor(options = {}) {
    this._rarityTuning = options.rarityTuning || DEFAULT_RARITY_TUNING_PROFILE;
    this._i18n = options.i18n || defaultI18n;
  }

  get rarityTuning() {
    return this._rarityTuning;
  }

  setRarityTuning(nextProfile) {
    if (!nextProfile || typeof nextProfile !== 'object') {
      throw new TypeError('HiddenLuckService.setRarityTuning requires a rarity tuning profile');
    }
    this._rarityTuning = nextProfile;
  }

  createInitialFortune(seedOrRng) {
    return createInitialHiddenFortune(seedOrRng);
  }

  getPublicFortuneView(fortune, options = {}) {
    return getPublicFortuneView(fortune, { i18n: this._i18n, ...options });
  }

  computeEncounterGenerationBias(fortune, encounterSpec = {}, rarityTuningOverride = null) {
    return computeEncounterGenerationBias(fortune, encounterSpec, rarityTuningOverride || this._rarityTuning);
  }

  evaluateEventDevelopmentTwist(fortune, eventContext = {}, rng = null, rarityTuningOverride = null) {
    return evaluateEventDevelopmentTwist(
      fortune,
      eventContext,
      rng,
      rarityTuningOverride || this._rarityTuning
    );
  }

  recordOutcomeEcho(fortune, outcomeType, options = {}) {
    return recordOutcomeEcho(fortune, outcomeType, options);
  }
}

export function createHiddenLuckService(options = {}) {
  return new HiddenLuckService(options);
}
