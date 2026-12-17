/**
 * @file src/app/EncounterControls.js
 * Read-only projection and authoritative command-draft controller for
 * hybrid combat interactions (Turn 23 WP-23D).
 *
 * Consumed by:
 * - WP-23W (`src/ui/hud/EncounterActionView.js`, `src/ui/DiegeticHudController.js`)
 * - WP-23AM (`src/app/SessionPlayControls.js`)
 *
 * Guarantees:
 * - Never trusts caller-supplied faction, cost, damage, roll, or authorization.
 * - Reads only own enumerable data properties from plain records and dense arrays.
 * - Re-reads and re-validates session, world, epoch, frame, ownership, focus,
 *   readiness, target vitality, part integrity, and walkability before dispatching.
 * - Allocates `commandId` via `nextId()` lazily, strictly once per dispatched command,
 *   and omits `commandId` when `nextId` is not injected (so `LiveEncounter.play`
 *   retains single allocation ownership).
 * - Fails closed on parts and combos unless `read().capabilities.parts` / `combo`
 *   explicitly opts in; never silently downgrades a part target to whole-body.
 * - `cancel()` clears only uncommitted drafts (`skill_selected`, `target_ready`,
 *   `rejected`); never cancels `submitting` or `accepted` commands.
 */

const ENCOUNTER_MODES = Object.freeze(['TURN_BASED', 'REALTIME', 'ACTIVE_PAUSE']);
const ENCOUNTER_MODE_SET = new Set(ENCOUNTER_MODES);
const AUTHORITY_SET = new Set(['solo', 'host', 'guest', 'client', 'observer', 'spectator']);
const GUEST_AUTHORITIES = new Set(['guest', 'client']);
const OBSERVER_AUTHORITIES = new Set(['observer', 'spectator']);
const TARGET_KIND_SET = new Set([
  'self',
  'ally',
  'enemy',
  'creature',
  'ground',
  'surface',
  'point',
  'object',
  'move',
  'none',
]);
const POINT_TARGET_KINDS = new Set(['ground', 'surface', 'point']);
const SELECTION_KIND_SET = new Set(['unit', 'target', 'point', 'move', 'self']);
const RELATION_SET = new Set(['enemy', 'ally', 'self', 'neutral', 'object']);
const BUDGET_KEY_BY_COST = Object.freeze({
  action: 'actionsRemaining',
  bonus: 'bonusActionsRemaining',
  reaction: 'reactionsRemaining',
  movement: 'moveRemainingMeters',
});

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ALLOWED_FACTORY_KEYS = new Set(['read', 'submit', 'move', 'switchMode', 'nextId', 'ready']);
const ALLOWED_CONTEXT_OPTS_KEYS = new Set(['frameId', 'sessionId', 'epoch', 'worldId', 'actorId', 'simMs']);
const ALLOWED_SELECTION_KEYS = new Set([
  'kind',
  'targetId',
  'targetIds',
  'partId',
  'point',
  'targetPoint',
  'x',
  'y',
  'z',
  'pointId',
  'comboActorIds',
]);
const ALLOWED_POINT_KEYS = new Set(['x', 'y', 'z']);

const MAX_ID_LENGTH = 256;
const MAX_LABEL_LENGTH = 512;
const MAX_KEYS = 256;
const MAX_SKILLS = 512;
const MAX_TARGETS = 512;
const MAX_PARTS = 128;
const MAX_WALKABLE_POINTS = 2048;
const MAX_QUEUE = 256;
const MAX_DEPTH = 16;
const DEFAULT_MAX_COORD = 1e6;
const RANGE_EPS = 0.05;
const WALKABLE_XZ_EPS = 0.01;
const WALKABLE_Y_EPS = 0.05;
const SUPPORTED_SNAPSHOT_VERSION = 1;

const REASON_ZH = Object.freeze({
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
});

const CODE_BY_REASON = Object.freeze({
  disposed: 'DISPOSED',
  invalid_state: 'INVALID_STATE',
  unsupported_version: 'UNSUPPORTED_VERSION',
  read_failed: 'READ_FAILED',
  not_in_combat: 'NOT_IN_COMBAT',
  encounter_ended: 'NOT_IN_COMBAT',
  session_changed: 'SESSION_CHANGED',
  world_changed: 'WORLD_CHANGED',
  epoch_changed: 'STALE_EPOCH',
  actor_changed: 'ACTOR_CHANGED',
  control_changed: 'CONTROL_CHANGED',
  stale_frame: 'STALE_FRAME',
  stale_session: 'STALE_SESSION',
  stale_world: 'STALE_WORLD',
  stale_epoch: 'STALE_EPOCH',
  stale_actor: 'STALE_ACTOR',
  stale_time: 'STALE_TIME',
  disconnected: 'DISCONNECTED',
  unauthorized: 'UNAUTHORIZED',
  guest_forbidden: 'UNAUTHORIZED',
  online_mode_locked: 'MODE_LOCKED',
  unfocused: 'UNFOCUSED',
  modal_open: 'MODAL_OPEN',
  paused: 'PAUSED',
  transitioning: 'TRANSITIONING',
  busy: 'BUSY',
  actor_busy: 'BUSY',
  submitting: 'SUBMITTING',
  no_actor: 'NO_ACTOR',
  actor_dead: 'INELIGIBLE',
  actor_incapacitated: 'INELIGIBLE',
  actor_interrupted: 'INELIGIBLE',
  actor_uncontrolled: 'INELIGIBLE',
  actor_not_controllable: 'INELIGIBLE',
  actor_not_human_controlled: 'INELIGIBLE',
  not_owner: 'UNAUTHORIZED',
  not_actors_turn: 'NOT_ACTORS_TURN',
  invalid_input: 'INVALID_INPUT',
  unexpected_field: 'UNEXPECTED_FIELD',
  invalid_skill_id: 'INVALID_INPUT',
  unknown_skill: 'UNKNOWN_SKILL',
  skill_unavailable: 'UNAVAILABLE',
  skill_not_ready: 'NOT_READY',
  cooldown: 'COOLDOWN',
  insufficient_budget: 'BUDGET',
  no_movement: 'NO_MOVEMENT',
  online_realtime_unsupported: 'UNSUPPORTED',
  combo_unsupported: 'COMBO_UNSUPPORTED',
  parts_unsupported: 'PARTS_UNSUPPORTED',
  part_not_allowed: 'PART_NOT_ALLOWED',
  part_required: 'PART_REQUIRED',
  part_unavailable: 'INVALID_PART',
  part_broken: 'PART_BROKEN',
  move_unsupported: 'MOVE_UNSUPPORTED',
  mode_switch_unsupported: 'MODE_SWITCH_UNSUPPORTED',
  mode_switch_blocked: 'MODE_SWITCH_BLOCKED',
  invalid_mode: 'INVALID_MODE',
  same_mode: 'SAME_MODE',
  mode_not_supported: 'UNSUPPORTED_MODE',
  mode_transition_invalid: 'INVALID_MODE_TRANSITION',
  mode_switch_rejected: 'MODE_SWITCH_REJECTED',
  mode_switch_threw: 'MODE_SWITCH_ERROR',
  no_skill_selected: 'NO_SKILL_SELECTED',
  no_draft: 'NO_DRAFT',
  target_required: 'TARGET_REQUIRED',
  point_required: 'POINT_REQUIRED',
  missing_target: 'MISSING_TARGET',
  invalid_target: 'INVALID_TARGET',
  target_not_found: 'INVALID_TARGET',
  target_dead: 'INVALID_TARGET',
  target_untargetable: 'INVALID_TARGET',
  target_not_visible: 'INVALID_TARGET',
  out_of_range: 'OUT_OF_RANGE',
  too_close: 'TOO_CLOSE',
  no_line_of_sight: 'NO_LINE_OF_SIGHT',
  invalid_point: 'INVALID_POINT',
  point_not_walkable: 'INVALID_DESTINATION',
  invalid_combo: 'INVALID_COMBO',
  already_submitted: 'ALREADY_SUBMITTED',
  draft_rejected: 'DRAFT_NOT_READY',
  nothing_to_cancel: 'NO_DRAFT',
  cannot_cancel_submitting: 'SUBMITTING',
  cannot_cancel_submitted: 'ALREADY_SUBMITTED',
  invalid_command_id: 'INVALID_COMMAND_ID',
  submit_rejected: 'SUBMIT_REJECTED',
  submit_threw: 'SUBMIT_ERROR',
  move_rejected: 'MOVE_REJECTED',
  move_threw: 'MOVE_ERROR',
  invalid_submit_result: 'INVALID_SUBMIT_RESULT',
  ready_check_error: 'READY_CHECK_ERROR',
});

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isValidId = (value) =>
  typeof value === 'string' && value.length > 0 && value.length <= MAX_ID_LENGTH && value.trim().length > 0;
const isNonNegInt = (value) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const isPosInt = (value) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
const isFiniteNum = (value) => typeof value === 'number' && Number.isFinite(value);
const isNonNegNum = (value) => isFiniteNum(value) && value >= 0;
const normalizeZero = (value) => (value === 0 ? 0 : value);
const isPromise = (value) =>
  value instanceof Promise || Object.prototype.toString.call(value) === '[object Promise]';

function deepFreeze(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Object.isFrozen(value)) return value;
  Object.freeze(value);
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) {
    deepFreeze(value[keys[i]]);
  }
  return value;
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

function checkNoExtraKeys(record, allowedSet) {
  const keys = Object.keys(record);
  for (let i = 0; i < keys.length; i += 1) {
    if (!allowedSet.has(keys[i])) return keys[i];
  }
  return null;
}

function readOptionalLabel(record, keys) {
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!hasOwn(record, key)) continue;
    const value = record[key];
    if (value === null) continue;
    if (typeof value !== 'string' || value.length > MAX_LABEL_LENGTH) return { ok: false };
    return { ok: true, value };
  }
  return { ok: true, value: null };
}

function readOptionalBool(record, key, fallback = undefined) {
  if (!hasOwn(record, key)) return { ok: true, value: fallback };
  const value = record[key];
  if (value === undefined) return { ok: false };
  if (typeof value !== 'boolean') return { ok: false };
  return { ok: true, value };
}

function readOptionalId(record, key) {
  if (!hasOwn(record, key)) return { ok: true, value: null };
  const value = record[key];
  if (value === null) return { ok: true, value: null };
  if (!isValidId(value)) return { ok: false };
  return { ok: true, value };
}

function readDualId(record, primaryKey, secondaryKey, tertiaryKey = null) {
  let found = null;
  const keys = tertiaryKey ? [primaryKey, secondaryKey, tertiaryKey] : [primaryKey, secondaryKey];
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!hasOwn(record, key)) continue;
    const value = record[key];
    if (!isValidId(value)) return { ok: false };
    if (found !== null && found !== value) return { ok: false };
    found = value;
  }
  return { ok: true, value: found };
}

function readPoint(raw, maxCoord = DEFAULT_MAX_COORD) {
  const rec = readPlainRecord(raw, 4);
  if (!rec) return null;
  if (checkNoExtraKeys(rec, ALLOWED_POINT_KEYS) !== null) return null;
  if (!hasOwn(rec, 'x') || !hasOwn(rec, 'z')) return null;
  if (!isFiniteNum(rec.x) || !isFiniteNum(rec.z)) return null;
  if (Math.abs(rec.x) > maxCoord || Math.abs(rec.z) > maxCoord) return null;
  let y = 0;
  if (hasOwn(rec, 'y')) {
    if (!isFiniteNum(rec.y) || Math.abs(rec.y) > maxCoord) return null;
    y = rec.y;
  }
  return { x: normalizeZero(rec.x), y: normalizeZero(y), z: normalizeZero(rec.z) };
}

function readUniqueIdArray(raw, maxLen) {
  const arr = readDenseArray(raw, maxLen);
  if (!arr) return null;
  const seen = new Set();
  const out = [];
  for (let i = 0; i < arr.length; i += 1) {
    const item = arr[i];
    if (!isValidId(item) || seen.has(item)) return null;
    seen.add(item);
    out.push(item);
  }
  return out;
}

