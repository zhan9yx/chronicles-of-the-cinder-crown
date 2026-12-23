import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_silk_spool_cocoon';
const VS = 0.008;
const MAT_KEYS = ['silk', 'fabric', 'thatch'];

export const lootMetadata = {
  taxonomyTags: ['spider', 'insect', 'arachnid', 'silkworm'],
  dropDimension: 'hide_pelt_scale',
  tierHint: 'low_mid',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'silk_fiber',
  baseStackMax: 99,
  elementTintChannels: ['silk', 'fabric'],
};

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  return (Math.imul(n, 1274126177) >>> 0) / 4294967296;
}

function tiltPoint(x, y, z, cx, cy, cz, angleX, angleZ) {
  let dx = x - cx;
  let dy = y - cy;
  let dz = z - cz;
  const czA = Math.cos(angleZ);
  const szA = Math.sin(angleZ);
  const tx = dx * czA - dy * szA;
  const ty = dx * szA + dy * czA;
  dx = tx;
  dy = ty;
  const cxA = Math.cos(angleX);
  const sxA = Math.sin(angleX);
  const ry = dy * cxA - dz * sxA;
  const rz = dy * sxA + dz * cxA;
  return [dx, ry, rz];
}

function addTwigCradle(grid) {
  const twigA = {
    x0: 2, y0: 1, z0: 23,
    x1: 28, y1: 3, z1: 7,
  };
  const twigB = {
    x0: 7, y0: 1, z0: 4,
    x1: 25, y1: 2.5, z1: 26,
  };
  const paintTwig = (tDef, seed) => {
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = tDef.x0 + (tDef.x1 - tDef.x0) * t;
      const cy = tDef.y0 + (tDef.y1 - tDef.y0) * t + Math.sin(t * Math.PI) * 1.4;
      const cz = tDef.z0 + (tDef.z1 - tDef.z0) * t;
      const r = 1.2 - Math.abs(t - 0.5) * 0.45;
      for (let oy = -1; oy <= 1; oy++) {
        for (let oz = -1; oz <= 1; oz++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (ox * ox + oy * oy + oz * oz <= r * r + 0.3) {
              const px = Math.round(cx + ox);
              const py = Math.max(0, Math.round(cy + oy));
              const pz = Math.round(cz + oz);
              const n = hash3(px, py, pz + seed);
              const col = lerpColorHex(0x5b4630, 0x8a6d49, n * 0.8 + t * 0.2);
              grid.set(px, py, pz, col, 'thatch');
            }
          }
        }
      }
    }
  };
  paintTwig(twigA, 11);
  paintTwig(twigB, 29);
}

function addCocoonBody(grid) {
  const cx = 15;
  const cy = 14;
  const cz = 15;
  const rx = 10.2;
  const ry = 13.0;
  const rz = 9.9;

  for (let y = 1; y < 30; y++) {
    for (let z = 1; z < 30; z++) {
      for (let x = 1; x < 30; x++) {
        const [lx, ly, lz] = tiltPoint(x, y, z, cx, cy, cz, 0.22, -0.32);
        const ny = ly / ry;
        if (Math.abs(ny) > 1.04) continue;
        // Plump silkworm/spider cocoon profile: slightly waisted in the very center
        const taper = 1.0 - 0.06 * Math.cos(ny * Math.PI * 2.0) - 0.14 * Math.pow(Math.abs(ny), 2.8);
        const rad = Math.sqrt((lx / rx) ** 2 + (lz / rz) ** 2);
        const theta = Math.atan2(lz, lx);

        // Diagonal wound silk bands raising surface slightly
        const wrap1 = Math.sin(ny * 13.0 + theta * 2.0);
        const wrap2 = Math.sin(ny * 11.0 - theta * 2.0 + 1.4);
        const ridge = Math.max(0, wrap1) * 0.048 + Math.max(0, wrap2) * 0.032;
        const limit = Math.sqrt(Math.max(0, 1 - ny * ny)) * taper + ridge;

        if (rad <= limit) {
          const isOuter = rad > limit - 0.16;
          const sheen = wrap1 > 0.45 || wrap2 > 0.58;
          const inGroove = wrap1 < -0.35 && wrap2 < -0.25;
          const grain = hash3(x, y, z);

          let col;
          let mat;
          if (!isOuter) {
            col = 0xb9b2a4;
            mat = 'fabric';
          } else if (sheen) {
            col = lerpColorHex(0xe8e3d6, 0xf7f5ec, grain * 0.5 + 0.5 * (ny + 1) * 0.5);
            mat = 'silk';
          } else if (inGroove) {
            col = lerpColorHex(0xa89f92, 0xc3bbb0, grain * 0.6);
            mat = 'fabric';
          } else {
            col = lerpColorHex(0xcfc8b9, 0xe4dfd1, 0.35 + 0.45 * grain);
            mat = 'silk';
          }

          if (Math.abs(ny) > 0.86) {
            col = shadeColorHex(col, 0.90, 0.15);
          }
          grid.set(x, y, z, col, mat);
        }
      }
    }
  }
}

