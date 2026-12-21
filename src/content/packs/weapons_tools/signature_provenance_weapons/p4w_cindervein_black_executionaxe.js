/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_cindervein_black_executionaxe.js
 * Phase 4 Part B Craft - c9_wpn_cindervein_black_executionaxe (烬纹黑重斧 / Cindervein Black Greataxe).
 * High-precision portable provenance two-handed greataxe sculpted at 1/64m (0.015625m) grain
 * for 1.75m human scale (~1.41m tall): tall bearded crescent deep-vein black-iron axe blade
 * (`metallic_forged`) with honed steel cutting edge, red-copper inlay borders, and incised
 * glowing cinder-gold ore veins (`emissive_rune`), forged black-iron socket housing a furnace
 * seal emblem, downturned armor-piercing copper-and-iron back-beak, double-edged top spike,
 * charred oak haft wrapped in dual black oxhide grips with red-copper locking collars, and
 * grounded faceted copper pommel (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_wpn_cindervein_black_executionaxe';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 40;
const DIM_Y = 94;
const DIM_Z = 16;

const SX = 24;
const CZ = 8;

const SIZE_M = Object.freeze([0.5312, 1.4063, 0.1094]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'greataxe', 'axe', 'provenance', 'portable']),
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
  style: 'provenance_foundry',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '烬纹黑重斧',
  nameEn: 'Cindervein Black Greataxe',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Deep-vein black iron & honed steel blade (metallic_forged)
  blackIron: 0x201e24,
  slateIron: 0x3a3742,
  bevelDark: 0x696670,
  bevelMid: 0x99959c,
  edgeBright: 0xe6e1dc,

  // Hammered red-copper collars, borders & pommel (metallic_forged)
  copperDark: 0x7a3315,
  copperMid: 0xbd5626,
  copperBright: 0xe8834a,

  // Iron-core charred oak haft
  oakDeep: 0x332218,
  oakMid: 0x523929,
  oakGrain: 0x70503b,

  // Heat-resistant stitched black oxhide grips
  hideDeep: 0x1a1617,
  hideMid: 0x30292b,
  hideStitch: 0x524547,

  // Incised cinder-gold ore veins & furnace seal (emissive_rune)
  cinderRed: 0xdc4c18,
  cinderOrange: 0xf97316,
  cinderGold: 0xfbbf24,
  cinderCore: 0xfef08a,
});

