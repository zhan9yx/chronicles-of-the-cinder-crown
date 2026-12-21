/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p4w_gear_brimstone_twinsalamander.js
 * Phase 4 Part B Craft - c7_apex_gear_brimstone_twinsalamander (硫火双刃戟 / Brimstone Twin-Gland Halberd).
 * High-precision portable apex monster-forged two-handed halberd sculpted at 1/64m (0.015625m)
 * grain for 1.75m human scale (~1.66m tall): twin bulging brimstone-sulfur and acid-venom
 * salamander glands (`translucent_crystal` + `emissive_rune`) mounted in a volcanic-iron neck
 * collar, asymmetric sulfur-gold and acid-violet crescent halberd blades with forged dark-iron
 * struts (`metallic_forged`), dual-toned sinuous serpent-tongue armor-piercing spearhead,
 * plum-scaled volcanic shaft with dual leather grips, and grounded iron butt spike
 * (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_apex_gear_brimstone_twinsalamander';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 42;
const DIM_Y = 110;
const DIM_Z = 20;

const CX = 21;
const CZ = 10;

const SIZE_M = Object.freeze([0.5468, 1.6563, 0.1406]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'halberd', 'polearm', 'monster_forged', 'portable']),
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
  category: 'halberd',
  style: 'monster_forged',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '硫火双刃戟',
  nameEn: 'Brimstone Twin-Gland Halberd',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Volcanic obsidian-iron & forged steel (metallic_forged)
  ironDark: 0x222029,
  ironMid: 0x3e3a4a,
  ironSteel: 0x6f6c80,
  bronzeDark: 0x5c3c1e,
  bronzeBright: 0xc28a42,

  // Salamander-scale dark plum haft & stitched grips
  haftDark: 0x2a1833,
  haftPlum: 0x4b1d6e,
  haftRidge: 0x6b2e94,
  gripDark: 0x1c141c,
  gripWarm: 0x3d222b,

  // Left (-X) Brimstone sulfur fire blade & crystal gland
  sulfurDeep: 0xb8520b,
  sulfurAmber: 0xf59e0b,
  sulfurGold: 0xfacc15,
  sulfurEdge: 0xfef08a,
  sulfurCore: 0xfff8c4,

  // Right (+X) Acid venom violet blade & crystal gland
  acidDeep: 0x5b1894,
  acidViolet: 0x9333ea,
  acidOrchid: 0xc084fc,
  acidEdge: 0xf0abfc,
  acidCore: 0xfce7ff,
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
  // 1. GROUNDED VOLCANIC-IRON BUTT SPIKE & CLAW POMMEL (y = 0..10, minY = 0)
  // =========================================================================
  g.box(CX, 0, CZ, CX, 2, CZ, PAL.ironSteel, 'metallic_forged');
  g.box(CX - 1, 2, CZ - 1, CX + 1, 4, CZ + 1, PAL.ironMid, 'metallic_forged');
  for (let y = 5; y <= 9; y += 1) {
    const rad = y === 6 || y === 7 ? 3 : 2;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        const isEdge = Math.abs(dx) === rad || Math.abs(dz) === rad;
        g.set(CX + dx, y, CZ + dz, isEdge ? PAL.bronzeBright : (y === 6 ? PAL.ironDark : PAL.ironMid), 'metallic_forged');
      }
    }
  }
  // Dual sulfur/acid rune pips on the pommel counterweight
  g.set(CX - 3, 7, CZ, PAL.sulfurGold, 'emissive_rune');
  g.set(CX + 3, 7, CZ, PAL.acidOrchid, 'emissive_rune');

  // =========================================================================
  // 2. VOLCANIC SALAMANDER-SCALE HAFT & DUAL LEATHER GRIPS (y = 10..66)
  // =========================================================================
  for (let y = 10; y <= 66; y += 1) {
    const isGrip = (y >= 20 && y <= 34) || (y >= 46 && y <= 58);
    const isCollar = y === 10 || y === 19 || y === 35 || y === 45 || y === 59 || y === 65 || y === 66;
    const rad = isCollar ? 2 : (isGrip ? 2 : 1);

    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (rad === 2 && Math.abs(dx) + Math.abs(dz) > 3) continue;
        if (isCollar) {
          const isRim = Math.abs(dx) === 2 || Math.abs(dz) === 2;
          g.set(CX + dx, y, CZ + dz, isRim ? PAL.bronzeBright : PAL.bronzeDark, 'metallic_forged');
        } else if (isGrip) {
          const wrap = (y + dx + dz) % 4;
          if (wrap === 0 && (Math.abs(dx) === 2 || Math.abs(dz) === 2)) {
            g.set(CX + dx, y, CZ + dz, y < 40 ? PAL.sulfurAmber : PAL.acidViolet, 'wood');
          } else {
            g.set(CX + dx, y, CZ + dz, wrap === 2 ? PAL.gripDark : PAL.gripWarm, 'wood');
          }
        } else {
          const scale = (y * 2 + dx + dz) % 5;
          const col = scale === 0 ? PAL.haftRidge : (scale === 2 ? PAL.haftDark : PAL.haftPlum);
          g.set(CX + dx, y, CZ + dz, col, 'wood');
        }
      }
    }
  }

  // =========================================================================
  // 3. VOLCANIC-IRON HALBERD NECK HOUSING & TWIN SULFUR/ACID GLANDS (y = 65..78)
  // =========================================================================
  // Heavy central forged volcanic-iron collar block
  for (let y = 65; y <= 78; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 5) continue;
        const isTrim = y === 65 || y === 78 || (Math.abs(dx) === 3 && Math.abs(dz) <= 1);
        g.set(CX + dx, y, CZ + dz, isTrim ? PAL.bronzeBright : (y % 3 === 0 ? PAL.ironDark : PAL.ironMid), 'metallic_forged');
      }
    }
  }

  // Twin bulging salamander sulfur (-X) and acid (+X) translucent crystal glands with emissive cores
  for (const side of [-1, 1]) {
    const gx = CX + side * 4;
    const gy = 71;
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dz = -4; dz <= 4; dz += 1) {
          const dist = (dx * dx) / 9.5 + (dy * dy) / 16.5 + (dz * dz) / 16.5;
          if (dist > 1.0) continue;
          const px = gx + dx;
          const py = gy + dy;
          const pz = CZ + dz;
          // Forged iron containment bands strapping each gland
          if (dy === 0 && Math.abs(dz) >= 3) {
            g.set(px, py, pz, PAL.ironDark, 'metallic_forged');
          } else if (dist <= 0.42) {
            // Radiant inner gland core (emissive_rune)
            const coreCol = side < 0
              ? (dist <= 0.18 ? PAL.sulfurCore : PAL.sulfurGold)
              : (dist <= 0.18 ? PAL.acidCore : PAL.acidOrchid);
            g.set(px, py, pz, coreCol, 'emissive_rune');
          } else {
            // Translucent faceted crystal sac membrane
            const cryCol = side < 0
              ? (dy > 1 ? PAL.sulfurEdge : (dy < -1 ? PAL.sulfurDeep : PAL.sulfurAmber))
              : (dy > 1 ? PAL.acidEdge : (dy < -1 ? PAL.acidDeep : PAL.acidViolet));
            g.set(px, py, pz, cryCol, 'translucent_crystal');
          }
        }
      }
    }
  }

  // =========================================================================
  // 4. ASYMMETRIC TWIN CRESCENT HALBERD BLADES (y = 57..87, x = CX-17..CX+17)
  //    Left (-X): Brimstone Sulfur Fire Blade | Right (+X): Acid Venom Violet Blade
  // =========================================================================
  for (const side of [-1, 1]) {
    // Heavy forged iron horizontal mounting struts linking neck collar solidly to each crescent
    drawConnectedLine(g, CX + side * 3, 73, CZ, CX + side * 12, 74, CZ, PAL.ironDark, 'metallic_forged', true);
    drawConnectedLine(g, CX + side * 3, 69, CZ, CX + side * 11, 68, CZ, PAL.ironMid, 'metallic_forged', true);
    drawConnectedLine(g, CX + side * 3, 76, CZ, CX + side * 11, 79, CZ, PAL.bronzeDark, 'metallic_forged', false);

    // Sweeping crescent blade body (slightly asymmetric elevation for dynamic twin-salamander stance)
    const yOff = side < 0 ? 1 : -1;
    for (let dy = -14; dy <= 15; dy += 1) {
      const u = dy / 14.5;
      const outerX = Math.round(10 + (1 - u * u * 0.52) * 7.2); // flares out to 17
      const innerX = Math.round(6 + (1 - u * u) * 5.2);         // concave inner crescent arc
      const y = 72 + yOff + dy;

      for (let dx = innerX; dx <= outerX; dx += 1) {
        const edgeDist = outerX - dx;
        const halfZ = edgeDist === 0 ? 0 : (edgeDist <= 2 ? 1 : 1);
        for (let dz = -halfZ; dz <= halfZ; dz += 1) {
          if (edgeDist === 0) {
            // Blazing razor edge (emissive_rune highlights along peak arc)
            const isHot = Math.abs(dy) <= 9 && (dy % 2 === 0);
            const col = side < 0
              ? (isHot ? PAL.sulfurCore : PAL.sulfurEdge)
              : (isHot ? PAL.acidCore : PAL.acidEdge);
            g.set(CX + side * dx, y, CZ + dz, col, isHot ? 'emissive_rune' : 'metallic_forged');
          } else if (edgeDist <= 2) {
            // Tempered brimstone amber or acid violet bevel
            const col = side < 0
              ? (edgeDist === 1 ? PAL.sulfurGold : PAL.sulfurAmber)
              : (edgeDist === 1 ? PAL.acidOrchid : PAL.acidViolet);
            g.set(CX + side * dx, y, CZ + dz, col, 'metallic_forged');
          } else if (edgeDist === 3) {
            // Deep elemental fuller seam
            const col = side < 0 ? PAL.sulfurDeep : PAL.acidDeep;
            g.set(CX + side * dx, y, CZ + dz, col, 'wood');
          } else {
            // Forged volcanic dark-iron spine
            g.set(CX + side * dx, y, CZ + dz, (dx === innerX ? PAL.ironSteel : PAL.ironDark), 'metallic_forged');
          }
        }
      }
    }

    // Hooked crescent horn tips at top and bottom of each blade
    const topTipY = 72 + yOff + 15;
    const botTipY = 72 + yOff - 14;
    drawConnectedLine(g, CX + side * 12, topTipY, CZ, CX + side * 9, topTipY + 3, CZ, side < 0 ? PAL.sulfurEdge : PAL.acidEdge, 'metallic_forged', false);
    drawConnectedLine(g, CX + side * 12, botTipY, CZ, CX + side * 9, botTipY - 3, CZ, side < 0 ? PAL.sulfurEdge : PAL.acidEdge, 'metallic_forged', false);
  }

  // =========================================================================
  // 5. DUAL-TONED SINUOUS SERPENT-TONGUE SPEARHEAD (y = 78..105)
  // =========================================================================
  const spearStartY = 78;
  const spearTipY = 105; // 106 voxels => 1.6563m
  const spearH = spearTipY - spearStartY;

  for (let dy = 0; dy <= spearH; dy += 1) {
    const t = dy / spearH;
    const y = spearStartY + dy;
    const hw = Math.max(0, Math.round(4.2 * (1 - t)));
    const waveX = Math.round(Math.sin(t * Math.PI * 2.5) * 1.3 * (1 - t * 0.7));

    if (hw === 0) {
      g.set(CX + waveX, y, CZ, PAL.sulfurCore, 'emissive_rune');
      continue;
    }

    for (let dx = -hw; dx <= hw; dx += 1) {
      const ad = Math.abs(dx);
      const halfZ = ad === hw ? 0 : 1;
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        if (dx === 0) {
          // Central volcanic-iron armor-piercing ridge
          g.set(CX + waveX, y, CZ + dz, (dy % 4 === 0 ? PAL.ironSteel : PAL.ironDark), 'metallic_forged');
        } else if (dx < 0) {
          // Left sulfur-fire flamberge edge
          const isEdge = ad === hw;
          g.set(CX + waveX + dx, y, CZ + dz, isEdge ? PAL.sulfurEdge : PAL.sulfurAmber, isEdge ? 'emissive_rune' : 'metallic_forged');
        } else {
          // Right acid-venom flamberge edge
          const isEdge = ad === hw;
          g.set(CX + waveX + dx, y, CZ + dz, isEdge ? PAL.acidEdge : PAL.acidViolet, isEdge ? 'emissive_rune' : 'metallic_forged');
        }
      }
    }
  }

  // Twin salamander-fang sub-barbs flanking the mid spearhead (y = 89..95)
  drawConnectedLine(g, CX - 2, 89, CZ, CX - 5, 93, CZ, PAL.sulfurGold, 'metallic_forged', false);
  drawConnectedLine(g, CX + 2, 89, CZ, CX + 5, 93, CZ, PAL.acidOrchid, 'metallic_forged', false);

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
