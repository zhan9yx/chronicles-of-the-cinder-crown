import { DEFAULT_CAPSULE_CONFIG } from '../../physics/KinematicCapsule.js';
import { surveyAttachment } from '../../core/geometry/AttachmentSurvey.js';
import { footprint, stanceCell, walkSurface } from './WalkSurface.js';
import { surveyAccess } from './AccessSurvey.js';
import { surveyApertures } from './ApertureSurvey.js';

// VoxelCraftKernel inspects the authoring canvas before meshing. Reproduce the
// mesher's vote at the pitch it actually emitted. A gutter is not a wall, and
// the local origin is the tight mesh pivot, including any shift below grade.
export function buildingGrid(raw, handle) {
  if (!raw) return null;
  const step = (handle?.stats?.voxelSizeMeters ?? raw.voxelSizeMeters) / raw.voxelSizeMeters;
  if (!Number.isSafeInteger(step) || step < 1) return null;
  const g = step === 1 ? raw : raw.downsample?.(step);
  const bounds = handle?.bounds;
  if (!g?.cells || !bounds?.min || !bounds.max) return null;
  const {dimX, dimY, dimZ, cells, voxelSizeMeters:cellM} = g;
  const lo = [dimX,dimY,dimZ], hi = [-1,-1,-1];
  if (!(cellM > 0) || cells.length !== dimX*dimY*dimZ) return null;
  for (let i=0; i<cells.length; i++) if (cells[i]) {
    const x=i%dimX, z=Math.floor(i/dimX)%dimZ, y=Math.floor(i/(dimX*dimZ));
    lo[0]=Math.min(lo[0],x); hi[0]=Math.max(hi[0],x);
    lo[1]=Math.min(lo[1],y); hi[1]=Math.max(hi[1],y);
    lo[2]=Math.min(lo[2],z); hi[2]=Math.max(hi[2],z);
  }
  const axes = ['x','y','z'];
  if (hi[0]<0 || axes.some((axis,i) => !Number.isFinite(bounds.min[axis]) ||
    !Number.isFinite(bounds.max[axis]) ||
    Math.abs(bounds.max[axis]-bounds.min[axis]-(hi[i]-lo[i]+1)*cellM)>.000101)) return null;
  const origin = axes.map((axis,i) => i===1 ? bounds.min.y-lo[i]*cellM :
    (bounds.min[axis]+bounds.max[axis]-(lo[i]+hi[i]+1)*cellM)/2);
  return {dimX,dimY,dimZ,cellM,origin,solid:(x,y,z) => cells[(y*dimZ+z)*dimX+x]!==0};
}

// Occupancy is independent of support. Doors, furniture and additional body
// colliders can close a passage but can never be promoted to a stair tread.
function occupancy({dimX,dimY,dimZ,cellM,origin}, boxes, blocked) {
  if (!boxes.length) return blocked;
  const columns = new Map();
  const dims = [dimX,dimY,dimZ];
  for (const {min,max} of boxes) {
    const from=[], to=[];
    for (const [i,k] of ['x','y','z'].entries()) {
      if (!Number.isFinite(min?.[k]) || !Number.isFinite(max?.[k]) || min[k]>=max[k])
        throw TypeError('Invalid building collision bounds');
      from.push(Math.max(0,Math.floor((min[k]-origin[i])/cellM+1e-8)));
      to.push(Math.min(dims[i],Math.ceil((max[k]-origin[i])/cellM-1e-8)));
    }
    for (let z=from[2];z<to[2];z++) for (let x=from[0];x<to[0];x++) {
      const key=z*dimX+x;
      if (!columns.has(key)) columns.set(key,[]);
      columns.get(key).push(from[1],to[1]);
    }
  }
  return (x,y,z) => {
    const spans=columns.get(z*dimX+x);
    if (spans) for (let i=0;i<spans.length;i+=2) if (y>=spans[i] && y<spans[i+1]) return true;
    return blocked ? blocked(x,y,z) : false;
  };
}

function box({x,z,hx,hz}, y, height) {
  return {min:{x:x-hx,y,z:z-hz},max:{x:x+hx,y:y+height,z:z+hz}};
}

