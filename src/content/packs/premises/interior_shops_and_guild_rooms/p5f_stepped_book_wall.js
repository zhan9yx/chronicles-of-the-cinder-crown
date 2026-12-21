/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_stepped_book_wall.js
 * Phase 5 Standalone Pure Hard-Voxel Interior Shop Furnishing Module:
 * `c8_shop_furn_stepped_book_wall` - Tall Stepped Library Bookcase Wall (阶梯高书墙).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid walnut cabinetry, gilded
 * leather-bound hardcover books, tied parchment scroll tubes, antique brass celestial globe,
 * angled walnut rolling ladder on a full-width brass slide rail, folding scholar reading lectern,
 * and twin emerald-shaded brass wall sconces):
 *  - Stepped 5-tier dark walnut bookcase wall grounded cleanly at Y = 0.0m (`groundOffsetY = 0`,
 *    `bufMinY = 0`) with three lower rare-book cupboard doors and paneled rear wainscoting.
 *  - Five tiers packed with varied crimson, navy, emerald, ochre, and plum gold-ribbed hardcover
 *    tomes, horizontal parchment scroll cubbies, a top-left brass celestial globe, and a full-width
 *    upper brass rolling rail supporting an angled walnut library ladder grounded at Y = 0.
 *  - Twin cornice emerald-green glass banker wall lamps plus rear warm accent globes
 *    (`emissive_glow`) providing balanced front, side, and back night illumination.
 *  - Hinged folding reading lectern holding an open illuminated folio (`folding_reading_lectern`,
 *    `mode: 'actuator'`, `travel: 'rotate'`, `axis: [1, 0, 0]`, zero double-offset) wired to
 *    static top-level `atomicSpec` v1 and `furnishingMeta`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_stepped_book_wall';

const VS = 0.022;
const NX = 104;
const NY = 122;
const NZ = 42;
// Symmetric cabinet plinth x: 4..99 -> (4+99+1)/2 = 52.0; floor footprint z: 5..36 -> (5+36+1)/2 = 21.0
const MID_X = 52.0;
const MID_Z = 21.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const WALNUT_DARK = paint('timber', 0x3b2416);
const WALNUT_MID = paint('timber', 0x5c3a23);
const WALNUT_LIGHT = paint('timber', 0x7d5334);
const BRASS_BRIGHT = paint('metal', 0xdcb04c);
const BRASS_AGED = paint('metal', 0x99732b);
const IRON_DARK = paint('metal', 0x2b3038);
const EMERALD_SHADE = paint('glaze', 0x1d6b47);
const GLOBE_SEA = paint('glaze', 0x2f6c8a);
const GLOBE_LAND = paint('plaster', 0xc9a86b);
const PARCHMENT = paint('plaster', 0xefe5cc);
const PARCHMENT_DARK = paint('plaster', 0xd1c29f);
const BOOK_CRIMSON = paint('silk', 0x8f242c);
const BOOK_NAVY = paint('silk', 0x233b6e);
const BOOK_EMERALD = paint('silk', 0x1f5c40);
const BOOK_OCHRE = paint('silk', 0xb37a2b);
const BOOK_PLUM = paint('silk', 0x5e2c59);
const BOOK_TEAL = paint('silk', 0x24666e);

const EMISSIVE_GLOW_HEX = 0xffe082;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const BOOK_PALETTE = [
  BOOK_CRIMSON,
  BOOK_NAVY,
  BOOK_EMERALD,
  BOOK_OCHRE,
  BOOK_PLUM,
  BOOK_TEAL,
];

