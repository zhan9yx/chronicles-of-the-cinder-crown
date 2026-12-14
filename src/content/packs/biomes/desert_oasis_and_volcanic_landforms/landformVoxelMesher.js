/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/landformVoxelMesher.js
 * V2 sculpted single-draw-call 3D voxel landform builder powered by VoxelCraftKernel
 * (26-neighbor 4-corner Baked Vertex AO + directional & height shading + AO-aware greedy meshing)
 * for `pack_c10_desert_oasis_and_volcanic_landforms` (`domain: 'biomes'`).
 *
 * Enforces:
 * - Feet / bottom-center pivot (0, 0, 0) with grounded bounds.min.y === 0.
 * - 6-connected BFS from ground slice iy === 0 guaranteeing 0 floating voxels.
 * - Single vertex-colored shared material batch (declaredDrawCalls: 1, buffers.length === 1).
 * - Rich stratified geological, oasis, and volcanic palettes (distinctColors >= 12).
 * - Outward right-handed triangle normal winding on all faces.
 * - Lazy construction inside buildVisual(ctx) with zero-leak ResourceScope dispose().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const DSV_FLORA_VOXEL_M = 0.042;
export const DSV_PROP_VOXEL_M = 0.034;
export const DSV_WONDER_VOXEL_M = 0.052;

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

function resolveCleanStrataColor(pattern, ix, iy, iz, baseHex, altHex) {
  if (!pattern || altHex === null || altHex === undefined || altHex === baseHex) {
    return baseHex;
  }
  if (pattern === 'sediment_layer') {
    return (Math.floor(iy / 2) % 2 === 0) ? altHex : baseHex;
  }
  if (pattern === 'sand_ripple') {
    return (Math.floor((ix + iz) / 4) % 2 === 0) ? altHex : baseHex;
  }
  if (pattern === 'ropy_lava') {
    return (Math.floor((ix + iz) / 4) % 2 === 0) ? altHex : baseHex;
  }
  if (pattern === 'tafoni_pits') {
    return (Math.floor(iy / 3) % 2 === 0) ? altHex : baseHex;
  }
  if (pattern === 'obsidian_facet') {
    return (Math.floor((ix + iy) / 4) % 2 === 0) ? altHex : baseHex;
  }
  if (pattern === 'foliage_dapple') {
    return (Math.floor((iy + ix) / 3) % 2 === 0) ? altHex : baseHex;
  }
  if (pattern === 'ember_crack') {
    return (Math.floor((ix + iz) / 5) % 3 === 0) ? altHex : baseHex;
  }
  return baseHex;
}

function countDistinctRgbInFloatColors(colorFloatArray) {
  const seen = new Set();
  for (let i = 0; i + 2 < colorFloatArray.length; i += 3) {
    const r = Math.round(colorFloatArray[i] * 255);
    const g = Math.round(colorFloatArray[i + 1] * 255);
    const b = Math.round(colorFloatArray[i + 2] * 255);
    seen.add((r << 16) | (g << 8) | b);
  }
  return seen.size;
}

function enforceOutwardRightHandedWinding(pos, nrm, idx) {
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const a = idx[t];
    const b = idx[t + 1];
    const c = idx[t + 2];
    const i0 = a * 3;
    const i1 = b * 3;
    const i2 = c * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
    if (dot < 0) {
      idx[t + 1] = c;
      idx[t + 2] = b;
    }
  }
}

/**
 * 6-connected BFS seeded strictly from ground slice iy === 0 on a VoxelCraftGrid.
 * Prunes any unsupported floating voxels and returns the count of pruned cells.
 */
export function pruneFloatingCraftGridFromGround(craftGrid) {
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
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const iy = (curr / strideY) | 0;
    const rem = curr - iy * strideY;
    const iz = (rem / strideZ) | 0;
    const ix = rem - iz * strideZ;

    if (ix > 0) {
      const n = curr - 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (ix + 1 < dimX) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz + 1 < dimZ) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy + 1 < dimY) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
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
 * V2 Sculpted Landform Collector wrapping VoxelCraftGrid with category-calibrated
 * resolution scaling so flora (<=2400v), prop (<=3200v), and biome_wonder (<=8500v)
 * achieve crisp organic V2 silhouettes with zero vertex bloat.
 */
