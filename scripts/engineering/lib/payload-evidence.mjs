import { visibleKinds } from '../../../src/world/interaction/AtomicSpec.js';
import { probeEntry } from './atomic-audit.mjs';
import { round } from './v3-evidence.mjs';
import { scanCategory } from './v3-rules.mjs';

// Work in the occupied frame used by the craft mesher. Zero alone means air.
function profile(g) {
  const {dimX:w,dimY:h,dimZ:d,cells}=g, stride=w*d;
  const layers=new Uint32Array(h);
  let left=w,right=-1,back=d,front=-1,bottom=h,top=-1,solid=0;
  for (let i=0;i<cells.length;i++) if (cells[i]) {
    const y=Math.floor(i/stride),x=i%w,z=Math.floor(i/w)%d;
    layers[y]++;
    solid++;
    left=Math.min(left,x);
    right=Math.max(right,x);
    back=Math.min(back,z);
    front=Math.max(front,z);
    bottom=Math.min(bottom,y);
    top=Math.max(top,y);
  }
  return {layers,left,right,back,front,bottom,top,solid};
}

// Prefer the declared bare area, including its vertical datum. Otherwise look
// for the upper faces of broad shelves and omit the rim occupied by uprights.
function regions(shape,meta,p,minY) {
  const {left,right,back,front,bottom,top,layers}=shape;
  const w=right-left+1,d=front-back+1;
  if (meta?.supportRects?.length) {
    if (!Number.isFinite(meta.surfaceTopY)) return [];
    const y=bottom+Math.round((meta.surfaceTopY-minY)/p)-1;
    const cx=(left+right+1)/2,cz=(back+front+1)/2;
    return meta.supportRects.flatMap(r=>{
      if (!r || ![r.x,r.z,r.hx,r.hz].every(Number.isFinite) || r.hx<=0 || r.hz<=0) return [];
      const x0=Math.max(left,Math.floor(cx+(r.x-r.hx)/p+1e-6));
      const x1=Math.min(right,Math.ceil(cx+(r.x+r.hx)/p-1e-6)-1);
      const z0=Math.max(back,Math.floor(cz+(r.z-r.hz)/p+1e-6));
      const z1=Math.min(front,Math.ceil(cz+(r.z+r.hz)/p-1e-6)-1);
      return [{source:'declared',y,x0,x1,z0,z1,end:y+1+Math.ceil(.25/p)}];
    });
  }
  const shelves=[],threshold=Math.max(4,w*d*.2);
  const dx=Math.floor(w*.12),dz=Math.floor(d*.12);
  for (let y=bottom;y<=top;y++) {
    if (layers[y]<threshold || (layers[y+1]??0)>.7*layers[y]) continue;
    // Stop at the underside of the next shelf. A roof above an empty bay is
    // not evidence of stock on the shelf below it.
    let end=y+1;
    while (end<=top && (layers[end]<threshold || layers[end-1]>.7*layers[end])) end++;
    shelves.push({source:'inferred',y,x0:left+dx,x1:right-dx,z0:back+dz,z1:front-dz,
      end:end>top?Infinity:end});
  }
  return shelves;
}

function occupancy(g,region,shape,minY) {
  const {y,x0,x1,z0,z1,end,source}=region,p=g.voxelSizeMeters;
  let supported=0,contact=0,above=0,raised=0;
  for (let z=z0;z<=z1;z++) for (let x=x0;x<=x1;x++) {
    if (!g.get(x,y,z)) continue;
    supported++;
    // Count all occupancy, but only uninterrupted rises from this very
    // support count towards the lead. A stud cannot lend contact to an island.
    let height=0;
    for (let j=y+1;j<end && j<=shape.top;j++) if (g.get(x,j,z)) {
      above++;
      if (j===y+1+height) height++;
    }
    if (height) contact++;
    if (height>=2 && height*p>=.08) raised++;
  }
  return {source,topM:round(minY+(y+1-shape.bottom)*p),xz:[x0,z0,x1,z1],
    supported,contact,above,raised};
}

// Project a named grid into the root bind lattice without moving either part.
// A separate grid alone does not imply a removable runtime node.
function placement(root,part,zones) {
  if (!root || part.g.voxelSizeMeters!==root.g.voxelSizeMeters) return null;
  const [dx,dy,dz]=part.origin.map((v,i)=>v-root.origin[i]);
  if (![dx,dy,dz].every(Number.isInteger)) return null;
  const {dimX:w,dimZ:d,cells}=part.g;
  let above=0,overlap=0,solid=0;
  for (let i=0;i<cells.length;i++) if (cells[i]) {
    solid++;
    const x=i%w+dx,y=Math.floor(i/(w*d))+dy,z=Math.floor(i/w)%d+dz;
    if (root.g.get(x,y,z)) overlap++;
    if (zones.some(r=>x>=r.x0 && x<=r.x1 && z>=r.z0 && z<=r.z1 &&
        y>r.y && y<r.end && root.g.get(x,r.y,z))) above++;
  }
  return {solid,above,overlap};
}