// Keep one bit per source cell only for admitted, furnishable layouts. The
// handle, source colours and callbacks can be released after the build.
const snapshots = new WeakMap();
function snapshot({dimX,dimY,dimZ,cellM,origin,solid}) {
  const bits = new Uint32Array(Math.ceil(dimX*dimY*dimZ/32));
  let i=0;
  for (let y=0;y<dimY;y++) for (let z=0;z<dimZ;z++) for (let x=0;x<dimX;x++,i++)
    if (solid(x,y,z)) bits[i>>>5] |= 1<<(i&31);
  return {dimX,dimY,dimZ,cellM,origin,solid(x,y,z) {
    const k=(y*dimZ+z)*dimX+x;
    return (bits[k>>>5] >>> (k&31)) & 1;
  }};
}

// Early narrow-phase for level furniture approaches. Use the exact grid and
// capsule of the final street survey, without rebuilding its graph per proposal.
export function furnitureStances(layout,blocked) {
  const saved=snapshots.get(layout);
  if (!saved) return null;
  const {grid,profile,boxes}=saved;
  const {cellM,origin,dimX,dimY,dimZ}=grid;
  const disk=footprint(profile.radiusM/cellM,dimX,dimZ);
  const height=Math.ceil(profile.heightM/cellM-1e-9);
  const fixed=occupancy(grid,boxes,blocked);
  return items=>{
    const hit=occupancy(grid,items.map(i=>box(i,i.y+i.base,i.height)),fixed);
    return (p,floorY)=>{
      if (!p || !disk) return false;
      const [x,y,z]=stanceCell(origin,cellM,[p.x,floorY,p.z]);
      if (y<1 || y+height>dimY || x<0 || x>=dimX || z<0 || z>=dimZ || !grid.solid(x,y-1,z)) return false;
      for (const [dx,dz] of disk) {
        const a=x+dx,c=z+dz;
        if (a<0 || a>=dimX || c<0 || c>=dimZ) return false;
        for (let b=y;b<y+height;b++) {
          if (grid.solid(a,b,c)) return false;
          if (hit) {
            const occupied=hit(a,b,c);
            if (occupied!==false && occupied!==0) return false;
          }
        }
      }
      return true;
    };
  };
}

function measure({grid,profile,boxes,spec},items=[],blocked) {
  const occupied = [...boxes,...items.map(item=>box(item,item.y+item.base,item.height))];
  const probe = occupancy(grid,occupied,blocked);
  const targets=[...spec.targets];
  for (const item of items) if (item.interactionType) {
    const access=item.socketIndices?.length ? item.socketIndices.map(i=>item.socketPoints[i]) : [item.access];
    for (const [i,p] of access.entries()) {
      let id=JSON.stringify(['furniture',item.id,i]);
      while (targets.some(t=>t.id===id)) id='_'+id;
      targets.push({id,kind:'furniture',at:[p.x,item.y+item.base,p.z]});
    }
  }
  return surveyAccess(walkSurface(grid,{...profile,blocked:probe}),{...spec,targets});
}

/** Rebuild reachability after placement or a door-state change, in local grid cells. */
export function surveyFurnishedLayout(layout,items,blocked) {
  const saved = snapshots.get(layout);
  if (saved) return measure(saved,items,blocked);
  return {status:'unverified',findings:[{code:'missing_build',subjectId:layout?.variantKey}],routes:[]};
}

export function combinedStatus(reports) {
  if (reports.some(report=>report.status==='failed')) return 'failed';
  return reports.length && reports.every(report=>report.status==='passed') ? 'passed' : 'unverified';
}

/** entry.architecture gives local entrances, independent targets and attachment specs.
 * A handle may supply layout-dependent measurements at the same key. All targets,
 * including those independent of the chosen floor plan, must be accounted for.
 */
