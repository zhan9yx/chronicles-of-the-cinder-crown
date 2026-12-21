/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_accessible.js
 * Pack: pack_cx_complex_prototypes
 * Courtyard hotel step-free accessible guestroom bay (8m x 4m x 8m, room_bay interface):
 * level flush timber and honed-stone floor with zero thresholds, generous central turning
 * circle, widened 1.5m x 2.4m corridor entrance on -Z, continuous wall-mounted brushed
 * brass grab rails, low-height oak double bed with transfer clearance, open knee-clear
 * writing desk, curbless glazed-tile wet-room partition with wall-hung basin and shower
 * bench, and twin low-sill arched daylight windows on the +Z facade across three native
 * LOD resolutions.
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ID = 'cx_courtyard_hotel_accessible';

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_accessible_corridor_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -3.4 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.4 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_accessible_bed',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 0.2, z: 1.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0.2, z: 1.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0.2, z: 1.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_accessible_desk',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0.2, z: -2.15 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.15, y: 0.2, z: -2.15 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 0.2, z: -2.15 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_accessible_basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0.2, z: -2.4 }), yaw: -Math.PI / 4 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.55, y: 0.2, z: -2.85 }), yaw: -Math.PI / 4 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0.2, z: -2.1 }), yaw: Math.PI * 0.75 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_accessible_corridor_door',
      kind: 'door',
      socket: 'sock_accessible_corridor_door',
      at: Object.freeze([0.0, 0.2, -3.75]),
    }),
    Object.freeze({
      id: 'port_accessible_bed',
      kind: 'rest',
      socket: 'sock_accessible_bed',
      at: Object.freeze([-2.3, 0.62, 1.0]),
    }),
    Object.freeze({
      id: 'port_accessible_desk',
      kind: 'surface',
      socket: 'sock_accessible_desk',
      at: Object.freeze([-2.9, 0.84, -2.15]),
      accepts: Object.freeze(['book', 'lantern', 'cup']),
      clearanceM: Object.freeze([0.6, 0.5, 0.6]),
    }),
    Object.freeze({
      id: 'port_accessible_basin',
      kind: 'water',
      socket: 'sock_accessible_basin',
      at: Object.freeze([3.07, 0.9, -3.11]),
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
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'guestroom', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.5 }),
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

export const complexMeta = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'accessible',
  interfaceId: 'room_bay',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.2, -4]),
      widthM: 1.5,
      heightM: 2.4,
      role: 'accessible_corridor_door',
    }),
  ]),
  walkSurfaces: Object.freeze(['step_free_accessible_floor']),
});

function clampInt(v, lo, hi) {
  const n = Math.floor(v);
  return n < lo ? lo : n > hi ? hi : n;
}

/**
 * Builds the 8m x 4m x 8m step-free accessible guestroom module at the requested LOD.
 * LOD0: 80x40x80 @ 0.10m, LOD1: 40x20x40 @ 0.20m, LOD2: 32x16x32 @ 0.25m.
 */
