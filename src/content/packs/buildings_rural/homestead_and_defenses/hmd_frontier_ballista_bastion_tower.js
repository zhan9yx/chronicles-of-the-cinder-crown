/**
 * @file src/content/packs/buildings_rural/homestead_and_defenses/hmd_frontier_ballista_bastion_tower.js
 * Pure-JS micro-voxel sculptor (`vs = 0.03125m`, ~4.2m x 4.2m x 5.2m):
 * Fortified stone-and-timber village perimeter raid-defense turret platform with
 * battered ashlar base, recessed arched guard door, cantilevered corbelled deck,
 * crenellated stone-and-sandbag parapet, external wooden access ladder, bolt rack,
 * iron watch brazier, lantern mast, and a mounted forged-iron & oak heavy repeating
 * siege ballista on a geared brass-trimmed swivel plinth.
 *
 * Zero Three.js imports, zero static liquid fills, zero fallback solids,
 * strictly 6-connected and grounded at y === 0 (`rawPruned === 0`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'hmd_frontier_ballista_bastion_tower';
export const VOXEL_SIZE_METERS = 0.03125;
export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'brass',
  'emissive_rune',
  'endgrain',
  'fabric',
  'foliage',
  'forged_metal',
  'glass',
  'iron',
  'silk',
  'soil',
  'stone',
  'thatch',
  'timber',
]);

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalColor(colorOrFn, ix, iy, iz), matKey);
  }
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

function drawDisc(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

function drawBeam(g, p0, p1, r0, r1, colorFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 1.8));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
        if (r >= 0.85) {
          setSafe(g, px + 1, py, pz, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
          setSafe(g, px, py, pz + 1, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
        }
      }
    }
    const ir = Math.ceil(r + 0.3);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.14) {
            setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
          }
        }
      }
    }
    prev = cur;
  }
}

/**
 * 2x2-thick 6-connected cord/bowstring so LOD1 `downsample(2)` keeps it unbroken.
 */
function drawThickCord(g, p0, p1, colorFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 2));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cur = [Math.round(p0[0] + dx * t), Math.round(p0[1] + dy * t), Math.round(p0[2] + dz * t)];
    const stamp2 = (x, y, z) => {
      setSafe(g, x, y, z, colorFn, matKey);
      setSafe(g, x + 1, y, z, colorFn, matKey);
      setSafe(g, x, y + 1, z, colorFn, matKey);
      setSafe(g, x + 1, y + 1, z, colorFn, matKey);
      setSafe(g, x, y, z + 1, colorFn, matKey);
    };
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        stamp2(px, py, pz);
      }
    }
    stamp2(cur[0], cur[1], cur[2]);
    prev = cur;
  }
}

function makePalette() {
  return {
    stoneXY: paint('ashlar', 0x7c7b76, { plane: 'xy', courseH: 6, blockW: 11, variance: 0.09 }),
    stoneZY: paint('ashlar', 0x74736f, { plane: 'zy', courseH: 6, blockD: 11, variance: 0.09 }),
    stoneDark: paint('ashlar', 0x525254, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 }),
    stoneXZ: paint('ashlar', 0x82807a, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 }),
    quoinXY: paint('ashlar', 0x9b9588, { plane: 'xy', courseH: 5, blockW: 9, mortar: false, variance: 0.06 }),
    quoinZY: paint('ashlar', 0x928c7f, { plane: 'zy', courseH: 5, blockD: 9, mortar: false, variance: 0.06 }),
    ashlarCap: paint('ashlar', 0xa69f90, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.05 }),
    oakXY: paint('timber', 0x724b2c, { plane: 'xy', plankW: 4, plankLen: 24, variance: 0.09 }),
    oakZY: paint('timber', 0x674327, { plane: 'zy', plankW: 4, plankLen: 24, variance: 0.09 }),
    oakXZ: paint('timber', 0x835a36, { plane: 'xz', plankW: 4, plankLen: 24, variance: 0.08 }),
    oakDarkXY: paint('timber', 0x442c1a, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakDarkZY: paint('timber', 0x3e2817, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.08 }),
    endgrain: paint('endgrain', 0xb68a58, { variance: 0.08 }),
    iron: paint('metal', 0x3b4048, { variance: 0.07 }),
    ironDark: paint('metal', 0x24282e, { variance: 0.06 }),
    forged: paint('metal', 0x525a66, { variance: 0.08 }),
    steelBright: paint('metal', 0x8f99a8, { variance: 0.06 }),
    brass: paint('metal', 0xc99a3e, { variance: 0.07 }),
    brassBright: paint('metal', 0xdcb55c, { variance: 0.05 }),
    sandbag: paint('thatch', 0xb89f72, { plane: 'xz', courseH: 3, blockW: 7, variance: 0.09 }),
    sandbagShade: paint('thatch', 0x947d54, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.08 }),
    rope: paint('thatch', 0xad8f58, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    bannerRed: paint('silk', 0x8c2428, { variance: 0.07 }),
    bannerTrim: paint('silk', 0xd8b252, { variance: 0.05 }),
    fletchRed: paint('silk', 0xa62c2c, { variance: 0.06 }),
    soil: paint('plaster', 0x4c3c2e, { plane: 'xz', variance: 0.09 }),
    moss: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x3d6630 : 0x4f7d3d,
    emberGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff7a28 : 0xffbe4a,
    lanternGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xecd48a : 0xdfb965,
  };
}

