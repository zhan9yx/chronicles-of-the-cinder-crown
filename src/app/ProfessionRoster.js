/**
 * @file src/app/ProfessionRoster.js
 * Active sub-profession roster selection, read-only HUD material hints, and
 * revision-checked async `CharacterPassport` high-water-mark merging (Turn 21
 * WP-21X, docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md section 4 & 7).
 *
 * Exports (1):
 * - `createProfessionRoster(options)` -> consumed by WP-21AF (`GrowthRuntime`),
 *   WP-21AG (`WorldSystemBinding` / `src/main.js`), and via injected instance
 *   by `RosterAndWorldModePanel` and `DiegeticHudController`.
 *
 * Architectural guarantees:
 * - Zero mutable module state, zero clocks, zero RNG, zero DOM/Three.js/fs/
 *   network imports, zero imports of `GrowthSlice`/`SeedSession`, and zero
 *   mutation of caller inputs or combat subclass / recipe fields.
 * - Strict own enumerable data descriptors; never invokes getters/accessors;
 *   never reads or exposes `hiddenFortune`; rejects dangerous keys, symbol
 *   keys, non-plain objects, sparse/extra-key arrays, and unexpected thenables.
 * - Never falls back to a first passport when active passport ID is missing or
 *   mismatched. Fails closed when location, combat, production, human-control,
 *   passport, or session authority evidence is missing.
 * - Default solo-only writes; read-only guests and unnegotiated multiplayer
 *   rooms cannot select professions or write passports.
 * - Synchronous `list()` and `select()`; asynchronous serialized `sync()` per
 *   character using `ProfileRosterStore.updateCharacterPassport(..., { expectedRevision })`.
 *   Reuses `ProfessionProgress.mergeForPassport` and `acknowledgeSync`, never
 *   adds extra fields to `Passport.d.ts:107`, takes high-water-mark `Math.max`
 *   on rank/experience, deduplicates `masteryFlags`, preserves unknown entries
 *   and all other passport fields, retries `REVISION_CONFLICT` by re-reading
 *   and recomputing against the same absolute target, keeps unconfirmed targets
 *   pending across world-slice capture/restore, and ignores late callbacks that
 *   do not match `(worldId, passportId, sessionEpoch, requestVersion)` plus
 *   active `actorId`, `enabled`, and `inWorld`.
 */

import { parseIdentityId } from '../core/IdentityIds.js';
import { CRAFT_PROFESSIONS_CATALOG } from '../domain/population/HouseholdGraphGenerator.js';
import { professionCatalog as defaultProfessionCatalog } from '../domain/professions/ProfessionCatalog.js';

const SCHEMA_VERSION = 1;
const MAX_ID_LENGTH = 256;
const MAX_LIST_LENGTH = 256;
const MAX_ENTRIES_PER_SUBJECT = 256;
const MAX_FLAGS_PER_ENTRY = 256;
const MAX_PENDING_TARGETS = 1024;
const MAX_RECIPES = 1024;
const MAX_TEXT_LENGTH = 256;
const DEFAULT_MAX_CONFLICT_RETRIES = 5;
const HARD_MAX_CONFLICT_RETRIES = 32;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const CONTROL_OR_INVISIBLE_RE =
  /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/u;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT_RE = /\s\u00b7|\u00b7\s/;
const HIDDEN_LEAK_RE =
  /亲密度|亲密值|好感度|好感值|幸运值|隐藏幸运|隐性幸运|隐藏运气|隐藏好感|隐藏属性|隐藏数值|掉率|隐藏掉落|透视|百分之|概率|几率|hiddenFortune|hiddenLuck|dropRate/iu;
const SCHEME_RE = /(?:javascript|data):/iu;
const HTML_TAG_RE = /[<>]/;

const OPTIONS_KEYS = new Set([
  'readActive',
  'progress',
  'store',
  'catalog',
  'worldId',
  'enabled',
  'readKnownMaterials',
  'readKnownRecipes',
  'onChange',
  'maxConflictRetries',
  'autoSync',
]);

const ACTIVE_CONTEXT_KEYS = new Set([
  'enabled',
  'worldId',
  'actorId',
  'passportId',
  'profileId',
  'passport',
  'profile',
  'sessionEpoch',
  'controller',
  'isActiveActor',
  'isCurrentActor',
  'subjectKind',
  'authority',
  'inRoom',
  'negotiated',
  'readOnly',
  'inWorld',
  'departed',
  'isAlive',
  'location',
  'safeLocation',
  'inCombat',
  'hasPendingProduction',
  'pendingProductionCount',
  'knownMaterials',
  'knownRecipeIds',
  'knownRecipes',
  'combatClassId',
  'subclassId',
  'actorDisplayName',
]);

const LOCATION_KEYS = new Set(['safe', 'zoneId', 'domainId', 'labelZh', 'kind']);
const SELECT_KEYS = new Set(['professionId', 'expectedRevision']);
const LIST_OPTIONS_KEYS = new Set(['includeUnwired', 'knownMaterials', 'knownRecipes']);
const SYNC_OPTIONS_KEYS = new Set(['force']);
const PASSPORT_ENTRY_KEYS = new Set(['professionId', 'rank', 'experience', 'masteryFlags']);
const SNAPSHOT_TOP_KEYS = new Set(['version', 'worldId', 'pending']);
const SNAPSHOT_PENDING_KEYS = new Set([
  'worldId',
  'actorId',
  'passportId',
  'targetRevision',
  'attempts',
  'lastError',
  'entries',
]);
const VALIDATE_OPTIONS_KEYS = new Set(['worldId', 'requireSorted']);

const SOURCE_LABELS_ZH = Object.freeze({
  production: '工序回执',
  reward: '技能奖励',
  legacy_baseline: '旧档基数',
  mixed: '混合来源',
  passport: '护照记录',
  catalog: '待获资格',
  resident_identity: '居民旧职',
});

const REASON_LABELS_ZH = Object.freeze({
  disposed: '副职业名册已停用',
  professions_disabled: '副职业功能未开启',
  reentrant_call_rejected: '操作进行中请稍候',
  invalid_input: '请求参数无效',
  invalid_request: '切换请求无效',
  invalid_profession_id: '副职业标识无效',
  missing_profession_id: '缺少副职业标识',
  invalid_expected_revision: '修订号无效',
  revision_conflict: '状态已更新请重试',
  revision_conflict_exhausted: '护照修订冲突过多',
  missing_active_context: '未读取到当前角色',
  active_reader_failed: '读取当前角色失败',
  async_reader_not_supported: '状态读取须为同步',
  invalid_active_state: '当前角色状态无效',
  not_in_world: '当前未在世界内',
  missing_world_id: '缺少当前世界标识',
  invalid_world_id: '世界标识无效',
  world_mismatch: '与当前世界不一致',
  missing_actor_id: '缺少当前角色标识',
  invalid_actor_id: '角色标识无效',
  not_active_actor: '非当前操作角色',
  not_human_controlled: '仅人控角色可切换',
  resident_cannot_select: '居民不可切换副职',
  resident_cannot_write_passport: '居民不可写回护照',
  actor_not_alive: '角色当前无法行动',
  missing_passport: '未绑定有效护照',
  invalid_passport_id: '护照标识无效',
  invalid_passport: '护照数据无效',
  invalid_passport_revision: '护照修订号无效',
  invalid_passport_progression: '护照进度结构无效',
  passport_mismatch: '活动护照标识不符',
  passport_id_mismatch: '护照记录标识不符',
  passport_archived: '该护照已归档',
  passport_not_found: '未找到对应护照',
  profile_mismatch: '所属档案标识不符',
  missing_session_evidence: '缺少会话权限依据',
  invalid_authority: '会话权限无效',
  read_only_guest: '访客为只读状态',
  multiplayer_unnegotiated: '联机未协商禁写入',
  missing_location_evidence: '缺少安全地点依据',
  unsafe_location: '须在安全地点切换',
  missing_combat_evidence: '缺少脱战状态依据',
  in_combat: '战斗中不可切换',
  missing_production_evidence: '缺少工序状态依据',
  pending_production_active: '存在未结工序',
  profession_not_activatable: '该工种暂未开放',
  profession_not_qualified: '尚未取得该资格',
  progress_read_failed: '读取熟练度失败',
  progress_write_failed: '保存选择失败',
  missing_passport_store: '未接入护照存储',
  store_read_failed: '读取护照存储失败',
  store_write_failed: '写回护照存储失败',
  stale_sync_callback: '旧写回回调已忽略',
  nothing_to_sync: '无待写回的进度',
});

const MATERIAL_LABELS_ZH = Object.freeze({
  bait_worm: '鱼饵',
  berry_crate: '浆果筐',
  bran_feed: '麸皮饲料',
  brass_clasps: '黄铜扣件',
  canal_water: '渠水',
  ceremonial_garment: '礼服成衣',
  coarse_salt: '粗盐',
  compost: '堆肥',
  crusty_bread: '脆皮面包',
  cured_brine: '卤盐',
  cured_venison: '腌鹿肉',
  dried_herbs: '干草药',
  dyed_linen_bolt: '染麻布匹',
  firewood: '柴薪',
  forged_tools: '锻打农具',
  fresh_greens: '鲜蔬青菜',
  fruit_cider: '果酿酒',
  hemp_line: '麻钓线',
  layered_cloak: '夹层披风',
  mended_garment: '修补衣物',
  orchard_fruit: '果园鲜果',
  plant_dye_paste: '草木染膏',
  pruning_shears: '修枝剪',
  raw_cloth: '素布',
  raw_grain: '原谷',
  raw_meat: '鲜肉',
  reed_baskets: '芦苇筐',
  river_fish: '河鱼',
  root_vegetables: '根茎菜蔬',
  seasoning_herb: '香料草',
  spring_water: '清泉水',
  travel_cloak: '行旅斗篷',
  wheat_flour: '麦面粉',
  wild_dye_herbs: '野生染草',
});

const EXTRA_GUIDANCE = Object.freeze({
  cooking: Object.freeze({
    consumed: Object.freeze([
      'coarse_salt',
      'firewood',
      'fresh_greens',
      'orchard_fruit',
      'raw_meat',
      'river_fish',
      'root_vegetables',
      'seasoning_herb',
      'spring_water',
      'wheat_flour',
    ]),
    produced: Object.freeze(['crusty_bread']),
    overviewZh: '庖厨专长已启：可查看已知食材的入菜用途与配方匹配。',
  }),
  fishing: Object.freeze({
    consumed: Object.freeze(['bait_worm', 'hemp_line', 'reed_baskets']),
    produced: Object.freeze(['river_fish']),
    overviewZh: '垂钓专长已启：可查看已知钓具与鱼获的处理用途。',
  }),
  farming: Object.freeze({
    consumed: Object.freeze(['bran_feed', 'canal_water', 'compost', 'forged_tools', 'pruning_shears']),
    produced: Object.freeze(['fresh_greens', 'orchard_fruit', 'raw_grain', 'root_vegetables']),
    overviewZh: '农艺专长已启：可查看已知农料与作物的栽种收储用途。',
  }),
  tailoring: Object.freeze({
    consumed: Object.freeze(['brass_clasps', 'dyed_linen_bolt', 'plant_dye_paste', 'raw_cloth']),
    produced: Object.freeze(['ceremonial_garment', 'layered_cloak', 'mended_garment', 'travel_cloak']),
    overviewZh: '裁织专长已启：可查看已知布匹与辅料的缝制修补用途。',
  }),
});

