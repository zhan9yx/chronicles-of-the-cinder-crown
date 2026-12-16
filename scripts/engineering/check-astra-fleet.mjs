#!/usr/bin/env node
import { existsSync, readFileSync, lstatSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { execFileSync } from 'node:child_process';
import fleet from '../../docs/engineering/astra_turn10_fleet.json' with {type:'json'};

import second from '../../docs/engineering/astra_turn10b_fleet.json' with {type:'json'};
import third from '../../docs/engineering/astra_turn13_fleet.json' with {type:'json'};

import fourth from '../../docs/engineering/astra_turn15_fleet.json' with {type:'json'};

const pathKey=p=>p.normalize('NFC').toLowerCase();
const worker=/^(?:src\/(?:world\/interaction|ai\/ecology\/families|core\/creature_motion)\/[a-zA-Z0-9]+\.js|scripts\/engineering\/(?:lib\/)?[a-z0-9-]+\.mjs)$/;
const test=/^tests\/[a-z0-9-]+\.test\.js$/;
const extra=/^(?:src\/(?:app\/frame|save\/slices|network\/routes|world\/placement|combat\/effects|domain\/quests\/signals|domain\/inventory\/bindings|core\/geometry|core\/authoring|input\/prompts|core\/asset_runtime\/stream)\/[a-zA-Z0-9]+\.js|scripts\/engineering\/(?:lib\/)?[a-z0-9-]+\.mjs)$/;
const turn13=/^(?:src\/(?:core\/(?:water|geometry)|engine\/(?:shaders|effects)|world\/(?:hearth|botany|wonders|architecture|machinery)|domain\/quests\/(?:storyline|scenes))\/[a-zA-Z0-9]+\.js|scripts\/engineering\/(?:lib\/)?[a-z0-9-]+\.mjs)$/;
const turn15=/^(?:src\/(?:core\/(?:creature_motion|asset_runtime\/complex)|avatar|world\/(?:riding|complex)|domain\/dining)\/[a-zA-Z0-9]+\.js|scripts\/engineering\/(?:lib\/)?[a-z0-9-]+\.mjs)$/;
export function checkFleet(seats=fleet,additional=null,current=null,next=null) {
  const owners=new Map();
  if (seats.length!==10 || (additional!==null && additional.length!==12) ||
      (next!==null && (!current || next.length!==16)) ||
      (current!==null && (!additional || current.length!==18))) throw Error('Invalid fleet size');
  for (const [index,s] of [...seats,...(additional??[]),...(current??[]),...(next??[])].entries()) {
    const pattern=index<10?worker:index<22?extra:index<40?turn13:turn15;
    const id=index<22?'WP-'+String.fromCharCode(65+index):
      index<40?'WP-13'+String.fromCharCode(65+index-22):'WP-15'+String.fromCharCode(65+index-40);
    if (index>=22 && (s.model!=='gpt-6.3-astra' || s.reasoningEffort!=='xhigh' ||
        !Array.isArray(s.exports) || s.exports.length!==2 || new Set(s.exports).size!==2 ||
        !s.exports.every(name=>typeof name==='string' && /^[a-z][a-zA-Z0-9]*$/.test(name))))
      throw Error('Invalid worker contract '+id);
    if (s.id!==id || !s.name || !Array.isArray(s.files) || s.files.length!==2 ||
        !s.files.every(f=>pattern.test(f)) || !test.test(s.test)) throw Error('Invalid assignment '+s.id);
    for (const f of [...s.files,s.test]) {
      const key=pathKey(f);
      if (owners.has(key)) throw Error('Shared path '+f+' '+owners.get(key)+' '+s.id);
      owners.set(key,s.id);
    }
  }
  return owners;
}

export function checkDelta(id,paths,seats=[...fleet,...second,...third,...fourth],complete=false) {
  const s=seats.find(row=>row.id===id);
  if (!s) throw Error('Unknown seat '+id);
  const expected=new Set([...s.files,s.test]);
  for (const path of paths) {
    if (!expected.delete(path)) throw Error('Outside '+id+' '+path);
  }
  if (complete && expected.size) throw Error('Missing changes '+[...expected].join(', '));
}

function preflight(seats) {
  const listed=execFileSync('git',['--no-optional-locks','ls-files','--cached','--others','--exclude-standard','-z'],
    {encoding:'utf8',maxBuffer:16*1024*1024});
  const occupied=new Set(listed.split('\0').map(pathKey));
  for (const s of seats) for (const f of [...s.files,s.test]) {
    const parts=f.split('/');
    for (let i=1;i<parts.length;i++) {
      const dir=parts.slice(0,i).join('/');
      const stat=lstatSync(dir,{throwIfNoEntry:false});
      if (stat && !stat.isDirectory()) throw Error('Invalid parent '+dir);
    }
    if (occupied.has(pathKey(f)) || lstatSync(f,{throwIfNoEntry:false}))
      throw Error('Already exists, review ownership '+f);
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
  const {values:v}=parseArgs({options:{json:flag,preflight:flag,wave:str,seat:str,complete:flag,pulses:str,minutes:str,include:str}});
  const owners=checkFleet(fleet,second,third,fourth);
  const wave=v.wave??'10';
  const waves={'10':fleet,'10b':second,'13':third,'15':fourth,all:[...fleet,...second,...third,...fourth]};
  if (!Object.hasOwn(waves,wave) || (v.complete && !v.seat)) throw Error('Invalid wave or seat');
  const seats=waves[wave];
  if (v.preflight) preflight(seats);
  if (v.seat) {
    const paths=execFileSync('git',['--no-optional-locks','status','--porcelain=v1','--no-renames',
      '--untracked-files=all','-z'],{encoding:'utf8'}).split('\0').filter(Boolean).map(line=>line.slice(3));
    checkDelta(v.seat,paths,seats,v.complete);
    if (v.complete) for (const f of paths) {
      const stat=lstatSync(f);
      if (!stat.isFile() || !stat.size) throw Error('Invalid delivery '+f);
    }
  }
  if (v.pulses) {
    const minutes=Number(v.minutes??20);
    if (!(minutes>0 && Number.isFinite(minutes))) throw Error('Invalid timeout');
    const now=Date.now(), rows=[];
    for (const id of [...seats.map(s=>s.id),...(v.include?.split(',')??[])]) {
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
  } else console.log(v.json?JSON.stringify(seats):'PASS '+seats.length+' seats, '+seats.length*3+
    ' exclusive paths ('+owners.size+' checked across all waves)');
}
if (resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)) main();
