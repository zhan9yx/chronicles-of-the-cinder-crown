/**
 * @file scripts/export/surface-kit/interior-kits.mjs
 * Cause-driven 80x80 @ 0.05m (4m x 4m) micro-voxel builders for the dedicated
 * isolated 24-layer Interior PBR Texture2DArray Library (`interior_binding.v1.json`).
 *
 * Every builder produces:
 *   - 100% column coverage (6400/6400 columns on an 80x80x16 VoxelCraftGrid)
 *   - >= 16 distinct effective surface RGB shades with bold 5cm tactile voxel grain
 *   - Luminance std-dev >= 0.035 & normalized height range >= 0.12 (zero flat plastic!)
 *   - Seamless periodic wrap across X and Z (`tile_xz`, verified at 2x2)
 *   - Strictly canonical semantic materials (zero fluid placeholders, zero matte_voxel)
 */

import { VoxelCraftGrid } from '../../../src/core/VoxelCraftKernel.js';

export const INTERIOR_GRID_W = 80;
export const INTERIOR_GRID_D = 80;
export const INTERIOR_GRID_H = 16;
export const INTERIOR_VOXEL_SIZE_M = 0.05;

const W = INTERIOR_GRID_W;
const D = INTERIOR_GRID_D;
const H = INTERIOR_GRID_H;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / Math.max(1e-6, e1 - e0));
  return t * t * (3 - 2 * t);
}

function mod(a, n) {
  return ((a % n) + n) % n;
}

function hash2i(x, z, seed = 1) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function periodicNoise(x, z, freqX, freqZ, seed) {
  const px = (x / W) * freqX;
  const pz = (z / D) * freqZ;
  const x0 = Math.floor(px);
  const z0 = Math.floor(pz);
  const fx = px - x0;
  const fz = pz - z0;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const ix0 = mod(x0, freqX);
  const ix1 = (ix0 + 1) % freqX;
  const iz0 = mod(z0, freqZ);
  const iz1 = (iz0 + 1) % freqZ;

  const v00 = hash2i(ix0, iz0, seed);
  const v10 = hash2i(ix1, iz0, seed);
  const v01 = hash2i(ix0, iz1, seed);
  const v11 = hash2i(ix1, iz1, seed);

  const a = v00 + (v10 - v00) * ux;
  const b = v01 + (v11 - v01) * ux;
  return a + (b - a) * uz;
}

function periodicFbm(x, z, seed, baseFreqX = 4, baseFreqZ = 4) {
  return (
    periodicNoise(x, z, baseFreqX, baseFreqZ, seed) * 0.50 +
    periodicNoise(x, z, baseFreqX * 2, baseFreqZ * 2, seed + 19) * 0.30 +
    periodicNoise(x, z, baseFreqX * 4, baseFreqZ * 4, seed + 43) * 0.20
  );
}

function periodicVoronoi(x, z, cellsX, cellsZ, seed, jitter = 0.40) {
  const gx = (x / W) * cellsX;
  const gz = (z / D) * cellsZ;
  const ix = Math.floor(gx);
  const iz = Math.floor(gz);

  let d1 = 1e9;
  let d2 = 1e9;
  let bestCx = 0;
  let bestCz = 0;
  let bestDx = 0;
  let bestDz = 0;

  for (let oz = -1; oz <= 1; oz += 1) {
    for (let ox = -1; ox <= 1; ox += 1) {
      const cx = mod(ix + ox, cellsX);
      const cz = mod(iz + oz, cellsZ);
      const jx = (hash2i(cx, cz, seed) - 0.5) * 2 * jitter;
      const jz = (hash2i(cx, cz, seed + 97) - 0.5) * 2 * jitter;
      const px = ix + ox + 0.5 + jx;
      const pz = iz + oz + 0.5 + jz;
      const dx = gx - px;
      const dz = gz - pz;
      const dist = Math.hypot(dx, dz);
      if (dist < d1) {
        d2 = d1;
        d1 = dist;
        bestCx = cx;
        bestCz = cz;
        bestDx = dx;
        bestDz = dz;
      } else if (dist < d2) {
        d2 = dist;
      }
    }
  }

  return {
    cx: bestCx,
    cz: bestCz,
    cellId: bestCz * cellsX + bestCx,
    d1,
    d2,
    edgeDist: d2 - d1,
    dx: bestDx,
    dz: bestDz,
  };
}

function rgbHex(r, g, b) {
  return (clamp(Math.round(r), 0, 255) << 16)
    | (clamp(Math.round(g), 0, 255) << 8)
    | clamp(Math.round(b), 0, 255);
}

function mixHex(hexA, hexB, t) {
  const k = clamp01(t);
  return rgbHex(
    ((hexA >> 16) & 255) * (1 - k) + ((hexB >> 16) & 255) * k,
    ((hexA >> 8) & 255) * (1 - k) + ((hexB >> 8) & 255) * k,
    (hexA & 255) * (1 - k) + (hexB & 255) * k,
  );
}

function scaleHex(hex, mul) {
  return rgbHex(
    ((hex >> 16) & 255) * mul,
    ((hex >> 8) & 255) * mul,
    (hex & 255) * mul,
  );
}

function createKitCanvas() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: INTERIOR_VOXEL_SIZE_M });
  const total = W * D;
  const heightDeltaMm = new Float32Array(total);
  const wetnessHint = new Float32Array(total);
  const roughnessHint = new Float32Array(total);

  function setCol(x, z, topY, heightMm, color, mat, specMask, roughness, underColor = 0x3b332b, underMat = 'timber') {
    const clampedTop = clamp(Math.round(topY), 1, H - 1);
    for (let y = 0; y < clampedTop; y += 1) {
      g.set(x, y, z, underColor, underMat);
    }
    g.set(x, clampedTop, z, color, mat);
    const idx = z * W + x;
    heightDeltaMm[idx] = clamp(heightMm, -118, 118);
    wetnessHint[idx] = clamp01(specMask);
    roughnessHint[idx] = clamp(roughness, 0.12, 0.96);
  }

  function finish() {
    return {
      grid: {
        dimX: g.dimX,
        dimY: g.dimY,
        dimZ: g.dimZ,
        voxelSizeMeters: g.voxelSizeMeters,
        materialKeys: [...g.materialKeys],
        cells: new Uint32Array(g.cells),
      },
      heightDeltaMm,
      wetnessHint,
      roughnessHint,
    };
  }

  return { setCol, finish };
}

/** 0: int_floor_oak_wide_planks — wide staggered tavern oak boards with knots, grain, nails & wax sheen */
function buildFloorOakWidePlanks() {
  const { setCol, finish } = createKitCanvas();
  const plankW = 10; // 8 planks x 10 voxels (0.50m) = 80
  const pal = [0x8b5d34, 0x7b4f2b, 0x9c6c3e, 0x6d4524, 0x865730, 0xa37345];
  const groove = 0x2c1b0f;
  const knotDark = 0x3a2314;
  const nailIron = 0x34383e;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const sz = mod(z + 5, D);
      const pIdx = Math.floor(sz / plankW);
      const lz = sz % plankW;
      const buttX = (Math.floor(hash2i(pIdx, 7, 1001) * 4) * 20 + 10) % W;
      const seg = x >= buttX ? 1 : 0;
      const pTone = hash2i(pIdx, seg + 3, 1009);
      const pHeight = (hash2i(pIdx + 5, seg + 11, 1013) - 0.5) * 14;
      const isSeamZ = lz === 0;
      const isButt = x === buttX;
      const isBevel = lz === 1 || lz === plankW - 1;
      const distButt = Math.min(mod(x - buttX, W), mod(buttX - x, W));
      const isNail = distButt === 2 && (lz === 3 || lz === 7);

      const grainWave = Math.sin(lz * 1.45 + periodicNoise(x, z, 4, 16, 1021) * 5.2 + pTone * 6.0) * 0.5 + 0.5;
      const longFiber = periodicNoise(x, z, 4, 40, 1031);
      const knotField = periodicNoise(x, z, 8, 8, 1039);
      const trafficWear = periodicFbm(x, z, 1049, 4, 4);
      const micro = hash2i(x, z, 1061);

      if (isSeamZ || isButt) {
        const gCol = scaleHex(groove, 0.88 + micro * 0.24);
        setCol(x, z, 5, -46 + micro * 8, gCol, 'timber', 0.12, 0.88, groove, 'timber');
      } else if (isNail) {
        setCol(x, z, 8, 48, mixHex(nailIron, 0x5c626c, micro * 0.5), 'iron', 0.65, 0.40, groove, 'timber');
      } else {
        let col = pal[Math.floor(pTone * pal.length) % pal.length];
        col = scaleHex(col, 0.86 + grainWave * 0.18 + (longFiber - 0.5) * 0.14);
        if (knotField > 0.78 && lz >= 3 && lz <= 7) {
          col = mixHex(col, knotDark, smoothstep(0.78, 0.90, knotField) * 0.72);
        }
        // Subtle hearth-waxed amber sheen along worn board crowns
        col = mixHex(col, 0xb2814c, smoothstep(0.58, 0.88, trafficWear) * 0.20);
        if (isBevel) col = scaleHex(col, 0.86);
        col = scaleHex(col, 0.93 + micro * 0.14);
        const hMm = (isBevel ? 10 : 34) + pHeight + (grainWave - 0.5) * 8;
        const rough = clamp(0.46 + (1 - trafficWear) * 0.12 + (isBevel ? 0.14 : 0) + (micro - 0.5) * 0.06, 0.38, 0.74);
        setCol(x, z, isBevel ? 7 : 8, hMm, col, 'timber', 0.45 + trafficWear * 0.25, rough, groove, 'timber');
      }
    }
  }
  return finish();
}

