const MIN_SPINE_RADIUS = 0.55;
const DEFAULT_MIN_RADIUS = 1;
const MAX_LOD_STEP = 8;
const MAX_REVERSED_LOG = 8;
const EPS = 1e-6;
const roundDown = (v) => Math.floor(v * 1000 + 1e-9) / 1000;
const freeze = (v) => Object.freeze(v);
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const pickDefined = (a, b) => (a !== undefined ? a : b);

function readVec3(value) {
  if (Array.isArray(value)) {
    if (value.length < 3) return null;
    const [x, y, z] = value;
    return Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) ? [x, y, z] : null;
  }
  if (isPlainObject(value)) {
    const { x, y, z } = value;
    return Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) ? [x, y, z] : null;
  }
  return null;
}

function readBounds(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (!isPlainObject(raw)) return { ok: false, reason: 'invalid_bounds' };
  const lo = readVec3(raw.lo ?? raw.min);
  const hi = readVec3(raw.hi ?? raw.max);
  if (!lo || !hi) return { ok: false, reason: 'invalid_bounds' };
  for (let i = 0; i < 3; i += 1) {
    if (lo[i] > hi[i]) return { ok: false, reason: 'invalid_bounds' };
  }
  return { ok: true, value: { lo, hi } };
}

function intersectBounds(a, b) {
  if (!a) return { ok: true, value: b };
  if (!b) return { ok: true, value: a };
  const lo = [Math.max(a.lo[0], b.lo[0]), Math.max(a.lo[1], b.lo[1]), Math.max(a.lo[2], b.lo[2])];
  const hi = [Math.min(a.hi[0], b.hi[0]), Math.min(a.hi[1], b.hi[1]), Math.min(a.hi[2], b.hi[2])];
  for (let i = 0; i < 3; i += 1) {
    if (lo[i] > hi[i]) return { ok: false, reason: 'empty_bounds' };
  }
  return { ok: true, value: { lo, hi } };
}

function readVoxelSize(source) {
  const a = source.voxelSize;
  const b = source.voxelSizeMeters;
  if (a !== undefined && (!Number.isFinite(a) || a <= 0)) return { ok: false };
  if (b !== undefined && (!Number.isFinite(b) || b <= 0)) return { ok: false };
  if (a !== undefined && b !== undefined && Math.abs(a - b) > 1e-9) return { ok: false };
  return { ok: true, value: a !== undefined ? a : b };
}

function sampleSection(profile, cache, z) {
  const key = Math.round(z * 1e6);
  if (cache.has(key)) return cache.get(key);
  let section = null;
  try {
    const raw = profile(z);
    if (
      Array.isArray(raw) &&
      raw.length >= 3 &&
      Number.isFinite(raw[0]) &&
      Number.isFinite(raw[1]) &&
      Number.isFinite(raw[2]) &&
      raw[1] > 0 &&
      raw[2] > 0
    ) {
      section = [raw[0], raw[1], raw[2]];
    }
  } catch {
    section = null;
  }
  cache.set(key, section);
  return section;
}

