import { computeDeterministicHash128,createEncounterId } from '../../../core/IdentityIds.js';
import { allocateStorylines } from './StorylineAllocation.js';
import { compileStoryline, verifyWorldRewards } from './StorylinePlan.js';
import { storylineProgress } from './StorylineProgress.js';
import { projectStoryline } from './StorylineJournal.js';

const members = plan => plan.nodes.flatMap(node => node.questIds);
const discovered = (history,id) => Object.hasOwn(history,id) && history[id].count > 0;

// Only the allocation is saved here. Clock, outcomes, refusals, discovery
// history and reward receipts keep their existing single owners.
export class StorylineSchedule {
  constructor(specs,blueprints) {
    this.plans = specs.map(spec => compileStoryline(spec,blueprints));
    this.catalog = new Map(blueprints.map(q => [q.id,q]));
    this.availableIds = [...this.catalog.keys()];
    this.roots = new Set(this.plans.map(plan => plan.rootQuestId));
    const {reserved} = allocateStorylines(this.plans,{selectedRoots:[],availableIds:this.availableIds});
    this.reserved = new Set(reserved);
    this.owners = new Map();
  }

  allocate(selectedRoots,resolveReward) {
    const unavailable = new Map();
    if (resolveReward) for (const plan of this.plans) {
      if (!selectedRoots.includes(plan.rootQuestId)) continue;
      try { verifyWorldRewards(plan,this.catalog,resolveReward); }
      catch (error) {
        const {code,rewardId,scope,first,second,questId} = error;
        if (code === 'UNIQUE_REWARD_CONFLICT')
          unavailable.set(plan.rootQuestId,{reason:'unique_reward_conflict',rewardId,scope,first,second});
        else if (code === 'MISSING_WORLD_REWARD')
          unavailable.set(plan.rootQuestId,{reason:'missing_world_reward',questId,rewardId});
        else throw error;
      }
    }
    this.allocation = allocateStorylines(this.plans,{selectedRoots,availableIds:this.availableIds,unavailable});
    const included = new Set(this.allocation.included);
    this.lines = this.plans.filter(plan => included.has(plan.rootQuestId));
    this.saved = this.lines.map(plan => {
      const quests = members(plan).map(id => this.catalog.get(id));
      return {id:plan.spec.id,digest:computeDeterministicHash128(JSON.stringify([plan.spec,quests]))};
    });
    this.bind();
    return included;
  }

  bind() {
    this.owners.clear();
    for (const plan of this.lines) for (const id of members(plan)) this.owners.set(id,plan);
  }

  owns(id) { return this.owners.has(id); }

  progress(plan,binder,hour) {
    const seen = members(plan).filter(id => discovered(this.history,id) || binder.log.rows.has(id));
    return storylineProgress(plan,{hour,discovered:seen,outcomes:binder.aftermath.outcomes,
      declines:Object.fromEntries(binder.declines)});
  }

  allows(q,binder,hour,cache) {
    const plan = this.owners.get(q.id);
    if (!plan) return true;
    const progress = cache?.get(plan) ?? this.progress(plan,binder,hour);
    cache?.set(plan,progress);
    if (progress.ok === false || progress.state === 'finished') return false;
    // Later chapters still use the native chapterReady check and the current
    // chapter's refusal timer. The storyline owns only the series entrance.
    return q.seriesSpec?.chapterIndex > 1 || progress.ready.includes(q.id);
  }

  journal(binder,groups,hour) {
    const lines = [];
    const visible = new Map(Object.values(groups).flat().map(row => [row.questId,row]));
    for (const plan of this.lines) {
      const progress = this.progress(plan,binder,hour);
      if (progress.ok === false) continue;
      const journalRows = [];
      for (const id of progress.seen) {
        // The rolling journal can evict an old page. Only this passport's
        // discovery plus a confirmed outcome can recover its public text.
        const current = visible.get(id);
        if (current) { journalRows.push(current); continue; }
        const q = this.catalog.get(id), outcome = binder.aftermath.outcomes[id];
        if (outcome) {
          const journalZh = outcome.status === 'expired' ? q.timeLimitSpec.expiredAftermath.journalZh :
            q.stages.find(s => s.id === outcome.endingId)?.text;
          journalRows.push({questId:id,title:q.title,status:outcome.status,journalZh});
        } else if (binder.declines.has(id)) journalRows.push({questId:id,title:q.title,status:'declined'});
      }
      const view = projectStoryline(plan,progress,{journalRows});
      if (view && view.ok !== false) lines.push(view);
    }
    return lines;
  }

