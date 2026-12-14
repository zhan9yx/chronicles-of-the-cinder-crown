/**
 * @file src/controllers/InteractionResolver.js
 * W6-A3 Unified Contextual Focus & Interaction Resolver (Astra §6.4.2 & §6.4.3).
 *
 * Shared identically by Keyboard [F], Left-Click primary action, and Gamepad [A]:
 * 1. Tier 1 (FOCUSED): Explicitly focused / HUD-locked target (deterministic execution)
 * 2. Tier 2 (INTERACTABLE): Highest-scoring valid nearby interactable (NPC, door, chest,
 *    workbench, mount, ship helm, furniture, pickup, etc.)
 * 3. Tier 3 (WATER_OR_RESOURCE): Water fishing / resource gathering ONLY when facing
 *    and adjacent to a valid water edge or resource node (zero rogue fishing fallback).
 */

const FALLBACK_INTERACTION_RADII = Object.freeze({
  pickup: 1.25,
  loot: 1.25,
  drop: 1.25,
  door: 1.4,
  chest: 1.4,
  loot_chest: 1.4,
  container: 1.4,
  workbench: 1.6,
  crafting: 1.6,
  forge: 1.6,
  alchemy: 1.6,
  cooking: 1.6,
  table: 1.6,
  furniture: 1.6,
  shop_furniture: 1.8,
  farm_plot: 1.8,
  mount: 1.5,
  pet: 1.5,
  ship_helm: 2.0,
  instrument: 1.6,
  npc: 2.2,
  dialogue: 2.2,
  merchant: 2.2,
  shop: 2.2,
  trader: 2.2,
  water: 3.0,
  water_edge: 3.0,
  fishing: 3.0,
  fishing_spot: 3.0,
  ore: 2.2,
  ore_vein: 2.2,
  resource: 2.2,
  resource_node: 2.2,
  default: 2.0,
});

export const INTERACTION_TARGET_TIERS = Object.freeze({
  FOCUSED: 'focused',
  INTERACTABLE: 'interactable',
  WATER_OR_RESOURCE: 'water_or_resource',
});

const WATER_OR_RESOURCE_KINDS = new Set([
  'water',
  'water_edge',
  'fishing',
  'fishing_spot',
  'resource',
  'resource_node',
  'ore',
  'ore_vein',
  'herb',
  'timber',
  'gather',
  'forage',
]);

const COMBAT_ENV_KINDS = new Set([
  'door',
  'lever',
  'mechanism',
  'trap',
  'barrel',
  'brazier',
  'ladder',
  'climbable',
  'portal',
  'switch',
]);

const PLACEMENT_FARM_KINDS = new Set([
  'furniture',
  'shop_furniture',
  'farm_plot',
  'crop',
  'planter',
  'placement_item',
  'stall',
]);

