/**
 * @file src/ui/hud/EncounterActionView.js
 * Read-only snapshot-driven, zero-rebuild combat action HUD view with
 * focus-manager, modal, IME, drag, and intent-priority guards (Turn 23 WP-23W).
 *
 * Consumed by:
 * - `src/ui/DiegeticHudController.js` (`bindEncounterControls`)
 *
 * Guarantees:
 * - Strictly reads `controls.snapshot()` and delegates all mutations through
 *   `selectSkill`, `target`, `confirm`, `cancel`, and `changeMode`.
 * - Never calls `controls.dispose()` (borrowed lifecycle owner).
 * - Never attaches global `window` or `document` event listeners; uses a single
 *   set of delegated listeners on its own root element.
 * - Never creates timers, intervals, `requestAnimationFrame`, or combat clocks.
 * - Never assigns `innerHTML` or injects runtime `<style>` tags; works natively
 *   in browser DOM and `src/ui/runtime/HeadlessDom.js` with `ViewBinding` and
 *   `KeyedList` keyed element reuse (zero DOM mutations on unchanged frames).
 * - Reads only own enumerable data properties from plain external objects.
 */

import { InputContextPriority } from '../../input/InputContextStack.js';
import { INPUT_ACTIONS } from '../../input/KeyBindingMap.js';
import { chooseIntent } from '../../input/prompts/IntentPriority.js';
import { resolveDocument } from '../runtime/HeadlessDom.js';
import { KeyedList } from '../runtime/KeyedList.js';
import { ViewBinding } from '../runtime/ViewBinding.js';

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const REQUIRED_CONTROL_KEYS = Object.freeze([
  'snapshot',
  'selectSkill',
  'target',
  'confirm',
  'cancel',
  'changeMode',
  'dispose',
]);
const ALLOWED_OPTIONS_KEYS = new Set([
  'controls',
  'container',
  'documentRef',
  'focusManager',
  'modalManager',
  'inputStack',
  'inputRouter',
  'isModalOpen',
  'isDragging',
  'isSuppressed',
  'isComposing',
  'onRefresh',
]);
const ALLOWED_CONTEXT_OVERRIDE_KEYS = new Set(['id', 'owner', 'priority', 'blocking']);

const ENCOUNTER_MODES = Object.freeze(['TURN_BASED', 'REALTIME', 'ACTIVE_PAUSE']);
const ENCOUNTER_MODE_SET = new Set(ENCOUNTER_MODES);
const DRAFT_STATUS_SET = new Set([
  'idle',
  'skill_selected',
  'target_ready',
  'submitting',
  'accepted',
  'rejected',
]);
const POINT_TARGET_KINDS = new Set(['ground', 'surface', 'point']);

const MODE_LABELS_ZH = Object.freeze({
  TURN_BASED: '战术回合',
  REALTIME: '即时战斗',
  ACTIVE_PAUSE: '战术暂停',
});
const MODE_SHORTCUTS = Object.freeze({
  TURN_BASED: 'Shift+Y',
  REALTIME: 'Shift+Y',
  ACTIVE_PAUSE: 'Shift+P',
});
const DRAFT_LABELS_ZH = Object.freeze({
  idle: '待命',
  skill_selected: '已选技能',
  target_ready: '目标就绪',
  submitting: '提交中',
  accepted: '已接受',
  rejected: '已拒绝',
});
const PHASE_LABELS_ZH = Object.freeze({
  queued: '排队中',
  pending: '等待中',
  submitting: '提交中',
  windup: '蓄力中',
  active: '执行中',
  executing: '执行中',
  recovery: '收招中',
  resolved: '已结算',
  accepted: '已接受',
});

const REASON_LABELS_ZH = Object.freeze({
  disposed: '战斗控制器已释放。',
  invalid_state: '战斗状态无效。',
  unsupported_version: '不支持的战斗状态版本。',
  read_failed: '读取战斗状态失败。',
  not_in_combat: '当前不在战斗中。',
  encounter_ended: '战斗已结束。',
  session_changed: '会话已变更，请重新选择动作。',
  world_changed: '世界已切换，请重新选择动作。',
  epoch_changed: '战斗阶段已变更，请重新选择动作。',
  actor_changed: '当前操控角色已切换，请重新选择动作。',
  control_changed: '角色控制权已变更，请重新选择动作。',
  stale_frame: '指令帧已过期，请重试。',
  stale_session: '会话标识不匹配。',
  stale_world: '世界标识不匹配。',
  stale_epoch: '战斗阶段标识不匹配。',
  stale_actor: '操控角色标识不匹配。',
  stale_time: '指令时间已过期。',
  disconnected: '当前已断开连接，无法执行战斗操作。',
  unauthorized: '当前没有执行该战斗操作的权限。',
  guest_forbidden: '联机宾客无权切换战斗模式。',
  online_mode_locked: '联机战斗当前仅支持房主回合模式。',
  unfocused: '当前未聚焦战斗界面。',
  modal_open: '请先关闭当前弹窗。',
  paused: '游戏已暂停。',
  transitioning: '回合或阶段切换中，请稍候。',
  busy: '当前还有动作尚未结束。',
  actor_busy: '该角色已有正在执行的动作。',
  submitting: '指令正在提交中。',
  no_actor: '当前没有可操控的角色。',
  actor_dead: '角色已倒下，无法行动。',
  actor_incapacitated: '角色处于失能状态，无法行动。',
  actor_interrupted: '角色动作已被打断。',
  actor_uncontrolled: '角色当前无法受控。',
  actor_not_controllable: '无法操控该角色。',
  actor_not_human_controlled: '该角色当前不由玩家操控。',
  not_owner: '你无权操控该角色。',
  not_actors_turn: '请等到该角色的回合。',
  invalid_input: '输入参数无效。',
  unexpected_field: '包含不允许的输入字段。',
  invalid_skill_id: '技能标识无效。',
  unknown_skill: '未找到对应技能。',
  skill_unavailable: '该技能当前不可用。',
  skill_not_ready: '该技能尚未就绪。',
  cooldown: '技能仍在冷却中。',
  insufficient_budget: '行动预算不足。',
  no_movement: '剩余移动力不足。',
  online_realtime_unsupported: '联机模式下不支持该实时动作。',
  combo_unsupported: '当前战斗路径不支持连携指令。',
  parts_unsupported: '当前战斗路径不支持部位瞄准。',
  part_not_allowed: '该技能无法指定部位。',
  part_required: '该技能必须指定目标部位。',
  part_unavailable: '目标部位不存在或不可选。',
  part_broken: '目标部位已破坏。',
  move_unsupported: '当前不支持移动指令。',
  mode_switch_unsupported: '当前不支持切换战斗模式。',
  mode_switch_blocked: '当前无法切换战斗模式。',
  invalid_mode: '未知战斗模式。',
  same_mode: '当前已处于该战斗模式。',
  mode_not_supported: '当前战斗不支持该模式。',
  mode_transition_invalid: '无法从当前模式直接切换至目标模式。',
  mode_switch_rejected: '切换战斗模式被拒绝。',
  mode_switch_threw: '切换战斗模式失败。',
  no_skill_selected: '请先选择技能。',
  no_draft: '当前没有待提交的动作。',
  target_required: '请先选择目标。',
  point_required: '请先选择目标位置。',
  missing_target: '请先指定目标后再选择部位。',
  invalid_target: '目标无效。',
  target_not_found: '目标不存在。',
  target_dead: '目标已倒下。',
  target_untargetable: '目标当前不可选中。',
  target_not_visible: '目标不可见。',
  out_of_range: '目标超出射程。',
  too_close: '目标距离过近。',
  no_line_of_sight: '目标视线受阻。',
  invalid_point: '目标坐标无效。',
  point_not_walkable: '目标位置不可通行。',
  invalid_combo: '连携参与者无效。',
  already_submitted: '该动作已提交。',
  draft_rejected: '当前草稿已失效，请重新选择。',
  nothing_to_cancel: '当前没有可取消的草稿。',
  cannot_cancel_submitting: '提交中的指令无法取消。',
  cannot_cancel_submitted: '已提交的指令无法通过草稿取消。',
  invalid_command_id: '生成指令编号失败。',
  submit_rejected: '动作提交被拒绝。',
  submit_threw: '提交动作时发生错误。',
  move_rejected: '移动指令被拒绝。',
  move_threw: '提交移动指令时发生错误。',
  invalid_submit_result: '动作执行器返回了无效结果。',
  ready_check_error: '校验技能就绪状态失败。',
  controller_threw: '执行战斗指令时发生错误。',
});

const DRAG_THRESHOLD_PX = 5;
const MAX_KEYS = 128;
const MAX_SKILLS = 512;
const MAX_TARGETS = 512;
const MAX_PARTS = 128;
const MAX_POINTS = 2048;
const MAX_QUEUE = 256;
const MAX_ID_LENGTH = 256;
const MAX_LABEL_LENGTH = 512;
const MAX_DEPTH = 12;

const TEXT_INPUT_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);
const SPACED_MIDDLE_DOT_RE = /\s\u00b7|\u00b7\s/g;

function sanitizeText(raw) {
  if (raw === null || raw === undefined) return '';
  const str = String(raw);
  if (!str.includes('\u00b7')) return str;
  SPACED_MIDDLE_DOT_RE.lastIndex = 0;
  return str.replace(SPACED_MIDDLE_DOT_RE, ' - ');
}

function isValidId(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_ID_LENGTH &&
    value.trim().length > 0
  );
}

function isNonNegInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isFiniteNum(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function readPlainRecord(value, maxKeys = MAX_KEYS) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return null;
  const out = Object.create(null);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[key] = desc.value;
  }
  return out;
}

function readDenseArray(value, maxLen) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
  if (value.length > maxLen) return null;
  if (Reflect.ownKeys(value).length !== value.length + 1) return null;
  const out = new Array(value.length);
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[i] = desc.value;
  }
  return out;
}

function validateSafeTree(value, visiting, depth) {
  if (value === null || typeof value !== 'object') {
    return typeof value !== 'symbol' && typeof value !== 'function';
  }
  if (depth > MAX_DEPTH || visiting.has(value)) return false;
  visiting.add(value);
  let ok = true;
  if (Array.isArray(value)) {
    const arr = readDenseArray(value, MAX_POINTS);
    if (!arr) {
      ok = false;
    } else {
      for (let i = 0; i < arr.length; i += 1) {
        if (!validateSafeTree(arr[i], visiting, depth + 1)) {
          ok = false;
          break;
        }
      }
    }
  } else {
    const rec = readPlainRecord(value, MAX_KEYS);
    if (!rec) {
      ok = false;
    } else {
      const keys = Object.keys(rec);
      for (let i = 0; i < keys.length; i += 1) {
        if (!validateSafeTree(rec[keys[i]], visiting, depth + 1)) {
          ok = false;
          break;
        }
      }
    }
  }
  visiting.delete(value);
  return ok;
}

function validateControls(controls) {
  const rec = readPlainRecord(controls, 32);
  if (!rec) {
    throw new TypeError('Encounter controls must be a plain object with own enumerable data properties');
  }
  for (let i = 0; i < REQUIRED_CONTROL_KEYS.length; i += 1) {
    const key = REQUIRED_CONTROL_KEYS[i];
    if (!hasOwn(rec, key) || typeof rec[key] !== 'function') {
      throw new TypeError(`Encounter controls missing required function "${key}"`);
    }
  }
  return controls;
}

function isDomElement(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    value.nodeType === 1 &&
    typeof value.appendChild === 'function' &&
    typeof value.setAttribute === 'function'
  );
}

function isDomDocument(value) {
  return value !== null && typeof value === 'object' && typeof value.createElement === 'function';
}

function validateOptionalFn(rec, key) {
  if (!hasOwn(rec, key) || rec[key] === null || rec[key] === undefined) return null;
  if (typeof rec[key] !== 'function') {
    throw new TypeError(`EncounterActionView option "${key}" must be a function`);
  }
  return rec[key];
}

function validateOptionalHost(rec, key, requiredMethod) {
  if (!hasOwn(rec, key) || rec[key] === null || rec[key] === undefined) return null;
  const val = rec[key];
  if (typeof val !== 'object' || Array.isArray(val) || typeof val[requiredMethod] !== 'function') {
    throw new TypeError(`EncounterActionView option "${key}" must provide ${requiredMethod}()`);
  }
  return val;
}

function parseOptions(rawOptions, allowUndefined = false) {
  if (rawOptions === undefined) {
    if (allowUndefined) return Object.create(null);
    throw new TypeError('EncounterActionView options must be a plain object');
  }
  const rec = readPlainRecord(rawOptions, 32);
  if (!rec) {
    throw new TypeError('EncounterActionView options must be a plain object');
  }
  const keys = Object.keys(rec);
  for (let i = 0; i < keys.length; i += 1) {
    if (!ALLOWED_OPTIONS_KEYS.has(keys[i])) {
      throw new TypeError(`Unexpected EncounterActionView option: ${keys[i]}`);
    }
  }
  if (hasOwn(rec, 'container') && rec.container !== null && rec.container !== undefined && !isDomElement(rec.container)) {
    throw new TypeError('EncounterActionView option "container" must be a DOM element');
  }
  if (hasOwn(rec, 'documentRef') && rec.documentRef !== null && rec.documentRef !== undefined && !isDomDocument(rec.documentRef)) {
    throw new TypeError('EncounterActionView option "documentRef" must be a DOM document');
  }
  validateOptionalHost(rec, 'focusManager', 'getStackDepth');
  validateOptionalHost(rec, 'modalManager', 'isAnyOpen');
  validateOptionalHost(rec, 'inputStack', 'push');
  validateOptionalHost(rec, 'inputRouter', 'getActivePcState');
  validateOptionalFn(rec, 'isModalOpen');
  validateOptionalFn(rec, 'isDragging');
  validateOptionalFn(rec, 'isSuppressed');
  validateOptionalFn(rec, 'isComposing');
  validateOptionalFn(rec, 'onRefresh');
  return rec;
}

function resolveInputStack(inputStack, inputRouter) {
  if (inputStack && typeof inputStack.push === 'function') return inputStack;
  if (inputRouter && inputRouter.stack && typeof inputRouter.stack.push === 'function') {
    return inputRouter.stack;
  }
  return null;
}

function formatReasonZh(reason, fallbackZh = null) {
  if (typeof fallbackZh === 'string' && fallbackZh.trim().length > 0) {
    return sanitizeText(fallbackZh.slice(0, MAX_LABEL_LENGTH));
  }
  if (typeof reason === 'string' && hasOwn(REASON_LABELS_ZH, reason)) {
    return REASON_LABELS_ZH[reason];
  }
  return '操作当前不可用。';
}

