/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_lobby.js
 * Courtyard Hotel South Lobby Entrance Bay (Skill 19 complex architecture prototype).
 * 8m x 4m x 8m ground-floor public entrance module with sculpted +Z street facade
 * (stone porch steps, carved arch lintel, overhanging rain canopy, twin brass wall
 * sconces), patterned marble lobby floor, walnut-and-brass reception desk with key
 * pigeonholes, luggage storage cubbies, and a clear 3.6m x 3.2m pass-through portal
 * to the -Z courtyard. Builds 3 true resolution LODs (0.10m / 0.20m / 0.25m).
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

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
  const setM = (mx, my, mz, col, mat = 1) => {
    const ix = Math.max(0, Math.min(g.dimX - 1, Math.floor((mx + 4.0) / vs + ROUND_EPS)));
    const iy = Math.max(0, Math.min(g.dimY - 1, Math.floor(my / vs + ROUND_EPS)));
    const iz = Math.max(0, Math.min(g.dimZ - 1, Math.floor((mz + 4.0) / vs + ROUND_EPS)));
    g.set(ix, iy, iz, col, mat);
  };
  return { toX, toY, toZ, boxM, clearM, setM };
}

function makePalette(lod) {
  if (lod === 2) {
    return {
      plinthStone: 0x7c7870,
      darkGranite: 0x595652,
      ivoryMarble: 0xede7da,
      warmMarble: 0xd8c5a0,
      emeraldMarble: 0x2d5e48,
      burgundyMarble: 0x7d322c,
      stone: 0x999184,
      facadeStone: 0x9e9588,
      darkStone: 0x736d64,
      carvedStone: 0xb8ae9c,
      plaster: 0xe2d6c0,
      interiorWall: 0xebe2d0,
      walnut: 0x56331e,
      darkWalnut: 0x3e2313,
      brass: 0xd1a042,
      brightBrass: 0xf0cf72,
      roofTile: 0x8f3828,
      counterMarble: 0xf0ebe0,
      velvetGreen: 0x2a5c42,
      leatherBrown: 0x6b3d22,
      leatherTan: 0x8f5932,
      foliage: 0x367534,
      warmLantern: 0xf5d478,
    };
  }
  return {
    plinthStone: paint('ashlar', 0x7c7870),
    darkGranite: paint('ashlar', 0x595652),
    ivoryMarble: paint('glaze', 0xede7da),
    warmMarble: paint('glaze', 0xd8c5a0),
    emeraldMarble: paint('glaze', 0x2d5e48),
    burgundyMarble: paint('glaze', 0x7d322c),
    stone: paint('ashlar', 0x999184),
    facadeStone: paint('ashlar', 0x9e9588),
    darkStone: paint('ashlar', 0x736d64),
    carvedStone: paint('ashlar', 0xb8ae9c),
    plaster: paint('plaster', 0xe2d6c0),
    interiorWall: paint('plaster', 0xebe2d0),
    walnut: paint('timber', 0x56331e),
    darkWalnut: paint('timber', 0x3e2313),
    brass: paint('metal', 0xd1a042),
    brightBrass: 0xf0cf72,
    roofTile: paint('tile', 0x8f3828),
    counterMarble: paint('glaze', 0xf0ebe0),
    velvetGreen: paint('silk', 0x2a5c42),
    leatherBrown: paint('fur', 0x6b3d22),
    leatherTan: paint('fur', 0x8f5932),
    foliage: paint('fur', 0x367534),
    warmLantern: 0xf5d478,
  };
}

function sampleBrush(brush, x, y, z) {
  return typeof brush === 'function' ? brush(x, y, z) : brush;
}

