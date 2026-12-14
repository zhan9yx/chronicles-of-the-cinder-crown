/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/tavernVoxelMesher.js
 * Pure-ESM single-draw-call 3D micro-voxel volume builder, 6-connected BFS ground
 * connectivity verifier, and 6-face 2D greedy quad mesher for Wave 7 Round C7 Agent 8
 * (`pack_c7_tavern_feasts_brewing_crafts`, domain: 'culinary_tableware').
 *
 * Enforces:
 * - Feet / bottom-center pivot (0, 0, 0) with grounded bounds.min.y === 0.
 * - 6-connected BFS from ground slice iy === 0 guaranteeing 0 floating voxels.
 * - Single vertex-colored shared material batch (maxDrawCalls = 1, buffers.length === 1).
 * - Multi-layer 3D tableware/cask + main culinary/brew anatomy + glaze/herb accents (>= 8 RGB tones).
 * - 100% stepped micro-voxel boxes and greedy-merged quads (usesSmoothPrimitives: false).
 * - Lazy construction strictly inside buildVisual(ctx) with zero-leak ResourceScope dispose().
 */

export const TAVERN_VOXEL_SIZE_M = 0.02;

export const SHARED_TAVERN_MATERIAL_KEY = 'voxel_culinary_tableware_shared';

export const TAVERN_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_TAVERN_MATERIAL_KEY,
]);

export const TAVERN_PALETTE = Object.freeze({
  // Woods, metals, ceramics, glass & stone
  ironDark: 0x25282e,
  ironRim: 0x3c414a,
  steelGrey: 0x5c6572,
  pewterBody: 0x8a94a2,
  pewterLight: 0xbcc6d4,
  copperRed: 0xb5532a,
  copperBright: 0xd97a45,
  brassGold: 0xc8993c,
  brassPale: 0xe6bf5e,
  walnutDeep: 0x3f291a,
  walnutWarm: 0x69452b,
  oakAmber: 0x8f623d,
  oakPale: 0xb88b5a,
  wickerTan: 0xc29c60,
  wickerLight: 0xdec28a,
  linenCream: 0xeae2d0,
  clayDark: 0x733a26,
  clayTerracotta: 0x9e5236,
  stoneSlate: 0x363b44,
  porcelainPure: 0xf4f2ed,
  porcelainShadow: 0xd8d5cc,
  celadonSoft: 0x92b5a4,
  jadeGreen: 0x4f8a6e,
  glassClear: 0xcbeaf5,
  glassAmber: 0xd98a36,
  glassEmerald: 0x3d7a5a,
  iceCube: 0xe6f8ff,

  // Embers & charcoal
  coalBlack: 0x1c1b19,
  emberRed: 0xc73618,
  emberOrange: 0xf26c1d,
  emberYellow: 0xffba3b,

  // Meats, seafood, charcuterie & cheese
  charBark: 0x3b1f14,
  braiseMahogany: 0x66321a,
  roastAmber: 0xb35f22,
  crispGold: 0xd98b29,
  meatRosy: 0xd46868,
  hamCrimson: 0x9e2d34,
  sausageRust: 0x873326,
  fatMarble: 0xf3e7d2,
  boneWhite: 0xf5efe2,
  fishSnow: 0xf7f4ec,
  clamShell: 0xe3dcd0,
  shrimpCoral: 0xeb763e,
  shrimpCrimson: 0xd44528,
  waxCrimson: 0xa8202c,
  cheeseAged: 0xebad34,
  cheesePaste: 0xf7df88,

  // Bakery, pastries & grains
  ryeDark: 0x593720,
  ryeCrumb: 0x855a3b,
  croissantGold: 0xd69132,
  pastryFlake: 0xedb458,
  crumbCream: 0xf4e6c3,
  riceCakeSnow: 0xf8f6f0,
  caramelTop: 0x8f4316,
  custardGold: 0xf7cf65,
  sesameToast: 0xd9b375,

  // Wines, beers, teas & sauces
  burgundyWine: 0x6b1b23,
  mulledClaret: 0x8f1f2d,
  stoutBlack: 0x261a14,
  aleFoam: 0xf5f0e4,
  elderflowerPale: 0xe6ecc4,
  mintAle: 0x7ac489,
  ciderGold: 0xe09b2d,
  meadHoney: 0xeb9e23,
  yellowWineAmber: 0xb86425,
  brandyCognac: 0x9c4519,
  teaLiquor: 0xc9822e,
  creamSauce: 0xf0e6ce,

  // Fruits, herbs, olives & garnishes
  herbDeep: 0x386b35,
  herbBright: 0x5ca346,
  mintLeaf: 0x6bc46a,
  oliveGreen: 0x6e7d34,
  oliveBlack: 0x2b282c,
  lemonBright: 0xf5da4c,
  orangePeel: 0xed8726,
  appleRed: 0xc92c2c,
  blueberryIndigo: 0x333c78,
  osmanthusGold: 0xfab82a,
  butterPat: 0xfce16b,
  garlicClove: 0xede3c8,
  walnutKernel: 0x7d512d,
  almondSlice: 0xebd3a7,
  mushroomBrown: 0x6e4e3a,
  sauerkrautGold: 0xe3cc88,
  chiliFlake: 0xc92a1d,
});

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.84,
  weathered: 0.93,
  flourishing: 1.0,
  prosperous: 1.04,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function modulateTavernHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
  const base = Number(hexColor) & 0xffffff;
  const lumScale = PROSPERITY_LUMINANCE_SCALE[prosperityState] ?? 1.0;
  const seedInt = Math.abs(Math.trunc(Number(variantSeed) || 0));
  const seedShift = seedInt === 0 ? 1.0 : 0.98 + (((seedInt * 2654435761) >>> 24) / 255) * 0.04;
  const factor = lumScale * seedShift;
  if (Math.abs(factor - 1.0) < 1e-4) {
    return base;
  }
  const r = clampByte(Math.round(((base >> 16) & 0xff) * factor));
  const g = clampByte(Math.round(((base >> 8) & 0xff) * factor));
  const b = clampByte(Math.round((base & 0xff) * factor));
  return (r << 16) | (g << 8) | b;
}

