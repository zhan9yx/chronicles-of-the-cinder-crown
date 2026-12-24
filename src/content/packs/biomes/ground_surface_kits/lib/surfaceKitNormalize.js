/**
 * @file src/content/packs/biomes/ground_surface_kits/lib/surfaceKitNormalize.js
 * Canonical semantic-material normalization and structure-preserving toroidal
 * wrap-seam alignment for BLD-SURFACE-BIOME-URBAN-PACK-01 (0.05m 80x80 tiles).
 * Zero Three.js imports; pure Uint32Array grid transformation.
 */

const CANONICAL_MATERIAL_MAP = Object.freeze({
  // Direct canonical keys
  stone: 'stone',
  ashlar: 'ashlar',
  plaster: 'plaster',
  timber: 'timber',
  tile: 'tile',
  thatch: 'thatch',
  metal: 'metal',
  forged_metal: 'forged_metal',
  brass: 'brass',
  iron: 'iron',
  fabric: 'fabric',
  silk: 'silk',
  fur: 'fur',
  feather: 'feather',
  scale: 'scale',
  glass: 'glass',
  emissive_rune: 'emissive_rune',
  foliage: 'foliage',
  soil: 'soil',
  sand: 'sand',
  ice: 'ice',
  snow: 'snow',
  glaze: 'glaze',
  endgrain: 'endgrain',

  // Stone / ashlar / basalt / slate / scree / mineral keys
  limestone: 'ashlar',
  ashlar_stone: 'ashlar',
  plinth_stone: 'ashlar',
  flagstone: 'ashlar',
  granite: 'stone',
  drain_stone: 'stone',
  wet_stone: 'stone',
  wet_basalt: 'stone',
  damp_basalt: 'stone',
  basalt_bedrock: 'stone',
  slate_bedrock: 'stone',
  crag_slate: 'stone',
  frost_shattered_edge: 'stone',
  bedrock: 'stone',
  scree: 'stone',
  scoria: 'stone',
  pebble: 'stone',
  shingle_pebble: 'stone',
  alkali_gravel: 'stone',
  gravel: 'stone',
  cobble: 'stone',
  cobblestone: 'stone',
  ropy_lava: 'stone',
  mineral_crust: 'stone',
  salt_crust: 'stone',
  sulfur_frost: 'stone',
  obsidian_pahoehoe: 'glaze',

  // Brick / tile
  brick: 'tile',
  brick_rubble: 'tile',

  // Soil / mortar / mulch / ash / peat
  earth: 'soil',
  loam: 'soil',
  loam_dry: 'soil',
  dirt: 'soil',
  mud: 'soil',
  clay: 'soil',
  mortar: 'soil',
  mulch: 'soil',
  subsoil: 'soil',
  ruin_dirt: 'soil',
  earth_crack: 'soil',
  peat_silt: 'soil',
  cinder: 'soil',
  ash: 'soil',
  volcanic_ash: 'soil',

  // Sand / littoral
  sand_base: 'sand',
  damp_littoral_sand: 'sand',
  warm_beach_sand: 'sand',
  shell_grit: 'sand',

  // Snow / frost / ice
  glacial_crevice: 'ice',
  rime_frost: 'snow',
  sastrugi_crust: 'snow',
  snowdrift: 'snow',

  // Foliage / moss / grass / lichen
  grass: 'foliage',
  moss: 'foliage',
  turf: 'foliage',
  algae_moss: 'foliage',
  clover: 'foliage',
  wildflower: 'foliage',
  tussock: 'foliage',
  lichen: 'foliage',
  dry_grass: 'foliage',
  sphagnum_moss: 'foliage',
  moss_hummock: 'foliage',
  straw: 'thatch',

  // Timber / wood / roots
  wood: 'timber',
  plank: 'timber',
  dark_timber: 'timber',
  worn_wood: 'timber',
  curb_timber: 'timber',
  bleached_driftwood: 'timber',
  creeping_root: 'timber',
  bog_wood: 'timber',
});

export function canonicalizeSurfaceMaterialKey(rawKey) {
  const norm = String(rawKey ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  return CANONICAL_MATERIAL_MAP[norm] ?? 'stone';
}

function rgbDist(a, b) {
  const dr = ((a >> 16) & 255) - ((b >> 16) & 255);
  const dg = ((a >> 8) & 255) - ((b >> 8) & 255);
  const db = (a & 255) - (b & 255);
  return Math.hypot(dr, dg, db);
}

function lerpRgb(a, b, t) {
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}

function canonicalizeGridMaterials(g) {
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const keyToNewId = new Map();
  const remap = new Uint8Array(oldKeys.length + 1);

  for (let i = 0; i < oldKeys.length; i += 1) {
    const canon = canonicalizeSurfaceMaterialKey(oldKeys[i]);
    let newId = keyToNewId.get(canon);
    if (!newId) {
      newKeys.push(canon);
      newId = newKeys.length;
      keyToNewId.set(canon, newId);
    }
    remap[i + 1] = newId;
  }

  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const cell = cells[i];
    if (!cell) continue;
    const oldId = cell >>> 24;
    const newId = remap[oldId] || 1;
    cells[i] = ((newId & 0xff) << 24) | (cell & 0x00ffffff);
  }

  g.materialKeys.length = 0;
  for (const k of newKeys) g.materialKeys.push(k);
  if (g.materialMap && typeof g.materialMap.clear === 'function') {
    g.materialMap.clear();
    for (let i = 0; i < newKeys.length; i += 1) {
      g.materialMap.set(newKeys[i], i + 1);
    }
  }
}

