/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_twin.js
 * Session 4 Phase 2 Bonus Wave CX02 (seat neon04):
 * Courtyard Hotel standard twin guestroom bay (8m x 4m x 8m complex prototype,
 * room_bay interface) with three true voxel LOD tiers (0.10m / 0.20m / 0.25m).
 * Features paired arched exterior (+Z) windows with limestone sills and louvered
 * wooden shutters, corridor doorway (-Z), hardwood plank flooring, two symmetrical
 * oak single beds with shared nightstand, window-side writing desk, tall oak
 * wardrobe, and a tiled west wet-zone partition alcove with stone washbasin.
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ENTRY_ID = 'cx_courtyard_hotel_twin';

const complexMeta = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'twin',
  interfaceId: 'room_bay',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.2, -4]),
      widthM: 1.2,
      heightM: 2.3,
      role: 'corridor_door',
    }),
  ]),
  walkSurfaces: Object.freeze(['guestroom_wood_floor']),
});

function boxM(g, vs, x0, y0, z0, x1, y1, z1, col) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.floor(x0 / vs + 1e-6)));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.floor(y0 / vs + 1e-6)));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.floor(z0 / vs + 1e-6)));
  const ix1 = Math.max(ix0, Math.min(g.dimX - 1, Math.ceil(x1 / vs - 1e-6) - 1));
  const iy1 = Math.max(iy0, Math.min(g.dimY - 1, Math.ceil(y1 / vs - 1e-6) - 1));
  const iz1 = Math.max(iz0, Math.min(g.dimZ - 1, Math.ceil(z1 / vs - 1e-6) - 1));
  g.box(ix0, iy0, iz0, ix1, iy1, iz1, col);
}

function clearBoxM(g, vs, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.floor(x0 / vs + 1e-6)));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.floor(y0 / vs + 1e-6)));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.floor(z0 / vs + 1e-6)));
  const ix1 = Math.max(ix0, Math.min(g.dimX - 1, Math.ceil(x1 / vs - 1e-6) - 1));
  const iy1 = Math.max(iy0, Math.min(g.dimY - 1, Math.ceil(y1 / vs - 1e-6) - 1));
  const iz1 = Math.max(iz0, Math.min(g.dimZ - 1, Math.ceil(z1 / vs - 1e-6) - 1));
  g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
}

function makePalette() {
  return {
    woodFloor: paint('timber', 0x9c7448),
    woodFloorDark: paint('timber', 0x7d5a35),
    wetTile: paint('tile', 0xb8c4c7),
    wetTileDark: paint('tile', 0x7a8d94),
    plinthStone: paint('ashlar', 0x78736a),
    ashlarMid: paint('ashlar', 0x9c9486),
    ashlarLight: paint('ashlar', 0xbdb4a4),
    plasterWarm: paint('plaster', 0xd9cdb6),
    plasterInterior: paint('plaster', 0xebe3d3),
    corniceSlate: paint('tile', 0x4f565e),
    timberDark: paint('timber', 0x4a2f1d),
    timberOak: paint('timber', 0x784f2e),
    timberLight: paint('timber', 0xa67749),
    shutterTeal: paint('timber', 0x355e5c),
    shutterDark: paint('timber', 0x244242),
    linenWhite: paint('silk', 0xf2ede2),
    pillowCream: paint('silk', 0xfaf7f0),
    blanketTeal: paint('silk', 0x2d6b6e),
    blanketTrim: paint('silk', 0xc99c4c),
    rugCrimson: paint('silk', 0x8f2d2c),
    rugCream: paint('silk', 0xe0d2b4),
    brass: paint('metal', 0xc99c42),
    ceramicWhite: paint('glaze', 0xe8ecee),
    parchment: paint('plaster', 0xf0e4c8),
  };
}