function drawConnectedLine(g, x0, y0, z0, x1, y1, z1, col, mat = 'wood', thick = false) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  let prevX = Math.round(x0);
  let prevY = Math.round(y0);
  let prevZ = Math.round(z0);
  const stamp = (x, y, z) => {
    g.set(x, y, z, col, mat);
    if (thick) {
      g.set(x + 1, y, z, col, mat);
      g.set(x, y + 1, z, col, mat);
    }
  };
  stamp(prevX, prevY, prevZ);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    if (nx !== prevX) {
      stamp(nx, prevY, prevZ);
      prevX = nx;
    }
    if (ny !== prevY) {
      stamp(prevX, ny, prevZ);
      prevY = ny;
    }
    if (nz !== prevZ) {
      stamp(prevX, prevY, nz);
      prevZ = nz;
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. GROUNDED FACETED RED-COPPER POMMEL (y = 0..7, minY = 0, no pedestal)
  // =========================================================================
  g.box(SX - 1, 0, CZ - 1, SX + 1, 1, CZ + 1, PAL.copperBright, 'metallic_forged');
  for (let y = 2; y <= 6; y += 1) {
    const rad = y >= 3 && y <= 5 ? 3 : 2;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        const isEdge = Math.abs(dx) === rad || Math.abs(dz) === rad;
        if (y === 4 && (dx === 0 || dz === 0) && isEdge) {
          g.set(SX + dx, y, CZ + dz, PAL.cinderGold, 'emissive_rune');
        } else {
          g.set(SX + dx, y, CZ + dz, isEdge ? PAL.copperBright : (y === 4 ? PAL.blackIron : PAL.copperDark), 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 2. CHARRED OAK HAFT, DUAL BLACK OXHIDE GRIPS & COPPER COLLARS (y = 7..61)
  // =========================================================================
  for (let y = 7; y <= 61; y += 1) {
    const isGrip = (y >= 10 && y <= 28) || (y >= 38 && y <= 54);
    const isCollar = y === 7 || y === 8 || y === 9 || y === 29 || y === 30 || y === 37 || y === 55 || y === 56 || y === 60 || y === 61;
    const rad = isCollar ? 2 : 2;

    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 3) continue;
        if (isCollar) {
          const isRim = Math.abs(dx) === 2 || Math.abs(dz) === 2;
          g.set(SX + dx, y, CZ + dz, isRim ? PAL.copperBright : PAL.copperDark, 'metallic_forged');
        } else if (isGrip) {
          const wrap = (y + dx + dz) % 4;
          if (wrap === 0 && (Math.abs(dx) === 2 || Math.abs(dz) === 2)) {
            g.set(SX + dx, y, CZ + dz, PAL.copperMid, 'metallic_forged');
          } else {
            const col = wrap === 1 ? PAL.hideStitch : (wrap === 3 ? PAL.hideDeep : PAL.hideMid);
            g.set(SX + dx, y, CZ + dz, col, 'wood');
          }
        } else {
          const grain = (y * 2 + dx * 3 + dz * 5) % 5;
          const col = grain === 0 ? PAL.oakDeep : (grain === 3 ? PAL.oakGrain : PAL.oakMid);
          g.set(SX + dx, y, CZ + dz, col, 'wood');
        }
      }
    }
  }

  // =========================================================================
  // 3. DEEP-VEIN BLACK-IRON SOCKET, FURNACE SEAL & BACK-BEAK (y = 60..89)
  // =========================================================================
  for (let y = 60; y <= 79; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
        const isTrim = y === 60 || y === 61 || y === 78 || y === 79;
        const isSeal = Math.abs(dz) === 3 && Math.abs(dx) <= 1 && y >= 68 && y <= 71;
        if (isSeal) {
          const isCenter = dx === 0 && (y === 69 || y === 70);
          g.set(SX + dx, y, CZ + dz, isCenter ? PAL.cinderCore : PAL.cinderOrange, 'emissive_rune');
        } else if (isTrim) {
          g.set(SX + dx, y, CZ + dz, (Math.abs(dx) === 3 || Math.abs(dz) === 3) ? PAL.copperBright : PAL.copperDark, 'metallic_forged');
        } else {
          const col = ((y + dx + dz) % 4 === 0) ? PAL.slateIron : PAL.blackIron;
          g.set(SX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // Downturned armor-piercing copper-and-iron back-beak (+X, x = SX+3..SX+13)
  drawConnectedLine(g, SX + 3, 73, CZ, SX + 9, 71, CZ, PAL.copperMid, 'metallic_forged', true);
  drawConnectedLine(g, SX + 9, 71, CZ, SX + 13, 66, CZ, PAL.bevelMid, 'metallic_forged', false);
  drawConnectedLine(g, SX + 3, 71, CZ, SX + 8, 69, CZ, PAL.blackIron, 'metallic_forged', true);
  g.set(SX + 13, 65, CZ, PAL.edgeBright, 'metallic_forged');
  // Small glowing ember vent at beak root
  g.set(SX + 6, 72, CZ + 1, PAL.cinderGold, 'emissive_rune');
  g.set(SX + 6, 72, CZ - 1, PAL.cinderGold, 'emissive_rune');

  // Double-edged top armor-piercing spear finial (y = 80..89 => 90 voxels => 1.4063m)
  for (let y = 80; y <= 89; y += 1) {
    const t = (y - 80) / 9;
    const hw = Math.max(0, Math.round(2.4 * (1 - t)));
    if (hw === 0) {
      g.set(SX, y, CZ, PAL.edgeBright, 'metallic_forged');
      continue;
    }
    for (let dx = -hw; dx <= hw; dx += 1) {
      const ad = Math.abs(dx);
      const halfZ = ad === hw ? 0 : 1;
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        if (ad === hw) {
          g.set(SX + dx, y, CZ + dz, PAL.edgeBright, 'metallic_forged');
        } else if (dx === 0 && dz === 0 && y <= 85) {
          g.set(SX, y, CZ, PAL.cinderGold, 'emissive_rune');
        } else if (dx === 0) {
          g.set(SX, y, CZ + dz, PAL.copperBright, 'metallic_forged');
        } else {
          g.set(SX + dx, y, CZ + dz, PAL.blackIron, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 4. TALL BEARDED CRESCENT BLACK-IRON BLADE WITH CINDERVEIN GROOVES
  //    (-X wing, x = 4..SX-3, y = 50..85)
  // =========================================================================
  for (let y = 50; y <= 85; y += 1) {
    const u = (y - 67.5) / 17.5; // -1 at lower beard tip, +1 at upper horn tip
    // Classic sweeping executioner's crescent cutting profile
    const reach = Math.round(16 + u * u * 3.8); // 16 at belly -> 20 at upper/lower tips
    const leftX = Math.max(4, SX - reach);

    // Deeply scalloped lower beard cutout below socket (y < 60) & upper neck taper (y > 78)
    let rightX = SX - 3;
    if (y < 60) {
      const bt = (60 - y) / 10;
      rightX = SX - Math.round(4 + bt * 6.5);
    } else if (y > 78) {
      const ut = (y - 78) / 7;
      rightX = SX - Math.round(3 + ut * 7.5);
    }

    for (let x = leftX; x <= rightX; x += 1) {
      const fromEdge = x - leftX;
      // Bevel cross-section: razor 1-voxel edge -> bevel -> thick forged cheek
      const halfZ = fromEdge === 0 ? 0 : (fromEdge <= 2 ? 1 : 2);
      const isCinderVein = fromEdge >= 4 && fromEdge <= 13 && ((x + Math.floor(y * 0.7)) % 7 === 0);
      const isCopperTrim = fromEdge === 3 || y === 50 || y === 85 || (y < 60 && x === rightX) || (y > 78 && x === rightX);

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        if (fromEdge === 0) {
          g.set(x, y, CZ + dz, PAL.edgeBright, 'metallic_forged');
        } else if (fromEdge <= 2) {
          g.set(x, y, CZ + dz, fromEdge === 1 ? PAL.bevelMid : PAL.bevelDark, 'metallic_forged');
        } else if (isCinderVein && Math.abs(dz) === halfZ) {
          // Glowing cinder-gold & ember-orange ore veins incised into both blade faces
          const vCol = (x + y) % 3 === 0 ? PAL.cinderGold : ((x + y) % 3 === 1 ? PAL.cinderOrange : PAL.cinderRed);
          g.set(x, y, CZ + dz, vCol, 'emissive_rune');
        } else if (isCopperTrim) {
          g.set(x, y, CZ + dz, (Math.abs(dz) === halfZ ? PAL.copperBright : PAL.copperMid), 'metallic_forged');
        } else {
          const col = ((x + y + dz) % 4 === 0) ? PAL.slateIron : PAL.blackIron;
          g.set(x, y, CZ + dz, col, 'metallic_forged');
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
