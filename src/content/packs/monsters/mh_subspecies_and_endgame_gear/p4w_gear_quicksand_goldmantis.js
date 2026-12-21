/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p4w_gear_quicksand_goldmantis.js
 * Phase 4 Part B Craft - c8_end_gear_quicksand_goldmantis (金镰双战刃 / Quicksand Gold-Scythe Twinblades).
 * High-precision portable endgame monster-forged dual-wield scythe-blades sculpted at 1/80m
 * (0.0125m) grain for 1.75m human scale (~0.89m tall x 0.64m crossed span): matched pair of
 * crossed burnished-gold serrated mantis scythe-blades (`metallic_forged`) with pale ivory
 * raptor-tooth serrations along each concave inner edge, glowing desert-turquoise sand-rune
 * fuller veins and mantis-guard eye gems (`emissive_rune`), desert-leather cord-wrapped hilts,
 * and grounded bronze pommels (minY = 0, groundOffsetY = 0, zero display pedestal or rack).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_end_gear_quicksand_goldmantis';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 60;
const DIM_Y = 76;
const DIM_Z = 22;

const CX = 30;
const CZ = 11;

const SIZE_M = Object.freeze([0.5876, 0.8875, 0.1125]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'twinblades', 'scythe', 'monster_forged', 'portable']),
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
  category: 'twinblades',
  style: 'monster_forged',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '金镰双战刃',
  nameEn: 'Quicksand Gold-Scythe Twinblades',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Burnished gold mantis carapace & forged scythe metal (metallic_forged)
  bronzeDark: 0x6b3810,
  bronzeMid: 0xa85d18,
  goldDark: 0xc98216,
  goldMid: 0xeab308,
  goldBright: 0xfacc15,
  edgeGold: 0xfef08a,

  // Desert chitin & dark sandstone spine
  chitinDeep: 0x451a03,
  chitinAmber: 0x854d0e,

  // Stitched desert-leather hilt wrap
  leatherDark: 0x2e170c,
  leatherMid: 0x572d18,
  leatherTan: 0x824726,

  // Serrated mantis raptor-tooth ivory & bone
  boneShadow: 0xb8aa88,
  boneMid: 0xded3b4,
  bonePale: 0xf5eed6,
  boneIvory: 0xfefce8,

  // Desert-turquoise oasis gem & sand-rune veins (emissive_rune & translucent_crystal)
  turquoiseDeep: 0x0e7490,
  turquoiseMid: 0x06b6d4,
  turquoiseBright: 0x38bdf8,
  turquoiseGlow: 0xa5f3fc,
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

function stampDisc(g, cx, cy, cz, r, col, mat) {
  const ri = Math.ceil(r);
  for (let dx = -ri; dx <= ri; dx += 1) {
    for (let dy = -ri; dy <= ri; dy += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        if (dx * dx + dy * dy + dz * dz <= r * r + 0.25) {
          g.set(cx + dx, cy + dy, cz + dz, col, mat);
        }
      }
    }
  }
}

