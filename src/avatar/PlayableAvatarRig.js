import * as THREE from 'three';
import {
  CANONICAL_BONE_IDS, ensureCanonicalBonesOnCharacterGroup, attachNonEnumerableMapCompat,
} from '../physics/RigAttachmentResolver.js';
import {
  createContractCharacterRig3D, PLAYABLE_17_RACE_IDS, DEFAULT_JOINT_OVERLAP_RING_M,
} from '../physics/GarmentFitResolver.js';
import { SpecialMaterialChannels, copyVoxelGeometry } from '../core/asset_runtime/SpecialMaterialChannels.js';
import { VoxelCraftGrid } from '../core/VoxelCraftKernel.js';

const extraSockets = ['grip.L','grip.R','belt.L','belt.R','back.high','back.low','cape.root'];
const sides = ['L','R'];

function paint(geometry, hex) {
  const color = new THREE.Color(hex);
  const attr = new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count*3),3);
  for (let i = 0; i < attr.count; i++) attr.setXYZ(i,color.r,color.g,color.b);
  geometry.setAttribute('color',attr);
}

function portrait() {
  const grid = new VoxelCraftGrid(34,34,36,{voxelSizeMeters:0.01});
  for (let y = 0; y < 34; y++) {
    const trim = y < 3 ? 3-y : Math.max(0,y-30);
    for (let z = 0; z < 35; z++) {
      const edge = trim + Math.max(0,4-z,z-30);
      const hair = y > 26 || z < 6 || (z < 29 && y > 17);
      grid.box(edge,y,z,33-edge,y,z,hair ? y > 30 ? 0x513336 : 0x382831 : 0xc98961);
    }
  }
  for (const x of [8,21]) {
    grid.box(x,14,34,x+4,17,34,0xffe6c0);
    grid.box(x+1,14,34,x+3,17,34,0x233841);
    grid.set(x+1,17,34,0xdef8f1);
    grid.box(x-1,20,34,x+5,21,34,0x492c29);
  }
  grid.box(15,10,35,18,13,35,0xb27053);
  grid.box(13,6,34,20,6,34,0x81463b);
  for (let x = 3; x < 31; x++) grid.box(x,23+Math.floor(x/8),34,x,28,34,0x432d33);
  return copyVoxelGeometry(grid.meshWithBakedAO().buffers[0]);
}

