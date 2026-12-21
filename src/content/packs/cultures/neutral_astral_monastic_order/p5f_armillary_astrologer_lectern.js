/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/p5f_armillary_astrologer_lectern.js
 * Phase 5 Standalone Pure Hard-Voxel Cultural Furnishing Module:
 * `c3_as_furn_armillary_astrologer_lectern` - Octagonal Brass Armillary Astrologer's Lectern (黄铜八角星框观星阅书讲台).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid midnight-indigo bluestone,
 * alabaster, dark walnut, burnished brass, sculpted parchment, and velvet; zero fluid, cloth, or
 * foliage channels):
 *  - Stepped octagonal deep-indigo bluestone plinth with inlaid golden brass 8-point star grounded
 *    cleanly at Y = 0.0m (`groundOffsetY = 0`, `bufMinY = 0`).
 *  - Pierced walnut-and-brass fluted pedestal housing a 3-bay alabaster scroll pigeonhole rack with
 *    rolled celestial parchment scrolls.
 *  - Slanted dark-walnut reading desk fitted with an open gilt-edged star-atlas tome, brass bar
 *    paperweight, sculpted indigo velvet desk pad, and twin warm-flame astral candle sconces
 *    (`3x4x3` `emissive_glow` flames).
 *  - Rear brass octagonal outer star-frame cradling an articulated rotating inner brass armillary
 *    ring assembly (`armillary_inner_rings`, `mode: 'rotate'`, `axis: [0, 1, 0]`, zero double-offset)
 *    with a radiant `4x4x4` `emissive_rune` celestial core visible from front, back, and side night views.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_as_furn_armillary_astrologer_lectern';

const VS = 0.02;
const NX = 74;
const NY = 108;
const NZ = 52;
const CX = 37;
const CZ = 26;
// Symmetric plinth spans x: 2..71 -> (2+71+1)/2 = 37.0, z: 2..49 -> (2+49+1)/2 = 26.0
const MID_X = 37.0;
const MID_Z = 26.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const INDIGO_STONE = paint('ashlar', 0x2a354d);
const INDIGO_DARK = paint('ashlar', 0x1b2234);
const ALABASTER = paint('ashlar', 0xe5e0d5);
const WALNUT_BLACK = paint('timber', 0x3b281c);
const WALNUT_WARM = paint('timber', 0x5c3e2a);
const BRASS_BRIGHT = paint('metal', 0xdcb04a);
const BRASS_AGED = paint('metal', 0x99742b);
const VELVET_INDIGO = paint('silk', 0x263466);
const PARCHMENT = paint('plaster', 0xefe5cc);
const LEATHER_COVER = paint('fur', 0x6b2228);

const EMISSIVE_GLOW_HEX = 0xffcf6a;
const EMISSIVE_RUNE_HEX = 0x66e6ff;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_RUNE = 'emissive_rune';

const pSet = (g, x, y, z, fn, mat = MAT_STONE) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_STONE) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

const stampOctagonLayer = (g, cx, y, cz, rx, rz, fn, mat = MAT_STONE) => {
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z += 1) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      const nx = Math.abs(x - cx) / rx;
      const nz = Math.abs(z - cz) / rz;
      if (nx <= 1.0 && nz <= 1.0 && nx + nz <= 1.45) {
        pSet(g, x, y, z, fn, mat);
      }
    }
  }
};

const stampDeskLamp = (g, cx, baseY, cz) => {
  // Ornate brass saucer & stem
  pBox(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 1, cz + 2, BRASS_AGED, MAT_METAL);
  pBox(g, cx - 1, baseY + 2, cz - 1, cx + 1, baseY + 3, cz + 1, BRASS_BRIGHT, MAT_METAL);
  // Ivory wax candle pillar
  pBox(g, cx - 1, baseY + 4, cz - 1, cx + 1, baseY + 8, cz + 1, PARCHMENT, MAT_STONE);
  // Bright 3x4x3 warm golden flame
  pBox(g, cx - 1, baseY + 9, cz - 1, cx + 1, baseY + 11, cz + 1, EMISSIVE_GLOW_HEX, MAT_GLOW);
  pSet(g, cx, baseY + 12, cz, EMISSIVE_GLOW_HEX, MAT_GLOW);
};

