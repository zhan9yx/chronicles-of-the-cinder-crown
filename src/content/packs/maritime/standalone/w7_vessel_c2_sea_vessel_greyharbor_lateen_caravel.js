/**
 * @file src/content/packs/maritime/standalone/w7_vessel_c2_sea_vessel_greyharbor_lateen_caravel.js
 * Wave S2W7-P2-02 (Seat 4): Greyharbor Lateen Caravel (V-COAST, L=19.5m, beam=5.25m).
 * 3-segment planked oak hull (`stern` / `mid` / `bow`) at native VS = 0.0625m, hollow dry bilge,
 * walk-in aft quarterdeck cabin (headroom 2.375m >= 2.2m), pure-data XPBD lateen mainsail & mizzen
 * in clothParts, riggingLines, windPropulsion, fluidContainers, roomKit, interactionSockets,
 * and strict atomicSpec v1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c2_sea_vessel_greyharbor_lateen_caravel';

const VS = 0.0625;
const SEG_X = 96; // 6.00m wide (actual beam = 5.25m)
const SEG_Y = 120; // 7.50m tall
const SEG_Z = 104; // 6.50m per segment -> 3 segments = 19.50m total length
const CX = 48;
const CZ = 52;

const DECK_Y = 26; // 1.625m weather deck
const DECK_M = DECK_Y * VS;
const CABIN_CEIL_Y = 64; // 4.00m -> interior headroom = 2.375m >= 2.2m

export const spec = Object.freeze({
  id: entryId,
  name: '灰港三角帆轻帆船',
  nameEn: 'Greyharbor Lateen Caravel',
  category: 'vessel',
  subCategory: 'coastal_caravel',
  functionalSlotType: 'cargo_vessel',
  voxelSizeMeters: VS,
  realWorldDimensionsM: Object.freeze({ length: 19.5, beam: 5.25, height: 7.0 }),
  deckHeadroomM: 2.375,
  hullClass: 'V-COAST',
  palette: Object.freeze({
    hullDark: 0x35322e,
    hullMain: 0x5d564d,
    hullAlt: 0x73695c,
    deckPlank: 0x9b896b,
    cabinWood: 0x6b5a47,
    ironDark: 0x2f3438,
    brass: 0xc29e53,
    ropeHemp: 0xa28c62,
  }),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 72,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.81,
  rudderTorqueNm: 19200,
  maxHullSpeedMps: 9.6,
  draftM: 1.45,
  displacementTons: 34.0,
  propulsionMode: 'lateen_sail_twin_mast',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: `${entryId}_dry_hull_bilge`,
    kind: 'hull_bilge',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 8400,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.8, 0.25, -7.8]),
      max: Object.freeze([1.8, 1.45, 7.2]),
    }),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'caravel_lateen_main_xpbd',
    kind: 'sail',
    material: 'silk',
    colorHex: 0xede5d2,
    widthM: 6.4,
    heightM: 8.2,
    anchorTop: Object.freeze([0, 13.8, 2.2]),
    anchorBottom: Object.freeze([0, 3.6, -2.6]),
    mastAxis: Object.freeze([0, 1, 0]),
    stiffness: 0.86,
    damping: 0.15,
  }),
  Object.freeze({
    id: 'caravel_lateen_mizzen_xpbd',
    kind: 'sail',
    material: 'silk',
    colorHex: 0xe2d8c2,
    widthM: 4.4,
    heightM: 5.8,
    anchorTop: Object.freeze([0, 10.8, -3.4]),
    anchorBottom: Object.freeze([0, 4.2, -7.8]),
    mastAxis: Object.freeze([0, 1, 0]),
    stiffness: 0.84,
    damping: 0.16,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'caravel_forestay', material: 'rope', from: Object.freeze([0, 2.3, 9.2]), to: Object.freeze([0, 12.6, 1.8]), radiusM: 0.02 }),
  Object.freeze({ id: 'caravel_shroud_port', material: 'rope', from: Object.freeze([-2.5, 1.7, 1.6]), to: Object.freeze([0, 12.4, 1.8]), radiusM: 0.018 }),
  Object.freeze({ id: 'caravel_shroud_stbd', material: 'rope', from: Object.freeze([2.5, 1.7, 1.6]), to: Object.freeze([0, 12.4, 1.8]), radiusM: 0.018 }),
  Object.freeze({ id: 'caravel_mizzen_stay', material: 'rope', from: Object.freeze([0, 4.1, -8.6]), to: Object.freeze([0, 9.8, -3.8]), radiusM: 0.016 }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ node: 'kp_caravel_helm', kind: 'hinge', axis: Object.freeze([0, 1, 0]), pivotLocal: Object.freeze({ x: 0, y: 2.55, z: -6.4 }), rangeDeg: Object.freeze([-45, 45]) }),
  Object.freeze({ node: 'kp_caravel_hatch', kind: 'hinge', axis: Object.freeze([1, 0, 0]), pivotLocal: Object.freeze({ x: 0, y: DECK_M + 0.2, z: 3.0 }), rangeDeg: Object.freeze([0, 95]) }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'caravel_helm_station',
    part: 'kp_caravel_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -5.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -6.4 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: DECK_M, z: -5.4 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'caravel_cabin_entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -1.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -2.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -1.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'caravel_cargo_hatch',
    part: 'kp_caravel_hatch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: DECK_M, z: 2.4 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 2.4 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: DECK_M, z: 2.4 }), yaw: -Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'caravel_helm', kind: 'helm', socket: 'caravel_helm_station', node: 'kp_caravel_helm', at: Object.freeze([0, 2.55, -6.4]) }),
    Object.freeze({ id: 'caravel_cabin_door', kind: 'door', socket: 'caravel_cabin_entry', at: Object.freeze([0, DECK_M, -2.8]) }),
    Object.freeze({
      id: 'caravel_hold_cargo',
      kind: 'cargo',
      socket: 'caravel_cargo_hatch',
      node: 'kp_caravel_hatch',
      at: Object.freeze([0, 0.75, 2.4]),
      accepts: Object.freeze(['trade_crate', 'barrel', 'grain_sack', 'rope_coil']),
      clearanceM: Object.freeze([2.2, 1.2, 3.0]),
    }),
    Object.freeze({
      id: 'caravel_chart_storage',
      kind: 'storage',
      socket: 'caravel_cabin_entry',
      at: Object.freeze([1.0, DECK_M + 0.6, -4.6]),
      accepts: Object.freeze(['chart', 'spyglass', 'lantern', 'ledger', 'coin_pouch']),
      slots: 8,
    }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([5.25, 4.0, 19.5]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, DECK_M, -4.6]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_oak', 'trim_brass']) }),
    Object.freeze({ id: 'hold_stair', kind: 'stair', at: Object.freeze([0, 0.375, 2.6]), yaw: 0, sizeM: Object.freeze([1.2, 1.3125, 2.0]), options: Object.freeze(['hold_ladder']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_deck', floorId: 0, kind: 'deck', x: 0, z: 2.2, hx: 1.9, hz: 4.2, floorY: DECK_M, ceiling: 2.375 }),
        Object.freeze({ roomId: 'aft_cabin', floorId: 0, kind: 'cabin', x: 0, z: -4.4, hx: 1.65, hz: 2.4, floorY: DECK_M, ceiling: 2.375 }),
        Object.freeze({ roomId: 'dry_hold', floorId: -1, kind: 'hold', x: 0, z: 1.2, hx: 1.5, hz: 2.8, floorY: 0.375, ceiling: 1.25 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'deck_to_cabin',
          kind: 'walk',
          from: 'main_deck',
          to: 'aft_cabin',
          points: Object.freeze([
            Object.freeze([0, DECK_M, -1.9]),
            Object.freeze([0, DECK_M, -2.1]),
          ]),
        }),
        Object.freeze({
          id: 'hold_stair',
          kind: 'stair',
          from: 'dry_hold',
          to: 'main_deck',
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'main_deck_focus', kind: 'room', at: Object.freeze([0, DECK_M, 2.2]) }),
        Object.freeze({ id: 'aft_cabin_focus', kind: 'room', at: Object.freeze([0, DECK_M, -4.4]) }),
        Object.freeze({ id: 'dry_hold_focus', kind: 'room', at: Object.freeze([0, 0.375, 1.2]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'aft_cabin' }),
      ]),
    }),
    Object.freeze({
      id: 'hold_ladder',
      kind: 'stair',
      widthM: 0.8,
      points: Object.freeze([
        Object.freeze([0, 0, -0.5]),
        Object.freeze([0, 1.25, 0.5]),
      ]),
    }),
    Object.freeze({ id: 'trim_oak', kind: 'wall', material: 'timber' }),
    Object.freeze({ id: 'trim_brass', kind: 'wall', material: 'brass' }),
  ]),
});

function halfBeamVoxels(zM) {
  if (zM < -9.75 || zM > 9.75) return 0;
  if (zM < -6.2) return Math.max(12, Math.round(42 * (0.62 + 0.38 * Math.sin(((zM + 9.75) / 3.55) * Math.PI * 0.5))));
  if (zM > 4.5) return Math.max(5, Math.round(42 * Math.sin(((9.75 - zM) / 5.25) * Math.PI * 0.55)));
  return 42; // 2*42*0.0625 = 5.25m beam
}

function makePainters() {
  return {
    dark: paint('timber', spec.palette.hullDark),
    main: paint('timber', spec.palette.hullMain),
    alt: paint('timber', spec.palette.hullAlt),
    deck: paint('timber', spec.palette.deckPlank),
    cabin: paint('timber', spec.palette.cabinWood),
    iron: paint('metal', spec.palette.ironDark),
    brass: paint('metal', spec.palette.brass),
    rope: paint('thatch', spec.palette.ropeHemp),
  };
}

function buildSegment(segName, zOffsetM, P, options) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, {
    voxelSizeMeters: VS,
    centerX: CX,
    centerZ: CZ,
  });

  for (let lz = 0; lz < SEG_Z; lz++) {
    const zM = zOffsetM + (lz - CZ) * VS;
    const hb = halfBeamVoxels(zM);
    if (hb <= 0) continue;
    const botHb = Math.max(4, hb - 10);
    const isHold = zM >= -1.6 && zM <= 4.0;

    // Grounded flat keel & lower planking (y=0..5)
    g.box(CX - botHb, 0, lz, CX + botHb, 3, lz, P.dark, 'timber');
    g.box(CX - hb + 4, 4, lz, CX + hb - 4, 5, lz, P.main, 'timber');

    // Solid oak bow stempost & closed aft stern transom (zero open ends or split prow!)
    if (zM >= 8.8 || hb <= 9) {
      g.box(CX - hb, 4, lz, CX + hb, DECK_Y + 10, lz, P.dark, 'timber');
      g.box(CX - hb, DECK_Y + 11, lz, CX + hb, DECK_Y + 12, lz, P.iron, 'metal');
      continue;
    }
    if (zM <= -9.3) {
      g.box(CX - hb, 4, lz, CX + hb, DECK_Y + 10, lz, P.main, 'timber');
      g.box(CX - hb, DECK_Y + 11, lz, CX + hb, DECK_Y + 12, lz, P.brass, 'metal');
      continue;
    }

    for (const side of [-1, 1]) {
      const x0 = side < 0 ? CX - hb : CX + hb - 4;
      g.box(x0, 6, lz, x0 + 4, DECK_Y, lz, ((lz >> 2) & 1) ? P.main : P.alt, 'timber');
      // Raised bulwark + iron strake
      g.box(x0, DECK_Y + 1, lz, x0 + 4, DECK_Y + 10, lz, P.cabin, 'timber');
      g.box(x0, DECK_Y + 11, lz, x0 + 4, DECK_Y + 12, lz, P.iron, 'metal');
    }

    if (isHold) {
      g.box(CX - hb + 5, 6, lz, CX + hb - 5, 6, lz, P.deck, 'timber');
    } else {
      g.box(CX - hb + 4, DECK_Y - 1, lz, CX + hb - 4, DECK_Y, lz, P.deck, 'timber');
    }

    // Walk-in aft quarterdeck cabin (zM in [-7.2, -2.0], headroom y=27..64 = 2.375m)
    if (zM >= -7.2 && zM <= -2.0) {
      const cw = Math.min(hb - 4, 28);
      if (zM <= -6.9 || zM >= -2.3) {
        g.box(CX - cw, DECK_Y + 1, lz, CX + cw, CABIN_CEIL_Y, lz, P.cabin, 'timber');
        if (zM >= -2.3) {
          g.box(CX - 10, DECK_Y + 1, lz, CX + 10, DECK_Y + 32, lz, 0, 'air');
        }
      } else {
        g.box(CX - cw, DECK_Y + 1, lz, CX - cw + 3, CABIN_CEIL_Y, lz, P.cabin, 'timber');
        g.box(CX + cw - 3, DECK_Y + 1, lz, CX + cw, CABIN_CEIL_Y, lz, P.cabin, 'timber');
      }
      g.box(CX - cw - 2, CABIN_CEIL_Y + 1, lz, CX + cw + 2, CABIN_CEIL_Y + 3, lz, P.dark, 'timber');
      g.box(CX - cw - 1, CABIN_CEIL_Y + 4, lz, CX + cw + 1, CABIN_CEIL_Y + 5, lz, P.brass, 'metal');
    }
  }

  // Main mast lower step in mid segment
  if (segName === 'mid') {
    const mz = CZ + Math.round(1.6 / VS);
    g.box(CX - 3, DECK_Y, mz - 3, CX + 3, SEG_Y - 1, mz + 3, P.dark, 'timber');
    g.box(CX - 4, DECK_Y + 18, mz - 4, CX + 4, DECK_Y + 20, mz + 4, P.iron, 'metal');
  }

  // Mizzen mast lower step & brass stern lantern in stern segment
  if (segName === 'stern') {
    const mz = CZ + Math.round(2.4 / VS);
    g.box(CX - 2, CABIN_CEIL_Y, mz - 2, CX + 2, SEG_Y - 1, mz + 2, P.dark, 'timber');
    const lz = CZ - Math.round(2.6 / VS);
    g.box(CX - 3, CABIN_CEIL_Y + 4, lz - 3, CX + 3, CABIN_CEIL_Y + 14, lz + 3, P.brass, 'metal');
    g.box(CX - 1, 2, lz - 4, CX + 1, DECK_Y + 12, lz, P.iron, 'metal');
  }

  // Bow stem & bowsprit in bow segment
  if (segName === 'bow') {
    const bz = CZ + Math.round(2.8 / VS);
    g.box(CX - 2, DECK_Y + 2, bz - 10, CX + 2, DECK_Y + 6, bz + 8, P.alt, 'timber');
    g.box(CX - 2, DECK_Y + 7, bz + 2, CX + 2, DECK_Y + 12, bz + 6, P.brass, 'metal');
  }

  options?.inspectGrid?.(g, segName);
  return buildCraftAssetHandle(`${entryId}_${segName}`, g, {
    lodLevel: options?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function buildLateenMastRig(rigName, heightVox, sparHalfLen, P, options) {
  const gx = 32;
  const gy = Math.min(160, heightVox);
  const gz = Math.min(180, sparHalfLen * 2 + 12);
  const cx = Math.floor(gx / 2);
  const cz = Math.floor(gz / 2);
  const g = new VoxelCraftGrid(gx, gy, gz, { voxelSizeMeters: VS, centerX: cx, centerZ: cz });
  const topY = Math.round(gy * 0.65);
  g.box(cx - 3, 0, cz - 3, cx + 3, topY, cz + 3, P.dark, 'timber');
  g.box(cx - 2, topY, cz - 2, cx + 2, gy - 6, cz + 2, P.alt, 'timber');
  g.box(cx - 3, gy - 6, cz - 3, cx + 3, gy - 2, cz + 3, P.brass, 'metal');
  // Crow's nest ring
  g.box(cx - 8, topY - 4, cz - 8, cx + 8, topY, cz + 8, P.dark, 'timber');
  g.box(cx - 8, topY, cz - 8, cx + 8, topY + 2, cz + 8, P.brass, 'metal');
  // Angled Mediterranean lateen yard spar slung diagonally across mast
  for (let dz = -sparHalfLen; dz <= sparHalfLen; dz++) {
    const sy = Math.round(topY - 8 - dz * 0.42);
    if (sy >= 4 && sy < gy - 4) {
      g.box(cx + 3, sy - 1, cz + dz, cx + 5, sy + 1, cz + dz, P.dark, 'timber');
    }
  }
  options?.inspectGrid?.(g, rigName);
  return buildCraftAssetHandle(`${entryId}_${rigName}`, g, {
    lodLevel: options?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function computeAssembledBounds(parts) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const p of parts) {
    const b = p.bounds;
    const o = p.localOffset;
    if (!b) continue;
    minX = Math.min(minX, b.min.x + o.x);
    minY = Math.min(minY, b.min.y + o.y);
    minZ = Math.min(minZ, b.min.z + o.z);
    maxX = Math.max(maxX, b.max.x + o.x);
    maxY = Math.max(maxY, b.max.y + o.y);
    maxZ = Math.max(maxZ, b.max.z + o.z);
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

export function build(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();
  const segDefs = [
    { name: 'stern', zOffsetM: -6.5 },
    { name: 'mid', zOffsetM: 0.0 },
    { name: 'bow', zOffsetM: 6.5 },
  ];
  const specs = [
    ...segDefs.map((s) => ({
      name: s.name,
      localOffset: { x: 0, y: 0, z: s.zOffsetM },
      handle: buildSegment(s.name, s.zOffsetM, P, options),
    })),
    {
      name: 'mainmast_rig',
      localOffset: { x: 0, y: 7.25, z: 1.6 },
      handle: buildLateenMastRig('mainmast_rig', 140, 68, P, options),
    },
    {
      name: 'mizzen_rig',
      localOffset: { x: 0, y: 7.25, z: -4.1 },
      handle: buildLateenMastRig('mizzen_rig', 100, 44, P, options),
    },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: false,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || s.handle.buffers,
    children: s.handle.object3D.children || [],
  }));

  const bounds = computeAssembledBounds(parts);
  let vertexCount = 0, triangleCount = 0, solidVoxels = 0;
  for (const p of parts) {
    vertexCount += p.stats?.vertexCount || 0;
    triangleCount += p.stats?.triangleCount || 0;
    solidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  return {
    id: entryId,
    entryId,
    groundOffsetY: 0,
    object3D: {
      name: entryId,
      position: { x: 0, y: 0, z: 0 },
      children,
      bounds,
      dispose() {
        for (const s of specs) s.handle.dispose?.();
      },
    },
    parts,
    bounds,
    stats: Object.freeze({ vertexCount, triangleCount, solidVoxels, partCount: parts.length, voxelSizeMeters: VS }),
    spec,
    windPropulsion,
    fluidContainers,
    clothParts,
    riggingLines,
    kineticParts,
    interactionSockets,
    atomicSpec,
    roomKit,
    glassPanes: [],
    get disposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const s of specs) s.handle.dispose?.();
    },
  };
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  windPropulsion,
  fluidContainers,
  clothParts,
  riggingLines,
  kineticParts,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
  buildVisual,
});