export function createLandformVoxelCollector(rawNx = 36, rawNy = 36, rawNz = 36, options = {}) {
  const voxelSizeMeters =
    Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : DSV_WONDER_VOXEL_M;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);

  const defaultScale =
    voxelSizeMeters <= DSV_PROP_VOXEL_M + 0.002
      ? 0.48
      : voxelSizeMeters <= DSV_FLORA_VOXEL_M + 0.002
        ? 0.43
        : 0.66;
  const scale = Number(options.gridScale) > 0 ? Number(options.gridScale) : defaultScale;

  const nx = Math.max(14, Math.ceil(rawNx * scale) + 2);
  const ny = Math.max(14, Math.ceil(rawNy * scale) + 2);
  const nz = Math.max(14, Math.ceil(rawNz * scale) + 2);

  const sx = (v) => v * scale;
  const sr = (v) => Math.max(0.75, v * scale);

  const craftGrid = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters,
    materialKeys: [SHARED_DSV_MATERIAL_KEY],
  });

  const partTagSet = new Set();
  let primitiveCount = 0;

  function modColor(hex) {
    return modulateLandformHex(hex, prosperityState, variantSeed);
  }

  function recordPart(partTag) {
    primitiveCount += 1;
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function hasSolidNeighbor6(ix, iy, iz) {
    return (
      craftGrid.isSolid(ix - 1, iy, iz) ||
      craftGrid.isSolid(ix + 1, iy, iz) ||
      craftGrid.isSolid(ix, iy - 1, iz) ||
      craftGrid.isSolid(ix, iy + 1, iz) ||
      craftGrid.isSolid(ix, iy, iz - 1) ||
      craftGrid.isSolid(ix, iy, iz + 1)
    );
  }

  function clearBox(x0, y0, z0, x1, y1, z1) {
    const ix0 = Math.max(0, Math.min(nx, Math.floor(sx(x0))));
    const iy0 = Math.max(0, Math.min(ny, Math.floor(sx(y0))));
    const iz0 = Math.max(0, Math.min(nz, Math.floor(sx(z0))));
    const ix1 = Math.max(ix0, Math.min(nx, Math.ceil(sx(x1))));
    const iy1 = Math.max(iy0, Math.min(ny, Math.ceil(sx(y1))));
    const iz1 = Math.max(iz0, Math.min(nz, Math.ceil(sx(z1))));
    for (let iy = iy0; iy < iy1; iy += 1) {
      for (let iz = iz0; iz < iz1; iz += 1) {
        for (let ix = ix0; ix < ix1; ix += 1) {
          craftGrid.clear(ix, iy, iz);
        }
      }
    }
  }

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
    const ix0 = Math.max(0, Math.min(nx, Math.round(sx(x0))));
    const iy0 = Math.max(0, Math.min(ny, Math.round(sx(y0))));
    const iz0 = Math.max(0, Math.min(nz, Math.round(sx(z0))));
    const ix1 = Math.max(ix0 + 1, Math.min(nx, Math.round(sx(x1))));
    const iy1 = Math.max(iy0 + 1, Math.min(ny, Math.round(sx(y1))));
    const iz1 = Math.max(iz0 + 1, Math.min(nz, Math.round(sx(z1))));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    const cBase = modColor(hexColor);
    const cAlt = altHex !== null && altHex !== undefined ? modColor(altHex) : null;
    for (let iy = iy0; iy < iy1; iy += 1) {
      for (let iz = iz0; iz < iz1; iz += 1) {
        for (let ix = ix0; ix < ix1; ix += 1) {
          const col = resolveCleanStrataColor(pattern, ix, iy, iz, cBase, cAlt);
          craftGrid.set(ix, iy, iz, col, SHARED_DSV_MATERIAL_KEY);
        }
      }
    }
    recordPart(partTag);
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
    const iy0 = Math.max(0, Math.min(ny, Math.round(sx(y0))));
    const iy1 = Math.max(iy0 + 1, Math.min(ny, Math.round(sx(y1))));
    const scx = sx(cx);
    const scz = sx(cz);
    const radX = Math.max(1.5, sr(rx));
    const radZ = Math.max(1.5, sr(rz));
    if (iy1 <= iy0) return;

    const cBase = modColor(hexColor);
    const cAlt = altHex !== null && altHex !== undefined ? modColor(altHex) : null;
    const minX = Math.max(0, Math.floor(scx - radX));
    const maxX = Math.min(nx - 1, Math.ceil(scx + radX));
    const minZ = Math.max(0, Math.floor(scz - radZ));
    const maxZ = Math.min(nz - 1, Math.ceil(scz + radZ));

    for (let iy = iy0; iy < iy1; iy += 1) {
      for (let iz = minZ; iz <= maxZ; iz += 1) {
        const adz = Math.abs(iz - scz) / radZ;
        for (let ix = minX; ix <= maxX; ix += 1) {
          const adx = Math.abs(ix - scx) / radX;
          if (adx <= 1.0 && adz <= 1.0 && adx + adz <= 1.44) {
            const col = resolveCleanStrataColor(pattern, ix, iy, iz, cBase, cAlt);
            craftGrid.set(ix, iy, iz, col, SHARED_DSV_MATERIAL_KEY);
          }
        }
      }
    }
    recordPart(partTag);
  }

  function addBasinPool(
    y0,
    yRim,
    yWater,
    cx,
    cz,
    rx,
    rz,
    rimThick,
    rimHex,
    rimAltHex,
    deepHex,
    shallowHex,
    partTag = 'oasis_basin'
  ) {
    const iy0 = Math.max(0, Math.round(sx(y0)));
    const iyRim = Math.min(ny, Math.max(iy0 + 2, Math.round(sx(yRim))));
    const iyWat = Math.min(iyRim, Math.max(iy0 + 1, Math.round(sx(yWater))));
    const scx = sx(cx);
    const scz = sx(cz);
    const radX = Math.max(2.5, sr(rx));
    const radZ = Math.max(2.5, sr(rz));
    const sRim = Math.max(1.2, sr(rimThick));
    const inRX = Math.max(1.2, radX - sRim);
    const inRZ = Math.max(1.2, radZ - sRim);

    const cRim = modColor(rimHex);
    const cRimAlt = rimAltHex ? modColor(rimAltHex) : cRim;
    const cDeep = modColor(deepHex);
    const cShallow = modColor(shallowHex);

    const minX = Math.max(0, Math.floor(scx - radX));
    const maxX = Math.min(nx - 1, Math.ceil(scx + radX));
    const minZ = Math.max(0, Math.floor(scz - radZ));
    const maxZ = Math.min(nz - 1, Math.ceil(scz + radZ));

    for (let iy = iy0; iy < iyRim; iy += 1) {
      const isTopWater = iy === iyWat - 1;
      const rimBand = (Math.floor(iy / 2) % 2 === 0) ? cRim : cRimAlt;
      for (let iz = minZ; iz <= maxZ; iz += 1) {
        const outZ = Math.abs(iz - scz) / radZ;
        const inZ = Math.abs(iz - scz) / inRZ;
        for (let ix = minX; ix <= maxX; ix += 1) {
          const outX = Math.abs(ix - scx) / radX;
          if (outX > 1.0 || outZ > 1.0 || outX + outZ > 1.44) continue;
          const inX = Math.abs(ix - scx) / inRX;
          const isInside = inX <= 1.0 && inZ <= 1.0 && inX + inZ <= 1.42;
          if (iy === iy0 || !isInside) {
            craftGrid.set(ix, iy, iz, rimBand, SHARED_DSV_MATERIAL_KEY);
          } else if (iy < iyWat) {
            const waterCol = (isTopWater && (inX > 0.65 || inZ > 0.65)) ? cShallow : cDeep;
            craftGrid.set(ix, iy, iz, waterCol, SHARED_DSV_MATERIAL_KEY);
          } else {
            craftGrid.clear(ix, iy, iz);
          }
        }
      }
    }
    recordPart(partTag);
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
    const iy0 = Math.max(0, Math.min(ny, Math.round(sx(y0))));
    const iy1 = Math.max(iy0 + 1, Math.min(ny, Math.round(sx(y1))));
    const scx = sx(cx);
    const scz = sx(cz);
    const r = Math.max(1.4, sr(radius));
    if (iy1 <= iy0) return;

    const cBody = modColor(hexColor);
    const cCap = capHex !== null && capHex !== undefined ? modColor(capHex) : shadeColorHex(cBody, 1.16);
    const minX = Math.max(0, Math.floor(scx - r - 1));
    const maxX = Math.min(nx - 1, Math.ceil(scx + r + 1));
    const minZ = Math.max(0, Math.floor(scz - r - 1));
    const maxZ = Math.min(nz - 1, Math.ceil(scz + r + 1));

    for (let iz = minZ; iz <= maxZ; iz += 1) {
      const adz = Math.abs(iz - scz);
      for (let ix = minX; ix <= maxX; ix += 1) {
        const adx = Math.abs(ix - scx);
        const hexMetric = Math.max(adx, adx * 0.5 + adz * 0.866);
        if (hexMetric > r + 0.12) continue;
        for (let iy = iy0; iy < iy1; iy += 1) {
          const col = iy >= iy1 - 1 ? cCap : cBody;
          craftGrid.set(ix, iy, iz, col, SHARED_DSV_MATERIAL_KEY);
        }
      }
    }
    recordPart(partTag);
  }

  function addTaperedSpine(points, hexStart, hexEnd = hexStart, partTag = 'tapered_spine') {
    const cStart = modColor(hexStart);
    const cEnd = modColor(hexEnd);
    const cMid = lerpColorHex(cStart, cEnd, 0.5);
    const scaledPoints = points.map((pt) => ({
      x: sx(pt.x),
      y: sx(pt.y),
      z: sx(pt.z),
      r: sr(pt.r ?? 1.5),
    }));
    craftGrid.sculptTaperedSpine(scaledPoints, {
      color: cStart,
      stepsPerSeg: 12,
      colorFn: (_x, _y, _z, globalT) => (globalT < 0.34 ? cStart : globalT < 0.72 ? cMid : cEnd),
      matKey: SHARED_DSV_MATERIAL_KEY,
    });
    recordPart(partTag);
  }

  function addThinMembrane(origin, tip, halfWidthFn, hexBase, hexTip = hexBase, droop = 0, partTag = 'thin_membrane') {
    const cBase = modColor(hexBase);
    const cTip = modColor(hexTip);
    const sOrig = { x: sx(origin.x), y: sx(origin.y), z: sx(origin.z) };
    const sTipRaw = { x: sx(tip.x), y: sx(tip.y), z: sx(tip.z) };
    const sDroop = droop * scale;
    const rawHw = typeof halfWidthFn === 'function' ? Math.max(1.1, Number(halfWidthFn(0.5)) || 2.0) : 2.0;
    const hw = Math.max(1.0, rawHw * scale);

    const dx = sTipRaw.x - sOrig.x;
    const dz = sTipRaw.z - sOrig.z;
    const horizLen = Math.hypot(dx, dz);
    const px = horizLen > 0.01 ? (-dz / horizLen) * hw : hw;
    const pz = horizLen > 0.01 ? (dx / horizLen) * hw : 0;

    const midY = (sOrig.y + sTipRaw.y) * 0.5 + (sDroop > 0 ? sDroop * 0.5 : -sDroop * 0.35);
    const tipActual = { x: sTipRaw.x, y: sTipRaw.y - Math.max(0, sDroop), z: sTipRaw.z };
    const wingA = { x: sOrig.x + dx * 0.52 + px, y: midY, z: sOrig.z + dz * 0.52 + pz };
    const wingB = { x: sOrig.x + dx * 0.52 - px, y: midY, z: sOrig.z + dz * 0.52 - pz };

    const discreteFn = (_u, _v, _w, isEdge) => (isEdge ? cTip : cBase);
    craftGrid.sculptThinMembrane(sOrig, wingA, tipActual, {
      color: cBase,
      edgeColor: cTip,
      steps: 16,
      thickness: 2,
      colorFn: discreteFn,
      matKey: SHARED_DSV_MATERIAL_KEY,
    });
    craftGrid.sculptThinMembrane(sOrig, wingB, tipActual, {
      color: cBase,
      edgeColor: cTip,
      steps: 16,
      thickness: 2,
      colorFn: discreteFn,
      matKey: SHARED_DSV_MATERIAL_KEY,
    });
    recordPart(partTag);
  }

  function addFoliageCanopy(cx, cy, cz, rx, ry, rz, darkHex, midHex, tipHex, seed = 17, clusters = 5, partTag = 'foliage_canopy') {
    craftGrid.sculptLayeredCanopy(sx(cx), sx(cy), sx(cz), sr(rx), sr(ry), sr(rz), {
      clusters,
      shadowColor: modColor(darkHex),
      baseColor: modColor(midHex),
      highlightColor: modColor(tipHex),
      seed,
      matKey: SHARED_DSV_MATERIAL_KEY,
    });
    recordPart(partTag);
  }

  function addDomeMound(cx, cy, cz, rx, ry, rz, hexBase, hexTop = hexBase, partTag = 'dome_mound') {
    const c0 = modColor(hexBase);
    const c1 = modColor(hexTop);
    const cMid = lerpColorHex(c0, c1, 0.5);
    const scx = sx(cx);
    const scy = sx(cy);
    const scz = sx(cz);
    const srx = Math.max(1.1, sr(rx));
    const sry = Math.max(1.1, sr(ry));
    const srz = Math.max(1.1, sr(rz));

    const x0 = Math.max(0, Math.floor(scx - srx));
    const x1 = Math.min(nx - 1, Math.ceil(scx + srx));
    const y0 = Math.max(0, Math.floor(scy - sry));
    const y1 = Math.min(ny - 1, Math.ceil(scy + sry));
    const z0 = Math.max(0, Math.floor(scz - srz));
    const z1 = Math.min(nz - 1, Math.ceil(scz + srz));
    const invSpan = 1 / Math.max(1, y1 - y0);

    for (let iy = y0; iy <= y1; iy += 1) {
      const nyD = (iy - scy) / sry;
      const t = (iy - y0) * invSpan;
      const bandCol = t < 0.36 ? c0 : t < 0.72 ? cMid : c1;
      for (let iz = z0; iz <= z1; iz += 1) {
        const nzD = (iz - scz) / srz;
        for (let ix = x0; ix <= x1; ix += 1) {
          const nxD = (ix - scx) / srx;
          if (nxD * nxD + nyD * nyD + nzD * nzD <= 1.02) {
            craftGrid.set(ix, iy, iz, bandCol, SHARED_DSV_MATERIAL_KEY);
          }
        }
      }
    }
    recordPart(partTag);
  }

  function dab(ix, iy, iz, hexColor, partTag = 'mineral_accent') {
    const x = Math.max(0, Math.min(nx - 1, Math.round(sx(ix))));
    let y = Math.max(0, Math.min(ny - 1, Math.round(sx(iy))));
    const z = Math.max(0, Math.min(nz - 1, Math.round(sx(iz))));
    while (y > 0 && !craftGrid.isSolid(x, y, z) && !hasSolidNeighbor6(x, y, z)) {
      y -= 1;
    }
    craftGrid.set(x, y, z, modColor(hexColor), SHARED_DSV_MATERIAL_KEY);
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function dabList(points, partTag = 'mineral_accent') {
    for (let i = 0; i < points.length; i += 1) {
      const [x, y, z, col] = points[i];
      dab(x, y, z, col, null);
    }
    recordPart(partTag);
  }

  return {
    nx,
    ny,
    nz,
    voxelSizeMeters,
    craftGrid,
    partTagSet,
    get primitiveCount() {
      return primitiveCount;
    },
    clearBox,
    addBox,
    addOctSlab,
    addBasinPool,
    addSteppedHexPrism,
    addTaperedSpine,
    addThinMembrane,
    addFoliageCanopy,
    addDomeMound,
    dab,
    dabList,
  };
}

