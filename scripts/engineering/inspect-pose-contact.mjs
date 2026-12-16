#!/usr/bin/env node
import { Euler, Group, Matrix4 } from 'three';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { packSources, readDescriptor, selectSources } from '../../src/core/asset_runtime/PackSources.js';
import { actionKey } from '../../src/core/creature_motion/CreatureActions.js';
import { projectGelVertices } from '../../src/core/creature_motion/GelEnvelope.js';
import { resolveMaterialChannel } from '../../src/core/asset_runtime/SpecialMaterialChannels.js';
import { auditStances } from './lib/stance-audit.mjs';
import { reviewMotion } from './lib/motion-evidence.mjs';
import { surveySections } from './lib/body-sections.mjs';
import { measureExposure } from './lib/feature-exposure.mjs';
import { buildingGrid } from '../../src/world/architecture/BuildingSurvey.js';
import batch from '../../docs/review_annotations/batch_20261216_02.json' with {type:'json'};
import review from '../../docs/review_annotations/batch_20261216_02_review.json' with {type:'json'};

// Preserve the original model-space CPU measurements alongside the independent
// contact and material probes. None of these constitutes an art sign-off.
function bottom(joint,world) {
  const m=world.elements;
  let y=Infinity;
  for (const {positions:p} of joint.buffers) for (let i=0;i<p.length;i+=3)
    y=Math.min(y,m[1]*p[i]+m[5]*p[i+1]+m[9]*p[i+2]+m[13]);
  return y;
}

const round=n=>Number.isFinite(n)?Number(n.toFixed(5)):null;

function gelMeshes(all) {
  return all.flatMap(j=>j.buffers.map(({materialKey,positions:vertices})=>{
    const channel=resolveMaterialChannel(materialKey);
    if (channel!=='translucent_gel') return {j,vertices,channel};
    let baseY=Infinity,maxY=-Infinity;
    for(let k=1;k<vertices.length;k+=3) {
      baseY=Math.min(baseY,vertices[k]);
      maxY=Math.max(maxY,vertices[k]);
    }
    return {j,vertices,channel,shader:{baseY,heightM:maxY-baseY,phase:0}};
  }));
}

function gelProbe(meshes,matrices,time,plane,actor) {
  if (!plane) return;
  const ranges={};
  for(const {j,vertices,channel,shader} of meshes) {
    const m=matrices.get(j);
    const model=actor?m.clone().premultiply(actor).elements:m.elements;
    const projected=projectGelVertices({vertices,model,plane,shader:shader && {...shader,time}});
    const range=ranges[channel]??={minDistanceM:Infinity,maxDistanceM:-Infinity};
    range.minDistanceM=Math.min(range.minDistanceM,projected.minDistanceM);
    range.maxDistanceM=Math.max(range.maxDistanceM,projected.maxDistanceM);
  }
  return ranges;
}

