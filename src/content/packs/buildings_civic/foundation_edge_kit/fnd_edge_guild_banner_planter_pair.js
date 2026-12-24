import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_guild_banner_planter_pair';
export const id = entryId;
export const nameZh = '公会门前双侧石花箱旗座';
export const subGroup = 'storefront_spillout';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  waveId: 'BLD-FOUNDATION-EDGE-36',
  sliceId: 'F08',
  subGroup,
  worldRole: 'street_prop',
  voxelSizeMeters,
  footprintM: Object.freeze([2.2, 2.2, 0.8]),
  zones: Object.freeze(['civic', 'plaza', 'commercial']),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 44;
const H = 44;
const D = 16;

const STONE_LIGHT = 0xa89f8e;
const STONE_MID = 0x877e6f;
const STONE_DARK = 0x625c52;
const STONE_DAMP = 0x494640;
const MORTAR = 0x383530;

const SOIL_DARK = 0x3b2c20;
const SOIL_MID = 0x4f3b2a;

const LEAF_DARK = 0x2a4526;
const LEAF_MID = 0x3c6134;
const LEAF_LIGHT = 0x527d43;
const LEAF_TIP = 0x6b9452;
const BLOOM_GOLD = 0xd1a447;
const BLOOM_IVORY = 0xe3dac2;

const TIMBER_DARK = 0x422d1c;
const TIMBER_MID = 0x5e4229;
const TIMBER_LIGHT = 0x7a5738;

const IRON_DARK = 0x22262c;
const IRON_EDGE = 0x49535e;
const BRASS_DARK = 0x8c6c2d;
const BRASS_MID = 0xb89040;
const BRASS_LIGHT = 0xd9b968;

const BANNER_CRIMSON = 0x7c2327;
const BANNER_CRIMSON_DARK = 0x59181b;
const BANNER_NAVY = 0x263854;
const BANNER_NAVY_DARK = 0x1b283d;

const ashlarPaint = paint('ashlar', STONE_MID, { blockW: 6, courseH: 3, variance: 0.06, mortar: true });

