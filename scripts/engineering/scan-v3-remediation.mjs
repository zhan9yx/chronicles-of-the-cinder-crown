#!/usr/bin/env node
/** Tier B findings are advisory. Invalid evidence and invocation errors fail the process. */
import { parseArgs } from 'node:util';
import { existsSync, lstatSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { scan } from './lib/v3-inventory.mjs';
import { brief, makeSchedule, summaryOf } from './lib/v3-plan.mjs';

const root=realpathSync(fileURLToPath(new URL('../../',import.meta.url)));
export function outputPath(path,suffix) {
  if(!path || !path.endsWith(suffix)) throw Error('Expected '+suffix+' output path');
  const target=resolve(path);
  let parent=dirname(target);
  while(!existsSync(parent)) parent=dirname(parent);
  const real=realpathSync(parent)+target.slice(parent.length);
  for(const dir of ['src/contracts','src/content/packs','pilot_3d','public/pilot-3d','docs/narrative_reference','.git']) {
    if(real.toLowerCase().startsWith((resolve(root,dir)+sep).toLowerCase())) throw Error('Protected path: '+path);
  }
  const stat=lstatSync(target,{throwIfNoEntry:false});
  if(stat && (!stat.isFile() || stat.nlink!==1)) throw Error('Expected a regular output file: '+path);
  return target;
}

async function main() {
  const start=performance.now(),flag={type:'boolean'},value={type:'string'};
  const {values:v}=parseArgs({options:{waves:value,pack:value,category:value,entry:value,
    severity:value,'all-v3':flag,json:flag,fast:flag,'include-p2':flag,
    'emit-plan':value,'emit-schedule':value,help:flag}});
  if(v.help) {
    console.log('npm run eng:v3-scan -- [--waves 1-2 | --all-v3] [--pack ID] [--category NAME] [--entry ID] '+
      '[--severity P0,P1,P2] [--fast] [--json] [--include-p2] [--emit-plan FILE.md] [--emit-schedule FILE.json]');
    return;
  }
  const plan=v['emit-plan']!=null && outputPath(v['emit-plan'],'.md');
  const output=v['emit-schedule']!=null && outputPath(v['emit-schedule'],'.json');
  const result=await scan(v),summary=summaryOf(result.rows);
  const schedule=makeSchedule(result,!!v['include-p2'] || v.severity?.split(',').includes('P2')===true);
  if(output || plan) {
    const markdown=brief(result,schedule,output?basename(output):'对应的返修排程 JSON');
    for(const [name,data] of [[output,JSON.stringify(schedule,null,2)+'\n'],[plan,markdown]]) {
      if(!name) continue;
      mkdirSync(dirname(name),{recursive:true});
      writeFileSync(name,data);
    }
  }
  const elapsedMs=Math.round(performance.now()-start),scheduled=schedule.scheduled,waves=schedule.waves.length;
  if(v.json) console.log(JSON.stringify({...result,summary,scheduled,waves,elapsedMs}));
  else {
    console.log('V3.2',result.mode,'scanned',summary.assets,'skipped',result.skipped.length,
      'routed',schedule.replacements.length,'flagged',summary.flagged,'scheduled',scheduled,'waves',waves,'elapsed',elapsedMs+' ms');
    console.table(summary.severity);
    console.table(summary.categories);
    if(v.entry || v.pack) for(const r of result.rows) console.log(r.id,r.defects.map(d=>d.code).join(', '));
    if(!summary.assets) console.log('No upgraded V3 entries in scope.');
    if(v.fast) console.log('Fast pass excludes LOD1. Run the full pass before handoff.');
  }
  if(result.rows.some(r=>r.error)) process.exitCode=1;
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)) await main();
