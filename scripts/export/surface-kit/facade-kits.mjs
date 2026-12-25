/**
 * @file scripts/export/surface-kit/facade-kits.mjs
 * Cause-driven 80x80 @ 0.05m (4m x 4m) micro-voxel builders for the independent
 * 16-layer Building Facade, Wall, Urban Ground Extension & Geological Strata
 * Texture Kit Library (Batch L2-Tex, consumed by V5-13).
 *
 * Every builder produces:
 *   - 100% column coverage (6400/6400 columns on an 80x80x16 VoxelCraftGrid)
 *   - >= 12 distinct effective surface RGB shades driven by construction & geology
 *   - Seamless periodic wrap across X and Z (tile_xz, verified at 2x2)
 *   - Sub-voxel heightDeltaMm, wetnessHint, and roughnessHint for rich 320x320 PBR baking
 *   - Strictly canonical semantic materials (zero fluid placeholders, zero matte_voxel)
 */

import { VoxelCraftGrid } from '../../../src/core/VoxelCraftKernel.js';

export const FACADE_GRID_W = 80;
export const FACADE_GRID_D = 80;
export const FACADE_GRID_H = 16;
export const FACADE_VOXEL_SIZE_M = 0.05;

const W = FACADE_GRID_W;
const D = FACADE_GRID_D;
const H = FACADE_GRID_H;
const TWO_PI = Math.PI * 2;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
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

/**
 * Exact toroidal Voronoi cell evaluation over W x D for interlocking stone/rubble/fractures.
 */
function periodicVoronoi(x, z, cellsX, cellsZ, seed, jitter = 0.42) {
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
  const cr = clamp(Math.round(r), 0, 255);
  const cg = clamp(Math.round(g), 0, 255);
  const cb = clamp(Math.round(b), 0, 255);
  return (cr << 16) | (cg << 8) | cb;
}

function mixHex(hexA, hexB, t) {
  const k = clamp01(t);
  const r = ((hexA >> 16) & 255) * (1 - k) + ((hexB >> 16) & 255) * k;
  const g = ((hexA >> 8) & 255) * (1 - k) + ((hexB >> 8) & 255) * k;
  const b = (hexA & 255) * (1 - k) + (hexB & 255) * k;
  return rgbHex(r, g, b);
}

function scaleHex(hex, mul) {
  return rgbHex(
    ((hex >> 16) & 255) * mul,
    ((hex >> 8) & 255) * mul,
    (hex & 255) * mul
  );
}

function createKitCanvas() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: FACADE_VOXEL_SIZE_M });
  const total = W * D;
  const heightDeltaMm = new Float32Array(total);
  const wetnessHint = new Float32Array(total);
  const roughnessHint = new Float32Array(total);

  function setCol(x, z, topY, heightMm, color, mat, wetness, roughness, underColor = 0x3f3c37, underMat = 'stone') {
    const clampedTop = clamp(Math.round(topY), 1, H - 1);
    for (let y = 0; y < clampedTop; y += 1) {
      g.set(x, y, z, underColor, underMat);
    }
    g.set(x, clampedTop, z, color, mat);
    const idx = z * W + x;
    heightDeltaMm[idx] = clamp(heightMm, -118, 118);
    wetnessHint[idx] = clamp01(wetness);
    roughnessHint[idx] = clamp(roughness, 0.14, 0.96);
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

/**
 * Layer 0: facade_ashlar_dressed_limestone
 * Coursed running-bond dressed harbor limestone blocks with recessed lime mortar
 * joints, subtle chisel striation, gentle course-height variation, and chamfered arrises.
 */
function buildAshlarDressedLimestone() {
  const { setCol, finish } = createKitCanvas();
  // 8 courses summing strictly to 80 voxels for exact tile_xz wrap
  const courseHeights = [10, 10, 8, 12, 10, 8, 12, 10];
  const courseBlockWidths = [20, 16, 20, 20, 16, 20, 20, 16];
  const courseOffsets = [0, 8, 10, 4, 12, 0, 10, 4];

  const rowOfZ = new Int16Array(D);
  const localZOfZ = new Int16Array(D);
  const heightOfRow = new Int16Array(courseHeights.length);
  let cursor = 0;
  for (let r = 0; r < courseHeights.length; r += 1) {
    heightOfRow[r] = courseHeights[r];
    for (let k = 0; k < courseHeights[r]; k += 1) {
      rowOfZ[cursor] = r;
      localZOfZ[cursor] = k;
      cursor += 1;
    }
  }

  const limeCream = 0xcbc0ab;
  const limeBuff = 0xbdb098;
  const limeCool = 0xb0aaa0;
  const limeWarm = 0xc6b492;
  const limeWeath = 0x9b9384;
  const mortarCol = 0x7e776a;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 5, D);
    const r = rowOfZ[sz];
    const lz = localZOfZ[sz];
    const ch = heightOfRow[r];
    const bw = courseBlockWidths[r];
    const xOff = courseOffsets[r];
    const isBedJoint = lz === 0;
    const isTopArris = lz === 1;
    const isBotArris = lz === ch - 1;

    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + xOff + 5, W);
      const bIdx = Math.floor(sx / bw);
      const lx = sx % bw;
      const isHeadJoint = lx === 0;
      const isSideArris = lx === 1 || lx === bw - 1;

      const blockTone = hash2i(bIdx, r, 101);
      const blockWarm = hash2i(bIdx + 17, r + 9, 113);
      const blockDepth = (hash2i(bIdx + 5, r + 23, 127) - 0.5) * 14;
      const macroWeather = periodicFbm(x, z, 139, 4, 2);
      const rainStreak = periodicNoise(x, z, 16, 2, 149);
      const chisel = Math.sin((lz * 1.65) + (sx * 0.14) + blockTone * 6.0) * 0.5 + 0.5;
      const microGrain = hash2i(x, z, 163);

      let col = mixHex(limeBuff, limeCream, 0.25 + blockTone * 0.65);
      col = mixHex(col, blockWarm > 0.52 ? limeWarm : limeCool, 0.26);

      // Subtle rain-wash shading creeping down from horizontal bed joint
      const runoff = lz <= 3 ? (1 - lz / 4) * (0.35 + rainStreak * 0.45) : 0;
      if (runoff > 0.08) {
        col = mixHex(col, limeWeath, runoff * 0.45);
      }

      if (isBedJoint || isHeadJoint) {
        const mCol = mixHex(mortarCol, 0x6b6458, 0.25 + microGrain * 0.35 + (isBedJoint ? 0.12 : 0));
        setCol(x, z, 5, -44 + microGrain * 6, mCol, 'stone', 0.78, 0.88, mortarCol, 'stone');
      } else {
        const isArris = isTopArris || isBotArris || isSideArris;
        // Chisel-dressed striation relief across stone face
        const striationShade = 0.96 + chisel * 0.06;
        col = scaleHex(col, striationShade);
        col = mixHex(col, limeWeath, (1 - macroWeather) * 0.18);
        if (isArris) {
          col = scaleHex(col, isTopArris ? 1.03 : 0.91);
        }
        col = scaleHex(col, 0.96 + microGrain * 0.08);
        const hMm = (isArris ? 14 : 38) + blockDepth + (chisel - 0.5) * 6;
        const topY = isArris ? 7 : 8;
        const wet = clamp01(0.18 + runoff * 0.42 + (isArris ? 0.10 : 0));
        const rough = clamp(0.64 + (1 - blockTone) * 0.10 + (isArris ? 0.06 : 0) - runoff * 0.08, 0.52, 0.84);
        setCol(x, z, topY, hMm, col, 'ashlar', wet, rough, mortarCol, 'stone');
      }
    }
  }
  return finish();
}

/**
 * Layer 1: facade_ashlar_plinth_damp_moss
 * Heavy rusticated wall-base sockle (plinth) with drafted margins, darker rising-damp
 * bands, velvet mossy mortar crevices, and chalky salt-efflorescence specks.
 */
function buildAshlarPlinthDampMoss() {
  const { setCol, finish } = createKitCanvas();
  // 5 massive rusticated courses of 16 voxels (0.8m tall) x 4 blocks of 20 voxels (1.0m wide)
  const courseH = 16;
  const blockW = 20;

  const stoneLight = 0x908c84;
  const stoneMid = 0x76746e;
  const stoneDark = 0x595954;
  const dampSlate = 0x3b3f3c;
  const mossDeep = 0x314922;
  const mossMid = 0x4b6830;
  const mossBright = 0x64803d;
  const saltWhite = 0xcfc9bc;
  const mortarDeep = 0x3c3a34;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 8, D);
    const course = Math.floor(sz / courseH);
    const lz = sz % courseH;
    const xShift = (course & 1) * 10;

    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + xShift + 10, W);
      const bIdx = Math.floor(sx / blockW);
      const lx = sx % blockW;

      const blockVar = hash2i(bIdx, course, 211);
      const dampMacro = periodicFbm(x, z, 223, 4, 2);
      const mossCluster = periodicFbm(x, z, 239, 8, 8);
      const quarryFace = periodicNoise(x, z, 20, 10, 251);
      const saltNoise = periodicNoise(x, z, 40, 40, 263);
      const grain = hash2i(x, z, 271);

      const isBedJoint = lz === 0 || lz === courseH - 1;
      const isHeadJoint = lx === 0;
      const isDraftMargin = !isBedJoint && !isHeadJoint && (lz === 1 || lz === courseH - 2 || lx === 1 || lx === blockW - 1);

      // Rising damp hugs lower section of each rusticated course & surges organically with dampMacro
      const lowerBias = smoothstep(5, 14, lz);
      const dampLevel = clamp01(lowerBias * 0.72 + (1 - dampMacro) * 0.45);
      const nearJoint = isBedJoint || isHeadJoint || lz === 1 || lz === courseH - 2 || lx === 1;

      if (isBedJoint || isHeadJoint) {
        const hasMoss = mossCluster > 0.40 || (isBedJoint && mossCluster > 0.30);
        if (hasMoss) {
          const mCol = mixHex(mossDeep, mossBright, clamp01((mossCluster - 0.30) * 1.45 + grain * 0.25));
          setCol(x, z, 5, -46 + mossCluster * 18, scaleHex(mCol, 0.93 + grain * 0.14), 'foliage', 0.90, 0.86, mortarDeep, 'stone');
        } else {
          const jCol = mixHex(mortarDeep, dampSlate, 0.35 + grain * 0.3);
          setCol(x, z, 4, -62 + grain * 8, jCol, 'stone', 0.92, 0.72, mortarDeep, 'stone');
        }
      } else if (isDraftMargin) {
        // Chiselled flat margin around bold rock-faced boss
        let col = mixHex(stoneDark, stoneMid, 0.35 + blockVar * 0.5);
        col = mixHex(col, dampSlate, dampLevel * 0.58);
        // Moss creeping 1 voxel out of damp horizontal joints onto drafted border
        if ((lz === courseH - 2 || lz === 1) && mossCluster > 0.62) {
          const mCol = mixHex(mossDeep, mossMid, grain * 0.65);
          setCol(x, z, 6, -12, scaleHex(mCol, 0.94 + grain * 0.12), 'foliage', 0.86, 0.85, mortarDeep, 'stone');
        } else {
          col = scaleHex(col, 0.94 + grain * 0.12);
          setCol(x, z, 6, -6 + blockVar * 8, col, 'ashlar', 0.45 + dampLevel * 0.40, 0.74 - dampLevel * 0.22, mortarDeep, 'stone');
        }
      } else {
        // Protruding pillowed rock-faced rustication
        const nx = (lx - blockW * 0.5) / (blockW * 0.5 - 1.5);
        const nz = (lz - courseH * 0.5) / (courseH * 0.5 - 1.5);
        const pillow = clamp01(1.0 - (nx * nx * 0.55 + nz * nz * 0.65));
        const bossRelief = pillow * 44 + (quarryFace - 0.5) * 26;
        const topY = pillow > 0.42 && quarryFace > 0.42 ? 9 : 8;

        let col = mixHex(stoneDark, stoneLight, clamp01(0.28 + blockVar * 0.40 + pillow * 0.24 + (quarryFace - 0.5) * 0.18));
        col = mixHex(col, dampSlate, dampLevel * 0.62);

        // Salt-efflorescence mineral bloom concentrated organically in capillary damp zones
        const effBand = smoothstep(5, 8, lz) * (1 - smoothstep(10, 13, lz));
        const saltPatch = periodicNoise(x, z, 4, 4, 257);
        const isSalt = effBand > 0.35 && saltPatch > 0.56 && saltNoise > 0.66 && dampMacro > 0.34;
        if (isSalt) {
          col = mixHex(col, saltWhite, 0.45 + (saltNoise - 0.66) * 1.1);
        }

        // Occasional upper-boss lichen/moss speck if near damp crevice
        if (nearJoint && mossCluster > 0.74 && dampLevel > 0.55) {
          col = mixHex(col, mossMid, 0.55);
        }

        col = scaleHex(col, 0.94 + grain * 0.12);
        const wet = clamp01(0.22 + dampLevel * 0.65 - (isSalt ? 0.35 : 0));
        const rough = isSalt ? 0.90 : clamp(0.76 - dampLevel * 0.26 + (quarryFace - 0.5) * 0.08, 0.44, 0.88);
        setCol(x, z, topY, 20 + bossRelief, col, 'stone', wet, rough, mortarDeep, 'stone');
      }
    }
  }
  return finish();
}

