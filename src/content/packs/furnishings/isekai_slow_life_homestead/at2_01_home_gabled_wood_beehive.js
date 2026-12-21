/**
 * c6_home_gabled_wood_beehive — 人字顶木质养蜂箱 (Gable-Roofed Pine Apiary Beehive)
 * AT2-01 Seat 7 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host hardware: zero baked honey jars, beeswax blocks, smokers, flowers, or static liquids
 * - Damp-proof bluestone pad (Y = 0.0m flush) supporting a four-legged mortised cedar hive stand with
 *   an integrated empty right-side oak work shelf for dynamic placement of jars or tools
 * - Two-tier finger-jointed pine brood chamber and sage-green honey super with recessed bottom bee
 *   entrance slot, sloped pine alighting landing board, brass toggle latches, copper side ventilation
 *   mesh screens, and internal slide-out comb-frame rail grooves (honey_super_frame_rack)
 * - Overhanging wood-shingle gable roof lid trimmed with copper eaves flashing, copper ridge crest,
 *   and rear iron strap hinges (gabled_roof_lid)
 * - Full v1 atomicSpec validated by readAtomicSpec: apiculture station, resource harvest, comb output,
 *   8-slot frame storage matching storageProfile.slots, and two empty placement surfaces
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.014;
const W = 88;
const H = 104;
const D = 76;

const CX = 44;
const CZ = 38;

// Main Hive Box Footprint (X: 20..60, Z: 20..56, center X=40, Z=38)
const HX0 = 20;
const HX1 = 60;
const HZ0 = 20;
const HZ1 = 56;
const HCX = 40;
const HCZ = 38;

const STAND_TOP_Y = 28;
const BROOD_TOP_Y = 52;
const SUPER_TOP_Y = 77;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c6_home_gabled_wood_beehive';

export const spec = Object.freeze({
  id: entryId,
  name: '人字顶木质养蜂箱',
  nameEn: 'Gable-Roofed Pine Apiary Beehive',
  category: 'furnishing',
  functionalSlotType: 'apiary_station',
  homesteadGroup: 'orchard_tea_greenhouse',
  lore: '青石防潮垫脚承托四腿卯榫雪松木架，双层指接榫白漆松木与鼠尾草绿蜂箱带底部窄蜂门、斜坡起落踏板、侧面通风铜网与可抽拉巢框滑槽，覆以防雨铜边人字木瓦顶盖。',
  voxelSizeMeters: VS,
  footprintW: 1,
  footprintD: 1,
  heightM: toWorldY(102),
  palette: Object.freeze({
    bluestoneDark: 0x454e55,
    bluestoneMid: 0x5c6770,
    cedarDark: 0x4a3120,
    cedarWarm: 0x6e482c,
    oakHoney: 0x8b5d36,
    hiveCream: 0xe6dcc5,
    hiveCreamShade: 0xd6cab0,
    hiveSage: 0x8ea386,
    hiveSageShade: 0x7b9073,
    shingleRed: 0x8e4a35,
    shingleDark: 0x673424,
    copperBright: 0xc97b48,
    copperMesh: 0x9b5b36,
    brassGold: 0xd8a846,
    wroughtIron: 0x383e44,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(STAND_TOP_Y + 1),
  storageProfile: Object.freeze({
    slots: 8,
    kind: 'apiary_hive',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'gabled_roof_lid',
      kind: 'hinge_lid',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(HCX), toWorldY(SUPER_TOP_Y), toWorldZ(HZ0)]),
      minRad: 0,
      maxRad: 1.35,
    }),
    Object.freeze({
      node: 'honey_super_frame_rack',
      kind: 'slide_rack',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(HCX), toWorldY(66), toWorldZ(HCZ)]),
      minM: 0,
      maxM: 0.28,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_hive_front',
      actionId: 'tend_apiary_beehive',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.84 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.56 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.98 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_hive_top_lid',
      actionId: 'open_beehive_gable_lid',
      part: 'gabled_roof_lid',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.82 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.54 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_hive_frame_rack',
      actionId: 'pull_honey_comb_frames',
      part: 'honey_super_frame_rack',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.82 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.54 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'apiary_station',
      kind: 'station',
      socket: 'sock_hive_front',
      at: [toWorldX(HCX), toWorldY(56), toWorldZ(HZ1)],
      domain: 'apiculture',
    },
    {
      id: 'hive_resource_harvest',
      kind: 'resource',
      socket: 'sock_hive_top_lid',
      node: 'gabled_roof_lid',
      at: [toWorldX(HCX), toWorldY(SUPER_TOP_Y), toWorldZ(HCZ)],
    },
    {
      id: 'comb_frame_output',
      kind: 'output',
      socket: 'sock_hive_frame_rack',
      node: 'honey_super_frame_rack',
      at: [toWorldX(HCX), toWorldY(68), toWorldZ(HCZ)],
      slots: 4,
      accepts: ['honeycomb', 'raw_honey', 'beeswax', 'propolis', 'royal_jelly'],
    },
    {
      id: 'hive_frame_storage',
      kind: 'storage',
      socket: 'sock_hive_frame_rack',
      node: 'honey_super_frame_rack',
      at: [toWorldX(HCX), toWorldY(65), toWorldZ(HCZ)],
      slots: 8,
      accepts: ['honeycomb', 'raw_honey', 'beeswax', 'bee_frame', 'queen_cage'],
    },
    {
      id: 'side_jar_shelf_surface',
      kind: 'surface',
      socket: 'sock_hive_front',
      at: [toWorldX(69), toWorldY(STAND_TOP_Y + 1), toWorldZ(38)],
      clearanceM: [0.22, 0.34, 0.36],
      accepts: ['honey_jar', 'bee_smoker', 'hive_tool', 'basket', 'cup'],
    },
    {
      id: 'landing_board_surface',
      kind: 'surface',
      socket: 'sock_hive_front',
      at: [toWorldX(HCX), toWorldY(28), toWorldZ(60)],
      clearanceM: [0.34, 0.16, 0.12],
      accepts: ['bee_feeder', 'flower_sprig'],
    },
  ],
};

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) & 255;
}

function setBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const isFn = typeof colorOrFn === 'function';
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        const col = isFn ? colorOrFn(x, y, z) : colorOrFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function pickStone(x, y, z, coarse) {
  if (coarse) return 0x525d65;
  const h = hash3(x >> 2, y >> 1, z >> 2);
  return h < 128 ? 0x454e55 : 0x5c6770;
}

function pickCream(x, y, z, coarse) {
  if (coarse) return 0xe0d6be;
  const h = hash3(x >> 2, y >> 2, z >> 2);
  return h < 140 ? 0xe6dcc5 : 0xd6cab0;
}

function pickSage(x, y, z, coarse) {
  if (coarse) return 0x869b7e;
  const h = hash3(x >> 2, y >> 2, z >> 2);
  return h < 140 ? 0x8ea386 : 0x7b9073;
}

function buildBeehiveVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));
  const stoneFn = (x, y, z) => pickStone(x, y, z, coarse);
  const creamFn = (x, y, z) => pickCream(x, y, z, coarse);
  const sageFn = (x, y, z) => pickSage(x, y, z, coarse);

  // 1. Damp-Proof Bluestone Pad (Y: 0..4 -> flush at Y = 0.0m)
  setBox(g, 10, 0, 12, 78, 3, 66, stoneFn, 'stone');
  setBox(g, 12, 4, 14, 76, 4, 64, 0x5c6770, 'stone');

  // 2. Elevated Four-Legged Mortised Cedar Stand & Integrated Side Shelf (Y: 5..28)
  for (const lx of [20, 56]) {
    for (const lz of [20, 52]) {
      setBox(g, lx, 5, lz, lx + 4, STAND_TOP_Y - 2, lz + 4, 0x4a3120, 'wood');
    }
    // Side stretcher rails
    setBox(g, lx + 1, 13, 24, lx + 3, 16, 52, 0x6e482c, 'wood');
  }
  // Front & rear stretcher rails
  setBox(g, 24, 13, 21, 56, 16, 23, 0x6e482c, 'wood');
  setBox(g, 24, 13, 53, 56, 16, 55, 0x6e482c, 'wood');
  // Main hive stand platform deck (Y: 26..28)
  setBox(g, 17, 26, 17, 63, STAND_TOP_Y, 58, 0x6e482c, 'wood');

  // Integrated Right-Side Empty Apiarist Work Shelf (X: 60..76, Y: 5..28, Z: 22..54, zero baked items)
  setBox(g, 71, 5, 24, 74, STAND_TOP_Y - 2, 27, 0x4a3120, 'wood');
  setBox(g, 71, 5, 49, 74, STAND_TOP_Y - 2, 52, 0x4a3120, 'wood');
  setBox(g, 60, 15, 25, 72, 17, 26, 0x6e482c, 'wood');
  setBox(g, 60, 15, 50, 72, 17, 51, 0x6e482c, 'wood');
  setBox(g, 61, 26, 22, 76, STAND_TOP_Y, 54, 0x8b5d36, 'wood');
  setBox(g, 61, 25, 22, 76, 25, 23, 0x4a3120, 'wood');
  setBox(g, 61, 25, 53, 76, 25, 54, 0x4a3120, 'wood');

  // Sloped Pine Bee-Alighting Landing Board (+Z = 58..64)
  for (let dz = 0; dz <= 6; dz++) {
    const ly = 28 - Math.floor(dz * 0.45);
    setBox(g, 26, ly - 1, 58 + dz, 54, ly, 58 + dz, 0xe6dcc5, 'wood');
  }
  // Side wooden cheek guards flanking the landing board
  setBox(g, 24, 27, 57, 25, 30, 62, 0x6e482c, 'wood');
  setBox(g, 55, 27, 57, 56, 30, 62, 0x6e482c, 'wood');

  // 3. Lower Warm-Cream Brood Chamber with Box-Jointed Corners (Y: 29..52)
  setBox(g, HX0, STAND_TOP_Y + 1, HZ0, HX1, BROOD_TOP_Y, HZ1, creamFn, 'wood');
  clearBox(g, HX0 + 3, STAND_TOP_Y + 1, HZ0 + 3, HX1 - 3, BROOD_TOP_Y, HZ1 - 3);
  // Recessed narrow bottom bee entrance slot (+Z = 54..56, Y: 29..32)
  clearBox(g, HCX - 10, STAND_TOP_Y + 1, HZ1 - 3, HCX + 10, STAND_TOP_Y + 4, HZ1);
  setBox(g, HCX - 11, STAND_TOP_Y + 5, HZ1, HCX + 11, STAND_TOP_Y + 6, HZ1 + 1, 0x8b5d36, 'wood');

  // Alternating box-joint finger-dovetail corner pins on lower & upper hive boxes
  if (!coarse) {
    for (let y = STAND_TOP_Y + 1; y <= SUPER_TOP_Y; y += 3) {
      const isAlt = ((y - STAND_TOP_Y) / 3) % 2 === 0;
      const col = isAlt ? 0x8b5d36 : 0x6e482c;
      for (const cx of [HX0, HX1]) {
        for (const cz of [HZ0, HZ1]) {
          setBox(g, cx, y, cz, cx, Math.min(SUPER_TOP_Y, y + 1), cz, col, 'wood');
        }
      }
    }
  }

  // Carved side hand-holds & recessed Copper Ventilation Mesh Screens on Left (-X) & Right (+X)
  for (const sx of [HX0, HX1]) {
    // Hand-grip cleat
    const outX = sx === HX0 ? sx - 1 : sx + 1;
    setBox(g, outX, 46, HCZ - 8, outX, 48, HCZ + 8, 0x6e482c, 'wood');
    setBox(g, outX, 70, HCZ - 8, outX, 72, HCZ + 8, 0x6e482c, 'wood');
    // Copper-framed side ventilation mesh window (Y: 36..43, Z: 32..44)
    setBox(g, sx, 36, HCZ - 6, sx, 43, HCZ + 6, 0xc97b48, 'metal');
    for (let vy = 37; vy <= 42; vy++) {
      for (let vz = HCZ - 5; vz <= HCZ + 5; vz++) {
        const isWire = coarse || (vy + vz) % 2 === 0;
        if (isWire) {
          g.set(sx, vy, vz, 0x9b5b36, 'metal');
        } else {
          g.clear(sx, vy, vz);
        }
      }
    }
  }

  // 4. Mid-Tier Oak Queen-Excluder Molding & Brass Toggle Latches (Y: 53..55)
  setBox(g, HX0 - 2, BROOD_TOP_Y + 1, HZ0 - 2, HX1 + 2, BROOD_TOP_Y + 3, HZ1 + 2, 0x8b5d36, 'wood');
  clearBox(g, HX0 + 3, BROOD_TOP_Y + 1, HZ0 + 3, HX1 - 3, BROOD_TOP_Y + 3, HZ1 - 3);
  // Brass toggle latches on front (+Z) & rear (-Z) walls
  for (const lx of [HX0 + 5, HX1 - 7]) {
    setBox(g, lx, BROOD_TOP_Y - 1, HZ1 + 1, lx + 2, BROOD_TOP_Y + 6, HZ1 + 2, 0xd8a846, 'metal');
    setBox(g, lx, BROOD_TOP_Y - 1, HZ0 - 2, lx + 2, BROOD_TOP_Y + 6, HZ0 - 1, 0xd8a846, 'metal');
  }

  // 5. Upper Sage-Green Honey Super & Internal Slide-Out Comb-Frame Rails (Y: 56..77)
  setBox(g, HX0, BROOD_TOP_Y + 4, HZ0, HX1, SUPER_TOP_Y, HZ1, sageFn, 'wood');
  clearBox(g, HX0 + 3, BROOD_TOP_Y + 4, HZ0 + 3, HX1 - 3, SUPER_TOP_Y, HZ1 - 3);
  // Internal wooden rabbet rail ledges & 5 empty removable oak comb-frame top bars (no baked honey!)
  setBox(g, HX0 + 3, SUPER_TOP_Y - 4, HZ0 + 3, HX1 - 3, SUPER_TOP_Y - 3, HZ0 + 4, 0x6e482c, 'wood');
  setBox(g, HX0 + 3, SUPER_TOP_Y - 4, HZ1 - 4, HX1 - 3, SUPER_TOP_Y - 3, HZ1 - 3, 0x6e482c, 'wood');
  for (let fx = HX0 + 6; fx <= HX1 - 6; fx += 7) {
    setBox(g, fx, SUPER_TOP_Y - 3, HZ0 + 4, fx + 2, SUPER_TOP_Y - 2, HZ1 - 4, 0x8b5d36, 'wood');
    if (!coarse) {
      // Side end-bars of each empty wooden comb frame
      setBox(g, fx, BROOD_TOP_Y + 6, HZ0 + 5, fx + 1, SUPER_TOP_Y - 3, HZ0 + 6, 0x8b5d36, 'wood');
      setBox(g, fx, BROOD_TOP_Y + 6, HZ1 - 6, fx + 1, SUPER_TOP_Y - 3, HZ1 - 5, 0x8b5d36, 'wood');
    }
  }
  // Front upper round brass-rimmed ventilation port
  setBox(g, HCX - 3, 64, HZ1 + 1, HCX + 3, 70, HZ1 + 1, 0xd8a846, 'metal');
  clearBox(g, HCX - 1, 66, HZ1 - 2, HCX + 1, 68, HZ1 + 1);

  // 6. Copper-Trimmed Wood-Shingle Gable Roof Lid (gabled_roof_lid, Y: 77..102)
  // Rear wrought-iron strap hinges connecting roof lid to back wall
  for (const hx of [HX0 + 7, HX1 - 9]) {
    setBox(g, hx, SUPER_TOP_Y - 4, HZ0 - 2, hx + 2, SUPER_TOP_Y + 3, HZ0 - 1, 0x383e44, 'metal');
  }
  // Overhanging pitched shingle roof slopes + cream gable end triangles
  for (let dx = -25; dx <= 25; dx++) {
    const absX = Math.abs(dx);
    const ry = 99 - Math.round(absX * 0.88);
    const isCopperEdge = absX >= 23;
    const isDarkCourse = !coarse && absX % 4 === 0;
    const rCol = isCopperEdge ? 0xc97b48 : isDarkCourse ? 0x673424 : 0x8e4a35;
    const rMat = isCopperEdge ? 'metal' : 'wood';
    setBox(g, HCX + dx, ry, HZ0 - 5, HCX + dx, ry + 2, HZ1 + 5, rCol, rMat);
    // Solid cream gable end triangles (front & rear)
    if (absX <= 20) {
      setBox(g, HCX + dx, SUPER_TOP_Y + 1, HZ0, HCX + dx, ry - 1, HZ0 + 2, creamFn, 'wood');
      setBox(g, HCX + dx, SUPER_TOP_Y + 1, HZ1 - 2, HCX + dx, ry - 1, HZ1, creamFn, 'wood');
    }
  }
  // Copper roof ridge cap & finials
  setBox(g, HCX - 2, 99, HZ0 - 6, HCX + 2, 102, HZ1 + 6, 0xc97b48, 'metal');
  // Front & rear copper-trimmed bargeboard fascia accents
  if (!coarse) {
    setBox(g, HCX - 2, 94, HZ1 + 5, HCX + 2, 98, HZ1 + 6, 0xd8a846, 'metal');
    setBox(g, HCX - 2, 94, HZ0 - 6, HCX + 2, 98, HZ0 - 5, 0xd8a846, 'metal');
  }

  return { g };
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const { g } = buildBeehiveVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'gabled_roof_lid_hinge',
      targetNode: 'gabled_roof_lid',
      mode: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(HCX), toWorldY(SUPER_TOP_Y), toWorldZ(HZ0)]),
      minRad: 0,
      maxRad: 1.35,
    }),
    Object.freeze({
      id: 'honey_super_frame_slide',
      targetNode: 'honey_super_frame_rack',
      mode: 'translate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(HCX), toWorldY(66), toWorldZ(HCZ)]),
      minM: 0,
      maxM: 0.28,
    }),
  ]);

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

  return handle;
}

function _w7CraftPaint(g, defaultPreset = 'thatch') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
