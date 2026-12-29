/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_goldhorn_sandwyrm.js
 * Phase 5 Wave P5A04 Craft - c6_mhe_part_goldhorn_sandwyrm (金角沙龙螺旋金角素材 / Goldhorn Sandwyrm Part).
 * High-precision hard-surface micro-voxel desert wyrm spiral horn trophy sculpted at 1/80m
 * (0.0125m) grain: stout sweeping curved sandwyrm great-horn with triple raised helical gilded
 * ridges (`forged_metal`) winding over warm amber-brown keratinous growth valleys, grounded
 * diagonally on its shingled sand-scaled jawbone root with recessed dark-gold grooves and exposed
 * cut-bone marrow base, cinched with hunter's cured-leather lashing straps and a forged-copper
 * tether ring (minY = 0, groundOffsetY = 0, zero pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhe_part_goldhorn_sandwyrm';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 44;
const DIM_Y = 46;
const DIM_Z = 68;

const CX = 22;

const SIZE_M = Object.freeze([0.325, 0.5125, 0.675]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'carvable_trophy', 'goldhorn_sandwyrm', 'spiral_horn', 'portable']),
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
  style: 'mh_ecology_specimen',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Raised helical golden horn ridges & gilded growth grooves (forged_metal)
  giltHighlight: 0xfff0a6,
  goldBright: 0xf0c44d,
  goldMid: 0xc99628,
  goldDeep: 0x8c6216,
  bronzeDark: 0x5c3e12,

  // Warm amber & sand-brown horn keratin valleys
  amberWarm: 0xd48333,
  amberMid: 0xa35a1d,
  amberDeep: 0x6b3810,

  // Shingled sand-colored jawbone scales
  sandLight: 0xe3cfa6,
  sandMid: 0xc4a97a,
  sandShade: 0x947a52,
  scaleLight: 0xb59564,
  scaleDark: 0x6e5636,

  // Cut jawbone root & exposed inner marrow
  boneIvory: 0xf0e8d5,
  boneShadow: 0xb8ab93,
  marrowDeep: 0x593a2b,

  // Hunter's cured leather lashing straps & forged copper tether ring
  leatherWarm: 0x6e4326,
  leatherMid: 0x4a2b17,
  leatherDark: 0x2b180c,
  copperBright: 0xd97f4a,
  copperMid: 0xa65429,
});

// Smooth 3D sweeping centerline for the great sandwyrm horn
function hornCenter(t) {
  // Base rests low & grounded near z=8..14, sweeps forward along +Z, curves gracefully up in +Y and swings in X
  const x = CX - 4.5 + Math.sin(t * Math.PI * 0.92) * 9.5 + t * 2.5;
  const y = 7.5 + Math.pow(t, 1.55) * 31.5 - Math.sin(t * Math.PI) * 2.2;
  const z = 8.0 + t * 53.0 - Math.pow(t, 2.2) * 4.5;
  return [x, y, z];
}

function hornTangent(t) {
  const dt = 0.005;
  const p0 = hornCenter(Math.max(0, t - dt));
  const p1 = hornCenter(Math.min(1, t + dt));
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  return [dx / len, dy / len, dz / len];
}

