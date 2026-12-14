import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {strict as assert} from 'node:assert';
import {categories,categoryIndex} from '../../src/core/VoxelV3Standards.js';

const root=new URL('../../',import.meta.url);
const get=path=>JSON.parse(readFileSync(new URL(path,root)));
const target=new URL('docs/voxel_v3_waves/wave_schedule.json',root);
const packs=get('src/content/packs/manifest.json').packs;
const jobs=[],inventory=new Map();
for(const rec of packs){
  const dir=join('src/content/packs',dirname(rec.modulePath));
  const module=await import(new URL(dir+'/index.js',root));
  const entries=(module.pack??module.default).entries;
  const paths=readdirSync(new URL(dir+'/',root),{withFileTypes:true})
    .filter(f=>f.isFile()&&f.name.endsWith('.js')).map(f=>dir+'/'+f.name).sort();
  const sorted=entries.slice().sort((a,b)=>categoryIndex(a)-categoryIndex(b));
  for(const e of entries){
    assert(!inventory.has(e.id));
    inventory.set(e.id,{pack:rec.packId,category:categories[categoryIndex(e)]});
  }
  // Separate equipment/creatures and architecture/props in two particularly mixed packs.
  const count=['pack_c6_wow_mounts_caravans_companions','pack_c8_warfront_and_calamity_setpieces'].includes(rec.packId)
    ?2:Math.ceil(sorted.length/25);
  const parts=[];
  for(let part=1;part<=count;part++){
    const batch=sorted.slice(Math.floor((part-1)*sorted.length/count),Math.floor(part*sorted.length/count));
    const byCategory={};
    for(const e of batch)(byCategory[categories[categoryIndex(e)]]??=[]).push(e.id);
    const primary=Object.keys(byCategory).sort((a,b)=>byCategory[b].length-byCategory[a].length)[0];
    parts.push({packId:rec.packId,part,parts:count,primary,byCategory,
      writePaths:[...paths,dir+'/mastercraftPart'+part+'.js']});
  }
  jobs.push(parts);
}
const waves=[];
for(let wave=1;wave<=16;wave++){
  const available=jobs.filter(a=>a.length);
  const order=a=>categories.indexOf(a[0].primary);
  available.sort((a,b)=>Number(b.length===17-wave)-Number(a.length===17-wave)||order(a)-order(b)||b.length-a.length);
  const assignments=available.slice(0,10).map((a,i)=>({agent:'Carbon-'+String(i+1).padStart(2,'0'),...a.shift()}));
  waves.push({wave,assignments});
}
const plan={version:3,packCount:packs.length,entryCount:inventory.size,waves};
const checked=process.argv.includes('--write')?plan:get('docs/voxel_v3_waves/wave_schedule.json');
const seen=new Set(),progress=new Map();
assert.equal(checked.waves.length,16);
for(const [i,w] of checked.waves.entries()){
  assert.equal(w.wave,i+1);
  assert.equal(w.assignments.length,10);
  const files=new Set(),used=new Set(),agents=new Set();
  for(const task of w.assignments){
    assert(!agents.has(task.agent));agents.add(task.agent);
    assert(!used.has(task.packId));used.add(task.packId);
    assert.equal(task.part,(progress.get(task.packId)??0)+1);
    assert.equal(task.parts,checked.waves.flatMap(batch=>batch.assignments).filter(t=>t.packId===task.packId).length);
    progress.set(task.packId,task.part);
    const ids=Object.values(task.byCategory).flat();
    assert(ids.length>0&&ids.length<=25);
    const dir=join('src/content/packs',dirname(packs.find(p=>p.packId===task.packId).modulePath));
    assert(task.writePaths.includes(dir+'/index.js'));
    for(const f of task.writePaths){
      assert(!files.has(f)&&dirname(f)===dir&&join(f)===f,f);files.add(f);
    }
    for(const [category,entries] of Object.entries(task.byCategory))for(const id of entries){
      assert(!seen.has(id),id);seen.add(id);
      assert.deepEqual(inventory.get(id),{pack:task.packId,category});
    }
  }
}
assert.equal(seen.size,inventory.size);
assert.equal(progress.size,packs.length);
assert.equal(checked.packCount,progress.size);
assert.equal(checked.entryCount,seen.size);
if(process.argv.includes('--write'))writeFileSync(target,JSON.stringify(plan,null,2)+'\n');
console.log('PASS',checked.waves.length,'waves x 10,',progress.size,'packs,',seen.size,'unique entries');
