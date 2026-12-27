/**
 * @file src/content/packs/maritime/coastal_docks_and_pirate_cove/reg_mar_harbor_crane_wharf_head.js
 * Stone-cribbed wharf head and timber slewing cargo crane (~6.6m x 5.8m x 7.4m tall)
 * at 0.05m micro-voxel pitch. Features cribwork masonry foundation, dressed ashlar coping,
 * fender pilings with barnacle/kelp collars, timber A-frame slewing boom, spoked hand-winch drum,
 * hanging rope tackle and cargo net sling, stacked salted-fish crates, and brass harbor bell bracket.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic materials.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, strand, lathe } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_mar_harbor_crane_wharf_head';
export const VOXEL_SIZE = 0.05;

const DIM_X = 148;
const DIM_Y = 160;
const DIM_Z = 132;

// Exactly 12 canonical keys from semantic_material_table.json (zero matte_voxel)
const MATS = [
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'thatch',
  'fabric',
  'foliage',
  'sand',
  'emissive_rune',
];

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawCapsule(g, x0, y0, z0, x1, y1, z1, r0, r1, colorFn, matKey) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 1.9));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.5);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.15) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            if (g.inBounds(px, py, pz)) {
              g.set(px, py, pz, colorFn(px, py, pz, t), matKey);
            }
          }
        }
      }
    }
  }
}

function drawCrate(g, x0, y0, z0, wx, hy, dz, opts) {
  const { pCrate, pTrim, pIron, openSalt = false, stencilHex = null } = opts;
  const x1 = x0 + wx - 1;
  const y1 = y0 + hy - 1;
  const z1 = z0 + dz - 1;
  g.box(x0, y0, z0, x1, y1, z1, pCrate, 'timber');
  if (openSalt) {
    g.clearBox(x0 + 2, y0 + 4, z0 + 2, x1 - 2, y1, z1 - 2);
    // Coarse sea-salt bed & pale salted-fish silhouettes packed cleanly
    g.box(x0 + 2, y0 + 4, z0 + 2, x1 - 2, y1 - 3, z1 - 2, 0xd8d5ca, 'sand');
    for (let z = z0 + 3; z <= z1 - 3; z += 3) {
      for (let x = x0 + 3; x <= x1 - 3; x += 2) {
        const fishCol = hash2(x, z, 709) > 0.5 ? 0x9aa9b2 : 0x7e8f9a;
        g.box(x, y1 - 2, z, Math.min(x1 - 3, x + 2), y1 - 2, Math.min(z1 - 3, z + 1), fishCol, 'sand');
      }
    }
  }
  // Raised corner framing strips & top/bottom rim slats
  g.box(x0, y0, z0, x0 + 1, y1, z0 + 1, pTrim, 'timber');
  g.box(x1 - 1, y0, z0, x1, y1, z0 + 1, pTrim, 'timber');
  g.box(x0, y0, z1 - 1, x0 + 1, y1, z1, pTrim, 'timber');
  g.box(x1 - 1, y0, z1 - 1, x1, y1, z1, pTrim, 'timber');
  g.box(x0, y0, z0, x1, y0 + 1, z1, pTrim, 'timber');
  if (!openSalt) {
    g.box(x0, y1 - 1, z0, x1, y1, z1, pTrim, 'timber');
  }
  // Diagonal brace across front/rear faces
  strand(g, [[x0 + 1, y0 + 1, z1], [x1 - 1, y1 - 1, z1]], pTrim, 0, 'timber');
  strand(g, [[x0 + 1, y0 + 1, z0], [x1 - 1, y1 - 1, z0]], pTrim, 0, 'timber');
  // Iron corner strap bands
  g.box(x0, y0 + 1, z0, x1, y0 + 1, z0, pIron, 'iron');
  g.box(x0, y0 + 1, z1, x1, y0 + 1, z1, pIron, 'iron');
  g.box(x0, y1 - 1, z0, x1, y1 - 1, z0, pIron, 'iron');
  g.box(x0, y1 - 1, z1, x1, y1 - 1, z1, pIron, 'iron');
  // Salt-fish merchant stripe stencil
  if (stencilHex !== null && hy >= 8 && wx >= 10) {
    const my = Math.round((y0 + y1) * 0.5);
    g.box(x0 + 3, my, z1, x1 - 3, my + 1, z1, stencilHex, 'fabric');
  }
}

function drawBarrel(g, cx, cz, y0, rBase, h, pWood, pIron) {
  for (let y = y0; y <= y0 + h - 1; y += 1) {
    const t = (y - y0) / Math.max(1, h - 1);
    const bulge = Math.sin(t * Math.PI) * 0.95;
    const r = rBase + bulge;
    const isHoop = y === y0 + 2 || y === y0 + h - 3 || y === y0 + Math.floor(h * 0.5);
    const isTop = y === y0 + h - 1;
    for (let oz = -Math.ceil(r + 1); oz <= Math.ceil(r + 1); oz += 1) {
      for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox += 1) {
        const d = Math.hypot(ox, oz);
        if (d <= r + 0.1) {
          const px = Math.round(cx + ox);
          const pz = Math.round(cz + oz);
          if (!g.inBounds(px, y, pz)) continue;
          if (isTop && d >= r - 0.85) {
            g.set(px, y, pz, shadeColorHex(pWood(px, y, pz), 1.08), 'timber');
          } else if (isTop) {
            g.set(px, y - 1, pz, shadeColorHex(pWood(px, y - 1, pz), 0.78), 'timber');
            if (Math.abs(ox) === 1 && oz === 0) g.set(px, y - 1, pz, 0x8b2f24, 'fabric'); // wax bung plug
          } else if (isHoop && d >= r - 0.9) {
            g.set(px, y, pz, pIron(px, y, pz), 'iron');
          } else {
            g.set(px, y, pz, pWood(px, y, pz), 'timber');
          }
        }
      }
    }
  }
}

function drawBollard(g, cx, cz, yBase, pIron, pBrass) {
  g.box(cx - 3, yBase, cz - 3, cx + 3, yBase + 1, cz + 3, pIron, 'iron');
  for (let y = yBase + 2; y <= yBase + 9; y += 1) {
    const t = (y - (yBase + 2)) / 7;
    const r = t < 0.7 ? 2.1 : 2.7;
    g.ellipsoid(cx, y, cz, r, 0.5, r, pIron, 'iron');
  }
  drawCapsule(g, cx - 4, yBase + 7, cz, cx + 4, yBase + 7, cz, 1.1, 1.1, pIron, 'iron');
  g.set(cx, yBase + 10, cz, pBrass(cx, yBase + 10, cz), 'brass');
}

function drawSpokedWheel(g, cx, cy, cz, radius, pWood, pIron, pHandle) {
  const segs = 36;
  for (let s = 0; s < segs; s += 1) {
    const a = (s / segs) * Math.PI * 2;
    const py = Math.round(cy + Math.sin(a) * radius);
    const pz = Math.round(cz + Math.cos(a) * radius);
    g.ellipsoid(cx, py, pz, 1.0, 1.05, 1.05, pIron, 'forged_metal');
  }
  // 8 radiating timber spokes
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    const ey = cy + Math.sin(a) * radius;
    const ez = cz + Math.cos(a) * radius;
    drawCapsule(g, cx, cy, cz, cx, ey, ez, 0.9, 0.85, pWood, 'timber');
  }
  // Iron hub
  g.ellipsoid(cx, cy, cz, 1.8, 2.0, 2.0, pIron, 'forged_metal');
  // Protruding hand crank handle
  const hx = cx + (cx < 45 ? -4 : 4);
  drawCapsule(g, cx, cy + radius - 1, cz, hx, cy + radius - 1, cz, 0.8, 0.8, pHandle, 'timber');
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object') ? idOrCtx : (maybeCtx || {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: MATS,
  });

  // Orthogonal masonry & timber painters
  const pStoneXY = paint('ashlar', 0x5c6166, { plane: 'xy', courseH: 5, blockW: 11, variance: 0.14 });
  const pStoneZY = paint('ashlar', 0x575c61, { plane: 'zy', courseH: 5, blockD: 11, variance: 0.14 });
  const pStoneWet = paint('ashlar', 0x31363a, { plane: 'xy', courseH: 5, blockW: 11, variance: 0.12 });
  const pAshlarTop = paint('ashlar', 0x7b7e80, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.13 });
  const pCoping = paint('ashlar', 0x8f9290, { plane: 'xz', blockW: 12, blockD: 8, variance: 0.10 });
  const pTimber = paint('timber', 0x6f5137, { plane: 'xy', plankW: 4, plankLen: 24, variance: 0.12 });
  const pTimberDark = paint('timber', 0x4b3624, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.11 });
  const pCrate = paint('timber', 0x8e6f4c, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.13 });
  const pEnd = paint('endgrain', 0x987854, { variance: 0.10 });
  const pIron = paint('metal', 0x383c42, { variance: 0.10 });
  const pForged = paint('metal', 0x2a2e33, { variance: 0.11 });
  const pBrass = paint('metal', 0xc99c3c, { variance: 0.10 });
  const pRope = paint('thatch', 0xbba06e, { variance: 0.12 });
  const pBurlap = paint('silk', 0x9e8b69, { variance: 0.11 });
  const pKelp = paint('fur', 0x385831, { variance: 0.13 });

  // 1. Stone-cribbed wharf head (~6.6m x 5.8m -> X: 8..139 = 132 vox, Z: 8..123 = 116 vox, Y: 0..31 = 1.60m)
  const WX0 = 8;
  const WX1 = 139;
  const WZ0 = 8;
  const WZ1 = 123;
  const WHARF_Y = 31;

  // Fill solid core body so interior cutaway stays watertight
  g.box(WX0 + 1, 0, WZ0 + 1, WX1 - 1, WHARF_Y - 1, WZ1 - 1, pStoneXY, 'stone');

  // Dressed masonry perimeter with dark wet tide stain on bottom 12 voxels
  for (let y = 0; y <= WHARF_Y - 3; y += 1) {
    const wetT = y <= 13 ? Math.max(0, Math.min(1, (13 - y) / 10)) : 0;
    for (let x = WX0; x <= WX1; x += 1) {
      const cF = lerpColorHex(pStoneXY(x, y, WZ1), pStoneWet(x, y, WZ1), wetT);
      const cB = lerpColorHex(pStoneXY(x, y, WZ0), pStoneWet(x, y, WZ0), wetT);
      g.set(x, y, WZ1, cF, 'stone');
      g.set(x, y, WZ0, cB, 'stone');
    }
    for (let z = WZ0; z <= WZ1; z += 1) {
      const cL = lerpColorHex(pStoneZY(WX0, y, z), pStoneWet(WX0, y, z), wetT);
      const cR = lerpColorHex(pStoneZY(WX1, y, z), pStoneWet(WX1, y, z), wetT);
      g.set(WX0, y, z, cL, 'stone');
      g.set(WX1, y, z, cR, 'stone');
    }
  }

  // Timber cribwork horizontal caisson beams & vertical ribs embedded into wharf walls
  for (const cy of [6, 15, 24]) {
    g.box(WX0 - 1, cy, WZ1, WX1 + 1, cy + 2, WZ1 + 1, pTimberDark, 'timber');
    g.box(WX0 - 1, cy, WZ0 - 1, WX1 + 1, cy + 2, WZ0, pTimberDark, 'timber');
    g.box(WX0 - 1, cy, WZ0 - 1, WX0, cy + 2, WZ1 + 1, pTimberDark, 'timber');
    g.box(WX1, cy, WZ0 - 1, WX1 + 1, cy + 2, WZ1 + 1, pTimberDark, 'timber');
  }
  // Star-shaped iron tie-rod anchor plates on masonry faces
  for (const tx of [38, 86, 114]) {
    g.box(tx - 1, 20, WZ1 + 1, tx + 1, 22, WZ1 + 1, pIron, 'iron');
    g.set(tx, 23, WZ1 + 1, pIron(tx, 23, WZ1 + 1), 'iron');
    g.set(tx, 19, WZ1 + 1, pIron(tx, 19, WZ1 + 1), 'iron');
  }
  // Corner ashlar quoins
  for (let y = 0; y <= WHARF_Y - 3; y += 5) {
    const longX = (Math.floor(y / 5) % 2) === 0;
    const dx = longX ? 5 : 3;
    const dz = longX ? 3 : 5;
    for (const [cx, sx] of [[WX0, 1], [WX1, -1]]) {
      for (const [cz, sz] of [[WZ0, 1], [WZ1, -1]]) {
        g.box(cx, y, cz, cx + sx * dx, Math.min(WHARF_Y - 3, y + 3), cz + sz * dz, pCoping, 'ashlar');
      }
    }
  }

  // Dressed granite coping rim & running-bond wet flagstone top flush at y = WHARF_Y + 1 (32)
  g.box(WX0, WHARF_Y - 2, WZ0, WX1, WHARF_Y + 1, WZ1, pAshlarTop, 'ashlar');
  g.box(WX0 - 1, WHARF_Y - 2, WZ1 - 4, WX1 + 1, WHARF_Y + 1, WZ1 + 1, pCoping, 'ashlar');
  g.box(WX0 - 1, WHARF_Y - 2, WZ0 - 1, WX1 + 1, WHARF_Y + 1, WZ0 + 4, pCoping, 'ashlar');
  g.box(WX0 - 1, WHARF_Y - 2, WZ0 - 1, WX0 + 4, WHARF_Y + 1, WZ1 + 1, pCoping, 'ashlar');
  g.box(WX1 - 4, WHARF_Y - 2, WZ0 - 1, WX1 + 1, WHARF_Y + 1, WZ1 + 1, pCoping, 'ashlar');

  // Heavy oak fender pilings bolted flush along front quay wall with barnacle/kelp collars
  const fenderXs = [18, 48, 86, 130];
  for (let i = 0; i < fenderXs.length; i += 1) {
    const fx = fenderXs[i];
    const fz = WZ1 + 2;
    g.box(fx - 2, 0, fz - 1, fx + 2, 38, fz + 2, (x, y, z) => (y === 38 ? pEnd(x, y, z) : y < 13 ? pTimberDark(x, y, z) : pTimber(x, y, z)), (i === 0 ? 'timber' : 'timber'));
    g.box(fx - 2, 38, fz - 1, fx + 2, 38, fz + 2, pEnd, 'endgrain');
    // Iron bolt straps securing fenders to coping & wall
    g.box(fx - 3, 29, WZ1, fx + 3, 30, fz + 2, pIron, 'iron');
    g.box(fx - 3, 15, WZ1, fx + 3, 16, fz + 2, pIron, 'iron');
    // Natural toned barnacles & kelp waterline collar (y = 0..11)
    for (let y = 4; y <= 10; y += 1) {
      for (let x = fx - 2; x <= fx + 2; x += 1) {
        if (hash3(x, y, i, 431) > 0.5) g.set(x, y, fz + 2, 0xbab3a4, 'sand');
      }
    }
    for (let k = 0; k < 4; k += 1) {
      const kx = fx - 2 + k;
      for (let y = 1; y <= 11; y += 1) {
        g.set(kx, y, fz + 3, pKelp(kx, y, fz + 3), 'foliage');
        g.set(kx, y, fz + 2, shadeColorHex(pKelp(kx, y, fz + 2), 0.82), 'foliage');
      }
    }
  }

  // Iron quay ladder recessed against front wall
  const ladX0 = 28;
  const ladX1 = 36;
  g.box(ladX0, 4, WZ1 + 1, ladX0, 32, WZ1 + 2, pIron, 'iron');
  g.box(ladX1, 4, WZ1 + 1, ladX1, 32, WZ1 + 2, pIron, 'iron');
  for (let y = 6; y <= 30; y += 4) {
    g.box(ladX0, y, WZ1 + 2, ladX1, y, WZ1 + 2, pIron, 'iron');
  }
  // Grab handles above coping
  g.box(ladX0, 32, WZ1 + 1, ladX0, 35, WZ1 + 1, pIron, 'iron');
  g.box(ladX1, 32, WZ1 + 1, ladX1, 35, WZ1 + 1, pIron, 'iron');

  // Front cast-iron bollards + mooring rope coil
  drawBollard(g, 64, 114, WHARF_Y + 2, pIron, pBrass);
  drawBollard(g, 118, 114, WHARF_Y + 2, pIron, pBrass);
  // Coiled rope beside right bollard
  for (let i = 0; i <= 120; i += 1) {
    const t = i / 120;
    const a = t * 3.0 * Math.PI * 2;
    const r = 2.0 + t * 3.8;
    const rx = 104 + Math.cos(a) * r;
    const rz = 111 + Math.sin(a) * r;
    g.ellipsoid(rx, WHARF_Y + 2.6, rz, 0.85, 0.72, 0.85, pRope, 'thatch');
  }

  // 2. Octagonal granite slewing plinth & iron turntable gear ring
  const CX = 58;
  const CZ = 52;
  const DECK_Y = WHARF_Y + 1; // 32
  for (let y = DECK_Y; y <= DECK_Y + 4; y += 1) {
    const r = y === DECK_Y + 4 ? 19 : 21;
    for (let z = CZ - r; z <= CZ + r; z += 1) {
      for (let x = CX - r; x <= CX + r; x += 1) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        if (Math.max(dx, dz) <= r && dx + dz <= r * 1.42) {
          g.set(x, y, z, y === DECK_Y + 4 ? pCoping(x, y, z) : pAshlarTop(x, y, z), 'ashlar');
        }
      }
    }
  }
  // Iron slewing raceway gear ring (teeth all around perimeter!)
  for (let s = 0; s < 32; s += 1) {
    const a = (s / 32) * Math.PI * 2;
    const rx = Math.round(CX + Math.cos(a) * 14);
    const rz = Math.round(CZ + Math.sin(a) * 14);
    g.box(rx - 1, DECK_Y + 5, rz - 1, rx + 1, DECK_Y + 6, rz + 1, pForged, 'forged_metal');
  }
  // Heavy wooden revolving turntable deck platform + rear granite/iron counterweight ballast box
  g.box(CX - 22, DECK_Y + 6, CZ - 14, CX + 14, DECK_Y + 8, CZ + 14, pTimber, 'timber');
  g.box(CX - 22, DECK_Y + 6, CZ - 14, CX - 22, DECK_Y + 8, CZ + 14, pIron, 'iron');
  g.box(CX + 14, DECK_Y + 6, CZ - 14, CX + 14, DECK_Y + 8, CZ + 14, pIron, 'iron');
  g.box(CX - 24, DECK_Y + 9, CZ - 9, CX - 15, DECK_Y + 17, CZ + 9, pStoneXY, 'stone');
  g.box(CX - 24, DECK_Y + 13, CZ - 9, CX - 15, DECK_Y + 13, CZ + 9, pForged, 'forged_metal');
  g.box(CX - 24, DECK_Y + 17, CZ - 9, CX - 15, DECK_Y + 18, CZ + 9, pTimberDark, 'timber');

  // 3. Timber slewing cargo crane (height reaches y = 148 = 7.40m!)
  const baseTop = DECK_Y + 9; // 41
  // Central king-post mast (slightly tapered octagonal timber beam rising to y = 136)
  for (let y = baseTop; y <= 136; y += 1) {
    const half = y > 110 ? 2.9 : 3.6;
    g.ellipsoid(CX, y, CZ, half, 0.5, half, (x, yy, z) => (yy === 136 ? pEnd(x, yy, z) : pTimber(x, yy, z)), 'timber');
  }
  // Forged iron mast collar bands
  for (const by of [44, 66, 94, 122, 134]) {
    g.ellipsoid(CX, by, CZ, 4.1, 1.1, 4.1, pForged, 'forged_metal');
  }
  // Four splayed A-frame timber knee-braces stabilizing mast to turntable
  const braceOffsets = [[-13, -11], [13, -11], [-13, 11], [13, 11]];
  for (const [ox, oz] of braceOffsets) {
    drawCapsule(g, CX + ox, baseTop, CZ + oz, CX + Math.sign(ox) * 2.5, 76, CZ + Math.sign(oz) * 2.5, 1.85, 1.65, pTimberDark, 'timber');
    g.box(CX + ox - 2, baseTop, CZ + oz - 2, CX + ox + 2, baseTop + 2, CZ + oz + 2, pIron, 'iron');
  }
  // Masthead crown pulley cap & rust-crimson wind pennant
  g.box(CX - 5, 135, CZ - 5, CX + 5, 138, CZ + 5, pForged, 'forged_metal');
  g.box(CX - 1, 139, CZ - 1, CX + 1, 147, CZ + 1, pIron, 'iron');
  g.set(CX, 148, CZ, pBrass(CX, 148, CZ), 'brass');
  // Tattered red harbor wind pennant flying +X from finial
  for (let i = 0; i <= 14; i += 1) {
    const droop = Math.round(Math.sin(i * 0.45) * 1.2 + i * 0.14);
    const halfH = Math.max(0, Math.round(2.5 * (1 - i / 16)));
    for (let dy = -halfH; dy <= halfH; dy += 1) {
      g.set(CX + 1 + i, 145 - droop + dy, CZ, (i === 0 ? 0xc29b45 : 0x99352c), 'fabric');
    }
  }

  // Sweeping twin-spar timber A-frame boom jutting diagonally to (120, 144, 92)
  const tipX = 120;
  const tipY = 144;
  const tipZ = 92;
  // Direction perpendicular in XZ plane for twin spar offset
  const bdx = tipX - CX;
  const bdz = tipZ - CZ;
  const blen = Math.hypot(bdx, bdz);
  const px = -bdz / blen;
  const pz = bdx / blen;

  // Foot hinge iron cheeks on mast side
  g.box(CX + 2, 50, CZ - 3, CX + 9, 57, CZ + 7, pForged, 'forged_metal');

  const sparSpreadFoot = 4.6;
  const sparSpreadTip = 2.0;
  const segsBoom = 10;
  const leftPts = [];
  const rightPts = [];
  for (let i = 0; i <= segsBoom; i += 1) {
    const t = i / segsBoom;
    const bx = CX + 4 + (tipX - (CX + 4)) * t;
    const by = 54 + (tipY - 54) * t;
    const bz = CZ + 2 + (tipZ - (CZ + 2)) * t;
    const sp = sparSpreadFoot + (sparSpreadTip - sparSpreadFoot) * t;
    leftPts.push([bx - px * sp, by, bz - pz * sp]);
    rightPts.push([bx + px * sp, by, bz + pz * sp]);
  }
  for (let i = 0; i < segsBoom; i += 1) {
    drawCapsule(g, ...leftPts[i], ...leftPts[i + 1], 1.75, 1.55, pTimber, 'timber');
    drawCapsule(g, ...rightPts[i], ...rightPts[i + 1], 1.75, 1.55, pTimber, 'timber');
    // Cross-ladder rungs & alternating diagonal A-frame X-bracing
    drawCapsule(g, ...leftPts[i], ...rightPts[i], 0.95, 0.95, pTimberDark, 'timber');
    if (i % 2 === 0) {
      drawCapsule(g, ...leftPts[i], ...rightPts[i + 1], 0.85, 0.85, pTimberDark, 'timber');
    } else {
      drawCapsule(g, ...rightPts[i], ...leftPts[i + 1], 0.85, 0.85, pTimberDark, 'timber');
    }
  }
  drawCapsule(g, ...leftPts[segsBoom], ...rightPts[segsBoom], 1.1, 1.1, pIron, 'forged_metal');

  // Twin upper stay ropes tying masthead crown to boom tip (2-vox thick for LOD1 integrity!)
  drawCapsule(g, CX, 136, CZ - 2, tipX - px * 2, tipY - 1, tipZ - pz * 2, 0.95, 0.95, pRope, 'thatch');
  drawCapsule(g, CX, 136, CZ + 2, tipX + px * 2, tipY - 1, tipZ + pz * 2, 0.95, 0.95, pRope, 'thatch');

  // 4. Spoked hand-winch drum frame mounted directly behind the mast (x = 40..54, z = 40..64)
  const wX = 43;
  const wY = 54;
  // Twin heavy oak winch cheek A-frames
  g.box(wX - 3, baseTop, CZ - 12, wX + 4, wY + 5, CZ - 9, pTimberDark, 'timber');
  g.box(wX - 3, baseTop, CZ + 9, wX + 4, wY + 5, CZ + 12, pTimberDark, 'timber');
  // Iron bearing plates & main drive axle
  g.box(wX - 2, wY - 2, CZ - 13, wX + 2, wY + 2, CZ + 13, pForged, 'forged_metal');
  // Wound hemp-rope horizontal barrel drum (z = CZ - 8..CZ + 8)
  for (let z = CZ - 8; z <= CZ + 8; z += 1) {
    const rDrum = 4.4 + (z % 2 === 0 ? 0.35 : -0.1);
    g.ellipsoid(wX, wY, z, rDrum, rDrum, 0.65, (xx, yy, zz) => shadeColorHex(pRope(xx, yy, zz), z % 2 === 0 ? 1.05 : 0.85), 'thatch');
  }
  // Ratchet gear wheel with teeth connected radially to drum flange
  for (let k = 0; k < 12; k += 1) {
    const a = (k / 12) * Math.PI * 2;
    drawCapsule(
      g,
      wX + Math.cos(a) * 4.5,
      wY + Math.sin(a) * 4.5,
      CZ - 8,
      wX + Math.cos(a) * 6.4,
      wY + Math.sin(a) * 6.4,
      CZ - 8,
      0.85,
      0.85,
      pForged,
      'forged_metal'
    );
  }
  // Twin large 8-spoked wooden & iron handwheels on both sides
  drawSpokedWheel(g, wX, wY, CZ - 14, 10.5, pTimber, pForged, pEnd);
  drawSpokedWheel(g, wX, wY, CZ + 14, 10.5, pTimber, pForged, pEnd);
  // Taut haul rope running from winch drum up to masthead & out along boom to tip sheave
  drawCapsule(g, wX + 3, wY + 4, CZ, CX - 1, 134, CZ, 0.85, 0.85, pRope, 'thatch');
  drawCapsule(g, CX + 2, 133, CZ, tipX, tipY - 3, tipZ, 0.85, 0.85, pRope, 'thatch');

  // 5. Boom tip iron pulley sheave block, hanging double rope tackle & woven cargo net sling
  g.box(tipX - 3, tipY - 7, tipZ - 3, tipX + 3, tipY + 1, tipZ + 3, pForged, 'forged_metal');
  g.ellipsoid(tipX, tipY - 4, tipZ, 2.3, 2.3, 1.4, pBrass, 'brass');
  // Double vertical hoist tackle lines down to lower hook block (y = 92)
  drawCapsule(g, tipX - 1.5, tipY - 6, tipZ, tipX - 1.5, 92, tipZ, 0.85, 0.85, pRope, 'thatch');
  drawCapsule(g, tipX + 1.5, tipY - 6, tipZ, tipX + 1.5, 92, tipZ, 0.85, 0.85, pRope, 'thatch');
  // Lower pulley block & heavy forged iron cargo hook
  g.box(tipX - 3, 86, tipZ - 2, tipX + 3, 93, tipZ + 2, pForged, 'forged_metal');
  g.ellipsoid(tipX, 89, tipZ, 1.9, 1.9, 2.4, pBrass, 'brass');
  drawCapsule(g, tipX, 86, tipZ, tipX, 81, tipZ, 1.1, 1.0, pIron, 'forged_metal');
  strand(g, [[tipX, 81, tipZ], [tipX + 2, 79, tipZ], [tipX, 77, tipZ], [tipX - 2, 79, tipZ]], pIron, 0.85, 'forged_metal');

  // Suspended wooden salted-fish crate + burlap sack cradled inside woven cargo net sling!
  const slingY = 60;
  drawCrate(g, tipX - 8, slingY, tipZ - 7, 16, 12, 14, { pCrate, pTrim: pTimberDark, pIron, stencilHex: 0x3b6378 });
  // Burlap cargo sack tucked atop suspended crate
  g.ellipsoid(tipX + 2, slingY + 13, tipZ, 5.2, 3.2, 4.4, pBurlap, 'fabric');
  // 4 thick sling suspension ropes converging to the hook at (tipX, 80, tipZ)
  const netCorners = [
    [tipX - 9, slingY, tipZ - 8],
    [tipX + 8, slingY, tipZ - 8],
    [tipX - 9, slingY, tipZ + 7],
    [tipX + 8, slingY, tipZ + 7],
  ];
  for (const nc of netCorners) {
    drawCapsule(g, nc[0], nc[1], nc[2], tipX, 79, tipZ, 0.82, 0.82, pRope, 'thatch');
  }
  // Woven cargo net basket wrapping bottom & sides of suspended crate
  for (let i = -8; i <= 8; i += 4) {
    strand(g, [[tipX + i, slingY + 12, tipZ - 8], [tipX + i, slingY - 1, tipZ - 8], [tipX + i, slingY - 1, tipZ + 7], [tipX + i, slingY + 12, tipZ + 7]], pRope, 0.65, 'thatch');
  }
  strand(g, [[tipX - 9, slingY + 5, tipZ - 8], [tipX + 8, slingY + 5, tipZ - 8], [tipX + 8, slingY + 5, tipZ + 7], [tipX - 9, slingY + 5, tipZ + 7], [tipX - 9, slingY + 5, tipZ - 8]], pRope, 0.65, 'thatch');

  // 6. Stacked salted-fish crates & brine barrels on wharf front-left deck (seated on y=32 coping/paving!)
  const dY = WHARF_Y + 2;
  drawCrate(g, 18, dY, 76, 17, 13, 15, { pCrate, pTrim: pTimberDark, pIron, stencilHex: 0x3b6378 });
  drawCrate(g, 36, dY, 80, 16, 12, 14, { pCrate, pTrim: pTimberDark, pIron, openSalt: true });
  drawCrate(g, 20, dY + 13, 78, 14, 11, 13, { pCrate, pTrim: pTimberDark, pIron, stencilHex: 0x8f4135 });
  drawCrate(g, 19, dY, 93, 14, 11, 13, { pCrate, pTrim: pTimberDark, pIron, openSalt: true });
  // Coopered oak brine barrels
  drawBarrel(g, 52, 96, dY, 4.4, 13, pTimber, pIron);
  drawBarrel(g, 62, 92, dY, 4.2, 12, pTimber, pIron);
  // Burlap salt sack leaning beside barrels
  g.ellipsoid(46, dY + 4, 102, 4.5, 4.5, 3.8, pBurlap, 'fabric');
  g.box(45, dY + 8, 101, 47, dY + 9, 103, pRope, 'thatch');

  // 7. Harbor bell bracket post & flared brass bell + warm signal lantern (rear-right clear of boom!)
  const bellX = 125;
  const bellZ = 20;
  g.box(bellX - 3, dY, bellZ - 3, bellX + 3, dY + 1, bellZ + 3, pIron, 'iron');
  g.box(bellX - 2, dY, bellZ - 2, bellX + 2, 82, bellZ + 2, pTimberDark, 'timber');
  g.box(bellX - 3, 81, bellZ - 3, bellX + 3, 83, bellZ + 3, pTimber, 'timber');
  // Curved wrought-iron bell bracket extending +Z toward wharf center
  strand(g, [[bellX, 78, bellZ + 2], [bellX, 78, bellZ + 12], [bellX, 74, bellZ + 12]], pIron, 0.9, 'forged_metal');
  strand(g, [[bellX, 66, bellZ + 2], [bellX, 71, bellZ + 7], [bellX, 77, bellZ + 10]], pIron, 0.72, 'forged_metal');
  // Flared cast-brass harbor bell using lathe
  const bZ = bellZ + 12;
  lathe(g, bellX, bZ, [
    [59, 4.6],
    [60, 4.0],
    [63, 3.2],
    [67, 2.7],
    [70, 2.2],
    [72, 1.4],
    [74, 1.0],
  ], pBrass, 'brass');
  // Bell rim hollow shading + hanging dark iron clapper
  g.ellipsoid(bellX, 58, bZ, 1.2, 1.4, 1.2, pForged, 'forged_metal');
  // Braided bell-pull rope connected cleanly down to timber cleat
  strand(g, [[bellX, 58, bZ], [bellX, 52, bZ - 2], [bellX, 46, bellZ + 3]], pRope, 0.68, 'thatch');
  g.box(bellX - 1, 45, bellZ + 2, bellX + 1, 47, bellZ + 4, pTimber, 'timber');

  // Small brass harbor post lantern on opposite rear side of crane deck
  g.box(bellX - 1, 83, bellZ - 1, bellX + 1, 85, bellZ + 1, pIron, 'iron');
  g.box(bellX - 2, 85, bellZ - 2, bellX + 2, 89, bellZ + 2, 0xffd166, 'emissive_rune');
  g.box(bellX - 3, 89, bellZ - 3, bellX + 3, 91, bellZ + 3, pBrass, 'brass');
  g.set(bellX, 92, bellZ, pBrass(bellX, 92, bellZ), 'brass');

  const prunedInfo = g.pruneFloatingVoxels({ policy: 'ground' });
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.95,
    heightGroundShade: 0.12,
  });
  handle.stats = Object.freeze({
    ...handle.stats,
    prunedFloatingVoxels: prunedInfo.pruned,
  });
  return handle;
}

export const buildVisual = build;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'operate_crane_winch',
    role: 'operate',
    portId: 'winch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 1.65, z: -0.6 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 1.65, z: -0.6 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 1.65, z: -0.6 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'ring_harbor_bell',
    role: 'interact',
    portId: 'bell',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 1.65, z: -1.6 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 1.65, z: -1.9 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 1.65, z: -1.4 }), yaw: -Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'winch', kind: 'control', socket: 'operate_crane_winch', at: Object.freeze([-1.1, 1.65, -0.6]) }),
    Object.freeze({ id: 'bell', kind: 'clue', socket: 'ring_harbor_bell', at: Object.freeze([1.9, 1.65, -1.9]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const entry = Object.freeze({
  id: entryId,
  name: '石砌驳岸码头与回转木吊机',
  nameEn: 'Harbor Crane Wharf Head',
  category: 'complex',
  voxelSizeMeters: VOXEL_SIZE,
  buildVisual: build,
  build,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
});

export const entries = Object.freeze([entry]);
export default build;
