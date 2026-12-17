/**
 * @file src/ui/hud/WorldOptionsView.js
 * Launch options and explicit local dialogue permission modal view for Turn 23
 * (docs/TURN23_WORLD_MODEL_PLAN.md sections 2 and 6; WP-23S).
 *
 * Exports and production consumers (1 named export):
 * - `createWorldOptionsView({ read, apply, revoke, close, ...hostOptions })`:
 *   Consumed by `WP-23AM` (`src/app/SessionPlayControls.js`).
 *
 * Architectural guarantees:
 * - Zero network calls (never reads or calls fetch/XHR/WebSocket/http/https).
 * - Zero save/storage writes (never reads or calls localStorage/sessionStorage/indexedDB/fs).
 * - Zero timers, zero RNG, zero runtime style-tag injection, zero `innerHTML` writes,
 *   and zero global `window`/`document` event listeners (delegates modal stack, inert lock,
 *   Tab trap, and trigger focus restoration to `ModalManager` / `FocusManager`).
 * - Strict descriptor-only inspection of all plain-object inputs and callback return values:
 *   never invokes getters; rejects dangerous keys, symbol keys, non-enumerable properties,
 *   non-plain objects (including Promises/thenables), sparse/extra-key arrays, non-finite
 *   numbers, cycles, depth overflow, and unknown keys.
 * - Clearly separates `seed` (new-world saveable options), `local` (ephemeral per-session
 *   permissions and read-only capability statuses/dependencies), and `blocked` (unsatisfied
 *   conditions and policy rejection reasons).
 * - Local dialogue defaults to off, requires explicit opt-in consent before forwarding an
 *   enable request to `apply`, lists `ollama` as the only enabled provider (`llama.cpp` and
 *   `mlx` marked unavailable until a verified parser exists), hints `127.0.0.1` loopback
 *   endpoint with `/api/generate`, and passes user-entered endpoints (such as `localhost`)
 *   verbatim so `WorldLaunchPolicy` remains the single source of rejection.
 */

import { validateTextHygiene } from '../../contracts/validators.js';
import { FocusManager } from '../runtime/FocusManager.js';
import { resolveDocument } from '../runtime/HeadlessDom.js';
import { ModalManager } from '../runtime/ModalManager.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const DEFAULT_MODAL_ID = 'world_options';
const DEFAULT_OWNER = 'world_options_view';
const DEFAULT_ENDPOINT_EXAMPLE = 'http://127.0.0.1:11434/api/generate';
const DEFAULT_MODEL_EXAMPLE = 'qwen2.5:7b';
const DEFAULT_PROVIDER = 'ollama';

const MAX_OBJECT_KEYS = 64;
const MAX_ARRAY_LENGTH = 256;
const MAX_ID_LENGTH = 256;
const MAX_REASON_LENGTH = 128;
const MAX_MODEL_LENGTH = 128;
const MAX_ENDPOINT_LENGTH = 512;
const MAX_JSON_DEPTH = 12;

const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_MODES = new Set(['new', 'restore', 'room']);
const VALID_ENTRY_VARIANTS = new Set(['title', 'settings']);
const VALID_TIERS = new Set(['LOW', 'DEFAULT']);
const VALID_ROOM_ROLES = new Set(['host', 'guest']);
const VALID_CLOSE_REASONS = new Set(['cancelled', 'escape', 'confirmed', 'replaced']);

const SEED_FLAGS = Object.freeze([
  Object.freeze({ key: 'residents', label: '居民与城镇生活' }),
  Object.freeze({ key: 'ecology', label: '荒野生态与族群' }),
  Object.freeze({ key: 'tactics', label: '遭遇战术协作' }),
  Object.freeze({ key: 'dormant', label: '休眠区域压力' }),
]);

const GROWTH_FLAGS = Object.freeze([
  Object.freeze({ key: 'roles', label: '族群职责', defaultDeps: '依赖荒野生态与族群' }),
  Object.freeze({ key: 'expansion', label: '扩展生物包', defaultDeps: '依赖荒野生态与族群、扩展包审批与启用' }),
  Object.freeze({ key: 'evolution', label: '个体演化', defaultDeps: '依赖荒野生态与族群' }),
  Object.freeze({ key: 'professions', label: '副职业成长', defaultDeps: '无额外依赖' }),
  Object.freeze({ key: 'motion', label: '涌现动作', defaultDeps: '无额外依赖' }),
]);
const GROWTH_KEY_SET = new Set(GROWTH_FLAGS.map((g) => g.key));

const SURFACE_SUB_KEYS = Object.freeze([
  'atmosphereThermal',
  'cloudWind',
  'secondaryRainbow',
  'curtainTier',
]);

const DIALOGUE_PROVIDERS = Object.freeze([
  Object.freeze({ id: 'ollama', label: 'Ollama', defaultEnabled: true }),
  Object.freeze({ id: 'llama.cpp', label: 'llama.cpp', defaultEnabled: false }),
  Object.freeze({ id: 'mlx', label: 'MLX', defaultEnabled: false }),
]);

const REVOCABLE_LOCAL_KEYS = new Set([
  'local.dialogue',
  'local.trace',
  'local.multiplayer',
  'local.roomResidents',
  'local.surfaceFrame',
  'local.plants.hybrid',
  'local.plants.development',
  'local.plants.forage',
  'local.worker',
  'local.avatarExpressions',
]);

const DEPS_ALLOWED_KEYS = new Set([
  'read',
  'apply',
  'revoke',
  'close',
  'documentRef',
  'modalManager',
  'focusManager',
  'portalParent',
  'worldRoot',
  'inputRouter',
  'worldClock',
  'modalId',
  'owner',
  'pauseWorld',
]);

const OPEN_OPTIONS_KEYS = new Set(['triggerElement', 'initialFocusSelector', 'pauseWorld']);
const ENTRY_OPTIONS_KEYS = new Set(['variant', 'label', 'beforeSelector']);

const SNAPSHOT_ALLOWED_KEYS = new Set([
  'ok',
  'mode',
  'seed',
  'local',
  'blocked',
  'reason',
  'path',
  'gaps',
  'dialogueConfig',
  'seedCapabilities',
  'migrations',
  'worldId',
]);

const RESULT_ALLOWED_KEYS = new Set([
  ...SNAPSHOT_ALLOWED_KEYS,
  'revoked',
]);

const SEED_ALLOWED_KEYS = new Set([
  'residents',
  'ecology',
  'tactics',
  'dormant',
  'growth',
  'delegatedTurnIds',
  'maxRegions',
]);

const SEED_CAP_KEYS = new Set(['residents', 'ecology', 'tactics', 'dormant']);
const SEED_GROWTH_KEYS = new Set(['version', 'roles', 'expansion', 'evolution', 'professions', 'motion']);

const LOCAL_ALLOWED_KEYS = new Set([
  'dialogue',
  'trace',
  'multiplayer',
  'roomResidents',
  'surfaceFrame',
  'plants',
  'worker',
  'avatarExpressions',
  'growth',
  'room',
  'migration',
  'revoked',
]);

const LOCAL_DIALOGUE_KEYS = new Set([
  'enabled',
  'available',
  'consented',
  'revoked',
  'provider',
  'modelConfigured',
  'reason',
]);
const LOCAL_TRACE_KEYS = new Set(['enabled', 'available', 'limit', 'reason']);
const LOCAL_MP_KEYS = new Set(['enabled', 'available', 'experimentalDefault', 'reason']);
const LOCAL_RR_KEYS = new Set(['enabled', 'available', 'negotiated', 'verbs', 'reason']);
const LOCAL_RR_VERBS_KEYS = new Set(['talk', 'trade', 'recruit', 'leave', 'fight']);
const LOCAL_SF_KEYS = new Set(['enabled', 'available', 'tier', 'options', 'reason']);
const LOCAL_SF_OPT_KEYS = new Set(SURFACE_SUB_KEYS);
const LOCAL_PLANTS_KEYS = new Set(['hybrid', 'development', 'forage']);
const LOCAL_PLANT_ITEM_KEYS = new Set(['enabled', 'available', 'reason', 'negotiated']);
const LOCAL_SIMPLE_KEYS = new Set(['enabled', 'available', 'reason']);
const LOCAL_GROWTH_ITEM_KEYS = new Set(['enabled', 'available', 'requires', 'reason', 'crossSpeciesReady']);
const LOCAL_ROOM_KEYS = new Set([
  'role',
  'action',
  'worldId',
  'roomId',
  'epoch',
  'admitted',
  'negotiatedFeatures',
  'growthWritable',
  'parkLocalGrowth',
]);
const LOCAL_MIGRATION_KEYS = new Set(['applied', 'partial', 'mappingId']);
const BLOCKED_ITEM_KEYS = new Set(['key', 'reason']);
const DIALOGUE_CONFIG_KEYS = new Set([
  'provider',
  'model',
  'endpoint',
  'providers',
  'explicitlyDisabled',
  'defaultEndpoint',
]);
const MIGRATION_ITEM_KEYS = new Set(['mappingId', 'verified', 'label']);

const KEY_LABELS = Object.freeze({
  'seed.residents': '居民与城镇生活',
  'seed.ecology': '荒野生态与族群',
  'seed.tactics': '遭遇战术协作',
  'seed.dormant': '休眠区域压力',
  'seed.growth': '成长系统',
  'seed.growth.roles': '成长：族群职责',
  'seed.growth.expansion': '成长：扩展生物包',
  'seed.growth.evolution': '成长：个体演化',
  'seed.growth.professions': '成长：副职业成长',
  'seed.growth.motion': '成长：涌现动作',
  'seed.delegatedTurnIds': '委托回合列表',
  'seed.maxRegions': '休眠区域上限',
  'local.dialogue': '本机对话润色',
  'local.trace': '因果追踪日志',
  'local.multiplayer': '多人联机',
  'local.roomResidents': '房间居民互动',
  'local.surfaceFrame': '表面帧渲染',
  'local.surfaceFrame.atmosphereThermal': '大气热源着色',
  'local.surfaceFrame.cloudWind': '云层风向平流',
  'local.surfaceFrame.secondaryRainbow': '副虹开关',
  'local.surfaceFrame.curtainTier': '体积雨幕分级',
  'local.plants.hybrid': '混合植物叶簇',
  'local.plants.development': '植物生长发育',
  'local.plants.forage': '野生植物觅食',
  'local.worker': '区块流送工作线程',
  'local.avatarExpressions': '第三人称面部表情',
  expansionPackApproved: '扩展包审批',
  expansionPackEnabled: '扩展包启用',
});

const REASON_LABELS = Object.freeze({
  capability_unavailable: '当前版本或环境未提供该能力',
  world_systems_disabled: '世界系统已关闭',
  disabled_by_review: '未通过兼容复核，已禁用',
  guest_authority: '访客无权修改房主世界配置',
  restore_preserves_saved_seed: '读取存档保持原世界配置，不可直接改写',
  expansion_pack_unapproved: '扩展生物包尚未获批',
  expansion_pack_disabled: '扩展生物包未启用',
  missing_ecology_dependency: '需要先启用荒野生态与族群',
  disabled_while_online: '联机房间中已禁用本机对话',
  dialogue_explicitly_disabled: '本机对话已被显式关闭，不能覆盖启用',
  missing_dialogue_transport: '缺少本机对话传输通道',
  policy_blocked: '受当前策略限制，无法启用',
  remote_provider_disallowed: '禁止连接远程模型提供方',
  consent_required: '需要勾选明确同意后才能启用',
  unsupported_provider: '不支持的模型提供方',
  provider_parser_unavailable: '该提供方缺少已验证解析器，当前仅支持 Ollama',
  missing_model: '请先填写已安装的本机模型名称',
  disallowed_endpoint: '地址不合规，仅接受 127.0.0.1 或 [::1] 显式端口及 /api/generate',
  revoked: '许可已撤销',
  not_enabled: '未启用',
  multiplayer_disabled: '联机功能未启用',
  requires_room_mode: '仅在联机房间中可用',
  room_not_admitted: '尚未获得房间准入资格',
  unnegotiated_capability: '双方尚未协商一致该能力',
  unnegotiated_room_capability: '缺少必需的房间协商能力',
  missing_host_service: '房主未提供对应服务',
  guest_surface_frame_unsupported: '访客暂不支持表面帧更新',
  missing_surface_frame_dependency: '需要先启用表面帧渲染',
  missing_storage_support: '缺少本地存储支持',
  headless_renderer: '无头渲染环境下不可用',
  software_renderer: '软件渲染环境下不可用',
  missing_micro_vegetation_evidence: '缺少微植被一致性证据',
  growth_room_unsupported: '联机房间不支持成长写入',
  saved_capability_unavailable: '存档依赖的能力当前不可用，已拒绝静默降档',
  missing_growth_dependency: '存档包含成长数据，但缺少必需依赖',
  migration_unconfirmed: '旧档迁移尚未显式确认',
  unverified_migration_mapping: '缺少已验证的旧档迁移映射',
  migration_version_mismatch: '旧档版本与迁移映射不匹配',
  migration_key_not_allowed: '迁移映射不允许修改该项',
  migration_not_allowed: '仅读取存档时允许请求迁移',
  invalid_local_dialogue: '本机对话配置格式无效',
  invalid_mode: '启动模式无效',
  invalid_input: '输入参数无效',
  invalid_saved: '存档数据格式无效',
  missing_saved: '缺少要读取的存档数据',
  unexpected_saved: '新建世界不能附带既有存档',
  cross_world_identity: '世界身份不一致',
  cross_profile_identity: '档案身份不一致',
  cross_room_identity: '房间身份不一致',
  room_epoch_mismatch: '房间代次不匹配',
  authority_conflict: '房间权限角色冲突',
  version_conflict: '世界生成版本冲突',
  missing_version: '缺少世界生成版本号',
  cannot_revoke_seed_option: '世界存档选项不可通过本机许可撤销',
  invalid_revoke_key: '不支持撤销该许可项',
  accessor_property: '拒绝包含访问器属性的数据',
  dangerous_property: '拒绝包含危险属性名的数据',
  non_enumerable_property: '拒绝包含不可枚举属性的数据',
  invalid_field_key: '拒绝包含非法属性键的数据',
  unknown_field: '拒绝包含未授权字段的数据',
  cyclic_input: '拒绝包含循环引用的数据',
  max_depth_exceeded: '拒绝嵌套层级超限的数据',
  invalid_snapshot: '读取到的配置快照无效',
  read_failed: '读取当前配置失败',
  apply_failed: '应用配置失败',
  invalid_apply_result: '应用返回结果格式无效',
  revoke_failed: '撤销许可失败',
  invalid_revoke_result: '撤销返回结果格式无效',
  reentrant_call: '操作正在进行中，已拒绝重入调用',
  modal_open_failed: '打开选项窗口失败',
  disposed: '视图已销毁',
});

