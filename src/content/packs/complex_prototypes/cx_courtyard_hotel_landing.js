/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_landing.js
 * Courtyard Hotel Stair Landing Bay (Skill 19 complex architecture prototype).
 * 8m x 4m x 8m enclosed stair-to-corridor transfer landing: grounded stone slab
 * with patterned glazed stone-tile floor (bufMinY = 0), arched -Z stair-link portal
 * (2.2m x 2.6m) and symmetric -X / +X corridor turn-link passages (3.0m x 2.8m)
 * supporting all four hotel corners, wall-mounted timber floor-directory plaques
 * with brass lettering, bronze wall sconces, waiting stone bench with woven cushion,
 * and walnut console table with celadon vase.
 * Builds 3 true resolution LODs (0.1m / 0.2m / 0.4m).
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';

const MODULE_ID = 'cx_courtyard_hotel_landing';

const COMPLEX_META = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'landing',
  interfaceId: 'landing',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.3, -4]),
      widthM: 2.2,
      heightM: 2.6,
      role: 'stair_link',
    }),
    Object.freeze({
      face: '+X',
      centerM: Object.freeze([4, 1.4, 0]),
      widthM: 3.0,
      heightM: 2.8,
      role: 'turn_link',
    }),
    Object.freeze({
      face: '-X',
      centerM: Object.freeze([-4, 1.4, 0]),
      widthM: 3.0,
      heightM: 2.8,
      role: 'turn_link',
    }),
  ]),
  walkSurfaces: Object.freeze(['landing_stone_floor']),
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

function buildPatternedFloor(g, m, vs, lod) {
  const baseStone = paint('ashlar', 0x7a766e);
  const slateTile = paint('glaze', 0x565d66);
  const creamTile = paint('glaze', 0xe8e1d3);
  const sandTile = paint('glaze', 0xd1c1a3);
  const terraTile = paint('glaze', 0x9c4632);

  // Solid grounded structural floor slab across full 8m x 8m footprint (gy = 0, bufMinY = 0)
  m.boxM(-4.0, 0.0, -4.0, 4.0, 0.2, 4.0, baseStone, 1);

  // Patterned stone-tile floor at Y = 0.2m
  const yFloor = m.gy(0.2);
  const x0 = m.gx(-3.9);
  const x1 = m.gx(3.9);
  const z0 = m.gz(-3.9);
  const z1 = m.gz(3.5);

  for (let z = z0; z <= z1; z += 1) {
    const mz = z * vs - 4.0;
    for (let x = x0; x <= x1; x += 1) {
      const mx = x * vs - 4.0;
      const absX = Math.abs(mx);
      const absZ = Math.abs(mz);
      const rad = Math.hypot(mx, mz);
      let col;
      if (absX > 3.1 || absZ > 3.1) {
        col = slateTile(x, yFloor, z);
      } else if (absX > 2.85 || absZ > 2.85) {
        col = terraTile(x, yFloor, z);
      } else if (rad < 1.1) {
        if (rad < 0.42) col = terraTile(x, yFloor, z);
        else if (rad < 0.85) col = (Math.abs(absX - absZ) < 0.24) ? slateTile(x, yFloor, z) : creamTile(x, yFloor, z);
        else col = slateTile(x, yFloor, z);
      } else {
        const u = Math.floor((mx + mz) / 0.75);
        const v = Math.floor((mx - mz) / 0.75);
        col = ((u + v) & 1) === 0 ? creamTile(x, yFloor, z) : sandTile(x, yFloor, z);
      }
      g.set(x, yFloor, z, col, 'glazed_ceramic');
    }
  }

  // Subtle brass floor threshold strips at all three portal transitions (LOD0/LOD1)
  if (lod <= 1) {
    m.boxM(-1.1, 0.2, -3.5, 1.1, 0.2, -3.4, 0xcf9f42, 'hammered_brass');
    m.boxM(3.4, 0.2, -1.5, 3.5, 0.2, 1.5, 0xcf9f42, 'hammered_brass');
    m.boxM(-3.5, 0.2, -1.5, -3.4, 0.2, 1.5, 0xcf9f42, 'hammered_brass');
  }
}

