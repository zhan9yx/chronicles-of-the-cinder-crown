import test from 'node:test';
import assert from 'node:assert/strict';
import { grid,finish } from '../src/core/VoxelV3SurfaceCraft.js';
import { stampRoomParts } from '../src/core/authoring/RoomParts.js';
import { compileRoomKit } from '../src/world/architecture/RoomKit.js';
import { buildBuildingVisual,buildInspectionVisual,builtInteriorMeta } from '../src/world/architecture/BuildingVisual.js';
import { surveyFurnishedLayout } from '../src/world/architecture/BuildingSurvey.js';
import { surveyAccess } from '../src/world/architecture/AccessSurvey.js';
import { walkSurface } from '../src/world/architecture/WalkSurface.js';
import { inspectLayouts } from '../scripts/engineering/lib/architecture-survey.mjs';

const slot=(id,kind,at,sizeM,options,yaw=0)=>({id,kind,at,sizeM,options,yaw});
const door=[1.5,2.25,.25], windowSize=[1.5,1,.25];
const finishes={
  oak:{kind:'timber',base:0x865436}, stone:{kind:'ashlar',base:0x978779},
  bronze:{kind:'metal',base:0xc48a22}, clay:{kind:'tile',base:0xae6542},
  paper:{kind:'plaster',base:0x346f58},
};
const motifs={
  loom:{material:'bronze',rows:['#.#.#','#####','#.#.#']},
  cup:{material:'bronze',rows:['#...#','.###.','..#..']},
};
const config={origin:[-4,0,-4],finishes,motifs};
const has=(report,code,id)=>report.findings.some(f=>f.code===code && (!id || f.subjectId===id));
const pins={shop:'loom',light:'glass',boards:'wood',finish:'paint',rear:'oak_frame'};
const request={placementId:'shop_4',worldSeed:'snow',regionId:'quay'};

function kit() {
  const slots=[
    slot('plan','plan',[0,.25,0],[8,3,8],['store']),
    slot('front','door',[0,0,-2.875],door,['oak_frame'],Math.PI),
    slot('rear','door',[0,0,2.875],door,['oak_frame','cut_stone']),
    slot('light','window',[2.875,1,0],windowSize,['glass','bars','shutter','louver','open'],Math.PI/2),
    slot('boards','floor',[0,0,0],[5.5,.125,5.5],['wood','tile']),
    slot('finish','wall',[0,0,-2.875],[5.5,3,.25],['paint','masonry']),
    slot('post','column',[1.5,0,.5],[.5,3,.5],['square']),
    slot('shop','sign',[0,2.5,-3.125],[1.5,.5,.25],['loom','cup'],Math.PI),
  ];
  const variants=[
    {id:'store',kind:'plan',rooms:[
      {roomId:'hall',floorId:0,kind:'shop',x:0,z:0,hx:2.875,hz:3,floorY:0,ceiling:3}],
      connectors:[],targets:[{id:'counter',kind:'room',at:[0,0,0]}],
      parts:slots.slice(1).map(({id})=>({id,roomId:'hall'}))},
    {id:'oak_frame',kind:'door',frame:'oak',sizeM:door},
    {id:'cut_stone',kind:'door',frame:'stone',sizeM:door},
    ...['glass','open','louver','shutter','bars'].map(infill=>({
      id:infill,kind:'window',frame:'oak',sizeM:windowSize,infill,...(infill==='bars'?{material:'bronze'}:{})})),
    {id:'wood',kind:'floor',material:'oak'},{id:'tile',kind:'floor',material:'clay'},
    {id:'paint',kind:'wall',material:'paper'},{id:'masonry',kind:'wall',material:'stone'},
    {id:'square',kind:'column',material:'stone'},
    ...['loom','cup'].map(motif=>({id:motif,kind:'sign',material:'oak',motif})),
  ];
  return {slots,variants};
}

function shop(alter) {
  return {id:'shop',roomKit:kit(),buildingMeta:{stories:1,floors:[.25]},
    architecture:{entrances:[{id:'road',kind:'street',at:[0,.25,-3.5]}],
      attachments:[
        {id:'post',patches:[{axis:[0,1,0],samples:[[1.375,.25,.375],[1.625,.25,.625]]}]},
        {id:'shop',patches:[{axis:[0,0,-1],samples:[[-.375,2.875,-3],[.375,2.875,-3]]}]},
      ]},
    buildVisual(ctx) {
      const g=grid(64,32,64,.125);
      g.box(0,0,0,63,1,63,0x886644);
      g.box(8,2,8,55,27,55,0x938678);
      g.clearBox(10,2,10,53,25,53);
      const extra=stampRoomParts(g,ctx.layout.slots,config);
      alter?.(g,extra);
      return finish(this.id,g,ctx,{...extra,interiorMeta:{variantKey:ctx.layout.variantKey,floors:[.25]}});
    }};
}

