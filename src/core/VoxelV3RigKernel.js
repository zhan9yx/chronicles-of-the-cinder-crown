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
  serpentine_aquatic:{bones:7,special:'swim',pace:3},
  serpentine:Object.freeze({bones:7,special:'special',pace:3}),
  arachnid:{bones:18,special:'scuttle',pace:8},
  slime_elemental:{bones:3,special:'pulse',pace:4},
  floating_ethereal:Object.freeze({bones:3,special:'special',pace:4}),
  wagon:{bones:5,special:'roll',pace:4},
});
const vec=(x=0,y=0,z=0)=>({x,y,z});
const empty=Object.freeze({});
const emptyArray=Object.freeze([]);
const axes=['x','y','z'];
const hasOwn=(o,k)=>o!=null && Object.prototype.hasOwnProperty.call(o,k);
const dangerousKeys=new Set(['__proto__','constructor','prototype']);
const axialBoneRe=/^(body|pelvis|torso|spine|chest|segment|neck|head|tail)(_|$)/;
const floatingCoreRe=/^(core|nucleus)(_|$)/;
const floatingMainRe=/^(core|nucleus|orb|bell|body|pelvis|torso|spine|chest|segment)(_|$)/;
const floatingOrbitRe=/^(shard|orb|halo|ring|plate|petal|mantle|cloak|crown|fin|wisp|vane|leaf|tentacle|fragment)(_|$)/;
const floatingNamedSubRe=/^(torso|spine|pelvis|body|chest|segment|neck|head|jaw|arm|leg|tail|ear|wheel)(_|$)/;
const isSafeSlotName=v=>typeof v==='string' && v.length>0 && v.trim()===v && !dangerousKeys.has(v);
const canRotateBone=n=>!n.limits || n.limits.rx[0]<n.limits.rx[1] || n.limits.ry[0]<n.limits.ry[1] || n.limits.rz[0]<n.limits.rz[1];

function assertFiniteSampleInputs(t,params){
  if(!Number.isFinite(t)) throw RangeError('Non-finite animation time');
  if(!params || typeof params!=='object') return;
  if(params.actionElapsed!=null && !Number.isFinite(params.actionElapsed)){
    throw RangeError('Non-finite actionElapsed');
  }
  if(params.attackElapsed!=null && !Number.isFinite(params.attackElapsed)){
    throw RangeError('Non-finite attackElapsed');
  }
  const hl=params.headLook;
  if(hl && typeof hl==='object'){
    if(hl.pitch!=null && !Number.isFinite(hl.pitch)) throw RangeError('Non-finite headLook pitch');
    if(hl.yaw!=null && !Number.isFinite(hl.yaw)) throw RangeError('Non-finite headLook yaw');
  }
}

function writePoseSnapshot(pose,out){
  for(let i=0;i<pose.length;i++){
    const n=pose[i],o=i*6;
    out[o]=n.rotation.x;out[o+1]=n.rotation.y;out[o+2]=n.rotation.z;
    out[o+3]=n.position.x;out[o+4]=n.position.y;out[o+5]=n.position.z;
  }
}

function restorePoseSnapshot(pose,src){
  for(let i=0;i<pose.length;i++){
    const n=pose[i],o=i*6;
    n.rotation.x=src[o];n.rotation.y=src[o+1];n.rotation.z=src[o+2];
    n.position.x=src[o+3];n.position.y=src[o+4];n.position.z=src[o+5];
  }
}

function poseDiffers(a,b){
  for(let i=0;i<a.length;i++) if(Math.abs(a[i]-b[i])>1e-5) return true;
  return false;
}

