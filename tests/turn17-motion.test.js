import test from 'node:test';
import assert from 'node:assert/strict';
import { Euler, Group, Matrix4, Vector3 } from 'three';
import batch from '../docs/review_annotations/batch_20261216_03.json' with {type:'json'};
import { packSources, readDescriptor, selectSources } from '../src/core/asset_runtime/PackSources.js';
import { previewClips, previewTiming } from '../src/dev/MotionPreview.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { FamilyRuntime } from '../src/app/FamilyRuntime.js';
import { WildernessStream } from '../src/app/WildernessStream.js';
import { entry as deer } from '../src/content/packs/fauna/creature_families_wildlife/fam_deer.js';
import { entry as hare } from '../src/content/packs/fauna/creature_families_wildlife/fam_hare.js';
import { ASSET_ENTRY as hound } from '../src/content/packs/fauna/creature_families_core/fam_dog_domestic.js';
import { ASSET_ENTRY as cat } from '../src/content/packs/fauna/creature_families_core/fam_cat_domestic.js';

async function model(index,lodLevel,options={}) {
  const {packId,targetId}=batch.annotations[index-1];
  const pack=await readDescriptor(selectSources(packSources(),packId)[0]);
  const e=pack.entries.find(e=>e.id===targetId);
  return e.buildVisual({lodLevel,availableActions:e.availableActions,motionProfile:e.motionProfile,...options});
}

function keys(h) {
  const {primary,extra}=previewClips(h);
  const names=[...primary,...extra].map(c=>c.key);
  assert.equal(new Set(names).size,names.length);
  return names;
}

// Read the emitted geometry independently of the contact residuals.
function bottom(joint,world) {
  const v=new Vector3();
  let min=Infinity;
  for (const {positions} of joint.buffers) for (let i=0;i<positions.length;i+=3)
    min=Math.min(min,v.fromArray(positions,i).applyMatrix4({elements:world}).y);
  return min;
}

test('Batch 3 deer listens, rests, braces, reaches the grass, lifts and chews at both LODs',async()=>{
  for (const lod of [0,1]) {
    const h=await model(1,lod);
    try {
      assert.ok(keys(h).includes('alert'));
      const traces=new Set();
      for (const key of ['idle','alert','sleep','graze']) {
        h.animate(1,key,{actionElapsed:1});
        traces.add(JSON.stringify([h.joints.ear_L.rotation,h.joints.head.rotation,h.joints.neck_0.rotation]));
      }
      assert.equal(traces.size,4);
      const stages=new Set(),jaw=[];
      for (let i=0;i<=144;i++) {
        const t=i/30;
        h.animate(t,'special',{actionElapsed:t});
        const {stage,forage,residuals,worldByBone}=h.motionState;
        stages.add(stage);
        assert.equal(residuals.length,4);
        assert.ok(residuals.every(row=>row.distanceM<.001));
        for (const {chain} of h.motionFit.contacts) {
          const name=chain.at(-1);
          assert.ok(Math.abs(bottom(h.joints[name],worldByBone[name]))<.001);
        }
        if (stage==='browse') {
          assert.ok(forage.reachable);
          assert.deepEqual(forage.target,[0,.06,.45]);
          assert.ok(bottom(h.joints.head,worldByBone.head)>0);
          jaw.push(h.joints.jaw.rotation.x);
        }
      }
      assert.deepEqual([...stages],['lower','browse','raise','chew']);
      assert.ok(Math.max(...jaw)-Math.min(...jaw)>.08);
      h.animate(5,'graze',{actorWorld:new Matrix4().elements,actionElapsed:1.5});
      assert.equal(h.motionState.forage.residualM,null);
      assert.equal(h.motionState.forage.reachable,false);
      h.animate(6,'graze',{actionElapsed:1.5,forageTarget:{at:[0,-2,2],normal:[0,1,0]}});
      assert.equal(h.motionState.forage.reachable,false);
    } finally { h.dispose(); }
  }
});

