import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'eco_can_steppe_sagebrush_tussock_group';
const NAME_ZH = '荒原蒿草与干草丛簇';
const NAME_EN = 'Steppe Sagebrush and Bunchgrass Tussock Group';
const SUB_GROUP = 'moorland';
const VOXEL_SIZE = 0.0625;

const DIM_X = 64; // 4.00 m
const DIM_Y = 44; // 2.75 m
const DIM_Z = 56; // 3.50 m
const CX = 32;
const CZ = 28;

// Varied sunlit and shaded foliage palette (>= 18 distinct tones)
const SAGE_DARK = [0x3d483f, 0x455248, 0x4c5a4f];
const SAGE_MID = [0x58685c, 0x627366, 0x6d7f71, 0x77897b];
const SAGE_LIGHT = [0x859789, 0x91a395, 0x9db0a1, 0xa8bba9, 0xb5c6b6];
const SAGE_FROST = [0xc2cfc0, 0xced9cb];

const GRASS_BASE = [0x5e4d2b, 0x6b5730, 0x786135];
const GRASS_MID = [0x8d7238, 0x9e813e, 0xb09045, 0xbe9e4f];
const GRASS_TIP = [0xcbb05c, 0xd8bf6d, 0xe2cc80, 0xebd996];

const BARK_SHADOW = [0x47413c, 0x524b45, 0x5c544d];
const BARK_MID = [0x6e665e, 0x7b7269, 0x877f76];
const BARK_SILVER = [0x999289, 0xa8a198, 0xb5aea6];
const ENDGRAIN_TONES = [0x8f7a5e, 0xa08b6e, 0x6e5d47];

const SOIL_CRACK = [0x4e3f2f, 0x594836];
const SOIL_BODY = [0x765e44, 0x82694c, 0x8f7555, 0x9b805f];
const SAND_DRIFT = [0xb0966e, 0xbca279, 0xc7af86];
const ROCK_TONES = [0x666159, 0x756f66, 0x847d73, 0x948c82, 0xa39b90, 0x56514a];

function hash3(x, y, z, seed = 101) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(arr, h) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(h * arr.length)))];
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function paintSoil(x, y, z) {
  const crackPattern = Math.abs(Math.sin(x * 0.37 + Math.cos(z * 0.29) * 1.4)) *
    Math.abs(Math.sin(z * 0.41 - Math.cos(x * 0.31) * 1.2));
  const h = hash3(x, y, z, 11);
  if (crackPattern < 0.08 && y >= 1) {
    return pick(SOIL_CRACK, h);
  }
  if (y === 0) return pick(SOIL_CRACK, h);
  return pick(SOIL_BODY, h);
}

function paintRock(x, y, z, topY) {
  const h = hash3(x, y, z, 29);
  const rel = (y / Math.max(1, topY));
  if (rel > 0.78) return ROCK_TONES[h > 0.45 ? 4 : 3];
  if (rel < 0.25) return ROCK_TONES[h > 0.5 ? 5 : 0];
  return pick(ROCK_TONES.slice(0, 4), h);
}

function paintSageBark(x, y, z) {
  const twist = Math.sin(y * 0.45 + x * 0.35 + z * 0.35);
  const h = hash3(x, y, z, 43);
  if (twist < -0.35) return pick(BARK_SHADOW, h);
  if (twist > 0.38) return pick(BARK_SILVER, h);
  return pick(BARK_MID, h);
}

function paintSageLeaf(x, y, z, cy, ry) {
  const h = hash3(x, y, z, 71);
  const ny = clamp((y - (cy - ry)) / Math.max(1, ry * 2), 0, 1);
  const sunBias = (x - CX) * 0.01 + (z - CZ) * 0.008;
  const s = clamp(ny * 0.78 + h * 0.3 + sunBias, 0, 1);
  if (s < 0.24) return pick(SAGE_DARK, h);
  if (s < 0.56) return pick(SAGE_MID, h);
  if (s < 0.85) return pick(SAGE_LIGHT, h);
  return pick(SAGE_FROST, h);
}

