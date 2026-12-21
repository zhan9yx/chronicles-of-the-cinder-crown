/**
 * c11_col_birch_carved_panpipes — 桦木雕花排箫 (Birch Carved Panpipes)
 * Phase 3 Wave P3A23 (neon04) Part B portable woodwind instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m handheld scale (VS = 0.005m, ~0.275m x 0.255m x 0.060m) with zero welded stand/base
 * - 11 graduated silver-birch woodwind pipes arranged in a gentle ergonomic arc, every pipe top
 *   genuinely hollowed via g.clear() with beveled lips and dark birch lenticel grain
 * - Twin woven rattan and engraved brass binding bands (metallic_forged) featuring carved botanical
 *   leaf relief across the front brace
 * - Braided crimson-and-emerald silk cord knot and hanging tassel suspended from a brass side ring
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.005;
const W = 62;
const H = 54;
const D = 20;

const CZ = 10;

export const id = 'c11_col_birch_carved_panpipes';
export const entryId = id;

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.275, 0.255, 0.05]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'panpipes',
      'woodwind',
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
  birchCream: 0xebdcb8,
  birchLight: 0xd9c298,
  birchMid: 0xc2a478,
  birchShade: 0x9c7c52,
  birchLenticel: 0x5c422a,
  waxPlug: 0x452f1c,
  rattanDark: 0x734e26,
  rattanMid: 0x9c6e38,
  rattanBright: 0xbe8e4e,
  brassDeep: 0x6b4c18,
  brassAged: 0x997026,
  brassGold: 0xd9a842,
  brassBright: 0xf4d26e,
  cordDark: 0x5c161b,
  cordCrimson: 0x8e242a,
  cordBright: 0xb8363c,
  tasselGreen: 0x2a6142,
});

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
  g.set(ix, iy, iz, color, mat);
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
  g.clear(ix, iy, iz);
}

function buildPanpipesVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  const PIPE_COUNT = 11;

  // Compute centers & dimensions for 11 graduated silver-birch pipes in a gentle ergonomic arc.
  // Every pipe's wax-sealed bottom sits solidly flush at y = 0 so the entire instrument rests flat on the ground.
  const pipes = [];
  let cursorX = 8.5;
  for (let i = 0; i < PIPE_COUNT; i++) {
    const t = i / (PIPE_COUNT - 1); // 0 = longest bass pipe, 1 = shortest treble pipe
    const outerR = 2.5 - t * 0.45; // 2.5 vx -> 2.05 vx
    const boreR = 1.25 - t * 0.2;  // 1.25 vx -> 1.05 vx hollow bore
    const botY = 0;
    const topY = Math.round(50 - Math.pow(t, 1.08) * 24); // 50 -> 26 (0.255m -> 0.135m handheld height)
    // Gentle concave arc curving toward the musician
    const pz = CZ - Math.sin(t * Math.PI) * 2.4;
    pipes.push({ i, t, cx: cursorX, cz: pz, outerR, boreR, botY, topY });
    cursorX += outerR * 1.92;
  }

  // 1. Sculpt 11 Graduated Silver-Birch Pipes with Real Hollow Top Bores (g.clear)
  for (const p of pipes) {
    const ri = Math.ceil(p.outerR);
    for (let y = p.botY; y <= p.topY; y++) {
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dz);
          if (d <= p.outerR) {
            if (y <= p.botY + 2) {
              // Dark beeswax-sealed closed pipe bottom flush at y = 0..2 (survives LOD1 step=2)
              setSafe(g, p.cx + dx, y, p.cz + dz, PALETTE.waxPlug, 'wood');
            } else if (y === p.topY) {
              // Smoothly sanded pale birch mouthpiece lip
              setSafe(g, p.cx + dx, y, p.cz + dz, PALETTE.birchCream, 'wood');
            } else {
              // Natural silver-birch bark with horizontal dark lenticel dashes
              const isLenticel = ((y + p.i * 5) % 9 === 0) && Math.abs(dx) <= 1 && dz > 0;
              const col = isLenticel
                ? PALETTE.birchLenticel
                : dz < -0.5
                  ? PALETTE.birchShade
                  : dx > 0.5
                    ? PALETTE.birchCream
                    : ((y + p.i) & 1) ? PALETTE.birchLight : PALETTE.birchMid;
              setSafe(g, p.cx + dx, y, p.cz + dz, col, 'wood');
            }
          }
        }
      }
    }

    // Hollow out the top mouthpiece cavity cleanly via g.clear() (depth ~14 vx from topY)
    const boreDepth = Math.min(14, p.topY - p.botY - 5);
    const bi = Math.ceil(p.boreR);
    for (let y = p.topY - boreDepth; y <= p.topY; y++) {
      for (let dz = -bi; dz <= bi; dz++) {
        for (let dx = -bi; dx <= bi; dx++) {
          if (Math.hypot(dx, dz) <= p.boreR) {
            clearSafe(g, p.cx + dx, y, p.cz + dz);
          }
        }
      }
    }
  }

  // 2. Twin Woven Rattan & Engraved Brass Binding Bands with Botanical Leaf Relief
  const firstP = pipes[0];
  const lastP = pipes[PIPE_COUNT - 1];
  const xStart = Math.floor(firstP.cx - firstP.outerR - 1);
  const xEnd = Math.ceil(lastP.cx + lastP.outerR + 1);

  for (let x = xStart; x <= xEnd; x++) {
    const u = Math.max(0, Math.min(1, (x - firstP.cx) / Math.max(1, lastP.cx - firstP.cx)));
    const arcZ = CZ - Math.sin(u * Math.PI) * 2.4;
    const bandHalfZ = 3.1 - u * 0.35;

    // 2a. Lower horizontal level binding strap (Y: 4..10) wrapping all 11 grounded pipes
    for (let y = 4; y <= 10; y++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.abs(dz) > bandHalfZ) continue;
        if (Math.abs(dz) < bandHalfZ - 1.2 && x > xStart + 1 && x < xEnd - 1) continue;
        const isBrassTrim = y === 4 || y === 10;
        const isCenterLeaf = y >= 5 && y <= 9 && dz > 0 && Math.abs(u - 0.5) < 0.22;
        if (isBrassTrim) {
          setSafe(g, x, y, arcZ + dz, y === 10 ? PALETTE.brassBright : PALETTE.brassGold, 'metallic_forged');
        } else if (isCenterLeaf) {
          // Carved brass botanical leaf-motif clasp centered on front of lower band
          const leafWave = Math.abs((y - 7) - Math.sin((u - 0.5) * 26) * 1.4) <= 0.9;
          const col = leafWave ? PALETTE.brassBright : PALETTE.brassAged;
          setSafe(g, x, y, arcZ + dz, col, 'metallic_forged');
        } else {
          // Woven diagonal rattan lattice
          const weave = ((x + y) & 1) === 0;
          const col = weave ? PALETTE.rattanBright : ((x % 3 === 0) ? PALETTE.rattanDark : PALETTE.rattanMid);
          setSafe(g, x, y, arcZ + dz, col, 'wood');
        }
      }
    }

    // 2b. Upper slanted rattan & brass carved brace following the graduated pipe tops
    const upperCy = Math.round(37 - Math.pow(u, 1.08) * 19); // slopes from y=37 (bass) to y=18 (treble)
    for (let dy = -2; dy <= 2; dy++) {
      const y = upperCy + dy;
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.abs(dz) > bandHalfZ) continue;
        if (Math.abs(dz) < bandHalfZ - 1.2 && x > xStart + 1 && x < xEnd - 1) continue;
        const isBrassEdge = Math.abs(dy) === 2;
        const isBrassMedallion = Math.abs(dy) <= 1 && dz > 0 && (Math.abs(u - 0.28) < 0.08 || Math.abs(u - 0.72) < 0.08);
        if (isBrassEdge || isBrassMedallion) {
          const col = isBrassMedallion ? PALETTE.brassBright : PALETTE.brassGold;
          setSafe(g, x, y, arcZ + dz, col, 'metallic_forged');
        } else {
          const weave = ((x - y) & 1) === 0;
          setSafe(g, x, y, arcZ + dz, weave ? PALETTE.rattanBright : PALETTE.rattanMid, 'wood');
        }
      }
    }
  }

  // Carved birchwood botanical leaf relief studs along front of the longest bass pipes
  if (!coarse) {
    for (let i = 0; i < 5; i++) {
      const p = pipes[i];
      const ly = Math.round(24 - i * 2.0);
      setSafe(g, p.cx, ly, p.cz + p.outerR + 0.5, PALETTE.brassGold, 'metallic_forged');
      setSafe(g, p.cx, ly + 1, p.cz + p.outerR + 0.5, PALETTE.brassBright, 'metallic_forged');
    }
  }

  // 3. Brass Side Eyelet Ring, Braided Silk Cord Knot & Hanging Tassel (Left bass side, X: 3..6)
  const ringX = Math.round(firstP.cx - firstP.outerR - 1.5);
  const ringZ = Math.round(firstP.cz);
  // Brass loop ring anchored to upper rattan band (Y: 36..39)
  setSafe(g, ringX, 39, ringZ, PALETTE.brassBright, 'metallic_forged');
  setSafe(g, ringX - 1, 38, ringZ, PALETTE.brassGold, 'metallic_forged');
  setSafe(g, ringX - 1, 37, ringZ, PALETTE.brassGold, 'metallic_forged');
  setSafe(g, ringX, 36, ringZ, PALETTE.brassAged, 'metallic_forged');

  // Braided crimson silk cord descending from ring (Y: 28..37)
  for (let y = 28; y <= 37; y++) {
    const col = (y & 1) ? PALETTE.cordBright : PALETTE.cordCrimson;
    setSafe(g, ringX - 1, y, ringZ, col, undefined);
    setSafe(g, ringX - 1, y, ringZ - 1, PALETTE.cordDark, undefined);
  }
  // Decorative crimson-and-emerald Chinese/woodland knot (Y: 24..28)
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) <= 3) {
          const isCenter = dx === 0 && dy === 0;
          const col = isCenter ? PALETTE.tasselGreen : ((dy & 1) ? PALETTE.cordBright : PALETTE.cordCrimson);
          setSafe(g, ringX - 1 + dx, 26 + dy, ringZ + dz, col, undefined);
        }
      }
    }
  }
  // Gold brass tassel cap (Y: 22..23) & flared silk tassel fringe (Y: 14..21)
  setSafe(g, ringX - 1, 23, ringZ, PALETTE.brassBright, 'metallic_forged');
  setSafe(g, ringX - 1, 22, ringZ, PALETTE.brassGold, 'metallic_forged');
  setSafe(g, ringX - 2, 22, ringZ, PALETTE.brassGold, 'metallic_forged');
  for (let y = 14; y <= 21; y++) {
    const t = (21 - y) / 7; // 0 at cap, 1 at flared bottom fringe
    const spread = Math.round(1 + t * 1.1);
    for (let dz = -spread; dz <= spread; dz++) {
      for (let dx = -spread; dx <= spread; dx++) {
        if (Math.hypot(dx, dz) <= 1.2 + t * 0.9) {
          const isStrand = ((dx + dz + y) & 1) === 0;
          const col = isStrand ? PALETTE.cordBright : (y <= 16 ? PALETTE.tasselGreen : PALETTE.cordCrimson);
          setSafe(g, ringX - 1 + dx, y, ringZ + dz, col, undefined);
        }
      }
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

  const g = buildPanpipesVoxels(lod);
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
  id: 'c11_col_birch_carved_panpipes',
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