function drawSandbag(g, cx, y0, cz, len, wid, h, alongX, P) {
  const rx = alongX ? len * 0.5 : wid * 0.5;
  const rz = alongX ? wid * 0.5 : len * 0.5;
  const ry = h * 0.5;
  const yc = y0 + ry;
  for (let y = Math.floor(y0); y <= Math.ceil(y0 + h); y += 1) {
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / Math.max(1, rx);
        const ny = (y - yc) / Math.max(1, ry);
        const nz = (z - cz) / Math.max(1, rz);
        const sq = nx * nx * (alongX ? 0.85 : 1.15) + ny * ny * 1.1 + nz * nz * (alongX ? 1.15 : 0.85);
        if (sq <= 1.04) {
          const seam = Math.abs(alongX ? nx : nz) > 0.86;
          setSafe(g, x, y, z, seam ? P.sandbagShade : P.sandbag, 'thatch');
        }
      }
    }
  }
}

function drawBolt(g, p0, p1, P) {
  drawBeam(g, p0, p1, 0.85, 0.85, P.oakXY, 'timber');
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const uz = dz / len;
  // Steel broadhead tip
  const t1 = [p1[0] + ux * 5, p1[1] + uy * 5, p1[2] + uz * 5];
  drawBeam(g, p1, t1, 1.8, 0.65, P.steelBright, 'forged_metal');
  // Crimson fletching fins bonded squarely onto oak shaft (both inner + outer step)
  const f0 = [p0[0] + ux * 2, p0[1] + uy * 2, p0[2] + uz * 2];
  const f1 = [p0[0] + ux * 9, p0[1] + uy * 9, p0[2] + uz * 9];
  for (let i = 0; i <= 7; i += 1) {
    const t = i / 7;
    const fx = Math.round(lerp(f0[0], f1[0], t));
    const fy = Math.round(lerp(f0[1], f1[1], t));
    const fz = Math.round(lerp(f0[2], f1[2], t));
    for (const d of [-2, -1, 1, 2]) {
      setSafe(g, fx, fy + d, fz, P.fletchRed, 'fabric');
      setSafe(g, fx + d, fy, fz, P.fletchRed, 'fabric');
    }
  }
}