export const DEFAULT_INTERACTION_VERBS = Object.freeze({
  npc: Object.freeze({ verbId: 'talk', verbLabel: '交谈', i18nKey: 'interact.verb.talk', fallbackTargetLabel: '人物' }),
  dialogue: Object.freeze({ verbId: 'talk', verbLabel: '交谈', i18nKey: 'interact.verb.talk', fallbackTargetLabel: '人物' }),
  merchant: Object.freeze({ verbId: 'talk', verbLabel: '交谈', i18nKey: 'interact.verb.talk', fallbackTargetLabel: '商人' }),
  trader: Object.freeze({ verbId: 'talk', verbLabel: '交谈', i18nKey: 'interact.verb.talk', fallbackTargetLabel: '商旅' }),
  shop: Object.freeze({ verbId: 'shop', verbLabel: '光顾', i18nKey: 'interact.verb.shop', fallbackTargetLabel: '商铺' }),
  chest: Object.freeze({ verbId: 'loot', verbLabel: '搜刮', i18nKey: 'interact.verb.loot', fallbackTargetLabel: '宝箱' }),
  loot_chest: Object.freeze({ verbId: 'loot', verbLabel: '搜刮', i18nKey: 'interact.verb.loot', fallbackTargetLabel: '宝箱' }),
  container: Object.freeze({ verbId: 'loot', verbLabel: '搜刮', i18nKey: 'interact.verb.loot', fallbackTargetLabel: '容器' }),
  pickup: Object.freeze({ verbId: 'pickup', verbLabel: '拾取', i18nKey: 'interact.verb.pickup', fallbackTargetLabel: '物品' }),
  loot: Object.freeze({ verbId: 'pickup', verbLabel: '拾取', i18nKey: 'interact.verb.pickup', fallbackTargetLabel: '战利品' }),
  door: Object.freeze({ verbId: 'toggle_door', verbLabel: '开关', i18nKey: 'interact.verb.door', fallbackTargetLabel: '门扉' }),
  table: Object.freeze({ verbId: 'sit', verbLabel: '入座', i18nKey: 'interact.verb.sit', fallbackTargetLabel: '餐桌' }),
  workbench: Object.freeze({ verbId: 'craft', verbLabel: '使用', i18nKey: 'interact.verb.craft', fallbackTargetLabel: '工作台' }),
  forge: Object.freeze({ verbId: 'forge', verbLabel: '打开锻造', i18nKey: 'interact.verb.forge', fallbackTargetLabel: '高炉' }),
  alchemy: Object.freeze({ verbId: 'alchemy', verbLabel: '炼制', i18nKey: 'interact.verb.alchemy', fallbackTargetLabel: '炼金台' }),
  cooking: Object.freeze({ verbId: 'cook', verbLabel: '烹饪', i18nKey: 'interact.verb.cook', fallbackTargetLabel: '灶台' }),
  mount: Object.freeze({ verbId: 'mount', verbLabel: '骑乘', i18nKey: 'interact.verb.mount', fallbackTargetLabel: '坐骑' }),
  pet: Object.freeze({ verbId: 'pet', verbLabel: '互动', i18nKey: 'interact.verb.pet', fallbackTargetLabel: '伙伴' }),
  ship_helm: Object.freeze({ verbId: 'helm', verbLabel: '掌舵', i18nKey: 'interact.verb.helm', fallbackTargetLabel: '船舵' }),
  instrument: Object.freeze({ verbId: 'play', verbLabel: '演奏', i18nKey: 'interact.verb.play', fallbackTargetLabel: '乐器' }),
  furniture: Object.freeze({ verbId: 'use_furniture', verbLabel: '使用', i18nKey: 'interact.verb.furniture', fallbackTargetLabel: '家具' }),
  shop_furniture: Object.freeze({ verbId: 'edit_furniture', verbLabel: '编辑', i18nKey: 'interact.verb.editFurniture', fallbackTargetLabel: '商铺家具' }),
  farm_plot: Object.freeze({ verbId: 'tend_farm', verbLabel: '照料农田', i18nKey: 'interact.verb.tendFarm', fallbackTargetLabel: '农田' }),
  crop: Object.freeze({ verbId: 'harvest', verbLabel: '收获', i18nKey: 'interact.verb.harvest', fallbackTargetLabel: '作物' }),
  lever: Object.freeze({ verbId: 'pull_lever', verbLabel: '拉动', i18nKey: 'interact.verb.lever', fallbackTargetLabel: '机关' }),
  mechanism: Object.freeze({ verbId: 'activate', verbLabel: '操作', i18nKey: 'interact.verb.mechanism', fallbackTargetLabel: '机关' }),
  enemy: Object.freeze({ verbId: 'inspect', verbLabel: '观察', i18nKey: 'interact.verb.inspect', fallbackTargetLabel: '敌对目标' }),
  water: Object.freeze({ verbId: 'fish', verbLabel: '垂钓', i18nKey: 'interact.verb.fish', fallbackTargetLabel: '水域' }),
  water_edge: Object.freeze({ verbId: 'fish', verbLabel: '垂钓', i18nKey: 'interact.verb.fish', fallbackTargetLabel: '水域' }),
  fishing: Object.freeze({ verbId: 'fish', verbLabel: '垂钓', i18nKey: 'interact.verb.fish', fallbackTargetLabel: '钓点' }),
  fishing_spot: Object.freeze({ verbId: 'fish', verbLabel: '垂钓', i18nKey: 'interact.verb.fish', fallbackTargetLabel: '钓点' }),
  ore: Object.freeze({ verbId: 'mine', verbLabel: '采集', i18nKey: 'interact.verb.mine', fallbackTargetLabel: '矿脉' }),
  ore_vein: Object.freeze({ verbId: 'mine', verbLabel: '采集', i18nKey: 'interact.verb.mine', fallbackTargetLabel: '矿脉' }),
  resource: Object.freeze({ verbId: 'gather', verbLabel: '采集', i18nKey: 'interact.verb.gather', fallbackTargetLabel: '资源点' }),
  resource_node: Object.freeze({ verbId: 'gather', verbLabel: '采集', i18nKey: 'interact.verb.gather', fallbackTargetLabel: '资源点' }),
  herb: Object.freeze({ verbId: 'gather', verbLabel: '采摘', i18nKey: 'interact.verb.herb', fallbackTargetLabel: '草药' }),
  timber: Object.freeze({ verbId: 'gather', verbLabel: '伐木', i18nKey: 'interact.verb.timber', fallbackTargetLabel: '林木' }),
  default: Object.freeze({ verbId: 'interact', verbLabel: '交互', i18nKey: 'interact.verb.default', fallbackTargetLabel: '目标' }),
});