function addTautCrossThreads(grid) {
  const cx = 15;
  const cy = 14;
  const cz = 15;
  const rings = [
    { tiltA: 0.55, tiltB: -0.2, offset: 0.25, color: 0xf9f7f0 },
    { tiltA: -0.48, tiltB: 0.32, offset: -0.15, color: 0xefeadc },
    { tiltA: 0.15, tiltB: 0.65, offset: 0.0, color: 0xe3dcc9 },
  ];
  for (const ring of rings) {
    const steps = 72;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const sx = Math.cos(a) * 10.6;
      const sy = Math.sin(a) * 1.9 + ring.offset * 9.0;
      const sz = Math.sin(a) * 10.3;
      const [rx, ry, rz] = tiltPoint(sx + cx, sy + cy, sz + cz, cx, cy, cz, ring.tiltA, ring.tiltB);
      const px = Math.round(cx + rx);
      const py = Math.round(cy + ry);
      const pz = Math.round(cz + rz);
      if (py >= 0 && py < grid.dimY && px >= 0 && px < grid.dimX && pz >= 0 && pz < grid.dimZ) {
        const shade = 0.92 + 0.12 * Math.sin(a * 3.0);
        grid.set(px, py, pz, shadeColorHex(ring.color, shade, 0.05), 'silk');
      }
    }
  }
}

function addTrailingRibbon(grid) {
  const path = [
    [22, 20, 19],
    [25, 16, 21],
    [27, 10, 23],
    [27, 4, 24],
    [25, 1, 26],
    [21, 0.5, 27],
    [16, 0.5, 26],
    [12, 0.5, 24],
  ];
  for (let s = 0; s < path.length - 1; s++) {
    const p0 = path[s];
    const p1 = path[s + 1];
    const sub = 16;
    for (let k = 0; k <= sub; k++) {
      const t = k / sub;
      const fx = p0[0] + (p1[0] - p0[0]) * t;
      const fy = p0[1] + (p1[1] - p0[1]) * t;
      const fz = p0[2] + (p1[2] - p0[2]) * t;
      const px = Math.round(fx);
      const py = Math.max(0, Math.round(fy));
      const pz = Math.round(fz);
      const col = lerpColorHex(0xf4f0e4, 0xd8d1c2, (s + t) / path.length);
      grid.set(px, py, pz, col, 'silk');
      grid.set(px, py, Math.min(grid.dimZ - 1, pz + 1), shadeColorHex(col, 0.93, -0.05), 'silk');
    }
  }
}

function dropToFloor(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const strideY = dimX * dimZ;
  let floorY = 0;
  outer: for (let y = 0; y < dimY; y++) {
    for (let i = 0; i < strideY; i++) {
      if (cells[y * strideY + i] !== 0) {
        floorY = y;
        break outer;
      }
    }
  }
  if (floorY <= 0) return;
  for (let y = 0; y < dimY; y++) {
    const src = y + floorY;
    const dstOff = y * strideY;
    if (src < dimY) {
      cells.copyWithin(dstOff, src * strideY, (src + 1) * strideY);
    } else {
      cells.fill(0, dstOff, dstOff + strideY);
    }
  }
}

function keepMainIsland(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const total = cells.length;
  const labels = new Int32Array(total);
  const stack = new Int32Array(total);
  const strideY = dimX * dimZ;
  let maxLabel = 0;
  let maxCount = 0;
  let nextLabel = 1;
  for (let i = 0; i < total; i++) {
    if (cells[i] === 0 || labels[i] !== 0) continue;
    let sp = 0;
    let count = 0;
    stack[sp++] = i;
    labels[i] = nextLabel;
    while (sp > 0) {
      const idx = stack[--sp];
      count++;
      const y = Math.floor(idx / strideY);
      const rem = idx - y * strideY;
      const z = Math.floor(rem / dimX);
      const x = rem - z * dimX;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        for (let dz = -1; dz <= 1; dz++) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy && !dz) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = ny * strideY + nz * dimX + nx;
            if (cells[ni] !== 0 && labels[ni] === 0) {
              labels[ni] = nextLabel;
              stack[sp++] = ni;
            }
          }
        }
      }
    }
    if (count > maxCount) {
      maxCount = count;
      maxLabel = nextLabel;
    }
    nextLabel++;
  }
  for (let i = 0; i < total; i++) {
    if (labels[i] !== maxLabel) cells[i] = 0;
  }
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(31, 31, 31, {
    voxelSizeMeters: VS,
    materialKeys: MAT_KEYS,
  });

  addTwigCradle(grid);
  addCocoonBody(grid);
  addTautCrossThreads(grid);
  addTrailingRibbon(grid);

  keepMainIsland(grid);
  dropToFloor(grid);

  const lodLevel = ctx.lodLevel ?? 0;
  const activeGrid = lodLevel >= 1 ? grid.downsample(2) : grid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    lodLevel: 0,
    materialKeys: MAT_KEYS,
    aoStrength: 0.95,
    heightGroundShade: 0.11,
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: MAT_KEYS,
    lootMetadata,
    meta: { ...handle.meta, materialKeys: MAT_KEYS, lootMetadata },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Wound Silk Cocoon',
  packId: 'pack_universal_creature_loot_drops',
  category: 'relic',
  subcategory: 'universal_creature_loot_drop',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  lootMetadata,
};

export const entries = [entry];
export default build;
