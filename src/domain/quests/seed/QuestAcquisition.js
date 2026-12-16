import { deadlineAt, hasExpired, questHeading } from './QuestTopology.js';
import { discoveryRecord, projectTracker, regionLabel } from './QuestDiscovery.js';
import { expireRun } from './QuestConsequences.js';
import { validateBlueprint } from './SeedQuestSchema.js';

const unavailable = () => ({ok:false,code:'UNAVAILABLE'});

/** One scene can own dialogue and combat. Other accepted quests keep their own
 * stage, location and clock, without requiring any mounted world objects. */
export class QuestAcquisition {
  constructor(quests) {
    this.log = quests.journal;
    this.active = null;
    this.background = new Map();
    this.pending = new Map();
    this.declines = new Map();
  }

  get pausedLocal() {
    return [...this.background.values()].find(run=>run.q.tier==='emergent_local') ?? null;
  }
  get trackedQuestId() { return this.log.trackedQuestId; }
  runFor(id) { return this.active?.q.id === id ? this.active : this.background.get(id); }
  busy() { return this.encounter || this.dialogue?.isActive(); }

  discover(q, instance, ctx, sourceSummaryZh, status) {
    if (this.log.rows.has(q.id) || this.claimed(q.id)) return unavailable();
    const row = discoveryRecord(q,instance,ctx,sourceSummaryZh);
    const state = status ?? row.status;
    if (state === 'active') return this.activate(q,instance,ctx);
    this.context = ctx;
    this.pending.set(q.id,q);
    this.log.recordLead(row);
    if (state === 'offered') this.offerQuest(q.id);
    this.notify({questId:q.id,title:row.title,status:state,text:row.sourceSummaryZh});
    return {ok:true,questId:q.id,status:state};
  }

  recordLead(id,summary) {
    const row = this.log.rows.get(id);
    if (row?.status !== 'lead') return false;
    row.sourceSummaryZh = discoveryRecord(this.pending.get(id),row.instance,this.context,summary).sourceSummaryZh;
    return true;
  }
  offerQuest(id) { return this.log.offerQuest(id); }
  deferQuest(id) { return this.log.deferQuest(id); }
  declineQuest(id,ctx=this.context) {
    const q = this.pending.get(id);
    if (!q || !this.log.declineQuest(id,ctx.hour,q.discoverySpec?.reofferHours)) return false;
    const {instance,reofferAt} = this.log.archive[0];
    this.declines.set(id,{instance,hour:ctx.hour,...(reofferAt===undefined?{}:{reofferAt})});
    this.pending.delete(id);
    return true;
  }

  acceptQuest(id,ctx=this.context) {
    const row = this.log.rows.get(id);
    if (row?.status !== 'offered') return unavailable();
    return this.activate(this.pending.get(id),row.instance,ctx);
  }
  promoteLeadToActive(id,ctx=this.context) {
    const row = this.log.rows.get(id);
    if (row?.status !== 'lead') return unavailable();
    return this.activate(this.pending.get(id),row.instance,ctx);
  }

  activate(q,instance,ctx) {
    if (!q || this.runFor(q.id) || this.claimed(q.id)) return unavailable();
    const row = this.log.rows.get(q.id) ?? discoveryRecord(q,instance,ctx);
    if (row.instance !== instance) return unavailable();
    const deadlineHour = deadlineAt(q.timeLimitSpec,ctx.hour);
    const run = {q,instance,stage:q.start,region:row.regionId,anchors:{},turn:0,acceptedHour:ctx.hour,deadlineHour};
    const accepted = this.quests.acceptQuest({questDef:this.definition(run),actorId:this.passportId});
    if (!accepted.ok) return accepted;
    this.context = ctx;
    this.pending.delete(q.id);
    this.log.accept({...row,...questHeading(q,deadlineHour),acceptedHour:ctx.hour});
    if (this.active) {
      this.background.set(q.id,run);
      if (hasExpired(run,ctx)) return expireRun(this,run,ctx);
      return {ok:true,status:'active',questId:q.id,stage:q.start};
    }
    this.active = run;
    return this.sync(ctx);
  }

