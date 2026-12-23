/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_creekbank_sweetflag_clump.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1) - Wave 25C1 Track A Rework:
 * c10_bir_creekbank_sweetflag_clump (Creekbank Sweetflag Clump).
 * Cross-engine compliant: zero three imports, semantic materials, pure-data sidecars,
 * zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_creekbank_sweetflag_clump';

export const spec = Object.freeze({
  id: entryId,
  name: 'Creekbank Sweetflag Clump',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'aquatic_bed',
  voxelSizeMeters: 0.024,
  tags: Object.freeze(['flora', 'opt1', 'aquatic_bed']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.82, 2.02, 1.82]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.82, 2.02, 1.82]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.72,
  amplitudeM: 0.06,
  freqHz: 0.95,
  gustResponse: 0.85,
  phaseSeed: 497,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c10_bir_creekbank_sweetflag_clump_bed',
    kind: 'aquatic_flora_bed',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 42.0,
    floorY: 0.048,
    rimY: 0.144,
    innerBoundsM: { min: [-0.62, 0.048, -0.62], max: [0.62, 0.144, 0.62] },
    fillPort: { localPos: [0, 0.144, 0], normal: [0, 1, 0], radiusM: 0.52 },
    pourPort: { localPos: [0.56, 0.144, 0], normal: [0.707, 0.707, 0], radiusM: 0.2 },
  }),
]);

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.w || iy < 0 || iy >= g.h || iz < 0 || iz >= g.d) return;
  g.set(ix, iy, iz, typeof color === 'function' ? color(ix, iy, iz) : color, mat);
}