const SECONDARY_ACTIONS_BY_KIND = Object.freeze({
  npc: Object.freeze([
    Object.freeze({ id: 'inspect', label: '查看', i18nKey: 'interact.secondary.inspect' }),
    Object.freeze({ id: 'trade', label: '交易', i18nKey: 'interact.secondary.trade' }),
    Object.freeze({ id: 'gift', label: '赠礼', i18nKey: 'interact.secondary.gift' }),
  ]),
  merchant: Object.freeze([
    Object.freeze({ id: 'trade', label: '交易', i18nKey: 'interact.secondary.trade' }),
    Object.freeze({ id: 'inspect', label: '查看', i18nKey: 'interact.secondary.inspect' }),
    Object.freeze({ id: 'gift', label: '赠礼', i18nKey: 'interact.secondary.gift' }),
  ]),
  chest: Object.freeze([
    Object.freeze({ id: 'examine', label: '检查', i18nKey: 'interact.secondary.examine' }),
    Object.freeze({ id: 'unlock', label: '解锁', i18nKey: 'interact.secondary.unlock' }),
  ]),
  door: Object.freeze([
    Object.freeze({ id: 'examine', label: '检查', i18nKey: 'interact.secondary.examine' }),
    Object.freeze({ id: 'unlock', label: '解锁', i18nKey: 'interact.secondary.unlock' }),
    Object.freeze({ id: 'peek', label: '观察', i18nKey: 'interact.secondary.peek' }),
  ]),
  table: Object.freeze([
    Object.freeze({ id: 'order_meal', label: '点餐', i18nKey: 'interact.secondary.orderMeal' }),
    Object.freeze({ id: 'serve_dish', label: '摆盘', i18nKey: 'interact.secondary.serveDish' }),
    Object.freeze({ id: 'invite_party', label: '邀请同伴', i18nKey: 'interact.secondary.inviteParty' }),
  ]),
  ore: Object.freeze([
    Object.freeze({ id: 'examine_ore', label: '检查矿种', i18nKey: 'interact.secondary.examineOre' }),
    Object.freeze({ id: 'check_tool', label: '查看需求', i18nKey: 'interact.secondary.checkTool' }),
  ]),
  forge: Object.freeze([
    Object.freeze({ id: 'smelt', label: '炼制', i18nKey: 'interact.secondary.smelt' }),
    Object.freeze({ id: 'check_fuel', label: '查看燃料', i18nKey: 'interact.secondary.checkFuel' }),
  ]),
  alchemy: Object.freeze([
    Object.freeze({ id: 'recipes', label: '配方', i18nKey: 'interact.secondary.recipes' }),
    Object.freeze({ id: 'materials', label: '材料检查', i18nKey: 'interact.secondary.materials' }),
  ]),
  mount: Object.freeze([
    Object.freeze({ id: 'mount_gear', label: '装备', i18nKey: 'interact.secondary.mountGear' }),
    Object.freeze({ id: 'saddlebag', label: '行囊', i18nKey: 'interact.secondary.saddlebag' }),
    Object.freeze({ id: 'pet_mount', label: '互动', i18nKey: 'interact.secondary.petMount' }),
  ]),
  ship_helm: Object.freeze([
    Object.freeze({ id: 'routes', label: '航线', i18nKey: 'interact.secondary.routes' }),
    Object.freeze({ id: 'hull_status', label: '船况', i18nKey: 'interact.secondary.hullStatus' }),
    Object.freeze({ id: 'dock', label: '停泊', i18nKey: 'interact.secondary.dock' }),
  ]),
  instrument: Object.freeze([
    Object.freeze({ id: 'songs', label: '曲目', i18nKey: 'interact.secondary.songs' }),
    Object.freeze({ id: 'tune', label: '调音', i18nKey: 'interact.secondary.tune' }),
    Object.freeze({ id: 'equip', label: '装备', i18nKey: 'interact.secondary.equip' }),
  ]),
  shop_furniture: Object.freeze([
    Object.freeze({ id: 'move', label: '移动', i18nKey: 'interact.secondary.move' }),
    Object.freeze({ id: 'rotate', label: '旋转', i18nKey: 'interact.secondary.rotate' }),
    Object.freeze({ id: 'store', label: '收纳', i18nKey: 'interact.secondary.store' }),
  ]),
  furniture: Object.freeze([
    Object.freeze({ id: 'move', label: '移动', i18nKey: 'interact.secondary.move' }),
    Object.freeze({ id: 'rotate', label: '旋转', i18nKey: 'interact.secondary.rotate' }),
    Object.freeze({ id: 'store', label: '收纳', i18nKey: 'interact.secondary.store' }),
  ]),
  enemy: Object.freeze([
    Object.freeze({ id: 'inspect', label: '检视', i18nKey: 'interact.secondary.inspect' }),
    Object.freeze({ id: 'mark', label: '标记', i18nKey: 'interact.secondary.mark' }),
    Object.freeze({ id: 'choose_action', label: '选择行动', i18nKey: 'interact.secondary.chooseAction' }),
  ]),
});

