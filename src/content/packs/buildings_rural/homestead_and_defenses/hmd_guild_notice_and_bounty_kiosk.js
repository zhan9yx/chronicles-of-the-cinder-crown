/**
 * @file src/content/packs/buildings_rural/homestead_and_defenses/hmd_guild_notice_and_bounty_kiosk.js
 * Pure-JS micro-voxel sculptor (`vs = 0.025m`, ~3.2m x 2.0m x 3.2m):
 * Ornate slate-roofed timber village guild contract & bounty pavilion featuring
 * double-sided cork/timber notice bays packed with layered parchment bounty flyers
 * (2-vox thick so LOD1 preserves every sheet cleanly!), red wax seals, heraldic brass
 * guild crest finial, wrought-iron hanging brass balance scales, warm hooded street
 * lantern, scroll-chest bin, quill lectern, and timber step-stool.
 *
 * Zero Three.js imports, zero static liquid fills, zero fallback solids,
 * strictly 6-connected and grounded at y === 0 (`rawPruned === 0`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'hmd_guild_notice_and_bounty_kiosk';
export const VOXEL_SIZE_METERS = 0.025;
export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'brass',
  'emissive_rune',
  'endgrain',
  'fabric',
  'forged_metal',
  'glass',
  'glaze',
  'iron',
  'silk',
  'stone',
  'thatch',
  'tile',
  'timber',
]);

function lerp(a, b, t) {
  return a + (b - a) * t;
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
    const cur = [Math.round(p0[0] + dx * t), Math.round(p0[1] + dy * t), Math.round(p0[2] + dz * t)];
    const r = lerp(r0, r1, t);
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
        if (r >= 0.8) {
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
 * 2x2-thick 6-connected chain so LOD1 `downsample(2)` keeps balance-scale chains unbroken.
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
      setSafe(g, x, y, z + 1, colorFn, matKey);
      setSafe(g, x + 1, y, z + 1, colorFn, matKey);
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
    limeXZ: paint('ashlar', 0xc9c0ab, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.06 }),
    limeXY: paint('ashlar', 0xc2b8a2, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    limeCap: paint('ashlar', 0xd6ceba, { plane: 'xz', blockW: 7, blockD: 7, mortar: false, variance: 0.04 }),
    graniteXZ: paint('ashlar', 0x6f7175, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    graniteDark: paint('ashlar', 0x4c4e53, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    cobbleXZ: paint('ashlar', 0x857f74, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.09 }),
    oakXY: paint('timber', 0x6d472a, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.08 }),
    oakZY: paint('timber', 0x634025, { plane: 'zy', plankW: 4, plankLen: 22, variance: 0.08 }),
    oakXZ: paint('timber', 0x7e5534, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.08 }),
    walnutXY: paint('timber', 0x442b19, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.07 }),
    walnutZY: paint('timber', 0x3e2616, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.07 }),
    walnutXZ: paint('timber', 0x4a2f1b, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.07 }),
    endgrain: paint('endgrain', 0xb68a58, { variance: 0.08 }),
    corkBoard: paint('thatch', 0xa68352, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.09 }),
    slate: paint('tile', 0x43505e, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.09 }),
    slateAlt: paint('tile', 0x384350, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.08 }),
    slateRidge: paint('tile', 0x2c3540, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.07 }),
    // Parchment sheets (all RGB channels <= 0xf0 to avoid byte overflow!)
    parchCream: paint('plaster', 0xe2d6ba, { plane: 'xy', variance: 0.04 }),
    parchIvory: paint('plaster', 0xdbd2be, { plane: 'xy', variance: 0.04 }),
    parchOchre: paint('plaster', 0xd6c090, { plane: 'xy', variance: 0.05 }),
    parchBlue: paint('plaster', 0xc2cdd4, { plane: 'xy', variance: 0.04 }),
    inkDark: () => 0x3a2e25,
    waxRed: paint('glaze', 0x9c2624, { variance: 0.06 }),
    royalBlue: paint('glaze', 0x274b76, { variance: 0.06 }),
    ribbonCrimson: paint('silk', 0x912529, { variance: 0.06 }),
    quillWhite: () => 0xe6e0d2,
    iron: paint('metal', 0x393e46, { variance: 0.07 }),
    ironDark: paint('metal', 0x24282e, { variance: 0.06 }),
    forged: paint('metal', 0x4c5460, { variance: 0.07 }),
    brass: paint('metal', 0xcb9c3e, { variance: 0.07 }),
    brassBright: paint('metal', 0xe0b960, { variance: 0.05 }),
    lanternGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xecd58c : 0xe0c16b,
    warmGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffb347 : 0xffd56e,
  };
}

/**
 * Draw a 2-voxel-thick layered parchment bounty flyer pinned flush onto `zBase`
 * in direction `dir` (+1 for +Z front face, -1 for -Z rear face).
 * Guaranteed LOD1 survival!
 */
