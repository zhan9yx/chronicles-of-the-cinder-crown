/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p3w_ironthorn_oxhorn_bugle.js
 * Phase 3 Wave P3A25 (Part B Portable Musical Instrument - AtomicSpec v1 item):
 * `c11_col_ironthorn_oxhorn_bugle` (铁棘牛角军号 / Ironthorn Oxhorn Bugle).
 *
 * High-detail Skill 06 & 13 craft (0.006m voxel scale, <= 0.008m portable instrument standard):
 * - Naturally curved frost-ivory to deep-charcoal oxhorn with organic keratin ridges and a
 *   true hollowed conical acoustic bell cavity (`g.clear`).
 * - Forged black-iron thorn bell hoop, mid-body strap collars, raised thorn barbs, and rivets
 *   (`forged_metal`).
 * - Turned copper-brass cup mouthpiece with hollowed rim fitted to the dark horn tip.
 * - Braided leather shoulder-carry strap with tied knots looping cleanly between iron D-rings.
 * - Zero heavy pedestal or stand; lower horn belly rests cleanly at y = 0 (groundOffsetY = 0).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_col_ironthorn_oxhorn_bugle';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.006; // <= 0.008m handheld horn craft detail scale
const DIM_X = 76;
const DIM_Y = 44;
const DIM_Z = 34;
const CX = 38;
const CZ = 17;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.384, 0.18, 0.12]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'bugle',
      'horn',
      'collectible',
    ]),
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

const PAL = Object.freeze({
  hornBlack: 0x1d1d21,
  hornCharcoal: 0x36363d,
  hornSlate: 0x5d5e66,
  hornAshGrey: 0x8e8f94,
  hornFrostGrey: 0xc2c1bd,
  hornIvory: 0xe8e4d8,
  hornInnerDark: 0x291c18,
  ironBlack: 0x22252b,
  ironMid: 0x454c57,
  ironEdge: 0x7a8494,
  rivetSilver: 0xc4ced9,
  copperDeep: 0x8a4722,
  brassMid: 0xc48a35,
  brassBright: 0xe6b557,
  leatherDeep: 0x3b2114,
  leatherMid: 0x5e3621,
  leatherTan: 0x875232,
});

function setSafe(g, x, y, z, col, mat = 'matte') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

/**
 * Parametric 3D centerline of the naturally curved oxhorn for t in [0..1].
 * t = 0: mouthpiece tip (-X), t ~ 0.42: lowest belly resting on y = 0, t = 1: flared bell (+X).
 */
function hornPoint(t) {
  // Smooth sweeping C-curve with subtle natural 3D organic twist in Z
  const x = 13 + t * 47 + Math.sin(t * Math.PI) * 2.5;
  const y = 7.2 + Math.pow(t - 0.40, 2) * 52.0; // dips smoothly to y ~ 7.2 around t = 0.40
  const z = CZ + Math.sin(t * Math.PI * 1.15 - 0.35) * 2.4;
  return [x, y, z];
}

function hornRadius(t) {
  return 2.2 + Math.pow(t, 1.38) * 6.4; // 2.2 -> 8.6 voxels
}

function hornFrame(t) {
  const dt = 0.005;
  const p0 = hornPoint(Math.max(0, t - dt));
  const p1 = hornPoint(Math.min(1, t + dt));
  let tx = p1[0] - p0[0];
  let ty = p1[1] - p0[1];
  let tz = p1[2] - p0[2];
  const tLen = Math.hypot(tx, ty, tz) || 1;
  tx /= tLen; ty /= tLen; tz /= tLen;

  // Normal roughly in XY plane perpendicular to tangent
  let nx = -ty;
  let ny = tx;
  let nz = 0;
  const nLen = Math.hypot(nx, ny, nz) || 1;
  nx /= nLen; ny /= nLen; nz /= nLen;

  // Binormal = tangent x normal
  const bx = ty * nz - tz * ny;
  const by = tz * nx - tx * nz;
  const bz = tx * ny - ty * nx;

  return {
    T: [tx, ty, tz],
    N: [nx, ny, nz],
    B: [bx, by, bz],
  };
}

function hornGradientColor(t, ang, ridge) {
  // Natural frost-ivory bell grading smoothly into weathered slate and deep charcoal tip
  const jitter = Math.sin(ang * 5 + t * 18) * 0.05;
  const v = Math.min(1, Math.max(0, t + jitter));
  if (v < 0.22) return ridge ? PAL.hornCharcoal : PAL.hornBlack;
  if (v < 0.42) return ridge ? PAL.hornSlate : PAL.hornCharcoal;
  if (v < 0.60) return ridge ? PAL.hornAshGrey : PAL.hornSlate;
  if (v < 0.78) return ridge ? PAL.hornFrostGrey : PAL.hornAshGrey;
  return ridge ? PAL.hornIvory : PAL.hornFrostGrey;
}

