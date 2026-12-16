import { surveyLegacyWater } from './LegacyWaterSurvey.js';
import { readWaterLayout } from './WaterLayout.js';

// Greedy quads are already in the final, recentered LOD coordinates. Index only
// horizontal faces within the fixture, never keep a building's voxel grid alive.
function occupancy(handle, features) {
  const {bounds,stats,object3D}=handle??{};
  const cellM=stats?.voxelSizeMeters;
  if (!bounds || !(cellM>0) || !object3D?.buffers?.length) return {};
  const {min,max}=bounds;
  const width=Math.round((max.x-min.x)/cellM), depth=Math.round((max.z-min.z)/cellM);
  const ix=x=>x/cellM+width/2, iz=z=>z/cellM+depth/2;
  const columns=new Map();
  const boxes=features.map(({position:[x,,z],size})=>{
    const half=Math.ceil(Math.hypot(...size)/cellM/2)+5;
    return [Math.floor(ix(x))-half,Math.ceil(ix(x))+half,Math.floor(iz(z))-half,Math.ceil(iz(z))+half];
  });
  const loX=Math.min(...boxes.map(b=>b[0])), hiX=Math.max(...boxes.map(b=>b[1]));
  const loZ=Math.min(...boxes.map(b=>b[2])), hiZ=Math.max(...boxes.map(b=>b[3]));
  for (const {positions:p,normals:n} of object3D.buffers) {
    if (!n || !p || p.length%12) return {};
    for (let i=0;i<p.length;i+=12) {
      if (Math.abs(n[i+1])!==1) continue;
      const x0=Math.max(loX,Math.round(ix(p[i]))),x1=Math.min(hiX,Math.round(ix(p[i+6])));
      const z0=Math.max(loZ,Math.round(iz(p[i+2]))),z1=Math.min(hiZ,Math.round(iz(p[i+8])));
      const face={y:p[i+1],top:n[i+1]>0};
      for (let z=z0;z<z1;z++) for (let x=x0;x<x1;x++) {
        const key=z*width+x;
        if (!columns.has(key)) columns.set(key,[]);
        columns.get(key).push(face);
      }
    }
  }
  for (const faces of columns.values()) faces.sort((a,b)=>a.y-b.y);
  function column(x,z) {
    const i=Math.floor(ix(x)),j=Math.floor(iz(z));
    if (i<0 || j<0 || i>=width || j>=depth || i<loX || i>=hiX || j<loZ || j>=hiZ) return null;
    return columns.get(j*width+i)??[];
  }
  return {cellM,column,sampleSolid([x,y,z]) {
    const faces=column(x,z);
    if (!faces || y<min.y || y>=max.y) return null;
    return faces.find(face=>face.y>y)?.top??false;
  }};
}

function poolOf(candidate,feature,tiered) {
  const {levelY:y,samples=[]}=candidate;
  const bottomY=samples[0]?.topY??y-.14;
  const lip=samples.filter(s=>s.topY>bottomY+.01 && s.topY>y).sort((a,b)=>a.topY-b.topY)[0];
  const rimY=lip?.topY??y+.1;
  const height=rimY-bottomY;
  if (!(height>.005)) throw RangeError('No freeboard in legacy fixture');
  const waveM=Math.min(height*.16,feature.amplitude??.017);
  const levelY=Math.max(bottomY+height*.32,Math.min(rimY-height*.22,y));
  let outlineXZ=candidate.outlineXZ;
  if (tiered) {
    // Clip only the corners of a tiered octagonal fountain. Preserve authored yaw.
    const point=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
    outlineXZ=outlineXZ.flatMap((a,i,ring)=>[.293,.707].map(t=>point(a,ring[(i+1)%4],t)));
  }
  return {id:candidate.subjectId,outlineXZ,bottomY,levelY,rimY,waveM};
}

// Find the lip's real OUTER edge, including asymmetric coarse cells. A cascade
// starts at the lip, not inside the brass wall or above the lower pool.
function lipEdge(probe,pool,center,dx,dz) {
  if (!probe.sampleSolid) return null;
  const y=pool.rimY-.002;
  const hit=d=>probe.sampleSolid([center[0]+dx*d,y,center[2]+dz*d]);
  const limit=Math.max(...pool.outlineXZ.map(([x,z])=>Math.hypot(x-center[0],z-center[2])))+3*probe.cellM;
  let edge;
  for (let d=0;d<=limit;d+=probe.cellM/4) if (hit(d)) edge=d;
  if (edge==null || hit(edge+probe.cellM/4)!==false) return null;
  let high=edge+probe.cellM/4;
  for (let i=0;i<16;i++) {
    const mid=(edge+high)/2;
    if (hit(mid)) edge=mid;
    else high=mid;
  }
  return high;
}

