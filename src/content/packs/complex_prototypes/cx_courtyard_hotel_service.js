/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_service.js
 * Session 4 Phase 2 Bonus Wave CX01 (seat neon04):
 * Courtyard Hotel north service entrance bay (8m x 4m x 8m complex prototype)
 * with three true voxel LOD tiers (0.10m / 0.20m / 0.25m). Features rough flagstone
 * flooring, cast-iron drainage trench grating, wide cart portals with heavy
 * timber lintels and stone bumper corner guards, interior west unloading stone
 * dock, east timber crate shelving rack, coffered ceiling beams, and heavy
 * stepped stone eaves cornice.
 */

import { grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ENTRY_ID = 'cx_courtyard_hotel_service';

const complexMeta = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'service',
  interfaceId: 'service',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.4, 4]),
      widthM: 3.2,
      heightM: 2.8,
      role: 'street',
    }),
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.4, -4]),
      widthM: 2.8,
      heightM: 2.8,
      role: 'back_of_house',
    }),
  ]),
  walkSurfaces: Object.freeze(['service_stone_floor']),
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
    floorBase: paint('ashlar', 0x62666b),
    floorDark: paint('ashlar', 0x474b52),
    floorWarm: paint('ashlar', 0x7c766c),
    plinthStone: paint('ashlar', 0x78736a),
    ashlarMid: paint('ashlar', 0x9c9486),
    ashlarLight: paint('ashlar', 0xb8afa0),
    plasterWarm: paint('plaster', 0xd6cab4),
    plasterShade: paint('plaster', 0xbfb299),
    corniceSlate: paint('tile', 0x4f565e),
    timberDark: paint('timber', 0x452d1d),
    timberMid: paint('timber', 0x69452a),
    timberLight: paint('timber', 0x8c623d),
    crateLight: paint('timber', 0xb58a55),
    crateDark: paint('timber', 0x876238),
    ironDark: paint('metal', 0x2a2f36),
    ironMid: paint('metal', 0x444b54),
    ironBright: paint('metal', 0x6c7582),
    drainDark: paint('ashlar', 0x202429),
    hempRope: paint('silk', 0xc2a46d),
    slateBoard: paint('ashlar', 0x2e353d),
    chalkPale: paint('plaster', 0xe8e2d5),
    terracottaAccent: paint('glaze', 0x9e4b34),
  };
}

