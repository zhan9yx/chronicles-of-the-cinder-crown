import { createEncounterId } from '../../../core/IdentityIds.js';
import { checkTag } from './QuestVoice.js';
import { DialogueSession } from '../DialogueSession.js';
import { adaptFoundation } from '../../../world/terrain/index.js';
import { resolveChoice,stageAvailable } from './UniqueScenarioEvaluator.js';
import { validateBlueprint } from './SeedQuestSchema.js';

/** Project just the selected edge onto QuestService's single-successor stage model. */
function definition(q,instance,current,next) {
  return {id:instance,title:q.title,startStageId:q.start,stages:q.stages.map(s=>({
    id:s.id,title:s.kind==='ending'?q.title:(s.objectiveZh||q.dialogues.find(d=>d.id===s.dialogue).text),
    nextStageId:s.id===current ? next : null,
    objectives:s.kind==='ending'?[]:[{id:s.id,eventType:'seed/choice',targetId:s.id,description:s.objectiveZh||q.title}],
  }))};
}

/** Save only domain values. Hosts own visual objects, resource scopes and player input. */
export class QuestWorldBinder {
  constructor({quests,rewards,budget,passportId,sample,anchor,spawn,npcs,standing,notify=()=>{}}) {
    Object.assign(this,{quests,rewards,budget,passportId,sample,anchor,spawn,npcs,standing,notify});
    this.active=null;
    this.pausedLocal=null;
    this.aftermath={prices:{},flags:[],hooks:[],standings:{},claimed:[]};
    this.entities=[];
    this.journal=[];
  }
  // Retain visited text only, never undiscovered stages, checks or trigger conditions.
  recordPage(page) {
    this.journal.push({title:this.active.q.title,...page});
    if(this.journal.length>100) this.journal.shift();
  }
  claimed(id){return this.budget.hasClaimedWorldUnique('scenario_'+id);}
  suspendLocal() {
    this.clear();
    this.pausedLocal=this.active;
    this.active=null;
  }
  resumeLocal(ctx) {
    this.active=this.pausedLocal;
    this.pausedLocal=null;
    return this.sync(ctx);
  }
  activate(q,instance,ctx) {
    if(this.active||this.claimed(q.id)) return {ok:false,code:'UNAVAILABLE'};
    const accepted=this.quests.acceptQuest({questDef:definition(q,instance),actorId:this.passportId});
    if(!accepted.ok) return accepted;
    this.active={q,instance,stage:q.start,region:ctx.regionId,anchors:{},turn:0};
    return this.sync(ctx);
  }

  sync(ctx) {
    const a=this.active;
    if(!a) return null;
    const s=a.q.stages.find(s=>s.id===a.stage);
    if(s.kind==='ending') return this.settle(s,ctx);
    const d=a.q.dialogues.find(d=>d.id===s.dialogue);
    const actor=a.q.cast.find(p=>p.id===d.speaker);
    const scene=a.q.scenes.find(v=>v.id===s.scene);
    const privateScene=['private_trail','glade'].includes(scene.anchor);
    if(!stageAvailable(s,ctx)||(privateScene?!ctx.privateWorld:ctx.regionId!==a.region)||
      (actor.schedule.length&&!actor.schedule.includes(ctx.timeOfDay))) {
      this.clear();
      return {ok:true,waiting:true,objectiveZh:s.objectiveZh};
    }
    if(this.entities.length) return {ok:true,stage:s.id};
    const origin=a.anchors[scene.id] ||= this.anchor(scene.anchor,ctx,a.instance);
    if(!origin) return {ok:true,waiting:true,objectiveZh:s.objectiveZh};
    const npcId='seed_'+a.instance+'_'+actor.id;
    const specs=[{...actor,kind:'npc',x:0,z:0},...scene.props];
    for(const spec of specs) {
      const x=origin.x+spec.x,z=origin.z+spec.z;
      const size=spec.kind==='npc' ? .28 : spec.kind==='encounter' ? .65 : .24;
      const base=adaptFoundation({x,z,hx:size,hz:size},this.sample,{
        waterY:scene.placement==='quay'?ctx.waterY:undefined,door:false,
      });
      const position={x,z,y:base.floorY};
      const entity={id:npcId+'_'+this.entities.length,spec,position,blocks:base.blocks};
      this.entities.push(entity);
      entity.remove=this.spawn(entity);
    }
    this.npcId=npcId;
    this.npcs?.registerNpc({npcId,transient:true,nameZh:actor.name,titleZh:actor.role,position:this.entities[0].position});
    this.notify({title:a.q.title,text:s.objectiveZh||actor.name,position:this.entities[0].position});
    return {ok:true,stage:s.id};
  }

