/**
 * @file src/domain/professions/ResidentProfessions.js
 * Pure, read-only resident profession, workplace occupancy, dialogue hint, and
 * shop staff post-matching queries backed by `professionCatalog` (Turn 21
 * section 4.1-4.2).
 *
 * Architectural invariants:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js imports,
 *   zero RNG draws, zero input mutation.
 * - Resolves exclusively via explicit `residentId` bindings and exact
 *   `(source, id)` catalog lookups; never matches by display name, entity kind,
 *   Chinese label, substring, or trimmed whitespace.
 * - Preserves all legacy IDs (`household` professionId, `npc_life_occupation`
 *   occupationId, `premises_staff_role` roleId, `actor_disposition` baseline).
 * - Legacy resident identity provides sourced qualifications only and never
 *   fabricates experience or rank; verified NPC progress is read strictly per
 *   `(worldId, residentId)` and never reads or writes player passports.
 * - Staff posts (`premises_staff_role`) and personal craft qualifications are
 *   validated separately; holding or matching a staff post never grants a craft
 *   skill, signs a contract, creates an order, grants assets, issues private
 *   quotes, or changes hostility.
 * - Exports only `createResidentProfessions` (Turn 21 section 9.1).
 */

import { CRAFT_PROFESSIONS_CATALOG } from '../population/HouseholdGraphGenerator.js';
import { professionCatalog as defaultProfessionCatalog } from './ProfessionCatalog.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const VALID_CEILINGS = Object.freeze(['L1', 'L2', 'L3']);
const INACTIVE_RESIDENT_STATUSES = new Set(['deceased', 'missing', 'traveling']);
const NON_WORKING_RESIDENT_STATUSES = new Set([
  'deceased',
  'missing',
  'traveling',
  'imprisoned',
  'incapacitated',
]);
const ON_DUTY_NPC_LIFE_STATES = new Set([
  'working_at_station',
  'working_mobile_street_circuit',
  'patrolling_night_streets',
  'evening_tavern_hearth_host',
]);
const AT_STATION_NPC_LIFE_STATES = new Set([
  'working_at_station',
  'evening_tavern_hearth_host',
]);

const MAX_ID_LEN = 256;
const MAX_LIST_LEN = 256;
const MAX_TEXT_LEN = 512;

const CONTROL_OR_INVISIBLE_RE =
  /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/u;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT_RE = /\s\u00b7|\u00b7\s/;
const HIDDEN_LEAK_RE =
  /亲密度|亲密值|好感度|好感值|幸运值|隐藏幸运|隐性幸运|隐藏运气|隐藏好感|隐藏属性|隐藏数值|仇恨值|羁绊值|信任值|默契度|默契值|世界种子|种子分配|抽取权重|触发率|掉率|百分之|概率|几率|affinity|hiddenbond|hiddenluck|rapport|grudge|worldseed/iu;
const NUMERIC_LEAK_RE =
  /\d+(?:\.\d+)?%|(?:好感|亲密|羁绊|信任|默契|仇恨|幸运|affinity|rapport|trust)[：:=+\-<>≥≤]*\d+/iu;
const SCHEME_RE = /(?:https?|file|javascript|data|ws|wss):\/\//iu;
const SCRIPT_SCHEME_RE = /(?:javascript|data):/iu;
const RAW_SNAKE_BRACKET_RE = /【[a-z][a-z0-9_]{4,}】|（[a-z]+_[a-z0-9_]+）/;

const FACTORY_OPTION_KEYS = new Set([
  'catalog',
  'worldId',
  'readResident',
  'readSchedule',
  'readEmployment',
  'readNpcLife',
  'readProgress',
  'progress',
  'npcProgress',
]);

const QUERY_RESIDENT_KEYS = new Set([
  'enabled',
  'authority',
  'inRoom',
  'worldId',
  'residentId',
  'actorId',
  'binding',
  'resident',
  'npcLife',
  'employment',
  'schedule',
  'duty',
  'location',
  'observer',
  'dispositionProfessionId',
  'knownMaterials',
  'knownFacts',
  'isAlive',
  'stance',
  'controller',
  'includeProgress',
  'targetWorkplaceKind',
  'targetWorkplaceSlotId',
  'passport',
  'passportId',
]);

const DIALOGUE_HINT_KEYS = new Set([
  ...QUERY_RESIDENT_KEYS,
  'ceiling',
  'speakerActorId',
]);

const MATCH_STAFF_KEYS = new Set([
  'enabled',
  'authority',
  'inRoom',
  'worldId',
  'roleId',
  'premisesId',
  'candidate',
  'requireOnDuty',
  'requireWorkplaceSlot',
  'observer',
  'passport',
  'passportId',
]);

const NPC_LIFE_QUERY_KEYS = new Set([
  'occupationId',
  'occupationLabelZh',
  'residentId',
  'worldId',
  'npcId',
  'explicitBinding',
  'enabled',
  'authority',
  'inRoom',
  'routineStateId',
  'isAsleepInBed',
  'isShelteringFromWeather',
  'workPosAnchorId',
  'domainId',
  'floorId',
  'observer',
]);

const READ_ONLY_SIDE_EFFECTS = Object.freeze({
  ordersCreated: false,
  assetsGranted: false,
  quotesIssued: false,
  hostilityChanged: false,
  passportWritten: false,
});

const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_OBJECT = Object.freeze({});

const GOOD_LABELS_ZH = Object.freeze({
  berry_crate: '浆果筐',
  bran_feed: '麸皮饲料',
  brass_clasps: '黄铜扣件',
  brass_gears: '黄铜齿轮',
  calm_draught: '安神药饮',
  canal_water: '渠水',
  ceremonial_garment: '礼服成衣',
  charcoal: '木炭',
  coarse_salt: '粗盐',
  compost: '堆肥',
  crusty_bread: '脆皮面包',
  cured_brine: '卤盐',
  cured_venison: '腌鹿肉',
  dressed_stone: '琢面条石',
  dried_herbs: '干草药',
  dyed_linen_bolt: '染麻布匹',
  firewood: '柴薪',
  forged_tools: '锻打农具',
  fresh_greens: '鲜蔬青菜',
  fruit_cider: '果酿酒',
  glass_vials: '玻璃药瓶',
  iron_ingot: '铁锭',
  layered_cloak: '夹层披风',
  malt_ale: '麦芽酒',
  mended_garment: '修补衣物',
  orchard_fruit: '果园鲜果',
  pack_salve: '驮兽药膏',
  pelts: '生兽皮',
  plant_dye_paste: '草木染膏',
  pruning_shears: '修枝剪',
  raw_cloth: '素布',
  raw_grain: '原谷',
  reed_baskets: '芦苇筐',
  river_fish: '河鱼',
  root_vegetables: '根茎菜蔬',
  sluice_blocks: '水闸石块',
  sluice_gauge: '水闸标尺',
  travel_cloak: '行旅斗篷',
  wheat_flour: '麦面粉',
  wild_dye_herbs: '野生染草',
  raw_ore: '原矿石',
  refined_ingot: '精炼锭',
  timber_plank: '木料板材',
  raw_meat: '鲜肉',
  spring_water: '清泉水',
  seasoning_herb: '香料草',
  bait_worm: '鱼饵',
  hemp_line: '麻钓线',
  gut_strings: '琴弦',
  resin_varnish: '松香清漆',
});

const EXTRA_PROFESSION_GUIDANCE = Object.freeze({
  alchemy: Object.freeze({
    consumed: Object.freeze(['dried_herbs', 'wild_dye_herbs', 'glass_vials', 'spring_water']),
    produced: Object.freeze(['calm_draught', 'plant_dye_paste']),
    workplaceSlotKinds: Object.freeze(['alchemy_bench', 'shop_artisan']),
  }),
  butchery: Object.freeze({
    consumed: Object.freeze(['raw_meat', 'coarse_salt']),
    produced: Object.freeze(['cured_venison']),
    workplaceSlotKinds: Object.freeze(['butcher_block']),
  }),
  carpentry: Object.freeze({
    consumed: Object.freeze(['timber_plank', 'forged_tools']),
    produced: Object.freeze(['sluice_gauge']),
    workplaceSlotKinds: Object.freeze(['carpentry_bench']),
  }),
  cooking: Object.freeze({
    consumed: Object.freeze(['wheat_flour', 'fresh_greens', 'root_vegetables', 'river_fish', 'coarse_salt', 'firewood', 'seasoning_herb']),
    produced: Object.freeze(['crusty_bread']),
    workplaceSlotKinds: Object.freeze(['shop_kitchen', 'tavern_hearth', 'campfire_hearth']),
  }),
  fishing: Object.freeze({
    consumed: Object.freeze(['bait_worm', 'hemp_line']),
    produced: Object.freeze(['river_fish']),
    workplaceSlotKinds: Object.freeze(['fishing_dock', 'waterside_pier']),
  }),
  metallurgy: Object.freeze({
    consumed: Object.freeze(['raw_ore', 'charcoal']),
    produced: Object.freeze(['iron_ingot', 'refined_ingot']),
    workplaceSlotKinds: Object.freeze(['smelting_furnace', 'smithy_anvil']),
  }),
  mining: Object.freeze({
    consumed: Object.freeze(['forged_tools']),
    produced: Object.freeze(['raw_ore']),
    workplaceSlotKinds: Object.freeze(['mine_face', 'quarry_pit']),
  }),
  music: Object.freeze({
    consumed: Object.freeze(['gut_strings', 'resin_varnish']),
    produced: Object.freeze([]),
    workplaceSlotKinds: Object.freeze(['stage_corner', 'luthier_bench']),
  }),
});

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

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

function isExactString(value, maxLen = MAX_ID_LEN) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    value.trim() === value &&
    !DANGEROUS_KEYS.has(value)
  );
}

function isSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

function isThenable(value) {
  return (
    (value !== null && (typeof value === 'object' || typeof value === 'function')) &&
    typeof value.then === 'function'
  );
}

