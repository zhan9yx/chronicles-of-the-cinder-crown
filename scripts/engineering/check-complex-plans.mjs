#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readComplexPlan, complexCell } from '../../src/world/architecture/ComplexPlan.js';
import { PrototypeLibrary, reviewComplexCompatibility } from '../../src/world/complex/PrototypeLibrary.js';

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

async function inspectPlanPrototypes(rows) {
  const structural=inspectPlans(rows);
  const plans=rows.map(readComplexPlan);
  const library=new PrototypeLibrary();
  try {
    await library.load();
    const inventory=library.inspectPlans(plans);
    const items=inventory.plans.map((report,i)=>{
      const plan=plans[i];
      const compatibility=reviewComplexCompatibility({
        mode:'create',
        plan,
        world:{generatorVersion:1},
        prototypeLibrary:library,
      });
      return {
        ...structural[i],
        planDigest:report.planDigest,
        requiredModules:report.requiredModules,
        matchedModules:report.matchedModules,
        missingModules:report.missingModules,
        mismatchedModules:report.mismatchedModules,
        duplicateModules:report.duplicateModules,
        builtModules:report.builtModules,
        metadataStatus:report.metadataStatus,
        status:report.status,
        geometry:report.geometry,
        grid:report.grid,
        entries:report.modules,
        findings:report.findings,
        compatibility:{
          ok:compatibility.ok,
          reason:compatibility.reason ?? null,
          enabled:compatibility.enabled,
          disabled:compatibility.disabled,
          gaps:compatibility.gaps,
        },
      };
    });
    return {
      mode:'read_only_inventory',
      totalEntries:inventory.totalEntries,
      builtCount:library.builtCount,
      invalidEntries:inventory.invalidEntries,
      duplicates:inventory.duplicates,
      orphanEntries:inventory.orphanEntries,
      plans:items,
    };
  } finally {
    library.dispose();
  }
}

if(resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)) {
  const {values}=parseArgs({options:{
    file:{type:'string'},
    prototypes:{type:'boolean',default:false},
    strict:{type:'boolean',default:false},
  }});
  const path=values.file??new URL('../../docs/voxel_v3/complex_studies.json',import.meta.url);
  const rows=JSON.parse(readFileSync(path,'utf8'));
  if (values.prototypes) {
    const out=await inspectPlanPrototypes(rows);
    console.log(JSON.stringify(out,null,2));
    if (values.strict && (out.invalidEntries.length || out.duplicates.length || out.orphanEntries.length ||
        out.plans.some(p=>p.status!=='passed' || !p.compatibility.ok))) {
      process.exitCode=1;
    }
  } else {
    console.log(JSON.stringify(inspectPlans(rows),null,2));
  }
}
