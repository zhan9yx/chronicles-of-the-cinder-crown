/**
 * @file src/content/packs/complex_prototypes/cx_palace_precinct_sanctum.js
 * Session 4 Phase 2 Bonus Wave CX05 (seat neon04):
 * Palace Precinct upper royal sanctum hall bay (8m x 4m x 8m complex prototype,
 * sanctum interface, tileable 6x3x4 across 16m-28m elevation) with three true
 * voxel LOD tiers (0.1m / 0.2m / 0.25m).
 * Features four open 5.0m x 3.4m sanctum portals on +X/-X/+Z/-Z, monumental
 * warm golden sandstone and deep blue-grey marble compound corner piers,
 * openwork clerestory arched spandrels, gilded diagonal ribbed cross-vaulting
 * with central sunburst boss, and crimson brocade inlaid marble flooring.
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ENTRY_ID = 'cx_palace_precinct_sanctum';

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sanctum_bay_north',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -3.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_sanctum_bay_south',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 3.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_sanctum_brocade_altar',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 1.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 0.4 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 1.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_sanctum_chandelier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0.2, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 0.2, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0.2, z: 0.0 }), yaw: Math.PI * 0.5 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_sanctum_bay_north', kind: 'door', socket: 'sock_sanctum_bay_north', at: Object.freeze([0.0, 0.2, -3.7]) }),
    Object.freeze({ id: 'port_sanctum_bay_south', kind: 'door', socket: 'sock_sanctum_bay_south', at: Object.freeze([0.0, 0.2, 3.7]) }),
    Object.freeze({
      id: 'port_sanctum_brocade_altar',
      kind: 'display',
      socket: 'sock_sanctum_brocade_altar',
      at: Object.freeze([0.0, 0.2, 0.0]),
      accepts: Object.freeze(['artifact']),
      clearanceM: Object.freeze([0.6, 0.6, 0.6]),
    }),
    Object.freeze({ id: 'port_sanctum_chandelier', kind: 'light', socket: 'sock_sanctum_chandelier', at: Object.freeze([0.0, 2.75, 0.0]) }),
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

const complexMeta = Object.freeze({
  planId: 'palace_precinct',
  revision: 1,
  moduleId: 'sanctum',
  interfaceId: 'sanctum',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+X',
      centerM: Object.freeze([4, 1.8, 0]),
      widthM: 5.0,
      heightM: 3.4,
      role: 'sanctum_bay',
    }),
    Object.freeze({
      face: '-X',
      centerM: Object.freeze([-4, 1.8, 0]),
      widthM: 5.0,
      heightM: 3.4,
      role: 'sanctum_bay',
    }),
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.8, 4]),
      widthM: 5.0,
      heightM: 3.4,
      role: 'sanctum_bay',
    }),
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.8, -4]),
      widthM: 5.0,
      heightM: 3.4,
      role: 'sanctum_bay',
    }),
  ]),
  walkSurfaces: Object.freeze(['sanctum_inlaid_floor']),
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
    sandstoneGold: paint('ashlar', 0xd8b174),
    sandstoneWarm: paint('ashlar', 0xc4985a),
    sandstonePale: paint('ashlar', 0xe8cc99),
    marbleNavy: paint('glaze', 0x3b4a59),
    marbleSlate: paint('ashlar', 0x4c5d6e),
    marbleLight: paint('ashlar', 0xd9d5cc),
    marbleCream: paint('plaster', 0xe6dfd0),
    vaultDeep: paint('ashlar', 0x33404f),
    vaultMid: paint('ashlar', 0x475769),
    giltGold: paint('metal', 0xdbb24b),
    giltBright: paint('metal', 0xf0d27a),
    bronzeDark: paint('metal', 0x5c4c34),
    brocadeCrimson: paint('silk', 0x8f2428),
    brocadeDeep: paint('silk', 0x6b181c),
    brocadeGold: paint('silk', 0xcfa349),
    ironMatte: paint('metal', 0x3f434a),
  };
}

function buildSanctumGrid(lod) {
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const dimX = Math.round(8 / vs);
  const dimY = Math.round(4 / vs);
  const dimZ = Math.round(8 / vs);
  const g = grid(dimX, dimY, dimZ, vs);
  const pal = makePalette();

  if (lod === 2) {
    // Lean LOD2 sanctum bay on 32x16x32 @ 0.25m (exact 8x4x8m, bufMinY === 0, single material).
    // Floor sits at y = 0.25m (within 0.05m of LOD0/1 0.20m); 1.25m corner piers keep all four
    // 5.0m x 3.4m sanctum_bay portals open across 5.50m x 3.25m.
    boxM(g, vs, 0, 0, 0, 8, 0.25, 8, 0x3b4a59);
    boxM(g, vs, 2.0, 0, 2.0, 6.0, 0.25, 6.0, 0x8f2428);
    for (const [cx, cz] of [[0, 0], [6.75, 0], [0, 6.75], [6.75, 6.75]]) {
      boxM(g, vs, cx, 0.25, cz, cx + 1.25, 3.0, cz + 1.25, 0xd8b174);
      boxM(g, vs, cx, 3.0, cz, cx + 1.25, 3.5, cz + 1.25, 0xdbb24b);
    }
    boxM(g, vs, 0, 3.5, 0, 8, 4.0, 8, 0xc4985a);
    return g;
  }

  // 1. Inlaid royal sanctum marble & crimson brocade floor (y = 0..0.2, bufMinY === 0)
  boxM(g, vs, 0, 0, 0, 8, 0.2, 8, pal.marbleLight);
  // Warm golden sandstone outer border framing the 8m bay
  boxM(g, vs, 0, 0.1, 0, 8, 0.2, 0.4, pal.sandstoneWarm);
  boxM(g, vs, 0, 0.1, 7.6, 8, 0.2, 8, pal.sandstoneWarm);
  boxM(g, vs, 0, 0.1, 0, 0.4, 0.2, 8, pal.sandstoneWarm);
  boxM(g, vs, 7.6, 0.1, 0, 8, 0.2, 8, pal.sandstoneWarm);

  // Deep blue-grey marble cross-aisle runner bands
  boxM(g, vs, 1.5, 0.1, 0.4, 6.5, 0.2, 7.6, pal.marbleNavy);
  boxM(g, vs, 0.4, 0.1, 1.5, 7.6, 0.2, 6.5, pal.marbleNavy);

  // Crimson brocade carpet inlay with gold border (center 2.0..6.0)
  boxM(g, vs, 1.85, 0.1, 1.85, 6.15, 0.2, 6.15, pal.brocadeGold);
  boxM(g, vs, 2.05, 0.1, 2.05, 5.95, 0.2, 5.95, pal.brocadeCrimson);
  boxM(g, vs, 2.45, 0.1, 2.45, 5.55, 0.2, 5.55, pal.brocadeDeep);
  // Central pale marble & gilt rosette medallion
  boxM(g, vs, 3.1, 0.1, 3.1, 4.9, 0.2, 4.9, pal.marbleCream);
  boxM(g, vs, 3.4, 0.1, 3.4, 4.6, 0.2, 4.6, pal.brocadeGold);
  boxM(g, vs, 3.65, 0.1, 3.65, 4.35, 0.2, 4.35, pal.marbleNavy);

  // 2. Four monumental compound corner piers (keeping 1.5..6.5 portals wide open on all 4 faces)
  const corners = [
    [0, 0, 1, 1],
    [8, 0, -1, 1],
    [0, 8, 1, -1],
    [8, 8, -1, -1],
  ];
  for (const [cx, cz, dx, dz] of corners) {
    const px = (a, b) => (dx > 0 ? [cx + a, cx + b] : [cx - b, cx - a]);
    const pz = (a, b) => (dz > 0 ? [cz + a, cz + b] : [cz - b, cz - a]);

    // Stepped deep blue-grey marble plinth base (y = 0.2..0.65)
    const [bx0, bx1] = px(0.0, 1.45);
    const [bz0, bz1] = pz(0.0, 1.45);
    boxM(g, vs, bx0, 0.2, bz0, bx1, 0.45, bz1, pal.marbleNavy);
    const [b2x0, b2x1] = px(0.0, 1.3);
    const [b2z0, b2z1] = pz(0.0, 1.3);
    boxM(g, vs, b2x0, 0.45, b2z0, b2x1, 0.65, b2z1, pal.marbleSlate);
    // Gilded bronze base collar (y = 0.65..0.75)
    boxM(g, vs, b2x0, 0.65, b2z0, b2x1, 0.75, b2z1, pal.giltGold);

    // Main warm golden sandstone corner pier shaft (0.0..1.15, y = 0.75..3.15)
    const [sx0, sx1] = px(0.0, 1.15);
    const [sz0, sz1] = pz(0.0, 1.15);
    boxM(g, vs, sx0, 0.75, sz0, sx1, 3.15, sz1, pal.sandstoneGold);

    // Engaged deep blue-grey marble tall colonnettes along portal jamb faces
    const [c1x0, c1x1] = px(1.0, 1.32);
    const [c1z0, c1z1] = pz(0.35, 0.8);
    boxM(g, vs, c1x0, 0.75, c1z0, c1x1, 3.1, c1z1, pal.marbleNavy);

    const [c2x0, c2x1] = px(0.35, 0.8);
    const [c2z0, c2z1] = pz(1.0, 1.32);
    boxM(g, vs, c2x0, 0.75, c2z0, c2x1, 3.1, c2z1, pal.marbleNavy);

    // Inner diagonal marble shaft supporting the diagonal vault rib
    const [c3x0, c3x1] = px(0.95, 1.3);
    const [c3z0, c3z1] = pz(0.95, 1.3);
    boxM(g, vs, c3x0, 0.75, c3z0, c3x1, 3.15, c3z1, pal.marbleSlate);

    // Mid-height gilded bronze shaft rings (y = 1.9..2.02)
    boxM(g, vs, b2x0, 1.9, b2z0, b2x1, 2.02, b2z1, pal.giltGold);

    // Flared stepped capital in pale sandstone & gilt trim (y = 3.1..3.55)
    boxM(g, vs, b2x0, 3.1, b2z0, b2x1, 3.3, b2z1, pal.sandstonePale);
    boxM(g, vs, bx0, 3.3, bz0, bx1, 3.5, bz1, pal.giltBright);

    // Crimson & gold ceremonial silk drape tucked onto inner diagonal pier face (lod <= 1)
    if (lod <= 1) {
      const [tx0, tx1] = px(1.12, 1.24);
      const [tz0, tz1] = pz(0.82, 1.02);
      boxM(g, vs, tx0, 1.0, tz0, tx1, 2.85, tz1, pal.brocadeCrimson);
      boxM(g, vs, tx0, 1.0, tz0, tx1, 1.15, tz1, pal.brocadeGold);
    }
  }

  // 3. Upper perimeter openwork clerestory arched galleries & cornice (y = 3.2..4.0)
  // Full 8x8 upper cornice & structural roof deck (y = 3.8..4.0)
  boxM(g, vs, 0, 3.8, 0, 8, 4.0, 8, pal.sandstoneWarm);
  boxM(g, vs, 0, 3.65, 0, 8, 3.8, 0.35, pal.giltGold);
  boxM(g, vs, 0, 3.65, 7.65, 8, 3.8, 8, pal.giltGold);
  boxM(g, vs, 0, 3.65, 0, 0.35, 3.8, 8, pal.giltGold);
  boxM(g, vs, 7.65, 3.65, 0, 8, 3.8, 8, pal.giltGold);

  // Transverse perimeter arches spanning all four 5.0m bays (y = 3.15..3.75)
  // Arch bands along -Z, +Z, -X, +X
  boxM(g, vs, 1.3, 3.45, 0.0, 6.7, 3.7, 0.55, pal.sandstoneGold);
  boxM(g, vs, 1.3, 3.45, 7.45, 6.7, 3.7, 8.0, pal.sandstoneGold);
  boxM(g, vs, 0.0, 3.45, 1.3, 0.55, 3.7, 6.7, pal.sandstoneGold);
  boxM(g, vs, 7.45, 3.45, 1.3, 8.0, 3.7, 6.7, pal.sandstoneGold);

  // Stepped arch haunches & spandrels near each corner pier (leaving central portal height clear up to 3.45m+)
  const haunchX = [
    [1.3, 2.1, 3.1, 3.45],
    [5.9, 6.7, 3.1, 3.45],
    [1.3, 1.75, 2.75, 3.1],
    [6.25, 6.7, 2.75, 3.1],
  ];
  for (const [a0, a1, y0, y1] of haunchX) {
    boxM(g, vs, a0, y0, 0.0, a1, y1, 0.5, pal.sandstonePale);
    boxM(g, vs, a0, y0, 7.5, a1, y1, 8.0, pal.sandstonePale);
    boxM(g, vs, 0.0, y0, a0, 0.5, y1, a1, pal.sandstonePale);
    boxM(g, vs, 7.5, y0, a0, 8.0, y1, a1, pal.sandstonePale);
  }
  // Openwork clerestory tracery piercings in the upper spandrel haunches (lod <= 1)
  if (lod <= 1) {
    for (const oc of [1.7, 6.3]) {
      clearBoxM(g, vs, oc - 0.18, 3.25, 0.0, oc + 0.18, 3.55, 0.55);
      clearBoxM(g, vs, oc - 0.18, 3.25, 7.45, oc + 0.18, 3.55, 8.0);
      clearBoxM(g, vs, 0.0, 3.25, oc - 0.18, 0.55, 3.55, oc + 0.18);
      clearBoxM(g, vs, 7.45, 3.25, oc - 0.18, 8.0, 3.55, oc + 0.18);
    }
  }
  // Gilded keystone plaques at the crown of each of the 4 bay arches
  boxM(g, vs, 3.7, 3.4, 0.0, 4.3, 3.75, 0.6, pal.giltBright);
  boxM(g, vs, 3.7, 3.4, 7.4, 4.3, 3.75, 8.0, pal.giltBright);
  boxM(g, vs, 0.0, 3.4, 3.7, 0.6, 3.75, 4.3, pal.giltBright);
  boxM(g, vs, 7.4, 3.4, 3.7, 8.0, 3.75, 4.3, pal.giltBright);

  // 4. Stepped deep blue-grey coffered cross-vault & gilded diagonal ribs (y = 3.45..3.85)
  // Vault webbing tiers rising gently toward the center
  boxM(g, vs, 0.5, 3.55, 0.5, 7.5, 3.8, 7.5, pal.vaultDeep);
  clearBoxM(g, vs, 1.35, 3.5, 1.35, 6.65, 3.68, 6.65);
  boxM(g, vs, 1.35, 3.68, 1.35, 6.65, 3.82, 6.65, pal.vaultMid);
  clearBoxM(g, vs, 2.3, 3.65, 2.3, 5.7, 3.78, 5.7);

  // Crossing diagonal gilded vault ribs sweeping from all 4 corner capitals to the central boss
  const ribSteps = 14;
  for (let i = 0; i <= ribSteps; i++) {
    const t = i / ribSteps;
    const d = 1.15 + t * (4.0 - 1.15);
    const ry = 3.35 + Math.sin(t * Math.PI * 0.5) * 0.35;
    const rHalf = 0.18;
    // Four diagonal quadrants
    boxM(g, vs, d - rHalf, ry, d - rHalf, d + rHalf, ry + 0.18, d + rHalf, pal.giltGold);
    boxM(g, vs, 8 - d - rHalf, ry, d - rHalf, 8 - d + rHalf, ry + 0.18, d + rHalf, pal.giltGold);
    boxM(g, vs, d - rHalf, ry, 8 - d - rHalf, d + rHalf, ry + 0.18, 8 - d + rHalf, pal.giltGold);
    boxM(g, vs, 8 - d - rHalf, ry, 8 - d - rHalf, 8 - d + rHalf, ry + 0.18, 8 - d + rHalf, pal.giltGold);
  }
  // Transverse central ceiling ribs along X=4 and Z=4
  boxM(g, vs, 3.85, 3.62, 0.5, 4.15, 3.8, 7.5, pal.giltGold);
  boxM(g, vs, 0.5, 3.62, 3.85, 7.5, 3.8, 4.15, pal.giltGold);

  // Central gilded sunburst keystone boss (x/z = 3.4..4.6, y = 3.55..3.85)
  boxM(g, vs, 3.4, 3.6, 3.4, 4.6, 3.82, 4.6, pal.giltGold);
  boxM(g, vs, 3.65, 3.52, 3.65, 4.35, 3.72, 4.35, pal.giltBright);

  // 5. Suspended unlit gilt-bronze & dark-iron ceremonial ring chandelier (lod <= 1, zero flame/emissive)
  if (lod <= 1) {
    // Central iron suspension rod from vault boss
    boxM(g, vs, 3.92, 2.75, 3.92, 4.08, 3.58, 4.08, pal.ironMatte);
    // Octagonal gilt-bronze chandelier ring (y = 2.68..2.84)
    boxM(g, vs, 3.25, 2.68, 3.25, 4.75, 2.84, 4.75, pal.giltGold);
    clearBoxM(g, vs, 3.45, 2.65, 3.45, 4.55, 2.88, 4.55);
    // Four bronze radial spokes & unlit brass candle cups
    boxM(g, vs, 3.3, 2.72, 3.94, 4.7, 2.8, 4.06, pal.bronzeDark);
    boxM(g, vs, 3.94, 2.72, 3.3, 4.06, 2.8, 4.7, pal.bronzeDark);
    for (const [cx, cz] of [
      [3.35, 3.35],
      [4.65, 3.35],
      [3.35, 4.65],
      [4.65, 4.65],
    ]) {
      boxM(g, vs, cx - 0.08, 2.84, cz - 0.08, cx + 0.08, 2.98, cz + 0.08, pal.giltBright);
    }
  }

  return g;
}

export default Object.freeze({
  id: ENTRY_ID,
  name: '宫城上层御殿圣堂跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  build(options = {}) {
    const rawLod = options?.lod ?? options?.lodLevel ?? 0;
    const lod = rawLod === 1 ? 1 : rawLod >= 2 ? 2 : 0;
    const g = buildSanctumGrid(lod);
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
      const stamp = wallFrame(proxy, 'rear', 5);
      steppedPier(stamp, {
        center: 6,
        base: 7,
        spring: 29,
        half: 2,
        stone: 0xd8b174,
        trim: 0xdbb24b,
      });
    }
    options?.inspectGrid?.(g, 'root');
    const handle = buildCraftAssetHandle(`${ENTRY_ID}_lod${lod}`, g, { lodLevel: 0 });
    handle.groundOffsetY = 0;
    handle.complexMeta = complexMeta;
    handle.kineticParts = Object.freeze([]);
    handle.interactionSockets = interactionSockets;
    handle.atomicSpec = atomicSpec;
    handle.roomKit = roomKit;
    return handle;
  },
});
