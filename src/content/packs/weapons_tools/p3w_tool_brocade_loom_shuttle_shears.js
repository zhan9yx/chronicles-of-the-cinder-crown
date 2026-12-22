/**
 * @file src/content/packs/weapons_tools/p3w_tool_brocade_loom_shuttle_shears.js
 * Phase 3 Wave P3A14 (Part B Portable Tool - AtomicSpec v1 item):
 * `c2_wep_tool_brocade_loom_shuttle_shears` (织锦梭子与裁布剪 / Brocade Loom Shuttle & Tailor Shears).
 *
 * High-detail Skill 06 & 13 craft (0.005m voxel scale, tabletop artisan pair):
 * - Streamlined boat-shaped rosewood brocade loom shuttle with tapered forged-brass tips,
 *   hollowed bobbin well, steel spindle, and crimson-and-gold wound silk pirn.
 * - Overlapping gilt-brass ornate-handled tempered-steel tailor shears with raised brass
 *   pivot screw, beveled cutting edges, hollow finger/thumb bows, and crimson silk tassel.
 * - Zero bulky pedestal or stand; both tools rest directly at y = 0 (groundOffsetY = 0).
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_wep_tool_brocade_loom_shuttle_shears';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.005; // <= 0.008m fine artisan tool detail standard
const DIM_X = 88;
const DIM_Y = 24;
const DIM_Z = 58;
const CX = 44;
const CZ = 29;

// Positive bounding box in meters (verified against built geometry)
const SIZE_M = Object.freeze([0.4, 0.065, 0.215]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'tailor_tool',
      'crafting_tool',
      'shears',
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
  rosewoodDeep: 0x451a19,
  rosewoodMid: 0x692925,
  rosewoodWarm: 0x8a3a32,
  rosewoodHighlight: 0xa64d42,
  silkCrimsonDeep: 0x9c1e24,
  silkCrimsonBright: 0xc92c32,
  silkGoldMid: 0xe3b142,
  silkGoldBright: 0xf7d674,
  ivoryEyelet: 0xebe4d1,
  brassDeep: 0x916923,
  brassMid: 0xcfa03e,
  brassBright: 0xebd06c,
  steelDark: 0x525c69,
  steelMid: 0x8c98a8,
  steelBright: 0xc4d0de,
  steelEdge: 0xe6eff7,
});

function setSafe(g, x, y, z, col, mat = 'timber_walnut') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'timber_walnut') {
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
 * 1. Streamlined rosewood brocade loom shuttle with brass tips & crimson-gold silk bobbin.
 *    Centered along z = 16, spanning x = 4..83, resting flush on y = 0.
 */