function validateSafeTree(value, visiting, depth) {
  if (value === null || typeof value !== 'object') {
    return typeof value !== 'symbol';
  }
  if (depth > MAX_DEPTH || visiting.has(value)) return false;
  visiting.add(value);
  let ok = true;
  if (Array.isArray(value)) {
    const arr = readDenseArray(value, MAX_WALKABLE_POINTS);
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

function makeFailure(reason, overrides = null) {
  const code = (overrides && isValidId(overrides.code) && overrides.code) || CODE_BY_REASON[reason] || 'REJECTED';
  const reasonZh =
    (overrides && typeof overrides.reasonZh === 'string' && overrides.reasonZh.length > 0 && overrides.reasonZh) ||
    REASON_ZH[reason] ||
    '操作被拒绝。';
  return { ok: false, code, reason, reasonZh };
}

function parseReadyEntry(raw) {
  if (typeof raw === 'boolean') {
    return raw ? { ok: true } : makeFailure('skill_not_ready');
  }
  const rec = readPlainRecord(raw, 16);
  if (!rec) return null;
  const hasOk = hasOwn(rec, 'ok');
  const hasReady = hasOwn(rec, 'ready');
  if (!hasOk && !hasReady) return null;
  if (hasOk && typeof rec.ok !== 'boolean') return null;
  if (hasReady && typeof rec.ready !== 'boolean') return null;
  const ready = (hasOk ? rec.ok : true) && (hasReady ? rec.ready : true);
  if (ready) return { ok: true };
  const reason = hasOwn(rec, 'reason') && isValidId(rec.reason) ? rec.reason : 'skill_not_ready';
  const code = hasOwn(rec, 'code') && isValidId(rec.code) ? rec.code : undefined;
  const reasonZh = hasOwn(rec, 'reasonZh') && typeof rec.reasonZh === 'string' ? rec.reasonZh : undefined;
  return makeFailure(reason, { code, reasonZh });
}

function parseCapabilities(raw, isOmitted = false) {
  const defaults = {
    parts: false,
    combo: false,
    move: true,
    realtime: true,
    switchMode: true,
    onlineRealtime: false,
  };
  if (isOmitted || raw === null) return defaults;
  const rec = readPlainRecord(raw, 32);
  if (!rec) return null;
  const keys = Object.keys(defaults);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!hasOwn(rec, key)) continue;
    if (typeof rec[key] !== 'boolean') return null;
    defaults[key] = rec[key];
  }
  return defaults;
}

function parseBudget(raw, isOmitted = false) {
  if (isOmitted || raw === null) return null;
  const rec = readPlainRecord(raw, 32);
  if (!rec) return undefined;
  const out = {};
  const keys = ['actionsRemaining', 'bonusActionsRemaining', 'reactionsRemaining', 'moveRemainingMeters'];
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!hasOwn(rec, key)) continue;
    if (!isFiniteNum(rec[key])) return undefined;
    out[key] = normalizeZero(rec[key]);
  }
  return out;
}

function parseActor(raw, maxCoord) {
  if (raw === null) return { ok: true, value: null };
  const rec = readPlainRecord(raw, 64);
  if (!rec) return { ok: false };
  const idRes = readDualId(rec, 'actorId', 'id');
  if (!idRes.ok || idRes.value === null) return { ok: false };

  const nameRes = readOptionalLabel(rec, ['name', 'label', 'nameZh']);
  if (!nameRes.ok) return { ok: false };

  let hp = null;
  if (hasOwn(rec, 'hp') && rec.hp !== null) {
    if (!isFiniteNum(rec.hp) || rec.hp < 0) return { ok: false };
    hp = normalizeZero(rec.hp);
  }
  let maxHp = null;
  if (hasOwn(rec, 'maxHp') && rec.maxHp !== null) {
    if (!isFiniteNum(rec.maxHp) || rec.maxHp <= 0) return { ok: false };
    maxHp = normalizeZero(rec.maxHp);
  }

  let alive;
  if (hasOwn(rec, 'alive')) {
    if (typeof rec.alive !== 'boolean') return { ok: false };
    alive = rec.alive;
  } else if (hp !== null) {
    alive = hp > 0;
  } else {
    alive = false;
  }

  const incapacitated = readOptionalBool(rec, 'incapacitated', false);
  const interrupted = readOptionalBool(rec, 'interrupted', false);
  const controlled = readOptionalBool(rec, 'controlled', true);
  const controllable = readOptionalBool(rec, 'controllable', true);
  const isActiveTurn = readOptionalBool(rec, 'isActiveTurn', undefined);
  const busy = readOptionalBool(rec, 'busy', undefined);
  if (
    !incapacitated.ok ||
    !interrupted.ok ||
    !controlled.ok ||
    !controllable.ok ||
    !isActiveTurn.ok ||
    !busy.ok
  ) {
    return { ok: false };
  }

  const controller = readOptionalId(rec, 'controller');
  const peerId = readOptionalId(rec, 'peerId');
  const ownerPeerId = readOptionalId(rec, 'ownerPeerId');
  const faction = readOptionalId(rec, 'faction');
  if (!controller.ok || !peerId.ok || !ownerPeerId.ok || !faction.ok) return { ok: false };
  if (peerId.value !== null && ownerPeerId.value !== null && peerId.value !== ownerPeerId.value) {
    return { ok: false };
  }

  let controlRevision = null;
  if (hasOwn(rec, 'controlRevision') && rec.controlRevision !== null) {
    if (!isNonNegInt(rec.controlRevision)) return { ok: false };
    controlRevision = rec.controlRevision;
  }

  let pos = null;
  const posKey = hasOwn(rec, 'pos') ? 'pos' : hasOwn(rec, 'position') ? 'position' : null;
  if (posKey && rec[posKey] !== null) {
    pos = readPoint(rec[posKey], maxCoord);
    if (!pos) return { ok: false };
  }

  let link = null;
  if (hasOwn(rec, 'link') && rec.link !== null) {
    if (!isNonNegNum(rec.link)) return { ok: false };
    link = normalizeZero(rec.link);
  }

  const budget = hasOwn(rec, 'budget') ? parseBudget(rec.budget, false) : null;
  if (budget === undefined) return { ok: false };

  let moveRemainingMeters = budget && hasOwn(budget, 'moveRemainingMeters') ? budget.moveRemainingMeters : null;
  if (hasOwn(rec, 'moveRemainingMeters') && rec.moveRemainingMeters !== null) {
    if (!isFiniteNum(rec.moveRemainingMeters)) return { ok: false };
    moveRemainingMeters = normalizeZero(rec.moveRemainingMeters);
  }

  return {
    ok: true,
    value: {
      actorId: idRes.value,
      name: nameRes.value ?? idRes.value,
      alive,
      hp,
      maxHp,
      faction: faction.value,
      incapacitated: incapacitated.value,
      interrupted: interrupted.value,
      controlled: controlled.value,
      controllable: controllable.value,
      controller: controller.value,
      peerId: peerId.value ?? ownerPeerId.value,
      controlRevision,
      pos,
      isActiveTurn: isActiveTurn.value,
      busy: busy.value,
      link,
      budget,
      moveRemainingMeters,
    },
  };
}

function parseSkill(raw) {
  const rec = readPlainRecord(raw, 64);
  if (!rec) return null;
  const idRes = readDualId(rec, 'skillId', 'id');
  if (!idRes.ok || idRes.value === null) return null;
  const actionId = readOptionalId(rec, 'actionId');
  const domain = readOptionalId(rec, 'domain');
  const cost = readOptionalId(rec, 'cost');
  const nameRes = readOptionalLabel(rec, ['nameZh', 'name', 'label']);
  if (!actionId.ok || !domain.ok || !cost.ok || !nameRes.ok) return null;

  const isMoveFlag = readOptionalBool(rec, 'isMove', false);
  const disabled = readOptionalBool(rec, 'disabled', false);
  const available = readOptionalBool(rec, 'available', true);
  const requiresRealtime = readOptionalBool(rec, 'requiresRealtime', false);
  const comboFlag = readOptionalBool(rec, 'combo', false);
  if (!isMoveFlag.ok || !disabled.ok || !available.ok || !requiresRealtime.ok || !comboFlag.ok) return null;

  let cooldownRounds = 0;
  if (hasOwn(rec, 'cooldownRounds')) {
    if (!isNonNegNum(rec.cooldownRounds)) return null;
    cooldownRounds = normalizeZero(rec.cooldownRounds);
  }
  let cooldownMs = 0;
  if (hasOwn(rec, 'cooldownMs')) {
    if (!isNonNegNum(rec.cooldownMs)) return null;
    cooldownMs = normalizeZero(rec.cooldownMs);
  }
  let priority;
  if (hasOwn(rec, 'priority')) {
    if (!isFiniteNum(rec.priority)) return null;
    priority = normalizeZero(rec.priority);
  }

  let readyEntry = null;
  if (hasOwn(rec, 'ready')) {
    readyEntry = parseReadyEntry(rec.ready);
    if (!readyEntry) return null;
  }

  let minActors = 1;
  let maxActors = 1;
  if (hasOwn(rec, 'minActors')) {
    if (!isPosInt(rec.minActors) || rec.minActors > 4) return null;
    minActors = rec.minActors;
  }
  if (hasOwn(rec, 'maxActors')) {
    if (!isPosInt(rec.maxActors) || rec.maxActors > 4) return null;
    maxActors = rec.maxActors;
  } else if (minActors > 1 || comboFlag.value) {
    maxActors = 4;
  }
  if (minActors > maxActors) return null;

  let comboAllowIds = null;
  if (hasOwn(rec, 'comboActorIds') && rec.comboActorIds !== null) {
    comboAllowIds = readUniqueIdArray(rec.comboActorIds, 32);
    if (!comboAllowIds) return null;
  }

  const reason = hasOwn(rec, 'reason') && isValidId(rec.reason) ? rec.reason : null;
  const code = hasOwn(rec, 'code') && isValidId(rec.code) ? rec.code : null;
  const reasonZh = hasOwn(rec, 'reasonZh') && typeof rec.reasonZh === 'string' ? rec.reasonZh : null;

  const isMove = isMoveFlag.value || cost.value === 'movement' || domain.value === 'move';
  let tKind = isMove ? 'move' : 'creature';
  let shape = null;
  let rangeM = null;
  let minM = null;
  let radiusM = null;
  let allowSelf = null;
  let allowDowned = false;
  let allowPart = true;
  let requiresPart = false;
  let minTargets = null;
  let maxTargets = 1;

  if (hasOwn(rec, 'targetKind')) {
    if (!isValidId(rec.targetKind) || !TARGET_KIND_SET.has(rec.targetKind)) return null;
    tKind = rec.targetKind;
  }
  if (hasOwn(rec, 'targeting') && rec.targeting !== null) {
    const tRec = readPlainRecord(rec.targeting, 32);
    if (!tRec) return null;
    if (hasOwn(tRec, 'kind')) {
      if (!isValidId(tRec.kind) || !TARGET_KIND_SET.has(tRec.kind)) return null;
      tKind = tRec.kind;
    }
    if (hasOwn(tRec, 'shape') && tRec.shape !== null) {
      if (!isValidId(tRec.shape)) return null;
      shape = tRec.shape;
    }
    if (hasOwn(tRec, 'rangeM') && tRec.rangeM !== null) {
      if (!isNonNegNum(tRec.rangeM)) return null;
      rangeM = normalizeZero(tRec.rangeM);
    }
    if (hasOwn(tRec, 'minM') && tRec.minM !== null) {
      if (!isNonNegNum(tRec.minM)) return null;
      minM = normalizeZero(tRec.minM);
    }
    if (hasOwn(tRec, 'radiusM') && tRec.radiusM !== null) {
      if (!isNonNegNum(tRec.radiusM)) return null;
      radiusM = normalizeZero(tRec.radiusM);
    }
    const tAllowSelf = readOptionalBool(tRec, 'allowSelf', null);
    const tAllowDowned = readOptionalBool(tRec, 'allowDowned', false);
    const tAllowPart = readOptionalBool(tRec, 'allowPart', true);
    const tRequiresPart = readOptionalBool(tRec, 'requiresPart', false);
    if (!tAllowSelf.ok || !tAllowDowned.ok || !tAllowPart.ok || !tRequiresPart.ok) return null;
    allowSelf = tAllowSelf.value;
    allowDowned = tAllowDowned.value;
    allowPart = tAllowPart.value;
    requiresPart = tRequiresPart.value;
    if (hasOwn(tRec, 'minTargets')) {
      if (!isNonNegInt(tRec.minTargets) || tRec.minTargets > 24) return null;
      minTargets = tRec.minTargets;
    }
    if (hasOwn(tRec, 'maxTargets')) {
      if (!isPosInt(tRec.maxTargets) || tRec.maxTargets > 24) return null;
      maxTargets = tRec.maxTargets;
    }
    if (minTargets !== null && minTargets > maxTargets) return null;
  }

  const effectiveIsMove = isMove || tKind === 'move';
  const effectiveCombo = comboFlag.value || minActors > 1 || domain.value === 'team';

  return {
    skillId: idRes.value,
    actionId: actionId.value ?? idRes.value,
    name: nameRes.value ?? idRes.value,
    domain: domain.value,
    cost: cost.value,
    isMove: effectiveIsMove,
    combo: effectiveCombo,
    minActors,
    maxActors,
    comboAllowIds,
    disabled: disabled.value,
    available: available.value,
    requiresRealtime: requiresRealtime.value,
    cooldownRounds,
    cooldownMs,
    priority,
    readyEntry,
    reason,
    code,
    reasonZh,
    targeting: {
      kind: effectiveIsMove ? 'move' : tKind,
      shape,
      rangeM,
      minM,
      radiusM,
      allowSelf,
      allowDowned,
      allowPart: effectiveIsMove ? false : allowPart,
      requiresPart: effectiveIsMove ? false : requiresPart,
      minTargets: minTargets ?? (tKind === 'self' || tKind === 'none' || effectiveIsMove || POINT_TARGET_KINDS.has(tKind) ? 0 : 1),
      maxTargets,
    },
  };
}

