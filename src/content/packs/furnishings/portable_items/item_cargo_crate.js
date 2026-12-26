/**
 * @file item_cargo_crate.js
 * Portable Hard-Goods Prop (PI5-W1): 铁角条板货箱 (pi_item_cargo_crate)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Reworked at finer pitch (0.008m) with all-side framed planks, diagonal bracing,
 * forged iron corner brackets with brass rivets, and a stamped crown stencil seal.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_cargo_crate';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['cargo_crate', 'crate', 'supply_box', 'supply_crate', 'supplies', 'cargo']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.336, 0.312, 0.36]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.336, 0.312, 0.36]) }),
    ]),
  }),
});

function drawThickLine2D(x0, y0, x1, y1, halfW, plotFn) {
  const minX = Math.floor(Math.min(x0, x1) - halfW - 1);
  const maxX = Math.ceil(Math.max(x0, x1) + halfW + 1);
  const minY = Math.floor(Math.min(y0, y1) - halfW - 1);
  const maxY = Math.ceil(Math.max(y0, y1) + halfW + 1);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const lenSq = dx * dx + dy * dy || 1;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      let t = ((x - x0) * dx + (y - y0) * dy) / lenSq;
      if (t < 0 || t > 1) continue;
      const px = x0 + t * dx;
      const py = y0 + t * dy;
      if (Math.hypot(x - px, y - py) <= halfW) {
        plotFn(x, y);
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const W = 42; // 42 * 0.008 = 0.336m
  const H = 39; // 39 * 0.008 = 0.312m
  const D = 45; // 45 * 0.008 = 0.360m

  const grid = _w7CraftPaint(new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['timber', 'endgrain', 'iron', 'brass'],
  }));

  // 1. Solid recessed wooden inner core (2 voxels inset so slat seams catch crisp AO)
  grid.box(2, 2, 2, W - 3, H - 3, D - 3, 0x6c482a, 'timber');

  // 2. Outer slatted horizontal planks on all 4 vertical sides (with crisp recessed seams)
  const slatSeams = new Set([9, 10, 19, 28, 29]);
  const slatColors = [0x9e6f43, 0x8d6139, 0x97693f, 0x845934];
  for (let y = 3; y <= H - 4; y++) {
    if (slatSeams.has(y)) continue;
    const band = Math.min(3, Math.floor((y - 3) / 8));
    const col = slatColors[band];
    // Left / Right faces (recessed 1 voxel inside frame outer face)
    grid.box(1, y, 3, 1, y, D - 4, col, 'timber');
    grid.box(W - 2, y, 3, W - 2, y, D - 4, col, 'timber');
    // Front / Back faces
    grid.box(3, y, 1, W - 4, y, 1, col, 'timber');
    grid.box(3, y, D - 2, W - 4, y, D - 2, col, 'timber');
  }

  // 3. Top and bottom lid slats (running along X axis, slight groove spacing)
  const lidSeams = new Set([10, 11, 22, 33, 34]);
  for (let z = 3; z <= D - 4; z++) {
    if (lidSeams.has(z)) continue;
    const topCol = ((z > 11 && z < 22) || (z > 22 && z < 33)) ? 0xa57548 : 0x94673d;
    grid.box(3, H - 2, z, W - 4, H - 2, z, topCol, 'endgrain');
    grid.box(3, 1, z, W - 4, 1, z, 0x674528, 'endgrain');
  }
  // Subtle recessed bottom skids so crate sits flush at y = 0 with crisp floor contact
  grid.box(0, 0, 0, W - 1, 1, 4, 0x5c3d22, 'timber');
  grid.box(0, 0, D - 5, W - 1, 1, D - 1, 0x5c3d22, 'timber');
  grid.box(0, 0, 0, 4, 1, D - 1, 0x5c3d22, 'timber');
  grid.box(W - 5, 0, 0, W - 1, 1, D - 1, 0x5c3d22, 'timber');
  // Fill central bottom deck flush at y = 0
  grid.box(4, 0, 4, W - 5, 0, D - 5, 0x5a3b21, 'endgrain');

  // 4. Heavy outer perimeter frame battens (4 voxels wide, 1 voxel proud of slats)
  const frameCol = 0x6a4629;
  const frameTrim = 0x744d2e;
  // Horizontal top & bottom perimeter rails
  for (const [y0, y1] of [[0, 3], [H - 4, H - 1]]) {
    grid.box(0, y0, 0, W - 1, y1, 3, frameCol, 'timber');
    grid.box(0, y0, D - 4, W - 1, y1, D - 1, frameCol, 'timber');
    grid.box(0, y0, 0, 3, y1, D - 1, frameCol, 'timber');
    grid.box(W - 4, y0, 0, W - 1, y1, D - 1, frameCol, 'timber');
  }
  // Vertical corner posts
  for (const [x0, z0] of [[0, 0], [W - 4, 0], [0, D - 4], [W - 4, D - 4]]) {
    grid.box(x0, 0, z0, x0 + 3, H - 1, z0 + 3, frameCol, 'timber');
  }
  // Top & bottom frame edge chamfer highlights
  grid.box(4, H - 1, 1, W - 5, H - 1, 2, frameTrim, 'timber');
  grid.box(4, H - 1, D - 3, W - 5, H - 1, D - 2, frameTrim, 'timber');
  grid.box(1, H - 1, 4, 2, H - 1, D - 5, frameTrim, 'timber');
  grid.box(W - 3, H - 1, 4, W - 2, H - 1, D - 5, frameTrim, 'timber');

  // 5. Diagonal cross-braces on all 4 side faces (proud 1 voxel over slats, clean 2.1 voxel thickness)
  const braceCol = 0x7a5230;
  // Front (+Z) and Back (-Z)
  drawThickLine2D(4, 4, W - 5, H - 5, 1.9, (x, y) => {
    if (x >= 3 && x <= W - 4 && y >= 3 && y <= H - 4) {
      grid.set(x, y, 0, braceCol, 'timber');
      grid.set(x, y, 1, frameCol, 'timber');
      grid.set(W - 1 - x, y, D - 1, braceCol, 'timber');
      grid.set(W - 1 - x, y, D - 2, frameCol, 'timber');
    }
  });
  // Left (-X) and Right (+X)
  drawThickLine2D(4, 4, D - 5, H - 5, 1.9, (z, y) => {
    if (z >= 3 && z <= D - 4 && y >= 3 && y <= H - 4) {
      grid.set(0, y, z, braceCol, 'timber');
      grid.set(1, y, z, frameCol, 'timber');
      grid.set(W - 1, y, D - 1 - z, braceCol, 'timber');
      grid.set(W - 2, y, D - 1 - z, frameCol, 'timber');
    }
  });

  // 6. Recessed shipping stencil / crown brand mark on Front (+Z) and Top lid
  // Dark iron-branded diamond emblem with brass center pin on front lower-right slat
  const stampZ = D - 1;
  const fcx = 21;
  const fcy = 19;
  // Small framed timber brand plaque centered on the front (+Z) and back (-Z) faces
  grid.box(fcx - 5, fcy - 4, 0, fcx + 5, fcy + 4, 1, 0x5c3c22, 'timber');
  grid.box(fcx - 5, fcy - 4, stampZ - 1, fcx + 5, fcy + 4, stampZ, 0x5c3c22, 'timber');
  // Iron diamond stencil border + crown prongs embossed on front/back plaques
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const manhattan = Math.abs(dx) + Math.abs(dy);
      if (manhattan === 3 || (Math.abs(dx) <= 2 && dy === -2)) {
        grid.set(fcx + dx, fcy + dy, 0, 0x2a2e35, 'iron');
        grid.set(fcx + dx, fcy + dy, stampZ, 0x2a2e35, 'iron');
      }
    }
  }
  // Brass center emblem rivet on front & back plaques
  grid.set(fcx, fcy, 0, 0xd8a83e, 'brass');
  grid.set(fcx, fcy, stampZ, 0xd8a83e, 'brass');

  // Top lid branded stencil mark (dark charcoal diamond + crossbars)
  const tcx = Math.floor(W / 2);
  const tcz = Math.floor(D / 2);
  for (let dz = -5; dz <= 5; dz++) {
    for (let dx = -5; dx <= 5; dx++) {
      const m = Math.abs(dx) + Math.abs(dz);
      if (m === 5 || m === 4) {
        grid.set(tcx + dx, H - 2, tcz + dz, 0x3a2b20, 'endgrain');
      }
    }
  }
  grid.box(tcx - 1, H - 2, tcz - 1, tcx + 1, H - 2, tcz + 1, 0x2a2e35, 'iron');

  // 7. Forged iron L-corner brackets + brass rivets at all 8 corners
  const ironDark = 0x2f353d;
  const ironMid = 0x3b424c;
  const brassCol = 0xd8a93c;
  for (const [cx, dx] of [[0, 1], [W - 1, -1]]) {
    for (const [cy, dy] of [[0, 1], [H - 1, -1]]) {
      for (const [cz, dz] of [[0, 1], [D - 1, -1]]) {
        const bCol = cy === 0 ? ironDark : ironMid;
        // X-arm plate
        grid.box(
          Math.min(cx, cx + dx * 5), Math.min(cy, cy + dy * 4), Math.min(cz, cz + dz * 1),
          Math.max(cx, cx + dx * 5), Math.max(cy, cy + dy * 4), Math.max(cz, cz + dz * 1),
          bCol, 'iron'
        );
        // Z-arm plate
        grid.box(
          Math.min(cx, cx + dx * 1), Math.min(cy, cy + dy * 4), Math.min(cz, cz + dz * 5),
          Math.max(cx, cx + dx * 1), Math.max(cy, cy + dy * 4), Math.max(cz, cz + dz * 5),
          bCol, 'iron'
        );
        // Top/Bottom cap wrap
        grid.box(
          Math.min(cx, cx + dx * 5), cy, Math.min(cz, cz + dz * 5),
          Math.max(cx, cx + dx * 5), cy, Math.max(cz, cz + dz * 5),
          ironDark, 'iron'
        );
        // Flush brass corner rivets (2 per vertical arm, 1 on top cap)
        grid.set(cx + dx * 2, cy + dy * 2, cz, brassCol, 'brass');
        grid.set(cx + dx * 4, cy + dy * 2, cz, brassCol, 'brass');
        grid.set(cx, cy + dy * 2, cz + dz * 2, brassCol, 'brass');
        grid.set(cx, cy + dy * 2, cz + dz * 4, brassCol, 'brass');
        grid.set(cx + dx * 2, cy, cz + dz * 2, brassCol, 'brass');
      }
    }
  }

  // 8. Forged iron mid-rail reinforcing straps with brass studs
  for (const x of [Math.floor(W / 2)]) {
    for (const [cy, dy] of [[0, 1], [H - 1, -1]]) {
      grid.box(x - 1, Math.min(cy, cy + dy * 2), 0, x + 1, Math.max(cy, cy + dy * 2), 1, ironDark, 'iron');
      grid.box(x - 1, Math.min(cy, cy + dy * 2), D - 2, x + 1, Math.max(cy, cy + dy * 2), D - 1, ironDark, 'iron');
      grid.set(x, cy + dy * 1, 0, brassCol, 'brass');
      grid.set(x, cy + dy * 1, D - 1, brassCol, 'brass');
    }
  }
  for (const z of [Math.floor(D / 2)]) {
    for (const [cy, dy] of [[0, 1], [H - 1, -1]]) {
      grid.box(0, Math.min(cy, cy + dy * 2), z - 1, 1, Math.max(cy, cy + dy * 2), z + 1, ironDark, 'iron');
      grid.box(W - 2, Math.min(cy, cy + dy * 2), z - 1, W - 1, Math.max(cy, cy + dy * 2), z + 1, ironDark, 'iron');
      grid.set(0, cy + dy * 1, z, brassCol, 'brass');
      grid.set(W - 1, cy + dy * 1, z, brassCol, 'brass');
    }
  }

  safeCtx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: safeCtx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.92,
    heightGroundShade: 0.12,
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  name: '铁角条板货箱',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