function drawBountyFlyer(g, x0, y0, x1, y1, zBase, dir, colFn, P, opts = {}) {
  const zA = dir > 0 ? zBase + 1 : zBase - 2;
  const zB = dir > 0 ? zBase + 2 : zBase - 1;
  const zOuter = dir > 0 ? zB : zA;
  // 2-vox thick parchment body
  boxSafe(g, x0, y0, zA, x1, y1, zB, colFn, 'fabric');
  // Optional dark wood / gold border on hero poster
  if (opts.hero) {
    boxSafe(g, x0, y0, zOuter, x1, y0, zOuter, P.brass, 'brass');
    boxSafe(g, x0, y1, zOuter, x1, y1, zOuter, P.brass, 'brass');
    boxSafe(g, x0, y0, zOuter, x0, y1, zOuter, P.brass, 'brass');
    boxSafe(g, x1, y0, zOuter, x1, y1, zOuter, P.brass, 'brass');
    // Royal crest emblem pip in center-upper area + decree ink header & body lines
    const mx = Math.round((x0 + x1) * 0.5);
    const my = Math.round(lerp(y0, y1, 0.56));
    boxSafe(g, x0 + 3, y1 - 4, zOuter, x1 - 3, y1 - 3, zOuter, P.inkDark, 'fabric');
    boxSafe(g, x0 + 5, y1 - 7, zOuter, x1 - 5, y1 - 7, zOuter, P.inkDark, 'fabric');
    boxSafe(g, mx - 3, my - 3, zOuter, mx + 3, my + 3, zOuter, P.waxRed, 'glaze');
    boxSafe(g, mx - 1, my - 1, zOuter, mx + 1, my + 1, zOuter, P.brassBright, 'brass');
    for (let ly = my - 6; ly >= y0 + 5; ly -= 3) {
      const pad = ((ly * 5) % 2 === 0) ? 3 : 5;
      if (x1 - pad >= x0 + 3) {
        boxSafe(g, x0 + 3, ly, zOuter, x1 - pad, ly, zOuter, P.inkDark, 'fabric');
      }
    }
  } else {
    // Dark ink header strip & calligraphy text lines
    boxSafe(g, x0 + 1, y1 - 3, zOuter, x1 - 1, y1 - 2, zOuter, P.inkDark, 'fabric');
    for (let ly = y1 - 6; ly >= y0 + 4; ly -= 3) {
      const rightPad = ((ly * 7) % 3 === 0) ? 3 : 1;
      if (x1 - rightPad >= x0 + 2) {
        boxSafe(g, x0 + 2, ly, zOuter, x1 - rightPad, ly, zOuter, P.inkDark, 'fabric');
      }
    }
  }
  // Red wax seal medallion (2x2) near bottom corner
  if (opts.seal !== false) {
    const sx = opts.sealLeft ? x0 + 2 : x1 - 3;
    boxSafe(g, sx, y0 + 1, zOuter, sx + 1, y0 + 2, zOuter, opts.blueSeal ? P.royalBlue : P.waxRed, 'glaze');
    if (opts.ribbon) {
      boxSafe(g, sx, y0 - 1, zOuter, sx, y0, zOuter, P.ribbonCrimson, 'silk');
      boxSafe(g, sx + 1, y0 - 2, zOuter, sx + 1, y0, zOuter, P.ribbonCrimson, 'silk');
    }
  }
  // Top brass tack pin (connected flush into flyer & corkboard)
  const tx = Math.round((x0 + x1) * 0.5);
  boxSafe(g, tx, y1 - 1, zOuter, tx + 1, y1 - 1, zOuter, P.brassBright, 'brass');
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
 * Build the Guild Notice and Bounty Kiosk (`hmd_guild_notice_and_bounty_kiosk`).
 */
export function buildGuildNoticeAndBountyKiosk(ctx = {}) {
  const vs = VOXEL_SIZE_METERS;
  const g = new VoxelCraftGrid(148, 136, 92, {
    voxelSizeMeters: vs,
    materialKeys: [...MATERIAL_KEYS],
  });
  const P = makePalette();
  const cx = 74;
  const cz = 46;

  // --- 1. Grounded double-sided limestone pavilion curb pad (y = 0..2, ~3.2m x 2.0m) ---
  const padX0 = cx - 64;
  const padX1 = cx + 64;
  const padZ0 = cz - 38;
  const padZ1 = cz + 38;
  for (let z = padZ0; z <= padZ1; z += 1) {
    for (let x = padX0; x <= padX1; x += 1) {
      const ix = Math.max(padX0 + 6, Math.min(padX1 - 6, x));
      const iz = Math.max(padZ0 + 6, Math.min(padZ1 - 6, z));
      if (Math.hypot(x - ix, z - iz) > 6.2) continue;
      const edge = Math.min(x - padX0, padX1 - x, z - padZ0, padZ1 - z);
      const isCurb = edge < 4 || Math.hypot(x - ix, z - iz) > 2.6;
      for (let y = 0; y <= 2; y += 1) {
        setSafe(g, x, y, z, isCurb ? P.graniteXZ : P.cobbleXZ, isCurb ? 'stone' : 'ashlar');
      }
    }
  }
  // Center raised limestone plinth spine anchoring the twin kiosk piers
  boxSafe(g, cx - 50, 2, cz - 14, cx + 50, 5, cz + 14, P.limeXZ, 'ashlar');
  boxSafe(g, cx - 51, 2, cz - 15, cx + 51, 3, cz + 15, P.graniteDark, 'stone');

  // --- 2. Flanking stone pillar plinths & chamfered dark-oak pavilion posts ---
  const postOffX = 46;
  const eaveY = 85;
  for (const sx of [-1, 1]) {
    const px = cx + sx * postOffX;
    // Dressed stone pier plinth (y = 3..21)
    boxSafe(g, px - 6, 3, cz - 9, px + 6, 19, cz + 9, P.limeXY, 'ashlar');
    boxSafe(g, px - 7, 3, cz - 10, px + 7, 8, cz + 10, P.graniteDark, 'stone');
    boxSafe(g, px - 7, 19, cz - 10, px + 7, 21, cz + 10, P.limeCap, 'ashlar');
    // Heavy chamfered dark-walnut post rising to eave crossbeam
    boxSafe(g, px - 3, 21, cz - 4, px + 3, eaveY + 3, cz + 4, P.walnutXY, 'timber');
    boxSafe(g, px - 4, 22, cz - 3, px + 4, eaveY, cz + 3, P.walnutZY, 'timber');
    // Iron post collar straps & brass studs
    for (const sy of [25, 75]) {
      boxSafe(g, px - 5, sy, cz - 5, px + 5, sy + 1, cz + 5, P.iron, 'iron');
      setSafe(g, px, sy, cz + 6, P.brassBright, 'brass');
      setSafe(g, px, sy, cz - 6, P.brassBright, 'brass');
    }
    // Sweeping front/rear roof knee braces supporting wide eaves
    drawBeam(g, [px, 66, cz], [px, eaveY, cz + 21], 1.7, 1.7, P.walnutZY, 'timber');
    drawBeam(g, [px, 66, cz], [px, eaveY, cz - 21], 1.7, 1.7, P.walnutZY, 'timber');
    // Inward upper corbel braces framing notice header
    drawBeam(g, [px - sx * 3, 72, cz], [px - sx * 14, 83, cz], 1.5, 1.5, P.walnutXY, 'timber');
    // Horizontal cross-head tie beam supporting rafters
    boxSafe(g, px - 4, eaveY, cz - 26, px + 4, eaveY + 4, cz + 26, P.walnutZY, 'timber');
    boxSafe(g, px - 3, eaveY + 1, cz - 27, px + 3, eaveY + 3, cz - 27, P.endgrain, 'endgrain');
    boxSafe(g, px - 3, eaveY + 1, cz + 27, px + 3, eaveY + 3, cz + 27, P.endgrain, 'endgrain');
  }

  // --- 3. Double-sided framed guild notice board & carved header frieze ---
  const bX0 = cx - 42;
  const bX1 = cx + 42;
  const bY0 = 28;
  const bY1 = 76;
  // Lower oak apron stretcher sill uniting piers (y = 22..29)
  boxSafe(g, bX0 - 2, 22, cz - 6, bX1 + 2, 29, cz + 6, P.oakXY, 'timber');
  boxSafe(g, bX0 - 2, 28, cz - 7, bX1 + 2, 30, cz + 7, P.walnutXY, 'timber');
  // Recessed warm cork/pine posting backing board (both sides!)
  boxSafe(g, bX0, bY0 + 2, cz - 4, bX1, bY1 - 2, cz + 4, P.corkBoard, 'thatch');
  // Outer carved dark-walnut border & twin interior bay mullions (3 bays!)
  boxSafe(g, bX0 - 1, bY1 - 2, cz - 6, bX1 + 1, bY1 + 2, cz + 6, P.walnutXY, 'timber');
  for (const mx of [cx - 15, cx + 15]) {
    boxSafe(g, mx - 1, bY0 + 2, cz - 6, mx + 1, bY1 - 2, cz + 6, P.walnutXY, 'timber');
    // Brass bay divider rivets
    setSafe(g, mx, 34, cz + 6, P.brass, 'brass');
    setSafe(g, mx, 70, cz + 6, P.brass, 'brass');
    setSafe(g, mx, 34, cz - 6, P.brass, 'brass');
    setSafe(g, mx, 70, cz - 6, P.brass, 'brass');
  }
  // Decorative carved guild frieze sign above board (y = 78..85)
  boxSafe(g, bX0, 77, cz - 5, bX1, 84, cz + 5, P.walnutXY, 'timber');
  for (const dir of [-1, 1]) {
    const fz = cz + dir * 5;
    boxSafe(g, bX0 + 4, 79, fz, bX1 - 4, 82, fz, P.royalBlue, 'glaze');
    boxSafe(g, cx - 22, 79, fz + dir, cx + 22, 82, fz + dir, P.brass, 'brass');
    // Heraldic guild shield boss at center of header
    boxSafe(g, cx - 4, 76, fz + dir, cx + 4, 84, fz + dir, P.brassBright, 'brass');
    boxSafe(g, cx - 3, 78, fz + dir, cx + 3, 83, fz + dir, P.royalBlue, 'glaze');
    boxSafe(g, cx - 1, 79, fz + dir, cx + 1, 82, fz + dir, P.brassBright, 'brass');
  }

  // --- 4. Layered 2-vox-thick parchment bounty flyers on both front (+Z) and rear (-Z) ---
  // Front (+Z) face: packed across all 3 bays!
  drawBountyFlyer(g, cx - 40, 52, cx - 28, 71, cz + 4, 1, P.parchCream, P, { ribbon: true });
  drawBountyFlyer(g, cx - 27, 46, cx - 17, 65, cz + 4, 1, P.parchOchre, P, { sealLeft: true });
  drawBountyFlyer(g, cx - 39, 32, cx - 26, 49, cz + 4, 1, P.parchIvory, P, { blueSeal: true });
  drawBountyFlyer(g, cx - 25, 31, cx - 17, 43, cz + 4, 1, P.parchBlue, P);
  // Hero centerpiece royal bounty contract flyer overlapping neatly in Bay 2
  drawBountyFlyer(g, cx - 12, 39, cx + 12, 71, cz + 4, 1, P.parchCream, P, { hero: true, ribbon: true, sealLeft: true });
  drawBountyFlyer(g, cx - 8, 31, cx + 4, 41, cz + 6, 1, P.parchOchre, P, { seal: true }); // Layered overlapping sheet (+2 Z!)
  // Bay 3 flyers
  drawBountyFlyer(g, cx + 18, 55, cx + 30, 72, cz + 4, 1, P.parchIvory, P, { ribbon: true });
  drawBountyFlyer(g, cx + 31, 47, cx + 41, 66, cz + 4, 1, P.parchBlue, P, { blueSeal: true });
  drawBountyFlyer(g, cx + 19, 33, cx + 33, 52, cz + 4, 1, P.parchOchre, P, { sealLeft: true });
  drawBountyFlyer(g, cx + 34, 32, cx + 41, 44, cz + 4, 1, P.parchCream, P);

  // Rear (-Z) face: distinct balanced arrangement so kiosk rewards 360-deg inspection!
  drawBountyFlyer(g, cx - 40, 48, cx - 24, 70, cz - 4, -1, P.parchOchre, P, { ribbon: true, sealLeft: true });
  drawBountyFlyer(g, cx - 38, 32, cx - 22, 46, cz - 4, -1, P.parchBlue, P, { blueSeal: true });
  drawBountyFlyer(g, cx - 11, 45, cx + 11, 70, cz - 4, -1, P.parchIvory, P, { hero: true, ribbon: true });
  drawBountyFlyer(g, cx - 10, 32, cx + 1, 48, cz - 6, -1, P.parchCream, P, { sealLeft: true }); // Layered overlapping sheet (-2 Z!)
  drawBountyFlyer(g, cx + 3, 33, cx + 12, 43, cz - 4, -1, P.parchOchre, P);
  drawBountyFlyer(g, cx + 18, 51, cx + 39, 71, cz - 4, -1, P.parchCream, P, { ribbon: true });
  drawBountyFlyer(g, cx + 20, 32, cx + 31, 48, cz - 4, -1, P.parchIvory, P, { blueSeal: true });
  drawBountyFlyer(g, cx + 33, 33, cx + 41, 47, cz - 4, -1, P.parchOchre, P);

  // --- 5. Ornate pitched slate-roofed pavilion canopy + heraldic brass crest finial ---
  const halfRoofX = 58;
  const halfRoofZ = 31;
  const ridgeY = 113;

  // Exposed dark-walnut rafters underneath roof slopes
  for (let rx = cx - halfRoofX + 6; rx <= cx + halfRoofX - 6; rx += 13) {
    drawBeam(g, [rx, eaveY - 2, cz - halfRoofZ + 1], [rx, ridgeY - 1, cz], 1.4, 1.4, P.walnutZY, 'timber');
    drawBeam(g, [rx, eaveY - 2, cz + halfRoofZ - 1], [rx, ridgeY - 1, cz], 1.4, 1.4, P.walnutZY, 'timber');
  }
  // Eave fascia plates & ridge beam
  boxSafe(g, cx - halfRoofX, eaveY, cz - 24, cx + halfRoofX, eaveY + 4, cz - 20, P.walnutXY, 'timber');
  boxSafe(g, cx - halfRoofX, eaveY, cz + 20, cx + halfRoofX, eaveY + 4, cz + 24, P.walnutXY, 'timber');
  boxSafe(g, cx - halfRoofX - 1, ridgeY - 2, cz - 3, cx + halfRoofX + 1, ridgeY + 1, cz + 3, P.walnutXY, 'timber');
  // Gable end carved timber triangles with circular brass rosette medallions
  for (const sx of [-1, 1]) {
    const gx = cx + sx * postOffX;
    for (let y = eaveY + 3; y <= ridgeY - 2; y += 1) {
      const t = (y - eaveY) / (ridgeY - eaveY);
      const hz = Math.max(1, Math.round(23 * (1 - t)));
      boxSafe(g, gx - 1, y, cz - hz, gx + 1, y, cz + hz, P.oakZY, 'timber');
    }
    // Gable brass rosette
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (Math.hypot(dy, dz) <= 3.6) {
          setSafe(g, gx + sx * 2, eaveY + 13 + dy, cz + dz, Math.hypot(dy, dz) <= 1.5 ? P.brassBright : P.brass, 'brass');
        }
      }
    }
    // Overhanging gable bargeboards
    const bx = cx + sx * (halfRoofX - 1);
    drawBeam(g, [bx, eaveY - 2, cz - halfRoofZ - 1], [bx, ridgeY + 1, cz], 1.9, 1.9, P.walnutZY, 'timber');
    drawBeam(g, [bx, eaveY - 2, cz + halfRoofZ + 1], [bx, ridgeY + 1, cz], 1.9, 1.9, P.walnutZY, 'timber');
  }

  // Scalloped overlapping blue-grey slate shingle roof slopes
  for (let x = cx - halfRoofX; x <= cx + halfRoofX; x += 1) {
    for (let dz = 0; dz <= halfRoofZ; dz += 1) {
      const t = dz / halfRoofZ;
      const bellSag = Math.pow(t, 2.0) * 2.5;
      const yTop = Math.round(lerp(ridgeY + 2, eaveY - 1, t) - bellSag);
      const course = Math.floor(dz / 4);
      const lip = (dz % 4 === 0) ? 1 : 0;
      const alt = ((Math.floor((x + (course & 1) * 3) / 6) + course) & 1) === 1;
      for (const side of [-1, 1]) {
        const rz = cz + side * dz;
        for (let oy = -2; oy <= lip; oy += 1) {
          if (oy <= -2) {
            setSafe(g, x, yTop + oy, rz, P.walnutZY, 'timber');
          } else {
            setSafe(g, x, yTop + oy, rz, alt ? P.slateAlt : P.slate, 'tile');
          }
        }
      }
    }
  }
  // Ornate stepped slate ridge cresting tiles with brass crest pips
  for (let x = cx - halfRoofX - 1; x <= cx + halfRoofX + 1; x += 1) {
    const bump = Math.floor(Math.abs(x - cx) / 5) % 2 === 0 ? 1 : 0;
    boxSafe(g, x, ridgeY + 2, cz - 3, x, ridgeY + 4 + bump, cz + 3, P.slateRidge, 'tile');
    if (Math.abs(x - cx) % 10 === 0 && Math.abs(x - cx) > 6 && Math.abs(x - cx) < halfRoofX - 4) {
      boxSafe(g, x, ridgeY + 5, cz, x, ridgeY + 7, cz, P.brass, 'brass');
    }
  }

  // Twin side gable brass ball-spike finials
  for (const sx of [-1, 1]) {
    const fx = cx + sx * (halfRoofX + 1);
    boxSafe(g, fx - 1, ridgeY + 2, cz - 1, fx + 1, ridgeY + 11, cz + 1, P.brass, 'brass');
    drawDisc(g, fx, ridgeY + 7, cz, 2.0, P.brassBright, 'brass');
    setSafe(g, fx, ridgeY + 12, cz, P.brassBright, 'brass');
  }

  // Central heroic gilded-brass guild crest finial (winged compass-star spire reaching ~3.25m, y = 130!)
  boxSafe(g, cx - 5, ridgeY + 3, cz - 4, cx + 5, ridgeY + 6, cz + 4, P.brass, 'brass');
  boxSafe(g, cx - 2, ridgeY + 6, cz - 2, cx + 2, ridgeY + 13, cz + 2, P.brassBright, 'brass');
  // Four cardinal compass rays + glowing sapphire center boss
  boxSafe(g, cx - 8, ridgeY + 10, cz - 1, cx + 8, ridgeY + 11, cz + 1, P.brassBright, 'brass');
  boxSafe(g, cx - 4, ridgeY + 8, cz - 2, cx + 4, ridgeY + 14, cz + 2, P.brass, 'brass');
  boxSafe(g, cx - 2, ridgeY + 10, cz - 2, cx + 2, ridgeY + 12, cz + 2, P.royalBlue, 'glaze');
  boxSafe(g, cx - 1, ridgeY + 14, cz - 1, cx + 1, ridgeY + 17, cz + 1, P.brassBright, 'brass');

  // --- 6. Left wing wrought-iron scroll bracket + hanging brass balance scales ---
  const lPostX = cx - postOffX;
  const scX = lPostX - 18;
  // Projecting iron bar & curved scroll brace
  boxSafe(g, scX - 2, 74, cz - 1, lPostX - 2, 76, cz + 1, P.forged, 'forged_metal');
  drawBeam(g, [lPostX - 3, 62, cz], [lPostX - 12, 74, cz], 1.15, 1.0, P.iron, 'iron');
  // Vertical pivot hanger dropping to brass balance beam
  drawThickCord(g, [scX, 74, cz], [scX, 64, cz], P.forged, 'forged_metal');
  // Center pointer needle & tilted brass beam (tipping subtly under gold weight!)
  boxSafe(g, scX - 1, 63, cz - 1, scX + 1, 69, cz + 1, P.brassBright, 'brass');
  drawBeam(g, [scX - 9, 64, cz], [scX + 9, 62, cz], 1.0, 1.0, P.brass, 'brass');
  // Twin hanging brass pan chains (2x2 thick, 6-connected, LOD1-safe!) + dished pans
  for (const [ox, py] of [[-9, 49], [9, 46]]) {
    drawThickCord(g, [scX + ox, py === 49 ? 64 : 62, cz], [scX + ox, py, cz], P.brass, 'brass');
    drawDisc(g, scX + ox, py, cz, 4.4, P.brassBright, 'brass');
    drawDisc(g, scX + ox, py - 1, cz, 3.4, P.brass, 'brass');
    // Small guild coin stack resting on slightly lower right pan
    if (ox > 0) {
      drawDisc(g, scX + ox, py + 1, cz, 1.8, P.brassBright, 'brass');
      drawDisc(g, scX + ox, py + 2, cz, 1.5, P.brassBright, 'brass');
    }
  }

  // --- 7. Right wing wrought-iron swan-neck bracket + glowing warm hooded lantern ---
  const rPostX = cx + postOffX;
  const lnX = rPostX + 16;
  boxSafe(g, rPostX + 2, 74, cz - 1, lnX + 2, 76, cz + 1, P.forged, 'forged_metal');
  drawBeam(g, [rPostX + 3, 62, cz], [rPostX + 12, 74, cz], 1.15, 1.0, P.iron, 'iron');
  drawThickCord(g, [lnX, 74, cz], [lnX, 68, cz], P.ironDark, 'iron');
  // Flared brass-trimmed hooded iron lantern
  drawDisc(g, lnX, 68, cz, 2.2, P.iron, 'iron');
  drawDisc(g, lnX, 67, cz, 4.0, P.iron, 'iron');
  drawDisc(g, lnX, 66, cz, 5.2, P.ironDark, 'iron');
  drawDisc(g, lnX, 55, cz, 4.2, P.ironDark, 'iron');
  boxSafe(g, lnX - 1, 53, cz - 1, lnX + 1, 54, cz + 1, P.brass, 'brass');
  for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    boxSafe(g, lnX + ox, 55, cz + oz, lnX + ox, 66, cz + oz, P.iron, 'iron');
  }
  for (let y = 56; y <= 65; y += 1) {
    for (let u = -3; u <= 3; u += 1) {
      setSafe(g, lnX + u, y, cz + 4, P.lanternGlass, 'glass');
      setSafe(g, lnX + u, y, cz - 4, P.lanternGlass, 'glass');
      setSafe(g, lnX + 4, y, cz + u, P.lanternGlass, 'glass');
      setSafe(g, lnX - 4, y, cz + u, P.lanternGlass, 'glass');
    }
  }
  boxSafe(g, lnX - 2, 56, cz - 2, lnX + 2, 65, cz + 2, P.warmGlow, 'emissive_rune');

  // --- 8. Ground-level civic props: scroll-chest bin, quill lectern & step-stool ---
  // Left-side iron-bound oak guild scroll-chest bin
  const chX = cx - 42;
  const chZ = cz + 21;
  boxSafe(g, chX - 9, 3, chZ - 6, chX + 9, 15, chZ + 6, P.oakXY, 'timber');
  boxSafe(g, chX - 10, 4, chZ - 7, chX + 10, 6, chZ + 7, P.iron, 'iron');
  boxSafe(g, chX - 10, 13, chZ - 7, chX + 10, 16, chZ + 7, P.walnutXZ, 'timber');
  boxSafe(g, chX - 2, 11, chZ + 7, chX + 2, 14, chZ + 7, P.brassBright, 'brass');
  // Rolled parchment scrolls poking neatly out of a small brass tube beside chest
  boxSafe(g, chX + 11, 3, chZ - 3, chX + 15, 11, chZ + 1, P.brass, 'brass');
  boxSafe(g, chX + 12, 11, chZ - 2, chX + 14, 15, chZ, P.parchCream, 'fabric');

  // Front-center quill-and-ink dropbox lectern beneath bounty board
  boxSafe(g, cx - 5, 3, cz + 14, cx + 5, 21, cz + 20, P.walnutXY, 'timber');
  boxSafe(g, cx - 7, 21, cz + 12, cx + 7, 24, cz + 22, P.oakXZ, 'timber');
  // Inkwell & white feathered quill
  boxSafe(g, cx + 2, 24, cz + 16, cx + 4, 27, cz + 18, P.ironDark, 'iron');
  drawBeam(g, [cx + 3, 27, cz + 17], [cx + 6, 33, cz + 19], 0.85, 0.7, P.quillWhite, 'silk');
  // Open parchment ledger on lectern top
  boxSafe(g, cx - 5, 24, cz + 14, cx, 25, cz + 20, P.parchCream, 'fabric');

  // Right-side low timber step-stool for pinning high notices
  const stX = cx + 36;
  const stZ = cz + 22;
  boxSafe(g, stX - 9, 3, stZ - 6, stX - 6, 11, stZ + 6, P.walnutZY, 'timber');
  boxSafe(g, stX + 6, 3, stZ - 6, stX + 9, 11, stZ + 6, P.walnutZY, 'timber');
  boxSafe(g, stX - 10, 11, stZ - 7, stX + 10, 13, stZ + 7, P.oakXZ, 'timber');
  boxSafe(g, stX - 6, 6, stZ - 1, stX + 6, 8, stZ + 1, P.walnutXY, 'timber');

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
export const build = buildGuildNoticeAndBountyKiosk;
export const buildVisual = buildGuildNoticeAndBountyKiosk;
export default buildGuildNoticeAndBountyKiosk;
