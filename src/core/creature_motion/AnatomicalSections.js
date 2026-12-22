/**
 * @file src/core/creature_motion/AnatomicalSections.js
 * Non-elliptical anatomical cross-section evaluators, station presets, monotone-Hermite
 * axial profiles, organic coat/fleece relief fields, joint collars/caps, and articulated
 * quadruped limb/hoof station builders.
 *
 * Productized from the user-approved `QuadrupedAnatomyCore` prototype and aligned with
 * the asymmetric superellipse specification (`|u/a|^n_u + |v/b|^n_v <= 1`).
 *
 * Zero `three` imports, zero emoji, zero spaced middle-dot.
 */

// ============================================================================
// 1. Deterministic 3D Spatial Noise & Organic Coat / Fleece Relief Fields
// ============================================================================

export function hash3(x, y, z, seed = 1) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1597334677)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function fade(t) {
  return t * t * (3 - 2 * t);
}

/** Smooth deterministic 3D value noise in [-1, 1] for continuous organic relief. */
export function valueNoise3D(x, y, z, seed = 1) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = fade(x - ix);
  const fy = fade(y - iy);
  const fz = fade(z - iz);
  const c000 = hash3(ix, iy, iz, seed);
  const c100 = hash3(ix + 1, iy, iz, seed);
  const c010 = hash3(ix, iy + 1, iz, seed);
  const c110 = hash3(ix + 1, iy + 1, iz, seed);
  const c001 = hash3(ix, iy, iz + 1, seed);
  const c101 = hash3(ix + 1, iy, iz + 1, seed);
  const c011 = hash3(ix, iy + 1, iz + 1, seed);
  const c111 = hash3(ix + 1, iy + 1, iz + 1, seed);
  const x00 = c000 + (c100 - c000) * fx;
  const x10 = c010 + (c110 - c010) * fx;
  const x01 = c001 + (c101 - c001) * fx;
  const x11 = c011 + (c111 - c011) * fx;
  const y0 = x00 + (x10 - x00) * fy;
  const y1 = x01 + (x11 - x01) * fy;
  return (y0 + (y1 - y0) * fz) * 2 - 1;
}

/**
 * Directional organic coat relief (breaks up stair-stepping without spiky noise).
 * Stretched along the hair-flow direction (backward-down on flanks).
 */
export function coatFlowRelief(x, y, z, amp = 0.55, scale = 0.14, seed = 7) {
  const n1 = valueNoise3D(x * scale * 1.1, (y + z * 0.28) * scale * 1.35, z * scale * 0.72, seed);
  const n2 = valueNoise3D(x * scale * 2.2, y * scale * 2.2, z * scale * 1.4, seed + 19) * 0.4;
  return (n1 + n2) * amp * 0.72;
}

/**
 * Sculpted Highland Wool Fleece Lock Relief -- creates overlapping hanging wool
 * lock clusters (tuft crowns + crease furrows), eliminating smooth egg/pill walls.
 * Returns `{ disp, tuftVal }` where `disp` is radial displacement in voxels and
 * `tuftVal` in `[-1, 1]` drives highlight/shadow shading inside fleece crevices.
 */
export function woolLockField(x, y, z, { amp = 2.4, lockSize = 5.6, droop = 0.36, seed = 31 } = {}) {
  const s = 1 / Math.max(0.5, lockSize);
  const sx = x * s;
  const sy = (y * 0.82 - Math.abs(x) * droop * 0.35) * s;
  const sz = z * s;

  const gx = Math.floor(sx);
  const gy = Math.floor(sy);
  const gz = Math.floor(sz);
  let bestD2 = 99;
  let secondD2 = 99;
  let bestH = 0.5;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = gx + dx;
        const cy = gy + dy;
        const cz = gz + dz;
        const jx = cx + 0.18 + 0.64 * hash3(cx, cy, cz, seed);
        const jy = cy + 0.18 + 0.64 * hash3(cx, cy, cz, seed + 11);
        const jz = cz + 0.18 + 0.64 * hash3(cx, cy, cz, seed + 23);
        const ex = sx - jx;
        const ey = (sy - jy) * 0.85;
        const ez = sz - jz;
        const d2 = ex * ex + ey * ey + ez * ez;
        if (d2 < bestD2) {
          secondD2 = bestD2;
          bestD2 = d2;
          bestH = hash3(cx, cy, cz, seed + 37);
        } else if (d2 < secondD2) {
          secondD2 = d2;
        }
      }
    }
  }
  const d1 = Math.sqrt(bestD2);
  const d2 = Math.sqrt(secondD2);
  const edgeCrease = Math.min(1, (d2 - d1) * 2.4);
  const crown = Math.max(0, 1 - d1 * 1.15);
  const macro = valueNoise3D(x * 0.08, y * 0.08, z * 0.08, seed + 53) * 0.45;
  const lockShape = (crown * 0.72 + edgeCrease * 0.42 - 0.46) + macro * 0.35 + (bestH - 0.5) * 0.28;
  return {
    disp: lockShape * amp,
    tuftVal: Math.max(-1, Math.min(1, lockShape * 1.45)),
  };
}

