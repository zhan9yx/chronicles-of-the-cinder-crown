/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_lantern_gala_tavern.js
 * Unified Single Gold Version (Batch L2-Arch #51) - Lantern Gala Tavern:
 * `c9_blp_lantern_gala_tavern` (灯笼庆典酒馆 / Lantern Gala Tavern).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `fabric`, `silk`, `forged_metal`,
 *   `iron`, `brass`, `emissive_lamp`).
 * - Slope-ready solid 0.875m stone plinth (`GRADE = 14`, `ORIGIN_Y = -0.875m` with single-shift
 *   guard), two-story half-timbered gala tavern envelope, south two-story festival veranda with
 *   outrigger lantern beams & furled crimson/gold silk curtain rolls, octagonal rooftop lantern
 *   cupola, rear logistics staircase, west side-alley cask staging entrance, and true hollow-flue
 *   brick hearth chimney.
 * - Walkable 25-step even-aligned solid-cribbed oak staircase (`rise = 2, run = 3, width = 18`)
 *   inset `12` vox behind the east perimeter wall (`stairs.x = 174..191` vs `b = 204`) so all
 *   20 through-wall arched windows achieve `occludedGlassCount === 0`.
 * - Warm gala lanterns upgraded with grounded 6-connected iron suspension chains anchored cleanly
 *   into outrigger beams/soffits and 4-voxel tall framed luminous chambers (`capY - 4..capY - 1`).
 * - Separable canonical-material kinetic oscillating brass gala signboard (`gala_tavern_lantern_sign`,
 *   `mode: 'oscillate'`) suspended inside the front veranda east timber frame and registered via
 *   exact integer voxel offset to `ctx.inspectGrid`.
 * - Zero floating/dropped/shifted/declipped cloth across 5 brass-collared festival valances
 *   (`kind: 'awning'`, multiple-of-5 widths, headroom >= 2.6m) and 1 rooftop cupola spire pennant
 *   (`kind: 'bunting'`, `pin: 'left'`, `2x2` brass spire + 3 iron halyard rings, `0.00` pin gap,
 *   RGB <= 240), reconciled 7-socket / 7-port union (`storageProfile.slots === 12`), `roomKit`,
 *   and frozen 10-field `frontageSpec` on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_lantern_gala_tavern';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 0.875m slope-ready plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'gala_tavern_lantern_sign';

const PLAN = Object.freeze({
  a: 28,
  b: 204,
  c: 30,
  d: 172,
  treads: 25,
  stairRise: 2,
  stairRun: 3,
  stairWidth: 18,
  plate: 114,
  rise: 36,
  over: 5,
});

const PLAN_MID = Math.floor((PLAN.a + PLAN.b) / 2); // 116
const FLOOR2 = GRADE - 1 + PLAN.treads * PLAN.stairRise; // 63 (standing surface y = 64 -> +3.125m)
const STORY1_M = Number(((FLOOR2 + 1 - GRADE) * VS).toFixed(4)); // 3.125m
const STORY2_M = Number(((PLAN.plate - FLOOR2 - 1) * VS).toFixed(4)); // 3.125m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 11..212 (202 vox -> cx = 112), Z = 10..197 (188 vox -> cz = 104)
const NOM_CX = 112;
const NOM_CZ = 104;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

