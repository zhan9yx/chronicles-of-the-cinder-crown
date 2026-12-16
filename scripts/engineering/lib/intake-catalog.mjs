import { buildInspectionVisual } from '../../../src/world/architecture/BuildingVisual.js';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { packSources, readDescriptor } from '../../../src/core/asset_runtime/PackSources.js';
import { featureSpec } from '../../../src/core/asset_runtime/KineticAndWaterDriver.js';
import { resolveFixtureWater } from '../../../src/core/water/FixtureLayout.js';
import { probeEntry, auditCatalog } from './atomic-audit.mjs';
import { categoryIndex } from '../../../src/core/VoxelV3Standards.js';
import { VoxelCraftGrid } from '../../../src/core/VoxelCraftKernel.js';
import { replacementSystem } from '../../../src/core/asset_runtime/WorldAssetPolicy.js';
import { geometrySnapshot } from './intake-geometry.mjs';

export const sha = data=>createHash('sha256').update(data).digest('hex');
const base = 'src/content/packs';
const wave = /^(la\d+|at\d+_\d+|(?:fw|wt|hm)_?\d+)_/i;
const order = (a,b)=>a.id<b.id?-1:a.id>b.id?1:0;

// Restrict source associations to real entry ids across descriptors, including cross-pack imports.
// The JS file name never becomes an asset id.
function sources(dir,ids) {
  const hashes=[], modules=new Map(), unresolved=[];

  for (const name of readdirSync(dir).filter(s=>s.endsWith('.js')).sort()) {
    const path=join(dir,name), raw=readFileSync(path,'utf8');
    const hash=sha(raw);
    hashes.push([name,hash]);
    const match=wave.exec(name);
    if (!match) continue;
    const direct=raw.match(/export const (?:entryId|ITEM_ID)\s*=\s*['"]([a-z0-9_]+)['"]/i)?.[1];
    const keys=ids.has(direct) ? [direct] : [...new Set([...raw.matchAll(/['"`][a-z][a-z0-9_]*['"`]/g)]
      .map(hit=>hit[0].slice(1,-1)).filter(key=>ids.has(key)))];
    if (keys.length!==1) {unresolved.push(path);continue;}
    const key=keys[0];
    if (!modules.has(key)) modules.set(key,[]);
    const hints=[...new Set([...raw.matchAll(/\b(rotationY|rotY|axis|color)\s*:|(-1\.5708)\b/g)].map(m=>m[1]??m[2]))];
    modules.get(key).push({path,hash,wave:match[1].toUpperCase(),hints});
  }
  return {modules,unresolved,hash:sha(JSON.stringify(hashes))};
}

// Instrument imports only in this serial CLI, including eager builds in
// indirect map callbacks. Restore the original even if a pack throws.
export async function observe(record, loadDescriptor = readDescriptor) {
  const proto=VoxelCraftGrid.prototype, mesh=proto.meshWithBakedAO;
  const sites=new Set();
  let calls=0;
  proto.meshWithBakedAO=function(...args) {
    calls++;
    const stack=new Error().stack;
    const locations=stack.match(/src\/content\/packs\/[^():\s]+\.js:\d+/g) ?? [];
    sites.add(locations.findLast(s=>s.includes('mastercraftPart')) ?? locations.at(-1) ?? 'unknown');
    return mesh.apply(this,args);
  };
  try {return {descriptor:await loadDescriptor(record),calls,sites:[...sites].sort()};}
  finally {proto.meshWithBakedAO=mesh;}
}

export function measureEntry(entry,lodLevel,building,witnesses=[]) {
  let handle,raw;
  try {
    handle=buildInspectionVisual(entry,{lodLevel,lod:lodLevel,motionFit:entry.motionFit,motionProfile:entry.motionProfile,
      availableActions:entry.availableActions,inspectGrid(g,key='root'){if(key==='root') raw=g;}});
    const spec=featureSpec(handle,entry);
    let water;
    try {
      const w=resolveFixtureWater(handle,spec);
      if (w) water={pools:w.layout?.pools?.length ?? 0,flows:w.layout?.flows?.length ?? 0,
        codes:w.survey?.findings?.map(f=>f.code)};
    } catch (err) {water={error:err.message};}
    const world=handle.architecture ?? entry.architecture;
    const geometry=building ? geometrySnapshot(raw,handle,entry,witnesses) : undefined;
    const {bounds,stats}=handle;
    const hash=createHash('sha256').update(JSON.stringify([entry.id,lodLevel,spec,bounds,stats,world]));
    for (const buffer of handle.object3D?.buffers ?? []) {
      for (const key of ['positions','indices','colors']) if (ArrayBuffer.isView(buffer[key])) hash.update(buffer[key]);
    }
    // Bind rig-only handles as well as the static object. Each limb may have
    // the same total vertex count on either side of a motion-fit repair.
    for (const [name,joint] of Object.entries(handle.joints ?? {})) {
      hash.update(JSON.stringify([name,joint.parentId,joint.rotation,joint.position]));
      for (const buffer of joint.buffers ?? []) {
        hash.update(String(buffer.materialKey));
        for (const key of ['positions','indices','colors']) if (ArrayBuffer.isView(buffer[key])) hash.update(buffer[key]);
      }
    }
    return {spec,water,geometry,buildHash:hash.digest('hex'),vertices:stats?.vertexCount,
      targets:world?.targets?.map(t=>t.kind) ?? [],entrances:world?.entrances?.length ?? 0,
      attachments:world?.attachments?.length ?? 0,clips:handle.clips,rig:handle.archetype,
      nodes:handle.object3D?.buffers?.map(b=>b.name ?? b.materialKey)};
  } catch (error) {return {error:error.message};}
  finally {handle?.dispose?.();}
}

export async function collectIntake({jobs=[],ids,deep=false,progress=()=>{},inspectBuilding}={}) {
  const catalog=[],eager=[],unresolved=[],digests=[];
  const reviews=new Map(jobs.map(j=>[j.targetId,j]));
  const missing=ids && new Set(ids);
  const data=[], all=new Map(), entriesById=new Set(), rows=[];
  for (const record of packSources()) {
    const {descriptor,calls,sites}=await observe(record);
    const {packId,entries}=descriptor;
    if (calls) eager.push({packId,calls,sites});
    const dir=dirname(join(base,record.modulePath));
    data.push({record,packId,entries,dir});
    for (const e of entries) {
      if (!e.id || entriesById.has(e.id)) throw Error('Invalid or duplicate entry '+e.id);
      entriesById.add(e.id);
      rows.push(probeEntry(packId,e));
    }
  }
  const atomic=auditCatalog(rows,{requireFit:false});
  for (const item of data) {
    const {dir,packId}=item;
    const files=sources(dir,entriesById);
    item.hash=files.hash;
    for (const [id,mod] of files.modules) all.set(id,[...(all.get(id) ?? []),...mod]);
    digests.push([packId,files.hash]);
    unresolved.push(...files.unresolved);
  }
  for (const {record,packId,entries,hash} of data) {
    for (const e of entries) {
      const {id}=e;
      if (missing && !missing.delete(id)) continue;
      const modules=all.get(id) ?? [];
      const job=reviews.get(id);
      const system=replacementSystem(packId,e);
      const kind=categoryIndex(e);
      const build=typeof e.buildVisual==='function' && !system &&
        (deep || kind===0 || ids || modules.length || job || Object.keys(featureSpec(null,e)).length);
      const building=kind===0;
      const lods=build ? (ids || deep ? [0,1] : [0]).map(lod=>{
        const probes=job?.doorSamples?.filter(d=>modules.some(m=>m.hash===d.sourceSha256)) ?? [];
        return measureEntry(e,lod,building,lod?[]:probes);
      }) : [];
      let architecture;
      if (inspectBuilding && building && lods.length) {
        try {architecture=inspectBuilding(e);}
        catch (error) {architecture={issues:[error.message]};}
      }
      catalog.push({packId,id,kind,category:e.category,system,modules,lods,architecture,
        ports:e.atomicSpec?.ports?.map(p=>({kind:p.kind,node:p.node,id:p.id})),roomKit:!!e.roomKit,
        sourceHash:hash,createInstance:typeof e.createInstance==='function',descriptor:join(base,record.modulePath),family:e.creatureFamily?.id});
    }
    progress(packId,catalog.length);
  }
  if (missing?.size) throw Error('Unknown entries '+[...missing].join(','));
  return {catalog:catalog.sort(order),catalogHash:sha(JSON.stringify(digests)),eager,unresolved,atomic:atomic.summary,unmatched:atomic.unmatched};
}
