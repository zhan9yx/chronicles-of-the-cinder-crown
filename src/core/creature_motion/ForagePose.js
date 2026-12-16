import { Quaternion, Vector3 } from 'three';
import { poseFrame, solveGroundPose } from './ContactSolve.js';
import { point3, surfaceNormal } from './SupportTargets.js';

const clamp=(x,bound)=>Math.max(-bound,Math.min(bound,x));

// Preserve a stance in the absence of terrain input. A caller with measured
// ground points can pass the same supports used by the final contact solve.
function stance(frame,fit,normal) {
  let span=Infinity;
  const feet=fit.contacts.map(({id,chain,at})=>{
    const tip=point3(at), end=frame.nodes[chain.at(-1)];
    const length=chain.slice(1).reduce((s,k)=>s+frame.nodes[k].pivot.length(),tip.length());
    span=Math.min(span,length);
    tip.applyQuaternion(end.q).add(end.at);
    return {id,stance:true,weight:1,at:tip.toArray(),normal:normal.toArray()};
  });
  return {feet,span:Number.isFinite(span)?span:0};
}

/** Limited cyclic coordinate descent, distal to proximal. Keep torso tilt
 * small even when the main joint has a wide range for unrelated actions.
 */
function bend(frame,path,muzzle,food,start) {
  const from=new Vector3(), to=new Vector3(), turn=new Quaternion();
  const end=path[0];
  const tip=()=>from.copy(muzzle).applyQuaternion(end.q).add(end.at);
  for (let pass=0;pass<6;pass++) {
    const error=tip().distanceToSquared(food);
    if (error<1e-10) break;
    for (let i=0;i<path.length;i++) {
      const n=path[i];
      tip().sub(n.at);
      to.copy(food).sub(n.at);
      if (from.lengthSq()<1e-12 || to.lengthSq()<1e-12) continue;
      turn.setFromUnitVectors(from.normalize(),to.normalize()).multiply(n.q);
      frame.orient(n,turn);
      if (n===frame.main) {
        const [x,y,z]=n.angles;
        frame.set(n,start[0]+clamp(x-start[0],.32),start[1]+clamp(y-start[1],.16),
          start[2]+clamp(z-start[2],.08));
      }
      for (let j=i-1;j>=0;j--) frame.update(path[j]);
    }
    if (Math.abs(error-tip().distanceToSquared(food))<1e-11) break;
  }
  return tip().clone();
}

function carriesFeet(frame,fit) {
  const loaded=new Set();
  for (const {chain} of fit.contacts) {
    for (let n=frame.nodes[chain[0]].parent;n?.id;n=n.parent) loaded.add(n.id);
  }
  return loaded;
}

// If a knee or ankle hits its stop, back off the body shift. Re-fit only
// the free neck and head after that. Never relax an existing contact lock
// just to make the nose appear to have arrived.
function bearingPose(input,base,posed,loaded,lean) {
  const solve=pose=>solveGroundPose({...input,pose,allowMain:true});
  const planted=result=>result.residuals.length===input.fit.contacts.length &&
    result.residuals.every(s=>s.distanceM<=1e-5);
  const full=solve(posed);
  if (planted(full)) return {pose:full.pose,planted:true};
  // A deep drop can fold the forelegs beyond their stops. Transfer the
  // same load horizontally instead. Let the rear reach set the height.
  const torso=Object.keys(posed.rotation).filter(id=>loaded.has(id));
  const shifted=base.mainDelta.map((v,i)=>v+lean[i]);
  function trial(weight) {
    const mix=(a,b)=>b.map((v,i)=>(a?.[i]??0)*(1-weight)+v*weight);
    const rotation={...posed.rotation};
    for (const k of torso) rotation[k]=mix(base.rotation[k],posed.rotation[k]);
    return solve({rotation,mainDelta:mix(base.mainDelta,shifted)});
  }
  let best=trial(0);
  if (!planted(best)) return {pose:best.pose,planted:false};
  let lo=0,hi=1;
  for (let pass=0;pass<8;pass++) {
    const mid=(lo+hi)/2, candidate=trial(mid);
    if (planted(candidate)) {best=candidate;lo=mid;}
    else hi=mid;
  }
  return {pose:best.pose,planted:true};
}

