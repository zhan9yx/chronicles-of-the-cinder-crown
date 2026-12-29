import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { commitJoint } from './JointConstraints.js';
import { resolveSupportTargets, surfaceNormal } from './SupportTargets.js';
import { poseWorldByBone, solveGroundPose } from './ContactSolve.js';
import { solveForage } from './ForagePose.js';
import { isHeavyPawEligible, sampleHeavyStrike } from './HeavyStrike.js';
import { advanceStride } from './StrideClock.js';
import { sampleGait } from './GaitLibrary.js';
import { sampleBipedSwing } from './BipedSwing.js';
import { samplePosture } from './PostureCycle.js';
import { sampleGelCycle } from './GelCycle.js';
import { variantNames } from './MotionVariants.js';
import { compileSupportMesh } from './MotionGroundSupport.js';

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
const empty=Object.freeze({});
const emptyList=Object.freeze([]);
const muzzleIds=Object.freeze(['muzzle']);
const dangerousKeys=new Set(['__proto__','constructor','prototype']);
const forbiddenAliasPairs=new Set([
  'saddle->seat','mount->seat','rider_seat->seat','saddle.mount->seat','mount.saddle->seat',
]);
const hasOwn=(o,k)=>o!=null && Object.prototype.hasOwnProperty.call(o,k);

function isPlainRecord(value) {
  if (value===null || typeof value!=='object' || Array.isArray(value)) return false;
  if (typeof value.then==='function') return false;
  const proto=Object.getPrototypeOf(value);
  return proto===Object.prototype || proto===null;
}

function validateAnchorAliases(raw) {
  if (raw===undefined || raw===null) return {ok:true,map:null};
  if (!isPlainRecord(raw)) return {ok:false,reason:'invalid_anchor_aliases'};
  for (const key of dangerousKeys) {
    if (hasOwn(raw,key)) return {ok:false,reason:'dangerous_key'};
  }
  for (const [from,to] of Object.entries(raw)) {
    if (dangerousKeys.has(from) || dangerousKeys.has(to)) return {ok:false,reason:'dangerous_key'};
    if (typeof from!=='string' || typeof to!=='string') return {ok:false,reason:'invalid_anchor_aliases'};
    if (forbiddenAliasPairs.has(from+'->'+to)) return {ok:false,reason:'disallowed_anchor_alias'};
  }
  return {ok:true,map:raw};
}

function resolveAnchor(anchors,ids,aliasMap) {
  if (!Array.isArray(anchors) || anchors.length===0) return null;
  for (const id of ids) {
    const exact=anchors.find(a=>a && a.id===id);
    if (exact) return exact;
  }
  if (aliasMap) {
    for (const id of ids) {
      const aliased=anchors.find(a=>a && typeof a.id==='string' && !dangerousKeys.has(a.id) &&
        hasOwn(aliasMap,a.id) && aliasMap[a.id]===id && !forbiddenAliasPairs.has(a.id+'->'+id));
      if (aliased) return aliased;
    }
  }
  return null;
}

function clonePose(pose) {
  const rotation=Object.create(null);
  for (const [k,v] of Object.entries(pose.rotation)) {
    rotation[k]=v?[v[0],v[1],v[2]]:[0,0,0];
  }
  return {mainDelta:[pose.mainDelta[0],pose.mainDelta[1],pose.mainDelta[2]],rotation};
}

function readPose(nodes,main) {
  const mainDelta=axes.map(k=>main.position[k]-main.pivotLocal[k]);
  const rotation=Object.create(null);
  for (const j of nodes) rotation[j.name]=j.name==='root'?[0,0,0]:xyz(j.rotation);
  return {mainDelta,rotation};
}

