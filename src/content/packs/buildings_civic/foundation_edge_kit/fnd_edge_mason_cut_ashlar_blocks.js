import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_mason_cut_ashlar_blocks';
export const id = entryId;
export const nameZh = '石匠墙边预切方石料垛';
export const subGroup = 'craft_storage';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  nameEn: 'Mason Cut Ashlar Blocks on Skids',
  subGroup,
  worldRole: 'foundation_edge_prop',
  zones: Object.freeze(['artisan', 'commercial', 'inner_city', 'civic']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.6, 1.0, 1.0]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 32;
const H = 20;
const D = 20;

// Quantized limestone, grey granite, warm buff sandstone, oak skids/wedges, stone dust & steel chisel palettes
const SKID_OAK = [0x4c3a28, 0x56422d, 0x604a33, 0x423222];
const ENDGRAIN_PAL = [0x826546, 0x70553a, 0x917250];
const WEDGE_PAL = [0x9e7d50, 0xad8a5a, 0x8d6e44];
const LIME_LIGHT = [0xc2bbb0, 0xb9b1a5, 0xcbc4b9, 0xb0a79b];
const LIME_SHADE = [0x968e82, 0x8c8478, 0x9f978b];
const GRANITE_PAL = [0x6e7378, 0x63686d, 0x7a7f85, 0x575c61, 0x868b91];
const GRANITE_DARK = [0x464a4f, 0x3d4146];
const SANDSTONE_PAL = [0xb39a76, 0xa88f6c, 0xbea682, 0x9d8462];
const SANDSTONE_ROUGH = [0x8f7756, 0x846d4e, 0x9a8260];
const DUST_PAL = [0xd1cbc1, 0xc4bdb2, 0xb7afa3];
const IRON_PAL = [0x333840, 0x414750, 0x515966, 0x282c32];
const CANVAS_PAL = [0x7c7058, 0x887c62, 0x6e634d];
const MALLET_HEAD = [0x735638, 0x806040, 0x644a30];
const MARK_DARK = 0x44403b;

function hash2(a, b, seed = 29) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(pal, a, b, seed) {
  return pal[Math.floor(hash2(a, b, seed) * pal.length)];
}

function drawAshlarBlock(g, x0, y0, z0, x1, y1, z1, facePal, shadePal, seed, roughFront = false, chamferTop = true) {
  for (let y = y0; y <= y1; y++) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const onX = x === x0 || x === x1;
        const onY = y === y0 || y === y1;
        const onZ = z === z0 || z === z1;

        // Crisp continuous chamfered top front/side arris edges (flush rear z0 preserved)
        if (chamferTop && y === y1 && (z === z1 || onX) && z !== z0) {
          continue;
        }

        if (roughFront && z === z1 && !onX && !onY) {
          // Unfinished quarry-split front face
          const r = pick(shadePal, x, y, seed + 13);
          g.set(x, y, z, r, 'stone');
          continue;
        }

        // Subtle dressed-stone bedding variation & rare faint chisel tick
        const edgeMargin = y === y0 || y === y1 || (onZ && (x === x0 || x === x1));
        const tick = !edgeMargin && (onZ || onX) && hash2(x, y, seed + 17) < 0.08;
        const c = tick
          ? pick(shadePal, x, y, seed + 19)
          : edgeMargin
            ? pick(facePal, x >> 2, y, seed + 23)
            : pick(facePal, x >> 1, y >> 1, seed + 29);
        g.set(x, y, z, c, onY || onZ || onX ? 'ashlar' : 'stone');
      }
    }
  }
}

