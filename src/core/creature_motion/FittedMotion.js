import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { commitJoint } from './JointConstraints.js';
import { resolveSupportTargets, surfaceNormal } from './SupportTargets.js';
import { poseWorldByBone, solveGroundPose } from './ContactSolve.js';
import { solveForage } from './ForagePose.js';
import { sampleHeavyStrike } from './HeavyStrike.js';
import { advanceStride } from './StrideClock.js';
import { sampleGait } from './GaitLibrary.js';
import { sampleBipedSwing } from './BipedSwing.js';
import { samplePosture } from './PostureCycle.js';
import { sampleGelCycle } from './GelCycle.js';
import { variantNames } from './MotionVariants.js';

const moving=new Set(['walk','run','backstep','prowl','trot','gallop']);
const resting=new Set(['idle','graze','roar','guard','forage','alert']);
const posture=new Set(['crouch','sit','lie_down']);
const identity=new Matrix4().elements;
const up=[0,1,0];
const studioFloor=([x,,z])=>({at:[x,0,z],normal:up});
const xyz=p=>[p.x,p.y,p.z];
const point=(v,m)=>new Vector3().fromArray(v).applyMatrix4({elements:m});
const axes=['x','y','z'];
const fraction=t=>t-Math.floor(t);

function readPose(nodes,main) {
  const mainDelta=axes.map(k=>main.position[k]-main.pivotLocal[k]);
  const rotation=Object.create(null);
  for (const j of nodes) rotation[j.name]=xyz(j.rotation);
  return {mainDelta,rotation};
}

function publish(nodes,pose) {
  for (const j of nodes) {
    const r=pose.rotation[j.name];
    for (let i=0;i<3;i++) {
      const k=axes[i];
      j.rotation[k]=r[i];
      if (j.main) j.position[k]=j.pivotLocal[k]+pose.mainDelta[i];
    }
    commitJoint(j);
  }
}

// Coordinates are in actor metres. Only the studio uses a virtual moving
// walkway. In the world the absolute actor transform supplies skipped travel.
function stepClock(last,t,clip,params,strideM,hz,initial) {
  const previous=last?.clip;
  const actor=params.actorWorld;
  const travel=moving.has(clip);
  const dt=last?t-last.t:0;
  const reset=!last || dt<0 || params.resetMotion || !!actor!==!!last.world;
  const speed=travel ? (params.speedMps ?? strideM*hz*
    (clip==='run'||clip==='gallop'?1.85:clip==='backstep'?-.75:clip==='prowl'?.56:1)) : 0;
  const dx=actor && last?.world?actor[12]-last.world[12]:0;
  const dz=actor && last?.world?actor[14]-last.world[14]:0;
  const jump=reset || Math.hypot(dx,dz)>Math.max(2*strideM,Math.abs(speed*dt)*2);
  const delta=actor ? (jump?0:Math.hypot(dx,dz)*(dx*actor[8]+dz*actor[10]<0?-1:1)) :
    speed*(reset?t:dt);
  const {cycle,phase}=advanceStride({cycle:jump?initial:last.cycle,distanceM:delta,strideM,clip,previousClip:previous});
  const belt=actor || !travel?0:(jump?0:last.belt)+delta;
  const world=actor?Array.from(actor):null;
  const actorWorld=world??(belt?new Matrix4().makeTranslation(0,0,belt).elements:identity);
  const changed=jump || previous!==clip || dt>.25 || (last && Math.abs(last.cycle-cycle)>.25);
  return {t,clip,cycle,phase,speed,world,belt,actorWorld,previous:changed?undefined:last.locks};
}

