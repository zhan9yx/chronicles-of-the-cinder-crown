/**
 * @file src/content/packs/furnishings/voxelFurnishingMesher.js
 * Pure-ESM V2 micro-voxel sculpting & 26-neighbor Baked-AO greedy meshing adapter
 * for Track C placeable interior furnishings (pack_c1_furnishings_interior_fixtures).
 *
 * Upgraded in Wave R3 (R3-01) onto VoxelCraftKernel:
 * - Fine 0.030m sub-voxel sculpting resolution (2x subdivision of 0.06m macro coordinates).
 * - 26-neighbor 4-corner Baked Vertex AO + directional hemisphere & height-grounding shading.
 * - Feet / bottom-center pivot at (0, 0, 0) with grounded bounds.min.y === 0.
 * - Strict 6-neighbor grounded BFS floating-voxel audit (0 unsupported floating voxels).
 * - Bespoke fine joinery & tabletop prop builders (bead-by-bead abacus, twin-suspended-pan
 *   brass balance scale, open cowhide master ledger, 3D U-loop drawer pulls, staggered book
 *   spines, mortised cross-stretchers, and stepped diagonal knee braces).
 * - At most 2 draw calls mapped to shared material keys:
 *   0 -> voxel_furnishing_wood_shared
 *   1 -> voxel_furnishing_metal_shared
 * - Lazy execution strictly inside buildVisual(ctx) / buildVoxelMeshFn with deterministic dispose().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

export const FURNISHING_VOXEL_SIZE_M = 0.03;
const MACRO_SUBDIV = 2;

export const SHARED_WOOD_MATERIAL_KEY = 'voxel_furnishing_wood_shared';
export const SHARED_METAL_MATERIAL_KEY = 'voxel_furnishing_metal_shared';

export const FURNISHING_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_WOOD_MATERIAL_KEY,
  SHARED_METAL_MATERIAL_KEY,
]);

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.76,
  weathered: 0.9,
  flourishing: 1.0,
  prosperous: 1.08,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

function clampFloat01(v) {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}

function computeProsperitySeedFactor(prosperityState = 'flourishing', variantSeed = 0) {
  const lumScale = PROSPERITY_LUMINANCE_SCALE[prosperityState] ?? 1.0;
  const seedInt = Math.abs(Math.trunc(Number(variantSeed) || 0));
  const seedShift = seedInt === 0 ? 1.0 : 0.96 + (((seedInt * 2654435761) >>> 24) / 255) * 0.08;
  return lumScale * seedShift;
}

export function modulateVoxelHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
  const base = Number(hexColor) & 0xffffff;
  const factor = computeProsperitySeedFactor(prosperityState, variantSeed);
  if (Math.abs(factor - 1.0) < 1e-4) {
    return base;
  }
  const r = clampByte(Math.round(((base >> 16) & 0xff) * factor));
  const g = clampByte(Math.round(((base >> 8) & 0xff) * factor));
  const b = clampByte(Math.round((base & 0xff) * factor));
  return (r << 16) | (g << 8) | b;
}

export function countUnsupportedFloatingVoxelsInGrid(grid, nx, ny, nz, filledVoxelCount) {
  if (filledVoxelCount <= 0) {
    return 0;
  }
  const totalCells = nx * ny * nz;
  const strideY = nx;
  const strideZ = nx * ny;
  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(filledVoxelCount);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = zOff + ix;
      if (grid[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  while (head < tail) {
    const cur = queue[head];
    head += 1;
    const iz = Math.floor(cur / strideZ);
    const rem = cur - iz * strideZ;
    const iy = Math.floor(rem / strideY);
    const ix = rem - iy * strideY;

    if (ix + 1 < nx) {
      const nIdx = cur + 1;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (ix - 1 >= 0) {
      const nIdx = cur - 1;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iy + 1 < ny) {
      const nIdx = cur + strideY;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iy - 1 >= 0) {
      const nIdx = cur - strideY;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iz + 1 < nz) {
      const nIdx = cur + strideZ;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iz - 1 >= 0) {
      const nIdx = cur - strideZ;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
  }

  return filledVoxelCount - tail;
}

function countFloatingVoxelsOnCraftGrid(craftGrid) {
  const { dimX, dimY, dimZ, cells } = craftGrid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  let filled = 0;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) filled += 1;
  }
  if (filled === 0) return { filledVoxelCount: 0, floatingVoxelCount: 0 };

  const visited = new Uint8Array(cells.length);
  const queue = new Int32Array(filled);
  let head = 0;
  let tail = 0;

  for (let z = 0; z < dimZ; z += 1) {
    const zBase = z * strideZ;
    for (let x = 0; x < dimX; x += 1) {
      const idx = zBase + x;
      if (cells[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  while (head < tail) {
    const cur = queue[head];
    head += 1;
    const iy = Math.floor(cur / strideY);
    const rem = cur - iy * strideY;
    const iz = Math.floor(rem / strideZ);
    const ix = rem - iz * strideZ;

    if (ix + 1 < dimX) {
      const n = cur + 1;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (ix - 1 >= 0) {
      const n = cur - 1;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz + 1 < dimZ) {
      const n = cur + strideZ;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz - 1 >= 0) {
      const n = cur - strideZ;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy + 1 < dimY) {
      const n = cur + strideY;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy - 1 >= 0) {
      const n = cur - strideY;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
  }

  return {
    filledVoxelCount: filled,
    floatingVoxelCount: filled - tail,
  };
}

function ensureOutwardCcwWinding(positions, normals, indices) {
  for (let i = 0; i + 2 < indices.length; i += 3) {
    const i0 = indices[i] * 3;
    const i1 = indices[i + 1] * 3;
    const i2 = indices[i + 2] * 3;
    const ax = positions[i1] - positions[i0];
    const ay = positions[i1 + 1] - positions[i0 + 1];
    const az = positions[i1 + 2] - positions[i0 + 2];
    const bx = positions[i2] - positions[i0];
    const by = positions[i2 + 1] - positions[i0 + 1];
    const bz = positions[i2 + 2] - positions[i0 + 2];
    const cx = ay * bz - az * by;
    const cy = az * bx - ax * bz;
    const cz = ax * by - ay * bx;
    const dot = cx * normals[i0] + cy * normals[i0 + 1] + cz * normals[i0 + 2];
    if (dot < 0) {
      const tmp = indices[i + 1];
      indices[i + 1] = indices[i + 2];
      indices[i + 2] = tmp;
    }
  }
}

/**
 * Dual-scale V2 collector operating on a fine 0.030m sub-voxel grid (2x subdivision of macro
 * [0..macroNx) x [0..macroNy) x [0..macroNz) coordinates).
 */
