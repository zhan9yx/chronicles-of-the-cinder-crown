/**
 * c2_wep_morningstar_fluted_longsword — 晨星凹槽长剑 (Morningstar Knightly Fluted Longsword)
 * Phase 3 Wave P3A13 (neon04) Part B portable weapon (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.008m, ~1.14m total length) with zero welded stand/base
 * - Slender double-edged Gothic fluted longsword blade in metallic_forged with deep central fuller
 *   transitioning to a reinforced diamond ridge point and bright quenched double bevels
 * - Gilded gently upturned cruciform crossguard with faceted finials and embossed Morningstar crest
 * - Waist-sculpted two-handed crimson and espresso leather grip with central riser and faceted pear pommel
 * - Top-level static AtomicSpec v1 item (tags + display/surface/cargo mounts) validated by readAtomicSpec
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.008;
const W = 40;
const H = 144;
const D = 14;

const CX = 20;
const CZ = 7;

export const entryId = 'c2_wep_morningstar_fluted_longsword';

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.296, 1.136, 0.072]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'longsword',
      'forged_blade',
      'two_handed_weapon',
      'morningstar_weapon',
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
  goldDeep: 0x6b4c18,
  goldAged: 0x9c7224,
  goldMid: 0xd8a840,
  goldBright: 0xf2cf6c,
  goldCrest: 0xfff0a8,
  steelFuller: 0x4d5a66,
  steelDark: 0x6b7885,
  steelMid: 0x909eab,
  steelLight: 0xb9c6d2,
  steelEdge: 0xe4ecf4,
  steelGlint: 0xf4f8fc,
  crimsonDark: 0x571419,
  crimsonMid: 0x7c1f26,
  crimsonBright: 0x9c2c33,
  leatherDark: 0x3b1f15,
  leatherMid: 0x593121,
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

function buildLongswordVoxels(lod) {
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Faceted Gothic Pear-Shaped Counterweight Pommel (Y: 0..10, grounded flush at Y = 0)
  // Peen rivet base grounded at y = 0..1
  setBox(g, CX - 1, 0, CZ - 1, CX + 1, 1, CZ + 1, PALETTE.goldAged, 'metallic_forged');
  for (let y = 1; y <= 10; y++) {
    // Scent-stopper pear profile: widest at y = 4..5, tapering smoothly into grip ferrule at y = 10
    const t = (y - 1) / 9;
    const rad = y <= 5
      ? 1.8 + Math.sin(((y - 1) / 4) * (Math.PI / 2)) * 2.1
      : 3.9 - ((y - 5) / 5) * 2.1;
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        // Octagonal facet distance
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct <= rad) {
          const isFlute = (Math.abs(dx) === Math.abs(dz) && oct >= rad - 1.1);
          const isCollar = y === 5 && oct >= rad - 1.0;
          const col = isCollar
            ? PALETTE.goldBright
            : isFlute
              ? PALETTE.goldMid
              : t < 0.45
                ? PALETTE.steelDark
                : PALETTE.steelMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }
  // Lower gilded ferrule collar (Y: 10..11)
  setBox(g, CX - 2, 10, CZ - 2, CX + 2, 11, CZ + 2, PALETTE.goldMid, 'metallic_forged');

  // 2. Two-Handed Waist-Sculpted Crimson & Espresso Leather Grip (Y: 12..34)
  for (let y = 12; y <= 34; y++) {
    const isRiser = y >= 22 && y <= 24;
    const isUpper = y > 24;
    const rx = isRiser ? 2.4 : isUpper ? 2.1 : 1.9;
    const rz = isRiser ? 2.1 : 1.7;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        const nx = dx / rx;
        const nz = dz / rz;
        if (nx * nx + nz * nz <= 1.0) {
          if (y === 23) {
            setSafe(g, CX + dx, y, CZ + dz, PALETTE.goldBright, 'metallic_forged');
          } else if (isRiser) {
            setSafe(g, CX + dx, y, CZ + dz, PALETTE.crimsonDark, undefined);
          } else if (isUpper) {
            // Spiral crimson leather wrap on upper hand zone
            const band = (y + dx + dz) % 4;
            const col = band === 0
              ? PALETTE.crimsonDark
              : band === 1
                ? PALETTE.crimsonBright
                : PALETTE.crimsonMid;
            setSafe(g, CX + dx, y, CZ + dz, col, undefined);
          } else {
            // Cord-ribbed dark espresso leather on lower hand zone
            const rib = y % 3 === 0;
            const col = rib ? PALETTE.leatherDark : PALETTE.leatherMid;
            setSafe(g, CX + dx, y, CZ + dz, col, 'wood');
          }
        }
      }
    }
  }
  // Upper gilded bolster ferrule beneath crossguard (Y: 34..35)
  setBox(g, CX - 3, 34, CZ - 2, CX + 3, 35, CZ + 2, PALETTE.goldBright, 'metallic_forged');

  // 3. Gilded Gently-Upturned Cruciform Crossguard with Morningstar Crest (Y: 35..43)
  // Central hexagonal ecusson / langet shield block (X: 17..23, Y: 35..42, Z: 4..10)
  setBox(g, CX - 3, 35, CZ - 3, CX + 3, 41, CZ + 3, PALETTE.goldMid, 'metallic_forged');
  setBox(g, CX - 2, 34, CZ - 2, CX + 2, 42, CZ + 2, PALETTE.goldAged, 'metallic_forged');
  // Shield-pointed langet extending slightly up onto the blade ricasso (Y: 41..44)
  setBox(g, CX - 2, 41, CZ - 2, CX + 2, 43, CZ + 2, PALETTE.goldBright, 'metallic_forged');
  setBox(g, CX - 1, 43, CZ - 2, CX + 1, 44, CZ + 2, PALETTE.goldBright, 'metallic_forged');

  // Embossed Morningstar 8-point gold sunburst emblem on both front & rear ecusson faces (Z = CZ +/- 3..4)
  for (const sgn of [-1, 1]) {
    const fz = CZ + sgn * 3;
    setBox(g, CX - 1, 37, fz, CX + 1, 39, fz, PALETTE.goldCrest, 'metallic_forged');
    setSafe(g, CX, 38, CZ + sgn * 4, PALETTE.goldCrest, 'metallic_forged');
    setSafe(g, CX, 40, fz, PALETTE.goldBright, 'metallic_forged');
    setSafe(g, CX, 36, fz, PALETTE.goldBright, 'metallic_forged');
    setSafe(g, CX - 2, 38, fz, PALETTE.goldBright, 'metallic_forged');
    setSafe(g, CX + 2, 38, fz, PALETTE.goldBright, 'metallic_forged');
  }

  // Twin gracefully upturned cruciform quillons (X: 2..17 and X: 23..38, 2x2+ thick for LOD1 survival)
  for (const dir of [-1, 1]) {
    for (let step = 3; step <= 17; step++) {
      const t = (step - 3) / 14;
      const qx = CX + dir * step;
      // Gentle Gothic upward curve toward the blade (+Y)
      const qy = Math.round(37 + Math.pow(t, 1.65) * 4.5);
      const isTip = step >= 15;
      const halfY = isTip ? 1.5 : 1;
      const halfZ = isTip ? 2 : 1;
      for (let dy = -Math.floor(halfY); dy <= Math.ceil(halfY); dy++) {
        for (let dz = -halfZ; dz <= halfZ; dz++) {
          const isRidge = dy === 0 && Math.abs(dz) === halfZ;
          const col = isTip
            ? PALETTE.goldBright
            : isRidge
              ? PALETTE.goldDeep
              : dy > 0
                ? PALETTE.goldBright
                : PALETTE.goldMid;
          setSafe(g, qx, qy + dy, CZ + dz, col, 'metallic_forged');
        }
      }
    }
    // Faceted Gothic diamond quillon finial cap at X = CX +/- 18
    setBox(g, CX + dir * 18, 41, CZ - 1, CX + dir * 18, 43, CZ + 1, PALETTE.goldCrest, 'metallic_forged');
  }

  // 4. Slender Double-Edged Gothic Fluted Longsword Blade (Y: 42..141)
  // Even-centered in Z (CZ-1..CZ = 6..7) so LOD1 preserves blade centerline and bevels without gaps
  for (let y = 42; y <= 141; y++) {
    const t = (y - 42) / 99; // 0 at crossguard, 1 at acute armor-piercing tip

    // Classic Oakeshott Type XVIIIb / Gothic longsword taper
    let halfW;
    if (t < 0.78) {
      halfW = 3.6 - t * 1.45; // 3.6 vx at forte -> 2.47 vx at 78%
    } else {
      const u = (t - 0.78) / 0.22;
      halfW = Math.max(0.45, 2.47 * (1 - Math.pow(u, 1.3)));
    }
    const maxDx = Math.ceil(halfW);
    const inFuller = y >= 45 && y <= 108;

    for (let dx = -maxDx; dx <= maxDx; dx++) {
      const adx = Math.abs(dx);
      if (adx > halfW + 0.25) continue;
      const u = adx / Math.max(0.5, halfW); // 0 = center, 1 = cutting edge

      // Cross-section thickness in Z:
      // - In fuller zone (Y=45..108): recessed center (halfZ=0.6), raised fuller shoulders (halfZ=1.6), keen edges (halfZ=0.6)
      // - Beyond fuller (Y=109..141): raised diamond central spine (halfZ=1.4 -> 0.8), keen edges
      let halfZ;
      let col;
      if (inFuller && adx <= 1) {
        halfZ = 0.6;
        // Gilded fuller-base heraldic inlay right above crossguard (Y=45..50)
        col = (y <= 50 && adx === 0) ? PALETTE.goldMid : PALETTE.steelFuller;
      } else if (!inFuller && u < 0.35) {
        halfZ = t > 0.90 ? 0.6 : 1.4;
        col = PALETTE.steelLight;
      } else if (u < 0.62) {
        halfZ = t > 0.88 ? 0.6 : 1.5;
        col = adx === 1 && inFuller ? PALETTE.steelDark : PALETTE.steelMid;
      } else if (u < 0.86) {
        halfZ = 0.6;
        col = PALETTE.steelEdge;
      } else {
        halfZ = 0.6;
        col = PALETTE.steelGlint;
      }

      if (halfZ <= 0.8) {
        // 2-voxel centered Z core (CZ-1..CZ) for clean LOD1 preservation
        setSafe(g, CX + dx, y, CZ - 1, col, 'metallic_forged');
        setSafe(g, CX + dx, y, CZ, col, 'metallic_forged');
      } else {
        for (let dz = -1; dz <= 1; dz++) {
          setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
        // Subtle fuller ridge highlight at z = CZ - 2 for crisp sculpted shadow in LOD0
        if (lod === 0 && inFuller && adx === 2 && y <= 98) {
          setSafe(g, CX + dx, y, CZ - 2, PALETTE.steelLight, 'metallic_forged');
          setSafe(g, CX + dx, y, CZ + 2, PALETTE.steelLight, 'metallic_forged');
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
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = buildLongswordVoxels(lod);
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
  id: 'c2_wep_morningstar_fluted_longsword',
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
