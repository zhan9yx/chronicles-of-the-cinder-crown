/**
 * c2_wep_tool_dungeon_chef_butcher_cleaver — 地下城主厨斩骨厚切刀 (Dungeon Chef Butcher Cleaver)
 * Phase 3 Wave P3A14 (neon04) Part B portable culinary tool / weapon (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.006m, ~0.42m total length) with zero welded stand/base
 * - Heavy hammered black-forged (kurouchi) steel cleaver blade in metallic_forged with reinforced
 *   spine, tsuchime hammered dimples, bright honed silver bevel edge, and g.clear() hanging hole
 * - Full-tang contoured dark mahogany handle scales locked with three through-tang brass rivets
 *   and a forged steel-and-brass bolster collar
 * - Top-level static AtomicSpec v1 item (tags + display/surface/cargo mounts) validated by readAtomicSpec
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.006;
const W = 30;
const H = 74;
const D = 12;

const CX = 15;
const CZ = 6;

export const entryId = 'c2_wep_tool_dungeon_chef_butcher_cleaver';

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.126, 0.42, 0.036]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'cooking_tool',
      'cleaver',
      'forged_blade',
      'weapon',
      'small_prop',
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
  forgeBlack: 0x22262c,
  forgeCharcoal: 0x2f353d,
  forgeScale: 0x3e4650,
  forgeDimple: 0x525b66,
  steelMid: 0x7b8793,
  steelPolish: 0xaab7c4,
  steelBevel: 0xd6e0ea,
  steelEdge: 0xf1f6fb,
  brassDeep: 0x7a571d,
  brassMid: 0xcf9b3a,
  brassBright: 0xf1cc68,
  mahoganyDeep: 0x341711,
  mahoganyMid: 0x52251c,
  mahoganyWarm: 0x6f3528,
  mahoganyGrain: 0x824232,
});

function hash2(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) & 255;
}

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

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function buildCleaverVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Full-Tang Contoured Dark Mahogany Handle & Three Brass Rivets (Y: 0..27, grounded at Y = 0)
  // Handle sits aligned along the blade spine axis (center X ~ 9..10) for true cleaver ergonomics
  // Pommel butt steel tang end cap flush at y = 0..1
  setBox(g, 7, 0, CZ - 2, 12, 1, CZ + 1, PALETTE.forgeScale, 'metallic_forged');

  for (let y = 1; y <= 26; y++) {
    const t = (y - 1) / 25;
    // Ergonomic flared pommel hook at base (y=1..6), slim waist (y=10..17), finger-swell near bolster (y=21..26)
    const xMin = y <= 5 ? 6 : 7;
    const xMax = y <= 5 ? 13 : y >= 22 ? 13 : 12;

    for (let x = xMin; x <= xMax; x++) {
      // Exposed full-tang forged steel core along Z = CZ-1..CZ
      const isTangEdge = x === xMin || x === xMax || y === 1;
      setSafe(g, x, y, CZ - 1, isTangEdge ? PALETTE.forgeScale : PALETTE.forgeCharcoal, 'metallic_forged');
      setSafe(g, x, y, CZ, isTangEdge ? PALETTE.forgeScale : PALETTE.forgeCharcoal, 'metallic_forged');

      // Contoured dark mahogany slab scales on both sides (Z = CZ-3..CZ-2 and Z = CZ+1..CZ+2)
      if (!isTangEdge) {
        const isBevelEdge = x === xMin + 1 || x === xMax - 1;
        const grain = ((x * 3 + y) & 3) === 0 ? PALETTE.mahoganyGrain : ((y & 1) ? PALETTE.mahoganyWarm : PALETTE.mahoganyMid);
        const scaleCol = isBevelEdge ? PALETTE.mahoganyDeep : grain;
        setSafe(g, x, y, CZ - 2, scaleCol, 'wood');
        setSafe(g, x, y, CZ + 1, scaleCol, 'wood');
        // Outer rounded palm swell on central slab faces
        if (!isBevelEdge && y >= 2 && y <= 25) {
          setSafe(g, x, y, CZ - 3, grain, 'wood');
          setSafe(g, x, y, CZ + 2, grain, 'wood');
        }
      }
    }
  }

  // Three prominent through-tang brass rivets (2x2 in X,Y so both LOD0 and LOD1 keep them crisp)
  for (const ry of [6, 13, 20]) {
    setBox(g, 9, ry, CZ - 3, 10, ry + 1, CZ + 2, PALETTE.brassMid, 'metallic_forged');
    // Bright polished rivet heads on outer wood faces
    setBox(g, 9, ry, CZ - 3, 10, ry + 1, CZ - 3, PALETTE.brassBright, 'metallic_forged');
    setBox(g, 9, ry, CZ + 2, 10, ry + 1, CZ + 2, PALETTE.brassBright, 'metallic_forged');
  }

  // Forged steel & brass bolster collar uniting handle and blade heel (Y: 25..28)
  setBox(g, 6, 25, CZ - 2, 13, 26, CZ + 1, PALETTE.brassMid, 'metallic_forged');
  setBox(g, 6, 26, CZ - 2, 13, 26, CZ + 1, PALETTE.brassBright, 'metallic_forged');
  setBox(g, 5, 27, CZ - 2, 14, 28, CZ + 1, PALETTE.forgeScale, 'metallic_forged');

  // 2. Heavy Hammered Black-Forged Steel Butcher Cleaver Blade (Y: 28..69, X: 5..25)
  for (let y = 28; y <= 69; y++) {
    const t = (y - 28) / 41; // 0 at heel, 1 at blunt cleaver nose

    // Straight heavy spine along X = 5..6, sweeping gently inward by 1 vx at very top nose
    const spineX = t > 0.90 ? 6 : 5;
    // Broad cleaver cutting edge along +X: recessed choil notch at y=28..29, broad belly X=25, curved tip nose y=62..69
    let edgeX;
    if (y <= 29) {
      edgeX = 14 + (y - 28) * 6;
    } else if (y <= 61) {
      // Slight belly curve peaking near y = 48
      edgeX = 24.4 + Math.sin(((y - 30) / 31) * Math.PI) * 0.9;
    } else {
      // Swept butcher cleaver front nose curving back toward spine
      const u = (y - 61) / 8;
      edgeX = 24.4 - Math.pow(u, 1.55) * 6.5;
    }

    const xEnd = Math.round(edgeX);
    for (let x = spineX; x <= xEnd; x++) {
      const u = (x - spineX) / Math.max(1, xEnd - spineX); // 0 = heavy spine, 1 = razor cutting edge

      // Blade cross-section thickness in Z:
      // Heavy spine (4 vx: CZ-2..CZ+1) -> hammered flat (3 vx: CZ-2..CZ) -> keen honed bevel (2 vx: CZ-1..CZ)
      let zMin;
      let zMax;
      if (u < 0.16) {
        zMin = CZ - 2;
        zMax = CZ + 1;
      } else if (u < 0.72) {
        zMin = CZ - 2;
        zMax = CZ + 1;
      } else {
        // Tapered cutting bevel centered on even-safe Z = CZ-1..CZ
        zMin = CZ - 1;
        zMax = CZ;
      }

      // Color shading: kurouchi black-forged flat -> tsuchime hammered dimples -> bright silver cutting bevel
      let col;
      if (u < 0.12) {
        col = PALETTE.forgeScale;
      } else if (u < 0.56) {
        const h = hash2(x >> 1, y >> 1);
        if (!coarse && h < 52) {
          col = PALETTE.forgeBlack;
        } else if (h < 155) {
          col = PALETTE.forgeCharcoal;
        } else {
          col = PALETTE.forgeScale;
        }
      } else if (u < 0.72) {
        // Hammered tsuchime transition dimples catching forge light
        const dimple = ((x + y) & 3) === 0 || hash2(x >> 1, y >> 1) > 170;
        col = dimple ? PALETTE.forgeDimple : PALETTE.steelMid;
      } else if (u < 0.84) {
        col = PALETTE.steelPolish;
      } else if (u < 0.94) {
        col = PALETTE.steelBevel;
      } else {
        col = PALETTE.steelEdge;
      }

      for (let z = zMin; z <= zMax; z++) {
        // Give hammered flat slight surface relief in LOD0 without creating holes
        const isOuterFace = z === CZ - 2 || z === CZ + 1;
        if (!coarse && u >= 0.16 && u < 0.68 && isOuterFace && hash2(x, y) < 38) {
          continue;
        }
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Punched Hanging Hole near Upper Spine Corner (X: 9..11, Y: 62..64)
  // Bright beveled forged steel rim around the hanging hole
  for (let y = 61; y <= 65; y++) {
    for (let x = 8; x <= 12; x++) {
      const d = Math.hypot(x - 10, y - 63);
      if (d > 1.5 && d <= 2.7) {
        setBox(g, x, y, CZ - 2, x, y, CZ + 1, PALETTE.steelPolish, 'metallic_forged');
      }
    }
  }
  // Real pierced through-hole using clearBox (g.clear)
  clearBox(g, 9, 62, 0, 11, 64, D - 1);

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
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = buildCleaverVoxels(lod);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    atomicSpec,
    groundOffsetY: 0,
  });

  alignBuffersGroundZero(handle);

  handle.atomicSpec = atomicSpec;
  handle.spec = spec;
  return handle;
}

export const spec = Object.freeze({
  id: 'c2_wep_tool_dungeon_chef_butcher_cleaver',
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
