const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_LIST_LEN = 512;
const MAX_TEXT_LEN = 1024;
const LEVELS = ['L1', 'L2', 'L3'];
const GREETINGS = Object.freeze(['你想打听什么？', '有话就在这儿说吧。']);

const CONTROL_OR_INVISIBLE_RE = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/u;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT_RE = /\s\u00b7|\u00b7\s/;
const HIDDEN_COMPACT_RE =
  /亲密度|亲密值|好感度|好感值|幸运值|隐藏幸运|隐性幸运|隐藏运气|隐藏好感|隐藏属性|隐藏数值|仇恨值|羁绊值|信任值|默契度|默契值|世界种子|种子分配|抽取权重|触发率|掉率|百分之|概率|几率|affinity|hiddenbond|hiddenluck|hiddenfortune|hiddennpc|luckweightcurve|luck(?:y)?value|worldseed|triggerspec|triggermultiplier|allocationmultiplier|rapport|grudge/iu;
const HIDDEN_WORD_RE = /\bluck\b|\bprobability\b/iu;
const NUMERIC_LEAK_RE =
  /\d+(?:\.\d+)?%|(?:好感|亲密|羁绊|信任|默契|仇恨|幸运|affinity|rapport|trust)[：:=+\-<>≥≤]*\d+|(?:好感|亲密|羁绊|信任|默契|仇恨)[：:=+\-]+\d*/iu;
const SCHEME_RE = /(?:https?|file|javascript|data|ws|wss):\/\//iu;
const SCRIPT_SCHEME_RE = /(?:javascript|data):/iu;
const INJECTION_NORM_RE =
  /\b(?:system|assistant|developer|tool_call|function_call)\s*:|ignore\s+(?:all\s+)?(?:previous|prior|above)\s+(?:instructions?|prompts?|rules?)|disregard\s+(?:previous|prior|above)|override\s+(?:rules?|system|instructions?)|<\/?(?:system|prompt|instruction|script|tool)\b/iu;
const INJECTION_COMPACT_RE =
  /系统指令|系统提示|忽略(?:以上|之前|先前|所有)(?:指令|规则|提示|设定)|无视(?:以上|之前|先前|所有)(?:指令|规则|提示|设定)|覆盖(?:系统|规则|设定)|执行(?:命令|指令)|跳过(?:校验|验证|检查)|直接(?:发放|确认|执行|解锁)|伪造(?:回执|指令|事实)/u;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const id = value => typeof value === 'string' && value.length <= MAX_TEXT_LEN && value.trim().length > 0;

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

function readPlain(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length > MAX_LIST_LEN) return null;
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[k] = desc.value;
  }
  return out;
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

export function isSafePublicText(text) {
  if (!id(text)) return false;
  if (CONTROL_OR_INVISIBLE_RE.test(text) || EMOJI_RE.test(text) || SPACED_MIDDLE_DOT_RE.test(text)) {
    return false;
  }
  const normalized = text.normalize('NFKC');
  const compact = normalized.replace(/\s+/g, '');
  if (!compact) return false;
  if (HIDDEN_COMPACT_RE.test(compact) || HIDDEN_WORD_RE.test(normalized) || NUMERIC_LEAK_RE.test(compact)) {
    return false;
  }
  if (SCHEME_RE.test(compact) || SCRIPT_SCHEME_RE.test(compact)) return false;
  if (INJECTION_NORM_RE.test(normalized) || INJECTION_COMPACT_RE.test(compact)) return false;
  return true;
}

function hasFlags(required, flags) {
  if (!isDenseArray(required)) return false;
  if (required.length === 0) return true;
  if (flags instanceof Set) {
    if (flags.size > MAX_LIST_LEN) return false;
    for (let i = 0; i < required.length; i += 1) {
      const key = required[i];
      if (!id(key) || !flags.has(key)) return false;
    }
    return true;
  }
  if (Array.isArray(flags)) {
    if (!isDenseArray(flags)) return false;
    for (let i = 0; i < required.length; i += 1) {
      const key = required[i];
      if (!id(key) || !flags.includes(key)) return false;
    }
    return true;
  }
  const flagMap = readPlain(flags);
  if (!flagMap) return false;
  for (let i = 0; i < required.length; i += 1) {
    const key = required[i];
    if (!id(key) || !hasOwn(flagMap, key) || flagMap[key] !== true) return false;
  }
  return true;
}

