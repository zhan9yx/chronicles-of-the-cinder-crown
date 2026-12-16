import { createEncounterId } from '../../../core/IdentityIds.js';
import { applyConsequences } from './QuestConsequences.js';
import { hasExpired,questHeading } from './QuestTopology.js';
import { checkTag } from './QuestVoice.js';
import { DialogueSession } from '../DialogueSession.js';
import { adaptFoundation } from '../../../world/terrain/index.js';
import { resolveChoice,stageAvailable } from './UniqueScenarioEvaluator.js';
import { QuestAcquisition } from './QuestAcquisition.js';
import { resolveQuestAsset } from './QuestAssets.js';

/** Project just the selected edge onto QuestService's single-successor stage model. */
function definition(q,instance,current,next,deadlineHour) {
  return {id:instance,title:q.title,...questHeading(q,deadlineHour),startStageId:q.start,stages:q.stages.map(s=>({
    id:s.id,title:s.kind==='ending'?q.title:(s.objectiveZh||q.dialogues.find(d=>d.id===s.dialogue).text),
    nextStageId:s.id===current ? next : null,
    objectives:s.kind==='ending'?[]:[{id:s.id,eventType:s.combat?'seed/combat':'seed/choice',targetId:s.id,description:s.objectiveZh||q.title}],
  }))};
}

/** Save only domain values. Hosts own visual objects, resource scopes and player input. */
export class QuestWorldBinder extends QuestAcquisition {
  constructor({quests,rewards,budget,passportId,sample,anchor,spawn,startCombat,npcs,standing,readScene,hasAsset=()=>false,notify=()=>{}}) {
    super(quests);
    Object.assign(this,{hasAsset,quests,rewards,budget,passportId,sample,anchor,spawn,startCombat,npcs,standing,readScene,notify});
    this.aftermath={prices:{},flags:[],hooks:[],standings:{},claimed:[],outcomes:{}};
    this.entities=[];
    this.journal=[];
  }
  // Retain visited text only, never undiscovered stages, checks or trigger conditions.
  recordPage(page,run=this.active) {
    if(page.status==='expired'||page.rewardNameZh) {
      const row=this.log.archive.find(r=>r.instance===run.instance);
      if(row) Object.assign(row,page);
    }
    this.journal.push({questId:run.q.id,title:run.q.title,...questHeading(run.q,run.deadlineHour),...page});
    if(this.journal.length>100) this.journal.shift();
  }
  snapshot() {
    const a=this.active;
    if(!a) return null;
    const stage=a.q.stages.find(s=>s.id===a.stage);
    return {title:a.q.title,...questHeading(a.q,a.deadlineHour),objectiveZh:stage.objectiveZh,
      journalZh:stage.journalZh,clueFlavorZh:stage.clueFlavorZh};
  }
  inEncounter() {return !!this.active?.q.stages.find(s=>s.id===this.active.stage)?.combat;}
  claimed(id){return this.budget.hasClaimedWorldUnique('scenario_'+id);}
  definition(run) {return definition(run.q,run.instance,null,null,run.deadlineHour);}
  spawnProp(spec,scene,origin,ctx,prefix) {
    const request=this.active.q.customAssetRequests?.find(r=>r.assetId===spec.customAssetRef);
    const resolution=resolveQuestAsset(spec,request,this.hasAsset);
    const x=origin.x+spec.x,z=origin.z+spec.z;
    const size=spec.kind==='npc' ? .28 : spec.kind==='encounter' ? .65 : .24;
    const [w,,d]=request?.dimensionsMeters??[size*2,0,size*2];
    const base=adaptFoundation({x,z,hx:w/2,hz:d/2},this.sample,{
      waterY:scene.placement==='quay'?ctx.waterY:undefined,door:false,
    });
    const entity={id:prefix+'_'+this.entities.length,spec:{...spec,...resolution},request,resolution,
      position:{x,z,y:base.floorY},blocks:base.blocks};
    this.entities.push(entity);
    entity.remove=this.spawn(entity);
  }
  assetDiagnostics() {
    return this.entities.filter(e=>e.request).map(e=>({...e.resolution}));
  }

  announceScene(ctx,text,combat=false,resolution) {
    const reading=this.readScene?.(this.active,ctx,'enter');
    const fresh=reading && reading.key!==this.lastReading;
    this.lastReading=reading?.key;
    if(text || fresh || resolution) this.notify({...this.snapshot(),sceneReady:true,combat,
      text:[resolution,reading?.textZh,text].filter(Boolean).join('　')});
  }

