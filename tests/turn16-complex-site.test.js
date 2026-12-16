import test from 'node:test';
import assert from 'node:assert/strict';
import studies from '../docs/voxel_v3/complex_studies.json' with {type:'json'};
import { readComplexPlan } from '../src/world/architecture/ComplexPlan.js';
import { createComplexSite } from '../src/world/complex/ComplexSite.js';

const sample=()=>({heightM:0,waterY:null,material:'stone'});
const args={siteId:'quay',seed:1,sample};
const hotel=readComplexPlan(studies[0]);

test('both research plans index their whole footprint, without promoting a seam to a route',()=>{
  for (const [i,[count,joins]] of [[2884,7044],[628,1262]].entries()) {
    const plan=readComplexPlan(studies[i]);
    const {site}=createComplexSite({...args,plan});
    const cells=site.query(plan);
    assert.equal(site.survey.status,'passed');
    assert.equal(site.streets.length,2);
    assert.equal(cells.length,count);
    assert.equal(site.boundaries(cells).length,joins);
    assert.equal(site.snapshot().changes.length,0);
    const report=site.travel({cells,targets:[JSON.stringify([cells[0].id,'door'])]});
    assert.equal(report.status,'unverified');
    assert.deepEqual(report.edges,[]);
  }
  assert.equal(createComplexSite({...args,plan:hotel,sample:undefined}).site.survey.status,'unverified');
  const wet=createComplexSite({...args,plan:hotel,sample:()=>({...sample(),waterY:1})});
  assert.equal(wet.ok,false);
  assert.equal(wet.site,undefined);
});

test('sparse changes survive reload and validate before swapping addresses or room references',()=>{
  const {site}=createComplexSite({...args,plan:hotel});
  const group='north_floor',index=[3,1,0],cell=site.get(group,index);
  const pin=cell.module==='suite'?'twin':'suite';
  const change={group,index,pin,roomId:'204',revision:1,serviceRefs:{chest:'c44'}};
  const empty=site.snapshot();
  assert.deepEqual(site.apply(change),{ok:true,changed:true});
  assert.deepEqual(site.apply(change),{ok:true,changed:false});
  assert.equal(site.apply({...change,roomId:'205'}).ok,false);
  assert.equal(site.apply({...change,index:[2,1,0]}).ok,false);
  assert.equal(site.get(group,index).module,pin);
  assert.equal(site.get(group,index).id,cell.id);
  assert.throws(()=>site.worldCell(cell),/Stale/);
  const saved=site.snapshot();
  assert.equal(saved.changes.length,1);
  const corrupt=structuredClone(saved);
  corrupt.changes[0].serviceRefs.chest={items:['cup']};
  assert.equal(site.validate(corrupt).ok,false);
  assert.equal(site.restore(corrupt).ok,false);
  assert.deepEqual(site.snapshot(),saved);
  assert.ok(site.restore(empty).ok);
  assert.equal(site.get(group,index).module,cell.module);
  const replay=createComplexSite({...args,seed:72,plan:hotel,snapshot:JSON.parse(JSON.stringify(saved))});
  assert.equal(replay.site.get(group,index).module,pin);
  assert.deepEqual(replay.site.snapshot(),saved);
  assert.equal(replay.site.apply({...change,revision:2,roomId:'214'}).ok,true);
  assert.equal(replay.site.apply(change).reason,'stale_change');
});

// One ground-level lobby with a framed street door, twelve 25 cm steps,
// three upper lots turning a right angle, and two independent gate leaves.
// Each interior gets a collision gutter across its own joins.
const block=readComplexPlan({
  version:1,id:'quay_house',revision:1,
  modules:[{id:'bay',sizeM:[8,3,8],interfaceId:'stone'}],
  groups:[['lobby',[0,0,0]],['landing',[0,3,0]],['bend',[8,3,0]],['room',[8,3,8]]]
    .map(([id,atM])=>({id,atM,choices:['bay'],repeat:[1,1,1]})),
  streets:[{group:'lobby',index:[0,0,0],port:'street'}]
});

