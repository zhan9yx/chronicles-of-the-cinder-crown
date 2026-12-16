import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { posix } from 'node:path';
import { categories } from '../../../src/core/VoxelV3Standards.js';
import { levels } from './v3-rules.mjs';

const root=new URL('../../../',import.meta.url);
const loadJson=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));
const packs=loadJson('src/content/packs/manifest.json').packs;
const waves=loadJson('docs/voxel_v3_waves/wave_schedule.json').waves;

// The production schedule also lists anticipated files. A repair may only
// claim sources that actually landed. Unscheduled exemplars reserve their pack.
function landedPaths(path,assignment) {
  const dir=posix.dirname(path);
  const files=assignment?.writePaths ??
    readdirSync(new URL(dir+'/',root),{withFileTypes:true})
      .filter(f=>f.isFile() && f.name.endsWith('.js')).map(f=>posix.join(dir,f.name));
  return [...new Set([path,...files.filter(p=>existsSync(new URL(p,root)))])].sort();
}

function select(options) {
  const {waves:range,pack,entry,category}=options;
  if(range && options['all-v3']) throw Error('Choose --waves or --all-v3');
  if(category && !categories.includes(category)) throw Error('Valid categories: '+categories.join(', '));
  const match=range?.match(/^(\d+)(?:-(\d+))?$/);
  const lo=range ? Number(match?.[1]) : 1,hi=range ? Number(match?.[2]??lo) : waves.length;
  if(!(lo>=1 && hi>=lo && hi<=waves.length)) throw Error('Invalid --waves range');
  const schedule=new Map(),byPack=new Map();
  for(const {wave,assignments} of waves) {
    if(wave<lo || wave>hi) continue;
    for(const a of assignments) for(const id of Object.values(a.byCategory).flat()) {
      if(schedule.has(id)) throw Error('Duplicate scheduled id: '+id);
      schedule.set(id,{wave,packId:a.packId,writePaths:a.writePaths});
      if(!byPack.has(a.packId)) byPack.set(a.packId,[]);
      byPack.get(a.packId).push(id);
    }
  }
  const jobs=[];
  for(const {packId,modulePath} of packs) {
    if(pack && packId!==pack) continue;
    if(range && !byPack.has(packId)) continue;
    if(entry && schedule.has(entry) && schedule.get(entry).packId!==packId) continue;
    const path=posix.join('src/content/packs',modulePath);
    jobs.push({packId,url:new URL(path,root).href,path,ids:range?byPack.get(packId):null,
      entry,category,fast:!!options.fast});
  }
  if(range) for(const id of byPack.keys()) {
    if(!packs.some(p=>p.packId===id)) throw Error('Missing scheduled pack '+id);
  }
  if(!jobs.length) throw Error('No matching packs');
  return {schedule,jobs};
}

export async function scan(options={}) {
  const {schedule,jobs}=select(options);
  const severity=options.severity?.split(',')??['P0','P1','P2'];
  if(severity.some(x=>!levels.some(l=>l.slice(0,2)===x))) throw Error('Invalid --severity');
  const rows=[],skipped=[];
  const queue=jobs.slice().sort((a,b)=>(b.ids?.length||0)-(a.ids?.length||0));
  const slots=Number(process.env.ASTRA_V3_WORKERS ?? 10);
  if (!Number.isInteger(slots) || slots<1) throw Error('Invalid ASTRA_V3_WORKERS');
  const concurrency=Math.min(jobs.length,slots,10,Math.max(1,availableParallelism()-1));
  async function run() {
    const worker=new Worker(new URL('./v3-worker.mjs',import.meta.url),{execArgv:[]});
    try {
      while(queue.length) {
        const job=queue.shift();
        const result=await new Promise((resolve,reject)=>{
          function cleanup() {
            worker.off('message',done);
            worker.off('error',fail);
            worker.off('exit',exit);
          }
          function done(value){cleanup();resolve(value);}
          function fail(error){cleanup();reject(error);}
          function exit(code){fail(Error('Worker exited early: '+code));}
          worker.once('message',done).once('error',fail).once('exit',exit);
          worker.postMessage(job);
        });
        skipped.push(...result.skipped);
        const writeSets=new Map();
        for(const row of result.rows) {
          const a=schedule.get(row.id);
          if(a && a.packId!==row.packId) throw Error('Schedule pack mismatch: '+row.id);
          row.wave=a?.wave??null;
          const key=a?.writePaths;
          if(!writeSets.has(key)) writeSets.set(key,landedPaths(job.path,a));
          row.writePaths=writeSets.get(key);
          row.defects=row.defects.filter(d=>severity.includes(d.severity.slice(0,2)));
          rows.push(row);
        }
      }
    } finally {
      await worker.terminate();
    }
  }
  await Promise.all(Array.from({length:concurrency},run));
  if(!rows.length && !skipped.length) throw Error('No matching entries');
  if(new Set(rows.map(r=>r.id)).size!==rows.length) throw Error('Duplicate V3 entry');
  rows.sort((a,b)=>a.id.localeCompare(b.id));
  return {mode:options.fast?'LOD0 only':'LOD0 + LOD1',severity,
    selection:{waves:options.waves??null,pack:options.pack??null,entry:options.entry??null,category:options.category??null},
    rows,skipped:skipped.sort()};
}