function buildFloorAndSteps(g, m, pal, vs, lod, floorTopM) {
  // Solid grounded stone foundation slab across full 8m x 8m footprint (top = 0.20 / 0.20 / 0.25m)
  m.boxM(-4.0, 0.0, -4.0, 4.0, floorTopM, 4.0, pal.plinthStone, 1);

  if (lod === 2) {
    // Clean flat-banded LOD2 marble floor & flush thresholds for greedy meshing
    m.boxM(-3.5, 0.0, -3.5, 3.5, floorTopM, 3.5, pal.emeraldMarble, 'glazed_ceramic');
    m.boxM(-3.0, 0.0, -3.0, 3.0, floorTopM, 3.0, pal.ivoryMarble, 'glazed_ceramic');
    m.boxM(-1.0, 0.0, -1.0, 1.0, floorTopM, 1.0, pal.burgundyMarble, 'glazed_ceramic');
    m.boxM(-2.5, 0.0, 3.25, 2.5, floorTopM, 4.0, pal.darkGranite, 1);
    m.boxM(-2.25, 0.0, -4.0, 2.25, floorTopM, -3.25, pal.darkGranite, 1);
    return;
  }

  // Interior patterned marble lobby floor painted on the top floor voxel layer
  const yFloor = Math.max(0, m.toY(floorTopM) - 1);
  const xStart = m.toX(-3.5);
  const xEnd = m.toX(3.5) - 1;
  const zStart = m.toZ(-3.4);
  const zEnd = m.toZ(3.3) - 1;
  for (let z = zStart; z <= zEnd; z += 1) {
    const mz = (z + 0.5) * vs - 4.0;
    for (let x = xStart; x <= xEnd; x += 1) {
      const mx = (x + 0.5) * vs - 4.0;
      const absX = Math.abs(mx);
      const absZ = Math.abs(mz);
      const rad = Math.hypot(mx, mz);
      let brush;
      if (absX > 3.0 || absZ > 3.0) {
        brush = pal.emeraldMarble;
      } else if (rad < 1.15) {
        if (rad < 0.38) brush = pal.burgundyMarble;
        else if (rad < 0.78) brush = (Math.abs(absX - absZ) < 0.22 || absX < 0.18 || absZ < 0.18) ? pal.warmMarble : pal.ivoryMarble;
        else brush = pal.emeraldMarble;
      } else {
        const u = Math.floor((mx + mz) / 0.8);
        const v = Math.floor((mx - mz) / 0.8);
        brush = ((u + v) & 1) === 0 ? pal.ivoryMarble : pal.warmMarble;
      }
      g.set(x, yFloor, z, sampleBrush(brush, x, yFloor, z), 'glazed_ceramic');
    }
  }

  // Flush granite thresholds at both +Z street and -Z courtyard portals
  m.boxM(-2.4, floorTopM - vs, 3.2, 2.4, floorTopM, 4.0, pal.darkGranite, 1);
  m.boxM(-2.2, floorTopM - vs, -4.0, 2.2, floorTopM, -3.2, pal.darkGranite, 1);

  // Subtle brass inlay border strip framing the marble floor (LOD0/LOD1)
  const stripBot = floorTopM - vs;
  m.boxM(-2.9, stripBot, -2.9, 2.9, floorTopM, -2.9 + vs, 0xd4a442, 'hammered_brass');
  m.boxM(-2.9, stripBot, 2.9 - vs, 2.9, floorTopM, 2.9, 0xd4a442, 'hammered_brass');
  m.boxM(-2.9, stripBot, -2.9, -2.9 + vs, floorTopM, 2.9, 0xd4a442, 'hammered_brass');
  m.boxM(2.9 - vs, stripBot, -2.9, 2.9, floorTopM, 2.9, 0xd4a442, 'hammered_brass');
}

