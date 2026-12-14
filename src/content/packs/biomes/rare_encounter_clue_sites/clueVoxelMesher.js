/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/clueVoxelMesher.js
 * Pure-ESM single-draw-call 3D micro-voxel volume builder, 6-connected BFS ground-anchor
 * connectivity verifier, terrain elevation/painter hooks, and 6-face 2D greedy quad mesher
 * for Wave 8 Round C9 Subagent 4 (`pack_c9_rare_encounter_clue_sites`, domain: 'biomes').
 *
 * Enforces:
 * - Feet / bottom-center pivot (0, 0, 0) with grounded anti-float plinth bounds.min.y === 0.
 * - 6-connected BFS from ground slice iy === 0 guaranteeing 0 floating voxels.
 * - Single vertex-colored shared material batch (declaredDrawCalls: 1, buffers.length === 1).
 * - High-contrast diegetic visual hooks exposing >= 12 distinct RGB colors on every site.
 * - 100% stepped micro-voxel boxes and greedy-merged quads (usesSmoothPrimitives: false).
 * - Lazy construction inside buildVisual(ctx) with zero-leak ResourceScope dispose().
 */

export const CLUE_PROP_VOXEL_M = 0.08;
export const CLUE_WONDER_VOXEL_M = 0.12;

export const SHARED_CLUE_MATERIAL_KEY = 'voxel_biomes_rare_clue_shared';

export const CLUE_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_CLUE_MATERIAL_KEY,
]);

export const CLUE_PALETTE = Object.freeze({
  // Terrain plinths: turf, moss, mud, sand, gravel & snow
  turfDeep: 0x355828,
  turfMid: 0x4d7a36,
  mossBright: 0x6ea343,
  lichenPale: 0xa2ba7d,
  soilDark: 0x3f2d20,
  mudRut: 0x5c4330,
  sandOchre: 0xc99c5b,
  sandScorched: 0x7d5832,
  gravelDry: 0x9b9284,
  pebbleWet: 0x676d73,

  // Bedrock, monoliths, marble & ruins
  basaltBlack: 0x22252c,
  basaltDark: 0x353a45,
  slateGrey: 0x505866,
  graniteMid: 0x7a766e,
  limestoneLight: 0xcfc7b6,
  marbleWhite: 0xedeae2,
  ochreCliff: 0x9e5e38,
  charredStone: 0x1b1918,

  // Woods, deadwood, ropes, parchment & fabrics
  oakDark: 0x3d2718,
  oakWarm: 0x6e472b,
  cedarWeathered: 0x876a4d,
  deadwoodBleached: 0xbdb3a2,
  charredBark: 0x241d1a,
  bambooAged: 0xb89c58,
  hempCord: 0xd4b982,
  parchmentPage: 0xf2e7cb,
  leatherSaddle: 0x7a3e20,
  bannerNavy: 0x21488a,
  cordCrimson: 0xc9242b,
  tasselScarlet: 0xeb4538,
  canvasTorn: 0xd9ceb8,

  // Metals, chains, gears, locks & blades
  ironRusted: 0x5c3828,
  ironForged: 0x2c3038,
  steelClean: 0x7d8896,
  silverBright: 0xdbe5f0,
  brassTarnished: 0x9e7932,
  brassGilded: 0xd9a838,
  goldLeaf: 0xf7cc4f,
  copperWarm: 0xb8582e,
  bronzeVerdigris: 0x4b8f7a,
  celadonBlade: 0x9fd4c7,

  // Diegetic anomaly visual hooks: rifts, frost, fulgurite, fumes, fungi, bones & potions
  riftCyan: 0x3bf0ff,
  riftAzure: 0x249fde,
  frostIce: 0xc8f2ff,
  frostDeep: 0x6ec2e8,
  fulguriteEmerald: 0x38c97a,
  fulguriteGlass: 0x8df0b6,
  fumeViolet: 0x8a42cc,
  fumePlum: 0xc47af0,
  sulfurYellow: 0xf2d935,
  emberRed: 0xd13317,
  emberOrange: 0xf7791e,
  lanternAmber: 0xffbf42,
  lanternCore: 0xfff3a1,
  jadeFlame: 0x4df59b,
  fungusBlue: 0x286be0,
  fungusGlow: 0x5cc8ff,
  boneBleached: 0xf0eadc,
  boneAged: 0xc9bfa9,
  serpentScalePale: 0xd9f2ec,
  serpentScaleIrid: 0x88d4c8,
  amberHoney: 0xe68a1e,
  amethystCrystal: 0x6f3ab5,
  saltCrust: 0xf5f7fa,
  waterShoal: 0x387fa8,
  potionEmerald: 0x27d96b,
  waxSealRed: 0xa61c24,
  indigoChart: 0x27356e,
  pearGolden: 0xf5b82e,
  flowerWhite: 0xfaf8f5,
  vineGreen: 0x3d7330,
});

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.86,
  weathered: 0.94,
  flourishing: 1.0,
  prosperous: 1.04,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function modulateClueHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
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
 * Accumulates stepped micro-voxel boxes and anomaly visual-hook dabs on an integer
 * grid [0..nx) x [0..ny) x [0..nz) anchored at y = 0.
 */
