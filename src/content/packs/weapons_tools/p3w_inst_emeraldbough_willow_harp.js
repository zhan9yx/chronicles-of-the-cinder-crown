/**
 * @file src/content/packs/weapons_tools/p3w_inst_emeraldbough_willow_harp.js
 * Phase 3 Wave P3A12 (Part B Portable Instrument - AtomicSpec v1 item):
 * `c2_wep_inst_emeraldbough_willow_harp` (翠枝垂柳竖琴 / Emeraldbough Willow Harp).
 *
 * High-detail Skill 06 & 13 craft (0.008m voxel scale, 1.75m character proportion):
 * - Curved living-willow forepillar with emerald leather grip wrap & silver leaf reliefs.
 * - Slanted hollow-backed honey-willow soundbox with carved rib strip & soundholes.
 * - Sweeping S-curved harmonic neck with willow-vine carving, brass/silver tuning pegs,
 *   and inlaid emerald spirit gems (`emissive_rune`, >= 2x2 thick for LOD0 & LOD1).
 * - Seven crisp LOD1-safe vertical harp strings spanning neck to soundboard.
 * - No bulky pedestal or stand; harp foot rests cleanly at y = 0 (groundOffsetY = 0).
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_wep_inst_emeraldbough_willow_harp';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // <= 0.010m portable instrument fine detail standard
const DIM_X = 72;
const DIM_Y = 124;
const DIM_Z = 26;
const CX = 36;
const CZ = 13;

// Positive bounding box in meters (will be matched against built geometry)
const SIZE_M = Object.freeze([0.4, 0.96, 0.12]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'musical_instrument',
      'instrument',
      'harp',
      'emeraldbough_instrument',
      'small_prop',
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
  willowDeep: 0x4f3520,
  willowMid: 0x735032,
  willowWarm: 0x996d42,
  soundboardLight: 0xc9a068,
  soundboardMid: 0xb0864e,
  ribDark: 0x3b2616,
  vineGreenDark: 0x265236,
  vineGreenMid: 0x3b784e,
  leatherEmerald: 0x2c6142,
  leatherStitch: 0x468a5e,
  silverDark: 0x808c99,
  silverMid: 0xb8c4d1,
  silverBright: 0xe0e9f2,
  brassMid: 0xcfa042,
  brassBright: 0xe8bf5a,
  brassDeep: 0x946b24,
  stringSilver: 0xdce6f0,
  stringGold: 0xe3b64d,
  runeDeep: 0x16b868,
  runeMid: 0x28e884,
  runeBright: 0x6bffb2,
});

function setSafe(g, x, y, z, col, mat = 'timber_oak') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'timber_oak') {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(DIM_X - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(DIM_Y - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(DIM_Z - 1, Math.floor(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  g.box(ax, ay, az, bx, by, bz, col, mat);
}

// Slanted soundbox spine X(y) rising from base (x=22, y=4) to shoulder (x=54, y=80)
function soundboxX(y) {
  const t = Math.max(0, Math.min(1, (y - 4) / 76));
  return 22 + t * 32;
}

// Forepillar curve X(y) bowing gracefully outward toward -X from (x=15, y=4) to crown (x=17, y=114)
function pillarX(y) {
  const t = Math.max(0, Math.min(1, (y - 4) / 110));
  return 15.5 - Math.sin(t * Math.PI) * 5.2 + t * 2.0;
}

// Sweeping harmonic curve neck Y(x) from crown (x=16, y=114) dipping smoothly to shoulder (x=54, y=80)
function neckY(x) {
  const t = Math.max(0, Math.min(1, (x - 16) / 38));
  return 114 - t * 34 - Math.sin(t * Math.PI) * 8.5;
}

function buildFootAndSoundbox(g) {
  // Compact sculpted willow harp base foot resting flush at y = 0 (no bulky stand)
  boxSafe(g, 13, 0, CZ - 6, 30, 4, CZ + 6, PAL.willowDeep, 'timber_oak');
  boxSafe(g, 14, 1, CZ - 5, 29, 4, CZ + 5, PAL.willowMid, 'timber_oak');
  // Subtle chased-brass corner foot caps
  boxSafe(g, 13, 0, CZ - 6, 15, 2, CZ - 4, PAL.brassMid, 'forged_metal');
  boxSafe(g, 13, 0, CZ + 4, 15, 2, CZ + 6, PAL.brassMid, 'forged_metal');
  boxSafe(g, 28, 0, CZ - 6, 30, 2, CZ - 4, PAL.brassMid, 'forged_metal');
  boxSafe(g, 28, 0, CZ + 4, 30, 2, CZ + 6, PAL.brassMid, 'forged_metal');

  // Tapered slanted resonance soundbox (y = 4..80)
  for (let y = 4; y <= 80; y += 1) {
    const t = (y - 4) / 76;
    const cx = soundboxX(y);
    const halfX = Math.round(5.4 - t * 2.2);
    const halfZ = Math.round(6.6 - t * 3.0);

    const x0 = Math.round(cx - halfX);
    const x1 = Math.round(cx + halfX);
    const z0 = CZ - halfZ;
    const z1 = CZ + halfZ;

    for (let x = x0; x <= x1; x += 1) {
      for (let z = z0; z <= z1; z += 1) {
        // Chamfer outer rear corners for organic lute-back taper
        if (x === x1 && (z === z0 || z === z1) && halfZ >= 4) continue;
        // Hollow interior acoustic chamber
        const isShell = x <= x0 + 1 || x >= x1 - 1 || z <= z0 + 1 || z >= z1 - 1 || y <= 6 || y >= 78;
        if (!isShell) continue;

        let col;
        if (x <= x0 + 1) {
          // Front honey-willow soundboard with central dark string-rib
          if (Math.abs(z - CZ) <= 1) col = PAL.ribDark;
          else col = (y >> 2) % 2 === 0 ? PAL.soundboardLight : PAL.soundboardMid;
        } else {
          // Staved dark willow resonance back
          col = (z + (y >> 3)) % 2 === 0 ? PAL.willowMid : PAL.willowDeep;
        }
        setSafe(g, x, y, z, col, 'timber_oak');
      }
    }

    // Brass string-anchor eyelet stud along front soundboard rib every 9 voxels
    if (y >= 14 && y <= 70 && (y - 14) % 9 === 0) {
      boxSafe(g, x0 - 1, y, CZ - 1, x0, y + 1, CZ + 1, PAL.brassBright, 'forged_metal');
    }
  }

  // Carve 3 circular resonance soundholes into rear staved back (y = 24, 44, 62)
  for (const [sy, sr] of [[24, 3], [44, 2.5], [62, 2]]) {
    const sx = Math.round(soundboxX(sy)) + 3;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if (Math.hypot(dy, dz) <= sr) {
          g.clear(sx, sy + dy, CZ + dz);
          g.clear(sx + 1, sy + dy, CZ + dz);
          g.clear(sx + 2, sy + dy, CZ + dz);
        }
      }
    }
  }

  // Carved brass-and-willow shoulder knee joint cap at top of soundbox (y = 77..84)
  boxSafe(g, 50, 77, CZ - 4, 57, 83, CZ + 4, PAL.willowWarm, 'timber_oak');
  boxSafe(g, 51, 78, CZ - 4, 56, 82, CZ + 4, PAL.brassMid, 'forged_metal');
  boxSafe(g, 53, 79, CZ - 2, 56, 81, CZ + 2, PAL.runeMid, 'emissive_rune');
}

function buildCurvedWillowForepillar(g) {
  for (let y = 4; y <= 115; y += 1) {
    const px = pillarX(y);
    const t = (y - 4) / 111;
    const halfX = t < 0.15 || t > 0.85 ? 2.6 : 2.2;
    const halfZ = t < 0.15 || t > 0.85 ? 2.6 : 2.2;
    const x0 = Math.round(px - halfX);
    const x1 = Math.round(px + halfX);
    const z0 = Math.round(CZ - halfZ);
    const z1 = Math.round(CZ + halfZ);

    const isLeatherGrip = y >= 42 && y <= 62;
    const isSilverBand = (y >= 39 && y <= 41) || (y >= 63 && y <= 65) || (y >= 104 && y <= 106);

    for (let x = x0; x <= x1; x += 1) {
      for (let z = z0; z <= z1; z += 1) {
        if ((x === x0 || x === x1) && (z === z0 || z === z1)) continue;
        if (isSilverBand) {
          setSafe(g, x, y, z, y % 2 === 0 ? PAL.silverBright : PAL.brassMid, 'forged_metal');
        } else if (isLeatherGrip) {
          const stitch = (y + z) % 4 === 0;
          setSafe(g, x, y, z, stitch ? PAL.leatherStitch : PAL.leatherEmerald, 'leather_dark');
        } else {
          const col = x === x0 ? PAL.willowWarm : (y >> 2) % 3 === 0 ? PAL.willowMid : PAL.willowDeep;
          setSafe(g, x, y, z, col, 'timber_oak');
        }
      }
    }

    // Spiraling silver willow-leaf relief along outer pillar edge
    if (y >= 14 && y <= 102 && !isLeatherGrip && (y % 6) < 3) {
      const leafZ = CZ + ((y % 12) < 6 ? -2 : 2);
      boxSafe(g, x0 - 1, y, leafZ, x0, y + 1, leafZ, PAL.silverBright, 'forged_metal');
    }
  }

  // Sculpted crescent silver-and-willow crown finial cradling glowing emerald spirit gem (y = 110..119)
  const topX = Math.round(pillarX(114));
  boxSafe(g, topX - 3, 111, CZ - 3, topX + 4, 118, CZ + 3, PAL.willowWarm, 'timber_oak');
  boxSafe(g, topX - 4, 113, CZ - 2, topX + 3, 119, CZ + 2, PAL.silverMid, 'forged_metal');
  boxSafe(g, topX - 3, 118, CZ - 1, topX + 2, 119, CZ + 1, PAL.silverBright, 'forged_metal');
  // Thick 3x3x3 inlaid emerald spirit stone glowing from the crown scroll (`emissive_rune`)
  boxSafe(g, topX - 2, 113, CZ - 2, topX + 1, 116, CZ + 2, PAL.runeMid, 'emissive_rune');
  boxSafe(g, topX - 1, 114, CZ - 1, topX, 115, CZ + 1, PAL.runeBright, 'emissive_rune');
}

function buildHarmonicCurveNeck(g) {
  for (let x = 16; x <= 55; x += 1) {
    const cy = neckY(x);
    const t = (x - 16) / 39;
    const halfY = Math.round(3.4 - t * 0.7);
    const halfZ = Math.round(2.5 - t * 0.4);
    const y0 = Math.round(cy - halfY);
    const y1 = Math.round(cy + halfY);
    const z0 = CZ - halfZ;
    const z1 = CZ + halfZ;

    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        if ((y === y0 || y === y1) && (z === z0 || z === z1)) continue;
        let col;
        if (y === y1) col = PAL.vineGreenMid; // living-willow vine ridge along neck crest
        else if (y === y1 - 1 && (x >> 1) % 2 === 0) col = PAL.vineGreenDark;
        else col = (x >> 2) % 2 === 0 ? PAL.willowWarm : PAL.willowMid;
        setSafe(g, x, y, z, col, 'timber_oak');
      }
    }

    // Forged-silver vine scroll inlay along upper harmonic neck edge
    if (x >= 20 && x <= 50 && x % 5 === 0) {
      boxSafe(g, x, y1, CZ - 1, x + 2, y1 + 1, CZ + 1, PAL.silverBright, 'forged_metal');
    }

    // Glowing emerald rune node embedded in the harmonic curve mid-arch (`emissive_rune`)
    if (x >= 32 && x <= 37) {
      boxSafe(g, x, Math.round(cy) - 1, z0, x, Math.round(cy) + 1, z1, x >= 34 && x <= 35 ? PAL.runeBright : PAL.runeMid, 'emissive_rune');
    }
  }
}

function buildTuningPegsAndStrings(g) {
  // 7 crisp vertical harp strings spaced by 5 voxels (2x2 cross-section -> 100% LOD1-safe!)
  const stringXs = [19, 24, 29, 34, 39, 44, 49];
  for (let i = 0; i < stringXs.length; i += 1) {
    const sx = stringXs[i];
    const topY = Math.round(neckY(sx));
    // Find soundbox top/front contact Y where soundboxX(y) ~ sx
    // soundboxX(y) = 22 + ((y - 4) / 76) * 32 => y = 4 + ((sx - 22) / 32) * 76
    const botY = Math.max(6, Math.round(4 + ((sx - 21) / 32) * 76));

    // Traditional harp color-coded strings: gold for C/F octaves, bright silver for others
    const isGoldString = i === 0 || i === 3 || i === 6;
    const strCol = isGoldString ? PAL.stringGold : PAL.stringSilver;

    // 2x2 continuous vertical string
    boxSafe(g, sx, botY, CZ - 1, sx + 1, topY - 2, CZ, strCol, 'forged_metal');

    // Brass & silver tuning peg projecting cleanly from both sides of harmonic neck
    boxSafe(g, sx, topY - 1, CZ - 4, sx + 1, topY + 1, CZ + 4, i % 2 === 0 ? PAL.brassBright : PAL.silverBright, 'forged_metal');
    boxSafe(g, sx, topY, CZ - 5, sx + 1, topY, CZ - 4, PAL.brassDeep, 'forged_metal');
    boxSafe(g, sx, topY, CZ + 4, sx + 1, topY, CZ + 5, PAL.brassDeep, 'forged_metal');
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : ITEM_ID;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildFootAndSoundbox(g);
  buildCurvedWillowForepillar(g);
  buildHarmonicCurveNeck(g);
  buildTuningPegsAndStrings(g);

  return finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '翠枝垂柳竖琴',
  nameZh: '翠枝垂柳竖琴',
  nameEn: 'Emeraldbough Willow Harp',
  category: 'musical_instrument',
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
    if (!k || k === '1') return defaultPreset;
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