function readPlainRecord(value, allowedKeys = null, maxKeys = MAX_LIST_LEN) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return null;
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) return null;
    if (allowedKeys !== null && !allowedKeys.has(key)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[key] = desc.value;
  }
  return out;
}

function hasUnknownKey(value, allowedKeys) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || !allowedKeys.has(key)) return true;
  }
  return false;
}

function isDenseArray(value, maxLen = MAX_LIST_LEN) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > maxLen) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function isSafePublicText(text) {
  if (typeof text !== 'string' || text.length === 0 || text.length > MAX_TEXT_LEN) return false;
  if (text.trim().length === 0) return false;
  if (CONTROL_OR_INVISIBLE_RE.test(text) || EMOJI_RE.test(text) || SPACED_MIDDLE_DOT_RE.test(text)) {
    return false;
  }
  if (RAW_SNAKE_BRACKET_RE.test(text)) return false;
  const compact = text.normalize('NFKC').replace(/\s+/g, '');
  if (!compact) return false;
  if (HIDDEN_LEAK_RE.test(compact) || NUMERIC_LEAK_RE.test(compact)) return false;
  if (SCHEME_RE.test(compact) || SCRIPT_SCHEME_RE.test(compact)) return false;
  return true;
}

function safeCallPort(fn, arg) {
  if (typeof fn !== 'function') return { ok: true, value: null, called: false };
  let value;
  try {
    value = fn(arg);
  } catch {
    return { ok: false, reason: 'port_failed', value: null, called: true };
  }
  if (isThenable(value)) {
    return { ok: false, reason: 'async_port_rejected', value: null, called: true };
  }
  return { ok: true, value: value ?? null, called: true };
}

function sortUniqueStrings(values) {
  return [...new Set(values)].sort(compareCodePoint);
}

function buildGuidanceIndex(catalog) {
  const byProfession = new Map();
  const ensure = (professionId) => {
    let bucket = byProfession.get(professionId);
    if (!bucket) {
      bucket = {
        consumed: new Set(),
        produced: new Set(),
        workplaceSlotKinds: new Set(),
        guildTags: new Set(),
        householdLabels: new Set(),
      };
      byProfession.set(professionId, bucket);
    }
    return bucket;
  };

  for (const [id, spec] of Object.entries(CRAFT_PROFESSIONS_CATALOG)) {
    const resolved = catalog.resolve({ source: 'household', id });
    if (!resolved?.ok || !resolved.qualification?.grantsCraftSkill || !resolved.professionId) {
      continue;
    }
    const bucket = ensure(resolved.professionId);
    for (const good of spec.consumedGoods || []) bucket.consumed.add(good);
    for (const good of spec.producedGoods || []) bucket.produced.add(good);
    if (resolved.qualification.canOccupyWorkplace === true && isExactString(spec.workplaceSlotKind)) {
      bucket.workplaceSlotKinds.add(spec.workplaceSlotKind);
    }
    if (isExactString(spec.guildTag)) bucket.guildTags.add(spec.guildTag);
    if (typeof spec.labelZh === 'string' && spec.labelZh.length > 0) {
      bucket.householdLabels.add(spec.labelZh);
    }
  }

  for (const [professionId, extra] of Object.entries(EXTRA_PROFESSION_GUIDANCE)) {
    const prof = catalog.getProfession(professionId);
    if (!prof) continue;
    const bucket = ensure(professionId);
    for (const good of extra.consumed) bucket.consumed.add(good);
    for (const good of extra.produced) bucket.produced.add(good);
    for (const kind of extra.workplaceSlotKinds) bucket.workplaceSlotKinds.add(kind);
  }

  const frozen = new Map();
  for (const [professionId, bucket] of byProfession.entries()) {
    frozen.set(
      professionId,
      Object.freeze({
        consumed: Object.freeze([...bucket.consumed].sort(compareCodePoint)),
        produced: Object.freeze([...bucket.produced].sort(compareCodePoint)),
        workplaceSlotKinds: Object.freeze([...bucket.workplaceSlotKinds].sort(compareCodePoint)),
        guildTags: Object.freeze([...bucket.guildTags].sort(compareCodePoint)),
        householdLabels: Object.freeze([...bucket.householdLabels].sort(compareCodePoint)),
      })
    );
  }
  return frozen;
}

function goodLabelZh(goodId) {
  return GOOD_LABELS_ZH[goodId] ?? null;
}

function parseNpcProgressEntries(raw, worldId, residentId, catalog) {
  if (raw === null || raw === undefined) {
    return { ok: true, entries: EMPTY_ARRAY, reason: null };
  }
  let list = null;
  if (Array.isArray(raw)) {
    if (!isDenseArray(raw)) return { ok: false, entries: EMPTY_ARRAY, reason: 'invalid_progress' };
    list = raw;
  } else {
    const obj = readPlainRecord(raw, null, 32);
    if (!obj) return { ok: false, entries: EMPTY_ARRAY, reason: 'invalid_progress' };
    if (hasOwn(obj, 'passportId') || hasOwn(obj, 'passport')) {
      return { ok: false, entries: EMPTY_ARRAY, reason: 'passport_not_allowed' };
    }
    if (obj.worldId !== undefined && obj.worldId !== worldId) {
      return { ok: false, entries: EMPTY_ARRAY, reason: 'cross_world_progress' };
    }
    const owner = obj.residentId ?? obj.actorId ?? null;
    if (owner !== null && owner !== residentId) {
      return { ok: false, entries: EMPTY_ARRAY, reason: 'progress_resident_mismatch' };
    }
    if (obj.entries !== undefined) {
      if (!isDenseArray(obj.entries)) {
        return { ok: false, entries: EMPTY_ARRAY, reason: 'invalid_progress' };
      }
      list = obj.entries;
    } else if (obj.professions !== undefined) {
      if (Array.isArray(obj.professions)) {
        if (!isDenseArray(obj.professions)) {
          return { ok: false, entries: EMPTY_ARRAY, reason: 'invalid_progress' };
        }
        list = obj.professions;
      } else {
        const mapObj = readPlainRecord(obj.professions, null, MAX_LIST_LEN);
        if (!mapObj) return { ok: false, entries: EMPTY_ARRAY, reason: 'invalid_progress' };
        list = Object.entries(mapObj).map(([professionId, entry]) =>
          entry && typeof entry === 'object' ? { professionId, ...entry } : null
        );
      }
    } else {
      return { ok: true, entries: EMPTY_ARRAY, reason: null };
    }
  }

  const out = [];
  const seen = new Set();
  for (let i = 0; i < list.length; i += 1) {
    const row = readPlainRecord(list[i], null, 16);
    if (!row) return { ok: false, entries: EMPTY_ARRAY, reason: 'invalid_progress_entry' };
    if (hasOwn(row, 'passportId') || hasOwn(row, 'passport')) {
      return { ok: false, entries: EMPTY_ARRAY, reason: 'passport_not_allowed' };
    }
    if (row.worldId !== undefined && row.worldId !== worldId) {
      return { ok: false, entries: EMPTY_ARRAY, reason: 'cross_world_progress' };
    }
    const rowOwner = row.residentId ?? row.actorId ?? null;
    if (rowOwner !== null && rowOwner !== residentId) {
      return { ok: false, entries: EMPTY_ARRAY, reason: 'progress_resident_mismatch' };
    }
    if (!isExactString(row.professionId) || !catalog.getProfession(row.professionId)) {
      continue;
    }
    if (seen.has(row.professionId)) continue;
    const rank = row.rank === undefined ? 0 : row.rank;
    const experience = row.experience === undefined ? 0 : row.experience;
    if (!isSafeInt(rank) || rank < 0 || !isSafeInt(experience) || experience < 0) {
      return { ok: false, entries: EMPTY_ARRAY, reason: 'invalid_progress_entry' };
    }
    let masteryFlags = EMPTY_ARRAY;
    if (row.masteryFlags !== undefined) {
      if (!isDenseArray(row.masteryFlags)) {
        return { ok: false, entries: EMPTY_ARRAY, reason: 'invalid_progress_entry' };
      }
      const cleanFlags = [];
      for (let j = 0; j < row.masteryFlags.length; j += 1) {
        if (!isExactString(row.masteryFlags[j])) {
          return { ok: false, entries: EMPTY_ARRAY, reason: 'invalid_progress_entry' };
        }
        cleanFlags.push(row.masteryFlags[j]);
      }
      masteryFlags = Object.freeze(sortUniqueStrings(cleanFlags));
    }
    seen.add(row.professionId);
    out.push(
      Object.freeze({
        professionId: row.professionId,
        rank,
        experience,
        masteryFlags,
        worldId,
        residentId,
        source: 'world_resident_progress',
      })
    );
  }
  out.sort((a, b) => compareCodePoint(a.professionId, b.professionId));
  return { ok: true, entries: Object.freeze(out), reason: null };
}

function freezeInitialNpcProgress(raw) {
  if (raw === undefined || raw === null) return null;
  const byWorld = readPlainRecord(raw, null, 64);
  if (!byWorld) throw new TypeError('ResidentProfessions: invalid npcProgress');
  const worldMap = new Map();
  for (const [worldId, residentsObj] of Object.entries(byWorld)) {
    if (!isExactString(worldId)) {
      throw new TypeError('ResidentProfessions: invalid npcProgress worldId');
    }
    const residents = readPlainRecord(residentsObj, null, MAX_LIST_LEN);
    if (!residents) {
      throw new TypeError(`ResidentProfessions: invalid npcProgress for world ${worldId}`);
    }
    const resMap = new Map();
    for (const [residentId, entry] of Object.entries(residents)) {
      if (!isExactString(residentId)) {
        throw new TypeError('ResidentProfessions: invalid npcProgress residentId');
      }
      resMap.set(residentId, structuredClone(entry));
    }
    worldMap.set(worldId, resMap);
  }
  return worldMap;
}

