/**
 * @file src/core/creature_motion/AnatomyLoft.js
 * Unified Anatomical Voxel Lofting & Parallel-Transport Sculpting Core (v1 + v2).
 *
 * Preserves 100% backward compatibility with existing v1 exports (`axialProfile`,
 * `sculptor`, `loftSocketPlug` with `point`, `rod`, `loft`) consumed by 349+ pack
 * modules, while productizing the user-approved v2 anatomical sculpting pipeline:
 *  - `loftAnatomical` & `loftAnatomicalPlug` (non-elliptical superellipse torsos/collars)
 *  - `sweepTransportTube` (parallel-transport / Bishop perpendicular-normal 3D sweep)
 *  - `sculptQuadrupedLimb` & `sculptQuadrupedHoof` (articulated asymmetric limbs & hooves)
 *  - `sculptOptionBLateralEyes` (recessed orbital socket + eye_cornea + eyelid_skin)
 *  - `createAnatomicalSculptor` (material-aware VoxelV3RigKernel sculptor wrapper)
 *
 * Zero `three` imports, zero emoji, zero spaced middle-dot.
 */

import {
  computeFrenetFrames,
  computeParallelTransportFrames,
  findClosestSampleIndex,
  initialTransportFrame,
  measureFrameContinuity,
  parallelTransportVector,
  sampleTransportCurve,
} from './TransportFrame.js';
import {
  ANATOMICAL_CURVE_SCALAR_KEYS,
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildPasternStations,
  coatFlowRelief,
  computeJointCollarLength,
  computeJointCollarSection,
  evalAnatomicalSection,
  evalEndCapShrink,
  hash3,
  mapQuadrupedLimbStations,
  normalizeAnatomicalStation,
  normalizeCurveStations,
  sculptHoofCapsule,
  sculptTransportJointCollar,
  valueNoise3D,
  woolLockField,
} from './AnatomicalSections.js';

// Re-export core TransportFrame & AnatomicalSections building blocks
export {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  computeFrenetFrames,
  computeJointCollarLength,
  computeJointCollarSection,
  computeParallelTransportFrames,
  evalAnatomicalSection,
  evalEndCapShrink,
  hash3,
  initialTransportFrame,
  mapQuadrupedLimbStations,
  measureFrameContinuity,
  normalizeAnatomicalStation,
  parallelTransportVector,
  sampleTransportCurve,
  sculptTransportJointCollar,
  valueNoise3D,
  woolLockField,
};

// ============================================================================
// 1. Legacy v1 Exports (100% Backward Compatible for 349+ Pack Callers)
// ============================================================================

/** Sections [z, centreY, horizontal radius, vertical radius] in the common bind lattice.
 * Sample the same table on either side of a joint. Hermite tangents vanish at extrema. */
export function axialProfile(sections) {
  if (sections.length < 2 || sections.some((s, i) => s.length !== 4 || !s.every(Number.isFinite) ||
    s[2] <= 0 || s[3] <= 0 || (i && s[0] <= sections[i - 1][0]))) throw RangeError('Invalid body sections');
  const slope = (a, b, k) => (b[k] - a[k]) / (b[0] - a[0]);
  const tangents = sections.map((s, i) => [1, 2, 3].map((k) => {
    const next = sections[i + 1];
    const prev = sections[i - 1];
    if (!next) return slope(prev, s, k);
    if (!prev) return slope(s, next, k);
    const a = slope(prev, s, k);
    const b = slope(s, next, k);
    return a * b > 0 ? 2 * a * b / (a + b) : 0;
  }));
  const sample = (z) => {
    if (z < sections[0][0] || z > sections.at(-1)[0]) throw RangeError('Outside body sections');
    let i = 0;
    while (z > sections[i + 1][0]) i++;
    const a = sections[i];
    const b = sections[i + 1];
    const span = b[0] - a[0];
    const t = (z - a[0]) / span;
    const u = 1 - t;
    return [1, 2, 3].map((k) => a[k] * u * u * (1 + 2 * t) + b[k] * t * t * (1 + 2 * u) +
      span * u * t * (u * tangents[i][k - 1] - t * tangents[i + 1][k - 1]));
  };
  sample.zMin = sections[0][0];
  sample.zMax = sections.at(-1)[0];
  return sample;
}

