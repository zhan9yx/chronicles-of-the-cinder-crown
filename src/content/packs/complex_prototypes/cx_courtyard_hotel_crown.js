/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_crown.js
 * Courtyard Hotel Corner Tower Crown Bay (Skill 19 complex architecture prototype).
 * 8m x 4m x 8m skyline cap atop the 18-story corner stair core: grounded stone
 * cornice plinth and balustraded parapet walk deck with corner brass finials
 * (bufMinY = 0), central octagonal stone lantern drum with recessed timber louvered
 * ventilation windows, patinated verdigris-copper pitched pavilion roof with brass
 * ridge ribs, and a gilded lightning-rod weathervane reaching 4.0m.
 * Builds 3 true resolution LODs (0.10m / 0.20m / 0.25m).
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const MODULE_ID = 'cx_courtyard_hotel_crown';

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_crown_parapet_south',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 2.9 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 3.25 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 2.75 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_crown_parapet_north',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: -2.9 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: -3.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: -2.75 }), yaw: 0 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_crown_parapet_south',
      kind: 'clue',
      socket: 'sock_crown_parapet_south',
      at: Object.freeze([0.0, 1.05, 3.75]),
    }),
    Object.freeze({
      id: 'port_crown_parapet_north',
      kind: 'clue',
      socket: 'sock_crown_parapet_north',
      at: Object.freeze([0.0, 1.05, -3.75]),
    }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.5 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'ashlar' }),
  ]),
});

const COMPLEX_META = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'crown',
  interfaceId: 'crown',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '-Y',
      centerM: Object.freeze([0, 0, 0]),
      widthM: 3.0,
      heightM: 0.4,
      role: 'stair_roof_cap',
    }),
  ]),
  walkSurfaces: Object.freeze(['crown_parapet_deck']),
});

