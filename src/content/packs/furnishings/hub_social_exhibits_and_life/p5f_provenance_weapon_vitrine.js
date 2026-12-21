/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_provenance_weapon_vitrine.js
 * Phase 5 Standalone Pure Hard-Voxel Hub Social Exhibit Module:
 * `c9_exh_provenance_weapon_vitrine` - Provenance Heirloom Weapon Vitrine (传世兵器柜).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid black-walnut and gilded
 * brass museum cabinetry, sculpted burgundy velvet backdrop, rune-inlaid gilded greatsword,
 * jade-hilted mithril dagger, heraldic round shield, unrolled parchment provenance scroll,
 * transparent museum `glassPanes`, and downward-casting warm-gold gallery spotlights):
 *  - Grounded slate-and-ebony lower cabinet pedestal (`groundOffsetY = 0`, `bufMinY = 0`) with
 *    twin brass-pulled dossier drawers, front slanted brass museum plaque, and paneled rear.
 *  - Tall burgundy-velvet display chamber showcasing a rune-glowing gilded greatsword, a
 *    mithril-and-jade dagger, a quartered heraldic round shield, and a wax-sealed provenance
 *    scroll on wooden easels.
 *  - Twin recessed crown spotlights (`emissive_glow`) plus rear gallery bar and blade rune
 *    (`emissive_rune`) illuminating all night views, framed by three museum `glassPanes` and
 *    an articulated brass-framed front door (`vitrine_front_door`, `mode: 'actuator'`,
 *    `travel: 'rotate'`, `axis: [0, 1, 0]`, zero double-offset).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_provenance_weapon_vitrine';

const VS = 0.02;
const NX = 88;
const NY = 118;
const NZ = 42;
// Symmetric lower cabinet plinth x: 4..83 -> (4+83+1)/2 = 44.0, z: 4..37 -> (4+37+1)/2 = 21.0
const MID_X = 44.0;
const MID_Z = 21.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const SLATE_DARK = paint('ashlar', 0x343a44);
const WALNUT_EBONY = paint('timber', 0x2b1b12);
const WALNUT_DARK = paint('timber', 0x452b1c);
const WALNUT_MID = paint('timber', 0x633f28);
const BRASS_BRIGHT = paint('metal', 0xe2b44c);
const BRASS_AGED = paint('metal', 0x9c742b);
const STEEL_BRIGHT = paint('metal', 0xc2ccd9);
const STEEL_DARK = paint('metal', 0x6f7b8a);
const MITHRIL_SILVER = paint('metal', 0xdbe6f2);
const VELVET_WINE = paint('silk', 0x7a1a2b);
const VELVET_DARK = paint('silk', 0x4d0e1a);
const SHIELD_NAVY = paint('glaze', 0x223b6e);
const JADE_GREEN = paint('glaze', 0x248c5e);
const RUBY_RED = paint('glaze', 0xc92238);
const PARCHMENT = paint('plaster', 0xf2e8cf);
const PARCHMENT_DARK = paint('plaster', 0xd1c29f);
const INK_DARK = paint('ashlar', 0x2a2f38);

const EMISSIVE_GLOW_HEX = 0xffe082;
const EMISSIVE_RUNE_HEX = 0x74f2ff;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_RUNE = 'emissive_rune';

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
  name: '传世兵器柜',
  nameEn: 'Provenance Heirloom Weapon Vitrine',
  lore: '博物级黑胡桃木镶金铜边框传世兵器玻璃展柜。雕花下柜配双扇档案抽屉与黄铜铭牌，酒红天鹅绒背板陈列符文鎏金双手大剑、秘银镶玉短匕与家徽圆盾，下方斜立红火漆血统溯源卷轴，柜顶内置双盏暖金聚光灯。',
  category: 'furnishing',
  domain: 'furnishings',
  packId: 'pack_c9_hub_social_exhibits_and_life',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['display', 'light']),
  tags: Object.freeze([
    'furnishings',
    'hub_social',
    'provenance',
    'weapon_vitrine',
    'display_shelf',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'vitrine_front_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.7,
  }),
]);

