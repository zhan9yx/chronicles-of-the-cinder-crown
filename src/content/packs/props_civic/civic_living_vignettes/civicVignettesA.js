/**
 * @file src/content/packs/props_civic/civic_living_vignettes/civicVignettesA.js
 * Shared pure-JS voxel helpers + first 3 Living-Town Civic Social Vignette builders
 * for `pack_civic_living_vignettes`:
 *   1. cvig_town_square_fountain_bench_arc
 *   2. cvig_tavern_outdoor_hearth_table_set
 *   3. cvig_bard_wooden_busking_stage
 *
 * Zero Three.js imports, zero matte_voxel, zero static water inside dry basins,
 * strictly 6-connected and grounded at y === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_CIVIC_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'glaze',
  'endgrain',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 23) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeCivicGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  for (const key of cleanKeys) {
    if (!CANONICAL_CIVIC_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_civic_living_vignettes`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

export function makeCivicPalettes() {
  return {
    // Limestone / warm civic ashlar
    limeXY: paint('ashlar', 0xc4b9a3, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.06 }),
    limeZY: paint('ashlar', 0xbcb09a, { plane: 'zy', courseH: 4, blockD: 10, variance: 0.06 }),
    limeXZ: paint('ashlar', 0xcfc5b0, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.05 }),
    limeTrim: paint('ashlar', 0xd8cfbc, { plane: 'xy', courseH: 3, blockW: 8, mortar: false, variance: 0.04 }),
    limeDark: paint('ashlar', 0x918674, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.07 }),
    // Granite / cobble curbs & plinths
    graniteXY: paint('ashlar', 0x6f7072, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    graniteZY: paint('ashlar', 0x68696c, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.08 }),
    graniteXZ: paint('ashlar', 0x777674, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.09 }),
    graniteDark: paint('ashlar', 0x4f5053, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    cobbleXZ: paint('ashlar', 0x867e70, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.11 }),
    // Plaster / stucco / bread / parchment (all channels <= 0xf0)
    plasterXY: paint('plaster', 0xd8cfb9, { plane: 'xy', variance: 0.05 }),
    parchment: paint('plaster', 0xe1d5b8, { plane: 'xy', variance: 0.04 }),
    breadCrust: paint('plaster', 0xb87638, { plane: 'xz', variance: 0.09 }),
    breadCrumb: paint('plaster', 0xdcc796, { plane: 'xy', variance: 0.05 }),
    cheese: paint('plaster', 0xd8ad4a, { plane: 'xz', variance: 0.05 }),
    foam: paint('plaster', 0xe3dac6, { plane: 'xz', variance: 0.04 }),
    // Weathered oak & honey timber
    oakXY: paint('timber', 0x785231, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.08 }),
    oakZY: paint('timber', 0x6e4a2c, { plane: 'zy', plankW: 4, plankLen: 22, variance: 0.08 }),
    oakXZ: paint('timber', 0x89603b, { plane: 'xz', plankW: 4, plankLen: 24, variance: 0.08 }),
    oakLightXZ: paint('timber', 0x9f7449, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.07 }),
    oakDarkXY: paint('timber', 0x4d321c, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.07 }),
    oakDarkZY: paint('timber', 0x472e19, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.07 }),
    oakDarkXZ: paint('timber', 0x543820, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.07 }),
    luteWood: paint('timber', 0x9d5e2f, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.07 }),
    luteTop: paint('timber', 0xc9a36a, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.04 }),
    endgrain: paint('endgrain', 0xb68a59, { variance: 0.08 }),
    // Roof tile & terracotta
    slateXY: paint('tile', 0x485461, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    slateZY: paint('tile', 0x434e5a, { plane: 'zy', courseH: 4, blockW: 6, variance: 0.08 }),
    slateDark: paint('tile', 0x333c46, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.07 }),
    terracotta: paint('tile', 0xb05d3b, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.08 }),
    terracottaDark: paint('tile', 0x8a452a, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.07 }),
    // Glazed mosaic / ceramic
    mosaicBlue: paint('glaze', 0x2f6b8c, { variance: 0.08 }),
    mosaicTeal: paint('glaze', 0x3d8b90, { variance: 0.07 }),
    mosaicCream: paint('glaze', 0xd3cbb4, { variance: 0.05 }),
    ceramicBrown: paint('glaze', 0x734a31, { variance: 0.07 }),
    ceramicSlate: paint('glaze', 0x4c6876, { variance: 0.08 }),
    ceramicSlateDark: paint('glaze', 0x384d58, { variance: 0.07 }),
    // Metals
    iron: paint('metal', 0x3a3f46, { variance: 0.07 }),
    ironDark: paint('metal', 0x26292e, { variance: 0.06 }),
    pewter: paint('metal', 0x8e959d, { variance: 0.07 }),
    steel: paint('metal', 0xaab2bc, { variance: 0.06 }),
    brass: paint('metal', 0xc89a40, { variance: 0.07 }),
    brassBright: paint('metal', 0xdcb45a, { variance: 0.05 }),
    bronze: paint('metal', 0x926e37, { variance: 0.08 }),
    bronzeDark: paint('metal', 0x624822, { variance: 0.07 }),
    verdigris: paint('metal', 0x4c7e70, { variance: 0.09 }),
    // Textiles (all channels <= 0xf0)
    crimson: paint('silk', 0x8c2329, { variance: 0.07 }),
    crimsonDark: paint('silk', 0x61171c, { variance: 0.06 }),
    goldTrim: paint('silk', 0xd4a43f, { variance: 0.05 }),
    ochreCanvas: paint('plaster', 0xb97b2c, { plane: 'xz', variance: 0.06 }),
    ochreDark: paint('plaster', 0x945f1e, { plane: 'xz', variance: 0.06 }),
    creamCanvas: paint('plaster', 0xdad0b8, { plane: 'xz', variance: 0.05 }),
    creamShade: paint('plaster', 0xbfb49b, { plane: 'xz', variance: 0.05 }),
    navyCloth: paint('silk', 0x284366, { variance: 0.07 }),
    sageCloth: paint('silk', 0x4b7048, { variance: 0.07 }),
    // Straw / rope / hay
    hay: paint('thatch', 0xc39c4b, { plane: 'xz', courseH: 2, blockW: 6, variance: 0.10 }),
    hayXY: paint('thatch', 0xb68f40, { plane: 'xy', courseH: 2, blockW: 6, variance: 0.10 }),
    rope: paint('thatch', 0xa68959, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    ropeDark: paint('thatch', 0x6f5734, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.07 }),
    // Soil & foliage
    soil: paint('plaster', 0x4a392b, { plane: 'xz', variance: 0.10 }),
    herbDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x3a6430 : 0x477338,
    herbMid: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x4f843c : 0x5f9646,
    herbTip: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x73aa52 : 0x84b861,
    lavender: (x, y, z) => ((x + z) & 1) === 0 ? 0x8062a6 : 0x9578b8,
    // Glass & warm lamps
    lanternGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf2de9a : 0xe8cd78,
    warmGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffb347 : 0xffd56e,
    warmCore: () => 0xffe49a,
  };
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalColor(colorOrFn, ix, iy, iz), matKey);
  }
}

export function drawCap(g, x, y, z, r, colorFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        setSafe(g, x + dx, y, z + dz, colorFn, matKey);
      }
    }
  }
}

/**
 * 6-connected Bresenham/supercover thick tapered line — guarantees zero diagonal breaks.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 1.6));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev && r < 1.3) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.12) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

/**
 * 6-connected chain of alternating link nubs between two anchors.
 */
export function drawChain(g, p0, p1, sag, colorFn, matKey = 'iron') {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const dist = Math.hypot(dx, dy, dz);
  const steps = Math.max(8, Math.ceil(dist * 2.2));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(p0[0] + dx * t);
    const y = Math.round(p0[1] + dy * t - Math.sin(t * Math.PI) * sag);
    const z = Math.round(p0[2] + dz * t);
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== x || py !== y || pz !== z) {
        if (px !== x) px += Math.sign(x - px);
        else if (py !== y) py += Math.sign(y - py);
        else if (pz !== z) pz += Math.sign(z - pz);
        setSafe(g, px, py, pz, colorFn, matKey);
      }
    }
    setSafe(g, x, y, z, colorFn, matKey);
    if (i % 4 === 1) {
      if (((i >> 2) & 1) === 0) setSafe(g, x + 1, y, z, colorFn, matKey);
      else setSafe(g, x, y, z + 1, colorFn, matKey);
    }
    prev = [x, y, z];
  }
}