/**
 * Layer 2: facade_rubble_fieldstone_mortar
 * Interlocking irregular fieldstone rubble masonry via anisotropic toroidal Voronoi
 * with wide recessed cream-grey lime mortar and flat dark-slate leveling wedges.
 */
function buildRubbleFieldstoneMortar() {
  const { setCol, finish } = createKitCanvas();
  const stonePalettes = [
    [0x6a6c68, 0x91918b], // grey granite
    [0x867056, 0xae9674], // warm ochre sandstone
    [0x978e7c, 0xb9b09c], // pale buff limestone
    [0x4b535c, 0x67717b], // dark blue-grey slate fieldstone
    [0x666058, 0x847d72], // weathered warm cobble
    [0x7c6957, 0x9e8873], // iron-tinted fieldstone
  ];
  const mortarBase = 0x867e70;
  const mortarDark = 0x5c554a;
  const slateWedgeDark = 0x3f464e;
  const slateWedgeLight = 0x5b646e;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      // Gentle periodic coordinate warp breaks straight Voronoi edges into organic cleaved stone
      const wx = x + (periodicNoise(x, z, 8, 8, 307) - 0.5) * 2.6;
      const wz = z + (periodicNoise(x, z, 8, 8, 317) - 0.5) * 1.8;
      // 10 wide x 16 tall cells -> horizontally bedded rubble stones (~40cm x 25cm)
      const v = periodicVoronoi(wx, wz, 10, 16, 331, 0.40);
      const cellHash = hash2i(v.cx, v.cz, 347);
      const cellDepth = (hash2i(v.cx + 11, v.cz + 7, 353) - 0.5) * 18;
      const weather = periodicFbm(x, z, 367, 4, 4);
      const wedgeField = periodicNoise(x, z, 16, 20, 383);
      const grain = hash2i(x, z, 397);

      const mortarWidth = 0.145 + (weather - 0.5) * 0.03;
      if (v.edgeDist < mortarWidth) {
        // Wide mortar bed with occasional thin flat slate leveling wedges (galleting)
        const isSlateWedge = v.edgeDist < 0.065 && wedgeField > 0.72;
        if (isSlateWedge) {
          const sCol = mixHex(slateWedgeDark, slateWedgeLight, 0.3 + grain * 0.55);
          setCol(x, z, 6, -16 + grain * 8, sCol, 'stone', 0.62, 0.76, mortarDark, 'stone');
        } else {
          const depthT = clamp01(1 - v.edgeDist / mortarWidth);
          let mCol = mixHex(mortarBase, mortarDark, depthT * 0.55 + (1 - weather) * 0.22);
          mCol = scaleHex(mCol, 0.94 + grain * 0.12);
          setCol(x, z, 6, -48 + (1 - depthT) * 16, mCol, 'plaster', 0.70, 0.88, mortarDark, 'stone');
        }
      } else {
        const pal = stonePalettes[Math.floor(cellHash * stonePalettes.length) % stonePalettes.length];
        const bevel = smoothstep(mortarWidth, mortarWidth + 0.18, v.edgeDist);
        const facetTilt = clamp01(0.5 - v.dz * 0.45 + v.dx * 0.20);
        let col = mixHex(pal[0], pal[1], clamp01(bevel * 0.45 + facetTilt * 0.45 + (weather - 0.5) * 0.25));
        if (bevel < 0.35) {
          // Slight lime mortar dusting clinging to outer rim of fieldstone
          col = mixHex(col, mortarBase, (1 - bevel / 0.35) * 0.24);
        }
        col = scaleHex(col, 0.93 + grain * 0.14);
        const hMm = 4 + bevel * 46 + cellDepth;
        const topY = bevel > 0.22 ? 7 : 6;
        setCol(x, z, topY, hMm, col, 'stone', 0.25 + (1 - bevel) * 0.35, 0.74 + (1 - bevel) * 0.08, mortarDark, 'stone');
      }
    }
  }
  return finish();
}

/**
 * Layer 3: facade_red_brick_flemish_bond
 * Authentic alternating stretcher (9 vox) / header (5 vox) Flemish-bond kiln brick
 * with recessed lime mortar joints, kiln-darkened headers, soot darkening, and edge chips.
 */
function buildRedBrickFlemishBond() {
  const { setCol, finish } = createKitCanvas();
  // 16 courses of 5 vox (4 vox brick + 1 vox bed mortar) = 80
  // 5 repeating Flemish units of 16 vox (9 stretcher + 1 mortar + 5 header + 1 mortar) = 80
  const courseH = 5;
  const unitW = 16;

  const stretcherPalette = [0xa24a36, 0xb2573f, 0x914130, 0xba6248, 0x863b2b];
  const headerPalette = [0x6e362c, 0x5c2f27, 0x7e3e30, 0x4f2a24, 0x8b4635];
  const clayChip = 0xc17353;
  const mortarCol = 0xb9ae9b;
  const mortarShadow = 0x8e8473;
  const sootCol = 0x352c28;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 3, D);
    const course = Math.floor(sz / courseH);
    const lz = sz % courseH;
    const isBedJoint = lz === 0;
    // Odd courses shift by +8 voxels so each header centers cleanly over the stretcher below
    const xShift = (course & 1) * 8;

    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + xShift + 4, W);
      const unitIdx = Math.floor(sx / unitW);
      const lx = sx % unitW;
      const isHeadJoint = lx === 9 || lx === 15;
      const isHeader = lx >= 10 && lx <= 14;
      const brickLocalX = isHeader ? lx - 10 : lx;
      const brickSpan = isHeader ? 5 : 9;
      const brickId = unitIdx * 2 + (isHeader ? 1 : 0);

      const bRand = hash2i(brickId, course, 409);
      const bKiln = hash2i(brickId + 31, course + 13, 421);
      const sootPlume = periodicFbm(x, z, 433, 4, 2);
      const chipRoll = hash2i(brickId + 7, course + 41, 443);
      const grain = hash2i(x, z, 457);

      const isCornerChip = !isBedJoint && !isHeadJoint && chipRoll > 0.84 &&
        ((brickLocalX === 0 && lz === 1) || (brickLocalX === brickSpan - 1 && lz === courseH - 1));

      if (isBedJoint || isHeadJoint) {
        let mCol = mixHex(mortarCol, mortarShadow, isBedJoint ? 0.38 : 0.25);
        if (sootPlume < 0.36) {
          mCol = mixHex(mCol, sootCol, (0.36 - sootPlume) * 1.1);
        }
        mCol = scaleHex(mCol, 0.94 + grain * 0.12);
        setCol(x, z, 5, -42 + grain * 8, mCol, 'plaster', 0.74, 0.88, mortarShadow, 'stone');
      } else if (isCornerChip) {
        const cCol = scaleHex(mixHex(clayChip, mortarShadow, 0.45), 0.93 + grain * 0.14);
        setCol(x, z, 6, -12, cCol, 'tile', 0.56, 0.82, mortarShadow, 'stone');
      } else {
        const pal = isHeader ? headerPalette : stretcherPalette;
        let col = pal[Math.floor(bRand * pal.length) % pal.length];
        // Slight warm/dark kiln gradient across individual brick face
        const faceGrad = brickLocalX / Math.max(1, brickSpan - 1);
        col = scaleHex(col, 0.94 + (bKiln - 0.5) * 0.18 + (faceGrad - 0.5) * 0.06);

        // Localized chimney/urban soot darkening plumes
        if (sootPlume < 0.38) {
          const sootAmt = smoothstep(0.38, 0.14, sootPlume) * 0.58;
          col = mixHex(col, sootCol, sootAmt);
        }

        // Crisp bevel darkening at bottom/top brick lip
        const isEdge = lz === 1 || lz === courseH - 1 || brickLocalX === 0 || brickLocalX === brickSpan - 1;
        if (lz === 1) col = scaleHex(col, 0.93);
        if (lz === courseH - 1) col = scaleHex(col, 1.04);

        col = scaleHex(col, 0.95 + grain * 0.10);
        const hMm = (isEdge ? 20 : 38) + (bKiln - 0.5) * 10;
        const topY = isEdge ? 7 : 8;
        const rough = isHeader ? (0.62 + (1 - bKiln) * 0.14) : (0.72 + (1 - bKiln) * 0.12);
        setCol(x, z, topY, hMm, col, 'tile', 0.24 + (isEdge ? 0.16 : 0), rough, mortarShadow, 'stone');
      }
    }
  }
  return finish();
}

/**
 * Layer 4: facade_half_timber_lime_plaster
 * Medieval oak post-and-beam timber framing with 45-degree diagonal corner braces,
 * wrought-iron peg/bracket accents, and troweled cream lime infill plaster.
 */
