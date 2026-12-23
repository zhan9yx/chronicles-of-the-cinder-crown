/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_broadleaf_wood_fern_clump.js
 * Wave-25C1 QA rebuild: c10_bir_broadleaf_wood_fern_clump (Broadleaf Wood Fern Clump).
 * Re-authored at 0.022m voxel pitch with 6-connected gracefully arching tapered fern fronds,
 * layered serrated pinnae, coiled young fiddleheads, a recessed mossy crown,
 * and an organic root/soil footprint grounded flush at minY=0.
 * Cross-engine compliant: zero three imports, semantic materials, zero top-level build().
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_broadleaf_wood_fern_clump';

export const spec = Object.freeze({
  id: entryId,
  name: 'Broadleaf Wood Fern Clump',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'flower_herb_tuft',
  voxelSizeMeters: 0.022,
  tags: Object.freeze(['flora', 'opt1', 'flower_herb_tuft', 'fern', 'woodland']),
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
        sizeM: Object.freeze([1.48, 1.06, 1.48]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.48, 1.06, 1.48]),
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
  phaseSeed: 830,
});

function setVoxel(g, x, y, z, colorFn, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, colorFn(ix, iy, iz), mat);
}

// Strict 6-connected line step so pruneFloatingVoxels retains every arching frond & serrated pinna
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

function drawFernFrond(
  g,
  x0,
  y0,
  z0,
  angle,
  reach,
  peakH,
  droop,
  maxPinnaLen,
  rachisCol,
  leafDeep,
  leafMid,
  leafBright,
  leafTip,
  pinnaPairs,
) {
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const px = -sinA;
  const pz = cosA;

  const spineAt = (t) => {
    const r = reach * Math.pow(t, 0.95);
    const rise = peakH * Math.sin(t * Math.PI * 0.68) - droop * Math.pow(Math.max(0, t - 0.56) / 0.44, 1.85);
    return {
      x: x0 + cosA * r,
      y: Math.max(1.2, y0 + rise),
      z: z0 + sinA * r,
    };
  };

  // Continuous 6-connected tapered central rachis
  const spineSteps = 44;
  let prev = { x: x0, y: y0, z: z0 };
  for (let i = 0; i <= spineSteps; i += 1) {
    const t = i / spineSteps;
    const p = spineAt(t);
    const col = t < 0.2 ? rachisCol : t < 0.7 ? leafDeep : leafMid;
    drawLine6(g, prev.x, prev.y, prev.z, p.x, p.y, p.z, col, t < 0.16 ? 'bark' : 'foliage');
    if (t < 0.35) {
      setVoxel(g, p.x, p.y - 0.7, p.z, rachisCol, 'bark');
    }
    prev = p;
  }

  // Paired serrated pinnae radiating outward with guaranteed 6-connectivity to the rachis
  for (let k = 0; k < pinnaPairs; k += 1) {
    const u = k / Math.max(1, pinnaPairs - 1);
    const t = 0.16 + u * 0.80;
    const base = spineAt(t);
    const env = u < 0.22
      ? 0.52 + 0.48 * (u / 0.22)
      : Math.pow(1 - (u - 0.22) / 0.78, 1.12);
    const pLen = Math.max(1.6, maxPinnaLen * env);

    for (const side of [-1, 1]) {
      const pSteps = Math.max(4, Math.ceil(pLen * 1.6));
      let pPrev = base;
      for (let s = 1; s <= pSteps; s += 1) {
        const pt = s / pSteps;
        const fwd = pt * (1.2 + (1 - u) * 0.85);
        const drop = pt * pt * (0.9 + (1 - u) * 0.6);
        const lx = base.x + px * side * (pt * pLen) + cosA * fwd;
        const ly = base.y - drop + (pt < 0.35 ? 0.2 : 0);
        const lz = base.z + pz * side * (pt * pLen) + sinA * fwd;

        const col = pt > 0.78 || u > 0.78
          ? leafTip
          : pt > 0.42
            ? leafBright
            : u < 0.35
              ? leafDeep
              : leafMid;
        drawLine6(g, pPrev.x, pPrev.y, pPrev.z, lx, ly, lz, col, 'foliage');
        pPrev = { x: lx, y: ly, z: lz };

        // Serrated lobed pinna width along inner-to-mid leaflet
        if (pLen >= 3.2 && pt < 0.72 && (s % 2 === 1 || pt < 0.45)) {
          const lobeW = pt < 0.5 ? 0.9 : 0.65;
          setVoxel(g, lx + cosA * lobeW, ly, lz + sinA * lobeW, pt < 0.35 ? leafDeep : leafMid, 'foliage');
          setVoxel(g, lx - cosA * lobeW * 0.75, ly, lz - sinA * lobeW * 0.75, leafMid, 'foliage');
        }
      }
    }
  }

  // Fine pointed 6-connected terminal pinna tip
  const tipStart = spineAt(0.95);
  const tipEnd = {
    x: tipStart.x + cosA * 3.0,
    y: tipStart.y - 0.8,
    z: tipStart.z + sinA * 3.0,
  };
  drawLine6(g, tipStart.x, tipStart.y, tipStart.z, tipEnd.x, tipEnd.y, tipEnd.z, leafTip, 'foliage');
}