export function build(reqId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // 1. Stone-dust & grit apron grounded at y = 0, rear flush at z = 0
  for (let z = 0; z <= 17; z++) {
    for (let x = 0; x < W; x++) {
      if (z === 0 || (z <= 16 && hash2(x, z, 11) < 0.52)) {
        g.set(x, 0, z, pick(DUST_PAL, x, z, 17), 'sand');
      }
    }
  }

  // 2. Heavy squared oak skids running along X (flush rear bumper at z=0..1)
  const skidsZ = [[0, 1], [3, 5], [12, 14]];
  for (const [z0, z1] of skidsZ) {
    for (let z = z0; z <= z1; z++) {
      for (let x = 1; x <= 30; x++) {
        const isEnd = x === 1 || x === 30;
        g.set(x, 0, z, pick(SKID_OAK, x >> 2, z, 23), 'timber');
        g.set(x, 1, z, isEnd ? pick(ENDGRAIN_PAL, z, x, 29) : pick(SKID_OAK, x >> 2, z + 3, 31), isEnd ? 'endgrain' : 'timber');
      }
    }
  }

  // 3. Bottom course of dressed ashlar blocks (seated on skids y = 2, flush rear at z = 0)
  // Left-back large pale limestone block
  drawAshlarBlock(g, 1, 2, 0, 11, 8, 9, LIME_LIGHT, LIME_SHADE, 101, false, true);
  // Subtle mason's banker mark engraved on front face
  g.set(9, 4, 9, MARK_DARK, 'stone');
  g.set(10, 5, 9, MARK_DARK, 'stone');
  g.set(9, 6, 9, MARK_DARK, 'stone');

  // Center-back speckled grey granite header block
  drawAshlarBlock(g, 13, 2, 0, 21, 7, 9, GRANITE_PAL, GRANITE_DARK, 131, false, true);

  // Right-back warm buff sandstone block (rough quarry-split pitched front face!)
  drawAshlarBlock(g, 23, 2, 0, 30, 8, 9, SANDSTONE_PAL, SANDSTONE_ROUGH, 151, true, true);
  for (let y = 3; y <= 7; y++) {
    for (let x = 24; x <= 29; x++) {
      if (hash2(x, y, 163) < 0.45) {
        g.set(x, y, 10, pick(SANDSTONE_ROUGH, x, y, 167), 'stone');
      }
    }
  }

  // 4. Wooden stacking wedges/spacers between courses (y = 8..9)
  for (const wx of [3, 9]) {
    for (let z = 1; z <= 8; z++) g.set(wx, 9, z, pick(WEDGE_PAL, wx, z, 181), 'timber');
  }
  for (const wx of [14, 19]) {
    for (let z = 1; z <= 7; z++) g.set(wx, 8, z, pick(WEDGE_PAL, wx, z, 191), 'timber');
  }

  // 5. Second course stacked blocks flush at z = 0
  // Left-back medium limestone block
  drawAshlarBlock(g, 2, 10, 0, 10, 14, 8, LIME_LIGHT, LIME_SHADE, 211, false, true);
  // Top stepped cornice molding sample block (flush to z = 0)
  drawAshlarBlock(g, 3, 15, 0, 9, 17, 6, LIME_LIGHT, LIME_SHADE, 223, false, false);
  for (let x = 3; x <= 9; x++) {
    g.set(x, 18, 0, LIME_LIGHT[2], 'ashlar');
    g.set(x, 18, 1, LIME_LIGHT[2], 'ashlar');
    g.set(x, 18, 2, LIME_LIGHT[1], 'ashlar');
    g.set(x, 18, 3, LIME_LIGHT[0], 'ashlar');
  }

  // Center-back dressed granite keystone / voussoir wedge block
  drawAshlarBlock(g, 13, 9, 0, 20, 13, 7, GRANITE_PAL, GRANITE_DARK, 241, false, true);
  // Slight top taper for voussoir silhouette
  for (let z = 1; z <= 6; z++) {
    g.set(14, 14, z, pick(GRANITE_PAL, 14, z, 251), 'ashlar');
    g.set(15, 14, z, pick(GRANITE_PAL, 15, z, 253), 'ashlar');
    g.set(18, 14, z, pick(GRANITE_PAL, 18, z, 257), 'ashlar');
    g.set(19, 14, z, pick(GRANITE_PAL, 19, z, 259), 'ashlar');
    g.set(16, 14, z, GRANITE_PAL[2], 'ashlar');
    g.set(17, 14, z, GRANITE_PAL[2], 'ashlar');
  }
  g.set(16, 14, 0, GRANITE_PAL[1], 'ashlar');
  g.set(17, 14, 0, GRANITE_PAL[1], 'ashlar');

  // 6. Front low working limestone block dusted with powder (x = 2..10, z = 11..16, y = 2..5)
  drawAshlarBlock(g, 2, 2, 11, 10, 5, 16, LIME_LIGHT, LIME_SHADE, 271, false, true);
  for (let z = 12; z <= 15; z++) {
    for (let x = 3; x <= 9; x++) {
      if (hash2(x, z, 277) < 0.48) g.set(x, 5, z, pick(DUST_PAL, x, z, 281), 'sand');
    }
  }
  // Mason's wooden mallet resting flat on working block (y = 6)
  for (let x = 3; x <= 6; x++) {
    g.set(x, 6, 13, pick(WEDGE_PAL, x, 13, 293), 'timber');
  }
  for (let z = 12; z <= 14; z++) {
    g.set(7, 6, z, pick(MALLET_HEAD, 7, z, 299), 'timber');
    g.set(8, 6, z, z === 14 ? ENDGRAIN_PAL[0] : pick(MALLET_HEAD, 8, z, 307), z === 14 ? 'endgrain' : 'timber');
    g.set(7, 7, z, pick(MALLET_HEAD, 7, z + 2, 311), 'timber');
  }
  // Two forged steel chisels resting beside the mallet (y = 6)
  g.set(4, 6, 15, IRON_PAL[1], 'forged_metal');
  g.set(5, 6, 15, IRON_PAL[2], 'forged_metal');
  g.set(6, 6, 15, IRON_PAL[0], 'forged_metal');
  g.set(7, 6, 15, IRON_PAL[2], 'forged_metal');

  // 7. Front-middle pile of triangular oak wedges & rough granite offcuts (x = 13..23, z = 11..16, y = 2..4)
  drawAshlarBlock(g, 14, 2, 11, 18, 4, 15, GRANITE_PAL, GRANITE_DARK, 331, true, false);
  // Leaning rough sandstone offcut slab
  drawAshlarBlock(g, 20, 2, 12, 23, 3, 15, SANDSTONE_PAL, SANDSTONE_ROUGH, 347, true, false);
  // Stacked spare wooden wedges
  g.set(14, 5, 13, WEDGE_PAL[0], 'timber');
  g.set(15, 5, 13, WEDGE_PAL[1], 'timber');
  g.set(16, 5, 13, WEDGE_PAL[2], 'timber');
  g.set(15, 5, 14, WEDGE_PAL[1], 'timber');
  // Small pale limestone spall chips on stone-dust bed
  const spalls = [[12, 15], [13, 16], [19, 15], [19, 16], [24, 15], [11, 14]];
  for (let i = 0; i < spalls.length; i++) {
    const [sx, sz] = spalls[i];
    g.set(sx, 1, sz, i % 2 === 0 ? DUST_PAL[0] : LIME_SHADE[0], i % 2 === 0 ? 'sand' : 'stone');
  }

  // 8. Folded canvas tool cloth & carpenter's square on front-right skid (x = 25..29, z = 11..15, y = 2)
  for (let z = 11; z <= 14; z++) {
    for (let x = 25; x <= 29; x++) {
      g.set(x, 2, z, pick(CANVAS_PAL, x, z, 367), 'fabric');
      if (z >= 12 && z <= 13 && x >= 26 && x <= 28) {
        g.set(x, 3, z, pick(CANVAS_PAL, x + 2, z, 373), 'fabric');
      }
    }
  }
  // Iron L-square resting on cloth
  g.set(26, 3, 14, IRON_PAL[2], 'forged_metal');
  g.set(27, 3, 14, IRON_PAL[1], 'forged_metal');
  g.set(28, 3, 14, IRON_PAL[2], 'forged_metal');
  g.set(28, 3, 13, IRON_PAL[1], 'forged_metal');

  return finish(reqId, g, ctx, {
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
