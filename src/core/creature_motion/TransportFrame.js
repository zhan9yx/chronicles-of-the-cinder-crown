/**
 * @file src/core/creature_motion/TransportFrame.js
 * Twist-minimizing parallel-transport (Bishop / Rotation-Minimizing Frame) curve
 * sampling and perpendicular-normal frame math for 3D anatomical voxel sweeps.
 *
 * Eliminates:
 *  - World-Z `cos(theta)` foreshortening / twig-neck collapse on steep 60-90 deg necks.
 *  - Classical Frenet-Serret 180-degree normal flips at straight segments, zero-curvature
 *    zones, and S-curve / reverse-bend inflection points.
 *
 * Zero `three` imports, zero emoji, zero spaced middle-dot.
 */

const EPS = 1e-8;

export function v3Sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function v3Dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function v3Cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function v3Len(a) {
  return Math.hypot(a[0], a[1], a[2]);
}

export function v3Norm(a, fallback = [0, 0, 1]) {
  const l = Math.hypot(a[0], a[1], a[2]);
  return l > EPS ? [a[0] / l, a[1] / l, a[2] / l] : [fallback[0], fallback[1], fallback[2]];
}

function assertFiniteVec3(pt, label) {
  if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y) || !Number.isFinite(pt.z)) {
    throw new RangeError(`${label} must have finite x, y, z coordinates`);
  }
}

export function catmullRomScalar(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    (2 * p1) +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  );
}

/**
 * Exact minimal-rotation parallel transport of a unit vector `vec` (orthogonal to `prevT`)
 * from tangent `prevT` to tangent `nextT`.
 *
 * Uses the closed-form minimal-rotation map:
 *   v' = v - ((v . T1) / (1 + T0 . T1)) * (T0 + T1)
 * followed by Gram-Schmidt re-orthonormalization against `nextT`.
 *
 * Properties:
 *  - Identical (zero drift) on straight lines (`prevT === nextT`).
 *  - Exact minimal rotation on arbitrary 3D bends with zero twist accumulation.
 *  - Continuous across zero-curvature inflection points (reverse S-bends).
 *  - Safe fallback on near-180-degree tangent reversals (never yields NaN).
 */
export function parallelTransportVector(vec, prevT, nextT) {
  const c = v3Dot(prevT, nextT);
  if (1 + c > 1e-7) {
    const k = v3Dot(vec, nextT) / (1 + c);
    const rx = vec[0] - k * (prevT[0] + nextT[0]);
    const ry = vec[1] - k * (prevT[1] + nextT[1]);
    const rz = vec[2] - k * (prevT[2] + nextT[2]);
    // Re-orthogonalize against nextT to suppress floating-point drift
    const d = rx * nextT[0] + ry * nextT[1] + rz * nextT[2];
    const ox = rx - d * nextT[0];
    const oy = ry - d * nextT[1];
    const oz = rz - d * nextT[2];
    const len = Math.hypot(ox, oy, oz);
    if (len > EPS) return [ox / len, oy / len, oz / len];
  }
  // Safe 180-degree reversal fallback
  const d = v3Dot(vec, nextT);
  const px = vec[0] - d * nextT[0];
  const py = vec[1] - d * nextT[1];
  const pz = vec[2] - d * nextT[2];
  const plen = Math.hypot(px, py, pz);
  if (plen > 1e-6) return [px / plen, py / plen, pz / plen];
  const alt = Math.abs(nextT[1]) < 0.8 ? [0, 1, 0] : [0, 0, 1];
  return v3Norm(v3Cross(alt, nextT));
}

/**
 * Construct an initial right-handed orthonormal transport frame `(T, R, N)`
 * satisfying `cross(T, R) = N` and `cross(R, N) = T`.
 *
 * Convention for anatomical curves:
 *  - Forward-rising sagittal neck `T = (0, +sin, +cos)` with default `rightHint = [1, 0, 0]`:
 *    `R = (1, 0, 0)` (+X lateral right), `N = (0, +cos, -sin)` (up-and-back dorsal mane crest).
 *  - Descending vertical leg `T = (0, -1, 0)` with `rightHint = [1, 0, 0], normalHint = [0, 0, 1]`:
 *    `R = (1, 0, 0)` (+X lateral), `N = (0, 0, 1)` (+Z anterior shin/knee).
 */
