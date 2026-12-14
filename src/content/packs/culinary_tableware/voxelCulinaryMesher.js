/**
 * @file src/content/packs/culinary_tableware/voxelCulinaryMesher.js
 * V2 sculpted single-draw-call micro-voxel volume builder for `pack_c2_culinary_tableware_feasts`
 * (`domain: 'culinary_tableware'`), powered by VoxelCraftKernel (26-neighbor 4-corner Baked Vertex AO
 * + directional shading at `CULINARY_VOXEL_SIZE_M = 0.016m`).
 *
 * Enforces:
 * - Feet / bottom-center pivot at (0, 0, 0) with grounded bounds.min.y === 0.
 * - 6-connected BFS from base layer iy === 0 guaranteeing 0 floating voxels.
 * - Single vertex-colored shared material batch (`maxDrawCalls = 1`, `declaredDrawCalls = 1`).
 * - Hollow rolled-rim vessels, accompanying cutlery (spoons, forks, knives, chopsticks),
 *   3-band Maillard roast-glaze mounds, articulated exposed bones, and layered stew toppings.
 * - Lazy execution strictly inside `buildVisual(ctx)` with deterministic ResourceScope `dispose()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';

export const CULINARY_VOXEL_SIZE_M = 0.016;

export const SHARED_CULINARY_MATERIAL_KEY = 'voxel_culinary_tableware_shared';

export const CULINARY_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_CULINARY_MATERIAL_KEY,
]);

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.8,
  weathered: 0.92,
  flourishing: 1.0,
  prosperous: 1.06,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function modulateCulinaryHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
  const base = Number(hexColor) & 0xffffff;
  const lumScale = PROSPERITY_LUMINANCE_SCALE[prosperityState] ?? 1.0;
  const seedInt = Math.abs(Math.trunc(Number(variantSeed) || 0));
  const seedShift = seedInt === 0 ? 1.0 : 0.97 + (((seedInt * 2654435761) >>> 24) / 255) * 0.06;
  const factor = lumScale * seedShift;
  if (Math.abs(factor - 1.0) < 1e-4) {
    return base;
  }
  const r = clampByte(Math.round(((base >> 16) & 0xff) * factor));
  const g = clampByte(Math.round(((base >> 8) & 0xff) * factor));
  const b = clampByte(Math.round((base & 0xff) * factor));
  return (r << 16) | (g << 8) | b;
}

/**
 * Accumulates V2 micro-voxel culinary & tableware sculpting primitives on an integer grid
 * `[0..nx) x [0..ny) x [0..nz)`, tagging each primitive as `'vessel'` or `'food'`.
 */
