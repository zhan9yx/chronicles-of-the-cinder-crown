/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/at2_07_veh_royal_ceremonial_skybarge.js
 * AT2-07 Seat 7 Standalone Atomic Vehicle Host Module:
 * `c11_veh_royal_ceremonial_skybarge` - 王室仪仗飞空驳船 (Royal Ceremonial Cloud Skybarge).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: gilded whitewood streamlined hull resting on symmetrical
 *     ceremonial mooring keel skids flush on Y = 0, carved balustrade viewing deck
 *     (surfaceTopY = 0.75m), empty midship velvet royal throne, flanking empty relic and
 *     decree pedestals, forward brass helm wheel and astrolabe compass console, symmetrical
 *     side brass aether-levitation wing-fins, stern royal canopy with legal `clothParts`
 *     curtains (`pin: 'top'`), and locked under-hull ceremonial storage locker hatch.
 *  2. Zero baked pickupable goods (no baked scepters, royal decree scrolls, gift boxes,
 *     censers, or goblets); all regalia, ceremonial cargo, seating, helm control, and
 *     storage attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 12`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_royal_ceremonial_skybarge';

const VS = 0.03;
const DIM_X = 96;
const DIM_Y = 82;
const DIM_Z = 156;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.75; // Carved viewing deck top at y = 25 * 0.03m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'brass_helm_wheel_spin',
    kind: 'ceremonial_brass_helm_wheel',
    pivotMeters: [0, 1.26, -1.08],
    axis: 'z',
    rangeDeg: [-180, 180],
  }),
  Object.freeze({
    id: 'port_levitation_fin_pitch',
    kind: 'aether_levitation_wing_fin',
    pivotMeters: [-0.96, 0.69, 0.12],
    axis: 'x',
    rangeDeg: [-25, 25],
  }),
  Object.freeze({
    id: 'starboard_levitation_fin_pitch',
    kind: 'aether_levitation_wing_fin',
    pivotMeters: [0.96, 0.69, 0.12],
    axis: 'x',
    rangeDeg: [-25, 25],
  }),
  Object.freeze({
    id: 'hull_storage_hatch_hinge',
    kind: 'under_hull_ceremonial_locker_hatch',
    pivotMeters: [0.66, 0.51, 0],
    axis: 'y',
    rangeDeg: [0, 105],
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '王室仪仗飞空驳船',
  nameEn: 'Royal Ceremonial Cloud Skybarge',
  lore: '鎏金白木流线船体稳落于仪仗龙骨停泊滑橇之上，设雕花栏杆观礼甲板、船中空置天鹅绒王室御座、前方黄铜舵轮与星象罗盘操控台、对称黄铜浮空推进翼鳍、船尾华盖皇家垂幔及船底空置仪仗储物舱门。',
  category: 'vessel',
  domain: 'maritime_vehicles',
  functionalSlotType: 'ceremonial_vessel',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 5,
  heightM: 2.37,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'c11',
    'vehicle',
    'airship',
    'royal_skybarge',
    'ceremonial',
    'atomic_host',
    'at2_07',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    capacityKg: 180,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'brass_helm_wheel',
      kind: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      rangeDeg: Object.freeze([-180, 180]),
      pivotLocal: Object.freeze([0, 1.26, -1.08]),
    }),
    Object.freeze({
      node: 'port_levitation_fin',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([-25, 25]),
      pivotLocal: Object.freeze([-0.96, 0.69, 0.12]),
    }),
    Object.freeze({
      node: 'starboard_levitation_fin',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([-25, 25]),
      pivotLocal: Object.freeze([0.96, 0.69, 0.12]),
    }),
    Object.freeze({
      node: 'hull_storage_hatch',
      kind: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 105]),
      pivotLocal: Object.freeze([0.66, 0.51, 0]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_royal_throne',
      kind: 'seat',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: -0.12 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.05, z: 0.42 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: -0.24 }) }),
    }),
    Object.freeze({
      id: 'sock_helm_wheel',
      kind: 'control',
      part: 'brass_helm_wheel',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: -0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.26, z: -1.08 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: -0.58 }) }),
    }),
    Object.freeze({
      id: 'sock_regalia_port',
      kind: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.22, y: SURFACE_TOP_Y, z: -0.32 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.42, y: 1.2, z: -0.06 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: SURFACE_TOP_Y, z: -0.42 }) }),
    }),
    Object.freeze({
      id: 'sock_decree_starboard',
      kind: 'surface',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: SURFACE_TOP_Y, z: -0.32 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 1.2, z: -0.06 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: SURFACE_TOP_Y, z: -0.42 }) }),
    }),
    Object.freeze({
      id: 'sock_deck_front',
      kind: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: -0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: -0.54 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: -0.98 }) }),
    }),
    Object.freeze({
      id: 'sock_hull_locker',
      kind: 'storage',
      part: 'hull_storage_hatch',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.48, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0.51, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.66, y: 0, z: 0 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'royal_throne_seat',
      kind: 'seat',
      socket: 'sock_royal_throne',
      at: Object.freeze([0, 1.05, 0.42]),
    }),
    Object.freeze({
      id: 'helm_wheel_control',
      kind: 'control',
      socket: 'sock_helm_wheel',
      node: 'brass_helm_wheel',
      at: Object.freeze([0, 1.26, -1.08]),
    }),
    Object.freeze({
      id: 'regalia_pedestal_port_display',
      kind: 'display',
      socket: 'sock_regalia_port',
      at: Object.freeze([-0.42, 1.2, -0.06]),
      accepts: Object.freeze([
        'royal_scepter',
        'ceremonial_censer',
        'crown_cushion',
        'relic_orb',
        'gift_box',
      ]),
      clearanceM: Object.freeze([0.36, 0.46, 0.36]),
    }),
    Object.freeze({
      id: 'decree_pedestal_starboard_surface',
      kind: 'surface',
      socket: 'sock_decree_starboard',
      at: Object.freeze([0.42, 1.2, -0.06]),
      accepts: Object.freeze([
        'royal_decree',
        'ceremonial_goblet',
        'gift_box',
        'tea_tray',
        'wax_seal_kit',
      ]),
      clearanceM: Object.freeze([0.36, 0.36, 0.36]),
    }),
    Object.freeze({
      id: 'deck_ceremonial_cargo',
      kind: 'display',
      socket: 'sock_deck_front',
      at: Object.freeze([0, SURFACE_TOP_Y, -0.54]),
      accepts: Object.freeze(['gift_box', 'ceremonial_banner', 'floral_urn', 'luggage_trunk']),
      clearanceM: Object.freeze([0.76, 0.64, 0.56]),
    }),
    Object.freeze({
      id: 'under_hull_locker_storage',
      kind: 'storage',
      socket: 'sock_hull_locker',
      node: 'hull_storage_hatch',
      at: Object.freeze([0.66, 0.51, 0]),
      accepts: Object.freeze([
        'gift_box',
        'royal_decree',
        'ceremonial_goblet',
        'aether_crystal',
        'mooring_rope',
      ]),
      slots: 12,
    }),
  ]),
});

function createPalette() {
  return {
    whitewood: paint('timber', 0xede8dc),
    ivoryTrim: paint('timber', 0xd6cfc0),
    oakDeck: paint('timber', 0xc9b48f),
    royalBlue: paint('ashlar', 0x1e3c78),
    velvetRed: paint('ashlar', 0x9c2135),
    goldBright: paint('metal', 0xebc04c),
    bronzeAged: paint('metal', 0x9c7230),
    steelDark: paint('metal', 0x414a59),
    aetherCyan: paint('ashlar', 0x56d8f2),
  };
}

function hullHalfWidthAt(z, y) {
  // Smooth streamlined ship hull profile along z = 12..144, widening with height y = 8..25
  let zNorm = 0;
  if (z < 46) {
    zNorm = Math.max(0, (z - 12) / 34);
  } else if (z > 118) {
    zNorm = Math.max(0, (144 - z) / 26);
  } else {
    zNorm = 1;
  }
  const longitudinal = Math.pow(zNorm, 0.62);
  const verticalTaper = 0.56 + 0.44 * Math.min(1, Math.max(0, (y - 8) / 16));
  return Math.round(23 * longitudinal * verticalTaper);
}

function buildSkybargeVoxels(g, P) {
  const cx = 48;

  // 1. Twin ceremonial landing keel skids flush on Y = 0 (x = 32, 64; z = 34..122)
  for (const sx of [32, 64]) {
    g.box(sx - 2, 0, 34, sx + 2, 2, 122, P.bronzeAged, MAT_METAL);
    g.box(sx - 1, 3, 38, sx + 1, 4, 118, P.goldBright, MAT_METAL);
    // Upturned curved skid tips at bow & stern
    g.box(sx - 2, 2, 29, sx + 2, 4, 33, P.goldBright, MAT_METAL);
    g.box(sx - 2, 2, 123, sx + 2, 4, 127, P.goldBright, MAT_METAL);
    // 4 heavy bronze keel-to-hull support struts per skid
    for (const sz of [44, 68, 92, 114]) {
      g.box(sx - 2, 4, sz - 2, sx + 2, 11, sz + 2, P.bronzeAged, MAT_METAL);
    }
  }
  // Cross-bracing keel tie beams between landing skids
  for (const tz of [44, 78, 114]) {
    g.box(34, 2, tz - 1, 62, 4, tz + 1, P.steelDark, MAT_METAL);
  }

  // 2. Streamlined gilded whitewood hull & flat viewing deck (y = 8..25, z = 12..144)
  for (let z = 12; z <= 144; z += 1) {
    for (let y = 8; y <= 25; y += 1) {
      const hw = hullHalfWidthAt(z, y);
      if (hw <= 0) continue;
      if (y === 25) {
        // Smooth viewing deck floor (surfaceTopY = 25 * 0.03 = 0.75m)
        g.box(cx - hw, y, z, cx + hw, y, z, P.oakDeck);
        // Outer whitewood gunwale rim & gold sheer molding
        g.box(cx - hw, y, z, cx - Math.max(0, hw - 2), y, z, P.goldBright, MAT_METAL);
        g.box(cx + Math.max(0, hw - 2), y, z, cx + hw, y, z, P.goldBright, MAT_METAL);
      } else {
        let hullMat = P.whitewood;
        let ch = null;
        if (y === 8 || y === 9) {
          hullMat = P.bronzeAged;
          ch = MAT_METAL;
        } else if (y === 15 || y === 16) {
          hullMat = P.royalBlue;
        } else if (y === 23 || y === 24) {
          hullMat = P.goldBright;
          ch = MAT_METAL;
        }
        if (ch) {
          g.box(cx - hw, y, z, cx + hw, y, z, hullMat, ch);
        } else {
          g.box(cx - hw, y, z, cx + hw, y, z, hullMat);
        }
      }
    }
  }

  // Ceremonial gilded bowsprit figurehead finial at prow (z = 4..14, y = 21..30)
  g.box(cx - 2, 21, 9, cx + 2, 26, 15, P.goldBright, MAT_METAL);
  g.box(cx - 1, 24, 4, cx + 1, 28, 9, P.goldBright, MAT_METAL);
  g.box(cx, 28, 3, cx, 30, 5, P.aetherCyan);

  // Flush royal sapphire-and-gold deck carpet inlay along centerline (y = 25, z = 44..122)
  g.box(cx - 6, 25, 44, cx + 6, 25, 122, P.royalBlue);
  g.box(cx - 6, 25, 44, cx - 6, 25, 122, P.goldBright, MAT_METAL);
  g.box(cx + 6, 25, 44, cx + 6, 25, 122, P.goldBright, MAT_METAL);

  // Locked under-hull ceremonial storage locker hatch on starboard flank (+X, z = 68..88, y = 13..21)
  g.box(cx + 21, 13, 68, cx + 23, 21, 88, P.bronzeAged, MAT_METAL);
  g.box(cx + 22, 14, 70, cx + 23, 20, 86, P.ivoryTrim);
  g.box(cx + 23, 16, 77, cx + 24, 18, 79, P.goldBright, MAT_METAL);

  // 3. Carved whitewood & brass viewing deck balustrade railings (y = 26..35, z = 34..128)
  for (let z = 34; z <= 128; z += 1) {
    const hw = Math.max(4, hullHalfWidthAt(z, 25) - 1);
    // Top gilded handrail & bottom curb rail
    g.box(cx - hw, 34, z, cx - hw + 1, 35, z, P.goldBright, MAT_METAL);
    g.box(cx + hw - 1, 34, z, cx + hw, 35, z, P.goldBright, MAT_METAL);
    g.box(cx - hw, 26, z, cx - hw + 1, 27, z, P.ivoryTrim);
    g.box(cx + hw - 1, 26, z, cx + hw, 27, z, P.ivoryTrim);
    // Spaced turned balusters every 5 voxels
    if (z % 5 === 0) {
      g.box(cx - hw, 28, z, cx - hw + 1, 33, z, P.whitewood);
      g.box(cx + hw - 1, 28, z, cx + hw, 33, z, P.whitewood);
    }
  }
  // Rear transom carved balustrade across stern (z = 128)
  g.box(cx - 16, 26, 128, cx + 16, 35, 130, P.whitewood);
  g.box(cx - 16, 34, 128, cx + 16, 36, 130, P.goldBright, MAT_METAL);

  // 4. Symmetrical side brass aether-levitation wing-fins (port x = 6..25, starboard x = 70..89)
  for (const dir of [-1, 1]) {
    // Bronze pivot housing bolted to hull flank (z = 68..90, y = 18..24)
    const hx0 = dir < 0 ? cx - 26 : cx + 22;
    const hx1 = dir < 0 ? cx - 22 : cx + 26;
    g.box(hx0, 18, 68, hx1, 24, 90, P.bronzeAged, MAT_METAL);
    // Swept multi-rib brass & aether-cyan levitation wing extending outward
    for (let step = 0; step < 16; step += 1) {
      const wx = dir < 0 ? cx - 27 - step : cx + 27 + step;
      const wz0 = 66 + Math.floor(step * 0.9);
      const wz1 = 94 + Math.floor(step * 0.6);
      const wy = 21 + Math.floor(step * 0.25);
      // Outer brass leading/trailing spars
      g.box(wx, wy, wz0, wx, wy + 1, wz0 + 2, P.goldBright, MAT_METAL);
      g.box(wx, wy, wz1 - 2, wx, wy + 1, wz1, P.goldBright, MAT_METAL);
      // Translucent-look sky-cyan crystal aether vane core
      g.box(wx, wy, wz0 + 3, wx, wy, wz1 - 3, P.aetherCyan);
    }
  }

  // 5. Forward brass helm wheel & astrolabe compass console (z = 36..46, y = 26..48)
  g.box(cx - 5, 26, 36, cx + 5, 38, 43, P.whitewood);
  g.box(cx - 6, 38, 35, cx + 6, 40, 44, P.goldBright, MAT_METAL);
  // Astrolabe brass compass binnacle dome atop console (y = 41..44)
  g.box(cx - 3, 41, 37, cx + 3, 43, 42, P.bronzeAged, MAT_METAL);
  g.box(cx - 2, 43, 38, cx + 2, 44, 41, P.aetherCyan);
  // 8-spoked vertical brass helm wheel facing aft (+Z at z = 44..45, center y = 42)
  g.box(cx - 1, 41, 43, cx + 1, 43, 45, P.bronzeAged, MAT_METAL);
  for (let a = 0; a < 8; a += 1) {
    const ang = (a * Math.PI) / 4;
    for (let r = 2; r <= 6; r += 1) {
      const rx = Math.round(cx + Math.cos(ang) * r);
      const ry = Math.round(42 + Math.sin(ang) * r);
      g.box(rx, ry, 45, rx, ry, 45, P.goldBright, MAT_METAL);
    }
  }
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let dy = -5; dy <= 5; dy += 1) {
      const d = Math.hypot(dx, dy);
      if (d >= 4.2 && d <= 5.3) {
        g.box(cx + dx, 42 + dy, 45, cx + dx, 42 + dy, 45, P.goldBright, MAT_METAL);
      }
    }
  }

  // 6. Empty midship royal crimson-velvet throne & flanking empty relic pedestals (z = 74..102)
  // Two-stepped gilded throne dais (y = 26..29)
  g.box(cx - 10, 26, 84, cx + 10, 27, 104, P.ivoryTrim);
  g.box(cx - 8, 28, 86, cx + 8, 29, 102, P.goldBright, MAT_METAL);
  // Empty carved whitewood & crimson velvet royal throne (zero baked scepter or crown!)
  g.box(cx - 6, 30, 88, cx + 6, 35, 98, P.whitewood);
  g.box(cx - 5, 35, 89, cx + 5, 36, 97, P.velvetRed); // empty seat cushion
  // Carved gilded armrests
  g.box(cx - 6, 36, 88, cx - 5, 42, 99, P.goldBright, MAT_METAL);
  g.box(cx + 5, 36, 88, cx + 6, 42, 99, P.goldBright, MAT_METAL);
  // Tall gilded sunburst backrest (z = 97..100, y = 35..56)
  g.box(cx - 6, 35, 97, cx + 6, 53, 99, P.whitewood);
  g.box(cx - 4, 37, 97, cx + 4, 51, 98, P.velvetRed);
  g.box(cx - 7, 53, 97, cx + 7, 55, 100, P.goldBright, MAT_METAL);
  g.box(cx - 3, 56, 98, cx + 3, 58, 99, P.goldBright, MAT_METAL);

  // Flanking empty relic & decree pedestals at port (x = 34) and starboard (x = 62), z = 76
  for (const px of [34, 62]) {
    g.box(px - 3, 26, 73, px + 3, 28, 79, P.bronzeAged, MAT_METAL);
    g.box(px - 2, 29, 74, px + 2, 38, 78, P.whitewood);
    g.box(px - 3, 39, 73, px + 3, 40, 79, P.goldBright, MAT_METAL);
  }

  // 7. Stern 4-column royal ceremonial canopy pavilion (z = 78..122, y = 26..79)
  for (const px of [30, 66]) {
    for (const pz of [78, 120]) {
      g.box(px - 2, 26, pz - 2, px + 2, 29, pz + 2, P.bronzeAged, MAT_METAL);
      g.box(px - 1, 30, pz - 1, px + 1, 68, pz + 1, P.whitewood);
      g.box(px - 2, 68, pz - 2, px + 2, 70, pz + 2, P.goldBright, MAT_METAL);
    }
  }
  // Arched gilded sapphire pavilion roof & gold crest spire (y = 70..79)
  g.box(28, 70, 76, 68, 72, 122, P.goldBright, MAT_METAL);
  g.box(30, 73, 78, 66, 74, 120, P.royalBlue);
  g.box(34, 75, 82, 62, 76, 116, P.royalBlue);
  g.box(40, 77, 88, 56, 77, 110, P.goldBright, MAT_METAL);
  g.box(cx - 1, 78, 98, cx + 1, 80, 100, P.goldBright, MAT_METAL);
}

function buildRoyalCanopyClothParts() {
  // 4 legal top-pinned crimson royal canopy curtains hanging from eaves (pin: 'top')
  return [
    {
      position: [-0.57, 1.86, 0.24],
      size: [0.56, 0.72],
      rotation: [0, Math.PI / 2, 0],
      tint: 0xa61f36,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.0,
    },
    {
      position: [-0.57, 1.86, 1.02],
      size: [0.56, 0.72],
      rotation: [0, Math.PI / 2, 0],
      tint: 0xa61f36,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.4,
    },
    {
      position: [0.57, 1.86, 0.24],
      size: [0.56, 0.72],
      rotation: [0, Math.PI / 2, 0],
      tint: 0xa61f36,
      pin: 'top',
      amplitude: 0.06,
      phase: 2.8,
    },
    {
      position: [0.57, 1.86, 1.02],
      size: [0.56, 0.72],
      rotation: [0, Math.PI / 2, 0],
      tint: 0xa61f36,
      pin: 'top',
      amplitude: 0.06,
      phase: 4.1,
    },
  ];
}

function alignFloorToZero(handle) {
  if (!handle?.object3D) return;
  const buffers = Array.isArray(handle.object3D.buffers) ? handle.object3D.buffers : [];
  let minY = Infinity;
  for (let i = 0; i < buffers.length; i += 1) {
    const pos = buffers[i]?.positions;
    if (!pos) continue;
    for (let k = 0; k < pos.length; k += 3) {
      if (pos[k + 1] < minY) minY = pos[k + 1];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (
      handle.object3D.bounds &&
      handle.object3D.bounds !== handle.bounds &&
      handle.object3D.bounds.min &&
      handle.object3D.bounds.max
    ) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();
  buildSkybargeVoxels(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const clothParts = buildRoyalCanopyClothParts();

  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts,
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.clothParts = clothParts;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  handle.groundOffsetY = 0;

  return handle;
}
