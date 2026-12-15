#!/usr/bin/env node
/** Refresh only the synchronous site-plan snapshot. Pack source stays read-only. */
import { readFile,writeFile } from 'node:fs/promises';
import { createPackRegistry } from '../../src/content/packs/PackRegistry.js';
import { createPackLoader } from '../../src/content/packs/PackLoader.js';

const file=new URL('../../src/world/FixedHubSitePlans.js',import.meta.url);
const source=await readFile(file,'utf8');
const loader=createPackLoader({registry:createPackRegistry()});
const rows=[...source.matchAll(/^  '(pack_\w+):(\w+)': \{ min: .*$/gm)];
if(!rows.length) throw Error('Missing verified bounds snapshot');
const maps=new Map();
const changes=[];
for(const [line,pack,id] of rows) {
  if(!maps.has(pack)) {
    const result=await loader.loadPack(pack);
    maps.set(pack,new Map(result.entries.map(e=>[e.id,e.bounds])));
  }
  const bounds=maps.get(pack).get(id);
  if(!bounds) throw Error('Missing asset '+id);
  const format=({x,y,z})=>{
    if(![x,y,z].every(Number.isFinite)) throw Error('Invalid bounds '+id);
    return '{ x: '+x+', y: '+y+', z: '+z+' }';
  };
  const next="  '"+pack+':'+id+"': { min: "+format(bounds.min)+', max: '+format(bounds.max)+' },';
  if(next!==line) changes.push([line,next]);
}
console.log('Fixed hub bounds',rows.length,'checked,',changes.length,'changed');
if(changes.length && process.argv.includes('--write')) {
  if(await readFile(file,'utf8')!==source) throw Error('Site plan changed during sync');
  await writeFile(file,changes.reduce((s,[a,b])=>s.replace(a,b),source));
} else if(changes.length) process.exitCode=1;
