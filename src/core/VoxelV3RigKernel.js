import { reviewedMotionFit, reviewedMotionTraits } from '../registry/ReviewedMotionFits.js';
import { motionVariants } from './creature_motion/MotionVariants.js';
import { createFittedMotion } from './creature_motion/FittedMotion.js';
import { motionDNA } from './creature_motion/CreatureMotionDNA.js';
import { readMotionFit } from './creature_motion/MotionFit.js';
import { commitJoint, jointLimits } from './creature_motion/JointConstraints.js';
import { actionsFor, actionKey, jawAngle } from './creature_motion/CreatureActions.js';
import { CreatureMotionDriver } from './creature_motion/CreatureMotionDriver.js';
import { creatureVocabulary } from './creature_motion/CreatureVocabulary.js';
import {grid,MASTER} from './VoxelV3SurfaceCraft.js';

export const profiles=Object.freeze({
  quadruped:{bones:16,special:'graze',pace:5}, biped:{bones:12,special:'roar',pace:4},
  winged_drake:{bones:18,special:'fly',pace:3}, avian:{bones:10,special:'fly',pace:7},
  serpentine_aquatic:{bones:7,special:'swim',pace:3}, arachnid:{bones:18,special:'scuttle',pace:8},
  slime_elemental:{bones:3,special:'pulse',pace:4}, wagon:{bones:5,special:'roll',pace:4},
});
const vec=(x=0,y=0,z=0)=>({x,y,z});
const empty=Object.freeze({});
const emptyArray=Object.freeze([]);
const axes=['x','y','z'];
const hasOwn=(o,k)=>o!=null && Object.prototype.hasOwnProperty.call(o,k);
const dangerousKeys=new Set(['__proto__','constructor','prototype']);

function isPlainRecord(v){
  if(v===null || typeof v!=='object' || Array.isArray(v) || ArrayBuffer.isView(v)) return false;
  if(typeof v.then==='function') return false;
  const proto=Object.getPrototypeOf(v);
  return proto===Object.prototype || proto===null;
}

function hasDangerousKey(o){
  for(const k of dangerousKeys) if(hasOwn(o,k)) return true;
  return false;
}

function limitsEqual(a,b){
  if(!a || !b) return false;
  for(const k of ['rx','ry','rz']) if(a[k][0]!==b[k][0] || a[k][1]!==b[k][1]) return false;
  return (a.bend??null)===(b.bend??null);
}

function intersectLimits(a,b){
  const rx=Object.freeze([Math.max(a.rx[0],b.rx[0]),Math.min(a.rx[1],b.rx[1])]);
  const ry=Object.freeze([Math.max(a.ry[0],b.ry[0]),Math.min(a.ry[1],b.ry[1])]);
  const rz=Object.freeze([Math.max(a.rz[0],b.rz[0]),Math.min(a.rz[1],b.rz[1])]);
  let bend=a.bend??null;
  if(b.bend!=null) bend=bend==null?b.bend:Math.min(bend,b.bend);
  return bend==null?Object.freeze({rx,ry,rz}):Object.freeze({rx,ry,rz,bend});
}

function hasCompositionParams(params){
  if(!params || typeof params!=='object') return false;
  return params.overlays!==undefined || params.overlay!==undefined ||
    params.cue!==undefined || params.cues!==undefined ||
    params.primitive!==undefined || params.interrupt!==undefined ||
    params.clearOverlays===true;
}

function isDriverVocabularyKey(key){
  if(typeof key!=='string' || !key || dangerousKeys.has(key)) return false;
  const cat=creatureVocabulary.categoryOf(key);
  return cat==='primitive' || cat==='conditional' || cat==='variant' || cat==='legacy_wrapper';
}

