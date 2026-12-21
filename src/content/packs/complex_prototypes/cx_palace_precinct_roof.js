/**
 * @file src/content/packs/complex_prototypes/cx_palace_precinct_roof.js
 * Palace Precinct Main Hall Glazed Roof Ridge Bay (Skill 19 complex architecture prototype).
 * 8m x 4m x 8m upper sanctum roof-cap module: grounded stone-and-timber dougong bracket
 * seat with flying rafters (bufMinY = 0), walkable east/west slate eave drainage gutters,
 * double-pitched concave deep-cyan glazed & slate barrel-tile roof slopes, vermilion
 * gable bargeboards, and central gilded + deep-ochre carved stone main ridge with
 * twin chiwen dragon finials and central lotus spire reaching 4.0m.
 * Builds 3 true resolution LODs via options.lod (0.10m / 0.20m / 0.25m).
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const MODULE_ID = 'cx_palace_precinct_roof';

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_roof_ridge_finial',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 3.25, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 3.45, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1, y: 3.15, z: 0.0 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_roof_eave_gutter_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.65, y: 1.16, z: -1.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.65, y: 1.16, z: 0.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 3.65, y: 1.16, z: 1.0 }), yaw: Math.PI }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_roof_ridge_finial', kind: 'clue', socket: 'sock_roof_ridge_finial', at: Object.freeze([0.0, 3.7, 0.0]) }),
    Object.freeze({
      id: 'port_roof_eave_gutter_east',
      kind: 'surface',
      socket: 'sock_roof_eave_gutter_east',
      at: Object.freeze([3.65, 1.16, 0.0]),
      accepts: Object.freeze(['tool']),
      clearanceM: Object.freeze([0.4, 0.4, 0.4]),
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
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.5 }),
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
  planId: 'palace_precinct',
  revision: 1,
  moduleId: 'roof',
  interfaceId: 'roof',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '-Y',
      centerM: Object.freeze([0, 0, 0]),
      widthM: 6.0,
      heightM: 0.4,
      role: 'sanctum_roof_cap',
    }),
  ]),
  walkSurfaces: Object.freeze(['roof_eave_gutter']),
});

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

function roofSurfaceY(absX) {
  const t = Math.min(1.0, Math.max(0.0, absX / 4.0));
  return 1.24 + 2.02 * Math.pow(1.0 - t, 1.26);
}

function buildEaveSeatAndBrackets(g, m, lod) {
  const stonePlinth = paint('ashlar', 0x8c8478);
  const stoneLight = paint('ashlar', 0xbab09e);
  const vermilion = paint('timber', 0x8b2820);
  const timberDark = paint('timber', 0x4d3124);
  const timberOchre = paint('timber', 0xa6743c);
  const slateGutter = paint('ashlar', 0x434c54);
  const brassCap = paint('metal', 0xc89e44);
  const cyanAccent = paint('glaze', 0x265966);

  // Grounded stone-and-timber sanctum cap base ring (gy = 0 => bufMinY === 0)
  m.boxM(-3.3, 0.0, -3.5, 3.3, 0.42, 3.5, stonePlinth, 1);
  m.clearM(-2.5, 0.0, -2.7, 2.5, 0.25, 2.7);
  // Coffered timber ceiling slab above the -Y sanctum roof-cap portal
  m.boxM(-2.6, 0.25, -2.8, 2.6, 0.48, 2.8, timberDark, 1);

  // Vermilion architrave beam & stepped stone-carved dougong bracket frieze (Y = 0.42..1.04m)
  m.boxM(-3.45, 0.42, -3.65, 3.45, 0.68, 3.65, vermilion, 1);
  m.boxM(-3.68, 0.68, -3.82, 3.68, 0.92, 3.82, stoneLight, 1);
  // Hollow out central attic volume above ceiling slab to save vertices
  m.clearM(-2.7, 0.48, -3.1, 2.7, 1.05, 3.1);

  // Rhythmically spaced dougong bracket clusters & flying rafters along East/West eaves
  const bracketZs = lod === 2 ? [-3.4, -1.7, 0.0, 1.7, 3.4] : [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5];
  for (const side of [-1, 1]) {
    for (const bz of bracketZs) {
      const bx0 = side > 0 ? 3.35 : -3.96;
      const bx1 = side > 0 ? 3.96 : -3.35;
      m.boxM(bx0, 0.56, bz - 0.16, bx1, 0.78, bz + 0.16, stoneLight, 1);
      m.boxM(bx0, 0.78, bz - 0.2, bx1, 0.98, bz + 0.2, timberOchre, 1);
      const rx0 = side > 0 ? 3.55 : -4.0;
      const rx1 = side > 0 ? 4.0 : -3.55;
      m.boxM(rx0, 0.96, bz - 0.12, rx1, 1.12, bz + 0.12, timberDark, 1);
      const cx0 = side > 0 ? 3.9 : -4.0;
      const cx1 = side > 0 ? 4.0 : -3.9;
      m.boxM(cx0, 0.98, bz - 0.1, cx1, 1.1, bz + 0.1, brassCap, lod === 2 ? 1 : 'hammered_brass');
    }

    // Walkable East/West slate eave drainage gutters (Y = 1.04..1.24m)
    const gx0 = side > 0 ? 3.38 : -3.96;
    const gx1 = side > 0 ? 3.96 : -3.38;
    m.boxM(gx0, 1.04, -4.0, gx1, 1.16, 4.0, slateGutter, 1);
    // Low upturned outer drip curb along X = ±4.0
    const curb0 = side > 0 ? 3.86 : -4.0;
    const curb1 = side > 0 ? 4.0 : -3.86;
    m.boxM(curb0, 1.14, -4.0, curb1, 1.28, 4.0, cyanAccent, lod === 2 ? 1 : 'glazed_ceramic');
  }

  // North/South gable end vermilion & ochre fascia plates (山墙博风板)
  for (const zSide of [-1, 1]) {
    const gz0 = zSide > 0 ? 3.45 : -3.72;
    const gz1 = zSide > 0 ? 3.72 : -3.45;
    for (let xi = -3.2; xi <= 3.2; xi += 0.4) {
      const topY = roofSurfaceY(Math.abs(xi)) - 0.14;
      if (topY > 1.05) {
        m.boxM(xi - 0.2, 0.92, gz0, xi + 0.2, topY, gz1, vermilion, 1);
      }
    }
    // Carved ochre gable medallion (悬鱼) beneath ridge
    const fz0 = zSide > 0 ? 3.65 : -3.92;
    const fz1 = zSide > 0 ? 3.92 : -3.65;
    m.boxM(-0.42, 2.2, fz0, 0.42, 2.95, fz1, timberOchre, 1);
    m.boxM(-0.22, 2.4, fz0, 0.22, 2.8, fz1, brassCap, lod === 2 ? 1 : 'hammered_brass');
  }
}

function buildGlazedRoofSlopes(g, m, vs, lod) {
  const cyanDeep = 0x1e4a57;
  const cyanMid = 0x28606e;
  const cyanLight = 0x357685;
  const slatePan = 0x374550;
  const slateLight = 0x455460;
  const goldTrim = 0xc99638;
  const brassOrn = paint('metal', 0xd1a648);
  const goldGlaze = paint('glaze', 0xc79538);

  const zStart = m.gz(-4.0);
  const zEnd = m.gz(4.0);
  const xStart = m.gx(-4.0);
  const xEnd = m.gx(4.0);

  for (let x = xStart; x <= xEnd; x += 1) {
    const mx = x * vs - 4.0;
    const absX = Math.abs(mx);
    const yBaseM = roofSurfaceY(absX);
    const yBase = m.gy(yBaseM);
    const yUnder = Math.max(m.gy(1.05), yBase - 1);
    const courseBand = Math.floor(absX / 0.8) % 2;

    for (let z = zStart; z <= zEnd; z += 1) {
      const mz = z * vs - 4.0;
      const absZ = Math.abs(mz);

      // Barrel-tile ribbing pitch along Z (every 0.65m) for clean greedy meshing
      const ribPhase = ((mz + 4.0) % 0.65 + 0.65) % 0.65;
      const isBarrelRib = ribPhase < 0.22;
      const isGableVerge = absZ >= 3.68;
      const isEaveEdge = absX >= 3.74;

      // Structural under-deck course
      g.set(x, yUnder, z, slatePan, 1);

      // Main visible roof surface
      if (isGableVerge || isEaveEdge) {
        const col = (isGableVerge && isEaveEdge) ? goldTrim : cyanLight;
        g.set(x, yBase, z, col, lod === 2 ? 1 : 'glazed_ceramic');
        if (isGableVerge && yBase + 1 < g.dimY) {
          if (lod <= 1) g.set(x, yBase + 1, z, goldTrim, lod === 2 ? 1 : 'glazed_ceramic');
        }
      } else if (isBarrelRib) {
        const col = courseBand === 0 ? cyanLight : cyanMid;
        g.set(x, yBase, z, col, lod === 2 ? 1 : 'glazed_ceramic');
      } else {
        const col = courseBand === 0 ? slatePan : slateLight;
        g.set(x, yBase, z, col, 1);
      }
    }
  }

  // Four corner upturned eave ridge ornaments (垂脊仙人走兽)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * 3.72;
      const cz = sz * 3.72;
      m.boxM(cx - 0.18, 1.32, cz - 0.18, cx + 0.18, 1.56, cz + 0.18, goldGlaze, lod === 2 ? 1 : 'glazed_ceramic');
      m.boxM(cx - 0.12, 1.56, cz - 0.12, cx + 0.12, 1.76, cz + 0.12, brassOrn, lod === 2 ? 1 : 'hammered_brass');
    }
  }
}

function buildMainRidgeAndChiwen(g, m, lod) {
  const ochreDark = paint('ashlar', 0x7a482d);
  const ochreMid = paint('ashlar', 0x995e3a);
  const ochreLight = paint('ashlar', 0xb87b4b);
  const cyanFrieze = paint('glaze', 0x2c6878);
  const goldGlaze = paint('glaze', 0xd19f3a);
  const brassBright = paint('metal', 0xdab04c);
  const bronzeDark = paint('metal', 0x5c4f38);

  // Continuous stepped deep-ochre carved stone main ridge (正脊, Z = -3.95..+3.95)
  m.boxM(-0.42, 3.16, -3.95, 0.42, 3.36, 3.95, ochreDark, 1);
  m.boxM(-0.32, 3.36, -3.9, 0.32, 3.54, 3.9, cyanFrieze, lod === 2 ? 1 : 'glazed_ceramic');
  m.boxM(-0.36, 3.54, -3.95, 0.36, 3.68, 3.95, ochreMid, 1);
  // Gilded brass top crest rail along main ridge
  m.boxM(-0.18, 3.68, -3.85, 0.18, 3.78, 3.85, brassBright, lod === 2 ? 1 : 'hammered_brass');

  // Decorative carved ridge medallions along Z
  if (lod <= 1) {
    for (const rz of [-2.4, -1.2, 1.2, 2.4]) {
      m.boxM(-0.36, 3.36, rz - 0.22, 0.36, 3.54, rz + 0.22, goldGlaze, lod === 2 ? 1 : 'glazed_ceramic');
      m.boxM(-0.22, 3.74, rz - 0.12, 0.22, 3.88, rz + 0.12, brassBright, lod === 2 ? 1 : 'hammered_brass');
    }
  }

  // Central gilded imperial lotus ridge finial (正脊宝顶) reaching Y = 4.0m
  m.boxM(-0.32, 3.56, -0.32, 0.32, 3.76, 0.32, ochreLight, 1);
  m.boxM(-0.24, 3.76, -0.24, 0.24, 3.9, 0.24, cyanFrieze, lod === 2 ? 1 : 'glazed_ceramic');
  m.boxM(-0.14, 3.88, -0.14, 0.14, 4.0, 0.14, brassBright, lod === 2 ? 1 : 'hammered_brass');

  // Twin monumental Chiwen dragon-tail finials (龙吻 / 鸱吻) at Z = ±3.58m reaching Y = 4.0m
  for (const zSide of [-1, 1]) {
    const cz = zSide * 3.58;
    m.boxM(-0.38, 3.22, cz - 0.36, 0.38, 3.62, cz + 0.36, ochreMid, 1);
    m.boxM(-0.28, 3.58, cz - 0.26, 0.28, 3.86, cz + 0.26, ochreLight, 1);
    m.boxM(-0.32, 3.62, cz - 0.14, 0.32, 3.8, cz + 0.14, cyanFrieze, lod === 2 ? 1 : 'glazed_ceramic');
    const tailZ = cz - zSide * 0.14;
    m.boxM(-0.2, 3.84, tailZ - 0.18, 0.2, 4.0, tailZ + 0.18, brassBright, lod === 2 ? 1 : 'hammered_brass');
    const finZ = cz + zSide * 0.22;
    m.boxM(-0.14, 3.66, finZ - 0.1, 0.14, 3.94, finZ + 0.1, bronzeDark, lod === 2 ? 1 : 'hammered_brass');
  }
}

function buildRoofLod2(g, vs) {
  // Half-open 0.25m-aligned helper for lean 32x16x32 LOD2 silhouette (exact 8x4x8m, bufMinY === 0).
  const toX = (mx) => Math.max(0, Math.min(g.dimX, Math.round((mx + 4.0) / vs)));
  const toY = (my) => Math.max(0, Math.min(g.dimY, Math.round(my / vs)));
  const toZ = (mz) => Math.max(0, Math.min(g.dimZ, Math.round((mz + 4.0) / vs)));
  const fill = (x0, y0, z0, x1, y1, z1, col) => {
    const ix0 = toX(x0);
    const ix1 = toX(x1) - 1;
    const iy0 = toY(y0);
    const iy1 = toY(y1) - 1;
    const iz0 = toZ(z0);
    const iz1 = toZ(z1) - 1;
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.box(ix0, iy0, iz0, ix1, iy1, iz1, col, 1);
  };
  const clear = (x0, y0, z0, x1, y1, z1) => {
    const ix0 = toX(x0);
    const ix1 = toX(x1) - 1;
    const iy0 = toY(y0);
    const iy1 = toY(y1) - 1;
    const iz0 = toZ(z0);
    const iz1 = toZ(z1) - 1;
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
  };

  // Grounded stone base ring & open -Y sanctum_roof_cap portal (5.0m x 5.5m = 27.5m^2)
  fill(-3.25, 0.0, -3.5, 3.25, 0.5, 3.5, 0x8c8478);
  clear(-2.5, 0.0, -2.75, 2.5, 0.25, 2.75);

  // Solid far-LOD frieze & eave skirt reaching exact +/-4.0m in X and Z (no hidden interior faces)
  fill(-3.5, 0.5, -3.75, 3.5, 1.0, 3.75, 0x8b2820);
  fill(-4.0, 1.0, -4.0, 4.0, 1.25, 4.0, 0x434c54);

  // Stepped solid double-pitched glazed cyan & slate roof silhouette (0.25m rise keeps slopes walkable)
  const tiers = [
    [1.25, 1.5, 4.0, 0x357685],
    [1.5, 1.75, 3.25, 0x28606e],
    [1.75, 2.0, 2.75, 0x28606e],
    [2.0, 2.25, 2.25, 0x374550],
    [2.25, 2.5, 1.75, 0x374550],
    [2.5, 2.75, 1.25, 0x28606e],
    [2.75, 3.0, 1.0, 0x28606e],
    [3.0, 3.25, 0.75, 0x357685],
  ];
  for (const [y0, y1, halfX, col] of tiers) {
    fill(-halfX, y0, -4.0, halfX, y1, 4.0, col);
  }

  // Carved ochre main ridge, central lotus finial & twin chiwen finials reaching exact y = 4.0m
  fill(-0.25, 3.25, -4.0, 0.25, 3.75, 4.0, 0x995e3a);
  fill(-0.25, 3.75, -0.25, 0.25, 4.0, 0.25, 0xdab04c);
  fill(-0.25, 3.75, -3.75, 0.25, 4.0, -3.25, 0xdab04c);
  fill(-0.25, 3.75, 3.25, 0.25, 4.0, 3.75, 0xdab04c);
}

function buildRoofGrid(lodLevel) {
  const lod = lodLevel >= 2 ? 2 : lodLevel >= 1 ? 1 : 0;
  const vs = lod === 2 ? 0.25 : lod === 1 ? 0.2 : 0.1;
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = grid(dimX, dimY, dimZ, vs);

  if (lod === 2) {
    buildRoofLod2(g, vs);
    return g;
  }

  const m = createMapper(g, vs);

  buildEaveSeatAndBrackets(g, m, lod);
  buildGlazedRoofSlopes(g, m, vs, lod);
  buildMainRidgeAndChiwen(g, m, lod);

  return g;
}

export default Object.freeze({
  id: MODULE_ID,
  name: '宫城正殿琉璃正脊跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  interactionSockets,
  atomicSpec,
  roomKit,
  build(options = {}) {
    const rawLod = options?.lod ?? options?.lodLevel ?? 0;
    const lod = Number.isFinite(rawLod) ? (rawLod >= 2 ? 2 : rawLod >= 1 ? 1 : 0) : 0;
    const g = buildRoofGrid(lod);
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
      const stamp = wallFrame(proxy, 'rear', 6);
      steppedPier(stamp, {
        center: 40,
        base: 9,
        spring: 28,
        half: 2,
        stone: 0x8b2820,
        trim: 0xa6743c,
      });
    }
    options?.inspectGrid?.(g, 'root');
    // Grid is already built at exact target LOD resolution
    const handle = buildCraftAssetHandle(MODULE_ID, g, { lodLevel: 0 });
    handle.groundOffsetY = 0;
    handle.complexMeta = COMPLEX_META;
    handle.interactionSockets = interactionSockets;
    handle.atomicSpec = atomicSpec;
    handle.roomKit = roomKit;
    return handle;
  },
});