const MODE_LABELS = Object.freeze({
  new: '新建单机世界',
  restore: '读取存档（原世界只读）',
  room: '联机房间（按协商生效）',
});

const SEED_SCOPE_BADGES = Object.freeze({
  new: '写入新世界存档',
  restore: '原世界只读',
  room: '以房主与协商为准',
});

const SEED_SCOPE_HINTS = Object.freeze({
  new: '仅在新建单机世界时生效并随该世界保存。未勾选时保持默认关闭，不写入空配置。',
  restore: '存档恢复以原世界为准，绝不因勾选自动补生成居民或启用成长。如需迁移，须先经兼容复核并由已验证映射显式确认。',
  room: '房间功能按房主与握手协商决定，访客与联机会话不可直接改写单机世界配置。',
});

const CONSENT_CHECKBOX_TEXT =
  '我已了解并明确同意：仅向下方指定的本机回环地址发送筛选后的对话上下文，不包含玩家原文或个人身份';

const CONSENT_REQUIRED_HINT = '请先勾选上方明确同意后再应用启用。';
const EMPTY_ARRAY = Object.freeze([]);
const DEFAULT_SEED_FLAGS = Object.freeze({
  residents: false,
  ecology: false,
  tactics: false,
  dormant: false,
});

const DEFAULT_SIMPLE_STATUS = Object.freeze({
  enabled: false,
  available: false,
  reason: 'capability_unavailable',
});

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function makeTypeError(code, message) {
  const err = new TypeError(`[WorldOptionsView] ${code}: ${message}`);
  err.code = code;
  err.reason = code;
  return err;
}

function fail(reason, extra) {
  if (extra) {
    return Object.freeze({ ok: false, reason, ...extra });
  }
  return Object.freeze({ ok: false, reason });
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isNonEmptyTrimmed(value, maxLen) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    value.trim() === value &&
    !CONTROL_CHAR_RE.test(value)
  );
}

function isSafeString(value, maxLen) {
  return typeof value === 'string' && value.length <= maxLen && !CONTROL_CHAR_RE.test(value);
}

function isNonNegSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isPosSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

function readShallowPlain(value, allowed, invalidReason, maxKeys = MAX_OBJECT_KEYS) {
  if (!isPlainRecord(value)) return fail(invalidReason);
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return fail(invalidReason);
  const out = Object.create(null);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property');
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (allowed !== null && !allowed.has(key)) return fail('unknown_field');
    out[key] = desc.value;
  }
  return { ok: true, value: out };
}

function readDenseArray(value, invalidReason, maxLen = MAX_ARRAY_LENGTH) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    return fail(invalidReason);
  }
  if (value.length > maxLen) return fail(invalidReason);
  if (Reflect.ownKeys(value).length !== value.length + 1) return fail(invalidReason);
  const out = new Array(value.length);
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail(invalidReason);
    out[i] = desc.value;
  }
  return { ok: true, value: out };
}

function readOptionalBool(rec, key, invalidReason, fallback) {
  if (!hasOwn(rec, key) || rec[key] === undefined) return { ok: true, value: fallback };
  if (typeof rec[key] !== 'boolean') return fail(invalidReason);
  return { ok: true, value: rec[key] };
}

function readNullableReason(rec, key, invalidReason, fallback) {
  if (!hasOwn(rec, key) || rec[key] === undefined) return { ok: true, value: fallback };
  if (rec[key] === null) return { ok: true, value: null };
  if (!isNonEmptyTrimmed(rec[key], MAX_REASON_LENGTH)) return fail(invalidReason);
  return { ok: true, value: rec[key] };
}

function readStringArray(raw, invalidReason, maxLen = MAX_ARRAY_LENGTH, maxItemLen = MAX_ID_LENGTH) {
  const arrRes = readDenseArray(raw, invalidReason, maxLen);
  if (!arrRes.ok) return arrRes;
  const out = new Array(arrRes.value.length);
  for (let i = 0; i < arrRes.value.length; i += 1) {
    const item = arrRes.value[i];
    if (!isNonEmptyTrimmed(item, maxItemLen) || DANGEROUS_KEYS.has(item)) {
      return fail(invalidReason);
    }
    out[i] = item;
  }
  return { ok: true, value: Object.freeze(out) };
}

function inspectOpaquePlain(value, depth, seen, invalidReason) {
  if (value === null || value === undefined || typeof value === 'boolean' || typeof value === 'string') {
    return { ok: true };
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? { ok: true } : fail(invalidReason);
  }
  if (typeof value !== 'object') return fail(invalidReason);
  if (depth > MAX_JSON_DEPTH) return fail('max_depth_exceeded');
  if (seen.has(value)) return fail('cyclic_input');
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      const arrRes = readDenseArray(value, invalidReason);
      if (!arrRes.ok) return arrRes;
      for (let i = 0; i < arrRes.value.length; i += 1) {
        const child = inspectOpaquePlain(arrRes.value[i], depth + 1, seen, invalidReason);
        if (!child.ok) return child;
      }
      return { ok: true };
    }
    const objRes = readShallowPlain(value, null, invalidReason);
    if (!objRes.ok) return objRes;
    const keys = Object.keys(objRes.value);
    for (let i = 0; i < keys.length; i += 1) {
      const child = inspectOpaquePlain(objRes.value[keys[i]], depth + 1, seen, invalidReason);
      if (!child.ok) return child;
    }
    return { ok: true };
  } finally {
    seen.delete(value);
  }
}

function parseBlockedList(raw, invalidReason) {
  if (raw === undefined) return { ok: true, value: EMPTY_ARRAY };
  const arrRes = readDenseArray(raw, invalidReason);
  if (!arrRes.ok) return arrRes;
  const out = [];
  const seen = new Set();
  for (let i = 0; i < arrRes.value.length; i += 1) {
    const itemRes = readShallowPlain(arrRes.value[i], BLOCKED_ITEM_KEYS, invalidReason, 4);
    if (!itemRes.ok) return itemRes;
    const key = itemRes.value.key;
    const reason = itemRes.value.reason;
    if (!isNonEmptyTrimmed(key, MAX_ID_LENGTH) || !isNonEmptyTrimmed(reason, MAX_REASON_LENGTH)) {
      return fail(invalidReason);
    }
    const token = `${key}\0${reason}`;
    if (!seen.has(token)) {
      seen.add(token);
      out.push(Object.freeze({ key, reason }));
    }
  }
  out.sort((a, b) => compareCodePoint(a.key, b.key) || compareCodePoint(a.reason, b.reason));
  return { ok: true, value: Object.freeze(out) };
}

function parseSeedSnapshot(raw, invalidReason) {
  if (raw === undefined) return { ok: true, value: undefined };
  const objRes = readShallowPlain(raw, SEED_ALLOWED_KEYS, invalidReason, 16);
  if (!objRes.ok) return objRes;
  const rec = objRes.value;
  const out = {};
  for (let i = 0; i < SEED_FLAGS.length; i += 1) {
    const f = SEED_FLAGS[i].key;
    const b = readOptionalBool(rec, f, invalidReason, false);
    if (!b.ok) return b;
    out[f] = b.value;
  }
  if (hasOwn(rec, 'growth') && rec.growth !== undefined) {
    if (rec.growth === false) {
      out.growth = false;
    } else {
      const gRes = readShallowPlain(rec.growth, SEED_GROWTH_KEYS, invalidReason, 12);
      if (!gRes.ok) return gRes;
      if (!hasOwn(gRes.value, 'version') || !isPosSafeInt(gRes.value.version)) {
        return fail(invalidReason);
      }
      const gOut = { version: gRes.value.version };
      for (let i = 0; i < GROWTH_FLAGS.length; i += 1) {
        const gf = GROWTH_FLAGS[i].key;
        const gb = readOptionalBool(gRes.value, gf, invalidReason, false);
        if (!gb.ok) return gb;
        gOut[gf] = gb.value;
      }
      out.growth = Object.freeze(gOut);
    }
  }
  if (hasOwn(rec, 'delegatedTurnIds') && rec.delegatedTurnIds !== undefined) {
    const dRes = readStringArray(rec.delegatedTurnIds, invalidReason);
    if (!dRes.ok) return dRes;
    out.delegatedTurnIds = dRes.value;
  }
  if (hasOwn(rec, 'maxRegions') && rec.maxRegions !== undefined) {
    if (!isNonNegSafeInt(rec.maxRegions) || rec.maxRegions > 4096) {
      return fail(invalidReason);
    }
    out.maxRegions = rec.maxRegions;
  }
  return { ok: true, value: Object.freeze(out) };
}

function parseSimpleLocalStatus(raw, allowed, invalidReason, extraKeys) {
  if (raw === undefined) return { ok: true, value: DEFAULT_SIMPLE_STATUS };
  const objRes = readShallowPlain(raw, allowed, invalidReason, 12);
  if (!objRes.ok) return objRes;
  const rec = objRes.value;
  const en = readOptionalBool(rec, 'enabled', invalidReason, false);
  if (!en.ok) return en;
  const av = readOptionalBool(rec, 'available', invalidReason, false);
  if (!av.ok) return av;
  const rsn = readNullableReason(rec, 'reason', invalidReason, av.value ? 'not_enabled' : 'capability_unavailable');
  if (!rsn.ok) return rsn;
  const out = { enabled: en.value, available: av.value, reason: rsn.value };
  if (extraKeys) {
    for (let i = 0; i < extraKeys.length; i += 1) {
      const ek = extraKeys[i];
      if (!hasOwn(rec, ek) || rec[ek] === undefined) continue;
      if (ek === 'limit') {
        if (!isPosSafeInt(rec.limit)) return fail(invalidReason);
        out.limit = rec.limit;
      } else if (typeof rec[ek] === 'boolean') {
        out[ek] = rec[ek];
      } else {
        return fail(invalidReason);
      }
    }
  }
  return { ok: true, value: Object.freeze(out) };
}