function octDist(x, z) {
  const ax = Math.abs(x);
  const az = Math.abs(z);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function createMapper(g, vs) {
  const gx = (mx) => Math.max(0, Math.min(g.dimX - 1, Math.round((mx + 4.0) / vs)));
  const gy = (my) => Math.max(0, Math.min(g.dimY - 1, Math.round(my / vs)));
  const gz = (mz) => Math.max(0, Math.min(g.dimZ - 1, Math.round((mz + 4.0) / vs)));

  const boxM = (x0, y0, z0, x1, y1, z1, col, mat = 1) => {
    g.box(gx(x0), gy(y0), gz(z0), gx(x1), gy(y1), gz(z1), col, mat);
  };
  const clearM = (x0, y0, z0, x1, y1, z1) => {
    g.clearBox(gx(x0), gy(y0), gz(z0), gx(x1), gy(y1), gz(z1));
  };
  return { gx, gy, gz, boxM, clearM };
}

function buildCorniceAndParapet(g, m, vs, lod) {
  const limestone = paint('ashlar', 0xa89f90);
  const carvedStone = paint('ashlar', 0xc2b8a6);
  const darkGranite = paint('ashlar', 0x615e5a);
  const deckStone = paint('tile', 0x7e7a72);
  const brass = paint('metal', 0xd1a042);
  const brightBrass = 0xf0cf70;

  // 1. Grounded overhanging stone cornice base across full 8m x 8m footprint (gy = 0, bufMinY = 0)
  m.boxM(-4.0, 0.0, -4.0, 4.0, 0.2, 4.0, limestone, 1);
  m.boxM(-4.0, 0.2, -4.0, 4.0, 0.4, 4.0, carvedStone, 1);

  // Underside stair-core roof cap collar (-Y portal interface)
  m.boxM(-1.5, 0.0, -1.5, 1.5, 0.2, 1.5, darkGranite, 1);

  // Recessed stone parapet walk deck (Y = 0.4m)
  m.boxM(-3.6, 0.3, -3.6, 3.6, 0.45, 3.6, deckStone, 1);

  // Cornice dentil blocks beneath outer edge (LOD0/LOD1)
  if (lod <= 1) {
    for (let pos = -3.6; pos <= 3.61; pos += 0.6) {
      m.boxM(pos - 0.12, 0.0, -4.0, pos + 0.12, 0.15, -3.85, darkGranite, 1);
      m.boxM(pos - 0.12, 0.0, 3.85, pos + 0.12, 0.15, 4.0, darkGranite, 1);
      m.boxM(-4.0, 0.0, pos - 0.12, -3.85, 0.15, pos + 0.12, darkGranite, 1);
      m.boxM(3.85, 0.0, pos - 0.12, 4.0, 0.15, pos + 0.12, darkGranite, 1);
    }
  }

  // 2. Perimeter stone parapet wall (Y = 0.4..1.0) with coping cap & recessed balustrade panels
  m.boxM(-3.9, 0.4, -3.9, 3.9, 0.9, -3.6, limestone, 1);
  m.boxM(-3.9, 0.4, 3.6, 3.9, 0.9, 3.9, limestone, 1);
  m.boxM(-3.9, 0.4, -3.9, -3.6, 0.9, 3.9, limestone, 1);
  m.boxM(3.6, 0.4, -3.9, 3.9, 0.9, 3.9, limestone, 1);

  // Coping cap molding along top of parapet (Y = 0.9..1.05)
  m.boxM(-4.0, 0.9, -4.0, 4.0, 1.05, -3.55, carvedStone, 1);
  m.boxM(-4.0, 0.9, 3.55, 4.0, 1.05, 4.0, carvedStone, 1);
  m.boxM(-4.0, 0.9, -4.0, -3.55, 1.05, 4.0, carvedStone, 1);
  m.boxM(3.55, 0.9, -4.0, 4.0, 1.05, 4.0, carvedStone, 1);

  // Pierced balustrade openings along mid-spans (LOD0/LOD1)
  if (lod <= 1) {
    for (const p of [-2.2, -1.1, 0.0, 1.1, 2.2]) {
      m.clearM(p - 0.25, 0.55, -3.95, p + 0.25, 0.8, -3.55);
      m.clearM(p - 0.25, 0.55, 3.55, p + 0.25, 0.8, 3.95);
      m.clearM(-3.95, 0.55, p - 0.25, -3.55, 0.8, p + 0.25);
      m.clearM(3.55, 0.55, p - 0.25, 3.95, 0.8, p + 0.25);
    }
  }

  // 3. Four corner stone piers with gilded brass finial spheres (Y = 0.4..1.55)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * 3.65;
      const cz = sz * 3.65;
      m.boxM(cx - 0.35, 0.4, cz - 0.35, cx + 0.35, 1.25, cz + 0.35, carvedStone, 1);
      m.boxM(cx - 0.25, 1.25, cz - 0.25, cx + 0.25, 1.35, cz + 0.25, brass, 'hammered_brass');
      m.boxM(cx - 0.15, 1.35, cz - 0.15, cx + 0.15, 1.55, cz + 0.15, brightBrass, 'hammered_brass');
    }
  }
}

function buildOctagonalDrum(g, m, vs, lod) {
  const plinth = paint('ashlar', 0x6e6a63);
  const drumStone = paint('ashlar', 0xb5ab9a);
  const lightTrim = paint('ashlar', 0xd1c7b4);
  const louverWood = paint('timber', 0x4f3220);
  const louverDark = paint('timber', 0x331f13);
  const brass = paint('metal', 0xcf9f42);

  const yMin = m.gy(0.45);
  const yMax = m.gy(2.1);

  for (let y = yMin; y <= yMax; y += 1) {
    const my = y * vs;
    const maxR = my < 0.75 ? 2.55 : my > 1.9 ? 2.62 : 2.4;
    const minR = 1.85;
    for (let z = 0; z < g.dimZ; z += 1) {
      const mz = z * vs - 4.0;
      for (let x = 0; x < g.dimX; x += 1) {
        const mx = x * vs - 4.0;
        const od = octDist(mx, mz);
        if (od > maxR || od < minR) continue;

        // Brass drip-edge trim under pavilion eave (Y ~ 1.95)
        if (my >= 1.92 && my <= 2.02 && od > 2.45) {
          g.set(x, y, z, brass(x, y, z), 'hammered_brass');
          continue;
        }

        // Recessed louvered ventilation windows on the 4 cardinal & 4 diagonal drum faces (Y = 0.9..1.75)
        const inWindowBand = my >= 0.92 && my <= 1.72;
        const onCardinalWin =
          (Math.abs(mx) <= 0.65 && Math.abs(mz) >= 2.05) ||
          (Math.abs(mz) <= 0.65 && Math.abs(mx) >= 2.05);
        const onDiagWin =
          Math.abs(Math.abs(mx) - Math.abs(mz)) <= 0.42 && od >= 2.08;

        if (inWindowBand && (onCardinalWin || (lod <= 1 && onDiagWin))) {
          // Outer reveal recessed by 1 step, inner dark/slatted timber louvers
          if (od > 2.25) continue;
          const slat = (y % 2 === 0) ? louverWood(x, y, z) : louverDark(x, y, z);
          g.set(x, y, z, slat, 1);
          continue;
        }

        // Stone drum body & cornice molding
        let col = drumStone(x, y, z);
        if (my < 0.75) col = plinth(x, y, z);
        else if (my > 1.82) col = lightTrim(x, y, z);
        g.set(x, y, z, col, 1);
      }
    }
  }

  // Interior dark backing floor inside drum so louvers read with deep shadow
  m.boxM(-1.9, 0.45, -1.9, 1.9, 1.85, 1.9, 0x2d2824, 1);
}