/** A bounded local grid per bone with common coordinates for all sculpt callbacks. */
export function sculptor({ bone }) {
  bone('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    if (dims.some((n) => n < 2 || n > 256)) throw RangeError('Split oversized bone ' + name);
    bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat) => (
        mat !== undefined ? g.set(x - a, y - b, z - c, color, mat) : g.set(x - a, y - b, z - c, color)
      );
      point.clipBounds = { lo, hi };
      const rod = (nodes, color, mat) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        mat !== undefined ? { color, matKey: mat, stepsPerSeg: 44 } : { color, stepsPerSeg: 44 }
      );
      function loft(profile, start, end, shade, opts = {}) {
        // OralSculpt and older pack callbacks expect the exact authored interval.
        if (opts.capStart || opts.capEnd) {
          return loftAnatomical(point, profile, start, end,
            (x, y, z, v, u, info) => shade(x, y, z, v, u, info.depthBottom), opts);
        }
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (color != null && !(opts.onlyEmpty && g.isSolid(x - a, y - b, z - c))) point(x, y, z, color);
            }
          }
        }
      }
      draw({ point, rod, loft });
    });
  };
}

/** Continue the child's core into its parent. Sample the parent centreline even on a rising neck.
 * The full-resolution collar is long enough to survive the coarsest animated LOD. */
export function loftSocketPlug(profile, zPivot, dir, bend, lodStep = 3) {
  const [, rx, ry] = profile(zPivot);
  const radius = Math.max(rx, ry);
  if (Math.abs(dir) !== 1 || !(bend > 0 && bend < Math.PI / 2) || !Number.isInteger(lodStep) || lodStep < 1) {
    throw RangeError('Invalid socket');
  }
  const length = Math.ceil(radius * Math.tan(bend)) + lodStep;
  const end = zPivot + dir * length;
  const plug = (z) => {
    // LOD determines reach, never the centreline sampling rate. A stepped core
    // pokes through the skin on the inside of a bend, especially on rising necks.
    const run = Math.abs(z - zPivot);
    const [cy, w, h] = profile(Math.max(profile.zMin ?? -Infinity, Math.min(z, profile.zMax ?? Infinity)));
    const t = run / length;
    // Ease into the inset from a nearly full root, retaining the same tip and bend allowance.
    const inset = (1 - 1.5 * t / Math.max(5, radius)) * Math.sqrt(1 - 0.72 * t * t);
    return [cy, Math.min(w, rx) * inset, Math.min(h, ry) * inset];
  };
  return {
    length,
    from: Math.min(zPivot, end),
    to: Math.max(zPivot, end),
    draw(loft, color) {
      loft(plug, Math.min(zPivot + dir, end), Math.max(zPivot + dir, end),
        typeof color === 'function' ? color : () => color, { capStart: false, capEnd: false, onlyEmpty: true });
    },
  };
}

// ============================================================================
// 2. V2 Non-Elliptical Anatomical Torso / Pelvis Loft & Joint Socket Plug
// ============================================================================

function toSectionRecord(rawSec, z) {
  if (Array.isArray(rawSec)) {
    return {
      z,
      cy: rawSec[0],
      rx: rawSec[1],
      ry: rawSec[2],
      ryTop: rawSec[2],
      ryBot: rawSec[2],
      p: 2.0,
      pU: 2.0,
      pV: 2.0,
      dorsalKeel: 0,
      ventralKeel: 0,
      pearBias: 0,
      croupGroove: 0,
      flankFlat: 0,
    };
  }
  return rawSec;
}

function finiteRelief(value) {
  return Number.isFinite(value) ? value : 0;
}

// Fit the dome into the bone's spare grid cells. Merely clipping a full dome
// at the grid boundary would expose a second broad, planar cut there.
function axialCap(profile, z, style, room) {
  if (style === false || style === 'flat' || room < 1) return null;
  const sec = toSectionRecord(profile(z), z);
  const ry = ((sec.ryTop ?? sec.ry) + (sec.ryBot ?? sec.ry)) / 2;
  const factor = style === 'dome' ? 1.15 : style === 'bevel' ? 0.65 : 1;
  const radius = Math.min(0.85 * Math.min(sec.rx, ry), (room + 0.25) / factor);
  return { style, radius, sec, length: Math.floor(radius * factor) };
}

function scaledSection(sec, scale, adjacent) {
  // On a divided profile follow the neighbouring bone's actual centreline.
  // Do not let a rounded joint balloon past a narrower neighbouring section.
  const out = {
    ...sec, cy: adjacent.cy,
    rx: Math.min(sec.rx, adjacent.rx) * scale,
    ryTop: Math.min(sec.ryTop ?? sec.ry, adjacent.ryTop ?? adjacent.ry) * scale,
    ryBot: Math.min(sec.ryBot ?? sec.ry, adjacent.ryBot ?? adjacent.ry) * scale,
  };
  if (sec.ry != null) out.ry = sec.ry * scale;
  if (sec.rxPos != null) out.rxPos = sec.rxPos * scale;
  if (sec.rxNeg != null) out.rxNeg = sec.rxNeg * scale;
  return out;
}

