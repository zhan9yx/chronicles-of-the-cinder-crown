/**
 * @file src/content/packs/cultures/pelagic_eight_isles/p3b_c3_pi_bld_palm_thatch_pearl_diver_lodge.js
 * Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Precision Upgrade:
 * `c3_pi_bld_palm_thatch_pearl_diver_lodge` - 棕榈茅顶采珠人小屋
 * (Palm-Thatch Pearl Diver Lodge).
 *
 * Upgraded Pelagic Eight Isles stilt lodge at VS = 0.0625m (S = 1.6):
 *  1. Preserves strict veranda cloth clearance (`position[1] + size[1] / 2 < beamY < roofUndersideY`),
 *     grounded obsidian-coral reef plinth (`groundOffsetY === 0`), elevated teak stilt deck,
 *     unobstructed South & East doorways, dry-carved coral-stone oyster pearl-washing basin,
 *     and NW coral-stone fish-grilling hearth with hollow vertical flue.
 *  2. Adds 6.25cm `ArchitecturalRelief` sculpting (`wallFrame`, `steppedPier`, `archRing`) with
 *     stepped coral-stone piers, carved ironwood entrance arches, deep shuttered window surrounds
 *     with bamboo mullions, exposed eave rafters, diagonal knee braces, and corbelled hearth chimney cap.
 *  3. Enhances `paint()` with coastal salt-damp & sun-warmed elevation weathering across all
 *     walls, thatch tiers, teak decks, and stonework.
 *  4. Preserves 100% of static exports & real separable `pearl_diver_shell_chime` kinetic submesh.
 */

// Pure-data math helpers replacing math-only three imports (cross-engine zero-three contract)
const _mkVec3 = (x = 0, y = 0, z = 0) => ({ x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }, clone() { return _mkVec3(this.x, this.y, this.z); }, add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }, sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }, multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }, length() { return Math.hypot(this.x, this.y, this.z); }, normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }, toArray() { return [this.x, this.y, this.z]; } });
function Vector3(x = 0, y = 0, z = 0) { return _mkVec3(x, y, z); }
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { return { x, y, z, order, set(nx, ny, nz, no) { this.x = nx; this.y = ny; this.z = nz; if (no) this.order = no; return this; } }; }
function Quaternion(x = 0, y = 0, z = 0, w = 1) { return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, setFromEuler(e) { const c1 = Math.cos(e.x / 2), c2 = Math.cos(e.y / 2), c3 = Math.cos(e.z / 2), s1 = Math.sin(e.x / 2), s2 = Math.sin(e.y / 2), s3 = Math.sin(e.z / 2); this.x = s1 * c2 * c3 + c1 * s2 * s3; this.y = c1 * s2 * c3 - s1 * c2 * s3; this.z = c1 * c2 * s3 + s1 * s2 * c3; this.w = c1 * c2 * c3 - s1 * s2 * s3; return this; }, setFromAxisAngle(axis, angle) { const half = angle * 0.5, s = Math.sin(half); this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(half); return this; }, toArray() { return [this.x, this.y, this.z, this.w]; } }; }
const MathUtils = Object.freeze({ clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp: (a, b, t) => a + (b - a) * t, degToRad: (d) => d * (Math.PI / 180), radToDeg: (r) => r * (180 / Math.PI) });
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_pi_bld_palm_thatch_pearl_diver_lodge';

const VS = 0.0625;
const S = 1.6;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(136); // 218 (13.625m)
const GRID_H = sc(104); // 166 (10.375m)
const GRID_D = sc(124); // 198 (12.375m)

const GRADE = 0;
const FLOOR1 = sc(4);  // 6 (0.375m)
const PLATE = sc(46);  // 74 (4.625m)
const RIDGE = sc(76);  // 122 (7.625m)

// Main lodge hull footprint
const A = sc(22);      // 35
const B = sc(102);     // 163
const C = sc(20);      // 32
const D = sc(84);      // 134
const MID_X = Math.floor((A + B) / 2); // 99
const MID_Z = Math.floor((C + D) / 2); // 83

// Wide unobstructed front veranda doorway
const DOOR_CX = sc(60); // 96
const DOOR_W = sc(20);  // 32 (2.00m)
const DOOR_H = sc(26);  // 42 (2.625m)

// Northwest coral-stone fish-grilling hearth & continuous vertical hollow flue
const HEARTH_CX = sc(32); // 51
const HEARTH_CZ = sc(30); // 48
const FLUE_TOP = sc(88);  // 141 (8.8125m)

// East-veranda dry-carved coral-stone live-oyster pearl-washing basin (zero baked water voxels)
const BASIN = Object.freeze({
  x0: sc(107),
  x1: sc(119),
  z0: sc(38),
  z1: sc(62),
  floorY: sc(5),
  rimY: sc(10),
});

// Real separable named movable child submesh: hanging mother-of-pearl shell wind chime
const CHIME_NODE = 'pearl_diver_shell_chime';
const CHIME_VX = sc(88);
const CHIME_VY = sc(28);
const CHIME_VZ = sc(104);

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const CHIME_PIVOT_WORLD = Object.freeze([
  toLocalX(CHIME_VX),
  toLocalY(CHIME_VY),
  toLocalZ(CHIME_VZ),
]);

