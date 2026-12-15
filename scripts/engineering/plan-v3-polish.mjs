#!/usr/bin/env node
/** Pipe the full scanner JSON here. Keep editorial decisions above the marker in each document. */
import { readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { polishPlan } from './lib/v3-polish.mjs';
import { outputPath } from './scan-v3-remediation.mjs';

const base='docs/voxel_v3/';
const read=name=>JSON.parse(readFileSync(base+name,'utf8'));
const scan=JSON.parse(readFileSync(0,'utf8'));
const schedule=read('final_calibrated_remediation_schedule.json');
const plan=polishPlan(scan,read('QUEST_CUSTOM_ASSET_REQUESTS.json').requests);
const {packs,tasks,additions,waves}=plan;
const expected=new Set(schedule.waves.flatMap(w=>w.assignments.flatMap(job=>job.entries.map(e=>e.id))));
const done=new Set();
for(const jobs of waves) {
  const lock=new Set();
  if(!jobs.length || jobs.length>10) throw Error('Review staffing for the new snapshot');
  for(const job of jobs) {
    if(job.entries.some(t=>job.entries.length>t.limit)) throw Error('Over capacity');
    for(const k of [job.packId,...job.paths]) {
      const key=k.normalize('NFC').toLowerCase();
      if(lock.has(key)) throw Error('Conflicting ownership '+k);
      lock.add(key);
    }
    for(const t of job.entries) {
      if(done.has(t.id) || (t.repair && !expected.delete(t.id))) throw Error('Schedule mismatch '+t.id);
      done.add(t.id);
    }
  }
}
if(expected.size || done.size!==tasks.length+additions.length || schedule.scanned!==scan.rows.length ||
    schedule.replacements.some(r=>done.has(r.id))) throw Error('Refresh full schedule before dispatch');

const marker='<!-- generated: v3-polish -->';
function refresh(name,lines) {
  const path=outputPath(base+name+'.md','.md');
  const chunks=readFileSync(path,'utf8').split(marker);
  if(chunks.length!==2) throw Error('Missing handoff marker');
  writeFileSync(path,chunks[0]+marker+'\n\n'+lines.join('\n').trimEnd()+'\n');
}
const count=(values,key)=>Object.entries(Object.groupBy(values,key)).map(([k,v])=>k+' × '+v.length).join('，');
const audit=[count(packs,p=>p.disposition)+'。','',
  '| 包 | 主处置 | 总量 | 分流与去向 | 必修 | 混合能力 | 实物样本或分流示例 |',
  '|---|---|---:|---|---:|---|---|'];
for(const p of packs) {
  const exemplar=p.rows.find(r=>!r.replacement)??p.rows[0];
  audit.push('| '+[p.packId,p.disposition,p.rows.length,count(p.routes,r=>r.replacement)||'—',
    p.work.filter(t=>t.repair).length,p.features.join(' ')||'—',exemplar.name].join(' | ')+' |');
}
refresh('PACK_GRANULARITY_DISPOSITION_AUDIT',audit);

const hybrid=tasks.filter(t=>t.features.length),required=tasks.filter(t=>t.repair);
const manual=tasks.filter(t=>t.manual && !t.repair && !t.features.length);
const dispatch=[
  '本轮合计 **'+done.size+' 件，'+waves.length+' 波，每波最多 10 个写入席**。'+required.length+' 件 P0/P1，'+
  hybrid.length+' 件带升级，其中 '+hybrid.filter(t=>t.repair).length+' 件与必修重合。另有 '+manual.length+
  ' 件纯目检返修、'+additions.length+' 件新任务资产。','',
  count(hybrid.flatMap(t=>t.features),key=>key)+'。同件可叠加多项。','',
];
const locks=new Map();
for(const [i,jobs] of waves.entries()) {
  const n=i+1,entries=jobs.flatMap(j=>j.entries);
  dispatch.push('### W'+String(n).padStart(2,'0')+'，'+entries.length+' 件'+
    (n%3===0 || n===waves.length?'（交 ZIP）':''),'','| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |','|---|---|---|---:|---|');
  for(const [j,job] of jobs.entries()) {
    const key=job.paths.join('\n');
    if(!locks.has(key)) locks.set(key,'L'+String(locks.size+1).padStart(3,'0'));
    const items=job.entries.map(t=>'\x60'+t.id+'\x60 '+[t.repair,t.manual?'V':null,...t.features].filter(Boolean).join('+'));
    dispatch.push('| '+[String(j+1).padStart(2,'0'),job.packId,locks.get(key),items.length,items.join('、')].join(' | ')+' |');
  }
  dispatch.push('');
}
dispatch.push('## 写集索引','','相对于 src/content/packs/。同目录内只准写列出的文件，跨目录按行内分组。','','| 锁 | 目录与文件 |','|---|---|');
for(const [key,lock] of locks) {
  const files=key.split('\n').map(p=>posix.relative('src/content/packs',p));
  const groups=Object.entries(Object.groupBy(files,p=>posix.dirname(p)));
  const labels=groups.map(([dir,list])=>'\x60'+dir+'/\x60 '+list.map(p=>posix.basename(p)).join('、'));
  dispatch.push('| '+lock+' | '+labels.join('<br>')+' |');
}
refresh('SESSION2_FINAL_POLISH_DISPATCH',dispatch);
console.log(packs.length,'packs,',done.size,'unique jobs,',waves.length,'waves, no write collisions');