  serialize() { return {version:1,lines:this.saved}; }

  // Validate before touching a passport, spawning a scene or applying an
  // unattended deadline. Never synthesize a missing outcome from an archive.
  prepareRestore(save,hour,host,rewards) {
    const {storylines:stamp={version:1,lines:[]}} = save;
    if (stamp?.version !== 1 || !Array.isArray(stamp.lines)) throw Error('Invalid storyline allocation');
    const ids = new Set();
    const {binder,history} = save;
    const declines = Object.fromEntries(binder.declines ?? []);
    const rows = new Map((binder.discovery?.rows ?? []).map(row => [row.questId,row]));
    const receipts = rewards && new Map(rewards.receipts.map(r => [r.opportunityId,r]));
    const scripts = new Map([...(binder.pending ?? []),...(binder.background ?? []).map(run=>run.q),
      ...(binder.active ? [binder.active.q] : [])].map(q => [q.id,q]));
    for (const entry of stamp.lines) {
      if (!entry || ids.has(entry.id) || !this.saved.some(s => s.id === entry.id && s.digest === entry.digest))
        throw Error('Incompatible storyline allocation');
      ids.add(entry.id);
      const plan = this.lines.find(p => p.spec.id === entry.id);
      const seen = members(plan).filter(id => discovered(history,id));
      const outcomes = binder.aftermath?.outcomes;
      const result = storylineProgress(plan,{hour,discovered:seen,outcomes,declines});
      if (result.ok === false) throw Error('Invalid storyline '+entry.id+' '+result.reason);
      for (const id of members(plan)) {
        const facts = [rows.get(id),Object.hasOwn(outcomes,id) && outcomes[id],
          Object.hasOwn(declines,id) && declines[id]].filter(Boolean);
        if (facts.length !== Number(discovered(history,id)) ||
            (facts.length && (facts[0].instance !== id+'_0' || history[id].count !== 1)))
          throw Error('Incomplete storyline evidence '+id);
        if (rows.has(id) && JSON.stringify(scripts.get(id)) !== JSON.stringify(this.catalog.get(id)))
          throw Error('Mismatched storyline quest '+id);
        if (!Object.hasOwn(outcomes,id)) continue;
        const {instance,status,endingId,hour:at} = outcomes[id];
        const state = host.quests.getQuestState(instance);
        const expired = endingId === 'expired';
        if (state?.acceptedByActorId !== host.passportId || state.status !== status?.toUpperCase() ||
            (expired ? state.expiredAtHour !== at : state.currentStageId !== endingId))
          throw Error('Mismatched storyline outcome '+id);
        if (!expired && receipts) {
          const receipt = receipts.get(createEncounterId({deterministicSeed:instance}));
          const ending = this.catalog.get(id).stages.find(s=>s.id===endingId);
          if (receipt?.recipientPassportId !== host.passportId || receipt.worldId !== host.budget.worldId ||
              receipt.rewardDefinitionId !== host.resolveReward(ending.reward)?.rewardId)
            throw Error('Mismatched storyline reward '+id);
        }
      }
    }
    return ids;
  }

  restore(ids,pool,save) {
    for (const plan of this.lines) if (!ids.has(plan.spec.id)) {
      this.allocation.skipped.push({storylineId:plan.spec.id,rootQuestId:plan.rootQuestId,reason:'not_in_save'});
    }
    this.lines = this.lines.filter(plan => ids.has(plan.spec.id));
    this.saved = this.saved.filter(row => ids.has(row.id));
    this.bind();
    this.allocation.included = this.allocation.included.filter(id => this.owns(id));
    // Old worlds never adopt new storylines. A series already in progress
    // before the manifest was introduced must retain its original sequels.
    const started = new Set();
    for (const id of this.reserved) {
      const q = this.catalog.get(id);
      if (q.seriesSpec && (discovered(save.history,id) || Object.hasOwn(save.binder.aftermath.outcomes ?? {},id)))
        started.add(q.seriesSpec.seriesId);
    }
    for (const id of this.reserved) {
      if (this.owns(id)) continue;
      const q = this.catalog.get(id);
      if (started.has(q.seriesSpec?.seriesId) || discovered(save.history,id)) pool.set(id,q);
      else pool.delete(id);
    }
  }
}
