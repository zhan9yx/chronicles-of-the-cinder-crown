import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { createSessionFrame } from '../src/app/frame/SessionFrame.js';
import { FamilyRuntime } from '../src/app/FamilyRuntime.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { worldRegistry } from '../src/content/world_registry/index.js';
import { WorldClock } from '../src/time/index.js';
import { UnifiedWorldRuntime } from '../src/app/UnifiedWorldRuntime.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { InputRouter } from '../src/input/InputRouter.js';
import { interiorIntents } from '../src/app/InteriorIntents.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { threeVisualGeometry } from '../src/core/geometry/ThreeVisualGeometry.js';
import { convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { convertLandmark } from '../src/dev/lightingPreviewApp.js';

const pos={x:0,y:0,z:0};

test('session ticket runs each owner once, skips guest and shares the network clock',()=>{
  const trace=[];
  const game={_activeSessionId:'one',party:[{}],worldClock:{tick:dt=>trace.push(dt)},
    _beginSessionFrame:id=>trace.push(id)};
  const frame=createSessionFrame(game);
  assert.deepEqual(frame.begin(1,.1).ran,['clock','simulation','quests','world','presentation']);
  assert.deepEqual(frame.begin(1,.1).ran,[]);
  assert.ok(frame.finish(1,{},false));
  assert.ok(!frame.finish(1,{},false));
  assert.deepEqual(frame.begin(1,.1).ran,[]);
  game.multiplayerRuntime={session:{roomId:'id',role:'client'}};
  assert.deepEqual(frame.begin(2,.1).ran,['presentation']);
  game.multiplayerRuntime.session.role='host';
  game.coopSession={joinedRoom:true,worldClock:game.worldClock};
  assert.deepEqual(frame.begin(3,.1).ran,['presentation']);
  game._activeSessionId='two';
  assert.equal(frame.finish(3,{},false),false);
  assert.deepEqual(trace,[.1,1]);
  frame.dispose();
});

test('all 30 behaviours resolve from live cards, animal care and wild residents persist together',()=>{
  assert.deepEqual([families.camps,families.wild,families.domestic].map(v=>Object.keys(v).length),[7,13,10]);
  for(const spec of Object.values(families.profiles))
    assert.equal(worldRegistry.get(spec.family.id).species,spec.speciesId);
  const build=()=>new FamilyRuntime({wildSites,domesticActors:()=>[{actorId:'pet',speciesId:'hound',pos,alive:true}],
    animalReachable:()=>true,canCare:()=>true,wildReachable:()=>true},()=>.5);
  const spec=families.wild.deer;
  const biome=spec.biomes[0];
  const wildSites=[{site:{id:'wild',biomeId:biome,habitatId:spec.family.habitats[0],center:pos,radiusM:20,
    capacity:3,anchors:[{id:'grass',kind:'grass',slots:1,pos}]},roster:{
    actors:[{actorId:'deer',pos,alive:true,hpRatio:1,parts:spec.parts,brokenParts:[],
      availableActions:spec.availableActions,equippedIds:[]}],
    appearances:[appearance('deer','deer',biome,0,'beef0001',[])]}}];
  const sim=build();
  const frame={simMs:100,tick:1,dtMs:100,date:new WorldClock().getCalendarDate(),weather:'clear'};
  const actors=[{actorId:'hero',alive:true,pos}];
  const first=sim.step(frame,actors);
  assert.equal(first.wild.decisions.length,1);
  assert.equal(first.domestic.decisions.length,1);
  const care={actorId:'pet',type:'care',eventId:'treat_1',payload:{ownerId:'hero'}};
  assert.ok(sim.bonds.apply(care).ok);
  const next=build();
  next.restore(JSON.parse(JSON.stringify(sim.serialize())));
  const later={...frame,tick:2,simMs:200};
  assert.deepEqual(next.step(later,actors),sim.step(later,actors));
  assert.equal(next.bonds.apply(care).reason,'duplicate_event');
  next.dispose();
  sim.dispose();
});

for (const mode of ['TURN_BASED','REALTIME']) test(mode+' live condition projection consumes a confirmed hit once',t=>{
  const changes=[];
  const combatService=new CombatService({sessionId:'forest',seed:'frost'});
  const [hero,enemy]=['a','b'].map((id,i)=>createCharacter({id,name:id,classId:'wizard',level:5,
    faction:i?'hostile':'party',position:{...pos,x:i*4}}));
  const game={seed:'abc',party:[hero],combatService,combat:combatService.engine,worldEntities:[],
    worldClock:new WorldClock(),worldPorts:{onConditions:rows=>{changes.push(...rows);throw Error('overlay unavailable');},conditionRules:[{
      skillId:'rime',effectId:'slowed_frost',kind:'condition',amount:3,stackPolicy:'refresh',maxStacks:1,
      duration:{unit:'simMs',value:6000}}]}};
  combatService.startEncounter([hero,enemy]);
  const actor=game.combat.getActiveCombatant(),target=actor===hero?enemy:hero;
  actor.equippedIds=['rime_rune'];
  actor.subJob='bard';
  target.knownActions=[];
  target.parts=['wing'];
  const world=new UnifiedWorldRuntime(game);
  t.after(()=>{world.dispose();combatService.dispose();});
  world.mode=mode;
  world.begin();
  world.syncImpact=()=>{};
  const battle=world.battle;
  battle.nextDecision=500;
  const hp=target.hp;
  const result=battle.submit({commandId:'cast',actorId:actor.id,skillId:'rime',targetIds:[target.id],partId:'wing'});
  assert.ok(result.ok,result.reasonZh);
  battle.tick(134);
  assert.equal(changes.length,0);
  battle.tick(1);
  assert.ok(target.hp<hp);
  assert.equal(changes.length,1);
  assert.equal(battle.lastConditionError,'overlay unavailable');
  const saved=JSON.parse(JSON.stringify(battle.serialize()));
  battle.restore(saved);
  const after=target.hp;
  battle.tick(1);
  assert.equal(changes.length,1);
  assert.equal(target.hp,after);
});

test('Shift+V stays out of mount state and F previews the same winner that runs',t=>{
  const inputRouter=new InputRouter();
  t.after(()=>inputRouter.dispose());
  assert.equal(inputRouter.handleKeyDown({code:'KeyV',shiftKey:true}),false);
  assert.equal(inputRouter.getStats().heldKeyCount,0);
  const calls=[];
  const game={inputRouter,seedQuestRuntime:{canInteract:()=>true,interact:()=>calls.push('quest')}};
  const {prompts,winner}=interiorIntents(game,{id:'hero',position:pos},null);
  assert.equal(prompts[0].binding,'F');
  assert.equal(prompts[0].intentId,winner.intentId);
  winner.run();
  assert.deepEqual(calls,['quest']);
});

const part=()=>({positions:[0,0,0,1,0,0,0,1,0],normals:[0,0,1,0,0,1,0,0,1],
  colors:[.5,.5,.5,.5,.5,.5,.5,.5,.5],indices:[0,2,1],uvs:[0,0,1,0,0,1]});

test('viewer, lighting and scoped buffers preserve topology, UV and convert sRGB only in lighting',()=>{
  const raw=part(),before=structuredClone(raw);
  const handle={object3D:{buffers:[raw]}};
  const scope=new ResourceScope('buffer');
  const geo=threeVisualGeometry(raw,{scope});
  let disposed=0;
  geo.addEventListener('dispose',()=>disposed++);
  assert.equal(threeVisualGeometry(raw,{scope}),geo);
  const preview=convertHandleToThreeGroup(handle);
  const lighting=convertLandmark(handle,{});
  const a=preview.group.children[0].geometry,b=lighting.geometries[0];
  for(const g of [a,b,geo]) {
    assert.deepEqual([...g.index.array],[0,1,2]);
    assert.deepEqual([...g.attributes.uv.array],raw.uvs);
  }
  assert.equal(a.attributes.color.getX(0),.5);
  assert.ok(Math.abs(b.attributes.color.getX(0)-.214)<.001);
  assert.deepEqual(raw,before);
  scope.dispose();
  assert.equal(disposed,1);
  preview.dispose();
  b.dispose();
});

test('hydrator gives simultaneous scene owners separate nodes and releases only the last geometry lease',async t=>{
  let builds=0,disposed=0;
  const entry={id:'stand',buildVisual(){
    builds++;
    const triangle=part();
    triangle.positions[8]=1;
    return {object3D:{buffers:[triangle]}};
  }};
  const world=new PackWorldHydrator({scene:new Scene(),packLoader:{loadPack:async()=>({entries:[entry]})}});
  t.after(()=>world.dispose());
  const a=new ResourceScope('first'),b=new ResourceScope('second');
  const mount=s=>world.sceneAssets.mount('pack_goods','stand',0,s);
  const [first,second]=await Promise.all([mount(a),mount(b)]);
  assert.ok(first && second);
  assert.equal(builds,1);
  assert.notEqual(first.group,second.group);
  const geo=first.group.children[0].geometry;
  assert.equal(second.group.children[0].geometry,geo);
  geo.addEventListener('dispose',()=>disposed++);
  a.dispose();
  assert.equal(disposed,0);
  b.dispose();
  assert.equal(disposed,1);
  assert.equal(world._prototypeTemplateCache.size,0);
});
