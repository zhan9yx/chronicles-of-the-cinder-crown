// Optional, bone-local, metre-based observations. A contact is a point on the
// emitted surface, never permission to interact, move an actor or deal damage.
import { classifyMotionSpecies } from './MotionClassification.js';

const supports = {
  ungulate:['FL','FR','BL','BR'],canid:['FL','FR','BL','BR'],
  heavy:['FL','FR','BL','BR'],plantigrade:['FL','FR','BL','BR'],
  arachnid:['FL','FR','BL','BR'],amphibian:['FL','FR','BL','BR'],
  humanoid:['L','R'],avian:['L','R'],digitigrade_biped:['L','R'],
  gel:['base'],aquatic:['base'],
};
const QUADRUPED_FIT_PRESETS = new Set(['ungulate','canid','heavy','plantigrade','arachnid','amphibian']);
const freeze=Object.freeze;
const eps=1e-9;
function expect(test,why) {
  if(!test) throw TypeError('motionFit: '+why);
}
function fields(row,names) {
  expect(row && Object.getPrototypeOf(row)===Object.prototype &&
    Object.keys(row).every(k=>names.includes(k)),'unexpected field');
}
function vector(v) {
  expect(Array.isArray(v) && v.length===3 && Array.from(v).every(Number.isFinite),'local vector');
  return freeze([...v]);
}
function basis(row) {
  const up=vector(row.up),forward=vector(row.forward);
  expect(Math.abs(Math.hypot(...up)-1)<1e-5 && Math.abs(Math.hypot(...forward)-1)<1e-5 &&
    Math.abs(up.reduce((n,v,i)=>n+v*forward[i],0))<1e-5,'orthonormal frame');
  return {at:vector(row.at),up,forward};
}
function isBendSign(v) {
  return v===-1 || v===1;
}
function parseFitBendSign(raw,allowedIds) {
  if (raw===undefined) return undefined;
  if (isBendSign(raw)) return raw;
  expect(raw && Object.getPrototypeOf(raw)===Object.prototype,'bendSign');
  const out={};
  for (const [k,v] of Object.entries(raw)) {
    expect(allowedIds.includes(k) && isBendSign(v),'bendSign');
    out[k]=v;
  }
  return freeze(out);
}
function pivotVec(j) {
  const p=j?.pivotLocal;
  if (!p) return null;
  if (Array.isArray(p) && p.length===3 && p.every(Number.isFinite)) return p;
  if (Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z)) return [p.x,p.y,p.z];
  return null;
}
function computeRestBendRad(id,chain,at,joints) {
  if (!Array.isArray(chain) || chain.length<2) return 0;
  const a=pivotVec(joints[chain[1]]);
  if (!a) return 0;
  const b=chain.length>=3 ? pivotVec(joints[chain[2]]) : at;
  if (!b) return 0;
  const thetaU=Math.atan2(-a[2],-a[1]);
  const thetaL=Math.atan2(-b[2],-b[1]);
  let diff=thetaL-thetaU;
  while (diff>Math.PI) diff-=2*Math.PI;
  while (diff<-Math.PI) diff+=2*Math.PI;
  return Number.isFinite(diff) ? diff : 0;
}

function inferRestBendSign(preset,id,chain,at,joints) {
  if (preset==='avian' || preset==='digitigrade_biped') return -1;
  if (preset==='gel' || preset==='aquatic' || chain.length<2) return undefined;
  const a=pivotVec(joints[chain[1]]);
  if (!a) return undefined;
  const b=chain.length>=3 ? pivotVec(joints[chain[2]]) : at;
  if (!b) return undefined;
  // Arched arachnid/insect legs whose femur rises laterally above the hip flex positively.
  if ((preset==='arachnid' || Math.abs(a[0])>0.05) && a[1]>0.04) return 1;
  const rest=a[2]*(-b[1])-b[2]*(-a[1]);
  let sign=Math.abs(rest)>eps ? Math.sign(rest) : id.startsWith('F') ? -1 : 1;
  const lim=joints[chain[1]]?.limits?.rx;
  if (lim) {
    if (lim[0]===0) sign=1;
    if (lim[1]===0) sign=-1;
  }
  return sign;
}

function arthropodContacts(joints) {
  const sides = { L: [], R: [] };
  for (const [lower, joint] of Object.entries(joints)) {
    const match = /^leg_([LR])\d+_lower$/.exec(lower);
    if (!match) continue;
    const upper = joint.parentId;
    const pivot = pivotVec(joints[upper]);
    if (!pivot) continue;
    sides[match[1]].push({ upper, lower, z: pivot[2] });
  }
  if (sides.L.length < 2 || sides.R.length < 2) return null;
  const contacts = [];
  for (const side of ['L', 'R']) {
    const legs = sides[side].sort((a, b) => b.z - a.z);
    for (const [end, leg] of [['F', legs[0]], ['B', legs.at(-1)]]) {
      let y = Infinity, x = 0, z = 0, count = 0;
      for (const { positions } of joints[leg.lower].buffers ?? []) {
        for (let i = 0; i < positions.length; i += 3) {
          const nextY = positions[i + 1];
          if (nextY > y) continue;
          if (nextY < y) {
            y = nextY;
            x = z = count = 0;
          }
          x += positions[i];
          z += positions[i + 2];
          count++;
        }
      }
      if (!count) return null;
      contacts.push({ id: end + side, chain: [leg.upper, leg.lower], at: [x / count, y, z / count],
        up: [0, 1, 0], forward: [0, 0, 1] });
    }
  }
  return contacts;
}

