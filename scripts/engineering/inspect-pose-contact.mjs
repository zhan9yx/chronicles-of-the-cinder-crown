#!/usr/bin/env node
import { Euler, Matrix4 } from 'three';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { packSources, readDescriptor, selectSources } from '../../src/core/asset_runtime/PackSources.js';
import batch from '../../docs/review_annotations/batch_20261216_02.json' with {type:'json'};

// A measurement of the emitted vertices in model metres. GPU-only displacements,
// terrain, stance semantics and the aesthetic verdict are deliberately separate.
function bottom(joint,world) {
  const m=world.elements;
  let y=Infinity;
  for (const {positions:p} of joint.buffers) for (let i=0;i<p.length;i+=3)
    y=Math.min(y,m[1]*p[i]+m[5]*p[i+1]+m[9]*p[i+2]+m[13]);
  return y;
}

const round=n=>Number.isFinite(n)?Number(n.toFixed(5)):null;
export function sampleContact(handle,clip,{hz=30,seconds=4}={}) {
  const {joints}=handle;
  if (!joints?.root || typeof handle.animate!=='function' ||
      !Number.isSafeInteger(hz) || hz<=0 || !Number.isFinite(seconds) || seconds<=0 ||
      hz*seconds>36000) throw TypeError('Invalid contact sample');
  const all=Object.values(joints);
  const ends=all.filter(j=>/^(paw|foot|hoof)_/.test(j.name));
  const feet=ends.length?ends:all.filter(j=>/^leg_.*_lower$/.test(j.name));
  const matrices=new Map(all.map(j=>[j,new Matrix4()]));
  const angles=new Euler();
  function visit(j,parent) {
    const {x,y,z}=j.rotation;
    const world=matrices.get(j).makeRotationFromEuler(angles.set(x,y,z))
      .setPosition(j.position.x,j.position.y,j.position.z);
    if(parent) world.premultiply(parent);
    for (const child of j.children) visit(child,world);
  }
  let low=Infinity,high=-Infinity,head=Infinity,spread=0,minUp=1,armDelta=0;
  const frames=Math.ceil(hz*seconds);
  for(let i=0;i<frames;i++) {
    const t=i/hz;
    handle.animate(t,clip,{actionElapsed:t});
    visit(joints.root);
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
  return {clip,frames,minY:round(low),maxBottomY:round(high),minHeadJawY:round(head),
    distal:feet.map(j=>j.name),maxSpreadM:feet.length?round(spread):null,
    minLocalUpDot:feet.length?round(minUp):null,
    maxSameSidePitchDelta:joints.arm_L_upper && joints.leg_L_upper?round(armDelta):null};
}

export async function inspectBatch() {
  const rows=[],sources=packSources();
  for (const {targetId,packId} of batch.annotations) {
    const pack=await readDescriptor(selectSources(sources,packId)[0]);
    const entries=pack.entries.filter(e=>e.id===targetId);
    if(entries.length!==1) throw Error('Missing or ambiguous target '+targetId);
    const [entry]=entries;
    const {motionProfile,availableActions}=entry;
    for(const lodLevel of [0,1]) {
      const h=entry.buildVisual({lodLevel,motionProfile,availableActions,motionFit:entry.motionFit,
        ...(entry.hybridRenderHints?.softClothZones?.length?{mode:'wearable'}:{})});
      try {
        const row={targetId,packId,lodLevel,pitch:h.stats?.voxelSizeMeters,
          atomic:!!entry.atomicSpec,cloth:!!(h.clothParts?.length||entry.clothParts?.length),
          clothHints:entry.hybridRenderHints?.softClothZones?.length??0,
          panels:h.clothPanels?.length??0,
          sockets:(entry.interactionSockets??[]).map(s=>s.socketId??s.id)};
        if(h.joints) {
          const clips=new Set(['idle','run',h.clips[4]]);
          Object.assign(row,{driver:h.motionProfile?.archetype??'legacy',special:h.clips[4],
            actions:h.availableActions,samples:[...clips].map(clip=>sampleContact(h,clip))});
        }
        rows.push(row);
      } finally { h.dispose(); }
    }
  }
  return rows;
}

if (resolve(process.argv[1]??'')===fileURLToPath(import.meta.url))
  console.log(JSON.stringify(await inspectBatch(),null,2));
