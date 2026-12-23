import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_wing_membrane_folded';
const VS = 0.01;
const MAT_KEYS = ['silk', 'fabric', 'endgrain'];

export const lootMetadata = {
  taxonomyTags: ['wyvern', 'bat', 'moth', 'drake', 'flying'],
  dropDimension: 'hide_pelt_scale',
  tierHint: 'mid_high',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'wing_membrane',
  baseStackMax: 50,
  elementTintChannels: ['silk', 'fabric'],
};

function clampVal(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function evalQuadratic(p0, p1, p2, t) {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2],
  ];
}

function stampSphere(grid, cx, cy, cz, r, colorHex, matKey) {
  const ir = Math.ceil(r);
  const r2 = r * r;
  for (let dy = -ir; dy <= ir; dy++) {
    const py = Math.round(cy + dy);
    for (let dz = -ir; dz <= ir; dz++) {
      const pz = Math.round(cz + dz);
      for (let dx = -ir; dx <= ir; dx++) {
        const px = Math.round(cx + dx);
        if (dx * dx + dy * dy + dz * dz <= r2 + 0.15) {
          grid.set(px, py, pz, colorHex, matKey);
        }
      }
    }
  }
}

function drawSpar(grid, p0, p1, p2, rStart, rEnd, steps, colBase, colTip, matKey) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y, z] = evalQuadratic(p0, p1, p2, t);
    const knuckle = Math.abs(t - 0.45) < 0.06 ? 0.35 : 0;
    const r = rStart + (rEnd - rStart) * t + knuckle;
    const c = lerpColorHex(colBase, colTip, t);
    const tone = knuckle > 0 ? shadeColorHex(c, 0.86, 0.25) : c;
    stampSphere(grid, x, Math.max(0.5, y), z, r, tone, matKey);
  }
}

function stretchMembrane(grid, sparA, sparB, scallopDepth, palette) {
  const uSteps = 56;
  const vSteps = 44;
  for (let iu = 0; iu <= uSteps; iu++) {
    const u = iu / uSteps;
    const a = evalQuadratic(sparA[0], sparA[1], sparA[2], u);
    const b = evalQuadratic(sparB[0], sparB[1], sparB[2], u);
    const scallop = Math.pow(u, 1.35) * scallopDepth;
    for (let iv = 0; iv <= vSteps; iv++) {
      const v = iv / vSteps;
      const arc = Math.sin(v * Math.PI);
      const uEff = u - scallop * arc;
      if (uEff < 0 || uEff > 1.0) continue;

      const x = a[0] + (b[0] - a[0]) * v;
      const z = a[2] + (b[2] - a[2]) * v;
      const sag = arc * (1.25 + 1.45 * u);
      const baseY = a[1] + (b[1] - a[1]) * v;
      const y = Math.max(0, baseY - sag);

      const veinDist = Math.min(Math.abs(v - 0.34), Math.abs(v - 0.68));
      const isVein = veinDist < 0.032 && u > 0.14 && u < 0.90;
      const edgeBand = uEff > 0.84;
      const crease = arc > 0.72 && u > 0.25 && u < 0.78;

      let col = palette.mid;
      let mat = 'silk';
      if (edgeBand) {
        col = lerpColorHex(palette.edge, palette.deep, 0.35 + v * 0.25);
        mat = 'fabric';
      } else if (isVein) {
        col = lerpColorHex(palette.vein, palette.mid, u * 0.35);
        mat = 'silk';
      } else if (crease) {
        col = lerpColorHex(palette.deep, palette.mid, 0.45);
        mat = 'fabric';
      } else {
        col = lerpColorHex(palette.mid, palette.light, clampVal(0.25 + 0.50 * (1 - u) + 0.15 * (1 - arc), 0, 1));
        mat = 'silk';
      }

      const iy = Math.round(y);
      const ix = Math.round(x);
      const iz = Math.round(z);
      grid.set(ix, iy, iz, col, mat);
      if (edgeBand && iy > 0) {
        grid.set(ix, iy - 1, iz, shadeColorHex(palette.deep, 0.88, -0.05), 'fabric');
      }
    }
  }
}

function groundBottomToZero(grid) {
  let minY = grid.dimY;
  const { dimX, dimY, dimZ, cells } = grid;
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      const row = y * strideY + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[row + x] !== 0) {
          minY = y;
          break;
        }
      }
      if (minY < dimY) break;
    }
    if (minY < dimY) break;
  }
  if (minY === 0 || minY >= dimY) return;
  for (let y = 0; y < dimY; y++) {
    const srcY = y + minY;
    for (let z = 0; z < dimZ; z++) {
      const dstRow = y * strideY + z * dimX;
      if (srcY < dimY) {
        const srcRow = srcY * strideY + z * dimX;
        for (let x = 0; x < dimX; x++) {
          cells[dstRow + x] = cells[srcRow + x];
        }
      } else {
        for (let x = 0; x < dimX; x++) {
          cells[dstRow + x] = 0;
        }
      }
    }
  }
}