function buildLod2Shell(boxM, clearBoxM) {
  // Single-channel, 0.25m-aligned step-free shell (32x16x32 -> exact 8m x 4m x 8m)
  // Flush 0.25m floor slab with wet-zone stone, threshold strip & flat rug band
  boxM(-4.0, 0.0, -4.0, 4.0, 0.25, 4.0, 0xb88b58, 1);
  boxM(1.5, 0.0, -3.5, 3.5, 0.25, -0.5, 0xc7c2b6, 1);
  boxM(-0.75, 0.0, -4.0, 0.75, 0.25, -3.25, 0xd2c6b0, 1);
  boxM(-1.0, 0.0, -0.5, 1.25, 0.25, 2.25, 0xd8c39e, 1);

  // Perimeter structural walls: 0.50m thick, limestone dado + warm lime plaster
  boxM(-4.0, 0.25, -4.0, -3.5, 1.0, 4.0, 0xb8ab95, 1);
  boxM(-4.0, 1.0, -4.0, -3.5, 3.5, 4.0, 0xeadcc4, 1);
  boxM(3.5, 0.25, -4.0, 4.0, 1.0, 4.0, 0xb8ab95, 1);
  boxM(3.5, 1.0, -4.0, 4.0, 3.5, 4.0, 0xeadcc4, 1);

  // Corridor wall (-Z) with exact 1.50m x 2.50m step-free doorway (center [0, 1.2, -4])
  boxM(-4.0, 0.25, -4.0, 4.0, 1.0, -3.5, 0xb8ab95, 1);
  boxM(-4.0, 1.0, -4.0, 4.0, 3.5, -3.5, 0xeadcc4, 1);
  clearBoxM(-0.75, 0.25, -4.0, 0.75, 2.75, -3.5);
  boxM(-1.0, 0.25, -4.0, -0.75, 2.75, -3.5, 0xd2c6b0, 1);
  boxM(0.75, 0.25, -4.0, 1.0, 2.75, -3.5, 0xd2c6b0, 1);
  boxM(-1.0, 2.75, -4.0, 1.0, 3.0, -3.5, 0x472f1d, 1);

  // Exterior +Z facade with twin low-sill arched daylight windows
  boxM(-4.0, 0.25, 3.5, 4.0, 0.75, 4.0, 0xb8ab95, 1);
  boxM(-4.0, 0.75, 3.5, 4.0, 3.5, 4.0, 0xeadcc4, 1);
  for (const cx of [-1.75, 1.75]) {
    clearBoxM(cx - 1.0, 0.75, 3.5, cx + 1.0, 2.5, 4.0);
    clearBoxM(cx - 0.75, 2.5, 3.5, cx + 0.75, 2.75, 4.0);
    clearBoxM(cx - 0.5, 2.75, 3.5, cx + 0.5, 3.0, 4.0);
    boxM(cx - 1.25, 0.5, 3.5, cx + 1.25, 0.75, 4.0, 0xd2c6b0, 1);
    boxM(cx - 0.75, 3.0, 3.5, cx + 0.75, 3.25, 4.0, 0xd2c6b0, 1);
  }

  // Simplified wet-room celadon privacy screen (leaves wide curbless entry & turning circle)
  boxM(2.0, 0.25, -0.5, 3.5, 2.5, -0.25, 0x7fa39a, 1);

  // Upper ceiling slab & terracotta +Z cornice reaching y = 4.0m
  boxM(-4.0, 3.5, -4.0, 4.0, 3.75, 3.5, 0x8d613b, 1);
  boxM(-4.0, 3.75, -4.0, 4.0, 4.0, 3.5, 0xb8ab95, 1);
  boxM(-4.0, 3.5, 3.5, 4.0, 4.0, 4.0, 0xa85538, 1);
}