  syncCombat(s,scene,ctx,resolution) {
    const a=this.active;
    if(this.encounter || a.battle?.outcome) {
      const outcome=a.battle?.outcome??this.encounter.poll();
      if(!outcome) return {ok:true,combat:true,stage:s.id};
      if(!['victory','defeat'].includes(outcome)) throw Error('Invalid encounter outcome');
      const next=outcome==='victory'?s.combat.victoryTo:s.combat.defeatTo;
      return this.advance(s,next,outcome,ctx);
    }
    const origin=a.anchors[scene.id] ||= this.anchor(scene.anchor,ctx,a.instance);
    if(!origin) return {ok:true,waiting:true,objectiveZh:s.objectiveZh};
    const {x,z}=origin;
    const base=adaptFoundation({x,z,hx:.65,hz:.65},this.sample,{door:false});
    const position={x,z,y:base.floorY};
    const spec=scene.props.find(p=>p.kind==='encounter');
    const request=a.q.customAssetRequests?.find(r=>r.assetId===spec.customAssetRef);
    const scenery=()=>scene.props.filter(p=>p!==spec).forEach(p=>this.spawnProp(p,scene,origin,ctx,id));
    const id='seed_enemy_'+a.instance+'_'+s.id;
    const close=ctx.position && Math.hypot(ctx.position.x-x,ctx.position.z-z)<9 && Math.abs(ctx.position.y-position.y)<4;
    if((close || a.battle?.tactical) && this.startCombat) {
      const encounter=this.startCombat({id,spec,position,combat:s.combat,saved:a.battle});
      if(encounter) {
        this.clear();
        this.encounter=encounter;
        scenery();
        this.announceScene(ctx,null,true,resolution);
        return {ok:true,combat:true,stage:s.id};
      }
    }
    if(!this.entities.length) {
      const asset=resolveQuestAsset(spec,request,this.hasAsset);
      const marker={id,spec:{...spec,...asset},resolution:asset,request,position,blocks:base.blocks};
      this.entities.push(marker);
      marker.remove=this.spawn(marker);
      scenery();
      this.announceScene(ctx,s.objectiveZh,true,resolution);
    } else if(this.readScene) this.announceScene(ctx,null,true);
    return {ok:true,waiting:true,objectiveZh:s.objectiveZh,combat:true};
  }

  sync(ctx,resolution) {
    this.context=ctx;
    const a=this.active;
    if(!a) return null;
    if(hasExpired(a,ctx)) return this.advanceClock(ctx);
    const s=a.q.stages.find(s=>s.id===a.stage);
    if(s.kind==='ending') return this.settle(s,ctx,resolution);
    const d=a.q.dialogues.find(d=>d.id===s.dialogue);
    const actor=a.q.cast.find(p=>p.id===d?.speaker);
    const scene=a.q.scenes.find(v=>v.id===s.scene);
    if(this.encounter) return this.syncCombat(s,scene,ctx);
    const privateScene=['private_trail','glade'].includes(scene.anchor);
    if(!stageAvailable(s,ctx)||(privateScene?!ctx.privateWorld:ctx.regionId!==a.region)||
      (actor?.schedule.length&&!actor.schedule.includes(ctx.timeOfDay))) {
      this.clear();
      return {ok:true,waiting:true,objectiveZh:s.objectiveZh};
    }
    if(s.combat) return this.syncCombat(s,scene,ctx,resolution);
    if(this.entities.length) {
      if(this.readScene) this.announceScene(ctx);
      return {ok:true,stage:s.id};
    }
    const origin=a.anchors[scene.id] ||= this.anchor(scene.anchor,ctx,a.instance);
    if(!origin) return {ok:true,waiting:true,objectiveZh:s.objectiveZh};
    const npcId='seed_'+a.instance+'_'+actor.id;
    const specs=[{...actor,kind:'npc',x:0,z:0},...scene.props];
    for(const spec of specs) this.spawnProp(spec,scene,origin,ctx,npcId);
    this.npcId=npcId;
    this.npcs?.registerNpc({npcId,transient:true,nameZh:actor.name,titleZh:actor.role,position:this.entities[0].position});
    this.announceScene(ctx,s.objectiveZh||actor.name,false,resolution);
    return {ok:true,stage:s.id};
  }

  open(ctx) {
    this.advanceClock(ctx);
    if(!this.entities.length || this.inEncounter()) return null;
    const {q,stage,instance,turn}=this.active;
    const s=q.stages.find(t=>t.id===stage);
    if(!stageAvailable(s,ctx)) return null;
    const d=q.dialogues.find(t=>t.id===s.dialogue);
    const actor=q.cast.find(t=>t.id===d.speaker);
    this.dialogue?.dispose();
    this.dialogue=new DialogueSession({dialogueSessionId:instance+'_'+turn,actorId:this.passportId,director:this.npcs});
    const result=this.dialogue.start({npcId:this.npcId,speakerNameZh:actor.name,speakerTitleZh:actor.role,
      playerPosition:ctx.position,npcPosition:this.entities[0].position,startNodeId:d.id,
      nodes:[{id:d.id,text:d.text,objectiveZh:s.objectiveZh,journalZh:s.journalZh,clueFlavorZh:s.clueFlavorZh,
        choices:d.choices.map(c=>({id:c.id,label:[checkTag(c.check),c.text].filter(Boolean).join(' '),
          endsDialogue:true,effects:{}}))}]});
    return result.uiView && Object.freeze({...result.uiView,...questHeading(q,this.active.deadlineHour)});
  }

