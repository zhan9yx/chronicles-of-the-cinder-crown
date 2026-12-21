/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_landing.js
 * Courtyard Hotel Stair Landing Bay (Skill 19 complex architecture prototype).
 * 8m x 4m x 8m enclosed stair-to-corridor transfer landing: grounded stone slab
 * with patterned glazed stone-tile floor (bufMinY = 0), arched -Z stair-link portal
 * (2.2m x 2.6m) and symmetric -X / +X corridor turn-link passages (3.0m x 2.8m)
 * supporting all four hotel corners, wall-mounted timber floor-directory plaques
 * with brass lettering, bronze wall sconces, waiting stone bench with woven cushion,
 * and walnut console table with celadon vase.
 * Builds 3 true resolution LODs (0.10m / 0.20m / 0.25m).
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const MODULE_ID = 'cx_courtyard_hotel_landing';

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_landing_stair_link',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -3.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_landing_directory_plaque',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.1 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 1.9 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_landing_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0.2, z: 1.7 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0.2, z: 2.35 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0.2, z: 1.55 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_landing_console',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.7, y: 0.2, z: 1.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.7, y: 0.2, z: 2.35 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.7, y: 0.2, z: 1.65 }), yaw: Math.PI }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_landing_stair_link',
      kind: 'door',
      socket: 'sock_landing_stair_link',
      at: Object.freeze([0.0, 0.2, -3.5]),
    }),
    Object.freeze({
      id: 'port_landing_directory_plaque',
      kind: 'text',
      socket: 'sock_landing_directory_plaque',
      at: Object.freeze([0.0, 2.05, 3.25]),
    }),
    Object.freeze({
      id: 'port_landing_bench',
      kind: 'seat',
      socket: 'sock_landing_bench',
      at: Object.freeze([-1.6, 1.0, 2.95]),
    }),
    Object.freeze({
      id: 'port_landing_console',
      kind: 'surface',
      socket: 'sock_landing_console',
      at: Object.freeze([1.7, 1.2, 3.0]),
      accepts: Object.freeze(['vase', 'lantern', 'book']),
      clearanceM: Object.freeze([0.8, 0.8, 0.5]),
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
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'landing', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.5 }),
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

const LOD_VOXEL_SIZE_M = Object.freeze([0.1, 0.2, 0.25]);
const ROUND_EPS = 1e-9;

function createMapper(g, vs) {
  const toX = (mx) => Math.max(0, Math.min(g.dimX, Math.round((mx + 4.0) / vs + ROUND_EPS)));
  const toY = (my) => Math.max(0, Math.min(g.dimY, Math.round(my / vs + ROUND_EPS)));
  const toZ = (mz) => Math.max(0, Math.min(g.dimZ, Math.round((mz + 4.0) / vs + ROUND_EPS)));

  const boxM = (x0, y0, z0, x1, y1, z1, col, mat = 1) => {
    const ix0 = toX(Math.min(x0, x1));
    const ix1 = toX(Math.max(x0, x1)) - 1;
    const iy0 = toY(Math.min(y0, y1));
    const iy1 = toY(Math.max(y0, y1)) - 1;
    const iz0 = toZ(Math.min(z0, z1));
    const iz1 = toZ(Math.max(z0, z1)) - 1;
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.box(ix0, iy0, iz0, ix1, iy1, iz1, col, mat);
  };
  const clearM = (x0, y0, z0, x1, y1, z1) => {
    const ix0 = toX(Math.min(x0, x1));
    const ix1 = toX(Math.max(x0, x1)) - 1;
    const iy0 = toY(Math.min(y0, y1));
    const iy1 = toY(Math.max(y0, y1)) - 1;
    const iz0 = toZ(Math.min(z0, z1));
    const iz1 = toZ(Math.max(z0, z1)) - 1;
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
  };
  return { toX, toY, toZ, boxM, clearM };
}

