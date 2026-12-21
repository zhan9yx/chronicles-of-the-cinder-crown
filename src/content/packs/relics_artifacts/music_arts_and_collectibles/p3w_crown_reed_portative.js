/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p3w_crown_reed_portative.js
 * Phase 3 Wave P3A24 (Part B Portable Musical Instrument - AtomicSpec v1 item):
 * `c11_col_crown_reed_portative` (王冠簧管便携管风琴 / Crown Reed Portative Organ).
 *
 * High-detail Skill 06 & 13 craft (0.007m voxel scale, <= 0.008m portable instrument standard):
 * - Gothic carved mahogany windchest case with recessed lancet tracery (`g.clear`) and gilded trim.
 * - 13 stepped gilded-brass reed pipes (`forged_metal`) with hollowed open top mouths and
 *   carved front labium windway notches, braced by a sloped Gothic top rack and royal crown crest.
 * - Double-rank ivory & ebony keyboard manuals projecting cleanly at the front.
 * - Rear wedge-open folding hand-pumped bellows with physical 3D accordion leather pleats.
 * - Zero heavy pedestal or stand; case feet rest cleanly at y = 0 (groundOffsetY = 0, bufMinY = 0).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_col_crown_reed_portative';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.007; // <= 0.008m portable instrument fine detail scale
const DIM_X = 64;
const DIM_Y = 82;
const DIM_Z = 42;
const CX = 32;
const CZ = 21;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.378, 0.532, 0.252]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'portative_organ',
      'keyboard',
      'collectible',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

const PAL = Object.freeze({
  mahoganyDeep: 0x3b1712,
  mahoganyMid: 0x5e251c,
  mahoganyWarm: 0x7d3526,
  walnutDark: 0x2b120e,
  brassDeep: 0x855e1c,
  brassMid: 0xc29234,
  brassBright: 0xe6bd55,
  goldHighlight: 0xf7da7e,
  copperShadow: 0x9c572b,
  ivoryBright: 0xf7f2e4,
  ivoryMid: 0xded6c1,
  ebonyDeep: 0x1a1718,
  ebonySheen: 0x332d30,
  leatherCrease: 0x543823,
  leatherMid: 0x825b3b,
  leatherTan: 0xad7f56,
  velvetCrimson: 0x8c1824,
  rubyBright: 0xd92638,
});

