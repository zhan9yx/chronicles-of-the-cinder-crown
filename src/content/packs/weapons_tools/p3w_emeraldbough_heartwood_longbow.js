/**
 * @file src/content/packs/weapons_tools/p3w_emeraldbough_heartwood_longbow.js
 * Phase 3 Wave P3A11 (Part B Portable Weapon - AtomicSpec v1 item):
 * `c2_wep_emeraldbough_heartwood_longbow` (翠枝心木长弓 / Emeraldbough Heartwood Longbow).
 *
 * High-detail Skill 06 & 13 craft (0.008m voxel scale, 1.75m character proportion):
 * - Laminated heartwood, pale sapwood back, and dark horn belly recurve limbs.
 * - Cross-wrapped deerskin leather grip with sculpted silver arrow shelf.
 * - Leaf-vein forged-silver siyah tip overlays, brass limb collars, and inlaid emerald
 *   spirit-vein runes (`emissive_rune`, 2x2 thick for LOD0 & LOD1 clarity).
 * - Continuous 2x2 mithril-silver taut bowstring with wrapped center serving (LOD1 safe).
 * - Zero heavy pedestal or stand; lower tip rests cleanly at y = 0 (groundOffsetY = 0).
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_wep_emeraldbough_heartwood_longbow';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // <= 0.010m portable weapon fine detail standard
const DIM_X = 64;
const DIM_Y = 196;
const DIM_Z = 24;
const CX = 34;
const CZ = 12;

const BOW_TOP_Y = 189;
const MID_Y = BOW_TOP_Y * 0.5;
const STRING_X = 24;

// Exact positive bounding box matching built geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.2, 1.52, 0.064]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'longbow',
      'bow',
      'ranged_weapon',
      'emeraldbough_weapon',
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
  heartwoodDeep: 0x5c371f,
  heartwoodMid: 0x7d4c2a,
  heartwoodWarm: 0x9c6438,
  sapwoodLight: 0xc79a63,
  hornBelly: 0x2e201a,
  mossGrain: 0x3b6944,
  deerLeatherDark: 0x3d2417,
  deerLeatherMid: 0x633c25,
  deerLeatherTan: 0x875636,
  silverDark: 0x7e8a99,
  silverMid: 0xb6c2cf,
  silverBright: 0xdce5f0,
  brassCollar: 0xcfa144,
  brassDeep: 0x997028,
  servingDark: 0x262930,
  runeDeep: 0x16b868,
  runeMid: 0x28e884,
  runeBright: 0x66ffad,
});

function setSafe(g, x, y, z, col, mat = 'matte') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'matte') {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(DIM_X - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(DIM_Y - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(DIM_Z - 1, Math.floor(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  g.box(ax, ay, az, bx, by, bz, col, mat);
}

/**
 * Graceful recurve longbow centerline in X for normalized height u in [-1, 1].
 * Bow faces +X; archer's grip is forward at x ~ 44; limbs sweep back to x ~ 25.5;
 * recurve tips reflex gracefully forward to x ~ 29 at the leaf-vein finials.
 */
function spineX(u) {
  const a = Math.abs(u);
  const gripBulge = Math.exp(-a * a * 38) * 2.2;
  const limbSweep = -22.5 * Math.pow(a, 1.5);
  const recurveTip = a > 0.72 ? 8.5 * Math.pow((a - 0.72) / 0.28, 1.8) : 0;
  return 42.0 + gripBulge + limbSweep + recurveTip;
}