function buildWallsCeilingAndPortals(g, m, lod) {
  const stone = paint('ashlar', 0x999184);
  const darkStone = paint('ashlar', 0x706a61);
  const plaster = paint('plaster', 0xe2d6c0);
  const interiorWall = paint('plaster', 0xebe3d3);
  const walnut = paint('timber', 0x56341e);
  const darkWalnut = paint('timber', 0x3d2213);
  const bronze = paint('metal', 0xb88b3b);
  const warmLantern = 0xf5d478;

  // Perimeter structural walls (0.5m thick)
  // West (-X)
  m.boxM(-4.0, 0.2, -4.0, -3.5, 1.0, 4.0, darkStone, 1);
  m.boxM(-4.0, 1.0, -4.0, -3.5, 3.6, 4.0, plaster, 1);
  m.boxM(-4.0, 3.6, -4.0, -3.5, 4.0, 4.0, stone, 1);
  m.boxM(-3.5, 0.2, -3.5, -3.5, 1.2, 3.5, walnut, 1);
  m.boxM(-3.5, 1.2, -3.5, -3.5, 3.5, 3.5, interiorWall, 1);

  // East (+X)
  m.boxM(3.5, 0.2, -4.0, 4.0, 1.0, 4.0, darkStone, 1);
  m.boxM(3.5, 1.0, -4.0, 4.0, 3.6, 4.0, plaster, 1);
  m.boxM(3.5, 3.6, -4.0, 4.0, 4.0, 4.0, stone, 1);
  m.boxM(3.5, 0.2, -3.5, 3.5, 1.2, 3.5, walnut, 1);
  m.boxM(3.5, 1.2, -3.5, 3.5, 3.5, 3.5, interiorWall, 1);

  // North (-Z)
  m.boxM(-4.0, 0.2, -4.0, 4.0, 1.0, -3.5, darkStone, 1);
  m.boxM(-4.0, 1.0, -4.0, 4.0, 3.6, -3.5, plaster, 1);
  m.boxM(-4.0, 3.6, -4.0, 4.0, 4.0, -3.5, stone, 1);
  m.boxM(-3.5, 0.2, -3.5, 3.5, 1.2, -3.5, walnut, 1);
  m.boxM(-3.5, 1.2, -3.5, 3.5, 3.5, -3.5, interiorWall, 1);

  // South (+Z)
  m.boxM(-4.0, 0.2, 3.5, 4.0, 1.0, 4.0, darkStone, 1);
  m.boxM(-4.0, 1.0, 3.5, 4.0, 3.6, 4.0, plaster, 1);
  m.boxM(-4.0, 3.6, 3.5, 4.0, 4.0, 4.0, stone, 1);
  m.boxM(-3.5, 0.2, 3.5, 3.5, 1.2, 3.5, walnut, 1);
  m.boxM(-3.5, 1.2, 3.5, 3.5, 3.5, 3.5, interiorWall, 1);

  // Roof / floor-cap slab (Y = 3.7..4.0) so height reaches exactly 4.0m
  m.boxM(-4.0, 3.7, -4.0, 4.0, 4.0, 4.0, stone, 1);
  m.boxM(-3.4, 3.6, -3.4, 3.4, 3.7, 3.4, interiorWall, 1);

  // Coffered walnut ceiling beams & central bronze pendant lantern
  for (const p of [-1.6, 1.6]) {
    m.boxM(-3.5, 3.4, p - 0.15, 3.5, 3.7, p + 0.15, darkWalnut, 1);
    m.boxM(p - 0.15, 3.4, -3.5, p + 0.15, 3.7, 3.5, darkWalnut, 1);
  }
  m.boxM(-0.1, 3.25, -0.1, 0.1, 3.6, 0.1, bronze, 'hammered_brass');
  m.boxM(-0.35, 3.1, -0.35, 0.35, 3.25, 0.35, warmLantern, 'hammered_brass');
  m.boxM(-0.42, 3.25, -0.42, 0.42, 3.32, 0.42, bronze, 'hammered_brass');

  // 1. Carve -Z arched stair-link portal (width 2.2m: X in [-1.1, 1.1], height 2.6m: Y in [0.2, 2.7])
  m.clearM(-1.1, 0.3, -4.0, 1.1, 2.7, -3.3);
  for (const side of [-1, 1]) {
    m.boxM(side * 0.85, 2.45, -4.0, side * 1.1, 2.7, -3.5, stone, 1);
    m.boxM(side * 1.1, 0.2, -3.55, side * 1.3, 2.8, -3.35, walnut, 1);
  }
  m.boxM(-1.3, 2.7, -3.55, 1.3, 2.9, -3.35, walnut, 1);
  m.boxM(-0.2, 2.7, -4.0, 0.2, 3.0, -3.8, bronze, 'hammered_brass');

  // 2. Carve +X wide corridor turn-link passage (width 3.0m: Z in [-1.5, 1.5], height 2.8m: Y in [0.2, 2.9])
  m.clearM(3.3, 0.3, -1.5, 4.0, 2.9, 1.5);
  for (const side of [-1, 1]) {
    m.boxM(3.35, 0.2, side * 1.5, 3.65, 3.0, side * 1.75, walnut, 1);
  }
  m.boxM(3.35, 2.9, -1.75, 3.65, 3.15, 1.75, walnut, 1);

  // 3. Carve symmetric -X wide corridor turn-link passage (width 3.0m: Z in [-1.5, 1.5], height 2.8m: Y in [0.2, 2.9])
  m.clearM(-4.0, 0.3, -1.5, -3.3, 2.9, 1.5);
  for (const side of [-1, 1]) {
    m.boxM(-3.65, 0.2, side * 1.5, -3.35, 3.0, side * 1.75, walnut, 1);
  }
  m.boxM(-3.65, 2.9, -1.75, -3.35, 3.15, 1.75, walnut, 1);

  // Exterior shuttered window recess on South (+Z) wall for architectural continuity (LOD0/LOD1)
  if (lod <= 1) {
    m.boxM(-0.7, 1.3, 3.85, 0.7, 2.6, 4.0, walnut, 1);
    m.boxM(-0.55, 1.4, 3.8, 0.55, 2.5, 3.9, 0x3a4d5e, 'glazed_ceramic');
    m.boxM(-0.8, 1.2, 3.85, 0.8, 1.3, 4.0, stone, 1);
    m.boxM(-0.8, 2.6, 3.85, 0.8, 2.7, 4.0, stone, 1);
  }
}