/**
 * 6-connected ornate hanging lantern suspended from yTop downwards.
 * Core flame sits cleanly on yBot + 1 and touches cap underside for zero pruning.
 */
export function drawHangingLantern(g, cx, yTop, cz, cageH, cageR, metalFn, metalMat, glowFn, glassFn = null) {
  const yBot = yTop - cageH;
  const barR = Math.max(2, Math.round(cageR));
  // Tapered hood cap & suspension ring collar
  drawCap(g, cx, yTop + 2, cz, Math.max(1.0, barR * 0.45), metalFn, metalMat);
  drawCap(g, cx, yTop + 1, cz, Math.max(1.6, barR * 0.78), metalFn, metalMat);
  drawCap(g, cx, yTop, cz, barR + 0.9, metalFn, metalMat);
  // Base plate & bottom finial
  drawCap(g, cx, yBot, cz, barR + 0.5, metalFn, metalMat);
  setSafe(g, cx, yBot - 1, cz, metalFn, metalMat);
  // Corner cage bars (100% 6-connected yBot..yTop)
  const bars = [
    [-barR, -barR],
    [barR, -barR],
    [-barR, barR],
    [barR, barR],
  ];
  for (const [ox, oz] of bars) {
    for (let y = yBot; y <= yTop; y += 1) {
      setSafe(g, cx + ox, y, cz + oz, metalFn, metalMat);
    }
  }
  // Optional glass glazing panels on the 4 flat sides
  if (glassFn) {
    for (let y = yBot + 1; y <= yTop - 1; y += 1) {
      for (let u = -barR + 1; u <= barR - 1; u += 1) {
        setSafe(g, cx + u, y, cz + barR, glassFn, 'glass');
        setSafe(g, cx + u, y, cz - barR, glassFn, 'glass');
        setSafe(g, cx + barR, y, cz + u, glassFn, 'glass');
        setSafe(g, cx - barR, y, cz + u, glassFn, 'glass');
      }
    }
  }
  // Seated luminous flame core touching base plate yBot + 1 .. yTop - 1
  const gr = Math.max(0.9, barR - 1.2);
  for (let y = yBot + 1; y <= yTop - 1; y += 1) {
    const ir = Math.ceil(gr);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= gr + 0.1) {
          setSafe(g, cx + dx, y, cz + dz, glowFn, 'emissive_rune');
        }
      }
    }
  }
}

/**
 * Low rounded plaza or courtyard flagstone pad strictly grounded on y = 0..topY.
 */
export function drawRoundedPad(g, cx, cz, rx, rz, topY, floorFn, floorMat, curbFn, curbMat, opts = {}) {
  const seed = opts.seed ?? 7;
  const x0 = Math.max(0, Math.floor(cx - rx - 2));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx + 2));
  const z0 = Math.max(0, Math.floor(cz - rz - 2));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 2));
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const nx = (x - cx) / Math.max(1, rx);
      const nz = (z - cz) / Math.max(1, rz);
      const wob = opts.wobble ? (Math.sin(x * 0.17 + seed) + Math.cos(z * 0.19 - seed)) * opts.wobble : 0;
      const d = Math.hypot(nx, nz) + wob;
      if (d <= 0.98) {
        const isCurb = d > (opts.curbStart ?? 0.87);
        for (let y = 0; y <= topY; y += 1) {
          setSafe(g, x, y, z, isCurb ? curbFn : floorFn, isCurb ? curbMat : floorMat);
        }
      }
    }
  }
}

/**
 * Rounded rectangular stone curb terrace pad strictly grounded on y = 0..topY.
 */
export function drawRectPad(g, x0, z0, x1, z1, topY, floorFn, floorMat, curbFn, curbMat, opts = {}) {
  const cornerR = opts.cornerR ?? 4;
  const curbW = opts.curbW ?? 3;
  for (let z = Math.floor(z0); z <= Math.ceil(z1); z += 1) {
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x += 1) {
      const ix = Math.max(x0 + cornerR, Math.min(x1 - cornerR, x));
      const iz = Math.max(z0 + cornerR, Math.min(z1 - cornerR, z));
      const cd = Math.hypot(x - ix, z - iz);
      if (cd > cornerR + 0.25) continue;
      const edgeDist = Math.min(x - x0, x1 - x, z - z0, z1 - z);
      const isCurb = edgeDist < curbW || cd > cornerR - curbW + 0.4;
      for (let y = 0; y <= topY; y += 1) {
        setSafe(g, x, y, z, isCurb ? curbFn : floorFn, isCurb ? curbMat : floorMat);
      }
    }
  }
}

/**
 * Fluted terracotta herb pot seated at yBase with soil bed and layered green herb sprigs.
 */
export function drawPottedHerb(g, cx, yBase, cz, potR, potH, P, opts = {}) {
  // Base ring & flared body
  for (let dy = 0; dy <= potH; dy += 1) {
    const t = dy / Math.max(1, potH);
    const flare = t > 0.82 ? 1.16 : 0.72 + Math.pow(t, 0.75) * 0.34;
    const r = potR * flare;
    const ir = Math.ceil(r + 0.5);
    const colFn = dy === potH || dy === 0 ? P.terracottaDark : P.terracotta;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        const isFlute = dy > 1 && dy < potH - 1 && Math.abs(Math.sin(Math.atan2(dz, dx) * 8)) < 0.14;
        const rr = isFlute ? r - 0.35 : r;
        if (d <= rr + 0.1) {
          if (dy >= potH - 1 && d < rr - 1.1) {
            setSafe(g, cx + dx, yBase + dy, cz + dz, P.soil, 'soil');
          } else {
            setSafe(g, cx + dx, yBase + dy, cz + dz, colFn, 'tile');
          }
        }
      }
    }
  }
  // Solid soil mound inside rim so herb stems are 100% 6-connected from base up
  const soilY = yBase + potH - 1;
  drawCap(g, cx, soilY - 1, cz, Math.max(1.8, potR * 0.9), P.soil, 'soil');
  drawCap(g, cx, soilY, cz, Math.max(1.5, potR * 0.85), P.soil, 'soil');
  drawCap(g, cx, soilY + 1, cz, Math.max(1.2, potR * 0.65), P.soil, 'soil');
  // Layered woody herb stems & leaf tufts (rosemary / basil / optional lavender)
  const sprigCount = opts.sprigs ?? 7;
  const herbH = opts.herbH ?? Math.round(potH * 1.15);
  const seed = opts.seed ?? 31;
  for (let i = 0; i < sprigCount; i += 1) {
    const a = (i / sprigCount) * Math.PI * 2 + hash2(i, seed, 5) * 0.5;
    const rad = (i === 0 ? 0 : potR * (0.28 + hash2(seed, i, 9) * 0.32));
    const bx = Math.round(cx + Math.cos(a) * rad);
    const bz = Math.round(cz + Math.sin(a) * rad);
    const tx = Math.round(cx + Math.cos(a) * (rad + potR * 0.52));
    const tz = Math.round(cz + Math.sin(a) * (rad + potR * 0.52));
    const ty = soilY + Math.round(herbH * (i === 0 ? 1.05 : 0.68 + hash2(i, 3, seed) * 0.34));
    drawBeam(g, [bx, soilY + 1, bz], [tx, ty, tz], 0.85, 0.55, (x, y, z, t) => {
      if (opts.bloom && t > 0.72) return P.lavender(x, y, z);
      return t < 0.35 ? P.herbDark(x, y, z) : (t < 0.78 ? P.herbMid(x, y, z) : P.herbTip(x, y, z));
    }, 'foliage', { bendX: Math.cos(a) * 0.6, bendZ: Math.sin(a) * 0.6 });
    // Small leaf tuft cluster around tip
    for (let oy = -1; oy <= 1; oy += 1) {
      for (let ox = -1; ox <= 1; ox += 1) {
        if (Math.abs(ox) + Math.abs(oy) <= 1) {
          const lf = opts.bloom && oy >= 0 ? P.lavender : P.herbTip;
          setSafe(g, tx + ox, ty + oy, tz, lf, 'foliage');
          setSafe(g, tx, ty + oy, tz + ox, lf, 'foliage');
        }
      }
    }
  }
}

