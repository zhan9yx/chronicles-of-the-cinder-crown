/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_deed_registry_desk.js
 * Phase 5 Standalone Pure Hard-Voxel Hub Social Exhibit Module:
 * `c9_exh_deed_registry_desk` - Chancery Land-Deed Registry Desk (地契签押柜).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid walnut chancery cabinetry,
 * brass municipal crest relief on emerald velvet, side brass scroll quiver, green leather
 * writing blotter, unrolled parchment land deed with crimson wax seal, inkwell and white quill,
 * brass notary scale, wooden abacus, two-tier pigeonhole deed hutch packed with red-ribboned
 * parchment scrolls, and twin emerald-shaded brass banker lamps):
 *  - Grounded slate-and-walnut plinth (`groundOffsetY = 0`, `bufMinY = 0`) with customer-side
 *    emerald velvet municipal emblem panel, clerk-side knee-well drawers, and right-side brass
 *    scroll tube stand.
 *  - Countertop dressed with unrolled parchment deed, crimson wax seal, brass signet, quill
 *    inkwell, notary balance scale, bound ledgers, and beaded abacus.
 *  - Two-tier rear pigeonhole hutch holding dozens of red-ribboned deed scrolls topped by twin
 *    emerald-green glass banker lamps (`emissive_glow`) plus rear crest glow for all night angles.
 *  - Articulated sliding seal-kit drawer (`deed_seal_drawer`, `mode: 'actuator'`,
 *    `travel: 'translate'`, `axis: [0, 0, 1]`, zero double-offset) wired to static top-level
 *    `atomicSpec` v1 and `furnishingMeta`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_deed_registry_desk';

const VS = 0.02;
const NX = 112;
const NY = 96;
const NZ = 50;
// Symmetric plinth x: 4..107 -> (4+107+1)/2 = 56.0, z: 5..44 -> (5+44+1)/2 = 25.0
const MID_X = 56.0;
const MID_Z = 25.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const SLATE_DARK = paint('ashlar', 0x383e48);
const WALNUT_DARK = paint('timber', 0x3b2416);
const WALNUT_MID = paint('timber', 0x5e3b24);
const WALNUT_LIGHT = paint('timber', 0x855838);
const BRASS_BRIGHT = paint('metal', 0xe0b248);
const BRASS_AGED = paint('metal', 0x99732b);
const IRON_DARK = paint('metal', 0x262b33);
const FELT_GREEN = paint('silk', 0x1e5c42);
const FELT_DARK = paint('silk', 0x143d2c);
const EMERALD_SHADE = paint('glaze', 0x1d754d);
const PARCHMENT = paint('plaster', 0xf2e8cf);
const PARCHMENT_DARK = paint('plaster', 0xd1c29f);
const WAX_RED = paint('glaze', 0xb8222e);
const WAX_BRIGHT = paint('glaze', 0xd93845);
const GLASS_INK = paint('glaze', 0x234475);
const BOOK_CRIMSON = paint('silk', 0x8a242c);
const BOOK_NAVY = paint('silk', 0x243b6b);