  open(ctx) {
    if(!this.entities.length) return null;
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
    return result.uiView;
  }

  choose(choiceId,ctx) {
    const a=this.active;
    if(!a || !this.dialogue?.isActive()) return {ok:false,code:'NOT_ACTIVE'};
    const s=a.q.stages.find(t=>t.id===a.stage);
    if(!stageAvailable(s,ctx)) return {ok:false,code:'CONDITION_CHANGED'};
    const choice=a.q.dialogues.find(t=>t.id===s.dialogue).choices.find(c=>c.id===choiceId);
    if(!choice) return {ok:false,code:'BAD_CHOICE'};
    const selected=this.dialogue.choose(choiceId);
    if(!selected.ok) return selected;
    const next=resolveChoice(choice,ctx);
    this.quests.registerQuest(definition(a.q,a.instance,s.id,next));
    const result=this.quests.applyEvent({eventId:a.instance+'_'+a.turn,type:'seed/choice',
      payload:{questId:a.instance,targetId:s.id,choiceId}});
    if(!result.ok || this.quests.getQuestState(a.instance)?.currentStageId!==next)
      throw Error('Quest state out of sync '+a.instance);
    if(s.journalZh) this.recordPage({journalZh:s.journalZh,clueFlavorZh:s.clueFlavorZh});
    a.lastSpeaker=a.q.dialogues.find(t=>t.id===s.dialogue).speaker;
    this.clear();
    a.turn++;
    a.stage=next;
    return this.sync(ctx);
  }

  settle(ending,ctx) {
    const {q,instance,region}=this.active;
    const preferred=this.rewards.catalog.get(ending.reward);
    const reward=preferred.rarityTier<2?preferred:this.budget.resolveWorldAvailableRewardDefinition(ending.reward);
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
    this.quests.setWorldFlag(unlockFlag,true);
    const ledger=this.aftermath;
    ledger.flags.push(unlockFlag);
    if(spawnFollowupHook) ledger.hooks.push(spawnFollowupHook);
    ledger.prices[region]=Math.min(.25,Math.max(-.25,(ledger.prices[region]||0)+tradePriceDelta));
    ledger.standings[factionDelta.id]=(ledger.standings[factionDelta.id]||0)+factionDelta.delta;
    this.standing?.applyStandingDelta({factionId:factionDelta.id,delta:factionDelta.delta,commandId:'seed_'+instance});
    if(['unique_scenario','mythic_omen'].includes(q.tier)) {
      this.budget.registerWorldUniqueClaim('scenario_'+q.id);
      ledger.claimed.push(q.id);
    }
    const speaker=q.cast.find(p=>p.id===this.active.lastSpeaker);
    const flavorZh=this.rewards.catalog.get(reward.rewardId)?.flavorZh || reward.descriptionZh;
    const page={journalZh:ending.text,rewardNameZh:reward.nameZh,flavorZh};
    this.recordPage(page);
    this.active=null;
    this.notify({title:q.title,text:ending.text,...page,reactionZh:ending.reactionZh,speakerNameZh:speaker?.name});
    return {ok:true,ending:ending.id,text:ending.text,grant,reactionZh:ending.reactionZh,...page};
  }
  clear(){
    this.dialogue?.dispose();
    this.dialogue=null;
    if(this.npcId) this.npcs?.unregisterNpc?.(this.npcId);
    this.npcId=null;
    for(const e of this.entities) e.remove?.();
    this.entities=[];
  }
  serialize(){return structuredClone({active:this.active,pausedLocal:this.pausedLocal,aftermath:this.aftermath,journal:this.journal,passportId:this.passportId});}
  restore(save,ctx){
    if(save.passportId!==this.passportId) throw Error('Wrong quest owner');
    this.clear();
    this.active=structuredClone(save.active);
    this.pausedLocal=structuredClone(save.pausedLocal||null);
    if(this.pausedLocal) {
      const {q,instance,stage}=this.pausedLocal;
      validateBlueprint(q);
      this.quests.registerQuest(definition(q,instance));
      if(this.quests.getQuestState(instance)?.currentStageId!==stage) throw Error('Mismatched local quest');
    }
    this.journal=structuredClone(save.journal??[]);
    this.aftermath=structuredClone(save.aftermath);
    for(const id of this.aftermath.claimed) this.budget.registerWorldUniqueClaim('scenario_'+id);
    if(this.active) {
      const {q,instance,stage}=this.active;
      validateBlueprint(q);
      this.quests.registerQuest(definition(q,instance));
      if(this.quests.getQuestState(instance)?.currentStageId!==stage) throw Error('Mismatched quest save');
      this.sync(ctx);
    }
  }
}