const FISHING_CATCH_USES_ZH = Object.freeze({
  river_fish: '河鱼属水畔鲜获，可交庖厨入菜，或配粗盐腌制留存。',
});

const EMPTY_ARRAY = Object.freeze([]);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v);
const isNonNegSafeInt = (v) => isSafeInt(v) && v >= 0;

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

function compareTuples(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const cmp = compareCodePoint(String(a[i] ?? ''), String(b[i] ?? ''));
    if (cmp !== 0) return cmp;
  }
  return a.length - b.length;
}

function tupleKey(parts) {
  return JSON.stringify(parts);
}

function reasonLabelZh(reason) {
  if (typeof reason === 'string' && hasOwn(REASON_LABELS_ZH, reason)) {
    return REASON_LABELS_ZH[reason];
  }
  return '当前无法执行该操作';
}

function sourceLabelZh(source) {
  if (typeof source === 'string' && hasOwn(SOURCE_LABELS_ZH, source)) {
    return SOURCE_LABELS_ZH[source];
  }
  return '历史记录';
}

function fail(reason, extra = undefined) {
  const base = { ok: false, reason, reasonLabelZh: reasonLabelZh(reason) };
  return deepFreeze(extra ? { ...base, ...extra } : base);
}

function configError(path, code, message, ErrorCtor = TypeError) {
  const err = new ErrorCtor(`ProfessionRoster config error at ${path}: ${message}`);
  err.code = code;
  err.path = path;
  return err;
}

function isObjectOrFunction(value) {
  return value !== null && (typeof value === 'object' || typeof value === 'function');
}

function isStrictPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isDensePlainArray(value, maxLen = MAX_LIST_LENGTH) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > maxLen) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function isAsyncOrGeneratorFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag === '[object AsyncFunction]' ||
    tag === '[object GeneratorFunction]' ||
    tag === '[object AsyncGeneratorFunction]'
  );
}

function isSyncFunction(fn) {
  return typeof fn === 'function' && !isAsyncOrGeneratorFunction(fn);
}

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false;
  let cursor = value;
  while (cursor !== null) {
    const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
    if (desc) {
      if (!hasOwn(desc, 'value')) return true;
      return typeof desc.value === 'function';
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return false;
}

function isExactString(value, maxLen = MAX_ID_LENGTH) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    value.trim() === value &&
    !CONTROL_OR_INVISIBLE_RE.test(value) &&
    !DANGEROUS_KEYS.has(value)
  );
}

function isValidTypedId(value, expectedKind, maxLen = MAX_ID_LENGTH) {
  if (!isExactString(value, maxLen)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === expectedKind;
}

function isSafePublicText(text, maxLen = MAX_TEXT_LENGTH) {
  if (typeof text !== 'string' || text.length === 0 || text.length > maxLen) return false;
  if (CONTROL_OR_INVISIBLE_RE.test(text)) return false;
  if (EMOJI_RE.test(text)) return false;
  if (SPACED_MIDDLE_DOT_RE.test(text)) return false;
  if (HIDDEN_LEAK_RE.test(text)) return false;
  if (SCHEME_RE.test(text)) return false;
  if (HTML_TAG_RE.test(text)) return false;
  return true;
}

function readPlainRecord(value, invalidReason, options = {}) {
  const { allowedKeys = null, maxKeys = 64 } = options;
  if (!isStrictPlainObject(value)) {
    return { ok: false, reason: invalidReason };
  }
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) {
    return { ok: false, reason: invalidReason };
  }
  const out = Object.create(null);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return { ok: false, reason: 'invalid_input' };
    if (DANGEROUS_KEYS.has(key)) return { ok: false, reason: 'invalid_input', field: key };
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !hasOwn(desc, 'value') || !desc.enumerable) {
      return { ok: false, reason: invalidReason, field: key };
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      return { ok: false, reason: invalidReason, field: key };
    }
    out[key] = desc.value;
  }
  return { ok: true, value: out };
}

/**
 * Safely reads a single own enumerable data property from a plain object without
 * ever invoking getters or scanning unrelated properties such as `hiddenFortune`.
 */
function readOwnDataProp(obj, key) {
  if (!isStrictPlainObject(obj) || DANGEROUS_KEYS.has(key)) {
    return { ok: false, present: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, present: false, value: undefined };
  if (!hasOwn(desc, 'value') || !desc.enumerable) {
    return { ok: false, present: true, value: undefined };
  }
  return { ok: true, present: true, value: desc.value };
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreeze(value[i], seen);
    }
    return Object.freeze(value);
  }
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) {
    deepFreeze(value[keys[i]], seen);
  }
  return Object.freeze(value);
}

function readSafeStringArray(raw, maxLen, { allowDuplicates = false } = {}) {
  if (!isDensePlainArray(raw, maxLen)) return null;
  const seen = new Set();
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isExactString(item, MAX_ID_LENGTH)) return null;
    if (seen.has(item)) {
      if (!allowDuplicates) return null;
      continue;
    }
    seen.add(item);
    out.push(item);
  }
  return out;
}

function cloneMutablePassportEntry(entry) {
  const out = {
    professionId: entry.professionId,
    rank: entry.rank,
    experience: entry.experience,
  };
  if (Array.isArray(entry.masteryFlags) && entry.masteryFlags.length > 0) {
    out.masteryFlags = entry.masteryFlags.slice();
  }
  return out;
}

function parsePassportEntries(rawEntries, { allowDuplicateFlags = true } = {}) {
  if (!isDensePlainArray(rawEntries, MAX_ENTRIES_PER_SUBJECT)) return null;
  const out = [];
  for (let i = 0; i < rawEntries.length; i += 1) {
    const rec = readPlainRecord(rawEntries[i], 'invalid_passport_progression', {
      allowedKeys: PASSPORT_ENTRY_KEYS,
    });
    if (!rec.ok) return null;
    const e = rec.value;
    if (!isExactString(e.professionId)) return null;
    if (!isNonNegSafeInt(e.rank)) return null;
    if (typeof e.experience !== 'number' || !Number.isFinite(e.experience) || e.experience < 0) {
      return null;
    }
    const hadFlags = hasOwn(e, 'masteryFlags') && e.masteryFlags !== undefined;
    let flags = [];
    if (hadFlags) {
      flags = readSafeStringArray(e.masteryFlags, MAX_FLAGS_PER_ENTRY, {
        allowDuplicates: allowDuplicateFlags,
      });
      if (!flags) return null;
    }
    out.push({
      professionId: e.professionId,
      rank: e.rank,
      experience: e.experience,
      masteryFlags: flags,
      hadMasteryFlags: hadFlags,
    });
  }
  return out;
}

function samePassportEntries(rawList, nextList) {
  if (!Array.isArray(rawList) || rawList.length !== nextList.length) return false;
  for (let i = 0; i < rawList.length; i += 1) {
    const a = rawList[i];
    const b = nextList[i];
    if (!a || a.professionId !== b.professionId || a.rank !== b.rank || a.experience !== b.experience) {
      return false;
    }
    const aHas = hasOwn(a, 'masteryFlags') && a.masteryFlags !== undefined;
    const bHas = hasOwn(b, 'masteryFlags') && b.masteryFlags !== undefined;
    const aFlags = aHas && Array.isArray(a.masteryFlags) ? a.masteryFlags : undefined;
    const bFlags = bHas && Array.isArray(b.masteryFlags) ? b.masteryFlags : undefined;
    if (aHas !== bHas) return false;
    if (aHas) {
      if (!aFlags || aFlags.length !== bFlags.length) return false;
      for (let j = 0; j < aFlags.length; j += 1) {
        if (aFlags[j] !== bFlags[j]) return false;
      }
    }
  }
  return true;
}

function resolveCanonicalMergeKey(catalog, rawProfessionId) {
  try {
    const res = catalog.resolve({ source: 'reward_catalog', id: rawProfessionId });
    if (
      res &&
      !isThenable(res) &&
      typeof res === 'object' &&
      res.ok === true &&
      res.kind === 'exact' &&
      isExactString(res.professionId)
    ) {
      return res.professionId;
    }
  } catch {
    // Preserve raw identifier on lookup error
  }
  return rawProfessionId;
}

/**
 * Pure high-water-mark merge matching `ProfessionProgress.mergeForPassport`,
 * used when `progress` has moved past a captured pending `targetRevision` so
 * conflict retry recomputes against the exact same absolute target.
 */
function mergeCapturedTarget(catalog, parsedExisting, rawExisting, targetEntries) {
  const order = [];
  const byKey = new Map();
  const appendUnique = (list, val) => {
    if (!list.includes(val)) list.push(val);
  };

  for (let i = 0; i < parsedExisting.length; i += 1) {
    const raw = parsedExisting[i];
    const key = resolveCanonicalMergeKey(catalog, raw.professionId);
    if (!byKey.has(key)) {
      order.push(key);
      byKey.set(key, {
        professionId: key,
        rank: raw.rank,
        experience: raw.experience,
        masteryFlags: raw.masteryFlags.slice(),
        hadMasteryFlags: raw.hadMasteryFlags,
      });
    } else {
      const cur = byKey.get(key);
      cur.rank = Math.max(cur.rank, raw.rank);
      cur.experience = Math.max(cur.experience, raw.experience);
      cur.hadMasteryFlags = cur.hadMasteryFlags || raw.hadMasteryFlags;
      for (let j = 0; j < raw.masteryFlags.length; j += 1) {
        appendUnique(cur.masteryFlags, raw.masteryFlags[j]);
      }
    }
  }

  const sortedTarget = targetEntries
    .slice()
    .sort((a, b) => compareCodePoint(a.professionId, b.professionId));
  for (let i = 0; i < sortedTarget.length; i += 1) {
    const target = sortedTarget[i];
    const key = target.professionId;
    const tFlags = Array.isArray(target.masteryFlags) ? target.masteryFlags : [];
    if (!byKey.has(key)) {
      order.push(key);
      byKey.set(key, {
        professionId: key,
        rank: target.rank,
        experience: target.experience,
        masteryFlags: tFlags.slice(),
        hadMasteryFlags: tFlags.length > 0,
      });
    } else {
      const cur = byKey.get(key);
      cur.rank = Math.max(cur.rank, target.rank);
      cur.experience = Math.max(cur.experience, target.experience);
      if (tFlags.length > 0) cur.hadMasteryFlags = true;
      for (let j = 0; j < tFlags.length; j += 1) {
        appendUnique(cur.masteryFlags, tFlags[j]);
      }
    }
  }

  const merged = order.map((key) => {
    const item = byKey.get(key);
    const out = {
      professionId: item.professionId,
      rank: item.rank,
      experience: item.experience,
    };
    if (item.masteryFlags.length > 0 || item.hadMasteryFlags) {
      out.masteryFlags = item.masteryFlags.slice();
    }
    return out;
  });

  return {
    ok: true,
    entries: merged,
    changed: !samePassportEntries(rawExisting, merged),
  };
}

/**
 * Inspects only the safe identity and professionProgress fields of a
 * `CharacterPassport` without ever accessing `hiddenFortune`.
 */