export function surveyBuilding(entry,handle,raw,layout,{scale=1,retain=false,blocked}={}) {
  const meta=handle.interiorMeta, building=handle.buildingMeta ?? entry.buildingMeta ?? {};
  const declared=entry.architecture ?? {}, actual=handle.architecture ?? {};
  const entrances=actual.entrances ?? declared.entrances ?? [];
  const attachments=actual.attachments ?? declared.attachments ?? [];
  const rooms=layout?.rooms ?? handle.shellSpec?.rooms ?? meta?.shellSpec?.rooms ?? meta?.shellRooms ?? entry.shellSpec?.rooms;
  const targets=new Map();
  const findings=[];
  const issue = (code,measured={}) => findings.push({code,subjectId:entry.id,measured});
  for (const list of [declared.targets,actual.targets,layout?.targets]) {
    const seen = new Set();
    for (const target of list ?? []) {
      const old=targets.get(target.id);
      if (seen.has(target.id) || (old && (old.kind!==target.kind ||
        !old.at.every((n,i)=>n===target.at[i])))) throw TypeError('Conflicting building targets');
      targets.set(target.id,target);
      seen.add(target.id);
    }
  }
  if (!Number.isFinite(scale) || scale<=0) throw TypeError('Invalid building scale');
  const {radius,height,maxStepUp}=DEFAULT_CAPSULE_CONFIG;
  const profile={radiusM:radius/scale,heightM:height/scale,maxStepM:maxStepUp/scale};
  const {stories,floors}=building;
  if (!stories || !floors?.length) issue('missing_floor_schedule');
  if (!rooms?.length) issue('missing_rooms');
  if (stories && meta?.floors && stories!==meta.floors.length)
    issue('story_count',{declared:stories,built:meta.floors.length});
  if (floors && meta?.floors && floors.length===meta.floors.length) {
    for (const [i,floor] of floors.entries()) {
      const declared=typeof floor==='number'?floor:floor.topY;
      const built=meta.floors[i];
      if (!Number.isFinite(built) || Math.abs(declared-built)>.0001)
        issue('floor_height',{floorId:floor.floorId ?? i,declared,built});
    }
  }
  if (layout && meta?.variantKey!==layout.variantKey) issue('layout_not_built');
  if (!entrances.length) issue('missing_entrances');
  if (!targets.size) issue('missing_targets');
  if (!attachments.length) issue('missing_contact');
  if (!Array.isArray(attachments) || new Set(attachments.map(a=>a.id)).size!==attachments.length)
    throw TypeError('Invalid building attachments');
  for (const required of declared.attachments ?? [])
    if (!attachments.some(a=>a.id===required.id)) issue('missing_attachment',{id:required.id});
  for (const slot of layout?.slots ?? []) if (['sign','column'].includes(slot.kind) &&
    !attachments.some(a=>a.id===slot.id)) issue('missing_attachment',{id:slot.id});
  const grid=buildingGrid(raw,handle);
  if (!grid) issue('missing_grid');
  const apertures=surveyApertures(entry,handle,grid,layout);
  const joints=attachments.map(a=>surveyAttachment(grid,a));
  const spec={entrances,targets:[...targets.values()],rooms,stories,floors,
    connectors:layout?.connectors ?? actual.connectors ?? declared.connectors ?? [],slots:layout?.slots};
  const boxes=[];
  for (const collider of new Set([...(building.colliders ?? []),...(entry.colliders ?? [])])) {
    if (!collider.isTrigger) boxes.push(collider.bounds);
  }
  for (const r of layout?.rooms ?? []) for (const obstacle of [...r.fixed,...r.obstacles])
    boxes.push(box(obstacle,r.floorY,r.ceiling));
  const state={grid,profile,boxes,spec};
  const access=grid && entrances.length && targets.size ? measure(state,[],blocked) :
    {status:'unverified',findings:findings.filter(f=>['missing_entrances','missing_targets','missing_grid'].includes(f.code)),routes:[]};
  const inconsistent=findings.some(f=>['story_count','floor_height','layout_not_built','missing_attachment'].includes(f.code));
  const declaration={status:inconsistent?'failed':findings.length?'unverified':'passed'};
  const reports=[access,...joints];
  if (apertures) reports.push(apertures);
  const status=combinedStatus([declaration,...reports]);
  for (const report of reports) for (const f of report.findings) if (!findings.includes(f)) findings.push(f);
  const result={status,findings,profile,cellM:grid?.cellM ?? null,origin:grid?.origin ?? null,
    stories:stories ?? null,floors:meta?.floors ?? null,access,attachments:joints,...(apertures && {apertures})};
  if (retain && status==='passed') snapshots.set(layout ?? result,{...state,grid:snapshot(grid)});
  return result;
}