function buildWallsCeilingAndPortals(g, m, pal, vs, lod, floorTopM, doorHalfW, portalTopM) {
  const ceilTopM = 4.0;
  const ceilSlabBot = lod === 2 ? 3.5 : 3.7;
  const ceilPlaneBot = lod === 2 ? 3.5 : 3.6;

  // Side structural walls (West X=-4.0..-3.5, East X=3.5..4.0)
  for (const [x0, x1, inner0, inner1] of [[-4.0, -3.5, -3.5, -3.4], [3.5, 4.0, 3.4, 3.5]]) {
    m.boxM(x0, floorTopM, -4.0, x1, 1.0, 4.0, pal.darkStone, 1);
    m.boxM(x0, 1.0, -4.0, x1, 3.6, 4.0, pal.plaster, 1);
    m.boxM(x0, 3.6, -4.0, x1, ceilTopM, 4.0, pal.stone, 1);
    if (lod <= 1) {
      const ix0 = x0 < 0 ? -3.5 - vs : 3.5;
      const ix1 = x0 < 0 ? -3.5 : 3.5 + vs;
      m.boxM(ix0, floorTopM, -3.4, ix1, 1.2, 3.3, pal.walnut, 1);
      m.boxM(ix0, 1.2, -3.4, ix1, 3.5, 3.3, pal.interiorWall, 1);
    } else {
      m.boxM(inner0, floorTopM, -3.5, inner1, 1.0, 3.25, pal.walnut, 1);
    }
  }

  // South (+Z) street facade wall
  const sWallIn = lod === 2 ? 3.25 : 3.3;
  const sWallOut = lod === 2 ? 3.75 : 3.8;
  m.boxM(-4.0, floorTopM, sWallIn, 4.0, 1.0, sWallOut, pal.darkStone, 1);
  m.boxM(-4.0, 1.0, sWallIn, 4.0, ceilSlabBot, sWallOut, pal.plaster, 1);
  m.boxM(-4.0, ceilSlabBot, sWallIn, 4.0, ceilTopM, lod === 2 ? 4.0 : 3.9, pal.stone, 1);

  // North (-Z) courtyard wall
  const nWallIn = lod === 2 ? -3.25 : -3.4;
  m.boxM(-4.0, floorTopM, -4.0, 4.0, 1.0, nWallIn, pal.darkStone, 1);
  m.boxM(-4.0, 1.0, -4.0, 4.0, ceilSlabBot, nWallIn, pal.plaster, 1);
  m.boxM(-4.0, ceilSlabBot, -4.0, 4.0, ceilTopM, nWallIn, pal.stone, 1);

  // Full roof / ceiling slab so height reaches exactly 4.0m
  m.boxM(-4.0, ceilSlabBot, -4.0, 4.0, ceilTopM, 4.0, pal.stone, 1);
  if (lod <= 1) {
    m.boxM(-3.5, ceilPlaneBot, -3.4, 3.5, ceilSlabBot, 3.3, pal.interiorWall, 1);
  }

  // Heavy walnut ceiling cross-beams spanning East-West
  for (const bz of [-2.4, -0.8, 0.8, 2.4]) {
    m.boxM(-3.5, lod === 2 ? 3.25 : 3.4, bz - 0.15, 3.5, ceilSlabBot, bz + 0.15, pal.darkWalnut, 1);
  }

  // Central brass ceiling chandelier fixture
  m.boxM(-0.12, 3.2, -0.12, 0.12, ceilPlaneBot, 0.12, pal.brass, 'hammered_brass');
  m.boxM(-0.5, lod === 2 ? 3.0 : 3.1, -0.5, 0.5, 3.25, 0.5, pal.brass, 'hammered_brass');
  if (lod === 0) {
    for (const [lx, lz] of [[-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.5]]) {
      m.boxM(lx - 0.05, 3.25, lz - 0.05, lx + 0.05, 3.35, lz + 0.05, 0xf5d67a, 'hammered_brass');
    }
  }

  // Interior walnut trim & flush continuous doorway jamb reveals (outside |x| >= doorHalfW)
  const trimW = lod === 2 ? 0.25 : 0.2;
  const sRevealIn = lod === 2 ? 3.25 : 3.2;
  const nRevealIn = lod === 2 ? -3.25 : -3.2;
  for (const side of [-1, 1]) {
    const jx0 = side < 0 ? -doorHalfW - trimW : doorHalfW;
    const jx1 = side < 0 ? -doorHalfW : doorHalfW + trimW;
    // Continuous flush +Z jamb through full wall + exterior pilaster depth (z = sRevealIn..4.0)
    m.boxM(jx0, floorTopM, sRevealIn, jx1, portalTopM, 4.0, pal.walnut, 1);
    // Continuous flush -Z jamb through full north wall depth (z = -4.0..nRevealIn)
    m.boxM(jx0, floorTopM, -4.0, jx1, portalTopM, nRevealIn, pal.walnut, 1);
  }
  m.boxM(-doorHalfW - trimW, portalTopM, sRevealIn, doorHalfW + trimW, portalTopM + 0.2, sWallIn + 0.1, pal.walnut, 1);
  m.boxM(-doorHalfW - trimW, portalTopM, nWallIn - 0.1, doorHalfW + trimW, portalTopM + 0.2, nRevealIn, pal.walnut, 1);

  // Carved arch spandrel corners on both portals (above 2.9m so walking clearance stays uniform)
  if (lod <= 1) {
    for (const side of [-1, 1]) {
      m.boxM(side * 1.4, 2.9, sWallIn, side * doorHalfW, portalTopM, sWallOut, pal.stone, 1);
      m.boxM(side * 1.4, 2.9, -4.0, side * doorHalfW, portalTopM, nWallIn, pal.stone, 1);
    }
  }
}

