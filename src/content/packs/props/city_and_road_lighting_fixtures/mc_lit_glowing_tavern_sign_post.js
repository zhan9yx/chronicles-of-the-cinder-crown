import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_glowing_tavern_sign_post';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = Object.freeze([]);

const MAT_LIST = [
  'stone',
  'ashlar',
  'timber',
  'forged_metal',
  'iron',
  'brass',
  'glass',
  'emissive_rune',
];

const POST_X = 16;
const MID_Z = 14;
const SIGN_CX = 42;
const SIGN_CY = 69;

export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'tavern_sign_lantern',
    position: Object.freeze([
      +((SIGN_CX - 34) * voxelSizeMeters).toFixed(4),
      +(SIGN_CY * voxelSizeMeters).toFixed(4),
      0,
    ]),
    color: 0xffb347,
    intensity: 1.6,
    radius: 4.0,
  }),
]);

// 13x15 crisp foaming-mug emblem bitmap ('#' = dark iron silhouette, 'F' = bright foam crown, '.' = amber backlit glass)
const MUG_BITMAP = [
  '....FFFFFFF..',
  '...FFFFFFFFF.',
  '..FF.FFFF.FFF',
  '..#FFFFFFFF#.',
  '..#........#.',
  '..#..##.##.##',
  '..#..##.##..#',
  '..#..##.##..#',
  '..#..##.##..#',
  '..#..##.##..#',
  '..#..##.##.##',
  '..#........#.',
  '..#........#.',
  '..##########.',
  '.............',
];