test('four real family rigs respond differently to the same sound with the same individual phase',()=>{
  const seen=new Set();
  for (const entry of [deer,hare,hound,cat]) {
    const h=entry.buildVisual({instanceId:'same',lodLevel:1});
    try {
      assert.ok(keys(h).includes('alert'),entry.id);
      const sample=alertYaw=>{
        h.animate(.87,'idle',{actionElapsed:.87,alertYaw});
        return [h.joints.head.rotation.y,h.joints.head.rotation.z,h.joints.ear_L.rotation.z];
      };
      const right=sample(.45);
      assert.ok(right[0]>0 && sample(-.45)[0]<0);
      assert.deepEqual(sample(.45),right);
      seen.add(JSON.stringify(right));
    } finally { h.dispose(); }
  }
  assert.equal(seen.size,4);
});

test('a herd changes sentry on the world clock while retaining the old host clip and save shape',()=>{
  const spec=families.wild.deer,biomeId=spec.biomes[0],pos={x:0,y:0,z:0};
  const ids=['north','south'],looks=ids.map(id=>appearance(id,'deer',biomeId,0,'00000000',[]));
  const site={id:'herd',biomeId,habitatId:spec.family.habitats[0],center:pos,radiusM:12,capacity:2,
    anchors:['lookout','grove','meadow','spring'].map(kind=>({id:kind,kind,slots:2,pos}))};
  const roster={actors:ids.map(actorId=>({actorId,pos,alive:true,hpRatio:1,parts:spec.parts,brokenParts:[],
    availableActions:spec.availableActions,equippedIds:[]})),appearances:looks};
  const runtime=new FamilyRuntime({familyEntries:[deer],wildSites:[{site,roster}],wildReachable:()=>true},()=>.5);
  const visual=runtime.visual(looks[0],1);
  try {
    const clips=[];
    for (const [tick,phase] of ['dawn','morning'].entries()) {
      const {wild}=runtime.step({tick,simMs:tick*1000,dtMs:50,date:{day:1,phase},weather:'clear'},
        [{actorId:'viewer',alive:true,pos}]);
      assert.equal(wild.decisions.find(d=>d.activity==='guard').clip,'idle');
      visual.animate(tick,'idle');
      clips.push(visual.group.userData.clip);
    }
    assert.deepEqual(clips.sort(),['alert','idle']);
    const save=runtime.serialize();
    assert.deepEqual(Object.keys(save).sort(),['domestic','version','wild']);
    runtime.restore(save);
    visual.animate(3,'idle');
    assert.equal(visual.group.userData.clip,'idle');
  } finally { visual?.dispose();runtime.dispose(); }
});

test('both Morningstar soles and planted armour feet stay on the actual floor, including a clone',async()=>{
  for (const index of [30,31]) for (const lod of [0,1]) {
    const h=await model(index,lod);
    try {
      for (const key of ['idle',index===30?'walk':'run']) for (let i=0;i<64;i++) {
        h.animate(i/30,key);
        const {residuals,worldByBone}=h.motionState;
        if (key==='idle') assert.equal(residuals.length,2);
        for (const row of residuals) {
          const bone='foot_'+row.id;
          assert.ok(Math.abs(bottom(h.joints[bone],worldByBone[bone]))<.001);
        }
        if (key==='run') assert.ok(Math.abs(h.joints.arm_R_lower.rotation.x)<.25);
      }
      const driver=h.bindMotion(new Group(),h.motionProfile,'mount');
      h.dispose();
      driver.update(.2,'idle',{actorWorld:new Matrix4().elements,
        sampleGround:([x,,z])=>({at:[x,.025,z],normal:[0,1,0]})});
      assert.ok(driver.handle.motionState.residuals.every(r=>r.distanceM<.001));
    } finally { h.dispose(); }
  }
});

