/**
 * c2_wep_inst_greyharbor_pearl_concertina — 灰港珍珠母六角手风琴 (Greyharbor Mother-of-Pearl Hexagonal Concertina)
 * Phase 3 Wave P3A12 (neon04) Part B portable musical instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.006m, ~0.29m x 0.19m x 0.22m), resting flat on its bottom
 *   hexagonal face at Y = 0 with zero welded stand/pedestal
 * - Twin stepped mahogany hexagonal endplates with brass corner guards, shimmering mother-of-pearl
 *   (iridescent_scale) border inlays, and perforated openwork brass sound-grilles (metallic_forged)
 * - 5-fold pleated crimson and navy maritime leather accordion bellows with brass ridge gussets
 * - Dual-row protruding ivory button keys and arched saddle-leather thumb straps with brass buckles
 * - Top-level static AtomicSpec v1 item (tags + display/surface/cargo mounts) validated by readAtomicSpec
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.006;
const W = 54;
const H = 36;
const D = 42;

const CX = 27;
const CY = 16;
const CZ = 21;

export const entryId = 'c2_wep_inst_greyharbor_pearl_concertina';

// Will match sculpted LOD0 world bounds (exact positive sizeM)
const ITEM_SIZE_M = Object.freeze([0.288, 0.198, 0.222]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'musical_instrument',
      'instrument',
      'concertina',
      'greyharbor_instrument',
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
  mahoganyDark: 0x381912,
  mahoganyMid: 0x56271d,
  mahoganyWarm: 0x76392a,
  mahoganyLight: 0x914b37,
  brassDeep: 0x62461a,
  brassAged: 0x946c2a,
  brassGold: 0xd8a844,
  brassBright: 0xf3ce6a,
  pearlCyan: 0xdbf4f7,
  pearlMint: 0xb7e4df,
  pearlLilac: 0xe6d4ef,
  pearlCream: 0xf6eed8,
  bellowsCrimson: 0x7a212b,
  bellowsCrimsonHi: 0x962c38,
  bellowsNavy: 0x1b2c44,
  bellowsNavyDeep: 0x121f32,
  bellowsNavyMid: 0x263f60,
  ivoryBright: 0xf5eedb,
  ivoryWarm: 0xe0d3b6,
  strapLeather: 0x4d2919,
  strapHighlight: 0x6b3c25,
  acousticDark: 0x171415,
});

const SQRT3_2 = 0.8660254;

function hexDist(dy, dz) {
  const ay = Math.abs(dy);
  const az = Math.abs(dz);
  return Math.max(ay, ay * 0.5 + az * SQRT3_2);
}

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

function pickPearl(y, z) {
  const k = ((y * 3 + z * 5) % 4 + 4) % 4;
  if (k === 0) return PALETTE.pearlCyan;
  if (k === 1) return PALETTE.pearlMint;
  if (k === 2) return PALETTE.pearlLilac;
  return PALETTE.pearlCream;
}

function buildConcertinaVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Multi-Fold Pleated Maritime Leather Accordion Bellows (X: 13..40)
  // 5 crisp ridges at x = 15, 21, 27, 33, 39 and deep valleys at x = 18, 24, 30, 36
  for (let x = 13; x <= 40; x++) {
    const phase = ((x - 13) % 6) / 6; // 0..1 across each 6-voxel pleat
    // Sawtooth profile: peaks at phase ~0.33 (x = 15, 21, 27, 33, 39), valleys at phase ~0.83
    const tri = phase <= 0.5 ? phase * 2 : (1 - phase) * 2; // 0 -> 1 -> 0
    const outerR = 11.4 + tri * 3.2; // 11.4 in valley, 14.6 at ridge crest
    const isCrest = tri >= 0.78;
    const isValley = tri <= 0.25;

    for (let y = 1; y <= 31; y++) {
      const dy = y - CY;
      for (let z = 3; z <= 39; z++) {
        const dz = z - CZ;
        const hd = hexDist(dy, dz);
        if (hd <= outerR && hd >= outerR - 2.4) {
          // Corner gusset highlight at the 6 hexagonal vertices on fold crests
          const az = Math.abs(dz);
          const ay = Math.abs(dy);
          const nearVertex = (ay <= 2 && az >= outerR * 0.95) || (Math.abs(ay - outerR * 0.86) <= 2 && Math.abs(az - outerR * 0.5) <= 2.4);

          if (isCrest && nearVertex) {
            setSafe(g, x, y, z, PALETTE.brassGold, 'metallic_forged');
          } else if (isCrest) {
            setSafe(g, x, y, z, ((y + z) & 1) ? PALETTE.bellowsCrimsonHi : PALETTE.bellowsCrimson, 'leather_dark');
          } else if (isValley) {
            setSafe(g, x, y, z, PALETTE.bellowsNavyDeep, 'leather_dark');
          } else {
            setSafe(g, x, y, z, tri > 0.5 ? PALETTE.bellowsNavyMid : PALETTE.bellowsNavy, 'leather_dark');
          }
        }
      }
    }
  }
  // Solid inner core baffle so there are no see-through gaps through the accordion body
  for (let x = 14; x <= 39; x++) {
    for (let y = 5; y <= 27; y++) {
      for (let z = 7; z <= 35; z++) {
        if (hexDist(y - CY, z - CZ) <= 10.6) {
          setSafe(g, x, y, z, PALETTE.acousticDark, 'timber_walnut');
        }
      }
    }
  }

  // 2. Twin Stepped Mahogany Hexagonal Endplates with Mother-of-Pearl Inlay & Brass Fretwork
  // Left endplate: X = 6..12 (outer face at X = 6), Right endplate: X = 41..47 (outer face at X = 47)
  const sides = [
    { dir: -1, innerX: 12, outerX: 6 },
    { dir: 1, innerX: 41, outerX: 47 },
  ];

  for (const { dir, innerX, outerX } of sides) {
    // 2a. Stepped mahogany hexagonal shell (6 voxels thick)
    for (let step = 0; step <= 6; step++) {
      const x = innerX + dir * step;
      // Inner lip sits at R = 16.0 (flush y = 0 at bottom!), steps gently to R = 14.8 on outer face
      const plateR = step <= 2 ? 16.0 : step <= 4 ? 15.4 : 14.6;
      for (let y = 0; y <= 32; y++) {
        const dy = y - CY;
        for (let z = 2; z <= 40; z++) {
          const dz = z - CZ;
          const hd = hexDist(dy, dz);
          if (hd <= plateR) {
            const isRim = hd >= plateR - 1.3;
            const ay = Math.abs(dy);
            const az = Math.abs(dz);
            const isCorner = (ay <= 2.5 && az >= plateR * 0.94) || (ay >= plateR - 2.2 && az >= plateR * 0.42);

            if (isCorner && step <= 4) {
              // Protective brass hexagonal corner caps (metallic_forged)
              setSafe(g, x, y, z, step === 2 ? PALETTE.brassBright : PALETTE.brassGold, 'metallic_forged');
            } else if (step === 6 && hd >= 11.4 && hd <= 13.4) {
              // Mother-of-pearl iridescent hexagonal border inlay
              setSafe(g, x, y, z, pickPearl(y, z), 'iridescent_scale');
            } else if (step === 5 && hd >= 11.8 && hd <= 13.0) {
              // Backing nacre layer so LOD1 keeps pearl shimmer intact
              setSafe(g, x, y, z, pickPearl(y, z), 'iridescent_scale');
            } else if (step >= 5 && hd <= 8.2) {
              // Recessed dark acoustic soundboard behind fretwork grille
              setSafe(g, x, y, z, PALETTE.acousticDark, 'timber_walnut');
            } else {
              const col = isRim
                ? PALETTE.mahoganyDark
                : step >= 5
                  ? PALETTE.mahoganyWarm
                  : ((y + z) & 2) ? PALETTE.mahoganyMid : PALETTE.mahoganyLight;
              setSafe(g, x, y, z, col, 'wood');
            }
          }
        }
      }
    }

    // 2b. Openwork Brass Fretwork Sound-Grille over central acoustic cavity (outerX & outerX - dir)
    for (let y = CY - 8; y <= CY + 8; y++) {
      const dy = y - CY;
      for (let z = CZ - 9; z <= CZ + 9; z++) {
        const dz = z - CZ;
        const hd = hexDist(dy, dz);
        if (hd <= 8.2) {
          const r = Math.hypot(dy, dz);
          const angle = Math.atan2(dy, dz);
          const spoke = Math.abs(Math.sin(angle * 3)) < 0.24;
          const ring = Math.abs(r - 7.4) < 0.9 || Math.abs(r - 4.2) < 0.8 || r <= 1.8;

          if (ring || spoke) {
            setSafe(g, outerX, y, z, r <= 2.0 ? PALETTE.brassBright : PALETTE.brassGold, 'metallic_forged');
          } else if (!coarse) {
            // Perforated openwork sound slots revealing recessed dark acoustic chamber
            clearSafe(g, outerX, y, z);
          }
        }
      }
    }
    // Central mother-of-pearl compass jewel inside brass rosette
    setSafe(g, outerX + dir, CY, CZ, PALETTE.pearlCyan, 'iridescent_scale');
    setSafe(g, outerX + dir, CY - 1, CZ, PALETTE.pearlLilac, 'iridescent_scale');

    // 2c. Two Curved Ergonomic Rows of Ivory Concertina Buttons (10 keys per side)
    // Positioned cleanly on the upper-front and lower-front arcs of each hexagonal endplate
    const keyCoords = [
      // Outer row (6 buttons)
      [CY + 9, CZ - 6],
      [CY + 10, CZ - 2],
      [CY + 10, CZ + 2],
      [CY + 9, CZ + 6],
      [CY + 5, CZ + 9],
      [CY - 5, CZ + 9],
      // Inner row (4 buttons)
      [CY + 6, CZ - 7],
      [CY - 6, CZ - 7],
      [CY - 9, CZ - 3],
      [CY - 9, CZ + 3],
    ];
    for (const [ky, kz] of keyCoords) {
      // Brass key bushing at endplate face
      for (let dy = 0; dy <= 1; dy++) {
        for (let dz = 0; dz <= 1; dz++) {
          setSafe(g, outerX, ky + dy, kz + dz, PALETTE.brassAged, 'metallic_forged');
          // Protruding ivory button shaft & pearlescent key cap
          setSafe(g, outerX + dir, ky + dy, kz + dz, PALETTE.ivoryWarm, 'bone_antler');
          setSafe(g, outerX + dir * 2, ky + dy, kz + dz, PALETTE.ivoryBright, 'bone_antler');
        }
      }
      setSafe(g, outerX + dir * 2, ky, kz, PALETTE.pearlCream, 'iridescent_scale');
    }

    // 2d. Arched Saddle-Leather Thumb Strap & Brass Adjustment Buckle on each endplate
    // Anchored at upper and lower rim (y = CY +/- 12, z = CZ - 1..+1), arching outward along X
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const sy = Math.round(CY - 12 + t * 24);
      const arch = Math.sin(t * Math.PI);
      const sx = Math.round(outerX + dir * (1 + arch * 2.4));
      for (let dz = -1; dz <= 1; dz++) {
        const isBuckle = i >= 17 && i <= 20;
        if (isBuckle) {
          setSafe(g, sx, sy, CZ + dz, dz === 0 ? PALETTE.brassBright : PALETTE.brassGold, 'metallic_forged');
        } else {
          setSafe(g, sx, sy, CZ + dz, dz === 0 ? PALETTE.strapHighlight : PALETTE.strapLeather, 'leather_dark');
        }
      }
    }
    // Twin brass strap rivets anchoring strap to mahogany endplate
    for (const ry of [CY - 12, CY + 12]) {
      setSafe(g, outerX + dir, ry, CZ, PALETTE.brassBright, 'metallic_forged');
      setSafe(g, outerX + dir, ry, CZ - 1, PALETTE.brassGold, 'metallic_forged');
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
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = buildConcertinaVoxels(lod);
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
  id: 'c2_wep_inst_greyharbor_pearl_concertina',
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