function formatCooldownZh(cooldownRounds, cooldownMs) {
  if (isFiniteNum(cooldownRounds) && cooldownRounds > 0) {
    return `冷却 ${cooldownRounds}回合`;
  }
  if (isFiniteNum(cooldownMs) && cooldownMs > 0) {
    if (cooldownMs >= 1000) {
      const secs = Math.ceil(cooldownMs / 100) / 10;
      const text = Number.isInteger(secs) ? String(secs) : secs.toFixed(1);
      return `冷却 ${text}秒`;
    }
    return `冷却 ${Math.ceil(cooldownMs)}毫秒`;
  }
  return '';
}

function formatHpText(alive, hp, maxHp) {
  if (alive === false) return '倒下';
  if (isFiniteNum(hp) && isFiniteNum(maxHp)) return `${hp}/${maxHp}`;
  if (isFiniteNum(hp)) return String(hp);
  return '';
}

function formatBudgetText(actor) {
  if (!actor) return '';
  const parts = [];
  const budget = actor.budget;
  if (budget) {
    if (isFiniteNum(budget.actionsRemaining)) parts.push(`动作 ${budget.actionsRemaining}`);
    if (isFiniteNum(budget.bonusActionsRemaining)) parts.push(`附赠 ${budget.bonusActionsRemaining}`);
    if (isFiniteNum(budget.reactionsRemaining)) parts.push(`反应 ${budget.reactionsRemaining}`);
  }
  if (isFiniteNum(actor.moveRemainingMeters)) {
    parts.push(`移动 ${actor.moveRemainingMeters.toFixed(1)}m`);
  }
  return parts.join(' ');
}

