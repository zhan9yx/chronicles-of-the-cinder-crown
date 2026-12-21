/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_dawn_giltridge_longsword.js
 * Phase 4 Part B Craft - c9_wpn_dawn_giltridge_longsword (晨辉金脊剑 / Dawn Gilt-Ridge Longsword).
 * High-precision portable provenance knightly longsword sculpted at 1/80m (0.0125m) grain for
 * 1.75m human scale (~1.36m tall): bimetallic hundred-fold white-steel double-edged blade
 * (`metallic_forged`) with a raised sun-brass central spine ridge and twin recessed dark-slate
 * fullers inlaid with fine gold-wire filigree, swept winged sun-crest cruciform crossguard
 * housing faceted dawn-ruby cabochons (`translucent_crystal` + `emissive_rune`), spiral-corded
 * dark calfskin grip with hammered brass riser ring, and grounded sunburst octagonal brass
 * pommel (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_wpn_dawn_giltridge_longsword';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 44;
const DIM_Y = 114;
const DIM_Z = 16;

const CX = 22;
const CZ = 8;

const SIZE_M = Object.freeze([0.4125, 1.3625, 0.1125]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'longsword', 'sword', 'provenance', 'portable']),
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
  category: 'longsword',
  style: 'provenance_royal',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '晨辉金脊剑',
  nameEn: 'Dawn Gilt-Ridge Longsword',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Hundred-fold white steel & recessed slate fullers (metallic_forged)
  fullerDark: 0x455063,
  steelMid: 0x8998ad,
  steelLight: 0xc2cfe0,
  steelBright: 0xe1eaf5,
  edgeWhite: 0xf4f7fc,

  // Morningstar sun-brass spine, crossguard & octagonal pommel (metallic_forged)
  goldDeep: 0x7d5714,
  goldMid: 0xb88524,
  sunBrass: 0xe0b243,
  goldBright: 0xf7d874,

  // Spiral-corded dark brown calfskin leather grip
  leatherDeep: 0x2e180e,
  leatherMid: 0x542f1d,
  leatherWarm: 0x75442b,

  // Faceted dawn-ruby cabochons (translucent_crystal)
  rubyDeep: 0x9f1239,
  rubyMid: 0xe11d48,
  rubyBright: 0xfb7185,

  // Warm dawn-ruby heart & morningstar spine glint (emissive_rune)
  dawnGlow: 0xff9bb0,
  dawnGold: 0xffe885,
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
  // 1. GROUNDED SUNBURST OCTAGONAL BRASS POMMEL (y = 0..9, minY = 0, no pedestal)
  // =========================================================================
  g.box(CX - 1, 0, CZ - 1, CX + 1, 1, CZ + 1, PAL.goldBright, 'metallic_forged');
  for (let y = 2; y <= 8; y += 1) {
    const rx = (y >= 3 && y <= 7) ? 4 : 2;
    const rz = (y >= 3 && y <= 7) ? 3 : 2;
    for (let dx = -rx; dx <= rx; dx += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rx + rz - 1) continue;
        const isRuby = Math.abs(dz) === 3 && Math.abs(dx) <= 1 && y >= 4 && y <= 6;
        if (isRuby) {
          g.set(CX + dx, y, CZ + dz, (dx === 0 && y === 5) ? PAL.rubyBright : PAL.rubyMid, 'translucent_crystal');
        } else {
          const isRay = (Math.abs(dx) === rx || Math.abs(dz) === rz) && ((dx + y) % 2 === 0);
          g.set(CX + dx, y, CZ + dz, isRay ? PAL.goldBright : (y === 5 ? PAL.goldDeep : PAL.sunBrass), 'metallic_forged');
        }
      }
    }
  }
  // Glowing ruby heart inside the pommel cabochon
  g.set(CX, 5, CZ + 2, PAL.dawnGlow, 'emissive_rune');
  g.set(CX, 5, CZ - 2, PAL.dawnGlow, 'emissive_rune');

  // =========================================================================
  // 2. SPIRAL-CORDED DARK CALFSKIN GRIP & BRASS FERRULES (y = 9..28)
  // =========================================================================
  for (let y = 9; y <= 28; y += 1) {
    const isFerrule = y === 9 || y === 10 || y === 18 || y === 19 || y === 27 || y === 28;
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        if (isFerrule) {
          const isBright = Math.abs(dx) === 2 || Math.abs(dz) === 2;
          g.set(CX + dx, y, CZ + dz, isBright ? PAL.goldBright : PAL.goldDeep, 'metallic_forged');
        } else {
          const cord = (y + dx + dz) % 4;
          const isWire = cord === 0 && (Math.abs(dx) === 2 || Math.abs(dz) === 2) && y % 2 === 0;
          if (isWire) {
            g.set(CX + dx, y, CZ + dz, PAL.goldMid, 'metallic_forged');
          } else {
            const col = cord === 0 ? PAL.leatherWarm : (cord === 2 ? PAL.leatherDeep : PAL.leatherMid);
            g.set(CX + dx, y, CZ + dz, col, 'wood');
          }
        }
      }
    }
  }

  // =========================================================================
  // 3. SWEPT WINGED SUN-CREST CRUCIFORM CROSSGUARD (y = 28..38, x = CX-16..CX+16)
  // =========================================================================
  // Central forged sun-brass ecusson & pointed ricasso langets
  for (let y = 28; y <= 34; y += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 7) continue;
        const isRuby = Math.abs(dz) === 4 && Math.abs(dx) <= 1 && y >= 30 && y <= 32;
        if (isRuby) {
          const isCore = dx === 0 && y === 31;
          g.set(CX + dx, y, CZ + dz, isCore ? PAL.dawnGlow : (dx === 0 ? PAL.rubyBright : PAL.rubyDeep), isCore ? 'emissive_rune' : 'translucent_crystal');
        } else {
          const isEdge = Math.abs(dx) === 5 || Math.abs(dz) === 4 || y === 28 || y === 34;
          g.set(CX + dx, y, CZ + dz, isEdge ? PAL.goldBright : (y === 31 ? PAL.goldDeep : PAL.sunBrass), 'metallic_forged');
        }
      }
    }
  }
  // Pointed gold langets clamping the blade ricasso (y = 35..39)
  for (const sz of [-1, 1]) {
    g.box(CX - 3, 35, CZ + sz * 2, CX + 3, 36, CZ + sz * 2, PAL.sunBrass, 'metallic_forged');
    g.box(CX - 2, 37, CZ + sz * 2, CX + 2, 37, CZ + sz * 2, PAL.goldBright, 'metallic_forged');
    g.box(CX - 1, 38, CZ + sz * 2, CX + 1, 38, CZ + sz * 2, PAL.goldMid, 'metallic_forged');
    g.set(CX, 39, CZ + sz * 2, PAL.goldBright, 'metallic_forged');
  }

  // Sweeping winged sun-crest quillons arcing outward & upward on both sides (+/-X)
  for (const side of [-1, 1]) {
    const qSteps = 18;
    for (let i = 0; i <= qSteps; i += 1) {
      const t = i / qSteps;
      const qx = Math.round(CX + side * (5 + t * 11.2)); // out to CX +/- 16
      const qy = Math.round(30.5 + Math.pow(t, 1.5) * 6.0);
      const ry = t < 0.4 ? 2 : 1;
      const rz = t < 0.5 ? 2 : 1;
      for (let dy = -ry; dy <= ry; dy += 1) {
        for (let dz = -rz; dz <= rz; dz += 1) {
          if (Math.abs(dy) === ry && Math.abs(dz) === rz && ry >= 2) continue;
          const isFlute = dy === 0 && Math.abs(dz) === rz && t > 0.12 && t < 0.88;
          const col = isFlute
            ? PAL.goldDeep
            : (dy === ry || t > 0.82 ? PAL.goldBright : PAL.sunBrass);
          g.set(qx, qy + dy, CZ + dz, col, 'metallic_forged');
        }
      }
    }
    // Curled sunburst quillon tip finial & layered wing-crest feathers
    g.set(CX + side * 16, 37, CZ, PAL.dawnGold, 'emissive_rune');
    drawConnectedLine(g, CX + side * 6, 33, CZ, CX + side * 11, 37, CZ, PAL.goldMid, 'metallic_forged', false);
    drawConnectedLine(g, CX + side * 7, 30, CZ, CX + side * 13, 32, CZ, PAL.goldDeep, 'metallic_forged', false);
    g.set(CX + side * 11, 38, CZ, PAL.goldBright, 'metallic_forged');
  }

  // =========================================================================
  // 4. BIMETALLIC WHITE-STEEL BLADE WITH SUN-BRASS SPINE & GOLD-THREAD FULLERS
  //    (y = 34..108 => 109 voxels => 1.3625m)
  // =========================================================================
  const bladeStartY = 34;
  const bladeTipY = 108;
  const bladeH = bladeTipY - bladeStartY; // 74

  for (let y = bladeStartY; y <= bladeTipY; y += 1) {
    const t = (y - bladeStartY) / bladeH;
    // Knightly bastard-longsword taper: 6.4 at ricasso -> 4.6 at 78% -> crisp diamond tip at 100%
    let halfW;
    if (t < 0.78) {
      halfW = Math.round(6.4 - (t / 0.78) * 1.8); // 6 -> 5
    } else {
      const tt = (t - 0.78) / 0.22;
      halfW = Math.max(0, Math.round(4.6 * (1 - tt)));
    }

    if (halfW === 0) {
      g.set(CX, y, CZ, PAL.edgeWhite, 'metallic_forged');
      continue;
    }

    const inFuller = t >= 0.06 && t <= 0.74;
    const inGiltSpine = t <= 0.86;

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const ad = Math.abs(dx);
      const fromEdge = halfW - ad;

      // Crisp diamond blade cross-section: razor 1-voxel outer edges, recessed twin fullers, raised gilt ridge
      let halfZ = 1;
      if (fromEdge === 0) halfZ = 0;
      else if (ad === 0 && inGiltSpine) halfZ = 2;
      else if (ad === 1 && inFuller) halfZ = 1;
      else if (ad === 2 && inFuller) halfZ = 2;
      else if (fromEdge >= 2 && t < 0.85) halfZ = 1;
      else halfZ = 1;

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        if (fromEdge === 0) {
          // Razor-honed mirror-white steel cutting edges
          g.set(CX + dx, y, CZ + dz, (y % 4 === 0 ? PAL.edgeWhite : PAL.steelBright), 'metallic_forged');
        } else if (ad === 0 && inGiltSpine) {
          // Prominent raised gilt-brass central spine ridge with periodic morningstar glints
          const isGlint = Math.abs(dz) === 2 && (y % 8 === 0) && y <= 92;
          g.set(
            CX,
            y,
            CZ + dz,
            isGlint ? PAL.dawnGold : (Math.abs(dz) === 2 ? PAL.goldBright : (dz === 0 ? PAL.goldDeep : PAL.sunBrass)),
            isGlint ? 'emissive_rune' : 'metallic_forged'
          );
        } else if (ad === 1 && inFuller && Math.abs(dz) === 1) {
          // Recessed dark-slate twin blood-fullers inlaid with fine gold-wire thread
          const isGoldThread = y % 3 === 0;
          g.set(CX + dx, y, CZ + dz, isGoldThread ? PAL.sunBrass : PAL.fullerDark, 'metallic_forged');
        } else if (ad === 2 && inFuller && Math.abs(dz) === 2) {
          // Crisp satin-steel fuller shoulder ridge
          g.set(CX + dx, y, CZ + dz, (y % 5 === 0 ? PAL.steelBright : PAL.steelLight), 'metallic_forged');
        } else {
          // Hundred-fold satin-forged white-steel blade bevels
          const col = fromEdge === 1 ? PAL.steelLight : PAL.steelMid;
          g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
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
