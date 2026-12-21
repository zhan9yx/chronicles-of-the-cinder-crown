/**
 * c11_col_island_cocoshell_lute — 海岛椰壳鲁特琴 (Island Cocoshell Lute)
 * Phase 3 Wave P3A25 (neon04) Part B portable string instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m handheld scale (VS = 0.007m, ~0.63m total length) with zero welded stand/base
 * - Polished dark-brown fibrous coconut-shell domed resonator bowl grounded flush at Y = 0
 * - Honey-blonde acacia wood soundboard with iridescent mother-of-pearl purfling, rosewood bridge,
 *   and a genuine g.clear() wave-carved openwork sound-hole revealing the hollow resonator chamber
 * - Rosewood fingerboard inlaid with mother-of-pearl frets (iridescent_scale), 4 taut bronze-gold
 *   strings (metallic_forged), and a carved sea-shell peghead with 4 pearl tuning pegs
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.007;
const W = 40;
const H = 94;
const D = 22;

const CX = 20;
const FRONT_Z = 13;

export const id = 'c11_col_island_cocoshell_lute';
export const entryId = id;

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.245, 0.63, 0.091]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'lute',
      'string',
      'collectible',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
    ]),
  }),
});

const PALETTE = Object.freeze({
  cocoDeep: 0x24130b,
  cocoDark: 0x381e12,
  cocoMid: 0x522d1b,
  cocoWarm: 0x6b3d25,
  acaciaDark: 0xae7f46,
  acaciaMid: 0xc99c62,
  acaciaLight: 0xdfb880,
  acaciaCream: 0xecd09f,
  rosewoodDark: 0x361c14,
  rosewoodMid: 0x522d20,
  cavityDark: 0x170e09,
  pearlCyan: 0xd8f5f8,
  pearlMint: 0xb6e6df,
  pearlLilac: 0xe6d6f0,
  pearlCream: 0xf7f0dc,
  bronzeAged: 0x9c7428,
  bronzeGold: 0xdcb04c,
  bronzeBright: 0xf5d67a,
});

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
  g.set(ix, iy, iz, color, mat);
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.set(x, y, z, color, mat);
      }
    }
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
  g.clear(ix, iy, iz);
}

function pickPearl(x, y) {
  const k = ((x * 3 + y * 5) % 4 + 4) % 4;
  if (k === 0) return PALETTE.pearlCyan;
  if (k === 1) return PALETTE.pearlMint;
  if (k === 2) return PALETTE.pearlLilac;
  return PALETTE.pearlCream;
}

function buildCocoshellLuteVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Polished Dark-Brown Coconut-Shell Resonator Belly & Acacia Soundboard (Y: 0..42)
  const bodyCy = 20;
  const bodyRy = 20.5;
  const bodyRx = 16.5;
  const bowlDepth = 10.5; // domes deeply toward -Z (FRONT_Z - bowlDepth = 2.5)

  for (let y = 0; y <= 42; y++) {
    const ny = (y - bodyCy) / bodyRy; // -1..+1
    if (Math.abs(ny) > 1.02) continue;
    // Slightly pear-shaped lute silhouette: fuller bottom belly, gently tapering toward neck heel
    const pearScale = ny > 0 ? 1.0 - ny * 0.24 : 1.0 + Math.sin((ny + 1) * Math.PI * 0.5) * 0.04;
    const effRx = bodyRx * pearScale;

    for (let x = 2; x <= W - 3; x++) {
      const dx = x - CX;
      const nx = dx / effRx;
      const r2 = nx * nx + ny * ny;
      if (r2 > 1.0) continue;

      const domeZ = Math.sqrt(Math.max(0, 1.0 - r2)) * bowlDepth;
      const backZ = Math.round(FRONT_Z - domeZ);

      // 1a. Domed polished dark-brown coconut-shell back shell (2-3 vx thick, hollow interior!)
      for (let z = backZ; z <= FRONT_Z - 1; z++) {
        const isShellWall = (z <= backZ + 2) || r2 >= 0.78;
        if (isShellWall) {
          // Natural longitudinal coconut fiber grain
          const fiber = ((Math.round(nx * 14) + y * 2) % 7 + 7) % 7;
          const col = z === backZ && fiber === 0
            ? PALETTE.cocoWarm
            : fiber <= 2
              ? PALETTE.cocoMid
              : z <= backZ + 1
                ? PALETTE.cocoDark
                : PALETTE.cocoDeep;
          setSafe(g, x, y, z, col, 'wood');
        } else if (z === backZ + 3) {
          // Dark interior cavity liner visible through the wave sound-hole
          setSafe(g, x, y, z, PALETTE.cavityDark, 'wood');
        }
      }

      // 1b. Honey-Blonde Acacia Soundboard Face (Z = FRONT_Z)
      const isOuterBinding = r2 >= 0.88;
      const isPearlPurfling = r2 >= 0.77 && r2 < 0.88;
      if (isOuterBinding) {
        setSafe(g, x, y, FRONT_Z, PALETTE.cocoDark, 'wood');
      } else if (isPearlPurfling) {
        setSafe(g, x, y, FRONT_Z, pickPearl(x, y), 'iridescent_scale');
      } else {
        // Warm golden acacia grain running vertically
        const grain = ((x * 2 + (y >> 2)) % 5 + 5) % 5;
        const col = grain === 0
          ? PALETTE.acaciaCream
          : grain <= 2
            ? PALETTE.acaciaLight
            : grain === 3
              ? PALETTE.acaciaMid
              : PALETTE.acaciaDark;
        setSafe(g, x, y, FRONT_Z, col, 'wood');
      }
    }
  }

  // 2. Wave-Carved Openwork Sound-Hole with Iridescent Rosette (centered at CX, Y = 25, Z = FRONT_Z)
  const holeCy = 25;
  for (let y = holeCy - 7; y <= holeCy + 7; y++) {
    const dy = y - holeCy;
    for (let x = CX - 7; x <= CX + 7; x++) {
      const dx = x - CX;
      const r = Math.hypot(dx, dy);
      if (r >= 5.0 && r <= 6.8) {
        // Shimmering mother-of-pearl circular rosette border
        setSafe(g, x, y, FRONT_Z, pickPearl(x, y), 'iridescent_scale');
      } else if (r < 5.0) {
        // Carved ocean-wave fretwork curl sweeping across the lower-right of the sound-hole;
        // everywhere else inside r < 5.0 is genuinely hollowed via g.clear()!
        const waveLine = Math.sin((dx + 2) * 0.55) * 1.9 - 1.3;
        const isWaveCurl = !coarse && Math.abs(dy - waveLine) <= 0.75 && dx >= -4 && dx <= 4;
        if (isWaveCurl) {
          setSafe(g, x, y, FRONT_Z, PALETTE.acaciaCream, 'wood');
        } else {
          // Real hollowed sound-hole opening into the dark coconut-shell resonator chamber
          clearSafe(g, x, y, FRONT_Z);
          clearSafe(g, x, y, FRONT_Z - 1);
          clearSafe(g, x, y, FRONT_Z - 2);
        }
      }
    }
  }

  // 3. Rosewood Tie-Bridge & Mother-of-Pearl Saddle on Lower Soundboard (Y: 10..13, Z: FRONT_Z + 1)
  setBox(g, CX - 6, 10, FRONT_Z + 1, CX + 6, 13, FRONT_Z + 1, PALETTE.rosewoodDark, 'wood');
  setBox(g, CX - 5, 11, FRONT_Z + 1, CX + 5, 12, FRONT_Z + 1, PALETTE.rosewoodMid, 'wood');
  // Mother-of-pearl saddle strip & wing inlays
  setBox(g, CX - 4, 12, FRONT_Z + 2, CX + 4, 12, FRONT_Z + 2, PALETTE.pearlCream, 'iridescent_scale');
  setSafe(g, CX - 5, 11, FRONT_Z + 1, PALETTE.pearlCyan, 'iridescent_scale');
  setSafe(g, CX + 5, 11, FRONT_Z + 1, PALETTE.pearlCyan, 'iridescent_scale');

  // 4. Tropical Hardwood Neck & Mother-of-Pearl Inlaid Rosewood Fingerboard (Y: 38..76)
  for (let y = 38; y <= 76; y++) {
    const t = (y - 38) / 38; // 0 at body heel, 1 at nut
    const halfW = Math.round(3.2 - t * 0.9); // 3 vx -> 2 vx
    // Rounded hardwood neck back (Z: 9..12)
    for (let dx = -halfW; dx <= halfW; dx++) {
      for (let z = 9; z <= FRONT_Z - 1; z++) {
        if (Math.abs(dx) === halfW && z === 9) continue;
        const col = z === 9 ? PALETTE.cocoDark : dx < 0 ? PALETTE.cocoMid : PALETTE.cocoWarm;
        setSafe(g, CX + dx, y, z, col, 'wood');
      }
      // Rosewood fingerboard front (Z: FRONT_Z..FRONT_Z+1)
      const isFretWire = y >= 43 && y <= 73 && (y - 43) % 5 === 0;
      const isPearlInlay = (y === 46 || y === 56 || y === 66) && Math.abs(dx) <= 1;
      if (isFretWire) {
        setSafe(g, CX + dx, y, FRONT_Z + 1, PALETTE.bronzeGold, 'metallic_forged');
      } else if (isPearlInlay) {
        setSafe(g, CX + dx, y, FRONT_Z + 1, pickPearl(CX + dx, y), 'iridescent_scale');
      } else {
        setSafe(g, CX + dx, y, FRONT_Z, PALETTE.rosewoodDark, 'wood');
        setSafe(g, CX + dx, y, FRONT_Z + 1, Math.abs(dx) === halfW ? PALETTE.rosewoodDark : PALETTE.rosewoodMid, 'wood');
      }
    }
  }
  // Mother-of-pearl nut bar at top of fingerboard (Y: 75..76)
  setBox(g, CX - 2, 75, FRONT_Z + 1, CX + 2, 76, FRONT_Z + 2, PALETTE.pearlCream, 'iridescent_scale');

  // 5. Carved Sea-Shell Peghead & 4 Mother-of-Pearl Tuning Pegs (Y: 76..89)
  for (let y = 76; y <= 89; y++) {
    const t = (y - 76) / 13; // 0 at nut, 1 at scalloped shell tip
    // Gently angled-back lute headstock (Z shifts back by 2 vx)
    const hz = Math.round(FRONT_Z - 1 - t * 2.2);
    // Scalloped sea-shell fan contour widening near top then rounding gracefully
    const halfW = t < 0.72
      ? 2.6 + (t / 0.72) * 2.6
      : Math.max(1.2, 5.2 * Math.cos(((t - 0.72) / 0.28) * (Math.PI / 2)));
    const maxDx = Math.ceil(halfW);
    for (let dx = -maxDx; dx <= maxDx; dx++) {
      if (Math.abs(dx) > halfW + 0.15) continue;
      const isShellCrest = y >= 84 || Math.abs(dx) >= halfW - 0.9;
      if (isShellCrest) {
        // Carved iridescent sea-shell headstock crest & scalloped inlay
        setSafe(g, CX + dx, y, hz + 1, pickPearl(CX + dx, y), 'iridescent_scale');
        setSafe(g, CX + dx, y, hz, PALETTE.rosewoodDark, 'wood');
      } else {
        setSafe(g, CX + dx, y, hz + 1, PALETTE.acaciaMid, 'wood');
        setSafe(g, CX + dx, y, hz, PALETTE.cocoDark, 'wood');
        setSafe(g, CX + dx, y, hz - 1, PALETTE.cocoDeep, 'wood');
      }
    }
  }
  // 4 Protruding Tuning Pegs (2 left, 2 right at Y = 79 and Y = 84) with brass shafts & pearl buttons
  for (const py of [79, 84]) {
    const hz = Math.round(FRONT_Z - 1 - ((py - 76) / 13) * 2.2);
    for (const sgn of [-1, 1]) {
      const baseX = CX + sgn * 4;
      // Brass tuning shaft
      setSafe(g, baseX, py, hz, PALETTE.bronzeGold, 'metallic_forged');
      setSafe(g, baseX + sgn, py, hz, PALETTE.bronzeBright, 'metallic_forged');
      // Scalloped mother-of-pearl tuning button (2x2 for LOD1 visibility)
      setBox(g, baseX + sgn * 2, py - 1, hz - 1, baseX + sgn * 3, py + 1, hz + 1, pickPearl(baseX, py), 'iridescent_scale');
    }
  }

  // 6. Four Taut Bronze-Gold Lute Strings (Y: 12..84, proud of soundboard & fretboard at Z = FRONT_Z + 2)
  const stringXs = [CX - 2, CX - 1, CX + 1, CX + 2];
  for (let si = 0; si < stringXs.length; si++) {
    const sx = stringXs[si];
    const topY = si === 0 || si === 3 ? 79 : 84;
    for (let y = 12; y <= topY; y++) {
      const sz = y <= 75 ? FRONT_Z + 2 : Math.round(FRONT_Z + 1 - ((y - 75) / 14) * 2.2);
      const col = (si === 1 || si === 2) ? PALETTE.bronzeBright : PALETTE.bronzeGold;
      setSafe(g, sx, y, sz, col, 'metallic_forged');
    }
  }

  return g;
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = buildCocoshellLuteVoxels(lod);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    atomicSpec,
    groundOffsetY: 0,
  });

  alignBuffersGroundZero(handle);

  handle.atomicSpec = atomicSpec;
  handle.spec = spec;
  return handle;
}

export const spec = Object.freeze({
  id: 'c11_col_island_cocoshell_lute',
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'scale') {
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