function publish(uniqueNodes,pose,fit=null) {
  const preset=fit?.preset??'';
  const isArachnid=preset==='arachnid';
  const isAvianOrDig=preset==='avian' || preset==='digitigrade_biped';
  for (let idx=0;idx<uniqueNodes.length;idx++) {
    const j=uniqueNodes[idx];
    if (j.name==='root') {
      j.rotation.x=j.rotation.y=j.rotation.z=0;
      if (j.pivotLocal) {
        j.position.x=j.pivotLocal.x;
        j.position.y=j.pivotLocal.y;
        j.position.z=j.pivotLocal.z;
      }
      commitJoint(j);
      continue;
    }
    const r=pose.rotation[j.name];
    for (let i=0;i<3;i++) {
      const k=axes[i];
      const angle=r?r[i]:0;
      j.rotation[k]=Number.isFinite(angle)?angle:0;
      if (j.main) {
        const delta=pose.mainDelta[i];
        j.position[k]=j.pivotLocal[k]+(Number.isFinite(delta)?delta:0);
      }
    }
    if (!isArachnid && /^leg_(?:F|B)?[LR]_lower/.test(j.name) && (j.pivotLocal?.y ?? 0) <= 0.05) {
      const lim = j.limits?.rx;
      const sign = lim && lim[0]===0 && lim[1]>0 ? 1
        : lim && lim[1]===0 && lim[0]<0 ? -1
        : /^leg_F[LR]_lower/.test(j.name) ? 1
        : /^leg_B[LR]_lower/.test(j.name) ? -1
        : isAvianOrDig ? -1 : 1;
      if (sign>0 && j.rotation.x<0) j.rotation.x=0;
      else if (sign<0 && j.rotation.x>0) j.rotation.x=0;
    } else if (isArachnid && /^leg_.*_lower/.test(j.name) && j.rotation.x<0) {
      j.rotation.x=0;
    }
    commitJoint(j);
  }
}

// Coordinates are in actor metres. Only the studio uses a virtual moving
// walkway. In the world the absolute actor transform supplies skipped travel.
function stepClock(last,t,clip,params,strideM,nominalSpeedMps,initial) {
  const previous=last?.clip;
  const actor=params.actorWorld;
  const travel=moving.has(clip);
  const dt=last?t-last.t:0;
  const reset=!last || dt<0 || params.resetMotion || !!actor!==!!last.world;
  const speed=travel ? (params.speedMps??nominalSpeedMps) : 0;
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
  const rate=clip==='run'?1.8:clip==='attack_charge'?1.55:clip==='attack'?1.2:
    (clip==='flee'||clip==='flee_panic'||clip==='cower_scurry_flee'||clip==='stotting_flee'||clip==='stotting_flee_leap'||clip==='rout'||clip==='retreat')?1.65:
    clip==='idle'?.52:1;
  const cycle=sampleGelCycle({phase:fraction(t*rate),heightM,
    clip,contact:!!floor,normal});
  const inv=new Matrix4().fromArray(m).invert();
  const target=point(floor?.at??origin.toArray(),identity).add(new Vector3().fromArray(cycle.offsetM)).applyMatrix4(inv);
  const n=surfaceNormal(normal).transformDirection(inv);
  const q=new Quaternion().setFromUnitVectors(surfaceNormal(base.up),n);
  const scale=new Vector3().fromArray(cycle.scale);
  pose.mainDelta=target.sub(new Vector3().fromArray(base.at).multiply(scale).applyQuaternion(q)).toArray();
  pose.rotation[main.name]=xyz(new Euler().setFromQuaternion(q));
  if (main.scale && typeof main.scale.set === 'function') main.scale.set(scale.x, scale.y, scale.z);
  else if (main.scale && typeof main.scale === 'object') { main.scale.x = scale.x; main.scale.y = scale.y; main.scale.z = scale.z; }
  else main.scale = { x: scale.x, y: scale.y, z: scale.z };
  return {cycle,stage:cycle.stage,pose,ground:floor??null};
}