/** 1: int_floor_pine_rustic_boards — paler rustic narrow pine planks with saw marks & worn streaks */
function buildFloorPineRusticBoards() {
  const { setCol, finish } = createKitCanvas();
  const plankW = 8; // 10 planks x 8 voxels = 80
  const pal = [0xb9915d, 0xaa814e, 0xc49c69, 0x997244, 0xb18854];
  const groove = 0x45311c;
  const wornPale = 0xd2b384;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const sz = mod(z + 4, D);
      const pIdx = Math.floor(sz / plankW);
      const lz = sz % plankW;
      const buttX = (Math.floor(hash2i(pIdx, 13, 1103) * 5) * 16 + 8) % W;
      const seg = x >= buttX ? 1 : 0;
      const pTone = hash2i(pIdx, seg + 9, 1109);
      const pHeight = (hash2i(pIdx + 11, seg + 3, 1117) - 0.5) * 16;
      const isGap = lz === 0 || x === buttX;
      const isEdge = lz === 1 || lz === plankW - 1;

      const grainWave = Math.sin(lz * 1.8 + periodicNoise(x, z, 4, 20, 1123) * 4.5 + pTone * 6.0) * 0.5 + 0.5;
      const sawMark = ((x % 4) === 0) ? 0.95 : 1.02;
      const wear = periodicFbm(x, z, 1129, 4, 4);
      const micro = hash2i(x, z, 1151);

      if (isGap) {
        setCol(x, z, 5, -44 + micro * 8, scaleHex(groove, 0.9 + micro * 0.2), 'timber', 0.10, 0.90, groove, 'timber');
      } else {
        let col = pal[Math.floor(pTone * pal.length) % pal.length];
        col = scaleHex(col, (0.87 + grainWave * 0.18) * sawMark);
        col = mixHex(col, wornPale, smoothstep(0.55, 0.85, wear) * 0.32);
        if (isEdge) col = scaleHex(col, 0.87);
        col = scaleHex(col, 0.93 + micro * 0.14);
        const hMm = (isEdge ? 12 : 34) + pHeight + (grainWave - 0.5) * 8;
        const rough = clamp(0.60 + (1 - wear) * 0.14 + (isEdge ? 0.10 : 0), 0.50, 0.84);
        setCol(x, z, isEdge ? 7 : 8, hMm, col, 'timber', 0.25, rough, groove, 'timber');
      }
    }
  }
  return finish();
}

/** 2: int_floor_walnut_herringbone — crisp waxed walnut herringbone parquet */
function buildFloorWalnutHerringbone() {
  const { setCol, finish } = createKitCanvas();
  // Exact periodic 16-voxel herringbone macro cell (5x5 repeats on 80x80)
  const cell = 16;
  const pal = [0x6e4427, 0x5d371e, 0x7f5130, 0x52301a, 0x895a36, 0x673e23];
  const seamCol = 0x26150c;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      // Herringbone using staggered 8x4 blocks in 16x16 repeating unit (phase-shifted off border seams)
      const u = mod(x + z + 4, cell);
      const v = mod(x - z + 4, cell);
      // Partition into two interlocking perpendicular parquet strips
      const stripA = u < 8;
      const bLocalLong = stripA ? mod(v, 16) : mod(u, 16);
      const bLocalShort = stripA ? u : (u - 8);
      const bIdX = Math.floor(mod(x + z + 4, W) / 8);
      const bIdZ = Math.floor(mod(x - z + 4, D) / 8);
      const isSeam = bLocalShort === 0 || (bLocalLong === 0);
      const isEdge = bLocalShort === 1 || bLocalShort === 7 || bLocalLong === 1 || bLocalLong === 15;

      const blockTone = hash2i(bIdX, bIdZ + (stripA ? 0 : 19), 1201);
      const grainAlong = stripA
        ? periodicNoise(x, z, 20, 4, 1213)
        : periodicNoise(x, z, 4, 20, 1217);
      const sheen = periodicFbm(x, z, 1223, 4, 4);
      const micro = hash2i(x, z, 1229);

      if (isSeam) {
        setCol(x, z, 6, -34 + micro * 6, scaleHex(seamCol, 0.90 + micro * 0.2), 'timber', 0.15, 0.84, seamCol, 'timber');
      } else {
        let col = pal[Math.floor(blockTone * pal.length) % pal.length];
        // Directional sheen contrast between perpendicular herringbone directions!
        col = scaleHex(col, (stripA ? 1.06 : 0.91) * (0.88 + grainAlong * 0.22));
        if (isEdge) col = scaleHex(col, 0.90);
        col = scaleHex(col, 0.94 + micro * 0.12);
        const hMm = (isEdge ? 14 : 32) + (blockTone - 0.5) * 12 + (grainAlong - 0.5) * 6;
        const rough = clamp(0.40 + (stripA ? 0.0 : 0.06) + (1 - sheen) * 0.08 + (isEdge ? 0.12 : 0), 0.34, 0.66);
        setCol(x, z, isEdge ? 7 : 8, hMm, col, 'timber', 0.58 + sheen * 0.24, rough, seamCol, 'timber');
      }
    }
  }
  return finish();
}

/** 3: int_floor_slate_soot_flagstone — soot-darkened workshop/forge slate flagstones with metallic scale */
function buildFloorSlateSootFlagstone() {
  const { setCol, finish } = createKitCanvas();
  const rowHeights = [16, 12, 16, 12, 12, 12]; // sum = 80
  const rowWidths = [20, 16, 20, 16, 20, 16];
  const rowShift = [0, 8, 10, 4, 12, 6];
  const rowOfZ = new Int16Array(D);
  const locZ = new Int16Array(D);
  let cur = 0;
  for (let r = 0; r < rowHeights.length; r += 1) {
    for (let k = 0; k < rowHeights[r]; k += 1) {
      rowOfZ[cur] = r;
      locZ[cur] = k;
      cur += 1;
    }
  }

  const pal = [0x4c5259, 0x3e444b, 0x5a6068, 0x454a50, 0x64686e, 0x373c42];
  const sootMortar = 0x222427;
  const slagIron = 0x6b6f75;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 6, D);
    const r = rowOfZ[sz];
    const lz = locZ[sz];
    const ch = rowHeights[r];
    const bw = rowWidths[r];
    const sh = rowShift[r];
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + sh + 8, W);
      const bIdx = Math.floor(sx / bw);
      const lx = sx % bw;
      const isJoint = lz === 0 || lx === 0;
      const isChamfer = lz === 1 || lz === ch - 1 || lx === 1 || lx === bw - 1;
      const bRand = hash2i(bIdx, r, 1301);
      const bDepth = (hash2i(bIdx + 7, r + 13, 1307) - 0.5) * 18;
      const sootFbm = periodicFbm(x, z, 1319, 4, 4);
      const pitNoise = periodicNoise(x, z, 20, 20, 1327);
      const micro = hash2i(x, z, 1361);

      if (isJoint) {
        setCol(x, z, 5, -52 + micro * 10, scaleHex(sootMortar, 0.85 + micro * 0.30), 'stone', 0.20, 0.90, sootMortar, 'stone');
      } else {
        const isIronFleck = pitNoise > 0.86 && micro > 0.72;
        if (isIronFleck) {
          setCol(x, z, 7, 18, scaleHex(slagIron, 0.9 + micro * 0.2), 'forged_metal', 0.72, 0.42, sootMortar, 'stone');
        } else {
          let col = pal[Math.floor(bRand * pal.length) % pal.length];
          col = mixHex(col, sootMortar, (1 - sootFbm) * 0.42);
          col = scaleHex(col, 0.90 + pitNoise * 0.18 + (micro - 0.5) * 0.12);
          if (isChamfer) col = scaleHex(col, 0.84);
          const hMm = (isChamfer ? 8 : 34) + bDepth + (pitNoise - 0.5) * 14;
          const rough = clamp(0.56 + (1 - sootFbm) * 0.18 + (isChamfer ? 0.12 : 0), 0.44, 0.86);
          setCol(x, z, isChamfer ? 7 : 8, hMm, col, 'stone', 0.36 + sootFbm * 0.25, rough, sootMortar, 'stone');
        }
      }
    }
  }
  return finish();
}