function stampSingleBed(g, vs, x0, z0, pal, lod) {
  const x1 = x0 + 2.2;
  const z1 = z0 + 1.2;

  boxM(g, vs, x0, 0.2, z0, x0 + 0.15, 0.7, z0 + 0.15, pal.timberDark);
  boxM(g, vs, x0, 0.2, z1 - 0.15, x0 + 0.15, 0.7, z1, pal.timberDark);
  boxM(g, vs, x1 - 0.15, 0.2, z0, x1, 1.3, z0 + 0.15, pal.timberDark);
  boxM(g, vs, x1 - 0.15, 0.2, z1 - 0.15, x1, 1.3, z1, pal.timberDark);

  boxM(g, vs, x1 - 0.15, 0.4, z0, x1, 1.2, z1, pal.timberOak);
  boxM(g, vs, x0, 0.4, z0, x0 + 0.12, 0.7, z1, pal.timberOak);
  boxM(g, vs, x0 + 0.1, 0.4, z0 + 0.05, x1 - 0.1, 0.55, z1 - 0.05, pal.timberDark);
  boxM(g, vs, x0 + 0.12, 0.55, z0 + 0.08, x1 - 0.14, 0.8, z1 - 0.08, pal.linenWhite);
  boxM(g, vs, x0 + 0.12, 0.75, z0 + 0.06, x0 + 1.45, 0.9, z1 - 0.06, pal.blanketTeal);
  if (lod <= 1) {
    boxM(g, vs, x0 + 1.3, 0.8, z0 + 0.06, x0 + 1.45, 0.9, z1 - 0.06, pal.blanketTrim);
  }
  boxM(g, vs, x1 - 0.58, 0.8, z0 + 0.2, x1 - 0.18, 0.98, z1 - 0.2, pal.pillowCream);
}