  focus(id,ctx) {
    const next = this.background.get(id);
    if (!next || this.busy()) return false;
    if (this.active) {
      this.clear();
      this.background.set(this.active.q.id,this.active);
    }
    this.background.delete(id);
    this.active = next;
    this.sync(ctx);
    return true;
  }

  trackQuest(id,ctx=this.context) {
    if (this.busy() || !this.runFor(id) || !this.log.trackQuest(id)) return false;
    if (this.active?.q.id!==id) this.focus(id,ctx);
    return true;
  }
  untrackQuest() { return this.log.untrackQuest(); }
  cycleTrackedQuest(ctx=this.context) { return this.trackQuest(this.log.nextId(),ctx); }
  getTrackedQuestHud(ctx=this.context) {
    const id = this.trackedQuestId, run = this.runFor(id);
    return run ? projectTracker(this.log.rows.get(id),run,ctx) : null;
  }
  listJournalByCategory(ctx=this.context) {
    const groups = this.quests.listJournalByCategory();
    for (const row of [...groups.active,...groups.tracked]) {
      const run = this.runFor(row.questId);
      const stage = run.q.stages.find(s=>s.id===run.stage);
      Object.assign(row,projectTracker(row,run,ctx),{journalZh:stage.journalZh});
    }
    for (const row of [...groups.offered,...groups.leads,...groups.archive])
      row.regionLabelZh = regionLabel(row.regionId);
    if (this.storylines && Number.isFinite(ctx?.hour)) {
      const lines = this.storylines.journal(this,groups,ctx.hour);
      if (lines.length) groups.storylines = lines;
    }
    return groups;
  }

  advanceClock(ctx) {
    this.context = {...this.context,...ctx};
    let result = null;
    for (const run of [...this.background.values(),this.active])
      if (run && hasExpired(run,ctx)) result = expireRun(this,run,ctx);
    return result;
  }

  saveRuns() {
    const active = this.encounter ? {...this.active,battle:this.encounter.snapshot()} : this.active;
    return {active,background:[...this.background.values()],pending:[...this.pending.values()],
      declines:[...this.declines],discovery:this.log.serialize()};
  }

  restoreRuns(save,ctx) {
    this.context = ctx;
    this.active = save.active ?? null;
    this.background = new Map((save.background ?? (save.pausedLocal?[save.pausedLocal]:[])).map(run=>[run.q.id,run]));
    this.pending = new Map((save.pending ?? []).map(q=>[q.id,q]));
    this.declines = new Map(save.declines ?? []);
    this.log.restore(save.discovery);
    for (const q of this.pending.values()) {
      validateBlueprint(q);
      if (!['offered','lead'].includes(this.log.rows.get(q.id)?.status)) throw Error('Mismatched discovery');
    }
    for (const run of [this.active,...this.background.values()]) {
      if (!run) continue;
      const {q,instance,stage,region,acceptedHour,deadlineHour} = run;
      validateBlueprint(q);
      this.quests.registerQuest(this.definition(run));
      const state = this.quests.getQuestState(instance);
      if (state?.currentStageId!==stage || state.acceptedByActorId!==this.passportId ||
        !['ACTIVE','READY_TO_TURN_IN'].includes(state.status)) throw Error('Mismatched quest save');
      if (!save.discovery) this.log.accept({...discoveryRecord(q,instance,{regionId:region,hour:acceptedHour}),
        ...questHeading(q,deadlineHour),acceptedHour});
      const row = this.log.rows.get(q.id);
      if (row?.instance!==instance || row.status!=='active') throw Error('Mismatched tracked quest');
    }
    if (this.log.rows.size!==this.pending.size+this.background.size+Number(!!this.active))
      throw Error('Orphan journal row');
  }
}