export function createClueVoxelCollector(nx = 24, ny = 24, nz = 24, options = {}) {
  const voxelSizeMeters =
    Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : CLUE_PROP_VOXEL_M;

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
    partTag = 'plinth',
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
    partTag = 'terrain_base',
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

  function dab(ix, iy, iz, hexColor, partTag = 'visual_hook') {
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

  function dabList(points, partTag = 'visual_hook') {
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
 * 6-connected BFS seeded from ground slice iy === 0.
 * Prunes any disconnected floating voxels and returns the pruned count.
 */
export function pruneFloatingClueGrid(grid, nx, ny, nz) {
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

function resolveCluePattern(pattern, ix, iy, iz, baseTok, altTok) {
  if (!pattern || altTok === baseTok) return baseTok;
  if (pattern === 'strata_band') {
    return ((iy % 3) === 0) ? altTok : baseTok;
  }
  if (pattern === 'turf_mottle') {
    return ((((ix >> 1) + (iz >> 1)) & 1) === 1) ? altTok : baseTok;
  }
  if (pattern === 'rift_vein') {
    return (((ix + iy + iz) % 3) === 0) ? altTok : baseTok;
  }
  if (pattern === 'claw_gash') {
    return (((ix + iy) % 2 === 0) && (iz % 2 === 0)) ? altTok : baseTok;
  }
  if (pattern === 'plank_grain') {
    return ((iz & 1) === 1 && ((ix >> 2) & 1) === 0) ? altTok : baseTok;
  }
  if (pattern === 'ember_pulse') {
    return (((ix * 3 + iy + iz * 5) % 3) === 0) ? altTok : baseTok;
  }
  return baseTok;
}

export function rasterizeClueCollectorToGrid(collector, options = {}) {
  const { nx, ny, nz, boxes, dabs } = collector;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);

  const totalCells = nx * ny * nz;
  const grid = new Int32Array(totalCells);
  const strideY = nx;
  const strideZ = nx * ny;

  for (let b = 0; b < boxes.length; b += 1) {
    const box = boxes[b];
    const modBase = modulateClueHex(box.hexColor, prosperityState, variantSeed);
    const baseTok = 0x01000000 | (modBase & 0xffffff);
    const altTok =
      box.altHex !== null
        ? (0x01000000 | (modulateClueHex(box.altHex, prosperityState, variantSeed) & 0xffffff))
        : baseTok;

    for (let iz = box.z0; iz < box.z1; iz += 1) {
      const zOff = iz * strideZ;
      for (let iy = box.y0; iy < box.y1; iy += 1) {
        let idx = zOff + iy * strideY + box.x0;
        for (let ix = box.x0; ix < box.x1; ix += 1) {
          grid[idx] = resolveCluePattern(box.pattern, ix, iy, iz, baseTok, altTok);
          idx += 1;
        }
      }
    }
  }

  for (let d = 0; d < dabs.length; d += 1) {
    const pt = dabs[d];
    const modHex = modulateClueHex(pt.hexColor, prosperityState, variantSeed);
    grid[pt.z * strideZ + pt.y * strideY + pt.x] = 0x01000000 | (modHex & 0xffffff);
  }

  const floatingVoxelsPruned = pruneFloatingClueGrid(grid, nx, ny, nz);
  return { grid, floatingVoxelsPruned };
}

/**
 * Deterministic terrain micro-relief modulation for BiomeAndLandformBase clue sites.
 */
export function sampleClueElevationDelta(wx, wz, seedBias = 0) {
  const x = Number(wx) || 0;
  const z = Number(wz) || 0;
  const r2 = x * x + z * z;
  const mound = Math.exp(-r2 / 36) * 0.65;
  const ripple = Math.sin(x * 0.45 + seedBias) * Math.cos(z * 0.45 - seedBias) * 0.12;
  return Math.round((mound + ripple) * 1000) / 1000;
}

/**
 * Stamps a BiomeAndLandformBase clue site volume into an external voxel painter callback.
 */
export function stampClueSiteOntoPainter(recipeFn, painter, wx = 0, wy = 0, wz = 0, variantSeed = 0) {
  if (!painter) return 0;
  const setFn =
    typeof painter.setVoxel === 'function'
      ? (x, y, z, hex) => painter.setVoxel(x, y, z, hex)
      : typeof painter.set === 'function'
        ? (x, y, z, hex) => painter.set(x, y, z, hex)
        : typeof painter === 'function'
          ? painter
          : null;
  if (!setFn) return 0;

  const collector = recipeFn({ variantSeed });
  const { grid } = rasterizeClueCollectorToGrid(collector, { variantSeed });
  const { nx, ny, nz } = collector;
  const strideY = nx;
  const strideZ = nx * ny;
  const halfX = (nx >> 1);
  const halfZ = (nz >> 1);
  let stamped = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let iy = 0; iy < ny; iy += 1) {
      const yOff = zOff + iy * strideY;
      for (let ix = 0; ix < nx; ix += 1) {
        const tok = grid[yOff + ix];
        if (tok !== 0) {
          setFn(wx + ix - halfX, wy + iy, wz + iz - halfZ, tok & 0xffffff);
          stamped += 1;
        }
      }
    }
  }
  return stamped;
}

/**
 * Emits a single-draw-call greedy-merged quad geometry buffer from a clue collector.
 */
export function buildSingleBatchGreedyClueGeometry(collector, options = {}) {
  const { nx, ny, nz, boxes, partTagSet } = collector;
  const voxelSize =
    Number(options.voxelSizeMeters) > 0
      ? Number(options.voxelSizeMeters)
      : collector.voxelSizeMeters;

  const { grid, floatingVoxelsPruned } = rasterizeClueCollectorToGrid(collector, options);
  const strideY = nx;
  const strideZ = nx * ny;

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
    materialKey: SHARED_CLUE_MATERIAL_KEY,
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
 * with deterministic ResourceScope lifecycle cleanup.
 */
export function buildClueVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildSingleBatchGreedyClueGeometry(collector, {
    voxelSizeMeters: collector.voxelSizeMeters,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};
  const sharedMat = sharedMats[SHARED_CLUE_MATERIAL_KEY] || {
    key: SHARED_CLUE_MATERIAL_KEY,
    vertexColors: true,
    roughness: 0.62,
    metalness: 0.15,
  };

  const batchedMesh = {
    isObject3D: true,
    isMesh: true,
    type: 'GreedyMicroVoxelMesh',
    name: `${entryId}_mesh_0_${SHARED_CLUE_MATERIAL_KEY}`,
    materialKey: SHARED_CLUE_MATERIAL_KEY,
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
    type: 'GreedyMicroVoxelClueSiteGroup',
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
    distinctColors: meshData.distinctColors,
    vertexCount: meshData.totalVertices,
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