function parseKnownMaterials(raw) {
  if (raw === undefined || raw === null) return { provided: false, ids: null };
  if (!isDenseArray(raw)) return null;
  const ids = [];
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (typeof entry === 'string') {
      if (!isExactString(entry)) return null;
      ids.push(entry);
      continue;
    }
    const rec = readPlainRecord(entry, null, 12);
    if (!rec || !isExactString(rec.itemId)) return null;
    if (rec.private === true || rec.secret === true || rec.hidden === true || rec.public === false) {
      continue;
    }
    ids.push(rec.itemId);
  }
  return { provided: true, ids: sortUniqueStrings(ids) };
}

function parseKnownFacts(raw, ceilingIndex, speakerId) {
  if (raw === undefined || raw === null) return EMPTY_ARRAY;
  if (!isDenseArray(raw)) return null;
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (typeof entry === 'string') {
      if (!isExactString(entry)) return null;
      continue;
    }
    const rec = readPlainRecord(entry, null, 16);
    if (!rec) return null;
    if (
      rec.private === true ||
      rec.secret === true ||
      rec.hidden === true ||
      rec.public === false ||
      rec.revoked === true
    ) {
      continue;
    }
    const layerIdx = VALID_CEILINGS.indexOf(rec.layer ?? 'L1');
    if (layerIdx < 0 || layerIdx > ceilingIndex) continue;
    if (rec.knownBy !== undefined) {
      if (!isDenseArray(rec.knownBy) || !rec.knownBy.includes(speakerId)) continue;
    }
    if (isExactString(rec.materialId)) {
      out.push(rec.materialId);
    }
  }
  return Object.freeze(sortUniqueStrings(out));
}

function rejectResident(reason, extra = EMPTY_OBJECT) {
  return Object.freeze({
    ok: false,
    reason,
    worldId: extra.worldId ?? null,
    residentId: extra.residentId ?? null,
    actorId: extra.actorId ?? null,
    enabled: extra.enabled !== false,
    authority: extra.authority ?? null,
    bound: false,
    isAlive: false,
    isRetired: false,
    seniority: null,
    ambiguous: false,
    displayMode: 'none',
    legacyDisplayLabelZh: null,
    legacyHouseholdProfessionId: null,
    legacyOccupationId: null,
    legacyStaffRoleId: null,
    legacyDispositionProfessionId: null,
    primaryProfessionId: null,
    primaryProfessionLabelZh: null,
    qualifiedProfessionIds: EMPTY_ARRAY,
    hasCraftSkill: false,
    onDuty: false,
    shiftState: 'unknown',
    offDutyReason: reason,
    atWorkplace: false,
    workplaceSlotId: null,
    currentAnchorId: null,
    workplaceDenialReason: reason,
    canOccupyWorkplace: false,
    canOccupyCraftWorkshop: false,
    canProvidePostCapability: false,
    postDenialReason: reason,
    workplaceFit: null,
    canAdviseCraft: false,
    canExplainMaterialUse: false,
    canMatchWorkshop: false,
    adviceMode: 'none',
    sources: Object.freeze({
      household: null,
      npcLifeOccupation: null,
      premisesStaffRole: null,
      actorDisposition: null,
    }),
    employment: null,
    hasVerifiedProgress: false,
    experience: null,
    rank: null,
    progressSource: 'none',
    progress: EMPTY_ARRAY,
    progressRejectedReason: null,
    hints: EMPTY_ARRAY,
    readOnly: true,
    sideEffects: READ_ONLY_SIDE_EFFECTS,
  });
}

function rejectHints(reason, extra = EMPTY_OBJECT) {
  return Object.freeze({
    ok: false,
    reason,
    worldId: extra.worldId ?? null,
    residentId: extra.residentId ?? null,
    actorId: extra.actorId ?? null,
    adviceMode: 'none',
    canAdviseCraft: false,
    canProvidePostCapability: false,
    canOccupyWorkplace: false,
    legacyDisplayLabelZh: null,
    summaryZh: null,
    hints: EMPTY_ARRAY,
    facts: EMPTY_ARRAY,
    options: EMPTY_ARRAY,
    readOnly: true,
    sideEffects: READ_ONLY_SIDE_EFFECTS,
  });
}

function rejectStaffMatch(reason, extra = EMPTY_OBJECT) {
  return Object.freeze({
    ok: false,
    eligible: false,
    reason,
    reasons: Object.freeze([reason]),
    worldId: extra.worldId ?? null,
    residentId: extra.residentId ?? null,
    premisesId: extra.premisesId ?? null,
    roleId: extra.roleId ?? null,
    roleKind: extra.roleKind ?? null,
    preservesLegacyRole: true,
    grantsCraftSkill: false,
    autoHired: false,
    contractSigned: false,
    requiredProfessions: EMPTY_ARRAY,
    candidateProfessions: EMPTY_ARRAY,
    matchedProfessions: EMPTY_ARRAY,
    missingProfessions: EMPTY_ARRAY,
    onDuty: false,
    isRetired: false,
    qualifiedProfessionIds: EMPTY_ARRAY,
    legacyHouseholdProfessionId: null,
    legacyOccupationId: null,
    summaryZh: null,
    readOnly: true,
    sideEffects: READ_ONLY_SIDE_EFFECTS,
  });
}

function buildCraftHints({
  professionId,
  profDef,
  guidance,
  adviceMode,
  knownMaterials,
  knownFactMaterials,
  canMatchWorkshop,
  workplaceFit,
}) {
  if (adviceMode !== 'on_duty_post' && adviceMode !== 'retired_craft_talk') {
    return EMPTY_ARRAY;
  }
  const isRetired = adviceMode === 'retired_craft_talk';
  const labelZh = profDef.labelZh;
  const hints = [];

  const consumed = guidance?.consumed ?? EMPTY_ARRAY;
  const produced = guidance?.produced ?? EMPTY_ARRAY;
  const consumedLabels = consumed.map(goodLabelZh).filter(Boolean);
  const producedLabels = produced.map(goodLabelZh).filter(Boolean);

  const overviewLine = isRetired
    ? consumedLabels.length > 0
      ? `我以前做${labelZh}，认得${consumedLabels.slice(0, 3).join('、')}的用处，如今已退下不再占工坊。`
      : `我以前做${labelZh}，能聊聊旧手艺，如今已退下不再占工坊。`
    : consumedLabels.length > 0 && producedLabels.length > 0
      ? `我眼下在${labelZh}岗上，常把${consumedLabels.slice(0, 3).join('、')}制成${producedLabels.slice(0, 2).join('、')}。`
      : `我眼下在${labelZh}岗上，可以说明常见工序与用料。`;

  if (isSafePublicText(overviewLine)) {
    hints.push(
      Object.freeze({
        id: `prof_hint:${professionId}:overview`,
        kind: isRetired ? 'craft_talk' : 'process_hint',
        professionId,
        materialId: null,
        labelZh: isRetired ? `请教${labelZh}旧艺` : `请教${labelZh}工序`,
        lineZh: overviewLine,
        occupiesWorkplace: !isRetired,
        retiredReminiscence: isRetired,
        readOnly: true,
      })
    );
  }

  let candidateMaterials;
  if (knownMaterials?.provided) {
    candidateMaterials = sortUniqueStrings([
      ...knownMaterials.ids,
      ...(knownFactMaterials ?? EMPTY_ARRAY),
    ]);
  } else {
    candidateMaterials = sortUniqueStrings([...consumed, ...produced]);
  }

  const consumedSet = new Set(consumed);
  const producedSet = new Set(produced);
  const producedSample = producedLabels.slice(0, 2).join('与');
  const consumedSample = consumedLabels.slice(0, 2).join('与');

  for (let i = 0; i < candidateMaterials.length; i += 1) {
    const matId = candidateMaterials[i];
    const matLabel = goodLabelZh(matId);
    if (!matLabel) continue;
    const isConsumed = consumedSet.has(matId);
    const isProduced = producedSet.has(matId);
    if (!isConsumed && !isProduced) continue;

    let lineZh;
    if (isConsumed) {
      if (isRetired) {
        lineZh = producedSample
          ? `按旧手艺看，${matLabel}多拿来做成${producedSample}，只是我不再占工坊接活。`
          : `按旧手艺看，${matLabel}是${labelZh}常用的料子，只是我不再占工坊接活。`;
      } else {
        lineZh = producedSample
          ? `${matLabel}在${labelZh}里用作原料，常制成${producedSample}。`
          : `${matLabel}在${labelZh}里可直接用作原料。`;
      }
    } else if (isRetired) {
      lineZh = consumedSample
        ? `${matLabel}是${labelZh}成品，往常多用${consumedSample}做成，如今只谈经验不占工位。`
        : `${matLabel}属于${labelZh}成品，如今只谈经验不占工位。`;
    } else {
      lineZh = consumedSample
        ? `${matLabel}属于${labelZh}成品，通常以${consumedSample}制成。`
        : `${matLabel}属于${labelZh}成品。`;
    }

    if (!isSafePublicText(lineZh)) continue;
    const shortLabel = `${matLabel}用途`;
    hints.push(
      Object.freeze({
        id: `prof_hint:${professionId}:material:${matId}`,
        kind: 'material_use',
        professionId,
        materialId: matId,
        labelZh: shortLabel.length < 18 ? shortLabel : '材料用途',
        lineZh,
        occupiesWorkplace: !isRetired,
        retiredReminiscence: isRetired,
        readOnly: true,
      })
    );
  }

  if (!isRetired && canMatchWorkshop && workplaceFit === true) {
    const fitLine = `我的${labelZh}资格与此处工坊相符，眼下正值班次。`;
    if (isSafePublicText(fitLine)) {
      hints.push(
        Object.freeze({
          id: `prof_hint:${professionId}:workplace_fit`,
          kind: 'workplace_fit',
          professionId,
          materialId: null,
          labelZh: '工坊适岗',
          lineZh: fitLine,
          occupiesWorkplace: true,
          retiredReminiscence: false,
          readOnly: true,
        })
      );
    }
  }

  return Object.freeze(hints);
}

