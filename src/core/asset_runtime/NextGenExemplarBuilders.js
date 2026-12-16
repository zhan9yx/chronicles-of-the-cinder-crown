import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { drawerPort, hostSpec } from '../../world/interaction/AtomicTemplates.js';
import { assembleMonument } from './MonumentalModularAssembler.js';

const stone=0xa39b87, chalk=0xd6c9ad, slate=0x3d525a, oak=0x674738, brass=0xc99d58;

// Small reference shapes only. Production libraries can supply the greedy AO buffers directly.
function masonry(parts) {
  const chunks = parts.map(([w,h,d,x,y,z,tint=stone])=>{
    const g = new THREE.BoxGeometry(w,h,d).translate(x,y,z);
    const c = new THREE.Color(tint);
    const colors = new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3);
    for (let i=0;i<colors.count;i++) colors.setXYZ(i,c.r,c.g,c.b);
    g.setAttribute('color',colors);
    return g;
  });
  const geometry = mergeGeometries(chunks);
  for (const g of chunks) g.dispose();
  return geometry;
}

function arcade(lod) {
  const parts = [[1,7,2,-2.5,3.5,0],[1,7,2,2.5,3.5,0],[6,1.5,2,0,7.75,0,chalk]];
  if (lod<2) for (const s of [-1,1]) {
    parts.push([1.5,0.6,2.5,s*2.5,0.3,0],[1.4,0.4,2.2,s*2.5,5.3,0,chalk]);
    for (let i=0;i<4;i++) parts.push([0.4,0.42,2,s*(1.8-i*0.39),5.74+i*0.36,0]);
  }
  if (!lod) {
    parts.push([6,0.32,2.5,0,8.5,0,slate],[0.7,1,2.3,0,6.9,0,brass]);
    for (let i=0;i<5;i++) parts.push([0.76,0.74,1.5,i*1.2-2.4,9,0,chalk]);
  }
  return {geometry:masonry(parts)};
}

function spire(lod) {
  const parts = [[6,13,6,0,6.5,0],[6.7,1,6.7,0,13,0,chalk]];
  const n = [12,6,3][lod];
  for (let i=0;i<n;i++) {
    const w=6*(1-i/n);
    parts.push([w,10/n,w,0,13.5+10*(i+0.5)/n,0,slate]);
  }
  if (lod<2) parts.push([0.24,2,0.24,0,24,0,brass]);
  return {geometry:masonry(parts)};
}

/** A 72 m forecourt arcade, two flanking spires and a vaulted carriage passage. */
export function buildPalaceGate({driver,budget,createInterior}) {
  const library=new Map([['arcade',[0,1,2].map(arcade)],['spire',[0,1,2].map(spire)]]);
  const bays=[{module:'arcade',position:[-33,0,0],count:12,step:[6,0,0]}];
  const glassPanes=[],clothParts=[];
  for (const s of [-1,1]) {
    bays.push({module:'spire',position:[s*39,0,0]},
      {module:'arcade',position:[s*39,0,-6],yaw:Math.PI/2,count:5,step:[6,0,0]});
    clothParts.push({position:[s*39,8,3.44],size:[2.5,7.6],phase:s,tint:0x92253b});
  }
  for (let i=0;i<12;i++) {
    if (i===5 || i===6) continue;
    glassPanes.push({position:[-33+i*6,3.5,0],size:[4,7],tint:i%2?0x93aabd:0x93bdb1});
  }
  const monument=assembleMonument({id:'palace_gate',bays,entrance:[3,0,0],
    surfaces:{glassPanes,clothParts}},library,{driver,budget,createInterior});
  let disposed=false;
  return {...monument,dispose(){
    if (disposed) return;
    disposed=true;
    monument.dispose();
    for (const lods of library.values()) for (const l of lods) l.geometry.dispose();
  }};
}

export function buildWindmillFountain(driver) {
  const root=new THREE.Group();
  const stonework=[[4.8,9,4.8,0,4.5,0,chalk],[5.5,1,5.5,0,9.5,0,slate],
    [4,0.24,4,8,0.12,0],[0.52,0.74,0.52,8,0.5,0]];
  for (const s of [-1,1]) stonework.push([4,0.7,0.25,8,0.35,s*1.95],
    [0.25,0.7,3.65,8+s*1.95,0.35,0]);
  const material=driver.materials.get('opaque_voxel');
  const base=new THREE.Mesh(masonry(stonework),material);
  const sails=new THREE.Group();
  sails.name='sails';
  sails.position.set(0,6.5,2.8);
  const blade=masonry([[0.18,5.7,0.2,0,2.85,0,oak],[1.1,4,0.08,0.57,3.5,0,chalk]]);
  for (let i=0;i<4;i++) {
    const arm=new THREE.Mesh(blade,material);
    arm.rotation.z=i*Math.PI/2;
    sails.add(arm);
  }
  root.add(base,sails);
  const binding=driver.bind(root,{
    kineticParts:[{node:'sails',axis:[0,0,1],mode:'rotate',speed:0.65}],
    waterLayout:{version:2,pools:[{id:'mill',bottomY:.24,levelY:.56,rimY:.7,waveM:.02,
      outlineXZ:[[6.175,-1.825],[9.825,-1.825],[9.825,1.825],[6.175,1.825]]}],
      flows:[{id:'spout',kind:'jet',source:[8,.87,0],receiver:'mill',widthM:.13,
        landingXZ:[8.75,0],apexY:2.04},
      {id:'spill',kind:'cascade',source:[8,.87,.26],receiver:'mill',widthM:.45,
        landingXZ:[8,.5],spanXZ:[1,0]}]},
  });
  return {root,sails,dispose(){
    binding.dispose();
    root.removeFromParent();
    base.geometry.dispose();
    blade.dispose();
  }};
}