function isFiniteJointPose(n){
  const {rotation:r,position:p}=n;
  return Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z) &&
    Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z);
}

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
  const isSerpentine=archetype==='serpentine';
  const isFloating=archetype==='floating_ethereal';
  const isStrictProfile=isSerpentine || isFloating;
  const baseProfile=hasOwn(profiles,archetype)?profiles[archetype]:empty;
  const profile={...baseProfile,...options};
  if(isStrictProfile){
    if(!Number.isFinite(vs) || vs<=0) throw RangeError('Invalid voxel size');
    if(!Number.isFinite(profile.pace) || profile.pace<=0) throw RangeError('Invalid rig pace');
    if(!isSafeSlotName(profile.special) || profile.special!==baseProfile.special){
      throw RangeError('Invalid rig special slot');
    }
    if(hasOwn(options,'bones') && (!Number.isInteger(options.bones) || options.bones<baseProfile.bones)){
      throw RangeError('Invalid rig bone count floor');
    }
  }
  const joints=Object.create(null),nodes=[],solidBones=new Set();
  const isSolidBone=n=>solidBones.has(n) && Array.isArray(n.buffers) && n.buffers.length>0;
  const step=ctx.lodLevel>=1?(profile.lodStep??2):1;
  if(!Number.isInteger(step)||step<1||step>8) throw RangeError('Invalid rig reduction');
  const bounds={min:vec(Infinity,Infinity,Infinity),max:vec(-Infinity,-Infinity,-Infinity)};
  const stats={vertexCount:0,triangleCount:0,drawCalls:0,solidVoxels:0,hasBakedAO:true,voxelSizeMeters:vs};
  function bone(name,parent,origin,dims,anchor,sculpt){
    if(isStrictProfile){
      if(!isSafeSlotName(name)) throw RangeError('Invalid bone name');
      if(!Array.isArray(origin) || origin.length!==3 || !origin.every(Number.isFinite)){
        throw RangeError('Invalid bone origin '+name);
      }
    }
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
    if(!mesh.buffers.length || (isStrictProfile && !(mesh.stats?.solidVoxels>0 && mesh.stats?.vertexCount>0))){
      throw Error('Empty bone '+name);
    }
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
    if(mesh.stats?.solidVoxels>0 && mesh.stats?.vertexCount>0) solidBones.add(node);
    for(const key of ['vertexCount','triangleCount','drawCalls','solidVoxels'])stats[key]+=mesh.stats[key];
  }

  function complete(){
    const root=joints.root;
    if(isStrictProfile && !root) throw RangeError('Missing root bone');
    const declared=ctx.availableActions??options.availableActions;
    const legacy=reviewedMotionTraits(id,joints);
    const traits=ctx.motionProfile??options.motionProfile;
    const rawRooted=ctx.rooted!==undefined?ctx.rooted:options.rooted!==undefined?options.rooted:traits?.rooted;
    if(isSerpentine && rawRooted!==undefined && typeof rawRooted!=='boolean'){
      throw TypeError('Invalid rooted flag');
    }
    const rooted=isSerpentine && (rawRooted===true || ctx.fixedRoot===true || options.fixedRoot===true);
    const variants=motionVariants(joints,archetype,traits,legacy);
    const dna=traits??((declared || variants.clips.length || variants.coffer) && archetype!=='wagon'?empty:null);
    const hinges=variants.coffer?{
      head:{rx:[-.78,0],ry:[0,0],rz:[0,0],bend:.78},
      jaw:{rx:[-1.28,0],ry:[0,0],rz:[0,0]},
    }:null;
    const main=archetype==='wagon'?null:
      isFloating?(root.children.find(n=>floatingCoreRe.test(n.name))??
        root.children.find(n=>floatingMainRe.test(n.name))??root.children[0]):
      root.children.find(n=>/^(body|pelvis|torso|spine|chest|segment|core)(_|$)/.test(n.name))??root.children[0];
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
    if(isStrictProfile){
      if(rawLimitsMap!==undefined && !limitsMap) throw RangeError('Invalid rig limits');
      if(rawLegacyLimits!==undefined && !legacyLimitsMap) throw RangeError('Invalid legacy joint limits');
    }
    let rigMeta=null;
    let prevPose=null;
    if(isStrictProfile){
      const visited=new Set();
      const depthByNode=new Map();
      const walk=(n,d)=>{
        if(!n || visited.has(n)) throw RangeError('Invalid rig hierarchy');
        visited.add(n);
        depthByNode.set(n,d);
        if(n!==root && !isSolidBone(n)) throw RangeError('Fake or empty bone '+n.name);
        for(const ch of n.children){
          if(ch.parentId!==n.name) throw RangeError('Mismatched bone parent '+ch.name);
          walk(ch,d+1);
        }
      };
      walk(root,0);
      if(visited.size!==nodes.length || nodes.some(n=>!visited.has(n))){
        throw RangeError('Disconnected rig hierarchy');
      }
      if(nodes.length<profile.bones){
        throw RangeError(archetype+' rig requires at least '+profile.bones+' nodes including root');
      }
      if(!main || main.parentId!=='root' || !isSolidBone(main)){
        throw RangeError('Missing primary active bone for '+archetype);
      }
      const count=nodes.length;
      const depth=new Int16Array(count);
      const indexByNode=new Map();
      for(let i=0;i<count;i++){
        depth[i]=depthByNode.get(nodes[i]);
        indexByNode.set(nodes[i],i);
      }
      if(isSerpentine){
        if(!axialBoneRe.test(main.name)){
          throw RangeError('Serpentine rig requires an axial primary bone');
        }
        const axialOrder=new Int16Array(count).fill(-1);
        const axialFrac=new Float32Array(count);
        const isTailBranch=new Uint8Array(count);
        const isAppendage=new Uint8Array(count);
        const axialChains=[];
        const traceAxial=(n,order,chain,inTail)=>{
          const idx=indexByNode.get(n);
          axialOrder[idx]=order;
          const tailFlag=inTail || /^(tail|segment)(_|$)/.test(n.name);
          if(tailFlag && order>0) isTailBranch[idx]=1;
          const nextChain=[...chain,n];
          const axialChildren=n.children.filter(ch=>axialBoneRe.test(ch.name) && isSolidBone(ch));
          if(!axialChildren.length){
            axialChains.push(nextChain);
            return;
          }
          for(const ch of axialChildren) traceAxial(ch,order+1,nextChain,tailFlag);
        };
        traceAxial(main,0,[],false);
        let maxAxialDepth=0;
        for(let i=0;i<count;i++) if(axialOrder[i]>maxAxialDepth) maxAxialDepth=axialOrder[i];
        for(let i=0;i<count;i++){
          if(axialOrder[i]>0) axialFrac[i]=axialOrder[i]/Math.max(1,maxAxialDepth);
          const key=nodes[i].name;
          if(nodes[i]!==root && axialOrder[i]<0 && key!=='jaw' && !key.startsWith('ear') && !key.startsWith('wheel')){
            isAppendage[i]=1;
          }
        }
        const hasValidChain=axialChains.some(ch=>
          ch.length>=3 && canRotateBone(ch[ch.length-1]) && ch.filter(canRotateBone).length>=2
        );
        if(!hasValidChain){
          throw RangeError('Serpentine rig requires a contiguous axial chain with an active distal tip');
        }
        rigMeta={depth,axialOrder,axialFrac,isTailBranch,isAppendage};
      }else{
        if(!floatingMainRe.test(main.name)){
          throw RangeError('Floating ethereal rig requires a valid floating core bone');
        }
        const isCore=new Uint8Array(count);
        const isOrbit=new Uint8Array(count);
        const subIndex=new Int16Array(count).fill(-1);
        const descendants=new Set();
        const collectDesc=n=>{
          for(const ch of n.children){
            descendants.add(ch);
            collectDesc(ch);
          }
        };
        collectDesc(main);
        for(let i=0;i<count;i++){
          const n=nodes[i];
          if(n===main || (descendants.has(n) && floatingCoreRe.test(n.name))) isCore[i]=1;
        }
        let subCount=0;
        let activeSubCount=0;
        for(let i=0;i<count;i++){
          const n=nodes[i];
          if(n===root || isCore[i] || !descendants.has(n)) continue;
          subIndex[i]=subCount++;
          if(floatingOrbitRe.test(n.name) || !floatingNamedSubRe.test(n.name)) isOrbit[i]=1;
          if(isSolidBone(n) && canRotateBone(n)) activeSubCount++;
        }
        if(activeSubCount<1){
          throw RangeError('Floating ethereal rig requires at least one active subordinate node');
        }
        rigMeta={depth,isCore,isOrbit,subIndex,subCount};
      }
      prevPose=new Float64Array(count*6);
    }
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
    const rawInput=ctx.motionFit!==undefined ? ctx.motionFit : options.motionFit!==undefined ?
      options.motionFit : reviewedMotionFit(id,joints,step);
    const input=rawInput && typeof rawInput==='object' && traits?.bendSign!==undefined && rawInput.bendSign===undefined
      ? {...rawInput,bendSign:traits.bendSign}
      : rawInput;
    const motionFit=input===undefined?undefined:readMotionFit(input,joints,{id,archetype:traits?.archetype??archetype,idle:traits?.idle});
    const hasLegBones=nodes.some(n=>/^leg_/.test(n.name));
    const loadedBones=new Set();
    for(const n of nodes){
      if(!/^leg_/.test(n.name)) continue;
      let cur=joints[n.parentId];
      while(cur && cur.name!=='root'){
        loadedBones.add(cur.name);
        cur=joints[cur.parentId];
      }
    }
    const isNonGroundedArchetype=archetype==='slime_elemental' || archetype==='floating_ethereal' ||
      archetype==='serpentine_aquatic' || archetype==='serpentine' || archetype==='wagon';
    const effectivePreset=motionFit?.preset ?? traits?.anatomicalPreset ?? null;
    const defaultLegBendSign=(traits?.bendSign===-1 || traits?.bendSign===1) ? traits.bendSign :
      (motionFit?.bendSign===-1 || motionFit?.bendSign===1) ? motionFit.bendSign :
      (effectivePreset==='avian' || effectivePreset==='digitigrade_biped' ||
        archetype==='avian' || archetype==='winged_drake') ? -1 : 1;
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
      if(isStrictProfile){
        assertFiniteSampleInputs(t,params);
        writePoseSnapshot(pose,prevPose);
        const isRun=clip==='run',speed=isRun?1.85:1;
        const beat=t*pace*speed,breath=Math.sin(2*t);
        const isSpecial=clip===special,isWalk=clip==='walk',isAttack=clip==='attack';
        const anchored=rooted || params?.rooted===true || params?.fixedRoot===true;
        const serpStrike=isSerpentine && isAttack?Math.pow((1-Math.cos(5.2*t))*.5,2.2):0;
        const surge=isFloating?(Math.sin(t*pace*.85)+.35*Math.sin(t*pace*1.7+.4))/1.25:0;
        const floatStrike=isFloating && isAttack?Math.pow((1-Math.cos(5*t))*.5,2.5):0;
        try{
          for(let i=0;i<pose.length;i++){
            const n=pose[i],key=n.name,r=n.rotation,p=n.position,b=n.pivotLocal;
            p.x=b.x;p.y=b.y;p.z=b.z;r.x=0;r.y=0;r.z=0;
            if(key!=='root'){
              if(isSerpentine){
                const k=rigMeta.axialOrder[i];
                if(k>=0){
                  const reach=.25+.75*rigMeta.axialFrac[i];
                  const dir=rigMeta.isTailBranch[i]?-1:1;
                  if(k===0){
                    if(!anchored){
                      p.y+=vs*(.35*breath+(isWalk?.45:isRun?.8:0)*Math.abs(Math.sin(beat)));
                      if(isWalk||isRun) p.x+=vs*(isRun?1.05:.6)*Math.sin(beat);
                      if(isSpecial) p.y+=vs*.65*Math.sin(t*2.6);
                    }
                    if(isSpecial){
                      const tighten=Math.sin(t*2.6)+.22*Math.sin(t*5.2);
                      r.x=.08*tighten+.04;
                      r.y=.12*Math.cos(t*2.6);
                      r.z=.05*tighten;
                    }else if(isAttack){
                      r.x=!defer?.14*serpStrike-.07:-.05;
                      r.y=.03*Math.sin(t*2);
                    }else if(isWalk||isRun){
                      if(anchored){
                        r.y=(isRun?.08:.045)*Math.sin(beat);
                        r.x=(isRun?-.06:-.03)+(isRun?.03:.015)*Math.cos(beat);
                      }else{
                        r.y=(isRun?.14:.08)*Math.sin(beat);
                        r.x=(isRun?.05:.025)*Math.cos(beat);
                      }
                    }else{
                      r.x=.02*breath;
                      r.y=.03*Math.sin(t*1.4);
                    }
                  }else if(isSpecial){
                    const phase=t*2.6-k*.45;
                    const tighten=Math.sin(phase)+.22*Math.sin(2*phase);
                    r.x=dir*(.24*tighten+.11)*reach;
                    r.y=dir*.34*Math.cos(phase)*reach;
                    r.z=dir*.09*tighten*reach;
                  }else if(isAttack){
                    r.x=(!defer?.34*serpStrike-.13:-.10+.12*serpStrike)*reach;
                    r.y=.05*Math.sin(t*2-k*.35)*reach;
                  }else if(isWalk||isRun){
                    if(anchored){
                      const freq=isRun?5.2:2.8;
                      r.y=(isRun?.23:.15)*Math.sin(t*freq-k*.34)*reach;
                      r.x=((isRun?-.14:-.075)+(isRun?.09:.055)*Math.cos(t*freq-k*.28))*reach;
                      r.z=(isRun?.065:.035)*Math.sin(t*(freq*.8)-k*.26)*reach;
                    }else{
                      const freq=isRun?5.6:3.4;
                      r.y=(isRun?.34:.21)*Math.sin(t*freq-k*.68)*reach;
                      r.x=((isRun?.06:.03)+(isRun?.06:.035)*Math.cos(t*freq-k*.45))*reach;
                    }
                  }else{
                    r.y=.07*Math.sin(t*1.4-k*.55)*reach;
                    r.x=.03*Math.sin(t*1.9-k*.40)*reach;
                  }
                  if((key.startsWith('neck')||key==='head') && n.neckShare){
                    if(params?.headLook?.pitch) r.x+=params.headLook.pitch*n.neckShare;
                    if(params?.headLook?.yaw) r.y+=params.headLook.yaw*n.neckShare;
                  }
                }else if(key==='jaw'){
                  r.x=isSpecial?.08+.26*(.5-.5*Math.sin(t*2.6-.9)):jawAngle(clip,t,n.limits.rx[1],.04+.04*breath);
                }else if(key.startsWith('ear')){
                  r.z=n.side*(.15+.12*Math.sin(4*t+n.side));
                }else if(rigMeta.isAppendage[i]){
                  const d=Math.max(1,rigMeta.depth[i]-1);
                  const phase=t*2.6-d*.42;
                  const tighten=Math.sin(phase)+.22*Math.sin(2*phase);
                  if(isSpecial){
                    r.y=-n.side*.30*tighten;
                    r.x=.20*Math.cos(phase);
                    r.z=-n.side*.16*tighten;
                  }else if(isAttack){
                    r.x=.28*serpStrike-.08;
                    r.y=n.side*.14*Math.sin(t*4.2);
                  }else if(isWalk||isRun){
                    const freq=isRun?5:2.8;
                    r.y=n.side*(isRun?.20:.12)*Math.sin(t*freq-d*.35);
                    r.z=n.side*((isRun?-.10:-.05)+.06*Math.cos(t*freq));
                  }else{
                    r.z=n.side*.06*Math.sin(t*1.6-d*.5);
                  }
                }
              }else if(rigMeta.isCore[i]){
                if(isSpecial){
                  if(n.main) p.y+=vs*(.6*breath+2.4*surge);
                  r.x=.13*surge;
                  r.y=.17*surge;
                  r.z=.11*surge;
                }else if(isAttack){
                  if(n.main){p.y+=vs*(.5*breath+.9*floatStrike);p.z+=vs*1.8*floatStrike;}
                  r.x=!defer?.06-.14*floatStrike:.05;
                  r.y=.03*Math.sin(t*2.1);
                  r.z=.02*Math.cos(t*2.1);
                }else if(isWalk||isRun){
                  if(n.main) p.y+=vs*((isRun?2.4:1.7)*Math.sin(beat)+(isRun?1.4:.8));
                  r.x=(isRun?.15:.09)+(isRun?.045:.035)*Math.sin(beat);
                  r.y=(isRun?.06:.035)*Math.sin(beat*.7);
                  r.z=(isRun?.075:.045)*Math.cos(beat);
                }else{
                  if(n.main) p.y+=vs*1.2*Math.sin(1.6*t);
                  r.x=.03*Math.sin(1.4*t);
                  r.y=.04*Math.sin(1.1*t);
                  r.z=.025*Math.cos(1.2*t);
                }
              }else if(rigMeta.subIndex[i]>=0){
                const off=rigMeta.subIndex[i]*.55;
                const gain=rigMeta.isOrbit[i]?1:.65;
                if(key==='jaw'){
                  r.x=isSpecial?.06+.24*Math.max(0,surge):jawAngle(clip,t,n.limits.rx[1],.04+.04*breath);
                }else if(isSpecial){
                  r.x=-.26*gain*surge;
                  r.y=-.32*gain*surge;
                  r.z=-.20*gain*surge*n.side;
                }else if(isAttack){
                  r.x=(.18*floatStrike+.04)*gain;
                  r.y=n.side*.08*floatStrike*gain;
                  r.z=n.side*.07*Math.sin(t*3)*gain;
                }else if(isWalk||isRun){
                  r.x=((isRun?-.19:-.10)-(isRun?.08:.05)*Math.sin(beat-.35))*gain;
                  r.y=(isRun?.12:.075)*Math.sin(beat*.8+off)*gain;
                  r.z=n.side*(isRun?.095:.055)*Math.sin(beat)*gain;
                }else{
                  r.x=-.05*Math.sin(1.4*t+off)*gain;
                  r.y=.06*Math.cos(1.3*t+off)*gain;
                  r.z=-.04*Math.sin(1.2*t+off)*gain;
                }
                if((key.startsWith('neck')||key==='head') && n.neckShare){
                  if(params?.headLook?.pitch) r.x+=params.headLook.pitch*n.neckShare;
                  if(params?.headLook?.yaw) r.y+=params.headLook.yaw*n.neckShare;
                }
              }
            }
            profile.solve?.(n,t,clip,params);
            if(!isFiniteJointPose(n)) throw RangeError('Non-finite joint pose '+key);
            if(key==='root'){p.x=b.x;p.y=b.y;p.z=b.z;r.x=0;r.y=0;r.z=0;}
            else if(anchored && n.main){p.x=b.x;p.y=b.y;p.z=b.z;}
          }
          if(!defer && !fitted){
            for(let i=0;i<pose.length;i++) commitJoint(pose[i]);
          }
          return;
        }catch(err){
          restorePoseSnapshot(pose,prevPose);
          throw err;
        }
      }
      const run=clip==='run',speed=run?1.85:1;
      // Fitted gel appendages are lobes of the membrane, not walking limbs.
      const stride=motionFit?.preset==='gel'?0:run?.63:clip==='walk'||clip==='scuttle'?.36:0;
      const beat=t*pace*speed,breath=Math.sin(2*t),attack=!defer && clip==='attack'?Math.pow((1-Math.cos(5*t))*.5,3):0;
      const groundedIdle=!isNonGroundedArchetype && hasLegBones && stride===0 &&
        (clip==='idle' || clip==='preen' || clip==='graze' || clip==='guard' || clip==='forage');
      for(let i=0;i<pose.length;i++){
        const n=pose[i],key=n.name,r=n.rotation,p=n.position,b=n.pivotLocal;
        p.x=b.x;p.y=b.y;p.z=b.z;r.x=0;r.y=0;r.z=0;
        const swing=Math.sin(beat+n.phase);
        if(n.main && archetype!=='wagon'){
          if(!groundedIdle){
            p.y+=vs*(.5*breath+stride*Math.abs(swing)*2+(clip==='fly'?5*Math.sin(4*t):0));
            r.x=.018*breath-.16*attack;
          }else{
            r.x=-.16*attack;
          }
          if(archetype==='slime_elemental'||archetype==='serpentine_aquatic'){
            r.y=stride*.25*Math.sin(beat);
            if(clip===special)r.z=.2*Math.sin(beat);
          }
          if(clip==='pulse')p.y+=vs*4*Math.sin(beat);
        }else if(!n.main && (key==='torso'||key==='chest') && groundedIdle && !loadedBones.has(key)){
          r.x=.025*breath;
        }else if(key.startsWith('arm_')){
          if(key.endsWith('lower')){
            r.x=-stride*(.35+.55*Math.max(0,swing));
            if(clip==='fly')r.x=-.35;
          }else{
            r.x=stride*swing;
            if(clip==='scuttle')r.z=n.side*.3*Math.cos(beat+n.phase);
            if(clip==='fly')r.x=.45;
          }
        }else if(key.startsWith('leg_')){
          const bendSign=(/^leg_F[LR](?:_|$)/.test(key) && defaultLegBendSign===1)?-1:defaultLegBendSign;
          r.x=stride*(key.endsWith('lower')?bendSign*Math.max(0,-swing)*1.18:swing);
          if(clip==='scuttle')r.z=n.side*.3*Math.cos(beat+n.phase);
          if(clip==='fly')r.x=key.endsWith('lower')?bendSign*.7:.7;
        }else if(key.startsWith('neck')||key==='head'){
          if(clip==='preen'){
            const cu=((t%2.4)+2.4)%2.4/2.4;
            const reach=cu<.18?0:cu<.34?(cu-.18)/.16:cu>.8?1-(cu-.8)/.2:1;
            r.x=(.44*reach+(params?.headLook?.pitch??0))*n.neckShare;
            r.y=(-.78*reach+(params?.headLook?.yaw??0))*n.neckShare;
            r.z=.26*reach*n.neckShare;
          }else{
            r.x=(.036*breath+.25*attack+(clip==='graze'?.68+.07*Math.sin(3*t):0)+(params?.headLook?.pitch??0))*n.neckShare;
            r.y=(.05*Math.sin(t*1.5)+(params?.headLook?.yaw??0))*n.neckShare;
          }
        }else if(key==='jaw'){
          if(clip==='preen'){
            const cu=((t%2.4)+2.4)%2.4/2.4;
            const reach=cu<.18?0:cu<.34?(cu-.18)/.16:cu>.8?1-(cu-.8)/.2:1;
            r.x=(.12+.16*Math.abs(Math.sin(4*beat)))*reach;
          }else{
            r.x=jawAngle(clip,t,n.limits.rx[1],.04+.04*breath);
          }
        }else if(key.startsWith('ear'))r.z=n.side*(.15+.12*Math.sin(4*t+n.side));
        else if(key.startsWith('tail')||key.startsWith('segment')){
          r.y=(clip==='swim'?.4:.14)*Math.sin(t*(2+stride*5)-i*.63);
          r.x=.05*Math.sin(3*t-i*.35);
        }else if(key.startsWith('wing')){
          if(clip==='preen'){
            const cu=((t%2.4)+2.4)%2.4/2.4;
            const lift=cu<.2?cu/.2:cu>.84?1-(cu-.84)/.16:1;
            const reach=cu<.18?0:cu<.34?(cu-.18)/.16:cu>.8?1-(cu-.8)/.2:1;
            const fold=/(?:tip|outer)$/.test(key)?3:/(?:wrist|hand|mid)$/.test(key)?2:/(?:inner|lower)$/.test(key)?1:0;
            if(n.side<0){
              const liftZ=[.46,.34,.40,.18][fold];
              const trem=[.05,.07,.09,.11][fold]*Math.sin(4*beat)*reach;
              r.z=n.side*(liftZ*lift+trem);
              if(fold===0){r.y=n.side*(-.22*lift);r.x=.12*lift;}
            }else if(fold===0){
              r.z=n.side*(.03*lift);
            }
          }else{
            const outer=key.endsWith('outer');
            r.z=n.side*((clip==='fly'?.62:.055)*Math.sin(t*(clip==='fly'?5:2)-(outer?.8:0))+.22*attack);
          }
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
    if(isStrictProfile){
      const probeA=new Float64Array(nodes.length*6);
      const probeB=new Float64Array(nodes.length*6);
      const probeIdle=new Float64Array(nodes.length*6);
      const snap=(t,clip,out)=>{
        sample(nodes,t,clip,empty,false);
        if(fitted) for(const n of nodes) commitJoint(n);
        writePoseSnapshot(nodes,out);
      };
      try{
        snap(.74,'idle',probeIdle);
        for(const clip of ['idle','walk','run','attack',special]){
          snap(.13,clip,probeA);
          snap(.74,clip,probeB);
          if(!poseDiffers(probeA,probeB)) throw RangeError('Static rig slot '+clip);
          if(clip!=='idle' && !poseDiffers(probeB,probeIdle)) throw RangeError('Rig slot matches idle: '+clip);
        }
      }finally{
        for(const n of nodes){
          n.position.x=n.pivotLocal.x;n.position.y=n.pivotLocal.y;n.position.z=n.pivotLocal.z;
          n.rotation.x=0;n.rotation.y=0;n.rotation.z=0;
          n.scale=undefined;
        }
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
    const withRooted=src=>rooted?{...(src??empty),rooted:true}:src;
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
      cloneDriver=new CreatureMotionDriver(clone,withRooted(dnaArg??traits??baseDNA??{}),instanceId,pace);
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
      activeDriver=new CreatureMotionDriver(proxy,withRooted({}),ctx.instanceId??id,pace);
      return activeDriver;
    }
    let exposedMotionFit=motionFit;
    const handle={
      assetId:id,special,fitted,oral:profile.oral,lodStep:step,object3D:root,
      get resolvedMotionFit(){return motionFit;},
      get motionFit(){return exposedMotionFit;},
      set motionFit(value){exposedMotionFit=value===rawInput?motionFit:value;},
      bindMotion,bounds,stats,joints,archetype,rigSchema:schema,craftTier:MASTER,
      clips:['idle','walk','run','attack',special],variants,animate,
      limitsDiagnostics,jointLimitsCompat,
      ...(rooted?{fixedRoot:true}:{}),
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
      activeDriver=new CreatureMotionDriver(handle,withRooted(dna),ctx.instanceId??id,pace);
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