  choose(choiceId,ctx) {
    const a=this.active;
    if(a && hasExpired(a,ctx)) return this.advanceClock(ctx);
    if(!a || !this.dialogue?.isActive()) return {ok:false,code:'NOT_ACTIVE'};
    const s=a.q.stages.find(t=>t.id===a.stage);
    if(!stageAvailable(s,ctx)) return {ok:false,code:'CONDITION_CHANGED'};
    const choice=a.q.dialogues.find(t=>t.id===s.dialogue).choices.find(c=>c.id===choiceId);
    if(!choice) return {ok:false,code:'BAD_CHOICE'};
    const selected=this.dialogue.choose(choiceId);
    if(!selected.ok) return selected;
    return this.advance(s,resolveChoice(choice,ctx),choiceId,ctx);
  }

  advance(s,next,choiceId,ctx) {
    const a=this.active;
    this.quests.registerQuest(definition(a.q,a.instance,s.id,next,a.deadlineHour));
    const result=this.quests.applyEvent({eventId:a.instance+'_'+a.turn,type:s.combat?'seed/combat':'seed/choice',
      payload:{questId:a.instance,targetId:s.id,choiceId}});
    if(!result.ok || this.quests.getQuestState(a.instance)?.currentStageId!==next)
      throw Error('Quest state out of sync '+a.instance);
    const resolution=this.readScene?.(a,ctx,'resolve',true)?.textZh;
    if(s.journalZh || resolution) this.recordPage({
      journalZh:[s.journalZh,resolution].filter(Boolean).join('　'),clueFlavorZh:s.clueFlavorZh});
    if(s.dialogue) a.lastSpeaker=a.q.dialogues.find(t=>t.id===s.dialogue).speaker;
    delete a.battle;
    this.clear();
    a.turn++;
    a.stage=next;
    const transition=this.sync(ctx,resolution);
    return resolution && transition?.waiting ? {...transition,resolution} : transition;
  }

  resolveReward(id) {
    const preferred=this.rewards.catalog.get(id);
    return preferred.rarityTier<2?preferred:this.budget.resolveWorldAvailableRewardDefinition(id);
  }

  settle(ending,ctx,resolution) {
    const {q,instance}=this.active;
    const reward=this.resolveReward(ending.reward);
    if(!reward) return {ok:false,code:'NO_NATIVE_REWARD'};
    const grant=this.rewards.grantFromWorldEvent({
      opportunityId:createEncounterId({deterministicSeed:instance}),stageId:ending.id,
      recipientPassportId:this.passportId,recipientActorId:this.passportId,
      rewardDefinitionId:reward.rewardId,sourceQuestName:q.title,acquiredGameDay:Math.floor(ctx.hour/24)+1,
    });
    if(!grant.ok) return grant;
    const result=this.quests.turnInAndClaimReward({questId:instance,actorId:this.passportId});
    if(!result.ok) return result;
    const {factionDelta,unlockFlag,spawnFollowupHook,tradePriceDelta=0}=ending.aftermath;
    applyConsequences(this,this.active,ending.id,ctx.hour,{unlockFlag,spawnFollowupHook,
      priceDelta:tradePriceDelta,factionId:factionDelta.id,factionRepDelta:factionDelta.delta});
    if(['unique_scenario','mythic_omen'].includes(q.tier)) {
      this.budget.registerWorldUniqueClaim('scenario_'+q.id);
      this.aftermath.claimed.push(q.id);
    }
    const speaker=q.cast.find(p=>p.id===this.active.lastSpeaker);
    const flavorZh=this.rewards.catalog.get(reward.rewardId)?.flavorZh || reward.descriptionZh;
    const page={...questHeading(q,this.active.deadlineHour),journalZh:ending.text,rewardNameZh:reward.nameZh,flavorZh};
    this.recordPage(page);
    this.active=null;
    this.notify({title:q.title,text:[resolution,ending.text].filter(Boolean).join('　'),...page,
      reactionZh:ending.reactionZh,speakerNameZh:speaker?.name});
    return {ok:true,ending:ending.id,text:ending.text,grant,reactionZh:ending.reactionZh,...page};
  }
  clear(){
    this.lastReading=undefined;
    this.encounter?.dispose();
    this.encounter=null;
    this.dialogue?.dispose();
    this.dialogue=null;
    if(this.npcId) this.npcs?.unregisterNpc?.(this.npcId);
    this.npcId=null;
    for(const e of this.entities) e.remove?.();
    this.entities=[];
  }
  serialize(){
    return structuredClone({...this.saveRuns(),aftermath:this.aftermath,journal:this.journal,passportId:this.passportId});
  }
  restore(save,ctx,{deferScene=false}={}){
    if(save.passportId!==this.passportId) throw Error('Wrong quest owner');
    this.clear();
    this.restoreRuns(structuredClone(save),ctx);
    this.journal=structuredClone(save.journal??[]);
    this.aftermath=structuredClone(save.aftermath);
    this.aftermath.outcomes??={};
    for(const id of this.aftermath.claimed) this.budget.registerWorldUniqueClaim('scenario_'+id);
    this.advanceClock(ctx);
    if(!deferScene) this.sync(ctx);
  }
}