export function readMotionFit(data,joints,context=null) {
  fields(data,['version','preset','contacts','anchors','bendSign']);
  let {preset,contacts:rawContacts}=data;
  const {anchors=[],version}=data;
  expect(version===1 && typeof preset==='string' && Object.hasOwn(supports,preset),'preset');
  expect(Array.isArray(rawContacts) && Array.isArray(anchors),'lists');
  const kind = classifyMotionSpecies([context?.id, context?.assetId, context?.speciesId, joints?.root?.assetId],
    context?.speciesTaxonomy);
  const arch=String(context?.archetype ?? '').toLowerCase();
  if (joints && typeof joints==='object') {
    const names=Object.keys(joints);
    const isArthropod=kind==='arthropod' || kind==='crustacean' || arch==='crustacean_arachnid' || arch==='arachnid' || arch==='arachnid_multileg';
    const isDrake=kind==='drake' || arch==='winged_drake' || arch==='dragon';
    if (preset==='gel' && isArthropod) {
      // Earlier crab rigs declared a single belly point. Live walking-leg geometry supplies real contacts.
      const observed = arthropodContacts(joints);
      if (observed) {
        rawContacts = observed;
        preset='arachnid';
      }
    } else if (preset==='gel' && (kind==='aquatic' || arch==='aquatic' || arch==='serpentine_aquatic')) {
      preset='aquatic';
    } else if (preset==='humanoid' || preset==='avian') {
      if (isDrake) preset='digitigrade_biped';
      else if (preset==='humanoid' && (kind==='avian' || arch==='avian' || arch==='avian_winged' ||
        (names.some(k=>/^wing_/i.test(k)) && !names.some(k=>/^arm_/i.test(k))))) preset='avian';
    } else if (QUADRUPED_FIT_PRESETS.has(preset)) {
      if (kind==='proboscidean') preset='heavy';
      else if (isArthropod) preset='arachnid';
      else if (kind==='amphibian') preset='amphibian';
      else if (kind==='canid_felid' || kind==='small_mammal' || kind==='rodent_lagomorph') preset='canid';
      else if (preset==='heavy' && (context?.idle==='graze' || kind==='ruminant' || names.some(k=>/^(?:horn|antler|tusk)_/i.test(k)))) {
        preset='ungulate';
      }
    }
  }
  let bendSign=parseFitBendSign(data.bendSign,supports[preset]);
  const isBasePreset=preset==='gel' || preset==='aquatic';
  const bone=k=>typeof k==='string' && Object.hasOwn(joints,k) && k!=='root';
  const missing=new Set(supports[preset]),ends=new Set(),names=new Set();
  let allArchedUp=true;
  const contacts=Array.from(rawContacts,row=>{
    fields(row,['id','chain','at','up','forward','bendSign']);
    const {id,chain}=row;
    if (row.bendSign!==undefined) expect(isBendSign(row.bendSign),'bendSign');
    expect(missing.delete(id),'support id');
    expect(Array.isArray(chain) && (isBasePreset ? chain.length===1 : chain.length>=2) &&
      new Set(chain).size===chain.length && Array.from(chain).every((k,i)=>
        bone(k) && (!i || joints[k].parentId===chain[i-1])),'contiguous chain');
    expect(!ends.has(chain.at(-1)),'shared endpoint');
    ends.add(chain.at(-1));
    const frame=basis(row);
    const kneePivot=chain.length>=2 ? pivotVec(joints[chain[1]]) : null;
    if (!kneePivot || kneePivot[1]<=0.04 || Math.abs(kneePivot[0])<=0.05) allArchedUp=false;
    const contact={
      id,
      chain:freeze([...chain]),
      ...frame,
      ...(row.bendSign!==undefined ? {bendSign:row.bendSign} : {}),
    };
    const restSign=inferRestBendSign(preset,id,chain,frame.at,joints);
    if (restSign!==undefined) {
      Object.defineProperty(contact,'_restBendSign',{value:restSign,enumerable:false});
    }
    const restBendRad=computeRestBendRad(id,chain,frame.at,joints);
    Object.defineProperty(contact,'_restBendRad',{value:restBendRad,enumerable:false});
    return freeze(contact);
  });
  expect(!missing.size,'missing contact');
  // Auto-detect laterally splayed arched-femur arachnid/insect rigs even when context id is omitted.
  if (!kind && QUADRUPED_FIT_PRESETS.has(preset) && preset!=='arachnid' && allArchedUp && contacts.length===4) {
    preset='arachnid';
  }
  // Prevent conflicting scalar bendSign: 1 on quadrupeds (which breaks BL/BR into +85 deg
  // knee whiplash inversion), -1 on arachnids, and +1 on avians/digitigrade bipeds.
  if (typeof bendSign==='number') {
    if ((preset==='avian' || preset==='digitigrade_biped') && bendSign>0) {
      bendSign=-1;
    } else if (preset==='arachnid' && bendSign<0) {
      bendSign=1;
    } else if (QUADRUPED_FIT_PRESETS.has(preset) && preset!=='arachnid' && !allArchedUp) {
      bendSign=undefined;
    }
  }
  const points=Array.from(anchors,row=>{
    fields(row,['id','bone','at','up','forward']);
    expect(typeof row.id==='string' && /^[a-z][a-z0-9_]*$/.test(row.id) &&
      !names.has(row.id) && bone(row.bone),'anchor');
    names.add(row.id);
    return freeze({id:row.id,bone:row.bone,...basis(row)});
  });
  return freeze({
    version,
    preset,
    ...(bendSign!==undefined ? {bendSign} : {}),
    contacts:freeze(contacts),
    anchors:freeze(points),
  });
}
