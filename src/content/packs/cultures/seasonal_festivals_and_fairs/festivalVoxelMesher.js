/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/festivalVoxelMesher.js
 * Pure-ESM single-draw-call 3D micro-voxel volume builder, 6-connected BFS ground/skirt
 * connectivity verifier, and 6-face 2D greedy quad mesher for Wave 8 Round C8 Agent 4
 * (`pack_c8_seasonal_festivals_and_fairs`, domain: 'cultures').
 *
 * Enforces:
 * - Feet / bottom-center pivot (0, 0, 0):
 *   - All `furnishing` & `prop` entries sit strictly on ground plane bounds.min.y === 0.
 *   - All `building` entries include a submerged stone anti-float skirt (originY < 0)
 *     with unobstructed walkthrough passage >= 1.6m at y >= 0.
 * - 6-connected BFS from bottom slice iy === 0 guaranteeing 0 floating voxels.
 * - Single vertex-colored shared material batch (declaredDrawCalls: 1, buffers.length === 1).
 * - Rich festive multi-color palette (>= 10 distinct exposed RGB colors per entry).
 * - 100% stepped micro-voxel boxes and greedy-merged quads (usesSmoothPrimitives: false).
 * - Lazy construction inside buildVisual(ctx) with deterministic ResourceScope dispose().
 */

export const FESTIVAL_PROP_VOXEL_M = 0.08;
export const FESTIVAL_BLD_VOXEL_M = 0.12;

export const SHARED_FESTIVAL_MATERIAL_KEY = 'voxel_cultures_seasonal_festival_shared';

export const FESTIVAL_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_FESTIVAL_MATERIAL_KEY,
]);

export const FESTIVAL_PALETTE = Object.freeze({
  // Masonry, cobble, slate & architectural trim
  ashlarLight: 0xe4dac6,
  ashlarWarm: 0xd1c3aa,
  stoneMid: 0x8b8378,
  stoneDeep: 0x5d574f,
  slateBlue: 0x455061,
  slateDark: 0x2d3440,
  terracottaTile: 0xa84b31,
  brickWarm: 0x8f3d28,
  marbleSnow: 0xf4f2ed,

  // Timbers, bamboo, wicker & ropes
  oakDark: 0x3d2719,
  oakWarm: 0x6b452a,
  oakHoney: 0x99683f,
  pinePale: 0xc99f68,
  teakRich: 0x57341f,
  bambooFresh: 0x7da349,
  bambooDry: 0xc7ad6b,
  wickerTan: 0xc29859,
  hempRope: 0xd8be89,

  // Metals, bells & hardware
  ironForged: 0x2a2e35,
  steelGrey: 0x626c7a,
  bronzeAged: 0x7c5a2b,
  brassGold: 0xd4a23a,
  brassBright: 0xf2c957,
  copperRed: 0xb8562e,
  veinsilver: 0xd6e2f0,

  // Festive silks, buntings, canopies & carpets
  silkCrimson: 0xc92631,
  silkScarlet: 0xeb4438,
  silkCoral: 0xf4796b,
  silkPeach: 0xfab0a5,
  silkSaffron: 0xf29f24,
  silkSunYellow: 0xfad246,
  silkEmerald: 0x2c9458,
  silkJade: 0x52bd7a,
  silkAzure: 0x2675c4,
  silkSky: 0x5bb3f0,
  silkViolet: 0x6e44b8,
  silkPlum: 0x9c56c9,
  linenIvory: 0xf3ecdc,
  canvasCream: 0xe3d7be,

  // Blossoms, foliage, harvest crops & pine garlands
  leafDeep: 0x28592b,
  leafMeadow: 0x4a8c3f,
  leafSprout: 0x7ec452,
  pineNeedle: 0x1e472d,
  blossomPink: 0xf78da7,
  blossomRose: 0xe34b73,
  blossomLavender: 0xb589eb,
  blossomWhite: 0xfaf7f5,
  wheatGold: 0xe6b845,
  wheatStraw: 0xcfa03a,
  pumpkinOrange: 0xe86f1c,
  pumpkinDeep: 0xb84c12,
  berryHolly: 0xd6242a,

  // Lanterns, embers, fireworks, ice & liquids
  coalBlack: 0x1c1a18,
  emberRed: 0xc93518,
  flameOrange: 0xf7781e,
  lanternWarm: 0xffbf47,
  lanternCore: 0xfff099,
  lotusPinkGlow: 0xff8ab5,
  iceCrystal: 0xc8f0ff,
  iceAzure: 0x7ad4f7,
  iceDeepBlue: 0x3b8ec9,
  snowPure: 0xf7fbff,
  teaJade: 0x8fb865,
  teaAmber: 0xc7812c,
  juiceRuby: 0xb8213d,
  juiceCitrus: 0xf5b82e,
  aleAmber: 0xd48324,
  aleFoam: 0xf7f2e6,
  porridgeCream: 0xf2e5c6,
  porcelainWhite: 0xf0eee9,
  celadonGlaze: 0x8eb5a3,
});

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.82,
  weathered: 0.92,
  flourishing: 1.0,
  prosperous: 1.05,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function modulateFestivalHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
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
 * Accumulates stepped micro-voxel boxes, carvings, and festive color dabs on an integer
 * grid [0..nx) x [0..ny) x [0..nz) with configurable voxelSizeMeters and originY.
 */