function buildRosewoodLoomShuttle(g) {
  const scx = 43.5;
  const scz = 16;
  const halfLen = 39.5;

  // Outer boat-shaped rosewood body with tapered brass points
  for (let x = 4; x <= 83; x += 1) {
    const u = (x - scx) / halfLen; // [-1, 1]
    const au = Math.abs(u);
    const halfZ = Math.max(1, Math.round(8.2 * (1 - au * au)));
    const topY = Math.max(3, Math.round(12.5 * (1 - au * au * 0.62)));
    const isBrassTip = x <= 14 || x >= 73;

    for (let z = scz - halfZ; z <= scz + halfZ; z += 1) {
      const dz = Math.abs(z - scz);
      for (let y = 0; y <= topY; y += 1) {
        // Gentle boat-keel bevel on bottom & upper gunwale edges
        if (y === 0 && dz === halfZ && halfZ >= 4) continue;
        if (y === topY && dz === halfZ && halfZ >= 4) continue;

        if (isBrassTip) {
          const isTipHighlight = y >= topY - 1 || x <= 7 || x >= 80;
          const col = isTipHighlight ? PAL.brassBright : y <= 2 ? PAL.brassDeep : PAL.brassMid;
          setSafe(g, x, y, z, col, 'forged_metal');
        } else {
          const grain = (x + y * 2) % 7 === 0;
          let col;
          if (y >= topY - 1) col = PAL.rosewoodHighlight;
          else if (grain) col = PAL.rosewoodWarm;
          else col = (y >> 1) % 2 === 0 ? PAL.rosewoodMid : PAL.rosewoodDeep;
          setSafe(g, x, y, z, col, 'timber_walnut');
        }
      }
    }
  }

  // Carve hollow central bobbin well inside the rosewood shuttle (x = 21..66, y = 3..14, z = 12..20)
  g.clearBox(21, 3, scz - 4, 66, 14, scz + 4);
  // Subtle brass collar rings framing the inner ends of the bobbin well
  boxSafe(g, 19, 3, scz - 5, 20, 12, scz + 5, PAL.brassMid, 'forged_metal');
  boxSafe(g, 67, 3, scz - 5, 68, 12, scz + 5, PAL.brassMid, 'forged_metal');

  // Polished steel spindle rod spanning the hollowed well
  boxSafe(g, 20, 7, scz - 1, 67, 8, scz + 1, PAL.steelBright, 'forged_metal');

  // Wound crimson & spun-gold brocade silk pirn (bobbin) mounted on the steel spindle (x = 25..62)
  for (let x = 25; x <= 62; x += 1) {
    const bu = (x - scx) / 18.5;
    const rad = 2.0 + 2.6 * Math.sqrt(Math.max(0, 1 - bu * bu * 0.72));
    const isGoldBand = Math.abs(x - 32) <= 2 || Math.abs(x - 43.5) <= 2.5 || Math.abs(x - 55) <= 2;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (Math.hypot(dy, dz) <= rad) {
          let col;
          if (isGoldBand) {
            col = (x + dy) % 2 === 0 ? PAL.silkGoldBright : PAL.silkGoldMid;
          } else {
            col = (x + dz) % 3 === 0 ? PAL.silkCrimsonBright : PAL.silkCrimsonDeep;
          }
          setSafe(g, x, 8 + dy, scz + dz, col, 'cloth_silk');
        }
      }
    }
  }

  // Porcelain & brass thread-guide eyelet on front gunwale + trailing golden silk strand
  boxSafe(g, 42, 7, scz + 7, 45, 10, scz + 8, PAL.brassBright, 'forged_metal');
  boxSafe(g, 43, 8, scz + 8, 44, 9, scz + 8, PAL.ivoryEyelet, 'bone_antler');
  // Delicate golden silk thread trailing from eyelet onto tabletop
  boxSafe(g, 43, 0, scz + 9, 45, 1, scz + 13, PAL.silkGoldBright, 'cloth_silk');
  boxSafe(g, 45, 0, scz + 12, 49, 1, scz + 14, PAL.silkGoldMid, 'cloth_silk');
}

/**
 * 2. Overlapping ornate gilt-brass & tempered-steel tailor shears resting beside the shuttle.
 *    Pivot at (46, 36); blades angle rightward (x = 46..82); ornate brass bows leftward (x = 12..46).
 */
