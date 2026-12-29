/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p5f_cobbler_tinker_rig.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c8_living_town_streets_and_squares`:
 * `c8_str_cobbler_tinker_rig` (修鞋补锅担 / Itinerant Cobbler and Pot-Tinker Rig).
 *
 * Pure deterministic hard-voxel street artisan shoulder-rig (boots, leather patches, hammered
 * copper pots, cast-iron skillet, blue-brick tin-melting furnace, wooden box bellows, and storm
 * lantern are all sculpted in pure solid hard micro-voxels):
 * - Twin grounded iron-shod oak tool chests (`groundOffsetY = 0`) linked by a central glossy
 *   seasoned carrying pole with forged suspension slings and hanging patched copper/iron cookware.
 * - Left cobbler chest: multi-drawer brass-pulled cabinet topped with a triple-arm cast-iron shoe
 *   last, a pair of worn leather boots awaiting sole repair, rolled tanned leather hides, and an
 *   open compartmentalized copper-tack tray with hammer and awl.
 * - Right tinker chest: oak charcoal bunker supporting a blue-brick clay-lined tin-melting furnace
 *   with glowing charcoal embers (`emissive_glow`), iron melting ladle, forged tuyere pipe, and a
 *   hand-pulled wooden box bellows.
 * - Front-center splayed oak artisan stool and tall iron-braced lantern mast suspending a four-pane
 *   warm windproof storm lantern (`glassPanes: 4`, `emissive_glow` flame core visible 360 degrees).
 * - Separable pivot-centered kinetic sub-meshes (`bellows_rocker_lever` with `mode: 'oscillate'`
 *   and `tinker_grinding_wheel` with `mode: 'rotate'`, both `axis: [1, 0, 0]`, `position: {x,y,z}`,
 *   zero double-offset).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_cobbler_tinker_rig';

const VS = 0.02; // 50 voxels/m (~1.62m wide x 1.66m tall x 0.66m deep)
const W = 96; // 1.92m
const H = 88; // 1.76m
const D = 54; // 1.08m

// Nominal occupied center: x in [8, 88] -> 48.0; z in [14, 46] -> 30.0
const CX = 48;
const CZ = 30;
const DECK_Y = 32;

const BELLOWS_NODE = 'bellows_rocker_lever';
const BELLOWS_PIVOT = Object.freeze([82.5, 31, 26]);

const GRINDER_NODE = 'tinker_grinding_wheel';
const GRINDER_PIVOT = Object.freeze([66.5, 36, 33.5]);

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_cobbler_stool_seat',
    role: 'seat',
    label: '落座矮木凳在双挑箱担前修补皮靴或敲打铜锅补丁',
    approachLocal: Object.freeze({ position: staticPos(48, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(48, 17, 41) }),
    exitLocal: Object.freeze({ position: staticPos(48, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_cobbler_shoe_last',
    role: 'station',
    label: '在左箱铸铁鞋楦与铜钉盒旁换底缝线修鞋',
    approachLocal: Object.freeze({ position: staticPos(22, 0, 52) }),
    contactLocal: Object.freeze({ position: staticPos(22, 36, 34) }),
    exitLocal: Object.freeze({ position: staticPos(22, 0, 56) }),
  }),
  Object.freeze({
    id: 'sock_tinker_bellows_furnace',
    role: 'control',
    label: '拉动右箱风箱摇杆鼓风旺火熔锡补锅并旋转磨轮修边',
    approachLocal: Object.freeze({ position: staticPos(76, 0, 52) }),
    contactLocal: Object.freeze({ position: staticPos(76, 34, 34) }),
    exitLocal: Object.freeze({ position: staticPos(76, 0, 56) }),
  }),
  Object.freeze({
    id: 'sock_chest_drawer_storage',
    role: 'storage',
    label: '拉开左箱三层百宝抽屉存取皮料卷、麻线与紫铜铆钉',
    approachLocal: Object.freeze({ position: staticPos(22, 0, 52) }),
    contactLocal: Object.freeze({ position: staticPos(22, 18, 38) }),
    exitLocal: Object.freeze({ position: staticPos(22, 0, 56) }),
  }),
  Object.freeze({
    id: 'sock_storm_lantern_switch',
    role: 'light',
    label: '挑亮挑杆顶端匠人暖光防风马灯照亮夜间街巷工位',
    approachLocal: Object.freeze({ position: staticPos(48, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(48, 68, 28) }),
    exitLocal: Object.freeze({ position: staticPos(48, 0, 58) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'living_town_streets_and_squares',
  variantId: 'p5f_cobbler_tinker_rig',
  functionalSlotType: 'workbench_anvil',
  surfaceTopY: r4(DECK_Y * VS),
  storageProfile: Object.freeze({
    slots: 8,
    kind: 'cobbler_tinker_tool_chest',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BELLOWS_NODE,
    node: BELLOWS_NODE,
    label: '右箱手拉小风箱鼓风摇杆',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.22,
    speed: 1.8,
    phase: 0.0,
    pivot: staticVec3(BELLOWS_PIVOT[0], BELLOWS_PIVOT[1], BELLOWS_PIVOT[2]),
  }),
  Object.freeze({
    id: GRINDER_NODE,
    node: GRINDER_NODE,
    label: '补锅担前缘手摇磨刀小砂轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.45,
    phase: 0.4,
    pivot: staticVec3(GRINDER_PIVOT[0], GRINDER_PIVOT[1], GRINDER_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_cobbler_repair_station',
      kind: 'station',
      domain: 'craft',
      socket: 'sock_cobbler_shoe_last',
      at: staticVec3(21, DECK_Y, 26),
    }),
    Object.freeze({
      id: 'port_cobbler_work_surface',
      kind: 'surface',
      socket: 'sock_cobbler_shoe_last',
      at: staticVec3(21, DECK_Y, 26),
      clearanceM: Object.freeze([0.52, 0.38, 0.48]),
      accepts: Object.freeze(['boot', 'leather', 'pot', 'tool', 'rivet']),
    }),
    Object.freeze({
      id: 'port_cobbler_chest_storage',
      kind: 'storage',
      socket: 'sock_chest_drawer_storage',
      slots: 8,
      accepts: Object.freeze(['leather', 'shoe_tack', 'copper_patch', 'boot', 'wax_thread', 'tool']),
      at: staticVec3(21, 18, 38),
    }),
    Object.freeze({
      id: 'port_tinker_bellows_control',
      kind: 'control',
      socket: 'sock_tinker_bellows_furnace',
      node: BELLOWS_NODE,
      at: staticVec3(BELLOWS_PIVOT[0], BELLOWS_PIVOT[1], BELLOWS_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_artisan_stool_seat',
      kind: 'seat',
      socket: 'sock_cobbler_stool_seat',
      at: staticVec3(48, 17, 41),
    }),
    Object.freeze({
      id: 'port_storm_lantern_light',
      kind: 'light',
      socket: 'sock_storm_lantern_switch',
      at: staticVec3(49, 69, 25),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '修鞋补锅担',
  nameEn: 'Itinerant Cobbler and Pot-Tinker Rig',
  category: 'furnishing',
  familyId: 'living_town_streets_and_squares',
  variantId: 'p5f_cobbler_tinker_rig',
  functionalSlotType: 'workbench_anvil',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Deterministic surface paint helpers (evaluated at exact voxel coordinates)
const evalColor = (painter, x, y, z) => (typeof painter === 'function' ? painter(x, y, z) : painter);

const P = Object.freeze({
  oakDark: paint('timber', 0x4b301c),
  oakMid: paint('timber', 0x6b4426),
  oakWarm: paint('timber', 0x865732),
  poleGloss: paint('timber', 0xa66e38),
  poleHighlight: paint('timber', 0xbd8549),
  stoolSeat: paint('timber', 0x7b502d),
  drawerWood: paint('timber', 0x5c3a21),
  bellowsWood: paint('timber', 0x744a2a),
  bellowsPleat: paint('fur', 0x4a2f22),
  ironDark: paint('metal', 0x2a2d33),
  ironForged: paint('metal', 0x434852),
  ironSteel: paint('metal', 0x6c737f),
  tinMolten: paint('metal', 0xc8d2dc),
  copperRich: paint('metal', 0xb86234),
  copperBright: paint('metal', 0xd67e48),
  brassWarm: paint('metal', 0xc99c42),
  brassBright: paint('metal', 0xe2b859),
  brickBlue: paint('ashlar', 0x4f5661),
  brickDark: paint('ashlar', 0x3a404a),
  brickMortar: paint('plaster', 0x8d887e),
  clayLining: paint('plaster', 0x6e5c4f),
  sootBlack: paint('ashlar', 0x232428),
  leatherDark: paint('fur', 0x4d2b19),
  leatherTan: paint('fur', 0x8e522b),
  leatherRusset: paint('fur', 0x733a1f),
  leatherSole: paint('fur', 0x352016),
  threadCream: paint('silk', 0xd8ccb4),
  whetstone: paint('ashlar', 0x8a877d),
  whetRim: paint('ashlar', 0xa39f94),
  ropeHemp: paint('thatch', 0xa68b5b),
  emberCore: paint('glaze', 0xff6b22),
  emberHot: paint('glaze', 0xffb347),
  lanternFlame: paint('glaze', 0xffd27a),
  lanternCore: paint('glaze', 0xfff1c4),
});

const P_MAT = new Map([
  [P.oakDark, 'timber'],
  [P.oakMid, 'timber'],
  [P.oakWarm, 'timber'],
  [P.poleGloss, 'timber'],
  [P.poleHighlight, 'timber'],
  [P.stoolSeat, 'timber'],
  [P.drawerWood, 'timber'],
  [P.bellowsWood, 'timber'],
  [P.bellowsPleat, 'fur'],
  [P.ironDark, 'forged_metal'],
  [P.ironForged, 'forged_metal'],
  [P.ironSteel, 'metal'],
  [P.tinMolten, 'metal'],
  [P.copperRich, 'brass'],
  [P.copperBright, 'brass'],
  [P.brassWarm, 'brass'],
  [P.brassBright, 'brass'],
  [P.brickBlue, 'ashlar'],
  [P.brickDark, 'ashlar'],
  [P.brickMortar, 'plaster'],
  [P.clayLining, 'plaster'],
  [P.sootBlack, 'stone'],
  [P.leatherDark, 'fur'],
  [P.leatherTan, 'fur'],
  [P.leatherRusset, 'fur'],
  [P.leatherSole, 'fur'],
  [P.threadCream, 'fabric'],
  [P.whetstone, 'ashlar'],
  [P.whetRim, 'stone'],
  [P.ropeHemp, 'fabric'],
  [P.emberCore, 'emissive_rune'],
  [P.emberHot, 'emissive_rune'],
  [P.lanternFlame, 'emissive_rune'],
  [P.lanternCore, 'emissive_rune'],
]);

function setV(g, x, y, z, painter, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const c = evalColor(painter, ix, iy, iz);
  const resolvedMat = mat === 'emissive_glow' ? 'emissive_rune' : (mat || P_MAT.get(painter) || 'timber');
  g.set(ix, iy, iz, c, resolvedMat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, painter, mat) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        setV(g, x, y, z, painter, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function fillCylY(g, cx, cz, y0, y1, r, painter, mat) {
  const r2 = r * r;
  for (let y = y0; y <= y1; y++) {
    for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= r2) {
          setV(g, x, y, z, painter, mat);
        }
      }
    }
  }
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return { minX, maxX, minY, maxY, minZ, maxZ, cx, cz };
}

function buildLeftCobblerChest(g) {
  // Grounded oak anti-damp skids (y = 0..2)
  fillBox(g, 8, 0, 14, 34, 2, 17, P.oakDark);
  fillBox(g, 8, 0, 35, 34, 2, 38, P.oakDark);
  // Iron skid shoes at corners
  for (const sx of [8, 33]) {
    for (const sz of [14, 36]) {
      fillBox(g, sx, 0, sz, sx + 1, 2, sz + 2, P.ironDark, 'metal');
    }
  }

  // Main oak chest body (x: 8..34, y: 3..31, z: 14..38)
  fillBox(g, 8, 3, 14, 34, 30, 38, P.oakMid);
  // Plank grooves on left, right, and rear sides
  for (const py of [9, 15, 21, 27]) {
    fillBox(g, 8, py, 15, 8, py, 37, P.oakDark);
    fillBox(g, 34, py, 15, 34, py, 37, P.oakDark);
    fillBox(g, 9, py, 14, 33, py, 14, P.oakDark);
  }
  // Corner iron L-brackets and brass rivets
  for (const cx of [8, 34]) {
    for (const cz of [14, 38]) {
      fillBox(g, cx, 3, cz, cx, 31, cz, P.ironDark, 'metal');
      for (const ry of [6, 14, 22, 29]) {
        setV(g, cx, ry, cz, P.brassWarm, 'metal');
      }
    }
  }
  // Iron corner binding bands at bottom
  fillBox(g, 8, 3, 14, 34, 4, 14, P.ironForged, 'metal');
  fillBox(g, 8, 3, 38, 34, 4, 38, P.ironForged, 'metal');
  fillBox(g, 8, 3, 14, 8, 4, 38, P.ironForged, 'metal');
  fillBox(g, 34, 3, 14, 34, 4, 38, P.ironForged, 'metal');

  // Three-tier recessed drawers on front (+Z = 38)
  const drawerY = [
    [6, 11],
    [13, 19],
    [21, 28],
  ];
  for (const [y0, y1] of drawerY) {
    clearBox(g, 11, y0, 38, 31, y1, 38);
    fillBox(g, 11, y0, 37, 31, y1, 37, P.drawerWood);
    fillBox(g, 12, y0 + 1, 38, 30, y1 - 1, 38, P.oakWarm);
    const my = Math.floor((y0 + y1) * 0.5);
    fillBox(g, 20, my, 38, 22, my + 1, 38, P.brassBright, 'metal');
    setV(g, 21, my, 39, P.brassWarm, 'metal');
    setV(g, 21, my - 1, 39, P.brassBright, 'metal');
  }

  // Thick oak work-deck (y = 30..32) with low perimeter raised lip
  fillBox(g, 8, 30, 14, 34, 31, 38, P.oakWarm);
  fillBox(g, 8, 32, 14, 34, 32, 15, P.oakDark);
  fillBox(g, 8, 32, 14, 9, 32, 38, P.oakDark);
  fillBox(g, 33, 32, 14, 34, 32, 38, P.oakDark);

  // 1) Cast-iron triple-arm cobbler's shoe last (铸铁鞋楦) at x: 11..19, y: 32..44, z: 16..23
  fillBox(g, 13, 32, 20, 16, 33, 23, P.ironDark, 'metal');
  fillBox(g, 14, 34, 21, 15, 40, 22, P.ironForged, 'metal');
  fillBox(g, 11, 41, 20, 19, 43, 23, P.ironSteel, 'metal');
  fillBox(g, 11, 42, 21, 12, 43, 22, P.ironForged, 'metal');
  fillBox(g, 17, 43, 21, 19, 44, 22, P.ironSteel, 'metal');
  fillBox(g, 14, 37, 17, 15, 39, 20, P.ironForged, 'metal');
  fillBox(g, 13, 38, 16, 16, 40, 18, P.ironSteel, 'metal');

  // 2) Upright worn leather boot awaiting repair (待修皮靴 A) at x: 20..25, y: 32..43, z: 17..23
  fillBox(g, 20, 32, 17, 25, 33, 22, P.leatherSole);
  fillBox(g, 21, 34, 17, 24, 37, 22, P.leatherDark);
  fillBox(g, 21, 35, 22, 24, 36, 23, P.leatherRusset);
  fillBox(g, 21, 38, 17, 24, 43, 20, P.leatherTan);
  clearBox(g, 22, 41, 18, 23, 43, 19);
  setV(g, 21, 33, 21, P.brassBright, 'metal');
  setV(g, 24, 33, 21, P.brassBright, 'metal');

  // 3) Upturned sole-exposed leather boot (待修皮靴 B) at x: 21..29, y: 32..37, z: 28..32
  fillBox(g, 22, 32, 28, 28, 35, 32, P.leatherRusset);
  fillBox(g, 21, 35, 28, 29, 36, 32, P.leatherSole);
  fillBox(g, 22, 37, 29, 26, 37, 31, P.leatherTan);
  setV(g, 22, 37, 29, P.copperBright, 'metal');
  setV(g, 26, 37, 29, P.copperBright, 'metal');
  setV(g, 22, 37, 31, P.copperBright, 'metal');
  setV(g, 26, 37, 31, P.copperBright, 'metal');
  setV(g, 24, 37, 30, P.threadCream);

  // 4) Rolled tanned leather hides & cut patches (皮料卷) at x: 10..17, y: 32..36, z: 27..35
  fillBox(g, 10, 32, 27, 17, 34, 31, P.leatherTan);
  fillBox(g, 11, 33, 28, 16, 33, 30, P.leatherDark);
  fillBox(g, 10, 32, 32, 16, 34, 35, P.leatherRusset);
  fillBox(g, 11, 35, 29, 16, 36, 33, P.leatherDark);
  setV(g, 13, 35, 29, P.ropeHemp);
  setV(g, 13, 36, 31, P.ropeHemp);

  // 5) Open compartmentalized copper-tack tray (铜钉盒) + cobbler hammer at x: 27..32, y: 32..36, z: 18..25
  fillBox(g, 27, 32, 18, 32, 34, 25, P.oakDark);
  clearBox(g, 28, 33, 19, 31, 34, 24);
  fillBox(g, 28, 33, 21, 31, 34, 21, P.oakMid);
  fillBox(g, 28, 33, 19, 31, 33, 20, P.copperBright, 'metal');
  fillBox(g, 28, 33, 22, 31, 33, 24, P.brassBright, 'metal');
  fillBox(g, 27, 35, 24, 32, 35, 24, P.oakWarm);
  fillBox(g, 31, 35, 23, 32, 36, 25, P.ironSteel, 'metal');
}

function buildRightTinkerChestAndFurnace(g) {
  // Grounded oak skids (y = 0..2)
  fillBox(g, 62, 0, 14, 88, 2, 17, P.oakDark);
  fillBox(g, 62, 0, 35, 88, 2, 38, P.oakDark);
  for (const sx of [62, 87]) {
    for (const sz of [14, 36]) {
      fillBox(g, sx, 0, sz, sx + 1, 2, sz + 2, P.ironDark, 'metal');
    }
  }

  // Lower oak charcoal bunker cabinet (x: 62..88, y: 3..18, z: 14..38)
  fillBox(g, 62, 3, 14, 88, 18, 38, P.oakMid);
  for (const py of [8, 13]) {
    fillBox(g, 62, py, 15, 62, py, 37, P.oakDark);
    fillBox(g, 88, py, 15, 88, py, 37, P.oakDark);
    fillBox(g, 63, py, 14, 87, py, 14, P.oakDark);
  }
  for (const cx of [62, 88]) {
    for (const cz of [14, 38]) {
      fillBox(g, cx, 3, cz, cx, 19, cz, P.ironDark, 'metal');
      setV(g, cx, 7, cz, P.brassWarm, 'metal');
      setV(g, cx, 14, cz, P.brassWarm, 'metal');
    }
  }
  // Front charcoal bunker hatch door (+Z = 38)
  fillBox(g, 66, 5, 38, 84, 15, 38, P.oakDark);
  fillBox(g, 67, 6, 38, 83, 14, 38, P.drawerWood);
  fillBox(g, 67, 9, 38, 83, 10, 38, P.ironForged, 'metal');
  fillBox(g, 74, 10, 39, 76, 11, 39, P.brassWarm, 'metal');

  // Heavy upper hearth deck (y = 18..19)
  fillBox(g, 62, 18, 14, 88, 19, 38, P.oakWarm);
  // Front-left timber work apron for grinding wheel mount (x: 62..76, y: 19..31, z: 30..38)
  fillBox(g, 62, 19, 30, 76, 30, 38, P.oakMid);
  fillBox(g, 62, 30, 30, 76, 31, 38, P.oakWarm);
  // Grinder axle yoke forks (supporting kinetic tinker_grinding_wheel at pivot [66.5, 36, 33.5])
  fillBox(g, 63, 32, 33, 64, 37, 34, P.ironForged, 'metal');
  fillBox(g, 69, 32, 33, 70, 37, 34, P.ironForged, 'metal');
  fillBox(g, 63, 32, 32, 70, 32, 35, P.ironDark, 'metal');
  // Small iron anvil horn & copper solder bars beside grinder (x: 71..75, y: 32..35, z: 31..37)
  fillBox(g, 72, 32, 32, 75, 34, 35, P.ironSteel, 'metal');
  fillBox(g, 71, 32, 36, 75, 33, 37, P.copperBright, 'metal');

  // Blue-brick & clay-lined miniature charcoal tin-melting furnace (小型青砖熔锡炭炉)
  for (let y = 20; y <= 40; y++) {
    for (let z = 15; z <= 29; z++) {
      for (let x = 63; x <= 77; x++) {
        const dx = x - 70;
        const dz = z - 22;
        const dist2 = dx * dx + dz * dz;
        if (dist2 <= 52) {
          const isMortar = y % 3 === 0 && (x + z) % 2 === 0;
          const isDark = (x + y + z) % 3 === 0;
          const col = isMortar ? P.brickMortar : isDark ? P.brickDark : P.brickBlue;
          setV(g, x, y, z, col);
        }
      }
    }
  }
  // Forged iron tension bands circling the brick furnace
  for (const by of [24, 31, 38]) {
    for (let z = 15; z <= 29; z++) {
      for (let x = 63; x <= 77; x++) {
        const dx = x - 70;
        const dz = z - 22;
        const dist2 = dx * dx + dz * dz;
        if (dist2 >= 40 && dist2 <= 55) {
          setV(g, x, by, z, P.ironDark, 'metal');
        }
      }
    }
  }
  // Hollow upper fire-pot hearth cavity (y = 35..41)
  fillCylY(g, 70, 22, 35, 41, 4.6, P.sootBlack);
  clearBox(g, 67, 37, 19, 73, 41, 25);
  // Clay-lined furnace lip
  for (let z = 17; z <= 27; z++) {
    for (let x = 65; x <= 75; x++) {
      const dx = x - 70;
      const dz = z - 22;
      const d2 = dx * dx + dz * dz;
      if (d2 >= 18 && d2 <= 36) {
        setV(g, x, 41, z, P.clayLining);
      }
    }
  }

  // Glowing red-orange charcoal embers inside furnace mouth (emissive_glow >= 5x4x5)
  fillBox(g, 67, 36, 19, 73, 39, 25, P.emberCore, 'emissive_glow');
  fillBox(g, 68, 39, 20, 72, 40, 24, P.emberHot, 'emissive_glow');
  // Front-bottom ash draft vent slit with glowing coals visible from front (+Z)
  clearBox(g, 68, 21, 27, 72, 25, 30);
  fillBox(g, 68, 21, 26, 72, 24, 28, P.emberCore, 'emissive_glow');
  fillBox(g, 69, 22, 27, 71, 23, 28, P.emberHot, 'emissive_glow');
  setV(g, 69, 22, 29, P.ironDark, 'metal');
  setV(g, 71, 22, 29, P.ironDark, 'metal');
  setV(g, 69, 24, 29, P.ironDark, 'metal');
  setV(g, 71, 24, 29, P.ironDark, 'metal');

  // Cast-iron tin-melting ladle / crucible resting across furnace rim (熔锡铁勺)
  fillBox(g, 67, 41, 20, 73, 43, 24, P.ironDark, 'metal');
  clearBox(g, 68, 42, 21, 72, 43, 23);
  fillBox(g, 68, 42, 21, 72, 42, 23, P.tinMolten, 'metal');
  setV(g, 70, 42, 22, P.emberHot, 'emissive_glow');
  fillBox(g, 73, 42, 22, 78, 42, 23, P.ironForged, 'metal');
  fillBox(g, 78, 42, 22, 80, 43, 23, P.oakWarm);

  // Hand-pulled wooden box bellows (手拉鼓风小风箱) at x: 78..87, y: 20..30, z: 17..35
  fillBox(g, 78, 20, 17, 87, 30, 35, P.bellowsWood);
  for (let bz = 19; bz <= 33; bz += 2) {
    fillBox(g, 87, 22, bz, 87, 28, bz, P.bellowsPleat);
    fillBox(g, 78, 22, bz, 78, 28, bz, P.bellowsPleat);
  }
  fillBox(g, 78, 20, 17, 87, 21, 18, P.ironDark, 'metal');
  fillBox(g, 78, 20, 34, 87, 21, 35, P.ironDark, 'metal');
  fillBox(g, 78, 29, 17, 87, 30, 18, P.ironDark, 'metal');
  fillBox(g, 78, 29, 34, 87, 30, 35, P.ironDark, 'metal');
  fillBox(g, 81, 30, 25, 84, 31, 27, P.ironForged, 'metal');
  // Forged iron blast tuyere pipe connecting bellows into furnace side
  fillBox(g, 75, 22, 21, 78, 25, 24, P.ironForged, 'metal');
  fillBox(g, 76, 23, 22, 77, 24, 23, P.brassWarm, 'metal');
}

function buildCarryingPoleCookwareAndLantern(g) {
  // Left chest suspension uprights: x = 14 & x = 31, y = 31..39, z = 25..26
  fillBox(g, 14, 31, 25, 15, 38, 26, P.ironForged, 'metal');
  fillBox(g, 31, 31, 25, 32, 38, 26, P.ironForged, 'metal');
  for (let i = 0; i <= 5; i++) {
    setV(g, 14, 32 + i, 20 + i, P.ropeHemp);
    setV(g, 14, 32 + i, 31 - i, P.ropeHemp);
    setV(g, 31, 32 + i, 20 + i, P.ropeHemp);
    setV(g, 31, 32 + i, 31 - i, P.ropeHemp);
  }

  // Right chest suspension uprights: x = 64 & x = 83
  fillBox(g, 64, 30, 25, 65, 38, 26, P.ironForged, 'metal');
  fillBox(g, 83, 30, 20, 84, 38, 21, P.ironForged, 'metal');
  fillBox(g, 83, 37, 21, 84, 38, 26, P.ironForged, 'metal');
  for (let i = 0; i <= 4; i++) {
    setV(g, 64, 31 + i, 29 - i, P.ropeHemp);
    setV(g, 83, 31 + i, 21 + i, P.ropeHemp);
  }

  // Central glossy seasoned carrying pole (油亮扁担): x = 11..86, y = 37..40, z = 24..27
  for (let x = 11; x <= 86; x++) {
    const t = (x - 48.5) / 37.5;
    const archY = Math.round(39.4 - 1.5 * t * t);
    fillBox(g, x, archY, 24, x, archY + 1, 27, P.poleGloss);
    setV(g, x, archY + 1, 25, P.poleHighlight);
    setV(g, x, archY + 1, 26, P.poleHighlight);
    if (x <= 13 || x >= 84) {
      fillBox(g, x, archY, 24, x, archY + 1, 27, P.ironDark, 'metal');
    } else if (x >= 44 && x <= 53) {
      fillBox(g, x, archY - 1, 24, x, archY, 27, P.leatherDark);
    }
  }
  for (const bx of [14, 31, 64, 83]) {
    fillBox(g, bx, 37, 24, bx + 1, 40, 27, P.ironDark, 'metal');
    setV(g, bx, 38, 27, P.brassWarm, 'metal');
  }

  // Hanging Hammered Copper Stewpot (悬挂红铜补丁锅) at x = 39..46, y = 21..38, z = 23..28
  fillBox(g, 42, 33, 25, 43, 38, 26, P.ironForged, 'metal');
  fillBox(g, 40, 31, 25, 45, 32, 26, P.ironSteel, 'metal');
  fillBox(g, 39, 28, 25, 40, 31, 26, P.ironSteel, 'metal');
  fillBox(g, 45, 28, 25, 46, 31, 26, P.ironSteel, 'metal');
  fillCylY(g, 42.5, 25.5, 21, 28, 3.6, P.copperRich, 'metal');
  clearBox(g, 41, 25, 24, 44, 28, 27);
  fillBox(g, 40, 28, 23, 45, 28, 23, P.copperBright, 'metal');
  fillBox(g, 40, 28, 28, 45, 28, 28, P.copperBright, 'metal');
  // Bright brass riveted repair patch on front belly of copper pot
  fillBox(g, 41, 23, 29, 44, 25, 29, P.brassBright, 'metal');
  setV(g, 41, 23, 29, P.copperRich, 'metal');
  setV(g, 44, 25, 29, P.copperRich, 'metal');

  // Hanging Cast-Iron Skillet / Wok (悬挂铸铁补丁锅) at x = 50..58, y = 20..38, z = 23..28
  fillBox(g, 54, 33, 25, 55, 38, 26, P.ironForged, 'metal');
  fillBox(g, 54, 29, 25, 55, 33, 26, P.ironDark, 'metal');
  for (let y = 20; y <= 29; y++) {
    for (let x = 50; x <= 58; x++) {
      const dx = x - 54;
      const dy = y - 24.5;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 18) {
        const zDepth = d2 <= 9 ? 24 : 25;
        fillBox(g, x, y, zDepth, x, y, 26, P.ironDark, 'metal');
        if (d2 >= 12) {
          setV(g, x, y, 27, P.ironForged, 'metal');
        }
      }
    }
  }
  fillBox(g, 53, 23, 24, 55, 25, 24, P.copperBright, 'metal');
  fillBox(g, 53, 23, 27, 55, 25, 27, P.copperBright, 'metal');

  // Cobbler's Low Wooden Stool (匠人矮木凳) in front-center: x = 41..55, y = 0..17, z = 36..46
  const stoolLegs = [
    [42, 37, 43, 38],
    [53, 37, 52, 38],
    [42, 45, 43, 44],
    [53, 45, 52, 44],
  ];
  for (const [bx, bz, tx, tz] of stoolLegs) {
    for (let y = 0; y <= 15; y++) {
      const lx = y < 8 ? bx : tx;
      const lz = y < 8 ? bz : tz;
      fillBox(g, lx, y, lz, lx + 1, y, lz + 1, P.oakDark);
    }
  }
  fillBox(g, 43, 5, 37, 53, 6, 38, P.oakMid);
  fillBox(g, 43, 5, 44, 53, 6, 45, P.oakMid);
  fillBox(g, 42, 5, 38, 43, 6, 44, P.oakMid);
  fillBox(g, 53, 5, 38, 54, 6, 44, P.oakMid);
  fillBox(g, 41, 15, 36, 55, 16, 46, P.stoolSeat);
  fillBox(g, 42, 17, 37, 54, 17, 45, P.oakWarm);
  fillBox(g, 50, 18, 39, 53, 18, 43, P.leatherTan);
  fillBox(g, 44, 18, 38, 48, 18, 39, P.ironSteel, 'metal');

  // Upright Lantern Mast & Gooseneck Arm (挑杆灯架)
  fillBox(g, 33, 31, 24, 35, 81, 26, P.oakDark);
  for (const my of [36, 46, 58, 70, 80]) {
    fillBox(g, 33, my, 24, 35, my + 1, 26, P.ironForged, 'metal');
  }
  fillBox(g, 35, 80, 24, 49, 82, 26, P.ironDark, 'metal');
  fillBox(g, 48, 77, 24, 50, 81, 26, P.ironForged, 'metal');
  for (let i = 0; i <= 6; i++) {
    fillBox(g, 36 + i, 74 + i, 25, 37 + i, 74 + i, 25, P.ironForged, 'metal');
  }

  // Artisan Warm Windproof Storm Lantern (匠人暖光防风马灯) at x = 45..53, y = 62..77, z = 21..29
  fillBox(g, 48, 76, 24, 50, 77, 26, P.brassBright, 'metal');
  fillBox(g, 46, 74, 22, 52, 75, 28, P.brassWarm, 'metal');
  fillBox(g, 45, 73, 21, 53, 73, 29, P.ironDark, 'metal');
  for (const lx of [45, 53]) {
    for (const lz of [21, 29]) {
      fillBox(g, lx, 65, lz, lx, 72, lz, P.brassBright, 'metal');
    }
  }
  fillBox(g, 45, 64, 21, 53, 65, 29, P.brassWarm, 'metal');
  fillBox(g, 46, 62, 22, 52, 63, 28, P.copperRich, 'metal');
  fillBox(g, 48, 65, 24, 50, 66, 26, P.brassBright, 'metal');

  // Warm lantern flame core (emissive_glow, 4x5x4 voxels, clearly visible from front, back, left, right)
  fillBox(g, 47, 67, 23, 51, 71, 27, P.lanternFlame, 'emissive_glow');
  fillBox(g, 48, 68, 24, 50, 70, 26, P.lanternCore, 'emissive_glow');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.68,
    metalness: 0.24,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = r4(pos[i] - ox);
      pos[i + 1] = r4(pos[i + 1] - oy);
      pos[i + 2] = r4(pos[i + 2] - oz);
    }
    if (!buf.materialKey) buf.materialKey = 'standard';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildBellowsRockerGrid() {
  const sg = new VoxelCraftGrid(10, 18, 14, { voxelSizeMeters: VS });
  fillBox(sg, 3, 1, 6, 7, 3, 8, P.ironDark, 'metal');
  fillBox(sg, 2, 2, 7, 8, 2, 7, P.brassBright, 'metal');
  fillBox(sg, 4, 3, 6, 6, 14, 8, P.oakWarm);
  fillBox(sg, 4, 7, 6, 6, 8, 8, P.ironForged, 'metal');
  fillBox(sg, 3, 14, 6, 7, 16, 12, P.poleGloss);
  fillBox(sg, 3, 15, 11, 7, 15, 12, P.brassWarm, 'metal');
  return sg;
}

function buildGrindingWheelGrid() {
  const sg = new VoxelCraftGrid(10, 12, 12, { voxelSizeMeters: VS });
  fillBox(sg, 1, 6, 6, 9, 6, 6, P.ironSteel, 'metal');
  for (let y = 1; y <= 11; y++) {
    for (let z = 1; z <= 11; z++) {
      const dy = y - 6;
      const dz = z - 6;
      const d2 = dy * dy + dz * dz;
      if (d2 <= 21) {
        const col = d2 <= 4 ? P.ironDark : d2 >= 14 ? P.whetRim : P.whetstone;
        fillBox(sg, 4, y, z, 6, y, z, col, d2 <= 4 ? 'metal' : undefined);
      }
    }
  }
  fillBox(sg, 3, 5, 5, 3, 7, 7, P.brassWarm, 'metal');
  fillBox(sg, 7, 5, 5, 7, 7, 7, P.brassWarm, 'metal');
  fillBox(sg, 8, 6, 6, 8, 9, 6, P.ironForged, 'metal');
  fillBox(sg, 8, 9, 6, 9, 9, 6, P.oakWarm);
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildLeftCobblerChest(g);
  buildRightTinkerChestAndFurnace(g);
  buildCarryingPoleCookwareAndLantern(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // Four translucent storm-lantern glass panes enclosing the warm flame core
  const lanternCenterY = toY(69);
  const lanternH = r4(7.6 * VS);
  const lanternW = r4(7.2 * VS);
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'lantern_glass_front',
      position: Object.freeze([toX(49), lanternCenterY, toZ(29.1)]),
      size: Object.freeze([lanternW, lanternH]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'lantern_glass_back',
      position: Object.freeze([toX(49), lanternCenterY, toZ(20.9)]),
      size: Object.freeze([lanternW, lanternH]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'lantern_glass_left',
      position: Object.freeze([toX(44.9), lanternCenterY, toZ(25)]),
      size: Object.freeze([lanternW, lanternH]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'lantern_glass_right',
      position: Object.freeze([toX(53.1), lanternCenterY, toZ(25)]),
      size: Object.freeze([lanternW, lanternH]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
  ]);

  const bellowsPivotObj = {
    x: toX(BELLOWS_PIVOT[0]),
    y: toY(BELLOWS_PIVOT[1]),
    z: toZ(BELLOWS_PIVOT[2]),
  };
  const grinderPivotObj = {
    x: toX(GRINDER_PIVOT[0]),
    y: toY(GRINDER_PIVOT[1]),
    z: toZ(GRINDER_PIVOT[2]),
  };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: Object.freeze([bellowsPivotObj.x, bellowsPivotObj.y, bellowsPivotObj.z]),
    }),
    Object.freeze({
      ...kineticParts[1],
      pivot: Object.freeze([grinderPivotObj.x, grinderPivotObj.y, grinderPivotObj.z]),
    }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.74,
    metalness: 0.18,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const bellowsNode = buildKineticSubNode(BELLOWS_NODE, buildBellowsRockerGrid(), bellowsPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'bottom',
    alignZ: 'center',
  });
  const grinderNode = buildKineticSubNode(GRINDER_NODE, buildGrindingWheelGrid(), grinderPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'center',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    bellowsNode,
    grinderNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === BELLOWS_NODE) return bellowsNode;
    if (targetName === GRINDER_NODE) return grinderNode;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