/**
 * Non-elliptical anatomical torso/pelvis loft using asymmetric superellipse cross-sections.
 * `shadeFn(x, y, z, vNorm, uNorm, info)` returns hex color, `{ color, mat }`, or `null`
 * (a static color value is also accepted).
 * Optional `opts.relief(x, y, z, sec)` returns voxel radial offset or `{ disp, tuftVal }`.
 * Optional `opts.landmarks`: array of `{ x, y, z, rx, ry, rz, weight, mirror? }`.
 * `capStart` / `capEnd` follow the input direction. Both default to rounded
 * ends (true / 'hemisphere'), with 'dome', 'bevel' or false / 'flat' overrides.
 * The authored slices stay intact. Cap callbacks use the endpoint's profile Z
 * because pack shaders can sample the same strict, finite axial profile again.
 */
export function loftAnatomical(pointFn, profile, startZ, endZ, shadeFn, opts = {}) {
  const first = Math.ceil(Math.min(startZ, endZ));
  const last = Math.floor(Math.max(startZ, endZ));
  if (first > last) return;
  const clipBounds = opts.clipBounds ?? pointFn.clipBounds ?? null;
  const lo = clipBounds?.lo[2] ?? -Infinity;
  const hi = clipBounds?.hi[2] ?? Infinity;
  const forward = startZ <= endZ;
  const low = axialCap(profile, first, forward ? opts.capStart : opts.capEnd, first - lo);
  const high = axialCap(profile, last, forward ? opts.capEnd : opts.capStart, hi - last);
  const z0 = Math.max(lo, first - (low?.length ?? 0));
  const z1 = Math.min(hi, last + (high?.length ?? 0));
  const reliefFn = opts.relief ?? null;
  const maxPad = Math.ceil(Number.isFinite(opts.maxReliefPad) ? opts.maxReliefPad : (reliefFn ? 3.5 : 0.5));
  const landmarks = opts.landmarks ?? null;
  const isShadeFn = typeof shadeFn === 'function';

  for (let z = z0; z <= z1; z++) {
    const cap = z < first ? low : z > last ? high : null;
    const sampleZ = Math.max(first, Math.min(last, z));
    const scale = cap ? evalEndCapShrink(Math.abs(z - sampleZ), cap.radius, cap.style) : 1;
    if (scale <= 0) continue;
    const inProfile = z >= profile.zMin && z <= profile.zMax;
    const sec = cap
      ? scaledSection(cap.sec, scale, inProfile ? toSectionRecord(profile(z), z) : cap.sec)
      : toSectionRecord(profile(z), z);
    let xLo = -Math.ceil(sec.rx * 1.25 + maxPad + 1);
    let xHi = Math.ceil(sec.rx * 1.25 + maxPad + 1);
    let yLo = Math.floor(sec.cy - (sec.ryBot ?? sec.ry) * 1.15 - maxPad - 1);
    let yHi = Math.ceil(sec.cy + (sec.ryTop ?? sec.ry) * 1.15 + maxPad + 1);
    if (clipBounds) {
      xLo = Math.max(xLo, clipBounds.lo[0]);
      xHi = Math.min(xHi, clipBounds.hi[0]);
      yLo = Math.max(yLo, clipBounds.lo[1]);
      yHi = Math.min(yHi, clipBounds.hi[1]);
    }

    for (let y = yLo; y <= yHi; y++) {
      const vDor = y - sec.cy;
      for (let x = xLo; x <= xHi; x++) {
        let disp = 0;
        let tuftVal = 0;
        if (reliefFn) {
          const rOut = reliefFn(x, y, sampleZ, sec);
          disp = finiteRelief(typeof rOut === 'number' ? rOut : rOut?.disp);
          tuftVal = finiteRelief(rOut?.tuftVal);
        }
        if (landmarks) {
          for (let li = 0; li < landmarks.length; li++) {
            const lm = landmarks[li];
            const ax = lm.mirror ? Math.abs(x) : x;
            const dx = (ax - lm.x) / lm.rx;
            const dy = (y - lm.y) / lm.ry;
            const dz = (z - lm.z) / lm.rz;
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < 1.0) {
              const bump = (1 - d2) * (1 - d2);
              disp += bump * finiteRelief(lm.weight);
            }
          }
        }
        const ev = evalAnatomicalSection(x, vDor, sec, finiteRelief(disp) * scale);
        if (!ev.inside) continue;

        const out = isShadeFn
          ? shadeFn(x, y, sampleZ, ev.vNorm, ev.uNorm, {
            rho: ev.rho,
            sec,
            tuftVal,
            depthBottom: y - (sec.cy - ev.effRy),
          })
          : shadeFn;
        if (out == null) continue;
        if (typeof out === 'object') pointFn(x, y, z, out.color, out.mat);
        else pointFn(x, y, z, out);
      }
    }
  }
}