export function createFestivalVoxelCollector(nx = 24, ny = 24, nz = 24, options = {}) {
  const voxelSizeMeters =
    Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : FESTIVAL_PROP_VOXEL_M;
  const originY = Number.isFinite(options.originY) ? Number(options.originY) : 0;

  const ops = [];
  const dabs = [];
  const partTagSet = new Set();
  let boxPrimitiveCount = 0;

  function addBox(
    x0,
    y0,
    z0,
    x1,
    y1,
    z1,
    hexColor,
    partTag = 'frame',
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

    boxPrimitiveCount += 1;
    ops.push({
      kind: 'fill',
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
      hexColor: Number(hexColor) & 0xffffff,
      altHex: altHex !== null && altHex !== undefined ? (Number(altHex) & 0xffffff) : null,
      pattern: pattern || null,
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function addOctSlab(
    y0,
    y1,
    cx,
    cz,
    rx,
    rz,
    hexColor,
    partTag = 'oct_platform',
    pattern = null,
    altHex = null
  ) {
    const radX = Math.max(2, Math.round(rx));
    const radZ = Math.max(2, Math.round(rz));
    const inX = Math.max(1, radX - 1);
    const inZ = Math.max(1, radZ - 1);
    addBox(cx - inX, y0, cz - radZ, cx + inX, y1, cz + radZ, hexColor, partTag, pattern, altHex);
    addBox(cx - radX, y0, cz - inZ, cx + radX, y1, cz + inZ, hexColor, partTag, pattern, altHex);
  }

  function carveBox(x0, y0, z0, x1, y1, z1, partTag = 'walkthrough_passage') {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    ops.push({
      kind: 'carve',
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function dab(ix, iy, iz, hexColor, partTag = 'festive_trim') {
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
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function dabList(points, partTag = 'festive_trim') {
    for (let i = 0; i < points.length; i += 1) {
      const [x, y, z, col] = points[i];
      dab(x, y, z, col, partTag);
    }
  }

  return {
    nx,
    ny,
    nz,
    voxelSizeMeters,
    originY,
    ops,
    dabs,
    partTagSet,
    get primitiveCount() {
      return boxPrimitiveCount;
    },
    addBox,
    addOctSlab,
    carveBox,
    dab,
    dabList,
  };
}

/**
 * 6-connected BFS seeded from ground/foundation slice iy === 0.
 * Prunes any unsupported floating voxels and returns the count of pruned cells.
 */
export function pruneFloatingFestivalGrid(grid, nx, ny, nz) {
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

function resolveFestivalSurfacePattern(pattern, ix, iy, iz, baseTok, altTok) {
  if (!pattern || altTok === baseTok) return baseTok;
  if (pattern === 'canopy_stripe_x') {
    return (((ix >> 1) & 1) === 0) ? baseTok : altTok;
  }
  if (pattern === 'canopy_stripe_z') {
    return (((iz >> 1) & 1) === 0) ? baseTok : altTok;
  }
  if (pattern === 'bunting_checker') {
    return (((ix + iy) % 3) === 0) ? altTok : baseTok;
  }
  if (pattern === 'ashlar_course') {
    return ((iy % 3 === 0) && ((ix + iz) % 4 === 0)) ? altTok : baseTok;
  }
  if (pattern === 'wood_plank') {
    return ((iz & 1) === 1 && ((ix >> 2) & 1) === 0) ? altTok : baseTok;
  }
  if (pattern === 'ember_spark') {
    return (((ix * 3 + iy + iz * 5) % 3) === 0) ? altTok : baseTok;
  }
  if (pattern === 'ice_facet') {
    return ((((ix >> 1) + iy + (iz >> 1)) & 1) === 1) ? altTok : baseTok;
  }
  return baseTok;
}

/**
 * Rasterizes all structural boxes, walkthrough carvings, and festive dabs into a 3D micro-voxel
 * grid and emits a single-draw-call greedy-merged quad buffer.
 */
export function buildSingleBatchGreedyFestivalGeometry(collector, options = {}) {
  const { nx, ny, nz, ops, dabs, partTagSet } = collector;
  const voxelSize =
    Number(options.voxelSizeMeters) > 0
      ? Number(options.voxelSizeMeters)
      : collector.voxelSizeMeters;
  const originY = Number.isFinite(options.originY) ? Number(options.originY) : collector.originY;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);

  const totalCells = nx * ny * nz;
  const grid = new Int32Array(totalCells);
  const strideY = nx;
  const strideZ = nx * ny;

  for (let i = 0; i < ops.length; i += 1) {
    const op = ops[i];
    if (op.kind === 'carve') {
      for (let iz = op.z0; iz < op.z1; iz += 1) {
        const zOff = iz * strideZ;
        for (let iy = op.y0; iy < op.y1; iy += 1) {
          let idx = zOff + iy * strideY + op.x0;
          for (let ix = op.x0; ix < op.x1; ix += 1) {
            grid[idx] = 0;
            idx += 1;
          }
        }
      }
      continue;
    }

    const modBase = modulateFestivalHex(op.hexColor, prosperityState, variantSeed);
    const baseTok = 0x01000000 | (modBase & 0xffffff);
    const altTok =
      op.altHex !== null
        ? (0x01000000 | (modulateFestivalHex(op.altHex, prosperityState, variantSeed) & 0xffffff))
        : baseTok;

    for (let iz = op.z0; iz < op.z1; iz += 1) {
      const zOff = iz * strideZ;
      for (let iy = op.y0; iy < op.y1; iy += 1) {
        let idx = zOff + iy * strideY + op.x0;
        for (let ix = op.x0; ix < op.x1; ix += 1) {
          grid[idx] = resolveFestivalSurfacePattern(op.pattern, ix, iy, iz, baseTok, altTok);
          idx += 1;
        }
      }
    }
  }

  for (let d = 0; d < dabs.length; d += 1) {
    const pt = dabs[d];
    const modHex = modulateFestivalHex(pt.hexColor, prosperityState, variantSeed);
    grid[pt.z * strideZ + pt.y * strideY + pt.x] = 0x01000000 | (modHex & 0xffffff);
  }

  const floatingVoxelsPruned = pruneFloatingFestivalGrid(grid, nx, ny, nz);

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
        Math.round((originY + pt[1] * voxelSize) * 10000) / 10000,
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
    materialKey: SHARED_FESTIVAL_MATERIAL_KEY,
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
      y: Math.round((originY + minVy * voxelSize) * 10000) / 10000,
      z: Math.round((originOffsetZ + minVz * voxelSize) * 10000) / 10000,
    },
    max: {
      x: Math.round((originOffsetX + maxVx * voxelSize) * 10000) / 10000,
      y: Math.round((originY + maxVy * voxelSize) * 10000) / 10000,
      z: Math.round((originOffsetZ + maxVz * voxelSize) * 10000) / 10000,
    },
  };

  return {
    primitiveCount: collector.primitiveCount,
    filledVoxelCount,
    floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: floatingVoxelsPruned === 0,
    totalVertices: vertexCount,
    totalQuads: quadCount,
    totalTriangles: quadCount * 2,
    distinctColors: exposedColorSet.size,
    drawCalls: vertexCount > 0 ? 1 : 0,
    voxelSizeMeters: voxelSize,
    originY,
    computedBounds,
    partTags: Array.from(partTagSet),
    geometry,
    buffers: [singleBuffer],
  };
}

/**
 * Lazily constructs a single-draw-call BuiltAssetHandle ({ assetId, buffers, object3D, dispose })
 * with buffers.length === 1 and deterministic ResourceScope lifecycle cleanup.
 */
export function buildFestivalVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildSingleBatchGreedyFestivalGeometry(collector, {
    voxelSizeMeters: collector.voxelSizeMeters,
    originY: collector.originY,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};
  const sharedMat = sharedMats[SHARED_FESTIVAL_MATERIAL_KEY] || {
    key: SHARED_FESTIVAL_MATERIAL_KEY,
    vertexColors: true,
    roughness: 0.54,
    metalness: 0.12,
  };

  const batchedMesh = {
    isObject3D: true,
    isMesh: true,
    type: 'GreedyMicroVoxelMesh',
    name: `${entryId}_mesh_0_${SHARED_FESTIVAL_MATERIAL_KEY}`,
    materialKey: SHARED_FESTIVAL_MATERIAL_KEY,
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
    type: 'GreedyMicroVoxelFestivalGroup',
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
      filledVoxelCount: meshData.filledVoxelCount,
      floatingVoxelsPruned: meshData.floatingVoxelsPruned,
      zeroFloatingVoxelsVerified: meshData.zeroFloatingVoxelsVerified,
      vertexCount: meshData.totalVertices,
      quadCount: meshData.totalQuads,
      triangleCount: meshData.totalTriangles,
      distinctColors: meshData.distinctColors,
      drawCalls: meshData.drawCalls,
      voxelSizeMeters: meshData.voxelSizeMeters,
      originY: meshData.originY,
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