function buildSouthStreetFacade(g, m, pal, lod, floorTopM, doorHalfW, portalTopM) {
  const pilasterW = 0.5;
  const sOut = lod === 2 ? 3.75 : 3.7;
  // Fluted stone pilasters flanking the +Z main entrance (strictly outside |x| >= doorHalfW)
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -doorHalfW - pilasterW : doorHalfW;
    const x1 = side < 0 ? -doorHalfW : doorHalfW + pilasterW;
    m.boxM(x0, floorTopM, sOut, x1, portalTopM, 4.0, pal.facadeStone, 1);
    // Flare plinth & capital only outward so the inner doorway jamb stays completely flush
    const px0 = side < 0 ? x0 - 0.1 : x0;
    const px1 = side < 0 ? x1 : x1 + 0.1;
    m.boxM(px0, floorTopM, sOut, px1, 0.6, 4.0, pal.carvedStone, 1);
    m.boxM(px0, 3.0, sOut, px1, portalTopM + 0.1, 4.0, pal.carvedStone, 1);
  }

  // Carved arch lintel frieze & brass hotel crest keystone above main entrance
  m.boxM(-2.4, portalTopM, sOut, 2.4, 3.6, 4.0, pal.carvedStone, 1);
  m.boxM(-0.4, portalTopM, lod === 2 ? 3.75 : 3.8, 0.4, 3.7, 4.0, pal.brass, 'hammered_brass');

  // Overhanging terracotta-tile rain canopy
  m.boxM(-2.8, 3.4, sOut, 2.8, 3.55, 4.0, pal.walnut, 1);
  m.boxM(-2.8, 3.55, lod === 2 ? 3.75 : 3.8, 2.8, 3.8, 4.0, pal.roofTile, 'glazed_ceramic');
  m.boxM(-2.7, 3.8, sOut, 2.7, 4.0, 4.0, pal.roofTile, 'glazed_ceramic');
  if (lod <= 1) {
    for (const bx of [-2.4, 2.4]) {
      m.boxM(bx - 0.1, 3.1, sOut, bx + 0.1, 3.4, 4.0, pal.walnut, 1);
    }
  }

  // Twin brass wall sconces flanking the main entrance
  for (const side of [-1, 1]) {
    const sx = side * 2.75;
    m.boxM(sx - 0.12, 2.0, 3.75, sx + 0.12, 2.5, 4.0, pal.brass, 'hammered_brass');
    if (lod <= 1) {
      m.boxM(sx - 0.15, 2.2, 3.85, sx + 0.15, 2.5, 4.0, pal.warmLantern, 'hammered_brass');
      m.boxM(sx - 0.18, 2.5, 3.8, sx + 0.18, 2.6, 4.0, pal.brass, 'hammered_brass');
    }
  }

  // Recessed side facade shuttered window bays (LOD0/LOD1)
  if (lod <= 1) {
    for (const side of [-1, 1]) {
      const wx = side * 3.1;
      m.boxM(wx - 0.35, 1.2, 3.7, wx + 0.35, 2.6, 3.85, pal.walnut, 1);
      m.boxM(wx - 0.25, 1.3, 3.6, wx + 0.25, 2.5, 3.75, 0x3b4d5e, 'glazed_ceramic');
      m.boxM(wx - 0.4, 1.1, 3.7, wx + 0.4, 1.2, 3.9, pal.carvedStone, 1);
      m.boxM(wx - 0.4, 2.6, 3.7, wx + 0.4, 2.7, 3.9, pal.carvedStone, 1);
    }
  }
}

