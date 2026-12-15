import { publicCopy } from './seed/QuestVoice.js';

const pending = row => row?.status === 'offered' || row?.status === 'lead';
const active = row => row?.status === 'active';
const rank = row => row.urgencyLabelZh ? 0 : row.seriesId ? 1 : 2;
const priority = (a,b) => rank(a)-rank(b) || (a.deadlineHour??Infinity)-(b.deadlineHour??Infinity)
  || a.discoveredHour-b.discoveredHour || a.questId.localeCompare(b.questId);

/** Public rows only. The service owns lifecycle transitions, the binder owns scenes and private graphs. */
export class QuestJournal {
  constructor() {
    this.rows = new Map();
    this.archive = [];
    this.trackedQuestId = null;
  }

  recordLead(row, sourceSummaryZh=row.sourceSummaryZh) {
    publicCopy(sourceSummaryZh);
    if (this.rows.has(row.questId)) return false;
    // A timed re-offer reopens the same opportunity. Keep its provenance
    // without also listing that instance as a terminal outcome.
    const old = this.archive.findIndex(r=>r.instance===row.instance && r.status==='declined');
    const prior = old<0 ? {} : {lastDeclinedHour:this.archive.splice(old,1)[0].closedHour};
    this.rows.set(row.questId, {...row,...prior,sourceSummaryZh,status:'lead'});
    return true;
  }

  offerQuest(id) {
    const row = this.rows.get(id);
    if (row?.status !== 'lead') return false;
    row.status = 'offered';
    row.deferred = false;
    return true;
  }

  deferQuest(id) {
    const row = this.rows.get(id);
    if (!pending(row)) return false;
    row.deferred = true;
    return true;
  }

  declineQuest(id, hour, reofferHours) {
    const row = this.rows.get(id);
    if (!pending(row) || !row.canDecline) return false;
    this.close(row.instance,'declined',{closedHour:hour,
      ...(reofferHours ? {reofferAt:hour+reofferHours} : {})});
    return true;
  }

  accept(row) {
    if (!this.trackedQuestId && ![...this.rows.values()].some(active)) this.trackedQuestId = row.questId;
    this.rows.set(row.questId,{...row,status:'active',deferred:false});
  }

  close(instance,status,extra={}) {
    const row = [...this.rows.values()].find(r=>r.instance===instance);
    if (!row) return;
    this.rows.delete(row.questId);
    this.archive.unshift({...row,status,...extra});
    if (this.archive.length>100) this.archive.pop();
    if (this.trackedQuestId === row.questId) this.trackedQuestId = this.preferredId();
  }

  preferredId() {
    return [...this.rows.values()].filter(active).sort(priority)[0]?.questId ?? null;
  }

  trackQuest(id) {
    if (!active(this.rows.get(id))) return false;
    this.trackedQuestId = id;
    return true;
  }

  untrackQuest() {
    this.trackedQuestId = null;
    return true;
  }

  nextId() {
    const ids = [...this.rows.values()].filter(active).map(row=>row.questId);
    return ids.length ? ids[(ids.indexOf(this.trackedQuestId)+1)%ids.length] : null;
  }

  listJournalByCategory() {
    const groups = {tracked:[],active:[],offered:[],leads:[],archive:this.archive};
    for (const row of this.rows.values()) {
      const key = row.questId === this.trackedQuestId ? 'tracked' : row.status === 'lead' ? 'leads' : row.status;
      groups[key].push(row);
    }
    return structuredClone(groups);
  }

  serialize() {
    return structuredClone({rows:[...this.rows.values()],archive:this.archive,trackedQuestId:this.trackedQuestId});
  }

  restore(snapshot) {
    const {rows=[],archive=[],trackedQuestId=null} = structuredClone(snapshot ?? {});
    this.rows.clear();
    for (const row of rows) {
      if ((!pending(row) && !active(row)) || this.rows.has(row.questId)) throw Error('Invalid journal row');
      this.rows.set(row.questId,row);
    }
    this.archive = archive;
    this.trackedQuestId = trackedQuestId && active(this.rows.get(trackedQuestId)) ? trackedQuestId : null;
  }
}
