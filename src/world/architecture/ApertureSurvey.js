import { Box3, Euler, Triangle, Vector3 } from 'three';
import { featureSpec } from '../../core/asset_runtime/KineticAndWaterDriver.js';
import { inspectSurfaceSpec } from '../../core/asset_runtime/SurfaceSpec.js';

const epsilon=1e-6;
const yAxis=new Vector3(0,1,0);

function corners({position,size,rotation}) {
  const angles=new Euler(...rotation), centre=new Vector3(...position);
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
    new Vector3(u*size[0]/2,v*size[1]/2,0).applyEuler(angles).add(centre));
}

// Work in the opening's frame. Testing just a centre or an unsigned yaw
// misses off-centre and sloped sheets extending across the edge of a door.
function intersects({at,yaw,sizeM},points) {
  const [w,h,d]=sizeM;
  const box=new Box3(new Vector3(-w/2,0,-d/2),new Vector3(w/2,h,d/2)).expandByScalar(-epsilon);
  const base=new Vector3(...at);
  const [a,b,c,e]=points.map(p=>p.clone().sub(base).applyAxisAngle(yAxis,-yaw));
  return box.intersectsTriangle(new Triangle(a,b,c)) || box.intersectsTriangle(new Triangle(a,c,e));
}

function aligned(expected,points) {
  return expected.every(p=>points.some(q=>q.distanceTo(p)<epsilon));
}

// Probe complete rays through the measured wall, allowing intermediate bars
// and muntins. The active LOD's voxel vote, never a pane, supplies solidity.
function openingRays(grid,{at,yaw,sizeM}) {
  const {cellM,origin,dimX,dimY,dimZ}=grid;
  const [w,h,d]=sizeM.map(m=>Math.max(1,Math.round(m/cellM)));
  if (w>dimX+dimZ || h>dimY || d>dimX+dimZ) return null;
  const cos=Math.cos(yaw),sin=Math.sin(yaw);
  let clear=0;
  for (let i=0;i<w;i++) for (let j=0;j<h;j++) {
    const u=(i+.5-w/2)*cellM;
    const y=Math.floor((at[1]-origin[1])/cellM+j+.5);
    let solid=false;
    for (let k=0;k<d;k++) {
      const t=(k+.5-d/2)*cellM;
      const x=Math.floor((at[0]-origin[0]+cos*u+sin*t)/cellM);
      const z=Math.floor((at[2]-origin[2]-sin*u+cos*t)/cellM);
      if (x<0 || y<0 || z<0 || x>=dimX || y>=dimY || z>=dimZ) return null;
      solid ||= grid.solid(x,y,z);
    }
    if (!solid) clear++;
  }
  return {clear,total:w*h};
}

/** Check the same emitted sheets the runtime will mount. A sloping roof can
 * reserve individual skylights even on an otherwise fixed shell. */
export function surveyApertures(entry,handle,grid,layout) {
  const parts=(layout?.slots ?? []).filter(p=>p.kind==='door' || p.kind==='window');
  const skylights=entry.architecture?.skylights ?? [];
  if (!Array.isArray(skylights)) throw TypeError('Invalid skylight list');
  if (!parts.length && !skylights.length) return null;
  const findings=[],rays=[];
  const report=(code,subjectId,measured)=>findings.push({code,subjectId,measured});
  const {glassPanes}=featureSpec(handle,entry);
  const decoded=inspectSurfaceSpec({glassPanes});
  for (const f of decoded.findings) if (f.severity==='error')
    report('invalid_glass',entry.id,{index:f.index,reason:f.code});
  const panes=decoded.normalized.glassPanes.map(p=>p && corners(p));
  const required=new Map();
  for (const {id,opening,infill,kind} of parts) {
    if (kind==='door' || (infill && infill!=='glass')) {
      for (const [index,pane] of panes.entries()) if (pane && intersects(opening,pane))
        report(kind==='door'?'glass_in_passage':'unexpected_glass',id,{index});
    }
    if (infill==='glass') {
      const {at:[x,y,z],sizeM:[w,h],yaw}=opening;
      required.set(id,corners({position:[x,y+h/2,z],size:[w,h],rotation:[0,yaw,0]}));
    }
    if ((kind==='door' || infill) && grid) {
      const sample=openingRays(grid,opening);
      if (!sample) {
        report('opening_outside_grid',id,{at:opening.at});
        continue;
      }
      rays.push({id,...sample});
      if (kind==='door') {
        if (sample.clear!==sample.total) report('door_not_cut',id,sample);
      } else if (!sample.clear && infill!=='shutter') report('window_sealed',id,sample);
      else if (sample.clear===sample.total && !['open','glass'].includes(infill))
        report('missing_infill',id,sample);
    }
  }
  const roof=inspectSurfaceSpec({glassPanes:skylights});
  for (const sheet of roof.normalized.glassPanes) {
    if (!sheet || typeof sheet.id!=='string' || !sheet.id.trim() || required.has(sheet.id))
      throw TypeError('Invalid or duplicate skylight');
    required.set(sheet.id,corners(sheet));
  }
  for (const [id,expected] of required) {
    const indices=[];
    for (const [i,p] of decoded.normalized.glassPanes.entries()) if (p?.id===id) indices.push(i);
    if (indices.length!==1) report('glazing_count',id,{count:indices.length});
    else if (!aligned(expected,panes[indices[0]]) || decoded.normalized.glassPanes[indices[0]].opacity===0)
      report('glazing_fit',id,{index:indices[0]});
  }
  return {status:findings.length?'failed':'passed',findings,rays};
}