function makePalette(lod) {
  if (lod === 2) {
    return {
      baseStone: 0x7a766e,
      slateTile: 0x565d66,
      creamTile: 0xe8e1d3,
      terraTile: 0x9c4632,
      stone: 0x999184,
      darkStone: 0x706a61,
      carvedStone: 0xb8ae9c,
      plaster: 0xe2d6c0,
      interiorWall: 0xebe3d3,
      walnut: 0x56341e,
      darkWalnut: 0x3d2213,
      bronze: 0xb88b3b,
      brightBrass: 0xf0cf70,
      brass: 0xd4a444,
      warmLantern: 0xf5d478,
      plaqueFrame: 0x4a2a17,
      plaqueBoard: 0x6e4326,
      cushionRed: 0x91322b,
      celadon: 0x5c9684,
      foliage: 0x367534,
    };
  }
  return {
    baseStone: paint('ashlar', 0x7a766e),
    slateTile: paint('glaze', 0x565d66),
    creamTile: paint('glaze', 0xe8e1d3),
    sandTile: paint('glaze', 0xd1c1a3),
    terraTile: paint('glaze', 0x9c4632),
    stone: paint('ashlar', 0x999184),
    darkStone: paint('ashlar', 0x706a61),
    carvedStone: paint('ashlar', 0xb8ae9c),
    plaster: paint('plaster', 0xe2d6c0),
    interiorWall: paint('plaster', 0xebe3d3),
    walnut: paint('timber', 0x56341e),
    darkWalnut: paint('timber', 0x3d2213),
    bronze: paint('metal', 0xb88b3b),
    brightBrass: 0xf0cf70,
    brass: paint('metal', 0xd4a444),
    warmLantern: 0xf5d478,
    plaqueFrame: paint('timber', 0x4a2a17),
    plaqueBoard: paint('timber', 0x6e4326),
    cushionRed: paint('silk', 0x91322b),
    celadon: paint('glaze', 0x5c9684),
    foliage: paint('fur', 0x367534),
  };
}

function buildPatternedFloor(g, m, pal, vs, lod, floorTopM) {
  // Solid grounded structural floor slab across full 8m x 8m footprint (top = 0.20 / 0.20 / 0.25m)
  m.boxM(-4.0, 0.0, -4.0, 4.0, floorTopM, 4.0, pal.baseStone, 1);

  if (lod === 2) {
    m.boxM(-3.5, 0.0, -3.5, 3.5, floorTopM, 3.5, pal.slateTile, 'glazed_ceramic');
    m.boxM(-2.75, 0.0, -2.75, 2.75, floorTopM, 2.75, pal.creamTile, 'glazed_ceramic');
    m.boxM(-1.0, 0.0, -1.0, 1.0, floorTopM, 1.0, pal.terraTile, 'glazed_ceramic');
    return;
  }

  // Patterned stone-tile floor painted on the top floor voxel layer
  const yFloor = Math.max(0, m.toY(floorTopM) - 1);
  const x0 = m.toX(-3.9);
  const x1 = m.toX(3.9) - 1;
  const z0 = m.toZ(-3.9);
  const z1 = m.toZ(3.5) - 1;

  for (let z = z0; z <= z1; z += 1) {
    const mz = (z + 0.5) * vs - 4.0;
    for (let x = x0; x <= x1; x += 1) {
      const mx = (x + 0.5) * vs - 4.0;
      const absX = Math.abs(mx);
      const absZ = Math.abs(mz);
      const rad = Math.hypot(mx, mz);
      let col;
      if (absX > 3.1 || absZ > 3.1) {
        col = pal.slateTile(x, yFloor, z);
      } else if (absX > 2.85 || absZ > 2.85) {
        col = pal.terraTile(x, yFloor, z);
      } else if (rad < 1.1) {
        if (rad < 0.42) col = pal.terraTile(x, yFloor, z);
        else if (rad < 0.85) col = (Math.abs(absX - absZ) < 0.24) ? pal.slateTile(x, yFloor, z) : pal.creamTile(x, yFloor, z);
        else col = pal.slateTile(x, yFloor, z);
      } else {
        const u = Math.floor((mx + mz) / 0.75);
        const v = Math.floor((mx - mz) / 0.75);
        col = ((u + v) & 1) === 0 ? pal.creamTile(x, yFloor, z) : pal.sandTile(x, yFloor, z);
      }
      g.set(x, yFloor, z, col, 'glazed_ceramic');
    }
  }

  // Subtle brass floor threshold strips at all three portal transitions (LOD0/LOD1)
  const stripBot = floorTopM - vs;
  m.boxM(-1.2, stripBot, -3.5, 1.2, floorTopM, -3.5 + vs, 0xcf9f42, 'hammered_brass');
  m.boxM(3.5 - vs, stripBot, -1.6, 3.5, floorTopM, 1.6, 0xcf9f42, 'hammered_brass');
  m.boxM(-3.5, stripBot, -1.6, -3.5 + vs, floorTopM, 1.6, 0xcf9f42, 'hammered_brass');
}

