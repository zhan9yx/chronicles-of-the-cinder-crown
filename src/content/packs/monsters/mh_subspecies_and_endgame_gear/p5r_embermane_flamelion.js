/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_embermane_flamelion.js
 * Phase 5 Wave P5A19 Craft - c8_end_part_embermane_flamelion (烬鬃焰狮炽焰鬃环与熔核素材 / Embermane Flamelion Part).
 * High-precision hard-surface micro-voxel endgame subspecies apex trophy sculpted at 1/80m
 * (0.0125m) grain: layered radiating collar of 14 sculpted charred-black and crimson-gold hardened
 * flame-mane spikes fanning around a genuinely hollowed mane wreath (`g.clear()`), cradling a
 * central cracked volcanic-obsidian flame-core with incandescent molten fissures (`emissive_rune` +
 * `glass`), twin forward-curving scorched-gold broken lion fangs (with a hollow
 * chipped pulp tip via `g.clear()`), and a riveted scorched-bronze clamping cradle with twin hollow
 * anchor rings (`forged_metal`), resting stably on y = 0, groundOffsetY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_end_part_embermane_flamelion';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 60;
const DIM_Y = 54;
const DIM_Z = 52;

const CX = 30;
const CZ = 24;

const SIZE_M = Object.freeze([0.6376, 0.675, 0.3625]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'endgame_trophy', 'embermane_flamelion', 'flame_core', 'portable']),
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
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  style: 'mh_endgame_specimen',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Charred volcanic obsidian crust & scorched mane roots
  charBlack: 0x171316,
  charDeep: 0x292024,
  charAsh: 0x45373b,
  cinderSlate: 0x614e52,

  // Hardened crimson-gold flame-mane spikes
  maneDeep: 0x7a1612,
  maneCrimson: 0xb82218,
  maneScarlet: 0xe03e1f,
  maneFlame: 0xf56a1d,
  maneGold: 0xf7a828,

  // Incandescent lava-vein core & molten fissures (emissive_rune / glass)
  emberRed: 0xdc2626,
  emberOrange: 0xf97316,
  emberAmber: 0xfbbf24,
  emberWhite: 0xfef9c3,

  // Twin curved scorched-gold lion fangs
  fangChar: 0x5c4328,
  fangGold: 0xb88b44,
  fangIvory: 0xe6cfa1,
  fangTip: 0xf7ebd2,

  // Hunter's scorched forged-bronze clamping collar & rivets (forged_metal)
  bronzeChar: 0x452b16,
  bronzeDark: 0x704822,
  bronzeMid: 0xa86f32,
  brassBright: 0xe3b859,
});

function sweepFlameQuill(g, pts, rStart, rEnd, steps = 26) {
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const segF = u * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = pts[i0][0] * (1 - f) + pts[i0 + 1][0] * f;
    const y = pts[i0][1] * (1 - f) + pts[i0 + 1][1] * f;
    const z = pts[i0][2] * (1 - f) + pts[i0 + 1][2] * f;
    const rad = Math.max(0.8, rStart * Math.pow(1 - u, 0.78) + rEnd * u);
    const r = Math.ceil(rad);

    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          const dist = Math.hypot(dx, dy, dz);
          if (dist > rad) continue;
          const px = Math.round(x) + dx;
          const py = Math.round(y) + dy;
          const pz = Math.round(z) + dz;
          if (py < 0 || !g.inBounds(px, py, pz)) continue;

          const isRidge = dz >= Math.floor(rad * 0.55) && Math.abs(dx) <= 1;
          if (u > 0.78) {
            // Incandescent golden-orange flame tip
            const col = u > 0.9 ? PAL.emberWhite : (u > 0.84 ? PAL.emberAmber : PAL.emberOrange);
            g.set(px, py, pz, col, 'emissive_rune');
          } else if (isRidge && u > 0.22) {
            // Glowing ember vein along the quill's front spine
            g.set(px, py, pz, u > 0.55 ? PAL.emberAmber : PAL.emberOrange, 'emissive_rune');
          } else if (u > 0.45) {
            const col = ((px + py + pz) & 1) === 0 ? PAL.maneFlame : (u > 0.62 ? PAL.maneGold : PAL.maneScarlet);
            g.set(px, py, pz, col, 1);
          } else if (u > 0.2) {
            const col = ((px + py) & 1) === 0 ? PAL.maneCrimson : PAL.maneDeep;
            g.set(px, py, pz, col, 1);
          } else {
            const col = ((px + py + pz) & 2) === 0 ? PAL.charAsh : PAL.charDeep;
            g.set(px, py, pz, col, 1);
          }
        }
      }
    }
  }
}

