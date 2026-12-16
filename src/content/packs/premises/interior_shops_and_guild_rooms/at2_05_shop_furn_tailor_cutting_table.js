/**
 * c8_shop_furn_tailor_cutting_table - 裁缝宽幅剪裁长桌 (Pale Oak Broad Tailor Cutting Table)
 * AT2-05 Seat 3 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host cutting table: zero baked unrolled cloth, fabric bolts, tailor shears, chalk,
 *   pincushions, or pattern parchment; all textiles and tools dock through atomicSpec ports
 * - Six grounded turned walnut-and-oak legs (Y = 0.0m flush) with brass leveling ferrules
 * - Double-tier empty slatted broad-bolt lower racks with curved cradle ribs and brass stop rods
 * - Three flat under-apron pattern and button drawers (pattern_button_drawer) with brass cup pulls
 * - Wide pale-oak butcher-block cutting slab inlaid with graduated brass measurement rules along
 *   both the front and right edges, plus an end-mounted rotating bolt-feed spindle roller
 *   (bolt_feed_roller) with cast-iron brackets and brass hand-crank wheel
 * - Full v1 atomicSpec validated by readAtomicSpec: tailoring station, bolt roller input,
 *   cut garment output, cutting board surface, lower bolt rack display, and 9-slot drawer storage
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.016;
const W = 136;
const H = 66;
const D = 84;

const CX = 68;
const CZ = 42;

const TABLE_TOP_Y = 54;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c8_shop_furn_tailor_cutting_table';

export const spec = Object.freeze({
  id: entryId,
  name: '裁缝宽幅剪裁长桌',
  nameEn: 'Pale Oak Broad Tailor Cutting Table',
  category: 'furnishing',
  functionalSlotType: 'workbench_anvil',
  lore: '宽大平滑的浅橡木拼板剪裁工作长桌，桌沿与侧边齐平镶嵌黄铜英寸刻度标尺，左端装有带手摇轮的可转动卷布托轴，桌下设双层空置大匹布料托架与三组扁平样板纸及纽扣抽屉。',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: toWorldY(62),
  palette: Object.freeze({
    oakDark: 0x4b3221,
    oakWarm: 0x875e3c,
    oakPale: 0xc2996b,
    oakHoney: 0xd4ae7f,
    brassGold: 0xdfb14c,
    ironCast: 0x30333a,
    inkTick: 0x2c1d13,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(TABLE_TOP_Y),
  storageProfile: Object.freeze({
    slots: 9,
    kind: 'tailor_pattern_and_notion_drawers',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'pattern_button_drawer',
      kind: 'slide_drawer',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(68), toWorldY(43), toWorldZ(71)]),
      minM: 0,
      maxM: 0.34,
    }),
    Object.freeze({
      node: 'bolt_feed_roller',
      kind: 'rotate_spindle',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(5), toWorldY(56), toWorldZ(41)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_cutting_front',
      actionId: 'cut_garment_pattern',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.08 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.72 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.24 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_pattern_drawer',
      actionId: 'open_tailor_pattern_drawers',
      part: 'pattern_button_drawer',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.14 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.78 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.3 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_bolt_roller',
      actionId: 'load_fabric_bolt_roller',
      part: 'bolt_feed_roller',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -1.48, y: 0.0, z: 0.0 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -1.16, y: 0.0, z: 0.0 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -1.64, y: 0.0, z: 0.0 }),
      }),
      yawRad: Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_bolt_shelf',
      actionId: 'stow_fabric_bolts',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.12 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.76 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.28 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'tailoring_station',
      kind: 'station',
      domain: 'tailoring',
      socket: 'sock_cutting_front',
      at: [toWorldX(68), toWorldY(TABLE_TOP_Y), toWorldZ(41)],
    },
    {
      id: 'fabric_bolt_input',
      kind: 'input',
      socket: 'sock_bolt_roller',
      node: 'bolt_feed_roller',
      at: [toWorldX(5), toWorldY(56), toWorldZ(41)],
      accepts: ['fabric_bolt', 'silk_roll', 'linen_roll', 'wool_bolt'],
      slots: 2,
    },
    {
      id: 'cut_garment_output',
      kind: 'output',
      socket: 'sock_cutting_front',
      at: [toWorldX(104), toWorldY(TABLE_TOP_Y), toWorldZ(41)],
      accepts: ['cut_garment_panel', 'tailored_cloth', 'garment_draft'],
      slots: 4,
    },
    {
      id: 'cutting_board_surface',
      kind: 'surface',
      socket: 'sock_cutting_front',
      at: [toWorldX(66), toWorldY(TABLE_TOP_Y), toWorldZ(41)],
      accepts: ['fabric_bolt', 'tailor_shears', 'tailor_chalk', 'pincushion', 'pattern_paper'],
      clearanceM: [1.65, 0.45, 0.92],
    },
    {
      id: 'lower_bolt_rack_display',
      kind: 'display',
      socket: 'sock_bolt_shelf',
      at: [toWorldX(68), toWorldY(29), toWorldZ(41)],
      accepts: ['fabric_bolt', 'silk_roll', 'velvet_bolt', 'linen_roll'],
      clearanceM: [1.55, 0.32, 0.72],
    },
    {
      id: 'pattern_button_drawer_storage',
      kind: 'storage',
      socket: 'sock_pattern_drawer',
      node: 'pattern_button_drawer',
      at: [toWorldX(68), toWorldY(43), toWorldZ(56)],
      accepts: ['pattern_paper', 'button_card', 'thread_spool', 'tailor_chalk', 'tailor_shears', 'needle_case'],
      slots: 9,
    },
  ],
};

function addTurnedLeg(g, cx, cz, matDark, matWarm, matBrass, detailed) {
  // Grounded brass foot ferrule flush at y = 0..2
  g.box(cx - 2, 0, cz - 2, cx + 2, 2, cz + 2, matBrass, 'metal');
  // Lower turned bun foot & ankle
  g.box(cx - 3, 3, cz - 3, cx + 3, 7, cz + 3, matDark, 'wood');
  g.box(cx - 2, 8, cz - 2, cx + 2, 11, cz + 2, matWarm, 'wood');
  // Lower shelf mortise block (y = 12..15)
  g.box(cx - 3, 12, cz - 3, cx + 3, 15, cz + 3, matDark, 'wood');
  // Main leg column (y = 16..48)
  g.box(cx - 2, 16, cz - 2, cx + 2, 48, cz + 2, matDark, 'wood');
  // Upper shelf mortise block (y = 25..28)
  g.box(cx - 3, 25, cz - 3, cx + 3, 28, cz + 3, matDark, 'wood');
  if (detailed) {
    g.box(cx - 3, 20, cz - 3, cx + 3, 21, cz + 3, matWarm, 'wood');
    g.box(cx - 3, 34, cz - 3, cx + 3, 35, cz + 3, matWarm, 'wood');
    g.box(cx - 3, 46, cz - 3, cx + 3, 48, cz + 3, matBrass, 'metal');
  }
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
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
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const detailed = lod === 0;

  const g = grid(W, H, D, VS);
  const P = spec.palette;

  // 1. Six grounded turned legs (x = 14, 68, 122; z = 14, 68)
  for (const lx of [14, 68, 122]) {
    for (const lz of [14, 68]) {
      addTurnedLeg(g, lx, lz, P.oakDark, P.oakWarm, P.brassGold, detailed);
    }
    // Cross-depth rails at both lower and upper bolt-shelf heights
    g.box(lx - 1, 12, 16, lx + 1, 14, 66, P.oakDark, 'wood');
    g.box(lx - 1, 26, 16, lx + 1, 28, 66, P.oakDark, 'wood');
  }

  // 2. Double-tier empty broad-bolt under-shelves (y = 12..14 and y = 26..28)
  for (const sy of [12, 26]) {
    // Longitudinal front & rear rails
    g.box(16, sy, 13, 120, sy + 2, 15, P.oakDark, 'wood');
    g.box(16, sy, 67, 120, sy + 2, 69, P.oakDark, 'wood');
    // Slatted pale-oak bolt support deck (slatted in LOD0, unified slab in LOD1)
    if (detailed) {
      for (let sz = 17; sz <= 65; sz += 6) {
        g.box(16, sy + 1, sz, 120, sy + 2, sz + 3, P.oakPale, 'wood');
      }
      // Brass bolt-retention divider rods across the shelf
      for (const rx of [41, 95]) {
        g.box(rx, sy + 3, 16, rx, sy + 3, 66, P.brassGold, 'metal');
      }
    } else {
      g.box(16, sy + 1, 16, 120, sy + 2, 66, P.oakPale, 'wood');
    }
  }

  // 3. Under-apron housing & three flat pattern/button drawers (y = 38..48, x = 12..124, z = 12..70)
  g.box(12, 38, 12, 124, 48, 70, P.oakDark, 'wood');
  // Hollow leg-clearance recess under drawers kept clean; front faces at z = 70..71
  const drawerSpans = [
    [18, 48],
    [53, 83],
    [88, 118],
  ];
  for (const [x0, x1] of drawerSpans) {
    const midX = Math.floor((x0 + x1) / 2);
    g.box(x0, 40, 70, x1, 46, 71, P.oakWarm, 'wood');
    // Brass cup pull handle
    g.box(midX - 3, 42, 72, midX + 3, 44, 72, P.brassGold, 'metal');
    if (detailed) {
      // Pale-oak bevel border & brass index label frame on each drawer front
      g.box(x0 + 2, 41, 71, x1 - 2, 41, 71, P.oakPale, 'wood');
      g.box(x0 + 2, 45, 71, x1 - 2, 45, 71, P.oakPale, 'wood');
      g.box(midX - 4, 42, 71, midX - 4, 44, 71, P.ironCast, 'metal');
      g.box(midX + 4, 42, 71, midX + 4, 44, 71, P.ironCast, 'metal');
    }
  }

  // 4. Wide pale-oak butcher-block cutting tabletop (x = 8..128, y = 49..53, z = 8..74)
  g.box(8, 49, 8, 128, 53, 74, P.oakDark, 'wood');
  if (detailed) {
    // Alternating pale-oak and honey-oak butcher-block strips on top surface (y = 52..53)
    for (let pz = 10; pz <= 70; pz += 4) {
      const stripMat = ((pz - 10) / 4) % 2 === 0 ? P.oakPale : P.oakHoney;
      g.box(10, 52, pz, 125, 53, Math.min(71, pz + 3), stripMat, 'wood');
    }
    // Mortised brass corner reinforcement brackets
    for (const bx of [8, 126]) {
      for (const bz of [8, 72]) {
        g.box(bx, 50, bz, bx + 2, 53, bz + 2, P.brassGold, 'metal');
      }
    }
  } else {
    g.box(10, 52, 10, 125, 53, 71, P.oakPale, 'wood');
  }

  // 5. Flush inlaid brass yard/inch measurement rules along front & right edges (y = 53)
  g.box(14, 53, 72, 122, 53, 73, P.brassGold, 'metal');
  g.box(126, 53, 12, 127, 53, 70, P.brassGold, 'metal');
  if (detailed) {
    // Engraved dark graduation ticks along front rule
    for (let tx = 16; tx <= 120; tx += 4) {
      g.set(tx, 53, 72, P.inkTick, 'metal');
      if ((tx - 16) % 12 === 0) {
        g.set(tx, 53, 73, P.inkTick, 'metal');
      }
    }
    // Engraved graduation ticks along right rule
    for (let tz = 14; tz <= 68; tz += 4) {
      g.set(126, 53, tz, P.inkTick, 'metal');
    }
  }

  // 6. Left-end rotating fabric-bolt feed spindle roller (x = 2..10, y = 47..59, z = 12..72)
  // Twin cast-iron U-yoke support brackets bolted to the left end of the table
  for (const bz of [13, 68]) {
    g.box(4, 49, bz, 9, 53, bz + 2, P.ironCast, 'metal');
    g.box(4, 54, bz, 6, 58, bz + 2, P.ironCast, 'metal');
    if (detailed) {
      g.box(4, 56, bz, 6, 57, bz + 2, P.brassGold, 'metal'); // brass journal bearing cap
    }
  }
  // Turned oak-and-brass removable bolt-feed roller axle (bare, zero baked cloth)
  g.box(4, 55, 16, 6, 57, 67, P.oakWarm, 'wood');
  g.box(5, 55, 12, 5, 57, 71, P.brassGold, 'metal');
  // Brass tension hand-crank wheel at the front end of the roller (z = 71..72)
  g.box(3, 53, 72, 7, 59, 72, P.brassGold, 'metal');
  if (detailed) {
    g.clearBox(4, 54, 72, 6, 58, 72);
    g.set(5, 56, 72, P.ironCast, 'metal');
    g.box(5, 58, 73, 5, 58, 74, P.oakDark, 'wood'); // crank handle knob
  }

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'pattern_button_drawer_slide',
      targetNode: 'pattern_button_drawer',
      mode: 'translate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(68), toWorldY(43), toWorldZ(71)]),
      minM: 0,
      maxM: 0.34,
    }),
    Object.freeze({
      id: 'bolt_feed_roller_spin',
      targetNode: 'bolt_feed_roller',
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(5), toWorldY(56), toWorldZ(41)]),
      minRad: 0,
      maxRad: 6.2832,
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