function buildWallsCeilingAndPortals(g, m, pal, vs, lod, floorTopM, stairHalfW, turnHalfW) {
  const ceilSlabBot = lod === 2 ? 3.5 : 3.7;
  const ceilPlaneBot = lod === 2 ? 3.5 : 3.6;

  // Perimeter structural walls (0.5m thick: exact on all 3 LODs)
  // West (-X) and East (+X)
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -4.0 : 3.5;
    const x1 = side < 0 ? -3.5 : 4.0;
    m.boxM(x0, floorTopM, -4.0, x1, 1.0, 4.0, pal.darkStone, 1);
    m.boxM(x0, 1.0, -4.0, x1, ceilSlabBot, 4.0, pal.plaster, 1);
    m.boxM(x0, ceilSlabBot, -4.0, x1, 4.0, 4.0, pal.stone, 1);
    if (lod <= 1) {
      const ix0 = side < 0 ? -3.5 - vs : 3.5;
      const ix1 = side < 0 ? -3.5 : 3.5 + vs;
      m.boxM(ix0, floorTopM, -3.5, ix1, 1.2, 3.5, pal.walnut, 1);
      m.boxM(ix0, 1.2, -3.5, ix1, 3.5, 3.5, pal.interiorWall, 1);
    }
  }
  // North (-Z) and South (+Z)
  for (const side of [-1, 1]) {
    const z0 = side < 0 ? -4.0 : 3.5;
    const z1 = side < 0 ? -3.5 : 4.0;
    m.boxM(-4.0, floorTopM, z0, 4.0, 1.0, z1, pal.darkStone, 1);
    m.boxM(-4.0, 1.0, z0, 4.0, ceilSlabBot, z1, pal.plaster, 1);
    m.boxM(-4.0, ceilSlabBot, z0, 4.0, 4.0, z1, pal.stone, 1);
    if (lod <= 1) {
      const iz0 = side < 0 ? -3.5 - vs : 3.5;
      const iz1 = side < 0 ? -3.5 : 3.5 + vs;
      m.boxM(-3.5, floorTopM, iz0, 3.5, 1.2, iz1, pal.walnut, 1);
      m.boxM(-3.5, 1.2, iz0, 3.5, 3.5, iz1, pal.interiorWall, 1);
    }
  }

  // Roof / floor-cap slab so height reaches exactly 4.0m
  m.boxM(-4.0, ceilSlabBot, -4.0, 4.0, 4.0, 4.0, pal.stone, 1);
  if (lod <= 1) {
    m.boxM(-3.5, ceilPlaneBot, -3.5, 3.5, ceilSlabBot, 3.5, pal.interiorWall, 1);
  }

  // Coffered walnut ceiling beams & central bronze pendant lantern
  for (const p of [-1.6, 1.6]) {
    m.boxM(-3.5, lod === 2 ? 3.25 : 3.4, p - 0.15, 3.5, ceilSlabBot, p + 0.15, pal.darkWalnut, 1);
    m.boxM(p - 0.15, lod === 2 ? 3.25 : 3.4, -3.5, p + 0.15, ceilSlabBot, 3.5, pal.darkWalnut, 1);
  }
  m.boxM(-0.12, 3.25, -0.12, 0.12, ceilPlaneBot, 0.12, pal.bronze, 'hammered_brass');
  m.boxM(-0.35, 3.0, -0.35, 0.35, 3.25, 0.35, pal.warmLantern, 'hammered_brass');
  if (lod <= 1) {
    m.boxM(-0.42, 3.25, -0.42, 0.42, 3.35, 0.42, pal.bronze, 'hammered_brass');
  }

  const trimW = lod === 2 ? 0.25 : 0.2;
  const stairTopM = lod === 2 ? 2.75 : 2.8;
  const turnTopM = 3.0;

  // 1. -Z stair-link portal surround (strictly outside |x| >= stairHalfW)
  for (const side of [-1, 1]) {
    const jx0 = side < 0 ? -stairHalfW - trimW : stairHalfW;
    const jx1 = side < 0 ? -stairHalfW : stairHalfW + trimW;
    m.boxM(jx0, floorTopM, -3.6, jx1, stairTopM, -3.3, pal.walnut, 1);
  }
  m.boxM(-stairHalfW - trimW, stairTopM, -3.6, stairHalfW + trimW, stairTopM + 0.2, -3.3, pal.walnut, 1);
  m.boxM(-0.25, stairTopM, -4.0, 0.25, stairTopM + 0.25, -3.75, pal.bronze, 'hammered_brass');

  // 2. +X and -X wide corridor turn-link portal surrounds (strictly outside |z| >= turnHalfW)
  for (const xSide of [-1, 1]) {
    const tx0 = xSide < 0 ? -3.65 : 3.3;
    const tx1 = xSide < 0 ? -3.3 : 3.65;
    for (const zSide of [-1, 1]) {
      const jz0 = zSide < 0 ? -turnHalfW - trimW : turnHalfW;
      const jz1 = zSide < 0 ? -turnHalfW : turnHalfW + trimW;
      m.boxM(tx0, floorTopM, jz0, tx1, turnTopM, jz1, pal.walnut, 1);
    }
    m.boxM(tx0, turnTopM, -turnHalfW - trimW, tx1, turnTopM + 0.25, turnHalfW + trimW, pal.walnut, 1);
  }

  // Exterior shuttered window recess on South (+Z) wall for architectural continuity (LOD0/LOD1)
  if (lod <= 1) {
    m.boxM(-0.7, 1.3, 3.85, 0.7, 2.6, 4.0, pal.walnut, 1);
    m.boxM(-0.55, 1.4, 3.8, 0.55, 2.5, 3.9, 0x3a4d5e, 'glazed_ceramic');
    m.boxM(-0.8, 1.2, 3.85, 0.8, 1.3, 4.0, pal.stone, 1);
    m.boxM(-0.8, 2.6, 3.85, 0.8, 2.7, 4.0, pal.stone, 1);
  }
}