// ============================================================================
// 2. Anatomical Cross-Section Presets & Asymmetric Superellipse Evaluator
// ============================================================================

function makeStationPreset({ p, pU = p, pV = p, dorsalKeel, ventralKeel, pearBias, croupGroove, flankFlat }) {
  return Object.freeze({
    p,
    pU,
    pV,
    dorsalKeel,
    ventralKeel,
    pearBias,
    croupGroove,
    croupSplit: croupGroove,
    flankFlat,
    flankFlatness: flankFlat,
  });
}

export const ANATOMY_STATIONS = Object.freeze({
  chest_keel: makeStationPreset({
    p: 2.35, dorsalKeel: 0.28, ventralKeel: 0.36, pearBias: 0.18, croupGroove: 0.0, flankFlat: 0.42,
  }),
  withers_crest: makeStationPreset({
    p: 2.55, dorsalKeel: 0.46, ventralKeel: 0.24, pearBias: 0.12, croupGroove: 0.0, flankFlat: 0.58,
  }),
  deep_ribcage: makeStationPreset({
    p: 2.60, dorsalKeel: 0.14, ventralKeel: 0.14, pearBias: 0.06, croupGroove: 0.04, flankFlat: 0.56,
  }),
  tucked_flank: makeStationPreset({
    p: 2.30, dorsalKeel: 0.08, ventralKeel: 0.22, pearBias: 0.16, croupGroove: 0.08, flankFlat: 0.44,
  }),
  muscular_croup: makeStationPreset({
    p: 2.45, dorsalKeel: 0.02, ventralKeel: 0.12, pearBias: 0.14, croupGroove: 0.16, flankFlat: 0.32,
  }),
  arched_neck: makeStationPreset({
    p: 2.25, dorsalKeel: 0.38, ventralKeel: 0.26, pearBias: -0.06, croupGroove: 0.0, flankFlat: 0.48,
  }),
  slender_neck: makeStationPreset({
    p: 2.15, dorsalKeel: 0.22, ventralKeel: 0.22, pearBias: -0.04, croupGroove: 0.0, flankFlat: 0.36,
  }),
  wool_fleece: makeStationPreset({
    p: 2.65, dorsalKeel: 0.08, ventralKeel: 0.05, pearBias: -0.06, croupGroove: 0.05, flankFlat: 0.45,
  }),
  head_cranium: makeStationPreset({
    p: 2.45, dorsalKeel: 0.10, ventralKeel: 0.22, pearBias: 0.22, croupGroove: 0.0, flankFlat: 0.52,
  }),
  head_muzzle: makeStationPreset({
    p: 2.50, dorsalKeel: 0.12, ventralKeel: 0.14, pearBias: 0.08, croupGroove: 0.0, flankFlat: 0.45,
  }),
  avian_keel: makeStationPreset({
    p: 2.35, pU: 2.40, pV: 2.25, dorsalKeel: 0.08, ventralKeel: 0.44, pearBias: 0.24, croupGroove: 0.0, flankFlat: 0.30,
  }),
  canid_chest: makeStationPreset({
    p: 2.40, pU: 2.45, pV: 2.30, dorsalKeel: 0.16, ventralKeel: 0.38, pearBias: 0.22, croupGroove: 0.0, flankFlat: 0.50,
  }),
  canid_tuck: makeStationPreset({
    p: 2.20, dorsalKeel: 0.12, ventralKeel: 0.32, pearBias: 0.26, croupGroove: 0.06, flankFlat: 0.40,
  }),
  limb_muscular: makeStationPreset({
    p: 2.35, dorsalKeel: 0.14, ventralKeel: 0.24, pearBias: 0.08, croupGroove: 0.0, flankFlat: 0.35,
  }),
});

