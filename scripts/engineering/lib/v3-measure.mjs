import { buildInspectionVisual } from '../../../src/world/architecture/BuildingVisual.js';
import { facadeSurvey } from '../../../src/core/FacadeSurvey.js';
import { VoxelCraftGrid } from '../../../src/core/VoxelCraftKernel.js';
import { buildShellGrids } from '../../../src/core/asset_runtime/PackAssetRuntime.js';
import { visualEvidence } from './v3-visual.mjs';
import { replacementSystem } from '../../../src/core/asset_runtime/WorldAssetPolicy.js';
import { anatomy, posedJointGapAudit } from './v3-anatomy.mjs';
import { rotorClearance } from './v3-kinetics.mjs';
import { profiles } from '../../../src/core/VoxelV3RigKernel.js';
import { categories } from '../../../src/core/VoxelV3Standards.js';
import { countMesh, pruneGround } from './v3-mesh.mjs';
import { project, round, surfaceClear } from './v3-evidence.mjs';
import { diagnose, scanCategory, tierFor } from './v3-rules.mjs';

function connected({g,origin},parent) {
  const p=parent.g,[dx,dy,dz]=origin.map((v,i)=>v-parent.origin[i]);
  for(let i=0;i<g.cells.length;i++) if(g.cells[i]) {
    const x=i%g.dimX+dx,y=Math.floor(i/g._strideY)+dy,z=Math.floor(i/g.dimX)%g.dimZ+dz;
    if(p.get(x,y,z)||p.get(x-1,y,z)||p.get(x+1,y,z)||p.get(x,y+1,z)||p.get(x,y-1,z)||
      p.get(x,y,z+1)||p.get(x,y,z-1)) return true;
  }
  return false;
}

function rigEvidence(h,grids) {
  const profile=profiles[h.archetype],nodes=Object.values(h.joints||{}),errors=[];
  if(!profile || !nodes.length || typeof h.animate!=='function' || h.rigSchema!=='voxel_v3_articulated') {
    return {errors:['schema']};
  }
  const visited=new Set();
  function visit(n) {
    if(!n || visited.has(n)) {errors.push('tree');return;}
    visited.add(n);
    for(const child of n.children) visit(child);
  }
  visit(h.object3D);
  if(nodes.length<profile.bones || visited.size!==nodes.length || nodes.some(n=>!visited.has(n))) errors.push('count');
  const base=[],feet=[],wheels=nodes.filter(n=>h.archetype==='wagon' && n.name.startsWith('wheel'));
  for(const node of nodes) {
    const {name,parentId,pivotLocal}=node,part=grids.get(name),parent=grids.get(parentId);
    if(!['x','y','z'].every(k=>Number.isFinite(pivotLocal?.[k]))) errors.push('pivot:'+name);
    if(name!=='root' && (!part || !h.joints[parentId]?.children.includes(node))) errors.push('bone:'+name);
    if(parent && part && !connected(part,parent)) errors.push('gap:'+name);
    if(part) {
      const {g,origin}=part;
      const y=(origin[1]+Math.floor(g.cells.findIndex(v=>v!==0)/g._strideY))*g.voxelSizeMeters;
      base.push(y);
      // Hooves can extend below the shin. Count each limb's distal contact only.
      const sole=/^(?:hoof|foot|paw|claw)(?:_|$)/;
      const leg=/^leg_/.test(name) && !node.children.some(child=>sole.test(child.name) || /^leg_/.test(child.name));
      const distal=sole.test(name) && !/^arm_/.test(parentId);
      if(wheels.includes(node) || distal || leg) feet.push(y);
    }
  }
  const pose=(t,clip)=>{
    h.animate(t,clip);
    return nodes.flatMap(n=>[n.rotation.x,n.rotation.y,n.rotation.z,n.position.x,n.position.y,n.position.z]);
  };
  const different=(a,b)=>a.some((v,i)=>Math.abs(v-b[i])>1e-5);
  for(const clip of ['idle','walk','run','attack',profile.special]) {
    const a=pose(.13,clip),b=pose(.74,clip);
    if(!h.clips?.includes(clip) || !a.every(Number.isFinite) || !b.every(Number.isFinite) ||
      !different(a,b) || (clip!=='idle' && !wheels.length && !different(b,pose(.74,'idle')))) errors.push(clip);
    if(clip==='roll' && wheels.some(n=>Math.abs(a[nodes.indexOf(n)*6]-n.rotation.x)<1e-5)) errors.push('wheel');
  }
  return {errors,wheels:wheels.length,bones:nodes.length,contacts:feet.length,
    footGap:feet.length ? round(Math.max(...feet)-Math.min(...base)) : 0};
}