function buildLaminatedRecurveLimbs(g) {
  for (let y = 0; y <= BOW_TOP_Y; y += 1) {
    const u = (y - MID_Y) / MID_Y;
    const a = Math.abs(u);
    const sx = spineX(u);

    // Taper limb cross-section smoothly from sculpted riser to slender recurve tips
    let halfX;
    let halfZ;
    if (a < 0.14) {
      // Sculpted ergonomic riser grip
      halfX = 3.0;
      halfZ = 2.6;
    } else if (a < 0.74) {
      const t = (a - 0.14) / 0.6;
      halfX = 2.8 - t * 0.9;
      halfZ = 2.6 - t * 0.8;
    } else {
      const t = (a - 0.74) / 0.26;
      halfX = 1.9 - t * 0.6;
      halfZ = 1.8 - t * 0.5;
    }

    const x0 = Math.round(sx - halfX);
    const x1 = Math.round(sx + halfX);
    const z0 = Math.round(CZ - halfZ);
    const z1 = Math.round(CZ + halfZ);

    const isTipFinial = y <= 13 || y >= BOW_TOP_Y - 13;
    const isCollar =
      (y >= 46 && y <= 49) ||
      (y >= BOW_TOP_Y - 49 && y <= BOW_TOP_Y - 46) ||
      (y >= 77 && y <= 80) ||
      (y >= 109 && y <= 112);

    for (let x = x0; x <= x1; x += 1) {
      for (let z = z0; z <= z1; z += 1) {
        // Chamfer corners on thicker grip/limb sections for smooth oval cross-section
        const onCorner = (x === x0 || x === x1) && (z === z0 || z === z1);
        if (onCorner && halfX >= 2.2) continue;

        if (isTipFinial) {
          // Leaf-vein forged silver recurve tip overlay
          const isVein = z === CZ || Math.abs(y - 7) === 2 || Math.abs(y - (BOW_TOP_Y - 7)) === 2;
          const isEdge = x === x1 || y <= 2 || y >= BOW_TOP_Y - 2;
          const col = isEdge ? PAL.silverBright : isVein ? PAL.silverMid : PAL.silverDark;
          setSafe(g, x, y, z, col, 'forged_metal');
        } else if (isCollar) {
          // Chased brass & silver limb ferrule collar
          const isMidBand = y === 47 || y === 48 || y === BOW_TOP_Y - 48 || y === BOW_TOP_Y - 47 || y === 78 || y === 79 || y === 110 || y === 111;
          setSafe(g, x, y, z, isMidBand ? PAL.brassCollar : PAL.silverMid, 'forged_metal');
        } else if (y >= 81 && y <= 108) {
          // Cross-wrapped deerskin leather handle
          const wrapDiag = ((y + z * 2) % 6);
          const col = wrapDiag <= 1 ? PAL.deerLeatherDark : wrapDiag <= 3 ? PAL.deerLeatherMid : PAL.deerLeatherTan;
          setSafe(g, x, y, z, col, 'matte');
        } else {
          // Multi-layer laminated heartwood bow limb
          let col;
          if (x === x0) col = PAL.hornBelly; // dark horn compression belly
          else if (x === x1) col = PAL.sapwoodLight; // pale sapwood tension back
          else if ((y >> 2) % 5 === 0 && (z === z0 || z === z1)) col = PAL.mossGrain;
          else col = (y >> 1) % 3 === 0 ? PAL.heartwoodWarm : (x + y) % 2 === 0 ? PAL.heartwoodMid : PAL.heartwoodDeep;
          setSafe(g, x, y, z, col, 'matte');
        }
      }
    }

    // Subtle sculpted silver leaf-vein ribs flanking upper & lower tip transition (y = 14..26 & 163..175)
    if ((y >= 14 && y <= 26) || (y >= BOW_TOP_Y - 26 && y <= BOW_TOP_Y - 14)) {
      const leafOffset = (y % 4) < 2 ? 0 : 1;
      setSafe(g, x1, y, CZ, PAL.silverBright, 'forged_metal');
      setSafe(g, x1 - leafOffset, y, z0, PAL.silverMid, 'forged_metal');
      setSafe(g, x1 - leafOffset, y, z1, PAL.silverMid, 'forged_metal');
    }
  }
}