function extractTopProfile(g) {
  const W = g.dimX;
  const H = g.dimY;
  const D = g.dimZ;
  const strideY = W * D;
  const topY = new Int16Array(W * D);
  const topCell = new Uint32Array(W * D);
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const col = z * W + x;
      let foundY = 0;
      let cell = 0;
      for (let y = H - 1; y >= 0; y -= 1) {
        const c = g.cells[y * strideY + col];
        if (c) {
          foundY = y;
          cell = c;
          break;
        }
      }
      topY[col] = foundY;
      topCell[col] = cell;
    }
  }
  return { topY, topCell };
}

function scoreSeamZ(topY, topCell, W, D, shiftZ) {
  const z0 = shiftZ % D;
  const z1 = (shiftZ + D - 1) % D;
  let maxDh = 0;
  let sumDh = 0;
  let sumDc = 0;
  for (let x = 0; x < W; x += 1) {
    const i0 = z0 * W + x;
    const i1 = z1 * W + x;
    const dh = Math.abs(topY[i0] - topY[i1]);
    if (dh > maxDh) maxDh = dh;
    sumDh += dh;
    sumDc += rgbDist(topCell[i0] & 0x00ffffff, topCell[i1] & 0x00ffffff);
  }
  return {
    maxDh,
    meanDh: sumDh / W,
    meanDc: sumDc / W,
  };
}

function scoreSeamX(topY, topCell, W, D, shiftX) {
  const x0 = shiftX % W;
  const x1 = (shiftX + W - 1) % W;
  let maxDh = 0;
  let sumDh = 0;
  let sumDc = 0;
  for (let z = 0; z < D; z += 1) {
    const i0 = z * W + x0;
    const i1 = z * W + x1;
    const dh = Math.abs(topY[i0] - topY[i1]);
    if (dh > maxDh) maxDh = dh;
    sumDh += dh;
    sumDc += rgbDist(topCell[i0] & 0x00ffffff, topCell[i1] & 0x00ffffff);
  }
  return {
    maxDh,
    meanDh: sumDh / D,
    meanDc: sumDc / D,
  };
}

function seamPass(m) {
  return m.maxDh <= 2 && m.meanDh <= 0.55 && m.meanDc <= 44;
}

function seamPenalty(m) {
  return (m.maxDh > 2 ? 1000 : 0) + m.maxDh * 25 + m.meanDh * 80 + m.meanDc;
}

function rollGrid(g, shiftX, shiftZ) {
  if (shiftX === 0 && shiftZ === 0) return;
  const W = g.dimX;
  const H = g.dimY;
  const D = g.dimZ;
  const strideY = W * D;
  const src = new Uint32Array(g.cells);
  for (let y = 0; y < H; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < D; z += 1) {
      const sz = (z + shiftZ) % D;
      const dstRow = yOff + z * W;
      const srcRow = yOff + sz * W;
      for (let x = 0; x < W; x += 1) {
        const sx = (x + shiftX) % W;
        g.cells[dstRow + x] = src[srcRow + sx];
      }
    }
  }
}

function setColumnTop(g, x, z, targetY, rgb, matId) {
  const W = g.dimX;
  const H = g.dimY;
  const D = g.dimZ;
  const strideY = W * D;
  const col = z * W + x;
  const clampedY = Math.max(1, Math.min(H - 1, targetY));
  // Clear above targetY
  for (let y = clampedY + 1; y < H; y += 1) {
    g.cells[y * strideY + col] = 0;
  }
  // Fill any missing voxels underneath up to targetY
  const packed = ((matId & 0xff) << 24) | (rgb & 0x00ffffff);
  for (let y = 0; y < clampedY; y += 1) {
    if (!g.cells[y * strideY + col]) {
      g.cells[y * strideY + col] = packed;
    }
  }
  g.cells[clampedY * strideY + col] = packed;
}

