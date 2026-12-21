/**
 * 珍珠母贝与黑曜石镶嵌手工台 (c4_pi_furn_mother_of_pearl_inlay_bench)
 * Stage 2 Atomic Asset - Session 4 AT4-05 #10
 *
 * Pelagic Coral Sanctuary fine marquetry & shell-inlay artisan bench at VS = 0.02m:
 * - Curved-leg bleached sea-willow wood frame grounded at y = 0 with bronze foot caps
 * - Twin 3-drawer side cabinets with mother-of-pearl shell lattice fronts and central lap drawer
 * - Tabletop inset with obsidian thin-sheet cutting mat, compartmentalized mother-of-pearl sorting tray, and lacquer workpiece
 * - Rear miniature hand-chisel organizer rack and scalloped pearl-shell shade warm bench lamp (emissive_lamp)
 * - Front catch-leather debris apron and sea-blue fine linen polishing cloth via clothParts (pin: 'top')
 */

import { grid, finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const entryId = 'c4_pi_furn_mother_of_pearl_inlay_bench';

export const spec = Object.freeze({
  id: entryId,
  name: '珍珠母贝与黑曜石镶嵌手工台',
  category: 'furnishing',
  voxelSizeMeters: 0.02,
  signals: ['station'],
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: [
    {
      id: 'sock_c4_pi_furn_mother_of_pearl_inlay_bench_primary',
      approachLocal: { position: { x: 0, y: 0, z: 0.94 } },
      contactLocal: { position: { x: 0, y: 0.88, z: 0.34 } },
      exitLocal: { position: { x: 0, y: 0, z: 1.02 } },
    },
  ],
});

export const atomicSpec = hostSpec(
  {
    id: 'inlay_bench_station',
    kind: 'station',
    domain: 'shell_inlay',
    socket: 'sock_c4_pi_furn_mother_of_pearl_inlay_bench_primary',
    at: [0, 0.88, 0],
  },
  {
    id: 'inlay_tray_surface',
    kind: 'surface',
    socket: 'sock_c4_pi_furn_mother_of_pearl_inlay_bench_primary',
    at: [0, 0.88, 0],
    clearanceM: [0.64, 0.26, 0.42],
    accepts: ['mother_of_pearl', 'obsidian_shard', 'inlay_chisel', 'lacquer_box'],
  }
);

const VS = 0.02;
const DIM_X = 88;
const DIM_Y = 78;
const DIM_Z = 42;

// Exact occupied bounds: gx in [4, 83] -> center 44.0; gz in [4, 37] -> center 21.0
const OCC_CX = 44.0;
const OCC_CZ = 21.0;

const PAL = Object.freeze({
  driftLight: '#cfc5b4',
  driftMid: '#b5a894',
  driftDark: '#8f816d',
  teakDark: '#3d2c23',
  lacquerDark: '#231b1c',
  obsidianDark: '#1b1d24',
  obsidianEdge: '#2f3442',
  pearlWhite: '#ebeae4',
  pearlTeal: '#9fd4cc',
  pearlRose: '#e3c7cd',
  pearlLavender: '#c2bedb',
  brassDark: '#8c6d32',
  brassMid: '#b89242',
  brassBright: '#deb962',
  steelBright: '#9aa4b0',
  coralAccent: '#c46c5a',
  ceramicPot: '#d4ccc0',
  lampWarm: '#ffd584',
});

function toLocal(gx, gy, gz) {
  return [
    +((gx - OCC_CX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - OCC_CZ) * VS).toFixed(4),
  ];
}

function drawCurvedLeg(g, baseX, baseZ, sx, sz) {
  // Grounded bronze foot ferrule (gy = 0..2), strictly grounded at gy = 0
  g.box(baseX - 1, 0, baseZ - 1, baseX + 1, 2, baseZ + 1, PAL.brassDark, 'metal');
  // Graceful cabriole S-curve rising from gy = 3 to gy = 40
  for (let y = 3; y <= 40; y++) {
    const t = (y - 3) / 37;
    const wave = Math.sin(t * Math.PI) * 1.8;
    const lx = Math.round(baseX + sx * wave);
    const lz = Math.round(baseZ + sz * wave * 0.65);
    g.box(lx - 1, y, lz - 1, lx + 1, y, lz + 1, y > 34 ? PAL.driftLight : PAL.driftMid);
  }
}

function buildInlayBenchGrid(isLod1) {
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // 1. Four Curved Bleached Sea-Willow Legs & Lower Stretcher Rails (gy = 0..40)
  drawCurvedLeg(g, 7, 7, -1, -1);
  drawCurvedLeg(g, 80, 7, 1, -1);
  drawCurvedLeg(g, 7, 34, -1, 1);
  drawCurvedLeg(g, 80, 34, 1, 1);

  // Lower curved stretcher bars & side raw-shell storage shelves (gy = 7..9)
  g.box(7, 7, 7, 27, 8, 34, PAL.driftDark);
  g.box(60, 7, 7, 80, 8, 34, PAL.driftDark);
  g.box(27, 7, 7, 60, 9, 9, PAL.driftMid);
  // Raw pearl oyster shell & obsidian supply tray resting on left lower shelf
  g.box(10, 9, 13, 24, 13, 28, PAL.teakDark);
  g.clearBox(11, 10, 14, 23, 13, 27);
  g.box(12, 10, 15, 17, 12, 20, PAL.pearlWhite);
  g.box(18, 10, 18, 22, 12, 24, PAL.obsidianDark);
  g.box(13, 10, 22, 18, 11, 26, PAL.pearlTeal);

  // 2. Twin Multi-Drawer Side Cabinets with Mother-of-Pearl Shell Lattice Fronts (gy = 15..40)
  for (const [cx0, cx1] of [
    [6, 27],
    [60, 81],
  ]) {
    g.box(cx0, 15, 6, cx1, 40, 34, PAL.driftMid);
    // 3 Drawer tiers per side cabinet
    for (const [dy0, dy1] of [
      [17, 23],
      [25, 31],
      [33, 39],
    ]) {
      g.box(cx0 + 2, dy0, 34, cx1 - 2, dy1, 34, PAL.teakDark);
      g.box(cx0 + 3, dy0 + 1, 35, cx1 - 3, dy1 - 1, 35, PAL.driftLight);
      // Mother-of-pearl lattice inlay bars across drawer face
      if (!isLod1) {
        for (let lx = cx0 + 5; lx <= cx1 - 5; lx += 4) {
          g.box(lx, dy0 + 1, 35, lx, dy1 - 1, 35, PAL.pearlWhite);
        }
        g.box(cx0 + 4, Math.floor((dy0 + dy1) / 2), 35, cx1 - 4, Math.floor((dy0 + dy1) / 2), 35, PAL.pearlTeal);
      }
      // Small brass & coral bead drawer pull
      const mx = Math.floor((cx0 + cx1) / 2);
      const my = Math.floor((dy0 + dy1) / 2);
      g.box(mx - 1, my, 36, mx + 1, my, 36, PAL.brassBright, 'metal');
    }
  }

  // Center shallow lap-drawer bridging knee-space (gx = 28..59, gy = 35..40)
  g.box(28, 35, 6, 59, 40, 34, PAL.driftDark);
  g.box(30, 36, 35, 57, 39, 35, PAL.driftLight);
  g.box(37, 37, 36, 39, 37, 36, PAL.brassBright, 'metal');
  g.box(48, 37, 36, 50, 37, 36, PAL.brassBright, 'metal');

  // 3. Bleached Sea-Willow Tabletop & Obsidian Thin-Sheet Cutting Mat (gy = 41..44)
  // Exact symmetric outer bounds: gx in [4, 83], gz in [4, 37]
  g.box(4, 41, 4, 83, 43, 37, PAL.driftLight);
  // Subtle brass corner brackets
  for (const [bx0, bz0, bx1, bz1] of [
    [4, 4, 6, 6],
    [81, 4, 83, 6],
    [4, 35, 6, 37],
    [81, 35, 83, 37],
  ]) {
    g.box(bx0, 41, bz0, bx1, 43, bz1, PAL.brassMid, 'metal');
  }
  // Raised anti-roll side rims on left & right edges (gy = 44)
  g.box(4, 44, 4, 5, 44, 35, PAL.driftDark);
  g.box(82, 44, 4, 83, 44, 35, PAL.driftDark);

  // Central inset obsidian thin-sheet cutting mat (top flush at gy = 43 -> y = 0.88m for inlay_tray_surface)
  g.box(27, 43, 13, 60, 43, 34, PAL.obsidianDark);
  g.box(27, 43, 13, 60, 43, 13, PAL.obsidianEdge);
  g.box(27, 43, 34, 60, 43, 34, PAL.brassMid, 'metal');

  // Left compartmentalized mother-of-pearl sorting tray (gx = 8..24, gy = 44..45, gz = 14..32)
  g.box(8, 44, 14, 24, 45, 32, PAL.lacquerDark);
  g.clearBox(9, 45, 15, 23, 45, 31);
  // Tray divider ribs
  g.box(16, 45, 15, 16, 45, 31, PAL.driftMid);
  g.box(9, 45, 20, 23, 45, 20, PAL.driftMid);
  g.box(9, 45, 26, 23, 45, 26, PAL.driftMid);
  // Sorted pearlescent white, iridescent teal, rose mother-of-pearl slivers & obsidian micro-chips
  g.box(10, 45, 16, 14, 45, 19, PAL.pearlWhite);
  g.box(18, 45, 16, 22, 45, 19, PAL.pearlTeal);
  g.box(10, 45, 21, 14, 45, 25, PAL.pearlRose);
  g.box(18, 45, 21, 22, 45, 25, PAL.pearlLavender);
  g.box(10, 45, 27, 14, 45, 30, PAL.obsidianDark);
  g.box(18, 45, 27, 22, 45, 30, PAL.pearlWhite);

  // Right half-finished lacquer inlay jewelry box & precision files (gx = 63..79, gy = 44..47, gz = 16..31)
  g.box(64, 44, 17, 77, 47, 27, PAL.lacquerDark);
  // Delicate pearl-white & teal crescent inlay motif on box lid
  g.box(67, 47, 20, 74, 47, 24, PAL.pearlWhite);
  g.box(69, 47, 21, 72, 47, 23, PAL.pearlTeal);
  // Slender inlay files resting on front-right edge
  g.box(64, 44, 30, 71, 44, 30, PAL.steelBright, 'metal');
  g.box(72, 44, 30, 76, 44, 30, PAL.coralAccent);
  if (!isLod1) {
    g.box(66, 44, 32, 72, 44, 32, PAL.steelBright, 'metal');
    g.box(73, 44, 32, 77, 44, 32, PAL.teakDark);
  }

  // 4. Rear Hand-Chisel Organizer Rack & Small Adhesive/Pigment Cubbies (gx = 6..81, gy = 44..59, gz = 4..10)
  g.box(6, 44, 4, 81, 56, 6, PAL.driftMid);
  g.box(5, 57, 4, 82, 58, 7, PAL.driftLight);
  // Side wing divider brackets & small reagent cubby shelves
  for (const wx of [6, 24, 63, 80]) {
    g.box(wx, 44, 5, wx + 1, 57, 10, PAL.driftDark);
  }
  g.box(7, 50, 6, 24, 51, 10, PAL.driftLight);
  g.box(64, 50, 6, 80, 51, 10, PAL.driftLight);
  // Small dry ceramic paste pots & coral resin jars on cubbies
  g.box(10, 52, 7, 13, 55, 9, PAL.ceramicPot);
  g.box(16, 52, 7, 19, 54, 9, PAL.coralAccent);
  g.box(67, 52, 7, 70, 55, 9, PAL.ceramicPot);

  // Slotted brass hand-chisel rack across center backboard (gx = 27..60, gy = 52..53)
  g.box(27, 52, 7, 60, 53, 9, PAL.brassMid, 'metal');
  // Row of 7 miniature inlay chisels, gouges & gravers
  const chiselXs = [30, 35, 40, 44, 49, 53, 57];
  for (let i = 0; i < chiselXs.length; i++) {
    if (isLod1 && i % 2 === 1) continue;
    const cx = chiselXs[i];
    // Steel chisel blade below rack bar
    g.box(cx, 46, 8, cx, 51, 8, PAL.steelBright, 'metal');
    // Brass ferrule & turned wood handle above rack bar
    g.box(cx, 54, 8, cx, 54, 8, PAL.brassBright, 'metal');
    g.box(cx, 55, 8, cx, 58 + (i % 2), 8, i % 2 === 0 ? PAL.teakDark : PAL.coralAccent);
  }

  // 5. Scalloped Mother-of-Pearl Shell-Shade Warm Bench Lamp (rear-right, gx = 62..76, gy = 44..73, gz = 7..19)
  g.box(72, 44, 8, 76, 46, 12, PAL.brassDark, 'metal');
  g.box(74, 47, 10, 74, 65, 10, PAL.brassMid, 'metal');
  // Arched swan-neck brass arm curving forward-left over the inlay mat
  g.box(69, 65, 10, 74, 69, 13, PAL.brassBright, 'metal');
  g.box(65, 68, 12, 70, 71, 16, PAL.brassMid, 'metal');
  // Fluted scalloped shell lamp shade (pearl-white & pale rose exterior, hollow underside)
  g.box(62, 65, 13, 69, 69, 20, PAL.pearlWhite);
  g.box(63, 70, 14, 68, 71, 19, PAL.pearlRose);
  if (!isLod1) {
    // Scalloped radial shell ribs along hood rim
    g.box(62, 65, 14, 62, 68, 14, PAL.pearlTeal);
    g.box(69, 65, 14, 69, 68, 14, PAL.pearlTeal);
    g.box(65, 65, 20, 66, 68, 20, PAL.pearlRose);
  }
  g.clearBox(63, 65, 14, 68, 67, 19);
  // Warm filament bulb inside shell shade (emissive_lamp)
  g.box(65, 66, 16, 66, 66, 17, PAL.lampWarm, 'emissive_lamp');

  // 6. Brass Attachment Bars for Front Catch-Leather Apron & Side Sea-Blue Linen Cloth
  g.box(31, 40, 36, 56, 40, 37, PAL.brassMid, 'metal');
  g.box(82, 39, 15, 83, 39, 27, PAL.brassMid, 'metal');

  return g;
}

function buildClothParts() {
  return [
    {
      name: 'front_leather_catch_apron',
      pin: 'top',
      color: '#8f6542',
      size: [0.46, 0.36],
      amplitude: 0.015,
      phase: 0.2,
      position: toLocal(43.5, 31, 37.3),
      rotation: [0, 0, 0],
    },
    {
      name: 'sea_blue_linen_cloth',
      pin: 'top',
      color: '#3c7a8c',
      size: [0.24, 0.42],
      amplitude: 0.025,
      phase: 1.4,
      position: toLocal(83.3, 28.5, 21),
      rotation: [0, Math.PI / 2, 0],
    },
  ];
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = buildInlayBenchGrid(isLod1);
  const clothParts = buildClothParts();

  const handle = finish(id, g, ctx, {
    groundOffsetY: 0,
    clothParts,
  });

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];

  if (handle.bounds?.min && typeof handle.bounds.min.y === 'number' && Math.abs(handle.bounds.min.y) < 1e-4) {
    handle.bounds.min.y = 0;
  }

  return handle;
}

function _w7CraftPaint(g, defaultPreset = 'timber') {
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
  const toHex = (c) => {
    if (typeof c === 'number' && Number.isFinite(c)) return c;
    if (typeof c === 'string') {
      const m = /^(?:#|0x)?([0-9a-f]{6})$/i.exec(c.trim());
      if (m) return parseInt(m[1], 16);
    }
    return null;
  };
  g.set = (x, y, z, colorHex, matKey = 1) => {
    const h = toHex(colorHex);
    if (h !== null) {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, h), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    const h = toHex(colorHex);
    if (h !== null) {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, h), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    const h = toHex(colorHex);
    if (h !== null) {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, h), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