// A welded wheel can support a parked wagon without having a rolling rig.
// Verify solid hubs and separate contact columns under the declared axles.
export function parkedContacts(g,metadata) {
  const axles=metadata?.filter(p=>p.kind==='spoked_wagon_wheel' && p.axis==='x') ?? [];
  const cell=g.voxelSizeMeters, seen=new Set(), gaps=[];
  for (const p of axles) {
    if (p.pivotMeters?.length!==3 || !p.pivotMeters.every(Number.isFinite)) continue;
    const [px,py,pz]=p.pivotMeters;
    const x=Math.round(g.dimX/2+px/cell),z=Math.round(g.dimZ/2+pz/cell);
    const hub=Math.round(py/cell);
    if (hub<1 || !g.get(x,hub,z) || seen.has(x+','+z)) continue;
    seen.add(x+','+z);
    let y=0;
    while (y<hub && !g.get(x,y,z)) y++;
    gaps.push(round(y*cell));
  }
  return {wheels:gaps.length,gaps,footGap:Math.max(0,...gaps)};
}

function slopeEvidence(anchors,[w,,d]) {
  if(!Array.isArray(anchors)) return false;
  return [-1,1].every(a=>[-1,1].every(b=>anchors.some(p=>p && [p.x,p.z,p.y].every(Number.isFinite) &&
    Math.abs(p.x-a*w/2)<=.2 && Math.abs(p.z-b*d/2)<=.2 && p.y<=.2-.06*Math.max(w,d))));
}

function costs(h) {
  const {vertexCount:vertices,drawCalls:draws}=h.stats||{};
  if(!Number.isInteger(vertices) || !Number.isInteger(draws) || vertices<=0 || draws<=0 ||
    h.craftTier!=='v3_mastercraft') throw Error('Invalid V3 mesh evidence');
  return {vertices,draws};
}

