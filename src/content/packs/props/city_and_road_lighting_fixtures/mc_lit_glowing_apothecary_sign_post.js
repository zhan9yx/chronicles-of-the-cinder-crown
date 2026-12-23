import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_glowing_apothecary_sign_post';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = Object.freeze([]);

const MAT_LIST = [
  'stone',
  'ashlar',
  'timber',
  'brass',
  'iron',
  'glass',
  'emissive_rune',
  'foliage',
];

const COLUMN_X = 15;
const Z_CENTER = 14;
const LANTERN_CX = 40;
const LANTERN_CY = 67;

export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'apothecary_flask_lantern',
    position: Object.freeze([
      +((LANTERN_CX - 32) * voxelSizeMeters).toFixed(4),
      +(LANTERN_CY * voxelSizeMeters).toFixed(4),
      0,
    ]),
    color: 0x62d99b,
    intensity: 1.5,
    radius: 3.8,
  }),
]);

// 13x15 alchemy flask emblem ('B' = bubble, 'G' = dark bronze flask outline, 'E' = emerald potion, 'A' = amber glow)
const FLASK_PATTERN = [
  '......B......',
  '....B........',
  '....GGGGG....',
  '.....GGG.....',
  '.....G.G.....',
  '.....G.G.....',
  '....G...G....',
  '...G.EEE.G...',
  '..G.EEEEE.G..',
  '.G.EEEEEEE.G.',
  '.G.EEBEEEE.G.',
  '.G.EEEEEEE.G.',
  '..G.EEEEE.G..',
  '...GGGGGGG...',
  '.............',
];

