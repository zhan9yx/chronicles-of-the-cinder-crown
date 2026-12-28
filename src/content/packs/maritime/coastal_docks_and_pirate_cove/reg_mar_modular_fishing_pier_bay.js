/**
 * @file src/content/packs/maritime/coastal_docks_and_pirate_cove/reg_mar_modular_fishing_pier_bay.js
 * Snappable modular coastal fishing pier bay (~6.0m x 3.6m x 2.8m tall) at 0.04m micro-voxel pitch.
 * Features heavy tide-stained oak pilings, barnacle/kelp waterline collars, cross-braced stringers,
 * weathered plank decking with natural relief, cast-iron mooring bollards, coiled hawser rope,
 * stacked wicker lobster traps, and a brass-hooded pier lantern post.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic materials.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_mar_modular_fishing_pier_bay';
export const VOXEL_SIZE = 0.04;

const DIM_X = 160;
const DIM_Y = 82;
const DIM_Z = 104;

// Exact canonical keys from docs/architecture_research/semantic_material_table.json
const MATS = [
  'timber',
  'endgrain',
  'iron',
  'brass',
  'thatch',
  'foliage',
  'sand',
  'glass',
  'emissive_rune',
  'soil',
];

function hash2(x, z, seed = 11) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 23) {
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

function drawVerticalPiling(g, cx, cz, yBot, yTop, radius, opts) {
  const { pOak, pWet, pEnd, pIron, pBarnacle, pKelp, seed, ironBandYs = [], ropeWrap = null } = opts;
  const rMax = Math.ceil(radius + 2.2);
  for (let y = yBot; y <= yTop; y += 1) {
    const flare = y <= 2 ? 0.65 * (1 - y / 3) : 0;
    const taper = y > 28 ? -0.008 * (y - 28) : 0;
    const rBase = radius + flare + taper;
    const isTop = y === yTop;
    const isBand = ironBandYs.some((by) => Math.abs(y - by) <= 0.6);
    for (let oz = -rMax; oz <= rMax; oz += 1) {
      for (let ox = -rMax; ox <= rMax; ox += 1) {
        const d = Math.hypot(ox, oz);
        const grainWave = Math.sin(Math.atan2(oz, ox) * 5 + seed) * 0.25;
        const r = rBase + grainWave;
        if (d <= r) {
          // Chamfer top rim slightly
          if (isTop && d > r - 0.65) continue;
          const px = Math.round(cx + ox);
          const pz = Math.round(cz + oz);
          if (!g.inBounds(px, y, pz)) continue;
          if (isTop) {
            g.set(px, y, pz, pEnd(px, y, pz), 'endgrain');
          } else if (isBand && d >= r - 1.1) {
            g.set(px, y, pz, pIron(px, y, pz), 'iron');
          } else if (y <= 15) {
            const wetT = Math.max(0, Math.min(1, (15 - y) / 10));
            const baseCol = lerpColorHex(pOak(px, y, pz), pWet(px, y, pz), wetT * 0.9 + 0.1);
            g.set(px, y, pz, baseCol, 'timber');
          } else {
            g.set(px, y, pz, pOak(px, y, pz), 'timber');
          }
        }
      }
    }
  }

  // Barnacle waterline collar (y = 5..12)
  for (let y = 5; y <= 12; y += 1) {
    const bandDensity = 1.0 - Math.abs(y - 8.5) / 4.2;
    const segs = 22;
    for (let s = 0; s < segs; s += 1) {
      const ang = (s / segs) * Math.PI * 2 + seed * 0.7;
      const n = hash3(s, y, seed, 313);
      if (n > 0.36 + (1 - bandDensity) * 0.45) {
        const bx = Math.round(cx + Math.cos(ang) * (radius + 0.65));
        const bz = Math.round(cz + Math.sin(ang) * (radius + 0.65));
        const col = n > 0.78 ? 0xc4bcae : n > 0.58 ? 0xada697 : 0x8f8a7d;
        if (g.inBounds(bx, y, bz)) {
          g.set(bx, y, bz, col, 'sand');
          const ix = Math.round(cx + Math.cos(ang) * (radius - 0.1));
          const iz = Math.round(cz + Math.sin(ang) * (radius - 0.1));
          if (g.inBounds(ix, y, iz)) g.set(ix, y, iz, col, 'sand');
          if (n > 0.88) {
            const bx2 = Math.round(cx + Math.cos(ang) * (radius + 0.9));
            const bz2 = Math.round(cz + Math.sin(ang) * (radius + 0.9));
            if (g.inBounds(bx2, y, bz2)) {
              g.set(bx2, y, bz2, 0xbab3a5, 'sand');
              g.set(Math.round((bx + bx2) * 0.5), y, Math.round((bz + bz2) * 0.5), 0xbab3a5, 'sand');
            }
          }
        }
      }
    }
  }

  // Wet kelp collar & draping ribbons (y = 0..14)
  const kelpCount = 7;
  for (let k = 0; k < kelpCount; k += 1) {
    const baseAng = (k / kelpCount) * Math.PI * 2 + hash2(k, seed, 401) * 0.55;
    const topY = 9 + Math.floor(hash2(seed, k, 419) * 5);
    for (let y = topY; y >= 1; y -= 1) {
      const sway = Math.sin(y * 0.42 + k * 1.9 + seed) * 0.24;
      const ang = baseAng + sway;
      const rad = radius + 0.5;
      const kx = Math.round(cx + Math.cos(ang) * rad);
      const kz = Math.round(cz + Math.sin(ang) * rad);
      if (g.inBounds(kx, y, kz)) {
        const col = pKelp(kx, y, kz);
        g.set(kx, y, kz, col, 'foliage');
        // Keep kelp 6-connected inward along piling perimeter at same Y
        const ax = Math.round(cx + Math.cos(ang) * (radius - 0.25));
        const az = Math.round(cz + Math.sin(ang) * (radius - 0.25));
        if (g.inBounds(ax, y, az)) g.set(ax, y, az, shadeColorHex(col, 0.82), 'foliage');
        if (g.inBounds(kx, y, az)) g.set(kx, y, az, shadeColorHex(col, 0.88), 'foliage');
        if (g.inBounds(ax, y, kz)) g.set(ax, y, kz, shadeColorHex(col, 0.88), 'foliage');
      }
    }
  }

  // Optional mooring rope spiral wrap
  if (ropeWrap) {
    const { y0, turns, pRope } = ropeWrap;
    const totalSteps = turns * 28;
    for (let i = 0; i <= totalSteps; i += 1) {
      const t = i / totalSteps;
      const ang = t * turns * Math.PI * 2;
      const ry = y0 + t * turns * 1.6;
      const rx = cx + Math.cos(ang) * (radius + 0.65);
      const rz = cz + Math.sin(ang) * (radius + 0.65);
      g.ellipsoid(rx, ry, rz, 0.72, 0.72, 0.72, (x, y, z) => pRope(x, y, z), 'thatch');
    }
  }
}

function drawBollard(g, cx, cz, yBase, pIron, pBrass) {
  // Heavy bolted flange plate (9x9)
  g.box(cx - 4, yBase, cz - 4, cx + 4, yBase + 1, cz + 4, pIron, 'iron');
  const bolts = [[-3, -3], [3, -3], [-3, 3], [3, 3]];
  for (const [bx, bz] of bolts) {
    g.set(cx + bx, yBase + 2, cz + bz, shadeColorHex(pIron(cx + bx, yBase + 2, cz + bz), 1.32), 'iron');
  }
  // Tapered cast-iron body
  for (let y = yBase + 2; y <= yBase + 12; y += 1) {
    const t = (y - (yBase + 2)) / 10;
    const r = t < 0.25 ? 3.1 - t * 2.0 : t < 0.75 ? 2.5 : 2.5 + (t - 0.75) * 3.8;
    g.ellipsoid(cx, y, cz, r, 0.5, r, (x, yy, z) => (y >= yBase + 10 ? shadeColorHex(pIron(x, yy, z), 1.18) : pIron(x, yy, z)), 'iron');
  }
  // Domed cap
  g.ellipsoid(cx, yBase + 13, cz, 2.8, 0.9, 2.8, (x, y, z) => shadeColorHex(pIron(x, y, z), 1.24), 'iron');
  // Twin flared mooring horns along X
  drawCapsule(g, cx - 5.5, yBase + 9, cz, cx + 5.5, yBase + 9, cz, 1.35, 1.35, (x, y, z) => pIron(x, y, z), 'iron');
  g.ellipsoid(cx - 5.8, yBase + 9, cz, 1.65, 1.65, 1.65, pIron, 'iron');
  g.ellipsoid(cx + 5.8, yBase + 9, cz, 1.65, 1.65, 1.65, pIron, 'iron');
  // Subtle brass foundry ring accent
  g.set(cx, yBase + 14, cz, pBrass(cx, yBase + 14, cz), 'brass');
}

function drawLobsterTrap(g, x0, y0, z0, lenX, wZ, hY, opts) {
  const { pWood, pWicker, pRope, pIron, buoyColor = null } = opts;
  const x1 = x0 + lenX - 1;
  const z1 = z0 + wZ - 1;
  const cz = (z0 + z1) * 0.5;
  const halfW = (wZ - 1) * 0.5;

  // Base timber skids & transverse deck slats
  g.box(x0, y0, z0, x1, y0 + 1, z0 + 1, pWood, 'timber');
  g.box(x0, y0, z1 - 1, x1, y0 + 1, z1, pWood, 'timber');
  for (let x = x0; x <= x1; x += 2) {
    g.box(x, y0, z0 + 1, x, y0, z1 - 1, pWood, 'timber');
  }

  // Three arched wooden hoops along X
  const hoopXs = [x0, Math.round((x0 + x1) * 0.5), x1];
  for (const hx of hoopXs) {
    const segs = 22;
    for (let s = 0; s <= segs; s += 1) {
      const t = s / segs;
      const ang = t * Math.PI;
      const pz = Math.round(cz - Math.cos(ang) * halfW);
      const py = Math.round(y0 + 1 + Math.sin(ang) * (hY - 1));
      if (g.inBounds(hx, py, pz)) {
        g.set(hx, py, pz, pWood(hx, py, pz), 'timber');
        if (py > y0 + 1 && g.inBounds(hx, py - 1, pz)) {
          g.set(hx, py - 1, pz, shadeColorHex(pWood(hx, py - 1, pz), 0.9), 'timber');
        }
      }
    }
    // End vertical stanchions & funnel bars
    if (hx === x0 || hx === x1) {
      for (let z = z0 + 2; z <= z1 - 2; z += 3) {
        const dz = (z - cz) / Math.max(1, halfW);
        const top = Math.round(y0 + 1 + Math.sqrt(Math.max(0, 1 - dz * dz)) * (hY - 1));
        for (let y = y0 + 1; y <= top; y += 1) {
          g.set(hx, y, z, pWicker(hx, y, z), 'thatch');
        }
      }
    }
  }

  // Longitudinal wicker slats wrapping over the arches
  const slatAngles = [0.22, 0.44, 0.68, 0.95, 1.24, 1.57, 1.90, 2.19, 2.46, 2.70, 2.92];
  for (const ang of slatAngles) {
    const pz = Math.round(cz - Math.cos(ang) * halfW);
    const py = Math.round(y0 + 1 + Math.sin(ang) * (hY - 1));
    for (let x = x0; x <= x1; x += 1) {
      if (g.inBounds(x, py, pz)) {
        g.set(x, py, pz, pWicker(x, py, pz), 'thatch');
      }
    }
  }

  // Dark inner rope bait ring & side funnel opening
  const fz = Math.round(cz);
  const fy = Math.round(y0 + hY * 0.48);
  for (let a = 0; a < 12; a += 1) {
    const theta = (a / 12) * Math.PI * 2;
    const rx = Math.round((x0 + x1) * 0.5 + Math.cos(theta) * 2.2);
    const ry = Math.round(fy + Math.sin(theta) * 1.8);
    g.set(rx, ry, z1 - 1, pRope(rx, ry, z1 - 1), 'thatch');
    g.set(rx, ry, z1, shadeColorHex(pRope(rx, ry, z1), 0.72), 'thatch');
  }
  // Small iron latch clasp
  g.set(Math.round((x0 + x1) * 0.5), y0 + hY - 1, z1 - 1, pIron(x0, y0, z1), 'iron');

  // Optional painted wooden float buoy resting lashed beside trap
  if (buoyColor !== null) {
    const bx = x0 + 5;
    const bz = z1 - 2;
    const by = y0 + hY + 1;
    g.ellipsoid(bx, by, bz, 2.1, 1.4, 1.6, (x, y) => (y >= by ? 0xe5e0d4 : buoyColor), 'timber');
    strand(g, [[bx, by - 1, bz], [bx, y0 + hY - 1, bz]], pRope, 0, 'thatch');
  }
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object') ? idOrCtx : (maybeCtx || {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: MATS,
  });

  // Orthogonal coastal surface painters (zero random RGB confetti)
  const pOakDeck = paint('timber', 0x7b654c, { plane: 'xz', grainAxis: 'z', plankW: 4, plankLen: 26, variance: 0.14 });
  const pOakDeckAlt = paint('timber', 0x6a5640, { plane: 'xz', grainAxis: 'z', plankW: 4, plankLen: 22, variance: 0.13 });
  const pOakBeam = paint('timber', 0x574330, { plane: 'xy', plankW: 4, plankLen: 24, variance: 0.11 });
  const pOakPiling = paint('timber', 0x5d4833, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.12 });
  const pOakWet = paint('timber', 0x2a261f, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.10 });
  const pEnd = paint('endgrain', 0x8d7253, { variance: 0.10 });
  const pWicker = paint('thatch', 0x9b7e4c, { variance: 0.13 });
  const pRope = paint('thatch', 0xbca274, { variance: 0.11 });
  const pIron = paint('metal', 0x3b4047, { variance: 0.10 });
  const pBrass = paint('metal', 0xc99c43, { variance: 0.10 });
  const pKelp = paint('fur', 0x3b5932, { variance: 0.13 });
  const pSaltSilt = paint('plaster', 0x454138, { variance: 0.08 });

  // Pier modular coordinates:
  // X spans 5..154 inclusive (150 vox = 6.00m exact!)
  // Z deck spans 12..89 (78 vox = 3.12m), front fender pilings out to z = 96 -> total Z ~ 90 vox = 3.60m!
  const X0 = 5;
  const X1 = 154;
  const Z_REAR = 12;
  const Z_FRONT = 89;
  const DECK_Y = 28; // top plank face at y = 29 (1.20m above ground y=0)

  // 1. Six heavy tide-stained oak pilings (3 bents x 2 rows) + 2 proud front fender pilings
  const bentXs = [19, 80, 141];
  const rowZs = [17, 84];
  for (let bi = 0; bi < bentXs.length; bi += 1) {
    const px = bentXs[bi];
    // Rear piling stops under railing base or integrates into rear post
    drawVerticalPiling(g, px, rowZs[0], 0, DECK_Y - 1, 4.4, {
      pOak: pOakPiling,
      pWet: pOakWet,
      pEnd,
      pIron,
      pBarnacle: pSaltSilt,
      pKelp,
      seed: 10 + bi * 7,
      ironBandYs: [20],
    });
    // Front piling rises straight through front edge for fender/mooring height
    drawVerticalPiling(g, px, rowZs[1], 0, DECK_Y - 1, 4.4, {
      pOak: pOakPiling,
      pWet: pOakWet,
      pEnd,
      pIron,
      pBarnacle: pSaltSilt,
      pKelp,
      seed: 40 + bi * 11,
      ironBandYs: [20],
    });

    // Cross-bent heavy cap beam tying rear & front piling
    g.box(px - 3, DECK_Y - 5, Z_REAR - 2, px + 3, DECK_Y - 1, Z_FRONT + 1, pOakBeam, 'timber');
    // Lower horizontal ledger brace above waterline
    g.box(px - 2, 14, rowZs[0], px + 2, 16, rowZs[1], pOakBeam, 'timber');
    // Diagonal X cross-bracing timbers
    drawCapsule(g, px - 2, 15, rowZs[0] + 2, px - 2, DECK_Y - 4, rowZs[1] - 2, 1.55, 1.55, pOakBeam, 'timber');
    drawCapsule(g, px + 2, 15, rowZs[1] - 2, px + 2, DECK_Y - 4, rowZs[0] + 2, 1.55, 1.55, pOakBeam, 'timber');
    // Bolt heads where cross-braces join cap beam
    g.set(px - 4, DECK_Y - 3, rowZs[0] + 3, pIron(px, DECK_Y, rowZs[0]), 'iron');
    g.set(px + 4, DECK_Y - 3, rowZs[1] - 3, pIron(px, DECK_Y, rowZs[1]), 'iron');
  }

  // Two proud front corner fender/mooring pilings projecting slightly seaward (+Z to 96)
  const fenderXs = [15, 145];
  for (let fi = 0; fi < fenderXs.length; fi += 1) {
    const fx = fenderXs[fi];
    drawVerticalPiling(g, fx, 91, 0, 47, 4.6, {
      pOak: pOakPiling,
      pWet: pOakWet,
      pEnd,
      pIron,
      pBarnacle: pSaltSilt,
      pKelp,
      seed: 80 + fi * 17,
      ironBandYs: [25, 42],
      ropeWrap: { y0: 32, turns: 3, pRope },
    });
    // Heavy chock tie linking fender piling solidly to deck edge beam
    g.box(fx - 3, DECK_Y - 4, 84, fx + 3, DECK_Y + 1, 90, pOakBeam, 'timber');
  }

  // 2. Longitudinal main stringers spanning full snappable bay X0..X1
  const stringerZs = [16, 38, 62, 84];
  for (const sz of stringerZs) {
    g.box(X0, DECK_Y - 4, sz - 2, X1, DECK_Y - 1, sz + 2, pOakBeam, 'timber');
    // Cut endgrain at snap joint faces X0 and X1
    g.box(X0, DECK_Y - 4, sz - 2, X0, DECK_Y - 1, sz + 2, pEnd, 'endgrain');
    g.box(X1, DECK_Y - 4, sz - 2, X1, DECK_Y - 1, sz + 2, pEnd, 'endgrain');
  }
  // Subtle knee braces tying outer bents to stringers for longitudinal shear rigidity
  for (const bx of bentXs) {
    for (const sz of [16, 84]) {
      if (bx > 25) drawCapsule(g, bx - 3, 18, sz, bx - 14, DECK_Y - 3, sz, 1.35, 1.35, pOakBeam, 'timber');
      if (bx < 135) drawCapsule(g, bx + 3, 18, sz, bx + 14, DECK_Y - 3, sz, 1.35, 1.35, pOakBeam, 'timber');
    }
  }
  // Front longitudinal diagonal sway brace between center and corner fenders
  drawCapsule(g, bentXs[0] + 4, 15, rowZs[1], bentXs[1] - 4, 24, rowZs[1], 1.3, 1.3, pOakBeam, 'timber');
  drawCapsule(g, bentXs[2] - 4, 15, rowZs[1], bentXs[1] + 4, 24, rowZs[1], 1.3, 1.3, pOakBeam, 'timber');

  // 3. Weathered transverse plank decking (X0..X1 = 150 vox = 6.00m) with slight plank relief & seams
  for (let x = X0; x <= X1; x += 5) {
    const px0 = x;
    const px1 = Math.min(X1, x + 3); // leaves 1-vox crisp natural drainage gap every 4 vox
    const boardIdx = Math.floor((x - X0) / 5);
    const hVal = hash2(boardIdx, 13, 503);
    const pBoard = hVal > 0.45 ? pOakDeck : pOakDeckAlt;
    const reliefLift = hVal > 0.80 ? 1 : 0; // slight weathered warp on ~20% of boards
    const topY = DECK_Y + 1 + reliefLift;
    // Lower sub-board stays continuous so no pinhole gaps let ground peek oddly
    g.box(px0, DECK_Y, Z_REAR, px1, DECK_Y + 1, Z_FRONT, pBoard, 'timber');
    if (reliefLift) {
      g.box(px0, topY, Z_REAR + 2, px1, topY, Z_FRONT - 2, (xx, yy, zz) => shadeColorHex(pBoard(xx, yy, zz), 1.05), 'timber');
    }
    // Slight salt bleaching variation near front spray edge
    for (let z = Z_FRONT - 8; z <= Z_FRONT; z += 1) {
      if (hash2(x, z, 601) > 0.55) {
        const c = lerpColorHex(pBoard(px0, DECK_Y + 1, z), 0xa89f8d, 0.25);
        g.box(px0, DECK_Y + 1, z, px1, DECK_Y + 1, z, c, 'timber');
      }
    }
    // Iron nail spikes along main stringer lines
    if (boardIdx % 2 === 0) {
      for (const nz of [17, 62, 83]) {
        g.set(px0 + 1, topY, nz, pIron(px0 + 1, topY, nz), 'iron');
      }
    }
    // Keep wide bridging cleat firmly spanning across adjacent planks
    if (px1 < X1) {
      g.box(px1, DECK_Y - 1, Z_REAR + 3, px1 + 2, DECK_Y - 1, Z_FRONT - 3, pOakWet, 'timber');
    }
  }
  // Exact flush end trims on X0 and X1 so two bays snap edge-to-edge cleanly
  g.box(X0, DECK_Y, Z_REAR, X0, DECK_Y + 1, Z_FRONT, pEnd, 'endgrain');
  g.box(X1, DECK_Y, Z_REAR, X1, DECK_Y + 1, Z_FRONT, pEnd, 'endgrain');

  // 4. Low chamfered bull-rail timber curbs along front and rear edges with drainage scuppers
  for (let x = X0; x <= X1; x += 26) {
    const cx1 = Math.min(X1, x + 21);
    g.box(x, DECK_Y + 2, Z_FRONT - 2, cx1, DECK_Y + 3, Z_FRONT, pOakBeam, 'timber');
    g.box(x, DECK_Y + 2, Z_REAR, cx1, DECK_Y + 3, Z_REAR + 2, pOakBeam, 'timber');
  }

  // 5. Rear turned railing posts & sagging double hemp ropes (z = 11..13)
  const railPostXs = [10, 48, 84, 118, 150];
  for (const rpx of railPostXs) {
    g.box(rpx - 1, DECK_Y + 2, Z_REAR - 1, rpx + 1, DECK_Y + 21, Z_REAR + 2, pOakPiling, 'timber');
    // Pyramid weathered post cap
    g.box(rpx - 2, DECK_Y + 21, Z_REAR - 2, rpx + 2, DECK_Y + 22, Z_REAR + 3, pOakBeam, 'timber');
    g.box(rpx - 1, DECK_Y + 23, Z_REAR - 1, rpx + 1, DECK_Y + 23, Z_REAR + 2, pEnd, 'endgrain');
    // Iron rope ring collars
    g.box(rpx - 2, DECK_Y + 17, Z_REAR - 2, rpx + 2, DECK_Y + 17, Z_REAR + 3, pIron, 'iron');
    g.box(rpx - 2, DECK_Y + 10, Z_REAR - 2, rpx + 2, DECK_Y + 10, Z_REAR + 3, pIron, 'iron');
  }
  for (let i = 0; i < railPostXs.length - 1; i += 1) {
    const ax = railPostXs[i];
    const bx = railPostXs[i + 1];
    const segs = 12;
    for (const baseH of [DECK_Y + 17, DECK_Y + 10]) {
      const pts = [];
      for (let s = 0; s <= segs; s += 1) {
        const t = s / segs;
        const rx = ax + (bx - ax) * t;
        const sag = Math.sin(t * Math.PI) * 3.0;
        pts.push([rx, baseH - sag, Z_REAR + 0.5]);
      }
      strand(g, pts, pRope, 0.72, 'thatch');
    }
  }

  // 6. Two cast-iron mooring bollards along front docking curb
  const bollardY = DECK_Y + 2;
  drawBollard(g, 42, 81, bollardY, pIron, pBrass);
  drawBollard(g, 118, 81, bollardY, pIron, pBrass);

  // Coiled hawser rope resting on deck beside left bollard + running lead tied around bollard
  const coilCx = 56;
  const coilCz = 73;
  const coilTurns = 3.2;
  for (let i = 0; i <= 150; i += 1) {
    const t = i / 150;
    const ang = t * coilTurns * Math.PI * 2;
    const rad = 2.6 + t * 5.2;
    const rx = coilCx + Math.cos(ang) * rad;
    const rz = coilCz + Math.sin(ang) * rad;
    const ry = bollardY + 0.9 + (t > 0.55 ? 1.15 : 0);
    g.ellipsoid(rx, ry, rz, 0.95, 0.85, 0.95, pRope, 'thatch');
  }
  // Sweeping hawser tail rising from coil to bollard waist & wrapping around
  strand(g, [
    [coilCx - 7, bollardY + 1, coilCz + 4],
    [49, bollardY + 2, 79],
    [45, bollardY + 5, 81],
    [42, bollardY + 6, 84],
    [39, bollardY + 6, 81],
    [42, bollardY + 7, 78],
    [45, bollardY + 7, 81],
  ], pRope, 0.85, 'thatch');

  // 7. Stacked wicker lobster traps cluster (rear-left deck)
  drawLobsterTrap(g, 20, DECK_Y + 2, 22, 22, 14, 11, { pWood: pOakBeam, pWicker, pRope, pIron, buoyColor: null });
  drawLobsterTrap(g, 44, DECK_Y + 2, 24, 20, 14, 11, { pWood: pOakBeam, pWicker, pRope, pIron, buoyColor: 0xb84735 });
  // Third trap stacked obliquely atop the first two
  drawLobsterTrap(g, 28, DECK_Y + 13, 21, 21, 13, 11, { pWood: pOakBeam, pWicker, pRope, pIron, buoyColor: 0xd9cdb2 });

  // Secondary storytelling prop: weathered wooden fish crate + dry wooden bucket beside traps
  g.box(74, DECK_Y + 2, 22, 92, DECK_Y + 11, 35, pOakBeam, 'timber');
  g.clearBox(76, DECK_Y + 4, 24, 90, DECK_Y + 11, 33);
  // Corner cleats & iron straps
  g.box(74, DECK_Y + 2, 22, 76, DECK_Y + 11, 24, pOakPiling, 'timber');
  g.box(90, DECK_Y + 2, 22, 92, DECK_Y + 11, 24, pOakPiling, 'timber');
  g.box(74, DECK_Y + 2, 33, 76, DECK_Y + 11, 35, pOakPiling, 'timber');
  g.box(90, DECK_Y + 2, 33, 92, DECK_Y + 11, 35, pOakPiling, 'timber');
  g.box(74, DECK_Y + 5, 22, 92, DECK_Y + 5, 35, pIron, 'iron');
  // Coarse salt packing bed & silver-blue salted catch packed inside crate (no static water!)
  g.box(76, DECK_Y + 4, 24, 90, DECK_Y + 6, 33, 0xc9c4b8, 'sand');
  for (let fx = 77; fx <= 87; fx += 4) {
    g.box(fx, DECK_Y + 7, 25, fx + 2, DECK_Y + 7, 31, 0x8697a4, 'sand');
    g.set(fx + 1, DECK_Y + 7, 32, 0x6f7f8c, 'sand');
  }
  // Dry wooden coopered deck bucket seated solidly on deck at y = DECK_Y + 1..10
  for (let y = DECK_Y + 1; y <= DECK_Y + 10; y += 1) {
    const r = 3.2 + Math.max(0, y - (DECK_Y + 2)) * 0.14;
    for (let s = 0; s < 48; s += 1) {
      const a = (s / 48) * Math.PI * 2;
      const bx = Math.round(101 + Math.cos(a) * r);
      const bz = Math.round(27 + Math.sin(a) * r);
      const isHoop = y === DECK_Y + 3 || y === DECK_Y + 8;
      g.set(bx, y, bz, isHoop ? pIron(bx, y, bz) : pOakPiling(bx, y, bz), isHoop ? 'iron' : 'timber');
    }
    if (y <= DECK_Y + 2) g.ellipsoid(101, y, 27, r, 0.5, r, pOakWet, 'timber');
  }

  // Front draped spare fishing net swatch hung cleanly between corner fender and deck edge
  strand(g, [[145, 41, 90], [136, 35, 89], [126, 32, 87], [118, 36, 84]], (x, y, z) => ((x + y) % 3 === 0 ? 0x565c4a : 0x6f6853), 0.72, 'thatch');

  // 8. Tall Brass-Hooded Pier Lantern Post (x = 136, z = 20 -> reaches y = 69 = 2.80m!)
  const lx = 136;
  const lz = 20;
  // Bolted iron collar base on deck
  g.box(lx - 4, DECK_Y + 2, lz - 4, lx + 4, DECK_Y + 3, lz + 4, pIron, 'iron');
  // Main timber post rising up to y = 69
  g.box(lx - 2, DECK_Y + 2, lz - 2, lx + 2, 65, lz + 2, pOakPiling, 'timber');
  // Chamfered waist trim & brass decorative collar
  g.box(lx - 3, 46, lz - 3, lx + 3, 47, lz + 3, pIron, 'iron');
  g.box(lx - 3, 62, lz - 3, lx + 3, 64, lz + 3, pOakBeam, 'timber');
  // Pyramid top cap + brass finial spike
  g.box(lx - 2, 65, lz - 2, lx + 2, 66, lz + 2, pBrass, 'brass');
  g.box(lx - 1, 67, lz - 1, lx + 1, 68, lz + 1, pBrass, 'brass');
  g.set(lx, 69, lz, pBrass(lx, 69, lz), 'brass');

  // Cantilevered wrought-iron arm reaching forward over pier deck (+Z to lz + 15)
  strand(g, [
    [lx, 62, lz + 2],
    [lx, 63, lz + 9],
    [lx, 62, lz + 15],
    [lx, 59, lz + 15],
  ], pIron, 0.85, 'iron');
  // Decorative curved iron knee brace supporting arm
  strand(g, [
    [lx, 52, lz + 2],
    [lx, 55, lz + 7],
    [lx, 61, lz + 11],
  ], pIron, 0.72, 'iron');

  // Brass-hooded hanging lantern (center lx, lz + 15)
  const hLz = lz + 15;
  // Iron bail chain down to lantern ring
  g.box(lx, 56, hLz, lx, 59, hLz, pIron, 'iron');
  // Vent cap finial & multi-tier domed brass hood
  g.box(lx - 1, 55, hLz - 1, lx + 1, 56, hLz + 1, pBrass, 'brass');
  g.box(lx - 2, 54, hLz - 2, lx + 2, 54, hLz + 2, pBrass, 'brass');
  g.box(lx - 4, 52, hLz - 4, lx + 4, 53, hLz + 4, pBrass, 'brass');
  g.box(lx - 5, 51, hLz - 5, lx + 5, 51, hLz + 5, pBrass, 'brass');
  // Four corner iron struts framing glass panes + luminous warm flame core
  for (const [sx, sz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    g.box(lx + sx, 44, hLz + sz, lx + sx, 50, hLz + sz, pIron, 'iron');
  }
  // Translucent glass shell
  g.box(lx - 2, 45, hLz - 2, lx + 2, 50, hLz + 2, 0xffe6a8, 'glass');
  // Warm amber emissive flame core seated directly on lantern floor
  g.box(lx - 1, 45, hLz - 1, lx + 1, 49, hLz + 1, 0xffd066, 'emissive_rune');
  g.set(lx, 50, hLz, 0xfff0a6, 'emissive_rune');
  // Heavy iron/brass bottom tray & drip knob
  g.box(lx - 4, 43, hLz - 4, lx + 4, 44, hLz + 4, pBrass, 'brass');
  g.box(lx - 2, 42, hLz - 2, lx + 2, 42, hLz + 2, pIron, 'iron');
  g.set(lx, 41, hLz, pIron(lx, 41, hLz), 'iron');

  // Slight organic tide-silt mound around piling feet at y = 0..1 so LOD1 keeps grounded minY=0
  for (const px of bentXs) {
    for (const pz of rowZs) {
      g.ellipsoid(px, 0, pz, 5.4, 0.9, 5.4, pSaltSilt, 'soil');
    }
  }
  for (const fx of fenderXs) {
    g.ellipsoid(fx, 0, 91, 5.6, 0.9, 5.6, pSaltSilt, 'soil');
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
    id: 'moor_vessel_left',
    role: 'mooring',
    portId: 'moor_left',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.32, y: 1.2, z: 1.15 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.32, y: 1.2, z: 1.48 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.32, y: 1.2, z: 0.85 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'inspect_lobster_traps',
    role: 'gather',
    portId: 'traps',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 1.2, z: -0.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 1.2, z: -0.65 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 1.2, z: 0.1 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'moor_left', kind: 'passenger', socket: 'moor_vessel_left', at: Object.freeze([-1.32, 1.2, 1.48]) }),
    Object.freeze({ id: 'traps', kind: 'resource', socket: 'inspect_lobster_traps', at: Object.freeze([-1.4, 1.2, -0.65]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const entry = Object.freeze({
  id: entryId,
  name: '模块化海岸渔港栈桥段',
  nameEn: 'Modular Coastal Fishing Pier Bay',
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
