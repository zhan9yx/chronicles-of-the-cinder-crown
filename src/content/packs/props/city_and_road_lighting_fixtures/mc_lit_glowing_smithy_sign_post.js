import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_glowing_smithy_sign_post';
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

const SPINE_X = 16;
const SPINE_Z = 15;
const SIGN_MID_X = 41;
const SIGN_MID_Y = 66;

export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'smithy_anvil_furnace_lantern',
    position: Object.freeze([
      +((SIGN_MID_X - 33) * voxelSizeMeters).toFixed(4),
      +(SIGN_MID_Y * voxelSizeMeters).toFixed(4),
      0,
    ]),
    color: 0xff7b29,
    intensity: 1.7,
    radius: 4.2,
  }),
]);

// 15x11 forged anvil crest ('A' = dark forged steel anvil, '.' = fiery furnace orange-amber glow)
const ANVIL_CREST = [
  '...............',
  '..AAAAAAAAAAAA.',
  '.AAAAAAAAAAAAA.',
  'AAAA.AAAAAA.AA.',
  '.....AAAAA.....',
  '......AAA......',
  '.....AAAAA.....',
  '....AAAAAAA....',
  '...AAAAAAAAA...',
  '..AAAAAAAAAAA..',
  '...............',
];

function forgeAnvilCrest(grid, cx, cy, planeZ) {
  const rows = ANVIL_CREST.length;
  const cols = ANVIL_CREST[0].length;
  const ox = cx - Math.floor(cols / 2);
  const oy = cy + Math.floor(rows / 2);
  for (let r = 0; r < rows; r += 1) {
    const rowStr = ANVIL_CREST[r];
    for (let c = 0; c < cols; c += 1) {
      const ch = rowStr[c];
      const gx = ox + c;
      const gy = oy - r;
      if (ch === 'A') {
        grid.set(gx, gy, planeZ, 0x202328, 'forged_metal');
      } else {
        const hot = r > 1 && r < 9 ? 0xff9a36 : 0xff621a;
        grid.set(gx, gy, planeZ, hot, 'emissive_rune');
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const grid = new VoxelCraftGrid(66, 116, 30, {
    voxelSizeMeters,
    materialKeys: MAT_LIST,
  });

  // Heavy square riveted stone-bolted footing (y = 0..15)
  grid.box(SPINE_X - 10, 0, SPINE_Z - 10, SPINE_X + 10, 5, SPINE_Z + 10, (x, y, z) => {
    const edge = Math.abs(x - SPINE_X) >= 9 || Math.abs(z - SPINE_Z) >= 9;
    return shadeColorHex(0x525558, edge ? 0.86 : 1.0 + ((x + z) % 2) * 0.03);
  }, 'stone');
  grid.box(SPINE_X - 8, 6, SPINE_Z - 8, SPINE_X + 8, 12, SPINE_Z + 8, 0x6f7173, 'ashlar');
  // Four forged iron anchor bolts & corner base plates
  for (const sx of [-6, 6]) {
    for (const sz of [-6, 6]) {
      grid.box(SPINE_X + sx - 1, 13, SPINE_Z + sz - 1, SPINE_X + sx + 1, 14, SPINE_Z + sz + 1, 0x2c2f34, 'forged_metal');
      grid.set(SPINE_X + sx, 15, SPINE_Z + sz, 0x565a61, 'iron');
    }
  }
  grid.box(SPINE_X - 5, 13, SPINE_Z - 5, SPINE_X + 5, 17, SPINE_Z + 5, 0x282b30, 'forged_metal');

  // Heavy charred-oak timber post core (y = 16..106)
  grid.box(SPINE_X - 3, 16, SPINE_Z - 3, SPINE_X + 3, 106, SPINE_Z + 3, (x, y, z) => {
    const charred = (x + y * 2 + z) % 6 === 0 ? 0.8 : 1.05;
    return shadeColorHex(0x362a24, charred);
  }, 'timber');

  // Forged-iron vertical corner angle-straps & horizontal riveted bands
  for (const cx of [SPINE_X - 3, SPINE_X + 3]) {
    for (const cz of [SPINE_Z - 3, SPINE_Z + 3]) {
      grid.box(cx, 18, cz, cx, 104, cz, 0x2f3339, 'forged_metal');
    }
  }
  for (const by of [30, 52, 74, 94, 105]) {
    grid.box(SPINE_X - 4, by, SPINE_Z - 4, SPINE_X + 4, by + 2, SPINE_Z + 4, (x, y) => {
      return y === by + 1 && (Math.abs(x - SPINE_X) === 4) ? 0x52575e : 0x292c31;
    }, 'forged_metal');
  }

  // Heavy diamond forged-iron hammer-head finial (y = 107..114)
  grid.box(SPINE_X - 2, 107, SPINE_Z - 2, SPINE_X + 2, 108, SPINE_Z + 2, 0x353940, 'forged_metal');
  grid.box(SPINE_X - 3, 109, SPINE_Z - 3, SPINE_X + 3, 110, SPINE_Z + 3, 0x2a2d32, 'iron');
  grid.box(SPINE_X - 2, 111, SPINE_Z - 2, SPINE_X + 2, 112, SPINE_Z + 2, 0x454950, 'forged_metal');
  grid.box(SPINE_X - 1, 113, SPINE_Z - 1, SPINE_X + 1, 114, SPINE_Z + 1, 0xb88f46, 'brass');

  // Heavy angular forged-iron gibbet arm (y = 92..95, x = SPINE_X+3..58)
  grid.box(SPINE_X + 3, 92, SPINE_Z - 2, 57, 95, SPINE_Z + 2, 0x2b2e33, 'forged_metal');
  grid.box(56, 91, SPINE_Z - 2, 59, 96, SPINE_Z + 2, 0x3d4147, 'iron');
  // Riveted diagonal knee brace under arm
  for (let k = 0; k <= 24; k += 1) {
    const t = k / 24;
    const kx = Math.round(SPINE_X + 3 + t * 22);
    const ky = Math.round(73 + t * 20);
    grid.box(kx, ky, SPINE_Z - 1, kx + 1, ky + 1, SPINE_Z + 1, 0x383c42, 'iron');
  }

  // Twin heavy hanging forged chains (guaranteed continuous connection to lantern cage)
  for (const chainX of [SIGN_MID_X - 9, SIGN_MID_X + 9]) {
    for (let y = 92; y >= 81; y -= 1) {
      const even = y % 2 === 0;
      if (even) {
        grid.box(chainX - 1, y, SPINE_Z, chainX + 1, y, SPINE_Z, 0x44484f, 'iron');
      } else {
        grid.box(chainX, y, SPINE_Z - 1, chainX, y, SPINE_Z + 1, 0x2d3035, 'iron');
      }
    }
    grid.box(chainX - 1, 80, SPINE_Z - 1, chainX + 1, 81, SPINE_Z + 1, 0x52575e, 'forged_metal');
  }

  // Heavy forged-iron hooded furnace lantern cage (x = 27..55, y = 51..79)
  const lx0 = SIGN_MID_X - 14;
  const lx1 = SIGN_MID_X + 14;
  const ly0 = 51;
  const ly1 = 78;

  // Beveled furnace vent hood on top
  grid.box(lx0 - 1, ly1 + 1, SPINE_Z - 5, lx1 + 1, ly1 + 1, SPINE_Z + 5, 0x25282c, 'forged_metal');
  grid.box(lx0 + 2, ly1 + 2, SPINE_Z - 4, lx1 - 2, ly1 + 2, SPINE_Z + 4, 0x353940, 'forged_metal');
  grid.box(lx0 + 6, ly1 + 3, SPINE_Z - 3, lx1 - 6, ly1 + 4, SPINE_Z + 3, 0x2a2d32, 'iron');

  // Heavy solid riveted outer frame
  grid.box(lx0, ly0, SPINE_Z - 4, lx1, ly1, SPINE_Z + 4, 0x272a2f, 'forged_metal');
  // Brass inner rim rivets accent
  grid.box(lx0 + 1, ly0 + 1, SPINE_Z - 4, lx1 - 1, ly1 - 1, SPINE_Z + 4, 0x8f6b31, 'brass');

  // Fiery furnace-orange emissive core inside cage (full backlit window glow)
  grid.box(lx0 + 2, ly0 + 2, SPINE_Z - 3, lx1 - 2, ly1 - 2, SPINE_Z + 3, (x, y) => {
    const core = Math.abs(x - SIGN_MID_X) <= 8 && y >= ly0 + 5 && y <= ly1 - 5;
    return core ? 0xffae42 : 0xff6d1f;
  }, 'emissive_rune');

  // Stamp crisp forged anvil silhouette on both +Z and -Z faces
  forgeAnvilCrest(grid, SIGN_MID_X, SIGN_MID_Y, SPINE_Z + 3);
  forgeAnvilCrest(grid, SIGN_MID_X, SIGN_MID_Y, SPINE_Z - 3);

  // Protective smoked amber-tinted glass panes over both faces
  for (let y = ly0 + 2; y <= ly1 - 2; y += 1) {
    for (let x = lx0 + 2; x <= lx1 - 2; x += 1) {
      grid.set(x, y, SPINE_Z + 4, 0xf0c18b, 'glass');
      grid.set(x, y, SPINE_Z - 4, 0xf0c18b, 'glass');
    }
  }

  // Heavy angled forged bottom plate with coal-grate underside drop
  grid.box(lx0 - 1, ly0 - 1, SPINE_Z - 5, lx1 + 1, ly0 - 1, SPINE_Z + 5, 0x272a2f, 'forged_metal');
  grid.box(lx0 + 3, ly0 - 2, SPINE_Z - 3, lx1 - 3, ly0 - 2, SPINE_Z + 3, 0x383c42, 'iron');
  grid.box(SIGN_MID_X - 2, ly0 - 4, SPINE_Z - 1, SIGN_MID_X + 2, ly0 - 3, SPINE_Z + 1, 0x2c2f34, 'forged_metal');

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