function buildHalfTimberLimePlaster() {
  const { setCol, finish } = createKitCanvas();
  const oakDark = 0x3b2a1d;
  const oakMid = 0x523b28;
  const oakLight = 0x674c35;
  const plasterCream = 0xded3bc;
  const plasterBright = 0xe7dec9;
  const plasterShade = 0xc3b59b;
  const plasterRain = 0xa99a80;
  const ironDark = 0x30343a;
  const ironLight = 0x545a63;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const grain = hash2i(x, z, 503);
      const trowelMacro = periodicFbm(x, z, 521, 4, 4);
      const trowelArc = Math.sin((x * 0.26 + Math.sin(z * 0.18) * 2.2) + trowelMacro * 3.0) * 0.5 + 0.5;
      const rainWash = periodicNoise(x, z, 16, 2, 541);

      // Horizontal beams wrap cleanly across z=0/79 (width 6: z=0..2 & 77..79) and mid-rail z=37..42
      const inTopBotRail = z < 3 || z >= 77;
      const inMidRail = z >= 37 && z <= 42;
      const inHorizBeam = inTopBotRail || inMidRail;

      // Vertical posts wrap cleanly across x=0/79 (width 6: x=0..2 & 77..79) and center post x=37..42
      const inOuterPost = x < 3 || x >= 77;
      const inCenterPost = x >= 37 && x <= 42;
      const inVertPost = inOuterPost || inCenterPost;

      // Four plaster sub-bays: x in [3..36] or [43..76], z in [3..36] or [43..76]
      const bayX = x < 40 ? x - 3 : x - 43; // 0..33 inside bay
      const bayZ = z < 40 ? z - 3 : z - 43; // 0..33 inside bay
      const isLeftHalf = x < 40;
      const isUpperHalf = z < 40;

      // Diagonal corner braces (4.5 voxels thick) spanning solidly joint-to-joint with zero floating ends
      let inBrace = false;
      if (!inHorizBeam && !inVertPost && bayX >= 0 && bayX <= 33 && bayZ >= 0 && bayZ <= 33) {
        if (isUpperHalf) {
          // Upper bays: symmetric V-braces connecting center post bottom-corner to outer post top-corner
          const dBrace = isLeftHalf
            ? Math.abs((33 - bayX) - bayZ)
            : Math.abs(bayX - bayZ);
          inBrace = dBrace <= 2.45;
        } else {
          // Lower bays: sturdy full-span knee-braces connecting outer post (mid-height) cleanly into mid-rail
          // Left bay: from (bayX=0, bayZ=20) to (bayX=20, bayZ=0); Right bay: mirrored (33-bayX)
          const bxSym = isLeftHalf ? bayX : (33 - bayX);
          const dKnee = Math.abs((bxSym + bayZ) - 21);
          inBrace = dKnee <= 2.45;
        }
      }

      // Iron peg/bracket accents at post-beam mortise intersections
      const isIronPeg = (
        ((x === 1 || x === 2 || x === 77 || x === 78) && (z === 1 || z === 78 || z === 39 || z === 40)) ||
        ((x === 39 || x === 40) && (z === 1 || z === 78 || z === 39 || z === 40)) ||
        (inBrace && (bayZ <= 2 || bayZ >= 31 || bayX <= 2 || bayX >= 31))
      );

      if (isIronPeg) {
        const iCol = mixHex(ironDark, ironLight, 0.35 + grain * 0.45);
        setCol(x, z, 9, 68, iCol, 'iron', 0.48, 0.42, oakDark, 'timber');
      } else if (inHorizBeam || inVertPost || inBrace) {
        // Anisotropic wood grain aligned along each beam's structural axis
        let grainWave;
        let isTimberEdge = false;
        if (inHorizBeam) {
          grainWave = periodicNoise(x, z, 4, 40, 557);
          isTimberEdge = z === 2 || z === 77 || z === 37 || z === 42;
        } else if (inVertPost) {
          grainWave = periodicNoise(x, z, 40, 4, 563);
          isTimberEdge = x === 2 || x === 77 || x === 37 || x === 42;
        } else {
          const diagU = mod(x + z, W);
          const diagV = mod(x - z, D);
          grainWave = periodicNoise(diagU, diagV, 20, 8, 571);
        }
        let tCol = mixHex(oakDark, oakLight, clamp01(0.20 + grainWave * 0.65 + (trowelMacro - 0.5) * 0.2));
        if (inHorizBeam && inVertPost) {
          tCol = mixHex(tCol, oakMid, 0.35);
        }
        if (isTimberEdge) {
          tCol = scaleHex(tCol, 0.86);
        }
        tCol = scaleHex(tCol, 0.94 + grain * 0.12);
        const hMm = (isTimberEdge ? 26 : 46) + (grainWave - 0.5) * 10;
        setCol(x, z, isTimberEdge ? 7 : 8, hMm, tCol, 'timber', 0.38, 0.78, oakDark, 'timber');
      } else {
        // Warm cream lime infill plaster recessed behind timber framing
        const distFromTopBeam = bayZ; // shadow/rain wash beneath horizontal rail
        const distFromEdge = Math.min(bayX, 33 - bayX, bayZ, 33 - bayZ);
        const edgeShadow = distFromEdge <= 1 ? 0.16 : 0;
        const dripWash = distFromTopBeam < 7 ? (1 - distFromTopBeam / 7) * (0.28 + rainWash * 0.38) : 0;

        let pCol = mixHex(plasterShade, plasterBright, clamp01(0.42 + trowelMacro * 0.38 + (trowelArc - 0.5) * 0.14));
        pCol = mixHex(pCol, plasterCream, 0.35);
        if (dripWash > 0.04) {
          pCol = mixHex(pCol, plasterRain, dripWash * 0.60);
        }
        if (edgeShadow > 0) {
          pCol = scaleHex(pCol, 1 - edgeShadow);
        }
        pCol = scaleHex(pCol, 0.96 + grain * 0.08);
        const hMm = -22 + (trowelArc - 0.5) * 8 - (distFromEdge === 0 ? 12 : 0);
        setCol(x, z, 6, hMm, pCol, 'plaster', 0.26 + dripWash * 0.45, 0.86 - dripWash * 0.10, plasterShade, 'plaster');
      }
    }
  }
  return finish();
}

/**
 * Layer 5: facade_chipped_plaster_exposed_stone
 * Weathered warm ochre/cream lime stucco showing realistic localized spalling & peeling
 * caused by rain runoff & splash, revealing underlying stone & brick masonry courses.
 */
function buildChippedPlasterExposedStone() {
  const { setCol, finish } = createKitCanvas();
  const stuccoWarm = 0xd7bb8c;
  const stuccoCream = 0xe2cca4;
  const stuccoOchre = 0xc5a26f;
  const stuccoStain = 0xa18762;
  const undercoatRim = 0xded8c9;
  const subStoneA = 0x847d72;
  const subStoneB = 0x6c665d;
  const subBrickA = 0x994f3a;
  const subBrickB = 0x7f4030;
  const subMortar = 0x524c43;

  for (let z = 0; z < D; z += 1) {
    const nz = mod(z + 18, D);
    for (let x = 0; x < W; x += 1) {
      const nx = mod(x + 12, W);
      const grain = hash2i(x, z, 601);
      // Elongated vertical runoff plumes + organic spall edge
      const runoffPlume = periodicNoise(nx, nz, 3, 2, 613);
      const spallMid = periodicNoise(nx, nz, 6, 4, 619);
      const spallDetail = periodicNoise(nx, nz, 16, 16, 631);
      const crackLine = Math.abs(periodicNoise(nx, nz, 8, 8, 643) - 0.5);
      const rainStreak = periodicNoise(nx, nz, 20, 2, 653);

      const spallField = runoffPlume * 0.48 + spallMid * 0.34 + spallDetail * 0.18;
      const isSpalledHole = spallField < 0.345;
      const isPeelRim = !isSpalledHole && spallField < 0.392;

      if (isSpalledHole) {
        // Underlying mixed stone & brick leveling courses revealed underneath chipped stucco
        const szM = mod(z + 4, D);
        const course = Math.floor(szM / 8);
        const lz = szM % 8;
        const isBrickCourse = (course % 3) === 1;
        const blockW = isBrickCourse ? 10 : 16;
        const sx = mod(x + 4 + (course & 1) * (blockW / 2), W);
        const bIdx = Math.floor(sx / blockW);
        const lx = sx % blockW;
        const isJoint = lz === 0 || lx === 0;
        const bVar = hash2i(bIdx, course, 661);

        if (isJoint) {
          const mCol = scaleHex(mixHex(subMortar, 0x564f45, grain * 0.35), 0.90 + grain * 0.12);
          setCol(x, z, 6, -60 + grain * 8, mCol, 'stone', 0.82, 0.88, subMortar, 'stone');
        } else if (isBrickCourse) {
          const bCol = scaleHex(mixHex(subBrickB, subBrickA, 0.20 + bVar * 0.65), 0.85 + grain * 0.14);
          setCol(x, z, 6, -24 + bVar * 12, bCol, 'tile', 0.56, 0.78, subMortar, 'stone');
        } else {
          const sCol = scaleHex(mixHex(subStoneB, subStoneA, 0.20 + bVar * 0.65), 0.86 + grain * 0.14);
          setCol(x, z, 7, -20 + bVar * 14, sCol, 'stone', 0.58, 0.80, subMortar, 'stone');
        }
      } else if (isPeelRim) {
        // Thin chalky pale lime undercoat edge where stucco has delaminated
        const rimT = (spallField - 0.345) / 0.047;
        let rCol = mixHex(undercoatRim, stuccoCream, rimT * 0.55);
        rCol = scaleHex(rCol, 0.95 + grain * 0.10);
        setCol(x, z, 7, 14 + rimT * 14, rCol, 'plaster', 0.44, 0.91, subMortar, 'stone');
      } else {
        // Intact weathered warm ochre/cream lime stucco with hairline cracks & rain stains
        const dampStain = clamp01((0.55 - runoffPlume) * 1.6) * (0.45 + rainStreak * 0.55);
        let pCol = mixHex(stuccoOchre, stuccoCream, clamp01(0.25 + spallMid * 0.55 + (spallDetail - 0.5) * 0.25));
        pCol = mixHex(pCol, stuccoWarm, 0.35);
        if (dampStain > 0.05) {
          pCol = mixHex(pCol, stuccoStain, dampStain * 0.55);
        }
        const isHairlineCrack = crackLine < 0.018 && spallField < 0.58;
        if (isHairlineCrack) {
          pCol = scaleHex(pCol, 0.78);
        }
        pCol = scaleHex(pCol, 0.96 + grain * 0.08);
        const hMm = (isHairlineCrack ? 22 : 46) + (spallDetail - 0.5) * 10;
        setCol(x, z, isHairlineCrack ? 7 : 8, hMm, pCol, 'plaster', 0.22 + dampStain * 0.48, 0.85 - dampStain * 0.12, subMortar, 'stone');
      }
    }
  }
  return finish();
}

/**
 * Layer 6: facade_vertical_weathered_timber_planks
 * Vertical tongue-and-groove harbor cedar/oak siding with wood-grain relief,
 * plank gaps, staggered butt-joints, iron nail rows, and downward rain/tannin streaking.
 */