function evaluateCondyleRadius(profile, cache, hinge, radius, params) {
  const [x0, y0, z0] = hinge;
  const { margin, centerX, bounds, tip } = params;
  const effR = Math.max(MIN_SPINE_RADIUS, radius);

  if (bounds) {
    if (
      y0 - effR < bounds.lo[1] - EPS ||
      y0 + effR > bounds.hi[1] + EPS ||
      z0 - effR < bounds.lo[2] - EPS ||
      z0 + effR > bounds.hi[2] + EPS
    ) {
      return {
        ok: false,
        reason: 'insufficient_clearance',
        detail: freeze({ axis: 'yz', radius: roundDown(effR) }),
      };
    }
  }

  if (Number.isFinite(tip) && z0 + effR + margin > tip + EPS) {
    return {
      ok: false,
      reason: 'hinge_past_tip',
      detail: freeze({ z0, tip, radius: roundDown(effR), margin }),
    };
  }

  const zSamples = new Set([z0, z0 - effR, z0 + effR]);
  for (let z = Math.ceil(z0 - effR - EPS); z <= Math.floor(z0 + effR + EPS); z += 1) {
    if (Math.abs(z - z0) <= effR + EPS) zSamples.add(z);
  }

  let maxLeft = Infinity;
  let maxRight = Infinity;
  for (const z of zSamples) {
    const sec = sampleSection(profile, cache, z);
    if (!sec) {
      return { ok: false, reason: 'profile_unavailable', detail: freeze({ z }) };
    }
    const [cy, rx, ry] = sec;
    if (rx <= margin + EPS || ry <= margin + EPS) {
      return { ok: false, reason: 'section_too_narrow', detail: freeze({ z, rx, ry, margin }) };
    }
    const backSec = sampleSection(profile, cache, z - margin);
    if (!backSec) {
      return { ok: false, reason: 'profile_unavailable', detail: freeze({ z: z - margin }) };
    }
    const frontSec = sampleSection(profile, cache, z + margin);
    if (!frontSec) {
      return { ok: false, reason: 'profile_unavailable', detail: freeze({ z: z + margin }) };
    }

    const dz = z - z0;
    const dyMax = Math.sqrt(Math.max(0, effR * effR - dz * dz));
    const ySamples = new Set([y0, y0 - dyMax, y0 + dyMax]);
    for (let y = Math.ceil(y0 - dyMax - EPS); y <= Math.floor(y0 + dyMax + EPS); y += 1) {
      if (Math.abs(y - y0) <= dyMax + EPS) ySamples.add(y);
    }

    for (const y of ySamples) {
      const dy = Math.abs(y - cy);
      if (dy + margin > ry + EPS) {
        return {
          ok: false,
          reason: 'insufficient_clearance',
          detail: freeze({ axis: 'y', z, y, cy, ry, margin }),
        };
      }
      const horizSafe = rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) - margin;
      const vertSafe = rx * Math.sqrt(Math.max(0, 1 - ((dy + margin) / ry) ** 2));
      let safeHalfX = Math.min(horizSafe, vertSafe);
      for (const neighbor of [backSec, frontSec]) {
        const ndy = Math.abs(y - neighbor[0]);
        if (ndy > neighbor[2] + EPS) {
          return {
            ok: false,
            reason: 'insufficient_clearance',
            detail: freeze({ axis: 'z', z, y, margin }),
          };
        }
        safeHalfX = Math.min(safeHalfX, neighbor[1] * Math.sqrt(Math.max(0, 1 - (ndy / neighbor[2]) ** 2)));
      }
      if (safeHalfX < -EPS) {
        return {
          ok: false,
          reason: 'insufficient_clearance',
          detail: freeze({ axis: 'x', z, y, margin }),
        };
      }
      let left = centerX - safeHalfX;
      let right = centerX + safeHalfX;
      if (bounds) {
        left = Math.max(left, bounds.lo[0]);
        right = Math.min(right, bounds.hi[0]);
      }
      if (left > right + EPS) {
        return { ok: false, reason: 'insufficient_clearance', detail: freeze({ axis: 'x', z, y }) };
      }
      const dxCap = Math.sqrt(Math.max(0, effR * effR - (y - y0) ** 2 - dz * dz));
      maxLeft = Math.min(maxLeft, x0 - left - dxCap);
      maxRight = Math.min(maxRight, right - x0 - dxCap);
      if (maxLeft < -EPS || maxRight < -EPS) {
        return {
          ok: false,
          reason: 'insufficient_clearance',
          detail: freeze({ axis: 'x', z, y, side: maxLeft < -EPS ? 'left' : 'right' }),
        };
      }
    }
  }

  return { ok: true, maxLeft: Math.max(0, maxLeft), maxRight: Math.max(0, maxRight) };
}