/**
 * Anatomical joint socket plug extending child core smoothly into parent cavity so
 * bending pelvis/torso/neck never opens cracks at LOD0 or LOD1.
 */
export function loftAnatomicalPlug(pointFn, profile, zPivot, dir, bendRad, color, lodStep = 2) {
  if (Math.abs(dir) !== 1) throw new RangeError('loftAnatomicalPlug dir must be -1 or 1');
  const sec0 = toSectionRecord(profile(zPivot), zPivot);
  const maxR = Math.max(sec0.rx, sec0.ryTop, sec0.ryBot);
  const step = Math.max(1, Math.round(lodStep));
  const length = computeJointCollarLength(maxR, bendRad, step);
  const zEnd = zPivot + dir * length;
  const from = Math.min(zPivot + dir, zEnd);
  const to = Math.max(zPivot + dir, zEnd);
  const isColorFn = typeof color === 'function';

  for (let z = from; z <= to; z++) {
    const depth = Math.abs(z - zPivot);
    const sampleZ = Math.max(profile.zMin ?? -Infinity, Math.min(z, profile.zMax ?? Infinity));
    const s = toSectionRecord(profile(sampleZ), sampleZ);
    const t = depth / length;
    const plugSec = computeJointCollarSection(sec0, s, t);
    const xBound = Math.ceil(plugSec.rx + 1);
    const yLo = Math.floor(plugSec.cy - plugSec.ryBot - 1);
    const yHi = Math.ceil(plugSec.cy + plugSec.ryTop + 1);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = -xBound; x <= xBound; x++) {
        const ev = evalAnatomicalSection(x, y - plugSec.cy, plugSec, 0);
        if (!ev.inside) continue;
        const out = isColorFn ? color(x, y, z, ev.vNorm, ev.uNorm, { t, depth, rho: ev.rho }) : color;
        if (out == null) continue;
        if (typeof out === 'object') pointFn(x, y, z, out.color, out.mat);
        else pointFn(x, y, z, out);
      }
    }
  }
  return { length, from: Math.min(zPivot, zEnd), to: Math.max(zPivot, zEnd) };
}

// ============================================================================
// 3. Parallel-Transport Perpendicular-Normal 3D Tube Sweep
// ============================================================================

function passesCutPlane(x, y, z, plane) {
  if (!plane) return true;
  const p = plane.point;
  const n = plane.normal;
  return (x - p[0]) * n[0] + (y - p[1]) * n[1] + (z - p[2]) * n[2] >= 0;
}

/**
 * Exact parallel-transport (Bishop / RMF) perpendicular-normal anatomical tube sweep.
 * Evaluates every integer voxel inside the tight curve AABB against the closest curve
 * sample's perpendicular `(R, N)` cross-section -- 100% immune to world-Z `cos(theta)`
 * foreshortening on steep 60-90 deg vertical necks and zero Frenet flip on S-curves.
 *
 * Options:
 *  - `capStart` / `capEnd`: `boolean | 'hemisphere' | 'dome' | 'bevel' | 'flat'` (default `true`)
 *  - `startCutPlane` / `endCutPlane`: optional `{ point: [x,y,z], normal: [nx,ny,nz] }` clip planes
 *  - `startCollar` / `endCollar`: optional `{ bendRad, lodStep?, color?, shade? }` joint collars
 *  - `relief`: `(x, y, z, s) => number | { disp, tuftVal }`
 *  - `rightHint` / `normalHint`: frame orientation hints
 *  - `linear`: boolean (default false = Catmull-Rom)
 *  - `asymmetricX`: boolean (use `rxLat` on outward side, `rxMed` on medial side)
 *  - `sideSign`: `-1 | 1` (for symmetric paired limbs)
 *  - `clipBounds`: `{ lo: [x,y,z], hi: [x,y,z] }`
 *
 * Returns the sampled transport-frame spine array for downstream landmarks/attachments.
 */