/**
 * Evaluate non-elliptical asymmetric superellipse cross-section:
 *   |u / effRx|^{p_u} + |v / effRy|^{p_v} <= 1
 * with anatomical shape modifiers:
 *  - `ryTop` / `ryBot`: independent dorsal and ventral heights
 *  - `rxPos` / `rxNeg` (optional): independent lateral right/left widths
 *  - `dorsalKeel`: pinches top spine ridge (withers / nuchal crest)
 *  - `ventralKeel`: narrows sternum / trachea / avian pectoral keel
 *  - `pearBias`: widens upper ribcage/shoulders and tapers lower brisket
 *  - `croupGroove` (alias `croupSplit`): midline sacral/gluteal twin-hump cleft
 *  - `flankFlat` (alias `flankFlatness`): flattens lateral ribcage walls
 *  - `p`, `pU`/`nu`, `pV`/`nv`, `pTop`, `pBot`: superellipse exponents
 *
 * Returns `{ inside, rho, uNorm, vNorm, effRx, effRy }`.
 */
export function evalAnatomicalSection(uLat, vDor, sec, reliefVoxels = 0) {
  const rxBase = uLat >= 0
    ? (sec.rxPos ?? sec.rx)
    : (sec.rxNeg ?? sec.rx);
  const ryTop = sec.ryTop ?? sec.ry;
  const ryBot = sec.ryBot ?? sec.ry;
  const p = sec.p ?? 2.4;
  const dorsalKeel = sec.dorsalKeel ?? 0;
  const ventralKeel = sec.ventralKeel ?? 0;
  const pearBias = sec.pearBias ?? 0;
  const croupGroove = sec.croupGroove ?? sec.croupSplit ?? 0;
  const flankFlat = sec.flankFlat ?? sec.flankFlatness ?? 0;

  // Normalized vertical coordinate v in [-1, 1] using asymmetric dorsal/ventral heights
  const ryLocal = vDor >= 0 ? ryTop : ryBot;
  const effRy = Math.max(0.5, ryLocal + reliefVoxels * 0.85);
  let vNorm = vDor / effRy;

  // Midline sacral/gluteal cleft on muscular croup (twin peaks at |u| ~ 0.44)
  let topAdjust = 0;
  if (vDor > 0 && croupGroove > 0) {
    const uAbsApprox = Math.abs(uLat) / Math.max(0.5, rxBase);
    const twinHump = Math.exp(-Math.pow((uAbsApprox - 0.44) / 0.34, 2));
    const centerDip = Math.exp(-Math.pow(uAbsApprox / 0.28, 2));
    topAdjust = croupGroove * (twinHump * 0.55 - centerDip * 0.85);
  }
  vNorm = vDor / Math.max(0.5, effRy * (1 + topAdjust));

  // Anatomically varying horizontal half-width
  const vClamped = Math.max(-1.1, Math.min(1.1, vNorm));
  let widthScale = 1 + pearBias * vClamped * (1 - 0.35 * vClamped * vClamped);
  if (vClamped > 0.15 && dorsalKeel > 0) {
    const k = (vClamped - 0.15) / 0.85;
    widthScale *= Math.max(0.28, 1 - dorsalKeel * k * k);
  }
  if (vClamped < -0.15 && ventralKeel > 0) {
    const k = (-vClamped - 0.15) / 0.85;
    widthScale *= Math.max(0.32, 1 - ventralKeel * k * k);
  }
  if (flankFlat > 0 && vClamped > -0.35 && vClamped < 0.55) {
    const midBand = 1 - Math.pow((vClamped - 0.10) / 0.48, 2);
    if (midBand > 0) widthScale *= 1 + flankFlat * 0.08 * midBand;
  }

  const effRx = Math.max(0.5, rxBase * widthScale + reliefVoxels);
  const uNorm = uLat / effRx;
  const au = Math.abs(uNorm);
  const av = Math.abs(vNorm);

  // Superellipse exponents (supports independent n_u / n_v / dorsal / ventral exponents)
  const flankBoost = flankFlat > 0 ? flankFlat * 0.45 * Math.max(0, 1 - av * 1.4) : 0;
  const pU = Math.max(1.2, (sec.pU ?? sec.nu ?? p) + flankBoost);
  const pVBase = vDor >= 0
    ? (sec.pTop ?? sec.pV ?? sec.nv ?? p)
    : (sec.pBot ?? sec.pV ?? sec.nv ?? p);
  const pV = Math.max(1.2, pVBase + flankBoost);

  const implicitSum = Math.pow(au, pU) + Math.pow(av, pV);
  const rho = pU === pV
    ? Math.pow(implicitSum, 1 / pU)
    : Math.pow(implicitSum, 1 / (0.5 * (pU + pV)));

  return {
    inside: rho <= 1.0,
    rho,
    uNorm: Math.max(-1, Math.min(1, uNorm)),
    vNorm: Math.max(-1, Math.min(1, vNorm)),
    effRx,
    effRy,
  };
}