function buildCurvedOxhornAndIronBands(g) {
  // First pass: find minimum Y of the curved horn belly so we shift cleanly onto y = 0
  let rawMinY = Infinity;
  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    const p = hornPoint(t);
    const r = hornRadius(t);
    const low = p[1] - r;
    if (low < rawMinY) rawMinY = low;
  }
  const shiftY = -Math.floor(rawMinY);

  // Stamp solid curved horn shell with forged black-iron thorn hoops & rivets
  const steps = 140;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [px, pyRaw, pz] = hornPoint(t);
    const py = pyRaw + shiftY;
    const { N, B } = hornFrame(t);
    const outerR = hornRadius(t);

    const isBellHoop = t >= 0.87;
    const isBand1 = t >= 0.28 && t <= 0.35;
    const isBand2 = t >= 0.61 && t <= 0.68;
    const isIronBand = isBellHoop || isBand1 || isBand2;
    const bandExtra = isIronBand ? 0.65 : 0;
    const rMax = outerR + bandExtra;

    // Wall thickness stays thick enough for crisp hollow cavity in the bell half (t >= 0.66)
    const isHollowZone = t >= 0.66;
    const innerR = isHollowZone ? Math.max(0, outerR - 1.95) : -1;

    const rCeil = Math.ceil(rMax) + 1;
    const angSteps = Math.max(24, Math.ceil(rMax * 8));

    for (let a = 0; a < angSteps; a++) {
      const ang = (a / angSteps) * Math.PI * 2;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);

      // Subtle organic keratin growth rings along the horn length
      const ridge = (Math.floor(t * 28) % 2 === 0);

      for (let rad = Math.max(0, innerR); rad <= rMax; rad += 0.5) {
        const vx = px + (N[0] * cosA + B[0] * sinA) * rad;
        const vy = py + (N[1] * cosA + B[1] * sinA) * rad;
        const vz = pz + (N[2] * cosA + B[2] * sinA) * rad;

        if (vy < 0) continue;

        const isInnerWall = isHollowZone && rad <= innerR + 0.8;
        if (isInnerWall) {
          setSafe(g, vx, vy, vz, PAL.hornInnerDark, 'matte');
        } else if (isIronBand && rad >= outerR - 0.6) {
          const isRimLip = t >= 0.96 || Math.abs(t - 0.87) < 0.015;
          const isRivet = (Math.abs(t - 0.92) < 0.014 || Math.abs(t - 0.315) < 0.014 || Math.abs(t - 0.645) < 0.014)
            && (a % Math.max(4, Math.round(angSteps / 8)) === 0) && rad >= rMax - 0.7;
          let col = PAL.ironBlack;
          if (isRivet) col = PAL.rivetSilver;
          else if (isRimLip) col = PAL.ironEdge;
          else if (Math.sin(ang * 6 + t * 20) > 0.35) col = PAL.ironMid;
          setSafe(g, vx, vy, vz, col, 'forged_metal');
        } else {
          const col = hornGradientColor(t, ang, ridge);
          setSafe(g, vx, vy, vz, col, 'matte');
        }
      }

      // Sculpted forged-iron thorn barbs protruding around the bell hoop & mid bands
      const isThornRing = (Math.abs(t - 0.90) < 0.012 || Math.abs(t - 0.315) < 0.012 || Math.abs(t - 0.645) < 0.012);
      if (isThornRing && a % Math.max(5, Math.round(angSteps / 6)) === 0) {
        for (let sp = 0.5; sp <= 2.2; sp += 0.5) {
          const sr = rMax + sp;
          const vx = px + (N[0] * cosA + B[0] * sinA) * sr;
          const vy = py + (N[1] * cosA + B[1] * sinA) * sr;
          const vz = pz + (N[2] * cosA + B[2] * sinA) * sr;
          if (vy < 0) continue;
          const col = sp > 1.4 ? PAL.ironEdge : PAL.ironMid;
          setSafe(g, vx, vy, vz, col, 'forged_metal');
        }
      }
    }
  }

  // Second pass: guarantee crystal-clear hollowed conical bell cavity via explicit `g.clear`
  for (let i = 92; i <= steps; i++) {
    const t = i / steps;
    const [px, pyRaw, pz] = hornPoint(t);
    const py = pyRaw + shiftY;
    const { N, B } = hornFrame(t);
    const clearR = Math.max(0, hornRadius(t) - 2.35);
    if (clearR <= 0.4) continue;
    for (let rad = 0; rad <= clearR; rad += 0.5) {
      const aSteps = Math.max(12, Math.ceil(rad * 7));
      for (let a = 0; a < aSteps; a++) {
        const ang = (a / aSteps) * Math.PI * 2;
        const vx = Math.round(px + (N[0] * Math.cos(ang) + B[0] * Math.sin(ang)) * rad);
        const vy = Math.round(py + (N[1] * Math.cos(ang) + B[1] * Math.sin(ang)) * rad);
        const vz = Math.round(pz + (N[2] * Math.cos(ang) + B[2] * Math.sin(ang)) * rad);
        if (vx >= 0 && vx < DIM_X && vy >= 0 && vy < DIM_Y && vz >= 0 && vz < DIM_Z) {
          g.clear(vx, vy, vz);
        }
      }
    }
  }

  return shiftY;
}

