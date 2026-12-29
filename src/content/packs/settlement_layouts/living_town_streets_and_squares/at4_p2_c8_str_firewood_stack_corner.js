/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/at4_p2_c8_str_firewood_stack_corner.js
 * Phase 2 (S2_PHASE2) Wave P2A12 Seat 1 Standalone Atomic Furnishing Module:
 * `c8_str_firewood_stack_corner` - 市镇街角柴棚木架宿主 (Slate-Hooded Firewood Shed Rack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: living-town alleyway rain-sheltered timber firewood shed
 *     with six dressed-stone anti-damp footing blocks resting flush on Y = 0, elevated ventilated
 *     slatted drying grate deck (`surfaceTopY = 0.198m`), four heavy corner oak posts with
 *     cross-braced slatted sidewalls and ventilated backboards, single-slope overlapping
 *     slate-shingle lean-to roof, East-post empty forged-iron axe-hanging ring and rest fork,
 *     and West-post weathered street-corner allotment number plaque.
 *  2. Strictly zero baked pickupable firewood or tools (no baked split firewood piles, log
 *     bundles, chopping axes, tree-stump chopping blocks, or lanterns); all firewood stacking,
 *     bay storage, tool hanging, and plaque reading bind dynamically via `atomicSpec` (`storage`,
 *     `cargo`, `display`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'firewood_shed_rack'`
 *     with `slots === 20`, single-mesh discipline (zero `articulations`, zero `socket.part`,
 *     zero `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y
 *     === 0`, `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_firewood_stack_corner';

const VS = 0.018; // 18mm stone footings, heavy timber posts, slatted drying grate & slate shingles
const DIM_X = 104; // 1.872m width (two-bay alleyway firewood shed)
const DIM_Y = 92; // 1.656m height at rear lean-to ridge
const DIM_Z = 52; // 0.936m depth including overhanging rain-shed eaves

const CX = 52;
const DECK_TOP_GY = 11;
const SURFACE_TOP_Y = +(DECK_TOP_GY * VS).toFixed(4); // 0.198m elevated ventilated timber grate deck

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '市镇街角柴棚木架',
  nameEn: 'Slate-Hooded Firewood Shed Rack',
  lore: '市镇街角屋檐下专设的防雨木构柴棚，六块防潮垫石托起离地通风木格栅底座，四角重型原木立柱配交叉围栏与单坡石板瓦防雨斜檐，侧挂空置挂斧铁环与街角编目木牌，柴仓净空待装。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.62,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'town_street',
    'alley_corner',
    'firewood_shed',
    'storage_rack',
    'atomic_host',
    'p2a12',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'firewood_shed_rack',
    slots: 20,
    capacityKg: 240,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_shed_front',
      role: 'firewood_shed_front',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(66) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(54) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(70) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_shed_east',
      role: 'firewood_shed_axe_hook',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(116), y: 0, z: toLocalZ(35) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(104), y: 0, z: toLocalZ(35) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(120), y: 0, z: toLocalZ(35) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(32),
      z: toLocalZ(26),
      hx: +(18 * VS).toFixed(4),
      hz: +(12 * VS).toFixed(4),
    }),
    Object.freeze({
      x: toLocalX(72),
      z: toLocalZ(26),
      hx: +(18 * VS).toFixed(4),
      hz: +(12 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_firewood_bay',
      kind: 'storage',
      socket: 'sock_shed_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(26)]),
      accepts: Object.freeze([
        'split_firewood',
        'kindling_bundle',
        'oak_log',
        'birch_log',
        'charcoal_sack',
      ]),
      slots: 20,
    }),
    Object.freeze({
      id: 'cargo_firewood_bay_west',
      kind: 'cargo',
      socket: 'sock_shed_front',
      at: Object.freeze([toLocalX(32), SURFACE_TOP_Y, toLocalZ(26)]),
      accepts: Object.freeze([
        'crate',
        'cargo_crate',
        'barrel',
        'sack',
        'grain_sack',
        'burlap_sack',
      ]),
      clearanceM: Object.freeze([0.68, 0.96, 0.48]),
    }),
    Object.freeze({
      id: 'cargo_firewood_bay_east',
      kind: 'cargo',
      socket: 'sock_shed_front',
      at: Object.freeze([toLocalX(72), SURFACE_TOP_Y, toLocalZ(26)]),
      accepts: Object.freeze([
        'crate',
        'cargo_crate',
        'barrel',
        'sack',
        'grain_sack',
        'burlap_sack',
      ]),
      clearanceM: Object.freeze([0.68, 0.96, 0.48]),
    }),
    Object.freeze({
      id: 'display_axe_hook_east',
      kind: 'display',
      socket: 'sock_shed_east',
      at: Object.freeze([toLocalX(97), toLocalY(48), toLocalZ(35)]),
      accepts: Object.freeze([
        'axe',
        'hatchet',
        'tool',
        'lantern',
        'lantern_small',
      ]),
      clearanceM: Object.freeze([0.22, 0.72, 0.24]),
    }),
    Object.freeze({
      id: 'text_alley_shed_plaque',
      kind: 'text',
      socket: 'sock_shed_front',
      at: Object.freeze([toLocalX(11), toLocalY(58), toLocalZ(44)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    stoneDark: paint('ashlar', 0x50565e),
    stoneMain: paint('ashlar', 0x6c737c),
    stoneLight: paint('ashlar', 0x878e98),
    timberMain: paint('timber', 0x7d5837),
    timberLight: paint('timber', 0x99704a),
    timberDark: paint('timber', 0x523720),
    timberWeathered: paint('timber', 0x6b5038),
    slateDark: paint('tile', 0x323942),
    slateMid: paint('tile', 0x454f5c),
    slateLight: paint('tile', 0x5b6778),
    ironDark: paint('metal', 0x242830),
    ironMid: paint('metal', 0x434c5b),
    plaqueChalk: paint('plaster', 0xdcd3be),
  };

  // 1. Six dressed-stone anti-damp footing blocks grounded flush on Y = 0
  for (const sx0 of [7, 48, 88]) {
    for (const sz0 of [7, 35]) {
      g.box(sx0, 0, sz0, sx0 + 9, 5, sz0 + 8, pal.stoneMain, 'ashlar');
      g.box(sx0, 0, sz0, sx0 + 9, 2, sz0 + 8, pal.stoneDark, 'ashlar');
      g.box(sx0 + 1, 4, sz0 + 1, sx0 + 8, 6, sz0 + 7, pal.stoneLight, 'ashlar');
    }
  }

  // Two longitudinal heavy timber floor sleepers & elevated ventilated slatted grate deck (top = gy 11 => 0.198m)
  g.box(8, 6, 9, 96, 9, 13, pal.timberDark, 'timber');
  g.box(8, 6, 37, 96, 9, 41, pal.timberDark, 'timber');
  g.box(8, 6, 23, 96, 9, 27, pal.timberDark, 'timber');
  for (let gx = 10; gx <= 92; gx += 4) {
    const col = (gx / 4) % 2 === 0 ? pal.timberMain : pal.timberLight;
    g.box(gx, 9, 9, gx + 3, 11, 41, col, 'timber');
  }

  // 2. Four heavy corner timber posts, central rear stud & cross-braced slatted walls
  // Rear tall posts (gy = 6..84)
  for (const px0 of [9, 90]) {
    g.box(px0, 6, 9, px0 + 5, 84, 14, pal.timberDark, 'timber');
    g.box(px0 + 1, 6, 10, px0 + 4, 84, 13, pal.timberMain, 'timber');
    g.box(px0, 6, 9, px0 + 5, 11, 14, pal.ironDark, 'forged_metal');
  }
  // Central rear reinforcing stud (keeps bay divided cleanly into West/East loading zones)
  g.box(50, 6, 9, 54, 84, 13, pal.timberWeathered, 'timber');

  // Front shorter posts (gy = 6..72)
  for (const px0 of [9, 90]) {
    g.box(px0, 6, 37, px0 + 5, 72, 42, pal.timberDark, 'timber');
    g.box(px0 + 1, 6, 38, px0 + 4, 72, 41, pal.timberMain, 'timber');
    g.box(px0, 6, 37, px0 + 5, 11, 42, pal.ironDark, 'forged_metal');
  }

  // Sidewalls: horizontal rails + diagonal X-brace slats on West (gx = 10..12) and East (gx = 91..93)
  for (const wx0 of [10, 91]) {
    for (const ry of [18, 36, 54, 67]) {
      g.box(wx0, ry, 14, wx0 + 3, ry + 3, 37, pal.timberMain, 'timber');
    }
    // Diagonal X-bracing inside each sidewall frame (gy = 14..66)
    for (let i = 0; i <= 23; i += 1) {
      const gz = 14 + i;
      const t = i / 23;
      const yA = Math.round(14 + t * 50);
      const yB = Math.round(64 - t * 50);
      g.box(wx0, yA, gz, wx0 + 3, yA + 3, gz + 1, pal.timberWeathered, 'timber');
      g.box(wx0, yB, gz, wx0 + 3, yB + 3, gz + 1, pal.timberWeathered, 'timber');
    }
  }

  // Rear ventilated horizontal backboard slats (spaced with air gaps for firewood seasoning)
  for (let ry = 16; ry <= 76; ry += 7) {
    g.box(14, ry, 10, 90, ry + 4, 12, ry % 2 === 0 ? pal.timberMain : pal.timberWeathered, 'timber');
  }

  // Upper front & rear timber wall plates + diagonal corner knee braces under front header
  g.box(8, 81, 9, 96, 85, 14, pal.timberDark, 'timber');
  g.box(8, 69, 37, 96, 73, 42, pal.timberDark, 'timber');
  for (const [startX, dir] of [[14, 1], [89, -1]]) {
    for (let k = 0; k <= 8; k += 1) {
      g.box(startX + dir * k, 61 + k, 38, startX + dir * k + 1, 63 + k, 41, pal.timberMain, 'timber');
    }
  }

  // 3. Single-slope rain-shed roof: sloped rafters & overlapping weathered slate shingle courses
  // Slope runs from high rear (gz = 4, y = 87) down to overhanging front eave (gz = 48, y = 70)
  function roofBaseY(gz) {
    const t = (gz - 4) / 44;
    return Math.round(87 - t * 17);
  }

  // Five sloped rafters spanning rear wall plate to front eave overhang
  for (const rx0 of [10, 31, 51, 71, 91]) {
    for (let gz = 5; gz <= 47; gz += 1) {
      const ry = roofBaseY(gz);
      g.box(rx0, ry - 3, gz, rx0 + 3, ry, gz + 1, pal.timberDark, 'timber');
    }
  }

  // Overlapping slate shingle roof deck across gx = 4..100, gz = 4..48
  for (let gz = 4; gz <= 48; gz += 1) {
    const ry = roofBaseY(gz);
    const courseIdx = Math.floor((gz - 4) / 4);
    const isOverlapStep = (gz - 4) % 4 === 3;
    for (let gx = 4; gx < 100; gx += 1) {
      const shingleIdx = Math.floor((gx + (courseIdx % 2) * 3) / 6);
      const isSeam = (gx + (courseIdx % 2) * 3) % 6 === 0;
      const col = isSeam
        ? pal.slateDark
        : (shingleIdx % 3 === 0 ? pal.slateLight : (shingleIdx % 2 === 0 ? pal.slateMid : pal.slateDark));
      g.set(gx, ry, gz, pal.timberWeathered, 'timber');
      g.set(gx, ry + 1, gz, col, 'tile');
      if (isOverlapStep) {
        g.set(gx, ry + 2, gz, col, 'tile');
      }
    }
  }
  // Wrought-iron ridge flashing cap along high rear edge & timber fascia drip board along front eave
  g.box(4, 88, 4, 100, 90, 7, pal.ironDark, 'forged_metal');
  g.box(4, 67, 47, 100, 71, 49, pal.timberDark, 'timber');
  g.box(4, 69, 48, 100, 70, 49, pal.ironMid, 'forged_metal');

  // 4. East-post empty forged-iron axe-hanging ring & handle-rest fork (`display_axe_hook_east`)
  // Upper wall plate & hollow forged-iron ring (gx = 95..99, gy = 45..52, gz = 33..38)
  g.box(95, 45, 34, 96, 52, 38, pal.ironDark, 'forged_metal');
  g.box(96, 47, 33, 100, 50, 39, pal.ironMid, 'forged_metal');
  g.clearBox(97, 47, 34, 99, 50, 38);
  // Lower forged-iron handle-rest fork (gy = 24..27)
  g.box(95, 24, 34, 99, 27, 38, pal.ironDark, 'forged_metal');
  g.clearBox(97, 25, 35, 99, 27, 37);

  // 5. West-post weathered street-corner allotment number plaque (`text_alley_shed_plaque`)
  g.box(8, 54, 42, 15, 63, 44, pal.timberDark, 'timber');
  g.box(9, 55, 43, 14, 62, 44, pal.timberWeathered, 'timber');
  // Iron corner tacks & chalk-painted registry numeral bars
  g.set(9, 55, 43, pal.ironMid, 'iron');
  g.set(13, 55, 43, pal.ironMid, 'iron');
  g.set(9, 61, 43, pal.ironMid, 'iron');
  g.set(13, 61, 43, pal.ironMid, 'iron');
  g.box(10, 57, 43, 13, 58, 44, pal.plaqueChalk, 'plaster');
  g.box(10, 59, 43, 13, 60, 44, pal.plaqueChalk, 'plaster');

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.14,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
