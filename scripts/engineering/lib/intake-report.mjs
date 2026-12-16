import { inspectSurfaceSpec } from '../../../src/core/asset_runtime/SurfaceSpec.js';
import { doorChecks } from './intake-geometry.mjs';
import { sha } from './intake-catalog.mjs';
import { budgets } from './v3-budget.mjs';

const countBy=(rows,key)=>{
  const counts={};
  for (const row of rows) counts[row[key]]=(counts[row[key]] ?? 0)+1;
  return counts;
};

function surfaces(spec) {
  const {normalized,findings}=inspectSurfaceSpec(spec);
  const grouped=new Map();
  for (const {channel,index,field,severity,code} of findings) {
    const key=[channel,field,severity,code].join('/');
    if (!grouped.has(key)) grouped.set(key,{channel,field,severity,code,indices:[]});
    grouped.get(key).indices.push(index);
  }
  return {glass:normalized.glassPanes,issues:[...grouped.values()]};
}

// Asset names are discovery leads only. A mandatory control comes from a
// reviewed obligation or a moving node actually emitted in the built scene.
function functionsFor(row,parts,requirements,issues) {
  const {id,ports=[]}=row;
  const clocks=parts.filter(p=>p.mode==='clock');
  const controls=ports.filter(p=>p.kind==='control' && p.node);
  const active=parts.filter(p=>p.mode==='actuator');
  for (const p of active) if (!controls.some(c=>c.node===p.node))
    issues.push({code:'unbound_actuator',node:p.node,severity:'error'});
  for (const type of ['bell','gate']) {
    const match=type==='bell'?/bell|chime|carillon/:/gate|sluice|grille|portcullis/;
    if (requirements.includes(type+'_control')) {
      if (!active.some(p=>match.test(p.node) && controls.some(c=>c.node===p.node)))
        issues.push({code:'missing_'+type+'_control',severity:'error'});
    } else if (match.test(id) && !active.length && row.kind===0)
      issues.push({code:'inspect_'+type,severity:'inspect'});
  }
  const clock=clockHours=>clocks.some(p=>p.periodHours===clockHours);
  if (requirements.some(k=>['hour_period','minute_period','dial_drive'].includes(k))) {
    if (!clock(1) || !clock(12)) issues.push({code:'missing_clock_drive',severity:'error'});
  } else if (/clocktower|clockmaker|clock_tower/.test(id) && !clocks.length)
    issues.push({code:'inspect_clock',severity:'inspect'});
}

export function inspectBuilt(row,lod,job) {
  if (lod.error) return [{code:'build_failed',severity:'error',message:lod.error}];
  const {spec,geometry,water}=lod;
  const {issues,glass}=surfaces(spec);
  if (water?.error || (water && !water.pools)) issues.push({code:'no_water_layout',severity:'error',water});
  if (spec.waterFeatures?.length) issues.push({code:'legacy_water_authoring',severity:'compat',
    surveyCodes:[...new Set(water?.codes ?? [])]});
  if (geometry) {
    for (const f of geometry.findings) issues.push({...f,severity:
      ['portal_obstructed','levels_disconnected'].includes(f.code) ? 'error':'inspect'});
    for (const f of doorChecks(null,geometry.doors,glass)) issues.push({...f,severity:'error'});
    if (!geometry.doors.length) issues.push({code:'no_probe_door',severity:'inspect'});
    if (!lod.entrances || !lod.targets.length || !lod.attachments)
      issues.push({code:'route_or_contact_unverified',severity:'inspect'});
  }
  functionsFor(row,spec.kineticParts ?? [],job?.requiredChecks ?? [],issues);
  return issues;
}

