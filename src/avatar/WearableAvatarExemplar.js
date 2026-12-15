import * as THREE from 'three';
import { VoxelCraftGrid } from '../core/VoxelCraftKernel.js';
import { copyVoxelGeometry } from '../core/asset_runtime/SpecialMaterialChannels.js';
import { createPlayableAvatar } from './PlayableAvatarRig.js';
import { AVATAR_ACTIONS, sampleAvatarPose } from './AvatarActions.js';
import { WearableMounts } from './WearableMounts.js';
import { createFirstPersonView } from './FirstPersonViewmodel.js';

const teal = 0x225665, navy = 0x20334c, bronze = 0xb78242, gold = 0xf5ca7c;
const steel = 0x647992, iron = 0x39445c;
const canvas = (x,y,z) => new VoxelCraftGrid(x,y,z,{voxelSizeMeters:0.01});
function buffers(grid,lod,minY,offsetZ = 0) {
  if (grid.pruneFloatingVoxels().pruned) throw new Error('Disconnected garment');
  const {buffers} = grid.meshWithBakedAO({lodStep:lod+1});
  for (const {positions} of buffers) for (let i = 0; i < positions.length; i += 3) {
    positions[i+1] += minY;
    positions[i+2] += offsetZ;
  }
  return buffers;
}

// Bevel the corners, fold a narrower lip into the joint, and leave the central bore open.
function shell(lod,w,h,d,minY,metal = false,offsetZ = 0) {
  const g = canvas(w,h,d), key = metal ? 'forged_metal' : 'fabric';
  for (let y = 0; y < h; y++) {
    const fold = y >= h-3 ? 2 : 0;
    const trim = y < 2 || y === h-4 || y === h-5;
    for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) {
      const a = Math.min(x,w-1-x), b = Math.min(z,d-1-z);
      const bevel = Math.min(a,b,Math.floor((a+b-4)/2));
      if (bevel < fold || bevel >= fold+3) continue;
      const seam = Math.abs(x-(w-1)/2);
      const center = z > d/2 && seam < 1.5;
      const motif = z > d/2 && Math.abs(seam+Math.abs(y-h*0.56)-h*0.23) < 1;
      let color = metal ? (y%6 < 2 ? iron : steel) : (a < 4 ? navy : teal);
      if (trim || motif || center) color = (y%5 === 0 || motif) ? gold : bronze;
      if (fold) color = metal ? iron : navy;
      g.set(x,y,z,color,key);
    }
  }
  return buffers(g,lod,minY,offsetZ);
}

function lantern(lod) {
  const g = canvas(16,49,16);
  g.box(6,0,6,9,26,9,0x603837,'timber');
  for (const y of [1,19,24,42]) g.box(4,y,4,11,y+2,11,bronze,'brass');
  for (const y of [26,40]) g.box(0,y,0,15,y+1,15,gold,'brass');
  for (const x of [1,13]) for (const z of [1,13]) g.box(x,28,z,x+1,39,z+1,iron,'brass');
  g.box(4,28,4,11,39,11,0x68cff6,'emissive_rune');
  g.box(6,45,6,9,48,9,0x9ceaff,'emissive_rune');
  return buffers(g,lod,0);
}