function fixture({wall=false,gate=false,unknown=false}={}) {
  const {site}=createComplexSite({...args,plan:block});
  const cells=site.query(block);
  const id=group=>site.get(group,[0,0,0]).id;
  const at=(x,y,z)=>[(x+.5)/4,y/4,(z+.5)/4];
  function solid(x,y,z) {
    if (unknown && x===31 && y===13 && z===8) return null;
    if (y===0) return true;
    if (y<=11 && ((x===3 || x===28) && z>=2 && z<=25 ||
        (z===2 || z===25 && (wall || x<13 || x>19)) && x>=3 && x<=28)) return true;
    if (x>=13 && x<=19 && z>=10 && z<=22 && y<=Math.min(11,23-z)) return true;
    if (y===12 && (z<10 || x>=32)) return true;
    return y>12 && (x===31 && (z<5 || z>9) || z===32 && (x<38 || x>43));
  }
  function interior(group,ports) {
    const grid={dimX:64,dimY:26,dimZ:64,origin:[0,-.25,0],cellM:.25,solid};
    const blocked=(x,y,z)=>gate && z===32 && y>12;
    return {cellId:id(group),grid,blocked,ports:Object.entries(ports).map(([port,at])=>({port,at}))};
  }
  const interiors=[
    interior('lobby',{street:at(16,0,28),desk:at(9,0,19),up:at(16,11,10)}),
    interior('landing',{down:at(16,12,9),east:at(31,12,7)}),
    interior('bend',{west:at(32,12,7),south:at(40,12,31)}),
    interior('room',{north:at(40,12,32),bed:at(40,12,47)})
  ];
  function side(i,port,axis,sign,plane) {
    const {cellId,ports}=interiors[i];
    const p=ports.find(row=>row.port===port).at,normal=[0,0,0];
    const anchor=[...p];
    if (axis!==1) anchor[axis]=plane;
    normal[axis]=sign;
    return {cellId,port,normal,at:anchor,widthM:1.25,clearHeightM:2.5,walkCells:[p],open:true};
  }
  const portals=[
    {left:side(0,'up',1,1,3),right:side(1,'down',1,-1,3)},
    {left:side(1,'east',0,1,8),right:side(2,'west',0,-1,8)},
    {left:side(2,'south',2,1,8),right:side(3,'north',2,-1,8)}
  ];
  const targets=[JSON.stringify([id('room'),'bed'])];
  return {site,cells,interiors,portals,targets};
}

test('street survey, actual stairs and a right-angle gallery give a reproducible round trip',()=>{
  const f=fixture();
  const result=f.site.travel(f);
  assert.equal(result.status,'passed',JSON.stringify(result.findings));
  assert.equal(result.access[0].status,'passed');
  assert.equal(result.proofs.length,3);
  assert.equal(result.proofs.every(p=>p.status==='passed'),true);
  assert.ok(result.access[0].routes.some(r=>r.threshold));
  const [{outbound,returning}]=result.paths;
  assert.equal(outbound[0],f.site.streets[0]);
  assert.equal(outbound.at(-1),f.targets[0]);
  assert.deepEqual(returning,outbound.slice().reverse());
  const closed=[JSON.stringify([f.portals[1].left.cellId,'east'])];
  assert.equal(f.site.travel({...f,closed}).status,'failed');
  assert.equal(f.site.travel({...f,profile:{maxStepM:0}}).status,'failed');
  assert.deepEqual(f.site.travel(f).paths,result.paths);
});

test('a blocked gate or walled entry cannot be overridden by declared open walk points',()=>{
  for (const options of [{wall:true},{gate:true},{unknown:true}]) {
    const f=fixture(options);
    const result=f.site.travel(f);
    assert.notEqual(result.status,'passed');
    assert.ok(!result.paths[0]?.outbound);
  }
  const f=fixture();
  const report=f.site.travel({...f,interiors:f.interiors.slice(0,-1)});
  assert.equal(report.status,'unverified');
  assert.equal(report.paths[0].outbound,null);
});

test('a surviving route cannot certify a rejected seam, unresolved port or other blocked stance',()=>{
  const f=fixture();
  const {left,right}=f.portals[1];
  for (const [patch,status] of [[{open:false},'failed'],[{walkCells:[]},'unverified']]) {
    const result=f.site.travel({...f,portals:[...f.portals,{left:{...left,...patch},right}]});
    assert.ok(result.paths[0].outbound);
    assert.ok(result.findings.length);
    assert.equal(result.status,status);
  }
  f.interiors[3].ports.push({port:'other',at:[11.625,3,8.125]});
  const blocked=f.site.travel(f);
  assert.equal(blocked.status,'failed');
  assert.ok(blocked.findings.some(issue=>issue.code==='invalid_stance'));
});

test('a world quarter turn swaps transverse axes and reverses the right seam without rounding the origin',()=>{
  const transform={turn:1,at:[11.0001,0,10]};
  const {site}=createComplexSite({...args,plan:block,transform});
  const cells=site.query(block);
  const a=site.get('landing',[0,0,0]),b=site.get('bend',[0,0,0]);
  const world=site.worldCell(a);
  assert.deepEqual(world.position,[15.0001,3,6]);
  const seam=site.boundaries(cells).find(p=>p.a===b.id && p.b===a.id);
  assert.deepEqual(seam,{a:b.id,b:a.id,axis:2,atM:2,spanM:[[11.0001,11.0001+8],[3,6]]});
});