function buildInteriorLobbyFurnishings(g, m, pal, lod, floorTopM) {
  // 1. WEST SIDE: Walnut & Brass Reception Desk (counter depth 0.5m)
  m.boxM(-2.45, floorTopM, -1.8, -2.05, 1.1, 1.8, pal.walnut, 1);
  m.boxM(-3.5, floorTopM, -1.8, -2.05, 1.1, -1.45, pal.walnut, 1);
  m.boxM(-3.5, floorTopM, 1.45, -2.05, 1.1, 1.8, pal.walnut, 1);
  // Polished marble counter top (0.5m deep across front & returns)
  m.boxM(-2.5, 1.1, -1.9, -2.0, 1.25, 1.9, pal.counterMarble, 'glazed_ceramic');
  m.boxM(-3.5, 1.1, -1.9, -2.0, 1.25, -1.4, pal.counterMarble, 'glazed_ceramic');
  m.boxM(-3.5, 1.1, 1.4, -2.0, 1.25, 1.9, pal.counterMarble, 'glazed_ceramic');
  // Brass footrail along front of desk & brass desk-top gallery rail
  if (lod <= 1) {
    m.boxM(-2.0, floorTopM, -1.7, -1.9, floorTopM + 0.15, 1.7, pal.brass, 'hammered_brass');
    m.boxM(-2.1, 1.2, -1.7, -2.0, 1.4, -0.6, pal.brass, 'hammered_brass');
    m.boxM(-2.1, 1.2, 0.6, -2.0, 1.4, 1.7, pal.brass, 'hammered_brass');
    m.boxM(-2.4, 1.2, -0.3, -2.1, 1.3, 0.3, 0x264473, 1);
    m.boxM(-2.35, 1.25, -0.25, -2.15, 1.35, 0.25, 0xf2ead6, 1);
    m.boxM(-2.3, 1.2, 0.4, -2.15, 1.35, 0.55, pal.brightBrass, 'hammered_brass');
  }

  // Room-key pigeonhole cabinet on West wall behind reception desk
  m.boxM(-3.5, 1.5, -1.5, -3.25, 2.75, 1.5, pal.darkWalnut, 1);
  if (lod === 0) {
    for (let row = 0; row < 3; row += 1) {
      const ky = 1.7 + row * 0.35;
      for (let col = 0; col < 5; col += 1) {
        const kz = -1.2 + col * 0.6;
        m.boxM(-3.3, ky, kz - 0.15, -3.2, ky + 0.2, kz + 0.15, 0x2b180e, 1);
        m.setM(-3.25, ky + 0.05, kz, pal.brightBrass, 'hammered_brass');
      }
    }
  }

  // 2. EAST SIDE: Walnut Luggage Storage Cubbies (X = 2.5..3.5, Z = -2.4..0.6)
  m.boxM(2.5, floorTopM, -2.4, 3.5, 2.5, 0.6, pal.darkWalnut, 1);
  if (lod <= 1) {
    for (let tier = 0; tier < 2; tier += 1) {
      const y0 = 0.4 + tier * 1.0;
      const y1 = y0 + 0.8;
      for (let bay = 0; bay < 3; bay += 1) {
        const z0 = -2.2 + bay * 0.95;
        const z1 = z0 + 0.75;
        m.clearM(2.5, y0, z0, 3.2, y1, z1);
        m.boxM(2.5, y1, z0 + 0.25, 2.6, y1 + 0.1, z0 + 0.5, pal.brightBrass, 'hammered_brass');
      }
    }
    m.boxM(2.6, 0.4, -2.1, 3.1, 0.9, -1.55, pal.leatherBrown, 1);
    m.boxM(2.6, 0.6, -2.1, 2.7, 0.7, -1.55, pal.brass, 'hammered_brass');
    m.boxM(2.6, 1.4, -1.15, 3.1, 1.9, -0.6, pal.leatherTan, 1);
    m.boxM(2.6, 0.4, -0.2, 3.1, 0.85, 0.35, 0xc29654, 1);
  }

  // 3. EAST-SOUTH CORNER: Velvet-Cushioned Walnut Welcome Bench & Potted Fern
  m.boxM(2.6, floorTopM, 1.0, 3.2, 0.6, 2.4, pal.walnut, 1);
  m.boxM(2.6, 0.6, 1.0, 3.1, 0.8, 2.4, pal.velvetGreen, 1);
  m.boxM(3.1, 0.6, 1.0, 3.4, 1.2, 2.4, pal.walnut, 1);

  // Glazed celadon ceramic planter with evergreen fern in front-east corner
  m.boxM(2.7, floorTopM, 2.6, 3.25, 0.8, 3.15, 0x4b7d6e, 'glazed_ceramic');
  m.boxM(2.6, 0.8, 2.5, 3.35, 1.5, 3.25, pal.foliage, 1);
}

