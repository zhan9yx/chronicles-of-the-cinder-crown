import { DEFAULT_CAPSULE_CONFIG } from '../../physics/KinematicCapsule.js';
import { complexCell } from '../architecture/ComplexPlan.js';

const point=p=>Array.isArray(p) && p.length===3 && Array.from(p).every(Number.isFinite);
const overlap=(a,b)=>a.minM.every((v,i)=>v<b.maxM[i] && a.maxM[i]>b.minM[i]);
const {radius,height,maxStepUp}=DEFAULT_CAPSULE_CONFIG;

// Exact quarter turns about +Y. A turn of one sends local +Z to world +X.
export function sitePoint({at,turn},[x,y,z]) {
  const [u,v]=[[x,z],[z,-x],[-x,-z],[-z,x]][turn];
  return [at[0]+u,at[1]+y,at[2]+v];
}

function worldBounds(transform,a,b) {
  const lo=sitePoint(transform,a),hi=sitePoint(transform,b);
  return {minM:lo.map((v,i)=>Math.min(v,hi[i])),maxM:lo.map((v,i)=>Math.max(v,hi[i]))};
}

// In the planning phase a street has an address and a facing, but no
// measured door centre yet. Survey its entire threshold and approach strip.
function approaches(plan,transform) {
  return plan.streets.map(({group,index,port})=>{
    const cell=complexCell(plan,group,index,{siteId:'survey',seed:0});
    const turn=plan.groups.find(g=>g.id===group).turn;
    const depth=cell.sizeM[turn%2?0:2]/2,half=cell.sizeM[turn%2?2:0]/2;
    const local={at:cell.position,turn};
    const a=sitePoint(local,[-half,0,depth]),b=sitePoint(local,[half,height,depth+2*radius]);
    return {id:JSON.stringify([group,index,port]),...worldBounds(transform,a,b)};
  });
}

// A per-group grid includes the centre and perimeter with <=1 m spacing.
// Keep a single witness per issue per region, even on flooded sites. A finite
// probe budget must never turn an unsurveyed tail into an approval.
export function surveyComplexSite({plan,transform,sample,protectedAreas=[]}) {
  if (!point(transform?.at) || ![0,1,2,3].includes(transform.turn) ||
      (sample!==undefined && typeof sample!=='function') || !Array.isArray(protectedAreas))
    throw TypeError('Invalid site survey');
  for (const area of protectedAreas) {
    if (!point(area?.minM) || !point(area.maxM) || area.minM.some((v,i)=>v>=area.maxM[i]))
      throw TypeError('Invalid protected area');
  }
  const findings=[],regions=[];
  let samples=0,failed=false,unknown=false;
  function inspect({id,minM,maxM},kind) {
    const seen=new Set(),region={id,kind,minM,maxM,samples:0};
    regions.push(region);
    function report(code,at,measured={},missing=false) {
      if (missing) unknown=true;
      else failed=true;
      if (seen.has(code)) return;
      seen.add(code);
      findings.push({code,subjectId:id,at,measured});
    }
    for (const area of protectedAreas) if (overlap({minM,maxM},area))
      report('protected_area',minM.map((v,i)=>Math.max(v,area.minM[i])));
    if (kind==='upper') return;
    if (!sample) return report('missing_terrain',minM,{},true);
    const [x0,y,z0]=minM,dx=maxM[0]-x0,dz=maxM[2]-z0;
    const nx=2*Math.ceil(dx/2),nz=2*Math.ceil(dz/2);
    if (!nx || !nz || samples+(nx+1)*(nz+1)>1000000)
      return report('survey_incomplete',minM,{},true);
    for (let i=0;i<=nx;i++) for (let j=0;j<=nz;j++) {
      const x=x0+i*dx/nx,z=z0+j*dz/nz;
      const ground=sample(x,z);
      samples++;
      region.samples++;
      if (!Number.isFinite(ground?.heightM) ||
          !(ground.waterY===null || Number.isFinite(ground.waterY)) ||
          typeof ground.material!=='string' || !ground.material.trim()) {
        report('missing_terrain',[x,y,z],{},true);
        continue;
      }
      const {heightM,waterY}=ground;
      if (waterY!==null && waterY>heightM)
        report('flooded',[x,y,z],{heightM,waterY});
      if (Math.abs(heightM-y)>maxStepUp+1e-9)
        report(heightM>y?'buried':'unsupported',[x,y,z],{heightM,offsetM:heightM-y});
    }
  }
  for (const g of plan.groups)
    inspect({id:g.id,...worldBounds(transform,g.atM,g.maxM)},g.atM[1]===plan.minM[1]?'foundation':'upper');
  for (const road of approaches(plan,transform)) inspect(road,'street');
  return {status:failed?'failed':unknown?'unverified':'passed',findings,samples,regions};
}