function drawSwordBlade(g, x0, y0, z0, yaw, height, archOut, maxHalfW, twistAmt, pickBlade, mat) {
  const dirX = Math.cos(yaw);
  const dirZ = Math.sin(yaw);
  const sideX = -dirZ;
  const sideZ = dirX;
  const steps = Math.max(24, Math.ceil((height + archOut) * 2.2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Gently rising ensiform blade that arcs outward near the upper third
    const out = archOut * Math.pow(t, 1.85);
    const by = y0 + height * (t - 0.12 * Math.pow(t, 3.0));
    const cx = x0 + dirX * out;
    const cz = z0 + dirZ * out;

    // Sweetflag blade width: narrow sheathing base, broadens cleanly, sharp sword tip
    let halfW;
    if (t < 0.16) {
      halfW = 0.65 + (t / 0.16) * (maxHalfW - 0.65);
    } else if (t < 0.58) {
      halfW = maxHalfW * (1.0 - 0.08 * ((t - 0.16) / 0.42));
    } else {
      const u = (t - 0.58) / 0.42;
      halfW = maxHalfW * 0.92 * Math.pow(1.0 - u, 1.15);
    }

    const twist = twistAmt * Math.sin(t * Math.PI * 0.9);
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);
    const wx = sideX * cosT + dirX * sinT;
    const wz = sideZ * cosT + dirZ * sinT;

    const wInt = Math.max(0, Math.round(halfW));
    for (let w = -wInt; w <= wInt; w++) {
      const edgeNorm = wInt > 0 ? Math.abs(w) / wInt : 0;
      const px = cx + wx * w;
      const pz = cz + wz * w;
      const col = pickBlade(t, edgeNorm);
      setSafe(g, px, by, pz, col, mat);
      // Distinct thicker central midrib ridge along lower/middle blade
      if (w === 0 && t < 0.72) {
        setSafe(g, px - dirX * 0.55, by, pz - dirZ * 0.55, pickBlade(Math.min(1, t + 0.06), 0.15), mat);
      }
      // Subtle cross-section thickening near base for upright solidity
      if (Math.abs(w) <= 1 && t < 0.28) {
        setSafe(g, px + dirX * 0.45, by, pz + dirZ * 0.45, pickBlade(t * 0.85, 0.35), mat);
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.024;
  const g = grid(84, 88, 84, VS);

  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3098078497 >>> 0;
  const rnd = () => {
    _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0;
    return _s / 4294967296;
  };

  // Valid paint kinds only: scale, glaze, ashlar, timber, etc.
  const leafTipSun = paint('scale', 0x9ec94f);
  const leafBright = paint('scale', 0x6ea63a);
  const leafMid = paint('scale', 0x4b802c);
  const leafCore = paint('scale', 0x346121);
  const leafBase = paint('scale', 0x264819);

  const spadixTip = paint('glaze', 0xd8cb62);
  const spadixMid = paint('glaze', 0xb3a642);
  const spadixBase = paint('scale', 0x7c8230);

  const mudDark = paint('ashlar', 0x3a2b1f);
  const mudWet = paint('ashlar', 0x4b3828);
  const mossHigh = paint('scale', 0x587a2e);
  const mossDeep = paint('scale', 0x3c5821);
  const pebbleLight = paint('ashlar', 0x7e8079);
  const pebbleDark = paint('ashlar', 0x565952);

  const pickBlade = (t, edgeNorm) => {
    if (t > 0.78) return edgeNorm > 0.5 ? leafTipSun : leafBright;
    if (t > 0.48) return edgeNorm > 0.6 ? leafTipSun : leafMid;
    if (t > 0.22) return edgeNorm > 0.65 ? leafMid : leafCore;
    return leafBase;
  };

  const cx = 42;
  const cz = 42;

  // 1. Irregular, gently tapered creekbank mud and moss patch (grounded flush at y=0, no planter wall)
  const bankR = 29;
  for (let z = cz - bankR - 4; z <= cz + bankR + 4; z++) {
    for (let x = cx - bankR - 4; x <= cx + bankR + 4; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      // Organic multi-lobe bank silhouette
      const edgeR =
        21.5 +
        4.6 * Math.sin(ang * 3 + 0.5) +
        3.2 * Math.cos(ang * 5 - 1.1) +
        2.1 * Math.sin(ang * 2 + 2.2) +
        1.4 * Math.cos(ang * 7 + 0.3);
      if (dist > edgeR) continue;

      const u = dist / Math.max(1, edgeR);
      // Gentle mound sloping smoothly down to y=0 at the outer rim
      const moundNoise =
        0.9 * Math.sin(x * 0.24 + z * 0.17) +
        0.6 * Math.cos(x * 0.41 - z * 0.33);
      const maxH = Math.max(0, Math.round(5.4 * Math.pow(1 - u * u, 1.35) + moundNoise * (1 - u * 0.7)));
      for (let y = 0; y <= maxH; y++) {
        const isTop = y === maxH;
        const mossMask = Math.sin(x * 0.27 - z * 0.21 + 1.2) + Math.cos(x * 0.15 + z * 0.31);
        if (isTop && u < 0.86 && mossMask > 0.15) {
          setSafe(g, x, y, z, mossMask > 0.9 ? mossHigh : mossDeep, 'foliage');
        } else if (y === 0 || (u > 0.72 && y <= 1)) {
          setSafe(g, x, y, z, mudDark, 'soil');
        } else {
          setSafe(g, x, y, z, (x + z) % 3 === 0 ? mudDark : mudWet, 'soil');
        }
      }
    }
  }

  // Scattered rounded river pebbles nestled along the tapered creekbank margin
  const pebbleCount = lod1 ? 7 : 14;
  for (let p = 0; p < pebbleCount; p++) {
    const a = (p / pebbleCount) * Math.PI * 2 + (rnd() - 0.5) * 0.45;
    const dist = 12.5 + rnd() * 11.5;
    const px = cx + Math.cos(a) * dist;
    const pz = cz + Math.sin(a) * dist;
    const prx = 1.6 + rnd() * 1.9;
    const pry = 1.1 + rnd() * 1.0;
    const prz = 1.5 + rnd() * 1.7;
    const py = Math.max(0.6, 1.8 * (1 - dist / 28) + pry * 0.35);
    g.ellipsoid(px, py, pz, prx, pry, prz, p % 2 === 0 ? pebbleLight : pebbleDark, 'stone');
    // Ensure stone sits flush on bank if close to edge
    if (dist > 18) {
      g.ellipsoid(px, 0.5, pz, prx * 0.85, 0.6, prz * 0.85, pebbleDark, 'stone');
    }
  }

  // 2. Rhizome fanning clusters of broad arching sword-shaped sweetflag blades
  const clumpOffsets = [
    { x: cx, z: cz, scale: 1.08, count: lod1 ? 8 : 14 },
    { x: cx - 7.5, z: cz + 4.5, scale: 0.92, count: lod1 ? 5 : 9 },
    { x: cx + 7.0, z: cz - 5.2, scale: 0.95, count: lod1 ? 5 : 9 },
    { x: cx + 4.8, z: cz + 7.6, scale: 0.82, count: lod1 ? 4 : 7 },
  ];

  for (let ci = 0; ci < clumpOffsets.length; ci++) {
    const cl = clumpOffsets[ci];
    const baseFanYaw = ci * 0.85 + (rnd() - 0.5) * 0.35;
    for (let i = 0; i < cl.count; i++) {
      const spread = (i / Math.max(1, cl.count - 1) - 0.5) * Math.PI * 1.75;
      const yaw = baseFanYaw + spread + (rnd() - 0.5) * 0.38;
      const rOff = 0.8 + rnd() * 4.8;
      const bx = cl.x + Math.cos(yaw) * rOff;
      const bz = cl.z + Math.sin(yaw) * rOff;
      const isInner = i % 3 === 0;
      const h = (isInner ? 48 + rnd() * 26 : 30 + rnd() * 26) * cl.scale;
      const archOut = (isInner ? 10 + rnd() * 9 : 14 + rnd() * 14) * cl.scale;
      const halfW = 1.65 + rnd() * 1.05;
      const twist = (rnd() - 0.5) * 0.85;
      drawSwordBlade(g, bx, 2, bz, yaw, h, archOut, halfW, twist, pickBlade, 'foliage');
    }
  }

  // 3. Slender spathe stalks with angled tapered sweetflag spadix flower spikes (not cattails)
  const spikeCount = lod1 ? 5 : 10;
  for (let i = 0; i < spikeCount; i++) {
    const a = (i / spikeCount) * Math.PI * 2 + 0.35 + (rnd() - 0.5) * 0.32;
    const r = 3.2 + rnd() * 9.5;
    const sx = cx + Math.cos(a) * r;
    const sz = cz + Math.sin(a) * r;
    const stemH = 34 + rnd() * 20;
    const lean = 6 + rnd() * 7;
    const midX = sx + Math.cos(a) * (lean * 0.35);
    const midY = stemH * 0.58;
    const midZ = sz + Math.sin(a) * (lean * 0.35);
    const topX = sx + Math.cos(a) * lean;
    const topY = stemH;
    const topZ = sz + Math.sin(a) * lean;

    // Slender lower stem and continuation spathe leaf above the lateral spadix
    const spatheTopX = topX + Math.cos(a) * (4.5 + rnd() * 3.5);
    const spatheTopY = topY + 12 + rnd() * 7;
    const spatheTopZ = topZ + Math.sin(a) * (4.5 + rnd() * 3.5);
    strand(g, [[sx, 2, sz], [midX, midY, midZ], [topX, topY, topZ]], leafCore, 0.55, 'foliage');
    strand(g, [[topX, topY, topZ], [spatheTopX, spatheTopY, spatheTopZ]], leafBright, 0.45, 'foliage');

    // Lateral angled slender spadix spike emerging from the side of the stalk
    const sideAng = a + (i % 2 === 0 ? 0.55 : -0.55);
    const spLen = 7.5 + rnd() * 3.5;
    const spSteps = Math.ceil(spLen * 2);
    for (let k = 0; k <= spSteps; k++) {
      const t = k / spSteps;
      const ox = Math.cos(sideAng) * (0.9 + t * spLen * 0.72);
      const oy = t * spLen * 0.78;
      const oz = Math.sin(sideAng) * (0.9 + t * spLen * 0.72);
      const sr = Math.max(0.35, 0.92 * Math.sin(0.2 + t * 2.55));
      const spCol = t > 0.72 ? spadixTip : t > 0.3 ? spadixMid : spadixBase;
      g.ellipsoid(topX + ox, topY + oy, topZ + oz, sr, sr * 0.95, sr, spCol, 'foliage');
    }
  }

  return finish(id, g, ctx);
}

export default build;