const pSet = (g, x, y, z, fn, mat = MAT_WOOD) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_WOOD) => {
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

export const spec = Object.freeze({
  id: entryId,
  name: '阶梯高书墙',
  nameEn: 'Tall Stepped Library Bookcase Wall',
  lore: '书店与档案室标志性的阶梯式胡桃木高耸书墙，五层书格塞满红蓝绿金烫金书脊精装典籍与横置卷轴，顶檐缀以黄铜地球仪与双盏绿罩书房壁灯，前设通长黄铜滑轨斜挂移动木梯与中腰可翻折阅书台。',
  category: 'furnishing',
  domain: 'premises',
  packId: 'pack_c8_interior_shops_and_guild_rooms',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['storage', 'light']),
  tags: Object.freeze([
    'premises',
    'furnishing',
    'bookshop',
    'library',
    'display_shelf',
    'stepped_book_wall',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'folding_reading_lectern',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.7,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'display_shelf',
  storageProfile: Object.freeze({ kind: 'bookcase_cupboards', slots: 12 }),
  footprintMeters: Object.freeze({ width: 2.12, depth: 0.78, height: 2.60 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_reading_lectern',
      role: 'control',
      part: 'folding_reading_lectern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.84, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
    Object.freeze({
      id: 'sock_book_display',
      role: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0.84, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.00 }) }),
    }),
    Object.freeze({
      id: 'sock_rare_cupboards',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.38, z: 0.12 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
    }),
    Object.freeze({
      id: 'sock_library_sconces',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.90 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.38, z: 0.20 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_reading_lectern',
      kind: 'control',
      socket: 'sock_reading_lectern',
      node: 'folding_reading_lectern',
      at: Object.freeze([0, 0.84, 0.24]),
    }),
    Object.freeze({
      id: 'display_featured_tomes',
      kind: 'display',
      socket: 'sock_book_display',
      at: Object.freeze([-0.45, 0.84, 0.14]),
      accepts: Object.freeze(['books', 'scrolls', 'globes', 'ledger', 'scroll', 'parchment', 'compass', 'inkwell']),
      clearanceM: Object.freeze([0.52, 0.36, 0.30]),
    }),
    Object.freeze({
      id: 'storage_rare_cupboards',
      kind: 'storage',
      socket: 'sock_rare_cupboards',
      at: Object.freeze([0, 0.38, 0.12]),
      accepts: Object.freeze(['books', 'scrolls', 'folios', 'manuscripts']),
      slots: 12,
    }),
    Object.freeze({
      id: 'light_library_sconces',
      kind: 'light',
      socket: 'sock_library_sconces',
      at: Object.freeze([0, 2.38, 0.20]),
    }),
  ]),
});

function populateBookRow(g, xStart, xEnd, yFloor, yMaxH, zBack, zFront, seed) {
  let x = xStart;
  let idx = seed;
  while (x <= xEnd - 1) {
    const w = (idx % 4 === 0) ? 3 : 2;
    if (x + w - 1 > xEnd) break;
    const h = Math.max(8, yMaxH - (idx * 3 % 4));
    const col = BOOK_PALETTE[idx % BOOK_PALETTE.length];
    const zStart = zBack + (idx % 2);
    // Book body & parchment page block
    pBox(g, x, yFloor, zStart, x + w - 1, yFloor + h - 1, zFront, col, MAT_WOOD);
    if (h >= 9) {
      pBox(g, x, yFloor + h - 1, zStart, x + w - 1, yFloor + h - 1, zFront - 1, PARCHMENT, MAT_STONE);
    }
    // Gilded gold-leaf spine bands on front face
    pBox(g, x, yFloor + 2, zFront, x + w - 1, yFloor + 2, zFront, BRASS_BRIGHT, MAT_METAL);
    pBox(g, x, yFloor + h - 3, zFront, x + w - 1, yFloor + h - 3, zFront, BRASS_BRIGHT, MAT_METAL);
    if (w === 3) {
      pSet(g, x + 1, yFloor + Math.floor(h * 0.5), zFront, BRASS_BRIGHT, MAT_METAL);
    }
    x += w;
    idx += 1;
  }
}