export function createCulinaryVoxelCollector(nx, ny, nz) {
  const ops = [];
  const boxes = [];
  const partTagSet = new Set();

  function recordPrim(layerRole, partTag, hexColor = 0xffffff, x0 = 0, y0 = 0, z0 = 0, x1 = 1, y1 = 1, z1 = 1) {
    const role = layerRole === 'food' ? 'food' : 'vessel';
    const tag = String(partTag || role);
    boxes.push({
      x0,
      y0,
      z0,
      x1,
      y1,
      z1,
      hexColor: Number(hexColor) & 0xffffff,
      layerRole: role,
      partTag: tag,
    });
    if (partTag) {
      partTagSet.add(tag);
    }
  }

  function clampBox(x0, y0, z0, x1, y1, z1) {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));
    return [ix0, iy0, iz0, ix1, iy1, iz1];
  }

  function addBox(x0, y0, z0, x1, y1, z1, hexColor, layerRole = 'vessel', partTag = 'vessel_body') {
    const [ix0, iy0, iz0, ix1, iy1, iz1] = clampBox(x0, y0, z0, x1, y1, z1);
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;
    recordPrim(layerRole, partTag, hexColor, ix0, iy0, iz0, ix1, iy1, iz1);
    ops.push({ kind: 'box', ix0, iy0, iz0, ix1, iy1, iz1, hex: Number(hexColor) & 0xffffff });
  }

  function carveBox(x0, y0, z0, x1, y1, z1) {
    const [ix0, iy0, iz0, ix1, iy1, iz1] = clampBox(x0, y0, z0, x1, y1, z1);
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;
    ops.push({ kind: 'carve', ix0, iy0, iz0, ix1, iy1, iz1 });
  }

  /**
   * Sculpts a rounded multi-chamfer octagonal disc/platter along +Y (`[y0..y1)`).
   */
  function addOctagonalSlabY(y0, y1, cx, cz, rx, rz, hexColor, layerRole = 'vessel', partTag = 'octagonal_platter') {
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    if (iy1 <= iy0) return;
    const radX = Math.max(1, Math.round(rx));
    const radZ = Math.max(1, Math.round(rz));
    recordPrim(layerRole, partTag, hexColor, cx - radX, iy0, cz - radZ, cx + radX, iy1, cz + radZ);
    ops.push({
      kind: 'oct_disc',
      iy0,
      iy1,
      cx: Math.round(cx),
      cz: Math.round(cz),
      radX,
      radZ,
      wallThick: 0,
      hex: Number(hexColor) & 0xffffff,
    });
  }

  /**
   * Sculpts a true hollow concave vessel (soup bowl, stockpot, casserole, goblet cup, tankard,
   * or shallow skillet/pan) with a stepped foot, recessed interior cavity, and rolled outer rim lip.
   */
  function addHollowRolledVessel(
    yBot,
    yTop,
    cx,
    cz,
    rx,
    rz,
    wallThick,
    bodyHex,
    rimHex,
    innerHex,
    partTag = 'octagonal_stockpot'
  ) {
    const iyB = Math.max(0, Math.min(ny - 2, Math.round(yBot)));
    const iyT = Math.max(iyB + 3, Math.min(ny, Math.round(yTop)));
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    const radX = Math.max(3, Math.round(rx));
    const radZ = Math.max(3, Math.round(rz));
    const wt = Math.max(1, Math.round(wallThick));

    recordPrim('vessel', `${partTag}_foot`, rimHex, icx - radX, iyB, icz - radZ, icx + radX, iyB + 1, icz + radZ);
    recordPrim('vessel', partTag, bodyHex, icx - radX, iyB + 1, icz - radZ, icx + radX, iyT - 1, icz + radZ);
    recordPrim('vessel', `${partTag}_rolled_lip`, rimHex, icx - radX - 1, iyT - 1, icz - radZ - 1, icx + radX + 1, iyT, icz + radZ + 1);

    // Solid stepped foot & vessel floor (`iyB .. iyB + 2`)
    ops.push({
      kind: 'oct_disc',
      iy0: iyB,
      iy1: iyB + 1,
      cx: icx,
      cz: icz,
      radX: Math.max(2, radX - 1),
      radZ: Math.max(2, radZ - 1),
      wallThick: 0,
      hex: Number(rimHex) & 0xffffff,
    });
    ops.push({
      kind: 'oct_disc',
      iy0: iyB + 1,
      iy1: iyB + 2,
      cx: icx,
      cz: icz,
      radX,
      radZ,
      wallThick: 0,
      hex: Number(innerHex) & 0xffffff,
    });
    // Hollow body wall (`iyB + 2 .. iyT - 1`)
    if (iyT - 1 > iyB + 2) {
      ops.push({
        kind: 'oct_disc',
        iy0: iyB + 2,
        iy1: iyT - 1,
        cx: icx,
        cz: icz,
        radX,
        radZ,
        wallThick: wt,
        hex: Number(bodyHex) & 0xffffff,
      });
    }
    // Rolled contrast lip collar (`iyT - 1 .. iyT`) framing the hollow interior cavity
    ops.push({
      kind: 'oct_disc',
      iy0: iyT - 1,
      iy1: iyT,
      cx: icx,
      cz: icz,
      radX,
      radZ,
      wallThick: wt,
      hex: Number(rimHex) & 0xffffff,
    });
  }

  /**
   * Sculpts a 3D curved roast / baked pastry / meat mound (`yBot .. yBot + ry`) with
   * 3 discrete Maillard-reaction glaze bands (charred bottom -> caramelized roast -> glossy oil crown).
   */
  function addGlazedRoastMound(
    cx,
    yBot,
    cz,
    rx,
    ry,
    rz,
    searDarkHex,
    midRoastHex,
    oilGlazeHex,
    partTag = 'glazed_roast_mound'
  ) {
    const iyB = Math.max(0, Math.min(ny - 1, Math.round(yBot)));
    const h = Math.max(2, Math.round(ry));
    recordPrim('food', partTag, midRoastHex, cx - rx, iyB, cz - rz, cx + rx, iyB + h, cz + rz);
    recordPrim('food', `${partTag}_glaze`, oilGlazeHex, cx - rx + 1, iyB + 1, cz - rz + 1, cx + rx - 1, iyB + h, cz + rz - 1);
    ops.push({
      kind: 'roast_mound',
      cx: Number(cx),
      yBot: iyB,
      cz: Number(cz),
      rx: Math.max(1.5, Number(rx)),
      ry: Math.max(1.8, Number(ry)),
      rz: Math.max(1.5, Number(rz)),
      searHex: Number(searDarkHex) & 0xffffff,
      midHex: Number(midRoastHex) & 0xffffff,
      glazeHex: Number(oilGlazeHex) & 0xffffff,
    });
  }

  /**
   * Sculpts an exposed articulated bone (ivory shaft + bilobed condyle knuckle tip).
   */
  function addExposedBone(x0, y0, z0, x1, y1, z1, shaftHex, knuckleHex, partTag = 'exposed_marrow_bone') {
    const bx0 = Math.min(x0, x1);
    const by0 = Math.min(y0, y1);
    const bz0 = Math.min(z0, z1);
    const bx1 = Math.max(bx0 + 1, Math.max(x0, x1));
    const by1 = Math.max(by0 + 1, Math.max(y0, y1));
    const bz1 = Math.max(bz0 + 1, Math.max(z0, z1));
    addBox(bx0, by0, bz0, bx1, by1, bz1, shaftHex, 'food', partTag);
    const kx = Math.round(x1);
    const ky = Math.round(y1);
    const kz = Math.round(z1);
    if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) {
      addBox(kx - 1, ky - 1, kz - 2, kx + 1, ky + 1, kz + 2, knuckleHex, 'food', `${partTag}_knuckle`);
    } else {
      addBox(kx - 1, ky - 1, kz - 1, kx + 2, ky + 1, kz + 1, knuckleHex, 'food', `${partTag}_knuckle`);
    }
  }

  /**
   * Sculpts an accompanying tableware utensil (`'spoon'`, `'fork'`, `'knife'`, `'chopsticks'`)
   * grounded along `axis` (`'z'` or `'x'`).
   */
  function addCutleryUtensil(
    utensilKind,
    xStart,
    yBase,
    zStart,
    axis,
    metalHex,
    handleHex,
    partTag = 'accompanying_cutlery'
  ) {
    const xb = Math.round(xStart);
    const yb = Math.round(yBase);
    const zb = Math.round(zStart);

    if (utensilKind === 'chopsticks') {
      if (axis === 'x') {
        addBox(xb, yb, zb, xb + 11, yb + 1, zb + 1, handleHex, 'vessel', `${partTag}_stick_a`);
        addBox(xb, yb, zb + 2, xb + 11, yb + 1, zb + 3, handleHex, 'vessel', `${partTag}_stick_b`);
      } else {
        addBox(xb, yb, zb, xb + 1, yb + 1, zb + 11, handleHex, 'vessel', `${partTag}_stick_a`);
        addBox(xb + 2, yb, zb, xb + 3, yb + 1, zb + 11, handleHex, 'vessel', `${partTag}_stick_b`);
      }
      return;
    }

    if (utensilKind === 'fork') {
      if (axis === 'x') {
        addBox(xb, yb, zb + 1, xb + 5, yb + 1, zb + 2, handleHex, 'vessel', `${partTag}_handle`);
        addBox(xb + 5, yb, zb, xb + 7, yb + 1, zb + 3, metalHex, 'vessel', `${partTag}_neck`);
        addBox(xb + 7, yb, zb, xb + 10, yb + 1, zb + 1, metalHex, 'vessel', `${partTag}_tine_l`);
        addBox(xb + 7, yb, zb + 2, xb + 10, yb + 1, zb + 3, metalHex, 'vessel', `${partTag}_tine_r`);
      } else {
        addBox(xb + 1, yb, zb, xb + 2, yb + 1, zb + 5, handleHex, 'vessel', `${partTag}_handle`);
        addBox(xb, yb, zb + 5, xb + 3, yb + 1, zb + 7, metalHex, 'vessel', `${partTag}_neck`);
        addBox(xb, yb, zb + 7, xb + 1, yb + 1, zb + 10, metalHex, 'vessel', `${partTag}_tine_l`);
        addBox(xb + 2, yb, zb + 7, xb + 3, yb + 1, zb + 10, metalHex, 'vessel', `${partTag}_tine_r`);
      }
      return;
    }

    if (utensilKind === 'knife') {
      if (axis === 'x') {
        addBox(xb, yb, zb, xb + 5, yb + 1, zb + 2, handleHex, 'vessel', `${partTag}_handle`);
        addBox(xb + 5, yb, zb, xb + 11, yb + 1, zb + 2, metalHex, 'vessel', `${partTag}_blade`);
      } else {
        addBox(xb, yb, zb, xb + 2, yb + 1, zb + 5, handleHex, 'vessel', `${partTag}_handle`);
        addBox(xb, yb, zb + 5, xb + 2, yb + 1, zb + 11, metalHex, 'vessel', `${partTag}_blade`);
      }
      return;
    }

    // Default: carved spoon / ladle with hollowed scoop head
    if (axis === 'x') {
      addBox(xb, yb, zb + 1, xb + 6, yb + 1, zb + 2, handleHex, 'vessel', `${partTag}_handle`);
      addBox(xb + 6, yb, zb, xb + 10, yb + 2, zb + 3, metalHex, 'vessel', `${partTag}_bowl`);
      carveBox(xb + 7, yb + 1, zb + 1, xb + 9, yb + 2, zb + 2);
    } else {
      addBox(xb + 1, yb, zb, xb + 2, yb + 1, zb + 6, handleHex, 'vessel', `${partTag}_handle`);
      addBox(xb, yb, zb + 6, xb + 3, yb + 2, zb + 10, metalHex, 'vessel', `${partTag}_bowl`);
      carveBox(xb + 1, yb + 1, zb + 7, xb + 2, yb + 2, zb + 9);
    }
  }

  return {
    nx,
    ny,
    nz,
    ops,
    boxes,
    partTagSet,
    addBox,
    carveBox,
    addOctagonalSlabY,
    addHollowRolledVessel,
    addGlazedRoastMound,
    addExposedBone,
    addCutleryUtensil,
  };
}