function buildSingleMantisScythe(g, side) {
  // side = +1 sweeps from bottom-left pommel up to upper-right hooked scythe;
  // side = -1 mirrors from bottom-right pommel up to upper-left hooked scythe.
  const zPlane = CZ + side * 2;

  // 1. Grounded bronze & chitin pommel (y = 0..4, minY = 0)
  const pomX = CX - side * 14;
  g.box(pomX - 1, 0, zPlane - 1, pomX + 1, 1, zPlane + 1, PAL.bronzeMid, 'metallic_forged');
  stampDisc(g, pomX, 2, zPlane, 2.2, PAL.goldDark, 'metallic_forged');
  g.set(pomX, 2, zPlane + side * 2, PAL.turquoiseBright, 'emissive_rune');

  // 2. Diagonal desert-leather cord-wrapped hilt rising to crossing guard (y = 3..23)
  const guardX = CX - side * 1;
  const guardY = 23;
  const hiltSteps = 28;
  for (let i = 0; i <= hiltSteps; i += 1) {
    const t = i / hiltSteps;
    const x = Math.round(pomX + (guardX - pomX) * t);
    const y = Math.round(3 + (guardY - 3) * t);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        const wrap = (i + dx + dz) % 4;
        if (wrap === 0 && (Math.abs(dx) === 1 || Math.abs(dz) === 1)) {
          g.set(x + dx, y, zPlane + dz, PAL.goldBright, 'metallic_forged');
        } else {
          const col = wrap === 1 ? PAL.leatherTan : (wrap === 3 ? PAL.leatherDark : PAL.leatherMid);
          g.set(x + dx, y, zPlane + dz, col, 'wood');
        }
      }
    }
  }

  // 3. Sculpted burnished-gold mantis-thorax crossguard bolster (around guardX, guardY)
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const norm = (dx * dx) / 16 + (dy * dy) / 9 + (dz * dz) / 5.5;
        if (norm > 1.0) continue;
        const isTrim = norm >= 0.72;
        g.set(
          guardX + dx,
          guardY + dy,
          zPlane + dz,
          isTrim ? PAL.goldBright : (dy < 0 ? PAL.bronzeDark : PAL.bronzeMid),
          'metallic_forged'
        );
      }
    }
  }
  // Glowing desert-turquoise compound eye gem inset on outer guard face
  g.box(guardX - 1, guardY - 1, zPlane + side * 2, guardX + 1, guardY + 1, zPlane + side * 2, PAL.turquoiseMid, 'translucent_crystal');
  g.set(guardX, guardY, zPlane + side * 2, PAL.turquoiseGlow, 'emissive_rune');
  // Twin curved guard horn mandibles
  drawConnectedLine(g, guardX + side * 3, guardY + 1, zPlane, guardX + side * 6, guardY - 2, zPlane, PAL.bonePale, 'wood', false);
  drawConnectedLine(g, guardX - side * 3, guardY + 1, zPlane, guardX - side * 6, guardY + 4, zPlane, PAL.bonePale, 'wood', false);

  // 4. Sweeping curved burnished-gold mantis scythe-blade (y = 24..70)
  // Spine control curve sweeping outward to CX + side*23 at y = 55, then hooking sharply inward to tip!
  const spinePts = [
    [guardX, 24],
    [CX + side * 7, 34],
    [CX + side * 16, 45],
    [CX + side * 23, 56],
    [CX + side * 21, 66],
    [CX + side * 12, 70],
    [CX + side * 4, 65],
    [CX + side * 2, 60],
  ];

  const sampled = [];
  for (let seg = 0; seg < spinePts.length - 1; seg += 1) {
    const [x0, y0] = spinePts[seg];
    const [x1, y1] = spinePts[seg + 1];
    const n = 12;
    for (let k = 0; k < n; k += 1) {
      const t = k / n;
      sampled.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
    }
  }
  sampled.push(spinePts[spinePts.length - 1]);

  const totalN = sampled.length;
  for (let i = 0; i < totalN; i += 1) {
    const u = i / (totalN - 1);
    const [sx, sy] = sampled[i];
    const [nx, ny] = sampled[Math.min(i + 1, totalN - 1)];
    const [px, py] = sampled[Math.max(i - 1, 0)];
    const tx = nx - px;
    const ty = ny - py;
    const tlen = Math.hypot(tx, ty) || 1;
    // Inward concave cutting-edge normal pointing toward the center/downward hook
    let inX = -ty / tlen;
    let inY = tx / tlen;
    if (side < 0) {
      inX = -inX;
      inY = -inY;
    }

    // Blade chord width swells generously across the scythe belly, tapering cleanly into the hooked tip
    const chord = Math.max(1.2, 6.2 * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.92));
    const stepsW = Math.ceil(chord * 1.4);

    for (let w = 0; w <= stepsW; w += 1) {
      const frac = w / stepsW; // 0 = outer dorsal spine, 1 = razor concave inner edge
      const bx = Math.round(sx + inX * chord * frac);
      const by = Math.round(sy + inY * chord * frac);

      const halfZ = frac > 0.78 ? 0 : (frac < 0.28 && u < 0.8 ? 2 : 1);
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        if (frac < 0.22) {
          // Armored amber-chitin dorsal mantis spine
          const col = dz === 0 ? PAL.chitinDeep : PAL.chitinAmber;
          g.set(bx, by, zPlane + dz, col, 'wood');
        } else if (frac >= 0.82) {
          // Razor honed pale-gold / ivory inner cutting edge
          const col = frac > 0.92 ? PAL.boneIvory : PAL.edgeGold;
          g.set(bx, by, zPlane + dz, col, 'metallic_forged');
        } else if (Math.abs(frac - 0.44) < 0.11 && u > 0.1 && u < 0.82 && Math.abs(dz) === halfZ) {
          // Glowing desert-turquoise sand-rune fuller vein
          g.set(bx, by, zPlane + dz, (i % 4 === 0 ? PAL.turquoiseGlow : PAL.turquoiseBright), 'emissive_rune');
        } else {
          // Burnished golden scythe blade flats
          const col = frac > 0.62 ? PAL.goldBright : (i % 5 === 0 ? PAL.goldDark : PAL.goldMid);
          g.set(bx, by, zPlane + dz, col, 'metallic_forged');
        }
      }
    }

    // Four serrated ivory mantis raptor-teeth protruding along the concave inner scythe curve
    if (i === 18 || i === 32 || i === 46 || i === 58) {
      const rootX = Math.round(sx + inX * (chord - 0.5));
      const rootY = Math.round(sy + inY * (chord - 0.5));
      const tipX = Math.round(rootX + inX * 4.5 - (tx / tlen) * 2.2);
      const tipY = Math.round(rootY + inY * 4.5 - (ty / tlen) * 2.2);
      drawConnectedLine(g, rootX, rootY, zPlane, tipX, tipY, zPlane, PAL.bonePale, 'wood', false);
      g.set(tipX, tipY, zPlane, PAL.boneIvory, 'wood');
      g.set(rootX, rootY, zPlane + 1, PAL.boneMid, 'wood');
      g.set(rootX, rootY, zPlane - 1, PAL.boneShadow, 'wood');
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // Build both mirrored crossed Quicksand Gold-Scythe Twinblades
  buildSingleMantisScythe(g, 1);
  buildSingleMantisScythe(g, -1);

  // Solid forged-gold twin-blade cross-clasp & leather lanyard knot uniting the crossed guards
  g.box(CX - 2, 22, CZ - 2, CX + 2, 25, CZ + 2, PAL.bronzeMid, 'metallic_forged');
  g.box(CX - 1, 23, CZ - 3, CX + 1, 24, CZ + 3, PAL.goldBright, 'metallic_forged');

  // Structural integrity prune & finish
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
