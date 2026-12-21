/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_prism_beetle_lance.js
 * Phase 4 Part B Craft - c6_mhg_wep_prism_beetle_lance (棱晶甲虫骑枪 / Prism Beetle Lance).
 * High-precision portable monster-forged heavy jousting lance sculpted at 1/64m (0.015625m)
 * grain for 1.75m human scale (~1.75m tall): multi-faceted iridescent prism beetle-horn lance
 * cone (`translucent_crystal` blue/violet/cyan facets + `emissive_rune` inner luminous veins +
 * sub-horn barb), four-lobed iridescent elytra vamplate handguard shield, silvered forged-iron
 * shaft and counterweight pommel (`metallic_forged`), and stitched dark-leather grip
 * (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_wep_prism_beetle_lance';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 36;
const DIM_Y = 116;
const DIM_Z = 36;

const CX = 18;
const CZ = 18;

const SIZE_M = Object.freeze([0.3438, 1.75, 0.3438]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'lance', 'polearm', 'monster_forged', 'portable']),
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
  category: 'lance',
  style: 'monster_forged',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '棱晶甲虫骑枪',
  nameEn: 'Prism Beetle Lance',
  category: 'weapon',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Silvered forged-iron shaft, pommel & vamplate trim (metallic_forged)
  ironDark: 0x3b4454,
  ironMid: 0x738299,
  ironSilver: 0xb5c4d9,
  ironBright: 0xe1ebf7,

  // Stitched dark leather grip
  gripDark: 0x1e1926,
  gripMid: 0x382e47,
  gripStitch: 0x57486e,

  // Iridescent beetle elytra carapace guard
  elytraDeep: 0x1c1b42,
  elytraCobalt: 0x264b8c,
  elytraTeal: 0x1d7d87,
  elytraViolet: 0x5c348f,
  elytraSheen: 0x4bc7ba,

  // Multi-faceted iridescent prism crystal horn (translucent_crystal)
  prismDeep: 0x2a328f,
  prismBlue: 0x3b78db,
  prismViolet: 0x7d45c7,
  prismMagenta: 0xb054d9,
  prismCyan: 0x35c9d6,
  prismAqua: 0x8ef2f5,

  // Inner luminous prism veins (emissive_rune)
  veinViolet: 0xd18cff,
  veinCyan: 0x5ef7ff,
  veinWhite: 0xebffff,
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
  // 1. GROUNDED SILVERED-IRON COUNTERWEIGHT POMMEL (y = 0..14, minY = 0)
  // =========================================================================
  g.box(CX, 0, CZ, CX, 2, CZ, PAL.ironBright, 'metallic_forged');
  g.box(CX - 1, 2, CZ - 1, CX + 1, 4, CZ + 1, PAL.ironSilver, 'metallic_forged');
  // Fluted counterweight bulb (y = 5..11)
  for (let y = 5; y <= 11; y += 1) {
    const rad = (y >= 6 && y <= 9) ? 3 : 2;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        const isRidge = Math.abs(dx) === rad || Math.abs(dz) === rad;
        if (y === 8 && isRidge) {
          g.set(CX + dx, y, CZ + dz, PAL.elytraTeal, 'wood');
        } else {
          const col = isRidge ? PAL.ironBright : (y === 7 ? PAL.ironDark : PAL.ironMid);
          g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }
  g.box(CX - 2, 12, CZ - 2, CX + 2, 14, CZ + 2, PAL.ironSilver, 'metallic_forged');

  // =========================================================================
  // 2. LEATHER-WRAPPED GRIP & SILVERED FORGED-IRON SHAFT (y = 15..38)
  // =========================================================================
  for (let y = 15; y <= 38; y += 1) {
    const isGrip = y <= 32;
    const rad = isGrip ? 2 : 2;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 3) continue;
        if (isGrip) {
          const spiral = (y + dx + dz) % 4;
          const col = spiral === 0 ? PAL.gripStitch : (spiral === 2 ? PAL.gripDark : PAL.gripMid);
          g.set(CX + dx, y, CZ + dz, col, 'wood');
        } else {
          const isEdge = Math.abs(dx) === 2 || Math.abs(dz) === 2;
          const col = isEdge ? PAL.ironSilver : PAL.ironMid;
          g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
    // Spiral silver wire inlay bands on grip
    if (y === 20 || y === 26) {
      for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
        g.set(CX + dx, y, CZ + dz, PAL.ironBright, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 3. IRIDESCENT ELYTRA VAMPLATE HANDGUARD SHIELD (y = 36..57)
  // =========================================================================
  // Conical fluted vamplate flaring from y = 36 up to y = 50, with 4 swept elytra wing-cases
  for (let y = 36; y <= 50; y += 1) {
    const t = (y - 36) / 14;
    const outerR = Math.round(3 + t * 7.2); // 3 -> 10
    const innerR = Math.max(0, outerR - 2);
    for (let dx = -outerR; dx <= outerR; dx += 1) {
      for (let dz = -outerR; dz <= outerR; dz += 1) {
        const r = Math.hypot(dx, dz);
        if (r > outerR + 0.35 || r < innerR - 0.5) continue;
        // Solid central core bridge inside vamplate
        const angle = Math.atan2(dz, dx);
        const lobeWave = Math.cos(angle * 4);
        // Sculpted 4-wing elytra silhouette notches between petals
        if (y >= 44 && lobeWave < -0.55 && r > outerR - 2) continue;

        const isOuterRim = r >= outerR - 0.8 || y === 36 || y === 50;
        const isDiagonalSpine = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && r >= 4;
        if (isOuterRim && (y === 36 || y === 50 || Math.abs(lobeWave) > 0.82)) {
          g.set(CX + dx, y, CZ + dz, PAL.ironSilver, 'metallic_forged');
        } else if (isDiagonalSpine && y >= 41) {
          g.set(CX + dx, y, CZ + dz, PAL.veinCyan, 'emissive_rune');
        } else {
          // Iridescent shift across azimuth & elevation
          const band = (Math.floor((angle + Math.PI) * 2.5) + Math.floor(y / 3)) % 4;
          const col = band === 0
            ? PAL.elytraCobalt
            : (band === 1 ? PAL.elytraTeal : (band === 2 ? PAL.elytraViolet : PAL.elytraDeep));
          g.set(CX + dx, y, CZ + dz, r >= outerR - 1.4 ? PAL.elytraSheen : col, 'wood');
        }
      }
    }
  }

  // Four swept pointed elytra wing-tips rising forward from the vamplate rim (y = 50..57)
  for (const [ux, uz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawConnectedLine(g, CX + ux * 9, 49, CZ + uz * 9, CX + ux * 10, 56, CZ + uz * 10, PAL.elytraTeal, 'wood', true);
    drawConnectedLine(g, CX + ux * 8, 49, CZ + uz * 8, CX + ux * 8, 54, CZ + uz * 8, PAL.ironBright, 'metallic_forged', false);
    g.set(CX + ux * 10, 57, CZ + uz * 10, PAL.ironBright, 'metallic_forged');
  }

  // =========================================================================
  // 4. FORGED SILVERED-IRON SOCKET & BEETLE MANDIBLE PRONGS (y = 39..66)
  // =========================================================================
  // Heavy internal & upper shaft core linking vamplate solidly to the prism lance cone
  for (let y = 39; y <= 59; y += 1) {
    const rad = y >= 50 ? 4 : 3;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 2) continue;
        const isEdge = Math.abs(dx) === rad || Math.abs(dz) === rad;
        const col = isEdge ? PAL.ironSilver : (y % 4 === 0 ? PAL.ironDark : PAL.ironMid);
        g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
      }
    }
  }

  // Two curved iridescent-chitin beetle mandible clasps embracing the crystal base (y = 52..67)
  for (const side of [1, -1]) {
    drawConnectedLine(g, CX + side * 4, 52, CZ, CX + side * 8, 58, CZ, PAL.elytraCobalt, 'wood', true);
    drawConnectedLine(g, CX + side * 8, 58, CZ, CX + side * 6, 66, CZ, PAL.elytraSheen, 'wood', false);
    g.set(CX + side * 6, 67, CZ, PAL.ironBright, 'metallic_forged');
  }

  // =========================================================================
  // 5. MULTI-FACETED IRIDESCENT PRISM BEETLE-HORN LANCE CONE (y = 58..111)
  //    translucent_crystal outer faceted cone + emissive_rune inner luminous veins
  // =========================================================================
  const coneBaseY = 58;
  const coneTopY = 111; // 112 voxels total => 1.7500m
  const coneH = coneTopY - coneBaseY; // 53

  for (let dy = 0; dy <= coneH; dy += 1) {
    const t = dy / coneH;
    const y = coneBaseY + dy;
    // Crisp faceted jousting lance taper (r = 6.5 -> 0.5)
    const baseR = 6.5 * Math.pow(1 - t, 0.88);
    const ri = Math.max(0, Math.ceil(baseR));

    if (ri === 0) {
      g.set(CX, y, CZ, PAL.prismAqua, 'translucent_crystal');
      continue;
    }

    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        const angle = Math.atan2(dz, dx);
        // Hexagonal prism facet modulation with gentle helical twist
        const twist = t * Math.PI * 1.35;
        const facetCos = Math.cos((angle + twist) * 3);
        const effR = baseR * (0.9 + 0.14 * Math.abs(facetCos));
        const r = Math.hypot(dx, dz);
        if (r > effR + 0.25) continue;

        // Inner luminous prismatic core & helical light veins (emissive_rune)
        const isCore = r <= Math.max(1.1, baseR * 0.32) && y <= coneTopY - 3;
        const isHelixVein = r >= effR - 1.05 && Math.abs(facetCos) < 0.16 && y <= coneTopY - 5;
        const isIronRib = y <= 84 && r >= effR - 0.9 && Math.abs(Math.sin((angle - twist) * 2)) < 0.18;

        if (isCore) {
          const coreCol = r <= 0.8 ? PAL.veinWhite : (dy % 4 < 2 ? PAL.veinCyan : PAL.veinViolet);
          g.set(CX + dx, y, CZ + dz, coreCol, 'emissive_rune');
        } else if (isIronRib) {
          g.set(CX + dx, y, CZ + dz, (dy % 3 === 0 ? PAL.ironBright : PAL.ironSilver), 'metallic_forged');
        } else if (isHelixVein) {
          g.set(CX + dx, y, CZ + dz, (dy % 5 < 3 ? PAL.veinCyan : PAL.veinViolet), 'emissive_rune');
        } else {
          // Multi-faceted iridescent blue / violet / magenta / cyan crystal faces
          const sector = Math.floor((((angle + twist + Math.PI) / (Math.PI * 2)) * 6) + t * 2) % 6;
          const col = sector === 0
            ? PAL.prismDeep
            : (sector === 1
              ? PAL.prismBlue
              : (sector === 2
                ? PAL.prismCyan
                : (sector === 3
                  ? PAL.prismAqua
                  : (sector === 4 ? PAL.prismViolet : PAL.prismMagenta))));
          g.set(CX + dx, y, CZ + dz, col, 'translucent_crystal');
        }
      }
    }
  }

  // Iconic beetle sub-horn crystal barb branching from the lower cone (y = 65..77, +X)
  drawConnectedLine(g, CX + 4, 65, CZ, CX + 9, 71, CZ, PAL.prismViolet, 'translucent_crystal', true);
  drawConnectedLine(g, CX + 9, 71, CZ, CX + 8, 77, CZ, PAL.prismCyan, 'translucent_crystal', false);
  drawConnectedLine(g, CX + 5, 66, CZ, CX + 8, 72, CZ, PAL.veinCyan, 'emissive_rune', false);
  g.set(CX + 8, 78, CZ, PAL.prismAqua, 'translucent_crystal');

  // Counter-balance small dorsal chitin spur on opposite (-X) side (y = 64..72)
  drawConnectedLine(g, CX - 4, 64, CZ, CX - 8, 69, CZ, PAL.prismBlue, 'translucent_crystal', true);
  g.set(CX - 8, 70, CZ, PAL.prismAqua, 'translucent_crystal');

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