function gelPass({fit,joints,main,pose,actorWorld,clip,heightM,t,sampleGround}) {
  const base=fit.contacts[0];
  if (base.chain[0]!==main.name) throw TypeError('Gel contact must belong to main');
  // Keep the rigid hierarchy in bind at the base. Gel action and shader share
  // this pivot, so a floating preset cannot add a second bob to the membrane.
  pose.mainDelta=[0,0,0];
  pose.rotation[main.name]=[0,0,0];
  const bind=poseWorldByBone({joints,pose,actorWorld});
  const m=bind[main.name], origin=point(base.at,m);
  const floor=sampleGround?.(origin.toArray());
  const normal=floor?.normal??up;
  const cycle=sampleGelCycle({phase:fraction(t*(clip==='run'?1.8:clip==='idle'?.52:1)),heightM,
    clip,contact:!!floor,normal});
  const inv=new Matrix4().fromArray(m).invert();
  const target=point(floor?.at??origin.toArray(),identity).add(new Vector3().fromArray(cycle.offsetM)).applyMatrix4(inv);
  const n=surfaceNormal(normal).transformDirection(inv);
  const q=new Quaternion().setFromUnitVectors(surfaceNormal(base.up),n);
  const scale=new Vector3().fromArray(cycle.scale);
  pose.mainDelta=target.sub(new Vector3().fromArray(base.at).multiply(scale).applyQuaternion(q)).toArray();
  pose.rotation[main.name]=xyz(new Euler().setFromQuaternion(q));
  main.scale={x:scale.x,y:scale.y,z:scale.z};
  return {cycle,stage:cycle.stage,pose,ground:floor??null};
}