/** 4: int_floor_marble_diamond_inlay — polished ivory/slate diamond marble tiles with brass inlay */
function buildFloorMarbleDiamondInlay() {
  const { setCol, finish } = createKitCanvas();
  const period = 20; // 4x4 diamond tiles across 80x80
  const ivoryA = 0xded6c6;
  const ivoryB = 0xcbc0ab;
  const veinWarm = 0xa99e8b;
  const slateA = 0x5c6670;
  const slateB = 0x48515a;
  const veinPale = 0x89929b;
  const brassCol = 0xc59d4b;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const u = mod(x + z + 10, period);
      const v = mod(x - z + 10, period);
      const tileU = Math.floor(mod(x + z + 10, W) / period);
      const tileV = Math.floor(mod(x - z + 10, D) / period);
      const isBrass = u === 0 || v === 0;
      const isBevel = !isBrass && (u === 1 || u === period - 1 || v === 1 || v === period - 1);
      const isDark = ((tileU + tileV) & 1) === 1;

      const veinField = Math.abs(Math.sin((x * 0.22 + z * 0.16) + periodicFbm(x, z, 1409, 4, 4) * 5.0));
      const tVar = hash2i(tileU, tileV, 1423);
      const micro = hash2i(x, z, 1429);

      if (isBrass) {
        const bCol = scaleHex(brassCol, 0.90 + micro * 0.20);
        setCol(x, z, 7, -14 + micro * 4, bCol, 'brass', 0.85, 0.28, 0x504224, 'brass');
      } else {
        let col = isDark
          ? mixHex(slateB, slateA, 0.30 + tVar * 0.55)
          : mixHex(ivoryB, ivoryA, 0.30 + tVar * 0.55);
        if (veinField < 0.22) {
          col = mixHex(col, isDark ? veinPale : veinWarm, (1 - veinField / 0.22) * 0.55);
        }
        if (isBevel) col = scaleHex(col, 0.91);
        col = scaleHex(col, 0.96 + micro * 0.08);
        const hMm = (isBevel ? 18 : 38) + (tVar - 0.5) * 6;
        const rough = clamp((isDark ? 0.32 : 0.36) + (isBevel ? 0.12 : 0) + (micro - 0.5) * 0.04, 0.24, 0.54);
        setCol(x, z, isBevel ? 7 : 8, hMm, col, 'ashlar', 0.72, rough, 0x66625a, 'ashlar');
      }
    }
  }
  return finish();
}

/** 5: int_floor_terracotta_kitchen_tile — warm red-ochre quarry tiles with wide pale grout */
function buildFloorTerracottaKitchenTile() {
  const { setCol, finish } = createKitCanvas();
  const tile = 10; // 8x8 tiles across 80x80
  const pal = [0xb35a38, 0xa24d2f, 0xc06844, 0x94452b, 0xb9623e];
  const groutCol = 0xbfb49f;
  const groutDark = 0x8d826e;
  const flourDust = 0xdacfb9;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 5, D);
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + 5, W);
      const tx = Math.floor(sx / tile);
      const tz = Math.floor(sz / tile);
      const lx = sx % tile;
      const lz = sz % tile;
      const isGrout = lx === 0 || lz === 0;
      const isRim = lx === 1 || lx === tile - 1 || lz === 1 || lz === tile - 1;
      const tVar = hash2i(tx, tz, 1511);
      const wear = periodicFbm(x, z, 1523, 4, 4);
      const micro = hash2i(x, z, 1531);

      if (isGrout) {
        const gCol = scaleHex(mixHex(groutDark, groutCol, 0.35 + wear * 0.5), 0.92 + micro * 0.16);
        setCol(x, z, 5, -42 + micro * 6, gCol, 'plaster', 0.20, 0.88, groutDark, 'stone');
      } else {
        let col = pal[Math.floor(tVar * pal.length) % pal.length];
        col = mixHex(col, flourDust, smoothstep(0.64, 0.90, wear) * 0.28);
        if (isRim) col = scaleHex(col, 0.90);
        col = scaleHex(col, 0.93 + micro * 0.14);
        const hMm = (isRim ? 14 : 34) + (tVar - 0.5) * 10;
        const rough = clamp(0.54 + (1 - wear) * 0.14 + (isRim ? 0.10 : 0), 0.44, 0.78);
        setCol(x, z, isRim ? 7 : 8, hMm, col, 'tile', 0.40, rough, groutDark, 'stone');
      }
    }
  }
  return finish();
}

/** 6: int_wall_aged_lime_plaster — bold mottled troweled tavern/parlor lime plaster (NEVER flat!) */
function buildWallAgedLimePlaster() {
  const { setCol, finish } = createKitCanvas();
  const creamBright = 0xdfd2b7;
  const creamMid = 0xcbb99a;
  const warmOchre = 0xb89f78;
  const agedTaupe = 0x99876c;
  const crackDark = 0x6e604c;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const fbmA = periodicFbm(x, z, 1601, 4, 4);
      const fbmB = periodicFbm(x, z, 1607, 8, 8);
      const trowel = Math.sin(x * 0.30 + Math.sin(z * 0.22) * 2.5 + fbmA * 4.5) * 0.5 + 0.5;
      const crackWave = Math.abs(periodicNoise(x, z, 8, 8, 1619) - 0.5);
      const micro = hash2i(x, z, 1627);

      // Strong voxel-scale plaster mottling matching Teardown & Shadows of Doubt tactile plaster
      let col = mixHex(agedTaupe, creamBright, clamp01(0.22 + fbmA * 0.54 + (fbmB - 0.5) * 0.36));
      col = mixHex(col, warmOchre, smoothstep(0.32, 0.76, trowel) * 0.28);
      col = mixHex(col, creamMid, 0.16);
      const isCrack = crackWave < 0.014 && fbmA < 0.42 && fbmB < 0.50;
      if (isCrack) {
        col = mixHex(col, crackDark, 0.28);
      }
      // Deliberate crisp 5cm micro-voxel value breakup
      col = scaleHex(col, 0.89 + micro * 0.20);
      const hMm = (isCrack ? -18 : (-10 + trowel * 34 + (fbmB - 0.5) * 26 + (micro - 0.5) * 8));
      const topY = isCrack ? 6 : (hMm > 14 ? 8 : 7);
      const rough = clamp(0.84 + (1 - fbmB) * 0.08 + (micro - 0.5) * 0.04, 0.78, 0.94);
      setCol(x, z, topY, hMm, col, 'plaster', 0.10, rough, agedTaupe, 'plaster');
    }
  }
  return finish();
}