export const glassPanes = Object.freeze([
  Object.freeze({
    position: Object.freeze([0, wy(73), wz(35)]),
    size: Object.freeze([1.40, 1.32]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xd8f0f8,
    opacity: 0.20,
  }),
  Object.freeze({
    position: Object.freeze([wx(7), wy(73), wz(21)]),
    size: Object.freeze([0.54, 1.32]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: 0xd8f0f8,
    opacity: 0.20,
  }),
  Object.freeze({
    position: Object.freeze([wx(80), wy(73), wz(21)]),
    size: Object.freeze([0.54, 1.32]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: 0xd8f0f8,
    opacity: 0.20,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'display_shelf',
  storageProfile: Object.freeze({ kind: 'provenance_dossier_drawers', slots: 6 }),
  footprintMeters: Object.freeze({ width: 1.60, depth: 0.68, height: 2.30 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_vitrine_door',
      role: 'control',
      part: 'vitrine_front_door',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.44, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.00 }) }),
    }),
    Object.freeze({
      id: 'sock_weapon_display',
      role: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.38, z: -0.10 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
    }),
    Object.freeze({
      id: 'sock_dossier_drawers',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
    }),
    Object.freeze({
      id: 'sock_gallery_lights',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.10, z: 0.08 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_vitrine_door',
      kind: 'control',
      socket: 'sock_vitrine_door',
      node: 'vitrine_front_door',
      at: Object.freeze([0, 1.44, 0.28]),
    }),
    Object.freeze({
      id: 'display_heirloom_weapons',
      kind: 'display',
      socket: 'sock_weapon_display',
      at: Object.freeze([0, 1.38, -0.10]),
      accepts: Object.freeze(['weapon', 'sword', 'shield', 'relic', 'signature_relic', 'trophy']),
      clearanceM: Object.freeze([1.36, 1.24, 0.44]),
    }),
    Object.freeze({
      id: 'storage_provenance_drawers',
      kind: 'storage',
      socket: 'sock_dossier_drawers',
      at: Object.freeze([0, 0.34, 0.28]),
      accepts: Object.freeze(['scrolls', 'ledgers', 'certificates', 'keys']),
      slots: 6,
    }),
    Object.freeze({
      id: 'light_gallery_spotlights',
      kind: 'light',
      socket: 'sock_gallery_lights',
      at: Object.freeze([0, 2.10, 0.08]),
    }),
  ]),
});

function buildVitrineGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded Carved Black-Walnut Lower Cabinet Pedestal (x: 4..83, z: 4..37, y: 0..38 -> symmetric)
  pBox(g, 4, 0, 4, 83, 2, 37, SLATE_DARK, MAT_STONE);
  pBox(g, 5, 3, 5, 82, 4, 36, BRASS_AGED, MAT_METAL);
  pBox(g, 5, 5, 5, 82, 35, 36, WALNUT_EBONY, MAT_WOOD);

  // Front Twin Dossier Drawers with Brass Pulls & Slanted Brass Museum Nameplate
  for (const [dx0, dx1] of [[9, 41], [46, 78]]) {
    pBox(g, dx0, 8, 36, dx1, 24, 37, WALNUT_DARK, MAT_WOOD);
    pBox(g, dx0 + 2, 10, 37, dx1 - 2, 22, 37, WALNUT_MID, MAT_WOOD);
    const mx = Math.round((dx0 + dx1) * 0.5);
    pBox(g, mx - 4, 15, 37, mx + 4, 17, 38, BRASS_BRIGHT, MAT_METAL);
  }
  // Slanted Front Brass Provenance Inscription Plaque (x: 26..61, y: 27..33, z: 37..38)
  pBox(g, 25, 27, 36, 62, 33, 37, WALNUT_DARK, MAT_WOOD);
  pBox(g, 27, 28, 37, 60, 32, 38, (x, y) => ((y === 30 && x >= 31 && x <= 56 && x % 3 === 0) ? WALNUT_EBONY : BRASS_BRIGHT), MAT_METAL);

  // Rear lower wainscoting panels for handsome back view (z = 4..5)
  pBox(g, 9, 8, 4, 41, 31, 5, WALNUT_DARK, MAT_WOOD);
  pBox(g, 46, 8, 4, 78, 31, 5, WALNUT_DARK, MAT_WOOD);
  pBox(g, 11, 10, 4, 39, 29, 4, WALNUT_MID, MAT_WOOD);
  pBox(g, 48, 10, 4, 76, 29, 4, WALNUT_MID, MAT_WOOD);

  // Overhanging Molded Waist Cornice & Interior Burgundy Velvet Deck (y = 36..38)
  pBox(g, 4, 36, 4, 83, 37, 37, WALNUT_DARK, MAT_WOOD);
  pBox(g, 4, 38, 4, 83, 38, 37, (x, y, z) => {
    if (x >= 9 && x <= 78 && z >= 9 && z <= 33) {
      return (x + z) % 4 === 0 ? VELVET_DARK : VELVET_WINE;
    }
    return BRASS_AGED;
  }, MAT_WOOD);

  // 2. Tall Upper Museum Vitrine Chamber, Burgundy Velvet Backplate & Gilded Corner Mullions (y = 39..107)
  // Solid black-walnut back wall (z = 5..7) + interior burgundy velvet backdrop (z = 8..9)
  pBox(g, 6, 39, 5, 81, 107, 7, WALNUT_EBONY, MAT_WOOD);
  // Rear upper decorative molding & brass museum emblem on back panel
  pBox(g, 10, 43, 5, 77, 103, 5, WALNUT_DARK, MAT_WOOD);
  pBox(g, 41, 70, 4, 46, 77, 5, BRASS_AGED, MAT_METAL);
  // Interior burgundy velvet wall with gilded brass border fillets
  pBox(g, 8, 39, 8, 79, 106, 9, (x, y) => {
    if (x <= 9 || x >= 78 || y <= 40 || y >= 105) return BRASS_AGED;
    return (x + y) % 5 === 0 ? VELVET_DARK : VELVET_WINE;
  }, MAT_WOOD);

  // Four slender gilded-brass & ebony corner vitrine mullions (open front & sides for `glassPanes`)
  pBox(g, 6, 39, 6, 8, 107, 8, WALNUT_EBONY, MAT_WOOD);
  pBox(g, 79, 39, 6, 81, 107, 8, WALNUT_EBONY, MAT_WOOD);
  pBox(g, 6, 39, 33, 8, 107, 35, BRASS_AGED, MAT_METAL);
  pBox(g, 79, 39, 33, 81, 107, 35, BRASS_AGED, MAT_METAL);

  // 3. Carved Ebony Crown Entablature & Twin Downward Warm-Gold Museum Spotlights (y = 107..115)
  pBox(g, 5, 107, 5, 82, 111, 36, WALNUT_EBONY, MAT_WOOD);
  pBox(g, 4, 112, 4, 83, 114, 37, (x, y, z) => (y === 112 && (x % 4 === 0 || z % 4 === 0) ? BRASS_BRIGHT : WALNUT_DARK), MAT_WOOD);
  pBox(g, 24, 115, 8, 63, 116, 33, WALNUT_EBONY, MAT_WOOD);
  pBox(g, 39, 113, 36, 48, 116, 37, BRASS_BRIGHT, MAT_METAL); // Top crown crest

  // Twin recessed brass downward gallery spotlights (x = 26 & 61, y = 103..107, z = 22..28)
  for (const sx of [26, 61]) {
    pBox(g, sx - 4, 105, 21, sx + 4, 107, 29, BRASS_AGED, MAT_METAL);
    pBox(g, sx - 3, 103, 22, sx + 3, 106, 28, EMISSIVE_GLOW_HEX, MAT_GLOW);
  }
  // Rear upper cornice warm gallery accent bar (z = 4..5, y = 108..111) for rear night visibility
  pBox(g, 38, 108, 4, 49, 111, 5, EMISSIVE_GLOW_HEX, MAT_GLOW);

  // 4. Sculpted Museum Relics Mounted inside Vitrine (All Strictly Solid 6-Connected Micro-Voxels):
  // 4A. Center Heirloom Rune-Gilded Greatsword (x: 33..54, y: 46..101, z: 10..15)
  // Upper & lower brass twin-fork wall brackets anchored to velvet backdrop (z = 9..14)
  pBox(g, 41, 57, 9, 46, 59, 14, BRASS_AGED, MAT_METAL);
  pBox(g, 41, 84, 9, 46, 86, 14, BRASS_AGED, MAT_METAL);
  // Pommel (y = 46..49) + Crimson-leather two-hand grip (y = 50..57)
  pBox(g, 42, 46, 12, 45, 49, 14, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 43, 47, 14, 44, 48, 15, RUBY_RED, MAT_STONE);
  pBox(g, 42, 50, 12, 45, 57, 14, (x, y) => (y % 2 === 0 ? VELVET_WINE : BRASS_AGED), MAT_WOOD);
  // Swept gilded-brass crossguard quillons (x: 33..54, y: 58..61, z: 12..15)
  pBox(g, 33, 58, 12, 54, 60, 14, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 33, 60, 12, 35, 62, 14, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 52, 60, 12, 54, 62, 14, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 42, 58, 14, 45, 61, 15, RUBY_RED, MAT_STONE); // Center hilt gem
  // Broad tapered steel greatsword blade (y = 61..101) with glowing cyan rune fuller!
  for (let y = 61; y <= 101; y += 1) {
    const hw = y <= 92 ? 3 : Math.max(0, Math.round((101 - y) * 0.35));
    for (let x = 43 - hw; x <= 44 + hw; x += 1) {
      const isFuller = y >= 64 && y <= 90 && (x === 43 || x === 44);
      if (isFuller) {
        pBox(g, x, y, 12, x, y, 14, EMISSIVE_RUNE_HEX, MAT_RUNE);
      } else {
        const edge = x === 43 - hw || x === 44 + hw;
        pBox(g, x, y, 12, x, y, 13, edge ? STEEL_BRIGHT : STEEL_DARK, MAT_METAL);
      }
    }
  }

  // 4B. Left Mithril & Jade-Inlaid Heirloom Dagger (x: 15..27, y: 60..90, z: 10..14)
  // Brass mounting pegs anchored to velvet backplate
  pBox(g, 20, 68, 9, 22, 70, 13, BRASS_AGED, MAT_METAL);
  pBox(g, 20, 81, 9, 22, 83, 13, BRASS_AGED, MAT_METAL);
  // Jade-inlaid brass hilt (y = 60..69)
  pBox(g, 20, 60, 12, 22, 62, 14, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 20, 63, 12, 22, 68, 14, JADE_GREEN, MAT_STONE);
  pBox(g, 16, 68, 12, 26, 70, 14, BRASS_BRIGHT, MAT_METAL);
  // Gleaming leaf-shaped mithril blade (y = 71..90)
  for (let y = 71; y <= 90; y += 1) {
    const t = (y - 71) / 19.0;
    const hw = Math.max(0, Math.round(Math.sin(Math.pow(1 - t, 0.7) * Math.PI * 0.85) * 2.4));
    pBox(g, 21 - hw, y, 12, 21 + hw, y, 13, (hw === 0 || y % 3 === 0) ? MITHRIL_SILVER : STEEL_BRIGHT, MAT_METAL);
  }

  // 4C. Right Heraldic Round Shield (cx = 66, cy = 74, z = 10..15, r = 10.5)
  pBox(g, 64, 72, 9, 68, 76, 12, BRASS_AGED, MAT_METAL); // Wall mount boss
  for (let y = 63; y <= 85; y += 1) {
    for (let x = 55; x <= 77; x += 1) {
      const r = Math.hypot(x - 66, y - 74);
      if (r > 10.6) continue;
      const domeZ = r <= 3.2 ? 15 : (r <= 7.5 ? 14 : 13);
      let col = SHIELD_NAVY;
      let mat = MAT_STONE;
      if (r >= 9.1) {
        col = BRASS_BRIGHT;
        mat = MAT_METAL;
      } else if (r <= 3.0) {
        col = BRASS_BRIGHT;
        mat = MAT_METAL;
      } else {
        const quad = (x < 66) === (y < 74);
        col = quad ? VELVET_WINE : SHIELD_NAVY;
      }
      pBox(g, x, y, 11, x, y, domeZ, col, mat);
    }
  }

  // 4D. Unrolled Parchment Provenance Scroll on Wooden Easels (x: 23..64, y: 39..49, z: 20..29)
  pBox(g, 27, 39, 21, 30, 44, 24, WALNUT_DARK, MAT_WOOD); // Left easel stand
  pBox(g, 57, 39, 21, 60, 44, 24, WALNUT_DARK, MAT_WOOD); // Right easel stand
  for (let i = 0; i <= 7; i += 1) {
    const sy = 40 + i;
    const sz = 28 - Math.round(i * 0.75);
    pBox(g, 25, sy, sz - 1, 62, sy, sz, WALNUT_MID, MAT_WOOD);
    if (i >= 1 && i <= 6) {
      pBox(g, 27, sy, sz + 1, 60, sy, sz + 1, (i % 2 === 0 && sy <= 45) ? INK_DARK : PARCHMENT, MAT_STONE);
    }
  }
  // Curled parchment edges & crimson provenance wax seal
  pBox(g, 25, 40, 23, 26, 47, 29, PARCHMENT_DARK, MAT_STONE);
  pBox(g, 61, 40, 23, 62, 47, 29, PARCHMENT_DARK, MAT_STONE);
  pBox(g, 54, 41, 28, 57, 43, 29, RUBY_RED, MAT_STONE);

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
    const mk = b.materialKey || b.name || MAT_METAL;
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

