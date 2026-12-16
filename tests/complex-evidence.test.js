import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { crc32, deflateSync } from 'node:zlib';
import studies from '../docs/voxel_v3/complex_studies.json' with {type:'json'};
import { complexCell, readComplexPlan } from '../src/world/architecture/ComplexPlan.js';
import { desktopProfiles } from '../src/core/asset_runtime/DesktopRenderBudgetManager.js';
import { checkComplexEvidence } from '../scripts/engineering/lib/complex-evidence.mjs';
import { inspectComplexReview } from '../scripts/engineering/check-complex-review.mjs';
import { computeCanonicalStateHash } from '../src/network/WireProtocol.js';

const sha=b=>createHash('sha256').update(b).digest('hex');
const cli='scripts/engineering/check-complex-review.mjs';
const spec={version:1,id:'small_landing',revision:2,
  modules:[{id:'stair',interfaceId:'stairs',sizeM:[4,3,5]}],
  groups:[{id:'core',atM:[-4,0,-5],repeat:[1,2,1],choices:['stair'],turn:1}],
  streets:[{group:'core',index:[0,0,0],port:'street'}]};
const plan=readComplexPlan(spec);
const siteId='test';
const address=i=>complexCell(plan,'core',[0,i,0],{siteId,seed:1}).id;
const endpoint=(i,port)=>JSON.stringify([address(i),port]);
const pass={status:'passed'};

function chunk(tag,bytes) {
  const data=Buffer.alloc(12+bytes.length);
  data.writeUInt32BE(bytes.length);
  data.write(tag,4);
  bytes.copy(data,8);
  data.writeUInt32BE(crc32(data.subarray(4,-4)),data.length-4);
  return data;
}

// Synthetic image files exercise the same PNG decoder as review receipts.
function image(value,level=1) {
  const header=Buffer.alloc(13);
  header.writeUInt32BE(1280);
  header.writeUInt32BE(720,4);
  header[8]=8;
  const pixels=Buffer.alloc(1281*720);
  for (let y=0;y<720;y++) pixels.fill(value+y,1281*y+1,1281*(y+1));
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(pixels,{level})),chunk('IEND',Buffer.alloc(0))]);
}

function fixture() {
  const ids={planId:plan.id,revision:plan.revision,siteId};
  const files={'module.js':Buffer.from('export const height=3;'),'plan.json':Buffer.from(JSON.stringify(spec))};
  const surveys=[],journeys=[];
  for (const lod of [0,1]) {
    for (const i of [0,1]) surveys.push({...ids,lod,cellId:address(i),moduleId:'stair',interfaceId:'stairs',
      digest:sha(files['module.js']),sourcePath:'module.js',seams:[{other:address(1-i),axis:1,...pass}],
      walk:pass,access:pass,attachments:[pass],targets:['hall']});
    const [a,b,c]=[endpoint(0,'street'),endpoint(0,'hall'),endpoint(1,'hall')];
    const edges=[[a,b],[b,a],[b,c],[c,b]].map(([from,to])=>({from,to}));
    journeys.push({...ids,lod,...pass,edges,proofs:[{...pass,edge:edges[2],findings:[]}],
      paths:[{target:b,outbound:[a,b],returning:[b,a]},{target:c,outbound:[a,b,c],returning:[c,b,a]}],
      transitions:edges.slice(2).map(e=>({...e,...pass})),restore:{before:address(1),after:address(1),...pass}});
  }
  const costs=['low','balanced'].map(profile=>({...ids,profile,caps:desktopProfiles[profile],
    scope:'frame',cells:2,peak:{vertices:2800,triangles:1390,calls:3,shadows:1,rigs:1,bytes:60500},
    hardware:'test frame recorder',resolution:[1280,720],entryPeakMs:14,residentDeltaBytes:0,
    cpuMs:{p50:3,p95:6},gpuMs:{p50:8,p95:11},frameMs:{p50:10,p95:13}}));
  const captures=['overview','section','near','near','backlight','night'].map((view,i)=>{
    const path='view'+i+'.png';
    files[path]=image(i);
    return {path,sha256:sha(files[path]),subjects:[plan.id,'visitor'],scene:'street',device:'test',view,lod:i===3?1:0};
  });
  const build={targetId:plan.id,owner:'builder',base:'fixture',generatorVersion:1,
    layoutVersion:plan.revision,assetDigest:sha(files['plan.json'])};
  const receipt={...build,annotationId:plan.id,decision:'approved',reviewer:'reviewer',captures,
    checks:[{seat:'WP-15P',code:'route',at:[-1,3,-3],measured:{steps:19},...pass}]};
  const evidence={surveys,journeys,costs,current:[{...build,assetPath:'plan.json'}],receipts:[receipt],files};
  const request={spec,evidence,strict:true};
  receipt.signoff=inspectComplexReview(request).items[0].reviewDigest;
  return request;
}

