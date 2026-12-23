/**
 * @file mc_lit_eave_bracket_wall_sconce.js
 * Forged-iron hooded wall sconce with riveted vertical backplate flush at z=0,
 * curved scroll bracket arm, pitched iron weather hood, and warm glazed lantern.
 * Zero ground stand; mounts strictly against vertical masonry or timber walls.
 */
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_eave_bracket_wall_sconce';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'wall_mount_flush_z0';
export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'sconce_lantern_core',
    position: [0.0, 0.25, 0.325],
    colorHex: 0xffb85c,
    radiusM: 5.5,
    energy: 1.6,
    flickerMode: 'gentle_oil',
  }),
]);
export const vfxAnchors = Object.freeze([]);

const MAT_LIST = Object.freeze(['iron', 'forged_metal', 'brass', 'glass', 'emissive_rune']);

const COL_IRON_DARK = 0x26292e;
const COL_IRON_MID = 0x353a42;
const COL_IRON_LIGHT = 0x4b515c;
const COL_BRASS_TRIM = 0xc59a45;
const COL_GLASS_WARM = 0xf2c86b;
const COL_EMBER_CORE = 0xffb83d;
const COL_EMBER_HOT = 0xffe48f;

function plotScrollArc(g, xCenter, points, halfWidth, matKey, baseHex) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const segs = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1) * 3;
    for (let s = 0; s <= segs; s += 1) {
      const t = s / segs;
      const py = Math.round(a[0] + (b[0] - a[0]) * t);
      const pz = Math.round(a[1] + (b[1] - a[1]) * t);
      const tone = shadeColorHex(baseHex, 0.92 + 0.16 * t);
      g.box(xCenter - halfWidth, py, pz, xCenter + halfWidth, py, pz, tone, matKey);
    }
  }
}