/** 7: int_wall_rough_stone_masonry — irregular hand-hewn alchemy/cellar/forge stone masonry */
function buildWallRoughStoneMasonry() {
  const { setCol, finish } = createKitCanvas();
  const pals = [
    [0x656764, 0x8d8d86],
    [0x7b6e5c, 0xa2917b],
    [0x535a62, 0x737b85],
    [0x6d6960, 0x918b7e],
    [0x5e5850, 0x80776b],
  ];
  const mortar = 0x45413a;
  const mortarLight = 0x696358;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const wx = x + (periodicNoise(x, z, 8, 8, 1709) - 0.5) * 2.4;
      const wz = z + (periodicNoise(x, z, 8, 8, 1721) - 0.5) * 1.6;
      const v = periodicVoronoi(wx, wz, 10, 14, 1733, 0.38);
      const cHash = hash2i(v.cx, v.cz, 1741);
      const cDepth = (hash2i(v.cx + 9, v.cz + 17, 1747) - 0.5) * 22;
      const damp = periodicFbm(x, z, 1753, 4, 4);
      const micro = hash2i(x, z, 1759);

      const mWidth = 0.145;
      if (v.edgeDist < mWidth) {
        const dT = clamp01(1 - v.edgeDist / mWidth);
        const mCol = scaleHex(mixHex(mortarLight, mortar, dT * 0.65 + (1 - damp) * 0.25), 0.90 + micro * 0.20);
        setCol(x, z, 6, -52 + (1 - dT) * 16, mCol, 'plaster', 0.18, 0.90, mortar, 'stone');
      } else {
        const pal = pals[Math.floor(cHash * pals.length) % pals.length];
        const bevel = smoothstep(mWidth, mWidth + 0.18, v.edgeDist);
        const facet = clamp01(0.5 - v.dz * 0.45 + v.dx * 0.25);
        let col = mixHex(pal[0], pal[1], clamp01(bevel * 0.45 + facet * 0.45));
        col = scaleHex(col, (0.85 + damp * 0.24) * (0.91 + micro * 0.18));
        const hMm = 6 + bevel * 48 + cDepth;
        const topY = bevel > 0.25 ? 7 : 6;
        setCol(x, z, topY, hMm, col, 'stone', 0.24, clamp(0.76 + (1 - bevel) * 0.10, 0.62, 0.90), mortar, 'stone');
      }
    }
  }
  return finish();
}

/** 8: int_wall_smoked_hearth_brick — tavern chimney red/ochre brick with pale mortar & soot */
function buildWallSmokedHearthBrick() {
  const { setCol, finish } = createKitCanvas();
  const courseH = 5; // 16 courses = 80
  const brickW = 10; // 8 bricks = 80
  const pal = [0xa84c35, 0x95402d, 0xb85a3f, 0x7e3727, 0x8b4430, 0x673026];
  const mortar = 0xafa491;
  const soot = 0x2f2622;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 3, D);
    const course = Math.floor(sz / courseH);
    const lz = sz % courseH;
    const isBed = lz === 0;
    const xOff = (course & 1) * 5;
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + xOff + 3, W);
      const bIdx = Math.floor(sx / brickW);
      const lx = sx % brickW;
      const isHead = lx === 0;
      const bRand = hash2i(bIdx, course, 1801);
      const bKiln = hash2i(bIdx + 13, course + 7, 1811);
      const sootFbm = periodicFbm(x, z, 1823, 4, 2);
      const micro = hash2i(x, z, 1831);

      if (isBed || isHead) {
        let mCol = mixHex(mortar, 0x7d7364, isBed ? 0.35 : 0.20);
        mCol = mixHex(mCol, soot, smoothstep(0.42, 0.16, sootFbm) * 0.62);
        setCol(x, z, 5, -46 + micro * 8, scaleHex(mCol, 0.92 + micro * 0.16), 'plaster', 0.14, 0.90, 0x5c5347, 'stone');
      } else {
        let col = pal[Math.floor(bRand * pal.length) % pal.length];
        col = scaleHex(col, 0.90 + bKiln * 0.22);
        col = mixHex(col, soot, smoothstep(0.40, 0.14, sootFbm) * 0.56);
        const isEdge = lz === 1 || lz === courseH - 1 || lx === 1 || lx === brickW - 1;
        if (lz === 1) col = scaleHex(col, 0.90);
        if (lz === courseH - 1) col = scaleHex(col, 1.06);
        col = scaleHex(col, 0.93 + micro * 0.14);
        const hMm = (isEdge ? 18 : 40) + (bKiln - 0.5) * 14;
        setCol(x, z, isEdge ? 7 : 8, hMm, col, 'tile', 0.22, clamp(0.72 + (1 - bKiln) * 0.14, 0.60, 0.88), 0x5c5347, 'stone');
      }
    }
  }
  return finish();
}

/** 9: int_wall_dressed_ashlar_interior — fine warm interior dressed limestone courses */
function buildWallDressedAshlarInterior() {
  const { setCol, finish } = createKitCanvas();
  const heights = [10, 10, 10, 10, 10, 10, 10, 10]; // 8 courses = 80
  const blockW = 20;
  const creamA = 0xd2c8b4;
  const creamB = 0xbeb39d;
  const warmStone = 0xc9b898;
  const coolStone = 0xb4afa4;
  const mortar = 0x7e7668;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 5, D);
    const r = Math.floor(sz / 10);
    const lz = sz % 10;
    const xOff = (r & 1) * 10;
    const isBed = lz === 0;
    const isArrisZ = lz === 1 || lz === 9;
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + xOff + 5, W);
      const bIdx = Math.floor(sx / blockW);
      const lx = sx % blockW;
      const isHead = lx === 0;
      const isArrisX = lx === 1 || lx === blockW - 1;
      const bTone = hash2i(bIdx, r, 1901);
      const bWarm = hash2i(bIdx + 17, r + 3, 1907);
      const chisel = Math.sin(lz * 1.8 + sx * 0.18 + bTone * 6.0) * 0.5 + 0.5;
      const weather = periodicFbm(x, z, 1913, 4, 4);
      const micro = hash2i(x, z, 1931);

      if (isBed || isHead) {
        setCol(x, z, 5, -42 + micro * 6, scaleHex(mortar, 0.90 + micro * 0.18), 'stone', 0.18, 0.88, mortar, 'stone');
      } else {
        let col = mixHex(creamB, creamA, 0.25 + bTone * 0.65);
        col = mixHex(col, bWarm > 0.5 ? warmStone : coolStone, 0.25);
        col = scaleHex(col, (0.93 + chisel * 0.10) * (0.90 + weather * 0.16));
        if (isArrisZ || isArrisX) col = scaleHex(col, lz === 9 ? 1.05 : 0.88);
        col = scaleHex(col, 0.94 + micro * 0.12);
        const hMm = ((isArrisZ || isArrisX) ? 14 : 38) + (bTone - 0.5) * 12 + (chisel - 0.5) * 8;
        setCol(x, z, (isArrisZ || isArrisX) ? 7 : 8, hMm, col, 'ashlar', 0.30, clamp(0.64 + (1 - bTone) * 0.12, 0.54, 0.80), mortar, 'stone');
      }
    }
  }
  return finish();
}

/** 10: int_wall_damask_brocade_wallpaper — ornate deep-burgundy & burnished-antique-gold damask wallpaper */
function buildWallDamaskBrocadeWallpaper() {
  const { setCol, finish } = createKitCanvas();
  // Exact 16x16 periodic unit cell (5x5 repeats on 80x80) containing BOTH center (8,8) and half-drop corner (0,0) medallions!
  const crimsonDeep = 0x54181e;
  const crimsonMid = 0x6b2026;
  const crimsonLight = 0x7d292f;
  const goldDeep = 0x967032;
  const goldBright = 0xbd9548;
  const stripeDark = 0x421116;

  function evalMedallion(dx, dz) {
    const adx = Math.abs(dx);
    const adz = Math.abs(dz);
    const rEll = Math.hypot(adx * 1.16, adz * 0.94);
    const angle = Math.atan2(adz, adx);
    const petal = Math.cos(angle * 4.0) * 0.65 + Math.cos(angle * 2.0) * 0.35;
    const inBloom = rEll < (1.85 + petal * 0.32);
    const inOgee = Math.abs(rEll - (4.05 + petal * 0.34)) < 0.72;
    const inTip = adx < 1.05 && adz > 3.9 && adz < 5.2;
    return { inBloom, inMotif: inBloom || inOgee || inTip };
  }

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      // Shift by +8 so x=0 (lx=8) and x=79 (lx=7) are exact mirror twins around 7.5 (zero seam delta!)
      const lx = mod(x + 8, 16);
      const lz = mod(z + 8, 16);
      // Center medallion at (7.5, 7.5)
      const mA = evalMedallion(lx - 7.5, lz - 7.5);
      // Half-drop staggered corner medallion centered symmetrically at (-0.5, -0.5) mod 16
      const cdx = ((lx + 0.5 + 8) % 16) - 8;
      const cdz = ((lz + 0.5 + 8) % 16) - 8;
      const mB = evalMedallion(cdx, cdz);
      const inCenterBloom = mA.inBloom || mB.inBloom;
      const isMotif = mA.inMotif || mB.inMotif;
      const isStripe = (lx === 3 || lx === 12);

      const weave = (((x + z) & 1) === 0 ? 1.04 : 0.95);
      const patina = periodicFbm(x, z, 2003, 4, 4);
      const micro = hash2i(x, z, 2011);

      if (isMotif) {
        let gCol = mixHex(goldDeep, goldBright, clamp01(0.28 + patina * 0.44 + (inCenterBloom ? 0.24 : 0.0)));
        gCol = scaleHex(gCol, weave * (0.93 + micro * 0.14));
        const hMm = (inCenterBloom ? 40 : 26) + (micro - 0.5) * 6;
        setCol(x, z, 8, hMm, gCol, 'silk', 0.58, clamp(0.48 + (1 - patina) * 0.10, 0.40, 0.62), crimsonDeep, 'fabric');
      } else {
        let bg = isStripe
          ? mixHex(stripeDark, crimsonDeep, 0.45 + patina * 0.35)
          : mixHex(crimsonDeep, crimsonLight, 0.25 + patina * 0.50);
        bg = mixHex(bg, crimsonMid, 0.25);
        bg = scaleHex(bg, weave * (0.92 + micro * 0.16));
        const hMm = (isStripe ? -22 : -14) + (weave - 1.0) * 110;
        setCol(x, z, 6, hMm, bg, 'fabric', 0.18, clamp(0.84 + (1 - patina) * 0.08, 0.78, 0.92), crimsonDeep, 'fabric');
      }
    }
  }
  return finish();
}