export const facadePlan = Object.freeze({
  a: PLAN.a,
  b: PLAN.b,
  c: PLAN.c,
  d: PLAN.d,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLAN.plate,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.625,
  depthM: 11.75,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'two_story_crimson_gold_festival_lantern_veranda_facade',
      planeCoordM: 5.875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.625,
      flushFace: false,
      cornerType: 'ashlar_quoin_and_oak_lantern_beam',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_logistics_staircase_and_hearth_chimney_facade',
      planeCoordM: -5.875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.625,
      flushFace: false,
      cornerType: 'ashlar_quoin_and_timber_post',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_side_alley_cask_staging_and_guiding_lantern_facade',
      planeCoordM: -6.3125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 11.75,
      flushFace: false,
      cornerType: 'ashlar_quoin_and_tile_canopy',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_half_timber_shuttered_tavern_facade',
      planeCoordM: 6.3125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 11.75,
      flushFace: false,
      cornerType: 'ashlar_quoin_and_oak_lantern_beam',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(31 * VS),
      clearHeightM: r4(45 * VS),
      localPos: Object.freeze([nomX(PLAN_MID), 0, nomZ(PLAN.d)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.3125, -5.875]),
    Object.freeze([6.3125, -5.875]),
    Object.freeze([6.3125, 5.875]),
    Object.freeze([-6.3125, 5.875]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'warm_rubble_tavern_plinth' }),
    Object.freeze({ zone: 'wainscot', materialKey: MAT_ASHLAR, surfaceKit: 'dressed_tavern_wainscot_ashlar' }),
    Object.freeze({ zone: 'half_timber_wall', materialKey: MAT_PLASTER, surfaceKit: 'warm_cream_tavern_plaster' }),
    Object.freeze({ zone: 'veranda_and_frame', materialKey: MAT_TIMBER, surfaceKit: 'dark_oak_gala_framing' }),
    Object.freeze({ zone: 'roof_and_cupola', materialKey: MAT_TILE, surfaceKit: 'crimson_glazed_festival_tile' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_gala_lantern_sign', kind: 'hanging_sign', side: 'front', localPos: Object.freeze([nomX(173.5), nomY(GRADE + 21), nomZ(191.5)]) }),
    Object.freeze({ id: 'fix_octagonal_cupola', kind: 'rooftop_lantern_cupola', side: 'roof', localPos: Object.freeze([nomX(PLAN_MID), nomY(162), nomZ(101)]) }),
    Object.freeze({ id: 'fix_alley_guiding_lantern', kind: 'outrigger_lantern', side: 'left', localPos: Object.freeze([nomX(13), nomY(GRADE + 38), nomZ(93)]) }),
    Object.freeze({ id: 'fix_rear_rigging_beam', kind: 'outrigger_lantern', side: 'rear', localPos: Object.freeze([nomX(155), nomY(FLOOR2 + 44), nomZ(PLAN.c - 6)]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'kingdom_morningstar',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  entryId,
  name: '灯笼庆典酒馆',
  nameZh: '灯笼庆典酒馆',
  nameEn: 'Lantern Gala Tavern',
  isW01: true,
  isHouse: true,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN.a, PLAN.b, PLAN.c, PLAN.d]),
  grade: GRADE,
  plate: PLAN.plate,
  treads: PLAN.treads,
  origin: Object.freeze([11, 10]),
  span: Object.freeze([202, 205, 188]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  doorW: 31 / 16,
  doorH: 45 / 16,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, STORY1_M]),
  rooms: Object.freeze([
    Object.freeze({ id: 'ground_hall', floor: 0, floorY: 0, bounds: Object.freeze([PLAN.a + 5, GRADE, PLAN.c + 5, PLAN.b - 5, FLOOR2 - 3, PLAN.d - 5]) }),
    Object.freeze({ id: 'upper_loft', floor: 1, floorY: STORY1_M, bounds: Object.freeze([PLAN.a + 5, FLOOR2 + 1, PLAN.c + 5, PLAN.b - 5, PLAN.plate - 2, PLAN.d - 5]) }),
  ]),
  doorClearanceMeters: Object.freeze({ width: 31 * VS, height: 45 * VS }),
  doorBaseY: 0,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  plan: facadePlan,
  footprintMeters: Object.freeze([r4((PLAN.b - PLAN.a - 9) * VS), r4((PLAN.d - PLAN.c - 9) * VS)]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(173.5), nomY(GRADE + 21), nomZ(191.5)]),
    amplitude: 0.14,
    speed: 1.5,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'lantern_gala_tavern_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
  }),
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.1 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.1 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.3256, y: 0, z: -0.1312 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.3256, y: 0, z: -0.8812 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.3256, y: 0, z: -0.1312 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: 1.2788 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: 0.5287 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: 1.2788 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: -0.3575 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: -1.0575 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: -0.3575 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_gala_lantern_sign',
    kind: 'control',
    part: SIGN_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(173.5), y: 0, z: nomZ(200) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(173.5), y: 0, z: nomZ(195) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(173.5), y: 0, z: nomZ(200) }), yaw: 0 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  storageProfile: Object.freeze({
    slots: 12,
    accepts: Object.freeze(['goods', 'supplies']),
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'gala_tavern_rest',
      kind: 'station',
      domain: 'rest',
      socket: 'lantern_gala_tavern_station',
      at: Object.freeze([0, 0, 4.25]),
    }),
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([0, 0, 5.2]),
    }),
    Object.freeze({
      id: 'primary_work_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_primary_work_station',
      at: Object.freeze([-1.3256, 0, -0.8812]),
    }),
    Object.freeze({
      id: 'service_counter',
      kind: 'counter',
      socket: 'sock_service_counter',
      at: Object.freeze([1.3256, 0, 0.5287]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([1.3256, 0, -1.0575]),
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 1.4, 0]),
    }),
    Object.freeze({
      id: 'gala_lantern_sign_control',
      kind: 'control',
      socket: 'sock_gala_lantern_sign',
      node: SIGN_NODE,
      at: Object.freeze([nomX(173.5), nomY(GRADE + 21), nomZ(191.5)]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

function makeOrtho(style, hex, opts = {}, qStep = 2) {
  const fnXY = paint(style, hex, { plane: 'xy', ...opts });
  const fnZY = paint(style, hex, { plane: 'zy', ...opts });
  const fnXZ = paint(style, hex, { plane: 'xz', ...opts });
  const q = (n) => (qStep > 1 ? Math.floor(n / qStep) * qStep : n);
  return {
    xy: (x, y, z) => fnXY(q(x), q(y), z & ~3),
    zy: (x, y, z) => fnZY(x & ~3, q(y), q(z)),
    xz: (x, y, z) => fnXZ(q(x), y & ~3, q(z)),
  };
}

function resolveFn(brush, plane = 'xy') {
  if (typeof brush === 'function') return brush;
  if (brush && typeof brush === 'object') return brush[plane] || brush.xy || brush.xz;
  return () => brush;
}

function makeMaterials(isFar = false) {
  const step = isFar ? 4 : 2;
  return {
    plinth: makeOrtho('ashlar', 0x5a534c, { courseH: 8, blockW: 16, variance: 0.085 }, step),
    wainscot: makeOrtho('ashlar', 0x7c6f62, { courseH: 8, blockW: 16, variance: 0.08 }, step),
    quoin: makeOrtho('ashlar', 0x988a7a, { courseH: 6, blockW: 14, variance: 0.075 }, step),
    trim: makeOrtho('ashlar', 0xd6c8b2, { courseH: 6, blockW: 14, variance: 0.06 }, step),
    stone: makeOrtho('ashlar', 0x928475, { courseH: 8, blockW: 14, variance: 0.07 }, step),
    wall: makeOrtho('plaster', 0xe5d7c1, { variance: 0.075 }, step),
    wallAlt: makeOrtho('plaster', 0xd5c4ac, { variance: 0.07 }, step),
    oak: makeOrtho('timber', 0x5c3421, { variance: 0.075 }, step),
    plank: makeOrtho('timber', 0x8e5e3b, { variance: 0.075 }, step),
    floor1: makeOrtho('timber', 0x7a4f31, { variance: 0.07 }, step),
    floor2: makeOrtho('timber', 0x8a5b39, { variance: 0.07 }, step),
    roof: makeOrtho('tile', 0x7d2c33, { courseH: 6, blockW: 12, variance: 0.085 }, step),
    roofAlt: makeOrtho('tile', 0x5e2228, { courseH: 6, blockW: 12, variance: 0.08 }, step),
    shutter: makeOrtho('timber', 0x732a2a, { variance: 0.065 }, step),
    brick: makeOrtho('ashlar', 0x854638, { courseH: 6, blockW: 12, variance: 0.085 }, step),
    cobble: makeOrtho('ashlar', 0x6e6860, { courseH: 6, blockW: 10, variance: 0.08 }, step),
    threshold: makeOrtho('ashlar', 0xb5a898, { courseH: 6, blockW: 14, variance: 0.065 }, step),
    iron: paint('metal', 0x3a4048, { variance: 0.06 }),
    brass: paint('metal', 0xd4a446, { variance: 0.065 }),
    crimsonSilk: makeOrtho('silk', 0xb82937, { variance: 0.06 }, step),
    goldSilk: makeOrtho('silk', 0xdca63a, { variance: 0.06 }, step),
    garland: paint('plaster', 0x346b3b, { variance: 0.08 }),
    caskOak: makeOrtho('timber', 0x75492b, { variance: 0.07 }, step),
    clothCrimson: 0xc22b3b, // RGB <= 0xf0
    clothGold: 0xdca838, // RGB <= 0xf0
    roofUnderHex: shadeColorHex(0x632127, 1.0),
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, brush, mat = MAT_ASHLAR, plane = 'xy') {
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  if (xa > xb || ya > yb || za > zb) return;
  const colFn = resolveFn(brush, plane);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, colFn(x, y, z), mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  if (xa > xb || ya > yb || za > zb) return;
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const orthoPlane = face === 'left' || face === 'right' ? 'zy' : 'xy';
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const a0 = side ? plane + sign * d0 : u0;
      const a1 = side ? plane + sign * d1 : u1;
      const c0 = side ? u0 : plane + sign * d0;
      const c1 = side ? u1 : plane + sign * d1;
      clearRegion(g, a0, v0, c0, a1, v1, c1);
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, resolveFn(col, orthoPlane), mat || defaultMat);
  };
}

function sculptHipRoof(g, { x0, x1, z0, z1, plate, rise, kick = 0, over = 5, m }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  function at(x, z) {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = Math.max(u, v);
    return plate + 2 + Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4));
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inside = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      if (inside) {
        const edge = Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
        if (edge) {
          for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
            g.set(x, y, z, m.wall.xy(x, y, z), MAT_PLASTER);
          }
          (g.roofSeams ??= []).push([x, z, plate, h]);
        } else {
          g.set(x, plate, z, m.plank.xz(x, plate, z), MAT_TIMBER);
          for (let y = plate + 1; y < low; y += 1) {
            g.set(x, y, z, m.roofAlt.xy(x, y, z), MAT_TILE);
          }
        }
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, m.roof.xy(x, y, z), MAT_TILE);
      }
    }
  }
}

// Warm gala lantern with grounded iron chain to soffit/beam, brass cap/base, 4-vox clear framed luminous chamber & silk tassel
function stampHangingGalaLantern(g, cx, topY, dropCells, cz, m, lampHex = 0xffca5c, bodyR = 2) {
  const capY = topY - dropCells;
  // Grounded iron suspension chain extending cleanly up into topY (+1 overlap into beam/soffit)
  fillBox(g, cx, capY + 1, cz, cx, topY + 1, cz, m.iron, MAT_IRON);
  // Brass crown cap
  fillBox(g, cx - bodyR, capY, cz - bodyR, cx + bodyR, capY, cz + bodyR, m.brass, MAT_BRASS);
  // 4-voxel tall luminous chamber (`capY - 4 .. capY - 1`): corner iron mullions around glowing core
  if (bodyR >= 2) {
    fillBox(g, cx - 1, capY - 4, cz - 1, cx + 1, capY - 1, cz + 1, lampHex, MAT_LAMP);
    for (const dx of [-bodyR, bodyR]) {
      for (const dz of [-bodyR, bodyR]) {
        fillBox(g, cx + dx, capY - 4, cz + dz, cx + dx, capY - 1, cz + dz, m.iron, MAT_FORGED);
      }
    }
  } else {
    fillBox(g, cx - bodyR, capY - 4, cz - bodyR, cx + bodyR, capY - 1, cz + bodyR, lampHex, MAT_LAMP);
  }
  // Brass lower base ring & crimson silk gala tassel
  fillBox(g, cx - bodyR, capY - 5, cz - bodyR, cx + bodyR, capY - 5, cz + bodyR, m.brass, MAT_BRASS);
  fillBox(g, cx, capY - 7, cz, cx, capY - 6, cz, m.crimsonSilk, MAT_SILK, 'xy');
}

