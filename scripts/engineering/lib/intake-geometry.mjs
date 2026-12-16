import { DEFAULT_CAPSULE_CONFIG } from '../../../src/physics/KinematicCapsule.js';
import { buildingGrid } from '../../../src/world/architecture/BuildingSurvey.js';
import { walkSurface } from '../../../src/world/architecture/WalkSurface.js';
import { pruneGround } from './v3-mesh.mjs';

const {radius, height, maxStepUp} = DEFAULT_CAPSULE_CONFIG;
const round = n => +n.toFixed(5);

// Legacy door data mix authoring cell indices and final local metres. Never
// apply the centred grid transform to an already converted point.
function openings(grid, meta, witnesses) {
  const {origin,cellM} = grid;
  const doors = [];
  const extra=[];
  for (const d of meta?.doors ?? []) {
    const b=d.boundsVoxels;
    if (!b || !['front','rear'].includes(d.face) || !d.clearWidthMeters) continue;
    extra.push({id:d.id,cellX:(b.x0+b.x1)/2,cellY:b.y0,cellZ:(b.z0+b.z1)/2,
      widthCells:d.clearWidthMeters/cellM,depthM:(b.z1-b.z0+1)*cellM});
  }
  for (const [i,d] of [meta?.door,...extra,...witnesses].entries()) {
    if (!d) continue;
    const axis = d.axis ?? 'z';
    if (!['x','z'].includes(axis)) continue;
    const cells = [d.cellX,d.cellY,d.cellZ];
    const plan=meta?.plan;
    if (plan && d.y===plan.grade && d.z===(plan.d ?? plan.plan?.[3]) && d.x>=0)
      cells.splice(0,3,d.x,d.y,d.z);
    const authored = cells.every(Number.isFinite);
    const at = authored ? cells.map((n,k)=>round(origin[k]+(n+(k===1?0:.5))*cellM)) : [d.x,d.y,d.z];
    const width = authored && d.widthCells ? d.widthCells*cellM : d.widthMeters;
    if (!at.every(Number.isFinite) || !(Number.isFinite(width) && width>0)) continue;
    doors.push({id:d.id ?? 'primary_'+i,at,width,axis,depth:d.depthM ?? 2*cellM});
  }
  return doors;
}

export function doorChecks(grid, doors, glass) {
  const findings = [];
  for (const {id,at,width,axis,depth} of doors) {
    const z = axis==='z', u=z?0:2, v=z?2:0;
    // Intersect an upright sheet segment with the passage in plan view.
    for (const [index,p] of glass.entries()) {
      if (!p) continue;
      const [rx,ry,rz]=p.rotation ?? [0,0,0];
      if (Math.abs(rx)>1e-5 || Math.abs(rz)>1e-5) continue;
      const [w,h]=p.size, y=p.position[1]-at[1];
      if (y-h/2>=height || y+h/2<=0) continue;
      const dir=[Math.cos(ry),0,-Math.sin(ry)];
      let lo=-w/2, hi=w/2;
      for (const [k,half] of [[u,width/2],[v,depth/2]]) {
        const delta=at[k]-p.position[k];
        if (Math.abs(dir[k])<1e-7) {
          if (Math.abs(delta)>half) hi=-Infinity;
          continue;
        }
        const a=(delta-half)/dir[k], b=(delta+half)/dir[k];
        lo=Math.max(lo,Math.min(a,b));
        hi=Math.min(hi,Math.max(a,b));
      }
      if (hi-lo>1e-4) findings.push({code:'glass_in_passage',id,index,at,overlapM:round(hi-lo)});
    }
    if (!grid) continue;
    const {cellM:s,origin,solid,dimX,dimY,dimZ}=grid;
    const start=at.map((val,k)=>Math.floor((val-origin[k])/s));
    let clear=0, best=0, known=true;
    const first=Math.ceil((at[u]-width/2-origin[u])/s-.5);
    const last=Math.floor((at[u]+width/2-origin[u])/s-.5);
    for (let i=first;i<=last;i++) {
      const cell=[...start];
      cell[u]=i;
      let blocked=false;
      for (let j=Math.ceil(maxStepUp/s);j<Math.ceil(height/s);j++) {
        cell[1]=start[1]+j;
        if (cell.some((a,k)=>a<0 || a>=[dimX,dimY,dimZ][k])) { known=false; break; }
        if (solid(...cell)) { blocked=true; break; }
      }
      best=Math.max(best,clear=blocked?0:clear+1);
    }
    if (!known || best*s<radius*2) findings.push({code:known?'portal_obstructed':'portal_outside_grid',
      id,at,clearM:known?round(best*s):null});
  }
  return findings;
}

// A negative screen only. If no connected component can span the authored
// floor heights, no street route can. A positive result proves neither the
// location of the stairs nor safe entry to a particular room or balcony.
export function disconnectedLevels(surface, levels) {
  const hits = new Uint8Array(levels.length);
  const seen=new Uint8Array(surface.size), queue=new Int32Array(surface.size);
  let max=0;
  for (let i=0;i<surface.size;i++) {
    if (seen[i]) continue;
    hits.fill(0);
    queue[0]=i;
    seen[i]=1;
    let end=1;
    for (let a=0;a<end;a++) {
      const node=queue[a], y=surface.origin[1]+surface.level(node)*surface.cellM;
      for (let k=0;k<levels.length;k++) if (Math.abs(y-levels[k])<=maxStepUp) hits[k]=1;
      for (let d=0;d<4;d++) {
        const next=surface.neighbor(node,d);
        if (next>=0 && !seen[next]) {seen[next]=1; queue[end++]=next;}
      }
    }
    max=Math.max(max,hits.reduce((a,b)=>a+b,0));
    if (max===levels.length) return [];
  }
  return [{code:'levels_disconnected',levels,maxConnected:max}];
}

export function geometrySnapshot(raw,handle,entry,witnesses=[]) {
  const meta=handle.interiorMeta ?? entry.interiorMeta;
  const grid=buildingGrid(raw,handle);
  if (!grid) return {doors:[],findings:[{code:'unverified_grid'}]};
  const native=grid.cellM===raw.voxelSizeMeters;
  const authorGrid=native ? grid : buildingGrid(raw,{...handle,stats:{voxelSizeMeters:raw.voxelSizeMeters}});
  const doors=authorGrid ? openings(authorGrid,meta,witnesses) : [];
  const findings=doorChecks(grid,doors,[]);
  const rooms=handle.shellSpec?.rooms ?? meta?.shellSpec?.rooms ?? meta?.rooms ?? [];
  const levels=[...new Set(rooms.map(r=>r.floorY ?? (r.floorYMeters+grid.origin[1])).filter(Number.isFinite))].sort((a,b)=>a-b);
  if (levels.length>=2) {
    const s=walkSurface(grid,{radiusM:radius,heightM:height,maxStepM:maxStepUp});
    findings.push(...(s.findings ?? disconnectedLevels(s,levels)));
  }
  const {pruned}=pruneGround({...raw,cells:raw.cells.slice()});
  if (pruned) findings.push({code:'detached_cells',cells:pruned});
  return {doors,levels,findings};
}