function pruneToLargestComponent(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const total = cells.length;
  const compId = new Int32Array(total);
  const queue = new Int32Array(total);
  const strideY = dimX * dimZ;
  let bestId = 0;
  let bestSize = 0;
  let curId = 0;
  for (let i = 0; i < total; i++) {
    if (cells[i] === 0 || compId[i] !== 0) continue;
    curId++;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    compId[i] = curId;
    while (head < tail) {
      const cur = queue[head++];
      const y = Math.floor(cur / strideY);
      const rem = cur - y * strideY;
      const z = Math.floor(rem / dimX);
      const x = rem - z * dimX;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        for (let dz = -1; dz <= 1; dz++) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = ny * strideY + nz * dimX + nx;
            if (cells[ni] !== 0 && compId[ni] === 0) {
              compId[ni] = curId;
              queue[tail++] = ni;
            }
          }
        }
      }
    }
    if (tail > bestSize) {
      bestSize = tail;
      bestId = curId;
    }
  }
  for (let i = 0; i < total; i++) {
    if (compId[i] !== bestId) cells[i] = 0;
  }
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(38, 22, 28, {
    voxelSizeMeters: VS,
    materialKeys: MAT_KEYS,
  });

  const palette = {
    light: 0x8f5b4f,
    mid: 0x6e3d39,
    deep: 0x3b2025,
    vein: 0xa47159,
    edge: 0x4c292b,
    boneBase: 0x5c4738,
    boneMid: 0x8c7056,
    boneTip: 0x49372a,
  };

  const wrist = [5, 7, 13];
  const shoulder = [1, 3, 21];

  // Forearm bone connecting shoulder stub into carpal wrist joint
  drawSpar(grid, shoulder, [2.5, 6, 17], wrist, 1.8, 1.7, 26, palette.boneBase, palette.boneMid, 'endgrain');

  // Hooked wing thumb claw at wrist
  drawSpar(grid, wrist, [4, 11.5, 10], [2.5, 14, 7], 1.2, 0.55, 18, palette.boneMid, 0x2d211b, 'endgrain');

  // Three splayed finger spars sweeping out and slightly downward
  const spar1 = [wrist, [17, 16.5, 8], [34, 6.5, 2]];
  const spar2 = [wrist, [19, 13.5, 15], [34.5, 2.5, 13]];
  const spar3 = [wrist, [16, 10.5, 21], [27, 1.5, 24]];
  const trailingEdge = [shoulder, [10, 4.5, 24], [18, 1.0, 25]];

  stretchMembrane(grid, spar1, spar2, 0.17, palette);
  stretchMembrane(grid, spar2, spar3, 0.19, palette);
  stretchMembrane(grid, spar3, trailingEdge, 0.15, palette);

  // Reinforce bony spars on top so they read cleanly over the membrane
  drawSpar(grid, spar1[0], spar1[1], spar1[2], 1.35, 0.55, 40, palette.boneMid, palette.boneTip, 'endgrain');
  drawSpar(grid, spar2[0], spar2[1], spar2[2], 1.25, 0.5, 38, palette.boneMid, palette.boneTip, 'endgrain');
  drawSpar(grid, spar3[0], spar3[1], spar3[2], 1.15, 0.45, 34, palette.boneMid, palette.boneTip, 'endgrain');

  // Thick carpal joint collar
  stampSphere(grid, wrist[0], wrist[1], wrist[2], 2.1, 0x6b513e, 'endgrain');
  stampSphere(grid, wrist[0] + 1, wrist[1] + 1, wrist[2], 1.25, 0x9b7e62, 'endgrain');

  // Subtle shoulder attachment ridge resting grounded
  stampSphere(grid, shoulder[0] + 1, 2, shoulder[2], 1.8, 0x4b352c, 'endgrain');

  // Small rolled flap edge tucked on the leading side for silhouette depth
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const [x, y, z] = evalQuadratic(spar1[0], spar1[1], spar1[2], t * 0.85);
    const col = lerpColorHex(0x4c292b, 0x7f4d43, t);
    grid.set(Math.round(x), Math.round(Math.max(0, y - 1)), Math.round(Math.max(0, z - 1)), col, 'fabric');
  }

  pruneToLargestComponent(grid);
  groundBottomToZero(grid);

  const lodLevel = ctx.lodLevel ?? 0;
  const activeGrid = lodLevel >= 1 ? grid.downsample(2) : grid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    lodLevel: 0,
    materialKeys: MAT_KEYS,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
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
  name: 'Folded Wing Membrane',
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