/**
 * Deterministic desert-dune / canyon-mesa / volcanic-ridge elevation delta for BiomeAndLandformBase.
 */
export function sampleLandformElevationDelta(wx, wz, familyId = 'desert_oasis', seedBias = 0) {
  const x = Number(wx) || 0;
  const z = Number(wz) || 0;
  if (familyId === 'redrock_canyon_yardang') {
    const raw = Math.exp(-(x * x + z * z) / 48) * 2.4;
    return Math.round((Math.floor(raw * 3) / 3) * 1000) / 1000;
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
 * Stamps a BiomeAndLandformBase voxel landform cluster into an external voxel painter.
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
  pruneFloatingCraftGridFromGround(collector.craftGrid);
  const { dimX, dimY, dimZ, cells } = collector.craftGrid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const halfX = dimX >> 1;
  const halfZ = dimZ >> 1;
  let stamped = 0;

  for (let iy = 0; iy < dimY; iy += 1) {
    const yOff = iy * strideY;
    for (let iz = 0; iz < dimZ; iz += 1) {
      const zOff = yOff + iz * strideZ;
      for (let ix = 0; ix < dimX; ix += 1) {
        const tok = cells[zOff + ix];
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
 * Lazily constructs a V2 sculpted single-draw-call BuiltAssetHandle via VoxelCraftKernel
 * with 26-neighbor Baked Vertex AO and deterministic ResourceScope lifecycle cleanup.
 */
export function buildLandformVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn({
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
  });

  const floatingVoxelsPruned = pruneFloatingCraftGridFromGround(collector.craftGrid);

  const craftHandle = buildCraftAssetHandle(entryId, collector.craftGrid, {
    lodLevel: safeCtx.lodLevel ?? 0,
    aoStrength: 0.92,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const rawBuf = craftHandle.object3D.buffers[0] || {
    materialKey: SHARED_DSV_MATERIAL_KEY,
    positions: new Float32Array(0),
    normals: new Float32Array(0),
    colors: new Float32Array(0),
    indices: new Uint16Array(0),
    vertexCount: 0,
    quadCount: 0,
    triangleCount: 0,
  };

  enforceOutwardRightHandedWinding(rawBuf.positions, rawBuf.normals, rawBuf.indices);
  const distinctColors = countDistinctRgbInFloatColors(rawBuf.colors);
  rawBuf.distinctColors = distinctColors;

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

  const geometry = {
    isBufferGeometry: true,
    type: 'GreedyMicroVoxelBufferGeometry',
    attributes: {
      position: { itemSize: 3, count: rawBuf.vertexCount, array: rawBuf.positions },
      normal: { itemSize: 3, count: rawBuf.vertexCount, array: rawBuf.normals },
      color: { itemSize: 3, count: rawBuf.vertexCount, array: rawBuf.colors },
    },
    index: { itemSize: 1, count: rawBuf.indices.length, array: rawBuf.indices },
    vertexCount: rawBuf.vertexCount,
    quadCount: rawBuf.quadCount,
    triangleCount: rawBuf.triangleCount,
    distinctColors,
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
      rawBuf.positions = emptyF32;
      rawBuf.normals = emptyF32;
      rawBuf.colors = emptyF32;
      rawBuf.indices = emptyU16;
    },
  };

  const batchedMesh = {
    isObject3D: true,
    isMesh: true,
    type: 'GreedyMicroVoxelMesh',
    name: `${entryId}_mesh_0_${SHARED_DSV_MATERIAL_KEY}`,
    materialKey: SHARED_DSV_MATERIAL_KEY,
    sharedMaterialKey: SHARED_DSV_MATERIAL_KEY,
    material: sharedMat,
    geometry,
    castShadow: true,
    receiveShadow: true,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.geometry.dispose();
    },
  };

  const buffers = [rawBuf];
  const mergedStats = Object.freeze({
    ...craftHandle.stats,
    primitiveCount: collector.primitiveCount,
    filledVoxelCount: craftHandle.stats.solidVoxels,
    floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: floatingVoxelsPruned === 0,
    vertexCount: rawBuf.vertexCount,
    quadCount: rawBuf.quadCount,
    triangleCount: rawBuf.triangleCount,
    distinctColors,
    drawCalls: rawBuf.vertexCount > 0 ? 1 : 0,
    voxelSizeMeters: craftHandle.stats.voxelSizeMeters,
    hasBakedAO: true,
    usesSmoothPrimitives: false,
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelLandformGroup',
    name: entryId,
    assetId: entryId,
    craftTier: 'v2_sculpted',
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: craftHandle.bounds,
    partTags: Array.from(collector.partTagSet),
    buffers,
    stats: mergedStats,
    userData: {
      assetId: entryId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: mergedStats,
    },
    children: [batchedMesh],
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      batchedMesh.dispose();
      buffers.length = 0;
      craftHandle.dispose();
    },
  };

  const scope = safeCtx.scope;
  let retainedHandle = null;
  if (scope && typeof scope.retain === 'function' && !scope.disposed) {
    const estimatedBytes =
      geometry.attributes.position.array.byteLength +
      geometry.attributes.normal.array.byteLength +
      geometry.attributes.color.array.byteLength +
      geometry.index.array.byteLength;
    retainedHandle = scope.retain(geometry, {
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
    bounds: craftHandle.bounds,
    stats: mergedStats,
    buffers,
    object3D: rootObject3D,
    distinctColors,
    vertexCount: rawBuf.vertexCount,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    isDisposed() {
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