function parsePart(raw, brokenSet) {
  if (typeof raw === 'string') {
    if (!isValidId(raw)) return null;
    return {
      partId: raw,
      name: raw,
      broken: brokenSet.has(raw),
      targetable: true,
      exposed: false,
      hp: null,
      maxHp: null,
    };
  }
  const rec = readPlainRecord(raw, 32);
  if (!rec) return null;
  const idRes = readDualId(rec, 'partId', 'id');
  if (!idRes.ok || idRes.value === null) return null;
  const nameRes = readOptionalLabel(rec, ['nameZh', 'name', 'label']);
  if (!nameRes.ok) return null;
  const broken = readOptionalBool(rec, 'broken', false);
  const intact = readOptionalBool(rec, 'intact', true);
  const targetable = readOptionalBool(rec, 'targetable', true);
  const exposed = readOptionalBool(rec, 'exposed', false);
  if (!broken.ok || !intact.ok || !targetable.ok || !exposed.ok) return null;
  let hp = null;
  if (hasOwn(rec, 'hp') && rec.hp !== null) {
    if (!isNonNegNum(rec.hp)) return null;
    hp = normalizeZero(rec.hp);
  }
  let maxHp = null;
  if (hasOwn(rec, 'maxHp') && rec.maxHp !== null) {
    if (!isFiniteNum(rec.maxHp) || rec.maxHp <= 0) return null;
    maxHp = normalizeZero(rec.maxHp);
  }
  const isBroken = broken.value || !intact.value || brokenSet.has(idRes.value) || (hp !== null && hp <= 0);
  return {
    partId: idRes.value,
    name: nameRes.value ?? idRes.value,
    broken: isBroken,
    targetable: targetable.value,
    exposed: exposed.value,
    hp,
    maxHp,
  };
}

function parseTarget(raw, maxCoord) {
  const rec = readPlainRecord(raw, 64);
  if (!rec) return null;
  const idRes = readDualId(rec, 'targetId', 'actorId', 'id');
  if (!idRes.ok || idRes.value === null) return null;
  const nameRes = readOptionalLabel(rec, ['nameZh', 'name', 'label']);
  if (!nameRes.ok) return null;

  let hp = null;
  if (hasOwn(rec, 'hp') && rec.hp !== null) {
    if (!isNonNegNum(rec.hp)) return null;
    hp = normalizeZero(rec.hp);
  }
  let maxHp = null;
  if (hasOwn(rec, 'maxHp') && rec.maxHp !== null) {
    if (!isFiniteNum(rec.maxHp) || rec.maxHp <= 0) return null;
    maxHp = normalizeZero(rec.maxHp);
  }
  let alive;
  if (hasOwn(rec, 'alive')) {
    if (typeof rec.alive !== 'boolean') return null;
    alive = rec.alive;
  } else if (hp !== null) {
    alive = hp > 0;
  } else {
    alive = false;
  }

  let relation = null;
  const relKey = hasOwn(rec, 'relation')
    ? 'relation'
    : hasOwn(rec, 'disposition')
      ? 'disposition'
      : hasOwn(rec, 'side')
        ? 'side'
        : null;
  if (relKey && rec[relKey] !== null) {
    if (!isValidId(rec[relKey]) || !RELATION_SET.has(rec[relKey])) return null;
    relation = rec[relKey];
  }
  const faction = readOptionalId(rec, 'faction');
  if (!faction.ok) return null;

  const targetable = readOptionalBool(rec, 'targetable', true);
  const selectable = readOptionalBool(rec, 'selectable', true);
  const visible = readOptionalBool(rec, 'visible', true);
  const inRange = readOptionalBool(rec, 'inRange', null);
  const inLos = readOptionalBool(rec, 'inLos', null);
  if (!targetable.ok || !selectable.ok || !visible.ok || !inRange.ok || !inLos.ok) return null;

  let pos = null;
  const posKey = hasOwn(rec, 'pos') ? 'pos' : hasOwn(rec, 'position') ? 'position' : null;
  if (posKey && rec[posKey] !== null) {
    pos = readPoint(rec[posKey], maxCoord);
    if (!pos) return null;
  }

  const brokenSet = new Set();
  if (hasOwn(rec, 'brokenParts') && rec.brokenParts !== null) {
    const brokenArr = readUniqueIdArray(rec.brokenParts, MAX_PARTS);
    if (!brokenArr) return null;
    for (let i = 0; i < brokenArr.length; i += 1) brokenSet.add(brokenArr[i]);
  }

  const parts = [];
  const partMap = new Map();
  if (hasOwn(rec, 'parts') && rec.parts !== null) {
    const rawParts = readDenseArray(rec.parts, MAX_PARTS);
    if (!rawParts) return null;
    for (let i = 0; i < rawParts.length; i += 1) {
      const part = parsePart(rawParts[i], brokenSet);
      if (!part || partMap.has(part.partId)) return null;
      parts.push(part);
      partMap.set(part.partId, part);
    }
  }

  return {
    targetId: idRes.value,
    name: nameRes.value ?? idRes.value,
    alive,
    hp,
    maxHp,
    relation,
    faction: faction.value,
    targetable: targetable.value && selectable.value,
    visible: visible.value,
    inRange: inRange.value,
    inLos: inLos.value,
    pos,
    parts,
    partMap,
  };
}

function parseWalkablePoints(raw, maxCoord) {
  if (raw === null) return { ok: true, value: null };
  const arr = readDenseArray(raw, MAX_WALKABLE_POINTS);
  if (!arr) return { ok: false };
  const out = [];
  const idSet = new Set();
  for (let i = 0; i < arr.length; i += 1) {
    const rec = readPlainRecord(arr[i], 16);
    if (!rec) return { ok: false };
    const idRes = readDualId(rec, 'pointId', 'id');
    if (!idRes.ok) return { ok: false };
    if (idRes.value !== null) {
      if (idSet.has(idRes.value)) return { ok: false };
      idSet.add(idRes.value);
    }
    if (!hasOwn(rec, 'x') || !hasOwn(rec, 'z')) return { ok: false };
    if (!isFiniteNum(rec.x) || !isFiniteNum(rec.z)) return { ok: false };
    if (Math.abs(rec.x) > maxCoord || Math.abs(rec.z) > maxCoord) return { ok: false };
    let y = 0;
    if (hasOwn(rec, 'y')) {
      if (!isFiniteNum(rec.y) || Math.abs(rec.y) > maxCoord) return { ok: false };
      y = rec.y;
    }
    const walkable = readOptionalBool(rec, 'walkable', true);
    const reachable = readOptionalBool(rec, 'reachable', true);
    if (!walkable.ok || !reachable.ok) return { ok: false };
    let cost = null;
    if (hasOwn(rec, 'cost') && rec.cost !== null) {
      if (!isNonNegNum(rec.cost)) return { ok: false };
      cost = normalizeZero(rec.cost);
    }
    out.push({
      pointId: idRes.value,
      x: normalizeZero(rec.x),
      y: normalizeZero(y),
      z: normalizeZero(rec.z),
      walkable: walkable.value,
      reachable: reachable.value,
      cost,
    });
  }
  return { ok: true, value: out };
}

function parseQueue(raw) {
  if (raw === null) return { ok: true, value: [] };
  const arr = readDenseArray(raw, MAX_QUEUE);
  if (!arr) return { ok: false };
  const out = [];
  for (let i = 0; i < arr.length; i += 1) {
    const rec = readPlainRecord(arr[i], 32);
    if (!rec) return { ok: false };
    const commandId = readOptionalId(rec, 'commandId');
    const actorId = readOptionalId(rec, 'actorId');
    const skillId = readOptionalId(rec, 'skillId');
    const phase = readOptionalId(rec, 'phase');
    if (!commandId.ok || !actorId.ok || !skillId.ok || !phase.ok) return { ok: false };
    out.push({
      commandId: commandId.value,
      actorId: actorId.value,
      skillId: skillId.value,
      phase: phase.value,
    });
  }
  return { ok: true, value: out };
}

function parseWorldState(raw) {
  if (raw === null || raw === undefined) {
    return {
      ok: true,
      value: {
        active: false,
        sessionId: null,
        worldId: null,
        worldEpoch: null,
        encounterId: null,
        epoch: null,
        frameId: null,
        simMs: null,
        round: null,
        mode: null,
        supportedModes: [],
        paused: false,
        tacticalPause: false,
        externalPaused: false,
        busy: false,
        transitioning: false,
        focused: true,
        modalOpen: false,
        online: false,
        authority: 'solo',
        localPeerId: null,
        localActorId: null,
        admitted: true,
        authorized: true,
        disconnected: false,
        canSwitchMode: true,
        maxCoord: DEFAULT_MAX_COORD,
        capabilities: parseCapabilities(undefined, true),
        actor: null,
        activeActorId: null,
        skills: [],
        skillMap: new Map(),
        readyMap: new Map(),
        targets: [],
        targetMap: new Map(),
        walkablePoints: null,
        queue: [],
      },
    };
  }

  if (!validateSafeTree(raw, new Set(), 0)) return makeFailure('invalid_state');
  const rec = readPlainRecord(raw, MAX_KEYS);
  if (!rec) return makeFailure('invalid_state');

  if (hasOwn(rec, 'version') && rec.version !== SUPPORTED_SNAPSHOT_VERSION) {
    return makeFailure('unsupported_version');
  }

  let maxCoord = DEFAULT_MAX_COORD;
  if (hasOwn(rec, 'maxCoord')) {
    if (!isFiniteNum(rec.maxCoord) || rec.maxCoord <= 0) return makeFailure('invalid_state');
    maxCoord = rec.maxCoord;
  }

  const activeFlag = readOptionalBool(rec, 'active', true);
  const inCombatFlag = readOptionalBool(rec, 'inCombat', true);
  if (!activeFlag.ok || !inCombatFlag.ok) return makeFailure('invalid_state');
  const active = activeFlag.value && inCombatFlag.value;

  const sessionId = readOptionalId(rec, 'sessionId');
  const worldId = readOptionalId(rec, 'worldId');
  const encounterId = readOptionalId(rec, 'encounterId');
  const localPeerId = readOptionalId(rec, 'localPeerId');
  const localActorId = readOptionalId(rec, 'localActorId');
  const activeActorId = readOptionalId(rec, 'activeActorId');
  if (!sessionId.ok || !worldId.ok || !encounterId.ok || !localPeerId.ok || !localActorId.ok || !activeActorId.ok) {
    return makeFailure('invalid_state');
  }

  let worldEpoch = null;
  if (hasOwn(rec, 'worldEpoch') && rec.worldEpoch !== null) {
    if (!isNonNegInt(rec.worldEpoch) && !isValidId(rec.worldEpoch)) return makeFailure('invalid_state');
    worldEpoch = rec.worldEpoch;
  } else if (hasOwn(rec, 'worldGeneration') && rec.worldGeneration !== null) {
    if (!isNonNegInt(rec.worldGeneration) && !isValidId(rec.worldGeneration)) return makeFailure('invalid_state');
    worldEpoch = rec.worldGeneration;
  }

  let epoch = null;
  if (hasOwn(rec, 'epoch') && rec.epoch !== null) {
    if (!isNonNegInt(rec.epoch)) return makeFailure('invalid_state');
    epoch = rec.epoch;
  } else if (hasOwn(rec, 'encounterEpoch') && rec.encounterEpoch !== null) {
    if (!isNonNegInt(rec.encounterEpoch)) return makeFailure('invalid_state');
    epoch = rec.encounterEpoch;
  }

  let frameId = null;
  if (hasOwn(rec, 'frameId') && rec.frameId !== null) {
    if (!isNonNegInt(rec.frameId)) return makeFailure('invalid_state');
    frameId = rec.frameId;
  }

  let simMs = null;
  if (hasOwn(rec, 'simMs') && rec.simMs !== null) {
    if (!isNonNegInt(rec.simMs)) return makeFailure('invalid_state');
    simMs = rec.simMs;
  }

  let round = null;
  if (hasOwn(rec, 'round') && rec.round !== null) {
    if (!isNonNegInt(rec.round)) return makeFailure('invalid_state');
    round = rec.round;
  }

  let mode = null;
  if (hasOwn(rec, 'mode') && rec.mode !== null) {
    if (!isValidId(rec.mode) || !ENCOUNTER_MODE_SET.has(rec.mode)) return makeFailure('invalid_state');
    mode = rec.mode;
  }

  if (active && (sessionId.value === null || epoch === null || mode === null)) {
    return makeFailure('invalid_state');
  }

  const online = readOptionalBool(rec, 'online', false);
  const pausedFlag = readOptionalBool(rec, 'paused', false);
  const suspendedFlag = readOptionalBool(rec, 'suspended', false);
  const busy = readOptionalBool(rec, 'busy', false);
  const transitioning = readOptionalBool(rec, 'transitioning', false);
  const turnTransition = readOptionalBool(rec, 'turnTransition', false);
  const roundTransition = readOptionalBool(rec, 'roundTransition', false);
  const focused = readOptionalBool(rec, 'focused', true);
  const modalOpen = readOptionalBool(rec, 'modalOpen', false);
  const admitted = readOptionalBool(rec, 'admitted', true);
  const authorized = readOptionalBool(rec, 'authorized', true);
  const disconnected = readOptionalBool(rec, 'disconnected', false);
  const canSwitchMode = readOptionalBool(rec, 'canSwitchMode', true);
  if (
    !online.ok ||
    !pausedFlag.ok ||
    !suspendedFlag.ok ||
    !busy.ok ||
    !transitioning.ok ||
    !turnTransition.ok ||
    !roundTransition.ok ||
    !focused.ok ||
    !modalOpen.ok ||
    !admitted.ok ||
    !authorized.ok ||
    !disconnected.ok ||
    !canSwitchMode.ok
  ) {
    return makeFailure('invalid_state');
  }

  let authority = online.value ? 'guest' : 'solo';
  const authKey = hasOwn(rec, 'authority') ? 'authority' : hasOwn(rec, 'role') ? 'role' : null;
  if (authKey && rec[authKey] !== null) {
    if (!isValidId(rec[authKey]) || !AUTHORITY_SET.has(rec[authKey])) return makeFailure('invalid_state');
    authority = rec[authKey];
  }

  const capabilities = hasOwn(rec, 'capabilities') ? parseCapabilities(rec.capabilities, false) : parseCapabilities(undefined, true);
  if (!capabilities) return makeFailure('invalid_state');

  let supportedModes;
  if (hasOwn(rec, 'supportedModes') && rec.supportedModes !== null) {
    const modeArr = readUniqueIdArray(rec.supportedModes, 8);
    if (!modeArr || !modeArr.every((m) => ENCOUNTER_MODE_SET.has(m))) return makeFailure('invalid_state');
    supportedModes = modeArr;
  } else if (online.value && !capabilities.onlineRealtime) {
    supportedModes = ['TURN_BASED'];
  } else if (!capabilities.realtime) {
    supportedModes = ['TURN_BASED'];
  } else {
    supportedModes = [...ENCOUNTER_MODES];
  }

  const actorRes = parseActor(hasOwn(rec, 'actor') ? rec.actor : null, maxCoord);
  if (!actorRes.ok) return makeFailure('invalid_state');

  const skills = [];
  const skillMap = new Map();
  if (hasOwn(rec, 'skills') && rec.skills !== null) {
    const rawSkills = readDenseArray(rec.skills, MAX_SKILLS);
    if (!rawSkills) return makeFailure('invalid_state');
    for (let i = 0; i < rawSkills.length; i += 1) {
      const skill = parseSkill(rawSkills[i]);
      if (!skill || skillMap.has(skill.skillId)) return makeFailure('invalid_state');
      skills.push(skill);
      skillMap.set(skill.skillId, skill);
    }
  }

  const readyMap = new Map();
  if (hasOwn(rec, 'ready') && rec.ready !== null) {
    const rawReady = readPlainRecord(rec.ready, MAX_SKILLS);
    if (!rawReady) return makeFailure('invalid_state');
    const rKeys = Object.keys(rawReady);
    for (let i = 0; i < rKeys.length; i += 1) {
      const key = rKeys[i];
      if (!isValidId(key)) return makeFailure('invalid_state');
      const parsed = parseReadyEntry(rawReady[key]);
      if (!parsed) return makeFailure('invalid_state');
      readyMap.set(key, parsed);
    }
  }

  const targets = [];
  const targetMap = new Map();
  if (hasOwn(rec, 'targets') && rec.targets !== null) {
    const rawTargets = readDenseArray(rec.targets, MAX_TARGETS);
    if (!rawTargets) return makeFailure('invalid_state');
    for (let i = 0; i < rawTargets.length; i += 1) {
      const tgt = parseTarget(rawTargets[i], maxCoord);
      if (!tgt || targetMap.has(tgt.targetId)) return makeFailure('invalid_state');
      targets.push(tgt);
      targetMap.set(tgt.targetId, tgt);
    }
  }

  const walkableRes = parseWalkablePoints(
    hasOwn(rec, 'walkablePoints') ? rec.walkablePoints : null,
    maxCoord
  );
  if (!walkableRes.ok) return makeFailure('invalid_state');

  const queueKey = hasOwn(rec, 'queue') ? 'queue' : hasOwn(rec, 'queuedActions') ? 'queuedActions' : null;
  const queueRes = parseQueue(queueKey ? rec[queueKey] : null);
  if (!queueRes.ok) return makeFailure('invalid_state');

  const tacticalPause = mode === 'ACTIVE_PAUSE';
  const externalPaused = suspendedFlag.value || (pausedFlag.value && !tacticalPause);

  return {
    ok: true,
    value: {
      active,
      sessionId: sessionId.value,
      worldId: worldId.value,
      worldEpoch,
      encounterId: encounterId.value,
      epoch,
      frameId,
      simMs,
      round,
      mode,
      supportedModes,
      paused: tacticalPause || externalPaused,
      tacticalPause,
      externalPaused,
      busy: busy.value,
      transitioning: transitioning.value || turnTransition.value || roundTransition.value,
      focused: focused.value,
      modalOpen: modalOpen.value,
      online: online.value,
      authority,
      localPeerId: localPeerId.value,
      localActorId: localActorId.value,
      admitted: admitted.value,
      authorized: authorized.value,
      disconnected: disconnected.value,
      canSwitchMode: canSwitchMode.value,
      maxCoord,
      capabilities,
      actor: actorRes.value,
      activeActorId: activeActorId.value,
      skills,
      skillMap,
      readyMap,
      targets,
      targetMap,
      walkablePoints: walkableRes.value,
      queue: queueRes.value,
    },
  };
}