// ============================================================================
// 3. Monotone Hermite Anatomical Axial Profile
// ============================================================================

const PROFILE_KEYS = Object.freeze([
  'cy', 'rx', 'ryTop', 'ryBot', 'p', 'pU', 'pV',
  'dorsalKeel', 'ventralKeel', 'pearBias', 'croupGroove', 'flankFlat',
]);

export function normalizeAnatomicalStation(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new RangeError('Anatomical station must be an object');
  }
  const preset = raw.station && ANATOMY_STATIONS[raw.station] ? ANATOMY_STATIONS[raw.station] : null;
  const rx = raw.rx ?? raw.r;
  const ry = raw.ry ?? ((raw.ryTop != null && raw.ryBot != null) ? (raw.ryTop + raw.ryBot) * 0.5 : rx);
  const ryTop = raw.ryTop ?? raw.ryDorsal ?? ry;
  const ryBot = raw.ryBot ?? raw.ryVentral ?? ry;
  if (!Number.isFinite(raw.z) || !Number.isFinite(raw.cy) || !Number.isFinite(rx) ||
      !Number.isFinite(ryTop) || !Number.isFinite(ryBot) || rx <= 0 || ryTop <= 0 || ryBot <= 0) {
    throw new RangeError('Invalid anatomical station dimensions');
  }
  const p = raw.p ?? preset?.p ?? 2.4;
  const pU = raw.pU ?? raw.nu ?? (raw.p != null ? raw.p : preset?.pU) ?? p;
  const pV = raw.pV ?? raw.nv ?? (raw.p != null ? raw.p : preset?.pV) ?? p;
  const croupGroove = raw.croupGroove ?? raw.croupSplit ?? preset?.croupGroove ?? 0.0;
  const flankFlat = raw.flankFlat ?? raw.flankFlatness ?? preset?.flankFlat ?? 0.4;
  return {
    z: raw.z,
    cy: raw.cy,
    rx,
    ryTop,
    ryBot,
    p,
    pU,
    pV,
    dorsalKeel: raw.dorsalKeel ?? preset?.dorsalKeel ?? 0.12,
    ventralKeel: raw.ventralKeel ?? preset?.ventralKeel ?? 0.12,
    pearBias: raw.pearBias ?? preset?.pearBias ?? 0.08,
    croupGroove,
    croupSplit: croupGroove,
    flankFlat,
    flankFlatness: flankFlat,
  };
}

/**
 * Create a smooth Fritsch-Carlson monotone-Hermite anatomical profile sampled by z.
 * Each station: `{ z, cy, rx, ryTop?, ryBot?, ry?, station?, p?, pU?, pV?,
 * dorsalKeel?, ventralKeel?, pearBias?, croupGroove?/croupSplit?, flankFlat?/flankFlatness? }`.
 */
export function anatomicalProfile(rawStations) {
  if (!Array.isArray(rawStations) || rawStations.length < 2) {
    throw new RangeError('anatomicalProfile requires at least 2 stations');
  }
  const st = rawStations.map(normalizeAnatomicalStation);
  for (let i = 1; i < st.length; i++) {
    if (!(st[i].z > st[i - 1].z)) {
      throw new RangeError('anatomicalProfile stations must have strictly increasing z');
    }
  }

  const tangents = st.map((s, i) => {
    const prev = st[i - 1];
    const next = st[i + 1];
    const out = {};
    for (let ki = 0; ki < PROFILE_KEYS.length; ki++) {
      const k = PROFILE_KEYS[ki];
      if (!prev) out[k] = (next[k] - s[k]) / (next.z - s.z);
      else if (!next) out[k] = (s[k] - prev[k]) / (s.z - prev.z);
      else {
        const a = (s[k] - prev[k]) / (s.z - prev.z);
        const b = (next[k] - s[k]) / (next.z - s.z);
        out[k] = a * b > 0 ? (2 * a * b) / (a + b) : 0;
      }
    }
    return out;
  });

  const sample = (z) => {
    const zClamped = Math.max(st[0].z, Math.min(st[st.length - 1].z, z));
    let i = 0;
    while (i < st.length - 2 && zClamped > st[i + 1].z) i++;
    const a = st[i];
    const b = st[i + 1];
    const span = b.z - a.z;
    const t = (zClamped - a.z) / span;
    const u = 1 - t;
    const h00 = u * u * (1 + 2 * t);
    const h10 = span * u * u * t;
    const h01 = t * t * (1 + 2 * u);
    const h11 = -span * u * t * t;
    const res = { z: zClamped };
    for (let ki = 0; ki < PROFILE_KEYS.length; ki++) {
      const k = PROFILE_KEYS[ki];
      res[k] = a[k] * h00 + tangents[i][k] * h10 + b[k] * h01 + tangents[i + 1][k] * h11;
    }
    res.rx = Math.max(0.6, res.rx);
    res.ryTop = Math.max(0.6, res.ryTop);
    res.ryBot = Math.max(0.6, res.ryBot);
    res.ry = (res.ryTop + res.ryBot) * 0.5;
    res.p = Math.max(1.4, Math.min(4.0, res.p));
    res.pU = Math.max(1.4, Math.min(4.0, res.pU));
    res.pV = Math.max(1.4, Math.min(4.0, res.pV));
    res.croupSplit = res.croupGroove;
    res.flankFlatness = res.flankFlat;
    return res;
  };
  sample.zMin = st[0].z;
  sample.zMax = st[st.length - 1].z;
  sample.stations = Object.freeze(st.map((s) => Object.freeze({ ...s })));
  return sample;
}

