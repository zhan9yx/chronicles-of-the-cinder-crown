import { readStorylineSpec } from './StorylineSpec.js';
import { chapterReady } from '../seed/QuestTopology.js';

const id = value => typeof value === 'string' && /^[a-z][a-z0-9_]{0,95}$/.test(value);
const time = value => Number.isFinite(value) && value >= 0;
const record = value => value != null && typeof value === 'object' &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const dataRecord = value => record(value) && Object.values(Object.getOwnPropertyDescriptors(value))
  .every(field => Object.hasOwn(field, 'value') && typeof field.value !== 'function');
const reject = (reason, questId) => ({ok:false, reason, ...(questId ? {questId} : {})});
const missing = key => reject('missing_evidence', key);
const conflict = key => reject('conflicting_history', key);

// The compiler owns reachability. Check the handoff against the manifest before
// trusting the topological order or treating a chapter as an external exit.
function readPlan(plan) {
  const spec = readStorylineSpec(plan.spec);
  const sources = new Map(), owners = new Set(), exits = new Set();
  for (const arc of spec.arcs) {
    for (const node of arc.nodes) sources.set(node.id, {node, arcId:arc.id});
  }
  function check(valid) {
    if (!valid) throw TypeError('Invalid compiled storyline');
  }
  function checkReferences(groups) {
    for (const group of groups) {
      for (const {questId,endingId} of group) check(exits.has(questId + '/' + endingId));
    }
  }
  check(Array.isArray(plan.nodes) && plan.nodes.length === sources.size);
  for (const node of plan.nodes) {
    const source = sources.get(node.id);
    check(source && source.arcId === node.arcId && source.node.questId === node.questId &&
      source.node.seriesId === node.seriesId && source.node.delayHours === node.delayHours);
    sources.delete(node.id);
    const groups = source.node.requiresAny;
    if (groups) {
      check(Array.isArray(node.requiresAny) && groups.length === node.requiresAny.length);
      for (const [i,group] of groups.entries()) {
        const terms = node.requiresAny[i];
        check(Array.isArray(terms) && terms.length === group.length && group.every((term,j) =>
          term.questId === terms[j]?.questId && term.endingId === terms[j].endingId));
      }
      checkReferences(groups);
    } else check(node.entryQuestId === plan.rootQuestId && node.requiresAny === undefined);
    const {questIds,entryQuestId} = node;
    check(Array.isArray(questIds) && questIds.includes(entryQuestId) &&
      (!node.questId || (questIds.length === 1 && entryQuestId === node.questId)));
    const members = new Set(questIds);
    for (const key of questIds) {
      check(id(key) && !owners.has(key));
      owners.add(key);
    }
    check(Array.isArray(node.exits) && node.exits.length);
    for (const {questId,endingId} of node.exits) {
      const pair = questId + '/' + endingId;
      check(members.has(questId) && id(endingId) && !exits.has(pair));
      exits.add(pair);
    }
  }
  for (const finish of spec.finishes) checkReferences(finish.requiresAny);
  return {finishes:spec.finishes, exits};
}

// For each AND take the last receipt, then take the first such OR group.
// A closed producer cannot supply a different exit, even from a sibling quest.
function eligibility(groups, facts, closed) {
  let earliest = Infinity, possible = false;
  for (const group of groups) {
    let last = 0, complete = true, blocked = false;
    for (const {questId,endingId} of group) {
      const fact = facts.get(questId);
      if (fact?.endingId === endingId) last = Math.max(last, fact.hour);
      else {
        complete = false;
        if (closed.has(questId)) blocked = true;
      }
    }
    if (complete) earliest = Math.min(earliest, last);
    if (!blocked) possible = true;
  }
  return {earliest, possible};
}

// Read only this plan's keys, without calling accessors on a restored ledger.
// Non-repeatable quests cannot share an instance, even across parallel nodes.
function readReceipt(index, key, hour, instances) {
  const row = Object.getOwnPropertyDescriptor(index, key).value;
  if (!dataRecord(row) || row.hour == null) return missing(key);
  if (!time(row.hour) || row.hour > hour || (row.questId !== undefined && row.questId !== key))
    return conflict(key);
  if (row.instance !== undefined) {
    if (typeof row.instance !== 'string' || !row.instance.trim()) return reject('invalid_receipt', key);
    if (instances.has(row.instance)) return conflict(key);
    instances.add(row.instance);
  }
  return {row};
}

