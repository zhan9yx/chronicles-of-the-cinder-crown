/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_highland_twinblade_greataxe.js
 * Phase 4 Part B Craft - c9_wpn_highland_twinblade_greataxe (山国双刃斧 / Highland Twinblade Greataxe).
 * High-precision portable provenance symmetrical double-bitted greataxe sculpted at 1/64m
 * (0.015625m) grain for 1.75m human scale (~1.41m tall): symmetrical twin crescent dark-steel
 * axe wings (`metallic_forged`) with snow-bright honed white-steel edges, pierced highland
 * lightening cutouts, and raised hammered-brass mountain-chevron inlays, riveted brass-and-steel
 * central socket housing faceted clan-ruby crests (`translucent_crystal` + `emissive_rune`),
 * diamond-section top spear finial, seasoned oak haft with dual stitched leather grips, and
 * grounded square brass mountain-block pommel (minY = 0, groundOffsetY = 0, zero pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_wpn_highland_twinblade_greataxe';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 44;
const DIM_Y = 94;
const DIM_Z = 16;

const CX = 22;
const CZ = 8;

const SIZE_M = Object.freeze([0.6094, 1.4063, 0.1094]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'greataxe', 'battleaxe', 'axe', 'provenance', 'portable']),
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
  category: 'greataxe',
  style: 'provenance_highland',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '山国双刃斧',
  nameEn: 'Highland Twinblade Greataxe',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Black-steel cheeks & snow-bright honed white-steel edges (metallic_forged)
  blackSteel: 0x2a303a,
  slateSteel: 0x454e5e,
  steelMid: 0x8996a8,
  steelLight: 0xc4cedb,
  edgeWhite: 0xf2f6fa,

  // Hammered mountain-brass chevrons, socket boss & square pommel (metallic_forged)
  brassDark: 0x855e1a,
  brassMid: 0xc2922f,
  brassBright: 0xebb949,

  // Seasoned highland oak haft
  oakDeep: 0x573b22,
  oakMid: 0x855e38,
  oakLight: 0xa87c4f,

  // Stitched chestnut leather two-handed grips
  leatherDeep: 0x2e1b10,
  leatherMid: 0x54331f,
  leatherWarm: 0x784a2d,

  // Clan-ruby socket crests (translucent_crystal + emissive_rune)
  rubyDeep: 0x991b1b,
  rubyBright: 0xef4444,
  rubyGlow: 0xff8f8f,
});

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. GROUNDED SQUARE BRASS MOUNTAIN-BLOCK POMMEL (y = 0..7, minY = 0)
  // =========================================================================
  for (let y = 0; y <= 6; y += 1) {
    const rad = y === 0 || y === 6 ? 2 : 3;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (rad === 3 && Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
        const isEdge = Math.abs(dx) === rad || Math.abs(dz) === rad || y === 0 || y === 6;
        const isPeakInlay = y >= 2 && y <= 4 && (Math.abs(dx) === 3 || Math.abs(dz) === 3) && (dx === 0 || dz === 0);
        if (isPeakInlay) {
          g.set(CX + dx, y, CZ + dz, PAL.blackSteel, 'metallic_forged');
        } else {
          g.set(CX + dx, y, CZ + dz, isEdge ? PAL.brassBright : (y === 3 ? PAL.brassDark : PAL.brassMid), 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 2. SEASONED HIGHLAND OAK HAFT, DUAL LEATHER GRIPS & BRASS COLLARS (y = 7..60)
  // =========================================================================
  for (let y = 7; y <= 60; y += 1) {
    const isGrip = (y >= 9 && y <= 26) || (y >= 36 && y <= 52);
    const isCollar = y === 7 || y === 8 || y === 27 || y === 28 || y === 35 || y === 53 || y === 54 || y === 59 || y === 60;
    const rad = 2;

    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        if (isCollar) {
          const isRim = Math.abs(dx) === 2 || Math.abs(dz) === 2;
          g.set(CX + dx, y, CZ + dz, isRim ? PAL.brassBright : PAL.brassDark, 'metallic_forged');
        } else if (isGrip) {
          const wrap = (y + dx + dz) % 4;
          if (wrap === 0 && (Math.abs(dx) === 2 || Math.abs(dz) === 2) && y % 2 === 0) {
            g.set(CX + dx, y, CZ + dz, PAL.brassMid, 'metallic_forged');
          } else {
            const col = wrap === 1 ? PAL.leatherWarm : (wrap === 3 ? PAL.leatherDeep : PAL.leatherMid);
            g.set(CX + dx, y, CZ + dz, col, 'wood');
          }
        } else {
          const grain = (y * 2 + dx * 3 + dz * 5) % 5;
          const col = grain === 0 ? PAL.oakDeep : (grain === 3 ? PAL.oakLight : PAL.oakMid);
          g.set(CX + dx, y, CZ + dz, col, 'wood');
        }
      }
    }
  }

  // =========================================================================
  // 3. CENTRAL RIVETED BRASS-AND-STEEL SOCKET BOSS & TOP SPEAR FINIAL (y = 59..89)
  // =========================================================================
  for (let y = 60; y <= 79; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
        const isRuby = Math.abs(dz) === 3 && Math.abs(dx) <= 1 && y >= 68 && y <= 71;
        const isBrassFrame = y <= 62 || y >= 77 || Math.abs(dx) === 3 || (Math.abs(dz) === 3 && (y === 67 || y === 72));
        if (isRuby) {
          const isCore = dx === 0 && (y === 69 || y === 70);
          g.set(CX + dx, y, CZ + dz, isCore ? PAL.rubyGlow : (dx === 0 ? PAL.rubyBright : PAL.rubyDeep), isCore ? 'emissive_rune' : 'translucent_crystal');
        } else if (isBrassFrame) {
          const isBright = y === 60 || y === 79 || Math.abs(dx) === 3;
          g.set(CX + dx, y, CZ + dz, isBright ? PAL.brassBright : PAL.brassMid, 'metallic_forged');
        } else {
          g.set(CX + dx, y, CZ + dz, ((y + dx + dz) % 4 === 0) ? PAL.slateSteel : PAL.blackSteel, 'metallic_forged');
        }
      }
    }
  }

  // Diamond-section white-steel top thrusting spear finial (y = 80..89 => 90 voxels => 1.4063m)
  for (let y = 80; y <= 89; y += 1) {
    const t = (y - 80) / 9;
    const hw = Math.max(0, Math.round(2.5 * (1 - t)));
    if (hw === 0) {
      g.set(CX, y, CZ, PAL.edgeWhite, 'metallic_forged');
      continue;
    }
    for (let dx = -hw; dx <= hw; dx += 1) {
      const ad = Math.abs(dx);
      const halfZ = ad === hw ? 0 : 1;
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        if (ad === hw) {
          g.set(CX + dx, y, CZ + dz, PAL.edgeWhite, 'metallic_forged');
        } else if (dx === 0) {
          g.set(CX, y, CZ + dz, Math.abs(dz) === 1 ? PAL.brassBright : PAL.brassDark, 'metallic_forged');
        } else {
          g.set(CX + dx, y, CZ + dz, PAL.steelLight, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 4. SYMMETRICAL DOUBLE-BITTED CRESCENT HIGHLAND AXE WINGS (y = 54..85)
  //    Inlaid with raised hammered-brass mountain chevrons & pierced cutouts
  // =========================================================================
  for (const side of [-1, 1]) {
    for (let y = 54; y <= 85; y += 1) {
      const u = (y - 69.5) / 15.5; // -1..+1
      const outerD = Math.round(14 + u * u * 4.5); // 14 at waist -> 18 at upper/lower tips
      const inCutout = Math.abs(u) > 0.25 && Math.abs(u) < 0.72;
      const innerD = inCutout ? 7 : 3;

      for (let d = innerD; d <= outerD; d += 1) {
        const px = CX + side * d;
        const fromEdge = outerD - d;
        const halfZ = fromEdge === 0 ? 0 : (fromEdge <= 2 ? 1 : 2);

        // Raised hammered-brass mountain-peak chevron pattern sweeping across each wing
        const chevronDist = Math.abs((d - 8) - Math.abs(y - 69.5) * 0.38);
        const isChevron = chevronDist <= 1.05 && fromEdge >= 3;
        const isBorder = y === 54 || y === 85 || (inCutout && d === innerD);

        for (let dz = -halfZ; dz <= halfZ; dz += 1) {
          if (fromEdge === 0) {
            // Snow-bright honed white-steel crescent cutting edge
            g.set(px, y, CZ + dz, PAL.edgeWhite, 'metallic_forged');
          } else if (fromEdge <= 2) {
            // Satin silver-steel cutting bevel
            g.set(px, y, CZ + dz, fromEdge === 1 ? PAL.steelLight : PAL.steelMid, 'metallic_forged');
          } else if (isChevron || isBorder) {
            // Raised brass mountain-peak chevron & border trim
            const col = Math.abs(dz) === halfZ ? PAL.brassBright : PAL.brassMid;
            g.set(px, y, CZ + dz, col, 'metallic_forged');
          } else {
            // Forged dark gunmetal-steel axe cheek
            const col = ((d + y + dz) % 4 === 0) ? PAL.slateSteel : PAL.blackSteel;
            g.set(px, y, CZ + dz, col, 'metallic_forged');
          }
        }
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