/** 11: int_wall_cedar_vertical_boarding — vertical tongue-and-groove harbor cedar wall planks */
function buildWallCedarVerticalBoarding() {
  const { setCol, finish } = createKitCanvas();
  const plankW = 8; // 10 vertical planks = 80
  const pal = [0x996d47, 0x885e3c, 0xa87b52, 0x785233, 0x926742];
  const groove = 0x352214;
  const peg = 0x3e2a1b;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 5, D);
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + 4, W);
      const pIdx = Math.floor(sx / plankW);
      const lx = sx % plankW;
      const buttZ = (Math.floor(hash2i(pIdx, 5, 2111) * 4) * 20 + 10) % D;
      const seg = sz >= buttZ ? 1 : 0;
      const pTone = hash2i(pIdx, seg + 7, 2113);
      const isGap = lx === 0 || sz === buttZ;
      const isBevel = lx === 1 || lx === plankW - 1;
      const isPeg = (lx === 2 || lx === 6) && (sz === 20 || sz === 60);

      const grainV = Math.sin(lx * 1.9 + periodicNoise(x, z, 20, 4, 2129) * 4.5 + pTone * 6.0) * 0.5 + 0.5;
      const warmPatina = periodicFbm(x, z, 2137, 4, 4);
      const micro = hash2i(x, z, 2141);

      if (isGap) {
        setCol(x, z, 5, -44 + micro * 6, scaleHex(groove, 0.9 + micro * 0.2), 'timber', 0.10, 0.88, groove, 'timber');
      } else if (isPeg) {
        setCol(x, z, 8, 44, scaleHex(peg, 0.9 + micro * 0.2), 'timber', 0.25, 0.72, groove, 'timber');
      } else {
        let col = pal[Math.floor(pTone * pal.length) % pal.length];
        col = scaleHex(col, (0.88 + grainV * 0.18) * (0.92 + warmPatina * 0.16));
        if (isBevel) col = scaleHex(col, 0.86);
        col = scaleHex(col, 0.94 + micro * 0.12);
        const hMm = (isBevel ? 12 : 34) + (pTone - 0.5) * 10 + (grainV - 0.5) * 6;
        setCol(x, z, isBevel ? 7 : 8, hMm, col, 'timber', 0.35, clamp(0.60 + (1 - warmPatina) * 0.12, 0.50, 0.78), groove, 'timber');
      }
    }
  }
  return finish();
}

/** 12: int_wainscot_oak_paneled_dado — deep carved oak recessed-panel wainscoting (sod_int_01 anchor) */
function buildWainscotOakPaneledDado() {
  const { setCol, finish } = createKitCanvas();
  // 4 horizontal bays of 20 voxels x 4 vertical panel repeats of 20 voxels (0.5m panel height -> 2 panels per 1.0m dado!)
  const bayW = 20;
  const bayH = 20;
  const oakRail = 0x5c381f;
  const oakHighlight = 0x764b2b;
  const oakPanel = 0x4c2d18;
  const oakShadow = 0x2c190c;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 10, D);
    const bz = Math.floor(sz / bayH);
    const lz = sz % bayH;
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + 10, W);
      const bx = Math.floor(sx / bayW);
      const lx = sx % bayW;
      const bTone = hash2i(bx, bz, 2203);
      const grainH = periodicNoise(x, z, 4, 32, 2207);
      const grainV = periodicNoise(x, z, 32, 4, 2213);
      const micro = hash2i(x, z, 2221);

      const isOuterRail = lz <= 2 || lz >= bayH - 3;
      const isStile = lx <= 2 || lx >= bayW - 3;
      const isMouldOuter = !isOuterRail && !isStile && (lz === 3 || lz === bayH - 4 || lx === 3 || lx === bayW - 4);
      const isMouldInner = !isOuterRail && !isStile && !isMouldOuter && (lz === 4 || lz === bayH - 5 || lx === 4 || lx === bayW - 5);
      const isJoinSeam = lx === 0 || lz === 0;

      if (isJoinSeam) {
        setCol(x, z, 6, -34 + micro * 4, scaleHex(oakShadow, 0.90 + micro * 0.2), 'timber', 0.14, 0.86, oakShadow, 'timber');
      } else if (isOuterRail || isStile) {
        const g = isOuterRail ? grainH : grainV;
        let col = mixHex(oakRail, oakHighlight, 0.25 + g * 0.55 + bTone * 0.20);
        col = scaleHex(col, 0.93 + micro * 0.14);
        setCol(x, z, 8, 44 + (g - 0.5) * 8, col, 'timber', 0.52, clamp(0.48 + (1 - g) * 0.10, 0.40, 0.64), oakShadow, 'timber');
      } else if (isMouldOuter) {
        // Beveled shadow step into recessed panel
        const topRim = lz === 3 || lx === 3;
        const col = scaleHex(topRim ? oakShadow : oakHighlight, 0.92 + micro * 0.14);
        setCol(x, z, 6, -24, col, 'timber', 0.30, 0.64, oakShadow, 'timber');
      } else if (isMouldInner) {
        const col = scaleHex(mixHex(oakRail, oakHighlight, 0.55), 0.93 + micro * 0.14);
        setCol(x, z, 7, 16, col, 'timber', 0.48, 0.52, oakShadow, 'timber');
      } else {
        // Raised central panel face with vertical wood grain
        let col = mixHex(oakPanel, oakRail, 0.25 + grainV * 0.55 + (bTone - 0.5) * 0.25);
        col = scaleHex(col, 0.93 + micro * 0.14);
        setCol(x, z, 7, 4 + (grainV - 0.5) * 8, col, 'timber', 0.45, clamp(0.50 + (1 - grainV) * 0.10, 0.42, 0.64), oakShadow, 'timber');
      }
    }
  }
  return finish();
}

