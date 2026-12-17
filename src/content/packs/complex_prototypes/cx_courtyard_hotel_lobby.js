/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_lobby.js
 * Courtyard Hotel South Lobby Entrance Bay (Skill 19 complex architecture prototype).
 * 8m x 4m x 8m ground-floor public entrance module with sculpted +Z street facade
 * (stone porch steps, carved arch lintel, overhanging rain canopy, twin brass wall
 * sconces), patterned marble lobby floor, walnut-and-brass reception desk with key
 * pigeonholes, luggage storage cubbies, and a clear 3.6m x 3.2m pass-through portal
 * to the -Z courtyard. Builds 3 true resolution LODs (0.1m / 0.2m / 0.4m).
 */

import { grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';

const MODULE_ID = 'cx_courtyard_hotel_lobby';

const COMPLEX_META = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'lobby',
  interfaceId: 'lobby',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.5, 4]),
      widthM: 3.6,
      heightM: 3.2,
      role: 'street',
    }),
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.5, -4]),
      widthM: 3.6,
      heightM: 3.2,
      role: 'courtyard_link',
    }),
  ]),
  walkSurfaces: Object.freeze(['lobby_marble_floor']),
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
  const setM = (mx, my, mz, col, mat = 1) => {
    g.set(gx(mx), gy(my), gz(mz), col, mat);
  };
  const strandM = (pts, col, rM = 0, mat = 1) => {
    const mapped = pts.map(([mx, my, mz]) => [gx(mx), gy(my), gz(mz)]);
    const r = rM > 0 ? Math.max(0.5, rM / vs) : 0;
    strand(g, mapped, col, r, mat);
  };
  return { gx, gy, gz, boxM, clearM, setM, strandM };
}

function buildFloorAndSteps(g, m, vs, lod) {
  const plinthStone = paint('ashlar', 0x7c7870);
  const darkGranite = paint('ashlar', 0x595652);
  const ivoryMarble = paint('glaze', 0xede7da);
  const warmMarble = paint('glaze', 0xd8c5a0);
  const emeraldMarble = paint('glaze', 0x2d5e48);
  const burgundyMarble = paint('glaze', 0x7d322c);

  // Solid grounded stone foundation slab across full 8m x 8m footprint (gy = 0, bufMinY = 0)
  m.boxM(-4.0, 0.0, -4.0, 4.0, 0.2, 4.0, plinthStone, 1);

  // Exterior +Z porch entrance steps & granite threshold trim
  m.boxM(-2.5, 0.0, 3.3, 2.5, 0.1, 4.0, darkGranite, 1);
  m.boxM(-2.2, 0.1, 3.2, 2.2, 0.2, 3.7, plinthStone, 1);
  // North -Z courtyard link threshold
  m.boxM(-2.2, 0.0, -4.0, 2.2, 0.2, -3.3, darkGranite, 1);

  // Interior patterned marble lobby floor at Y = 0.2m
  const yFloor = m.gy(0.2);
  const xStart = m.gx(-3.4);
  const xEnd = m.gx(3.4);
  const zStart = m.gz(-3.4);
  const zEnd = m.gz(3.4);
  for (let z = zStart; z <= zEnd; z += 1) {
    const mz = z * vs - 4.0;
    for (let x = xStart; x <= xEnd; x += 1) {
      const mx = x * vs - 4.0;
      const absX = Math.abs(mx);
      const absZ = Math.abs(mz);
      const rad = Math.hypot(mx, mz);
      let col;
      if (absX > 3.0 || absZ > 3.0) {
        col = emeraldMarble(x, yFloor, z);
      } else if (rad < 1.15) {
        // Central compass medallion inlay
        if (rad < 0.38) col = burgundyMarble(x, yFloor, z);
        else if (rad < 0.78) col = (Math.abs(absX - absZ) < 0.22 || absX < 0.18 || absZ < 0.18) ? warmMarble(x, yFloor, z) : ivoryMarble(x, yFloor, z);
        else col = emeraldMarble(x, yFloor, z);
      } else {
        // Diagonal diamond marble tile pattern
        const u = Math.floor((mx + mz) / 0.8);
        const v = Math.floor((mx - mz) / 0.8);
        col = ((u + v) & 1) === 0 ? ivoryMarble(x, yFloor, z) : warmMarble(x, yFloor, z);
      }
      g.set(x, yFloor, z, col, 'glazed_ceramic');
    }
  }

  // Subtle brass inlay border strip framing the marble floor (LOD0/LOD1)
  if (lod <= 1) {
    m.boxM(-2.9, 0.2, -2.9, 2.9, 0.2, -2.9, 0xd4a442, 'hammered_brass');
    m.boxM(-2.9, 0.2, 2.9, 2.9, 0.2, 2.9, 0xd4a442, 'hammered_brass');
    m.boxM(-2.9, 0.2, -2.9, -2.9, 0.2, 2.9, 0xd4a442, 'hammered_brass');
    m.boxM(2.9, 0.2, -2.9, 2.9, 0.2, 2.9, 0xd4a442, 'hammered_brass');
  }
}