export const spec = Object.freeze({
  id: entryId,
  name: '黄铜八角星框观星阅书讲台',
  nameEn: 'Octagonal Brass Armillary Astrologer Lectern',
  lore: '星象修道会观星塔与星图修院核心读经讲台。深蓝青石八角嵌星基座承托镂空黑胡桃木柱身与下层卷轴格，倾斜大阅书台摊开烫金星图典籍并置双侧星象蜡灯，台后高悬黄铜八角星框与自转星环浑仪，夜间星核与烛火交相辉映。',
  category: 'furnishing',
  domain: 'cultures',
  packId: 'pack_c3_culture_astral_monastic_order',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['station', 'light']),
  tags: Object.freeze([
    'culture_astral_monastic_order',
    'furnishing',
    'lectern',
    'armillary',
    'astrology',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'armillary_inner_rings',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.55,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  footprintMeters: Object.freeze({ width: 1.40, depth: 0.96, height: 2.16 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_lectern_front',
      role: 'station',
      part: 'armillary_inner_rings',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.04, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
    }),
    Object.freeze({
      id: 'sock_atlas_read',
      role: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.06, z: 0.16 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.90 }) }),
    }),
    Object.freeze({
      id: 'sock_lamps_side',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.46, y: 1.24, z: -0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.70, y: 0, z: 0.68 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_astral_study',
      kind: 'station',
      domain: 'astrology',
      socket: 'sock_lectern_front',
      node: 'armillary_inner_rings',
      at: Object.freeze([wx(37), wy(83), wz(15)]),
    }),
    Object.freeze({
      id: 'text_star_atlas',
      kind: 'text',
      socket: 'sock_atlas_read',
      at: Object.freeze([wx(37), wy(53), wz(28)]),
    }),
    Object.freeze({
      id: 'light_astral_lamps',
      kind: 'light',
      socket: 'sock_lamps_side',
      at: Object.freeze([wx(60), wy(66), wz(18)]),
    }),
  ]),
});

function buildLecternGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Stepped Deep-Indigo Bluestone & Brass Star-Inlaid Octagonal Plinth (x: 2..71, z: 2..49, y: 0..8)
  for (let y = 0; y <= 3; y += 1) {
    stampOctagonLayer(g, 36.5, y, 25.5, 34.5, 23.5, y < 2 ? INDIGO_DARK : INDIGO_STONE, MAT_STONE);
  }
  for (let y = 4; y <= 7; y += 1) {
    stampOctagonLayer(g, 36.5, y, 25.5, 30.5, 20.5, y === 7 ? INDIGO_STONE : INDIGO_DARK, MAT_STONE);
  }
  // Inlaid golden brass 8-point compass star on plinth top (y = 7)
  for (let d = -26; d <= 26; d += 1) {
    pSet(g, 37 + d, 7, 26, BRASS_BRIGHT, MAT_METAL);
    if (Math.abs(d) <= 18) pSet(g, 37, 7, 26 + d, BRASS_BRIGHT, MAT_METAL);
    if (Math.abs(d) <= 16) {
      pSet(g, 37 + d, 7, 26 + d, BRASS_AGED, MAT_METAL);
      pSet(g, 37 + d, 7, 26 - d, BRASS_AGED, MAT_METAL);
    }
  }
  // Four corner brass star finials on plinth shoulders
  for (const [fx, fz] of [[12, 12], [61, 12], [12, 39], [61, 39]]) {
    pBox(g, fx - 1, 8, fz - 1, fx + 1, 10, fz + 1, BRASS_AGED, MAT_METAL);
    pSet(g, fx, 11, fz, BRASS_BRIGHT, MAT_METAL);
  }

  // 2. Pierced Celestial Pedestal Columns & Lower 3-Bay Scroll Rack (x: 16..57, z: 14..37, y: 8..45)
  // Twin walnut & brass fluted side pilasters with pierced star-arches
  for (const px of [16, 51]) {
    pBox(g, px, 8, 15, px + 6, 44, 36, WALNUT_BLACK, MAT_WOOD);
    // Pierced central vertical window slot through each pilaster
    for (let y = 14; y <= 36; y += 1) {
      for (let z = 22; z <= 29; z += 1) {
        if (y % 7 !== 0) g.clear(px + 2, y, z);
        if (y % 7 !== 0) g.clear(px + 3, y, z);
        if (y % 7 !== 0) g.clear(px + 4, y, z);
      }
    }
    // Brass vertical flute trim & molding collars
    pBox(g, px - 1, 8, 15, px + 7, 10, 36, BRASS_AGED, MAT_METAL);
    pBox(g, px - 1, 41, 15, px + 7, 43, 36, BRASS_AGED, MAT_METAL);
    pBox(g, px + 2, 11, 14, px + 4, 40, 15, BRASS_BRIGHT, MAT_METAL);
    pBox(g, px + 2, 11, 36, px + 4, 40, 37, BRASS_BRIGHT, MAT_METAL);
  }

  // Lower 3-Bay Alabaster & Walnut Scroll Pigeonhole Cabinet (x: 23..50, z: 16..35, y: 10..36)
  pBox(g, 23, 10, 16, 50, 12, 35, WALNUT_WARM, MAT_WOOD);
  pBox(g, 23, 22, 16, 50, 23, 35, ALABASTER, MAT_STONE);
  pBox(g, 23, 34, 16, 50, 36, 35, WALNUT_WARM, MAT_WOOD);
  // Vertical alabaster dividers creating 3 cubbies (x: 23..31, 33..40, 42..50)
  pBox(g, 31, 13, 17, 32, 33, 34, ALABASTER, MAT_STONE);
  pBox(g, 41, 13, 17, 42, 33, 34, ALABASTER, MAT_STONE);
  // Rear pierced lattice panel
  pBox(g, 23, 13, 16, 50, 33, 17, (x, y, z) => ((x + y) % 4 === 0 ? BRASS_AGED(x, y, z) : WALNUT_BLACK(x, y, z)), MAT_WOOD);
  // Rolled celestial parchment scrolls nestled inside the 6 scroll cubbies
  for (const [sx, sy] of [[26, 15], [36, 15], [46, 15], [26, 26], [36, 26], [46, 26]]) {
    pBox(g, sx - 2, sy, 19, sx + 2, sy + 3, 33, PARCHMENT, MAT_STONE);
    pBox(g, sx - 2, sy + 1, 25, sx + 2, sy + 2, 27, LEATHER_COVER, MAT_WOOD);
    pSet(g, sx, sy + 1, 34, BRASS_BRIGHT, MAT_METAL);
  }

  // Upper flared walnut desk support apron (y: 37..45)
  pBox(g, 13, 39, 13, 60, 45, 38, WALNUT_BLACK, MAT_WOOD);
  pBox(g, 12, 43, 12, 61, 45, 39, WALNUT_WARM, MAT_WOOD);

  // 3. Large Slanted Black-Walnut Reading Desk (x: 10..63, z: 10..42, slopes +Z from y=58 down to y=46)
  for (let z = 10; z <= 42; z += 1) {
    const t = (z - 10) / 32;
    const deskY = Math.round(58 - t * 12);
    pBox(g, 10, deskY - 3, z, 63, deskY, z, z === 10 || z === 42 ? WALNUT_WARM : WALNUT_BLACK, MAT_WOOD);
    // Raised brass-trimmed side rails
    pBox(g, 10, deskY + 1, z, 11, deskY + 1, z, BRASS_AGED, MAT_METAL);
    pBox(g, 62, deskY + 1, z, 63, deskY + 1, z, BRASS_AGED, MAT_METAL);
  }
  // Raised carved front book-stop lip at z = 40..42
  pBox(g, 10, 46, 40, 63, 49, 42, WALNUT_WARM, MAT_WOOD);
  pBox(g, 14, 48, 42, 59, 48, 42, BRASS_BRIGHT, MAT_METAL);

  // Sculpted solid indigo velvet desk pad + braided corner tassels (pure hard voxels)
  for (let z = 14; z <= 39; z += 1) {
    const deskY = Math.round(58 - ((z - 10) / 32) * 12);
    pBox(g, 16, deskY + 1, z, 57, deskY + 1, z, VELVET_INDIGO, MAT_STONE);
  }
  for (const tx of [18, 55]) {
    pBox(g, tx, 42, 41, tx + 1, 46, 42, VELVET_INDIGO, MAT_STONE);
    pBox(g, tx, 40, 41, tx + 1, 41, 42, BRASS_BRIGHT, MAT_METAL);
  }

  // 4. Open Gilt-Edged Star-Atlas Tome & Brass Paperweight resting on the slanted desk (x: 21..52, z: 18..37)
  for (let z = 18; z <= 37; z += 1) {
    const deskY = Math.round(58 - ((z - 10) / 32) * 12);
    // Crimson leather cover
    pBox(g, 21, deskY + 2, z, 52, deskY + 2, z, LEATHER_COVER, MAT_WOOD);
    // Open left & right parchment pages with gentle center spine crease at x = 36..37
    if (z >= 19 && z <= 36) {
      for (let x = 22; x <= 51; x += 1) {
        const distSpine = Math.abs(x - 36.5);
        const pageLift = distSpine < 2 ? 0 : (distSpine < 8 ? 2 : 1);
        pBox(g, x, deskY + 3, z, x, deskY + 2 + pageLift, z, PARCHMENT, MAT_STONE);
      }
      // Illuminated cyan star-constellation glyphs on the open pages
      if (z === 24 || z === 28 || z === 32) {
        pSet(g, 28, deskY + 4, z, EMISSIVE_RUNE_HEX, MAT_RUNE);
        pSet(g, 45, deskY + 4, z, EMISSIVE_RUNE_HEX, MAT_RUNE);
      }
    }
  }
  // Burnished brass bar paperweight holding the right atlas page flat (x: 41..49, z: 33..34)
  pBox(g, 41, 52, 33, 49, 53, 34, BRASS_BRIGHT, MAT_METAL);

  // 5. Twin Desk-Side Astral Candle Lamps (x = 13 & x = 60, z = 16, y = 56..68)
  stampDeskLamp(g, 13, 56, 16);
  stampDeskLamp(g, 60, 56, 16);

  // 6. Towering Rear Brass Octagonal Outer Armillary Star-Frame (centered x=37, y=83, z=15)
  // Twin curved walnut & brass support stanchions rising from rear desk to frame base
  for (const sx of [25, 48]) {
    pBox(g, sx, 56, 13, sx + 2, 65, 17, WALNUT_BLACK, MAT_WOOD);
    pBox(g, sx, 63, 13, sx + 2, 66, 17, BRASS_AGED, MAT_METAL);
  }
  pBox(g, 24, 63, 13, 50, 65, 17, BRASS_AGED, MAT_METAL);

  // Fixed Outer Octagonal Brass Star-Frame (radius = 19.5 in XY plane at z = 14..16, y: 63..103)
  for (let y = 63; y <= 103; y += 1) {
    for (let x = 16; x <= 58; x += 1) {
      const dx = Math.abs(x - 37);
      const dy = Math.abs(y - 83);
      const oct = Math.max(dx, dy, (dx + dy) * 0.72);
      if (oct >= 17.5 && oct <= 20.0) {
        pBox(g, x, y, 14, x, y, 16, (x + y) % 5 === 0 ? BRASS_AGED : BRASS_BRIGHT, MAT_METAL);
      }
    }
  }
  // Vertical brass spindle mounts connecting outer octagonal frame to rotating inner armillary at top & bottom
  pBox(g, 36, 65, 14, 38, 70, 16, BRASS_AGED, MAT_METAL);
  pBox(g, 36, 97, 14, 38, 102, 16, BRASS_AGED, MAT_METAL);
  // Crowning zenith star finial at top of octagonal frame (y: 103..107)
  pBox(g, 35, 103, 14, 39, 104, 16, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 36, 105, 14, 38, 107, 16, EMISSIVE_RUNE_HEX, MAT_RUNE);

  return g;
}