/**
 * Shared finalizer: prunes disconnected floating voxels (`policy: 'ground'`),
 * records `droppedVoxels` in handle.stats/userData so tests assert `=== 0`,
 * and runs `finish()` so `ctx.inspectGrid` captures the pristine root grid.
 */
export function finishVignette(id, g, ctx = {}, extra = {}) {
  const beforeCount = g.countOccupied ? g.countOccupied() : countGridOccupied(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = g.countOccupied ? g.countOccupied() : countGridOccupied(g);
  const droppedVoxels = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.removed ?? pruneRes?.pruned ?? (beforeCount - afterCount))
  );
  const handle = finish(id, g, ctx, {
    ...extra,
    droppedVoxels,
    occupiedVoxels: afterCount,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.droppedVoxels = droppedVoxels;
    handle.object3D.userData.occupiedVoxels = afterCount;
  }
  return handle;
}

function countGridOccupied(g) {
  let count = 0;
  const cells = g.cells;
  if (cells && typeof cells.length === 'number') {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
  }
  return count;
}

/**
 * 1. `cvig_town_square_fountain_bench_arc` (~3.8m x 2.6m x 1.6m)
 * Curved carved-limestone gossip bench flanking a dry mosaic-glazed lion-spout
 * public drinking basin with bronze tap & potted terracotta herbs.
 */
