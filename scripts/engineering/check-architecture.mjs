#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { largeBuildingWave,evidenceIssues } from './lib/architecture-review.mjs';
import { inspectLayouts } from './lib/architecture-survey.mjs';
import { parseArgs } from 'node:util';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { facadeSurvey } from '../../src/core/FacadeSurvey.js';
import { convertHandleToThreeGroup } from '../../src/dev/assetViewerApp.js';
import { categoryIndex,standard } from '../../src/core/VoxelV3Standards.js';
import { replacementSystem } from '../../src/core/asset_runtime/WorldAssetPolicy.js';
import manifest from '../../src/content/packs/manifest.json' with {type:'json'};

const baseline = new URL('../../docs/voxel_v3/architecture_w01.json',import.meta.url);

export function inspectArchitecture(entry) {
  return inspectLayouts(entry,inspectShell);
}

function inspectShell(entry,{handle,grid},far) {
  const issues = [];
  let preview;
  try {
    const plan = handle.interiorMeta?.plan ?? handle.facadePlan;
    const survey = facadeSurvey(grid,plan);
    if (!survey || Object.values(survey.faces).some(f=>!f.areaM2)) issues.push('missing_wall_evidence');
    if (survey?.weak.length) issues.push('low_relief:'+survey.weak.join(','));
    preview = convertHandleToThreeGroup(handle,false,0,entry);
    preview.updateSurfaces(0,12);
    preview.updateSurfaces(1,23);
    const {totalVertices:vertices,drawCalls:calls,submitted} = preview.stats;
    const {maxVertices,maxDrawCalls} = standard(entry);
    if (preview.isDataOnly || !vertices || vertices>maxVertices || calls>maxDrawCalls) issues.push('invalid_shell');
    if (submitted.vertices>maxVertices || submitted.calls>maxDrawCalls+4) issues.push('hybrid_budget');
    const lod1 = far.stats?.vertexCount;
    if (!(lod1>0 && lod1<vertices)) issues.push('invalid_lod1');
    // Preserve the existing approval metric and capture requirement when
    // a legacy feature array is promoted to explicit pools and flows.
    const channels = Object.fromEntries(Object.entries(preview.features).map(([key,list])=>
      key==='waterLayout' ? ['waterFeatures',list.pools.length+list.flows.length] : [key,list.length]));
    return {id:entry.id,vertices,calls,lod1,submitted,channels,survey,issues};
  } finally {
    preview?.dispose();
  }
}

export function regressions(current,prior) {
  if (!prior) return current.issues;
  // The historical facade baseline predates access and joint measurements.
  // Keep strict/review checks independent of this regression-only exemption.
  const issues = current.issues.filter(x=>!x.startsWith('low_relief:') &&
    (prior.world || x!=='world_unverified'));
  if (current.survey?.areaM2<prior.survey.areaM2*.80) issues.push('shrunk_envelope');
  for (const key of current.survey?.weak ?? []) {
    const f=current.survey.faces[key], old=prior.survey.faces[key];
    if (!prior.survey.weak.includes(key) || f.relief<old.relief-.01 || f.blankM>old.blankM+.1)
      issues.push('regressed:'+key);
  }
  for (const [key,count] of Object.entries(prior.channels)) {
    if (!(current.channels[key]>=count)) issues.push('lost:'+key);
  }
  return issues;
}

async function main() {
  const {values:{entry,pack,strict,json,review,dispatch}} = parseArgs({options:{
    review:{type:'string'},dispatch:{type:'boolean'},
    entry:{type:'string',multiple:true},pack:{type:'string'},strict:{type:'boolean'},json:{type:'boolean'},
  }});
  const prior = JSON.parse(readFileSync(baseline,'utf8'));
  const wave=largeBuildingWave(prior);
  if (dispatch) {
    if (entry || pack || strict || review) throw Error('Use --dispatch alone');
    return console.log(JSON.stringify(wave,null,2));
  }
  const expected = new Map(prior.map(r=>[r.id,r]));
  const targets = new Set(entry ?? (pack ? [] : expected.keys()));
  const reports = [];
  for (const p of manifest.packs) {
    if (p.enabled===false || (pack && p.packId!==pack)) continue;
    if (!pack && !entry && p.packId!=='pack_c9_world_event_and_estate_blueprints') continue;
    const mod = await import(new URL('../../src/content/packs/'+p.modulePath,import.meta.url));
    for (const e of (mod.pack??mod.default).entries) {
      if (categoryIndex(e)!==0 || replacementSystem(p.packId,e)) continue;
      if ((!pack || entry) && !targets.has(e.id)) continue;
      const row = inspectArchitecture(e);
      const before = expected.get(e.id);
      const errors = new Set([...regressions(row,before),...(strict || entry || pack || review ? row.issues : []),
        ...(review?evidenceIssues(row,review):[])]);
      if (errors.size) process.exitCode=1;
      const digest=createHash('sha256').update(JSON.stringify(row)).digest('hex');
      reports.push({...row,digest,errors:[...errors]});
      targets.delete(e.id);
      if (!json) console.log(errors.size?'FAIL':row.issues.length?'BASELINE':'PASS', row.id,
        row.survey?.areaM2,'m²',row.vertices+'/'+row.lod1,row.submitted.calls,'DC',
        [...new Set([...row.issues,...errors])].join(' '));
    }
    if (!targets.size && !pack) break;
  }
  if (targets.size || !reports.length) throw Error('Unmatched buildings '+[...targets]);
  if (json) console.log(JSON.stringify(reports,null,2));
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) await main();
