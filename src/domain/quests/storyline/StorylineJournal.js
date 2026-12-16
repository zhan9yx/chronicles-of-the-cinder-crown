import { publicCopy } from '../seed/QuestVoice.js';
import { readStorylineSpec } from './StorylineSpec.js';

const statuses = new Set(['lead','offered','active','declined','expired','completed']);
const fields = ['status','title','sourceSummaryZh','objectiveZh','journalZh','clueFlavorZh','reactionZh'];

// Both QuestJournal rows and visited binder pages are valid. A page need not
// carry a status. Never spread a row, a tracker, or an entire chapter heading.
function publicRow(row, questId) {
  const copy = {questId};
  for (const field of fields) {
    const descriptor = Object.getOwnPropertyDescriptor(row, field);
    if (!descriptor) continue;
    if (!Object.hasOwn(descriptor, 'value')) return null;
    const {value} = descriptor;
    if (value === undefined) continue;
    if (typeof value !== 'string') return null;
    if (field === 'status') {
      if (!statuses.has(value)) return null;
    } else {
      try {
        publicCopy(value);
      } catch {
        return null;
      }
    }
    copy[field] = value;
  }
  return copy;
}

/** Pass only this reader's public journal pages. The world ledger alone
 * cannot reveal a title, an unvisited arc, or another player's record. */
export function projectStoryline(plan, progress, view) {
  const spec = readStorylineSpec(plan.spec);
  if (!Array.isArray(progress?.seen) || !['unseen','active','finished'].includes(progress.state))
    return {ok:false, reason:'invalid_progress'};
  if (!Array.isArray(view?.journalRows)) return {ok:false, reason:'invalid_journal'};
  const seen = new Set(progress.seen);
  const arcOf = new Map(), pages = new Map();
  for (const node of plan.nodes) {
    for (const key of node.questIds) if (seen.has(key)) arcOf.set(key, node.arcId);
  }
  for (const row of view.journalRows) {
    if (!row || typeof row !== 'object') continue;
    const questId = Object.getOwnPropertyDescriptor(row, 'questId')?.value;
    const arcId = arcOf.get(questId);
    if (!arcId) continue;
    const visibility = Object.getOwnPropertyDescriptor(row, 'visible');
    if (visibility && visibility.value !== true) continue;
    const copy = publicRow(row, questId);
    if (!copy) return {ok:false, reason:'invalid_journal'};
    if (!pages.has(arcId)) pages.set(arcId, []);
    pages.get(arcId).push(copy);
  }
  const arcs = [];
  for (const arc of spec.arcs) {
    if (pages.has(arc.id)) arcs.push({titleZh:arc.titleZh, rows:pages.get(arc.id)});
  }
  return arcs.length ? {titleZh:spec.titleZh, state:progress.state, arcs} : null;
}