function buildVerticalWeatheredTimberPlanks() {
  const { setCol, finish } = createKitCanvas();
  // 10 vertical planks of 8 voxels (0.40m) = 80
  const plankW = 8;
  const cedarWarm = 0x8d6746;
  const cedarMid = 0x755539;
  const cedarDark = 0x59402b;
  const seaSilver = 0x7c7468;
  const grooveDark = 0x2e2218;
  const ironNail = 0x32363c;
  const tanninStreak = 0x3f2e22;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + 4, W);
      const pIdx = Math.floor(sx / plankW);
      const lx = sx % plankW;
      // Staggered horizontal plank end-joint per plank
      const buttZ = (Math.floor(hash2i(pIdx, 3, 701) * 4) * 20 + 10) % D;
      const segIdx = z >= buttZ ? 1 : 0;
      const pTone = hash2i(pIdx, segIdx + 11, 709);
      const pSilver = hash2i(pIdx + 17, segIdx + 5, 719);
      const pHeightOff = (hash2i(pIdx + 3, segIdx + 19, 727) - 0.5) * 16;

      const isVertGap = lx === 0;
      const isButtGap = z === buttZ;
      const isChamfer = lx === 1 || lx === plankW - 1;

      // Elongated vertical cedar wood-grain fibers & occasional knot whorl
      const fiber = periodicNoise(x, z, 40, 4, 733);
      const fineGrain = Math.sin((lx * 2.1 + periodicNoise(x, z, 8, 4, 743) * 4.5) + pTone * 6.0) * 0.5 + 0.5;
      const knotField = periodicNoise(x, z, 10, 8, 751);
      const weatherBand = periodicFbm(x, z, 761, 4, 2);
      const grain = hash2i(x, z, 773);

      // Horizontal batten nail rows at z=20 and z=60, two wrought-iron nails per plank
      const nailRowA = 20;
      const nailRowB = 60;
      const isNailX = lx === 2 || lx === 6;
      const isNailHead = isNailX && (z === nailRowA || z === nailRowB);

      // Causal iron-tannin / rainwater dark streak running straight down beneath each nail head
      const dzA = mod(z - nailRowA, D);
      const dzB = mod(z - nailRowB, D);
      const streakDist = Math.min(dzA, dzB);
      const nailStreak = (isNailX && streakDist >= 1 && streakDist <= 14)
        ? (1 - streakDist / 15) * 0.65
        : 0;

      if (isVertGap || isButtGap) {
        const gCol = scaleHex(grooveDark, 0.90 + grain * 0.20);
        setCol(x, z, 5, -48 + grain * 6, gCol, 'timber', 0.82, 0.88, grooveDark, 'timber');
      } else if (isNailHead) {
        const nCol = mixHex(ironNail, 0x525861, 0.3 + grain * 0.45);
        setCol(x, z, 9, 64, nCol, 'iron', 0.55, 0.44, cedarDark, 'timber');
      } else {
        let col = mixHex(cedarDark, cedarWarm, clamp01(0.22 + pTone * 0.50 + fiber * 0.22));
        col = mixHex(col, cedarMid, 0.25);
        // Sea-air silvered cedar weathering
        const silverAmt = clamp01(pSilver * 0.48 + (weatherBand - 0.42) * 0.55);
        col = mixHex(col, seaSilver, silverAmt * 0.55);
        // Subtle vertical grain lines & dark knot
        col = scaleHex(col, 0.93 + fineGrain * 0.13);
        if (knotField > 0.88 && lx >= 2 && lx <= 5) {
          col = mixHex(col, cedarDark, 0.60);
        }
        if (nailStreak > 0.04) {
          col = mixHex(col, tanninStreak, nailStreak);
        }
        if (isChamfer) {
          col = scaleHex(col, lx === 1 ? 0.90 : 1.05);
        }
        col = scaleHex(col, 0.95 + grain * 0.10);
        const hMm = (isChamfer ? 16 : 40) + pHeightOff + (fineGrain - 0.5) * 8;
        const topY = isChamfer ? 7 : 8;
        const wet = clamp01(0.24 + nailStreak * 0.55 + (isChamfer ? 0.14 : 0));
        const rough = clamp(0.76 + (1 - fiber) * 0.08 - nailStreak * 0.14, 0.56, 0.90);
        setCol(x, z, topY, hMm, col, 'timber', wet, rough, cedarDark, 'timber');
      }
    }
  }
  return finish();
}

/**
 * Layer 7: facade_stone_quoin_cornice_band
 * Architectural horizontal stringcourse / dentil cornice trim + chamfered alternating
 * long-short corner quoin blocks for floor dividers and retaining wall caps.
 */
function buildStoneQuoinCorniceBand() {
  const { setCol, finish } = createKitCanvas();
  const trimBright = 0xd6cebf;
  const trimLight = 0xc7beb0;
  const trimMid = 0xb0a797;
  const trimShadow = 0x888072;
  const recessDark = 0x625c51;
  const wallField = 0xa99f8e;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const grain = hash2i(x, z, 809);
      const weather = periodicFbm(x, z, 821, 4, 4);
      const rainWash = periodicNoise(x, z, 16, 2, 829);

      let topY = 7;
      let hMm = 18;
      let mat = 'ashlar';
      let col = trimLight;
      let wet = 0.24;
      let rough = 0.66;

      if (z >= 6 && z <= 15) {
        // Upper moulded stringcourse / cornice band with carved dentils & drip soffit
        const sxC = mod(x + 10, W);
        const blockIdx = Math.floor(sxC / 20);
        const lx = sxC % 20;
        const bVar = hash2i(blockIdx, 1, 839);
        if (z <= 8) {
          // Projecting cornice crown cap
          const isJoint = lx === 0;
          topY = isJoint ? 7 : 9;
          hMm = isJoint ? 18 : (72 - (z - 6) * 4);
          col = isJoint ? recessDark : mixHex(trimLight, trimBright, 0.45 + bVar * 0.45);
          if (z === 6) col = scaleHex(col, 1.05);
          wet = isJoint ? 0.68 : 0.20;
        } else if (z <= 11) {
          // Carved repeating dentil block row (period 5: 3 vox dentil + 2 vox deep slot, shifted +1 so x=0/79 match inside dentil)
          const isDentil = (mod(x + 1, 5)) < 3;
          if (isDentil) {
            topY = 8;
            hMm = 48;
            col = mixHex(trimMid, trimBright, 0.35 + bVar * 0.45);
            wet = 0.24;
          } else {
            topY = 6;
            hMm = -48;
            mat = 'stone';
            col = mixHex(recessDark, trimShadow, 0.25);
            wet = 0.72;
            rough = 0.82;
          }
        } else if (z <= 13) {
          // Deep recessed shadow drip throat beneath cornice
          topY = 6;
          hMm = -44;
          mat = 'stone';
          col = mixHex(recessDark, trimShadow, 0.32 + rainWash * 0.15);
          wet = 0.70;
          rough = 0.80;
        } else {
          // Lower astragal fillet moulding
          const isJoint = lx === 0;
          topY = isJoint ? 6 : 7;
          hMm = isJoint ? -14 : 26;
          col = isJoint ? recessDark : mixHex(trimMid, trimLight, 0.4 + bVar * 0.4);
        }
      } else if (z >= 60 && z <= 73) {
        // Lower belt course / floor divider sill band
        const blockIdx = Math.floor(mod(x + 10, W) / 20);
        const lx = mod(x + 10, W) % 20;
        const bVar = hash2i(blockIdx, 9, 853);
        const isJoint = lx === 0;
        if (z <= 63) {
          // Projecting beveled sill cap
          topY = isJoint ? 7 : 9;
          hMm = isJoint ? 12 : (z === 60 ? 58 : 70);
          col = isJoint ? recessDark : mixHex(trimLight, trimBright, 0.40 + bVar * 0.50);
        } else if (z <= 69) {
          // Dressed frieze course with recessed central channel
          const isChannel = z === 66 || z === 67;
          topY = isJoint || isChannel ? 6 : 8;
          hMm = isJoint ? -28 : isChannel ? 2 : 38;
          col = isJoint ? recessDark : isChannel ? trimShadow : mixHex(trimMid, trimLight, 0.35 + bVar * 0.5);
        } else {
          // Shadowed lower drip overhang
          topY = 6;
          hMm = -36;
          mat = 'stone';
          col = mixHex(recessDark, trimShadow, 0.38);
          wet = 0.68;
          rough = 0.80;
        }
      } else if (z >= 16 && z <= 59) {
        // Middle zone: alternating long-short chamfered corner quoins framing dressed ashlar bay
        const qCourse = Math.floor((z - 16) / 11); // 4 quoin courses of 11 vox (44 vox total)
        const lz = (z - 16) % 11;
        const isLongQuoin = (qCourse & 1) === 0;
        const quoinReach = isLongQuoin ? 22 : 14;
        const inLeftQuoin = x < quoinReach;
        const inRightQuoin = x >= W - quoinReach;

        if (inLeftQuoin || inRightQuoin) {
          const qx = inLeftQuoin ? x : (W - 1 - x);
          // Match tone across the wrapped pier join (x=0 and x=79 share the same quoin stone)
          const qVar = hash2i(3, qCourse, 863);
          const isQJoint = lz === 0 || qx === quoinReach - 1;
          const isQChamfer = !isQJoint && (lz === 1 || lz === 10 || qx === quoinReach - 2);
          if (isQJoint) {
            topY = 6;
            hMm = -38;
            mat = 'stone';
            col = recessDark;
            wet = 0.72;
            rough = 0.84;
          } else {
            topY = isQChamfer ? 8 : 9;
            hMm = (isQChamfer ? 34 : 62) + (qVar - 0.5) * 10;
            col = mixHex(trimMid, trimBright, 0.35 + qVar * 0.52);
            if (isQChamfer) {
              col = scaleHex(col, lz === 1 ? 1.05 : 0.89);
            }
            wet = 0.22;
            rough = 0.62;
          }
        } else {
          // Recessed smooth dressed ashlar wall panel between quoin piers
          const sxA = mod(x + 8, W);
          const bx = Math.floor(sxA / 16);
          const lx = sxA % 16;
          const isJoint = lz === 0 || lx === 0;
          const bVar = hash2i(bx, qCourse + 17, 877);
          if (isJoint) {
            topY = 6;
            hMm = -34;
            mat = 'stone';
            col = mixHex(recessDark, trimShadow, 0.3);
            wet = 0.66;
          } else {
            topY = 7;
            hMm = 10 + (bVar - 0.5) * 8;
            col = mixHex(wallField, trimLight, 0.25 + bVar * 0.45);
            wet = 0.28;
          }
        }
      } else {
        // Seamless top/bottom ashlar transition bands (z=0..5 and z=74..79 wrap into one 12-vox course)
        const wz = mod(z + 6, 12);
        const sxA = mod(x + 8, W);
        const bx = Math.floor(sxA / 16);
        const lx = sxA % 16;
        const isJoint = wz === 0 || lx === 0;
        const bVar = hash2i(bx, 29, 887);
        if (isJoint) {
          topY = 6;
          hMm = -34;
          mat = 'stone';
          col = mixHex(recessDark, trimShadow, 0.25);
          wet = 0.66;
        } else {
          topY = 7;
          hMm = 14 + (bVar - 0.5) * 8;
          col = mixHex(wallField, trimLight, 0.30 + bVar * 0.45);
          wet = 0.26;
        }
      }

      col = mixHex(col, trimShadow, (1 - weather) * 0.14);
      col = scaleHex(col, 0.95 + grain * 0.10);
      setCol(x, z, topY, hMm, col, mat, wet, rough, recessDark, 'stone');
    }
  }
  return finish();
}