function formatCoord(n) {
  const rounded = Math.round(n * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function readOptionalString(rec, key, fallback = null, maxLen = MAX_LABEL_LENGTH) {
  if (!hasOwn(rec, key) || rec[key] === null) return fallback;
  if (typeof rec[key] !== 'string') return undefined;
  return rec[key].slice(0, maxLen);
}

function readOptionalNullableId(rec, key) {
  if (!hasOwn(rec, key) || rec[key] === null) return null;
  return isValidId(rec[key]) ? rec[key] : undefined;
}

function readOptionalBool(rec, key, fallback = false) {
  if (!hasOwn(rec, key)) return fallback;
  return typeof rec[key] === 'boolean' ? rec[key] : undefined;
}

function makeFailSnapshot(errorReason, isDisposed = false) {
  return {
    disposed: isDisposed,
    active: false,
    valid: false,
    error: errorReason,
    sessionId: null,
    worldId: null,
    worldEpoch: null,
    encounterId: null,
    epoch: null,
    frameId: null,
    simMs: null,
    round: null,
    mode: null,
    paused: false,
    tacticalPause: false,
    externalPaused: false,
    busy: false,
    transitioning: false,
    focused: false,
    modalOpen: false,
    online: false,
    authority: null,
    canAct: false,
    canActReason: errorReason,
    canMove: false,
    canMoveReason: errorReason,
    canConfirm: false,
    canConfirmReason: errorReason,
    canCancel: false,
    capabilities: {
      parts: false,
      combo: false,
      move: false,
      realtime: false,
      switchMode: false,
      onlineRealtime: false,
    },
    modes: ENCOUNTER_MODES.map((m) => ({
      mode: m,
      active: false,
      available: false,
      reason: errorReason,
    })),
    actor: null,
    activeActorId: null,
    skills: [],
    targets: [],
    walkablePoints: null,
    queue: [],
    draft: {
      status: 'idle',
      kind: null,
      skillId: null,
      targetIds: [],
      targetId: null,
      targetPoint: null,
      pointId: null,
      partId: null,
      commandId: null,
      reason: null,
      reasonZh: null,
    },
    lastOutcome: null,
    lastRejection: null,
  };
}

function readSnapshotSafe(controls) {
  let raw;
  try {
    raw = controls.snapshot();
  } catch {
    return makeFailSnapshot('read_failed', false);
  }
  if (!validateSafeTree(raw, new Set(), 0)) {
    return makeFailSnapshot('invalid_state', false);
  }
  const rec = readPlainRecord(raw, MAX_KEYS);
  if (!rec) return makeFailSnapshot('invalid_state', false);

  const disposed = readOptionalBool(rec, 'disposed', undefined);
  const active = readOptionalBool(rec, 'active', undefined);
  const valid = readOptionalBool(rec, 'valid', undefined);
  if (disposed === undefined || active === undefined || valid === undefined) {
    return makeFailSnapshot('invalid_state', false);
  }
  const error = readOptionalString(rec, 'error', null, MAX_ID_LENGTH);
  if (error === undefined) return makeFailSnapshot('invalid_state', false);

  const sessionId = readOptionalNullableId(rec, 'sessionId');
  const worldId = readOptionalNullableId(rec, 'worldId');
  const encounterId = readOptionalNullableId(rec, 'encounterId');
  const activeActorId = readOptionalNullableId(rec, 'activeActorId');
  const authority = readOptionalNullableId(rec, 'authority');
  if (
    sessionId === undefined ||
    worldId === undefined ||
    encounterId === undefined ||
    activeActorId === undefined ||
    authority === undefined
  ) {
    return makeFailSnapshot('invalid_state', false);
  }

  let worldEpoch = null;
  if (hasOwn(rec, 'worldEpoch') && rec.worldEpoch !== null) {
    if (!isNonNegInt(rec.worldEpoch) && !isValidId(rec.worldEpoch)) {
      return makeFailSnapshot('invalid_state', false);
    }
    worldEpoch = rec.worldEpoch;
  }
  let epoch = null;
  if (hasOwn(rec, 'epoch') && rec.epoch !== null) {
    if (!isNonNegInt(rec.epoch)) return makeFailSnapshot('invalid_state', false);
    epoch = rec.epoch;
  }
  let frameId = null;
  if (hasOwn(rec, 'frameId') && rec.frameId !== null) {
    if (!isNonNegInt(rec.frameId)) return makeFailSnapshot('invalid_state', false);
    frameId = rec.frameId;
  }
  let simMs = null;
  if (hasOwn(rec, 'simMs') && rec.simMs !== null) {
    if (!isNonNegInt(rec.simMs)) return makeFailSnapshot('invalid_state', false);
    simMs = rec.simMs;
  }
  let round = null;
  if (hasOwn(rec, 'round') && rec.round !== null) {
    if (!isNonNegInt(rec.round)) return makeFailSnapshot('invalid_state', false);
    round = rec.round;
  }
  let mode = null;
  if (hasOwn(rec, 'mode') && rec.mode !== null) {
    if (typeof rec.mode !== 'string' || !ENCOUNTER_MODE_SET.has(rec.mode)) {
      return makeFailSnapshot('invalid_state', false);
    }
    mode = rec.mode;
  }

  const paused = readOptionalBool(rec, 'paused', false);
  const tacticalPause = readOptionalBool(rec, 'tacticalPause', mode === 'ACTIVE_PAUSE');
  const externalPaused = readOptionalBool(rec, 'externalPaused', false);
  const busy = readOptionalBool(rec, 'busy', false);
  const transitioning = readOptionalBool(rec, 'transitioning', false);
  const focused = readOptionalBool(rec, 'focused', true);
  const modalOpen = readOptionalBool(rec, 'modalOpen', false);
  const online = readOptionalBool(rec, 'online', false);
  const canAct = readOptionalBool(rec, 'canAct', false);
  const canMove = readOptionalBool(rec, 'canMove', false);
  const canConfirm = readOptionalBool(rec, 'canConfirm', false);
  const canCancel = readOptionalBool(rec, 'canCancel', false);
  if (
    paused === undefined ||
    tacticalPause === undefined ||
    externalPaused === undefined ||
    busy === undefined ||
    transitioning === undefined ||
    focused === undefined ||
    modalOpen === undefined ||
    online === undefined ||
    canAct === undefined ||
    canMove === undefined ||
    canConfirm === undefined ||
    canCancel === undefined
  ) {
    return makeFailSnapshot('invalid_state', false);
  }

  const canActReason = readOptionalNullableId(rec, 'canActReason');
  const canMoveReason = readOptionalNullableId(rec, 'canMoveReason');
  const canConfirmReason = readOptionalNullableId(rec, 'canConfirmReason');
  if (canActReason === undefined || canMoveReason === undefined || canConfirmReason === undefined) {
    return makeFailSnapshot('invalid_state', false);
  }

  const caps = {
    parts: false,
    combo: false,
    move: false,
    realtime: false,
    switchMode: false,
    onlineRealtime: false,
  };
  if (hasOwn(rec, 'capabilities') && rec.capabilities !== null) {
    const cRec = readPlainRecord(rec.capabilities, 32);
    if (!cRec) return makeFailSnapshot('invalid_state', false);
    for (const k of Object.keys(caps)) {
      if (hasOwn(cRec, k)) {
        if (typeof cRec[k] !== 'boolean') return makeFailSnapshot('invalid_state', false);
        caps[k] = cRec[k];
      }
    }
  }

  let actor = null;
  if (hasOwn(rec, 'actor') && rec.actor !== null) {
    const aRec = readPlainRecord(rec.actor, 64);
    if (!aRec || !isValidId(aRec.actorId)) return makeFailSnapshot('invalid_state', false);
    const aName = readOptionalString(aRec, 'name', aRec.actorId);
    const aAlive = readOptionalBool(aRec, 'alive', false);
    if (aName === undefined || aAlive === undefined) return makeFailSnapshot('invalid_state', false);
    const aHp = hasOwn(aRec, 'hp') && aRec.hp !== null ? (isFiniteNum(aRec.hp) ? aRec.hp : undefined) : null;
    const aMaxHp = hasOwn(aRec, 'maxHp') && aRec.maxHp !== null ? (isFiniteNum(aRec.maxHp) ? aRec.maxHp : undefined) : null;
    const aMove = hasOwn(aRec, 'moveRemainingMeters') && aRec.moveRemainingMeters !== null
      ? (isFiniteNum(aRec.moveRemainingMeters) ? aRec.moveRemainingMeters : undefined)
      : null;
    if (aHp === undefined || aMaxHp === undefined || aMove === undefined) {
      return makeFailSnapshot('invalid_state', false);
    }
    let aBudget = null;
    if (hasOwn(aRec, 'budget') && aRec.budget !== null) {
      const bRec = readPlainRecord(aRec.budget, 16);
      if (!bRec) return makeFailSnapshot('invalid_state', false);
      aBudget = {};
      for (const bk of ['actionsRemaining', 'bonusActionsRemaining', 'reactionsRemaining', 'moveRemainingMeters']) {
        if (hasOwn(bRec, bk)) {
          if (!isFiniteNum(bRec[bk])) return makeFailSnapshot('invalid_state', false);
          aBudget[bk] = bRec[bk];
        }
      }
    }
    actor = {
      actorId: aRec.actorId,
      name: sanitizeText(aName || aRec.actorId),
      alive: aAlive,
      hp: aHp,
      maxHp: aMaxHp,
      moveRemainingMeters: aMove,
      budget: aBudget,
    };
  }

  const modes = [];
  if (hasOwn(rec, 'modes') && rec.modes !== null) {
    const rawModes = readDenseArray(rec.modes, 8);
    if (!rawModes) return makeFailSnapshot('invalid_state', false);
    for (let i = 0; i < rawModes.length; i += 1) {
      const mRec = readPlainRecord(rawModes[i], 16);
      if (!mRec || typeof mRec.mode !== 'string' || !ENCOUNTER_MODE_SET.has(mRec.mode)) {
        return makeFailSnapshot('invalid_state', false);
      }
      const mActive = readOptionalBool(mRec, 'active', false);
      const mAvail = readOptionalBool(mRec, 'available', false);
      const mReason = readOptionalNullableId(mRec, 'reason');
      if (mActive === undefined || mAvail === undefined || mReason === undefined) {
        return makeFailSnapshot('invalid_state', false);
      }
      modes.push({ mode: mRec.mode, active: mActive, available: mAvail, reason: mReason });
    }
  } else {
    for (const m of ENCOUNTER_MODES) {
      modes.push({ mode: m, active: m === mode, available: false, reason: m === mode ? 'same_mode' : 'mode_switch_unsupported' });
    }
  }

  const skills = [];
  const rawSkills = hasOwn(rec, 'skills') && rec.skills !== null ? readDenseArray(rec.skills, MAX_SKILLS) : [];
  if (!rawSkills) return makeFailSnapshot('invalid_state', false);
  for (let i = 0; i < rawSkills.length; i += 1) {
    const sRec = readPlainRecord(rawSkills[i], 32);
    if (!sRec || !isValidId(sRec.skillId)) return makeFailSnapshot('invalid_state', false);
    const sName = readOptionalString(sRec, 'name', sRec.skillId);
    const sReady = readOptionalBool(sRec, 'ready', false);
    const sAvail = readOptionalBool(sRec, 'available', sReady);
    const sMove = readOptionalBool(sRec, 'isMove', false);
    const sSelected = readOptionalBool(sRec, 'selected', false);
    const sReason = readOptionalNullableId(sRec, 'reason');
    const sReasonZh = readOptionalString(sRec, 'reasonZh', null);
    if (
      sName === undefined ||
      sReady === undefined ||
      sAvail === undefined ||
      sMove === undefined ||
      sSelected === undefined ||
      sReason === undefined ||
      sReasonZh === undefined
    ) {
      return makeFailSnapshot('invalid_state', false);
    }
    const cdRounds = hasOwn(sRec, 'cooldownRounds') ? sRec.cooldownRounds : 0;
    const cdMs = hasOwn(sRec, 'cooldownMs') ? sRec.cooldownMs : 0;
    if (!isFiniteNum(cdRounds) || !isFiniteNum(cdMs)) return makeFailSnapshot('invalid_state', false);
    let targetKind = sMove ? 'move' : 'creature';
    let allowPart = true;
    let requiresPart = false;
    if (hasOwn(sRec, 'targeting') && sRec.targeting !== null) {
      const tRec = readPlainRecord(sRec.targeting, 24);
      if (!tRec) return makeFailSnapshot('invalid_state', false);
      if (hasOwn(tRec, 'kind') && typeof tRec.kind === 'string') targetKind = tRec.kind;
      if (hasOwn(tRec, 'allowPart') && typeof tRec.allowPart === 'boolean') allowPart = tRec.allowPart;
      if (hasOwn(tRec, 'requiresPart') && typeof tRec.requiresPart === 'boolean') requiresPart = tRec.requiresPart;
    }
    skills.push({
      skillId: sRec.skillId,
      name: sanitizeText(sName || sRec.skillId),
      isMove: sMove,
      ready: sReady,
      available: sAvail && sReady,
      cooldownRounds: cdRounds,
      cooldownMs: cdMs,
      reason: sReason,
      reasonZh: sReasonZh ? sanitizeText(sReasonZh) : null,
      selected: sSelected,
      targeting: { kind: targetKind, allowPart, requiresPart },
    });
  }

  const targets = [];
  const rawTargets = hasOwn(rec, 'targets') && rec.targets !== null ? readDenseArray(rec.targets, MAX_TARGETS) : [];
  if (!rawTargets) return makeFailSnapshot('invalid_state', false);
  for (let i = 0; i < rawTargets.length; i += 1) {
    const tRec = readPlainRecord(rawTargets[i], 32);
    if (!tRec || !isValidId(tRec.targetId)) return makeFailSnapshot('invalid_state', false);
    const tName = readOptionalString(tRec, 'name', tRec.targetId);
    const tAlive = readOptionalBool(tRec, 'alive', false);
    const tSelectable = readOptionalBool(tRec, 'selectable', false);
    const tSelected = readOptionalBool(tRec, 'selected', false);
    const tReason = readOptionalNullableId(tRec, 'selectableReason');
    if (
      tName === undefined ||
      tAlive === undefined ||
      tSelectable === undefined ||
      tSelected === undefined ||
      tReason === undefined
    ) {
      return makeFailSnapshot('invalid_state', false);
    }
    const tHp = hasOwn(tRec, 'hp') && tRec.hp !== null ? (isFiniteNum(tRec.hp) ? tRec.hp : undefined) : null;
    const tMaxHp = hasOwn(tRec, 'maxHp') && tRec.maxHp !== null ? (isFiniteNum(tRec.maxHp) ? tRec.maxHp : undefined) : null;
    if (tHp === undefined || tMaxHp === undefined) return makeFailSnapshot('invalid_state', false);
    const parts = [];
    const rawParts = hasOwn(tRec, 'parts') && tRec.parts !== null ? readDenseArray(tRec.parts, MAX_PARTS) : [];
    if (!rawParts) return makeFailSnapshot('invalid_state', false);
    for (let j = 0; j < rawParts.length; j += 1) {
      const pRec = readPlainRecord(rawParts[j], 16);
      if (!pRec || !isValidId(pRec.partId)) return makeFailSnapshot('invalid_state', false);
      const pName = readOptionalString(pRec, 'name', pRec.partId);
      const pBroken = readOptionalBool(pRec, 'broken', false);
      const pExposed = readOptionalBool(pRec, 'exposed', false);
      const pAvail = readOptionalBool(pRec, 'available', false);
      const pSelected = readOptionalBool(pRec, 'selected', false);
      const pReason = readOptionalNullableId(pRec, 'reason');
      if (
        pName === undefined ||
        pBroken === undefined ||
        pExposed === undefined ||
        pAvail === undefined ||
        pSelected === undefined ||
        pReason === undefined
      ) {
        return makeFailSnapshot('invalid_state', false);
      }
      const pHp = hasOwn(pRec, 'hp') && pRec.hp !== null ? (isFiniteNum(pRec.hp) ? pRec.hp : undefined) : null;
      const pMaxHp = hasOwn(pRec, 'maxHp') && pRec.maxHp !== null ? (isFiniteNum(pRec.maxHp) ? pRec.maxHp : undefined) : null;
      if (pHp === undefined || pMaxHp === undefined) return makeFailSnapshot('invalid_state', false);
      parts.push({
        partId: pRec.partId,
        name: sanitizeText(pName || pRec.partId),
        broken: pBroken,
        exposed: pExposed,
        hp: pHp,
        maxHp: pMaxHp,
        available: pAvail,
        reason: pReason,
        selected: pSelected,
      });
    }
    targets.push({
      targetId: tRec.targetId,
      name: sanitizeText(tName || tRec.targetId),
      alive: tAlive,
      hp: tHp,
      maxHp: tMaxHp,
      selectable: tSelectable,
      selectableReason: tReason,
      selected: tSelected,
      parts,
    });
  }

  let walkablePoints = null;
  if (hasOwn(rec, 'walkablePoints') && rec.walkablePoints !== null) {
    const rawPts = readDenseArray(rec.walkablePoints, MAX_POINTS);
    if (!rawPts) return makeFailSnapshot('invalid_state', false);
    walkablePoints = [];
    for (let i = 0; i < rawPts.length; i += 1) {
      const ptRec = readPlainRecord(rawPts[i], 16);
      if (!ptRec || !isFiniteNum(ptRec.x) || !isFiniteNum(ptRec.z)) {
        return makeFailSnapshot('invalid_state', false);
      }
      const y = hasOwn(ptRec, 'y') ? ptRec.y : 0;
      if (!isFiniteNum(y)) return makeFailSnapshot('invalid_state', false);
      const pointId = readOptionalNullableId(ptRec, 'pointId');
      const walkable = readOptionalBool(ptRec, 'walkable', true);
      const reachable = readOptionalBool(ptRec, 'reachable', true);
      const selected = readOptionalBool(ptRec, 'selected', false);
      const cost = hasOwn(ptRec, 'cost') && ptRec.cost !== null ? (isFiniteNum(ptRec.cost) ? ptRec.cost : undefined) : null;
      if (pointId === undefined || walkable === undefined || reachable === undefined || selected === undefined || cost === undefined) {
        return makeFailSnapshot('invalid_state', false);
      }
      walkablePoints.push({ pointId, x: ptRec.x, y, z: ptRec.z, walkable, reachable, cost, selected });
    }
  }

  const queue = [];
  const rawQueue = hasOwn(rec, 'queue') && rec.queue !== null ? readDenseArray(rec.queue, MAX_QUEUE) : [];
  if (!rawQueue) return makeFailSnapshot('invalid_state', false);
  for (let i = 0; i < rawQueue.length; i += 1) {
    const qRec = readPlainRecord(rawQueue[i], 16);
    if (!qRec) return makeFailSnapshot('invalid_state', false);
    const commandId = readOptionalNullableId(qRec, 'commandId');
    const actorId = readOptionalNullableId(qRec, 'actorId');
    const skillId = readOptionalNullableId(qRec, 'skillId');
    const phase = readOptionalNullableId(qRec, 'phase');
    if (commandId === undefined || actorId === undefined || skillId === undefined || phase === undefined) {
      return makeFailSnapshot('invalid_state', false);
    }
    queue.push({ commandId, actorId, skillId, phase });
  }

  const draftRec = hasOwn(rec, 'draft') ? readPlainRecord(rec.draft, 32) : null;
  if (!draftRec || typeof draftRec.status !== 'string' || !DRAFT_STATUS_SET.has(draftRec.status)) {
    return makeFailSnapshot('invalid_state', false);
  }
  const draftKind = readOptionalNullableId(draftRec, 'kind');
  const draftSkillId = readOptionalNullableId(draftRec, 'skillId');
  const draftTargetId = readOptionalNullableId(draftRec, 'targetId');
  const draftPointId = readOptionalNullableId(draftRec, 'pointId');
  const draftPartId = readOptionalNullableId(draftRec, 'partId');
  const draftCommandId = readOptionalNullableId(draftRec, 'commandId');
  const draftReason = readOptionalNullableId(draftRec, 'reason');
  const draftReasonZh = readOptionalString(draftRec, 'reasonZh', null);
  if (
    draftKind === undefined ||
    draftSkillId === undefined ||
    draftTargetId === undefined ||
    draftPointId === undefined ||
    draftPartId === undefined ||
    draftCommandId === undefined ||
    draftReason === undefined ||
    draftReasonZh === undefined
  ) {
    return makeFailSnapshot('invalid_state', false);
  }
  let draftTargetIds = [];
  if (hasOwn(draftRec, 'targetIds') && draftRec.targetIds !== null) {
    const arr = readDenseArray(draftRec.targetIds, 32);
    if (!arr || !arr.every(isValidId)) return makeFailSnapshot('invalid_state', false);
    draftTargetIds = arr;
  }
  let draftTargetPoint = null;
  if (hasOwn(draftRec, 'targetPoint') && draftRec.targetPoint !== null) {
    const pt = readPlainRecord(draftRec.targetPoint, 4);
    if (!pt || !isFiniteNum(pt.x) || !isFiniteNum(pt.z)) return makeFailSnapshot('invalid_state', false);
    draftTargetPoint = { x: pt.x, y: isFiniteNum(pt.y) ? pt.y : 0, z: pt.z };
  }

  let lastOutcome = null;
  if (hasOwn(rec, 'lastOutcome') && rec.lastOutcome !== null) {
    const oRec = readPlainRecord(rec.lastOutcome, 24);
    if (!oRec || typeof oRec.status !== 'string') return makeFailSnapshot('invalid_state', false);
    const oKind = readOptionalNullableId(oRec, 'kind');
    const oCmdId = readOptionalNullableId(oRec, 'commandId');
    const oSkillId = readOptionalNullableId(oRec, 'skillId');
    const oTargetId = readOptionalNullableId(oRec, 'targetId');
    const oPartId = readOptionalNullableId(oRec, 'partId');
    const oReason = readOptionalNullableId(oRec, 'reason');
    const oReasonZh = readOptionalString(oRec, 'reasonZh', null);
    if (
      oKind === undefined ||
      oCmdId === undefined ||
      oSkillId === undefined ||
      oTargetId === undefined ||
      oPartId === undefined ||
      oReason === undefined ||
      oReasonZh === undefined
    ) {
      return makeFailSnapshot('invalid_state', false);
    }
    lastOutcome = {
      status: oRec.status,
      kind: oKind,
      commandId: oCmdId,
      skillId: oSkillId,
      targetId: oTargetId,
      partId: oPartId,
      reason: oReason,
      reasonZh: oReasonZh,
    };
  }

  let lastRejection = null;
  if (hasOwn(rec, 'lastRejection') && rec.lastRejection !== null) {
    const rRec = readPlainRecord(rec.lastRejection, 16);
    if (!rRec) return makeFailSnapshot('invalid_state', false);
    const rAction = readOptionalNullableId(rRec, 'action');
    const rCode = readOptionalNullableId(rRec, 'code');
    const rReason = readOptionalNullableId(rRec, 'reason');
    const rReasonZh = readOptionalString(rRec, 'reasonZh', null);
    if (rAction === undefined || rCode === undefined || rReason === undefined || rReasonZh === undefined) {
      return makeFailSnapshot('invalid_state', false);
    }
    lastRejection = {
      action: rAction,
      code: rCode,
      reason: rReason,
      reasonZh: rReasonZh,
    };
  }

  return {
    disposed,
    active: active && !disposed,
    valid: valid && !disposed,
    error,
    sessionId,
    worldId,
    worldEpoch,
    encounterId,
    epoch,
    frameId,
    simMs,
    round,
    mode,
    paused,
    tacticalPause,
    externalPaused,
    busy,
    transitioning,
    focused,
    modalOpen,
    online,
    authority,
    canAct,
    canActReason,
    canMove,
    canMoveReason,
    canConfirm,
    canConfirmReason,
    canCancel,
    capabilities: caps,
    modes,
    actor,
    activeActorId,
    skills,
    targets,
    walkablePoints,
    queue,
    draft: {
      status: draftRec.status,
      kind: draftKind,
      skillId: draftSkillId,
      targetIds: draftTargetIds,
      targetId: draftTargetId,
      targetPoint: draftTargetPoint,
      pointId: draftPointId,
      partId: draftPartId,
      commandId: draftCommandId,
      reason: draftReason,
      reasonZh: draftReasonZh ? sanitizeText(draftReasonZh) : null,
    },
    lastOutcome,
    lastRejection,
  };
}

function isTextInputTarget(node) {
  let curr = node;
  let hops = 0;
  while (curr && typeof curr === 'object' && hops < 16) {
    hops += 1;
    if (typeof curr.tagName === 'string' && TEXT_INPUT_TAGS.has(curr.tagName.toUpperCase())) {
      return true;
    }
    if (curr.isContentEditable === true) return true;
    const attr = typeof curr.getAttribute === 'function' ? curr.getAttribute('contenteditable') : null;
    if (attr === '' || attr === 'true' || attr === 'plaintext-only') return true;
    curr = curr.parentElement || null;
  }
  return false;
}

function isElementInertOrHidden(el) {
  let curr = el;
  let hops = 0;
  while (curr && typeof curr === 'object' && hops < 32) {
    hops += 1;
    if (curr.inert === true || curr.hasAttribute?.('inert')) return true;
    if (curr.hidden === true || curr.hasAttribute?.('hidden')) return true;
    if (curr.getAttribute?.('aria-hidden') === 'true') return true;
    curr = curr.parentElement || null;
  }
  return false;
}

function isImeEvent(evt) {
  return Boolean(evt && (evt.isComposing === true || evt.key === 'Process' || evt.keyCode === 229));
}

function safePreventDefault(evt) {
  if (evt && typeof evt.preventDefault === 'function') {
    evt.preventDefault();
  }
}

function safeStopPropagation(evt) {
  if (evt && typeof evt.stopPropagation === 'function') {
    evt.stopPropagation();
  }
}

function makeRejectionSignature(rej) {
  if (!rej) return null;
  return `${rej.action ?? ''}|${rej.code ?? ''}|${rej.reason ?? ''}|${rej.reasonZh ?? ''}`;
}

function makeContextKey(snap) {
  if (!snap || !snap.active) return 'inactive';
  return [
    snap.sessionId ?? '',
    snap.worldId ?? '',
    snap.worldEpoch ?? '',
    snap.encounterId ?? '',
    snap.epoch ?? '',
    snap.actor?.actorId ?? '',
  ].join('|');
}

function buildContextOpts(snap) {
  if (!snap || !snap.active) return undefined;
  const opts = {};
  let count = 0;
  if (snap.sessionId !== null) {
    opts.sessionId = snap.sessionId;
    count += 1;
  }
  if (snap.worldId !== null) {
    opts.worldId = snap.worldId;
    count += 1;
  }
  if (snap.epoch !== null) {
    opts.epoch = snap.epoch;
    count += 1;
  }
  if (snap.actor && snap.actor.actorId !== null) {
    opts.actorId = snap.actor.actorId;
    count += 1;
  }
  return count > 0 ? opts : undefined;
}

function buildShellDom(doc) {
  const root = doc.createElement('section');
  root.className = 'v23-encounter-action-view is-hidden';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', '实时战斗操作条');
  root.setAttribute('data-encounter-view', 'root');
  root.setAttribute('data-bind-visible', 'visible');
  root.setAttribute('data-bind-class-is-hidden', '!visible');
  root.setAttribute('data-bind-class-is-paused', 'paused');
  root.setAttribute('data-bind-class-is-busy', 'busy');
  root.setAttribute('data-bind-attr-data-encounter-state', 'stateTag');
  root.setAttribute('data-bind-attr-data-encounter-mode', 'mode');
  root.setAttribute('data-bind-attr-data-encounter-error', 'error');
  root.setAttribute('data-bind-attr-data-encounter-valid', 'validAttr');
  root.setAttribute('data-bind-attr-data-draft-status', 'draftStatus');
  root.setAttribute('data-bind-attr-data-parts-supported', 'partsSupportedAttr');
  root.hidden = true;

  const statusBar = doc.createElement('div');
  statusBar.className = 'v23-encounter-status';
  statusBar.setAttribute('data-encounter-section', 'status');

  const actorEl = doc.createElement('span');
  actorEl.className = 'v23-encounter-actor';
  actorEl.setAttribute('data-encounter-field', 'actor');
  actorEl.setAttribute('data-bind-text', 'actorText');

  const budgetEl = doc.createElement('span');
  budgetEl.className = 'v23-encounter-budget';
  budgetEl.setAttribute('data-encounter-field', 'budget');
  budgetEl.setAttribute('data-bind-text', 'budgetText');
  budgetEl.setAttribute('data-bind-visible', 'showBudget');

  const modeEl = doc.createElement('span');
  modeEl.className = 'v23-encounter-mode-badge';
  modeEl.setAttribute('data-encounter-field', 'mode');
  modeEl.setAttribute('data-bind-text', 'modeText');

  const pauseEl = doc.createElement('span');
  pauseEl.className = 'v23-encounter-pause-badge';
  pauseEl.setAttribute('data-encounter-field', 'pause');
  pauseEl.setAttribute('data-bind-text', 'pauseText');
  pauseEl.setAttribute('data-bind-visible', 'showPause');

  const busyEl = doc.createElement('span');
  busyEl.className = 'v23-encounter-busy-badge';
  busyEl.setAttribute('data-encounter-field', 'busy');
  busyEl.setAttribute('data-bind-text', 'busyText');
  busyEl.setAttribute('data-bind-visible', 'showBusy');

  const draftEl = doc.createElement('span');
  draftEl.className = 'v23-encounter-draft-badge';
  draftEl.setAttribute('data-encounter-field', 'draft');
  draftEl.setAttribute('data-bind-text', 'draftText');

  statusBar.appendChild(actorEl);
  statusBar.appendChild(budgetEl);
  statusBar.appendChild(modeEl);
  statusBar.appendChild(pauseEl);
  statusBar.appendChild(busyEl);
  statusBar.appendChild(draftEl);
  root.appendChild(statusBar);

  const modesList = doc.createElement('div');
  modesList.className = 'v23-encounter-modes';
  modesList.setAttribute('role', 'group');
  modesList.setAttribute('aria-label', '战斗模式');
  modesList.setAttribute('data-encounter-section', 'modes');
  root.appendChild(modesList);

  const skillsList = doc.createElement('div');
  skillsList.className = 'v23-encounter-skills';
  skillsList.setAttribute('role', 'toolbar');
  skillsList.setAttribute('aria-label', '技能栏');
  skillsList.setAttribute('data-encounter-section', 'skills');
  root.appendChild(skillsList);

  const targetWrap = doc.createElement('div');
  targetWrap.className = 'v23-encounter-target-wrap';
  targetWrap.setAttribute('data-encounter-section', 'targetWrap');
  targetWrap.setAttribute('data-bind-visible', 'showTargets');

  const currentTargetEl = doc.createElement('div');
  currentTargetEl.className = 'v23-encounter-current-target';
  currentTargetEl.setAttribute('data-encounter-field', 'currentTarget');
  currentTargetEl.setAttribute('data-bind-text', 'currentTargetText');
  targetWrap.appendChild(currentTargetEl);

  const targetsList = doc.createElement('div');
  targetsList.className = 'v23-encounter-targets';
  targetsList.setAttribute('role', 'group');
  targetsList.setAttribute('aria-label', '目标列表');
  targetsList.setAttribute('data-encounter-section', 'targets');
  targetWrap.appendChild(targetsList);
  root.appendChild(targetWrap);

  const partsList = doc.createElement('div');
  partsList.className = 'v23-encounter-parts';
  partsList.setAttribute('role', 'group');
  partsList.setAttribute('aria-label', '目标部位');
  partsList.setAttribute('data-encounter-section', 'parts');
  partsList.setAttribute('data-bind-visible', 'showParts');
  root.appendChild(partsList);

  const pointsList = doc.createElement('div');
  pointsList.className = 'v23-encounter-points';
  pointsList.setAttribute('role', 'group');
  pointsList.setAttribute('aria-label', '可通行落点');
  pointsList.setAttribute('data-encounter-section', 'points');
  pointsList.setAttribute('data-bind-visible', 'showPoints');
  root.appendChild(pointsList);

  const commandsBar = doc.createElement('div');
  commandsBar.className = 'v23-encounter-commands';
  commandsBar.setAttribute('role', 'group');
  commandsBar.setAttribute('aria-label', '指令确认');
  commandsBar.setAttribute('data-encounter-section', 'commands');

  const confirmBtn = doc.createElement('button');
  confirmBtn.setAttribute('type', 'button');
  confirmBtn.className = 'v23-encounter-btn v23-encounter-confirm';
  confirmBtn.setAttribute('data-encounter-action', 'confirm');
  confirmBtn.setAttribute('data-bind-text', 'confirmLabel');
  confirmBtn.setAttribute('data-bind-attr-disabled', 'confirmDisabled');
  confirmBtn.setAttribute('data-bind-attr-aria-disabled', 'confirmDisabledAttr');
  confirmBtn.setAttribute('data-bind-attr-data-reason', 'confirmReason');
  confirmBtn.setAttribute('data-bind-attr-title', 'confirmReasonZh');
  confirmBtn.setAttribute('data-bind-class-is-disabled', 'confirmDisabled');

  const cancelBtn = doc.createElement('button');
  cancelBtn.setAttribute('type', 'button');
  cancelBtn.className = 'v23-encounter-btn v23-encounter-cancel';
  cancelBtn.setAttribute('data-encounter-action', 'cancel');
  cancelBtn.setAttribute('data-bind-text', 'cancelLabel');
  cancelBtn.setAttribute('data-bind-attr-disabled', 'cancelDisabled');
  cancelBtn.setAttribute('data-bind-attr-aria-disabled', 'cancelDisabledAttr');
  cancelBtn.setAttribute('data-bind-class-is-disabled', 'cancelDisabled');

  commandsBar.appendChild(confirmBtn);
  commandsBar.appendChild(cancelBtn);
  root.appendChild(commandsBar);

  const feedbackBar = doc.createElement('div');
  feedbackBar.className = 'v23-encounter-feedback';
  feedbackBar.setAttribute('data-encounter-section', 'feedback');

  const queueCountEl = doc.createElement('span');
  queueCountEl.className = 'v23-encounter-queue-count';
  queueCountEl.setAttribute('data-encounter-field', 'queueCount');
  queueCountEl.setAttribute('data-bind-text', 'queueCountText');
  queueCountEl.setAttribute('data-bind-visible', 'showQueue');

  const queueList = doc.createElement('div');
  queueList.className = 'v23-encounter-queue';
  queueList.setAttribute('data-encounter-section', 'queue');
  queueList.setAttribute('data-bind-visible', 'showQueue');

  const outcomeEl = doc.createElement('div');
  outcomeEl.className = 'v23-encounter-outcome';
  outcomeEl.setAttribute('role', 'status');
  outcomeEl.setAttribute('aria-live', 'polite');
  outcomeEl.setAttribute('data-encounter-field', 'outcome');
  outcomeEl.setAttribute('data-bind-text', 'outcomeText');
  outcomeEl.setAttribute('data-bind-attr-data-outcome-status', 'outcomeStatus');
  outcomeEl.setAttribute('data-bind-visible', 'showOutcome');

  const rejectionEl = doc.createElement('div');
  rejectionEl.className = 'v23-encounter-rejection';
  rejectionEl.setAttribute('role', 'alert');
  rejectionEl.setAttribute('aria-live', 'assertive');
  rejectionEl.setAttribute('data-encounter-field', 'rejection');
  rejectionEl.setAttribute('data-bind-text', 'rejectionText');
  rejectionEl.setAttribute('data-bind-attr-data-rejection-reason', 'rejectionReason');
  rejectionEl.setAttribute('data-bind-visible', 'showRejection');

  feedbackBar.appendChild(queueCountEl);
  feedbackBar.appendChild(queueList);
  feedbackBar.appendChild(outcomeEl);
  feedbackBar.appendChild(rejectionEl);
  root.appendChild(feedbackBar);

  return {
    root,
    modesList,
    skillsList,
    targetsList,
    partsList,
    pointsList,
    queueList,
    confirmBtn,
    cancelBtn,
  };
}

function createModeRow(_item, _idx, doc) {
  const btn = doc.createElement('button');
  btn.setAttribute('type', 'button');
  btn.className = 'v23-encounter-btn v23-encounter-mode-btn';
  btn.setAttribute('data-encounter-action', 'mode');
  btn.setAttribute('data-bind-attr-data-mode', 'mode');
  btn.setAttribute('data-bind-attr-aria-pressed', 'activeAttr');
  btn.setAttribute('data-bind-attr-disabled', 'disabled');
  btn.setAttribute('data-bind-attr-aria-disabled', 'disabledAttr');
  btn.setAttribute('data-bind-attr-data-reason', 'reason');
  btn.setAttribute('data-bind-attr-title', 'reasonZh');
  btn.setAttribute('data-bind-class-is-active', 'active');
  btn.setAttribute('data-bind-class-is-disabled', 'disabled');

  const label = doc.createElement('span');
  label.className = 'v23-encounter-label';
  label.setAttribute('data-bind-text', 'label');

  const shortcut = doc.createElement('span');
  shortcut.className = 'v23-encounter-hotkey';
  shortcut.setAttribute('data-bind-text', 'shortcut');

  const reason = doc.createElement('span');
  reason.className = 'v23-encounter-reason';
  reason.setAttribute('data-encounter-role', 'reason');
  reason.setAttribute('data-bind-text', 'reasonZh');
  reason.setAttribute('data-bind-visible', 'showReason');

  btn.appendChild(label);
  btn.appendChild(shortcut);
  btn.appendChild(reason);
  return btn;
}

function createSkillRow(_item, _idx, doc) {
  const btn = doc.createElement('button');
  btn.setAttribute('type', 'button');
  btn.className = 'v23-encounter-btn v23-encounter-skill-btn';
  btn.setAttribute('data-encounter-action', 'skill');
  btn.setAttribute('data-bind-attr-data-skill-id', 'skillId');
  btn.setAttribute('data-bind-attr-data-slot-index', 'slotIndex');
  btn.setAttribute('data-bind-attr-aria-pressed', 'selectedAttr');
  btn.setAttribute('data-bind-attr-disabled', 'disabled');
  btn.setAttribute('data-bind-attr-aria-disabled', 'disabledAttr');
  btn.setAttribute('data-bind-attr-data-reason', 'reason');
  btn.setAttribute('data-bind-attr-title', 'reasonZh');
  btn.setAttribute('data-bind-class-is-selected', 'selected');
  btn.setAttribute('data-bind-class-is-disabled', 'disabled');

  const hotkey = doc.createElement('span');
  hotkey.className = 'v23-encounter-hotkey';
  hotkey.setAttribute('data-bind-text', 'hotkey');
  hotkey.setAttribute('data-bind-visible', 'showHotkey');

  const name = doc.createElement('span');
  name.className = 'v23-encounter-label';
  name.setAttribute('data-bind-text', 'name');

  const cd = doc.createElement('span');
  cd.className = 'v23-encounter-cooldown';
  cd.setAttribute('data-encounter-role', 'cooldown');
  cd.setAttribute('data-bind-text', 'cooldownText');
  cd.setAttribute('data-bind-visible', 'showCooldown');

  const reason = doc.createElement('span');
  reason.className = 'v23-encounter-reason';
  reason.setAttribute('data-encounter-role', 'reason');
  reason.setAttribute('data-bind-text', 'reasonZh');
  reason.setAttribute('data-bind-visible', 'showReason');

  btn.appendChild(hotkey);
  btn.appendChild(name);
  btn.appendChild(cd);
  btn.appendChild(reason);
  return btn;
}

function createTargetRow(_item, _idx, doc) {
  const btn = doc.createElement('button');
  btn.setAttribute('type', 'button');
  btn.className = 'v23-encounter-btn v23-encounter-target-btn';
  btn.setAttribute('data-encounter-action', 'target');
  btn.setAttribute('data-bind-attr-data-target-id', 'targetId');
  btn.setAttribute('data-bind-attr-aria-pressed', 'selectedAttr');
  btn.setAttribute('data-bind-attr-disabled', 'disabled');
  btn.setAttribute('data-bind-attr-aria-disabled', 'disabledAttr');
  btn.setAttribute('data-bind-attr-data-reason', 'reason');
  btn.setAttribute('data-bind-attr-title', 'reasonZh');
  btn.setAttribute('data-bind-class-is-selected', 'selected');
  btn.setAttribute('data-bind-class-is-disabled', 'disabled');
  btn.setAttribute('data-bind-class-is-dead', 'dead');

  const name = doc.createElement('span');
  name.className = 'v23-encounter-label';
  name.setAttribute('data-bind-text', 'name');

  const hp = doc.createElement('span');
  hp.className = 'v23-encounter-hp';
  hp.setAttribute('data-bind-text', 'hpText');
  hp.setAttribute('data-bind-visible', 'showHp');

  const reason = doc.createElement('span');
  reason.className = 'v23-encounter-reason';
  reason.setAttribute('data-encounter-role', 'reason');
  reason.setAttribute('data-bind-text', 'reasonZh');
  reason.setAttribute('data-bind-visible', 'showReason');

  btn.appendChild(name);
  btn.appendChild(hp);
  btn.appendChild(reason);
  return btn;
}

function createPartRow(_item, _idx, doc) {
  const btn = doc.createElement('button');
  btn.setAttribute('type', 'button');
  btn.className = 'v23-encounter-btn v23-encounter-part-btn';
  btn.setAttribute('data-encounter-action', 'part');
  btn.setAttribute('data-bind-attr-data-target-id', 'targetId');
  btn.setAttribute('data-bind-attr-data-part-id', 'partId');
  btn.setAttribute('data-bind-attr-aria-pressed', 'selectedAttr');
  btn.setAttribute('data-bind-attr-disabled', 'disabled');
  btn.setAttribute('data-bind-attr-aria-disabled', 'disabledAttr');
  btn.setAttribute('data-bind-attr-data-reason', 'reason');
  btn.setAttribute('data-bind-attr-title', 'reasonZh');
  btn.setAttribute('data-bind-class-is-selected', 'selected');
  btn.setAttribute('data-bind-class-is-disabled', 'disabled');
  btn.setAttribute('data-bind-class-is-broken', 'broken');
  btn.setAttribute('data-bind-class-is-exposed', 'exposed');

  const name = doc.createElement('span');
  name.className = 'v23-encounter-label';
  name.setAttribute('data-bind-text', 'name');

  const status = doc.createElement('span');
  status.className = 'v23-encounter-part-status';
  status.setAttribute('data-bind-text', 'statusText');
  status.setAttribute('data-bind-visible', 'showStatus');

  const reason = doc.createElement('span');
  reason.className = 'v23-encounter-reason';
  reason.setAttribute('data-encounter-role', 'reason');
  reason.setAttribute('data-bind-text', 'reasonZh');
  reason.setAttribute('data-bind-visible', 'showReason');

  btn.appendChild(name);
  btn.appendChild(status);
  btn.appendChild(reason);
  return btn;
}

function createPointRow(_item, _idx, doc) {
  const btn = doc.createElement('button');
  btn.setAttribute('type', 'button');
  btn.className = 'v23-encounter-btn v23-encounter-point-btn';
  btn.setAttribute('data-encounter-action', 'point');
  btn.setAttribute('data-bind-attr-data-point-key', 'key');
  btn.setAttribute('data-bind-attr-data-point-id', 'pointId');
  btn.setAttribute('data-bind-attr-aria-pressed', 'selectedAttr');
  btn.setAttribute('data-bind-attr-disabled', 'disabled');
  btn.setAttribute('data-bind-attr-aria-disabled', 'disabledAttr');
  btn.setAttribute('data-bind-attr-data-reason', 'reason');
  btn.setAttribute('data-bind-attr-title', 'reasonZh');
  btn.setAttribute('data-bind-class-is-selected', 'selected');
  btn.setAttribute('data-bind-class-is-disabled', 'disabled');

  const label = doc.createElement('span');
  label.className = 'v23-encounter-label';
  label.setAttribute('data-bind-text', 'label');

  const cost = doc.createElement('span');
  cost.className = 'v23-encounter-cost';
  cost.setAttribute('data-bind-text', 'costText');
  cost.setAttribute('data-bind-visible', 'showCost');

  const reason = doc.createElement('span');
  reason.className = 'v23-encounter-reason';
  reason.setAttribute('data-encounter-role', 'reason');
  reason.setAttribute('data-bind-text', 'reasonZh');
  reason.setAttribute('data-bind-visible', 'showReason');

  btn.appendChild(label);
  btn.appendChild(cost);
  btn.appendChild(reason);
  return btn;
}

function createQueueRow(_item, _idx, doc) {
  const row = doc.createElement('div');
  row.className = 'v23-encounter-queue-item';
  row.setAttribute('data-encounter-queue-item', 'true');
  row.setAttribute('data-bind-attr-data-command-id', 'commandId');
  row.setAttribute('data-bind-text', 'text');
  return row;
}

function patchBoundRow(rowEl, vm) {
  ViewBinding.patch(rowEl, vm);
}

function clearKeyedContainer(el) {
  const children = el.children || [];
  for (let i = 0; i < children.length; i += 1) {
    ViewBinding.invalidate(children[i]);
  }
  KeyedList.clear(el);
}

function findChildByAttr(parent, attrName, attrValue) {
  const children = parent?.children || [];
  for (let i = 0; i < children.length; i += 1) {
    if (children[i].getAttribute?.(attrName) === attrValue) return children[i];
  }
  return null;
}

function isTargetingDraft(snap) {
  if (!snap || !snap.active) return false;
  const st = snap.draft.status;
  return st === 'skill_selected' || st === 'target_ready' || (st === 'rejected' && snap.draft.skillId !== null);
}

function parseSlotIndexFromActionId(rawId) {
  const clean = rawId.trim().toLowerCase();
  const match = clean.match(/^(?:action_bar_|hotbar[._]slot[._]|slot[._]|hotbar[._]|encounter[._]skill[._])([1-9])$/);
  if (match) return Number(match[1]) - 1;
  if (/^[1-9]$/.test(clean)) return Number(clean) - 1;
  return -1;
}

function parseSlotIndexFromKeyEvent(evt) {
  if (!evt || evt.shiftKey || evt.ctrlKey || evt.altKey || evt.metaKey) return -1;
  if (typeof evt.code === 'string' && /^Digit[1-9]$/.test(evt.code)) {
    return Number(evt.code.slice(5)) - 1;
  }
  if (typeof evt.key === 'string' && /^[1-9]$/.test(evt.key)) {
    return Number(evt.key) - 1;
  }
  return -1;
}

function readActionResult(raw) {
  const rec = readPlainRecord(raw, 24);
  if (!rec || typeof rec.ok !== 'boolean') {
    return { ok: false, reason: 'invalid_submit_result', reasonZh: formatReasonZh('invalid_submit_result') };
  }
  if (rec.ok) {
    return { ok: true, status: typeof rec.status === 'string' ? rec.status : null };
  }
  const reason = isValidId(rec.reason) ? rec.reason : 'submit_rejected';
  const reasonZh = typeof rec.reasonZh === 'string' ? formatReasonZh(reason, rec.reasonZh) : formatReasonZh(reason);
  return { ok: false, reason, reasonZh };
}

/**
 * Creates a snapshot-driven, zero-rebuild encounter action HUD view bound to a
 * borrowed `EncounterControls` instance.
 *
 * @param {object} options
 * @returns {Readonly<object>}
 */
export function createEncounterActionView(options) {
  const opts = parseOptions(options, false);
  let controls = validateControls(opts.controls);
  if (!isDomElement(opts.container)) {
    throw new TypeError('EncounterActionView requires a valid DOM container element');
  }

  const container = opts.container;
  const doc = resolveDocument(opts.documentRef || container.ownerDocument);
  let focusManager = opts.focusManager ?? null;
  let modalManager = opts.modalManager ?? null;
  let inputRouter = opts.inputRouter ?? null;
  let inputStack = resolveInputStack(opts.inputStack ?? null, inputRouter);
  let isModalOpenFn = opts.isModalOpen ?? null;
  let isDraggingFn = opts.isDragging ?? null;
  let isSuppressedFn = opts.isSuppressed ?? null;
  let isComposingFn = opts.isComposing ?? null;
  let onRefreshFn = opts.onRefresh ?? null;

  let disposed = false;
  let dispatching = false;
  let composing = false;
  let suppressNextClick = false;
  let activePointer = null;
  let lastSnapshot = null;
  let lastContextKey = null;
  let focusedTargetId = null;
  let localRejection = null;
  let dismissedRejectionSig = null;
  let pointLookupByKey = new Map();
  let inputToken = null;
  let inputTokenPriority = null;
  let lastVisible = false;

  const dom = buildShellDom(doc);
  const { root } = dom;
  container.appendChild(root);

  // Compile shell bindings before dynamic keyed rows are mounted.
  ViewBinding.patch(root, {
    visible: false,
    paused: false,
    busy: false,
    stateTag: 'inactive',
    mode: null,
    error: null,
    validAttr: 'true',
    draftStatus: 'idle',
    partsSupportedAttr: 'false',
    actorText: '',
    budgetText: '',
    showBudget: false,
    modeText: '',
    pauseText: '',
    showPause: false,
    busyText: '',
    showBusy: false,
    draftText: DRAFT_LABELS_ZH.idle,
    showTargets: false,
    currentTargetText: '未选目标',
    showParts: false,
    showPoints: false,
    confirmLabel: '确认',
    confirmDisabled: true,
    confirmDisabledAttr: 'true',
    confirmReason: 'no_draft',
    confirmReasonZh: REASON_LABELS_ZH.no_draft,
    cancelLabel: '取消',
    cancelDisabled: true,
    cancelDisabledAttr: 'true',
    queueCountText: '',
    showQueue: false,
    outcomeText: '',
    outcomeStatus: null,
    showOutcome: false,
    rejectionText: '',
    rejectionReason: null,
    showRejection: false,
  });

  function resetTransientState(clearRejection = false) {
    composing = false;
    suppressNextClick = false;
    activePointer = null;
    if (clearRejection) {
      focusedTargetId = null;
      localRejection = null;
      dismissedRejectionSig = null;
    }
  }

  function releaseFocusIfInsideRoot() {
    const activeEl = doc.activeElement;
    if (activeEl && activeEl !== doc.body && typeof root.contains === 'function' && root.contains(activeEl)) {
      if (typeof activeEl.releaseFocus === 'function') {
        activeEl.releaseFocus();
      } else if (typeof activeEl.blur === 'function') {
        activeEl.blur();
      }
    }
  }

  function isComposingNow(evt = null) {
    if (composing || isImeEvent(evt)) return true;
    if (isComposingFn) {
      try {
        return Boolean(isComposingFn());
      } catch {
        return false;
      }
    }
    return false;
  }

  function isModalBlocked(snap) {
    if (snap && (snap.modalOpen || snap.focused === false)) return true;
    if (isElementInertOrHidden(root)) return true;
    if (focusManager && !focusManager.disposed) {
      if ((focusManager.getStackDepth?.() || 0) > 0) return true;
      if (focusManager.getActiveModalId?.() !== null && focusManager.getActiveModalId?.() !== undefined) return true;
    }
    if (modalManager && !modalManager.disposed && modalManager.isAnyOpen?.()) return true;
    if (inputStack && !inputStack.disposed) {
      if (inputStack.isModalActive?.()) return true;
      if (inputStack.hasBlockingContextAtLeast?.(InputContextPriority.CUTSCENE_DIALOGUE)) return true;
    }
    if (isModalOpenFn) {
      try {
        if (isModalOpenFn()) return true;
      } catch {
        return true;
      }
    }
    return false;
  }

  function isSuppressed() {
    if (!isSuppressedFn) return false;
    try {
      return Boolean(isSuppressedFn());
    } catch {
      return false;
    }
  }

  function isRouterDragging() {
    if (!inputRouter) return false;
    if (typeof inputRouter.isPointerButtonHeld !== 'function' || typeof inputRouter.wasPointerDrag !== 'function') {
      return false;
    }
    return (
      (inputRouter.isPointerButtonHeld(0) && inputRouter.wasPointerDrag(0)) ||
      (inputRouter.isPointerButtonHeld(1) && inputRouter.wasPointerDrag(1)) ||
      (inputRouter.isPointerButtonHeld(2) && inputRouter.wasPointerDrag(2))
    );
  }

  function isDraggingNow(evt = null) {
    if (evt && evt.isDrag === true) return true;
    if (activePointer && activePointer.dragged) return true;
    if (isRouterDragging()) return true;
    if (isDraggingFn) {
      try {
        return Boolean(isDraggingFn());
      } catch {
        return false;
      }
    }
    return false;
  }

  function isTextFocused(evt = null) {
    if (evt && evt.textFocused === true) return true;
    if (evt && evt.subMode === 'text_entry') return true;
    if (evt && isTextInputTarget(evt.target)) return true;
    if (isTextInputTarget(doc.activeElement)) return true;
    return false;
  }

  function focusElementIfAllowed(el) {
    if (!el || el.disabled || el.hidden || typeof el.focus !== 'function') return;
    if (isModalBlocked(lastSnapshot) || isTextFocused()) return;
    const activeEl = doc.activeElement;
    if (activeEl && activeEl !== doc.body && activeEl !== root && !root.contains(activeEl)) {
      return;
    }
    el.focus();
  }

  function releaseInputToken() {
    if (!inputToken) return;
    const tok = inputToken;
    inputToken = null;
    inputTokenPriority = null;
    if (typeof tok.release === 'function') {
      tok.release();
    } else if (inputStack && typeof inputStack.pop === 'function') {
      inputStack.pop(tok);
    }
  }

  function createInputContext(overrides) {
    let rec = Object.create(null);
    if (overrides !== undefined) {
      rec = readPlainRecord(overrides, 8);
      if (!rec) throw new TypeError('InputContext overrides must be a plain object');
      for (const k of Object.keys(rec)) {
        if (!ALLOWED_CONTEXT_OVERRIDE_KEYS.has(k)) {
          throw new TypeError(`Unexpected InputContext override: ${k}`);
        }
      }
    }
    const desiredPriority = isTargetingDraft(lastSnapshot)
      ? InputContextPriority.COMBAT_TARGETING
      : InputContextPriority.COMBAT;
    const priority = hasOwn(rec, 'priority') && isFiniteNum(rec.priority) ? rec.priority : desiredPriority;
    const id = hasOwn(rec, 'id') && isValidId(rec.id) ? rec.id : 'hud.encounter_actions';
    const owner = hasOwn(rec, 'owner') && isValidId(rec.owner) ? rec.owner : 'EncounterActionView';
    const blocking = hasOwn(rec, 'blocking') ? Boolean(rec.blocking) : false;
    return {
      id,
      owner,
      priority,
      blocking,
      subMode: priority >= InputContextPriority.COMBAT_TARGETING ? 'combat_targeting' : 'combat_turn',
      handle(action) {
        return handleAction(action);
      },
      onResetTransientInput() {
        resetTransientState(false);
      },
    };
  }

  function syncInputContext(snap, visible) {
    if (!inputStack || inputStack.disposed || disposed || !visible || !snap || !snap.active || snap.disposed) {
      releaseInputToken();
      return;
    }
    const desiredPriority = isTargetingDraft(snap)
      ? InputContextPriority.COMBAT_TARGETING
      : InputContextPriority.COMBAT;
    if (inputToken && inputTokenPriority === desiredPriority && !inputToken.released) {
      return;
    }
    releaseInputToken();
    const ctx = createInputContext({ priority: desiredPriority, blocking: false });
    const tok = inputStack.push(ctx);
    inputToken = tok || {
      released: false,
      release() {
        if (typeof inputStack?.pop === 'function') inputStack.pop(ctx.id);
      },
    };
    inputTokenPriority = desiredPriority;
  }

  function getActiveSkill(snap) {
    if (!snap || !snap.draft.skillId) return null;
    for (let i = 0; i < snap.skills.length; i += 1) {
      if (snap.skills[i].skillId === snap.draft.skillId) return snap.skills[i];
    }
    return null;
  }

  function isPointSkill(skill) {
    return Boolean(skill && (skill.isMove || POINT_TARGET_KINDS.has(skill.targeting.kind)));
  }

  function resolveInspectedTarget(snap) {
    if (!snap || snap.targets.length === 0) return null;
    if (snap.draft.targetId) {
      const selected = snap.targets.find((t) => t.targetId === snap.draft.targetId);
      if (selected) return selected;
    }
    if (focusedTargetId) {
      const focused = snap.targets.find((t) => t.targetId === focusedTargetId);
      if (focused) return focused;
    }
    return snap.targets[0];
  }

  function renderSnapshot(snap) {
    const contextKey = makeContextKey(snap);
    if (lastContextKey !== null && lastContextKey !== contextKey) {
      releaseFocusIfInsideRoot();
      resetTransientState(true);
    }
    lastContextKey = contextKey;
    lastSnapshot = snap;

    const visible = Boolean(snap.active && !snap.disposed && snap.valid && !isSuppressed());
    if (lastVisible && !visible) {
      releaseFocusIfInsideRoot();
      resetTransientState(false);
    }
    lastVisible = visible;

    const activeSkill = getActiveSkill(snap);
    const pointMode = isPointSkill(activeSkill) || (snap.draft.kind === 'move' && snap.draft.status !== 'idle');
    const inspectedTarget = pointMode ? null : resolveInspectedTarget(snap);
    if (snap.draft.targetId && snap.draft.status !== 'accepted') {
      focusedTargetId = snap.draft.targetId;
    } else if (snap.draft.status === 'idle' || snap.draft.status === 'accepted') {
      focusedTargetId = null;
    } else if (focusedTargetId && !snap.targets.some((t) => t.targetId === focusedTargetId)) {
      focusedTargetId = null;
    }

    const modeRows = visible
      ? snap.modes.map((m) => {
          const disabled = !m.available;
          const showReason = !m.active && disabled && m.reason !== null && m.reason !== 'same_mode';
          const reasonZh = showReason ? formatReasonZh(m.reason) : null;
          return {
            key: m.mode,
            mode: m.mode,
            label: MODE_LABELS_ZH[m.mode] || m.mode,
            shortcut: MODE_SHORTCUTS[m.mode] || '',
            active: m.active,
            activeAttr: m.active ? 'true' : 'false',
            disabled,
            disabledAttr: disabled ? 'true' : 'false',
            reason: showReason ? m.reason : null,
            reasonZh: reasonZh || '',
            showReason,
          };
        })
      : [];

    const skillNameById = new Map();
    const skillRows = visible
      ? snap.skills.map((s, idx) => {
          skillNameById.set(s.skillId, s.name);
          const disabled = !snap.canAct || !s.available;
          const reasonCode = !snap.canAct ? (s.reason || snap.canActReason) : s.reason;
          const cooldownText = formatCooldownZh(s.cooldownRounds, s.cooldownMs);
          const showReason = disabled && reasonCode !== null;
          const reasonZh = showReason ? formatReasonZh(reasonCode, s.reasonZh) : '';
          return {
            key: s.skillId,
            skillId: s.skillId,
            slotIndex: String(idx),
            hotkey: idx < 9 ? String(idx + 1) : '',
            showHotkey: idx < 9,
            name: s.name,
            cooldownText,
            showCooldown: cooldownText.length > 0,
            selected: s.selected,
            selectedAttr: s.selected ? 'true' : 'false',
            disabled,
            disabledAttr: disabled ? 'true' : 'false',
            reason: showReason ? reasonCode : null,
            reasonZh,
            showReason,
          };
        })
      : [];

    const targetNameById = new Map();
    const showTargets = visible && !pointMode && snap.targets.length > 0;
    const targetRows = showTargets
      ? snap.targets.map((t) => {
          targetNameById.set(t.targetId, t.name);
          const disabled = !snap.canAct || !t.selectable;
          const reasonCode = !snap.canAct ? (t.selectableReason || snap.canActReason) : t.selectableReason;
          const hideIdleReason = reasonCode === 'no_skill_selected' && snap.draft.status === 'idle';
          const showReason = disabled && reasonCode !== null && !hideIdleReason;
          const reasonZh = showReason ? formatReasonZh(reasonCode) : '';
          const hpText = formatHpText(t.alive, t.hp, t.maxHp);
          return {
            key: t.targetId,
            targetId: t.targetId,
            name: t.name,
            hpText,
            showHp: hpText.length > 0,
            dead: !t.alive,
            selected: t.selected,
            selectedAttr: t.selected ? 'true' : 'false',
            disabled,
            disabledAttr: disabled ? 'true' : 'false',
            reason: showReason ? reasonCode : null,
            reasonZh,
            showReason,
          };
        })
      : [];

    const hasUnitSkill = Boolean(activeSkill && !pointMode);
    const showParts = Boolean(
      visible && !pointMode && inspectedTarget && inspectedTarget.parts.length > 0
    );
    const partRows = showParts
      ? inspectedTarget.parts.map((p) => {
          const disabled = !snap.canAct || !hasUnitSkill || !p.available;
          const reasonCode = !snap.canAct
            ? (p.reason || snap.canActReason)
            : !hasUnitSkill
              ? (p.reason === 'parts_unsupported' ? 'parts_unsupported' : 'no_skill_selected')
              : p.reason;
          const hideIdleReason = reasonCode === 'no_skill_selected' && snap.draft.status === 'idle';
          const showReason = disabled && reasonCode !== null && !hideIdleReason;
          const reasonZh = showReason ? formatReasonZh(reasonCode) : '';
          let statusText = '';
          if (p.broken) statusText = '已破坏';
          else if (p.exposed) statusText = '破绽';
          else if (p.hp !== null && p.maxHp !== null) statusText = `${p.hp}/${p.maxHp}`;
          return {
            key: `${inspectedTarget.targetId}:${p.partId}`,
            targetId: inspectedTarget.targetId,
            partId: p.partId,
            name: p.name,
            statusText,
            showStatus: statusText.length > 0,
            broken: p.broken,
            exposed: p.exposed,
            selected: p.selected,
            selectedAttr: p.selected ? 'true' : 'false',
            disabled,
            disabledAttr: disabled ? 'true' : 'false',
            reason: showReason ? reasonCode : null,
            reasonZh,
            showReason,
          };
        })
      : [];

    const showPoints = Boolean(
      visible && pointMode && Array.isArray(snap.walkablePoints) && snap.walkablePoints.length > 0
    );
    pointLookupByKey = new Map();
    const pointRows = showPoints
      ? snap.walkablePoints.map((pt, idx) => {
          const key = pt.pointId ?? `${pt.x},${pt.y},${pt.z}`;
          pointLookupByKey.set(key, pt);
          const usable = pt.walkable && pt.reachable;
          const disabled = !snap.canAct || (activeSkill?.isMove && !snap.canMove) || !usable;
          const reasonCode = !usable
            ? 'point_not_walkable'
            : !snap.canAct
              ? snap.canActReason
              : activeSkill?.isMove && !snap.canMove
                ? snap.canMoveReason
                : null;
          const showReason = disabled && reasonCode !== null;
          return {
            key,
            pointId: pt.pointId,
            label: `点位 ${idx + 1} (${formatCoord(pt.x)}, ${formatCoord(pt.z)})`,
            costText: pt.cost !== null ? `${pt.cost.toFixed(1)}m` : '',
            showCost: pt.cost !== null,
            selected: pt.selected,
            selectedAttr: pt.selected ? 'true' : 'false',
            disabled,
            disabledAttr: disabled ? 'true' : 'false',
            reason: showReason ? reasonCode : null,
            reasonZh: showReason ? formatReasonZh(reasonCode) : '',
            showReason,
          };
        })
      : [];

    const actorNameById = new Map(targetNameById);
    if (snap.actor) actorNameById.set(snap.actor.actorId, snap.actor.name);
    const showQueue = visible && snap.queue.length > 0;
    const queueRows = showQueue
      ? snap.queue.map((q, idx) => {
          const who = q.actorId ? (actorNameById.get(q.actorId) || q.actorId) : '角色';
          const what = q.skillId ? (skillNameById.get(q.skillId) || q.skillId) : '动作';
          const phase = q.phase ? (PHASE_LABELS_ZH[q.phase] || '排队中') : '排队中';
          return {
            key: q.commandId ?? `${idx}:${q.actorId ?? ''}:${q.skillId ?? ''}:${q.phase ?? ''}`,
            commandId: q.commandId,
            text: `${who} ${what} ${phase}`,
          };
        })
      : [];

    let currentTargetText = '未选目标';
    if (snap.draft.kind === 'move' && snap.draft.targetPoint) {
      currentTargetText = `目标点 (${formatCoord(snap.draft.targetPoint.x)}, ${formatCoord(snap.draft.targetPoint.z)})`;
    } else if (snap.draft.targetId) {
      const tgt = snap.targets.find((t) => t.targetId === snap.draft.targetId);
      const tLabel = tgt ? tgt.name : (snap.actor && snap.actor.actorId === snap.draft.targetId ? snap.actor.name : snap.draft.targetId);
      if (snap.draft.partId) {
        const part = tgt?.parts.find((p) => p.partId === snap.draft.partId);
        currentTargetText = `目标 ${tLabel} (${part ? part.name : snap.draft.partId})`;
      } else {
        currentTargetText = `目标 ${tLabel}`;
      }
    } else if (snap.draft.targetPoint) {
      currentTargetText = `目标点 (${formatCoord(snap.draft.targetPoint.x)}, ${formatCoord(snap.draft.targetPoint.z)})`;
    } else if (inspectedTarget) {
      currentTargetText = `预览 ${inspectedTarget.name}`;
    }

    const snapRejSig = makeRejectionSignature(snap.lastRejection);
    if (snapRejSig !== dismissedRejectionSig && dismissedRejectionSig !== null) {
      dismissedRejectionSig = null;
    }
    let activeRejection = localRejection;
    if (!activeRejection && snap.lastRejection && snapRejSig !== dismissedRejectionSig) {
      activeRejection = {
        reason: snap.lastRejection.reason,
        reasonZh: formatReasonZh(snap.lastRejection.reason, snap.lastRejection.reasonZh),
      };
    }
    if (!activeRejection && !snap.valid && snap.error) {
      activeRejection = {
        reason: snap.error,
        reasonZh: formatReasonZh(snap.error),
      };
    }

    let outcomeText = '';
    let outcomeStatus = null;
    if (snap.lastOutcome) {
      outcomeStatus = snap.lastOutcome.status;
      const skillLabel = snap.lastOutcome.skillId
        ? (skillNameById.get(snap.lastOutcome.skillId) || (snap.lastOutcome.kind === 'move' ? '移动' : '技能'))
        : (snap.lastOutcome.kind === 'move' ? '移动' : '指令');
      if (snap.lastOutcome.status === 'accepted') {
        outcomeText = `已提交 ${skillLabel}`;
      } else if (snap.lastOutcome.status === 'rejected') {
        outcomeText = `已拒绝 ${formatReasonZh(snap.lastOutcome.reason, snap.lastOutcome.reasonZh)}`;
      }
    }

    const actorHpText = snap.actor ? formatHpText(snap.actor.alive, snap.actor.hp, snap.actor.maxHp) : '';
    const actorText = snap.actor
      ? (actorHpText ? `${snap.actor.name} HP ${actorHpText}` : snap.actor.name)
      : '无可控角色';
    const budgetText = formatBudgetText(snap.actor);
    const modeText = snap.mode ? (MODE_LABELS_ZH[snap.mode] || snap.mode) : '';
    const pauseText = snap.tacticalPause ? '战术暂停' : snap.externalPaused ? '已暂停' : '';
    const busyText =
      snap.draft.status === 'submitting'
        ? '提交中'
        : snap.transitioning
          ? '切换中'
          : snap.busy
            ? '动作执行中'
            : '';
    const stateTag = snap.disposed ? 'disposed' : !snap.valid ? 'invalid' : visible ? 'active' : 'inactive';
    const confirmDisabled = !snap.canConfirm;
    const cancelDisabled = !snap.canCancel;

    ViewBinding.patch(root, {
      visible,
      paused: Boolean(snap.paused),
      busy: Boolean(snap.busy || snap.transitioning),
      stateTag,
      mode: snap.mode,
      error: snap.error,
      validAttr: snap.valid ? 'true' : 'false',
      draftStatus: snap.draft.status,
      partsSupportedAttr: snap.capabilities.parts ? 'true' : 'false',
      actorText,
      budgetText,
      showBudget: visible && budgetText.length > 0,
      modeText,
      pauseText,
      showPause: visible && pauseText.length > 0,
      busyText,
      showBusy: visible && busyText.length > 0,
      draftText: DRAFT_LABELS_ZH[snap.draft.status] || '待命',
      showTargets,
      currentTargetText,
      showParts,
      showPoints,
      confirmLabel: snap.draft.status === 'submitting' ? '提交中' : '确认',
      confirmDisabled,
      confirmDisabledAttr: confirmDisabled ? 'true' : 'false',
      confirmReason: confirmDisabled ? snap.canConfirmReason : null,
      confirmReasonZh: confirmDisabled && snap.canConfirmReason ? formatReasonZh(snap.canConfirmReason) : null,
      cancelLabel: '取消',
      cancelDisabled,
      cancelDisabledAttr: cancelDisabled ? 'true' : 'false',
      queueCountText: showQueue ? `排队 ${snap.queue.length}` : '',
      showQueue,
      outcomeText,
      outcomeStatus,
      showOutcome: visible && outcomeText.length > 0,
      rejectionText: activeRejection ? activeRejection.reasonZh : '',
      rejectionReason: activeRejection ? activeRejection.reason : null,
      showRejection: Boolean(activeRejection && activeRejection.reasonZh.length > 0),
    });

    const listKeyFn = (item) => item.key;
    KeyedList.reconcile(dom.modesList, modeRows, { keyFn: listKeyFn, createRow: createModeRow, patchRow: patchBoundRow, virtual: false, documentRef: doc });
    KeyedList.reconcile(dom.skillsList, skillRows, { keyFn: listKeyFn, createRow: createSkillRow, patchRow: patchBoundRow, virtual: false, documentRef: doc });
    KeyedList.reconcile(dom.targetsList, targetRows, { keyFn: listKeyFn, createRow: createTargetRow, patchRow: patchBoundRow, virtual: false, documentRef: doc });
    KeyedList.reconcile(dom.partsList, partRows, { keyFn: listKeyFn, createRow: createPartRow, patchRow: patchBoundRow, virtual: false, documentRef: doc });
    KeyedList.reconcile(dom.pointsList, pointRows, { keyFn: listKeyFn, createRow: createPointRow, patchRow: patchBoundRow, virtual: false, documentRef: doc });
    KeyedList.reconcile(dom.queueList, queueRows, { keyFn: listKeyFn, createRow: createQueueRow, patchRow: patchBoundRow, virtual: false, documentRef: doc });

    syncInputContext(snap, visible);

    if (onRefreshFn) {
      try {
        onRefreshFn(Object.freeze({ active: snap.active, visible, disposed: snap.disposed, valid: snap.valid, mode: snap.mode }));
      } catch {
        // Ignore observer callback failures during UI refresh
      }
    }
    return snap;
  }

  function refresh() {
    if (disposed || !controls) return null;
    const snap = readSnapshotSafe(controls);
    return renderSnapshot(snap);
  }

  function showLocalRejection(reason, fallbackZh = null) {
    const code = isValidId(reason) ? reason : 'skill_unavailable';
    localRejection = { reason: code, reasonZh: formatReasonZh(code, fallbackZh) };
    if (lastSnapshot) {
      renderSnapshot(lastSnapshot);
    }
    return { ok: false, reason: code, reasonZh: localRejection.reasonZh };
  }

  function runControllerCall(fn) {
    if (disposed || !controls) return { ok: false, reason: 'disposed', reasonZh: REASON_LABELS_ZH.disposed };
    if (dispatching) return { ok: false, reason: 'busy', reasonZh: REASON_LABELS_ZH.busy };
    const snapBefore = lastSnapshot;
    if (!snapBefore || !snapBefore.active || snapBefore.disposed) {
      const latest = refresh();
      return {
        ok: false,
        reason: latest?.disposed ? 'disposed' : 'not_in_combat',
        reasonZh: formatReasonZh(latest?.disposed ? 'disposed' : 'not_in_combat'),
      };
    }
    if (isModalBlocked(snapBefore)) {
      return showLocalRejection('modal_open');
    }
    if (isComposingNow()) {
      return { ok: false, reason: 'ime_composing', reasonZh: '输入法组合中。' };
    }

    const expectedOpts = buildContextOpts(snapBefore);
    dispatching = true;
    let rawResult;
    try {
      rawResult = fn(expectedOpts);
    } catch {
      dispatching = false;
      localRejection = { reason: 'controller_threw', reasonZh: REASON_LABELS_ZH.controller_threw };
      if (!disposed && controls) refresh();
      return { ok: false, reason: 'controller_threw', reasonZh: REASON_LABELS_ZH.controller_threw };
    }
    dispatching = false;

    const result = readActionResult(rawResult);
    if (disposed || !controls) {
      return { ok: false, reason: 'disposed', reasonZh: REASON_LABELS_ZH.disposed };
    }
    const nextSnap = readSnapshotSafe(controls);
    if (result.ok) {
      localRejection = null;
      dismissedRejectionSig = makeRejectionSignature(nextSnap.lastRejection);
    } else {
      localRejection = { reason: result.reason, reasonZh: result.reasonZh };
    }
    renderSnapshot(nextSnap);
    return result;
  }

  function activateSkill(skillId) {
    if (!lastSnapshot) return { ok: false, reason: 'not_in_combat' };
    const skill = lastSnapshot.skills.find((s) => s.skillId === skillId);
    if (!skill) return showLocalRejection('unknown_skill');
    if (!lastSnapshot.canAct) return showLocalRejection(lastSnapshot.canActReason || 'busy');
    if (!skill.available) return showLocalRejection(skill.reason || 'skill_unavailable', skill.reasonZh);
    const res = runControllerCall((opts) => (opts ? controls.selectSkill(skillId, opts) : controls.selectSkill(skillId)));
    if (res.ok && (!lastSnapshot || !lastSnapshot.draft.targetId)) {
      focusedTargetId = null;
      if (lastSnapshot) renderSnapshot(lastSnapshot);
    }
    if (res.ok) {
      focusElementIfAllowed(findChildByAttr(dom.skillsList, 'data-skill-id', skillId));
    }
    return res;
  }

  function activateTarget(targetId) {
    if (!lastSnapshot) return { ok: false, reason: 'not_in_combat' };
    const tgt = lastSnapshot.targets.find((t) => t.targetId === targetId);
    if (!tgt) return showLocalRejection('target_not_found');
    if (!lastSnapshot.canAct) return showLocalRejection(lastSnapshot.canActReason || 'busy');
    if (!tgt.selectable) return showLocalRejection(tgt.selectableReason || 'invalid_target');
    const res = runControllerCall((opts) => (opts ? controls.target(targetId, opts) : controls.target(targetId)));
    if (!res.ok && res.reason === 'part_required') {
      focusedTargetId = targetId;
      if (lastSnapshot) renderSnapshot(lastSnapshot);
    }
    return res;
  }

  function activatePart(targetId, partId) {
    if (!lastSnapshot) return { ok: false, reason: 'not_in_combat' };
    if (!lastSnapshot.capabilities.parts) return showLocalRejection('parts_unsupported');
    const activeSkill = getActiveSkill(lastSnapshot);
    if (!activeSkill) return showLocalRejection('no_skill_selected');
    const tgt = lastSnapshot.targets.find((t) => t.targetId === targetId);
    if (!tgt) return showLocalRejection('missing_target');
    const part = tgt.parts.find((p) => p.partId === partId);
    if (!part) return showLocalRejection('part_unavailable');
    if (!lastSnapshot.canAct) return showLocalRejection(lastSnapshot.canActReason || 'busy');
    if (!part.available) return showLocalRejection(part.reason || 'part_unavailable');
    return runControllerCall((opts) =>
      opts ? controls.target({ targetId, partId }, opts) : controls.target({ targetId, partId })
    );
  }

  function activatePointByKey(key) {
    if (!lastSnapshot) return { ok: false, reason: 'not_in_combat' };
    const pt = pointLookupByKey.get(key);
    if (!pt) return showLocalRejection('invalid_point');
    if (!lastSnapshot.canAct) return showLocalRejection(lastSnapshot.canActReason || 'busy');
    const activeSkill = getActiveSkill(lastSnapshot);
    const isMove = Boolean(activeSkill?.isMove || lastSnapshot.draft.kind === 'move');
    if (isMove && !lastSnapshot.canMove) return showLocalRejection(lastSnapshot.canMoveReason || 'move_unsupported');
    if (!pt.walkable || !pt.reachable) return showLocalRejection('point_not_walkable');
    const selection = pt.pointId !== null
      ? (isMove ? { kind: 'move', pointId: pt.pointId } : { pointId: pt.pointId })
      : (isMove ? { kind: 'move', point: { x: pt.x, y: pt.y, z: pt.z } } : { point: { x: pt.x, y: pt.y, z: pt.z } });
    return runControllerCall((opts) => (opts ? controls.target(selection, opts) : controls.target(selection)));
  }

  function activateConfirm() {
    if (!lastSnapshot) return { ok: false, reason: 'not_in_combat' };
    if (!lastSnapshot.canConfirm) {
      return showLocalRejection(lastSnapshot.canConfirmReason || 'no_draft');
    }
    const res = runControllerCall((opts) => (opts ? controls.confirm(opts) : controls.confirm()));
    if (res.ok) {
      focusedTargetId = null;
    }
    return res;
  }

  function activateCancel() {
    if (!lastSnapshot) return { ok: false, reason: 'not_in_combat' };
    if (!lastSnapshot.canCancel) {
      if (lastSnapshot.draft.status === 'submitting') return showLocalRejection('cannot_cancel_submitting');
      return { ok: false, reason: 'nothing_to_cancel' };
    }
    const res = runControllerCall((opts) => (opts ? controls.cancel(opts) : controls.cancel()));
    if (res.ok) {
      focusedTargetId = null;
    }
    return res;
  }

  function activateModeSwitch(targetMode) {
    if (!lastSnapshot) return { ok: false, reason: 'not_in_combat' };
    if (!ENCOUNTER_MODE_SET.has(targetMode)) return showLocalRejection('invalid_mode');
    const entry = lastSnapshot.modes.find((m) => m.mode === targetMode);
    if (entry && !entry.available) {
      return showLocalRejection(entry.reason || 'mode_switch_blocked');
    }
    return runControllerCall((opts) => (opts ? controls.changeMode(targetMode, opts) : controls.changeMode(targetMode)));
  }

  function activateButtonElement(btn) {
    const action = btn.getAttribute?.('data-encounter-action');
    if (!action) return null;
    if (action === 'skill') {
      const skillId = btn.getAttribute('data-skill-id');
      return skillId ? activateSkill(skillId) : null;
    }
    if (action === 'target') {
      const targetId = btn.getAttribute('data-target-id');
      return targetId ? activateTarget(targetId) : null;
    }
    if (action === 'part') {
      const targetId = btn.getAttribute('data-target-id');
      const partId = btn.getAttribute('data-part-id');
      return targetId && partId ? activatePart(targetId, partId) : null;
    }
    if (action === 'point') {
      const key = btn.getAttribute('data-point-key');
      return key ? activatePointByKey(key) : null;
    }
    if (action === 'confirm') return activateConfirm();
    if (action === 'cancel') return activateCancel();
    if (action === 'mode') {
      const mode = btn.getAttribute('data-mode');
      return mode ? activateModeSwitch(mode) : null;
    }
    return null;
  }

  function cycleTarget(delta) {
    const snap = lastSnapshot;
    if (!snap) return false;
    const activeSkill = getActiveSkill(snap);
    if (isPointSkill(activeSkill) || (snap.draft.kind === 'move' && snap.draft.status !== 'idle')) {
      const usable = (snap.walkablePoints || []).filter((pt) => pt.walkable && pt.reachable);
      if (usable.length === 0) return false;
      const curIdx = usable.findIndex((pt) => pt.selected);
      const nextIdx = curIdx === -1
        ? (delta > 0 ? 0 : usable.length - 1)
        : (curIdx + delta + usable.length) % usable.length;
      const nextPt = usable[nextIdx];
      const key = nextPt.pointId ?? `${nextPt.x},${nextPt.y},${nextPt.z}`;
      activatePointByKey(key);
      focusElementIfAllowed(findChildByAttr(dom.pointsList, 'data-point-key', key));
      return true;
    }
    const selectable = snap.targets.filter((t) => t.selectable);
    if (selectable.length === 0) {
      if (isTargetingDraft(snap)) {
        showLocalRejection('target_required');
        return true;
      }
      return false;
    }
    const curId = snap.draft.targetId || focusedTargetId;
    const curIdx = selectable.findIndex((t) => t.targetId === curId);
    const nextIdx = curIdx === -1
      ? (delta > 0 ? 0 : selectable.length - 1)
      : (curIdx + delta + selectable.length) % selectable.length;
    const nextTarget = selectable[nextIdx];
    activateTarget(nextTarget.targetId);
    focusElementIfAllowed(findChildByAttr(dom.targetsList, 'data-target-id', nextTarget.targetId));
    return true;
  }

  function cyclePart(delta) {
    const snap = lastSnapshot;
    if (!snap) return false;
    if (!snap.capabilities.parts) {
      showLocalRejection('parts_unsupported');
      return true;
    }
    const activeSkill = getActiveSkill(snap);
    if (!activeSkill) {
      showLocalRejection('no_skill_selected');
      return true;
    }
    if (!activeSkill.targeting.allowPart) {
      showLocalRejection('part_not_allowed');
      return true;
    }
    const targetId = snap.draft.targetId || focusedTargetId;
    if (!targetId) {
      showLocalRejection('missing_target');
      return true;
    }
    const tgt = snap.targets.find((t) => t.targetId === targetId);
    if (!tgt || tgt.parts.length === 0) {
      showLocalRejection('part_unavailable');
      return true;
    }
    const available = tgt.parts.filter((p) => p.available);
    if (available.length === 0) {
      showLocalRejection(tgt.parts.some((p) => p.broken) ? 'part_broken' : 'part_unavailable');
      return true;
    }
    const curIdx = available.findIndex((p) => p.selected);
    const nextIdx = curIdx === -1
      ? (delta > 0 ? 0 : available.length - 1)
      : (curIdx + delta + available.length) % available.length;
    const nextPart = available[nextIdx];
    activatePart(tgt.targetId, nextPart.partId);
    focusElementIfAllowed(findChildByAttr(dom.partsList, 'data-part-id', nextPart.partId));
    return true;
  }

  function moveRowFocus(focusedBtn, delta) {
    const parent = focusedBtn.parentElement;
    if (!parent) return false;
    const siblings = Array.from(parent.querySelectorAll('button')).filter(
      (b) => !b.disabled && !b.hidden && b.getAttribute?.('aria-hidden') !== 'true'
    );
    if (siblings.length === 0) return false;
    const idx = siblings.indexOf(focusedBtn);
    const nextIdx = idx === -1 ? 0 : (idx + delta + siblings.length) % siblings.length;
    siblings[nextIdx].focus?.();
    return true;
  }

  function checkIntentGate(intentActionId, evt, device = 'keyboard', priority = 10) {
    const snap = lastSnapshot;
    if (!snap || !snap.active || snap.disposed || !snap.valid) return false;
    const modal = isModalBlocked(snap);
    const textFocused = isTextFocused(evt);
    const composingNow = isComposingNow(evt);
    const chosen = chooseIntent(
      {
        actionId: intentActionId,
        phase: 'pressed',
        isComposing: composingNow,
        key: evt?.key,
        keyCode: evt?.keyCode,
        code: evt?.code,
        repeat: Boolean(evt?.repeat),
        device,
        textFocused,
      },
      [
        {
          intentId: `encounter.${intentActionId}`,
          actionId: intentActionId,
          targetId: null,
          layer: 'combat',
          priority,
          distanceM: 0,
          enabled: true,
          labelKey: `encounter.${intentActionId}`,
        },
      ],
      {
        inCombat: Boolean(snap.active),
        modalOpen: modal,
        paused: Boolean(snap.externalPaused),
        textFocused,
        isComposing: composingNow,
      }
    );
    return Boolean(chosen.winner);
  }

  function handleConfirmIntent(evt, device = 'keyboard') {
    const snap = lastSnapshot;
    if (!snap || !snap.active) return false;
    const activeEl = doc.activeElement;
    const focusedBtn =
      activeEl && root.contains(activeEl) && typeof activeEl.closest === 'function'
        ? activeEl.closest('[data-encounter-action]')
        : null;

    if (focusedBtn) {
      const action = focusedBtn.getAttribute('data-encounter-action');
      const isAlreadySelected = focusedBtn.getAttribute('aria-pressed') === 'true';
      const isSelectionAction = action === 'skill' || action === 'target' || action === 'part' || action === 'point';
      if (isSelectionAction && isAlreadySelected && snap.draft.status === 'target_ready') {
        if (!checkIntentGate('encounter_confirm', evt, device, 20)) return false;
        activateConfirm();
        return true;
      }
      if (!checkIntentGate(`encounter_btn_${action}`, evt, device, 20)) return false;
      activateButtonElement(focusedBtn);
      return true;
    }

    if (snap.draft.status === 'target_ready') {
      if (!checkIntentGate('encounter_confirm', evt, device, 20)) return false;
      activateConfirm();
      return true;
    }
    if (snap.draft.status === 'skill_selected') {
      if (!checkIntentGate('encounter_confirm', evt, device, 20)) return false;
      showLocalRejection('target_required');
      return true;
    }
    if (snap.draft.status === 'rejected' && snap.draft.skillId !== null) {
      if (!checkIntentGate('encounter_confirm', evt, device, 20)) return false;
      showLocalRejection(snap.draft.reason || 'draft_rejected', snap.draft.reasonZh);
      return true;
    }
    return false;
  }

  function handleAction(actionOrId) {
    if (disposed || !controls || !actionOrId) return false;
    if (typeof actionOrId === 'object') {
      if (isImeEvent(actionOrId)) return false;
      if (actionOrId.phase !== undefined && actionOrId.phase !== 'pressed') return false;
      if (actionOrId.repeat === true) return false;
      if (actionOrId.isDrag === true) return false;
      if (actionOrId.defaultPrevented === true) return false;
    }
    if (isComposingNow() || isDraggingNow() || isTextFocused(typeof actionOrId === 'object' ? actionOrId : null)) {
      return false;
    }
    const snap = lastSnapshot;
    if (!snap || !snap.active || snap.disposed || !snap.valid || isSuppressed()) return false;
    if (isModalBlocked(snap)) return false;

    const rawId = typeof actionOrId === 'string' ? actionOrId : actionOrId.id;
    if (typeof rawId !== 'string' || rawId.trim().length === 0) return false;
    const clean = rawId.trim().toLowerCase();
    const evt = typeof actionOrId === 'object' ? actionOrId : { id: clean, phase: 'pressed' };
    const device = typeof evt.device === 'string' ? evt.device : 'keyboard';

    const slotIdx = parseSlotIndexFromActionId(clean);
    if (slotIdx >= 0) {
      const skill = snap.skills[slotIdx];
      if (!skill) return false;
      if (!checkIntentGate(`encounter_skill_${slotIdx + 1}`, evt, device, 15)) return false;
      activateSkill(skill.skillId);
      return true;
    }

    if (clean === INPUT_ACTIONS.TARGET_CYCLE_NEXT || clean === 'encounter.target_next') {
      if (!isTargetingDraft(snap)) return false;
      if (!checkIntentGate('encounter_target_next', evt, device, 15)) return false;
      return cycleTarget(1);
    }
    if (clean === INPUT_ACTIONS.TARGET_CYCLE_PREV || clean === 'encounter.target_prev') {
      if (!isTargetingDraft(snap)) return false;
      if (!checkIntentGate('encounter_target_prev', evt, device, 15)) return false;
      return cycleTarget(-1);
    }
    if (clean === 'encounter.part_next') {
      if (!checkIntentGate('encounter_part_next', evt, device, 15)) return false;
      return cyclePart(1);
    }
    if (clean === 'encounter.part_prev') {
      if (!checkIntentGate('encounter_part_prev', evt, device, 15)) return false;
      return cyclePart(-1);
    }
    if (clean === INPUT_ACTIONS.CONFIRM || clean === 'encounter.confirm' || clean === INPUT_ACTIONS.END_TURN || clean === 'combat.end_turn') {
      return handleConfirmIntent(evt, device);
    }
    if (
      clean === INPUT_ACTIONS.CANCEL_OR_MENU ||
      clean === 'ui.escape' ||
      clean === 'escape' ||
      clean === 'encounter.cancel' ||
      clean === INPUT_ACTIONS.CONTEXT_ACTION
    ) {
      if (snap.canCancel) {
        if (!checkIntentGate('encounter_cancel', evt, device, 25)) return false;
        activateCancel();
        return true;
      }
      if (snap.draft.status === 'submitting' && (clean === 'encounter.cancel' || clean === INPUT_ACTIONS.CONTEXT_ACTION)) {
        if (!checkIntentGate('encounter_cancel', evt, device, 25)) return false;
        showLocalRejection('cannot_cancel_submitting');
        return true;
      }
      return false;
    }
    if (clean === 'encounter.toggle_mode') {
      if (!checkIntentGate('encounter_toggle_mode', evt, device, 10)) return false;
      const nextMode = snap.mode === 'TURN_BASED' ? 'REALTIME' : 'TURN_BASED';
      activateModeSwitch(nextMode);
      return true;
    }
    if (clean === 'encounter.toggle_pause') {
      if (!checkIntentGate('encounter_toggle_pause', evt, device, 10)) return false;
      const nextMode = snap.mode === 'ACTIVE_PAUSE' ? 'REALTIME' : 'ACTIVE_PAUSE';
      activateModeSwitch(nextMode);
      return true;
    }
    return false;
  }

  function isReservedByExternalChord(evt) {
    const resolver = inputRouter?.keyBindings?.resolveKeyboardEvent;
    if (typeof resolver !== 'function') return false;
    try {
      const owner = resolver.call(inputRouter.keyBindings, evt, { state: inputRouter.getActivePcState?.() });
      return Boolean(owner && owner.actionId && owner.actionId !== INPUT_ACTIONS.MOUNT_TOGGLE);
    } catch {
      return false;
    }
  }

  function handleKeyDown(evt) {
    if (disposed || !controls || !evt) return false;
    if (evt.defaultPrevented) return false;
    if (isComposingNow(evt)) return false;
    if (isTextFocused(evt)) return false;
    if (isDraggingNow(evt)) return false;
    const snap = lastSnapshot;
    if (!snap || !snap.active || snap.disposed || !snap.valid || isSuppressed()) return false;
    if (isModalBlocked(snap)) return false;
    if (evt.ctrlKey || evt.metaKey || evt.altKey) return false;

    const code = typeof evt.code === 'string' ? evt.code : '';
    const key = typeof evt.key === 'string' ? evt.key : '';
    const upperKey = key.toUpperCase();

    if (evt.shiftKey) {
      if (code === 'KeyY' || upperKey === 'Y') {
        if (evt.repeat) return false;
        if (isReservedByExternalChord(evt)) return false;
        if (!checkIntentGate('encounter_toggle_mode', evt, 'keyboard', 10)) return false;
        safePreventDefault(evt);
        safeStopPropagation(evt);
        activateModeSwitch(snap.mode === 'TURN_BASED' ? 'REALTIME' : 'TURN_BASED');
        return true;
      }
      if (code === 'KeyP' || upperKey === 'P') {
        if (evt.repeat) return false;
        if (isReservedByExternalChord(evt)) return false;
        if (!checkIntentGate('encounter_toggle_pause', evt, 'keyboard', 10)) return false;
        safePreventDefault(evt);
        safeStopPropagation(evt);
        activateModeSwitch(snap.mode === 'ACTIVE_PAUSE' ? 'REALTIME' : 'ACTIVE_PAUSE');
        return true;
      }
      if (key === 'Tab' || code === 'Tab') {
        if (isTargetingDraft(snap)) {
          if (evt.repeat) return false;
          if (!checkIntentGate('encounter_target_prev', evt, 'keyboard', 15)) return false;
          if (cycleTarget(-1)) {
            safePreventDefault(evt);
            safeStopPropagation(evt);
            return true;
          }
        }
      }
      return false;
    }

    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const activeEl = doc.activeElement;
      const focusedBtn =
        activeEl && root.contains(activeEl) && typeof activeEl.closest === 'function'
          ? activeEl.closest('[data-encounter-action]')
          : null;
      if (focusedBtn && moveRowFocus(focusedBtn, key === 'ArrowRight' ? 1 : -1)) {
        safePreventDefault(evt);
        safeStopPropagation(evt);
        return true;
      }
      return false;
    }

    if (evt.repeat) return false;

    const slotIdx = parseSlotIndexFromKeyEvent(evt);
    if (slotIdx >= 0) {
      const skill = snap.skills[slotIdx];
      if (!skill) return false;
      if (!checkIntentGate(`encounter_skill_${slotIdx + 1}`, evt, 'keyboard', 15)) return false;
      safePreventDefault(evt);
      safeStopPropagation(evt);
      activateSkill(skill.skillId);
      return true;
    }

    if (key === 'Tab' || code === 'Tab') {
      if (isTargetingDraft(snap)) {
        if (!checkIntentGate('encounter_target_next', evt, 'keyboard', 15)) return false;
        if (cycleTarget(1)) {
          safePreventDefault(evt);
          safeStopPropagation(evt);
          return true;
        }
      }
      return false;
    }

    if (code === 'BracketRight' || key === ']') {
      if (!checkIntentGate('encounter_part_next', evt, 'keyboard', 15)) return false;
      safePreventDefault(evt);
      safeStopPropagation(evt);
      cyclePart(1);
      return true;
    }

    if (code === 'BracketLeft' || key === '[') {
      if (!checkIntentGate('encounter_part_prev', evt, 'keyboard', 15)) return false;
      safePreventDefault(evt);
      safeStopPropagation(evt);
      cyclePart(-1);
      return true;
    }

    if (key === 'Enter' || code === 'Enter' || code === 'NumpadEnter') {
      if (handleConfirmIntent(evt, 'keyboard')) {
        safePreventDefault(evt);
        safeStopPropagation(evt);
        return true;
      }
      return false;
    }

    if (key === ' ' || code === 'Space') {
      const activeEl = doc.activeElement;
      const focusedBtn =
        activeEl && root.contains(activeEl) && typeof activeEl.closest === 'function'
          ? activeEl.closest('[data-encounter-action]')
          : null;
      if (focusedBtn) {
        if (!checkIntentGate('encounter_activate', evt, 'keyboard', 20)) return false;
        safePreventDefault(evt);
        safeStopPropagation(evt);
        activateButtonElement(focusedBtn);
        return true;
      }
      return false;
    }

    if (key === 'Escape' || code === 'Escape') {
      if (snap.canCancel) {
        if (!checkIntentGate('encounter_cancel', evt, 'keyboard', 25)) return false;
        safePreventDefault(evt);
        safeStopPropagation(evt);
        activateCancel();
        return true;
      }
      return false;
    }

    return false;
  }

  function onClick(evt) {
    if (disposed || !controls || !evt) return;
    if (evt.defaultPrevented) return;
    if (suppressNextClick) {
      suppressNextClick = false;
      safePreventDefault(evt);
      safeStopPropagation(evt);
      return;
    }
    if (isDraggingNow(evt) || isComposingNow(evt)) return;
    const snap = lastSnapshot;
    if (!snap || !snap.active || snap.disposed || !snap.valid || isSuppressed()) return;
    if (isModalBlocked(snap)) return;
    const target = evt.target;
    const btn = target && typeof target.closest === 'function' ? target.closest('[data-encounter-action]') : null;
    if (!btn || !root.contains(btn)) return;
    if (typeof btn.focus === 'function' && !btn.disabled && !isTextFocused()) {
      btn.focus();
    }
    safePreventDefault(evt);
    safeStopPropagation(evt);
    activateButtonElement(btn);
  }

  function onRootKeyDown(evt) {
    handleKeyDown(evt);
  }

  function onPointerDown(evt) {
    if (disposed || !evt) return;
    if (evt.button !== undefined && evt.button !== 0) return;
    suppressNextClick = false;
    activePointer = {
      pointerId: evt.pointerId ?? 0,
      startX: isFiniteNum(evt.clientX) ? evt.clientX : 0,
      startY: isFiniteNum(evt.clientY) ? evt.clientY : 0,
      dragged: false,
    };
  }

  function onPointerMove(evt) {
    if (disposed || !activePointer || !evt) return;
    if (evt.pointerId !== undefined && evt.pointerId !== activePointer.pointerId) return;
    const x = isFiniteNum(evt.clientX) ? evt.clientX : activePointer.startX;
    const y = isFiniteNum(evt.clientY) ? evt.clientY : activePointer.startY;
    if (Math.hypot(x - activePointer.startX, y - activePointer.startY) > DRAG_THRESHOLD_PX) {
      activePointer.dragged = true;
    }
  }

  function onPointerUp(evt) {
    if (disposed || !activePointer) return;
    if (evt && evt.pointerId !== undefined && evt.pointerId !== activePointer.pointerId) return;
    suppressNextClick = Boolean(activePointer.dragged);
    activePointer = null;
  }

  function onPointerCancel() {
    activePointer = null;
    suppressNextClick = false;
  }

  function onCompositionStart() {
    composing = true;
  }

  function onCompositionEnd() {
    composing = false;
  }

  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onRootKeyDown);
  root.addEventListener('pointerdown', onPointerDown);
  root.addEventListener('pointermove', onPointerMove);
  root.addEventListener('pointerup', onPointerUp);
  root.addEventListener('pointercancel', onPointerCancel);
  root.addEventListener('compositionstart', onCompositionStart);
  root.addEventListener('compositionend', onCompositionEnd);

  function setControls(nextControls, nextOptions) {
    if (disposed) {
      throw new Error('Cannot setControls on a disposed EncounterActionView');
    }
    const validatedControls = validateControls(nextControls);
    const parsedOpts = parseOptions(nextOptions, true);
    if (hasOwn(parsedOpts, 'controls')) {
      throw new TypeError('Unexpected EncounterActionView option: controls');
    }
    if (hasOwn(parsedOpts, 'container') && parsedOpts.container !== undefined && parsedOpts.container !== container) {
      throw new TypeError('Cannot change EncounterActionView container in setControls');
    }
    if (hasOwn(parsedOpts, 'documentRef') && parsedOpts.documentRef !== undefined && parsedOpts.documentRef !== doc) {
      throw new TypeError('Cannot change EncounterActionView documentRef in setControls');
    }

    const nextFocusManager = hasOwn(parsedOpts, 'focusManager') ? (parsedOpts.focusManager ?? null) : focusManager;
    const nextModalManager = hasOwn(parsedOpts, 'modalManager') ? (parsedOpts.modalManager ?? null) : modalManager;
    const nextInputRouter = hasOwn(parsedOpts, 'inputRouter') ? (parsedOpts.inputRouter ?? null) : inputRouter;
    const nextInputStack = hasOwn(parsedOpts, 'inputStack') || hasOwn(parsedOpts, 'inputRouter')
      ? resolveInputStack(hasOwn(parsedOpts, 'inputStack') ? (parsedOpts.inputStack ?? null) : null, nextInputRouter)
      : inputStack;

    if (nextInputStack !== inputStack) {
      releaseInputToken();
    }

    const changedControls = validatedControls !== controls;
    controls = validatedControls;
    focusManager = nextFocusManager;
    modalManager = nextModalManager;
    inputRouter = nextInputRouter;
    inputStack = nextInputStack;
    if (hasOwn(parsedOpts, 'isModalOpen')) isModalOpenFn = parsedOpts.isModalOpen ?? null;
    if (hasOwn(parsedOpts, 'isDragging')) isDraggingFn = parsedOpts.isDragging ?? null;
    if (hasOwn(parsedOpts, 'isSuppressed')) isSuppressedFn = parsedOpts.isSuppressed ?? null;
    if (hasOwn(parsedOpts, 'isComposing')) isComposingFn = parsedOpts.isComposing ?? null;
    if (hasOwn(parsedOpts, 'onRefresh')) onRefreshFn = parsedOpts.onRefresh ?? null;

    if (changedControls) {
      releaseFocusIfInsideRoot();
      resetTransientState(true);
      lastContextKey = null;
    }
    return refresh();
  }

  function getSnapshot() {
    return lastSnapshot;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    releaseInputToken();
    releaseFocusIfInsideRoot();
    resetTransientState(true);

    root.removeEventListener('click', onClick);
    root.removeEventListener('keydown', onRootKeyDown);
    root.removeEventListener('pointerdown', onPointerDown);
    root.removeEventListener('pointermove', onPointerMove);
    root.removeEventListener('pointerup', onPointerUp);
    root.removeEventListener('pointercancel', onPointerCancel);
    root.removeEventListener('compositionstart', onCompositionStart);
    root.removeEventListener('compositionend', onCompositionEnd);

    clearKeyedContainer(dom.modesList);
    clearKeyedContainer(dom.skillsList);
    clearKeyedContainer(dom.targetsList);
    clearKeyedContainer(dom.partsList);
    clearKeyedContainer(dom.pointsList);
    clearKeyedContainer(dom.queueList);
    ViewBinding.invalidate(root);
    root.remove?.();

    pointLookupByKey.clear();
    controls = null;
    focusManager = null;
    modalManager = null;
    inputStack = null;
    inputRouter = null;
    isModalOpenFn = null;
    isDraggingFn = null;
    isSuppressedFn = null;
    isComposingFn = null;
    onRefreshFn = null;
    lastSnapshot = null;
    lastContextKey = null;
    lastVisible = false;
  }

  refresh();

  return Object.freeze({
    get element() {
      return root;
    },
    get disposed() {
      return disposed;
    },
    refresh,
    setControls,
    getSnapshot,
    handleKeyDown,
    handleAction,
    createInputContext,
    dispose,
  });
}
