import { poseFrame } from './ContactSolve.js';

function smooth(t) {
  const u=Math.max(0,Math.min(1,t));
  return u*u*(3-2*u);
}

/** HeavyStrike rearing claw-maul is enabled for heavy AND plantigrade bear predators (never horned/tusked ungulates). */
export function isHeavyPawEligible(fit, dna) {
  const preset = fit?.preset;
  if (preset !== 'heavy' && preset !== 'plantigrade') return false;
  if (dna?.hasHorns === true) return false;
  if (dna?.attackStyle !== undefined) return dna.attackStyle === 'bear_maul';
  if (preset === 'plantigrade') return dna?.clade === 'ursine' || dna?.subClade === 'bear';
  if (dna?.idle === 'graze') return false;
  return true;
}

/** One absolute action clock. The caller controls looping and game effects.
 * Dramatic bear rear-up onto hind legs -> explosive forward lunge & sweeping forepaw claw swipe -> heavy all-fours settle.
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
  const wind=Math.min(1,elapsed/w);
  const swing=Math.max(0,Math.min(1,(elapsed-w)/s));
  const settle=Math.max(0,Math.min(1,(elapsed-w-s)/r));
  const sign=side==='L'?-1:1;

  // Phase envelopes:
  // 1) transfer & rear: shift weight over hind pillars and pitch torso strongly upright (~56 deg combined)
  // 2) lunge: explosive forward downward surge & wide diagonal claw slash across centerline
  // 3) absorb: heavy all-fours landing weight absorption & smooth settle to grounded stance
  const transfer=smooth(wind/.28)*(1-smooth(settle));
  const rear=smooth(wind/.82)*(1-smooth(swing/.76));
  const lunge=smooth(swing)*(1-smooth(settle/.76));
  const swipePeak=Math.sin(Math.PI*Math.max(0,Math.min(1,swing)));
  const absorb=smooth(settle/.32)*(1-smooth((settle-.32)/.68));
  const air=smooth((wind-.08)/.22)*(1-smooth((settle-.58)/.42));

  const feet=fit.contacts.map(({id})=>{
    const weight=id.startsWith('F')?1-air:1;
    return {id,stance:weight>0,weight};
  });
  if (elapsed===0 || stage==='done') return {pose,feet,stage};
  const mainDelta=pose.mainDelta.slice(), rotation={...pose.rotation};
  const frame=joints && poseFrame({joints,pose});
  const front=fit.contacts.find(c=>c.id==='F'+side);
  const rearLeg=fit.contacts.find(c=>c.id==='B'+side);
  const main=frame?.main?.id??(['pelvis','body','torso','chest'].find(k=>Object.hasOwn(rotation,k))??'pelvis');
  const chest=frame ? frame.nodes[front.chain[0]].parent.id : 'torso';
  const span=frame ? rearLeg.chain.slice(1).reduce((m,k)=>m+frame.nodes[k].pivot.length(),Math.hypot(...rearLeg.at)) : .55;

  function turn(id,pitch,yaw,roll) {
    const [x,y,z]=rotation[id]??[0,0,0];
    rotation[id]=[x+pitch,y+yaw,z+roll];
  }

  // Pelvis translation: shift back over hind paws while rearing, then surge forward on swipe and absorb landing
  mainDelta[0]-=sign*.045*span*transfer;
  mainDelta[1]+=span*(-.02*transfer+.13*rear-.025*lunge-.045*absorb);
  mainDelta[2]+=span*(-.14*rear+.28*lunge+.06*absorb);

  // Pelvis + torso rear strongly upright (~ -0.98 rad combined), then lunge forward with muscular yaw twist
  turn(main,-.62*rear+.10*lunge+.05*absorb,sign*(-.16*rear+.24*lunge),sign*(-.08*rear+.11*lunge));
  if (chest && chest!==main) {
    turn(chest,-.36*rear+.16*lunge+.04*absorb,sign*(-.28*rear+.48*lunge),sign*(-.06*rear+.08*lunge));
  }

  // Counter-pitch head forward to glare at target and gape jaw wide in a roar
  if (joints?.neck || joints?.neck_0 || Object.hasOwn(rotation,'neck') || Object.hasOwn(rotation,'neck_0')) {
    const nk=joints?.neck?'neck':joints?.neck_0?'neck_0':Object.hasOwn(rotation,'neck')?'neck':'neck_0';
    turn(nk,.20*rear-.08*lunge,sign*(.10*rear-.12*lunge),0);
  }
  if (joints?.head || Object.hasOwn(rotation,'head')) {
    turn('head',.44*rear-.14*lunge,sign*(.18*rear-.22*lunge),0);
  }
  if (joints?.jaw || Object.hasOwn(rotation,'jaw')) {
    const roarEnv=Math.max(rear,0.85*lunge);
    turn('jaw',.58*roarEnv,0,0);
  }

  for (const {id,chain} of fit.contacts) {
    if (id.startsWith('B')) {
      // Hind legs counter-pitch forward at hips and bend slightly so they stand like sturdy pillars on y=0
      turn(chain[0],.60*rear-.12*lunge,0,0);
      turn(chain[1],-.18*rear-.14*absorb,0,0);
    } else if (id==='F'+side) {
      // Primary striking forepaw raises high & wide on rear-up, then reaches forward & slashes diagonally across centerline!
      turn(chain[0],-1.16*rear-.78*swipePeak+.18*absorb,sign*(-.34*rear+.62*swipePeak),sign*(.46*rear-.44*swipePeak));
      turn(chain[1],.62*rear+.22*swipePeak,0,0);
      if (chain.length>2) turn(chain.at(-1),.34*rear+.42*swipePeak,0,0);
    } else {
      // Opposite forepaw lifts & flares wide for balance during rear-up, then plants forward to brace the lunge
      turn(chain[0],-.96*rear-.16*lunge,sign*(.14*rear),-sign*(.42*rear-.10*lunge));
      turn(chain[1],.58*rear+.18*lunge,0,0);
      if (chain.length>2) turn(chain.at(-1),.24*rear+.12*lunge,0,0);
    }
  }
  const next={mainDelta,rotation};
  return {pose:joints?poseFrame({joints,pose:next}).result():next,feet,stage};
}
