/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_turn.js
 * Pack: pack_cx_complex_prototypes
 * Courtyard hotel L-shaped gallery corner turn module (8m x 4m x 8m): patterned
 * flagstone gallery floor grounded at y = 0, twin pass-through semicircular stone
 * gallery archways on +X and +Z faces, -X turn_link passage (3.0m x 2.8m) to corner
 * stair landing, -Z corner room_entry doorway (1.6m x 2.4m), courtyard-facing carved
 * stone balustrade and timber columns with corbel capitals, and coffered beam ceiling
 * with terracotta eaves cornice across three native LOD resolutions.
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ID = 'cx_courtyard_hotel_turn';

export const complexMeta = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'turn',
  interfaceId: 'turn',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+X',
      centerM: Object.freeze([4, 1.4, 0]),
      widthM: 3.4,
      heightM: 3.0,
      role: 'gallery_link',
    }),
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.4, 4]),
      widthM: 3.4,
      heightM: 3.0,
      role: 'gallery_link',
    }),
    Object.freeze({
      face: '-X',
      centerM: Object.freeze([-4, 1.4, 0]),
      widthM: 3.0,
      heightM: 2.8,
      role: 'turn_link',
    }),
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.2, -4]),
      widthM: 1.6,
      heightM: 2.4,
      role: 'room_entry',
    }),
  ]),
  walkSurfaces: Object.freeze(['corner_gallery_floor']),
});

const LOD_VOXEL_SIZE_M = Object.freeze([0.1, 0.2, 0.25]);
const ROUND_EPS = 1e-9;

function makePalette(lod) {
  if (lod === 2) {
    return {
      stoneBase: 0xb8aa94,
      stoneLight: 0xd1c4ad,
      stoneDark: 0x8a7d6a,
      stoneSlate: 0x676b70,
      tileTerracotta: 0xa85538,
      tileTerracottaDark: 0x7d3a24,
      plasterWarm: 0xe3d4b8,
      plasterShade: 0xc9b797,
      oakDark: 0x4a311e,
      oakMid: 0x6b482c,
      cedarMid: 0x8f623d,
      cedarLight: 0xa8784e,
      ironDark: 0x2c3038,
      ironMid: 0x484f59,
      brassMid: 0xc7983e,
      brassBright: 0xebd078,
    };
  }
  return {
    stoneBase: paint('ashlar', 0xb8aa94),
    stoneLight: paint('ashlar', 0xd1c4ad),
    stoneDark: paint('ashlar', 0x8a7d6a),
    stoneSlate: paint('ashlar', 0x676b70),
    tileTerracotta: paint('tile', 0xa85538),
    tileTerracottaDark: paint('tile', 0x7d3a24),
    plasterWarm: paint('plaster', 0xe3d4b8),
    plasterShade: paint('plaster', 0xc9b797),
    oakDark: paint('timber', 0x4a311e),
    oakMid: paint('timber', 0x6b482c),
    cedarMid: paint('timber', 0x8f623d),
    cedarLight: paint('timber', 0xa8784e),
    ironDark: paint('metal', 0x2c3038),
    ironMid: paint('metal', 0x484f59),
    brassMid: paint('metal', 0xc7983e),
    brassBright: paint('metal', 0xebd078),
  };
}

/**
 * Builds the 8m x 4m x 8m courtyard hotel corner gallery at the requested LOD.
 * LOD0: 80x40x80 @ 0.10m, LOD1: 40x20x40 @ 0.20m, LOD2: 32x16x32 @ 0.25m.
 */
