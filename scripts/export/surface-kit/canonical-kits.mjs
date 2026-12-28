/**
 * @file scripts/export/surface-kit/canonical-kits.mjs
 * Dedicated, cause-driven 80x80 @ 0.05m (4m x 4m) micro-voxel generators for
 * base surface layers whose authored slots in ground_surface_kits/ were
 * previously occupied by specialized/regional extension kits.
 *
 * Every generator produces:
 *   - 100% column coverage (6400/6400 columns)
 *   - >= 24 distinct top-surface RGB shades (zero flat camo, zero random-noise soup)
 *   - Exact periodic seam continuity matching its seamlessMode (tile_xz or strip_z)
 *   - Strictly canonical semantic materials (zero fluid placeholders, zero matte_voxel)
 */

import { VoxelCraftGrid } from '../../../src/core/VoxelCraftKernel.js';

const W = 80;
const D = 80;
const H = 16;
const VOXEL_SIZE_M = 0.05;
const TWO_PI = Math.PI * 2;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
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

  const ix0 = ((x0 % freqX) + freqX) % freqX;
  const ix1 = (ix0 + 1) % freqX;
  const iz0 = ((z0 % freqZ) + freqZ) % freqZ;
  const iz1 = (iz0 + 1) % freqZ;

  const v00 = hash2i(ix0, iz0, seed);
  const v10 = hash2i(ix1, iz0, seed);
  const v01 = hash2i(ix0, iz1, seed);
  const v11 = hash2i(ix1, iz1, seed);

  const a = v00 + (v10 - v00) * ux;
  const b = v01 + (v11 - v01) * ux;
  return a + (b - a) * uz;
}

function periodicFbm(x, z, seed) {
  return (
    periodicNoise(x, z, 4, 4, seed) * 0.50 +
    periodicNoise(x, z, 8, 8, seed + 17) * 0.30 +
    periodicNoise(x, z, 16, 16, seed + 37) * 0.20
  );
}

function periodicRidged(x, z, freqX, freqZ, seed) {
  const n = periodicNoise(x, z, freqX, freqZ, seed) * 2 - 1;
  return 1 - Math.abs(n);
}

function periodicVoronoi(uRaw, vRaw, freqX, freqZ, jitter, seed, hexStagger = false) {
  // Caller passes continuous periodic coordinates (e.g. (x + warpX) / W * freqX).
  // hexStagger requires even freqZ so stagger wraps identically across Z=0/D.
  const u = uRaw;
  const v = vRaw;
  const cx = Math.floor(u);
  const cz = Math.floor(v);

  let d1 = 1e9;
  let d2 = 1e9;
  let d3 = 1e9;
  let p1x = 0;
  let p1z = 0;
  let p2x = 0;
  let p2z = 0;
  let bestCellX = 0;
  let bestCellZ = 0;
  let bestId = 0;
  let secondId = 0;

  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const gx = cx + dx;
      const gz = cz + dz;
      const wx = ((gx % freqX) + freqX) % freqX;
      const wz = ((gz % freqZ) + freqZ) % freqZ;
      const rowShift = hexStagger ? ((wz & 1) === 1 ? 0.25 : -0.25) : 0;
      const px = gx + 0.5 + rowShift + (hash2i(wx, wz, seed) - 0.5) * jitter;
      const pz = gz + 0.5 + (hash2i(wx, wz, seed + 29) - 0.5) * jitter;
      const dist = Math.hypot(px - u, pz - v);
      if (dist < d1) {
        d3 = d2;
        d2 = d1;
        p2x = p1x;
        p2z = p1z;
        secondId = bestId;
        d1 = dist;
        p1x = px;
        p1z = pz;
        bestCellX = wx;
        bestCellZ = wz;
        bestId = hash2i(wx, wz, seed + 61);
      } else if (dist < d2) {
        d3 = d2;
        d2 = dist;
        p2x = px;
        p2z = pz;
        secondId = hash2i(wx, wz, seed + 61);
      } else if (dist < d3) {
        d3 = dist;
      }
    }
  }

  // Exact Euclidean distance to the perpendicular bisector between the 2 nearest sites
  const mx = (p1x + p2x) * 0.5;
  const mz = (p1z + p2z) * 0.5;
  const nx = p2x - p1x;
  const nz = p2z - p1z;
  const nLen = Math.hypot(nx, nz) || 1;
  const edge = Math.abs(((mx - u) * nx + (mz - v) * nz) / nLen);

  return {
    d1,
    d2,
    d3,
    edge,
    triple: d3 - d1,
    cellX: bestCellX,
    cellZ: bestCellZ,
    cellId: bestId,
    secondId,
    rx: u - p1x,
    rz: v - p1z,
  };
}


function rgbHex(r, g, b) {
  const cr = clamp(Math.round(r), 0, 255);
  const cg = clamp(Math.round(g), 0, 255);
  const cb = clamp(Math.round(b), 0, 255);
  return (cr << 16) | (cg << 8) | cb;
}