function setSafe(g, x, y, z, col, mat = 'matte') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'matte') {
  const ax = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
  const bx = Math.min(DIM_X - 1, Math.max(Math.round(x0), Math.round(x1)));
  const ay = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
  const by = Math.min(DIM_Y - 1, Math.max(Math.round(y0), Math.round(y1)));
  const az = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
  const bz = Math.min(DIM_Z - 1, Math.max(Math.round(z0), Math.round(z1)));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function buildGothicMahoganyCase(g) {
  // Four low carved mahogany corner bun-feet resting cleanly at y = 0..1 (bufMinY === 0)
  const feet = [
    [6, 13],
    [54, 13],
    [6, 30],
    [54, 30],
  ];
  for (const [fx, fz] of feet) {
    boxSafe(g, fx, 0, fz, fx + 3, 1, fz + 3, PAL.walnutDark, 'matte');
    boxSafe(g, fx, 1, fz, fx + 3, 1, fz + 3, PAL.brassDeep, 'forged_metal');
  }

  // Main mahogany windchest body (x = 6..57, y = 2..19, z = 13..33)
  for (let y = 2; y <= 19; y++) {
    for (let z = 13; z <= 33; z++) {
      for (let x = 6; x <= 57; x++) {
        const isMoldRail = y === 2 || y === 3 || y === 12 || y === 19;
        const isCornerPost = (x <= 8 || x >= 55) && (z <= 15 || z >= 31);
        if (isMoldRail && (z === 33 || z === 13 || x === 6 || x === 57)) {
          const col = y === 3 || y === 19 ? PAL.brassMid : PAL.mahoganyDeep;
          const mat = y === 3 || y === 19 ? 'forged_metal' : 'matte';
          setSafe(g, x, y, z, col, mat);
        } else if (isCornerPost) {
          setSafe(g, x, y, z, PAL.mahoganyDeep, 'matte');
        } else {
          const grain = (x * 3 + y * 7 + z) % 5;
          const col = grain === 0 ? PAL.mahoganyWarm : (grain === 4 ? PAL.mahoganyDeep : PAL.mahoganyMid);
          setSafe(g, x, y, z, col, 'matte');
        }
      }
    }
  }

  // Carve recessed Gothic pointed-arch blind tracery panels into front lower apron (z = 33, y = 4..11)
  for (let arch = 0; arch < 5; arch++) {
    const ax0 = 11 + arch * 9;
    const ax1 = ax0 + 5;
    const axMid = (ax0 + ax1) / 2;
    for (let y = 4; y <= 10; y++) {
      const archNarrow = y >= 8 ? Math.floor((y - 7) * 0.9) : 0;
      for (let x = ax0 + archNarrow; x <= ax1 - archNarrow; x++) {
        g.clear(x, y, 33);
        setSafe(g, x, y, 32, PAL.walnutDark, 'matte');
      }
    }
    // Gilded Gothic lancet arch framing around each recessed niche
    setSafe(g, Math.round(axMid), 11, 33, PAL.brassBright, 'forged_metal');
    setSafe(g, ax0 - 1, 7, 33, PAL.brassMid, 'forged_metal');
    setSafe(g, ax1 + 1, 7, 33, PAL.brassMid, 'forged_metal');
  }

  // Recessed Gothic side panels on -X (x = 6) and +X (x = 57)
  for (const sx of [6, 57]) {
    const innerX = sx === 6 ? 7 : 56;
    for (let y = 5; y <= 15; y++) {
      for (let z = 17; z <= 29; z++) {
        if (y >= 13 && (z <= 19 || z >= 27)) continue;
        g.clear(sx, y, z);
        setSafe(g, innerX, y, z, PAL.walnutDark, 'matte');
      }
    }
    // Brass shoulder-strap ring lug on each side
    const lugX = sx === 6 ? 5 : 58;
    boxSafe(g, lugX, 14, 21, lugX, 17, 24, PAL.brassBright, 'forged_metal');
    g.clear(lugX, 15, 22);
    g.clear(lugX, 16, 23);
  }

  // Asymmetric Gothic side cheek-posts rising to frame the 13 stepped pipes
  // Left tall bass post (x = 6..8, y = 20..64, z = 16..24)
  boxSafe(g, 6, 20, 16, 8, 63, 24, PAL.mahoganyMid, 'matte');
  boxSafe(g, 6, 20, 16, 8, 63, 17, PAL.mahoganyDeep, 'matte');
  boxSafe(g, 6, 63, 16, 8, 66, 24, PAL.brassBright, 'forged_metal'); // gilded finial cap
  // Right shorter treble post (x = 55..57, y = 20..41, z = 16..24)
  boxSafe(g, 55, 20, 16, 57, 40, 24, PAL.mahoganyMid, 'matte');
  boxSafe(g, 55, 20, 16, 57, 40, 17, PAL.mahoganyDeep, 'matte');
  boxSafe(g, 55, 40, 16, 57, 43, 24, PAL.brassBright, 'forged_metal'); // gilded finial cap
}

function buildSteppedPipesAndCrownBeam(g) {
  // 13 stepped gilded-brass organ pipes (i = 0 bass left -> i = 12 treble right)
  const pipeCount = 13;
  const pipeZ = 20;

  for (let i = 0; i < pipeCount; i++) {
    const px = Math.round(11 + i * 3.5);
    const t = i / (pipeCount - 1);
    const topY = Math.round(75 - t * 34); // 75 down to 41
    const footTopY = 25;

    // Tapered conical brass pipe foot (y = 20..24)
    for (let y = 20; y <= footTopY - 1; y++) {
      const half = y <= 21 ? 0 : 1;
      for (let dz = -half; dz <= half; dz++) {
        for (let dx = -half; dx <= half; dx++) {
          const col = dx < 0 ? PAL.copperShadow : PAL.brassDeep;
          setSafe(g, px + dx, y, pipeZ + dz, col, 'forged_metal');
        }
      }
      if (half === 0) {
        setSafe(g, px + 1, y, pipeZ, PAL.brassDeep, 'forged_metal');
      }
    }

    // Cylindrical gilded-brass pipe resonator body (3x3, y = 25..topY)
    for (let y = footTopY; y <= topY; y++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          // Slight pipe-wall shading
          let col = PAL.brassMid;
          if (dz === 1 && dx === 0) col = PAL.goldHighlight;
          else if (dz === 1 || dx === -1) col = PAL.brassBright;
          else if (dz === -1) col = PAL.brassDeep;
          if (y === topY) col = PAL.goldHighlight;
          setSafe(g, px + dx, y, pipeZ + dz, col, 'forged_metal');
        }
      }
    }

    // Carve physical labium / windway mouth notch on front (+Z) of each pipe (y = 26..27)
    g.clear(px, 26, pipeZ + 1);
    g.clear(px, 27, pipeZ + 1);
    setSafe(g, px, 26, pipeZ, PAL.walnutDark, 'matte');
    setSafe(g, px, 27, pipeZ, PAL.walnutDark, 'matte');
    // Brass upper lip bevel above labium
    setSafe(g, px, 28, pipeZ + 1, PAL.goldHighlight, 'forged_metal');

    // Hollow open acoustic pipe mouth at the top of each pipe (`g.clear`)
    g.clear(px, topY, pipeZ);
    g.clear(px, topY - 1, pipeZ);
  }

  // Diagonal Gothic mahogany & gilded-brass top pipe-rack beam bracing all 13 pipes
  for (let x = 7; x <= 56; x++) {
    const t = (x - 7) / 49;
    const beamY = Math.round(62 - t * 23); // slopes cleanly from 62 down to 39
    // Front & back mahogany beam rails clamping the pipes
    boxSafe(g, x, beamY - 2, 17, x, beamY + 1, 18, PAL.mahoganyDeep, 'matte');
    boxSafe(g, x, beamY - 2, 22, x, beamY + 1, 23, PAL.mahoganyMid, 'matte');
    // Gilded brass upper & lower filigree moldings on front of beam
    setSafe(g, x, beamY + 1, 23, PAL.brassBright, 'forged_metal');
    setSafe(g, x, beamY - 2, 23, PAL.brassMid, 'forged_metal');
    // Gothic diamond studs along front beam center
    if (x % 4 === 0) {
      setSafe(g, x, beamY, 23, PAL.goldHighlight, 'forged_metal');
    }
  }

  // Sculpted Royal Crown Emblem Crest mounted atop the center of the sloped pipe-rack beam (x = 26..38)
  const crownCx = 32;
  const crownBaseY = 51;
  const crownZ = 23;
  // Crimson velvet inner crown cap
  boxSafe(g, crownCx - 4, crownBaseY + 1, crownZ - 1, crownCx + 4, crownBaseY + 5, crownZ, PAL.velvetCrimson, 'matte');
  // Golden crown circlet band with ruby cabochons
  boxSafe(g, crownCx - 5, crownBaseY, crownZ, crownCx + 5, crownBaseY + 2, crownZ + 1, PAL.brassBright, 'forged_metal');
  setSafe(g, crownCx - 3, crownBaseY + 1, crownZ + 1, PAL.rubyBright, 'matte');
  setSafe(g, crownCx, crownBaseY + 1, crownZ + 1, PAL.rubyBright, 'matte');
  setSafe(g, crownCx + 3, crownBaseY + 1, crownZ + 1, PAL.rubyBright, 'matte');
  // Five gilded crown tines with pearl-gold finials
  const tineOffsets = [
    [-5, 4],
    [-2, 5],
    [0, 7],
    [2, 5],
    [5, 4],
  ];
  for (const [dx, h] of tineOffsets) {
    boxSafe(g, crownCx + dx, crownBaseY + 2, crownZ, crownCx + dx, crownBaseY + 2 + h, crownZ + 1, PAL.goldHighlight, 'forged_metal');
    setSafe(g, crownCx + dx, crownBaseY + 3 + h, crownZ + 1, PAL.ivoryBright, 'matte');
  }
}

