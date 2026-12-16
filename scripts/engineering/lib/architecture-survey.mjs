import { createHash } from 'node:crypto';
import { featureSpec } from '../../../src/core/asset_runtime/KineticAndWaterDriver.js';
import { inspectSurfaceSpec } from '../../../src/core/asset_runtime/SurfaceSpec.js';
import { compileRoomKit } from '../../../src/world/architecture/RoomKit.js';
import { buildBuildingVisual } from '../../../src/world/architecture/BuildingVisual.js';
import { combinedStatus } from '../../../src/world/architecture/BuildingSurvey.js';

// Check each authored plan and each compatible single-slot substitution.
// Pin the other slots so a changed finish cannot mask an ignored staircase.
function* variants(entry) {
  if (!Object.hasOwn(entry,'roomKit')) {
    yield {};
    return;
  }
  const {root,plans}=compileRoomKit(entry.roomKit);
  for (const plan of plans) {
    const overrides=Object.fromEntries([[root.id,plan.id],...plan.parts.map(p=>[p.id,p.options[0].variantId])]);
    yield {overrides};
    for (const part of plan.parts) for (const alternative of part.options.slice(1)) {
      yield {overrides:{...overrides,[part.id]:alternative.variantId},changed:part.id};
    }
  }
}

function fingerprint({grid,handle},entry) {
  const hash=createHash('sha256');
  if (grid?.cells) hash.update(grid.cells);
  for (const buffer of handle?.object3D?.buffers ?? []) {
    hash.update(String(buffer.materialKey));
    for (const key of ['positions','colors','indices']) if (ArrayBuffer.isView(buffer[key])) hash.update(buffer[key]);
  }
  // A glazed bay and an open one can share every static voxel. Compare only
  // rendered sheet properties, never the slot name, input order or metadata.
  const {glassPanes}=featureSpec(handle,entry);
  const {normalized}=inspectSurfaceSpec({glassPanes});
  const glass=normalized.glassPanes.filter(p=>p && p.opacity!==0)
    .map(p=>JSON.stringify([p.position,p.rotation,p.size,p.tint,p.opacity ?? .58])).sort();
  if (glass.length) hash.update(JSON.stringify(glass));
  return hash.digest('hex');
}

export function inspectLayouts(entry,inspectShell) {
  const results=[],findings=[],issues=new Set();
  const request={review:true,worldSeed:'architecture',regionId:'inspection',placementId:entry.id};
  let shell,reference;
  for (const {overrides,changed} of variants(entry)) {
    const builds=[];
    try {
      const interiorMode=entry.shellOnly ? 'procedural' : entry.interiorMode ?? entry.shellSpec?.mode;
      for (const lodLevel of [0,1]) {
        builds.push(buildBuildingVisual(entry,{lodLevel,lod:lodLevel,interiorMode,
          shellOnly:interiorMode==='procedural'},{...request,overrides}));
      }
      const [near,far]=builds;
      if (!near.handle || !far.handle) throw Error('Could not construct architectural layout');
      const visual=inspectShell(entry,near,far.handle);
      shell ??= visual;
      for (const issue of visual.issues) issues.add(issue);
      const variantKey=near.layout?.variantKey ?? null;
      const lods=builds.map((build,lodLevel)=>({lodLevel,digest:fingerprint(build,entry),...build.report}));
      const result={variantKey,slots:overrides ?? {},lods,status:combinedStatus(lods)};
      if (!changed) reference=lods[0].digest;
      else if (reference===lods[0].digest) {
        findings.push({code:'unchanged_slot',subjectId:changed,variantKey});
        result.status='failed';
      }
      for (const lod of lods) for (const f of lod.findings) findings.push({...f,variantKey,lodLevel:lod.lodLevel});
      results.push(result);
    } finally {
      for (const build of builds) build.handle?.dispose?.();
    }
  }
  const status=combinedStatus(results);
  if (status!=='passed') issues.add('world_'+status);
  return {...shell,issues:[...issues],world:{status,findings,variants:results}};
}