// The journal can be truncated and is never a substitute for a receipt.
function historyFor(node, {outcomes,declines,hour}, {discovered,seen,exits,instances}) {
  const {entryQuestId,seriesId} = node;
  const chapters = new Map();
  const prior = {};
  let total, pending, refusal, exit;
  for (const key of node.questIds) {
    if (discovered.has(key)) seen.push(key);
    const done = Object.hasOwn(outcomes, key), declined = Object.hasOwn(declines, key);
    if (done && declined) return conflict(key);
    if (!done && !declined && !discovered.has(key)) continue;
    const receipt = done || declined ? readReceipt(done ? outcomes : declines, key, hour, instances) : {};
    if (receipt.ok === false) return receipt;
    const {row} = receipt;
    const chapter = node.chapters?.find(q => q.id === key);
    if (chapter && !chapterReady(chapter,prior,row?.hour ?? hour)) return conflict(key);
    if (!done) {
      // A series has at most one current chapter. A timed refusal reopens
      // that same instance, even though the player has seen it already.
      if (pending) return conflict(key);
      pending = key;
      if (!declined) continue;
      if (row.instance === undefined) return missing(key);
      refusal = row;
      if (Object.hasOwn(row, 'reofferAt')) {
        if (!time(row.reofferAt) || row.reofferAt <= row.hour) return reject('invalid_reoffer', key);
        continue;
      }
      if (exit || !exits.has(key + '/declined')) return conflict(key);
      exit = {questId:key, endingId:'declined', hour:row.hour};
      continue;
    }

    const {endingId,status,chapterIndex,totalChapters} = row;
    if (endingId == null) return missing(key);
    if (!id(endingId) || endingId === 'declined' ||
      (row.topology !== undefined && row.topology !== (seriesId ? 'series' : 'standalone')) ||
      (status !== undefined && status !== (endingId === 'expired' ? 'expired' : 'completed'))) return conflict(key);
    if (seriesId) {
      if (row.seriesId == null || chapterIndex == null || totalChapters == null) return missing(key);
      if (row.seriesId !== seriesId || (total && total !== totalChapters) ||
        !Number.isSafeInteger(totalChapters) || totalChapters < 2 || totalChapters > node.questIds.length ||
        !Number.isSafeInteger(chapterIndex) || chapterIndex < 1 || chapterIndex > totalChapters ||
        (key === entryQuestId) !== (chapterIndex === 1) || chapters.has(chapterIndex)) return conflict(key);
      total = totalChapters;
    } else if (row.seriesId != null || chapterIndex != null || totalChapters != null) return conflict(key);
    chapters.set(chapterIndex ?? 1, {key,hour:row.hour});
    let terminal = exits.has(key + '/' + endingId);
    if (chapter) {
      const option = chapter.options.find(o => o.endingId === endingId);
      if (!option || (option.hook ?? null) !== (row.hook ?? null) ||
        chapter.seriesSpec.chapterIndex !== chapterIndex || chapter.seriesSpec.totalChapters !== totalChapters)
        return conflict(key);
      prior[key] = row;
      if (terminal && node.chapters.some(q => q.seriesSpec.chapterIndex === chapterIndex + 1 &&
        chapterReady(q,prior,Infinity))) terminal = false;
    }
    if (terminal) {
      if (exit) return conflict(key);
      exit = {questId:key, endingId, hour:row.hour};
    } else if (!seriesId || chapterIndex === total) return conflict(key);
  }

  let last = 0;
  for (let i = 1; i <= chapters.size; i++) {
    const chapter = chapters.get(i);
    if (!chapter) return missing(entryQuestId);
    if (chapter.hour < last || (chapter.key === exit?.questId && (i < chapters.size || pending)))
      return conflict(chapter.key);
    last = chapter.hour;
  }
  if (pending && pending !== entryQuestId && !chapters.size) return missing(entryQuestId);
  if (refusal && refusal.hour < last) return conflict(pending);
  return {exit, started:!!(chapters.size || pending), firstHour:chapters.get(1)?.hour ?? refusal?.hour ?? hour,
    reofferAt:refusal?.reofferAt, pending};
}

/** Pure host-side recovery for an allocated line. Discovery is player-specific,
 * never inferred from world outcomes. Only the director may offer a quest. */
export function storylineProgress(plan, snapshot) {
  const {finishes,exits} = readPlan(plan);
  if (!dataRecord(snapshot) || !record(snapshot.outcomes) || !record(snapshot.declines) ||
    !Array.isArray(snapshot.discovered) || snapshot.hour == null) return missing();
  if (!time(snapshot.hour) || !Array.from(snapshot.discovered).every(id)) return reject('invalid_snapshot');
  const seen = [], ready = [], waiting = [];
  const context = {discovered:new Set(snapshot.discovered), seen, exits, instances:new Set()};
  const facts = new Map(), closed = new Set();
  let started = false;
  for (const node of plan.nodes) {
    const history = historyFor(node, snapshot, context);
    if (history.ok === false) return history;
    const {requiresAny,delayHours} = node;
    const {earliest,possible} = requiresAny ? eligibility(requiresAny, facts, closed) : {earliest:0, possible:true};
    if (!possible || history.exit) for (const key of node.questIds) closed.add(key);
    if (!possible && history.started) return conflict(node.entryQuestId);
    if (earliest === Infinity) {
      if (history.started) return missing(node.entryQuestId);
      continue;
    }
    const due = earliest + delayHours;
    if (!time(due)) return reject('invalid_delay', node.entryQuestId);
    if (history.started) {
      started = true;
      if (history.firstHour < due) return conflict(node.entryQuestId);
      if (history.exit) facts.set(history.exit.questId, history.exit);
      if (history.reofferAt === undefined) continue;
    }
    const untilHour = history.reofferAt ?? due;
    if (snapshot.hour < untilHour) waiting.push({nodeId:node.id, untilHour});
    else if (!history.started || history.pending === node.entryQuestId) ready.push(node.entryQuestId);
  }
  const matched = finishes.filter(f => eligibility(f.requiresAny, facts, closed).earliest !== Infinity);
  if (matched.length > 1) return conflict();
  if (matched.length) return {state:'finished', finishId:matched[0].id, ready:[], waiting:[], seen};
  return {state:started ? 'active' : 'unseen', finishId:null, ready, waiting, seen};
}