/**
 * Layer 8: facade_slate_roof_shingles_layered
 * Overlapping directional fish-scale / stepped Cornish slate roof shingles with
 * crisp shadowed overhang lips, mineral hue variation, and pale lichen edges.
 */
function buildSlateRoofShinglesLayered() {
  const { setCol, finish } = createKitCanvas();
  // 10 overlapping courses of 8 vox (0.40m) x 10 shingles across of 8 vox (half-staggered)
  const courseH = 8;
  const shingleW = 8;
  const slatePal = [0x4c5560, 0x59626e, 0x414954, 0x53525f, 0x626b75, 0x475056];
  const shadowUnder = 0x282e36;
  const lichenLight = 0x8c9963;
  const lichenDark = 0x677549;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 4, D);
    const course = Math.floor(sz / courseH);
    const lz = sz % courseH;
    const xShift = (course & 1) * 4;

    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + xShift + 4, W);
      const colIdx = Math.floor(sx / shingleW);
      const lx = sx % shingleW;

      // Rounded fish-scale / scalloped tip profile at bottom corners (lz === 6..7)
      const dxTip = Math.abs(lx - 3.5);
      const isCornerCut = (lz === 7 && dxTip > 2.2) || (lz === 6 && dxTip > 3.2);

      // If cut away at fish-scale scallop corner, expose the shadowed shingle course underneath
      const effCourse = isCornerCut ? mod(course + 1, 10) : course;
      const effShift = (effCourse & 1) * 4;
      const effSx = mod(x + effShift + 4, W);
      const effCol = Math.floor(effSx / shingleW);
      const effLx = effSx % shingleW;

      const sRand = hash2i(effCol, effCourse, 907);
      const sTilt = (hash2i(effCol + 13, effCourse + 7, 919) - 0.5) * 10;
      const lichenField = periodicFbm(x, z, 929, 8, 8);
      const grain = hash2i(x, z, 941);

      const isSideGap = !isCornerCut && lx === 0;
      const isUnderShadow = isCornerCut || lz === 0;
      const isLipEdge = !isCornerCut && (lz === 7 || (lz === 6 && dxTip > 2.2));

      let baseCol = slatePal[Math.floor(sRand * slatePal.length) % slatePal.length];
      // Vertical riven-slate cleavage streaks
      const riven = periodicNoise(x, z, 40, 8, 953);
      baseCol = scaleHex(baseCol, 0.93 + riven * 0.14);

      if (isUnderShadow) {
        // Deep crisp overhang shadow cast by the upper shingle lip
        const uCol = scaleHex(mixHex(shadowUnder, baseCol, isCornerCut ? 0.28 : 0.38), 0.94 + grain * 0.12);
        setCol(x, z, 5, -46 + (isCornerCut ? -6 : 4), uCol, 'stone', 0.80, 0.72, shadowUnder, 'stone');
      } else if (isSideGap) {
        const gCol = scaleHex(mixHex(shadowUnder, baseCol, 0.35), 0.94 + grain * 0.12);
        setCol(x, z, 6, -24, gCol, 'stone', 0.76, 0.74, shadowUnder, 'stone');
      } else {
        // Shingle slopes outward from lz=1 (tucked under upper lip) to lz=7 (projecting overhang)
        const slopeT = (lz - 1) / 6;
        let col = mixHex(scaleHex(baseCol, 0.82), scaleHex(baseCol, 1.12), slopeT);
        if (isLipEdge) {
          col = scaleHex(col, 1.07);
        }

        // Sheltered lichen tufts growing near upper shaded overlap line (lz = 1..3)
        const hasLichen = lz >= 1 && lz <= 3 && lichenField > 0.67 && effLx > 0;
        let mat = 'tile';
        let rough = 0.56 + (1 - slopeT) * 0.10;
        let wet = 0.30 + (1 - slopeT) * 0.38;
        if (hasLichen) {
          mat = 'foliage';
          col = mixHex(lichenDark, lichenLight, clamp01((lichenField - 0.67) * 3.0 + grain * 0.3));
          rough = 0.86;
          wet = 0.45;
        }

        col = scaleHex(col, 0.95 + grain * 0.10);
        const hMm = -10 + slopeT * 62 + sTilt;
        const topY = slopeT > 0.55 ? 8 : 7;
        setCol(x, z, topY, hMm, col, mat, wet, rough, shadowUnder, 'stone');
      }
    }
  }
  return finish();
}

/**
 * Layer 9: facade_terracotta_barrel_roof_tiles
 * Curved Mediterranean/harbor clay barrel roof tiles (imbrex ridges & tegula valleys)
 * with alternating ridge/valley shadows, overlapping courses, and sun-bleached gradient.
 */
function buildTerracottaBarrelRoofTiles() {
  const { setCol, finish } = createKitCanvas();
  // 8 vertical barrel columns of 10 voxels x 8 overlapping courses of 10 voxels = 80x80
  const colW = 10;
  const courseH = 10;

  const claySunBleach = 0xd6895e;
  const clayBright = 0xc66f46;
  const clayMid = 0xab5635;
  const clayRusset = 0x8e4229;
  const valleyDark = 0x5c2d1e;
  const kilnBloom = 0xc9a585;

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 5, D);
    const course = Math.floor(sz / courseH);
    const lz = sz % courseH;
    const isStepShadow = lz === 0;
    const isStepLip = lz === courseH - 1;

    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + 4, W);
      const barrelCol = Math.floor(sx / colW);
      const lx = sx % colW;
      const tileVar = hash2i(barrelCol, course, 1009);
      const bleachVar = hash2i(barrelCol + 19, course + 7, 1019);
      const weather = periodicFbm(x, z, 1031, 4, 4);
      const grain = hash2i(x, z, 1039);

      // lx 1..6 = convex arched ridge cap (imbrex); lx 7..9 & 0 = concave drainage valley (tegula)
      const isRidge = lx >= 1 && lx <= 6;
      const slopeStep = lz / (courseH - 1);

      if (isRidge) {
        // Sinusoidal barrel arch curve across 6 voxels (peaking at lx = 3.5)
        const archU = (lx - 0.5) / 6.0; // (0..1)
        const archSin = Math.sin(archU * Math.PI); // 0.25 at edges -> 1.0 at crown
        const heightMm = (isStepShadow ? -18 : 12) + archSin * 62 + slopeStep * 14 + (tileVar - 0.5) * 8;
        const topY = isStepShadow ? 6 : (archSin > 0.72 ? 9 : 8);

        let col = mixHex(clayRusset, clayBright, clamp01(0.20 + tileVar * 0.50 + archSin * 0.35));
        // Sun-bleached apricot highlight along exposed ridge crowns
        if (archSin > 0.75) {
          col = mixHex(col, claySunBleach, (archSin - 0.75) * 1.6 * (0.45 + bleachVar * 0.55));
        }
        // Occasional pale mineral kiln bloom
        if (weather > 0.70 && archSin > 0.6) {
          col = mixHex(col, kilnBloom, (weather - 0.70) * 0.9);
        }
        // Crisp directional overlap shadow under upper barrel lip
        if (isStepShadow) {
          col = scaleHex(col, 0.58);
        } else if (lz === 1) {
          col = scaleHex(col, 0.84);
        } else if (isStepLip) {
          col = scaleHex(col, 1.08);
        }
        // Subtle cylindrical side shading along barrel curve
        col = scaleHex(col, 0.84 + archSin * 0.22);
        col = scaleHex(col, 0.95 + grain * 0.10);

        const wet = clamp01(0.16 + (1 - archSin) * 0.35 + (isStepShadow ? 0.25 : 0));
        const rough = clamp(0.60 + (1 - archSin) * 0.14 + (bleachVar - 0.5) * 0.08, 0.48, 0.82);
        setCol(x, z, topY, heightMm, col, 'tile', wet, rough, valleyDark, 'tile');
      } else {
        // Concave shadowed valley trough (tegula) channeling rainwater down the roof
        const vPos = lx === 0 ? 0.5 : (lx - 6.5) / 3.0; // trough center around lx=8
        const troughDepth = Math.sin(clamp01(vPos) * Math.PI);
        const heightMm = -46 - troughDepth * 14 + slopeStep * 10 - (isStepShadow ? 14 : 0);
        const topY = isStepShadow ? 4 : 5;

        let col = mixHex(valleyDark, clayMid, clamp01(0.28 + tileVar * 0.28 - troughDepth * 0.22));
        if (isStepShadow) {
          col = scaleHex(col, 0.65);
        }
        col = scaleHex(col, 0.93 + grain * 0.14);
        setCol(x, z, topY, heightMm, col, 'tile', 0.78 + troughDepth * 0.16, 0.72, valleyDark, 'tile');
      }
    }
  }
  return finish();
}

/**
 * Layer 10: ext_plaza_fan_cobble_medallion
 * Interlocking European fan-arch (Bogenpflaster) porphyry & granite paving setts
 * with cream limestone border arcs, worn crown polish, and sandy grit joints.
 */