export function buildVisual(ctx = {}) {
  const vs = voxelSizeMeters;
  // ~0.85m tall => 34 voxels high (y = 1..34)
  const g = new VoxelCraftGrid(20, 38, 24, {
    voxelSizeMeters: vs,
    materialKeys: [...MAT_LIST],
  });
  const cx = 10;

  // 1. Vertical riveted backplate strictly flush at z = 0..1
  g.box(cx - 2, 4, 0, cx + 2, 31, 0, COL_IRON_DARK, 'iron');
  g.box(cx - 2, 5, 1, cx + 2, 30, 1, COL_IRON_MID, 'forged_metal');
  // Pointed top and bottom forged spade tips on backplate (total height 34 voxels = 0.85m)
  g.box(cx - 1, 32, 0, cx + 1, 33, 1, COL_IRON_DARK, 'iron');
  g.set(cx, 34, 0, COL_IRON_LIGHT, 'forged_metal');
  g.set(cx, 34, 1, COL_IRON_MID, 'forged_metal');
  g.box(cx - 1, 2, 0, cx + 1, 3, 1, COL_IRON_DARK, 'iron');
  g.set(cx, 1, 0, COL_IRON_LIGHT, 'forged_metal');
  g.set(cx, 1, 1, COL_IRON_MID, 'forged_metal');

  // Beveled center spine strap on backplate (z = 2) solidly attached to z = 1
  g.box(cx, 5, 2, cx, 30, 2, COL_IRON_LIGHT, 'forged_metal');

  // Brass corner & side mounting rivets
  const rivetYs = [6, 13, 22, 29];
  for (const ry of rivetYs) {
    g.set(cx - 2, ry, 2, COL_BRASS_TRIM, 'brass');
    g.set(cx + 2, ry, 2, COL_BRASS_TRIM, 'brass');
  }
  g.set(cx, 32, 2, COL_BRASS_TRIM, 'brass');
  g.set(cx, 3, 2, COL_BRASS_TRIM, 'brass');

  // 2. Curved forged scroll bracket arm extending solidly from z=1 into +Z (to lz=15)
  const lz = 15;
  // Upper mounting boss tying backplate spine solidly to bracket arm
  g.box(cx - 1, 25, 1, cx + 1, 28, 3, COL_IRON_DARK, 'iron');
  // Upper horizontal main forged arm (solid 2-voxel vertical thickness near wall)
  g.box(cx, 26, 2, cx, 27, 8, COL_IRON_MID, 'forged_metal');
  g.box(cx, 26, 8, cx, 26, lz, COL_IRON_LIGHT, 'forged_metal');
  g.box(cx, 27, 13, cx, 27, lz, COL_IRON_DARK, 'iron');

  // Lower curved diagonal knee brace (explicitly anchored into z=1..2 and up to z=12, y=26)
  g.box(cx - 1, 10, 1, cx + 1, 12, 3, COL_IRON_DARK, 'iron');
  const kneeBrace = [
    [11, 2],
    [13, 5],
    [17, 8],
    [21, 10],
    [26, 12],
  ];
  plotScrollArc(g, cx, kneeBrace, 0, 'iron', COL_IRON_MID);

  // Inner S-scroll decorative curl inside bracket triangle
  const scrollCurl = [
    [20, 3],
    [19, 5],
    [21, 7],
    [24, 6],
    [26, 4],
  ];
  plotScrollArc(g, cx, scrollCurl, 0, 'forged_metal', COL_IRON_LIGHT);

  // Hanging yoke & brass pivot ring solidly bridging arm tip (y=26, z=15) to hood (y=22)
  g.box(cx, 24, lz, cx, 26, lz, COL_IRON_DARK, 'iron');
  g.set(cx, 24, lz, COL_BRASS_TRIM, 'brass');
  g.box(cx - 1, 23, lz - 1, cx + 1, 23, lz + 1, COL_IRON_MID, 'forged_metal');
  g.box(cx - 1, 22, lz - 1, cx + 1, 22, lz + 1, COL_IRON_DARK, 'iron');

  // 3. Stepped pitched pyramidal forged-iron weather hood (y = 18..21)
  g.box(cx - 2, 21, lz - 2, cx + 2, 21, lz + 2, COL_IRON_LIGHT, 'forged_metal');
  g.box(cx - 3, 20, lz - 3, cx + 3, 20, lz + 3, COL_IRON_MID, 'forged_metal');
  g.box(cx - 4, 19, lz - 4, cx + 4, 19, lz + 4, COL_IRON_DARK, 'iron');
  // Flared overhanging drip eaves + brass lip corner studs
  g.box(cx - 5, 18, lz - 5, cx + 5, 18, lz + 5, COL_IRON_DARK, 'iron');
  g.set(cx - 5, 18, lz - 5, COL_BRASS_TRIM, 'brass');
  g.set(cx + 5, 18, lz - 5, COL_BRASS_TRIM, 'brass');
  g.set(cx - 5, 18, lz + 5, COL_BRASS_TRIM, 'brass');
  g.set(cx + 5, 18, lz + 5, COL_BRASS_TRIM, 'brass');
  // Hollow slightly under outer eave lip
  g.clearBox(cx - 3, 18, lz - 3, cx + 3, 18, lz + 3);
  g.box(cx - 2, 18, lz - 2, cx + 2, 18, lz + 2, COL_IRON_MID, 'forged_metal');

  // 4. Square iron lantern cage with warm glazed panes (y = 10..17)
  g.box(cx - 3, 17, lz - 3, cx + 3, 17, lz + 3, COL_BRASS_TRIM, 'brass');
  for (let y = 10; y <= 17; y += 1) {
    const shade = shadeColorHex(COL_IRON_DARK, 0.9 + (y - 10) * 0.025);
    g.set(cx - 3, y, lz - 3, shade, 'iron');
    g.set(cx + 3, y, lz - 3, shade, 'iron');
    g.set(cx - 3, y, lz + 3, shade, 'iron');
    g.set(cx + 3, y, lz + 3, shade, 'iron');
  }
  // Mid horizontal muntin bars on all 4 sides
  g.box(cx - 2, 13, lz - 3, cx + 2, 13, lz - 3, COL_IRON_MID, 'forged_metal');
  g.box(cx - 2, 13, lz + 3, cx + 2, 13, lz + 3, COL_IRON_MID, 'forged_metal');
  g.box(cx - 3, 13, lz - 2, cx - 3, 13, lz + 2, COL_IRON_MID, 'forged_metal');
  g.box(cx + 3, 13, lz - 2, cx + 3, 13, lz + 2, COL_IRON_MID, 'forged_metal');

  // Recessed warm amber glazing panes + glowing emissive_rune core
  g.box(cx - 2, 11, lz - 2, cx + 2, 16, lz + 2, COL_GLASS_WARM, 'glass');
  g.clearBox(cx - 1, 12, lz - 1, cx + 1, 15, lz + 1);
  g.box(cx - 1, 12, lz - 1, cx + 1, 14, lz + 1, COL_EMBER_CORE, 'emissive_rune');
  g.set(cx, 15, lz, COL_EMBER_HOT, 'emissive_rune');
  g.set(cx, 16, lz, COL_EMBER_CORE, 'emissive_rune');

  // 5. Lower stepped iron drip basin & turned finial (y = 6..10)
  g.box(cx - 3, 10, lz - 3, cx + 3, 10, lz + 3, COL_IRON_DARK, 'iron');
  g.box(cx - 2, 9, lz - 2, cx + 2, 9, lz + 2, COL_IRON_MID, 'forged_metal');
  g.box(cx - 1, 8, lz - 1, cx + 1, 8, lz + 1, COL_BRASS_TRIM, 'brass');
  g.set(cx, 7, lz, COL_IRON_DARK, 'iron');
  g.set(cx, 6, lz, COL_IRON_LIGHT, 'forged_metal');

  g.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(id, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'center',
    aoStrength: 0.95,
    heightGroundShade: 0.08,
  });

  // Shift Z so backplate sits strictly flush at z = 0 extending into +Z
  const zShift = -handle.bounds.min.z;
  if (Math.abs(zShift) > 1e-6) {
    for (const buf of handle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 2; i < pos.length; i += 3) {
        pos[i] += zShift;
      }
    }
    handle.bounds.min.z = 0;
    handle.bounds.max.z = +(handle.bounds.max.z + zShift).toFixed(4);
    handle.object3D.bounds = handle.bounds;
  }

  return handle;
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