export function buildTownSquareFountainBenchArc(ctx = {}) {
  const id = 'cvig_town_square_fountain_bench_arc';
  const VS = 0.025;
  const g = makeCivicGrid(160, 72, 112, VS, [
    'ashlar', 'stone', 'glaze', 'brass', 'iron', 'timber', 'soil', 'foliage', 'tile',
  ]);
  const P = makeCivicPalettes();
  const cx = 80;
  const cz = 58;

  // Grounded oval limestone plaza apron (~3.80m x 2.55m, y=0..1)
  drawRoundedPad(g, cx, cz - 1, 75, 50, 1, P.limeXZ, 'ashlar', P.graniteXZ, 'stone', {
    curbStart: 0.90,
    seed: 19,
  });

  // Subtle inset concentric granite stone ring framing the fountain zone
  for (let z = cz - 38; z <= cz + 42; z += 1) {
    for (let x = cx - 44; x <= cx + 44; x += 1) {
      const d = Math.hypot((x - cx) / 41, (z - (cz + 6)) / 34);
      if (d >= 0.87 && d <= 0.95) {
        setSafe(g, x, 1, z, P.graniteXZ, 'stone');
      }
    }
  }

  // --- Curved carved-limestone gossip bench arc wrapping behind/around the fountain (-Z half) ---
  const bCx = cx;
  const bCz = cz + 6;
  const arcA0 = Math.PI + 0.14;
  const arcA1 = Math.PI * 2 - 0.14;
  const rInner = 42;
  const rOuter = 57;
  const rBack = 53;

  // Stepped solid curved plinth base (y=2..4) and carved seat apron (y=5..17)
  const samples = 220;
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const ang = lerp(arcA0, arcA1, t);
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const isEnd = t < 0.05 || t > 0.95;
    const isSupportZone = isEnd || Math.abs(t - 0.25) < 0.045 || Math.abs(t - 0.5) < 0.05 || Math.abs(t - 0.75) < 0.045;
    const wallAshlarFn = Math.abs(ca) > Math.abs(sa) ? P.limeZY : P.limeXY;

    for (let r = rInner; r <= rOuter; r += 0.65) {
      const x = Math.round(bCx + ca * r * 1.12);
      const z = Math.round(bCz + sa * r * 0.88);
      if (r >= rInner - 0.5 && r <= rOuter + 0.5) {
        setSafe(g, x, 2, z, P.graniteDark, 'stone');
        setSafe(g, x, 3, z, P.limeDark, 'ashlar');
      }
      // Sculpted pedestal legs under bench at regular bays
      if (isSupportZone && r >= rInner + 1.5 && r <= rOuter - 1) {
        for (let y = 4; y <= 16; y += 1) {
          const isFlute = y > 6 && y < 14 && Math.abs(Math.sin(t * 28)) < 0.2;
          setSafe(g, x, y, z, isFlute ? P.limeDark : wallAshlarFn, 'ashlar');
        }
      }
      // Recessed rear curved apron panel connecting pedestals
      if (!isSupportZone && r >= rBack - 2 && r <= rOuter - 1) {
        for (let y = 4; y <= 15; y += 1) {
          setSafe(g, x, y, z, P.limeDark, 'ashlar');
        }
      }
      // Molded projecting limestone seat slab (y=16..18)
      if (r >= rInner - 1.5 && r <= rOuter + 0.8) {
        setSafe(g, x, 16, z, P.limeDark, 'ashlar');
        setSafe(g, x, 17, z, P.limeTrim, 'ashlar');
        setSafe(g, x, 18, z, P.limeTrim, 'ashlar');
      }
      // Warm weathered-oak comfort seat slats inset across upper seat (y=19)
      if (r >= rInner + 0.8 && r <= rBack - 1.2 && !isEnd) {
        const slatGap = Math.floor((r - rInner) * 0.72) % 3 === 0;
        if (!slatGap || r < rInner + 3) {
          setSafe(g, x, 19, z, P.oakXZ, 'timber');
        }
      }
      // Carved stone backrest sweeping behind seat (y=19..33) with tangent-aligned courses
      if (r >= rBack && r <= rOuter && !isEnd) {
        const backArch = 30 + Math.round(Math.sin(t * Math.PI) * 5);
        for (let y = 19; y <= backArch; y += 1) {
          const isCap = y >= backArch - 1;
          const isPanel = !isCap && y >= 22 && y <= backArch - 4 && r <= rBack + 1.2;
          const bayMod = Math.abs(Math.sin(t * Math.PI * 5));
          const col = isCap ? P.limeTrim : (isPanel && bayMod > 0.25 ? P.limeDark : wallAshlarFn);
          setSafe(g, x, y, z, col, 'ashlar');
        }
      }
    }
  }

  // Carved scroll armrests flanking both bench ends (smoothly tapered toward seat front)
  for (const ang of [arcA0, arcA1]) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let r = rInner - 0.5; r <= rOuter; r += 0.6) {
      const u = (r - rInner) / (rOuter - rInner);
      const topH = Math.round(22 + u * 8 + Math.sin(u * Math.PI) * 2.5);
      for (let d = -1.6; d <= 1.6; d += 0.6) {
        const tx = -sa * d;
        const tz = ca * d;
        const x = Math.round(bCx + ca * r * 1.12 + tx);
        const z = Math.round(bCz + sa * r * 0.88 + tz);
        for (let y = 17; y <= topH; y += 1) {
          const isRim = Math.abs(d) > 1.05 || y === topH;
          setSafe(g, x, y, z, isRim ? P.limeTrim : P.limeXY, 'ashlar');
        }
      }
    }
  }

  // Brass bench corner medallions / rosettes on backrest pillars
  for (const t of [0.06, 0.25, 0.5, 0.75, 0.94]) {
    const ang = lerp(arcA0, arcA1, t);
    const mx = Math.round(bCx + Math.cos(ang) * (rBack - 0.5) * 1.12);
    const mz = Math.round(bCz + Math.sin(ang) * (rBack - 0.5) * 0.88);
    if (t > 0.1 && t < 0.9) {
      setSafe(g, mx, 25, mz, P.brassBright, 'brass');
      setSafe(g, mx, 26, mz, P.brass, 'brass');
    }
  }

  // --- Dry mosaic-glazed octagonal public drinking basin (forward center, ZERO static water!) ---
  const fCx = cx;
  const fCz = cz + 14;
  const octDist = (dx, dz) => Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);

  // Solid stepped granite & limestone plinth (y=2..8)
  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      const od = octDist(dx * 0.92, dz * 1.05);
      if (od <= 24.5) {
        setSafe(g, fCx + dx, 2, fCz + dz, P.graniteDark, 'stone');
        setSafe(g, fCx + dx, 3, fCz + dz, P.graniteXZ, 'stone');
      }
      if (od <= 21.8) {
        for (let y = 4; y <= 7; y += 1) {
          setSafe(g, fCx + dx, y, fCz + dz, P.limeXY, 'ashlar');
        }
      }
    }
  }

  // Hollow closed-shell basin floor (y=8..9) lined with dry cobalt/teal/cream ceramic mosaic tiles
  // Cavity rim rises y=10..21 (wall thickness ~4 voxels -> watertight dry shell!)
  for (let dz = -24; dz <= 24; dz += 1) {
    for (let dx = -26; dx <= 26; dx += 1) {
      const od = octDist(dx * 0.92, dz * 1.05);
      if (od <= 21.8) {
        // Structural dry basin base
        for (let y = 8; y <= 9; y += 1) {
          setSafe(g, fCx + dx, y, fCz + dz, P.limeDark, 'ashlar');
        }
        if (od <= 16.5) {
          // Geometric radial ceramic mosaic on dry floor (y=10)
          const ring = Math.floor(od) % 4;
          const spoke = Math.abs(Math.atan2(dz, dx) * 8 / Math.PI);
          const isStar = Math.abs(spoke - Math.round(spoke)) < 0.22;
          const mosFn = ring === 0 ? P.mosaicCream : (isStar ? P.mosaicTeal : (od < 9 ? P.mosaicBlue : P.mosaicTeal));
          setSafe(g, fCx + dx, 10, fCz + dz, mosFn, 'glaze');
        }
      }
      // Thick carved outer basin walls & glazed mosaic inner walls (y=10..21)
      if (od >= 15.8 && od <= 21.8) {
        for (let y = 10; y <= 20; y += 1) {
          const isInner = od < 17.6;
          if (isInner) {
            const tileBand = ((Math.floor((dx + dz) / 2) + Math.floor(y / 2)) & 1) === 0;
            const colFn = y === 19 || y === 12 ? P.mosaicCream : (tileBand ? P.mosaicBlue : P.mosaicTeal);
            setSafe(g, fCx + dx, y, fCz + dz, colFn, 'glaze');
          } else {
            const isPanel = y >= 12 && y <= 17 && od > 20.6;
            setSafe(g, fCx + dx, y, fCz + dz, isPanel ? P.limeDark : P.limeXY, 'ashlar');
          }
        }
      }
      // Rounded overhanging limestone coping rim (y=21..22)
      if (od >= 15.2 && od <= 23.0) {
        setSafe(g, fCx + dx, 21, fCz + dz, P.limeTrim, 'ashlar');
        if (od >= 16.0 && od <= 22.1) {
          setSafe(g, fCx + dx, 22, fCz + dz, P.limeTrim, 'ashlar');
        }
      }
    }
  }

  // Iron drain grate seated flush at center bottom of dry basin (y=10)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dz) <= 2.3) {
        const isHole = (Math.abs(dx) === 1 && dz === 0) || (dx === 0 && Math.abs(dz) === 1);
        setSafe(g, fCx + dx, 10, fCz + dz, isHole ? P.ironDark : P.iron, 'iron');
      }
    }
  }

  // --- Sculpted lion-spout stele column at rear rim of basin (y=2..62 -> ~1.55m) ---
  const stZ = fCz - 21;
  // Base pedestal
  g.box(fCx - 11, 2, stZ - 6, fCx + 11, 22, stZ + 5, P.limeXY, 'ashlar');
  // Pilaster shaft with fluted faces & granite collar
  g.box(fCx - 9, 23, stZ - 5, fCx + 9, 25, stZ + 5, P.graniteXY, 'stone');
  g.box(fCx - 8, 26, stZ - 4, fCx + 8, 50, stZ + 4, P.limeXY, 'ashlar');
  // Fluted pilaster side ribs
  for (const sx of [-8, 8]) {
    g.box(fCx + sx - 1, 26, stZ - 3, fCx + sx + 1, 50, stZ + 4, P.limeTrim, 'ashlar');
  }
  // Stepped classical cornice + terracotta gable cap + brass finial
  g.box(fCx - 11, 51, stZ - 6, fCx + 11, 53, stZ + 6, P.limeTrim, 'ashlar');
  for (let dy = 0; dy <= 5; dy += 1) {
    const hw = 10 - dy * 2;
    g.box(fCx - hw, 54 + dy, stZ - 5, fCx + hw, 54 + dy, stZ + 5, dy === 5 ? P.brass : P.terracotta, dy === 5 ? 'brass' : 'tile');
  }
  g.box(fCx - 1, 59, stZ - 1, fCx + 1, 61, stZ + 1, P.brassBright, 'brass');
  setSafe(g, fCx, 62, stZ, P.brassBright, 'brass');

  // Glazed turquoise heraldic frame recessed behind lion rosette
  g.box(fCx - 6, 30, stZ + 4, fCx + 6, 46, stZ + 4, P.mosaicBlue, 'glaze');
  g.box(fCx - 5, 31, stZ + 4, fCx + 5, 45, stZ + 4, P.mosaicTeal, 'glaze');

  // Sculpted brass lion-head relief & mane rosette facing +Z over basin
  const lY = 38;
  const lZ = stZ + 5;
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const mane = r <= 5.8 + Math.cos(ang * 10) * 0.65;
      if (mane) {
        const thick = r > 4.2 ? 1 : (r > 2.4 ? 2 : 3);
        const col = r > 4.4 ? P.bronze : (Math.cos(ang * 10) > 0.1 ? P.brassBright : P.brass);
        for (let dz = 0; dz < thick; dz += 1) {
          setSafe(g, fCx + dx, lY + dy, lZ + dz, dz === thick - 1 ? col : P.bronzeDark, 'brass');
        }
      }
    }
  }
  // Brow, recessed eyes & nose
  for (let dx = -2; dx <= 2; dx += 1) setSafe(g, fCx + dx, lY + 2, lZ + 3, P.brassBright, 'brass');
  setSafe(g, fCx - 2, lY + 1, lZ + 2, P.bronzeDark, 'brass');
  setSafe(g, fCx + 2, lY + 1, lZ + 2, P.bronzeDark, 'brass');
  setSafe(g, fCx, lY, lZ + 3, P.brassBright, 'brass');

  // Projecting bronze tap spout emerging from lion mouth + cross-wheel turn valve
  drawBeam(g, [fCx, lY - 2, lZ + 1], [fCx, lY - 2, lZ + 10], 1.15, 0.95, P.bronze, 'brass');
  drawBeam(g, [fCx, lY - 2, lZ + 10], [fCx, lY - 6, lZ + 11], 0.9, 0.75, P.bronzeDark, 'brass');
  // Spout nozzle lip & verdigris patina collar
  drawCap(g, fCx, lY - 6, lZ + 11, 1.0, P.verdigris, 'brass');
  // Cross-handle bronze tap valve mounted atop pipe
  drawBeam(g, [fCx, lY - 1, lZ + 7], [fCx, lY + 3, lZ + 7], 0.65, 0.65, P.brass, 'brass');
  drawBeam(g, [fCx - 3, lY + 3, lZ + 7], [fCx + 3, lY + 3, lZ + 7], 0.55, 0.55, P.brassBright, 'brass');
  drawBeam(g, [fCx, lY + 3, lZ + 5], [fCx, lY + 3, lZ + 9], 0.55, 0.55, P.brassBright, 'brass');

  // Flanking potted terracotta herbs framing the bench ends & basin
  drawPottedHerb(g, cx - 54, 2, cz + 26, 6.2, 13, P, { sprigs: 7, herbH: 15, seed: 41, bloom: false });
  drawPottedHerb(g, cx + 54, 2, cz + 26, 6.2, 13, P, { sprigs: 7, herbH: 14, seed: 53, bloom: true });
  drawPottedHerb(g, cx - 34, 2, cz + 38, 4.6, 10, P, { sprigs: 5, herbH: 10, seed: 67, bloom: true });

  return finishVignette(id, g, ctx, {
    forbidStaticWater: true,
    fluidContainers: [
      {
        id: 'drinking_basin_shell',
        kind: 'open_mosaic_basin',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: +((0.82 * 0.72 * 0.25) * 1000).toFixed(1),
        rimY: +(22 * VS).toFixed(4),
        material: 'glaze',
      },
    ],
  });
}

/**
 * 2. `cvig_tavern_outdoor_hearth_table_set` (~3.2m x 2.4m x 2.2m)
 * Heavy weathered-oak tavern trestle table & twin benches set with pewter ale tankards,
 * crusty bread loaf, cheese wedge & overhead wrought-iron lantern crook.
 */