function getCandidateId(candidate) {
  if (!candidate || typeof candidate !== 'object') return null;
  return candidate.entityId ?? candidate.id ?? null;
}

function getCandidatePosition(candidate) {
  if (!candidate || typeof candidate !== 'object') return null;
  const raw = typeof candidate.getPosition === 'function' ? candidate.getPosition() : candidate.position;
  if (!raw || !Number.isFinite(raw.x) || !Number.isFinite(raw.z)) return null;
  return {
    x: raw.x,
    y: Number.isFinite(raw.y) ? raw.y : 0,
    z: raw.z,
  };
}

function getCandidateKind(candidate) {
  return String(candidate?.kind || candidate?.category || 'default').trim().toLowerCase();
}

export function isWaterOrResourceCandidate(candidate) {
  if (!candidate || typeof candidate !== 'object') return false;
  if (candidate.isWaterOrResource === true || candidate.isWater === true || candidate.isResourceNode === true) {
    return true;
  }
  return WATER_OR_RESOURCE_KINDS.has(getCandidateKind(candidate));
}

function getCandidateRange(candidate, fallbackMaxRange = 5.0) {
  if (Number.isFinite(candidate?.focusRange) && candidate.focusRange > 0) {
    return candidate.focusRange;
  }
  const kind = getCandidateKind(candidate);
  const baseRadius = Number.isFinite(candidate?.interactionRadius) && candidate.interactionRadius > 0
    ? candidate.interactionRadius
    : Number.isFinite(candidate?.interactRadius) && candidate.interactRadius > 0
      ? candidate.interactRadius
      : FALLBACK_INTERACTION_RADII[kind] ?? FALLBACK_INTERACTION_RADII.default;
  return Math.max(baseRadius, fallbackMaxRange);
}

function clamp01(val) {
  if (!Number.isFinite(val)) return 0;
  if (val < 0) return 0;
  if (val > 1) return 1;
  return val;
}

function getActorForwardXZ(context) {
  if (context?.actorForward && Number.isFinite(context.actorForward.x) && Number.isFinite(context.actorForward.z)) {
    const len = Math.hypot(context.actorForward.x, context.actorForward.z);
    if (len > 1e-6) {
      return { x: context.actorForward.x / len, z: context.actorForward.z / len };
    }
  }
  if (Number.isFinite(context?.actorYaw)) {
    // Canonical +Z forward convention (yaw=0 -> (0, 0, +1))
    return { x: Math.sin(context.actorYaw), z: Math.cos(context.actorYaw) };
  }
  return null;
}

function computeFacingDot(actorPos, targetPos, actorForward) {
  if (!actorForward) return 0;
  const dx = targetPos.x - actorPos.x;
  const dz = targetPos.z - actorPos.z;
  const len = Math.hypot(dx, dz);
  if (len <= 1e-6) return 1;
  return (dx / len) * actorForward.x + (dz / len) * actorForward.z;
}

/**
 * Pure Astra §6.4.3 5-factor focus scoring function:
 *   score = screenCenterAffinity * 0.35
 *         + distanceAffinity     * 0.30
 *         + facingAffinity       * 0.15
 *         + interactionPriority  * 0.10
 *         + previousFocusBonus   * 0.10
 */
