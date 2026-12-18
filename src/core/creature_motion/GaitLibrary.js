import { strideIncrement } from './StrideClock.js';

const turn = 2*Math.PI;
const mix = (a,b,t) => a+(b-a)*t;
const ease = x => {
  const t = Math.min(1,Math.max(0,x));
  return t*t*(3-2*t);
};

// Touchdown times are fractions of a complete stride. At a walk each hind
// footprint precedes the forefoot on the same side. Trotting pairs diagonals.
const walk = {BL:0,FL:.25,BR:.5,FR:.75};
const trot = {BL:0,FL:.5,BR:.5,FR:0};
const duties = {
  ungulate:[.64,.48,.275], canid:[.62,.46,.21],
  plantigrade:[.69,.55,.35], heavy:[.77,.64,.46],
};

function touchdown(id,lead,rotary) {
  const leading = id[1]===lead;
  // Dogs change the lead between hind and fore pairs. Their short contact
  // leaves two flights, extended after hind push-off, collected after fore.
  if (rotary) return id[0]==='B' ? (leading?0:.095) : (leading?.56:.46);
  return id[0]==='B' ? (leading?.12:0) : (leading?.505:.375);
}

function footfall(phase,start,duty) {
  const q = phase-start-Math.floor(phase-start);
  const stance = q<duty;
  const weight = ease(Math.min(q,duty-q)/.075);
  const u = stance ? q/duty : (q-duty)/(1-duty);
  // Swing returns along a cubic with the same joint velocity on both sides
  // of toe-off and touchdown. Flexion vanishes before the sole takes load.
  const arc = stance ? 2*u-1 : 1+2*((1-duty)*u-ease(u))/duty;
  return {stance,weight,arc,flex:stance?0:Math.sin(Math.PI*u),since:q-duty,until:1-q};
}

function resolveLegBendSign(contact, fit) {
  if (contact.bendSign === -1 || contact.bendSign === 1) return contact.bendSign;
  if (typeof fit.bendSign === 'number' && (fit.bendSign === -1 || fit.bendSign === 1)) return fit.bendSign;
  const byId = fit.bendSign && typeof fit.bendSign === 'object' ? fit.bendSign[contact.id] : undefined;
  if (byId === -1 || byId === 1) return byId;
  if (contact._restBendSign === -1 || contact._restBendSign === 1) return contact._restBendSign;
  return contact.id[0] === 'F' ? -1 : 1;
}

/** Absolute bind-relative targets. Support solving and joint limits follow. */
export function sampleGait({fit,clip,phase,speedMps,strideM,legM,lead='L'}) {
  if (!Object.hasOwn(duties,fit?.preset) || !Array.isArray(fit.contacts) ||
      fit.contacts.length!==4 || !['L','R'].includes(lead)) throw TypeError('Invalid quadruped fit or lead');
  if (![phase,speedMps].every(Number.isFinite) || phase<0 || phase>1)
    throw RangeError('Invalid gait phase or speed');
  const frequency = Math.abs(strideIncrement(speedMps,strideM,clip));
  const moving = frequency>0;
  const gallop = clip==='gallop'?1:clip==='run'?ease((frequency-1.2)/.7):0;
  const slow = !['run','trot','gallop'].includes(clip);
  const rotary = fit.preset==='canid';
  const [walking,trotting,running] = duties[fit.preset];
  const duty = slow ? walking : mix(trotting,running,gallop);
  const drive = moving ? ease(frequency/.6) : 0;
  if (legM!=null && (!Number.isFinite(legM) || legM<=0)) throw RangeError('Invalid gait leg length');
  // Stance sweeps half the planted travel on either side of the hip. Swing
  // flexion is independent, so short contacts do not erase the running tuck.
  const tuck = drive*(slow?1.06:mix(1.14,1.18,gallop));
  const rotation = {}, feet = [];
  const seen = new Set();
  let sinceLift=1, untilLand=1;
  for (const contact of fit.contacts) {
    const {id,chain,at} = contact;
    if (!Object.hasOwn(walk,id) || seen.has(id) || !Array.isArray(chain) || chain.length<2)
      throw TypeError('Invalid leg contact');
    seen.add(id);
    const end = touchdown(id,lead,rotary);
    const delta = end-trot[id];
    const start = slow ? walk[id] : trot[id]+(delta-Math.round(delta))*gallop;
    const {stance,weight,arc,flex,since,until} = footfall(phase,start,duty);
    sinceLift=Math.min(sinceLift,since);
    untilLand=Math.min(untilLand,until);
    feet.push({id,stance:!moving || stance,weight:moving?weight:1});
    const span=legM && chain.length>2 && at ? legM-Math.hypot(...at) : legM;
    const ratio=span>0 ? strideM/span : slow?1.2:2.15;
    const reach=drive*Math.asin(Math.min(.52,ratio*duty/2));
    // Respect each leg's anatomical bendSign (explicit or sculpted bind-pose pole).
    const bendSign = resolveLegBendSign(contact, fit);
    const bend = tuck*flex*bendSign*(id[0]==='F' ? .95 : 1.14);
    const pitch = reach*arc-.49*bend;
    rotation[chain[0]]=[pitch,0,0];
    rotation[chain[1]]=[bend,0,0];
    // An embedded sole has no independent ankle. Leave it to the chain solver.
    if (chain.length>2) rotation[chain.at(-1)]=[-(pitch+bend),0,0];
  }
  const wave = Math.cos(turn*(phase-.88));
  const flexion = drive*gallop*(rotary?.17:.055)*wave;
  const transfer = drive*Math.sin(turn*phase)*.035;
  const roll = drive*Math.sin(turn*(phase+.125))*(slow?.038:.055);
  rotation.pelvis=[-.55*flexion,transfer,-.4*roll];
  rotation.torso=[flexion,-transfer,roll];
  // The intersection of all four swing intervals is the unsupported arc.
  // Only this part of the cycle receives ballistic lift.
  const lift = sinceLift>0 && moving ? 4.905*sinceLift*untilLand*drive/Math.max(.6,frequency)**2 : 0;
  return {pose:{mainDelta:[0,lift,0],rotation},feet};
}