function buildPlazaFanCobbleMedallion() {
  const { setCol, finish } = createKitCanvas();
  // Periodic staggered lattice of 8 overlapping fan arches across 80x80 (spacing 40 in X, 20 in Z)
  const fanCenters = [];
  for (let row = -1; row <= 5; row += 1) {
    const cz = row * 20 + 7;
    const xOff = (mod(row, 2) === 1) ? 30 : 10;
    for (let col = -1; col <= 3; col += 1) {
      fanCenters.push({ cx: col * 40 + xOff, cz, row, col });
    }
  }

  const porphyryDark = 0x6b4d50;
  const porphyryLight = 0x8c6767;
  const graniteDark = 0x6c7178;
  const graniteLight = 0x8d9298;
  const limestoneKey = 0xa9a295;
  const limestoneLight = 0xbcb5a6;
  const sandJoint = 0x867b67;
  const sandDark = 0x645b4b;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const wearMacro = periodicFbm(x, z, 1103, 4, 4);
      const grain = hash2i(x, z, 1117);

      // Select overlapping fan center: fans arch upward (-Z) with radius R=24; lower fans (larger cz) overlap upper ones
      let chosen = null;
      let chosenR = 0;
      let chosenAngle = 0;

      for (let i = 0; i < fanCenters.length; i += 1) {
        const fc = fanCenters[i];
        const dx = x - fc.cx;
        const dz = fc.cz - z; // positive upward into arch
        if (dz < -2 || dz > 25) continue;
        const r = Math.hypot(dx, dz);
        if (r <= 24.2 && (!chosen || fc.cz > chosen.cz || (fc.cz === chosen.cz && r < chosenR))) {
          chosen = fc;
          chosenR = r;
          chosenAngle = Math.atan2(dz, dx); // 0..PI across fan arch
        }
      }

      // Fallback to nearest fan center if outside arch radius
      if (!chosen) {
        let bestD = 1e9;
        for (let i = 0; i < fanCenters.length; i += 1) {
          const fc = fanCenters[i];
          const d = Math.hypot(x - fc.cx, z - fc.cz);
          if (d < bestD) {
            bestD = d;
            chosen = fc;
            chosenR = d;
            chosenAngle = Math.atan2(fc.cz - z, x - fc.cx);
          }
        }
      }

      // Concentric cobble rings (5 voxels thick) subdivided into arc-matched setts
      const ringW = 4.8;
      const ringIdx = Math.floor(chosenR / ringW);
      const localR = chosenR - ringIdx * ringW;
      const ringRadiusMid = (ringIdx + 0.5) * ringW;
      const segCount = Math.max(4, Math.round((Math.PI * ringRadiusMid) / 4.6));
      const normAng = clamp01(chosenAngle / Math.PI);
      const segFloat = normAng * segCount;
      const segIdx = Math.floor(segFloat);
      const localSeg = segFloat - segIdx;

      const isOuterArch = ringIdx >= 4;
      const isRadialJoint = localR < 0.85 || localR > ringW - 0.55;
      const isAngularJoint = localSeg < 0.14 || localSeg > 0.86;
      const isJoint = isRadialJoint || isAngularJoint;

      // Wrap-safe deterministic hash per sett (mod center coords into 80x80 domain)
      const wrapCx = mod(chosen.cx, W);
      const wrapCz = mod(chosen.cz, D);
      const settVar = hash2i(wrapCx * 13 + segIdx, wrapCz * 7 + ringIdx, 1129);
      const polish = smoothstep(0.35, 0.78, wearMacro);

      if (isJoint) {
        const jCol = scaleHex(mixHex(sandDark, sandJoint, 0.35 + grain * 0.45), 0.94 + grain * 0.12);
        setCol(x, z, 6, -38 + grain * 8, jCol, 'sand', 0.72, 0.90, sandDark, 'stone');
      } else {
        // Crown doming inside each individual cobble sett
        const crR = 1 - Math.abs((localR / ringW) - 0.5) * 2;
        const crA = 1 - Math.abs(localSeg - 0.5) * 2;
        const dome = clamp01(crR * 0.65 + crA * 0.65);

        let mat = 'stone';
        let col;
        if (isOuterArch) {
          // Pale dressed limestone/granite keystone border framing every fan medallion
          mat = 'ashlar';
          col = mixHex(limestoneKey, limestoneLight, 0.25 + settVar * 0.65);
        } else if ((ringIdx % 2) === 1) {
          // Crimson-plum porphyry inner arc band
          col = mixHex(porphyryDark, porphyryLight, 0.20 + settVar * 0.70);
        } else {
          // Silver-grey highland granite fan setts
          col = mixHex(graniteDark, graniteLight, 0.20 + settVar * 0.70);
        }

        // Smooth foot/cart wear brightens crowns slightly and lowers roughness
        col = scaleHex(col, 0.90 + dome * 0.14 + polish * 0.06);
        col = scaleHex(col, 0.95 + grain * 0.10);
        const hMm = 14 + dome * 34 + (settVar - 0.5) * 10;
        const topY = 7;
        const rough = clamp(0.68 - polish * 0.18 - dome * 0.08, 0.44, 0.80);
        setCol(x, z, topY, hMm, col, mat, 0.22 + (1 - dome) * 0.28, rough, sandDark, 'stone');
      }
    }
  }
  return finish();
}

/**
 * Layer 11: ext_retaining_cyclopean_buttress_stone
 * Massive battered harbor retaining masonry with horizontal levelling tie-courses,
 * stone-framed drainage weep-slots, and vertical tidal/rain algae drip patina.
 */
function buildRetainingCyclopeanButtressStone() {
  const { setCol, finish } = createKitCanvas();
  const tieLight = 0x99958c;
  const tieMid = 0x807d76;
  const blockLight = 0x7a7c7d;
  const blockMid = 0x64686b;
  const blockDark = 0x4f5357;
  const mortarDeep = 0x383a3c;
  const weepInterior = 0x222426;
  const algaeDark = 0x354b2a;
  const algaeMid = 0x486237;

  // Two recessed stone-framed rectangular drainage weep-slots
  const weeps = [
    { x0: 17, x1: 22, z0: 16, z1: 23 },
    { x0: 57, x1: 62, z0: 56, z1: 63 },
  ];

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const grain = hash2i(x, z, 1201);
      const weather = periodicFbm(x, z, 1213, 4, 2);
      const rockSplit = periodicNoise(x, z, 16, 16, 1229);

      // Compute causal rainwater/algae drip plume running straight downward below each weep-slot
      let dripIntensity = 0;
      let inWeepHole = false;
      let inWeepFrame = false;
      for (let i = 0; i < weeps.length; i += 1) {
        const wp = weeps[i];
        if (x >= wp.x0 && x <= wp.x1 && z >= wp.z0 && z <= wp.z1) {
          inWeepHole = true;
        } else if (x >= wp.x0 - 2 && x <= wp.x1 + 2 && z >= wp.z0 - 2 && z <= wp.z1 + 2) {
          inWeepFrame = true;
        }
        const dzBelow = mod(z - wp.z1, D);
        if (dzBelow >= 1 && dzBelow <= 22 && x >= wp.x0 - 2 && x <= wp.x1 + 2) {
          const cx = (wp.x0 + wp.x1) * 0.5;
          const halfW = (wp.x1 - wp.x0) * 0.5 + 1.8;
          const horizFade = clamp01(1 - Math.abs(x - cx) / halfW);
          const vertFade = clamp01(1 - dzBelow / 23);
          dripIntensity = Math.max(dripIntensity, horizFade * vertFade * (0.65 + weather * 0.5));
        }
      }

      if (inWeepHole) {
        // Deep dry recessed stone drainage weep opening
        const wCol = scaleHex(weepInterior, 0.90 + grain * 0.20);
        setCol(x, z, 3, -82 + grain * 6, wCol, 'stone', 0.94, 0.62, weepInterior, 'stone');
        continue;
      }

      if (inWeepFrame) {
        // Dressed granite lintel, jambs & sill framing the weep-slot
        const fCol = scaleHex(mixHex(tieMid, tieLight, 0.45 + grain * 0.25), 0.95 + grain * 0.10);
        setCol(x, z, 9, 62, fCol, 'ashlar', 0.45 + dripIntensity * 0.4, 0.68 - dripIntensity * 0.16, mortarDeep, 'stone');
        continue;
      }

      // Horizontal structural levelling tie-courses (wrap seamlessly at z=0..2 & 77..79, and z=37..42)
      const isTieCourse = z < 3 || z >= 77 || (z >= 37 && z <= 42);
      if (isTieCourse) {
        const sxT = mod(x + 10, W);
        const bx = Math.floor(sxT / 20);
        const lx = sxT % 20;
        const isJoint = lx === 0 || z === 2 || z === 77 || z === 37 || z === 42;
        const bVar = hash2i(bx, z < 20 || z > 60 ? 1 : 2, 1237);
        if (isJoint) {
          const jCol = mixHex(mortarDeep, algaeDark, dripIntensity * 0.55);
          setCol(x, z, 6, -42, scaleHex(jCol, 0.94 + grain * 0.12), 'stone', 0.80, 0.82, mortarDeep, 'stone');
        } else {
          let tCol = mixHex(tieMid, tieLight, 0.28 + bVar * 0.55);
          if (dripIntensity > 0.12) {
            tCol = mixHex(tCol, algaeDark, dripIntensity * 0.58);
          }
          tCol = scaleHex(tCol, 0.95 + grain * 0.10);
          setCol(x, z, 8, 42 + (bVar - 0.5) * 10, tCol, 'ashlar', 0.28 + dripIntensity * 0.62, 0.66 - dripIntensity * 0.22, mortarDeep, 'stone');
        }
        continue;
      }

      // Massive cyclopean masonry courses between horizontal tie bands
      const bandLocalZ = z < 37 ? (z - 3) : (z - 43); // 0..33 (two 17-vox massive courses)
      const cCourse = (z < 37 ? 0 : 2) + Math.floor(bandLocalZ / 17);
      const lz = bandLocalZ % 17;
      const bw = (cCourse & 1) === 0 ? 20 : 16;
      const sx = mod(x + 10 + (cCourse & 1) * 4, W);
      const bIdx = Math.floor(sx / bw);
      const lx = sx % bw;

      const isJoint = lz === 0 || lx === 0;
      const isChamfer = !isJoint && (lz === 1 || lz === 16 || lx === 1 || lx === bw - 1);
      const bVar = hash2i(bIdx, cCourse, 1249);

      if (isJoint) {
        const hasAlgae = dripIntensity > 0.22 || weather < 0.34;
        if (hasAlgae) {
          const aCol = scaleHex(mixHex(algaeDark, algaeMid, grain * 0.6), 0.93 + grain * 0.14);
          setCol(x, z, 5, -48, aCol, 'foliage', 0.90, 0.82, mortarDeep, 'stone');
        } else {
          setCol(x, z, 4, -58 + grain * 6, scaleHex(mortarDeep, 0.92 + grain * 0.16), 'stone', 0.86, 0.84, mortarDeep, 'stone');
        }
      } else {
        let col = mixHex(blockDark, blockLight, clamp01(0.24 + bVar * 0.54 + (rockSplit - 0.5) * 0.22));
        col = mixHex(col, blockMid, 0.22);
        let mat = 'stone';
        if (dripIntensity > 0.16) {
          col = mixHex(col, algaeDark, dripIntensity * 0.62);
          if (dripIntensity > 0.58 && rockSplit > 0.56) {
            mat = 'foliage';
            col = mixHex(algaeDark, algaeMid, grain * 0.55);
          }
        }
        if (isChamfer) {
          col = scaleHex(col, lz === 1 ? 1.04 : 0.88);
        }
        col = scaleHex(col, 0.94 + grain * 0.12);
        const hMm = (isChamfer ? 22 : 52) + (bVar - 0.5) * 14 + (rockSplit - 0.5) * 14;
        const topY = isChamfer ? 7 : (bVar > 0.52 ? 9 : 8);
        const wet = clamp01(0.26 + dripIntensity * 0.68);
        const rough = mat === 'foliage' ? 0.82 : clamp(0.74 - dripIntensity * 0.28, 0.42, 0.84);
        setCol(x, z, topY, hMm, col, mat, wet, rough, mortarDeep, 'stone');
      }
    }
  }
  return finish();
}

/**
 * Layer 12: ext_market_worn_flagstone_repaired
 * Mixed worn limestone flagstones with localized darker basalt cobble repair patches,
 * swept market grit in joints, and rainwater runoff staining along low seams.
 */
