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

const VS = 0.04;
const BP_VS = 0.0625;
const BP_SCALE = BP_VS / VS; // 1.5625
const BP_X = 160; // blueprint width (10.00m)
const BP_Y = 128; // blueprint height (8.00m)
const BP_Z = 160; // blueprint segment length (10.00m x 3 = 30.00m)
const SEG_X = Math.round(BP_X * BP_SCALE); // 250 -> 10.00m total width at VS=0.04m
const SEG_Y = Math.round(BP_Y * BP_SCALE); // 200 -> 8.00m height at VS=0.04m
const SEG_Z = Math.round(BP_Z * BP_SCALE); // 250 -> 10.00m x 3 = 30.00m length at VS=0.04m

export const facadePlan = Object.freeze({
  a: 20,
  b: 140,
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
  Object.freeze({ id: 'port_paddlewheel', node: 'port_paddlewheel', kind: 'paddlewheel', axis: 'x', pivot: Object.freeze([-4.1, 2.2, 0.0]) }),
  Object.freeze({ id: 'starboard_paddlewheel', node: 'starboard_paddlewheel', kind: 'paddlewheel', axis: 'x', pivot: Object.freeze([4.1, 2.2, 0.0]) }),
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
  // Core hull beam = 7.4m so side paddlewheels + wheelhouses protrude boldly beyond the hull flanks.
  if (globalZ < -5.5) {
    const t = Math.max(0, Math.min(1, (globalZ + 15.0) / 9.5));
    return 0.45 + 3.25 * Math.pow(t, 0.85);
  }
  if (globalZ > 9.5) {
    const t = Math.max(0, Math.min(1, (15.0 - globalZ) / 5.5));
    return 2.25 + 1.45 * Math.pow(t, 0.72);
  }
  return 3.7;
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

function coarsePaint(kind, hex, sx = 8, sy = 8, sz = 8) {
  const fn = paint(kind, hex);
  return (x, y, z) =>
    fn(
      Math.floor(x / sx) * sx,
      Math.floor(y / sy) * sy,
      Math.floor(z / sz) * sz
    );
}

function scaledGridView(raw, s) {
  const maxX = raw.dimX - 1;
  const maxY = raw.dimY - 1;
  const maxZ = raw.dimZ - 1;
  const span = (v0, v1, maxV) => {
    const lo = Math.min(v0, v1);
    const hi = Math.max(v0, v1);
    const a = Math.max(0, Math.min(maxV, Math.round(lo * s)));
    const b = Math.max(a, Math.min(maxV, Math.round((hi + 1) * s) - 1));
    return [a, b];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      const [ax0, ax1] = span(x0, x1, maxX);
      const [ay0, ay1] = span(y0, y1, maxY);
      const [az0, az1] = span(z0, z1, maxZ);
      raw.box(ax0, ay0, az0, ax1, ay1, az1, col, mat);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [ax0, ax1] = span(x0, x1, maxX);
      const [ay0, ay1] = span(y0, y1, maxY);
      const [az0, az1] = span(z0, z1, maxZ);
      raw.clearBox(ax0, ay0, az0, ax1, ay1, az1);
    },
  };
}

function buildIroncladSegment(segName, zCenterM, options = {}) {
  const rawGrid = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, {
    voxelSizeMeters: VS,
    materialKeys: CANONICAL_MATERIALS,
  });
  const g = scaledGridView(rawGrid, BP_SCALE);
  // Broad riveted ironclad plate coursing keeps greedy-mesh vertex count <= 180K while preserving rich tone variation
  const ironDark = coarsePaint('metal', 0x242a31, 24, 18, 24);
  const ironMid = coarsePaint('metal', 0x3b444f, 24, 18, 24);
  const ironTrim = coarsePaint('metal', 0x525c69, 18, 12, 18);
  const copper = coarsePaint('metal', 0xb35d34, 24, 12, 24);
  const brass = coarsePaint('metal', 0xcfa044, 18, 12, 18);
  const deckOak = coarsePaint('timber', 0x5c4028, 12, 6, 24);
  const coalDark = coarsePaint('ashlar', 0x1c1f23, 12, 12, 12);

  const cx = Math.floor(BP_X / 2); // 80
  const halfSegM = (BP_Z * BP_VS) * 0.5;
  const hullHW = Math.floor(3.7 / BP_VS); // 59 -> hull sides at x = 21 and x = 139

  for (let z = 0; z < BP_Z; z++) {
    const globalZ = zCenterM - halfSegM + z * BP_VS;
    const hwM = hullHalfWidthM(globalZ);
    const halfV = Math.max(3, Math.min(hullHW, Math.floor(hwM / BP_VS)));

    // Heavy flat-keel bottom (y = 0..4)
    g.box(cx - halfV, 0, z, cx + halfV, 4, z, ironDark, 'forged_metal');

    // Riveted dark-iron outer hull walls & copper armor strakes (dry hollow interior y = 5..55; closed ends!)
    const isClosedEnd = (segName === 'bow' && z <= 4) || (segName === 'stern' && z >= BP_Z - 4);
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
    const isRivetPost = z % 24 === 0;
    g.box(cx - halfV, 59, z, cx - halfV + 2, 64, z, isRivetPost ? ironTrim : ironDark, 'forged_metal');
    g.box(cx + halfV - 2, 59, z, cx + halfV, 64, z, isRivetPost ? ironTrim : ironDark, 'forged_metal');
    if (isRivetPost) {
      g.box(cx - halfV, 63, z, cx - halfV + 2, 64, z, brass, 'brass');
      g.box(cx + halfV - 2, 63, z, cx + halfV, 64, z, brass, 'brass');
    }
  }

  // Helper: sturdy riveted deck bollard pair
  const addBollards = (bx, bz) => {
    for (const s of [-1, 1]) {
      g.box(bx + s * 3 - 2, 59, bz - 2, bx + s * 3 + 2, 66, bz + 2, ironDark, 'iron');
      g.box(bx + s * 3 - 3, 66, bz - 3, bx + s * 3 + 3, 67, bz + 3, brass, 'brass');
    }
  };

  if (segName === 'bow') {
    // Copper-spined armored ram prow (hollowed core)
    g.box(cx - 6, 6, 0, cx + 6, 36, 18, copper, 'brass');
    g.clearBox(cx - 4, 8, 2, cx + 4, 34, 16);
    g.box(cx - 3, 18, 0, cx + 3, 46, 10, brass, 'brass');
    // Armored foredeck anchor winch & capstan
    g.box(cx - 10, 59, 68, cx + 10, 72, 86, ironDark, 'forged_metal');
    g.clearBox(cx - 8, 61, 70, cx + 8, 70, 84);
    g.box(cx - 12, 64, 74, cx + 12, 68, 80, brass, 'brass');
    // Foredeck armored bollards & riveted hatch
    addBollards(cx - 24, 96);
    addBollards(cx + 24, 96);
    g.box(cx - 10, 59, 112, cx + 10, 62, 134, ironDark, 'forged_metal');
    g.box(cx - 8, 63, 114, cx + 8, 63, 132, copper, 'brass');
    // Bow jack mast with copper collar & yardarm
    g.box(cx - 1, 59, 14, cx + 1, 90, 16, ironMid, 'iron');
    g.box(cx - 2, 86, 13, cx + 2, 89, 17, brass, 'brass');
  } else if (segName === 'mid') {
    // =====================================================================
    // GENUINELY PROTRUDING SIDE PADDLEWHEELS + ARCHED COPPER/IRON WHEELHOUSES
    // Hull walls sit at x = cx - 59 (21) and x = cx + 59 (139).
    // Wheelhouse sponsons & exposed rotating paddlewheels extend boldly to x = 2..22 and x = 138..158!
    // =====================================================================
    const wCY = 36;
    const wCZ = 80;
    for (const side of [-1, 1]) {
      const hullEdge = side < 0 ? cx - hullHW : cx + hullHW; // 21 or 139
      const outerX0 = side < 0 ? 2 : BP_X - 21; // 2 or 139
      const outerX1 = side < 0 ? 21 : BP_X - 3; // 21 or 157
      const wheelX0 = side < 0 ? 5 : BP_X - 18;
      const wheelX1 = side < 0 ? 17 : BP_X - 6;
      const outerFace = side < 0 ? 3 : BP_X - 4;
      const capX0 = side < 0 ? 1 : BP_X - 5;
      const capX1 = side < 0 ? 4 : BP_X - 2;

      // Arched upper paddlewheel guard / wheelhouse hood (half-cylinder covering upper wheel y = 36..68)
      for (let dz = -29; dz <= 29; dz++) {
        for (let dy = 0; dy <= 29; dy++) {
          const r = Math.hypot(dz, dy);
          if (r > 28 || r < 23) continue;
          const pz = wCZ + dz;
          const py = wCY + dy;
          const isTrim = r >= 27;
          const col = isTrim ? copper : ironDark;
          const mat = isTrim ? 'brass' : 'forged_metal';
          g.box(outerX0, py, pz, outerX1, py, pz, col, mat);
        }
      }
      // Solid sponson deck aprons fore & aft linking wheelhouse seamlessly into the hull side
      g.box(outerX0, 34, 48, hullEdge, 39, 55, ironMid, 'forged_metal');
      g.box(outerX0, 34, 105, hullEdge, 39, 112, ironMid, 'forged_metal');
      g.box(outerX0, 40, 48, hullEdge, 41, 55, brass, 'brass');
      g.box(outerX0, 40, 105, hullEdge, 41, 112, brass, 'brass');
      // Heavy iron bearing bridge spanning horizontally across the axle mouth (anchors hub solidly)
      g.box(outerX0, wCY - 3, 52, outerX1, wCY + 3, 108, ironDark, 'forged_metal');
      g.clearBox(wheelX0 - (side < 0 ? 1 : 0), wCY - 2, 56, wheelX1 + (side > 0 ? 1 : 0), wCY + 2, 104);

      // Horizontal brass/copper upper sponsons handrail walk on top of the wheelhouse
      g.box(outerX0 + 2, 65, 68, outerX1 - 2, 67, 92, copper, 'brass');
      g.box(outerX0 + 3, 68, 70, outerX1 - 3, 72, 90, ironMid, 'iron');
      g.box(outerX0 + 2, 73, 69, outerX1 - 2, 74, 91, brass, 'brass');

      // Heavy bronze hub & protruding outer axle bearing cap
      g.box(outerX0, wCY - 5, wCZ - 5, hullEdge + (side < 0 ? 2 : -2), wCY + 5, wCZ + 5, ironMid, 'iron');
      g.box(capX0, wCY - 3, wCZ - 3, capX1, wCY + 3, wCZ + 3, brass, 'brass');

      // Twin outer copper rim rings (radius 20) — fully exposed in side, front, and 3/4 views!
      const rimR = 20;
      for (let i = 0; i < 40; i++) {
        const ang = (i / 40) * Math.PI * 2;
        const ry = Math.round(wCY + Math.sin(ang) * rimR);
        const rz = Math.round(wCZ + Math.cos(ang) * rimR);
        if (ry >= 10 && ry < BP_Y - 2 && rz >= 50 && rz < 110) {
          g.box(wheelX0, ry - 1, rz - 1, wheelX0 + 2, ry + 1, rz + 1, copper, 'brass');
          g.box(wheelX1 - 2, ry - 1, rz - 1, wheelX1, ry + 1, rz + 1, copper, 'brass');
        }
      }

      // 8 thick radial brass spokes + wide oak/copper paddle blades protruding past rim
      for (let s = 0; s < 8; s++) {
        const ang = (s / 8) * Math.PI * 2;
        const sinA = Math.sin(ang);
        const cosA = Math.cos(ang);
        for (let r = 5; r <= 21; r += 2) {
          const sy = Math.round(wCY + sinA * r);
          const sz = Math.round(wCZ + cosA * r);
          if (sy >= 8 && sy < BP_Y - 2 && sz >= 48 && sz < 112) {
            g.box(outerFace - 1, sy - 1, sz - 1, outerFace + 1, sy + 1, sz + 1, brass, 'brass');
            g.box(wheelX0 + 1, sy, sz, wheelX1 - 1, sy, sz, brass, 'brass');
          }
        }
        const by = Math.round(wCY + sinA * 21);
        const bz = Math.round(wCZ + cosA * 21);
        if (by >= 8 && by < BP_Y - 2 && bz >= 46 && bz < 114) {
          g.box(wheelX0, by - 2, bz - 2, wheelX1, by + 2, bz + 2, deckOak, 'timber');
          g.box(outerFace, by - 2, bz - 2, outerFace, by + 2, bz + 2, copper, 'brass');
        }
      }
    }

    // =====================================================================
    // SLOPED ARMORED BOILER CASEMATE WITH RECESSED GUNPORTS & RIVETED SEAMS
    // =====================================================================
    for (let y = 59; y <= 82; y++) {
      const slope = Math.floor((y - 59) * 0.25); // inward bevel as it rises
      const x0 = cx - 22 + slope;
      const x1 = cx + 22 - slope;
      const z0 = 30 + Math.floor(slope * 0.8);
      const z1 = 78 - Math.floor(slope * 0.8);
      const isTrim = y === 59 || y === 82;
      g.box(x0, y, z0, x1, y, z1, isTrim ? copper : ironDark, isTrim ? 'brass' : 'forged_metal');
      if (!isTrim && y < 80) {
        g.clearBox(x0 + 3, y, z0 + 3, x1 - 3, y, z1 - 3);
      }
    }
    // Copper boiler straps & riveted brass-framed broadside gunports
    for (const pz of [40, 54, 68]) {
      g.box(cx - 21, 66, pz - 4, cx - 18, 74, pz + 4, brass, 'brass');
      g.box(cx - 21, 68, pz - 2, cx - 18, 72, pz + 2, coalDark, 'iron');
      g.box(cx + 18, 66, pz - 4, cx + 21, 74, pz + 4, brass, 'brass');
      g.box(cx + 18, 68, pz - 2, cx + 21, 72, pz + 2, coalDark, 'iron');
    }
    // Tall hollow ringed iron funnel smokestack (y = 82..124) with copper crown band
    g.box(cx - 9, 82, 45, cx + 9, 124, 63, ironDark, 'forged_metal');
    g.clearBox(cx - 5, 82, 49, cx + 5, 125, 59);
    g.box(cx - 10, 118, 44, cx + 10, 123, 64, copper, 'brass');
    g.box(cx - 10, 96, 44, cx + 10, 99, 64, brass, 'brass');
    // Smokestack diagonal guy-wire struts anchored solidly to the boiler casemate deck
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        for (let k = 0; k <= 18; k += 1) {
          const ft = k / 18;
          const gx = Math.round(cx + sx * (9 + ft * 24));
          const gy = Math.round(115 - ft * 56);
          const gz = Math.round(54 + sz * (9 + ft * 28));
          g.box(gx, gy, gz, gx, gy + 1, gz, ironMid, 'iron');
        }
      }
    }
    // Mid-deck copper-capped steam vents & hatch
    for (const vx of [-28, 28]) {
      g.box(cx + vx - 3, 59, 18, cx + vx + 3, 72, 24, ironMid, 'iron');
      g.box(cx + vx - 4, 73, 17, cx + vx + 4, 75, 25, copper, 'brass');
    }
    g.box(cx - 14, 59, 102, cx + 14, 64, 134, ironDark, 'forged_metal');
    g.box(cx - 12, 65, 104, cx + 12, 65, 132, copper, 'brass');
  } else {
    // =====================================================================
    // SLOPED ARMORED WHEELHOUSE CITADEL (beveled tumblehome casemate + iron cupola)
    // =====================================================================
    for (let y = 59; y <= 98; y++) {
      const slope = Math.floor((y - 59) * 0.22); // crisp sloped ironclad casemate walls
      const whX = 32 - slope;
      const z0 = 14 + Math.floor(slope * 0.6);
      const z1 = 72 - Math.floor(slope * 0.6);
      const isBand = y === 59 || y === 76 || y === 98;
      g.box(cx - whX, y, z0, cx + whX, y, z1, isBand ? ironTrim : ironMid, 'forged_metal');
      if (y < 97) {
        g.clearBox(cx - whX + 3, y, z0 + 3, cx + whX - 3, y, z1 - 3);
      }
    }
    // Beveled stepped armored iron pilot cupola roof (replaces flat yellow slab!)
    g.box(cx - 26, 99, 20, cx + 26, 101, 66, ironDark, 'forged_metal');
    g.box(cx - 27, 99, 19, cx + 27, 100, 67, copper, 'brass');
    g.clearBox(cx - 25, 100, 21, cx + 25, 100, 65);
    g.box(cx - 18, 102, 26, cx + 18, 106, 60, ironMid, 'forged_metal');
    g.box(cx - 19, 107, 25, cx + 19, 108, 61, brass, 'brass');

    // Armored wheelhouse viewport slits & side riveted gunports with brass frames
    for (const sx of [-1, 1]) {
      for (const wz of [26, 43, 60]) {
        const xWall = sx < 0 ? cx - 28 : cx + 28;
        g.box(xWall - 1, 78, wz - 4, xWall + 1, 86, wz + 4, brass, 'brass');
        g.box(xWall - 1, 80, wz - 3, xWall + 1, 84, wz + 3, coalDark, 'iron');
      }
    }
    for (const fx of [-14, 0, 14]) {
      g.box(cx + fx - 4, 82, 16, cx + fx + 4, 89, 20, brass, 'brass');
      g.box(cx + fx - 3, 84, 16, cx + fx + 3, 87, 20, coalDark, 'iron');
    }

    // Stern open coal bunker heaped with dark anthracite (hollowed under coal cap)
    g.box(cx - 24, 59, 86, cx + 24, 72, 134, ironDark, 'iron');
    g.clearBox(cx - 21, 61, 89, cx + 21, 73, 131);
    g.box(cx - 19, 61, 91, cx + 19, 69, 129, coalDark, 'stone');
    g.clearBox(cx - 17, 61, 93, cx + 17, 67, 127);

    // Stern deck bollards
    addBollards(cx - 24, 140);
    addBollards(cx + 24, 140);
    // Ensign mast & stern copper rudder
    g.box(cx - 1, 59, 140, cx + 1, 122, 142, ironMid, 'iron');
    g.box(cx - 2, 118, 139, cx + 2, 121, 143, brass, 'brass');
    g.box(cx - 2, 8, 150, cx + 2, 48, 157, copper, 'brass');
  }

  options?.inspectGrid?.(rawGrid, segName);
  return buildCraftAssetHandle(`${ITEM_ID}_${segName}`, rawGrid, {
    materialKey: 'forged_metal',
    groundOffsetY: 0,
    lodLevel: options.lodLevel ?? 0,
  });
}

function mergeBuffersByMaterial(placedSegments) {
  const buckets = new Map();
  for (const seg of placedSegments) {
    const [ox, oy, oz] = seg.position;
    const bufs = seg.handle?.object3D?.buffers || [];
    for (const buf of bufs) {
      if (!buf || !buf.positions || !buf.indices) continue;
      const key = buf.materialKey || 'forged_metal';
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

  const mergedBuffers = mergeBuffersByMaterial(placedSegments);
  let vertexCount = 0;
  let triangleCount = 0;
  let quadCount = 0;
  let solidVoxels = 0;
  let distinctColorCount = 0;

  for (const buf of mergedBuffers) {
    vertexCount += buf.vertexCount || 0;
    triangleCount += buf.triangleCount || 0;
    quadCount += buf.quadCount || 0;
  }
  for (const seg of placedSegments) {
    const st = seg.handle.stats || {};
    solidVoxels += st.solidVoxels || 0;
    distinctColorCount = Math.max(distinctColorCount, st.distinctColorCount || 0);
  }
  const drawCalls = mergedBuffers.length;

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
    buffers: mergedBuffers,
    children: [],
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