export function sweepTransportTube(pointFn, controlPoints, shadeFn, opts = {}) {
  const normalized = normalizeCurveStations(controlPoints);
  const samples = sampleTransportCurve(normalized, {
    ...opts,
    scalarKeys: ANATOMICAL_CURVE_SCALAR_KEYS,
  });

  const reliefFn = opts.relief ?? null;
  const maxPad = Math.ceil(Number.isFinite(opts.maxReliefPad) ? opts.maxReliefPad : (reliefFn ? 3.0 : 0.8));
  const capStart = opts.capStart !== undefined ? opts.capStart : true;
  const capEnd = opts.capEnd !== undefined ? opts.capEnd : true;
  const startCutPlane = opts.startCutPlane ?? null;
  const endCutPlane = opts.endCutPlane ?? null;
  const sideSign = opts.sideSign ?? 1;
  const asymX = Boolean(opts.asymmetricX);
  const clipBounds = opts.clipBounds ?? null;
  const isShadeFn = typeof shadeFn === 'function';

  // Optional parallel-transport joint collars at start/end before main shell
  if (opts.startCollar) {
    const c = opts.startCollar;
    sculptTransportJointCollar(
      pointFn,
      samples[0],
      -1,
      c.bendRad ?? 0.35,
      c.shade ?? c.color ?? shadeFn,
      { lodStep: c.lodStep ?? 2, clipBounds, asymmetricX: asymX, sideSign }
    );
  }
  if (opts.endCollar) {
    const c = opts.endCollar;
    sculptTransportJointCollar(
      pointFn,
      samples[samples.length - 1],
      1,
      c.bendRad ?? 0.35,
      c.shade ?? c.color ?? shadeFn,
      { lodStep: c.lodStep ?? 2, clipBounds, asymmetricX: asymX, sideSign }
    );
  }

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let globalMaxR = 0;

  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    const rMax = Math.max(s.rx, s.rxMed, s.rxLat, s.ryTop, s.ryBot) + maxPad + 1.5;
    if (rMax > globalMaxR) globalMaxR = rMax;
    if (s.x - rMax < minX) minX = s.x - rMax;
    if (s.y - rMax < minY) minY = s.y - rMax;
    if (s.z - rMax < minZ) minZ = s.z - rMax;
    if (s.x + rMax > maxX) maxX = s.x + rMax;
    if (s.y + rMax > maxY) maxY = s.y + rMax;
    if (s.z + rMax > maxZ) maxZ = s.z + rMax;
  }

  let x0 = Math.floor(minX);
  let x1 = Math.ceil(maxX);
  let y0 = Math.floor(minY);
  let y1 = Math.ceil(maxY);
  let z0 = Math.floor(minZ);
  let z1 = Math.ceil(maxZ);
  if (clipBounds) {
    x0 = Math.max(x0, clipBounds.lo[0]); x1 = Math.min(x1, clipBounds.hi[0]);
    y0 = Math.max(y0, clipBounds.lo[1]); y1 = Math.min(y1, clipBounds.hi[1]);
    z0 = Math.max(z0, clipBounds.lo[2]); z1 = Math.min(z1, clipBounds.hi[2]);
  }

  const nS = samples.length;
  const coarseStep = Math.max(1, Math.min(8, Math.floor(nS / 24)));
  const branchSearchR2 = (globalMaxR + 2) * (globalMaxR + 2);

  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (startCutPlane && !passesCutPlane(x, y, z, startCutPlane)) continue;
        if (endCutPlane && !passesCutPlane(x, y, z, endCutPlane)) continue;

        const { index: bestIdx, d2: bestD2 } = findClosestSampleIndex(
          samples, x, y, z, coarseStep, branchSearchR2
        );
        const s = samples[bestIdx];
        const rQuick = Math.max(s.rx, s.rxMed, s.rxLat, s.ryTop, s.ryBot) + maxPad + 1.5;
        if (bestD2 > rQuick * rQuick) continue;

        const dx = x - s.x;
        const dy = y - s.y;
        const dz = z - s.z;
        const wTan = dx * s.T[0] + dy * s.T[1] + dz * s.T[2];
        const uLat = dx * s.R[0] + dy * s.R[1] + dz * s.R[2];
        const vDor = dx * s.N[0] + dy * s.N[1] + dz * s.N[2];

        // Endpoint caps vs flat open cuts
        let capShrink = 1.0;
        if (bestIdx === 0 && wTan < 0) {
          const capR = Math.max(0.8, Math.min(s.rx, (s.ryTop + s.ryBot) * 0.5) * 0.85);
          capShrink = evalEndCapShrink(-wTan, capR, capStart);
          if (capShrink <= 0) continue;
        } else if (bestIdx === nS - 1 && wTan > 0) {
          const capR = Math.max(0.8, Math.min(s.rx, (s.ryTop + s.ryBot) * 0.5) * 0.85);
          capShrink = evalEndCapShrink(wTan, capR, capEnd);
          if (capShrink <= 0) continue;
        }

        let disp = 0;
        let tuftVal = 0;
        if (reliefFn) {
          const rOut = reliefFn(x, y, z, s);
          disp = finiteRelief(typeof rOut === 'number' ? rOut : rOut?.disp);
          tuftVal = finiteRelief(rOut?.tuftVal);
        }

        let rxEff = s.rx;
        if (asymX) {
          const isOuter = (uLat * sideSign) >= 0;
          rxEff = isOuter ? s.rxLat : s.rxMed;
        }
        const localSec = {
          rx: Math.max(0.45, rxEff * capShrink),
          ryTop: Math.max(0.45, s.ryTop * capShrink),
          ryBot: Math.max(0.45, s.ryBot * capShrink),
          p: s.p,
          pU: s.pU,
          pV: s.pV,
          dorsalKeel: s.dorsalKeel,
          ventralKeel: s.ventralKeel,
          pearBias: s.pearBias,
          croupGroove: s.croupGroove,
          flankFlat: s.flankFlat,
        };

        const ev = evalAnatomicalSection(uLat, vDor, localSec, disp * capShrink);
        if (!ev.inside) continue;

        const out = isShadeFn
          ? shadeFn(x, y, z, ev.vNorm, ev.uNorm, { t: s.t, arc: s.arc, rho: ev.rho, sample: s, tuftVal })
          : shadeFn;
        if (out == null) continue;
        if (typeof out === 'object') pointFn(x, y, z, out.color, out.mat);
        else pointFn(x, y, z, out);
      }
    }
  }

  return samples;
}

