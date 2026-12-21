/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p4w_gear_blackmire_polyboa.js
 * Phase 4 Part B Craft - c8_end_gear_blackmire_polyboa (沼蟒重弩炮 / Blackmire Regenerating Heavy-Arbalest).
 * High-precision portable endgame monster-forged heavy arbalest sculpted at 1/64m (0.015625m)
 * grain for 1.75m human scale (~0.88m long x 0.78m prod span): triple-shot emerald-lined bolt
 * rail assembly with three loaded barbed bolts and a fanged serpent-snout muzzle, dual recurve
 * regenerating blackmire boa-hide prod limbs with taut pale-jade tendon bowstrings, under-slung
 * translucent amethyst miasma rotary drum magazine (`translucent_crystal` + `emissive_rune`),
 * forged dark-iron receiver and bronze fittings (`metallic_forged`), resting directly on its
 * grounded shoulder buttplate and splayed front bipod legs (minY = 0, groundOffsetY = 0,
 * zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_end_gear_blackmire_polyboa';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 54;
const DIM_Y = 30;
const DIM_Z = 64;

const CX = 27;

const SIZE_M = Object.freeze([0.7812, 0.3594, 0.875]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'crossbow', 'arbalest', 'ranged', 'monster_forged', 'portable']),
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
  category: 'arbalest',
  style: 'monster_forged',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '沼蟒重弩炮',
  nameEn: 'Blackmire Regenerating Heavy-Arbalest',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Mire-forged black iron, steel & bronze fittings (metallic_forged)
  ironDeep: 0x16171d,
  ironMid: 0x2f323d,
  ironSteel: 0x5d6475,
  bronzeDark: 0x6b4b22,
  bronzeBright: 0xc99642,

  // Dark ashwood shoulder stock & stitched leather grip
  stockDark: 0x241d1a,
  stockMid: 0x3f332c,
  stockGrain: 0x5c4a3e,

  // Regenerating blackmire boa scales & prod limbs
  boaDeep: 0x0a2e1a,
  boaDark: 0x14532d,
  boaMid: 0x1e7a43,
  boaBright: 0x34b864,

  // Serpent fangs & pale bone dorsal accents
  boneMid: 0xc2baa8,
  bonePale: 0xede6d8,

  // Elastic regenerating tendon bowstring
  tendonMid: 0x99d9bd,
  tendonLight: 0xd1fae5,

  // Translucent miasma rotary drum magazine (translucent_crystal)
  miasmaDeep: 0x581c87,
  miasmaViolet: 0x9333ea,
  miasmaLilac: 0xd8b4fe,

  // Glowing venom & miasma cores (emissive_rune)
  miasmaGlow: 0xf0abfc,
  emeraldGlow: 0x4ade80,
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
  // 1. GROUNDED REAR SHOULDER STOCK, PISTOL GRIP & TRIGGER GUARD (z = 3..25)
  // =========================================================================
  // Heavy iron buttplate grounded cleanly at y = 0..10, z = 3..5 (minY = 0)
  for (let y = 0; y <= 11; y += 1) {
    const hw = y <= 2 ? 2 : 2;
    for (let dx = -hw; dx <= hw; dx += 1) {
      g.set(CX + dx, y, 3, (y === 0 || y === 11 || Math.abs(dx) === 2) ? PAL.ironSteel : PAL.ironDeep, 'metallic_forged');
      g.set(CX + dx, y, 4, PAL.ironMid, 'metallic_forged');
    }
  }

  // Sculpted dark ashwood shoulder stock sweeping upward into the receiver (z = 5..24)
  for (let z = 5; z <= 24; z += 1) {
    const t = (z - 5) / 19;
    const yBot = Math.round(2 + t * 10);
    const yTop = Math.round(11 + t * 7);
    const hw = z >= 18 ? 3 : 2;
    for (let y = yBot; y <= yTop; y += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) === hw && (y === yBot || y === yTop)) continue;
        const grain = (z * 2 + y * 3 + dx) % 5;
        const col = grain === 0 ? PAL.stockDark : (grain === 3 ? PAL.stockGrain : PAL.stockMid);
        g.set(CX + dx, y, z, col, 'wood');
      }
    }
  }

  // Angled pistol grip & forged-iron trigger guard (z = 16..24, y = 4..12)
  drawConnectedLine(g, CX, 12, 20, CX, 5, 17, PAL.stockDark, 'wood', true);
  drawConnectedLine(g, CX - 1, 12, 20, CX - 1, 5, 17, PAL.boaDeep, 'wood', true);
  // Trigger guard loop + bronze trigger
  drawConnectedLine(g, CX, 6, 18, CX, 6, 25, PAL.ironMid, 'metallic_forged', false);
  drawConnectedLine(g, CX, 6, 25, CX, 11, 26, PAL.ironSteel, 'metallic_forged', false);
  g.box(CX, 9, 22, CX, 11, 22, PAL.bronzeBright, 'metallic_forged');

  // =========================================================================
  // 2. ARMORED RECEIVER & TRIPLE-SHOT EMERALD BOLT RAILS (z = 22..57, y = 12..21)
  // =========================================================================
  for (let z = 22; z <= 55; z += 1) {
    const isForward = z >= 44;
    const hw = isForward ? 4 : 4;
    const yBot = z >= 26 && z <= 42 ? 12 : 13;
    const yTop = 18;
    for (let y = yBot; y <= yTop; y += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) === hw && y === yBot) continue;
        const isRailTrack = y === yTop && (dx === -3 || dx === 0 || dx === 3);
        const isScaleSide = Math.abs(dx) === hw && y >= 14 && y <= 17 && z >= 25 && z <= 50;
        if (isRailTrack) {
          g.set(CX + dx, y, z, (z % 4 === 0 ? PAL.emeraldGlow : PAL.boaBright), z % 4 === 0 ? 'emissive_rune' : 'wood');
        } else if (isScaleSide) {
          const sc = (z + y) % 3;
          g.set(CX + dx, y, z, sc === 0 ? PAL.boaMid : (sc === 1 ? PAL.boaDark : PAL.boaDeep), 'wood');
        } else {
          const isTrim = z === 22 || z === 43 || z === 50 || z === 55;
          g.set(CX + dx, y, z, isTrim ? PAL.bronzeBright : (y === yTop ? PAL.ironSteel : PAL.ironMid), 'metallic_forged');
        }
      }
    }
  }

  // Three parallel heavy barbed bolts loaded in the triple-shot rails (dx = -3, 0, +3, y = 19..20)
  for (const bx of [-3, 0, 3]) {
    for (let z = 28; z <= 56; z += 1) {
      const isHead = z >= 52;
      const isFletch = z <= 32;
      const col = isHead
        ? (z === 56 ? PAL.emeraldGlow : PAL.ironSteel)
        : (isFletch ? PAL.tendonLight : PAL.ironDeep);
      g.set(CX + bx, 19, z, col, isHead ? (z === 56 ? 'emissive_rune' : 'metallic_forged') : 'wood');
      if (isFletch && z >= 29 && z <= 31) {
        g.set(CX + bx, 20, z, PAL.boaBright, 'wood');
      }
      if (isHead && z === 54) {
        g.set(CX + bx, 20, z, PAL.ironSteel, 'metallic_forged');
      }
    }
  }

  // Rolling-nut bronze string catch & elevated iron sights (z = 26..29, y = 19..22)
  g.box(CX - 4, 19, 26, CX + 4, 20, 27, PAL.bronzeMid, 'metallic_forged');
  g.box(CX - 4, 21, 26, CX - 4, 22, 26, PAL.ironSteel, 'metallic_forged');
  g.box(CX + 4, 21, 26, CX + 4, 22, 26, PAL.ironSteel, 'metallic_forged');
  g.set(CX, 22, 53, PAL.emeraldGlow, 'emissive_rune');
  g.box(CX, 20, 53, CX, 21, 53, PAL.ironSteel, 'metallic_forged');

  // Sculpted Polyboa fanged serpent-snout muzzle shroud (z = 51..58)
  for (let z = 51; z <= 58; z += 1) {
    const t = (z - 51) / 7;
    const hw = Math.max(3, Math.round(5 - t * 1.5));
    for (let dx = -hw; dx <= hw; dx += 1) {
      if (Math.abs(dx) === hw) {
        g.set(CX + dx, 16, z, PAL.boaDark, 'wood');
        g.set(CX + dx, 17, z, PAL.boaMid, 'wood');
        g.set(CX + dx, 18, z, PAL.boaBright, 'wood');
      }
    }
  }
  // Twin curved ivory serpent fangs under the muzzle (z = 54..58)
  for (const side of [-1, 1]) {
    drawConnectedLine(g, CX + side * 3, 14, 54, CX + side * 4, 11, 57, PAL.bonePale, 'wood', false);
    g.set(CX + side * 4, 10, 58, PAL.boneMid, 'wood');
  }

  // =========================================================================
  // 3. UNDER-SLUNG TRANSLUCENT MIASMA ROTARY DRUM MAGAZINE (z = 27..38, y = 7..15)
  // =========================================================================
  for (let z = 28; z <= 37; z += 1) {
    const isCap = z === 28 || z === 37;
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dy = -4; dy <= 4; dy += 1) {
        const d = Math.hypot(dx, dy);
        if (d > 4.9) continue;
        const y = 11 + dy;
        if (isCap) {
          g.set(CX + dx, y, z, d >= 3.8 ? PAL.bronzeBright : PAL.ironMid, 'metallic_forged');
        } else if (d >= 4.0 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)) {
          // Forged iron cage ribs around the miasma drum
          g.set(CX + dx, y, z, PAL.ironDeep, 'metallic_forged');
        } else if (d <= 2.3) {
          // Glowing bioluminescent miasma core (emissive_rune)
          g.set(CX + dx, y, z, d <= 1.2 ? PAL.miasmaGlow : PAL.emeraldGlow, 'emissive_rune');
        } else {
          // Translucent amethyst crystal reservoir shell
          const col = (z + dx + dy) % 3 === 0 ? PAL.miasmaLilac : (dy < 0 ? PAL.miasmaDeep : PAL.miasmaViolet);
          g.set(CX + dx, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // =========================================================================
  // 4. GROUNDED FRONT SPLAYED IRON BIPOD LEGS (z = 44..48, y = 0..13, minY = 0)
  // =========================================================================
  for (const side of [-1, 1]) {
    // Upper iron pivot collar
    g.box(CX + side * 3, 11, 44, CX + side * 4, 13, 46, PAL.ironSteel, 'metallic_forged');
    // Splayed armored bipod leg descending solidly to y = 0
    drawConnectedLine(g, CX + side * 4, 12, 45, CX + side * 10, 1, 46, PAL.ironMid, 'metallic_forged', true);
    drawConnectedLine(g, CX + side * 4, 11, 45, CX + side * 9, 2, 46, PAL.boaDark, 'wood', false);
    // Clawed ground foot pad resting squarely on y = 0..1
    g.box(CX + side * 9, 0, 45, CX + side * 12, 1, 48, PAL.ironDeep, 'metallic_forged');
    g.set(CX + side * 12, 0, 48, PAL.bronzeBright, 'metallic_forged');
  }

  // =========================================================================
  // 5. DUAL REGENERATING BOA-HIDE RECURVE PROD LIMBS & TAUT TENDON BOWSTRINGS
  //    (x = 3..51, z = 31..49, y = 14..21)
  // =========================================================================
  for (const side of [-1, 1]) {
    // Heavy forged-iron prod mounting yoke at z = 45..48
    g.box(CX + side * 4, 14, 45, CX + side * 6, 19, 48, PAL.ironDeep, 'metallic_forged');
    g.box(CX + side * 5, 15, 45, CX + side * 5, 18, 48, PAL.bronzeBright, 'metallic_forged');

    // Swept recurve boa-scaled prod limb (24 voxels out each side => 0.78m span)
    const steps = 28;
    let prevX = CX + side * 5;
    let prevY = 17;
    let prevZ = 47;
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const x = Math.round(CX + side * (5 + t * 19.5)); // out to CX +/- 24
      // Sweeps gracefully back (-Z) then flicks slightly forward at the bone tip
      const sweepZ = Math.round(47 - Math.pow(t, 1.35) * 16 + Math.max(0, t - 0.8) * 14);
      const liftY = Math.round(17 + Math.sin(t * Math.PI * 0.85) * 2.2);

      const rad = t > 0.85 ? 1 : (t < 0.35 ? 2 : 1);
      const isBand = s === 8 || s === 16 || s === 24;
      const col = isBand
        ? PAL.bronzeBright
        : (t > 0.88 ? PAL.bonePale : (s % 3 === 0 ? PAL.boaBright : (s % 2 === 0 ? PAL.boaMid : PAL.boaDark)));
      const mat = isBand ? 'metallic_forged' : 'wood';

      drawConnectedLine(g, prevX, prevY, prevZ, x, liftY, sweepZ, col, mat, rad >= 2);
      if (rad >= 2) {
        g.set(x, liftY - 1, sweepZ, PAL.boaDeep, 'wood');
        g.set(x, liftY + 1, sweepZ, PAL.boneMid, 'wood');
      }
      prevX = x;
      prevY = liftY;
      prevZ = sweepZ;
    }

    // Hooked bone prod nock tip
    g.set(prevX + side, prevY, prevZ + 1, PAL.bonePale, 'wood');

    // Taut elastic pale-jade tendon bowstring connecting prod tip directly to rolling-nut catch!
    drawConnectedLine(g, prevX, prevY, prevZ, CX + side * 4, 19, 27, PAL.tendonLight, 'wood', false);
    // Secondary lower stabilizing tendon cable
    drawConnectedLine(g, prevX - side * 2, prevY - 1, prevZ + 1, CX + side * 4, 17, 30, PAL.tendonMid, 'wood', false);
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