function stampLanternBeamZ(g, cx, beamY, zBase, dirZ, reach, dropCells, cleatY, m, isFar, lampHex = 0xffca5c) {
  const zTip = zBase + dirZ * reach;
  const zBrace = zBase + dirZ * Math.max(2, reach - 2);
  fillBox(g, cx - 1, beamY, zBase, cx + 1, beamY + 2, zTip, m.oak, MAT_TIMBER, 'zy');
  strand(g, [[cx, beamY - 7, zBase + dirZ], [cx, beamY - 1, zBrace]], m.oak.zy, 0, MAT_TIMBER);
  if (!isFar) {
    strand(g, [[cx - 1, beamY - 6, zBase + dirZ], [cx - 1, beamY - 1, zBrace - dirZ]], m.oak.zy, 0, MAT_TIMBER);
  }
  fillBox(g, cx - 1, beamY - 1, zTip - dirZ, cx + 1, beamY, zTip, m.iron, MAT_FORGED);
  stampHangingGalaLantern(g, cx, beamY - 1, dropCells, zTip - dirZ, m, lampHex, 2);
  if (cleatY !== null) {
    const zCleat = zBase + dirZ * 2;
    fillBox(g, cx, cleatY, zBase + dirZ, cx, cleatY + 1, zCleat, m.iron, MAT_FORGED);
    fillBox(g, cx - 2, cleatY + 1, zCleat, cx + 2, cleatY + 1, zCleat, m.iron, MAT_FORGED);
    fillBox(g, cx - 1, cleatY - 2, zBase + dirZ, cx + 1, cleatY - 1, zBase + dirZ, m.plank, MAT_TIMBER, 'xy');
    if (!isFar) {
      strand(g, [[cx + 1, cleatY + 2, zBase + dirZ], [cx + 1, beamY - 1, zBase + dirZ * 2]], m.plank.zy, 0, MAT_TIMBER);
    }
  }
}

function stampLanternBeamX(g, xBase, dirX, beamY, cz, reach, dropCells, cleatY, m, isFar, lampHex = 0xffca5c) {
  const xTip = xBase + dirX * reach;
  const xBrace = xBase + dirX * Math.max(2, reach - 2);
  fillBox(g, xBase, beamY, cz - 1, xTip, beamY + 2, cz + 1, m.oak, MAT_TIMBER, 'xy');
  strand(g, [[xBase + dirX, beamY - 7, cz], [xBrace, beamY - 1, cz]], m.oak.xy, 0, MAT_TIMBER);
  fillBox(g, xTip - dirX, beamY - 1, cz - 1, xTip, beamY, cz + 1, m.iron, MAT_FORGED);
  stampHangingGalaLantern(g, xTip - dirX, beamY - 1, dropCells, cz, m, lampHex, 2);
  if (cleatY !== null) {
    const xCleat = xBase + dirX * 2;
    fillBox(g, xBase + dirX, cleatY, cz, xCleat, cleatY + 1, cz, m.iron, MAT_FORGED);
    fillBox(g, xCleat, cleatY + 1, cz - 2, xCleat, cleatY + 1, cz + 2, m.iron, MAT_FORGED);
    fillBox(g, xBase + dirX, cleatY - 2, cz - 1, xBase + dirX, cleatY - 1, cz + 1, m.plank, MAT_TIMBER, 'zy');
    if (!isFar) {
      strand(g, [[xBase + dirX, cleatY + 2, cz + 1], [xBase + dirX * 2, beamY - 1, cz + 1]], m.plank.xy, 0, MAT_TIMBER);
    }
  }
}

function stampFurledCurtainRollX(g, x0, x1, y, z, m, crimson = true) {
  const fabric = crimson ? m.crimsonSilk : m.goldSilk;
  fillBox(g, x0, y, z, x1, y + 2, z + 1, fabric, MAT_SILK, 'xy');
  for (let sx = x0 + 4; sx <= x1 - 4; sx += 11) {
    fillBox(g, sx, y - 1, z, sx + 1, y + 2, z + 1, m.oak, MAT_TIMBER, 'xy');
  }
}

function stampFurledCurtainRollZ(g, x, y, z0, z1, m, crimson = true) {
  const fabric = crimson ? m.crimsonSilk : m.goldSilk;
  fillBox(g, x, y, z0, x + 1, y + 2, z1, fabric, MAT_SILK, 'zy');
  for (let sz = z0 + 4; sz <= z1 - 4; sz += 9) {
    fillBox(g, x, y - 1, sz, x + 1, y + 2, sz + 1, m.oak, MAT_TIMBER, 'zy');
  }
}

// Arched tavern window: exterior oak mullions at d = -1, glass strictly at plane + 0.5 + dirZ * (-3.0) below arch spring
function carveReliefWindowZ(g, wx, wy, zWall, dirZ, halfW, height, m, panesList, isFar, tint = 0xdbeff7) {
  const zClear0 = Math.min(zWall + dirZ * -5, zWall + dirZ * 2);
  const zClear1 = Math.max(zWall + dirZ * -5, zWall + dirZ * 2);
  const zMullion = zWall - dirZ;
  const zFace1 = zWall + dirZ;
  const zFace2 = zWall + dirZ * 2;
  const zFace3 = zWall + dirZ * 3;
  const zGlass = zWall + 0.5 + dirZ * -3.0;

  let minArchTop = wy + height;
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 1.9));
    const topY = wy + height - arch;
    if (topY < minArchTop) minArchTop = topY;
    clearRegion(g, wx + dx, wy, zClear0, wx + dx, topY, zClear1);
    fillBox(g, wx + dx, topY + 1, Math.min(zWall, zFace2), wx + dx, topY + 2, Math.max(zWall, zFace2), m.oak, MAT_TIMBER, 'xy');
    if (!isFar && dx === 0) {
      fillBox(g, wx, wy, zMullion, wx, topY, zMullion, m.oak, MAT_TIMBER, 'xy');
    }
  }
  fillBox(g, wx - 1, wy + height + 1, Math.min(zWall, zFace3), wx + 1, wy + height + 3, Math.max(zWall, zFace3), m.trim, MAT_ASHLAR, 'xy');

  if (!isFar) {
    const barY = wy + Math.floor(height * 0.52);
    fillBox(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.oak, MAT_TIMBER, 'xy');
  }

  fillBox(g, wx - halfW - 2, wy - 2, Math.min(zWall + dirZ * -4, zFace3), wx + halfW + 2, wy - 1, Math.max(zWall + dirZ * -4, zFace3), m.quoin, MAT_ASHLAR, 'xy');
  for (const s of [-1, 1]) {
    const jx = wx + s * (halfW + 1);
    fillBox(g, jx, wy, Math.min(zWall, zFace2), jx, wy + height, Math.max(zWall, zFace2), m.oak, MAT_TIMBER, 'xy');
    const sx0 = wx + s * (halfW + 2);
    const sx1 = wx + s * (halfW + 5);
    fillBox(g, sx0, wy, Math.min(zFace1, zFace2), sx1, wy + height - 1, Math.max(zFace1, zFace2), m.shutter, MAT_TIMBER, 'xy');
  }

  if (panesList) {
    const safeH = Math.max(4, minArchTop - wy - 0.6);
    panesList.push({
      gx: wx + 0.5,
      gy: wy + safeH * 0.5 + 0.2,
      gz: zGlass,
      rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
      size: [r3((halfW * 2 - 0.6) * VS), r3(safeH * VS)],
      tint,
    });
  }
}

function carveReliefWindowX(g, xWall, wy, wz, dirX, halfD, height, m, panesList, isFar, tint = 0xdbeff7) {
  const xClear0 = Math.min(xWall + dirX * -5, xWall + dirX * 2);
  const xClear1 = Math.max(xWall + dirX * -5, xWall + dirX * 2);
  const xMullion = xWall - dirX;
  const xFace1 = xWall + dirX;
  const xFace2 = xWall + dirX * 2;
  const xFace3 = xWall + dirX * 3;
  const xGlass = xWall + 0.5 + dirX * -3.0;

  let minArchTop = wy + height;
  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 1.9));
    const topY = wy + height - arch;
    if (topY < minArchTop) minArchTop = topY;
    clearRegion(g, xClear0, wy, wz + dz, xClear1, topY, wz + dz);
    fillBox(g, Math.min(xWall, xFace2), topY + 1, wz + dz, Math.max(xWall, xFace2), topY + 2, wz + dz, m.oak, MAT_TIMBER, 'zy');
    if (!isFar && dz === 0) {
      fillBox(g, xMullion, wy, wz, xMullion, topY, wz, m.oak, MAT_TIMBER, 'zy');
    }
  }
  fillBox(g, Math.min(xWall, xFace3), wy + height + 1, wz - 1, Math.max(xWall, xFace3), wy + height + 3, wz + 1, m.trim, MAT_ASHLAR, 'zy');

  if (!isFar) {
    const barY = wy + Math.floor(height * 0.52);
    fillBox(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.oak, MAT_TIMBER, 'zy');
  }

  fillBox(g, Math.min(xWall + dirX * -4, xFace3), wy - 2, wz - halfD - 2, Math.max(xWall + dirX * -4, xFace3), wy - 1, wz + halfD + 2, m.quoin, MAT_ASHLAR, 'zy');
  for (const s of [-1, 1]) {
    const jz = wz + s * (halfD + 1);
    fillBox(g, Math.min(xWall, xFace2), wy, jz, Math.max(xWall, xFace2), wy + height, jz, m.oak, MAT_TIMBER, 'zy');
    const sz0 = wz + s * (halfD + 2);
    const sz1 = wz + s * (halfD + 5);
    fillBox(g, Math.min(xFace1, xFace2), wy, sz0, Math.max(xFace1, xFace2), wy + height - 1, sz1, m.shutter, MAT_TIMBER, 'zy');
  }

  if (panesList) {
    const safeH = Math.max(4, minArchTop - wy - 0.6);
    panesList.push({
      gx: xGlass,
      gy: wy + safeH * 0.5 + 0.2,
      gz: wz + 0.5,
      rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [r3((halfD * 2 - 0.6) * VS), r3(safeH * VS)],
      tint,
    });
  }
}

