/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_bluebell_meadow_tuft.js
 * Wave-25C1 QA rebuild: c10_bir_bluebell_meadow_tuft (Bluebell Meadow Tuft).
 * Rebuilt at 0.022m voxel pitch with an irregular organic mossy soil base,
 * lance-shaped arching green basal grass tufts, 6-connected curved arching green raceme stems,
 * and drooping bell-shaped blue-violet blossom clusters grounded flush at minY=0.
 * Cross-engine compliant: zero three imports, semantic materials, zero top-level build().
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_bluebell_meadow_tuft';

export const spec = Object.freeze({
  id: entryId,
  name: 'Bluebell Meadow Tuft',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'flower_herb_tuft',
  voxelSizeMeters: 0.022,
  tags: Object.freeze(['flora', 'opt1', 'flower_herb_tuft', 'bluebell', 'meadow']),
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
        sizeM: Object.freeze([1.25, 1.18, 1.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.25, 1.18, 1.25]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.72,
  amplitudeM: 0.055,
  freqHz: 0.95,
  gustResponse: 0.85,
  phaseSeed: 279,
});

function setVoxel(g, x, y, z, colorFn, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, colorFn(ix, iy, iz), mat);
}

// Strict 6-connected Bresenham-style step between integer cells so pruneFloatingVoxels keeps every stem & bell
function drawLine6(g, x0, y0, z0, x1, y1, z1, colorFn, mat) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);
  setVoxel(g, ix, iy, iz, colorFn, mat);
  let guard = 0;
  while ((ix !== tx || iy !== ty || iz !== tz) && guard < 64) {
    guard += 1;
    const dx = Math.abs(tx - ix);
    const dy = Math.abs(ty - iy);
    const dz = Math.abs(tz - iz);
    if (dy >= dx && dy >= dz && iy !== ty) iy += ty > iy ? 1 : -1;
    else if (dx >= dz && ix !== tx) ix += tx > ix ? 1 : -1;
    else if (iz !== tz) iz += tz > iz ? 1 : -1;
    setVoxel(g, ix, iy, iz, colorFn, mat);
  }
}

function drawCurvedBlade(g, x0, y0, z0, angle, reach, peakH, droop, baseHalfW, leafDark, leafMid, leafTip) {
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const px = -sinA;
  const pz = cosA;
  const steps = Math.max(24, Math.ceil(Math.hypot(reach, peakH) * 2.2));
  let prevX = x0;
  let prevY = y0;
  let prevZ = z0;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const r = reach * Math.pow(t, 0.92);
    const h = peakH * (1 - Math.pow(1 - t, 1.85)) - droop * Math.pow(Math.max(0, t - 0.55) / 0.45, 2.0);
    const cx = x0 + cosA * r;
    const cy = Math.max(1, y0 + h);
    const cz = z0 + sinA * r;
    const col = t < 0.28 ? leafDark : t < 0.72 ? leafMid : leafTip;
    // Guarantee 6-connected spine along every grass blade
    drawLine6(g, prevX, prevY, prevZ, cx, cy, cz, col, 'foliage');
    prevX = cx;
    prevY = cy;
    prevZ = cz;
    const widthProfile = t < 0.25
      ? baseHalfW * (0.72 + 0.28 * (t / 0.25))
      : baseHalfW * Math.pow(1 - (t - 0.25) / 0.75, 1.15);
    const hw = Math.max(0, widthProfile);
    const nSpan = Math.ceil(hw * 2);
    for (let s = -nSpan; s <= nSpan; s += 1) {
      const off = s * 0.5;
      if (Math.abs(off) <= hw + 0.12) {
        setVoxel(g, cx + px * off, cy, cz + pz * off, col, 'foliage');
      }
    }
    if (t < 0.35 && hw > 0.7) {
      setVoxel(g, cx, cy - 0.5, cz, leafDark, 'foliage');
    }
  }
}