function buildDoubleRankKeyboard(g) {
  // Mahogany keybed ledge projecting cleanly forward from front case (x = 8..55, y = 12..14, z = 32..38)
  boxSafe(g, 8, 12, 32, 55, 14, 38, PAL.mahoganyMid, 'matte');
  boxSafe(g, 8, 12, 38, 55, 13, 38, PAL.brassMid, 'forged_metal');
  // Carved mahogany keyboard end-cheeks
  boxSafe(g, 8, 13, 32, 10, 20, 38, PAL.mahoganyDeep, 'matte');
  boxSafe(g, 53, 13, 32, 55, 20, 38, PAL.mahoganyDeep, 'matte');

  // Lower Manual: 14 distinct ivory natural white keys (x = 11..52, y = 15..16, z = 30..37)
  for (let k = 0; k < 14; k++) {
    const kx = 11 + k * 3;
    // 2-voxel wide ivory key + 1-voxel dark key-gap groove
    boxSafe(g, kx, 15, 30, kx + 1, 16, 37, PAL.ivoryBright, 'matte');
    boxSafe(g, kx, 15, 37, kx + 1, 15, 37, PAL.ivoryMid, 'matte');
    boxSafe(g, kx + 2, 15, 30, kx + 2, 15, 37, PAL.ebonyDeep, 'matte');
  }

  // Raised ebony sharp/flat black keys on lower manual (classic 2 + 3 + 2 + 3 pattern)
  const sharpSlots = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];
  for (const s of sharpSlots) {
    const sx = 12 + s * 3;
    boxSafe(g, sx, 17, 29, sx + 1, 18, 33, PAL.ebonyDeep, 'matte');
    setSafe(g, sx, 18, 32, PAL.ebonySheen, 'matte');
  }

  // Upper Second Manual / Stepped Ivory & Ebony Rank (x = 12..51, y = 19..21, z = 24..29)
  boxSafe(g, 11, 18, 24, 52, 19, 29, PAL.walnutDark, 'matte');
  for (let k = 0; k < 13; k++) {
    const kx = 12 + k * 3;
    const isBlackAccent = k % 3 === 1;
    boxSafe(g, kx, 20, 25, kx + 1, 20, 28, PAL.ivoryBright, 'matte');
    if (isBlackAccent) {
      boxSafe(g, kx + 1, 21, 25, kx + 1, 21, 27, PAL.ebonyDeep, 'matte');
    }
  }
}

