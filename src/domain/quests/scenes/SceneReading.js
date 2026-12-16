import { assertZeroAffinityExposure } from '../DialogueSession.js';
import { publicCopy } from '../seed/QuestVoice.js';

const fields = ['questId', 'stageId', 'when', 'textZh'];
const identifier = value => typeof value === 'string' && /^[a-z][a-z0-9_]{0,95}$/.test(value);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value) &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value));

function check(ok, reason) {
  if (!ok) throw new TypeError('Scene reading: ' + reason);
}

// Read only data properties. In particular, never run an author-supplied
// iterator, accessor or toJSON while compiling a supplement.
function field(row, key) {
  const desc = Object.getOwnPropertyDescriptor(row, key);
  if (!desc) return undefined;
  check(desc.enumerable && Object.hasOwn(desc, 'value'), 'expected data at ' + key);
  return desc.value;
}

function* records(rows, name) {
  check(Array.isArray(rows) && Reflect.ownKeys(rows).length === rows.length + 1, 'invalid ' + name);
  for (let i = 0; i < rows.length; i++) {
    const row = field(rows, i);
    check(record(row), 'invalid ' + name + '[' + i + ']');
    yield row;
  }
}

function index(rows, name) {
  const byId = new Map();
  for (const row of records(rows, name)) {
    const id = field(row, 'id');
    check(identifier(id), 'invalid ' + name + ' id');
    check(!byId.has(id), 'duplicate ' + name + ' id ' + id);
    byId.set(id, row);
  }
  return byId;
}

// Ignore differences in typesetting for comparison only. Keep the approved
// wording, spacing and punctuation intact in the compiled page.
const compact = text => text.normalize('NFKC').replace(/[\p{P}\s]/gu, '');

function inspectQuest(quest) {
  const stages = index(field(quest, 'stages'), 'stage');
  check(stages.size && !stages.has('expired'), 'missing stages or reserved expiry');
  const passages = [];
  function protect(owner, row, keys) {
    for (const key of keys) {
      const text = field(row, key);
      if (text === undefined) continue;
      check(typeof text === 'string', 'invalid ' + key);
      const phrase = compact(text);
      if (phrase) passages.push({owner, phrase});
      // A page can quote just one sentence of a longer epilogue. Use the
      // minimum reaction length from QuestVoice to avoid matching interjections.
      if (owner === null) {
        for (const sentence of text.split(/[。！？!?]/u)) {
          const excerpt = compact(sentence);
          if (excerpt !== phrase && [...excerpt].length >= 8) passages.push({owner, phrase: excerpt});
        }
      }
    }
  }

  // A confirmed action does not identify which branch won. Even on resolve
  // the paragraph must be valid for every exit of this stage.
  const playable = new Set();
  const privateIds = new Set([field(quest, 'id'), ...stages.keys()]);
  const scenes = field(quest, 'scenes'), dialogues = field(quest, 'dialogues');
  const locations = scenes === undefined ? null : index(scenes, 'scene');
  const lines = dialogues === undefined ? null : index(dialogues, 'dialogue');
  for (const [id, stage] of stages) {
    const kind = field(stage, 'kind');
    check(kind === undefined || identifier(kind), 'invalid stage kind ' + id);
    if (kind === 'ending') {
      protect(null, stage, ['text', 'reactionZh']);
      const reward = field(stage, 'reward');
      if (reward !== undefined) {
        check(identifier(reward), 'invalid reward at ' + id);
        privateIds.add(reward);
      }
      continue;
    }
    playable.add(id);
    protect(id, stage, ['objectiveZh', 'journalZh', 'clueFlavorZh']);
    const scene = field(stage, 'scene'), dialogue = field(stage, 'dialogue');
    if (locations && scene !== undefined) check(locations.has(scene), 'unknown scene at ' + id);
    if (lines && dialogue !== undefined) {
      check(lines.has(dialogue), 'unknown dialogue at ' + id);
      protect(id, lines.get(dialogue), ['text']);
    }
  }
  // Author notes about an actor's motives are never public observations.
  const cast = field(quest, 'cast');
  if (cast !== undefined) {
    for (const actor of records(cast, 'cast')) protect(null, actor, ['traits']);
  }
  const start = field(quest, 'start');
  check(start === undefined || playable.has(start), 'invalid starting stage');
  const limit = field(quest, 'timeLimitSpec');
  if (limit !== undefined) {
    check(record(limit) && record(field(limit, 'expiredAftermath')), 'invalid expiry');
    protect(null, field(limit, 'expiredAftermath'), ['journalZh', 'reactionZh']);
  }
  return {playable, passages, privateIds};
}

