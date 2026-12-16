/**
 * c8_shop_furn_pitch_resonance_desk - 制琴师音律共鸣修琴桌 (Walnut and Maple Luthier Pitch Resonance Workbench)
 * AT2-04 Seat 8 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host luthier workbench: zero baked tuning forks, block planes, chisels, half-built instruments,
 *   sheet music, or glue pots; all tools and instruments dock through atomicSpec interaction ports
 * - Grounded turned-walnut leg frame (Y = 0.0m flush) with brass foot ferrules and H-stretcher rails
 * - Under-bench hollow flame-maple acoustic resonance chamber with carved F-style sound slots and
 *   central octagonal sound-hole rosette for testing sympathetic overtones
 * - Right-side three-tier walnut drawer stack (luthier_string_drawer) with maple front inlays and
 *   brass bail pulls for precision strings, knives, and calipers
 * - Recessed non-slip cork repair mat, integrated maple-and-brass pitch reference tuning-pin rail,
 *   and tilting slatted wooden blueprint/music lectern (blueprint_lectern) with brass tilt ratchets
 * - Full v1 atomicSpec validated by readAtomicSpec: lutherie station, repair input, tuned output,
 *   cork mat surface, tilting lectern display, and 8-slot drawer storage matching storageProfile.slots
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.015;
const W = 116;
const H = 88;
const D = 58;

const CX = 58;
const CZ = 29;

const BENCH_TOP_Y = 52;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c8_shop_furn_pitch_resonance_desk';

export const spec = Object.freeze({
  id: entryId,
  name: '制琴师音律共鸣修琴桌',
  nameEn: 'Walnut and Maple Luthier Pitch Resonance Workbench',
  category: 'furnishing',
  functionalSlotType: 'workbench_anvil',
  lore: '深色胡桃木打造的制琴师音律共鸣工作台，台下内嵌中空枫木共鸣试音箱与雕花音孔，右侧配三层精密琴弦修琴刀抽屉，台面设防滑软木修琴垫、黄铜调音弦钉基准排与可调角度曲谱图纸木架。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: toWorldY(84),
  palette: Object.freeze({
    walnutDark: 0x3b2416,
    walnutRich: 0x5c3923,
    mapleFlame: 0xc9965b,
    sprucePale: 0xdeb984,
    corkMat: 0x9b7650,
    feltEmerald: 0x2d5e52,
    brassGold: 0xe0b24c,
    ironDark: 0x2d2e32,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(BENCH_TOP_Y),
  storageProfile: Object.freeze({
    slots: 8,
    kind: 'luthier_string_and_knife_drawers',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'luthier_string_drawer',
      kind: 'slide_drawer',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(88), toWorldY(30), toWorldZ(46)]),
      minM: 0,
      maxM: 0.3,
    }),
    Object.freeze({
      node: 'blueprint_lectern',
      kind: 'hinge_tilt',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(84), toWorldY(54), toWorldZ(19)]),
      minRad: 0,
      maxRad: 0.55,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_luthier_front',
      actionId: 'tune_instrument_pitch',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -0.18, y: 0.0, z: 0.92 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -0.18, y: 0.0, z: 0.58 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -0.18, y: 0.0, z: 1.06 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_luthier_drawer',
      actionId: 'open_luthier_tool_drawers',
      part: 'luthier_string_drawer',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.45, y: 0.0, z: 0.96 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.45, y: 0.0, z: 0.64 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.45, y: 0.0, z: 1.1 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_blueprint_lectern',
      actionId: 'adjust_blueprint_lectern',
      part: 'blueprint_lectern',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.39, y: 0.0, z: 0.88 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.39, y: 0.0, z: 0.56 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.39, y: 0.0, z: 1.02 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'lutherie_station',
      kind: 'station',
      domain: 'lutherie',
      socket: 'sock_luthier_front',
      at: [toWorldX(45), toWorldY(BENCH_TOP_Y), toWorldZ(34)],
    },
    {
      id: 'repair_input_tray',
      kind: 'input',
      socket: 'sock_luthier_front',
      at: [toWorldX(24), toWorldY(BENCH_TOP_Y), toWorldZ(34)],
      accepts: ['instrument_part', 'wood_blank', 'string_set', 'rosin_resin'],
      slots: 4,
    },
    {
      id: 'tuned_instrument_output',
      kind: 'output',
      socket: 'sock_luthier_front',
      at: [toWorldX(62), toWorldY(BENCH_TOP_Y), toWorldZ(34)],
      accepts: ['string_instrument', 'tuned_lute', 'tuned_violin'],
      slots: 2,
    },
    {
      id: 'cork_repair_mat_surface',
      kind: 'surface',
      socket: 'sock_luthier_front',
      at: [toWorldX(44), toWorldY(BENCH_TOP_Y), toWorldZ(34)],
      accepts: ['string_instrument', 'luthier_tool', 'tuning_fork', 'glue_pot'],
      clearanceM: [0.84, 0.55, 0.36],
    },
    {
      id: 'blueprint_lectern_display',
      kind: 'display',
      socket: 'sock_blueprint_lectern',
      node: 'blueprint_lectern',
      at: [toWorldX(84), toWorldY(62), toWorldZ(16)],
      accepts: ['sheet_music', 'luthier_blueprint', 'tuning_chart'],
      clearanceM: [0.56, 0.42, 0.14],
    },
    {
      id: 'string_knife_drawer_storage',
      kind: 'storage',
      socket: 'sock_luthier_drawer',
      node: 'luthier_string_drawer',
      at: [toWorldX(88), toWorldY(30), toWorldZ(30)],
      accepts: ['string_set', 'luthier_knife', 'chisel', 'rosin_cake', 'tuning_peg'],
      slots: 8,
    },
  ],
};

function addTurnedLeg(g, cx, cz, matDark, matRich, matBrass, detailed) {
  // Grounded brass foot ferrule at y = 0..2
  g.box(cx - 2, 0, cz - 2, cx + 2, 2, cz + 2, matBrass, 'metal');
  // Lower turned bun foot and ankle
  g.box(cx - 3, 3, cz - 3, cx + 3, 6, cz + 3, matDark, 'wood');
  g.box(cx - 2, 7, cz - 2, cx + 2, 11, cz + 2, matRich, 'wood');
  // Mid stretcher block
  g.box(cx - 3, 12, cz - 3, cx + 3, 16, cz + 3, matDark, 'wood');
  // Main leg column up to benchtop underside (y = 17..46)
  g.box(cx - 2, 17, cz - 2, cx + 2, 46, cz + 2, matDark, 'wood');
  if (detailed) {
    // Turned collar beads and upper capital ring
    g.box(cx - 3, 24, cz - 3, cx + 3, 25, cz + 3, matRich, 'wood');
    g.box(cx - 3, 39, cz - 3, cx + 3, 40, cz + 3, matRich, 'wood');
    g.box(cx - 3, 44, cz - 3, cx + 3, 46, cz + 3, matBrass, 'metal');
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

  // 1. Four grounded turned walnut legs & H-stretcher rails (Y = 0..46)
  for (const lx of [11, 104]) {
    for (const lz of [12, 45]) {
      addTurnedLeg(g, lx, lz, P.walnutDark, P.walnutRich, P.brassGold, detailed);
    }
    // Side lower stretcher rails
    g.box(lx - 1, 12, 14, lx + 1, 15, 43, P.walnutRich, 'wood');
  }
  // Longitudinal rear and center-lower stretchers
  g.box(13, 12, 12, 102, 15, 14, P.walnutRich, 'wood');
  g.box(13, 12, 27, 102, 15, 30, P.walnutDark, 'wood');

  // 2. Under-bench hollow flame-maple acoustic resonance chamber (left-center: x = 14..70, y = 17..46, z = 13..45)
  g.box(14, 17, 13, 70, 46, 45, P.mapleFlame, 'wood');
  // Dark walnut top and bottom acoustic purfling frames
  g.box(13, 17, 12, 71, 19, 46, P.walnutDark, 'wood');
  g.box(13, 44, 12, 71, 46, 46, P.walnutDark, 'wood');
  g.box(14, 19, 13, 16, 44, 45, P.walnutRich, 'wood');
  g.box(68, 19, 13, 70, 44, 45, P.walnutRich, 'wood');
  // Hollow internal acoustic cavity
  g.clearBox(18, 20, 17, 66, 43, 42);

  // Carved sound ports on front maple resonator panel (z = 42..46)
  for (const fx of [26, 58]) {
    g.clearBox(fx - 1, 25, 42, fx + 1, 38, 46);
    if (detailed) {
      g.box(fx - 2, 24, 45, fx + 2, 24, 45, P.walnutDark, 'wood');
      g.box(fx - 2, 39, 45, fx + 2, 39, 45, P.walnutDark, 'wood');
      g.box(fx - 2, 31, 45, fx - 2, 32, 45, P.walnutDark, 'wood');
      g.box(fx + 2, 31, 45, fx + 2, 32, 45, P.walnutDark, 'wood');
    }
  }
  // Center carved sound rosette on resonator front (x = 42, y = 31)
  g.clearBox(40, 29, 42, 44, 33, 46);
  if (detailed) {
    g.box(38, 27, 45, 46, 28, 45, P.walnutDark, 'wood');
    g.box(38, 34, 45, 46, 35, 45, P.walnutDark, 'wood');
    g.box(38, 29, 45, 39, 33, 45, P.walnutDark, 'wood');
    g.box(45, 29, 45, 46, 33, 45, P.walnutDark, 'wood');
    g.box(39, 28, 45, 45, 28, 45, P.brassGold, 'metal');
    g.box(39, 34, 45, 45, 34, 45, P.brassGold, 'metal');
  }

  // 3. Right-side three-tier walnut drawer cabinet (x = 73..102, y = 17..46, z = 13..45)
  g.box(73, 17, 13, 102, 46, 45, P.walnutDark, 'wood');
  const drawerY = [
    [19, 26],
    [28, 35],
    [37, 44],
  ];
  for (const [y0, y1] of drawerY) {
    g.box(75, y0, 44, 100, y1, 46, P.walnutRich, 'wood');
    const midY = Math.floor((y0 + y1) / 2);
    g.box(85, midY, 47, 90, midY + 1, 47, P.brassGold, 'metal');
    if (detailed) {
      g.box(77, y0 + 1, 46, 98, y0 + 1, 46, P.mapleFlame, 'wood');
      g.box(77, y1 - 1, 46, 98, y1 - 1, 46, P.mapleFlame, 'wood');
      g.box(84, midY, 46, 84, midY + 1, 46, P.ironDark, 'metal');
      g.box(91, midY, 46, 91, midY + 1, 46, P.ironDark, 'metal');
    }
  }

  // 4. Heavy walnut luthier benchtop slab (x = 6..109, y = 47..51, z = 8..49)
  g.box(6, 47, 8, 109, 51, 49, P.walnutDark, 'wood');
  g.box(8, 50, 10, 107, 51, 47, P.walnutRich, 'wood');
  if (detailed) {
    for (const bx of [6, 107]) {
      for (const bz of [8, 47]) {
        g.box(bx, 48, bz, bx + 2, 51, bz + 2, P.brassGold, 'metal');
      }
    }
    g.box(16, 51, 48, 72, 51, 48, P.brassGold, 'metal');
  }

  // 5. Recessed non-slip cork repair mat & fixed emerald felt neck bolster (y = 51, z = 22..45)
  g.box(16, 51, 22, 72, 51, 45, P.corkMat, 'cloth');
  if (detailed) {
    g.box(15, 51, 21, 73, 51, 21, P.walnutDark, 'wood');
    g.box(15, 51, 46, 73, 51, 46, P.walnutDark, 'wood');
    g.box(15, 51, 21, 15, 51, 46, P.walnutDark, 'wood');
    g.box(73, 51, 21, 73, 51, 46, P.walnutDark, 'wood');
  }
  g.box(18, 52, 29, 22, 54, 39, P.walnutRich, 'wood');
  g.box(18, 54, 30, 22, 54, 38, P.feltEmerald, 'cloth');
  g.clearBox(18, 54, 33, 22, 54, 35);

  // 6. Rear low walnut tool-guard gallery rim (x = 7..108, y = 52..57, z = 8..10)
  g.box(7, 52, 8, 108, 57, 10, P.walnutDark, 'wood');
  g.box(7, 52, 8, 9, 57, 22, P.walnutDark, 'wood');
  g.box(106, 52, 8, 108, 57, 22, P.walnutDark, 'wood');
  if (detailed) {
    g.box(7, 58, 8, 9, 59, 10, P.brassGold, 'metal');
    g.box(106, 58, 8, 108, 59, 10, P.brassGold, 'metal');
  }

  // 7. Integrated maple-and-brass pitch reference tuning-pin rail (rear-left: x = 14..58, y = 52..56, z = 12..18)
  g.box(14, 52, 12, 58, 54, 18, P.sprucePale, 'wood');
  g.box(14, 52, 12, 58, 53, 13, P.walnutDark, 'wood');
  const pinStep = detailed ? 4 : 8;
  for (let px = 17; px <= 55; px += pinStep) {
    g.box(px, 55, 14, px + 1, 57, 15, P.brassGold, 'metal');
    if (detailed) {
      g.box(px, 55, 16, px, 56, 16, P.ironDark, 'metal');
    }
  }

  // 8. Tilting adjustable wooden blueprint & sheet-music lectern (rear-right: x = 66..102, y = 52..82, z = 11..21)
  g.box(66, 52, 18, 102, 54, 21, P.walnutRich, 'wood');
  for (const sx of [71, 97]) {
    g.box(sx, 52, 12, sx + 1, 66, 13, P.brassGold, 'metal');
    if (detailed) {
      for (let ny = 55; ny <= 64; ny += 3) {
        g.box(sx, ny, 14, sx + 1, ny, 15, P.ironDark, 'metal');
      }
    }
  }
  for (let i = 0; i <= 27; i += 1) {
    const ly = 54 + i;
    const lz = Math.round(20 - (i * 9) / 27);
    const isFrame = i <= 1 || i >= 26;
    if (isFrame) {
      g.box(66, ly, lz, 102, ly, lz + 1, P.walnutDark, 'wood');
    } else {
      g.box(66, ly, lz, 68, ly, lz + 1, P.walnutDark, 'wood');
      g.box(100, ly, lz, 102, ly, lz + 1, P.walnutDark, 'wood');
      if (!detailed || i % 2 === 0) {
        g.box(69, ly, lz, 99, ly, lz, P.mapleFlame, 'wood');
      } else {
        g.box(69, ly, lz, 99, ly, lz, P.sprucePale, 'wood');
      }
    }
  }
  g.box(66, 54, 20, 102, 55, 22, P.walnutDark, 'wood');
  if (detailed) {
    g.box(74, 56, 21, 75, 58, 22, P.brassGold, 'metal');
    g.box(93, 56, 21, 94, 58, 22, P.brassGold, 'metal');
  }

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'luthier_string_drawer_slide',
      targetNode: 'luthier_string_drawer',
      mode: 'translate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(88), toWorldY(30), toWorldZ(46)]),
      minM: 0,
      maxM: 0.3,
    }),
    Object.freeze({
      id: 'blueprint_lectern_tilt',
      targetNode: 'blueprint_lectern',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(84), toWorldY(54), toWorldZ(19)]),
      minRad: 0,
      maxRad: 0.55,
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
