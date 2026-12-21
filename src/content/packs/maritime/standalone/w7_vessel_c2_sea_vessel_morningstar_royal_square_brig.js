/**
 * @file src/content/packs/maritime/standalone/w7_vessel_c2_sea_vessel_morningstar_royal_square_brig.js
 * Wave S2W7-P2-02 (Seat 4): Morningstar Royal Square Brig (V-FLAG, L=42.0m, beam=11.0m).
 * 3-segment planked timber flagship hull (`stern` / `mid` / `bow`) at native VS = 0.0625m,
 * hollow dry lower gun deck (headroom 2.50m >= 2.4m), upper weather deck, walk-in royal great cabin
 * (headroom 2.625m >= 2.4m), multi-deck roomKit, pure-data XPBD square sails & jib in clothParts,
 * riggingLines, windPropulsion, fluidContainers, interactionSockets, and strict atomicSpec v1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c2_sea_vessel_morningstar_royal_square_brig';

const VS = 0.0625;
const SEG_X = 192; // 12.00m wide (actual beam = 11.00m)
const SEG_Y = 128; // 8.00m tall
const SEG_Z = 224; // 14.00m per segment -> 3 segments = 42.00m total length
const CX = 96;
const CZ = 112;

const LOWER_DECK_Y = 20; // 1.25m lower gun deck
const LOWER_DECK_M = LOWER_DECK_Y * VS;
const MAIN_DECK_Y = 60; // 3.75m weather deck (lower deck headroom = 2.50m >= 2.4m)
const MAIN_DECK_M = MAIN_DECK_Y * VS;
const CABIN_CEIL_Y = 102; // 6.375m (great cabin headroom = 2.625m >= 2.4m)

export const spec = Object.freeze({
  id: entryId,
  name: '晨星皇家方帆双桅战船',
  nameEn: 'Morningstar Royal Square Brig',
  category: 'vessel',
  subCategory: 'royal_square_brig',
  functionalSlotType: 'cargo_vessel',
  voxelSizeMeters: VS,
  realWorldDimensionsM: Object.freeze({ length: 42.0, beam: 11.0, height: 8.0 }),
  deckHeadroomM: 2.625,
  hullClass: 'V-FLAG',
  palette: Object.freeze({
    hullDark: 0x2b1e15,
    hullMain: 0x563c28,
    hullAlt: 0x6b4c33,
    deckPlank: 0x9c825c,
    royalBlue: 0x233b5d,
    brass: 0xd4ac53,
    ironDark: 0x31363b,
    ropeHemp: 0xa28c62,
  }),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 310,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.79,
  rudderTorqueNm: 82000,
  maxHullSpeedMps: 9.4,
  draftM: 3.2,
  displacementTons: 410.0,
  propulsionMode: 'twin_mast_square_rig',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: `${entryId}_dry_hull_bilge`,
    kind: 'hull_bilge',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 54000,
    boundsLocal: Object.freeze({
      min: Object.freeze([-4.2, 0.3, -17.5]),
      max: Object.freeze([4.2, 1.2, 16.5]),
    }),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'brig_fore_course_xpbd',
    kind: 'sail',
    material: 'silk',
    colorHex: 0xf0e9d8,
    widthM: 12.2,
    heightM: 8.8,
    anchorTop: Object.freeze([0, 15.6, 8.6]),
    anchorBottom: Object.freeze([0, 6.8, 8.6]),
    mastAxis: Object.freeze([0, 1, 0]),
    stiffness: 0.9,
    damping: 0.15,
  }),
  Object.freeze({
    id: 'brig_main_course_xpbd',
    kind: 'sail',
    material: 'silk',
    colorHex: 0xf0e9d8,
    widthM: 13.4,
    heightM: 9.4,
    anchorTop: Object.freeze([0, 16.8, -3.2]),
    anchorBottom: Object.freeze([0, 7.4, -3.2]),
    mastAxis: Object.freeze([0, 1, 0]),
    stiffness: 0.9,
    damping: 0.15,
  }),
  Object.freeze({
    id: 'brig_main_topsail_xpbd',
    kind: 'sail',
    material: 'silk',
    colorHex: 0xe6dcc6,
    widthM: 10.6,
    heightM: 6.8,
    anchorTop: Object.freeze([0, 24.4, -3.2]),
    anchorBottom: Object.freeze([0, 17.6, -3.2]),
    mastAxis: Object.freeze([0, 1, 0]),
    stiffness: 0.88,
    damping: 0.16,
  }),
  Object.freeze({
    id: 'brig_jib_xpbd',
    kind: 'sail',
    material: 'silk',
    colorHex: 0xe0d5bd,
    widthM: 6.2,
    heightM: 8.4,
    anchorTop: Object.freeze([0, 16.4, 8.8]),
    anchorBottom: Object.freeze([0, 4.8, 20.4]),
    mastAxis: Object.freeze([0, 1, 0]),
    stiffness: 0.86,
    damping: 0.16,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'brig_forestay', material: 'rope', from: Object.freeze([0, 4.5, 20.6]), to: Object.freeze([0, 22.8, 8.6]), radiusM: 0.032 }),
  Object.freeze({ id: 'brig_mainstay', material: 'rope', from: Object.freeze([0, 5.2, 8.6]), to: Object.freeze([0, 23.4, -3.2]), radiusM: 0.032 }),
  Object.freeze({ id: 'brig_shroud_port', material: 'rope', from: Object.freeze([-5.2, 4.0, -3.2]), to: Object.freeze([0, 22.6, -3.2]), radiusM: 0.028 }),
  Object.freeze({ id: 'brig_shroud_stbd', material: 'rope', from: Object.freeze([5.2, 4.0, -3.2]), to: Object.freeze([0, 22.6, -3.2]), radiusM: 0.028 }),
  Object.freeze({ id: 'brig_backstay', material: 'rope', from: Object.freeze([0, 6.5, -18.5]), to: Object.freeze([0, 23.4, -3.2]), radiusM: 0.028 }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ node: 'kp_brig_helm_wheel', kind: 'hinge', axis: Object.freeze([0, 0, 1]), pivotLocal: Object.freeze({ x: 0, y: 4.85, z: -13.5 }), rangeDeg: Object.freeze([-180, 180]) }),
  Object.freeze({ node: 'kp_brig_cargo_hatch', kind: 'hinge', axis: Object.freeze([1, 0, 0]), pivotLocal: Object.freeze({ x: 0, y: MAIN_DECK_M + 0.25, z: 2.8 }), rangeDeg: Object.freeze([0, 95]) }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'brig_helm_station',
    part: 'kp_brig_helm_wheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: MAIN_DECK_M, z: -12.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: MAIN_DECK_M, z: -13.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: MAIN_DECK_M, z: -12.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'brig_great_cabin_entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: MAIN_DECK_M, z: -9.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: MAIN_DECK_M, z: -11.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: MAIN_DECK_M, z: -9.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'brig_main_hatch',
    part: 'kp_brig_cargo_hatch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.6, y: MAIN_DECK_M, z: 2.8 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: LOWER_DECK_M, z: 2.8 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.6, y: MAIN_DECK_M, z: 2.8 }), yaw: -Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'brig_helm', kind: 'helm', socket: 'brig_helm_station', node: 'kp_brig_helm_wheel', at: Object.freeze([0, 4.85, -13.5]) }),
    Object.freeze({ id: 'brig_cabin_door', kind: 'door', socket: 'brig_great_cabin_entry', at: Object.freeze([0, MAIN_DECK_M, -11.2]) }),
    Object.freeze({
      id: 'brig_gun_deck_cargo',
      kind: 'cargo',
      socket: 'brig_main_hatch',
      node: 'kp_brig_cargo_hatch',
      at: Object.freeze([0, LOWER_DECK_M, 2.8]),
      accepts: Object.freeze(['supply_crate', 'powder_keg', 'grain_sack', 'rope_coil']),
      clearanceM: Object.freeze([4.2, 2.0, 6.0]),
    }),
    Object.freeze({
      id: 'brig_admiral_chest',
      kind: 'storage',
      socket: 'brig_great_cabin_entry',
      at: Object.freeze([2.2, MAIN_DECK_M + 0.6, -15.4]),
      accepts: Object.freeze(['royal_seal', 'chart', 'spyglass', 'ledger', 'lantern']),
      slots: 12,
    }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([11.0, 6.5, 42.0]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, MAIN_DECK_M, -14.8]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_royal', 'trim_brass']) }),
    Object.freeze({ id: 'gun_deck_stair', kind: 'stair', at: Object.freeze([0, LOWER_DECK_M, 2.8]), yaw: 0, sizeM: Object.freeze([1.4, 2.6, 3.0]), options: Object.freeze(['gun_deck_ladder']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_deck', floorId: 0, kind: 'deck', x: 0, z: 3.0, hx: 4.4, hz: 13.5, floorY: MAIN_DECK_M, ceiling: 2.625 }),
        Object.freeze({ roomId: 'great_cabin', floorId: 0, kind: 'cabin', x: 0, z: -14.6, hx: 3.8, hz: 4.2, floorY: MAIN_DECK_M, ceiling: 2.625 }),
        Object.freeze({ roomId: 'lower_gun_deck', floorId: -1, kind: 'hold', x: 0, z: 1.0, hx: 3.8, hz: 10.5, floorY: LOWER_DECK_M, ceiling: 2.5 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'deck_to_cabin',
          kind: 'walk',
          from: 'main_deck',
          to: 'great_cabin',
          points: Object.freeze([
            Object.freeze([0, MAIN_DECK_M, -10.4]),
            Object.freeze([0, MAIN_DECK_M, -10.6]),
          ]),
        }),
        Object.freeze({
          id: 'gun_deck_stair',
          kind: 'stair',
          from: 'lower_gun_deck',
          to: 'main_deck',
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'main_deck_focus', kind: 'room', at: Object.freeze([0, MAIN_DECK_M, 3.0]) }),
        Object.freeze({ id: 'great_cabin_focus', kind: 'room', at: Object.freeze([0, MAIN_DECK_M, -14.6]) }),
        Object.freeze({ id: 'lower_gun_deck_focus', kind: 'room', at: Object.freeze([0, LOWER_DECK_M, 1.0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'great_cabin' }),
      ]),
    }),
    Object.freeze({
      id: 'gun_deck_ladder',
      kind: 'stair',
      widthM: 1.0,
      points: Object.freeze([
        Object.freeze([0, 0, -0.9]),
        Object.freeze([0, 2.5, 0.9]),
      ]),
    }),
    Object.freeze({ id: 'trim_royal', kind: 'wall', material: 'timber' }),
    Object.freeze({ id: 'trim_brass', kind: 'wall', material: 'brass' }),
  ]),
});

function halfBeamVoxels(zM) {
  if (zM < -21.0 || zM > 21.0) return 0;
  if (zM < -14.0) return Math.max(18, Math.round(88 * (0.58 + 0.42 * Math.sin(((zM + 21.0) / 7.0) * Math.PI * 0.5))));
  if (zM > 11.5) return Math.max(8, Math.round(88 * Math.sin(((21.0 - zM) / 9.5) * Math.PI * 0.54)));
  return 88; // 2*88*0.0625 = 11.00m beam
}

function makePainters() {
  return {
    dark: paint('timber', spec.palette.hullDark),
    main: paint('timber', spec.palette.hullMain),
    alt: paint('timber', spec.palette.hullAlt),
    deck: paint('timber', spec.palette.deckPlank),
    royal: paint('timber', spec.palette.royalBlue),
    brass: paint('metal', spec.palette.brass),
    iron: paint('metal', spec.palette.ironDark),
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
    const botHb = Math.max(6, hb - 16);

    // Grounded keel & lower hull floor (y=0..5)
    g.box(CX - botHb, 0, lz, CX + botHb, 3, lz, P.dark, 'timber');
    g.box(CX - hb + 6, 4, lz, CX + hb - 6, 5, lz, P.main, 'timber');

    // Lower gun deck floor (y=19..20)
    g.box(CX - hb + 6, LOWER_DECK_Y - 1, lz, CX + hb - 6, LOWER_DECK_Y, lz, P.deck, 'timber');

    // Outer double-deck hull walls
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? CX - hb : CX + hb - 5;
      const isRoyalStrake = ((lz >> 4) & 1) === 0;
      g.box(x0, 6, lz, x0 + 5, MAIN_DECK_Y, lz, isRoyalStrake ? P.main : P.alt, 'timber');
      // Royal blue & brass upper bulwark
      g.box(x0, MAIN_DECK_Y + 1, lz, x0 + 5, MAIN_DECK_Y + 14, lz, P.royal, 'timber');
      g.box(x0, MAIN_DECK_Y + 15, lz, x0 + 5, MAIN_DECK_Y + 17, lz, P.brass, 'metal');
    }

    // Upper weather deck (leaving central hatch opening around zM in [1.2, 4.4])
    const inHatch = zM >= 1.2 && zM <= 4.4;
    if (inHatch) {
      g.box(CX - hb + 5, MAIN_DECK_Y - 1, lz, CX - 18, MAIN_DECK_Y, lz, P.deck, 'timber');
      g.box(CX + 18, MAIN_DECK_Y - 1, lz, CX + hb - 5, MAIN_DECK_Y, lz, P.deck, 'timber');
    } else {
      g.box(CX - hb + 5, MAIN_DECK_Y - 1, lz, CX + hb - 5, MAIN_DECK_Y, lz, P.deck, 'timber');
    }

    // Royal Great Cabin (zM in [-19.0, -10.5], headroom y=61..102 = 2.625m)
    if (zM >= -19.0 && zM <= -10.5) {
      const cw = Math.min(hb - 6, 56);
      if (zM <= -18.6 || zM >= -10.9) {
        g.box(CX - cw, MAIN_DECK_Y + 1, lz, CX + cw, CABIN_CEIL_Y, lz, P.royal, 'timber');
        if (zM >= -10.9) {
          g.box(CX - 14, MAIN_DECK_Y + 1, lz, CX + 14, MAIN_DECK_Y + 36, lz, 0, 'air');
        }
      } else {
        g.box(CX - cw, MAIN_DECK_Y + 1, lz, CX - cw + 4, CABIN_CEIL_Y, lz, P.royal, 'timber');
        g.box(CX + cw - 4, MAIN_DECK_Y + 1, lz, CX + cw, CABIN_CEIL_Y, lz, P.royal, 'timber');
      }
      g.box(CX - cw - 2, CABIN_CEIL_Y + 1, lz, CX + cw + 2, CABIN_CEIL_Y + 3, lz, P.dark, 'timber');
      g.box(CX - cw - 1, CABIN_CEIL_Y + 4, lz, CX + cw + 1, CABIN_CEIL_Y + 6, lz, P.brass, 'metal');
    }
  }

  // Main stub mast in mid segment
  if (segName === 'mid') {
    const mz = CZ - Math.round(3.2 / VS);
    g.box(CX - 5, MAIN_DECK_Y, mz - 5, CX + 5, SEG_Y - 6, mz + 5, P.dark, 'timber');
    g.box(CX - 6, MAIN_DECK_Y + 26, mz - 6, CX + 6, MAIN_DECK_Y + 29, mz + 6, P.brass, 'metal');
  }

  // Fore stub mast & brass figurehead in bow segment
  if (segName === 'bow') {
    const fz = CZ - Math.round(5.4 / VS);
    g.box(CX - 4, MAIN_DECK_Y, fz - 4, CX + 4, SEG_Y - 12, fz + 4, P.dark, 'timber');
    const bz = CZ + Math.round(5.8 / VS);
    g.box(CX - 4, MAIN_DECK_Y + 4, bz - 10, CX + 4, MAIN_DECK_Y + 14, bz + 8, P.brass, 'metal');
  }

  // Stern lantern gallery & heavy rudder in stern segment
  if (segName === 'stern') {
    const lz = CZ - Math.round(5.6 / VS);
    g.box(CX - 4, CABIN_CEIL_Y + 6, lz - 4, CX + 4, CABIN_CEIL_Y + 18, lz + 4, P.brass, 'metal');
    g.box(CX - 2, 2, lz - 4, CX + 2, MAIN_DECK_Y + 8, lz + 2, P.iron, 'metal');
  }

  options?.inspectGrid?.(g, segName);
  return buildCraftAssetHandle(`${entryId}_${segName}`, g, {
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
    { name: 'stern', zOffsetM: -14.0 },
    { name: 'mid', zOffsetM: 0.0 },
    { name: 'bow', zOffsetM: 14.0 },
  ];
  const specs = segDefs.map((s) => ({
    name: s.name,
    localOffset: { x: 0, y: 0, z: s.zOffsetM },
    handle: buildSegment(s.name, s.zOffsetM, P, options),
  }));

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
