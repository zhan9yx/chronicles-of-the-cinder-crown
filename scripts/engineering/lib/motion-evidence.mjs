import { actionKey } from '../../../src/core/creature_motion/CreatureActions.js';

function driverName(value) {
  if (value==='DNA') return 'dna';
  if (!['legacy','dna','clone'].includes(value)) throw TypeError('Invalid motion driver');
  return value;
}
const key=(clip,lod,driver)=>JSON.stringify([clip,lod,driver]);
function named(clip,special) {
  if (typeof clip!=='string' || !clip) throw TypeError('Expected an action name');
  return actionKey(clip,special);
}

/** Collect only applicable paths. A duplicate alias can never satisfy a
 * missing LOD, another driver, or hide a failure in the same cell. */
export function reviewMotion({reports,required,drivers,special}) {
  if (![reports,required,drivers].every(Array.isArray)) throw TypeError('Expected motion evidence lists');
  const expected=new Map(), findings=[], coverage=[];
  const fifth=new Set(reports.map(r=>r.special).filter(Boolean));
  if (fifth.size>1 || (special && fifth.size && !fifth.has(special))) throw TypeError('Inconsistent special slot');
  special??=fifth.values().next().value;
  const paths=new Set(drivers.map(driverName));
  for (const item of required) {
    const clip=named(typeof item==='string'?item:item.clip,special);
    for(const value of item.drivers??paths) {
      const driver=driverName(value);
      if (!paths.has(driver)) throw RangeError('Required driver unavailable');
      for (const lod of [0,1]) expected.set(key(clip,lod,driver),{clip,lod,driver,rows:[]});
    }
  }
  for(const report of reports) {
    const {lod,status}=report;
    const clip=named(report.clip,special), driver=driverName(report.driver);
    if (![0,1].includes(lod) || !['passed','failed','unverified'].includes(status))
      throw TypeError('Invalid motion evidence');
    expected.get(key(clip,lod,driver))?.rows.push(report);
  }
  let failed=false,missing=!expected.size;
  if (missing) findings.push({code:'missing_requirements',subjectId:'motion',at:null,measured:{}});
  for(const {clip,lod,driver,rows} of expected.values()) {
    const subjectId=driver+'/'+clip;
    const complete=rows.some(r=>r.status==='passed' && Number.isSafeInteger(r.frameCount) &&
      r.frameCount>1 && Number.isFinite(r.durationS) && r.durationS>0);
    let status='passed';
    if (rows.some(r=>r.status==='failed')) {
      failed=true;
      status='failed';
      findings.push({code:'failed_motion',subjectId,at:null,measured:{lod}});
    } else if (!complete || clip==='special') {
      missing=true;
      status='unverified';
      findings.push({code:rows.length?'incomplete_motion':'missing_motion',subjectId,at:null,measured:{lod}});
    }
    coverage.push({clip,lod,driver,status});
  }
  return {status:failed?'failed':missing?'unverified':'passed',findings,coverage};
}
