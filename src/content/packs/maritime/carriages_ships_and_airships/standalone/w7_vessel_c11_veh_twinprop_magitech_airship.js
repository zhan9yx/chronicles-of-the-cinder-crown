/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_twinprop_magitech_airship.js
 * Phase 2 Unlocked Vessel (V-AIR): `c11_veh_twinprop_magitech_airship` (Twin-Prop Magitech Airship).
 * Full 0.0625m dirigible rebuild (zero `three` imports, 26-connected === 1 per segment):
 * L = 24.0m, W = 8.0m, H = 12.0m; walkable enclosed gondola headroom = 2.375m (>= 2.2m).
 * Aerodynamic silk gasbag envelope with brass meridian straps, reinforced suspension struts,
 * cruciform stabilizer fins, dry hollow armored gondola bridge, glowing magitech core,
 * twin lateral brass outrigger propellers (`kineticParts`), pure-data XPBD `clothParts` and
 * `riggingLines`, physical `windPropulsion`, `roomKit`, `interactionSockets`, and v1 `atomicSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_twinprop_magitech_airship';

const VS = 0.0625;
const SEG_X = 128; // 8.00m wide (fits full gasbag + twin lateral brass propellers)
const SEG_Y = 192; // 12.00m tall (gondola + rigging struts + dirigible envelope)
const SEG_Z = 192; // 12.00m x 2 = 24.00m total length

const CANONICAL_MATERIALS = Object.freeze([
  'timber',
  'forged_metal',
  'brass',
  'iron',
  'leather',
  'cloth',
  'glass',
  'emissive_glass',
]);

export const spec = Object.freeze({
  id: entryId,
  name: 'Twin-Prop Magitech Airship',
  nameZh: '双桨魔导飞艇',
  nameEn: 'Twin-Prop Magitech Airship',
  category: 'airship',
  tier: 'V-AIR',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dryHull: true,
  headroomM: 2.375,
  nominalLengthM: 24.0,
  nominalWidthM: 8.0,
  nominalHeightM: 12.0,
  segments: Object.freeze(['bow', 'stern']),
  tags: Object.freeze(['airship', 'magitech', 'twinprop', 'wind', 'dry_hull']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 180,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.58,
  rudderTorqueNm: 64000,
  maxHullSpeedMps: 18.0,
  draftM: 0.0,
  displacementTons: 9.2,
  propulsionMode: 'twinprop_magitech_hybrid',
});

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'port_magitech_propeller', node: 'port_magitech_propeller', kind: 'propeller', axis: 'z', pivot: Object.freeze([-3.0, 2.0, 2.25]) }),
  Object.freeze({ id: 'starboard_magitech_propeller', node: 'starboard_magitech_propeller', kind: 'propeller', axis: 'z', pivot: Object.freeze([3.0, 2.0, 2.25]) }),
  Object.freeze({ id: 'aft_magitech_rudder', node: 'aft_magitech_rudder', kind: 'rudder', axis: 'y', pivot: Object.freeze([0, 8.1, 10.6]) }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'magitech_airship_ballast_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 2000,
    spillRimY: 1.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'magitech_airship_ballast_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 1.0, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'magitech_dirigible_envelope',
    kind: 'balloon_envelope',
    material: 'silk',
    color: 0x3b4d63,
    anchors: Object.freeze([
      Object.freeze([0.0, 8.125, -11.4]),
      Object.freeze([0.0, 8.125, 11.4]),
      Object.freeze([-3.1, 8.125, 0.0]),
      Object.freeze([3.1, 8.125, 0.0]),
    ]),
    thicknessM: 0.028,
    windResponse: 0.36,
  }),
  Object.freeze({
    id: 'magitech_port_fin',
    kind: 'fin_sail',
    material: 'silk',
    color: 0x2c6e8a,
    anchors: Object.freeze([
      Object.freeze([-2.2, 8.1, 7.2]),
      Object.freeze([-3.8, 8.1, 10.4]),
      Object.freeze([-1.6, 8.1, 11.2]),
    ]),
    thicknessM: 0.020,
    windResponse: 0.62,
  }),
  Object.freeze({
    id: 'magitech_stbd_fin',
    kind: 'fin_sail',
    material: 'silk',
    color: 0x2c6e8a,
    anchors: Object.freeze([
      Object.freeze([2.2, 8.1, 7.2]),
      Object.freeze([3.8, 8.1, 10.4]),
      Object.freeze([1.6, 8.1, 11.2]),
    ]),
    thicknessM: 0.020,
    windResponse: 0.62,
  }),
  Object.freeze({
    id: 'magitech_stern_ensign',
    kind: 'pennant',
    material: 'silk',
    color: 0xe3b34c,
    anchors: Object.freeze([
      Object.freeze([0.0, 11.2, 10.0]),
      Object.freeze([0.0, 10.9, 12.0]),
    ]),
    thicknessM: 0.012,
    windResponse: 0.92,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'rig_magitech_port_fore',
    material: 'iron',
    radiusM: 0.022,
    points: Object.freeze([
      Object.freeze([-1.5, 2.9, -5.2]),
      Object.freeze([-2.8, 6.8, -4.4]),
    ]),
  }),
  Object.freeze({
    id: 'rig_magitech_stbd_fore',
    material: 'iron',
    radiusM: 0.022,
    points: Object.freeze([
      Object.freeze([1.5, 2.9, -5.2]),
      Object.freeze([2.8, 6.8, -4.4]),
    ]),
  }),
  Object.freeze({
    id: 'rig_magitech_port_aft',
    material: 'iron',
    radiusM: 0.022,
    points: Object.freeze([
      Object.freeze([-1.5, 2.9, 5.2]),
      Object.freeze([-2.8, 6.8, 4.4]),
    ]),
  }),
  Object.freeze({
    id: 'rig_magitech_stbd_aft',
    material: 'iron',
    radiusM: 0.022,
    points: Object.freeze([
      Object.freeze([1.5, 2.9, 5.2]),
      Object.freeze([2.8, 6.8, 4.4]),
    ]),
  }),
  Object.freeze({
    id: 'rig_magitech_bow_brace',
    material: 'iron',
    radiusM: 0.024,
    points: Object.freeze([
      Object.freeze([0.0, 2.5, -10.8]),
      Object.freeze([0.0, 8.1, -11.4]),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_magitech_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: -3.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: -3.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: -2.4 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_magitech_core_console',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: 2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: 2.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: 1.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_magitech_door_port',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.3, y: 0.55, z: 0.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.7, y: 0.55, z: 0.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.5, y: 0.55, z: 0.0 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_magitech_nav_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0.55, z: -1.0 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0.70, z: -1.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.7, y: 0.55, z: -1.0 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_magitech_helm', kind: 'helm', socket: 'sock_magitech_helm', at: Object.freeze([0.0, 1.55, -4.2]) }),
    Object.freeze({ id: 'port_magitech_core_console', kind: 'control', socket: 'sock_magitech_core_console', at: Object.freeze([0.0, 1.45, 2.8]) }),
    Object.freeze({ id: 'port_magitech_door_port', kind: 'door', socket: 'sock_magitech_door_port', at: Object.freeze([-1.65, 1.50, 0.0]) }),
    Object.freeze({ id: 'port_magitech_nav_seat', kind: 'seat', socket: 'sock_magitech_nav_seat', at: Object.freeze([1.25, 0.95, -1.0]) }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8.0, 12.0, 24.0]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'bridge_bulkhead', kind: 'wall', at: Object.freeze([0, 0.55, 0]), yaw: 0, sizeM: Object.freeze([0.18, 2.3, 3.2]), options: Object.freeze(['brass_bulkhead']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'gondola_bridge', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 1.5, hz: 4.8, floorY: 0.55, ceiling: 2.925 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'bridge_center', kind: 'room', at: Object.freeze([0, 0.55, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'bridge_bulkhead', roomId: 'gondola_bridge' }),
      ]),
    }),
    Object.freeze({ id: 'brass_bulkhead', kind: 'wall', material: 'timber' }),
  ]),
});

function drawLine3D(g, x0, y0, z0, x1, y1, z1, r, color, mat) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) * 1.4));
  const ri = Math.max(0, Math.round(r));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);
    const cz = Math.round(z0 + dz * t);
    if (ri === 0) {
      if (cx >= 0 && cx < SEG_X && cy >= 0 && cy < SEG_Y && cz >= 0 && cz < SEG_Z) {
        g.set(cx, cy, cz, color, mat);
      }
    } else {
      g.box(
        Math.max(0, cx - ri), Math.max(0, cy - ri), Math.max(0, cz - ri),
        Math.min(SEG_X - 1, cx + ri), Math.min(SEG_Y - 1, cy + ri), Math.min(SEG_Z - 1, cz + ri),
        color, mat,
      );
    }
  }
}

function envelopeRadii(globalZ) {
  // Full 24m span: globalZ in [0, 383], nose at 10, tail at 373
  const mid = 191.5;
  const halfLen = 182.0;
  const u = (globalZ - mid) / halfLen; // -1..+1
  if (Math.abs(u) >= 1.0) return { rx: 0, ry: 0 };
  // Graceful slightly fuller bow dirigible silhouette
  const profile = Math.pow(Math.max(0, 1 - u * u), 0.56);
  const bowBias = u < 0 ? 1.03 - 0.03 * Math.abs(u) : 1.0 - 0.14 * Math.pow(u, 1.3);
  return {
    rx: 48 * profile * bowBias,
    ry: 50 * profile * bowBias,
  };
}

function buildAirshipSegment(segName, options = {}, offset = [0, 0, 0]) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });

  const ironDark = paint('metal', 0x2c333d);
  const ironMid = paint('metal', 0x46515e);
  const brass = paint('metal', 0xd6ad4b);
  const brassDark = paint('metal', 0x9c7b2e);
  const oakDeck = paint('timber', 0x704a2b);
  const oakTrim = paint('timber', 0x4f321c);
  const envNavy = 0x354b66;
  const envSlate = 0x425b78;
  const envGold = 0xc99c42;
  const envTeal = paint('silk', 0x2e6c85);
  const leatherDark = paint('timber', 0x563925);
  const manaGlow = paint('glaze', 0x52c4e8);
  const glassTint = paint('glaze', 0x96cbe3);

  const cx = Math.floor(SEG_X / 2); // 64
  const envCY = 130; // Gasbag centerline at y = 8.125m (bottom ~y=80, top ~y=180)
  const zOffset = segName === 'bow' ? 0 : SEG_Z;

  // 1. Hollow aerodynamic dirigible gasbag envelope with meridian brass straps & leather belly cradle
  for (let z = 0; z < SEG_Z; z++) {
    const gz = zOffset + z;
    const { rx, ry } = envelopeRadii(gz);
    if (rx < 1.5 || ry < 1.5) continue;

    const isStrapZ = gz % 28 === 0 || gz % 28 === 1 || gz === 190 || gz === 191 || gz === 192 || gz === 193;
    const isBandZ = gz === 46 || gz === 47 || gz === 336 || gz === 337;
    const isSeamEnd = false;
    const rxI = Math.ceil(rx);
    const ryI = Math.ceil(ry);
    const thick = 1.25;

    for (let dy = -ryI; dy <= ryI; dy++) {
      const ny = dy / ry;
      if (Math.abs(ny) > 1.0) continue;
      const spanX = Math.sqrt(Math.max(0, 1 - ny * ny)) * rx;
      const xOut = Math.ceil(spanX);
      const xIn = Math.max(0, Math.floor(spanX - thick));

      for (let s = -1; s <= 1; s += 2) {
        for (let ax = xIn; ax <= xOut; ax++) {
          const dist = Math.hypot(ax / rx, ny);
          if (dist > 1.015 || (dist < 1.0 - thick / Math.max(rx, ry) && !isSeamEnd)) continue;
          const x = cx + s * ax;
          const y = envCY + dy;
          if (x < 0 || x >= SEG_X || y < 0 || y >= SEG_Y) continue;

          const ang = Math.atan2(dy, s * ax);
          const gore = Math.abs(Math.sin(ang * 8));
          const isMeridianRib = gore < 0.085;
          const isBellyKeel = dy < -ry * 0.72 && ax <= 10;

          if (isStrapZ || isBandZ) {
            g.set(x, y, z, isBellyKeel ? ironDark : brass, isBellyKeel ? 'iron' : 'brass');
          } else if (isMeridianRib) {
            g.set(x, y, z, dy < -ry * 0.25 ? leatherDark : brassDark, dy < -ry * 0.25 ? 'leather' : 'brass');
          } else if (isBellyKeel) {
            g.set(x, y, z, ironMid, 'iron');
          } else if (Math.abs(dy) <= 4) {
            g.set(x, y, z, envGold, 'cloth');
          } else {
            const stripe = (Math.floor((Math.atan2(dy, s * ax) + Math.PI) / (Math.PI / 8)) % 2) === 0;
            g.set(x, y, z, stripe ? envNavy : envSlate, 'cloth');
          }
          if (ax === 0) break;
        }
      }
    }

    // Ventral spine ridge along bottom of gasbag to solidly anchor rigging struts
    const bellyY = Math.round(envCY - ry);
    if (gz >= 44 && gz <= 340) {
      g.box(cx - 2, Math.max(0, bellyY - 2), z, cx + 2, bellyY + 2, z, ironDark, 'iron');
      if (isStrapZ) {
        g.box(cx - 4, Math.max(0, bellyY - 3), z, cx + 4, bellyY + 2, z, brass, 'brass');
      }
    }
  }

  // Nose brass cap & tail finial cone (solidly seated on envelope ends)
  if (segName === 'bow') {
    g.box(cx - 4, envCY - 4, 6, cx + 4, envCY + 4, 14, brass, 'brass');
    g.box(cx - 2, envCY - 2, 2, cx + 2, envCY + 2, 6, ironMid, 'iron');
    g.box(cx - 1, envCY - 1, 0, cx + 1, envCY + 1, 2, manaGlow, 'emissive_glass');
  } else {
    g.box(cx - 4, envCY - 4, SEG_Z - 16, cx + 4, envCY + 4, SEG_Z - 8, brass, 'brass');
    g.box(cx - 2, envCY - 2, SEG_Z - 8, cx + 2, envCY + 2, SEG_Z - 4, ironMid, 'iron');
  }

  // 2. Dry hollow walkable armored gondola bridge & tapered boat keel
  // Spans bow z=32..191 and stern z=0..158 (total ~20.0m keel, ~13.0m enclosed cabin)
  const zKeelMin = segName === 'bow' ? 32 : 0;
  const zKeelMax = segName === 'bow' ? SEG_Z - 1 : 158;
  const zCabMin = segName === 'bow' ? 68 : 0;
  const zCabMax = segName === 'bow' ? SEG_Z - 1 : 116;

  for (let z = zKeelMin; z <= zKeelMax; z++) {
    const gz = zOffset + z;
    const tBow = Math.max(0, Math.min(1, (gz - 32) / 56));
    const tStern = Math.max(0, Math.min(1, (350 - gz) / 56));
    const taper = Math.min(tBow, tStern);
    const halfW = Math.max(4, Math.round(24 * Math.pow(taper, 0.55)));

    // Lower armored keel spine & hull bottom
    g.box(cx - Math.max(2, halfW - 6), 4, z, cx + Math.max(2, halfW - 6), 6, z, ironDark, 'iron');
    g.box(cx - halfW, 7, z, cx + halfW, 9, z, oakDeck, 'timber');
    // Outer brass bumper rub-rail
    g.box(cx - halfW, 9, z, cx - halfW + 1, 12, z, oakTrim, 'timber');
    g.box(cx + halfW - 1, 9, z, cx + halfW, 12, z, oakTrim, 'timber');

    // Open forecastle / stern deck railing outside enclosed cabin
    if (z < zCabMin || z > zCabMax) {
      g.box(cx - halfW, 13, z, cx - halfW + 1, 20, z, ironMid, 'forged_metal');
      g.box(cx + halfW - 1, 13, z, cx + halfW, 20, z, ironMid, 'forged_metal');
      if (z % 12 === 0) {
        g.box(cx - halfW, 20, z, cx - halfW + 1, 23, z, brass, 'brass');
        g.box(cx + halfW - 1, 20, z, cx + halfW, 23, z, brass, 'brass');
      }
    }

    // Hollow enclosed cabin bridge (floor y=9, clear interior y=10..47 = 2.375m headroom)
    if (z >= zCabMin && z <= zCabMax) {
      const gh = halfW;
      const isRib = gz % 24 === 0 || gz % 24 === 1;
      const isWin = !isRib && (gz % 24 >= 7 && gz % 24 <= 17);

      // Side walls
      g.box(cx - gh, 10, z, cx - gh + 2, 47, z, ironMid, 'forged_metal');
      g.box(cx + gh - 2, 10, z, cx + gh, 47, z, ironMid, 'forged_metal');

      // Brass trim band
      g.box(cx - gh, 22, z, cx - gh, 24, z, brass, 'brass');
      g.box(cx + gh, 22, z, cx + gh, 24, z, brass, 'brass');

      // Recessed bridge windows (port & starboard)
      if (isWin) {
        g.clearBox(cx - gh, 26, z, cx - gh + 2, 40, z);
        g.clearBox(cx + gh - 2, 26, z, cx + gh, 40, z);
        g.box(cx - gh + 1, 26, z, cx - gh + 1, 40, z, glassTint, 'glass');
        g.box(cx + gh - 1, 26, z, cx + gh - 1, 40, z, glassTint, 'glass');
        if (gz % 24 === 12) {
          g.box(cx - gh, 26, z, cx - gh, 40, z, brass, 'brass');
          g.box(cx + gh, 26, z, cx + gh, 40, z, brass, 'brass');
        }
      }

      // Cabin roof (y=48..51) with arched ridge
      g.box(cx - gh, 48, z, cx + gh, 50, z, ironDark, 'forged_metal');
      g.box(cx - gh + 4, 51, z, cx + gh - 4, 52, z, oakTrim, 'timber');
      if (isRib) {
        g.box(cx - gh, 48, z, cx + gh, 52, z, brass, 'brass');
      }
    }
  }

  // Close bow & stern cabin bulkheads with glowing helm windows / door frames
  if (segName === 'bow') {
    const bw = 20;
    g.box(cx - bw, 10, zCabMin, cx + bw, 48, zCabMin + 2, ironDark, 'forged_metal');
    g.clearBox(cx - 10, 26, zCabMin, cx + 10, 40, zCabMin + 2);
    g.box(cx - 10, 26, zCabMin + 1, cx + 10, 40, zCabMin + 1, glassTint, 'glass');
    g.box(cx - 1, 26, zCabMin, cx + 1, 40, zCabMin + 2, brass, 'brass');
    // Armored brass ram prow
    g.box(cx - 6, 8, 26, cx + 6, 20, 38, brass, 'brass');
    g.box(cx - 2, 12, 18, cx + 2, 16, 26, ironMid, 'forged_metal');
    // Bowsprit rigging strut linking ram prow to envelope nose
    drawLine3D(g, cx, 16, 24, cx, envCY - 4, 12, 1, ironDark, 'iron');
    // Interior helm console
    g.box(cx - 4, 10, 92, cx + 4, 24, 100, brass, 'brass');
    g.box(cx - 2, 22, 94, cx + 2, 25, 98, manaGlow, 'emissive_glass');
  } else {
    const sw = 20;
    g.box(cx - sw, 10, zCabMax - 2, cx + sw, 48, zCabMax, ironDark, 'forged_metal');
    g.box(cx - 5, 10, zCabMax - 2, cx + 5, 34, zCabMax, oakDeck, 'timber');
    // Aft magitech core pedestal inside engine room
    g.box(cx - 5, 10, 40, cx + 5, 28, 54, ironDark, 'forged_metal');
    g.box(cx - 3, 14, 44, cx + 3, 24, 50, manaGlow, 'emissive_glass');
    g.box(cx - 6, 28, 39, cx + 6, 30, 55, brass, 'brass');
    // Stern tail brace connecting rear deck to envelope bottom
    drawLine3D(g, cx, 18, 152, cx, envCY - 22, 154, 1, ironDark, 'iron');
  }

  // 3. Solid Diagonal & Vertical Suspension Pylons connecting Gondola -> Gasbag
  const strutFrames = segName === 'bow' ? [84, 112, 140, 168] : [28, 56, 84, 112];
  for (const sz of strutFrames) {
    const gz = zOffset + sz;
    const { rx, ry } = envelopeRadii(gz);
    if (rx < 12) continue;
    const attachY = Math.round(envCY - ry * 0.78);
    const attachX = Math.round(rx * 0.62);

    for (const s of [-1, 1]) {
      // Heavy inclined main suspension strut from cabin roof edge to gasbag flank
      drawLine3D(g, cx + s * 20, 48, sz, cx + s * attachX, attachY, sz, 1, ironDark, 'iron');
      // Brass collar sockets at both ends
      g.box(cx + s * 20 - 2, 46, sz - 2, cx + s * 20 + 2, 52, sz + 2, brass, 'brass');
      g.box(cx + s * attachX - 2, attachY - 2, sz - 2, cx + s * attachX + 2, attachY + 2, sz + 2, brass, 'brass');
      // Inner tension tie connecting roof centerline to ventral spine
      drawLine3D(g, cx + s * 10, 50, sz, cx, Math.round(envCY - ry) + 1, sz, 1, leatherDark, 'leather');
    }
  }

  // 4. Twin Lateral Brass Magitech Propeller Outriggers (stern segment)
  if (segName === 'stern') {
    for (const side of [-1, 1]) {
      const px = cx + side * 48; // +/-3.0m lateral offset
      const py = 32;             // 2.0m height
      const pz = 36;             // 2.25m aft of midship
      // Reinforced twin horizontal strut booms from cabin flank to nacelle
      drawLine3D(g, cx + side * 20, 32, pz - 4, px, py, pz - 4, 2, ironDark, 'iron');
      drawLine3D(g, cx + side * 20, 32, pz + 4, px, py, pz + 4, 2, ironDark, 'iron');
      // Diagonal upper brace from nacelle to suspension frame
      drawLine3D(g, px, py + 4, pz, cx + side * 22, 48, pz, 1, brassDark, 'brass');
      // Aerodynamic brass nacelle pod
      g.box(px - 5, py - 5, pz - 12, px + 5, py + 5, pz + 12, ironMid, 'forged_metal');
      g.box(px - 6, py - 6, pz - 8, px + 6, py + 6, pz - 5, brass, 'brass');
      g.box(px - 6, py - 6, pz + 5, px + 6, py + 6, pz + 8, brass, 'brass');
      // Glowing cyan magitech intake ring
      g.box(px - 4, py - 4, pz - 13, px + 4, py + 4, pz - 13, manaGlow, 'emissive_glass');
      // Spinner hub & 4 sculpted angled propeller blades
      g.box(px - 2, py - 2, pz + 12, px + 2, py + 2, pz + 17, brass, 'brass');
      for (let i = 1; i <= 13; i++) {
        const w = i <= 4 ? 1 : i <= 10 ? 2 : 1;
        g.box(px + i, py - w, pz + 15, px + i, py + w, pz + 16, brassDark, 'brass');
        g.box(px - i, py - w, pz + 15, px - i, py + w, pz + 16, brassDark, 'brass');
        g.box(px - w, py + i, pz + 15, px + w, py + i, pz + 16, brassDark, 'brass');
        g.box(px - w, py - i, pz + 15, px + w, py - i, pz + 16, brassDark, 'brass');
      }
    }

    // 5. Swept Cruciform Tail Stabilizer Fins & Rudder (firmly embedded in gasbag)
    for (let z = 112; z <= 164; z++) {
      const gz = zOffset + z;
      const { rx, ry } = envelopeRadii(gz);
      const t = (z - 112) / 52;
      const finSpan = Math.round(6 + 24 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5));
      const isEdge = z >= 161 || t < 0.08;
      // Port & Starboard horizontal stabilizer fins
      const baseX = Math.max(8, Math.round(rx) - 6);
      for (const s of [-1, 1]) {
        const x0 = cx + s * baseX;
        const x1 = Math.max(2, Math.min(SEG_X - 3, cx + s * (baseX + finSpan)));
        g.box(Math.min(x0, x1), envCY - 1, z, Math.max(x0, x1), envCY + 1, z, isEdge ? brass : envTeal, isEdge ? 'brass' : 'cloth');
      }
      // Dorsal vertical fin & steering rudder
      const baseTopY = envCY + Math.max(8, Math.round(ry) - 6);
      const topY = Math.min(SEG_Y - 2, baseTopY + Math.round(finSpan * 0.85));
      g.box(cx - 1, baseTopY, z, cx + 1, topY, z, isEdge ? brass : envTeal, isEdge ? 'brass' : 'cloth');
      // Ventral keel fin (smaller)
      const baseBotY = envCY - Math.max(8, Math.round(ry) - 6);
      const botY = Math.max(58, baseBotY - Math.round(finSpan * 0.5));
      g.box(cx - 1, botY, z, cx + 1, baseBotY, z, isEdge ? brass : envNavy, isEdge ? 'brass' : 'cloth');
    }
  }

  options?.inspectGrid?.(g, segName, offset);
  return buildCraftAssetHandle(`${entryId}_${segName}`, g, {
    materialKey: 'forged_metal',
    groundOffsetY: 0,
    lodLevel: options.lodLevel ?? 0,
  });
}

function __origBuildW13(idOrCtx = {}, maybeCtx = {}) {
  const options =
    idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)
      ? idOrCtx
      : maybeCtx && typeof maybeCtx === 'object'
        ? maybeCtx
        : {};
  const segDepthM = SEG_Z * VS; // 12.0m
  const bowHandle = buildAirshipSegment('bow', options, [0, 0, -segDepthM * 0.5]);
  const sternHandle = buildAirshipSegment('stern', options, [0, 0, segDepthM * 0.5]);

  const halfLenM = segDepthM;
  const halfWidthM = (SEG_X * VS) * 0.5;
  const maxHeightM = SEG_Y * VS;

  const placedSegments = [
    { name: 'bow', position: [0, 0, -segDepthM * 0.5], handle: bowHandle },
    { name: 'stern', position: [0, 0, segDepthM * 0.5], handle: sternHandle },
  ];

  const children = [];
  let vertexCount = 0;
  let triangleCount = 0;
  let quadCount = 0;
  let drawCalls = 0;
  let solidVoxels = 0;

  for (const seg of placedSegments) {
    const obj = seg.handle.object3D;
    children.push({
      isObject3D: true,
      type: 'Group',
      name: seg.name,
      position: seg.position,
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      bounds: obj.bounds,
      buffers: obj.buffers,
      children: obj.children || [],
      stats: seg.handle.stats,
    });
    const st = seg.handle.stats || {};
    vertexCount += st.vertexCount || 0;
    triangleCount += st.triangleCount || 0;
    quadCount += st.quadCount || 0;
    drawCalls += st.drawCalls || 0;
    solidVoxels += st.solidVoxels || 0;
  }

  const bounds = {
    min: { x: -halfWidthM, y: 0, z: -halfLenM },
    max: { x: halfWidthM, y: maxHeightM, z: halfLenM },
  };

  const stats = {
    vertexCount,
    triangleCount,
    quadCount,
    drawCalls,
    solidVoxels,
    voxelSizeMeters: VS,
  };

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    bounds,
    children,
    stats,
    userData: { entryId, tier: 'V-AIR', dryHull: true },
    disposed: false,
    dispose() {
      this.disposed = true;
      for (const seg of placedSegments) seg.handle.dispose?.();
    },
  };

  return {
    assetId: entryId,
    entryId,
    spec,
    object3D,
    bounds,
    stats,
    kineticParts,
    fluidContainers,
    clothParts,
    riggingLines,
    windPropulsion,
    interactionSockets,
    atomicSpec,
    roomKit,
    groundOffsetY: 0,
    disposed: false,
    isDisposed: false,
    dispose() {
      this.disposed = true;
      this.isDisposed = true;
      object3D.dispose();
    },
  };
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  windPropulsion,
  kineticParts,
  fluidContainers,
  clothParts,
  riggingLines,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
  buildVisual,
});

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_twinprop_magitech_airship', 'sky_airship_transit'); }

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
