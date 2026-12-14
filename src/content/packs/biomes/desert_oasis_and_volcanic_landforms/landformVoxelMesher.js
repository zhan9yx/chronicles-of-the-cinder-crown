/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/landformVoxelMesher.js
 * Pure-ESM single-draw-call 3D micro-voxel volume builder, 6-connected BFS ground
 * connectivity verifier, BiomeAndLandformBase terrain/painter hooks, and 6-face 2D
 * greedy quad mesher for Wave 8 Round C10 Subagent 4
 * (`pack_c10_desert_oasis_and_volcanic_landforms`, domain: 'biomes').
 *
 * Enforces:
 * - Feet / bottom-center pivot (0, 0, 0) with grounded bounds.min.y === 0.
 * - 6-connected BFS from ground slice iy === 0 guaranteeing 0 floating voxels.
 * - Single vertex-colored shared material batch (declaredDrawCalls: 1, buffers.length === 1).
 * - Rich stratified geological, oasis, and volcanic color palettes (distinctColors >= 12).
 * - 100% stepped micro-voxel boxes and greedy-merged quads (usesSmoothPrimitives: false).
 * - Lazy construction inside buildVisual(ctx) with zero-leak ResourceScope dispose().
 */

export const DSV_FLORA_VOXEL_M = 0.08;
export const DSV_PROP_VOXEL_M = 0.08;
export const DSV_WONDER_VOXEL_M = 0.14;

export const SHARED_DSV_MATERIAL_KEY = 'voxel_biomes_desert_volcanic_shared';

export const DSV_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_DSV_MATERIAL_KEY,
]);

export const LANDFORM_PALETTE = Object.freeze({
  // Desert dunes, oasis water & lush arid flora
  duneGold: 0xdfb165,
  duneRippleLight: 0xf0ca86,
  duneShadow: 0xb88642,
  wetSand: 0x8f6b3e,
  loamOasis: 0x4f3b26,
  oasisTurquoise: 0x2cb5b8,
  oasisDeepTeal: 0x1a7885,
  waterFoam: 0xd9f7f5,
  palmTrunk: 0x785233,
  palmBarkDark: 0x4f331d,
  frondDeep: 0x2d6b32,
  frondBright: 0x529e3f,
  frondLime: 0x84c44b,
  dateAmber: 0xd97b1e,
  dateCrimson: 0x9e2b25,
  cactusEmerald: 0x2f8548,
  cactusRibDark: 0x1d5930,
  cactusBloom: 0xf55b7a,
  tamariskRose: 0xd96285,
  tamariskLilac: 0xf09bb5,
  poplarGold: 0xf2b629,
  poplarBronze: 0xc47b1d,
  reedOlive: 0x678c3b,
  reedPlume: 0xe6d7b8,
  gypsumRose: 0xd9a17c,
  gypsumPetal: 0xf0ccb0,
  terracottaCanal: 0xb55737,
  clayMortar: 0xd49b72,
  boneSunbleached: 0xf2ede0,
  boneShadow: 0xc7beab,

  // Redrock canyon sedimentary strata & yardang formations
  redrockRust: 0xa63f24,
  redrockVermilion: 0xcc5630,
  redrockCrimson: 0x7d2918,
  sandstoneOchre: 0xd98a3c,
  sandstoneBuff: 0xe8b46b,
  sandstoneCream: 0xf2d9a6,
  shalePurple: 0x63434d,
  ironbandDark: 0x4a2419,
  canyonShadow: 0x3b221c,
  calicheWhite: 0xebe3d3,
  gravelTan: 0xb59c7b,
  pebbleGrey: 0x7c766d,
  thornWhite: 0xe3dfd5,
  brambleDry: 0x6e5338,
  desertLichen: 0x9cb368,

  // Volcanic scoria, hexagonal basalt, sulfur fumaroles & obsidian
  basaltColumnDark: 0x242830,
  basaltColumnMid: 0x393f4a,
  basaltRimLight: 0x555e6e,
  scoriaBlack: 0x19181a,
  ashGrey: 0x626369,
  ashPale: 0x909299,
  pumiceTan: 0xa89f91,
  pumicePore: 0x756d62,
  obsidianJet: 0x12131c,
  obsidianGlint: 0x3a476e,
  obsidianViolet: 0x5d3b82,
  obsidianCyanEdge: 0x6cd4e8,
  sulfurBright: 0xf5df2e,
  sulfurLemon: 0xfcf288,
  sulfurCrust: 0xb8a425,
  magmaCore: 0xfff078,
  magmaOrange: 0xf76b19,
  emberCrimson: 0xba2214,
  hematiteRed: 0x8c2722,
  hematiteMetallic: 0x6e7582,
  mudBoilingDark: 0x45403c,
  mudBubbleGrey: 0x7d756d,
  fireMossOrange: 0xe35d1e,
  fireMossGold: 0xf2a429,
  fireMossOlive: 0x5b732c,
});

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.88,
  weathered: 0.95,
  flourishing: 1.0,
  prosperous: 1.03,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function modulateLandformHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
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
 * Accumulates stepped micro-voxel boxes, stepped pseudo-hexagonal columns, and surface
 * mineral/flora dabs on an integer grid [0..nx) x [0..ny) x [0..nz) anchored at y = 0.
 */