function parseLocalSnapshot(raw, invalidReason) {
  const recRes = raw === undefined
    ? { ok: true, value: Object.create(null) }
    : readShallowPlain(raw, LOCAL_ALLOWED_KEYS, invalidReason, 24);
  if (!recRes.ok) return recRes;
  const lr = recRes.value;

  let dialogue = Object.freeze({
    enabled: false,
    available: false,
    consented: false,
    revoked: false,
    provider: null,
    modelConfigured: false,
    reason: 'capability_unavailable',
  });
  if (hasOwn(lr, 'dialogue') && lr.dialogue !== undefined) {
    const dRes = readShallowPlain(lr.dialogue, LOCAL_DIALOGUE_KEYS, invalidReason, 12);
    if (!dRes.ok) return dRes;
    const dv = dRes.value;
    const en = readOptionalBool(dv, 'enabled', invalidReason, false);
    const av = readOptionalBool(dv, 'available', invalidReason, false);
    const co = readOptionalBool(dv, 'consented', invalidReason, false);
    const rv = readOptionalBool(dv, 'revoked', invalidReason, false);
    const mc = readOptionalBool(dv, 'modelConfigured', invalidReason, false);
    const rsn = readNullableReason(dv, 'reason', invalidReason, null);
    if (!en.ok) return en;
    if (!av.ok) return av;
    if (!co.ok) return co;
    if (!rv.ok) return rv;
    if (!mc.ok) return mc;
    if (!rsn.ok) return rsn;
    let provider = null;
    if (hasOwn(dv, 'provider') && dv.provider !== undefined && dv.provider !== null) {
      if (!isNonEmptyTrimmed(dv.provider, 64)) return fail(invalidReason);
      provider = dv.provider.toLowerCase();
    }
    dialogue = Object.freeze({
      enabled: en.value,
      available: av.value,
      consented: co.value,
      revoked: rv.value,
      provider,
      modelConfigured: mc.value,
      reason: rsn.value,
    });
  }

  const traceRes = parseSimpleLocalStatus(lr.trace, LOCAL_TRACE_KEYS, invalidReason, ['limit']);
  if (!traceRes.ok) return traceRes;

  const mpRes = parseSimpleLocalStatus(lr.multiplayer, LOCAL_MP_KEYS, invalidReason, ['experimentalDefault']);
  if (!mpRes.ok) return mpRes;

  let roomResidents = Object.freeze({
    enabled: false,
    available: false,
    negotiated: false,
    verbs: Object.freeze({ talk: false, trade: false, recruit: false, leave: false, fight: false }),
    reason: 'requires_room_mode',
  });
  if (hasOwn(lr, 'roomResidents') && lr.roomResidents !== undefined) {
    const rrRes = readShallowPlain(lr.roomResidents, LOCAL_RR_KEYS, invalidReason, 8);
    if (!rrRes.ok) return rrRes;
    const rv = rrRes.value;
    const en = readOptionalBool(rv, 'enabled', invalidReason, false);
    const av = readOptionalBool(rv, 'available', invalidReason, false);
    const ng = readOptionalBool(rv, 'negotiated', invalidReason, false);
    const rsn = readNullableReason(rv, 'reason', invalidReason, null);
    if (!en.ok) return en;
    if (!av.ok) return av;
    if (!ng.ok) return ng;
    if (!rsn.ok) return rsn;
    const verbs = { talk: false, trade: false, recruit: false, leave: false, fight: false };
    if (hasOwn(rv, 'verbs') && rv.verbs !== undefined) {
      const vRes = readShallowPlain(rv.verbs, LOCAL_RR_VERBS_KEYS, invalidReason, 8);
      if (!vRes.ok) return vRes;
      for (const vk of LOCAL_RR_VERBS_KEYS) {
        const vb = readOptionalBool(vRes.value, vk, invalidReason, false);
        if (!vb.ok) return vb;
        verbs[vk] = vb.value;
      }
    }
    roomResidents = Object.freeze({
      enabled: en.value,
      available: av.value,
      negotiated: ng.value,
      verbs: Object.freeze(verbs),
      reason: rsn.value,
    });
  }

  let surfaceFrame = Object.freeze({
    enabled: false,
    available: false,
    tier: 'DEFAULT',
    options: Object.freeze({
      atmosphereThermal: false,
      cloudWind: false,
      secondaryRainbow: false,
      curtainTier: false,
    }),
    reason: 'capability_unavailable',
  });
  if (hasOwn(lr, 'surfaceFrame') && lr.surfaceFrame !== undefined) {
    const sfRes = readShallowPlain(lr.surfaceFrame, LOCAL_SF_KEYS, invalidReason, 8);
    if (!sfRes.ok) return sfRes;
    const sv = sfRes.value;
    const en = readOptionalBool(sv, 'enabled', invalidReason, false);
    const av = readOptionalBool(sv, 'available', invalidReason, false);
    const rsn = readNullableReason(sv, 'reason', invalidReason, null);
    if (!en.ok) return en;
    if (!av.ok) return av;
    if (!rsn.ok) return rsn;
    let tier = 'DEFAULT';
    if (hasOwn(sv, 'tier') && sv.tier !== undefined) {
      if (typeof sv.tier !== 'string' || !VALID_TIERS.has(sv.tier)) return fail(invalidReason);
      tier = sv.tier;
    }
    const opts = { atmosphereThermal: false, cloudWind: false, secondaryRainbow: false, curtainTier: false };
    if (hasOwn(sv, 'options') && sv.options !== undefined) {
      const oRes = readShallowPlain(sv.options, LOCAL_SF_OPT_KEYS, invalidReason, 8);
      if (!oRes.ok) return oRes;
      for (let i = 0; i < SURFACE_SUB_KEYS.length; i += 1) {
        const sk = SURFACE_SUB_KEYS[i];
        const sb = readOptionalBool(oRes.value, sk, invalidReason, false);
        if (!sb.ok) return sb;
        opts[sk] = sb.value;
      }
    }
    surfaceFrame = Object.freeze({
      enabled: en.value,
      available: av.value,
      tier,
      options: Object.freeze(opts),
      reason: rsn.value,
    });
  }

  let plants = Object.freeze({
    hybrid: DEFAULT_SIMPLE_STATUS,
    development: Object.freeze({ enabled: false, available: false, negotiated: false, reason: 'capability_unavailable' }),
    forage: DEFAULT_SIMPLE_STATUS,
  });
  if (hasOwn(lr, 'plants') && lr.plants !== undefined) {
    const pRes = readShallowPlain(lr.plants, LOCAL_PLANTS_KEYS, invalidReason, 6);
    if (!pRes.ok) return pRes;
    const hy = parseSimpleLocalStatus(pRes.value.hybrid, LOCAL_PLANT_ITEM_KEYS, invalidReason);
    const dv = parseSimpleLocalStatus(pRes.value.development, LOCAL_PLANT_ITEM_KEYS, invalidReason, ['negotiated']);
    const fg = parseSimpleLocalStatus(pRes.value.forage, LOCAL_PLANT_ITEM_KEYS, invalidReason);
    if (!hy.ok) return hy;
    if (!dv.ok) return dv;
    if (!fg.ok) return fg;
    plants = Object.freeze({ hybrid: hy.value, development: dv.value, forage: fg.value });
  }

  const workerRes = parseSimpleLocalStatus(lr.worker, LOCAL_SIMPLE_KEYS, invalidReason);
  if (!workerRes.ok) return workerRes;

  const avatarRes = parseSimpleLocalStatus(lr.avatarExpressions, LOCAL_SIMPLE_KEYS, invalidReason);
  if (!avatarRes.ok) return avatarRes;

  const growthOut = {};
  let rawGrowth = null;
  if (hasOwn(lr, 'growth') && lr.growth !== undefined) {
    const gRes = readShallowPlain(lr.growth, GROWTH_KEY_SET, invalidReason, 8);
    if (!gRes.ok) return gRes;
    rawGrowth = gRes.value;
  }
  for (let i = 0; i < GROWTH_FLAGS.length; i += 1) {
    const gf = GROWTH_FLAGS[i].key;
    if (rawGrowth && hasOwn(rawGrowth, gf) && rawGrowth[gf] !== undefined) {
      const giRes = readShallowPlain(rawGrowth[gf], LOCAL_GROWTH_ITEM_KEYS, invalidReason, 8);
      if (!giRes.ok) return giRes;
      const gv = giRes.value;
      const en = readOptionalBool(gv, 'enabled', invalidReason, false);
      const av = readOptionalBool(gv, 'available', invalidReason, false);
      const rsn = readNullableReason(gv, 'reason', invalidReason, null);
      if (!en.ok) return en;
      if (!av.ok) return av;
      if (!rsn.ok) return rsn;
      const reqs = hasOwn(gv, 'requires') && gv.requires !== undefined
        ? readStringArray(gv.requires, invalidReason, 16)
        : { ok: true, value: EMPTY_ARRAY };
      if (!reqs.ok) return reqs;
      const entry = { enabled: en.value, available: av.value, requires: reqs.value, reason: rsn.value };
      if (hasOwn(gv, 'crossSpeciesReady') && gv.crossSpeciesReady !== undefined) {
        if (typeof gv.crossSpeciesReady !== 'boolean') return fail(invalidReason);
        entry.crossSpeciesReady = gv.crossSpeciesReady;
      }
      growthOut[gf] = Object.freeze(entry);
    } else {
      growthOut[gf] = Object.freeze({
        enabled: false,
        available: false,
        requires: EMPTY_ARRAY,
        reason: 'capability_unavailable',
      });
    }
  }

  let room = null;
  if (hasOwn(lr, 'room') && lr.room !== undefined && lr.room !== null) {
    const rmRes = readShallowPlain(lr.room, LOCAL_ROOM_KEYS, invalidReason, 16);
    if (!rmRes.ok) return rmRes;
    const rv = rmRes.value;
    if (!isNonEmptyTrimmed(rv.role, 16) || !VALID_ROOM_ROLES.has(rv.role)) return fail(invalidReason);
    const action = hasOwn(rv, 'action') && rv.action !== undefined ? rv.action : '';
    if (action !== '' && !isNonEmptyTrimmed(action, 32)) return fail(invalidReason);
    const admitted = readOptionalBool(rv, 'admitted', invalidReason, false);
    const growthWritable = readOptionalBool(rv, 'growthWritable', invalidReason, false);
    const parkLocalGrowth = readOptionalBool(rv, 'parkLocalGrowth', invalidReason, false);
    if (!admitted.ok) return admitted;
    if (!growthWritable.ok) return growthWritable;
    if (!parkLocalGrowth.ok) return parkLocalGrowth;
    let worldId = null;
    if (hasOwn(rv, 'worldId') && rv.worldId !== undefined && rv.worldId !== null) {
      if (!isNonEmptyTrimmed(rv.worldId, MAX_ID_LENGTH)) return fail(invalidReason);
      worldId = rv.worldId;
    }
    let roomId = null;
    if (hasOwn(rv, 'roomId') && rv.roomId !== undefined && rv.roomId !== null) {
      if (!isNonEmptyTrimmed(rv.roomId, MAX_ID_LENGTH)) return fail(invalidReason);
      roomId = rv.roomId;
    }
    let epoch = null;
    if (hasOwn(rv, 'epoch') && rv.epoch !== undefined && rv.epoch !== null) {
      if (!isNonNegSafeInt(rv.epoch)) return fail(invalidReason);
      epoch = rv.epoch;
    }
    const feats = hasOwn(rv, 'negotiatedFeatures') && rv.negotiatedFeatures !== undefined
      ? readStringArray(rv.negotiatedFeatures, invalidReason)
      : { ok: true, value: EMPTY_ARRAY };
    if (!feats.ok) return feats;
    room = Object.freeze({
      role: rv.role,
      action,
      worldId,
      roomId,
      epoch,
      admitted: admitted.value,
      negotiatedFeatures: feats.value,
      growthWritable: growthWritable.value,
      parkLocalGrowth: parkLocalGrowth.value,
    });
  }

  let migration = null;
  if (hasOwn(lr, 'migration') && lr.migration !== undefined && lr.migration !== null) {
    const mRes = readShallowPlain(lr.migration, LOCAL_MIGRATION_KEYS, invalidReason, 6);
    if (!mRes.ok) return mRes;
    const mv = mRes.value;
    const applied = readOptionalBool(mv, 'applied', invalidReason, false);
    const partial = readOptionalBool(mv, 'partial', invalidReason, false);
    if (!applied.ok) return applied;
    if (!partial.ok) return partial;
    if (!isNonEmptyTrimmed(mv.mappingId, 128)) return fail(invalidReason);
    migration = Object.freeze({ applied: applied.value, partial: partial.value, mappingId: mv.mappingId });
  }

  const revokedRes = hasOwn(lr, 'revoked') && lr.revoked !== undefined
    ? readStringArray(lr.revoked, invalidReason, 32, 128)
    : { ok: true, value: EMPTY_ARRAY };
  if (!revokedRes.ok) return revokedRes;

  return {
    ok: true,
    value: Object.freeze({
      dialogue,
      trace: traceRes.value,
      multiplayer: mpRes.value,
      roomResidents,
      surfaceFrame,
      plants,
      worker: workerRes.value,
      avatarExpressions: avatarRes.value,
      growth: Object.freeze(growthOut),
      room,
      migration,
      revoked: revokedRes.value,
    }),
  };
}

function parseDialogueConfig(raw, invalidReason) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  const objRes = readShallowPlain(raw, DIALOGUE_CONFIG_KEYS, invalidReason, 12);
  if (!objRes.ok) return objRes;
  const rec = objRes.value;
  let provider = null;
  if (hasOwn(rec, 'provider') && rec.provider !== undefined && rec.provider !== null) {
    if (!isNonEmptyTrimmed(rec.provider, 64)) return fail(invalidReason);
    provider = rec.provider.toLowerCase();
  }
  let model = '';
  if (hasOwn(rec, 'model') && rec.model !== undefined && rec.model !== null) {
    if (!isSafeString(rec.model, MAX_MODEL_LENGTH)) return fail(invalidReason);
    model = rec.model;
  }
  let endpoint = '';
  if (hasOwn(rec, 'endpoint') && rec.endpoint !== undefined && rec.endpoint !== null) {
    if (!isSafeString(rec.endpoint, MAX_ENDPOINT_LENGTH)) return fail(invalidReason);
    endpoint = rec.endpoint;
  }
  let providers = null;
  if (hasOwn(rec, 'providers') && rec.providers !== undefined && rec.providers !== null) {
    const pRes = readStringArray(rec.providers, invalidReason, 16, 64);
    if (!pRes.ok) return pRes;
    providers = Object.freeze(pRes.value.map((p) => p.toLowerCase()));
  }
  const expDisabled = readOptionalBool(rec, 'explicitlyDisabled', invalidReason, false);
  if (!expDisabled.ok) return expDisabled;
  let defaultEndpoint = DEFAULT_ENDPOINT_EXAMPLE;
  if (hasOwn(rec, 'defaultEndpoint') && rec.defaultEndpoint !== undefined && rec.defaultEndpoint !== null) {
    if (!isSafeString(rec.defaultEndpoint, MAX_ENDPOINT_LENGTH)) return fail(invalidReason);
    defaultEndpoint = rec.defaultEndpoint || DEFAULT_ENDPOINT_EXAMPLE;
  }
  return {
    ok: true,
    value: Object.freeze({
      provider,
      model,
      endpoint,
      providers,
      explicitlyDisabled: expDisabled.value,
      defaultEndpoint,
    }),
  };
}

function parseSeedCapabilities(raw, invalidReason) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  const objRes = readShallowPlain(raw, SEED_CAP_KEYS, invalidReason, 8);
  if (!objRes.ok) return objRes;
  const out = {};
  for (let i = 0; i < SEED_FLAGS.length; i += 1) {
    const k = SEED_FLAGS[i].key;
    const b = readOptionalBool(objRes.value, k, invalidReason, undefined);
    if (!b.ok) return b;
    if (b.value !== undefined) out[k] = b.value;
  }
  return { ok: true, value: Object.freeze(out) };
}

function parseMigrations(raw, invalidReason) {
  if (raw === undefined || raw === null) return { ok: true, value: EMPTY_ARRAY };
  const arrRes = readDenseArray(raw, invalidReason, 64);
  if (!arrRes.ok) return arrRes;
  const out = [];
  for (let i = 0; i < arrRes.value.length; i += 1) {
    const itemRes = readShallowPlain(arrRes.value[i], MIGRATION_ITEM_KEYS, invalidReason, 6);
    if (!itemRes.ok) return itemRes;
    const iv = itemRes.value;
    if (!isNonEmptyTrimmed(iv.mappingId, 128)) return fail(invalidReason);
    if (typeof iv.verified !== 'boolean') return fail(invalidReason);
    let label = iv.mappingId;
    if (hasOwn(iv, 'label') && iv.label !== undefined) {
      if (!isNonEmptyTrimmed(iv.label, 128)) return fail(invalidReason);
      label = iv.label;
    }
    out.push(Object.freeze({ mappingId: iv.mappingId, verified: iv.verified, label }));
  }
  return { ok: true, value: Object.freeze(out) };
}

function parseSnapshot(raw, invalidReason, allowAckOnly = false) {
  const allowed = allowAckOnly ? RESULT_ALLOWED_KEYS : SNAPSHOT_ALLOWED_KEYS;
  const topRes = readShallowPlain(raw, allowed, invalidReason, 20);
  if (!topRes.ok) return topRes;
  const rec = topRes.value;
  if (typeof rec.ok !== 'boolean') return fail(invalidReason);

  if (hasOwn(rec, 'gaps') && rec.gaps !== undefined) {
    const gapsChk = inspectOpaquePlain(rec.gaps, 0, new Set(), invalidReason);
    if (!gapsChk.ok) return gapsChk;
  }
  if (hasOwn(rec, 'path') && rec.path !== undefined) {
    if (!isNonEmptyTrimmed(rec.path, MAX_ID_LENGTH)) return fail(invalidReason);
  }
  const blockedRes = parseBlockedList(rec.blocked, invalidReason);
  if (!blockedRes.ok) return blockedRes;

  if (rec.ok === false) {
    if (!isNonEmptyTrimmed(rec.reason, MAX_REASON_LENGTH)) return fail(invalidReason);
    return {
      ok: true,
      ackOnly: false,
      snapshot: Object.freeze({
        ok: false,
        mode: hasOwn(rec, 'mode') && typeof rec.mode === 'string' && VALID_MODES.has(rec.mode) ? rec.mode : null,
        reason: rec.reason,
        path: hasOwn(rec, 'path') ? rec.path : null,
        seed: undefined,
        local: null,
        blocked: blockedRes.value,
        dialogueConfig: null,
        seedCapabilities: null,
        migrations: EMPTY_ARRAY,
        worldId: null,
      }),
    };
  }

  if (allowAckOnly && !hasOwn(rec, 'mode')) {
    if (hasOwn(rec, 'revoked') && rec.revoked !== undefined && typeof rec.revoked !== 'boolean') {
      return fail(invalidReason);
    }
    return { ok: true, ackOnly: true, snapshot: null };
  }

  if (typeof rec.mode !== 'string' || !VALID_MODES.has(rec.mode)) {
    return fail('invalid_mode');
  }
  const seedRes = parseSeedSnapshot(rec.seed, invalidReason);
  if (!seedRes.ok) return seedRes;
  const localRes = parseLocalSnapshot(rec.local, invalidReason);
  if (!localRes.ok) return localRes;
  const dlgCfgRes = parseDialogueConfig(rec.dialogueConfig, invalidReason);
  if (!dlgCfgRes.ok) return dlgCfgRes;
  const seedCapRes = parseSeedCapabilities(rec.seedCapabilities, invalidReason);
  if (!seedCapRes.ok) return seedCapRes;
  const migRes = parseMigrations(rec.migrations, invalidReason);
  if (!migRes.ok) return migRes;

  let worldId = null;
  if (hasOwn(rec, 'worldId') && rec.worldId !== undefined && rec.worldId !== null) {
    if (!isNonEmptyTrimmed(rec.worldId, MAX_ID_LENGTH)) return fail(invalidReason);
    worldId = rec.worldId;
  } else if (localRes.value.room && localRes.value.room.worldId) {
    worldId = localRes.value.room.worldId;
  }

  return {
    ok: true,
    ackOnly: false,
    snapshot: Object.freeze({
      ok: true,
      mode: rec.mode,
      reason: null,
      path: null,
      seed: seedRes.value,
      local: localRes.value,
      blocked: blockedRes.value,
      dialogueConfig: dlgCfgRes.value,
      seedCapabilities: seedCapRes.value,
      migrations: migRes.value,
      worldId,
    }),
  };
}

