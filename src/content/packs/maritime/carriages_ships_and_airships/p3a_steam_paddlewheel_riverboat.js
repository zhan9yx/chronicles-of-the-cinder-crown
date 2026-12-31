/**
 * Steam Paddlewheel Riverboat (p3a) -- c11_veh_steam_paddlewheel_riverboat
 * Wave S2W7-P2-02 (V-MED, real-world human 1.76m scale at VS = 0.0625m)
 *
 * Dimensions: L = 28.0m (segmented bow 8.0m / mid 12.0m / stern 8.0m), beam = 7.5m, H = 9.75m.
 * Walkable multi-deck: main deck floor y = 1.25m, saloon ceiling y = 3.75m (headroom 2.50m >= 2.3m),
 * upper hurricane deck y = 3.875m, pilothouse ceiling y = 6.375m (headroom 2.50m).
 * Dry hollow bilge hull (fluidContainers closedShell: true, initialMass: 0).
 * Preserves legacy exports: ITEM_ID, entryId, facadePlan, interiorMeta, facilities,
 * machineSpec, kineticMetadata, kineticParts, spec, build, buildVisual, default.
 * Pure-data XPBD awnings/pennants (clothParts) + riggingLines + windPropulsion + paddlewheel kineticParts.
 * Strictly zero `three` imports, zero top-level eager build(), zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_veh_steam_paddlewheel_riverboat';
export const entryId = ITEM_ID;

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass', 'silk', 'stone']);

const P = Object.freeze({
  hullDark: 0x2f241d,
  hullMain: 0x6b4423,
  hullRubRail: 0x4a2f1a,
  deckPlank: 0xb08968,
  saloonWhite: 0xe7e5e4,
  shutterGreen: 0x2d5a43,
  trimBrass: 0xd97706,
  goldBright: 0xfacc15,
  ironDark: 0x1e293b,
  copperPipe: 0xb45309,
  awningRed: 0x991b1b,
  pennantBlue: 0x1e3a8a,
});

function makeGrid(sx, sy, sz) {
  return new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });
}

function buildBow(options) {
  const g = makeGrid(120, 132, 128);
  const cx = 60;
  const hull = paint('timber', P.hullMain);
  const hullDark = paint('timber', P.hullDark);
  const rubRail = paint('timber', P.hullRubRail);
  const deck = paint('timber', P.deckPlank);
  const whiteTrim = paint('timber', P.saloonWhite);
  const iron = paint('metal', P.ironDark);
  const brass = paint('metal', P.trimBrass);
  const copper = paint('metal', P.copperPipe);
  const redPaint = paint('timber', P.awningRed);

  for (let z = 0; z < 128; z++) {
    const t = z / 127;
    const hw = Math.max(8, Math.round(8 + 48 * Math.pow(t, 0.6)));
    const keelY = Math.round(6 - 4 * t);
    g.box(cx - hw, keelY, z, cx + hw, keelY + 4, z, hullDark, 'timber');
    if (z <= 4) {
      g.box(cx - hw, keelY + 4, z, cx + hw, 24, z, hull, 'timber');
    } else {
      g.box(cx - hw, keelY + 4, z, cx - hw + 4, 24, z, hull, 'timber');
      g.box(cx + hw - 4, keelY + 4, z, cx + hw, 24, z, hull, 'timber');
    }
    g.box(cx - hw - 1, 13, z, cx - hw, 15, z, rubRail, 'timber');
    g.box(cx + hw, 13, z, cx + hw + 1, 15, z, rubRail, 'timber');
    g.box(cx - hw + 3, 18, z, cx + hw - 3, 20, z, deck, 'timber');
    if (z % 8 === 0 && hw > 14) {
      g.box(cx - hw + 1, 24, z, cx - hw + 2, 34, z + 1, whiteTrim, 'timber');
      g.box(cx + hw - 2, 24, z, cx + hw - 1, 34, z + 1, whiteTrim, 'timber');
    }
    if (hw > 14) {
      g.box(cx - hw + 1, 33, z, cx - hw + 2, 35, z, redPaint, 'timber');
      g.box(cx + hw - 2, 33, z, cx + hw - 1, 35, z, redPaint, 'timber');
    }
  }
  g.box(cx - 8, 20, 42, cx + 8, 26, 56, hullDark, 'timber');
  g.box(cx - 4, 26, 46, cx + 4, 38, 52, brass, 'brass');
  for (const bx of [cx - 22, cx + 10]) {
    g.box(bx, 20, 74, bx + 12, 34, 114, iron, 'iron');
    g.box(bx - 1, 22, 82, bx + 13, 24, 85, brass, 'brass');
    g.box(bx - 1, 22, 102, bx + 13, 24, 105, brass, 'brass');
    g.box(bx + 4, 34, 88, bx + 8, 42, 92, copper, 'brass');
  }
  for (const sx of [cx - 20, cx + 20]) {
    g.box(sx - 6, 20, 88, sx + 6, 124, 100, iron, 'iron');
    for (const ry of [44, 68, 92, 112]) {
      g.box(sx - 7, ry, 87, sx + 7, ry + 2, 101, brass, 'brass');
    }
    g.box(sx - 8, 118, 86, sx + 8, 126, 102, brass, 'brass');
    for (let dx = -7; dx <= 7; dx += 3) {
      g.box(sx + dx, 126, 86, sx + dx + 1, 130, 87, paint('metal', P.goldBright), 'brass');
      g.box(sx + dx, 126, 101, sx + dx + 1, 130, 102, paint('metal', P.goldBright), 'brass');
    }
  }
  g.box(cx - 14, 96, 93, cx + 14, 100, 95, iron, 'iron');
  g.box(cx - 5, 93, 92, cx + 5, 103, 96, brass, 'brass');
  for (let s = 0; s < 10; s++) {
    g.box(cx - 34, 20 + s * 4, 110 + s, cx - 24, 23 + s * 4, 113 + s, whiteTrim, 'timber');
    g.box(cx + 24, 20 + s * 4, 110 + s, cx + 34, 23 + s * 4, 113 + s, whiteTrim, 'timber');
  }
  strand(g, [[cx, 20, 26], [cx, 38, 2]], hullDark, 2.0, 'timber');
  strand(g, [[cx, 20, 12], [cx, 66, 12]], brass, 1.4, 'brass');

  options.inspectGrid?.(g, 'bow');
  return buildCraftAssetHandle(`${ITEM_ID}_p3a_bow`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildMid(options) {
  const g = makeGrid(120, 156, 192);
  const cx = 60;
  const hw = 56;
  const hull = paint('timber', P.hullMain);
  const hullDark = paint('timber', P.hullDark);
  const rubRail = paint('timber', P.hullRubRail);
  const deck = paint('timber', P.deckPlank);
  const wall = paint('timber', P.saloonWhite);
  const shutter = paint('timber', P.shutterGreen);
  const brass = paint('metal', P.trimBrass);
  const gold = paint('metal', P.goldBright);
  const redTrim = paint('timber', P.awningRed);
  const iron = paint('metal', P.ironDark);

  g.box(cx - hw + 4, 2, 0, cx + hw - 4, 6, 191, hullDark, 'timber');
  g.box(cx - hw, 6, 0, cx + hw, 18, 191, hull, 'timber');
  g.box(cx - hw - 1, 13, 0, cx - hw, 15, 191, rubRail, 'timber');
  g.box(cx + hw, 13, 0, cx + hw + 1, 15, 191, rubRail, 'timber');
  g.box(cx - hw + 3, 18, 0, cx + hw - 3, 20, 191, deck, 'timber');
  for (let pz = 4; pz < 188; pz += 16) {
    g.box(cx - hw + 2, 20, pz, cx - hw + 4, 60, pz + 2, wall, 'timber');
    g.box(cx + hw - 4, 20, pz, cx + hw - 2, 60, pz + 2, wall, 'timber');
    g.box(cx - hw + 1, 56, pz - 1, cx - hw + 5, 60, pz + 3, brass, 'brass');
    g.box(cx + hw - 5, 56, pz - 1, cx + hw - 1, 60, pz + 3, brass, 'brass');
  }
  for (let bz = 4; bz < 188; bz += 6) {
    g.box(cx - hw + 2, 20, bz, cx - hw + 3, 33, bz + 1, wall, 'timber');
    g.box(cx + hw - 3, 20, bz, cx + hw - 2, 33, bz + 1, wall, 'timber');
    g.box(cx - hw + 2, 62, bz, cx - hw + 3, 75, bz + 1, wall, 'timber');
    g.box(cx + hw - 3, 62, bz, cx + hw - 2, 75, bz + 1, wall, 'timber');
  }
  g.box(cx - hw + 1, 33, 0, cx - hw + 4, 35, 191, redTrim, 'timber');
  g.box(cx + hw - 4, 33, 0, cx + hw - 1, 35, 191, redTrim, 'timber');
  g.box(cx - hw + 1, 74, 4, cx - hw + 4, 76, 188, redTrim, 'timber');
  g.box(cx + hw - 4, 74, 4, cx + hw - 1, 76, 188, redTrim, 'timber');
  g.box(cx - 42, 20, 12, cx + 42, 60, 180, wall, 'timber');
  g.clearBox(cx - 38, 20, 16, cx + 38, 60, 176);
  for (let wz = 24; wz < 170; wz += 24) {
    g.clearBox(cx - 42, 30, wz, cx - 38, 50, wz + 14);
    g.clearBox(cx + 38, 30, wz, cx + 42, 50, wz + 14);
    g.box(cx - 43, 29, wz - 3, cx - 42, 51, wz - 1, shutter, 'timber');
    g.box(cx - 43, 29, wz + 15, cx - 42, 51, wz + 17, shutter, 'timber');
    g.box(cx + 42, 29, wz - 3, cx + 43, 51, wz - 1, shutter, 'timber');
    g.box(cx + 42, 29, wz + 15, cx + 43, 51, wz + 17, shutter, 'timber');
    g.box(cx - 43, 50, wz - 2, cx - 41, 52, wz + 16, brass, 'brass');
    g.box(cx + 41, 50, wz - 2, cx + 43, 52, wz + 16, brass, 'brass');
    g.box(cx - 38, 20, wz - 2, cx - 36, 59, wz, hullDark, 'timber');
    g.box(cx + 36, 20, wz - 2, cx + 38, 59, wz, hullDark, 'timber');
  }
  g.box(cx - hw + 2, 60, 4, cx + hw - 2, 62, 188, deck, 'timber');
  g.box(cx - hw + 1, 58, 4, cx - hw + 2, 60, 188, brass, 'brass');
  g.box(cx + hw - 2, 58, 4, cx + hw - 1, 60, 188, brass, 'brass');
  g.box(cx - 30, 62, 86, cx + 30, 96, 166, wall, 'timber');
  g.clearBox(cx - 26, 62, 90, cx + 26, 94, 162);
  for (let tz = 96; tz < 158; tz += 20) {
    g.clearBox(cx - 30, 72, tz, cx - 26, 86, tz + 10);
    g.clearBox(cx + 26, 72, tz, cx + 30, 86, tz + 10);
    g.box(cx - 31, 71, tz - 2, cx - 30, 87, tz - 1, shutter, 'timber');
    g.box(cx + 30, 71, tz - 2, cx + 31, 87, tz - 1, shutter, 'timber');
  }
  g.box(cx - 33, 96, 82, cx + 33, 99, 170, hullDark, 'timber');
  g.box(cx - 34, 98, 81, cx + 34, 100, 171, brass, 'brass');
  g.box(cx - 22, 62, 24, cx + 22, 102, 82, wall, 'timber');
  g.clearBox(cx - 18, 62, 28, cx + 18, 102, 78);
  g.clearBox(cx - 16, 76, 24, cx + 16, 94, 28);
  g.clearBox(cx - 22, 76, 36, cx - 18, 94, 68);
  g.clearBox(cx + 18, 76, 36, cx + 22, 94, 68);
  for (const mx of [cx - 8, cx, cx + 8]) {
    g.box(mx, 76, 24, mx + 1, 94, 26, hullDark, 'timber');
  }
  g.box(cx - 26, 102, 20, cx + 26, 106, 86, hullDark, 'timber');
  g.box(cx - 28, 104, 18, cx + 28, 107, 88, brass, 'brass');
  g.box(cx - 12, 106, 40, cx + 12, 116, 64, wall, 'timber');
  g.box(cx - 14, 116, 38, cx + 14, 119, 66, redTrim, 'timber');
  g.box(cx - 3, 119, 49, cx + 3, 126, 55, gold, 'brass');
  g.box(cx - 4, 62, 38, cx + 4, 78, 44, hullDark, 'timber');
  g.box(cx - 7, 74, 36, cx + 7, 82, 40, gold, 'brass');
  g.box(cx + 10, 62, 42, cx + 14, 76, 46, iron, 'iron');
  g.box(cx + 10, 76, 41, cx + 14, 80, 47, gold, 'brass');
  g.box(cx - 3, 100, 92, cx + 3, 152, 98, hullDark, 'timber');
  g.box(cx - 26, 134, 94, cx + 26, 137, 96, hullDark, 'timber');
  g.box(cx - 4, 146, 91, cx + 4, 152, 99, brass, 'brass');

  options.inspectGrid?.(g, 'mid');
  return buildCraftAssetHandle(`${ITEM_ID}_p3a_mid`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildStern(options) {
  const g = makeGrid(120, 112, 128);
  const cx = 60;
  const hw = 54;
  const hull = paint('timber', P.hullMain);
  const hullDark = paint('timber', P.hullDark);
  const deck = paint('timber', P.deckPlank);
  const wall = paint('timber', P.saloonWhite);
  const iron = paint('metal', P.ironDark);
  const brass = paint('metal', P.trimBrass);
  const redPaddle = paint('timber', P.awningRed);

  g.box(cx - hw + 6, 2, 0, cx + hw - 6, 6, 68, hullDark, 'timber');
  g.box(cx - hw, 6, 0, cx + hw, 18, 68, hull, 'timber');
  g.box(cx - hw + 3, 18, 0, cx + hw - 3, 20, 68, deck, 'timber');
  for (let bz = 4; bz < 66; bz += 8) {
    g.box(cx - hw + 2, 20, bz, cx - hw + 3, 33, bz + 1, wall, 'timber');
    g.box(cx + hw - 3, 20, bz, cx + hw - 2, 33, bz + 1, wall, 'timber');
    g.box(cx - 45, 63, bz, cx - 44, 75, bz + 1, wall, 'timber');
    g.box(cx + 44, 63, bz, cx + 45, 75, bz + 1, wall, 'timber');
  }
  g.box(cx - 46, 74, 0, cx + 46, 76, 66, redPaddle, 'timber');
  g.clearBox(cx - 43, 74, 0, cx + 43, 76, 63);
  for (const side of [-1, 1]) {
    g.box(side < 0 ? cx - 45 : cx + 43, 20, 12, side < 0 ? cx - 43 : cx + 45, 60, 15, wall, 'timber');
    g.box(side < 0 ? cx - 45 : cx + 43, 20, 52, side < 0 ? cx - 43 : cx + 45, 60, 55, wall, 'timber');
  }
  for (const side of [-1, 1]) {
    const bx = side < 0 ? cx - 44 : cx + 34;
    g.box(bx, 18, 48, bx + 10, 32, 118, hullDark, 'timber');
    g.box(bx + 2, 20, 96, bx + 8, 30, 108, brass, 'brass');
    strand(g, [[bx + 5, 26, 56], [bx + 5, 26, 102]], iron, 1.8, 'iron');
  }
  // Stern paddlewheel drum, spokes, and paddles are built in a pivoted child sub-grid (zero duplicates).
  g.box(cx - 46, 60, 0, cx + 46, 63, 66, deck, 'timber');

  options.inspectGrid?.(g, 'stern');
  return buildCraftAssetHandle(`${ITEM_ID}_p3a_stern`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

export const facadePlan = Object.freeze({
  entryId,
  widthM: 7.5,
  depthM: 28.0,
  heightM: 9.75,
  stories: 2,
});

export const interiorMeta = Object.freeze({
  entryId,
  floors: Object.freeze([1.25, 3.875]),
  headroomM: 2.5,
  roomCount: 2,
});

export const facilities = Object.freeze({
  helm: true,
  cargoHold: true,
  saloon: true,
  paddlewheelDrive: true,
});

export const machineSpec = Object.freeze({
  itemId: ITEM_ID,
  kind: 'steam_paddlewheel',
  boilerCount: 2,
  maxRpm: 24,
});

export const kineticMetadata = Object.freeze({
  version: 1,
  drivenNodes: Object.freeze(['stern_paddlewheel']),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'stern_paddlewheel',
    kind: 'rotate',
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 6.2832,
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 1.5625, 12.75]),
    speedRpm: 18,
  }),
]);

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: 'Steam Paddlewheel Riverboat',
  category: 'vessel',
  classCode: 'V-MED',
  targetLengthM: 28.0,
  targetBeamM: 7.5,
  headroomM: 2.5,
  voxelSizeMeters: VS,
  hasStaticWaterVoxels: false,
  lore: 'Two-deck stern-paddlewheel riverboat with twin iron smokestacks, airy whitewashed saloon, pilothouse bridge, and dry hollow bilge hull.',
  tags: Object.freeze(['c11', 'vessel', 'riverboat', 'paddlewheel', 'steam_craft', 'dry_hull']),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'p3a_riverboat_dry_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 42000,
    spillRimY: 1.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 1.25, z: 0 }) }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'upper_deck_awning',
    kind: 'canopy',
    position: Object.freeze([0, 5.2, 2.4]),
    size: Object.freeze([4.8, 6.2]),
    rotation: Object.freeze([-1.570796, 0, 0]),
    tint: P.awningRed,
    pin: 'top',
    amplitude: 0.08,
    phase: 0,
  }),
  Object.freeze({
    id: 'signal_mast_pennant',
    kind: 'pennant',
    position: Object.freeze([0, 9.2, 0.8]),
    size: Object.freeze([2.4, 0.9]),
    rotation: Object.freeze([0, 1.570796, 0]),
    tint: P.pennantBlue,
    pin: 'left',
    amplitude: 0.16,
    phase: 0.9,
  }),
  Object.freeze({
    id: 'bow_jack_pennant',
    kind: 'pennant',
    position: Object.freeze([0, 4.1, -13.0]),
    size: Object.freeze([1.6, 0.7]),
    rotation: Object.freeze([0, 1.570796, 0]),
    tint: P.awningRed,
    pin: 'left',
    amplitude: 0.14,
    phase: 1.7,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'signal_forestay', from: Object.freeze([0, 9.4, 0.0]), to: Object.freeze([0, 7.6, -8.0]), radiusM: 0.03, material: 'iron_cable' }),
  Object.freeze({ id: 'signal_backstay', from: Object.freeze([0, 9.4, 0.0]), to: Object.freeze([0, 4.0, 9.5]), radiusM: 0.03, material: 'iron_cable' }),
  Object.freeze({ id: 'port_stack_stay', from: Object.freeze([-1.25, 7.4, -7.8]), to: Object.freeze([-3.2, 1.6, -6.5]), radiusM: 0.025, material: 'iron_cable' }),
  Object.freeze({ id: 'starboard_stack_stay', from: Object.freeze([1.25, 7.4, -7.8]), to: Object.freeze([3.2, 1.6, -6.5]), radiusM: 0.025, material: 'iron_cable' }),
]);

export const windPropulsion = Object.freeze({
  sailAreaM2: 64,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.62,
  rudderTorqueNm: 58000,
  maxHullSpeedMps: 8.6,
  draftM: 1.25,
  displacementTons: 96,
  propulsionMode: 'steam_paddlewheel_and_awning_sail',
});

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [7.5, 9.75, 28.0], options: ['primary_plan'] },
    { id: 'saloon_trim', kind: 'wall', at: [0, 1.25, 0], yaw: 0, sizeM: [4.8, 2.5, 0.3], options: ['timber_trim'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'lower_saloon', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 2.5, hz: 5.2, floorY: 1.25, ceiling: 2.5 },
      ],
      connectors: [],
      targets: [{ id: 'helm_focus', kind: 'room', at: [0, 1.25, -2.5] }],
      parts: [{ id: 'saloon_trim', roomId: 'lower_saloon' }],
    },
    { id: 'timber_trim', kind: 'wall', material: 'timber' },
  ],
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_pilothouse_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.875, z: -2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.85, z: -3.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.875, z: -1.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_paddle_throttle',
    part: 'stern_paddlewheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.7, y: 3.875, z: -2.2 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2, y: 4.75, z: -2.2 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 3.875, z: -2.2 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_saloon_storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 1.25, z: 1.5 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 1.9, z: 1.5 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 1.25, z: 1.5 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_bow_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: -11.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.25, z: -12.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: -11.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_bilge_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: 3.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: 4.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: 3.0 }), yaw: Math.PI }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'pilothouse_helm', kind: 'helm', socket: 'sock_pilothouse_helm', at: Object.freeze([0, 4.85, -3.2]) }),
    Object.freeze({ id: 'paddle_throttle', kind: 'control', socket: 'sock_paddle_throttle', node: 'stern_paddlewheel', at: Object.freeze([1.2, 4.75, -2.2]) }),
    Object.freeze({ id: 'saloon_storage', kind: 'storage', socket: 'sock_saloon_storage', at: Object.freeze([-2.0, 1.9, 1.5]), accepts: Object.freeze(['crate', 'tool']), slots: 8 }),
    Object.freeze({ id: 'bow_lantern', kind: 'light', socket: 'sock_bow_lantern', at: Object.freeze([0, 2.25, -12.8]) }),
    Object.freeze({ id: 'bilge_water', kind: 'water', socket: 'sock_bilge_water', at: Object.freeze([0, 1.25, 4.2]) }),
  ]),
});

function combineParts(parts) {
  const children = [];
  const buffers = [];
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const p of parts) {
    const [ox, oy, oz] = p.offset;
    p.handle.object3D.position = { x: ox, y: oy, z: oz };
    children.push(p.handle.object3D);
    const pBufs = p.handle.object3D?.buffers ?? p.handle.buffers ?? (p.handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
    for (const b of pBufs) {
      buffers.push(b);
      if (b?.positions) {
        for (let i = 0; i < b.positions.length; i += 3) {
          const x = b.positions[i] + ox;
          const y = b.positions[i + 1] + oy;
          const z = b.positions[i + 2] + oz;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  let vertexCount = 0;
  let triangleCount = 0;
  let quadCount = 0;
  let rawExposedFaceCount = 0;
  let solidVoxels = 0;
  let maxDistinctColors = 0;
  const distinctColors = new Set();
  for (const p of parts) {
    const st = p.handle.stats ?? p.handle.object3D?.userData?.stats ?? null;
    if (st) {
      if (Number.isFinite(st.vertexCount)) vertexCount += st.vertexCount;
      if (Number.isFinite(st.triangleCount)) triangleCount += st.triangleCount;
      if (Number.isFinite(st.quadCount)) quadCount += st.quadCount;
      if (Number.isFinite(st.rawExposedFaceCount)) rawExposedFaceCount += st.rawExposedFaceCount;
      if (Number.isFinite(st.solidVoxels)) solidVoxels += st.solidVoxels;
      if (Number.isFinite(st.distinctColorCount) && st.distinctColorCount > maxDistinctColors) {
        maxDistinctColors = st.distinctColorCount;
      }
    }
  }
  if (vertexCount === 0) {
    for (const b of buffers) {
      if (b?.positions) vertexCount += Math.floor(b.positions.length / 3);
      if (b?.indices) triangleCount += Math.floor(b.indices.length / 3);
    }
  }
  for (const b of buffers) {
    const cols = b?.colors;
    if (cols && cols.length >= 3) {
      for (let i = 0; i < cols.length; i += 3) {
        const key = (Math.round(cols[i] * 255) << 16) | (Math.round(cols[i + 1] * 255) << 8) | Math.round(cols[i + 2] * 255);
        distinctColors.add(key);
      }
    }
  }
  const distinctColorCount = distinctColors.size > 0 ? distinctColors.size : maxDistinctColors;
  const drawCalls = buffers.length;
  const greedyCompressionRatio = rawExposedFaceCount > 0 ? +(quadCount / rawExposedFaceCount).toFixed(4) : 1;
  const stats = Object.freeze({
    vertexCount,
    triangleCount,
    quadCount,
    rawExposedFaceCount,
    drawCalls,
    solidVoxels,
    distinctColorCount,
    hasBakedAO: true,
    greedyCompressionRatio,
    voxelSizeMeters: VS,
  });
  const bounds = {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
  return {
    id: ITEM_ID,
    entryId,
    bounds,
    stats,
    object3D: { name: ITEM_ID, children, buffers, userData: { assetId: ITEM_ID, bounds, stats } },
    buffers,
    dispose() {
      for (const p of parts) p.handle.dispose?.();
    },
  };
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const options = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const lodLevel = options.lodLevel ?? 0;
  const bow = buildBow(options);
  const mid = buildMid(options);
  const stern = buildStern(options);
  const handle = combineParts([
    { handle: bow, offset: [0, 0, -10.0] },
    { handle: mid, offset: [0, 0, 0.0] },
    { handle: stern, offset: [0, 0, 10.0] },
  ]);

  const iron = paint('metal', P.ironDark);
  const redPaddle = paint('timber', P.awningRed);
  const pwSub = new VoxelCraftGrid(67, 53, 53, { voxelSizeMeters: VS, materialKeys: ['iron', 'timber'] });
  const lcx = 33;
  const lcy = 26;
  const lcz = 26;
  pwSub.box(0, lcy - 4, lcz - 4, 66, lcy + 4, lcz + 4, iron, 'iron');
  for (let a = 0; a < 12; a++) {
    const ang = (a * Math.PI) / 6;
    const py = Math.round(lcy + Math.sin(ang) * 22);
    const pz = Math.round(lcz + Math.cos(ang) * 22);
    for (const rx of [lcx - 28, lcx, lcx + 28]) {
      strand(pwSub, [[rx, lcy, lcz], [rx, py, pz]], iron, 1.1, 'iron');
    }
    pwSub.box(lcx - 30, Math.max(0, py - 2), Math.max(0, pz - 2), lcx + 30, Math.min(52, py + 2), Math.min(52, pz + 2), redPaddle, 'timber');
  }
  const sternMinY = stern.bounds?.min?.y ?? 0;
  const pwHandle = buildCraftAssetHandle(`${ITEM_ID}_stern_paddlewheel`, pwSub, { lodLevel, pivotOrigin: 'center' });
  const minSafePivotY = Math.max(1.5625 + sternMinY, -(pwHandle.bounds?.min?.y ?? -1.5313));
  const pivot = [0, +Math.ceil(minSafePivotY * 10000) / 10000, 12.75];
  options.inspectGrid?.(pwSub, 'stern_paddlewheel', pivot);
  handle.object3D.children.push({
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: 'stern_paddlewheel',
    position: { x: pivot[0], y: pivot[1], z: pivot[2] },
    rotation: [0, 0, 0],
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: [1, 1, 1],
    buffers: pwHandle.object3D.buffers,
    bounds: pwHandle.bounds,
    children: pwHandle.object3D.children ?? [],
    userData: { kineticNode: 'stern_paddlewheel', pivot: Object.freeze([...pivot]) },
  });
  if (pwHandle.bounds?.min && pwHandle.bounds?.max && handle.bounds?.min && handle.bounds?.max) {
    handle.bounds = {
      min: {
        x: +Math.min(handle.bounds.min.x, pwHandle.bounds.min.x + pivot[0]).toFixed(4),
        y: +Math.min(handle.bounds.min.y, pwHandle.bounds.min.y + pivot[1]).toFixed(4),
        z: +Math.min(handle.bounds.min.z, pwHandle.bounds.min.z + pivot[2]).toFixed(4),
      },
      max: {
        x: +Math.max(handle.bounds.max.x, pwHandle.bounds.max.x + pivot[0]).toFixed(4),
        y: +Math.max(handle.bounds.max.y, pwHandle.bounds.max.y + pivot[1]).toFixed(4),
        z: +Math.max(handle.bounds.max.z, pwHandle.bounds.max.z + pivot[2]).toFixed(4),
      },
    };
    handle.object3D.bounds = handle.bounds;
    if (handle.object3D.userData) handle.object3D.userData.bounds = handle.bounds;
  }
  if (handle.stats && pwHandle.stats) {
    const prevRaw = handle.stats.rawExposedFaceCount || 0;
    const nextRaw = prevRaw + (pwHandle.stats.rawExposedFaceCount || 0);
    const nextQuads = (handle.stats.quadCount || 0) + (pwHandle.stats.quadCount || 0);
    handle.stats = Object.freeze({
      ...handle.stats,
      vertexCount: (handle.stats.vertexCount || 0) + (pwHandle.stats.vertexCount || 0),
      triangleCount: (handle.stats.triangleCount || 0) + (pwHandle.stats.triangleCount || 0),
      quadCount: nextQuads,
      rawExposedFaceCount: nextRaw,
      drawCalls: (handle.stats.drawCalls || 0) + (pwHandle.stats.drawCalls || 0),
      solidVoxels: (handle.stats.solidVoxels || 0) + (pwHandle.stats.solidVoxels || 0),
      greedyCompressionRatio: nextRaw > 0 ? +(nextQuads / nextRaw).toFixed(4) : 1,
    });
    if (handle.object3D.userData) handle.object3D.userData.stats = handle.stats;
  }
  const baseDispose = handle.dispose.bind(handle);
  handle.dispose = () => {
    pwHandle.dispose?.();
    baseDispose();
  };
  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      node: 'stern_paddlewheel',
      kind: 'rotate',
      mode: 'actuator',
      travel: 'rotate',
      amplitude: 6.2832,
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([...pivot]),
      speedRpm: 18,
    }),
  ]);
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.facilities = facilities;
  handle.machineSpec = machineSpec;
  handle.kineticMetadata = kineticMetadata;
  handle.roomKit = roomKit;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.riggingLines = riggingLines;
  handle.windPropulsion = windPropulsion;
  handle.kineticParts = resolvedKineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  facilities,
  machineSpec,
  kineticMetadata,
  kineticParts,
  furnishingMeta,
  roomKit,
  fluidContainers,
  clothParts,
  riggingLines,
  windPropulsion,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
