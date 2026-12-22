/**
 * @file src/content/packs/maritime/hm_02_copperanvil_paddlewheel_ironclad.js
 * Phase 2 Unlocked Vessel (V-MED): `c2_sea_vessel_copperanvil_paddlewheel_ironclad`
 * (铜砧考工明轮蒸汽铁甲工作船 / Copperanvil Artificer Stepped-Paddlewheel Steam Ironclad).
 *
 * Scaled up in-place to real-world human (1.76m) scale at VS = 0.0625m (zero `three` imports):
 * Segmented 3-node riveted ironclad hull (`bow`, `mid`, `stern`) totaling:
 * L = 30.0m (target 25-34m), beam = 8.0m (target 6.5-8.5m), cabin headroom >= 2.35m.
 * Multi-deck `roomKit`, 100% dry hollow hull with `fluidContainers`, twin paddlewheel + rudder
 * `kineticParts`, pure-data XPBD pennants/awnings `clothParts` + `riggingLines`, physical
 * `windPropulsion`, `interactionSockets`, and strict v1 `atomicSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_sea_vessel_copperanvil_paddlewheel_ironclad';
export const entryId = ITEM_ID;

const VS = 0.0625;
const SEG_X = 128; // 8.00m beam (target 6.5-8.5m)
const SEG_Y = 128; // 8.00m height (keel to ringed iron funnel crown)
const SEG_Z = 160; // 10.00m x 3 = 30.00m length (target 25-34m)

export const facadePlan = Object.freeze({
  a: 12,
  b: 116,
  c: 16,
  d: 464,
  grade: 0,
  plate: 88,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([2.6, 2.5]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'lower_engine_hold',
      name: '铁甲动力底舱',
      floor: 0,
      floorYMeters: 0.75,
      walkable: true,
    }),
    Object.freeze({
      id: 'wheelhouse_citadel',
      name: '装甲驾驶舵室',
      floor: 1,
      floorYMeters: 3.6,
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'iron_companionway_ladder',
      fromFloor: 0,
      toFloor: 1,
      direction: 'aft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '铜砧考工明轮蒸汽铁甲工作船',
  nameZh: '铜砧考工明轮蒸汽铁甲工作船',
  nameEn: 'Copperanvil Artificer Stepped-Paddlewheel Steam Ironclad',
  category: 'vessel',
  tier: 'V-MED',
  archetype: 'SeafaringVesselArchetypeBase',
  baseClass: 'SeafaringVesselArchetypeBase',
  polityId: 'copperanvil_artificer_guild',
  grade: 0,
  dryHull: true,
  headroomM: 2.5,
  nominalLengthM: 30.0,
  nominalWidthM: 8.0,
  nominalHeightM: 8.0,
  voxelSize: VS,
  voxelSizeMeters: VS,
  segments: Object.freeze(['bow', 'mid', 'stern']),
  tags: Object.freeze(['maritime', 'ironclad', 'dwarven', 'copperanvil', 'paddlewheel', 'steam', 'vessel', 'dry_hull']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 140,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.52,
  rudderTorqueNm: 195000,
  maxHullSpeedMps: 11.2,
  draftM: 2.1,
  displacementTons: 310,
  propulsionMode: 'steam_paddle_hybrid',
});

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'port_paddlewheel', node: 'port_paddlewheel', kind: 'paddlewheel', axis: 'x', pivot: Object.freeze([-3.6, 2.2, 0.0]) }),
  Object.freeze({ id: 'starboard_paddlewheel', node: 'starboard_paddlewheel', kind: 'paddlewheel', axis: 'x', pivot: Object.freeze([3.6, 2.2, 0.0]) }),
  Object.freeze({ id: 'stern_rudder', node: 'stern_rudder', kind: 'rudder', axis: 'y', pivot: Object.freeze([0.0, 1.4, 14.2]) }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'ironclad_dry_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 18000,
    spillRimY: 3.4,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'ironclad_bilge_hatch_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 3.4, z: -2.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.85,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'ironclad_stern_ensign',
    kind: 'pennant',
    material: 'silk',
    color: 0x9e3b24,
    anchors: Object.freeze([
      Object.freeze([0.0, 7.6, 13.8]),
      Object.freeze([0.0, 7.2, 16.0]),
    ]),
    thicknessM: 0.015,
    windResponse: 0.88,
  }),
  Object.freeze({
    id: 'ironclad_bow_jack',
    kind: 'pennant',
    material: 'silk',
    color: 0xd9a441,
    anchors: Object.freeze([
      Object.freeze([0.0, 5.2, -14.2]),
      Object.freeze([0.0, 5.0, -12.6]),
    ]),
    thicknessM: 0.014,
    windResponse: 0.85,
  }),
  Object.freeze({
    id: 'ironclad_wheelhouse_awning',
    kind: 'awning',
    material: 'silk',
    color: 0x6e5434,
    anchors: Object.freeze([
      Object.freeze([-2.2, 6.4, 6.8]),
      Object.freeze([2.2, 6.4, 6.8]),
      Object.freeze([-2.2, 6.2, 9.6]),
      Object.freeze([2.2, 6.2, 9.6]),
    ]),
    thicknessM: 0.018,
    windResponse: 0.56,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'rig_stack_stay_port_fore',
    material: 'iron',
    radiusM: 0.024,
    points: Object.freeze([
      Object.freeze([-2.8, 3.8, -5.0]),
      Object.freeze([-0.8, 7.4, -1.5]),
    ]),
  }),
  Object.freeze({
    id: 'rig_stack_stay_stbd_fore',
    material: 'iron',
    radiusM: 0.024,
    points: Object.freeze([
      Object.freeze([2.8, 3.8, -5.0]),
      Object.freeze([0.8, 7.4, -1.5]),
    ]),
  }),
  Object.freeze({
    id: 'rig_stack_stay_port_aft',
    material: 'iron',
    radiusM: 0.024,
    points: Object.freeze([
      Object.freeze([-2.8, 3.8, 2.5]),
      Object.freeze([-0.8, 7.4, -1.5]),
    ]),
  }),
  Object.freeze({
    id: 'rig_stack_stay_stbd_aft',
    material: 'iron',
    radiusM: 0.024,
    points: Object.freeze([
      Object.freeze([2.8, 3.8, 2.5]),
      Object.freeze([0.8, 7.4, -1.5]),
    ]),
  }),
  Object.freeze({
    id: 'rig_ensign_halyard',
    material: 'silk',
    radiusM: 0.016,
    points: Object.freeze([
      Object.freeze([0.0, 3.8, 13.8]),
      Object.freeze([0.0, 7.6, 13.8]),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_ironclad_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 8.6 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 9.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 8.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_ironclad_coal_bunker',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 11.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 12.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 10.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_ironclad_casemate_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 5.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 6.1 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 4.9 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_ironclad_fore_winch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 3.6, z: -8.6 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.7, y: 3.6, z: -8.6 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 3.6, z: -8.6 }), yaw: -Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_ironclad_helm', kind: 'helm', socket: 'sock_ironclad_helm', at: Object.freeze([0.0, 4.6, 9.6]) }),
    Object.freeze({
      id: 'port_ironclad_coal_bunker',
      kind: 'storage',
      socket: 'sock_ironclad_coal_bunker',
      at: Object.freeze([0.0, 4.2, 12.6]),
      accepts: Object.freeze(['coal', 'fuel', 'ore']),
      slots: 12,
    }),
    Object.freeze({ id: 'port_ironclad_casemate_door', kind: 'door', socket: 'sock_ironclad_casemate_door', at: Object.freeze([0.0, 4.5, 6.4]) }),
    Object.freeze({ id: 'port_ironclad_fore_winch', kind: 'control', socket: 'sock_ironclad_fore_winch', at: Object.freeze([0.0, 4.3, -8.6]) }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8.0, 8.0, 30.0]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'armor_bulkhead', kind: 'wall', at: Object.freeze([0, 0.75, 0]), yaw: 0, sizeM: Object.freeze([0.25, 2.5, 8.0]), options: Object.freeze(['riveted_iron']) }),
    Object.freeze({ id: 'iron_companionway_ladder', kind: 'stair', at: Object.freeze([0, 0.75, 6.2]), yaw: 0, sizeM: Object.freeze([1.4, 2.85, 3.2]), options: Object.freeze(['iron_ladder']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'lower_engine_hold', floorId: 0, kind: 'hall', x: 0, z: -1.0, hx: 3.0, hz: 7.5, floorY: 0.75, ceiling: 2.6 }),
        Object.freeze({ roomId: 'wheelhouse_citadel', floorId: 1, kind: 'hall', x: 0, z: 9.2, hx: 2.6, hz: 3.2, floorY: 3.6, ceiling: 2.5 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({ id: 'iron_companionway_ladder', kind: 'stair', from: 'lower_engine_hold', to: 'wheelhouse_citadel' }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'hold_center', kind: 'room', at: Object.freeze([0, 0.75, -1.0]) }),
        Object.freeze({ id: 'helm_station', kind: 'room', at: Object.freeze([0, 3.6, 9.2]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'armor_bulkhead', roomId: 'lower_engine_hold' }),
      ]),
    }),
    Object.freeze({ id: 'riveted_iron', kind: 'wall', material: 'timber' }),
    Object.freeze({
      id: 'iron_ladder',
      kind: 'stair',
      widthM: 1.0,
      points: Object.freeze([
        Object.freeze([0, 0, -1.0]),
        Object.freeze([0, 2.85, 1.0]),
      ]),
    }),
  ]),
});

function hullHalfWidthM(globalZ) {
  // globalZ in [-15, +15]; dwarven faceted ram bow (-15) & squared armored stern (+15)
  if (globalZ < -5.5) {
    const t = Math.max(0, Math.min(1, (globalZ + 15.0) / 9.5));
    return 0.45 + 3.55 * Math.pow(t, 0.85);
  }
  if (globalZ > 9.5) {
    const t = Math.max(0, Math.min(1, (15.0 - globalZ) / 5.5));
    return 2.4 + 1.6 * Math.pow(t, 0.72);
  }
  return 4.0; // 8.0m beam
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

function coarsePaint(kind, hex, sx = 4, sy = 4, sz = 4) {
  const fn = paint(kind, hex);
  return (x, y, z) =>
    fn(
      Math.floor(x / sx) * sx,
      Math.floor(y / sy) * sy,
      Math.floor(z / sz) * sz
    );
}

function buildIroncladSegment(segName, zCenterM, options = {}) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, {
    voxelSizeMeters: VS,
    materialKeys: CANONICAL_MATERIALS,
  });
  const ironDark = coarsePaint('metal', 0x262c33, 4, 4, 4);
  const ironMid = coarsePaint('metal', 0x3f4752, 4, 4, 4);
  const copper = coarsePaint('metal', 0xb86238, 4, 2, 4);
  const brass = coarsePaint('metal', 0xd6ad4b, 4, 2, 4);
  const deckOak = coarsePaint('timber', 0x61442c, 2, 2, 6);
  const coalDark = coarsePaint('ashlar', 0x1e2124, 2, 2, 2);

  const cx = Math.floor(SEG_X / 2);
  const halfSegM = (SEG_Z * VS) * 0.5;

  for (let z = 0; z < SEG_Z; z++) {
    const globalZ = zCenterM - halfSegM + z * VS;
    const hwM = hullHalfWidthM(globalZ);
    const halfV = Math.max(3, Math.min(cx - 2, Math.floor(hwM / VS)));

    // Heavy flat-keel bottom (y = 0..4)
    g.box(cx - halfV, 0, z, cx + halfV, 4, z, ironDark, 'forged_metal');

    // Riveted dark-iron outer hull walls & copper armor strakes (dry hollow interior y = 5..55; closed ends!)
    const isClosedEnd = (segName === 'bow' && z <= 4) || (segName === 'stern' && z >= SEG_Z - 4);
    for (let y = 5; y <= 55; y++) {
      const isCopperStrake = (y >= 20 && y <= 23) || (y >= 44 && y <= 47);
      const col = isCopperStrake ? copper : y < 20 ? ironDark : ironMid;
      const mat = isCopperStrake ? 'brass' : 'forged_metal';
      if (isClosedEnd) {
        g.box(cx - halfV, y, z, cx + halfV, y, z, col, mat);
      } else {
        g.box(cx - halfV, y, z, cx - halfV + 2, y, z, col, mat);
        g.box(cx + halfV - 2, y, z, cx + halfV, y, z, col, mat);
      }
    }

    // Armored main work deck (y = 56..58) with brass-riveted bulwark coping (y = 59..64)
    const isForeOak = globalZ < -4.0;
    g.box(cx - halfV, 56, z, cx + halfV, 58, z, isForeOak ? deckOak : ironMid, isForeOak ? 'timber' : 'forged_metal');
    const isRivet = z % 12 === 0;
    g.box(cx - halfV, 59, z, cx - halfV + 2, 64, z, isRivet ? brass : ironDark, isRivet ? 'brass' : 'forged_metal');
    g.box(cx + halfV - 2, 59, z, cx + halfV, 64, z, isRivet ? brass : ironDark, isRivet ? 'brass' : 'forged_metal');
  }

  if (segName === 'bow') {
    // Copper-spined armored ram prow (hollowed core) & foredeck winch pedestal (hollowed core)
    g.box(cx - 6, 6, 0, cx + 6, 36, 18, copper, 'brass');
    g.clearBox(cx - 4, 8, 2, cx + 4, 34, 16);
    g.box(cx - 3, 18, 0, cx + 3, 46, 10, brass, 'brass');
    g.box(cx - 10, 59, 68, cx + 10, 72, 86, ironDark, 'forged_metal');
    g.clearBox(cx - 8, 61, 70, cx + 8, 70, 84);
    g.box(cx - 12, 64, 74, cx + 12, 68, 80, brass, 'brass');
    // Bow jack mast
    g.box(cx - 1, 59, 12, cx + 1, 86, 14, ironMid, 'iron');
  } else if (segName === 'mid') {
    // Stepped armored side paddlewheel housings (port & starboard, hollowed interiors)
    for (const side of [-1, 1]) {
      const px = side < 0 ? 4 : SEG_X - 22;
      g.box(px, 24, 52, px + 18, 66, 108, ironMid, 'forged_metal');
      g.clearBox(px + 2, 26, 54, px + 16, 64, 106);
      g.box(px + 2, 67, 60, px + 16, 78, 100, ironDark, 'iron');
      g.clearBox(px + 4, 67, 62, px + 14, 76, 98);
      g.box(px + 4, 79, 68, px + 14, 86, 92, copper, 'brass');
      g.clearBox(px + 6, 79, 70, px + 12, 84, 90);
      g.box(px, 65, 52, px + 18, 66, 108, brass, 'brass');
      // Wave-18C: proud exterior riveted bronze/brass paddlewheel clearly protruding outside housing
      const wX0 = side < 0 ? 0 : SEG_X - 7;
      const wX1 = side < 0 ? 6 : SEG_X - 1;
      const wOuterX = side < 0 ? 0 : SEG_X - 1;
      const wAxleX0 = side < 0 ? 1 : SEG_X - 10;
      const wAxleX1 = side < 0 ? 9 : SEG_X - 2;
      const wCY = 34;
      const wCZ = 80;
      // Open outer housing lower arch so the wheel silhouette reads cleanly from side & 3/4 views
      g.clearBox(side < 0 ? 3 : SEG_X - 8, 24, 62, side < 0 ? 6 : SEG_X - 4, 54, 98);
      // Heavy bronze hub & axle protruding beyond the armored sponson
      g.box(wAxleX0, wCY - 4, wCZ - 4, wAxleX1, wCY + 4, wCZ + 4, brass, 'brass');
      g.box(wOuterX, wCY - 2, wCZ - 2, wOuterX, wCY + 2, wCZ + 2, copper, 'brass');
      // Twin concentric outer rim rings + 8 radial brass spokes + broad riveted paddle blades
      const rimR = 17;
      for (let i = 0; i < 48; i++) {
        const ang = (i / 48) * Math.PI * 2;
        const ry = Math.round(wCY + Math.sin(ang) * rimR);
        const rz = Math.round(wCZ + Math.cos(ang) * rimR);
        if (ry >= 4 && ry < SEG_Y - 2 && rz >= 50 && rz < 110) {
          g.box(wX0 + 1, ry - 1, rz - 1, wX1 - 1, ry + 1, rz + 1, copper, 'brass');
        }
      }
      for (let s = 0; s < 8; s++) {
        const ang = (s / 8) * Math.PI * 2;
        const sinA = Math.sin(ang);
        const cosA = Math.cos(ang);
        for (let r = 4; r <= 18; r++) {
          const sy = Math.round(wCY + sinA * r);
          const sz = Math.round(wCZ + cosA * r);
          if (sy >= 4 && sy < SEG_Y - 2 && sz >= 48 && sz < 112) {
            g.box(wX0 + 1, sy, sz, wX1 - 1, sy, sz, brass, 'brass');
          }
        }
        // Broad proud paddle blade seated across the full exterior wheel width
        const by = Math.round(wCY + sinA * 19);
        const bz = Math.round(wCZ + cosA * 19);
        if (by >= 4 && by < SEG_Y - 2 && bz >= 46 && bz < 114) {
          g.box(wX0, by - 2, bz - 2, wX1, by + 2, bz + 2, copper, 'brass');
          g.box(wOuterX, by - 1, bz - 1, wOuterX, by + 1, bz + 1, brass, 'brass');
        }
      }
    }
    // Copper-banded boiler drum (hollowed core) & tall hollow ringed iron funnel smokestack (y = 59..124)
    g.box(cx - 14, 59, 36, cx + 14, 78, 72, ironDark, 'iron');
    g.clearBox(cx - 12, 61, 38, cx + 12, 76, 70);
    g.box(cx - 15, 62, 42, cx + 15, 65, 45, copper, 'brass');
    g.box(cx - 15, 62, 62, cx + 15, 65, 65, copper, 'brass');
    // Hollow chimney flue: clearBox inside funnel
    g.box(cx - 9, 78, 45, cx + 9, 124, 63, ironDark, 'forged_metal');
    g.clearBox(cx - 5, 78, 49, cx + 5, 125, 59);
    g.box(cx - 10, 120, 44, cx + 10, 124, 64, copper, 'brass');
  } else {
    // Armored wheelhouse citadel with >= 2.5m clear interior headroom (y = 59..100 -> 2.56m)
    const wh = 28;
    g.box(cx - wh, 59, 16, cx + wh, 100, 68, ironMid, 'forged_metal');
    g.clearBox(cx - wh + 3, 59, 19, cx + wh - 3, 98, 65);
    g.box(cx - wh - 2, 101, 14, cx + wh + 2, 104, 70, brass, 'brass');
    // Stern open coal bunker heaped with dark anthracite (hollowed under coal cap)
    g.box(cx - 24, 59, 86, cx + 24, 72, 134, ironDark, 'iron');
    g.clearBox(cx - 21, 61, 89, cx + 21, 73, 131);
    g.box(cx - 19, 61, 91, cx + 19, 69, 129, coalDark, 'stone');
    g.clearBox(cx - 17, 61, 93, cx + 17, 67, 127);
    // Ensign mast & stern rudder post
    g.box(cx - 1, 59, 140, cx + 1, 122, 142, ironMid, 'iron');
    g.box(cx - 2, 8, 150, cx + 2, 48, 157, copper, 'brass');
  }

  options?.inspectGrid?.(g, segName);
  return buildCraftAssetHandle(`${ITEM_ID}_${segName}`, g, {
    materialKey: 'forged_metal',
    groundOffsetY: 0,
    lodLevel: options.lodLevel ?? 0,
  });
}

export function buildHm02CopperanvilPaddlewheelIronclad(idOrCtx = {}, maybeCtx = {}) {
  const options =
    idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)
      ? idOrCtx
      : maybeCtx && typeof maybeCtx === 'object'
        ? maybeCtx
        : {};
  const bowHandle = buildIroncladSegment('bow', -10.0, options);
  const midHandle = buildIroncladSegment('mid', 0.0, options);
  const sternHandle = buildIroncladSegment('stern', 10.0, options);

  const halfWidthM = (SEG_X * VS) * 0.5;
  const halfLenM = 15.0; // 30.0m total
  const maxHeightM = SEG_Y * VS; // 8.0m

  const placedSegments = [
    { name: 'bow', position: [0, 0, -10.0], handle: bowHandle },
    { name: 'mid', position: [0, 0, 0.0], handle: midHandle },
    { name: 'stern', position: [0, 0, 10.0], handle: sternHandle },
  ];

  const children = [];
  let vertexCount = 0;
  let triangleCount = 0;
  let quadCount = 0;
  let drawCalls = 0;
  let solidVoxels = 0;
  let distinctColorCount = 0;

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
    distinctColorCount = Math.max(distinctColorCount, st.distinctColorCount || 0);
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
    distinctColorCount,
    voxelSizeMeters: VS,
  };

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: ITEM_ID,
    assetId: ITEM_ID,
    bounds,
    children,
    stats,
    userData: { entryId: ITEM_ID, tier: 'V-MED', dryHull: true },
    disposed: false,
    dispose() {
      this.disposed = true;
      for (const seg of placedSegments) seg.handle.dispose?.();
    },
  };

  return {
    assetId: ITEM_ID,
    entryId: ITEM_ID,
    spec,
    object3D,
    bounds,
    stats,
    facadePlan,
    interiorMeta,
    windPropulsion,
    kineticParts,
    fluidContainers,
    clothParts,
    riggingLines,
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

export const build = (a, b) => __attachW13Opt2Opt3(buildHm02CopperanvilPaddlewheelIronclad(a, b), 'c2_sea_vessel_copperanvil_paddlewheel_ironclad', 'ship_standard');
export const buildVisual = build;

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  facadePlan,
  interiorMeta,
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