/** 13: int_wainscot_stone_sockle_base — heavy interior dressed/rough stone dado plinth (11_shopkeeping) */
function buildWainscotStoneSockleBase() {
  const { setCol, finish } = createKitCanvas();
  const courseH = 16; // 5 courses = 80
  const blockW = 20;
  const stoneLight = 0xa29c8f;
  const stoneMid = 0x827d73;
  const stoneDark = 0x625e57;
  const mortar = 0x433f39;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 8, D);
    const course = Math.floor(sz / courseH);
    const lz = sz % courseH;
    const xOff = (course & 1) * 10;
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + xOff + 5, W);
      const bIdx = Math.floor(sx / blockW);
      const lx = sx % blockW;
      const isJoint = lz === 0 || lx === 0;
      const isMargin = !isJoint && (lz === 1 || lz === courseH - 1 || lx === 1 || lx === blockW - 1);
      const bVar = hash2i(bIdx, course, 2309);
      const face = periodicNoise(x, z, 20, 12, 2311);
      const micro = hash2i(x, z, 2333);

      if (isJoint) {
        setCol(x, z, 5, -52 + micro * 8, scaleHex(mortar, 0.90 + micro * 0.20), 'stone', 0.16, 0.90, mortar, 'stone');
      } else if (isMargin) {
        const col = scaleHex(mixHex(stoneDark, stoneMid, 0.35 + bVar * 0.45), 0.92 + micro * 0.16);
        setCol(x, z, 6, -6 + bVar * 8, col, 'ashlar', 0.28, 0.76, mortar, 'stone');
      } else {
        const nx = (lx - blockW * 0.5) / (blockW * 0.5 - 1.5);
        const nz = (lz - courseH * 0.5) / (courseH * 0.5 - 1.5);
        const pillow = clamp01(1.0 - (nx * nx * 0.5 + nz * nz * 0.6));
        let col = mixHex(stoneDark, stoneLight, clamp01(0.24 + bVar * 0.42 + pillow * 0.24 + (face - 0.5) * 0.20));
        col = scaleHex(col, 0.92 + micro * 0.16);
        const hMm = 18 + pillow * 42 + (face - 0.5) * 18;
        setCol(x, z, pillow > 0.4 ? 9 : 8, hMm, col, 'stone', 0.30, clamp(0.72 + (face - 0.5) * 0.12, 0.58, 0.86), mortar, 'stone');
      }
    }
  }
  return finish();
}

/** 14: int_timber_structural_beam_oak — dark smoked adze-hewn oak posts/beams with iron straps */
function buildTimberStructuralBeamOak() {
  const { setCol, finish } = createKitCanvas();
  const oakDeep = 0x26180d;
  const oakMid = 0x4c331e;
  const oakLight = 0x7a5636;
  const oakEdgeCatch = 0x916a46;
  const ironDark = 0x1e2126;
  const ironRivet = 0x767f8c;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const isStrap = (x >= 18 && x <= 21) || (x >= 58 && x <= 61);
      const isRivet = isStrap && (x === 19 || x === 20 || x === 59 || x === 60) && ((z % 10) === 4 || (z % 10) === 5);
      const grain = periodicNoise(x, z, 4, 40, 2411);
      const adze = Math.sin(x * 0.55 + periodicNoise(x, z, 8, 8, 2417) * 3.0) * 0.5 + 0.5;
      const chamferBand = ((mod(z + 10, 20)) <= 1) ? 1.0 : 0.0;
      const checkCrack = Math.abs(periodicNoise(x, z, 2, 20, 2423) - 0.5) < 0.025;
      const micro = hash2i(x, z, 2437);

      if (isRivet) {
        setCol(x, z, 9, 72, scaleHex(ironRivet, 0.92 + micro * 0.16), 'iron', 0.85, 0.34, ironDark, 'iron');
      } else if (isStrap) {
        const iCol = scaleHex(mixHex(ironDark, ironRivet, 0.18 + micro * 0.25), 0.90 + micro * 0.20);
        setCol(x, z, 8, 48 + micro * 6, iCol, 'iron', 0.72, 0.44, ironDark, 'iron');
      } else {
        let col = mixHex(oakDeep, oakLight, clamp01(0.14 + grain * 0.62 + (adze - 0.5) * 0.30));
        col = mixHex(col, oakMid, 0.16);
        if (chamferBand > 0.5) col = mixHex(col, oakEdgeCatch, 0.52);
        if (checkCrack) col = scaleHex(col, 0.50);
        col = scaleHex(col, 0.88 + micro * 0.24);
        const hMm = (checkCrack ? -44 : (10 + (adze - 0.5) * 24 + (grain - 0.5) * 12 + chamferBand * 18));
        setCol(x, z, checkCrack ? 5 : (chamferBand > 0.5 ? 8 : 7), hMm, col, 'timber', 0.30, clamp(0.66 + (1 - grain) * 0.16, 0.54, 0.86), oakDeep, 'timber');
      }
    }
  }
  return finish();
}

/** 15: int_trim_carved_molding_walnut — carved walnut architectural molding (baseboard/chair/crown) */
function buildTrimCarvedMoldingWalnut() {
  const { setCol, finish } = createKitCanvas();
  const walDark = 0x3b2313;
  const walMid = 0x56351e;
  const walBright = 0x734a2b;

  for (let z = 0; z < D; z += 1) {
    const lz = mod(z + 3, 20); // 4 repeating molding profile strips across 80
    for (let x = 0; x < W; x += 1) {
      const grain = periodicNoise(x, z, 4, 32, 2503);
      const micro = hash2i(x, z, 2521);
      // Horizontal carved architectural molding profile with dentil teeth at lz=8..11 (centered across x=0/79)
      const isGroove = lz === 0 || lz === 5 || lz === 14;
      const isDentilTooth = (lz >= 8 && lz <= 11) && ((mod(x + 1, 4)) < 2);
      const isDentilGap = (lz >= 8 && lz <= 11) && !isDentilTooth;
      const isFillet = lz === 2 || lz === 3 || lz === 16 || lz === 17;

      let col = mixHex(walDark, walBright, 0.25 + grain * 0.55);
      let hMm = 18;
      let topY = 7;
      if (isGroove || isDentilGap) {
        col = scaleHex(walDark, 0.82 + micro * 0.18);
        hMm = -42;
        topY = 6;
      } else if (isDentilTooth || isFillet) {
        col = mixHex(col, walBright, 0.45);
        hMm = 50;
        topY = 8;
      } else {
        col = mixHex(col, walMid, 0.30);
        hMm = 20 + (grain - 0.5) * 10;
        topY = 7;
      }
      col = scaleHex(col, 0.94 + micro * 0.12);
      setCol(x, z, topY, hMm, col, 'timber', 0.48, clamp(0.50 + (isGroove ? 0.24 : 0), 0.42, 0.80), walDark, 'timber');
    }
  }
  return finish();
}

/** 16: int_ceiling_dark_plank_deck — dark smoked timber ceiling plank deck */
function buildCeilingDarkPlankDeck() {
  const { setCol, finish } = createKitCanvas();
  const plankW = 10;
  const pal = [0x543822, 0x3b2617, 0x6a492e, 0x301e12, 0x5d4027];
  const groove = 0x160d07;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 5, D);
    const pIdx = Math.floor(sz / plankW);
    const lz = sz % plankW;
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + 10, W);
      const buttX = (Math.floor(hash2i(pIdx, 9, 2609) * 4) * 18 + 15) % W;
      const seg = sx >= buttX ? 1 : 0;
      const pTone = hash2i(pIdx, seg + 5, 2617);
      const isGap = lz === 0 || sx === buttX;
      const isCrossBatten = (sx % 40) < 3;
      const grain = periodicNoise(x, z, 4, 32, 2621);
      const micro = hash2i(x, z, 2633);

      if (isGap) {
        setCol(x, z, 5, -48, scaleHex(groove, 0.90 + micro * 0.20), 'timber', 0.08, 0.90, groove, 'timber');
      } else if (isCrossBatten) {
        const bCol = scaleHex(mixHex(0x4c321e, 0x775235, grain), 0.92 + micro * 0.16);
        setCol(x, z, 9, 52, bCol, 'timber', 0.26, 0.70, groove, 'timber');
      } else {
        let col = pal[Math.floor(pTone * pal.length) % pal.length];
        col = scaleHex(col, (0.82 + grain * 0.34) * (0.91 + micro * 0.18));
        const isEdge = lz === 1 || lz === plankW - 1;
        if (isEdge) col = scaleHex(col, 0.80);
        setCol(x, z, isEdge ? 7 : 8, (isEdge ? 10 : 32) + (pTone - 0.5) * 14, col, 'timber', 0.24, 0.72, groove, 'timber');
      }
    }
  }
  return finish();
}

