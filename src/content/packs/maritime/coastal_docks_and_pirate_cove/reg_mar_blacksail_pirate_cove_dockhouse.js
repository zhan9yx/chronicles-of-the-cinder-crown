/**
 * @file src/content/packs/maritime/coastal_docks_and_pirate_cove/reg_mar_blacksail_pirate_cove_dockhouse.js
 * Iconic Black Sail Pirate two-story smuggling dockhouse (~8.4m x 6.4m x 6.8m tall)
 * at 0.0625m architectural micro-voxel pitch. Built on crooked sea-pilings from salvaged
 * ship-hull planking and patched timber: overhanging upper captain's loft with shuttered
 * brass porthole windows, tattered black-sail canvas awning with white skull-anchor stripe,
 * projecting timber loading boom, hanging iron lantern cage, rum barrels, and a mounted
 * sea-monster jawbone trophy over the doorway.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic materials.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_mar_blacksail_pirate_cove_dockhouse';
export const VOXEL_SIZE = 0.0625;

const DIM_X = 148;
const DIM_Y = 122;
const DIM_Z = 116;

// Exactly 12 canonical keys from semantic_material_table.json (zero matte_voxel)
const MATS = [
  'timber',
  'endgrain',
  'tile',
  'stone',
  'ashlar',
  'iron',
  'brass',
  'fabric',
  'thatch',
  'foliage',
  'glass',
  'emissive_rune',
];

function hash2(x, z, seed = 13) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 37) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawCapsule(g, x0, y0, z0, x1, y1, z1, r0, r1, colorFn, matKey) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 2.0));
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

function drawCrookedPiling(g, bx, bz, topX, topZ, yTop, radius, opts) {
  const { pOak, pWet, pKelp, seed } = opts;
  const steps = yTop * 2;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bend = Math.sin(t * Math.PI) * ((seed % 2 === 0 ? 1 : -1) * 0.7);
    const cx = bx + (topX - bx) * t + bend;
    const cz = bz + (topZ - bz) * t;
    const cy = t * yTop;
    const r = radius + (t < 0.12 ? 0.45 : 0);
    const ir = Math.ceil(r + 0.5);
    for (let oz = -ir; oz <= ir; oz += 1) {
      for (let ox = -ir; ox <= ir; ox += 1) {
        if (Math.hypot(ox, oz) <= r + 0.12) {
          const px = Math.round(cx + ox);
          const py = Math.round(cy);
          const pz = Math.round(cz + oz);
          if (!g.inBounds(px, py, pz)) continue;
          const col = py <= 10 ? lerpColorHex(pOak(px, py, pz), pWet(px, py, pz), Math.max(0, 1 - py / 11)) : pOak(px, py, pz);
          g.set(px, py, pz, col, 'timber');
        }
      }
    }
  }
  // Barnacle & kelp waterline crust (y = 1..9) 6-connected onto piling surface
  for (let y = 3; y <= 8; y += 1) {
    for (let s = 0; s < 14; s += 1) {
      const a = (s / 14) * Math.PI * 2 + seed;
      const n = hash3(s, y, seed, 511);
      if (n > 0.62) {
        const px = Math.round(bx + Math.cos(a) * (radius + 0.45));
        const pz = Math.round(bz + Math.sin(a) * (radius + 0.45));
        const ix = Math.round(bx + Math.cos(a) * (radius - 0.25));
        const iz = Math.round(bz + Math.sin(a) * (radius - 0.25));
        g.set(px, y, pz, 0xbab3a3, 'ashlar');
        g.set(ix, y, iz, 0xbab3a3, 'ashlar');
        g.set(px, y, iz, 0xbab3a3, 'ashlar');
      }
    }
  }
  for (let k = 0; k < 4; k += 1) {
    const a = (k / 4) * Math.PI * 2 + seed * 0.4;
    for (let y = 1; y <= 8; y += 1) {
      const kx = Math.round(bx + Math.cos(a) * (radius + 0.5));
      const kz = Math.round(bz + Math.sin(a) * (radius + 0.5));
      const ix = Math.round(bx + Math.cos(a) * (radius - 0.25));
      const iz = Math.round(bz + Math.sin(a) * (radius - 0.25));
      g.set(kx, y, kz, pKelp(bx, y, bz), 'foliage');
      g.set(kx, y, iz, pKelp(bx, y, bz), 'foliage');
      g.set(ix, y, kz, pKelp(bx, y, bz), 'foliage');
    }
  }
}

function drawPorthole(g, cx, cy, zWall, normalZ, rOuter, opts) {
  const { pBrass, pTimber, pIron, shutterTiltL = 1, shutterTiltR = 1 } = opts;
  // Clear circular aperture slightly behind brass ring
  const rGlass = rOuter - 1.7;
  for (let dy = -Math.ceil(rOuter + 1); dy <= Math.ceil(rOuter + 1); dy += 1) {
    for (let dx = -Math.ceil(rOuter + 1); dx <= Math.ceil(rOuter + 1); dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= rOuter + 0.25 && d >= rGlass) {
        // Thick riveted brass bezel projecting proudly from wall
        const isRivet = Math.abs(d - (rOuter - 0.5)) < 0.5 && (Math.abs(Math.sin(Math.atan2(dy, dx) * 4)) < 0.22);
        const bx = cx + dx;
        const by = cy + dy;
        g.set(bx, by, zWall, isRivet ? shadeColorHex(pBrass(bx, by, zWall), 1.25) : pBrass(bx, by, zWall), 'brass');
        g.set(bx, by, zWall + normalZ, isRivet ? shadeColorHex(pBrass(bx, by, zWall), 1.2) : pBrass(bx, by, zWall), 'brass');
      } else if (d < rGlass) {
        // Clear cavity and layer warm amber emissive glow behind glass + cross muntins
        g.clear(cx + dx, cy + dy, zWall + normalZ);
        g.clear(cx + dx, cy + dy, zWall);
        const isMullion = Math.abs(dx) <= 0.4 || Math.abs(dy) <= 0.4;
        if (isMullion) {
          g.set(cx + dx, cy + dy, zWall, pIron(cx + dx, cy + dy, zWall), 'iron');
        } else {
          g.set(cx + dx, cy + dy, zWall - normalZ, 0xffc857, 'emissive_rune');
          g.set(cx + dx, cy + dy, zWall, 0xffe4a0, 'glass');
        }
      }
    }
  }
  // Angled open wooden half-shutters bolted left & right of porthole
  const shH = Math.round(rOuter * 1.8);
  const shW = Math.round(rOuter * 0.9);
  for (let side of [-1, 1]) {
    const tilt = side < 0 ? shutterTiltL : shutterTiltR;
    const ox0 = cx + side * (Math.ceil(rOuter) + 1);
    for (let dy = -Math.floor(shH * 0.5); dy <= Math.floor(shH * 0.5); dy += 1) {
      for (let step = 0; step < shW; step += 1) {
        const sx = ox0 + side * step;
        const sz = zWall + normalZ + (tilt > 0 ? Math.floor(step / 3) : 0);
        const isSlatGap = Math.abs(dy) % 3 === 1;
        g.set(sx, cy + dy, sz, isSlatGap ? shadeColorHex(pTimber(sx, cy + dy, sz), 0.72) : pTimber(sx, cy + dy, sz), 'timber');
      }
    }
    // Iron hinge strap
    g.box(ox0, cy - 2, zWall + normalZ, ox0 + side * 2, cy - 2, zWall + normalZ + 1, pIron, 'iron');
    g.box(ox0, cy + 2, zWall + normalZ, ox0 + side * 2, cy + 2, zWall + normalZ + 1, pIron, 'iron');
  }
}

function drawRumBarrel(g, cx, cz, y0, rBase, h, pWood, pIron, horizontal = false, pBrass = null) {
  if (!horizontal) {
    for (let y = y0; y <= y0 + h - 1; y += 1) {
      const t = (y - y0) / Math.max(1, h - 1);
      const r = rBase + Math.sin(t * Math.PI) * 0.8;
      const isHoop = y === y0 + 1 || y === y0 + h - 2 || y === y0 + Math.floor(h * 0.5);
      for (let oz = -Math.ceil(r + 1); oz <= Math.ceil(r + 1); oz += 1) {
        for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox += 1) {
          const d = Math.hypot(ox, oz);
          if (d <= r + 0.1) {
            if (isHoop && d >= r - 0.85) g.set(cx + ox, y, cz + oz, pIron(cx + ox, y, cz + oz), 'iron');
            else g.set(cx + ox, y, cz + oz, pWood(cx + ox, y, cz + oz), 'timber');
          }
        }
      }
    }
    g.set(cx, y0 + h - 1, cz + 1, 0x992c25, 'fabric'); // red rum wax bung
  } else {
    // Cradled horizontally along X with timber chocks & front brass spigot
    g.box(cx - 4, y0, cz - 4, cx - 3, y0 + 2, cz + 4, pWood, 'timber');
    g.box(cx + 3, y0, cz - 4, cx + 4, y0 + 2, cz + 4, pWood, 'timber');
    const cy = y0 + Math.ceil(rBase + 1);
    for (let x = cx - Math.floor(h * 0.5); x <= cx + Math.floor(h * 0.5); x += 1) {
      const t = (x - (cx - h * 0.5)) / Math.max(1, h);
      const r = rBase + Math.sin(t * Math.PI) * 0.75;
      const isHoop = Math.abs(t - 0.15) < 0.08 || Math.abs(t - 0.85) < 0.08;
      for (let oz = -Math.ceil(r + 1); oz <= Math.ceil(r + 1); oz += 1) {
        for (let oy = -Math.ceil(r + 1); oy <= Math.ceil(r + 1); oy += 1) {
          const d = Math.hypot(oy, oz);
          if (d <= r + 0.1) {
            g.set(x, cy + oy, cz + oz, isHoop && d >= r - 0.85 ? pIron(x, cy + oy, cz + oz) : pWood(x, cy + oy, cz + oz), isHoop && d >= r - 0.85 ? 'iron' : 'timber');
          }
        }
      }
    }
    if (pBrass) {
      g.box(cx + Math.floor(h * 0.5) + 1, cy - 1, cz, cx + Math.floor(h * 0.5) + 3, cy - 1, cz, pBrass, 'brass');
      g.set(cx + Math.floor(h * 0.5) + 3, cy - 2, cz, pBrass(cx, cy, cz), 'brass');
    }
  }
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object') ? idOrCtx : (maybeCtx || {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: MATS,
  });

  // Rich salvaged ship-hull pirate palette (never jet-black 0x000000!)
  const pHullOak = paint('timber', 0x674b34, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.15 });
  const pHullTar = paint('timber', 0x3b3530, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.12 });
  const pHullCrimson = paint('timber', 0x73322c, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.12 });
  const pHullTeal = paint('timber', 0x3b6060, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.12 });
  const pShutter = paint('timber', 0x4b7470, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.10 });
  const pPatchedBrass = paint('metal', 0x8f713b, { variance: 0.14 });
  const pDeck = paint('timber', 0x6d563f, { plane: 'xz', grainAxis: 'x', plankW: 4, plankLen: 24, variance: 0.14 });
  const pBeam = paint('timber', 0x453122, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.12 });
  const pWet = paint('timber', 0x26231d, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.10 });
  const pEnd = paint('endgrain', 0x876a4a, { variance: 0.10 });
  const pSlate = paint('tile', 0x343a42, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.13 });
  const pStone = paint('ashlar', 0x555659, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.13 });
  const pBone = paint('ashlar', 0xded5be, { plane: 'xy', courseH: 6, blockW: 10, mortar: false, variance: 0.08 });
  const pBlackSail = paint('silk', 0x272a32, { plane: 'xz', variance: 0.10 });
  const pWhitePaint = paint('plaster', 0xdcd7c8, { variance: 0.07 });
  const pIron = paint('metal', 0x35393f, { variance: 0.10 });
  const pBrass = paint('metal', 0xc99c3c, { variance: 0.10 });
  const pRope = paint('thatch', 0xb69c6c, { variance: 0.12 });
  const pKelp = paint('fur', 0x34552f, { variance: 0.13 });

  const salvageColor = (x, y, z, side = 'xy') => {
    const row = Math.floor(y / 5);
    const band = hash2(row, Math.floor((side === 'xy' ? x : z) / 24), 701);
    if (band > 0.88) return pHullCrimson(x, y, z);
    if (band > 0.77) return pHullTeal(x, y, z);
    if (band > 0.48) return pHullTar(x, y, z);
    return pHullOak(x, y, z);
  };

  // Footprint ~8.3m x 6.3m x 6.8m -> X: 6..140 (135 vox ~8.4m), Z: 7..108 (102 vox ~6.4m), Y: 0..108 (~6.8m)
  const DECK_Y = 17; // 1.06m above seabed y = 0
  const DK_X0 = 8;
  const DK_X1 = 136;
  const DK_Z0 = 16;
  const DK_Z1 = 100;

  // 1. Crooked sea-pilings grounded firmly at y = 0 + diagonal driftwood cross-bracing
  const pileCoords = [
    [12, 20], [50, 20], [84, 20], [116, 20], [134, 20],
    [12, 54], [50, 54], [84, 54], [118, 54], [134, 54],
    [12, 94], [48, 94], [86, 94], [122, 94], [134, 94],
  ];
  for (let i = 0; i < pileCoords.length; i += 1) {
    const [bx, bz] = pileCoords[i];
    const leanX = bx + ((i % 3) - 1) * 1.4;
    const leanZ = bz + (i % 2 === 0 ? -0.9 : 1.0);
    const isCornerMoor = bz === 94 && (bx === 16 || bx === 122);
    drawCrookedPiling(g, bx, bz, leanX, leanZ, isCornerMoor ? 34 : DECK_Y - 1, isCornerMoor ? 3.5 : 3.2, {
      pOak: pBeam,
      pWet,
      pKelp,
      seed: 100 + i * 13,
    });
    if (isCornerMoor) {
      g.box(Math.round(leanX) - 3, 28, Math.round(leanZ) - 3, Math.round(leanX) + 3, 29, Math.round(leanZ) + 3, pIron, 'iron');
      for (let t = 0; t <= 42; t += 1) {
        const u = t / 42;
        const a = u * 2.5 * Math.PI * 2;
        g.ellipsoid(leanX + Math.cos(a) * 3.7, 22 + u * 4.5, leanZ + Math.sin(a) * 3.7, 0.72, 0.72, 0.72, pRope, 'thatch');
      }
    }
  }
  // Horizontal deck joists & cross-braces beneath deck
  for (const jz of [20, 54, 94]) {
    g.box(DK_X0, DECK_Y - 3, jz - 2, DK_X1, DECK_Y - 1, jz + 2, pBeam, 'timber');
  }
  drawCapsule(g, 16, 6, 94, 48, DECK_Y - 2, 94, 1.3, 1.3, pBeam, 'timber');
  drawCapsule(g, 48, 6, 94, 86, DECK_Y - 2, 94, 1.3, 1.3, pBeam, 'timber');
  drawCapsule(g, 122, 6, 94, 86, DECK_Y - 2, 94, 1.3, 1.3, pBeam, 'timber');
  drawCapsule(g, 16, 6, 54, 16, DECK_Y - 2, 94, 1.3, 1.3, pBeam, 'timber');
  drawCapsule(g, 120, 6, 54, 120, DECK_Y - 2, 94, 1.3, 1.3, pBeam, 'timber');

  // Weathered plank deck (y = 17..18)
  for (let z = DK_Z0; z <= DK_Z1; z += 4) {
    const z1 = Math.min(DK_Z1, z + 2);
    const lift = hash2(z, 21, 307) > 0.85 ? 1 : 0;
    g.box(DK_X0, DECK_Y, z, DK_X1, DECK_Y + 1, z1, pDeck, 'timber');
    if (lift) g.box(DK_X0 + 4, DECK_Y + 1, z, DK_X1 - 6, DECK_Y + 1, z1, shadeColorHex(pDeck(DK_X0, DECK_Y, z), 1.07), 'timber');
    if (z1 < DK_Z1) {
      g.box(DK_X0 + 2, DECK_Y - 1, z1, DK_X1 - 2, DECK_Y - 1, Math.min(DK_Z1, z1 + 2), pWet, 'timber');
    }
  }
  // Low front wooden boarding steps dropping seaward (+Z) on right side
  g.box(96, 11, DK_Z1 + 1, 114, 13, DK_Z1 + 4, pDeck, 'timber');
  g.box(96, 5, DK_Z1 + 4, 114, 7, DK_Z1 + 7, pDeck, 'timber');
  g.box(96, 0, DK_Z1 + 4, 98, 17, DK_Z1 + 7, pBeam, 'timber');
  g.box(112, 0, DK_Z1 + 4, 114, 17, DK_Z1 + 7, pBeam, 'timber');

  // 2. Ground Floor (Salvaged ship-hull planking, X: 22..114, Z: 16..68, Y: 19..59)
  const F1_X0 = 22;
  const F1_X1 = 114;
  const F1_Z0 = 16;
  const F1_Z1 = 68;
  const F1_TOP = 59;
  const WALL_T = 3;

  // Slightly curved hull-tumblehome ground-floor walls
  for (let y = DECK_Y + 2; y <= F1_TOP; y += 1) {
    const t = (y - (DECK_Y + 2)) / (F1_TOP - (DECK_Y + 2));
    const bow = Math.round(Math.sin(t * Math.PI) * 2.0); // ship-hull rib swell!
    for (let x = F1_X0 - bow; x <= F1_X1 + bow; x += 1) {
      g.box(x, y, F1_Z1 - WALL_T + 1, x, y, F1_Z1 + Math.floor(bow * 0.5), (xx, yy, zz) => salvageColor(xx, yy, zz, 'xy'), 'timber');
      g.box(x, y, F1_Z0, x, y, F1_Z0 + WALL_T - 1, (xx, yy, zz) => salvageColor(xx, yy, zz, 'xy'), 'timber');
    }
    for (let z = F1_Z0; z <= F1_Z1; z += 1) {
      g.box(F1_X0 - bow, y, z, F1_X0 - bow + WALL_T - 1, y, z, (xx, yy, zz) => salvageColor(xx, yy, zz, 'zy'), 'timber');
      g.box(F1_X1 + bow - WALL_T + 1, y, z, F1_X1 + bow, y, z, (xx, yy, zz) => salvageColor(xx, yy, zz, 'zy'), 'timber');
    }
  }
  // Heavy corner hull knees & timber framing posts
  for (const [cx, cz] of [[F1_X0, F1_Z0], [F1_X1, F1_Z0], [F1_X0, F1_Z1], [F1_X1, F1_Z1]]) {
    g.box(cx - 2, DECK_Y + 2, cz - 2, cx + 2, F1_TOP + 1, cz + 2, pBeam, 'timber');
    g.box(cx - 3, 28, cz - 3, cx + 3, 30, cz + 3, pIron, 'iron');
    g.box(cx - 3, 48, cz - 3, cx + 3, 50, cz + 3, pIron, 'iron');
  }

  // Ground-floor dark ceiling / interior floor backing so open doors/windows feel deep
  g.box(F1_X0, DECK_Y + 2, F1_Z0, F1_X1, DECK_Y + 2, F1_Z1, pWet, 'timber');
  g.box(F1_X0, F1_TOP, F1_Z0, F1_X1, F1_TOP + 1, F1_Z1, pBeam, 'timber');

  // Deep recessed front doorway (center-right so awning frames left unobstructed!)
  const DR_X0 = 70;
  const DR_X1 = 88;
  const DR_Y0 = DECK_Y + 2; // 19
  const DR_Y1 = 53; // 35 vox tall = 2.19m clear height
  g.clearBox(DR_X0, DR_Y0, F1_Z1 - 4, DR_X1, DR_Y1, F1_Z1 + 3);
  // Heavy chamfered driftwood lintel & jamb posts
  g.box(DR_X0 - 3, DR_Y0, F1_Z1 - 1, DR_X0, DR_Y1 + 2, F1_Z1 + 2, pBeam, 'timber');
  g.box(DR_X1, DR_Y0, F1_Z1 - 1, DR_X1 + 3, DR_Y1 + 2, F1_Z1 + 2, pBeam, 'timber');
  g.box(DR_X0 - 4, DR_Y1 + 1, F1_Z1 - 1, DR_X1 + 4, DR_Y1 + 3, F1_Z1 + 3, pBeam, 'timber');
  // Recessed planked heavy door slightly ajar with iron hinges + warm tavern light peek!
  g.box(DR_X0 + 1, DR_Y0, F1_Z1 - 3, DR_X1 - 3, DR_Y1, F1_Z1 - 2, pHullTar, 'timber');
  g.box(DR_X0 + 1, DR_Y0 + 8, F1_Z1 - 1, DR_X0 + 10, DR_Y0 + 9, F1_Z1 - 1, pIron, 'iron');
  g.box(DR_X0 + 1, DR_Y1 - 8, F1_Z1 - 1, DR_X0 + 10, DR_Y1 - 7, F1_Z1 - 1, pIron, 'iron');
  g.set(DR_X1 - 5, 34, F1_Z1 - 1, pBrass(DR_X1 - 5, 34, F1_Z1 - 1), 'brass'); // brass door ring handle
  // Warm interior glow slit beside slightly ajar door
  g.box(DR_X1 - 2, DR_Y0 + 2, F1_Z1 - 4, DR_X1 - 1, DR_Y1 - 2, F1_Z1 - 4, 0xffbf4f, 'emissive_rune');

  // ICONIC SEA-MONSTER JAWBONE TROPHY mounted proudly above the doorway!
  const jbCx = 79;
  const jbBaseY = 54;
  const jbZ = F1_Z1 + 4;
  // Supporting oak trophy backing plaque bolted onto lintel/loft fascia
  g.box(jbCx - 16, jbBaseY - 1, F1_Z1, jbCx + 16, jbBaseY + 7, F1_Z1 + 3, pBeam, 'timber');
  // Sweeping wide crescent U-shaped bleached ivory mandible curving outward (+Z) & upward
  const jSegs = 40;
  for (let i = 0; i <= jSegs; i += 1) {
    const t = (i / jSegs) * 2 - 1; // -1..+1
    const jx = jbCx + t * 17;
    const jy = jbBaseY + t * t * 10.5;
    const jz = jbZ + (1 - t * t) * 4.0;
    const thickness = 1.9 + (1 - Math.abs(t)) * 1.1;
    g.ellipsoid(jx, jy, jz, thickness, thickness * 1.05, thickness * 0.95, pBone, 'ashlar');
    // Curved jagged sharp bone teeth rising upward along the jaw arch!
    if (i % 4 === 2 && Math.abs(t) < 0.88) {
      const toothH = 3.2 + (1 - Math.abs(t)) * 1.8;
      drawCapsule(g, jx, jy + 1.4, jz, jx + t * 0.8, jy + toothH + 1.6, jz + 0.8, 0.95, 0.45, (xx, yy, zz) => shadeColorHex(pBone(xx, yy, zz), 1.08), 'ashlar');
    }
  }
  // Iron mounting straps & hemp lashings anchoring jawbone firmly back to lintel
  for (const sx of [jbCx - 11, jbCx + 11]) {
    g.box(sx - 1, jbBaseY + 1, F1_Z1 + 1, sx + 1, jbBaseY + 6, jbZ + 3, pIron, 'iron');
    g.ellipsoid(sx, jbBaseY + 4, jbZ + 1, 1.5, 1.6, 1.5, pRope, 'thatch');
  }

  // Ground-floor patched shuttered window (front-left under awning + right of door)
  for (const wx of [39, 102]) {
    g.clearBox(wx - 6, 32, F1_Z1 - 3, wx + 6, 46, F1_Z1 + 2);
    g.box(wx - 7, 30, F1_Z1 - 4, wx + 7, 32, F1_Z1 + 2, pBeam, 'timber');
    g.box(wx - 7, 46, F1_Z1 - 4, wx + 7, 48, F1_Z1 + 2, pBeam, 'timber');
    g.box(wx - 7, 32, F1_Z1 - 4, wx - 6, 46, F1_Z1 + 2, pBeam, 'timber');
    g.box(wx + 6, 32, F1_Z1 - 4, wx + 7, 46, F1_Z1 + 2, pBeam, 'timber');
    // Glowing amber interior seated directly on solid sill behind glass & iron bars
    g.box(wx - 5, 33, F1_Z1 - 3, wx + 5, 45, F1_Z1 - 3, 0xffc652, 'emissive_rune');
    g.box(wx - 5, 33, F1_Z1 - 1, wx + 5, 45, F1_Z1 - 1, 0xffe49c, 'glass');
    g.box(wx - 2, 33, F1_Z1, wx - 2, 45, F1_Z1, pIron, 'iron');
    g.box(wx + 2, 33, F1_Z1, wx + 2, 45, F1_Z1, pIron, 'iron');
  }
  // Rear service door for back-alley realism (-Z)
  g.box(46, DECK_Y + 2, F1_Z0 - 2, 60, 48, F1_Z0 + 1, pHullTar, 'timber');
  g.box(46, 29, F1_Z0 - 2, 54, 30, F1_Z0 - 2, pIron, 'iron');
  g.box(46, 41, F1_Z0 - 2, 54, 42, F1_Z0 - 2, pIron, 'iron');

  // Exterior crooked stone-and-slate chimney climbing west wall (x = 12..23, y = 0..108)
  g.box(12, 0, 26, 24, 18, 42, pStone, 'stone');
  for (let y = 19; y <= 104; y += 1) {
    const taper = y > 55 ? Math.floor((y - 55) / 16) : 0;
    const skewX = y > 70 ? Math.round(Math.sin((y - 70) * 0.09) * 1.1) : 0;
    g.box(13 + taper + skewX, y, 28 + taper, 23 - taper + skewX, y, 40 - taper, pStone, 'stone');
  }
  g.box(15, 104, 30, 21, 107, 38, pSlate, 'tile');
  g.clearBox(17, 106, 32, 19, 107, 36);

  // 3. Tattered Black-Sail Canvas Awning with WHITE SKULL-ANCHOR STRIPE (front-left deck!)
  // Clears doorway & jawbone completely! Anchors high at y = 63, z = 69 down to yardarm y = 51, z = 96
  const AW_X0 = 16;
  const AW_X1 = 62;
  const AW_Z0 = 68;
  const AW_Z1 = 96;
  // Two crooked lashed front yardarm poles resting firmly on deck
  drawCapsule(g, AW_X0 + 1, DECK_Y + 1, AW_Z1 - 2, AW_X0 + 2, 53, AW_Z1 - 1, 1.5, 1.35, pBeam, 'timber');
  drawCapsule(g, AW_X1 - 1, DECK_Y + 1, AW_Z1 - 2, AW_X1 - 2, 53, AW_Z1 - 1, 1.5, 1.35, pBeam, 'timber');
  // Front & side horizontal wooden yardarm spar
  drawCapsule(g, AW_X0, 52, AW_Z1 - 1, AW_X1, 52, AW_Z1 - 1, 1.3, 1.3, pBeam, 'timber');
  // Sloped billowing tattered canvas with bold white horizontal stripe + SKULL-ANCHOR emblem!
  const awW = AW_X1 - AW_X0;
  const awD = AW_Z1 - AW_Z0;
  for (let zi = 0; zi <= awD; zi += 1) {
    const v = zi / awD; // 0 = wall, 1 = front spar
    for (let xi = 0; xi <= awW; xi += 1) {
      const u = xi / awW;
      // Tattered notched fringe hem at front edge
      if (zi > awD - 3 && (xi + zi) % 7 === 0) continue;
      const sag = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 3.4;
      const billow = Math.sin(u * Math.PI * 3) * 0.65 * v;
      const wy = Math.round(64 - v * 12.0 - sag + billow);
      const wx = AW_X0 + xi;
      const wz = AW_Z0 + zi;

      // Iconic white stripe & stylized skull-anchor silhouette centered on canvas!
      const du = (u - 0.5) * 2.0; // -1..1
      const dv = (v - 0.48) * 2.0; // -1..1
      const isStripe = Math.abs(v - 0.48) < 0.105 && Math.abs(du) > 0.34;
      const isSkullHead = (du * du * 3.4 + (dv + 0.14) * (dv + 0.14) * 5.0) < 0.46;
      const isSkullJaw = Math.abs(du) < 0.18 && dv >= 0.04 && dv < 0.24;
      const isEyeL = Math.hypot(du + 0.11, dv + 0.10) < 0.075;
      const isEyeR = Math.hypot(du - 0.11, dv + 0.10) < 0.075;
      const isAnchorShaft = Math.abs(du) < 0.055 && dv > -0.46 && dv < 0.54;
      const isAnchorCross = Math.abs(dv - 0.28) < 0.06 && Math.abs(du) < 0.28;
      const isAnchorFluke = Math.abs(Math.hypot(du, dv - 0.28) - 0.36) < 0.07 && dv > 0.26;
      const isWhiteMotif =
        isStripe ||
        ((isSkullHead || isSkullJaw) && !isEyeL && !isEyeR) ||
        isAnchorShaft ||
        isAnchorCross ||
        isAnchorFluke;

      const col = isWhiteMotif ? pWhitePaint(wx, wy, wz) : pBlackSail(wx, wy, wz);
      g.set(wx, wy, wz, col, 'fabric');
      g.set(wx, wy - 1, wz, shadeColorHex(col, 0.85), 'fabric');
    }
  }
  // Tattered hanging front valance strips
  for (let x = AW_X0; x <= AW_X1; x += 1) {
    const tLen = 2 + Math.floor(hash2(x, 99, 809) * 4);
    for (let dy = 0; dy < tLen; dy += 1) {
      const col = (x > AW_X0 + 14 && x < AW_X1 - 14 && dy === 1) ? pWhitePaint(x, 51 - dy, AW_Z1 - 1) : pBlackSail(x, 51 - dy, AW_Z1 - 1);
      g.set(x, 51 - dy, AW_Z1 - 1, col, 'fabric');
    }
  }

  // 4. Overhanging Upper Captain's Loft (2F Jetty, X: 18..119, Z: 13..73, Y: 60..86)
  const F2_X0 = 18;
  const F2_X1 = 119;
  const F2_Z0 = 13;
  const F2_Z1 = 73;
  const F2_Y0 = 60;
  const F2_Y1 = 86;

  // Heavy scrolled timber corbel joists supporting the overhanging 2F jetty
  for (let cx = F2_X0 + 4; cx <= F2_X1 - 4; cx += 14) {
    g.box(cx - 1, F2_Y0 - 4, F1_Z1 - 1, cx + 1, F2_Y0 - 1, F2_Z1 - 1, pBeam, 'timber');
    g.box(cx - 1, F2_Y0 - 2, F2_Z1 - 2, cx + 1, F2_Y0 - 1, F2_Z1 + 1, pBeam, 'timber');
  }
  // Floor & hollow interior box of 2F loft
  g.box(F2_X0, F2_Y0, F2_Z0, F2_X1, F2_Y0 + 1, F2_Z1, pBeam, 'timber');
  for (let y = F2_Y0 + 2; y <= F2_Y1; y += 1) {
    for (let x = F2_X0; x <= F2_X1; x += 1) {
      g.box(x, y, F2_Z1 - 2, x, y, F2_Z1, (xx, yy, zz) => salvageColor(xx, yy, zz, 'xy'), 'timber');
      g.box(x, y, F2_Z0, x, y, F2_Z0 + 2, (xx, yy, zz) => salvageColor(xx, yy, zz, 'xy'), 'timber');
    }
    for (let z = F2_Z0; z <= F2_Z1; z += 1) {
      g.box(F2_X0, y, z, F2_X0 + 2, y, z, (xx, yy, zz) => salvageColor(xx, yy, zz, 'zy'), 'timber');
      g.box(F2_X1 - 2, y, z, F2_X1, y, z, (xx, yy, zz) => salvageColor(xx, yy, zz, 'zy'), 'timber');
    }
  }
  // Corner framing timber posts & belt course
  for (const [cx, cz] of [[F2_X0, F2_Z0], [F2_X1, F2_Z0], [F2_X0, F2_Z1], [F2_X1, F2_Z1]]) {
    g.box(cx - 1, F2_Y0, cz - 1, cx + 1, F2_Y1, cz + 1, pBeam, 'timber');
  }

  // Shuttered round brass PORTHOLE windows on 2F loft with contrasting weathered teal shutters!
  drawPorthole(g, 38, 74, F2_Z1, 1, 5.4, { pBrass, pTimber: pShutter, pIron, shutterTiltL: 1, shutterTiltR: 0 });
  drawPorthole(g, 66, 74, F2_Z1, 1, 5.4, { pBrass, pTimber: pShutter, pIron, shutterTiltL: 0, shutterTiltR: 1 });
  drawPorthole(g, 38, 74, F2_Z0, -1, 5.2, { pBrass, pTimber: pShutter, pIron, shutterTiltL: 1, shutterTiltR: 1 });
  drawPorthole(g, 92, 74, F2_Z0, -1, 5.2, { pBrass, pTimber: pShutter, pIron, shutterTiltL: 0, shutterTiltR: 1 });

  // Seaward (+X) loft catwalk balcony supported by diagonal struts
  g.box(F2_X1 + 1, F2_Y0, 26, F2_X1 + 14, F2_Y0 + 1, 60, pDeck, 'timber');
  for (const bz of [28, 44, 58]) {
    drawCapsule(g, F2_X1 + 12, F2_Y0, bz, F1_X1, 46, bz, 1.35, 1.35, pBeam, 'timber');
  }
  for (let bz = 26; bz <= 60; bz += 6) {
    g.box(F2_X1 + 13, F2_Y0 + 2, bz, F2_X1 + 14, F2_Y0 + 13, bz + 1, pBeam, 'timber');
  }
  g.box(F2_X1 + 13, F2_Y0 + 12, 26, F2_X1 + 14, F2_Y0 + 13, 60, pBeam, 'timber');
  g.box(F2_X1 + 13, F2_Y0 + 7, 26, F2_X1 + 14, F2_Y0 + 7, 60, pRope, 'thatch');

  // 5. Steep crooked patched gable roof (y = 84..107, ridge runs along X with slight organic sag!)
  const RF_X0 = 12;
  const RF_X1 = 126;
  const RF_Z_MID = 43;
  const RF_HALF_Z = 34;
  for (let x = RF_X0; x <= RF_X1; x += 1) {
    const ux = (x - RF_X0) / (RF_X1 - RF_X0);
    const sag = Math.round(Math.sin(ux * Math.PI) * 2.2);
    const ridgeY = 107 - sag;
    for (let dz = -RF_HALF_Z; dz <= RF_HALF_Z; dz += 1) {
      const slopeT = Math.abs(dz) / RF_HALF_Z;
      const ry = Math.round(ridgeY - slopeT * 23);
      const rz = RF_Z_MID + dz;
      // Patched pirate roof: dark slate shingles + salvage wood & tarnished riveted bronze patch!
      const isBrassPatch = x >= 66 && x <= 79 && dz >= 8 && dz <= 19;
      const isBrassBorder = isBrassPatch && (x === 66 || x === 79 || dz === 8 || dz === 19);
      const isWoodPatch = x >= 32 && x <= 49 && dz >= -18 && dz <= -6;
      if (isBrassBorder) {
        g.box(x, ry - 1, rz, x, ry, rz, pIron, 'iron');
      } else if (isBrassPatch) {
        g.box(x, ry - 1, rz, x, ry, rz, pPatchedBrass, 'brass');
      } else if (isWoodPatch) {
        g.box(x, ry - 1, rz, x, ry, rz, pHullOak, 'timber');
      } else {
        g.box(x, ry - 1, rz, x, ry, rz, pSlate, 'tile');
      }
      // Close gable triangle walls cleanly under eaves on both X ends
      if (x === F2_X0 + 1 || x === F2_X1 - 1) {
        for (let gy = F2_Y1; gy < ry; gy += 1) {
          g.box(x - 1, gy, rz, x + 1, gy, rz, (xx, yy, zz) => salvageColor(xx, yy, zz, 'zy'), 'timber');
        }
      }
    }
    // Weathered ridge cap timber
    g.box(x, ridgeY, RF_Z_MID - 1, x, ridgeY + 1, RF_Z_MID + 1, pBeam, 'timber');
  }
  // Exposed rafter tails peeking under front/rear eaves
  for (let x = RF_X0 + 2; x <= RF_X1 - 2; x += 8) {
    g.box(x, 82, RF_Z_MID + RF_HALF_Z - 3, x + 1, 83, RF_Z_MID + RF_HALF_Z + 1, pEnd, 'endgrain');
    g.box(x, 82, RF_Z_MID - RF_HALF_Z - 1, x + 1, 83, RF_Z_MID - RF_HALF_Z + 3, pEnd, 'endgrain');
  }

  // Loft cargo hatch opening + PROJECTING TIMBER LOADING BOOM (shifted right to x=112 clear of jawbone!)
  const bmX = 112;
  g.box(bmX - 6, 63, F2_Z1 - 1, bmX + 6, 82, F2_Z1 + 1, pHullTar, 'timber');
  g.box(bmX - 7, 63, F2_Z1, bmX + 7, 64, F2_Z1 + 2, pBeam, 'timber');
  g.box(bmX - 1, 64, F2_Z1 + 1, bmX + 1, 82, F2_Z1 + 1, pIron, 'iron');
  // Heavy angled timber loading derrick boom extending seaward (+Z to 104)
  drawCapsule(g, bmX, 82, F2_Z1 - 4, bmX + 4, 90, 104, 1.9, 1.5, pBeam, 'timber');
  drawCapsule(g, bmX, 71, F2_Z1, bmX + 3, 86, 94, 1.35, 1.35, pBeam, 'timber');
  g.box(bmX + 2, 87, 101, bmX + 6, 92, 105, pIron, 'iron');
  // Hanging rope & slung rum cask hovering cleanly beside front stairs
  drawCapsule(g, bmX + 4, 88, 103, bmX + 4, 46, 103, 0.85, 0.85, pRope, 'thatch');
  drawRumBarrel(g, bmX + 4, 103, 34, 4.0, 12, pHullOak, pIron, false);
  // Rope sling straps tying cask to hoist hook
  strand(g, [[bmX, 35, 103], [bmX + 4, 48, 103], [bmX + 8, 35, 103]], pRope, 0.65, 'thatch');
  strand(g, [[bmX + 4, 35, 99], [bmX + 4, 48, 103], [bmX + 4, 35, 107]], pRope, 0.65, 'thatch');

  // 6. Hanging Iron Lantern Cage jutting right beside the main doorway
  const lx = 93;
  const lz = 81;
  drawCapsule(g, lx, 52, F1_Z1, lx, 52, lz, 0.85, 0.85, pIron, 'iron');
  drawCapsule(g, lx, 47, F1_Z1, lx, 52, F1_Z1 + 6, 0.72, 0.72, pIron, 'iron');
  g.box(lx, 47, lz, lx, 51, lz, pIron, 'iron'); // chain
  // Peaked lantern cap
  g.box(lx - 3, 45, lz - 3, lx + 3, 46, lz + 3, pIron, 'iron');
  g.box(lx - 2, 47, lz - 2, lx + 2, 47, lz + 2, pIron, 'iron');
  // 4 corner cage bars framing luminous amber lantern core
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(lx + ox, 38, lz + oz, lx + ox, 44, lz + oz, pIron, 'iron');
  }
  g.box(lx - 1, 39, lz - 1, lx + 1, 43, lz + 1, 0xffd166, 'emissive_rune');
  g.box(lx - 3, 37, lz - 3, lx + 3, 38, lz + 3, pIron, 'iron');

  // 7. Ground-floor rum barrels, crates, coiled rope & iron anchor leaning on piling
  const dY = DECK_Y + 2;
  drawRumBarrel(g, 28, 82, dY, 4.2, 13, pHullOak, pIron, false);
  drawRumBarrel(g, 38, 84, dY, 4.0, 12, pHullTar, pIron, false);
  drawRumBarrel(g, 33, 73, dY, 3.8, 12, pHullOak, pIron, false);
  // Horizontal barrel on chocks with brass spigot beside front door!
  drawRumBarrel(g, 56, 76, dY, 3.8, 12, pHullOak, pIron, true, pBrass);
  // Smuggler crates near right wall
  g.box(116, dY, 72, 128, dY + 9, 86, pHullOak, 'timber');
  g.box(116, dY + 2, 72, 128, dY + 2, 86, pIron, 'iron');
  g.box(116, dY + 8, 72, 128, dY + 8, 86, pIron, 'iron');
  // Rusted forged anchor leaning beside front-right fender corner piling
  const ax = 126;
  const az = 89;
  drawCapsule(g, ax, dY, az, ax - 4, dY + 20, az - 4, 1.0, 1.0, pIron, 'iron');
  drawCapsule(g, ax - 7, dY + 17, az - 4, ax - 1, dY + 17, az - 4, 0.85, 0.85, pBeam, 'timber');
  strand(g, [[ax - 5, dY + 2, az - 1], [ax, dY, az], [ax + 5, dY + 3, az + 1]], pIron, 0.9, 'iron');

  // Roof ridge tiny tattered black pennant on east gable finial (6-connected!)
  g.box(122, 98, RF_Z_MID, 122, 108, RF_Z_MID, pBeam, 'timber');
  for (let i = 1; i <= 14; i += 1) {
    const droop = Math.round(i * 0.15);
    const hh = Math.max(0, Math.round(2.4 * (1 - i / 16)));
    for (let dy = -hh; dy <= hh; dy += 1) {
      g.set(122 + i, 106 - droop + dy, RF_Z_MID, (i === 5 || i === 6) && dy === 0 ? 0xdcd7c8 : 0x262930, 'fabric');
    }
    if (i > 1) g.set(122 + i, 106 - droop, RF_Z_MID, 0x262930, 'fabric');
  }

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
    id: 'enter_smuggler_dockhouse',
    role: 'enter',
    portId: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 1.15, z: 1.85 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 1.15, z: 1.15 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 1.15, z: 2.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'inspect_rum_barrel_spigot',
    role: 'interact',
    portId: 'rum',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 1.15, z: 1.7 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 1.15, z: 1.45 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 1.15, z: 1.9 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'door', kind: 'portal', socket: 'enter_smuggler_dockhouse', at: Object.freeze([0.35, 1.15, 1.15]) }),
    Object.freeze({ id: 'rum', kind: 'clue', socket: 'inspect_rum_barrel_spigot', at: Object.freeze([-0.95, 1.15, 1.45]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const entry = Object.freeze({
  id: entryId,
  name: '黑帆海盗湾双层走私栈屋',
  nameEn: 'Black Sail Pirate Cove Dockhouse',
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