export function createPlayableAvatar({
  actorId, raceId = 'human', heightScale = 1, bodyBuildId = 'balanced', channels, headSockets = false,
}) {
  if (typeof actorId !== 'string' || !actorId.trim() || !PLAYABLE_17_RACE_IDS.includes(raceId) ||
      !Number.isFinite(heightScale)) throw new RangeError('Invalid playable avatar');
  const table = channels ?? new SpecialMaterialChannels();
  const rig = createContractCharacterRig3D({raceId,heightScale,bodyBuildId});
  const {root,bodyProfile:bp,regionNodes,voxelSize:vs} = rig;
  const {canonicalBones:bones,canonicalSockets:defs} =
    ensureCanonicalBonesOnCharacterGroup(root,{bodyProfile:bp});
  const width = root.scale.x, depth = root.scale.z;
  const head = bp.headScale * Math.sqrt(bp.stature/1.76);
  const leg = bp.legLength/(19*vs), arm = bp.armLength/(15.5*vs);
  const torso = (bp.stature-bp.legLength-0.34*head)/(16*vs);
  // Bake morphs into bind offsets and vertices so animated joints have unit, orthogonal bases.
  root.scale.setScalar(1);
  root.name = actorId;
  root.userData.isCanonicalBoneNode = true;
  const frames = {};
  const geometries = new Set();
  const ring = DEFAULT_JOINT_OVERLAP_RING_M;
  function link(id, parent, xyz, pivot, offset, scale) {
    const bone = bones[id];
    bones[parent].add(bone);
    bone.position.set(...xyz);
    frames[id] = {pivot,offset,scale};
  }
  function partition(id, region, yMin, yMax, tint) {
    const mesh = regionNodes[region], g = mesh.geometry;
    const {offset,scale} = frames[id];
    const {min,max} = g.boundingBox;
    const sy = (yMax-yMin)/(max.y-min.y);
    const ty = yMin-min.y*sy;
    g.scale(scale[0],sy,scale[2]).translate(-offset[0]*scale[0],ty,-offset[2]*scale[2]);
    paint(g,tint);
    bones[id].add(mesh);
    mesh.userData.boneId = id;
    table.bind(mesh,'skin');
    geometries.add(g);
  }
  // A recessed joint insert survives the region mask when both adjacent sleeves are hidden.
  function insert(id, x, halfWidth, halfHeight, halfDepth, shade) {
    const g = new THREE.BoxGeometry(2*halfWidth,2*halfHeight,2*halfDepth).translate(x,0,0);
    paint(g,shade);
    const mesh = new THREE.Mesh(g,table.get('skin'));
    mesh.name = 'joint/'+id;
    mesh.userData.boneId = id;
    mesh.userData.overlapRingMeters = ring;
    table.bind(mesh,'skin');
    bones[id].add(mesh);
    geometries.add(g);
  }
  const trunk = [width,torso,depth], zero = [0,0,0];
  const hip = bp.legLength, v = torso*vs;
  link('pelvis','root',[0,hip,0],'torsoMesh',zero,trunk);
  link('spine','pelvis',[0,5.5*v,0],'torsoMesh',[0,5.5*vs,0],trunk);
  link('chest','spine',[0,6.5*v,0],'torsoMesh',[0,12*vs,0],trunk);
  link('neck','chest',[0,3*v,0],'torsoMesh',[0,15*vs,0],trunk);
  link('head','neck',[0,v,0],'headPivot',zero,[head,head,head]);
  partition('pelvis','PELVIS',-2.2*v,2*v+ring,0x523c38);
  partition('spine','ABDOMEN',-3.5*v,0.5*v+ring,0x405160);
  partition('chest','CHEST',-6*v,2*v,0x587486);
  partition('chest','BACK',-6*v,2*v,0x475c72);
  partition('neck','NECK',-v-ring,v+ring,0xb87758);
  regionNodes.HEAD.geometry.dispose();
  regionNodes.HEAD.geometry = portrait().scale(head,head,head);
  regionNodes.HEAD.userData.boneId = 'head';
  bones.head.add(regionNodes.HEAD);
  table.bind(regionNodes.HEAD,'skin');
  geometries.add(regionNodes.HEAD.geometry);
  for (const side of sides) {
    const sign = side === 'L' ? -1 : 1, prefix = side === 'L' ? 'left' : 'right';
    const a = vs*arm, l = vs*leg;
    const armPivot = prefix+'ArmPivot', legPivot = prefix+'LegPivot';
    const armScale = [width,arm,depth], legScale = [bp.hipWidth/0.35,leg,depth];
    const shoulder = [sign*8.75*vs*width,2*v,0];
    link('shoulder.'+side,'chest',shoulder,armPivot,zero,armScale);
    link('upperArm.'+side,'chest',shoulder,armPivot,zero,armScale);
    link('forearm.'+side,'upperArm.'+side,[0,-7.5*a,0.2*vs*depth],armPivot,[0,-7.5*vs,0.2*vs],armScale);
    link('hand.'+side,'forearm.'+side,[0,-6.6*a,2.1*vs*depth],armPivot,[0,-14.1*vs,2.3*vs],armScale);
    link('thigh.'+side,'pelvis',[sign*bp.hipWidth*0.35,0,0],legPivot,zero,legScale);
    link('shin.'+side,'thigh.'+side,[0,-9.5*l,0],legPivot,[0,-9.5*vs,0],legScale);
    link('foot.'+side,'shin.'+side,[0,-8.5*l,vs*depth],legPivot,[0,-18*vs,vs],legScale);
    partition('upperArm.'+side,'UPPER_ARM_'+side,-7.5*a,ring,0x486077);
    partition('forearm.'+side,'FOREARM_'+side,-6.6*a,ring,0xb77757);
    partition('hand.'+side,'HAND_'+side,-1.4*a,1.2*a+ring,0xd69970);
    partition('thigh.'+side,'THIGH_'+side,-9.5*l,ring,0x344054);
    partition('shin.'+side,'SHIN_'+side,-8.5*l,ring,0x4b3932);
    partition('foot.'+side,'FOOT_'+side,-l,2.2*l+ring,0x382c2c);
    insert('shoulder.'+side,-sign*0.04*width,0.05*width+ring,0.05*torso,0.06*depth,0x2f3f51);
    insert('forearm.'+side,0,0.059*width,0.045*arm,0.057*depth,0x3b3241);
  }
  for (const node of [rig.torsoMesh,rig.leftArmPivot,rig.rightArmPivot,rig.leftLegPivot,rig.rightLegPivot,rig.headPivot])
    node.removeFromParent();

  const sockets = attachNonEnumerableMapCompat({...bones});
  for (const id of headSockets ? [...extraSockets, 'head.crown', 'head.face'] : extraSockets) {
    const def = defs[id], node = new THREE.Group();
    node.name = id;
    node.userData.socketId = id;
    node.applyMatrix4(new THREE.Matrix4().fromArray(def.localMatrix));
    bones[def.parentBoneId].add(node);
    sockets[id] = node;
  }
  const eye = new THREE.Group();
  eye.name = 'eye';
  eye.position.set(0,0.16*head,0.175*head);
  bones.head.add(eye);
  const bindPose = {};
  for (const id of CANONICAL_BONE_IDS) {
    const bone = bones[id];
    bindPose[id] = {position:bone.position.clone(),quaternion:bone.quaternion.clone()};
  }
  const thighLength = Math.abs(bindPose['shin.L'].position.y);
  const shinLength = Math.abs(bindPose['foot.L'].position.y);
  const rigMetrics = Object.freeze({
    thighLength,
    shinLength,
    fullLegLength: thighLength + shinLength,
    footSoleOffset: Math.max(0.01, bp.legLength - thighLength - shinLength),
    armUpperLength: Math.abs(bindPose['forearm.L'].position.y),
    armForearmLength: Math.abs(bindPose['hand.L'].position.y),
    shoulderHalfSpan: Math.abs(bindPose['upperArm.R'].position.x),
    hipHalfSpan: Math.abs(bindPose['thigh.R'].position.x),
  });
  root.updateMatrixWorld(true);
  let disposed = false;
  return {
    actorId,root,bones,sockets,bodyProfile:bp,bindPose,frames,eye,channels:table,rigMetrics,
    dispose() {
      if (disposed) return;
      disposed = true;
      root.dispatchEvent({type:'avatar-dispose'});
      root.removeFromParent();
      root.clear();
      for (const g of geometries) g.dispose();
      geometries.clear();
      if (!channels) table.dispose();
    },
  };
}