function unpackRgbNormalized(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

/**
 * Accumulates stepped micro-voxel primitives and voxel-level culinary garnish accents
 * on an integer grid [0..nx) x [0..ny) x [0..nz).
 */
export function createTavernVoxelCollector(nx = 20, ny = 18, nz = 20) {
  const boxes = [];
  const dabs = [];
  const partTagSet = new Set();

  function addBox(
    x0,
    y0,
    z0,
    x1,
    y1,
    z1,
    hexColor,
    layerRole = 'vessel',
    partTag = 'vessel_base',
    pattern = null,
    altHex = null
  ) {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    const role = layerRole === 'food' || layerRole === 'garnish' ? 'food' : 'vessel';
    boxes.push({
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
      hexColor: Number(hexColor) & 0xffffff,
      altHex: altHex !== null && altHex !== undefined ? (Number(altHex) & 0xffffff) : null,
      pattern: pattern || null,
      layerRole: role,
      partTag: String(partTag || role),
    });
    if (partTag) partTagSet.add(String(partTag));
  }

  function addOctSlab(
    y0,
    y1,
    cx,
    cz,
    rx,
    rz,
    hexColor,
    layerRole = 'vessel',
    partTag = 'octagonal_vessel',
    pattern = null,
    altHex = null
  ) {
    const radX = Math.max(2, Math.round(rx));
    const radZ = Math.max(2, Math.round(rz));
    const inX = Math.max(1, radX - 1);
    const inZ = Math.max(1, radZ - 1);
    addBox(cx - inX, y0, cz - radZ, cx + inX, y1, cz + radZ, hexColor, layerRole, partTag, pattern, altHex);
    addBox(cx - radX, y0, cz - inZ, cx + radX, y1, cz + inZ, hexColor, layerRole, partTag, pattern, altHex);
  }

  function dab(ix, iy, iz, hexColor, partTag = 'garnish_accent') {
    const x = Math.round(ix);
    const y = Math.round(iy);
    const z = Math.round(iz);
    if (x < 0 || x >= nx || y < 0 || y >= ny || z < 0 || z >= nz) return;
    dabs.push({
      x,
      y,
      z,
      hexColor: Number(hexColor) & 0xffffff,
    });
    if (partTag) partTagSet.add(String(partTag));
  }

  function dabList(points, partTag = 'garnish_accent') {
    for (let i = 0; i < points.length; i += 1) {
      const [x, y, z, col] = points[i];
      dab(x, y, z, col, partTag);
    }
  }

  return {
    nx,
    ny,
    nz,
    boxes,
    dabs,
    partTagSet,
    addBox,
    addOctSlab,
    dab,
    dabList,
  };
}

/**
 * 6-connected BFS seeded from ground slice iy === 0. Prunes any disconnected floating
 * voxels and returns the count of pruned cells (0 for valid grounded sculpts).
 */
export function pruneFloatingTavernGrid(grid, nx, ny, nz) {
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

function resolveSurfacePattern(pattern, ix, iy, iz, baseTok, altTok) {
  if (!pattern || altTok === baseTok) return baseTok;
  if (pattern === 'sear_stripes') {
    return ((ix + iz) % 3 === 0) ? altTok : baseTok;
  }
  if (pattern === 'meat_marble') {
    return (((ix + iy * 2 + iz) % 4) === 0) ? altTok : baseTok;
  }
  if (pattern === 'ember_glow') {
    return (((ix * 3 + iy + iz * 5) % 3) === 0) ? altTok : baseTok;
  }
  if (pattern === 'wood_grain') {
    return ((iz & 1) === 1 && ((ix >> 2) & 1) === 0) ? altTok : baseTok;
  }
  if (pattern === 'stave_band') {
    return ((iy % 3) === 0) ? altTok : baseTok;
  }
  if (pattern === 'broth_swirl') {
    return ((((ix >> 1) + (iz >> 1)) & 1) === 1) ? altTok : baseTok;
  }
  if (pattern === 'crust_score') {
    return ((ix % 2 === 0) && (iz % 2 === 0)) ? altTok : baseTok;
  }
  return baseTok;
}

/**
 * Rasterizes all vessel, cask, culinary, and garnish blocks into a 3D micro-voxel volume
 * and emits a single-draw-call greedy-merged quad buffer.
 */
export function buildSingleBatchGreedyTavernGeometry(collector, options = {}) {
  const { nx, ny, nz, boxes, dabs, partTagSet } = collector;
  const voxelSize =
    Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : TAVERN_VOXEL_SIZE_M;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);

  const totalCells = nx * ny * nz;
  const grid = new Int32Array(totalCells);
  const strideY = nx;
  const strideZ = nx * ny;

  let vesselPrimitiveCount = 0;
  let foodPrimitiveCount = 0;

  for (let b = 0; b < boxes.length; b += 1) {
    const box = boxes[b];
    if (box.layerRole === 'food') {
      foodPrimitiveCount += 1;
    } else {
      vesselPrimitiveCount += 1;
    }

    const modBase = modulateTavernHex(box.hexColor, prosperityState, variantSeed);
    const baseTok = 0x01000000 | (modBase & 0xffffff);
    const altTok =
      box.altHex !== null
        ? (0x01000000 | (modulateTavernHex(box.altHex, prosperityState, variantSeed) & 0xffffff))
        : baseTok;

    for (let iz = box.z0; iz < box.z1; iz += 1) {
      const zOff = iz * strideZ;
      for (let iy = box.y0; iy < box.y1; iy += 1) {
        let idx = zOff + iy * strideY + box.x0;
        for (let ix = box.x0; ix < box.x1; ix += 1) {
          grid[idx] = resolveSurfacePattern(box.pattern, ix, iy, iz, baseTok, altTok);
          idx += 1;
        }
      }
    }
  }

  for (let d = 0; d < dabs.length; d += 1) {
    const pt = dabs[d];
    const modHex = modulateTavernHex(pt.hexColor, prosperityState, variantSeed);
    grid[pt.z * strideZ + pt.y * strideY + pt.x] = 0x01000000 | (modHex & 0xffffff);
  }

  const floatingVoxelsPruned = pruneFloatingTavernGrid(grid, nx, ny, nz);

  let filledVoxelCount = 0;
  let minVx = nx;
  let minVy = ny;
  let minVz = nz;
  let maxVx = 0;
  let maxVy = 0;
  let maxVz = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let iy = 0; iy < ny; iy += 1) {
      const yOff = zOff + iy * strideY;
      for (let ix = 0; ix < nx; ix += 1) {
        if (grid[yOff + ix] !== 0) {
          filledVoxelCount += 1;
          if (ix < minVx) minVx = ix;
          if (iy < minVy) minVy = iy;
          if (iz < minVz) minVz = iz;
          if (ix + 1 > maxVx) maxVx = ix + 1;
          if (iy + 1 > maxVy) maxVy = iy + 1;
          if (iz + 1 > maxVz) maxVz = iz + 1;
        }
      }
    }
  }

  if (filledVoxelCount === 0) {
    minVx = 0;
    minVy = 0;
    minVz = 0;
  }

  const originOffsetX = -nx * 0.5 * voxelSize;
  const originOffsetZ = -nz * 0.5 * voxelSize;

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  const exposedColorSet = new Set();
  let vertexCount = 0;
  let quadCount = 0;

  function sampleCell(ix, iy, iz) {
    if (ix < 0 || ix >= nx || iy < 0 || iy >= ny || iz < 0 || iz >= nz) {
      return 0;
    }
    return grid[iz * strideZ + iy * strideY + ix];
  }

  function emitQuad(token, corners, nxNorm, nyNorm, nzNorm) {
    const hex = token & 0xffffff;
    exposedColorSet.add(hex);
    const [cr, cg, cb] = unpackRgbNormalized(hex);
    const baseVertex = vertexCount;

    for (let c = 0; c < 4; c += 1) {
      const pt = corners[c];
      positions.push(
        Math.round((originOffsetX + pt[0] * voxelSize) * 10000) / 10000,
        Math.round(pt[1] * voxelSize * 10000) / 10000,
        Math.round((originOffsetZ + pt[2] * voxelSize) * 10000) / 10000
      );
      normals.push(nxNorm, nyNorm, nzNorm);
      colors.push(cr, cg, cb);
    }

    indices.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    vertexCount += 4;
    quadCount += 1;
  }

  function greedyMergeMask(mask, uSpan, vSpan, emitRectFn) {
    for (let v = 0; v < vSpan; v += 1) {
      for (let u = 0; u < uSpan; ) {
        const idx = v * uSpan + u;
        const token = mask[idx];
        if (token === 0) {
          u += 1;
          continue;
        }

        let w = 1;
        while (u + w < uSpan && mask[v * uSpan + u + w] === token) {
          w += 1;
        }

        let h = 1;
        let canExtend = true;
        while (v + h < vSpan && canExtend) {
          const rowBase = (v + h) * uSpan + u;
          for (let k = 0; k < w; k += 1) {
            if (mask[rowBase + k] !== token) {
              canExtend = false;
              break;
            }
          }
          if (canExtend) h += 1;
        }

        emitRectFn(token, u, v, w, h);

        for (let dv = 0; dv < h; dv += 1) {
          const clearBase = (v + dv) * uSpan + u;
          for (let du = 0; du < w; du += 1) {
            mask[clearBase + du] = 0;
          }
        }
        u += w;
      }
    }
  }

  // +X / -X faces
  {
    const maskPos = new Int32Array(nz * ny);
    const maskNeg = new Int32Array(nz * ny);
    for (let ix = 0; ix < nx; ix += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < ny; iy += 1) {
        for (let iz = 0; iz < nz; iz += 1) {
          const tok = sampleCell(ix, iy, iz);
          if (tok === 0) continue;
          const mIdx = iy * nz + iz;
          if (sampleCell(ix + 1, iy, iz) === 0) maskPos[mIdx] = tok;
          if (sampleCell(ix - 1, iy, iz) === 0) maskNeg[mIdx] = tok;
        }
      }
      const xPosPlane = ix + 1;
      const xNegPlane = ix;
      greedyMergeMask(maskPos, nz, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [xPosPlane, v, u + w],
            [xPosPlane, v, u],
            [xPosPlane, v + h, u],
            [xPosPlane, v + h, u + w],
          ],
          1,
          0,
          0
        );
      });
      greedyMergeMask(maskNeg, nz, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [xNegPlane, v, u],
            [xNegPlane, v, u + w],
            [xNegPlane, v + h, u + w],
            [xNegPlane, v + h, u],
          ],
          -1,
          0,
          0
        );
      });
    }
  }

  // +Y / -Y faces
  {
    const maskPos = new Int32Array(nx * nz);
    const maskNeg = new Int32Array(nx * nz);
    for (let iy = 0; iy < ny; iy += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iz = 0; iz < nz; iz += 1) {
        for (let ix = 0; ix < nx; ix += 1) {
          const tok = sampleCell(ix, iy, iz);
          if (tok === 0) continue;
          const mIdx = iz * nx + ix;
          if (sampleCell(ix, iy + 1, iz) === 0) maskPos[mIdx] = tok;
          if (sampleCell(ix, iy - 1, iz) === 0) maskNeg[mIdx] = tok;
        }
      }
      const yPosPlane = iy + 1;
      const yNegPlane = iy;
      greedyMergeMask(maskPos, nx, nz, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u, yPosPlane, v + h],
            [u + w, yPosPlane, v + h],
            [u + w, yPosPlane, v],
            [u, yPosPlane, v],
          ],
          0,
          1,
          0
        );
      });
      greedyMergeMask(maskNeg, nx, nz, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u, yNegPlane, v],
            [u + w, yNegPlane, v],
            [u + w, yNegPlane, v + h],
            [u, yNegPlane, v + h],
          ],
          0,
          -1,
          0
        );
      });
    }
  }

  // +Z / -Z faces
  {
    const maskPos = new Int32Array(nx * ny);
    const maskNeg = new Int32Array(nx * ny);
    for (let iz = 0; iz < nz; iz += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < ny; iy += 1) {
        for (let ix = 0; ix < nx; ix += 1) {
          const tok = sampleCell(ix, iy, iz);
          if (tok === 0) continue;
          const mIdx = iy * nx + ix;
          if (sampleCell(ix, iy, iz + 1) === 0) maskPos[mIdx] = tok;
          if (sampleCell(ix, iy, iz - 1) === 0) maskNeg[mIdx] = tok;
        }
      }
      const zPosPlane = iz + 1;
      const zNegPlane = iz;
      greedyMergeMask(maskPos, nx, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u, v, zPosPlane],
            [u + w, v, zPosPlane],
            [u + w, v + h, zPosPlane],
            [u, v + h, zPosPlane],
          ],
          0,
          0,
          1
        );
      });
      greedyMergeMask(maskNeg, nx, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u + w, v, zNegPlane],
            [u, v, zNegPlane],
            [u, v + h, zNegPlane],
            [u + w, v + h, zNegPlane],
          ],
          0,
          0,
          -1
        );
      });
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const idxArray = vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);

  const singleBuffer = {
    materialKey: SHARED_TAVERN_MATERIAL_KEY,
    positions: posArray,
    normals: normArray,
    colors: colArray,
    indices: idxArray,
    vertexCount,
    quadCount,
    triangleCount: quadCount * 2,
    distinctColors: exposedColorSet.size,
  };

  const geometry = {
    isBufferGeometry: true,
    type: 'GreedyMicroVoxelBufferGeometry',
    attributes: {
      position: { itemSize: 3, count: vertexCount, array: posArray },
      normal: { itemSize: 3, count: vertexCount, array: normArray },
      color: { itemSize: 3, count: vertexCount, array: colArray },
    },
    index: { itemSize: 1, count: idxArray.length, array: idxArray },
    vertexCount,
    quadCount,
    triangleCount: quadCount * 2,
    distinctColors: exposedColorSet.size,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      const emptyF32 = new Float32Array(0);
      const emptyU16 = new Uint16Array(0);
      this.attributes.position.array = emptyF32;
      this.attributes.normal.array = emptyF32;
      this.attributes.color.array = emptyF32;
      this.index.array = emptyU16;
      singleBuffer.positions = emptyF32;
      singleBuffer.normals = emptyF32;
      singleBuffer.colors = emptyF32;
      singleBuffer.indices = emptyU16;
    },
  };

  const computedBounds = {
    min: {
      x: Math.round((originOffsetX + minVx * voxelSize) * 10000) / 10000,
      y: Math.round(minVy * voxelSize * 10000) / 10000,
      z: Math.round((originOffsetZ + minVz * voxelSize) * 10000) / 10000,
    },
    max: {
      x: Math.round((originOffsetX + maxVx * voxelSize) * 10000) / 10000,
      y: Math.round(maxVy * voxelSize * 10000) / 10000,
      z: Math.round((originOffsetZ + maxVz * voxelSize) * 10000) / 10000,
    },
  };

  return {
    primitiveCount: boxes.length,
    vesselPrimitiveCount,
    foodPrimitiveCount,
    filledVoxelCount,
    floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: floatingVoxelsPruned === 0,
    totalVertices: vertexCount,
    totalQuads: quadCount,
    totalTriangles: quadCount * 2,
    distinctColors: exposedColorSet.size,
    drawCalls: vertexCount > 0 ? 1 : 0,
    voxelSizeMeters: voxelSize,
    computedBounds,
    partTags: Array.from(partTagSet),
    geometry,
    buffers: [singleBuffer],
  };
}