export function createLandformVoxelCollector(nx = 24, ny = 24, nz = 24, options = {}) {
  const voxelSizeMeters =
    Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : DSV_WONDER_VOXEL_M;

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
    partTag = 'strata_base',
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
    partTag = 'stepped_terrace',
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

  function addSteppedHexPrism(
    cx,
    cz,
    y0,
    y1,
    radius,
    hexColor,
    capHex = null,
    partTag = 'hex_prism'
  ) {
    const r = Math.max(2, Math.round(radius));
    const inner = Math.max(1, r - 1);
    addBox(cx - inner, y0, cz - r, cx + inner, y1, cz + r, hexColor, partTag);
    addBox(cx - r, y0, cz - inner, cx + r, y1, cz + inner, hexColor, partTag);
    if (capHex !== null && y1 > y0 + 1) {
      addBox(cx - inner, y1 - 1, cz - inner, cx + inner, y1, cz + inner, capHex, `${partTag}_cap`);
    }
  }

  function dab(ix, iy, iz, hexColor, partTag = 'mineral_accent') {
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

  function dabList(points, partTag = 'mineral_accent') {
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
    addSteppedHexPrism,
    dab,
    dabList,
  };
}

/**
 * 6-connected BFS seeded from ground slice iy === 0.
 * Prunes any unsupported floating voxels and returns the count of pruned cells.
 */
export function pruneFloatingLandformGrid(grid, nx, ny, nz) {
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

function resolveLandformPattern(pattern, ix, iy, iz, baseTok, altTok) {
  if (!pattern || altTok === baseTok) return baseTok;
  if (pattern === 'sediment_layer') {
    return ((iy % 2) === 0) ? altTok : baseTok;
  }
  if (pattern === 'sand_ripple') {
    return (((ix + (iz >> 1)) % 3) === 0) ? altTok : baseTok;
  }
  if (pattern === 'tafoni_pits') {
    return (((ix * 3 + iy * 2 + iz) % 4) === 0) ? altTok : baseTok;
  }
  if (pattern === 'ropy_lava') {
    return ((((ix >> 1) + iz) % 3) === 0) ? altTok : baseTok;
  }
  if (pattern === 'obsidian_facet') {
    return (((ix + iy + iz) % 3) === 0) ? altTok : baseTok;
  }
  if (pattern === 'foliage_dapple') {
    return ((((ix >> 1) + iy + (iz >> 1)) & 1) === 1) ? altTok : baseTok;
  }
  if (pattern === 'ember_crack') {
    return (((ix * 5 + iy + iz * 3) % 4) === 0) ? altTok : baseTok;
  }
  return baseTok;
}

export function rasterizeLandformToGrid(collector, options = {}) {
  const { nx, ny, nz, boxes, dabs } = collector;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);

  const totalCells = nx * ny * nz;
  const grid = new Int32Array(totalCells);
  const strideY = nx;
  const strideZ = nx * ny;

  for (let b = 0; b < boxes.length; b += 1) {
    const box = boxes[b];
    const modBase = modulateLandformHex(box.hexColor, prosperityState, variantSeed);
    const baseTok = 0x01000000 | (modBase & 0xffffff);
    const altTok =
      box.altHex !== null
        ? (0x01000000 | (modulateLandformHex(box.altHex, prosperityState, variantSeed) & 0xffffff))
        : baseTok;

    for (let iz = box.z0; iz < box.z1; iz += 1) {
      const zOff = iz * strideZ;
      for (let iy = box.y0; iy < box.y1; iy += 1) {
        let idx = zOff + iy * strideY + box.x0;
        for (let ix = box.x0; ix < box.x1; ix += 1) {
          grid[idx] = resolveLandformPattern(box.pattern, ix, iy, iz, baseTok, altTok);
          idx += 1;
        }
      }
    }
  }

  for (let d = 0; d < dabs.length; d += 1) {
    const pt = dabs[d];
    const modHex = modulateLandformHex(pt.hexColor, prosperityState, variantSeed);
    grid[pt.z * strideZ + pt.y * strideY + pt.x] = 0x01000000 | (modHex & 0xffffff);
  }

  const floatingVoxelsPruned = pruneFloatingLandformGrid(grid, nx, ny, nz);
  return { grid, floatingVoxelsPruned };
}

/**
 * Deterministic desert-dune / canyon-mesa / volcanic-ridge elevation delta for BiomeAndLandformBase.
 */
export function sampleLandformElevationDelta(wx, wz, familyId = 'desert_oasis', seedBias = 0) {
  const x = Number(wx) || 0;
  const z = Number(wz) || 0;
  if (familyId === 'redrock_canyon_yardang') {
    const raw = Math.exp(-(x * x + z * z) / 48) * 2.4;
    return Math.round(Math.floor(raw * 3) / 3 * 1000) / 1000;
  }
  if (familyId === 'volcanic_scoria_basalt') {
    const domePeak = Math.exp(-(x * x + z * z) / 40) * 1.9;
    const ridge = Math.abs(Math.sin(x * 0.35 + seedBias)) * 0.25;
    return Math.round((domePeak + ridge) * 1000) / 1000;
  }
  const duneWave = Math.sin(x * 0.28 + seedBias) * 0.55 + Math.cos(z * 0.22 - seedBias) * 0.35;
  return Math.round(duneWave * 1000) / 1000;
}

/**
 * Stamps a BiomeAndLandformBase micro-voxel landform cluster into an external voxel painter.
 */
export function stampLandformOntoPainter(recipeFn, painter, wx = 0, wy = 0, wz = 0, variantSeed = 0) {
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
  const { grid } = rasterizeLandformToGrid(collector, { variantSeed });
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
 * Emits a single-draw-call greedy-merged quad geometry buffer from a landform collector.
 */
export function buildSingleBatchGreedyLandformGeometry(collector, options = {}) {
  const { nx, ny, nz, boxes, partTagSet } = collector;
  const voxelSize =
    Number(options.voxelSizeMeters) > 0
      ? Number(options.voxelSizeMeters)
      : collector.voxelSizeMeters;

  const { grid, floatingVoxelsPruned } = rasterizeLandformToGrid(collector, options);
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
    materialKey: SHARED_DSV_MATERIAL_KEY,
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
export function buildLandformVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildSingleBatchGreedyLandformGeometry(collector, {
    voxelSizeMeters: collector.voxelSizeMeters,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};
  const sharedMat = sharedMats[SHARED_DSV_MATERIAL_KEY] || {
    key: SHARED_DSV_MATERIAL_KEY,
    vertexColors: true,
    roughness: 0.68,
    metalness: 0.12,
  };

  const batchedMesh = {
    isObject3D: true,
    isMesh: true,
    type: 'GreedyMicroVoxelMesh',
    name: `${entryId}_mesh_0_${SHARED_DSV_MATERIAL_KEY}`,
    materialKey: SHARED_DSV_MATERIAL_KEY,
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
    type: 'GreedyMicroVoxelLandformGroup',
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