function sweepFang(g, pts, rStart, rEnd, steps = 28, chipped = false) {
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const segF = u * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = pts[i0][0] * (1 - f) + pts[i0 + 1][0] * f;
    const y = pts[i0][1] * (1 - f) + pts[i0 + 1][1] * f;
    const z = pts[i0][2] * (1 - f) + pts[i0 + 1][2] * f;
    const rad = Math.max(0.85, rStart * (1 - u * 0.72) + rEnd * u);
    const r = Math.ceil(rad);

    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          const dist = Math.hypot(dx, dy, dz);
          if (dist > rad) continue;
          const px = Math.round(x) + dx;
          const py = Math.round(y) + dy;
          const pz = Math.round(z) + dz;
          if (py < 0 || !g.inBounds(px, py, pz)) continue;

          if (chipped && u > 0.84 && dist < rad - 1.0) {
            // Hollow broken fang pulp tip carved cleanly via g.clear()
            g.clear(px, py, pz);
            continue;
          }
          if (chipped && u > 0.82 && dist <= rad - 0.6) {
            g.set(px, py, pz, PAL.emberOrange, 'emissive_rune');
          } else if (u < 0.22) {
            g.set(px, py, pz, ((px + py) & 1) === 0 ? PAL.fangChar : PAL.charDeep, 'plaster');
          } else if (u < 0.62) {
            g.set(px, py, pz, ((px + py + pz) & 2) === 0 ? PAL.fangIvory : PAL.fangGold, 'plaster');
          } else {
            g.set(px, py, pz, u > 0.82 ? PAL.fangTip : PAL.fangIvory, 'plaster');
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  const RING_Y = 23; // Center height of the lion mane wreath & obsidian flame-core

  // =========================================================================
  // 1. SCORCHED-OBSIDIAN MANE COLLAR RING & HOLLOW CERVICAL ARCH (y = 0..40)
  // =========================================================================
  const R_RING = 15.0;
  for (let y = 0; y <= 40; y += 1) {
    for (let x = 6; x <= DIM_X - 7; x += 1) {
      const dx = x - CX;
      const dy = y - RING_Y;
      const dist = Math.hypot(dx, dy);
      // Heavy grounded lower collar cradle (y = 0..10) merging smoothly into circular mane wreath
      const inLowerBase = y <= 10 && Math.abs(dx) <= 19 - y * 0.25;
      const inManeRing = dist >= 10.5 && dist <= 18.8;
      if (!inLowerBase && !inManeRing) continue;

      const ang = Math.atan2(dy, dx);
      const thickZ = inLowerBase ? 7.5 : 5.5 + Math.cos(ang * 6) * 0.8;
      const rZ = Math.ceil(thickZ);

      for (let dz = -rZ; dz <= rZ; dz += 1) {
        const pz = CZ + dz;
        if (!g.inBounds(x, y, pz)) continue;
        // Elliptical torus cross-section for sculpted organic mane ring
        const cross = inLowerBase
          ? Math.abs(dz) / thickZ
          : Math.hypot((dist - R_RING) / 4.2, dz / thickZ);
        if (cross > 1.0) continue;

        const isOuter = cross > 0.72;
        const isVein = isOuter && dz >= 0 && Math.abs(Math.sin(ang * 7.0 + dz * 0.4)) > 0.9;
        if (isVein) {
          g.set(x, y, pz, ((x + y) % 3 === 0) ? PAL.emberAmber : PAL.emberOrange, 'emissive_rune');
        } else if (isOuter) {
          const col = ((x + y + pz) & 2) === 0
            ? PAL.charAsh
            : (dz > 2 ? PAL.maneDeep : PAL.charDeep);
          g.set(x, y, pz, col, 1);
        } else {
          g.set(x, y, pz, PAL.charBlack, 1);
        }
      }
    }
  }

  // Explicitly carve hollow inner wreath space around the core (before placing core & struts) via g.clear()
  for (let y = 11; y <= 35; y += 1) {
    for (let x = CX - 11; x <= CX + 11; x += 1) {
      if (Math.hypot(x - CX, y - RING_Y) < 10.2) {
        for (let dz = -6; dz <= 6; dz += 1) {
          if (g.inBounds(x, y, CZ + dz)) g.clear(x, y, CZ + dz);
        }
      }
    }
  }

  // =========================================================================
  // 2. LAYERED RADIATING FLAME-MANE SPIKE HALO (14 Sculpted Hard-Surface Quills)
  // =========================================================================
  // Outer tier: 9 sweeping long flame-mane quills fanning from lower flanks up over crown (y up to 51)
  for (let i = 0; i < 9; i += 1) {
    const ang = -Math.PI * 0.14 + (i / 8) * Math.PI * 1.28; // -25 deg to +205 deg around upper halo
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const len = i === 4 ? 13.5 : (i === 3 || i === 5 ? 12.2 : 10.8);
    const curveBack = -3.8 - Math.abs(i - 4) * 0.4;
    const pts = [
      [CX + ca * 14.0, Math.max(2, RING_Y + sa * 14.0), CZ - 1],
      [CX + ca * (14.0 + len * 0.45), Math.max(3, RING_Y + sa * (14.0 + len * 0.45) + 1.5), CZ + curveBack * 0.45],
      [CX + ca * (14.0 + len), Math.max(4, RING_Y + sa * (14.0 + len) + 3.2), CZ + curveBack],
    ];
    sweepFlameQuill(g, pts, 3.0, 0.85, 26);
  }

  // Inner front tier: 5 shorter forward-curving incandescent flame-mane crests framing the obsidian core
  for (let i = 0; i < 5; i += 1) {
    const ang = Math.PI * 0.12 + (i / 4) * Math.PI * 0.76;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const pts = [
      [CX + ca * 13.0, RING_Y + sa * 13.0, CZ + 2],
      [CX + ca * 17.5, RING_Y + sa * 17.5 + 1.2, CZ + 5],
      [CX + ca * 21.0, RING_Y + sa * 21.0 + 2.5, CZ + 3.5],
    ];
    sweepFlameQuill(g, pts, 2.3, 0.8, 20);
  }

  // =========================================================================
  // 3. CENTRAL CRACKED OBSIDIAN FLAME-CORE & FORGED-BRONZE CRADLE CLAWS (y = 14..32)
  // =========================================================================
  // Four forged scorched-bronze claw struts bracing the obsidian flame-core firmly to the mane ring
  for (const ang of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let s = 7; s <= 15; s += 1) {
      const px = Math.round(CX + ca * s);
      const py = Math.round(RING_Y + sa * s);
      for (let dz = -1; dz <= 1; dz += 1) {
        if (g.inBounds(px, py, CZ + dz)) {
          g.set(px, py, CZ + dz, s < 10 ? PAL.brassBright : PAL.bronzeMid, 'forged_metal');
        }
      }
    }
  }

  // Faceted cracked volcanic-obsidian ember core (r = 8.8)
  const CORE_R = 8.8;
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const d = Math.hypot(dx, dy, dz);
        // Subtle volcanic polygonal facet modulation
        const facet = 1.0 + Math.sin(dx * 0.55) * Math.cos(dy * 0.55) * 0.06;
        if (d > CORE_R * facet) continue;
        const px = CX + dx;
        const py = RING_Y + dy;
        const pz = CZ + dz;
        if (!g.inBounds(px, py, pz)) continue;

        // Branching incandescent molten tectonic cracks across the obsidian shell
        const crack1 = Math.abs(Math.sin(dx * 0.36 + dy * 0.42 - dz * 0.25));
        const crack2 = Math.abs(Math.cos(dx * 0.28 - dy * 0.31 + dz * 0.44));
        const isDeepCrack = crack1 < 0.14 || crack2 < 0.12;
        const isCrackGlow = crack1 < 0.24 || crack2 < 0.2;

        if (d < CORE_R * 0.55 || isDeepCrack) {
          const col = (d < CORE_R * 0.4 || (crack1 < 0.07))
            ? PAL.emberWhite
            : ((px + py + pz) % 2 === 0 ? PAL.emberAmber : PAL.emberOrange);
          g.set(px, py, pz, col, 'emissive_rune');
        } else if (isCrackGlow) {
          g.set(px, py, pz, ((px + py) & 1) === 0 ? PAL.emberOrange : PAL.emberRed, 'glass');
        } else {
          const col = d > CORE_R * 0.85
            ? (((px + py + pz) & 2) === 0 ? PAL.cinderSlate : PAL.charAsh)
            : PAL.charBlack;
          g.set(px, py, pz, col, 'stone');
        }
      }
    }
  }

  // =========================================================================
  // 4. TWIN CURVED SCORCHED-GOLD BROKEN LION FANGS (Front-Lower Flanks, z = CZ + 4..20)
  // =========================================================================
  // Left intact sweeping scorched-gold lion fang
  sweepFang(
    g,
    [
      [CX - 11, 5, CZ + 4],
      [CX - 13, 9, CZ + 11],
      [CX - 12, 16, CZ + 16],
      [CX - 9, 24, CZ + 18],
    ],
    3.2,
    0.85,
    30,
    false
  );
  // Right dramatically chipped/broken scorched-gold lion fang (hollow ember-marrow tip via g.clear())
  sweepFang(
    g,
    [
      [CX + 11, 5, CZ + 4],
      [CX + 13, 9, CZ + 11],
      [CX + 12, 15, CZ + 16],
      [CX + 10, 19, CZ + 18],
    ],
    3.3,
    1.7,
    24,
    true
  );

  // =========================================================================
  // 5. SCORCHED FORGED-BRONZE CLAMPING COLLAR & TWIN HOLLOW ANCHOR RINGS (y = 0..10)
  // =========================================================================
  // Heavy riveted scorched-bronze hunter's binding band clasping the grounded base & fang roots
  for (let y = 1; y <= 6; y += 1) {
    const isRim = y === 1 || y === 6;
    for (let dx = -19; dx <= 19; dx += 1) {
      const px = CX + dx;
      const zFront = CZ + 8;
      const zBack = CZ - 8;
      if (!g.inBounds(px, y, zFront) || !g.inBounds(px, y, zBack)) continue;

      const isRivet = (y === 3 || y === 4) && (Math.abs(dx) === 4 || Math.abs(dx) === 11 || Math.abs(dx) === 17);
      const col = isRivet
        ? PAL.brassBright
        : (isRim ? PAL.bronzeChar : ((Math.abs(dx) & 2) === 0 ? PAL.bronzeMid : PAL.bronzeDark));
      g.set(px, y, zFront, col, 'forged_metal');
      g.set(px, y, zFront - 1, PAL.bronzeDark, 'forged_metal');
      g.set(px, y, zBack, col, 'forged_metal');
      g.set(px, y, zBack + 1, PAL.bronzeDark, 'forged_metal');
    }
  }

  // Twin hollow forged-bronze anchor rings bolted to left & right lower flanks (g.clear() centers)
  for (const side of [-1, 1]) {
    const rx = CX + side * 21;
    const ry = 5;
    g.box(CX + side * 18, 4, CZ - 1, rx, 6, CZ + 1, PAL.bronzeDark, 'forged_metal');
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const r = Math.hypot(dy, dz);
        const py = ry + dy;
        const pz = CZ + dz;
        if (py < 0 || !g.inBounds(rx, py, pz)) continue;
        if (r >= 1.8 && r <= 3.3) {
          const col = r > 2.7 ? PAL.brassBright : ((dy + dz) & 1) === 0 ? PAL.bronzeMid : PAL.bronzeChar;
          g.set(rx, py, pz, col, 'forged_metal');
        } else if (r < 1.8) {
          g.clear(rx, py, pz);
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');
  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '烬鬃焰狮炽焰鬃环与熔核素材',
  nameEn: 'Embermane Flamelion Part',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

function _w7CraftPaint(g, defaultPreset = 'fur') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  g.materialKeys = ['fur'];
  g._matIndexByKey = new Map([['fur', 1]]);
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'fur' || k === '1') return defaultPreset;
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