function buildGroundMound(g) {
  // Irregular stepped dry steppe earth patch anchored solidly at y = 0
  for (let z = 3; z < DIM_Z - 3; z += 1) {
    for (let x = 3; x < DIM_X - 3; x += 1) {
      const dx = (x - CX) / 26.5;
      const dz = (z - CZ) / 22.5;
      const angle = Math.atan2(dz, dx);
      const wobble = 1.0 + 0.14 * Math.sin(angle * 3.0 + 0.4) + 0.08 * Math.cos(angle * 5.0 - 0.8);
      const r = Math.hypot(dx, dz) / wobble;
      if (r > 1.0) continue;

      const ridge = 1.1 * Math.sin(x * 0.16) * Math.cos(z * 0.18);
      const hVal = Math.max(0, Math.round((1.0 - r * r) * 3.6 + ridge * (1.0 - r)));
      for (let y = 0; y <= hVal; y += 1) {
        const isSandPocket = y === hVal && y >= 1 && (
          Math.sin(x * 0.22 - z * 0.19) > 0.48 || (r > 0.62 && hash3(x, y, z, 19) > 0.58)
        );
        if (isSandPocket) {
          g.set(x, y, z, pick(SAND_DRIFT, hash3(x, y, z, 23)), 'sand');
        } else {
          g.set(x, y, z, paintSoil(x, y, z), 'soil');
        }
      }
    }
  }
}

function getGroundY(g, x, z) {
  const ix = clamp(Math.round(x), 0, DIM_X - 1);
  const iz = clamp(Math.round(z), 0, DIM_Z - 1);
  for (let y = Math.min(8, DIM_Y - 1); y >= 0; y -= 1) {
    if (g.isSolid(ix, y, iz)) return y;
  }
  return 0;
}

function buildWeatheredRocks(g) {
  const rocks = [
    { x: 20, z: 36, rx: 5.2, ry: 3.1, rz: 4.0 },
    { x: 43, z: 19, rx: 4.5, ry: 2.8, rz: 3.8 },
    { x: 35, z: 40, rx: 3.2, ry: 2.0, rz: 2.8 },
    { x: 14, z: 22, rx: 2.8, ry: 1.8, rz: 2.4 },
    { x: 48, z: 34, rx: 3.4, ry: 2.2, rz: 2.6 },
  ];
  for (const rk of rocks) {
    const gy = Math.max(0, getGroundY(g, rk.x, rk.z) - 1);
    const cy = gy + rk.ry * 0.55;
    const topY = Math.ceil(cy + rk.ry);
    const x0 = Math.max(1, Math.floor(rk.x - rk.rx - 1));
    const x1 = Math.min(DIM_X - 2, Math.ceil(rk.x + rk.rx + 1));
    const y0 = Math.max(0, gy - 1);
    const y1 = Math.min(DIM_Y - 2, topY);
    const z0 = Math.max(1, Math.floor(rk.z - rk.rz - 1));
    const z1 = Math.min(DIM_Z - 2, Math.ceil(rk.z + rk.rz + 1));
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - rk.x) / rk.rx;
          const ny = (y - cy) / rk.ry;
          const nz = (z - rk.z) / rk.rz;
          const facet = 0.14 * Math.sin(x * 0.9 + z * 0.7) + 0.1 * Math.cos(y * 1.1 - x * 0.6);
          if (nx * nx + ny * ny + nz * nz <= 1.0 + facet) {
            g.set(x, y, z, paintRock(x, y, z, topY), 'stone');
          }
        }
      }
    }
  }
}