function buildDirectoryPlaquesAndSconces(g, m, pal, lod) {
  // 1. Primary floor-directory wooden plaque on South (+Z) interior wall
  m.boxM(-0.85, 1.6, 3.25, 0.85, 2.5, 3.5, pal.plaqueFrame, 1);
  if (lod <= 1) {
    m.boxM(-0.7, 1.72, 3.25, 0.7, 2.38, 3.4, pal.plaqueBoard, 1);
    m.boxM(-0.55, 2.2, 3.2, 0.55, 2.3, 3.3, pal.brightBrass, 'hammered_brass');
    for (const ly of [2.0, 1.82]) {
      m.boxM(-0.5, ly, 3.2, 0.45, ly + 0.1, 3.3, pal.bronze, 'hammered_brass');
    }
  }

  // 2. Secondary directional stair-floor plaque beside -Z stair arch
  m.boxM(1.6, 1.65, -3.5, 2.6, 2.35, -3.25, pal.plaqueFrame, 1);
  if (lod <= 1) {
    m.boxM(1.72, 1.78, -3.4, 2.48, 2.22, -3.25, pal.plaqueBoard, 1);
    m.boxM(1.85, 1.95, -3.3, 2.35, 2.08, -3.2, pal.brightBrass, 'hammered_brass');
  }

  // 3. Four bronze wall sconces flanking the South plaque and the -Z stair arch
  const sconces = [
    { x: -1.35, z: 3.4, dz: -0.2 },
    { x: 1.35, z: 3.4, dz: -0.2 },
    { x: -1.65, z: -3.4, dz: 0.2 },
    { x: 1.5, z: -3.4, dz: 0.2 },
  ];
  for (const sc of sconces) {
    m.boxM(sc.x - 0.12, 1.9, sc.z - 0.12, sc.x + 0.12, 2.4, sc.z + 0.12, pal.bronze, 'hammered_brass');
    if (lod <= 1) {
      const lz = sc.z + sc.dz;
      m.boxM(sc.x - 0.12, 2.1, lz - 0.12, sc.x + 0.12, 2.4, lz + 0.12, pal.warmLantern, 'hammered_brass');
      m.boxM(sc.x - 0.15, 2.4, lz - 0.15, sc.x + 0.15, 2.5, lz + 0.15, pal.bronze, 'hammered_brass');
    }
  }
}

