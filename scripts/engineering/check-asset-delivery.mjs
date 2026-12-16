#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkWorldReview } from './check-world-review.mjs';
import { collectIntake } from './lib/intake-catalog.mjs';
import { inspectArchitecture } from './check-architecture.mjs';
import { inventory } from './lib/intake-report.mjs';
import { shipment,deliveryPlan } from './lib/delivery-plan.mjs';

const str={type:'string'},flag={type:'boolean'};
const {values:v}=parseArgs({options:{plan:str,manifest:str,evidence:str,prepare:flag,match:flag}});
if (!v.plan || !v.manifest || (!v.evidence && !v.match) || (v.match && v.prepare))
  throw Error('Expected --plan FILE --manifest FILE (--match | --evidence DIR [--prepare])');
const read=file=>JSON.parse(readFileSync(file,'utf8'));
const plan=read(v.plan), manifest=read(v.manifest);
const ids=shipment(plan,manifest).map(e=>e.id);
if (v.match) {
  console.log(JSON.stringify({matched:ids.length,waves:manifest.waves.length,remaining:plan.waves.length-manifest.waves.length}));
} else {
  const jobs=read('docs/review_annotations/batch_20261216_03_review.json').items;
  const report=inventory(await collectIntake({ids,jobs,inspectBuilding:inspectArchitecture}),jobs);
  const {queue,packets,blockers}=deliveryPlan(plan,manifest,report,jobs);
  if (v.prepare) {
    const dir=join(v.evidence,'built');
    mkdirSync(dir,{recursive:true});
    for (const {id,packet} of packets) writeFileSync(join(dir,id+'.json'),packet);
    writeFileSync(join(v.evidence,'inspection.json'),JSON.stringify({queue,blockers,assets:report.assets},null,2)+'\n');
    console.log(JSON.stringify({prepared:ids.length,approved:false,blockers}));
    if (blockers.length) process.exitCode=1;
  } else {
    const review=checkWorldReview({queue,evidence:v.evidence,strict:true});
    const ok=!blockers.length && review.ok;
    console.log(JSON.stringify({ok,blockers,review}));
    if (!ok) process.exitCode=1;
  }
}
