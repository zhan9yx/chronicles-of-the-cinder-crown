/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_strigibear_talon_twinblades.js
 * Phase 4 Wave P4A19 - c6_mhg_wep_strigibear_talon_twinblades (枭爪双刀).
 *
 * Portable pair of monster-forged hooked talon twin blades sculpted at 1/80m lattice
 * (paired crossed resting footprint 0.73m x 0.14m x 0.58m, each blade ~0.72m long,
 * naturally crossed and resting directly on y = 0 with no base or display pedestal):
 * - Curved shadow-strigibear talon bone spines paired with quenched midnight-steel
 *   concave hooking blades (metallic_forged) and moonlit-violet stealth fuller runes
 *   (emissive_rune).
 * - Layered dusk owl-plumage bolster collars clasped by riveted aged-bronze guards
 *   with inlaid amber owl-eye studs.
 * - Sound-dampening ash-velvet leather reverse-grip handles terminating in forged-bronze
 *   talon-ring pommels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhg_wep_strigibear_talon_twinblades';

const VS = 1 / 80;
const W = 68;
const H = 16;
const D = 56;
const CX = 34;
const CZ = 28;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'twin_blades', 'melee', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.73, 0.14, 0.58]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.73, 0.14, 0.58]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'monster_twin_blades',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  boneDeep: 0x36312d,
  boneDark: 0x635b52,
  boneMid: 0xa69b88,
  boneIvory: 0xded5c1,
  steelDark: 0x272e3b,
  steelMid: 0x4d596e,
  steelEdge: 0xa8bbd4,
  runeViolet: 0x7c54c9,
  runePale: 0xc4a6ff,
  featherDeep: 0x29232c,
  featherMid: 0x4c4252,
  featherTip: 0x877b8c,
  bronzeDark: 0x54432a,
  bronzeMid: 0x8c7040,
  amberEye: 0xe0962b,
  hideDark: 0x2e2a30,
  hideAsh: 0x59545c,
  hideStitch: 0x8a828c,
});

function plotLocal(g, cx, cz, cosA, sinA, flipV, u, v, y, col, mat) {
  const vv = flipV ? -v : v;
  const x = Math.round(cx + u * cosA - vv * sinA);
  const z = Math.round(cz + u * sinA + vv * cosA);
  const yi = Math.round(y);
  if (x >= 0 && x < W && yi >= 0 && yi < H && z >= 0 && z < D) {
    g.set(x, yi, z, col, mat);
  }
}

/**
 * Sculpts one complete Shadow-Talon Hooked Twin Blade in local (u, v, y) coordinates:
 * - u in [-27 .. +31] (~0.73m total length): pommel ring -> ash-velvet hilt ->
 *   owl-plumage bolster guard -> hooked talon bone & midnight-steel blade.
 * - v is transverse blade width (positive = outer dorsal bone spine, negative = concave cutting edge).
 * - liftFn(u) provides smooth vertical resting elevation so the upper crossed blade rests
 *   naturally across the lower blade while still grounding its ends at y = 0.
 */
