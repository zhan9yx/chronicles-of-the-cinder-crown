/**
 * @file src/content/packs/premises/regional_markets_and_feasts/mkt_alp_frostgate_fur_and_hearth_booth.js
 * Alpine Frost Ridge heavy snow-capped larch-timber fur and winter outfitter booth (~3.8m x 2.6m x 3.2m):
 * frost-dusted fieldstone hearth pad bordered by packed snow banks, notched round alpine larch
 * log corner posts with exposed end-grain rings, steep larch-shingle gable roof heaped with
 * pillowy sculpted snow drifts and hanging blue-white icicles, ivory stag antlers on front gable,
 * winter pine-bough garland with scarlet berries, draped thick wolf and bear pelts, folded stacks
 * of Nordic woven wool blankets, split-log counter, iron tripod mulled-cider cauldron suspended
 * over glowing embers (dry lidded shell, zero static water!), firewood stack, and warm hooded
 * brass frost-lantern.
 *
 * Zero Three.js imports, zero matte_voxel, zero static fluids, strictly 6-connected and
 * grounded at y === 0 (LOD0 and LOD1).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mkt_alp_frostgate_fur_and_hearth_booth';
export const VOXEL_SIZE = 0.025;

const DIM_X = 160;
const DIM_Y = 136;
const DIM_Z = 112;
const CX = 80;
const CZ = 56;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'fur',
  'fabric',
  'silk',
  'snow',
  'ice',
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
    id: 'sock_frostgate_front',
    label: 'Browse Winter Pelts and Woven Blankets',
    approachLocal: Object.freeze({ position: toLocal(CX - 16, 0, 108), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX - 16, 33, 82), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX - 16, 0, 114), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_frostgate_hearth',
    label: 'Warm Hands by Mulled-Cider Tripod Hearth',
    approachLocal: Object.freeze({ position: toLocal(128, 0, 106), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(128, 28, 88), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(128, 0, 112), yawRad: Math.PI }),
  }),
]);

function hash2(x, z, seed = 211) {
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
    prev = [x, y, z];
  }
}

function makePalettes() {
  return {
    // Frost-dusted alpine slate & granite
    slateXZ: paint('ashlar', 0x565b63, { plane: 'xz', blockW: 8, blockD: 7, variance: 0.09 }),
    slateCurb: paint('ashlar', 0x41464d, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.09 }),
    // Heavy alpine larch timber & exposed endgrain rings
    larchXY: paint('timber', 0x6b4426, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.09 }),
    larchZY: paint('timber', 0x613d22, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.09 }),
    larchXZ: paint('timber', 0x7a4e2c, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.08 }),
    larchDark: paint('timber', 0x472d19, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    shingle: paint('timber', 0x513a2a, { plane: 'xy', plankW: 3, plankLen: 10, variance: 0.09 }),
    endgrain: paint('endgrain', 0xb88952, { variance: 0.08 }),
    charred: paint('timber', 0x262220, { plane: 'xy', plankW: 3, plankLen: 10, variance: 0.07 }),
    // Forged iron & warm brass
    iron: paint('metal', 0x2e3238, { variance: 0.08 }),
    forged: paint('metal', 0x555c66, { variance: 0.07 }),
    brass: paint('metal', 0xc9963a, { variance: 0.08 }),
    brassBright: paint('metal', 0xe2b758, { variance: 0.06 }),
    brassDark: paint('metal', 0x8a6120, { variance: 0.08 }),
    // Snow & translucent-styled icicles (RGB channels <= 0xf0)
    snowTop: paint('plaster', 0xe4ebf0, { plane: 'xz', variance: 0.04 }),
    snowShade: paint('plaster', 0xc6d6e4, { plane: 'xz', variance: 0.05 }),
    icicle: (x, y) => (y % 2 === 0) ? 0xc2e2ef : 0x9ccbe0,
    // Thick wolf, bear, and snow-fox pelts
    wolfLight: paint('fur', 0xa2a6ad, { variance: 0.09 }),
    wolfDark: paint('fur', 0x585c63, { variance: 0.08 }),
    bearDark: paint('fur', 0x483121, { variance: 0.09 }),
    bearWarm: paint('fur', 0x6c4a30, { variance: 0.08 }),
    foxCream: paint('fur', 0xd8cfc0, { variance: 0.07 }),
    // Nordic woven wool blankets
    woolRed: paint('silk', 0x8d2b2b, { variance: 0.07 }),
    woolPine: paint('silk', 0x2d583c, { variance: 0.07 }),
    woolOat: paint('plaster', 0xd4cab2, { plane: 'xz', variance: 0.06 }),
    woolSlate: paint('silk', 0x344a66, { variance: 0.07 }),
    // Antler ivory & pine garland
    antler: paint('ashlar', 0xd8ccb4, { plane: 'xy', mortar: false, variance: 0.06 }),
    pine: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x274d32 : 0x356442,
    berry: () => 0xb82824,
    // Glowing embers & lantern core
    emberHot: () => 0xffd25a,
    emberOrange: () => 0xf27222,
    emberRed: () => 0xc43618,
    warmGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffae3d : 0xffd36a,
  };
}

function drawLogPost(g, cx, z, y0, y1, r, P, horiz = false, axis = 'x') {
  if (!horiz) {
    for (let y = y0; y <= y1; y += 1) {
      drawCap(g, cx, y, z, r, P.larchXY, 'timber');
    }
    drawCap(g, cx, y1, z, r - 0.3, P.endgrain, 'endgrain');
    return;
  }
  const len = y1;
  for (let i = 0; i <= len; i += 1) {
    const px = axis === 'x' ? cx + i : cx;
    const pz = axis === 'z' ? z + i : z;
    const isEnd = i === 0 || i === len;
    const col = isEnd ? P.endgrain : (axis === 'x' ? P.larchXY : P.larchZY);
    const mat = isEnd ? 'endgrain' : 'timber';
    const ir = Math.ceil(r + 0.3);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let d2 = -ir; d2 <= ir; d2 += 1) {
        if (Math.hypot(dy, d2) <= r + 0.1) {
          setSafe(
            g,
            axis === 'x' ? px : px + d2,
            y0 + dy,
            axis === 'z' ? pz : pz + d2,
            col,
            mat
          );
        }
      }
    }
  }
}

function drawHangingPelt(g, cx, yTop, zWall, w, h, mainCol, stripeCol, P) {
  // Timber display peg bar anchored cleanly into rear wall
  g.box(cx - Math.round(w * 0.55), yTop, zWall - 1, cx + Math.round(w * 0.55), yTop + 1, zWall + 2, P.larchDark, 'timber');
  for (let dy = 0; dy <= h; dy += 1) {
    const t = dy / h; // 0 = shoulders/head, 1 = tail tip
    let hw;
    if (t < 0.18) hw = w * (0.28 + t * 1.4);
    else if (t < 0.36) hw = w * 0.52;
    else if (t < 0.56) hw = w * 0.36;
    else if (t < 0.78) hw = w * 0.48;
    else hw = Math.max(1.0, w * 0.28 * (1 - (t - 0.78) / 0.22));
    const ihw = Math.round(hw);
    for (let dx = -ihw; dx <= ihw; dx += 1) {
      const isSpine = Math.abs(dx) <= 1.2 || Math.abs(dx) === ihw;
      const col = isSpine ? stripeCol : mainCol;
      setSafe(g, cx + dx, yTop - dy, zWall + 1, col, 'fur');
      if (Math.abs(dx) < ihw * 0.75) {
        setSafe(g, cx + dx, yTop - dy, zWall + 2, col, 'fur');
      }
    }
  }
}

function drawFoldedBlanket(g, x0, yBase, z0, w, h, d, mainCol, stripeCol, P) {
  const x1 = x0 + w;
  const z1 = z0 + d;
  for (let y = yBase; y <= yBase + h; y += 1) {
    const isBand = y === yBase + Math.floor(h * 0.5);
    const col = isBand ? stripeCol : mainCol;
    g.box(x0, y, z0, x1, y, z1, col, 'fabric');
  }
  // Rounded folded wool lip on front (+Z) edge + corner tassels
  for (let x = x0 + 1; x <= x1 - 1; x += 2) {
    setSafe(g, x, yBase, z1 + 1, P.woolOat, 'fabric');
  }
  g.box(x0, yBase + 1, z1 + 1, x1, yBase + h - 1, z1 + 1, mainCol, 'silk');
}

function drawFrostLantern(g, cx, yTop, cz, P) {
  const yBot = yTop - 11;
  // Heavy gabled brass hood & forged ring
  drawCap(g, cx, yTop + 3, cz, 1.8, P.iron, 'iron');
  drawCap(g, cx, yTop + 2, cz, 3.0, P.brassDark, 'brass');
  drawCap(g, cx, yTop + 1, cz, 4.2, P.brass, 'brass');
  drawCap(g, cx, yTop, cz, 4.6, P.brassBright, 'brass');
  // Snow dusting crowning brass lantern hood!
  drawCap(g, cx, yTop + 2, cz, 2.2, P.snowTop, 'snow');
  drawCap(g, cx, yBot, cz, 4.0, P.brass, 'brass');
  drawCap(g, cx, yBot - 1, cz, 2.2, P.brassDark, 'brass');
  setSafe(g, cx, yBot - 2, cz, P.brassBright, 'brass');
  for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    for (let y = yBot; y <= yTop; y += 1) {
      setSafe(g, cx + ox, y, cz + oz, P.brassDark, 'brass');
    }
  }
  // Vivid exposed warm amber flame core glowing against snow!
  for (let y = yBot + 1; y <= yTop - 1; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) <= 1.9) {
          setSafe(g, cx + dx, y, cz + dz, Math.hypot(dx, dz) < 1.1 ? P.emberHot : P.warmGlow, 'emissive_rune');
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });
  const P = makePalettes();

  // 1. Frost-dusted alpine slate & snow-banked pad (y = 0..2 solid for LOD1 grounding!)
  const px0 = 6;
  const px1 = 153;
  const pz0 = 6;
  const pz1 = 105;
  const cr = 5;
  for (let z = pz0; z <= pz1; z += 1) {
    for (let x = px0; x <= px1; x += 1) {
      const ix = Math.max(px0 + cr, Math.min(px1 - cr, x));
      const iz = Math.max(pz0 + cr, Math.min(pz1 - cr, z));
      if (Math.hypot(x - ix, z - iz) > cr + 0.25) continue;
      const edge = Math.min(x - px0, px1 - x, z - pz0, pz1 - z);
      const isCurb = edge < 4;
      const waveDrift = Math.sin(x * 0.14 + z * 0.08) * 2.2 + Math.cos(z * 0.16 - x * 0.05) * 1.8;
      const snowPatch = (edge < 7 + waveDrift) || (z < 18 + waveDrift);
      for (let y = 0; y <= 2; y += 1) {
        if (y === 2 && snowPatch) {
          g.set(x, y, z, P.snowTop, 'snow');
        } else {
          g.set(x, y, z, isCurb ? P.slateCurb : P.slateXZ, isCurb ? 'stone' : 'ashlar');
        }
      }
    }
  }
  // Sculpted perimeter snow drifts piled lightly along outer booth walls
  for (const [dx, dz, rx, rz, h] of [
    [18, 16, 10, 8, 3],
    [142, 16, 10, 8, 3],
    [14, 72, 7, 10, 2],
  ]) {
    for (let z = dz - rz; z <= dz + rz; z += 1) {
      for (let x = dx - rx; x <= dx + rx; x += 1) {
        const d = Math.hypot((x - dx) / rx, (z - dz) / rz);
        if (d < 1 && g.isSolid(x, 2, z)) {
          const top = 2 + Math.round((1 - d) * h);
          for (let y = 3; y <= top; y += 1) setSafe(g, x, y, z, P.snowTop, 'snow');
        }
      }
    }
  }

  // 2. Heavy Alpine Larch Log Booth Frame (booth covers x = 14..108, leaving right forecourt x = 112..148 for tripod cauldron hearth!)
  const bX0 = 16;
  const bX1 = 104;
  const bZ0 = 16;
  const bZ1 = 80;
  const eaveY = 88;
  const peakY = 120;

  // Heavy rough alpine boulder plinth footings under each log post
  for (const [px, pz] of [
    [bX0, bZ0], [bX1, bZ0], [bX0, bZ1], [bX1, bZ1],
  ]) {
    g.box(px - 5, 3, pz - 5, px + 5, 9, pz + 5, P.slateCurb, 'stone');
    drawLogPost(g, px, pz, 10, eaveY, 3.2, P, false);
    // Forged iron corner bracket straps
    g.box(px - 4, 24, pz - 4, px + 4, 26, pz + 4, P.iron, 'iron');
    g.box(px - 4, eaveY - 5, pz - 4, px + 4, eaveY - 3, pz + 4, P.iron, 'iron');
  }
  // Stacked horizontal notched alpine log rear wall (with protruding cross-log endgrain!)
  for (let ly = 12; ly <= 84; ly += 6) {
    drawLogPost(g, bX0 - 4, bZ0, ly, (bX1 - bX0) + 8, 2.8, P, true, 'x');
  }
  // Rear exterior detail: timber cross-braces, snow-dusted shutters frame & hanging pine wreath!
  const midRearX = Math.round((bX0 + bX1) * 0.5);
  g.box(bX0 + 8, 12, bZ0 - 3, bX0 + 11, 84, bZ0 - 2, P.larchDark, 'timber');
  g.box(bX1 - 11, 12, bZ0 - 3, bX1 - 8, 84, bZ0 - 2, P.larchDark, 'timber');
  // Framed shuttered alpine vent window with iron strap hinges on rear wall
  g.box(midRearX - 11, 44, bZ0 - 4, midRearX + 11, 68, bZ0 - 2, P.larchDark, 'timber');
  g.box(midRearX - 9, 46, bZ0 - 3, midRearX - 1, 66, bZ0 - 2, P.woolRed, 'fabric');
  g.box(midRearX + 1, 46, bZ0 - 3, midRearX + 9, 66, bZ0 - 2, P.woolRed, 'fabric');
  g.box(midRearX - 11, 69, bZ0 - 5, midRearX + 11, 70, bZ0 - 2, P.snowTop, 'snow');
  g.box(midRearX - 9, 52, bZ0 - 4, midRearX - 2, 53, bZ0 - 4, P.iron, 'iron');
  g.box(midRearX + 2, 52, bZ0 - 4, midRearX + 9, 53, bZ0 - 4, P.iron, 'iron');
  g.box(midRearX - 9, 60, bZ0 - 4, midRearX - 2, 61, bZ0 - 4, P.iron, 'iron');
  g.box(midRearX + 2, 60, bZ0 - 4, midRearX + 9, 61, bZ0 - 4, P.iron, 'iron');
  // Small circular pine wreath with crimson berries above shuttered vent
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    drawCap(g, midRearX + Math.cos(ang) * 5.2, 80 + Math.sin(ang) * 5.2, bZ0 - 3, 1.3, P.pine, 'foliage');
    if (a % 6 === 0) setSafe(g, midRearX + Math.cos(ang) * 5.2, 80 + Math.sin(ang) * 5.2, bZ0 - 4, P.berry, 'foliage');
  }
  // Half-height log windbreak side walls (left full half-wall, right lower rail)
  for (let ly = 12; ly <= 36; ly += 6) {
    drawLogPost(g, bX0, bZ0 - 3, ly, (bZ1 - bZ0) + 6, 2.6, P, true, 'z');
    drawLogPost(g, bX1, bZ0 - 3, ly, (bZ1 - bZ0) + 6, 2.6, P, true, 'z');
  }
  // Top timber eave ring beams tying all 4 log posts solidly together
  drawLogPost(g, bX0 - 6, bZ0, eaveY, (bX1 - bX0) + 12, 2.8, P, true, 'x');
  drawLogPost(g, bX0 - 6, bZ1, eaveY, (bX1 - bX0) + 12, 2.8, P, true, 'x');
  drawLogPost(g, bX0, bZ0 - 5, eaveY, (bZ1 - bZ0) + 10, 2.6, P, true, 'z');
  drawLogPost(g, bX1, bZ0 - 5, eaveY, (bZ1 - bZ0) + 10, 2.6, P, true, 'z');

  // Front & rear gable triangle pediments (timber planks behind overhanging roof!)
  const midX = Math.round((bX0 + bX1) * 0.5);
  for (let y = eaveY + 1; y <= peakY - 2; y += 1) {
    const t = (y - (eaveY + 1)) / (peakY - 2 - (eaveY + 1));
    const hw = Math.max(2, Math.round((bX1 - midX) * (1 - t)));
    g.box(midX - hw, y, bZ0 - 1, midX + hw, y, bZ0 + 2, P.larchXY, 'timber');
    g.box(midX - hw, y, bZ1 - 2, midX + hw, y, bZ1 + 1, P.larchDark, 'timber');
  }

  // Carved ivory stag antlers mounted on front gable pediment (x = midX, y = 102, z = bZ1 + 2)
  drawCap(g, midX, 100, bZ1 + 2, 2.6, P.slateCurb, 'stone');
  for (const s of [-1, 1]) {
    drawBeam(g, [midX + s * 1, 100, bZ1 + 3], [midX + s * 10, 105, bZ1 + 4], 1.1, 0.75, P.antler, 'ashlar');
    drawBeam(g, [midX + s * 10, 105, bZ1 + 4], [midX + s * 15, 113, bZ1 + 4], 0.75, 0.55, P.antler, 'ashlar');
    drawBeam(g, [midX + s * 6, 103, bZ1 + 4], [midX + s * 6, 109, bZ1 + 5], 0.65, 0.5, P.antler, 'ashlar');
    drawBeam(g, [midX + s * 11, 107, bZ1 + 4], [midX + s * 17, 109, bZ1 + 5], 0.6, 0.45, P.antler, 'ashlar');
  }

  // Winter evergreen pine-bough garland draped across front eave beam with scarlet berries!
  for (let x = bX0 + 2; x <= bX1 - 2; x += 1) {
    const seg = ((x - (bX0 + 2)) % 28) / 28;
    const droop = Math.round(Math.sin(seg * Math.PI) * 5.0);
    const gy = eaveY - 3 - droop;
    setSafe(g, x, gy, bZ1 + 3, P.pine, 'foliage');
    setSafe(g, x, gy + 1, bZ1 + 3, P.pine, 'foliage');
    setSafe(g, x, gy, bZ1 + 4, P.pine, 'foliage');
    if (x % 9 === 0) {
      setSafe(g, x, gy - 1, bZ1 + 4, P.berry, 'foliage');
      setSafe(g, x + 1, gy, bZ1 + 4, P.berry, 'foliage');
    }
  }

  // 3. Steep Pitched Larch-Shingle Gable Roof with Heavy Sculpted Snow Cap & Icicles!
  const roofX0 = bX0 - 9;
  const roofX1 = bX1 + 9;
  const roofZ0 = bZ0 - 8;
  const roofZ1 = bZ1 + 9;
  const halfSpan = (roofX1 - roofX0) * 0.5;
  for (let z = roofZ0; z <= roofZ1; z += 1) {
    const isRafter = (z - bZ0) % 12 === 0;
    for (let s = 0; s <= Math.ceil(halfSpan); s += 1) {
      const t = s / halfSpan;
      const y = Math.round(peakY - t * (peakY - (eaveY - 4)));
      const smoothWave = Math.sin(z * 0.14 + s * 0.11) * 0.9 + Math.cos(z * 0.21 - s * 0.08) * 0.7;
      const snowDrift = Math.max(2, Math.round(3.6 + Math.sin(t * Math.PI) * 1.8 + smoothWave));
      for (const side of [-1, 1]) {
        const px = Math.round(midX + side * s);
        // Dark timber shingle roof shell (2-3 vox thick)
        setSafe(g, px, y, z, P.shingle, 'timber');
        setSafe(g, px, y - 1, z, P.shingle, 'timber');
        setSafe(g, px, y - 2, z, isRafter ? P.larchDark : P.shingle, 'timber');
        // Pillowy sculpted alpine snow cap resting directly on roof shell!
        for (let sy = 1; sy <= snowDrift; sy += 1) {
          setSafe(g, px, y + sy, z, sy === snowDrift ? P.snowTop : P.snowShade, 'snow');
        }
      }
    }
  }
  // Heavy notched alpine ridge log + snow ridge crest peaking y = 127 (~3.20m!)
  drawLogPost(g, midX, roofZ0 - 2, peakY + 1, (roofZ1 - roofZ0) + 4, 2.5, P, true, 'z');
  g.box(midX - 3, peakY + 3, roofZ0, midX + 3, peakY + 6, roofZ1, P.snowTop, 'snow');
  // Thick hanging translucent-blue icicles along front and rear roof eave lips (6-connected!)
  for (const ez of [roofZ0, roofZ1]) {
    for (let x = roofX0 + 2; x <= roofX1 - 2; x += 6) {
      const dist = Math.abs(x - midX);
      const t = Math.min(1, dist / halfSpan);
      const eaveLipY = Math.round(peakY - t * (peakY - (eaveY - 4))) - 2;
      const icLen = 4 + Math.round(hash2(x, ez, 251) * 5);
      // 2-vox top root guarantees LOD1 survival and 6-connectivity
      setSafe(g, x, eaveLipY, ez, P.icicle, 'ice');
      setSafe(g, x + 1, eaveLipY, ez, P.icicle, 'ice');
      for (let iy = 1; iy <= icLen; iy += 1) {
        setSafe(g, x, eaveLipY - iy, ez, P.icicle, 'ice');
        if (iy < 3) setSafe(g, x + 1, eaveLipY - iy, ez, P.icicle, 'ice');
      }
    }
  }

  // 4. Hero Draped Wolf & Bear Pelts Hung on Rear Log Wall!
  drawHangingPelt(g, 38, 72, bZ0 + 3, 21, 36, P.wolfLight, P.wolfDark, P);
  drawHangingPelt(g, 74, 76, bZ0 + 3, 27, 42, P.bearDark, P.bearWarm, P);

  // 5. Heavy Split-Log Sales Counter with Draped Snow-Wolf Pelt & Stacked Nordic Blankets
  const cX0 = 22;
  const cX1 = 96;
  const cZ0 = 50;
  const cZ1 = 74;
  // Counter base logs
  g.box(cX0, 3, cZ0, cX1, 30, cZ1, P.larchXY, 'timber');
  g.box(cX0 - 1, 3, cZ0 - 1, cX1 + 1, 6, cZ1 + 1, P.slateCurb, 'stone');
  g.box(cX0 - 2, 31, cZ0 - 2, cX1 + 2, 33, cZ1 + 2, P.larchXZ, 'timber');
  g.box(cX0 - 2, 31, cZ1 + 2, cX1 + 2, 33, cZ1 + 2, P.endgrain, 'endgrain');

  // Draped thick cream snow-wolf pelt overhanging front-left corner of counter
  for (let x = 28; x <= 48; x += 1) {
    const edge = x <= 30 || x >= 46;
    for (let z = cZ0 - 1; z <= cZ1 + 3; z += 1) {
      setSafe(g, x, 34, z, edge ? P.wolfLight : P.foxCream, 'fur');
      setSafe(g, x, 35, z, edge ? P.wolfLight : P.foxCream, 'fur');
    }
    const drapeH = 14 + Math.round(Math.sin((x - 28) * 0.3) * 3);
    for (let y = 34; y >= 34 - drapeH; y -= 1) {
      setSafe(g, x, y, cZ1 + 3, y === 34 - drapeH ? P.wolfLight : P.foxCream, 'fur');
    }
  }

  // Neat folded stacks of thick Nordic woven blankets on counter!
  drawFoldedBlanket(g, 54, 34, 54, 17, 4, 15, P.woolRed, P.woolOat, P);
  drawFoldedBlanket(g, 55, 39, 55, 16, 4, 14, P.woolPine, P.woolOat, P);
  drawFoldedBlanket(g, 56, 44, 56, 15, 4, 13, P.woolOat, P.woolRed, P);

  drawFoldedBlanket(g, 76, 34, 55, 16, 4, 15, P.woolSlate, P.woolOat, P);
  drawFoldedBlanket(g, 77, 39, 56, 15, 4, 14, P.woolRed, P.woolOat, P);
  // Two warm brass spiced-cider mugs sitting on counter corner
  for (const [mx, mz] of [[34, 58], [40, 62]]) {
    drawCap(g, mx, 36, mz, 1.8, P.brass, 'brass');
    for (let dy = 1; dy <= 4; dy += 1) drawCap(g, mx, 36 + dy, mz, 1.8, dy === 4 ? P.brassBright : P.brassDark, 'brass');
  }

  // 6. Hero Iron Tripod Mulled-Cider Cauldron over Glowing Hearth Coals (Right Forecourt: cx=128, cz=74!)
  const hX = 128;
  const hZ = 74;
  // Circular frosted hearth cobble fire-ring seated solidly on slate pad
  for (let a = 0; a < 48; a += 1) {
    const ang = (a / 48) * Math.PI * 2;
    const rx = hX + Math.cos(ang) * 14.5;
    const rz = hZ + Math.sin(ang) * 14.5;
    drawCap(g, rx, 3, rz, 2.5, P.slateCurb, 'stone');
    drawCap(g, rx, 4, rz, 2.3, P.slateXZ, 'stone');
    if (a % 3 === 0) drawCap(g, rx, 5, rz, 1.9, P.snowTop, 'snow');
  }
  // Charred split firewood cross-logs & radiant glowing orange-amber ember coal bed!
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 9.6) {
        const col = d < 4.5 ? P.emberHot : (d < 7.5 ? P.emberOrange : P.emberRed);
        setSafe(g, hX + dx, 3, hZ + dz, col, 'emissive_rune');
        if (d < 8.0 && hash2(dx + hX, dz + hZ, 263) > 0.35) {
          setSafe(g, hX + dx, 4, hZ + dz, d < 4.0 ? P.emberHot : P.emberOrange, 'emissive_rune');
        }
      }
    }
  }
  drawBeam(g, [hX - 10, 4, hZ - 5], [hX + 10, 6, hZ + 5], 1.5, 1.4, P.charred, 'timber');
  drawBeam(g, [hX + 9, 4, hZ - 6], [hX - 9, 6, hZ + 6], 1.5, 1.4, P.charred, 'timber');
  // Small dancing flame tongues licking up cleanly toward cauldron bottom (strictly 6-connected to ember bed!)
  for (const [fx, fz, fh] of [[hX, hZ, 9], [hX - 4, hZ + 2, 7], [hX + 3, hZ - 3, 7]]) {
    for (let fy = 4; fy <= 4 + fh; fy += 1) {
      setSafe(g, fx, fy, fz, fy > 7 ? P.emberOrange : P.emberHot, 'emissive_rune');
      setSafe(g, fx + 1, fy, fz, fy > 7 ? P.emberRed : P.emberOrange, 'emissive_rune');
    }
  }

  // 3 heavy forged-iron tripod legs anchored directly into stone hearth ring meeting at apex collar!
  const apexY = 66;
  for (let i = 0; i < 3; i += 1) {
    const ang = (i / 3) * Math.PI * 2 + 0.52;
    const lx = Math.round(hX + Math.cos(ang) * 16.5);
    const lz = Math.round(hZ + Math.sin(ang) * 16.5);
    g.box(lx - 2, 3, lz - 2, lx + 2, 6, lz + 2, P.slateCurb, 'stone');
    drawBeam(g, [lx, 4, lz], [hX, apexY, hZ], 1.25, 1.05, P.iron, 'iron');
  }
  drawCap(g, hX, apexY, hZ, 3.0, P.forged, 'forged_metal');
  drawCap(g, hX, apexY + 1, hZ, 2.2, P.iron, 'iron');

  // Thick 6-connected forged chain suspending cast-iron mulled-cider cauldron (dry lidded shell, ZERO static water!)
  drawSolidChain(g, [hX, apexY, hZ], [hX, 37, hZ], P.forged, 'forged_metal');
  // Arched iron bail handle arching across cauldron rim
  drawBeam(g, [hX - 10, 31, hZ], [hX, 37, hZ], 0.9, 0.9, P.iron, 'iron');
  drawBeam(g, [hX + 10, 31, hZ], [hX, 37, hZ], 0.9, 0.9, P.iron, 'iron');
  // Belly-rounded riveted cast-iron cauldron (y = 14..31) with domed brass-handled lid + protruding ladle!
  for (let dy = 0; dy <= 17; dy += 1) {
    const t = dy / 17;
    const r = t < 0.72 ? (5.2 + Math.sin(t / 0.72 * Math.PI) * 5.0) : (t < 0.88 ? 8.2 : 9.4);
    const isBand = dy === 9 || dy === 16;
    drawCap(g, hX, 14 + dy, hZ, r, isBand ? P.brassDark : P.iron, isBand ? 'brass' : 'iron');
  }
  // Domed notched lid seated cleanly on cauldron rim (closed dry shell, zero static fluid!)
  drawCap(g, hX, 32, hZ, 8.6, P.forged, 'forged_metal');
  drawCap(g, hX, 33, hZ, 6.2, P.iron, 'iron');
  drawCap(g, hX, 34, hZ, 2.4, P.brassBright, 'brass');
  // Long-handled brass mulled-cider ladle leaning out beside lid edge (thickened for LOD1 survival!)
  drawBeam(g, [hX + 6, 32, hZ + 4], [hX + 13, 44, hZ + 6], 1.0, 0.95, P.brassBright, 'brass');
  drawCap(g, hX + 13, 45, hZ + 6, 1.1, P.brass, 'brass');

  // Stacked split larch firewood rack behind cauldron hearth (right rear: x = 114..144, z = 24..44)
  g.box(114, 3, 24, 144, 6, 44, P.larchDark, 'timber');
  for (let row = 0; row < 4; row += 1) {
    const ly = 8 + row * 5;
    for (let z = 27; z <= 41; z += 5) {
      drawLogPost(g, 117, z, ly, 24, 2.2, P, true, 'x');
    }
  }
  // Snow dusting crowning stacked firewood pile
  g.box(118, 25, 25, 140, 26, 42, P.snowTop, 'snow');

  // 7. Warm Hooded Brass Alpine Frost-Lantern suspended from front-left gable post!
  drawSolidChain(g, [28, eaveY - 2, bZ1], [28, 72, bZ1], P.iron, 'iron');
  drawFrostLantern(g, 28, 69, bZ1, P);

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