export function createVoxelBoxCollector(macroNx, macroNy, macroNz) {
  const nx = Math.round(macroNx * MACRO_SUBDIV);
  const ny = Math.round(macroNy * MACRO_SUBDIV);
  const nz = Math.round(macroNz * MACRO_SUBDIV);
  const boxes = [];
  const partTagSet = new Set();
  let structuralPrimitiveCount = 0;

  function addFineBox(fx0, fy0, fz0, fx1, fy1, fz1, hexColor, materialSlot = 0, partTag = 'frame', countAsPrimitive = false) {
    const ix0 = Math.max(0, Math.min(nx, Math.round(fx0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(fy0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(fz0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(fx1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(fy1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(fz1)));

    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) {
      return;
    }
    const slot = materialSlot === 1 || materialSlot === 'metal' ? 1 : 0;
    boxes.push({
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
      hexColor: Number(hexColor) & 0xffffff,
      materialSlot: slot,
      partTag: String(partTag || 'frame'),
    });
    if (partTag) {
      partTagSet.add(String(partTag));
    }
    if (countAsPrimitive) {
      structuralPrimitiveCount += 1;
    }
  }

  function countAssembly(partTag) {
    structuralPrimitiveCount += 1;
    if (partTag) {
      partTagSet.add(String(partTag));
    }
  }

  function addBox(mx0, my0, mz0, mx1, my1, mz1, hexColor, materialSlot = 0, partTag = 'frame') {
    addFineBox(
      mx0 * MACRO_SUBDIV,
      my0 * MACRO_SUBDIV,
      mz0 * MACRO_SUBDIV,
      mx1 * MACRO_SUBDIV,
      my1 * MACRO_SUBDIV,
      mz1 * MACRO_SUBDIV,
      hexColor,
      materialSlot,
      partTag,
      true
    );
  }

  /**
   * True 8-sided 3-band chamfered octagonal prism along X (zero 1-voxel stair noise).
   */
  function addSteppedOctagonalPrismAlongX(mx0, mx1, mcy, mcz, radiusVox, hexColor, materialSlot = 0, partTag = 'octagonal_cask') {
    const fx0 = Math.round(mx0 * MACRO_SUBDIV);
    const fx1 = Math.round(mx1 * MACRO_SUBDIV);
    const fcy = Math.round(mcy * MACRO_SUBDIV);
    const fcz = Math.round(mcz * MACRO_SUBDIV);
    const fr = Math.max(3, Math.round(radiusVox * MACRO_SUBDIV));
    const mid = Math.max(1, Math.round(fr * 0.46));
    const diag = Math.max(2, Math.round(fr * 0.76));
    countAssembly(partTag);

    addFineBox(fx0, fcy - mid, fcz - fr, fx1, fcy + mid, fcz + fr, hexColor, materialSlot, partTag, false);
    addFineBox(fx0, fcy - fr, fcz - mid, fx1, fcy + fr, fcz + mid, hexColor, materialSlot, partTag, false);
    addFineBox(fx0, fcy - diag, fcz - diag, fx1, fcy + diag, fcz + diag, hexColor, materialSlot, partTag, false);
  }

  /**
   * True 8-sided 3-band chamfered octagonal prism along Y (cauldrons, urns, alembics, globes, cheeses).
   */
  function addSteppedOctagonalPrismAlongY(my0, my1, mcx, mcz, radiusVox, hexColor, materialSlot = 0, partTag = 'octagonal_pot') {
    const fy0 = Math.round(my0 * MACRO_SUBDIV);
    const fy1 = Math.round(my1 * MACRO_SUBDIV);
    const fcx = Math.round(mcx * MACRO_SUBDIV);
    const fcz = Math.round(mcz * MACRO_SUBDIV);
    const fr = Math.max(3, Math.round(radiusVox * MACRO_SUBDIV));
    const mid = Math.max(1, Math.round(fr * 0.46));
    const diag = Math.max(2, Math.round(fr * 0.76));
    countAssembly(partTag);

    addFineBox(fcx - mid, fy0, fcz - fr, fcx + mid, fy1, fcz + fr, hexColor, materialSlot, partTag, false);
    addFineBox(fcx - fr, fy0, fcz - mid, fcx + fr, fy1, fcz + mid, hexColor, materialSlot, partTag, false);
    addFineBox(fcx - diag, fy0, fcz - diag, fcx + diag, fy1, fcz + diag, hexColor, materialSlot, partTag, false);
  }

  /**
   * True 8-sided 3-band chamfered octagonal prism along Z (tavern casks, skillets, wheels).
   */
  function addSteppedOctagonalPrismAlongZ(mz0, mz1, mcx, mcy, radiusVox, hexColor, materialSlot = 0, partTag = 'octagonal_cask') {
    const fz0 = Math.round(mz0 * MACRO_SUBDIV);
    const fz1 = Math.round(mz1 * MACRO_SUBDIV);
    const fcx = Math.round(mcx * MACRO_SUBDIV);
    const fcy = Math.round(mcy * MACRO_SUBDIV);
    const fr = Math.max(3, Math.round(radiusVox * MACRO_SUBDIV));
    const mid = Math.max(1, Math.round(fr * 0.46));
    const diag = Math.max(2, Math.round(fr * 0.76));
    countAssembly(partTag);

    addFineBox(fcx - mid, fcy - fr, fz0, fcx + mid, fcy + fr, fz1, hexColor, materialSlot, partTag, false);
    addFineBox(fcx - fr, fcy - mid, fz0, fcx + fr, fcy + mid, fz1, hexColor, materialSlot, partTag, false);
    addFineBox(fcx - diag, fcy - diag, fz0, fcx + diag, fcy + diag, fz1, hexColor, materialSlot, partTag, false);
  }

  function addChamferedSlab(mx0, my0, mz0, mx1, my0Top, mz1, rimHex, centerHex, materialSlot = 0, partTag = 'chamfered_molding') {
    const fx0 = Math.round(mx0 * MACRO_SUBDIV);
    const fy0 = Math.round(my0 * MACRO_SUBDIV);
    const fz0 = Math.round(mz0 * MACRO_SUBDIV);
    const fx1 = Math.round(mx1 * MACRO_SUBDIV);
    const fy1 = Math.round(my0Top * MACRO_SUBDIV);
    const fz1 = Math.round(mz1 * MACRO_SUBDIV);
    countAssembly(partTag);

    addFineBox(fx0, fy0, fz0, fx1, fy1, fz1, rimHex, materialSlot, partTag, false);
    if (fx1 - fx0 >= 6 && fz1 - fz0 >= 6) {
      addFineBox(fx0 + 2, fy1 - 1, fz0 + 2, fx1 - 2, fy1, fz1 - 2, centerHex, materialSlot, `${partTag}_inlay`, false);
    }
  }

  function addDiagonalKneeBracesX(fxLeftInner, fxRightInner, fyBeamUnder, fz0, fz1, stepsFine, hexColor, materialSlot = 0, partTag = 'diagonal_knee_brace') {
    const steps = Math.max(2, Math.min(6, Math.round(stepsFine)));
    countAssembly(partTag);
    for (let s = 0; s < steps; s += 1) {
      const span = steps - s;
      const yRow = fyBeamUnder - 1 - s;
      if (yRow < 0) break;
      addFineBox(fxLeftInner, yRow, fz0, fxLeftInner + span, yRow + 1, fz1, hexColor, materialSlot, partTag, false);
      addFineBox(fxRightInner - span, yRow, fz0, fxRightInner, yRow + 1, fz1, hexColor, materialSlot, partTag, false);
    }
  }

  function addDiagonalKneeBracesZ(fzBackInner, fzFrontInner, fyBeamUnder, fx0, fx1, stepsFine, hexColor, materialSlot = 0, partTag = 'diagonal_knee_brace') {
    const steps = Math.max(2, Math.min(6, Math.round(stepsFine)));
    countAssembly(partTag);
    for (let s = 0; s < steps; s += 1) {
      const span = steps - s;
      const yRow = fyBeamUnder - 1 - s;
      if (yRow < 0) break;
      addFineBox(fx0, yRow, fzBackInner, fx1, yRow + 1, fzBackInner + span, hexColor, materialSlot, partTag, false);
      addFineBox(fx0, yRow, fzFrontInner - span, fx1, yRow + 1, fzFrontInner, hexColor, materialSlot, partTag, false);
    }
  }

  function addCrossStretcherX(fx0, fy0, fz0, fx1, fy1, fz1, railHex, braceHex, materialSlot = 0, partTag = 'cross_stretcher') {
    countAssembly(partTag);
    addFineBox(fx0, fy0, fz0, fx1, fy1, fz1, railHex, materialSlot, partTag, false);
    for (let s = 0; s < 3; s += 1) {
      const span = 3 - s;
      if (fy0 - 1 - s >= 0) {
        addFineBox(fx0, fy0 - 1 - s, fz0, fx0 + span, fy0 - s, fz1, braceHex, materialSlot, `${partTag}_gusset`, false);
        addFineBox(fx1 - span, fy0 - 1 - s, fz0, fx1, fy0 - s, fz1, braceHex, materialSlot, `${partTag}_gusset`, false);
      }
    }
  }

  function addDrawerFrontWithPull(fx0, fy0, fx1, fy1, fzFace, dirZ, faceHex, borderHex, brassHex, ironHex, pullTag = 'drawer_handle') {
    countAssembly(pullTag);
    const fz0 = dirZ > 0 ? fzFace : fzFace - 1;
    const fz1 = fz0 + 1;
    const pz0 = dirZ > 0 ? fz1 : fz0 - 1;
    const pz1 = pz0 + 1;

    addFineBox(fx0, fy0, fz0, fx1, fy1, fz1, faceHex, 0, 'drawer_panel', false);
    const cx = Math.floor((fx0 + fx1) * 0.5);
    const cy = Math.floor((fy0 + fy1) * 0.5);

    if (fx1 - fx0 >= 10 && fy1 - fy0 >= 5) {
      // 3D U-shaped projecting brass bail handle + keyhole plate
      addFineBox(cx - 2, cy, pz0, cx - 1, cy + 1, pz1, brassHex, 1, pullTag, false);
      addFineBox(cx + 1, cy, pz0, cx + 2, cy + 1, pz1, brassHex, 1, pullTag, false);
      addFineBox(cx - 2, cy - 1, pz0, cx + 2, cy, pz1, brassHex, 1, pullTag, false);
      if (ironHex && fy1 - 2 > cy) {
        addFineBox(cx - 1, fy1 - 2, fz0, cx + 1, fy1 - 1, fz1, ironHex, 1, 'drawer_keyhole', false);
      }
    } else {
      addFineBox(Math.max(fx0, cx - 1), cy, pz0, Math.min(fx1, cx + 2), cy + 1, pz1, brassHex, 1, pullTag, false);
    }
  }

  /**
   * Sculpts staggered multi-height, multi-hue bound book spines with gilt bands (zero noisy air-slits).
   */
  function addStaggeredBookRow(fx0, fyBase, fzBack, fx1, fzFront, paletteHexes, giltHex = 0xd4a448, partTag = 'staggered_book_spines') {
    const colors = Array.isArray(paletteHexes) && paletteHexes.length > 0
      ? paletteHexes
      : [0x8f2d34, 0x2d4870, 0x2e6b4e, 0x73492b];
    const heights = [9, 7, 10, 8, 9];
    const widths = [4, 3, 4, 3, 4];
    countAssembly(partTag);

    let curX = fx0;
    let idx = 0;
    while (curX + 2 <= fx1) {
      const w = Math.min(widths[idx % widths.length], fx1 - curX);
      const h = heights[idx % heights.length];
      const col = colors[idx % colors.length];

      addFineBox(curX, fyBase, fzBack, curX + w, fyBase + h, fzFront, col, 0, partTag, false);
      if (h >= 10 && fzFront - fzBack >= 2) {
        addFineBox(curX, fyBase + h - 2, fzFront - 1, curX + w, fyBase + h - 1, fzFront, giltHex, 1, `${partTag}_gilt`, false);
      }
      curX += w;
      idx += 1;
    }
  }

  /**
   * Sculpts a wood-backed discrete bead-by-bead brass merchant abacus (11 x 2 x 9 fine voxels):
   * hardwood tray base + mortised perimeter frame + transverse reckoning beam + 4 parallel rods
   * with discrete separated brass heaven-beads and earth-bead clusters.
   */
  function addBeadedAbacus(fx0, fyBase, fz0, frameHex, rodHex, beadHex, partTag = 'abacus_beads') {
    countAssembly('abacus_frame');
    countAssembly(partTag);

    const darkTray = shadeColorHex(frameHex, 0.78);
    addFineBox(fx0, fyBase, fz0, fx0 + 11, fyBase + 1, fz0 + 9, darkTray, 0, 'abacus_tray', false);
    addFineBox(fx0, fyBase + 1, fz0, fx0 + 11, fyBase + 2, fz0 + 1, frameHex, 0, 'abacus_frame', false);
    addFineBox(fx0, fyBase + 1, fz0 + 8, fx0 + 11, fyBase + 2, fz0 + 9, frameHex, 0, 'abacus_frame', false);
    addFineBox(fx0, fyBase + 1, fz0 + 1, fx0 + 1, fyBase + 2, fz0 + 8, frameHex, 0, 'abacus_frame', false);
    addFineBox(fx0 + 10, fyBase + 1, fz0 + 1, fx0 + 11, fyBase + 2, fz0 + 8, frameHex, 0, 'abacus_frame', false);
    addFineBox(fx0 + 1, fyBase + 1, fz0 + 3, fx0 + 10, fyBase + 2, fz0 + 4, shadeColorHex(frameHex, 1.15), 0, 'abacus_beam', false);

    // 4 parallel iron reckoning wires + discrete separated brass heaven & earth bead clusters
    const beadPatterns = [
      { heavenZ: 2, earthSpans: [[4, 6], [7, 8]] },
      { heavenZ: 1, earthSpans: [[4, 5], [6, 8]] },
      { heavenZ: 2, earthSpans: [[4, 7]] },
      { heavenZ: 1, earthSpans: [[5, 8]] },
    ];
    for (let col = 0; col < 4; col += 1) {
      const rx = fx0 + 2 + col * 2;
      addFineBox(rx, fyBase, fz0 + 1, rx + 1, fyBase + 1, fz0 + 8, rodHex, 1, 'abacus_rod', false);
      const pat = beadPatterns[col];
      addFineBox(rx, fyBase + 1, fz0 + pat.heavenZ, rx + 1, fyBase + 2, fz0 + pat.heavenZ + 1, beadHex, 1, partTag, false);
      for (let k = 0; k < pat.earthSpans.length; k += 1) {
        const [ez0, ez1] = pat.earthSpans[k];
        addFineBox(rx, fyBase + 1, fz0 + ez0, rx + 1, fyBase + 2, fz0 + ez1, beadHex, 1, partTag, false);
      }
    }
  }

  /**
   * Sculpts a twin-suspended-pan brass merchant balance scale (15 x 7 x 5 fine voxels):
   * stepped weighted pedestal, tall center column + pointer needle sheath, horizontal beam,
   * left & right hanging chains, and two dished weighing pans hovering 3cm above the desktop.
   */
  function addTwinPanBalanceScale(fxCenter, fyBase, fzCenter, brassHex, chainHex, weightHex, silverHex = 0xdbe4ed) {
    countAssembly('scale_base');
    countAssembly('scale_beam');
    countAssembly('scale_suspended_pans');

    addFineBox(fxCenter - 3, fyBase, fzCenter - 2, fxCenter + 4, fyBase + 1, fzCenter + 3, chainHex, 1, 'scale_base', false);
    addFineBox(fxCenter - 2, fyBase + 1, fzCenter - 1, fxCenter + 3, fyBase + 2, fzCenter + 2, brassHex, 1, 'scale_base', false);
    addFineBox(fxCenter, fyBase + 2, fzCenter, fxCenter + 1, fyBase + 7, fzCenter + 1, brassHex, 1, 'scale_stem', false);
    addFineBox(fxCenter - 1, fyBase + 4, fzCenter, fxCenter + 2, fyBase + 6, fzCenter + 1, chainHex, 1, 'scale_pointer_sheath', false);

    addFineBox(fxCenter - 7, fyBase + 6, fzCenter, fxCenter + 8, fyBase + 7, fzCenter + 1, brassHex, 1, 'scale_beam', false);

    // Left & right hanging chains + mid-air dished brass pans (hovering at fyBase + 1 .. fyBase + 3)
    const panCentersX = [fxCenter - 6, fxCenter + 6];
    for (let side = 0; side < 2; side += 1) {
      const px = panCentersX[side];
      addFineBox(px, fyBase + 2, fzCenter, px + 1, fyBase + 6, fzCenter + 1, chainHex, 1, 'scale_suspension_chain', false);
      addFineBox(px - 2, fyBase + 1, fzCenter - 2, px + 3, fyBase + 2, fzCenter + 3, brassHex, 1, 'scale_pan_dish', false);
      addFineBox(px - 2, fyBase + 2, fzCenter - 2, px + 3, fyBase + 3, fzCenter - 1, brassHex, 1, 'scale_pan_rim', false);
      addFineBox(px - 2, fyBase + 2, fzCenter + 2, px + 3, fyBase + 3, fzCenter + 3, brassHex, 1, 'scale_pan_rim', false);
    }

    addFineBox(fxCenter - 7, fyBase + 2, fzCenter - 1, fxCenter - 5, fyBase + 3, fzCenter + 1, weightHex, 1, 'scale_assay_weight', false);
    addFineBox(fxCenter + 5, fyBase + 2, fzCenter - 1, fxCenter + 7, fyBase + 3, fzCenter + 1, silverHex, 1, 'scale_silver_ingot', false);
  }

  /**
   * Sculpts an open splayed cowhide master ledger (15 x 3 x 10 fine voxels):
   * dark leather covers, brass corner guards, sunken spine valley between splayed cream
   * parchment pages, ruled ink script columns, and trailing crimson silk ribbon.
   */
  function addOpenCowhideLedger(fx0, fyBase, fz0, leatherHex, brassHex, pageHex, inkHex, ribbonHex) {
    countAssembly('ledger_cover');
    countAssembly('ledger_pages');

    addFineBox(fx0, fyBase, fz0, fx0 + 15, fyBase + 1, fz0 + 10, leatherHex, 0, 'ledger_cover', false);
    addFineBox(fx0 + 7, fyBase, fz0, fx0 + 8, fyBase + 2, fz0 + 10, shadeColorHex(leatherHex, 0.82), 0, 'ledger_spine', false);
    addFineBox(fx0, fyBase, fz0, fx0 + 2, fyBase + 1, fz0 + 2, brassHex, 1, 'ledger_brass_corner', false);
    addFineBox(fx0 + 13, fyBase, fz0, fx0 + 15, fyBase + 1, fz0 + 2, brassHex, 1, 'ledger_brass_corner', false);
    addFineBox(fx0, fyBase, fz0 + 8, fx0 + 2, fyBase + 1, fz0 + 10, brassHex, 1, 'ledger_brass_corner', false);
    addFineBox(fx0 + 13, fyBase, fz0 + 8, fx0 + 15, fyBase + 1, fz0 + 10, brassHex, 1, 'ledger_brass_corner', false);

    addFineBox(fx0 + 1, fyBase + 1, fz0 + 1, fx0 + 7, fyBase + 3, fz0 + 9, pageHex, 0, 'ledger_pages', false);
    addFineBox(fx0 + 8, fyBase + 1, fz0 + 1, fx0 + 14, fyBase + 3, fz0 + 9, pageHex, 0, 'ledger_pages', false);

    addFineBox(fx0 + 2, fyBase + 2, fz0 + 3, fx0 + 6, fyBase + 3, fz0 + 4, inkHex, 0, 'ledger_ink_script', false);
    addFineBox(fx0 + 2, fyBase + 2, fz0 + 6, fx0 + 6, fyBase + 3, fz0 + 7, inkHex, 0, 'ledger_ink_script', false);
    addFineBox(fx0 + 9, fyBase + 2, fz0 + 3, fx0 + 13, fyBase + 3, fz0 + 4, inkHex, 0, 'ledger_ink_script', false);
    addFineBox(fx0 + 9, fyBase + 2, fz0 + 6, fx0 + 13, fyBase + 3, fz0 + 7, inkHex, 0, 'ledger_ink_script', false);

    addFineBox(fx0 + 7, fyBase, fz0 + 9, fx0 + 8, fyBase + 2, fz0 + 11, ribbonHex, 0, 'ledger_silk_ribbon', false);
  }

  return {
    nx,
    ny,
    nz,
    macroNx,
    macroNy,
    macroNz,
    boxes,
    partTagSet,
    get primitiveCount() {
      return structuralPrimitiveCount;
    },
    addFineBox,
    addBox,
    addSteppedOctagonalPrismAlongX,
    addSteppedOctagonalPrismAlongY,
    addSteppedOctagonalPrismAlongZ,
    addChamferedSlab,
    addDiagonalKneeBracesX,
    addDiagonalKneeBracesZ,
    addCrossStretcherX,
    addDrawerFrontWithPull,
    addStaggeredBookRow,
    addBeadedAbacus,
    addTwinPanBalanceScale,
    addOpenCowhideLedger,
  };
}

export function buildGreedyMicroVoxelGeometryData(collector, options = {}) {
  const { nx, ny, nz, boxes, partTagSet } = collector;
  const voxelSize = Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : FURNISHING_VOXEL_SIZE_M;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);
  const colorFactor = computeProsperitySeedFactor(prosperityState, variantSeed);

  const craftGrid = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: voxelSize,
    materialKeys: [SHARED_WOOD_MATERIAL_KEY, SHARED_METAL_MATERIAL_KEY],
  });

  let minVx = nx;
  let minVy = ny;
  let minVz = nz;
  let maxVx = 0;
  let maxVy = 0;
  let maxVz = 0;

  for (let b = 0; b < boxes.length; b += 1) {
    const box = boxes[b];
    if (box.x1 <= box.x0 || box.y1 <= box.y0 || box.z1 <= box.z0) continue;
    const matKey = box.materialSlot === 1 ? SHARED_METAL_MATERIAL_KEY : SHARED_WOOD_MATERIAL_KEY;
    craftGrid.box(
      box.x0,
      box.y0,
      box.z0,
      box.x1 - 1,
      box.y1 - 1,
      box.z1 - 1,
      box.hexColor,
      matKey
    );
    if (box.x0 < minVx) minVx = box.x0;
    if (box.y0 < minVy) minVy = box.y0;
    if (box.z0 < minVz) minVz = box.z0;
    if (box.x1 > maxVx) maxVx = box.x1;
    if (box.y1 > maxVy) maxVy = box.y1;
    if (box.z1 > maxVz) maxVz = box.z1;
  }

  const { filledVoxelCount, floatingVoxelCount } = countFloatingVoxelsOnCraftGrid(craftGrid);
  if (filledVoxelCount === 0) {
    minVx = 0;
    minVy = 0;
    minVz = 0;
  }

  const craftHandle = buildCraftAssetHandle('furnishing_v2_bake', craftGrid, {
    aoStrength: 0.96,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  const rawBuffers = craftHandle.object3D?.buffers || [];

  const kernelOffX = -((minVx + maxVx) * 0.5) * voxelSize;
  const kernelOffZ = -((minVz + maxVz) * 0.5) * voxelSize;
  const targetOriginX = -nx * 0.5 * voxelSize;
  const targetOriginZ = -nz * 0.5 * voxelSize;
  const shiftX = filledVoxelCount > 0 ? targetOriginX - kernelOffX : 0;
  const shiftZ = filledVoxelCount > 0 ? targetOriginZ - kernelOffZ : 0;

  const subMeshes = [];
  let totalVertices = 0;
  let totalQuads = 0;

  for (let s = 0; s < rawBuffers.length; s += 1) {
    const buf = rawBuffers[s];
    if (!buf || buf.vertexCount === 0) continue;

    const positions = new Float32Array(buf.positions);
    const normals = new Float32Array(buf.normals);
    const colors = new Float32Array(buf.colors);
    const indices = buf.vertexCount > 65535
      ? new Uint32Array(buf.indices)
      : new Uint16Array(buf.indices);

    if (Math.abs(shiftX) > 1e-6 || Math.abs(shiftZ) > 1e-6) {
      for (let i = 0; i + 2 < positions.length; i += 3) {
        positions[i] = Math.round((positions[i] + shiftX) * 10000) / 10000;
        positions[i + 1] = Math.round(positions[i + 1] * 10000) / 10000;
        positions[i + 2] = Math.round((positions[i + 2] + shiftZ) * 10000) / 10000;
      }
    }

    if (Math.abs(colorFactor - 1.0) > 1e-4) {
      for (let i = 0; i < colors.length; i += 1) {
        colors[i] = clampFloat01(colors[i] * colorFactor);
      }
    }

    ensureOutwardCcwWinding(positions, normals, indices);

    totalVertices += buf.vertexCount;
    totalQuads += buf.quadCount;

    const emptyIdx = buf.vertexCount > 65535 ? new Uint32Array(0) : new Uint16Array(0);
    const geometry = {
      isBufferGeometry: true,
      type: 'GreedyMicroVoxelBufferGeometry',
      attributes: {
        position: { itemSize: 3, count: buf.vertexCount, array: positions },
        normal: { itemSize: 3, count: buf.vertexCount, array: normals },
        color: { itemSize: 3, count: buf.vertexCount, array: colors },
      },
      index: { itemSize: 1, count: indices.length, array: indices },
      vertexCount: buf.vertexCount,
      quadCount: buf.quadCount,
      triangleCount: buf.quadCount * 2,
      disposed: false,
      dispose() {
        if (this.disposed) return;
        this.disposed = true;
        this.attributes.position.array = new Float32Array(0);
        this.attributes.normal.array = new Float32Array(0);
        this.attributes.color.array = new Float32Array(0);
        this.index.array = emptyIdx;
      },
    };

    subMeshes.push({
      materialKey: buf.materialKey,
      geometry,
    });
  }

  const computedBounds = {
    min: {
      x: Math.round((targetOriginX + minVx * voxelSize) * 10000) / 10000,
      y: Math.round(minVy * voxelSize * 10000) / 10000,
      z: Math.round((targetOriginZ + minVz * voxelSize) * 10000) / 10000,
    },
    max: {
      x: Math.round((targetOriginX + maxVx * voxelSize) * 10000) / 10000,
      y: Math.round(maxVy * voxelSize * 10000) / 10000,
      z: Math.round((targetOriginZ + maxVz * voxelSize) * 10000) / 10000,
    },
  };

  const logicalPrimitives = typeof collector.primitiveCount === 'number' && collector.primitiveCount > 0
    ? collector.primitiveCount
    : boxes.length;

  return {
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    aoModulatedVertexRatio: craftHandle.stats.aoModulatedVertexRatio,
    greedyCompressionRatio: craftHandle.stats.greedyCompressionRatio,
    primitiveCount: logicalPrimitives,
    filledVoxelCount,
    floatingVoxelCount,
    distinctColorCount: craftHandle.stats.distinctColorCount,
    totalVertices,
    totalQuads,
    totalTriangles: totalQuads * 2,
    drawCalls: subMeshes.length,
    voxelSizeMeters: voxelSize,
    computedBounds,
    partTags: Array.from(partTagSet),
    subMeshes,
  };
}

const _cachedBaseRecipes = new Map();

function getOrBakeCachedBaseMeshData(cacheKey, recipeFn, voxelSize) {
  const fullKey = `${cacheKey}::${voxelSize}`;
  if (_cachedBaseRecipes.has(fullKey)) {
    return _cachedBaseRecipes.get(fullKey);
  }
  const collector = recipeFn({});
  const baked = buildGreedyMicroVoxelGeometryData(collector, {
    voxelSizeMeters: voxelSize,
    prosperityState: 'flourishing',
    variantSeed: 0,
  });
  const template = {
    primitiveCount: baked.primitiveCount,
    filledVoxelCount: baked.filledVoxelCount,
    floatingVoxelCount: baked.floatingVoxelCount,
    distinctColorCount: baked.distinctColorCount,
    totalVertices: baked.totalVertices,
    totalQuads: baked.totalQuads,
    totalTriangles: baked.totalTriangles,
    drawCalls: baked.drawCalls,
    voxelSizeMeters: baked.voxelSizeMeters,
    aoModulatedVertexRatio: baked.aoModulatedVertexRatio,
    greedyCompressionRatio: baked.greedyCompressionRatio,
    computedBounds: baked.computedBounds,
    partTags: Object.freeze([...baked.partTags]),
    rawSubMeshes: baked.subMeshes.map((sm) => ({
      materialKey: sm.materialKey,
      vertexCount: sm.geometry.vertexCount,
      quadCount: sm.geometry.quadCount,
      positions: new Float32Array(sm.geometry.attributes.position.array),
      normals: new Float32Array(sm.geometry.attributes.normal.array),
      colors: new Float32Array(sm.geometry.attributes.color.array),
      indices: sm.geometry.vertexCount > 65535
        ? new Uint32Array(sm.geometry.index.array)
        : new Uint16Array(sm.geometry.index.array),
    })),
  };
  _cachedBaseRecipes.set(fullKey, template);
  return template;
}

export function instantiateFurnishingMeshData(entryId, recipeFn, options = {}) {
  const voxelSize = Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : FURNISHING_VOXEL_SIZE_M;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);
  const colorFactor = computeProsperitySeedFactor(prosperityState, variantSeed);
  const tpl = getOrBakeCachedBaseMeshData(entryId, recipeFn, voxelSize);

  const subMeshes = tpl.rawSubMeshes.map((raw) => {
    const positions = new Float32Array(raw.positions);
    const normals = new Float32Array(raw.normals);
    const colors = new Float32Array(raw.colors);
    if (Math.abs(colorFactor - 1.0) > 1e-4) {
      for (let i = 0; i < colors.length; i += 1) {
        colors[i] = clampFloat01(colors[i] * colorFactor);
      }
    }
    const indices = raw.vertexCount > 65535
      ? new Uint32Array(raw.indices)
      : new Uint16Array(raw.indices);
    const emptyIdx = raw.vertexCount > 65535 ? new Uint32Array(0) : new Uint16Array(0);

    const geometry = {
      isBufferGeometry: true,
      type: 'GreedyMicroVoxelBufferGeometry',
      attributes: {
        position: { itemSize: 3, count: raw.vertexCount, array: positions },
        normal: { itemSize: 3, count: raw.vertexCount, array: normals },
        color: { itemSize: 3, count: raw.vertexCount, array: colors },
      },
      index: { itemSize: 1, count: indices.length, array: indices },
      vertexCount: raw.vertexCount,
      quadCount: raw.quadCount,
      triangleCount: raw.quadCount * 2,
      disposed: false,
      dispose() {
        if (this.disposed) return;
        this.disposed = true;
        this.attributes.position.array = new Float32Array(0);
        this.attributes.normal.array = new Float32Array(0);
        this.attributes.color.array = new Float32Array(0);
        this.index.array = emptyIdx;
      },
    };

    return {
      materialKey: raw.materialKey,
      geometry,
    };
  });

  return {
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    aoModulatedVertexRatio: tpl.aoModulatedVertexRatio,
    greedyCompressionRatio: tpl.greedyCompressionRatio,
    primitiveCount: tpl.primitiveCount,
    filledVoxelCount: tpl.filledVoxelCount,
    floatingVoxelCount: tpl.floatingVoxelCount,
    distinctColorCount: tpl.distinctColorCount,
    totalVertices: tpl.totalVertices,
    totalQuads: tpl.totalQuads,
    totalTriangles: tpl.totalTriangles,
    drawCalls: tpl.drawCalls,
    voxelSizeMeters: tpl.voxelSizeMeters,
    computedBounds: {
      min: { ...tpl.computedBounds.min },
      max: { ...tpl.computedBounds.max },
    },
    partTags: [...tpl.partTags],
    subMeshes,
  };
}

export function buildFurnishingVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const meshData = instantiateFurnishingMeshData(entryId, recipeFn, {
    voxelSizeMeters: FURNISHING_VOXEL_SIZE_M,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};

  const children = meshData.subMeshes.map((sm, idx) => {
    const sharedMat = sharedMats[sm.materialKey] || {
      key: sm.materialKey,
      vertexColors: true,
      roughness: sm.materialKey === SHARED_METAL_MATERIAL_KEY ? 0.38 : 0.78,
      metalness: sm.materialKey === SHARED_METAL_MATERIAL_KEY ? 0.68 : 0.08,
    };

    return {
      isObject3D: true,
      isMesh: true,
      type: 'GreedyMicroVoxelMesh',
      name: `${entryId}_mesh_${idx}_${sm.materialKey}`,
      materialKey: sm.materialKey,
      sharedMaterialKey: sm.materialKey,
      material: sharedMat,
      geometry: sm.geometry,
      castShadow: true,
      receiveShadow: true,
      disposed: false,
      dispose() {
        if (this.disposed) return;
        this.disposed = true;
        this.geometry.dispose();
      },
    };
  });

  const statsObj = Object.freeze({
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    aoModulatedVertexRatio: meshData.aoModulatedVertexRatio,
    greedyCompressionRatio: meshData.greedyCompressionRatio,
    primitiveCount: meshData.primitiveCount,
    filledVoxelCount: meshData.filledVoxelCount,
    floatingVoxelCount: meshData.floatingVoxelCount,
    distinctColorCount: meshData.distinctColorCount,
    vertexCount: meshData.totalVertices,
    quadCount: meshData.totalQuads,
    triangleCount: meshData.totalTriangles,
    drawCalls: meshData.drawCalls,
    voxelSizeMeters: meshData.voxelSizeMeters,
    usesSmoothPrimitives: false,
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelFurnishingGroup',
    name: entryId,
    assetId: entryId,
    craftTier: 'v2_sculpted',
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    partTags: meshData.partTags,
    stats: statsObj,
    userData: {
      assetId: entryId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: statsObj,
    },
    children,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      for (let i = 0; i < this.children.length; i += 1) {
        this.children[i].dispose();
      }
    },
  };

  const scope = safeCtx.scope;
  const retainedHandles = [];
  if (scope && typeof scope.retain === 'function' && !scope.disposed) {
    for (let i = 0; i < children.length; i += 1) {
      const child = children[i];
      const estimatedBytes =
        child.geometry.attributes.position.array.byteLength +
        child.geometry.attributes.normal.array.byteLength +
        child.geometry.attributes.color.array.byteLength +
        child.geometry.index.array.byteLength;
      retainedHandles.push(
        scope.retain(child.geometry, {
          id: `${entryId}:geom:${i}`,
          kind: 'geometry',
          estimatedGpuBytes: estimatedBytes,
          disposeFn: (geom) => geom.dispose(),
        })
      );
    }
  }

  let handleDisposed = false;
  const handle = {
    assetId: entryId,
    craftTier: 'v2_sculpted',
    stats: statsObj,
    bounds: meshData.computedBounds,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    dispose() {
      if (handleDisposed) return;
      handleDisposed = true;
      for (let i = 0; i < retainedHandles.length; i += 1) {
        const rh = retainedHandles[i];
        if (rh && !rh.disposed && typeof rh.release === 'function') {
          rh.release();
        }
      }
      rootObject3D.dispose();
    },
  };

  if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
    scope.onDispose(() => {
      handleDisposed = true;
      rootObject3D.dispose();
    });
  }

  return handle;
}
