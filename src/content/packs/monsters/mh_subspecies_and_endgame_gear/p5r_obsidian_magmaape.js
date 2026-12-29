/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_obsidian_magmaape.js
 * Phase 5 Wave P5A20 Craft - c8_end_part_obsidian_magmaape (黑曜熔猿黑曜拳甲骨节素材 / Obsidian Magmaape Part).
 * High-precision hard-surface micro-voxel endgame subspecies apex trophy sculpted at 1/80m
 * (0.0125m) grain: heavy faceted volcanic-obsidian giant-ape knuckle gauntlet resting stably on
 * y = 0 with a hollowed ventral palm & wrist-socket cavity (`g.clear()`) lined in charred bone,
 * four staggered stepped-cleavage molten obsidian knuckle spikes jutting forward-upward across the
 * fist brow, an asymmetric lateral thumb-knuckle spur, incandescent crimson-orange magma veins
 * erupting through dorsal carapace fissures (`emissive_rune` + `translucent_crystal`), and a
 * riveted scorched forged-iron wrist clamping collar with twin hollow shackle rings
 * (`metallic_forged`, `g.clear()`), groundOffsetY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_end_part_obsidian_magmaape';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 62;
const DIM_Y = 48;
const DIM_Z = 56;

const CX = 31;
const CZ = 26;

const SIZE_M = Object.freeze([0.6375, 0.575, 0.575]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'endgame_trophy', 'obsidian_magmaape', 'knuckle_gauntlet', 'portable']),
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
  // Faceted volcanic obsidian & conchoidal glass-edge highlights
  obsBlack: 0x121118,
  obsDeep: 0x1e1b29,
  obsIndigo: 0x2e283d,
  obsMid: 0x433b54,
  obsGlint: 0x6b6280,
  obsSheen: 0x9188a8,

  // Basalt slag & heat-blistered crust
  basaltChar: 0x2b2424,
  slagRust: 0x5c261c,

  // Inner charred giant-ape knuckle bone lining
  boneChar: 0x4a3b32,
  boneAsh: 0x786355,
  bonePale: 0xa68f7e,

  // Incandescent magma fissures & molten fracture seams (emissive_rune / translucent_crystal)
  magmaDeep: 0x991b1b,
  magmaRed: 0xe11d48,
  magmaCrimson: 0xef4444,
  magmaOrange: 0xf97316,
  magmaAmber: 0xfbbf24,
  magmaWhite: 0xfef08a,

  // Scorched forged-iron wrist clamping band, rivets & shackle rings (metallic_forged)
  ironChar: 0x292d36,
  ironMid: 0x4d5563,
  ironBright: 0x828d9e,
  ironRivet: 0xc2ccd9,
});