function emptyDraft() {
  return {
    status: 'idle',
    kind: null,
    skillId: null,
    targetIds: [],
    targetId: null,
    targetPoint: null,
    pointId: null,
    partId: null,
    comboActorIds: null,
    commandId: null,
    code: null,
    reason: null,
    reasonZh: null,
    sessionId: null,
    epoch: null,
    frameId: null,
    actorId: null,
  };
}

function cloneDraftView(draft) {
  return {
    status: draft.status,
    kind: draft.kind,
    skillId: draft.skillId,
    targetIds: [...draft.targetIds],
    targetId: draft.targetId,
    targetPoint: draft.targetPoint ? { ...draft.targetPoint } : null,
    pointId: draft.pointId,
    partId: draft.partId,
    comboActorIds: draft.comboActorIds ? [...draft.comboActorIds] : null,
    commandId: draft.commandId,
    code: draft.code,
    reason: draft.reason,
    reasonZh: draft.reasonZh,
    sessionId: draft.sessionId,
    epoch: draft.epoch,
    frameId: draft.frameId,
    actorId: draft.actorId,
  };
}

function distanceXZ(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function isSamePoint(a, b) {
  return a !== null && b !== null && distanceXZ(a, b) <= WALKABLE_XZ_EPS && Math.abs(a.y - b.y) <= WALKABLE_Y_EPS;
}

function parseContextOpts(raw) {
  if (raw === undefined) return { ok: true, value: null };
  const rec = readPlainRecord(raw, 16);
  if (!rec) return makeFailure('invalid_input');
  if (checkNoExtraKeys(rec, ALLOWED_CONTEXT_OPTS_KEYS) !== null) return makeFailure('unexpected_field');
  const out = {};
  if (hasOwn(rec, 'frameId')) {
    if (!isNonNegInt(rec.frameId)) return makeFailure('invalid_input');
    out.frameId = rec.frameId;
  }
  if (hasOwn(rec, 'epoch')) {
    if (!isNonNegInt(rec.epoch)) return makeFailure('invalid_input');
    out.epoch = rec.epoch;
  }
  if (hasOwn(rec, 'simMs')) {
    if (!isNonNegInt(rec.simMs)) return makeFailure('invalid_input');
    out.simMs = rec.simMs;
  }
  if (hasOwn(rec, 'sessionId')) {
    if (!isValidId(rec.sessionId)) return makeFailure('invalid_input');
    out.sessionId = rec.sessionId;
  }
  if (hasOwn(rec, 'worldId')) {
    if (!isValidId(rec.worldId)) return makeFailure('invalid_input');
    out.worldId = rec.worldId;
  }
  if (hasOwn(rec, 'actorId')) {
    if (!isValidId(rec.actorId)) return makeFailure('invalid_input');
    out.actorId = rec.actorId;
  }
  return { ok: true, value: out };
}

function checkActorOwnership(state) {
  const actor = state.actor;
  if (!actor) return makeFailure('no_actor');
  if (!actor.alive || (actor.hp !== null && actor.hp <= 0)) return makeFailure('actor_dead');
  if (actor.incapacitated) return makeFailure('actor_incapacitated');
  if (actor.interrupted) return makeFailure('actor_interrupted');
  if (!actor.controlled) return makeFailure('actor_uncontrolled');
  if (!actor.controllable) return makeFailure('actor_not_controllable');
  if (actor.controller === 'npc_ai' || actor.controller === 'ai' || actor.controller === 'remote') {
    return makeFailure('actor_not_human_controlled');
  }
  const isGuest = state.online && GUEST_AUTHORITIES.has(state.authority);
  if (state.localPeerId !== null) {
    if (actor.peerId !== null && actor.peerId !== state.localPeerId) {
      return makeFailure('not_owner');
    }
    if (isGuest && actor.peerId === null && (state.localActorId === null || actor.actorId !== state.localActorId)) {
      return makeFailure('not_owner');
    }
  } else if (isGuest) {
    if (state.localActorId === null || actor.actorId !== state.localActorId) {
      return makeFailure('not_owner');
    }
    if (actor.peerId !== null && actor.peerId === 'local') {
      return makeFailure('not_owner');
    }
  }
  if (isGuest && state.localActorId !== null && actor.actorId !== state.localActorId && actor.peerId !== state.localPeerId) {
    return makeFailure('not_owner');
  }
  return { ok: true };
}

function checkSessionGate(state) {
  if (!state.active) return makeFailure('not_in_combat');
  if (state.disconnected) return makeFailure('disconnected');
  if (!state.admitted || !state.authorized || OBSERVER_AUTHORITIES.has(state.authority)) {
    return makeFailure('unauthorized');
  }
  if (!state.focused) return makeFailure('unfocused');
  if (state.modalOpen) return makeFailure('modal_open');
  if (state.externalPaused) return makeFailure('paused');
  if (state.transitioning) return makeFailure('transitioning');
  return checkActorOwnership(state);
}

function checkActiveTurn(state, cost) {
  if (state.mode !== 'TURN_BASED' || cost === 'reaction') return { ok: true };
  if (state.actor.isActiveTurn === false) return makeFailure('not_actors_turn');
  if (state.activeActorId !== null && state.activeActorId !== state.actor.actorId) {
    return makeFailure('not_actors_turn');
  }
  return { ok: true };
}

function checkMoveGate(state, moveFn) {
  if (!moveFn || !state.capabilities.move) return makeFailure('move_unsupported');
  const turn = checkActiveTurn(state, 'movement');
  if (!turn.ok) return turn;
  if (state.actor.moveRemainingMeters !== null && state.actor.moveRemainingMeters <= 0) {
    return makeFailure('no_movement');
  }
  return { ok: true };
}

function checkSkillReady(state, skill, moveFn, readyFn) {
  if (skill.isMove) {
    const moveGate = checkMoveGate(state, moveFn);
    if (!moveGate.ok) return moveGate;
  }
  if (skill.requiresRealtime && state.online && !state.capabilities.onlineRealtime) {
    return makeFailure('online_realtime_unsupported');
  }
  if (skill.combo && !state.capabilities.combo) {
    return makeFailure('combo_unsupported');
  }
  if (skill.disabled || !skill.available) {
    return makeFailure(skill.reason ?? 'skill_unavailable', { code: skill.code, reasonZh: skill.reasonZh });
  }
  if (skill.cooldownRounds > 0 || skill.cooldownMs > 0) {
    return makeFailure('cooldown');
  }
  const turn = checkActiveTurn(state, skill.cost);
  if (!turn.ok) return turn;
  if (skill.cost && hasOwn(BUDGET_KEY_BY_COST, skill.cost) && state.actor.budget) {
    const key = BUDGET_KEY_BY_COST[skill.cost];
    if (hasOwn(state.actor.budget, key) && state.actor.budget[key] <= 0) {
      return makeFailure(skill.cost === 'movement' ? 'no_movement' : 'insufficient_budget');
    }
  }
  if (skill.readyEntry && !skill.readyEntry.ok) {
    return skill.readyEntry;
  }
  if (state.readyMap.has(skill.skillId)) {
    const entry = state.readyMap.get(skill.skillId);
    if (!entry.ok) return entry;
  }
  if (readyFn && !skill.isMove) {
    let rawReady;
    try {
      rawReady = readyFn(state.actor.actorId, skill.skillId);
    } catch {
      return makeFailure('ready_check_error');
    }
    const parsed = parseReadyEntry(rawReady);
    if (!parsed) return makeFailure('skill_not_ready');
    if (!parsed.ok) return parsed;
  }
  return { ok: true };
}

function resolveWalkableDestination(state, point, pointId) {
  const list = state.walkablePoints;
  if (pointId !== null) {
    if (!list) return makeFailure('point_not_walkable');
    const found = list.find((entry) => entry.pointId === pointId);
    if (!found || !found.walkable || !found.reachable) return makeFailure('point_not_walkable');
    return { ok: true, point: { x: found.x, y: found.y, z: found.z }, pointId: found.pointId };
  }
  if (!point) return makeFailure('point_required');
  if (!list) return { ok: true, point: { ...point }, pointId: null };
  const found = list.find((entry) => isSamePoint(entry, point));
  if (!found || !found.walkable || !found.reachable) return makeFailure('point_not_walkable');
  return { ok: true, point: { x: found.x, y: found.y, z: found.z }, pointId: found.pointId };
}

function checkPartSelection(state, skill, tgt, partId) {
  const { targeting } = skill;
  if (partId !== null) {
    if (!state.capabilities.parts) return makeFailure('parts_unsupported');
    if (!targeting.allowPart) return makeFailure('part_not_allowed');
    const part = tgt.partMap.get(partId);
    if (!part) return makeFailure('part_unavailable');
    if (part.broken) return makeFailure('part_broken');
    if (!part.targetable) return makeFailure('part_unavailable');
    return { ok: true, partId };
  }
  if (targeting.requiresPart) {
    if (!state.capabilities.parts) return makeFailure('parts_unsupported');
    return makeFailure('part_required');
  }
  return { ok: true, partId: null };
}

function checkSingleTarget(state, skill, targetId) {
  const { targeting } = skill;
  const actor = state.actor;
  if (targeting.kind === 'self') {
    if (targetId !== actor.actorId) return makeFailure('invalid_target');
    return { ok: true, target: state.targetMap.get(targetId) ?? null };
  }
  const tgt = state.targetMap.get(targetId);
  if (!tgt) return makeFailure('target_not_found');
  if (!tgt.alive && !targeting.allowDowned) return makeFailure('target_dead');
  if (!tgt.targetable) return makeFailure('target_untargetable');
  if (!tgt.visible) return makeFailure('target_not_visible');
  if (tgt.inLos === false) return makeFailure('no_line_of_sight');

  if (targeting.kind === 'enemy') {
    if (tgt.relation === 'ally' || tgt.relation === 'self' || targetId === actor.actorId) {
      return makeFailure('invalid_target');
    }
    if (tgt.relation === null && tgt.faction !== null && actor.faction !== null && tgt.faction === actor.faction) {
      return makeFailure('invalid_target');
    }
  } else if (targeting.kind === 'ally') {
    if (tgt.relation === 'enemy') return makeFailure('invalid_target');
    if (tgt.relation === null && tgt.faction !== null && actor.faction !== null && tgt.faction !== actor.faction) {
      return makeFailure('invalid_target');
    }
    if (targetId === actor.actorId && targeting.allowSelf === false) return makeFailure('invalid_target');
  } else if (targeting.kind === 'creature') {
    if (tgt.relation === 'object') return makeFailure('invalid_target');
    if (targetId === actor.actorId && targeting.allowSelf === false) return makeFailure('invalid_target');
  } else if (targeting.kind === 'object') {
    if (tgt.relation !== null && tgt.relation !== 'object') return makeFailure('invalid_target');
  }

  if (tgt.inRange === false) return makeFailure('out_of_range');
  if (tgt.inRange === null && actor.pos && tgt.pos) {
    const dist = distanceXZ(actor.pos, tgt.pos);
    if (targeting.rangeM !== null && dist > targeting.rangeM + RANGE_EPS) return makeFailure('out_of_range');
    if (targeting.minM !== null && dist < targeting.minM - RANGE_EPS) return makeFailure('too_close');
  }

  return { ok: true, target: tgt };
}

function checkPointRange(state, skill, point) {
  const { targeting } = skill;
  if (!state.actor.pos) return { ok: true };
  const dist = distanceXZ(state.actor.pos, point);
  if (targeting.rangeM !== null && dist > targeting.rangeM + RANGE_EPS) return makeFailure('out_of_range');
  if (targeting.minM !== null && dist < targeting.minM - RANGE_EPS) return makeFailure('too_close');
  return { ok: true };
}

function checkComboActors(state, skill, comboActorIds) {
  if (comboActorIds === null) {
    if (skill.minActors > 1) {
      return makeFailure(state.capabilities.combo ? 'invalid_combo' : 'combo_unsupported');
    }
    return { ok: true, comboActorIds: null };
  }
  if (!state.capabilities.combo) return makeFailure('combo_unsupported');
  if (comboActorIds.length === 0) return makeFailure('invalid_combo');
  const memberSet = new Set([state.actor.actorId]);
  for (let i = 0; i < comboActorIds.length; i += 1) {
    const allyId = comboActorIds[i];
    if (allyId === state.actor.actorId) return makeFailure('invalid_combo');
    if (skill.comboAllowIds && !skill.comboAllowIds.includes(allyId)) return makeFailure('invalid_combo');
    const ally = state.targetMap.get(allyId);
    if (ally) {
      if (!ally.alive || ally.relation === 'enemy') return makeFailure('invalid_combo');
      if (ally.relation === null && ally.faction !== null && state.actor.faction !== null && ally.faction !== state.actor.faction) {
        return makeFailure('invalid_combo');
      }
    }
    memberSet.add(allyId);
  }
  if (memberSet.size < Math.max(2, skill.minActors) || memberSet.size > Math.max(2, skill.maxActors)) {
    return makeFailure('invalid_combo');
  }
  return { ok: true, comboActorIds: [...comboActorIds] };
}

function evaluateModeSwitch(state, targetMode, switchModeFn) {
  if (!ENCOUNTER_MODE_SET.has(targetMode)) return makeFailure('invalid_mode');
  if (!switchModeFn || !state.capabilities.switchMode) return makeFailure('mode_switch_unsupported');
  if (!state.active) return makeFailure('not_in_combat');
  if (state.disconnected) return makeFailure('disconnected');
  if (!state.admitted || !state.authorized || OBSERVER_AUTHORITIES.has(state.authority)) {
    return makeFailure('unauthorized');
  }
  if (!state.focused) return makeFailure('unfocused');
  if (state.modalOpen) return makeFailure('modal_open');
  if (state.externalPaused) return makeFailure('paused');
  if (state.transitioning) return makeFailure('transitioning');
  const ownership = checkActorOwnership(state);
  if (!ownership.ok) return ownership;
  if (!state.canSwitchMode) return makeFailure('mode_switch_blocked');
  if (targetMode === state.mode) return makeFailure('same_mode');
  if (state.online) {
    if (GUEST_AUTHORITIES.has(state.authority)) return makeFailure('guest_forbidden');
    if (!state.capabilities.onlineRealtime || (targetMode !== 'TURN_BASED' && !state.supportedModes.includes(targetMode))) {
      return makeFailure('online_mode_locked');
    }
  }
  if (!state.supportedModes.includes(targetMode)) return makeFailure('mode_not_supported');
  if (targetMode === 'ACTIVE_PAUSE' && state.mode === 'TURN_BASED') {
    return makeFailure('mode_transition_invalid');
  }
  // Allow pausing or resuming between REALTIME and ACTIVE_PAUSE while an action
  // is queued (e.g. pause -> queue -> resume). Block crossing TURN_BASED when busy.
  if (state.busy && (targetMode === 'TURN_BASED' || state.mode === 'TURN_BASED')) {
    return makeFailure('busy');
  }
  return { ok: true };
}

function extractReturnedCommandId(raw) {
  const rec = readPlainRecord(raw, 64);
  if (!rec) return null;
  if (hasOwn(rec, 'commandId') && isValidId(rec.commandId)) return rec.commandId;
  if (hasOwn(rec, 'value')) {
    const inner = readPlainRecord(rec.value, 64);
    if (inner && hasOwn(inner, 'commandId') && isValidId(inner.commandId)) return inner.commandId;
  }
  return null;
}

function parseSubmitReturn(raw, isMove) {
  const rec = readPlainRecord(raw, 64);
  if (!rec || !hasOwn(rec, 'ok') || typeof rec.ok !== 'boolean') {
    return makeFailure('invalid_submit_result');
  }
  if (rec.ok) {
    return { ok: true, commandId: extractReturnedCommandId(raw) };
  }
  const fallbackReason = isMove ? 'move_rejected' : 'submit_rejected';
  const reason = hasOwn(rec, 'reason') && isValidId(rec.reason) ? rec.reason : fallbackReason;
  const code = hasOwn(rec, 'code') && isValidId(rec.code) ? rec.code : undefined;
  const reasonZh =
    hasOwn(rec, 'reasonZh') && typeof rec.reasonZh === 'string'
      ? rec.reasonZh
      : hasOwn(rec, 'message') && typeof rec.message === 'string'
        ? rec.message
        : undefined;
  return makeFailure(reason, { code, reasonZh });
}

function parseSwitchReturn(raw) {
  if (raw === true) return { ok: true };
  if (raw === false) return makeFailure('mode_switch_rejected');
  const rec = readPlainRecord(raw, 32);
  if (!rec || !hasOwn(rec, 'ok') || typeof rec.ok !== 'boolean') {
    return makeFailure('mode_switch_rejected');
  }
  if (rec.ok) return { ok: true };
  const reason = hasOwn(rec, 'reason') && isValidId(rec.reason) ? rec.reason : 'mode_switch_rejected';
  const code = hasOwn(rec, 'code') && isValidId(rec.code) ? rec.code : undefined;
  const reasonZh = hasOwn(rec, 'reasonZh') && typeof rec.reasonZh === 'string' ? rec.reasonZh : undefined;
  return makeFailure(reason, { code, reasonZh });
}

/**
 * Creates a read-only projection and draft-selection controller for an encounter.
 *
 * @param {{
 *   read: () => object | null,
 *   submit: (command: object) => object | Promise<object>,
 *   move?: ((command: object) => object | Promise<object>) | null,
 *   switchMode?: ((mode: 'TURN_BASED' | 'REALTIME' | 'ACTIVE_PAUSE') => boolean | object) | null,
 *   nextId?: (() => string) | null,
 *   ready?: ((actorId: string, skillId: string) => boolean | object) | null,
 * }} options
 */
export function createEncounterControls(options) {
  const rec = readPlainRecord(options, 16);
  if (!rec) throw new TypeError('EncounterControls options must be a plain object');
  const extra = checkNoExtraKeys(rec, ALLOWED_FACTORY_KEYS);
  if (extra !== null) throw new TypeError('Unexpected EncounterControls option: ' + extra);
  if (typeof rec.read !== 'function') throw new TypeError('EncounterControls requires a read function');
  if (typeof rec.submit !== 'function') throw new TypeError('EncounterControls requires a submit function');
  if (hasOwn(rec, 'move') && rec.move !== null && rec.move !== undefined && typeof rec.move !== 'function') {
    throw new TypeError('EncounterControls move must be a function');
  }
  if (
    hasOwn(rec, 'switchMode') &&
    rec.switchMode !== null &&
    rec.switchMode !== undefined &&
    typeof rec.switchMode !== 'function'
  ) {
    throw new TypeError('EncounterControls switchMode must be a function');
  }
  if (hasOwn(rec, 'nextId') && rec.nextId !== null && rec.nextId !== undefined && typeof rec.nextId !== 'function') {
    throw new TypeError('EncounterControls nextId must be a function');
  }
  if (hasOwn(rec, 'ready') && rec.ready !== null && rec.ready !== undefined && typeof rec.ready !== 'function') {
    throw new TypeError('EncounterControls ready must be a function');
  }

  let readFn = rec.read;
  let submitFn = rec.submit;
  let moveFn = rec.move ?? null;
  let switchModeFn = rec.switchMode ?? null;
  let nextIdFn = rec.nextId ?? null;
  let readyFn = rec.ready ?? null;

  let disposed = false;
  let inFlight = false;
  let generation = 0;
  let draft = emptyDraft();
  let lastContext = null;
  let lastOutcome = null;
  let lastRejection = null;

  function resetDraft(clearOutcome = false) {
    if (draft.status === 'submitting' || inFlight) {
      generation += 1;
      inFlight = false;
    }
    draft = emptyDraft();
    if (clearOutcome) {
      lastOutcome = null;
      lastRejection = null;
    }
  }

  function recordRejection(action, failure) {
    lastRejection = {
      action,
      code: failure.code,
      reason: failure.reason,
      reasonZh: failure.reasonZh,
    };
  }

  function setDraftRejected(failure, preserveSkill = false) {
    const prev = draft;
    draft = {
      ...emptyDraft(),
      status: 'rejected',
      kind: preserveSkill ? prev.kind : null,
      skillId: preserveSkill ? prev.skillId : null,
      code: failure.code,
      reason: failure.reason,
      reasonZh: failure.reasonZh,
      sessionId: prev.sessionId,
      epoch: prev.epoch,
      frameId: prev.frameId,
      actorId: prev.actorId,
    };
  }

  function readState() {
    let raw;
    try {
      raw = readFn();
    } catch {
      return makeFailure('read_failed');
    }
    return parseWorldState(raw);
  }

  function isUncommittedDraft() {
    return draft.status === 'skill_selected' || draft.status === 'target_ready' || draft.status === 'submitting';
  }

  function reconcileContext(state) {
    if (!state.active) {
      const hadActiveDraft = isUncommittedDraft();
      const hadAny = draft.status !== 'idle' || lastContext !== null || lastOutcome !== null || lastRejection !== null;
      if (hadAny) {
        resetDraft(true);
        lastContext = null;
      }
      return { changed: hadActiveDraft, reason: hadActiveDraft ? 'encounter_ended' : null };
    }
    const actorId = state.actor ? state.actor.actorId : null;
    const controlRevision = state.actor ? state.actor.controlRevision : null;
    let changeReason = null;
    if (lastContext !== null) {
      if (lastContext.sessionId !== state.sessionId) changeReason = 'session_changed';
      else if (lastContext.worldId !== state.worldId || lastContext.worldEpoch !== state.worldEpoch) {
        changeReason = 'world_changed';
      } else if (lastContext.epoch !== state.epoch || lastContext.encounterId !== state.encounterId) {
        changeReason = 'epoch_changed';
      } else if (lastContext.actorId !== actorId) {
        changeReason = 'actor_changed';
      } else if (lastContext.controlRevision !== controlRevision) {
        changeReason = 'control_changed';
      }
    }
    if (changeReason !== null) {
      const hadActiveDraft = isUncommittedDraft();
      resetDraft(true);
      lastContext = {
        sessionId: state.sessionId,
        worldId: state.worldId,
        worldEpoch: state.worldEpoch,
        encounterId: state.encounterId,
        epoch: state.epoch,
        actorId,
        controlRevision,
        frameId: state.frameId,
      };
      return { changed: hadActiveDraft, reason: hadActiveDraft ? changeReason : null };
    }
    if (lastContext === null) {
      lastContext = {
        sessionId: state.sessionId,
        worldId: state.worldId,
        worldEpoch: state.worldEpoch,
        encounterId: state.encounterId,
        epoch: state.epoch,
        actorId,
        controlRevision,
        frameId: state.frameId,
      };
    }
    return { changed: false, reason: null };
  }

  function checkFrameAndExpected(state, opts) {
    if (
      lastContext !== null &&
      lastContext.frameId !== null &&
      state.frameId !== null &&
      state.frameId < lastContext.frameId
    ) {
      return makeFailure('stale_frame');
    }
    if (state.frameId !== null && lastContext !== null && (lastContext.frameId === null || state.frameId > lastContext.frameId)) {
      lastContext.frameId = state.frameId;
    }
    if (!opts) return { ok: true };
    if (hasOwn(opts, 'frameId') && (state.frameId === null || opts.frameId !== state.frameId)) {
      return makeFailure('stale_frame');
    }
    if (hasOwn(opts, 'sessionId') && opts.sessionId !== state.sessionId) {
      return makeFailure('stale_session');
    }
    if (hasOwn(opts, 'worldId') && opts.worldId !== state.worldId) {
      return makeFailure('stale_world');
    }
    if (hasOwn(opts, 'epoch') && opts.epoch !== state.epoch) {
      return makeFailure('stale_epoch');
    }
    if (hasOwn(opts, 'actorId') && (!state.actor || opts.actorId !== state.actor.actorId)) {
      return makeFailure('stale_actor');
    }
    if (hasOwn(opts, 'simMs') && (state.simMs === null || opts.simMs !== state.simMs)) {
      return makeFailure('stale_time');
    }
    return { ok: true };
  }

  function checkDraftStillValid(state) {
    if (draft.kind === 'move') {
      const moveGate = checkMoveGate(state, moveFn);
      if (!moveGate.ok) return moveGate;
      if (draft.skillId !== null) {
        const skill = state.skillMap.get(draft.skillId);
        if (!skill || !skill.isMove) return makeFailure('unknown_skill');
        const ready = checkSkillReady(state, skill, moveFn, readyFn);
        if (!ready.ok) return ready;
      }
      return resolveWalkableDestination(state, draft.targetPoint, draft.pointId);
    }
    const skill = draft.skillId !== null ? state.skillMap.get(draft.skillId) : null;
    if (!skill) return makeFailure('unknown_skill');
    const ready = checkSkillReady(state, skill, moveFn, readyFn);
    if (!ready.ok) return ready;
    const combo = checkComboActors(state, skill, draft.comboActorIds);
    if (!combo.ok) return combo;
    const { kind } = skill.targeting;
    if (kind === 'none') return { ok: true };
    if (kind === 'self') {
      if (draft.targetIds.length !== 1 || draft.targetIds[0] !== state.actor.actorId) {
        return makeFailure('invalid_target');
      }
      if (draft.partId !== null) return makeFailure('part_not_allowed');
      return { ok: true };
    }
    if (POINT_TARGET_KINDS.has(kind)) {
      if (!draft.targetPoint) return makeFailure('point_required');
      if (draft.partId !== null) return makeFailure('part_not_allowed');
      return checkPointRange(state, skill, draft.targetPoint);
    }
    if (draft.targetIds.length < skill.targeting.minTargets || draft.targetIds.length > skill.targeting.maxTargets) {
      return makeFailure('target_required');
    }
    let primaryTarget = null;
    for (let i = 0; i < draft.targetIds.length; i += 1) {
      const res = checkSingleTarget(state, skill, draft.targetIds[i]);
      if (!res.ok) return res;
      if (i === 0) primaryTarget = res.target;
    }
    if (primaryTarget) {
      const part = checkPartSelection(state, skill, primaryTarget, draft.partId);
      if (!part.ok) return part;
    } else if (draft.partId !== null) {
      return makeFailure('part_unavailable');
    }
    return { ok: true };
  }

  function buildEmptySnapshot(isDisposed, errorReason) {
    return deepFreeze({
      disposed: isDisposed,
      active: false,
      valid: !isDisposed && errorReason === null,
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
      canActReason: errorReason ?? 'not_in_combat',
      canMove: false,
      canMoveReason: errorReason ?? 'not_in_combat',
      canConfirm: false,
      canConfirmReason: errorReason ?? 'not_in_combat',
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
        reason: errorReason ?? 'not_in_combat',
      })),
      actor: null,
      activeActorId: null,
      skills: [],
      targets: [],
      walkablePoints: null,
      queue: [],
      draft: cloneDraftView(emptyDraft()),
      lastOutcome: null,
      lastRejection: null,
    });
  }

  function snapshot() {
    if (disposed) return buildEmptySnapshot(true, 'disposed');
    const parsed = readState();
    if (!parsed.ok) return buildEmptySnapshot(false, parsed.reason);
    const state = parsed.value;
    reconcileContext(state);

    const gate = checkSessionGate(state);
    const moveGate = gate.ok ? checkMoveGate(state, moveFn) : gate;
    const activeSkill = draft.skillId !== null ? state.skillMap.get(draft.skillId) ?? null : null;

    let canConfirm = false;
    let canConfirmReason = null;
    if (inFlight || draft.status === 'submitting') {
      canConfirmReason = 'submitting';
    } else if (!gate.ok) {
      canConfirmReason = gate.reason;
    } else if (state.actor.busy === true) {
      canConfirmReason = 'actor_busy';
    } else if (state.busy && (state.actor.busy !== false || state.mode === 'TURN_BASED')) {
      canConfirmReason = 'busy';
    } else if (draft.status !== 'target_ready') {
      canConfirmReason =
        draft.status === 'skill_selected'
          ? 'target_required'
          : draft.status === 'accepted'
            ? 'already_submitted'
            : draft.status === 'rejected'
              ? 'draft_rejected'
              : 'no_draft';
    } else {
      const check = checkDraftStillValid(state);
      canConfirm = check.ok;
      canConfirmReason = check.ok ? null : check.reason;
    }

    const canCancel =
      !inFlight && (draft.status === 'skill_selected' || draft.status === 'target_ready' || draft.status === 'rejected');

    const skills = state.skills.map((skill) => {
      const readyRes = gate.ok ? checkSkillReady(state, skill, moveFn, readyFn) : gate;
      return {
        skillId: skill.skillId,
        actionId: skill.actionId,
        name: skill.name,
        domain: skill.domain,
        cost: skill.cost,
        isMove: skill.isMove,
        combo: skill.combo,
        targeting: { ...skill.targeting },
        ready: readyRes.ok,
        available: readyRes.ok,
        cooldownRounds: skill.cooldownRounds,
        cooldownMs: skill.cooldownMs,
        code: readyRes.ok ? null : readyRes.code,
        reason: readyRes.ok ? null : readyRes.reason,
        reasonZh: readyRes.ok ? null : readyRes.reasonZh,
        selected: draft.skillId === skill.skillId && draft.status !== 'idle',
      };
    });

    const targets = state.targets.map((tgt) => {
      let selectable = false;
      let selectableReason = null;
      if (!gate.ok) {
        selectableReason = gate.reason;
      } else if (!activeSkill || activeSkill.isMove || POINT_TARGET_KINDS.has(activeSkill.targeting.kind)) {
        selectableReason = 'no_skill_selected';
      } else {
        const res = checkSingleTarget(state, activeSkill, tgt.targetId);
        selectable = res.ok;
        selectableReason = res.ok ? null : res.reason;
      }
      const parts = tgt.parts.map((part) => {
        let available = false;
        let reason = null;
        if (!state.capabilities.parts) reason = 'parts_unsupported';
        else if (activeSkill && !activeSkill.targeting.allowPart) reason = 'part_not_allowed';
        else if (part.broken) reason = 'part_broken';
        else if (!part.targetable) reason = 'part_unavailable';
        else available = true;
        return {
          partId: part.partId,
          name: part.name,
          broken: part.broken,
          exposed: part.exposed,
          hp: part.hp,
          maxHp: part.maxHp,
          available,
          reason,
          selected: draft.targetId === tgt.targetId && draft.partId === part.partId && draft.status !== 'idle',
        };
      });
      return {
        targetId: tgt.targetId,
        name: tgt.name,
        alive: tgt.alive,
        hp: tgt.hp,
        maxHp: tgt.maxHp,
        relation: tgt.relation,
        pos: tgt.pos ? { ...tgt.pos } : null,
        targetable: tgt.targetable,
        visible: tgt.visible,
        inRange: tgt.inRange,
        inLos: tgt.inLos,
        selectable,
        selectableReason,
        selected: draft.targetIds.includes(tgt.targetId) && draft.status !== 'idle',
        parts,
      };
    });

    const walkablePoints = state.walkablePoints
      ? state.walkablePoints.map((pt) => ({
          pointId: pt.pointId,
          x: pt.x,
          y: pt.y,
          z: pt.z,
          walkable: pt.walkable,
          reachable: pt.reachable,
          cost: pt.cost,
          selected:
            draft.kind === 'move' &&
            draft.status !== 'idle' &&
            ((pt.pointId !== null && draft.pointId === pt.pointId) || isSamePoint(pt, draft.targetPoint)),
        }))
      : null;

    const modes = ENCOUNTER_MODES.map((m) => {
      if (m === state.mode) return { mode: m, active: true, available: false, reason: 'same_mode' };
      const check = inFlight || draft.status === 'submitting'
        ? makeFailure('submitting')
        : evaluateModeSwitch(state, m, switchModeFn);
      return { mode: m, active: false, available: check.ok, reason: check.ok ? null : check.reason };
    });

    const actorView = state.actor
      ? {
          actorId: state.actor.actorId,
          name: state.actor.name,
          alive: state.actor.alive,
          hp: state.actor.hp,
          maxHp: state.actor.maxHp,
          incapacitated: state.actor.incapacitated,
          interrupted: state.actor.interrupted,
          controlled: state.actor.controlled,
          controllable: state.actor.controllable,
          controller: state.actor.controller,
          peerId: state.actor.peerId,
          controlRevision: state.actor.controlRevision,
          pos: state.actor.pos ? { ...state.actor.pos } : null,
          isActiveTurn: state.actor.isActiveTurn ?? null,
          busy: state.actor.busy ?? false,
          link: state.actor.link,
          budget: state.actor.budget ? { ...state.actor.budget } : null,
          moveRemainingMeters: state.actor.moveRemainingMeters,
        }
      : null;

    return deepFreeze({
      disposed: false,
      active: state.active,
      valid: true,
      error: null,
      sessionId: state.sessionId,
      worldId: state.worldId,
      worldEpoch: state.worldEpoch,
      encounterId: state.encounterId,
      epoch: state.epoch,
      frameId: state.frameId,
      simMs: state.simMs,
      round: state.round,
      mode: state.mode,
      paused: state.paused,
      tacticalPause: state.tacticalPause,
      externalPaused: state.externalPaused,
      busy: state.busy || inFlight,
      transitioning: state.transitioning,
      focused: state.focused,
      modalOpen: state.modalOpen,
      online: state.online,
      authority: state.authority,
      canAct: gate.ok && !inFlight,
      canActReason: inFlight ? 'submitting' : gate.ok ? null : gate.reason,
      canMove: moveGate.ok && !inFlight,
      canMoveReason: inFlight ? 'submitting' : moveGate.ok ? null : moveGate.reason,
      canConfirm,
      canConfirmReason,
      canCancel,
      capabilities: { ...state.capabilities },
      modes,
      actor: actorView,
      activeActorId: state.activeActorId,
      skills,
      targets,
      walkablePoints,
      queue: state.queue.map((item) => ({ ...item })),
      draft: cloneDraftView(draft),
      lastOutcome: lastOutcome ? { ...lastOutcome, targetPoint: lastOutcome.targetPoint ? { ...lastOutcome.targetPoint } : null } : null,
      lastRejection: lastRejection ? { ...lastRejection } : null,
    });
  }

  function failAction(action, failure, mode = 'keep') {
    recordRejection(action, failure);
    if (mode === 'reject_draft') setDraftRejected(failure, false);
    else if (mode === 'reject_preserve_skill') setDraftRejected(failure, true);
    return deepFreeze({ ...failure, status: draft.status });
  }

  function selectSkill(skillId, rawOpts) {
    if (disposed) return deepFreeze(makeFailure('disposed'));
    if (inFlight || draft.status === 'submitting') return failAction('selectSkill', makeFailure('submitting'));
    const optsRes = parseContextOpts(rawOpts);
    if (!optsRes.ok) return failAction('selectSkill', optsRes);
    if (!isValidId(skillId)) return failAction('selectSkill', makeFailure('invalid_skill_id'));

    const parsed = readState();
    if (!parsed.ok) return failAction('selectSkill', parsed);
    const state = parsed.value;
    reconcileContext(state);

    const frameCheck = checkFrameAndExpected(state, optsRes.value);
    if (!frameCheck.ok) return failAction('selectSkill', frameCheck);
    const gate = checkSessionGate(state);
    if (!gate.ok) return failAction('selectSkill', gate);

    const skill = state.skillMap.get(skillId);
    if (!skill) {
      return failAction('selectSkill', makeFailure('unknown_skill'), draft.status === 'idle' ? 'reject_draft' : 'keep');
    }
    const readyRes = checkSkillReady(state, skill, moveFn, readyFn);
    if (!readyRes.ok) {
      return failAction('selectSkill', readyRes, draft.status === 'idle' ? 'reject_draft' : 'keep');
    }

    const actorId = state.actor.actorId;
    const isSelf = skill.targeting.kind === 'self';
    const isNone = skill.targeting.kind === 'none';
    const immediateReady = (isSelf || isNone) && !skill.combo;

    draft = {
      ...emptyDraft(),
      status: immediateReady ? 'target_ready' : 'skill_selected',
      kind: skill.isMove ? 'move' : 'skill',
      skillId: skill.skillId,
      targetIds: isSelf ? [actorId] : [],
      targetId: isSelf ? actorId : null,
      sessionId: state.sessionId,
      epoch: state.epoch,
      frameId: state.frameId,
      actorId,
    };

    return deepFreeze({
      ok: true,
      status: draft.status,
      kind: draft.kind,
      skillId: draft.skillId,
      targetId: draft.targetId,
    });
  }

  function target(selection, rawOpts) {
    if (disposed) return deepFreeze(makeFailure('disposed'));
    if (inFlight || draft.status === 'submitting') return failAction('target', makeFailure('submitting'));
    const optsRes = parseContextOpts(rawOpts);
    if (!optsRes.ok) return failAction('target', optsRes);

    const parsed = readState();
    if (!parsed.ok) return failAction('target', parsed);
    const state = parsed.value;
    const ctx = reconcileContext(state);

    const frameCheck = checkFrameAndExpected(state, optsRes.value);
    if (!frameCheck.ok) return failAction('target', frameCheck);
    const gate = checkSessionGate(state);
    if (!gate.ok) return failAction('target', gate);

    if (ctx.changed && ctx.reason !== null) {
      return failAction('target', makeFailure(ctx.reason));
    }

    let sel;
    if (typeof selection === 'string') {
      if (!isValidId(selection)) return failAction('target', makeFailure('invalid_target'));
      sel = draft.kind === 'move' ? { kind: 'move', pointId: selection } : { targetId: selection };
    } else {
      const recSel = readPlainRecord(selection, 16);
      if (!recSel) return failAction('target', makeFailure('invalid_input'));
      if (checkNoExtraKeys(recSel, ALLOWED_SELECTION_KEYS) !== null) {
        return failAction('target', makeFailure('unexpected_field'));
      }
      sel = recSel;
    }

    let selKind = null;
    if (hasOwn(sel, 'kind')) {
      if (!isValidId(sel.kind) || !SELECTION_KIND_SET.has(sel.kind)) {
        return failAction('target', makeFailure('invalid_input'));
      }
      selKind = sel.kind;
    }

    let hasPoint = false;
    let point = null;
    const hasPointProp = hasOwn(sel, 'point');
    const hasTargetPointProp = hasOwn(sel, 'targetPoint');
    const hasCoordProps = hasOwn(sel, 'x') || hasOwn(sel, 'y') || hasOwn(sel, 'z');
    if ((hasPointProp ? 1 : 0) + (hasTargetPointProp ? 1 : 0) + (hasCoordProps ? 1 : 0) > 1) {
      return failAction('target', makeFailure('invalid_point'));
    }
    if (hasPointProp || hasTargetPointProp) {
      hasPoint = true;
      point = readPoint(hasPointProp ? sel.point : sel.targetPoint, state.maxCoord);
      if (!point) return failAction('target', makeFailure('invalid_point'));
    } else if (hasCoordProps) {
      hasPoint = true;
      const rawPt = {};
      if (hasOwn(sel, 'x')) rawPt.x = sel.x;
      if (hasOwn(sel, 'y')) rawPt.y = sel.y;
      if (hasOwn(sel, 'z')) rawPt.z = sel.z;
      point = readPoint(rawPt, state.maxCoord);
      if (!point) return failAction('target', makeFailure('invalid_point'));
    }

    let pointId = null;
    if (hasOwn(sel, 'pointId')) {
      if (!isValidId(sel.pointId)) return failAction('target', makeFailure('invalid_point'));
      pointId = sel.pointId;
    }

    let partId = undefined;
    if (hasOwn(sel, 'partId')) {
      if (sel.partId === null) partId = null;
      else if (isValidId(sel.partId)) partId = sel.partId;
      else return failAction('target', makeFailure('invalid_input'));
    }

    let comboActorIds = undefined;
    if (hasOwn(sel, 'comboActorIds')) {
      if (sel.comboActorIds === null) {
        comboActorIds = null;
      } else {
        const parsedCombo = readUniqueIdArray(sel.comboActorIds, 8);
        if (!parsedCombo) return failAction('target', makeFailure('invalid_combo'));
        comboActorIds = parsedCombo;
      }
    }

    const hasTargetId = hasOwn(sel, 'targetId');
    const hasTargetIds = hasOwn(sel, 'targetIds');
    if (hasTargetId && hasTargetIds) return failAction('target', makeFailure('invalid_input'));
    let rawTargetIds = null;
    if (hasTargetId) {
      if (!isValidId(sel.targetId)) return failAction('target', makeFailure('invalid_target'));
      rawTargetIds = [sel.targetId];
    } else if (hasTargetIds) {
      rawTargetIds = readUniqueIdArray(sel.targetIds, 24);
      if (!rawTargetIds) return failAction('target', makeFailure('invalid_target'));
    }

    const hasActiveSkillDraft =
      draft.kind === 'skill' &&
      draft.skillId !== null &&
      (draft.status === 'skill_selected' || draft.status === 'target_ready' || draft.status === 'rejected');
    const hasMoveSkillDraft =
      draft.kind === 'move' &&
      draft.skillId !== null &&
      (draft.status === 'skill_selected' || draft.status === 'target_ready' || draft.status === 'rejected');

    const wantsMove =
      selKind === 'move' ||
      hasMoveSkillDraft ||
      (!hasActiveSkillDraft && !rawTargetIds && partId === undefined && comboActorIds === undefined && (hasPoint || pointId !== null));

    if (wantsMove) {
      if (rawTargetIds !== null || partId !== undefined || comboActorIds !== undefined) {
        return failAction('target', makeFailure('invalid_input'));
      }
      const moveGate = checkMoveGate(state, moveFn);
      if (!moveGate.ok) return failAction('target', moveGate, hasMoveSkillDraft ? 'reject_preserve_skill' : 'keep');
      if (hasMoveSkillDraft) {
        const skill = state.skillMap.get(draft.skillId);
        if (!skill || !skill.isMove) return failAction('target', makeFailure('unknown_skill'), 'reject_draft');
        const readyRes = checkSkillReady(state, skill, moveFn, readyFn);
        if (!readyRes.ok) return failAction('target', readyRes, 'reject_preserve_skill');
      }
      const dest = resolveWalkableDestination(state, point, pointId);
      if (!dest.ok) return failAction('target', dest, hasMoveSkillDraft ? 'reject_preserve_skill' : 'keep');

      draft = {
        ...emptyDraft(),
        status: 'target_ready',
        kind: 'move',
        skillId: hasMoveSkillDraft ? draft.skillId : null,
        targetPoint: dest.point,
        pointId: dest.pointId,
        sessionId: state.sessionId,
        epoch: state.epoch,
        frameId: state.frameId,
        actorId: state.actor.actorId,
      };
      return deepFreeze({
        ok: true,
        status: draft.status,
        kind: draft.kind,
        targetPoint: { ...draft.targetPoint },
        pointId: draft.pointId,
      });
    }

    if (!hasActiveSkillDraft) {
      return failAction('target', makeFailure('no_skill_selected'));
    }

    const skill = state.skillMap.get(draft.skillId);
    if (!skill) return failAction('target', makeFailure('unknown_skill'), 'reject_draft');
    const readyRes = checkSkillReady(state, skill, moveFn, readyFn);
    if (!readyRes.ok) return failAction('target', readyRes, 'reject_preserve_skill');

    const effectiveCombo = comboActorIds !== undefined ? comboActorIds : draft.comboActorIds;
    const comboCheck = checkComboActors(state, skill, effectiveCombo);
    if (!comboCheck.ok) return failAction('target', comboCheck, 'reject_preserve_skill');

    const tKind = skill.targeting.kind;
    if (POINT_TARGET_KINDS.has(tKind)) {
      if (partId !== undefined && partId !== null) {
        return failAction('target', makeFailure('part_not_allowed'), 'reject_preserve_skill');
      }
      if (!hasPoint && pointId !== null) {
        const dest = resolveWalkableDestination(state, null, pointId);
        if (!dest.ok) return failAction('target', dest, 'reject_preserve_skill');
        point = dest.point;
        hasPoint = true;
      }
      if (!hasPoint) return failAction('target', makeFailure('point_required'), 'reject_preserve_skill');
      const rangeRes = checkPointRange(state, skill, point);
      if (!rangeRes.ok) return failAction('target', rangeRes, 'reject_preserve_skill');

      draft = {
        ...emptyDraft(),
        status: 'target_ready',
        kind: 'skill',
        skillId: skill.skillId,
        targetPoint: { ...point },
        pointId,
        comboActorIds: comboCheck.comboActorIds,
        sessionId: state.sessionId,
        epoch: state.epoch,
        frameId: state.frameId,
        actorId: state.actor.actorId,
      };
      return deepFreeze({
        ok: true,
        status: draft.status,
        kind: draft.kind,
        skillId: draft.skillId,
        targetPoint: { ...draft.targetPoint },
      });
    }

    if (tKind === 'self' || tKind === 'none') {
      if (partId !== undefined && partId !== null) {
        return failAction('target', makeFailure('part_not_allowed'), 'reject_preserve_skill');
      }
      if (tKind === 'self' && rawTargetIds && (rawTargetIds.length !== 1 || rawTargetIds[0] !== state.actor.actorId)) {
        return failAction('target', makeFailure('invalid_target'), 'reject_preserve_skill');
      }
      if (tKind === 'none' && rawTargetIds && rawTargetIds.length > 0) {
        return failAction('target', makeFailure('invalid_target'), 'reject_preserve_skill');
      }
      const nextIds = tKind === 'self' ? [state.actor.actorId] : [];
      draft = {
        ...emptyDraft(),
        status: 'target_ready',
        kind: 'skill',
        skillId: skill.skillId,
        targetIds: nextIds,
        targetId: nextIds[0] ?? null,
        comboActorIds: comboCheck.comboActorIds,
        sessionId: state.sessionId,
        epoch: state.epoch,
        frameId: state.frameId,
        actorId: state.actor.actorId,
      };
      return deepFreeze({
        ok: true,
        status: draft.status,
        kind: draft.kind,
        skillId: draft.skillId,
        targetIds: [...draft.targetIds],
        targetId: draft.targetId,
      });
    }

    // Unit / creature / enemy / ally / object targeting
    let nextTargetIds = rawTargetIds;
    let switchingTarget = false;
    if (nextTargetIds === null) {
      if (draft.targetIds.length > 0 && (partId !== undefined || comboActorIds !== undefined)) {
        nextTargetIds = [...draft.targetIds];
      } else {
        return failAction('target', makeFailure(partId !== undefined ? 'missing_target' : 'target_required'), 'reject_preserve_skill');
      }
    } else if (draft.targetIds.length > 0 && nextTargetIds[0] !== draft.targetIds[0]) {
      switchingTarget = true;
    }

    if (nextTargetIds.length < skill.targeting.minTargets || nextTargetIds.length > skill.targeting.maxTargets) {
      return failAction('target', makeFailure('invalid_target'), 'reject_preserve_skill');
    }

    let primaryTarget = null;
    for (let i = 0; i < nextTargetIds.length; i += 1) {
      const check = checkSingleTarget(state, skill, nextTargetIds[i]);
      if (!check.ok) return failAction('target', check, 'reject_preserve_skill');
      if (i === 0) primaryTarget = check.target;
    }

    const effectivePartId = partId !== undefined ? partId : switchingTarget ? null : draft.partId;
    const partCheck = checkPartSelection(state, skill, primaryTarget, effectivePartId);
    if (!partCheck.ok) return failAction('target', partCheck, 'reject_preserve_skill');

    draft = {
      ...emptyDraft(),
      status: 'target_ready',
      kind: 'skill',
      skillId: skill.skillId,
      targetIds: [...nextTargetIds],
      targetId: nextTargetIds[0] ?? null,
      partId: partCheck.partId,
      comboActorIds: comboCheck.comboActorIds,
      sessionId: state.sessionId,
      epoch: state.epoch,
      frameId: state.frameId,
      actorId: state.actor.actorId,
    };

    return deepFreeze({
      ok: true,
      status: draft.status,
      kind: draft.kind,
      skillId: draft.skillId,
      targetIds: [...draft.targetIds],
      targetId: draft.targetId,
      partId: draft.partId,
      comboActorIds: draft.comboActorIds ? [...draft.comboActorIds] : null,
    });
  }

  function finishSubmission(callGen, meta, rawResult, error) {
    const stale = disposed || generation !== callGen;
    if (!stale) inFlight = false;
    if (error !== null) {
      const failure = makeFailure(meta.isMove ? 'move_threw' : 'submit_threw');
      if (!stale) {
        draft = {
          ...draft,
          status: 'rejected',
          commandId: meta.commandId,
          code: failure.code,
          reason: failure.reason,
          reasonZh: failure.reasonZh,
        };
        lastOutcome = {
          status: 'rejected',
          kind: meta.kind,
          commandId: meta.commandId,
          skillId: meta.skillId,
          actorId: meta.actorId,
          targetId: meta.targetId,
          targetPoint: meta.targetPoint ? { ...meta.targetPoint } : null,
          partId: meta.partId,
          code: failure.code,
          reason: failure.reason,
          reasonZh: failure.reasonZh,
        };
        recordRejection('confirm', failure);
      }
      return deepFreeze({ ...failure, status: 'rejected', pending: false, commandId: meta.commandId });
    }
    const parsed = parseSubmitReturn(rawResult, meta.isMove);
    if (!parsed.ok) {
      if (!stale) {
        draft = {
          ...draft,
          status: 'rejected',
          commandId: meta.commandId,
          code: parsed.code,
          reason: parsed.reason,
          reasonZh: parsed.reasonZh,
        };
        lastOutcome = {
          status: 'rejected',
          kind: meta.kind,
          commandId: meta.commandId,
          skillId: meta.skillId,
          actorId: meta.actorId,
          targetId: meta.targetId,
          targetPoint: meta.targetPoint ? { ...meta.targetPoint } : null,
          partId: meta.partId,
          code: parsed.code,
          reason: parsed.reason,
          reasonZh: parsed.reasonZh,
        };
        recordRejection('confirm', parsed);
      }
      return deepFreeze({ ...parsed, status: 'rejected', pending: false, commandId: meta.commandId });
    }
    const resolvedCommandId = meta.commandId ?? parsed.commandId ?? null;
    if (!stale) {
      draft = {
        ...draft,
        status: 'accepted',
        commandId: resolvedCommandId,
        code: null,
        reason: null,
        reasonZh: null,
      };
      lastOutcome = {
        status: 'accepted',
        kind: meta.kind,
        commandId: resolvedCommandId,
        skillId: meta.skillId,
        actorId: meta.actorId,
        targetId: meta.targetId,
        targetPoint: meta.targetPoint ? { ...meta.targetPoint } : null,
        partId: meta.partId,
        code: null,
        reason: null,
        reasonZh: null,
      };
    }
    return deepFreeze({
      ok: true,
      status: 'accepted',
      pending: false,
      kind: meta.kind,
      commandId: resolvedCommandId,
      skillId: meta.skillId,
      actorId: meta.actorId,
      targetId: meta.targetId,
      partId: meta.partId,
    });
  }

  function confirm(rawOpts) {
    if (disposed) return deepFreeze(makeFailure('disposed'));
    if (inFlight || draft.status === 'submitting') return failAction('confirm', makeFailure('submitting'));
    const optsRes = parseContextOpts(rawOpts);
    if (!optsRes.ok) return failAction('confirm', optsRes);

    const parsed = readState();
    if (!parsed.ok) return failAction('confirm', parsed);
    const state = parsed.value;
    const ctx = reconcileContext(state);

    if (!state.active) {
      return failAction('confirm', makeFailure(ctx.changed ? 'encounter_ended' : 'not_in_combat'));
    }
    if (ctx.changed && ctx.reason !== null) {
      return failAction('confirm', makeFailure(ctx.reason));
    }
    const frameCheck = checkFrameAndExpected(state, optsRes.value);
    if (!frameCheck.ok) return failAction('confirm', frameCheck);

    if (draft.status === 'accepted') return failAction('confirm', makeFailure('already_submitted'));
    if (draft.status === 'rejected') return failAction('confirm', makeFailure('draft_rejected'));
    if (draft.status === 'idle') return failAction('confirm', makeFailure('no_draft'));
    if (draft.status === 'skill_selected') return failAction('confirm', makeFailure('target_required'));

    const gate = checkSessionGate(state);
    if (!gate.ok) return failAction('confirm', gate, 'reject_preserve_skill');
    if (state.actor.busy === true) return failAction('confirm', makeFailure('actor_busy'), 'reject_preserve_skill');
    if (state.busy && (state.actor.busy !== false || state.mode === 'TURN_BASED')) {
      return failAction('confirm', makeFailure('busy'), 'reject_preserve_skill');
    }

    const valid = checkDraftStillValid(state);
    if (!valid.ok) {
      return failAction('confirm', valid, 'reject_preserve_skill');
    }

    const isMove = draft.kind === 'move';
    const skill = !isMove && draft.skillId !== null ? state.skillMap.get(draft.skillId) : null;
    const actorId = state.actor.actorId;
    const resolvedPoint = isMove
      ? valid.point
      : draft.targetPoint
        ? { ...draft.targetPoint }
        : null;
    const resolvedPointId = isMove ? valid.pointId : draft.pointId;

    const callGen = generation;
    inFlight = true;
    draft = {
      ...draft,
      status: 'submitting',
      code: null,
      reason: null,
      reasonZh: null,
      frameId: state.frameId,
    };

    let commandId = null;
    if (nextIdFn) {
      try {
        const allocated = nextIdFn();
        if (!isValidId(allocated)) {
          return finishSubmission(
            callGen,
            {
              isMove,
              kind: draft.kind,
              commandId: null,
              skillId: draft.skillId,
              actorId,
              targetId: draft.targetId,
              targetPoint: resolvedPoint,
              partId: draft.partId,
            },
            makeFailure('invalid_command_id'),
            null
          );
        }
        commandId = allocated;
      } catch {
        return finishSubmission(
          callGen,
          {
            isMove,
            kind: draft.kind,
            commandId: null,
            skillId: draft.skillId,
            actorId,
            targetId: draft.targetId,
            targetPoint: resolvedPoint,
            partId: draft.partId,
          },
          makeFailure('invalid_command_id'),
          null
        );
      }
    }

    if (disposed || generation !== callGen) {
      inFlight = false;
      return deepFreeze(makeFailure(disposed ? 'disposed' : 'epoch_changed'));
    }

    draft.commandId = commandId;
    const meta = {
      isMove,
      kind: draft.kind,
      commandId,
      skillId: draft.skillId,
      actorId,
      targetId: draft.targetId,
      targetPoint: resolvedPoint,
      partId: draft.partId,
    };

    const command = isMove
      ? deepFreeze({
          ...(commandId !== null ? { commandId } : {}),
          sessionId: state.sessionId,
          ...(state.worldId !== null ? { worldId: state.worldId } : {}),
          epoch: state.epoch,
          ...(state.frameId !== null ? { frameId: state.frameId } : {}),
          ...(state.simMs !== null ? { simMs: state.simMs } : {}),
          mode: state.mode,
          actorId,
          ...(draft.skillId !== null ? { skillId: draft.skillId } : {}),
          targetPoint: resolvedPoint,
          ...(resolvedPointId !== null ? { pointId: resolvedPointId } : {}),
          expectedRevision: state.epoch,
        })
      : deepFreeze({
          ...(commandId !== null ? { commandId } : {}),
          sessionId: state.sessionId,
          ...(state.worldId !== null ? { worldId: state.worldId } : {}),
          epoch: state.epoch,
          ...(state.frameId !== null ? { frameId: state.frameId } : {}),
          ...(state.simMs !== null ? { simMs: state.simMs } : {}),
          mode: state.mode,
          actorId,
          skillId: skill.skillId,
          targetIds: [...draft.targetIds],
          targetId: draft.targetIds[0] ?? null,
          targetPoint: resolvedPoint,
          ...(draft.partId !== null ? { partId: draft.partId } : {}),
          ...(draft.comboActorIds !== null ? { comboActorIds: [...draft.comboActorIds] } : {}),
          ...(skill.priority !== undefined ? { priority: skill.priority } : {}),
          expectedRevision: state.epoch,
        });

    let rawResult;
    try {
      rawResult = isMove ? moveFn(command) : submitFn(command);
    } catch (err) {
      return finishSubmission(callGen, meta, null, err ?? new Error('submit_threw'));
    }

    if (isPromise(rawResult)) {
      rawResult.then(
        (settled) => finishSubmission(callGen, meta, settled, null),
        (err) => finishSubmission(callGen, meta, null, err ?? new Error('submit_threw'))
      );
      return deepFreeze({
        ok: true,
        status: 'submitting',
        pending: true,
        kind: meta.kind,
        commandId,
        skillId: meta.skillId,
        actorId: meta.actorId,
      });
    }

    return finishSubmission(callGen, meta, rawResult, null);
  }

  function cancel(rawOpts) {
    if (disposed) return deepFreeze(makeFailure('disposed'));
    const optsRes = parseContextOpts(rawOpts);
    if (!optsRes.ok) return failAction('cancel', optsRes);
    if (inFlight || draft.status === 'submitting') {
      return failAction('cancel', makeFailure('cannot_cancel_submitting'));
    }
    if (optsRes.value !== null) {
      const parsed = readState();
      if (!parsed.ok) return failAction('cancel', parsed);
      const state = parsed.value;
      reconcileContext(state);
      const frameCheck = checkFrameAndExpected(state, optsRes.value);
      if (!frameCheck.ok) return failAction('cancel', frameCheck);
    }
    if (draft.status === 'accepted') {
      return failAction('cancel', makeFailure('cannot_cancel_submitted'));
    }
    if (draft.status === 'idle') {
      return failAction('cancel', makeFailure('nothing_to_cancel'));
    }
    const previousStatus = draft.status;
    draft = emptyDraft();
    lastRejection = null;
    return deepFreeze({
      ok: true,
      cancelled: true,
      previousStatus,
      status: 'idle',
    });
  }

  function changeMode(targetMode, rawOpts) {
    if (disposed) return deepFreeze(makeFailure('disposed'));
    if (inFlight || draft.status === 'submitting') return failAction('changeMode', makeFailure('submitting'));
    const optsRes = parseContextOpts(rawOpts);
    if (!optsRes.ok) return failAction('changeMode', optsRes);
    if (!isValidId(targetMode) || !ENCOUNTER_MODE_SET.has(targetMode)) {
      return failAction('changeMode', makeFailure('invalid_mode'));
    }

    const parsed = readState();
    if (!parsed.ok) return failAction('changeMode', parsed);
    const state = parsed.value;
    reconcileContext(state);

    const frameCheck = checkFrameAndExpected(state, optsRes.value);
    if (!frameCheck.ok) return failAction('changeMode', frameCheck);

    const check = evaluateModeSwitch(state, targetMode, switchModeFn);
    if (!check.ok) return failAction('changeMode', check);

    const callGen = generation;
    inFlight = true;
    let rawResult;
    try {
      rawResult = switchModeFn(targetMode);
    } catch {
      if (!disposed && generation === callGen) inFlight = false;
      return failAction('changeMode', makeFailure('mode_switch_threw'));
    }
    if (disposed || generation !== callGen) {
      return deepFreeze(makeFailure(disposed ? 'disposed' : 'epoch_changed'));
    }
    inFlight = false;
    const parsedResult = parseSwitchReturn(rawResult);
    if (!parsedResult.ok) return failAction('changeMode', parsedResult);

    return deepFreeze({
      ok: true,
      previousMode: state.mode,
      mode: targetMode,
    });
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    generation += 1;
    inFlight = false;
    draft = emptyDraft();
    lastContext = null;
    lastOutcome = null;
    lastRejection = null;
    readFn = null;
    submitFn = null;
    moveFn = null;
    switchModeFn = null;
    nextIdFn = null;
    readyFn = null;
  }

  return Object.freeze({
    snapshot,
    selectSkill,
    target,
    confirm,
    cancel,
    changeMode,
    dispose,
  });
}