function buildDirectoryPlaquesAndSconces(g, m, lod) {
  const plaqueFrame = paint('timber', 0x4a2a17);
  const plaqueBoard = paint('timber', 0x6e4326);
  const bronze = paint('metal', 0xba8d3c);
  const brightBrass = 0xf0cf70;
  const warmLantern = 0xf5d478;

  // 1. Primary floor-directory wooden plaque on South (+Z) interior wall (clear of -X/+X portals)
  m.boxM(-0.85, 1.6, 3.35, 0.85, 2.5, 3.5, plaqueFrame, 1);
  m.boxM(-0.7, 1.72, 3.32, 0.7, 2.38, 3.4, plaqueBoard, 1);
  m.boxM(-0.55, 2.2, 3.3, 0.55, 2.3, 3.32, brightBrass, 'hammered_brass');
  if (lod <= 1) {
    for (const ly of [2.0, 1.82]) {
      m.boxM(-0.5, ly, 3.3, 0.45, ly + 0.08, 3.32, bronze, 'hammered_brass');
    }
  }

  // 2. Secondary directional stair-floor plaque beside -Z stair arch (X = 1.6..2.6, Z = -3.45)
  m.boxM(1.6, 1.65, -3.5, 2.6, 2.35, -3.35, plaqueFrame, 1);
  m.boxM(1.72, 1.78, -3.4, 2.48, 2.22, -3.32, plaqueBoard, 1);
  m.boxM(1.85, 1.95, -3.32, 2.35, 2.08, -3.3, brightBrass, 'hammered_brass');

  // 3. Four bronze wall sconces flanking the South plaque and the -Z stair arch
  const sconces = [
    { x: -1.35, z: 3.4, dx: 0, dz: -0.18 },
    { x: 1.35, z: 3.4, dx: 0, dz: -0.18 },
    { x: -1.65, z: -3.4, dx: 0, dz: 0.18 },
    { x: 1.45, z: -3.4, dx: 0, dz: 0.18 },
  ];
  for (const sc of sconces) {
    m.boxM(sc.x - 0.1, 1.9, sc.z - 0.1, sc.x + 0.1, 2.35, sc.z + 0.1, bronze, 'hammered_brass');
    const lx = sc.x + sc.dx;
    const lz = sc.z + sc.dz;
    m.boxM(lx - 0.12, 2.1, lz - 0.12, lx + 0.12, 2.4, lz + 0.12, warmLantern, 'hammered_brass');
    m.boxM(lx - 0.15, 2.4, lz - 0.15, lx + 0.15, 2.48, lz + 0.15, bronze, 'hammered_brass');
  }
}

