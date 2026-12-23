import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_bone_femur_bundle';
const VS = 0.01;
const MAT_KEYS = ['plaster', 'endgrain', 'thatch'];

export const lootMetadata = {
  taxonomyTags: ['beast', 'undead', 'skeleton', 'mammal'],
  dropDimension: 'hard_trophy',
  tierHint: 'low_mid',
  tierTintSupported: true,
  cookingCategory: 'broth_base',
  forgingCategory: 'bone_shaft',
  baseStackMax: 99,
  elementTintChannels: [],
};

function norm3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function blob(grid, cx, cy, cz, rx, ry, rz, colorHex, matKey) {
  const ix = Math.ceil(rx);
  const iy = Math.ceil(ry);
  const iz = Math.ceil(rz);
  for (let dy = -iy; dy <= iy; dy++) {
    for (let dz = -iz; dz <= iz; dz++) {
      for (let dx = -ix; dx <= ix; dx++) {
        const d = (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2;
        if (d <= 1.05) {
          grid.set(Math.round(cx + dx), Math.round(cy + dy), Math.round(cz + dz), colorHex, matKey);
        }
      }
    }
  }
}

function sculptFemur(grid, start, end, radius, yawOffset, shadeBias) {
  const dir = norm3([end[0] - start[0], end[1] - start[1], end[2] - start[2]]);
  const upRef = Math.abs(dir[1]) < 0.8 ? [0, 1, 0] : [0, 0, 1];
  const side = norm3(cross3(dir, upRef));
  const orthoUp = norm3(cross3(side, dir));

  const shaftSteps = 44;
  for (let i = 0; i <= shaftSteps; i++) {
    const t = i / shaftSteps;
    const bow = Math.sin(t * Math.PI) * 0.9;
    const cx = start[0] + (end[0] - start[0]) * t + orthoUp[0] * bow * 0.35;
    const cy = start[1] + (end[1] - start[1]) * t + orthoUp[1] * bow * 0.35;
    const cz = start[2] + (end[2] - start[2]) * t + orthoUp[2] * bow * 0.35;

    // Waisted center, flaring cleanly near both epiphyses
    const flare = 1.0 + 0.52 * Math.pow(Math.abs(t - 0.5) * 2.0, 2.2);
    const r = radius * flare;
    const crack = (Math.sin(t * 26 + yawOffset) > 0.88) && t > 0.2 && t < 0.8;

    const baseCol = shadeColorHex(
      lerpColorHex(0xd4cbb6, 0xe8e1cf, Math.sin(t * Math.PI) * 0.75 + 0.2),
      1.0 + shadeBias,
      0.08
    );
    const mat = t < 0.14 || t > 0.86 ? 'endgrain' : 'plaster';
    blob(grid, cx, cy, cz, r, r * 0.96, r, crack ? shadeColorHex(baseCol, 0.82, -0.1) : baseCol, mat);
  }

  // Distal double-condyle knuckles on start end
  const cOff = radius * 1.18;
  const cTone = shadeColorHex(0xcbc0a8, 1.0 + shadeBias, 0.12);
  const notchTone = shadeColorHex(0x8e7c64, 1.0 + shadeBias, 0.05);
  blob(grid, start[0] + side[0] * cOff, start[1] + side[1] * cOff, start[2] + side[2] * cOff, 2.15, 2.15, 2.1, cTone, 'endgrain');
  blob(grid, start[0] - side[0] * cOff, start[1] - side[1] * cOff, start[2] - side[2] * cOff, 2.15, 2.15, 2.1, cTone, 'endgrain');
  // Intercondylar bridge recessed darker tone
  blob(grid, start[0] + dir[0] * 1.2, start[1] + dir[1] * 1.2, start[2] + dir[2] * 1.2, 1.6, 1.6, 1.6, notchTone, 'endgrain');

  // Proximal double-condyle / trochanter + bulbous head on end
  const headBase = [
    end[0] + side[0] * (radius * 1.12) + orthoUp[0] * 0.7,
    end[1] + side[1] * (radius * 1.12) + orthoUp[1] * 0.7,
    end[2] + side[2] * (radius * 1.12) + orthoUp[2] * 0.7,
  ];
  const trochBase = [
    end[0] - side[0] * (radius * 1.05),
    end[1] - side[1] * (radius * 1.05),
    end[2] - side[2] * (radius * 1.05),
  ];
  blob(grid, headBase[0], headBase[1], headBase[2], 2.25, 2.25, 2.2, shadeColorHex(0xdfd6c1, 1.0 + shadeBias, 0.06), 'plaster');
  blob(grid, trochBase[0], trochBase[1], trochBase[2], 2.0, 1.95, 2.0, cTone, 'endgrain');
  blob(grid, end[0] - dir[0] * 0.9, end[1] - dir[1] * 0.9, end[2] - dir[2] * 0.9, 1.65, 1.6, 1.6, notchTone, 'endgrain');
}

function wrapBindingCord(grid, centerX, centerY, centerZ) {
  const turns = 4;
  for (let k = 0; k < turns; k++) {
    const xOff = (k - 1.5) * 1.45;
    const steps = 64;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const py = centerY + Math.sin(a) * 5.6 + Math.cos(a * 2 + k) * 0.35;
      const pz = centerZ + Math.cos(a) * 6.4;
      const px = centerX + xOff + Math.sin(a) * 0.35;
      const weave = (i + k) % 3 === 0 ? 0.92 : 1.06;
      const col = shadeColorHex(lerpColorHex(0x6e4e2e, 0x9b7648, (k / turns) * 0.6 + 0.2), weave, 0.14);
      blob(grid, px, py, pz, 0.85, 0.85, 0.85, col, 'thatch');
    }
  }
  // Tied knot atop the upper femur
  blob(grid, centerX, centerY + 6.4, centerZ, 1.6, 1.2, 1.7, 0x7c5934, 'thatch');
  blob(grid, centerX + 1.5, centerY + 6.0, centerZ + 1.2, 0.9, 0.8, 0.9, 0x9f7a4c, 'thatch');
  blob(grid, centerX - 1.5, centerY + 5.9, centerZ - 1.1, 0.9, 0.8, 0.9, 0x624326, 'thatch');
}