function outfit(lod) {
  const jacket = {chest:shell(lod,52,34,36,-0.226),spine:shell(lod,42,22,30,-0.158)};
  const guards = {};
  for (const side of ['L','R']) {
    jacket['upperArm.'+side] = shell(lod,21,30,22,-0.27,false,0.01);
    guards['forearm.'+side] = shell(lod,22,25,23,-0.21,true,0.043);
    guards['shoulder.'+side] = shell(lod,25,14,26,-0.085,true);
  }
  const make = (id,slot,layer,wearableParts,coverageMask,extra = {}) => ({
    rigSchema:'voxel_v3_wearable',lodLevel:lod,wearableParts,
    garmentMeta:{id,slot,layer,coverageMask,requiredBones:Object.keys(wearableParts).filter(k => !k.startsWith('grip.')),
      preserveMask:['HEAD','NECK','HAND_L','HAND_R'],clearanceByRegion:{},incompatibleTags:[]},
    ...extra,
  });
  const grip = new THREE.Matrix4().makeTranslation(0,0.105,0).toArray();
  return [
    make('harbor_coat','upper_outfit',2,jacket,['CHEST','BACK','ABDOMEN','UPPER_ARM_L','UPPER_ARM_R']),
    make('tide_guards','arm_armor',3,guards,['FOREARM_L','FOREARM_R']),
    make('watch_cap','headwear_hat',1,{head:shell(lod,40,10,42,0.245,true)},[]),
    make('harbor_cape','cloak_backpiece',4,{},[],{
      exclusiveChannels:['CAPE_VOLUME'],
      clothPanels:[{socketId:'cape.root',channel:'cloth_wearable',pinnedEdge:'top',
        buffer:{cols:lod ? 6 : 10,rows:lod ? 8 : 12,width:0.45,length:0.92,offsetZ:-0.045}}],
    }),
    make('beacon','main_hand',1,{'grip.R':lantern(lod)},[],{
      attachmentProfile:{primarySocket:'grip.R',primaryGrip:grip,stowSocket:'belt.R',stowGrip:grip,
        inheritScale:false,clearanceShapes:[],exclusiveChannels:['HAND_R']},
      firstPersonViewmodel:{offset:[0,0,0],euler:[0,0,0],scale:1,swayGain:0.3},
    }),
  ];
}

function displayStand(channels) {
  const stand = new THREE.Group(), grid = canvas(94,8,66);
  stand.name = '__display_stand';
  stand.userData.isDisplayStand = true;
  grid.box(0,0,0,93,1,65,0x302332);
  grid.box(1,2,1,92,3,64,bronze);
  grid.box(3,4,3,90,7,62,0x584132);
  for (const b of buffers(grid,0,-0.08))
    stand.add(new THREE.Mesh(copyVoxelGeometry(b),channels.get(b.materialKey)));
  return stand;
}

export function buildWearableAvatarExemplar(ctx = {}) {
  const lodLevel = ctx.lodLevel > 0 ? 1 : 0;
  const avatar = createPlayableAvatar({...ctx,actorId:ctx.actorId ?? 'exemplar_wearable_avatar'});
  const group = avatar.root, mounts = new WearableMounts({avatar});
  const descriptors = outfit(lodLevel);
  const byId = new Map(descriptors.map(d => [d.garmentMeta.id,d]));
  const result = mounts.applyAppearance({actorId:avatar.actorId,equippedIds:[...byId.keys()]},byId);
  if (!result.ok) {
    avatar.dispose();
    throw new Error(result.reasonZh);
  }
  const view = createFirstPersonView(avatar);
  let stand, last = 0, disposed = false;
  function setMode(mode) {
    if (disposed) return;
    if (mode === 'exhibit') {
      stand ??= displayStand(avatar.channels);
      if (!stand.parent) group.add(stand);
    } else if (mode === 'wearable') stand?.removeFromParent();
    else throw new RangeError('Unknown preview mode');
    group.userData.mode = mode;
  }
  setMode(ctx.mode ?? 'wearable');
  return {
    assetId:'exemplar_wearable_avatar',group,avatar,mounts,view,setMode,descriptors,
    availableActions:Object.keys(AVATAR_ACTIONS),
    get stats() {
      let vertexCount = 0, drawCalls = 0;
      group.traverseVisible(node => {
        if (!node.isMesh || !node.layers.isEnabled(0)) return;
        vertexCount += node.geometry.attributes.position.count;
        drawCalls++;
      });
      return {lodLevel,vertexCount,drawCalls};
    },
    animate(tSec,clip = 'idle',params = {}) {
      if (disposed) return;
      const t = params.attackElapsed ?? params.actionElapsed ?? tSec;
      const seconds = clip === 'attack' && params.attackElapsed == null && params.actionElapsed == null ? t%1.04 : t;
      sampleAvatarPose(avatar,{...params,clip,elapsedMs:seconds*1000});
      mounts.update(Math.max(0,tSec-last),params.distanceM ?? params.distance ?? 0);
      if (!ctx.channels) avatar.channels.update(tSec,params.hour,params.focus);
      last = tSec;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      view.dispose();
      mounts.dispose();
      if (stand) {
        stand.removeFromParent();
        for (const node of stand.children) node.geometry.dispose();
        stand.clear();
      }
      avatar.dispose();
    },
  };
}