function buildServiceBay(lod) {
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const dimX = Math.round(8 / vs);
  const dimY = Math.round(4 / vs);
  const dimZ = Math.round(8 / vs);
  const g = grid(dimX, dimY, dimZ, vs);

  if (lod === 2) {
    // Low-poly LOD2 architectural shell (0.25m grid, 32x16x32, single draw, no interior props)
    boxM(g, vs, 0.0, 0.0, 0.0, 8.0, 0.25, 8.0, 0x62666b);
    boxM(g, vs, 0.0, 0.25, 0.0, 0.5, 3.75, 8.0, 0xd6cab4);
    boxM(g, vs, 7.5, 0.25, 0.0, 8.0, 3.75, 8.0, 0xd6cab4);
    boxM(g, vs, 0.0, 0.25, 0.0, 8.0, 3.75, 0.75, 0xd6cab4);
    boxM(g, vs, 0.0, 0.25, 7.25, 8.0, 3.75, 8.0, 0xd6cab4);
    // Lower stone plinth band & corner ashlar pilasters
    boxM(g, vs, 0.0, 0.25, 0.0, 8.0, 1.0, 0.75, 0x78736a);
    boxM(g, vs, 0.0, 0.25, 7.25, 8.0, 1.0, 8.0, 0x78736a);
    for (const [px0, px1] of [[0.0, 0.75], [7.25, 8.0]]) {
      for (const [pz0, pz1] of [[0.0, 0.75], [7.25, 8.0]]) {
        boxM(g, vs, px0, 0.25, pz0, px1, 3.75, pz1, 0x9c9486);
      }
    }
    // Heavy timber portal lintels & roof cornice
    boxM(g, vs, 1.75, 3.25, 7.25, 6.25, 3.75, 8.0, 0x452d1d);
    boxM(g, vs, 2.0, 3.25, 0.0, 6.0, 3.75, 0.75, 0x452d1d);
    boxM(g, vs, 0.0, 3.75, 0.0, 8.0, 4.0, 8.0, 0x4f565e);
    // Clear +Z (3.50m x 3.00m >= 3.2m x 2.8m) and -Z (3.00m x 3.00m >= 2.8m x 2.8m) portals
    clearBoxM(g, vs, 2.25, 0.25, 7.25, 5.75, 3.25, 8.0);
    clearBoxM(g, vs, 2.5, 0.25, 0.0, 5.5, 3.25, 0.75);
    return g;
  }

  const pal = makePalette();

  // 1. Strictly flat grounded rough cobblestone/flagstone service floor (0..0.2m -> gy = 0)
  boxM(g, vs, 0.0, 0.0, 0.0, 8.0, 0.2, 8.0, pal.floorBase);
  boxM(g, vs, 0.6, 0.0, 0.0, 1.0, 0.2, 8.0, pal.floorDark);
  boxM(g, vs, 7.0, 0.0, 0.0, 7.4, 0.2, 8.0, pal.floorDark);
  boxM(g, vs, 3.0, 0.0, 0.0, 3.4, 0.2, 8.0, pal.floorWarm);
  boxM(g, vs, 4.6, 0.0, 0.0, 5.0, 0.2, 8.0, pal.floorWarm);

  // Cast-iron drainage trench grating across the +Z street loading threshold (z = 6.4..6.9)
  boxM(g, vs, 2.2, 0.0, 6.4, 5.8, 0.2, 6.9, pal.drainDark);
  boxM(g, vs, 2.2, 0.0, 6.4, 5.8, 0.2, 6.5, pal.ironMid);
  boxM(g, vs, 2.2, 0.0, 6.8, 5.8, 0.2, 6.9, pal.ironMid);
  const barStep = lod === 0 ? 0.2 : 0.4;
  for (let x = 2.3; x <= 5.7; x += barStep) {
    boxM(g, vs, x, 0.0, 6.4, x + vs, 0.2, 6.9, pal.ironBright);
  }

  // 2. Structural stone walls enclosing the 8m x 4m x 8m bay
  boxM(g, vs, 0.0, 0.2, 0.0, 0.6, 1.0, 8.0, pal.plinthStone);
  boxM(g, vs, 0.0, 1.0, 0.0, 0.6, 3.5, 8.0, pal.plasterWarm);
  boxM(g, vs, 7.4, 0.2, 0.0, 8.0, 1.0, 8.0, pal.plinthStone);
  boxM(g, vs, 7.4, 1.0, 0.0, 8.0, 3.5, 8.0, pal.plasterWarm);

  boxM(g, vs, 0.0, 0.2, 0.0, 8.0, 1.0, 0.7, pal.plinthStone);
  boxM(g, vs, 0.0, 1.0, 0.0, 8.0, 3.5, 0.7, pal.plasterWarm);
  boxM(g, vs, 0.0, 0.2, 7.3, 8.0, 1.0, 8.0, pal.plinthStone);
  boxM(g, vs, 0.0, 1.0, 7.3, 8.0, 3.5, 8.0, pal.plasterWarm);

  // Corner structural ashlar pilasters spanning full wall height (y = 0.2..3.6)
  for (const [px0, px1] of [[0.0, 0.8], [7.2, 8.0]]) {
    for (const [pz0, pz1] of [[0.0, 0.9], [7.1, 8.0]]) {
      boxM(g, vs, px0, 0.2, pz0, px1, 3.6, pz1, pal.ashlarMid);
    }
  }
  boxM(g, vs, 0.0, 0.2, 3.6, 0.8, 3.5, 4.4, pal.ashlarMid);
  boxM(g, vs, 7.2, 0.2, 3.6, 8.0, 3.5, 4.4, pal.ashlarMid);

  // 3. Open drive-through portals matching complexMeta.portals
  clearBoxM(g, vs, 2.4, 0.2, 7.2, 5.6, 3.0, 8.0);
  clearBoxM(g, vs, 2.6, 0.2, 0.0, 5.4, 3.0, 0.8);

  // +Z portal jambs & lintel
  boxM(g, vs, 2.0, 0.2, 7.2, 2.4, 3.0, 8.0, pal.ashlarLight);
  boxM(g, vs, 5.6, 0.2, 7.2, 6.0, 3.0, 8.0, pal.ashlarLight);
  boxM(g, vs, 1.8, 3.0, 7.1, 6.2, 3.4, 8.0, pal.timberDark);
  boxM(g, vs, 2.0, 3.0, 7.9, 6.0, 3.3, 8.0, pal.timberMid);

  // -Z portal jambs & lintel
  boxM(g, vs, 2.2, 0.2, 0.0, 2.6, 3.0, 0.8, pal.ashlarLight);
  boxM(g, vs, 5.4, 0.2, 0.0, 5.8, 3.0, 0.8, pal.ashlarLight);
  boxM(g, vs, 2.0, 3.0, 0.0, 6.0, 3.4, 0.9, pal.timberDark);

  // Iron tie-straps bolting the heavy timber lintels (LOD0 & LOD1)
  for (const sx of [2.3, 4.0, 5.6]) {
    boxM(g, vs, sx, 3.0, 7.9, sx + 0.2, 3.4, 8.0, pal.ironDark);
    boxM(g, vs, sx, 3.0, 0.0, sx + 0.2, 3.4, 0.1, pal.ironDark);
  }

  // Tapered stone bumper corner guards flanking the +Z street portal
  for (const [bx0, bx1] of [[1.9, 2.4], [5.6, 6.1]]) {
    boxM(g, vs, bx0, 0.2, 7.2, bx1, 1.1, 8.0, pal.plinthStone);
    boxM(g, vs, bx0 + 0.1, 1.1, 7.3, bx1 - 0.1, 1.3, 7.9, pal.ashlarLight);
    boxM(g, vs, bx0, 0.6, 7.2, bx1, 0.8, 8.0, pal.ironMid);
  }

  // 4. Coffered ceiling timber joists, roof deck & heavy stepped stone cornice (y = 3.4..4.0)
  for (const jz of [1.4, 2.8, 4.0, 5.2, 6.6]) {
    boxM(g, vs, 0.5, 3.4, jz - 0.15, 7.5, 3.7, jz + 0.15, pal.timberMid);
  }
  boxM(g, vs, 0.0, 3.7, 0.0, 8.0, 3.9, 8.0, pal.ashlarMid);
  boxM(g, vs, 0.0, 3.5, 7.5, 8.0, 3.8, 8.0, pal.ashlarLight);
  boxM(g, vs, 0.0, 3.5, 0.0, 8.0, 3.8, 0.5, pal.ashlarLight);
  boxM(g, vs, 0.0, 3.8, 0.0, 8.0, 4.0, 8.0, pal.corniceSlate);
  boxM(g, vs, 0.5, 3.9, 0.5, 7.5, 4.0, 7.5, pal.floorBase);

  for (let cx = 0.6; cx <= 7.4; cx += 0.85) {
    boxM(g, vs, cx, 3.4, 7.8, cx + 0.25, 3.6, 8.0, pal.plinthStone);
    boxM(g, vs, cx, 3.4, 0.0, cx + 0.25, 3.6, 0.2, pal.plinthStone);
  }

  // 5. West interior side-wall unloading stone platform
  boxM(g, vs, 0.6, 0.2, 1.2, 1.9, 0.9, 6.2, pal.plinthStone);
  boxM(g, vs, 0.6, 0.9, 1.2, 2.0, 1.0, 6.2, pal.ashlarLight);
  boxM(g, vs, 1.9, 0.7, 1.3, 2.0, 0.9, 6.1, pal.timberDark);
  if (lod === 0) {
    boxM(g, vs, 1.9, 0.9, 1.2, 2.0, 1.0, 6.2, pal.ironMid);
  }

  boxM(g, vs, 0.8, 1.0, 1.5, 1.6, 1.6, 2.3, pal.crateLight);
  clearBoxM(g, vs, 0.9, 1.2, 1.6, 1.5, 1.6, 2.2);
  boxM(g, vs, 0.8, 1.0, 2.6, 1.6, 1.5, 3.3, pal.crateDark);
  clearBoxM(g, vs, 0.9, 1.2, 2.7, 1.5, 1.5, 3.2);
  boxM(g, vs, 0.9, 1.0, 4.4, 1.4, 1.7, 4.9, pal.terracottaAccent);
  boxM(g, vs, 1.0, 1.0, 5.2, 1.6, 1.2, 5.8, pal.hempRope);
  boxM(g, vs, 0.6, 1.7, 4.8, 0.7, 2.5, 6.0, pal.timberDark);
  boxM(g, vs, 0.6, 1.8, 4.9, 0.7, 2.4, 5.9, pal.slateBoard);
  if (lod === 0) {
    boxM(g, vs, 0.6, 2.2, 5.1, 0.7, 2.3, 5.7, pal.chalkPale);
    boxM(g, vs, 0.6, 2.0, 5.1, 0.7, 2.1, 5.5, pal.chalkPale);
  }

  // 6. East interior empty wooden crate shelving rack
  for (const uz of [1.4, 3.7, 5.9]) {
    boxM(g, vs, 6.2, 0.2, uz, 6.4, 2.8, uz + 0.2, pal.timberDark);
    boxM(g, vs, 7.2, 0.2, uz, 7.4, 2.8, uz + 0.2, pal.timberDark);
  }
  for (const sy of [0.9, 1.7, 2.5]) {
    boxM(g, vs, 6.2, sy, 1.4, 7.4, sy + 0.12, 6.1, pal.timberLight);
  }
  boxM(g, vs, 6.4, 1.0, 1.7, 7.2, 1.5, 2.5, pal.crateLight);
  clearBoxM(g, vs, 6.5, 1.2, 1.8, 7.1, 1.5, 2.4);
  boxM(g, vs, 6.4, 1.0, 4.2, 7.2, 1.5, 5.0, pal.crateDark);
  clearBoxM(g, vs, 6.5, 1.2, 4.3, 7.1, 1.5, 4.9);
  boxM(g, vs, 6.4, 1.8, 2.8, 7.2, 2.3, 3.6, pal.crateLight);
  clearBoxM(g, vs, 6.5, 2.0, 2.9, 7.1, 2.3, 3.5);

  // 7. Decorative unlit forged-iron wall lantern brackets on +Z street facade (LOD0 only)
  if (lod === 0) {
    for (const bx of [1.4, 6.5]) {
      strand(
        g,
        [
          [Math.round(bx / vs), Math.round(2.4 / vs), Math.round(7.9 / vs)],
          [Math.round(bx / vs), Math.round(2.6 / vs), Math.round(7.9 / vs)],
        ],
        pal.ironDark
      );
      boxM(g, vs, bx - 0.1, 2.3, 7.9, bx + 0.1, 2.6, 8.0, pal.ironBright);
    }

    const rawRear = wallFrame(g, 'rear', 4);
    const stampRear = (u0, v0, d0, u1, v1, d1, color) => rawRear(u0, v0, d0, u1, v1, d1, color, 1);
    steppedPier(stampRear, { center: 12, base: 2, spring: 32, half: 2, stone: pal.ashlarMid, trim: pal.ashlarLight });
    steppedPier(stampRear, { center: 67, base: 2, spring: 32, half: 2, stone: pal.ashlarMid, trim: pal.ashlarLight });

    const rawFront = wallFrame(g, 'front', 75);
    const stampFront = (u0, v0, d0, u1, v1, d1, color) => rawFront(u0, v0, d0, u1, v1, d1, color, 1);
    steppedPier(stampFront, { center: 9, base: 2, spring: 32, half: 2, stone: pal.ashlarMid, trim: pal.ashlarLight });
    steppedPier(stampFront, { center: 70, base: 2, spring: 32, half: 2, stone: pal.ashlarMid, trim: pal.ashlarLight });
  }

  return g;
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'service_street_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: 4.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: 4.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: 3.1 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'service_boh_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: -3.1 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: -4.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: -4.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'service_unloading_dock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.2, z: -0.3 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.7, y: 1.0, z: -0.3 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.2, z: -0.3 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'service_crate_rack',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0.2, z: -0.3 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.7, y: 1.0, z: -0.3 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0.2, z: -0.3 }), yaw: -Math.PI / 2 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'service_street_door', kind: 'door', socket: 'service_street_door', at: Object.freeze([0, 0.2, 4.0]) }),
    Object.freeze({ id: 'service_boh_door', kind: 'door', socket: 'service_boh_door', at: Object.freeze([0, 0.2, -4.0]) }),
    Object.freeze({
      id: 'service_unloading_dock',
      kind: 'surface',
      socket: 'service_unloading_dock',
      at: Object.freeze([-2.7, 1.0, -0.3]),
      accepts: Object.freeze(['crate', 'sack', 'box']),
      clearanceM: Object.freeze([0.8, 0.8, 0.8]),
    }),
    Object.freeze({
      id: 'service_crate_rack',
      kind: 'storage',
      socket: 'service_crate_rack',
      at: Object.freeze([2.7, 1.0, -0.3]),
      accepts: Object.freeze(['crate', 'sack', 'supply']),
      slots: 6,
    }),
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
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'service', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.6 }),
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

export function build(options = {}) {
  const lod = Math.max(0, Math.min(2, Math.floor(Number(options?.lodLevel ?? options?.lod ?? 0) || 0)));
  const g = buildServiceBay(lod);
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
  name: '庭院旅馆北后勤入口跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
