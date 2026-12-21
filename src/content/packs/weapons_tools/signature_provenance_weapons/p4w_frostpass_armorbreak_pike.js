/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_frostpass_armorbreak_pike.js
 * Phase 4 Part B Craft - c9_wpn_frostpass_armorbreak_pike (霜关破甲枪 / Frostpass Armorbreak Lance).
 * High-precision portable provenance two-handed armor-piercing lance/pike sculpted at 1/64m
 * (0.015625m) grain for 1.75m human scale (~2.00m tall): four-ribbed cruciform cold-steel
 * armor-piercing diamond pike head (`metallic_forged`) with honed frosty-white edges and
 * glacier-rune fuller glints (`emissive_rune`), flared octagonal cold-steel and brass vamplate
 * handguard shield with radial ribs and recessed frost runes, ironwood shaft with dual stitched
 * leather grips and brass collars, and grounded flanged iron butt-shoe (minY = 0,
 * groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_wpn_frostpass_armorbreak_pike';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 32;
const DIM_Y = 132;
const DIM_Z = 32;

const CX = 16;
const CZ = 16;

const SIZE_M = Object.freeze([0.3282, 2, 0.3282]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'pike', 'lance', 'polearm', 'provenance', 'portable']),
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
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'pike',
  style: 'provenance_martial',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '霜关破甲枪',
  nameEn: 'Frostpass Armorbreak Lance',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Cold-steel pike head, vamplate & flanged butt-shoe (metallic_forged)
  ironDeep: 0x26303d,
  ironDark: 0x3b4859,
  steelMid: 0x73879e,
  coldSteel: 0xb2c6db,
  frostEdge: 0xedf4fc,

  // Hammered brass vamplate bezel & shaft collars (metallic_forged)
  brassDark: 0x785623,
  brassMid: 0xb88b4a,
  brassBright: 0xe3ba74,

  // Reinforced northern ironwood shaft
  woodDeep: 0x3d2e24,
  woodMid: 0x614c3c,
  woodGrain: 0x806652,

  // Stitched cavalry leather grips
  leatherDeep: 0x241915,
  leatherMid: 0x45322a,
  leatherWarm: 0x63483c,

  // Frostpass glacier-rune inlays (emissive_rune & translucent_crystal)
  frostDeep: 0x2563eb,
  frostBlue: 0x60a5fa,
  frostCyan: 0x93c5fd,
  frostCore: 0xe0f2fe,
});

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. GROUNDED FLANGED IRON BUTT-SHOE (y = 0..10, minY = 0, no pedestal)
  // =========================================================================
  g.box(CX, 0, CZ, CX, 2, CZ, PAL.frostEdge, 'metallic_forged');
  g.box(CX - 1, 2, CZ - 1, CX + 1, 5, CZ + 1, PAL.ironDark, 'metallic_forged');
  for (let y = 5; y <= 9; y += 1) {
    const rad = y === 6 || y === 7 ? 3 : 2;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        const isFlange = Math.abs(dx) === rad || Math.abs(dz) === rad;
        g.set(CX + dx, y, CZ + dz, isFlange ? PAL.coldSteel : PAL.ironDeep, 'metallic_forged');
      }
    }
  }
  g.box(CX - 2, 10, CZ - 2, CX + 2, 10, CZ + 2, PAL.brassMid, 'metallic_forged');

  // =========================================================================
  // 2. IRONWOOD SHAFT, DUAL LEATHER GRIPS & BRASS COLLARS (y = 11..76)
  // =========================================================================
  for (let y = 11; y <= 76; y += 1) {
    const isGrip = (y >= 22 && y <= 38) || (y >= 50 && y <= 66);
    const isCollar = y === 21 || y === 39 || y === 49 || y === 67 || y === 74 || y === 75;
    const isLanget = y >= 68 && y <= 76;
    const rad = isCollar ? 3 : (isGrip ? 2 : 2);

    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (rad === 3 && Math.abs(dx) + Math.abs(dz) > 4) continue;
        if (rad === 2 && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;

        if (isCollar) {
          const isRim = Math.abs(dx) === rad || Math.abs(dz) === rad;
          g.set(CX + dx, y, CZ + dz, isRim ? PAL.brassBright : PAL.brassDark, 'metallic_forged');
        } else if (isGrip) {
          const wrap = (y + dx + dz) % 4;
          const col = wrap === 0 ? PAL.leatherWarm : (wrap === 2 ? PAL.leatherDeep : PAL.leatherMid);
          g.set(CX + dx, y, CZ + dz, col, 'wood');
        } else if (isLanget && ((Math.abs(dx) === 2 && dz === 0) || (Math.abs(dz) === 2 && dx === 0))) {
          // Four longitudinal forged-iron langet reinforcement strips leading into vamplate
          g.set(CX + dx, y, CZ + dz, (y % 3 === 0 ? PAL.brassBright : PAL.ironDark), 'metallic_forged');
        } else {
          const grain = (y * 2 + dx * 3 + dz * 5) % 5;
          const col = grain === 0 ? PAL.woodDeep : (grain === 3 ? PAL.woodGrain : PAL.woodMid);
          g.set(CX + dx, y, CZ + dz, col, 'wood');
        }
      }
    }
  }

  // =========================================================================
  // 3. FLARED OCTAGONAL COLD-STEEL & BRASS VAMPLATE SHIELD (y = 75..91)
  // =========================================================================
  // Conical-octagonal handguard flaring out to r = 10 at y = 77 then tapering up to r = 3 at y = 90
  for (let y = 75; y <= 90; y += 1) {
    let outerR;
    if (y === 75) outerR = 4;
    else if (y === 76) outerR = 9;
    else if (y === 77) outerR = 10;
    else {
      const t = (y - 77) / 13;
      outerR = Math.max(3, Math.round(10 - t * 7.0));
    }
    const innerR = y >= 77 && y <= 84 ? Math.max(2, outerR - 2) : 0;

    for (let dx = -outerR; dx <= outerR; dx += 1) {
      for (let dz = -outerR; dz <= outerR; dz += 1) {
        // Crisp octagonal profile (Chebyshev + Manhattan blend)
        const cheb = Math.max(Math.abs(dx), Math.abs(dz));
        const man = Math.abs(dx) + Math.abs(dz);
        const octDist = Math.max(cheb, man * 0.72);
        if (octDist > outerR + 0.25) continue;
        if (innerR > 0 && octDist < innerR - 0.3 && Math.hypot(dx, dz) > 2.2) continue;

        const isBezel = (y === 76 || y === 77) && octDist >= outerR - 1.2;
        const isRadialRib = (dx === 0 || dz === 0 || Math.abs(dx) === Math.abs(dz)) && octDist >= outerR - 1.1;
        const isFrostRune = (y >= 81 && y <= 84) && ((Math.abs(dx) <= 1 && Math.abs(dz) >= outerR - 1) || (Math.abs(dz) <= 1 && Math.abs(dx) >= outerR - 1));

        if (isBezel) {
          g.set(CX + dx, y, CZ + dz, (y === 77 ? PAL.brassBright : PAL.brassMid), 'metallic_forged');
        } else if (isFrostRune) {
          g.set(CX + dx, y, CZ + dz, (y === 82 || y === 83) ? PAL.frostCore : PAL.frostBlue, 'emissive_rune');
        } else if (isRadialRib) {
          g.set(CX + dx, y, CZ + dz, PAL.frostEdge, 'metallic_forged');
        } else {
          const col = octDist >= outerR - 1.1 ? PAL.coldSteel : (y % 3 === 0 ? PAL.ironDark : PAL.steelMid);
          g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // Heavy forged brass collar & socket lugs locking the pike head onto the vamplate (y = 89..92)
  for (let y = 89; y <= 92; y += 1) {
    const rad = y <= 90 ? 4 : 3;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        const isRim = Math.abs(dx) === rad || Math.abs(dz) === rad;
        g.set(CX + dx, y, CZ + dz, y === 90 ? PAL.brassBright : (isRim ? PAL.coldSteel : PAL.ironDeep), 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 4. FOUR-RIBBED CRUCIFORM COLD-STEEL ARMOR-PIERCING PIKE HEAD (y = 91..127)
  //    128 voxels total => 2.0000m
  // =========================================================================
  const headStartY = 91;
  const headTipY = 127;
  const headH = headTipY - headStartY; // 36

  for (let y = headStartY; y <= headTipY; y += 1) {
    const t = (y - headStartY) / headH;
    const arm = Math.max(0, Math.round((1 - Math.pow(t, 0.85)) * 5.2));
    const core = Math.max(0, Math.round((1 - t) * 2.3));

    if (arm === 0) {
      g.set(CX, y, CZ, PAL.frostEdge, 'metallic_forged');
      continue;
    }

    // Dark-iron diamond core
    for (let dx = -core; dx <= core; dx += 1) {
      for (let dz = -core; dz <= core; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > core + 1) continue;
        const isDiagonalFrost = Math.abs(dx) === 1 && Math.abs(dz) === 1 && t >= 0.08 && t <= 0.65;
        if (isDiagonalFrost) {
          g.set(CX + dx, y, CZ + dz, (y % 4 === 0 ? PAL.frostCyan : PAL.frostDeep), y % 4 === 0 ? 'emissive_rune' : 'translucent_crystal');
        } else {
          g.set(CX + dx, y, CZ + dz, (y % 4 === 0 ? PAL.ironDark : PAL.ironDeep), 'metallic_forged');
        }
      }
    }

    // Four cruciform armor-piercing ribs (+X, -X, +Z, -Z) with frosty-white honed edges
    for (let k = 1; k <= arm; k += 1) {
      const isEdge = k === arm;
      const col = isEdge ? PAL.frostEdge : (k === arm - 1 ? PAL.coldSteel : PAL.steelMid);
      g.set(CX + k, y, CZ, col, 'metallic_forged');
      g.set(CX - k, y, CZ, col, 'metallic_forged');
      g.set(CX, y, CZ + k, col, 'metallic_forged');
      g.set(CX, y, CZ - k, col, 'metallic_forged');
      if (!isEdge && k <= arm - 1 && t < 0.72) {
        g.set(CX + k, y, CZ + 1, PAL.steelMid, 'metallic_forged');
        g.set(CX + k, y, CZ - 1, PAL.steelMid, 'metallic_forged');
        g.set(CX - k, y, CZ + 1, PAL.steelMid, 'metallic_forged');
        g.set(CX - k, y, CZ - 1, PAL.steelMid, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 5. STRUCTURAL INTEGRITY PRUNE & FINISH
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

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
