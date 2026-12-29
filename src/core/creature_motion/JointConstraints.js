const symmetric=value=>value===0?[0,0]:[-value,value];
const envelope=(x,y,z,bend)=>({rx:Array.isArray(x)?x:symmetric(x),ry:symmetric(y),rz:symmetric(z),bend});
const VOCAL_SAC_JOINT_RE=/^(?:throat_sac|vocal_sac|venom_sac|cheek_sac|cheek_sac_[lr])$/i;
const TONGUE_JOINT_RE=/^tongue(?:_\w+)?$/i;
const defaults={
  torso:envelope([-.24,.20],.22,.18,.24), spine:envelope(.24,.26,.14,.26),
  neck:envelope([-.32,.36],.35,.20,.36), head:envelope([-.35,.40],.45,.24,.45),
  tail:envelope(.32,.42,.22,.42), jaw:envelope([0,.72],0,0),
  vocal_sac:envelope(.35,.35,.25), tongue:envelope(.25,.25,.15),
  wing:envelope(.55,.8,2.6), ear:envelope(.55,.55,.55), fin:envelope(.6,.6,.6),
  limb:envelope(1.65,1.2,1.25), main:envelope(1.4,1.4,1.65),
  wheel:envelope(Infinity,0,0),
};

/** Local Euler bounds in radians. Bend also caps simultaneous pitch and yaw at the socket. */
export function jointLimits(name,main,overrides) {
  const role=name.split('_')[0];
  const preset=main?'main'
    :VOCAL_SAC_JOINT_RE.test(name)?'vocal_sac'
    :TONGUE_JOINT_RE.test(name)?'tongue'
    :role==='segment'?'tail':role==='chest'?'torso':role;
  const base=Object.hasOwn(defaults,preset)?defaults[preset]:defaults.limb;
  const limits={...base,...overrides};
  for(const key of ['rx','ry','rz']) {
    const pair=limits[key];
    if(!Array.isArray(pair)||pair.length!==2||!(pair[0]<=0 && pair[1]>=0) ||
        (preset!=='wheel' && !pair.every(Number.isFinite))) throw RangeError('Invalid joint limit '+name);
    limits[key]=Object.freeze([...pair]);
  }
  if(limits.bend!=null && !(limits.bend>0 && limits.bend<Math.PI/2)) throw RangeError('Invalid bend');
  return Object.freeze(limits);
}

const clamp=(v,[lo,hi])=>Math.min(hi,Math.max(lo,v));

/** Last writer for raw, cloned and DNA poses. Do not let an additive solver detach a socket. */
export function commitJoint(joint) {
  const {rotation:r,position:p,pivotLocal:b,limits,object3D}=joint;
  if(!joint.main && b) {
    if(VOCAL_SAC_JOINT_RE.test(joint.name||'')) {
      // Allow bounded ventral/forward vocal-sac inflation offset around pivotLocal without detachment.
      const maxOff=0.25;
      p.x=Number.isFinite(p.x)?clamp(p.x,[b.x-maxOff,b.x+maxOff]):b.x;
      p.y=Number.isFinite(p.y)?clamp(p.y,[b.y-maxOff,b.y+maxOff]):b.y;
      p.z=Number.isFinite(p.z)?clamp(p.z,[b.z-maxOff,b.z+maxOff]):b.z;
    } else {
      p.x=b.x;p.y=b.y;p.z=b.z;
    }
  }
  if(limits) {
    r.x=clamp(r.x,limits.rx);
    r.y=clamp(r.y,limits.ry);
    r.z=clamp(r.z,limits.rz);
    if(limits.bend && r.x*r.x+r.y*r.y>limits.bend**2) {
      const scale=limits.bend/Math.hypot(r.x,r.y);
      r.x*=scale;r.y*=scale;
    }
  }
  if(object3D) {
    object3D.rotation.set(r.x,r.y,r.z);
    object3D.position.set(p.x,p.y,p.z);
    if (joint.scale) object3D.scale.set(joint.scale.x,joint.scale.y,joint.scale.z);
  }
}