// Sculpt a faceted obsidian knuckle spike with sharp stepped molten-cleavage terraces
function sweepSteppedObsidianSpike(g, pts, rStart, rEnd, steps = 34) {
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const segF = u * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = pts[i0][0] * (1 - f) + pts[i0 + 1][0] * f;
    const y = pts[i0][1] * (1 - f) + pts[i0 + 1][1] * f;
    const z = pts[i0][2] * (1 - f) + pts[i0 + 1][2] * f;

    // Stepped obsidian cleavage ledges every 22% along the spike length
    const stepIdx = Math.floor(u * 4.5);
    const stepLocal = (u * 4.5) - stepIdx;
    const stepLedge = stepLocal < 0.16 && u > 0.12 && u < 0.88 ? 0.85 : 0;
    const rad = Math.max(0.85, rStart * (1 - u * 0.78) + rEnd * u + stepLedge);
    const r = Math.ceil(rad);

    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          // Octagonal-diamond obsidian prism cross-section (sharp chiseled facets)
          const octDist = Math.max(Math.hypot(dx, dy, dz), (Math.abs(dx) + Math.abs(dy) + Math.abs(dz)) * 0.68);
          if (octDist > rad) continue;
          const px = Math.round(x) + dx;
          const py = Math.round(y) + dy;
          const pz = Math.round(z) + dz;
          if (py < 0 || !g.inBounds(px, py, pz)) continue;

          const isSurface = octDist >= rad - 1.1;
          const isFacetRidge = isSurface && (Math.abs(dx) === Math.abs(dz) || Math.abs(dx) <= 1);
          const isMoltenStep = isSurface && stepLocal < 0.14 && u > 0.14 && u < 0.86;

          if (isMoltenStep) {
            const isCore = ((px + py + pz) % 3 === 0);
            g.set(
              px,
              py,
              pz,
              isCore ? PAL.magmaAmber : (u > 0.5 ? PAL.magmaOrange : PAL.magmaCrimson),
              isCore ? 'emissive_rune' : 'glass'
            );
          } else if (u > 0.86 && isSurface) {
            // Superheated volcanic-glass cleavage edge near the spike tip
            g.set(px, py, pz, u > 0.93 ? PAL.obsSheen : PAL.obsGlint, 'stone');
          } else if (isFacetRidge) {
            g.set(px, py, pz, ((py + pz) & 1) === 0 ? PAL.obsGlint : PAL.obsMid, 'stone');
          } else if (isSurface) {
            const col = ((px + py + pz) & 2) === 0 ? PAL.obsIndigo : PAL.obsDeep;
            g.set(px, py, pz, col, 'stone');
          } else {
            g.set(px, py, pz, PAL.obsBlack, 'stone');
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const rawG = grid(DIM_X, DIM_Y, DIM_Z, VS);
  rawG.materialKeys = ['stone'];
  rawG._matIndexByKey = new Map([['stone', 1]]);
  const g = _w7CraftPaint(rawG, 'ashlar');

  // =========================================================================
  // 1. HEAVY FACETED OBSIDIAN GIANT-APE KNUCKLE GAUNTLET SHELL (Grounded y = 0..25)
  // =========================================================================
  for (let z = 8; z <= 42; z += 1) {
    const uz = (z - 8) / 34; // 0 = rear severed wrist cuff, 1 = broad front knuckle brow
    // Flaring from armored wrist (hwX ~ 13) to massive broad ape knuckle ridge (hwX ~ 23)
    const hwX = 12.5 + Math.pow(uz, 0.72) * 10.5 - Math.max(0, uz - 0.84) * 14.0;
    const crownH = 14.0 + Math.sin(uz * Math.PI * 0.78) * 11.5;

    for (let dx = -24; dx <= 24; dx += 1) {
      const nx = Math.abs(dx) / Math.max(1, hwX);
      if (nx > 1.0) continue;

      // Four-knuckle corrugated dorsal crest waves across the front half of the fist
      const knuckleWave = uz > 0.48
        ? Math.cos(((dx + 0.5) / 11.0) * Math.PI * 2) * 1.8 * ((uz - 0.48) / 0.52)
        : 0;
      const topY = Math.max(4, Math.round(crownH * (1 - nx * nx * 0.45) + knuckleWave));

      // Hollow arched ventral inner-palm & wrist cavity (y = 0..9 inside, grounded y = 0 on outer rim)
      const isGroundRim = nx > 0.76 || uz < 0.12 || uz > 0.86;
      const underY = isGroundRim ? 0 : Math.round((1 - nx * nx) * 8.5 * Math.sin(uz * Math.PI));

      const px = CX + dx;
      for (let y = underY; y <= topY; y += 1) {
        if (y < 0 || !g.inBounds(px, y, z)) continue;

        const isOuter = y >= topY - 1 || nx > 0.84 || z <= 9 || z >= 41;
        const isInnerVault = !isGroundRim && y <= underY + 1;

        // Branching incandescent volcanic magma fissures cracking across the dorsal fist armor
        const f1 = Math.abs(Math.sin(dx * 0.24 + z * 0.19) + Math.cos(dx * 0.14 - z * 0.27) * 0.55);
        const f2 = Math.abs(Math.cos(dx * 0.31 - z * 0.15 + 0.8));
        const isDeepFissure = isOuter && y >= 4 && uz > 0.2 && (f1 < 0.12 || (uz > 0.55 && f2 < 0.085));
        const isFissureRim = isOuter && y >= 4 && uz > 0.2 && (f1 < 0.22 || (uz > 0.55 && f2 < 0.16));

        if (isInnerVault) {
          // Charred inner ape bone ribs inside the hollow palm cavity
          const isRib = (Math.abs(dx) % 6 === 0) || (z % 7 === 0);
          g.set(px, y, z, isRib ? PAL.boneAsh : PAL.boneChar, 'plaster');
        } else if (isDeepFissure) {
          const isHot = ((px + y + z) % 3 === 0);
          g.set(
            px,
            y,
            z,
            isHot ? PAL.magmaWhite : (y > 16 ? PAL.magmaAmber : PAL.magmaOrange),
            'emissive_rune'
          );
        } else if (isFissureRim) {
          g.set(
            px,
            y,
            z,
            ((px + y) & 1) === 0 ? PAL.magmaCrimson : PAL.magmaRed,
            'glass'
          );
        } else if (y === topY) {
          // Sharp chiseled obsidian dorsal facets with volcanic glass edge highlights
          const isFacetEdge = Math.abs(Math.sin(dx * 0.35)) > 0.9 || Math.abs(Math.cos(z * 0.28)) > 0.92;
          const col = isFacetEdge
            ? PAL.obsGlint
            : (((px + z) & 2) === 0 ? PAL.obsMid : PAL.obsIndigo);
          g.set(px, y, z, col, 'stone');
        } else if (y <= 1) {
          g.set(px, y, z, ((px + z) & 1) === 0 ? PAL.obsBlack : PAL.basaltChar, 'stone');
        } else if (isOuter) {
          const col = ((px + y + z) & 3) === 0
            ? PAL.slagRust
            : (((y + z) & 1) === 0 ? PAL.obsDeep : PAL.obsIndigo);
          g.set(px, y, z, col, 'stone');
        } else {
          g.set(px, y, z, PAL.obsBlack, 'stone');
        }
      }
    }
  }

  // Hollow out the rear severed wrist cuff socket cleanly via g.clear() (z = 8..13)
  for (let z = 8; z <= 13; z += 1) {
    for (let y = 3; y <= 11; y += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx / 7.2, (y - 7.0) / 4.2);
        if (d <= 0.85) {
          g.clear(CX + dx, y, z);
        } else if (d <= 1.0 && z <= 9) {
          g.set(CX + dx, y, z, ((dx + y) & 1) === 0 ? PAL.bonePale : PAL.boneAsh, 'plaster');
        }
      }
    }
  }

  // =========================================================================
  // 2. FOUR STEPPED MOLTEN-OBSIDIAN KNUCKLE SPIKES (z = 33..53, y = 12..44)
  // =========================================================================
  const spikes = [
    // Outer-left index/pinky knuckle spike
    {
      pts: [[CX - 16, 14, 34], [CX - 19, 22, 41], [CX - 20, 31, 46], [CX - 19, 36, 48]],
      r0: 3.6,
      r1: 0.9,
    },
    // Inner-left sovereign middle-knuckle spike (tallest)
    {
      pts: [[CX - 5, 17, 36], [CX - 6, 28, 43], [CX - 6, 38, 49], [CX - 5, 44, 51]],
      r0: 4.3,
      r1: 0.95,
    },
    // Inner-right second sovereign knuckle spike
    {
      pts: [[CX + 6, 17, 36], [CX + 7, 27, 43], [CX + 7, 36, 49], [CX + 6, 42, 51]],
      r0: 4.1,
      r1: 0.95,
    },
    // Outer-right flanking knuckle spike
    {
      pts: [[CX + 16, 14, 34], [CX + 19, 21, 40], [CX + 20, 29, 45], [CX + 19, 34, 47]],
      r0: 3.5,
      r1: 0.9,
    },
  ];
  for (const sp of spikes) {
    sweepSteppedObsidianSpike(g, sp.pts, sp.r0, sp.r1, 34);
  }

  // Asymmetric left-flank thumb-knuckle obsidian spur jutting outward for unmistakable fist anatomy
  sweepSteppedObsidianSpike(
    g,
    [[CX - 17, 7, 23], [CX - 23, 12, 27], [CX - 26, 18, 31]],
    3.2,
    0.9,
    22
  );

  // =========================================================================
  // 3. SCORCHED FORGED-IRON WRIST CLAMPING COLLAR & TWIN HOLLOW SHACKLE RINGS
  // =========================================================================
  // Heavy riveted scorched-iron cuff band clasping the rear wrist armor (z = 12..17)
  for (let z = 12; z <= 17; z += 1) {
    const isBandEdge = z === 12 || z === 17;
    const isCenterBar = z === 14 || z === 15;
    const uz = (z - 8) / 34;
    const hwX = 12.5 + Math.pow(uz, 0.72) * 10.5;
    const crownH = 14.0 + Math.sin(uz * Math.PI * 0.78) * 11.5;

    for (let dx = -19; dx <= 19; dx += 1) {
      const nx = Math.abs(dx) / hwX;
      if (nx > 1.06) continue;
      const topY = Math.round(crownH * (1 - Math.min(1, nx) * Math.min(1, nx) * 0.45)) + 1;
      const px = CX + dx;
      if (!g.inBounds(px, topY, z)) continue;

      const isRivet = isCenterBar && (Math.abs(dx) === 4 || Math.abs(dx) === 10 || Math.abs(dx) === 14);
      const col = isRivet
        ? PAL.ironRivet
        : (isBandEdge ? PAL.ironChar : (isCenterBar ? PAL.ironBright : PAL.ironMid));
      g.set(px, topY, z, col, 'forged_metal');

      // Side flange wrapping down to y = 1 on both wrist flanks
      if (nx >= 0.9) {
        for (let y = 1; y <= topY; y += 1) {
          const sCol = (isCenterBar && y === 6) ? PAL.ironRivet : (isBandEdge ? PAL.ironChar : PAL.ironMid);
          g.set(px, y, z, sCol, 'forged_metal');
        }
      }
    }
  }

  // Twin hollow forged-iron trophy shackle rings bolted to left & right wrist collar flanks (g.clear() centers)
  for (const side of [-1, 1]) {
    const rx = CX + side * 18;
    const ry = 6;
    const rz = 15;
    g.box(CX + side * 15, 5, 14, rx, 7, 16, PAL.ironMid, 'forged_metal');
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const r = Math.hypot(dy, dz);
        const py = ry + dy;
        const pz = rz + dz;
        if (py < 0 || !g.inBounds(rx, py, pz)) continue;
        if (r >= 1.8 && r <= 3.3) {
          const col = r > 2.7 ? PAL.ironRivet : ((dy + dz) & 1) === 0 ? PAL.ironBright : PAL.ironChar;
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
  name: '黑曜熔猿黑曜拳甲骨节素材',
  nameEn: 'Obsidian Magmaape Part',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

function _w7CraftPaint(g, defaultPreset = 'ashlar') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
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