// ============================================================================
// 4. Articulated Muscular Quadruped Limb & Hoof Sculptors
// ============================================================================

/**
 * Sculpt an anatomical quadruped limb segment (shoulder/arm, cannon/tendon,
 * haunch/gaskin, or hock/cannon) using parallel-transport perpendicular cross-sections.
 *
 * Aligns `R = +X` (lateral outer vs medial inner) and `N = +Z` (anterior shin/knee
 * vs posterior flexor tendon / calcaneus hock point).
 */
export function sculptQuadrupedLimb(pointFn, stations, shadeFn, opts = {}) {
  const mapped = mapQuadrupedLimbStations(stations);
  return sweepTransportTube(pointFn, mapped, shadeFn, {
    rightHint: [1, 0, 0],
    normalHint: [0, 0, 1],
    asymmetricX: true,
    sideSign: opts.sideSign ?? 1,
    capStart: opts.capStart ?? true,
    capEnd: opts.capEnd ?? true,
    startCollar: opts.startCollar ?? null,
    endCollar: opts.endCollar ?? null,
    linear: opts.linear ?? false,
    relief: opts.relief ?? null,
    maxReliefPad: opts.maxReliefPad,
    clipBounds: opts.clipBounds ?? null,
  });
}

/**
 * Sculpt an authentic ungulate pastern + coronet band + flared grounded hoof at `y = 0`.
 * Supports both solid iron-shod equine hooves (`cloven: false`) and cloven cervid/caprine
 * split hooves (`cloven: true`) with optional rear dewclaws & fetlock tuft.
 */
export function sculptQuadrupedHoof(pointFn, config) {
  const {
    hoofHeight = 5,
    colors,
    sideSign = 1,
    clipBounds = null,
  } = config;
  const coronetY = Math.max(2, hoofHeight);
  const pasternStations = buildPasternStations(config);

  sculptQuadrupedLimb(
    pointFn,
    pasternStations,
    (x, y, z) => (
      y <= coronetY + 1
        ? (colors.coronet ?? colors.pastern)
        : (typeof colors.pastern === 'function' ? colors.pastern(x, y, z) : colors.pastern)
    ),
    { capStart: true, capEnd: false, sideSign, clipBounds }
  );

  sculptHoofCapsule(pointFn, config);
}

// ============================================================================
// 5. Approved Option B Lateral Eyes (Option 2 Near / Option 1 Far)
// ============================================================================

/**
 * Sculpt recessed Option B lateral eyes directly into the head bone:
 *  - Clears a 1-voxel recessed orbital socket beneath a sculpted supraorbital brow ridge
 *  - Places layered micro-voxel `eye_cornea` (iris + HorizontalRect/Round/VerticalSlit pupil
 *    + 1-voxel specular catchlight + optional corner sclera)
 *  - Frames upper/lower eye rim with hard-edge orthogonal `eyelid_skin`
 *  - Returns canonical frozen pure-data `eyeSockets[]` metadata in bone-local meters.
 */
