/**
 * @file mc_lit_gatehouse_stone_fire_bowl.js
 * Carved limestone (ashlar/stone) pedestal fire-bowl for city gates and citadel stairs.
 * Stepped octagonal plinth, relief-fluted column, bronze-rimmed stone bowl, and
 * DRY glowing ember cradle. ZERO static flame or smoke voxel blobs.
 */
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_gatehouse_stone_fire_bowl';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'gatehouse_fire_bowl_ember_bed',
    position: [0.0, 1.675, 0.0],
    colorHex: 0xff8428,
    radiusM: 11.0,
    energy: 3.0,
    flickerMode: 'brazier_fire',
  }),
]);
export const vfxAnchors = Object.freeze([
  Object.freeze({
    id: 'fire_bowl_plume',
    kind: 'fire_plume',
    position: Object.freeze([0, 1.74, 0]),
    radiusM: 0.48,
  }),
]);

const MAT_LIST = Object.freeze(['ashlar', 'stone', 'brass', 'forged_metal', 'iron', 'emissive_rune']);

const COL_LIMESTONE_LIGHT = 0xd6cbb8;
const COL_LIMESTONE_MID = 0xbdb09b;
const COL_LIMESTONE_SHADOW = 0x998c77;
const COL_BRONZE_RIM = 0xb5863a;
const COL_BRONZE_DARK = 0x7d5a24;
const COL_IRON_GRATE = 0x2d3036;
const COL_COAL_ASH = 0x423d39;
const COL_EMBER_RED = 0xd13c12;
const COL_EMBER_AMBER = 0xff8c24;
const COL_EMBER_WHITE = 0xffd76e;