function build(options = {}) {
  const rawLod = Number(options?.lodLevel ?? options?.lod ?? 0);
  const lod = Math.max(0, Math.min(2, Math.floor(Number.isFinite(rawLod) ? rawLod : 0)));
  const vs = LOD_VOXEL_SIZE_M[lod];
  const W = Math.round(8 / vs);
  const H = Math.round(4 / vs);
  const D = Math.round(8 / vs);
  const floorTopM = lod === 2 ? 0.25 : 0.2;
  const galleryHalfW = lod === 0 ? 1.7 : lod === 1 ? 1.8 : 1.75;
  const turnHalfW = lod === 1 ? 1.6 : 1.5;
  const roomHalfW = lod === 2 ? 0.75 : 0.8;

  const g = grid(W, H, D, vs);
  const pal = makePalette(lod);

  const toX = (xm) => Math.max(0, Math.min(W, Math.round((xm + 4) / vs + ROUND_EPS)));
  const toY = (ym) => Math.max(0, Math.min(H, Math.round(ym / vs + ROUND_EPS)));
  const toZ = (zm) => Math.max(0, Math.min(D, Math.round((zm + 4) / vs + ROUND_EPS)));

  function boxM(x0, y0, z0, x1, y1, z1, color, mat = 1) {
    const ix0 = toX(Math.min(x0, x1));
    const ix1 = toX(Math.max(x0, x1)) - 1;
    const iy0 = toY(Math.min(y0, y1));
    const iy1 = toY(Math.max(y0, y1)) - 1;
    const iz0 = toZ(Math.min(z0, z1));
    const iz1 = toZ(Math.max(z0, z1)) - 1;
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.box(ix0, iy0, iz0, ix1, iy1, iz1, color, mat);
  }

  function clearBoxM(x0, y0, z0, x1, y1, z1) {
    const ix0 = toX(Math.min(x0, x1));
    const ix1 = toX(Math.max(x0, x1)) - 1;
    const iy0 = toY(Math.min(y0, y1));
    const iy1 = toY(Math.max(y0, y1)) - 1;
    const iz0 = toZ(Math.min(z0, z1));
    const iz1 = toZ(Math.max(z0, z1)) - 1;
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
  }

  // 1. Grounded 8m x 8m patterned flagstone gallery floor & courtyard apron (top = 0.20 / 0.20 / 0.25m)
  const floorTopY = Math.max(0, toY(floorTopM) - 1);
  if (lod === 2) {
    boxM(-4.0, 0.0, -4.0, 4.0, floorTopM, 4.0, pal.stoneBase, 1);
    boxM(2.25, 0.0, 2.25, 4.0, floorTopM, 4.0, pal.stoneSlate, 1);
  } else {
    for (let iz = 0; iz < D; iz += 1) {
      const zm = (iz + 0.5) * vs - 4;
      for (let ix = 0; ix < W; ix += 1) {
        const xm = (ix + 0.5) * vs - 4;
        const inCourtyardApron = xm > 2.2 && zm > 2.2;
        const topIy = inCourtyardApron ? Math.max(0, floorTopY - (lod === 0 ? 1 : 0)) : floorTopY;

        const isBorder =
          Math.abs(xm) > 3.2 ||
          Math.abs(zm) > 3.2 ||
          (Math.abs(xm - 2.0) < 0.25 && zm > -3.2) ||
          (Math.abs(zm - 2.0) < 0.25 && xm > -3.2);
        const tileU = Math.floor((xm + 4) / 0.8);
        const tileV = Math.floor((zm + 4) / 0.8);
        const checker = (tileU + tileV) & 1;

        let floorFn = checker === 0 ? pal.stoneLight : pal.stoneBase;
        if (inCourtyardApron) {
          floorFn = checker === 0 ? pal.stoneSlate : pal.stoneDark;
        } else if (isBorder) {
          floorFn = pal.stoneDark;
        } else if (lod === 0 && Math.abs(((xm + 4) % 0.8) - 0.4) < 0.12 && Math.abs(((zm + 4) % 0.8) - 0.4) < 0.12) {
          floorFn = pal.tileTerracotta;
        }

        for (let iy = 0; iy <= topIy; iy += 1) {
          const cFn = iy === 0 && topIy > 0 ? pal.stoneDark : floorFn;
          g.set(ix, iy, iz, cFn(ix, iy, iz), 1);
        }
      }
    }
  }

  // Courtyard iron drainage grate inset flush in the open inner corner apron (opaque_voxel channel)
  const apronTopY = Math.max(0, floorTopY - (lod === 0 ? 1 : 0));
  g.box(toX(3.0), apronTopY, toZ(3.0), toX(3.6) - 1, apronTopY, toZ(3.6) - 1, pal.ironDark, 'hammered_iron');

  // 2. Outer solid hotel walls along -X and -Z
  const wallIn = lod === 2 ? -3.5 : -3.4;
  boxM(-4.0, floorTopM, -4.0, wallIn, 1.2, 4.0, pal.stoneBase, 1);
  boxM(-4.0, 1.2, -4.0, wallIn, 3.5, 4.0, pal.plasterWarm, 1);
  boxM(-4.0, floorTopM, -4.0, 4.0, 1.2, wallIn, pal.stoneBase, 1);
  boxM(-4.0, 1.2, -4.0, 4.0, 3.5, wallIn, pal.plasterWarm, 1);

  if (lod <= 1) {
    // Molded stone dado cap rail along both outer walls
    boxM(-3.4, 1.1, -3.4, -3.25, 1.25, 3.6, pal.stoneLight, 1);
    boxM(-3.4, 1.1, -3.4, 3.6, 1.25, -3.25, pal.stoneLight, 1);

    // Half-timber dark-oak wall pilasters along -X and -Z walls
    for (const pos of [-3.4, -1.7, 1.7, 3.4]) {
      boxM(-3.5, floorTopM, pos - 0.2, -3.2, 3.4, pos + 0.2, pal.oakDark, 1);
    }
    for (const pos of [-3.4, -1.2, 1.2, 3.4]) {
      boxM(pos - 0.2, floorTopM, -3.5, pos + 0.2, 3.4, -3.2, pal.oakDark, 1);
    }
  }

  // 2b. -X turn_link passage surround (strictly outside |z| >= turnHalfW)
  const trimW = 0.25;
  const turnTopM = 3.0;
  boxM(-3.75, floorTopM, -turnHalfW - trimW, -3.25, turnTopM, -turnHalfW, pal.oakDark, 1);
  boxM(-3.75, floorTopM, turnHalfW, -3.25, turnTopM, turnHalfW + trimW, pal.oakDark, 1);
  boxM(-3.75, turnTopM, -turnHalfW - trimW, -3.25, turnTopM + 0.25, turnHalfW + trimW, pal.stoneLight, 1);

  // 2c. -Z corner room_entry doorway surround (strictly outside |x| >= roomHalfW)
  const roomTopM = lod === 2 ? 2.75 : 2.6;
  boxM(-roomHalfW - trimW, floorTopM, -3.75, -roomHalfW, roomTopM, -3.25, pal.oakDark, 1);
  boxM(roomHalfW, floorTopM, -3.75, roomHalfW + trimW, roomTopM, -3.25, pal.oakDark, 1);
  boxM(-roomHalfW - trimW, roomTopM, -3.75, roomHalfW + trimW, roomTopM + 0.25, -3.25, pal.stoneLight, 1);

  // 3. Twin pass-through gallery archways on +X and +Z
  const archWallIn = lod === 2 ? 3.25 : 3.3;
  boxM(archWallIn, floorTopM, -3.5, 4.0, 3.5, 2.5, pal.stoneBase, 1);
  boxM(-3.5, floorTopM, archWallIn, 2.5, 3.5, 4.0, pal.stoneBase, 1);

  const archR = galleryHalfW;
  const archSpringY = 1.6;
  const archCrownY = lod === 2 ? 3.25 : 3.2;

  // Dressed limestone arch voussoir trim & sandstone keystone over both +X and +Z portals (LOD0/LOD1)
  if (lod <= 1) {
    for (let i = 0; i <= 16; i += 1) {
      const ang = (i / 16) * Math.PI;
      const u = Math.cos(ang) * (archR + 0.16);
      const vy = archSpringY + Math.sin(ang) * (archR + 0.16);
      const isKey = i >= 7 && i <= 9;
      const vFn = isKey ? pal.tileTerracotta : i % 2 === 0 ? pal.stoneLight : pal.stoneDark;
      boxM(3.25, vy - 0.12, u - 0.14, 4.0, vy + 0.12, u + 0.14, vFn, 1);
      boxM(u - 0.14, vy - 0.12, 3.25, u + 0.14, vy + 0.12, 4.0, vFn, 1);
    }
  }

  // 4. Courtyard-facing timber corner column, carved stone balustrade & corbel capitals
  boxM(2.0, floorTopM, 2.0, 2.5, 0.75, 2.5, pal.stoneLight, 1);
  boxM(2.0, 0.75, 2.0, 2.5, 3.25, 2.5, pal.oakMid, 1);
  boxM(1.75, 3.0, 2.0, 2.75, 3.25, 2.5, pal.oakDark, 1);
  boxM(2.0, 3.0, 1.75, 2.5, 3.25, 2.75, pal.oakDark, 1);

  // Carved limestone balustrades facing the open courtyard
  boxM(2.0, floorTopM, 2.5, 2.5, 0.5, 4.0, pal.stoneDark, 1);
  boxM(2.0, 1.0, 2.5, 2.5, 1.25, 4.0, pal.stoneLight, 1);
  boxM(2.5, floorTopM, 2.0, 4.0, 0.5, 2.5, pal.stoneDark, 1);
  boxM(2.5, 1.0, 2.0, 4.0, 1.25, 2.5, pal.stoneLight, 1);

  const balusterCoords = lod === 2 ? [2.875, 3.375] : [2.7, 3.1, 3.5, 3.8];
  for (const bc of balusterCoords) {
    boxM(2.1, 0.5, bc - 0.125, 2.35, 1.0, bc + 0.125, pal.stoneBase, 1);
    boxM(bc - 0.125, 0.5, 2.1, bc + 0.125, 1.0, 2.35, pal.stoneBase, 1);
  }
  boxM(2.0, floorTopM, 3.5, 2.5, 1.25, 4.0, pal.stoneLight, 1);
  boxM(3.5, floorTopM, 2.0, 4.0, 1.25, 2.5, pal.stoneLight, 1);

  // 5. Coffered timber ceiling beams, cedar ceiling deck & stepped terracotta eaves cornice (y = 3.2..4.0m)
  if (lod <= 1) {
    for (const bPos of [-3.4, -1.6, 0.0, 1.8, 3.4]) {
      boxM(-3.6, 3.2, bPos - 0.15, 2.4, 3.5, bPos + 0.15, pal.oakDark, 1);
      boxM(bPos - 0.15, 3.2, -3.6, bPos + 0.15, 3.5, 2.4, pal.oakDark, 1);
    }
    for (let i = 0; i <= 24; i += 1) {
      const t = i / 24;
      const xm = -3.4 + t * 5.6;
      boxM(xm - 0.18, 3.2, xm - 0.18, xm + 0.18, 3.5, xm + 0.18, pal.oakMid, 1);
    }
  } else {
    for (const bPos of [-3.5, -1.75, 0.0, 1.75]) {
      boxM(-3.5, 3.25, bPos, 2.5, 3.5, bPos + 0.25, pal.oakDark, 1);
      boxM(bPos, 3.25, -3.5, bPos + 0.25, 3.5, 2.5, pal.oakDark, 1);
    }
  }

  boxM(-4.0, 3.5, -4.0, 4.0, 3.75, 2.75, pal.cedarMid, 1);
  boxM(-4.0, 3.5, -4.0, 2.75, 3.75, 4.0, pal.cedarMid, 1);

  boxM(-4.0, 3.75, -4.0, 4.0, 4.0, 3.0, pal.tileTerracotta, 1);
  boxM(-4.0, 3.75, -4.0, 3.0, 4.0, 4.0, pal.tileTerracotta, 1);
  boxM(-4.0, 3.75, -4.0, 4.0, 4.0, 2.5, pal.tileTerracottaDark, 1);
  boxM(-4.0, 3.75, -4.0, 2.5, 4.0, 4.0, pal.tileTerracottaDark, 1);

  // 6. Wrought-iron wall sconce brackets & unlit brass lantern cages flanking the -X and -Z portals
  const sconces = [
    { x: -3.25, y: 2.3, z: -2.1, dirX: 1, dirZ: 0 },
    { x: -3.25, y: 2.3, z: 2.1, dirX: 1, dirZ: 0 },
    { x: -1.6, y: 2.3, z: -3.25, dirX: 0, dirZ: 1 },
    { x: 1.6, y: 2.3, z: -3.25, dirX: 0, dirZ: 1 },
  ];
  for (const sc of sconces) {
    boxM(sc.x - 0.125, sc.y - 0.2, sc.z - 0.125, sc.x + 0.125, sc.y + 0.2, sc.z + 0.125, pal.ironDark, 'hammered_iron');
    if (lod <= 1) {
      const tipX = sc.x + sc.dirX * 0.35;
      const tipZ = sc.z + sc.dirZ * 0.35;
      boxM(
        Math.min(sc.x, tipX) - 0.06,
        sc.y,
        Math.min(sc.z, tipZ) - 0.06,
        Math.max(sc.x, tipX) + 0.06,
        sc.y + 0.12,
        Math.max(sc.z, tipZ) + 0.06,
        pal.ironMid,
        'hammered_iron'
      );
      boxM(tipX - 0.14, sc.y + 0.1, tipZ - 0.14, tipX + 0.14, sc.y + 0.36, tipZ + 0.14, pal.brassMid, 'hammered_brass');
      if (lod === 0) {
        boxM(tipX - 0.08, sc.y + 0.36, tipZ - 0.08, tipX + 0.08, sc.y + 0.45, tipZ + 0.08, pal.brassBright, 'hammered_brass');
      }
    }
  }

  // 7. Final clear pass guaranteeing all four portal openings are symmetric and unobstructed
  clearBoxM(-4.0, floorTopM, -turnHalfW, -3.15, turnTopM, turnHalfW);
  clearBoxM(-roomHalfW, floorTopM, -4.0, roomHalfW, roomTopM, -3.15);
  clearBoxM(3.15, floorTopM, -galleryHalfW, 4.0, 2.0, galleryHalfW);
  clearBoxM(-galleryHalfW, floorTopM, 3.15, galleryHalfW, 2.0, 4.0);
  if (lod === 2) {
    clearBoxM(3.15, 2.0, -galleryHalfW + 0.25, 4.0, 2.75, galleryHalfW - 0.25);
    clearBoxM(3.15, 2.75, -galleryHalfW + 0.75, 4.0, archCrownY, galleryHalfW - 0.75);
    clearBoxM(-galleryHalfW + 0.25, 2.0, 3.15, galleryHalfW - 0.25, 2.75, 4.0);
    clearBoxM(-galleryHalfW + 0.75, 2.75, 3.15, galleryHalfW - 0.75, archCrownY, 4.0);
  } else {
    for (let iy = toY(archSpringY); iy < toY(archCrownY); iy += 1) {
      const ym = (iy + 0.5) * vs;
      const dy = ym - archSpringY;
      if (dy >= archR) continue;
      const span = Math.sqrt(Math.max(0, archR * archR - dy * dy));
      clearBoxM(3.15, ym - vs * 0.5, -span, 4.0, ym + vs * 0.5, span);
      clearBoxM(-span, ym - vs * 0.5, 3.15, span, ym + vs * 0.5, 4.0);
    }
  }

  if (lod === 0) {
    const leftRelief = wallFrame(g, 'left', 4);
    steppedPier(leftRelief, { center: 15, base: 2, spring: 28, half: 2, stone: pal.stoneBase, trim: pal.stoneLight });
    steppedPier(leftRelief, { center: 65, base: 2, spring: 28, half: 2, stone: pal.stoneBase, trim: pal.stoneLight });
  }

  options?.inspectGrid?.(g, 'root');
  const handle = buildCraftAssetHandle(ID, g, { lodLevel: 0 });
  handle.id = ID;
  handle.groundOffsetY = 0;
  handle.complexMeta = complexMeta;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_turn_gallery_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.1, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.5, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_turn_gallery_south',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 3.1 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 4.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 4.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_turn_link_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.1, y: 0.2, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 0.2, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.5, y: 0.2, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_turn_room_entry_north',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -3.1 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -4.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -4.5 }), yaw: Math.PI }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'turn_gallery_east', kind: 'door', socket: 'sock_turn_gallery_east', at: Object.freeze([4.0, 0.2, 0.0]) }),
    Object.freeze({ id: 'turn_gallery_south', kind: 'door', socket: 'sock_turn_gallery_south', at: Object.freeze([0.0, 0.2, 4.0]) }),
    Object.freeze({ id: 'turn_link_west', kind: 'door', socket: 'sock_turn_link_west', at: Object.freeze([-4.0, 0.2, 0.0]) }),
    Object.freeze({ id: 'turn_room_entry_north', kind: 'door', socket: 'sock_turn_room_entry_north', at: Object.freeze([0.0, 0.2, -4.0]) }),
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
        Object.freeze({ roomId: 'turn_gallery_zone', floorId: 0, kind: 'corridor', x: 0, z: 0, hx: 3.4, hz: 3.4, floorY: 0, ceiling: 3.5 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'turn_gallery_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'ashlar_stone' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'weathered_stone' }),
  ]),
});

export default Object.freeze({
  id: ID,
  name: '庭院旅馆环廊转角跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
