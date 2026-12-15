import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CinderCrownSteamApp } from '../src/main.js';
import { WorldClock } from '../src/time/index.js';
import { createEventBus } from '../src/core/EventBus.js';
import { QuestService } from '../src/domain/quests/index.js';
import { CombatService } from '../src/domain/combat/index.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { tickUnifiedWorld, queueWorldRestore } from '../src/app/UnifiedWorldRuntime.js';
import { liveExemplar } from '../src/dev/LiveExemplars.js';
import { convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { MacroWorldGraph } from '../src/world/MacroWorldGraph.js';
import { createSettlementTopology } from '../src/world/topology/SettlementTopology.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EquipmentService } from '../src/domain/inventory/EquipmentService.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';

const point=(x=0,z=0)=>({x,y:0,z});
const character=(id,faction='party',x=0)=>createCharacter({
  id,name:id,classId:faction==='party'?'wizard':'fighter',level:5,faction,position:point(x),
});
const saved=rt=>JSON.parse(JSON.stringify(rt.serialize()));

function fixture() {
  const hero=character('hero');
  const g=Object.assign(Object.create(CinderCrownSteamApp.prototype),{
    seed:'test',party:[hero],selectedPartyId:hero.id,worldEntities:[],worldClock:new WorldClock(),
    combatService:new CombatService({seed:'test'}),actorGroup:new THREE.Group(),worldPorts:{},
    worldDirector:{buildActor3D:()=>new THREE.Group(),sculptor:{faceDirection(){}}},
    hud:{showRegionBanner(){},spawnFloatingCallout(){}},_getActiveV18WeatherId:()=> 'clear',
    _syncHud(){},_advanceIfAiTurn(){},_checkCombatVictoryOrDefeat(){},_primeUnitV10CombatStats(){},
    _syncDruidWildShape3DMesh(){},_syncPostImpactUnitState(){},_refreshSurfaceMeshes(){},
    _rebuildInteractableCache(){},_triggerV19CombatCutInAndFourStageVfx(){},
    loreAndBounties:{getTacticalBonusAgainst:()=>0},audio:{playSpellOrAttack(){}},
    renderer3d:{camera:new THREE.PerspectiveCamera(52,1.5,0.2,999),cameraController:{
      minPitch:0.25,maxPitch:1.3,currentPitch:0.7,currentYaw:0,currentDistance:9,currentTarget:point(),
    },spawnSpellVfx(...args){g.vfxArgs=args;}},
  });
  g.combat=g.combatService.engine;
  g._spawnUnitEntity(hero,{kind:'party'});
  return g;
}

function combatGame() {
  const g=fixture();
  const enemy=character('enemy','hostile',3);
  enemy.hp=enemy.maxHp=150;
  g._spawnUnitEntity(enemy,{kind:'enemy'});
  tickUnifiedWorld(g,.05,false);
  g.combatService.startEncounter([...g.party,enemy]);
  const world=g.unifiedWorld;
  world.begin();
  return {g,world,enemy,hero:g.party[0]};
}

test('main action waits for contact, pause freezes it, VFX has no damage callback and threat uses actual loss',()=>{
  const {g,world,enemy,hero}=combatGame();
  world.switchMode('REALTIME');
  const def={id:'magic_missile',name:'奥术飞弹',range:18,targetType:'enemy'};
  g._performCombatOrExploreAction(hero,def,enemy,enemy.position);
  assert.equal(g.vfxArgs.length,3);
  assert.equal(world.battle.busy,true);
  world.step(.1);
  world.switchMode('ACTIVE_PAUSE');
  world.step(20);
  assert.equal(world.battle.clock.simMs,100);
  assert.equal(enemy.hp,150);
  world.switchMode('REALTIME');
  world.step(.22);
  const loss=150-enemy.hp;
  assert.ok(loss>0);
  assert.equal(world.raid.threat.get(enemy.id).score(hero.id),loss);
  world.step(.15);
  assert.equal(150-enemy.hp,loss);
  assert.equal(hero.action,0);
  world.step(5.53);
  assert.equal(g.combat.round,2);
  assert.equal(hero.action,1);
  world.dispose();
});

test('mid-windup JSON reload preserves actor identity, deterministic contact and a single resource spend',()=>{
  const {world,hero,enemy}=combatGame();
  world.switchMode('REALTIME');
  assert.ok(world.battle.submit({actorId:hero.id,skillId:'magic_missile',targetIds:[enemy.id]}).ok);
  world.step(.12);
  const s=saved(world),g=fixture();
  queueWorldRestore(g,s);
  tickUnifiedWorld(g,.2,false);
  world.step(.2);
  assert.equal(g.combat.combatants.get(hero.id),g.party[0]);
  assert.equal(g.combat.combatants.get(enemy.id).hp,enemy.hp);
  assert.ok(enemy.hp<150);
  assert.equal(g.party[0].spellSlots[1],hero.spellSlots[1]);
  const struck=saved(g.unifiedWorld);
  queueWorldRestore(g,struck);
  tickUnifiedWorld(g,.2,false);
  assert.equal(g.combat.combatants.get(enemy.id).hp,enemy.hp);
  assert.equal(g.unifiedWorld.battle.mode,'REALTIME');
  queueWorldRestore(g,null);
  world.dispose();
});

test('turn ownership, action vs clip, atomic service rejection and idle time',()=>{
  const {world,g,hero,enemy}=combatGame();
  world.step(90);
  assert.equal(world.battle.clock.simMs,0);
  const a=g.combat.getActiveCombatant(),b=a===hero?enemy:hero;
  assert.equal(world.battle.submit({actorId:b.id,skillId:'basic_melee'}).code,'NOT_ACTORS_TURN');
  a.availableActions=['fire_bolt'];
  a.knownActions=['basic_melee'];
  assert.equal(world.battle.ready(a.id,'fire_bolt'),false);
  b.position.x=99;
  const result=world.battle.resolveTurn({actorId:a.id,skillId:'basic_melee',targetIds:[b.id]});
  assert.equal(result.ok,false);
  assert.equal(a.action,1);
  assert.equal(world.battle.busy,false);
  world.dispose();
});

test('resident UI uses existing talk and trade, recruits one real actor, survives a world reload',()=>{
  const g=fixture(),seen=[];
  g._interactWithEntityNow=e=>seen.push(e.id);
  g.openRegionalTrade=id=>seen.push(id);
  const e=g._spawnNpcOrCompanionEntity({id:'vera',kind:'npc',name:'维拉',position:point(2),marketId:'port'});
  tickUnifiedWorld(g,.1,false);
  const rt=g.unifiedWorld;
  for (const verb of ['talk','trade','recruit']) assert.ok(rt.residents.act(e.id,verb).ok);
  assert.deepEqual(seen,['vera','port']);
  assert.equal(rt.raid.slots.get(e.id).controller,'npc_ai');
  assert.equal(rt.residents.brain.get(e.id).tier,2);
  assert.equal(g.party[1],e.unit);
  assert.equal(rt.residents.act(e.id,'recruit').ok,false);
  const restored=fixture();
  restored._spawnNpcOrCompanionEntity({id:'vera',kind:'npc',name:'维拉',position:point(2)});
  const snapshot=rt.serialize();
  e.unit.position.x=999;
  assert.equal(snapshot.recruits[0].position.x,2);
  queueWorldRestore(restored,JSON.parse(JSON.stringify(snapshot)));
  tickUnifiedWorld(restored,.1,false);
  assert.deepEqual(restored.party.map(u=>u.id),['hero','vera']);
  assert.equal(restored.unifiedWorld.raid.slots.size,2);
  assert.equal(restored.worldEntities.length,2);
  assert.equal(restored.worldEntities[1].unit,restored.party[1]);
  rt.dispose();
  queueWorldRestore(restored,null);
});

test('assault starts one encounter, visible witness opens a case, no bounty is paid on resident defeat',()=>{
  const g=fixture();
  g.worldPorts.visible=()=>true;
  for (const id of ['smith','watch']) g._spawnNpcOrCompanionEntity({
    id,name:id,kind:'npc',position:point(1),factionId:'town',isGuard:id==='watch',
  });
  g._beginCombatEncounterWithNearby=()=>{
    g.combatService.startEncounter(g.worldEntities.map(e=>e.unit).filter(Boolean));
    g.unifiedWorld.begin();
  };
  tickUnifiedWorld(g,.05,false);
  const r=g.unifiedWorld.residents;
  assert.ok(r.act('smith','fight').ok);
  assert.equal(r.brain.get('smith').stance,'HOSTILE');
  assert.equal(r.reports.size,0);
  r.fileReports();
  assert.equal(r.bounties.get('town'),1);
  const e=g.worldEntities.find(e=>e.id==='smith');
  e.unit.hp=0;
  g._onEnemyDefeated(e);
  assert.equal(r.brain.serialize().data.residents[0][1].status,'dead');
  g.unifiedWorld.dispose();
});

test('real macro graph produces camps on dry land and retains the same inhabitants on streaming back',()=>{
  const g=fixture();
  g.macroGraph=new MacroWorldGraph('test');
  g.party[0].position={x:-1953,y:46,z:-1112};
  tickUnifiedWorld(g,.1,false);
  const {wild}=g.unifiedWorld;
  const a=wild.camps.actors().find(a=>wild.entities.has(a.actorId));
  assert.ok(a);
  const sample=g.macroGraph.sampleMacro(a.pos.x,a.pos.z);
  assert.equal(sample.isWater,false);
  const id=a.actorId;
  g.party[0].position=point();
  g.unifiedWorld.step(.1,false);
  assert.equal(wild.entities.has(id),false);
  g.party[0].position=a.pos;
  g.unifiedWorld.step(.1,false);
  assert.equal(wild.entities.get(id).unit.monsterAppearance.appearanceHash,a.appearance.appearanceHash);
  g.unifiedWorld.dispose();
  assert.equal(g.worldEntities.length,1);
});

test('custom species and density bind native gel, committed death persists across unload',()=>{
  const g=fixture();
  g.worldPorts={roll:key=>key.endsWith('density')?0:0.5,topology:createSettlementTopology({fixed:[]}),
    species:{mire_slime:SPECIES.mire_slime}};
  g.macroGraph={sampleMacro:()=>({height:4,waterY:0,biome:'marsh'})};
  g.party[0].position=point(125,125);
  tickUnifiedWorld(g,.1,false);
  const w=g.unifiedWorld.wild;
  const e=[...w.entities.values()][0];
  assert.equal(e.campVisual.group.name,'exemplar_slime');
  assert.ok(w.goals.get(e.id).destination);
  assert.ok(w.camps.serialize().data.camps.some(c=>c.spawn.anchors.some(a=>a.kind==='vent')));
  e.unit.hp=0;
  g.unifiedWorld.defeated(e);
  g.unifiedWorld.step(.1,false);
  assert.equal(w.entities.has(e.id),false);
  const s=saved(g.unifiedWorld);
  queueWorldRestore(g,s);
  tickUnifiedWorld(g,.1,false);
  assert.equal(g.unifiedWorld.wild.entities.has(e.id),false);
  queueWorldRestore(g,null);
});

test('native viewer retains real materials and skeleton at both LODs, release never destroys borrowed resources',async()=>{
  for (const id of ['exemplar_slime','exemplar_wearable_avatar']) for (const lodLevel of [0,1]) {
    const entry=await liveExemplar(id);
    const handle=entry.buildVisual({lodLevel});
    const result=convertHandleToThreeGroup(handle,true,lodLevel);
    const mesh=result.group.getObjectByProperty('isMesh',true);
    assert.ok(result.stats.totalVertices>0 && mesh.material.wireframe);
    handle.animate(.32,'attack');
    if (handle.avatar) {
      handle.setMode('exhibit');
      assert.ok(handle.group.getObjectByName('__display_stand'));
      handle.setMode('wearable');
      assert.equal(handle.group.getObjectByName('__display_stand'),undefined);
    } else assert.equal(handle.group.getObjectByName('gel').material.name,'translucent_gel');
    result.dispose();
    assert.equal(mesh.material.wireframe,false);
    handle.dispose();
  }
});

test('session camera follows the real hero, hides the head, restores original layers and orbit projection',()=>{
  const g=fixture();
  tickUnifiedWorld(g,.1,false);
  const r=g.renderer3d,rt=g.unifiedWorld;
  const toggle=()=>rt.shortcut({shiftKey:true,code:'KeyV',preventDefault(){},stopImmediatePropagation(){}});
  toggle();
  rt.step(.1,false);
  assert.equal(r.perspectiveRig.update(.25).mode,'FIRST_PERSON');
  assert.equal(r.perspectiveRig.showHands,true);
  assert.equal(r.camera.layers.isEnabled(1),false);
  toggle();
  r.perspectiveRig.update(.25);
  rt.step(.1,false);
  assert.equal(r.perspectiveRig,null);
  assert.equal(r.camera.fov,52);
  assert.equal(r.camera.layers.mask,1);
  rt.dispose();
});

// Deliver real handshake, command, ack and scoped delta packets without opening TCP ports.
function roomPeer(routes,localPeerId,localActorId,companions=[],ports={}) {
  const transport={
    impairment:{},state:'HANDSHAKING',
    onMessage(listener){routes.set(localPeerId,listener);return ()=>routes.delete(localPeerId);},
    onTransportReconnected(){},notifySessionPhase(s){this.state=s;},getMetrics(){return {};},
    send(packet,{targetPeerId}={}) {
      for (const [peer,fn] of routes) {
        if (peer===localPeerId || (targetPeerId && targetPeerId!=='*' && peer!==targetPeerId)) continue;
        queueMicrotask(()=>fn(structuredClone({...packet,fromPeerId:localPeerId})));
      }
      return 1;
    },
  };
  return new HostAuthoritativeSession({transport,localPeerId,localActorId,getRaidCompanions:()=>companions,...ports});
}

test('four room peers plus twenty host NPCs share one authority, replay and scoped timeline',async t=>{
  const routes=new Map();
  const members=Array.from({length:20},(_,i)=>character('npc'+i));
  const host=roomPeer(routes,'host','hero',members),peers=[host];
  t.after(async()=>{for (const p of peers.reverse()) await p.dispose();});
  await host.joinRoom('room',{role:'host',initialPosition:point()});
  for (let i=1;i<4;i++) {
    const guest=roomPeer(routes,'guest'+i,'friend'+i);
    peers.push(guest);
    await guest.joinRoom('room',{role:'client',hostPeerId:'host',initialPosition:point()});
  }
  const start=await host.submitCommand('combat/start',{enemies:[{id:'bat',hp:800,position:point(3)}]});
  assert.ok(start.ok);
  assert.equal(start.data.raid.seats.length,24);
  assert.equal(start.data.raid.seats.filter(s=>s.peerId===null).length,20);
  assert.equal((await peers[1].submitCommand('combat/action',{actorId:'hero'})).ok,false);
  const active=peers.find(p=>p.localActorId===start.data.activeCombatantId);
  assert.ok(active);
  const cast=()=>active.submitCommand('combat/action',{actionId:'magic_missile',targetId:'bat'},{commandId:'test_cast'});
  const hit=await cast();
  assert.ok(hit.ok);
  assert.equal((await cast()).idempotentReplay,true);
  for (const p of peers) {
    const state=p.getCombatProjection().combat;
    assert.equal(state.combatants.bat.hp,hit.data.combat.combatants.bat.hp);
    assert.equal(state.raid.timelines[0].clip,'cast');
    assert.doesNotMatch(JSON.stringify(state),/privateState|hiddenFortune|loadouts/);
  }
  const end=await active.submitCommand('combat/end_turn');
  assert.ok(end.ok);
  assert.ok(peers.some(p=>p.localActorId===end.data.activeCombatantId));
});

test('tactical camp turn plays a species attack through recovery, then returns initiative once',()=>{
  const {world,g,hero,enemy}=combatGame();
  Object.assign(enemy,{campId:'den',monsterAppearance:{speciesId:'mossback_bear'},
    parts:['claw','jaw'],availableActions:['attack_bite','attack_claw_r']});
  enemy.position=point(1);
  if (g.combat.getActiveCombatant()===hero) g.combatService.endTurn();
  const turn=g.combatService.getCurrentTurnId();
  world.step(.4);
  world.step(.1);
  assert.match(world.battle.timelines[0].clip,/attack_bite|attack_claw_r/);
  assert.equal(g.combatService.getCurrentTurnId(),turn);
  world.step(.25);
  assert.equal(enemy.action,0);
  world.step(.75);
  assert.equal(g.combat.getActiveCombatant(),hero);
  const owned=g.combatService.getCurrentTurnId();
  world.step(1);
  assert.equal(g.combatService.getCurrentTurnId(),owned);
  world.dispose();
});

test('paused planning starts no VFX and missing line of sight cancels before contact',()=>{
  const {world,g,hero,enemy}=combatGame();
  world.switchMode('REALTIME');
  world.switchMode('ACTIVE_PAUSE');
  g.worldPorts.visible=()=>false;
  g._performCombatOrExploreAction(hero,g._lookupCombatAction('magic_missile'),enemy,enemy.position);
  assert.equal(g.vfxArgs,undefined);
  world.step(4);
  assert.ok(world.battle.busy);
  assert.equal(world.switchMode('TURN_BASED'),false);
  world.switchMode('REALTIME');
  world.step(.4);
  assert.equal(g.vfxArgs.length,3);
  assert.equal(enemy.hp,150);
  assert.equal(hero.action,1);
  assert.equal(world.battle.effects.size,0);
  world.dispose();
});

test('live action after a movement save rebinds the main impact once without replaying the VFX',()=>{
  const {world,g,hero,enemy}=combatGame();
  world.switchMode('REALTIME');
  assert.ok(world.battle.move(hero.id,point(.5)).ok);
  g._performCombatOrExploreAction(hero,g._lookupCombatAction('magic_missile'),enemy,enemy.position);
  world.step(.12);
  const next=fixture();
  let impacts=0;
  next._syncPostImpactUnitState=()=>impacts++;
  queueWorldRestore(next,saved(world));
  tickUnifiedWorld(next,.3,false);
  assert.equal(impacts,1);
  next.unifiedWorld.step(.8);
  assert.equal(impacts,1);
  assert.equal(next.vfxArgs,undefined);
  assert.equal(next.party[0].position.x,.5);
  world.dispose();
  queueWorldRestore(next,null);
});

test('equipment revision binds a real fitted coat, then restores the original hero on unequip',async()=>{
  const g=fixture(),actorId='hero',itemId='harbor_coat',slot='upper_outfit';
  const entry=await liveExemplar('exemplar_wearable_avatar');
  const model=entry.buildVisual({lodLevel:1});
  const item=model.descriptors.find(d=>d.garmentMeta.id===itemId);
  const inventoryService=new InventoryService();
  inventoryService.ensureActor(actorId,[{id:itemId,quantity:1}]);
  g.equipmentService=new EquipmentService({inventoryService});
  g.worldPorts.wearable=id=>id===itemId?item:null;
  tickUnifiedWorld(g,.1,false);
  assert.equal(g.unifiedWorld.view,undefined);
  assert.ok(g.equipmentService.equip({actorId,itemId,slot,commandId:'wear'}).ok);
  g.unifiedWorld.step(.1);
  const {avatar,mounts}=g.unifiedWorld.view;
  assert.equal(mounts.equipped.size,1);
  assert.ok(avatar.root.visible);
  assert.ok(avatar.root.getObjectByName('harbor_coat/chest'));
  assert.equal(avatar.root.getObjectByName('__display_stand'),undefined);
  assert.ok(g.equipmentService.unequip({actorId,slot,commandId:'remove'}).ok);
  g.unifiedWorld.step(.1);
  assert.equal(avatar.root.visible,false);
  assert.equal(mounts.equipped.size,0);
  queueWorldRestore(g,null);
  model.dispose();
});

test('raw joints and submeshes share the gallery surface semantics and dispose only once per world',()=>{
  const h=new PackWorldHydrator();
  const grid=new VoxelCraftGrid(4,4,4,{materialKeys:['translucent_gel']});
  grid.box(0,0,0,3,3,3,0x235666,'translucent_gel');
  const raw=grid.meshWithBakedAO().buffers[0];
  const joint=(name,buffers,children=[])=>({isBone:true,name,position:point(),rotation:point(),buffers,children});
  const handle={object3D:joint('root',[],[joint('jaw',[raw])])};
  const pivot=h._convertVisualHandleToTemplateGroup(handle,'rig');
  const mesh=pivot.getObjectByName('jaw').children[0];
  const plain=h._convertVisualHandleToTemplateGroup({mesh:{subMeshes:[{},raw]}},'static');
  const other=h._cloneTemplateGroup(plain).children[0];
  assert.equal(mesh.material.name,'translucent_gel');
  assert.equal(mesh.material,other.material);
  assert.equal(other.renderOrder,2);
  assert.ok(mesh.geometry.hasAttribute('aGel'));
  assert.equal(mesh.castShadow,false);
  const gallery=convertHandleToThreeGroup(handle);
  const preview=gallery.group.getObjectByName('jaw').children[0];
  assert.equal(preview.material.name,mesh.material.name);
  assert.ok(preview.geometry.hasAttribute('aGel'));
  let frees=0;
  mesh.material.addEventListener('dispose',()=>frees++);
  gallery.dispose();
  assert.equal(frees,0);
  h.dispose();
  assert.equal(frees,1);
});

test('main room input uses the host service and applies public turns without a second local roll',async t=>{
  const g=fixture(),foe=character('bat','hostile',1);
  const routes=new Map();
  foe.hp=foe.maxHp=500;
  g._spawnUnitEntity(foe,{kind:'enemy'});
  const session=roomPeer(routes,'host','hero',[],{combatService:g.combatService,externalServicesOwnedByCaller:true,
    getCombatActor:id=>g.worldEntities.find(e=>e.id===id)?.unit});
  g.multiplayerRuntime={session};
  t.after(async()=>{queueWorldRestore(g,null);await session.dispose();});
  await session.joinRoom('room',{role:'host',initialPosition:point()});
  tickUnifiedWorld(g,.05,false);
  const world=g.unifiedWorld;
  const start=await g._beginCombatEncounterWithNearby(point(),12);
  assert.ok(start.ok);
  assert.ok(world.room.active && g._buildCombatStateForHud().isPlayerTurn);
  assert.equal(world.switchMode('REALTIME'),false);
  const cast=await g._performCombatOrExploreAction(g.party[0],{id:'magic_missile'},foe,foe.position);
  assert.ok(cast.ok);
  assert.equal(foe.hp,cast.data.combat.combatants.bat.hp);
  assert.ok(foe.hp<500);
  assert.equal(g.party[0].action,0);
  assert.ok((await g._endCurrentCombatTurn()).ok);
  assert.equal(g.party[0].action,1);
  await session.leaveRoom();
  tickUnifiedWorld(g,.05,false);
  assert.equal(world.online,false);
  assert.equal(g.combat.inCombat,false);
});

for (const subscribed of [false,true]) test('a companion can finish on initiative and advance the shared objective, event bus '+subscribed,async t=>{
  const ally=character('scout');
  Object.assign(ally,{initiativeBonus:90,knownActions:['basic_melee']});
  ally.abilities.STR=30;
  const eventBus=createEventBus();
  const services=subscribed?{combatService:new CombatService({eventBus,seed:'CINDER-MP-COMBAT-V1'}),
    questService:new QuestService({eventBus})}:{};
  const routes=new Map(),host=roomPeer(routes,'host','captain',[ally],services);
  const guest=roomPeer(routes,'guest','hero'),g=fixture();
  t.after(async()=>{queueWorldRestore(g,null);await guest.dispose();await host.dispose();});
  await host.joinRoom('room',{role:'host',initialPosition:point()});
  await guest.joinRoom('room',{role:'client',hostPeerId:'host',initialPosition:point()});
  g.multiplayerRuntime={session:guest};
  const foe=character('raider','hostile',1);
  g._spawnUnitEntity(foe,{kind:'enemy'});
  tickUnifiedWorld(g,.05,false);
  const questId='watch_post';
  const questDefinition={id:questId,title:'哨塔遇袭',stages:[
    {id:'slay',title:'击退劫掠者',nextStageId:'report',objectives:[
      {id:'raid',type:'kill',targetId:'ash_raider',requiredCount:1,description:'守住哨塔'}]},
    {id:'report',title:'向岗哨报信',nextStageId:null,objectives:[
      {id:'watch',type:'interact',targetId:'watch',requiredCount:1,description:'向岗哨报信'}]},
  ],rewards:{goldGp:0,xp:0,items:[],worldFlags:[]}};
  assert.ok((await host.submitCommand('quest/accept',{questId,questDefinition})).ok);
  const start=await host.submitCommand('combat/start',{enemies:[
    {id:'raider',archetypeId:'ash_raider',hp:1,ac:1,position:point(1)}]});
  assert.ok(start.ok);
  assert.equal(start.data.inCombat,false);
  assert.equal(start.data.raid.timelines[0].actorId,ally.id);
  for (const s of [host,guest]) assert.equal(s.questService.getQuestState(questId).currentStageId,'report');
  assert.equal(foe.hp,0);
  assert.equal(g.combat.inCombat,false);
});

test('class-dependent cost survives the encounter catalog and spends the correct budget',()=>{
  const {world,g,hero}=combatGame();
  world.switchMode('REALTIME');
  Object.assign(hero,{classId:'rogue',action:0,bonusAction:1,knownActions:['act_dash']});
  assert.ok(world.battle.ready(hero.id,'act_dash'));
  assert.ok(world.battle.submit({actorId:hero.id,skillId:'act_dash',targetIds:[hero.id]}).ok);
  world.step(.35);
  assert.equal(g.combatService.getBudgetSnapshot(hero.id).bonusActionsRemaining,0);
  assert.equal(hero.action,0);
  world.dispose();
});
