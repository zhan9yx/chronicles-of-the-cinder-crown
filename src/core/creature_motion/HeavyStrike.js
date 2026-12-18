import { poseFrame } from './ContactSolve.js';

function smooth(t) {
  const u=Math.max(0,Math.min(1,t));
  return u*u*(3-2*u);
}

/** S8: HeavyStrike rearing paw-swipe is restricted to bear/heavy-paw predators (never horned/tusked ungulates). */
export function isHeavyPawEligible(fit, dna) {
  if (fit?.preset !== 'heavy') return false;
  if (dna?.hasHorns === true) return false;
  if (dna?.attackStyle !== undefined) return dna.attackStyle === 'bear_maul';
  if (dna?.idle === 'graze') return false;
  return true;
}

/** One absolute action clock. The caller controls looping and game effects.
 * Use the stance topology for limb selection and mirror local yaw and roll.
 */
export function sampleHeavyStrike({fit,side,elapsed,dna,pose,joints}) {
  const {windup:w,strike:s,recovery:r}=dna;
  if (!['L','R'].includes(side) || !isHeavyPawEligible(fit, dna) ||
      !['FL','FR','BL','BR'].every(id=>fit.contacts.some(c=>c.id===id))) {
    throw TypeError('Expected a heavy-paw stance and a lead side');
  }
  if (![w,s,r].every(t=>Number.isFinite(t) && t>0) || !Number.isFinite(elapsed) || elapsed<0) {
    throw RangeError('Invalid strike time');
  }
  const stage=elapsed<w?'windup':elapsed<w+s?'strike':elapsed<w+s+r?'recovery':'done';
  const wind=elapsed/w, swing=(elapsed-w)/s, settle=(elapsed-w-s)/r;
  const sign=side==='L'?-1:1;
  // Shift back before lifting. The forefeet reacquire their load only after
  // the return arc has put the shoulders back over them.
  const transfer=smooth(wind/.34)*(1-smooth(settle));
  const rise=smooth((wind-.34)/.66)*(1-smooth(swing));
  const down=smooth(swing)*(1-smooth(settle/.78));
  const air=smooth((wind-.12)/.22)*(1-smooth((settle-.74)/.26));
  const feet=fit.contacts.map(({id})=>{
    const weight=id.startsWith('F')?1-air:1;
    return {id,stance:weight>0,weight};
  });
  if (elapsed===0 || stage==='done') return {pose,feet,stage};
  const mainDelta=pose.mainDelta.slice(), rotation={...pose.rotation};
  const frame=joints && poseFrame({joints,pose});
  const front=fit.contacts.find(c=>c.id==='F'+side);
  const rear=fit.contacts.find(c=>c.id==='B'+side);
  const main=frame?.main?.id??(['pelvis','body','torso','chest'].find(k=>Object.hasOwn(rotation,k))??'pelvis');
  const chest=frame ? frame.nodes[front.chain[0]].parent.id : 'torso';
  const span=frame ? rear.chain.slice(1).reduce((m,k)=>m+frame.nodes[k].pivot.length(),Math.hypot(...rear.at)) : .55;
  function turn(id,pitch,yaw,roll) {
    const [x,y,z]=rotation[id]??[0,0,0];
    rotation[id]=[x+pitch,y+yaw,z+roll];
  }
  mainDelta[0]-=sign*.035*span*transfer;
  mainDelta[1]+=span*(-.025*transfer+.065*rise-.01*down);
  mainDelta[2]+=span*(-.18*transfer+.15*down);
  turn(main,-.46*rise-.085*transfer,sign*(.08*rise-.09*down),sign*(.06*rise-.09*down));
  if (chest && chest!==main) turn(chest,-.19*rise-.015*down,sign*(.13*rise-.16*down),0);
  for (const {id,chain} of fit.contacts) {
    if (id.startsWith('B')) {
      turn(chain[0],.47*rise-.1*transfer,0,0);
      turn(chain[1],.15*transfer,0,0);
    } else if (id==='F'+side) {
      turn(chain[0],-.86*rise-.32*down,sign*(.38*rise-.31*down),sign*(.35*rise-.12*down));
      turn(chain[1],.56*rise+.07*down,0,0);
      if (chain.length>2) turn(chain.at(-1),.28*rise+.36*down,0,0);
    } else {
      turn(chain[0],-.32*rise-.08*down,0,-sign*.13*rise);
      turn(chain[1],.55*rise,0,0);
    }
  }
  const next={mainDelta,rotation};
  return {pose:joints?poseFrame({joints,pose:next}).result():next,feet,stage};
}
