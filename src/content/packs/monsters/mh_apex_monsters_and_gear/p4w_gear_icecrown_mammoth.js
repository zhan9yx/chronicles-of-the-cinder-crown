/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p4w_gear_icecrown_mammoth.js
 * Phase 4 Part B Craft - c7_apex_gear_icecrown_mammoth (冻牙重战锤 / Mammoth Frost-Tusk Warhammer).
 * High-precision portable apex monster-forged two-handed warhammer sculpted at 1/64m (0.015625m)
 * grain for 1.75m human scale (~1.38m tall): twin truncated mammoth ivory tusks bound into a
 * riveted cold-iron hammer housing (`metallic_forged`) with brass corner studs, faceted glacial
 * ice-crystal strike prongs (`translucent_crystal`) and frost-rune vents (`emissive_rune`), a
 * three-pronged glacial icecrown top spire, tundra fur-wrapped ironwood haft, and grounded
 * cold-iron icebreaker pommel (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_apex_gear_icecrown_mammoth';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 48;
const DIM_Y = 92;
const DIM_Z = 22;

const CX = 24;
const CZ = 11;

const SIZE_M = Object.freeze([0.6718, 1.375, 0.2032]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'warhammer', 'hammer', 'monster_forged', 'portable']),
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
  category: 'warhammer',
  style: 'monster_forged',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '冻牙重战锤',
  nameEn: 'Mammoth Frost-Tusk Warhammer',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Cold-iron hammer housing, clamping bands & pommel (metallic_forged)
  ironDeep: 0x1e293b,
  ironMid: 0x384963,
  ironSteel: 0x627999,
  ironBright: 0x9db4cf,

  // Hammered brass studs & pommel finial (metallic_forged)
  brassDark: 0x855a1c,
  brassGold: 0xe0a938,

  // Ironwood haft & tundra mammoth-fur grip
  woodDark: 0x452b18,
  woodMid: 0x6e482b,
  woodGrain: 0x8f623e,
  furDark: 0x2b1b12,
  furMid: 0x4a3224,
  furFrost: 0x7a6558,

  // Truncated mammoth ivory tusks
  ivoryShadow: 0xb3aa98,
  ivoryMid: 0xd6cfc0,
  ivoryPale: 0xede8dc,
  ivoryBright: 0xfaf7f0,

  // Faceted glacial ice-crystal strike prongs & crown spire (translucent_crystal)
  iceDeep: 0x1a7db5,
  iceBlue: 0x4cc9ff,
  iceBright: 0xbceeff,

  // Bioluminescent permafrost rune vents & core (emissive_rune)
  frostCyan: 0x6ee7ff,
  frostCore: 0xebfcff,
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
      g.set(x, y, z + 1, col, mat);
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
  // 1. GROUNDED COLD-IRON ICEBREAKER POMMEL (y = 0..7, minY = 0, no pedestal)
  // =========================================================================
  g.box(CX, 0, CZ, CX, 1, CZ, PAL.brassGold, 'metallic_forged');
  g.box(CX - 1, 1, CZ - 1, CX + 1, 2, CZ + 1, PAL.ironSteel, 'metallic_forged');
  for (let y = 3; y <= 6; y += 1) {
    const rad = (y === 4 || y === 5) ? 3 : 2;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        const isEdge = Math.abs(dx) === rad || Math.abs(dz) === rad;
        const col = (y === 4 && (Math.abs(dx) === 3 || Math.abs(dz) === 3))
          ? PAL.brassGold
          : (isEdge ? PAL.ironSteel : PAL.ironDeep);
        g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 2. IRONWOOD HAFT & TUNDRA MAMMOTH-FUR GRIP (y = 7..60)
  // =========================================================================
  for (let y = 7; y <= 60; y += 1) {
    const isGrip = y >= 14 && y <= 38;
    const isFurRuff = y >= 54 && y <= 58;
    const isCollar = y === 7 || y === 12 || y === 13 || y === 39 || y === 40 || y === 59 || y === 60;
    const rad = isFurRuff ? 3 : (isCollar ? 3 : 2);

    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        if (isCollar) {
          const isRim = Math.abs(dx) === rad || Math.abs(dz) === rad;
          const isStud = isRim && (dx === 0 || dz === 0) && (y === 13 || y === 39 || y === 59);
          const col = isStud ? PAL.brassGold : (isRim ? PAL.ironBright : PAL.ironMid);
          g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
        } else if (isFurRuff) {
          // Shaggy frosted mammoth-pelt neck ruff
          const tuft = (y * 3 + dx * 5 + dz * 7) % 5;
          const col = tuft === 0 ? PAL.furFrost : (tuft === 2 ? PAL.furDark : PAL.furMid);
          g.set(CX + dx, y, CZ + dz, col, 'wood');
        } else if (isGrip) {
          // Spiral fur-and-leather wrapped heavy grip
          const wrap = (y + dx + dz) % 5;
          if (wrap === 0 && (Math.abs(dx) === 2 || Math.abs(dz) === 2)) {
            g.set(CX + dx, y, CZ + dz, PAL.brassDark, 'metallic_forged');
          } else {
            const col = wrap === 1 ? PAL.furFrost : (wrap === 3 ? PAL.furDark : PAL.furMid);
            g.set(CX + dx, y, CZ + dz, col, 'wood');
          }
        } else {
          // Fluted ironwood shaft
          const grain = (y * 2 + dx * 3 + dz) % 6;
          const col = grain === 0 ? PAL.woodDark : (grain === 3 ? PAL.woodGrain : PAL.woodMid);
          g.set(CX + dx, y, CZ + dz, col, 'wood');
        }
      }
    }
  }

  // =========================================================================
  // 3. CENTRAL COLD-IRON HAMMER HOUSING & FROST-RUNE VENTS (y = 59..75)
  // =========================================================================
  for (let y = 59; y <= 75; y += 1) {
    const isTopBot = y === 59 || y === 60 || y === 74 || y === 75;
    for (let dx = -6; dx <= 6; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        if (Math.abs(dx) === 6 && Math.abs(dz) === 6) continue;
        if (isTopBot && Math.abs(dx) + Math.abs(dz) > 9) continue;

        const isBrassCorner = Math.abs(dx) >= 4 && Math.abs(dz) >= 4 && (y === 61 || y === 73);
        const isFrostVent = Math.abs(dz) === 6 && Math.abs(dx) <= 2 && Math.abs(y - 67) <= 2 && (Math.abs(dx) + Math.abs(y - 67) <= 2);

        if (isFrostVent) {
          const isCenter = dx === 0 && y === 67;
          g.set(CX + dx, y, CZ + dz, isCenter ? PAL.frostCore : PAL.frostCyan, 'emissive_rune');
        } else if (isBrassCorner) {
          g.set(CX + dx, y, CZ + dz, PAL.brassGold, 'metallic_forged');
        } else {
          const isEdge = Math.abs(dx) === 6 || Math.abs(dz) === 6 || y === 59 || y === 75;
          const col = isEdge ? PAL.ironSteel : (y % 4 === 0 ? PAL.ironDeep : PAL.ironMid);
          g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 4. TWIN TRUNCATED MAMMOTH FROST-TUSK HEADS & GLACIAL PRONGS (dx = 6..21)
  // =========================================================================
  for (const side of [-1, 1]) {
    // Sweeping slightly down-curved mammoth ivory tusk barrel (dx = 6..17)
    for (let d = 6; d <= 17; d += 1) {
      const t = (d - 6) / 11;
      const x = CX + side * d;
      const cy = Math.round(67 - t * t * 2.2); // gentle natural downward mammoth tusk sweep
      const radY = Math.round(6.6 - t * 1.1);  // 7 -> 5
      const radZ = Math.round(6.2 - t * 1.0);  // 6 -> 5

      for (let dy = -radY; dy <= radY; dy += 1) {
        for (let dz = -radZ; dz <= radZ; dz += 1) {
          const norm = (dy * dy) / ((radY + 0.3) * (radY + 0.3)) + (dz * dz) / ((radZ + 0.3) * (radZ + 0.3));
          if (norm > 1.0) continue;

          // Heavy cold-iron clamping band around mid-tusk (d = 10..12)
          if (d >= 10 && d <= 12 && norm >= 0.72) {
            const isStud = d === 11 && (dy === 0 || dz === 0);
            g.set(x, cy + dy, CZ + dz, isStud ? PAL.brassGold : (d === 11 ? PAL.ironDeep : PAL.ironSteel), 'metallic_forged');
          } else if (d === 17 && norm <= 0.32) {
            // Glowing permafrost rune core at the center of the strike face
            g.set(x, cy + dy, CZ + dz, norm <= 0.12 ? PAL.frostCore : PAL.frostCyan, 'emissive_rune');
          } else {
            // Fluted mammoth ivory enamel with subtle shadow striations
            const flute = Math.atan2(dz, dy);
            const ridge = Math.sin(flute * 6) > 0.35;
            const col = dy < -2
              ? PAL.ivoryShadow
              : (ridge ? PAL.ivoryBright : (d % 3 === 0 ? PAL.ivoryMid : PAL.ivoryPale));
            g.set(x, cy + dy, CZ + dz, col, 'wood');
          }
        }
      }
    }

    // Faceted glacial ice-crystal impact prongs jutting from both strike faces (d = 17..21)
    const faceCy = 65;
    const prongOffsets = [
      [0, 0, 4],
      [-3, -2, 3],
      [-3, 2, 3],
      [3, -2, 3],
      [3, 2, 3],
    ];
    for (const [py, pz, len] of prongOffsets) {
      for (let k = 0; k <= len; k += 1) {
        const px = CX + side * (17 + k);
        const r = k <= 1 ? 1 : 0;
        const col = k === len ? PAL.iceBright : (k >= len - 1 ? PAL.iceBlue : PAL.iceDeep);
        if (r === 1) {
          g.set(px, faceCy + py, CZ + pz, col, 'translucent_crystal');
          g.set(px, faceCy + py + 1, CZ + pz, col, 'translucent_crystal');
          g.set(px, faceCy + py - 1, CZ + pz, col, 'translucent_crystal');
          g.set(px, faceCy + py, CZ + pz + 1, col, 'translucent_crystal');
          g.set(px, faceCy + py, CZ + pz - 1, col, 'translucent_crystal');
        } else {
          g.set(px, faceCy + py, CZ + pz, col, 'translucent_crystal');
        }
      }
    }
  }

  // =========================================================================
  // 5. ICECROWN GLACIAL TOP SPIRE & CROWN TINES (y = 75..87)
  // =========================================================================
  // Cold-iron crown collar base (y = 75..77)
  for (let y = 75; y <= 77; y += 1) {
    const rad = y === 75 ? 4 : 3;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        g.set(CX + dx, y, CZ + dz, (Math.abs(dx) === rad || Math.abs(dz) === rad) ? PAL.ironBright : PAL.ironDeep, 'metallic_forged');
      }
    }
  }

  // Central faceted translucent glacial ice spire (y = 77..87 => 88 voxels => 1.375m)
  for (let y = 77; y <= 87; y += 1) {
    const t = (y - 77) / 10;
    const rad = Math.max(0, Math.round(3.2 * (1 - t)));
    if (rad === 0) {
      g.set(CX, y, CZ, PAL.iceBright, 'translucent_crystal');
      continue;
    }
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        if (dx === 0 && dz === 0 && y <= 84) {
          g.set(CX, y, CZ, y >= 82 ? PAL.frostCore : PAL.frostCyan, 'emissive_rune');
        } else {
          const col = (Math.abs(dx) === rad || Math.abs(dz) === rad)
            ? (y >= 82 ? PAL.iceBright : PAL.iceBlue)
            : PAL.iceDeep;
          g.set(CX + dx, y, CZ + dz, col, 'translucent_crystal');
        }
      }
    }
  }

  // Two angled glacial crown side-tines flanking the main spire (y = 75..82)
  for (const side of [-1, 1]) {
    drawConnectedLine(g, CX + side * 4, 75, CZ, CX + side * 7, 81, CZ, PAL.iceBlue, 'translucent_crystal', true);
    g.set(CX + side * 8, 82, CZ, PAL.iceBright, 'translucent_crystal');
  }

  // =========================================================================
  // 6. STRUCTURAL INTEGRITY PRUNE & FINISH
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
export const kineticParts = Object.freeze([]);
