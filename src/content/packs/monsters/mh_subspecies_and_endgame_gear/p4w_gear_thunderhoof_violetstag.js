/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p4w_gear_thunderhoof_violetstag.js
 * Phase 4 Part B Craft - c8_end_gear_thunderhoof_violetstag (紫角斩太刀 / Violet-Antler Thunder Tachi).
 * High-precision portable endgame monster-forged two-handed tachi sculpted at 1/80m (0.0125m)
 * grain for 1.75m human scale (~1.56m tall): gracefully curved amethyst-violet antler-forged
 * tachi blade (`metallic_forged`) with a crackling golden lightning hamon cutting edge
 * (`emissive_rune`), forged-gold habaki collar and pierced thunder-tsuba flanked by forked
 * translucent violet-antler tines (`translucent_crystal`), diamond-braided violet silk tsuka
 * hilt with gold menuki over pale ray-skin, and grounded gold kashira pommel
 * (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_end_gear_thunderhoof_violetstag';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 28;
const DIM_Y = 132;
const DIM_Z = 40;

const CX = 14;
const BASE_Z = 12;

const SIZE_M = Object.freeze([0.2875, 1.5625, 0.3376]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'katana', 'tachi', 'longsword', 'monster_forged', 'portable']),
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
  category: 'katana',
  style: 'monster_forged',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '紫角斩太刀',
  nameEn: 'Violet-Antler Thunder Tachi',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Forged gold kashira, fuchi, tsuba & habaki (metallic_forged)
  goldDark: 0x8f6214,
  goldMid: 0xd49c24,
  goldBright: 0xfacc15,

  // Deep indigo & plum antler-steel spine (metallic_forged)
  indigoSteel: 0x1e1b4b,
  plumDark: 0x3b0764,
  bladeDeep: 0x581c87,
  bladeViolet: 0x7e22ce,
  bladeOrchid: 0xa855f7,
  edgeSilver: 0xf3e8ff,

  // Diamond-braided violet silk tsuka & pale ray-skin
  silkIndigo: 0x261447,
  silkViolet: 0x4c1d95,
  silkBright: 0x6d28d9,
  samePale: 0xe6dff0,

  // Translucent violet-antler tsuba tines (translucent_crystal)
  antlerDeep: 0x6b21a8,
  antlerViolet: 0x9333ea,
  antlerBright: 0xc084fc,

  // Crackling golden-white lightning hamon & thunder veins (emissive_rune)
  thunderAmber: 0xf59e0b,
  hamonGold: 0xfde047,
  hamonBright: 0xfef9c3,
  thunderWhite: 0xffffff,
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
  // 1. GROUNDED GOLD KASHIRA POMMEL (y = 0..4, minY = 0, no pedestal)
  // =========================================================================
  g.box(CX - 1, 0, BASE_Z - 1, CX + 1, 1, BASE_Z + 1, PAL.goldBright, 'metallic_forged');
  for (let y = 2; y <= 4; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 3) continue;
        const isEdge = Math.abs(dx) === 2 || Math.abs(dz) === 3;
        g.set(CX + dx, y, BASE_Z + dz, isEdge ? PAL.goldBright : (y === 3 ? PAL.indigoSteel : PAL.goldMid), 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 2. DIAMOND-BRAIDED VIOLET SILK TSUKA HILT (y = 5..33)
  // =========================================================================
  for (let y = 5; y <= 33; y += 1) {
    // Subtle ergonomic backward lean matching tachi curvature
    const zShift = y >= 18 ? 1 : 0;
    const isFuchi = y >= 31;
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if (Math.abs(dx) === 2 && Math.abs(dz) >= 2) continue;
        const pz = BASE_Z + zShift + dz;
        if (isFuchi) {
          const isRim = Math.abs(dx) === 2 || Math.abs(dz) === 3 || y === 33;
          g.set(CX + dx, y, pz, isRim ? PAL.goldBright : PAL.goldDark, 'metallic_forged');
        } else {
          // Diamond tsuka-ito silk wrap exposing pale ray-skin windows on +/-X flanks
          const isFlank = Math.abs(dx) === 2;
          const diamond = Math.abs((y % 6) - 3) + Math.abs(dz);
          if (isFlank && diamond <= 1) {
            const isMenuki = (y === 14 || y === 15 || y === 23 || y === 24) && dz === 0;
            g.set(CX + dx, y, pz, isMenuki ? PAL.goldBright : PAL.samePale, isMenuki ? 'metallic_forged' : 'wood');
          } else {
            const wrap = (y + dz) % 3;
            const col = wrap === 0 ? PAL.silkBright : (wrap === 1 ? PAL.silkViolet : PAL.silkIndigo);
            g.set(CX + dx, y, pz, col, 'wood');
          }
        }
      }
    }
  }

  // =========================================================================
  // 3. BRANCHING VIOLET-ANTLER & FORGED-GOLD TSUBA GUARD (y = 34..46)
  // =========================================================================
  const tsubaZ = BASE_Z + 1;
  for (let y = 34; y <= 36; y += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      for (let dz = -7; dz <= 7; dz += 1) {
        const norm = (dx * dx) / 36 + (dz * dz) / 49;
        if (norm > 1.0) continue;
        // Decorative pierced thunderbolt windows inside the tsuba plate
        const isCutout = y === 35 && Math.abs(dx) >= 3 && Math.abs(dx) <= 4 && Math.abs(dz) >= 3 && Math.abs(dz) <= 4;
        if (isCutout) continue;
        const isRim = norm >= 0.72;
        const isLightningRing = Math.abs(norm - 0.48) <= 0.1 && (y === 34 || y === 36);
        if (isLightningRing) {
          g.set(CX + dx, y, tsubaZ + dz, PAL.hamonGold, 'emissive_rune');
        } else {
          g.set(CX + dx, y, tsubaZ + dz, isRim ? PAL.goldBright : (y === 35 ? PAL.indigoSteel : PAL.goldMid), 'metallic_forged');
        }
      }
    }
  }

  // Twin forked translucent violet-antler tines sweeping up from the tsuba flanks
  for (const side of [-1, 1]) {
    // Primary sweeping antler branch
    drawConnectedLine(g, CX + side * 5, 35, tsubaZ, CX + side * 9, 40, tsubaZ + 2, PAL.antlerViolet, 'translucent_crystal', true);
    drawConnectedLine(g, CX + side * 9, 40, tsubaZ + 2, CX + side * 8, 46, tsubaZ + 4, PAL.antlerBright, 'translucent_crystal', false);
    g.set(CX + side * 8, 47, tsubaZ + 4, PAL.hamonGold, 'emissive_rune');
    // Secondary forked brow tine
    drawConnectedLine(g, CX + side * 7, 38, tsubaZ + 1, CX + side * 11, 42, tsubaZ - 1, PAL.antlerDeep, 'translucent_crystal', false);
    g.set(CX + side * 11, 43, tsubaZ - 1, PAL.hamonBright, 'emissive_rune');
  }

  // Sculpted golden habaki blade collar clamping the blade root (y = 37..41)
  for (let y = 37; y <= 41; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 4; dz += 1) {
        if (Math.abs(dx) === 2 && (dz === -2 || dz === 4)) continue;
        const isRidge = y === 37 || y === 41 || Math.abs(dx) === 2;
        g.set(CX + dx, y, tsubaZ + dz, isRidge ? PAL.goldBright : PAL.goldDark, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 4. CURVED VIOLET-ANTLER TACHI BLADE & GOLDEN LIGHTNING HAMON (y = 40..124)
  // =========================================================================
  const bladeStartY = 40;
  const bladeTipY = 124; // 125 voxels => 1.5625m
  const bladeH = bladeTipY - bladeStartY;

  for (let y = bladeStartY; y <= bladeTipY; y += 1) {
    const t = (y - bladeStartY) / bladeH;
    // Graceful authentic tachi sori curvature sweeping toward +Z
    const zBack = tsubaZ - 2 + Math.pow(t, 1.65) * 20;
    // Blade chord width tapers gently from 6.6 at habaki, then crisply into kissaki tip (t > 0.87)
    let chord;
    if (t > 0.87) {
      const kt = (t - 0.87) / 0.13;
      chord = Math.max(0.8, 4.6 * (1 - kt));
    } else {
      chord = 6.6 - 2.0 * (t / 0.87);
    }

    const stepsZ = Math.max(1, Math.round(chord));
    const waveHamon = Math.sin(y * 0.45) * 0.8;

    for (let dz = 0; dz <= stepsZ; dz += 1) {
      const iz = Math.round(zBack + dz);
      const frac = dz / stepsZ; // 0 = dorsal spine (-Z), 1 = razor cutting edge (+Z)

      // Diamond-bevel katana cross-section: thick shinogi ridge at frac ~0.25, razor 1-voxel edge
      let halfX = 1;
      if (dz === stepsZ) halfX = 0;
      else if (dz === 1 && t < 0.86) halfX = 2;
      else if (dz === 0 && t < 0.92) halfX = 1;
      else if (frac < 0.65 && t < 0.9) halfX = 1;
      else halfX = 0;

      for (let dx = -halfX; dx <= halfX; dx += 1) {
        if (dz === stepsZ) {
          // Razor honed pale-gold / white lightning cutting edge
          const isSpark = (y % 5 === 0) || t > 0.94;
          g.set(CX + dx, y, iz, isSpark ? PAL.thunderWhite : PAL.hamonBright, isSpark ? 'emissive_rune' : 'metallic_forged');
        } else if (dz >= stepsZ - 1 || (frac > 0.72 + waveHamon * 0.08)) {
          // Undulating golden lightning hamon temper wave (emissive_rune)
          const col = (y + dz) % 3 === 0 ? PAL.hamonBright : (y % 2 === 0 ? PAL.hamonGold : PAL.thunderAmber);
          g.set(CX + dx, y, iz, col, 'emissive_rune');
        } else if (dz === 0) {
          // Dark plum-indigo forged antler mune spine
          const isNode = y >= 44 && y <= 76 && (y % 8 === 0) && dx === 0;
          g.set(CX + dx, y, iz, isNode ? PAL.goldBright : (y % 4 === 0 ? PAL.indigoSteel : PAL.plumDark), 'metallic_forged');
        } else if (dz === 1 && Math.abs(dx) === halfX) {
          // Raised shinogi-ji violet ridge with recessed bo-hi fuller sheen
          const isFuller = y >= 45 && y <= 108 && (y % 2 === 0);
          g.set(CX + dx, y, iz, isFuller ? PAL.antlerBright : PAL.bladeDeep, isFuller ? 'translucent_crystal' : 'metallic_forged');
        } else {
          // Amethyst-violet forged crystal-steel blade flats
          const col = frac > 0.48 ? PAL.bladeOrchid : PAL.bladeViolet;
          g.set(CX + dx, y, iz, col, 'metallic_forged');
        }
      }
    }

    // Small decorative dorsal antler-hook spur on the lower spine (y = 54)
    if (y === 54) {
      const sz = Math.round(zBack);
      drawConnectedLine(g, CX, y, sz, CX, y + 4, sz - 3, PAL.antlerViolet, 'translucent_crystal', false);
      g.set(CX, y + 5, sz - 3, PAL.goldBright, 'metallic_forged');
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
export const kineticParts = Object.freeze([]);