function seatAndVerifySingle(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const total = cells.length;
  const strideY = dimX * dimZ;

  // Largest 26-connected component
  const seen = new Int32Array(total);
  const q = new Int32Array(total);
  let best = 0;
  let bestLen = 0;
  let tag = 0;
  for (let i = 0; i < total; i++) {
    if (!cells[i] || seen[i]) continue;
    tag++;
    let hd = 0;
    let tl = 0;
    q[tl++] = i;
    seen[i] = tag;
    while (hd < tl) {
      const c = q[hd++];
      const y = Math.floor(c / strideY);
      const r = c - y * strideY;
      const z = Math.floor(r / dimX);
      const x = r - z * dimX;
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
            if (cells[ni] && !seen[ni]) {
              seen[ni] = tag;
              q[tl++] = ni;
            }
          }
        }
      }
    }
    if (tl > bestLen) {
      bestLen = tl;
      best = tag;
    }
  }
  for (let i = 0; i < total; i++) {
    if (seen[i] !== best) cells[i] = 0;
  }

  // Ground minY to 0
  let minY = dimY;
  for (let y = 0; y < dimY; y++) {
    for (let i = 0; i < strideY; i++) {
      if (cells[y * strideY + i]) {
        minY = y;
        break;
      }
    }
    if (minY < dimY) break;
  }
  if (minY > 0 && minY < dimY) {
    for (let y = 0; y < dimY; y++) {
      const sy = y + minY;
      if (sy < dimY) {
        cells.copyWithin(y * strideY, sy * strideY, (sy + 1) * strideY);
      } else {
        cells.fill(0, y * strideY, (y + 1) * strideY);
      }
    }
  }
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(36, 19, 24, {
    voxelSizeMeters: VS,
    materialKeys: MAT_KEYS,
  });

  // Two lower femurs splayed slightly in X/Z, forming a stable triangular cradle
  sculptFemur(grid, [3.5, 3.0, 8.2], [31.5, 3.2, 6.2], 1.85, 0.4, -0.04);
  sculptFemur(grid, [3.5, 3.1, 14.5], [31.5, 2.9, 17.2], 1.85, 1.9, 0.0);
  // Third upper femur nestled securely across the saddle
  sculptFemur(grid, [4.2, 7.6, 13.0], [30.8, 7.4, 9.6], 1.75, 3.1, 0.05);

  // Coarse rope/sinew cord wrapping all three solidly around the center
  wrapBindingCord(grid, 17.5, 5.2, 11.4);

  seatAndVerifySingle(grid);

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
    heightGroundShade: 0.10,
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
  name: 'Bound Femur Bundle',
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