function buildWallsCeilingAndPortals(g, m, vs, lod) {
  const stone = paint('ashlar', 0x999184);
  const darkStone = paint('ashlar', 0x736d64);
  const plaster = paint('plaster', 0xe2d6c0);
  const interiorWall = paint('plaster', 0xebe2d0);
  const walnut = paint('timber', 0x56331e);
  const darkWalnut = paint('timber', 0x3e2313);
  const brass = paint('metal', 0xd1a042);

  // Side structural walls (West X=-4.0..-3.5, East X=3.5..4.0)
  for (const [x0, x1, innerX] of [[-4.0, -3.5, -3.5], [3.5, 4.0, 3.5]]) {
    m.boxM(x0, 0.2, -4.0, x1, 1.0, 4.0, darkStone, 1);
    m.boxM(x0, 1.0, -4.0, x1, 3.6, 4.0, plaster, 1);
    m.boxM(x0, 3.6, -4.0, x1, 4.0, 4.0, stone, 1);
    // Interior walnut wainscoting & warm cream upper wall
    m.boxM(innerX, 0.2, -3.5, innerX, 1.2, 3.5, walnut, 1);
    m.boxM(innerX, 1.2, -3.5, innerX, 3.5, 3.5, interiorWall, 1);
  }

  // South (+Z) street facade wall (Z = 3.3..3.8)
  m.boxM(-4.0, 0.2, 3.3, 4.0, 1.0, 3.8, darkStone, 1);
  m.boxM(-4.0, 1.0, 3.3, 4.0, 3.6, 3.8, plaster, 1);
  m.boxM(-4.0, 3.6, 3.3, 4.0, 4.0, 3.9, stone, 1);

  // North (-Z) courtyard wall (Z = -4.0..-3.4)
  m.boxM(-4.0, 0.2, -4.0, 4.0, 1.0, -3.4, darkStone, 1);
  m.boxM(-4.0, 1.0, -4.0, 4.0, 3.6, -3.4, plaster, 1);
  m.boxM(-4.0, 3.6, -4.0, 4.0, 4.0, -3.4, stone, 1);

  // Full roof / ceiling slab (Y = 3.7..4.0) so height reaches exactly 4.0m
  m.boxM(-4.0, 3.7, -4.0, 4.0, 4.0, 4.0, stone, 1);
  // Recessed interior coffered ceiling plane at Y = 3.6
  m.boxM(-3.4, 3.6, -3.3, 3.4, 3.7, 3.2, interiorWall, 1);

  // Heavy walnut ceiling cross-beams spanning East-West
  for (const bz of [-2.4, -0.8, 0.8, 2.4]) {
    m.boxM(-3.5, 3.4, bz - 0.15, 3.5, 3.7, bz + 0.15, darkWalnut, 1);
  }
  // Central brass ceiling chandelier fixture (Y = 3.1..3.6)
  m.boxM(-0.1, 3.2, -0.1, 0.1, 3.6, 0.1, brass, 'hammered_brass');
  m.boxM(-0.5, 3.1, -0.5, 0.5, 3.2, 0.5, brass, 'hammered_brass');
  if (lod === 0) {
    for (const [lx, lz] of [[-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.5]]) {
      m.boxM(lx - 0.05, 3.2, lz - 0.05, lx + 0.05, 3.3, lz + 0.05, 0xf5d67a, 'hammered_brass');
    }
  }

  // Clear BOTH pass-through portals cleanly (3.6m wide x 3.0m clear above 0.2m floor -> Y = 0.2..3.2)
  m.clearM(-1.8, 0.3, 3.1, 1.8, 3.2, 4.0);
  m.clearM(-1.8, 0.3, -4.0, 1.8, 3.2, -3.2);

  // Carved arch spandrel corners on both portals (subtle arched crown without obstructing portal center)
  for (const side of [-1, 1]) {
    m.boxM(side * 1.4, 2.9, 3.3, side * 1.8, 3.2, 3.8, stone, 1);
    m.boxM(side * 1.4, 2.9, -4.0, side * 1.8, 3.2, -3.4, stone, 1);
  }

  // Interior walnut trim framing both portals
  for (const side of [-1, 1]) {
    m.boxM(side * 1.8, 0.2, 3.2, side * 2.0, 3.3, 3.4, walnut, 1);
    m.boxM(side * 1.8, 0.2, -3.5, side * 2.0, 3.3, -3.3, walnut, 1);
  }
  m.boxM(-2.0, 3.2, 3.2, 2.0, 3.4, 3.4, walnut, 1);
  m.boxM(-2.0, 3.2, -3.5, 2.0, 3.4, -3.3, walnut, 1);
}