function populateScrollCubbies(g, xStart, xEnd, yFloor, yTop, zBack, zFront) {
  // Horizontal walnut cubby shelf + vertical partitions
  const midY = Math.floor((yFloor + yTop) * 0.5);
  pBox(g, xStart, midY, zBack, xEnd, midY, zFront - 1, WALNUT_DARK, MAT_WOOD);
  for (let x = xStart + 6; x < xEnd - 3; x += 7) {
    pBox(g, x, yFloor, zBack, x, yTop, zFront - 1, WALNUT_DARK, MAT_WOOD);
  }
  // Stacked horizontal rolled parchment scrolls protruding slightly from cubbies
  const rows = [yFloor + 1, midY + 2];
  for (const ry of rows) {
    for (let sx = xStart + 2; sx <= xEnd - 2; sx += 3) {
      if (g.get(sx, ry, zBack + 2) !== 0) continue;
      pBox(g, sx - 1, ry, zBack + 1, sx + 1, ry + 2, zFront, PARCHMENT, MAT_STONE);
      pSet(g, sx, ry + 1, zFront, PARCHMENT_DARK, MAT_STONE); // Scroll hollow core
      pBox(g, sx - 1, ry, zFront - 3, sx + 1, ry + 2, zFront - 3, BOOK_CRIMSON, MAT_WOOD); // Ribbon tie
    }
  }
}

function buildBookWallGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded Lower Rare-Book Cupboard Base (x: 4..99, z: 5..25, y: 0..35)
  // Plinth skirt grounded cleanly at y = 0..3
  pBox(g, 4, 0, 5, 99, 3, 25, WALNUT_DARK, MAT_WOOD);
  // Main lower cabinet body (y = 4..33)
  pBox(g, 5, 4, 5, 98, 33, 24, WALNUT_MID, MAT_WOOD);
  // Rear wainscoting molded panels (back view craft, z = 5..6)
  for (const [bx0, bx1] of [[8, 31], [36, 67], [72, 95]]) {
    pBox(g, bx0, 7, 5, bx1, 30, 5, WALNUT_DARK, MAT_WOOD);
    pBox(g, bx0 + 2, 9, 5, bx1 - 2, 28, 5, WALNUT_LIGHT, MAT_WOOD);
  }
  // Front 3 recessed paneled rare-book cupboard doors with brass handles & keyholes
  const doorBays = [
    [8, 31],
    [36, 67],
    [72, 95],
  ];
  for (const [dx0, dx1] of doorBays) {
    pBox(g, dx0, 6, 24, dx1, 31, 25, WALNUT_DARK, MAT_WOOD);
    pBox(g, dx0 + 2, 8, 25, dx1 - 2, 29, 25, WALNUT_LIGHT, MAT_WOOD);
    pBox(g, dx0 + 4, 10, 25, dx1 - 4, 27, 25, WALNUT_MID, MAT_WOOD);
    const mx = Math.round((dx0 + dx1) * 0.5);
    pBox(g, mx - 2, 18, 25, mx - 1, 21, 26, BRASS_BRIGHT, MAT_METAL);
    pBox(g, mx + 1, 18, 25, mx + 2, 21, 26, BRASS_BRIGHT, MAT_METAL);
  }

  // Projecting waist reading ledge & cornice molding (y = 34..37, z = 5..28)
  pBox(g, 4, 34, 5, 99, 36, 27, WALNUT_DARK, MAT_WOOD);
  pBox(g, 4, 37, 5, 99, 37, 28, WALNUT_LIGHT, MAT_WOOD);

  // 2. Stepped Upper 5-Tier Bookcase Carcass (z = 5..23)
  // Left bay (x: 5..33, y: 38..97), Center tall bay (x: 33..70, y: 38..115), Right bay (x: 70..98, y: 38..97)
  // Solid walnut back panel
  pBox(g, 5, 38, 5, 98, 96, 7, WALNUT_DARK, MAT_WOOD);
  pBox(g, 33, 97, 5, 70, 114, 7, WALNUT_DARK, MAT_WOOD);
  // Rear upper decorative vertical pilasters for clean back view
  for (const px of [5, 33, 70, 96]) {
    const topY = (px === 33 || px === 70) ? 114 : 96;
    pBox(g, px, 38, 5, px + 2, topY, 6, WALNUT_MID, MAT_WOOD);
  }

  // Vertical front-to-back divider pilasters (x = 5..7, 32..34, 69..71, 96..98)
  pBox(g, 5, 38, 7, 7, 96, 23, WALNUT_MID, MAT_WOOD);
  pBox(g, 32, 38, 7, 34, 114, 24, WALNUT_MID, MAT_WOOD);
  pBox(g, 69, 38, 7, 71, 114, 24, WALNUT_MID, MAT_WOOD);
  pBox(g, 96, 38, 7, 98, 96, 23, WALNUT_MID, MAT_WOOD);

  // Horizontal shelf decks + brass category strips
  const sideShelves = [51, 66, 81, 96];
  for (const sy of sideShelves) {
    pBox(g, 5, sy, 7, 98, sy + 1, 23, WALNUT_DARK, MAT_WOOD);
    pBox(g, 8, sy, 23, 31, sy, 23, BRASS_AGED, MAT_METAL);
    pBox(g, 35, sy, 23, 68, sy, 23, BRASS_AGED, MAT_METAL);
    pBox(g, 72, sy, 23, 95, sy, 23, BRASS_AGED, MAT_METAL);
  }
  // Center Tier 5 crown shelf & stepped pediment (y = 112..118)
  pBox(g, 32, 112, 5, 71, 114, 25, WALNUT_DARK, MAT_WOOD);
  pBox(g, 31, 115, 5, 72, 116, 26, WALNUT_LIGHT, MAT_WOOD);
  pBox(g, 38, 117, 7, 65, 118, 25, WALNUT_MID, MAT_WOOD);
  pBox(g, 48, 115, 25, 55, 118, 26, BRASS_BRIGHT, MAT_METAL); // Central pediment crest

  // Side-bay stepped crown moldings (y = 97..98)
  pBox(g, 4, 97, 5, 32, 98, 24, WALNUT_LIGHT, MAT_WOOD);
  pBox(g, 71, 97, 5, 99, 98, 24, WALNUT_LIGHT, MAT_WOOD);

  // 3. Five Packed Tiers of Gilded Hardcover Tomes & Horizontal Parchment Scrolls
  // Tier 1 (y = 38..50)
  populateBookRow(g, 8, 31, 38, 12, 9, 22, 1);
  populateBookRow(g, 35, 68, 38, 12, 9, 22, 5);
  populateBookRow(g, 72, 95, 38, 12, 9, 22, 9);
  // Tier 2 (y = 53..65) — Right bay has horizontal scroll cubbies
  populateBookRow(g, 8, 31, 53, 12, 9, 22, 3);
  populateBookRow(g, 35, 68, 53, 12, 9, 22, 7);
  populateScrollCubbies(g, 72, 95, 53, 64, 9, 22);
  // Tier 3 (y = 68..80)
  populateBookRow(g, 8, 31, 68, 12, 9, 22, 2);
  populateBookRow(g, 35, 68, 68, 12, 9, 22, 6);
  populateBookRow(g, 72, 95, 68, 12, 9, 22, 10);
  // Tier 4 (y = 83..95) — Left bay has horizontal scroll cubbies
  populateScrollCubbies(g, 8, 31, 83, 94, 9, 22);
  populateBookRow(g, 35, 68, 83, 12, 9, 22, 4);
  populateBookRow(g, 72, 95, 83, 12, 9, 22, 8);
  // Tier 5 (center tall bay: y = 98..111)
  populateBookRow(g, 35, 68, 98, 12, 9, 22, 11);

  // 4. Stepped Top-Cornice Library Curios (Left Antique Globe + Right Folio Stack & Hourglass)
  // Left top antique brass celestial globe (cx = 19, cy = 106, cz = 15)
  pBox(g, 16, 99, 12, 22, 100, 18, WALNUT_DARK, MAT_WOOD);
  pBox(g, 18, 101, 14, 20, 103, 16, BRASS_AGED, MAT_METAL);
  for (let y = 102; y <= 110; y += 1) {
    for (let z = 11; z <= 19; z += 1) {
      for (let x = 15; x <= 23; x += 1) {
        const d = Math.hypot(x - 19, y - 106, z - 15);
        if (d <= 4.1) {
          const isLand = Math.sin(x * 0.7 + y * 0.5) * Math.cos(z * 0.6) > 0.15;
          pSet(g, x, y, z, isLand ? GLOBE_LAND : GLOBE_SEA, MAT_STONE);
        }
      }
    }
  }
  // Brass meridian arc around globe
  for (let y = 101; y <= 111; y += 1) {
    const dy = y - 106;
    const rx = Math.round(Math.sqrt(Math.max(0, 26 - dy * dy)));
    pSet(g, 19 + rx, y, 15, BRASS_BRIGHT, MAT_METAL);
    pSet(g, 19 - rx, y, 15, BRASS_BRIGHT, MAT_METAL);
  }
  // Right top stacked oversized folios & brass hourglass (x = 76..93, y = 99..109)
  pBox(g, 76, 99, 11, 86, 101, 20, BOOK_CRIMSON, MAT_WOOD);
  pBox(g, 77, 102, 12, 85, 104, 19, BOOK_NAVY, MAT_WOOD);
  pBox(g, 88, 99, 13, 93, 100, 18, BRASS_AGED, MAT_METAL);
  pBox(g, 90, 101, 15, 91, 107, 16, PARCHMENT, MAT_STONE);
  pBox(g, 88, 108, 13, 93, 109, 18, BRASS_BRIGHT, MAT_METAL);

  // 5. Full-Width Upper Brass Rolling Rail & Grounded Angled Walnut Library Ladder
  // Horizontal brass slide rail (y = 94..95, z = 25..26, x = 6..97)
  pBox(g, 6, 94, 25, 97, 95, 26, BRASS_BRIGHT, MAT_METAL);
  for (const bx of [6, 33, 70, 96]) {
    pBox(g, bx, 93, 23, bx + 1, 96, 26, BRASS_AGED, MAT_METAL);
  }
  // Angled rolling walnut ladder (x = 72..84, sloping from z = 36 at y = 0 up to z = 26 at y = 94)
  for (let y = 0; y <= 94; y += 1) {
    const t = y / 94.0;
    const lz = Math.round(35.5 - t * 9.5);
    const railMat = y <= 2 ? IRON_DARK : WALNUT_LIGHT;
    const matType = y <= 2 ? MAT_METAL : MAT_WOOD;
    // Left & right side stringers (2x2 thick so strictly 6-connected across diagonal slope)
    pBox(g, 72, y, lz - 1, 73, y, lz, railMat, matType);
    pBox(g, 83, y, lz - 1, 84, y, lz, railMat, matType);
  }
  // Brass roller hooks clasping the top rail (y = 94..97, z = 25..27)
  pBox(g, 72, 94, 24, 73, 97, 27, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 83, 94, 24, 84, 97, 27, BRASS_BRIGHT, MAT_METAL);
  // 8 grooved walnut ladder treads with brass under-rods
  for (let ty = 10; ty <= 87; ty += 11) {
    const lz = Math.round(35.5 - (ty / 94.0) * 9.5);
    pBox(g, 74, ty, lz - 1, 82, ty + 1, lz + 1, WALNUT_MID, MAT_WOOD);
    pBox(g, 74, ty - 1, lz, 82, ty - 1, lz, BRASS_AGED, MAT_METAL);
  }

  // 6. Twin Cornice Emerald-Shaded Brass Library Wall Sconces + Rear Warm Accent Globes
  for (const sx of [33, 70]) {
    // Front curved brass arm projecting from pilaster (y = 109..112, z = 24..31)
    pBox(g, sx - 1, 108, 24, sx + 1, 112, 25, BRASS_AGED, MAT_METAL);
    pBox(g, sx, 110, 25, sx, 112, 31, BRASS_BRIGHT, MAT_METAL);
    // Emerald-green glass banker shade (y = 108..111, z = 28..33)
    pBox(g, sx - 3, 109, 28, sx + 3, 111, 33, EMERALD_SHADE, MAT_STONE);
    pBox(g, sx - 2, 112, 29, sx + 2, 112, 32, BRASS_BRIGHT, MAT_METAL);
    // Bright 5x4x4 warm-amber `emissive_glow` bulb beneath shade (front & side night glow)
    pBox(g, sx - 2, 105, 29, sx + 2, 108, 32, EMISSIVE_GLOW_HEX, MAT_GLOW);

    // Matching rear warm brass globe sconce on back cornice (z = 2..5, y = 102..106) for rear night beauty
    pBox(g, sx - 1, 105, 4, sx + 1, 106, 5, BRASS_AGED, MAT_METAL);
    pBox(g, sx - 2, 101, 2, sx + 2, 104, 4, EMISSIVE_GLOW_HEX, MAT_GLOW);
  }

  return g;
}