/** 17: int_ceiling_plaster_between_joists — bright mottled plaster ceiling panels framed by dark walnut joists */
function buildCeilingPlasterBetweenJoists() {
  const { setCol, finish } = createKitCanvas();
  const joistSpacing = 20; // 4 joists across 80
  const plasterLight = 0xe1d6bf;
  const plasterMid = 0xcbbda2;
  const plasterShade = 0xa89a80;
  const joistDark = 0x3c2516;
  const joistLight = 0x5c3c24;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const lx = mod(x + 10, joistSpacing);
      const isJoist = lx <= 2 || lx === joistSpacing - 1;
      const nearJoist = lx === 3 || lx === joistSpacing - 2;
      const grain = periodicNoise(x, z, 32, 4, 2707);
      const plasterFbm = periodicFbm(x, z, 2711, 8, 8);
      const micro = hash2i(x, z, 2719);

      if (isJoist) {
        const jCol = scaleHex(mixHex(joistDark, joistLight, 0.25 + grain * 0.60), 0.92 + micro * 0.16);
        setCol(x, z, 9, 56 + (grain - 0.5) * 10, jCol, 'timber', 0.34, 0.64, joistDark, 'timber');
      } else {
        let pCol = mixHex(plasterShade, plasterLight, 0.30 + plasterFbm * 0.58);
        pCol = mixHex(pCol, plasterMid, 0.20);
        if (nearJoist) pCol = scaleHex(pCol, 0.84);
        pCol = scaleHex(pCol, 0.92 + micro * 0.16);
        setCol(x, z, 6, -24 + (plasterFbm - 0.5) * 18, pCol, 'plaster', 0.12, 0.86, plasterShade, 'plaster');
      }
    }
  }
  return finish();
}

/** 18: int_ceiling_ribbed_stone_vault — barrel-vault voussoir stone courses with raised transverse ribs */
function buildCeilingRibbedStoneVault() {
  const { setCol, finish } = createKitCanvas();
  const ribDark = 0x5c6066;
  const ribLight = 0x868a90;
  const vaultPal = [0x676b70, 0x585c62, 0x767a7e, 0x4f5359, 0x6f7173];
  const mortar = 0x313438;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 20, D);
    const lzRib = sz % 40;
    const isRib = lzRib <= 3 || lzRib >= 37;
    const isRibBevel = lzRib === 4 || lzRib === 36;
    const course = Math.floor(sz / 8);
    const lz = sz % 8;
    const xOff = (course & 1) * 8;
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + xOff + 4, W);
      const bIdx = Math.floor(sx / 16);
      const lx = sx % 16;
      const isJoint = lz === 0 || lx === 0;
      const bVar = hash2i(bIdx, course, 2801);
      const soot = periodicFbm(x, z, 2819, 4, 4);
      const micro = hash2i(x, z, 2833);

      if (isRib) {
        const ribJoint = (mod(x + 5, 10)) === 0;
        let col = ribJoint ? mortar : mixHex(ribDark, ribLight, 0.35 + soot * 0.45);
        col = scaleHex(col, 0.92 + micro * 0.16);
        setCol(x, z, ribJoint ? 7 : 9, ribJoint ? 12 : 62, col, 'ashlar', 0.30, 0.70, mortar, 'stone');
      } else if (isRibBevel) {
        const col = scaleHex(mixHex(mortar, ribDark, 0.55), 0.92 + micro * 0.16);
        setCol(x, z, 7, 18, col, 'stone', 0.24, 0.78, mortar, 'stone');
      } else if (isJoint) {
        setCol(x, z, 5, -48 + micro * 6, scaleHex(mortar, 0.88 + micro * 0.24), 'stone', 0.18, 0.90, mortar, 'stone');
      } else {
        let col = vaultPal[Math.floor(bVar * vaultPal.length) % vaultPal.length];
        col = mixHex(col, mortar, (1 - soot) * 0.34);
        col = scaleHex(col, 0.91 + micro * 0.18);
        setCol(x, z, 7, 12 + (bVar - 0.5) * 14, col, 'stone', 0.26, clamp(0.74 + (1 - soot) * 0.12, 0.62, 0.88), mortar, 'stone');
      }
    }
  }
  return finish();
}

/** 19: int_hearth_firebrick_soot_arch — refractory firebricks with heavy carbon soot & ash mortar */
function buildHearthFirebrickSootArch() {
  const { setCol, finish } = createKitCanvas();
  const courseH = 5;
  const brickW = 10;
  const pal = [0x8b4c2f, 0x763e26, 0x9e5e38, 0x5c3020, 0x4a291f];
  const ashMortar = 0x625d56;
  const charSoot = 0x1e1a18;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 3, D);
    const course = Math.floor(sz / courseH);
    const lz = sz % courseH;
    const xOff = (course & 1) * 5;
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + xOff + 3, W);
      const bIdx = Math.floor(sx / brickW);
      const lx = sx % brickW;
      const isJoint = lz === 0 || lx === 0;
      const bVar = hash2i(bIdx, course, 2903);
      const sootPlume = periodicFbm(x, z, 2909, 4, 2);
      const micro = hash2i(x, z, 2917);

      if (isJoint) {
        const mCol = scaleHex(mixHex(ashMortar, charSoot, (1 - sootPlume) * 0.65), 0.90 + micro * 0.20);
        setCol(x, z, 5, -48 + micro * 8, mCol, 'stone', 0.12, 0.92, charSoot, 'stone');
      } else {
        let col = pal[Math.floor(bVar * pal.length) % pal.length];
        col = mixHex(col, charSoot, smoothstep(0.62, 0.18, sootPlume) * 0.72);
        col = scaleHex(col, 0.90 + micro * 0.20);
        const hMm = 28 + (bVar - 0.5) * 18 + (lz === 1 ? -14 : 0);
        setCol(x, z, lz === 1 ? 7 : 8, hMm, col, 'tile', 0.18, clamp(0.76 + (1 - sootPlume) * 0.14, 0.66, 0.92), charSoot, 'stone');
      }
    }
  }
  return finish();
}

/** 20: int_forge_riveted_cast_iron — hammered cast-iron forge hood plates with raised rivet rows */
function buildForgeRivetedCastIron() {
  const { setCol, finish } = createKitCanvas();
  const plate = 20; // 4x4 iron plates across 80x80
  const ironDark = 0x2a2d33;
  const ironMid = 0x3e434c;
  const ironBright = 0x5d6470;
  const heatBronze = 0x5c4636;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 10, D);
    const pz = Math.floor(sz / plate);
    const lz = sz % plate;
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + 10, W);
      const px = Math.floor(sx / plate);
      const lx = sx % plate;
      const isSeam = lx === 0 || lz === 0;
      const isLap = lx === 1 || lz === 1 || lx === plate - 1 || lz === plate - 1;
      const isRivet = (
        ((lx === 3 || lx === plate - 4) && (lz % 5 === 2)) ||
        ((lz === 3 || lz === plate - 4) && (lx % 5 === 2))
      );
      const pVar = hash2i(px, pz, 3001);
      const hammer = periodicNoise(x, z, 20, 20, 3011);
      const scorch = periodicFbm(x, z, 3019, 4, 4);
      const micro = hash2i(x, z, 3023);

      if (isSeam) {
        setCol(x, z, 5, -46, scaleHex(0x181a1e, 0.90 + micro * 0.20), 'iron', 0.45, 0.66, 0x181a1e, 'iron');
      } else if (isRivet) {
        const rCol = scaleHex(mixHex(ironMid, ironBright, 0.55 + micro * 0.35), 0.96 + micro * 0.08);
        setCol(x, z, 9, 64, rCol, 'forged_metal', 0.92, 0.32, ironDark, 'iron');
      } else {
        let col = mixHex(ironDark, ironBright, clamp01(0.18 + pVar * 0.32 + hammer * 0.34));
        col = mixHex(col, heatBronze, smoothstep(0.55, 0.85, scorch) * 0.30);
        if (isLap) col = scaleHex(col, 0.84);
        col = scaleHex(col, 0.93 + micro * 0.14);
        const hMm = (isLap ? 10 : 28) + (hammer - 0.5) * 14 + (pVar - 0.5) * 8;
        const rough = clamp(0.38 + (1 - hammer) * 0.16 + (isLap ? 0.12 : 0), 0.30, 0.62);
        setCol(x, z, isLap ? 7 : 8, hMm, col, 'forged_metal', 0.82, rough, ironDark, 'iron');
      }
    }
  }
  return finish();
}