function inspectPassportRecord(rawPassport, expectedPassportId, expectedProfileId) {
  if (!isStrictPlainObject(rawPassport)) {
    return fail('invalid_passport');
  }
  const pidProp = readOwnDataProp(rawPassport, 'passportId');
  if (!pidProp.ok || !pidProp.present || !isValidTypedId(pidProp.value, 'passport')) {
    return fail('invalid_passport');
  }
  if (expectedPassportId && pidProp.value !== expectedPassportId) {
    return fail('passport_id_mismatch');
  }

  const profIdProp = readOwnDataProp(rawPassport, 'profileId');
  if (!profIdProp.ok) return fail('invalid_passport');
  if (expectedProfileId && profIdProp.present && profIdProp.value !== expectedProfileId) {
    return fail('profile_mismatch');
  }

  const archivedProp = readOwnDataProp(rawPassport, 'archived');
  if (!archivedProp.ok) return fail('invalid_passport');
  if (archivedProp.value === true) {
    return fail('passport_archived');
  }

  const revProp = readOwnDataProp(rawPassport, 'revision');
  if (!revProp.ok) return fail('invalid_passport_revision');
  const revision = revProp.present ? revProp.value : null;
  if (revision !== null && !isNonNegSafeInt(revision)) {
    return fail('invalid_passport_revision');
  }

  const progProp = readOwnDataProp(rawPassport, 'progression');
  if (!progProp.ok || !progProp.present || !isStrictPlainObject(progProp.value)) {
    return fail('invalid_passport_progression');
  }
  const ppProp = readOwnDataProp(progProp.value, 'professionProgress');
  if (!ppProp.ok || !ppProp.present) {
    return fail('invalid_passport_progression');
  }
  const parsedEntries = parsePassportEntries(ppProp.value, { allowDuplicateFlags: true });
  if (!parsedEntries) {
    return fail('invalid_passport_progression');
  }

  let recipeIds = [];
  const recProp = readOwnDataProp(progProp.value, 'recipeIds');
  if (recProp.ok && recProp.present && recProp.value !== undefined) {
    const parsedRecipes = readSafeStringArray(recProp.value, MAX_RECIPES, { allowDuplicates: true });
    if (parsedRecipes) recipeIds = parsedRecipes;
  }

  const rawEntriesCopy = ppProp.value.map((item) => {
    const hasFlags = hasOwn(item, 'masteryFlags') && item.masteryFlags !== undefined;
    return hasFlags
      ? {
          professionId: item.professionId,
          rank: item.rank,
          experience: item.experience,
          masteryFlags: item.masteryFlags.slice(),
        }
      : {
          professionId: item.professionId,
          rank: item.rank,
          experience: item.experience,
        };
  });

  return {
    ok: true,
    passportId: pidProp.value,
    profileId: profIdProp.present ? profIdProp.value : null,
    revision,
    entries: parsedEntries,
    rawEntries: rawEntriesCopy,
    recipeIds,
  };
}

function buildGuidanceIndex(catalog) {
  const byProfession = new Map();
  const ensure = (professionId) => {
    let bucket = byProfession.get(professionId);
    if (!bucket) {
      bucket = { consumed: new Set(), produced: new Set() };
      byProfession.set(professionId, bucket);
    }
    return bucket;
  };

  for (const [id, spec] of Object.entries(CRAFT_PROFESSIONS_CATALOG)) {
    let resolved = null;
    try {
      resolved = catalog.resolve({ source: 'household', id });
    } catch {
      resolved = null;
    }
    if (!resolved?.ok || !resolved.qualification?.grantsCraftSkill || !resolved.professionId) {
      continue;
    }
    const bucket = ensure(resolved.professionId);
    for (const good of spec.consumedGoods || []) bucket.consumed.add(good);
    for (const good of spec.producedGoods || []) bucket.produced.add(good);
  }

  for (const [professionId, extra] of Object.entries(EXTRA_GUIDANCE)) {
    const bucket = ensure(professionId);
    for (const good of extra.consumed) bucket.consumed.add(good);
    for (const good of extra.produced) bucket.produced.add(good);
  }

  const frozen = new Map();
  for (const [professionId, bucket] of byProfession.entries()) {
    frozen.set(
      professionId,
      Object.freeze({
        consumed: new Set(bucket.consumed),
        produced: new Set(bucket.produced),
        consumedList: Object.freeze([...bucket.consumed].sort(compareCodePoint)),
        producedList: Object.freeze([...bucket.produced].sort(compareCodePoint)),
      })
    );
  }
  return frozen;
}

function parseKnownMaterials(raw) {
  if (raw === undefined || raw === null) return new Map();
  if (!isDensePlainArray(raw, MAX_LIST_LENGTH)) return new Map();
  const out = new Map();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (typeof item === 'string') {
      if (isExactString(item) && !out.has(item)) {
        out.set(item, { id: item, labelZh: MATERIAL_LABELS_ZH[item] ?? null });
      }
      continue;
    }
    if (!isStrictPlainObject(item)) continue;
    const idProp = readOwnDataProp(item, 'id');
    if (!idProp.ok || !idProp.present || !isExactString(idProp.value)) continue;
    const lblProp = readOwnDataProp(item, 'labelZh');
    const customLabel =
      lblProp.ok && lblProp.present && isSafePublicText(lblProp.value, 32) ? lblProp.value : null;
    if (!out.has(idProp.value)) {
      out.set(idProp.value, {
        id: idProp.value,
        labelZh: customLabel ?? MATERIAL_LABELS_ZH[idProp.value] ?? null,
      });
    }
  }
  return out;
}

function parseKnownRecipes(raw) {
  if (raw === undefined || raw === null) return [];
  if (!isDensePlainArray(raw, MAX_LIST_LENGTH)) return [];
  const out = [];
  const seen = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isStrictPlainObject(item)) continue;
    const idProp = readOwnDataProp(item, 'recipeId');
    const lblProp = readOwnDataProp(item, 'labelZh');
    const ingProp = readOwnDataProp(item, 'ingredientIds');
    const profProp = readOwnDataProp(item, 'professionId');
    if (!idProp.ok || !idProp.present || !isExactString(idProp.value)) continue;
    if (seen.has(idProp.value)) continue;
    if (!lblProp.ok || !lblProp.present || !isSafePublicText(lblProp.value, 48)) continue;
    if (!ingProp.ok || !ingProp.present) continue;
    const ingredients = readSafeStringArray(ingProp.value, 32, { allowDuplicates: true });
    if (!ingredients || ingredients.length === 0) continue;
    const professionId =
      profProp.ok && profProp.present && isExactString(profProp.value) ? profProp.value : null;
    seen.add(idProp.value);
    out.push({
      recipeId: idProp.value,
      labelZh: lblProp.value,
      ingredientIds: ingredients,
      professionId,
    });
  }
  out.sort((a, b) => compareCodePoint(a.recipeId, b.recipeId));
  return out;
}

function buildActiveHints({
  professionId,
  profLabelZh,
  guidanceIndex,
  materialsMap,
  recipes,
  knownRecipeIdSet,
}) {
  if (!professionId || !profLabelZh) return EMPTY_ARRAY;
  const hints = [];
  const guidance = guidanceIndex.get(professionId) ?? null;
  const extra = hasOwn(EXTRA_GUIDANCE, professionId) ? EXTRA_GUIDANCE[professionId] : null;
  const overviewLine =
    extra?.overviewZh ?? `${profLabelZh}专长已启：可查看已知材料的工序用途。`;
  if (isSafePublicText(overviewLine)) {
    hints.push(
      Object.freeze({
        id: `roster_hint:${professionId}:overview`,
        kind: 'overview',
        professionId,
        materialId: null,
        materialLabelZh: null,
        recipeId: null,
        labelZh: `${profLabelZh}专长`,
        lineZh: overviewLine,
        readOnly: true,
      })
    );
  }

  const labelFor = (matId) => materialsMap.get(matId)?.labelZh ?? MATERIAL_LABELS_ZH[matId] ?? null;

  // Match known recipes first for recipe-ingredient guidance (e.g. cooking).
  const matchedRecipesByMaterial = new Map();
  for (let i = 0; i < recipes.length; i += 1) {
    const rec = recipes[i];
    if (rec.professionId !== null && rec.professionId !== professionId) continue;
    if (knownRecipeIdSet.size > 0 && !knownRecipeIdSet.has(rec.recipeId)) continue;
    const present = [];
    const missing = [];
    for (let j = 0; j < rec.ingredientIds.length; j += 1) {
      const ingId = rec.ingredientIds[j];
      const ingLbl = labelFor(ingId);
      if (materialsMap.has(ingId)) {
        present.push(ingLbl ?? ingId);
        let list = matchedRecipesByMaterial.get(ingId);
        if (!list) {
          list = [];
          matchedRecipesByMaterial.set(ingId, list);
        }
        list.push(rec.labelZh);
      } else {
        missing.push(ingLbl ?? ingId);
      }
    }
    if (present.length === 0) continue;
    const presentText = present.slice(0, 3).join('、');
    const missingText = missing.slice(0, 3).join('、');
    const lineZh =
      missing.length === 0
        ? `配方「${rec.labelZh}」已备齐${presentText}，可前往对应工位制作。`
        : `配方「${rec.labelZh}」已备${presentText}，尚缺${missingText}。`;
    if (isSafePublicText(lineZh)) {
      hints.push(
        Object.freeze({
          id: `roster_hint:${professionId}:recipe:${rec.recipeId}`,
          kind: 'recipe_match',
          professionId,
          materialId: null,
          materialLabelZh: null,
          recipeId: rec.recipeId,
          labelZh: `${rec.labelZh}匹配`,
          lineZh,
          readOnly: true,
        })
      );
    }
  }

  // Known material uses (strictly from materials the player already knows).
  const sortedMatIds = Array.from(materialsMap.keys()).sort(compareCodePoint);
  const producedLabels = guidance
    ? guidance.producedList.map((id) => MATERIAL_LABELS_ZH[id]).filter(Boolean)
    : [];
  const consumedLabels = guidance
    ? guidance.consumedList.map((id) => MATERIAL_LABELS_ZH[id]).filter(Boolean)
    : [];
  const producedSample = producedLabels.slice(0, 2).join('与');
  const consumedSample = consumedLabels.slice(0, 2).join('与');

  for (let i = 0; i < sortedMatIds.length; i += 1) {
    const matId = sortedMatIds[i];
    const matLabel = labelFor(matId);
    if (!matLabel) continue;
    const isConsumed = guidance ? guidance.consumed.has(matId) : false;
    const isProduced = guidance ? guidance.produced.has(matId) : false;
    const matchedRecipes = matchedRecipesByMaterial.get(matId) ?? null;
    if (!isConsumed && !isProduced && !matchedRecipes) continue;

    let lineZh = '';
    if (professionId === 'fishing' && hasOwn(FISHING_CATCH_USES_ZH, matId)) {
      lineZh = FISHING_CATCH_USES_ZH[matId];
    } else if (matchedRecipes && matchedRecipes.length > 0) {
      lineZh = `${matLabel}可用于${profLabelZh}配方「${matchedRecipes.slice(0, 2).join('」「')}」。`;
    } else if (isConsumed) {
      lineZh = producedSample
        ? `${matLabel}在${profLabelZh}中用作原料，常制成${producedSample}。`
        : `${matLabel}在${profLabelZh}中可直接用作原料。`;
    } else if (isProduced) {
      lineZh = consumedSample
        ? `${matLabel}属${profLabelZh}产出，通常由${consumedSample}制成。`
        : `${matLabel}属${profLabelZh}产出，可作后续工序材料。`;
    }

    if (!isSafePublicText(lineZh)) continue;
    const shortLabel = `${matLabel}用途`;
    hints.push(
      Object.freeze({
        id: `roster_hint:${professionId}:material:${matId}`,
        kind: 'material_use',
        professionId,
        materialId: matId,
        materialLabelZh: matLabel,
        recipeId: null,
        labelZh: shortLabel.length < 16 ? shortLabel : '材料用途',
        lineZh,
        readOnly: true,
      })
    );
  }

  return Object.freeze(hints);
}