test('both research plans remain unverified with structure alone, strict CLI fails closed',()=>{
  const result=inspectComplexReview({spec:studies,strict:true});
  assert.equal(result.exitCode,1);
  assert.deepEqual(result.items.map(r=>r.status),['unverified','unverified']);
  assert.ok(result.items.every(r=>!r.review));
  assert.ok(result.items.every(r=>r.findings.some(f=>f.code==='missing_cells')));
  const run=spawnSync(process.execPath,[cli,'--strict','--json'],{encoding:'utf8'});
  assert.equal(run.status,1,run.stderr);
  assert.deepEqual(JSON.parse(run.stdout),result);
  assert.equal(inspectComplexReview({spec:studies}).exitCode,0);
});

test('signed two-storey fixture passes in memory and from an evidence directory',()=>{
  const request=fixture();
  const result=inspectComplexReview(request);
  assert.equal(result.ok,true,JSON.stringify(result.findings));
  const {review}=result.items[0];
  assert.equal(review.siteId,siteId);
  assert.equal(review.planDigest,computeCanonicalStateHash(plan));
  assert.deepEqual(review.digests.stair,Array(3).fill(sha(request.evidence.files['module.js'])));
  assert.equal(review.reviewDigest,request.evidence.receipts[0].signoff);
  const dir=mkdtempSync(join(tmpdir(),'complex-review-'));
  try {
    const {files,...lists}=request.evidence;
    for (const [name,bytes] of Object.entries(files)) writeFileSync(join(dir,name),bytes);
    for (const [name,rows] of Object.entries(lists)) writeFileSync(join(dir,name+'.json'),JSON.stringify(rows));
    const run=spawnSync(process.execPath,[cli,'--plan',join(dir,'plan.json'),'--evidence',dir,'--strict','--json'],
      {encoding:'utf8'});
    assert.equal(run.status,0,run.stderr||run.stdout);
    assert.deepEqual(JSON.parse(run.stdout),result);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

test('an unmeasured alternate module cannot receive a deployment binding',()=>{
  const request=fixture();
  request.spec=structuredClone(spec);
  request.spec.modules.push({...spec.modules[0],id:'alternate'});
  request.spec.groups[0].choices.push('alternate');
  const check=inspectComplexReview(request);
  assert.ok(check.findings.some(r=>r.code==='missing_module_survey' && r.subjectId==='alternate'));
  assert.equal(check.items[0].review,undefined);
});

test('sparse, outdated or disconnected evidence cannot stand in for both full traversals',()=>{
  const {evidence}=fixture();
  const data={plan,surveys:evidence.surveys,journeys:evidence.journeys,costs:evidence.costs,
    captures:evidence.receipts[0].captures};
  for (const [code,breakIt] of [
    ['missing_cells',d=>{d.surveys=d.surveys.filter(r=>r.cellId===address(0));}],
    ['missing_lod',d=>d.surveys.pop()],
    ['missing_seam',d=>d.surveys[0].seams.pop()],
    ['wrong_seam',d=>{d.surveys[1].seams[0].axis=2;}],
    ['wrong_site_or_revision',d=>{d.surveys[1].revision=1;}],
    ['changed_module',d=>{d.surveys[1].digest=sha('replacement');}],
    ['missing_paths',d=>d.journeys[1].paths.pop()],
    ['invalid_edge',d=>d.journeys[0].proofs.pop()],
    ['broken_route',d=>d.journeys[0].edges.pop()],
    ['wrong_restore',d=>{d.journeys[0].restore.after=address(0);}],
    ['missing_residency',d=>{d.journeys[0].transitions=[];}],
    ['not_whole_frame',d=>{d.costs[1].scope='module';}],
    ['over_budget:vertices',d=>{d.costs[0].peak.vertices=460001;}],
    ['frame_time',d=>{d.costs[0].frameMs.p95=22;}],
    ['missing_views',d=>{d.captures=d.captures.filter(c=>c.view!=='near');}],
    ['reused_capture',d=>{d.captures[1].sha256=d.captures[0].sha256;}],
  ]) {
    const changed=structuredClone(data);
    breakIt(changed);
    const result=checkComplexEvidence(changed);
    assert.notEqual(result.status,'passed',code);
    assert.ok(result.findings.some(f=>f.code===code),code);
  }
});

test('signoff binds replay data and artifacts, including recompressed copies of a prior view',()=>{
  const req=fixture();
  for (const [code,mutate] of [
    ['stale_signoff',e=>{e.costs[0].entryPeakMs++;}],
    ['module_digest',e=>{e.files['module.js']=Buffer.from('updated');}],
    ['missing_module_source',e=>{delete e.files['module.js'];}],
    ['wrong_layout_version',e=>{e.receipts[0].layoutVersion=99;}],
    ['self_review',e=>{e.receipts[0].reviewer=' BUILDER ';}],
    ['reused_capture',e=>{
      const shot=e.receipts[0].captures[1];
      e.files[shot.path]=image(0,9);
      shot.sha256=sha(e.files[shot.path]);
    }],
  ]) {
    const copy=structuredClone(req);
    mutate(copy.evidence);
    const out=inspectComplexReview(copy);
    assert.equal(out.exitCode,1,code);
    assert.ok(out.findings.some(f=>f.code===code),code);
  }
});
