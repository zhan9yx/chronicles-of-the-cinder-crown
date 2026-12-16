#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readComplexPlan, complexCell } from '../../src/world/architecture/ComplexPlan.js';

export function inspectPlans(rows) {
  if (!Array.isArray(rows) || !rows.length) throw TypeError('Expected a nonempty plan list');
  const ids=new Set();
  return rows.map(raw=>{
    const p=readComplexPlan(raw);
    if(ids.has(p.id)) throw Error('Duplicate complex '+p.id);
    ids.add(p.id);
    const options={siteId:'survey',seed:1};
    let baseAreaM2=0;
    for(const g of p.groups) {
      if(g.atM[1]===p.minM[1]) baseAreaM2+=(g.maxM[0]-g.atM[0])*(g.maxM[2]-g.atM[2]);
      for(const index of [[0,0,0],g.repeat.map(n=>n-1)]) {
        const cell=complexCell(p,g.id,index,options);
        if(!cell.position.every(Number.isFinite)) throw RangeError('Invalid placement');
      }
    }
    return {id:p.id,revision:p.revision,sizeM:p.sizeM,baseAreaM2,
      modules:p.modules.length,groups:p.groups.length,cells:p.count,streets:p.streets.length,
      structure:'passed',geometry:'unverified',routes:'unverified',frameCost:'unverified'};
  });
}

if(resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)) {
  const {values}=parseArgs({options:{file:{type:'string'}}});
  const path=values.file??new URL('../../docs/voxel_v3/complex_studies.json',import.meta.url);
  console.log(JSON.stringify(inspectPlans(JSON.parse(readFileSync(path,'utf8'))),null,2));
}