function buildLandingFurnishings(g, m, lod) {
  const carvedStone = paint('ashlar', 0xb8ae9c);
  const darkStone = paint('ashlar', 0x7c766d);
  const cushionRed = paint('silk', 0x91322b);
  const walnut = paint('timber', 0x54311c);
  const darkWalnut = paint('timber', 0x3b2112);
  const brass = paint('metal', 0xd4a444);
  const celadon = paint('glaze', 0x5c9684);
  const foliage = paint('fur', 0x367534);

  // 1. South-West corner waiting stone bench with crimson woven cushion (X = -2.7..-0.5, Z = 2.6..3.3)
  m.boxM(-2.5, 0.2, 2.65, -2.15, 0.65, 3.25, darkStone, 1);
  m.boxM(-1.05, 0.2, 2.65, -0.7, 0.65, 3.25, darkStone, 1);
  m.boxM(-2.7, 0.65, 2.55, -0.5, 0.82, 3.35, carvedStone, 1);
  m.boxM(-2.55, 0.82, 2.65, -0.65, 0.96, 3.25, cushionRed, 1);

  // Potted evergreen fern in far South-West corner (X = -3.3..-2.8, Z = 2.7..3.3)
  m.boxM(-3.3, 0.2, 2.7, -2.8, 0.78, 3.3, celadon, 'glazed_ceramic');
  m.boxM(-3.35, 0.78, 2.65, -2.75, 1.45, 3.35, foliage, 1);

  // 2. South-East corner walnut console table with celadon vase & brass candlesticks (X = 0.6..2.8, Z = 2.6..3.35)
  for (const lx of [0.75, 2.65]) {
    m.boxM(lx - 0.1, 0.2, 2.68, lx + 0.1, 1.05, 2.85, darkWalnut, 1);
    m.boxM(lx - 0.1, 0.2, 3.15, lx + 0.1, 1.05, 3.32, darkWalnut, 1);
  }
  m.boxM(0.75, 0.42, 2.75, 2.65, 0.5, 3.25, walnut, 1);
  m.boxM(0.65, 0.85, 2.65, 2.75, 1.05, 3.35, walnut, 1);
  m.boxM(0.55, 1.05, 2.55, 2.85, 1.15, 3.4, darkWalnut, 1);
  if (lod <= 1) {
    m.boxM(1.1, 0.92, 2.62, 1.3, 0.98, 2.65, brass, 'hammered_brass');
    m.boxM(2.1, 0.92, 2.62, 2.3, 0.98, 2.65, brass, 'hammered_brass');
  }

  m.boxM(1.5, 1.15, 2.8, 1.9, 1.55, 3.2, celadon, 'glazed_ceramic');
  m.boxM(1.6, 1.55, 2.9, 1.8, 1.75, 3.1, celadon, 'glazed_ceramic');
  if (lod === 0) {
    m.boxM(1.55, 1.75, 2.85, 1.85, 2.0, 3.15, 0xe88ca5, 1);
    m.boxM(0.9, 1.15, 2.85, 1.08, 1.45, 3.05, brass, 'hammered_brass');
    m.boxM(2.2, 1.15, 2.8, 2.6, 1.28, 3.15, 0x2a4978, 1);
    m.boxM(2.25, 1.28, 2.85, 2.55, 1.36, 3.1, 0x8f322a, 1);
  }

  // 3. North-West corner ceramic umbrella crock (X = -3.3..-2.8, Z = -3.3..-2.8)
  m.boxM(-3.3, 0.2, -3.3, -2.8, 0.9, -2.8, 0x3b6378, 'glazed_ceramic');
}

function buildLanding(options = {}) {
  const lod = Math.max(0, Math.min(2, Math.floor(Number(options.lodLevel ?? options.lod ?? 0) || 0)));
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.4;
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = grid(dimX, dimY, dimZ, Math.min(0.25, vs));
  g.voxelSizeMeters = vs;

  const m = createMapper(g, vs);
  buildPatternedFloor(g, m, vs, lod);
  buildWallsCeilingAndPortals(g, m, lod);
  buildDirectoryPlaquesAndSconces(g, m, lod);
  buildLandingFurnishings(g, m, lod);

  options.inspectGrid?.(g, `lod${lod}`);
  const handle = buildCraftAssetHandle(MODULE_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = COMPLEX_META;
  handle.kineticParts = [];
  return handle;
}

export default Object.freeze({
  id: MODULE_ID,
  name: '庭院旅馆独立梯厅跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  build: buildLanding,
});