// A clone owns its sampled joints. Its children references may still point to
// the source tree, so walk parent IDs when reconstructing model matrices.
export function sampleContact(source,clip,{hz=30,seconds=4,params={},lod,cellM}={}) {
  const clone=source?.handle && typeof source.update==='function';
  const handle=clone?source.handle:source;
  const all=Object.values(handle.joints??{});
  const joints=Object.fromEntries(all.map(j=>[j.name,j]));
  if (!joints?.root || typeof handle.animate!=='function' ||
      !Number.isSafeInteger(hz) || hz<=0 || !Number.isFinite(seconds) || seconds<=0 ||
      hz*seconds>36000) throw TypeError('Invalid contact sample');
  const fit=handle.motionFit;
  const resolved=actionKey(clip,handle.special);
  const driver=clone?'clone':handle.motionProfile?'dna':'legacy';
  const children=new Map(all.map(j=>[j.name,[]]));
  for(const joint of all) if (joint.parentId) children.get(joint.parentId).push(joint);
  const meshes=fit?.preset==='gel'?gelMeshes(all):null;
  const channels={},series=[];
  const actor=params.actorWorld?new Matrix4().fromArray(params.actorWorld):null;
  lod??=handle.lodStep>1?1:0;
  cellM??=handle.stats?.voxelSizeMeters??all.find(j=>j.voxelSizeMeters)?.voxelSizeMeters;
  const ends=all.filter(j=>/^(paw|foot|hoof)_/.test(j.name));
  const feet=ends.length?ends:all.filter(j=>/^leg_.*_lower$/.test(j.name));
  const matrices=new Map(all.map(j=>[j,new Matrix4()]));
  const angles=new Euler();
  function visit(j,parent) {
    const {x,y,z}=j.rotation;
    const world=matrices.get(j).makeRotationFromEuler(angles.set(x,y,z))
      .setPosition(j.position.x,j.position.y,j.position.z);
    if(j.scale) world.scale(j.scale);
    if(parent) world.premultiply(parent);
    for (const child of children.get(j.name)) visit(child,world);
  }
  let low=Infinity,high=-Infinity,head=Infinity,spread=0,minUp=1,armDelta=0;
  const frames=Math.ceil(hz*seconds);
  for(let i=0;i<frames;i++) {
    const t=i/hz;
    const input={actionElapsed:t,...params,resetMotion:i===0};
    if (['crouch','sit','lie_down'].includes(resolved) && !params.stage) {
      const progress=3*i/Math.max(1,frames-1);
      input.stage=progress<1?'enter':progress<2?'hold':'exit';
      input.u=progress<1?progress:progress<2?1:progress-2;
    }
    if (clone) source.update(t,clip,input);
    else handle.animate(t,clip,input);
    visit(joints.root);
    const state=handle.motionState;
    if (fit && state && state.t===t && state.clip===resolved) {
      const sample={time:t,lod,clip:resolved,supports:state.supports,actorWorld:state.actorWorld,
        forage:state.forage,stage:input.stage??state.stage,surface:input.surface,occupiedHands:input.occupiedHands};
      if (meshes) {
        const projected=gelProbe(meshes,matrices,t,state.ground,actor);
        sample.envelope=projected?.translucent_gel;
        for(const [name,value] of Object.entries(projected??{})) {
          const range=channels[name]??={minDistanceM:Infinity,maxDistanceM:-Infinity};
          range.minDistanceM=Math.min(range.minDistanceM,value.minDistanceM);
          range.maxDistanceM=Math.max(range.maxDistanceM,value.maxDistanceM);
        }
      } else {
        const toWorld=new Matrix4().fromArray(state.actorWorld);
        sample.worldByBone=Object.fromEntries(all.map(j=>[j.name,matrices.get(j).clone().premultiply(toWorld).elements]));
      }
      series.push(sample);
    }
    let y=Infinity;
    const soles=[];
    for(const j of all) {
      const m=matrices.get(j);
      const h=bottom(j,m);
      y=Math.min(h,y);
      if(j.name==='head'||j.name==='jaw') head=Math.min(head,h);
      if(feet.includes(j)) {
        minUp=Math.min(minUp,m.elements[5]);
        soles.push(h);
      }
    }
    if(!Number.isFinite(y)) throw Error('Invalid or missing posed geometry');
    low=Math.min(low,y);
    high=Math.max(high,y);
    if(soles.length) spread=Math.max(spread,Math.max(...soles)-Math.min(...soles));
    if(joints.arm_L_upper && joints.leg_L_upper)
      armDelta=Math.max(armDelta,Math.abs(joints.arm_L_upper.rotation.x-joints.leg_L_upper.rotation.x));
  }
  const stance=cellM && series.length===frames ? auditStances({fit,frames:series,cellM}) :
    {status:'unverified',clip:resolved,lod,frameCount:series.length,durationS:0,
      findings:[{code:!fit?'missing_motion_fit':'missing_motion_sample',subjectId:resolved,at:null,measured:{frames}}]};
  Object.assign(stance,{driver,special:handle.special});
  return {clip,frames,minY:round(low),maxBottomY:round(high),minHeadJawY:round(head),stance,
    ...(meshes?{gelChannels:channels}:{}),
    distal:feet.map(j=>j.name),maxSpreadM:feet.length?round(spread):null,
    minLocalUpDot:feet.length?round(minUp):null,
    maxSameSidePitchDelta:joints.arm_L_upper && joints.leg_L_upper?round(armDelta):null};
}

// These masks reproduce the Batch 2 source observations. They do not identify
// a semantic eye on a replacement sculpt, infer a pupil from arbitrary bright
// colours or promote a solid-cell sightline to an aesthetic approval.
const eyePaint=new Map([
  ['c6_mhe_obsidian_boar',0xffb830],['c6_mhe_shadow_strigibear',0xffe047],
  ['c2_fauna_mountain_brown_bear',0x1a1310],
]);
function formProbe(id,h,grids) {
  const missing={status:'unverified',findings:[{code:'missing_form_mask',subjectId:id,at:null,measured:{}}]};
  if (id==='c6_mhe_part_mossback_bear') {
    const raw=grids.get('root')?.g;
    const grid=buildingGrid(raw,h);
    if (!grid || raw.dimX!==88 || raw.dimY!==56 || raw.dimZ!==94) return missing;
    const step=grid.cellM/raw.voxelSizeMeters;
    // The 9-cell disc starts above the pedestal (y >= 10). Its z range
    // stops before the iron struts, which run through z = 45..49.
    const cells=[];
    for(let z=24;z<=28;z++) for(let x=-9;x<=9;x++) for(let y=-9;y<=9;y++) {
      if(x*x+y*y<=81) cells.push([44+x,19+y,z].map(n=>Math.floor(n/step)));
    }
    return surveySections({grid,axis:2,range:[24,28].map(n=>Math.floor(n/step)),
      regions:[{id:'palm_cut',cells}]});
  }
  const head=grids.get('head');
  if (head && eyePaint.has(id)) {
    const {g,origin,step}=head;
    const {dimX,dimY,dimZ,voxelSizeMeters:cellM}=g;
    const grid={dimX,dimY,dimZ,cellM,solid:(x,y,z)=>g.isSolid(x,y,z),
      origin:origin.map((n,i)=>n*cellM/step+h.joints.root.pivotLocal['xyz'[i]])};
    const left=[],right=[];
    for(let i=0;i<g.cells.length;i++) if ((g.cells[i]&0xffffff)===eyePaint.get(id)) {
      const x=i%dimX, y=Math.floor(i/(dimX*dimZ)), z=Math.floor(i/dimX)%dimZ;
      (x*step+origin[0]<0?left:right).push([x,y,z]);
    }
    const regions=[{id:'left_eye',cells:left},{id:'right_eye',cells:right}];
    return measureExposure({grid,regions,views:[[0,0,1],[.6,0,.8],[-.6,0,.8]]});
  }
  return missing;
}