function drawSinglePlanterAndBanner(g, cx, isLeft) {
  const x0 = cx - 7;
  const x1 = cx + 7;
  const z0 = 0; // strictly flush back plane
  const z1 = 13;

  // 1. Stepped dark stone base plinth (y = 0..2)
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const isCorner = (x === x0 || x === x1) && z === z1;
      if (isCorner) continue;
      const isEdge = x === x0 || x === x1 || z === z1;
      g.set(x, 0, z, isEdge ? STONE_DAMP : MORTAR, 'stone');
      g.set(x, 1, z, isEdge ? STONE_DARK : ashlarPaint(x, 1, z), 'ashlar');
    }
  }
  g.box(x0 + 1, 2, z0, x1 - 1, 2, z1 - 1, STONE_DARK, 'ashlar');

  // 2. Carved ashlar body with corner pilasters & recessed relief panels (y = 3..9)
  for (let y = 3; y <= 9; y++) {
    for (let z = z0; z <= z1 - 1; z++) {
      for (let x = x0 + 1; x <= x1 - 1; x++) {
        const isPilaster = (x <= x0 + 2 || x >= x1 - 2) && (z === z0 || z === z1 - 1);
        const isFrontRecess = z === z1 - 1 && x >= cx - 3 && x <= cx + 3 && y >= 4 && y <= 8;
        const isSideRecess = (x === x0 + 1 || x === x1 - 1) && z >= 4 && z <= 9 && y >= 4 && y <= 8;
        if (isFrontRecess || isSideRecess) {
          // Skip outer voxel to carve recessed panel
          continue;
        }
        g.set(x, y, z, isPilaster ? STONE_LIGHT : ashlarPaint(x, y, z), 'ashlar');
      }
    }
  }
  // Solid inner core so recesses reveal carved stone + brass crest plaque
  g.box(x0 + 2, 3, z0, x1 - 2, 9, z1 - 2, STONE_DARK, 'ashlar');
  // Front inlaid brass guild plaque inside recessed panel
  g.box(cx - 2, 5, z1 - 2, cx + 2, 7, z1 - 2, BRASS_DARK, 'brass');
  g.set(cx, 6, z1 - 2, BRASS_LIGHT, 'brass');
  g.set(cx - 1, 6, z1 - 2, BRASS_MID, 'brass');
  g.set(cx + 1, 6, z1 - 2, BRASS_MID, 'brass');
  g.set(cx, 5, z1 - 2, BRASS_MID, 'brass');
  g.set(cx, 7, z1 - 2, BRASS_MID, 'brass');

  // 3. Overhanging molded coping rim (y = 10..11)
  g.box(x0, 10, z0, x1, 10, z1, STONE_MID, 'ashlar');
  g.box(x0, 11, z0, x1, 11, z1, (x, y, z) => (x === x0 || x === x1 || z === z1 ? STONE_LIGHT : STONE_MID), 'ashlar');

  // 4. Rich soil bed inside planter (y = 11..12)
  g.box(x0 + 2, 11, z0 + 1, x1 - 2, 11, z1 - 2, (x, y, z) => ((x + z) & 1 ? SOIL_DARK : SOIL_MID), 'soil');
  g.box(x0 + 2, 12, z0 + 2, x1 - 2, 12, z1 - 2, SOIL_DARK, 'soil');

  // 5. Clipped multi-tone boxwood hedge / layered topiary (y = 12..20)
  for (let y = 13; y <= 19; y++) {
    const shrink = y === 13 ? 0 : (y <= 17 ? 0 : (y === 18 ? 1 : 2));
    for (let z = 4 + shrink; z <= 11 - shrink; z++) {
      for (let x = cx - 5 + shrink; x <= cx + 5 - shrink; x++) {
        // Chamfer top corners organically
        const isCorner = (x === cx - 5 + shrink || x === cx + 5 - shrink) && (z === 4 + shrink || z === 11 - shrink);
        if (isCorner && (y === 13 || y >= 18)) continue;
        const h = ((x * 13 + y * 7 + z * 19) & 7);
        let col = LEAF_MID;
        if (y <= 14 || h === 0) col = LEAF_DARK;
        else if (y >= 18 || h >= 6) col = LEAF_LIGHT;
        if (y === 19 && h === 5) col = LEAF_TIP;
        g.set(x, y, z, col, 'foliage');
      }
    }
  }
  // Small floral accent buds on boxwood crown
  const blooms = [
    [cx - 3, 18, 9, BLOOM_GOLD],
    [cx + 2, 18, 10, BLOOM_IVORY],
    [cx - 1, 19, 8, BLOOM_GOLD],
    [cx + 3, 17, 7, BLOOM_IVORY],
    [cx - 4, 16, 11, BLOOM_GOLD],
  ];
  for (const [bx, by, bz, bcol] of blooms) {
    g.set(bx, by, bz, bcol, 'fabric');
  }

  // 6. Brass-socketed timber banner pole anchored solidly inside rear planter (z = 2..3)
  // Heavy iron & brass socket base bolted into stone coping at y = 11..15
  g.box(cx - 1, 11, 1, cx + 1, 12, 3, IRON_DARK, 'iron');
  g.box(cx - 1, 13, 1, cx + 1, 13, 3, BRASS_DARK, 'brass');
  g.box(cx, 14, 2, cx, 15, 2, BRASS_MID, 'brass');

  // Vertical stout timber pole (y = 14..39)
  for (let y = 14; y <= 39; y++) {
    const col = (y === 20 || y === 28 || y === 35) ? BRASS_MID : ((y & 1) ? TIMBER_MID : TIMBER_LIGHT);
    const mat = (y === 20 || y === 28 || y === 35) ? 'brass' : 'timber';
    g.set(cx, y, 2, col, mat);
    g.set(cx, y, 3, y === 20 || y === 28 || y === 35 ? BRASS_DARK : TIMBER_DARK, mat);
  }
  // Forged spear finial crown at top (y = 40..43)
  g.set(cx, 40, 2, BRASS_DARK, 'brass');
  g.box(cx - 1, 41, 2, cx + 1, 41, 2, BRASS_MID, 'brass');
  g.set(cx, 42, 2, BRASS_LIGHT, 'brass');
  g.set(cx, 43, 2, BRASS_LIGHT, 'brass');

  // 7. Horizontal cross-bar supporting heraldic banner (y = 36, z = 4, connected to pole at z = 3)
  g.box(cx - 4, 36, 3, cx + 4, 36, 4, IRON_EDGE, 'forged_metal');
  g.set(cx - 5, 36, 4, BRASS_LIGHT, 'brass');
  g.set(cx + 5, 36, 4, BRASS_LIGHT, 'brass');
  // Small iron bracket struts connecting pole down to cross-bar
  g.set(cx, 35, 4, IRON_DARK, 'iron');

  // 8. Solidly anchored heraldic pennant hanging from cross-bar (y = 35 down to y = 20)
  const mainCol = isLeft ? BANNER_CRIMSON : BANNER_NAVY;
  const darkCol = isLeft ? BANNER_CRIMSON_DARK : BANNER_NAVY_DARK;
  for (let y = 35; y >= 21; y--) {
    const t = 35 - y;
    // Gentle cloth wave in +Z, strictly 1 voxel step so zero disconnection!
    const zWave = t < 5 ? 4 : (t < 11 ? 5 : 4);
    for (let dx = -4; dx <= 4; dx++) {
      // Swallowtail notch at bottom
      if (y === 21 && Math.abs(dx) <= 1) continue;
      if (y === 22 && dx === 0) continue;

      const x = cx + dx;
      const isBorder = Math.abs(dx) === 4 || y === 35;
      // Central diamond/chevron guild crest
      const isCrest = (Math.abs(dx) + Math.abs(y - 29)) <= 2;
      let col = ((dx + y) & 1) ? mainCol : darkCol;
      let mat = 'fabric';
      if (isBorder) {
        col = BRASS_MID;
        mat = 'silk';
      } else if (isCrest) {
        col = (dx === 0 && y === 29) ? BRASS_LIGHT : BRASS_MID;
        mat = 'silk';
      }
      g.set(x, y, zWave, col, mat);
      // Connect wave transition row solidly
      if (t === 5 || t === 11) {
        g.set(x, y + 1, zWave, darkCol, 'fabric');
      }
    }
  }
  // Attached bottom brass swallowtail tips
  g.set(cx - 4, 20, 4, BRASS_LIGHT, 'brass');
  g.set(cx + 4, 20, 4, BRASS_LIGHT, 'brass');
}

export function build(buildId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // Connecting low worn stone guild threshold sill slab (y = 0..1, flush rear at z = 0)
  for (let z = 0; z <= 9; z++) {
    for (let x = 15; x <= 28; x++) {
      const joint = x === 19 || x === 24 || z === 5;
      g.set(x, 0, z, joint ? MORTAR : STONE_DAMP, 'stone');
      g.set(x, 1, z, z === 9 ? STONE_DARK : (joint ? MORTAR : ashlarPaint(x, 1, z)), 'ashlar');
    }
  }
  // Subtle inlaid brass threshold strip
  g.box(16, 1, 7, 27, 1, 7, BRASS_DARK, 'brass');

  // Left & Right carved ashlar planters + boxwood hedges + banner poles
  drawSinglePlanterAndBanner(g, 8, true);
  drawSinglePlanterAndBanner(g, 35, false);

  return finish(buildId, g, ctx, {
    entryId,
    spec,
    backAlignedZ: 0,
    flushBackFace: true,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
