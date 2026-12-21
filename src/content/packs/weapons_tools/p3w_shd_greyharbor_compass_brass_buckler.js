/**
 * c5_wt_shd_greyharbor_compass_brass_buckler — 灰港罗盘黄铜小圆盾 (Greyharbor Compass Brass Buckler)
 * Phase 3 Wave P3A15 (neon04) Part B portable shield (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.008m, ~0.416m diameter) with zero welded stand/base
 * - Convex marine-steel buckler dish with riveted rolled brass rim, engraved bronze azimuth degree
 *   ring, and 3D faceted 8-point nautical compass rose (metallic_forged)
 * - Central domed brass boss housing a luminous aquamarine sea-sapphire compass core (emissive_rune,
 *   even-aligned >= 4x4x3 for crisp LOD0 & LOD1 visibility)
 * - Concave dark leather-lined interior with riveted forged iron straps and leather-wrapped central grip
 * - Top-level static AtomicSpec v1 item (tags + display/surface/cargo mounts) validated by readAtomicSpec
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.008;
const W = 56;
const H = 56;
const D = 20;

const CX = 28;
const CY = 26;
const CZ = 9;

export const entryId = 'c5_wt_shd_greyharbor_compass_brass_buckler';

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.408, 0.408, 0.104]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'shield',
      'buckler',
      'greyharbor_weapon',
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
  steelDeep: 0x2c3742,
  steelMid: 0x3f4e5c,
  steelLight: 0x586b7d,
  ironDark: 0x2a2f36,
  ironMid: 0x454d57,
  bronzeDark: 0x4e3717,
  bronzeMid: 0x7e5c26,
  bronzeLight: 0xa47b36,
  brassMid: 0xd19f3c,
  brassBright: 0xf2cf6c,
  brassCrest: 0xfff0a8,
  copperWarm: 0xc2763e,
  sapphireDeep: 0x169ec8,
  sapphireMid: 0x3ed4f0,
  sapphireBright: 0x9cf4ff,
  leatherDark: 0x351b13,
  leatherMid: 0x542b1e,
  leatherWarm: 0x743c29,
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

function buildBucklerVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  const OUTER_R = 25.5;

  // 1. Convex Steel-and-Brass Buckler Dish, Azimuth Degree Ring & 8-Point Compass Rose
  for (let y = 0; y <= 52; y++) {
    const dy = y - CY;
    for (let x = 2; x <= 54; x++) {
      const dx = x - CX;
      const r = Math.hypot(dx, dy);
      if (r > OUTER_R) continue;

      const rn = r / OUTER_R;
      // Smooth convex dome profile peaking at the central boss
      const domeOffset = Math.sqrt(Math.max(0, 1 - rn * rn * 0.88)) * 4.2;
      const frontZ = Math.round(CZ + domeOffset);
      const backZ = frontZ - 2;

      const angle = Math.atan2(dy, dx); // -PI..PI
      const deg = ((angle * 180) / Math.PI + 360) % 360;

      // Base structural dish: steel front + dark saddle-leather concave inner lining
      let faceCol;
      let faceMat = 'metallic_forged';
      let extraReliefZ = 0;

      if (r >= 22.4) {
        // Rolled heavy brass outer rim
        const isEdgeBevel = r >= 24.4;
        faceCol = isEdgeBevel ? PALETTE.brassBright : PALETTE.brassMid;
        // 16 perimeter brass rivets at r ~ 23.6
        const sector = Math.round(deg / 22.5) * 22.5;
        if (Math.abs(r - 23.7) <= 0.85 && Math.abs(((deg - sector + 540) % 360) - 180) < 180) {
          const angDiff = Math.abs(deg - sector);
          const wrappedDiff = Math.min(angDiff, 360 - angDiff);
          if (wrappedDiff <= 3.2) {
            faceCol = PALETTE.brassCrest;
            extraReliefZ = 1;
          }
        }
      } else if (r >= 16.8 && r <= 20.6) {
        // Engraved bronze nautical azimuth degree-scale ring
        const tick15 = Math.min(deg % 15, 15 - (deg % 15));
        const tick45 = Math.min(deg % 45, 45 - (deg % 45));
        if (tick45 <= 2.4 && r >= 17.4 && r <= 20.0) {
          faceCol = PALETTE.brassBright;
          extraReliefZ = 1;
        } else if (tick15 <= 1.8) {
          faceCol = PALETTE.bronzeDark;
        } else {
          faceCol = r >= 19.6 || r <= 17.4 ? PALETTE.bronzeLight : PALETTE.bronzeMid;
        }
      } else if (r > 20.6 && r < 22.4) {
        // Recessed shadow groove between azimuth ring and brass rim
        faceCol = PALETTE.steelDeep;
      } else {
        // Tempered blue-slate steel buckler field
        const radialSheen = ((Math.round(r) + ((dx > 0) ? 1 : 0)) & 1) === 0;
        faceCol = radialSheen ? PALETTE.steelMid : PALETTE.steelLight;
      }

      // 8-Point Relief Nautical Compass Rose (overlaid across r = 5.5..17.6)
      if (r >= 5.2 && r <= 17.6) {
        // Cardinal rays (N=90, S=270, E=0, W=180)
        const cardDelta = ((deg % 90) + 90) % 90;
        const cardDist = Math.min(cardDelta, 90 - cardDelta);
        const cardHalfSpan = Math.max(0, (1 - (r - 5.0) / 13.0) * 18.0);
        // Intercardinal rays (45, 135, 225, 315)
        const interDelta = (((deg + 45) % 90) + 90) % 90;
        const interDist = Math.min(interDelta, 90 - interDelta);
        const interHalfSpan = r <= 14.0 ? Math.max(0, (1 - (r - 5.0) / 9.4) * 14.0) : 0;

        if (cardDist <= cardHalfSpan) {
          // Two-tone 3D faceted cardinal ray (one half sunlit gold, one half shaded antique bronze)
          const brightHalf = cardDelta < 45;
          faceCol = brightHalf ? PALETTE.brassBright : PALETTE.bronzeMid;
          extraReliefZ = 1;
        } else if (interDist <= interHalfSpan) {
          const brightHalf = interDelta < 45;
          faceCol = brightHalf ? PALETTE.copperWarm : PALETTE.bronzeDark;
          extraReliefZ = 1;
        }
      }

      // Central Brass Boss Bezel (r = 3.8..6.8)
      if (r >= 3.8 && r <= 6.8) {
        faceCol = r >= 5.6 ? PALETTE.brassMid : PALETTE.brassBright;
        extraReliefZ = r <= 5.6 ? 2 : 1;
      }

      // Fill dish thickness
      for (let z = backZ; z <= frontZ; z++) {
        if (z === backZ && r <= 21.5) {
          // Dark saddle-leather padded lining on concave rear face
          const lCol = ((x + y) & 2) === 0 ? PALETTE.leatherDark : PALETTE.leatherMid;
          setSafe(g, x, y, z, lCol, undefined);
        } else {
          setSafe(g, x, y, z, z === frontZ ? faceCol : PALETTE.steelDeep, faceMat);
        }
      }
      // Raised relief voxels on front face
      for (let rz = 1; rz <= extraReliefZ; rz++) {
        setSafe(g, x, y, frontZ + rz, faceCol, faceMat);
      }
    }
  }

  // 2. Central Luminous Sea-Sapphire Compass Core (emissive_rune, even-aligned >= 4x4x3 for LOD0 & LOD1)
  // Centered at (CX = 28, CY = 26), projecting cleanly at z = CZ + 4..CZ + 7
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= 3.6) {
        const col = r <= 1.6
          ? PALETTE.sapphireBright
          : r <= 2.6
            ? PALETTE.sapphireMid
            : PALETTE.sapphireDeep;
        const zTop = r <= 2.1 ? CZ + 7 : CZ + 6;
        for (let z = CZ + 4; z <= zTop; z++) {
          setSafe(g, CX + dx, CY + dy, z, col, 'emissive_rune');
        }
      }
    }
  }
  // Cardinal sapphire navigation pips at N, S, E, W on the azimuth ring (2x2 even-aligned)
  const cardinalPips = [
    [CX - 1, CY + 18],
    [CX - 1, CY - 20],
    [CX + 18, CY - 1],
    [CX - 20, CY - 1],
  ];
  for (const [px, py] of cardinalPips) {
    setBox(g, px, py, CZ + 3, px + 1, py + 1, CZ + 4, PALETTE.sapphireMid, 'emissive_rune');
  }
  // Fine brass compass needle index pointing North (+Y) across sapphire core in LOD0
  if (!coarse) {
    setBox(g, CX, CY + 1, CZ + 7, CX, CY + 3, CZ + 7, PALETTE.brassCrest, 'metallic_forged');
  }

  // 3. Rear Riveted Forged Iron Straps & Leather-Wrapped Central Buckler Grip (Z: CZ - 5..CZ + 1)
  // Upper and lower forged iron grip mounting straps across inner concave dish
  setBox(g, CX - 10, CY + 6, CZ + 1, CX + 10, CY + 8, CZ + 2, PALETTE.ironMid, 'metallic_forged');
  setBox(g, CX - 10, CY - 8, CZ + 1, CX + 10, CY - 6, CZ + 2, PALETTE.ironMid, 'metallic_forged');
  // Iron bracket arms extending rearward to hold the central vertical grip bar
  setBox(g, CX - 2, CY + 6, CZ - 4, CX + 2, CY + 8, CZ + 1, PALETTE.ironDark, 'metallic_forged');
  setBox(g, CX - 2, CY - 8, CZ - 4, CX + 2, CY - 6, CZ + 1, PALETTE.ironDark, 'metallic_forged');

  // Central vertical forged iron grip bar wrapped in spiral saddle leather (Y: CY - 6..CY + 6, Z: CZ - 5..CZ - 3)
  for (let y = CY - 6; y <= CY + 6; y++) {
    for (let z = CZ - 5; z <= CZ - 3; z++) {
      for (let x = CX - 2; x <= CX + 2; x++) {
        const isCore = Math.abs(x - CX) <= 1 && z === CZ - 4;
        if (isCore) {
          setSafe(g, x, y, z, PALETTE.ironMid, 'metallic_forged');
        } else {
          const wrap = (y + x + z) % 3;
          const lCol = wrap === 0
            ? PALETTE.leatherDark
            : wrap === 1
              ? PALETTE.leatherWarm
              : PALETTE.leatherMid;
          setSafe(g, x, y, z, lCol, undefined);
        }
      }
    }
  }
  // Brass end-collars securing the leather grip wrap at top & bottom of handle
  setBox(g, CX - 2, CY + 5, CZ - 5, CX + 2, CY + 6, CZ - 3, PALETTE.brassMid, 'metallic_forged');
  setBox(g, CX - 2, CY - 6, CZ - 5, CX + 2, CY - 5, CZ - 3, PALETTE.brassMid, 'metallic_forged');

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

  const g = buildBucklerVoxels(lod);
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
  id: 'c5_wt_shd_greyharbor_compass_brass_buckler',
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