function buildRearFoldingLeatherBellows(g) {
  // Wedge-open rear hand-pumped bellows hinged at bottom (y = 3, z = 12) and flared open at top (y = 22, z = 4)
  const bx0 = 12;
  const bx1 = 51;

  // Bottom hinge bar connecting bellows to windchest rear
  boxSafe(g, bx0, 3, 11, bx1, 5, 13, PAL.brassDeep, 'forged_metal');

  // Deep 3D accordion-pleated tanned leather folds (y = 5..21)
  for (let y = 5; y <= 21; y++) {
    const t = (y - 5) / 16; // 0 at bottom hinge -> 1 at open top
    // Outer tilted bellows board z-position slopes from z = 11 down to z = 4
    const boardZ = Math.round(11 - t * 7);
    // Physical accordion pleat depth oscillates cleanly every 3 voxels in Y
    const pleatPhase = y % 4;
    const pleatInset = pleatPhase === 0 || pleatPhase === 2 ? 0 : (pleatPhase === 1 ? 2 : -1);

    // Side & top pleated leather gussets bridging boardZ to windchest back (z = 12)
    for (let z = boardZ + 1; z <= 12; z++) {
      const zFold = (z + pleatPhase) % 2 === 0;
      const col = pleatInset > 0
        ? PAL.leatherCrease
        : (zFold ? PAL.leatherTan : PAL.leatherMid);

      // Left & right accordion side walls (2-voxel thick for LOD1 stability)
      const sideInset = pleatInset > 0 ? 1 : 0;
      boxSafe(g, bx0 + sideInset, y, z, bx0 + sideInset + 1, y, z, col, 'matte');
      boxSafe(g, bx1 - sideInset - 1, y, z, bx1 - sideInset, y, z, col, 'matte');
    }

    // Slanted mahogany back bellows paddle board at boardZ
    for (let x = bx0; x <= bx1; x++) {
      const isTrim = x <= bx0 + 1 || x >= bx1 - 1 || y <= 6 || y >= 20;
      const col = isTrim ? PAL.mahoganyDeep : PAL.mahoganyMid;
      boxSafe(g, x, y, boardZ, x, y, boardZ + 1, col, 'matte');
    }
  }

  // Top pleated leather cap sealing the wedge top (y = 21..22, z = 5..12)
  for (let z = 5; z <= 12; z++) {
    const ridge = z % 2 === 0;
    boxSafe(g, bx0 + 1, ridge ? 22 : 21, z, bx1 - 1, ridge ? 22 : 21, z, ridge ? PAL.leatherTan : PAL.leatherCrease, 'matte');
  }

  // Gilded brass & mahogany hand-pump grip loop mounted on back of the bellows board
  boxSafe(g, CX - 5, 16, 3, CX + 5, 18, 4, PAL.brassBright, 'forged_metal');
  boxSafe(g, CX - 5, 13, 3, CX - 4, 18, 6, PAL.brassMid, 'forged_metal');
  boxSafe(g, CX + 4, 13, 3, CX + 5, 18, 6, PAL.brassMid, 'forged_metal');
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildGothicMahoganyCase(g);
  buildSteppedPipesAndCrownBeam(g);
  buildDoubleRankKeyboard(g);
  buildRearFoldingLeatherBellows(g);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '王冠簧管便携管风琴',
  nameZh: '王冠簧管便携管风琴',
  nameEn: 'Crown Reed Portative Organ',
  category: 'instrument',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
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