function buildArmillaryInnerChild(lodStep) {
  // Local grid 29 x 29 x 29 (VS = 0.02m -> 0.58m cube), centered at (14, 14, 14), localMinY = 0
  // Placed at { x: wx(37), y: wy(69), z: wz(15) } -> world Y spans 1.38m .. 1.96m (center y = 1.67m = grid y 83.5)
  const g = new VoxelCraftGrid(29, 29, 29, { voxelSizeMeters: VS });
  const c = 14;

  // Central vertical polar axis rod (local y: 0..28, spans full height so top & bottom meet outer frame mounts!)
  pBox(g, c, 0, c, c, 28, c, BRASS_AGED, MAT_METAL);

  // Three intersecting brass celestial rings: Meridian (XY), Colure (YZ), and tilted Ecliptic band
  for (let a = 0; a < 48; a += 1) {
    const ang = (a / 48) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    // Outer XY meridian ring (r = 13.0)
    pBox(g, Math.round(c + ca * 13), Math.round(c + sa * 13), c, Math.round(c + ca * 13), Math.round(c + sa * 13), c, BRASS_BRIGHT, MAT_METAL);
    // Mid YZ colure ring (r = 11.2)
    pSet(g, c, Math.round(c + sa * 11.2), Math.round(c + ca * 11.2), BRASS_AGED, MAT_METAL);
    // Tilted XZ ecliptic ring (r = 9.5, tilted 24 degrees)
    const ex = Math.round(c + ca * 9.5);
    const ez = Math.round(c + sa * 9.5);
    const ey = Math.round(c + ca * 3.8);
    pSet(g, ex, ey, ez, BRASS_BRIGHT, MAT_METAL);
    pSet(g, ex, ey + 1, ez, BRASS_BRIGHT, MAT_METAL);
  }

  // Radiant 4x4x4 emissive_rune celestial star core at exact center (c-1..c+2)
  pBox(g, c - 1, c - 1, c - 1, c + 2, c + 2, c + 2, EMISSIVE_RUNE_HEX, MAT_RUNE);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.03,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'armillary_inner_rings',
    position: { x: wx(37), y: wy(69), z: wz(15) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}


function countMeshEvidence(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  const seen = new Set();
  function walk(n) {
    if (!n || typeof n !== 'object' || seen.has(n)) return;
    seen.add(n);
    if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
      vertexCount += n.stats.vertexCount;
      drawCalls += n.stats.drawCalls;
    } else if (Array.isArray(n.buffers)) {
      for (const b of n.buffers) {
        if (!b || typeof b !== 'object') continue;
        const vc = typeof b.vertexCount === 'number' && b.vertexCount > 0
          ? b.vertexCount
          : (b.positions?.length ? Math.floor(b.positions.length / 3)
            : (b.position?.length ? Math.floor(b.position.length / 3)
              : (b.geometry?.attributes?.position?.count || 0)));
        if (vc > 0) {
          vertexCount += vc;
          drawCalls += 1;
        }
      }
    }
    const pos = n.geometry?.attributes?.position;
    if (pos) {
      const cnt = typeof pos.count === 'number' && pos.count > 0
        ? pos.count
        : (pos.array?.length ? Math.floor(pos.array.length / (pos.itemSize || 3)) : 0);
      if (cnt > 0) {
        vertexCount += cnt;
        drawCalls += 1;
      }
    }
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  }
  walk(node);
  return { vertexCount, drawCalls };
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildLecternGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildArmillaryInnerChild(lodStep)];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p5_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...countMeshEvidence(object3D) },
    spec,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