function formatKeyLabel(key) {
  if (hasOwn(KEY_LABELS, key)) return KEY_LABELS[key];
  if (key.startsWith('room.feature.')) return `房间能力 ${key.slice('room.feature.'.length)}`;
  return key;
}

function formatReasonLabel(reason) {
  if (!reason) return '';
  if (hasOwn(REASON_LABELS, reason)) return REASON_LABELS[reason];
  return '条件未满足或策略拒绝';
}

function formatStatusText(entry) {
  if (!entry) return '不可用';
  if (entry.enabled === true) return '已启用';
  if (entry.reason === 'revoked') return '已撤销';
  if (entry.available === true) return '未启用';
  return '不可用';
}

function statusBadgeClass(entry) {
  if (!entry) return 'cc-badge';
  if (entry.enabled === true) return 'cc-badge cc-badge--success';
  if (entry.reason === 'revoked') return 'cc-badge cc-badge--crimson';
  if (entry.available === true) return 'cc-badge';
  return 'cc-badge cc-badge--ember';
}

function createCloseIcon(doc) {
  const make = (tag) => (typeof doc.createElementNS === 'function' ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag));
  const svg = make('svg');
  svg.setAttribute('class', 'crpg-close-cross');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const path = make('path');
  path.setAttribute('d', 'M4 4L12 12M12 4L4 12');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '2');
  path.setAttribute('stroke-linecap', 'round');
  svg.appendChild(path);
  return svg;
}

function isHostModalManager(value) {
  return Boolean(
    value &&
      typeof value === 'object' &&
      typeof value.open === 'function' &&
      typeof value.close === 'function' &&
      typeof value.isOpen === 'function'
  );
}

function isDomContainer(value) {
  return Boolean(value && typeof value === 'object' && typeof value.appendChild === 'function');
}

function setText(el, value) {
  const next = String(value === undefined || value === null ? '' : value);
  if (el.textContent !== next) {
    el.textContent = next;
  }
}

function setCheckboxState(input, checked, disabled) {
  const nextChecked = Boolean(checked);
  const nextDisabled = Boolean(disabled);
  if (input.checked !== nextChecked) input.checked = nextChecked;
  if (nextChecked) {
    if (!input.hasAttribute('checked')) input.setAttribute('checked', '');
  } else if (input.hasAttribute('checked')) {
    input.removeAttribute('checked');
  }
  const ariaChecked = nextChecked ? 'true' : 'false';
  if (input.getAttribute('aria-checked') !== ariaChecked) {
    input.setAttribute('aria-checked', ariaChecked);
  }
  if (input.disabled !== nextDisabled) input.disabled = nextDisabled;
  if (nextDisabled) {
    if (input.getAttribute('aria-disabled') !== 'true') input.setAttribute('aria-disabled', 'true');
  } else if (input.hasAttribute('aria-disabled')) {
    input.removeAttribute('aria-disabled');
  }
}

function setReasonAttr(el, reason) {
  if (typeof reason === 'string' && reason.length > 0 && reason.length <= MAX_REASON_LENGTH) {
    if (el.getAttribute('data-reason-code') !== reason) {
      el.setAttribute('data-reason-code', reason);
    }
  } else if (el.hasAttribute('data-reason-code')) {
    el.removeAttribute('data-reason-code');
  }
}

function createEmptyDraft() {
  return {
    seed: { residents: false, ecology: false, tactics: false, dormant: false },
    dialogue: {
      enabled: false,
      consent: false,
      provider: DEFAULT_PROVIDER,
      model: '',
      endpoint: '',
    },
  };
}

function freezeDraft(draft) {
  return Object.freeze({
    seed: Object.freeze({
      residents: Boolean(draft.seed.residents),
      ecology: Boolean(draft.seed.ecology),
      tactics: Boolean(draft.seed.tactics),
      dormant: Boolean(draft.seed.dormant),
    }),
    dialogue: Object.freeze({
      enabled: Boolean(draft.dialogue.enabled),
      consent: Boolean(draft.dialogue.consent),
      provider: String(draft.dialogue.provider),
      model: String(draft.dialogue.model),
      endpoint: String(draft.dialogue.endpoint),
    }),
  });
}

function makeErrorSnapshot(reason, prev) {
  return Object.freeze({
    ok: false,
    mode: prev ? prev.mode : null,
    reason,
    path: null,
    seed: prev ? prev.seed : undefined,
    local: prev ? prev.local : null,
    blocked: prev ? prev.blocked : EMPTY_ARRAY,
    dialogueConfig: prev ? prev.dialogueConfig : null,
    seedCapabilities: prev ? prev.seedCapabilities : null,
    migrations: prev ? prev.migrations : EMPTY_ARRAY,
    worldId: prev ? prev.worldId : null,
  });
}

function buildBlockedLookup(list) {
  const map = new Map();
  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    if (!map.has(item.key)) map.set(item.key, item.reason);
  }
  return map;
}

function mergeBlocked(serverBlocked, localBlocked) {
  if (!localBlocked.length) return serverBlocked;
  const out = [];
  const seen = new Set();
  const pushAll = (arr) => {
    for (let i = 0; i < arr.length; i += 1) {
      const item = arr[i];
      const token = `${item.key}\0${item.reason}`;
      if (!seen.has(token)) {
        seen.add(token);
        out.push(Object.freeze({ key: item.key, reason: item.reason }));
      }
    }
  };
  pushAll(serverBlocked);
  pushAll(localBlocked);
  out.sort((a, b) => compareCodePoint(a.key, b.key) || compareCodePoint(a.reason, b.reason));
  return Object.freeze(out);
}

/**
 * Creates a modal World Options & explicit local dialogue permission view.
 *
 * @param {object} deps
 * @param {() => object} deps.read Required synchronous reader returning the resolved launch policy snapshot.
 * @param {(requested: object) => object} deps.apply Required synchronous callback applying a normalized `requested` payload.
 * @param {(key: string) => object} deps.revoke Required synchronous callback revoking a local permission key (e.g. `'local.dialogue'`).
 * @param {(detail: Readonly<{ reason: string }>) => void} deps.close Required callback invoked when the user closes or cancels the view.
 * @param {Document} [deps.documentRef] Optional document reference (falls back to `globalThis.document` or `HeadlessDom`).
 * @param {ModalManager} [deps.modalManager] Optional shared `ModalManager` (borrowed; not disposed by this view).
 * @param {FocusManager} [deps.focusManager] Optional shared `FocusManager` when `modalManager` is not provided (borrowed).
 * @param {Element} [deps.portalParent] Optional portal parent when creating an owned `ModalManager`.
 * @param {Element | null} [deps.worldRoot] Optional world root marked `inert` while modal is open.
 * @param {object | null} [deps.inputRouter] Optional `InputContextStack` for an owned `ModalManager`.
 * @param {object | null} [deps.worldClock] Optional `WorldClock` for an owned `ModalManager`.
 * @param {string} [deps.modalId='world_options'] Optional modal identifier.
 * @param {string} [deps.owner='world_options_view'] Optional modal owner identifier.
 * @param {boolean} [deps.pauseWorld=true] Whether opening pauses the world when `worldClock` is bound.
 */