// ============================================================================
// 4. Joint Collars, Socket Plugs & Tube End-Caps (LOD0 + LOD1 Crack-Free)
// ============================================================================

/**
 * Compute axial collar extension length sufficient to stay sealed up to `bendRad`
 * even after downsampling to `lodStep`.
 */
export function computeJointCollarLength(maxRadius, bendRad, lodStep = 2) {
  if (!Number.isFinite(maxRadius) || maxRadius <= 0) {
    throw new RangeError('Invalid collar maxRadius');
  }
  if (!Number.isFinite(bendRad) || bendRad <= 0 || bendRad >= Math.PI / 2) {
    throw new RangeError('Invalid collar bendRad (must be in (0, PI/2))');
  }
  const step = Math.max(1, Math.round(lodStep));
  const clampedBend = Math.min(1.2, Math.max(0.12, bendRad));
  return Math.ceil(maxRadius * Math.tan(clampedBend)) + step;
}

/**
 * Compute inset cross-section of a joint collar at normalized depth `t` in `[0, 1]`.
 * Guarantees the inner plug remains strictly inside the parent skin shell while thick
 * enough to survive coarse LOD downsampling without holes.
 */
export function computeJointCollarSection(secPivot, secAtDepth, t) {
  const maxR = Math.max(
    secPivot.rx,
    secPivot.rxMed ?? secPivot.rx,
    secPivot.rxLat ?? secPivot.rx,
    secPivot.ryTop,
    secPivot.ryBot
  );
  const inset = (1 - 1.5 / Math.max(5, maxR)) * Math.sqrt(Math.max(0.05, 1 - 0.72 * t * t));
  const src = secAtDepth ?? secPivot;
  return {
    ...src,
    rx: Math.max(1.2, Math.min(src.rx, secPivot.rx) * inset),
    rxMed: src.rxMed != null && secPivot.rxMed != null
      ? Math.max(1.2, Math.min(src.rxMed, secPivot.rxMed) * inset)
      : undefined,
    rxLat: src.rxLat != null && secPivot.rxLat != null
      ? Math.max(1.2, Math.min(src.rxLat, secPivot.rxLat) * inset)
      : undefined,
    ryTop: Math.max(1.2, Math.min(src.ryTop, secPivot.ryTop) * inset),
    ryBot: Math.max(1.2, Math.min(src.ryBot, secPivot.ryBot) * inset),
  };
}

/**
 * Evaluate radial shrink factor for a tube endpoint cap (`axialDist >= 0`).
 * Supports `'hemisphere'` (or `true`), `'dome'`, `'bevel'`, or `'flat'` (`false`).
 * Returns `0` when outside the cap extent.
 */
export function evalEndCapShrink(axialDist, capRadius, capStyle = 'hemisphere') {
  if (capStyle === false || capStyle === 'flat') {
    return axialDist <= 0 ? 1.0 : 0;
  }
  if (axialDist <= 0) return 1.0;
  const r = Math.max(0.8, capRadius);
  if (capStyle === 'bevel') {
    const bevelLen = Math.max(0.8, r * 0.65);
    if (axialDist > bevelLen) return 0;
    return Math.max(0.15, 1 - 0.75 * (axialDist / bevelLen));
  }
  if (capStyle === 'dome') {
    const domeLen = Math.max(0.8, r * 1.15);
    if (axialDist > domeLen) return 0;
    const u = axialDist / domeLen;
    return Math.sqrt(Math.max(0, 1 - u * u));
  }
  // Default: 'hemisphere' (matches approved QuadrupedAnatomyCore capR = min(rx, ry) * 0.85)
  if (axialDist > r) return 0;
  const u = axialDist / r;
  return Math.sqrt(Math.max(0, 1 - u * u));
}

