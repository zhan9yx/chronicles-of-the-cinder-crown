#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { levels } from './lib/v3-rules.mjs';
import { seatLimit } from './lib/production-load.mjs';

// Join the two complete inventories before counting. A missing asset is not a fixed defect.
export function reconcileDebt(scan,probe,previous) {
  if (scan.mode!=='LOD0 + LOD1' || scan.skipped.length || Object.values(scan.selection).some(Boolean) ||
      !['P0','P1','P2'].every(x=>scan.severity.includes(x)) || !scan.rows.length ||
      probe.summary.assets!==scan.rows.length) throw Error('Need full LOD and atomic scans');
  const inventory=new Map(probe.rows.map(item=>[item.id,item]));
  if (inventory.size!==probe.rows.length) throw Error('Duplicate atomic id');
  const queue=[], ids=new Set();
  const snapshot={P0:[],P1:[],review:[]};
  for (const row of scan.rows) {
    const meta=inventory.get(row.id);
    if (!meta || meta.packId!==row.packId || meta.route!==row.replacement || row.error ||
        row.defects.some(d=>!levels.includes(d.severity))) throw Error('Recheck '+row.id);
    inventory.delete(row.id);
    ids.add(row.id);
    if (row.replacement) continue;
    const priority=levels.find(level=>row.defects.some(d=>d.severity===level))?.slice(0,2);
    if (priority==='P0' || priority==='P1') snapshot[priority].push(row.id);
    if (meta.signals.length) snapshot.review.push(row.id);
    if (!meta.signals.length && !['P0','P1'].includes(priority)) continue;
    queue.push({id:row.id,packId:row.packId,priority:priority??null,
      check:meta.signals,defects:row.defects.map(d=>d.code),writePaths:row.writePaths,
      maxPerSeat:meta.signals.length?1:seatLimit(row)});
  }
  if (inventory.size) throw Error('Extra atomic entries');
  const must=snapshot.P0.length+snapshot.P1.length;
  const summary={assets:ids.size,P0:snapshot.P0.length,P1:snapshot.P1.length,
    review:snapshot.review.length,overlap:must+snapshot.review.length-queue.length,unique:queue.length};
  const change={};
  if (previous) for (const [key,list] of Object.entries(snapshot)) {
    if (!Array.isArray(previous[key]) || previous[key].some(id=>typeof id!=='string' || !id))
      throw Error('Invalid previous snapshot '+key);
    const old=new Set(previous[key]),now=new Set(list);
    change[key]={entered:list.filter(k=>!old.has(k)),left:[...old].filter(k=>ids.has(k) && !now.has(k)),
      missing:[...old].filter(k=>!ids.has(k))};
  }
  return {summary,change,snapshot,queue};
}

function printUsage(stream = console.log) {
  stream(
    [
      'Usage: npm run eng:debt -- --scan <scan.json> --atoms <atoms.json> [--previous <snapshot.json>] [--snapshot] [--json] [--strict]',
      '',
      'Generate inputs first:',
      '  npm run --silent eng:v3-scan -- --all-v3 --json > "$out/scan.json"',
      '  npm run --silent eng:atoms -- --json > "$out/atoms.json"',
      '',
      'Reconcile both full inventories before counting debt; missing --scan or --atoms skips reconciliation.',
    ].join('\n')
  );
}

function main() {
  const str={type:'string'},flag={type:'boolean'};
  const {values:v}=parseArgs({options:{scan:str,atoms:str,previous:str,snapshot:flag,json:flag,strict:flag,help:flag}});
  if (v.help) {
    printUsage();
    return;
  }
  if (!v.scan && !v.atoms) {
    if (v.json) {
      console.log(JSON.stringify({
        ok: true,
        status: 'usage_required',
        requiredFlags: ['--scan', '--atoms'],
        optionalFlags: ['--previous', '--snapshot', '--json', '--strict'],
        example: 'npm run eng:debt -- --scan scan.json --atoms atoms.json --json',
      }));
      return;
    }
    printUsage();
    return;
  }
  if (!v.scan || !v.atoms) {
    const missing = !v.scan ? '--scan' : '--atoms';
    console.error(`Error: missing required flag ${missing}. Both --scan and --atoms are required.`);
    process.exitCode = 1;
    return;
  }
  const read=p=>{
    if (!p || typeof p !== 'string') throw Error('Invalid JSON input path');
    return JSON.parse(readFileSync(p,'utf8'));
  };
  const report=reconcileDebt(read(v.scan),read(v.atoms),v.previous && read(v.previous));
  console.log(JSON.stringify(v.snapshot?report.snapshot:v.json?report:report.summary,null,v.snapshot?2:0));
  if (v.strict && (report.summary.P0 || report.summary.P1 ||
    Object.values(report.change).some(c=>c.missing.length))) process.exitCode=1;
}
if (resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)) main();