function validateOptions(rawOptions) {
  if (rawOptions === undefined || rawOptions === null || isThenable(rawOptions)) {
    throw configError('options', 'invalid_options', 'options must be a plain object');
  }
  const checked = readPlainRecord(rawOptions, 'invalid_options', { allowedKeys: OPTIONS_KEYS });
  if (!checked.ok) {
    throw configError(
      checked.field ? `options.${checked.field}` : 'options',
      checked.reason,
      `invalid options (${checked.reason})`
    );
  }
  const opts = checked.value;

  if (!isSyncFunction(opts.readActive)) {
    throw configError('options.readActive', 'invalid_read_active', 'readActive must be a sync function');
  }
  if (
    !isObjectOrFunction(opts.progress) ||
    !isSyncFunction(opts.progress.read) ||
    !isSyncFunction(opts.progress.setActiveProfession) ||
    !isSyncFunction(opts.progress.mergeForPassport) ||
    !isSyncFunction(opts.progress.acknowledgeSync)
  ) {
    throw configError(
      'options.progress',
      'invalid_progress',
      'progress must expose sync read, setActiveProfession, mergeForPassport, and acknowledgeSync'
    );
  }

  let store = null;
  if (opts.store !== undefined && opts.store !== null) {
    if (
      !isObjectOrFunction(opts.store) ||
      typeof opts.store.getCharacterPassport !== 'function' ||
      typeof opts.store.updateCharacterPassport !== 'function'
    ) {
      throw configError(
        'options.store',
        'invalid_store',
        'store must expose getCharacterPassport() and updateCharacterPassport()'
      );
    }
    store = opts.store;
  }

  const catalog = opts.catalog === undefined ? defaultProfessionCatalog : opts.catalog;
  if (
    !isObjectOrFunction(catalog) ||
    !isSyncFunction(catalog.resolve) ||
    !isSyncFunction(catalog.getProfession) ||
    !isSyncFunction(catalog.listProfessions)
  ) {
    throw configError(
      'options.catalog',
      'invalid_catalog',
      'catalog must expose sync resolve, getProfession, and listProfessions'
    );
  }

  let worldId = null;
  if (opts.worldId !== undefined && opts.worldId !== null) {
    if (!isValidTypedId(opts.worldId, 'world')) {
      throw configError('options.worldId', 'invalid_world_id', 'worldId must be a valid world identifier');
    }
    worldId = opts.worldId;
  }

  const enabled = opts.enabled === undefined ? true : opts.enabled;
  if (typeof enabled !== 'boolean') {
    throw configError('options.enabled', 'invalid_enabled', 'enabled must be a boolean');
  }

  const readOptSyncFn = (name) => {
    const val = opts[name];
    if (val === undefined || val === null) return null;
    if (!isSyncFunction(val)) {
      throw configError(`options.${name}`, 'invalid_callback', `${name} must be a sync function`);
    }
    return val;
  };
  const readKnownMaterials = readOptSyncFn('readKnownMaterials');
  const readKnownRecipes = readOptSyncFn('readKnownRecipes');
  const onChange = readOptSyncFn('onChange');

  const maxConflictRetries =
    opts.maxConflictRetries === undefined ? DEFAULT_MAX_CONFLICT_RETRIES : opts.maxConflictRetries;
  if (!isNonNegSafeInt(maxConflictRetries) || maxConflictRetries > HARD_MAX_CONFLICT_RETRIES) {
    throw configError(
      'options.maxConflictRetries',
      'invalid_bound',
      `maxConflictRetries must be an integer in [0, ${HARD_MAX_CONFLICT_RETRIES}]`,
      RangeError
    );
  }

  const autoSync = opts.autoSync === undefined ? false : opts.autoSync;
  if (typeof autoSync !== 'boolean') {
    throw configError('options.autoSync', 'invalid_auto_sync', 'autoSync must be a boolean');
  }

  return {
    readActive: opts.readActive,
    progress: opts.progress,
    store,
    catalog,
    worldId,
    enabled,
    readKnownMaterials,
    readKnownRecipes,
    onChange,
    maxConflictRetries,
    autoSync,
  };
}

function isRevisionConflictResult(res) {
  if (!res || typeof res !== 'object') return false;
  return (
    res.code === 'REVISION_CONFLICT' ||
    res.errorCode === 'REVISION_CONFLICT' ||
    res.reason === 'revision_conflict'
  );
}

function mapStoreFailureReason(res, fallback) {
  if (!res || typeof res !== 'object') return fallback;
  const code = res.code || res.errorCode || res.reason || '';
  if (code === 'REVISION_CONFLICT' || code === 'revision_conflict') return 'revision_conflict';
  if (code === 'PASSPORT_NOT_FOUND' || code === 'passport_not_found') return 'passport_not_found';
  return fallback;
}

/**
 * Creates a session-scoped active profession roster controller that reads the
 * real active passport and world selection, enforces switching gates, exposes
 * read-only HUD material hints, and serializes revision-checked passport syncs.
 *
 * @param {object} options
 */