// Author pivots in a common bind-pose lattice. Geometry is rebased once, not every frame.
export function rig(id,vs,archetype,ctx={},options={}){
  const profile={...profiles[archetype],...options};
  const joints=Object.create(null),nodes=[];
  const step=ctx.lodLevel>=1?(profile.lodStep??2):1;
  if(!Number.isInteger(step)||step<1||step>8) throw RangeError('Invalid rig reduction');
  const bounds={min:vec(Infinity,Infinity,Infinity),max:vec(-Infinity,-Infinity,-Infinity)};
  const stats={vertexCount:0,triangleCount:0,drawCalls:0,solidVoxels:0,hasBakedAO:true,voxelSizeMeters:vs};
  function bone(name,parent,origin,dims,anchor,sculpt){
    const base=joints[parent];
    if(joints[name]||(!base&&name!=='root'))throw Error('Invalid bone '+name);
    const pivotLocal=vec(...origin.map((v,i)=>(v-(base?.origin[i]??0))*vs));
    const node={name,origin,pivotLocal,position:{...pivotLocal},rotation:vec(),children:[],buffers:[],parentId:parent,
      isBone:true,side:/_(?:L|FL|BL)(?:_|$)/i.test(name)?-1:1,phase:/_FL|_BR|_L_/i.test(name)?Math.PI:0};
    if(base)base.children.push(node);
    nodes.push(node);joints[name]=node;
    if(!sculpt)return;
    const g=grid(...dims,vs);
    sculpt(g,...anchor);
    const offset=origin.map((n,i)=>n-anchor[i]);
    ctx.inspectGrid?.(g,name,offset);
    // Preserve the true joint pivot when the greedy mesher recentres occupied cells.
    const meshGrid=step===1?g:g.downsample(step);
    ctx.inspectMeshGrid?.(meshGrid,name,offset,step);
    const mesh=meshGrid.meshWithBakedAO();
    if(!mesh.buffers.length)throw Error('Empty bone '+name);
    const lo=[Infinity,Infinity,Infinity];
    for(let i=0;i<meshGrid.cells.length;i++)if(meshGrid.cells[i]){
      lo[0]=Math.min(lo[0],i%meshGrid.dimX);
      lo[1]=Math.min(lo[1],Math.floor(i/meshGrid._strideY));
      lo[2]=Math.min(lo[2],Math.floor(i/meshGrid.dimX)%meshGrid.dimZ);
    }
    for(const [i,k] of axes.entries()){
      const delta=(lo[i]*step-anchor[i])*vs-mesh.bounds.min[k];
      for(const b of mesh.buffers)for(let j=i;j<b.positions.length;j+=3)b.positions[j]+=delta;
      bounds.min[k]=Math.min(bounds.min[k],mesh.bounds.min[k]+delta+origin[i]*vs);
      bounds.max[k]=Math.max(bounds.max[k],mesh.bounds.max[k]+delta+origin[i]*vs);
    }
    node.buffers=mesh.buffers;
    node.voxelSizeMeters=meshGrid.voxelSizeMeters;
    for(const key of ['vertexCount','triangleCount','drawCalls','solidVoxels'])stats[key]+=mesh.stats[key];
  }

  function complete(){
    const root=joints.root;
    const declared=ctx.availableActions??options.availableActions;
    const legacy=reviewedMotionTraits(id,joints);
    const traits=ctx.motionProfile??options.motionProfile;
    const variants=motionVariants(joints,archetype,traits,legacy);
    const dna=traits??((declared || variants.clips.length || variants.coffer) && archetype!=='wagon'?empty:null);
    const hinges=variants.coffer?{
      head:{rx:[-.78,0],ry:[0,0],rz:[0,0],bend:.78},
      jaw:{rx:[-1.28,0],ry:[0,0],rz:[0,0]},
    }:null;
    const main=archetype==='wagon'?null:
      root.children.find(n=>/^(body|pelvis|torso|spine|chest|segment)(_|$)/.test(n.name))??root.children[0];
    const necks=nodes.filter(n=>/^(head|neck)(_|$)/.test(n.name));
    const rawLimitsMap=ctx.limits!==undefined?ctx.limits:profile.limits;
    const limitsMap=isPlainRecord(rawLimitsMap) && !hasDangerousKey(rawLimitsMap)?rawLimitsMap:null;
    const rawLegacyLimits=ctx.jointLimits!==undefined?ctx.jointLimits:profile.jointLimits;
    const limitDiagsList=[];
    const compatList=[];
    if(rawLimitsMap!==undefined && !limitsMap){
      limitDiagsList.push(Object.freeze({
        scope:'limits',target:null,
        reason:isPlainRecord(rawLimitsMap)?'dangerous_key':'invalid_limits',
        detail:'rig limits must be a safe plain object',
      }));
    }
    let legacyLimitsMap=null;
    if(rawLegacyLimits!==undefined){
      if(!isPlainRecord(rawLegacyLimits)){
        limitDiagsList.push(Object.freeze({
          scope:'limits',target:null,reason:'invalid_joint_limits',
          detail:'options.jointLimits must be a plain object',
        }));
      }else if(hasDangerousKey(rawLegacyLimits)){
        limitDiagsList.push(Object.freeze({
          scope:'limits',target:null,reason:'dangerous_key',
          detail:'options.jointLimits contains forbidden property',
        }));
      }else{
        legacyLimitsMap=rawLegacyLimits;
      }
    }
    for(const n of nodes) {
      n.main=n===main;
      const hasCanon=Boolean((limitsMap && hasOwn(limitsMap,n.name)) || (hinges && hasOwn(hinges,n.name)));
      const canonRaw=limitsMap && hasOwn(limitsMap,n.name)?limitsMap[n.name]:hinges?.[n.name];
      let resolvedLimit=jointLimits(n.name,n.main,canonRaw);
      if(legacyLimitsMap && hasOwn(legacyLimitsMap,n.name) && !dangerousKeys.has(n.name)){
        const rawLeg=legacyLimitsMap[n.name];
        limitDiagsList.push(Object.freeze({
          scope:'limits',target:n.name,reason:'legacy_joint_limits_alias',
          detail:'options.jointLimits is deprecated; migrate to limits',
        }));
        if(!isPlainRecord(rawLeg) || hasDangerousKey(rawLeg)){
          limitDiagsList.push(Object.freeze({
            scope:'limits',target:n.name,reason:'invalid_joint_limit',
            detail:'options.jointLimits entry for '+n.name+' must be a safe plain object',
          }));
        }else{
          const clean={};
          for(const k of ['rx','ry','rz','bend']) if(hasOwn(rawLeg,k) && rawLeg[k]!==undefined) clean[k]=rawLeg[k];
          try{
            const parsedLeg=jointLimits(n.name,n.main,clean);
            if(!hasCanon){
              resolvedLimit=parsedLeg;
              compatList.push(Object.freeze({joint:n.name,source:'options.jointLimits',status:'adopted'}));
            }else if(!limitsEqual(resolvedLimit,parsedLeg)){
              // Never silently relax when canonical limits and legacy jointLimits conflict.
              resolvedLimit=intersectLimits(resolvedLimit,parsedLeg);
              limitDiagsList.push(Object.freeze({
                scope:'limits',target:n.name,reason:'conflicting_joint_limits',
                detail:'options.jointLimits conflicts with limits on '+n.name+'; keeping tighter intersection',
              }));
              compatList.push(Object.freeze({joint:n.name,source:'options.jointLimits',status:'clamped_conflict'}));
            }else{
              compatList.push(Object.freeze({joint:n.name,source:'options.jointLimits',status:'matched'}));
            }
          }catch(err){
            limitDiagsList.push(Object.freeze({
              scope:'limits',target:n.name,reason:'invalid_joint_limit',
              detail:'options.jointLimits invalid limit on '+n.name+': '+err.message,
            }));
          }
        }
      }
      n.limits=resolvedLimit;
      if(necks.includes(n)) n.neckShare=necks.length===3?[.4,.35,.25][necks.indexOf(n)]:1/necks.length;
    }
    if(legacyLimitsMap){
      for(const key of Object.keys(legacyLimitsMap)){
        if(!dangerousKeys.has(key) && !hasOwn(joints,key)){
          limitDiagsList.push(Object.freeze({
            scope:'limits',target:key,reason:'legacy_joint_limits_alias',
            detail:'options.jointLimits targets missing bone '+key,
          }));
          compatList.push(Object.freeze({joint:key,source:'options.jointLimits',status:'missing_bone'}));
        }
      }
    }
    const limitsDiagnostics=limitDiagsList.length?Object.freeze(limitDiagsList):emptyArray;
    const jointLimitsCompat=compatList.length?Object.freeze(compatList):emptyArray;
    stats.voxelSizeMeters=vs*step;
    for(const k of axes){
      const shift=k==='y'?bounds.min[k]:(bounds.min[k]+bounds.max[k])/2;
      root.position[k]=root.pivotLocal[k]-=shift;
      for(const side of ['min','max'])bounds[side][k]=+(bounds[side][k]-shift).toFixed(5);
    }
    const schema='voxel_v3_articulated';
    Object.assign(root,{assetId:id,craftTier:MASTER,rigSchema:schema,bounds,stats,userData:{hasBakedAO:true}});
    let disposed=false;
    const {pace,special}=profile;
    const input=ctx.motionFit!==undefined ? ctx.motionFit : options.motionFit!==undefined ?
      options.motionFit : reviewedMotionFit(id,joints,step);
    const motionFit=input===undefined?undefined:readMotionFit(input,joints);
    const anchorAliases=ctx.anchorAliases!==undefined?ctx.anchorAliases:options.anchorAliases;
    const fitted=createFittedMotion({fit:motionFit,nodes,bounds,variants,anchorAliases});
    const baseDNA=fitted && motionDNA({},archetype);
    // Keep old outer-wing sockets addressable without traversing a wrist twice.
    for(const side of ['L','R']) {
      const outer='wing_'+side+'_outer',wrist=joints['wing_'+side+'_wrist'];
      if(wrist && !joints[outer]) Object.defineProperty(joints,outer,{value:wrist});
    }
    function sample(pose,t,clip='idle',params=empty,defer=false){
      clip=actionKey(clip,special);
      const run=clip==='run',speed=run?1.85:1;
      // Fitted gel appendages are lobes of the membrane, not walking limbs.
      const stride=motionFit?.preset==='gel'?0:run?.63:clip==='walk'||clip==='scuttle'?.36:0;
      const beat=t*pace*speed,breath=Math.sin(2*t),attack=!defer && clip==='attack'?Math.pow((1-Math.cos(5*t))*.5,3):0;
      for(let i=0;i<pose.length;i++){
        const n=pose[i],key=n.name,r=n.rotation,p=n.position,b=n.pivotLocal;
        p.x=b.x;p.y=b.y;p.z=b.z;r.x=0;r.y=0;r.z=0;
        const swing=Math.sin(beat+n.phase);
        if(n.main && archetype!=='wagon'){
          p.y+=vs*(.5*breath+stride*Math.abs(swing)*2+ (clip==='fly'?5*Math.sin(4*t):0));
          r.x=.018*breath-.16*attack;
          if(archetype==='slime_elemental'||archetype==='serpentine_aquatic'){
            r.y=stride*.25*Math.sin(beat);
            if(clip===special)r.z=.2*Math.sin(beat);
          }
          if(clip==='pulse')p.y+=vs*4*Math.sin(beat);
        }else if(key.startsWith('leg_')||key.startsWith('arm_')){
          r.x=stride*(key.endsWith('lower')?Math.max(0,-swing)*1.18:swing);
          if(clip==='scuttle')r.z=n.side*.3*Math.cos(beat+n.phase);
          if(clip==='fly')r.x=.7;
        }else if(key.startsWith('neck')||key==='head'){
          r.x=(.036*breath+.25*attack+(clip==='graze'?.68+.07*Math.sin(3*t):0)+(params?.headLook?.pitch??0))*n.neckShare;
          r.y=(.05*Math.sin(t*1.5)+(params?.headLook?.yaw??0))*n.neckShare;
        }else if(key==='jaw')r.x=jawAngle(clip,t,n.limits.rx[1],.04+.04*breath);
        else if(key.startsWith('ear'))r.z=n.side*(.15+.12*Math.sin(4*t+n.side));
        else if(key.startsWith('tail')||key.startsWith('segment')){
          r.y=(clip==='swim'?.4:.14)*Math.sin(t*(2+stride*5)-i*.63);
          r.x=.05*Math.sin(3*t-i*.35);
        }else if(key.startsWith('wing')){
          const outer=key.endsWith('outer');
          r.z=n.side*((clip==='fly'?.62:.055)*Math.sin(t*(clip==='fly'?5:2)-(outer?.8:0))+.22*attack);
        }else if(key.startsWith('wheel'))r.x=t*(run?7:clip==='idle'?.65:clip==='roll'?5:3);
        profile.solve?.(n,t,clip,params);
        if(key==='root'){p.x=b.x;p.y=b.y;p.z=b.z;r.x=0;r.y=0;r.z=0;}
        if(!defer && !fitted) commitJoint(n);
      }
    }
    function animate(t,clip='idle',params=empty,defer=false){
      if(disposed) return false;
      clip=actionKey(clip,special);
      const heavy=!defer && motionFit?.preset==='heavy' && clip==='attack';
      sample(nodes,t,heavy?'idle':clip,params,defer);
      if(!defer && fitted) {
        const elapsed=params?.attackElapsed??params?.actionElapsed??(heavy?
          t%(baseDNA.windup+baseDNA.strike+baseDNA.recovery):t);
        fitted.finish(t,clip,params,baseDNA,elapsed);
      }
    }
    let activeDriver=null;
    const wagonCapabilities=archetype==='wagon'?Object.freeze({
      compileCount:1,entryId:id,archetype:'wagon',rigArchetype:'wagon',preset:motionFit?.preset??null,
      fitted:Boolean(fitted),special,availableActions:emptyArray,implementations:emptyArray,
      variants:Object.freeze({hearing:null,handAction:null,shield:false,arms:false,coffer:false,clips:emptyArray}),
      chains:null,brokenChains:emptyArray,duplicateBilateral:emptyArray,emptyBones:emptyArray,
      sockets:emptyArray,anchors:emptyArray,anchorAliases:empty,anchorAliasDiagnostics:emptyArray,
      independentEars:false,orientedTorso:false,fixedRoot:false,limitsDiagnostics,jointLimitsCompat,hasBodyBinding:false,
    }):null;
    // A zone clone borrows the skeleton and solver only. Its pose must survive raw buffer disposal.
    function bindMotion(group,dnaArg,instanceId){
      const pose=nodes.map(n=>({...n,rotation:vec(),position:{...n.pivotLocal},pivotLocal:{...n.pivotLocal},
        scale:undefined,object3D:group && typeof group.getObjectByName==='function'?group.getObjectByName(n.name)??null:null}));
      const currentAliases=handle.anchorAliases;
      const pass=createFittedMotion({fit:motionFit,nodes:pose,bounds,variants,anchorAliases:currentAliases});
      let cloneDriver=null;
      const clone={
        assetId:id,archetype,special,variants,motionFit,fitted:pass,
        clips:handle.clips,availableActions:handle.availableActions,
        limitsDiagnostics,jointLimitsCompat,anchorAliases:currentAliases,
        legacyWrappers:handle.legacyWrappers,implementations:handle.implementations,
        chains:handle.chains,anchors:handle.anchors,sockets:handle.sockets,
        independentEars:handle.independentEars,orientedTorso:handle.orientedTorso,
        fixedRoot:handle.fixedRoot,tolerances:handle.tolerances,
        bodyBinding:handle.bodyBinding??null,
        get motionState(){return pass?.state??cloneDriver?.motionState;},
        joints:pose,animate:(t,k,p,defer)=>sample(pose,t,k,p,defer),
      };
      cloneDriver=new CreatureMotionDriver(clone,dnaArg??traits??baseDNA??{},instanceId,pace);
      return cloneDriver;
    }
    function getDriver(){
      if(activeDriver || archetype==='wagon') return activeDriver;
      const proxy={
        assetId:id,joints,archetype,special,variants,motionFit,fitted,animate,
        limitsDiagnostics,jointLimitsCompat,
        get clips(){return handle.clips;},
        get availableActions(){return handle.availableActions;},
        get anchorAliases(){return handle.anchorAliases;},
        get legacyWrappers(){return handle.legacyWrappers;},
        get implementations(){return handle.implementations;},
        get chains(){return handle.chains;},
        get anchors(){return handle.anchors;},
        get sockets(){return handle.sockets;},
        get independentEars(){return handle.independentEars;},
        get orientedTorso(){return handle.orientedTorso;},
        get fixedRoot(){return handle.fixedRoot;},
        get tolerances(){return handle.tolerances;},
        get bodyBinding(){return handle.bodyBinding;},
        get disposed(){return disposed;},
      };
      activeDriver=new CreatureMotionDriver(proxy,{},ctx.instanceId??id,pace);
      return activeDriver;
    }
    const handle={
      assetId:id,special,motionFit,fitted,oral:profile.oral,lodStep:step,object3D:root,
      bindMotion,bounds,stats,joints,archetype,rigSchema:schema,craftTier:MASTER,
      clips:['idle','walk','run','attack',special],variants,animate,
      limitsDiagnostics,jointLimitsCompat,
      ...(anchorAliases!==undefined?{anchorAliases}:{}),
      ...(ctx.bodyBinding!==undefined?{bodyBinding:ctx.bodyBinding}:options.bodyBinding!==undefined?{bodyBinding:options.bodyBinding}:{}),
      get motionState(){return fitted?.state??activeDriver?.motionState;},
      get capabilities(){return archetype==='wagon'?wagonCapabilities:getDriver().capabilities;},
      setBodyBinding(binding){
        const had=Boolean(activeDriver);
        handle.bodyBinding=binding??null;
        const d=getDriver();
        if(d && had) d.setBodyBinding(binding);
      },
      resolveAction(key,context,baseClip){
        if(archetype==='wagon') return creatureVocabulary.resolve({key,baseClip,binding:{archetype:'wagon',implementations:emptyArray},context});
        return getDriver().resolveAction(key,context,baseClip);
      },
      canPlay(key,context,baseClip){return handle.resolveAction(key,context,baseClip).ok;},
      interrupt(keyOrId,opts){return activeDriver?activeDriver.interrupt(keyOrId,opts):0;},
      clearOverlays(){return activeDriver?activeDriver.clearOverlays():0;},
      get disposed(){return disposed;},
      isDisposed:()=>disposed,
      dispose(){
        disposed=true;
        activeDriver?.dispose();
        for(const n of nodes){n.object3D=null;n.buffers.length=0;n.children.length=0;}
      },
    };
    handle.availableActions=actionsFor(archetype,nodes,declared??dna?.availableActions,id);
    if (variants.clips.length) handle.availableActions=Object.freeze(
      [...new Set([...handle.availableActions,...variants.clips])]);
    if(motionFit?.preset==='heavy') handle.availableActions=Object.freeze(
      [...new Set([...handle.availableActions,'attack_claw_l','attack_claw_r'])]);
    if(dna){
      activeDriver=new CreatureMotionDriver(handle,dna,ctx.instanceId??id,pace);
      handle.motionProfile=activeDriver.dna;
      handle.animate=activeDriver.update.bind(activeDriver);
    }else if(handle.availableActions.length){
      // Catalogue rigs retain their original pose solver and timing for the five slots.
      handle.animate=(t,rawClip='idle',params)=>{
        const requested=typeof rawClip==='string'?rawClip:'idle';
        const clip=actionKey(requested,special);
        const isFiveSlot=handle.clips.includes(clip) || clip==='special';
        const pendingBound=Boolean(!activeDriver && handle.bodyBinding?.actions && (
          hasOwn(handle.bodyBinding.actions.mappings,requested) ||
          hasOwn(handle.bodyBinding.actions.aliases,requested)));
        const needsDriver=hasCompositionParams(params) ||
          Boolean(activeDriver?.hasActiveOverlays()) ||
          Boolean(activeDriver?.hasBoundAction(requested,clip)) ||
          pendingBound ||
          (!isFiveSlot && (handle.availableActions.includes(clip) || isDriverVocabularyKey(requested)));
        if(!needsDriver){
          if(activeDriver) activeDriver.clip=null;
          return animate(t,clip,params);
        }
        const d=getDriver();
        return d?d.update(t,requested,params):animate(t,clip,params);
      };
    }
    return handle;
  }
  return {bone,complete};
}
