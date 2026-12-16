import { discoveryPolicy } from './QuestDiscovery.js';
import { computeLogicalRegionHash } from '../../../world/generation/DeterministicWorldHasher.js';
import { DeterministicPrngStream } from '../../../world/generation/WorldRngStreams.js';
import { chapterReady } from './QuestTopology.js';
import { evaluateTrigger } from './UniqueScenarioEvaluator.js';
import { composeLocalQuest } from './ProceduralQuestComposer.js';
import { validateBlueprint } from './SeedQuestSchema.js';
import { StorylineSchedule } from '../storyline/StorylineSchedule.js';

const scarce=q=>['unique_scenario','mythic_omen'].includes(q.tier);
/**
 * @typedef {{allocationMultiplier?:number, triggerMultiplier?:number, localInterval?:number,
 *   tierWeights?:Record<string,number>, tierCaps?:Record<string,number>}} RarityConfig
 * @typedef {import('./SeedQuestSchema.js').SeedQuestBlueprint} Blueprint
 */
export class WorldSeedQuestDirector {
  /** @param {{worldSeed:string|number, blueprints:Blueprint[], binder:import('./QuestWorldBinder.js').QuestWorldBinder,
   *  storylines?:object[], legacy?:boolean, rarityConfig?:RarityConfig, telemetry?:(event:object)=>void}} options */
  constructor({worldSeed,blueprints,binder,storylines=[],legacy=false,rarityConfig={},telemetry=()=>{}}) {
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
    if(!Array.isArray(storylines)) throw TypeError('Expected storyline manifests');
    const lines=this.storylines=storylines.length ? new StorylineSchedule(storylines,ordered) : null;
    for(const q of this.rng.fork('order').shuffle(ordered)) {
      validateBlueprint(q);
      if(lines?.reserved.has(q.id) && (legacy || !lines.roots.has(q.id))) continue;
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
    if(lines) {
      const included=lines.allocate([...this.pool.keys()],binder?.resolveReward?.bind(binder));
      for(const id of lines.reserved) if(!included.has(id)) this.pool.delete(id);
      for(const id of included) this.pool.set(id,lines.catalog.get(id));
      lines.history=this.history;
    }
    if(binder) binder.storylines=lines;
    this.sortPool();
  }

  sortPool() {
    this.order=[...this.pool.values()].sort((a,b)=>Number(b.seriesSpec?.chapterIndex>1)-Number(a.seriesSpec?.chapterIndex>1));
  }

  advanceClock(context) {
    if(!Number.isFinite(context.hour)) throw Error('Absolute game hour required');
    return this.binder.advanceClock(context);
  }

  /** Event producers can describe a specific source. They never bypass allocation,
   * chapter prerequisites, weather, private checks, cooldown or the hourly roll. */
  recordLead(id,sourceSummaryZh,context=this.binder.context) {
    if(this.binder.pending.has(id)) return {ok:this.binder.recordLead(id,sourceSummaryZh)};
    return this.tryDiscover(this.pool.get(id),context,'lead',sourceSummaryZh);
  }
  offerQuest(id,context=this.binder.context) {
    if(this.binder.pending.has(id)) return {ok:this.binder.offerQuest(id)};
    return this.tryDiscover(this.pool.get(id),context,'offered');
  }
  inspectObject(id,context=this.binder.context) {
    const q=this.pool.get(id);
    if(q?.discoverySpec?.mode!=='object_inspect') return null;
    return this.tryDiscover(q,{...context,previewDiscovery:false});
  }
  tryDiscover(q,ctx,requestedStatus,summary,progress) {
    const b=this.binder;
    if(!q || this.pool.get(q.id)!==q || !Number.isFinite(ctx?.hour) || b.log.rows.has(q.id)) return null;
    const {hour}=ctx,policy=discoveryPolicy(q,ctx);
    if(requestedStatus && policy.status==='active') return null;
    if(ctx.previewDiscovery && policy.mode==='object_inspect' && !requestedStatus &&
      !q.triggerSpec.behavioralHooks.some(h=>h==='read_auction_marks'||h==='inspected_unmarked_shrine')) return null;
    if(!chapterReady(q,b.aftermath.outcomes,hour) || (scarce(q)&&b.claimed(q.id))) return null;
    if(this.storylines && !this.storylines.allows(q,b,hour,progress)) return null;
    const h=Object.hasOwn(this.history,q.id)?this.history[q.id]:{count:0};
    const declined=b.declines.get(q.id);
    if(declined ? !(hour>=declined.reofferAt) :
      h.count>=q.worldSeedAllocation.cap || hour-h.last<q.triggerSpec.cooldownHours) return null;
    const probability=evaluateTrigger(q,{...ctx,followupHooks:b.aftermath.hooks},this.config);
    if(!probability || h.roll===Math.floor(hour)) return null;
    this.history[q.id]=h;
    h.roll=Math.floor(hour);
    const roll=this.rng.fork('trigger/'+q.id+'/'+h.roll).nextFloat();
    this.telemetry({id:q.id,roll,probability});
    if(roll>=probability) return null;
    const instance=declined?.instance??q.id+'_'+h.count;
    const active=b.active;
    const result=b.discover(q,instance,ctx,summary,requestedStatus);
    if(result.ok) {
      if(!declined) h.count++;
      h.last=hour;
      b.declines.delete(q.id);
      // Preserve the old ambient-interruption rule only for direct encounters.
      const interrupt=active?.q.tier==='emergent_local' && q.tier!=='emergent_local';
      if((interrupt || policy.mode==='ambush_encounter') && b.background.has(q.id) &&
        !b.busy() && !b.inEncounter()) b.focus(q.id,ctx);
    }
    return result;
  }

  tick(context) {
    const expired=this.advanceClock(context);
    if(expired) return expired;
    const b=this.binder,active=b.active;
    if(!active && b.background.size) {
      b.focus(b.trackedQuestId??b.log.preferredId(),context);
      return {ok:true,stage:b.active?.stage};
    }
    const hour=context.hour;
    let notice=null;
    const progress=this.storylines && new Map();
    for(const q of this.order) {
      if(active && !q.discoverySpec && (active.q.tier!=='emergent_local' || b.busy() ||
        b.inEncounter() || q.tier==='emergent_local')) continue;
      const result=this.tryDiscover(q,context,undefined,undefined,progress);
      if(!result) continue;
      if(result.status==='offered' || result.status==='lead') {
        notice=result;
        continue;
      }
      if(!active || b.active!==active) return result;
    }
    if(active) return b.sync(context);
    if(notice) return notice;
    if(hour-this.lastLocal<(this.config.localInterval??24)) return null;
    const q=composeLocalQuest({worldSeed:this.worldSeed,context,sequence:this.sequence,previous:this.previous});
    if(!q) return null;
    const result=this.binder.activate(q,q.id,context);
    if(result.ok){ this.sequence++; this.lastLocal=hour; this.previous=q.title; }
    return result;
  }

  serialize() {
    return structuredClone({version:1,digest:this.digest,history:this.history,sequence:this.sequence,
      ...(this.storylines?{storylines:this.storylines.serialize()}:{}),
      previous:this.previous,lastLocal:Number.isFinite(this.lastLocal)?this.lastLocal:null,binder:this.binder.serialize()});
  }
  prepareRestore(save,context,restoreOptions,rewards) {
    if(save.version!==1||save.digest!==this.digest) throw Error('Wrong seed quest snapshot');
    if(!this.storylines && save.storylines && (save.storylines.version!==1 ||
      !Array.isArray(save.storylines.lines) || save.storylines.lines.length)) throw Error('Missing storyline catalog');
    const selected=this.storylines?.prepareRestore(save,context.hour,this.binder,rewards);
    return ()=>{
      if(this.storylines) {
        this.storylines.restore(selected,this.pool,save);
        this.sortPool();
      }
      this.history=structuredClone(save.history);
      if(this.storylines) this.storylines.history=this.history;
      this.sequence=save.sequence;
      this.previous=save.previous;
      this.lastLocal=save.lastLocal??-Infinity;
      this.binder.restore(save.binder,context,restoreOptions);
    };
  }
  restore(save,context,restoreOptions) {
    this.prepareRestore(save,context,restoreOptions)();
  }
}