// Legacy candidates retain their failed/unverified survey. These corrections
// are a display adaptation, never author approval or a second rendering path.
export function resolveFixtureWater(handle,features) {
  if (features.waterLayout) {
    const layout=features.waterLayout;
    return {layout:layout.flows?.some(f=>f.target)?layout:readWaterLayout(layout)};
  }
  const legacy=features.waterFeatures;
  if (!legacy?.length) return null;
  const probe=occupancy(handle,legacy);
  const survey=surveyLegacyWater(legacy,probe);
  const rows=survey.candidates.map((c,i)=>({c,p:legacy[i]}));
  const tiers=rows.filter(r=>r.c.kind==='surface').sort((a,b)=>a.c.levelY-b.c.levelY);
  if (!tiers.length || survey.findings.some(f=>f.code==='surface_tilted')) return {survey};
  // Separate stream pools are not tiers of one octagonal fountain.
  const tiered=tiers.length>1 && rows.some(r=>r.c.kind==='cascade') &&
    tiers.every(({p})=>Math.hypot(p.position[0]-tiers[0].p.position[0],
      p.position[2]-tiers[0].p.position[2])<1e-5);
  const pools=tiers.map(({c,p})=>poolOf(c,p,tiered));
  const flows=[];
  for (const {c,p} of rows) {
    if (c.kind==='surface') continue;
    const i=pools.findIndex(pool=>pool.id===c.receiver);
    if (i<0) continue;
    const pool=pools[i], [x,,z]=c.lower;
    const flow={id:c.subjectId,receiver:pool.id,widthM:c.widthM,landingXZ:[x,z]};
    if (c.kind==='jet') {
      const top=probe.column?.(x,z)?.filter(f=>f.top && f.y<c.upper[1]).at(-1)?.y;
      const nozzleY=top??c.lower[1];
      // A descending tap requires explicit pour data. Never infer direction
      // from a file name or mount a rising stream through a solid pedestal.
      if (!tiered && (!top || top<pool.levelY)) continue;
      const diameter=Math.min(...tiers[i].p.size);
      const offset=Math.max(0,Math.min(diameter*.365,(diameter-c.widthM)/2-.001));
      if (nozzleY>pool.levelY && nozzleY<c.upper[1]) flows.push({...flow,kind:'jet',
        source:[x,nozzleY,z],landingXZ:[x+offset,z],apexY:c.upper[1]});
    } else {
      const angle=p.rotation?.[1]??0;
      const spanXZ=[Math.cos(angle),-Math.sin(angle)||0];
      const dx=-spanXZ[1],dz=spanXZ[0];
      const center=tiered && tiers[i+1]?.p.position;
      const edge=center && lipEdge(probe,pools[i+1],center,dx,dz);
      let source=c.upper;
      if (edge) {
        source=[center[0]+dx*edge,pools[i+1].rimY,center[2]+dz*edge];
        const radius=Math.min(...tiers[i].p.size)/2;
        const d=Math.min(radius-.015,edge+.095);
        flow.landingXZ=[center[0]+dx*d,center[2]+dz*d];
      }
      flows.push({...flow,source,kind:'cascade',spanXZ});
    }
  }
  // Suppress just the unresolved legacy stream, never the whole asset or
  // other valid flows. Retain a strict finding for the author. An explicit
  // v2 declaration above always goes through the full layout validator.
  const valid=flows.filter(flow=>{
    try {readWaterLayout({version:2,pools,flows:[flow]});return true;}
    catch (error) {
      if (!['Water layout: landing outside pool','Water layout: fall direction'].includes(error.message)) throw error;
      survey.status='failed';
      survey.findings.push({code:'legacy_flow_rejected',subjectId:flow.id,measured:{reason:error.message}});
      return false;
    }
  });
  return {layout:readWaterLayout({version:2,pools,flows:valid}),survey,tint:tiers[0].p.tint};
}