function build(options = {}) {
  const rawLod = options?.lodLevel ?? options?.lod ?? 0;
  const lod = rawLod >= 2 ? 2 : rawLod >= 1 ? 1 : 0;
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const W = Math.round(8 / vs);
  const H = Math.round(4 / vs);
  const D = Math.round(8 / vs);

  const g = grid(W, H, D, vs);

  const pal = {
    // Dressed limestone dado, facade masonry & flush honed wet-room stone
    stoneBase: paint('ashlar', 0xb8ab95),
    stoneLight: paint('ashlar', 0xd2c6b0),
    stoneDark: paint('ashlar', 0x877b69),
    wetStoneA: paint('ashlar', 0xc7c2b6),
    wetStoneB: paint('ashlar', 0xb3aea1),

    // Warm cream lime plaster walls & terracotta roof cornice
    plasterWarm: paint('plaster', 0xeadcc4),
    plasterShade: paint('plaster', 0xcfbe9f),
    tileTerracotta: paint('tile', 0xa85538),

    // Timber beams, slip-resistant wide-plank oak floor, furniture oak & cedar ceiling
    oakDark: paint('timber', 0x472f1d),
    oakMid: paint('timber', 0x6e4a2d),
    oakHoney: paint('timber', 0xa87846),
    oakFloorA: paint('timber', 0xb88b58),
    oakFloorB: paint('timber', 0xa57949),
    cedarCeiling: paint('timber', 0x8d613b),

    // Bedding textiles & flush low-pile woven rug accents
    linenCream: paint('silk', 0xf0e7d5),
    linenSage: paint('silk', 0x7c947d),
    throwClay: paint('silk', 0xb0593d),
    rugBorder: paint('silk', 0x8a6d4b),
    rugCenter: paint('silk', 0xd8c39e),

    // Glazed celadon wet-room partition tiles & ivory ceramic basin
    ceramicCeladon: paint('glaze', 0x7fa39a),
    ceramicIvory: paint('glaze', 0xece8dd),

    // Continuous brushed-brass grab rails, shower fittings & iron accents
    brassMain: paint('metal', 0xcfa044),
    brassBright: paint('metal', 0xebd17c),
    ironDark: paint('metal', 0x31363d),
  };

  const toX = (xm) => clampInt(Math.round((xm + 4) / vs), 0, W);
  const toY = (ym) => clampInt(Math.round(ym / vs), 0, H);
  const toZ = (zm) => clampInt(Math.round((zm + 4) / vs), 0, D);

  function boxM(x0, y0, z0, x1, y1, z1, color, mat = 1) {
    const ix0 = clampInt(toX(x0), 0, W - 1);
    const ix1 = clampInt(toX(x1) - 1, 0, W - 1);
    const iy0 = clampInt(toY(y0), 0, H - 1);
    const iy1 = clampInt(toY(y1) - 1, 0, H - 1);
    const iz0 = clampInt(toZ(z0), 0, D - 1);
    const iz1 = clampInt(toZ(z1) - 1, 0, D - 1);
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.box(ix0, iy0, iz0, ix1, iy1, iz1, color, mat);
  }

  function clearBoxM(x0, y0, z0, x1, y1, z1) {
    const ix0 = clampInt(toX(x0), 0, W - 1);
    const ix1 = clampInt(toX(x1) - 1, 0, W - 1);
    const iy0 = clampInt(toY(y0), 0, H - 1);
    const iy1 = clampInt(toY(y1) - 1, 0, H - 1);
    const iz0 = clampInt(toZ(z0), 0, D - 1);
    const iz1 = clampInt(toZ(z1) - 1, 0, D - 1);
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
  }

  if (lod === 2) {
    buildLod2Shell(boxM, clearBoxM);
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

  // 1. Step-free flush 8m x 8m floor slab (y = 0.0..0.2m, bufMinY = 0, zero raised curbs)
  const floorTopY = Math.max(0, toY(0.2) - 1);
  for (let iz = 0; iz < D; iz += 1) {
    const zm = (iz + 0.5) * vs - 4;
    for (let ix = 0; ix < W; ix += 1) {
      const xm = (ix + 0.5) * vs - 4;
      const inWetZone = xm >= 1.4 && zm <= -0.35 && zm >= -3.65;
      const inDoorStrip = Math.abs(xm) <= 0.85 && zm < -3.35;
      const inDrainLine = xm >= 3.1 && xm <= 3.28 && zm >= -3.1 && zm <= -0.9;
      const inFlatRug = xm >= -1.0 && xm <= 1.2 && zm >= -0.4 && zm <= 2.2;

      let floorFn;
      let mat = 1;
      if (inDrainLine) {
        floorFn = pal.brassMain;
      } else if (inWetZone) {
        const tu = Math.floor((xm + 4) / 0.5);
        const tv = Math.floor((zm + 4) / 0.5);
        floorFn = ((tu + tv) & 1) === 0 ? pal.wetStoneA : pal.wetStoneB;
      } else if (inDoorStrip) {
        floorFn = pal.stoneLight;
      } else if (inFlatRug) {
        const onEdge =
          xm < -0.82 || xm > 1.02 || zm < -0.22 || zm > 2.02;
        floorFn = onEdge ? pal.rugBorder : pal.rugCenter;
      } else {
        const plankRow = Math.floor((xm + 4) / 0.4);
        floorFn = (plankRow & 1) === 0 ? pal.oakFloorA : pal.oakFloorB;
      }

      for (let iy = 0; iy <= floorTopY; iy += 1) {
        if (iy === 0 && floorTopY > 0) {
          g.set(ix, iy, iz, pal.stoneDark(ix, iy, iz), 1);
        } else {
          g.set(ix, iy, iz, floorFn(ix, iy, iz), mat);
        }
      }
    }
  }

  // 2. Perimeter structural walls: -X, +X party walls & -Z corridor wall
  // Limestone lower dado (y = 0.2..1.0m) + warm cream lime plaster upper walls (y = 1.0..3.5m)
  boxM(-4.0, 0.2, -4.0, -3.55, 1.0, 4.0, pal.stoneBase, 1);
  boxM(-4.0, 1.0, -4.0, -3.55, 3.5, 4.0, pal.plasterWarm, 1);
  boxM(3.55, 0.2, -4.0, 4.0, 1.0, 4.0, pal.stoneBase, 1);
  boxM(3.55, 1.0, -4.0, 4.0, 3.5, 4.0, pal.plasterWarm, 1);

  // Corridor wall (-Z at z = -4.0..-3.55m) with widened 1.5m x 2.4m step-free doorway
  boxM(-4.0, 0.2, -4.0, 4.0, 1.0, -3.55, pal.stoneBase, 1);
  boxM(-4.0, 1.0, -4.0, 4.0, 3.5, -3.55, pal.plasterWarm, 1);
  clearBoxM(-0.75, 0.2, -4.0, 0.75, 2.6, -3.45);
  // Dressed stone door jambs, oak lintel & low-reach brass lever hardware
  boxM(-0.98, 0.2, -4.0, -0.75, 2.6, -3.5, pal.stoneLight, 1);
  boxM(0.75, 0.2, -4.0, 0.98, 2.6, -3.5, pal.stoneLight, 1);
  boxM(-1.1, 2.6, -4.0, 1.1, 2.85, -3.5, pal.oakDark, 1);
  boxM(0.72, 0.85, -3.62, 0.88, 1.0, -3.45, pal.brassBright, 1);

  // Half-timber vertical oak wall pilasters along -X and +X
  for (const zPost of [-3.6, -1.2, 1.2, 3.55]) {
    boxM(-3.65, 0.2, zPost - 0.14, -3.48, 3.5, zPost + 0.14, pal.oakDark, 1);
    boxM(3.48, 0.2, zPost - 0.14, 3.65, 3.5, zPost + 0.14, pal.oakDark, 1);
  }

  // 3. Exterior +Z Facade (z = 3.5..4.0m) with Twin Low-Sill Arched Daylight Windows
  boxM(-4.0, 0.2, 3.5, 4.0, 0.65, 4.0, pal.stoneBase, 1);
  boxM(-4.0, 0.65, 3.5, 4.0, 3.5, 4.0, pal.plasterWarm, 1);

  const izWin0 = toZ(3.4);
  const izWin1 = D - 1;
  for (const cx of [-1.7, 1.7]) {
    const halfW = 1.05;
    const sillY = 0.65;
    const springY = 2.0;
    const archR = halfW;

    // Carve low-sill arched window opening through +Z facade
    for (let ix = toX(cx - halfW); ix < toX(cx + halfW); ix += 1) {
      const xm = (ix + 0.5) * vs - 4;
      const dx = xm - cx;
      const archTopY =
        Math.abs(dx) <= archR
          ? springY + Math.sqrt(Math.max(0, archR * archR - dx * dx))
          : springY;
      const iy0 = toY(sillY);
      const iy1 = clampInt(toY(archTopY) - 1, iy0, H - 1);
      g.clearBox(ix, iy0, izWin0, ix, iy1, izWin1);

      // Carved limestone voussoir arch ring crowning the opening
      const iyArch0 = clampInt(toY(archTopY), 0, H - 1);
      const iyArch1 = clampInt(toY(archTopY + 0.22), 0, H - 1);
      if (iyArch1 >= iyArch0) {
        g.box(ix, iyArch0, toZ(3.5), ix, iyArch1, izWin1, pal.stoneLight, 1);
      }
    }

    // Low limestone exterior sill & warm oak interior window ledge (seated eye-level view)
    boxM(cx - halfW - 0.16, 0.52, 3.45, cx + halfW + 0.16, 0.66, 4.0, pal.stoneLight, 1);
    boxM(cx - halfW - 0.12, 0.54, 3.15, cx + halfW + 0.12, 0.66, 3.55, pal.oakHoney, 1);

    // Dark-oak perimeter jambs, central mullion & horizontal transom bar
    boxM(cx - halfW - 0.1, 0.66, 3.58, cx - halfW + 0.04, springY + 0.05, 3.92, pal.oakDark, 1);
    boxM(cx + halfW - 0.04, 0.66, 3.58, cx + halfW + 0.1, springY + 0.05, 3.92, pal.oakDark, 1);
    boxM(cx - 0.06, 0.66, 3.65, cx + 0.06, springY + archR - 0.08, 3.88, pal.oakMid, 1);
    boxM(cx - halfW + 0.04, springY - 0.06, 3.65, cx + halfW - 0.04, springY + 0.06, 3.88, pal.oakMid, 1);
  }

  // 4. Continuous Wall-Mounted Brushed-Brass Grab Rails (y = 0.85..0.95m)
  // Flanking corridor wall rails (-Z)
  boxM(-3.45, 0.86, -3.52, -1.02, 0.96, -3.38, pal.brassMain, 1);
  boxM(1.02, 0.86, -3.52, 3.45, 0.96, -3.38, pal.brassMain, 1);
  // Left wall continuous grab rail (-X, along entry, desk & window approach)
  boxM(-3.52, 0.86, -3.45, -3.38, 0.96, -0.35, pal.brassMain, 1);
  boxM(-3.52, 0.86, 2.05, -3.38, 0.96, 3.42, pal.brassMain, 1);
  // Right wall continuous grab rail (+X, running through wet room & lounge wall)
  boxM(3.38, 0.86, -3.45, 3.52, 0.96, 3.42, pal.brassMain, 1);
  // Central +Z pier grab rail between the two low-sill arched windows
  boxM(-0.55, 0.86, 3.38, 0.55, 0.96, 3.52, pal.brassMain, 1);
  // Wall mounting rosettes on LOD0/LOD1
  if (lod < 2) {
    for (const bx of [-3.1, -1.5, 1.5, 3.1]) {
      boxM(bx - 0.06, 0.82, -3.56, bx + 0.06, 1.0, -3.46, pal.ironDark, 1);
    }
    for (const bz of [-2.8, -1.0, 0.8, 2.6]) {
      boxM(3.46, 0.82, bz - 0.06, 3.56, 1.0, bz + 0.06, pal.ironDark, 1);
    }
  }

  // 5. Low-Height Accessible Wide Oak Bed (-X side, x = -3.45..-1.25, z = 0.0..2.0)
  // Recessed oak base & low platform (total mattress height ~0.58m for easy transfer)
  boxM(-3.35, 0.2, 0.12, -1.38, 0.36, 1.88, pal.oakDark, 1);
  boxM(-3.45, 0.34, 0.0, -1.25, 0.45, 2.0, pal.oakHoney, 1);
  // Headboard against -X wall
  boxM(-3.52, 0.2, -0.04, -3.32, 1.32, 2.04, pal.oakMid, 1);
  boxM(-3.5, 1.24, -0.06, -3.28, 1.38, 2.06, pal.oakDark, 1);
  // Mattress, sage linen sheet, clay folded throw & twin pillows
  boxM(-3.3, 0.45, 0.06, -1.3, 0.62, 1.94, pal.linenCream, 1);
  boxM(-2.85, 0.54, 0.04, -1.28, 0.65, 1.96, pal.linenSage, 1);
  boxM(-1.95, 0.58, 0.04, -1.26, 0.68, 1.96, pal.throwClay, 1);
  boxM(-3.26, 0.62, 0.2, -2.86, 0.78, 0.9, pal.linenCream, 1);
  boxM(-3.26, 0.62, 1.1, -2.86, 0.78, 1.8, pal.linenCream, 1);

  // Low oak bedside nightstand beside headboard (z = -0.85..-0.15)
  boxM(-3.48, 0.2, -0.82, -2.78, 0.56, -0.16, pal.oakMid, 1);
  boxM(-3.5, 0.54, -0.86, -2.74, 0.62, -0.12, pal.oakHoney, 1);
  boxM(-2.82, 0.38, -0.58, -2.72, 0.46, -0.4, pal.brassBright, 1);

  // 6. Open Knee-Clear Accessible Writing Desk (-X front bay, x = -3.48..-2.35, z = -3.0..-1.3)
  // Full unobstructed knee clearance beneath desktop (y = 0.2..0.72m)
  boxM(-3.48, 0.2, -3.0, -2.4, 0.74, -2.84, pal.oakDark, 1);
  boxM(-3.48, 0.2, -1.46, -2.4, 0.74, -1.3, pal.oakDark, 1);
  boxM(-3.48, 0.72, -3.06, -2.32, 0.84, -1.24, pal.oakHoney, 1);
  // Desktop brass pen tray & low bedside storage cubby
  boxM(-3.15, 0.84, -2.45, -2.85, 0.92, -1.85, pal.brassMain, 1);

  // 7. Step-Free Glazed-Tile Wet-Room Partition & Accessible Bath Fixtures (+X, -Z quadrant)
  // Half-open privacy screen at z = -0.45..-0.25 (x = 1.9..3.55), leaving wide 1.4m curbless entry
  boxM(1.9, 0.2, -0.46, 3.55, 2.55, -0.24, pal.oakDark, 1);
  boxM(2.04, 0.32, -0.44, 3.44, 2.42, -0.26, pal.ceramicCeladon, 1);
  // Brass grab rail mounted on the wet-room face of the partition screen
  boxM(2.15, 0.86, -0.54, 3.3, 0.96, -0.42, pal.brassMain, 1);

  // Glazed celadon splashback tiling along the wet-room +X and -Z walls
  boxM(3.48, 0.2, -3.55, 3.58, 2.4, -0.46, pal.ceramicCeladon, 1);
  boxM(1.5, 0.2, -3.58, 3.55, 2.4, -3.48, pal.ceramicCeladon, 1);

  // Wall-hung knee-clear ivory ceramic washbasin (x = 2.65..3.48, z = -3.48..-2.75, y = 0.74..0.90m)
  boxM(2.68, 0.74, -3.48, 3.46, 0.9, -2.75, pal.ceramicIvory, 1);
  clearBoxM(2.82, 0.8, -3.35, 3.34, 0.92, -2.88);
  // Brass gooseneck tap & towel rail
  boxM(3.04, 0.9, -3.46, 3.16, 1.12, -3.28, pal.brassBright, 1);
  boxM(2.0, 0.88, -3.48, 2.55, 0.96, -3.34, pal.brassMain, 1);

  // Wall-mounted oak fold-down shower bench & brass shower riser on +X wet-room wall
  boxM(2.92, 0.48, -2.25, 3.48, 0.58, -1.25, pal.oakHoney, 1);
  boxM(3.25, 0.2, -2.12, 3.45, 0.48, -1.98, pal.ironDark, 1);
  boxM(3.25, 0.2, -1.52, 3.45, 0.48, -1.38, pal.ironDark, 1);
  // Brass shower riser column & overhead fixture (no water voxels)
  boxM(3.38, 1.05, -0.98, 3.5, 2.25, -0.84, pal.brassMain, 1);
  boxM(3.08, 2.12, -1.04, 3.46, 2.26, -0.78, pal.brassBright, 1);

  // Low oak luggage bench near +X, +Z lounge corner (leaves turning circle completely open)
  boxM(2.45, 0.2, 1.0, 3.42, 0.46, 2.2, pal.oakMid, 1);
  boxM(2.48, 0.46, 1.04, 3.38, 0.54, 2.16, pal.linenSage, 1);

  // 8. Exposed Timber Ceiling Beams, Cedar Deck & Limestone-Terracotta Roof Cornice (y = 3.35..4.0m)
  for (const bz of [-3.4, -1.7, 0.0, 1.7, 3.4]) {
    boxM(-3.8, 3.35, bz - 0.14, 3.8, 3.6, bz + 0.14, pal.oakDark, 1);
  }
  boxM(-4.0, 3.6, -4.0, 4.0, 3.8, 3.55, pal.cedarCeiling, 1);
  // Full 8m x 8m upper roof slab & terracotta +Z cornice reaching y = 4.0m
  boxM(-4.0, 3.8, -4.0, 4.0, 4.0, 3.55, pal.stoneBase, 1);
  boxM(-4.0, 3.78, 3.5, 4.0, 4.0, 4.0, pal.tileTerracotta, 1);

  // Unlit ceiling brass ring pendant fixtures
  for (const hz of [-1.7, 1.7]) {
    boxM(-0.08, 2.95, hz - 0.08, 0.08, 3.38, hz + 0.08, pal.ironDark, 1);
    boxM(-0.18, 2.82, hz - 0.18, 0.18, 2.98, hz + 0.18, pal.brassBright, 1);
  }

  if (lod === 0) {
    const proxy = {
      dimX: g.dimX,
      dimY: g.dimY,
      dimZ: g.dimZ,
      box(ax, ay, az, bx, by, bz, col) {
        const x0 = Math.max(1, Math.min(ax, bx));
        const x1 = Math.min(3, Math.max(ax, bx));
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
    const stamp = wallFrame(proxy, 'left', 4);
    steppedPier(stamp, {
      center: 20,
      base: 10,
      spring: 26,
      half: 2,
      stone: pal.stoneBase,
      trim: pal.stoneLight,
    });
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

export default Object.freeze({
  id: ID,
  name: '庭院旅馆无障碍客房跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