function buildLandingFurnishings(g, m, pal, lod, floorTopM) {
  // 1. South-West corner waiting stone bench with crimson woven cushion
  m.boxM(-2.5, floorTopM, 2.65, -2.15, 0.65, 3.25, pal.darkStone, 1);
  m.boxM(-1.05, floorTopM, 2.65, -0.7, 0.65, 3.25, pal.darkStone, 1);
  m.boxM(-2.7, 0.65, 2.55, -0.5, 0.85, 3.35, pal.carvedStone, 1);
  m.boxM(-2.55, 0.85, 2.65, -0.65, 1.0, 3.25, pal.cushionRed, 1);

  // Potted evergreen fern in far South-West corner
  m.boxM(-3.3, floorTopM, 2.7, -2.8, 0.78, 3.3, pal.celadon, 'glazed_ceramic');
  m.boxM(-3.35, 0.78, 2.65, -2.75, 1.45, 3.35, pal.foliage, 1);

  // 2. South-East corner walnut console table with celadon vase & brass candlesticks
  for (const lx of [0.75, 2.65]) {
    m.boxM(lx - 0.1, floorTopM, 2.68, lx + 0.1, 1.05, 2.88, pal.darkWalnut, 1);
    m.boxM(lx - 0.1, floorTopM, 3.12, lx + 0.1, 1.05, 3.32, pal.darkWalnut, 1);
  }
  m.boxM(0.75, 0.42, 2.75, 2.65, 0.55, 3.25, pal.walnut, 1);
  m.boxM(0.65, 0.85, 2.65, 2.75, 1.05, 3.35, pal.walnut, 1);
  m.boxM(0.55, 1.05, 2.55, 2.85, 1.2, 3.4, pal.darkWalnut, 1);
  if (lod <= 1) {
    m.boxM(1.1, 0.9, 2.6, 1.3, 1.0, 2.7, pal.brass, 'hammered_brass');
    m.boxM(2.1, 0.9, 2.6, 2.3, 1.0, 2.7, pal.brass, 'hammered_brass');
  }

  m.boxM(1.5, 1.2, 2.8, 1.9, 1.55, 3.2, pal.celadon, 'glazed_ceramic');
  if (lod <= 1) {
    m.boxM(1.6, 1.55, 2.9, 1.8, 1.75, 3.1, pal.celadon, 'glazed_ceramic');
  }
  if (lod === 0) {
    m.boxM(1.55, 1.75, 2.85, 1.85, 2.0, 3.15, 0xe88ca5, 1);
    m.boxM(0.9, 1.2, 2.85, 1.08, 1.45, 3.05, pal.brass, 'hammered_brass');
    m.boxM(2.2, 1.2, 2.8, 2.6, 1.3, 3.15, 0x2a4978, 1);
    m.boxM(2.25, 1.3, 2.85, 2.55, 1.4, 3.1, 0x8f322a, 1);
  }

  // 3. North-West corner ceramic umbrella crock
  m.boxM(-3.3, floorTopM, -3.3, -2.8, 0.9, -2.8, 0x3b6378, 'glazed_ceramic');
}

function buildLanding(options = {}) {
  const rawLod = Number(options?.lodLevel ?? options?.lod ?? 0);
  const lod = Math.max(0, Math.min(2, Math.floor(Number.isFinite(rawLod) ? rawLod : 0)));
  const vs = LOD_VOXEL_SIZE_M[lod];
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);
  const floorTopM = lod === 2 ? 0.25 : 0.2;
  const stairHalfW = lod === 0 ? 1.1 : lod === 1 ? 1.2 : 1.25;
  const turnHalfW = lod === 1 ? 1.6 : 1.5;

  const g = grid(dimX, dimY, dimZ, vs);
  const m = createMapper(g, vs);
  const pal = makePalette(lod);

  buildPatternedFloor(g, m, pal, vs, lod, floorTopM);
  buildWallsCeilingAndPortals(g, m, pal, vs, lod, floorTopM, stairHalfW, turnHalfW);
  buildDirectoryPlaquesAndSconces(g, m, pal, lod);
  buildLandingFurnishings(g, m, pal, lod, floorTopM);

  // Final pass guaranteeing all three portal openings are symmetric, flush, and unobstructed
  const stairTopM = lod === 2 ? 2.75 : 2.8;
  const turnTopM = 3.0;
  m.clearM(-stairHalfW, floorTopM, -4.0, stairHalfW, stairTopM, -3.2);
  m.clearM(3.2, floorTopM, -turnHalfW, 4.0, turnTopM, turnHalfW);
  m.clearM(-4.0, floorTopM, -turnHalfW, -3.2, turnTopM, turnHalfW);
  if (lod === 0) {
    for (const side of [-1, 1]) {
      m.boxM(side * 0.85, 2.55, -4.0, side * stairHalfW, stairTopM, -3.5, pal.stone, 1);
    }
  }

  if (lod === 0) {
    const stamp = wallFrame(g, 'rear', 4);
    for (const center of [18, 62]) {
      steppedPier(stamp, {
        center,
        base: 2,
        spring: 26,
        half: 2,
        stone: pal.stone,
        trim: pal.carvedStone,
      });
    }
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
  name: '庭院旅馆独立梯厅跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  interactionSockets,
  atomicSpec,
  roomKit,
  build: buildLanding,
});
