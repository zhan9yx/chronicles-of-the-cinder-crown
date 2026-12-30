/**
 * @file src/content/packs/maritime/standalone/w7_vessel_c2_sea_vessel_morningstar_royal_square_brig.js
 * Wave S2W7-P2-02 (Seat 4): Morningstar Royal Square Brig (V-FLAG, L=42.0m, beam=11.0m).
 * 3-segment planked timber flagship hull (`stern` / `mid` / `bow`) at native VS = 0.0625m,
 * hollow dry lower gun deck (headroom 2.50m >= 2.4m), upper weather deck, walk-in royal great cabin
 * (headroom 2.625m >= 2.4m), multi-deck roomKit, pure-data XPBD square sails & jib in clothParts,
 * riggingLines, windPropulsion, fluidContainers, interactionSockets, and strict atomicSpec v1.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_sea_vessel_morningstar_royal_square_brig';

const VS = 0.04;
const BP_VS = 0.0625;
const BP_SCALE = BP_VS / VS; // 1.5625
const BP_X = 192; // 12.00m wide (actual beam = 11.00m)
const BP_Y = 128; // 8.00m tall
const BP_Z = 224; // 14.00m per segment -> 3 segments = 42.00m total length
const SEG_X = Math.round(BP_X * BP_SCALE); // 300 at VS=0.04m
const SEG_Y = Math.round(BP_Y * BP_SCALE); // 200 at VS=0.04m
const SEG_Z = Math.round(BP_Z * BP_SCALE); // 350 at VS=0.04m
const CX = 96; // blueprint center X
const CZ = 112; // blueprint center Z
const RAW_CX = Math.round(CX * BP_SCALE); // 150
const RAW_CZ = Math.round(CZ * BP_SCALE); // 175

const LOWER_DECK_Y = 20; // 1.25m lower gun deck
const LOWER_DECK_M = LOWER_DECK_Y * BP_VS;
const MAIN_DECK_Y = 60; // 3.75m weather deck (lower deck headroom = 2.50m >= 2.4m)
const MAIN_DECK_M = MAIN_DECK_Y * BP_VS;
const CABIN_CEIL_Y = 102; // 6.375m (great cabin headroom = 2.625m >= 2.4m)

export const spec = Object.freeze({
  id: entryId,
  name: '晨星皇家方帆双桅战船',
  nameEn: 'Morningstar Royal Square Brig',
  category: 'vessel',
  subCategory: 'royal_square_brig',
  functionalSlotType: 'cargo_vessel',
  voxelSizeMeters: VS,
  realWorldDimensionsM: Object.freeze({ length: 42.0, beam: 11.0, height: 23.5 }),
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
    windowAmber: 0xebb854,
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
  Object.freeze({ node: 'kp_brig_helm_wheel', kind: 'hinge', mode: 'actuator', travel: 'rotate', amplitude: 3.1416, axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([0, 7.4375, -13.5]), rangeDeg: Object.freeze([-180, 180]) }),
  Object.freeze({ node: 'kp_brig_cargo_hatch', kind: 'hinge', mode: 'actuator', travel: 'rotate', amplitude: 1.6581, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, MAIN_DECK_M + 0.25, 4.4]), rangeDeg: Object.freeze([0, 95]) }),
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

const CANONICAL_MATERIALS = Object.freeze([
  'timber',
  'iron',
  'brass',
  'forged_metal',
  'fabric',
  'stone',
  'emissive_rune',
]);

function coarsePaint(kind, hex, sx = 3, sy = 3, sz = 6) {
  const fn = paint(kind, hex);
  return (x, y, z) =>
    fn(
      Math.floor(x / sx) * sx,
      Math.floor(y / sy) * sy,
      Math.floor(z / sz) * sz
    );
}

function makePainters() {
  return {
    dark: coarsePaint('timber', spec.palette.hullDark, 36, 24, 64),
    main: coarsePaint('timber', spec.palette.hullMain, 36, 24, 64),
    alt: coarsePaint('timber', spec.palette.hullAlt, 36, 24, 64),
    deck: coarsePaint('timber', spec.palette.deckPlank, 32, 16, 64),
    royal: coarsePaint('timber', spec.palette.royalBlue, 36, 24, 64),
    brass: coarsePaint('metal', spec.palette.brass, 28, 24, 28),
    iron: coarsePaint('metal', spec.palette.ironDark, 28, 24, 28),
    rope: coarsePaint('thatch', spec.palette.ropeHemp, 16, 16, 24),
    amber: coarsePaint('glaze', spec.palette.windowAmber, 16, 16, 16),
  };
}

function createTiledPartHandles(namePrefix, bpW, bpH, bpD, centerBpX, centerBpZ, drawFn, options) {
  const rawW = Math.round(bpW * BP_SCALE);
  const rawH = Math.round(bpH * BP_SCALE);
  const rawD = Math.round(bpD * BP_SCALE);
  const rawCX = Math.round(centerBpX * BP_SCALE);
  const rawCZ = Math.round(centerBpZ * BP_SCALE);
  const tileDim = (total) => {
    const count = Math.ceil(total / 256);
    const step = Math.ceil(total / count);
    const ranges = [];
    for (let start = 0; start < total; start += step) {
      ranges.push([start, Math.min(step, total - start)]);
    }
    return ranges;
  };
  const xRanges = tileDim(rawW);
  const yRanges = tileDim(rawH);
  const zRanges = tileDim(rawD);

  const tiles = [];
  for (const [tx, tw] of xRanges) {
    for (const [ty, th] of yRanges) {
      for (const [tz, td] of zRanges) {
        const raw = new VoxelCraftGrid(tw, th, td, {
          voxelSizeMeters: VS,
          centerX: 0,
          centerZ: 0,
          materialKeys: CANONICAL_MATERIALS,
        });
        let touched = false;
        const clipSpan = (v0, v1, origin, len) => {
          const lo = Math.min(v0, v1);
          const hi = Math.max(v0, v1);
          const a = Math.round(lo * BP_SCALE);
          const b = Math.round((hi + 1) * BP_SCALE) - 1;
          const ca = Math.max(origin, a);
          const cb = Math.min(origin + len - 1, b);
          if (ca > cb) return null;
          return [ca - origin, cb - origin, ca, cb];
        };
        const gv = {
          box(x0, y0, z0, x1, y1, z1, col, mat) {
            const sx = clipSpan(x0, x1, tx, tw);
            if (!sx) return;
            const sy = clipSpan(y0, y1, ty, th);
            if (!sy) return;
            const sz = clipSpan(z0, z1, tz, td);
            if (!sz) return;
            touched = true;
            if (typeof col === 'function') {
              raw.box(
                sx[0], sy[0], sz[0], sx[1], sy[1], sz[1],
                (lx, ly, lz) => col(lx + tx, ly + ty, lz + tz),
                mat
              );
            } else {
              raw.box(sx[0], sy[0], sz[0], sx[1], sy[1], sz[1], col, mat);
            }
          },
          clearBox(x0, y0, z0, x1, y1, z1) {
            const sx = clipSpan(x0, x1, tx, tw);
            if (!sx) return;
            const sy = clipSpan(y0, y1, ty, th);
            if (!sy) return;
            const sz = clipSpan(z0, z1, tz, td);
            if (!sz) return;
            raw.clearBox(sx[0], sy[0], sz[0], sx[1], sy[1], sz[1]);
          },
        };
        drawFn(gv);
        if (!touched) continue;
        let occMinX = tw, occMaxX = -1, occMinY = th, occMaxY = -1, occMinZ = td, occMaxZ = -1;
        for (let y = 0; y < th; y++) {
          for (let z = 0; z < td; z++) {
            for (let x = 0; x < tw; x++) {
              if (!raw.get(x, y, z)) continue;
              if (x < occMinX) occMinX = x;
              if (x > occMaxX) occMaxX = x;
              if (y < occMinY) occMinY = y;
              if (y > occMaxY) occMaxY = y;
              if (z < occMinZ) occMinZ = z;
              if (z > occMaxZ) occMaxZ = z;
            }
          }
        }
        if (occMaxX < 0) continue;
        options?.inspectGrid?.(raw, namePrefix);
        const h = buildCraftAssetHandle(`${namePrefix}_${tx}_${ty}_${tz}`, raw, {
          lodLevel: options?.lodLevel ?? 0,
          pivotOrigin: 'feet_bottom_center',
        });
        if ((h.stats?.solidVoxels || 0) <= 0) {
          h.dispose?.();
          continue;
        }
        const tileOff = {
          x: (tx + (occMinX + occMaxX + 1) * 0.5 - rawCX) * VS,
          y: (ty + occMinY) * VS,
          z: (tz + (occMinZ + occMaxZ + 1) * 0.5 - rawCZ) * VS,
        };
        tiles.push({ handle: h, tileOff });
      }
    }
  }
  return tiles;
}

function buildSegment(segName, zOffsetM, P, options) {
  return createTiledPartHandles(`${entryId}_${segName}`, BP_X, BP_Y, BP_Z, CX, CZ, (g) => {
    for (let lz = 0; lz < BP_Z; lz += 4) {
      const zM = zOffsetM + (lz - CZ) * BP_VS;
    const hb = halfBeamVoxels(zM);
    if (hb <= 0) continue;
    const lz1 = Math.min(BP_Z - 1, lz + 3);
    const botHb = Math.max(6, hb - 16);
    const isSternEnd = zM <= -20.1;
    const isBowStem = zM >= 19.3 || hb <= 14;

    // Grounded keel & lower hull floor (y=0..5)
    g.box(CX - botHb, 0, lz, CX + botHb, 3, lz1, P.dark, 'timber');
    g.box(CX - hb + 6, 4, lz, CX + hb - 6, 5, lz1, P.main, 'timber');

    // Solid bow stempost / cutwater sealing the prow (zero vertical split gap!)
    if (isBowStem) {
      g.box(CX - hb, 4, lz, CX + hb, MAIN_DECK_Y, lz1, P.dark, 'timber');
      g.box(CX - hb, MAIN_DECK_Y + 1, lz, CX + hb, MAIN_DECK_Y + 14, lz1, P.royal, 'timber');
      g.box(CX - hb, MAIN_DECK_Y + 15, lz, CX + hb, MAIN_DECK_Y + 17, lz1, P.brass, 'brass');
      continue;
    }

    // Solid planked aft stern transom sealing lower & upper hull below great cabin (zero cutaway hole!)
    if (isSternEnd) {
      g.box(CX - hb, 4, lz, CX + hb, MAIN_DECK_Y, lz1, P.main, 'timber');
      g.box(CX - hb, 26, lz, CX + hb, 30, lz1, P.dark, 'timber');
      g.box(CX - hb, MAIN_DECK_Y - 2, lz, CX + hb, MAIN_DECK_Y + 1, lz1, P.brass, 'brass');
      g.box(CX - hb, MAIN_DECK_Y + 2, lz, CX + hb, MAIN_DECK_Y + 14, lz1, P.royal, 'timber');
      g.box(CX - hb, MAIN_DECK_Y + 15, lz, CX + hb, MAIN_DECK_Y + 17, lz1, P.brass, 'brass');
      continue;
    }

    // Lower gun deck floor (y=19..20)
    g.box(CX - hb + 6, LOWER_DECK_Y - 1, lz, CX + hb - 6, LOWER_DECK_Y, lz1, P.deck, 'timber');

    // Outer double-deck hull walls with dark oak rub-wales & recessed broadside gunports
    const inGunPort = segName === 'mid' && Math.abs(((lz + 10) % 28) - 14) <= 4;
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? CX - hb : CX + hb - 5;
      const isRoyalStrake = ((lz >> 5) & 1) === 0;
      g.box(x0, 6, lz, x0 + 5, MAIN_DECK_Y, lz1, isRoyalStrake ? P.main : P.alt, 'timber');
      // Dark iron-fastened wales along waterline and deck sheer
      g.box(side < 0 ? x0 - 1 : x0 + 5, 24, lz, side < 0 ? x0 : x0 + 6, 27, lz1, P.dark, 'timber');
      g.box(side < 0 ? x0 - 1 : x0 + 5, MAIN_DECK_Y - 2, lz, side < 0 ? x0 : x0 + 6, MAIN_DECK_Y, lz1, P.dark, 'timber');
      // Broadside gunport recesses along midship gun deck
      if (inGunPort) {
        g.box(x0, 34, lz, x0 + 5, 44, lz1, P.dark, 'timber');
        g.box(side < 0 ? x0 : x0 + 3, 35, lz, side < 0 ? x0 + 2 : x0 + 5, 43, lz1, P.iron, 'iron');
      }
      // Royal blue & brass upper bulwark with periodic stanchions
      g.box(x0, MAIN_DECK_Y + 1, lz, x0 + 5, MAIN_DECK_Y + 14, lz1, P.royal, 'timber');
      if (lz % 16 < 2) {
        g.box(side < 0 ? x0 + 4 : x0, MAIN_DECK_Y + 1, lz, side < 0 ? x0 + 6 : x0 + 2, MAIN_DECK_Y + 14, lz1, P.dark, 'timber');
      }
      g.box(x0, MAIN_DECK_Y + 15, lz, x0 + 5, MAIN_DECK_Y + 17, lz1, P.brass, 'brass');
    }

    // Upper weather deck (leaving central hatch opening around zM in [1.2, 4.4])
    const inHatch = zM >= 1.2 && zM <= 4.4;
    if (inHatch) {
      g.box(CX - hb + 5, MAIN_DECK_Y - 1, lz, CX - 18, MAIN_DECK_Y, lz1, P.deck, 'timber');
      g.box(CX + 18, MAIN_DECK_Y - 1, lz, CX + hb - 5, MAIN_DECK_Y, lz1, P.deck, 'timber');
      g.box(CX - 20, MAIN_DECK_Y + 1, lz, CX - 18, MAIN_DECK_Y + 5, lz1, P.dark, 'timber');
      g.box(CX + 18, MAIN_DECK_Y + 1, lz, CX + 20, MAIN_DECK_Y + 5, lz1, P.dark, 'timber');
    } else {
      g.box(CX - hb + 5, MAIN_DECK_Y - 1, lz, CX + hb - 5, MAIN_DECK_Y, lz1, P.deck, 'timber');
    }

    // Sculpted Royal Great Cabin & Quarterdeck (zM in [-20.1, -10.5], headroom y=61..102 = 2.625m)
    if (zM >= -20.1 && zM <= -10.5) {
      const cw = Math.min(hb - 4, 56);
      const isAftGallery = zM <= -19.5;
      const isFrontBulkhead = zM >= -10.9;
      if (isAftGallery) {
        // Solid paneled gilded stern gallery wall with 5 recessed mullioned amber cabin windows
        g.box(CX - cw, MAIN_DECK_Y + 1, lz, CX + cw, CABIN_CEIL_Y, lz1, P.royal, 'timber');
        g.box(CX - cw - 1, MAIN_DECK_Y + 2, lz, CX + cw + 1, MAIN_DECK_Y + 5, lz1, P.brass, 'brass');
        g.box(CX - cw - 1, CABIN_CEIL_Y - 3, lz, CX + cw + 1, CABIN_CEIL_Y, lz1, P.brass, 'brass');
        for (let wi = -2; wi <= 2; wi++) {
          const wx = CX + wi * 18;
          g.box(wx - 6, MAIN_DECK_Y + 12, lz, wx + 6, MAIN_DECK_Y + 30, lz1, P.amber, 'emissive_rune');
          g.box(wx - 7, MAIN_DECK_Y + 11, lz, wx + 7, MAIN_DECK_Y + 12, lz1, P.brass, 'brass');
          g.box(wx - 7, MAIN_DECK_Y + 30, lz, wx + 7, MAIN_DECK_Y + 32, lz1, P.brass, 'brass');
          g.box(wx - 7, MAIN_DECK_Y + 11, lz, wx - 6, MAIN_DECK_Y + 31, lz1, P.dark, 'timber');
          g.box(wx + 6, MAIN_DECK_Y + 11, lz, wx + 7, MAIN_DECK_Y + 31, lz1, P.dark, 'timber');
          // Window mullion crossbars
          g.box(wx, MAIN_DECK_Y + 12, lz, wx, MAIN_DECK_Y + 30, lz1, P.dark, 'timber');
          g.box(wx - 6, MAIN_DECK_Y + 21, lz, wx + 6, MAIN_DECK_Y + 21, lz1, P.dark, 'timber');
        }
      } else if (isFrontBulkhead) {
        // Forward cabin bulkhead with grand recessed doorway & twin flanking windows
        g.box(CX - cw, MAIN_DECK_Y + 1, lz, CX + cw, CABIN_CEIL_Y, lz1, P.royal, 'timber');
        g.clearBox(CX - 14, MAIN_DECK_Y + 1, lz, CX + 14, MAIN_DECK_Y + 36, lz1);
        g.box(CX - 16, MAIN_DECK_Y + 1, lz, CX - 14, MAIN_DECK_Y + 37, lz1, P.brass, 'brass');
        g.box(CX + 14, MAIN_DECK_Y + 1, lz, CX + 16, MAIN_DECK_Y + 37, lz1, P.brass, 'brass');
        g.box(CX - 16, MAIN_DECK_Y + 36, lz, CX + 16, MAIN_DECK_Y + 38, lz1, P.brass, 'brass');
        for (const side of [-1, 1]) {
          const wx = CX + side * 32;
          g.box(wx - 6, MAIN_DECK_Y + 14, lz, wx + 6, MAIN_DECK_Y + 28, lz1, P.amber, 'emissive_rune');
          g.box(wx - 7, MAIN_DECK_Y + 13, lz, wx + 7, MAIN_DECK_Y + 14, lz1, P.brass, 'brass');
          g.box(wx - 7, MAIN_DECK_Y + 28, lz, wx + 7, MAIN_DECK_Y + 29, lz1, P.brass, 'brass');
        }
      } else {
        // Paneled cabin side walls with 3 mullioned quarter-gallery windows per side
        g.box(CX - cw, MAIN_DECK_Y + 1, lz, CX - cw + 4, CABIN_CEIL_Y, lz1, P.royal, 'timber');
        g.box(CX + cw - 4, MAIN_DECK_Y + 1, lz, CX + cw, CABIN_CEIL_Y, lz1, P.royal, 'timber');
        const inSideWin = (lz % 32) >= 10 && (lz % 32) <= 22;
        if (inSideWin) {
          g.box(CX - cw, MAIN_DECK_Y + 14, lz, CX - cw + 2, MAIN_DECK_Y + 28, lz1, P.amber, 'emissive_rune');
          g.box(CX + cw - 2, MAIN_DECK_Y + 14, lz, CX + cw, MAIN_DECK_Y + 28, lz1, P.amber, 'emissive_rune');
        }
        // Timber pilaster ribs & gilded lower cornice
        if (lz % 16 < 2) {
          g.box(CX - cw - 1, MAIN_DECK_Y + 1, lz, CX - cw, CABIN_CEIL_Y, lz1, P.dark, 'timber');
          g.box(CX + cw, MAIN_DECK_Y + 1, lz, CX + cw + 1, CABIN_CEIL_Y, lz1, P.dark, 'timber');
        }
      }
      // Poop deck planked ceiling + carved dark oak cornice + balustrade railing
      g.box(CX - cw - 2, CABIN_CEIL_Y + 1, lz, CX + cw + 2, CABIN_CEIL_Y + 3, lz1, P.deck, 'timber');
      g.box(CX - cw - 3, CABIN_CEIL_Y + 1, lz, CX - cw - 1, CABIN_CEIL_Y + 3, lz1, P.brass, 'brass');
      g.box(CX + cw + 1, CABIN_CEIL_Y + 1, lz, CX + cw + 3, CABIN_CEIL_Y + 3, lz1, P.brass, 'brass');
      // Poop deck perimeter balustrade spindles & oak rail
      if (lz % 8 < 2 || isAftGallery || isFrontBulkhead) {
        g.box(CX - cw - 1, CABIN_CEIL_Y + 4, lz, CX - cw + 1, CABIN_CEIL_Y + 11, lz1, P.dark, 'timber');
        g.box(CX + cw - 1, CABIN_CEIL_Y + 4, lz, CX + cw + 1, CABIN_CEIL_Y + 11, lz1, P.dark, 'timber');
      }
      g.box(CX - cw - 2, CABIN_CEIL_Y + 11, lz, CX - cw + 2, CABIN_CEIL_Y + 13, lz1, P.brass, 'brass');
      g.box(CX + cw - 2, CABIN_CEIL_Y + 11, lz, CX + cw + 2, CABIN_CEIL_Y + 13, lz1, P.brass, 'brass');
      if (isAftGallery) {
        g.box(CX - cw - 2, CABIN_CEIL_Y + 4, lz, CX + cw + 2, CABIN_CEIL_Y + 12, lz1, P.royal, 'timber');
        g.box(CX - cw - 3, CABIN_CEIL_Y + 12, lz, CX + cw + 3, CABIN_CEIL_Y + 14, lz1, P.brass, 'brass');
      }
    }
  }

  // Main mast step & capstan in mid segment
  if (segName === 'mid') {
    const mz = CZ - Math.round(3.2 / BP_VS);
    g.box(CX - 5, LOWER_DECK_Y, mz - 5, CX + 5, BP_Y - 1, mz + 5, P.dark, 'timber');
    for (const hy of [MAIN_DECK_Y + 12, MAIN_DECK_Y + 32, MAIN_DECK_Y + 52]) {
      g.box(CX - 6, hy, mz - 6, CX + 6, hy + 2, mz + 6, P.iron, 'iron');
    }
    // Fore/aft hatch coaming lips & oak capstan
    const hz0 = CZ + Math.round(1.2 / BP_VS);
    const hz1 = CZ + Math.round(4.4 / BP_VS);
    g.box(CX - 20, MAIN_DECK_Y + 1, hz0 - 2, CX + 20, MAIN_DECK_Y + 5, hz0, P.dark, 'timber');
    g.box(CX - 20, MAIN_DECK_Y + 1, hz1, CX + 20, MAIN_DECK_Y + 5, hz1 + 2, P.dark, 'timber');
    g.box(CX - 6, MAIN_DECK_Y + 1, mz + 22, CX + 6, MAIN_DECK_Y + 14, mz + 34, P.dark, 'timber');
    g.box(CX - 8, MAIN_DECK_Y + 12, mz + 24, CX + 8, MAIN_DECK_Y + 15, mz + 32, P.brass, 'brass');
  }

  // Foremast step, catheads, gilded prow figurehead & knightheads in bow segment
  if (segName === 'bow') {
    const fz = CZ - Math.round(5.4 / BP_VS);
    g.box(CX - 5, LOWER_DECK_Y, fz - 5, CX + 5, BP_Y - 1, fz + 5, P.dark, 'timber');
    for (const hy of [MAIN_DECK_Y + 12, MAIN_DECK_Y + 32, MAIN_DECK_Y + 52]) {
      g.box(CX - 6, hy, fz - 6, CX + 6, hy + 2, fz + 6, P.iron, 'iron');
    }
    // Anchor catheads projecting port & starboard
    const czCat = CZ + Math.round(2.5 / BP_VS);
    g.box(CX - 72, MAIN_DECK_Y + 12, czCat - 3, CX - 48, MAIN_DECK_Y + 17, czCat + 3, P.dark, 'timber');
    g.box(CX + 48, MAIN_DECK_Y + 12, czCat - 3, CX + 72, MAIN_DECK_Y + 17, czCat + 3, P.dark, 'timber');
    // Sculpted gilded sea-lion figurehead & stem knee at prow
    const bz = CZ + Math.round(6.2 / BP_VS);
    g.box(CX - 5, MAIN_DECK_Y + 2, bz - 10, CX + 5, MAIN_DECK_Y + 18, Math.min(BP_Z - 1, bz + 8), P.brass, 'brass');
    g.box(CX - 3, MAIN_DECK_Y + 18, bz - 4, CX + 3, MAIN_DECK_Y + 26, Math.min(BP_Z - 1, bz + 6), P.brass, 'brass');
  }

  // Twin quarterdeck companionway stairs, spoked helm wheel, 3 brass stern lanterns & rudder in stern segment
  if (segName === 'stern') {
    // Companionway stairs on port & starboard sides descending from poop deck (zM = -10.5 -> -7.5)
    const stairStartZ = CZ + Math.round(3.5 / BP_VS); // zM = -10.5
    for (let st = 0; st < 14; st++) {
      const sy = CABIN_CEIL_Y + 1 - st * 3;
      const sz = stairStartZ + st * 3;
      if (sz + 3 < BP_Z && sy >= MAIN_DECK_Y) {
        g.box(CX - 52, sy, sz, CX - 38, sy + 2, sz + 3, P.deck, 'timber');
        g.box(CX + 38, sy, sz, CX + 52, sy + 2, sz + 3, P.deck, 'timber');
      }
    }
    // Binnacle pedestal stays static; spoked helm wheel moves into kp_brig_helm_wheel pivoted child sub-grid.
    const hz = CZ + Math.round(0.5 / BP_VS);
    g.box(CX - 5, CABIN_CEIL_Y + 4, hz - 4, CX + 5, CABIN_CEIL_Y + 14, hz + 4, P.dark, 'timber');
    // Three ornate brass taffrail stern lanterns at zM = -20.0
    const lz = CZ - Math.round(6.0 / BP_VS);
    for (const [lx, hExtra] of [[CX, 5], [CX - 22, 0], [CX + 22, 0]]) {
      g.box(lx - 4, CABIN_CEIL_Y + 12, lz - 3, lx + 4, CABIN_CEIL_Y + 15, lz + 3, P.brass, 'brass');
      g.box(lx - 3, CABIN_CEIL_Y + 15, lz - 2, lx + 3, CABIN_CEIL_Y + 23 + hExtra, lz + 2, P.amber, 'emissive_rune');
      g.box(lx - 5, CABIN_CEIL_Y + 23 + hExtra, lz - 4, lx + 5, CABIN_CEIL_Y + 26 + hExtra, lz + 4, P.brass, 'brass');
    }
    // Heavy iron-banded rudder blade attached cleanly to closed sternpost
    g.box(CX - 2, 2, Math.max(0, lz - 12), CX + 2, MAIN_DECK_Y + 6, lz, P.dark, 'timber');
    g.box(CX - 3, 14, Math.max(0, lz - 12), CX + 3, 17, lz, P.iron, 'iron');
    g.box(CX - 3, 38, Math.max(0, lz - 12), CX + 3, 41, lz, P.iron, 'iron');
  }

  }, options);
}

function buildTallMastRig(rigName, heightVox, courseHalfW, topsailHalfW, topgallantHalfW, P, options) {
  const gx = Math.min(240, courseHalfW * 2 + 12);
  const gy = Math.min(256, heightVox);
  const gz = 36;
  const cx = Math.floor(gx / 2);
  const cz = Math.floor(gz / 2);
  return createTiledPartHandles(`${entryId}_${rigName}`, gx, gy, gz, cx, cz, (g) => {
    const lowerTopY = Math.round(gy * 0.36);
    const topmastTopY = Math.round(gy * 0.74);
    const royalTopY = gy - 8;

    // Stepped lower mast -> topmast -> topgallant mast with iron bands
    g.box(cx - 4, 0, cz - 4, cx + 4, lowerTopY + 8, cz + 4, P.dark, 'timber');
    g.box(cx - 3, lowerTopY, cz - 3, cx + 3, topmastTopY + 6, cz + 3, P.main, 'timber');
    g.box(cx - 2, topmastTopY, cz - 2, cx + 2, royalTopY, cz + 2, P.alt, 'timber');
    // Brass masthead truck & finial
    g.box(cx - 4, royalTopY, cz - 4, cx + 4, Math.min(gy - 1, royalTopY + 4), cz + 4, P.brass, 'brass');
    for (let iy = 18; iy < topmastTopY; iy += 24) {
      const r = iy < lowerTopY ? 5 : 4;
      g.box(cx - r, iy, cz - r, cx + r, iy + 2, cz + r, P.iron, 'iron');
    }

    // Fighting-top crow's nest platform with parapet rails
    g.box(cx - 18, lowerTopY - 2, cz - 14, cx + 18, lowerTopY + 1, cz + 14, P.dark, 'timber');
    g.box(cx - 18, lowerTopY + 2, cz - 14, cx + 18, lowerTopY + 7, cz - 12, P.royal, 'timber');
    g.box(cx - 18, lowerTopY + 2, cz + 12, cx + 18, lowerTopY + 7, cz + 14, P.royal, 'timber');
    g.box(cx - 18, lowerTopY + 2, cz - 14, cx - 16, lowerTopY + 7, cz + 14, P.royal, 'timber');
    g.box(cx + 16, lowerTopY + 2, cz - 14, cx + 18, lowerTopY + 7, cz + 14, P.royal, 'timber');
    g.box(cx - 19, lowerTopY + 7, cz - 15, cx + 19, lowerTopY + 8, cz + 15, P.brass, 'brass');
    g.clearBox(cx - 15, lowerTopY + 2, cz - 11, cx + 15, lowerTopY + 8, cz + 11);
    // Restore mast shaft through crow's nest center
    g.box(cx - 4, lowerTopY - 2, cz - 4, cx + 4, lowerTopY + 10, cz + 4, P.dark, 'timber');

    // Upper crosstrees at topmast head
    g.box(cx - 12, topmastTopY - 2, cz - 8, cx + 12, topmastTopY, cz + 8, P.dark, 'timber');
    g.box(cx - 12, topmastTopY, cz - 2, cx + 12, topmastTopY + 1, cz + 2, P.brass, 'brass');

    // Three horizontal stepped square-rig yardarms with furled sail gaskets & brass end cleats
    const yards = [
      { y: lowerTopY - 12, hw: courseHalfW, r: 3 },
      { y: topmastTopY - 10, hw: topsailHalfW, r: 2 },
      { y: royalTopY - 14, hw: topgallantHalfW, r: 2 },
    ];
    for (const yd of yards) {
      g.box(cx - yd.hw, yd.y - yd.r, cz + 4, cx + yd.hw, yd.y + yd.r, cz + 4 + yd.r * 2, P.dark, 'timber');
      g.box(cx - yd.hw - 2, yd.y - 1, cz + 4, cx - yd.hw, yd.y + 1, cz + 6, P.brass, 'brass');
      g.box(cx + yd.hw, yd.y - 1, cz + 4, cx + yd.hw + 2, yd.y + 1, cz + 6, P.brass, 'brass');
      // Mast-to-yard sling parrel
      g.box(cx - 5, yd.y - 2, cz - 2, cx + 5, yd.y + 2, cz + 6, P.iron, 'iron');
    }
  }, options);
}

function buildBowspritSpar(P, options) {
  const gx = 84;
  const gy = 88;
  const gz = 144;
  const cx = Math.floor(gx / 2);
  return createTiledPartHandles(`${entryId}_bowsprit`, gx, gy, gz, cx, gz * 0.5, (g) => {
    // Angled heavy bowsprit & jibboom rising smoothly forward from bow stem
    for (let lz = 0; lz < gz - 4; lz++) {
      const t = lz / (gz - 5);
      const y = Math.round(6 + t * 62);
      const r = t < 0.55 ? 3 : 2;
      g.box(cx - r, y - r, lz, cx + r, y + r, lz + 1, t < 0.55 ? P.dark : P.main, 'timber');
      if (lz % 20 === 0) {
        g.box(cx - r - 1, y - r - 1, lz, cx + r + 1, y + r + 1, lz + 1, P.iron, 'iron');
      }
    }
    // Dolphin striker & spritsail yardarm
    g.box(cx - 2, 22, 74, cx + 2, 42, 78, P.dark, 'timber');
    g.box(cx - 34, 42, 76, cx + 34, 45, 79, P.dark, 'timber');
    g.box(cx - 36, 42, 76, cx - 34, 45, 79, P.brass, 'brass');
    g.box(cx + 34, 42, 76, cx + 36, 45, 79, P.brass, 'brass');
    g.box(cx - 3, 66, gz - 6, cx + 3, 72, gz - 1, P.brass, 'brass');
  }, options);
}

function mergeBuffersByMaterial(specs) {
  const buckets = new Map();
  for (const s of specs) {
    const o = s.localOffset || { x: 0, y: 0, z: 0 };
    const ox = o.x || 0;
    const oy = o.y || 0;
    const oz = o.z || 0;
    const bufs = s.handle?.object3D?.buffers || s.handle?.buffers || [];
    for (const buf of bufs) {
      if (!buf || !buf.positions || !buf.indices) continue;
      const key = buf.materialKey || 'timber';
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = {
          materialKey: key,
          items: [],
          totalVerts: 0,
          totalIndices: 0,
          quadCount: 0,
          triangleCount: 0,
        };
        buckets.set(key, bucket);
      }
      const vc = buf.vertexCount || Math.floor(buf.positions.length / 3);
      bucket.items.push({ buf, ox, oy, oz, vc });
      bucket.totalVerts += vc;
      bucket.totalIndices += buf.indices.length;
      bucket.quadCount += buf.quadCount || Math.floor(buf.indices.length / 6);
      bucket.triangleCount += buf.triangleCount || Math.floor(buf.indices.length / 3);
    }
  }
  const merged = [];
  for (const bucket of buckets.values()) {
    const positions = new Float32Array(bucket.totalVerts * 3);
    const normals = new Float32Array(bucket.totalVerts * 3);
    const colors = new Float32Array(bucket.totalVerts * 3);
    const indices = bucket.totalVerts > 65535
      ? new Uint32Array(bucket.totalIndices)
      : new Uint16Array(bucket.totalIndices);
    let vOff = 0;
    let iOff = 0;
    for (const { buf, ox, oy, oz, vc } of bucket.items) {
      const p = buf.positions;
      const n = buf.normals;
      const c = buf.colors;
      const idx = buf.indices;
      for (let i = 0; i < vc * 3; i += 3) {
        positions[vOff * 3 + i] = p[i] + ox;
        positions[vOff * 3 + i + 1] = p[i + 1] + oy;
        positions[vOff * 3 + i + 2] = p[i + 2] + oz;
      }
      if (n) normals.set(n, vOff * 3);
      if (c) colors.set(c, vOff * 3);
      for (let i = 0; i < idx.length; i++) {
        indices[iOff + i] = idx[i] + vOff;
      }
      vOff += vc;
      iOff += idx.length;
    }
    merged.push({
      materialKey: bucket.materialKey,
      positions,
      normals,
      colors,
      indices,
      vertexCount: bucket.totalVerts,
      quadCount: bucket.quadCount,
      triangleCount: bucket.triangleCount,
    });
  }
  return merged;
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

function __origBuildW13(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();
  const segDefs = [
    { name: 'stern', zOffsetM: -14.0 },
    { name: 'mid', zOffsetM: 0.0 },
    { name: 'bow', zOffsetM: 14.0 },
  ];
  const expand = (baseName, baseOff, tileArr) =>
    tileArr.map((t, i) => ({
      name: `${baseName}_${i}`,
      localOffset: {
        x: baseOff.x + t.tileOff.x,
        y: baseOff.y + t.tileOff.y,
        z: baseOff.z + t.tileOff.z,
      },
      handle: t.handle,
    }));
  const specs = [
    ...segDefs.flatMap((s) =>
      expand(s.name, { x: 0, y: 0, z: s.zOffsetM }, buildSegment(s.name, s.zOffsetM, P, options))
    ),
    ...expand(
      'mainmast_rig',
      { x: 0, y: 7.75, z: -3.2 },
      buildTallMastRig('mainmast_rig', 256, 104, 84, 60, P, options)
    ),
    ...expand(
      'foremast_rig',
      { x: 0, y: 7.75, z: 8.6 },
      buildTallMastRig('foremast_rig', 236, 94, 74, 52, P, options)
    ),
    ...expand(
      'bowsprit_spar',
      { x: 0, y: 4.0, z: 22.0 },
      buildBowspritSpar(P, options)
    ),
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: false,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const mergedBuffers = mergeBuffersByMaterial(specs);
  const bounds = computeAssembledBounds(parts);
  let vertexCount = 0, triangleCount = 0, quadCount = 0, solidVoxels = 0, distinctColorCount = 0;
  for (const buf of mergedBuffers) {
    vertexCount += buf.vertexCount || 0;
    triangleCount += buf.triangleCount || 0;
    quadCount += buf.quadCount || 0;
  }
  for (const p of parts) {
    solidVoxels += p.stats?.solidVoxels || 0;
    distinctColorCount = Math.max(distinctColorCount, p.stats?.distinctColorCount || 0);
  }
  const drawCalls = mergedBuffers.length;

  const shiftHandlePos = (hnd, dx, dy, dz) => {
    if (dx === 0 && dy === 0 && dz === 0) return;
    const seen = new Set();
    for (const buf of hnd.object3D?.buffers ?? []) {
      const pos = buf?.positions;
      if (!pos || seen.has(pos)) continue;
      seen.add(pos);
      for (let i = 0; i < pos.length; i += 3) { pos[i] += dx; pos[i + 1] += dy; pos[i + 2] += dz; }
    }
    if (hnd.bounds?.min && hnd.bounds?.max) {
      hnd.bounds.min.x = +(hnd.bounds.min.x + dx).toFixed(4);
      hnd.bounds.min.y = +(hnd.bounds.min.y + dy).toFixed(4);
      hnd.bounds.min.z = +(hnd.bounds.min.z + dz).toFixed(4);
      hnd.bounds.max.x = +(hnd.bounds.max.x + dx).toFixed(4);
      hnd.bounds.max.y = +(hnd.bounds.max.y + dy).toFixed(4);
      hnd.bounds.max.z = +(hnd.bounds.max.z + dz).toFixed(4);
    }
  };
  const lodLevel = options?.lodLevel ?? 0;
  const wheelSub = new VoxelCraftGrid(19, 15, 5, { voxelSizeMeters: BP_VS, materialKeys: ['brass', 'timber'] });
  wheelSub.box(0, 0, 1, 18, 14, 3, P.brass, 'brass');
  wheelSub.clearBox(3, 3, 1, 15, 11, 3);
  wheelSub.box(7, 5, 0, 11, 9, 4, P.dark, 'timber');
  wheelSub.box(1, 6, 2, 17, 8, 2, P.brass, 'brass');
  wheelSub.box(8, 0, 2, 10, 14, 2, P.brass, 'brass');

  const hatchSub = new VoxelCraftGrid(36, 3, 52, { voxelSizeMeters: BP_VS, materialKeys: ['timber', 'iron'] });
  hatchSub.box(0, 0, 0, 35, 1, 51, P.deck, 'timber');
  hatchSub.box(0, 2, 0, 35, 2, 2, P.iron, 'iron');
  hatchSub.box(0, 2, 49, 35, 2, 51, P.iron, 'iron');

  const partSpecs = [
    { node: 'kp_brig_helm_wheel', axis: [0, 0, 1], amplitude: 3.1416, rangeDeg: Object.freeze([-180, 180]), pivot: [0, +((CABIN_CEIL_Y + 17) * BP_VS).toFixed(4), -13.5], shift: [0, 0, 0], sub: wheelSub },
    { node: 'kp_brig_cargo_hatch', axis: [1, 0, 0], amplitude: 1.6581, rangeDeg: Object.freeze([0, 95]), pivot: [0, MAIN_DECK_M + 0.25, 4.4], shift: [0, 0, -26 * BP_VS], sub: hatchSub },
  ];
  const children = [];
  const subHandles = [];
  const resolvedKineticParts = [];
  for (const p of partSpecs) {
    options?.inspectGrid?.(p.sub, p.node, p.pivot);
    const subHandle = buildCraftAssetHandle(p.node, p.sub, { lodLevel, pivotOrigin: 'center' });
    shiftHandlePos(subHandle, p.shift[0], p.shift[1], p.shift[2]);
    children.push({
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name: p.node,
      position: { x: p.pivot[0], y: p.pivot[1], z: p.pivot[2] },
      rotation: [0, 0, 0],
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: [1, 1, 1],
      buffers: subHandle.object3D.buffers,
      bounds: subHandle.bounds,
      children: subHandle.object3D.children ?? [],
      userData: { kineticNode: p.node, pivot: Object.freeze([...p.pivot]) },
    });
    subHandles.push(subHandle);
    vertexCount += subHandle.stats?.vertexCount || 0;
    triangleCount += subHandle.stats?.triangleCount || 0;
    quadCount += subHandle.stats?.quadCount || 0;
    solidVoxels += subHandle.stats?.solidVoxels || 0;
    resolvedKineticParts.push(Object.freeze({
      node: p.node,
      kind: 'hinge',
      mode: 'actuator',
      travel: 'rotate',
      amplitude: p.amplitude,
      axis: Object.freeze([...p.axis]),
      pivot: Object.freeze([...p.pivot]),
      rangeDeg: p.rangeDeg,
    }));
  }

  let disposed = false;
  return {
    id: entryId,
    entryId,
    groundOffsetY: 0,
    object3D: {
      name: entryId,
      position: { x: 0, y: 0, z: 0 },
      buffers: mergedBuffers,
      children,
      bounds,
      dispose() {
        for (const s of specs) s.handle.dispose?.();
        for (const sh of subHandles) sh.dispose?.();
      },
    },
    parts,
    bounds,
    stats: Object.freeze({ vertexCount, triangleCount, quadCount, drawCalls: drawCalls + subHandles.length, solidVoxels, distinctColorCount, partCount: parts.length + partSpecs.length, voxelSizeMeters: VS }),
    spec,
    windPropulsion,
    fluidContainers,
    clothParts,
    riggingLines,
    kineticParts: Object.freeze(resolvedKineticParts),
    interactionSockets,
    atomicSpec,
    roomKit,
    glassPanes: [],
    get disposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const s of specs) s.handle.dispose?.();
      for (const sh of subHandles) sh.dispose?.();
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c2_sea_vessel_morningstar_royal_square_brig', 'flagship_ocean'); }

// --- Wave-13C Opt 2 + Opt 3 Pure-Data Sidecar Enrichment ---
function __attachW13Opt2Opt3(handle, vesselId, vesselClass) {
  if (!handle || typeof handle !== 'object') return handle;
  const b = handle.bounds || { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 2, z: 1 } };
  const bx = Math.max(0.5, b.max.x - b.min.x);
  const by = Math.max(0.5, b.max.y - b.min.y);
  const bz = Math.max(0.5, b.max.z - b.min.z);
  const cx = (b.min.x + b.max.x) * 0.5;
  const cz = (b.min.z + b.max.z) * 0.5;
  const isLand = vesselClass === 'land_carriage';
  const isAir = vesselClass === 'sky_airship_transit';
  const isWater = !isLand && !isAir;
  const isFlagship = vesselClass === 'flagship_ocean';
  const isSkiff = vesselClass === 'skiff_riverboat';
  const minWalk = isFlagship ? 1.15 : (isSkiff ? 0.80 : (isLand ? 0.72 : 0.95));
  const minHead = isFlagship ? 2.25 : 2.05;

  // Ensure accurate vertexCount stats (covers multi-part combineParts handles like paddlewheel riverboat)
  if (!handle.stats || typeof handle.stats.vertexCount !== 'number' || handle.stats.vertexCount <= 0) {
    let vc = 0;
    let tc = 0;
    const bufs = handle.object3D?.buffers || handle.buffers || [];
    for (const buf of bufs) {
      if (buf?.positions?.length) vc += buf.positions.length / 3;
      else if (buf?.position?.length) vc += buf.position.length / 3;
      if (buf?.indices?.length) tc += buf.indices.length / 3;
    }
    handle.stats = { ...(handle.stats || {}), vertexCount: Math.round(vc), triangleCount: Math.round(tc) };
  }

  // Opt 2: deckWalkboxes[]
  const deckWalkboxes = [];
  if (isFlagship) {
    const d1Y = +(b.min.y + by * 0.24).toFixed(3);
    const d2Y = +(b.min.y + by * 0.36).toFixed(3);
    deckWalkboxes.push(
      { id: 'lower_gun_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.34).toFixed(2), d1Y, +(cz - bz * 0.34).toFixed(2)], max: [+(cx + bx * 0.34).toFixed(2), +(d1Y + minHead).toFixed(2), +(cz + bz * 0.34).toFixed(2)], connectorTo: 'main_deck' },
      { id: 'main_weather_deck', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.68)).toFixed(2), headroomM: +(minHead + 1.2).toFixed(2), min: [+(cx - bx * 0.38).toFixed(2), d2Y, +(cz - bz * 0.38).toFixed(2)], max: [+(cx + bx * 0.38).toFixed(2), +(d2Y + minHead + 1.2).toFixed(2), +(cz + bz * 0.38).toFixed(2)], connectorTo: 'quarterdeck' },
      { id: 'quarterdeck', level: 2, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.52)).toFixed(2), headroomM: +(minHead + 2.0).toFixed(2), min: [+(cx - bx * 0.30).toFixed(2), +(d2Y + 2.2).toFixed(2), +(b.max.z - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(d2Y + 4.4).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_weather_deck' }
    );
  } else if (vesselClass === 'ship_standard' || vesselClass === 'river_barge_packet') {
    const dY = +(b.min.y + by * 0.28).toFixed(3);
    deckWalkboxes.push(
      { id: 'main_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.62)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: 'helm_platform' },
      { id: 'helm_platform', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.48)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.28).toFixed(2), +(dY + 1.4).toFixed(2), +(b.max.z - bz * 0.26).toFixed(2)], max: [+(cx + bx * 0.28).toFixed(2), +(dY + 3.5).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_deck' }
    );
  } else if (isAir) {
    const dY = +(b.min.y + by * 0.14).toFixed(3);
    deckWalkboxes.push(
      { id: 'gondola_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.30).toFixed(2), dY, +(cz - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.30).toFixed(2)], connectorTo: null }
    );
  } else if (isSkiff) {
    const dY = +(b.min.y + by * 0.22).toFixed(3);
    deckWalkboxes.push(
      { id: 'open_hull_bench', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: 2.0, min: [+(cx - bx * 0.32).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.32).toFixed(2), +(dY + 2.0).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: null }
    );
  } else {
    const dY = +(b.min.y + by * 0.35).toFixed(3);
    deckWalkboxes.push(
      { id: 'cargo_seat_bed', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: 1.75, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.35).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + 1.75).toFixed(2), +(cz + bz * 0.35).toFixed(2)], connectorTo: null }
    );
  }
  handle.deckWalkboxes = deckWalkboxes;

  // Opt 2: interactionSockets parity
  const baseSockets = Array.isArray(handle.interactionSockets) ? handle.interactionSockets.slice() : [];
  const existingIds = new Set(baseSockets.map((s) => s?.id || s?.name || s?.kind));
  const wantWater = [
    ['helm_wheel', [cx, +(b.min.y + by * 0.32).toFixed(2), +(b.max.z - bz * 0.22).toFixed(2)]],
    ['boarding_gangway', [+(cx + bx * 0.45).toFixed(2), +(b.min.y + by * 0.28).toFixed(2), cz]],
    ['mooring_cleat', [cx, +(b.min.y + by * 0.30).toFixed(2), +(b.min.z + bz * 0.08).toFixed(2)]],
    ['cargo_bay', [cx, +(b.min.y + by * 0.20).toFixed(2), cz]],
    ['buoyancy_datum', [cx, +(b.min.y + by * 0.18).toFixed(2), cz]],
    ['waterline_ref', [cx, +(b.min.y + by * 0.22).toFixed(2), cz]],
    ['bilge_drain', [cx, +(b.min.y + by * 0.06).toFixed(2), cz]],
  ];
  for (const [sid, pos] of (isWater ? wantWater : [['boarding_gangway', [cx, +(b.min.y + 0.5).toFixed(2), +(b.max.z - bz * 0.1).toFixed(2)]], ['cargo_bay', [cx, +(b.min.y + by * 0.35).toFixed(2), cz]]])) {
    if (!existingIds.has(sid)) baseSockets.push({ id: sid, kind: sid, position: pos });
  }
  handle.interactionSockets = baseSockets;

  // Opt 3: dry hollow bilge fluidContainers guarantee
  const fc = Array.isArray(handle.fluidContainers) ? handle.fluidContainers.map((c) => ({ ...c, closedShell: true, initialMass: 0 })) : [];
  if (fc.length === 0) {
    fc.push({ id: 'main_bilge', kind: isWater ? 'bilge_hull' : 'cargo_shell', closedShell: true, initialMass: 0, capacityLiters: Math.round(Math.max(120, bx * bz * by * 12)), maxSolidBilgeFillRatio: 0.22 });
  }
  handle.fluidContainers = fc;

  // Opt 3: canonical 16-field xpbdClothZones[]
  const rawCloth = Array.isArray(handle.clothParts) ? handle.clothParts : [];
  const srcCloth = rawCloth.length > 0 ? rawCloth : [{ id: isLand ? 'canopy_tarp' : 'main_sail', widthM: +(Math.max(1.2, bx * 0.65)).toFixed(2), heightM: +(Math.max(1.0, by * 0.35)).toFixed(2) }];
  handle.xpbdClothZones = srcCloth.map((cp, idx) => ({
    id: cp?.id || `${vesselId}_cloth_${idx}`,
    socketId: cp?.socketId || (isLand ? 'cargo_bay' : 'helm_wheel'),
    bone: cp?.bone || 'root',
    anchorBones: cp?.anchorBones || ['root'],
    anchorOffset: cp?.anchorOffset || cp?.position || [0, +(b.min.y + by * 0.45).toFixed(2), 0],
    materialId: (cp?.materialId === 'silk' || cp?.materialId === 'fabric') ? cp.materialId : 'fabric',
    widthM: Number(cp?.widthM || Math.max(1.2, bx * 0.65)),
    heightM: Number(cp?.heightM || cp?.lengthM || Math.max(1.0, by * 0.35)),
    lengthM: Number(cp?.lengthM || cp?.heightM || Math.max(1.0, by * 0.35)),
    thicknessM: Number(cp?.thicknessM || 0.015),
    pinnedEdge: cp?.pinnedEdge || 'top',
    gridSize: cp?.gridSize || [6, 6],
    minClearanceM: Math.max(0.03, Number(cp?.minClearanceM || 0.03)),
    maxBackwardPenetrationM: 0,
    collisionCapsules: cp?.collisionCapsules || [],
    windDrag: Number(cp?.windDrag || (isLand ? 0.35 : 0.92)),
  }));

  // Opt 3: sailRig + buoyancyHull + windPropulsion
  if (isLand) {
    handle.sailRig = null;
    handle.buoyancyHull = {
      watercraft: false,
      wheelContacts: [
        { id: 'wheel_fl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_fr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
      ],
    };
  } else {
    const sailArea = +(handle.xpbdClothZones.reduce((acc, z) => acc + z.widthM * z.heightM, 0)).toFixed(2);
    handle.sailRig = {
      mastAxes: [[cx, +(b.min.y + by * 0.28).toFixed(2), cz, cx, +(b.max.y - 0.1).toFixed(2), cz]],
      yardAnchors: [[+(cx - bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz], [+(cx + bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz]],
      sailAreaM2: sailArea,
      reefStates: [1.0, 0.75, 0.45, 0.0],
    };
    const draftM = +(by * (isAir ? 0.0 : (isSkiff ? 0.18 : 0.22))).toFixed(3);
    const wlY = isAir ? null : +(b.min.y + draftM).toFixed(3);
    handle.buoyancyHull = isAir
      ? { watercraft: false, liftMode: 'aerostatic_or_magitech', buoyantEnvelopeY: +(b.min.y + by * 0.72).toFixed(3), waterlineY: null, displacementTons: +(Math.max(1.5, bx * bz * by * 0.025)).toFixed(2) }
      : { watercraft: true, draftM, waterlineY: wlY, displacementTons: +(Math.max(0.8, bx * bz * draftM * 0.48)).toFixed(2), centerOfBuoyancy: [cx, +(b.min.y + draftM * 0.55).toFixed(3), cz], hullProfile: [{ zRatio: 0.1, beamM: +(bx * 0.38).toFixed(2) }, { zRatio: 0.5, beamM: +bx.toFixed(2) }, { zRatio: 0.9, beamM: +(bx * 0.42).toFixed(2) }] };
    if (!handle.windPropulsion) {
      handle.windPropulsion = { sailAreaM2: sailArea, windCatchEfficiency: isAir ? 0.78 : 0.85, rudderTorqueNm: Math.round(bx * bz * 140), maxHullSpeedMps: isFlagship ? 9.5 : (isAir ? 14.0 : 8.0), propulsionMode: isAir ? 'aerostat_prop' : 'sail_and_rudder' };
    }
  }
  handle.deckWalkboxes = deckWalkboxes;
  handle.vesselClass = vesselClass;
  handle.standardId = isLand ? 'vehicle.land' : (isAir ? 'vehicle.airship' : 'vehicle.vessel');
  handle.maxSolidBilgeFillRatio = 0.22;
  return handle;
}