export function sculptOptionBLateralEyes({
  point,
  clear,
  headPivot,
  voxelSize,
  eyeXAbs,
  eyeY,
  eyeZ,
  bone = 'head',
  halfLenZ = 2,
  halfH = 1,
  pupilShape = 'HorizontalRect',
  irisHex = 0x8f5d2c,
  irisBrightHex = 0xb87e3c,
  pupilHex = 0x101114,
  scleraHex = 0xd8d0c2,
  catchlightHex = 0xf4f8ff,
  eyelidHex = 0x3b332d,
  browHex = null,
  orbitalMatKey = 'eyelid_skin',
  browMatKey = 'eyelid_skin',
  nocturnal = false,
}) {
  const sockets = [];
  const exOut = Math.round(eyeXAbs);
  const exCornea = exOut - 1;
  const exBack = exOut - 2;
  const ey = Math.round(eyeY);
  const ez = Math.round(eyeZ);

  const isCompound = pupilShape === 'Compound';
  const isGlowingCore = pupilShape === 'GlowingCore';

  const isPupilVoxel = (dy, dz) => {
    if (pupilShape === 'VerticalSlit') {
      return dz === 0 && Math.abs(dy) <= halfH;
    }
    if (pupilShape === 'Round') {
      if (halfLenZ >= 2 && halfH >= 2) {
        return Math.abs(dz) <= 1 && Math.abs(dy) <= 1 && (Math.abs(dz) + Math.abs(dy) <= 1);
      }
      return dy === 0 && dz === 0;
    }
    if (isCompound) {
      // Hex-staggered arthropod/crustacean ommatidia dark facet lattice
      return Math.abs(dy + dz) % 2 === 0 && Math.abs(dz) <= Math.max(1, halfLenZ - 1);
    }
    if (isGlowingCore) {
      // Incandescent core center (rendered bright rather than dark void)
      return dy === 0 && dz === 0;
    }
    // Default: HorizontalRect ungulate pupil
    return dy === 0 && Math.abs(dz) <= Math.max(1, halfLenZ - 1);
  };

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    // 1. Carve 1-voxel recessed orbital socket with canonical semantic backing (zero matte_voxel leak)
    for (let y = ey - halfH; y <= ey + halfH; y++) {
      for (let z = ez - halfLenZ; z <= ez + halfLenZ; z++) {
        clear(s * exOut, y, z);
        clear(s * (exOut + 1), y, z);
        point(s * exBack, y, z, pupilHex, orbitalMatKey);
      }
    }

    // 2. Layered micro-voxel `eye_cornea`
    for (let y = ey - halfH; y <= ey + halfH; y++) {
      for (let z = ez - halfLenZ; z <= ez + halfLenZ; z++) {
        const dz = z - ez;
        const dy = y - ey;
        if (halfLenZ >= 2 && Math.abs(dz) === halfLenZ && Math.abs(dy) === halfH) {
          point(s * exCornea, y, z, eyelidHex, 'eyelid_skin');
          continue;
        }
        let col = irisHex;
        if (isCompound) {
          // Dedicated arthropod/crustacean faceted ommatidia cluster (no vertebrate sclera)
          if (dy === halfH && dz === Math.min(halfLenZ, 1)) {
            col = catchlightHex;
          } else if (isPupilVoxel(dy, dz)) {
            col = pupilHex;
          } else if (dy > 0 || (dy === 0 && dz > 0)) {
            col = irisBrightHex;
          } else {
            col = irisHex;
          }
        } else if (isGlowingCore) {
          // Dedicated luminous core pupil: incandescent center nucleus + bright halo + outer corona
          const manhattan = Math.abs(dy) + Math.abs(dz);
          if (isPupilVoxel(dy, dz)) {
            col = catchlightHex;
          } else if (manhattan <= 1 || (halfLenZ >= 2 && dy === 0 && Math.abs(dz) <= 1)) {
            col = irisBrightHex;
          } else {
            col = irisHex;
          }
        } else if (halfLenZ >= 2 && dz === -halfLenZ && dy === 0) {
          col = scleraHex;
        } else if (isPupilVoxel(dy, dz)) {
          col = pupilHex;
        } else if (dy === halfH && dz === Math.min(halfLenZ, 1)) {
          col = catchlightHex;
        } else if (dy === -halfH || dz > 0) {
          col = irisBrightHex;
        }
        point(s * exCornea, y, z, col, 'eye_cornea');
      }
    }

    // 3. Hard-edge orthogonal `eyelid_skin` upper brow arch & subtle lower lash rim
    for (let z = ez - halfLenZ; z <= ez + halfLenZ; z++) {
      point(s * exCornea, ey + halfH + 1, z, eyelidHex, 'eyelid_skin');
      point(s * exOut, ey + halfH + 1, z, eyelidHex, 'eyelid_skin');
      point(s * exCornea, ey - halfH - 1, z, eyelidHex, 'eyelid_skin');
      if (browHex != null) {
        point(s * exOut, ey + halfH + 2, z, browHex, browMatKey);
      }
    }
    point(s * exOut, ey, ez + halfLenZ + 1, eyelidHex, 'eyelid_skin');
    point(s * exOut, ey, ez - halfLenZ - 1, eyelidHex, 'eyelid_skin');

    const toM = (v, p) => Math.round((v - p) * voxelSize * 10000) / 10000;
    const minX = Math.min(s * exCornea, s * exOut);
    const maxX = Math.max(s * exCornea, s * exOut);
    const irisStr = `#${(irisBrightHex >>> 0).toString(16).padStart(6, '0')}`;
    const lidStr = `#${(eyelidHex >>> 0).toString(16).padStart(6, '0')}`;

    sockets.push(Object.freeze({
      side,
      bone,
      bounds: Object.freeze({
        min: Object.freeze([toM(minX, headPivot[0]), toM(ey - halfH, headPivot[1]), toM(ez - halfLenZ, headPivot[2])]),
        max: Object.freeze([toM(maxX + 1, headPivot[0]), toM(ey + halfH + 1, headPivot[1]), toM(ez + halfLenZ + 1, headPivot[2])]),
      }),
      center: Object.freeze([toM(s * exCornea + 0.5, headPivot[0]), toM(ey + 0.5, headPivot[1]), toM(ez + 0.5, headPivot[2])]),
      facing: Object.freeze([s, 0, 0]),
      voxelSize,
      pupilShape,
      irisHex: irisStr,
      eyelidHex: lidStr,
      nocturnal,
      lod0Style: 'option2_flush_rpg',
      lod1Style: 'option1_micro_iris',
    }));
  }
  return Object.freeze(sockets);
}

