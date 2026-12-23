/**
 * @file mc_lit_tavern_brass_wall_lantern.js
 * Ornate beveled-glass brass tavern wall lantern with shield backplate
 * flush at z=0, twin S-scroll neck, hexagonal brass cage, and warm amber core.
 * Zero ground stand; mounts strictly against vertical tavern or guild walls.
 */
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_tavern_brass_wall_lantern';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'wall_mount_flush_z0';
export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'tavern_brass_lantern_core',
    position: [0.0, 0.275, 0.35],
    colorHex: 0xffb347,
    radiusM: 6.5,
    energy: 1.9,
    flickerMode: 'warm_hearth',
  }),
]);
export const vfxAnchors = Object.freeze([]);

const MAT_LIST = Object.freeze(['brass', 'forged_metal', 'iron', 'glass', 'emissive_rune']);

const COL_BRASS_BRIGHT = 0xe0b557;
const COL_BRASS_MID = 0xc2933a;
const COL_BRASS_DARK = 0x8f6823;
const COL_IRON_RIM = 0x2d3138;
const COL_GLASS_BEVEL = 0xf5d68a;
const COL_AMBER_GLOW = 0xffa829;
const COL_AMBER_CORE = 0xffe99c;

function hexRing(g, cx, cz, y, radius, matKey, colorHex, fillInside = false) {
  const r2 = radius * radius;
  for (let dx = -radius; dx <= radius; dx += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      // Hexagonal approximation stretched slightly in Z for balanced profile
      const hexDist = Math.max(Math.abs(dx), Math.abs(dz) * 0.88 + Math.abs(dx) * 0.44);
      if (hexDist <= radius + 0.25) {
        const isEdge = hexDist >= radius - 0.85 || (dx * dx + dz * dz >= r2 - radius * 1.4);
        if (fillInside || isEdge) {
          g.set(cx + dx, y, cz + dz, colorHex, matKey);
        }
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const vs = voxelSizeMeters;
  // ~0.75m tall => 30 voxels high
  const g = new VoxelCraftGrid(22, 34, 24, {
    voxelSizeMeters: vs,
    materialKeys: [...MAT_LIST],
  });
  const cx = 11;

  // 1. Decorative shield backplate strictly flush at z = 0..1
  // Heater shield silhouette: broad rounded upper edge, tapering to a point
  for (let y = 8; y <= 26; y += 1) {
    let halfW = 4;
    if (y >= 25) halfW = 3;
    else if (y <= 14) halfW = Math.max(0, Math.floor((y - 7) * 0.62));
    const colBorder = shadeColorHex(COL_IRON_RIM, 0.92 + (y - 8) * 0.008);
    const colField = shadeColorHex(COL_BRASS_MID, 0.9 + (y - 8) * 0.01);
    g.box(cx - halfW, y, 0, cx + halfW, y, 0, colBorder, 'iron');
    if (halfW >= 1) {
      g.box(cx - (halfW - 1), y, 1, cx + (halfW - 1), y, 1, colField, 'brass');
    } else {
      g.set(cx, y, 1, colField, 'brass');
    }
  }
  // Raised brass embossed chevron & crest boss
  g.box(cx - 2, 23, 2, cx + 2, 23, 2, COL_BRASS_BRIGHT, 'brass');
  g.box(cx - 1, 14, 2, cx + 1, 20, 2, COL_BRASS_DARK, 'brass');
  g.set(cx, 17, 2, COL_BRASS_BRIGHT, 'brass');
  // Four corner iron mounting studs
  g.set(cx - 3, 24, 2, COL_IRON_RIM, 'iron');
  g.set(cx + 3, 24, 2, COL_IRON_RIM, 'iron');
  g.set(cx - 2, 14, 2, COL_IRON_RIM, 'iron');
  g.set(cx + 2, 14, 2, COL_IRON_RIM, 'iron');

  // 2. Twin forged brass S-scroll neck extending into +Z
  // Upper mounting boss & horizontal strut
  g.box(cx - 1, 19, 2, cx + 1, 21, 3, COL_BRASS_DARK, 'brass');
  g.box(cx - 1, 20, 4, cx + 1, 20, 12, COL_BRASS_MID, 'brass');
  // Decorative top scroll fin
  g.set(cx, 21, 5, COL_BRASS_BRIGHT, 'brass');
  g.set(cx, 22, 6, COL_BRASS_BRIGHT, 'brass');
  g.set(cx, 22, 7, COL_BRASS_BRIGHT, 'brass');
  g.set(cx, 21, 8, COL_BRASS_MID, 'brass');
  // Lower curved support volute linking shield bottom to lantern arm
  const neckCoords = [
    [13, 2],
    [14, 4],
    [16, 6],
    [18, 8],
    [19, 10],
    [20, 12],
  ];
  for (const [ny, nz] of neckCoords) {
    g.box(cx, ny, nz, cx, ny + 1, nz, COL_BRASS_DARK, 'forged_metal');
  }

  // Center of hexagonal lantern body
  const lz = 13;

  // 3. Turned brass spire finial & domed cupola crown (y = 21..28)
  g.box(cx - 1, 21, lz - 1, cx + 1, 22, lz + 1, COL_IRON_RIM, 'iron');
  hexRing(g, cx, lz, 23, 2, 'brass', COL_BRASS_MID, true);
  hexRing(g, cx, lz, 24, 1, 'brass', COL_BRASS_BRIGHT, true);
  g.set(cx, 25, lz, COL_BRASS_DARK, 'brass');
  g.set(cx, 26, lz, COL_BRASS_BRIGHT, 'brass');
  g.set(cx, 27, lz, COL_BRASS_BRIGHT, 'brass');
  g.set(cx, 28, lz, COL_BRASS_MID, 'brass');
  g.set(cx, 29, lz, COL_BRASS_BRIGHT, 'brass');
  g.set(cx, 30, lz, COL_BRASS_MID, 'brass');
  g.set(cx, 31, lz, COL_BRASS_BRIGHT, 'brass');

  // Stepped cupola roof tiers with louver accent
  hexRing(g, cx, lz, 20, 3, 'brass', COL_BRASS_DARK, true);
  hexRing(g, cx, lz, 19, 4, 'brass', COL_BRASS_MID, true);
  hexRing(g, cx, lz, 18, 5, 'brass', COL_BRASS_BRIGHT, true);
  // Crisp outer iron trim edge around cupola rim
  hexRing(g, cx, lz, 18, 5, 'iron', COL_IRON_RIM, false);

  // 4. Hexagonal brass lantern cage with beveled warm glass (y = 8..17)
  // Top and bottom solid brass cage rings
  hexRing(g, cx, lz, 17, 4, 'brass', COL_BRASS_BRIGHT, false);
  hexRing(g, cx, lz, 8, 4, 'brass', COL_BRASS_DARK, false);
  // Warm glass beveled inner shell
  for (let y = 9; y <= 16; y += 1) {
    hexRing(g, cx, lz, y, 3, 'glass', COL_GLASS_BEVEL, true);
  }
  // 6 vertical brass corner cage ribs standing proud on radius 4
  const ribOffsets = [
    [-4, 0],
    [4, 0],
    [-2, -4],
    [2, -4],
    [-2, 4],
    [2, 4],
  ];
  for (let y = 8; y <= 17; y += 1) {
    const colRib = shadeColorHex(COL_BRASS_BRIGHT, 0.88 + (y - 8) * 0.02);
    for (const [rx, rz] of ribOffsets) {
      g.set(cx + rx, y, lz + rz, colRib, 'brass');
    }
  }
  // Fill subtle mid horizontal brass band around cage
  hexRing(g, cx, lz, 12, 4, 'brass', COL_BRASS_MID, false);

  // Glowing warm amber emissive_rune core inside the beveled glass
  for (let y = 10; y <= 15; y += 1) {
    const rad = y === 12 || y === 13 ? 2 : 1;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (dx * dx + dz * dz <= rad * rad + 0.5) {
          const isHot = dx === 0 && dz === 0 && (y === 12 || y === 13 || y === 14);
          g.set(cx + dx, y, lz + dz, isHot ? COL_AMBER_CORE : COL_AMBER_GLOW, 'emissive_rune');
        }
      }
    }
  }

  // 5. Scalloped lower brass basin & acorn drop finial (y = 3..7)
  hexRing(g, cx, lz, 7, 4, 'brass', COL_BRASS_MID, true);
  hexRing(g, cx, lz, 6, 3, 'brass', COL_BRASS_DARK, true);
  hexRing(g, cx, lz, 5, 2, 'iron', COL_IRON_RIM, true);
  g.box(cx - 1, 4, lz - 1, cx + 1, 4, lz + 1, COL_BRASS_BRIGHT, 'brass');
  g.set(cx, 3, lz, COL_BRASS_MID, 'brass');
  g.set(cx, 2, lz, COL_BRASS_DARK, 'brass');

  g.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(id, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'center',
    aoStrength: 0.92,
    heightGroundShade: 0.08,
  });

  // Shift Z so shield backplate sits strictly flush at z = 0 extending into +Z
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