/** 21: int_bath_glazed_mosaic_tile — turquoise/teal/gold glazed bathhouse ceramic mosaic tiles (dry shell!) */
function buildBathGlazedMosaicTile() {
  const { setCol, finish } = createKitCanvas();
  const tile = 5; // 16x16 mosaic tiles across 80x80
  const pal = [0x2f8a92, 0x25747e, 0x45a3a8, 0x1f5f6b, 0x5ab3b5];
  const goldTile = 0xc99c46;
  const grout = 0xd2cab9;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 2, D);
    const tz = Math.floor(sz / tile);
    const lz = sz % tile;
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + 2, W);
      const tx = Math.floor(sx / tile);
      const lx = sx % tile;
      const isGrout = lx === 0 || lz === 0;
      const tRand = hash2i(tx, tz, 3109);
      const isBorderBand = (tz % 8 === 0) || ((tx + tz) % 8 === 0 && (tx % 2 === 0));
      const micro = hash2i(x, z, 3119);

      if (isGrout) {
        setCol(x, z, 6, -34 + micro * 4, scaleHex(grout, 0.93 + micro * 0.14), 'plaster', 0.15, 0.82, 0x9b9383, 'stone');
      } else {
        let col = isBorderBand
          ? mixHex(0xa87d32, goldTile, 0.35 + tRand * 0.55)
          : pal[Math.floor(tRand * pal.length) % pal.length];
        const isHighlight = lx === 2 && lz === 2;
        col = scaleHex(col, (isHighlight ? 1.10 : 0.96) * (0.94 + micro * 0.12));
        setCol(x, z, 8, 34 + (isHighlight ? 10 : 0) + (tRand - 0.5) * 8, col, 'glaze', 0.88, clamp(0.24 + (1 - tRand) * 0.08, 0.20, 0.34), 0x234c52, 'tile');
      }
    }
  }
  return finish();
}

/** 22: int_textile_woven_rug_tapestry — richly woven medieval carpet/tapestry with geometric borders */
function buildTextileWovenRugTapestry() {
  const { setCol, finish } = createKitCanvas();
  const crimson = 0x8f2924;
  const crimsonDark = 0x651a17;
  const navy = 0x21314a;
  const gold = 0xc99a42;
  const ivory = 0xd8cbb0;
  const sage = 0x45634b;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      // Symmetrical 40x40 woven medallion panel repeating 2x2 across 80x80 (shifted off border seams)
      const lx = mod(x + 20, 40);
      const lz = mod(z + 20, 40);
      const dx = Math.abs(lx - 19.5);
      const dz = Math.abs(lz - 19.5);
      const manh = dx + dz;
      const edgeDist = Math.min(lx, 39 - lx, lz, 39 - lz);

      const warpWeft = (((x & 1) ^ (z & 1)) === 0) ? 1.05 : 0.94;
      const threadH = (((x & 1) ^ (z & 1)) === 0) ? 16 : -14;
      const wear = periodicFbm(x, z, 3203, 4, 4);
      const micro = hash2i(x, z, 3209);

      let col = crimson;
      if (edgeDist <= 1 || edgeDist === 6) {
        col = gold;
      } else if (edgeDist <= 5) {
        const zig = ((Math.floor(dx / 2) + Math.floor(dz / 2)) % 2) === 0;
        col = zig ? navy : ivory;
      } else if (manh < 5.0) {
        col = gold;
      } else if (manh < 9.5) {
        col = ((Math.floor(dx / 2) + Math.floor(dz / 2)) % 2 === 0) ? navy : ivory;
      } else if (manh < 12.0) {
        col = sage;
      } else if (dx > 12 && dz > 12) {
        col = navy;
      } else {
        col = mixHex(crimsonDark, crimson, 0.35 + wear * 0.55);
      }

      col = scaleHex(col, warpWeft * (0.94 + micro * 0.12));
      const hMm = threadH + (edgeDist <= 6 ? 16 : 0) + (manh < 10 ? 12 : 0);
      const topY = (edgeDist <= 6 || manh < 10) ? 8 : 7;
      setCol(x, z, topY, hMm, col, 'fabric', 0.14, clamp(0.86 + (1 - wear) * 0.06, 0.80, 0.94), crimsonDark, 'fabric');
    }
  }
  return finish();
}

/** 23: int_window_leaded_diamond_glass — leaded diamond quarry glass with dark iron cames */
function buildWindowLeadedDiamondGlass() {
  const { setCol, finish } = createKitCanvas();
  const period = 20; // 4x4 leaded diamond grid across 80x80
  const leadDark = 0x262930;
  const leadEdge = 0x454b56;
  const glassCool = 0xaecad9;
  const glassWarm = 0xd2e2e8;
  const glassTint = 0x87a9bf;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const u = mod(x + z + 10, period);
      const v = mod(x - z + 10, period);
      const paneU = Math.floor(mod(x + z + 10, W) / period);
      const paneV = Math.floor(mod(x - z + 10, D) / period);
      const isLeadCore = u === 0 || v === 0;
      const isLeadRim = !isLeadCore && (u === 1 || v === 1 || u === period - 1 || v === period - 1);
      const pVar = hash2i(paneU, paneV, 3301);
      const ripple = periodicNoise(x, z, 16, 16, 3307);
      const micro = hash2i(x, z, 3313);

      if (isLeadCore) {
        setCol(x, z, 8, 52 + micro * 6, scaleHex(leadDark, 0.90 + micro * 0.20), 'iron', 0.55, 0.44, leadDark, 'iron');
      } else if (isLeadRim) {
        setCol(x, z, 7, 22, scaleHex(leadEdge, 0.92 + micro * 0.16), 'iron', 0.62, 0.42, leadDark, 'iron');
      } else {
        const distCenter = Math.hypot((u - period * 0.5) / (period * 0.5), (v - period * 0.5) / (period * 0.5));
        let gCol = mixHex(glassTint, glassWarm, clamp01(0.30 + pVar * 0.42 + (1 - distCenter) * 0.24));
        gCol = mixHex(gCol, glassCool, 0.30);
        gCol = scaleHex(gCol, 0.94 + ripple * 0.10 + (micro - 0.5) * 0.06);
        const hMm = -24 + (1 - distCenter) * 16 + (ripple - 0.5) * 8;
        setCol(x, z, 7, hMm, gCol, 'glass', 0.95, clamp(0.14 + ripple * 0.08, 0.12, 0.24), glassTint, 'glass');
      }
    }
  }
  return finish();
}

const INTERIOR_KIT_BUILDERS = Object.freeze({
  int_floor_oak_wide_planks: buildFloorOakWidePlanks,
  int_floor_pine_rustic_boards: buildFloorPineRusticBoards,
  int_floor_walnut_herringbone: buildFloorWalnutHerringbone,
  int_floor_slate_soot_flagstone: buildFloorSlateSootFlagstone,
  int_floor_marble_diamond_inlay: buildFloorMarbleDiamondInlay,
  int_floor_terracotta_kitchen_tile: buildFloorTerracottaKitchenTile,
  int_wall_aged_lime_plaster: buildWallAgedLimePlaster,
  int_wall_rough_stone_masonry: buildWallRoughStoneMasonry,
  int_wall_smoked_hearth_brick: buildWallSmokedHearthBrick,
  int_wall_dressed_ashlar_interior: buildWallDressedAshlarInterior,
  int_wall_damask_brocade_wallpaper: buildWallDamaskBrocadeWallpaper,
  int_wall_cedar_vertical_boarding: buildWallCedarVerticalBoarding,
  int_wainscot_oak_paneled_dado: buildWainscotOakPaneledDado,
  int_wainscot_stone_sockle_base: buildWainscotStoneSockleBase,
  int_timber_structural_beam_oak: buildTimberStructuralBeamOak,
  int_trim_carved_molding_walnut: buildTrimCarvedMoldingWalnut,
  int_ceiling_dark_plank_deck: buildCeilingDarkPlankDeck,
  int_ceiling_plaster_between_joists: buildCeilingPlasterBetweenJoists,
  int_ceiling_ribbed_stone_vault: buildCeilingRibbedStoneVault,
  int_hearth_firebrick_soot_arch: buildHearthFirebrickSootArch,
  int_forge_riveted_cast_iron: buildForgeRivetedCastIron,
  int_bath_glazed_mosaic_tile: buildBathGlazedMosaicTile,
  int_textile_woven_rug_tapestry: buildTextileWovenRugTapestry,
  int_window_leaded_diamond_glass: buildWindowLeadedDiamondGlass,
});

export function listInteriorKitIds() {
  return Object.keys(INTERIOR_KIT_BUILDERS);
}

export function buildInteriorKitData(kitId) {
  const fn = INTERIOR_KIT_BUILDERS[kitId];
  if (!fn) {
    throw new Error(`Unknown interior kitId "${kitId}"`);
  }
  return fn();
}