function normalize3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. GROUNDED SHINGLED SAND-SCALED JAWBONE ROOT (t = 0..0.24, minY = 0)
  // =========================================================================
  const rootC = hornCenter(0.02);
  for (let z = 4; z <= 22; z += 1) {
    const zt = (z - 4) / 18;
    const cx = rootC[0] + zt * 4.5;
    const cy = 7.2 + zt * 1.4;
    const rx = 9.5 - zt * 1.6;
    const ry = 8.2 - zt * 0.8;

    for (let dy = -9; dy <= 10; dy += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const py = Math.round(cy + dy);
        if (py < 0 || py >= DIM_Y) continue;
        // Flat grounded bottom bevel along y = 0..1 so the horn base rests stably
        const ell = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        const flare = py <= 2 ? 1.18 : 1.0;
        if (ell > flare) continue;

        const px = Math.round(cx + dx);
        if (px < 0 || px >= DIM_X) continue;

        // Cut jawbone base cross-section at z = 4..6 with exposed inner marrow & ivory rim
        if (z <= 6) {
          if (ell < 0.42) {
            if (z === 4) {
              // Subtle recessed hollow cut in the marrow center
              continue;
            }
            g.set(px, py, z, ((px + py) & 1) === 0 ? PAL.marrowDeep : PAL.amberDeep, 'plaster');
          } else {
            g.set(px, py, z, ell > 0.78 ? PAL.boneShadow : PAL.boneIvory, 'plaster');
          }
          continue;
        }

        // Shingled sand-colored reptilian brow scales & recessed dark-gold grooves
        const ang = Math.atan2(dy, dx);
        const scaleRing = Math.floor((z - 6) / 3);
        const scaleTooth = Math.sin(ang * 6 + scaleRing * 1.1);
        const isDarkGroove = ((z - 6) % 4 === 0) && ell > 0.68;

        if (isDarkGroove) {
          g.set(px, py, z, scaleTooth > 0 ? PAL.goldDeep : PAL.bronzeDark, 'plaster');
        } else if (ell > 0.72 && scaleTooth > 0.25) {
          const sCol = py > cy ? PAL.sandLight : (scaleRing % 2 === 0 ? PAL.scaleLight : PAL.sandMid);
          g.set(px, py, z, sCol, 1);
        } else {
          const bCol = py <= 2 ? PAL.scaleDark : (py > cy + 2 ? PAL.sandMid : PAL.sandShade);
          g.set(px, py, z, bCol, 1);
        }
      }
    }
  }

  // =========================================================================
  // 2. STOUT CURVED SPIRAL-RIDGED GOLDEN SANDWYRM GREAT-HORN (t = 0.08..1.0)
  // =========================================================================
  const STEPS = 150;
  for (let s = 0; s <= STEPS; s += 1) {
    const t = 0.06 + (s / STEPS) * 0.94;
    const C = hornCenter(t);
    const T = hornTangent(t);
    const upRef = Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const B = normalize3(cross3(T, upRef));
    const N = normalize3(cross3(B, T));

    // Smooth organic horn radius tapering from stout 7.6 base down to 0.9 sharp tip
    const baseR = 7.6 * Math.pow(1 - (t - 0.06) / 0.94, 0.72) + 0.85;
    // Slight natural annular growth wave along the shaft
    const growthRing = Math.sin(t * 58) * 0.32;
    const maxR = baseR + 1.6;
    const ri = Math.ceil(maxR);

    for (let u = -ri; u <= ri; u += 1) {
      for (let v = -ri; v <= ri; v += 1) {
        const r = Math.hypot(u, v);
        if (r > maxR) continue;
        const theta = Math.atan2(v, u);

        // Triple raised helical gilded ridges spiraling 2.55 full turns along the horn
        const spiralPhase = theta * 3 + t * Math.PI * 2 * 2.55;
        const ridgeCos = Math.cos(spiralPhase);
        const ridgeHeight = ridgeCos > 0 ? Math.pow(ridgeCos, 1.6) * (1.35 * (1 - t * 0.55)) : 0;
        const localR = baseR + ridgeHeight + growthRing;

        if (r > localR) continue;

        const wx = Math.round(C[0] + B[0] * u + N[0] * v);
        const wy = Math.round(C[1] + B[1] * u + N[1] * v);
        const wz = Math.round(C[2] + B[2] * u + N[2] * v);
        if (wy < 0 || !g.inBounds(wx, wy, wz)) continue;

        const isOuter = r >= localR - 1.25;
        if (isOuter && ridgeCos > 0.38) {
          // Raised gilded spiral crest (forged_metal)
          let gCol = PAL.goldMid;
          if (ridgeCos > 0.82 || t > 0.82) gCol = PAL.giltHighlight;
          else if (ridgeCos > 0.6) gCol = PAL.goldBright;
          g.set(wx, wy, wz, gCol, 'plaster');
        } else if (isOuter && ridgeCos < -0.55) {
          // Deep recessed dark-gold / amber valley groove
          g.set(wx, wy, wz, (Math.floor(t * 60) & 1) === 0 ? PAL.amberDeep : PAL.bronzeDark, 'plaster');
        } else if (t > 0.86) {
          // Hardened golden horn tip
          g.set(wx, wy, wz, t > 0.94 ? PAL.giltHighlight : PAL.goldBright, 'plaster');
        } else {
          // Layered amber-brown & sand-ochre horn keratin striations
          const band = Math.floor(t * 48) % 3;
          let kCol = PAL.amberMid;
          if (band === 0) kCol = PAL.amberWarm;
          else if (band === 1 && v > 0) kCol = PAL.sandMid;
          else if (v < -1) kCol = PAL.amberDeep;
          g.set(wx, wy, wz, kCol, 'plaster');
        }
      }
    }
  }

  // =========================================================================
  // 3. HUNTER'S CURED-LEATHER BINDING STRAPS & FORGED COPPER TETHER RING
  // =========================================================================
  // Wrap twin crossed leather straps tightly around the lower horn waist (t = 0.20..0.31)
  for (let s = 0; s <= 24; s += 1) {
    const t = 0.20 + (s / 24) * 0.11;
    const isBandA = t <= 0.245;
    const isBandB = t >= 0.27;
    if (!isBandA && !isBandB) continue;

    const C = hornCenter(t);
    const T = hornTangent(t);
    const B = normalize3(cross3(T, [0, 1, 0]));
    const N = normalize3(cross3(B, T));
    const strapR = 7.6 * Math.pow(1 - (t - 0.06) / 0.94, 0.72) + 1.65;

    for (let deg = 0; deg < 360; deg += 8) {
      const th = (deg * Math.PI) / 180;
      const u = Math.cos(th) * strapR;
      const v = Math.sin(th) * strapR;
      const wx = Math.round(C[0] + B[0] * u + N[0] * v);
      const wy = Math.round(C[1] + B[1] * u + N[1] * v);
      const wz = Math.round(C[2] + B[2] * u + N[2] * v);
      if (wy < 0 || !g.inBounds(wx, wy, wz)) continue;

      const isBuckle = deg >= 340 || deg <= 20;
      if (isBuckle) {
        g.set(wx, wy, wz, deg % 16 === 0 ? PAL.goldBright : PAL.copperMid, 'forged_metal');
      } else {
        const lCol = (s & 1) === 0 ? PAL.leatherWarm : (deg % 24 < 12 ? PAL.leatherMid : PAL.leatherDark);
        g.set(wx, wy, wz, lCol, 'fur');
      }
    }
  }

  // Forged-copper hunter's tether ring mounted cleanly to the right side of the leather strap
  const ringAnchor = hornCenter(0.255);
  const ringCx = Math.round(ringAnchor[0] + 9.2);
  const ringCy = Math.max(4, Math.round(ringAnchor[1] - 3.5));
  const ringCz = Math.round(ringAnchor[2]);

  // Copper mounting lug bridging horn strap to tether ring
  g.box(ringCx - 3, ringCy + 2, ringCz - 1, ringCx, ringCy + 4, ringCz + 1, PAL.copperMid, 'forged_metal');
  // Circular forged-copper ring resting solidly near the base
  for (let deg = 0; deg < 360; deg += 10) {
    const th = (deg * Math.PI) / 180;
    const ry = Math.round(ringCy + Math.sin(th) * 3.4);
    const rz = Math.round(ringCz + Math.cos(th) * 3.4);
    if (ry < 0) continue;
    const col = deg % 40 === 0 ? PAL.goldBright : ((deg % 20 === 0) ? PAL.copperBright : PAL.copperMid);
    g.box(ringCx - 1, ry, rz, ringCx, ry, rz, col, 'forged_metal');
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
  name: '金角沙龙螺旋金角素材',
  nameEn: 'Goldhorn Sandwyrm Part',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'scale' || k === '1') return defaultPreset;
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