function sculptSingleTalonBlade(g, angleRad, offsetX, offsetZ, flipV, liftFn) {
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  const cx = CX + offsetX;
  const cz = CZ + offsetZ;

  // 1. Forged-bronze talon-ring pommel (u = -27 .. -22)
  for (let u = -27; u <= -22; u += 0.45) {
    const baseY = liftFn(u);
    for (let v = -3.2; v <= 3.2; v += 0.45) {
      const du = u + 24.5;
      const dist = Math.hypot(du, v);
      if (dist > 3.1 || dist < 1.35) continue;
      const col = dist > 2.4 ? PAL.bronzeMid : PAL.bronzeDark;
      for (let dy = 0; dy <= 2; dy++) {
        plotLocal(g, cx, cz, cosA, sinA, flipV, u, v, baseY + dy, col, 'brass');
      }
    }
  }

  // 2. Sound-dampening ash-velvet leather reverse-grip hilt (u = -22 .. -7)
  for (let u = -22; u <= -7; u += 0.45) {
    const baseY = liftFn(u);
    const t = (u + 22) / 15;
    const vCenter = -0.6 * Math.sin(t * Math.PI);
    const halfV = 1.9 + 0.35 * Math.sin(t * Math.PI);
    for (let v = -halfV; v <= halfV; v += 0.45) {
      for (let dy = 0; dy <= 3; dy++) {
        if ((Math.abs(v) > halfV - 0.5) && (dy === 0 || dy === 3)) continue;
        const wrapPhase = Math.floor(u * 1.2 + v * 1.1) % 4;
        let col = PAL.hideAsh;
        if (u <= -20.5 || u >= -8.5) {
          plotLocal(g, cx, cz, cosA, sinA, flipV, u, v + vCenter, baseY + dy, PAL.bronzeMid, 'brass');
          continue;
        }
        if (wrapPhase === 0) col = PAL.hideStitch;
        else if (wrapPhase === 2) col = PAL.hideDark;
        plotLocal(g, cx, cz, cosA, sinA, flipV, u, v + vCenter, baseY + dy, col, 'fur');
      }
    }
  }

  // 3. Owl-plumage & riveted bronze bolster guard (u = -7 .. -1)
  for (let u = -7; u <= -1; u += 0.45) {
    const baseY = liftFn(u);
    const t = (u + 7) / 6;
    const vMin = -4.2 - 1.2 * Math.sin(t * Math.PI);
    const vMax = 4.8 + 1.5 * Math.sin(t * Math.PI);
    for (let v = vMin; v <= vMax; v += 0.45) {
      const featherFan = Math.abs(v) > 2.4;
      const topY = featherFan ? 3 : 4;
      for (let dy = 0; dy <= topY; dy++) {
        if (featherFan && dy === 0 && Math.abs(v) > 4.2) continue;
        if (!featherFan && Math.abs(v) <= 1.2 && dy >= 3 && u >= -5 && u <= -3) {
          // Amber owl-eye jewel set in the bolster centerpiece
          plotLocal(g, cx, cz, cosA, sinA, flipV, u, v, baseY + dy, PAL.amberEye, 'glaze');
        } else if (u <= -5.2 || Math.abs(v) <= 1.6) {
          const col = dy >= 3 ? PAL.bronzeMid : PAL.bronzeDark;
          plotLocal(g, cx, cz, cosA, sinA, flipV, u, v, baseY + dy, col, 'brass');
        } else {
          // Swept layered dusk owl-plumage collar vanes
          const tip = Math.abs(v) > 4.2 || u > -2.2;
          const col = tip ? PAL.featherTip : (Math.floor(u + v) % 2 === 0 ? PAL.featherMid : PAL.featherDeep);
          plotLocal(g, cx, cz, cosA, sinA, flipV, u, v, baseY + dy, col, 'feather');
        }
      }
    }
  }

  // 4. Curved hooked talon bone spine + midnight-steel blade (u = -1 .. +31)
  for (let u = -1; u <= 31; u += 0.42) {
    const baseY = liftFn(u);
    const t = (u + 1) / 32; // 0 at bolster -> 1 at hooked talon tip

    // Sweeping raptor-talon curve: arcs outward (+v) through mid-blade, then hooks sharply inward (-v) at tip
    const spineV = 3.2 + 3.4 * Math.sin(t * Math.PI * 0.78) - 10.5 * Math.pow(Math.max(0, t - 0.52) / 0.48, 1.9);
    const bladeW = t < 0.72
      ? 5.6 + 1.8 * Math.sin(t * Math.PI)
      : 6.4 * Math.pow(1 - (t - 0.72) / 0.28, 0.72);
    const edgeV = spineV - Math.max(1.0, bladeW);

    // Secondary inner claw-catch barb notch around t = 0.58..0.66
    const barbDip = (t > 0.56 && t < 0.67) ? 1.8 * Math.sin(((t - 0.56) / 0.11) * Math.PI) : 0;
    const localEdgeV = edgeV - barbDip;

    for (let v = localEdgeV; v <= spineV; v += 0.42) {
      const frac = (v - localEdgeV) / Math.max(0.5, spineV - localEdgeV); // 0 at razor edge -> 1 at dorsal bone spine
      const thick = frac > 0.65 ? 3 : (frac > 0.28 ? 2 : 1);

      for (let dy = 0; dy < thick; dy++) {
        const yPlot = baseY + dy + (thick === 1 ? 1 : 0);

        if (frac >= 0.66) {
          // Striated shadow-strigibear talon bone spine
          const ridgeBand = Math.floor(u * 0.8) % 4;
          let col = PAL.boneMid;
          if (frac > 0.88) col = ridgeBand === 0 ? PAL.boneIvory : PAL.boneMid;
          else if (ridgeBand === 0) col = PAL.boneDeep;
          else col = PAL.boneDark;
          plotLocal(g, cx, cz, cosA, sinA, flipV, u, v, yPlot, col, 'plaster');
        } else if (frac >= 0.48 && frac < 0.60 && t > 0.08 && t < 0.86 && dy === thick - 1) {
          // Subtle moonlit-violet stealth rune fuller channel
          const isPulse = Math.floor(u) % 5 === 0;
          plotLocal(g, cx, cz, cosA, sinA, flipV, u, v, yPlot, isPulse ? PAL.runePale : PAL.runeViolet, 'emissive_rune');
        } else if (frac <= 0.18) {
          // Razor moonlit steel cutting edge
          plotLocal(g, cx, cz, cosA, sinA, flipV, u, v, yPlot, PAL.steelEdge, 'forged_metal');
        } else {
          // Quenched midnight-steel blade bevel
          const col = frac < 0.36 ? PAL.steelMid : PAL.steelDark;
          plotLocal(g, cx, cz, cosA, sinA, flipV, u, v, yPlot, col, 'forged_metal');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || id);
  const lod = Math.max(0, Math.floor(ctx.lodLevel ?? ctx.lod ?? 0));

  const g = grid(W, H, D, VS);
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);
  _w7CraftPaint(g);

  // Blade A: resting flat on the ground plane (y = 0) at +28 deg
  sculptSingleTalonBlade(g, (28 * Math.PI) / 180, -1, 1, false, () => 0);

  // Blade B: mirrored twin resting naturally crossed over Blade A at -28 deg,
  // arching gently over the crossing contact at u ~ 0 while both ends touch y = 0.
  sculptSingleTalonBlade(g, (-28 * Math.PI) / 180, 1, -1, true, (u) => {
    const distFromCross = Math.abs(u - 2);
    if (distFromCross >= 22) return 0;
    return 3.6 * Math.cos((distFromCross / 22) * Math.PI * 0.5);
  });

  g.pruneFloatingVoxels({ policy: 'ground' });

  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };
  return finish(entryId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default { id, atomicSpec, furnishingMeta, build };

function _w7CraftPaint(g, defaultPreset = 'fur') {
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

export const entryId = 'c6_mhg_wep_strigibear_talon_twinblades';