// One instance per real handle or scene clone. Never change the world entity,
// inventory or animation clock. Named motions remain model capabilities only.
export function createFittedMotion({fit,nodes,bounds,variants}) {
  if (!fit) return;
  const joints=Object.fromEntries(nodes.map(j=>[j.name,j]));
  const main=nodes.find(j=>j.main);
  if (!main) throw TypeError('Missing translating joint for motionFit');
  const heightM=bounds.max.y-bounds.min.y;
  const limb=fit.contacts[0];
  const legM=limb.chain.slice(1).reduce((s,k)=>s+Math.hypot(...xyz(joints[k].pivotLocal)),Math.hypot(...limb.at));
  const standing=fit.contacts.map(({id})=>({id,stance:true,weight:1}));
  const humanoid=fit.preset==='humanoid';
  const anchor=fit.anchors.find(a=>a.id==='muzzle');
  let last,state;
  return {
    get state(){return state;},
    finish(t,clip,params,dna,elapsed,initial=0) {
      // Heavy feet stay planted longer. Limit the default sweep so the hips
      // can cross the stance without demanding extension beyond both links.
      const runStride=fit.preset==='heavy'?1.85:2.15;
      const strideM=params.strideM??Math.max(.1,legM*(clip==='run'||clip==='gallop'?runStride:1.2));
      const clock=stepClock(last,t,clip,params,strideM,dna.strideHz,initial);
      const {phase,actorWorld,speed:speedMps}=clock;
      const sampleGround=params.sampleGround===undefined && !clock.world?studioFloor:params.sampleGround;
      const info={t,clip,phase,actorWorld,supports:[],residuals:[]};
      let pose=readPose(nodes,main);
      const input={fit,joints,actorWorld};
      if (fit.preset==='gel') {
        const result=gelPass({...input,main,pose,clip,heightM,t,sampleGround});
        pose=result.pose;
        info.gel=result.cycle;
        info.stage=result.stage;
        info.ground=result.ground;
      } else if (humanoid && posture.has(clip)) {
        const result=samplePosture({fit,joints,pose,key:clip,stage:params.stage??'enter',
          u:params.u??Math.min(1,elapsed/.75),surface:params.surface});
        if (result.ok===false) info.reason=result.reason;
        else {
          pose=result.pose;
          const {supports,next}=resolveSupportTargets({fit,phase:result.supports,
            worldByBone:poseWorldByBone({...input,pose}),sampleGround,previous:clock.previous});
          info.supports=supports;
          clock.locks=next;
          // A chair or bed fixes the trunk. In a squat the soles own the
          // height even through the return to a breathing standing pose.
          const planted=solveGroundPose({...input,pose,supports,allowMain:clip==='crouch'});
          info.residuals=planted.residuals;
          pose=planted.pose;
        }
      } else {
        const heavy=fit.preset==='heavy' && ['attack','attack_claw_l','attack_claw_r'].includes(clip);
        const browse=clip==='graze' && anchor && variants?.browseAt;
        const planted=humanoid && (clip==='attack' || Object.hasOwn(variantNames,clip));
        let feet=resting.has(clip)||planted||(clip==='sleep' && variants?.hearing)?standing:null;
        if (moving.has(clip)) {
          const step=humanoid?sampleBipedSwing({fit,phase,speedMps,legM,strideM,occupiedHands:params.occupiedHands}):
            sampleGait({fit,phase,speedMps,strideM,legM,clip,lead:params.lead});
          for (const [key,angles] of Object.entries(step.pose.rotation)) {
            if (joints[key]) pose.rotation[key]=angles;
          }
          if (variants?.handAction) {
            // Integrated props follow the forearm. A free-running arm curl
            // would fold them through the head or the opposite shoulder.
            const swing=Math.sin(phase*2*Math.PI);
            pose.rotation.arm_R_upper=[-.15+.08*swing,0,.13];
            pose.rotation.arm_R_lower=[.16-.05*swing,0,0];
            if (variants.shield) {
              pose.rotation.arm_L_upper=[-.18-.07*swing,0,-.1];
              pose.rotation.arm_L_lower=[-.08,0,0];
            }
          }
          pose.mainDelta=step.pose.mainDelta;
          feet=step.feet;
        } else if (heavy) {
          const strike=sampleHeavyStrike({fit,pose,joints,side:clip.endsWith('_r')?'R':'L',elapsed,dna});
          pose=strike.pose;
          feet=strike.feet;
          info.stage=strike.stage;
        }
        if (feet) {
          // The deer braces slightly fore and aft before lowering its head.
          // Probe those footprints in actor space once, then lock the patches.
          let stance=pose;
          if (browse) {
            stance={mainDelta:[0,0,0],rotation:{}};
            for (const {chain,id} of fit.contacts) {
              const tilt=id.startsWith('F')?-.074:.074;
              stance.rotation[chain[0]]=[tilt,0,0];
              stance.rotation[chain.at(-1)]=[-tilt,0,0];
            }
          }
          const worldByBone=poseWorldByBone({...input,pose:stance});
          const {supports,next}=resolveSupportTargets({fit,phase:feet,worldByBone,sampleGround,previous:clock.previous});
          clock.locks=next;
          info.supports=supports;
          if (clip==='graze' && anchor) {
            const ground=sampleGround?.(browse && !clock.world?browse:point(anchor.at,worldByBone[anchor.bone]).toArray());
            const food=params.forageTarget??(!clock.world && ground?
              {at:ground.at.map((v,i)=>v+ground.normal[i]*(browse?.[1]??.06)),normal:ground.normal}:null);
            const result=solveForage({...input,pose,supports,target:food?.at,normal:food?.normal,
              browseTime:browse?elapsed:undefined});
            pose=result.pose;
            info.forage={reachable:result.reachable,residualM:result.residualM,target:food?.at};
            if (result.stage) info.stage=result.stage;
          }
          // Stance load can fade without sliding the sole across a fixed patch.
          // Force transfer and geometric constraints are separate, including
          // the last instant before a heavy forepaw leaves the ground.
          const constraints=supports.map(row=>row.stance && row.weight>0 ?
            {...row,weight:1}:row);
          const result=solveGroundPose({...input,pose,supports:constraints,allowMain:!info.forage?.target ||
            (!!browse && info.stage!=='browse'),
            clearSwing:moving.has(clip)||heavy});
          pose=result.pose;
          info.residuals=result.residuals;
        }
      }
      publish(nodes,pose);
      // Read back the constrained pose. A scaled gel has a non-rigid world
      // matrix, so carry its deformation separately from the joint frames.
      info.worldByBone=poseWorldByBone({...input,pose});
      if (info.forage?.residualM!=null) {
        const muzzle=point(anchor.at,info.worldByBone[anchor.bone]);
        info.forage.residualM=muzzle.distanceTo(new Vector3(...info.forage.target));
        info.forage.reachable &&= info.forage.residualM<=.001;
      }
      state=info;
      // Drop the previous support set instead of retaining a history chain.
      last=clock;
    },
  };
}