function build(t,overrides={},entry=shop(),lodLevel=0) {
  const result=buildBuildingVisual(entry,{lodLevel},{...request,overrides:{...pins,...overrides}});
  t.after(()=>result.handle?.dispose());
  return result;
}

test('physical finish, frame, column, glass and shop emblem replay through the production building path',t=>{
  const a=build(t);
  assert.ok(a.ok,JSON.stringify(a.report.findings));
  const meta=builtInteriorMeta(a.handle,a.layout,a.report);
  assert.equal(meta.shellRooms[0].doors.length,2);
  assert.deepEqual(meta.shellRooms[0].fixed,[{x:1.5,z:.5,hx:.25,hz:.25}]);
  assert.deepEqual(meta.shellRooms[0].windows,[{x:2.875,z:0,hx:.125,hz:.75}]);
  assert.deepEqual(a.handle.glassPanes,[{id:'light',position:[2.875,1.75,0],rotation:[0,Math.PI/2,0],size:[1.5,1]}]);
  const replay=build(t,meta.layoutOverrides);
  assert.equal(a.layout.variantKey,replay.layout.variantKey);
  assert.deepEqual(a.grid.cells,replay.grid.cells);
  for (const [id,next,p] of [['boards','tile',[32,1,32]],['finish','masonry',[17,8,8]],
    ['rear','cut_stone',[25,8,54]],['shop','cup',[34,23,6]]]) {
    const b=build(t,{[id]:next});
    assert.ok(b.ok,JSON.stringify(b.report.findings));
    assert.notEqual(a.layout.variantKey,b.layout.variantKey);
    assert.notEqual(a.grid.get(...p),b.grid.get(...p),id);
    assert.deepEqual(a.layout.rooms,b.layout.rooms);
  }
  const far=build(t,{},shop(),1);
  assert.ok(far.ok,JSON.stringify(far.report.findings));
  assert.equal(far.layout.variantKey,a.layout.variantKey);
  assert.equal(far.report.cellM,.25);
});

test('bars, louvers, solid shutters and an open bay have distinct physical infills and no phantom glass',t=>{
  const rays={};
  for (const light of ['bars','louver','shutter','open','glass']) {
    const {ok,report,handle}=build(t,{light});
    assert.ok(ok,JSON.stringify(report.findings));
    assert.equal(handle.glassPanes.length,Number(light==='glass'));
    rays[light]=report.apertures.rays.find(r=>r.id==='light').clear;
    const far=build(t,{light},shop(),1);
    assert.ok(far.ok,JSON.stringify(far.report.findings));
  }
  assert.equal(rays.open,96);
  assert.equal(rays.glass,96);
  assert.equal(rays.shutter,0);
  assert.ok(rays.louver>0 && rays.bars>0 && rays.louver<96 && rays.bars<96);
  assert.notEqual(rays.louver,rays.bars);
});

test('all independent opening options are checked before any draw, including under plan rotation',()=>{
  const spec=kit();
  spec.slots[0].yaw=.72;
  spec.slots[3]=slot('light','window',[1.25,1,2.875],windowSize,['glass','bars','shutter','louver','open']);
  assert.throws(()=>compileRoomKit(spec),/overlapping openings/);
  spec.slots[3].at[0]=1.75;
  assert.ok(compileRoomKit(spec));
  spec.slots[3].at[1]=.25;
  spec.variants[0].rooms[0].doors=[{x:1.75,z:2.875,hx:.4,hz:.2}];
  assert.throws(()=>compileRoomKit(spec),/door\/window conflict/);
  const bad=kit();
  bad.slots[2].at[1]=.5;
  assert.throws(()=>compileRoomKit(bad),/part outside/);
  const stale=kit();
  stale.variants.find(v=>v.id==='glass').material='bronze';
  assert.throws(()=>compileRoomKit(stale),/window material/);
  const fixed=kit();
  const zone={x:1,z:-2.8,hx:.6,hz:.25};
  Object.assign(fixed.variants[0].rooms[0],{doors:[zone],windows:[zone]});
  assert.throws(()=>compileRoomKit(fixed),/door\/window conflict/);
});

