import test from 'node:test';
import assert from 'node:assert/strict';
import { worldRegistry } from '../src/content/world_registry/index.js';
import { familyExamples } from '../src/ai/ecology/FamilyExamples.js';
import { bindFamily,checkFamilyModel,familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { rollCamp,promoteSurvivors } from '../src/ai/ecology/VariantSpawner.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { validateSpecies } from '../src/ai/ecology/SpeciesEcology.js';

const examples=familyExamples(worldRegistry);
const {goblin,skeleton,bear,slime}=examples;
const spawn={regionId:'outer',campId:'pit',biomeId:'ruin',capacity:6,ring:'R3',
  allowedTiers:[0,1,2,3,4],anchors:[],center:{x:0,y:0,z:0}};
const roll=()=>.4;

test('five real cards bind existing brains, with no accidental global promotion or parallel species',()=>{
  for (const f of Object.values(examples)) {
    assert.deepEqual(validateSpecies(f),[]);
    assert.ok(Object.isFrozen(f.family.regional));
    assert.equal(worldRegistry.get(f.family.id).species,f.speciesId);
  }
  for (const patch of [{habitats:['river']},{id:'wolf'},{ranks:[]},{regional:{coastal:'shell'}},
    {forms:['other']},{social:'domestic'}])
    assert.throws(()=>bindFamily(goblin,{...goblin.family,...patch},worldRegistry));
  assert.throws(()=>bindFamily({...goblin,availableActions:['idle']},goblin.family,worldRegistry),/routine/);
});

test('a camp cannot recruit wildlife, a colony, friendly actors or candidates outside their habitat',()=>{
  const tame=bindFamily(bear,{...bear.family,relation:'friendly',social:'domestic'},worldRegistry);
  for (const [species,biomeId] of [[bear,'forest'],[tame,'forest'],[slime,'swamp'],[goblin,'coastal']])
    assert.deepEqual(rollCamp({...spawn,biomeId},{roll,species}).actors,[]);
  const roster=rollCamp(spawn,{roll,species:goblin});
  assert.ok(roster.actors.length);
  const wrong=bindFamily(goblin,{...goblin.family,relation:'neutral'},worldRegistry);
  const sim=new CampSimulation({roll,species:{[goblin.speciesId]:wrong}});
  assert.throws(()=>sim.mount(spawn,roster),/Invalid camp actor/);
});

test('appearance selects matching specialist, persistent local morphology and ranked visual coverage',()=>{
  const roster=rollCamp({...spawn,allowedTiers:[2]},{roll,species:goblin});
  const a=roster.appearances[0], view=familyLook(goblin,a);
  assert.equal(view.rank,'specialist');
  assert.equal(view.regional,'dust_coat');
  assert.equal(roster.actors[0].role,({archer:'DPS',mage:'CC',shaman:'HEALER',heavy:'TANK'})[view.specialty]);
  assert.deepEqual(familyLook(goblin,structuredClone(a)),view);
  const entry={motionProfile:{archetype:'biped'},availableActions:goblin.availableActions,creatureFamily:{version:1,id:'goblin',
    ranks:[view.rank],forms:[view.form]}};
  assert.equal(checkFamilyModel(goblin,entry,{animate(){},availableActions:goblin.availableActions}),true);
  assert.throws(()=>checkFamilyModel(goblin,{...entry,availableActions:['idle']},
    {animate(){},availableActions:goblin.availableActions}),/declared clip/);
  assert.throws(()=>checkFamilyModel(goblin,entry,{animate(){},availableActions:['idle']}),/clip/);
  assert.throws(()=>familyLook(skeleton,a),/incompatible/);
});

test('rank caps constrain both initial rolls and survivor promotions without consuming a lord claim',()=>{
  const site={...spawn,allowedTiers:[4]};
  assert.equal(rollCamp(site,{roll,species:goblin}).claims.length,1);
  assert.equal(rollCamp(site,{roll,species:skeleton}).claims.length,0);
  const spec=bindFamily(skeleton,{...skeleton.family,ranks:['common','veteran','specialist']},worldRegistry);
  const group=rollCamp({...spawn,allowedTiers:[2]},{roll,species:spec});
  group.actors[0].survivalWins=2;
  const result=promoteSurvivors({...group,spawn},{nextDay:2},{species:{[spec.speciesId]:spec}});
  assert.equal(result.camp.appearances[0].tier,2);
  assert.equal(result.camp.actors[0].survivalWins,2);
});
