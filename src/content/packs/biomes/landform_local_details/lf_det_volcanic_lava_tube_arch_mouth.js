/**
 * @file lf_det_volcanic_lava_tube_arch_mouth.js
 * Volcanic local landform detail: Cooled Lava Tube Arch Mouth (冷凝固结熔岩管拱口)
 * Strictly dry-shell walkable natural basaltic arch (>= 2.6m tall, >= 2.2m wide clearance).
 * True-scale geological outcrop (voxelSizeMeters = 0.0625, 16 vox/m).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'lf_det_volcanic_lava_tube_arch_mouth';
const NAME = 'Volcanic Lava Tube Arch Mouth';
const NAME_ZH = '冷凝固结熔岩管拱口';
const VS = 0.0625;

function hash3(x, y, z, s = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, s = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const BASALT = [0x26282e, 0x31343b, 0x3d4149, 0x4b4f58, 0x585c63];
const OXIDE_LAYER = [0x5d392d, 0x704535, 0x4d3129];
const ASH_FLOOR = [0x454341, 0x54514e, 0x625f5a];

export function build(opts = {}) {
  const W = 104; // 6.5m wide
  const H = 72;  // 4.5m tall
  const D = 86;  // 5.375m deep
  const g = grid(W, H, D, VS);
  const cx = 52;
  const cz = 43;

  // Walkable tube opening: floor top at y = 3, inner arch ceiling at y = 51 => 48 vox = 3.0m clear height (>= 2.6m)
  // Inner half-width = 21 vox => 42 vox = 2.625m clear width (>= 2.2m)
  const floorY = 3;
  const innerRx = 21;
  const innerRy = 48;

  // Outer vaulted basalt arch shell
  for (let x = 3; x < W - 3; x++) {
    const lx = x - cx;
    for (let z = 3; z < D - 3; z++) {
      const lz = z - cz;
      const uz = lz / 38;
      if (Math.abs(uz) > 1.04) continue;

      // Grounded bedrock floor slab under entire arch mouth + walkable path
      const pathEdge = Math.abs(lx) / 46;
      const baseNoise = (hash2(Math.floor(x / 4), Math.floor(z / 4), 11) - 0.5) * 0.16;
      if (pathEdge * pathEdge + uz * uz * 0.8 + baseNoise < 0.96) {
        const isInsidePath = Math.abs(lx) <= innerRx + 2;
        const fh = isInsidePath ? floorY : floorY + Math.max(0, Math.round(hash2(x, z, 19) * 1.4));
        for (let y = 0; y <= fh; y++) {
          const n = hash3(x, y, z, 5);
          // Subtle ropy cooled pahoehoe ripples along the walkable floor
          const rope = Math.sin(z * 0.32 + Math.sin(x * 0.18) * 1.5);
          if (y === fh && isInsidePath && rope > 0.35) {
            g.set(x, y, z, ASH_FLOOR[Math.floor(n * ASH_FLOOR.length)], 'stone');
          } else {
            g.set(x, y, z, BASALT[Math.floor(n * 3)], 'stone');
          }
        }
      }

      // Asymmetric organic arch profile depth modulation (flared front mouth)
      const mouthFlare = 1 + (uz > 0 ? uz * 0.16 : uz * 0.08);
      const outerRx = 43 * mouthFlare + Math.sin(z * 0.14) * 2.5;
      const outerRy = 64 - Math.abs(uz) * 8 + (hash2(Math.floor(x / 6), Math.floor(z / 6), 31) - 0.5) * 5;

      // Outer buttress slope width near ground
      for (let y = 0; y < H - 2; y++) {
        // Compute normalized elliptical distance from arch bore center (cx, floorY)
        const ny = (y - floorY) / innerRy;
        const nx = lx / innerRx;
        const innerDist = Math.sqrt(nx * nx + ny * ny);

        // Guaranteed hollow walkable bore inside the arch
        if (y > floorY && innerDist < 1.0) continue;

        // Slightly thicker base buttresses for natural lava tube weight
        const baseFlare = y < 22 ? (22 - y) * 0.42 : 0;
        const onx = lx / (outerRx + baseFlare * 0.7);
        const ony = Math.max(0, y - floorY) / outerRy;
        const outerDist = Math.sqrt(onx * onx + ony * ony);

        // Ropy stepped lava crust ribs along outer shell
        const rib = Math.sin(y * 0.38 + z * 0.11 + Math.sin(x * 0.15)) * 0.055;
        const edgeJitter = (hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3), 53) - 0.5) * 0.08;
        if (outerDist + rib + edgeJitter > 1.0) continue;

        // Trim front/rear lip organically so the mouth looks fractured & natural
        const lipLimit = 36 + Math.sin(x * 0.16) * 3.0 + Math.cos(y * 0.21) * 2.5;
        if (Math.abs(lz) > lipLimit) continue;

        // Stratified volcanic flow layers visible on cut sides & arch vault
        const layerVal = Math.sin((y + Math.sin(x * 0.09) * 3 + Math.cos(z * 0.1) * 2) * 0.45);
        const n = hash3(x, y, z, 79);
        const isInnerCrust = innerDist < 1.18 && y > floorY;

        if (isInnerCrust) {
          g.set(x, y, z, BASALT[n < 0.5 ? 0 : 1], 'stone');
        } else if (layerVal > 0.68 && outerDist > 0.58) {
          g.set(x, y, z, OXIDE_LAYER[Math.floor(n * OXIDE_LAYER.length)], 'soil');
        } else {
          let idx = Math.floor((n * 0.5 + (y / H) * 0.55) * BASALT.length);
          idx = Math.max(0, Math.min(BASALT.length - 1, idx));
          g.set(x, y, z, BASALT[idx], 'stone');
        }
      }
    }
  }

  // Short cooled basaltic drip stalactites along high outer brow (keep >= 43 vox = 2.69m clearance)
  for (let i = -3; i <= 3; i++) {
    const sx = cx + i * 5;
    const dx = sx - cx;
    const browY = floorY + Math.round(innerRy * Math.sqrt(Math.max(0, 1 - (dx / innerRx) ** 2)));
    const dripLen = 2 + (Math.abs(i) % 3);
    const sz = cz + 29;
    if (browY - dripLen < floorY + 42) continue;
    for (let dy = 0; dy < dripLen; dy++) {
      g.set(sx, browY - dy, sz, BASALT[dy % 2], 'stone');
      if (dy < dripLen - 1) {
        g.set(sx + 1, browY - dy, sz, BASALT[1], 'stone');
        g.set(sx, browY - dy, sz - 1, BASALT[0], 'stone');
      }
    }
  }

  return finish(ID, g, opts, {
    name: NAME,
    nameZh: NAME_ZH,
    category: 'biome_wonder',
    subGroup: 'volcanic',
    landformFamily: 'volcanic',
    voxelSizeMeters: VS,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ID,
  name: NAME,
  nameZh: NAME_ZH,
  category: 'biome_wonder',
  subGroup: 'volcanic',
  landformFamily: 'volcanic',
  voxelSizeMeters: VS,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