test('rear portal must cross its own thickness even when the front route passes, including after furnishing',t=>{
  const closed=build(t,{},shop(g=>g.box(26,2,55,37,19,55,0x865436)));
  assert.equal(closed.ok,false);
  assert.ok(has(closed.report,'door_not_cut','rear'));
  assert.ok(has(closed.report,'door_obstructed','rear'),JSON.stringify(closed.report.findings));
  assert.ok(closed.report.access.routes[0].returnPath.length);
  const a=build(t);
  const furnished=surveyFurnishedLayout(a.layout,[{x:0,z:2.875,y:.25,base:0,hx:.75,hz:.125,height:2}]);
  assert.ok(has(furnished,'door_obstructed','rear'),JSON.stringify(furnished.findings));
  assert.equal(surveyFurnishedLayout(a.layout,[]).status,'passed');
});

test('wrong normals, missing panes, opaque walls and slanted sheets clipping the rear door fail independently',t=>{
  for (const [code,alter] of [
    ['glazing_fit',(_,a)=>{a.glassPanes[0].rotation=[0,0,0];}],
    ['glazing_count',(_,a)=>{a.glassPanes=[];}],
    ['window_sealed',g=>g.box(54,10,26,54,17,37,0x866699)],
    ['glass_in_passage',(_,a)=>a.glassPanes.push({position:[1.1,1.4,2.875],size:[1.5,1],rotation:[.2,0,.1]})],
  ]) {
    const result=build(t,{},shop(alter));
    assert.ok(!result.ok && has(result.report,code),JSON.stringify(result.report.findings));
  }
  const roof={id:'annex_roof',position:[0,3.5,1],size:[2,1],rotation:[-Math.PI/3,0,0]};
  const entry=shop();
  entry.architecture.skylights=[roof];
  assert.ok(has(build(t,{},entry).report,'glazing_count',roof.id));
  const covered=shop((_,a)=>a.glassPanes.push(roof));
  covered.architecture.skylights=[roof];
  assert.equal(build(t,{},covered).ok,true);
});

test('engineering compares the effective pane channel when the static wall remains unchanged',()=>{
  const entry=shop();
  const {slots,variants}=entry.roomKit;
  for (const s of slots) {
    if (s.kind==='window') s.options=['glass','open'];
    else s.options=s.options.slice(0,1);
  }
  entry.roomKit.variants=variants.filter(v=>slots.some(s=>s.options.includes(v.id)));
  const inspect=()=>inspectLayouts(entry,()=>({issues:[]})).world;
  const result=inspect();
  assert.equal(result.status,'passed',JSON.stringify(result.findings));
  assert.notEqual(result.variants[0].lods[0].digest,result.variants[1].lods[0].digest);
  entry.roomKit.variants.find(v=>v.id==='glass').infill='open';
  assert.ok(has(inspect(),'unchanged_slot','light'));
});

test('gallery and grid inspection use the same placement across LODs and release a failed inspection',t=>{
  const entry=shop();
  const grids=[];
  const handles=[0,1].map(lodLevel=>buildInspectionVisual(entry,{lodLevel,
    inspectGrid:(g,name)=>grids.push([g.dimX,name])}));
  t.after(()=>handles.forEach(h=>h.dispose()));
  assert.deepEqual(grids,[[64,'root'],[64,'root']]);
  assert.equal(handles[0].interiorMeta.variantKey,handles[1].interiorMeta.variantKey);
  let handle;
  const original=entry.buildVisual;
  entry.buildVisual=function(ctx) {handle=original.call(this,ctx);return handle;};
  assert.throws(()=>buildInspectionVisual(entry,{inspectGrid(){throw Error('stop inspection');}}),/stop inspection/);
  assert.equal(handle.disposed,true);
});

