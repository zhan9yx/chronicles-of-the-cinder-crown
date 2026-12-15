#!/usr/bin/env node
import { availableParallelism } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import manifest from '../../src/content/packs/manifest.json' with {type:'json'};
import { replacementSystem } from '../../src/core/asset_runtime/WorldAssetPolicy.js';
import { payloadEvidence } from './lib/payload-evidence.mjs';
import { scanCategory } from './lib/v3-rules.mjs';

function inspectVisual(entry,descriptor,lodLevel) {
  const grids=new Map(),meshGrids=new Map();
  const context={
    motionProfile:entry.motionProfile,availableActions:entry.availableActions,
    inspectGrid(g,name='root',origin=[0,0,0]) { grids.set(name,{g,origin}); },
    inspectMeshGrid(g,name='root',origin=[0,0,0],step=1) {
      meshGrids.set(name,{g,origin:origin.map(n=>n/step)});
    },
  };
  // Some legacy cabinets only construct their moving children without this key.
  if (lodLevel!==undefined) context.lodLevel=lodLevel;
  let handle;
  try {
    handle=entry.buildVisual(context);
    if (!handle?.object3D) throw Error('Missing visual root');
    // SurfaceCraft reports the source lattice before the kernel downsamples.
    // Respect bespoke distant models and prefer actual mesh grids when supplied.
    const size=handle.stats?.voxelSizeMeters;
    for (const [name,part] of grids) {
      const step=Math.round(size/part.g.voxelSizeMeters);
      if (lodLevel===1 && !meshGrids.has(name) && step>1 && step<=8 &&
          Math.abs(step*part.g.voxelSizeMeters-size)<1e-6) {
        grids.set(name,{g:part.g.downsample(step),origin:part.origin.map(n=>n/step)});
      }
    }
    for (const [name,part] of meshGrids) grids.set(name,part);
    const row=payloadEvidence(descriptor,handle,grids);
    row.measurements.meshCells=handle.stats?.solidVoxels??null;
    return row;
  } catch (error) {
    throw Error((lodLevel===undefined?'interactive':'LOD'+lodLevel)+' '+(error?.message??error),{cause:error});
  } finally {
    handle?.dispose?.();
  }
}

function compareVisuals(packId,entry) {
  const descriptor={...entry,packId};
  if (replacementSystem(packId,entry) || scanCategory(entry)===3) {
    return {packId,...payloadEvidence(descriptor,null,new Map())};
  }
  const near=inspectVisual(entry,descriptor,0),far=inspectVisual(entry,descriptor,1);
  const interactive=near.measurements.joints.length ? inspectVisual(entry,descriptor) : null;
  const detail=row=>({...row.measurements,review:row.review,confidence:row.confidence});
  const measurements={lod0:detail(near),lod1:detail(far)};
  if (interactive) measurements.interactive=detail(interactive);
  const names=row=>row.measurements.parts.filter(p=>p.separable).map(p=>p.name);
  const differences=[];
  if (near.review!==far.review) differences.push('review');
  if (JSON.stringify(names(near))!==JSON.stringify(names(far))) differences.push('parts');
  if (near.measurements.reason!==far.measurements.reason) differences.push('evidence');
  measurements.lodDifferences=differences;
  const primary=interactive??near;
  return {packId,id:entry.id,signals:near.signals,measurements,
    confidence:differences.length?'low':primary.confidence,review:differences.length?'check_lod':primary.review};
}

export function inspectEntry(packId,entry) {
  try { return compareVisuals(packId,entry); }
  catch (error) { return {packId,id:entry.id,error:error?.message || String(error)}; }
}

async function inspectBatch({packs,id}) {
  const rows=[];
  for (const {packId,modulePath} of packs) {
    const mod=await import(new URL('../../src/content/packs/'+modulePath,import.meta.url));
    for (const entry of (mod.pack??mod.default).entries) {
      if (id && entry.id!==id) continue;
      rows.push(inspectEntry(packId,entry));
    }
  }
  return rows;
}

// Only plain evidence leaves a worker. Each build is released before the next.
function batchWorker(batch) {
  return new Promise((accept,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:batch,execArgv:[]});
    let rows;
    worker.once('message',data=>{rows=data;});
    worker.once('error',reject);
    worker.once('exit',code=>code || !rows ? reject(Error('Inspection worker exited '+code)) : accept(rows));
  });
}

async function scanCatalog(entry) {
  const packs=manifest.packs.filter(p=>p.enabled!==false);
  const count=Math.min(4,Math.max(1,availableParallelism()-1));
  const batches=Array.from({length:count},(_,i)=>({id:entry,packs:packs.filter((_,j)=>j%count===i)}));
  return (await Promise.all(batches.map(batchWorker))).flat();
}

export async function run(args,scan=scanCatalog) {
  const flag={type:'boolean'};
  const {values:{entry,all,json}}=parseArgs({args,options:{entry:{type:'string'},all:flag,json:flag}});
  if (!!all===(entry!==undefined) || entry?.trim()==='') throw Error('Use --entry ID or --all');
  const rows=(await scan(entry)).sort((a,b)=>a.id.localeCompare(b.id));
  if (entry && !rows.length) throw Error('Unknown asset '+entry);
  if (new Set(rows.map(r=>r.id)).size!==rows.length) throw Error('Duplicate asset ID');
  const summary={assets:rows.length,errors:rows.filter(r=>'error' in r).length,reviews:{}};
  for (const {review} of rows) if (review) summary.reviews[review]=(summary.reviews[review]??0)+1;
  if (summary.errors) process.exitCode=1;
  console.log(JSON.stringify(entry?rows[0]:{summary,rows},null,json?0:2));
}

if (resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)) {
  if (!isMainThread) parentPort.postMessage(await inspectBatch(workerData));
  else await run(process.argv.slice(2)).catch(error=>{
    console.log(JSON.stringify({error:error.message}));
    process.exitCode=1;
  });
}