// ============================================================================
// 6. VoxelV3RigKernel V2 Anatomical Sculptor Wrapper (Material-Aware)
// ============================================================================

/**
 * Wrap a `VoxelV3RigKernel` rig handle with common bind-lattice coordinates,
 * semantic material support (`eye_cornea`, `eyelid_skin`, etc.), and all V2
 * anatomical sculpting helpers attached directly to `draw`.
 */
export function createAnatomicalSculptor(rigHandle) {
  rigHandle.bone('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, drawFn) => {
    const loInt = lo.map(Math.floor);
    const hiInt = hi.map(Math.ceil);
    const dims = loInt.map((n, i) => hiInt[i] - n + 1);
    if (dims.some((n) => n < 2 || n > 256)) {
      throw new RangeError(`Bone "${name}" exceeds 256 grid dim: [${dims.join(', ')}]`);
    }
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - loInt[i]), (g) => {
      const [ox, oy, oz] = loInt;
      const point = (x, y, z, color, mat) => {
        if (color == null) return;
        const lx = Math.round(x) - ox;
        const ly = Math.round(y) - oy;
        const lz = Math.round(z) - oz;
        if (lx < 0 || lx >= g.dimX || ly < 0 || ly >= g.dimY || lz < 0 || lz >= g.dimZ) return;
        if (mat !== undefined) g.set(lx, ly, lz, color, mat);
        else g.set(lx, ly, lz, color);
      };
      const clear = (x, y, z) => {
        const lx = Math.round(x) - ox;
        const ly = Math.round(y) - oy;
        const lz = Math.round(z) - oz;
        if (lx < 0 || lx >= g.dimX || ly < 0 || ly >= g.dimY || lz < 0 || lz >= g.dimZ) return;
        g.clear(lx, ly, lz);
      };
      const isSolid = (x, y, z) => g.isSolid(Math.round(x) - ox, Math.round(y) - oy, Math.round(z) - oz);
      const clipBounds = { lo: loInt, hi: hiInt };
      const fillPoint = (x, y, z, color, mat) => {
        if (!isSolid(x, y, z)) point(x, y, z, color, mat);
      };
      const loft = (profile, sZ, eZ, shade, opts = {}) =>
        loftAnatomical(opts.onlyEmpty ? fillPoint : point, profile, sZ, eZ, shade, { clipBounds, ...opts });
      const plug = (profile, zPiv, dir, bend, col, lodStep = 2) =>
        loftAnatomicalPlug(fillPoint, profile, zPiv, dir, bend, col, lodStep);
      const sweep = (pts, shade, opts = {}) => sweepTransportTube(point, pts, shade, { clipBounds, ...opts });
      const collar = (sample, dir, bendRad, shade, opts = {}) => sculptTransportJointCollar(point, sample, dir, bendRad, shade, { clipBounds, ...opts });
      const limb = (sts, shade, opts = {}) => sculptQuadrupedLimb(point, sts, shade, { clipBounds, ...opts });
      const hoof = (cfg) => sculptQuadrupedHoof(point, { clipBounds, ...cfg });
      const rod = (nodes, color, mat) => {
        const mapped = nodes.map(([x, y, z, r]) => ({ x: x - ox, y: y - oy, z: z - oz, r }));
        g.sculptTaperedSpine(mapped, { color, matKey: mat, stepsPerSeg: 44 });
      };
      drawFn({ point, clear, isSolid, loft, plug, sweep, collar, limb, hoof, rod, g, lo: loInt, hi: hiInt });
    });
  };
}