function buildFrontVitrineDoorChild(lodStep) {
  // Hollow gilded-brass framed front vitrine display door (70 x 68 x 3 voxels), localMinY = 0
  // Mounted flush at front opening (wx(44)=0, wy(39)=0.78, wz(35)=0.28)
  const g = new VoxelCraftGrid(70, 68, 3, { voxelSizeMeters: VS });
  // Outer brass perimeter frame (thickness 2 voxels) leaving wide open center for clear weapon view
  pBox(g, 0, 0, 0, 69, 1, 2, BRASS_AGED, MAT_METAL); // Bottom rail
  pBox(g, 0, 66, 0, 69, 67, 2, BRASS_AGED, MAT_METAL); // Top rail
  pBox(g, 0, 0, 0, 1, 67, 2, BRASS_BRIGHT, MAT_METAL); // Left hinge stile
  pBox(g, 68, 0, 0, 69, 67, 2, BRASS_BRIGHT, MAT_METAL); // Right lock stile
  // Ornate brass lock clasp & handle on right stile
  pBox(g, 66, 31, 0, 69, 37, 2, BRASS_BRIGHT, MAT_METAL);
  // Subtle brass corner filigree gussets
  pBox(g, 2, 2, 1, 4, 4, 1, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 65, 2, 1, 67, 4, 1, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 2, 63, 1, 4, 65, 1, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 65, 63, 1, 67, 65, 1, BRASS_BRIGHT, MAT_METAL);

  return makeKineticChild(
    'vitrine_front_door',
    g,
    { x: wx(44), y: wy(39), z: wz(35) },
    lodStep
  );
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildVitrineGrid();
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
    buildFrontVitrineDoorChild(lodStep),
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
    glassPanes,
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
  glassPanes,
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