test('equipment-specific gallery variants and committed world skills move the forearm independently',async()=>{
  const paths=new Set();
  for (const [index,kind,expected] of [[31,'sword',['attack_sweep','attack_cleave','attack_thrust']],
    [33,'spear',['attack_thrust']],[30,'hammer',['attack_smash']],[30,'staff',['attack_cast','attack_sweep']]]) {
    const h=await model(index,1,index===30?{motionProfile:{archetype:'biped',handAction:kind}}:{});
    try {
      const list=keys(h);
      assert.equal(list[3],expected[0]);
      assert.ok(!list.includes('attack') && !list.includes('attack_claw_r'));
      const {windup:w,strike:s,recovery:r}=h.motionProfile;
      for (const key of expected) {
        assert.ok(list.includes(key));
        const sample=t=>{
          // Hold the independent breathing clock fixed to isolate recovery.
          h.animate(7,key,previewTiming(h,key,t));
          return [h.joints.arm_R_upper.rotation,h.joints.arm_R_lower.rotation].map(rot=>({...rot}));
        };
        const start=sample(0),windup=sample(w),strike=sample(w+s);
        assert.notDeepEqual(windup,strike);
        assert.ok(Math.abs(h.joints.head.rotation.x)<.1);
        assert.deepEqual(sample(w+s+r),start);
        paths.add(JSON.stringify([windup,strike]));
      }
      if (index===31) {
        const clone=h.bindMotion(new Group(),h.motionProfile,'runner');
        const campVisual={availableActions:['idle','attack'],animate:clone.update.bind(clone)};
        const entity={unit:{hp:3,position:{x:0,y:0,z:0}},campVisual};
        const stream={game:{combat:{inCombat:true}},goals:new Map(),entities:new Map([['runner',entity]])};
        WildernessStream.prototype.animate.call(stream,1/30,.5,[{actorId:'runner',clip:'attack',
          skillId:'sword_heavy_cleave',startMs:0,activeAtMs:320,recoverAtMs:500,endMs:1040,elapsedMs:500}]);
        assert.equal(clone.handle.motionState.clip,'attack_cleave');
        assert.ok(clone.handle.joints.find(n=>n.name==='arm_R_lower').rotation.x>1);
      }
    } finally {h.dispose();}
  }
  assert.ok(paths.size>=5);
});

test('the coffer lid opens first and the free tongue clears both real grids during two attacks',async()=>{
  for (const lod of [0,1]) {
    const grids={};
    const h=await model(32,lod,{inspectMeshGrid(g,key,offset,step) {
      if (['head','torso','jaw'].includes(key)) grids[key]={g,offset,step};
    }});
    try {
      const {g,offset,step}=grids.jaw;
      const points=[];
      for (let i=0;i<g.cells.length;i++) if (g.cells[i]) {
        const indices=[i%g.dimX,Math.floor(i/g._strideY),Math.floor(i/g.dimX)%g.dimZ];
        const v=indices.map((n,j)=>offset[j]+(n+.5)*step-h.joints.jaw.origin[j]);
        if (v[2]>6) points.push(new Vector3(...v));
      }
      assert.ok(points.length>100);
      const hinge=j=>new Matrix4().makeRotationFromEuler(new Euler(j.rotation.x,j.rotation.y,j.rotation.z))
        .setPosition(...j.origin);
      const {windup:w}=h.motionProfile;
      h.animate(0,'attack',{actionElapsed:0});
      const closed=h.joints.head.rotation.x,retracted=h.joints.jaw.rotation.x;
      h.animate(w*.65,'attack',{actionElapsed:w*.65});
      assert.ok(h.joints.head.rotation.x<closed-.14);
      assert.ok(Math.abs(h.joints.jaw.rotation.x-retracted)<.01);
      for (let frame=0;frame<66;frame++) {
        h.animate(frame/30,'attack');
        for (const name of ['torso','head']) {
          const {g,offset,step}=grids[name];
          const toGrid=name==='head'?new Matrix4().makeTranslation(...h.joints.head.origin)
            .multiply(hinge(h.joints.head).invert()).multiply(hinge(h.joints.jaw)):hinge(h.joints.jaw);
          for (const v of points) {
            const [x,y,z]=v.clone().applyMatrix4(toGrid).toArray().map((n,i)=>Math.floor((n-offset[i])/step));
            if (x>=0 && y>=0 && z>=0 && x<g.dimX && y<g.dimY && z<g.dimZ)
              assert.ok(!g.cells[x+g._strideY*y+g.dimX*z],name+' frame '+frame);
          }
        }
      }
    } finally {h.dispose();}
  }
});