export function solveForage({browseTime,...input}) {
  if (!Number.isFinite(browseTime) || !input.target || !input.normal) return reach(input);
  // A high-necked grazer first transfers weight onto its forelegs. Reach
  // from that posture, then interpolate the approach and chewing recovery.
  const {pose,fit,joints,actorWorld}=input;
  const prepared={mainDelta:[0,0,0],rotation:{...pose.rotation,
    pelvis:[.16,0,0],torso:[.2,0,0],neck_0:[.34,0,0],neck_1:[.34,0,0],head:[.3,0,0]}};
  const result=reach({...input,pose:prepared});
  if (result.status==='unverified') return {...result,pose};
  const u=browseTime%4.8;
  const stage=u<1?'lower':u<2.9?'browse':u<3.85?'raise':'chew';
  if (stage==='browse') return {...result,stage};
  const q=stage==='lower'?u:stage==='raise'?(3.85-u)/.95:0;
  const weight=q*q*(3-2*q);
  const mix=(a,b)=>b.map((v,i)=>(a?.[i]??0)*(1-weight)+v*weight);
  const rotation={...pose.rotation};
  for (const name of ['pelvis','torso','neck_0','neck_1','head']) {
    const rest=name==='head'?[.12,.09*Math.sin(browseTime),0]:[0,0,0];
    rotation[name]=mix(rest,result.pose.rotation[name]);
  }
  const next={rotation,mainDelta:mix([0,0,0],result.pose.mainDelta)};
  const anchor=fit.anchors.find(a=>a.id==='muzzle');
  const frame=poseFrame({joints,pose:next,actorWorld}),n=frame.nodes[anchor.bone];
  const residualM=point3(anchor.at).applyQuaternion(n.q).add(n.at).distanceTo(point3(input.target));
  return {stage,pose:next,residualM,reachable:false};
}

function reach({fit,joints,pose,actorWorld,target,normal,supports}) {
  const frame=poseFrame({pose,joints,actorWorld});
  const missing=()=>({pose:frame.result(),reachable:false,residualM:null,status:'unverified'});
  const anchor=fit.anchors?.find(a=>a.id==='muzzle');
  if (!anchor || target==null || normal==null || !frame.main) return missing();
  const path=[];
  for (let n=frame.nodes[anchor.bone];n?.id;n=n.parent) {
    if (fit.contacts.some(c=>c.chain.includes(n.id))) return missing();
    path.push(n);
    if (n===frame.main) break;
  }
  if (path.length<2 || path.at(-1)!==frame.main) return missing();
  const food=point3(target), up=surfaceNormal(normal), muzzle=point3(anchor.at);
  const {feet,span}=stance(frame,fit,up);
  const loaded=carriesFeet(frame,fit);
  if (loaded.has(anchor.bone) || supports && fit.contacts.some(({id})=>{
    const s=supports.find(row=>row.id===id);
    return !s?.stance || !s.weight || !s.at || !s.normal || s.status==='unverified';
  })) return missing();
  const start=frame.main.angles.slice();
  const at=bend(frame,path,muzzle,food,start);
  const error=food.clone().sub(at), vertical=error.dot(up);
  if (span>0 && error.lengthSq()>1e-10) {
    // Keep the centre of mass inside the stance. Translation is limited by leg
    // length, independent of how far away the user places the food.
    const offset=error.addScaledVector(up,-vertical).clampLength(0,.09*span);
    offset.addScaledVector(up,Math.max(-.22*span,Math.min(0,vertical)));
    frame.move(offset);
    bend(frame,path,muzzle,food,start);
  }
  const input={fit,joints,actorWorld,supports:supports??feet};
  const lean=food.clone().sub(frame.main.at);
  lean.addScaledVector(up,-lean.dot(up)).clampLength(0,.25*span);
  lean.applyQuaternion(frame.main.parent.q.clone().invert());
  const result=bearingPose(input,pose,frame.result(),loaded,lean.toArray());
  const final=poseFrame({joints,pose:result.pose,actorWorld});
  const free=path.filter(n=>!loaded.has(n.id)).map(n=>final.nodes[n.id]);
  const residualM=bend(final,free,muzzle,food,start).distanceTo(food);
  return {pose:final.result(),residualM,reachable:residualM<=.001 && result.planted};
}