function buildLobby(options = {}) {
  const rawLod = Number(options?.lodLevel ?? options?.lod ?? 0);
  const lod = Math.max(0, Math.min(2, Math.floor(Number.isFinite(rawLod) ? rawLod : 0)));
  const vs = LOD_VOXEL_SIZE_M[lod];
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);
  const floorTopM = lod === 2 ? 0.25 : 0.2;
  const doorHalfW = lod === 2 ? 1.75 : 1.8;
  const portalTopM = lod === 2 ? 3.25 : 3.2;

  const g = grid(dimX, dimY, dimZ, vs);
  const m = createMapper(g, vs);
  const pal = makePalette(lod);

  buildFloorAndSteps(g, m, pal, vs, lod, floorTopM);
  buildWallsCeilingAndPortals(g, m, pal, vs, lod, floorTopM, doorHalfW, portalTopM);
  buildSouthStreetFacade(g, m, pal, lod, floorTopM, doorHalfW, portalTopM);
  buildInteriorLobbyFurnishings(g, m, pal, lod, floorTopM);

  // Final pass guaranteeing both pass-through portal openings are flush and unobstructed
  const clearArchTop = lod <= 1 ? 2.9 : portalTopM;
  m.clearM(-doorHalfW, floorTopM, 3.1, doorHalfW, clearArchTop, 4.0);
  m.clearM(-doorHalfW, floorTopM, -4.0, doorHalfW, clearArchTop, -3.1);
  if (lod <= 1) {
    m.clearM(-1.4, 2.9, 3.1, 1.4, portalTopM, 4.0);
    m.clearM(-1.4, 2.9, -4.0, 1.4, portalTopM, -3.1);
  }

  if (lod === 0) {
    const rawRear = wallFrame(g, 'rear', 4);
    const stampRear = (u0, v0, d0, u1, v1, d1, color) => rawRear(u0, v0, d0, u1, v1, d1, color, 1);
    steppedPier(stampRear, { center: 10, base: 2, spring: 32, half: 2, stone: pal.stone, trim: pal.carvedStone });
    steppedPier(stampRear, { center: 69, base: 2, spring: 32, half: 2, stone: pal.stone, trim: pal.carvedStone });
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

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'lobby_street_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: 4.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: 4.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: 3.1 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'lobby_courtyard_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: -3.1 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: -4.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: -4.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'lobby_reception_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.3, y: 0.2, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 1.25, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'lobby_welcome_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0.2, z: 1.7 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.85, y: 0.8, z: 1.7 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0.2, z: 1.7 }), yaw: -Math.PI / 2 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'lobby_street_door', kind: 'door', socket: 'lobby_street_door', at: Object.freeze([0, 0.2, 4.0]) }),
    Object.freeze({ id: 'lobby_courtyard_door', kind: 'door', socket: 'lobby_courtyard_door', at: Object.freeze([0, 0.2, -4.0]) }),
    Object.freeze({ id: 'lobby_reception_counter', kind: 'counter', socket: 'lobby_reception_counter', at: Object.freeze([-2.0, 1.25, 0.0]) }),
    Object.freeze({ id: 'lobby_welcome_bench', kind: 'seat', socket: 'lobby_welcome_bench', at: Object.freeze([2.85, 0.8, 1.7]) }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'lobby', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.6 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'ashlar_stone' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'weathered_stone' }),
  ]),
});

export default Object.freeze({
  id: MODULE_ID,
  name: '庭院旅馆南大堂入口跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  interactionSockets,
  atomicSpec,
  roomKit,
  build: buildLobby,
});