export function createProfessionRoster(options) {
  const cfg = validateOptions(options);
  const {
    readActive,
    progress,
    store,
    catalog,
    worldId: boundWorldId,
    readKnownMaterials,
    readKnownRecipes,
    maxConflictRetries,
    autoSync,
  } = cfg;

  const guidanceIndex = buildGuidanceIndex(catalog);
  let enabledFlag = cfg.enabled;
  let disposed = false;
  let localEpoch = 1;
  let requestVersionCounter = 0;

  const listeners = new Set();
  if (cfg.onChange) listeners.add(cfg.onChange);

  // Keyed by tupleKey([worldId, actorId, passportId])
  let pendingByKey = new Map();
  // Keyed by tupleKey([worldId, passportId])
  let cachedPassports = new Map();
  // Keyed by tupleKey([worldId, actorId, passportId])
  const serialQueues = new Map();
  const activeRequestVersionByKey = new Map();
  const inFlightKeys = new Set();

  function emitChange(event) {
    if (disposed || listeners.size === 0) return;
    const frozen = deepFreeze(event);
    for (const listener of Array.from(listeners)) {
      if (disposed) break;
      try {
        listener(frozen);
      } catch {
        // Isolate observer errors so UI faults never corrupt committed state
      }
    }
  }

  function safeReadActiveContext() {
    let raw;
    try {
      raw = readActive();
    } catch {
      return { ok: false, reason: 'active_reader_failed' };
    }
    if (isThenable(raw)) {
      return { ok: false, reason: 'async_reader_not_supported' };
    }
    if (raw === null || raw === undefined) {
      return { ok: false, reason: 'missing_active_context', departed: true };
    }
    const checked = readPlainRecord(raw, 'invalid_active_state', {
      allowedKeys: ACTIVE_CONTEXT_KEYS,
    });
    if (!checked.ok) {
      return { ok: false, reason: 'invalid_active_state' };
    }
    return { ok: true, raw: checked.value };
  }

  function evaluateActive() {
    const readRes = safeReadActiveContext();
    if (!readRes.ok) {
      return {
        ok: false,
        reason: readRes.reason,
        enabled: enabledFlag,
        inWorld: false,
        worldId: boundWorldId,
        actorId: null,
        passportId: null,
        profileId: null,
        sessionEpoch: `${localEpoch}:0`,
        externalEpoch: 0,
        readOnly: false,
        authority: null,
        controller: null,
        subjectKind: 'player',
        passportInfo: null,
        passportMatched: false,
        knownMaterialsRaw: undefined,
        knownRecipeIdsRaw: undefined,
        knownRecipesRaw: undefined,
        combatClassId: null,
        subclassId: null,
        actorDisplayName: null,
        writeRestriction: readRes.reason,
        syncRestriction: readRes.reason,
      };
    }

    const r = readRes.raw;
    const effectiveEnabled = enabledFlag && r.enabled !== false;
    if (r.enabled !== undefined && typeof r.enabled !== 'boolean') {
      return {
        ok: false,
        reason: 'invalid_active_state',
        enabled: enabledFlag,
        inWorld: false,
        worldId: boundWorldId,
        actorId: null,
        passportId: null,
        profileId: null,
        sessionEpoch: `${localEpoch}:0`,
        externalEpoch: 0,
        readOnly: false,
        authority: null,
        controller: null,
        subjectKind: 'player',
        passportInfo: null,
        passportMatched: false,
        writeRestriction: 'invalid_active_state',
        syncRestriction: 'invalid_active_state',
      };
    }

    const extEpoch = r.sessionEpoch === undefined ? 0 : r.sessionEpoch;
    if (!isNonNegSafeInt(extEpoch)) {
      return {
        ok: false,
        reason: 'invalid_active_state',
        enabled: effectiveEnabled,
        inWorld: false,
        worldId: boundWorldId,
        actorId: null,
        passportId: null,
        profileId: null,
        sessionEpoch: `${localEpoch}:0`,
        externalEpoch: 0,
        readOnly: false,
        authority: null,
        controller: null,
        subjectKind: 'player',
        passportInfo: null,
        passportMatched: false,
        writeRestriction: 'invalid_active_state',
        syncRestriction: 'invalid_active_state',
      };
    }
    const sessionEpoch = `${localEpoch}:${extEpoch}`;

    const inWorld = r.inWorld !== false && r.departed !== true;
    const worldId = r.worldId !== undefined && r.worldId !== null ? r.worldId : boundWorldId;
    const worldValid =
      worldId !== null &&
      isValidTypedId(worldId, 'world') &&
      (boundWorldId === null || worldId === boundWorldId);

    const actorId = r.actorId !== undefined && r.actorId !== null ? r.actorId : null;
    const actorValid = actorId !== null && isValidTypedId(actorId, 'actor');

    const profileId =
      r.profileId !== undefined && r.profileId !== null && isValidTypedId(r.profileId, 'profile')
        ? r.profileId
        : null;
    const profileIdInvalid =
      r.profileId !== undefined && r.profileId !== null && profileId === null;

    let passportId = null;
    let passportIdInvalid = false;
    if (r.passportId !== undefined && r.passportId !== null) {
      if (isValidTypedId(r.passportId, 'passport')) {
        passportId = r.passportId;
      } else {
        passportIdInvalid = true;
      }
    }

    // Never fall back to profile.passportIds[0]; only verify explicit activePassportId if supplied.
    let profileMismatchReason = null;
    if (r.profile !== undefined && r.profile !== null) {
      const pActive = readOwnDataProp(r.profile, 'activePassportId');
      const pId = readOwnDataProp(r.profile, 'profileId');
      if (!pActive.ok || !pId.ok) {
        profileMismatchReason = 'invalid_active_state';
      } else if (
        pActive.present &&
        pActive.value !== null &&
        pActive.value !== undefined &&
        passportId !== null &&
        pActive.value !== passportId
      ) {
        profileMismatchReason = 'passport_mismatch';
      } else if (
        pId.present &&
        profileId !== null &&
        pId.value !== profileId
      ) {
        profileMismatchReason = 'profile_mismatch';
      }
    }

    let passportInfo = null;
    let passportError = null;
    let passportMatched = false;
    if (r.passport !== undefined && r.passport !== null) {
      const inspected = inspectPassportRecord(r.passport, passportId, profileId);
      if (!inspected.ok) {
        passportError = inspected.reason === 'passport_id_mismatch' ? 'passport_mismatch' : inspected.reason;
      } else if (passportId === null) {
        passportError = 'missing_passport';
      } else {
        passportInfo = inspected;
        passportMatched = true;
      }
    } else if (passportId !== null && worldValid) {
      const cached = cachedPassports.get(tupleKey([worldId, passportId])) ?? null;
      if (cached) {
        passportInfo = cached;
        passportMatched = true;
      } else {
        passportMatched = store !== null;
      }
    }

    const authority = r.authority === undefined ? null : r.authority;
    const isGuest = authority === 'guest' || r.readOnly === true;
    const subjectKind = r.subjectKind === undefined ? 'player' : r.subjectKind;
    const controller = typeof r.controller === 'string' ? r.controller : null;

    // Determine sync restriction (does not require safe location / out of combat).
    let syncRestriction = null;
    if (!effectiveEnabled) syncRestriction = 'professions_disabled';
    else if (!inWorld) syncRestriction = 'not_in_world';
    else if (worldId === null) syncRestriction = 'missing_world_id';
    else if (!isValidTypedId(worldId, 'world')) syncRestriction = 'invalid_world_id';
    else if (boundWorldId !== null && worldId !== boundWorldId) syncRestriction = 'world_mismatch';
    else if (actorId === null) syncRestriction = 'missing_actor_id';
    else if (!actorValid) syncRestriction = 'invalid_actor_id';
    else if (profileIdInvalid) syncRestriction = 'profile_mismatch';
    else if (profileMismatchReason) syncRestriction = profileMismatchReason;
    else if (subjectKind === 'resident') syncRestriction = 'resident_cannot_write_passport';
    else if (passportIdInvalid) syncRestriction = 'invalid_passport_id';
    else if (passportId === null) syncRestriction = 'missing_passport';
    else if (passportError) syncRestriction = passportError;
    else if (isGuest) syncRestriction = 'read_only_guest';
    else if (authority === null) syncRestriction = 'missing_session_evidence';
    else if (typeof authority !== 'string' || !VALID_AUTHORITIES.has(authority)) {
      syncRestriction = 'invalid_authority';
    } else if ((authority === 'host' || r.inRoom === true) && r.negotiated !== true) {
      syncRestriction = 'multiplayer_unnegotiated';
    } else if (store === null) {
      syncRestriction = 'missing_passport_store';
    }

    // Determine full write/select restriction (fail-closed on every missing gate).
    let writeRestriction = null;
    if (!effectiveEnabled) writeRestriction = 'professions_disabled';
    else if (!inWorld) writeRestriction = 'not_in_world';
    else if (worldId === null) writeRestriction = 'missing_world_id';
    else if (!isValidTypedId(worldId, 'world')) writeRestriction = 'invalid_world_id';
    else if (boundWorldId !== null && worldId !== boundWorldId) writeRestriction = 'world_mismatch';
    else if (actorId === null) writeRestriction = 'missing_actor_id';
    else if (!actorValid) writeRestriction = 'invalid_actor_id';
    else if (r.isActiveActor === false || r.isCurrentActor === false) {
      writeRestriction = 'not_active_actor';
    } else if (subjectKind === 'resident') writeRestriction = 'resident_cannot_select';
    else if (controller !== 'human') writeRestriction = 'not_human_controlled';
    else if (r.isAlive === false) writeRestriction = 'actor_not_alive';
    else if (profileIdInvalid) writeRestriction = 'profile_mismatch';
    else if (profileMismatchReason) writeRestriction = profileMismatchReason;
    else if (passportIdInvalid) writeRestriction = 'invalid_passport_id';
    else if (passportId === null) writeRestriction = 'missing_passport';
    else if (passportError) writeRestriction = passportError;
    else if (isGuest) writeRestriction = 'read_only_guest';
    else if (authority === null) writeRestriction = 'missing_session_evidence';
    else if (typeof authority !== 'string' || !VALID_AUTHORITIES.has(authority)) {
      writeRestriction = 'invalid_authority';
    } else if ((authority === 'host' || r.inRoom === true) && r.negotiated !== true) {
      writeRestriction = 'multiplayer_unnegotiated';
    } else {
      // Location safety gate (fail-closed if neither field is present)
      const hasLocObj = r.location !== undefined && r.location !== null;
      const hasSafeBool = r.safeLocation !== undefined && r.safeLocation !== null;
      if (!hasLocObj && !hasSafeBool) {
        writeRestriction = 'missing_location_evidence';
      } else {
        let locSafe = null;
        if (hasLocObj) {
          const locRec = readPlainRecord(r.location, 'missing_location_evidence', {
            allowedKeys: LOCATION_KEYS,
          });
          if (!locRec.ok || typeof locRec.value.safe !== 'boolean') {
            writeRestriction = 'missing_location_evidence';
          } else {
            locSafe = locRec.value.safe;
          }
        }
        if (!writeRestriction) {
          if (hasSafeBool && typeof r.safeLocation !== 'boolean') {
            writeRestriction = 'missing_location_evidence';
          } else if (locSafe === false || r.safeLocation === false) {
            writeRestriction = 'unsafe_location';
          }
        }
      }

      // Combat gate (fail-closed)
      if (!writeRestriction) {
        if (typeof r.inCombat !== 'boolean') {
          writeRestriction = 'missing_combat_evidence';
        } else if (r.inCombat === true) {
          writeRestriction = 'in_combat';
        }
      }

      // Pending production gate (fail-closed)
      if (!writeRestriction) {
        const hasFlag = r.hasPendingProduction !== undefined && r.hasPendingProduction !== null;
        const hasCount = r.pendingProductionCount !== undefined && r.pendingProductionCount !== null;
        if (!hasFlag && !hasCount) {
          writeRestriction = 'missing_production_evidence';
        } else if (hasFlag && typeof r.hasPendingProduction !== 'boolean') {
          writeRestriction = 'missing_production_evidence';
        } else if (hasCount && !isNonNegSafeInt(r.pendingProductionCount)) {
          writeRestriction = 'missing_production_evidence';
        } else if (r.hasPendingProduction === true || (hasCount && r.pendingProductionCount > 0)) {
          writeRestriction = 'pending_production_active';
        }
      }
    }

    return {
      ok: true,
      enabled: effectiveEnabled,
      inWorld,
      worldId: worldValid ? worldId : null,
      rawWorldId: worldId,
      actorId: actorValid ? actorId : null,
      passportId: passportError ? null : passportId,
      profileId,
      sessionEpoch,
      externalEpoch: extEpoch,
      readOnly: isGuest,
      authority,
      controller,
      subjectKind,
      passportInfo,
      passportMatched,
      knownMaterialsRaw: r.knownMaterials,
      knownRecipeIdsRaw: r.knownRecipeIds,
      knownRecipesRaw: r.knownRecipes,
      combatClassId: typeof r.combatClassId === 'string' ? r.combatClassId : null,
      subclassId: typeof r.subclassId === 'string' ? r.subclassId : null,
      actorDisplayName: typeof r.actorDisplayName === 'string' ? r.actorDisplayName : null,
      writeRestriction,
      syncRestriction,
    };
  }

  function safeReadProgress(worldId, actorId, passportId) {
    let view;
    try {
      const ref = passportId !== null ? { worldId, actorId, passportId } : { worldId, actorId };
      view = progress.read(ref);
    } catch {
      return fail('progress_read_failed');
    }
    if (isThenable(view) || !view || typeof view !== 'object') {
      return fail('progress_read_failed');
    }
    if (view.ok !== true) {
      return fail(typeof view.reason === 'string' ? view.reason : 'progress_read_failed');
    }
    return view;
  }

  function buildPendingView(subjectKey, progressView) {
    const stored = subjectKey ? pendingByKey.get(subjectKey) ?? null : null;
    const progPending = Boolean(progressView?.pendingSync?.hasPending);
    const rev = progressView?.revision ?? 0;
    const syncedRev = progressView?.syncedRevision ?? 0;
    const targetRevision = stored ? Math.max(stored.targetRevision, rev) : rev;
    const hasPending = Boolean(stored) || progPending;
    const syncing = subjectKey ? inFlightKeys.has(subjectKey) : false;
    const lastError = stored?.lastError ?? null;
    return Object.freeze({
      hasPending,
      syncing,
      revision: rev,
      syncedRevision: syncedRev,
      targetRevision,
      attempts: stored?.attempts ?? 0,
      lastError,
      lastErrorLabelZh: lastError ? reasonLabelZh(lastError) : null,
    });
  }

  function collectMaterialsAndRecipes(ctx, activeProfessionId, progressView, listOpts) {
    const materials = parseKnownMaterials(
      listOpts?.knownMaterials !== undefined ? listOpts.knownMaterials : ctx.knownMaterialsRaw
    );
    if (readKnownMaterials && ctx.worldId && ctx.actorId) {
      try {
        const extraRaw = readKnownMaterials({
          worldId: ctx.worldId,
          actorId: ctx.actorId,
          passportId: ctx.passportId,
          activeProfessionId,
        });
        if (!isThenable(extraRaw)) {
          const extraMap = parseKnownMaterials(extraRaw);
          for (const [k, v] of extraMap.entries()) {
            if (!materials.has(k)) materials.set(k, v);
          }
        }
      } catch {
        // Isolate optional material reader errors
      }
    }

    const recipeIdSet = new Set();
    if (Array.isArray(progressView?.recipeIds)) {
      for (const id of progressView.recipeIds) {
        if (isExactString(id)) recipeIdSet.add(id);
      }
    }
    if (Array.isArray(ctx.passportInfo?.recipeIds)) {
      for (const id of ctx.passportInfo.recipeIds) {
        if (isExactString(id)) recipeIdSet.add(id);
      }
    }
    const rawIds = readSafeStringArray(ctx.knownRecipeIdsRaw, MAX_RECIPES, { allowDuplicates: true });
    if (rawIds) {
      for (const id of rawIds) recipeIdSet.add(id);
    }

    let recipes = parseKnownRecipes(
      listOpts?.knownRecipes !== undefined ? listOpts.knownRecipes : ctx.knownRecipesRaw
    );
    if (readKnownRecipes && ctx.worldId && ctx.actorId) {
      try {
        const extraRecs = readKnownRecipes({
          worldId: ctx.worldId,
          actorId: ctx.actorId,
          passportId: ctx.passportId,
          activeProfessionId,
          recipeIds: Array.from(recipeIdSet).sort(compareCodePoint),
        });
        if (!isThenable(extraRecs)) {
          const parsed = parseKnownRecipes(extraRecs);
          if (parsed.length > 0) {
            const seen = new Set(recipes.map((r) => r.recipeId));
            for (const r of parsed) {
              if (!seen.has(r.recipeId)) {
                seen.add(r.recipeId);
                recipes.push(r);
              }
            }
            recipes.sort((a, b) => compareCodePoint(a.recipeId, b.recipeId));
          }
        }
      } catch {
        // Isolate optional recipe reader errors
      }
    }

    return {
      materials,
      recipes,
      recipeIdSet,
      recipeIds: Object.freeze(Array.from(recipeIdSet).sort(compareCodePoint)),
    };
  }

  function list(rawOptions = undefined) {
    if (disposed) {
      return deepFreeze({
        ok: false,
        reason: 'disposed',
        reasonLabelZh: reasonLabelZh('disposed'),
        enabled: false,
        disposed: true,
        worldId: boundWorldId,
        actorId: null,
        passportId: null,
        sessionEpoch: `${localEpoch}:0`,
        revision: 0,
        syncedRevision: 0,
        activeProfessionId: null,
        activeLabelZh: null,
        readOnly: false,
        canSelect: false,
        canClear: false,
        canSync: false,
        restriction: { reason: 'disposed', labelZh: reasonLabelZh('disposed') },
        passportMatched: false,
        passportRevision: null,
        pendingSync: {
          hasPending: false,
          syncing: false,
          revision: 0,
          syncedRevision: 0,
          targetRevision: 0,
          attempts: 0,
          lastError: null,
          lastErrorLabelZh: null,
        },
        entries: [],
        hints: [],
        recipeIds: [],
        combatClassId: null,
        subclassId: null,
        actorDisplayName: null,
      });
    }

    let listOpts = null;
    if (rawOptions !== undefined && rawOptions !== null) {
      if (isThenable(rawOptions)) return fail('invalid_input');
      const checked = readPlainRecord(rawOptions, 'invalid_input', {
        allowedKeys: LIST_OPTIONS_KEYS,
      });
      if (!checked.ok) return fail('invalid_input');
      listOpts = checked.value;
    }

    const ctx = evaluateActive();
    let progressView = null;
    let progressError = null;
    if (ctx.ok && ctx.worldId && ctx.actorId) {
      const pRes = safeReadProgress(ctx.worldId, ctx.actorId, ctx.passportId);
      if (pRes.ok === true) {
        progressView = pRes;
      } else {
        progressError = pRes.reason;
      }
    }

    const globalReason = ctx.writeRestriction ?? progressError;
    const restriction = globalReason
      ? Object.freeze({ reason: globalReason, labelZh: reasonLabelZh(globalReason) })
      : null;

    const subjectKey =
      ctx.worldId && ctx.actorId && ctx.passportId
        ? tupleKey([ctx.worldId, ctx.actorId, ctx.passportId])
        : null;
    const pendingSync = buildPendingView(subjectKey, progressView);

    const activeProfessionId =
      ctx.enabled && ctx.inWorld && progressView ? progressView.activeProfessionId ?? null : null;

    const passportById = new Map();
    if (ctx.passportInfo) {
      for (let i = 0; i < ctx.passportInfo.entries.length; i += 1) {
        const pe = ctx.passportInfo.entries[i];
        const key = resolveCanonicalMergeKey(catalog, pe.professionId);
        const existing = passportById.get(key);
        if (!existing) {
          passportById.set(key, {
            professionId: key,
            rank: pe.rank,
            experience: pe.experience,
            masteryFlags: pe.masteryFlags.slice(),
          });
        } else {
          existing.rank = Math.max(existing.rank, pe.rank);
          existing.experience = Math.max(existing.experience, pe.experience);
          for (const f of pe.masteryFlags) {
            if (!existing.masteryFlags.includes(f)) existing.masteryFlags.push(f);
          }
        }
      }
    }

    const progressById = new Map();
    if (progressView && Array.isArray(progressView.entries)) {
      for (let i = 0; i < progressView.entries.length; i += 1) {
        const e = progressView.entries[i];
        progressById.set(e.professionId, e);
      }
    }

    const includeUnwired = listOpts?.includeUnwired === true;
    const catalogList = catalog.listProfessions({ activatableOnly: !includeUnwired }) || [];
    const seenIds = new Set();
    const rowIds = [];
    for (let i = 0; i < catalogList.length; i += 1) {
      const def = catalogList[i];
      if (def && isExactString(def.id) && !seenIds.has(def.id)) {
        seenIds.add(def.id);
        rowIds.push(def.id);
      }
    }
    const extraIds = [];
    for (const id of progressById.keys()) {
      if (!seenIds.has(id)) {
        seenIds.add(id);
        extraIds.push(id);
      }
    }
    for (const id of passportById.keys()) {
      if (!seenIds.has(id)) {
        seenIds.add(id);
        extraIds.push(id);
      }
    }
    extraIds.sort(compareCodePoint);
    rowIds.push(...extraIds);

    const entries = rowIds.map((profId) => {
      const def = catalog.getProfession(profId) || null;
      const pe = progressById.get(profId) || null;
      const passE = passportById.get(profId) || null;
      const activatable = Boolean(def && def.activatable === true);
      const hasLiveProgress = Boolean(def && def.hasLiveProgress === true);
      const qualified = Boolean(pe && pe.qualified === true);
      const isActive = activeProfessionId === profId;

      const worldRank = pe ? pe.rank : 0;
      const worldXp = pe ? pe.experience : 0;
      const passportRank = passE ? passE.rank : 0;
      const passportXp = passE ? passE.experience : 0;
      const rank = Math.max(worldRank, passportRank);
      const experience = Math.max(worldXp, passportXp);

      const flags = [];
      if (passE) {
        for (const f of passE.masteryFlags) {
          if (!flags.includes(f)) flags.push(f);
        }
      }
      if (pe && Array.isArray(pe.masteryFlags)) {
        for (const f of pe.masteryFlags) {
          if (!flags.includes(f)) flags.push(f);
        }
      }

      let source = 'catalog';
      if (pe && passE) source = 'mixed';
      else if (pe) source = pe.sourceKind || 'production';
      else if (passE) source = 'passport';

      const entryPending = Boolean(
        pe &&
          ctx.passportInfo &&
          (pe.rank > passportRank ||
            pe.experience > passportXp ||
            pe.masteryFlags.some((f) => !passE || !passE.masteryFlags.includes(f)))
      );

      let rowReason = null;
      if (globalReason) rowReason = globalReason;
      else if (!activatable) rowReason = 'profession_not_activatable';
      else if (!qualified) rowReason = 'profession_not_qualified';

      const canSelectRow = !isActive && rowReason === null;
      return Object.freeze({
        professionId: profId,
        labelZh: def?.labelZh || profId,
        canonical: Boolean(def),
        activatable,
        hasLiveProgress,
        roleRef: def?.roleRef ?? null,
        qualified,
        active: isActive,
        rank,
        experience,
        worldRank,
        worldExperience: worldXp,
        passportRank,
        passportExperience: passportXp,
        masteryFlags: Object.freeze(flags),
        source,
        sourceLabelZh: sourceLabelZh(source),
        pendingSync: entryPending,
        canSelect: canSelectRow,
        restriction: rowReason
          ? Object.freeze({ reason: rowReason, labelZh: reasonLabelZh(rowReason) })
          : null,
      });
    });

    const activeDef = activeProfessionId ? catalog.getProfession(activeProfessionId) || null : null;
    const activeLabelZh = activeDef?.labelZh ?? activeProfessionId;

    const { materials, recipes, recipeIdSet, recipeIds } = collectMaterialsAndRecipes(
      ctx,
      activeProfessionId,
      progressView,
      listOpts
    );

    const canEmitHints = Boolean(
      ctx.enabled &&
        ctx.inWorld &&
        ctx.controller === 'human' &&
        ctx.passportId !== null &&
        ctx.subjectKind !== 'resident' &&
        !ctx.readOnly &&
        activeProfessionId !== null &&
        !progressError
    );

    const hints = canEmitHints
      ? buildActiveHints({
          professionId: activeProfessionId,
          profLabelZh: activeLabelZh,
          guidanceIndex,
          materialsMap: materials,
          recipes,
          knownRecipeIdSet: recipeIdSet,
        })
      : EMPTY_ARRAY;

    return deepFreeze({
      ok: true,
      enabled: ctx.enabled,
      disposed: false,
      worldId: ctx.worldId,
      actorId: ctx.actorId,
      passportId: ctx.passportId,
      sessionEpoch: ctx.sessionEpoch,
      revision: progressView?.revision ?? 0,
      syncedRevision: progressView?.syncedRevision ?? 0,
      activeProfessionId,
      activeLabelZh,
      readOnly: ctx.readOnly,
      canSelect: globalReason === null,
      canClear: globalReason === null && activeProfessionId !== null,
      canSync: ctx.syncRestriction === null && !progressError,
      restriction,
      passportMatched: ctx.passportMatched,
      passportRevision: ctx.passportInfo?.revision ?? null,
      pendingSync,
      entries,
      hints,
      recipeIds,
      combatClassId: ctx.combatClassId,
      subclassId: ctx.subclassId,
      actorDisplayName: ctx.actorDisplayName,
    });
  }

  function select(request) {
    if (disposed) return fail('disposed');
    if (isThenable(request)) return fail('invalid_request');
    const checked = readPlainRecord(request, 'invalid_request', { allowedKeys: SELECT_KEYS });
    if (!checked.ok) return fail(checked.reason);
    const raw = checked.value;

    if (!hasOwn(raw, 'professionId') || raw.professionId === undefined) {
      return fail('missing_profession_id');
    }
    const nextProfId = raw.professionId;
    if (nextProfId !== null && !isExactString(nextProfId)) {
      return fail('invalid_profession_id');
    }
    if (raw.expectedRevision !== undefined && !isNonNegSafeInt(raw.expectedRevision)) {
      return fail('invalid_expected_revision');
    }

    const ctx = evaluateActive();
    if (ctx.writeRestriction) {
      return fail(ctx.writeRestriction, {
        worldId: ctx.worldId,
        actorId: ctx.actorId,
        passportId: ctx.passportId,
      });
    }

    const preRead = safeReadProgress(ctx.worldId, ctx.actorId, ctx.passportId);
    if (preRead.ok !== true) {
      return fail(preRead.reason);
    }

    let setRes;
    try {
      const payload = {
        worldId: ctx.worldId,
        actorId: ctx.actorId,
        professionId: nextProfId,
      };
      if (raw.expectedRevision !== undefined) {
        payload.expectedRevision = raw.expectedRevision;
      }
      setRes = progress.setActiveProfession(payload);
    } catch {
      return fail('progress_write_failed');
    }

    if (isThenable(setRes) || !setRes || typeof setRes !== 'object') {
      return fail('progress_write_failed');
    }
    if (setRes.ok !== true) {
      return fail(typeof setRes.reason === 'string' ? setRes.reason : 'progress_write_failed', {
        ...(setRes.currentRevision !== undefined ? { currentRevision: setRes.currentRevision } : {}),
        ...(setRes.professionId !== undefined ? { professionId: setRes.professionId } : {}),
      });
    }

    const snapshot = list();
    emitChange({
      kind: 'active_changed',
      changed: Boolean(setRes.changed),
      worldId: ctx.worldId,
      actorId: ctx.actorId,
      passportId: ctx.passportId,
      activeProfessionId: setRes.activeProfessionId ?? null,
      previousProfessionId: setRes.previousProfessionId ?? null,
      revision: setRes.revision,
    });

    if (autoSync && setRes.changed === true && store !== null) {
      void sync().catch(() => {});
    }

    return deepFreeze({
      ok: true,
      changed: Boolean(setRes.changed),
      worldId: ctx.worldId,
      actorId: ctx.actorId,
      passportId: ctx.passportId,
      activeProfessionId: setRes.activeProfessionId ?? null,
      previousProfessionId: setRes.previousProfessionId ?? null,
      revision: setRes.revision,
      pendingSync: snapshot.ok ? snapshot.pendingSync : null,
      hints: snapshot.ok ? snapshot.hints : [],
    });
  }

  function isCallbackStillValid(guard) {
    if (disposed) return false;
    if (activeRequestVersionByKey.get(guard.queueKey) !== guard.requestVersion) return false;
    const now = evaluateActive();
    if (!now.ok || !now.enabled || !now.inWorld) return false;
    if (now.sessionEpoch !== guard.sessionEpoch) return false;
    if (now.worldId !== guard.worldId) return false;
    if (now.actorId !== guard.actorId) return false;
    if (now.passportId !== guard.passportId) return false;
    if (now.readOnly) return false;
    return true;
  }

  function captureTargetEntries(progressView, existingPending) {
    const byId = new Map();
    const applyList = (items) => {
      if (!Array.isArray(items)) return;
      for (let i = 0; i < items.length; i += 1) {
        const e = items[i];
        if (!e || !isExactString(e.professionId)) continue;
        const flags = Array.isArray(e.masteryFlags) ? e.masteryFlags.filter((f) => isExactString(f)) : [];
        const prev = byId.get(e.professionId);
        if (!prev) {
          byId.set(e.professionId, {
            professionId: e.professionId,
            rank: e.rank,
            experience: e.experience,
            masteryFlags: [...new Set(flags)],
          });
        } else {
          prev.rank = Math.max(prev.rank, e.rank);
          prev.experience = Math.max(prev.experience, e.experience);
          for (const f of flags) {
            if (!prev.masteryFlags.includes(f)) prev.masteryFlags.push(f);
          }
        }
      }
    };
    if (existingPending) applyList(existingPending.entries);
    if (progressView) applyList(progressView.passportEntries);
    return Array.from(byId.values())
      .sort((a, b) => compareCodePoint(a.professionId, b.professionId))
      .map(cloneMutablePassportEntry);
  }

  async function runSerializedSync(capturedLaunch, force) {
    const { queueKey, worldId, actorId, passportId, profileId, sessionEpoch } = capturedLaunch;
    const reqVer = requestVersionCounter + 1;
    requestVersionCounter = reqVer;
    activeRequestVersionByKey.set(queueKey, reqVer);
    const guard = { queueKey, worldId, actorId, passportId, sessionEpoch, requestVersion: reqVer };

    const staleResult = () =>
      fail('stale_sync_callback', { stale: true, worldId, actorId, passportId });

    if (!isCallbackStillValid(guard)) {
      return staleResult();
    }

    const preRead = safeReadProgress(worldId, actorId, passportId);
    if (preRead.ok !== true) {
      return fail(preRead.reason, { worldId, actorId, passportId });
    }
    if (preRead.subjectKind === 'resident') {
      return fail('resident_cannot_write_passport', { worldId, actorId, passportId });
    }

    const existingPending = pendingByKey.get(queueKey) ?? null;
    const hasProgressPending = Boolean(preRead.pendingSync?.hasPending);
    if (!force && !hasProgressPending && !existingPending) {
      return deepFreeze({
        ok: true,
        changed: false,
        skipped: true,
        reason: 'nothing_to_sync',
        worldId,
        actorId,
        passportId,
        revision: preRead.revision,
        syncedRevision: preRead.syncedRevision,
        pendingSync: buildPendingView(queueKey, preRead),
      });
    }

    const targetRevision = existingPending
      ? Math.max(existingPending.targetRevision, preRead.revision)
      : preRead.revision;
    const targetEntries = captureTargetEntries(preRead, existingPending);
    const baseAttempts = existingPending?.attempts ?? 0;

    pendingByKey.set(queueKey, {
      worldId,
      actorId,
      passportId,
      targetRevision,
      attempts: baseAttempts,
      lastError: null,
      entries: targetEntries,
    });
    inFlightKeys.add(queueKey);

    const recordPendingFailure = (reason, attemptsUsed) => {
      if (!isCallbackStillValid(guard)) return staleResult();
      pendingByKey.set(queueKey, {
        worldId,
        actorId,
        passportId,
        targetRevision,
        attempts: baseAttempts + attemptsUsed,
        lastError: reason,
        entries: targetEntries,
      });
      emitChange({
        kind: 'sync_failed',
        reason,
        worldId,
        actorId,
        passportId,
        targetRevision,
      });
      return fail(reason, {
        pending: true,
        attempts: attemptsUsed,
        worldId,
        actorId,
        passportId,
        targetRevision,
      });
    };

    try {
      let attempt = 0;
      while (attempt <= maxConflictRetries) {
        attempt += 1;
        if (!isCallbackStillValid(guard)) {
          return staleResult();
        }

        let readPassportRes;
        try {
          readPassportRes = await store.getCharacterPassport(passportId);
        } catch {
          return recordPendingFailure('store_read_failed', attempt);
        }

        if (!isCallbackStillValid(guard)) {
          return staleResult();
        }

        if (!readPassportRes || typeof readPassportRes !== 'object' || readPassportRes.ok !== true) {
          return recordPendingFailure(
            mapStoreFailureReason(readPassportRes, 'store_read_failed'),
            attempt
          );
        }

        const inspected = inspectPassportRecord(readPassportRes.passport, passportId, profileId);
        if (!inspected.ok) {
          return recordPendingFailure(inspected.reason, attempt);
        }
        if (inspected.revision === null) {
          return recordPendingFailure('invalid_passport_revision', attempt);
        }

        // Reuse WP-21P mergeForPassport when progress still reflects the exact
        // captured targetRevision; otherwise merge strictly against the frozen
        // absolute target so conflict retry never drifts onto a newer revision.
        const latestProgress = safeReadProgress(worldId, actorId, passportId);
        let merged;
        if (
          !existingPending &&
          latestProgress.ok === true &&
          latestProgress.revision === targetRevision
        ) {
          try {
            merged = progress.mergeForPassport(inspected.rawEntries, {
              worldId,
              actorId,
              passportId,
            });
          } catch {
            return recordPendingFailure('progress_read_failed', attempt);
          }
          if (isThenable(merged) || !merged || typeof merged !== 'object' || merged.ok !== true) {
            return recordPendingFailure(
              typeof merged?.reason === 'string' ? merged.reason : 'progress_read_failed',
              attempt
            );
          }
        } else {
          merged = mergeCapturedTarget(catalog, inspected.entries, inspected.rawEntries, targetEntries);
        }

        if (!merged.changed) {
          cachedPassports.set(tupleKey([worldId, passportId]), inspected);
          const ackRevision =
            latestProgress.ok === true ? Math.min(targetRevision, latestProgress.revision) : 0;
          if (latestProgress.ok === true && latestProgress.exists === true) {
            try {
              progress.acknowledgeSync({ worldId, actorId, passportId, revision: ackRevision });
            } catch {
              return recordPendingFailure('progress_write_failed', attempt);
            }
          }
          pendingByKey.delete(queueKey);
          const afterRead = safeReadProgress(worldId, actorId, passportId);
          emitChange({
            kind: 'sync_committed',
            changed: false,
            worldId,
            actorId,
            passportId,
            revision: targetRevision,
            passportRevision: inspected.revision,
          });
          return deepFreeze({
            ok: true,
            changed: false,
            acknowledged: true,
            attempts: attempt,
            worldId,
            actorId,
            passportId,
            revision: targetRevision,
            passportRevision: inspected.revision,
            pendingSync: buildPendingView(queueKey, afterRead.ok === true ? afterRead : preRead),
          });
        }

        const mutableEntries = merged.entries.map((entry) => {
          const out = {
            professionId: entry.professionId,
            rank: entry.rank,
            experience: entry.experience,
          };
          if (Array.isArray(entry.masteryFlags)) {
            out.masteryFlags = entry.masteryFlags.slice();
          }
          return out;
        });

        let writeRes;
        try {
          writeRes = await store.updateCharacterPassport(
            passportId,
            { progression: { professionProgress: mutableEntries } },
            { expectedRevision: inspected.revision }
          );
        } catch {
          return recordPendingFailure('store_write_failed', attempt);
        }

        if (!isCallbackStillValid(guard)) {
          return staleResult();
        }

        if (writeRes && typeof writeRes === 'object' && writeRes.ok === true) {
          let nextPassportRevision = inspected.revision + 1;
          if (writeRes.passport && isStrictPlainObject(writeRes.passport)) {
            const afterInspected = inspectPassportRecord(writeRes.passport, passportId, profileId);
            if (afterInspected.ok) {
              cachedPassports.set(tupleKey([worldId, passportId]), afterInspected);
              if (afterInspected.revision !== null) {
                nextPassportRevision = afterInspected.revision;
              }
            }
          }

          const postRead = safeReadProgress(worldId, actorId, passportId);
          if (postRead.ok === true && postRead.exists === true) {
            const ackRevision = Math.min(targetRevision, postRead.revision);
            try {
              progress.acknowledgeSync({ worldId, actorId, passportId, revision: ackRevision });
            } catch {
              return recordPendingFailure('progress_write_failed', attempt);
            }
          }
          pendingByKey.delete(queueKey);
          const finalRead = safeReadProgress(worldId, actorId, passportId);
          emitChange({
            kind: 'sync_committed',
            changed: true,
            worldId,
            actorId,
            passportId,
            revision: targetRevision,
            passportRevision: nextPassportRevision,
            attempts: attempt,
          });
          return deepFreeze({
            ok: true,
            changed: true,
            attempts: attempt,
            worldId,
            actorId,
            passportId,
            revision: targetRevision,
            passportRevision: nextPassportRevision,
            pendingSync: buildPendingView(queueKey, finalRead.ok === true ? finalRead : preRead),
          });
        }

        if (isRevisionConflictResult(writeRes)) {
          if (attempt <= maxConflictRetries) {
            continue;
          }
          return recordPendingFailure('revision_conflict_exhausted', attempt);
        }

        return recordPendingFailure(
          mapStoreFailureReason(writeRes, 'store_write_failed'),
          attempt
        );
      }

      return recordPendingFailure('revision_conflict_exhausted', maxConflictRetries + 1);
    } finally {
      inFlightKeys.delete(queueKey);
      if (activeRequestVersionByKey.get(queueKey) === reqVer) {
        activeRequestVersionByKey.delete(queueKey);
      }
    }
  }

  function sync(rawOptions = undefined) {
    if (disposed) return Promise.resolve(fail('disposed'));
    let force = false;
    if (rawOptions !== undefined && rawOptions !== null) {
      if (isThenable(rawOptions)) return Promise.resolve(fail('invalid_input'));
      const checked = readPlainRecord(rawOptions, 'invalid_input', {
        allowedKeys: SYNC_OPTIONS_KEYS,
      });
      if (!checked.ok) return Promise.resolve(fail('invalid_input'));
      if (checked.value.force !== undefined && typeof checked.value.force !== 'boolean') {
        return Promise.resolve(fail('invalid_input'));
      }
      force = checked.value.force === true;
    }

    const ctx = evaluateActive();
    if (ctx.syncRestriction) {
      const subjectKey =
        ctx.worldId && ctx.actorId && ctx.passportId
          ? tupleKey([ctx.worldId, ctx.actorId, ctx.passportId])
          : null;
      return Promise.resolve(
        fail(ctx.syncRestriction, {
          pending: Boolean(subjectKey && pendingByKey.has(subjectKey)),
          worldId: ctx.worldId,
          actorId: ctx.actorId,
          passportId: ctx.passportId,
        })
      );
    }

    const queueKey = tupleKey([ctx.worldId, ctx.actorId, ctx.passportId]);
    const launch = {
      queueKey,
      worldId: ctx.worldId,
      actorId: ctx.actorId,
      passportId: ctx.passportId,
      profileId: ctx.profileId,
      sessionEpoch: ctx.sessionEpoch,
    };

    const prev = serialQueues.get(queueKey) || Promise.resolve();
    const run = prev
      .catch(() => {})
      .then(() => runSerializedSync(launch, force));
    const cleanup = run.finally(() => {
      if (serialQueues.get(queueKey) === cleanup) {
        serialQueues.delete(queueKey);
      }
    });
    serialQueues.set(queueKey, cleanup);
    return run;
  }

  function getHudHints(rawOptions = undefined) {
    const snap = list(rawOptions);
    if (!snap.ok) {
      return deepFreeze({
        ok: false,
        enabled: false,
        activeProfessionId: null,
        activeLabelZh: null,
        hints: [],
        pendingSync: snap.pendingSync ?? null,
      });
    }
    return deepFreeze({
      ok: true,
      enabled: snap.enabled,
      activeProfessionId: snap.activeProfessionId,
      activeLabelZh: snap.activeLabelZh,
      hints: snap.hints,
      pendingSync: snap.pendingSync,
    });
  }

  function getMaterialHint(materialId, rawOptions = undefined) {
    if (!isExactString(materialId)) return null;
    const snap = getHudHints(rawOptions);
    if (!snap.ok || !snap.enabled || snap.hints.length === 0) return null;
    for (let i = 0; i < snap.hints.length; i += 1) {
      if (snap.hints[i].materialId === materialId) return snap.hints[i];
    }
    return null;
  }

  function setEnabled(nextEnabled) {
    if (typeof nextEnabled !== 'boolean') {
      return fail('invalid_input');
    }
    if (disposed) return fail('disposed');
    const changed = enabledFlag !== nextEnabled;
    enabledFlag = nextEnabled;
    if (!nextEnabled) {
      localEpoch += 1;
      activeRequestVersionByKey.clear();
    }
    if (changed) {
      emitChange({ kind: 'enabled_changed', enabled: enabledFlag });
    }
    return deepFreeze({ ok: true, enabled: enabledFlag, changed });
  }

  function invalidate(reason = 'session_invalidated', optionsObj = undefined) {
    if (disposed) return deepFreeze({ ok: true, disposed: true });
    localEpoch += 1;
    activeRequestVersionByKey.clear();
    cachedPassports.clear();
    if (optionsObj && isStrictPlainObject(optionsObj) && optionsObj.clearPending === true) {
      pendingByKey.clear();
    }
    emitChange({
      kind: 'invalidated',
      reason: isExactString(reason) ? reason : 'session_invalidated',
      sessionEpoch: localEpoch,
    });
    return deepFreeze({ ok: true, sessionEpoch: localEpoch });
  }

  function leave(reason = 'left_world') {
    return invalidate(reason);
  }

  function hasPending() {
    if (disposed) return false;
    if (pendingByKey.size > 0) return true;
    const ctx = evaluateActive();
    if (ctx.ok && ctx.worldId && ctx.actorId) {
      const pRes = safeReadProgress(ctx.worldId, ctx.actorId, ctx.passportId);
      if (pRes.ok === true && pRes.pendingSync?.hasPending) return true;
    }
    return false;
  }

  function getPending() {
    if (disposed) return EMPTY_ARRAY;
    const rows = Array.from(pendingByKey.values())
      .sort((a, b) =>
        compareTuples([a.worldId, a.actorId, a.passportId], [b.worldId, b.actorId, b.passportId])
      )
      .map((item) => ({
        worldId: item.worldId,
        actorId: item.actorId,
        passportId: item.passportId,
        targetRevision: item.targetRevision,
        attempts: item.attempts,
        lastError: item.lastError,
        lastErrorLabelZh: item.lastError ? reasonLabelZh(item.lastError) : null,
        entries: item.entries.map(cloneMutablePassportEntry),
      }));
    return deepFreeze(rows);
  }

  function capture() {
    const pending = Array.from(pendingByKey.values())
      .sort((a, b) =>
        compareTuples([a.worldId, a.actorId, a.passportId], [b.worldId, b.actorId, b.passportId])
      )
      .map((item) => ({
        worldId: item.worldId,
        actorId: item.actorId,
        passportId: item.passportId,
        targetRevision: item.targetRevision,
        attempts: item.attempts,
        lastError: item.lastError,
        entries: item.entries.map(cloneMutablePassportEntry),
      }));
    return {
      version: SCHEMA_VERSION,
      worldId: boundWorldId,
      pending,
    };
  }

  function validateAndBuildPending(snapshot, valOptions = {}) {
    if (isThenable(snapshot)) return fail('invalid_input', { path: 'snapshot' });
    const optCheck = readPlainRecord(valOptions ?? {}, 'invalid_input', {
      allowedKeys: VALIDATE_OPTIONS_KEYS,
    });
    if (!optCheck.ok) return fail('invalid_input', { path: 'options' });
    const expectedWorldId =
      optCheck.value.worldId !== undefined && optCheck.value.worldId !== null
        ? optCheck.value.worldId
        : boundWorldId;
    if (expectedWorldId !== null && !isValidTypedId(expectedWorldId, 'world')) {
      return fail('invalid_world_id', { path: 'options.worldId' });
    }
    const requireSorted = optCheck.value.requireSorted === true;

    const topCheck = readPlainRecord(snapshot, 'invalid_input', { allowedKeys: SNAPSHOT_TOP_KEYS });
    if (!topCheck.ok) {
      return fail('invalid_input', { path: topCheck.field ? `snapshot.${topCheck.field}` : 'snapshot' });
    }
    const top = topCheck.value;
    if (top.version !== SCHEMA_VERSION) {
      return fail('invalid_input', { path: 'snapshot.version' });
    }
    let snapWorldId = null;
    if (top.worldId !== null && top.worldId !== undefined) {
      if (!isValidTypedId(top.worldId, 'world')) {
        return fail('invalid_world_id', { path: 'snapshot.worldId' });
      }
      snapWorldId = top.worldId;
    } else if (top.worldId === undefined) {
      return fail('missing_world_id', { path: 'snapshot.worldId' });
    }
    if (expectedWorldId !== null && snapWorldId !== expectedWorldId) {
      return fail('world_mismatch', { path: 'snapshot.worldId' });
    }
    if (!isDensePlainArray(top.pending, MAX_PENDING_TARGETS)) {
      return fail('invalid_input', { path: 'snapshot.pending' });
    }

    const nextMap = new Map();
    let prevTuple = null;
    for (let i = 0; i < top.pending.length; i += 1) {
      const pPath = `snapshot.pending[${i}]`;
      const pCheck = readPlainRecord(top.pending[i], 'invalid_input', {
        allowedKeys: SNAPSHOT_PENDING_KEYS,
      });
      if (!pCheck.ok) {
        return fail('invalid_input', { path: pCheck.field ? `${pPath}.${pCheck.field}` : pPath });
      }
      const row = pCheck.value;
      if (!isValidTypedId(row.worldId, 'world')) {
        return fail('invalid_world_id', { path: `${pPath}.worldId` });
      }
      if (snapWorldId !== null && row.worldId !== snapWorldId) {
        return fail('world_mismatch', { path: `${pPath}.worldId` });
      }
      if (!isValidTypedId(row.actorId, 'actor')) {
        return fail('invalid_actor_id', { path: `${pPath}.actorId` });
      }
      if (!isValidTypedId(row.passportId, 'passport')) {
        return fail('invalid_passport_id', { path: `${pPath}.passportId` });
      }
      const key = tupleKey([row.worldId, row.actorId, row.passportId]);
      if (nextMap.has(key)) return fail('invalid_input', { path: pPath });
      const tuple = [row.worldId, row.actorId, row.passportId];
      if (requireSorted && prevTuple && compareTuples(prevTuple, tuple) >= 0) {
        return fail('invalid_input', { path: pPath });
      }
      prevTuple = tuple;

      if (!isNonNegSafeInt(row.targetRevision)) {
        return fail('invalid_input', { path: `${pPath}.targetRevision` });
      }
      if (!isNonNegSafeInt(row.attempts)) {
        return fail('invalid_input', { path: `${pPath}.attempts` });
      }
      if (row.lastError !== null && !isExactString(row.lastError)) {
        return fail('invalid_input', { path: `${pPath}.lastError` });
      }
      const parsedEntries = parsePassportEntries(row.entries, { allowDuplicateFlags: false });
      if (!parsedEntries) {
        return fail('invalid_passport_progression', { path: `${pPath}.entries` });
      }
      nextMap.set(key, {
        worldId: row.worldId,
        actorId: row.actorId,
        passportId: row.passportId,
        targetRevision: row.targetRevision,
        attempts: row.attempts,
        lastError: row.lastError,
        entries: parsedEntries.map(cloneMutablePassportEntry),
      });
    }

    return { ok: true, pendingMap: nextMap };
  }

  function validateSnapshot(snapshot, valOptions = {}) {
    const res = validateAndBuildPending(snapshot, valOptions);
    if (!res.ok) return res;
    return deepFreeze({ ok: true });
  }

  function clonePendingMap(map) {
    const copy = new Map();
    for (const [k, v] of map.entries()) {
      copy.set(k, {
        worldId: v.worldId,
        actorId: v.actorId,
        passportId: v.passportId,
        targetRevision: v.targetRevision,
        attempts: v.attempts,
        lastError: v.lastError,
        entries: v.entries.map(cloneMutablePassportEntry),
      });
    }
    return copy;
  }

  function prepareRestore(snapshot, valOptions = {}) {
    if (disposed) return fail('disposed');
    const res = validateAndBuildPending(snapshot, valOptions);
    if (!res.ok) return res;
    const prepared = res.pendingMap;
    let applied = false;
    let rolledBack = false;
    let priorPending = null;

    const apply = () => {
      if (disposed) return fail('disposed');
      if (rolledBack) return fail('invalid_input');
      if (applied) return fail('invalid_input');
      priorPending = clonePendingMap(pendingByKey);
      pendingByKey = clonePendingMap(prepared);
      cachedPassports.clear();
      activeRequestVersionByKey.clear();
      localEpoch += 1;
      applied = true;
      emitChange({ kind: 'restored', sessionEpoch: localEpoch });
      return Object.freeze({ ok: true });
    };

    const rollback = () => {
      if (rolledBack) return Object.freeze({ ok: true });
      rolledBack = true;
      if (applied && priorPending !== null && !disposed) {
        pendingByKey = clonePendingMap(priorPending);
        priorPending = null;
        cachedPassports.clear();
        activeRequestVersionByKey.clear();
        localEpoch += 1;
        emitChange({ kind: 'rolled_back', sessionEpoch: localEpoch });
      }
      return Object.freeze({ ok: true });
    };

    return Object.freeze({ ok: true, apply, rollback });
  }

  function onChange(listener) {
    if (!isSyncFunction(listener)) {
      throw configError('listener', 'invalid_callback', 'onChange listener must be a sync function');
    }
    if (disposed) return () => {};
    listeners.add(listener);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      listeners.delete(listener);
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    localEpoch += 1;
    activeRequestVersionByKey.clear();
    cachedPassports.clear();
    pendingByKey.clear();
    listeners.clear();
  }

  return Object.freeze({
    version: SCHEMA_VERSION,
    worldId: boundWorldId,
    get disposed() {
      return disposed;
    },
    get enabled() {
      return enabledFlag;
    },
    get sessionEpoch() {
      return localEpoch;
    },
    list,
    select,
    sync,
    getHudHints,
    getMaterialHint,
    setEnabled,
    invalidate,
    leave,
    hasPending,
    getPending,
    capture,
    validateSnapshot,
    prepareRestore,
    onChange,
    dispose,
  });
}
