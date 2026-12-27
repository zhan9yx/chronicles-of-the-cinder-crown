/**
 * @file src/content/packs/premises/regional_markets_and_feasts/mkt_des_spice_and_carpet_bazaar.js
 * Amber Canyon Badlands desert caravan spice and tapestry bazaar stall (~3.8m x 2.6m x 3.1m):
 * sun-bleached sandstone plinth with sand drifts, carved cedar mashrabiya rear lattice screen,
 * striped saffron-indigo canvas awning with scalloped valance and brass tassels, cobalt-mosaic
 * counter displaying 7 heaped bowls of scarlet paprika, golden turmeric, azure lapis and spices
 * with brass scoops, hammered brass dallah coffee pot and tray, rolled woven carpets, draped
 * tapestry, burlap spice sacks, and hanging pierced-brass amber caravan lanterns.
 *
 * Zero Three.js imports, zero matte_voxel, zero static fluids, strictly 6-connected and
 * grounded at y === 0 (LOD0 and LOD1).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mkt_des_spice_and_carpet_bazaar';
export const VOXEL_SIZE = 0.025;

const DIM_X = 160;
const DIM_Y = 132;
const DIM_Z = 112;
const CX = 80;
const CZ = 56;

const MAT_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'sand',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'fabric',
  'silk',
  'glaze',
  'thatch',
  'foliage',
  'emissive_rune',
]);

const r4 = (v) => Number(v.toFixed(4));
const toLocal = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VOXEL_SIZE),
    y: r4(vy * VOXEL_SIZE),
    z: r4((vz - CZ) * VOXEL_SIZE),
  });

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_spice_bazaar_front',
    label: 'Browse Spice Bowls and Woven Carpets',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, 108), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 34, 84), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, 114), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_spice_bazaar_vendor',
    label: 'Tend Desert Spice Counter',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, 36), yawRad: 0 }),
    contactLocal: Object.freeze({ position: toLocal(CX, 34, 52), yawRad: 0 }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, 32), yawRad: 0 }),
  }),
]);

function hash2(x, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalCol(col, ix, iy, iz), mat);
  }
}

function drawCap(g, cx, y, cz, r, col, mat) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, col, mat);
      }
    }
  }
}

function drawBeam(g, p0, p1, r0, r1, col, mat) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.6));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];
    if (prev && r < 1.3) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, col, mat);
      }
    }
    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], col, mat);
    } else {
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.12) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, col, mat);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

function drawSolidChain(g, p0, p1, col, mat) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(2, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 2));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(p0[0] + dx * t);
    const y = Math.round(p0[1] + dy * t);
    const z = Math.round(p0[2] + dz * t);
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== x || py !== y || pz !== z) {
        if (px !== x) px += Math.sign(x - px);
        else if (py !== y) py += Math.sign(y - py);
        else if (pz !== z) pz += Math.sign(z - pz);
        setSafe(g, px, py, pz, col, mat);
        setSafe(g, px + 1, py, pz, col, mat);
      }
    }
    setSafe(g, x, y, z, col, mat);
    setSafe(g, x + 1, y, z, col, mat);
    if (i % 3 === 1) {
      setSafe(g, x, y, z + 1, col, mat);
    }
    prev = [x, y, z];
  }
}

function drawPiercedBrassLantern(g, cx, yTop, cz, cageH, cageR, P) {
  const yBot = yTop - cageH;
  const r = Math.max(2, Math.round(cageR));
  // Dome hood cap & collar ring
  drawCap(g, cx, yTop + 3, cz, 1.4, P.brassBright, 'brass');
  drawCap(g, cx, yTop + 2, cz, r * 0.72, P.brass, 'brass');
  drawCap(g, cx, yTop + 1, cz, r * 0.95, P.brassDark, 'brass');
  drawCap(g, cx, yTop, cz, r + 0.8, P.brassBright, 'brass');
  // Base saucer & finial droplet
  drawCap(g, cx, yBot, cz, r + 0.6, P.brass, 'brass');
  drawCap(g, cx, yBot - 1, cz, Math.max(1.2, r * 0.5), P.brassDark, 'brass');
  setSafe(g, cx, yBot - 2, cz, P.brassBright, 'brass');
  // 4 slender brass corner bars leaving open apertures so glowing amber core reads boldly!
  for (const [ox, oz] of [[-r, -r], [r, -r], [-r, r], [r, r]]) {
    for (let y = yBot; y <= yTop; y += 1) {
      setSafe(g, cx + ox, y, cz + oz, P.brassDark, 'brass');
    }
  }
  // Exposed warm glowing amber core seated firmly on yBot + 1 .. yTop - 1
  for (let y = yBot + 1; y <= yTop - 1; y += 1) {
    const gr = Math.max(1.3, r - 1.1);
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) <= gr) {
          const isHot = y >= yBot + 2 && y <= yTop - 2 && Math.hypot(dx, dz) < 1.1;
          setSafe(g, cx + dx, y, cz + dz, isHot ? P.warmCore : P.warmGlow, 'emissive_rune');
        }
      }
    }
  }
}

function makePalettes() {
  return {
    // Sun-baked amber sandstone
    sandstoneXZ: paint('ashlar', 0xcfa46f, { plane: 'xz', blockW: 9, blockD: 8, variance: 0.08 }),
    sandstoneXY: paint('ashlar', 0xc79b66, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.07 }),
    sandstoneZY: paint('ashlar', 0xbe915e, { plane: 'zy', courseH: 4, blockD: 10, variance: 0.07 }),
    sandstoneTrim: paint('ashlar', 0xdfb982, { plane: 'xy', courseH: 3, blockW: 8, mortar: false, variance: 0.05 }),
    sandstoneDark: paint('ashlar', 0x9b7346, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    sandDrift: paint('plaster', 0xd8b57c, { plane: 'xz', variance: 0.08 }),
    // Carved desert cedar
    cedarXY: paint('timber', 0x7b4e2b, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    cedarZY: paint('timber', 0x6f4526, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.08 }),
    cedarXZ: paint('timber', 0x895831, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.08 }),
    cedarDark: paint('timber', 0x4f2f18, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    endgrain: paint('endgrain', 0xb6824e, { variance: 0.08 }),
    // Hammered brass & wrought iron
    brass: paint('metal', 0xc99438, { variance: 0.08 }),
    brassBright: paint('metal', 0xe2b652, { variance: 0.06 }),
    brassDark: paint('metal', 0x8c6222, { variance: 0.07 }),
    iron: paint('metal', 0x3b3835, { variance: 0.07 }),
    // Glazed mosaic & ceramic bowls
    glazeCobalt: paint('glaze', 0x1f4f8a, { variance: 0.07 }),
    glazeTurq: paint('glaze', 0x2d8d94, { variance: 0.08 }),
    glazeCream: paint('glaze', 0xd9cfb6, { variance: 0.05 }),
    bowlTerra: paint('glaze', 0xa84e32, { variance: 0.08 }),
    bowlIndigo: paint('glaze', 0x2d4870, { variance: 0.07 }),
    // Awning & woven textiles (RGB channels <= 0xf0)
    saffron: paint('silk', 0xd69322, { variance: 0.07 }),
    saffronDark: paint('silk', 0xb27316, { variance: 0.06 }),
    indigo: paint('silk', 0x223b6b, { variance: 0.07 }),
    indigoDark: paint('silk', 0x182b50, { variance: 0.06 }),
    crimson: paint('silk', 0xa02826, { variance: 0.08 }),
    crimsonDark: paint('silk', 0x711b19, { variance: 0.06 }),
    creamTrim: paint('plaster', 0xe2d4b4, { plane: 'xz', variance: 0.05 }),
    tealSilk: paint('silk', 0x267576, { variance: 0.07 }),
    // Burlap & woven basket thatch
    burlap: paint('thatch', 0xb08b55, { plane: 'xy', courseH: 2, blockW: 5, variance: 0.09 }),
    basket: paint('thatch', 0x9b743f, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    // Vivid heaped spices
    paprika: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 3) === 0 ? 0xb0221c : 0xcf3428,
    turmeric: (x, y, z) => ((x * 5 + y + z * 3) & 3) === 0 ? 0xcf9416 : 0xe4b024,
    lapis: (x, y, z) => ((x + y * 3 + z * 5) & 3) === 0 ? 0x1e4ea8 : 0x2f6cd4,
    saffronSpice: (x, y, z) => ((x * 7 + y * 2 + z) & 3) === 0 ? 0xbe4812 : 0xdc681c,
    cardamom: (x, y, z) => ((x * 3 + y * 7 + z) & 3) === 0 ? 0x3f6e2d : 0x568b3d,
    cumin: (x, y, z) => ((x + y * 5 + z * 2) & 3) === 0 ? 0x8a6128 : 0xa67a36,
    sumac: (x, y, z) => ((x * 2 + y + z * 3) & 3) === 0 ? 0x6b2038 : 0x892f4b,
    herbGreen: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x437035 : 0x588a43,
    // Warm caravan lantern glow
    warmGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffae42 : 0xffd268,
    warmCore: () => 0xffe69c,
  };
}

function drawSpiceBowl(g, cx, yBase, cz, r, spiceCol, bowlCol, P, opts = {}) {
  const bowlH = opts.height ?? 5;
  const heapH = opts.heap ?? 6;
  // Glazed ceramic foot ring + flared bowl walls
  for (let dy = 0; dy <= bowlH; dy += 1) {
    const t = dy / bowlH;
    const rr = r * (0.62 + Math.pow(t, 0.72) * 0.42);
    const ir = Math.ceil(rr + 0.5);
    const isRim = dy === bowlH;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rr + 0.1) {
          if (dy >= 2 && d < rr - 1.15) {
            setSafe(g, cx + dx, yBase + dy, cz + dz, spiceCol, 'sand');
          } else {
            setSafe(g, cx + dx, yBase + dy, cz + dz, isRim ? P.glazeCream : bowlCol, 'glaze');
          }
        }
      }
    }
  }
  // Conical heaped spice mound above rim (strictly 6-connected down into bowl interior)
  for (let dy = 1; dy <= heapH; dy += 1) {
    const t = dy / heapH;
    const rr = Math.max(0.8, (r * 0.88) * (1 - Math.pow(t, 1.12)));
    const ir = Math.ceil(rr + 0.4);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const wobble = Math.sin(dx * 1.1 + cx) * 0.18 + Math.cos(dz * 1.3 + cz) * 0.18;
        if (Math.hypot(dx, dz) <= rr + wobble) {
          setSafe(g, cx + dx, yBase + bowlH + dy, cz + dz, spiceCol, 'sand');
        }
      }
    }
  }
  // Tiny brass spice scoop resting inside mound
  const dir = opts.scoopDir ?? 1;
  drawBeam(
    g,
    [cx + dir * 1, yBase + bowlH + 2, cz],
    [cx + dir * (r + 1), yBase + bowlH + heapH + 1, cz + 1],
    0.55,
    0.55,
    P.brassBright,
    'brass'
  );
  setSafe(g, cx + dir * (r + 1), yBase + bowlH + heapH + 2, cz + 1, P.brass, 'brass');
}

function drawRolledCarpet(g, cx, yBase, cz, h, r, mainCol, stripeCol, accentCol) {
  for (let dy = 0; dy <= h; dy += 1) {
    const isBand = (dy % 7 === 2) || (dy % 7 === 3);
    const isBorder = dy === 0 || dy === 1 || dy === h - 1 || dy === h;
    const col = isBorder ? accentCol : (isBand ? stripeCol : mainCol);
    const ir = Math.ceil(r + 0.4);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.12) {
          // Concentric rolled spiral pattern on top cut face!
          if (dy === h) {
            const ring = Math.round(d) % 2;
            setSafe(g, cx + dx, yBase + dy, cz + dz, ring === 0 ? mainCol : (d < 1.3 ? accentCol : stripeCol), 'fabric');
          } else {
            setSafe(g, cx + dx, yBase + dy, cz + dz, col, 'fabric');
          }
        }
      }
    }
  }
}

function drawBurlapSack(g, cx, yBase, cz, rx, h, spiceCol, P) {
  for (let dy = 0; dy <= h; dy += 1) {
    const t = dy / h;
    const bulge = t < 0.78 ? (0.82 + Math.sin(t * Math.PI * 0.92) * 0.28) : (0.94 + (t - 0.78) * 0.45);
    const r = rx * bulge;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.1) {
          if (dy >= h - 4 && d < r - 1.25) {
            setSafe(g, cx + dx, yBase + dy, cz + dz, spiceCol, 'sand');
          } else {
            setSafe(g, cx + dx, yBase + dy, cz + dz, P.burlap, 'thatch');
          }
        }
      }
    }
  }
  // Heaped spice crest peeking above rolled sack cuff
  for (let dy = 1; dy <= 4; dy += 1) {
    const rr = Math.max(0.8, (rx * 0.75) * (1 - dy / 4.8));
    drawCap(g, cx, yBase + h + dy, cz, rr, spiceCol, 'sand');
  }
}

function drawDallahPot(g, cx, yBase, cz, P) {
  // Flared circular brass serving tray seated on counter deck
  drawCap(g, cx + 1, yBase, cz, 8.8, P.brassDark, 'brass');
  drawCap(g, cx + 1, yBase + 1, cz, 8.8, P.brassBright, 'brass');
  for (let dz = -9; dz <= 9; dz += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= 7.7 && d <= 8.8) {
        setSafe(g, cx + 1 + dx, yBase + 2, cz + dz, P.brassBright, 'brass');
      }
    }
  }
  // Hammered brass coffee pot (dallah) profile: flared foot -> bulbous belly -> pinched neck -> domed finial lid
  const profile = [
    [0, 2.7], [1, 2.4], [2, 2.9], [3, 3.6], [4, 3.9], [5, 3.7],
    [6, 3.2], [7, 2.4], [8, 1.9], [9, 1.9], [10, 2.2], [11, 2.7],
    [12, 2.8], [13, 2.2], [14, 1.5], [15, 0.9], [16, 0.6],
  ];
  const px = cx - 2;
  const pz = cz - 1;
  for (const [dy, rad] of profile) {
    const col = dy === 11 || dy === 12 || dy === 4 ? P.brassBright : (dy === 16 ? P.brassBright : P.brass);
    drawCap(g, px, yBase + 2 + dy, pz, rad, col, 'brass');
  }
  // Curved beak spout sweeping upward & forward-left
  drawBeam(g, [px - 2, yBase + 6, pz], [px - 7, yBase + 14, pz], 0.9, 0.55, P.brassBright, 'brass');
  // Ornate ear handle arcing off rear-right of pot
  drawBeam(g, [px + 2, yBase + 11, pz], [px + 6, yBase + 9, pz], 0.65, 0.65, P.brassDark, 'brass');
  drawBeam(g, [px + 6, yBase + 9, pz], [px + 6, yBase + 5, pz], 0.65, 0.65, P.brassDark, 'brass');
  drawBeam(g, [px + 6, yBase + 5, pz], [px + 3, yBase + 4, pz], 0.65, 0.65, P.brassDark, 'brass');
  // 3 glazed turquoise demitasse coffee cups on the tray
  for (const [ox, oz] of [[5, 3], [6, -2], [1, 5]]) {
    drawCap(g, cx + ox, yBase + 2, cz + oz, 1.3, P.glazeTurq, 'glaze');
    drawCap(g, cx + ox, yBase + 3, cz + oz, 1.4, P.glazeCream, 'glaze');
    drawCap(g, cx + ox, yBase + 4, cz + oz, 1.3, P.brassDark, 'brass');
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });
  const P = makePalettes();

  // 1. Rounded sandstone courtyard plinth (y = 0..2 so LOD1 strictly preserves minY === 0!)
  const px0 = 6;
  const px1 = 153;
  const pz0 = 6;
  const pz1 = 105;
  const cornerR = 5;
  for (let z = pz0; z <= pz1; z += 1) {
    for (let x = px0; x <= px1; x += 1) {
      const ix = Math.max(px0 + cornerR, Math.min(px1 - cornerR, x));
      const iz = Math.max(pz0 + cornerR, Math.min(pz1 - cornerR, z));
      if (Math.hypot(x - ix, z - iz) > cornerR + 0.25) continue;
      const edge = Math.min(x - px0, px1 - x, z - pz0, pz1 - z);
      const isCurb = edge < 4;
      const drift = edge < 8 && hash2(x >> 2, z >> 2, 13) > 0.62 && (x < 28 || x > 130);
      for (let y = 0; y <= 2; y += 1) {
        if (y === 2 && drift) {
          g.set(x, y, z, P.sandDrift, 'sand');
        } else if (isCurb) {
          g.set(x, y, z, P.sandstoneDark, 'stone');
        } else {
          g.set(x, y, z, P.sandstoneXZ, 'ashlar');
        }
      }
    }
  }
  // Low wind-blown sand drifts banking softly along back curb corners
  for (const cx of [14, 144]) {
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d < 7.5 && g.isSolid(cx + dx, 2, 14 + dz)) {
          g.set(cx + dx, 3, 14 + dz, P.sandDrift, 'sand');
          if (d < 4.0) g.set(cx + dx, 4, 14 + dz, P.sandDrift, 'sand');
        }
      }
    }
  }

  // 2. Four corner sandstone plinths & carved cedar structural posts
  const postLX = 16;
  const postRX = 143;
  const postBZ = 16;
  const postFZ = 86;
  const rearPostTop = 114;
  const frontPostTop = 94;

  for (const [px, pz, topY] of [
    [postLX, postBZ, rearPostTop],
    [postRX, postBZ, rearPostTop],
    [postLX, postFZ, frontPostTop],
    [postRX, postFZ, frontPostTop],
  ]) {
    // Dressed sandstone plinth collar base
    g.box(px - 4, 3, pz - 4, px + 4, 7, pz + 4, P.sandstoneXY, 'ashlar');
    g.box(px - 5, 3, pz - 5, px + 5, 4, pz + 5, P.sandstoneDark, 'stone');
    g.box(px - 4, 8, pz - 4, px + 4, 9, pz + 4, P.sandstoneTrim, 'ashlar');
    // Main carved cedar post shaft
    g.box(px - 2, 10, pz - 2, px + 2, topY, pz + 2, P.cedarXY, 'timber');
    // Brass decorative collar bands
    for (const bandY of [30, 62, topY - 4]) {
      g.box(px - 3, bandY, pz - 3, px + 3, bandY + 1, pz + 3, P.brass, 'brass');
    }
  }

  // Tall brass crescent finials capping the rear corner posts (peak y = 123 -> ~3.10m!)
  for (const px of [postLX, postRX]) {
    g.box(px - 2, rearPostTop + 1, postBZ - 2, px + 2, rearPostTop + 3, postBZ + 2, P.brassBright, 'brass');
    g.box(px - 1, rearPostTop + 4, postBZ - 1, px + 1, rearPostTop + 7, postBZ + 1, P.brass, 'brass');
    setSafe(g, px, rearPostTop + 8, postBZ, P.brassBright, 'brass');
    setSafe(g, px - 1, rearPostTop + 8, postBZ, P.brassBright, 'brass');
    setSafe(g, px + 1, rearPostTop + 8, postBZ, P.brassBright, 'brass');
  }

  // 3. Rear low sandstone dado wall & carved cedar mashrabiya lattice screen
  g.box(postLX + 3, 3, postBZ - 2, postRX - 3, 28, postBZ + 2, P.sandstoneXY, 'ashlar');
  g.box(postLX + 3, 28, postBZ - 3, postRX - 3, 30, postBZ + 3, P.sandstoneTrim, 'ashlar');
  // Recessed mosaic tile band along rear dado
  g.box(postLX + 8, 12, postBZ + 2, postRX - 8, 22, postBZ + 2, (x, y) => {
    const k = (Math.floor(x / 3) + Math.floor(y / 3)) % 3;
    return k === 0 ? P.glazeCobalt(x, y, postBZ) : (k === 1 ? P.glazeTurq(x, y, postBZ) : P.glazeCream(x, y, postBZ));
  }, 'glaze');

  // Solid rear timber frame enclosing pierced mashrabiya diamond lattice (y = 31..88)
  g.box(postLX + 3, 31, postBZ - 1, postRX - 3, 88, postBZ + 1, P.cedarDark, 'timber');
  // Clear 3 bay openings AFTER stamping frame!
  for (const [bx0, bx1] of [[24, 58], [64, 95], [101, 135]]) {
    g.clearBox(bx0, 35, postBZ - 2, bx1, 83, postBZ + 2);
    // Horizontal & vertical diamond lattice bars (2-vox thick: 6-connected + survives LOD1!)
    for (let y = 35; y <= 83; y += 1) {
      for (let x = bx0; x <= bx1; x += 1) {
        const d1 = Math.abs((x - bx0) + (y - 35)) % 9;
        const d2 = Math.abs((x - bx0) - (y - 35) + 99) % 9;
        if (d1 <= 1 || d2 <= 1) {
          g.set(x, y, postBZ, P.cedarXY, 'timber');
          if (d1 === 0 && d2 === 0) g.set(x, y, postBZ + 1, P.brass, 'brass');
        }
      }
    }
  }
  // Rear interior display shelf anchored directly against rear posts & wall (y = 46..48)
  g.box(postLX + 3, 46, postBZ + 2, postRX - 3, 48, postBZ + 11, P.cedarXZ, 'timber');
  // Glazed turquoise & brass spice amphorae sitting cleanly on the rear shelf
  for (const [ax, col, mat, h] of [
    [34, P.glazeCobalt, 'glaze', 14],
    [46, P.brass, 'brass', 12],
    [72, P.glazeTurq, 'glaze', 15],
    [86, P.bowlTerra, 'glaze', 11],
    [114, P.brassBright, 'brass', 14],
    [126, P.glazeIndigo ?? P.glazeCobalt, 'glaze', 12],
  ]) {
    for (let dy = 0; dy <= h; dy += 1) {
      const t = dy / h;
      const rad = t < 0.65 ? (1.9 + Math.sin(t * Math.PI * 1.15) * 2.1) : (t < 0.85 ? 1.5 : 2.1);
      drawCap(g, ax, 49 + dy, postBZ + 6, rad, col, mat);
    }
  }

  // Draped ornate crimson-and-gold tapestry hung on left rear wall section (x = 24..54, y = 34..78)
  for (let y = 36; y <= 78; y += 1) {
    for (let x = 26; x <= 54; x += 1) {
      const dx = Math.abs(x - 40);
      const dy = Math.abs(y - 57);
      const isBorder = x <= 28 || x >= 52 || y <= 38 || y >= 76;
      const isDiamond = Math.abs(dx + dy - 12) <= 1.2 || Math.abs(dx + dy - 6) <= 1.0;
      const col = isBorder ? P.saffron : (isDiamond ? P.indigo : (dx + dy < 5 ? P.brassBright : P.crimson));
      const mat = isBorder || !isDiamond ? 'fabric' : 'silk';
      setSafe(g, x, y, postBZ + 2, col, mat);
      if (y === 36 && (x % 3 === 0)) {
        setSafe(g, x, 35, postBZ + 2, P.brassBright, 'brass');
        setSafe(g, x, 34, postBZ + 2, P.saffron, 'fabric');
      }
    }
  }
  // Wooden hanging dowel anchored flush into rear lattice wall above tapestry
  g.box(24, 79, postBZ + 1, 56, 80, postBZ + 3, P.cedarDark, 'timber');

  // 4. Strict Anti-Poke-Through Awning Frame (beams strictly beneath awningBottomY - 1!)
  const awningZ0 = postBZ - 4;
  const awningZ1 = postFZ + 12;
  const awningY = (z) => {
    const t = Math.max(0, Math.min(1, (z - awningZ0) / (awningZ1 - awningZ0)));
    return Math.round(115 - t * 22); // rear 115 -> front 93
  };
  // Horizontal rear & front tie beams strictly under canopy
  g.box(postLX - 2, awningY(postBZ) - 5, postBZ - 2, postRX + 2, awningY(postBZ) - 2, postBZ + 2, P.cedarDark, 'timber');
  g.box(postLX - 2, awningY(postFZ) - 6, postFZ - 2, postRX + 2, awningY(postFZ) - 2, postFZ + 2, P.cedarDark, 'timber');
  // Wrought-iron structural post-to-beam tie brackets
  for (const [px, pz, beamY] of [
    [postLX, postBZ, awningY(postBZ) - 5],
    [postRX, postBZ, awningY(postBZ) - 5],
    [postLX, postFZ, awningY(postFZ) - 6],
    [postRX, postFZ, awningY(postFZ) - 6],
  ]) {
    g.box(px - 3, beamY, pz - 3, px + 3, beamY + 3, pz + 3, P.iron, 'iron');
  }
  // Sloped cedar rafters sitting cleanly beneath canopy underside (y = awningY(z) - 4 .. awningY(z) - 2)
  for (const rx of [postLX, 48, 80, 112, postRX]) {
    for (let z = awningZ0 + 2; z <= awningZ1 - 2; z += 1) {
      const ry = awningY(z) - 2;
      g.box(rx - 1, ry - 2, z, rx + 1, ry, z, P.cedarXY, 'timber');
    }
  }
  // Angled timber knee braces connecting posts cleanly to front/side beams
  for (const px of [postLX, postRX]) {
    drawBeam(g, [px, 76, postFZ], [px + (px < CX ? 14 : -14), 89, postFZ], 1.3, 1.3, P.cedarDark, 'timber');
    drawBeam(g, [px, 74, postBZ], [px, 95, postBZ + 16], 1.2, 1.2, P.cedarDark, 'timber');
    drawBeam(g, [px, 74, postFZ], [px, 88, postFZ - 14], 1.2, 1.2, P.cedarDark, 'timber');
  }

  // 5. Striped Saffron-Indigo Canvas Awning Canopy with scalloped front valance & brass tassels!
  const awningX0 = postLX - 7;
  const awningX1 = postRX + 7;
  for (let z = awningZ0; z <= awningZ1; z += 1) {
    const baseY = awningY(z);
    for (let x = awningX0; x <= awningX1; x += 1) {
      // Subtle billowing canvas sag between the 5 rafters
      const bayPos = ((x - postLX) % 32 + 32) % 32;
      const inBay = x >= postLX && x <= postRX;
      const sag = inBay ? Math.round(Math.sin((bayPos / 32) * Math.PI) * 1.4) : 0;
      const y = baseY - sag;
      // Alternating vivid saffron & indigo stripes with thin cream accent borders
      const stripePos = ((x - awningX0) % 14 + 14) % 14;
      let col;
      let mat = 'fabric';
      if (stripePos === 0 || stripePos === 7) {
        col = P.creamTrim;
      } else if (stripePos < 7) {
        col = stripePos === 3 ? P.saffronDark : P.saffron;
        mat = 'silk';
      } else {
        col = stripePos === 10 ? P.indigoDark : P.indigo;
        mat = 'silk';
      }
      // 2-voxel thick canvas roof shell (zero daylight slits, zero rafter poke-through!)
      setSafe(g, x, y, z, col, mat);
      setSafe(g, x, y + 1, z, col, mat);
    }
  }
  // Scalloped hanging front valance with gold trim & brass tassel drops
  for (let x = awningX0; x <= awningX1; x += 1) {
    const topY = awningY(awningZ1);
    const scallopWave = Math.abs(((x - awningX0) % 14) - 7) / 7;
    const drop = Math.round(6 + (1 - scallopWave) * 5);
    const stripePos = ((x - awningX0) % 14 + 14) % 14;
    const col = stripePos === 0 || stripePos === 7 ? P.creamTrim : (stripePos < 7 ? P.saffron : P.indigo);
    for (let y = topY; y >= topY - drop; y -= 1) {
      const isTrim = y === topY - drop || y === topY - drop + 1;
      setSafe(g, x, y, awningZ1, isTrim ? P.crimson : col, 'fabric');
    }
    if (stripePos === 7) {
      setSafe(g, x, topY - drop - 1, awningZ1, P.brassBright, 'brass');
      setSafe(g, x, topY - drop - 2, awningZ1, P.brass, 'brass');
    }
  }
  // Short scalloped side valances along left & right eaves
  for (const sx of [awningX0, awningX1]) {
    for (let z = awningZ0; z <= awningZ1; z += 1) {
      const topY = awningY(z);
      const drop = 4 + Math.round(Math.abs(Math.sin((z - awningZ0) * 0.25)) * 2.5);
      for (let y = topY; y >= topY - drop; y -= 1) {
        const isTrim = y === topY - drop;
        setSafe(g, sx, y, z, isTrim ? P.crimson : P.indigoDark, 'fabric');
      }
    }
  }

  // 6. Carved Sandstone & Cobalt-Mosaic Display Counter (x = 22..137, z = 54..78, y = 3..34)
  const cX0 = 22;
  const cX1 = 137;
  const cZ0 = 54;
  const cZ1 = 78;
  g.box(cX0, 3, cZ0, cX1, 31, cZ1, P.sandstoneXY, 'ashlar');
  g.box(cX0 - 1, 3, cZ0 - 1, cX1 + 1, 6, cZ1 + 1, P.sandstoneDark, 'stone');
  // Cedar counter tabletop with clean overhang
  g.box(cX0 - 2, 32, cZ0 - 2, cX1 + 2, 34, cZ1 + 2, P.cedarXZ, 'timber');
  g.box(cX0 - 2, 32, cZ1 + 2, cX1 + 2, 34, cZ1 + 2, P.endgrain, 'endgrain');
  // Recessed cobalt/turquoise glazed geometric mosaic panels on front facade
  for (const [mx0, mx1] of [[28, 56], [64, 95], [103, 131]]) {
    g.box(mx0, 9, cZ1 - 1, mx1, 27, cZ1, (x, y) => {
      if (x === mx0 || x === mx1 || y === 9 || y === 27) return P.brass(x, y, cZ1);
      const u = Math.abs((x - mx0) - (mx1 - mx0) * 0.5);
      const v = Math.abs(y - 18);
      if (Math.abs(u + v - 6) < 1.3) return P.glazeCream(x, y, cZ1);
      return (u + v < 6) ? P.glazeTurq(x, y, cZ1) : P.glazeCobalt(x, y, cZ1);
    }, 'glaze');
  }
  // Small draped crimson-gold runner draped softly across front counter edge center
  for (let x = 70; x <= 89; x += 1) {
    const isEdge = x <= 71 || x >= 88;
    for (let z = cZ0 - 2; z <= cZ1 + 3; z += 1) {
      setSafe(g, x, 35, z, isEdge ? P.saffron : P.crimson, 'silk');
    }
    for (let y = 34; y >= 22; y -= 1) {
      setSafe(g, x, y, cZ1 + 3, isEdge ? P.saffron : (y === 22 ? P.brassBright : P.crimsonDark), 'silk');
    }
  }

  // 7. Hero Spice Bowls (7 heaped colorful mounds + brass scoops!)
  drawSpiceBowl(g, 33, 35, 67, 5.2, P.paprika, P.bowlTerra, P, { scoopDir: 1, heap: 6 });
  drawSpiceBowl(g, 48, 35, 69, 4.9, P.turmeric, P.bowlIndigo, P, { scoopDir: -1, heap: 6 });
  drawSpiceBowl(g, 62, 35, 64, 4.7, P.lapis, P.bowlTerra, P, { scoopDir: 1, heap: 5 });
  drawSpiceBowl(g, 80, 35, 66, 5.8, P.saffronSpice, P.glazeTurq, P, { scoopDir: 1, heap: 7 });
  drawSpiceBowl(g, 96, 35, 63, 4.5, P.cardamom, P.bowlIndigo, P, { scoopDir: -1, heap: 5 });
  drawSpiceBowl(g, 40, 35, 58, 4.1, P.cumin, P.glazeCream, P, { scoopDir: 1, heap: 4 });
  drawSpiceBowl(g, 56, 35, 74, 3.8, P.sumac, P.bowlTerra, P, { scoopDir: -1, heap: 4 });

  // 8. Hammered Brass Coffee Pot (Dallah) & Tray on right counter deck
  drawDallahPot(g, 118, 35, 66, P);

  // 9. Rolled Woven Rugs & Ground Burlap Spice Sacks
  // Standing woven carpet rack on right foreground beside counter corner
  g.box(130, 3, 28, 148, 6, 48, P.cedarDark, 'timber');
  drawRolledCarpet(g, 134, 6, 33, 46, 3.8, P.crimson, P.saffron, P.indigo);
  drawRolledCarpet(g, 142, 6, 35, 52, 3.6, P.indigo, P.creamTrim, P.crimson);
  drawRolledCarpet(g, 138, 6, 43, 41, 3.4, P.tealSilk, P.saffron, P.crimsonDark);
  drawRolledCarpet(g, 144, 6, 44, 37, 3.2, P.saffron, P.indigo, P.crimson);
  // Brass strap keeping rolled carpets bound cleanly to rear right post!
  g.box(132, 24, 28, 147, 25, 48, P.brass, 'brass');

  // Horizontal stacked woven rugs resting left-front of counter
  g.box(14, 3, 60, 21, 9, 80, P.crimson, 'fabric');
  g.box(13, 9, 61, 22, 14, 79, P.indigo, 'fabric');
  g.box(14, 14, 62, 21, 19, 78, P.saffron, 'fabric');

  // Open burlap spice sacks grounded in front of counter (z = 87..98)
  drawBurlapSack(g, 38, 3, 89, 5.4, 15, P.paprika, P);
  drawBurlapSack(g, 52, 3, 91, 4.9, 13, P.turmeric, P);
  drawBurlapSack(g, 118, 3, 89, 5.0, 14, P.lapis, P);
  // Woven date-palm basket with fresh herb sprigs beside right sack
  drawCap(g, 102, 3, 91, 4.5, P.basket, 'thatch');
  for (let dy = 1; dy <= 7; dy += 1) {
    drawCap(g, 102, 3 + dy, 91, 4.5 + dy * 0.14, P.basket, 'thatch');
  }
  drawCap(g, 102, 10, 91, 4.8, P.herbGreen, 'foliage');
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    drawBeam(
      g,
      [102 + Math.cos(ang) * 1.5, 10, 91 + Math.sin(ang) * 1.5],
      [102 + Math.cos(ang) * 4.2, 15, 91 + Math.sin(ang) * 4.2],
      0.9,
      0.6,
      P.herbGreen,
      'foliage'
    );
  }

  // 10. Two Hanging Pierced-Brass Caravan Lanterns suspended on thick 6-connected brass chains
  for (const lx of [28, 131]) {
    const chainTopY = awningY(postFZ) - 2;
    drawSolidChain(g, [lx, chainTopY, postFZ], [lx, 75, postFZ], P.brass, 'brass');
    drawPiercedBrassLantern(g, lx, 72, postFZ, 10, 3.2, P);
  }

  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  return { grid: g, pruneStats };
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const { grid: g, pruneStats } = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    voxelSize: VOXEL_SIZE,
    interactionSockets,
    rawPruned: pruneStats.pruned,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
