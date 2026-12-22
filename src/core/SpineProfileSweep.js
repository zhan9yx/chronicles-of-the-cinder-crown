/**
 * @file src/core/SpineProfileSweep.js
 * Explicit Cross-Section Sweeping, Rotation-Minimizing (Parallel Transport) & Frenet Frames,
 * Strict 1-Voxel Horizontal Y-Lofting (`loftY` / `loftYM`), and Perpendicular-Disk Swept Capsules.
 *
 * Solves legacy `sculptTaperedSpine` omitted-`ry` sphere bloat and neck collapse on steep or
 * near-vertical centerlines while remaining 100% pure JS (zero `three` imports, zero Unicode
 * emoji, zero middle-dot characters).
 */

export const SWEEP_FRAME_MODES = Object.freeze(['parallel_transport', 'frenet', 'world_y']);
export const SWEEP_SECTION_MODES = Object.freeze(['ellipse', 'superellipse', 'asymmetric']);

const BOUNDARY_EPS = 1e-5;
const MIN_EXPONENT = 0.25;
const MAX_EXPONENT = 16.0;

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clampInt(v, lo, hi) {
  const n = Math.floor(Number(v) || 0);
  return n < lo ? lo : n > hi ? hi : n;
}

function isPositiveFinite(v) {
  return typeof v === 'number' && Number.isFinite(v) && v > 0;
}

function assertPositiveFinite(v, label) {
  if (!isPositiveFinite(v)) {
    throw new RangeError(`${label} must be a finite positive number`);
  }
  return v;
}

function assertFiniteNumber(v, label) {
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    throw new RangeError(`${label} must be a finite number`);
  }
  return v;
}

function normalizeExponent(v, fallback, label) {
  if (v === undefined || v === null) return fallback;
  assertPositiveFinite(v, label);
  return v < MIN_EXPONENT ? MIN_EXPONENT : v > MAX_EXPONENT ? MAX_EXPONENT : v;
}