function stampOctagonalLanternCupola(g, cx, cz, yBase, m) {
  const rBase = 16;
  const cutBase = Math.floor(rBase * 1.42);
  for (let y = yBase; y <= yBase + 7; y += 1) {
    const isTrim = y >= yBase + 6;
    const colFn = isTrim ? m.quoin.xy : m.oak.xy;
    const mat = isTrim ? MAT_ASHLAR : MAT_TIMBER;
    for (let dz = -rBase; dz <= rBase; dz += 1) {
      for (let dx = -rBase; dx <= rBase; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= cutBase) {
          g.set(cx + dx, y, cz + dz, colFn(cx + dx, y, cz + dz), mat);
        }
      }
    }
  }

  const postOffsets = [
    [-13, -5], [-5, -13], [5, -13], [13, -5],
    [-13, 5], [-5, 13], [5, 13], [13, 5],
  ];
  for (const [px, pz] of postOffsets) {
    fillBox(g, cx + px - 1, yBase + 8, cz + pz - 1, cx + px + 1, yBase + 26, cz + pz + 1, m.oak, MAT_TIMBER, 'xy');
  }
  fillBox(g, cx - 7, yBase + 10, cz - 7, cx + 7, yBase + 23, cz + 7, 0xffd46e, MAT_LAMP);
  for (const ringY of [yBase + 10, yBase + 16, yBase + 23]) {
    fillBox(g, cx - 8, ringY, cz - 8, cx + 8, ringY, cz + 8, m.brass, MAT_BRASS);
  }

  for (let i = 0; i <= 21; i += 1) {
    const t = i / 21;
    const r = Math.max(2, Math.round(18 * (1 - t * 0.85)));
    const cut = Math.floor(r * 1.42);
    const isBrass = i % 6 === 0;
    const fn = isBrass ? m.brass : m.roof.xy;
    const mat = isBrass ? MAT_BRASS : MAT_TILE;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= cut) {
          g.set(cx + dx, yBase + 25 + i, cz + dz, fn(cx + dx, yBase + 25 + i, cz + dz), mat);
        }
      }
    }
  }
  // 4 grounded corner cupola lanterns anchored directly to solid oak brackets & cupola eaves
  for (const [lxOff, lzOff] of [[-15, -15], [15, -15], [-15, 15], [15, 15]]) {
    strand(g, [[cx + Math.sign(lxOff) * 10, yBase + 25, cz + Math.sign(lzOff) * 10], [cx + lxOff, yBase + 25, cz + lzOff]], m.oak.xy, 0, MAT_TIMBER);
    stampHangingGalaLantern(g, cx + lxOff, yBase + 24, 2, cz + lzOff, m, 0xffbe4f, 1);
  }

  // 2x2 brass finial spire (cx..cx+1, cz..cz+1, yBase+46..yBase+58) + 3 iron halyard rings for 0.00 pin pennant!
  fillBox(g, cx, yBase + 46, cz, cx + 1, yBase + 58, cz + 1, m.brass, MAT_BRASS);
  fillBox(g, cx - 1, yBase + 46, cz - 1, cx + 2, yBase + 47, cz + 2, m.brass, MAT_BRASS);
  for (const dy of [-2, 0, 2]) {
    g.set(cx + 2, yBase + 53 + dy, cz, m.iron(cx + 2, yBase + 53 + dy, cz), MAT_IRON);
  }
}

// Separable canonical-material kinetic oscillating brass-and-crimson gala tavern lantern signboard
function buildGalaLanternSignSubGrid(m) {
  const sg = new VoxelCraftGrid(9, 11, 5, VS);
  // Top iron hanger chains (y = 9..10)
  sg.box(2, 9, 2, 2, 10, 2, m.iron, MAT_IRON);
  sg.box(6, 9, 2, 6, 10, 2, m.iron, MAT_IRON);
  // Carved oak & gilded brass signboard frame (x = 1..7, y = 2..8, z = 1..3)
  sg.box(1, 2, 2, 7, 8, 2, m.oak.xy, MAT_TIMBER);
  sg.box(0, 2, 2, 0, 8, 2, m.brass, MAT_BRASS);
  sg.box(8, 2, 2, 8, 8, 2, m.brass, MAT_BRASS);
  sg.box(0, 8, 2, 8, 8, 2, m.brass, MAT_BRASS);
  sg.box(0, 2, 2, 8, 2, 2, m.brass, MAT_BRASS);
  // Glowing golden gala lantern emblem in center of signboard (y = 4..6)
  sg.box(3, 4, 1, 5, 6, 3, 0xffd268, MAT_LAMP);
  // Crimson silk tassel below signboard
  sg.box(4, 0, 2, 4, 1, 2, m.crimsonSilk.xy, MAT_SILK);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  const subOcc = computeOccupiedBoundsGrid(subGrid);
  if (subOcc.maxX < subOcc.minX) return;
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    lodStep: (ctx.lodLevel ?? 0) >= 1 ? 2 : 1,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS - pivotWorld[0];
  const shiftY = (oy + subOcc.minY - GRADE) * VS - pivotWorld[1];
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS - pivotWorld[2];
  const buffers = (subHandle.object3D?.buffers || []).map((buf) => {
    const pos = new Float32Array(buf.positions.length);
    for (let i = 0; i < buf.positions.length; i += 3) {
      pos[i] = buf.positions[i] + shiftX;
      pos[i + 1] = buf.positions[i + 1] + shiftY;
      pos[i + 2] = buf.positions[i + 2] + shiftZ;
    }
    return { ...buf, positions: pos };
  });
  const childNode = {
    name: nodeName,
    position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    children: [],
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childNode);
  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children.find((ch) => ch?.name === name) ?? null;
}

