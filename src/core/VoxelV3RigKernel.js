import { actionsFor } from './creature_motion/CreatureActions.js';
import { CreatureMotionDriver } from './creature_motion/CreatureMotionDriver.js';
import {grid,MASTER} from './VoxelV3SurfaceCraft.js';

export const profiles=Object.freeze({
  quadruped:{bones:16,special:'graze',pace:5}, biped:{bones:12,special:'roar',pace:4},
  winged_drake:{bones:18,special:'fly',pace:3}, avian:{bones:10,special:'fly',pace:7},
  serpentine_aquatic:{bones:7,special:'swim',pace:3}, arachnid:{bones:18,special:'scuttle',pace:8},
  slime_elemental:{bones:3,special:'pulse',pace:4}, wagon:{bones:5,special:'roll',pace:4},
});
const vec=(x=0,y=0,z=0)=>({x,y,z});
const empty=Object.freeze({});
const axes=['x','y','z'];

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
    ctx.inspectGrid?.(g,name,origin.map((n,i)=>n-anchor[i]));
    // Preserve the true joint pivot when the greedy mesher recentres occupied cells.
    const meshGrid=step===1?g:g.downsample(step);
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
    // Keep old outer-wing sockets addressable without traversing a wrist twice.
    for(const side of ['L','R']) {
      const outer='wing_'+side+'_outer',wrist=joints['wing_'+side+'_wrist'];
      if(wrist && !joints[outer]) Object.defineProperty(joints,outer,{value:wrist});
    }
    function sample(pose,t,clip='idle',params=empty){
      if(clip==='special')clip=special;
      const run=clip==='run',speed=run?1.85:1;
      const stride=run?.63:clip==='walk'||clip==='scuttle'?.36:0;
      const beat=t*pace*speed,breath=Math.sin(2*t),attack=clip==='attack'?Math.pow((1-Math.cos(5*t))*.5,3):0;
      for(let i=0;i<pose.length;i++){
        const n=pose[i],key=n.name,r=n.rotation,p=n.position,b=n.pivotLocal;
        p.x=b.x;p.y=b.y;p.z=b.z;r.x=0;r.y=0;r.z=0;
        const swing=Math.sin(beat+n.phase);
        if(key==='pelvis'||key==='torso'||key==='body'){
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
          r.x=.036*breath+.25*attack+(clip==='graze'?.68+.07*Math.sin(3*t):0)+(params.headLook?.pitch??0)*.33;
          r.y=.05*Math.sin(t*1.5)+(params.headLook?.yaw??0)*.33;
        }else if(key==='jaw')r.x=.04+.04*breath+.63*attack+(clip==='roar'?.65:0);
        else if(key.startsWith('ear'))r.z=n.side*(.15+.12*Math.sin(4*t+n.side));
        else if(key.startsWith('tail')||key.startsWith('segment')){
          r.y=(clip==='swim'?.4:.14)*Math.sin(t*(2+stride*5)-i*.63);
          r.x=.05*Math.sin(3*t-i*.35);
        }else if(key.startsWith('wing')){
          const outer=key.endsWith('outer');
          r.z=n.side*((clip==='fly'?.62:.055)*Math.sin(t*(clip==='fly'?5:2)-(outer?.8:0))+.22*attack);
        }else if(key.startsWith('wheel'))r.x=t*(run?7:clip==='idle'?.65:clip==='roll'?5:3);
        profile.solve?.(n,t,clip,params);
        if(n.object3D){
          n.object3D.rotation.set(r.x,r.y,r.z);
          n.object3D.position.set(p.x,p.y,p.z);
        }
      }
    }
    function animate(t,clip,params){
      if(!disposed) sample(nodes,t,clip,params);
    }
    // A zone clone borrows the skeleton and solver only. Its pose must survive raw buffer disposal.
    function bindMotion(group,dna,instanceId){
      const pose=nodes.map(n=>({...n,rotation:vec(),position:{...n.pivotLocal},
        object3D:group.getObjectByName(n.name)}));
      const clone={assetId:id,archetype,special,joints:pose,animate:(t,clip,params)=>sample(pose,t,clip,params)};
      return new CreatureMotionDriver(clone,dna,instanceId,pace);
    }
    const handle={assetId:id,special,object3D:root,bindMotion,bounds,stats,joints,archetype,rigSchema:schema,craftTier:MASTER,
      clips:['idle','walk','run','attack',special],animate,
      get disposed(){return disposed;},isDisposed:()=>disposed,
      dispose(){disposed=true;for(const n of nodes){n.object3D=null;n.buffers.length=0;n.children.length=0;}}};
    const declared=ctx.availableActions??options.availableActions;
    const dna=ctx.motionProfile??options.motionProfile??(declared && archetype!=='wagon'?empty:null);
    handle.availableActions=actionsFor(archetype,nodes,declared??dna?.availableActions,id);
    if(dna){
      const driver=new CreatureMotionDriver(handle,dna,ctx.instanceId??id,pace);
      handle.motionProfile=driver.dna;
      handle.animate=driver.update.bind(driver);
    }else if(handle.availableActions.length){
      // Catalogue rigs retain their original pose solver and timing for the five slots.
      let extra;
      handle.animate=(t,clip='idle',params)=>{
        if(handle.clips.includes(clip) || clip==='special' || !handle.availableActions.includes(clip)){
          if(extra) extra.clip=null;
          return animate(t,clip,params);
        }
        extra??=new CreatureMotionDriver({assetId:id,joints,archetype,animate,
          get disposed(){return disposed;}},{},id,pace);
        return extra.update(t,clip,params);
      };
    }
    return handle;
  }
  return {bone,complete};
}