function screen(row,job,unmatched) {
  const {id,packId,kind,system,descriptor,modules,lods}=row;
  const findings=[];
  const gaps=unmatched.filter(p=>p.id===id);
  // Even the most generous world tier is over budget here. Leave tighter
  // tier limits and the paired LOD/shell risk calculation to v3-scan.
  const ceiling=Math.max(...['small_building','medium_building','major_landmark'].map(t=>budgets[t][0][2]));
  if (kind===0 && lods[0]?.vertices>ceiling)
    findings.push({code:'hub_vertex_budget_bloat',severity:'error',lod:0,vertices:lods[0].vertices,ceiling});
  if (gaps.length) findings.push({code:'unmatched_ports',severity:'error',ports:gaps.map(p=>p.portId)});
  if (row.family && !row.createInstance) findings.push({code:'missing_instance_factory',severity:'error'});
  const builds=lods.map((l,lod)=>{
    findings.push(...inspectBuilt(row,l,job).map(f=>({...f,lod})));
    return {lod,digest:l.buildHash,vertices:l.vertices,channels:Object.keys(l.spec ?? {}),levels:l.geometry?.levels,water:l.water,
      motion:l.spec?.kineticParts?.map(({node,mode,periodHours})=>({node,mode,periodHours})),
      doors:l.geometry?.doors?.map(d=>d.id),targets:l.targets};
  });
  const architecture=row.architecture;
  if (architecture && (architecture.issues.length || architecture.world?.status!=='passed'))
    findings.push({code:'architecture_not_approved',severity:'error',issues:architecture.issues});
  const failed=findings.some(f=>f.severity!=='inspect');
  return {id,packId,kind,category:row.category,descriptor,modules,system,ports:row.ports,builds,findings,failed,architecture,
    annotation:job?.annotationId,assetAction:job?.assetAction,
    fingerprint:sha(JSON.stringify([id,packId,row.sourceHash,modules,system,row.ports,builds,architecture ?? null]))};
}

// The compact file separates scope from errors. Every current descriptor
// appears once in catalogByPack, including those not sampled by this run.
export function inventory(raw,jobs=[]) {
  const {catalog,catalogHash,unmatched=[],eager,unresolved,atomic}=raw;
  const reviews=new Map(jobs.map(j=>[j.targetId,j]));
  const catalogByPack={}, creatures=[], humanRigs=[], wearables=[], skipped=[], routed=[];
  const assets=[];
  for (const row of catalog) {
    const {id,packId,kind,system}=row;
    (catalogByPack[packId]??=[]).push(id);
    if (system) routed.push({id,system});
    else if (!row.lods.length) skipped.push(id);
    if (!system && kind===3) (/^c2_rc_race_/.test(id)?humanRigs:creatures).push(id);
    if (row.category==='garment') wearables.push(id);
    const job=reviews.get(id);
    if (job && job.packId!==packId) throw Error('Annotation pack changed '+id);
    const result=screen(row,job,unmatched);
    if (row.lods.length || job || result.findings.length || row.modules.length) assets.push(result);
  }
  const measured=assets.filter(a=>a.builds.length);
  const hits=assets.flatMap(a=>[...new Set(a.findings.map(f=>f.code))].map(code=>({code})));
  const blockedIds=assets.filter(a=>a.failed).map(a=>a.id);
  return {version:1,catalogHash,summary:{packs:Object.keys(catalogByPack).length,entries:catalog.length,
    measured:measured.length,paired:measured.filter(a=>a.builds.length===2).length,routed:routed.length,
    skipped:skipped.length,strictFailures:blockedIds.length,affectedEntries:countBy(hits,'code'),
    creatures:creatures.length,humanRigs:humanRigs.length,wearables:wearables.length},
    scope:'Default LOD0 targets buildings, annotated entries, standalone waves and descriptor features. Inspection signals require review. Hints refer to source only.',
    blockedIds,hydrogen:{creatures,humanRigs,wearables,annotated:assets.filter(a=>a.annotation).map(a=>a.id)},
    atomic,unmatched,unresolved,eager,catalogByPack,routed,skipped,assets};
}
