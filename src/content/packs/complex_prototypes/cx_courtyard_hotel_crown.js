/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_crown.js
 * Courtyard Hotel Corner Tower Crown Bay (Skill 19 complex architecture prototype).
 * 8m x 4m x 8m skyline cap atop the 18-story corner stair core: grounded stone
 * cornice plinth and balustraded parapet walk deck with corner brass finials
 * (bufMinY = 0), central octagonal stone lantern drum with recessed timber louvered
 * ventilation windows, patinated verdigris-copper pitched pavilion roof with brass
 * ridge ribs, and a gilded lightning-rod weathervane reaching 4.0m.
 * Builds 3 true resolution LODs (0.1m / 0.2m / 0.4m).
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';

const MODULE_ID = 'cx_courtyard_hotel_crown';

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

function buildCrown(options = {}) {
  const lod = Math.max(0, Math.min(2, Math.floor(Number(options.lodLevel ?? options.lod ?? 0) || 0)));
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.4;
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = grid(dimX, dimY, dimZ, Math.min(0.25, vs));
  // Preserve true 0.4m voxel size for LOD2 (20x10x20 -> exact 8m x 4m x 8m)
  g.voxelSizeMeters = vs;

  const m = createMapper(g, vs);
  buildCorniceAndParapet(g, m, vs, lod);
  buildOctagonalDrum(g, m, vs, lod);
  buildVerdigrisRoofAndWeathervane(g, m, vs, lod);

  options.inspectGrid?.(g, `lod${lod}`);
  const handle = buildCraftAssetHandle(MODULE_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = COMPLEX_META;
  handle.kineticParts = [];
  return handle;
}

export default Object.freeze({
  id: MODULE_ID,
  name: '庭院旅馆角塔屋冠跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  build: buildCrown,
});