function countOccupied(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

/**
 * Build the Frontier Ballista Bastion Tower (`hmd_frontier_ballista_bastion_tower`).
 */
export function buildFrontierBallistaBastionTower(ctx = {}) {
  const vs = VOXEL_SIZE_METERS;
  const g = new VoxelCraftGrid(144, 176, 144, {
    voxelSizeMeters: vs,
    materialKeys: [...MATERIAL_KEYS],
  });
  const P = makePalette();
  const cx = 72;
  const cz = 72;

  // --- 1. Grounded chamfered stone foundation apron (y = 0..2, ~4.1m x 4.1m) ---
  for (let z = 6; z <= 137; z += 1) {
    for (let x = 6; x <= 137; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      if (dx <= 65 && dz <= 65 && dx + dz <= 114) {
        const isEdge = dx >= 61 || dz >= 61 || dx + dz >= 110;
        for (let y = 0; y <= 2; y += 1) {
          setSafe(g, x, y, z, isEdge ? P.stoneDark : P.stoneXZ, isEdge ? 'stone' : 'ashlar');
        }
      }
    }
  }

  // --- 2. Battered fortified stone tower shaft (y = 2..78) ---
  const deckY = 82;
  for (let y = 2; y <= deckY - 6; y += 1) {
    // Taper inward smoothly from battered plinth (half = 52) to upper wall (half = 44)
    const t = clamp01(y / 28);
    const half = Math.round(lerp(52, 44, t));
    const isBand = y === 28 || y === 29 || y === 58 || y === 59;
    const bandPad = isBand ? 2 : 0;
    const H = half + bandPad;

    for (let z = cz - H; z <= cz + H; z += 1) {
      for (let x = cx - H; x <= cx + H; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        // Only outer thick walls (solid core up to y=10 for grounding, hollow masonry thickness 9 above)
        const isShell = y <= 10 || dx >= H - 8 || dz >= H - 8;
        if (!isShell) continue;
        // Chamfered corners
        if (dx + dz > H * 2 - 4) continue;
        const isQuoin = (dx >= H - 7 && dz >= H - 10) || (dz >= H - 7 && dx >= H - 10);
        const courseLong = (Math.floor(y / 6) & 1) === 0;
        const useQuoin = isQuoin && (dx >= H - (courseLong ? 11 : 7) || dz >= H - (courseLong ? 7 : 11));
        if (isBand) {
          setSafe(g, x, y, z, y === 29 || y === 59 ? P.ashlarCap : P.stoneDark, 'ashlar');
        } else if (useQuoin) {
          setSafe(g, x, y, z, dx > dz ? P.quoinZY : P.quoinXY, 'ashlar');
        } else {
          setSafe(g, x, y, z, dx > dz ? P.stoneZY : P.stoneXY, 'stone');
        }
      }
    }
  }
  // Solid interior masonry ceiling slab anchoring the deck cleanly
  boxSafe(g, cx - 44, 72, cz - 44, cx + 44, 76, cz + 44, P.stoneDark, 'stone');

  // Heavy recessed oak guard doorway on front (+Z) face with stone voussoir arch & iron straps
  const doorHalfW = 11;
  const doorTopY = 39;
  g.clearBox(cx - doorHalfW, 3, cz + 41, cx + doorHalfW, doorTopY, cz + 56);
  // Door recess backing plank wall (3-vox deep)
  boxSafe(g, cx - doorHalfW - 1, 3, cz + 40, cx + doorHalfW + 1, doorTopY + 1, cz + 42, P.oakDarkXY, 'timber');
  // Individual plank bevels and heavy iron strap hinges + brass pull ring
  for (let x = cx - doorHalfW; x <= cx + doorHalfW; x += 4) {
    boxSafe(g, x, 3, cz + 43, x, doorTopY - 2, cz + 43, P.oakXY, 'timber');
  }
  for (const hy of [11, 28]) {
    boxSafe(g, cx - doorHalfW, hy, cz + 43, cx + doorHalfW, hy + 2, cz + 44, P.iron, 'iron');
    for (let rx = cx - doorHalfW + 3; rx <= cx + doorHalfW - 3; rx += 5) {
      setSafe(g, rx, hy + 1, cz + 45, P.brass, 'brass');
    }
  }
  boxSafe(g, cx + 4, 19, cz + 44, cx + 6, 22, cz + 45, P.brassBright, 'brass');
  // Threshold step & stone jamb pilasters + arched lintel voussoirs
  boxSafe(g, cx - doorHalfW - 4, 0, cz + 45, cx + doorHalfW + 4, 4, cz + 54, P.ashlarCap, 'ashlar');
  boxSafe(g, cx - doorHalfW - 4, 4, cz + 43, cx - doorHalfW - 1, doorTopY, cz + 48, P.quoinXY, 'ashlar');
  boxSafe(g, cx + doorHalfW + 1, 4, cz + 43, cx + doorHalfW + 4, doorTopY, cz + 48, P.quoinXY, 'ashlar');
  boxSafe(g, cx - doorHalfW - 5, doorTopY, cz + 42, cx + doorHalfW + 5, doorTopY + 5, cz + 49, P.quoinXY, 'ashlar');
  boxSafe(g, cx - 3, doorTopY + 1, cz + 48, cx + 3, doorTopY + 6, cz + 50, P.ashlarCap, 'ashlar');

  // Arrow-slit embrasures on +X, -X sides (and upper front flank slits)
  for (const side of [-1, 1]) {
    const sx = cx + side * 44;
    g.clearBox(sx - 4, 38, cz - 2, sx + 4, 54, cz + 2);
    g.clearBox(sx - 4, 44, cz - 5, sx + 4, 47, cz + 5);
    // Stone chamfered frame around slit
    boxSafe(g, sx - side * 1, 35, cz - 5, sx + side * 2, 37, cz + 5, P.quoinZY, 'ashlar');
    boxSafe(g, sx - side * 1, 55, cz - 5, sx + side * 2, 57, cz + 5, P.quoinZY, 'ashlar');
  }
  // Timber belt course wrapping upper wall beneath corbels
  boxSafe(g, cx - 46, 62, cz - 46, cx + 46, 66, cz + 46, P.oakDarkXY, 'timber');
  boxSafe(g, cx - 47, 63, cz - 47, cx + 47, 65, cz + 47, P.iron, 'iron');

  // Ground moss and dirt tufts along battered base stones
  for (const [mx, mz] of [[-48, 30], [45, 34], [-40, -48], [46, -40]]) {
    drawDisc(g, cx + mx, 3, cz + mz, 5.5, P.soil, 'soil');
    drawDisc(g, cx + mx, 4, cz + mz, 4.0, P.moss, 'foliage');
    drawDisc(g, cx + mx, 5, cz + mz, 2.2, P.moss, 'foliage');
  }

  // --- 3. Cantilevered timber corbelled fighting platform (deckY = 82..86, ~3.8m x 3.8m) ---
  const dHalf = 58;
  // Heavy diagonal timber corbel struts on all 4 walls
  for (const off of [-40, -20, 0, 20, 40]) {
    for (const side of [-1, 1]) {
      drawBeam(g, [cx + off, 64, cz + side * 44], [cx + off, deckY - 1, cz + side * (dHalf - 2)], 2.2, 2.2, P.oakDarkZY, 'timber');
      drawBeam(g, [cx + side * 44, 64, cz + off], [cx + side * (dHalf - 2), deckY - 1, cz + off], 2.2, 2.2, P.oakDarkXY, 'timber');
    }
  }
  // Joist beam grid & planked oak turret deck
  boxSafe(g, cx - dHalf, deckY - 5, cz - dHalf, cx + dHalf, deckY - 1, cz + dHalf, P.oakDarkXY, 'timber');
  for (let x = cx - dHalf; x <= cx + dHalf; x += 6) {
    boxSafe(g, x - 1, deckY - 4, cz - dHalf - 2, x + 1, deckY - 2, cz + dHalf + 2, P.endgrain, 'endgrain');
  }
  boxSafe(g, cx - dHalf - 1, deckY, cz - dHalf - 1, cx + dHalf + 1, deckY + 2, cz + dHalf + 1, P.oakXZ, 'timber');
  // Heavy forged-iron perimeter corner fascia ring
  boxSafe(g, cx - dHalf - 2, deckY - 1, cz - dHalf - 2, cx + dHalf + 2, deckY + 2, cz - dHalf - 1, P.iron, 'iron');
  boxSafe(g, cx - dHalf - 2, deckY - 1, cz + dHalf + 1, cx + dHalf + 2, deckY + 2, cz + dHalf + 2, P.iron, 'iron');
  boxSafe(g, cx - dHalf - 2, deckY - 1, cz - dHalf - 1, cx - dHalf - 1, deckY + 2, cz + dHalf + 1, P.iron, 'iron');
  boxSafe(g, cx + dHalf + 1, deckY - 1, cz - dHalf - 1, cx + dHalf + 2, deckY + 2, cz + dHalf + 1, P.iron, 'iron');

  // --- 4. Crenellated stone-and-timber parapet & sandbag breastworks ---
  const pTop = deckY + 32;
  // Four corner stone-and-oak bastion merlon piers
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * (dHalf - 6);
      const pz = cz + sz * (dHalf - 6);
      boxSafe(g, px - 8, deckY + 3, pz - 8, px + 8, pTop, pz + 8, P.stoneXY, 'stone');
      boxSafe(g, px - 9, pTop - 2, pz - 9, px + 9, pTop + 2, pz + 9, P.ashlarCap, 'ashlar');
      // Corner forged-iron defensive corner straps
      boxSafe(g, px - 9, deckY + 12, pz - 9, px + 9, deckY + 14, pz + 9, P.iron, 'iron');
    }
  }
  // Low parapet timber breastwork walls (leaving wide front firing embrasure & rear ladder hatch!)
  // Front (+Z) waist-high stone/oak parapet + double-stacked sandbags!
  boxSafe(g, cx - 44, deckY + 3, cz + dHalf - 8, cx + 44, deckY + 15, cz + dHalf - 1, P.oakXY, 'timber');
  boxSafe(g, cx - 44, deckY + 15, cz + dHalf - 9, cx + 44, deckY + 17, cz + dHalf, P.oakDarkXY, 'timber');
  // Plump burlap sandbags stacked solidly along front firing crest (overlap 1 vox for 6-connectivity)
  for (const bx of [-34, -18, 18, 34]) {
    drawSandbag(g, cx + bx, deckY + 16, cz + dHalf - 5, 16, 8, 7, true, P);
    drawSandbag(g, cx + bx, deckY + 21, cz + dHalf - 5, 14, 7, 6, true, P);
  }
  // Side (+X and -X) waist-high timber walls + central crenellated merlons
  for (const sx of [-1, 1]) {
    const px = cx + sx * (dHalf - 5);
    boxSafe(g, px - 4, deckY + 3, cz - 44, px + 4, deckY + 17, cz + 44, P.oakZY, 'timber');
    boxSafe(g, px - 5, deckY + 17, cz - 44, px + 5, deckY + 19, cz + 44, P.oakDarkZY, 'timber');
    // Flanking sandbag clusters on side embrasures
    drawSandbag(g, px, deckY + 19, cz + 26, 16, 8, 6, false, P);
    drawSandbag(g, px, deckY + 19, cz - 26, 16, 8, 6, false, P);
    // Central raised timber-and-stone shield merlon
    boxSafe(g, px - 4, deckY + 19, cz - 10, px + 4, pTop - 3, cz + 10, P.stoneZY, 'stone');
    boxSafe(g, px - 5, pTop - 3, cz - 11, px + 5, pTop, cz + 11, P.ashlarCap, 'ashlar');
  }
  // Rear (-Z) parapet split around the ladder landing gap (cx - 14 .. cx + 4 is open!)
  boxSafe(g, cx - 44, deckY + 3, cz - dHalf + 1, cx - 18, deckY + 22, cz - dHalf + 8, P.oakXY, 'timber');
  boxSafe(g, cx + 10, deckY + 3, cz - dHalf + 1, cx + 44, deckY + 22, cz - dHalf + 8, P.oakXY, 'timber');
  boxSafe(g, cx + 10, deckY + 22, cz - dHalf, cx + 44, deckY + 24, cz - dHalf + 9, P.ashlarCap, 'ashlar');
  boxSafe(g, cx - 44, deckY + 22, cz - dHalf, cx - 18, deckY + 24, cz - dHalf + 9, P.ashlarCap, 'ashlar');

  // --- 5. Sturdy external angled oak access ladder on rear (-Z) rising y = 0 -> deckY+3 ---
  const ladX0 = cx - 13;
  const ladX1 = cx + 5;
  const ladZBot = cz - 68;
  const ladZTop = cz - dHalf + 4;
  // Grounded stone footing pads under ladder stringers
  boxSafe(g, ladX0 - 3, 0, ladZBot - 3, ladX1 + 3, 3, ladZBot + 3, P.stoneDark, 'stone');
  // Thick 2.2-vox-radius oak stringer rails bridging firmly from y=2 into parapet top
  drawBeam(g, [ladX0, 2, ladZBot], [ladX0, deckY + 12, ladZTop], 1.8, 1.8, P.oakDarkZY, 'timber');
  drawBeam(g, [ladX1, 2, ladZBot], [ladX1, deckY + 12, ladZTop], 1.8, 1.8, P.oakDarkZY, 'timber');
  // Horizontal brace tying ladder mid-section solidly back into masonry tower shaft
  drawBeam(g, [ladX0, 44, cz - 59], [ladX0, 44, cz - 44], 1.5, 1.5, P.oakDarkXY, 'timber');
  drawBeam(g, [ladX1, 44, cz - 59], [ladX1, 44, cz - 44], 1.5, 1.5, P.oakDarkXY, 'timber');
  // 2x2-thick oak rungs (100% LOD1 intact!)
  const numRungs = 11;
  for (let i = 0; i < numRungs; i += 1) {
    const t = (i + 0.5) / numRungs;
    const ry = Math.round(lerp(6, deckY - 1, t));
    const rz = Math.round(lerp(ladZBot, ladZTop, t));
    boxSafe(g, ladX0, ry - 1, rz - 1, ladX1, ry + 1, rz + 1, P.oakXZ, 'timber');
  }

  // --- 6. Rear corner signal brazier (back-left) & banner/lantern mast (back-right) ---
  // Back-left iron watch brazier tripod on corner merlon (y = pTop+2..pTop+24)
  const brX = cx - dHalf + 6;
  const brZ = cz - dHalf + 6;
  boxSafe(g, brX - 4, pTop + 2, brZ - 4, brX + 4, pTop + 9, brZ + 4, P.ironDark, 'iron');
  drawDisc(g, brX, pTop + 10, brZ, 6.2, P.forged, 'forged_metal');
  drawDisc(g, brX, pTop + 11, brZ, 7.2, P.iron, 'iron');
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    const px = Math.round(brX + Math.cos(ang) * 6.5);
    const pz = Math.round(brZ + Math.sin(ang) * 6.5);
    boxSafe(g, px, pTop + 11, pz, px + (px < brX ? 1 : -1), pTop + 17, pz + (pz < brZ ? 1 : -1), P.iron, 'iron');
  }
  // Upper wrought-iron brazier basket ring uniting all 8 posts (LOD1-solid!)
  for (let a = 0; a < 48; a += 1) {
    const ang = (a / 48) * Math.PI * 2;
    const rx = Math.round(brX + Math.cos(ang) * 6.5);
    const rz = Math.round(brZ + Math.sin(ang) * 6.5);
    setSafe(g, rx, pTop + 16, rz, P.forged, 'forged_metal');
    setSafe(g, rx, pTop + 17, rz, P.iron, 'iron');
  }
  drawDisc(g, brX, pTop + 12, brZ, 5.2, P.emberGlow, 'emissive_rune');
  drawDisc(g, brX, pTop + 13, brZ, 4.8, P.emberGlow, 'emissive_rune');
  drawDisc(g, brX, pTop + 14, brZ, 4.2, P.emberGlow, 'emissive_rune');
  drawDisc(g, brX, pTop + 15, brZ, 3.6, P.emberGlow, 'emissive_rune');
  drawDisc(g, brX, pTop + 16, brZ, 2.8, P.emberGlow, 'emissive_rune');
  drawDisc(g, brX, pTop + 17, brZ, 2.1, P.emberGlow, 'emissive_rune');
  drawDisc(g, brX, pTop + 18, brZ, 1.5, P.emberGlow, 'emissive_rune');

  // Back-right tall guard banner & watch-lantern mast reaching ~5.2m (y = 166)
  const mpX = cx + dHalf - 6;
  const mpZ = cz - dHalf + 6;
  boxSafe(g, mpX - 2, pTop + 2, mpZ - 2, mpX + 2, 162, mpZ + 2, P.oakDarkXY, 'timber');
  boxSafe(g, mpX - 3, pTop + 2, mpZ - 3, mpX + 3, pTop + 6, mpZ + 3, P.iron, 'iron');
  boxSafe(g, mpX - 1, 162, mpZ - 1, mpX + 1, 166, mpZ + 1, P.brassBright, 'brass');
  drawDisc(g, mpX, 163, mpZ, 2.0, P.brass, 'brass');
  // Crossbar & hanging crimson militia pennant (2-vox thick!)
  boxSafe(g, mpX - 2, 151, mpZ - 2, mpX + 2, 153, mpZ + 16, P.iron, 'iron');
  boxSafe(g, mpX - 1, 128, mpZ + 2, mpX, 151, mpZ + 14, P.bannerRed, 'silk');
  // Gold border trim & swallow-tail notch
  boxSafe(g, mpX - 1, 149, mpZ + 2, mpX, 151, mpZ + 14, P.bannerTrim, 'fabric');
  g.clearBox(mpX - 2, 128, mpZ + 6, mpX + 1, 134, mpZ + 10);
  // Side watch lantern arm on mast with open-glazed iron cage
  boxSafe(g, mpX - 14, 140, mpZ - 1, mpX - 2, 142, mpZ + 1, P.iron, 'iron');
  boxSafe(g, mpX - 14, 139, mpZ - 4, mpX - 6, 140, mpZ + 4, P.ironDark, 'iron');
  boxSafe(g, mpX - 13, 132, mpZ - 3, mpX - 7, 133, mpZ + 3, P.ironDark, 'iron');
  for (const [lx, lz] of [[mpX - 13, mpZ - 3], [mpX - 7, mpZ - 3], [mpX - 13, mpZ + 3], [mpX - 7, mpZ + 3]]) {
    boxSafe(g, lx, 133, lz, lx, 139, lz, P.iron, 'iron');
  }
  for (let y = 134; y <= 138; y += 1) {
    for (let u = -2; u <= 2; u += 1) {
      setSafe(g, mpX - 10 + u, y, mpZ + 3, P.lanternGlass, 'glass');
      setSafe(g, mpX - 10 + u, y, mpZ - 3, P.lanternGlass, 'glass');
      setSafe(g, mpX - 13, y, mpZ + u, P.lanternGlass, 'glass');
      setSafe(g, mpX - 7, y, mpZ + u, P.lanternGlass, 'glass');
    }
  }
  boxSafe(g, mpX - 11, 134, mpZ - 1, mpX - 9, 138, mpZ + 1, P.emberGlow, 'emissive_rune');

  // --- 7. Deck bolt rack & ammo crate behind ballista ---
  const rkX = cx - 34;
  const rkZ = cz - 26;
  boxSafe(g, rkX - 12, deckY + 3, rkZ - 8, rkX + 12, deckY + 13, rkZ + 6, P.oakXY, 'timber');
  boxSafe(g, rkX - 13, deckY + 4, rkZ - 9, rkX + 13, deckY + 6, rkZ + 7, P.iron, 'iron');
  boxSafe(g, rkX - 13, deckY + 11, rkZ - 9, rkX + 13, deckY + 13, rkZ + 7, P.iron, 'iron');
  // Standing angled oak siege-bolt rack holding 4 heavy bolts upright
  boxSafe(g, rkX - 10, deckY + 13, rkZ - 7, rkX + 10, deckY + 31, rkZ - 4, P.oakDarkXY, 'timber');
  for (let i = 0; i < 4; i += 1) {
    const bx = rkX - 7 + i * 5;
    drawBolt(g, [bx, deckY + 13, rkZ], [bx, deckY + 39, rkZ - 2], P);
  }

  // Ammo crate beside right rear
  boxSafe(g, cx + 22, deckY + 3, cz - 32, cx + 40, deckY + 16, cz - 14, P.oakZY, 'timber');
  boxSafe(g, cx + 21, deckY + 3, cz - 33, cx + 41, deckY + 5, cz - 13, P.iron, 'iron');
  boxSafe(g, cx + 21, deckY + 14, cz - 33, cx + 41, deckY + 16, cz - 13, P.iron, 'iron');
  boxSafe(g, cx + 29, deckY + 8, cz - 13, cx + 33, deckY + 11, cz - 13, P.brass, 'brass');

  // --- 8. Mounted Forged-Iron & Oak Heavy Repeating Siege Ballista on Swivel Plinth ---
  const bX = cx;
  const bZ = cz + 6;
  // Geared brass-and-iron octagonal swivel turntable plinth (y = deckY+3 .. deckY+11)
  for (let y = deckY + 3; y <= deckY + 10; y += 1) {
    const r = y <= deckY + 5 ? 19 : 16.5;
    drawDisc(g, bX, y, bZ, r, y === deckY + 6 || y === deckY + 10 ? P.iron : P.stoneDark, y === deckY + 6 || y === deckY + 10 ? 'iron' : 'stone');
  }
  // Brass degree gear ring seated squarely around turntable rim
  for (let a = 0; a < 64; a += 1) {
    const ang = (a / 64) * Math.PI * 2;
    for (const gr of [15.5, 16.8]) {
      const gx = Math.round(bX + Math.cos(ang) * gr);
      const gz = Math.round(bZ + Math.sin(ang) * gr);
      setSafe(g, gx, deckY + 10, gz, a % 2 === 0 ? P.brassBright : P.brass, 'brass');
      setSafe(g, gx, deckY + 11, gz, P.iron, 'iron');
    }
  }
  // Heavy iron-shod oak swivel pedestal & forked cradle yoke (y = deckY+11..deckY+32)
  boxSafe(g, bX - 8, deckY + 11, bZ - 8, bX + 8, deckY + 23, bZ + 8, P.oakDarkXY, 'timber');
  boxSafe(g, bX - 9, deckY + 16, bZ - 9, bX + 9, deckY + 18, bZ + 9, P.iron, 'iron');
  // Twin cradle yoke uprights holding stock trunnion pin
  boxSafe(g, bX - 11, deckY + 20, bZ - 4, bX - 6, deckY + 34, bZ + 4, P.forged, 'forged_metal');
  boxSafe(g, bX + 6, deckY + 20, bZ - 4, bX + 11, deckY + 34, bZ + 4, P.forged, 'forged_metal');
  boxSafe(g, bX - 13, deckY + 29, bZ - 2, bX + 13, deckY + 32, bZ + 2, P.brassBright, 'brass');

  // Heavy tilted oak stock / slide rail aimed forward (+Z) and slightly upward (~11 deg!)
  const stockY0 = deckY + 26;
  const stockZ0 = bZ - 28;
  const stockY1 = deckY + 41;
  const stockZ1 = bZ + 46;
  const stockSteps = 76;
  for (let i = 0; i <= stockSteps; i += 1) {
    const t = i / stockSteps;
    const sy = Math.round(lerp(stockY0, stockY1, t));
    const sz = Math.round(lerp(stockZ0, stockZ1, t));
    // Thick twin side rails framing the central bolt trough
    boxSafe(g, bX - 6, sy - 3, sz, bX + 6, sy + 1, sz, P.oakXY, 'timber');
    boxSafe(g, bX - 6, sy + 2, sz, bX - 3, sy + 4, sz, P.oakDarkXY, 'timber');
    boxSafe(g, bX + 3, sy + 2, sz, bX + 6, sy + 4, sz, P.oakDarkXY, 'timber');
    // Forged-iron reinforcement bands along stock
    if (i % 18 === 4) {
      boxSafe(g, bX - 7, sy - 4, sz, bX + 7, sy + 5, sz, P.iron, 'iron');
    }
  }

  // Front torsion housing frame & twin vertical rope-skein drums flanking the nose
  const skeinZ = bZ + 33;
  const skeinY = deckY + 39;
  boxSafe(g, bX - 24, skeinY - 8, skeinZ - 7, bX + 24, skeinY - 5, skeinZ + 7, P.forged, 'forged_metal');
  boxSafe(g, bX - 24, skeinY + 8, skeinZ - 7, bX + 24, skeinY + 11, skeinZ + 7, P.forged, 'forged_metal');
  // Discrete brass rivet heads along front and rear top edges (avoid yellow hazard striping)
  for (let rx = -22; rx <= 22; rx += 8) {
    boxSafe(g, bX + rx, skeinY + 11, skeinZ - 6, bX + rx + 1, skeinY + 12, skeinZ - 5, P.brass, 'brass');
    boxSafe(g, bX + rx, skeinY + 11, skeinZ + 5, bX + rx + 1, skeinY + 12, skeinZ + 6, P.brass, 'brass');
  }
  for (const sx of [-1, 1]) {
    const sCx = bX + sx * 17;
    // Outer iron skein cage posts
    boxSafe(g, sCx + sx * 5, skeinY - 8, skeinZ - 5, sCx + sx * 7, skeinY + 11, skeinZ + 5, P.iron, 'iron');
    // Tightly wound torsion rope skein drum
    for (let y = skeinY - 5; y <= skeinY + 8; y += 1) {
      drawDisc(g, sCx, y, skeinZ, 4.3, (y & 1) === 0 ? P.rope : P.sandbagShade, 'thatch');
    }
    // Massive layered forged-steel & laminate oak bow arm sweeping wide and gently back!
    const armRoot = [sCx, skeinY + 1, skeinZ];
    const armMid = [sCx + sx * 22, skeinY + 2, skeinZ - 7];
    const armTip = [sCx + sx * 38, skeinY + 4, skeinZ - 18];
    drawBeam(g, armRoot, armMid, 3.2, 2.5, P.oakDarkXY, 'timber');
    drawBeam(g, armMid, armTip, 2.5, 1.9, P.forged, 'forged_metal');
    // Steel spring backing laminate bar on front face of bow arm
    drawBeam(g, [sCx, skeinY + 1, skeinZ + 3], [sCx + sx * 22, skeinY + 2, skeinZ - 4], 1.5, 1.3, P.steelBright, 'forged_metal');
    drawBeam(g, [sCx + sx * 22, skeinY + 2, skeinZ - 4], [sCx + sx * 37, skeinY + 4, skeinZ - 15], 1.3, 1.1, P.steelBright, 'forged_metal');
    // Brass bow-tip nock cap
    boxSafe(g, armTip[0] - 2, armTip[1] - 2, armTip[2] - 2, armTip[0] + 2, armTip[1] + 2, armTip[2] + 2, P.brassBright, 'brass');
  }

  // Taut 2x2-thick braided hemp bowstring drawn back to the trigger claw catch!
  const catchZ = bZ - 8;
  const catchY = deckY + 34;
  drawThickCord(g, [bX - 55, skeinY + 4, skeinZ - 18], [bX, catchY, catchZ], P.rope, 'thatch');
  drawThickCord(g, [bX + 55, skeinY + 4, skeinZ - 18], [bX, catchY, catchZ], P.rope, 'thatch');
  // Forged trigger claw block
  boxSafe(g, bX - 4, catchY - 2, catchZ - 3, bX + 4, catchY + 3, catchZ + 3, P.forged, 'forged_metal');

  // Overhead iron-strapped oak repeating bolt hopper magazine holding 3 spare bolts on cross-pins!
  boxSafe(g, bX - 7, deckY + 34, bZ - 16, bX - 5, deckY + 54, bZ + 12, P.oakDarkZY, 'timber');
  boxSafe(g, bX + 5, deckY + 34, bZ - 16, bX + 7, deckY + 54, bZ + 12, P.oakDarkZY, 'timber');
  boxSafe(g, bX - 7, deckY + 53, bZ - 16, bX + 7, deckY + 55, bZ + 12, P.oakDarkXY, 'timber');
  boxSafe(g, bX - 7, deckY + 55, bZ - 16, bX + 7, deckY + 55, bZ - 13, P.forged, 'forged_metal');
  boxSafe(g, bX - 7, deckY + 55, bZ + 9, bX + 7, deckY + 55, bZ + 12, P.forged, 'forged_metal');
  boxSafe(g, bX - 7, deckY + 55, bZ - 4, bX + 7, deckY + 55, bZ, P.forged, 'forged_metal');
  for (const [cxS, czS] of [[-6, -15], [5, -15], [-6, 10], [5, 10]]) {
    boxSafe(g, bX + cxS, deckY + 55, bZ + czS, bX + cxS + 1, deckY + 56, bZ + czS + 1, P.brass, 'brass');
  }
  for (let i = 0; i < 3; i += 1) {
    const by = deckY + 43 + i * 4;
    boxSafe(g, bX - 5, by - 2, bZ - 8, bX + 5, by - 1, bZ - 7, P.iron, 'iron');
    boxSafe(g, bX - 5, by, bZ + 4, bX + 5, by + 1, bZ + 5, P.iron, 'iron');
    drawBolt(g, [bX, by - 1, bZ - 15], [bX, by + 2, bZ + 13], P);
  }

  // Loaded heavy siege bolt seated squarely in the stock trough pointing boldly forward!
  drawBolt(g, [bX, catchY, catchZ + 2], [bX, stockY1 + 5, stockZ1 + 14], P);

  // Rear forged-iron twin crank windlass winch & aiming tiller bar
  boxSafe(g, bX - 11, stockY0 + 1, stockZ0 - 2, bX + 11, stockY0 + 3, stockZ0, P.forged, 'forged_metal');
  for (const sx of [-1, 1]) {
    boxSafe(g, bX + sx * 12, stockY0 - 2, stockZ0 - 2, bX + sx * 14, stockY0 + 8, stockZ0 + 1, P.iron, 'iron');
    boxSafe(g, bX + sx * 14, stockY0 + 6, stockZ0 - 2, bX + sx * 20, stockY0 + 9, stockZ0 + 1, P.endgrain, 'endgrain');
  }
  drawBeam(g, [bX, stockY0 - 1, stockZ0], [bX, stockY0 - 6, stockZ0 - 14], 1.5, 1.3, P.oakDarkXY, 'timber');
  boxSafe(g, bX - 5, stockY0 - 7, stockZ0 - 16, bX + 5, stockY0 - 4, stockZ0 - 13, P.brass, 'brass');

  // Prune & assert connectivity
  const before = countOccupied(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const after = countOccupied(g);
  const rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (before - after))
  );

  const handle = finish(ASSET_ID, g, ctx, {
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: after,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = after;
  }
  return handle;
}

export const id = ASSET_ID;
export const build = buildFrontierBallistaBastionTower;
export const buildVisual = buildFrontierBallistaBastionTower;
export default buildFrontierBallistaBastionTower;