export function buildMotionPair(entries,instanceId='pair') {
  const species=(id,motionProfile)=>entries.find(e=>e.id===id).buildVisual({motionProfile,instanceId});
  return {
    wolf:species('c2_fauna_northern_grey_wolf',{strideHz:1.83,sway:0.085,idle:'prowl',breathHz:0.68,tailLag:1.16}),
    stag:species('c2_fauna_forest_sika_deer',{strideHz:1.14,counter:0.09,idle:'graze',curiosity:0.31,windup:0.72}),
  };
}

/** Return a normal catalog entry. Its named children are independent at the authored pivots. */
export function furnitureEntry(chest=false) {
  const parts = chest ? [{node:'lid',type:'hinge',axis:[1,0,0],angle:-1.76}] :
    ['upper','lower'].map(node=>({node,type:'slide',axis:[0,0,1],distance:0.36}));
  return {
    id:chest?'ironbound_chest':'apothecary_cabinet', nameZh:chest?'包铁储物箱':'药材柜',
    bounds:{min:{x:-0.6,y:0,z:-0.4},max:{x:0.6,y:0.9,z:0.43}},
    atomicSpec:hostSpec(...parts.map(({node})=>drawerPort(node,node,node,[0,0,0],chest?8:1,['herb']))),
    furnishingMeta:{
      role:'storage',functionalSlotType:'storage_chest',motionClearanceM:chest?0:0.36,
      articulations:parts,storageProfile:{slots:chest?8:2,kind:chest?'chest':'cabinet',lockable:true,lootTags:['herb']},
      interactionSockets:parts.map(({node},i)=>({id:node,part:node,actionId:'store',
        labelZh:chest?'掀开箱盖':i?'拉开下屉':'拉开上屉',exitLabelZh:chest?'合上箱盖':'推回抽屉',
        approachLocal:{position:{x:chest?0:i*0.6-0.3,y:0,z:1.15},yaw:Math.PI},
        contactLocal:{position:{x:0,y:0,z:1},yaw:Math.PI},
        exitLocal:{position:{x:0,y:0,z:1.4},yaw:Math.PI}})),
    },
    buildVisual(){
      const root=new THREE.Group();
      const add=(name,blocks,y=0,z=0)=>{
        const mesh=new THREE.Mesh(masonry(blocks),new THREE.MeshStandardMaterial({vertexColors:true}));
        mesh.name=name;
        mesh.position.set(0,y,z);
        root.add(mesh);
      };
      const shell=[[1.2,0.09,0.8,0,0.045,0,oak],[1.2,0.72,0.08,0,0.4,-0.36,oak]];
      for (const s of [-1,1]) shell.push([0.08,0.72,0.72,0.56*s,0.4,0.04,oak]);
      if (chest) {
        shell.push([1.04,0.72,0.08,0,0.4,0.36,oak]);
        add('lid',[[1.2,0.14,0.8,0,0.07,0.4,oak],[0.16,0.13,0.03,0,0.06,0.81,brass]],0.76,-0.4);
      } else {
        shell.push([1.2,0.14,0.8,0,0.83,0,oak]);
        for (const [i,p] of parts.entries()) add(p.node,[
          [1.02,0.31,0.07,0,0,0.34,oak],[0.16,0.05,0.06,0,0,0.4,brass],
          [1,0.035,0.61,0,-0.13,0,oak],[1,0.24,0.04,0,0,-0.29,oak],
          ...[-1,1].map(s=>[0.04,0.24,0.6,0.48*s,0,0,oak]),
        ],0.595-i*0.34);
      }
      add('body',shell);
      return {object3D:root};
    },
  };
}

export { buildColossalHumpbackWhaleExemplar } from '../creature_motion/HumpbackExemplar.js';
export { buildFourFoldWyvernExemplar } from '../creature_motion/WyvernExemplar.js';