/**
 * 6-connected BFS seeded from the ground slice `iy === 0` on a flat `[z][y][x]` or `[y][z][x]` grid.
 * Preserved as an exported utility for backward compatibility.
 */
export function pruneFloatingCulinaryGrid(grid, nx, ny, nz) {
  const strideY = nx;
  const strideZ = nx * ny;
  const total = nx * ny * nz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = zOff + ix;
      if (grid[idx] !== 0) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const iz = (curr / strideZ) | 0;
    const rem = curr - iz * strideZ;
    const iy = (rem / strideY) | 0;
    const ix = rem - iy * strideY;

    if (ix > 0) {
      const n = curr - 1;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (ix + 1 < nx) {
      const n = curr + 1;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy > 0) {
      const n = curr - strideY;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy + 1 < ny) {
      const n = curr + strideY;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz + 1 < nz) {
      const n = curr + strideZ;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (grid[i] !== 0 && !visited[i]) {
      grid[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

function pruneFloatingCraftGrid6N(craftGrid) {
  const { dimX, dimY, dimZ, cells } = craftGrid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < dimZ; iz += 1) {
    const zOff = iz * strideZ;
    for (let ix = 0; ix < dimX; ix += 1) {
      const idx = zOff + ix;
      if (cells[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const iy = (curr / strideY) | 0;
    const rem = curr - iy * strideY;
    const iz = (rem / strideZ) | 0;
    const ix = rem - iz * strideZ;

    if (ix > 0) {
      const n = curr - 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (ix + 1 < dimX) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iz + 1 < dimZ) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iy > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iy + 1 < dimY) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      cells[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

/**
 * Rasterizes all vessel and food primitives into a `VoxelCraftGrid` and produces a
 * single-draw-call Baked-Vertex-AO greedy-merged `BufferGeometry`-compatible payload.
 */
export function buildSingleBatchGreedyCulinaryGeometry(collector, options = {}) {
  const { nx, ny, nz, ops, boxes, partTagSet } = collector;
  const voxelSize =
    Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : CULINARY_VOXEL_SIZE_M;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);

  const craftGrid = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: voxelSize,
    materialKeys: [SHARED_CULINARY_MATERIAL_KEY],
  });

  let vesselPrimitiveCount = 0;
  let foodPrimitiveCount = 0;
  for (let i = 0; i < boxes.length; i += 1) {
    if (boxes[i].layerRole === 'food') foodPrimitiveCount += 1;
    else vesselPrimitiveCount += 1;
  }

  const mod = (hex) => modulateCulinaryHex(hex, prosperityState, variantSeed);

  if (Array.isArray(ops) && ops.length > 0) {
    for (let k = 0; k < ops.length; k += 1) {
      const op = ops[k];
      if (op.kind === 'box') {
        const col = mod(op.hex);
        for (let iy = op.iy0; iy < op.iy1; iy += 1) {
          for (let iz = op.iz0; iz < op.iz1; iz += 1) {
            for (let ix = op.ix0; ix < op.ix1; ix += 1) {
              craftGrid.set(ix, iy, iz, col, SHARED_CULINARY_MATERIAL_KEY);
            }
          }
        }
      } else if (op.kind === 'carve') {
        for (let iy = op.iy0; iy < op.iy1; iy += 1) {
          for (let iz = op.iz0; iz < op.iz1; iz += 1) {
            for (let ix = op.ix0; ix < op.ix1; ix += 1) {
              craftGrid.clear(ix, iy, iz);
            }
          }
        }
      } else if (op.kind === 'oct_disc') {
        const col = mod(op.hex);
        const arx = op.radX;
        const arz = op.radZ;
        const bevX = arx >= 4 ? Math.max(1, Math.round(arx * 0.28)) : 1;
        const bevZ = arz >= 4 ? Math.max(1, Math.round(arz * 0.28)) : 1;
        const irx = op.wallThick > 0 ? Math.max(0, arx - op.wallThick) : 0;
        const irz = op.wallThick > 0 ? Math.max(0, arz - op.wallThick) : 0;
        const ibevX = irx >= 4 ? Math.max(1, Math.round(irx * 0.28)) : 1;
        const ibevZ = irz >= 4 ? Math.max(1, Math.round(irz * 0.28)) : 1;
        for (let iy = op.iy0; iy < op.iy1; iy += 1) {
          for (let dz = -arz; dz <= arz; dz += 1) {
            const adz = Math.abs(dz);
            for (let dx = -arx; dx <= arx; dx += 1) {
              const adx = Math.abs(dx);
              const inOuter =
                (adx <= arx && adz <= Math.max(0, arz - bevZ)) ||
                (adx <= Math.max(0, arx - bevX) && adz <= arz);
              if (!inOuter) continue;
              const inInner =
                op.wallThick > 0 &&
                irx > 0 &&
                irz > 0 &&
                ((adx <= irx && adz <= Math.max(0, irz - ibevZ)) ||
                  (adx <= Math.max(0, irx - ibevX) && adz <= irz));
              if (!inInner) {
                craftGrid.set(op.cx + dx, iy, op.cz + dz, col, SHARED_CULINARY_MATERIAL_KEY);
              }
            }
          }
        }
      } else if (op.kind === 'roast_mound') {
        const searCol = mod(op.searHex);
        const midCol = mod(op.midHex);
        const glazeCol = mod(op.glazeHex);
        const icx = Math.round(op.cx);
        const icz = Math.round(op.cz);
        const h = Math.max(2, Math.round(op.ry));
        const rx0 = Math.max(1, Math.round(op.rx));
        const rz0 = Math.max(1, Math.round(op.rz));
        const t1 = Math.max(1, Math.round(h * 0.28));
        const t2 = Math.max(t1 + 1, Math.round(h * 0.72));
        const fillOctLayer = (yStart, yEnd, rxL, rzL, cHex) => {
          const bx = rxL >= 3 ? 1 : 0;
          const bz = rzL >= 3 ? 1 : 0;
          for (let iy = yStart; iy < Math.min(ny, yEnd); iy += 1) {
            for (let dz = -rzL; dz <= rzL; dz += 1) {
              for (let dx = -rxL; dx <= rxL; dx += 1) {
                if (Math.abs(dx) > rxL - bx && Math.abs(dz) > rzL - bz) continue;
                craftGrid.set(icx + dx, iy, icz + dz, cHex, SHARED_CULINARY_MATERIAL_KEY);
              }
            }
          }
        };
        for (let iy = op.yBot; iy < Math.min(ny, op.yBot + t2); iy += 1) {
          const cHex = iy < op.yBot + t1 ? searCol : midCol;
          for (let dz = -rz0; dz <= rz0; dz += 1) {
            for (let dx = -rx0; dx <= rx0; dx += 1) {
              if (rx0 >= 3 && rz0 >= 3 && Math.abs(dx) === rx0 && Math.abs(dz) === rz0) continue;
              craftGrid.set(icx + dx, iy, icz + dz, cHex, SHARED_CULINARY_MATERIAL_KEY);
            }
          }
        }
        fillOctLayer(op.yBot + t2, op.yBot + h, Math.max(1, rx0 - 1), Math.max(1, rz0 - 1), glazeCol);
      }
    }
  } else {
    for (let b = 0; b < boxes.length; b += 1) {
      const box = boxes[b];
      const col = mod(box.hexColor);
      for (let iy = box.y0; iy < box.y1; iy += 1) {
        for (let iz = box.z0; iz < box.z1; iz += 1) {
          for (let ix = box.x0; ix < box.x1; ix += 1) {
            craftGrid.set(ix, iy, iz, col, SHARED_CULINARY_MATERIAL_KEY);
          }
        }
      }
    }
  }

  const floatingVoxelsPruned = pruneFloatingCraftGrid6N(craftGrid);

  const craftHandle = buildCraftAssetHandle(options.entryId || 'culinary_entry', craftGrid, {
    lodLevel: options.lodLevel ?? 0,
    aoStrength: 0.94,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const rawBuf = craftHandle.object3D.buffers[0] || {
    materialKey: SHARED_CULINARY_MATERIAL_KEY,
    positions: new Float32Array(0),
    normals: new Float32Array(0),
    colors: new Float32Array(0),
    indices: new Uint32Array(0),
    vertexCount: 0,
    quadCount: 0,
    triangleCount: 0,
  };

  const vertexCount = rawBuf.vertexCount;
  const quadCount = rawBuf.quadCount;

  const geometry = {
    isBufferGeometry: true,
    type: 'GreedyMicroVoxelBufferGeometry',
    attributes: {
      position: { itemSize: 3, count: vertexCount, array: rawBuf.positions },
      normal: { itemSize: 3, count: vertexCount, array: rawBuf.normals },
      color: { itemSize: 3, count: vertexCount, array: rawBuf.colors },
    },
    index: { itemSize: 1, count: rawBuf.indices.length, array: rawBuf.indices },
    vertexCount,
    quadCount,
    triangleCount: quadCount * 2,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.attributes.position.array = new Float32Array(0);
      this.attributes.normal.array = new Float32Array(0);
      this.attributes.color.array = new Float32Array(0);
      this.index.array = new Uint32Array(0);
    },
  };

  return {
    primitiveCount: boxes.length,
    vesselPrimitiveCount,
    foodPrimitiveCount,
    filledVoxelCount: craftHandle.stats.occupiedVoxelCount,
    floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: floatingVoxelsPruned === 0,
    totalVertices: vertexCount,
    totalQuads: quadCount,
    totalTriangles: quadCount * 2,
    distinctColorCount: craftHandle.stats.distinctColorCount,
    drawCalls: vertexCount > 0 ? 1 : 0,
    voxelSizeMeters: voxelSize,
    computedBounds: craftHandle.bounds,
    partTags: Array.from(partTagSet),
    rawBuffer: rawBuf,
    geometry,
    craftDispose: () => craftHandle.dispose(),
  };
}

/**
 * Lazily builds a single-draw-call V2 sculpted BuiltAssetHandle (`{ assetId, craftTier, object3D, dispose }`)
 * for a `dish_tableware` entry and registers its geometry inside `ctx.scope` when provided.
 */
export function buildCulinaryVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildSingleBatchGreedyCulinaryGeometry(collector, {
    entryId,
    lodLevel: safeCtx.lodLevel ?? 0,
    voxelSizeMeters: CULINARY_VOXEL_SIZE_M,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};
  const sharedMat = sharedMats[SHARED_CULINARY_MATERIAL_KEY] || {
    key: SHARED_CULINARY_MATERIAL_KEY,
    vertexColors: true,
    roughness: 0.52,
    metalness: 0.14,
  };

  const batchedMesh = {
    isObject3D: true,
    isMesh: true,
    type: 'GreedyMicroVoxelMesh',
    name: `${entryId}_mesh_0_${SHARED_CULINARY_MATERIAL_KEY}`,
    materialKey: SHARED_CULINARY_MATERIAL_KEY,
    material: sharedMat,
    geometry: meshData.geometry,
    castShadow: true,
    receiveShadow: true,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.geometry.dispose();
    },
  };

  const activeBuffers = meshData.totalQuads > 0 ? [meshData.rawBuffer] : [];
  const stats = Object.freeze({
    primitiveCount: meshData.primitiveCount,
    vesselPrimitiveCount: meshData.vesselPrimitiveCount,
    foodPrimitiveCount: meshData.foodPrimitiveCount,
    filledVoxelCount: meshData.filledVoxelCount,
    floatingVoxelsPruned: meshData.floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: meshData.zeroFloatingVoxelsVerified,
    vertexCount: meshData.totalVertices,
    quadCount: meshData.totalQuads,
    triangleCount: meshData.totalTriangles,
    distinctColorCount: meshData.distinctColorCount,
    drawCalls: meshData.drawCalls,
    voxelSizeMeters: meshData.voxelSizeMeters,
    hasBakedAO: true,
    usesSmoothPrimitives: false,
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelCulinaryPlatingGroup',
    name: entryId,
    assetId: entryId,
    craftTier: 'v2_sculpted',
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    buffers: activeBuffers,
    partTags: meshData.partTags,
    stats,
    userData: {
      assetId: entryId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats,
    },
    children: [batchedMesh],
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      activeBuffers.length = 0;
      batchedMesh.dispose();
      meshData.craftDispose();
    },
  };

  const scope = safeCtx.scope;
  let retainedHandle = null;
  if (scope && typeof scope.retain === 'function' && !scope.disposed) {
    const estimatedBytes =
      meshData.geometry.attributes.position.array.byteLength +
      meshData.geometry.attributes.normal.array.byteLength +
      meshData.geometry.attributes.color.array.byteLength +
      meshData.geometry.index.array.byteLength;
    retainedHandle = scope.retain(meshData.geometry, {
      id: `${entryId}:geom:0`,
      kind: 'geometry',
      estimatedGpuBytes: estimatedBytes,
      disposeFn: (geom) => geom.dispose(),
    });
  }

  let handleDisposed = false;
  const handle = {
    assetId: entryId,
    craftTier: 'v2_sculpted',
    bounds: meshData.computedBounds,
    stats,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    dispose() {
      if (handleDisposed) return;
      handleDisposed = true;
      if (retainedHandle && !retainedHandle.disposed && typeof retainedHandle.release === 'function') {
        retainedHandle.release();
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