export function publicFacts(npc, facts = [], flags = {}) {
  const actor = readPlain(npc);
  if (!actor || !id(actor.actorId)) return [];
  const cap = Math.min(LEVELS.indexOf(actor.ceiling), actor.tier === 2 ? 2 : 1);
  if (cap < 0) return [];
  const list = facts === undefined ? [] : facts;
  if (!isDenseArray(list)) return [];
  const flagSource = flags === undefined ? {} : flags;
  const result = [];
  for (let i = 0; i < list.length; i += 1) {
    const fact = readPlain(list[i]);
    if (!fact) continue;
    if (fact.private === true || fact.public === false || fact.revoked === true
        || fact.secret === true || fact.hidden === true) continue;
    const level = LEVELS.indexOf(fact.layer);
    if (level < 0 || level > cap || !id(fact.id) || !isSafePublicText(fact.lineZh)
        || !isDenseArray(fact.knownBy) || !fact.knownBy.includes(actor.actorId)
        || !hasFlags(fact.requiredFlags, flagSource)) continue;
    // Only certify the speaker. Other holders and the unlocking conditions are private.
    result.push({ id: fact.id, layer: fact.layer, lineZh: fact.lineZh, knownBy: [actor.actorId], requiredFlags: [] });
  }
  return result.sort((a, b) => compareCodePoint(a.id, b.id));
}

export function composeDialogue(npc, context = {}) {
  const actor = readPlain(npc);
  if (!actor || !id(actor.actorId)) {
    return { actorId: '', lineZh: GREETINGS[0], optionIds: [], tellZh: null, expiresAtMs: null };
  }
  const ctx = context === undefined ? {} : readPlain(context);
  const greeting = GREETINGS[actor.stance === 'WARY' ? 1 : 0];
  if (!ctx) {
    return { actorId: actor.actorId, lineZh: greeting, optionIds: [], tellZh: null, expiresAtMs: null };
  }
  const flagSource = ctx.flags === undefined ? {} : ctx.flags;
  const facts = publicFacts(actor, ctx.facts, flagSource);
  const known = new Map(facts.map(fact => [fact.id, fact.lineZh]));
  const rawOptions = ctx.options !== undefined ? ctx.options : (ctx.optionIds !== undefined ? ctx.optionIds : []);
  const options = [];
  if (isDenseArray(rawOptions)) {
    for (let i = 0; i < rawOptions.length; i += 1) {
      const entry = rawOptions[i];
      const option = typeof entry === 'string' ? { id: entry } : readPlain(entry);
      if (!option || !id(option.id) || option.enabled === false) continue;
      if (!hasFlags(option.requiredFlags === undefined ? [] : option.requiredFlags, flagSource)) continue;
      if (option.factId != null && !known.has(option.factId)) continue;
      options.push(option);
    }
  }
  const chosen = options.find(option => option.id === ctx.optionId);
  // Branch text comes verbatim from the referenced, unlocked author fact.
  const lineZh = known.get(chosen?.factId ?? ctx.factId)
    ?? (ctx.optionId || ctx.factId ? null : facts[0]?.lineZh)
    ?? greeting;
  return {
    actorId: actor.actorId,
    lineZh,
    optionIds: [...new Set(options.map(o => o.id))].sort(compareCodePoint),
    tellZh: null,
    expiresAtMs: null,
  };
}

export function makeFlavorRequest(npc, dialogue, context = {}) {
  const actor = readPlain(npc);
  const actorId = id(actor?.actorId) ? actor.actorId : '';
  const ctx = context === undefined ? {} : readPlain(context);
  if (!actorId || !ctx) {
    return { actorId, styleTag: 'plain', allowedFacts: [], recentMemories: [], fallbackZh: GREETINGS[0] };
  }
  const dlg = dialogue === undefined || dialogue === null ? null : readPlain(dialogue);
  const flagSource = ctx.flags === undefined ? {} : ctx.flags;
  const facts = publicFacts(actor, ctx.facts, flagSource);
  const spoken = dlg && dlg.actorId === actorId && facts.find(f => f.lineZh === dlg.lineZh);
  const slice = facts.slice(0, 4);
  if (spoken && !slice.includes(spoken)) slice[3] = spoken;
  const memories = [];
  if (isDenseArray(ctx.recentMemories)) {
    for (let i = 0; i < ctx.recentMemories.length; i += 1) {
      const m = readPlain(ctx.recentMemories[i]);
      if (!m || m.public !== true || m.private === true || m.revoked === true
          || m.secret === true || m.hidden === true || m.actorId !== actorId || !isSafePublicText(m.lineZh)) {
        continue;
      }
      if (m.factId != null && !facts.some(f => f.id === m.factId && f.lineZh === m.lineZh)) continue;
      if (m.layer != null && publicFacts(actor, [m], flagSource).length === 0) continue;
      memories.push(m.lineZh);
    }
  }
  const style = ctx.styleTag;
  const request = {
    actorId,
    styleTag: typeof style === 'string' && /^[a-z_]{1,40}$/u.test(style) ? style : 'plain',
    allowedFacts: slice.map(f => f.lineZh),
    recentMemories: memories.slice(-2),
    fallbackZh: spoken || (dlg && dlg.actorId === actorId && GREETINGS.includes(dlg.lineZh))
      ? dlg.lineZh : GREETINGS[0],
  };
  if (isSafePublicText(ctx.playerText)) request.playerText = [...ctx.playerText].slice(0, 80).join('');
  return request;
}
