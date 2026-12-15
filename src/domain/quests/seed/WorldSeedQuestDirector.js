import { computeLogicalRegionHash } from '../../../world/generation/DeterministicWorldHasher.js';
import { DeterministicPrngStream } from '../../../world/generation/WorldRngStreams.js';
import { chapterReady } from './QuestTopology.js';
import { evaluateTrigger } from './UniqueScenarioEvaluator.js';
import { composeLocalQuest } from './ProceduralQuestComposer.js';
import { validateBlueprint } from './SeedQuestSchema.js';

const scarce=q=>['unique_scenario','mythic_omen'].includes(q.tier);
/**
 * @typedef {{allocationMultiplier?:number, triggerMultiplier?:number, localInterval?:number,
 *   tierWeights?:Record<string,number>, tierCaps?:Record<string,number>}} RarityConfig
 * @typedef {import('./SeedQuestSchema.js').SeedQuestBlueprint} Blueprint
 */
export class WorldSeedQuestDirector {
  /** @param {{worldSeed:string|number, blueprints:Blueprint[], binder:import('./QuestWorldBinder.js').QuestWorldBinder,
   *  rarityConfig?:RarityConfig, telemetry?:(event:object)=>void}} options */
  constructor({worldSeed,blueprints,binder,rarityConfig={},telemetry=()=>{}}) {
    this.worldSeed=worldSeed;
    this.digest=computeLogicalRegionHash({seed:String(worldSeed),domain:'seed_quests'});
    this.config=rarityConfig;
    this.telemetry=telemetry;
    this.binder=binder;
    this.history={};
    this.sequence=0;
    this.lastLocal=-Infinity;
    this.rng=new DeterministicPrngStream(this.digest);
    this.pool=new Map();
    const groups=new Set(),counts={},series=new Set(),continuations=[];
    const ordered=[...blueprints].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
    for(const q of this.rng.fork('order').shuffle(ordered)) {
      validateBlueprint(q);
      if(q.seriesSpec?.chapterIndex>1) {continuations.push(q);continue;}
      const {probability,exclusiveGroup}=q.worldSeedAllocation;
      const odds=probability*(rarityConfig.allocationMultiplier??1)*(rarityConfig.tierWeights?.[q.tier]??1);
      if(this.rng.fork('allocation/'+q.id).nextFloat()>=odds || groups.has(exclusiveGroup) ||
        (counts[q.tier]||0)>=(rarityConfig.tierCaps?.[q.tier]??Infinity)) continue;
      if(exclusiveGroup) groups.add(exclusiveGroup);
      counts[q.tier]=(counts[q.tier]||0)+1;
      if(q.seriesSpec) series.add(q.seriesSpec.seriesId);
      this.pool.set(q.id,q);
    }
    // Chapters share an allocation. A rare root cannot lose its sequel to a second roll.
    for(const q of continuations) if(series.has(q.seriesSpec.seriesId)) this.pool.set(q.id,q);
    this.order=[...this.pool.values()].sort((a,b)=>Number(b.seriesSpec?.chapterIndex>1)-Number(a.seriesSpec?.chapterIndex>1));
  }

  advanceClock(context) {
    if(!Number.isFinite(context.hour)) throw Error('Absolute game hour required');
    return this.binder.advanceClock(context);
  }

  tick(context) {
    const expired=this.advanceClock(context);
    if(expired) return expired;
    const active=this.binder.active;
    if(active && (active.q.tier!=='emergent_local'||this.binder.dialogue?.isActive()||this.binder.inEncounter()))
      return this.binder.sync(context);
    if(!active && this.binder.pausedLocal) return this.binder.resumeLocal(context);
    const hour=context.hour;
    const signals={...context,followupHooks:this.binder.aftermath?.hooks};
    // Give a rare discovery priority over an ambient incident, without losing its state.
    for(const q of this.order) {
      if(!chapterReady(q,this.binder.aftermath.outcomes,hour)) continue;
      if(active && q.tier==='emergent_local') continue;
      const h=this.history[q.id]||{count:0};
      if(h.count>=q.worldSeedAllocation.cap || hour-h.last<q.triggerSpec.cooldownHours ||
        (scarce(q)&&this.binder.claimed(q.id))) continue;
      const probability=evaluateTrigger(q,signals,this.config);
      if(!probability || h.roll===Math.floor(hour)) continue;
      this.history[q.id]=h;
      h.roll=Math.floor(hour);
      const roll=this.rng.fork('trigger/'+q.id+'/'+h.roll).nextFloat();
      this.telemetry({id:q.id,roll,probability});
      if(roll>=probability) continue;
      const instance=q.id+'_'+h.count;
      if(active) this.binder.suspendLocal();
      const result=this.binder.activate(q,instance,context);
      if(!result.ok && active) this.binder.resumeLocal(context);
      if(result.ok){ h.count++; h.last=hour; }
      return result;
    }
    if(active) return this.binder.sync(context);
    if(hour-this.lastLocal<(this.config.localInterval??24)) return null;
    const q=composeLocalQuest({worldSeed:this.worldSeed,context,sequence:this.sequence,previous:this.previous});
    if(!q) return null;
    const result=this.binder.activate(q,q.id,context);
    if(result.ok){ this.sequence++; this.lastLocal=hour; this.previous=q.title; }
    return result;
  }

  serialize() {
    return structuredClone({version:1,digest:this.digest,history:this.history,sequence:this.sequence,
      previous:this.previous,lastLocal:Number.isFinite(this.lastLocal)?this.lastLocal:null,binder:this.binder.serialize()});
  }
  restore(save,context,restoreOptions) {
    if(save.version!==1||save.digest!==this.digest) throw Error('Wrong seed quest snapshot');
    this.history=structuredClone(save.history);
    this.sequence=save.sequence;
    this.previous=save.previous;
    this.lastLocal=save.lastLocal??-Infinity;
    this.binder.restore(save.binder,context,restoreOptions);
  }
}