function buildSouthStreetFacade(g, m, lod) {
  const stone = paint('ashlar', 0x9e9588);
  const carvedStone = paint('ashlar', 0xb8ae9c);
  const roofTile = paint('tile', 0x8f3828);
  const walnut = paint('timber', 0x56331e);
  const brass = paint('metal', 0xd1a042);
  const warmLantern = 0xf5d478;

  // Fluted stone pilasters flanking the +Z main entrance (X = +/- 1.8..2.3, Z = 3.7..3.9)
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -2.3 : 1.8;
    const x1 = side < 0 ? -1.8 : 2.3;
    m.boxM(x0, 0.2, 3.7, x1, 3.3, 3.9, stone, 1);
    // Pilaster base plinth & carved capital
    m.boxM(x0 - 0.1, 0.2, 3.7, x1 + 0.1, 0.6, 4.0, carvedStone, 1);
    m.boxM(x0 - 0.1, 3.1, 3.7, x1 + 0.1, 3.4, 4.0, carvedStone, 1);
  }

  // Carved arch lintel frieze & brass hotel crest keystone above main entrance
  m.boxM(-2.4, 3.2, 3.7, 2.4, 3.6, 3.9, carvedStone, 1);
  m.boxM(-0.4, 3.2, 3.8, 0.4, 3.7, 4.0, brass, 'hammered_brass');

  // Overhanging terracotta-tile rain canopy (X = -2.8..2.8, Y = 3.4..3.9, Z = 3.7..4.0)
  m.boxM(-2.8, 3.4, 3.7, 2.8, 3.5, 4.0, walnut, 1);
  m.boxM(-2.8, 3.6, 3.8, 2.8, 3.8, 4.0, roofTile, 'glazed_ceramic');
  m.boxM(-2.7, 3.8, 3.7, 2.7, 3.9, 3.9, roofTile, 'glazed_ceramic');
  // Four carved walnut corbel brackets supporting the rain canopy
  for (const bx of [-2.4, -1.5, 1.5, 2.4]) {
    m.boxM(bx - 0.1, 3.1, 3.7, bx + 0.1, 3.4, 3.9, walnut, 1);
  }

  // Twin brass wall sconces flanking the main entrance (X = +/- 2.7, Y = 1.9..2.6, Z = 3.8..4.0)
  for (const side of [-1, 1]) {
    const sx = side * 2.7;
    m.boxM(sx - 0.1, 2.0, 3.8, sx + 0.1, 2.5, 3.9, brass, 'hammered_brass');
    m.boxM(sx - 0.15, 2.2, 3.9, sx + 0.15, 2.5, 4.0, warmLantern, 'hammered_brass');
    m.boxM(sx - 0.18, 2.5, 3.85, sx + 0.18, 2.6, 4.0, brass, 'hammered_brass');
  }

  // Recessed side facade shuttered window bays (X = +/- 3.1, Y = 1.2..2.6, Z = 3.5..3.8)
  if (lod <= 1) {
    for (const side of [-1, 1]) {
      const wx = side * 3.1;
      m.boxM(wx - 0.35, 1.2, 3.7, wx + 0.35, 2.6, 3.8, walnut, 1);
      m.boxM(wx - 0.25, 1.3, 3.6, wx + 0.25, 2.5, 3.7, 0x3b4d5e, 'glazed_ceramic');
      m.boxM(wx - 0.4, 1.1, 3.7, wx + 0.4, 1.2, 3.9, carvedStone, 1);
      m.boxM(wx - 0.4, 2.6, 3.7, wx + 0.4, 2.7, 3.9, carvedStone, 1);
    }
  }
}