export function computeFocusScore(candidate, context = {}) {
  const actorPos = context.actorPos || { x: 0, y: 0, z: 0 };
  const targetPos = getCandidatePosition(candidate);
  if (!targetPos) return -1;

  const dx = targetPos.x - actorPos.x;
  const dy = targetPos.y - actorPos.y;
  const dz = targetPos.z - actorPos.z;
  const dist3D = Math.hypot(dx, dy, dz);
  const maxRange = Number.isFinite(context.maxRange) && context.maxRange > 0
    ? context.maxRange
    : getCandidateRange(candidate, 6.0);

  // 1. Screen center affinity (optional NDC or precomputed [0..1]; defaults to facing/distance proxy)
  let screenCenterAffinity = 0.5;
  if (Number.isFinite(candidate.screenCenterAffinity)) {
    screenCenterAffinity = clamp01(candidate.screenCenterAffinity);
  } else if (candidate.screenNdc && Number.isFinite(candidate.screenNdc.x) && Number.isFinite(candidate.screenNdc.y)) {
    const ndcDist = Math.hypot(candidate.screenNdc.x, candidate.screenNdc.y);
    screenCenterAffinity = clamp01(1 - ndcDist / 1.4142);
  } else if (typeof context.projectToScreenNdc === 'function') {
    const ndc = context.projectToScreenNdc(targetPos, candidate);
    if (ndc && Number.isFinite(ndc.x) && Number.isFinite(ndc.y)) {
      screenCenterAffinity = clamp01(1 - Math.hypot(ndc.x, ndc.y) / 1.4142);
    }
  }

  // 2. Distance affinity (1 at 0m, 0 at maxRange)
  const distanceAffinity = clamp01(1 - dist3D / Math.max(0.5, maxRange));

  // 3. Facing affinity (mapped from dot [-1..1] to [0..1])
  const actorForward = getActorForwardXZ(context);
  const facingDot = actorForward ? computeFacingDot(actorPos, targetPos, actorForward) : 0;
  const facingAffinity = actorForward ? clamp01((facingDot + 1) * 0.5) : 0.5;

  // 4. Interaction priority (normalized [0..1])
  const rawPriority = Number.isFinite(candidate.priority) ? candidate.priority : 50;
  const interactionPriority = clamp01(rawPriority / 100);

  // 5. Previous focus continuity bonus (1 if matches previous focus, else 0)
  const candId = getCandidateId(candidate);
  const previousFocusBonus =
    context.previousFocusId !== null &&
    context.previousFocusId !== undefined &&
    candId !== null &&
    candId === context.previousFocusId
      ? 1
      : 0;

  return (
    screenCenterAffinity * 0.35 +
    distanceAffinity * 0.30 +
    facingAffinity * 0.15 +
    interactionPriority * 0.10 +
    previousFocusBonus * 0.10
  );
}

function buildDisplayPrompt(candidate, keyHint = 'F') {
  const kind = getCandidateKind(candidate);
  const verbInfo = DEFAULT_INTERACTION_VERBS[kind] || DEFAULT_INTERACTION_VERBS.default;
  const verbLabel =
    typeof candidate?.verbLabel === 'string' && candidate.verbLabel.trim()
      ? candidate.verbLabel.trim()
      : verbInfo.verbLabel;
  const targetLabel =
    typeof candidate?.displayName === 'string' && candidate.displayName.trim()
      ? candidate.displayName.trim()
      : typeof candidate?.name === 'string' && candidate.name.trim()
        ? candidate.name.trim()
        : verbInfo.fallbackTargetLabel;

  return {
    keyHint,
    verbId: candidate?.verbId || verbInfo.verbId,
    verbLabel,
    targetLabel,
    fullLabel: `[${keyHint}] ${verbLabel}${targetLabel}`,
    i18nKey: candidate?.i18nKey || verbInfo.i18nKey,
  };
}

export class InteractionResolver {
  /**
   * @param {object} [options]
   * @param {number} [options.defaultSearchRadius=5.0]
   * @param {number} [options.waterResourceSearchRadius=3.0]
   * @param {number} [options.minResourceFacingDot=0.45]
   * @param {number} [options.maxVerticalDelta=1.8]
   * @param {number} [options.focusHysteresisMs=150]
   * @param {number} [options.switchScoreMargin=0.06]
   * @param {(actorPos: object, targetPos: object, target: object) => boolean} [options.hasLineOfSight]
   * @param {(actorPos: object, target: object) => boolean} [options.isReachable]
   * @param {() => number} [options.now]
   */
  constructor(options = {}) {
    this.defaultSearchRadius = Number.isFinite(options.defaultSearchRadius)
      ? options.defaultSearchRadius
      : 5.0;
    this.explicitFocusMaxRange = Number.isFinite(options.explicitFocusMaxRange)
      ? options.explicitFocusMaxRange
      : 16.0;
    this.waterResourceSearchRadius = Number.isFinite(options.waterResourceSearchRadius)
      ? options.waterResourceSearchRadius
      : 3.0;
    this.minResourceFacingDot = Number.isFinite(options.minResourceFacingDot)
      ? options.minResourceFacingDot
      : 0.45;
    this.maxVerticalDelta = Number.isFinite(options.maxVerticalDelta)
      ? options.maxVerticalDelta
      : 1.8;
    this.focusHysteresisMs = Number.isFinite(options.focusHysteresisMs)
      ? options.focusHysteresisMs
      : 150;
    this.switchScoreMargin = Number.isFinite(options.switchScoreMargin)
      ? options.switchScoreMargin
      : 0.06;
    this._hasLineOfSight = typeof options.hasLineOfSight === 'function' ? options.hasLineOfSight : null;
    this._isReachable = typeof options.isReachable === 'function' ? options.isReachable : null;
    this._now = typeof options.now === 'function' ? options.now : () => Date.now();

    /** @type {{ targetId: string | number, tier: string, lockedAtMs: number, score: number } | null} */
    this._lockedFocus = null;
  }