function buildTwinGuestroom(lod) {
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const dimX = Math.round(8 / vs);
  const dimY = Math.round(4 / vs);
  const dimZ = Math.round(8 / vs);
  const g = grid(dimX, dimY, dimZ, vs);

  if (lod === 2) {
    // Low-poly LOD2 guestroom shell (0.25m grid, 32x16x32, single draw, culls interior props)
    boxM(g, vs, 0.0, 0.0, 0.0, 8.0, 0.25, 8.0, 0x9c7448);
    boxM(g, vs, 3.25, 0.0, 0.0, 4.75, 0.25, 0.5, 0xbdb4a4);
    boxM(g, vs, 0.0, 0.25, 0.0, 0.5, 3.75, 8.0, 0xd9cdb6);
    boxM(g, vs, 7.5, 0.25, 0.0, 8.0, 3.75, 8.0, 0xd9cdb6);
    boxM(g, vs, 0.0, 0.25, 0.0, 8.0, 3.75, 0.5, 0xd9cdb6);
    boxM(g, vs, 0.0, 0.25, 7.5, 8.0, 3.75, 8.0, 0xd9cdb6);
    // Exterior +Z plinth, corner pilasters & slate roof cornice
    boxM(g, vs, 0.0, 0.25, 7.5, 8.0, 1.0, 8.0, 0x78736a);
    for (const [px0, px1] of [[0.0, 0.5], [7.5, 8.0]]) {
      for (const [pz0, pz1] of [[0.0, 0.5], [7.5, 8.0]]) {
        boxM(g, vs, px0, 0.25, pz0, px1, 3.75, pz1, 0x9c9486);
      }
    }
    boxM(g, vs, 0.0, 3.75, 0.0, 8.0, 4.0, 8.0, 0x4f565e);
    // Clear -Z corridor doorway (1.50m x 2.50m, cleanly enclosing declared 1.2m x 2.3m portal)
    clearBoxM(g, vs, 3.25, 0.25, 0.0, 4.75, 2.75, 0.5);
    boxM(g, vs, 3.0, 0.25, 0.0, 3.25, 2.75, 0.5, 0x4a2f1d);
    boxM(g, vs, 4.75, 0.25, 0.0, 5.0, 2.75, 0.5, 0x4a2f1d);
    boxM(g, vs, 3.0, 2.75, 0.0, 5.0, 3.0, 0.5, 0x4a2f1d);
    // Clear paired +Z facade windows, limestone sills & flanking teal shutters
    for (const wx of [2.5, 5.5]) {
      clearBoxM(g, vs, wx - 0.75, 1.0, 7.5, wx + 0.75, 2.75, 8.0);
      boxM(g, vs, wx - 0.75, 0.75, 7.5, wx + 0.75, 1.0, 8.0, 0xbdb4a4);
      boxM(g, vs, wx - 1.25, 1.0, 7.5, wx - 0.75, 2.75, 8.0, 0x355e5c);
      boxM(g, vs, wx + 0.75, 1.0, 7.5, wx + 1.25, 2.75, 8.0, 0x355e5c);
    }
    return g;
  }

  const pal = makePalette();

  // 1. Strictly flat grounded floor slab at gy = 0..0.2m
  boxM(g, vs, 0.0, 0.0, 0.0, 8.0, 0.2, 8.0, pal.woodFloor);
  boxM(g, vs, 0.5, 0.0, 0.5, 7.5, 0.2, 0.8, pal.woodFloorDark);
  boxM(g, vs, 0.5, 0.0, 7.2, 7.5, 0.2, 7.5, pal.woodFloorDark);
  boxM(g, vs, 3.0, 0.0, 2.2, 5.2, 0.2, 5.2, pal.rugCrimson);
  boxM(g, vs, 3.2, 0.0, 2.4, 5.0, 0.2, 5.0, pal.rugCream);
  boxM(g, vs, 3.4, 0.0, 2.6, 4.8, 0.2, 4.8, pal.rugCrimson);
  boxM(g, vs, 0.5, 0.0, 0.5, 2.5, 0.2, 3.2, pal.wetTile);

  // 2. Perimeter structural walls enclosing the 8m x 4m x 8m bay
  boxM(g, vs, 0.0, 0.2, 0.0, 0.5, 0.9, 8.0, pal.plinthStone);
  boxM(g, vs, 0.0, 0.9, 0.0, 0.5, 3.6, 8.0, pal.plasterWarm);
  boxM(g, vs, 0.4, 0.2, 0.5, 0.5, 3.6, 7.4, pal.plasterInterior);

  boxM(g, vs, 7.5, 0.2, 0.0, 8.0, 0.9, 8.0, pal.plinthStone);
  boxM(g, vs, 7.5, 0.9, 0.0, 8.0, 3.6, 8.0, pal.plasterWarm);
  boxM(g, vs, 7.5, 0.2, 0.5, 7.6, 3.6, 7.4, pal.plasterInterior);

  boxM(g, vs, 0.0, 0.2, 0.0, 8.0, 0.9, 0.5, pal.plinthStone);
  boxM(g, vs, 0.0, 0.9, 0.0, 8.0, 3.6, 0.5, pal.plasterWarm);
  boxM(g, vs, 0.5, 0.2, 0.4, 7.5, 3.6, 0.5, pal.plasterInterior);

  boxM(g, vs, 0.0, 0.2, 7.4, 8.0, 0.9, 8.0, pal.plinthStone);
  boxM(g, vs, 0.0, 0.9, 7.4, 8.0, 3.6, 8.0, pal.plasterWarm);
  boxM(g, vs, 0.5, 0.2, 7.4, 7.5, 3.6, 7.5, pal.plasterInterior);

  // Corner ashlar pilasters
  for (const [px0, px1] of [[0.0, 0.6], [7.4, 8.0]]) {
    for (const [pz0, pz1] of [[0.0, 0.6], [7.4, 8.0]]) {
      boxM(g, vs, px0, 0.2, pz0, px1, 3.7, pz1, pal.ashlarMid);
    }
  }

  // 3. Corridor entrance doorway on -Z wall
  clearBoxM(g, vs, 3.4, 0.2, 0.0, 4.6, 2.5, 0.6);
  boxM(g, vs, 3.2, 0.2, 0.0, 3.4, 2.6, 0.5, pal.timberDark);
  boxM(g, vs, 4.6, 0.2, 0.0, 4.8, 2.6, 0.5, pal.timberDark);
  boxM(g, vs, 3.2, 2.5, 0.0, 4.8, 2.7, 0.5, pal.timberDark);
  boxM(g, vs, 3.4, 0.0, 0.0, 4.6, 0.2, 0.5, pal.ashlarLight);

  // 4. Exterior +Z facade paired arched windows with limestone sills & louvered wooden shutters
  const windowCenters = [2.4, 5.6];
  for (const wx of windowCenters) {
    clearBoxM(g, vs, wx - 0.7, 1.0, 7.3, wx + 0.7, 2.4, 8.0);
    clearBoxM(g, vs, wx - 0.5, 2.4, 7.3, wx + 0.5, 2.6, 8.0);
    clearBoxM(g, vs, wx - 0.3, 2.6, 7.3, wx + 0.3, 2.8, 8.0);

    boxM(g, vs, wx - 0.9, 0.8, 7.4, wx + 0.9, 1.0, 8.0, pal.ashlarLight);
    boxM(g, vs, wx - 0.7, 2.8, 7.6, wx + 0.7, 3.0, 8.0, pal.ashlarLight);

    boxM(g, vs, wx - 0.05, 1.0, 7.6, wx + 0.05, 2.7, 7.7, pal.timberDark);
    boxM(g, vs, wx - 0.7, 1.7, 7.6, wx + 0.7, 1.8, 7.7, pal.timberDark);

    for (const side of [-1, 1]) {
      const sx0 = side < 0 ? wx - 1.3 : wx + 0.8;
      const sx1 = sx0 + 0.5;
      boxM(g, vs, sx0, 1.0, 7.8, sx1, 2.6, 8.0, pal.shutterTeal);
      if (lod === 0) {
        for (let ly = 1.2; ly <= 2.4; ly += 0.3) {
          boxM(g, vs, sx0 + 0.1, ly, 7.9, sx1 - 0.1, ly + 0.1, 8.0, pal.shutterDark);
        }
      }
    }
  }

  // 5. Ceiling timber joists, solid roof deck & projecting +Z stone cornice
  for (const jz of [1.6, 3.2, 4.8, 6.4]) {
    boxM(g, vs, 0.4, 3.5, jz - 0.12, 7.6, 3.7, jz + 0.12, pal.timberOak);
  }
  boxM(g, vs, 0.0, 3.7, 0.0, 8.0, 3.9, 8.0, pal.ashlarMid);
  boxM(g, vs, 0.0, 3.6, 7.6, 8.0, 3.9, 8.0, pal.ashlarLight);
  boxM(g, vs, 0.0, 3.8, 0.0, 8.0, 4.0, 8.0, pal.corniceSlate);

  // 6. West wet-zone partition wall & stone washbasin alcove
  boxM(g, vs, 2.4, 0.2, 0.5, 2.6, 3.5, 3.2, pal.plasterInterior);
  boxM(g, vs, 0.5, 0.2, 3.0, 2.6, 3.5, 3.2, pal.plasterInterior);
  boxM(g, vs, 0.5, 0.2, 0.5, 0.6, 1.4, 3.0, pal.wetTileDark);
  boxM(g, vs, 0.5, 0.2, 0.5, 2.4, 1.4, 0.6, pal.wetTileDark);
  clearBoxM(g, vs, 2.3, 0.2, 1.9, 2.7, 2.3, 2.8);
  boxM(g, vs, 2.4, 2.3, 1.8, 2.6, 2.4, 2.9, pal.timberDark);
  boxM(g, vs, 0.6, 0.2, 0.7, 1.3, 0.9, 2.1, pal.timberOak);
  boxM(g, vs, 0.6, 0.9, 0.7, 1.3, 1.0, 2.1, pal.ashlarLight);
  boxM(g, vs, 0.7, 1.0, 1.1, 1.2, 1.15, 1.7, pal.ceramicWhite);

  // 7. Two symmetrical oak single beds & shared central nightstand
  stampSingleBed(g, vs, 5.2, 1.1, pal, lod);
  stampSingleBed(g, vs, 5.2, 4.6, pal, lod);

  boxM(g, vs, 6.6, 0.2, 3.0, 7.4, 0.9, 3.9, pal.timberOak);
  boxM(g, vs, 6.5, 0.9, 2.9, 7.4, 1.0, 4.0, pal.timberLight);
  boxM(g, vs, 6.6, 0.6, 3.3, 6.7, 0.7, 3.6, pal.brass);
  boxM(g, vs, 6.8, 1.0, 3.3, 7.1, 1.3, 3.6, pal.ceramicWhite);

  // 8. Window-side oak writing desk & chair
  boxM(g, vs, 1.4, 0.2, 6.3, 1.6, 0.9, 7.2, pal.timberDark);
  boxM(g, vs, 3.0, 0.2, 6.3, 3.2, 0.9, 7.2, pal.timberDark);
  boxM(g, vs, 1.3, 0.9, 6.2, 3.3, 1.0, 7.3, pal.timberLight);
  boxM(g, vs, 1.9, 1.0, 6.5, 2.7, 1.05, 7.0, pal.parchment);
  boxM(g, vs, 2.0, 0.2, 5.6, 2.6, 0.6, 6.2, pal.timberOak);
  boxM(g, vs, 2.0, 0.6, 5.6, 2.6, 1.2, 5.75, pal.timberDark);

  // 9. Tall double-door oak wardrobe
  boxM(g, vs, 0.6, 0.2, 3.7, 1.5, 2.4, 5.4, pal.timberOak);
  boxM(g, vs, 0.6, 2.4, 3.6, 1.6, 2.55, 5.5, pal.timberDark);
  boxM(g, vs, 1.45, 1.2, 4.4, 1.55, 1.5, 4.5, pal.brass);
  boxM(g, vs, 1.45, 1.2, 4.6, 1.55, 1.5, 4.7, pal.brass);

  if (lod === 0) {
    const frontRelief = wallFrame(g, 'front', 75);
    steppedPier(frontRelief, { center: 6, base: 2, spring: 28, half: 2, stone: pal.ashlarMid, trim: pal.ashlarLight });
    steppedPier(frontRelief, { center: 74, base: 2, spring: 28, half: 2, stone: pal.ashlarMid, trim: pal.ashlarLight });
  }

  return g;
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_twin_corridor_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -4.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -3.1 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_twin_bed_north',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.7, y: 0.2, z: -2.3 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.3, y: 0.8, z: -2.3 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 0.2, z: -2.3 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_twin_bed_south',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.7, y: 0.2, z: 1.2 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.3, y: 0.8, z: 1.2 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 0.2, z: 1.2 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_twin_writing_desk',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.7, y: 0.2, z: 1.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.7, y: 0.6, z: 1.9 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.7, y: 0.2, z: 1.0 }), yaw: Math.PI }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'twin_corridor_door', kind: 'door', socket: 'sock_twin_corridor_door', at: Object.freeze([0.0, 0.2, -4.0]) }),
    Object.freeze({ id: 'twin_bed_north', kind: 'rest', socket: 'sock_twin_bed_north', at: Object.freeze([2.3, 0.8, -2.3]) }),
    Object.freeze({ id: 'twin_bed_south', kind: 'rest', socket: 'sock_twin_bed_south', at: Object.freeze([2.3, 0.8, 1.2]) }),
    Object.freeze({ id: 'twin_writing_desk', kind: 'seat', socket: 'sock_twin_writing_desk', at: Object.freeze([-1.7, 0.6, 1.9]) }),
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
        Object.freeze({ roomId: 'twin_guestroom_zone', floorId: 0, kind: 'bedroom', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.7 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'twin_guestroom_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'ashlar_stone' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'weathered_stone' }),
  ]),
});

export function build(options = {}) {
  const lod = Math.max(0, Math.min(2, Math.floor(Number(options?.lodLevel ?? options?.lod ?? 0) || 0)));
  const g = buildTwinGuestroom(lod);
  options?.inspectGrid?.(g, 'root');
  const handle = buildCraftAssetHandle(ENTRY_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = complexMeta;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

export default Object.freeze({
  id: ENTRY_ID,
  name: '庭院旅馆双床客房跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