function annex({detour=false,thin=false,balcony=false}={}) {
  const g=grid(28,14,28,.25);
  g.box(0,0,0,27,0,27,1);
  g.box(4,1,5,23,12,22,1);
  g.clearBox(5,1,6,22,11,21);
  g.clearBox(9,1,5,12,10,5);
  g.box(16,1,6,16,11,21,1);
  const z=detour?9:14;
  g.clearBox(16,1,z-1,16,10,z+1);
  const s=walkSurface({dimX:28,dimY:14,dimZ:28,cellM:.25,origin:[0,0,0],solid:g.isSolid.bind(g)},
    {radiusM:.2,heightM:1.75,maxStepM:.25});
  const at=(x,z)=>s.world([x,1,z]);
  const spec={
    entrances:[{id:'road',kind:'street',at:at(10,2)}],
    targets:[{id:'shop',kind:'room',at:at(10,10)},{id:'plants',kind:'wing',at:at(20,14)}],
    rooms:[
      {roomId:'hall',floorId:0,kind:'shop',x:2.5,z:3.5,hx:1.5,hz:2,floorY:.25},
      {roomId:'wing',floorId:0,kind:balcony?'balcony':'garden',x:5,z:3.5,hx:thin ? .25 : 1,hz:2,floorY:.25},
    ],
    connectors:[{id:'internal',from:'hall',to:'wing',kind:'door',points:[at(14,14),at(20,14)]}],
  };
  return {s,spec};
}

test('an alternate entrance to the same wing cannot conceal a sealed interior connector',()=>{
  const {s,spec}=annex({detour:true});
  const report=surveyAccess(s,spec);
  assert.ok(report.routes.every(r=>r.returnPath));
  assert.ok(has(report,'door_obstructed','internal'),JSON.stringify(report.findings));
  const clear=annex();
  const result=surveyAccess(clear.s,clear.spec);
  assert.equal(result.status,'passed',JSON.stringify(result.findings));
});

test('a balcony must own its turning space and connect through a measured door',()=>{
  const {s,spec}=annex({balcony:true});
  const result=surveyAccess(s,spec);
  assert.equal(result.status,'passed',JSON.stringify(result.findings));
  assert.ok(has(surveyAccess(s,{...spec,connectors:[]}),'balcony_connection','wing'));
  const thin=annex({balcony:true,thin:true});
  assert.ok(has(surveyAccess(thin.s,thin.spec),'balcony_clearance','wing'));
});

test('a street flight reaches an exterior balcony before the actual interior threshold',()=>{
  const g=grid(32,24,32,.25);
  g.box(0,0,0,31,0,31,1);
  for (let i=1;i<=6;i++) g.box(14,1,5+i,17,i,5+i,1);
  g.box(10,1,12,21,6,26,1);
  g.box(10,7,17,21,17,26,1);
  g.clearBox(11,7,18,20,16,25);
  g.clearBox(14,7,17,17,15,17);
  const surface=()=>walkSurface({dimX:32,dimY:24,dimZ:32,cellM:.25,origin:[0,0,0],solid:g.isSolid.bind(g)},
    {radiusM:.2,heightM:1.75,maxStepM:.25});
  const s=surface();
  const at=(y,z)=>s.world([16,y,z]);
  const rooms=[
    {roomId:'landing',kind:'balcony',x:4,z:3.625,hx:1.5,hz:.625,floorY:1.75},
    {roomId:'inside',kind:'shop',x:4,z:5.5,hx:1.5,hz:1.25,floorY:1.75},
  ];
  const spec={rooms,entrances:[{id:'road',kind:'street',at:at(1,2)}],
    targets:[{id:'turn',kind:'balcony',at:at(7,14)},{id:'bench',kind:'room',at:at(7,21)}],
    connectors:[{id:'porch',kind:'door',from:'landing',to:'inside',points:[at(7,14),at(7,20)]}]};
  const report=surveyAccess(s,spec);
  assert.equal(report.status,'passed',JSON.stringify(report.findings));
  assert.equal(report.routes[0].threshold,null);
  assert.deepEqual(report.routes[1].threshold,at(7,17));
  assert.equal(new Set(report.routes[0].outbound.map(p=>p[1])).size,7);
  g.clearBox(14,1,10,17,5,10);
  assert.equal(surveyAccess(surface(),spec).status,'failed');
});

test('invalid fixed stamps are rejected before repainting the shell or cutting an aperture',()=>{
  const g=grid(64,32,64,.125);
  g.box(0,0,0,63,1,63,0x654321);
  const before=g.cells.slice();
  const [floor,sign]=[kit().slots[4],kit().slots[7]];
  const one={...floor,at:[0,.25,0],material:'oak'};
  const two={...sign,material:'oak',motif:'not_registered'};
  assert.throws(()=>stampRoomParts(g,[one,two],config),/Unknown sign motif/);
  assert.throws(()=>stampRoomParts(g,[one,{...two,yaw:.5}],config),/quarter turns/);
  assert.throws(()=>stampRoomParts(g,[one,{...one,at:[0,1,0]}],config),/Missing structural surface/);
  assert.deepEqual(g.cells,before);
});