function stampTavernMugEmblem(grid, cx, cy, faceZ) {
  const h = MUG_BITMAP.length;
  const w = MUG_BITMAP[0].length;
  const startX = cx - Math.floor(w / 2);
  const startY = cy + Math.floor(h / 2);
  for (let r = 0; r < h; r += 1) {
    const row = MUG_BITMAP[r];
    for (let c = 0; c < w; c += 1) {
      const ch = row[c];
      const vx = startX + c;
      const vy = startY - r;
      if (ch === '#') {
        grid.set(vx, vy, faceZ, 0x3b2416, 'forged_metal');
      } else if (ch === 'F') {
        grid.set(vx, vy, faceZ, 0xfff3cf, 'emissive_rune');
      } else {
        grid.set(vx, vy, faceZ, 0xffaa33, 'emissive_rune');
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const grid = new VoxelCraftGrid(68, 122, 28, {
    voxelSizeMeters,
    materialKeys: MAT_LIST,
  });

  // Grounded stone collar base (y = 0..17)
  for (let y = 0; y <= 6; y += 1) {
    const r = y < 4 ? 9 : 8;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > r + 5) continue;
        const grain = ((xHash(dx, y, dz)) % 3) * 0.04;
        grid.set(POST_X + dx, y, MID_Z + dz, shadeColorHex(0x69655f, 0.94 + grain), 'stone');
      }
    }
  }
  grid.box(POST_X - 6, 7, MID_Z - 6, POST_X + 6, 13, MID_Z + 6, (x, y, z) => {
    const seam = y === 10 || Math.abs(x - POST_X) === 6 || Math.abs(z - MID_Z) === 6;
    return shadeColorHex(0x888278, seam ? 0.88 : 1.03);
  }, 'ashlar');
  grid.box(POST_X - 7, 14, MID_Z - 7, POST_X + 7, 16, MID_Z + 7, 0x999287, 'ashlar');
  grid.box(POST_X - 4, 17, MID_Z - 4, POST_X + 4, 21, MID_Z + 4, 0x31343a, 'forged_metal');

  // Solid chamfered oak signpost (y = 17..110)
  for (let y = 17; y <= 110; y += 1) {
    const half = y > 96 ? 2 : 3;
    for (let dx = -half; dx <= half; dx += 1) {
      for (let dz = -half; dz <= half; dz += 1) {
        if (half >= 3 && Math.abs(dx) === half && Math.abs(dz) === half) continue;
        const stripe = ((y * 2 + dx + dz) % 7 === 0) ? 0.88 : 1.02;
        grid.set(POST_X + dx, y, MID_Z + dz, shadeColorHex(0x73492a, stripe, 0.06), 'timber');
      }
    }
  }

  // Wrought-iron collars and brass stud finial
  for (const bandY of [40, 68, 92, 108]) {
    const rad = bandY > 96 ? 3 : 4;
    grid.box(POST_X - rad, bandY, MID_Z - rad, POST_X + rad, bandY + 1, MID_Z + rad, 0x2c2f34, 'iron');
  }
  grid.box(POST_X - 3, 111, MID_Z - 3, POST_X + 3, 112, MID_Z + 3, 0xb58b42, 'brass');
  grid.box(POST_X - 2, 113, MID_Z - 2, POST_X + 2, 115, MID_Z + 2, 0x2f3238, 'forged_metal');
  grid.box(POST_X - 1, 116, MID_Z - 1, POST_X + 1, 118, MID_Z + 1, 0xd0a654, 'brass');
  grid.set(POST_X, 119, MID_Z, 0xe2bc6b, 'brass');

  // Horizontal wrought-iron cross-arm with curled tip
  grid.box(POST_X - 4, 96, MID_Z - 1, 59, 98, MID_Z + 1, 0x2f3339, 'forged_metal');
  grid.box(58, 99, MID_Z - 1, 61, 100, MID_Z + 1, 0x3b4047, 'iron');
  grid.box(60, 96, MID_Z - 1, 62, 99, MID_Z + 1, 0x3b4047, 'iron');
  grid.box(60, 94, MID_Z, 61, 95, MID_Z, 0xb88f46, 'brass');

  // Scrolled diagonal iron brace connecting post to cross-arm
  for (let i = 0; i <= 26; i += 1) {
    const t = i / 26;
    const bx = Math.round(POST_X + 3 + t * 24);
    const arc = Math.sin(t * Math.PI) * 3.5;
    const by = Math.round(76 + t * 20 - arc);
    grid.box(bx, by, MID_Z, bx + 1, by + 1, MID_Z, 0x3a3e44, 'iron');
  }
  // Upper curl accent above cross-arm
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const ux = Math.round(POST_X + 3 + t * 14);
    const uy = Math.round(105 - t * 7 + Math.sin(t * Math.PI) * 2);
    grid.set(ux, uy, MID_Z, 0x3c4047, 'iron');
  }

  // Twin solid hanging chains connecting cross-arm down to lantern roof
  const hangerXs = [SIGN_CX - 8, SIGN_CX + 8];
  for (const hx of hangerXs) {
    for (let y = 96; y >= 85; y -= 1) {
      const link = y % 2 === 0;
      grid.set(hx, y, MID_Z, link ? 0x3e4248 : 0x26292d, 'iron');
      if (link) {
        grid.set(hx, y, MID_Z - 1, 0x2b2e33, 'iron');
        grid.set(hx, y, MID_Z + 1, 0x2b2e33, 'iron');
      }
    }
    grid.box(hx - 1, 84, MID_Z - 1, hx + 1, 85, MID_Z + 1, 0xbd9449, 'brass');
  }

  // Hanging backlit lantern sign housing (x = 29..55, y = 52..83)
  const sx0 = SIGN_CX - 13;
  const sx1 = SIGN_CX + 13;
  const sy0 = 52;
  const sy1 = 80;

  // Pitched wrought-iron cap roof with brass crest bar
  grid.box(sx0 - 1, sy1 + 1, MID_Z - 4, sx1 + 1, sy1 + 1, MID_Z + 4, 0x2c3035, 'forged_metal');
  grid.box(sx0 + 1, sy1 + 2, MID_Z - 3, sx1 - 1, sy1 + 2, MID_Z + 3, 0x393d44, 'forged_metal');
  grid.box(sx0 + 3, sy1 + 3, MID_Z - 2, sx1 - 3, sy1 + 3, MID_Z + 2, 0xb88f46, 'brass');
  grid.box(sx0 + 5, sy1 + 4, MID_Z - 1, sx1 - 5, sy1 + 4, MID_Z + 1, 0x2e3237, 'forged_metal');

  // Solid outer iron frame of lantern sign
  grid.box(sx0, sy0, MID_Z - 3, sx1, sy1, MID_Z + 3, 0x2a2d32, 'forged_metal');
  // Brass inner trim frame
  grid.box(sx0 + 1, sy0 + 1, MID_Z - 3, sx1 - 1, sy1 - 1, MID_Z + 3, 0x9b7635, 'brass');
  // Warm amber emissive inner core
  grid.box(sx0 + 2, sy0 + 2, MID_Z - 1, sx1 - 2, sy1 - 2, MID_Z + 1, 0xffad38, 'emissive_rune');

  // Crisp glowing foaming-mug emblem stamped on both +Z and -Z faces
  stampTavernMugEmblem(grid, SIGN_CX, SIGN_CY - 2, MID_Z + 2);
  stampTavernMugEmblem(grid, SIGN_CX, SIGN_CY - 2, MID_Z - 2);

  // Translucent frosted glass outer glazing panes protecting the glowing emblem
  for (let y = sy0 + 2; y <= sy1 - 2; y += 1) {
    for (let x = sx0 + 2; x <= sx1 - 2; x += 1) {
      if (grid.get(x, y, MID_Z + 2) === 0 || (Math.abs(x - SIGN_CX) > 6 || Math.abs(y - (SIGN_CY - 2)) > 7)) {
        grid.set(x, y, MID_Z + 2, 0xf2d1a2, 'emissive_rune');
        grid.set(x, y, MID_Z - 2, 0xf2d1a2, 'emissive_rune');
      }
      grid.set(x, y, MID_Z + 3, 0xe8d9be, 'glass');
      grid.set(x, y, MID_Z - 3, 0xe8d9be, 'glass');
    }
  }

  // Bottom iron drip rail and small decorative brass tassel drops
  grid.box(sx0 - 1, sy0 - 1, MID_Z - 4, sx1 + 1, sy0 - 1, MID_Z + 4, 0x2c3035, 'forged_metal');
  grid.box(SIGN_CX - 2, sy0 - 3, MID_Z - 1, SIGN_CX + 2, sy0 - 2, MID_Z + 1, 0xb88f46, 'brass');
  grid.set(SIGN_CX, sy0 - 4, MID_Z, 0xd4aa5a, 'brass');

  return buildCraftAssetHandle(id, grid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
}

function xHash(a, b, c) {
  return Math.abs(a * 7 + b * 13 + c * 19);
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