/** Synchronous and worker-local only. Restore the kernel even on a failed sculpt. */
export function measure(entry,packId,fast=false) {
  const proto=VoxelCraftGrid.prototype;
  const {box,pruneFloatingVoxels,meshWithBakedAO}=proto;
  const grids=new Map(),kind=scanCategory(entry);
  const replacement=replacementSystem(packId,entry);
  const context={motionFit:entry.motionFit, motionProfile:entry.motionProfile,availableActions:entry.availableActions};
  let boxes=0,h,lod;
  proto.box=function(...args){boxes++;return box.apply(this,args);};
  proto.pruneFloatingVoxels=function(options) {
    return options?.policy==='ground' ? pruneGround(this) : pruneFloatingVoxels.call(this,options);
  };
  proto.meshWithBakedAO=function(options){return countMesh(this,options);};
  try {
    h=buildInspectionVisual(entry,{...context,lodLevel:0,inspectGrid:(g,name='root',origin=[0,0,0])=>grids.set(name,{g,origin})});
    const g=grids.get('root')?.g,meta=h.interiorMeta;
    if(!grids.size || (!g && !h.joints)) throw Error('Missing inspection grid');
    const {min,max}=h.bounds,size=['x','y','z'].map(k=>round(max[k]-min[k]));
    if(!size.every(n=>n>0 && Number.isFinite(n))) throw Error('Invalid bounds');
    const shellSpec=entry.shellSpec??h.shellSpec??meta?.shellSpec;
    const row={id:entry.id,name:entry.name,packId,kind,replacement,category:categories[kind],size,minY:min.y,boxes,
      density:round(boxes/(size[0]*size[2])),lod0:costs(h),
      shape:g && [0,1,4].includes(kind) ? project(g,meta?.plan,kind) : {},
      complex:entry.category==='complex',dish:entry.category==='dish_tableware'};
    if(g) {
      const label=[entry.id,entry.name,entry.category,...(entry.tags??[])].join(' ').toLowerCase();
      if(!replacement) Object.assign(row.shape,visualEvidence(g,kind,label,row.shape.bounds));
      if(kind===0 && !replacement) row.shape.facade=facadeSurvey(g,meta?.plan??h.facadePlan);
      if(kind===0 && /windmill|风车/.test(label)) row.shape.rotor=rotorClearance(g);
    }
    if(kind===0) Object.assign(row,{
      enterable:!!(meta || shellSpec || (!h.civicStructureMeta && entry.buildingMeta?.portals?.length)),
      floors:meta?.floors?.length || 1,shellSpec,
      interiorMode:entry.shellOnly?'procedural':entry.interiorMode??shellSpec?.mode??meta?.interiorMode??'unset',
      bakedZones:meta?.furnitureZones?.filter(z=>z.reservedOnly!==true).length??0,
      fixedCount:shellSpec?.rooms?.reduce((n,r)=>n+(r.fixed?.length||0),0)??0,
      slopeReady:slopeEvidence(entry.foundationMeta?.slopeAnchors??h.foundationMeta?.slopeAnchors,size),
    });
    if(kind===2) {
      row.furnishing=entry.furnishingMeta;
      if(g && row.furnishing?.supportRects) row.surfaceClear=surfaceClear(g,row.furnishing,min.y);
    }
    if(kind===3 || h.joints) row.rig=rigEvidence(h,grids);
    if(kind===3 && h.joints) Object.assign(row.rig,anatomy(h,grids));
    row.aquatic=h.archetype==='serpentine_aquatic';
    if(kind===5) {
      row.assetType=entry.category;
      row.sockets=entry.gripSockets;
      row.garment=entry.garmentMeta;
    }
    if(kind===6) {
      if (g && !row.rig && Array.isArray(h.kineticMetadata)) row.parked=parkedContacts(g,h.kineticMetadata);
      row.tags=entry.tags;
      row.waterline=entry.vehicleMeta?.waterlineY??h.waterlineY;
      const hull=entry.hullProfile;
      if(hull) {
        row.hull={length:hull.lengthMeters,beam:hull.beamMeters,draft:hull.draftMeters};
        if(Math.abs(hull.draftMeters+min.y)<.01) row.waterline??=0;
      }
    }
    if(!fast) {
      // Rebuild through the LOD1 entry point to respect bespoke distant shells.
      const distant=new Map();
      lod=buildInspectionVisual(entry,{...context,lodLevel:1,
        inspectMeshGrid:(g,name,origin,step)=>distant.set(name,{g,origin,step})});
      if(kind===3 && lod.joints && distant.size) {
        row.rig.distant=posedJointGapAudit(lod,distant);
        for(const issue of row.rig.distant.issues) issue.lod=1;
      }
      row.lod1=costs(lod);
      if(kind===0 && g && h.object3D?.buffers?.length) {
        row.shell=buildShellGrids(g).map(proxy=>{
          const {vertexCount:vertices,drawCalls:draws}=countMesh(proxy).stats;
          return {vertices,draws};
        });
      }
    }
    const defects=diagnose(row),tier=tierFor(row);
    const {id,name,category,minY,density,lod0,lod1,shell,shape,rig}=row;
    const complexWork=Boolean(entry.atomicSpec || entry.furnishingMeta?.articulations?.length ||
      entry.kineticParts?.length || entry.waterFeatures?.length || entry.clothParts?.length ||
      entry.glassPanes?.length || h.joints);
    return {id,name,packId,category,tier,complexWork,replacement,size,minY,boxes:row.boxes,density,lod0,lod1,shell,shape,rig,parked:row.parked,defects};
  } catch(error) {
    const row={id:entry.id,name:entry.name,packId,kind,replacement,error:error.message};
    return {...row,category:categories[kind],defects:diagnose(row)};
  } finally {
    Object.assign(proto,{box,pruneFloatingVoxels,meshWithBakedAO});
    lod?.dispose?.();
    h?.dispose?.();
  }
}
