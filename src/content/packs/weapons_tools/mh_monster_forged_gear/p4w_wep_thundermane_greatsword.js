/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_thundermane_greatsword.js
 * Phase 4 Part B Craft - c6_mhg_wep_thundermane_greatsword (雷鬃大剑 / Thundermane Lion Fang Greatsword).
 * High-precision portable monster-forged two-handed greatsword sculpted at 1/64m (0.015625m)
 * grain for 1.75m human scale (~1.59m tall): heavy dark-iron and honed steel broadblade with a
 * zigzagging cyan-gold lightning fuller conduit (`emissive_rune`), six conductive golden-mane
 * ivory-fang dorsal serrations, a roaring aged-bronze lion-jaw crossguard with sweeping mane
 * horns and glowing thunder eyes, indigo cord-wrapped leather grip, and clawed bronze pommel
 * (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_wep_thundermane_greatsword';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 38;
const DIM_Y = 106;
const DIM_Z = 18;

const CX = 19;
const CZ = 9;

const SIZE_M = Object.freeze([0.5156, 1.5938, 0.1718]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'greatsword', 'monster_forged', 'portable']),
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
  category: 'greatsword',
  style: 'monster_forged',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '雷鬃大剑',
  nameEn: 'Thundermane Lion Fang Greatsword',
  category: 'weapon',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Dark forged iron & honed steel blade (metallic_forged)
  ironDark: 0x262b36,
  ironMid: 0x454e5e,
  steelMid: 0x7a8699,
  steelBright: 0xc9d5e6,

  // Aged bronze lion-jaw crossguard & pommel (metallic_forged)
  bronzeDark: 0x573b1d,
  bronzeMid: 0x94662e,
  bronzeBright: 0xd49d46,
  paleGold: 0xf0cc75,

  // Conductive golden lion-mane ridges
  maneDeep: 0x854d14,
  maneGold: 0xc9841e,
  maneBright: 0xf2b938,

  // Lion fang & bone serrations
  boneMid: 0xc2b69f,
  bonePale: 0xe3dac8,
  fangWhite: 0xf7f2e6,

  // Indigo leather cord-wrapped two-handed grip
  indigoDeep: 0x1a1d38,
  indigoMid: 0x2d3561,
  indigoRidge: 0x46528c,

  // Crackling thunder arc conduit & lion eyes (emissive_rune)
  thunderGold: 0xffe066,
  thunderCyan: 0x4df0ff,
  thunderWhite: 0xe8ffff,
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
  // 1. GROUNDED CLAWED BRONZE POMMEL (y = 0..8, minY = 0, no pedestal)
  // =========================================================================
  g.box(CX, 0, CZ, CX, 1, CZ, PAL.paleGold, 'metallic_forged');
  g.box(CX - 1, 1, CZ - 1, CX + 1, 2, CZ + 1, PAL.bronzeBright, 'metallic_forged');
  for (let y = 3; y <= 6; y += 1) {
    const rad = y === 4 || y === 5 ? 3 : 2;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        const isEdge = Math.abs(dx) === rad || Math.abs(dz) === rad;
        g.set(CX + dx, y, CZ + dz, isEdge ? PAL.bronzeBright : (y === 4 ? PAL.bronzeDark : PAL.bronzeMid), 'metallic_forged');
      }
    }
  }
  // Glowing thunder-gem inset on pommel faces
  g.set(CX, 4, CZ + 3, PAL.thunderCyan, 'emissive_rune');
  g.set(CX, 4, CZ - 3, PAL.thunderCyan, 'emissive_rune');
  g.box(CX - 2, 7, CZ - 2, CX + 2, 8, CZ + 2, PAL.bronzeMid, 'metallic_forged');

  // =========================================================================
  // 2. INDIGO LEATHER CORD-WRAPPED TWO-HANDED GRIP (y = 9..28)
  // =========================================================================
  for (let y = 9; y <= 28; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 3) continue;
        if (y === 9 || y === 27 || y === 28) {
          g.set(CX + dx, y, CZ + dz, (Math.abs(dx) === 2 || Math.abs(dz) === 2) ? PAL.bronzeBright : PAL.bronzeDark, 'metallic_forged');
        } else {
          const cord = (y + dx + dz) % 4;
          if (cord === 0 && (Math.abs(dx) === 2 || Math.abs(dz) === 2)) {
            g.set(CX + dx, y, CZ + dz, PAL.paleGold, 'metallic_forged');
          } else {
            const col = cord === 1 ? PAL.indigoRidge : (cord === 3 ? PAL.indigoDeep : PAL.indigoMid);
            g.set(CX + dx, y, CZ + dz, col, 'wood');
          }
        }
      }
    }
  }

  // =========================================================================
  // 3. ROARING BRONZE LION-JAW CROSSGUARD & MANE HORNS (y = 28..40)
  // =========================================================================
  // Heavy sculpted aged-bronze lion skull bolster
  for (let y = 28; y <= 37; y += 1) {
    const t = (y - 28) / 9;
    const rx = Math.round(4 + Math.sin(t * Math.PI) * 3.5);
    const rz = Math.round(2.5 + Math.sin(t * Math.PI) * 2.2);
    for (let dx = -rx; dx <= rx; dx += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        if ((dx * dx) / ((rx + 0.5) * (rx + 0.5)) + (dz * dz) / ((rz + 0.5) * (rz + 0.5)) > 1.05) continue;
        const isManeRuff = Math.abs(dx) >= rx - 1 && y >= 31;
        if (isManeRuff) {
          g.set(CX + dx, y, CZ + dz, (y % 2 === 0 ? PAL.maneGold : PAL.maneBright), 'wood');
        } else {
          const isHighlight = Math.abs(dz) === rz || y === 37;
          g.set(CX + dx, y, CZ + dz, isHighlight ? PAL.bronzeBright : (y <= 30 ? PAL.bronzeDark : PAL.bronzeMid), 'metallic_forged');
        }
      }
    }
  }

  // Glowing cyan lightning eyes on front (+Z) and back (-Z) lion skull faces
  for (const sz of [1, -1]) {
    g.set(CX - 2, 34, CZ + sz * 4, PAL.thunderCyan, 'emissive_rune');
    g.set(CX + 2, 34, CZ + sz * 4, PAL.thunderCyan, 'emissive_rune');
    g.set(CX - 2, 33, CZ + sz * 4, PAL.thunderWhite, 'emissive_rune');
    g.set(CX + 2, 33, CZ + sz * 4, PAL.thunderWhite, 'emissive_rune');
    // Ivory lion canine fangs clamping the blade ricasso
    drawConnectedLine(g, CX - 3, 36, CZ + sz * 3, CX - 3, 39, CZ + sz * 2, PAL.fangWhite, 'wood', false);
    drawConnectedLine(g, CX + 3, 36, CZ + sz * 3, CX + 3, 39, CZ + sz * 2, PAL.fangWhite, 'wood', false);
  }

  // Sweeping golden-mane & ivory-horn quillons arcing outward and upward
  for (const side of [-1, 1]) {
    drawConnectedLine(g, CX + side * 6, 32, CZ, CX + side * 11, 34, CZ, PAL.bronzeMid, 'metallic_forged', true);
    drawConnectedLine(g, CX + side * 11, 34, CZ, CX + side * 15, 39, CZ, PAL.maneGold, 'wood', true);
    drawConnectedLine(g, CX + side * 15, 39, CZ, CX + side * 16, 42, CZ, PAL.fangWhite, 'wood', false);
    // Secondary lower bronze claw spur under each quillon
    drawConnectedLine(g, CX + side * 8, 31, CZ, CX + side * 11, 29, CZ, PAL.bronzeBright, 'metallic_forged', false);
  }

  // =========================================================================
  // 4. HEAVY SERRATED THUNDERMANE BROADBLADE & LIGHTNING CONDUIT (y = 36..101)
  // =========================================================================
  const bladeStartY = 36;
  const bladeTipY = 101; // 102 voxels => 1.5938m

  for (let y = bladeStartY; y <= bladeTipY; y += 1) {
    // Broad chopper blade widening subtly through mid-belly, then cleaving to a crisp point
    let halfW;
    if (y > 86) {
      const tt = (y - 86) / (bladeTipY - 86);
      halfW = Math.max(0, Math.round(7.5 * (1 - tt)));
    } else {
      const tb = (y - bladeStartY) / (86 - bladeStartY);
      halfW = Math.round(6.6 + Math.sin(tb * Math.PI) * 1.4); // 7..8
    }

    // Center-line slightly shifted for asymmetric cleaver-greatsword silhouette
    const leftEdge = -halfW;
    const rightEdge = halfW;

    if (halfW === 0) {
      g.set(CX, y, CZ, PAL.steelBright, 'metallic_forged');
      continue;
    }

    const zig = Math.round(Math.sin(y * 0.42) * 1.4);

    for (let dx = leftEdge; dx <= rightEdge; dx += 1) {
      const distRight = rightEdge - dx; // distance from honed cutting edge (+X)
      const distLeft = dx - leftEdge;   // distance from dorsal spine (-X)

      // Cross-section thickness: razor thin at cutting edge, thick fuller & reinforced spine
      let halfZ = 2;
      if (distRight === 0) halfZ = 0;
      else if (distRight === 1) halfZ = 1;
      else if (distLeft <= 1 && y <= 88) halfZ = 2;
      else if (Math.abs(dx) <= 2 && y <= 88) halfZ = 2;
      else halfZ = 1;

      const isConduit = Math.abs(dx) <= 1 && y >= 39 && y <= 89;
      const isSparkBranch = y >= 44 && y <= 84 && (y - 44) % 8 === 0 && dx <= 0 && dx >= leftEdge + 2;

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        if (isConduit && Math.abs(dz) <= 1) {
          const col = dx === zig
            ? PAL.thunderWhite
            : ((y + dx) % 3 === 0 ? PAL.thunderCyan : PAL.thunderGold);
          g.set(CX + dx, y, CZ + dz, col, 'emissive_rune');
        } else if (isSparkBranch && dz === 0) {
          g.set(CX + dx, y, CZ, PAL.thunderCyan, 'emissive_rune');
        } else if (distRight === 0) {
          // Razor honed pale-gold / bright-steel edge
          g.set(CX + dx, y, CZ + dz, (y % 4 === 0 ? PAL.paleGold : PAL.steelBright), 'metallic_forged');
        } else if (distRight === 1) {
          g.set(CX + dx, y, CZ + dz, PAL.steelMid, 'metallic_forged');
        } else if (distLeft <= 1 && y <= 90) {
          // Conductive golden lion-mane ridge plate along dorsal spine (-X)
          const col = distLeft === 0
            ? (y % 3 === 0 ? PAL.maneBright : PAL.maneGold)
            : PAL.maneDeep;
          g.set(CX + dx, y, CZ + dz, col, 'wood');
        } else {
          // Dark forged iron blade core with forged steel bevel sheen
          const col = (Math.abs(dz) === halfZ && dx > 0) ? PAL.ironMid : PAL.ironDark;
          g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }

    // Six conductive golden-mane & ivory lion-fang dorsal serrations along the -X spine
    if (y >= 44 && y <= 84 && (y - 44) % 8 === 0) {
      const baseX = CX - halfW;
      drawConnectedLine(g, baseX, y, CZ, baseX - 4, y + 3, CZ, PAL.maneGold, 'wood', true);
      drawConnectedLine(g, baseX - 4, y + 3, CZ, baseX - 6, y + 6, CZ, PAL.bonePale, 'wood', false);
      g.set(baseX - 6, y + 6, CZ, PAL.fangWhite, 'wood');
      g.set(baseX - 5, y + 5, CZ, PAL.thunderGold, 'emissive_rune');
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