export function initialTransportFrame(tangent, opts = {}) {
  const T = v3Norm(tangent);
  const hasExplicitRight = Array.isArray(opts.rightHint) && opts.rightHint.length >= 3;
  const hasExplicitNormal = Array.isArray(opts.normalHint) && opts.normalHint.length >= 3;
  const rightHint = hasExplicitRight ? v3Norm(opts.rightHint) : [1, 0, 0];
  const normalHint = hasExplicitNormal ? v3Norm(opts.normalHint) : null;

  let R = null;
  if (!hasExplicitRight && normalHint) {
    // Derive R directly from N x T so N aligns closely with normalHint even for X-aligned curves
    const cand = v3Cross(normalHint, T);
    if (v3Len(cand) > 0.15) {
      R = v3Norm(cand);
    }
  }

  if (!R) {
    const d = v3Dot(rightHint, T);
    const proj = [rightHint[0] - d * T[0], rightHint[1] - d * T[1], rightHint[2] - d * T[2]];
    if (v3Len(proj) > 0.15) {
      R = v3Norm(proj);
    } else if (normalHint) {
      const cand = v3Cross(normalHint, T);
      if (v3Len(cand) > 0.15) R = v3Norm(cand);
    }
  }

  if (!R) {
    const alt = Math.abs(T[1]) < 0.8 ? [0, 1, 0] : [0, 0, 1];
    R = v3Norm(v3Cross(alt, T));
  }

  let N = v3Norm(v3Cross(T, R));
  if (normalHint && v3Dot(N, normalHint) < 0) {
    N = [-N[0], -N[1], -N[2]];
    R = [-R[0], -R[1], -R[2]];
  }
  return { T, R, N };
}

function computeSampleTangents(samples) {
  const n = samples.length;
  const tangents = new Array(n);
  let lastValid = null;

  for (let i = 0; i < n; i++) {
    let dir = null;
    for (let span = 1; span < n; span++) {
      const a = samples[Math.max(0, i - span)];
      const b = samples[Math.min(n - 1, i + span)];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dz = b.z - a.z;
      const l = Math.hypot(dx, dy, dz);
      if (l > EPS) {
        dir = [dx / l, dy / l, dz / l];
        break;
      }
    }
    if (!dir) {
      if (lastValid) dir = lastValid;
      else throw new RangeError('TransportFrame curve has zero total arc length');
    }
    lastValid = dir;
    tangents[i] = dir;
  }
  return tangents;
}

/**
 * Compute parallel-transport (Bishop / RMF) orthonormal frames `(T, R, N)` along an
 * already-sampled polyline `points` (`[{ x, y, z, ... }]`).
 * Preserves all extra properties on each point and populates `arc`, `t`, `T`, `R`, `N`.
 */
export function computeParallelTransportFrames(points, opts = {}) {
  if (!Array.isArray(points) || points.length < 2) {
    throw new RangeError('computeParallelTransportFrames requires at least 2 points');
  }
  for (let i = 0; i < points.length; i++) {
    assertFiniteVec3(points[i], `points[${i}]`);
  }

  const tangents = computeSampleTangents(points);
  const out = new Array(points.length);
  let prevT = null;
  let prevR = null;
  let arc = 0;

  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    if (i > 0) {
      const prev = points[i - 1];
      arc += Math.hypot(pt.x - prev.x, pt.y - prev.y, pt.z - prev.z);
    }

    const T = tangents[i];
    let R;
    let N;
    if (i === 0) {
      const init = initialTransportFrame(T, opts);
      R = init.R;
      N = init.N;
    } else {
      R = parallelTransportVector(prevR, prevT, T);
      N = v3Norm(v3Cross(T, R));
      // Recompute R from N x T to guarantee strict machine-precision right-handed orthogonality
      R = v3Norm(v3Cross(N, T));
    }

    prevT = T;
    prevR = R;
    out[i] = {
      ...pt,
      t: pt.t ?? (i / (points.length - 1)),
      arc,
      T,
      R,
      N,
    };
  }
  return out;
}

/**
 * Dense Catmull-Rom (or linear) 3D curve sampler with parallel-transport frames `(T, R, N)`.
 * Interpolates any numeric keys listed in `opts.scalarKeys` across segments.
 */