function buildInteriorLobbyFurnishings(g, m, lod) {
  const walnut = paint('timber', 0x54311c);
  const darkWalnut = paint('timber', 0x3b2112);
  const brass = paint('metal', 0xd4a444);
  const brightBrass = 0xf0cf72;
  const counterMarble = paint('glaze', 0xf0ebe0);
  const velvetGreen = paint('silk', 0x2a5c42);
  const leatherBrown = paint('fur', 0x6b3d22);
  const leatherTan = paint('fur', 0x8f5932);
  const foliage = paint('fur', 0x367534);

  // 1. WEST SIDE: Walnut & Brass Reception Desk (X = -3.4..-2.1, Z = -1.8..1.8, Y = 0.2..1.3)
  m.boxM(-2.5, 0.2, -1.8, -2.1, 1.1, 1.8, walnut, 1);
  m.boxM(-3.4, 0.2, -1.8, -2.1, 1.1, -1.4, walnut, 1);
  m.boxM(-3.4, 0.2, 1.4, -2.1, 1.1, 1.8, walnut, 1);
  // Polished marble counter top (Y = 1.1..1.2)
  m.boxM(-2.6, 1.1, -1.9, -2.0, 1.2, 1.9, counterMarble, 'glazed_ceramic');
  m.boxM(-3.4, 1.1, -1.9, -2.0, 1.2, -1.3, counterMarble, 'glazed_ceramic');
  m.boxM(-3.4, 1.1, 1.3, -2.0, 1.2, 1.9, counterMarble, 'glazed_ceramic');
  // Brass footrail along front of desk & brass desk-top gallery rail
  m.boxM(-2.0, 0.3, -1.7, -1.9, 0.35, 1.7, brass, 'hammered_brass');
  if (lod <= 1) {
    m.boxM(-2.1, 1.2, -1.7, -2.05, 1.35, -0.6, brass, 'hammered_brass');
    m.boxM(-2.1, 1.2, 0.6, -2.05, 1.35, 1.7, brass, 'hammered_brass');
    // Open guest ledger book (royal blue cover + cream pages) & brass desk bell
    m.boxM(-2.4, 1.2, -0.3, -2.15, 1.28, 0.3, 0x264473, 1);
    m.boxM(-2.35, 1.25, -0.25, -2.2, 1.3, 0.25, 0xf2ead6, 1);
    m.boxM(-2.3, 1.2, 0.45, -2.2, 1.32, 0.55, brightBrass, 'hammered_brass');
  }

  // Room-key pigeonhole cabinet on West wall behind reception desk (X = -3.4..-3.2, Z = -1.5..1.5, Y = 1.5..2.8)
  m.boxM(-3.4, 1.5, -1.5, -3.2, 2.8, 1.5, darkWalnut, 1);
  if (lod === 0) {
    for (let row = 0; row < 3; row += 1) {
      const ky = 1.7 + row * 0.35;
      for (let col = 0; col < 5; col += 1) {
        const kz = -1.2 + col * 0.6;
        m.boxM(-3.25, ky, kz - 0.15, -3.2, ky + 0.2, kz + 0.15, 0x2b180e, 1);
        m.setM(-3.2, ky + 0.05, kz, brightBrass, 'hammered_brass');
      }
    }
  }

  // 2. EAST SIDE: Walnut Luggage Storage Cubbies (X = 2.5..3.4, Z = -2.4..0.6, Y = 0.2..2.5)
  m.boxM(2.5, 0.2, -2.4, 3.4, 2.5, 0.6, darkWalnut, 1);
  // Carve 2 tiers x 3 columns of open luggage cubbies facing -X into the lobby
  for (let tier = 0; tier < 2; tier += 1) {
    const y0 = 0.4 + tier * 1.0;
    const y1 = y0 + 0.8;
    for (let bay = 0; bay < 3; bay += 1) {
      const z0 = -2.2 + bay * 0.95;
      const z1 = z0 + 0.75;
      m.clearM(2.5, y0, z0, 3.2, y1, z1);
      if (lod <= 1) {
        m.boxM(2.5, y1 + 0.05, z0 + 0.25, 2.5, y1 + 0.12, z0 + 0.5, brightBrass, 'hammered_brass');
      }
    }
  }
  // Stored leather steamer trunks & woven luggage basket inside cubbies
  m.boxM(2.6, 0.4, -2.1, 3.1, 0.9, -1.55, leatherBrown, 1);
  m.boxM(2.6, 0.6, -2.1, 2.65, 0.7, -1.55, brass, 'hammered_brass');
  m.boxM(2.6, 1.4, -1.15, 3.1, 1.9, -0.6, leatherTan, 1);
  m.boxM(2.6, 0.4, -0.2, 3.1, 0.85, 0.35, 0xc29654, 1);

  // 3. EAST-SOUTH CORNER: Velvet-Cushioned Walnut Welcome Bench & Potted Fern (Z = 1.0..2.9)
  m.boxM(2.5, 0.2, 1.0, 3.2, 0.6, 2.4, walnut, 1);
  m.boxM(2.5, 0.6, 1.0, 3.2, 0.8, 2.4, velvetGreen, 1);
  m.boxM(3.1, 0.6, 1.0, 3.3, 1.2, 2.4, walnut, 1);

  // Glazed celadon ceramic planter with evergreen fern in front-east corner
  m.boxM(2.6, 0.2, 2.6, 3.2, 0.8, 3.2, 0x4b7d6e, 'glazed_ceramic');
  m.boxM(2.5, 0.8, 2.5, 3.3, 1.5, 3.3, foliage, 1);
}

function buildLobby(options = {}) {
  const lod = Math.max(0, Math.min(2, Math.floor(Number(options.lodLevel ?? options.lod ?? 0) || 0)));
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.4;
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = grid(dimX, dimY, dimZ, Math.min(0.25, vs));
  // Preserve true 0.4m voxel size for LOD2 (20x10x20 -> exact 8m x 4m x 8m)
  g.voxelSizeMeters = vs;

  const m = createMapper(g, vs);
  buildFloorAndSteps(g, m, vs, lod);
  buildWallsCeilingAndPortals(g, m, vs, lod);
  buildSouthStreetFacade(g, m, lod);
  buildInteriorLobbyFurnishings(g, m, lod);

  options.inspectGrid?.(g, `lod${lod}`);
  const handle = buildCraftAssetHandle(MODULE_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = COMPLEX_META;
  handle.kineticParts = [];
  return handle;
}

export default Object.freeze({
  id: MODULE_ID,
  name: '庭院旅馆南大堂入口跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  build: buildLobby,
});