function makeKineticChild(name, grid, worldPos, lodStep) {
  const meshed = grid.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.0,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });
  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name,
    position: { x: worldPos.x, y: worldPos.y, z: worldPos.z },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

function buildReadingLecternChild(lodStep) {
  // Hinged walnut folding scholar reading lectern holding an open illuminated folio (26 x 8 x 11 voxels)
  // localMinY = 0, mounted at center waist (wx(52)=0, wy(33)=0.726, wz(31)=0.22)
  const g = new VoxelCraftGrid(26, 8, 11, { voxelSizeMeters: VS });

  // Under-board brass hinge brackets & walnut sloped reading deck
  pBox(g, 3, 0, 0, 6, 2, 3, BRASS_AGED, MAT_METAL);
  pBox(g, 19, 0, 0, 22, 2, 3, BRASS_AGED, MAT_METAL);
  pBox(g, 0, 2, 0, 25, 3, 10, WALNUT_MID, MAT_WOOD);
  pBox(g, 0, 4, 9, 25, 4, 10, BRASS_BRIGHT, MAT_METAL); // Front brass book-stop lip

  // Open crimson-bound illuminated folio resting cleanly on the reading board (y = 4..7)
  pBox(g, 4, 4, 1, 21, 4, 8, BOOK_CRIMSON, MAT_WOOD); // Leather cover
  pBox(g, 5, 5, 2, 12, 6, 8, PARCHMENT, MAT_STONE); // Left page stack
  pBox(g, 13, 5, 2, 20, 6, 8, PARCHMENT, MAT_STONE); // Right page stack
  pBox(g, 12, 4, 2, 13, 5, 8, PARCHMENT_DARK, MAT_STONE); // Center spine gutter
  // Subtle illuminated script lines & gold bookmark ribbon
  pBox(g, 6, 7, 3, 11, 7, 4, BOOK_CRIMSON, MAT_WOOD);
  pBox(g, 14, 7, 4, 19, 7, 5, BOOK_NAVY, MAT_WOOD);
  pBox(g, 12, 5, 8, 13, 6, 9, BRASS_BRIGHT, MAT_METAL);

  return makeKineticChild(
    'folding_reading_lectern',
    g,
    { x: wx(52), y: wy(33), z: wz(31) },
    lodStep
  );
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildBookWallGrid();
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

  const children = [
    buildReadingLecternChild(lodStep),
  ];

  const object3D = {
    craftTier: 'v3_mastercraft',
    userData: { craftTier: 'v3_mastercraft' },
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
    stats: (() => {
      let vc = 0;
      let dc = 0;
      const walk = (n) => {
        if (!n) return;
        if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
          vc += n.stats.vertexCount;
          dc += n.stats.drawCalls;
        } else {
          for (const buf of n.buffers || []) {
            const p = buf?.positions || buf?.geometry?.attributes?.position?.array;
            vc += p ? Math.floor(p.length / 3) : 0;
            dc += 1;
          }
        }
        for (const c of n.children || []) walk(c);
      };
      walk(object3D);
      return { voxelSizeMeters: VS * lodStep, vertexCount: vc, drawCalls: dc };
    })(),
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