function readSpatialCoord(record, key) {
  if (!record || typeof record !== 'object') return undefined;
  const val = record[key];
  if (val === undefined || val === null) return undefined;
  return isSafeInt(val) ? val : NaN;
}

function readOptionalExactString(record, key) {
  if (!record || typeof record !== 'object') return undefined;
  const val = record[key];
  if (val === undefined || val === null) return null;
  return isExactString(val) ? val : false;
}

function firstExactString(...values) {
  for (let i = 0; i < values.length; i += 1) {
    if (isExactString(values[i])) return values[i];
  }
  return null;
}

/**
 * Builds a frozen, read-only resident profession query instance sharing
 * `professionCatalog` across `ResidentInteractions`, `HiddenAffinityAndNpcLifeAI`,
 * `LeasablePremisesAndShopkeeping3D`, and `GrowthRuntime` (WP-21AF).
 *
 * @param {object} [options]
 */
export function createResidentProfessions(options = {}) {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('ResidentProfessions: options must be a plain object');
  }
  if (hasUnknownKey(options, FACTORY_OPTION_KEYS)) {
    throw new TypeError('ResidentProfessions: unknown option key');
  }
  const opt = readPlainRecord(options, FACTORY_OPTION_KEYS, 16);
  if (!opt) {
    throw new TypeError('ResidentProfessions: options must be a plain safe object');
  }

  const catalog = opt.catalog ?? defaultProfessionCatalog;
  if (
    !catalog ||
    typeof catalog.resolve !== 'function' ||
    typeof catalog.getProfession !== 'function'
  ) {
    throw new TypeError('ResidentProfessions: catalog must provide resolve and getProfession');
  }

  let defaultWorldId = null;
  if (opt.worldId !== undefined && opt.worldId !== null) {
    if (!isExactString(opt.worldId)) {
      throw new TypeError('ResidentProfessions: worldId must be a non-empty trimmed string');
    }
    defaultWorldId = opt.worldId;
  }

  const optionalFns = ['readResident', 'readSchedule', 'readEmployment', 'readNpcLife', 'readProgress'];
  for (let i = 0; i < optionalFns.length; i += 1) {
    const key = optionalFns[i];
    if (opt[key] !== undefined && opt[key] !== null && typeof opt[key] !== 'function') {
      throw new TypeError(`ResidentProfessions: ${key} must be a function`);
    }
  }
  if (
    opt.progress !== undefined &&
    opt.progress !== null &&
    typeof opt.progress !== 'function' &&
    typeof opt.progress.read !== 'function'
  ) {
    throw new TypeError('ResidentProfessions: progress must provide read()');
  }

  const progressReader =
    typeof opt.readProgress === 'function'
      ? opt.readProgress
      : typeof opt.progress === 'function'
        ? opt.progress
        : typeof opt.progress?.read === 'function'
          ? (subject) => opt.progress.read(subject)
          : null;

  const staticNpcProgress = freezeInitialNpcProgress(opt.npcProgress);
  const guidanceIndex = buildGuidanceIndex(catalog);

  function resolveSource(query) {
    if (!query || typeof query !== 'object' || Array.isArray(query)) {
      return catalog.resolve(null);
    }
    const clean = readPlainRecord(query, null, 8);
    if (!clean) return catalog.resolve(null);
    return catalog.resolve(clean);
  }

  function queryResidentInternal(req, ceilingIndex = 0, explicitSpeakerId = null) {
    if (req.passport !== undefined || req.passportId !== undefined) {
      return rejectResident('passport_not_allowed');
    }
    if (req.enabled === false) {
      return rejectResident('professions_disabled', { enabled: false });
    }
    if (req.enabled !== undefined && typeof req.enabled !== 'boolean') {
      return rejectResident('invalid_enabled_flag');
    }

    const authority = req.authority === undefined ? 'solo' : req.authority;
    if (typeof authority !== 'string' || !VALID_AUTHORITIES.has(authority)) {
      return rejectResident('invalid_authority');
    }
    if (authority === 'guest') {
      return rejectResident('guest_authority', { authority });
    }
    if (req.inRoom === true) {
      return rejectResident('in_multiplayer_room', { authority });
    }
    if (req.inRoom !== undefined && typeof req.inRoom !== 'boolean') {
      return rejectResident('invalid_room_flag', { authority });
    }

    const worldId = req.worldId === undefined ? defaultWorldId : req.worldId;
    if (!isExactString(worldId)) {
      return rejectResident('missing_world_id', { authority });
    }

    if (!isExactString(req.residentId)) {
      return rejectResident('missing_resident_binding', { worldId, authority });
    }
    const residentId = req.residentId;

    let actorId = null;
    if (req.actorId !== undefined && req.actorId !== null) {
      if (!isExactString(req.actorId)) {
        return rejectResident('invalid_actor_id', { worldId, residentId, authority });
      }
      actorId = req.actorId;
    }

    let binding = null;
    if (req.binding !== undefined && req.binding !== null) {
      binding = readPlainRecord(req.binding, null, 32);
      if (!binding) {
        return rejectResident('invalid_binding', { worldId, residentId, actorId, authority });
      }
      if (binding.duplicate === true || Boolean(binding.conflict)) {
        return rejectResident('duplicate_resident_binding', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
      const bWorld = readOptionalExactString(binding, 'worldId');
      if (bWorld === false || (bWorld !== null && bWorld !== undefined && bWorld !== worldId)) {
        return rejectResident('cross_world_binding', { worldId, residentId, actorId, authority });
      }
      const bRes = readOptionalExactString(binding, 'residentId');
      if (bRes === false || !bRes) {
        return rejectResident('missing_resident_binding', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
      if (bRes !== residentId) {
        return rejectResident('impostor_resident_mismatch', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
      const bActor = readOptionalExactString(binding, 'actorId');
      if (bActor === false) {
        return rejectResident('invalid_binding', { worldId, residentId, actorId, authority });
      }
      if (actorId !== null && bActor !== null && bActor !== undefined && bActor !== actorId) {
        return rejectResident('actor_binding_mismatch', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
      if (actorId === null && bActor) actorId = bActor;
    }

    let residentRec = null;
    if (req.resident !== undefined && req.resident !== null) {
      residentRec = readPlainRecord(req.resident, null, 64);
      if (!residentRec) {
        return rejectResident('invalid_resident_record', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
    } else if (opt.readResident) {
      const fetched = safeCallPort(opt.readResident, { worldId, residentId, actorId });
      if (!fetched.ok) {
        return rejectResident(fetched.reason, { worldId, residentId, actorId, authority });
      }
      if (fetched.value !== null) {
        residentRec = readPlainRecord(fetched.value, null, 64);
        if (!residentRec) {
          return rejectResident('invalid_resident_record', {
            worldId,
            residentId,
            actorId,
            authority,
          });
        }
      }
    }

    if (residentRec) {
      if (hasOwn(residentRec, 'passportId') || hasOwn(residentRec, 'passport')) {
        return rejectResident('passport_not_allowed', { worldId, residentId, actorId, authority });
      }
      const rWorld = readOptionalExactString(residentRec, 'worldId');
      if (rWorld === false || (rWorld !== null && rWorld !== undefined && rWorld !== worldId)) {
        return rejectResident('cross_world_resident', { worldId, residentId, actorId, authority });
      }
      const rId = readOptionalExactString(residentRec, 'residentId')
        ?? readOptionalExactString(residentRec, 'actorId');
      if (rId === false || !rId || rId !== residentId) {
        return rejectResident('impostor_resident_mismatch', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
    }

    let npcLife = null;
    if (req.npcLife !== undefined && req.npcLife !== null) {
      npcLife = readPlainRecord(req.npcLife, null, 32);
      if (!npcLife) {
        return rejectResident('invalid_npc_life_record', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
    } else if (opt.readNpcLife) {
      const fetched = safeCallPort(opt.readNpcLife, { worldId, residentId, actorId });
      if (!fetched.ok) {
        return rejectResident(fetched.reason, { worldId, residentId, actorId, authority });
      }
      if (fetched.value !== null) {
        npcLife = readPlainRecord(fetched.value, null, 32);
        if (!npcLife) {
          return rejectResident('invalid_npc_life_record', {
            worldId,
            residentId,
            actorId,
            authority,
          });
        }
      }
    }

    if (npcLife) {
      const lWorld = readOptionalExactString(npcLife, 'worldId');
      if (lWorld === false || (lWorld !== null && lWorld !== undefined && lWorld !== worldId)) {
        return rejectResident('cross_world_npc_life', { worldId, residentId, actorId, authority });
      }
      const lRes = readOptionalExactString(npcLife, 'residentId');
      if (lRes === false || !lRes) {
        return rejectResident('missing_resident_binding', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
      if (lRes !== residentId) {
        return rejectResident('impostor_resident_mismatch', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
    }

    let employment = null;
    if (req.employment !== undefined && req.employment !== null) {
      employment = readPlainRecord(req.employment, null, 32);
      if (!employment) {
        return rejectResident('invalid_employment_record', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
    } else if (opt.readEmployment) {
      const fetched = safeCallPort(opt.readEmployment, { worldId, residentId, actorId });
      if (!fetched.ok) {
        return rejectResident(fetched.reason, { worldId, residentId, actorId, authority });
      }
      if (fetched.value !== null) {
        employment = readPlainRecord(fetched.value, null, 32);
        if (!employment) {
          return rejectResident('invalid_employment_record', {
            worldId,
            residentId,
            actorId,
            authority,
          });
        }
      }
    }

    if (employment) {
      const eWorld = readOptionalExactString(employment, 'worldId');
      if (eWorld === false || (eWorld !== null && eWorld !== undefined && eWorld !== worldId)) {
        return rejectResident('cross_world_employment', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
      const eRes = readOptionalExactString(employment, 'residentId');
      if (eRes === false || !eRes) {
        return rejectResident('missing_resident_binding', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
      if (eRes !== residentId) {
        return rejectResident('impostor_resident_mismatch', {
          worldId,
          residentId,
          actorId,
          authority,
        });
      }
    }

    if (!residentRec && !npcLife && !employment) {
      return rejectResident('unbound_resident', { worldId, residentId, actorId, authority });
    }

    if (binding && binding.populationBound === false && residentRec) {
      return rejectResident('unbound_resident', { worldId, residentId, actorId, authority });
    }

    let location = null;
    if (req.location !== undefined && req.location !== null) {
      location = readPlainRecord(req.location, null, 24);
      if (!location) {
        return rejectResident('invalid_location', { worldId, residentId, actorId, authority });
      }
    }

    let observer = null;
    if (req.observer !== undefined && req.observer !== null) {
      observer = readPlainRecord(req.observer, null, 16);
      if (!observer) {
        return rejectResident('invalid_observer', { worldId, residentId, actorId, authority });
      }
    }

    let schedule = null;
    if (req.schedule !== undefined && req.schedule !== null) {
      schedule = readPlainRecord(req.schedule, null, 32);
      if (!schedule) {
        return rejectResident('invalid_schedule', { worldId, residentId, actorId, authority });
      }
    } else if (opt.readSchedule) {
      const fetched = safeCallPort(opt.readSchedule, {
        worldId,
        residentId,
        actorId,
        scheduleId: residentRec?.scheduleId ?? null,
      });
      if (!fetched.ok) {
        return rejectResident(fetched.reason, { worldId, residentId, actorId, authority });
      }
      if (fetched.value !== null) {
        schedule = readPlainRecord(fetched.value, null, 32);
        if (!schedule) {
          return rejectResident('invalid_schedule', { worldId, residentId, actorId, authority });
        }
      }
    } else if (residentRec?.currentSchedule && typeof residentRec.currentSchedule === 'object') {
      schedule = readPlainRecord(residentRec.currentSchedule, null, 32);
    }

    let duty = null;
    if (req.duty !== undefined && req.duty !== null) {
      duty = readPlainRecord(req.duty, null, 16);
      if (!duty) {
        return rejectResident('invalid_duty', { worldId, residentId, actorId, authority });
      }
      if (duty.onDuty !== undefined && typeof duty.onDuty !== 'boolean') {
        return rejectResident('invalid_duty', { worldId, residentId, actorId, authority });
      }
    }

    const resDomain =
      readSpatialCoord(location, 'domainId') ??
      readSpatialCoord(binding, 'domainId') ??
      readSpatialCoord(npcLife, 'domainId') ??
      readSpatialCoord(employment, 'domainId');
    const resFloor =
      readSpatialCoord(location, 'floorId') ??
      readSpatialCoord(binding, 'floorId') ??
      readSpatialCoord(npcLife, 'floorId') ??
      readSpatialCoord(employment, 'floorId');
    if (Number.isNaN(resDomain) || Number.isNaN(resFloor)) {
      return rejectResident('invalid_location', { worldId, residentId, actorId, authority });
    }

    if (observer) {
      const obsDomain = readSpatialCoord(observer, 'domainId');
      const obsFloor = readSpatialCoord(observer, 'floorId');
      if (Number.isNaN(obsDomain) || Number.isNaN(obsFloor)) {
        return rejectResident('invalid_observer', { worldId, residentId, actorId, authority });
      }
      if (obsDomain !== undefined && resDomain !== undefined && obsDomain !== resDomain) {
        return rejectResident('domain_mismatch', { worldId, residentId, actorId, authority });
      }
      if (obsFloor !== undefined && resFloor !== undefined && obsFloor !== resFloor) {
        return rejectResident('floor_mismatch', { worldId, residentId, actorId, authority });
      }
      if (observer.inRange === false) {
        return rejectResident('out_of_range', { worldId, residentId, actorId, authority });
      }
      if (observer.visible === false) {
        return rejectResident('occluded', { worldId, residentId, actorId, authority });
      }
    }

    if (req.isAlive === false) {
      return rejectResident('resident_unavailable', { worldId, residentId, actorId, authority });
    }
    const residentStatus =
      readOptionalExactString(schedule, 'status') ??
      readOptionalExactString(residentRec, 'status') ??
      'active';
    if (residentStatus === false || INACTIVE_RESIDENT_STATUSES.has(residentStatus)) {
      return rejectResident('resident_unavailable', { worldId, residentId, actorId, authority });
    }

    const stance = req.stance === undefined ? 'NEUTRAL' : req.stance;
    if (typeof stance !== 'string') {
      return rejectResident('invalid_stance', { worldId, residentId, actorId, authority });
    }
    if (stance === 'HOSTILE' || stance === 'FLEE') {
      return rejectResident('resident_hostile', { worldId, residentId, actorId, authority });
    }

    const controller = req.controller === undefined ? 'npc_ai' : req.controller;
    if (!isExactString(controller)) {
      return rejectResident('invalid_controller', { worldId, residentId, actorId, authority });
    }

    const knownMaterials = parseKnownMaterials(req.knownMaterials);
    if (knownMaterials === null) {
      return rejectResident('invalid_known_materials', { worldId, residentId, actorId, authority });
    }
    const speakerKey = explicitSpeakerId ?? actorId ?? residentId;
    const knownFactMaterials = parseKnownFacts(req.knownFacts, ceilingIndex, speakerKey);
    if (knownFactMaterials === null) {
      return rejectResident('invalid_known_facts', { worldId, residentId, actorId, authority });
    }

    let targetWorkplaceKind = null;
    if (req.targetWorkplaceKind !== undefined && req.targetWorkplaceKind !== null) {
      if (!isExactString(req.targetWorkplaceKind)) {
        return rejectResident('invalid_workplace_kind', { worldId, residentId, actorId, authority });
      }
      targetWorkplaceKind = req.targetWorkplaceKind;
    }
    let targetWorkplaceSlotId = null;
    if (req.targetWorkplaceSlotId !== undefined && req.targetWorkplaceSlotId !== null) {
      if (!isExactString(req.targetWorkplaceSlotId)) {
        return rejectResident('invalid_workplace_slot', { worldId, residentId, actorId, authority });
      }
      targetWorkplaceSlotId = req.targetWorkplaceSlotId;
    }

    const legacyHouseholdProfessionId = readOptionalExactString(residentRec, 'professionId') || null;
    const legacyOccupationId = readOptionalExactString(npcLife, 'occupationId') || null;
    const legacyStaffRoleId = readOptionalExactString(employment, 'roleId') || null;
    const rawDispId =
      req.dispositionProfessionId !== undefined && req.dispositionProfessionId !== null
        ? (isExactString(req.dispositionProfessionId) ? req.dispositionProfessionId : null)
        : legacyHouseholdProfessionId;

    const householdEntry = legacyHouseholdProfessionId
      ? catalog.resolve({ source: 'household', id: legacyHouseholdProfessionId })
      : null;
    const npcLifeEntry = legacyOccupationId
      ? catalog.resolve({ source: 'npc_life_occupation', id: legacyOccupationId })
      : null;
    const staffRoleEntry = legacyStaffRoleId
      ? catalog.resolve({ source: 'premises_staff_role', id: legacyStaffRoleId })
      : null;
    const dispositionEntry = rawDispId
      ? catalog.resolve({ source: 'actor_disposition', id: rawDispId })
      : null;

    let progressEntries = EMPTY_ARRAY;
    let progressRejectedReason = null;
    if (req.includeProgress === true) {
      let rawProgress = null;
      if (progressReader) {
        const fetched = safeCallPort(progressReader, {
          worldId,
          kind: 'resident',
          residentId,
          actorId,
        });
        if (!fetched.ok) {
          progressRejectedReason = fetched.reason;
        } else {
          rawProgress = fetched.value;
        }
      } else if (staticNpcProgress) {
        rawProgress = staticNpcProgress.get(worldId)?.get(residentId) ?? null;
      }
      if (progressRejectedReason === null && rawProgress !== null) {
        const parsed = parseNpcProgressEntries(rawProgress, worldId, residentId, catalog);
        if (!parsed.ok) {
          progressRejectedReason = parsed.reason;
        } else {
          progressEntries = parsed.entries;
        }
      }
    }

    const qualifiedSet = new Set();
    let isRetired = false;
    let seniority = null;
    let hasOccupiableQualification = false;
    let ambiguous = false;
    let primaryProfessionId = null;

    const inspectCraftSource = (entry) => {
      if (!entry || !entry.ok) return;
      if (entry.ambiguous === true || entry.kind === 'pending_review') {
        ambiguous = true;
      }
      const q = entry.qualification;
      if (!q) return;
      if (q.seniority === 'retired') {
        isRetired = true;
        seniority = 'retired';
      } else if (seniority === null && typeof q.seniority === 'string') {
        seniority = q.seniority;
      }
      if (q.canOccupyWorkplace === true) {
        hasOccupiableQualification = true;
      }
      if (q.grantsCraftSkill === true && (entry.kind === 'exact' || entry.kind === 'seniority')) {
        if (entry.professionId && catalog.getProfession(entry.professionId)) {
          qualifiedSet.add(entry.professionId);
          if (primaryProfessionId === null) primaryProfessionId = entry.professionId;
        }
      }
    };

    inspectCraftSource(householdEntry);
    inspectCraftSource(npcLifeEntry);
    // premises_staff_role and actor_disposition NEVER grant craft skills.
    if (staffRoleEntry?.ok && staffRoleEntry.qualification?.canOccupyWorkplace === true) {
      hasOccupiableQualification = true;
    }

    for (let i = 0; i < progressEntries.length; i += 1) {
      const p = progressEntries[i];
      if (p.rank >= 1 || p.experience > 0 || p.masteryFlags.length > 0) {
        qualifiedSet.add(p.professionId);
        if (primaryProfessionId === null) primaryProfessionId = p.professionId;
        hasOccupiableQualification = true;
      }
    }

    const qualifiedProfessionIds = Object.freeze([...qualifiedSet].sort(compareCodePoint));
    const hasCraftSkill = qualifiedProfessionIds.length > 0;
    const primaryProfDef = primaryProfessionId ? catalog.getProfession(primaryProfessionId) : null;
    const primaryGuidance = primaryProfessionId ? guidanceIndex.get(primaryProfessionId) ?? null : null;

    let legacyDisplayLabelZh = null;
    if (
      npcLife &&
      typeof npcLife.occupationLabelZh === 'string' &&
      isSafePublicText(npcLife.occupationLabelZh)
    ) {
      legacyDisplayLabelZh = npcLife.occupationLabelZh;
    } else if (legacyHouseholdProfessionId && CRAFT_PROFESSIONS_CATALOG[legacyHouseholdProfessionId]) {
      legacyDisplayLabelZh = CRAFT_PROFESSIONS_CATALOG[legacyHouseholdProfessionId].labelZh;
    } else if (
      residentRec &&
      typeof residentRec.roleZh === 'string' &&
      isSafePublicText(residentRec.roleZh)
    ) {
      legacyDisplayLabelZh = residentRec.roleZh;
    }

    let onDuty = false;
    let shiftState = 'unknown';
    let offDutyReason = null;

    if (NON_WORKING_RESIDENT_STATUSES.has(residentStatus)) {
      shiftState = 'unavailable';
      offDutyReason = 'resident_inactive';
    } else if (controller !== 'npc_ai') {
      shiftState = 'reassigned';
      offDutyReason = 'controller_not_npc_ai';
    } else if (duty?.onDuty === false) {
      shiftState = 'off_duty';
      offDutyReason = 'duty_off';
    } else if (duty?.onDuty === true) {
      onDuty = true;
      shiftState = 'on_duty';
    } else if (schedule) {
      if (schedule.isWorking === true) {
        onDuty = true;
        shiftState = 'on_duty';
      } else if (schedule.isWorking === false) {
        shiftState = 'off_duty';
        offDutyReason = 'schedule_off_duty';
      } else if (schedule.canLeave === false && schedule.locationKind === 'workplace') {
        onDuty = true;
        shiftState = 'on_duty';
      } else if (
        schedule.locationKind === 'home' ||
        schedule.locationKind === 'tavern' ||
        schedule.phaseId === 'night_rest'
      ) {
        shiftState = 'off_duty';
        offDutyReason = 'schedule_off_duty';
      } else {
        shiftState = 'unknown';
        offDutyReason = 'missing_shift_evidence';
      }
    } else if (employment && typeof employment.onDuty === 'boolean') {
      onDuty = employment.onDuty;
      shiftState = onDuty ? 'on_duty' : 'off_duty';
      offDutyReason = onDuty ? null : 'employment_off_duty';
    } else if (npcLife && typeof npcLife.routineStateId === 'string') {
      if (npcLife.isAsleepInBed === true) {
        shiftState = 'off_duty';
        offDutyReason = 'asleep';
      } else if (npcLife.isShelteringFromWeather === true) {
        shiftState = 'off_duty';
        offDutyReason = 'sheltering';
      } else if (ON_DUTY_NPC_LIFE_STATES.has(npcLife.routineStateId)) {
        onDuty = true;
        shiftState = 'on_duty';
      } else {
        shiftState = 'off_duty';
        offDutyReason = 'routine_off_duty';
      }
    } else {
      shiftState = 'unknown';
      offDutyReason = 'missing_shift_evidence';
    }

    const rawWpSlotCandidates = [
      targetWorkplaceSlotId,
      duty?.postSlotId,
      location?.workplaceSlotId,
      residentRec?.workplaceSlotId,
      employment?.assignedPlacementId,
      npcLife?.workPosAnchorId,
    ];
    for (let i = 0; i < rawWpSlotCandidates.length; i += 1) {
      const c = rawWpSlotCandidates[i];
      if (c !== undefined && c !== null && !isExactString(c)) {
        return rejectResident('invalid_workplace_slot', { worldId, residentId, actorId, authority });
      }
    }
    const workplaceSlotId = firstExactString(...rawWpSlotCandidates);

    let currentAnchorId = null;
    if (location && hasOwn(location, 'currentAnchorId') && location.currentAnchorId !== undefined) {
      if (location.currentAnchorId !== null && !isExactString(location.currentAnchorId)) {
        return rejectResident('invalid_location', { worldId, residentId, actorId, authority });
      }
      currentAnchorId = location.currentAnchorId;
    } else if (schedule && hasOwn(schedule, 'locationSlotId') && isExactString(schedule.locationSlotId)) {
      currentAnchorId = schedule.locationSlotId;
    } else if (employment?.onDuty === true && isExactString(employment.assignedPlacementId)) {
      currentAnchorId = employment.assignedPlacementId;
    } else if (npcLife && AT_STATION_NPC_LIFE_STATES.has(npcLife.routineStateId)) {
      currentAnchorId = firstExactString(npcLife.workPosAnchorId) ?? `work_${legacyOccupationId ?? 'station'}`;
    }

    let atWorkplace = false;
    let workplaceDenialReason = null;
    const wpDomain = readSpatialCoord(location, 'workplaceDomainId');
    const wpFloor = readSpatialCoord(location, 'workplaceFloorId');
    if (Number.isNaN(wpDomain) || Number.isNaN(wpFloor)) {
      return rejectResident('invalid_location', { worldId, residentId, actorId, authority });
    }
    if (wpDomain !== undefined && resDomain !== undefined && wpDomain !== resDomain) {
      workplaceDenialReason = 'workplace_domain_mismatch';
    } else if (wpFloor !== undefined && resFloor !== undefined && wpFloor !== resFloor) {
      workplaceDenialReason = 'workplace_floor_mismatch';
    } else if (workplaceSlotId && currentAnchorId) {
      if (workplaceSlotId === currentAnchorId) {
        atWorkplace = true;
      } else {
        workplaceDenialReason = 'not_at_workplace';
      }
    } else if (workplaceSlotId && !currentAnchorId) {
      workplaceDenialReason = 'not_at_workplace';
    } else if (!workplaceSlotId) {
      if (npcLife && AT_STATION_NPC_LIFE_STATES.has(npcLife.routineStateId)) {
        atWorkplace = true;
      } else {
        workplaceDenialReason = 'missing_workplace_slot';
      }
    }

    let workplaceFit = null;
    if (targetWorkplaceKind !== null) {
      if (!hasCraftSkill || isRetired) {
        workplaceFit = false;
      } else {
        let matched = false;
        for (let i = 0; i < qualifiedProfessionIds.length; i += 1) {
          const g = guidanceIndex.get(qualifiedProfessionIds[i]);
          if (g && g.workplaceSlotKinds.includes(targetWorkplaceKind)) {
            matched = true;
            break;
          }
        }
        workplaceFit = matched;
      }
    }

    const canOccupyByQualification = hasOccupiableQualification && !isRetired;
    let postDenialReason = null;
    if (isRetired) {
      postDenialReason = 'retired_cannot_occupy_workplace';
    } else if (ambiguous && !hasCraftSkill) {
      postDenialReason = 'ambiguous_legacy_occupation';
    } else if (!canOccupyByQualification) {
      postDenialReason = 'cannot_occupy_workplace';
    } else if (!onDuty) {
      postDenialReason = offDutyReason ?? 'not_on_duty';
    } else if (!atWorkplace) {
      postDenialReason = workplaceDenialReason ?? 'not_at_workplace';
    } else if (workplaceFit === false) {
      postDenialReason = 'workplace_kind_mismatch';
    } else if (!hasCraftSkill) {
      postDenialReason = 'role_only_no_craft_skill';
    }

    const canOccupyWorkplace =
      canOccupyByQualification && onDuty && atWorkplace && workplaceFit !== false;
    const canOccupyCraftWorkshop = canOccupyWorkplace && hasCraftSkill;
    const canProvidePostCapability = canOccupyCraftWorkshop && postDenialReason === null;

    const availableForInteraction =
      schedule?.availableForInteraction !== false &&
      schedule?.phaseId !== 'night_rest' &&
      npcLife?.isAsleepInBed !== true &&
      npcLife?.isShelteringFromWeather !== true &&
      !NON_WORKING_RESIDENT_STATUSES.has(residentStatus);

    const canAdviseRetired =
      isRetired &&
      hasCraftSkill &&
      availableForInteraction &&
      primaryProfDef !== null;
    const canAdviseOnDuty = canProvidePostCapability && availableForInteraction && primaryProfDef !== null;

    const adviceMode = canAdviseOnDuty
      ? 'on_duty_post'
      : canAdviseRetired
        ? 'retired_craft_talk'
        : 'none';
    const canAdviseCraft = adviceMode !== 'none';
    const canExplainMaterialUse = canAdviseCraft;
    const canMatchWorkshop = canProvidePostCapability && workplaceFit !== false;

    const hints = primaryProfDef
      ? buildCraftHints({
          professionId: primaryProfessionId,
          profDef: primaryProfDef,
          guidance: primaryGuidance,
          adviceMode,
          knownMaterials,
          knownFactMaterials,
          canMatchWorkshop,
          workplaceFit,
        })
      : EMPTY_ARRAY;

    const displayMode =
      ambiguous && !hasCraftSkill
        ? 'legacy_only'
        : hasCraftSkill
          ? isRetired
            ? 'retired_craft'
            : 'canonical_craft'
          : legacyDisplayLabelZh
            ? 'legacy_only'
            : 'none';

    const hasVerifiedProgress = progressEntries.length > 0;
    const primaryProgress = primaryProfessionId
      ? progressEntries.find((p) => p.professionId === primaryProfessionId) ?? null
      : null;

    const normalizedEmployment = employment
      ? Object.freeze({
          staffId: readOptionalExactString(employment, 'staffId') || null,
          premisesId: readOptionalExactString(employment, 'premisesId') || null,
          roleId: legacyStaffRoleId,
          assignedPlacementId: readOptionalExactString(employment, 'assignedPlacementId') || null,
          onDuty: employment.onDuty === true,
          recruitmentMode: readOptionalExactString(employment, 'recruitmentMode') || null,
        })
      : null;

    return Object.freeze({
      ok: true,
      reason: null,
      worldId,
      residentId,
      actorId,
      enabled: true,
      authority,
      bound: true,
      isAlive: true,
      isRetired,
      seniority,
      ambiguous,
      displayMode,
      legacyDisplayLabelZh,
      legacyHouseholdProfessionId,
      legacyOccupationId,
      legacyStaffRoleId,
      legacyDispositionProfessionId: rawDispId,
      primaryProfessionId,
      primaryProfessionLabelZh: primaryProfDef ? primaryProfDef.labelZh : null,
      qualifiedProfessionIds,
      hasCraftSkill,
      onDuty,
      shiftState,
      offDutyReason,
      atWorkplace,
      workplaceSlotId,
      currentAnchorId,
      workplaceDenialReason,
      canOccupyWorkplace,
      canOccupyCraftWorkshop,
      canProvidePostCapability,
      postDenialReason,
      workplaceFit,
      canAdviseCraft,
      canExplainMaterialUse,
      canMatchWorkshop,
      adviceMode,
      sources: Object.freeze({
        household: householdEntry,
        npcLifeOccupation: npcLifeEntry,
        premisesStaffRole: staffRoleEntry,
        actorDisposition: dispositionEntry,
      }),
      employment: normalizedEmployment,
      hasVerifiedProgress,
      experience: primaryProgress ? primaryProgress.experience : null,
      rank: primaryProgress ? primaryProgress.rank : null,
      progressSource: hasVerifiedProgress
        ? 'world_resident_progress'
        : hasCraftSkill
          ? 'legacy_identity_no_xp'
          : 'none',
      progress: progressEntries,
      progressRejectedReason,
      hints,
      readOnly: true,
      sideEffects: READ_ONLY_SIDE_EFFECTS,
    });
  }

  function queryResident(request) {
    if (request === null || typeof request !== 'object' || Array.isArray(request)) {
      return rejectResident('invalid_query');
    }
    if (hasUnknownKey(request, QUERY_RESIDENT_KEYS)) {
      return rejectResident('unknown_query_key');
    }
    const req = readPlainRecord(request, QUERY_RESIDENT_KEYS, 40);
    if (!req) return rejectResident('invalid_query');
    return queryResidentInternal(req, 0, null);
  }

  function buildDialogueHints(request) {
    if (request === null || typeof request !== 'object' || Array.isArray(request)) {
      return rejectHints('invalid_query');
    }
    if (hasUnknownKey(request, DIALOGUE_HINT_KEYS)) {
      return rejectHints('unknown_query_key');
    }
    const req = readPlainRecord(request, DIALOGUE_HINT_KEYS, 44);
    if (!req) return rejectHints('invalid_query');

    const ceiling = req.ceiling === undefined ? 'L1' : req.ceiling;
    const ceilingIndex = VALID_CEILINGS.indexOf(ceiling);
    if (ceilingIndex < 0) return rejectHints('invalid_ceiling');

    let speakerActorId = null;
    if (req.speakerActorId !== undefined && req.speakerActorId !== null) {
      if (!isExactString(req.speakerActorId)) return rejectHints('invalid_actor_id');
      speakerActorId = req.speakerActorId;
    }

    const inner = { ...req };
    delete inner.ceiling;
    delete inner.speakerActorId;

    const profile = queryResidentInternal(inner, ceilingIndex, speakerActorId);
    if (!profile.ok) {
      return rejectHints(profile.reason, {
        worldId: profile.worldId,
        residentId: profile.residentId,
        actorId: profile.actorId,
      });
    }

    if (profile.adviceMode === 'none' || profile.hints.length === 0) {
      return Object.freeze({
        ok: true,
        reason: profile.postDenialReason,
        worldId: profile.worldId,
        residentId: profile.residentId,
        actorId: profile.actorId,
        adviceMode: profile.adviceMode,
        canAdviseCraft: profile.canAdviseCraft,
        canProvidePostCapability: profile.canProvidePostCapability,
        canOccupyWorkplace: profile.canOccupyWorkplace,
        legacyDisplayLabelZh: profile.legacyDisplayLabelZh,
        summaryZh: null,
        hints: EMPTY_ARRAY,
        facts: EMPTY_ARRAY,
        options: EMPTY_ARRAY,
        readOnly: true,
        sideEffects: READ_ONLY_SIDE_EFFECTS,
      });
    }

    const knownById = speakerActorId ?? profile.actorId ?? profile.residentId;
    const facts = [];
    const optionsList = [];
    for (let i = 0; i < profile.hints.length; i += 1) {
      const h = profile.hints[i];
      if (!isSafePublicText(h.lineZh)) continue;
      facts.push(
        Object.freeze({
          id: h.id,
          layer: 'L1',
          lineZh: h.lineZh,
          knownBy: Object.freeze([knownById]),
          requiredFlags: EMPTY_ARRAY,
        })
      );
      optionsList.push(
        Object.freeze({
          id: h.id,
          factId: h.id,
          labelZh: h.labelZh,
        })
      );
    }

    return Object.freeze({
      ok: true,
      reason: profile.postDenialReason,
      worldId: profile.worldId,
      residentId: profile.residentId,
      actorId: profile.actorId,
      adviceMode: profile.adviceMode,
      canAdviseCraft: profile.canAdviseCraft,
      canProvidePostCapability: profile.canProvidePostCapability,
      canOccupyWorkplace: profile.canOccupyWorkplace,
      legacyDisplayLabelZh: profile.legacyDisplayLabelZh,
      summaryZh: profile.hints[0]?.lineZh ?? null,
      hints: profile.hints,
      facts: Object.freeze(facts),
      options: Object.freeze(optionsList),
      readOnly: true,
      sideEffects: READ_ONLY_SIDE_EFFECTS,
    });
  }

  function matchStaffRole(request) {
    if (request === null || typeof request !== 'object' || Array.isArray(request)) {
      return rejectStaffMatch('invalid_query');
    }
    if (hasUnknownKey(request, MATCH_STAFF_KEYS)) {
      return rejectStaffMatch('unknown_query_key');
    }
    const req = readPlainRecord(request, MATCH_STAFF_KEYS, 16);
    if (!req) return rejectStaffMatch('invalid_query');

    if (req.passport !== undefined || req.passportId !== undefined) {
      return rejectStaffMatch('passport_not_allowed');
    }
    if (req.enabled === false) {
      return rejectStaffMatch('professions_disabled', {
        roleId: isExactString(req.roleId) ? req.roleId : null,
        premisesId: isExactString(req.premisesId) ? req.premisesId : null,
      });
    }
    if (req.enabled !== undefined && typeof req.enabled !== 'boolean') {
      return rejectStaffMatch('invalid_enabled_flag');
    }

    const authority = req.authority === undefined ? 'solo' : req.authority;
    if (typeof authority !== 'string' || !VALID_AUTHORITIES.has(authority)) {
      return rejectStaffMatch('invalid_authority');
    }
    if (authority === 'guest') {
      return rejectStaffMatch('guest_authority', {
        roleId: isExactString(req.roleId) ? req.roleId : null,
        premisesId: isExactString(req.premisesId) ? req.premisesId : null,
      });
    }
    if (req.inRoom === true) {
      return rejectStaffMatch('in_multiplayer_room', {
        roleId: isExactString(req.roleId) ? req.roleId : null,
        premisesId: isExactString(req.premisesId) ? req.premisesId : null,
      });
    }

    const worldId = req.worldId === undefined ? defaultWorldId : req.worldId;
    if (!isExactString(worldId)) {
      return rejectStaffMatch('missing_world_id');
    }

    let premisesId = null;
    if (req.premisesId !== undefined && req.premisesId !== null) {
      if (!isExactString(req.premisesId)) {
        return rejectStaffMatch('invalid_premises_id', { worldId });
      }
      premisesId = req.premisesId;
    }

    if (!isExactString(req.roleId)) {
      return rejectStaffMatch('invalid_staff_role', { worldId, premisesId });
    }
    const roleId = req.roleId;
    const roleEntry = catalog.resolve({ source: 'premises_staff_role', id: roleId });
    if (!roleEntry?.ok) {
      return rejectStaffMatch(
        roleEntry?.reason === 'unmapped_id' ? 'unmapped_staff_role' : (roleEntry?.reason ?? 'invalid_staff_role'),
        { worldId, premisesId, roleId }
      );
    }

    if (req.candidate === null || typeof req.candidate !== 'object' || Array.isArray(req.candidate)) {
      return rejectStaffMatch('missing_candidate', { worldId, premisesId, roleId, roleKind: roleEntry.kind });
    }
    const cand = readPlainRecord(req.candidate, QUERY_RESIDENT_KEYS, 40);
    if (!cand) {
      return rejectStaffMatch('invalid_candidate', { worldId, premisesId, roleId, roleKind: roleEntry.kind });
    }
    if (cand.passport !== undefined || cand.passportId !== undefined) {
      return rejectStaffMatch('passport_not_allowed', { worldId, premisesId, roleId, roleKind: roleEntry.kind });
    }
    if (!isExactString(cand.residentId)) {
      return rejectStaffMatch('missing_resident_binding', {
        worldId,
        premisesId,
        roleId,
        roleKind: roleEntry.kind,
      });
    }

    const profile = queryResidentInternal(
      {
        ...cand,
        enabled: true,
        authority,
        inRoom: false,
        worldId,
        includeProgress: true,
        ...(req.observer !== undefined && cand.observer === undefined ? { observer: req.observer } : null),
      },
      0,
      null
    );

    if (!profile.ok) {
      return rejectStaffMatch(profile.reason, {
        worldId,
        residentId: cand.residentId,
        premisesId,
        roleId,
        roleKind: roleEntry.kind,
      });
    }

    const requiredProfessions = roleEntry.qualification?.requiredProfessions ?? EMPTY_ARRAY;
    const candidateProfessions = roleEntry.qualification?.candidateProfessions ?? EMPTY_ARRAY;
    const heldSet = new Set(profile.qualifiedProfessionIds);
    const missingProfessions = requiredProfessions.filter((id) => !heldSet.has(id));
    const matchedProfessions = sortUniqueStrings(
      [...requiredProfessions, ...candidateProfessions].filter((id) => heldSet.has(id))
    );

    const reasons = [];
    if (profile.isRetired) {
      reasons.push('retired_cannot_occupy_workplace');
    } else if (
      profile.sources.household?.ok &&
      profile.sources.household.qualification?.canOccupyWorkplace === false
    ) {
      reasons.push('cannot_occupy_workplace');
    }

    if (
      premisesId !== null &&
      profile.employment?.premisesId &&
      profile.employment.premisesId !== premisesId
    ) {
      reasons.push('already_employed_elsewhere');
    }

    if (req.requireOnDuty !== false && !profile.onDuty) {
      reasons.push(profile.offDutyReason ?? 'not_on_duty');
    }
    if (req.requireWorkplaceSlot === true && !profile.atWorkplace) {
      reasons.push(profile.workplaceDenialReason ?? 'not_at_workplace');
    }

    if (
      profile.ambiguous &&
      !profile.hasCraftSkill &&
      (requiredProfessions.length > 0 || roleEntry.ambiguous === true)
    ) {
      reasons.push('ambiguous_legacy_occupation');
    }
    if (missingProfessions.length > 0) {
      reasons.push('missing_required_profession');
    }
    if (
      roleEntry.ambiguous === true &&
      requiredProfessions.length === 0 &&
      candidateProfessions.length > 0 &&
      matchedProfessions.length === 0
    ) {
      reasons.push('missing_candidate_profession');
    }

    const eligible = reasons.length === 0;
    const primaryReason = reasons[0] ?? null;

    let summaryZh;
    if (eligible) {
      summaryZh =
        matchedProfessions.length > 0
          ? '该居民具备所需工艺资格且当前可值守该岗位。'
          : '该居民当前可值守此店员岗位，岗位本身不授予工艺资格。';
    } else if (primaryReason === 'retired_cannot_occupy_workplace') {
      summaryZh = '该居民已退休，不可占用店员或工坊工位。';
    } else if (
      primaryReason === 'missing_required_profession' ||
      primaryReason === 'missing_candidate_profession'
    ) {
      summaryZh = '该居民缺少该岗位所需的工艺资格。';
    } else if (primaryReason === 'ambiguous_legacy_occupation') {
      summaryZh = '旧工种归属待核，暂不自动认定为该岗位合格人选。';
    } else if (primaryReason === 'already_employed_elsewhere') {
      summaryZh = '该居民已在别处铺面任职，无法重复占岗。';
    } else {
      summaryZh = '该居民当前不在可值守班次或工位，暂不符合上岗条件。';
    }

    return Object.freeze({
      ok: true,
      eligible,
      reason: primaryReason,
      reasons: Object.freeze(reasons),
      worldId,
      residentId: profile.residentId,
      premisesId,
      roleId,
      roleKind: roleEntry.kind,
      preservesLegacyRole: true,
      grantsCraftSkill: false,
      autoHired: false,
      contractSigned: false,
      requiredProfessions,
      candidateProfessions,
      matchedProfessions: Object.freeze(matchedProfessions),
      missingProfessions: Object.freeze(missingProfessions),
      onDuty: profile.onDuty,
      isRetired: profile.isRetired,
      qualifiedProfessionIds: profile.qualifiedProfessionIds,
      legacyHouseholdProfessionId: profile.legacyHouseholdProfessionId,
      legacyOccupationId: profile.legacyOccupationId,
      summaryZh,
      readOnly: true,
      sideEffects: READ_ONLY_SIDE_EFFECTS,
    });
  }

  /**
   * Zero-numeric projection for `HiddenAffinityAndNpcLifeAI` UI-safe surfaces.
   */
  function resolveNpcLifeOccupation(request) {
    const rejectLife = (reason, occId = null, occLabelZh = null) =>
      Object.freeze({
        ok: false,
        bound: false,
        reason,
        occupationId: occId,
        occupationLabelZh: occLabelZh,
        professionId: null,
        professionLabelZh: null,
        kind: null,
        ambiguous: false,
        displayMode: occLabelZh ? 'legacy_only' : 'none',
        displayLabelZh: occLabelZh,
        grantsCraftSkill: false,
        canOccupyWorkplace: false,
        canProvidePostCapability: false,
        canAdviseCraft: false,
        onDuty: false,
        readOnly: true,
        sideEffects: READ_ONLY_SIDE_EFFECTS,
      });

    if (request === null || typeof request !== 'object' || Array.isArray(request)) {
      return rejectLife('invalid_query');
    }
    if (hasUnknownKey(request, NPC_LIFE_QUERY_KEYS)) {
      return rejectLife('unknown_query_key');
    }
    const req = readPlainRecord(request, NPC_LIFE_QUERY_KEYS, 20);
    if (!req) return rejectLife('invalid_query');

    const occId = isExactString(req.occupationId) ? req.occupationId : null;
    const occLabelZh =
      typeof req.occupationLabelZh === 'string' && isSafePublicText(req.occupationLabelZh)
        ? req.occupationLabelZh
        : null;

    if (req.enabled === false) {
      return rejectLife('professions_disabled', occId, occLabelZh);
    }
    const authority = req.authority === undefined ? 'solo' : req.authority;
    if (authority === 'guest') {
      return rejectLife('guest_authority', occId, occLabelZh);
    }
    if (req.inRoom === true) {
      return rejectLife('in_multiplayer_room', occId, occLabelZh);
    }
    if (!occId) {
      return rejectLife('invalid_occupation_id', null, occLabelZh);
    }

    const entry = catalog.resolve({ source: 'npc_life_occupation', id: occId });
    if (!entry?.ok) {
      return rejectLife(entry?.reason ?? 'unmapped_id', occId, occLabelZh);
    }

    const residentId = isExactString(req.residentId) ? req.residentId : null;
    const worldId = req.worldId === undefined ? defaultWorldId : req.worldId;
    if (!residentId || req.explicitBinding !== true) {
      return Object.freeze({
        ok: true,
        bound: false,
        reason: 'missing_resident_binding',
        occupationId: occId,
        occupationLabelZh: occLabelZh,
        professionId: null,
        professionLabelZh: null,
        kind: entry.kind,
        ambiguous: entry.ambiguous,
        displayMode: 'legacy_only',
        displayLabelZh: occLabelZh,
        grantsCraftSkill: false,
        canOccupyWorkplace: false,
        canProvidePostCapability: false,
        canAdviseCraft: false,
        onDuty: false,
        readOnly: true,
        sideEffects: READ_ONLY_SIDE_EFFECTS,
      });
    }

    const profile = queryResidentInternal(
      {
        enabled: true,
        authority,
        inRoom: false,
        worldId,
        residentId,
        npcLife: {
          residentId,
          worldId: isExactString(worldId) ? worldId : undefined,
          ...(isExactString(req.npcId) ? { npcId: req.npcId } : null),
          occupationId: occId,
          ...(occLabelZh ? { occupationLabelZh: occLabelZh } : null),
          ...(typeof req.routineStateId === 'string' ? { routineStateId: req.routineStateId } : null),
          ...(typeof req.isAsleepInBed === 'boolean' ? { isAsleepInBed: req.isAsleepInBed } : null),
          ...(typeof req.isShelteringFromWeather === 'boolean'
            ? { isShelteringFromWeather: req.isShelteringFromWeather }
            : null),
          ...(isExactString(req.workPosAnchorId) ? { workPosAnchorId: req.workPosAnchorId } : null),
          ...(req.domainId !== undefined ? { domainId: req.domainId } : null),
          ...(req.floorId !== undefined ? { floorId: req.floorId } : null),
        },
        ...(req.observer !== undefined ? { observer: req.observer } : null),
      },
      0,
      null
    );

    if (!profile.ok) {
      return rejectLife(profile.reason, occId, occLabelZh);
    }

    const isAmbiguous = entry.ambiguous === true || entry.kind === 'pending_review';
    const canonicalProfId = isAmbiguous ? null : profile.primaryProfessionId;
    const canonicalLabelZh = isAmbiguous ? null : profile.primaryProfessionLabelZh;

    return Object.freeze({
      ok: true,
      bound: true,
      reason: profile.postDenialReason,
      occupationId: occId,
      occupationLabelZh: occLabelZh,
      professionId: canonicalProfId,
      professionLabelZh: canonicalLabelZh,
      kind: entry.kind,
      ambiguous: isAmbiguous,
      displayMode: isAmbiguous || !canonicalProfId ? 'legacy_only' : profile.displayMode,
      displayLabelZh: isAmbiguous || !canonicalLabelZh ? occLabelZh : canonicalLabelZh,
      grantsCraftSkill: profile.hasCraftSkill,
      canOccupyWorkplace: profile.canOccupyWorkplace,
      canProvidePostCapability: profile.canProvidePostCapability,
      canAdviseCraft: profile.canAdviseCraft,
      onDuty: profile.onDuty,
      readOnly: true,
      sideEffects: READ_ONLY_SIDE_EFFECTS,
    });
  }

  return Object.freeze({
    version: 1,
    catalog,
    resolveSource,
    queryResident,
    buildDialogueHints,
    matchStaffRole,
    resolveNpcLifeOccupation,
  });
}