function buildGiltTailorShears(g) {
  const px = 46;
  const pz = 36;

  // Lower tempered-steel shear blade (y = 0..2, angling slightly toward -Z to x = 80, z = 29)
  for (let s = 0; s <= 35; s += 1) {
    const t = s / 35;
    const x = px + s;
    const zCenter = pz - t * 6.5;
    const halfW = Math.max(1, Math.round(3.6 * (1 - t * 0.72)));
    for (let dz = -halfW; dz <= halfW; dz += 1) {
      const z = Math.round(zCenter + dz);
      const isBevelEdge = dz === halfW;
      const isSpine = dz === -halfW;
      const col = isBevelEdge ? PAL.steelEdge : isSpine ? PAL.steelDark : PAL.steelMid;
      boxSafe(g, x, 0, z, x, 2, z, col, 'forged_metal');
    }
  }

  // Upper tempered-steel shear blade (y = 3..5, slightly open toward +Z to x = 82, z = 43)
  for (let s = 0; s <= 36; s += 1) {
    const t = s / 36;
    const x = px + s;
    const zCenter = pz + t * 7.2;
    const halfW = Math.max(1, Math.round(3.6 * (1 - t * 0.72)));
    for (let dz = -halfW; dz <= halfW; dz += 1) {
      const z = Math.round(zCenter + dz);
      const isBevelEdge = dz === -halfW;
      const isSpine = dz === halfW;
      const col = isBevelEdge ? PAL.steelEdge : isSpine ? PAL.steelDark : PAL.steelBright;
      boxSafe(g, x, 3, z, x, 5, z, col, 'forged_metal');
    }
  }

  // Ornate chased-brass pivot boss & domed screw head (x = 43..49, z = 33..39, y = 0..8)
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 3.2) {
        const topY = d <= 1.6 ? 8 : 7;
        const col = d <= 1.6 ? PAL.brassBright : PAL.brassMid;
        boxSafe(g, px + dx, 0, pz + dz, px + dx, topY, pz + dz, col, 'forged_metal');
      }
    }
  }

  // Gilt-brass shanks extending leftward from pivot to the two asymmetrical finger bows
  // Upper thumb-bow shank (y = 3..6, angling toward -Z)
  for (let s = 0; s <= 15; s += 1) {
    const t = s / 15;
    const x = px - s;
    const z = Math.round(pz - t * 4.5);
    boxSafe(g, x, 2, z - 2, x, 5, z + 1, s % 4 === 0 ? PAL.brassBright : PAL.brassMid, 'forged_metal');
  }
  // Lower multi-finger bow shank (y = 0..3, angling toward +Z)
  for (let s = 0; s <= 16; s += 1) {
    const t = s / 16;
    const x = px - s;
    const z = Math.round(pz + t * 5.5);
    boxSafe(g, x, 0, z - 1, x, 3, z + 2, s % 4 === 0 ? PAL.brassBright : PAL.brassDeep, 'forged_metal');
  }

  // Circular upper gilt-brass thumb bow (center x = 25, z = 29, outerR = 6.6, innerR = 3.6, y = 0..5)
  const ux = 25;
  const uz = 29;
  for (let x = ux - 7; x <= ux + 7; x += 1) {
    for (let z = uz - 7; z <= uz + 7; z += 1) {
      const d = Math.hypot(x - ux, z - uz);
      if (d >= 3.6 && d <= 6.8) {
        const col = d > 5.4 ? PAL.brassBright : PAL.brassMid;
        boxSafe(g, x, 0, z, x, 4, z, col, 'forged_metal');
      }
    }
  }
  // Ornate filigree thumb-rest spur on outer rim
  boxSafe(g, ux - 9, 1, uz - 2, ux - 6, 4, uz + 1, PAL.brassBright, 'forged_metal');

  // Larger oval lower gilt-brass multi-finger bow (center x = 22, z = 44, rx = 10.5, rz = 6.8, y = 0..4)
  const lx = 22;
  const lz = 44;
  for (let x = lx - 11; x <= lx + 11; x += 1) {
    for (let z = lz - 7; z <= lz + 7; z += 1) {
      const dn = Math.hypot((x - lx) / 10.5, (z - lz) / 6.8);
      if (dn >= 0.56 && dn <= 1.0) {
        const col = dn > 0.84 ? PAL.brassBright : PAL.brassMid;
        boxSafe(g, x, 0, z, x, 4, z, col, 'forged_metal');
      }
    }
  }
  // Sculpted brass scrollwork tail on rear of lower bow
  boxSafe(g, lx - 13, 0, lz - 2, lx - 10, 3, lz + 2, PAL.brassDeep, 'forged_metal');
  boxSafe(g, lx - 14, 1, lz - 1, lx - 12, 3, lz + 1, PAL.brassBright, 'forged_metal');

  // Crimson & gold brocade silk tassel tied to the upper thumb bow (resting on tabletop y = 0..3)
  boxSafe(g, 13, 1, 27, 17, 3, 30, PAL.silkGoldBright, 'cloth_silk');
  boxSafe(g, 8, 0, 26, 13, 2, 31, PAL.silkCrimsonBright, 'cloth_silk');
  boxSafe(g, 6, 0, 27, 9, 1, 30, PAL.silkCrimsonDeep, 'cloth_silk');
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : ITEM_ID;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildRosewoodLoomShuttle(g);
  buildGiltTailorShears(g);

  return finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '织锦梭子与裁布剪',
  nameZh: '织锦梭子与裁布剪',
  nameEn: 'Brocade Loom Shuttle and Tailor Shears',
  category: 'tool',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'metal') {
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
export const kineticParts = Object.freeze([]);