  getLockedFocus() {
    return this._lockedFocus ? { ...this._lockedFocus } : null;
  }

  clearLockedFocus() {
    this._lockedFocus = null;
  }

  _checkEligibility(candidate, context, { isExplicitFocus = false } = {}) {
    if (!candidate || typeof candidate !== 'object') {
      return { ok: false, reason: 'INVALID_CANDIDATE' };
    }
    if (candidate.disposed === true || candidate.removed === true || candidate.active === false) {
      return { ok: false, reason: 'ENTITY_DISPOSED' };
    }
    if (candidate.disabled === true || candidate.disabledReason) {
      return { ok: false, reason: candidate.disabledReason || 'DISABLED' };
    }
    if (typeof candidate.isValid === 'function' && !candidate.isValid()) {
      return { ok: false, reason: 'ENTITY_DISPOSED' };
    }

    const pcState = context.pcState || 'EXPLORATION';
    if (pcState === 'DIALOGUE' || pcState === 'MODAL_UI') {
      return { ok: false, reason: 'STATE_BLOCKED' };
    }

    const kind = getCandidateKind(candidate);
    const isWaterResource = isWaterOrResourceCandidate(candidate);

    if (pcState === 'COMBAT_TURN') {
      const legalInCombat = candidate.combatLegal === true || COMBAT_ENV_KINDS.has(kind);
      if (!legalInCombat) {
        return { ok: false, reason: 'NOT_COMBAT_LEGAL' };
      }
    } else if (pcState === 'PLACEMENT_OR_FARM') {
      const legalInPlacement =
        candidate.placementLegal === true || PLACEMENT_FARM_KINDS.has(kind);
      if (!legalInPlacement) {
        return { ok: false, reason: 'NOT_PLACEMENT_LEGAL' };
      }
    }

    // Never auto-select dangerous actions (theft, unprovoked hostility, irreversible spend)
    if (candidate.dangerous === true && !isExplicitFocus && context.allowDangerous !== true) {
      return { ok: false, reason: 'DANGEROUS_ACTION_GUARD' };
    }

    const pos = getCandidatePosition(candidate);
    if (!pos) {
      return { ok: false, reason: 'MISSING_POSITION' };
    }

    // Domain & floor check
    if (
      Number.isInteger(candidate.domainId) &&
      Number.isInteger(context.actorDomainId) &&
      candidate.domainId !== context.actorDomainId
    ) {
      return { ok: false, reason: 'DOMAIN_MISMATCH' };
    }
    if (
      Number.isInteger(candidate.floorId) &&
      Number.isInteger(context.actorFloorId) &&
      !candidate.allowCrossFloor &&
      candidate.floorId !== context.actorFloorId
    ) {
      return { ok: false, reason: 'FLOOR_MISMATCH' };
    }

    const actorPos = context.actorPos || { x: 0, y: 0, z: 0 };
    const dx = pos.x - actorPos.x;
    const dy = pos.y - actorPos.y;
    const dz = pos.z - actorPos.z;
    const distance3D = Math.hypot(dx, dy, dz);
    const verticalDelta = Math.abs(dy);
    const surfaceRadius =
      Number.isFinite(candidate.surfaceRadius) && candidate.surfaceRadius > 0
        ? candidate.surfaceRadius
        : 0;
    const effectiveDist = Math.max(0, distance3D - surfaceRadius);

    const maxRange = isExplicitFocus
      ? Math.max(
          Number.isFinite(candidate.focusRange) ? candidate.focusRange : 0,
          this.explicitFocusMaxRange
        )
      : isWaterResource
        ? Number.isFinite(candidate.interactionRadius)
          ? candidate.interactionRadius
          : this.waterResourceSearchRadius
        : getCandidateRange(candidate, this.defaultSearchRadius);

    if (effectiveDist > maxRange + 0.08 || verticalDelta > Math.max(this.maxVerticalDelta, maxRange)) {
      return { ok: false, reason: 'OUT_OF_RANGE', distance3D };
    }

    // Strict water/resource facing gate: water fishing / resource gather ONLY triggers
    // when the actor is genuinely facing the water edge or resource node!
    if (isWaterResource && !isExplicitFocus) {
      const actorForward = getActorForwardXZ(context);
      if (!actorForward) {
        return { ok: false, reason: 'NOT_FACING_WATER_OR_RESOURCE', distance3D };
      }
      const facingDot = computeFacingDot(actorPos, pos, actorForward);
      const minDot = Number.isFinite(candidate.minFacingDot)
        ? candidate.minFacingDot
        : this.minResourceFacingDot;
      if (facingDot < minDot) {
        return { ok: false, reason: 'NOT_FACING_WATER_OR_RESOURCE', distance3D, facingDot };
      }
    }

    // Reachability check
    if (candidate.reachable === false || candidate.isReachable === false) {
      return { ok: false, reason: 'UNREACHABLE', distance3D };
    }
    if (typeof candidate.isReachable === 'function' && !candidate.isReachable(actorPos)) {
      return { ok: false, reason: 'UNREACHABLE', distance3D };
    }
    const reachFn = typeof context.isReachable === 'function' ? context.isReachable : this._isReachable;
    if (reachFn && !reachFn(actorPos, candidate)) {
      return { ok: false, reason: 'UNREACHABLE', distance3D };
    }

    // Line-of-sight check
    const requiresLOS = candidate.requiresLineOfSight !== false;
    if (requiresLOS) {
      const losFn = typeof context.hasLineOfSight === 'function' ? context.hasLineOfSight : this._hasLineOfSight;
      if (losFn && !losFn(actorPos, pos, candidate)) {
        return { ok: false, reason: 'LINE_OF_SIGHT_BLOCKED', distance3D };
      }
    }

    return {
      ok: true,
      reason: null,
      distance3D,
      position: pos,
      isWaterResource,
    };
  }