const EMISSIVE_GLOW_HEX = 0xffe082;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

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
  name: '地契签押柜',
  nameEn: 'Chancery Land-Deed Registry Desk',
  lore: '庄重典雅的市政署胡桃木地契签押高柜台。前板嵌深绿绒底黄铜城徽浮雕与分格抽屉，柜侧附黄铜卷轴插筒；台面摊开红火漆羊皮地契、墨水羽毛笔、黄铜天平与算盘，后置双层文件架满贮红丝带卷轴，顶立双盏绿罩黄铜银行家台灯。',
  category: 'furnishing',
  domain: 'furnishings',
  packId: 'pack_c9_hub_social_exhibits_and_life',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['counter', 'light']),
  tags: Object.freeze([
    'furnishings',
    'hub_social',
    'land_registry',
    'counter',
    'deed_desk',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'deed_seal_drawer',
    mode: 'actuator',
    travel: 'translate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.6,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'counter',
  storageProfile: Object.freeze({ kind: 'deed_pigeonhole_hutch', slots: 12 }),
  footprintMeters: Object.freeze({ width: 2.08, depth: 0.80, height: 1.84 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_registry_front',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.02, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
    Object.freeze({
      id: 'sock_seal_drawer',
      role: 'control',
      part: 'deed_seal_drawer',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.90 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.86, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
    }),
    Object.freeze({
      id: 'sock_deed_hutch',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.26, z: -0.26 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.94 }) }),
    }),
    Object.freeze({
      id: 'sock_banker_lamps',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.80 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.72, z: -0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.92 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'deed_registry_blotter_surface',
      kind: 'surface',
      socket: 'sock_registry_front',
      at: Object.freeze([0, 1.02, 0.16]),
      clearanceM: Object.freeze([1.44, 0.38, 0.44]),
      accepts: Object.freeze(['document', 'ledger_book', 'scroll', 'parchment', 'inkwell', 'wax_seal']),
    }),
    Object.freeze({
      id: 'counter_deed_registry',
      kind: 'counter',
      socket: 'sock_registry_front',
      at: Object.freeze([0, 1.02, 0.34]),
    }),
    Object.freeze({
      id: 'control_seal_drawer',
      kind: 'control',
      socket: 'sock_seal_drawer',
      node: 'deed_seal_drawer',
      at: Object.freeze([0, 0.86, 0.36]),
    }),
    Object.freeze({
      id: 'storage_deed_scrolls',
      kind: 'storage',
      socket: 'sock_deed_hutch',
      at: Object.freeze([0, 1.26, -0.26]),
      accepts: Object.freeze(['deeds', 'scrolls', 'ledgers', 'seals']),
      slots: 12,
    }),
    Object.freeze({
      id: 'light_banker_lamps',
      kind: 'light',
      socket: 'sock_banker_lamps',
      at: Object.freeze([0, 1.72, -0.24]),
    }),
  ]),
});

function buildRegistryDeskGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded Slate & Walnut Chancery Base Plinth (x: 4..107, z: 5..44, y: 0..4 -> symmetric)
  pBox(g, 4, 0, 5, 107, 2, 44, SLATE_DARK, MAT_STONE);
  pBox(g, 5, 3, 6, 106, 4, 43, WALNUT_DARK, MAT_WOOD);

  // 2. Main Walnut Counter Carcass (left & right drawer pedestals + center front emerald crest panel)
  // Left pedestal (x: 6..35, z: 6..42, y: 5..46)
  pBox(g, 6, 5, 6, 35, 46, 42, WALNUT_MID, MAT_WOOD);
  // Right pedestal (x: 76..101, z: 6..42, y: 5..46) — leaves x: 102..107 for brass scroll tube stand
  pBox(g, 76, 5, 6, 101, 46, 42, WALNUT_MID, MAT_WOOD);
  // Center front panel wall (x: 36..75, z: 36..42, y: 5..46) leaving clerk knee-well on rear (-Z)
  pBox(g, 36, 5, 36, 75, 46, 42, WALNUT_MID, MAT_WOOD);
  // Clerk rear footrest bar across knee-well (y = 8..10, z = 14..17)
  pBox(g, 36, 8, 14, 75, 10, 17, BRASS_AGED, MAT_METAL);
  // Carved front drawer pocket under center countertop for kinetic `deed_seal_drawer` (y = 40..46, z = 39..42)
  for (let y = 40; y <= 46; y += 1) {
    for (let z = 39; z <= 42; z += 1) {
      for (let x = 42; x <= 69; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // Front & Rear Paneled Archive Drawers with Brass Cup Pulls
  const drawerY = [7, 19, 31];
  for (const dy of drawerY) {
    // Front left & right decorative drawer bays
    pBox(g, 9, dy, 42, 32, dy + 9, 43, WALNUT_DARK, MAT_WOOD);
    pBox(g, 11, dy + 1, 43, 30, dy + 8, 43, WALNUT_LIGHT, MAT_WOOD);
    pBox(g, 18, dy + 4, 43, 23, dy + 5, 44, BRASS_BRIGHT, MAT_METAL);

    pBox(g, 79, dy, 42, 98, dy + 9, 43, WALNUT_DARK, MAT_WOOD);
    pBox(g, 81, dy + 1, 43, 96, dy + 8, 43, WALNUT_LIGHT, MAT_WOOD);
    pBox(g, 87, dy + 4, 43, 91, dy + 5, 44, BRASS_BRIGHT, MAT_METAL);

    // Rear clerk-side working drawers (back view craft)
    pBox(g, 9, dy, 5, 32, dy + 9, 6, WALNUT_DARK, MAT_WOOD);
    pBox(g, 18, dy + 4, 5, 23, dy + 5, 5, BRASS_BRIGHT, MAT_METAL);
    pBox(g, 79, dy, 5, 98, dy + 9, 6, WALNUT_DARK, MAT_WOOD);
    pBox(g, 87, dy + 4, 5, 91, dy + 5, 5, BRASS_BRIGHT, MAT_METAL);
  }

  // Front Center Emerald-Green Velvet Panel & Brass Municipal City-Crest Relief (x: 38..73, y: 9..37, z: 42..43)
  pBox(g, 38, 9, 42, 73, 37, 43, WALNUT_DARK, MAT_WOOD);
  pBox(g, 40, 11, 43, 71, 35, 43, (x, y) => ((x + y) % 5 === 0 ? FELT_DARK : FELT_GREEN), MAT_WOOD);
  // Brass border frame around velvet panel
  pBox(g, 39, 10, 43, 72, 10, 43, BRASS_AGED, MAT_METAL);
  pBox(g, 39, 36, 43, 72, 36, 43, BRASS_AGED, MAT_METAL);
  pBox(g, 39, 10, 43, 39, 36, 43, BRASS_AGED, MAT_METAL);
  pBox(g, 72, 10, 43, 72, 36, 43, BRASS_AGED, MAT_METAL);
  // Brass Municipal Shield Crest (castle battlements + heraldic shield) at center (x: 49..62, y: 15..31)
  for (let y = 15; y <= 31; y += 1) {
    const halfW = y < 22 ? Math.round((y - 14) * 0.95) : 6.5;
    for (let x = 49; x <= 62; x += 1) {
      if (Math.abs(x - 55.5) <= halfW) {
        const isBorder = Math.abs(Math.abs(x - 55.5) - halfW) < 1.2 || y === 31 || y === 15;
        const isTower = y >= 23 && y <= 29 && Math.abs(x - 55.5) <= 3.5 && !(y === 29 && Math.abs(x - 55.5) < 1.2);
        pSet(g, x, y, 44, isBorder || isTower ? BRASS_BRIGHT : BRASS_AGED, MAT_METAL);
      }
    }
  }

  // Right-Side Brass Scroll Quiver / Tube Stand packed with rolled land-deeds (x: 102..107, z: 16..34, y: 5..44)
  pBox(g, 102, 5, 16, 107, 34, 34, (x, y) => (y === 12 || y === 28 ? BRASS_BRIGHT : BRASS_AGED), MAT_METAL);
  for (let sz = 18; sz <= 32; sz += 3) {
    const h = 38 + (sz % 5);
    pBox(g, 103, 35, sz, 106, h, sz + 1, PARCHMENT, MAT_STONE);
    pBox(g, 103, h - 2, sz, 106, h - 2, sz + 1, WAX_RED, MAT_WOOD);
  }

  // 3. Thick Overhanging Walnut Countertop & Emerald Leather Blotter Mat (y = 47..50)
  pBox(g, 4, 47, 5, 107, 49, 44, WALNUT_DARK, MAT_WOOD);
  pBox(g, 4, 50, 5, 107, 50, 44, (x, y, z) => {
    if (x >= 26 && x <= 85 && z >= 20 && z <= 41) {
      const border = x === 26 || x === 85 || z === 20 || z === 41;
      return border ? BRASS_AGED : FELT_GREEN;
    }
    return (x % 8 === 0) ? WALNUT_DARK : WALNUT_LIGHT;
  }, MAT_WOOD);

  // 4. Countertop Registry Props (Pure Solid Micro-Voxels):
  // 4A. Unrolled Parchment Land Deed, Crimson Wax Seal & Brass Signet (x: 38..68, z: 22..38, y: 51..55)
  pBox(g, 40, 51, 23, 66, 51, 37, (x, y, z) => {
    const line = (z === 26 || z === 29 || z === 32) && x >= 44 && x <= 62 && x % 2 === 0;
    return line ? IRON_DARK : PARCHMENT;
  }, MAT_STONE);
  // Curled parchment scroll ends on left & right of deed
  pBox(g, 38, 51, 23, 40, 53, 37, PARCHMENT_DARK, MAT_STONE);
  pBox(g, 66, 51, 23, 68, 53, 37, PARCHMENT_DARK, MAT_STONE);
  // Crimson wax seal stamped at bottom-right of deed + brass signet handle beside it
  pBox(g, 60, 52, 33, 63, 52, 36, WAX_BRIGHT, MAT_STONE);
  pBox(g, 61, 52, 34, 62, 53, 35, WAX_RED, MAT_STONE);
  pBox(g, 65, 51, 34, 67, 52, 36, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 66, 53, 35, 66, 56, 35, WALNUT_DARK, MAT_WOOD);

  // 4B. Cobalt-Glass Inkwell & White Quill Pen (x: 71..82, z: 24..34, y: 51..62)
  pBox(g, 72, 51, 26, 76, 54, 30, GLASS_INK, MAT_STONE);
  pBox(g, 73, 55, 27, 75, 56, 29, BRASS_BRIGHT, MAT_METAL);
  // Curved white goose-quill pen anchored into inkwell
  for (let i = 0; i <= 7; i += 1) {
    const qx = 74 + Math.round(i * 0.7);
    const qy = 56 + i;
    const qz = 28 - Math.round(i * 0.3);
    pBox(g, qx, qy, qz, qx + (i >= 3 ? 1 : 0), qy, qz, i < 2 ? BRASS_AGED : PARCHMENT, MAT_STONE);
  }

  // 4C. Wooden & Brass Beaded Abacus (right side: x: 84..98, z: 24..37, y: 51..56)
  pBox(g, 84, 51, 25, 98, 53, 36, WALNUT_DARK, MAT_WOOD);
  pBox(g, 86, 52, 26, 96, 53, 35, (x, y, z) => (z % 2 === 0 ? BRASS_BRIGHT : WALNUT_LIGHT), MAT_METAL);

  // 4D. Left Brass Notary Balance Scale & Stacked Bound Registry Ledgers (x: 10..34, z: 21..39)
  // Stacked ledgers (x: 10..22, z: 22..33, y: 51..58)
  pBox(g, 10, 51, 22, 22, 54, 33, BOOK_CRIMSON, MAT_WOOD);
  pBox(g, 11, 52, 23, 21, 53, 32, PARCHMENT, MAT_STONE);
  pBox(g, 11, 55, 23, 21, 58, 32, BOOK_NAVY, MAT_WOOD);
  pBox(g, 12, 56, 24, 20, 57, 31, PARCHMENT, MAT_STONE);
  // Brass notary scale (cx = 29, cz = 30, y = 51..66)
  pBox(g, 26, 51, 27, 32, 53, 33, BRASS_AGED, MAT_METAL);
  pBox(g, 28, 54, 29, 30, 65, 31, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 23, 64, 30, 35, 65, 30, BRASS_BRIGHT, MAT_METAL); // Crossbeam
  pBox(g, 23, 57, 30, 23, 64, 30, BRASS_AGED, MAT_METAL); // Left chain
  pBox(g, 35, 57, 30, 35, 64, 30, BRASS_AGED, MAT_METAL); // Right chain
  pBox(g, 21, 56, 28, 25, 57, 32, BRASS_BRIGHT, MAT_METAL); // Left pan
  pBox(g, 33, 56, 28, 37, 57, 32, BRASS_BRIGHT, MAT_METAL); // Right pan

  // 5. Elevated Two-Tier Rear Pigeonhole Deed-Scroll Hutch (x: 6..105, z: 6..18, y: 51..76)
  // Solid walnut back panel, top cornice & mid shelf
  pBox(g, 6, 51, 6, 105, 76, 8, WALNUT_DARK, MAT_WOOD);
  pBox(g, 6, 63, 8, 105, 64, 18, WALNUT_MID, MAT_WOOD); // Mid shelf
  pBox(g, 5, 75, 5, 106, 77, 19, WALNUT_LIGHT, MAT_WOOD); // Top cornice
  // 9 vertical dividers creating 8 x 2 = 16 pigeonhole cubbies
  for (let dx = 6; dx <= 105; dx += 12) {
    pBox(g, dx, 51, 8, Math.min(105, dx + 1), 75, 18, WALNUT_DARK, MAT_WOOD);
  }
  pBox(g, 104, 51, 8, 105, 75, 18, WALNUT_DARK, MAT_WOOD);

  // Fill all 16 cubbies with dozens of horizontal rolled parchment deed scrolls tied in crimson ribbon
  const tierFloors = [52, 65];
  for (const ty of tierFloors) {
    for (let cx = 8; cx <= 96; cx += 12) {
      for (let row = 0; row < 3; row += 1) {
        const sy = ty + row * 3;
        for (let sx = cx + 1; sx <= cx + 9; sx += 3) {
          if (sx + 1 > 103) continue;
          pBox(g, sx, sy, 9, sx + 1, sy + 1, 18, PARCHMENT, MAT_STONE);
          pSet(g, sx, sy, 18, PARCHMENT_DARK, MAT_STONE);
          pBox(g, sx, sy, 14, sx + 1, sy + 1, 15, WAX_RED, MAT_WOOD); // Crimson ribbon tie
        }
      }
    }
  }

  // 6. Twin Emerald-Green Glass Banker Lamps atop Hutch Cornice + Rear Crest Warm Glow
  for (const lx of [22, 89]) {
    pBox(g, lx - 3, 78, 9, lx + 3, 79, 15, BRASS_AGED, MAT_METAL); // Lamp base
    pBox(g, lx - 1, 80, 11, lx + 1, 87, 13, BRASS_BRIGHT, MAT_METAL); // Brass column
    // Iconic emerald-green glass banker shade (y = 87..91)
    pBox(g, lx - 5, 88, 9, lx + 5, 91, 16, EMERALD_SHADE, MAT_STONE);
    pBox(g, lx - 4, 92, 10, lx + 4, 92, 15, BRASS_BRIGHT, MAT_METAL);
    // Bright 7x4x5 warm-gold `emissive_glow` bulb core exposed front, back, and sides!
    pBox(g, lx - 3, 84, 10, lx + 3, 87, 14, EMISSIVE_GLOW_HEX, MAT_GLOW);
  }
  // Rear-center warm brass desk-header lamp bar for balanced back-view night beauty
  pBox(g, 52, 78, 6, 59, 81, 8, EMISSIVE_GLOW_HEX, MAT_GLOW);
  pBox(g, 51, 82, 5, 60, 83, 9, BRASS_AGED, MAT_METAL);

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

function buildSealDrawerChild(lodStep) {
  // Sliding front municipal wax-seal drawer (26 x 6 x 9 voxels), localMinY = 0
  // Mounted in front center pocket at (wx(56)=0, wy(40)=0.80, wz(42)=0.34)
  const g = new VoxelCraftGrid(26, 6, 9, { voxelSizeMeters: VS });
  pBox(g, 0, 0, 0, 25, 1, 7, WALNUT_DARK, MAT_WOOD); // Drawer bottom
  pBox(g, 0, 0, 6, 25, 5, 7, WALNUT_LIGHT, MAT_WOOD); // Drawer front face
  pBox(g, 0, 2, 0, 1, 4, 6, WALNUT_MID, MAT_WOOD); // Left side
  pBox(g, 24, 2, 0, 25, 4, 6, WALNUT_MID, MAT_WOOD); // Right side
  // Brass cup pull handle on front face (+Z)
  pBox(g, 10, 2, 8, 15, 3, 8, BRASS_BRIGHT, MAT_METAL);
  // Sealing wax sticks & spare brass signet nestled inside drawer
  pBox(g, 4, 2, 2, 11, 3, 4, WAX_BRIGHT, MAT_STONE);
  pBox(g, 15, 2, 2, 20, 4, 4, BRASS_BRIGHT, MAT_METAL);

  return makeKineticChild(
    'deed_seal_drawer',
    g,
    { x: wx(56), y: wy(40), z: wz(42) },
    lodStep
  );
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildRegistryDeskGrid();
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
    buildSealDrawerChild(lodStep),
  ];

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

  const meshStats = computeMeshStats(object3D);

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    craftTier: 'v3_mastercraft',
    bounds: meshed.bounds,
    stats: { voxelSizeMeters: VS * lodStep, vertexCount: meshStats.vertexCount, drawCalls: meshStats.drawCalls },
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

function computeMeshStats(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  if (!node) return { vertexCount, drawCalls };
  if (node.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
    vertexCount += node.stats.vertexCount;
    drawCalls += node.stats.drawCalls;
  } else if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const pos = buf?.positions || buf?.geometry?.attributes?.position?.array;
      const vc = pos ? Math.floor(pos.length / 3) : 0;
      if (vc > 0) {
        vertexCount += vc;
        drawCalls += 1;
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const cs = computeMeshStats(child);
      vertexCount += cs.vertexCount;
      drawCalls += cs.drawCalls;
    }
  }
  return { vertexCount, drawCalls };
}