function computeOccupiedBoundsGrid(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildShellSpecAndFoundation(occ, stairs, floorTopY) {
  const { a, b, c, d, plate } = PLAN;
  const mid = PLAN_MID;
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);

  const floor1Y = 0;
  const floor2Y = ly(floorTopY + 1);
  const storyM = r4(floor2Y - floor1Y);
  const ceil1 = r4((floorTopY - 2 - GRADE) * VS);
  const ceil2 = r4((plate - floorTopY - 1) * VS);

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = r4((rx0 + rx1) * 0.5);
  const roomZ = r4((rz0 + rz1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rx1 - rx0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rz1 - rz0) * 0.5));

  const sEndZ = stairs.z - stairs.treads * stairs.run;
  const stairRect = Object.freeze({
    x: r4((stairs.x + stairs.width * 0.5 - occ.cx) * VS),
    z: r4(((sEndZ + stairs.z) * 0.5 - occ.cz) * VS),
    hx: r4((stairs.width * 0.5) * VS),
    hz: r4(((stairs.z - sEndZ) * 0.5) * VS),
  });

  const mainDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: r4(15 * VS),
    hz: r4(3 * VS),
  });
  const sideAlleyDoorRect = Object.freeze({
    x: lx(a + 2),
    z: lz(108.5),
    hx: r4(2.5 * VS),
    hz: r4(7 * VS),
  });
  const rearUpperServiceDoorRect = Object.freeze({
    x: lx(155.5),
    z: lz(c + 2),
    hx: r4(7 * VS),
    hz: r4(2.5 * VS),
  });

  const winRects = Object.freeze([
    Object.freeze({ x: lx(64.5), z: lz(d - 1), hx: r4(7 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(168.5), z: lz(d - 1), hx: r4(7 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(52.5), z: lz(c + 2), hx: r4(6 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(182.5), z: lz(c + 2), hx: r4(6 * VS), hz: r4(2.5 * VS) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall',
        kind: 'festival_or_renewal_hall_1f',
        floorId: 0,
        floorY: floor1Y,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([mainDoorRect, sideAlleyDoorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_loft',
        kind: 'festival_or_renewal_loft_2f',
        floorId: 1,
        floorY: floor2Y,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([rearUpperServiceDoorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  return { shellSpec, foundationMeta, lx, lz, ly, floor1Y, floor2Y, storyM };
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : (idOrCtx?.id ?? entryId);
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lod >= 1;

  const g = grid(224, 214, 206, VS);
  const m = makeMaterials(isFar);
  const { a, b, c, d, plate, treads, stairRise, stairRun, stairWidth, rise, over } = PLAN;
  const mid = PLAN_MID; // 116
  const floor = FLOOR2; // 63
  const doorTopY = GRADE + 44; // 58
  const rawPanes = [];
  const rawCloth = [];

  /* ==========================================================================
   * 1. Stepped Solid Stone Foundations
   * ======================================================================== */
  fillBox(g, a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, m.plinth, MAT_STONE, 'xy');
  fillBox(g, a + 4, GRADE - 2, c + 4, b - 4, GRADE - 1, d - 4, m.floor1, MAT_TIMBER, 'xz');

  fillBox(g, 50, 0, d + 3, 182, GRADE - 1, 193, m.cobble, MAT_STONE, 'xz');
  fillBox(g, mid - 18, GRADE - 1, d + 1, mid + 18, GRADE - 1, 193, m.threshold, MAT_ASHLAR, 'xz');

  fillBox(g, 96, 0, 10, 166, GRADE - 1, c - 3, m.plinth, MAT_STONE, 'xz');
  fillBox(g, 40, 0, 19, 58, GRADE - 1, c - 3, m.plinth, MAT_STONE, 'xz');

  fillBox(g, 12, 0, 88, a - 3, GRADE - 1, 134, m.cobble, MAT_STONE, 'xz');
  fillBox(g, 13, GRADE - 1, 98, a - 1, GRADE - 1, 118, m.threshold, MAT_ASHLAR, 'xz');

  /* ==========================================================================
   * 2. Two-Story Half-Timbered Tavern Hall Envelope & Structural Courses
   * ======================================================================== */
  const buildWallShell = (x0, z0, x1, z1, wallPlane) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 16, z1, m.wainscot, MAT_ASHLAR, wallPlane);
    fillBox(g, x0, GRADE + 17, z0, x1, plate, z1, m.wall, MAT_PLASTER, wallPlane);
  };
  buildWallShell(a, c, b, c + 4, 'xy');
  buildWallShell(a, d - 4, b, d, 'xy');
  buildWallShell(a, c, a + 4, d, 'zy');
  buildWallShell(b - 4, c, b, d, 'zy');

  // Interior back-wall oak wainscot plate-rail & pilaster
  fillBox(g, 94, GRADE + 19, c + 5, 142, GRADE + 20, c + 6, m.oak, MAT_TIMBER, 'xy');
  fillBox(g, 115, GRADE, c + 5, 117, floor - 3, c + 6, m.oak, MAT_TIMBER, 'xy');

  for (const [qx, qz] of [[a, c], [b - 4, c], [a, d - 4], [b - 4, d - 4]]) {
    fillBox(g, qx - 2, GRADE, qz - 2, qx + 6, GRADE + 16, qz + 6, m.quoin, MAT_ASHLAR, 'xy');
    fillBox(g, qx - 2, GRADE + 17, qz - 2, qx + 6, plate - 2, qz + 6, m.oak, MAT_TIMBER, 'xy');
  }

  for (const [yLo, yHi, brush, mat] of [
    [GRADE, GRADE + 3, m.plinth, MAT_STONE],
    [GRADE + 15, GRADE + 16, m.quoin, MAT_ASHLAR],
    [floor - 2, floor + 1, m.oak, MAT_TIMBER],
    [floor + 8, floor + 9, m.oak, MAT_TIMBER],
    [plate - 6, plate - 3, m.oak, MAT_TIMBER],
  ]) {
    fillBox(g, a - 2, yLo, c - 2, b + 2, yHi, c - 1, brush, mat, 'xy');
    fillBox(g, a - 2, yLo, d + 1, b + 2, yHi, d + 2, brush, mat, 'xy');
    fillBox(g, a - 2, yLo, c - 2, a - 1, yHi, d + 2, brush, mat, 'zy');
    fillBox(g, b + 1, yLo, c - 2, b + 2, yHi, d + 2, brush, mat, 'zy');
  }

  for (const x of [44, 82, 116, 150, 188]) {
    fillBox(g, x - 2, plate - 8, c - 3, x + 2, plate - 4, c - 1, m.oak, MAT_TIMBER, 'xy');
    fillBox(g, x - 2, plate - 8, d + 1, x + 2, plate - 4, d + 3, m.oak, MAT_TIMBER, 'xy');
  }
  for (const z of [38, 74, 108, 144, 166]) {
    fillBox(g, a - 3, plate - 8, z - 2, a - 1, plate - 4, z + 2, m.oak, MAT_TIMBER, 'zy');
    fillBox(g, b + 1, plate - 8, z - 2, b + 3, plate - 4, z + 2, m.oak, MAT_TIMBER, 'zy');
  }

  /* ==========================================================================
   * 3. 2F Floor Slab, Inset Solid-Cribbed Even-Aligned East Staircase & Hearth
   * ======================================================================== */
  fillBox(g, a + 4, floor - 2, c + 4, b - 4, floor, d - 4, m.floor2, MAT_TIMBER, 'xz');

  // Inset east staircase 12 vox clear of east wall `b = 204` (`x = 174..191`) -> 0 east window occlusion!
  const stairs = {
    x: 174,
    z: 154,
    width: stairWidth,
    treads,
    rise: stairRise,
    run: stairRun,
  };
  const stairEndZ = stairs.z - stairs.treads * stairs.run; // 79

  clearRegion(g, stairs.x, floor - 2, stairEndZ + 1, stairs.x + stairs.width - 1, plate - 1, stairs.z + 2);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const tz1 = stairs.z - i * stairRun;
    const tz0 = tz1 - (stairRun - 1);
    fillBox(g, stairs.x, GRADE, tz0, stairs.x + stairs.width - 1, ty - 1, tz1, m.oak, MAT_TIMBER, 'zy');
    fillBox(g, stairs.x, ty, tz0, stairs.x + stairs.width - 1, ty, tz1, m.plank, MAT_TIMBER, 'xz');
  }
  if (!isFar) {
    fillBox(g, stairs.x - 1, floor + 1, stairEndZ + 1, stairs.x - 1, floor + 11, stairs.z + 2, m.oak, MAT_TIMBER, 'zy');
    fillBox(g, stairs.x + stairs.width, floor + 1, stairEndZ + 1, stairs.x + stairs.width, floor + 11, stairs.z + 2, m.oak, MAT_TIMBER, 'zy');
    fillBox(g, stairs.x - 1, floor + 1, stairs.z + 2, stairs.x + stairs.width, floor + 11, stairs.z + 2, m.oak, MAT_TIMBER, 'xy');
  }

  // North wall stone hearth & brick chimney breast with hollow vertical flue
  const hearthX = 76;
  fillBox(g, hearthX - 11, GRADE, c + 5, hearthX + 11, GRADE, c + 16, m.cobble, MAT_STONE, 'xz');
  fillBox(g, hearthX - 10, GRADE, c + 1, hearthX + 10, floor - 3, c + 12, m.brick, MAT_TILE, 'xy');
  clearRegion(g, hearthX - 6, GRADE + 2, c + 6, hearthX + 6, GRADE + 15, c + 12);
  fillBox(g, hearthX - 5, GRADE + 2, c + 7, hearthX + 5, GRADE + 4, c + 10, 0xff6624, MAT_LAMP);
  fillBox(g, hearthX - 12, GRADE + 16, c + 5, hearthX + 12, GRADE + 18, c + 13, m.oak, MAT_TIMBER, 'xy');
  fillBox(g, hearthX - 7, GRADE, c - 4, hearthX + 7, floor + 20, c - 1, m.brick, MAT_TILE, 'xy');
  fillBox(g, hearthX - 8, floor + 19, c - 5, hearthX + 8, floor + 21, c - 1, m.quoin, MAT_ASHLAR, 'xy');
  fillBox(g, hearthX - 5, floor + 22, c - 3, hearthX + 5, plate + 40, c + 6, m.brick, MAT_TILE, 'xy');

  /* ==========================================================================
   * 4. Four-Elevation Stepped Piers, Half-Timber Pilasters & 20 Real Windows
   * ======================================================================== */
  const frontFrame = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const rearFrame = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const leftFrame = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const rightFrame = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const px of [46, 86, 146, 186]) {
    steppedPier(frontFrame, { center: px, base: GRADE, spring: GRADE + 30, half: 3, stone: m.stone.xy, trim: m.trim.xy });
    fillBox(g, px - 2, floor + 1, d + 1, px + 2, plate - 3, d + 2, m.oak, MAT_TIMBER, 'xy');
  }
  for (const wx of [64, 168]) {
    carveReliefWindowZ(g, wx, GRADE + 16, d, 1, 7, 18, m, rawPanes, isFar);
  }
  for (const wx of [64, mid, 168]) {
    carveReliefWindowZ(g, wx, floor + 10, d, 1, 7, 16, m, rawPanes, isFar);
  }

  for (const px of [36, 94, 136, 168, 196]) {
    steppedPier(rearFrame, { center: px, base: GRADE, spring: GRADE + 28, half: 3, stone: m.stone.xy, trim: m.trim.xy });
    fillBox(g, px - 2, floor + 1, c - 2, px + 2, plate - 3, c - 1, m.oak, MAT_TIMBER, 'xy');
  }
  for (const wx of [52, 182]) {
    carveReliefWindowZ(g, wx, GRADE + 16, c, -1, 6, 18, m, rawPanes, isFar);
  }
  for (const wx of [52, 114, 182]) {
    carveReliefWindowZ(g, wx, floor + 10, c, -1, 6, 16, m, rawPanes, isFar);
  }

  for (const pz of [38, 76, 95, 121, 164]) {
    steppedPier(leftFrame, { center: pz, base: GRADE, spring: GRADE + 28, half: 3, stone: m.stone.zy, trim: m.trim.zy });
    fillBox(g, a - 2, floor + 1, pz - 2, a - 1, plate - 3, pz + 2, m.oak, MAT_TIMBER, 'zy');
  }
  for (const wz of [56, 146]) {
    carveReliefWindowX(g, a, GRADE + 16, wz, -1, 6, 18, m, rawPanes, isFar);
  }
  for (const wz of [56, 108, 146]) {
    carveReliefWindowX(g, a, floor + 10, wz, -1, 6, 16, m, rawPanes, isFar);
  }

  for (const pz of [38, 76, 114, 152]) {
    steppedPier(rightFrame, { center: pz, base: GRADE, spring: GRADE + 28, half: 3, stone: m.stone.zy, trim: m.trim.zy });
    fillBox(g, b + 1, floor + 1, pz - 2, b + 2, plate - 3, pz + 2, m.oak, MAT_TIMBER, 'zy');
  }
  carveReliefWindowX(g, b, GRADE + 16, 56, 1, 6, 18, m, rawPanes, isFar);
  carveReliefWindowX(g, b, GRADE + 24, 132, 1, 6, 16, m, rawPanes, isFar);
  fillBox(g, b + 1, GRADE, 90, b + 4, GRADE + 24, 100, m.wainscot, MAT_ASHLAR, 'zy');
  fillBox(g, b + 1, GRADE + 25, 91, b + 3, GRADE + 27, 99, m.quoin, MAT_ASHLAR, 'zy');
  stampLanternBeamX(g, b, 1, floor - 1, 95, 7, 3, GRADE + 20, m, isFar, 0xffc456);
  for (const wz of [56, 95, 134]) {
    carveReliefWindowX(g, b, floor + 10, wz, 1, 6, 16, m, rawPanes, isFar);
  }

  /* ==========================================================================
   * 5. Main Hip Roof, High-Tier Octagonal Lantern Cupola & Corner Lantern Beams
   * ======================================================================== */
  sculptHipRoof(g, { x0: a, x1: b, z0: c, z1: d, plate, rise, kick: 4, over, m });
  fillBox(g, hearthX - 7, plate + 39, c - 5, hearthX + 7, plate + 41, c + 8, m.quoin, MAT_ASHLAR, 'xy');
  fillBox(g, hearthX - 3, plate + 42, c, hearthX + 3, plate + 45, c + 4, m.roofAlt, MAT_TILE, 'xy');
  // Hollow vertical flue exit through chimney crown
  clearRegion(g, hearthX - 2, GRADE + 16, c + 1, hearthX + 2, plate + 46, c + 4);

  const cupZ = Math.round((c + d) * 0.5); // 101
  stampOctagonalLanternCupola(g, mid, cupZ, 146, m);

  // Rooftop cupola spire pennant (`kind: 'bunting'`, `pin: 'left'`, anchored to 3 iron rings at mid + 2!)
  const spirePenW = 18 * VS; // 1.125m
  const spirePenH = 5 * VS; // 0.3125m
  rawCloth.push({
    kind: 'bunting',
    gx: mid + 2.0 + (spirePenW * 0.5) / VS,
    gy: 146 + 53,
    gz: cupZ + 0.5,
    rot: [0, 0, 0],
    size: [r4(spirePenW), r4(spirePenH)],
    tint: m.clothGold,
    pin: 'left',
    amplitude: 0.11,
  });

  stampLanternBeamX(g, a, -1, plate - 6, d - 6, 8, 4, GRADE + 22, m, isFar, 0xffc85a);
  stampLanternBeamX(g, b, 1, plate - 6, d - 6, 7, 4, GRADE + 22, m, isFar, 0xffc85a);

  /* ==========================================================================
   * 6. South Two-Story Gala Lantern Veranda, Outrigger Beams & Festival Valances
   * ======================================================================== */
  const vz0 = d + 1; // 173
  const vz1 = 191;
  const vPostsX = [54, 92, 140, 178];

  for (const px of vPostsX) {
    fillBox(g, px - 3, GRADE, vz1 - 4, px + 3, GRADE + 6, vz1 + 1, m.quoin, MAT_ASHLAR, 'xy');
    fillBox(g, px - 2, GRADE + 7, vz1 - 3, px + 2, floor - 2, vz1, m.oak, MAT_TIMBER, 'xy');
    fillBox(g, px - 2, floor + 1, vz1 - 3, px + 2, 104, vz1, m.oak, MAT_TIMBER, 'xy');
    strand(g, [[px - 2, floor - 8, vz1 - 1], [px - 8, floor - 2, vz1 - 1]], m.oak.xy, 0, MAT_TIMBER);
    strand(g, [[px + 2, floor - 8, vz1 - 1], [px + 8, floor - 2, vz1 - 1]], m.oak.xy, 0, MAT_TIMBER);
  }

  fillBox(g, 50, floor - 1, vz0, 182, floor + 1, vz1, m.plank, MAT_TIMBER, 'xz');
  fillBox(g, 50, floor + 2, vz1 - 1, 182, floor + 3, vz1, m.oak, MAT_TIMBER, 'xy');
  fillBox(g, 50, floor + 11, vz1 - 1, 182, floor + 12, vz1 + 1, m.oak, MAT_TIMBER, 'xy');
  for (let bx = 52; bx <= 180; bx += 8) {
    fillBox(g, bx, floor + 4, vz1 - 1, bx + 1, floor + 10, vz1, m.oak, MAT_TIMBER, 'xy');
  }
  fillBox(g, 50, floor + 2, vz0, 51, floor + 12, vz1, m.oak, MAT_TIMBER, 'zy');
  fillBox(g, 181, floor + 2, vz0, 182, floor + 12, vz1, m.oak, MAT_TIMBER, 'zy');

  fillBox(g, 48, 102, vz1 - 2, 184, 105, vz1, m.oak, MAT_TIMBER, 'xy');
  for (let z = vz0; z <= vz1 + 2; z += 1) {
    const ry = 105 + Math.floor((vz1 + 2 - z) * 0.36);
    fillBox(g, 48, ry, z, 184, ry + 1, z, m.roof, MAT_TILE, 'xy');
  }

  const beamConfigs = [
    [54, 4, 0xffca5c, floor + 16],
    [73, 6, 0xffb347, null],
    [mid, 3, 0xffdf78, null],
    [159, 5, 0xffb347, null],
    [178, 4, 0xffca5c, floor + 16],
  ];
  for (const [bx, drop, hex, cleatY] of beamConfigs) {
    stampLanternBeamZ(g, bx, 103, vz1, 1, 5, drop, cleatY, m, isFar, hex);
  }

  fillBox(g, mid - 20, GRADE, d + 1, mid - 16, doorTopY + 3, d + 4, m.quoin, MAT_ASHLAR, 'xy');
  fillBox(g, mid + 16, GRADE, d + 1, mid + 20, doorTopY + 3, d + 4, m.quoin, MAT_ASHLAR, 'xy');
  fillBox(g, mid - 21, doorTopY + 1, d + 1, mid + 21, doorTopY + 4, d + 5, m.garland, MAT_FOLIAGE);
  fillBox(g, mid - 19, doorTopY + 4, d + 1, mid + 19, doorTopY + 6, d + 4, m.brass, MAT_BRASS);
  stampHangingGalaLantern(g, 73, floor - 2, 3, vz1 - 2, m, 0xffc85a, 2);
  stampHangingGalaLantern(g, 159, floor - 2, 4, vz1 - 2, m, 0xffc85a, 2);
  for (const px of [92, 140]) {
    fillBox(g, px - 2, GRADE + 21, vz1 + 1, px + 2, GRADE + 21, vz1 + 2, m.iron, MAT_FORGED);
    fillBox(g, px - 1, GRADE + 19, vz1 + 1, px + 1, GRADE + 20, vz1 + 1, m.plank, MAT_TIMBER, 'xy');
  }

  // Furled festival silk curtain rolls + 4 brass-collared `kind: 'awning'` veranda valances (0/0/0 sanitizer, 0.00 pin gap!)
  stampFurledCurtainRollX(g, 56, 90, 99, vz1 - 1, m, true);
  stampFurledCurtainRollX(g, 142, 176, 99, vz1 - 1, m, false);
  stampFurledCurtainRollX(g, 56, 90, floor - 4, vz1 - 1, m, false);
  stampFurledCurtainRollX(g, 142, 176, floor - 4, vz1 - 1, m, true);

  const valW = 30 * VS; // 1.875m (multiple of 5 vox -> exact t = ±0.4 at ±12!)
  const valH = 5 * VS; // 0.3125m
  for (const [vx, rodY, tint] of [
    [73, 99, m.clothCrimson],
    [159, 99, m.clothGold],
    [73, floor - 4, m.clothGold],
    [159, floor - 4, m.clothCrimson],
  ]) {
    const barZ = vz1 + 1;
    fillBox(g, vx - 15, rodY, vz1, vx + 15, rodY, barZ, m.iron, MAT_IRON);
    for (const dx of [-12, 0, 12]) {
      g.set(vx + dx, rodY, barZ, m.brass(vx + dx, rodY, barZ), MAT_BRASS);
    }
    rawCloth.push({
      kind: 'awning',
      gx: vx + 0.5,
      gy: rodY - (valH * 0.5) / VS,
      gz: barZ + 1.05,
      rot: [0, 0, 0],
      size: [r4(valW), r4(valH)],
      tint,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // Front veranda menu plinth (west) & timber signboard gallows frame (east, holding separable kinetic gala sign!)
  fillBox(g, 58, GRADE, 191, 63, GRADE + 15, 192, m.oak, MAT_TIMBER, 'xy');
  fillBox(g, 59, GRADE + 4, 192, 62, GRADE + 13, 193, m.plinth, MAT_STONE, 'xy');
  fillBox(g, 168, GRADE, 191, 169, GRADE + 22, 192, m.oak, MAT_TIMBER, 'xy');
  fillBox(g, 178, GRADE, 191, 179, GRADE + 22, 192, m.oak, MAT_TIMBER, 'xy');
  fillBox(g, 167, GRADE + 21, 191, 180, GRADE + 23, 192, m.oak, MAT_TIMBER, 'xy');

  /* ==========================================================================
   * 7. Rear (North) Exterior Logistics Staircase & 2F Service/Rigging Entrance
   * ======================================================================== */
  fillBox(g, 98, GRADE, 13, 110, GRADE + 12, 25, m.quoin, MAT_ASHLAR, 'xy');
  for (let s = 0; s < 4; s += 1) {
    fillBox(g, 98 + s * 3, GRADE, 13, 100 + s * 3, GRADE + 3 + s * 3, 25, m.threshold, MAT_ASHLAR, 'xz');
  }

  for (const px of [122, 144, 164]) {
    fillBox(g, px - 2, GRADE, 12, px + 2, GRADE + 5, 16, m.quoin, MAT_ASHLAR, 'xy');
    fillBox(g, px - 2, GRADE, 23, px + 2, GRADE + 5, 27, m.quoin, MAT_ASHLAR, 'xy');
    const postTop = px === 122 ? GRADE + 28 : floor - 2;
    fillBox(g, px - 1, GRADE + 6, 13, px + 1, postTop, 15, m.oak, MAT_TIMBER, 'xy');
    fillBox(g, px - 1, GRADE + 6, 24, px + 1, postTop, 26, m.oak, MAT_TIMBER, 'xy');
  }
  strand(g, [[144, floor - 14, 14], [154, floor - 2, 14]], m.oak.xy, 0, MAT_TIMBER);
  strand(g, [[144, floor - 14, 25], [154, floor - 2, 25]], m.oak.xy, 0, MAT_TIMBER);

  for (let i = 0; i < 12; i += 1) {
    const tx0 = 110 + i * 3;
    const ty = Math.min(floor, GRADE + 15 + i * 3);
    fillBox(g, tx0, ty - 3, 14, tx0 + 3, ty, 25, m.plank, MAT_TIMBER, 'xz');
    fillBox(g, tx0, ty, 14, tx0, ty + 1, 25, m.oak, MAT_TIMBER, 'zy');
    if (!isFar && i % 3 === 0) {
      fillBox(g, tx0, ty + 1, 13, tx0 + 1, ty + 12, 14, m.oak, MAT_TIMBER, 'xy');
    }
  }
  strand(g, [[110, GRADE + 13, 14], [146, floor - 1, 14]], m.oak.xy, 0, MAT_TIMBER);
  strand(g, [[110, GRADE + 26, 13], [146, floor + 11, 13]], m.oak.xy, 0, MAT_TIMBER);

  fillBox(g, 146, floor - 1, 12, 165, floor, c - 1, m.plank, MAT_TIMBER, 'xz');
  fillBox(g, 146, floor + 11, 12, 165, floor + 12, 13, m.oak, MAT_TIMBER, 'xy');
  fillBox(g, 164, floor + 1, 12, 165, floor + 12, c - 1, m.oak, MAT_TIMBER, 'zy');
  for (const rx of [147, 155, 164]) {
    fillBox(g, rx, floor + 1, 12, rx + 1, floor + 11, 13, m.oak, MAT_TIMBER, 'xy');
  }

  clearRegion(g, 149, floor + 1, c - 1, 162, floor + 38, c + 5);
  fillBox(g, 147, floor + 1, c - 2, 148, floor + 39, c + 1, m.oak, MAT_TIMBER, 'xy');
  fillBox(g, 163, floor + 1, c - 2, 164, floor + 39, c + 1, m.oak, MAT_TIMBER, 'xy');
  fillBox(g, 146, floor + 39, c - 4, 165, floor + 41, c + 1, m.roofAlt, MAT_TILE, 'xy');
  stampLanternBeamZ(g, 155, floor + 44, c, -1, 7, 3, floor + 16, m, isFar, 0xffca5c);

  fillBox(g, 42, GRADE, 20, 56, GRADE + 6, c - 1, m.wainscot, MAT_ASHLAR, 'xy');
  for (let z = 21; z <= c - 1; z += 1) {
    const hy = GRADE + 6 + Math.floor((z - 21) * 0.65);
    fillBox(g, 43, hy, z, 55, hy + 1, z, m.plank, MAT_TIMBER, 'xz');
  }
  fillBox(g, 44, GRADE + 8, 23, 54, GRADE + 8, 23, m.iron, MAT_FORGED);

  /* ==========================================================================
   * 8. West Side-Alley Patron/Service Entrance, Guiding Lantern & Cask Staging
   * ======================================================================== */
  fillBox(g, 14, 0, 98, a + 4, GRADE - 1, 118, m.threshold, MAT_ASHLAR, 'xz');
  clearRegion(g, a - 2, GRADE, 101, a + 5, GRADE + 38, 115);
  fillBox(g, a - 2, GRADE, 99, a + 2, GRADE + 40, 100, m.quoin, MAT_ASHLAR, 'zy');
  fillBox(g, a - 2, GRADE, 116, a + 2, GRADE + 40, 117, m.quoin, MAT_ASHLAR, 'zy');
  fillBox(g, a - 2, GRADE + 39, 99, a + 4, GRADE + 41, 117, m.oak, MAT_TIMBER, 'zy');

  for (const pz of [98, 118]) {
    fillBox(g, 14, GRADE, pz - 1, 17, GRADE + 5, pz + 1, m.quoin, MAT_ASHLAR, 'zy');
    fillBox(g, 15, GRADE + 6, pz - 1, 16, GRADE + 40, pz + 1, m.oak, MAT_TIMBER, 'zy');
    strand(g, [[16, GRADE + 33, pz], [a - 1, GRADE + 40, pz]], m.oak.xy, 0, MAT_TIMBER);
  }
  fillBox(g, 14, GRADE + 40, 96, a - 1, GRADE + 42, 120, m.oak, MAT_TIMBER, 'zy');
  for (let x = 13; x <= a - 1; x += 1) {
    const ry = GRADE + 42 + Math.floor((x - 13) * 0.48);
    fillBox(g, x, ry, 95, x, ry + 1, 121, m.roof, MAT_TILE, 'zy');
  }
  stampFurledCurtainRollZ(g, 14, GRADE + 38, 100, 116, m, true);
  // West alley canopy vertical valance (`kind: 'awning'`, 15*VS x 5*VS, brass collars at t = -0.4, 0, +0.4 -> ±6 vox)
  {
    const rodY = GRADE + 39; // 53 -> bottom at y = 48 -> 2.125m+ clearance above side steps
    const barX = 13;
    fillBox(g, barX, rodY, 100, barX + 1, rodY, 116, m.iron, MAT_IRON);
    for (const dz of [-6, 0, 6]) {
      g.set(barX, rodY, 108 + dz, m.brass(barX, rodY, 108 + dz), MAT_BRASS);
    }
    const wValW = 15 * VS; // 0.9375m
    const wValH = 5 * VS; // 0.3125m
    rawCloth.push({
      kind: 'awning',
      gx: barX + 0.05,
      gy: rodY - (wValH * 0.5) / VS,
      gz: 108.5,
      rot: [0, -Math.PI * 0.5, 0],
      size: [r4(wValW), r4(wValH)],
      tint: m.clothCrimson,
      pin: 'top',
      amplitude: 0.055,
    });
  }
  stampLanternBeamX(g, a, -1, GRADE + 44, 93, 16, 4, GRADE + 19, m, isFar, 0xffca5c);

  fillBox(g, 13, GRADE, 121, a - 1, GRADE + 1, 133, m.plank, MAT_TIMBER, 'xz');
  fillBox(g, 13, GRADE + 2, 132, 14, GRADE + 13, 133, m.oak, MAT_TIMBER, 'zy');
  fillBox(g, 13, GRADE + 2, 125, 14, GRADE + 13, 126, m.oak, MAT_TIMBER, 'zy');
  fillBox(g, 13, GRADE + 12, 119, 14, GRADE + 13, 133, m.oak, MAT_TIMBER, 'zy');
  fillBox(g, 13, GRADE + 12, 132, a - 1, GRADE + 13, 133, m.oak, MAT_TIMBER, 'xy');
  fillBox(g, 13, GRADE + 7, 119, 14, GRADE + 7, 133, m.oak, MAT_TIMBER, 'zy');
  for (const [cx0, cz0] of [[17, 122], [17, 128]]) {
    fillBox(g, cx0, GRADE + 2, cz0, cx0 + 7, GRADE + 6, cz0 + 4, m.caskOak, MAT_TIMBER, 'xy');
    fillBox(g, cx0 + 1, GRADE + 2, cz0, cx0 + 1, GRADE + 6, cz0 + 4, m.iron, MAT_FORGED);
    fillBox(g, cx0 + 6, GRADE + 2, cz0, cx0 + 6, GRADE + 6, cz0 + 4, m.iron, MAT_FORGED);
  }

  /* ==========================================================================
   * 9. Final Clearance Enforcement (>=38 Headroom), Pruning & V3.2 Channels
   * ======================================================================== */
  fillBox(g, mid - 16, 0, d - 6, mid + 16, GRADE - 1, d + 5, m.threshold, MAT_ASHLAR, 'xz');
  clearRegion(g, mid - 15, GRADE, d - 6, mid + 15, doorTopY, d + 6);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairs.rise;
    const tz1 = stairs.z - i * stairs.run;
    const tz0 = tz1 - (stairs.run - 1);
    clearRegion(g, stairs.x, ty + 1, tz0, stairs.x + stairs.width - 1, Math.min(plate - 1, ty + 42), tz1);
  }
  clearRegion(g, stairs.x - 2, GRADE, stairs.z + 1, stairs.x + stairs.width - 1, floor - 3, d - 5);
  clearRegion(g, stairs.x - 2, floor + 1, stairEndZ - 16, stairs.x + stairs.width - 1, plate - 1, stairEndZ);

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBoundsGrid(g);
  const { shellSpec, foundationMeta, lx, lz, ly, floor1Y, floor2Y, storyM } = buildShellSpecAndFoundation(occ, stairs, floor);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xdbeff7,
      })
    )
  );

  const clothParts = Object.freeze(
    rawCloth.map((cp, idx) =>
      Object.freeze({
        kind: cp.kind,
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amplitude,
        phase: r3(idx * 0.71),
      })
    )
  );

  const tx = mid - 26;
  const tz = c + 54;
  const builtInteriorMeta = Object.freeze({
    interiorMode: 'procedural',
    shellSpec,
    floors: Object.freeze([floor1Y, floor2Y]),
    rooms: Object.freeze([
      Object.freeze({ id: 'ground_hall', floor: 0, floorY: floor1Y, bounds: Object.freeze([a + 5, GRADE, c + 5, b - 5, floor - 3, d - 5]) }),
      Object.freeze({ id: 'upper_loft', floor: 1, floorY: floor2Y, bounds: Object.freeze([a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5]) }),
    ]),
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: tx, z: tz, reservedOnly: true }),
      Object.freeze({ floor: 1, x: tx, z: tz, reservedOnly: true }),
    ]),
    doorClearanceMeters: Object.freeze({ width: 31 * VS, height: 45 * VS }),
    doorBaseY: floor1Y,
    storyHeightsMeters: Object.freeze([storyM, r4((plate - floor - 1) * VS)]),
    plan: facadePlan,
    footprintMeters: Object.freeze([r4((b - a - 9) * VS), r4((d - c - 9) * VS)]),
  });

  const effectiveCtx = { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 };
  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(assetId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    interactionSockets,
    furnishingMeta,
    atomicSpec,
    fluidContainers,
    fluidSources,
  });

  // Single-shift slope-ready plinth buffers to ORIGIN_Y = -0.875m
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  const signPivotWorld = Object.freeze([lx(173.5), ly(GRADE + 21), lz(191.5)]);
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signPivotWorld }),
  ]);
  attachKineticChild(h, SIGN_NODE, buildGalaLanternSignSubGrid(m), signPivotWorld, [169, GRADE + 10, 189], occ, effectiveCtx);

  h.groundOffsetY = 0;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.625,12.8125,11.75],"options":["plan_primary","plan_alt"]},{"id":"gala_tavern_stair","kind":"stair","at":[2.5,0,0],"yaw":0,"sizeM":[1.8,6.5,4],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.1875,"hz":4.125,"floorY":0,"ceiling":3.125},{"roomId":"upper_loft","floorId":1,"kind":"gallery","x":0,"z":0,"hx":5.1875,"hz":4.125,"floorY":3.125,"ceiling":3.125}],"connectors":[{"id":"gala_tavern_stair","kind":"stair","from":"ground_hall","to":"upper_loft"}],"targets":[{"id":"ground_hall_focus","kind":"room","at":[0,0,0]},{"id":"upper_loft_focus","kind":"room","at":[0,3.125,0]}],"parts":[{"id":"finish_trim","roomId":"ground_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.0625,"hz":4.125,"floorY":0,"ceiling":3.125},{"roomId":"upper_loft","floorId":1,"kind":"gallery","x":0,"z":0,"hx":5.1875,"hz":4.125,"floorY":3.125,"ceiling":3.125}],"connectors":[{"id":"gala_tavern_stair","kind":"stair","from":"ground_hall","to":"upper_loft"}],"targets":[{"id":"ground_hall_focus","kind":"room","at":[0.25,0,0]},{"id":"upper_loft_focus","kind":"room","at":[0,3.125,0]}],"parts":[{"id":"finish_trim","roomId":"ground_hall"}]},{"id":"stair_oak","kind":"stair","widthM":0.95,"points":[[0,0,-1.5],[0,3.125,1.5]]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0, STORY1_M]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
