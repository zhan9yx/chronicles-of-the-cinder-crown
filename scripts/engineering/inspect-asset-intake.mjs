#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { collectIntake } from './lib/intake-catalog.mjs';
import { inventory } from './lib/intake-report.mjs';

const flag={type:'boolean'};
const {values:v}=parseArgs({options:{entry:{type:'string',multiple:true},deep:flag,strict:flag,
  output:{type:'string'},progress:flag}});
const jobs=JSON.parse(readFileSync('docs/review_annotations/batch_20261216_03_review.json','utf8')).items;
const raw=await collectIntake({jobs,ids:v.entry,deep:v.deep || v.strict,
  progress:v.progress ? (pack,n)=>console.error(pack,n) : undefined});
const result=inventory(raw,jobs);
if (v.output) {
  writeFileSync(v.output,JSON.stringify(result,null,2)+'\n');
  console.log(result.summary);
} else console.log(JSON.stringify(result));
if (v.strict && (result.blockedIds.length || result.skipped.length || result.unresolved.length)) process.exitCode=1;
