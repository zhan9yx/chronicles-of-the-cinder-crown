#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { execFileSync } from 'node:child_process';
import fleet from '../../docs/engineering/astra_turn10_fleet.json' with {type:'json'};

const pathKey=p=>p.normalize('NFC').toLowerCase();
const worker=/^(?:src\/(?:world\/interaction|ai\/ecology\/families|core\/creature_motion)\/[a-zA-Z0-9]+\.js|scripts\/engineering\/(?:lib\/)?[a-z0-9-]+\.mjs)$/;
const test=/^tests\/[a-z0-9-]+\.test\.js$/;
export function checkFleet(seats=fleet) {
  const owners=new Map();
  if (seats.length!==10) throw Error('Expected ten seats');
  for (const [index,s] of seats.entries()) {
    if (s.id!=='WP-'+String.fromCharCode(65+index) || !s.name || !s.files.length ||
        !s.files.every(f=>worker.test(f)) || !test.test(s.test)) throw Error('Invalid assignment '+s.id);
    for (const f of [...s.files,s.test]) {
      const key=pathKey(f);
      if (owners.has(key)) throw Error('Shared path '+f+' '+owners.get(key)+' '+s.id);
      owners.set(key,s.id);
    }
  }
  return owners;
}

export function checkDelta(id,paths) {
  const owners=checkFleet();
  if (!fleet.some(s=>s.id===id)) throw Error('Unknown seat '+id);
  for (const path of paths) {
    if (owners.get(pathKey(path))!==id) throw Error('Outside '+id+' '+path);
  }
}

// A snapshot only. The controller polls; no network, prompts, process termination or automatic retries.
export function pulse(row,now,timeoutMs) {
  if (!row) return 'missing';
  if (!['working','blocked','review','accepted'].includes(row.state) ||
      !Number.isSafeInteger(row.progressAtMs) || row.progressAtMs>now ||
      typeof row.evidence!=='string' || !row.evidence.trim()) return 'invalid';
  if (row.state==='working' && now-row.progressAtMs>=timeoutMs) return 'stale';
  return row.state;
}

function main() {
  const flag={type:'boolean'},str={type:'string'};
  const {values:v}=parseArgs({options:{json:flag,preflight:flag,seat:str,pulses:str,minutes:str,include:str}});
  const owners=checkFleet();
  if (v.preflight) for (const s of fleet) for (const f of [...s.files,s.test])
    if (existsSync(f)) throw Error('Already exists, review ownership '+f);
  if (v.seat) {
    const paths=execFileSync('git',['--no-optional-locks','status','--porcelain=v1','--no-renames',
      '--untracked-files=all','-z'],{encoding:'utf8'}).split('\0').filter(Boolean).map(line=>line.slice(3));
    checkDelta(v.seat,paths);
  }
  if (v.pulses) {
    const minutes=Number(v.minutes??20);
    if (!(minutes>0 && Number.isFinite(minutes))) throw Error('Invalid timeout');
    const now=Date.now(), rows=[];
    for (const id of [...fleet.map(s=>s.id),...(v.include?.split(',')??[])]) {
      if (!/^[A-Za-z0-9_-]+$/.test(id)) throw Error('Invalid stream id');
      let row, status;
      try {
        const f=resolve(v.pulses,id+'.json');
        row=existsSync(f)?JSON.parse(readFileSync(f,'utf8')):null;
        status=pulse(row,now,minutes*60000);
      } catch { status='invalid'; }
      rows.push({id,status,evidence:row?.evidence});
      if (['stale','blocked','missing','invalid'].includes(status)) process.exitCode=2;
    }
    console.log(JSON.stringify(rows));
  } else console.log(v.json?JSON.stringify(fleet):'PASS '+fleet.length+' seats, '+owners.size+' exclusive paths');
}
if (resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)) main();