/**
 * Lazily constructs a single-draw-call BuiltAssetHandle ({ assetId, buffers, object3D, dispose })
 * with buffers.length === 1 and deterministic ResourceScope lifecycle management.
 */
export function buildTavernVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildSingleBatchGreedyTavernGeometry(collector, {
    voxelSizeMeters: TAVERN_VOXEL_SIZE_M,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};
  const sharedMat = sharedMats[SHARED_TAVERN_MATERIAL_KEY] || {
    key: SHARED_TAVERN_MATERIAL_KEY,
    vertexColors: true,
    roughness: 0.52,
    metalness: 0.14,
  };

  const batchedMesh = {
    isObject3D: true,
    isMesh: true,
    type: 'GreedyMicroVoxelMesh',
    name: `${entryId}_mesh_0_${SHARED_TAVERN_MATERIAL_KEY}`,
    materialKey: SHARED_TAVERN_MATERIAL_KEY,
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

  const buffers = meshData.buffers;

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelCulinaryGroup',
    name: entryId,
    assetId: entryId,
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    partTags: meshData.partTags,
    buffers,
    stats: Object.freeze({
      primitiveCount: meshData.primitiveCount,
      vesselPrimitiveCount: meshData.vesselPrimitiveCount,
      foodPrimitiveCount: meshData.foodPrimitiveCount,
      filledVoxelCount: meshData.filledVoxelCount,
      floatingVoxelsPruned: meshData.floatingVoxelsPruned,
      zeroFloatingVoxelsVerified: meshData.zeroFloatingVoxelsVerified,
      vertexCount: meshData.totalVertices,
      quadCount: meshData.totalQuads,
      triangleCount: meshData.totalTriangles,
      distinctColors: meshData.distinctColors,
      drawCalls: meshData.drawCalls,
      voxelSizeMeters: meshData.voxelSizeMeters,
      usesSmoothPrimitives: false,
    }),
    children: [batchedMesh],
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      batchedMesh.dispose();
      buffers.length = 0;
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
    buffers,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    dispose() {
      if (handleDisposed) return;
      handleDisposed = true;
      if (
        retainedHandle &&
        !retainedHandle.disposed &&
        typeof retainedHandle.release === 'function'
      ) {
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