export function sampleTransportCurve(controlPoints, opts = {}) {
  if (!Array.isArray(controlPoints) || controlPoints.length < 2) {
    throw new RangeError('sampleTransportCurve requires at least 2 control points');
  }
  for (let i = 0; i < controlPoints.length; i++) {
    assertFiniteVec3(controlPoints[i], `controlPoints[${i}]`);
  }

  const pts = controlPoints;
  const nSeg = pts.length - 1;
  const segLens = new Array(nSeg);
  let totalLen = 0;
  for (let i = 0; i < nSeg; i++) {
    const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y, pts[i + 1].z - pts[i].z);
    segLens[i] = l;
    totalLen += l;
  }
  if (!(totalLen > EPS)) {
    throw new RangeError('sampleTransportCurve control points have zero total length');
  }

  const stepVoxels = Math.max(0.1, Math.min(0.5, Number(opts.stepVoxels) || 0.35));
  const minStepsPerSeg = Math.max(4, Math.floor(Number(opts.minStepsPerSeg) || 12));
  const useLinear = Boolean(opts.linear) || pts.length === 2;
  const scalarKeys = Array.isArray(opts.scalarKeys) ? opts.scalarKeys : [];

  const raw = [];
  for (let seg = 0; seg < nSeg; seg++) {
    const p0 = pts[Math.max(0, seg - 1)];
    const p1 = pts[seg];
    const p2 = pts[seg + 1];
    const p3 = pts[Math.min(pts.length - 1, seg + 2)];
    const steps = Math.max(minStepsPerSeg, Math.ceil(segLens[seg] / stepVoxels));
    const count = seg === nSeg - 1 ? steps : steps - 1;

    for (let k = 0; k <= count; k++) {
      const lt = k / steps;
      const sample = {
        t: (seg + lt) / nSeg,
        x: useLinear ? p1.x + (p2.x - p1.x) * lt : catmullRomScalar(p0.x, p1.x, p2.x, p3.x, lt),
        y: useLinear ? p1.y + (p2.y - p1.y) * lt : catmullRomScalar(p0.y, p1.y, p2.y, p3.y, lt),
        z: useLinear ? p1.z + (p2.z - p1.z) * lt : catmullRomScalar(p0.z, p1.z, p2.z, p3.z, lt),
      };
      for (let ki = 0; ki < scalarKeys.length; ki++) {
        const key = scalarKeys[ki];
        sample[key] = p1[key] + (p2[key] - p1[key]) * lt;
      }
      raw.push(sample);
    }
  }

  return computeParallelTransportFrames(raw, opts);
}

/**
 * Fast 2-stage coarse + multi-branch local window closest-sample lookup on a sampled curve.
 * Handles tightly coiled spirals and reverse S-curves without missing a closer branch.
 */
export function findClosestSampleIndex(samples, x, y, z, coarseStep = 6, branchSearchR2 = Infinity) {
  const nS = samples.length;
  let bestIdx = 0;
  let bestD2 = Infinity;
  let altIdx = -1;
  let altD2 = Infinity;

  for (let i = 0; i < nS; i += coarseStep) {
    const s = samples[i];
    const dx = x - s.x;
    const dy = y - s.y;
    const dz = z - s.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < bestD2) {
      if (bestIdx >= 0 && Math.abs(i - bestIdx) > coarseStep * 2 && bestD2 < altD2) {
        altD2 = bestD2;
        altIdx = bestIdx;
      }
      bestD2 = d2;
      bestIdx = i;
    } else if (Math.abs(i - bestIdx) > coarseStep * 2 && d2 < altD2 && d2 <= branchSearchR2) {
      altD2 = d2;
      altIdx = i;
    }
  }
  // Always check the final sample
  {
    const last = nS - 1;
    const s = samples[last];
    const dx = x - s.x;
    const dy = y - s.y;
    const dz = z - s.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < bestD2) {
      bestD2 = d2;
      bestIdx = last;
    }
  }

  // Refine around best coarse sample
  const winLo = Math.max(0, bestIdx - coarseStep - 1);
  const winHi = Math.min(nS - 1, bestIdx + coarseStep + 1);
  for (let i = winLo; i <= winHi; i++) {
    const s = samples[i];
    const dx = x - s.x;
    const dy = y - s.y;
    const dz = z - s.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < bestD2) {
      bestD2 = d2;
      bestIdx = i;
    }
  }

  // Refine alternate distant branch if close enough (handles curled horns / tight S-bends)
  if (altIdx >= 0 && altD2 <= branchSearchR2) {
    const aLo = Math.max(0, altIdx - coarseStep - 1);
    const aHi = Math.min(nS - 1, altIdx + coarseStep + 1);
    for (let i = aLo; i <= aHi; i++) {
      const s = samples[i];
      const dx = x - s.x;
      const dy = y - s.y;
      const dz = z - s.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestIdx = i;
      }
    }
  }

  return { index: bestIdx, d2: bestD2 };
}