function buildCondyleReport(fields) {
  return freeze({
    ok: fields.ok,
    placed: fields.placed,
    reason: fields.reason ?? null,
    detail: fields.detail ?? null,
    clamped: fields.clamped ?? false,
    radius: fields.radius ?? 0,
    reachLeft: fields.reachLeft ?? 0,
    reachRight: fields.reachRight ?? 0,
    targetRadius: fields.targetRadius ?? null,
    targetReach: fields.targetReach ?? null,
    margin: fields.margin ?? null,
    lodStep: fields.lodStep ?? null,
    voxelSize: fields.voxelSize ?? null,
    centerX: fields.centerX ?? 0,
    nodes: fields.nodes ?? null,
    span: fields.span ?? null,
  });
}

function parseCondyleParams(config, options, baleen) {
  const vsBase = readVoxelSize(config);
  const vsOpt = readVoxelSize(options);
  if (!vsBase.ok || !vsOpt.ok) return { ok: false, reason: 'invalid_voxel_size' };
  const voxelSize = pickDefined(vsOpt.value, vsBase.value);

  const rawStep = pickDefined(options.lodStep, config.lodStep);
  let lodStep = 1;
  if (rawStep !== undefined) {
    if (!Number.isInteger(rawStep) || rawStep < 1 || rawStep > MAX_LOD_STEP) {
      return { ok: false, reason: 'invalid_lod_step', detail: freeze({ lodStep: rawStep }) };
    }
    lodStep = rawStep;
  }

  const rawMargin = pickDefined(options.margin, config.margin);
  if (rawMargin !== undefined && (!Number.isFinite(rawMargin) || rawMargin < 0)) {
    return { ok: false, reason: 'invalid_margin', detail: freeze({ margin: rawMargin }) };
  }
  const rawMarginMeters = pickDefined(options.marginMeters, config.marginMeters);
  if (rawMarginMeters !== undefined) {
    if (!Number.isFinite(rawMarginMeters) || rawMarginMeters < 0) {
      return { ok: false, reason: 'invalid_margin', detail: freeze({ marginMeters: rawMarginMeters }) };
    }
    if (voxelSize === undefined) return { ok: false, reason: 'missing_voxel_size' };
  }
  const marginFromMeters = rawMarginMeters !== undefined ? rawMarginMeters / voxelSize : 0;
  const margin = Math.max(1, lodStep, rawMargin ?? 0, marginFromMeters);

  const rawCenterX = pickDefined(options.centerX, config.centerX);
  let centerX = 0;
  if (rawCenterX !== undefined) {
    if (!Number.isFinite(rawCenterX)) return { ok: false, reason: 'invalid_center_x' };
    centerX = rawCenterX;
  }

  const rawMinRadius = pickDefined(options.minRadius, config.minRadius);
  if (rawMinRadius !== undefined && (!Number.isFinite(rawMinRadius) || rawMinRadius < 0)) {
    return { ok: false, reason: 'invalid_min_radius', detail: freeze({ minRadius: rawMinRadius }) };
  }
  const minRadius = Math.max(MIN_SPINE_RADIUS, rawMinRadius ?? DEFAULT_MIN_RADIUS);

  const baseBounds = readBounds(config.bounds);
  if (!baseBounds.ok) return baseBounds;
  const optBounds = readBounds(options.bounds);
  if (!optBounds.ok) return optBounds;
  const mergedBounds = intersectBounds(baseBounds.value, optBounds.value);
  if (!mergedBounds.ok) return mergedBounds;

  const baseRadius = baleen ? 13 : 4;
  const baseReach = baleen ? 18 : 5;
  const refVoxelSize = baleen ? 0.035 : 0.025;
  const pitchScale = voxelSize === undefined ? 1 : Math.min(1, refVoxelSize / voxelSize);
  const targetRadius = baseRadius * pitchScale;
  const targetReach = baseReach * pitchScale;
  const tip = config.tip;

  return {
    ok: true,
    value: {
      voxelSize: voxelSize ?? null,
      lodStep,
      margin,
      centerX,
      minRadius,
      bounds: mergedBounds.value,
      targetRadius,
      targetReach,
      tip,
    },
  };
}

