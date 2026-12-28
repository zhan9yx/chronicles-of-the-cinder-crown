const BIPED_PRESETS = new Set(['humanoid', 'avian', 'digitigrade_biped']);

export function bipedLegs(fit) {
  if (!BIPED_PRESETS.has(fit?.preset) || !Array.isArray(fit.contacts) || fit.contacts.length!==2 ||
      !['L','R'].every(side=>fit.contacts.some(c=>c.id===side && Array.isArray(c.chain) && c.chain.length>=2)))
    throw TypeError('Expected left and right biped leg chains');
  return fit.contacts;
}

function hands(value) {
  if (Array.isArray(value) || value instanceof Set) {
    const occupied = new Set(value);
    for (const id of occupied) if (id!=='L' && id!=='R') throw TypeError('Unknown hand');
    return occupied;
  }
  if (value && Object.getPrototypeOf(value)===Object.prototype &&
      Object.keys(value).every(id=>(id==='L'||id==='R') && typeof value[id]==='boolean'))
    return new Set(Object.keys(value).filter(id=>value[id]));
  throw TypeError('Invalid occupied hands');
}

const ease = v => {
  const t=Math.min(1,Math.max(0,v));
  return t*t*(3-2*t);
};

/** One arm may be reserved without changing the rhythm of the legs or its peer. */
export function sampleBipedSwing({fit,phase,speedMps,occupiedHands=[],strideM,legM}) {
  if (!Number.isFinite(phase) || phase<0 || phase>1 || !Number.isFinite(speedMps))
    throw RangeError('Invalid biped phase or speed');
  const occupied=hands(occupiedHands);
  const speed=Math.abs(speedMps);
  const running=ease((speed-1.5)/2);
  const amplitude=ease(speed/.85)*(.36+.26*running);
  const duty=.62-.22*running;
  if ([strideM,legM].some(x=>x!=null && (!Number.isFinite(x) || x<=0)))
    throw RangeError('Invalid biped stride or leg length');
  const isAvian=fit.preset==='avian';
  const isDigitigrade=fit.preset==='digitigrade_biped';
  const feet=[], rotation={};
  const lean=.06*running;
  for (const contact of bipedLegs(fit)) {
    const {id,chain,at,bendSign}=contact;
    // Measure the hip-to-ankle span. The pad remains level and does not
    // contribute to the swinging arc when the ankle is articulated.
    const span=chain.length>2 && at ? legM-Math.hypot(...at) : legM;
    const reach=strideM && span>0 ? ease(speed/.85)*Math.asin(Math.min(.53,strideM*duty/(2*span))) : amplitude;
    const q=(phase+(id==='R'?.5:0))%1;
    const stance=q<duty;
    const weight=ease(Math.min(q,duty-q)/.08);
    feet.push({id,stance:!speed || stance,weight:speed?weight:1});
    const u=stance?q/duty:(q-duty)/(1-duty);
    const fitBend=typeof fit.bendSign==='number' ? fit.bendSign : fit.bendSign?.[id];
    const rawExplicit=bendSign===-1 || bendSign===1 ? bendSign : (fitBend===-1 || fitBend===1 ? fitBend : null);
    const explicitSign=(isAvian || isDigitigrade) && rawExplicit>0 ? -1 : rawExplicit;
    const restSign=contact._restBendSign===-1 || contact._restBendSign===1 ? contact._restBendSign : null;
    const kneeSign=explicitSign!==null ? explicitSign : (isAvian || isDigitigrade) ? -1 : restSign!==null ? restSign : 1;
    const kneeGain=(isAvian || isDigitigrade) ? 1.15 : 1.55;
    const stanceCushion=kneeSign*amplitude*((isAvian || isDigitigrade) ? 0.12 : 0.24)*Math.sin(Math.PI*u);
    const knee=stance?stanceCushion:kneeSign*amplitude*kneeGain*Math.sin(Math.PI*u);
    const arc=stance?2*u-1:1+2*((1-duty)*u-ease(u))/duty;
    const pitch=reach*arc-(isAvian || isDigitigrade ? 0.35 : 0.5)*knee-lean;
    rotation[chain[0]]=[pitch,0,0];
    rotation[chain[1]]=[knee,0,0];
    const ankleRoll=(!isAvian && !isDigitigrade && stance) ? 0.14*amplitude*(1-2*u) : 0;
    if (chain.length>2) rotation[chain.at(-1)]=[-pitch-knee-lean+ankleRoll,0,0];
    if (!isAvian) {
      const fixed=occupied.has(id);
      const arm='arm_'+id;
      const clearZ=fixed ? 0 : (id==='L' ? -0.05 : 0.05)*(0.4+0.6*amplitude);
      const armPitch=fixed ? -.18 : -.9*pitch;
      const elbowPump=fixed ? -.92 : -amplitude*(.42+.5*running)-0.12*Math.max(0,-armPitch);
      rotation[arm+'_upper']=[armPitch,0,clearZ];
      rotation[arm+'_lower']=[elbowPump,0,0];
    }
  }
  const twist=.16*amplitude*Math.cos(2*Math.PI*phase);
  const roll=.085*amplitude*Math.sin(2*Math.PI*(phase+.06));
  rotation.pelvis=[lean,twist,-.45*roll];
  rotation.torso=[.11*running,-2*twist,roll];
  return {pose:{mainDelta:[0,0,0],rotation},feet};
}
