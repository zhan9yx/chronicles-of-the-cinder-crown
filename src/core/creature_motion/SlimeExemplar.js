import * as THREE from 'three';
import { VoxelCraftGrid } from '../VoxelCraftKernel.js';
import { SpecialMaterialChannels, copyVoxelGeometry } from '../asset_runtime/SpecialMaterialChannels.js';
import { actionsFor } from './CreatureActions.js';

const gel = 'translucent_gel', core = 'emissive_rune', details = 'opaque_voxel';
const actions = actionsFor('slime_elemental', [], ['attack_charge','hit_flinch','sleep','death']);

// Re-carve the inclusions at the target pitch. A majority filter would erase the small bubbles.
function sculpt(lod, tint, nucleus) {
  const r = lod ? 10 : 20, height = lod ? 14 : 28;
  const grid = new VoxelCraftGrid(2*r+1, height, 2*r+1, {
    voxelSizeMeters:0.7/height, materialKeys:[gel,core,details],
  });
  for (let y = 0; y < height; y++) {
    const t = (y+0.5)/height;
    const width = r*Math.sqrt(1-((t-0.24)/0.76)**2)*(1-0.12*t);
    for (let z = -r; z <= r; z++) for (let x = -r; x <= r; x++) {
      const u = (x - 0.07*r*t*t)/width, v = z/(width*0.88);
      if (u*u+v*v > 1) continue;
      const shade = y < 2 ? 0x177780 : t > 0.93 ? 0x96f7db : t > 0.76 ? 0x5ee2c3 :
        t < 0.17 ? 0x249b97 : tint;
      grid.set(x+r,y,z+r,shade,gel);
    }
  }
  const cy = Math.round(height*0.41), radius = Math.floor(r*0.25);
  grid.ellipsoid(r,cy,r,radius,radius,radius,nucleus,core);
  grid.ellipsoid(r-1,cy+1,r+1,radius-1,radius-1,radius-1,0xffef97,core);
  const eyeY = Math.floor(height*0.57), eyeZ = r+Math.floor(r*0.56);
  for (const s of [-1,1]) {
    const x = r+s*Math.round(r*0.28);
    grid.box(x-1,eyeY-1,eyeZ,x+(lod ? 0 : 1),eyeY+(lod ? 1 : 2),eyeZ,0x153445,details);
    grid.set(x-1,eyeY+1,eyeZ,0xfffbdf,details);
  }
  for (const [x,y,z,size,col] of [
    [-0.55,0.32,0.27,0.09,0xa8fff4], [0.51,0.26,0.22,0.06,0xb2f6e0],
    [0.23,0.71,-0.16,0.07,0xeafff6], [-0.33,0.65,-0.32,0.05,0x91e8f1],
    [0.52,0.46,-0.29,0.08,0xe5fef1], [-0.12,0.78,0.12,0.04,0xd6ffff],
  ]) {
    const a = Math.max(0.5,r*size);
    grid.ellipsoid(r+Math.round(x*r),Math.floor(y*height),r+Math.round(z*r),a,a,a,col,details);
  }
  return grid.meshWithBakedAO({aoStrength:0, heightGroundShade:0});
}

export function buildSlimeExemplar(ctx = {}) {
  const channels = ctx.channels ?? new SpecialMaterialChannels();
  const lodLevel = ctx.lodLevel > 0 ? 1 : 0;
  const {buffers,stats,bounds} = sculpt(lodLevel,ctx.gelColor ?? 0x32c6ae,ctx.coreColor ?? 0xff9749);
  const group = new THREE.Group(), body = new THREE.Group();
  group.name = 'exemplar_slime';
  group.add(body);
  const nodes = {};
  for (const buffer of buffers) {
    const geometry = copyVoxelGeometry(buffer);
    geometry.userData.phase = ctx.phase ?? 0;
    const mesh = new THREE.Mesh(geometry, channels.get(buffer.materialKey));
    channels.bind(mesh,buffer.materialKey);
    mesh.name = buffer.materialKey === gel ? 'gel' : buffer.materialKey === core ? 'nucleus' : 'bubbles_and_eyes';
    nodes[mesh.name] = mesh;
    body.add(mesh);
  }
  let disposed = false;
  return {
    assetId:group.name, group, availableActions:[...actions], stats:{...stats,lodLevel}, bounds,
    animate(tSec, clip = 'idle', params = {}) {
      if (disposed) return;
      if (!actions.includes(clip)) throw new RangeError('Unknown slime action');
      if (!ctx.channels) channels.update(tSec, params.hour, params.focus);
      const t = params.attackElapsed ?? params.actionElapsed ?? tSec;
      const beat = t*(clip === 'run' ? 11 : 6);
      const strike = Math.sin(Math.PI*THREE.MathUtils.clamp(t/0.76,0,1));
      let squash = 0;
      switch (clip) {
        case 'walk': squash = 0.06*Math.sin(beat); break;
        case 'run': squash = 0.12*Math.sin(beat); break;
        case 'attack': squash = -0.2*Math.sin(8*t)*strike; break;
        case 'attack_charge': squash = -0.27*strike; break;
        case 'special': squash = 0.19*Math.sin(beat); break;
        case 'hit_flinch': squash = -0.25*Math.sin(15*t)*Math.exp(-4*t); break;
        case 'sleep': squash = -0.32+0.018*Math.sin(2*t); break;
        case 'death': squash = -0.78*THREE.MathUtils.smoothstep(t,0,1); break;
      }
      const spread = 1/Math.sqrt(1+squash);
      body.scale.set(spread,1+squash,spread);
      nodes.nucleus.position.y = 0.011*Math.sin(2.8*t);
      nodes.bubbles_and_eyes.position.y = 0.008*Math.sin(2.3*t+1.1);
      group.userData.clip = clip;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      group.removeFromParent();
      for (const mesh of body.children) mesh.geometry.dispose();
      body.clear();
      group.clear();
      if (!ctx.channels) channels.dispose();
    },
  };
}