const internal = /[<>{}_]|[a-z][A-Z]|\b[xyzXYZ]\s*[:=]\s*[-+]?\d|(?:奖励|分支|触发|掉落)\s*[:=]/;
const metadata = /^(?:ending|reward|trigger|spoiler|private|unlock|aftermath|quest|stage|branch|flag)(?:id)?$/;
const placeholder = /待补充|占位符|todo|loremipsum|^(?:继续|点击继续|下一页|确定|确认)$/i;
const mechanics = /结局|剧透|隐藏(?:任务|分支|条件|奖励)|触发条件|解锁|检定|任务奖励|奖励[是为]|后续分支|下一(?:幕|章|阶段)|坐标/;
const foreknowledge = /不知道的是|后来才知道|真相是|(?:真凶|凶手|幕后黑手)(?:其实|就)?是|(?:将会?|必定|即将)(?:获得|得到|失去)/;
const delta = /(?:好感|信任|亲密|声望)[+\-−]\d/;

function checkCopy(text, stageId, quest, at) {
  check(typeof text === 'string' && text === text.trim() && /[\u3400-\u9fff]/.test(text), 'invalid textZh ' + at);
  const normalized = text.normalize('NFKC');
  const phrase = compact(text);
  check(!/[;\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u.test(normalized) && !placeholder.test(phrase),
    'expected plain prose ' + at);
  try {
    publicCopy(normalized);
    publicCopy(phrase);
    assertZeroAffinityExposure(normalized);
    assertZeroAffinityExposure(phrase);
  } catch {
    throw new TypeError('Scene reading: private or invalid copy ' + at);
  }
  const tokens = normalized.toLowerCase().match(/[a-z][a-z0-9_]*/g) ?? [];
  check(!tokens.some(token => quest.privateIds.has(token) || metadata.test(token)) &&
    !internal.test(normalized) && !delta.test(normalized.replace(/\s/g, '')), 'private field ' + at);
  check(!mechanics.test(phrase) && !foreknowledge.test(phrase), 'spoiler ' + at);
  check(!quest.passages.some(p => p.owner !== stageId && phrase.includes(p.phrase)), 'copied spoiler ' + at);
}

/**
 * Compile against the registered blueprint array. No actor or dialogue is
 * required for a reading. Only the host keeps this immutable text index.
 * Editorial review still owns viewpoint and paraphrased story revelations.
 */
export function compileSceneReading(rows, blueprints) {
  const quests = new Map();
  for (const [id, quest] of index(blueprints, 'quest')) quests.set(id, inspectQuest(quest));

  const plan = {};
  let position = 0;
  for (const row of records(rows, 'rows')) {
    const at = 'row ' + position++;
    const keys = Reflect.ownKeys(row);
    check(keys.length === fields.length && keys.every(k => fields.includes(k)), 'unexpected fields at ' + at);
    const [questId, stageId, when, textZh] = fields.map(key => field(row, key));
    const quest = quests.get(questId);
    check(quest, 'unknown quest at ' + at);
    check(quest.playable.has(stageId), 'unknown or terminal stage at ' + at);
    check(when === 'enter' || when === 'resolve', 'invalid timing at ' + at);
    const slot = JSON.stringify([questId, stageId, when]);
    check(!Object.hasOwn(plan, slot), 'duplicate ' + slot);
    checkCopy(textZh, stageId, quest, slot);
    plan[slot] = textZh;
  }
  return Object.freeze(plan);
}