function checkHingeAnchor(profile, cache, hinge, params) {
  const [x0, y0, z0] = hinge;
  const { bounds, margin, centerX } = params;
  if (bounds) {
    if (
      x0 < bounds.lo[0] - EPS ||
      x0 > bounds.hi[0] + EPS ||
      y0 < bounds.lo[1] - EPS ||
      y0 > bounds.hi[1] + EPS ||
      z0 < bounds.lo[2] - EPS ||
      z0 > bounds.hi[2] + EPS
    ) {
      return { ok: false, reason: 'hinge_outside_bounds', detail: freeze({ hinge: freeze([x0, y0, z0]) }) };
    }
  }
  const centerSec = sampleSection(profile, cache, z0);
  if (!centerSec) return { ok: false, reason: 'profile_unavailable', detail: freeze({ z: z0 }) };
  const [cy, rx, ry] = centerSec;
  if (rx <= margin + EPS || ry <= margin + EPS) {
    return { ok: false, reason: 'section_too_narrow', detail: freeze({ z: z0, rx, ry, margin }) };
  }
  const dy = Math.abs(y0 - cy);
  if (dy + margin > ry + EPS) {
    return {
      ok: false,
      reason: 'hinge_outside_section',
      detail: freeze({ axis: 'y', z: z0, y0, cy, ry, margin }),
    };
  }
  const safeHalfX = Math.min(
    rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) - margin,
    rx * Math.sqrt(Math.max(0, 1 - ((dy + margin) / ry) ** 2)),
  );
  if (safeHalfX < -EPS || x0 < centerX - safeHalfX - EPS || x0 > centerX + safeHalfX + EPS) {
    return {
      ok: false,
      reason: 'hinge_outside_section',
      detail: freeze({ axis: 'x', z: z0, x0, centerX, rx, margin }),
    };
  }
  return { ok: true };
}

function solveCondyle(profile, hinge, params) {
  const [x0, y0, z0] = hinge;
  const { targetRadius, targetReach, minRadius } = params;
  const common = {
    targetRadius,
    targetReach,
    margin: params.margin,
    lodStep: params.lodStep,
    voxelSize: params.voxelSize,
    centerX: params.centerX,
  };
  if (targetRadius < minRadius - EPS) {
    return buildCondyleReport({
      ...common,
      ok: false,
      placed: false,
      reason: 'radius_below_minimum',
      detail: freeze({ targetRadius, minRadius }),
    });
  }

  const cache = new Map();
  const anchor = checkHingeAnchor(profile, cache, hinge, params);
  if (!anchor.ok) {
    return buildCondyleReport({ ...common, ok: false, placed: false, reason: anchor.reason, detail: anchor.detail });
  }

  const full = evaluateCondyleRadius(profile, cache, hinge, targetRadius, params);
  if (full.ok && full.maxLeft >= targetReach - EPS && full.maxRight >= targetReach - EPS) {
    const nodes = freeze([
      freeze([x0 - targetReach, y0, z0, targetRadius]),
      freeze([x0 + targetReach, y0, z0, targetRadius]),
    ]);
    return buildCondyleReport({
      ...common,
      ok: true,
      placed: true,
      clamped: false,
      radius: targetRadius,
      reachLeft: targetReach,
      reachRight: targetReach,
      nodes,
      span: freeze({
        x: freeze([x0 - targetReach - targetRadius, x0 + targetReach + targetRadius]),
        y: freeze([y0 - targetRadius, y0 + targetRadius]),
        z: freeze([z0 - targetRadius, z0 + targetRadius]),
      }),
    });
  }

  const candidates = new Set([targetRadius, minRadius]);
  const span = targetRadius - minRadius;
  if (span > EPS) {
    const step = Math.max(0.25, span / 64);
    for (let r = targetRadius - step; r > minRadius + EPS; r -= step) {
      candidates.add(Math.max(minRadius, roundDown(r * 4) / 4));
    }
  }

  let best = null;
  let bestScore = -1;
  let minFailure = null;
  for (const r of candidates) {
    const res = r === targetRadius ? full : evaluateCondyleRadius(profile, cache, hinge, r, params);
    if (!res.ok) {
      if (r === minRadius) minFailure = res;
      continue;
    }
    const reachLeft = Math.max(0, Math.min(targetReach, roundDown(res.maxLeft)));
    const reachRight = Math.max(0, Math.min(targetReach, roundDown(res.maxRight)));
    const score = r * r * ((4 / 3) * r + reachLeft + reachRight);
    if (score > bestScore + EPS || (Math.abs(score - bestScore) <= EPS && best && r > best.radius)) {
      bestScore = score;
      best = { radius: r, reachLeft, reachRight };
    }
  }

  if (!best) {
    const failure = minFailure ?? full;
    return buildCondyleReport({
      ...common,
      ok: false,
      placed: false,
      reason: failure.reason,
      detail: failure.detail,
    });
  }

  const xL = x0 - best.reachLeft;
  const xR = x0 + best.reachRight;
  const clamped =
    best.radius < targetRadius - EPS ||
    best.reachLeft < targetReach - EPS ||
    best.reachRight < targetReach - EPS;
  return buildCondyleReport({
    ...common,
    ok: true,
    placed: true,
    clamped,
    radius: best.radius,
    reachLeft: best.reachLeft,
    reachRight: best.reachRight,
    nodes: freeze([freeze([xL, y0, z0, best.radius]), freeze([xR, y0, z0, best.radius])]),
    span: freeze({
      x: freeze([xL - best.radius, xR + best.radius]),
      y: freeze([y0 - best.radius, y0 + best.radius]),
      z: freeze([z0 - best.radius, z0 + best.radius]),
    }),
  });
}