function featherAxisZ(g) {
  const W = g.dimX;
  const D = g.dimZ;
  const { topY, topCell } = extractTopProfile(g);
  for (let x = 0; x < W; x += 1) {
    const i0 = 0 * W + x;
    const i1 = 1 * W + x;
    const iLast1 = (D - 2) * W + x;
    const iLast = (D - 1) * W + x;

    const yA = topY[i0];
    const yB = topY[iLast];
    const yMid = Math.round((yA + yB) * 0.5);

    const cA = topCell[i0] & 0x00ffffff;
    const cB = topCell[iLast] & 0x00ffffff;
    const cMid = lerpRgb(cA, cB, 0.5);
    const mA = topCell[i0] >>> 24;
    const mB = topCell[iLast] >>> 24;

    setColumnTop(g, x, 0, yMid, lerpRgb(cA, cMid, 0.72), mA);
    setColumnTop(g, x, D - 1, yMid, lerpRgb(cB, cMid, 0.72), mB);

    const y1 = Math.round((topY[i1] + yMid) * 0.5);
    const yL1 = Math.round((topY[iLast1] + yMid) * 0.5);
    setColumnTop(g, x, 1, y1, lerpRgb(topCell[i1] & 0x00ffffff, cMid, 0.35), topCell[i1] >>> 24);
    setColumnTop(g, x, D - 2, yL1, lerpRgb(topCell[iLast1] & 0x00ffffff, cMid, 0.35), topCell[iLast1] >>> 24);
  }
}

function featherAxisX(g) {
  const W = g.dimX;
  const D = g.dimZ;
  const { topY, topCell } = extractTopProfile(g);
  for (let z = 0; z < D; z += 1) {
    const i0 = z * W + 0;
    const i1 = z * W + 1;
    const iLast1 = z * W + (W - 2);
    const iLast = z * W + (W - 1);

    const yA = topY[i0];
    const yB = topY[iLast];
    const yMid = Math.round((yA + yB) * 0.5);

    const cA = topCell[i0] & 0x00ffffff;
    const cB = topCell[iLast] & 0x00ffffff;
    const cMid = lerpRgb(cA, cB, 0.5);
    const mA = topCell[i0] >>> 24;
    const mB = topCell[iLast] >>> 24;

    setColumnTop(g, 0, z, yMid, lerpRgb(cA, cMid, 0.72), mA);
    setColumnTop(g, W - 1, z, yMid, lerpRgb(cB, cMid, 0.72), mB);

    const y1 = Math.round((topY[i1] + yMid) * 0.5);
    const yL1 = Math.round((topY[iLast1] + yMid) * 0.5);
    setColumnTop(g, 1, z, y1, lerpRgb(topCell[i1] & 0x00ffffff, cMid, 0.35), topCell[i1] >>> 24);
    setColumnTop(g, W - 2, z, yL1, lerpRgb(topCell[iLast1] & 0x00ffffff, cMid, 0.35), topCell[iLast1] >>> 24);
  }
}

/**
 * Normalizes semantic material keys to canonical semantic_materials.v1.json entries
 * and ensures seamless wrap continuity for the tile's declared seamlessMode.
 */
export function normalizeSurfaceKitGrid(g, sidecar) {
  canonicalizeGridMaterials(g);

  const mode = sidecar?.seamlessMode ?? 'tile_xz';
  if (mode === 'hub_4way') {
    return g;
  }

  const W = g.dimX;
  const D = g.dimZ;
  let { topY, topCell } = extractTopProfile(g);

  let shiftX = 0;
  let shiftZ = 0;

  if (mode === 'tile_xz' || mode === 'strip_z') {
    const curZ = scoreSeamZ(topY, topCell, W, D, 0);
    if (!seamPass(curZ)) {
      let bestScore = seamPenalty(curZ);
      for (let dz = 1; dz < D; dz += 1) {
        const m = scoreSeamZ(topY, topCell, W, D, dz);
        const s = seamPenalty(m);
        if (s < bestScore) {
          bestScore = s;
          shiftZ = dz;
        }
      }
    }
  }

  if (mode === 'tile_xz') {
    const curX = scoreSeamX(topY, topCell, W, D, 0);
    if (!seamPass(curX)) {
      let bestScore = seamPenalty(curX);
      for (let dx = 1; dx < W; dx += 1) {
        const m = scoreSeamX(topY, topCell, W, D, dx);
        const s = seamPenalty(m);
        if (s < bestScore) {
          bestScore = s;
          shiftX = dx;
        }
      }
    }
  }

  if (shiftX !== 0 || shiftZ !== 0) {
    rollGrid(g, shiftX, shiftZ);
    ({ topY, topCell } = extractTopProfile(g));
  }

  if (mode === 'tile_xz' || mode === 'strip_z') {
    if (!seamPass(scoreSeamZ(topY, topCell, W, D, 0))) {
      featherAxisZ(g);
    }
  }
  if (mode === 'tile_xz') {
    ({ topY, topCell } = extractTopProfile(g));
    if (!seamPass(scoreSeamX(topY, topCell, W, D, 0))) {
      featherAxisX(g);
    }
  }

  return g;
}