/**
 * Sculpt an anatomical joint collar along a parallel-transport curve frame `(T, R, N)`.
 * Extends cleanly along `dir * sample.T` (`dir` = -1 for start joint, +1 for end joint)
 * so angled necks, shoulders, hips, and tails stay crack-free during LOD0 and LOD1 bending.
 */
export function sculptTransportJointCollar(pointFn, sample, dir, bendRad, shadeFn, opts = {}) {
  if (Math.abs(dir) !== 1) throw new RangeError('sculptTransportJointCollar dir must be -1 or 1');
  const lodStep = Math.max(1, Math.round(opts.lodStep ?? 2));
  const maxR = Math.max(
    sample.rx,
    sample.rxMed ?? sample.rx,
    sample.rxLat ?? sample.rx,
    sample.ryTop,
    sample.ryBot
  );
  const length = computeJointCollarLength(maxR, bendRad, lodStep);
  const asymX = Boolean(opts.asymmetricX);
  const sideSign = opts.sideSign ?? 1;
  const clipBounds = opts.clipBounds ?? null;

  const endX = sample.x + dir * length * sample.T[0];
  const endY = sample.y + dir * length * sample.T[1];
  const endZ = sample.z + dir * length * sample.T[2];
  const pad = maxR + 1.5;

  let x0 = Math.floor(Math.min(sample.x, endX) - pad);
  let x1 = Math.ceil(Math.max(sample.x, endX) + pad);
  let y0 = Math.floor(Math.min(sample.y, endY) - pad);
  let y1 = Math.ceil(Math.max(sample.y, endY) + pad);
  let z0 = Math.floor(Math.min(sample.z, endZ) - pad);
  let z1 = Math.ceil(Math.max(sample.z, endZ) + pad);
  if (clipBounds) {
    x0 = Math.max(x0, clipBounds.lo[0]); x1 = Math.min(x1, clipBounds.hi[0]);
    y0 = Math.max(y0, clipBounds.lo[1]); y1 = Math.min(y1, clipBounds.hi[1]);
    z0 = Math.max(z0, clipBounds.lo[2]); z1 = Math.min(z1, clipBounds.hi[2]);
  }

  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - sample.x;
        const dy = y - sample.y;
        const dz = z - sample.z;
        const axial = dir * (dx * sample.T[0] + dy * sample.T[1] + dz * sample.T[2]);
        if (axial <= 0 || axial > length) continue;

        const uLat = dx * sample.R[0] + dy * sample.R[1] + dz * sample.R[2];
        const vDor = dx * sample.N[0] + dy * sample.N[1] + dz * sample.N[2];
        const depth = Math.min(length, 1 + Math.floor(Math.max(0, axial - 1) / lodStep) * lodStep);
        const t = depth / length;
        const plugSec = computeJointCollarSection(sample, sample, t);

        if (asymX) {
          const isOuter = (uLat * sideSign) >= 0;
          plugSec.rx = isOuter ? (plugSec.rxLat ?? plugSec.rx) : (plugSec.rxMed ?? plugSec.rx);
        }

        const ev = evalAnatomicalSection(uLat, vDor, plugSec, 0);
        if (!ev.inside) continue;

        const out = typeof shadeFn === 'function'
          ? shadeFn(x, y, z, ev.vNorm, ev.uNorm, { t, axial, rho: ev.rho, sample })
          : shadeFn;
        if (out == null) continue;
        if (typeof out === 'object') pointFn(x, y, z, out.color, out.mat);
        else pointFn(x, y, z, out);
      }
    }
  }

  return {
    length,
    start: [sample.x, sample.y, sample.z],
    end: [endX, endY, endZ],
  };
}

// ============================================================================
// 5. Curve Station Normalization & Articulated Limb / Hoof Helpers
// ============================================================================

export const ANATOMICAL_CURVE_SCALAR_KEYS = Object.freeze([
  'rx', 'rxMed', 'rxLat', 'ryTop', 'ryBot', 'p', 'pU', 'pV',
  'dorsalKeel', 'ventralKeel', 'pearBias', 'croupGroove', 'flankFlat',
]);

/**
 * Normalize control-point stations for parallel-transport curve sweeps.
 */