function namedParts(handle,grids,joints,zones) {
  const nodes=new Map(),root=grids.get('root');
  function visit(node) {
    let geometry=!!(node.geometry || node.buffers?.length);
    for (const child of node.children??[]) if (visit(child)) geometry=true;
    const {name,materialKey}=node;
    // Kernel children are grouped by material and can span the whole model.
    if (name && !(materialKey && name==='voxel_craft_'+materialKey)) {
      const matches=nodes.get(name)??[];
      matches.push({node,geometry});
      nodes.set(name,matches);
    }
    return geometry;
  }
  for (const child of handle?.object3D?.children??[]) visit(child);
  const names=new Set([...nodes.keys(),...grids.keys()]);
  names.delete('root');
  return [...names].sort().map(name=>{
    const matches=nodes.get(name)??[],part=grids.get(name);
    const {node,geometry}=matches[0]??{};
    const grid=part ? placement(root,part,zones) : null;
    const role=joints.includes(name) || node?.isBone ? 'joint' :
      name==='__display_stand' || node?.userData?.fixed===true ? 'fixed' :
      node?.userData?.itemId || node?.itemId ? 'item' : 'unknown';
    return {name,role,nodes:matches.length,separable:matches.length===1 && !!geometry,grid};
  });
}

/** One borrowed visual, one LOD. Confidence refers to a review lead only.
 * Keep the baseline's unresolved signals, even on partially declared hosts.
 */
export function payloadEvidence(entry,handle,grids) {
  const {id,route,signals,spec,role,slots}=probeEntry(entry.packId,entry);
  const ports=spec?.ports??[];
  const measurements={route,role:role??null,protocol:spec?.item?'item':spec?'host':'none',
    ports:ports.map(({id,kind,node,slots})=>({id,kind,node:node??null,slots:slots??null})),slots};
  const result=(review,confidence='none')=>({id,signals,measurements,confidence,review});
  if (route || scanCategory(entry)===3) {
    measurements.excluded=route??'creature';
    return result('excluded');
  }
  const meta=entry.furnishingMeta;
  const joints=[...(meta?.articulations??[]),...(entry.kineticParts??[])].map(p=>p.node);
  const g=grids.get('root')?.g,shape=g && profile(g),p=g?.voxelSizeMeters;
  const minY=handle?.bounds?.min?.y??0;
  const zones=shape?.solid ? regions(shape,meta,p,minY) : [];
  // An author's free placement patch describes where NEW clutter can go.
  // A display can still carry fused stock elsewhere on the same shelf.
  if (shape?.solid && meta?.supportRects?.length && (signals.includes('display') ||
      ports.some(port=>port.kind==='display'))) zones.push(...regions(shape,null,p,minY));
  const supports=zones.map(zone=>occupancy(g,zone,shape,minY));
  const parts=namedParts(handle,grids,joints,zones);
  const missingNodes=joints.filter(name=>!parts.some(part=>part.name===name && part.separable));
  Object.assign(measurements,{voxelSizeM:p??null,rootCells:shape?.solid??null,
    supports,parts,joints,missingNodes});

  if (spec?.item && !signals.length) return result('independent_item');
  const visible=ports.some(port=>visibleKinds.includes(port.kind));
  const candidate=visible || signals.some(s=>['display','station','cargo','serving','surface'].includes(s));
  // Screen out shallow trim (under two cells or 8 cm) and isolated pins
  // (fewer than three columns or 1.5% of the sampled support).
  const occupied=supports.some(s=>s.raised>=Math.max(3,s.supported*.015));
  if (candidate && occupied) {
    // Even a validated display port says nothing about the empty geometry.
    const corroborated=visible || role==='display_shelf' || meta?.supportRects?.length;
    return result('check_separation',corroborated?'medium':'low');
  }
  if (parts.some(p=>p.separable && (p.role==='item' ||
      (p.role==='unknown' && p.grid?.above && !p.grid.overlap)))) return result('separate_geometry');
  if (slots && joints.length && !missingNodes.length) return result('articulated_storage');
  if (signals.length || visible || missingNodes.length || !shape?.solid) {
    measurements.reason=!g?'missing_root_grid':!shape.solid?'empty_root_grid':
      missingNodes.length?'missing_joint_geometry':!supports.some(s=>s.supported)?'no_support':
      !occupied?'no_substantial_contact':'unresolved_use';
    return result('insufficient_evidence');
  }
  return result('no_signal');
}