function buildCopperMouthpieceAndStrap(g, shiftY) {
  // 1. Turned copper-brass cup mouthpiece fitted onto the narrow tip (t = 0)
  const p0 = hornPoint(0);
  const { T, N, B } = hornFrame(0);
  const basePx = p0[0];
  const basePy = p0[1] + shiftY;
  const basePz = p0[2];

  // Extend backwards along -T for 8 voxels: collar -> narrow stem -> flared cup rim
  for (let s = -1; s <= 7.5; s += 0.5) {
    const cx = basePx - T[0] * s;
    const cy = basePy - T[1] * s;
    const cz = basePz - T[2] * s;
    let r = 2.4;
    if (s >= 1.5 && s < 4.5) r = 1.65;
    else if (s >= 4.5) r = 1.65 + ((s - 4.5) / 3.0) * 1.45; // flares to 3.1 cup rim

    const innerClear = s >= 5.5 ? r - 1.1 : -1;
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      for (let rad = Math.max(0, innerClear); rad <= r; rad += 0.5) {
        const vx = cx + (N[0] * cosA + B[0] * sinA) * rad;
        const vy = cy + (N[1] * cosA + B[1] * sinA) * rad;
        const vz = cz + (N[2] * cosA + B[2] * sinA) * rad;
        const col = s >= 6.5 || s <= 0.5 ? PAL.brassBright : (rad < 1.2 ? PAL.copperDeep : PAL.brassMid);
        setSafe(g, vx, vy, vz, col, 'forged_metal');
      }
    }
    // Hollow out center of cup mouthpiece
    if (s >= 5.5) {
      g.clear(Math.round(cx), Math.round(cy), Math.round(cz));
    }
  }

  // 2. Forged-iron D-rings on the upper concave side of the two mid-body bands (t = 0.315, 0.645)
  const ringTs = [0.315, 0.645];
  const ringAnchors = [];
  for (const rt of ringTs) {
    const p = hornPoint(rt);
    const f = hornFrame(rt);
    const r = hornRadius(rt) + 0.8;
    // Upper concave side is along +N (since N = [-ty, tx, 0] points up into the C-curve)
    const rx = p[0] + f.N[0] * (r + 1.2);
    const ry = p[1] + shiftY + f.N[1] * (r + 1.2);
    const rz = p[2] + f.N[2] * (r + 1.2);
    ringAnchors.push([rx, ry, rz]);

    // Forged-iron lug & D-ring loop
    for (let a = 0; a < 18; a++) {
      const ang = (a / 18) * Math.PI * 2;
      const lx = rx + Math.cos(ang) * 1.6;
      const ly = ry + Math.sin(ang) * 1.6;
      setSafe(g, lx, ly, rz, PAL.ironEdge, 'forged_metal');
      setSafe(g, lx, ly, rz + 1, PAL.ironMid, 'forged_metal');
    }
  }

  // 3. Braided leather shoulder-carry loop & knotted cords bridging the two iron D-rings
  const [a0, a1] = ringAnchors;
  const strapSteps = 44;
  for (let i = 0; i <= strapSteps; i++) {
    const u = i / strapSteps;
    // Graceful high-arched braided leather loop curving smoothly across the concave top of the horn
    const sx = a0[0] + (a1[0] - a0[0]) * u;
    const sy = a0[1] + (a1[1] - a0[1]) * u + Math.sin(u * Math.PI) * 9.5;
    const sz = a0[2] + (a1[2] - a0[2]) * u + Math.sin(u * Math.PI) * 2.2;

    const isKnot = u < 0.08 || u > 0.92;
    const braid = i % 3;
    const col = isKnot
      ? PAL.leatherTan
      : (braid === 0 ? PAL.leatherDeep : (braid === 1 ? PAL.leatherMid : PAL.leatherTan));

    // >= 2x2 thick braided cord so LOD1 keeps the carrying strap completely continuous
    for (let dy = 0; dy <= 1; dy++) {
      for (let dz = 0; dz <= 1; dz++) {
        setSafe(g, sx, sy + dy, sz + dz, col, 'matte');
      }
    }
    if (isKnot) {
      setSafe(g, sx, sy - 1, sz, PAL.leatherDeep, 'matte');
      setSafe(g, sx + 1, sy, sz + 1, PAL.leatherTan, 'matte');
    }
  }

  // Short knotted leather tassel cord hanging down cleanly from the first D-ring knot
  for (let k = 0; k <= 5; k++) {
    const tx = a0[0] - k * 0.35;
    const ty = a0[1] - k * 1.0;
    const tz = a0[2] + 1.5;
    const col = k >= 4 ? PAL.leatherTan : (k % 2 === 0 ? PAL.leatherDeep : PAL.leatherMid);
    setSafe(g, tx, ty, tz, col, 'matte');
    setSafe(g, tx + 1, ty, tz, col, 'matte');
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  const shiftY = buildCurvedOxhornAndIronBands(g);
  buildCopperMouthpieceAndStrap(g, shiftY);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '铁棘牛角军号',
  nameZh: '铁棘牛角军号',
  nameEn: 'Ironthorn Oxhorn Bugle',
  category: 'instrument',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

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