export function normalizeCurveStations(controlPoints) {
  if (!Array.isArray(controlPoints) || controlPoints.length < 2) {
    throw new RangeError('normalizeCurveStations requires at least 2 control points');
  }
  return controlPoints.map((pt) => {
    const preset = pt.station && ANATOMY_STATIONS[pt.station] ? ANATOMY_STATIONS[pt.station] : null;
    const rx = pt.rx ?? pt.r ?? 3;
    const ry = pt.ry ?? pt.r ?? rx;
    const p = pt.p ?? preset?.p ?? 2.25;
    const pU = pt.pU ?? pt.nu ?? (pt.p != null ? pt.p : preset?.pU) ?? p;
    const pV = pt.pV ?? pt.nv ?? (pt.p != null ? pt.p : preset?.pV) ?? p;
    const croupGroove = pt.croupGroove ?? pt.croupSplit ?? preset?.croupGroove ?? 0.0;
    const flankFlat = pt.flankFlat ?? pt.flankFlatness ?? preset?.flankFlat ?? 0.35;
    return {
      x: pt.x,
      y: pt.y,
      z: pt.z,
      rx,
      rxMed: pt.rxMed ?? rx,
      rxLat: pt.rxLat ?? rx,
      ryTop: pt.ryTop ?? pt.ryDorsal ?? ry,
      ryBot: pt.ryBot ?? pt.ryVentral ?? ry,
      p,
      pU,
      pV,
      dorsalKeel: pt.dorsalKeel ?? preset?.dorsalKeel ?? 0.15,
      ventralKeel: pt.ventralKeel ?? preset?.ventralKeel ?? 0.15,
      pearBias: pt.pearBias ?? preset?.pearBias ?? 0.0,
      croupGroove,
      flankFlat,
    };
  });
}

/**
 * Map articulated limb stations (`{ x, y, z, rxLat, rxMed, rFront, rBack, frontKeel, backKeel }`)
 * into asymmetric transport-tube stations aligned with lateral `R = +X` and anterior `N = +Z`.
 */
export function mapQuadrupedLimbStations(stations) {
  if (!Array.isArray(stations) || stations.length < 2) {
    throw new RangeError('mapQuadrupedLimbStations requires at least 2 stations');
  }
  return stations.map((st) => {
    const rx = st.rx ?? st.r ?? 3;
    const rf = st.rFront ?? st.rz ?? rx;
    const rb = st.rBack ?? st.rz ?? rx;
    const p = st.p ?? 2.35;
    return {
      x: st.x,
      y: st.y,
      z: st.z,
      rx,
      rxLat: st.rxLat ?? rx * 1.05,
      rxMed: st.rxMed ?? rx * 0.90,
      ryTop: rf, // +N = anterior (+Z shin/knee)
      ryBot: rb, // -N = posterior (-Z flexor tendon/hock point)
      p,
      pU: st.pU ?? st.nu ?? p,
      pV: st.pV ?? st.nv ?? p,
      dorsalKeel: st.frontKeel ?? 0.14,
      ventralKeel: st.backKeel ?? 0.24,
      pearBias: st.pearBias ?? 0.08,
      croupGroove: 0.0,
      flankFlat: st.flankFlat ?? st.flankFlatness ?? 0.35,
    };
  });
}

/**
 * Build the 4-station forward-sloping fetlock -> pastern -> coronet limb curve
 * (~48-55 deg authentic ungulate pastern angle).
 */
export function buildPasternStations({
  cx,
  cz,
  fetlockY,
  pasternR = 3.2,
  hoofRadiusX = 4.2,
  hoofLenBack = 3.2,
  hoofLenFront = 5.4,
  hoofHeight = 5,
  pasternFwd = 3.0,
}) {
  const coronetY = Math.max(2, hoofHeight);
  const coronetZ = cz + pasternFwd;
  return [
    {
      x: cx, y: fetlockY + 2.4, z: cz - 0.3,
      rxLat: pasternR * 1.12, rxMed: pasternR * 1.06,
      rFront: pasternR * 1.08, rBack: pasternR * 1.24, backKeel: 0.28,
    },
    {
      x: cx, y: fetlockY, z: cz + 0.1,
      rxLat: pasternR * 1.04, rxMed: pasternR * 1.0,
      rFront: pasternR * 1.0, rBack: pasternR * 1.16, backKeel: 0.25,
    },
    {
      x: cx, y: (fetlockY + coronetY) * 0.5, z: cz + pasternFwd * 0.52,
      rxLat: pasternR * 0.94, rxMed: pasternR * 0.92,
      rFront: pasternR * 0.96, rBack: pasternR * 0.98, backKeel: 0.16,
    },
    {
      x: cx, y: coronetY + 0.5, z: coronetZ,
      rxLat: hoofRadiusX * 0.88, rxMed: hoofRadiusX * 0.86,
      rFront: hoofLenFront * 0.68, rBack: hoofLenBack * 0.86, backKeel: 0.08,
    },
  ];
}