export function createWorldOptionsView(deps) {
  const checked = readShallowPlain(deps, DEPS_ALLOWED_KEYS, 'invalid_deps', 20);
  if (!checked.ok) {
    throw makeTypeError(checked.reason, 'deps must be a plain object with allowed own data properties');
  }
  const d = checked.value;

  for (const cbName of ['read', 'apply', 'revoke', 'close']) {
    if (typeof d[cbName] !== 'function') {
      throw makeTypeError('invalid_callbacks', `${cbName} must be a function`);
    }
  }
  if (d.documentRef !== undefined && (!d.documentRef || typeof d.documentRef.createElement !== 'function')) {
    throw makeTypeError('invalid_host', 'documentRef must provide createElement');
  }
  if (d.modalManager !== undefined && !isHostModalManager(d.modalManager)) {
    throw makeTypeError('invalid_host', 'modalManager must provide open, close, and isOpen');
  }
  if (d.focusManager !== undefined && !(d.focusManager instanceof FocusManager)) {
    throw makeTypeError('invalid_host', 'focusManager must be a FocusManager instance');
  }
  if (d.portalParent !== undefined && !isDomContainer(d.portalParent)) {
    throw makeTypeError('invalid_host', 'portalParent must be a DOM container');
  }
  if (d.worldRoot !== undefined && d.worldRoot !== null && !isDomContainer(d.worldRoot)) {
    throw makeTypeError('invalid_host', 'worldRoot must be a DOM element or null');
  }
  if (d.pauseWorld !== undefined && typeof d.pauseWorld !== 'boolean') {
    throw makeTypeError('invalid_options', 'pauseWorld must be a boolean');
  }

  let modalId = DEFAULT_MODAL_ID;
  if (d.modalId !== undefined) {
    if (!isNonEmptyTrimmed(d.modalId, 128) || !validateTextHygiene(d.modalId, 'modalId').ok) {
      throw makeTypeError('invalid_options', 'modalId must be a clean non-empty trimmed string');
    }
    modalId = d.modalId;
  }

  let owner = DEFAULT_OWNER;
  if (d.owner !== undefined) {
    if (!isNonEmptyTrimmed(d.owner, 128) || !validateTextHygiene(d.owner, 'owner').ok) {
      throw makeTypeError('invalid_options', 'owner must be a clean non-empty trimmed string');
    }
    owner = d.owner;
  }

  const readFn = d.read;
  const applyFn = d.apply;
  const revokeFn = d.revoke;
  const closeFn = d.close;
  const defaultPauseWorld = d.pauseWorld !== undefined ? d.pauseWorld : true;
  const doc = resolveDocument(d.documentRef || null);

  const ownsModalManager = d.modalManager === undefined;
  const modalManager = ownsModalManager
    ? new ModalManager({
        documentRef: doc,
        portalParent: d.portalParent,
        worldRoot: d.worldRoot || null,
        inputRouter: d.inputRouter || null,
        worldClock: d.worldClock || null,
        focusManager: d.focusManager || null,
      })
    : d.modalManager;

  let disposed = false;
  let openState = false;
  let busy = false;
  let suppressingCloseNotify = false;
  let snapshot = null;
  let draft = createEmptyDraft();
  let dirtySeed = false;
  let dirtyDialogue = false;
  let localBlocked = EMPTY_ARRAY;
  let statusBanner = { text: '', kind: 'info', reason: null };

  let dom = null;
  const domCleanups = [];
  const mountedEntries = new Map();

  function listen(el, type, fn) {
    el.addEventListener(type, fn);
    domCleanups.push(() => {
      el.removeEventListener(type, fn);
    });
  }

  function makeEl(tag, className, text) {
    const el = doc.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }

  function ensureDom() {
    if (dom) return dom;

    const backdrop = makeEl('div', 'cc-modal-backdrop');
    backdrop.setAttribute('data-world-options-root', '1');

    const shell = makeEl('div', 'cc-modal-shell');
    shell.setAttribute('data-world-options-shell', '1');
    shell.setAttribute('aria-labelledby', `${modalId}-title`);
    backdrop.appendChild(shell);

    const header = makeEl('header', 'cc-panel__header');
    const titleWrap = makeEl('div');
    const title = makeEl('h2', 'cc-panel__title', '世界选项');
    title.id = `${modalId}-title`;
    const metaRow = makeEl('div');
    metaRow.style.display = 'flex';
    metaRow.style.flexWrap = 'wrap';
    metaRow.style.alignItems = 'center';
    metaRow.style.gap = '6px';
    metaRow.style.marginTop = '4px';
    const modeBadge = makeEl('span', 'cc-badge cc-badge--ember');
    modeBadge.setAttribute('data-world-options-mode', '');
    const worldIdBadge = makeEl('span', 'cc-badge');
    worldIdBadge.setAttribute('data-world-options-world-id', '1');
    worldIdBadge.hidden = true;
    metaRow.appendChild(modeBadge);
    metaRow.appendChild(worldIdBadge);
    titleWrap.appendChild(title);
    titleWrap.appendChild(metaRow);

    const closeBtn = makeEl('button', 'crpg-close-medallion');
    closeBtn.setAttribute('type', 'button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('data-world-options-action', 'close');
    closeBtn.setAttribute('aria-label', '关闭');
    closeBtn.setAttribute('title', '关闭');
    closeBtn.appendChild(createCloseIcon(doc));

    header.appendChild(titleWrap);
    header.appendChild(closeBtn);
    shell.appendChild(header);

    const body = makeEl('div', 'cc-panel__body');
    const sections = makeEl('div', 'v14-settings-sections');
    body.appendChild(sections);

    const statusEl = makeEl('div', 'v14-dh-status-plaque');
    statusEl.setAttribute('data-world-options-status', '1');
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    statusEl.hidden = true;
    sections.appendChild(statusEl);

    // Section 1: Seed (new-world saveable options)
    const seedSec = makeEl('section', 'v14-settings-sec');
    seedSec.setAttribute('data-world-options-section', 'seed');
    seedSec.setAttribute('aria-label', '影响新世界');
    const seedHead = makeEl('div', 'v14-sec-head');
    seedHead.appendChild(makeEl('span', 'v14-sec-title', '影响新世界'));
    const seedScopeBadge = makeEl('span', 'cc-badge');
    seedScopeBadge.setAttribute('data-world-options-scope', 'seed');
    seedHead.appendChild(seedScopeBadge);
    seedSec.appendChild(seedHead);

    const seedHint = makeEl('p', 'cc-field__label');
    seedHint.setAttribute('data-world-options-seed-hint', '1');
    seedHint.style.margin = '0';
    seedSec.appendChild(seedHint);

    const seedList = makeEl('ul', 'cc-kv-list');
    const seedControls = Object.create(null);
    for (let i = 0; i < SEED_FLAGS.length; i += 1) {
      const def = SEED_FLAGS[i];
      const row = makeEl('li', 'cc-kv-row');
      row.setAttribute('data-seed-row', def.key);
      const labelEl = makeEl('label', 'cc-checkbox-row');
      const input = makeEl('input');
      input.setAttribute('type', 'checkbox');
      input.type = 'checkbox';
      input.setAttribute('data-seed-option', def.key);
      input.setAttribute('aria-label', def.label);
      const span = makeEl('span', null, def.label);
      labelEl.appendChild(input);
      labelEl.appendChild(span);

      const badge = makeEl('span', 'cc-badge');
      badge.setAttribute('data-seed-status', def.key);
      row.appendChild(labelEl);
      row.appendChild(badge);
      seedList.appendChild(row);
      seedControls[def.key] = { row, input, badge };

      listen(input, 'change', () => {
        if (disposed || busy || input.disabled) return;
        if (!snapshot || !snapshot.ok || snapshot.mode !== 'new') return;
        draft.seed[def.key] = Boolean(input.checked);
        dirtySeed = true;
        setCheckboxState(input, draft.seed[def.key], false);
      });
    }
    seedSec.appendChild(seedList);

    // Growth read-only sub-items & dependencies
    const growthSub = makeEl('div');
    growthSub.setAttribute('data-world-options-subsection', 'growth');
    growthSub.style.display = 'flex';
    growthSub.style.flexDirection = 'column';
    growthSub.style.gap = '6px';
    const growthTitle = makeEl('span', 'cc-field__label', '成长子项（当前状态与依赖，首批只读）');
    growthSub.appendChild(growthTitle);
    const growthList = makeEl('ul', 'cc-kv-list');
    const growthRows = Object.create(null);
    for (let i = 0; i < GROWTH_FLAGS.length; i += 1) {
      const def = GROWTH_FLAGS[i];
      const row = makeEl('li', 'cc-kv-row');
      row.setAttribute('data-growth-option', def.key);
      const left = makeEl('div');
      left.style.display = 'flex';
      left.style.flexDirection = 'column';
      const nameEl = makeEl('span', 'cc-kv-row__key', def.label);
      const depEl = makeEl('small', 'cc-field__label', def.defaultDeps);
      left.appendChild(nameEl);
      left.appendChild(depEl);
      const badge = makeEl('span', 'cc-badge');
      badge.setAttribute('data-growth-status', def.key);
      row.appendChild(left);
      row.appendChild(badge);
      growthList.appendChild(row);
      growthRows[def.key] = { row, depEl, badge };
    }
    growthSub.appendChild(growthList);
    seedSec.appendChild(growthSub);

    // Migration status (restore mode only)
    const migrationSub = makeEl('div');
    migrationSub.setAttribute('data-world-options-subsection', 'migration');
    migrationSub.hidden = true;
    const migrationNote = makeEl('p', 'cc-field__label');
    migrationNote.setAttribute('data-world-options-migration-note', '1');
    migrationNote.style.margin = '4px 0 0 0';
    migrationSub.appendChild(migrationNote);
    seedSec.appendChild(migrationSub);

    sections.appendChild(seedSec);

    // Section 2: Local (ephemeral per-session options & dialogue permission)
    const localSec = makeEl('section', 'v14-settings-sec');
    localSec.setAttribute('data-world-options-section', 'local');
    localSec.setAttribute('aria-label', '仅本次会话');
    const localHead = makeEl('div', 'v14-sec-head');
    localHead.appendChild(makeEl('span', 'v14-sec-title', '仅本次会话'));
    const localScopeBadge = makeEl('span', 'cc-badge', '仅本次有效，不写入存档');
    localScopeBadge.setAttribute('data-world-options-scope', 'local');
    localHead.appendChild(localScopeBadge);
    localSec.appendChild(localHead);

    const localHint = makeEl(
      'p',
      'cc-field__label',
      '本机许可与运行期选项仅在当前会话生效，模型地址、服务与许可均不写入存档。默认不发起任何网络请求，也不扫描本机模型。'
    );
    localHint.style.margin = '0';
    localSec.appendChild(localHint);

    // 2a. Local dialogue permission
    const dlgSub = makeEl('div', 'cc-panel');
    dlgSub.setAttribute('data-world-options-subsection', 'dialogue');
    dlgSub.style.padding = '12px';
    dlgSub.style.gap = '8px';

    const dlgHead = makeEl('div', 'v14-sec-head');
    dlgHead.appendChild(makeEl('span', 'v14-sec-title', '本机对话许可'));
    const dlgStatusBadge = makeEl('span', 'cc-badge');
    dlgStatusBadge.setAttribute('data-dialogue-status', '');
    dlgHead.appendChild(dlgStatusBadge);
    dlgSub.appendChild(dlgHead);

    const dlgReasonNote = makeEl('p', 'cc-field__label');
    dlgReasonNote.setAttribute('data-dialogue-reason-note', '1');
    dlgReasonNote.style.margin = '0';
    dlgReasonNote.hidden = true;
    dlgSub.appendChild(dlgReasonNote);

    const dlgEnabledLabel = makeEl('label', 'cc-checkbox-row');
    const dlgEnabledInput = makeEl('input');
    dlgEnabledInput.setAttribute('type', 'checkbox');
    dlgEnabledInput.type = 'checkbox';
    dlgEnabledInput.setAttribute('data-local-dialogue-field', 'enabled');
    dlgEnabledInput.setAttribute('aria-label', '启用本机对话润色');
    dlgEnabledLabel.appendChild(dlgEnabledInput);
    dlgEnabledLabel.appendChild(makeEl('span', null, '启用本机对话润色'));
    dlgSub.appendChild(dlgEnabledLabel);

    const dlgConsentLabel = makeEl('label', 'cc-checkbox-row');
    const dlgConsentInput = makeEl('input');
    dlgConsentInput.setAttribute('type', 'checkbox');
    dlgConsentInput.type = 'checkbox';
    dlgConsentInput.setAttribute('data-local-dialogue-field', 'consent');
    dlgConsentInput.setAttribute('aria-label', '明确同意本机对话许可');
    dlgConsentLabel.appendChild(dlgConsentInput);
    dlgConsentLabel.appendChild(makeEl('span', null, CONSENT_CHECKBOX_TEXT));
    dlgSub.appendChild(dlgConsentLabel);

    const consentHint = makeEl('p', 'cc-field__label', CONSENT_REQUIRED_HINT);
    consentHint.setAttribute('data-world-options-consent-hint', '1');
    consentHint.style.margin = '0';
    consentHint.hidden = true;
    dlgSub.appendChild(consentHint);

    // Provider select
    const providerField = makeEl('label', 'cc-field');
    providerField.appendChild(makeEl('span', 'cc-field__label', '本机模型提供方'));
    const providerSelect = makeEl('select', 'cc-select');
    providerSelect.setAttribute('data-local-dialogue-field', 'provider');
    providerSelect.setAttribute('aria-label', '本机模型提供方');
    const providerOptions = Object.create(null);
    for (let i = 0; i < DIALOGUE_PROVIDERS.length; i += 1) {
      const pDef = DIALOGUE_PROVIDERS[i];
      const opt = makeEl('option');
      opt.value = pDef.id;
      opt.setAttribute('value', pDef.id);
      opt.setAttribute('data-provider-option', pDef.id);
      providerSelect.appendChild(opt);
      providerOptions[pDef.id] = opt;
    }
    providerField.appendChild(providerSelect);
    const providerHint = makeEl(
      'small',
      'cc-field__label',
      '当前仅启用 Ollama 接口。llama.cpp 与 MLX 缺少已验证解析器，暂不可用。'
    );
    providerHint.setAttribute('data-dialogue-provider-hint', '1');
    providerField.appendChild(providerHint);
    dlgSub.appendChild(providerField);

    // Model input
    const modelField = makeEl('label', 'cc-field');
    modelField.appendChild(makeEl('span', 'cc-field__label', '已安装模型名'));
    const modelInput = makeEl('input', 'cc-input');
    modelInput.setAttribute('type', 'text');
    modelInput.type = 'text';
    modelInput.setAttribute('data-local-dialogue-field', 'model');
    modelInput.setAttribute('aria-label', '已安装模型名');
    modelInput.setAttribute('placeholder', `例如 ${DEFAULT_MODEL_EXAMPLE}`);
    modelInput.setAttribute('autocomplete', 'off');
    modelInput.setAttribute('spellcheck', 'false');
    modelInput.setAttribute('maxlength', String(MAX_MODEL_LENGTH));
    modelInput.value = '';
    modelField.appendChild(modelInput);
    modelField.appendChild(
      makeEl('small', 'cc-field__label', '请填写本机已安装的模型名称，界面不会自动探测或下载模型。')
    );
    dlgSub.appendChild(modelField);

    // Endpoint input
    const endpointField = makeEl('label', 'cc-field');
    endpointField.appendChild(makeEl('span', 'cc-field__label', '本机回环接口地址'));
    const endpointInput = makeEl('input', 'cc-input');
    endpointInput.setAttribute('type', 'text');
    endpointInput.type = 'text';
    endpointInput.setAttribute('data-local-dialogue-field', 'endpoint');
    endpointInput.setAttribute('aria-label', '本机回环接口地址');
    endpointInput.setAttribute('placeholder', DEFAULT_ENDPOINT_EXAMPLE);
    endpointInput.setAttribute('autocomplete', 'off');
    endpointInput.setAttribute('spellcheck', 'false');
    endpointInput.setAttribute('maxlength', String(MAX_ENDPOINT_LENGTH));
    endpointInput.value = '';
    endpointField.appendChild(endpointInput);
    const endpointHint = makeEl(
      'small',
      'cc-field__label',
      '仅接受 127.0.0.1 或 [::1] 显式端口及 /api/generate 路径。不接受域名别名（如 localhost）、查询参数或重定向。'
    );
    endpointHint.setAttribute('data-dialogue-endpoint-hint', '1');
    endpointField.appendChild(endpointHint);
    dlgSub.appendChild(endpointField);

    const revokeRow = makeEl('div');
    revokeRow.style.display = 'flex';
    revokeRow.style.justifyContent = 'flex-start';
    revokeRow.style.marginTop = '4px';
    const revokeBtn = makeEl('button', 'cc-btn cc-btn--crimson', '撤销本机对话许可');
    revokeBtn.setAttribute('type', 'button');
    revokeBtn.type = 'button';
    revokeBtn.setAttribute('data-world-options-action', 'revoke-dialogue');
    revokeRow.appendChild(revokeBtn);
    dlgSub.appendChild(revokeRow);

    localSec.appendChild(dlgSub);

    // 2b. Read-only capability status list
    const capSub = makeEl('div');
    capSub.setAttribute('data-world-options-subsection', 'capabilities');
    capSub.style.display = 'flex';
    capSub.style.flexDirection = 'column';
    capSub.style.gap = '6px';
    capSub.appendChild(makeEl('span', 'cc-field__label', '其余本机与运行期状态（当前状态与依赖）'));
    const capList = makeEl('ul', 'cc-kv-list');
    capSub.appendChild(capList);

    const capDefs = [
      { key: 'local.trace', label: '因果追踪日志', deps: '依赖世界系统启用' },
      { key: 'local.multiplayer', label: '多人联机', deps: '实验项默认关闭，须主动进入房间' },
      { key: 'local.roomResidents', label: '房间居民互动', deps: '依赖房间准入、握手协商与房主居民服务' },
      { key: 'local.surfaceFrame', label: '表面帧渲染', deps: '依赖世界系统启用；访客模式不可用' },
      { key: 'local.plants.hybrid', label: '混合植物叶簇', deps: '依赖混合叶簇渲染能力' },
      { key: 'local.plants.development', label: '植物生长发育', deps: '依赖本地存储支持；房间内需房主协商' },
      { key: 'local.plants.forage', label: '野生植物觅食', deps: '仅单机或房主可用，访客不可用' },
      { key: 'local.worker', label: '区块流送工作线程', deps: '依赖可用工作线程、非无头与非软件渲染及微植被证据' },
      { key: 'local.avatarExpressions', label: '第三人称面部表情', deps: '依赖已绑定面部表情能力' },
    ];
    const capRows = Object.create(null);
    for (let i = 0; i < capDefs.length; i += 1) {
      const def = capDefs[i];
      const row = makeEl('li', 'cc-kv-row');
      row.setAttribute('data-local-status', def.key);
      const left = makeEl('div');
      left.style.display = 'flex';
      left.style.flexDirection = 'column';
      left.appendChild(makeEl('span', 'cc-kv-row__key', def.label));
      const detail = makeEl('small', 'cc-field__label', def.deps);
      left.appendChild(detail);
      const badge = makeEl('span', 'cc-badge');
      badge.setAttribute('data-local-status-badge', def.key);
      row.appendChild(left);
      row.appendChild(badge);
      capList.appendChild(row);
      capRows[def.key] = { row, detail, badge, baseDeps: def.deps };
    }
    const roomSummaryEl = makeEl('p', 'cc-field__label');
    roomSummaryEl.setAttribute('data-world-options-room-summary', '1');
    roomSummaryEl.style.margin = '4px 0 0 0';
    roomSummaryEl.hidden = true;
    capSub.appendChild(roomSummaryEl);
    localSec.appendChild(capSub);

    sections.appendChild(localSec);

    // Section 3: Blocked (unsatisfied conditions)
    const blockedSec = makeEl('section', 'v14-settings-sec');
    blockedSec.setAttribute('data-world-options-section', 'blocked');
    blockedSec.setAttribute('aria-label', '未满足条件');
    const blockedHead = makeEl('div', 'v14-sec-head');
    blockedHead.appendChild(makeEl('span', 'v14-sec-title', '未满足条件'));
    const blockedCountBadge = makeEl('span', 'cc-badge', '0 项');
    blockedCountBadge.setAttribute('data-blocked-count', '0');
    blockedHead.appendChild(blockedCountBadge);
    blockedSec.appendChild(blockedHead);

    const blockedEmpty = makeEl('p', 'cc-field__label', '当前无未满足条件。');
    blockedEmpty.setAttribute('data-world-options-blocked-empty', '1');
    blockedEmpty.style.margin = '0';
    blockedSec.appendChild(blockedEmpty);

    const blockedList = makeEl('ul', 'cc-kv-list');
    blockedList.setAttribute('data-world-options-blocked-list', '1');
    blockedList.hidden = true;
    blockedSec.appendChild(blockedList);

    sections.appendChild(blockedSec);
    shell.appendChild(body);

    // Footer
    const footer = makeEl('footer', 'cc-panel__footer');
    const cancelBtn = makeEl('button', 'cc-btn cc-btn--ghost', '取消');
    cancelBtn.setAttribute('type', 'button');
    cancelBtn.type = 'button';
    cancelBtn.setAttribute('data-world-options-action', 'cancel');

    const applyBtn = makeEl('button', 'cc-btn cc-btn--primary', '应用');
    applyBtn.setAttribute('type', 'button');
    applyBtn.type = 'button';
    applyBtn.setAttribute('data-world-options-action', 'apply');

    footer.appendChild(cancelBtn);
    footer.appendChild(applyBtn);
    shell.appendChild(footer);

    // Dialogue input listeners
    listen(dlgEnabledInput, 'change', () => {
      if (disposed || busy || dlgEnabledInput.disabled) return;
      draft.dialogue.enabled = Boolean(dlgEnabledInput.checked);
      dirtyDialogue = true;
      localBlocked = EMPTY_ARRAY;
      renderDialogueSection();
      renderBlockedSection();
    });

    listen(dlgConsentInput, 'change', () => {
      if (disposed || busy || dlgConsentInput.disabled) return;
      draft.dialogue.consent = Boolean(dlgConsentInput.checked);
      dirtyDialogue = true;
      if (draft.dialogue.consent) {
        localBlocked = EMPTY_ARRAY;
      }
      renderDialogueSection();
      renderBlockedSection();
    });

    listen(providerSelect, 'change', () => {
      if (disposed || busy || providerSelect.disabled) return;
      const val = typeof providerSelect.value === 'string' ? providerSelect.value.trim().toLowerCase() : '';
      draft.dialogue.provider = val || DEFAULT_PROVIDER;
      dirtyDialogue = true;
      renderDialogueSection();
    });

    const onModelEdit = () => {
      if (disposed || busy || modelInput.disabled) return;
      draft.dialogue.model = typeof modelInput.value === 'string' ? modelInput.value : '';
      dirtyDialogue = true;
      updateRevokeButton();
    };
    listen(modelInput, 'input', onModelEdit);
    listen(modelInput, 'change', onModelEdit);

    const onEndpointEdit = () => {
      if (disposed || busy || endpointInput.disabled) return;
      draft.dialogue.endpoint = typeof endpointInput.value === 'string' ? endpointInput.value : '';
      dirtyDialogue = true;
      updateRevokeButton();
    };
    listen(endpointInput, 'input', onEndpointEdit);
    listen(endpointInput, 'change', onEndpointEdit);

    // Action button listeners
    listen(closeBtn, 'click', () => {
      if (disposed || busy) return;
      closeInternal('cancelled');
    });
    listen(cancelBtn, 'click', () => {
      if (disposed || busy) return;
      cancelInternal();
    });
    listen(applyBtn, 'click', () => {
      if (disposed || busy) return;
      applyInternal();
    });
    listen(revokeBtn, 'click', () => {
      if (disposed || busy || revokeBtn.disabled) return;
      revokeInternal('local.dialogue');
    });

    // Backdrop click cancels
    listen(backdrop, 'click', (evt) => {
      if (disposed || busy || !openState) return;
      if (evt && evt.target === backdrop) {
        cancelInternal();
      }
    });

    // Container-scoped keyboard handling (zero global document/window listeners)
    listen(backdrop, 'keydown', (evt) => {
      if (disposed || busy || !openState || !evt) return;
      if (evt.isComposing === true || evt.keyCode === 229) return;
      if (evt.key === 'Escape' || evt.key === 'Esc') {
        if (typeof evt.preventDefault === 'function') evt.preventDefault();
        if (typeof evt.stopPropagation === 'function') evt.stopPropagation();
        closeInternal('escape');
        return;
      }
      if (evt.key === 'Enter' && (evt.target === modelInput || evt.target === endpointInput)) {
        if (typeof evt.preventDefault === 'function') evt.preventDefault();
        if (typeof evt.stopPropagation === 'function') evt.stopPropagation();
        applyInternal();
      }
    });

    dom = {
      backdrop,
      shell,
      modeBadge,
      worldIdBadge,
      closeBtn,
      statusEl,
      seedScopeBadge,
      seedHint,
      seedControls,
      growthRows,
      migrationSub,
      migrationNote,
      dlgStatusBadge,
      dlgReasonNote,
      dlgEnabledInput,
      dlgConsentInput,
      consentHint,
      providerSelect,
      providerOptions,
      providerHint,
      modelInput,
      endpointInput,
      endpointHint,
      revokeBtn,
      capRows,
      roomSummaryEl,
      blockedCountBadge,
      blockedEmpty,
      blockedList,
      cancelBtn,
      applyBtn,
    };
    return dom;
  }

  function syncDraftFromSnapshot(snap, options = {}) {
    const { preserveCredentials = false, clearCredentials = false } = options;
    if (!snap || !snap.ok) {
      if (clearCredentials) {
        draft = createEmptyDraft();
      }
      return;
    }
    const seedSrc = snap.seed || DEFAULT_SEED_FLAGS;
    draft.seed.residents = Boolean(seedSrc.residents);
    draft.seed.ecology = Boolean(seedSrc.ecology);
    draft.seed.tactics = Boolean(seedSrc.tactics);
    draft.seed.dormant = Boolean(seedSrc.dormant);

    const dlg = snap.local.dialogue;
    const cfg = snap.dialogueConfig;
    const isRevoked = dlg.revoked === true;
    const forceOff = isRevoked || snap.mode === 'room' || dlg.reason === 'dialogue_explicitly_disabled';

    draft.dialogue.enabled = forceOff ? false : Boolean(dlg.enabled);
    draft.dialogue.consent = forceOff ? false : Boolean(dlg.consented);

    if (clearCredentials || isRevoked) {
      draft.dialogue.provider = DEFAULT_PROVIDER;
      draft.dialogue.model = '';
      draft.dialogue.endpoint = '';
    } else if (!preserveCredentials) {
      draft.dialogue.provider = (cfg && cfg.provider) || dlg.provider || DEFAULT_PROVIDER;
      draft.dialogue.model = cfg ? cfg.model : '';
      draft.dialogue.endpoint = cfg ? cfg.endpoint : '';
    }

    dirtySeed = false;
    dirtyDialogue = false;
  }

  function isDialogueLockedOff(snap) {
    if (!snap || !snap.ok) return true;
    if (snap.mode === 'room') return true;
    const dlg = snap.local.dialogue;
    if (dlg.reason === 'dialogue_explicitly_disabled') return true;
    if (snap.dialogueConfig && snap.dialogueConfig.explicitlyDisabled === true) return true;
    if (dlg.available !== true && dlg.enabled !== true) return true;
    return false;
  }

  function updateRevokeButton() {
    if (!dom) return;
    const dlg = snapshot && snapshot.ok ? snapshot.local.dialogue : null;
    const hasGrantOrInput = Boolean(
      (dlg && (dlg.enabled || dlg.consented || dlg.modelConfigured)) ||
        draft.dialogue.enabled ||
        draft.dialogue.consent ||
        draft.dialogue.model.length > 0 ||
        draft.dialogue.endpoint.length > 0
    );
    const disabled = disposed || !hasGrantOrInput;
    if (dom.revokeBtn.disabled !== disabled) dom.revokeBtn.disabled = disabled;
    if (disabled) {
      dom.revokeBtn.setAttribute('aria-disabled', 'true');
    } else {
      dom.revokeBtn.removeAttribute('aria-disabled');
    }
  }

  function renderStatusBanner() {
    if (!dom) return;
    if (!statusBanner.text) {
      dom.statusEl.hidden = true;
      setText(dom.statusEl, '');
      setReasonAttr(dom.statusEl, null);
      return;
    }
    dom.statusEl.hidden = false;
    const role = statusBanner.kind === 'error' || statusBanner.kind === 'warn' ? 'alert' : 'status';
    if (dom.statusEl.getAttribute('role') !== role) dom.statusEl.setAttribute('role', role);
    dom.statusEl.setAttribute('data-status-kind', statusBanner.kind);
    setReasonAttr(dom.statusEl, statusBanner.reason);
    setText(dom.statusEl, statusBanner.text);
  }

  function renderDialogueSection() {
    if (!dom) return;
    const snap = snapshot && snapshot.ok ? snapshot : null;
    const dlg = snap
      ? snap.local.dialogue
      : {
          enabled: false,
          available: false,
          consented: false,
          revoked: false,
          provider: null,
          modelConfigured: false,
          reason: snapshot && snapshot.reason ? snapshot.reason : 'capability_unavailable',
        };
    const cfg = snap ? snap.dialogueConfig : null;
    const lockedOff = isDialogueLockedOff(snap);

    const statusText = formatStatusText(dlg);
    const statusKey = dlg.enabled ? 'enabled' : dlg.revoked ? 'revoked' : dlg.available ? 'disabled' : 'unavailable';
    dom.dlgStatusBadge.className = statusBadgeClass(dlg);
    dom.dlgStatusBadge.setAttribute('data-dialogue-status', statusKey);
    setReasonAttr(dom.dlgStatusBadge, dlg.reason);
    setText(dom.dlgStatusBadge, statusText);

    if (snap && snap.mode === 'room') {
      dom.dlgReasonNote.hidden = false;
      setReasonAttr(dom.dlgReasonNote, 'disabled_while_online');
      setText(dom.dlgReasonNote, '联机房间中已禁用本机对话，仅在单机或读取存档时可配置。');
    } else if (dlg.reason && dlg.reason !== 'not_enabled' && !dlg.enabled) {
      dom.dlgReasonNote.hidden = false;
      setReasonAttr(dom.dlgReasonNote, dlg.reason);
      setText(dom.dlgReasonNote, formatReasonLabel(dlg.reason));
    } else if (dlg.enabled && dlg.provider) {
      dom.dlgReasonNote.hidden = false;
      setReasonAttr(dom.dlgReasonNote, null);
      setText(dom.dlgReasonNote, `当前已通过 ${dlg.provider} 启用，仅用于下一次台词润色候选。`);
    } else {
      dom.dlgReasonNote.hidden = true;
      setReasonAttr(dom.dlgReasonNote, null);
      setText(dom.dlgReasonNote, '');
    }

    setCheckboxState(dom.dlgEnabledInput, draft.dialogue.enabled, lockedOff);
    setCheckboxState(dom.dlgConsentInput, draft.dialogue.consent, lockedOff);

    dom.consentHint.hidden = !(draft.dialogue.enabled && !draft.dialogue.consent && !lockedOff);

    const allowedProviders = cfg && cfg.providers ? new Set(cfg.providers) : null;
    for (let i = 0; i < DIALOGUE_PROVIDERS.length; i += 1) {
      const pDef = DIALOGUE_PROVIDERS[i];
      const opt = dom.providerOptions[pDef.id];
      const supported = allowedProviders ? allowedProviders.has(pDef.id) : pDef.defaultEnabled;
      opt.disabled = !supported;
      if (!supported) {
        opt.setAttribute('disabled', '');
        setReasonAttr(opt, 'provider_parser_unavailable');
        setText(opt, `${pDef.label}（暂不可用，缺少解析器）`);
      } else {
        opt.removeAttribute('disabled');
        setReasonAttr(opt, null);
        setText(opt, `${pDef.label}（已支持）`);
      }
      opt.selected = draft.dialogue.provider === pDef.id;
    }
    if (dom.providerSelect.value !== draft.dialogue.provider) {
      dom.providerSelect.value = draft.dialogue.provider;
    }
    dom.providerSelect.disabled = lockedOff;

    const currentSupported = allowedProviders
      ? allowedProviders.has(draft.dialogue.provider)
      : draft.dialogue.provider === DEFAULT_PROVIDER;
    if (!currentSupported) {
      setReasonAttr(dom.providerHint, 'provider_parser_unavailable');
      setText(dom.providerHint, `${draft.dialogue.provider} 缺少已验证解析器，应用时将被策略拒绝。当前仅支持 Ollama。`);
    } else {
      setReasonAttr(dom.providerHint, null);
      setText(dom.providerHint, '当前仅启用 Ollama 接口。llama.cpp 与 MLX 缺少已验证解析器，暂不可用。');
    }

    if (dom.modelInput.value !== draft.dialogue.model) {
      dom.modelInput.value = draft.dialogue.model;
    }
    dom.modelInput.disabled = lockedOff;

    const placeholder = cfg && cfg.defaultEndpoint ? cfg.defaultEndpoint : DEFAULT_ENDPOINT_EXAMPLE;
    if (dom.endpointInput.getAttribute('placeholder') !== placeholder) {
      dom.endpointInput.setAttribute('placeholder', placeholder);
    }
    if (dom.endpointInput.value !== draft.dialogue.endpoint) {
      dom.endpointInput.value = draft.dialogue.endpoint;
    }
    dom.endpointInput.disabled = lockedOff;

    updateRevokeButton();
  }

  function renderBlockedSection() {
    if (!dom) return;
    const serverBlocked = snapshot ? snapshot.blocked : EMPTY_ARRAY;
    const combined = mergeBlocked(serverBlocked, localBlocked);
    const count = combined.length;
    dom.blockedCountBadge.setAttribute('data-blocked-count', String(count));
    dom.blockedCountBadge.className = count > 0 ? 'cc-badge cc-badge--crimson' : 'cc-badge';
    setText(dom.blockedCountBadge, `${count} 项`);

    if (count === 0) {
      dom.blockedEmpty.hidden = false;
      dom.blockedList.hidden = true;
      dom.blockedList.replaceChildren();
      return;
    }

    dom.blockedEmpty.hidden = true;
    dom.blockedList.hidden = false;
    const nodes = new Array(count);
    for (let i = 0; i < count; i += 1) {
      const item = combined[i];
      const li = makeEl('li', 'cc-kv-row');
      li.setAttribute('data-blocked-key', item.key);
      li.setAttribute('data-reason-code', item.reason);
      li.setAttribute('title', `${item.key}: ${item.reason}`);
      li.appendChild(makeEl('span', 'cc-kv-row__key', formatKeyLabel(item.key)));
      const reasonEl = makeEl('span', 'cc-badge cc-badge--crimson', formatReasonLabel(item.reason));
      reasonEl.setAttribute('data-reason-code', item.reason);
      li.appendChild(reasonEl);
      nodes[i] = li;
    }
    dom.blockedList.replaceChildren(...nodes);
  }

  function renderAll() {
    if (!dom) return;
    const snap = snapshot && snapshot.ok ? snapshot : null;
    const mode = snap ? snap.mode : snapshot && snapshot.mode ? snapshot.mode : 'new';
    const isNew = Boolean(snap && snap.mode === 'new');
    const blockedLookup = buildBlockedLookup(snapshot ? snapshot.blocked : EMPTY_ARRAY);

    dom.modeBadge.setAttribute('data-world-options-mode', mode);
    setText(dom.modeBadge, hasOwn(MODE_LABELS, mode) ? MODE_LABELS[mode] : '未知模式');

    if (snap && snap.worldId) {
      dom.worldIdBadge.hidden = false;
      setText(dom.worldIdBadge, `世界 ${snap.worldId}`);
    } else {
      dom.worldIdBadge.hidden = true;
      setText(dom.worldIdBadge, '');
    }

    renderStatusBanner();

    // Seed section
    setText(dom.seedScopeBadge, SEED_SCOPE_BADGES[mode] || SEED_SCOPE_BADGES.new);
    setText(dom.seedHint, SEED_SCOPE_HINTS[mode] || SEED_SCOPE_HINTS.new);

    const seedCaps = snap ? snap.seedCapabilities : null;
    for (let i = 0; i < SEED_FLAGS.length; i += 1) {
      const def = SEED_FLAGS[i];
      const ctrl = dom.seedControls[def.key];
      const capExplicitFalse = Boolean(seedCaps && seedCaps[def.key] === false);
      const blockedReason = blockedLookup.get(`seed.${def.key}`) || null;
      const disabled = !snap || !isNew || capExplicitFalse;
      const effectiveOn = Boolean(snap && snap.seed && snap.seed[def.key] === true);
      const unconfigured = Boolean(snap && snap.seed === undefined);

      setCheckboxState(ctrl.input, draft.seed[def.key], disabled);

      let badgeText;
      let badgeCls = 'cc-badge';
      if (!snap) {
        badgeText = '不可用';
        badgeCls = 'cc-badge cc-badge--ember';
      } else if (capExplicitFalse || blockedReason) {
        badgeText = effectiveOn ? '已开启' : '受限';
        badgeCls = 'cc-badge cc-badge--ember';
      } else if (effectiveOn) {
        badgeText = '已开启';
        badgeCls = 'cc-badge cc-badge--success';
      } else if (unconfigured) {
        badgeText = '未配置';
      } else {
        badgeText = '未开启';
      }
      ctrl.badge.className = badgeCls;
      setReasonAttr(ctrl.badge, blockedReason || (capExplicitFalse ? 'capability_unavailable' : null));
      setText(ctrl.badge, badgeText);
    }

    // Growth status rows
    for (let i = 0; i < GROWTH_FLAGS.length; i += 1) {
      const def = GROWTH_FLAGS[i];
      const row = dom.growthRows[def.key];
      const entry = snap ? snap.local.growth[def.key] : null;
      const reqs = entry && entry.requires.length > 0
        ? `依赖 ${entry.requires.map(formatKeyLabel).join('、')}`
        : def.defaultDeps;
      const reasonSuffix = entry && !entry.enabled && entry.reason && entry.reason !== 'not_enabled'
        ? ` | ${formatReasonLabel(entry.reason)}`
        : '';
      const crossSuffix = def.key === 'evolution' && entry && entry.crossSpeciesReady === true
        ? ' | 跨族就绪'
        : '';
      setText(row.depEl, `${reqs}${reasonSuffix}${crossSuffix}`);
      row.badge.className = statusBadgeClass(entry);
      setReasonAttr(row.row, entry ? entry.reason : 'capability_unavailable');
      setText(row.badge, formatStatusText(entry));
    }

    // Migration status (restore mode)
    if (snap && snap.mode === 'restore') {
      dom.migrationSub.hidden = false;
      if (snap.local.migration) {
        const m = snap.local.migration;
        const mState = m.applied ? '已应用' : m.partial ? '部分应用' : '未应用';
        setText(dom.migrationNote, `旧档迁移映射 ${m.mappingId}：${mState}。`);
      } else {
        const verified = snap.migrations.filter((m) => m.verified === true);
        if (verified.length > 0) {
          setText(
            dom.migrationNote,
            `检测到 ${verified.length} 个已验证旧档迁移映射（${verified.map((m) => m.label).join('、')}），需通过显式确认接口执行迁移。`
          );
        } else {
          setText(dom.migrationNote, '当前无已验证旧档迁移映射，保持原配置只读。');
        }
      }
    } else {
      dom.migrationSub.hidden = true;
      setText(dom.migrationNote, '');
    }

    // Local dialogue section
    renderDialogueSection();

    // Local read-only capabilities
    const localEntries = snap
      ? {
          'local.trace': snap.local.trace,
          'local.multiplayer': snap.local.multiplayer,
          'local.roomResidents': snap.local.roomResidents,
          'local.surfaceFrame': snap.local.surfaceFrame,
          'local.plants.hybrid': snap.local.plants.hybrid,
          'local.plants.development': snap.local.plants.development,
          'local.plants.forage': snap.local.plants.forage,
          'local.worker': snap.local.worker,
          'local.avatarExpressions': snap.local.avatarExpressions,
        }
      : Object.create(null);

    const capKeys = Object.keys(dom.capRows);
    for (let i = 0; i < capKeys.length; i += 1) {
      const k = capKeys[i];
      const row = dom.capRows[k];
      const entry = localEntries[k] || null;
      const parts = [row.baseDeps];
      if (k === 'local.surfaceFrame' && entry) {
        parts.push(`当前档位 ${entry.tier}`);
      }
      if (k === 'local.trace' && entry && entry.enabled && entry.limit !== undefined) {
        parts.push(`上限 ${entry.limit}`);
      }
      if (k === 'local.roomResidents' && entry && entry.enabled) {
        const enabledVerbs = [];
        if (entry.verbs.talk) enabledVerbs.push('交谈');
        if (entry.verbs.trade) enabledVerbs.push('交易');
        if (entry.verbs.recruit) enabledVerbs.push('招募');
        if (entry.verbs.leave) enabledVerbs.push('离队');
        if (entry.verbs.fight) enabledVerbs.push('交战');
        parts.push(`可用动作 ${enabledVerbs.join('、') || '无'}`);
      }
      if (entry && !entry.enabled && entry.reason && entry.reason !== 'not_enabled') {
        parts.push(formatReasonLabel(entry.reason));
      }
      setText(row.detail, parts.join(' | '));
      row.badge.className = statusBadgeClass(entry);
      setReasonAttr(row.row, entry ? entry.reason : 'capability_unavailable');
      setText(row.badge, formatStatusText(entry));
    }

    if (snap && snap.mode === 'room' && snap.local.room) {
      const rm = snap.local.room;
      const roleText = rm.role === 'host' ? '房主' : '访客';
      const admitText = rm.admitted ? '已准入' : '未准入';
      const featText = rm.negotiatedFeatures.length > 0 ? rm.negotiatedFeatures.join('、') : '无';
      const parkText = rm.parkLocalGrowth ? '本地成长已停放' : '本地成长未停放';
      dom.roomSummaryEl.hidden = false;
      setText(dom.roomSummaryEl, `当前房间：${roleText} | ${admitText} | 已协商能力 ${featText} | ${parkText}`);
    } else {
      dom.roomSummaryEl.hidden = true;
      setText(dom.roomSummaryEl, '');
    }

    // Blocked section
    renderBlockedSection();

    // Footer apply button
    const applyDisabled = disposed || !snap;
    if (dom.applyBtn.disabled !== applyDisabled) dom.applyBtn.disabled = applyDisabled;
    if (applyDisabled) {
      dom.applyBtn.setAttribute('aria-disabled', 'true');
    } else {
      dom.applyBtn.removeAttribute('aria-disabled');
    }
  }

  function invokeRead() {
    const wasBusy = busy;
    busy = true;
    let raw;
    try {
      raw = readFn();
    } catch (_err) {
      busy = wasBusy;
      return fail('read_failed');
    }
    busy = wasBusy;
    if (disposed) return fail('disposed');
    return parseSnapshot(raw, 'invalid_snapshot', false);
  }

  function buildApplyPayload() {
    const out = {};
    if (snapshot && snapshot.ok && snapshot.mode === 'new') {
      const anyOn =
        draft.seed.residents ||
        draft.seed.ecology ||
        draft.seed.tactics ||
        draft.seed.dormant;
      if (anyOn || snapshot.seed !== undefined) {
        out.seed = Object.freeze({
          residents: Boolean(draft.seed.residents),
          ecology: Boolean(draft.seed.ecology),
          tactics: Boolean(draft.seed.tactics),
          dormant: Boolean(draft.seed.dormant),
        });
      }
    }

    const dlg = snapshot && snapshot.ok ? snapshot.local.dialogue : null;
    if (draft.dialogue.enabled) {
      const dlgPayload = {
        enabled: true,
        consent: true,
        provider: draft.dialogue.provider || DEFAULT_PROVIDER,
      };
      const trimmedModel = draft.dialogue.model.trim();
      if (trimmedModel.length > 0) {
        dlgPayload.model = trimmedModel;
      }
      // Pass user-entered endpoint verbatim when non-blank so WorldLaunchPolicy
      // rejects aliases like localhost and reports the authoritative reason.
      if (draft.dialogue.endpoint.trim().length > 0) {
        dlgPayload.endpoint = draft.dialogue.endpoint;
      }
      out.local = Object.freeze({
        dialogue: Object.freeze(dlgPayload),
      });
    } else if (dlg && dlg.enabled === true) {
      out.local = Object.freeze({
        dialogue: Object.freeze({
          enabled: false,
          consent: false,
          revoked: true,
        }),
      });
    }

    return Object.freeze(out);
  }

  function applyInternal() {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call');
    if (!snapshot || !snapshot.ok) {
      const reason = snapshot && snapshot.reason ? snapshot.reason : 'invalid_snapshot';
      statusBanner = { text: formatReasonLabel(reason), kind: 'error', reason };
      renderStatusBanner();
      return fail(reason);
    }

    // Enforce explicit consent before ever forwarding an enable request.
    if (draft.dialogue.enabled && draft.dialogue.consent !== true) {
      localBlocked = Object.freeze([
        Object.freeze({ key: 'local.dialogue', reason: 'consent_required' }),
      ]);
      statusBanner = {
        text: formatReasonLabel('consent_required'),
        kind: 'warn',
        reason: 'consent_required',
      };
      renderDialogueSection();
      renderBlockedSection();
      renderStatusBanner();
      if (dom && typeof dom.dlgConsentInput.focus === 'function' && !dom.dlgConsentInput.disabled) {
        dom.dlgConsentInput.focus();
      }
      return fail('consent_required', { blocked: localBlocked });
    }

    localBlocked = EMPTY_ARRAY;
    const payload = buildApplyPayload();

    busy = true;
    let rawRes;
    try {
      rawRes = applyFn(payload);
    } catch (_err) {
      busy = false;
      if (disposed) return fail('disposed');
      statusBanner = { text: formatReasonLabel('apply_failed'), kind: 'error', reason: 'apply_failed' };
      renderStatusBanner();
      return fail('apply_failed');
    }

    const parsed = parseSnapshot(rawRes, 'invalid_apply_result', true);
    if (!parsed.ok) {
      busy = false;
      if (disposed) return fail('disposed');
      statusBanner = { text: formatReasonLabel(parsed.reason), kind: 'error', reason: parsed.reason };
      renderStatusBanner();
      return fail(parsed.reason);
    }

    if (disposed) {
      busy = false;
      return fail('disposed');
    }

    if (parsed.ackOnly) {
      const reread = invokeRead();
      busy = false;
      if (disposed) return fail('disposed');
      if (!reread.ok) {
        statusBanner = { text: formatReasonLabel(reread.reason), kind: 'error', reason: reread.reason };
        renderStatusBanner();
        return fail(reread.reason);
      }
      snapshot = reread.snapshot;
    } else {
      busy = false;
      if (!parsed.snapshot.ok) {
        const failReason = parsed.snapshot.reason;
        statusBanner = { text: formatReasonLabel(failReason), kind: 'error', reason: failReason };
        if (parsed.snapshot.blocked.length > 0) {
          localBlocked = parsed.snapshot.blocked;
        }
        renderBlockedSection();
        renderStatusBanner();
        return fail(failReason, { blocked: parsed.snapshot.blocked });
      }
      snapshot = parsed.snapshot;
    }

    const hasBlocked = snapshot.blocked.length > 0;
    const wasRevoked = snapshot.ok && snapshot.local.dialogue.revoked === true;
    syncDraftFromSnapshot(snapshot, {
      preserveCredentials: !wasRevoked,
      clearCredentials: wasRevoked,
    });

    if (!snapshot.ok) {
      statusBanner = { text: formatReasonLabel(snapshot.reason), kind: 'error', reason: snapshot.reason };
    } else if (hasBlocked) {
      statusBanner = {
        text: `部分选项未满足条件（${snapshot.blocked.length} 项），请查看下方原因。`,
        kind: 'warn',
        reason: snapshot.blocked[0].reason,
      };
    } else {
      statusBanner = { text: '设置已应用。', kind: 'info', reason: null };
    }

    renderAll();
    if (!snapshot.ok) {
      return fail(snapshot.reason, { blocked: snapshot.blocked });
    }
    return Object.freeze({ ok: true, snapshot, blocked: snapshot.blocked });
  }

  function revokeInternal(rawKey = 'local.dialogue') {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call');
    if (typeof rawKey !== 'string' || !isNonEmptyTrimmed(rawKey, 128)) {
      return fail('invalid_revoke_key');
    }
    if (rawKey.startsWith('seed.')) {
      statusBanner = {
        text: formatReasonLabel('cannot_revoke_seed_option'),
        kind: 'error',
        reason: 'cannot_revoke_seed_option',
      };
      renderStatusBanner();
      return fail('cannot_revoke_seed_option');
    }
    if (!REVOCABLE_LOCAL_KEYS.has(rawKey)) {
      return fail('invalid_revoke_key');
    }

    busy = true;
    let rawRes;
    try {
      rawRes = revokeFn(rawKey);
    } catch (_err) {
      busy = false;
      if (disposed) return fail('disposed');
      statusBanner = { text: formatReasonLabel('revoke_failed'), kind: 'error', reason: 'revoke_failed' };
      renderStatusBanner();
      return fail('revoke_failed');
    }

    const parsed = parseSnapshot(rawRes, 'invalid_revoke_result', true);
    if (!parsed.ok) {
      busy = false;
      if (disposed) return fail('disposed');
      statusBanner = { text: formatReasonLabel(parsed.reason), kind: 'error', reason: parsed.reason };
      renderStatusBanner();
      return fail(parsed.reason);
    }

    if (disposed) {
      busy = false;
      return fail('disposed');
    }

    if (parsed.ackOnly) {
      const reread = invokeRead();
      busy = false;
      if (disposed) return fail('disposed');
      if (!reread.ok) {
        statusBanner = { text: formatReasonLabel(reread.reason), kind: 'error', reason: reread.reason };
        renderStatusBanner();
        return fail(reread.reason);
      }
      snapshot = reread.snapshot;
    } else {
      busy = false;
      if (!parsed.snapshot.ok) {
        const failReason = parsed.snapshot.reason;
        statusBanner = { text: formatReasonLabel(failReason), kind: 'error', reason: failReason };
        renderStatusBanner();
        return fail(failReason);
      }
      snapshot = parsed.snapshot;
    }

    localBlocked = EMPTY_ARRAY;
    if (rawKey === 'local.dialogue') {
      syncDraftFromSnapshot(snapshot, { clearCredentials: true });
      draft.dialogue.enabled = false;
      draft.dialogue.consent = false;
      statusBanner = {
        text: '已撤销本机对话许可，后续对话与换档不再发起本机请求。',
        kind: 'info',
        reason: 'revoked',
      };
    } else {
      syncDraftFromSnapshot(snapshot, { preserveCredentials: true });
      statusBanner = { text: `已撤销 ${formatKeyLabel(rawKey)}。`, kind: 'info', reason: 'revoked' };
    }

    renderAll();
    return Object.freeze({ ok: true, key: rawKey, snapshot });
  }

  function handleModalClosed(closeResult) {
    const wasOpen = openState;
    openState = false;
    draft = createEmptyDraft();
    dirtySeed = false;
    dirtyDialogue = false;
    localBlocked = EMPTY_ARRAY;
    if (dom && dom.backdrop && dom.backdrop.parentNode) {
      dom.backdrop.remove();
    }
    if (!wasOpen || disposed || suppressingCloseNotify) return;
    const reason =
      closeResult && typeof closeResult.reason === 'string' && VALID_CLOSE_REASONS.has(closeResult.reason)
        ? closeResult.reason
        : 'cancelled';
    if (closeResult && closeResult.reason === 'owner_disposed') return;
    closeFn(Object.freeze({ reason }));
  }

  function closeInternal(rawReason = 'cancelled') {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call');
    if (!openState) return Object.freeze({ ok: true, closed: false });
    const reason = VALID_CLOSE_REASONS.has(rawReason) ? rawReason : 'cancelled';
    const closed = Boolean(modalManager.close(modalId, reason));
    if (!closed && openState) {
      handleModalClosed({ reason });
    }
    return Object.freeze({ ok: true, closed: true });
  }

  function cancelInternal() {
    if (disposed) return fail('disposed');
    draft = createEmptyDraft();
    dirtySeed = false;
    dirtyDialogue = false;
    localBlocked = EMPTY_ARRAY;
    return closeInternal('cancelled');
  }

  function refreshInternal(forceSync = false) {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call');
    const prev = snapshot;
    const readRes = invokeRead();
    if (disposed) return fail('disposed');
    if (!readRes.ok) {
      snapshot = makeErrorSnapshot(readRes.reason, prev);
      statusBanner = { text: formatReasonLabel(readRes.reason), kind: 'error', reason: readRes.reason };
      if (openState) renderAll();
      return fail(readRes.reason);
    }

    const next = readRes.snapshot;
    const contextChanged = Boolean(
      !prev ||
        prev.mode !== next.mode ||
        prev.worldId !== next.worldId
    );
    const becameRevoked = Boolean(
      next.ok &&
        next.local.dialogue.revoked === true &&
        (!prev || !prev.ok || prev.local.dialogue.revoked !== true)
    );
    snapshot = next;

    if (!next.ok) {
      statusBanner = { text: formatReasonLabel(next.reason), kind: 'error', reason: next.reason };
    } else if (forceSync || contextChanged || becameRevoked) {
      localBlocked = EMPTY_ARRAY;
      syncDraftFromSnapshot(next, { clearCredentials: contextChanged || becameRevoked });
      if (next.blocked.length > 0) {
        statusBanner = {
          text: `存在 ${next.blocked.length} 项未满足条件。`,
          kind: 'warn',
          reason: next.blocked[0].reason,
        };
      } else {
        statusBanner = { text: '', kind: 'info', reason: null };
      }
    } else {
      if (!dirtySeed || next.mode !== 'new') {
        const seedSrc = next.seed || DEFAULT_SEED_FLAGS;
        draft.seed.residents = Boolean(seedSrc.residents);
        draft.seed.ecology = Boolean(seedSrc.ecology);
        draft.seed.tactics = Boolean(seedSrc.tactics);
        draft.seed.dormant = Boolean(seedSrc.dormant);
      }
      if (!dirtyDialogue || isDialogueLockedOff(next)) {
        const locked = isDialogueLockedOff(next);
        draft.dialogue.enabled = locked ? false : Boolean(next.local.dialogue.enabled);
        draft.dialogue.consent = locked ? false : Boolean(next.local.dialogue.consented);
      }
    }

    if (openState) renderAll();
    if (!next.ok) return fail(next.reason, { blocked: next.blocked });
    return Object.freeze({ ok: true, snapshot });
  }

  function openInternal(openOptions) {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call');

    let triggerElement = null;
    let initialFocusSelector = null;
    let pauseWorld = defaultPauseWorld;
    if (openOptions !== undefined) {
      const optRes = readShallowPlain(openOptions, OPEN_OPTIONS_KEYS, 'invalid_open_options', 6);
      if (!optRes.ok) return fail(optRes.reason);
      const ov = optRes.value;
      if (hasOwn(ov, 'triggerElement') && ov.triggerElement !== undefined) {
        if (ov.triggerElement !== null && (typeof ov.triggerElement !== 'object' || typeof ov.triggerElement.focus !== 'function')) {
          return fail('invalid_open_options');
        }
        triggerElement = ov.triggerElement;
      }
      if (hasOwn(ov, 'initialFocusSelector') && ov.initialFocusSelector !== undefined) {
        if (ov.initialFocusSelector !== null && !isNonEmptyTrimmed(ov.initialFocusSelector, 128)) {
          return fail('invalid_open_options');
        }
        initialFocusSelector = ov.initialFocusSelector;
      }
      if (hasOwn(ov, 'pauseWorld') && ov.pauseWorld !== undefined) {
        if (typeof ov.pauseWorld !== 'boolean') return fail('invalid_open_options');
        pauseWorld = ov.pauseWorld;
      }
    }

    if (openState) {
      const refRes = refreshInternal(false);
      if (!refRes.ok) return fail(refRes.reason, { open: true, snapshot });
      return Object.freeze({ ok: true, open: true, snapshot });
    }

    const readRes = invokeRead();
    if (disposed) return fail('disposed');
    localBlocked = EMPTY_ARRAY;
    if (!readRes.ok) {
      snapshot = makeErrorSnapshot(readRes.reason, null);
      draft = createEmptyDraft();
      statusBanner = { text: formatReasonLabel(readRes.reason), kind: 'error', reason: readRes.reason };
    } else {
      snapshot = readRes.snapshot;
      if (snapshot.ok) {
        syncDraftFromSnapshot(snapshot, { clearCredentials: snapshot.local.dialogue.revoked === true });
        if (snapshot.blocked.length > 0) {
          statusBanner = {
            text: `存在 ${snapshot.blocked.length} 项未满足条件。`,
            kind: 'warn',
            reason: snapshot.blocked[0].reason,
          };
        } else {
          statusBanner = { text: '', kind: 'info', reason: null };
        }
      } else {
        draft = createEmptyDraft();
        statusBanner = { text: formatReasonLabel(snapshot.reason), kind: 'error', reason: snapshot.reason };
      }
    }

    ensureDom();
    renderAll();

    openState = true;
    try {
      modalManager.open({
        id: modalId,
        owner,
        layer: 'modal',
        pauseWorld,
        blockWorldInput: true,
        closeOnEscape: true,
        restoreFocus: true,
        ariaLabel: '世界选项',
        element: dom.backdrop,
        preserveElement: false,
        triggerElement,
        initialFocusSelector,
        onClose: handleModalClosed,
      });
    } catch (_err) {
      openState = false;
      if (dom && dom.backdrop && dom.backdrop.parentNode) {
        dom.backdrop.remove();
      }
      return fail('modal_open_failed');
    }

    if (!readRes.ok) {
      return fail(readRes.reason, { open: true, snapshot });
    }
    if (!snapshot.ok) {
      return fail(snapshot.reason, { open: true, snapshot, blocked: snapshot.blocked });
    }
    return Object.freeze({ ok: true, open: true, snapshot });
  }

  function mountEntry(container, entryOptions) {
    const noop = () => {};
    if (disposed) return noop;
    if (!isDomContainer(container)) {
      throw makeTypeError('invalid_host', 'mountEntry container must be a DOM element');
    }
    let variant = 'settings';
    let label = '世界选项';
    let beforeSelector = null;
    if (entryOptions !== undefined) {
      const optRes = readShallowPlain(entryOptions, ENTRY_OPTIONS_KEYS, 'invalid_options', 6);
      if (!optRes.ok) {
        throw makeTypeError(optRes.reason, 'entryOptions must be a plain object with allowed keys');
      }
      const ov = optRes.value;
      if (hasOwn(ov, 'variant') && ov.variant !== undefined) {
        if (typeof ov.variant !== 'string' || !VALID_ENTRY_VARIANTS.has(ov.variant)) {
          throw makeTypeError('invalid_options', 'variant must be "title" or "settings"');
        }
        variant = ov.variant;
      }
      if (hasOwn(ov, 'label') && ov.label !== undefined) {
        if (!isNonEmptyTrimmed(ov.label, 32) || !validateTextHygiene(ov.label, 'entry.label').ok) {
          throw makeTypeError('invalid_options', 'label must be a clean non-empty trimmed string');
        }
        label = ov.label;
      }
      if (hasOwn(ov, 'beforeSelector') && ov.beforeSelector !== undefined) {
        if (ov.beforeSelector !== null && !isNonEmptyTrimmed(ov.beforeSelector, 128)) {
          throw makeTypeError('invalid_options', 'beforeSelector must be a non-empty trimmed string');
        }
        beforeSelector = ov.beforeSelector;
      }
    }

    let containerMap = mountedEntries.get(container);
    if (!containerMap) {
      containerMap = new Map();
      mountedEntries.set(container, containerMap);
    }
    if (containerMap.has(variant)) {
      const prev = containerMap.get(variant);
      if (typeof container.contains === 'function' && container.contains(prev.btn)) {
        return prev.off;
      }
      prev.off();
      containerMap = mountedEntries.get(container);
      if (!containerMap) {
        containerMap = new Map();
        mountedEntries.set(container, containerMap);
      }
    }

    const existingSelector = variant === 'title'
      ? '[data-title-action="world_options"]'
      : '[data-settings-cmd="open_world_options"]';
    const existingBtn = typeof container.querySelector === 'function'
      ? container.querySelector(existingSelector)
      : null;

    let btn = existingBtn;
    let createdNode = null;
    if (!btn) {
      const targetDoc = container.ownerDocument || doc;
      btn = targetDoc.createElement('button');
      btn.setAttribute('type', 'button');
      btn.type = 'button';
      btn.setAttribute('data-world-options-entry', variant);
      if (variant === 'title') {
        btn.className = 'brass-menu-blade v20-title-menu-btn crpg-title-blade';
        btn.setAttribute('data-title-action', 'world_options');
        btn.setAttribute('data-title-cmd', 'open_world_options');
        btn.textContent = label;
        const nav = typeof container.querySelector === 'function'
          ? container.querySelector('nav.title-menu-blades') || container
          : container;
        const anchor = typeof nav.querySelector === 'function'
          ? nav.querySelector(beforeSelector || '[data-title-action="open_settings"], [data-title-action="exit_game"]')
          : null;
        if (anchor && anchor.parentNode === nav && typeof nav.insertBefore === 'function') {
          nav.insertBefore(btn, anchor);
        } else {
          nav.appendChild(btn);
        }
        createdNode = btn;
      } else {
        const sec = targetDoc.createElement('section');
        sec.className = 'v14-settings-sec';
        sec.setAttribute('data-world-options-entry-section', 'settings');
        sec.setAttribute('aria-label', label);
        btn.className = 'v14-capsule-btn';
        btn.setAttribute('data-settings-cmd', 'open_world_options');
        btn.textContent = label;
        sec.appendChild(btn);
        const host = typeof container.querySelector === 'function'
          ? container.querySelector('.v14-settings-sections') || container
          : container;
        const anchor = beforeSelector && typeof host.querySelector === 'function'
          ? host.querySelector(beforeSelector)
          : null;
        if (anchor && anchor.parentNode === host && typeof host.insertBefore === 'function') {
          host.insertBefore(sec, anchor);
        } else {
          host.appendChild(sec);
        }
        createdNode = sec;
      }
    }

    const onClick = (evt) => {
      if (disposed) return;
      if (evt && typeof evt.stopPropagation === 'function') evt.stopPropagation();
      openInternal({ triggerElement: btn });
    };
    btn.addEventListener('click', onClick);

    let removed = false;
    const off = () => {
      if (removed) return;
      removed = true;
      btn.removeEventListener('click', onClick);
      if (createdNode && typeof createdNode.remove === 'function') {
        createdNode.remove();
      } else if (createdNode && createdNode.parentNode && typeof createdNode.parentNode.removeChild === 'function') {
        createdNode.parentNode.removeChild(createdNode);
      }
      const map = mountedEntries.get(container);
      if (map) {
        map.delete(variant);
        if (map.size === 0) mountedEntries.delete(container);
      }
    };

    containerMap.set(variant, { off, btn });
    return off;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    suppressingCloseNotify = true;

    const allOffs = [];
    for (const map of mountedEntries.values()) {
      for (const rec of map.values()) {
        allOffs.push(rec.off);
      }
    }
    mountedEntries.clear();
    for (let i = 0; i < allOffs.length; i += 1) {
      allOffs[i]();
    }

    if (openState) {
      openState = false;
      if (modalManager.disposed !== true) {
        modalManager.close(modalId, 'owner_disposed');
      }
    }

    for (let i = domCleanups.length - 1; i >= 0; i -= 1) {
      domCleanups[i]();
    }
    domCleanups.length = 0;

    if (dom && dom.backdrop && dom.backdrop.parentNode) {
      dom.backdrop.remove();
    }
    dom = null;

    if (ownsModalManager) {
      modalManager.dispose();
    }

    snapshot = null;
    draft = createEmptyDraft();
    localBlocked = EMPTY_ARRAY;
    statusBanner = { text: '', kind: 'info', reason: null };
    dirtySeed = false;
    dirtyDialogue = false;
  }

  return Object.freeze({
    open: openInternal,
    close: closeInternal,
    cancel: cancelInternal,
    refresh: () => refreshInternal(false),
    apply: applyInternal,
    revoke: revokeInternal,
    isOpen: () => !disposed && openState,
    isDisposed: () => disposed,
    getElement: () => (!disposed && openState && dom ? dom.backdrop : null),
    getSnapshot: () => (!disposed ? snapshot : null),
    getDraft: () => (!disposed ? freezeDraft(draft) : null),
    mountEntry,
    dispose,
  });
}