export function buildTavernOutdoorHearthTableSet(ctx = {}) {
  const id = 'cvig_tavern_outdoor_hearth_table_set';
  const VS = 0.025;
  const g = makeCivicGrid(136, 96, 104, VS, [
    'ashlar', 'stone', 'timber', 'endgrain', 'iron', 'brass', 'glaze', 'plaster', 'fabric', 'glass', 'emissive_rune',
  ]);
  const P = makeCivicPalettes();
  const cx = 68;
  const cz = 54;

  // Grounded cobblestone tavern courtyard pad (~3.15m x 2.35m, y=0..1)
  drawRectPad(g, cx - 61, cz - 46, cx + 61, cz + 46, 1, P.cobbleXZ, 'ashlar', P.graniteXZ, 'stone', {
    cornerR: 8,
    curbW: 4,
  });

  // --- Heavy weathered-oak trestle table (centered, ~2.15m x 0.88m x 0.80m) ---
  const tHalfX = 43;
  const tHalfZ = 17;
  const tTopY = 31;

  // Twin heavy sculpted trestle end-frames (A-frame feet + vertical pier + upper bolster)
  for (const side of [-1, 1]) {
    const lx = cx + side * 29;
    // Wide splayed foot rail grounded firmly on pad y=2..5
    g.box(lx - 3, 2, cz - 15, lx + 3, 4, cz + 15, P.oakDarkZY, 'timber');
    g.box(lx - 2, 5, cz - 13, lx + 2, 5, cz + 13, P.oakDarkZY, 'timber');
    // End bevel caps
    g.box(lx - 3, 2, cz - 16, lx + 3, 3, cz - 16, P.endgrain, 'endgrain');
    g.box(lx - 3, 2, cz + 16, lx + 3, 3, cz + 16, P.endgrain, 'endgrain');
    // Central heavy timber upright column (y=5..28)
    g.box(lx - 2, 5, cz - 5, lx + 2, 28, cz + 5, P.oakDarkXY, 'timber');
    // Diagonal bracing struts from feet to underside of tabletop
    drawBeam(g, [lx, 6, cz - 11], [lx, 27, cz - 4], 1.7, 1.4, P.oakDarkZY, 'timber');
    drawBeam(g, [lx, 6, cz + 11], [lx, 27, cz + 4], 1.7, 1.4, P.oakDarkZY, 'timber');
    // Upper cross bolster cleat
    g.box(lx - 3, 27, cz - 14, lx + 3, 29, cz + 14, P.oakDarkZY, 'timber');
    // Forged-iron reinforcement bands around upright
    g.box(lx - 3, 13, cz - 6, lx + 3, 14, cz + 6, P.iron, 'iron');
  }

  // Heavy lower mortised stretcher beam spanning both trestles with end wedges
  g.box(cx - 35, 11, cz - 2, cx + 35, 14, cz + 2, P.oakXY, 'timber');
  for (const side of [-1, 1]) {
    const wx = cx + side * 34;
    g.box(wx, 10, cz - 1, wx + side, 16, cz + 1, P.oakDarkXY, 'timber');
    g.box(cx + side * 35, 11, cz - 2, cx + side * 35, 14, cz + 2, P.endgrain, 'endgrain');
  }

  // Multi-plank thick tabletop (y=29..31) with slight chamfered corners & endgrain ends
  for (let pz = cz - tHalfZ; pz <= cz + tHalfZ; pz += 1) {
    const isSeam = pz === cz - 8 || pz === cz || pz === cz + 8;
    for (let px = cx - tHalfX; px <= cx + tHalfX; px += 1) {
      const isCorner = Math.abs(px - cx) === tHalfX && Math.abs(pz - cz) === tHalfZ;
      if (isCorner) continue;
      setSafe(g, px, 29, pz, P.oakDarkXZ, 'timber');
      setSafe(g, px, 30, pz, P.oakXZ, 'timber');
      if (!isSeam) setSafe(g, px, 31, pz, P.oakLightXZ, 'timber');
      else setSafe(g, px, 31, pz, P.oakDarkXZ, 'timber');
    }
  }
  // Exposed plank endgrain faces & forged-iron corner brackets
  for (const sx of [-1, 1]) {
    g.box(cx + sx * tHalfX, 30, cz - tHalfZ + 2, cx + sx * tHalfX, 31, cz + tHalfZ - 2, P.endgrain, 'endgrain');
    for (const sz of [-1, 1]) {
      g.box(cx + sx * (tHalfX - 4), 29, cz + sz * (tHalfZ - 1), cx + sx * tHalfX, 31, cz + sz * tHalfZ, P.iron, 'iron');
      setSafe(g, cx + sx * (tHalfX - 2), 32, cz + sz * (tHalfZ - 1), P.brass, 'brass');
    }
  }

  // Woven crimson-and-gold linen table runner draped across center
  for (let pz = cz - tHalfZ - 1; pz <= cz + tHalfZ + 1; pz += 1) {
    const overhang = Math.abs(pz - cz) === tHalfZ + 1;
    for (let px = cx - 9; px <= cx + 9; px += 1) {
      const isGold = Math.abs(px - cx) === 7 || Math.abs(px - cx) === 8;
      const cf = isGold ? P.goldTrim : P.crimson;
      if (overhang) {
        for (let y = 24; y <= 31; y += 1) {
          if (y === 24 && Math.abs(px - cx) % 2 === 1) continue; // fringe
          setSafe(g, px, y, pz, cf, 'fabric');
        }
      } else {
        setSafe(g, px, 32, pz, cf, 'fabric');
      }
    }
  }

  // --- Twin weathered-oak tavern benches flanking +Z and -Z ---
  for (const side of [-1, 1]) {
    const bz = cz + side * 31;
    for (const sx of [-28, 28]) {
      const bx = cx + sx;
      // Splayed foot slab & upright trestle leg grounded at y=2
      g.box(bx - 2, 2, bz - 6, bx + 2, 4, bz + 6, P.oakDarkZY, 'timber');
      g.box(bx - 2, 5, bz - 4, bx + 2, 16, bz + 4, P.oakDarkXY, 'timber');
      g.box(bx - 2, 14, bz - 6, bx + 2, 16, bz + 6, P.oakDarkZY, 'timber');
    }
    // Bench stretcher rail
    g.box(cx - 31, 8, bz - 1, cx + 31, 10, bz + 1, P.oakXY, 'timber');
    // Bench seat planks (y=17..18)
    g.box(cx - 38, 17, bz - 6, cx + 38, 17, bz + 6, P.oakXZ, 'timber');
    g.box(cx - 38, 18, bz - 6, cx + 38, 18, bz - 1, P.oakLightXZ, 'timber');
    g.box(cx - 38, 18, bz + 1, cx + 38, 18, bz + 6, P.oakLightXZ, 'timber');
    g.box(cx - 38, 18, bz, cx + 38, 18, bz, P.oakDarkXZ, 'timber');
    g.box(cx - 38, 17, bz - 5, cx - 38, 18, bz + 5, P.endgrain, 'endgrain');
    g.box(cx + 38, 17, bz - 5, cx + 38, 18, bz + 5, P.endgrain, 'endgrain');
    // Iron bolt studs near bench ends
    for (const sx of [-28, 28]) {
      setSafe(g, cx + sx, 19, bz - 4, P.iron, 'iron');
      setSafe(g, cx + sx, 19, bz + 4, P.iron, 'iron');
    }
  }

  // --- Tabletop tavern props (strictly seated onto y=32..33!) ---
  const drawTankard = (tx, tz, dirX) => {
    for (let dy = 0; dy <= 5; dy += 1) {
      const r = dy === 0 ? 2.1 : (dy === 5 ? 1.85 : 1.95);
      const isBand = dy === 1 || dy === 4;
      drawCap(g, tx, tTopY + 1 + dy, tz, r, isBand ? P.brass : P.pewter, isBand ? 'brass' : 'iron');
    }
    // Ale froth cap resting atop tankard rim
    drawCap(g, tx, tTopY + 7, tz, 1.5, P.foam, 'plaster');
    // Curved tankard handle attached cleanly on dirX side
    setSafe(g, tx + dirX * 2, tTopY + 5, tz, P.pewter, 'iron');
    setSafe(g, tx + dirX * 3, tTopY + 4, tz, P.pewter, 'iron');
    setSafe(g, tx + dirX * 3, tTopY + 3, tz, P.pewter, 'iron');
    setSafe(g, tx + dirX * 3, tTopY + 2, tz, P.pewter, 'iron');
    setSafe(g, tx + dirX * 2, tTopY + 2, tz, P.pewter, 'iron');
  };
  drawTankard(cx - 26, cz + 8, -1);
  drawTankard(cx - 17, cz - 7, 1);
  drawTankard(cx + 22, cz - 6, 1);
  drawTankard(cx + 29, cz + 7, 1);

  // Stoneware tavern pitcher jug (glazed ceramic)
  const jx = cx + 18;
  const jz = cz + 6;
  for (let dy = 0; dy <= 8; dy += 1) {
    const r = dy <= 1 ? 2.1 : (dy <= 5 ? 2.6 - Math.abs(dy - 3.2) * 0.25 : 1.45);
    drawCap(g, jx, tTopY + 1 + dy, jz, r, dy === 5 ? P.brass : P.ceramicBrown, dy === 5 ? 'brass' : 'glaze');
  }
  setSafe(g, jx + 2, tTopY + 7, jz, P.ceramicBrown, 'glaze');
  setSafe(g, jx + 3, tTopY + 6, jz, P.ceramicBrown, 'glaze');
  setSafe(g, jx + 3, tTopY + 5, jz, P.ceramicBrown, 'glaze');
  setSafe(g, jx + 3, tTopY + 4, jz, P.ceramicBrown, 'glaze');
  setSafe(g, jx + 2, tTopY + 3, jz, P.ceramicBrown, 'glaze');

  // Wooden trencher board & crusty scored bread loaf centered on linen runner
  g.box(cx - 6, 33, cz - 5, cx + 6, 33, cz + 5, P.oakXZ, 'timber');
  for (let bx = cx - 4; bx <= cx + 3; bx += 1) {
    const t = (bx - (cx - 4)) / 7;
    const h = Math.round(3 + Math.sin(t * Math.PI) * 2.2);
    for (let bz = cz - 3; bz <= cz + 1; bz += 1) {
      const zt = (bz - (cz - 3)) / 4;
      const zh = Math.max(1, Math.round(h * (0.65 + Math.sin(zt * Math.PI) * 0.35)));
      for (let dy = 0; dy < zh; dy += 1) {
        const isCutFace = bx === cx + 3 && dy < zh - 1;
        setSafe(g, bx, 34 + dy, bz, isCutFace ? P.breadCrumb : P.breadCrust, 'plaster');
      }
    }
  }
  // Cut bread slice resting flat beside loaf + golden cheese wedge
  g.box(cx + 4, 34, cz - 2, cx + 5, 35, cz + 1, P.breadCrumb, 'plaster');
  g.box(cx - 4, 34, cz + 2, cx, 36, cz + 4, P.cheese, 'plaster');
  // Small iron bread knife on trencher edge
  drawBeam(g, [cx + 2, 34, cz + 4], [cx + 6, 34, cz + 4], 0.5, 0.5, P.steel, 'iron');
  setSafe(g, cx + 1, 34, cz + 4, P.oakDarkXY, 'timber');

  // Brass candle holder dish resting on runner
  drawCap(g, cx - 2, 33, cz - 9, 1.8, P.brass, 'brass');
  setSafe(g, cx - 2, 34, cz - 9, P.foam, 'plaster');
  setSafe(g, cx - 2, 35, cz - 9, P.foam, 'plaster');
  setSafe(g, cx - 2, 36, cz - 9, P.warmGlow, 'emissive_rune');

  // --- Overhead wrought-iron lantern crook rising from stone anchor plinth at -X table end ---
  const px = cx - 51;
  const pz = cz;
  g.box(px - 6, 2, pz - 6, px + 6, 8, pz + 6, P.graniteXY, 'stone');
  g.box(px - 5, 9, pz - 5, px + 5, 11, pz + 5, P.limeTrim, 'ashlar');
  // Heavy iron-strapped oak lantern post (y=12..72)
  g.box(px - 2, 12, pz - 2, px + 2, 72, pz + 2, P.oakDarkXY, 'timber');
  for (const cy of [20, 44, 66]) {
    g.box(px - 3, cy, pz - 3, px + 3, cy + 1, pz + 3, P.iron, 'iron');
  }
  drawCap(g, px, 73, pz, 2.5, P.ironDark, 'iron');
  setSafe(g, px, 74, pz, P.brassBright, 'brass');

  // Graceful sweeping wrought-iron scrollwork crook arm reaching over center of table
  drawBeam(g, [px + 2, 68, pz], [cx - 26, 83, pz], 1.35, 1.1, P.iron, 'iron', { bendY: 3.5 });
  drawBeam(g, [cx - 26, 83, pz], [cx - 2, 84, pz], 1.1, 0.95, P.iron, 'iron', { bendY: 4.5 });
  // Thicker forged-iron diagonal scroll bracket with brass rosette collar
  drawBeam(g, [px + 2, 52, pz], [cx - 34, 76, pz], 1.05, 0.95, P.iron, 'iron', { bendY: -2.2 });
  g.box(cx - 43, 64, pz - 1, cx - 41, 66, pz + 1, P.brass, 'brass');
  // Decorative curled iron volute tip welded cleanly to crook end (cx - 2)
  setSafe(g, cx - 1, 84, pz, P.ironDark, 'iron');
  setSafe(g, cx, 84, pz, P.ironDark, 'iron');
  setSafe(g, cx + 1, 84, pz, P.ironDark, 'iron');
  setSafe(g, cx + 1, 83, pz, P.ironDark, 'iron');
  setSafe(g, cx + 1, 82, pz, P.brass, 'brass');

  // 6-connected chain & warm 4-bar caged tavern lantern hanging over table center
  drawChain(g, [cx - 2, 84, pz], [cx - 2, 73, pz], 0, P.iron, 'iron');
  drawHangingLantern(g, cx - 2, 72, pz, 11, 3.2, P.ironDark, 'iron', P.warmGlow, P.lanternGlass);

  return finishVignette(id, g, ctx);
}