/**
 * Sculpt the grounded flared conical ungulate hoof capsule (`y = 0..hoofHeight`),
 * optional cloven cleft (deer/sheep), iron horseshoe, dewclaws, and fetlock feathering tuft.
 */
export function sculptHoofCapsule(pointFn, {
  cx,
  cz,
  fetlockY,
  pasternR = 3.2,
  hoofRadiusX = 4.2,
  hoofLenBack = 3.2,
  hoofLenFront = 5.4,
  hoofHeight = 5,
  pasternFwd = 3.0,
  cloven = false,
  dewclaws = false,
  horseshoe = false,
  fetlockTuft = false,
  colors,
}) {
  const coronetZ = cz + pasternFwd;

  // Optional horse fetlock feathering tuft behind fetlock joint
  if (fetlockTuft && colors.fetlockHair) {
    const tuftZ = Math.round(cz - pasternR * 1.05);
    const ty = Math.round(fetlockY);
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) === 1 && dy === -2) continue;
        pointFn(cx + dx, ty + dy, tuftZ - (dy < 0 ? 1 : 0), colors.fetlockHair);
      }
    }
  }

  // Optional deer/sheep small rear dewclaws
  if (dewclaws && colors.hoofRim) {
    const dy = Math.max(hoofHeight + 2, Math.round(fetlockY - 1));
    const dz = Math.round(cz - pasternR * 0.85);
    const spread = Math.max(1, Math.round(pasternR * 0.55));
    pointFn(cx - spread, dy, dz, colors.hoofRim);
    pointFn(cx - spread, dy - 1, dz, colors.hoofDark);
    pointFn(cx + spread, dy, dz, colors.hoofRim);
    pointFn(cx + spread, dy - 1, dz, colors.hoofDark);
  }

  // Flared conical ungulate hoof capsule grounded flat on y = 0..hoofHeight
  const xHalf = Math.ceil(hoofRadiusX + 1);
  const zBack = Math.floor(coronetZ - hoofLenBack - 1);
  const zFront = Math.ceil(coronetZ + hoofLenFront + 1);
  for (let y = 0; y <= hoofHeight; y++) {
    const ht = y / Math.max(1, hoofHeight);
    const flareX = hoofRadiusX * (1.06 - 0.16 * ht);
    const flareFront = hoofLenFront * (1.08 - 0.30 * ht);
    const flareBack = hoofLenBack * (0.98 - 0.08 * ht);
    const centerZ = coronetZ + (1 - ht) * 1.1;

    for (let z = zBack; z <= zFront; z++) {
      const dz = z - centerZ;
      const rz = dz >= 0 ? flareFront : flareBack;
      const nz = dz / Math.max(0.5, rz);
      if (Math.abs(nz) > 1.02) continue;

      for (let x = Math.round(cx) - xHalf; x <= Math.round(cx) + xHalf; x++) {
        const dx = x - cx;
        const toeTaper = cloven && dz > 0
          ? Math.max(0.45, 1 - 0.38 * nz * nz)
          : Math.max(0.72, 1 - 0.12 * nz * nz);
        const nx = dx / Math.max(0.5, flareX * toeTaper);
        const exp = cloven ? 2.15 : 2.35;
        const rho = Math.pow(Math.pow(Math.abs(nx), exp) + Math.pow(Math.abs(nz), exp), 1 / exp);
        if (rho > 1.0) continue;

        // Clean cloven split notch down the anterior cleft (deer / sheep)
        if (cloven && Math.abs(dx) < 0.6 && dz > flareFront * 0.25 && y <= hoofHeight - 1) continue;

        let c = colors.hoofDark;
        if (y === hoofHeight) {
          c = colors.coronet ?? colors.hoofRim ?? colors.hoofDark;
        } else if (horseshoe && y === 0 && rho > 0.68 && dz > -flareBack * 0.75) {
          c = colors.hoofShoe ?? 0x767f8c;
        } else if (y === hoofHeight - 1 && colors.hoofRim) {
          c = colors.hoofRim;
        } else if (colors.hoofMid && ((Math.round(x) + y) & 1) === 0 && dz > 0) {
          c = colors.hoofMid;
        }
        pointFn(x, y, z, c);
      }
    }
  }
}