function buildSagebrushShrub(g, baseX, baseZ, height, spread, seed) {
  const gy = getGroundY(g, baseX, baseZ);

  // Anchor flared woody roots into the mound
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + seed * 0.7;
    const rx = baseX + Math.cos(a) * (2.5 + hash3(i, seed, 1, 5) * 1.8);
    const rz = baseZ + Math.sin(a) * (2.5 + hash3(i, seed, 2, 5) * 1.8);
    strand(g, [
      [baseX, gy + 2, baseZ],
      [Math.round((baseX + rx) * 0.5), gy + 1, Math.round((baseZ + rz) * 0.5)],
      [Math.round(rx), Math.max(0, getGroundY(g, rx, rz)), Math.round(rz)],
    ], paintSageBark, 1, 'timber');
  }

  // Gnarled twisted primary trunk
  const leanX = Math.round(Math.cos(seed * 1.9) * 2.5);
  const leanZ = Math.round(Math.sin(seed * 1.3) * 2.2);
  const forkY = gy + Math.round(height * 0.36);
  const midX = baseX + Math.round(leanX * 0.5);
  const midZ = baseZ + Math.round(leanZ * 0.5);
  const forkX = baseX + leanX;
  const forkZ = baseZ + leanZ;

  g.sculptTaperedSpine([
    { x: baseX, y: Math.max(0, gy - 1), z: baseZ, rx: 2.3, ry: 1.6, rz: 2.3 },
    { x: midX + (seed % 2 === 0 ? 1 : -1), y: gy + Math.round(height * 0.19), z: midZ, rx: 1.8, ry: 1.4, rz: 1.7 },
    { x: forkX, y: forkY, z: forkZ, rx: 1.4, ry: 1.2, rz: 1.4 },
  ], { stepsPerSeg: 10, matKey: 'timber', colorFn: (x, y, z) => paintSageBark(x, y, z) });

  // Secondary forked branches + layered silvery-sage foliage cushions
  const branchCount = 5;
  for (let i = 0; i < branchCount; i += 1) {
    const a = (i / branchCount) * Math.PI * 2 + seed * 1.13 + (hash3(i, seed, 3, 9) - 0.5) * 0.45;
    const dist = spread * (0.62 + hash3(i, seed, 4, 9) * 0.45);
    const tipY = forkY + Math.round(height * (0.34 + hash3(i, seed, 5, 9) * 0.32));
    const midBx = Math.round(forkX + Math.cos(a) * dist * 0.52);
    const midBz = Math.round(forkZ + Math.sin(a) * dist * 0.52);
    const midBy = Math.round((forkY + tipY) * 0.5 - 1);
    const tipX = clamp(Math.round(forkX + Math.cos(a) * dist), 4, DIM_X - 5);
    const tipZ = clamp(Math.round(forkZ + Math.sin(a) * dist), 4, DIM_Z - 5);

    strand(g, [
      [forkX, forkY, forkZ],
      [midBx, midBy, midBz],
      [tipX, tipY, tipZ],
    ], paintSageBark, i % 2 === 0 ? 1 : 0, 'timber');

    // One exposed dead dry twig tip for authentic arid character
    if (i === 0) {
      const deadX = clamp(tipX + Math.round(Math.cos(a + 0.4) * 3), 3, DIM_X - 4);
      const deadZ = clamp(tipZ + Math.round(Math.sin(a + 0.4) * 3), 3, DIM_Z - 4);
      const deadY = clamp(tipY + 2, 2, DIM_Y - 5);
      strand(g, [[tipX, tipY, tipZ], [deadX, deadY, deadZ]], paintSageBark, 0, 'timber');
      g.set(deadX, deadY, deadZ, pick(ENDGRAIN_TONES, hash3(deadX, deadY, deadZ, 55)), 'endgrain');
    }

    // Irregular clustered foliage puff
    const crx = 4.8 + hash3(i, seed, 6, 9) * 2.2;
    const cry = 2.8 + hash3(i, seed, 7, 9) * 1.1;
    const crz = 4.6 + hash3(i, seed, 8, 9) * 2.0;
    const cy = tipY + 1;

    for (let y = Math.floor(cy - cry - 1); y <= Math.ceil(cy + cry + 1); y += 1) {
      for (let z = Math.floor(tipZ - crz - 1); z <= Math.ceil(tipZ + crz + 1); z += 1) {
        for (let x = Math.floor(tipX - crx - 1); x <= Math.ceil(tipX + crx + 1); x += 1) {
          if (x < 1 || x >= DIM_X - 1 || y < 1 || y >= DIM_Y - 2 || z < 1 || z >= DIM_Z - 1) continue;
          const nx = (x - tipX) / crx;
          const ny = (y - cy) / cry;
          const nz = (z - tipZ) / crz;
          const d = nx * nx + ny * ny + nz * nz;
          const ruffle = 0.22 * Math.sin(x * 1.3 + z * 1.1) + 0.16 * hash3(x, y, z, 83);
          if (d <= 0.88 + ruffle && (d < 0.72 || hash3(x, y, z, 97) > 0.22)) {
            g.set(x, y, z, paintSageLeaf(x, y, z, cy, cry), 'foliage');
          }
        }
      }
    }
  }

  // Central crown dome connecting the branch puffs
  const crownY = forkY + Math.round(height * 0.50);
  const cRx = spread * 0.62;
  const cRy = 3.0;
  const cRz = spread * 0.58;
  for (let y = Math.floor(crownY - cRy); y <= Math.ceil(crownY + cRy + 1); y += 1) {
    for (let z = Math.floor(forkZ - cRz); z <= Math.ceil(forkZ + cRz); z += 1) {
      for (let x = Math.floor(forkX - cRx); x <= Math.ceil(forkX + cRx); x += 1) {
        if (x < 1 || x >= DIM_X - 1 || y < 1 || y >= DIM_Y - 2 || z < 1 || z >= DIM_Z - 1) continue;
        const nx = (x - forkX) / cRx;
        const ny = (y - crownY) / cRy;
        const nz = (z - forkZ) / cRz;
        const d = nx * nx + ny * ny + nz * nz;
        if (d <= 0.92 + 0.18 * hash3(x, y, z, 67) && hash3(x, y, z, 61) > 0.18) {
          g.set(x, y, z, paintSageLeaf(x, y, z, crownY, cRy), 'foliage');
        }
      }
    }
  }
}