// One instance per real handle or scene clone. Never change the world entity,
// inventory or animation clock. Named motions remain model capabilities only.
export function createFittedMotion({fit,nodes,bounds,variants,anchorAliases:initialAliases}) {
  if (!fit) return;
  const joints=Object.fromEntries(nodes.map(j=>[j.name,j]));
  const uniqueNodes=[];
  const seenNodes=new Set();
  for (const j of nodes) {
    if (!seenNodes.has(j)) {
      seenNodes.add(j);
      uniqueNodes.push(j);
    }
  }
  const main=nodes.find(j=>j.main);
  if (!main) throw TypeError('Missing translating joint for motionFit');
  const heightM=bounds.max.y-bounds.min.y;
  const limb=fit.contacts[0];
  const legM=limb.chain.slice(1).reduce((s,k)=>s+Math.hypot(...xyz(joints[k].pivotLocal)),Math.hypot(...limb.at));
  const standing=fit.contacts.map(({id})=>({id,stance:true,weight:1}));
  const humanoid=fit.preset==='humanoid';
  const biped=humanoid || fit.preset==='avian' || fit.preset==='digitigrade_biped';
  const defaultMuzzle=fit.anchors.find(a=>a.id==='muzzle')??null;
  const isBasePreset = fit.preset==='gel' || fit.preset==='aquatic';
  // Calibrate foot contact vertical offsets against live bind pose when asset bounds sit on y=0.
  // Eliminates systematic static hover/sink on packs whose contact.at[1] drifts 20-45mm from y=0
  // (e.g. highland_wool_sheep +35mm, cattle +33mm, wild_boar +22mm).
  let activeFit = fit;
  if (!isBasePreset && bounds?.min && Math.abs(bounds.min.y) < 0.015 && fit.contacts.length > 0) {
    try {
      const bindWorld = poseWorldByBone({ joints, pose: { mainDelta: [0, 0, 0], rotation: {} }, actorWorld: identity });
      let needsCal = false;
      const calibrated = fit.contacts.map((c) => {
        const endM = bindWorld[c.chain.at(-1)];
        if (!endM) return c;
        const padY = point(c.at, endM).y;
        if (Number.isFinite(padY) && Math.abs(padY) > 0.004 && Math.abs(padY) < 0.12) {
          needsCal = true;
          const nextContact = { ...c, at: Object.freeze([c.at[0], c.at[1] - padY, c.at[2]]) };
          if (c._restBendSign !== undefined) {
            Object.defineProperty(nextContact, '_restBendSign', { value: c._restBendSign, enumerable: false });
          }
          if (c._restBendRad !== undefined) {
            Object.defineProperty(nextContact, '_restBendRad', { value: c._restBendRad, enumerable: false });
          }
          return Object.freeze(nextContact);
        }
        return c;
      });
      if (needsCal) {
        activeFit = Object.freeze({ ...fit, contacts: Object.freeze(calibrated) });
      }
    } catch {
      // Keep original fit if bind-pose probe cannot evaluate
    }
  }
  fit = activeFit;
  const footContacts=isBasePreset?emptyList:fit.contacts;
  const contactById=new Map(footContacts.map(c=>[c.id,c]));
  const anchorById=new Map(fit.anchors.map(a=>[a.id,a]));
  const loadedBones=new Set();
  const legBones=new Set();
  const footMeshes=new Map();
  for (const c of footContacts) {
    const foot=c.chain.at(-1);
    const mesh=compileSupportMesh(foot,joints[foot]?.buffers);
    if (mesh) footMeshes.set(foot,mesh);
    for (const boneName of c.chain) legBones.add(boneName);
    for (let parent=joints[c.chain[0]]?.parentId;parent && joints[parent];parent=joints[parent].parentId) {
      loadedBones.add(parent);
    }
  }
  let defaultAliasCheck=validateAnchorAliases(initialAliases);
  let last,state;
  const overlayContext={
    supports:emptyList,
    sampleGround:null,
    actorWorld:identity,
    feet:footContacts,
    moving:false,
    clip:'idle',
    fit,
    loadedBones,
    legBones,
  };
  return {
    get state(){return state;},
    setAnchorAliases(raw){
      defaultAliasCheck=validateAnchorAliases(raw);
      return defaultAliasCheck;
    },
    finish(t,clip,params,dna,elapsed,initial=0,options=empty) {
      const opts=options??empty;
      const safeParams=params??empty;
      const hasOverrideAliases=opts.anchorAliases!==undefined || safeParams.anchorAliases!==undefined;
      const aliasCheck=hasOverrideAliases
        ? validateAnchorAliases(opts.anchorAliases!==undefined?opts.anchorAliases:safeParams.anchorAliases)
        : defaultAliasCheck;
      const aliases=aliasCheck.ok?aliasCheck.map:null;
      const anchor=aliases?resolveAnchor(fit.anchors,muzzleIds,aliases):defaultMuzzle;
      // Heavy feet stay planted longer. Limit the default sweep so the hips
      // can cross the stance without demanding extension beyond both links.
      const runStride=fit.preset==='heavy'?1.85:2.15;
      const nominalStrideM=safeParams.strideM??Math.max(.1,legM*(clip==='run'||clip==='gallop'?runStride:1.2));
      // Shorten the humanoid run step to keep late stance within reach. Keep
      // nominal travel speed so the increased cadence retains suspension.
      const strideM=safeParams.strideM??(humanoid && clip==='run'?Math.max(.1,legM*1.8):nominalStrideM);
      const speedScale = clip === 'run' || clip === 'gallop' ? 1.85
        : clip === 'backstep' ? -0.75
        : clip === 'prowl' ? 0.56
        : 1;
      const nominalSpeedMps=nominalStrideM*dna.strideHz*speedScale;
      const clock=stepClock(last,t,clip,safeParams,strideM,nominalSpeedMps,initial);
      const {phase,actorWorld,speed:speedMps}=clock;
      const sampleGround=safeParams.sampleGround===undefined && !clock.world?studioFloor:safeParams.sampleGround;
      const info={t,clip,phase,actorWorld,supports:[],residuals:[]};
      if (!aliasCheck.ok) info.reason=aliasCheck.reason;
      let pose=readPose(nodes,main);
      const input={fit,joints,actorWorld,footMeshes};
      if (fit.preset==='gel') {
        const result=gelPass({...input,main,pose,clip,heightM,t,sampleGround});
        pose=result.pose;
        info.gel=result.cycle;
        info.stage=result.stage;
        info.ground=result.ground;
      } else if (humanoid && posture.has(clip)) {
        const safePostureBase=clonePose(pose);
        const result=samplePosture({fit,joints,pose,key:clip,stage:safeParams.stage??safeParams.phase??'enter',
          u:safeParams.u??Math.min(1,elapsed/.75),surface:safeParams.surface,
          anchorAliases:aliases,allowPreviewGauge:safeParams.allowPreviewGauge===true,
          maxResidualM:safeParams.maxResidualM});
        if (result.ok===false) info.reason=aliasCheck.ok?result.reason:aliasCheck.reason;
        else {
          pose=result.pose;
          if (result.residualM!==undefined) info.residualM=result.residualM;
          const {supports,next}=resolveSupportTargets({fit,phase:result.supports,
            worldByBone:poseWorldByBone({...input,pose}),sampleGround,previous:clock.previous});
          info.supports=supports;
          clock.locks=next;
          // A chair or bed fixes the trunk. In a squat the soles own the
          // height even through the return to a breathing standing pose.
          const planted=solveGroundPose({...input,pose,supports,allowMain:clip==='crouch'});
          info.residuals=planted.residuals;
          pose=planted.pose;
          const maxRes=safeParams.maxResidualM;
          const pStage=safeParams.stage??safeParams.phase??'enter';
          const pU=safeParams.u??Math.min(1,elapsed/.75);
          const atSeat=pStage==='hold' || (pStage==='enter' && pU>=1);
          if (maxRes!=null && atSeat && safeParams.surface?.at && (clip==='sit' || clip==='lie_down')) {
            const pAnchor=resolveAnchor(fit.anchors,[clip==='sit'?'seat':'back'],aliases);
            if (pAnchor) {
              const checked=poseWorldByBone({...input,pose});
              const actual=point(pAnchor.at,checked[pAnchor.bone]);
              const goal=point(safeParams.surface.at,actorWorld);
              const dist=actual.distanceTo(goal);
              info.residualM=dist;
              if (!Number.isFinite(dist) || dist>maxRes) {
                pose=safePostureBase;
                info.reason='residual_exceeded';
                info.reverted=true;
              }
            }
          }
        }
      } else if (!isBasePreset) {
        // Only heavy or plantigrade bear predators (bear_maul, non-grazing, non-horned) may trigger HeavyStrike.
        const allowHeavyPaw=isHeavyPawEligible(fit,dna);
        const heavy=allowHeavyPaw && ['attack','attack_claw_l','attack_claw_r','bear_maul','maul','swipe'].includes(clip);
        const browse=clip==='graze' && anchor && variants?.browseAt;
        const planted=biped && (clip==='attack' || Object.hasOwn(variantNames,clip));
        let feet=resting.has(clip)||planted||(clip==='sleep' && variants?.hearing)?standing:null;
        if (moving.has(clip)) {
          const step=biped?sampleBipedSwing({fit,phase,speedMps,legM,strideM,occupiedHands:safeParams.occupiedHands}):
            sampleGait({fit,phase,speedMps,strideM,legM,clip,lead:safeParams.lead});
          for (const [key,angles] of Object.entries(step.pose.rotation)) {
            if (joints[key]) pose.rotation[key]=angles;
          }
          if (variants?.handAction) {
            // Integrated props follow the forearm. A free-running arm curl
            // would fold them through the head or the opposite shoulder.
            // S2: Keep forearm elbow flexion strictly negative (<= 0).
            const swing=Math.sin(phase*2*Math.PI);
            pose.rotation.arm_R_upper=[-.15+.08*swing,0,.13];
            pose.rotation.arm_R_lower=[-.24-.08*Math.abs(swing),0,0];
            if (variants.shield) {
              pose.rotation.arm_L_upper=[-.18-.07*swing,0,-.1];
              pose.rotation.arm_L_lower=[-.08,0,0];
            }
          }
          pose.mainDelta=step.pose.mainDelta;
          feet=step.feet;
        } else if (heavy) {
          const leadSide=clip.endsWith('_l')?'L':clip.endsWith('_r')?'R':'R';
          const strike=sampleHeavyStrike({fit,pose,joints,side:leadSide,elapsed,dna});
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
            const food=safeParams.forageTarget??(!clock.world && ground?
              {at:ground.at.map((v,i)=>v+ground.normal[i]*(browse?.[1]??.06)),normal:ground.normal}:null);
            const result=solveForage({...input,pose,supports,target:food?.at,normal:food?.normal,
              anchorIds:muzzleIds,anchorAliases:aliases,
              browseTime:browse?elapsed:undefined});
            pose=result.pose;
            info.forage={reachable:result.reachable,residualM:result.residualM,target:food?.at,
              anchorId:result.anchorId??anchor.id};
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
      if (typeof opts.applyOverlays==='function') {
        const safePose=clonePose(pose);
        const safeResiduals=info.residuals;
        const baseFootResiduals=new Map();
        for (const row of safeResiduals) {
          if (row && row.status!=='unverified' && Number.isFinite(row.distanceM)) {
            baseFootResiduals.set(row.id,row.distanceM);
          }
        }
        overlayContext.supports=info.supports;
        overlayContext.sampleGround=sampleGround;
        overlayContext.actorWorld=actorWorld;
        overlayContext.moving=moving.has(clip);
        overlayContext.clip=clip;
        const overlayRes=opts.applyOverlays(pose,overlayContext);
        if (joints.root) pose.rotation.root=[0,0,0];
        pose.mainDelta[0]=safePose.mainDelta[0];
        pose.mainDelta[1]=safePose.mainDelta[1];
        pose.mainDelta[2]=safePose.mainDelta[2];
        if (overlayRes && overlayRes.applied) {
          const checks=overlayRes.contactChecks??emptyList;
          const checkFeet=footContacts.length>0 && info.supports.length>0 &&
            (overlayRes.touchedLegs || overlayRes.touchedLoaded);
          if (checks.length>0 || checkFeet) {
            const hasLockedTrunk=Boolean(info.forage?.target) ||
              (humanoid && (clip==='sit' || clip==='lie_down')) ||
              checks.length>0;
            const canLowerMain=checkFeet && !overlayRes.skipReground && !hasLockedTrunk;
            const preRegroundPose=canLowerMain?clonePose(pose):null;
            const constraints=checkFeet
              ? info.supports.map(row=>row.stance && row.weight>0?{...row,weight:1}:row)
              : emptyList;
            if (checkFeet && !overlayRes.skipReground) {
              const reground=solveGroundPose({...input,pose,supports:constraints,allowMain:false,
                clearSwing:moving.has(clip)});
              pose=reground.pose;
              info.residuals=reground.residuals;
            }
            let checkedWorld=poseWorldByBone({...input,pose});
            const failures=[];
            const measured=[];
            for (const cc of checks) {
              const targetAnchor=anchorById.get(cc.anchorId)??
                resolveAnchor(fit.anchors,[cc.anchorId],aliases);
              if (!targetAnchor || !checkedWorld[targetAnchor.bone] || !cc.targetLocal) continue;
              const tip=point(targetAnchor.at,checkedWorld[targetAnchor.bone]);
              const goal=point(cc.targetLocal,actorWorld);
              const residualM=tip.distanceTo(goal);
              const validResTol=typeof cc.maxResidualM==='number' &&
                Number.isFinite(cc.maxResidualM) && cc.maxResidualM>=0;
              const ok=Number.isFinite(residualM) && validResTol && residualM<=cc.maxResidualM;
              measured.push(Object.freeze({
                id:cc.id??null,
                key:cc.key,
                anchorId:targetAnchor.id,
                residualM,
                maxResidualM:cc.maxResidualM,
                ok,
              }));
              if (cc.enforce && !ok) {
                failures.push(Object.freeze({
                  id:cc.id??null,
                  key:cc.key,
                  reason:'residual_exceeded',
                  anchorId:targetAnchor.id,
                  residualM,
                  maxResidualM:cc.maxResidualM,
                  fallback:cc.fallback??'idle',
                }));
              }
            }
            if (checkFeet) {
              const maxFootDriftM=overlayRes.maxFootDriftM??.001;
              const validFootTol=typeof maxFootDriftM==='number' &&
                Number.isFinite(maxFootDriftM) && maxFootDriftM>=0;
              const measureFootFailures=world=>{
                const out=[];
                for (const row of info.supports) {
                  if (!row.stance || !(row.weight>0) || !row.at || row.status==='unverified') continue;
                  const contact=contactById.get(row.id);
                  if (!contact) continue;
                  const endBone=contact.chain[contact.chain.length-1];
                  if (!world[endBone]) continue;
                  const pad=point(contact.at,world[endBone]);
                  const driftM=pad.distanceTo(new Vector3(row.at[0],row.at[1],row.at[2]));
                  const baseDist=baseFootResiduals.get(contact.id)??0;
                  if (!Number.isFinite(driftM) || !validFootTol ||
                    (driftM>maxFootDriftM && driftM>baseDist+1e-5)) {
                    out.push(Object.freeze({
                      id:null,
                      key:null,
                      reason:'unplanted_foot',
                      contactId:contact.id,
                      distanceM:driftM,
                      maxFootDriftM,
                      fallback:'idle',
                    }));
                  }
                }
                return out;
              };
              let footFailures=measureFootFailures(checkedWorld);
              // When an overlay rotates a loaded trunk bone and lifts a hip past limb reach,
              // retry once with lowerToReach (main bone only, root untouched) and adopt it
              // only if every stance foot lands within the strict tolerance.
              if (footFailures.length>0 && validFootTol && preRegroundPose) {
                const lowered=solveGroundPose({...input,pose:preRegroundPose,supports:constraints,
                  allowMain:true,clearSwing:moving.has(clip)});
                const loweredWorld=poseWorldByBone({...input,pose:lowered.pose});
                const loweredFailures=measureFootFailures(loweredWorld);
                if (loweredFailures.length===0) {
                  pose=lowered.pose;
                  info.residuals=lowered.residuals;
                  checkedWorld=loweredWorld;
                  footFailures=loweredFailures;
                }
              }
              for (const f of footFailures) failures.push(f);
            }
            if (failures.length>0) {
              pose=safePose;
              info.residuals=safeResiduals;
              const report=Object.freeze({
                ok:false,
                reverted:true,
                failures:Object.freeze(failures),
                measured:Object.freeze(measured),
              });
              overlayRes.onRevert?.(failures,report);
            } else {
              const report=Object.freeze({
                ok:true,
                reverted:false,
                failures:emptyList,
                measured:Object.freeze(measured),
              });
              overlayRes.onVerified?.(report);
            }
          }
        }
        if (overlayRes?.getComposition) info.composition=overlayRes.getComposition();
        else if (overlayRes?.composition) info.composition=overlayRes.composition;
      } else if (opts.composition!==undefined) {
        info.composition=opts.composition;
      }
      publish(uniqueNodes,pose,fit);
      // Read back the constrained pose. A scaled gel has a non-rigid world
      // matrix, so carry its deformation separately from the joint frames.
      info.worldByBone=poseWorldByBone({...input,pose});
      if (info.forage?.residualM!=null && anchor) {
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