export async function inspectBatch({targetIds,hz=30,seconds=4}={}) {
  const rows=[],sources=packSources();
  for (const {targetId,packId} of batch.annotations) {
    if (targetIds && !targetIds.includes(targetId)) continue;
    const item=review.items.find(r=>r.targetId===targetId && r.packId===packId);
    const checkForm=item?.seats.includes('WP-15F');
    const required=item?.seats.includes('WP-15J')?item.requiredSequences:[];
    const pair=[],reports=[],drivers=new Set();
    const pack=await readDescriptor(selectSources(sources,packId)[0]);
    const entries=pack.entries.filter(e=>e.id===targetId);
    if(entries.length!==1) throw Error('Missing or ambiguous target '+targetId);
    const [entry]=entries;
    const {motionProfile,availableActions}=entry;
    for(const lodLevel of [0,1]) {
      const grids=new Map();
      const probes=checkForm?{
        inspectGrid(g,name){if(name==='root') grids.set(name,{g});},
        inspectMeshGrid(g,name,origin,step){if(name==='head') grids.set(name,{g,origin,step});},
      }:{};
      const h=entry.buildVisual({lodLevel,motionProfile,availableActions,motionFit:entry.motionFit,
        ...probes,
        ...(entry.hybridRenderHints?.softClothZones?.length?{mode:'wearable'}:{})});
      try {
        const row={targetId,packId,lodLevel,pitch:h.stats?.voxelSizeMeters,
          atomic:!!entry.atomicSpec,cloth:!!(h.clothParts?.length||entry.clothParts?.length),
          clothHints:entry.hybridRenderHints?.softClothZones?.length??0,
          panels:h.clothPanels?.length??0,
          sockets:(entry.interactionSockets??[]).map(s=>s.socketId??s.id)};
        if (checkForm) row.form={source:'batch_2_probe',...formProbe(targetId,h,grids)};
        if(h.joints) {
          const clips=new Set(['idle','run',h.clips[4]]);
          const options={hz,seconds,lod:lodLevel,cellM:row.pitch};
          Object.assign(row,{driver:h.motionProfile?.archetype??'legacy',special:h.clips[4],
            actions:h.availableActions,samples:[...clips].map(clip=>sampleContact(h,clip,options))});
          if (required.length) {
            const primary=h.motionProfile?'dna':'legacy';
            drivers.add(primary);
            drivers.add('clone');
            row.motionFit=h.motionFit?.preset??null;
            row.additionalSamples=[];
            row.cloneSamples=[];
            const clone=h.motionFit && h.bindMotion?.(new Group(),h.motionProfile,targetId);
            for(const clip of new Set(required.map(k=>actionKey(k,h.special)))) {
              // Seat and bed targets must come from a service. Never create
              // a fake seat just to complete the evidence matrix.
              let sample=row.samples.find(s=>s.clip===clip);
              if (!sample) {
                sample=sampleContact(h,clip,options);
                row.additionalSamples.push(sample);
              }
              reports.push(sample.stance);
              if (clone) {
                const copy=sampleContact(clone,clip,options);
                row.cloneSamples.push(copy);
                reports.push(copy.stance);
              }
            }
          }
        }
        pair.push(row);
        rows.push(row);
      } finally { h.dispose(); }
    }
    if (required.length) {
      const motionReview=reviewMotion({reports,required,drivers:[...drivers]});
      for (const row of pair) row.motionReview=motionReview;
    }
  }
  return rows;
}

if (resolve(process.argv[1]??'')===fileURLToPath(import.meta.url))
  console.log(JSON.stringify(await inspectBatch(),null,2));