function buildBunchgrassTussock(g, bx, bz, bladeCount, maxH, maxReach, seed) {
  const gy = getGroundY(g, bx, bz);

  // Compact dry root crown so every blade connects solidly into soil
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 1 && hash3(bx + dx, gy, bz + dz, seed) > 0.5) continue;
      g.set(bx + dx, gy + 1, bz + dz, pick(GRASS_BASE, hash3(bx + dx, gy, bz + dz, 31)), 'foliage');
      g.set(bx + dx, gy, bz + dz, pick(SOIL_CRACK, 0.4), 'soil');
    }
  }

  for (let i = 0; i < bladeCount; i += 1) {
    const a = (i / bladeCount) * Math.PI * 2 + (hash3(i, seed, 1, 13) - 0.5) * 0.42;
    const h = maxH * (0.62 + hash3(i, seed, 2, 13) * 0.48);
    const reach = maxReach * (0.55 + hash3(i, seed, 3, 13) * 0.55);
    const droop = h * (0.12 + hash3(i, seed, 4, 13) * 0.24);
    const steps = Math.max(8, Math.ceil(h + reach));

    let px = bx;
    let py = gy + 1;
    let pz = bz;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const nx = Math.round(bx + Math.cos(a) * reach * Math.pow(t, 1.15));
      const nz = Math.round(bz + Math.sin(a) * reach * Math.pow(t, 1.15));
      const ny = Math.round(gy + 1 + h * Math.sin(t * Math.PI * 0.62) - droop * t * t);

      // Step via Manhattan supercover so grass blades remain 6-connected
      const col = t < 0.28
        ? pick(GRASS_BASE, hash3(nx, ny, nz, seed + i))
        : t < 0.72
          ? pick(GRASS_MID, hash3(nx, ny, nz, seed + i))
          : pick(GRASS_TIP, hash3(nx, ny, nz, seed + i));

      if (nx >= 1 && nx < DIM_X - 1 && ny >= 1 && ny < DIM_Y - 1 && nz >= 1 && nz < DIM_Z - 1) {
        if (nx !== px && ny !== py) g.set(px, ny, pz, col, 'foliage');
        if (nz !== pz && ny !== py) g.set(nx, ny, pz, col, 'foliage');
        if (nx !== px && nz !== pz) g.set(nx, py, pz, col, 'foliage');
        g.set(nx, ny, nz, col, 'foliage');
      }
      px = nx;
      py = ny;
      pz = nz;
    }
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  buildGroundMound(g);
  buildWeatheredRocks(g);

  // Three gnarled sagebrush shrubs of asymmetric heights (well within 1.4m-2.2m)
  buildSagebrushShrub(g, 28, 25, 22, 9.2, 1);
  buildSagebrushShrub(g, 41, 31, 18, 7.6, 4);
  buildSagebrushShrub(g, 19, 28, 16, 6.4, 7);

  // Golden-ochre bunchgrass tussocks clustered around the shrubs and rocks
  const tussocks = [
    { x: 14, z: 33, n: 18, h: 12, r: 7.5, s: 11 },
    { x: 25, z: 39, n: 16, h: 10, r: 6.5, s: 17 },
    { x: 35, z: 34, n: 15, h: 11, r: 6.8, s: 23 },
    { x: 47, z: 24, n: 16, h: 10, r: 6.2, s: 29 },
    { x: 32, z: 15, n: 17, h: 12, r: 7.2, s: 31 },
    { x: 21, z: 17, n: 14, h: 9, r: 5.8, s: 37 },
    { x: 44, z: 39, n: 12, h: 8, r: 5.2, s: 41 },
    { x: 12, z: 25, n: 12, h: 8, r: 5.0, s: 43 },
  ];
  for (const t of tussocks) {
    buildBunchgrassTussock(g, t.x, t.z, t.n, t.h, t.r, t.s);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(ID, g, opts, {
    category: 'flora',
    subGroup: SUB_GROUP,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ID,
  name: NAME_EN,
  nameZh: NAME_ZH,
  category: 'flora',
  subGroup: SUB_GROUP,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