function drawNoddingBell(g, bx, by, bz, outX, outZ, bellDeep, bellMid, bellBright, bellRim, stemCol, stamenCol) {
  const hx = Math.round(bx + outX * 1.6);
  const hy = Math.round(by - 1.2);
  const hz = Math.round(bz + outZ * 1.6);
  // 6-connected curved pedicel stem anchoring directly to the raceme spine
  drawLine6(g, bx, by, bz, hx, hy + 1, hz, stemCol, 'foliage');
  drawLine6(g, hx, hy + 1, hz, hx, hy, hz, bellDeep, 'glaze');

  // Flared nodding bell body (3 connected tiers widening downward)
  // Tier 0: narrow calyx cap
  setVoxel(g, hx, hy, hz, bellDeep, 'glaze');
  // Tier 1: upper bell tube (cross)
  const y1 = hy - 1;
  setVoxel(g, hx, y1, hz, bellDeep, 'glaze');
  setVoxel(g, hx + 1, y1, hz, bellMid, 'glaze');
  setVoxel(g, hx - 1, y1, hz, bellMid, 'glaze');
  setVoxel(g, hx, y1, hz + 1, bellMid, 'glaze');
  setVoxel(g, hx, y1, hz - 1, bellMid, 'glaze');
  // Tier 2: flared bell body (3x3 + outer cardinal ribs)
  const y2 = hy - 2;
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      setVoxel(g, hx + dx, y2, hz + dz, dx === 0 && dz === 0 ? bellDeep : bellBright, 'glaze');
    }
  }
  setVoxel(g, hx + 2, y2, hz, bellMid, 'glaze');
  setVoxel(g, hx - 2, y2, hz, bellMid, 'glaze');
  setVoxel(g, hx, y2, hz + 2, bellMid, 'glaze');
  setVoxel(g, hx, y2, hz - 2, bellMid, 'glaze');
  // Tier 3: scalloped flared lower petal rim (all 6-connected to tier 2)
  const y3 = hy - 3;
  setVoxel(g, hx + 2, y3, hz, bellRim, 'glaze');
  setVoxel(g, hx - 2, y3, hz, bellRim, 'glaze');
  setVoxel(g, hx, y3, hz + 2, bellRim, 'glaze');
  setVoxel(g, hx, y3, hz - 2, bellRim, 'glaze');
  setVoxel(g, hx + 1, y3, hz + 1, bellBright, 'glaze');
  setVoxel(g, hx - 1, y3, hz + 1, bellBright, 'glaze');
  setVoxel(g, hx + 1, y3, hz - 1, bellBright, 'glaze');
  setVoxel(g, hx - 1, y3, hz - 1, bellBright, 'glaze');
  // Subtle pale cream stamen peeking beneath the bell rim
  setVoxel(g, hx, y3, hz, stamenCol, 'glaze');
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.022;
  const g = grid(62, 58, 62, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 1547217279 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  // Rich organic soil, woodland moss & tiny stone accents
  const soilDark = paint('timber', 0x3b2b20);
  const soilMid = paint('thatch', 0x543e2d);
  const mossDeep = paint('thatch', 0x2f5425);
  const mossBright = paint('thatch', 0x4c7a32);
  const pebble = paint('ashlar', 0x6e7378);

  // Lance-shaped basal green grass blades & meadow foliage
  const grassDark = paint('scale', 0x244c20);
  const grassMid = paint('scale', 0x3a702c);
  const grassLight = paint('scale', 0x559138);
  const grassTip = paint('scale', 0x72ab49);
  const stemGreen = paint('timber', 0x3a6e2d);
  const stemPale = paint('timber', 0x568c3e);

  // Blue-violet nodding bluebell blossoms
  const bellDeep = paint('glaze', 0x3642b8);
  const bellMid = paint('glaze', 0x4e60de);
  const bellBright = paint('glaze', 0x6f82f7);
  const bellRim = paint('glaze', 0x9aa9ff);
  const violetDeep = paint('glaze', 0x4b35b5);
  const violetMid = paint('glaze', 0x6a50db);
  const violetBright = paint('glaze', 0x8b74f2);
  const stamenCream = paint('silk', 0xf2e3a2);

  const cx = 31;
  const cz = 31;

  // 1. Irregular organic mossy woodland floor mound grounded flush at y=0 (zero flat cookie disc)
  for (let m = 0; m < 11; m += 1) {
    const ma = (m / 11) * Math.PI * 2 + (rnd() - 0.5) * 0.48;
    const md = m === 0 ? 0 : 3.5 + rnd() * 7.5;
    const mx = cx + Math.cos(ma) * md;
    const mz = cz + Math.sin(ma) * md;
    const rx = 4.2 + rnd() * 3.8;
    const rz = 3.8 + rnd() * 3.4;
    const rh = m < 3 ? 2.4 + rnd() * 1.1 : 1.4 + rnd() * 1.1;
    g.ellipsoid(mx, rh * 0.42, mz, rx, rh, rz, m % 2 === 0 ? soilDark : soilMid, 'soil');
    if (m < 8) {
      g.ellipsoid(
        mx + (rnd() - 0.5) * 1.4,
        rh * 0.85 + 0.5,
        mz + (rnd() - 0.5) * 1.4,
        rx * 0.72,
        1.1 + rnd() * 0.6,
        rz * 0.68,
        m % 3 === 0 ? mossDeep : mossBright,
        'foliage',
      );
    }
  }
  // 2 small irregular mossy pebbles tucked into the soil skirt
  g.ellipsoid(cx + 8.5, 1.0, cz + 5.2, 2.3, 1.4, 1.9, pebble, 'stone');
  g.ellipsoid(cx - 7.8, 0.9, cz - 6.0, 2.0, 1.2, 2.2, pebble, 'stone');

  // 2. Dense rosette of lance-shaped arching green basal leaves & grass blades
  const bladeCount = lod1 ? 18 : 28;
  for (let b = 0; b < bladeCount; b += 1) {
    const ba = (b / bladeCount) * Math.PI * 2 + (rnd() - 0.5) * 0.24;
    const inner = b % 3 === 0;
    const startR = inner ? 1.2 + rnd() * 2.0 : 2.6 + rnd() * 4.5;
    const bx = cx + Math.cos(ba) * startR;
    const bz = cz + Math.sin(ba) * startR;
    const reach = inner ? 9.5 + rnd() * 5.5 : 13.5 + rnd() * 8.5;
    const peakH = inner ? 16 + rnd() * 7 : 10 + rnd() * 7;
    const droop = 4 + rnd() * 6.0;
    const baseHW = inner ? 0.95 : 1.15;
    drawCurvedBlade(
      g,
      bx,
      1.8,
      bz,
      ba,
      reach,
      peakH,
      droop,
      baseHW,
      grassDark,
      inner ? grassLight : grassMid,
      grassTip,
    );
  }

  // 3. Curved 6-connected arching green raceme stems bearing drooping bell-shaped blue-violet blossoms
  const stemCount = lod1 ? 8 : 13;
  for (let i = 0; i < stemCount; i += 1) {
    const sa = (i / stemCount) * Math.PI * 2 + (rnd() - 0.5) * 0.28;
    const startR = i < 3 ? 1.0 + rnd() * 1.4 : 2.2 + rnd() * 3.8;
    const sx = cx + Math.cos(sa) * startR;
    const sz = cz + Math.sin(sa) * startR;
    const reach = i < 3 ? 9 + rnd() * 4.5 : 12 + rnd() * 9.0;
    const totalH = i < 3 ? 45 + rnd() * 6 : 33 + rnd() * 13;
    const droop = 6.0 + rnd() * 4.5;
    const cosA = Math.cos(sa);
    const sinA = Math.sin(sa);
    const isVioletVariant = i % 3 === 1;

    const steps = 42;
    let prevX = sx;
    let prevY = 2.0;
    let prevZ = sz;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const r = reach * Math.pow(t, 1.32);
      const h = totalH * Math.sin(t * Math.PI * 0.62) - droop * Math.pow(Math.max(0, t - 0.62) / 0.38, 2.0);
      const x = sx + cosA * r;
      const y = 2.0 + h;
      const z = sz + sinA * r;
      const col = t < 0.45 ? stemGreen : stemPale;
      drawLine6(g, prevX, prevY, prevZ, x, y, z, col, 'foliage');
      if (t < 0.42) {
        setVoxel(g, x + 0.6, y, z, stemGreen, 'foliage');
      }
      prevX = x;
      prevY = y;
      prevZ = z;
    }

    // Hang 3-4 nodding bell-shaped blossoms along the upper arching curve
    const bellsOnStem = lod1 ? 3 : i < 5 ? 4 : 3;
    for (let k = 0; k < bellsOnStem; k += 1) {
      const bt = 0.62 + (k / (bellsOnStem - 1)) * 0.36;
      const r = reach * Math.pow(bt, 1.32);
      const h = totalH * Math.sin(bt * Math.PI * 0.62) - droop * Math.pow(Math.max(0, bt - 0.62) / 0.38, 2.0);
      const bx = sx + cosA * r;
      const by = 2.0 + h;
      const bz = sz + sinA * r;
      const side = (k % 2 === 0 ? 1 : -1) * 0.42;
      const outX = cosA + -sinA * side;
      const outZ = sinA + cosA * side;
      const len = Math.hypot(outX, outZ) || 1;
      drawNoddingBell(
        g,
        bx,
        by,
        bz,
        outX / len,
        outZ / len,
        isVioletVariant ? violetDeep : bellDeep,
        isVioletVariant ? violetMid : bellMid,
        isVioletVariant ? violetBright : bellBright,
        bellRim,
        stemPale,
        stamenCream,
      );
    }
  }

  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

export default build;