function packColorHexLocal(hexOrRgb) {
  if (typeof hexOrRgb === 'number' && Number.isFinite(hexOrRgb)) {
    return (hexOrRgb >>> 0) & 0x00ffffff;
  }
  if (typeof hexOrRgb === 'string') {
    const clean = hexOrRgb.trim().replace(/^#|^0x/i, '');
    const parsed = parseInt(clean, 16);
    if (Number.isFinite(parsed)) return (parsed >>> 0) & 0x00ffffff;
  }
  if (Array.isArray(hexOrRgb) && hexOrRgb.length >= 3) {
    const scale = hexOrRgb[0] <= 1 && hexOrRgb[1] <= 1 && hexOrRgb[2] <= 1 ? 255 : 1;
    const r = clampInt(Math.round(hexOrRgb[0] * scale), 0, 255);
    const g = clampInt(Math.round(hexOrRgb[1] * scale), 0, 255);
    const b = clampInt(Math.round(hexOrRgb[2] * scale), 0, 255);
    return ((r << 16) | (g << 8) | b) >>> 0;
  }
  return 0xb8afa0;
}

function lerpColorHexLocal(hexA, hexB, t) {
  const a = packColorHexLocal(hexA);
  const b = packColorHexLocal(hexB);
  const k = clamp01(t);
  const ar = (a >>> 16) & 0xff;
  const ag = (a >>> 8) & 0xff;
  const ab = a & 0xff;
  const br = (b >>> 16) & 0xff;
  const bg = (b >>> 8) & 0xff;
  const bb = b & 0xff;
  const r = clampInt(Math.round(ar + (br - ar) * k), 0, 255);
  const g = clampInt(Math.round(ag + (bg - ag) * k), 0, 255);
  const bl = clampInt(Math.round(ab + (bb - ab) * k), 0, 255);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

function vecSub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function vecDot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function vecCross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function vecLen(a) {
  return Math.hypot(a[0], a[1], a[2]);
}

function vecNormalize(a) {
  const len = Math.hypot(a[0], a[1], a[2]);
  if (!(len > 1e-12)) return null;
  return [a[0] / len, a[1] / len, a[2] / len];
}

function rotateAroundUnitAxis(vec, axis, cosA, sinA) {
  const kDotV = vecDot(axis, vec);
  const kCrossV = vecCross(axis, vec);
  const oneMinusC = 1 - cosA;
  return [
    vec[0] * cosA + kCrossV[0] * sinA + axis[0] * kDotV * oneMinusC,
    vec[1] * cosA + kCrossV[1] * sinA + axis[1] * kDotV * oneMinusC,
    vec[2] * cosA + kCrossV[2] * sinA + axis[2] * kDotV * oneMinusC,
  ];
}

function coerceVec3(value, label) {
  if (Array.isArray(value) && value.length >= 3) {
    return [
      assertFiniteNumber(value[0], `${label}[0]`),
      assertFiniteNumber(value[1], `${label}[1]`),
      assertFiniteNumber(value[2], `${label}[2]`),
    ];
  }
  if (value && typeof value === 'object') {
    return [
      assertFiniteNumber(value.x, `${label}.x`),
      assertFiniteNumber(value.y, `${label}.y`),
      assertFiniteNumber(value.z, `${label}.z`),
    ];
  }
  throw new TypeError(`${label} must be a 3-element array or { x, y, z } object`);
}

function parseOrigin(options) {
  if (options.origin !== undefined && options.origin !== null) {
    return coerceVec3(options.origin, 'options.origin');
  }
  const ox = options.originX ?? options.cx ?? 0;
  const oy = options.originY ?? options.cy ?? 0;
  const oz = options.originZ ?? options.cz ?? 0;
  return [
    assertFiniteNumber(ox, 'originX'),
    assertFiniteNumber(oy, 'originY'),
    assertFiniteNumber(oz, 'originZ'),
  ];
}

function resolveScaleFactor(grid, units) {
  if (units === 'voxels' || units === undefined) return 1;
  if (units === 'meters') {
    const vs = Number(grid?.voxelSizeMeters);
    if (!isPositiveFinite(vs)) {
      throw new RangeError('grid.voxelSizeMeters must be a finite positive number when units === "meters"');
    }
    return 1 / vs;
  }
  throw new RangeError(`Unsupported units "${units}"; expected "voxels" or "meters"`);
}

function ellipsoidSemiAxisAlong(dir, rx, ry, rz) {
  const q = (dir[0] / rx) ** 2 + (dir[1] / ry) ** 2 + (dir[2] / rz) ** 2;
  if (!(q > 0) || !Number.isFinite(q)) {
    throw new RangeError('Degenerate ellipsoid semi-axis projection');
  }
  return 1 / Math.sqrt(q);
}

function buildInitialFrame(t0, options = {}) {
  const upHint = options.vHint ?? options.upHint ?? null;
  const rightHint = options.uHint ?? options.rightHint ?? null;

  if (upHint !== null) {
    const hint = coerceVec3(upHint, 'options.upHint');
    const dot = vecDot(hint, t0);
    const vProj = vecNormalize([hint[0] - dot * t0[0], hint[1] - dot * t0[1], hint[2] - dot * t0[2]]);
    if (vProj) {
      const u = vecNormalize(vecCross(vProj, t0));
      if (u) {
        const v = vecNormalize(vecCross(t0, u));
        return { uAxis: u, vAxis: v };
      }
    }
  }

  if (rightHint !== null) {
    const hint = coerceVec3(rightHint, 'options.rightHint');
    const dot = vecDot(hint, t0);
    const uProj = vecNormalize([hint[0] - dot * t0[0], hint[1] - dot * t0[1], hint[2] - dot * t0[2]]);
    if (uProj) {
      const v = vecNormalize(vecCross(t0, uProj));
      if (v) {
        const u = vecNormalize(vecCross(v, t0));
        return { uAxis: u, vAxis: v };
      }
    }
  }

  // Continuous default orientation in right-handed Y-up (+Z forward):
  // - Non-vertical: project +Y into the cross-section plane as +V (dorsal/up), U = V x T (+X right on +Z spine).
  // - Near-vertical (|T.y| >= 0.98): anchor U = +X (right), V = T x U (-Z dorsal/back on +Y spine).
  // Both branches agree continuously across the entire (+Z -> +Y) pitch arc!
  if (Math.abs(t0[1]) < 0.98) {
    const vProj = vecNormalize([-t0[1] * t0[0], 1 - t0[1] * t0[1], -t0[1] * t0[2]]);
    const u = vecNormalize(vecCross(vProj, t0));
    const v = vecNormalize(vecCross(t0, u));
    return { uAxis: u, vAxis: v };
  }

  const refRight = Math.abs(t0[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1];
  const dotR = vecDot(refRight, t0);
  const u = vecNormalize([
    refRight[0] - dotR * t0[0],
    refRight[1] - dotR * t0[1],
    refRight[2] - dotR * t0[2],
  ]);
  const v = vecNormalize(vecCross(t0, u));
  return { uAxis: u, vAxis: v };
}

function transportVector(uPrev, tPrev, tNext) {
  const c = Math.max(-1, Math.min(1, vecDot(tPrev, tNext)));
  const axis = vecCross(tPrev, tNext);
  const s = vecLen(axis);

  let uNext;
  if (s < 1e-9) {
    if (c >= 0) {
      uNext = uPrev;
    } else {
      // Exact 180-degree reversal: keep U fixed, flip V via T x U.
      uNext = uPrev;
    }
  } else {
    const k = [axis[0] / s, axis[1] / s, axis[2] / s];
    uNext = rotateAroundUnitAxis(uPrev, k, c, s);
  }

  // Re-orthonormalize against tNext so floating-point drift never accumulates.
  const proj = vecDot(uNext, tNext);
  let uOrtho = vecNormalize([
    uNext[0] - proj * tNext[0],
    uNext[1] - proj * tNext[1],
    uNext[2] - proj * tNext[2],
  ]);
  if (!uOrtho) {
    uOrtho = buildInitialFrame(tNext).uAxis;
  }
  const vOrtho = vecNormalize(vecCross(tNext, uOrtho));
  return { uAxis: uOrtho, vAxis: vOrtho };
}

function interpolateFrame(frameA, frameB, t, frameMode) {
  if (frameMode === 'world_y') {
    return {
      tangent: frameA.tangent,
      uAxis: frameA.uAxis,
      vAxis: frameA.vAxis,
    };
  }
  const k = clamp01(t);
  const tA = frameA.tangent;
  const tB = frameB.tangent;
  const c = Math.max(-1, Math.min(1, vecDot(tA, tB)));
  const axis = vecCross(tA, tB);
  const s = vecLen(axis);

  let tangent;
  let uAxis;
  if (s < 1e-9) {
    tangent = k < 0.5 ? tA : tB;
    uAxis = frameA.uAxis;
  } else {
    const angle = Math.atan2(s, c);
    const unitAxis = [axis[0] / s, axis[1] / s, axis[2] / s];
    const cosK = Math.cos(angle * k);
    const sinK = Math.sin(angle * k);
    tangent = vecNormalize(rotateAroundUnitAxis(tA, unitAxis, cosK, sinK)) || tA;
    uAxis = rotateAroundUnitAxis(frameA.uAxis, unitAxis, cosK, sinK);
  }

  // Re-orthonormalize transported U against interpolated tangent
  const dotUT = vecDot(uAxis, tangent);
  uAxis = vecNormalize([
    uAxis[0] - dotUT * tangent[0],
    uAxis[1] - dotUT * tangent[1],
    uAxis[2] - dotUT * tangent[2],
  ]) || frameA.uAxis;
  let vAxis = vecNormalize(vecCross(tangent, uAxis));

  // If frameB has residual twist relative to transported frameA (e.g. Frenet torsion),
  // interpolate that twist smoothly across the segment.
  if (frameMode === 'frenet') {
    const transportedAtEnd = transportVector(frameA.uAxis, tA, tB);
    const twistCos = vecDot(frameB.uAxis, transportedAtEnd.uAxis);
    const twistSin = vecDot(frameB.uAxis, transportedAtEnd.vAxis);
    const twist = Math.atan2(twistSin, twistCos);
    if (Math.abs(twist) > 1e-7) {
      const ct = Math.cos(twist * k);
      const st = Math.sin(twist * k);
      const uTwisted = [
        uAxis[0] * ct + vAxis[0] * st,
        uAxis[1] * ct + vAxis[1] * st,
        uAxis[2] * ct + vAxis[2] * st,
      ];
      uAxis = vecNormalize(uTwisted) || uAxis;
      vAxis = vecNormalize(vecCross(tangent, uAxis));
    }
  }

  return { tangent, uAxis, vAxis };
}

/**
 * Validates that every point in `points` explicitly provides finite positive `{ rx, ry, rz }`
 * with zero implicit `r` or missing-axis fallback.
 */
export function validateExplicitThreeAxisRadii(points) {
  if (!Array.isArray(points) || points.length < 2) {
    throw new RangeError('Spine path must be an array with at least 2 control points');
  }
  for (let i = 0; i < points.length; i += 1) {
    const pt = points[i];
    if (!pt || typeof pt !== 'object') {
      throw new TypeError(`Spine point[${i}] must be an object`);
    }
    assertFiniteNumber(pt.x, `point[${i}].x`);
    assertFiniteNumber(pt.y, `point[${i}].y`);
    assertFiniteNumber(pt.z, `point[${i}].z`);
    if (pt.rx === undefined || pt.ry === undefined || pt.rz === undefined) {
      throw new RangeError(
        `Spine point[${i}] must explicitly declare finite positive rx, ry, and rz when requireExplicitRadii is enabled`
      );
    }
    assertPositiveFinite(pt.rx, `point[${i}].rx`);
    assertPositiveFinite(pt.ry, `point[${i}].ry`);
    assertPositiveFinite(pt.rz, `point[${i}].rz`);
  }
}

/**
 * Validates a single `SpineSample` and resolves its explicit cross-section specification.
 *
 * Supported explicit radius forms when `requireExplicitRadii === true`:
 *  1. Local frame cross-section: `{ ru, rv }` (or asymmetric `{ ru | (ruPos, ruNeg), rv | (rvPos, rvNeg) | (rvDorsal, rvVentral) }`)
 *  2. Full 3-axis radii: `{ rx, ry, rz }` (projected analytically onto local `(U, V)` plane)
 *  3. World-Y horizontal cross-section (`frame === 'world_y'`): `{ rx, rz }` or `{ rx, rzF, rzB }`
 *
 * Missing axes or single-scalar `{ r }` shortcuts are rejected when `requireExplicitRadii === true`.
 */
export function validateExplicitSample(sample, index = 0, options = {}) {
  const frameMode = options.frame ?? 'parallel_transport';
  const sectionMode = options.section ?? 'ellipse';
  const requireExplicitRadii = options.requireExplicitRadii !== false;
  const scale = options.scale ?? 1;
  const origin = options.origin ?? [0, 0, 0];

  if (!SWEEP_FRAME_MODES.includes(frameMode)) {
    throw new RangeError(`Unsupported frame mode "${frameMode}"`);
  }
  if (!SWEEP_SECTION_MODES.includes(sectionMode)) {
    throw new RangeError(`Unsupported section mode "${sectionMode}"`);
  }
  if (!sample || typeof sample !== 'object') {
    throw new TypeError(`SpineSample[${index}] must be an object`);
  }

  const x = assertFiniteNumber(sample.x, `path[${index}].x`) * scale + origin[0];
  const y = assertFiniteNumber(sample.y, `path[${index}].y`) * scale + origin[1];
  const z = assertFiniteNumber(sample.z, `path[${index}].z`) * scale + origin[2];

  // Validate any supplied radius fields up front so NaN/Infinity/<=0 can never silently pass.
  const radiusKeys = [
    'r', 'rx', 'ry', 'rz', 'ru', 'rv',
    'ruPos', 'ruNeg', 'rvPos', 'rvNeg',
    'rvDorsal', 'rvVentral', 'rzF', 'rzB',
  ];
  for (const key of radiusKeys) {
    if (sample[key] !== undefined) {
      assertPositiveFinite(sample[key], `path[${index}].${key}`);
    }
  }

  const baseExp = normalizeExponent(sample.power ?? sample.exp, 2.0, `path[${index}].exp`);
  const expU = normalizeExponent(sample.expU, baseExp, `path[${index}].expU`);
  const expV = normalizeExponent(sample.expV, baseExp, `path[${index}].expV`);
  const expUPos = normalizeExponent(sample.expUPos, expU, `path[${index}].expUPos`);
  const expUNeg = normalizeExponent(sample.expUNeg, expU, `path[${index}].expUNeg`);
  const expVPos = normalizeExponent(
    sample.expVPos ?? sample.expF ?? sample.expDorsal,
    expV,
    `path[${index}].expVPos`
  );
  const expVNeg = normalizeExponent(
    sample.expVNeg ?? sample.expB ?? sample.expVentral,
    expV,
    `path[${index}].expVNeg`
  );

  // Determine how cross-section radii are provided.
  const hasExplicitU = sample.ru !== undefined || (sample.ruPos !== undefined && sample.ruNeg !== undefined);
  const hasExplicitV =
    sample.rv !== undefined ||
    (sample.rvPos !== undefined && sample.rvNeg !== undefined) ||
    (sample.rvDorsal !== undefined && sample.rvVentral !== undefined);
  const hasFullThreeAxis = sample.rx !== undefined && sample.ry !== undefined && sample.rz !== undefined;
  const hasWorldYSection =
    frameMode === 'world_y' &&
    sample.rx !== undefined &&
    (sample.rz !== undefined || (sample.rzF !== undefined && sample.rzB !== undefined));

  let radiusKind;
  let ruPos;
  let ruNeg;
  let rvPos;
  let rvNeg;
  let rx = null;
  let ry = null;
  let rz = null;

  if (hasExplicitU && hasExplicitV) {
    radiusKind = 'frame_uv';
    ruPos = (sample.ruPos ?? sample.ru) * scale;
    ruNeg = (sample.ruNeg ?? sample.ru) * scale;
    rvPos = (sample.rvPos ?? sample.rvDorsal ?? sample.rv) * scale;
    rvNeg = (sample.rvNeg ?? sample.rvVentral ?? sample.rv) * scale;
  } else if (hasWorldYSection) {
    radiusKind = 'frame_uv';
    ruPos = (sample.ruPos ?? sample.rx) * scale;
    ruNeg = (sample.ruNeg ?? sample.rx) * scale;
    rvPos = (sample.rzF ?? sample.rvPos ?? sample.rz) * scale;
    rvNeg = (sample.rzB ?? sample.rvNeg ?? sample.rz) * scale;
  } else if (hasFullThreeAxis) {
    radiusKind = 'three_axis';
    rx = sample.rx * scale;
    ry = sample.ry * scale;
    rz = sample.rz * scale;
    ruPos = sample.ruPos !== undefined ? sample.ruPos * scale : rx;
    ruNeg = sample.ruNeg !== undefined ? sample.ruNeg * scale : rx;
    rvPos = sample.rvPos !== undefined
      ? sample.rvPos * scale
      : (sample.rzF !== undefined ? sample.rzF * scale : rz);
    rvNeg = sample.rvNeg !== undefined
      ? sample.rvNeg * scale
      : (sample.rzB !== undefined ? sample.rzB * scale : rz);
  } else if (!requireExplicitRadii) {
    const fallbackU = sample.ruPos ?? sample.ru ?? sample.rx ?? sample.r;
    const fallbackV =
      sample.rvPos ?? sample.rvDorsal ?? sample.rv ?? sample.rzF ?? sample.rz ?? sample.ry ?? sample.rx ?? sample.r;
    if (!isPositiveFinite(fallbackU) || !isPositiveFinite(fallbackV)) {
      throw new RangeError(`path[${index}] must specify at least one finite positive radius`);
    }
    radiusKind = 'frame_uv';
    ruPos = fallbackU * scale;
    ruNeg = (sample.ruNeg ?? fallbackU) * scale;
    rvPos = fallbackV * scale;
    rvNeg = (sample.rvNeg ?? sample.rvVentral ?? sample.rzB ?? fallbackV) * scale;
  } else {
    throw new RangeError(
      `path[${index}] is missing explicit cross-section radii (provide { ru, rv }, asymmetric { ru, rvPos, rvNeg }, full { rx, ry, rz }, or { rx, rz/rzF+rzB } for world_y)`
    );
  }

  return {
    point: [x, y, z],
    radiusKind,
    rx,
    ry,
    rz,
    ruPos,
    ruNeg,
    rvPos,
    rvNeg,
    expUPos,
    expUNeg,
    expVPos,
    expVNeg,
    color: sample.color,
  };
}

function resolveFrameRadii(spec, uAxis, vAxis) {
  if (spec.radiusKind !== 'three_axis') {
    return {
      ruPos: spec.ruPos,
      ruNeg: spec.ruNeg,
      rvPos: spec.rvPos,
      rvNeg: spec.rvNeg,
      expUPos: spec.expUPos,
      expUNeg: spec.expUNeg,
      expVPos: spec.expVPos,
      expVNeg: spec.expVNeg,
    };
  }
  const ru = ellipsoidSemiAxisAlong(uAxis, spec.rx, spec.ry, spec.rz);
  const rv = ellipsoidSemiAxisAlong(vAxis, spec.rx, spec.ry, spec.rz);
  return {
    ruPos: ru,
    ruNeg: ru,
    rvPos: rv,
    rvNeg: rv,
    expUPos: spec.expUPos,
    expUNeg: spec.expUNeg,
    expVPos: spec.expVPos,
    expVNeg: spec.expVNeg,
  };
}

/**
 * Evaluates normalized implicit cross-section distance `d` (`d <= 1.0` means inside).
 */
export function evaluateSectionDistance(u, v, sectionSpec, sectionMode = 'ellipse') {
  if (sectionMode === 'ellipse') {
    const au = sectionSpec.ruPos;
    const av = sectionSpec.rvPos;
    const nu = u / au;
    const nv = v / av;
    return nu * nu + nv * nv;
  }

  if (sectionMode === 'superellipse') {
    const au = sectionSpec.ruPos;
    const av = sectionSpec.rvPos;
    const expU = sectionSpec.expUPos;
    const expV = sectionSpec.expVPos;
    const nu = Math.abs(u / au);
    const nv = Math.abs(v / av);
    const termU = expU === 2 ? nu * nu : Math.pow(nu, expU);
    const termV = expV === 2 ? nv * nv : Math.pow(nv, expV);
    return termU + termV;
  }

  // Asymmetric superellipse: independent radii and exponents for +/-U and +/-V half-spaces.
  const au = u >= 0 ? sectionSpec.ruPos : sectionSpec.ruNeg;
  const av = v >= 0 ? sectionSpec.rvPos : sectionSpec.rvNeg;
  const expU = u >= 0 ? sectionSpec.expUPos : sectionSpec.expUNeg;
  const expV = v >= 0 ? sectionSpec.expVPos : sectionSpec.expVNeg;
  const nu = Math.abs(u / au);
  const nv = Math.abs(v / av);
  const termU = expU === 2 ? nu * nu : Math.pow(nu, expU);
  const termV = expV === 2 ? nv * nv : Math.pow(nv, expV);
  return termU + termV;
}

/**
 * Computes orthonormal centerline frames `(tangent, uAxis, vAxis)` along `path`.
 * Supports `'parallel_transport'` (rotation-minimizing frame, default), `'frenet'`, and `'world_y'`.
 */
export function computeSweepFrames(path, options = {}) {
  if (!Array.isArray(path) || path.length < 2) {
    throw new RangeError('computeSweepFrames requires a path array with at least 2 points');
  }
  const frameMode = options.frame ?? 'parallel_transport';
  if (!SWEEP_FRAME_MODES.includes(frameMode)) {
    throw new RangeError(`Unsupported frame mode "${frameMode}"`);
  }

  const n = path.length;
  const pts = new Array(n);
  for (let i = 0; i < n; i += 1) {
    pts[i] = coerceVec3(path[i], `path[${i}]`);
  }

  // Compute segment directions and cumulative arc lengths.
  const segDirs = new Array(n - 1);
  const segLens = new Array(n - 1);
  const arcLengths = new Float64Array(n);
  let totalLen = 0;
  for (let i = 0; i < n - 1; i += 1) {
    const diff = vecSub(pts[i + 1], pts[i]);
    const len = vecLen(diff);
    segLens[i] = len;
    segDirs[i] = len > 1e-9 ? [diff[0] / len, diff[1] / len, diff[2] / len] : null;
    totalLen += len;
    arcLengths[i + 1] = totalLen;
  }

  if (!(totalLen > 1e-9)) {
    throw new RangeError('Centerline path must have positive total arc length');
  }

  // Fill any zero-length segment directions from nearest valid neighbor.
  let firstValid = null;
  for (let i = 0; i < n - 1; i += 1) {
    if (segDirs[i]) {
      firstValid = segDirs[i];
      break;
    }
  }
  let lastDir = firstValid;
  for (let i = 0; i < n - 1; i += 1) {
    if (segDirs[i]) lastDir = segDirs[i];
    else segDirs[i] = lastDir;
  }

  if (frameMode === 'world_y') {
    const dyTotal = pts[n - 1][1] - pts[0][1];
    const tSign = dyTotal < 0 ? -1 : 1;
    const frames = new Array(n);
    for (let i = 0; i < n; i += 1) {
      frames[i] = {
        point: pts[i],
        tangent: [0, tSign, 0],
        uAxis: [1, 0, 0],
        vAxis: [0, 0, 1],
        arcLength: arcLengths[i],
        t: arcLengths[i] / totalLen,
      };
    }
    return frames;
  }

  // Vertex tangents via normalized bisector of incoming and outgoing segment directions.
  const tangents = new Array(n);
  tangents[0] = segDirs[0];
  tangents[n - 1] = segDirs[n - 2];
  for (let i = 1; i < n - 1; i += 1) {
    const prev = segDirs[i - 1];
    const next = segDirs[i];
    const sum = [prev[0] + next[0], prev[1] + next[1], prev[2] + next[2]];
    tangents[i] = vecNormalize(sum) || prev;
  }

  const frames = new Array(n);
  const init = buildInitialFrame(tangents[0], options);
  frames[0] = {
    point: pts[0],
    tangent: tangents[0],
    uAxis: init.uAxis,
    vAxis: init.vAxis,
    arcLength: 0,
    t: 0,
  };

  if (frameMode === 'parallel_transport') {
    for (let i = 1; i < n; i += 1) {
      const prev = frames[i - 1];
      const nextBasis = transportVector(prev.uAxis, prev.tangent, tangents[i]);
      frames[i] = {
        point: pts[i],
        tangent: tangents[i],
        uAxis: nextBasis.uAxis,
        vAxis: nextBasis.vAxis,
        arcLength: arcLengths[i],
        t: arcLengths[i] / totalLen,
      };
    }
    return frames;
  }

  // Classical Frenet-Serret frame with curvature-free straight-segment carryover.
  for (let i = 0; i < n; i += 1) {
    const tCur = tangents[i];
    const tPrev = i > 0 ? tangents[i - 1] : tangents[0];
    const tNext = i + 1 < n ? tangents[i + 1] : tangents[n - 1];
    const dT = vecSub(tNext, tPrev);
    const dotCur = vecDot(dT, tCur);
    const kPerp = [dT[0] - dotCur * tCur[0], dT[1] - dotCur * tCur[1], dT[2] - dotCur * tCur[2]];
    const kLen = vecLen(kPerp);

    if (kLen > 1e-6) {
      const vAxis = [kPerp[0] / kLen, kPerp[1] / kLen, kPerp[2] / kLen];
      const uAxis = vecNormalize(vecCross(vAxis, tCur));
      const vOrtho = vecNormalize(vecCross(tCur, uAxis));
      frames[i] = {
        point: pts[i],
        tangent: tCur,
        uAxis,
        vAxis: vOrtho,
        arcLength: arcLengths[i],
        t: arcLengths[i] / totalLen,
      };
    } else if (i > 0) {
      const prev = frames[i - 1];
      const nextBasis = transportVector(prev.uAxis, prev.tangent, tCur);
      frames[i] = {
        point: pts[i],
        tangent: tCur,
        uAxis: nextBasis.uAxis,
        vAxis: nextBasis.vAxis,
        arcLength: arcLengths[i],
        t: arcLengths[i] / totalLen,
      };
    }
  }
  return frames;
}

function resolveVoxelColor(ix, iy, iz, globalT, uNorm, vNorm, dist, segColor, colorOpt, colorFn) {
  if (colorFn) {
    return colorFn(ix, iy, iz, globalT, uNorm, vNorm, dist);
  }
  if (segColor !== undefined && segColor !== null) {
    return segColor;
  }
  return colorOpt;
}

/**
 * Sweeps explicit cross-sections along a 3D centerline polyline onto `grid`.
 *
 * Zero axial bloat: chest/pelvis wide cross-sections never bulge upward into slender necks.
 * Zero frame collapse: parallel-transport frame stays orthonormal and twist-free through
 * straight lines, inflection points, and steep/near-vertical centerlines.
 */
export function sweepProfile(grid, path, options = {}) {
  if (!grid || typeof grid.set !== 'function' || typeof grid.inBounds !== 'function') {
    throw new TypeError('sweepProfile requires a VoxelCraftGrid-compatible target');
  }
  if (!Array.isArray(path) || path.length < 2) {
    throw new RangeError('sweepProfile requires a path array with at least 2 SpineSamples');
  }

  const frameMode = options.frame ?? 'parallel_transport';
  const sectionMode = options.section ?? 'ellipse';
  const requireExplicitRadii = options.requireExplicitRadii !== false;
  const units = options.units ?? 'voxels';
  const scale = resolveScaleFactor(grid, units);
  const origin = parseOrigin(options);
  const matKey = options.matKey ?? 1;
  const defaultColor = options.color !== undefined ? options.color : 0x9aa4b0;
  const colorFn = typeof options.colorFn === 'function' ? options.colorFn : null;
  const filterFn = typeof options.filterFn === 'function' ? options.filterFn : null;
  const capStart = Boolean(options.capStart);
  const capEnd = Boolean(options.capEnd);

  const specs = new Array(path.length);
  for (let i = 0; i < path.length; i += 1) {
    specs[i] = validateExplicitSample(path[i], i, {
      frame: frameMode,
      section: sectionMode,
      requireExplicitRadii,
      scale,
      origin,
    });
  }

  const frames = computeSweepFrames(
    specs.map((s) => s.point),
    {
      frame: frameMode,
      upHint: options.upHint,
      vHint: options.vHint,
      rightHint: options.rightHint,
      uHint: options.uHint,
    }
  );

  const resolvedRadii = frames.map((fr, i) => resolveFrameRadii(specs[i], fr.uAxis, fr.vAxis));

  let voxelsWritten = 0;
  let minX = grid.dimX;
  let minY = grid.dimY;
  let minZ = grid.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;

  const writeVoxel = (ix, iy, iz, col) => {
    if (col === null || col === undefined) return;
    if (!grid.inBounds(ix, iy, iz)) return;
    grid.set(ix, iy, iz, col, matKey);
    voxelsWritten += 1;
    if (ix < minX) minX = ix;
    if (iy < minY) minY = iy;
    if (iz < minZ) minZ = iz;
    if (ix > maxX) maxX = ix;
    if (iy > maxY) maxY = iy;
    if (iz > maxZ) maxZ = iz;
  };

  // Strict 1-voxel-thick horizontal Y-plane sweep when frame === 'world_y'
  if (frameMode === 'world_y') {
    for (let seg = 0; seg < specs.length - 1; seg += 1) {
      const a = specs[seg];
      const b = specs[seg + 1];
      const ra = resolvedRadii[seg];
      const rb = resolvedRadii[seg + 1];
      const yLo = clampInt(Math.ceil(Math.min(a.point[1], b.point[1]) - BOUNDARY_EPS), 0, grid.dimY - 1);
      const yHi = clampInt(Math.floor(Math.max(a.point[1], b.point[1]) + BOUNDARY_EPS), 0, grid.dimY - 1);
      const dy = b.point[1] - a.point[1];
      const hasSpanY = Math.abs(dy) > 1e-8;

      for (let iy = yLo; iy <= yHi; iy += 1) {
        const t = hasSpanY ? clamp01((iy - a.point[1]) / dy) : 0;
        const globalT = (seg + t) / (specs.length - 1);
        const cx = a.point[0] + (b.point[0] - a.point[0]) * t;
        const cz = a.point[2] + (b.point[2] - a.point[2]) * t;
        const sec = {
          ruPos: ra.ruPos + (rb.ruPos - ra.ruPos) * t,
          ruNeg: ra.ruNeg + (rb.ruNeg - ra.ruNeg) * t,
          rvPos: ra.rvPos + (rb.rvPos - ra.rvPos) * t,
          rvNeg: ra.rvNeg + (rb.rvNeg - ra.rvNeg) * t,
          expUPos: ra.expUPos + (rb.expUPos - ra.expUPos) * t,
          expUNeg: ra.expUNeg + (rb.expUNeg - ra.expUNeg) * t,
          expVPos: ra.expVPos + (rb.expVPos - ra.expVPos) * t,
          expVNeg: ra.expVNeg + (rb.expVNeg - ra.expVNeg) * t,
        };
        const segColor =
          a.color !== undefined && b.color !== undefined && typeof a.color !== 'function' && typeof b.color !== 'function'
            ? lerpColorHexLocal(a.color, b.color, t)
            : (a.color ?? b.color);

        const ix0 = clampInt(Math.floor(cx - sec.ruNeg), 0, grid.dimX - 1);
        const ix1 = clampInt(Math.ceil(cx + sec.ruPos), 0, grid.dimX - 1);
        const iz0 = clampInt(Math.floor(cz - sec.rvNeg), 0, grid.dimZ - 1);
        const iz1 = clampInt(Math.ceil(cz + sec.rvPos), 0, grid.dimZ - 1);

        for (let iz = iz0; iz <= iz1; iz += 1) {
          const v = iz - cz;
          for (let ix = ix0; ix <= ix1; ix += 1) {
            const u = ix - cx;
            const d = evaluateSectionDistance(u, v, sec, sectionMode);
            if (d <= 1.0 + BOUNDARY_EPS) {
              const uNorm = u / (u >= 0 ? sec.ruPos : sec.ruNeg);
              const vNorm = v / (v >= 0 ? sec.rvPos : sec.rvNeg);
              if (filterFn && !filterFn(ix, iy, iz, globalT, uNorm, vNorm, d)) continue;
              const col = resolveVoxelColor(ix, iy, iz, globalT, uNorm, vNorm, d, segColor, defaultColor, colorFn);
              writeVoxel(ix, iy, iz, col);
            }
          }
        }
      }
    }

    return {
      voxelsWritten,
      frameCount: frames.length,
      frameMode,
      sectionMode,
      boundsVoxels: maxX >= minX
        ? { min: [minX, minY, minZ], max: [maxX, maxY, maxZ] }
        : null,
    };
  }

  // 3D Parallel-Transport or Frenet cross-section sweep with bisector-slab miter sealing.
  const lastSegIdx = specs.length - 2;
  for (let seg = 0; seg <= lastSegIdx; seg += 1) {
    const fA = frames[seg];
    const fB = frames[seg + 1];
    const sA = specs[seg];
    const sB = specs[seg + 1];
    const rA = resolvedRadii[seg];
    const rB = resolvedRadii[seg + 1];
    const segVec = vecSub(fB.point, fA.point);
    const segLen = vecLen(segVec);
    if (!(segLen > 1e-8)) continue;

    const maxR = Math.max(
      rA.ruPos, rA.ruNeg, rA.rvPos, rA.rvNeg,
      rB.ruPos, rB.ruNeg, rB.rvPos, rB.rvNeg
    );
    const dotT = Math.max(-1, Math.min(1, vecDot(fA.tangent, fB.tangent)));
    const bendAngle = Math.acos(dotT);
    const halfBend = bendAngle * 0.5;
    const capR0 = options.capRadiusStart != null
      ? assertPositiveFinite(options.capRadiusStart, 'options.capRadiusStart') * scale
      : Math.min(rA.ruPos, rA.ruNeg, rA.rvPos, rA.rvNeg);
    const capR1 = options.capRadiusEnd != null
      ? assertPositiveFinite(options.capRadiusEnd, 'options.capRadiusEnd') * scale
      : Math.min(rB.ruPos, rB.ruNeg, rB.rvPos, rB.rvNeg);

    const capPad = Math.max(capStart ? capR0 : 0, capEnd ? capR1 : 0);
    const pad = Math.ceil(maxR * (1 + Math.min(0.6, Math.tan(Math.min(halfBend, 0.85)))) + capPad) + 1;
    const x0 = clampInt(Math.floor(Math.min(fA.point[0], fB.point[0]) - pad), 0, grid.dimX - 1);
    const x1 = clampInt(Math.ceil(Math.max(fA.point[0], fB.point[0]) + pad), 0, grid.dimX - 1);
    const y0 = clampInt(Math.floor(Math.min(fA.point[1], fB.point[1]) - pad), 0, grid.dimY - 1);
    const y1 = clampInt(Math.ceil(Math.max(fA.point[1], fB.point[1]) + pad), 0, grid.dimY - 1);
    const z0 = clampInt(Math.floor(Math.min(fA.point[2], fB.point[2]) - pad), 0, grid.dimZ - 1);
    const z1 = clampInt(Math.ceil(Math.max(fA.point[2], fB.point[2]) + pad), 0, grid.dimZ - 1);

    const maxAxialDrift = Math.max(
      0.75,
      maxR * Math.tan(Math.min(halfBend, 1.0)) + 0.5 * segLen * (1 - Math.cos(halfBend)) + 0.5
    );

    const hasCapStart = seg === 0 && capStart;
    const hasCapEnd = seg === lastSegIdx && capEnd;

    for (let iy = y0; iy <= y1; iy += 1) {
      for (let iz = z0; iz <= z1; iz += 1) {
        for (let ix = x0; ix <= x1; ix += 1) {
          const daX = ix - fA.point[0];
          const daY = iy - fA.point[1];
          const daZ = iz - fA.point[2];
          const sStart = daX * fA.tangent[0] + daY * fA.tangent[1] + daZ * fA.tangent[2];

          const dbX = fB.point[0] - ix;
          const dbY = fB.point[1] - iy;
          const dbZ = fB.point[2] - iz;
          const sEnd = dbX * fB.tangent[0] + dbY * fB.tangent[1] + dbZ * fB.tangent[2];

          if (sStart >= -BOUNDARY_EPS && sEnd >= -BOUNDARY_EPS) {
            const denom = sStart + sEnd;
            const t = denom > 1e-8 ? clamp01(sStart / denom) : 0.5;
            const globalT = (seg + t) / (specs.length - 1);
            const cx = fA.point[0] + segVec[0] * t;
            const cy = fA.point[1] + segVec[1] * t;
            const cz = fA.point[2] + segVec[2] * t;

            const fr = interpolateFrame(fA, fB, t, frameMode);
            const dx = ix - cx;
            const dy = iy - cy;
            const dz = iz - cz;
            const w = dx * fr.tangent[0] + dy * fr.tangent[1] + dz * fr.tangent[2];
            if (Math.abs(w) > maxAxialDrift) continue;

            const u = dx * fr.uAxis[0] + dy * fr.uAxis[1] + dz * fr.uAxis[2];
            const v = dx * fr.vAxis[0] + dy * fr.vAxis[1] + dz * fr.vAxis[2];
            const sec = {
              ruPos: rA.ruPos + (rB.ruPos - rA.ruPos) * t,
              ruNeg: rA.ruNeg + (rB.ruNeg - rA.ruNeg) * t,
              rvPos: rA.rvPos + (rB.rvPos - rA.rvPos) * t,
              rvNeg: rA.rvNeg + (rB.rvNeg - rA.rvNeg) * t,
              expUPos: rA.expUPos + (rB.expUPos - rA.expUPos) * t,
              expUNeg: rA.expUNeg + (rB.expUNeg - rA.expUNeg) * t,
              expVPos: rA.expVPos + (rB.expVPos - rA.expVPos) * t,
              expVNeg: rA.expVNeg + (rB.expVNeg - rA.expVNeg) * t,
            };

            const d = evaluateSectionDistance(u, v, sec, sectionMode);
            if (d <= 1.0 + BOUNDARY_EPS) {
              const uNorm = u / (u >= 0 ? sec.ruPos : sec.ruNeg);
              const vNorm = v / (v >= 0 ? sec.rvPos : sec.rvNeg);
              if (filterFn && !filterFn(ix, iy, iz, globalT, uNorm, vNorm, d)) continue;
              const segColor =
                sA.color !== undefined && sB.color !== undefined && typeof sA.color !== 'function' && typeof sB.color !== 'function'
                  ? lerpColorHexLocal(sA.color, sB.color, t)
                  : (sA.color ?? sB.color);
              const col = resolveVoxelColor(ix, iy, iz, globalT, uNorm, vNorm, d, segColor, defaultColor, colorFn);
              writeVoxel(ix, iy, iz, col);
            }
          } else if (hasCapStart && sStart < -BOUNDARY_EPS && -sStart <= capR0 + 1) {
            const u = daX * fA.uAxis[0] + daY * fA.uAxis[1] + daZ * fA.uAxis[2];
            const v = daX * fA.vAxis[0] + daY * fA.vAxis[1] + daZ * fA.vAxis[2];
            const wTerm = (sStart / capR0) ** 2;
            const d = evaluateSectionDistance(u, v, rA, sectionMode) + wTerm;
            if (d <= 1.0 + BOUNDARY_EPS) {
              const uNorm = u / (u >= 0 ? rA.ruPos : rA.ruNeg);
              const vNorm = v / (v >= 0 ? rA.rvPos : rA.rvNeg);
              if (filterFn && !filterFn(ix, iy, iz, 0, uNorm, vNorm, d)) continue;
              const col = resolveVoxelColor(ix, iy, iz, 0, uNorm, vNorm, d, sA.color, defaultColor, colorFn);
              writeVoxel(ix, iy, iz, col);
            }
          } else if (hasCapEnd && sEnd < -BOUNDARY_EPS && -sEnd <= capR1 + 1) {
            const qx = ix - fB.point[0];
            const qy = iy - fB.point[1];
            const qz = iz - fB.point[2];
            const u = qx * fB.uAxis[0] + qy * fB.uAxis[1] + qz * fB.uAxis[2];
            const v = qx * fB.vAxis[0] + qy * fB.vAxis[1] + qz * fB.vAxis[2];
            const wTerm = (sEnd / capR1) ** 2;
            const d = evaluateSectionDistance(u, v, rB, sectionMode) + wTerm;
            if (d <= 1.0 + BOUNDARY_EPS) {
              const uNorm = u / (u >= 0 ? rB.ruPos : rB.ruNeg);
              const vNorm = v / (v >= 0 ? rB.rvPos : rB.rvNeg);
              if (filterFn && !filterFn(ix, iy, iz, 1, uNorm, vNorm, d)) continue;
              const col = resolveVoxelColor(ix, iy, iz, 1, uNorm, vNorm, d, sB.color, defaultColor, colorFn);
              writeVoxel(ix, iy, iz, col);
            }
          }
        }
      }
    }
  }

  return {
    voxelsWritten,
    frameCount: frames.length,
    frameMode,
    sectionMode,
    boundsVoxels: maxX >= minX
      ? { min: [minX, minY, minZ], max: [maxX, maxY, maxZ] }
      : null,
  };
}

function parseLoftProfile(raw, sliceLabel, requireExplicitRadii) {
  if (Array.isArray(raw)) {
    if (raw.length >= 6) {
      const [cx, cz, rx, rzF, rzB, expF = 2.2, expB = 2.05] = raw;
      assertFiniteNumber(cx, `${sliceLabel}.cx`);
      assertFiniteNumber(cz, `${sliceLabel}.cz`);
      assertPositiveFinite(rx, `${sliceLabel}.rx`);
      assertPositiveFinite(rzF, `${sliceLabel}.rzF`);
      assertPositiveFinite(rzB, `${sliceLabel}.rzB`);
      return {
        cx,
        cz,
        rxPos: rx,
        rxNeg: rx,
        rzF,
        rzB,
        expUPos: normalizeExponent(expF, 2.2, `${sliceLabel}.expF`),
        expUNeg: normalizeExponent(expF, 2.2, `${sliceLabel}.expF`),
        expF: normalizeExponent(expF, 2.2, `${sliceLabel}.expF`),
        expB: normalizeExponent(expB, 2.05, `${sliceLabel}.expB`),
      };
    }
    if (raw.length >= 4) {
      const [cx, cz, rx, rz, exp = 2.0] = raw;
      assertFiniteNumber(cx, `${sliceLabel}.cx`);
      assertFiniteNumber(cz, `${sliceLabel}.cz`);
      assertPositiveFinite(rx, `${sliceLabel}.rx`);
      assertPositiveFinite(rz, `${sliceLabel}.rz`);
      const e = normalizeExponent(exp, 2.0, `${sliceLabel}.exp`);
      return { cx, cz, rxPos: rx, rxNeg: rx, rzF: rz, rzB: rz, expUPos: e, expUNeg: e, expF: e, expB: e };
    }
    throw new RangeError(`${sliceLabel} array profile must have at least 4 elements [cx, cz, rx, rz]`);
  }

  if (raw && typeof raw === 'object') {
    const cx = assertFiniteNumber(raw.cx ?? raw.x ?? 0, `${sliceLabel}.cx`);
    const cz = assertFiniteNumber(raw.cz ?? raw.z ?? 0, `${sliceLabel}.cz`);
    const rxPos = raw.rxPos ?? raw.ruPos ?? raw.rx ?? raw.ru;
    const rxNeg = raw.rxNeg ?? raw.ruNeg ?? raw.rx ?? raw.ru;
    const rzF = raw.rzF ?? raw.rvPos ?? raw.rz ?? raw.rv;
    const rzB = raw.rzB ?? raw.rvNeg ?? raw.rz ?? raw.rv;

    if (requireExplicitRadii && (rxPos === undefined || rxNeg === undefined || rzF === undefined || rzB === undefined)) {
      throw new RangeError(`${sliceLabel} must explicitly declare rx and rz (or rzF and rzB)`);
    }
    const uP = assertPositiveFinite(rxPos ?? raw.r, `${sliceLabel}.rxPos`);
    const uN = assertPositiveFinite(rxNeg ?? uP, `${sliceLabel}.rxNeg`);
    const vF = assertPositiveFinite(rzF ?? raw.r, `${sliceLabel}.rzF`);
    const vB = assertPositiveFinite(rzB ?? vF, `${sliceLabel}.rzB`);
    const baseExp = normalizeExponent(raw.exp ?? raw.power, 2.0, `${sliceLabel}.exp`);
    const expF = normalizeExponent(raw.expF ?? raw.expVPos, baseExp, `${sliceLabel}.expF`);
    const expB = normalizeExponent(raw.expB ?? raw.expVNeg, baseExp, `${sliceLabel}.expB`);
    const expUPos = normalizeExponent(raw.expUPos ?? raw.expU, expF, `${sliceLabel}.expUPos`);
    const expUNeg = normalizeExponent(raw.expUNeg ?? raw.expU, expF, `${sliceLabel}.expUNeg`);
    return { cx, cz, rxPos: uP, rxNeg: uN, rzF: vF, rzB: vB, expUPos, expUNeg, expF, expB };
  }

  throw new TypeError(`${sliceLabel} profileFn must return an array, object, or null`);
}

/**
 * Strict 1-voxel-thick horizontal cross-section loft along Y (zero vertical `ry` bloat).
 * Accepts symmetric or asymmetric front/back superellipse profiles at each Y slice.
 */
export function loftY(grid, y0, y1, profileFn, options = {}) {
  if (!grid || typeof grid.set !== 'function' || typeof grid.inBounds !== 'function') {
    throw new TypeError('loftY requires a VoxelCraftGrid-compatible target');
  }
  if (typeof profileFn !== 'function') {
    throw new TypeError('loftY requires a profileFn callback');
  }
  assertFiniteNumber(y0, 'y0');
  assertFiniteNumber(y1, 'y1');

  const units = options.units ?? 'voxels';
  const scale = resolveScaleFactor(grid, units);
  const origin = parseOrigin(options);
  const requireExplicitRadii = options.requireExplicitRadii !== false;
  const matKey = options.matKey ?? 1;
  const defaultColor = options.color !== undefined ? options.color : 0x9aa4b0;
  const colorFn = typeof options.colorFn === 'function' ? options.colorFn : null;
  const filterFn = typeof options.filterFn === 'function' ? options.filterFn : null;

  const gyStart = Math.round(Math.min(y0, y1) * scale + origin[1]);
  const gyEnd = Math.round(Math.max(y0, y1) * scale + origin[1]);
  const span = Math.max(1, gyEnd - gyStart);
  const invScale = 1 / scale;

  let voxelsWritten = 0;
  for (let iy = gyStart; iy <= gyEnd; iy += 1) {
    if (iy < 0 || iy >= grid.dimY) continue;
    const t = (iy - gyStart) / span;
    const yCoord = (iy - origin[1]) * invScale;
    const raw = profileFn(yCoord, t, iy);
    if (raw === null || raw === undefined) continue;

    const prof = parseLoftProfile(raw, `loftY(y=${iy})`, requireExplicitRadii);
    const gcx = prof.cx * scale + origin[0];
    const gcz = prof.cz * scale + origin[2];
    const rxPos = Math.max(0.5, prof.rxPos * scale);
    const rxNeg = Math.max(0.5, prof.rxNeg * scale);
    const rzF = Math.max(0.5, prof.rzF * scale);
    const rzB = Math.max(0.5, prof.rzB * scale);

    const ix0 = clampInt(Math.floor(gcx - rxNeg), 0, grid.dimX - 1);
    const ix1 = clampInt(Math.ceil(gcx + rxPos), 0, grid.dimX - 1);
    const iz0 = clampInt(Math.floor(gcz - rzB), 0, grid.dimZ - 1);
    const iz1 = clampInt(Math.ceil(gcz + rzF), 0, grid.dimZ - 1);

    for (let iz = iz0; iz <= iz1; iz += 1) {
      const isFront = iz >= gcz;
      const rz = isFront ? rzF : rzB;
      const expV = isFront ? prof.expF : prof.expB;
      const nz = Math.abs((iz - gcz) / rz);
      const nzP = expV === 2 ? nz * nz : Math.pow(nz, expV);
      if (nzP > 1.0 + BOUNDARY_EPS) continue;

      for (let ix = ix0; ix <= ix1; ix += 1) {
        const isRight = ix >= gcx;
        const rx = isRight ? rxPos : rxNeg;
        const expU = isRight ? prof.expUPos : prof.expUNeg;
        const nx = Math.abs((ix - gcx) / rx);
        const d = (expU === 2 ? nx * nx : Math.pow(nx, expU)) + nzP;
        if (d <= 1.0 + BOUNDARY_EPS) {
          const uNorm = (ix - gcx) / rx;
          const vNorm = (iz - gcz) / rz;
          if (filterFn && !filterFn(ix, iy, iz, (ix - origin[0]) * invScale, yCoord, (iz - origin[2]) * invScale, uNorm, vNorm, t, d)) {
            continue;
          }
          const col = colorFn
            ? colorFn(ix, iy, iz, (ix - origin[0]) * invScale, yCoord, (iz - origin[2]) * invScale, uNorm, vNorm, t, d)
            : defaultColor;
          if (col !== null && col !== undefined) {
            grid.set(ix, iy, iz, col, matKey);
            voxelsWritten += 1;
          }
        }
      }
    }
  }

  return { voxelsWritten, gyStart, gyEnd };
}

/**
 * Meter-space strict 1-voxel-thick horizontal cross-section loft along Y (`units: 'meters'`).
 */
export function loftYM(grid, y0M, y1M, profileFn, options = {}) {
  return loftY(grid, y0M, y1M, profileFn, { ...options, units: 'meters' });
}

function parseCapsuleRadius(r, label, scale) {
  if (typeof r === 'number') {
    const v = assertPositiveFinite(r, label) * scale;
    return { ru: v, rv: v, rCap: v };
  }
  if (r && typeof r === 'object') {
    if (r.ru !== undefined && r.rv !== undefined) {
      const ru = assertPositiveFinite(r.ru, `${label}.ru`) * scale;
      const rv = assertPositiveFinite(r.rv, `${label}.rv`) * scale;
      return { ru, rv, rCap: Math.min(ru, rv) };
    }
    if (r.rx !== undefined && r.ry !== undefined && r.rz !== undefined) {
      const rx = assertPositiveFinite(r.rx, `${label}.rx`) * scale;
      const ry = assertPositiveFinite(r.ry, `${label}.ry`) * scale;
      const rz = assertPositiveFinite(r.rz, `${label}.rz`) * scale;
      return { rx, ry, rz, rCap: Math.min(rx, ry, rz) };
    }
  }
  throw new RangeError(`${label} must be a finite positive number, { ru, rv }, or { rx, ry, rz }`);
}

/**
 * True 3D perpendicular-disk swept tapered capsule along segment `p0 -> p1`.
 * Supports perpendicular anisotropic cross-sections (`scaleU` / `scaleV` or explicit `{ ru, rv }`
 * / `{ rx, ry, rz }`), optional flush ends (`capEnds: false`), and superellipse exponents.
 */
export function sweepCapsule(grid, p0, p1, r0, r1, options = {}) {
  if (!grid || typeof grid.set !== 'function' || typeof grid.inBounds !== 'function') {
    throw new TypeError('sweepCapsule requires a VoxelCraftGrid-compatible target');
  }
  const units = options.units ?? 'voxels';
  const scale = resolveScaleFactor(grid, units);
  const origin = parseOrigin(options);
  const rawA = coerceVec3(p0, 'p0');
  const rawB = coerceVec3(p1, 'p1');
  const a = [rawA[0] * scale + origin[0], rawA[1] * scale + origin[1], rawA[2] * scale + origin[2]];
  const b = [rawB[0] * scale + origin[0], rawB[1] * scale + origin[1], rawB[2] * scale + origin[2]];

  const radA = parseCapsuleRadius(r0, 'r0', scale);
  const radB = parseCapsuleRadius(r1, 'r1', scale);
  const scaleU = assertPositiveFinite(options.scaleU ?? options.scaleX ?? 1.0, 'options.scaleU');
  const scaleV = assertPositiveFinite(options.scaleV ?? options.scaleZ ?? 1.0, 'options.scaleV');
  const power = normalizeExponent(options.power ?? options.exp, 2.0, 'options.power');
  const capEnds = options.capEnds !== false;
  const matKey = options.matKey ?? 1;
  const defaultColor = options.color !== undefined ? options.color : 0x9aa4b0;
  const colorFn = typeof options.colorFn === 'function' ? options.colorFn : null;
  const filterFn = typeof options.filterFn === 'function' ? options.filterFn : null;

  const seg = vecSub(b, a);
  const segLen = vecLen(seg);
  const tangent = segLen > 1e-9 ? [seg[0] / segLen, seg[1] / segLen, seg[2] / segLen] : [0, 1, 0];
  const basis = buildInitialFrame(tangent, options);

  const ru0 = (radA.rx !== undefined ? ellipsoidSemiAxisAlong(basis.uAxis, radA.rx, radA.ry, radA.rz) : radA.ru) * scaleU;
  const rv0 = (radA.rx !== undefined ? ellipsoidSemiAxisAlong(basis.vAxis, radA.rx, radA.ry, radA.rz) : radA.rv) * scaleV;
  const ru1 = (radB.rx !== undefined ? ellipsoidSemiAxisAlong(basis.uAxis, radB.rx, radB.ry, radB.rz) : radB.ru) * scaleU;
  const rv1 = (radB.rx !== undefined ? ellipsoidSemiAxisAlong(basis.vAxis, radB.rx, radB.ry, radB.rz) : radB.rv) * scaleV;
  const rCap0 = radA.rCap;
  const rCap1 = radB.rCap;

  const maxR = Math.max(ru0, rv0, ru1, rv1, capEnds ? Math.max(rCap0, rCap1) : 0);
  const pad = Math.ceil(maxR) + 1;
  const x0 = clampInt(Math.floor(Math.min(a[0], b[0]) - pad), 0, grid.dimX - 1);
  const x1 = clampInt(Math.ceil(Math.max(a[0], b[0]) + pad), 0, grid.dimX - 1);
  const y0 = clampInt(Math.floor(Math.min(a[1], b[1]) - pad), 0, grid.dimY - 1);
  const y1 = clampInt(Math.ceil(Math.max(a[1], b[1]) + pad), 0, grid.dimY - 1);
  const z0 = clampInt(Math.floor(Math.min(a[2], b[2]) - pad), 0, grid.dimZ - 1);
  const z1 = clampInt(Math.ceil(Math.max(a[2], b[2]) + pad), 0, grid.dimZ - 1);
  const invScale = 1 / scale;

  let voxelsWritten = 0;
  for (let iy = y0; iy <= y1; iy += 1) {
    for (let iz = z0; iz <= z1; iz += 1) {
      for (let ix = x0; ix <= x1; ix += 1) {
        const px = ix - a[0];
        const py = iy - a[1];
        const pz = iz - a[2];
        const s = px * tangent[0] + py * tangent[1] + pz * tangent[2];

        if (!capEnds && (s < -BOUNDARY_EPS || s > segLen + BOUNDARY_EPS)) continue;

        let t;
        let w = 0;
        let rCap = 1;
        if (segLen <= 1e-9) {
          t = 0;
          w = s;
          rCap = rCap0;
        } else if (s < 0) {
          t = 0;
          w = s;
          rCap = rCap0;
        } else if (s > segLen) {
          t = 1;
          w = s - segLen;
          rCap = rCap1;
        } else {
          t = s / segLen;
        }

        const qx = a[0] + seg[0] * t;
        const qy = a[1] + seg[1] * t;
        const qz = a[2] + seg[2] * t;
        const dx = ix - qx;
        const dy = iy - qy;
        const dz = iz - qz;
        const u = dx * basis.uAxis[0] + dy * basis.uAxis[1] + dz * basis.uAxis[2];
        const v = dx * basis.vAxis[0] + dy * basis.vAxis[1] + dz * basis.vAxis[2];

        const ru = ru0 + (ru1 - ru0) * t;
        const rv = rv0 + (rv1 - rv0) * t;
        const nu = Math.abs(u / ru);
        const nv = Math.abs(v / rv);
        const nw = w === 0 ? 0 : Math.abs(w / rCap);
        const d = power === 2
          ? (nu * nu + nv * nv + nw * nw)
          : (Math.pow(nu, power) + Math.pow(nv, power) + Math.pow(nw, power));

        if (d <= 1.0 + BOUNDARY_EPS) {
          if (filterFn && !filterFn(ix, iy, iz, (ix - origin[0]) * invScale, (iy - origin[1]) * invScale, (iz - origin[2]) * invScale, t, d)) {
            continue;
          }
          const col = colorFn
            ? colorFn(ix, iy, iz, t, u / ru, v / rv, d)
            : defaultColor;
          if (col !== null && col !== undefined) {
            grid.set(ix, iy, iz, col, matKey);
            voxelsWritten += 1;
          }
        }
      }
    }
  }

  return { voxelsWritten, segmentLengthVoxels: segLen };
}

/**
 * Meter-space perpendicular-disk swept capsule wrapper (`units: 'meters'`).
 */
export function capsuleM(grid, p0M, p1M, r0M, r1M, options = {}) {
  return sweepCapsule(grid, p0M, p1M, r0M, r1M, { ...options, units: 'meters' });
}

/**
 * Sweeps connected perpendicular capsules along a 3D polyline of points.
 */
export function sweepPolyCapsule(grid, points, options = {}) {
  if (!Array.isArray(points) || points.length < 2) {
    throw new RangeError('sweepPolyCapsule requires at least 2 points');
  }
  let voxelsWritten = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const r0 = a.r !== undefined ? a.r : (a.ru !== undefined ? { ru: a.ru, rv: a.rv } : { rx: a.rx, ry: a.ry, rz: a.rz });
    const r1 = b.r !== undefined ? b.r : (b.ru !== undefined ? { ru: b.ru, rv: b.rv } : { rx: b.rx, ry: b.ry, rz: b.rz });
    const res = sweepCapsule(grid, [a.x, a.y, a.z], [b.x, b.y, b.z], r0, r1, options);
    voxelsWritten += res.voxelsWritten;
  }
  return { voxelsWritten, segmentCount: points.length - 1 };
}

/**
 * Meter-space connected perpendicular capsule polyline wrapper (`units: 'meters'`).
 */
export function polyCapsuleM(grid, pointsM, options = {}) {
  return sweepPolyCapsule(grid, pointsM, { ...options, units: 'meters' });
}