  /**
   * Resolve the single deterministic primary `[F]` / Gamepad `[A]` interaction target.
   * Priority:
   *   1. Explicitly focused target (`context.focusedTarget` / `context.focusedTargetId`)
   *   2. Nearest / highest-scoring valid interactable (NPC / door / chest / workbench / etc.)
   *   3. Water fishing / resource node ONLY when adjacent AND actively facing it
   *
   * @param {Array<object>} candidates
   * @param {object} [context]
   */
  resolvePrimaryInteract(candidates = [], context = {}) {
    const nowMs = Number.isFinite(context.nowMs) ? context.nowMs : this._now();
    const keyHint = context.keyHint || 'F';
    const list = Array.isArray(candidates) ? candidates : [];
    const rejected = [];

    const pcState = context.pcState || 'EXPLORATION';
    if (pcState === 'DIALOGUE' || pcState === 'MODAL_UI') {
      this._lockedFocus = null;
      return {
        ok: false,
        tier: null,
        target: null,
        targetId: null,
        score: 0,
        distance3D: Infinity,
        prompt: null,
        reason: 'STATE_BLOCKED',
        rejected,
      };
    }

    // --- TIER 1: Explicitly focused target ---
    let explicitTarget = null;
    if (context.focusedTarget && typeof context.focusedTarget === 'object') {
      explicitTarget = context.focusedTarget;
    } else if (context.focusedTargetId !== undefined && context.focusedTargetId !== null) {
      explicitTarget = list.find((c) => getCandidateId(c) === context.focusedTargetId) || null;
    }

    if (explicitTarget) {
      const check = this._checkEligibility(explicitTarget, context, { isExplicitFocus: true });
      if (check.ok) {
        const targetId = getCandidateId(explicitTarget);
        const score = 1.0;
        this._lockedFocus = {
          targetId,
          tier: INTERACTION_TARGET_TIERS.FOCUSED,
          lockedAtMs: nowMs,
          score,
        };
        return {
          ok: true,
          tier: INTERACTION_TARGET_TIERS.FOCUSED,
          target: explicitTarget,
          targetId,
          score,
          distance3D: check.distance3D,
          prompt: buildDisplayPrompt(explicitTarget, keyHint),
          reason: null,
          rejected,
        };
      }
      rejected.push({ targetId: getCandidateId(explicitTarget), reason: check.reason });
    }

    // --- Separate valid Tier 2 (interactables) and Tier 3 (facing water/resource nodes) ---
    const validInteractables = [];
    const validWaterResources = [];

    for (const cand of list) {
      const check = this._checkEligibility(cand, context, { isExplicitFocus: false });
      if (!check.ok) {
        rejected.push({ targetId: getCandidateId(cand), reason: check.reason });
        continue;
      }
      const score = computeFocusScore(cand, {
        ...context,
        previousFocusId: this._lockedFocus?.targetId ?? null,
      });
      const entry = {
        target: cand,
        targetId: getCandidateId(cand),
        distance3D: check.distance3D,
        score,
      };
      if (check.isWaterResource) {
        validWaterResources.push(entry);
      } else {
        validInteractables.push(entry);
      }
    }

    const selectBestWithHysteresis = (pool, tier) => {
      if (pool.length === 0) return null;
      pool.sort((a, b) => {
        if (Math.abs(b.score - a.score) > 1e-6) return b.score - a.score;
        return a.distance3D - b.distance3D;
      });
      let chosen = pool[0];

      // Focus hysteresis (~150ms): keep previous focus if still valid and within hysteresis window
      if (
        this._lockedFocus &&
        this._lockedFocus.tier === tier &&
        context.ignoreHysteresis !== true
      ) {
        const prevEntry = pool.find((e) => e.targetId === this._lockedFocus.targetId);
        if (prevEntry && prevEntry !== chosen) {
          const withinWindow = nowMs - this._lockedFocus.lockedAtMs < this.focusHysteresisMs;
          const withinMargin = chosen.score - prevEntry.score < this.switchScoreMargin;
          if (withinWindow || withinMargin) {
            chosen = prevEntry;
          }
        }
      }

      const prevLockedSame =
        this._lockedFocus &&
        this._lockedFocus.targetId === chosen.targetId &&
        this._lockedFocus.tier === tier;

      this._lockedFocus = {
        targetId: chosen.targetId,
        tier,
        lockedAtMs: prevLockedSame ? this._lockedFocus.lockedAtMs : nowMs,
        score: chosen.score,
      };

      return {
        ok: true,
        tier,
        target: chosen.target,
        targetId: chosen.targetId,
        score: chosen.score,
        distance3D: chosen.distance3D,
        prompt: buildDisplayPrompt(chosen.target, keyHint),
        reason: null,
        rejected,
      };
    };

    // --- TIER 2: Valid nearby interactable (strictly prioritized over water/resource!) ---
    if (validInteractables.length > 0) {
      return selectBestWithHysteresis(validInteractables, INTERACTION_TARGET_TIERS.INTERACTABLE);
    }

    // --- TIER 3: Water fishing / resource node ONLY when actively facing & adjacent ---
    if (validWaterResources.length > 0) {
      return selectBestWithHysteresis(
        validWaterResources,
        INTERACTION_TARGET_TIERS.WATER_OR_RESOURCE
      );
    }

    this._lockedFocus = null;
    return {
      ok: false,
      tier: null,
      target: null,
      targetId: null,
      score: 0,
      distance3D: Infinity,
      prompt: null,
      reason: 'NO_VALID_INTERACTABLE',
      rejected,
    };
  }

  /**
   * Resolve RMB secondary / context menu options for a target entity (Astra §6.4.2).
   */
  resolveSecondaryActions(target, context = {}) {
    if (!target || typeof target !== 'object') return [];
    const pcState = context.pcState || 'EXPLORATION';
    if (pcState === 'DIALOGUE' || pcState === 'MODAL_UI') return [];

    if (Array.isArray(target.secondaryActions) && target.secondaryActions.length > 0) {
      return target.secondaryActions.map((act) => ({
        id: String(act.id || 'inspect'),
        label: String(act.label || '查看'),
        i18nKey: String(act.i18nKey || 'interact.secondary.inspect'),
        dangerous: Boolean(act.dangerous),
        disabledReason: act.disabledReason || null,
      }));
    }

    const kind = getCandidateKind(target);
    const preset = SECONDARY_ACTIONS_BY_KIND[kind] || [
      { id: 'inspect', label: '检视', i18nKey: 'interact.secondary.inspect' },
    ];
    return preset.map((act) => ({ ...act, dangerous: false, disabledReason: null }));
  }
}

export function createInteractionResolver(options = {}) {
  return new InteractionResolver(options);
}