/**
 * 3. `cvig_bard_wooden_busking_stage` (~3.4m x 3.2m x 2.4m)
 * Low stepped hexagonal oak street-performer platform draped with crimson-gold bunting,
 * carved wooden lute stand, brass tip-bowl & twin warm footlight lanterns.
 */
export function buildBardWoodenBuskingStage(ctx = {}) {
  const id = 'cvig_bard_wooden_busking_stage';
  const VS = 0.025;
  const g = makeCivicGrid(144, 104, 136, VS, [
    'timber', 'endgrain', 'ashlar', 'stone', 'fabric', 'silk', 'brass', 'iron', 'glass', 'emissive_rune', 'glaze',
  ]);
  const P = makeCivicPalettes();
  const cx = 72;
  const cz = 68;

  // Flat-topped hexagonal signed distance helper
  const hexDist = (dx, dz) => {
    const ax = Math.abs(dx);
    const az = Math.abs(dz);
    return Math.max(ax * 0.866 + az * 0.5, az);
  };

  const outerR = 59; // ~1.475m -> ~3.3m point-to-point width
  const mainR = 50;  // ~1.25m main stage radius

  // Outer lower hexagonal stone-footed oak step (y=0..5)
  for (let dz = -64; dz <= 64; dz += 1) {
    for (let dx = -68; dx <= 68; dx += 1) {
      const hd = hexDist(dx, dz);
      if (hd <= outerR) {
        const isEdge = hd >= outerR - 2.5;
        setSafe(g, cx + dx, 0, cz + dz, P.graniteDark, 'stone');
        setSafe(g, cx + dx, 1, cz + dz, isEdge ? P.graniteXY : P.stone, 'stone');
        for (let y = 2; y <= 4; y += 1) {
          setSafe(g, cx + dx, y, cz + dz, isEdge ? P.oakDarkXY : P.oakXZ, 'timber');
        }
        setSafe(g, cx + dx, 5, cz + dz, isEdge ? P.oakDarkXZ : (Math.floor((dx + 100) / 5) % 2 === 0 ? P.oakXZ : P.oakLightXZ), 'timber');
      }
    }
  }

  // Main upper hexagonal oak stage deck (y=6..12, total height ~0.32m)
  for (let dz = -56; dz <= 56; dz += 1) {
    for (let dx = -60; dx <= 60; dx += 1) {
      const hd = hexDist(dx, dz);
      if (hd <= mainR) {
        const isBorder = hd >= mainR - 2.2;
        const isGoldPin = hd >= mainR - 2.6 && hd <= mainR - 0.8 && ((dx + dz) % 14 === 0);
        for (let y = 6; y <= 11; y += 1) {
          if (hd >= mainR - 1.4) {
            // Pleated crimson-and-gold skirt bunting draped around vertical stage risers!
            const ang = Math.atan2(dz, dx);
            const festoon = Math.sin(ang * 12) * 1.1;
            const isGoldBand = y === 10 || (y <= 7 && festoon > 0.2);
            const isSkirtDrop = y >= 6 + (festoon > 0.35 ? 1 : 0);
            if (isSkirtDrop) {
              setSafe(g, cx + dx, y, cz + dz, isGoldBand ? P.goldTrim : (Math.cos(ang * 24) > 0 ? P.crimson : P.crimsonDark), isGoldBand ? 'silk' : 'fabric');
            } else {
              setSafe(g, cx + dx, y, cz + dz, P.oakDarkXY, 'timber');
            }
          } else {
            setSafe(g, cx + dx, y, cz + dz, P.oakDarkXY, 'timber');
          }
        }
        // Main stage floor plank pattern (alternating warm golden oak planks)
        const plankIdx = Math.floor((dz + 100) / 5);
        const topFn = isGoldPin ? P.brass : (isBorder ? P.oakDarkXZ : (plankIdx % 2 === 0 ? P.oakLightXZ : P.oakXZ));
        setSafe(g, cx + dx, 12, cz + dz, topFn, isGoldPin ? 'brass' : 'timber');
      }
    }
  }

  // Brass corner studs aligned cleanly to the 6 flat-top hexagon perimeter vertices
  const exactHexVerts = [
    [cx + Math.round(mainR * 1.13), cz],
    [cx - Math.round(mainR * 1.13), cz],
    [cx + Math.round(mainR * 0.56), cz + mainR - 1],
    [cx - Math.round(mainR * 0.56), cz + mainR - 1],
    [cx + Math.round(mainR * 0.56), cz - mainR + 1],
    [cx - Math.round(mainR * 0.56), cz - mainR + 1],
  ];
  for (const [vx, vz] of exactHexVerts) {
    g.box(vx - 2, 10, vz - 2, vx + 2, 12, vz + 2, P.brass, 'brass');
  }

  // Front performer entry step riser centered on +Z face
  g.box(cx - 14, 1, cz + 50, cx + 14, 6, cz + 58, P.oakDarkXY, 'timber');
  g.box(cx - 14, 7, cz + 50, cx + 14, 8, cz + 56, P.oakLightXZ, 'timber');
  g.box(cx - 15, 6, cz + 58, cx + 15, 6, cz + 58, P.brass, 'brass');

  // --- Rear & flank carved timber standards (open front toward audience!) ---
  const backPosts = [
    [cx - 42, cz - 26, 86],
    [cx - 19, cz - 46, 92],
    [cx + 19, cz - 46, 92],
    [cx + 42, cz - 26, 86],
  ];
  for (const [px, pz, topY] of backPosts) {
    // Grounded iron socket shoe on stage deck
    g.box(px - 3, 12, pz - 3, px + 3, 15, pz + 3, P.iron, 'iron');
    g.box(px - 2, 15, pz - 2, px + 2, topY, pz + 2, P.oakDarkXY, 'timber');
    // Decorative brass collar rings
    for (const cy of [34, 62, topY - 4]) {
      g.box(px - 3, cy, pz - 3, px + 3, cy + 1, pz + 3, P.brass, 'brass');
    }
    // Turned brass acorn finial
    drawCap(g, px, topY + 1, pz, 2.2, P.brass, 'brass');
    drawCap(g, px, topY + 2, pz, 1.5, P.brassBright, 'brass');
    setSafe(g, px, topY + 3, pz, P.brassBright, 'brass');
  }

  // Curved rear proscenium header beams connecting the 4 rear standards
  drawBeam(g, [backPosts[0][0], 80, backPosts[0][1]], [backPosts[1][0], 86, backPosts[1][1]], 1.8, 1.8, P.oakDarkXY, 'timber');
  drawBeam(g, [backPosts[1][0], 86, backPosts[1][1]], [backPosts[2][0], 86, backPosts[2][1]], 1.9, 1.9, P.oakDarkXY, 'timber', { bendY: 4.5 });
  drawBeam(g, [backPosts[2][0], 86, backPosts[2][1]], [backPosts[3][0], 80, backPosts[3][1]], 1.8, 1.8, P.oakDarkXY, 'timber');

  // Draped crimson-and-gold bunting swags spanning between upper standards (6-connected!)
  const drawSwag = (p0, p1, sag, dropH, seed) => {
    const steps = Math.max(24, Math.ceil(Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) * 1.8));
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = Math.round(lerp(p0[0], p1[0], t));
      const z = Math.round(lerp(p0[2], p1[2], t));
      const topY = Math.round(lerp(p0[1], p1[1], t) - Math.sin(t * Math.PI) * 1.5 + (p0[0] === -19 ? 0 : 0));
      const bottomDrop = Math.round(dropH + Math.sin(t * Math.PI) * sag);
      const yBot = topY - bottomDrop;
      // Guarantee 6-connectivity across X/Z step
      if (prev && (Math.abs(x - prev[0]) + Math.abs(z - prev[1])) > 1) {
        const mx = prev[0];
        const mz = z;
        for (let y = yBot; y <= topY; y += 1) {
          setSafe(g, mx, y, mz, y === yBot ? P.goldTrim : P.crimson, y === yBot ? 'silk' : 'fabric');
        }
      }
      for (let y = yBot; y <= topY; y += 1) {
        const pleat = Math.sin(t * Math.PI * 10 + seed) > 0;
        const isGold = y <= yBot + 1 || y === topY;
        const cf = isGold ? P.goldTrim : (pleat ? P.crimson : P.crimsonDark);
        setSafe(g, x, y, z, cf, isGold ? 'silk' : 'fabric');
        setSafe(g, x, y, z + 1, cf, isGold ? 'silk' : 'fabric');
      }
      // Hanging triangular pennants/tassels along sag
      if (i > 2 && i < steps - 2 && i % 9 === 0) {
        for (let ty = 1; ty <= 4; ty += 1) {
          setSafe(g, x, yBot - ty, z + 1, ty === 4 ? P.brassBright : P.goldTrim, ty === 4 ? 'brass' : 'silk');
        }
      }
      prev = [x, z];
    }
  };
  drawSwag([backPosts[0][0], 78, backPosts[0][1]], [backPosts[1][0], 84, backPosts[1][1]], 9, 4, 1);
  drawSwag([backPosts[1][0], 85, backPosts[1][1]], [backPosts[2][0], 85, backPosts[2][1]], 11, 5, 3);
  drawSwag([backPosts[2][0], 84, backPosts[2][1]], [backPosts[3][0], 78, backPosts[3][1]], 9, 4, 5);

  // Rear hanging twin warm side-lanterns lowered cleanly beneath curved bunting swags
  drawChain(g, [backPosts[0][0] + 6, 80, backPosts[0][1] - 4], [backPosts[0][0] + 6, 68, backPosts[0][1] - 4], 0, P.iron, 'iron');
  drawHangingLantern(g, backPosts[0][0] + 6, 67, backPosts[0][1] - 4, 8, 2.2, P.brass, 'brass', P.warmGlow, P.lanternGlass);
  drawChain(g, [backPosts[3][0] - 6, 80, backPosts[3][1] - 4], [backPosts[3][0] - 6, 68, backPosts[3][1] - 4], 0, P.iron, 'iron');
  drawHangingLantern(g, backPosts[3][0] - 6, 67, backPosts[3][1] - 4, 8, 2.2, P.brass, 'brass', P.warmGlow, P.lanternGlass);

  // --- Performer low 3-legged oak stool with crimson velvet cushion ---
  const stX = cx - 22;
  const stZ = cz - 14;
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.4;
    drawBeam(g, [stX + Math.cos(a) * 6, 12, stZ + Math.sin(a) * 6], [stX + Math.cos(a) * 3, 27, stZ + Math.sin(a) * 3], 1.0, 0.9, P.oakDarkXY, 'timber');
  }
  drawCap(g, stX, 27, stZ, 6.2, P.oakXZ, 'timber');
  drawCap(g, stX, 28, stZ, 5.4, P.crimson, 'fabric');
  drawCap(g, stX, 29, stZ, 4.4, P.crimson, 'fabric');
  setSafe(g, stX, 29, stZ, P.goldTrim, 'silk');

  // --- Carved wooden lute stand & sculpted resting pear-shaped lute (center stage) ---
  const lsX = cx + 2;
  const lsZ = cz - 6;
  // Tripod scrolled wooden legs grounded on deck y=12
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.55;
    drawBeam(g, [lsX + Math.cos(a) * 7.5, 13, lsZ + Math.sin(a) * 7.5], [lsX, 20, lsZ], 1.1, 0.95, P.oakDarkXY, 'timber');
  }
  // Turned center pedestal with brass collar rings
  g.box(lsX - 1, 13, lsZ - 1, lsX + 1, 46, lsZ + 1, P.oakDarkXY, 'timber');
  drawCap(g, lsX, 28, lsZ, 1.8, P.brass, 'brass');
  drawCap(g, lsX, 42, lsZ, 1.6, P.brass, 'brass');
  // Slanted carved music desk holding cream sheet-music parchment
  for (let dx = -8; dx <= 8; dx += 1) {
    for (let dy = 0; dy <= 10; dy += 1) {
      const zSlope = Math.round(lsZ + 2 - dy * 0.35);
      const isFrame = Math.abs(dx) === 8 || dy === 0 || dy === 10;
      setSafe(g, lsX + dx, 45 + dy, zSlope, isFrame ? P.oakDarkXY : P.oakXY, 'timber');
      if (!isFrame && Math.abs(dx) <= 6 && dy >= 2 && dy <= 9) {
        const isStaff = (dy === 4 || dy === 6 || dy === 8) && (Math.abs(dx) % 2 === 0);
        setSafe(g, lsX + dx, 45 + dy, zSlope + 1, isStaff ? P.ironDark : P.silk, isStaff ? 'iron' : 'silk');
      }
    }
  }
  // Desk bottom ledge holding parchment
  g.box(lsX - 8, 45, lsZ + 3, lsX + 8, 45, lsZ + 4, P.brass, 'brass');

  // Resting carved wooden lute cradle right next to stand (x = cx + 22, z = cz - 10)
  const luX = cx + 21;
  const luZ = cz - 8;
  // Low oak display cradle grounded at y=12
  g.box(luX - 5, 13, luZ - 4, luX + 5, 14, luZ + 4, P.oakDarkXZ, 'timber');
  drawBeam(g, [luX - 5, 14, luZ - 2], [luX - 5, 22, luZ - 2], 0.9, 0.8, P.oakDarkXY, 'timber');
  drawBeam(g, [luX + 5, 14, luZ - 2], [luX + 5, 22, luZ - 2], 0.9, 0.8, P.oakDarkXY, 'timber');
  // Pear-shaped ribbed lute soundbox tilted slightly backward
  for (let dy = 0; dy <= 14; dy += 1) {
    const t = dy / 14;
    const hw = 1.6 + Math.sin(Math.pow(t, 0.65) * Math.PI) * 4.4;
    const depth = 2.5 + Math.sin(t * Math.PI) * 2.2;
    const zBack = Math.round(luZ - t * 2.2);
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      if (Math.abs(dx) <= hw) {
        // Soundboard front (+Z) in pale spruce + ribbed back bowl
        for (let dz = -Math.ceil(depth); dz <= 1; dz += 1) {
          const isFront = dz === 1;
          const isHole = isFront && Math.hypot(dx, dy - 7) <= 1.6;
          setSafe(
            g,
            luX + dx,
            15 + dy,
            zBack + dz,
            isHole ? P.oakDarkXY : (isFront ? P.luteTop : P.luteWood),
            'timber'
          );
        }
      }
    }
  }
  // Lute bridge & fretted neck extending up to angled pegbox
  g.box(luX - 2, 18, luZ + 2, luX + 2, 18, luZ + 2, P.oakDarkXY, 'timber');
  drawBeam(g, [luX, 29, luZ - 2], [luX, 46, luZ - 5], 1.1, 0.9, P.oakDarkXY, 'timber');
  // Strings & angled pegbox
  drawBeam(g, [luX, 19, luZ + 2], [luX, 45, luZ - 4], 0.35, 0.35, P.brassBright, 'brass');
  drawBeam(g, [luX, 46, luZ - 5], [luX, 50, luZ - 9], 0.95, 0.75, P.luteWood, 'timber');
  setSafe(g, luX - 1, 48, luZ - 7, P.brassBright, 'brass');
  setSafe(g, luX + 1, 49, luZ - 8, P.brassBright, 'brass');

  // --- Hammered brass tip-bowl with glinting gold coins (front center lip) ---
  const tbX = cx - 3;
  const tbZ = cz + 35;
  drawCap(g, tbX, 13, tbZ, 4.2, P.oakDarkXZ, 'timber');
  for (let dy = 0; dy <= 5; dy += 1) {
    const r = 3.2 + Math.pow(dy / 5, 0.75) * 3.1;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (dy <= 1 ? d <= r : (d >= r - 1.2 && d <= r + 0.1)) {
          setSafe(g, tbX + dx, 14 + dy, tbZ + dz, dy === 5 ? P.brassBright : P.brass, 'brass');
        } else if (dy === 2 && d < r - 1.2 && hash2(dx + 10, dz + 10, 77) > 0.35) {
          setSafe(g, tbX + dx, 14 + dy, tbZ + dz, P.brassBright, 'brass');
        }
      }
    }
  }

  // --- Twin warm hooded footlight lanterns framing the front audience edge ---
  for (const fx of [cx - 28, cx + 28]) {
    const fz = cz + 38;
    // Grounded forged-iron footlight pedestal base on y=12
    g.box(fx - 4, 13, fz - 4, fx + 4, 15, fz + 4, P.iron, 'iron');
    g.box(fx - 3, 16, fz - 3, fx + 3, 17, fz + 3, P.brass, 'brass');
    // Rear-facing curved brass reflector hood (open toward performer -Z, glass shielded front!)
    for (let y = 18; y <= 27; y += 1) {
      for (let ox = -3; ox <= 3; ox += 1) {
        if (Math.abs(ox) === 3 || y === 27) {
          setSafe(g, fx + ox, y, fz + 2, P.brass, 'brass');
          setSafe(g, fx + ox, y, fz + 3, P.ironDark, 'iron');
        }
      }
      // Side glass panels & corner iron bars
      setSafe(g, fx - 3, y, fz - 2, P.iron, 'iron');
      setSafe(g, fx + 3, y, fz - 2, P.iron, 'iron');
      setSafe(g, fx - 3, y, fz, P.lanternGlass, 'glass');
      setSafe(g, fx + 3, y, fz, P.lanternGlass, 'glass');
      setSafe(g, fx - 3, y, fz + 1, P.lanternGlass, 'glass');
      setSafe(g, fx + 3, y, fz + 1, P.lanternGlass, 'glass');
    }
    // Hooded top cowl arching backward over flame
    g.box(fx - 4, 28, fz - 3, fx + 4, 28, fz + 3, P.iron, 'iron');
    g.box(fx - 3, 29, fz - 2, fx + 3, 29, fz + 2, P.brass, 'brass');
    // Seated warm flame core directly on y=18..25
    for (let y = 18; y <= 25; y += 1) {
      const rr = y <= 22 ? 1.4 : 0.9;
      drawCap(g, fx, y, fz - 1, rr, y === 22 ? P.warmCore : P.warmGlow, 'emissive_rune');
    }
  }

  return finishVignette(id, g, ctx);
}

export const CIVIC_VIGNETTES_A_BUILDERS = Object.freeze({
  cvig_town_square_fountain_bench_arc: buildTownSquareFountainBenchArc,
  cvig_tavern_outdoor_hearth_table_set: buildTavernOutdoorHearthTableSet,
  cvig_bard_wooden_busking_stage: buildBardWoodenBuskingStage,
});