/** Palate, lips and trough share one mouth line in bind space. +Z runs toward the snout. */
export function oralSculpt(profile, config = {}) {
  const safeConfig = isPlainObject(config) ? config : {};
  const { hinge, lip, tip, baleen, skin, gum, palate, tongue } = safeConfig;
  const parsedHinge = readVec3(hinge);
  const [x0, y0, z0] = parsedHinge ?? [NaN, NaN, NaN];
  const back = z0 + 5;
  const throat = 0x351d29;
  const widths = new Map();
  const reversedCalls = [];
  const recordReversedCall = (method, argType) => {
    if (reversedCalls.length < MAX_REVERSED_LOG) {
      reversedCalls.push(freeze({ method, argType }));
    }
  };
  let lipY = NaN;
  if (typeof lip === 'function' && Number.isFinite(back)) {
    try {
      lipY = lip(back);
    } catch {
      lipY = NaN;
    }
  }
  const meta = {
    back,
    tip,
    lipY,
    throat,
    palate,
    tongue,
    gum,
    teeth: baleen ? 0xcbc4b2 : 0xf6deae,
    baleen,
    condyle: null,
    reversedCalls,
  };

  const width = (z) => {
    if (widths.has(z)) return widths.get(z);
    const [cy, w, h] = profile(z);
    const radius = Math.floor(w * Math.sqrt(Math.max(0, 1 - ((lip(z) - cy) / h) ** 2)));
    widths.set(z, radius);
    return radius;
  };
  const vault = (x, z) =>
    Math.max(
      0,
      Math.round(Math.min(baleen ? 7 : 4, (tip - z) * 0.45) * (1 - (x / Math.max(1, width(z) - 2)) ** 2)),
    );
  const floor = (x, z) =>
    lip(z) -
    Math.max(
      1,
      Math.round(Math.min(baleen ? 8 : 5, (tip - z) * 0.38) * (1 - (x / Math.max(1, width(z) - 1)) ** 4)),
    );

  function upper(x, y, z, v, u, depth) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
      if (typeof x === 'function' || (x !== null && typeof x === 'object')) {
        recordReversedCall('upper', typeof x === 'function' ? 'function' : 'object');
      }
      return null;
    }
    if (z <= back) {
      if (z > z0 && Math.abs(x) < width(z) - 2 && y >= y0 - (baleen ? 11 : 4) && y <= lip(z) + vault(x, z)) {
        return throat;
      }
    } else {
      const roof = lip(z) + vault(x, z);
      if (y < roof) return null;
      if (y === roof) return vault(x, z) > 0 ? palate : gum;
    }
    return typeof skin === 'function' ? skin(x, y, z, v, u, depth) : null;
  }

  function lower(x, y, z, v, u, depth) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
      if (typeof x === 'function' || (x !== null && typeof x === 'object')) {
        recordReversedCall('lower', typeof x === 'function' ? 'function' : 'object');
      }
      return null;
    }
    if (y >= lip(z)) return null;
    const bottom = floor(x, z);
    if (y >= bottom && depth >= 1) {
      const span = Math.abs(x) / Math.max(1, width(z) - 1);
      if (span > 0.89) return y === bottom ? gum : null;
      const ridge = Math.round((baleen ? 4 : 3) * (1 - span ** 2) * Math.min(1, (tip - z) / 12));
      const fork = !baleen && z > tip - 12 && Math.abs(x) < 1 + (z - tip + 12) * 0.18;
      const top = bottom + (fork ? 0 : Math.max(0, ridge - (Math.abs(x) < 1 ? 1 : 0)));
      if (y > top) return null;
      return span > 0.74 || fork ? gum : tongue;
    }
    return typeof skin === 'function' ? skin(x, y, z, v, u, depth) : null;
  }

  function dentition({ point }, upperJaw) {
    if (baleen && !upperJaw) return;
    const first = back + (baleen ? 3 : upperJaw ? 4 : 7);
    for (let z = first; z < tip - (baleen ? 6 : 4); z += baleen ? 2 : 6) {
      const x = width(z) - (baleen ? 5 : 2);
      const length = baleen ? 6 : 4;
      for (const side of [-1, 1]) {
        const start = upperJaw ? lip(z) + vault(x, z) : floor(x, z);
        for (let i = 0; i <= length; i += 1) {
          const y = start + (upperJaw ? -i : i);
          const tint = baleen ? (i < 4 ? 0x3a3d44 : 0xcbc4b2) : 0xf6deae;
          point(side * x, y, z, tint);
          if (!baleen && i < 3) point(side * x, y, z + 1, tint);
        }
      }
    }
  }

  function condyle(draw, rawOptions) {
    const finish = (report) => {
      meta.condyle = report;
      return report;
    };
    if (!draw || typeof draw.rod !== 'function') {
      return finish(buildCondyleReport({ ok: false, placed: false, reason: 'missing_rod' }));
    }
    if (typeof profile !== 'function') {
      return finish(buildCondyleReport({ ok: false, placed: false, reason: 'invalid_profile' }));
    }
    if (!parsedHinge) {
      return finish(buildCondyleReport({ ok: false, placed: false, reason: 'invalid_hinge' }));
    }
    let options = {};
    if (rawOptions !== undefined && rawOptions !== null && typeof rawOptions !== 'number') {
      if (!isPlainObject(rawOptions)) {
        return finish(buildCondyleReport({ ok: false, placed: false, reason: 'invalid_options' }));
      }
      options = rawOptions;
    }
    const parsed = parseCondyleParams(safeConfig, options, Boolean(baleen));
    if (!parsed.ok) {
      return finish(buildCondyleReport({ ok: false, placed: false, reason: parsed.reason, detail: parsed.detail }));
    }
    const report = solveCondyle(profile, [x0, y0, z0], parsed.value);
    if (report.placed) {
      draw.rod(
        [
          [report.nodes[0][0], report.nodes[0][1], report.nodes[0][2], report.nodes[0][3]],
          [report.nodes[1][0], report.nodes[1][1], report.nodes[1][2], report.nodes[1][3]],
        ],
        gum,
      );
    }
    return finish(report);
  }

  return { upper, lower, dentition, condyle, meta };
}