/**
 * Classical Frenet-Serret frame reference evaluator (for analytical comparison only).
 * Demonstrates curvature-driven flips on S-curve inflections and degeneracy on straight lines.
 */
export function computeFrenetFrames(points, opts = {}) {
  if (!Array.isArray(points) || points.length < 2) {
    throw new RangeError('computeFrenetFrames requires at least 2 points');
  }
  const tangents = computeSampleTangents(points);
  const n = points.length;
  const curvEps = opts.curvatureEps ?? 1e-4;
  const out = new Array(n);
  let fallbackInit = null;

  for (let i = 0; i < n; i++) {
    const T = tangents[i];
    const prevT = tangents[Math.max(0, i - 1)];
    const nextT = tangents[Math.min(n - 1, i + 1)];
    const dT = [nextT[0] - prevT[0], nextT[1] - prevT[1], nextT[2] - prevT[2]];
    // Project dT orthogonal to T
    const dtDot = v3Dot(dT, T);
    const kVec = [dT[0] - dtDot * T[0], dT[1] - dtDot * T[1], dT[2] - dtDot * T[2]];
    const kLen = v3Len(kVec);
    let N;
    let R;
    let degenerate = false;

    if (kLen > curvEps) {
      N = [kVec[0] / kLen, kVec[1] / kLen, kVec[2] / kLen];
      R = v3Norm(v3Cross(N, T));
    } else {
      degenerate = true;
      if (!fallbackInit) fallbackInit = initialTransportFrame(T, opts);
      R = parallelTransportVector(fallbackInit.R, fallbackInit.T, T);
      N = v3Norm(v3Cross(T, R));
    }
    out[i] = {
      x: points[i].x,
      y: points[i].y,
      z: points[i].z,
      T,
      R,
      N,
      curvature: kLen,
      degenerate,
    };
  }
  return out;
}

/**
 * Measure angular continuity, twist, flips, and orthonormality across a sequence of frames.
 */
export function measureFrameContinuity(frames) {
  if (!Array.isArray(frames) || frames.length < 2) {
    throw new RangeError('measureFrameContinuity requires at least 2 frames');
  }
  let maxNormalStepRad = 0;
  let maxRightStepRad = 0;
  let minNormalDot = 1;
  let minRightDot = 1;
  let maxOrthoError = 0;
  let totalTwistRad = 0;

  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    const eTR = Math.abs(v3Dot(f.T, f.R));
    const eTN = Math.abs(v3Dot(f.T, f.N));
    const eRN = Math.abs(v3Dot(f.R, f.N));
    const eLen = Math.max(
      Math.abs(v3Len(f.T) - 1),
      Math.abs(v3Len(f.R) - 1),
      Math.abs(v3Len(f.N) - 1)
    );
    const hand = v3Dot(v3Cross(f.R, f.N), f.T);
    const eHand = Math.abs(hand - 1);
    maxOrthoError = Math.max(maxOrthoError, eTR, eTN, eRN, eLen, eHand);

    if (i > 0) {
      const p = frames[i - 1];
      const dotN = Math.max(-1, Math.min(1, v3Dot(p.N, f.N)));
      const dotR = Math.max(-1, Math.min(1, v3Dot(p.R, f.R)));
      minNormalDot = Math.min(minNormalDot, dotN);
      minRightDot = Math.min(minRightDot, dotR);
      maxNormalStepRad = Math.max(maxNormalStepRad, Math.acos(dotN));
      maxRightStepRad = Math.max(maxRightStepRad, Math.acos(dotR));

      // Twist angle: compare f.R against parallel-transported p.R
      const idealR = parallelTransportVector(p.R, p.T, f.T);
      const twistDot = Math.max(-1, Math.min(1, v3Dot(idealR, f.R)));
      totalTwistRad += Math.acos(twistDot);
    }
  }

  return {
    maxNormalStepRad,
    maxRightStepRad,
    minNormalDot,
    minRightDot,
    maxOrthoError,
    totalTwistRad,
    hasFlip: minNormalDot < 0 || minRightDot < 0 || maxNormalStepRad >= Math.PI * 0.45 || maxRightStepRad >= Math.PI * 0.45,
  };
}