function paintFlaskFace(grid, centerX, centerY, zPlane) {
  const rows = FLASK_PATTERN.length;
  const cols = FLASK_PATTERN[0].length;
  const left = centerX - Math.floor(cols / 2);
  const top = centerY + Math.floor(rows / 2);

  for (let r = 0; r < rows; r += 1) {
    const line = FLASK_PATTERN[r];
    for (let c = 0; c < cols; c += 1) {
      const symbol = line[c];
      const vx = left + c;
      const vy = top - r;
      if (symbol === 'G') {
        grid.set(vx, vy, zPlane, 0x2c2419, 'iron');
      } else if (symbol === 'E') {
        grid.set(vx, vy, zPlane, 0x45e08d, 'emissive_rune');
      } else if (symbol === 'B') {
        grid.set(vx, vy, zPlane, 0xb8ffda, 'emissive_rune');
      } else {
        grid.set(vx, vy, zPlane, 0xffbd59, 'emissive_rune');
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const grid = new VoxelCraftGrid(64, 116, 28, {
    voxelSizeMeters,
    materialKeys: MAT_LIST,
  });

  // Circular lathe-turned ashlar pedestal (y = 0..15)
  for (let y = 0; y <= 15; y += 1) {
    const rad = y < 4 ? 8.4 : y < 6 ? 7.2 : y < 12 ? 6.0 : y < 14 ? 6.8 : 4.8;
    const mat = y === 12 || y === 13 ? 'brass' : y < 4 ? 'stone' : 'ashlar';
    const col = mat === 'brass' ? 0xc09545 : mat === 'stone' ? 0x6b6d6c : 0x99958c;
    for (let dx = -9; dx <= 9; dx += 1) {
      for (let dz = -9; dz <= 9; dz += 1) {
        if (dx * dx + dz * dz <= rad * rad) {
          grid.set(COLUMN_X + dx, y, Z_CENTER + dz, shadeColorHex(col, 0.96 + (y % 2) * 0.04), mat);
        }
      }
    }
  }

  // Turned dark-walnut post with decorative waist bulges (y = 16..106)
  for (let y = 16; y <= 106; y += 1) {
    let rad = 2.6;
    if (y >= 24 && y <= 28) rad = 3.5;
    else if (y >= 46 && y <= 50) rad = 3.3;
    else if (y >= 74 && y <= 78) rad = 3.2;
    else if (y >= 92 && y <= 97) rad = 3.4;
    else if (y > 99) rad = 2.1;

    const isBrassRing = y === 26 || y === 48 || y === 76 || y === 94 || y === 104;
    const mat = isBrassRing ? 'brass' : 'timber';
    const baseColor = isBrassRing ? 0xc99f4f : 0x452d22;

    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (dx * dx + dz * dz <= rad * rad) {
          grid.set(COLUMN_X + dx, y, Z_CENTER + dz, shadeColorHex(baseColor, (dx + dz) % 2 === 0 ? 1.04 : 0.92), mat);
        }
      }
    }
  }

  // Small botanical brass acorn finial at crown (y = 107..113)
  grid.ellipsoid(COLUMN_X, 109, Z_CENTER, 2.2, 2.8, 2.2, 0xc9a04e, 'brass');
  grid.box(COLUMN_X, 112, Z_CENTER, COLUMN_X, 113, Z_CENTER, 0xdfc075, 'brass');

  // Swept curved brass scroll arm extending rightward from column to x = 56
  for (let s = 0; s <= 40; s += 1) {
    const t = s / 40;
    const ax = Math.round(COLUMN_X + 2 + t * 39);
    const ay = Math.round(92 + Math.sin(t * Math.PI * 0.85) * 4);
    grid.box(ax, ay, Z_CENTER - 1, ax, ay + 2, Z_CENTER + 1, shadeColorHex(0xb88f46, t > 0.7 ? 1.08 : 0.96), 'brass');
  }
  // Tip spiral curl of brass bracket
  grid.box(55, 92, Z_CENTER - 1, 57, 94, Z_CENTER + 1, 0xd0a655, 'brass');
  grid.box(56, 90, Z_CENTER, 57, 91, Z_CENTER, 0x9c7633, 'brass');

  // Lower S-scroll brace beneath the brass arm
  for (let s = 0; s <= 28; s += 1) {
    const t = s / 28;
    const bx = Math.round(COLUMN_X + 2 + t * 23);
    const by = Math.round(74 + t * 19 + Math.sin(t * Math.PI * 2) * 2.2);
    grid.box(bx, by, Z_CENTER, bx, by + 1, Z_CENTER, 0xba9044, 'brass');
  }

  // Small botanical foliage sprig attached directly to post and bracket crook
  grid.set(COLUMN_X + 3, 91, Z_CENTER, 0x3b6e49, 'foliage');
  grid.set(COLUMN_X + 4, 92, Z_CENTER, 0x4b875b, 'foliage');
  grid.set(COLUMN_X + 4, 91, Z_CENTER + 1, 0x3b6e49, 'foliage');
  grid.set(COLUMN_X + 5, 92, Z_CENTER + 1, 0x4b875b, 'foliage');

  // Single centered brass suspension rod + collar connecting bracket to cupola dome
  for (let y = 94; y >= 82; y -= 1) {
    grid.box(LANTERN_CX, y, Z_CENTER - 1, LANTERN_CX, y, Z_CENTER + 1, y % 2 === 0 ? 0xcba150 : 0x997332, 'brass');
  }

  // Stepped brass cupola dome above apothecary lantern
  const domeLevels = [
    { y: 81, rx: 1.5, rz: 1.5, col: 0xd9b566 },
    { y: 80, rx: 3.5, rz: 2.5, col: 0xc4994a },
    { y: 79, rx: 6.5, rz: 3.5, col: 0xa67e38 },
    { y: 78, rx: 9.5, rz: 4.5, col: 0x3b3e42, mat: 'iron' },
  ];
  for (const lvl of domeLevels) {
    const xR = Math.floor(lvl.rx);
    const zR = Math.floor(lvl.rz);
    grid.box(LANTERN_CX - xR, lvl.y, Z_CENTER - zR, LANTERN_CX + xR, lvl.y, Z_CENTER + zR, lvl.col, lvl.mat || 'brass');
  }

  // Rounded-corner hexagonal apothecary backlit lantern body (y = 54..77)
  const radX = 11;
  const halfY = 11;
  for (let dy = -halfY; dy <= halfY; dy += 1) {
    const vy = LANTERN_CY + dy;
    // Slight octagonal taper at top and bottom of lantern window
    const cut = Math.abs(dy) > 7 ? Math.abs(dy) - 7 : 0;
    const spanX = radX - cut;

    for (let dx = -spanX; dx <= spanX; dx += 1) {
      const vx = LANTERN_CX + dx;
      const isBorder = Math.abs(dx) === spanX || Math.abs(dy) === halfY;
      const isBrassTrim = Math.abs(dx) === spanX - 1 && Math.abs(dy) < halfY;

      if (isBorder) {
        grid.box(vx, vy, Z_CENTER - 3, vx, vy, Z_CENTER + 3, 0x2e3136, 'iron');
      } else if (isBrassTrim) {
        grid.box(vx, vy, Z_CENTER - 3, vx, vy, Z_CENTER + 3, 0xb88f46, 'brass');
      } else {
        // Warm amber-to-emerald backlit glow core inside
        const coreCol = dy < 0 ? 0x52e095 : 0xffbe5c;
        grid.box(vx, vy, Z_CENTER - 1, vx, vy, Z_CENTER + 1, coreCol, 'emissive_rune');
        grid.set(vx, vy, Z_CENTER + 2, coreCol, 'emissive_rune');
        grid.set(vx, vy, Z_CENTER - 2, coreCol, 'emissive_rune');
        // Clear frosted glass glazing protecting both faces
        grid.set(vx, vy, Z_CENTER + 3, 0xd8f0e0, 'glass');
        grid.set(vx, vy, Z_CENTER - 3, 0xd8f0e0, 'glass');
      }
    }
  }

  // Stamp crisp alchemy flask emblem on both front (+Z) and back (-Z) emissive layers
  paintFlaskFace(grid, LANTERN_CX, LANTERN_CY, Z_CENTER + 2);
  paintFlaskFace(grid, LANTERN_CX, LANTERN_CY, Z_CENTER - 2);

  // Tapered brass underside bell finial
  grid.box(LANTERN_CX - 7, 55, Z_CENTER - 3, LANTERN_CX + 7, 55, Z_CENTER + 3, 0xb88f46, 'brass');
  grid.box(LANTERN_CX - 4, 54, Z_CENTER - 2, LANTERN_CX + 4, 54, Z_CENTER + 2, 0x997332, 'brass');
  grid.box(LANTERN_CX - 2, 52, Z_CENTER - 1, LANTERN_CX + 2, 53, Z_CENTER + 1, 0xc9a04e, 'brass');
  grid.set(LANTERN_CX, 51, Z_CENTER, 0xdfc075, 'brass');

  return buildCraftAssetHandle(id, grid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const build = buildVisual;
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  voxelSizeMeters,
  mountMode,
  lightSockets,
  vfxAnchors,
  buildVisual,
  build,
});