function drawFiddlehead(g, x0, y0, z0, angle, height, stemCol, coilCol) {
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  let prev = { x: x0, y: y0, z: z0 };
  for (let i = 1; i <= 14; i += 1) {
    const t = i / 14;
    const p = {
      x: x0 + cosA * (t * 2.5),
      y: y0 + t * height,
      z: z0 + sinA * (t * 2.5),
    };
    drawLine6(g, prev.x, prev.y, prev.z, p.x, p.y, p.z, stemCol, 'foliage');
    prev = p;
  }
  const cx = x0 + cosA * 3.8;
  const cy = y0 + height + 1.2;
  const cz = z0 + sinA * 3.8;
  for (let i = 0; i <= 18; i += 1) {
    const t = i / 18;
    const theta = Math.PI * 0.6 + t * Math.PI * 2.25;
    const rad = 2.0 * (1 - t * 0.62);
    const ox = Math.cos(theta) * rad;
    const oy = Math.sin(theta) * rad;
    const p = { x: cx + cosA * ox, y: cy + oy, z: cz + sinA * ox };
    drawLine6(g, prev.x, prev.y, prev.z, p.x, p.y, p.z, coilCol, 'foliage');
    prev = p;
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.022;
  const g = grid(72, 54, 72, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 4050041830 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  // Rich forest floor humus, moss cushions, roots & small stones
  const soilDark = paint('timber', 0x36271c);
  const soilMid = paint('thatch', 0x4f3a29);
  const rootBark = paint('timber', 0x5c4230);
  const mossDeep = paint('thatch', 0x264c20);
  const mossBright = paint('thatch', 0x497d2f);
  const pebble = paint('ashlar', 0x6c7070);

  // Layered wood-fern foliage palette
  const rachisCol = paint('timber', 0x4c5e28);
  const leafDeep = paint('scale', 0x26521e);
  const leafMid = paint('scale', 0x3c7529);
  const leafBright = paint('scale', 0x5c9c33);
  const leafTip = paint('scale', 0x86c449);
  const fiddleCol = paint('scale', 0x99d152);

  const cx = 36;
  const cz = 36;

  // 1. Irregular organic soil/root mound with recessed mossy crown grounded flush at y=0
  for (let m = 0; m < 12; m += 1) {
    const ma = (m / 12) * Math.PI * 2 + (rnd() - 0.5) * 0.4;
    const md = 3.8 + rnd() * 6.8;
    const mx = cx + Math.cos(ma) * md;
    const mz = cz + Math.sin(ma) * md;
    const rx = 4.0 + rnd() * 3.2;
    const rz = 3.6 + rnd() * 3.0;
    const rh = 2.0 + rnd() * 1.4;
    g.ellipsoid(mx, rh * 0.42, mz, rx, rh, rz, m % 2 === 0 ? soilDark : soilMid, 'soil');
    g.ellipsoid(
      mx * 0.85 + cx * 0.15,
      rh * 0.9 + 0.5,
      mz * 0.85 + cz * 0.15,
      rx * 0.72,
      1.1 + rnd() * 0.55,
      rz * 0.68,
      m % 3 === 0 ? mossDeep : mossBright,
      'foliage',
    );
  }
  // Low fibrous crown rim around a slightly recessed dark-humus center
  g.ellipsoid(cx, 0.9, cz, 5.8, 1.4, 5.8, soilDark, 'soil');
  for (let r = 0; r < 6; r += 1) {
    const ra = (r / 6) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    g.ellipsoid(
      cx + Math.cos(ra) * 3.2,
      2.3,
      cz + Math.sin(ra) * 3.2,
      2.4,
      1.2,
      2.2,
      r % 2 === 0 ? mossDeep : rootBark,
      r % 2 === 0 ? 'foliage' : 'bark',
    );
  }
  // Scattered mossy woodland pebbles
  g.ellipsoid(cx + 8.6, 1.0, cz + 6.4, 2.3, 1.3, 2.0, pebble, 'stone');
  g.ellipsoid(cx - 9.2, 0.85, cz - 4.8, 2.0, 1.1, 2.2, pebble, 'stone');

  // 2. Coiled young fiddleheads emerging from the recessed central crown
  const fiddleCount = lod1 ? 2 : 3;
  for (let f = 0; f < fiddleCount; f += 1) {
    const fa = (f / fiddleCount) * Math.PI * 2 + 0.4;
    drawFiddlehead(
      g,
      cx + Math.cos(fa) * 1.4,
      1.6,
      cz + Math.sin(fa) * 1.4,
      fa,
      11 + f * 2.5,
      leafMid,
      fiddleCol,
    );
  }

  // 3. Inner whorl: taller, more upright-arching younger fronds
  const innerCount = lod1 ? 5 : 6;
  for (let i = 0; i < innerCount; i += 1) {
    const a = (i / innerCount) * Math.PI * 2 + (rnd() - 0.5) * 0.22;
    const reach = 19 + rnd() * 4.5;
    const peakH = 34 + rnd() * 6.5;
    const droop = 7.5 + rnd() * 3.5;
    drawFernFrond(
      g,
      cx + Math.cos(a) * 2.4,
      1.8,
      cz + Math.sin(a) * 2.4,
      a,
      reach,
      peakH,
      droop,
      6.4 + rnd() * 1.2,
      rachisCol,
      leafMid,
      leafBright,
      leafBright,
      leafTip,
      lod1 ? 9 : 12,
    );
  }

  // 4. Outer whorl: wide gracefully sweeping mature fronds with rich layered pinnae
  const outerCount = lod1 ? 7 : 10;
  for (let i = 0; i < outerCount; i += 1) {
    const a = ((i + 0.5) / outerCount) * Math.PI * 2 + (rnd() - 0.5) * 0.20;
    const reach = 26 + rnd() * 6.0;
    const peakH = 21 + rnd() * 6.5;
    const droop = 9.0 + rnd() * 4.0;
    drawFernFrond(
      g,
      cx + Math.cos(a) * 3.0,
      1.7,
      cz + Math.sin(a) * 3.0,
      a,
      reach,
      peakH,
      droop,
      7.4 + rnd() * 1.4,
      rachisCol,
      leafDeep,
      leafMid,
      leafBright,
      leafTip,
      lod1 ? 10 : 13,
    );
  }

  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

export default build;
