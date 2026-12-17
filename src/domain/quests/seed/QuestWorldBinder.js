import { createEncounterId } from '../../../core/IdentityIds.js';
import { applyConsequences } from './QuestConsequences.js';
import { hasExpired,questHeading } from './QuestTopology.js';
import { checkTag } from './QuestVoice.js';
import { DialogueSession } from '../DialogueSession.js';
import { adaptFoundation } from '../../../world/terrain/index.js';
import { resolveChoice,stageAvailable } from './UniqueScenarioEvaluator.js';
import { QuestAcquisition } from './QuestAcquisition.js';
import { resolveQuestAsset } from './QuestAssets.js';

const DANGEROUS_KEYS=new Set(['__proto__','constructor','prototype']);
const VALID_POLICIES=new Set(['MORTAL','KNOCKOUT_ONLY','SUCCESSOR']);
const VALID_VERBS=new Set(['fight','trade','talk','recruit']);
const readTrimmed=v=>typeof v==='string' && v.trim().length>0 ? v.trim() : null;
const readSafeInt=v=>typeof v==='number' && Number.isSafeInteger(v) ? v : null;
function readPlainRecord(value) {
  if (value===null || typeof value!=='object' || Array.isArray(value)) return null;
  const proto=Object.getPrototypeOf(value);
  if (proto!==Object.prototype && proto!==null) return null;
  const out={};
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key!=='string' || DANGEROUS_KEYS.has(key)) return null;
    const desc=Object.getOwnPropertyDescriptor(value,key);
    if (!desc || !desc.enumerable || !Object.prototype.hasOwnProperty.call(desc,'value')) return null;
    out[key]=desc.value;
  }
  return out;
}
function readPos(raw) {
  if (!raw || typeof raw!=='object') return null;
  const {x,y=0,z}=raw;
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
  return {x:x===0?0:x,y:y===0?0:y,z:z===0?0:z};
}
function normalizeBinding(raw) {
  const plain=readPlainRecord(raw);
  if (!plain) return null;
  const actorId=readTrimmed(plain.actorId);
  const residentId=readTrimmed(plain.residentId);
  const entityId=readTrimmed(plain.entityId);
  const entity=plain.entity && typeof plain.entity==='object' ? plain.entity : null;
  const entityOwnId=readTrimmed(entity?.id);
  if (!actorId && !residentId && !entityId && !entityOwnId) return null;
  let authored=null;
  if (plain.authored!==undefined && plain.authored!==null) {
    const cleanAuthored=readPlainRecord(plain.authored);
    if (!cleanAuthored) return null;
    authored=structuredClone(cleanAuthored);
  }
  const essentialPolicy=VALID_POLICIES.has(plain.essentialPolicy) ? plain.essentialPolicy : undefined;
  const blockedRaw=Array.isArray(plain.blockedVerbs) ? plain.blockedVerbs : (Array.isArray(authored?.blockedVerbs) ? authored.blockedVerbs : []);
  const blockedVerbs=[...new Set(blockedRaw.filter(v=>VALID_VERBS.has(v)))].sort();
  return {
    actorId:actorId ?? entityOwnId ?? entityId ?? null,
    residentId,
    entityId:entityId ?? entityOwnId ?? null,
    entity,
    reuseEntity:plain.reuseEntity===true,
    authored,
    essentialPolicy,
    recruitable:typeof plain.recruitable==='boolean' ? plain.recruitable : undefined,
    blockedVerbs,
    domainId:readSafeInt(plain.domainId) ?? readSafeInt(entity?.domainId) ?? 0,
    floorId:readSafeInt(plain.floorId) ?? readSafeInt(entity?.floorId) ?? 0,
  };
}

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
  constructor({quests,rewards,budget,passportId,sample,anchor,spawn,startCombat,npcs,standing,readScene,resolveActorBinding,onBindingChange,hasAsset=()=>false,notify=()=>{}}) {
    super(quests);
    Object.assign(this,{hasAsset,quests,rewards,budget,passportId,sample,anchor,spawn,startCombat,npcs,standing,readScene,resolveActorBinding,onBindingChange,notify});
    this.aftermath={prices:{},flags:[],hooks:[],standings:{},claimed:[],outcomes:{}};
    this.entities=[];
    this.journal=[];
    this.presentBinding=null;
    this.castBindings=new Map();
    this._successorEntity=null;
  }
  bindCastActor(castId,binding) {
    const key=readTrimmed(castId);
    if (!key) return Object.freeze({ok:false,reason:'invalid_cast_id'});
    const norm=normalizeBinding(binding);
    if (!norm) return Object.freeze({ok:false,reason:'invalid_binding'});
    this.castBindings.set(key,norm);
    return Object.freeze({ok:true,castId:key});
  }
  unbindCastActor(castId) {
    return this.castBindings.delete(castId);
  }
  getPresentBinding() {
    return this.presentBinding;
  }
  getSpeakerPosition() {
    if (this._successorEntity) {
      const sPos=readPos(this._successorEntity.mesh?.position ?? this._successorEntity.position);
      if (sPos) return sPos;
    }
    const first=this.entities[0];
    if (first?.reused && first.entityRef) {
      return readPos(first.entityRef.mesh?.position ?? first.entityRef.position) ?? first.position ?? null;
    }
    return first?.position ? readPos(first.position) : null;
  }
  authorizeDialogueSuccessor({instance,fromActorId,successorId,successorNameZh,castId,entity}={}) {
    const run=instance ? [this.active,...this.background.values()].find(r=>r?.instance===instance) : this.active;
    if (!run) return Object.freeze({ok:false,code:'NO_ACTIVE_QUEST'});
    const nextId=readTrimmed(successorId);
    const prevId=readTrimmed(fromActorId);
    if (!nextId || (prevId && nextId===prevId)) return Object.freeze({ok:false,code:'INVALID_SUCCESSOR'});
    const activeBinding=this.presentBinding && this.presentBinding.instance===run.instance ? this.presentBinding : null;
    const targetCastId=readTrimmed(castId) ?? activeBinding?.castId ?? null;
    if (!targetCastId) return Object.freeze({ok:false,code:'MISSING_CAST_ID'});
    if (activeBinding && activeBinding.castId===targetCastId) {
      if (activeBinding.essentialPolicy==='MORTAL' || activeBinding.authored?.allowSuccession===false) {
        return Object.freeze({ok:false,code:'SUCCESSION_FORBIDDEN'});
      }
      if (prevId && prevId!==activeBinding.actorId && prevId!==activeBinding.authorizedActorId && prevId!==activeBinding.npcId) {
        return Object.freeze({ok:false,code:'SPEAKER_MISMATCH'});
      }
    }
    // Only quest dialogue authorization transfers. Inventory, hostility, debt and party seat stay separate.
    const cleanName=readTrimmed(successorNameZh);
    run.dialogueSuccessors ||= {};
    run.dialogueSuccessors[targetCastId]={
      fromActorId:prevId ?? activeBinding?.actorId ?? null,
      successorId:nextId,
      ...(cleanName ? {successorNameZh:cleanName} : {}),
    };
    if (activeBinding && activeBinding.castId===targetCastId) {
      const nextEntity=entity && typeof entity==='object' ? entity : null;
      if (nextEntity) this._successorEntity=nextEntity;
      this.presentBinding=Object.freeze({
        ...activeBinding,
        successorId:nextId,
        authorizedActorId:nextId,
        speakerNameZh:cleanName ?? activeBinding.speakerNameZh,
        ...(nextEntity && readTrimmed(nextEntity.id) ? {entityId:readTrimmed(nextEntity.id)} : {}),
        ...(nextEntity ? {
          domainId:readSafeInt(nextEntity.domainId) ?? activeBinding.domainId,
          floorId:readSafeInt(nextEntity.floorId) ?? activeBinding.floorId,
        } : {}),
      });
      this.onBindingChange?.(this.presentBinding);
    }
    return Object.freeze({ok:true,instance:run.instance,castId:targetCastId,fromActorId:prevId ?? null,successorId:nextId});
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
    const rawResolved=typeof this.resolveActorBinding==='function'
      ? this.resolveActorBinding({questId:a.q.id,instance:a.instance,stageId:s.id,castActor:actor,ctx})
      : null;
    const explicitBinding=normalizeBinding(rawResolved) ?? this.castBindings.get(actor.id) ?? null;
    const successor=a.dialogueSuccessors?.[actor.id] ?? null;
    const canReuse=Boolean(explicitBinding?.reuseEntity && explicitBinding.entity
      && readPos(explicitBinding.entity.mesh?.position ?? explicitBinding.entity.position));
    if (canReuse) {
      const hostEntity=explicitBinding.entity;
      const hostPos=readPos(hostEntity.mesh?.position ?? hostEntity.position);
      this.entities.push({
        id:npcId,reused:true,entityRef:hostEntity,spec:{...actor,kind:'npc',x:0,z:0},
        position:hostPos,blocks:[],remove:()=>{},
      });
      for (const spec of scene.props) this.spawnProp(spec,scene,origin,ctx,npcId);
    } else {
      const specs=[{...actor,kind:'npc',x:0,z:0},...scene.props];
      for (const spec of specs) this.spawnProp(spec,scene,origin,ctx,npcId);
      if (explicitBinding && this.entities[0]) {
        this.entities[0].actorBinding={
          actorId:explicitBinding.actorId,
          residentId:explicitBinding.residentId,
          entityId:explicitBinding.entityId,
        };
      }
    }
    this.npcId=npcId;
    const baseActorId=explicitBinding?.actorId ?? npcId;
    const speakerNameZh=successor?.successorNameZh ?? actor.name;
    const essentialPolicy=explicitBinding?.authored?.essentialPolicy ?? explicitBinding?.essentialPolicy ?? 'KNOCKOUT_ONLY';
    const recruitable=explicitBinding?.authored?.recruitable ?? explicitBinding?.recruitable ?? false;
    this.presentBinding=Object.freeze({
      worldId:readTrimmed(this.budget?.worldId),
      questId:a.q.id,
      instance:a.instance,
      stageId:s.id,
      castId:actor.id,
      npcId,
      actorId:baseActorId,
      residentId:explicitBinding?.residentId ?? null,
      entityId:explicitBinding?.entityId ?? (canReuse ? readTrimmed(explicitBinding.entity?.id) : this.entities[0]?.id ?? null),
      reusedEntity:canReuse,
      explicitlyBound:Boolean(explicitBinding),
      successorId:successor?.successorId ?? null,
      authorizedActorId:successor?.successorId ?? baseActorId,
      essentialPolicy,
      recruitable,
      blockedVerbs:Object.freeze([...(explicitBinding?.blockedVerbs ?? [])]),
      authored:explicitBinding?.authored ? Object.freeze(structuredClone(explicitBinding.authored)) : null,
      titleZh:a.q.title,
      speakerNameZh,
      speakerRoleZh:actor.role,
      domainId:explicitBinding?.domainId ?? 0,
      floorId:explicitBinding?.floorId ?? 0,
    });
    this.npcs?.registerNpc({npcId,transient:true,nameZh:speakerNameZh,titleZh:actor.role,position:this.getSpeakerPosition()});
    this.onBindingChange?.(this.presentBinding);
    this.announceScene(ctx,s.objectiveZh||actor.name,false,resolution);
    return {ok:true,stage:s.id};
  }

  open(ctx,options={}) {
    this.advanceClock(ctx);
    if(!this.entities.length || this.inEncounter()) return null;
    const requestedActor=readTrimmed(options?.actorId);
    if (requestedActor && this.presentBinding) {
      const allowed=this.presentBinding.successorId
        ? requestedActor===this.presentBinding.authorizedActorId
        : (requestedActor===this.presentBinding.authorizedActorId || requestedActor===this.presentBinding.npcId);
      if (!allowed) return null;
    }
    const {q,stage,instance,turn}=this.active;
    const s=q.stages.find(t=>t.id===stage);
    if(!stageAvailable(s,ctx)) return null;
    const d=q.dialogues.find(t=>t.id===s.dialogue);
    const actor=q.cast.find(t=>t.id===d.speaker);
    const speakerPos=this.getSpeakerPosition();
    if (!speakerPos) return null;
    this.dialogue?.dispose();
    this.dialogue=new DialogueSession({dialogueSessionId:instance+'_'+turn,actorId:this.passportId,director:this.npcs});
    const result=this.dialogue.start({npcId:this.npcId,speakerNameZh:this.presentBinding?.speakerNameZh ?? actor.name,
      speakerTitleZh:actor.role,playerPosition:ctx.position,npcPosition:speakerPos,startNodeId:d.id,
      nodes:[{id:d.id,text:d.text,objectiveZh:s.objectiveZh,journalZh:s.journalZh,clueFlavorZh:s.clueFlavorZh,
        choices:d.choices.map(c=>({id:c.id,label:[checkTag(c.check),c.text].filter(Boolean).join(' '),
          endsDialogue:true,effects:{}}))}]});
    return result.uiView && Object.freeze({...result.uiView,...questHeading(q,this.active.deadlineHour)});
  }

  choose(choiceId,ctx,options={}) {
    const a=this.active;
    if(a && hasExpired(a,ctx)) return this.advanceClock(ctx);
    if(!a || !this.dialogue?.isActive()) return {ok:false,code:'NOT_ACTIVE'};
    const requestedActor=readTrimmed(options?.actorId);
    if (requestedActor && this.presentBinding) {
      const allowed=this.presentBinding.successorId
        ? requestedActor===this.presentBinding.authorizedActorId
        : (requestedActor===this.presentBinding.authorizedActorId || requestedActor===this.presentBinding.npcId);
      if (!allowed) return {ok:false,code:'UNAUTHORIZED_SPEAKER'};
    }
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
    this._successorEntity=null;
    if(this.presentBinding!==null) {
      this.presentBinding=null;
      this.onBindingChange?.(null);
    }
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