function fillOctagon(g, cx, cz, y, radius, matKey, colorHex, innerRadius = 0) {
  const rInt = Math.ceil(radius + 1);
  for (let dx = -rInt; dx <= rInt; dx += 1) {
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      // Regular octagon distance metric
      const oct = Math.max(adx, adz, (adx + adz) * 0.7071);
      if (oct <= radius + 0.15 && oct >= innerRadius - 0.15) {
        const edgeBoost = oct >= radius - 0.9 ? 1.04 : 0.96;
        g.set(cx + dx, y, cz + dz, shadeColorHex(colorHex, edgeBoost), matKey);
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const vs = voxelSizeMeters;
  // ~1.80m tall => 72 voxels high (y = 0..71)
  const g = new VoxelCraftGrid(44, 76, 44, {
    voxelSizeMeters: vs,
    materialKeys: [...MAT_LIST],
  });
  const cx = 22;
  const cz = 22;

  // 1. Stepped octagonal limestone plinth (y = 0..17)
  // Bottom broad plinth slab
  for (let y = 0; y <= 4; y += 1) {
    fillOctagon(g, cx, cz, y, 18.2, 'ashlar', y === 0 ? COL_LIMESTONE_SHADOW : COL_LIMESTONE_MID);
  }
  // Beveled chamfer step
  fillOctagon(g, cx, cz, 5, 16.8, 'stone', COL_LIMESTONE_LIGHT);
  fillOctagon(g, cx, cz, 6, 15.6, 'stone', COL_LIMESTONE_SHADOW);
  // Second recessed plinth tier
  for (let y = 7; y <= 13; y += 1) {
    fillOctagon(g, cx, cz, y, 14.2, 'ashlar', y === 13 ? COL_LIMESTONE_LIGHT : COL_LIMESTONE_MID);
  }
  // Decorative recessed brass molding strip on plinth waist
  fillOctagon(g, cx, cz, 10, 14.5, 'brass', COL_BRONZE_DARK, 13.4);
  // Upper plinth torus collar tapering to fluted shaft
  fillOctagon(g, cx, cz, 14, 13.4, 'stone', COL_LIMESTONE_LIGHT);
  fillOctagon(g, cx, cz, 15, 12.2, 'ashlar', COL_LIMESTONE_SHADOW);
  fillOctagon(g, cx, cz, 16, 11.4, 'stone', COL_LIMESTONE_LIGHT);

  // 2. Relief-fluted carved limestone column shaft (y = 17..46)
  for (let y = 17; y <= 46; y += 1) {
    // Subtle classical entasis taper
    const t = (y - 17) / 29;
    const baseR = 9.8 - 0.7 * Math.sin(t * Math.PI * 0.65);
    const rMax = Math.ceil(baseR + 1.5);
    const isMidBand = y === 31 || y === 32;
    for (let dx = -rMax; dx <= rMax; dx += 1) {
      for (let dz = -rMax; dz <= rMax; dz += 1) {
        const d = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        // 8 crisp carved vertical relief flutes
        const flute = isMidBand ? 0.5 : Math.cos(theta * 8) * 0.82;
        if (d <= baseR + flute) {
          if (isMidBand) {
            g.set(cx + dx, y, cz + dz, d > baseR - 0.2 ? COL_BRONZE_RIM : COL_LIMESTONE_LIGHT, d > baseR - 0.2 ? 'brass' : 'ashlar');
          } else {
            const col = flute > 0.2 ? COL_LIMESTONE_LIGHT : COL_LIMESTONE_SHADOW;
            g.set(cx + dx, y, cz + dz, shadeColorHex(col, 0.94 + t * 0.08), 'ashlar');
          }
        }
      }
    }
  }

  // 3. Flared stepped stone capital (y = 47..52)
  fillOctagon(g, cx, cz, 47, 10.6, 'stone', COL_LIMESTONE_SHADOW);
  fillOctagon(g, cx, cz, 48, 12.2, 'ashlar', COL_LIMESTONE_MID);
  fillOctagon(g, cx, cz, 49, 13.8, 'stone', COL_LIMESTONE_LIGHT);
  fillOctagon(g, cx, cz, 50, 15.0, 'ashlar', COL_LIMESTONE_LIGHT);
  fillOctagon(g, cx, cz, 51, 15.4, 'brass', COL_BRONZE_DARK, 12.5);
  fillOctagon(g, cx, cz, 52, 14.0, 'stone', COL_LIMESTONE_SHADOW);

  // 4. Wide carved limestone & bronze-rimmed fire bowl (y = 53..70)
  const bowlSlices = [
    { y: 53, r: 9.5, inner: 0.0 },
    { y: 54, r: 12.0, inner: 0.0 },
    { y: 55, r: 13.8, inner: 7.0 },
    { y: 56, r: 15.1, inner: 9.5 },
    { y: 57, r: 16.2, inner: 11.2 },
    { y: 58, r: 17.0, inner: 12.4 },
    { y: 59, r: 17.7, inner: 13.4 },
    { y: 60, r: 18.2, inner: 14.1 },
    { y: 61, r: 18.6, inner: 14.7 },
    { y: 62, r: 18.9, inner: 15.1 },
    { y: 63, r: 19.2, inner: 15.5 },
    { y: 64, r: 19.4, inner: 15.8 },
    { y: 65, r: 19.6, inner: 16.0 },
    { y: 66, r: 19.8, inner: 16.2 },
    { y: 67, r: 20.1, inner: 16.4 },
  ];

  for (const s of bowlSlices) {
    const rMax = Math.ceil(s.r + 1.5);
    for (let dx = -rMax; dx <= rMax; dx += 1) {
      for (let dz = -rMax; dz <= rMax; dz += 1) {
        const d = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        // 16 carved gadrooning flutes along outer stone belly
        const lobe = s.y >= 55 && s.y <= 65 ? Math.cos(theta * 16) * 0.52 : 0;
        const outer = s.r + lobe;
        if (d <= outer && d >= s.inner) {
          const col = lobe > 0.15 ? COL_LIMESTONE_LIGHT : COL_LIMESTONE_MID;
          g.set(cx + dx, s.y, cz + dz, shadeColorHex(col, 0.90 + (s.y - 53) * 0.008), 'stone');
        }
      }
    }
  }

  // Segmented bronze/brass rim collar capping the stone bowl (y = 68..69)
  for (let y = 68; y <= 69; y += 1) {
    for (let dx = -21; dx <= 21; dx += 1) {
      for (let dz = -21; dz <= 21; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= 20.4 && d >= 16.0) {
          g.set(cx + dx, y, cz + dz, y === 69 ? COL_BRONZE_RIM : COL_BRONZE_DARK, 'brass');
        }
      }
    }
  }

  // 4 cardinal bronze-and-iron boss lion-head brackets gripping the bowl rim
  const cardinals = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [ux, uz] of cardinals) {
    const bx = cx + ux * 20;
    const bz = cz + uz * 20;
    g.box(bx - 2, 65, bz - 2, bx + 2, 69, bz + 2, COL_BRONZE_DARK, 'brass');
    g.box(bx - 1, 66, bz - 1, bx + 1, 68, bz + 1, COL_BRONZE_RIM, 'brass');
    g.set(cx + ux * 21, 67, cz + uz * 21, COL_IRON_GRATE, 'forged_metal');
  }

  // 5. DRY glowing ember cradle & iron ash grate inside bowl (y = 62..68)
  // ZERO static flame or smoke voxel blobs!
  for (let dx = -16; dx <= 16; dx += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 15.8) {
        // Gentle crowned bed inside the bowl lip
        const m = Math.max(0, 1 - (d / 16.0) * (d / 16.0));
        const topY = Math.round(63 + m * 4.2);
        for (let y = 60; y <= topY; y += 1) {
          const pat = ((dx * 53 + dz * 71 + y * 29) & 15) / 15;
          if (y === topY) {
            if (d < 6.5 && pat > 0.22) {
              g.set(cx + dx, y, cz + dz, pat > 0.62 ? COL_EMBER_WHITE : COL_EMBER_AMBER, 'emissive_rune');
            } else if (d < 12.2 && pat > 0.38) {
              g.set(cx + dx, y, cz + dz, pat > 0.68 ? COL_EMBER_AMBER : COL_EMBER_RED, 'emissive_rune');
            } else if (pat > 0.50) {
              g.set(cx + dx, y, cz + dz, COL_IRON_GRATE, 'iron');
            } else {
              g.set(cx + dx, y, cz + dz, COL_COAL_ASH, 'stone');
            }
          } else {
            g.set(cx + dx, y, cz + dz, d < 12 ? COL_EMBER_RED : COL_COAL_ASH, d < 12 ? 'emissive_rune' : 'stone');
          }
        }
      }
    }
  }

  // Flat forged-iron fuel cradle bars nestled across the top of the dry embers
  for (let k = -13; k <= 13; k += 1) {
    g.set(cx + k, 67, cz, COL_IRON_GRATE, 'forged_metal');
    g.set(cx, 67, cz + k, COL_IRON_GRATE, 'forged_metal');
  }

  g.pruneFloatingVoxels();

  return buildCraftAssetHandle(id, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.96,
    heightGroundShade: 0.10,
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