function buildMarketWornFlagstoneRepaired() {
  const { setCol, finish } = createKitCanvas();
  // 5 courses of 16 vox x 4 slabs of 20 vox (running bond) = 80x80
  const slabH = 16;
  const slabW = 20;

  const flagLight = 0xb4aa96;
  const flagMid = 0x9b9280;
  const flagWarm = 0xa99b83;
  const flagWorn = 0xbcb3a1;
  const cobbleDark = 0x4d5157;
  const cobbleMid = 0x62676d;
  const cobbleLight = 0x767b81;
  const gritSoil = 0x5c5042;
  const gritDark = 0x453b31;
  const runoffStain = 0x5b5449;

  // Deterministic broken flagstone bays patched with dark basalt cobble setts
  const isRepairBay = (r, c) => (
    (r === 1 && c === 1) ||
    (r === 2 && c === 2) ||
    (r === 3 && c === 1)
  );

  for (let z = 0; z < D; z += 1) {
    const sz = mod(z + 8, D);
    const row = Math.floor(sz / slabH);
    const lz = sz % slabH;
    const xShift = (row & 1) * 10;

    for (let x = 0; x < W; x += 1) {
      const sx = mod(x + xShift + 5, W);
      const colIdx = Math.floor(sx / slabW);
      const lx = sx % slabW;

      const grain = hash2i(x, z, 1301);
      const wearMacro = periodicFbm(x, z, 1319, 4, 4);
      // Sinuous low rainwater/market-barrel runoff drainage seam (periodic across Z & X)
      const runoffCenter = 40 + Math.sin((z / D) * TWO_PI) * 14 + Math.cos((z / D) * TWO_PI * 2) * 5;
      const distRunoff = Math.abs(mod(x - runoffCenter + 40, W) - 40);
      const runoffWet = smoothstep(10, 0, distRunoff) * (0.55 + wearMacro * 0.45);

      const isSlabJoint = lx === 0 || lz === 0;
      const inRepair = isRepairBay(row, colIdx);

      if (isSlabJoint) {
        const gCol = scaleHex(mixHex(gritDark, gritSoil, 0.35 + grain * 0.45), 0.94 + grain * 0.12);
        setCol(x, z, 6, -42 + grain * 8, gCol, 'soil', clamp01(0.68 + runoffWet * 0.28), 0.90, gritDark, 'soil');
      } else if (inRepair) {
        // Tightly laid dark basalt repair cobble setts (5x4 vox) filling broken slab bay
        const cr = Math.floor((lz - 1) / 4);
        const clz = (lz - 1) % 4;
        const cxOff = (cr & 1) * 2;
        const cc = Math.floor((lx + cxOff) / 5);
        const clx = (lx + cxOff) % 5;
        const isCobbleJoint = clx === 0 || clz === 0;
        const cVar = hash2i(cc + colIdx * 7, cr + row * 7, 1327);

        if (isCobbleJoint) {
          const jCol = scaleHex(mixHex(gritDark, gritSoil, 0.30 + grain * 0.4), 0.93 + grain * 0.14);
          setCol(x, z, 6, -36 + grain * 6, jCol, 'soil', clamp01(0.72 + runoffWet * 0.24), 0.90, gritDark, 'soil');
        } else {
          let cCol = mixHex(cobbleDark, cobbleLight, 0.20 + cVar * 0.65);
          cCol = mixHex(cCol, cobbleMid, 0.22);
          if (runoffWet > 0.12) {
            cCol = scaleHex(cCol, 1 - runoffWet * 0.22);
          }
          cCol = scaleHex(cCol, 0.94 + grain * 0.12);
          const hMm = 16 + (cVar - 0.5) * 18;
          setCol(x, z, cVar > 0.5 ? 8 : 7, hMm, cCol, 'stone', clamp01(0.32 + runoffWet * 0.58), clamp(0.62 - runoffWet * 0.22, 0.36, 0.78), gritDark, 'stone');
        }
      } else {
        // Worn market limestone flagstone slab with gentle central cupping & rare organic stress crack
        const sVar = hash2i(colIdx, row, 1361);
        const crackSeed = hash2i(colIdx + 11, row + 17, 1373);
        const nx = (lx - slabW * 0.5) / (slabW * 0.5);
        const nz = (lz - slabH * 0.5) / (slabH * 0.5);
        const centerCup = clamp01(1 - (nx * nx + nz * nz) * 0.75);
        const crackWiggle = (periodicNoise(x, z, 20, 20, 1381) - 0.5) * 2.4;
        const crackSlope = (crackSeed > 0.90) ? 0.55 : -0.75;
        const crackOff = (hash2i(colIdx + 3, row + 29, 1399) - 0.5) * 8;
        const hasCrack = crackSeed > 0.83 &&
          Math.abs((lx - 10 + crackOff) - (lz - 8) * crackSlope + crackWiggle) < 0.62 &&
          lx > 2 && lx < slabW - 2;

        if (hasCrack) {
          const crCol = scaleHex(mixHex(gritDark, runoffStain, 0.4), 0.92 + grain * 0.16);
          setCol(x, z, 6, -24, crCol, 'soil', clamp01(0.76 + runoffWet * 0.20), 0.88, gritDark, 'stone');
        } else {
          let fCol = mixHex(flagMid, flagLight, 0.25 + sVar * 0.60);
          fCol = mixHex(fCol, flagWarm, (1 - wearMacro) * 0.30);
          // Foot-polished center slightly lighter and smoother
          fCol = mixHex(fCol, flagWorn, centerCup * 0.25);
          if (runoffWet > 0.08) {
            fCol = mixHex(fCol, runoffStain, runoffWet * 0.48);
          }
          const isRim = lx === 1 || lx === slabW - 1 || lz === 1 || lz === slabH - 1;
          if (isRim) fCol = scaleHex(fCol, 0.92);
          fCol = scaleHex(fCol, 0.95 + grain * 0.10);

          const hMm = 32 - centerCup * 10 - (isRim ? 10 : 0) + (sVar - 0.5) * 10;
          const rough = clamp(0.66 - centerCup * 0.14 - runoffWet * 0.20, 0.36, 0.80);
          setCol(x, z, isRim ? 7 : 8, hMm, fCol, 'ashlar', clamp01(0.24 + runoffWet * 0.62 + centerCup * 0.10), rough, gritDark, 'stone');
        }
      }
    }
  }
  return finish();
}

/**
 * Layer 13: geo_volcanic_columnar_basalt_strata
 * Vertical prismatic hexagonal fractured dark basalt columns with faceted faces,
 * horizontal cross-fracture steps, iron-oxide fissure staining, and trapped ash pockets.
 */
function buildVolcanicColumnarBasaltStrata() {
  const { setCol, finish } = createKitCanvas();
  // 8 vertical prismatic basalt columns summing strictly to 80 voxels (varied natural widths)
  const colWidths = [9, 11, 8, 12, 10, 9, 11, 10];
  const colOfX = new Int16Array(W);
  const localXOfX = new Int16Array(W);
  const widthOfCol = new Int16Array(colWidths.length);
  let cur = 0;
  for (let c = 0; c < colWidths.length; c += 1) {
    widthOfCol[c] = colWidths[c];
    for (let k = 0; k < colWidths[c]; k += 1) {
      colOfX[cur] = c;
      localXOfX[cur] = k;
      cur += 1;
    }
  }

  const basaltDeep = 0x2a2e33;
  const basaltDark = 0x383d43;
  const basaltMid = 0x484e56;
  const basaltLight = 0x5c636c;
  const ironOxide = 0x864d2d;
  const oxideDark = 0x623721;
  const ashGrey = 0x504d4a;
  const ashDark = 0x3b3937;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      // Rigid straight hexagonal prism columns (no synchronized sine wiggle)
      const wx = mod(x + 5, W);
      const cIdx = colOfX[wx];
      const lx = localXOfX[wx];
      const cw = widthOfCol[cIdx];

      // Staggered horizontal cross-fracture joints per column (period 20, kept away from z=0 seam)
      const segOff = 4 + Math.floor(hash2i(cIdx, 5, 1409) * 12);
      const sz = mod(z + segOff, D);
      const segIdx = Math.floor(sz / 20);
      const lz = sz % 20;

      const segTone = hash2i(cIdx, segIdx + 13, 1423);
      const segDepth = (hash2i(cIdx + 17, segIdx + 3, 1433) - 0.5) * 26;
      const oxidePatch = periodicFbm(x, z, 1447, 4, 4);
      const rockMicro = periodicNoise(x, z, 20, 20, 1459);
      const grain = hash2i(x, z, 1471);

      const isVertCrack = lx === 0;
      const isCrossCrack = lz === 0;
      const isAshShelf = lz === 1 || (lz === 2 && rockMicro > 0.52);

      if (isVertCrack) {
        // Deep cooling fissure between hexagonal columns with iron-oxide staining
        const hasOxide = oxidePatch > 0.44;
        const cCol = hasOxide
          ? mixHex(oxideDark, ironOxide, clamp01((oxidePatch - 0.44) * 1.9 + grain * 0.25))
          : scaleHex(basaltDeep, 0.85 + grain * 0.2);
        setCol(x, z, 4, -68 + grain * 8, cCol, 'stone', 0.82, 0.86, basaltDeep, 'stone');
      } else if (isCrossCrack) {
        // Horizontal cleavage break across column
        const cCol = scaleHex(mixHex(basaltDeep, oxideDark, oxidePatch * 0.5), 0.90 + grain * 0.16);
        setCol(x, z, 4, -60 + grain * 6, cCol, 'stone', 0.84, 0.88, basaltDeep, 'stone');
      } else if (isAshShelf) {
        // Loose volcanic ash & iron-stained grit trapped on stepped horizontal fracture ledge
        let aCol = mixHex(ashDark, ashGrey, 0.35 + rockMicro * 0.45);
        if (oxidePatch > 0.56) {
          aCol = mixHex(aCol, oxideDark, 0.35);
        }
        aCol = scaleHex(aCol, 0.93 + grain * 0.14);
        setCol(x, z, 6, -16 + rockMicro * 10, aCol, 'soil', 0.60, 0.93, basaltDeep, 'stone');
      } else {
        // Three distinct prismatic hexagonal facets across column width (left, center, right)
        const u = lx / cw; // 0..1 across column
        let facetShade;
        let facetHeight;
        if (u < 0.28) {
          // Left angled bevel facet
          facetShade = 0.86;
          facetHeight = 18;
        } else if (u < 0.72) {
          // Proud planar front basalt facet
          facetShade = 1.08;
          facetHeight = 52;
        } else {
          // Right shadowed bevel facet
          facetShade = 0.76;
          facetHeight = 22;
        }

        let col = mixHex(basaltDark, basaltLight, clamp01(0.22 + segTone * 0.46 + (rockMicro - 0.5) * 0.18));
        col = mixHex(col, basaltMid, 0.22);
        col = scaleHex(col, facetShade);

        // Hydrothermal iron-oxide mineral rust bleeding out from fissures
        const nearCrack = lx === 1 || lx === cw - 1;
        if (nearCrack && oxidePatch > 0.48) {
          col = mixHex(col, ironOxide, (oxidePatch - 0.48) * 1.35);
        }

        col = scaleHex(col, 0.94 + grain * 0.12);
        const hMm = facetHeight + segDepth + (rockMicro - 0.5) * 10;
        const topY = u >= 0.28 && u < 0.72 ? (segDepth > 0 ? 9 : 8) : 7;
        setCol(x, z, topY, hMm, col, 'stone', 0.24 + (nearCrack ? 0.30 : 0), 0.72 + (1 - segTone) * 0.10, basaltDeep, 'stone');
      }
    }
  }
  return finish();
}

/**
 * Layer 14: geo_volcanic_scoria_tuff_layers
 * Distinctly angled pyroclastic tuff and porous reddish-black scoria bedding planes
 * with pale pumice-ash tephra seams and crisp vesicular gas pits.
 */