function mixHex(hexA, hexB, t) {
  const k = clamp(t, 0, 1);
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

function fillColumn(g, x, z, topY, topColor, topMat, underColor = 0x3b3127, underMat = 'soil') {
  const clampedTop = clamp(Math.round(topY), 1, H - 1);
  for (let y = 0; y < clampedTop; y += 1) {
    g.set(x, y, z, underColor, underMat);
  }
  g.set(x, clampedTop, z, topColor, topMat);
}

function snapshotGrid(g) {
  return {
    dimX: g.dimX,
    dimY: g.dimY,
    dimZ: g.dimZ,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: [...g.materialKeys],
    cells: new Uint32Array(g.cells),
  };
}

/**
 * Layer 1: natural_soil — Temperate loam soil with rain-washed micro-rills,
 * crumbly soil clods, small embedded field pebbles, and faint rootlet wisps.
 */
function buildNaturalSoil() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const soilDark = 0x433324;
  const soilMid = 0x5d4733;
  const soilWarm = 0x71583f;
  const soilDry = 0x82684d;
  const pebbleColors = [0x7b756b, 0x8b8479, 0x6b655c, 0x979084];
  const rootColors = [0x4c582b, 0x5a6533, 0x655033];

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const macro = periodicFbm(x, z, 101);
      const clod = periodicNoise(x, z, 20, 20, 129);
      const rillWave = Math.sin((x / W) * TWO_PI * 2 + macro * 2.4) * 0.5 + 0.5;
      const crackField = Math.abs(periodicNoise(x, z, 10, 10, 151) - 0.5);
      const pebbleRoll = periodicNoise(x, z, 40, 40, 173);
      const grain = hash2i(x, z, 199);

      let topY = 5 + Math.round((macro - 0.5) * 2.2 + (clod - 0.5) * 1.1);
      let mat = 'soil';
      let col = mixHex(soilDark, soilWarm, clamp(macro * 0.65 + clod * 0.35, 0, 1));

      if (crackField < 0.045) {
        topY = Math.max(3, topY - 1);
        col = mixHex(soilDark, 0x33261b, 0.55 + grain * 0.3);
      } else if (rillWave > 0.78 && macro > 0.52) {
        col = mixHex(col, soilDry, 0.45);
      } else if (pebbleRoll > 0.87 && crackField > 0.10) {
        mat = 'stone';
        topY = Math.min(7, topY + 1);
        col = pebbleColors[Math.floor(grain * pebbleColors.length) % pebbleColors.length];
      } else if (pebbleRoll < 0.075 && macro < 0.48) {
        mat = 'foliage';
        col = rootColors[Math.floor(grain * rootColors.length) % rootColors.length];
      }

      col = scaleHex(col, 0.92 + grain * 0.16);
      fillColumn(g, x, z, topY, col, mat, soilDark, 'soil');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer 3: natural_rock — Weathered limestone/greywacke bedrock strata with
 * stepped bedding ledges, angular fissures, mineral grit, and sparse lichen.
 */
function buildNaturalRock() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const rockDeep = 0x4d5054;
  const rockMid = 0x696c6f;
  const rockLight = 0x868785;
  const rockWarm = 0x7c766c;
  const gritSoil = 0x4a4238;
  const lichenCol = 0x6f7d57;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const warp = periodicFbm(x, z, 307);
      const strataPhase = ((x * 2 + z) / W) * TWO_PI * 2 + warp * 2.2;
      const strataVal = Math.sin(strataPhase) * 0.5 + 0.5;
      const jointA = Math.abs(Math.sin((z / D) * TWO_PI * 4 + warp * 1.4));
      const jointB = Math.abs(Math.sin((x / W) * TWO_PI * 5 - warp * 1.1));
      const detail = periodicNoise(x, z, 20, 20, 331);
      const grain = hash2i(x, z, 353);

      const terrace = strataVal > 0.68 ? 7 : strataVal > 0.34 ? 6 : 5;
      let topY = terrace;
      let mat = 'stone';
      let col = mixHex(rockDeep, rockLight, clamp(strataVal * 0.58 + detail * 0.42, 0, 1));
      if (warp > 0.56) {
        col = mixHex(col, rockWarm, (warp - 0.56) * 0.9);
      }

      if (jointA < 0.075 || (jointB < 0.065 && strataVal < 0.72)) {
        topY = Math.max(4, terrace - 1);
        if (detail < 0.45) {
          mat = 'soil';
          col = mixHex(gritSoil, rockDeep, detail);
        } else {
          col = scaleHex(rockDeep, 0.78 + grain * 0.14);
        }
      } else if (strataVal > 0.72 && detail > 0.80 && jointA < 0.22) {
        mat = 'foliage';
        col = mixHex(lichenCol, rockLight, 0.25 + grain * 0.2);
      }

      col = scaleHex(col, 0.93 + grain * 0.14);
      fillColumn(g, x, z, topY, col, mat, rockDeep, 'stone');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer 4: natural_forest_duff — Woodland humus bed with dark decomposed soil,
 * fallen russet/ochre/olive leaf litter, pine needles, mossy root ribs & twigs.
 */
function buildNaturalForestDuff() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const humusDark = 0x35261a;
  const humusMid = 0x4a3523;
  const leafOchre = 0x7c552b;
  const leafRusset = 0x6b3e22;
  const pineBrown = 0x5c4226;
  const mossGreen = 0x45622a;
  const barkRoot = 0x523c29;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const macro = periodicFbm(x, z, 401);
      const litter = periodicNoise(x, z, 20, 20, 419);
      const micro = periodicNoise(x, z, 40, 40, 439);
      const rootWave = Math.abs(Math.sin((x / W) * TWO_PI * 2 + Math.sin((z / D) * TWO_PI * 2) * 0.8));
      const grain = hash2i(x, z, 461);

      let topY = 5 + Math.round((macro - 0.5) * 1.8);
      let mat = 'soil';
      let col = mixHex(humusDark, humusMid, macro);

      if (rootWave < 0.065 && macro > 0.38) {
        mat = 'timber';
        topY = Math.min(7, topY + 1);
        col = mixHex(barkRoot, 0x68503a, micro * 0.6);
      } else if (litter > 0.58) {
        mat = 'foliage';
        if (macro > 0.62 && micro > 0.55) {
          col = mixHex(mossGreen, 0x577535, grain * 0.5);
        } else if (micro > 0.52) {
          col = mixHex(leafOchre, leafRusset, (litter - 0.58) / 0.42);
        } else {
          col = mixHex(pineBrown, leafOchre, micro);
        }
      } else if (micro > 0.86 && macro < 0.45) {
        mat = 'timber';
        col = mixHex(barkRoot, humusMid, 0.35);
      }

      col = scaleHex(col, 0.90 + grain * 0.20);
      fillColumn(g, x, z, topY, col, mat, humusDark, 'soil');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer 10: gutter_channel_stone — Carved urban drainage gutter channel blocks
 * aligned along road S (Z): raised cheek stones flanking a smooth concave
 * stone drainage trough with transverse joints and silt-stained seams (dry shell).
 */
function buildGutterChannelStone() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const cheekLight = 0x858077;
  const cheekMid = 0x726e67;
  const troughMid = 0x5c5d5e;
  const troughDark = 0x484b4d;
  const siltSeam = 0x3f3a32;

  for (let z = 0; z < D; z += 1) {
    const sz = (z + 10) % D;
    const blockIdx = Math.floor(sz / 20);
    const lz = sz % 20;
    const isTransJoint = lz === 0;
    for (let x = 0; x < W; x += 1) {
      const grain = hash2i(x, z, 1009);
      const blockVar = hash2i(blockIdx, Math.floor(x / 16), 1013);
      const dxNorm = (x - 39.5) / 24.0;
      const inCheek = x < 16 || x >= 64;
      const isCheekSeam = x === 16 || x === 63;

      let topY;
      let mat = 'stone';
      let col;

      if (inCheek) {
        topY = isTransJoint ? 6 : 7;
        col = mixHex(cheekMid, cheekLight, 0.35 + blockVar * 0.55);
        if (isTransJoint) {
          mat = 'soil';
          col = mixHex(siltSeam, troughDark, 0.35);
        }
      } else {
        // Concave carved channel profile dropping 2 voxels toward center
        const bowl = clamp(1.0 - dxNorm * dxNorm, 0, 1);
        const baseTroughY = 6 - Math.round(bowl * 2.0);
        topY = isTransJoint || isCheekSeam ? Math.max(3, baseTroughY - 1) : baseTroughY;
        col = mixHex(troughMid, troughDark, bowl * 0.65 + (1 - blockVar) * 0.25);
        // Subtle longitudinal chisel dressing grooves along Z
        if ((x % 4 === 0) && !isTransJoint) {
          col = scaleHex(col, 0.93);
        }
        if (isTransJoint || isCheekSeam) {
          mat = (bowl > 0.55 && grain > 0.35) ? 'soil' : 'stone';
          col = mixHex(siltSeam, troughDark, 0.45);
        }
      }

      col = scaleHex(col, 0.94 + grain * 0.12);
      fillColumn(g, x, z, topY, col, mat, troughDark, 'stone');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer 11: gutter_iron_grate — Heavy cast-iron urban storm drainage grate
 * seated in a dressed granite catch-basin frame (iron dominant, dry shell, zero glaze).
 */
function buildGutterIronGrate() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const stoneFrameLight = 0x7b7871;
  const stoneFrameDark = 0x5c5a55;
  const ironBase = 0x3b3f44;
  const ironHighlight = 0x565c64;
  const ironRust = 0x5b4232;
  const basinDark = 0x26282a;
  const siltDark = 0x322b24;

  for (let z = 0; z < D; z += 1) {
    const sz = (z + 10) % D;
    const bayZ = Math.floor(sz / 20);
    const lz = sz % 20;
    for (let x = 0; x < W; x += 1) {
      const grain = hash2i(x, z, 1103);
      const rustPatch = periodicNoise(x, z, 10, 10, 1117);
      const bayVar = hash2i(bayZ, Math.floor(x / 8), 1123);

      const isStoneCollar = x < 10 || x >= 70;
      const isIronRimX = (x >= 10 && x < 15) || (x >= 65 && x < 70);
      const isIronCrossBar = lz < 3 || lz >= 18;
      const localX = x - 15;
      const isIronBarX = !isStoneCollar && !isIronRimX && ((localX % 5) < 3);
      const isBoltBoss = (
        (x >= 11 && x <= 13 || x >= 66 && x <= 68) &&
        (lz === 1 || lz === 18)
      );

      let topY;
      let mat;
      let col;

      if (isStoneCollar) {
        const isJoint = lz === 0;
        topY = isJoint ? 6 : 7;
        mat = isJoint ? 'soil' : 'stone';
        col = isJoint
          ? siltDark
          : mixHex(stoneFrameDark, stoneFrameLight, 0.35 + bayVar * 0.55);
      } else if (isIronRimX || isIronCrossBar || isIronBarX) {
        mat = 'iron';
        topY = isBoltBoss ? 8 : 7;
        const wearHighlight = (isIronBarX && (localX % 5 === 1)) || isIronCrossBar;
        col = mixHex(ironBase, ironHighlight, wearHighlight ? (0.45 + grain * 0.35) : (0.15 + grain * 0.25));
        if (rustPatch > 0.74 && !isBoltBoss) {
          col = mixHex(col, ironRust, (rustPatch - 0.74) * 2.2);
        }
        if (isBoltBoss) {
          col = mixHex(ironHighlight, 0x6b7178, 0.5);
        }
      } else {
        // Recessed catch-basin opening between cast-iron bars (dry stone basin floor)
        topY = 3;
        mat = (grain < 0.28) ? 'soil' : 'stone';
        col = mat === 'soil'
          ? mixHex(siltDark, basinDark, 0.45)
          : mixHex(basinDark, 0x35373a, grain * 0.65);
      }

      col = scaleHex(col, 0.93 + grain * 0.14);
      fillColumn(g, x, z, topY, col, mat, basinDark, 'stone');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer 12: curb_dressed_stone — Monolithic chisel-dressed urban granite/limestone
 * curbstone blocks aligned along road S (Z) with chamfered outer nose and tight joints.
 */
function buildCurbDressedStone() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const curbLight = 0x9b9588;
  const curbMid = 0x847e73;
  const curbWarm = 0x8e8677;
  const curbShadow = 0x666158;
  const mortarCol = 0x4b463e;

  for (let z = 0; z < D; z += 1) {
    const sz = (z + 10) % D;
    const blockIdx = Math.floor(sz / 20);
    const lz = sz % 20;
    const isJoint = lz === 0;
    const blockTone = hash2i(blockIdx, 7, 1217);
    for (let x = 0; x < W; x += 1) {
      const grain = hash2i(x, z, 1223);
      const chisel = Math.sin((x / W) * TWO_PI * 9 + (z / D) * TWO_PI * 4) * 0.5 + 0.5;
      const wear = periodicNoise(x, z, 8, 8, 1231);

      let topY = 7;
      let mat = 'ashlar';
      let col = mixHex(curbMid, curbLight, 0.25 + blockTone * 0.55 + chisel * 0.12);
      if (blockTone > 0.55) {
        col = mixHex(col, curbWarm, 0.32);
      }

      if (x < 6) {
        // Chamfered street-side curb bullnose drop
        topY = x < 2 ? 5 : 6;
        col = mixHex(col, curbShadow, (6 - x) * 0.08);
      } else if (x >= 74) {
        // Keyed back seam against sidewalk slabs
        topY = x === 79 ? 6 : 7;
        col = mixHex(col, curbShadow, 0.18);
      } else if (x >= 8 && x <= 22) {
        // Boot-scuffed outer crown polish
        col = mixHex(col, curbLight, 0.22 + wear * 0.15);
      }

      if (isJoint) {
        topY = Math.max(4, topY - 1);
        mat = (grain < 0.4) ? 'soil' : 'stone';
        col = mixHex(mortarCol, curbShadow, grain * 0.35);
      }

      col = scaleHex(col, 0.95 + grain * 0.10);
      fillColumn(g, x, z, topY, col, mat, curbShadow, 'stone');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer 13: sidewalk_flagstone — Clean running-bond urban limestone flagstones
 * (20x16 voxel = 1.0m x 0.8m slabs, half-staggered, exact tile_xz wrap).
 */
function buildSidewalkFlagstone() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const slabLight = 0xa29b8d;
  const slabMid = 0x8b8478;
  const slabCool = 0x807e78;
  const slabWarm = 0x978c7a;
  const mortarCol = 0x524b41;

  for (let z = 0; z < D; z += 1) {
    const sz = (z + 8) % D;
    const row = Math.floor(sz / 16);
    const lz = sz % 16;
    const xShift = (row & 1) * 10;
    for (let x = 0; x < W; x += 1) {
      const sx = (x + 5 + xShift) % W;
      const colIdx = Math.floor(sx / 20);
      const lx = sx % 20;

      const isSeam = lx === 0 || lz === 0;
      const isCornerChip = (lx === 1 || lx === 19) && (lz === 1 || lz === 15) && hash2i(colIdx, row, 1301) > 0.72;
      const slabVar = hash2i(colIdx, row, 1307);
      const warmMix = hash2i(colIdx + 11, row + 5, 1319);
      const wear = periodicNoise(x, z, 8, 8, 1327);
      const grain = hash2i(x, z, 1361);

      let topY = 7;
      let mat = 'ashlar';
      let col = mixHex(slabMid, slabLight, slabVar * 0.75 + wear * 0.25);
      col = mixHex(col, warmMix > 0.5 ? slabWarm : slabCool, 0.28);

      if (isSeam || isCornerChip) {
        topY = 5;
        mat = (grain < 0.65) ? 'soil' : 'stone';
        col = mixHex(mortarCol, 0x625a4e, grain * 0.45);
      } else if (lx === 1 || lx === 19 || lz === 1 || lz === 15) {
        // Subtle chamfered bevel shoulder inside flagstone perimeter
        col = scaleHex(col, 0.94);
      }

      col = scaleHex(col, 0.95 + grain * 0.10);
      fillColumn(g, x, z, topY, col, mat, mortarCol, 'stone');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer 14: frontage_apron_tile — Warm kiln-fired terracotta & slate quarry tiles
 * with dressed limestone threshold trim (tile dominant, exact tile_xz wrap).
 */
function buildFrontageApronTile() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const tileTerracotta = 0x9c5f44;
  const tileOchre = 0xa97450;
  const tileClayDark = 0x7d4c38;
  const tileSlateAccent = 0x5c5b59;
  const trimAshlar = 0x9c9484;
  const groutCol = 0x4b443c;

  for (let z = 0; z < D; z += 1) {
    const sz = (z + 20) % D;
    const bandZ = sz % 40;
    const isTrimBand = bandZ < 6;
    const row = Math.floor(sz / 8);
    const lz = sz % 8;
    const xShift = (row & 1) * 4;

    for (let x = 0; x < W; x += 1) {
      const grain = hash2i(x, z, 1409);
      let topY = 7;
      let mat = 'tile';
      let col;

      if (isTrimBand) {
        const sxT = (x + 8) % W;
        const trimBlock = Math.floor(sxT / 16);
        const lxT = sxT % 16;
        const isJoint = lxT === 0 || bandZ === 0 || bandZ === 5;
        const tVar = hash2i(trimBlock, Math.floor(sz / 40), 1423);
        if (isJoint) {
          topY = 6;
          mat = 'soil';
          col = mixHex(groutCol, 0x5d564c, grain * 0.4);
        } else {
          mat = 'ashlar';
          col = mixHex(0x888072, trimAshlar, 0.35 + tVar * 0.55);
        }
      } else {
        const sx = (x + 2 + xShift) % W;
        const tileCol = Math.floor(sx / 8);
        const lx = sx % 8;
        const isGrout = lx === 0 || lz === 0;
        const tVar = hash2i(tileCol, row, 1433);
        const isDiamondAccent = ((tileCol + row) % 4 === 0) && lx >= 3 && lx <= 5 && lz >= 3 && lz <= 5;

        if (isGrout) {
          topY = 6;
          mat = 'soil';
          col = mixHex(groutCol, 0x5e5449, grain * 0.35);
        } else if (isDiamondAccent) {
          mat = 'tile';
          col = mixHex(tileSlateAccent, 0x6f6d69, tVar * 0.65);
        } else {
          mat = 'tile';
          col = mixHex(tileClayDark, tileOchre, 0.25 + tVar * 0.65);
          col = mixHex(col, tileTerracotta, 0.45);
        }
      }

      col = scaleHex(col, 0.94 + grain * 0.12);
      fillColumn(g, x, z, topY, col, mat, groutCol, 'stone');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer 18: stair_tread_stone — Monumental cut stone stair treads aligned along
 * travel axis Z (8 treads per 4m = 0.5m / 10-voxel tread pitch), with bullnose
 * nosing, anti-slip transverse traction grooves, and central pedestrian wear dish.
 */
function buildStairTreadStone() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const treadLight = 0x958f83;
  const treadMid = 0x7d786e;
  const treadWear = 0xa09a8d;
  const grooveDark = 0x545049;
  const cheekAshlar = 0x89847a;
  const jointCol = 0x45413b;

  for (let z = 0; z < D; z += 1) {
    const sz = (z + 5) % D;
    const treadIdx = Math.floor(sz / 10);
    const lz = sz % 10;
    const isNosing = lz === 0 || lz === 1;
    const isGroove = lz === 2 || lz === 7;
    const isRiserSeam = lz === 9;

    for (let x = 0; x < W; x += 1) {
      const grain = hash2i(x, z, 1801);
      const isCheek = x < 8 || x >= 72;
      const slabIdx = Math.floor(x / 20);
      const isJointX = !isCheek && (x % 20 === 0);
      const slabVar = hash2i(slabIdx, treadIdx, 1811);
      const centerDist = Math.abs(x - 39.5) / 32.0;
      const footWear = clamp(1.0 - centerDist * centerDist, 0, 1);

      let topY = 7;
      let mat = isCheek ? 'ashlar' : 'stone';
      let col = isCheek
        ? mixHex(0x767168, cheekAshlar, 0.35 + slabVar * 0.55)
        : mixHex(treadMid, treadLight, 0.25 + slabVar * 0.55);

      if (!isCheek && footWear > 0.35) {
        col = mixHex(col, treadWear, (footWear - 0.35) * 0.45);
      }

      if (isRiserSeam || isJointX) {
        topY = 5;
        mat = (grain < 0.35) ? 'soil' : 'stone';
        col = mixHex(jointCol, grooveDark, grain * 0.4);
      } else if (isGroove && !isCheek) {
        topY = 6;
        mat = 'stone';
        col = mixHex(grooveDark, treadMid, 0.35);
      } else if (isNosing) {
        topY = lz === 0 ? 6 : 7;
        col = mixHex(col, treadLight, 0.25);
      }

      col = scaleHex(col, 0.94 + grain * 0.12);
      fillColumn(g, x, z, topY, col, mat, grooveDark, 'stone');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer 19: bridge_deck_masonry — Heavy interlocking granite bridge deck slabs,
 * longitudinal wheel-runner track stones, dressed parapet edge kerbs, and forged
 * iron butterfly tie-clamps across key joints (true stone masonry, zero timber).
 */
function buildBridgeDeckMasonry() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const deckLight = 0x8f8a80;
  const deckMid = 0x76726a;
  const runnerLight = 0x999387;
  const kerbAshlar = 0x9d978b;
  const ironClamp = 0x3b3f44;
  const mortarCol = 0x48443e;

  for (let z = 0; z < D; z += 1) {
    const sz = (z + 5) % D;
    const szK = (z + 10) % D;
    const szR = (z + 8) % D;
    const course = Math.floor(sz / 10);
    const lz = sz % 10;
    const xShift = (course & 1) * 8;

    for (let x = 0; x < W; x += 1) {
      const grain = hash2i(x, z, 1901);
      const isKerb = x < 8 || x >= 72;
      const isWheelRunner = (x >= 16 && x < 28) || (x >= 52 && x < 64);

      let topY = 7;
      let mat = 'stone';
      let col;

      if (isKerb) {
        const kBlock = Math.floor(szK / 20);
        const isKJoint = (szK % 20) === 0;
        const kVar = hash2i(kBlock, x < 8 ? 1 : 2, 1907);
        topY = isKJoint ? 6 : 8;
        mat = isKJoint ? 'soil' : 'ashlar';
        col = isKJoint ? mortarCol : mixHex(0x837e74, kerbAshlar, 0.35 + kVar * 0.55);
      } else if (isWheelRunner) {
        const rBlock = Math.floor(szR / 16);
        const lzR = szR % 16;
        const isRJoint = lzR === 0 || x === 16 || x === 27 || x === 52 || x === 63;
        const isClamp = (lzR === 0 || lzR === 1 || lzR === 15) && (x === 21 || x === 22 || x === 57 || x === 58);
        const rVar = hash2i(rBlock, x < 40 ? 3 : 4, 1913);

        if (isClamp) {
          topY = 7;
          mat = 'iron';
          col = mixHex(ironClamp, 0x585e66, grain * 0.5);
        } else if (isRJoint) {
          topY = 5;
          mat = (grain < 0.45) ? 'soil' : 'stone';
          col = mixHex(mortarCol, deckMid, 0.25);
        } else {
          mat = 'ashlar';
          col = mixHex(deckMid, runnerLight, 0.45 + rVar * 0.45);
        }
      } else {
        const sx = (x + xShift) % W;
        const bCol = Math.floor(sx / 16);
        const lx = sx % 16;
        const isJoint = lx === 0 || lz === 0;
        const bVar = hash2i(bCol, course, 1931);
        if (isJoint) {
          topY = 5;
          mat = (grain < 0.5) ? 'soil' : 'stone';
          col = mixHex(mortarCol, 0x59554d, grain * 0.35);
        } else {
          mat = 'stone';
          col = mixHex(deckMid, deckLight, 0.25 + bVar * 0.65);
        }
      }

      col = scaleHex(col, 0.94 + grain * 0.12);
      fillColumn(g, x, z, topY, col, mat, mortarCol, 'stone');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer 21: gravel_shoulder — Graded crushed-stone road shoulder transitioning
 * laterally from dense road-edge angular gravel into compacted sandy earth
 * and sparse hardy roadside grass tufts (stone dominant, road_sd strip_z).
 */
function buildGravelShoulder() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const gravelLight = 0x9b9589;
  const gravelMid = 0x807a6f;
  const gravelDark = 0x645f57;
  const earthBase = 0x6b5843;
  const earthDark = 0x524231;
  const tuftGreen = 0x566c36;
  const tuftDry = 0x767443;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const lateralT = x / (W - 1); // 0=roadside gravel, 1=outer grassy bank
      const macro = periodicFbm(x, z, 2111);
      const cluster = periodicNoise(x, z, 20, 20, 2129);
      const pebble = periodicNoise(x, z, 40, 40, 2141);
      const grain = hash2i(x, z, 2153);

      // Stepped shoulder rise toward outer bank + local gravel clumps
      let topY = 5 + Math.round(lateralT * 1.4 + (macro - 0.5) * 1.2);
      let mat = 'stone';
      let col;

      const gravelProb = clamp(0.88 - lateralT * 0.42 + (cluster - 0.5) * 0.35, 0.18, 0.96);
      const grassProb = clamp((lateralT - 0.58) * 0.85 + (macro - 0.55) * 0.30, 0.0, 0.55);

      if (lateralT > 0.60 && pebble < grassProb && cluster > 0.42) {
        mat = 'foliage';
        topY = Math.min(8, topY + 1);
        col = mixHex(tuftGreen, tuftDry, grain * 0.65);
      } else if (pebble < gravelProb) {
        mat = 'stone';
        if (pebble > gravelProb * 0.72) {
          topY = Math.min(8, topY + 1);
        }
        col = mixHex(gravelDark, gravelLight, clamp(cluster * 0.55 + grain * 0.45, 0, 1));
        if (macro > 0.6) col = mixHex(col, gravelMid, 0.35);
      } else {
        mat = 'soil';
        col = mixHex(earthDark, earthBase, clamp(macro * 0.6 + grain * 0.4, 0, 1));
      }

      col = scaleHex(col, 0.92 + grain * 0.16);
      fillColumn(g, x, z, topY, col, mat, earthDark, 'soil');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer 23: tree_pit_mulch_soil — Rich urban tree-pit organic bed of dark
 * composted loam, shredded dark-cedar bark mulch chips, drainage pebbles,
 * and subtle shade-moss tufts (world_xz, exact tile_xz wrap).
 */
function buildTreePitMulchSoil() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const loamDark = 0x342519;
  const loamMid = 0x483322;
  const mulchWarm = 0x624127;
  const mulchCedar = 0x734b2e;
  const mossShade = 0x3e5c29;
  const pebbleCol = 0x726d65;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const macro = periodicFbm(x, z, 2309);
      const chipField = periodicNoise(x, z, 20, 40, 2333);
      const mossPatch = periodicNoise(x, z, 8, 8, 2347);
      const grain = hash2i(x, z, 2371);

      let topY = 5 + Math.round((macro - 0.5) * 1.6);
      let mat = 'soil';
      let col = mixHex(loamDark, loamMid, clamp(macro * 0.7 + grain * 0.3, 0, 1));

      if (chipField > 0.74) {
        mat = 'timber';
        topY = Math.min(7, topY + 1);
        col = mixHex(mulchWarm, mulchCedar, (chipField - 0.74) / 0.26);
      } else if (mossPatch > 0.76 && macro < 0.56) {
        mat = 'foliage';
        col = mixHex(mossShade, 0x4f7133, grain * 0.6);
      } else if (chipField < 0.085 && macro > 0.45) {
        mat = 'stone';
        col = mixHex(pebbleCol, 0x8a847b, grain * 0.5);
      }

      col = scaleHex(col, 0.90 + grain * 0.20);
      fillColumn(g, x, z, topY, col, mat, loamDark, 'soil');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer Ext: surf_underdark_mycelium_basalt — Fractured hexagonal dark-basalt
 * cave floor slabs separated by recessed damp mineral crevices threaded with
 * branching bioluminescent cyan-lilac mycelium filaments and tiny micro-cap
 * fungal clusters (world_xz, exact tile_xz wrap).
 */
function buildUnderdarkMyceliumBasalt() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const basaltAbyss = 0x1a1e26;
  const basaltDeep = 0x252b36;
  const basaltMid = 0x323947;
  const basaltCrown = 0x424a5a;
  const basaltRim = 0x4e586a;
  const basaltSlate = 0x3d4452;
  const basaltMineral = 0x3d4e5d;

  const siltDark = 0x191e26;
  const siltDamp = 0x242e39;
  const siltCalcite = 0x425160;

  const hyphaCyanDim = 0x2d6470;
  const hyphaLilacDim = 0x493f70;
  const myceCyan = 0x46bcc6;
  const myceCyanBright = 0x78e2df;
  const myceLilac = 0x8a70ca;
  const myceLilacBright = 0xb89aed;

  const capCyan = 0x52c4cd;
  const capCyanTip = 0x84eae4;
  const capLilac = 0x947bd6;
  const capLilacTip = 0xc3a8f0;
  const capUnderCyan = 0x2d535f;
  const capUnderLilac = 0x423560;

  const freqX = 5;
  const freqZ = 6; // even so hexagonal row stagger wraps seamlessly along Z
  const topYBuf = new Int16Array(W * D);
  const colBuf = new Uint32Array(W * D);
  const matBuf = new Array(W * D);
  const pocketScore = new Float32Array(W * D);
  const pocketPhase = new Float32Array(W * D);

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const idx = z * W + x;
      const warpX = (periodicFbm(x, z, 4103) - 0.5) * 4.2;
      const warpZ = (periodicFbm(x, z, 4127) - 0.5) * 4.2;
      // +0.5 cell shift centers hex slabs across x=0/79 and z=0/79 so seams never lie on a continuous crack
      const u = ((x + warpX) / W) * freqX + 0.5;
      const v = ((z + warpZ) / D) * freqZ + 0.5;

      const vor = periodicVoronoi(u, v, freqX, freqZ, 0.28, 4153, true);
      const subCrack = periodicVoronoi(
        ((x + warpX * 0.4) / W) * 10 + 0.5,
        ((z + warpZ * 0.4) / D) * 12 + 0.5,
        10,
        12,
        0.34,
        4177,
        true
      );

      const macro = periodicFbm(x, z, 4211);
      const detail = periodicNoise(x, z, 20, 20, 4229);
      const micro = periodicNoise(x, z, 40, 40, 4243);
      const grain = hash2i(x, z, 4261);

      // Multi-scale branching mycelium filaments threading crevices with colony modulation
      const colony = periodicFbm(x, z, 4283);
      const huePhase = periodicNoise(x, z, 4, 4, 4297);
      const wxF = x + (periodicNoise(x, z, 8, 8, 4327) - 0.5) * 7.5;
      const wzF = z + (periodicNoise(x, z, 8, 8, 4339) - 0.5) * 7.5;
      const ridgeA = periodicRidged(wxF, wzF, 8, 8, 4357);
      const ridgeB = periodicRidged(wxF + 13, wzF - 9, 16, 16, 4373);
      const veinField = ridgeA * 0.58 + ridgeB * 0.42;
      // Blend smoothly cyan <-> periwinkle <-> lilac instead of hard hue cutoff
      const lilacT = clamp((huePhase - 0.34) / 0.32, 0, 1);

      const isTriplePocket = vor.triple < 0.22 && vor.edge < 0.125;
      const isCrevice = vor.edge < 0.088 || isTriplePocket;
      const isShoulder = !isCrevice && vor.edge < 0.165;
      const isHairline = !isCrevice && subCrack.edge < 0.036 && vor.cellId > 0.44;

      pocketScore[idx] = isCrevice ? clamp((0.23 - vor.triple) * 4.5, 0, 1) * (0.45 + colony * 0.55) : 0;
      pocketPhase[idx] = lilacT;

      // Height discipline: crevice floor y=5 (rare triple pocket center y=4),
      // slab rim shoulder y=6, slab interior crown y=6..7 -> strictly <= 2 vox step everywhere
      const slabCrownElev = vor.cellId > 0.56 ? 7 : 6;
      const tilt = (vor.rx * (hash2i(vor.cellX, vor.cellZ, 4391) - 0.5) + vor.rz * (hash2i(vor.cellX, vor.cellZ, 4397) - 0.5)) * 0.9;
      let topY = clamp(Math.round(slabCrownElev + tilt), 6, 7);
      let mat = 'stone';
      let col;

      if (isCrevice) {
        topY = (isTriplePocket && vor.edge < 0.05) ? 4 : 5;
        mat = 'soil';
        const dampMix = clamp(detail * 0.55 + macro * 0.45, 0, 1);
        col = mixHex(siltDark, siltDamp, dampMix);
        if (vor.edge > 0.05 && micro > 0.62) {
          col = mixHex(col, siltCalcite, 0.34 + grain * 0.2);
        }

        // Delicate branching filaments (1-2 vox bright core flanked by dim hyphae sheath)
        const branchStrength = (colony > 0.32 ? 1.0 : 0.52) * veinField;
        const coreThresh = isTriplePocket ? 0.845 : 0.87;
        const sheathThresh = coreThresh - 0.095;
        const threadCore = vor.edge < 0.024 && colony > 0.46 && ridgeA > 0.74;
        if (colony > 0.30 && (branchStrength > coreThresh || threadCore)) {
          mat = 'emissive_rune';
          const intensity = clamp((Math.max(branchStrength, 0.84) - coreThresh + 0.08) * 5.0, 0, 1);
          const baseGlow = mixHex(myceCyan, myceLilac, lilacT);
          const peakGlow = mixHex(myceCyanBright, myceLilacBright, lilacT);
          col = mixHex(baseGlow, peakGlow, intensity * 0.72 + grain * 0.28);
        } else if (colony > 0.25 && branchStrength > sheathThresh) {
          mat = 'foliage';
          const dimH = mixHex(hyphaCyanDim, hyphaLilacDim, lilacT);
          const midH = mixHex(myceCyan, myceLilac, lilacT);
          col = mixHex(dimH, midH, 0.28 + grain * 0.22);
        }
      } else {
        // Fractured hexagonal dark-basalt slab surface
        const slabShade = clamp(vor.cellId * 0.40 + detail * 0.36 + micro * 0.24, 0, 1);
        col = mixHex(basaltDeep, basaltCrown, slabShade);
        if (vor.cellId < 0.32) {
          col = mixHex(col, basaltSlate, 0.38);
        }
        if (isShoulder) {
          topY = 6;
          col = mixHex(col, basaltRim, clamp((0.165 - vor.edge) * 6.0, 0, 0.48));
          if (detail > 0.56) {
            col = mixHex(col, basaltMineral, 0.34);
          }
          // Fine wispy mycelium filament creeping slightly onto the damp inner bevel
          if (colony > 0.48 && veinField > 0.905 && vor.edge < 0.13) {
            mat = 'emissive_rune';
            col = mixHex(myceCyan, myceLilac, lilacT);
          } else if (colony > 0.42 && veinField > 0.835 && vor.edge < 0.145) {
            mat = 'foliage';
            col = mixHex(hyphaCyanDim, hyphaLilacDim, lilacT);
          }
        } else if (isHairline) {
          topY = 5;
          col = mixHex(basaltAbyss, basaltDeep, grain * 0.45);
          if (colony > 0.54 && veinField > 0.895) {
            mat = 'emissive_rune';
            col = mixHex(myceCyan, myceLilac, lilacT);
          }
        } else if (micro > 0.84) {
          col = mixHex(col, basaltRim, 0.40);
        } else if (micro < 0.14) {
          col = mixHex(col, basaltAbyss, 0.36);
        }
      }

      topYBuf[idx] = topY;
      colBuf[idx] = scaleHex(col, mat === 'emissive_rune' ? (0.94 + grain * 0.10) : (0.92 + grain * 0.16));
      matBuf[idx] = mat;
    }
  }

  // Stamp sparse tiny micro-cap fungal clusters strictly inside damp triple-junction pockets
  // using exact periodic wrapping (mod W/D) so seams stay continuous.
  const clusterSpacing = 12;
  for (let bz = 0; bz < D; bz += clusterSpacing) {
    for (let bx = 0; bx < W; bx += clusterSpacing) {
      let bestX = -1;
      let bestZ = -1;
      let bestS = 0.46;
      for (let dz = 0; dz < clusterSpacing; dz += 1) {
        const z = (bz + dz) % D;
        for (let dx = 0; dx < clusterSpacing; dx += 1) {
          const x = (bx + dx) % W;
          const s = pocketScore[z * W + x];
          if (s > bestS) {
            bestS = s;
            bestX = x;
            bestZ = z;
          }
        }
      }
      if (bestX < 0 || hash2i(bx, bz, 4421) > 0.56) continue;

      const lilacT = pocketPhase[bestZ * W + bestX];
      const capMain = mixHex(capCyan, capLilac, lilacT);
      const capTip = mixHex(capCyanTip, capLilacTip, lilacT);
      const capUnder = mixHex(capUnderCyan, capUnderLilac, lilacT);

      const baseH = topYBuf[bestZ * W + bestX];
      const capH = clamp(baseH + 1, 5, 6);
      // Crisp micro-cap rosette + optional tiny companion cap
      const stamps = [
        [0, 0, 'core'],
        [-1, 0, 'rim'],
        [1, 0, 'rim'],
        [0, -1, 'rim'],
        [0, 1, 'rim'],
      ];
      if (hash2i(bestX, bestZ, 4447) > 0.38) {
        const sx = hash2i(bestX, bestZ, 4451) > 0.5 ? 2 : -2;
        const sz = hash2i(bestX, bestZ, 4457) > 0.5 ? 1 : -1;
        stamps.push([sx, sz, 'sat']);
      }
      for (const [ox, oz, role] of stamps) {
        const tx = ((bestX + ox) % W + W) % W;
        const tz = ((bestZ + oz) % D + D) % D;
        const tIdx = tz * W + tx;
        if (topYBuf[tIdx] > 6) continue;
        const gVar = hash2i(tx, tz, 4481);
        if (role === 'core') {
          topYBuf[tIdx] = Math.max(topYBuf[tIdx], capH);
          matBuf[tIdx] = 'emissive_rune';
          colBuf[tIdx] = scaleHex(capTip, 0.94 + gVar * 0.08);
        } else if (role === 'sat') {
          topYBuf[tIdx] = Math.max(topYBuf[tIdx], Math.max(5, capH - 1));
          matBuf[tIdx] = 'foliage';
          colBuf[tIdx] = scaleHex(mixHex(capMain, capTip, 0.36), 0.92 + gVar * 0.14);
        } else {
          topYBuf[tIdx] = Math.max(topYBuf[tIdx], capH);
          matBuf[tIdx] = 'foliage';
          colBuf[tIdx] = scaleHex(mixHex(capUnder, capMain, 0.55 + gVar * 0.30), 0.92 + gVar * 0.14);
        }
      }
    }
  }

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const idx = z * W + x;
      fillColumn(g, x, z, topYBuf[idx], colBuf[idx], matBuf[idx], basaltAbyss, 'stone');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer Ext: surf_karst_salt_flagstone — Pale salt-crusted karst limestone
 * flagstones with eroded bedding ridges, shallow dry mineral brine channels
 * following widened solution joints, and bright crystalline salt-evaporite rims
 * along flagstone seams (tile_xz). Zero fluid placeholders.
 */
function buildKarstSaltFlagstone() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const limestoneBright = 0xd6cfc0;
  const limestoneMid = 0xc1b8a5;
  const limestoneWarm = 0xb9aa92;
  const limestoneCool = 0xa9aeb0;
  const limestoneShade = 0x908c82;

  const saltChalk = 0xddddd2;
  const saltBright = 0xe8ebe7;
  const saltCrystal = 0xf0f2ef;
  const saltBlueWhite = 0xdce6e7;

  const channelStoneDark = 0x5c696d;
  const channelStoneMid = 0x717f82;
  const channelSiltPale = 0xaba99c;
  const channelSiltMid = 0x92948b;

  // Periodic channel-width modulation for each of the 4 courses / vertical joints
  const mainRunnelCourse = 1; // solution-widened brine channel follows course seam 1->2
  const crossRunnelCols = [1, 3];

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const warpX = (periodicFbm(x, z, 5107) - 0.5) * 4.4;
      const warpZ = (periodicFbm(x, z, 5119) - 0.5) * 4.4;

      // Phase-shift both X and Z so tile seams cut cleanly across limestone slabs, never down a joint
      const rz = (((z + 10 + warpZ * 0.78) % D) + D) % D;
      const course = Math.floor(rz / 20);
      const lz = rz - course * 20;
      const courseDistZ = Math.min(lz, 20 - lz);
      const nearCourseIdx = lz < 10 ? course : (course + 1) % 4;

      // Asymmetric running-bond offsets break rigid checkerboard repetition
      const rowOffsets = [0, 9, 4, 13];
      const rx = (((x + 7 + rowOffsets[course] + warpX * 0.82) % W) + W) % W;
      const slabCol = Math.floor(rx / 20);
      const lx = rx - slabCol * 20;
      const courseDistX = Math.min(lx, 20 - lx);
      const nearColIdx = lx < 10 ? slabCol : (slabCol + 1) % 4;

      // Rounded eroded flagstone corner distance (karst clint softening)
      const cornerFactor = Math.max(0, 3.0 - courseDistX) * Math.max(0, 3.0 - courseDistZ) * 0.24;
      const jointDist = Math.min(courseDistX, courseDistZ) - cornerFactor;

      const slabId = hash2i(slabCol, course, 5147);
      const slabTone = hash2i(slabCol + 13, course + 7, 5171);
      const macro = periodicFbm(x, z, 5197);
      const detail = periodicNoise(x, z, 20, 20, 5209);
      const crustNoise = periodicNoise(x, z, 40, 40, 5227);
      const grain = hash2i(x, z, 5233);

      // Solution-widened shallow dry brine channels strictly aligned along tectonic flagstone joints
      const isMainZChannel = nearCourseIdx === mainRunnelCourse || (nearCourseIdx === 3 && macro < 0.42);
      const isMainXChannel = crossRunnelCols.includes(nearColIdx) && (nearCourseIdx === mainRunnelCourse || macro < 0.48);
      const localWidening = (isMainZChannel || isMainXChannel) ? (0.72 + (1 - macro) * 0.95) : 0.0;
      const channelHalfW = 0.88 + localWidening;
      // Guarantee >= 1.55 vox evaporite salt lip so warped coords never skip from channel (y=4) to ridge (y=7)
      const rimOuterW = channelHalfW + 1.55 + (crustNoise - 0.45) * 0.45;
      const shelfOuterW = rimOuterW + 1.05 + (detail - 0.5) * 0.75;

      // Subtle directional karst bedding ridges (rillenkarren), exact periodic frequencies on 80x80
      const dipFreq = slabId > 0.5 ? 2 : 1;
      const dipPhase = ((x * dipFreq + z) / W) * TWO_PI * 2 + slabId * 4.5 + macro * 1.6;
      const beddingWave = Math.sin(dipPhase) * 0.5 + 0.5;
      const microPore = Math.sin(((x - z * 2) / W) * TWO_PI * 6 + detail * 1.8) * 0.5 + 0.5;

      const isBrineChannel = jointDist < channelHalfW;
      const isSaltLip = !isBrineChannel && jointDist < rimOuterW;
      const isSaltShelf = !isBrineChannel && !isSaltLip && jointDist < shelfOuterW && (detail > 0.46 || crustNoise > 0.56);

      let topY;
      let mat;
      let col;

      if (isBrineChannel) {
        topY = 4;
        const siltPatch = clamp(detail * 0.56 + macro * 0.44, 0, 1);
        if (siltPatch > 0.52) {
          mat = 'sand';
          col = mixHex(channelSiltMid, channelSiltPale, clamp((siltPatch - 0.52) * 2.0, 0, 1));
          if (crustNoise > 0.80) {
            col = mixHex(col, saltChalk, 0.42);
          }
        } else {
          mat = 'stone';
          col = mixHex(channelStoneDark, channelStoneMid, clamp(siltPatch * 1.45 + microPore * 0.16, 0, 1));
        }
        // Sparse evaporite crystal flecks stranded in drying brine channel banks
        if (jointDist > channelHalfW - 0.55 && crustNoise > 0.74) {
          mat = 'glaze';
          col = mixHex(saltBlueWhite, saltBright, grain * 0.55);
        }
      } else if (isSaltLip) {
        // Always step cleanly through y=5 on the immediate brine bank -> strictly <= 2 vox max step
        topY = jointDist < channelHalfW + 1.05 ? 5 : 6;
        if (crustNoise > 0.42) {
          mat = 'glaze';
          col = mixHex(saltBlueWhite, saltCrystal, clamp(crustNoise * 0.72 + grain * 0.28, 0, 1));
        } else {
          mat = 'plaster';
          col = mixHex(saltChalk, saltBright, 0.30 + detail * 0.45);
        }
      } else {
        // Dominant pale karst limestone flagstones with subtle eroded bedding relief
        const distCenter = Math.hypot((lx - 10) / 10, (lz - 10) / 10);
        const centerDish = distCenter < 0.40 && slabId < 0.44;
        const safeFromChannel = jointDist > rimOuterW + 1.45;
        const ridgeLift = (beddingWave > 0.68 && !centerDish && safeFromChannel) ? 7 : 6;
        topY = ridgeLift;

        mat = beddingWave < 0.22 ? 'stone' : 'ashlar';
        col = mixHex(limestoneMid, limestoneBright, clamp(slabTone * 0.54 + beddingWave * 0.28 + microPore * 0.18, 0, 1));
        if (slabId > 0.62) {
          col = mixHex(col, limestoneWarm, 0.28);
        } else if (slabId < 0.30) {
          col = mixHex(col, limestoneCool, 0.30);
        }

        if (beddingWave < 0.18) {
          topY = 6;
          col = mixHex(col, limestoneShade, 0.20 + (0.18 - beddingWave) * 0.85);
        } else if (isSaltShelf) {
          mat = 'plaster';
          col = mixHex(col, saltChalk, 0.36 + crustNoise * 0.26);
        } else if (centerDish && crustNoise > 0.68) {
          mat = crustNoise > 0.85 ? 'glaze' : 'plaster';
          col = mixHex(saltChalk, saltBright, grain * 0.50);
        }
      }

      col = scaleHex(col, mat === 'glaze' ? (0.95 + grain * 0.06) : (0.93 + grain * 0.14));
      fillColumn(g, x, z, topY, col, mat, limestoneShade, 'stone');
    }
  }
  return snapshotGrid(g);
}

/**
 * Layer Ext: surf_cinder_scoria_ashfloor — Charred porous volcanic scoria basalt
 * blocks interspersed with wind-drifted ash hollows and rare deep-fissure
 * smoldering ember-amber glints (restrained realistic volcanic floor, tile_xz).
 * Zero magma/lava fluid placeholders (uses stone, sand, soil, emissive_rune).
 */
function buildCinderScoriaAshfloor() {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VOXEL_SIZE_M });
  const scoriaPore = 0x18171a;
  const scoriaChar = 0x252224;
  const scoriaMid = 0x353133;
  const scoriaRidge = 0x474242;
  const scoriaRustDark = 0x4c2d25;
  const scoriaRustMid = 0x693b2e;
  const slagHotWall = 0x703221;

  const cinderDark = 0x302c2b;
  const cinderMid = 0x423b39;
  const ashDark = 0x524e4c;
  const ashMid = 0x67635f;
  const ashLight = 0x7b7772;
  const ashDriftCrest = 0x88837d;

  const emberCherry = 0x9b3b1b;
  const emberOrange = 0xc95e1f;
  const emberAmber = 0xe38a2e;
  const emberCore = 0xefa944;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const warpX = (periodicFbm(x, z, 6101) - 0.5) * 5.0;
      const warpZ = (periodicFbm(x, z, 6113) - 0.5) * 5.0;

      // +0.5 cell offset centers scoria blocks over tile edges so seams cross solid stone/ash cleanly
      const vor = periodicVoronoi(
        ((x + warpX) / W) * 4 + 0.5,
        ((z + warpZ) / D) * 4 + 0.5,
        4,
        4,
        0.34,
        6131,
        false
      );
      const subVor = periodicVoronoi(
        ((x + warpX * 0.5) / W) * 8 + 0.5,
        ((z + warpZ * 0.5) / D) * 8 + 0.5,
        8,
        8,
        0.36,
        6151,
        true
      );

      // Periodic windward ash-drift vector aligned smoothly across (2*x - z)
      const windMacro = periodicFbm(x, z, 6173);
      const windDrift = periodicNoise(x, z, 4, 4, 6187) * 0.55 + windMacro * 0.45;
      const windRipple = Math.sin(((x + z * 2) / W) * TWO_PI * 5 + windMacro * 1.8) * 0.5 + 0.5;
      const leeward = Math.sin(((x * 2 - z) / W) * TWO_PI * 2 + windMacro * 2.4) * 0.5 + 0.5;
      const rustPatch = periodicNoise(x, z, 8, 8, 6197);
      const vesicle = periodicNoise(x, z, 40, 40, 6211);
      // Higher-frequency periodic ember envelope produces 3-4 small varied glints instead of 1 repeating spot
      const heatPocket = periodicNoise(x, z, 6, 6, 6229) * 0.65 + periodicNoise(x, z, 12, 12, 6239) * 0.35;
      const emberPulse = periodicNoise(x, z, 20, 20, 6247);
      const grain = hash2i(x, z, 6263);

      // Ash hollows flow smoothly across low wind-scoured basins, lapping over block edges
      const isDeepFissure = vor.edge < 0.050 && windDrift > 0.36;
      const isSubCrack = !isDeepFissure && subVor.edge < 0.040 && vor.cellId > 0.36;
      const basinField = windDrift + (leeward - 0.5) * 0.22 + (vor.edge < 0.14 ? -0.10 : 0.04);
      const isAshHollow = !isDeepFissure && basinField < 0.45;
      const isAshRim = !isDeepFissure && !isAshHollow && (basinField < 0.52 || (vor.edge < 0.095 && leeward < 0.58));

      let topY;
      let mat;
      let col;

      if (isDeepFissure) {
        topY = 4; // max step <= 2 from neighboring scoria rims (y=5..6)
        const hotMask = heatPocket > 0.61 && emberPulse > 0.50 && vor.edge < 0.032;
        const glowEdge = heatPocket > 0.58 && emberPulse > 0.40 && vor.edge < 0.046;
        if (hotMask) {
          mat = 'emissive_rune';
          const coreT = clamp((heatPocket - 0.61) * 4.0 + (emberPulse - 0.50) * 2.0, 0, 1);
          col = coreT > 0.72
            ? mixHex(emberAmber, emberCore, (coreT - 0.72) * 3.0)
            : mixHex(emberOrange, emberAmber, coreT * 1.25);
        } else if (glowEdge) {
          if (emberPulse > 0.64 && vor.edge < 0.036) {
            mat = 'emissive_rune';
            col = mixHex(emberCherry, emberOrange, grain * 0.65);
          } else {
            mat = 'stone';
            col = mixHex(scoriaPore, slagHotWall, 0.50 + grain * 0.26);
          }
        } else {
          mat = grain < 0.58 ? 'soil' : 'stone';
          col = mixHex(scoriaPore, cinderDark, grain * 0.65);
        }
      } else if (isAshHollow) {
        topY = (basinField < 0.34 && windRipple < 0.35) ? 4 : 5;
        mat = 'sand';
        // Soft natural wind-ripple modulation (avoids harsh zebra stripes)
        const rippleMix = clamp(windRipple * 0.28 + (0.45 - basinField) * 1.85 + grain * 0.14, 0, 1);
        col = mixHex(ashDark, ashLight, rippleMix);
        if (windRipple > 0.74 && basinField < 0.40) {
          col = mixHex(col, ashDriftCrest, 0.36);
        }
        // Dark volcanic cinder grit blown into ash pockets
        if (vesicle < 0.12) {
          mat = 'soil';
          col = mixHex(cinderDark, cinderMid, grain * 0.62);
        }
      } else if (isAshRim) {
        topY = 5;
        mat = 'soil';
        col = mixHex(cinderDark, ashMid, clamp(leeward * 0.48 + (0.52 - basinField) * 2.6 + grain * 0.18, 0, 1));
      } else {
        // Raised charred porous volcanic scoria basalt blocks (y=6 interior, y=7 far from cracks, y=5..6 at rims)
        const rimDrop = vor.edge < 0.11 ? -1 : 0;
        const crownLift = (vor.cellId > 0.64 && vor.edge > 0.16 && vesicle > 0.30) ? 1 : 0;
        topY = clamp(6 + crownLift + rimDrop, 5, 7);
        mat = 'stone';

        const blockShade = clamp(vor.cellId * 0.42 + subVor.cellId * 0.26 + grain * 0.32, 0, 1);
        col = mixHex(scoriaChar, scoriaRidge, blockShade);

        // Iron-oxidized dark maroon/rust scoria weathering patches
        if (rustPatch > 0.62) {
          const rustAmt = clamp((rustPatch - 0.62) * 2.1, 0, 0.72);
          col = mixHex(col, mixHex(scoriaRustDark, scoriaRustMid, subVor.cellId), rustAmt);
        }

        // Vesicular porous slag pitting
        if (vesicle < 0.24) {
          topY = Math.max(5, topY - 1);
          col = mixHex(scoriaPore, scoriaChar, grain * 0.48);
        } else if (isSubCrack) {
          topY = Math.max(5, topY - 1);
          col = mixHex(scoriaPore, scoriaMid, 0.28);
        } else if (vesicle > 0.84) {
          col = mixHex(col, scoriaRidge, 0.46);
        }

        // Subtle wind-blown ash dusting on upper leeward ledges
        if (leeward < 0.30 && vesicle > 0.66 && vor.edge > 0.13) {
          col = mixHex(col, ashDark, 0.36);
        }
      }

      col = scaleHex(col, mat === 'emissive_rune' ? (0.94 + grain * 0.08) : (0.92 + grain * 0.16));
      fillColumn(g, x, z, topY, col, mat, scoriaPore, 'stone');
    }
  }
  return snapshotGrid(g);
}

export const CANONICAL_KIT_BUILDERS = Object.freeze({
  natural_soil: buildNaturalSoil,
  natural_rock: buildNaturalRock,
  natural_forest_duff: buildNaturalForestDuff,
  gutter_channel_stone: buildGutterChannelStone,
  gutter_iron_grate: buildGutterIronGrate,
  curb_dressed_stone: buildCurbDressedStone,
  sidewalk_flagstone: buildSidewalkFlagstone,
  frontage_apron_tile: buildFrontageApronTile,
  stair_tread_stone: buildStairTreadStone,
  bridge_deck_masonry: buildBridgeDeckMasonry,
  gravel_shoulder: buildGravelShoulder,
  tree_pit_mulch_soil: buildTreePitMulchSoil,
  surf_underdark_mycelium_basalt: buildUnderdarkMyceliumBasalt,
  surf_karst_salt_flagstone: buildKarstSaltFlagstone,
  surf_cinder_scoria_ashfloor: buildCinderScoriaAshfloor,
});

export function buildCanonicalKitGrid(kitId) {
  const fn = CANONICAL_KIT_BUILDERS[kitId];
  if (!fn) {
    throw new Error(`No canonical generator registered for kitId "${kitId}"`);
  }
  return fn();
}