const WATER_BASIN_DESC = Object.freeze({
  id: 'pelagic_coral_oyster_pearl_washing_basin',
  kind: 'dry_coral_oyster_basin',
  bakedWaterVoxels: 0,
  floorY: toLocalY(BASIN.floorY),
  rimY: toLocalY(BASIN.rimY),
  waterLevelY: toLocalY(BASIN.rimY - 2),
  centerMeters: Object.freeze([
    toLocalX(Math.floor((BASIN.x0 + BASIN.x1) * 0.5)),
    toLocalY(Math.floor((BASIN.floorY + BASIN.rimY) * 0.5)),
    toLocalZ(Math.floor((BASIN.z0 + BASIN.z1) * 0.5)),
  ]),
  boundsMeters: Object.freeze({
    minX: toLocalX(BASIN.x0 + 3),
    maxX: toLocalX(BASIN.x1 - 3),
    minY: toLocalY(BASIN.floorY),
    maxY: toLocalY(BASIN.rimY),
    minZ: toLocalZ(BASIN.z0 + 3),
    maxZ: toLocalZ(BASIN.z1 - 3),
  }),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'pearl_diver_fish_grilling_hearth',
      roomId: 'main_pearl_diver_hall',
      positionMeters: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLOOR1 + sc(3)), toLocalZ(HEARTH_CZ)]),
      flueExitMeters: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLUE_TOP), toLocalZ(HEARTH_CZ)]),
      throughFlue: true,
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor: FLOOR1,
  plate: PLATE,
  stories: 1,
  floors: 1,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 1,
  floors: 1,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1) * VS).toFixed(4)]),
  doorBaseY: toLocalY(FLOOR1),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: DOOR_CX,
    cellY: FLOOR1,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  waterBasins: Object.freeze([WATER_BASIN_DESC]),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_pearl_diver_hall',
      name: '采珠人主厅与L形挑廊',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR1),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '防潮柚木高脚地板与露兜叶编织墙',
        '西北珊瑚石烤鱼灶与直通屋顶竖向烟道',
        '巨砗磲珍珠陈列长凳与草编卧榻',
        '南向分珠长廊与东向干砌活蚝洗珠石槽',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '棕榈茅顶采珠人小屋',
  nameEn: 'Pearl-Bay Palm-Thatch Stilt Diver Lodge',
  lore: '坐落于珊瑚礁畔的八岛群岛采珠人高脚长屋，以黑曜珊瑚礁基座与椰棕铁木桩托起L形柚木挑廊，覆以层叠金黄棕榈茅草双坡顶与交叉脊角；檐廊横梁下悬垂海风轻拂的麻绳渔网与礁蓝遮阳布，东廊嵌干砌活蚝洗珠珊瑚石槽，室内设直通烟道烤鱼火塘与砗磲分珠台。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  culture: 'pelagic_eight_isles',
  buildingRole: 'pearl_diver_stilt_lodge',
  massingTopology: 'L_wing',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: WATER_BASIN_DESC,
  facilities: FACILITIES,
  tags: Object.freeze([
    'pelagic_eight_isles',
    'pearl_diver_lodge',
    'palm_thatch',
    'stilt_lodge',
    'L_wing',
    'p3b_rework',
  ]),
});

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({
      x: toLocalX(gx),
      y: toLocalY(gy),
      z: toLocalZ(gz),
    }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CHIME_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: CHIME_PIVOT_WORLD,
    amplitudeRad: 0.16,
    frequencyHz: 0.42,
    phaseRad: 0.4,
    description: 'Swinging mother-of-pearl shell and driftwood wind chime suspended beneath the South veranda eave beam.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pearl_lodge_front_door',
      kind: 'door_entry',
      label: '采珠人长屋南向主门',
      approachLocal: makePose(DOOR_CX, FLOOR1, sc(96), Math.PI),
      contactLocal: makePose(DOOR_CX, FLOOR1, D + 3, Math.PI),
      exitLocal: makePose(DOOR_CX, FLOOR1, D - sc(8), Math.PI),
    }),
    Object.freeze({
      id: 'sock_pearl_sorting_table',
      kind: 'workstation',
      label: '檐廊砗磲分珠台',
      approachLocal: makePose(sc(86), FLOOR1, sc(102), Math.PI),
      contactLocal: makePose(sc(86), FLOOR1 + sc(8), sc(95), Math.PI),
      exitLocal: makePose(sc(86), FLOOR1, sc(103), 0),
    }),
    Object.freeze({
      id: 'sock_pearl_washing_basin',
      kind: 'water_trough',
      label: '东廊活蚝洗珠珊瑚石槽',
      approachLocal: makePose(sc(105), FLOOR1, sc(50), Math.PI * 0.5),
      contactLocal: makePose(sc(113), FLOOR1 + sc(5), sc(50), Math.PI * 0.5),
      exitLocal: makePose(sc(105), FLOOR1, sc(54), -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_diver_sleeping_dais',
      kind: 'rest_platform',
      label: '露兜草编采珠人卧榻',
      approachLocal: makePose(sc(48), FLOOR1, sc(64), -Math.PI * 0.5),
      contactLocal: makePose(sc(36), FLOOR1 + sc(3), sc(64), -Math.PI * 0.5),
      exitLocal: makePose(sc(50), FLOOR1, sc(64), Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_tide_log_board',
      kind: 'notice_board',
      label: '潮汐采珠海图木牌',
      approachLocal: makePose(sc(42), FLOOR1, sc(92), Math.PI),
      contactLocal: makePose(sc(42), FLOOR1 + sc(14), D + 3, Math.PI),
      exitLocal: makePose(sc(42), FLOOR1, sc(94), 0),
    }),
    Object.freeze({
      id: 'sock_pearl_shell_chime',
      kind: 'chime_control',
      label: '檐下贝壳海风铃',
      part: CHIME_NODE,
      approachLocal: makePose(CHIME_VX, FLOOR1, CHIME_VZ - sc(6), 0),
      contactLocal: makePose(CHIME_VX, CHIME_VY, CHIME_VZ, 0),
      exitLocal: makePose(CHIME_VX, FLOOR1, CHIME_VZ - sc(8), Math.PI),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'front_lodge_door',
      kind: 'door',
      socket: 'sock_pearl_lodge_front_door',
      at: Object.freeze([toLocalX(DOOR_CX), toLocalY(FLOOR1), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'pearl_sorting_station',
      kind: 'station',
      domain: 'pearl_crafting',
      socket: 'sock_pearl_sorting_table',
      at: Object.freeze([toLocalX(sc(86)), toLocalY(FLOOR1 + sc(9)), toLocalZ(sc(95))]),
    }),
    Object.freeze({
      id: 'pearl_washing_basin',
      kind: 'water',
      socket: 'sock_pearl_washing_basin',
      at: Object.freeze([toLocalX(sc(113)), toLocalY(BASIN.rimY), toLocalZ(sc(50))]),
    }),
    Object.freeze({
      id: 'diver_hammock_rest',
      kind: 'rest',
      socket: 'sock_diver_sleeping_dais',
      at: Object.freeze([toLocalX(sc(36)), toLocalY(FLOOR1 + sc(4)), toLocalZ(sc(64))]),
    }),
    Object.freeze({
      id: 'tide_log_board',
      kind: 'text',
      socket: 'sock_tide_log_board',
      at: Object.freeze([toLocalX(sc(42)), toLocalY(FLOOR1 + sc(14)), toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'shell_chime_control',
      kind: 'control',
      node: CHIME_NODE,
      socket: 'sock_pearl_shell_chime',
      at: CHIME_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  reefObsidian: 0x353e45,
  coralStoneA: 0xd6ceb8,
  coralStoneB: 0xc5bca5,
  ironwoodDark: 0x452d18,
  palmStilt: 0x5c3e24,
  teakDeck: 0x875a38,
  pandanusA: 0xcab282,
  pandanusB: 0xbaa170,
  bambooPole: 0xa89259,
  thatchGold: 0xc29342,
  thatchWarm: 0xad7f34,
  thatchDark: 0x8c6427,
  lagoonTeal: 0x228476,
  hibiscusCoral: 0xd9525e,
  netHemp: 0xc7b187,
  clamShell: 0xefe8dc,
  brassRing: 0xc99c42,
  pearlGlow: 0x7ef2e2,
  lanternWarm: 0xffc65c,
  hearthEmber: 0xff7024,
});

function tintHex(hex, dr, dg, db) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + dr));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + dg));
  const b = Math.max(0, Math.min(255, (hex & 255) + db));
  return (r << 16) | (g << 8) | b;
}

function weathered(fn) {
  return (x, y, z) => {
    const c = fn(x, y, z);
    if (y <= FLOOR1 + 4) return tintHex(shadeColorHex(c, 0.89), -3, 2, 4);
    if (y <= FLOOR1 + 16) return tintHex(shadeColorHex(c, 0.95), -2, 2, 2);
    if (y >= PLATE - 8 && y <= PLATE) return tintHex(shadeColorHex(c, 0.91), 3, 1, -2);
    if (y >= PLATE + 24) return tintHex(shadeColorHex(c, 1.03), 4, 2, -2);
    return c;
  };
}

function buildShellChimeGrid() {
  const cg = new VoxelCraftGrid(sc(8), sc(12), sc(8), { voxelSizeMeters: VS });
  const woodMat = paint('timber', PAL.ironwoodDark);
  const bambooMat = paint('timber', PAL.bambooPole);
  const shellMat = paint('plaster', PAL.clamShell);
  const tealMat = paint('silk', PAL.lagoonTeal);
  const brassMat = paint('metal', PAL.brassRing);

  cg.box(sc(3), sc(10), sc(3), sc(4), sc(12) - 1, sc(4), brassMat);
  cg.box(sc(1), sc(9), sc(3), sc(6), sc(9) + 1, sc(4), woodMat);
  cg.box(sc(3), sc(9), sc(1), sc(4), sc(9) + 1, sc(6), woodMat);
  cg.box(sc(1), sc(4), sc(3), sc(1) + 1, sc(8), sc(4), bambooMat);
  cg.box(sc(1), sc(2), sc(3), sc(2), sc(4), sc(4), shellMat);
  cg.box(sc(6), sc(5), sc(3), sc(6) + 1, sc(8), sc(4), bambooMat);
  cg.box(sc(5), sc(3), sc(3), sc(6), sc(5), sc(4), tealMat);
  cg.box(sc(3), sc(3), sc(1), sc(4), sc(8), sc(1) + 1, bambooMat);
  cg.box(sc(3), sc(1), sc(1), sc(4), sc(3), sc(2), shellMat);
  cg.box(sc(3), sc(4), sc(6), sc(4), sc(8), sc(6) + 1, bambooMat);
  cg.box(sc(3), sc(2), sc(5), sc(4), sc(4), sc(6), shellMat);
  return cg;
}

function carveTropicalWindowNS(g, cx, y0, y1, wallZ, outDir, mats) {
  const hw = sc(4);
  g.clearBox(cx - hw, y0, wallZ - 3, cx + hw, y1, wallZ + 3);
  g.box(cx - hw - 2, y0 - 2, wallZ - 1, cx + hw + 2, y0 - 1, wallZ + outDir * 3, mats.ironwood);
  g.box(cx - hw - 2, y1 + 1, wallZ - 1, cx + hw + 2, y1 + 2, wallZ + outDir * 3, mats.ironwood);
  // Bamboo center mullion & crossbar
  g.box(cx, y0, wallZ, cx, y1, wallZ, mats.bamboo);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(cx - hw, my, wallZ, cx + hw, my, wallZ, mats.bamboo);
  // Open lagoon-teal wooden shutters flanking the window + hibiscus sill box
  g.box(cx - hw - 5, y0, wallZ + outDir * 2, cx - hw - 2, y1, wallZ + outDir * 2, mats.teal);
  g.box(cx + hw + 2, y0, wallZ + outDir * 2, cx + hw + 5, y1, wallZ + outDir * 2, mats.teal);
  g.box(cx - hw, y0 - 3, wallZ + outDir, cx + hw, y0 - 1, wallZ + outDir * 3, mats.hibiscus);
}

function carveTropicalWindowEW(g, wallX, y0, y1, cz, outDir, mats) {
  const hw = sc(4);
  g.clearBox(wallX - 3, y0, cz - hw, wallX + 3, y1, cz + hw);
  g.box(wallX - 1, y0 - 2, cz - hw - 2, wallX + outDir * 3, y0 - 1, cz + hw + 2, mats.ironwood);
  g.box(wallX - 1, y1 + 1, cz - hw - 2, wallX + outDir * 3, y1 + 2, cz + hw + 2, mats.ironwood);
  g.box(wallX, y0, cz, wallX, y1, cz, mats.bamboo);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(wallX, my, cz - hw, wallX, my, cz + hw, mats.bamboo);
  g.box(wallX + outDir * 2, y0, cz - hw - 5, wallX + outDir * 2, y1, cz - hw - 2, mats.teal);
  g.box(wallX + outDir * 2, y0, cz + hw + 2, wallX + outDir * 2, y1, cz + hw + 5, mats.teal);
}

function buildPearlDiverLodgeVoxels() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const mats = {
    reef: weathered(paint('ashlar', PAL.reefObsidian)),
    coralA: weathered(paint('ashlar', PAL.coralStoneA)),
    coralB: weathered(paint('ashlar', PAL.coralStoneB)),
    ironwood: weathered(paint('timber', PAL.ironwoodDark)),
    palm: weathered(paint('timber', PAL.palmStilt)),
    teak: weathered(paint('timber', PAL.teakDeck)),
    pandanusA: weathered(paint('plaster', PAL.pandanusA)),
    pandanusB: weathered(paint('plaster', PAL.pandanusB)),
    bamboo: weathered(paint('timber', PAL.bambooPole)),
    thatchGold: weathered(paint('thatch', PAL.thatchGold)),
    thatchWarm: weathered(paint('thatch', PAL.thatchWarm)),
    thatchDark: weathered(paint('thatch', PAL.thatchDark)),
    teal: weathered(paint('timber', PAL.lagoonTeal)),
    hibiscus: weathered(paint('plaster', PAL.hibiscusCoral)),
    hemp: weathered(paint('silk', PAL.netHemp)),
    clam: weathered(paint('plaster', PAL.clamShell)),
    brass: weathered(paint('metal', PAL.brassRing)),
  };

  // =========================================================================
  // 1. GROUNDED REEF-CORAL PLINTH, COCONUT-PALM STILTS & L-WING TEAK DECK
  // =========================================================================
  const VER_X1 = sc(122);
  const VER_Z1 = sc(107);
  g.box(A - 3, GRADE, C - 3, B + 3, FLOOR1 - 1, D + 3, mats.reef);
  g.box(A - 3, GRADE, D + 1, VER_X1, FLOOR1 - 1, VER_Z1, mats.reef);
  g.box(B + 1, GRADE, sc(26), VER_X1, FLOOR1 - 1, D, mats.reef);

  // Perimeter coconut-palm stilt pilings anchored into reef plinth
  for (let px = A - 3; px <= VER_X1; px += sc(16)) {
    g.box(px - 2, GRADE, sc(106), px + 2, FLOOR1, sc(108), mats.ironwood);
    if (px <= B + 3) {
      g.box(px - 2, GRADE, C - 4, px + 2, FLOOR1, C - 1, mats.ironwood);
    }
  }
  for (let pz = sc(28); pz <= sc(104); pz += sc(16)) {
    g.box(A - 4, GRADE, pz - 2, A - 1, FLOOR1, pz + 2, mats.ironwood);
    g.box(sc(121), GRADE, pz - 2, sc(123), FLOOR1, pz + 2, mats.ironwood);
  }

  // Elevated moisture-proof teak-plank deck across main hall & L-wing verandas
  g.box(A - 2, FLOOR1, C - 2, B + 2, FLOOR1, D + 2, mats.teak);
  g.box(A - 2, FLOOR1, D + 1, sc(121), FLOOR1, sc(106), mats.teak);
  g.box(B + 1, FLOOR1, sc(27), sc(121), FLOOR1, D + 2, mats.teak);

  // Continuous grounded 3-step South entry stair descending from veranda
  g.box(sc(50), GRADE, sc(107), sc(72), 4, sc(109), mats.teak);
  g.box(sc(50), GRADE, sc(110), sc(72), 2, sc(112), mats.teak);
  for (const bx of [sc(49), sc(73)]) {
    g.box(bx - 2, GRADE, sc(106), bx + 2, FLOOR1 + sc(12), sc(108), mats.ironwood);
    g.box(bx - 1, FLOOR1 + sc(13), sc(107) - 1, bx + 1, FLOOR1 + sc(14), sc(107) + 1, PAL.pearlGlow, 'emissive_lamp');
  }

  // Dry-carved coral-stone live-oyster pearl-washing basin on East veranda (ZERO baked water voxels)
  g.box(BASIN.x0, FLOOR1 + 1, BASIN.z0, BASIN.x1, BASIN.rimY, BASIN.z1, mats.coralA);
  g.box(BASIN.x0, BASIN.rimY, BASIN.z0, BASIN.x1, BASIN.rimY, BASIN.z1, mats.ironwood);
  g.clearBox(BASIN.x0 + 3, BASIN.floorY + 1, BASIN.z0 + 3, BASIN.x1 - 3, BASIN.rimY + 4, BASIN.z1 - 3);
  g.box(BASIN.x0 + 3, BASIN.floorY, BASIN.z0 + 3, BASIN.x1 - 3, BASIN.floorY, BASIN.z1 - 3, mats.reef);
  g.box(BASIN.x0 - 2, BASIN.rimY + 1, sc(49), BASIN.x0 + 3, BASIN.rimY + 2, sc(51), mats.bamboo);
  g.box(BASIN.x1 - 5, BASIN.floorY, sc(49), BASIN.x1 - 3, BASIN.floorY, sc(51), mats.brass);

  // South-East Veranda Mother-of-Pearl & Giant Clam Shell Sorting Table
  const TBL_X = sc(86);
  const TBL_Z = sc(95);
  g.box(TBL_X - sc(7), FLOOR1 + 1, TBL_Z - sc(3), TBL_X - sc(6), FLOOR1 + sc(7), TBL_Z + sc(3), mats.ironwood);
  g.box(TBL_X + sc(6), FLOOR1 + 1, TBL_Z - sc(3), TBL_X + sc(7), FLOOR1 + sc(7), TBL_Z + sc(3), mats.ironwood);
  g.box(TBL_X - sc(9), FLOOR1 + sc(8), TBL_Z - sc(4), TBL_X + sc(9), FLOOR1 + sc(8) + 1, TBL_Z + sc(4), mats.teak);
  g.box(TBL_X - sc(6), FLOOR1 + sc(9) + 1, TBL_Z - sc(2), TBL_X - sc(2), FLOOR1 + sc(9) + 1, TBL_Z + sc(2), mats.clam);
  g.box(TBL_X + sc(2), FLOOR1 + sc(9) + 1, TBL_Z - sc(2), TBL_X + sc(6), FLOOR1 + sc(9) + 1, TBL_Z + sc(2), mats.clam);
  g.box(TBL_X - sc(4), FLOOR1 + sc(10) + 1, TBL_Z, TBL_X - sc(4) + 1, FLOOR1 + sc(10) + 2, TBL_Z + 1, PAL.pearlGlow, 'emissive_lamp');
  g.box(TBL_X + sc(4), FLOOR1 + sc(10) + 1, TBL_Z, TBL_X + sc(4) + 1, FLOOR1 + sc(10) + 2, TBL_Z + 1, PAL.pearlGlow, 'emissive_lamp');

  // =========================================================================
  // 2. WOVEN PANDANUS WALLS, ARCHITECTURAL RELIEF, UNOBSTRUCTED DOORWAYS
  // =========================================================================
  g.box(A, FLOOR1 + 1, C, B, FLOOR1 + sc(11), D, mats.coralA);
  g.box(A, FLOOR1 + sc(12), C, B, PLATE, D, mats.pandanusA);
  g.clearBox(A + 5, FLOOR1 + 1, C + 5, B - 5, PLATE + 2, D - 5);

  // Horizontal ironwood tie-beams & stepped coral-stone corner framing piers
  const stampS = wallFrame(g, 'front', D);
  const stampN = wallFrame(g, 'rear', C);
  const stampW = wallFrame(g, 'left', A);
  const stampE = wallFrame(g, 'right', B);

  for (const bandY of [FLOOR1 + sc(11), FLOOR1 + sc(28), PLATE - 3]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 1, mats.ironwood);
    g.box(A - 2, bandY, D - 1, B + 2, bandY + 2, D + 2, mats.ironwood);
    g.box(A - 2, bandY, C - 2, A + 1, bandY + 2, D + 2, mats.ironwood);
    g.box(B - 1, bandY, C - 2, B + 2, bandY + 2, D + 2, mats.ironwood);
  }
  for (const px of [A + 1, A + sc(24), B - sc(24), B - 1]) {
    steppedPier(stampS, { center: px, base: FLOOR1, spring: FLOOR1 + sc(14), half: 3, stone: mats.coralB, trim: mats.coralA });
    steppedPier(stampN, { center: px, base: FLOOR1, spring: FLOOR1 + sc(14), half: 3, stone: mats.coralB, trim: mats.coralA });
    g.box(px - 2, FLOOR1 + 1, D - 1, px + 2, PLATE, D + 2, mats.palm);
    g.box(px - 2, FLOOR1 + 1, C - 2, px + 2, PLATE, C + 1, mats.palm);
  }
  for (const pz of [C + 1, MID_Z, D - 1]) {
    steppedPier(stampW, { center: pz, base: FLOOR1, spring: FLOOR1 + sc(14), half: 3, stone: mats.coralB, trim: mats.coralA });
    steppedPier(stampE, { center: pz, base: FLOOR1, spring: FLOOR1 + sc(14), half: 3, stone: mats.coralB, trim: mats.coralA });
    g.box(A - 2, FLOOR1 + 1, pz - 2, A + 1, PLATE, pz + 2, mats.palm);
    g.box(B - 1, FLOOR1 + 1, pz - 2, B + 2, PLATE, pz + 2, mats.palm);
  }

  // Wide unobstructed South front doorway with carved ironwood arch ring (zero glass in passage)
  const doorX0 = DOOR_CX - Math.floor(DOOR_W / 2);
  const doorX1 = doorX0 + DOOR_W - 1;
  archRing(stampS, {
    center: DOOR_CX,
    spring: FLOOR1 + DOOR_H - 10,
    radius: Math.floor(DOOR_W / 2) + 2,
    thickness: 4,
    depth: 3,
    stone: mats.ironwood,
    joint: mats.palm,
    key: mats.coralA,
  });
  g.clearBox(doorX0, FLOOR1 + 1, D - 6, doorX1, FLOOR1 + DOOR_H, D + 6);
  g.box(doorX0 - 3, FLOOR1 + 1, D - 1, doorX0 - 1, FLOOR1 + DOOR_H + 2, D + 3, mats.ironwood);
  g.box(doorX1 + 1, FLOOR1 + 1, D - 1, doorX1 + 3, FLOOR1 + DOOR_H + 2, D + 3, mats.ironwood);
  g.box(doorX0 - 3, FLOOR1 + DOOR_H + 1, D - 1, doorX1 + 3, FLOOR1 + DOOR_H + 3, D + 3, mats.ironwood);

  // Carved driftwood tide-log board beside main entrance
  g.box(sc(38), FLOOR1 + sc(10), D + 2, sc(46), FLOOR1 + sc(18), D + 2, mats.ironwood);
  g.box(sc(39), FLOOR1 + sc(11), D + 3, sc(45), FLOOR1 + sc(17), D + 3, mats.pandanusB);

  // Secondary East veranda doorway with ironwood arch ring (zero glass in passage)
  const eastDoorZ0 = sc(63);
  const eastDoorZ1 = sc(78);
  const eastDoorCZ = Math.floor((eastDoorZ0 + eastDoorZ1) * 0.5);
  archRing(stampE, {
    center: eastDoorCZ,
    spring: FLOOR1 + sc(17),
    radius: Math.floor((eastDoorZ1 - eastDoorZ0) * 0.5) + 2,
    thickness: 3,
    depth: 2,
    stone: mats.ironwood,
    joint: mats.palm,
    key: mats.coralA,
  });
  g.clearBox(B - 6, FLOOR1 + 1, eastDoorZ0, B + 6, FLOOR1 + sc(24), eastDoorZ1);
  g.box(B - 1, FLOOR1 + sc(25), eastDoorZ0 - 2, B + 2, FLOOR1 + sc(26), eastDoorZ1 + 2, mats.ironwood);

  // Recessed tropical shuttered windows (6 panes, exact face normals, away from doorways)
  carveTropicalWindowNS(g, sc(33), FLOOR1 + sc(14), FLOOR1 + sc(26), D, 1, mats);
  carveTropicalWindowNS(g, sc(89), FLOOR1 + sc(14), FLOOR1 + sc(26), D, 1, mats);
  carveTropicalWindowNS(g, sc(38), FLOOR1 + sc(14), FLOOR1 + sc(26), C, -1, mats);
  carveTropicalWindowNS(g, sc(86), FLOOR1 + sc(14), FLOOR1 + sc(26), C, -1, mats);
  carveTropicalWindowEW(g, A, FLOOR1 + sc(14), FLOOR1 + sc(26), sc(62), -1, mats);
  carveTropicalWindowEW(g, B, FLOOR1 + sc(14), FLOOR1 + sc(26), sc(40), 1, mats);

  // West Diver-Gear & Canoe-Repair Lean-To Shed
  g.box(sc(10), GRADE, sc(34), A - 1, FLOOR1 - 1, sc(78), mats.reef);
  g.box(sc(10), FLOOR1, sc(34), A - 1, FLOOR1, sc(78), mats.teak);
  for (const sz of [sc(36), sc(56), sc(76)]) {
    g.box(sc(11), FLOOR1 + 1, sz - 2, sc(12) + 1, sc(28), sz + 2, mats.ironwood);
  }
  for (let x = sc(9); x <= A; x += 1) {
    const ry = sc(28) + Math.round(((x - sc(9)) / Math.max(1, A - sc(9))) * sc(8));
    g.box(x, ry, sc(33), x, ry + 2, sc(79), x % 5 === 0 ? mats.thatchDark : mats.thatchWarm);
  }
  g.box(sc(14), FLOOR1 + 1, sc(40), sc(19), FLOOR1 + sc(8), sc(52), mats.hemp);
  g.box(sc(14), FLOOR1 + 1, sc(60), sc(19), FLOOR1 + sc(7), sc(72), mats.bamboo);

  // North Sea-Breeze Covered Porch
  g.box(sc(38), GRADE, sc(10), sc(86), FLOOR1 - 1, C - 1, mats.reef);
  g.box(sc(38), FLOOR1, sc(10), sc(86), FLOOR1, C - 1, mats.teak);
  for (const px of [sc(40), sc(56), sc(68), sc(84)]) {
    g.box(px, FLOOR1 + 1, sc(11), px + 2, sc(28), sc(12) + 1, mats.ironwood);
  }
  g.box(sc(40), FLOOR1 + sc(6), sc(12), sc(84), FLOOR1 + sc(7), sc(12) + 1, mats.bamboo);
  g.box(sc(40), sc(27), sc(12), sc(84), sc(27), sc(12) + 1, mats.bamboo);
  for (let z = sc(9); z <= C; z += 1) {
    const ry = sc(28) + Math.round(((z - sc(9)) / Math.max(1, C - sc(9))) * sc(8));
    g.box(sc(37), ry, z, sc(87), ry + 2, z, z % 5 === 0 ? mats.thatchDark : mats.thatchWarm);
  }

  // Northwest Coral-Stone Fish-Grilling Hearth & True Unobstructed Vertical Hollow Flue
  g.box(HEARTH_CX - 6, FLOOR1 + 1, HEARTH_CZ - 6, HEARTH_CX + 6, FLUE_TOP, HEARTH_CZ + 6, mats.coralA);
  g.clearBox(HEARTH_CX - 3, FLOOR1 + 3, HEARTH_CZ - 2, HEARTH_CX + 3, FLOOR1 + sc(10), HEARTH_CZ + 8);
  g.box(HEARTH_CX - 2, FLOOR1 + 3, HEARTH_CZ - 2, HEARTH_CX + 2, FLOOR1 + 5, HEARTH_CZ + 2, PAL.hearthEmber, 'emissive_lamp');
  // Stepped coral-stone & ironwood chimney crown
  g.box(HEARTH_CX - 7, FLUE_TOP - 4, HEARTH_CZ - 7, HEARTH_CX + 7, FLUE_TOP - 3, HEARTH_CZ + 7, mats.coralB);
  g.box(HEARTH_CX - 8, FLUE_TOP - 2, HEARTH_CZ - 8, HEARTH_CX + 8, FLUE_TOP, HEARTH_CZ + 8, mats.ironwood);
  g.clearBox(HEARTH_CX - 2, FLOOR1 + sc(7), HEARTH_CZ - 2, HEARTH_CX + 2, FLUE_TOP + 4, HEARTH_CZ + 2);

  // =========================================================================
  // 3. L-WING VERANDA COLONNADE, STRICTLY UNDER-ROOF BAMBOO POLES & THATCH ROOF
  // =========================================================================
  const VER_EAVE_Y = sc(35); // 56 (3.50m)
  for (const vx of [A, sc(44), sc(78), B, sc(120)]) {
    g.box(vx - 2, FLOOR1 + 1, sc(104), vx + 2, VER_EAVE_Y, sc(105) + 1, mats.ironwood);
    // Coral-stone base collar & diagonal knee braces
    g.box(vx - 3, FLOOR1 + 1, sc(104) - 1, vx + 3, FLOOR1 + 4, sc(105) + 2, mats.coralB);
    g.box(vx - 1, VER_EAVE_Y - 5, sc(102), vx + 1, VER_EAVE_Y - 2, sc(104), mats.palm);
    if (vx === sc(44) || vx === sc(78) || vx === sc(120)) {
      g.box(vx - 1, sc(30), sc(103), vx + 1, sc(32), sc(103), PAL.pearlGlow, 'emissive_lamp');
    }
  }
  for (const vz of [sc(28), sc(46), sc(64), sc(84), sc(104)]) {
    g.box(sc(120), FLOOR1 + 1, vz - 2, sc(121) + 1, VER_EAVE_Y, vz + 2, mats.ironwood);
    g.box(sc(120) - 1, FLOOR1 + 1, vz - 3, sc(121) + 2, FLOOR1 + 4, vz + 3, mats.coralB);
  }
  // Veranda bamboo railings (leaving South entry stair opening clear)
  g.box(A, FLOOR1 + sc(6), sc(105), sc(49), FLOOR1 + sc(7), sc(105) + 1, mats.bamboo);
  g.box(sc(73), FLOOR1 + sc(6), sc(105), sc(120), FLOOR1 + sc(7), sc(105) + 1, mats.bamboo);
  g.box(sc(120), FLOOR1 + sc(6), sc(28), sc(120) + 1, FLOOR1 + sc(7), sc(104), mats.bamboo);

  // Horizontal veranda tie-beams & bamboo cloth-hanging poles strictly BELOW veranda roof underside
  // South veranda beam/pole at gy = sc(34) = 54 (y = 3.375m)
  g.box(A, sc(34), sc(104), sc(121), sc(34) + 1, sc(105) + 1, mats.bamboo);
  // East veranda net-drying bamboo poles at gy = sc(33) = 53 (y = 3.3125m)
  for (const nz of [sc(36), sc(52), sc(68)]) {
    g.box(B, sc(33), nz, sc(120), sc(33) + 1, nz + 1, mats.bamboo);
  }
  g.box(sc(120), sc(33), sc(28), sc(120) + 1, sc(33) + 1, sc(104), mats.bamboo);

  // Layered Stepped Golden Palm-Thatch Double-Pitched Main Roof (gy = PLATE..RIDGE)
  const roofH = RIDGE - PLATE; // 48
  const halfSpanZ = Math.floor((D - C) * 0.5) + 8; // 59
  for (let dy = 0; dy <= roofH; dy += 1) {
    const y = PLATE + dy;
    const tierStep = Math.floor(dy / 8) * 8;
    const t = dy / roofH;
    const baseInset = Math.round(t * halfSpanZ);
    const thatchKick = (dy - tierStep) < 3 ? -2 : 0;
    const z0 = MID_Z - halfSpanZ + baseInset + thatchKick;
    const z1 = MID_Z + halfSpanZ - baseInset - thatchKick;
    const tMat = dy % 8 === 0 ? mats.thatchDark : (dy % 3 === 0 ? mats.thatchGold : mats.thatchWarm);
    if (z0 <= z1) {
      g.box(A - 6, y, z0, B + 6, y, z0 + 5, tMat);
      g.box(A - 6, y, z1 - 5, B + 6, y, z1, tMat);
      if (z0 + 6 <= z1 - 6) {
        g.box(A, y, z0 + 6, A + 3, y, z1 - 6, dy % 8 === 0 ? mats.ironwood : mats.pandanusB);
        g.box(B - 3, y, z0 + 6, B, y, z1 - 6, dy % 8 === 0 ? mats.ironwood : mats.pandanusB);
      }
    }
  }
  // Exposed bamboo/ironwood eave rafters along North & South main eaves
  for (let rx = A - 4; rx <= B + 4; rx += 10) {
    g.box(rx, PLATE - 2, MID_Z - halfSpanZ, rx + 1, PLATE - 1, C, mats.bamboo);
    g.box(rx, PLATE - 2, D, rx + 1, PLATE - 1, MID_Z + halfSpanZ, mats.bamboo);
  }
  // Exposed ironwood ridge beam & iconic Pelagic crossed gable roof-horn finials
  g.box(A - 9, RIDGE + 1, MID_Z - 2, B + 9, RIDGE + 4, MID_Z + 2, mats.ironwood);
  for (const gx of [A - 8, B + 6]) {
    for (let h = 0; h < 13; h += 1) {
      g.box(gx, RIDGE + 3 + h, MID_Z - 2 - Math.floor(h * 0.6), gx + 2, RIDGE + 3 + h, MID_Z - Math.floor(h * 0.6), mats.ironwood);
      g.box(gx, RIDGE + 3 + h, MID_Z + Math.floor(h * 0.6), gx + 2, RIDGE + 3 + h, MID_Z + 2 + Math.floor(h * 0.6), mats.ironwood);
    }
  }

  // Sloped palm-thatch veranda canopy roofs over South (+Z) & East (+X) L-wing decks
  // South veranda canopy: z = D..sc(108) -> ry = sc(44)=70 down to sc(35)=56 (underside at z=104 is gy=58 = 3.625m!)
  const S_CAN_Z1 = sc(108);
  for (let z = D; z <= S_CAN_Z1; z += 1) {
    const t = (z - D) / Math.max(1, S_CAN_Z1 - D);
    const ry = sc(44) - Math.round(t * sc(9));
    g.box(A - 5, ry, z, sc(123), ry + 2, z, z % 5 === 0 ? mats.thatchDark : mats.thatchGold);
  }
  // East veranda canopy: x = B..sc(123) -> ry = sc(44) down to sc(35)
  const E_CAN_X1 = sc(123);
  for (let x = B; x <= E_CAN_X1; x += 1) {
    const t = (x - B) / Math.max(1, E_CAN_X1 - B);
    const ry = sc(44) - Math.round(t * sc(9));
    g.box(x, ry, sc(25), x, ry + 2, D + 3, x % 5 === 0 ? mats.thatchDark : mats.thatchGold);
  }

  // =========================================================================
  // 4. WALKABLE INTERIOR FURNISHINGS: CLAM DISPLAY BENCH & PANDANUS SLEEPING DAIS
  // =========================================================================
  const DISP_X = sc(76);
  const DISP_Z = sc(48);
  g.box(DISP_X - sc(9), FLOOR1 + 1, DISP_Z - sc(3), DISP_X + sc(9), FLOOR1 + sc(7), DISP_Z + sc(3), mats.palm);
  g.box(DISP_X - sc(10), FLOOR1 + sc(8), DISP_Z - sc(4), DISP_X + sc(10), FLOOR1 + sc(8) + 1, DISP_Z + sc(4), mats.teak);
  g.box(DISP_X - sc(6), FLOOR1 + sc(9) + 1, DISP_Z - sc(1), DISP_X - sc(2), FLOOR1 + sc(9) + 1, DISP_Z + sc(1), mats.clam);
  g.box(DISP_X + sc(2), FLOOR1 + sc(9) + 1, DISP_Z - sc(1), DISP_X + sc(6), FLOOR1 + sc(9) + 1, DISP_Z + sc(1), mats.clam);
  g.box(A + sc(6), FLOOR1 + 1, sc(56), A + sc(22), FLOOR1 + sc(3), sc(72), mats.pandanusA);
  g.box(A + sc(7), FLOOR1 + sc(4), sc(57), A + sc(21), FLOOR1 + sc(4) + 1, sc(61), mats.teal);

  // =========================================================================
  // 5. COMPLIANT GLASS PANES & STRICTLY UNDER-ROOF CLOTH PARTS (ZERO POKE-THROUGH!)
  // =========================================================================
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(sc(33)), toLocalY(FLOOR1 + sc(20)), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: PAL.lanternWarm, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(89)), toLocalY(FLOOR1 + sc(20)), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: PAL.lanternWarm, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(38)), toLocalY(FLOOR1 + sc(20)), toLocalZ(C)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: PAL.pearlGlow, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(86)), toLocalY(FLOOR1 + sc(20)), toLocalZ(C)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: PAL.pearlGlow, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(FLOOR1 + sc(20)), toLocalZ(sc(62))]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.lanternWarm, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(FLOOR1 + sc(20)), toLocalZ(sc(40))]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.pearlGlow, opacity: 0.36 }),
  ]);

  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(sc(33)), 2.65, toLocalZ(sc(104.5))]), size: Object.freeze([1.05, 1.4]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.netHemp, amplitude: 0.09, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(96)), 2.65, toLocalZ(sc(104.5))]), size: Object.freeze([1.05, 1.4]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.lagoonTeal, amplitude: 0.09, phase: 0.9 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(111)), 2.65, toLocalZ(sc(104.5))]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.hibiscusCoral, amplitude: 0.10, phase: 1.7 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(112)), 2.55, toLocalZ(sc(36))]), size: Object.freeze([1.05, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.netHemp, amplitude: 0.08, phase: 2.3 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(112)), 2.55, toLocalZ(sc(52))]), size: Object.freeze([1.05, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.lagoonTeal, amplitude: 0.08, phase: 3.1 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(112)), 2.55, toLocalZ(sc(68))]), size: Object.freeze([1.05, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.netHemp, amplitude: 0.08, phase: 3.9 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(120)), 2.55, toLocalZ(sc(78))]), size: Object.freeze([0.95, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.hibiscusCoral, amplitude: 0.10, phase: 4.5 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(48)), 2.10, toLocalZ(sc(12))]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]), pin: 'top', tint: PAL.lagoonTeal, amplitude: 0.08, phase: 5.1 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(76)), 2.10, toLocalZ(sc(12))]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]), pin: 'top', tint: PAL.netHemp, amplitude: 0.08, phase: 5.8 }),
  ]);

  return { g, glassPanes, clothParts };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildPearlDiverLodgeVoxels();
  const chimeGrid = buildShellChimeGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(chimeGrid, CHIME_NODE);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.12,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  const chimeHandle = buildCraftAssetHandle(CHIME_NODE, chimeGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = CHIME_PIVOT_WORLD;
  for (const buf of chimeHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const chimeGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: CHIME_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: chimeHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: CHIME_NODE,
      pivotLocal: CHIME_PIVOT_WORLD,
      bounds: chimeHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(chimeGroup);
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(name) {
        if (this.name === name) return this;
        for (const ch of this.children ?? []) {
          if (ch?.name === name) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(name);
            if (hit) return hit;
          }
        }
        return undefined;
      };
    }
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,8.875,10.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.6,"hz":4.15,"floorY":0,"ceiling":7.5438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"pelagic_coral_oyster_pearl_washing_basin","closedShell":true,"initialMass":0,"capacityL":220,"spillRimY":0.6875,"allowedKinds":["water"],"ports":[{"id":"pearl_basin_open_top","kind":"open_top","localPos":{"x":4.4375,"y":0.6875,"z":-0.75},"normal":{"x":0,"y":1,"z":0},"radiusM":0.4375},{"id":"pearl_basin_inlet","kind":"inlet","localPos":{"x":4,"y":0.75,"z":-0.75},"normal":{"x":1,"y":0,"z":0},"radiusM":0.08},{"id":"pearl_basin_outlet","kind":"outlet","localPos":{"x":4.875,"y":0.125,"z":-0.75},"normal":{"x":1,"y":0,"z":0},"radiusM":0.06}]}]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