function buildVolcanicScoriaTuffLayers() {
  const { setCol, finish } = createKitCanvas();
  const tuffLight = 0xb39a75;
  const tuffMid = 0x977f5d;
  const tuffDark = 0x7b654a;
  const scoriaRed = 0x62352c;
  const scoriaDark = 0x3b2623;
  const scoriaPit = 0x211615;
  const tephraPale = 0xbcb19c;
  const tephraMid = 0x9c917d;
  const ashSoil = 0x453d3a;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const warp = (periodicFbm(x, z, 1511, 4, 4) - 0.5) * 0.24;
      const microRock = periodicNoise(x, z, 20, 20, 1523);
      const vesicle = periodicNoise(x, z, 40, 40, 1531);
      const grain = hash2i(x, z, 1543);

      // Exact periodic diagonal bedding phase (2*z + x) -> ~26.6 deg geological dip, seamless in X & Z!
      const rawPhase = ((z * 2 + x) / W) * 2.0 + warp;
      const bandPos = mod(rawPhase, 1.0); // 4 geological sub-beds repeating twice per tile

      // Secondary bedding fracture lines along strata
      const fineBed = Math.sin(rawPhase * TWO_PI * 6) * 0.5 + 0.5;

      if (bandPos < 0.34) {
        // Bed 1: Compact warm ochre-buff pyroclastic tuff (hard projecting strata)
        const bedEdge = Math.min(bandPos, 0.34 - bandPos);
        const isErodedEdge = bedEdge < 0.025;
        let col = mixHex(tuffDark, tuffLight, clamp01(0.28 + fineBed * 0.45 + microRock * 0.28));
        col = mixHex(col, tuffMid, 0.22);
        if (isErodedEdge) col = scaleHex(col, 0.80);
        col = scaleHex(col, 0.94 + grain * 0.12);
        const hMm = (isErodedEdge ? 6 : 48) + fineBed * 14 + (microRock - 0.5) * 12;
        setCol(x, z, isErodedEdge ? 7 : 8, hMm, col, 'stone', 0.24, 0.78, tuffDark, 'stone');
      } else if (bandPos < 0.44) {
        // Bed 2: Thin friable pale pumice-ash tephra seam
        let col = mixHex(tephraMid, tephraPale, 0.35 + microRock * 0.50);
        col = scaleHex(col, 0.94 + grain * 0.12);
        setCol(x, z, 6, -18 + microRock * 12, col, 'sand', 0.42, 0.92, ashSoil, 'soil');
      } else if (bandPos < 0.80) {
        // Bed 3: Porous vesicular reddish-black scoria with crisp recessed gas-vesicle pits
        const isVesiclePit = vesicle < 0.20 || (vesicle < 0.28 && microRock < 0.42);
        if (isVesiclePit) {
          const pCol = scaleHex(scoriaPit, 0.88 + grain * 0.22);
          setCol(x, z, 6, -52 + grain * 8, pCol, 'stone', 0.78, 0.92, scoriaPit, 'stone');
        } else {
          let col = mixHex(scoriaDark, scoriaRed, clamp01(0.20 + microRock * 0.58 + fineBed * 0.22));
          col = scaleHex(col, 0.92 + grain * 0.16);
          const hMm = 20 + microRock * 28 + (vesicle - 0.5) * 16;
          setCol(x, z, microRock > 0.58 ? 8 : 7, hMm, col, 'stone', 0.32, 0.86, scoriaDark, 'stone');
        }
      } else {
        // Bed 4: Eroded dark volcanic ash & scoria breccia talus seam
        const isClast = vesicle > 0.74;
        if (isClast) {
          const clCol = scaleHex(mixHex(scoriaDark, tuffDark, microRock * 0.5), 0.93 + grain * 0.14);
          setCol(x, z, 7, -8 + microRock * 14, clCol, 'stone', 0.46, 0.84, ashSoil, 'soil');
        } else {
          const aCol = scaleHex(mixHex(0x332d2b, ashSoil, 0.35 + microRock * 0.5), 0.92 + grain * 0.16);
          setCol(x, z, 6, -38 + microRock * 12, aCol, 'soil', 0.68, 0.94, ashSoil, 'soil');
        }
      }
    }
  }
  return finish();
}

/**
 * Layer 15: geo_alpine_weathered_granite_snow_ledge
 * Fractured grey highland granite cliff ledges with directional horizontal strata
 * and wind-packed white-blue snow shelves lodged cleanly on upward-facing crevices.
 */
function buildAlpineWeatheredGraniteSnowLedge() {
  const { setCol, finish } = createKitCanvas();
  const graniteLight = 0x9ea3a8;
  const graniteMid = 0x80858c;
  const graniteDark = 0x5c6168;
  const graniteShadow = 0x41464d;
  const snowBright = 0xe8f0f7;
  const snowMid = 0xd2e0ed;
  const snowShade = 0xb3c7db;

  // 4 independent fractured alpine granite cliff strata ledges (varied heights summing to 80)
  const ledgeBounds = [0, 18, 40, 58, 80];

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const macro = periodicFbm(x, z, 1601, 4, 4);
      const rockDetail = periodicNoise(x, z, 20, 20, 1613);
      const frostDetail = periodicNoise(x, z, 16, 16, 1627);
      const blockFacets = periodicVoronoi(x, z, 8, 6, 1649, 0.35);
      const grain = hash2i(x, z, 1637);

      // Find which fractured strata band we belong to (shifted +9 so z=0/79 sit mid-granite)
      const sz = mod(z + 9, D);
      let ledgeIdx = 0;
      for (let b = 0; b < 4; b += 1) {
        if (sz >= ledgeBounds[b] && sz < ledgeBounds[b + 1]) {
          ledgeIdx = b;
          break;
        }
      }
      const bandStart = ledgeBounds[ledgeIdx];
      const bandHeight = ledgeBounds[ledgeIdx + 1] - bandStart;

      // Each ledge gets its OWN independent blocky stepped rock shelf profile (zero synchronized sine waves!)
      const stepBlkX = Math.floor(mod(x + ledgeIdx * 11, W) / 8);
      const blockStep = Math.round((hash2i(stepBlkX, ledgeIdx + 3, 1663) - 0.5) * 4.5);
      const ledgeUndul = (periodicNoise(x, ledgeIdx * 17, 4, 4, 1669) - 0.5) * 4.0 + blockStep;
      const localZ = sz - bandStart + ledgeUndul;

      // Natural angular granite cleavage fissures from Voronoi cell boundaries (crisp rock cracks, not polka dots)
      const isCleavageCrack = blockFacets.edgeDist < 0.055;
      const facetTone = hash2i(blockFacets.cx, blockFacets.cz, 1693);

      // Snow packs unevenly into sheltered upward-facing horizontal crevices (0..5.5 vox thick, absent on steep ribs)
      const snowPocket = periodicNoise(x, ledgeIdx * 23, 8, 4, 1657);
      const snowDepth = snowPocket > 0.24 ? (1.2 + (snowPocket - 0.24) * 5.8) : 0.0;
      const isSnowShelf = snowDepth > 0.5 && localZ >= 0.3 && localZ < snowDepth;
      const isOverhangShadow = (localZ >= bandHeight - 1.8) || (localZ < 0.3 && localZ > -2.2);

      if (isSnowShelf) {
        // Crisp wind-packed snow cushion resting directly on the stepped horizontal granite shelf
        const snowT = (localZ - 0.3) / Math.max(0.6, snowDepth - 0.3);
        let sCol = mixHex(snowBright, snowMid, clamp01(snowT * 0.52 + (1 - frostDetail) * 0.30));
        if (snowT > 0.70) {
          sCol = mixHex(sCol, snowShade, (snowT - 0.70) * 2.2);
        }
        sCol = scaleHex(sCol, 0.97 + grain * 0.06);
        const pillow = Math.sin(clamp01(snowT) * Math.PI);
        const hMm = 38 + pillow * 36 + (frostDetail - 0.5) * 10;
        setCol(x, z, 8, hMm, sCol, 'snow', 0.14, 0.80, graniteMid, 'stone');
      } else if (isOverhangShadow) {
        // Deep shadowed undercut beneath projecting granite shelf lip
        const oCol = scaleHex(mixHex(graniteShadow, graniteDark, 0.25 + rockDetail * 0.35), 0.92 + grain * 0.16);
        setCol(x, z, 6, -54 + rockDetail * 10, oCol, 'stone', 0.62, 0.84, graniteShadow, 'stone');
      } else if (isCleavageCrack) {
        // Sharp angular rock fracture crack with occasional frost rime
        const cCol = scaleHex(mixHex(graniteShadow, snowShade, frostDetail > 0.76 ? 0.32 : 0.0), 0.92 + grain * 0.16);
        setCol(x, z, 6, -42, cCol, 'stone', 0.74, 0.76, graniteShadow, 'stone');
      } else {
        // Exposed fractured cool highland granite cliff face with blocky rock facets
        const faceT = clamp01((localZ - snowDepth) / Math.max(2, bandHeight - 2.0 - snowDepth));
        let gCol = mixHex(graniteDark, graniteLight, clamp01(0.22 + facetTone * 0.38 + rockDetail * 0.32 + (1 - faceT) * 0.16));
        gCol = mixHex(gCol, graniteMid, 0.20);
        // Subtle cold frost rime dusting just below snow shelves
        if (snowDepth > 0.5 && localZ - snowDepth < 1.6 && frostDetail > 0.50) {
          gCol = mixHex(gCol, snowShade, 0.38);
        }
        gCol = scaleHex(gCol, 0.94 + grain * 0.12);
        const hMm = 10 + (facetTone - 0.4) * 32 + (rockDetail - 0.35) * 26 + (1 - faceT) * 14;
        setCol(x, z, 7, hMm, gCol, 'stone', 0.32 + (localZ - snowDepth < 2 ? 0.20 : 0), 0.74 + (1 - rockDetail) * 0.08, graniteShadow, 'stone');
      }
    }
  }
  return finish();
}

export const FACADE_KIT_BUILDERS = Object.freeze({
  facade_ashlar_dressed_limestone: buildAshlarDressedLimestone,
  facade_ashlar_plinth_damp_moss: buildAshlarPlinthDampMoss,
  facade_rubble_fieldstone_mortar: buildRubbleFieldstoneMortar,
  facade_red_brick_flemish_bond: buildRedBrickFlemishBond,
  facade_half_timber_lime_plaster: buildHalfTimberLimePlaster,
  facade_chipped_plaster_exposed_stone: buildChippedPlasterExposedStone,
  facade_vertical_weathered_timber_planks: buildVerticalWeatheredTimberPlanks,
  facade_stone_quoin_cornice_band: buildStoneQuoinCorniceBand,
  facade_slate_roof_shingles_layered: buildSlateRoofShinglesLayered,
  facade_terracotta_barrel_roof_tiles: buildTerracottaBarrelRoofTiles,
  ext_plaza_fan_cobble_medallion: buildPlazaFanCobbleMedallion,
  ext_retaining_cyclopean_buttress_stone: buildRetainingCyclopeanButtressStone,
  ext_market_worn_flagstone_repaired: buildMarketWornFlagstoneRepaired,
  geo_volcanic_columnar_basalt_strata: buildVolcanicColumnarBasaltStrata,
  geo_volcanic_scoria_tuff_layers: buildVolcanicScoriaTuffLayers,
  geo_alpine_weathered_granite_snow_ledge: buildAlpineWeatheredGraniteSnowLedge,
});

export function buildFacadeKitData(kitId) {
  const fn = FACADE_KIT_BUILDERS[kitId];
  if (typeof fn !== 'function') {
    throw new Error(`No facade kit builder registered for "${kitId}"`);
  }
  return fn();
}