function buildGripDetailsAndArrowShelf(g) {
  // Sculpted forged-silver arrow rest shelf & leaf guard just above the grip (y = 109..115)
  const shelfX = Math.round(spineX((111 - MID_Y) / MID_Y));
  boxSafe(g, shelfX - 1, 109, CZ - 4, shelfX + 3, 111, CZ - 2, PAL.silverBright, 'forged_metal');
  boxSafe(g, shelfX, 111, CZ - 4, shelfX + 2, 114, CZ - 3, PAL.silverMid, 'forged_metal');
  boxSafe(g, shelfX - 1, 109, CZ + 2, shelfX + 2, 110, CZ + 3, PAL.brassCollar, 'forged_metal');

  // Silver leaf-crest pommel accents framing top & bottom of deerskin grip
  const gTopX = Math.round(spineX((108 - MID_Y) / MID_Y));
  const gBotX = Math.round(spineX((81 - MID_Y) / MID_Y));
  boxSafe(g, gTopX + 2, 106, CZ - 1, gTopX + 4, 111, CZ + 1, PAL.silverBright, 'forged_metal');
  boxSafe(g, gBotX + 2, 78, CZ - 1, gBotX + 4, 83, CZ + 1, PAL.silverBright, 'forged_metal');

  // Central inlaid emerald spirit gem on the forward face of the riser grip (2x4x2 thick for LOD0 & LOD1)
  const midX = Math.round(spineX(0));
  boxSafe(g, midX + 2, 92, CZ - 1, midX + 4, 97, CZ + 1, PAL.brassDeep, 'forged_metal');
  boxSafe(g, midX + 3, 93, CZ - 1, midX + 4, 96, CZ + 1, PAL.runeMid, 'emissive_rune');
  boxSafe(g, midX + 4, 94, CZ, midX + 4, 95, CZ, PAL.runeBright, 'emissive_rune');
}

function buildEmeraldSpiritRunes(g) {
  // Thick (>= 2x2) inlaid emerald spirit-vein runes along upper & lower limbs (survive LOD1 cleanly)
  const runeBands = [
    [28, 38],
    [54, 68],
    [121, 135],
    [151, 161],
  ];
  for (const [y0, y1] of runeBands) {
    for (let y = y0; y <= y1; y += 1) {
      const u = (y - MID_Y) / MID_Y;
      const sx = Math.round(spineX(u));
      const isCore = y >= y0 + 2 && y <= y1 - 2;
      const col = isCore ? PAL.runeBright : PAL.runeMid;
      // Embedded on both side faces (Z- and Z+) and outer back crest (X+)
      boxSafe(g, sx + 1, y, CZ - 1, sx + 2, y, CZ + 1, col, 'emissive_rune');
      setSafe(g, sx, y, CZ - 2, PAL.runeDeep, 'emissive_rune');
      setSafe(g, sx, y, CZ + 2, PAL.runeDeep, 'emissive_rune');
    }
  }
}

function buildTautBowstring(g) {
  // Continuous 2x2 thick mithril-silver taut bowstring from lower tip nock (y = 5) to upper tip nock (y = 184)
  // 2x2 cross-section guarantees zero breaks at LOD1 (2x2x2 downsampling)!
  for (let y = 5; y <= BOW_TOP_Y - 5; y += 1) {
    const isCenterServing = y >= 88 && y <= 102;
    const isNockBead = y === 94 || y === 96;
    let col = PAL.silverBright;
    let mat = 'forged_metal';
    if (isNockBead) {
      col = PAL.brassCollar;
    } else if (isCenterServing) {
      col = PAL.servingDark;
      mat = 'matte';
    }
    boxSafe(g, STRING_X, y, CZ - 1, STRING_X + 1, y, CZ, col, mat);
  }

  // String nock loops seating firmly onto the lower & upper silver siyah tip grooves
  const lowTipX = Math.round(spineX((5 - MID_Y) / MID_Y));
  const highTipX = Math.round(spineX((BOW_TOP_Y - 5 - MID_Y) / MID_Y));
  boxSafe(g, STRING_X, 4, CZ - 1, lowTipX, 7, CZ + 1, PAL.silverMid, 'forged_metal');
  boxSafe(g, STRING_X, BOW_TOP_Y - 7, CZ - 1, highTipX, BOW_TOP_Y - 4, CZ + 1, PAL.silverMid, 'forged_metal');
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : ITEM_ID;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildLaminatedRecurveLimbs(g);
  buildGripDetailsAndArrowShelf(g);
  buildEmeraldSpiritRunes(g);
  buildTautBowstring(g);

  return finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '翠枝心木长弓',
  nameZh: '翠枝心木长弓',
  nameEn: 'Emeraldbough Heartwood Longbow',
  category: 'weapon',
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