function buildVerdigrisRoofAndWeathervane(g, m, vs, lod) {
  const copperMain = paint('tile', 0x457f6d);
  const copperLight = paint('tile', 0x5d9c86);
  const copperDeep = paint('tile', 0x305e50);
  const brass = paint('metal', 0xd4a442);
  const brightBrass = 0xf2d174;

  // 1. Patinated verdigris-copper pitched pavilion roof (Y = 2.0..3.35m)
  const yStart = m.gy(2.0);
  const yPeak = m.gy(3.35);
  for (let y = yStart; y <= yPeak; y += 1) {
    const t = (y - yStart) / Math.max(1, yPeak - yStart);
    // Slight graceful concave sweep from eave (r = 2.75m) up to crown cap (r = 0.35m)
    const r = 2.75 * Math.pow(1 - t, 1.18) + 0.32 * t;
    const innerR = Math.max(0, r - Math.max(0.28, vs * 1.4));
    for (let z = 0; z < g.dimZ; z += 1) {
      const mz = z * vs - 4.0;
      for (let x = 0; x < g.dimX; x += 1) {
        const mx = x * vs - 4.0;
        const od = octDist(mx, mz);
        if (od > r || od < innerR) continue;

        // Brass standing-seam hip ribs along the 8 octagonal corners
        const ax = Math.abs(mx);
        const az = Math.abs(mz);
        const ratio = Math.min(ax, az) / Math.max(0.01, Math.max(ax, az));
        const onHipRib = Math.abs(ratio - 0.4142) < (lod === 2 ? 0.16 : 0.085) && od > r - Math.max(0.22, vs * 1.2);

        if (onHipRib || y === yStart) {
          g.set(x, y, z, onHipRib ? brass(x, y, z) : copperDeep(x, y, z), onHipRib ? 'hammered_brass' : 'glazed_ceramic');
          continue;
        }

        // Patinated verdigris standing-seam copper panels
        const seam = Math.abs(Math.sin((mx + mz) * 4.2)) > 0.88;
        const col = t > 0.65 || seam ? copperLight(x, y, z) : t < 0.2 ? copperDeep(x, y, z) : copperMain(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Gilded bronze crown finial & lightning-rod weathervane reaching Y = 4.0m
  m.boxM(-0.35, 3.25, -0.35, 0.35, 3.45, 0.35, brass, 'hammered_brass');
  m.boxM(-0.22, 3.45, -0.22, 0.22, 3.6, 0.22, brightBrass, 'hammered_brass');
  // Central gilded lightning mast strictly touching Y = 4.0m
  m.boxM(-0.08, 3.5, -0.08, 0.08, 4.0, 0.08, brightBrass, 'hammered_brass');

  // Cardinal compass cross-arms at Y = 3.65m
  m.boxM(-0.55, 3.65, -0.05, 0.55, 3.7, 0.05, brass, 'hammered_brass');
  m.boxM(-0.05, 3.65, -0.55, 0.05, 3.7, 0.55, brass, 'hammered_brass');

  // Directional gilded weathervane arrow & swallowtail pennant at Y = 3.8..3.95m
  m.boxM(-0.65, 3.82, -0.05, 0.65, 3.9, 0.05, brightBrass, 'hammered_brass');
  if (lod <= 1) {
    // Arrowhead (+X) and swallowtail vane (-X)
    m.boxM(0.45, 3.76, -0.05, 0.6, 3.95, 0.05, brightBrass, 'hammered_brass');
    m.boxM(-0.7, 3.74, -0.05, -0.35, 3.96, 0.05, brass, 'hammered_brass');
  }
}

function buildLod2Crown(g) {
  // Single-channel, 0.25m-aligned crown shell (32x16x32 -> exact 8m x 4m x 8m)
  const vs = 0.25;
  const toIdx = (m) => Math.round((m + 4.0) / vs);
  const toY = (m) => Math.round(m / vs);
  const fill = (x0, y0, z0, x1, y1, z1, col) => {
    const ix0 = Math.max(0, toIdx(x0));
    const ix1 = Math.min(g.dimX - 1, toIdx(x1) - 1);
    const iy0 = Math.max(0, toY(y0));
    const iy1 = Math.min(g.dimY - 1, toY(y1) - 1);
    const iz0 = Math.max(0, toIdx(z0));
    const iz1 = Math.min(g.dimZ - 1, toIdx(z1) - 1);
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.box(ix0, iy0, iz0, ix1, iy1, iz1, col, 1);
  };

  // Grounded stone cornice plinth & solid -Y stair-core roof cap collar (y = 0..0.50m)
  fill(-4.0, 0.0, -4.0, 4.0, 0.25, 4.0, 0xa89f90);
  fill(-4.0, 0.25, -4.0, 4.0, 0.5, 4.0, 0xc2b8a6);
  fill(-1.5, 0.0, -1.5, 1.5, 0.25, 1.5, 0x615e5a);
  fill(-3.5, 0.25, -3.5, 3.5, 0.5, 3.5, 0x7e7a72);

  // Perimeter stone parapet wall & coping cap (0.50m thick, y = 0.50..1.00m)
  fill(-4.0, 0.5, -4.0, 4.0, 0.75, -3.5, 0xa89f90);
  fill(-4.0, 0.5, 3.5, 4.0, 0.75, 4.0, 0xa89f90);
  fill(-4.0, 0.5, -4.0, -3.5, 0.75, 4.0, 0xa89f90);
  fill(3.5, 0.5, -4.0, 4.0, 0.75, 4.0, 0xa89f90);
  fill(-4.0, 0.75, -4.0, 4.0, 1.0, -3.5, 0xc2b8a6);
  fill(-4.0, 0.75, 3.5, 4.0, 1.0, 4.0, 0xc2b8a6);
  fill(-4.0, 0.75, -4.0, -3.5, 1.0, 4.0, 0xc2b8a6);
  fill(3.5, 0.75, -4.0, 4.0, 1.0, 4.0, 0xc2b8a6);

  // Four corner stone piers (0.75m x 0.75m) with brass finial caps (y = 0.50..1.50m)
  for (const [x0, x1, fx0, fx1] of [[-4.0, -3.25, -3.75, -3.5], [3.25, 4.0, 3.5, 3.75]]) {
    for (const [z0, z1, fz0, fz1] of [[-4.0, -3.25, -3.75, -3.5], [3.25, 4.0, 3.5, 3.75]]) {
      fill(x0, 0.5, z0, x1, 1.25, z1, 0xc2b8a6);
      fill(fx0, 1.25, fz0, fx1, 1.5, fz1, 0xf0cf70);
    }
  }

  // Central octagonal stone lantern drum (y = 0.50..2.00m) with cardinal dark louver bands
  for (let y = 2; y < 8; y += 1) {
    const my = (y + 0.5) * vs;
    const maxR = y === 2 ? 2.5 : y === 7 ? 2.55 : 2.35;
    for (let z = 0; z < g.dimZ; z += 1) {
      const mz = (z + 0.5) * vs - 4.0;
      for (let x = 0; x < g.dimX; x += 1) {
        const mx = (x + 0.5) * vs - 4.0;
        const od = octDist(mx, mz);
        if (od > maxR) continue;
        const inLouver = y >= 4 && y <= 6 && od > 1.95 && (
          (Math.abs(mx) <= 0.65 && Math.abs(mz) >= 2.0) ||
          (Math.abs(mz) <= 0.65 && Math.abs(mx) >= 2.0)
        );
        const col = inLouver ? 0x331f13 : my < 0.75 ? 0x6e6a63 : y === 7 ? 0xd1c7b4 : 0xb5ab9a;
        g.set(x, y, z, col, 1);
      }
    }
  }

  // Concave patinated verdigris-copper pitched pavilion roof (y = 2.00..3.25m) with brass ribs
  for (let y = 8; y <= 12; y += 1) {
    const t = (y - 8) / 4;
    const r = 2.7 * Math.pow(1 - t, 1.15) + 0.45 * t;
    for (let z = 0; z < g.dimZ; z += 1) {
      const mz = (z + 0.5) * vs - 4.0;
      for (let x = 0; x < g.dimX; x += 1) {
        const mx = (x + 0.5) * vs - 4.0;
        const od = octDist(mx, mz);
        if (od > r) continue;
        const ax = Math.abs(mx);
        const az = Math.abs(mz);
        const ratio = Math.min(ax, az) / Math.max(0.01, Math.max(ax, az));
        const onHip = Math.abs(ratio - 0.4142) < 0.14 && od > r - 0.35;
        const col = onHip ? 0xd4a442 : y === 8 ? 0x305e50 : t > 0.65 ? 0x5d9c86 : 0x457f6d;
        g.set(x, y, z, col, 1);
      }
    }
  }

  // Gilded finial, cardinal cross-arms & lightning-rod weathervane touching y = 4.0m
  fill(-0.25, 3.25, -0.25, 0.25, 4.0, 0.25, 0xf2d174);
  fill(-0.5, 3.5, -0.25, 0.5, 3.75, 0.25, 0xd4a442);
  fill(-0.25, 3.5, -0.5, 0.25, 3.75, 0.5, 0xd4a442);
}

function buildCrown(options = {}) {
  const lod = Math.max(0, Math.min(2, Math.floor(Number(options?.lodLevel ?? options?.lod ?? 0) || 0)));
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = grid(dimX, dimY, dimZ, vs);

  if (lod === 2) {
    buildLod2Crown(g);
  } else {
    const m = createMapper(g, vs);
    buildCorniceAndParapet(g, m, vs, lod);
    buildOctagonalDrum(g, m, vs, lod);
    buildVerdigrisRoofAndWeathervane(g, m, vs, lod);
  }

  if (lod === 0) {
    const proxy = {
      dimX: g.dimX,
      dimY: g.dimY,
      dimZ: g.dimZ,
      box(ax, ay, az, bx, by, bz, col) {
        const x0 = Math.max(0, Math.min(ax, bx));
        const x1 = Math.min(g.dimX - 1, Math.max(ax, bx));
        const y0 = Math.max(0, Math.min(ay, by));
        const y1 = Math.min(g.dimY - 1, Math.max(ay, by));
        const z0 = Math.max(0, Math.min(az, bz));
        const z1 = Math.min(g.dimZ - 1, Math.max(az, bz));
        for (let y = y0; y <= y1; y += 1) {
          for (let z = z0; z <= z1; z += 1) {
            for (let x = x0; x <= x1; x += 1) {
              if (g.get(x, y, z) !== 0) g.set(x, y, z, col, 1);
            }
          }
        }
      },
    };
    const stamp = wallFrame(proxy, 'rear', 18);
    steppedPier(stamp, {
      center: 40,
      base: 4,
      spring: 18,
      half: 2,
      stone: 0xb5ab9a,
      trim: 0xd1c7b4,
    });
  }

  options?.inspectGrid?.(g, 'root');
  const handle = buildCraftAssetHandle(MODULE_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = COMPLEX_META;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

export default Object.freeze({
  id: MODULE_ID,
  name: '庭院旅馆角塔屋冠跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  interactionSockets,
  atomicSpec,
  roomKit,
  build: buildCrown,
});
