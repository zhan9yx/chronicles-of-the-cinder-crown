/**
 * @file src/content/packs/buildings_civic/urban_section_kit/u_sec_harbor_mooring_bollard_heavy.js
 * Wave BLD-URBAN-SECTION-32 / Slice U05: Harbor Mooring Bollard Heavy
 *
 * Footprint: 1.0m (W) x 0.95m (H) x 1.0m (D), Voxel size: 0.05m.
 * Heavy bolted basalt/granite quay pad topped with a wide-flanged mushroom
 * cast-iron harbor bollard (lathe) with salt-weathered patina, anchor bolts,
 * and a wrapped hemp mooring hawser coil (strand).
 * Strictly dry-shell, zero three imports, zero top-level build().
 */

import { grid, paint, strand, lathe, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_harbor_mooring_bollard_heavy';
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '港口重型铸铁系缆蘑菇桩',
  subGroup: 'harbor',
  worldRole: 'harbor_prop',
  zones: Object.freeze(['harbor']),
  footprintM: Object.freeze([1.0, 0.95, 1.0]),
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
});

function hash3(x, y, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const BASALT_PALETTE = Object.freeze([0x3b4046, 0x454c54, 0x4f565f, 0x33383d, 0x5c636b]);
const SALT_SPECK = 0x677078;
const IRON_DARK = 0x22262b;
const IRON_MID = 0x2d333a;
const IRON_HIGHLIGHT = 0x434b55;
const IRON_RUST = 0x6b412e;
const IRON_BOLT = 0x50565c;
const BRASS_PATINA = 0x7c6a43;
const ROPE_PALETTE = Object.freeze([0xa6895a, 0x94784c, 0xba9c6c, 0x7e643e]);

export function build(id = entryId, ctx = {}) {
  const S = 20; // 1.0m x 1.0m
  const H = 20; // 1.0m headroom, occupied max y = 18 (0.95m)
  const g = grid(S, H, S, VOXEL_SIZE);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const cx = 9.5;
  const cz = 9.5;
  const ironPaint = paint('metal', IRON_MID, { variance: 0.05 });

  // 1. Heavy basalt/granite quay pad (y = 0..3) with chamfered top edges
  for (let y = 0; y <= 3; y += 1) {
    for (let z = 0; z < S; z += 1) {
      for (let x = 0; x < S; x += 1) {
        const edgeX = x === 0 || x === S - 1;
        const edgeZ = z === 0 || z === S - 1;
        // Bevel top perimeter corners and edges
        if (y === 3 && (edgeX || edgeZ)) continue;
        if (y === 2 && edgeX && edgeZ) continue;
        if (y === 0 && edgeX && edgeZ) {
          g.set(x, y, z, BASALT_PALETTE[3], 'stone');
          continue;
        }
        const h = hash3(x, y, z, 19);
        let col = BASALT_PALETTE[Math.min(BASALT_PALETTE.length - 1, Math.floor(h * BASALT_PALETTE.length))];
        if (y === 0 && h > 0.72) col = BASALT_PALETTE[3];
        if (y === 2 && (edgeX || edgeZ) && h > 0.80) col = SALT_SPECK;
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Classic wide-flanged mushroom cast-iron harbor bollard (lathe)
  const profile = [
    [4, 7.2],
    [5, 6.4],
    [6, 4.9],
    [7, 4.0],
    [8, 3.6],
    [9, 3.5],
    [10, 3.5],
    [11, 3.7],
    [12, 4.1],
    [13, 4.7],
    [14, 5.9],
    [15, 6.7],
    [16, 6.5],
    [17, 5.3],
    [18, 3.1],
  ];

  lathe(g, cx, cz, profile, (x, y, z) => {
    const h = hash3(x, y, z, 67);
    if (y >= 16) {
      if (h > 0.86) return SALT_SPECK;
      return h > 0.48 ? IRON_HIGHLIGHT : IRON_MID;
    }
    if (y === 14 || y === 15) {
      return h > 0.65 ? IRON_HIGHLIGHT : ironPaint(x, y, z);
    }
    if (y <= 5) {
      return h > 0.80 ? IRON_RUST : IRON_DARK;
    }
    if (y === 12 || y === 13) {
      return h > 0.76 ? IRON_RUST : IRON_DARK;
    }
    return h > 0.88 ? IRON_RUST : ironPaint(x, y, z);
  }, 'iron');

  // Slight raised cast crown boss at y = 18
  for (let z = 8; z <= 11; z += 1) {
    for (let x = 8; x <= 11; x += 1) {
      if (Math.hypot(x - cx, z - cz) <= 1.8) {
        g.set(x, 18, z, IRON_HIGHLIGHT, 'forged_metal');
      }
    }
  }

  // 3. Eight raised anchor bolts around the circular base flange (y = 5)
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    const bx = Math.round(cx + Math.cos(ang) * 5.8);
    const bz = Math.round(cz + Math.sin(ang) * 5.8);
    g.set(bx, 5, bz, i % 2 === 0 ? IRON_BOLT : BRASS_PATINA, 'forged_metal');
    g.set(bx, 4, bz, IRON_DARK, 'iron');
  }

  // 4. Helically wrapped hemp mooring hawser coil (strand, 'fabric') around waist
  const coilPts = [];
  const turns = 2.6;
  const steps = 42;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const ang = t * turns * Math.PI * 2;
    const r = 4.3 + Math.sin(t * Math.PI) * 0.22;
    const y = 7.4 + t * 3.8;
    coilPts.push([cx + Math.cos(ang) * r, y, cz + Math.sin(ang) * r]);
  }
  strand(g, coilPts, (x, y, z) => {
    const idx = Math.abs(Math.floor(x * 2 + y * 3 + z * 2)) % ROPE_PALETTE.length;
    return ROPE_PALETTE[idx];
  }, 0.65, 'fabric');

  // Short neat trailing loose hawser tail draping onto the stone pad
  const tailPts = [
    coilPts[0],
    [cx + 5.1, 6.2, cz + 2.8],
    [cx + 6.2, 4.9, cz + 4.4],
    [cx + 6.8, 4.0, cz + 6.2],
    [cx + 5.8, 4.0, cz + 7.4],
    [cx + 4.2, 4.0, cz + 7.8],
  ];
  strand(g, tailPts, (x, y, z) => {
    const idx = Math.abs(Math.floor(x + y * 2 + z * 3)) % ROPE_PALETTE.length;
    return ROPE_PALETTE[idx];
  }, 0.55, 'fabric');

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
