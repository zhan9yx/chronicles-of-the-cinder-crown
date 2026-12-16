import { paint } from '../VoxelV3SurfaceCraft.js';
import { componentFrame } from './ComponentFrame.js';

function whole(v) {
  if (!Number.isSafeInteger(Math.round(v)) || Math.abs(v-Math.round(v))>1e-7)
    throw RangeError('Room parts require grid-aligned faces and quarter turns');
  return Math.round(v);
}

// The authoring canvas can have asymmetric padding. origin is the local
// metre position of its low XYZ corner, not the tight occupied bounds.
function locate(grid,origin,part) {
  const {at,yaw,sizeM}=part.opening ?? part;
  const turns=(whole(yaw/(Math.PI/2))%4+4)%4;
  const cos=Math.round(Math.cos(yaw)), sin=Math.round(Math.sin(yaw));
  const [w,h,d]=sizeM.map(m=>whole(m/grid.voxelSizeMeters));
  if (Math.min(w,h,d)<1) throw RangeError('Empty building part '+part.id);
  const [x,y,z]=at.map((n,i)=>(n-origin[i])/grid.voxelSizeMeters);
  const border=part.opening ? 1 : 0, sill=part.kind==='window' ? 1 : 0;
  const u=(1-w)/2-border, t=(1-d)/2;
  const start=[whole(x+u*cos+t*sin-.5),whole(y)-sill-(part.kind==='floor'?h:0),
    whole(z-u*sin+t*cos-.5)];
  const size=[w+2*border,h+sill+border,d];
  return {part,w,h,d,frame:componentFrame(grid,{origin:start,size,turns})};
}

function trimOpening(grid,{frame:f,part,w,h,d,finish,infill},glassPanes) {
  const window=part.kind==='window', sill=window?1:0;
  const front=d-1, mid=Math.floor(front/2);
  grid.clearBox(...f.cell(1,sill,0),...f.cell(w,sill+h-1,front));
  for (const u of [0,w+1]) f.box(u,0,0,u,h+sill,front,...finish);
  f.box(1,h+sill,0,w,h+sill,front,...finish);
  if (!window) return; // Moving leaf and gate controls belong to the host.
  f.box(1,0,0,w,0,front,...finish);
  if (part.infill==='glass') {
    const {at:[x,y,z],yaw,sizeM:[width,height]}=part.opening;
    glassPanes.push({id:part.id,position:[x,y+height/2,z],rotation:[0,yaw,0],size:[width,height]});
  } else if (part.infill==='shutter') {
    f.box(1,1,mid,w,h,mid,...infill);
    for (const v of [1,h]) f.box(1,v,front,w,v,front,...finish);
  } else if (part.infill==='bars') {
    for (let u=2;u<=w;u+=3) f.box(u,1,mid,u,h,mid,...infill);
  } else if (part.infill==='louver') {
    for (let v=2;v<=h;v+=3) f.box(1,v,mid,w,v,front,...infill);
  }
}

// Refinish existing cells only. This never fills a staircase cut, chimney
// or diagonal reveal. Structural slabs and walls belong to the shell builder.
function refinish(grid,{frame,finish:[color,material],w,h,d}) {
  for (let v=0;v<h;v++) for (let t=0;t<d;t++) for (let u=0;u<w;u++) {
    const p=frame.cell(u,v,t);
    if (grid.get(...p)) grid.set(...p,color(u,v,t),material);
  }
}

function hasSupport(grid,{frame,w,h,d}) {
  for (let v=0;v<h;v++) for (let t=0;t<d;t++) for (let u=0;u<w;u++)
    if (grid.get(...frame.cell(u,v,t))) return true;
  return false;
}

function stampSign({frame:f,finish,w,h,d,rows,ink}) {
  f.box(0,0,0,w-1,h-1,d-1,...finish);
  const left=Math.floor((w-rows[0].length)/2), top=Math.floor((h+rows.length)/2)-1;
  for (const [i,row] of rows.entries()) for (let j=0;j<row.length;j++) if (row[j]==='#')
    f.box(left+j,top-i,d-1,left+j,top-i,d-1,...ink);
}

/** Stamp fixed selections into the building's existing grid before finish().
 * Use ctx.layout.slots or the orthogonal subset. The returned glassPanes
 * join the existing renderer channel. This never builds a second scene. */
export function stampRoomParts(grid,slots,{origin,finishes,motifs={}}) {
  if (!Array.isArray(origin) || origin.length!==3 || !Array.from(origin).every(Number.isFinite))
    throw TypeError('Invalid room grid origin');
  const colors=new Map();
  function lookup(name) {
    if (colors.has(name)) return colors.get(name);
    if (!Object.hasOwn(finishes,name)) throw TypeError('Unknown room finish '+name);
    const {kind,base,materialKey='matte_voxel'}=finishes[name];
    if (!Number.isInteger(base) || base<0 || base>0xffffff ||
        typeof materialKey!=='string' || !materialKey.trim()) throw TypeError('Invalid finish '+name);
    const color=paint(kind,base);
    color(0,0,0);
    colors.set(name,[color,materialKey]);
    return colors.get(name);
  }
  const jobs=[];
  for (const part of slots) {
    if (part.kind==='plan' || part.kind==='stair') continue;
    if (!['door','window','floor','wall','sign','column'].includes(part.kind))
      throw TypeError('Unknown building part '+part.id);
    const job=locate(grid,origin,part);
    job.finish=lookup(part.frame ?? part.material);
    if (['floor','wall'].includes(part.kind) && !hasSupport(grid,job))
      throw RangeError('Missing structural surface '+part.id);
    if (part.kind==='window') {
      job.infill=part.material ? lookup(part.material) : job.finish;
      if ((part.infill==='bars' && job.w<2) || (part.infill==='louver' && job.h<2))
        throw RangeError('Window too small for infill '+part.id);
    }
    if (part.kind==='sign') {
      if (!Object.hasOwn(motifs,part.motif)) throw TypeError('Unknown sign motif '+part.motif);
      const {rows,material}=motifs[part.motif];
      if (!Array.isArray(rows) || !rows.length || rows.length>job.h ||
          !Array.from(rows).every(r=>typeof r==='string' && /^[.#]+$/.test(r) &&
            r.length===rows[0].length && r.length<=job.w) || !rows.some(r=>r.includes('#')))
        throw TypeError('Invalid sign motif '+part.motif);
      job.ink=lookup(material);
      job.rows=rows;
    }
    jobs.push(job);
  }
  if (new Set([...grid.materialKeys,...Array.from(colors.values(),v=>v[1])]).size>254)
    throw RangeError('Room finishes exceed grid material capacity');
  const glassPanes=[];
  for (const job of jobs) if (['floor','wall'].includes(job.part.kind)) refinish(grid,job);
  for (const job of jobs) {
    const {part,frame,w,h,d,finish}=job;
    if (part.opening) trimOpening(grid,job,glassPanes);
    if (part.kind==='sign') stampSign(job);
    if (part.kind==='column') {
      const inset=Math.floor(Math.min(w,d)/4);
      frame.box(inset,0,inset,w-1-inset,h-1,d-1-inset,...finish);
      for (const v of [0,h-1]) frame.box(0,v,0,w-1,v,d-1,...finish);
    }
  }
  return {glassPanes};
}
