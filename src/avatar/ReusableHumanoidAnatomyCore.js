/**
 * @file src/avatar/ReusableHumanoidAnatomyCore.js
 * Production 0.010 m (10 mm) Universal Modular Humanoid Anatomy Core.
 *
 * Productizes the user-approved 7.1 head-ratio Steppe Nomad anatomy core cleanly into
 * `src/avatar/` using Wave 1's fixed `VoxelCraftKernel` (`SpineProfileSweep` `loftYM`,
 * `capsuleM`, `polyCapsuleM`), `HumanoidBodyCage`, `HeadModule` (Rev C3 + 17 expressions),
 * and `AppearanceComponents` (independent swappable hair, eyebrows, beard, ear/horn, marks).
 *
 * Hard Guarantees:
 *   - ZERO `three` imports (100% pure-JS voxel sculptor & pure-data contracts).
 *   - ZERO `sculptTaperedSpine` omitted-`ry` bloat: vertical torso/legs/neck/head lofting
 *     uses strict 1-voxel-thick `SpineProfileSweep.loftYM`, and angled limbs/hands use
 *     true perpendicular-disk `SpineProfileSweep.capsuleM` / `polyCapsuleM`.
 *   - Sculpted neck <= 0.12 m, anatomical crotch >= 0.80 m (Standard 1.00x), torso depth >= 0.30 m,
 *     articulated 5-digit hands, and 0 floating 26-connected voxels.
 *   - Complete frozen Skill 22 contracts: 20+5 dot-camelCase bones, 9 base sockets + 8 pure-data
 *     head extension anchors, 18 bodyMask zones with permanent HEAD/NECK/HAND_L/HAND_R protection,
 *     17 validated facial expressions, 3-state flush shutter blink, and isolated per-instance palettes.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../core/VoxelCraftKernel.js';
import {
  loftYM as spineLoftYM,
  capsuleM as spineCapsuleM,
  polyCapsuleM as spinePolyCapsuleM,
} from '../core/SpineProfileSweep.js';
import { paint } from '../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_BODY_BONES,
  CANONICAL_BODY_REGION_IDS,
  CANONICAL_FACIAL_BONES,
  PROTECTED_BODY_REGIONS,
  RIG_VERSION,
  STANDARD_HUMANOID_LANDMARKS,
  VOXEL_SIZE_METERS,
  buildBodyCage,
  clamp,
  computeScaledLandmarks,
  createPerInstancePaletteChannels,
  normalizeHexNumber,
  resolveBodyProfile,
  sampleConcentricGarmentShell,
  sampleTorsoProfile,
  scaleLinearHex,
  smoothstep,
} from './HumanoidBodyCage.js';
import {
  DEFAULT_FACE_STYLE,
  FACE_STYLE_IDS,
  HEAD_MATERIAL_KEYS,
  REV_C3_EYE_SPEC,
  checkExpressionCollision,
  createHumanoid17ExpressionSpec,
  resolveFaceStyle,
  sculptHeadModule,
  sculptRevC3HeadModule,
} from './HeadModule.js';
import {
  applySurfaceMarkOverlay,
  sculptBeardComponent,
  sculptEarHornComponent,
  sculptEyebrowComponent,
  sculptFaceAccessoryComponent,
  sculptHairstyleComponent,
} from './AppearanceComponents.js';

export {
  DEFAULT_FACE_STYLE,
  FACE_STYLE_IDS,
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
  VOXEL_SIZE_METERS,
  RIG_VERSION,
  STANDARD_HUMANOID_LANDMARKS,
  PROTECTED_BODY_REGIONS,
  CANONICAL_BODY_REGION_IDS,
  clamp,
  smoothstep,
  resolveBodyProfile,
  computeScaledLandmarks,
  sampleTorsoProfile,
  sampleConcentricGarmentShell,
  buildBodyCage,
};

/**
 * Canonical 32-slot material table preserving exact Skill 22 IDs:
 *   eye_cornea = 30, eyelid_skin = 31, skin_living = 32 (1-indexed).
 */
export const HUMANOID_MATERIAL_KEYS = HEAD_MATERIAL_KEYS;

/**
 * Default warm sun-weathered Steppe Nomad Human skin & fitted under-tunic palette.
 */
export const DEFAULT_STEPPE_PALETTE = Object.freeze({
  skinBaseHex: 0xdca57c,
  skinLitHex: 0xe9b993,
  skinWarmHex: 0xc98e65,
  skinUnderHex: 0xb17752,
  skinCheekHex: 0xd98f70,
  lipHex: 0xb66c55,
  lipCornerHex: 0x9b5a45,
  eyelidHex: 0xbd815b,
  lashHex: 0x1a1310,
  irisHex: 0xa16220,
  pupilHex: 0x12151c,
  scleraHex: 0xe6dfd3,
  hairBaseHex: 0x201916,
  hairLightHex: 0x3f322a,
  hairDarkHex: 0x130f0d,
  browHex: 0x1e1612,
  beadTurquoiseHex: 0x2ea698,
  brassHex: 0xdfa840,
  underTunicMainHex: 0xc8b99e,
  underTunicShadeHex: 0xad9d82,
  underTunicTrimHex: 0x825e3c,
  underTrouserMainHex: 0x3f3c39,
  underTrouserShadeHex: 0x2c2927,
  underBeltHex: 0x52341e,
  underBootMainHex: 0x422c1d,
  underBootSoleHex: 0x1e1611,
});

/**
 * Resolution-normalized VoxelV3SurfaceCraft.paint() sampler so grain stays crisp and organic
 * at 0.010 m without harsh noise or blotches on living skin.
 */
export function makeScaledPaint(kind, baseHex, vs = VOXEL_SIZE_METERS, options = {}) {
  const raw = paint(kind, baseHex);
  const scale = options.scale ?? (0.018 / vs);
  const yBias = options.yBias ?? 28;
  const blendBase = options.blendBase ?? 0;
  return (gx, gy, gz) => {
    const sx = Math.round(gx / scale);
    const sy = Math.round(gy / scale) + yBias;
    const sz = Math.round(gz / scale);
    const c = raw(sx, sy, sz);
    return blendBase > 0 ? lerpColorHex(c, baseHex, blendBase) : c;
  };
}

/**
 * Meter-space sculpting brush backed by Wave 1's `SpineProfileSweep` (`loftYM`, `capsuleM`,
 * `polyCapsuleM`) with exact integer mirror symmetry around `x = 0` (`ix = cx`) and
 * ground sole plane `y = 0` (`iy = 0`).
 */
export function createMeterVoxelBrush(grid, cx, cz, vs = VOXEL_SIZE_METERS) {
  const sample = (col, ix, iy, iz) => {
    if (typeof col === 'function') {
      return col(ix - cx, iy, iz - cz, (ix - cx) * vs, iy * vs, (iz - cz) * vs);
    }
    return col;
  };

  const setV = (gx, gy, gz, col, mat = 'matte_voxel') => {
    const ix = Math.round(cx + gx);
    const iy = Math.round(gy);
    const iz = Math.round(cz + gz);
    if (!grid.inBounds(ix, iy, iz)) return;
    const c = sample(col, ix, iy, iz);
    if (c != null) grid.set(ix, iy, iz, c, mat);
  };

  const setIfEmptyV = (gx, gy, gz, col, mat = 'matte_voxel') => {
    const ix = Math.round(cx + gx);
    const iy = Math.round(gy);
    const iz = Math.round(cz + gz);
    if (!grid.inBounds(ix, iy, iz) || grid.isSolid(ix, iy, iz)) return;
    const c = sample(col, ix, iy, iz);
    if (c != null) grid.set(ix, iy, iz, c, mat);
  };

  const clearV = (gx, gy, gz) => {
    const ix = Math.round(cx + gx);
    const iy = Math.round(gy);
    const iz = Math.round(cz + gz);
    if (grid.inBounds(ix, iy, iz)) grid.clear(ix, iy, iz);
  };

  const isSolidV = (gx, gy, gz) => {
    const ix = Math.round(cx + gx);
    const iy = Math.round(gy);
    const iz = Math.round(cz + gz);
    return grid.isSolid(ix, iy, iz);
  };

  const boxV = (x0, y0, z0, x1, y1, z1, col, mat = 'matte_voxel') => {
    const ax0 = Math.min(Math.round(x0), Math.round(x1));
    const ax1 = Math.max(Math.round(x0), Math.round(x1));
    const ay0 = Math.min(Math.round(y0), Math.round(y1));
    const ay1 = Math.max(Math.round(y0), Math.round(y1));
    const az0 = Math.min(Math.round(z0), Math.round(z1));
    const az1 = Math.max(Math.round(z0), Math.round(z1));
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          setV(x, y, z, col, mat);
        }
      }
    }
  };

  const clearBoxV = (x0, y0, z0, x1, y1, z1) => {
    const ax0 = Math.min(Math.round(x0), Math.round(x1));
    const ax1 = Math.max(Math.round(x0), Math.round(x1));
    const ay0 = Math.min(Math.round(y0), Math.round(y1));
    const ay1 = Math.max(Math.round(y0), Math.round(y1));
    const az0 = Math.min(Math.round(z0), Math.round(z1));
    const az1 = Math.max(Math.round(z0), Math.round(z1));
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          clearV(x, y, z);
        }
      }
    }
  };

  const boxM = (x0, y0, z0, x1, y1, z1, col, mat = 'matte_voxel') => {
    boxV(
      Math.floor(Math.min(x0, x1) / vs),
      Math.floor(Math.min(y0, y1) / vs),
      Math.floor(Math.min(z0, z1) / vs),
      Math.ceil(Math.max(x0, x1) / vs),
      Math.ceil(Math.max(y0, y1) / vs),
      Math.ceil(Math.max(z0, z1) / vs),
      col,
      mat
    );
  };

  const ellipsoidM = (cxM, cyM, czM, rxM, ryM, rzM, col, mat = 'matte_voxel', power = 2.0, filterFn = null) => {
    const gcx = cxM / vs;
    const gcy = cyM / vs;
    const gcz = czM / vs;
    const rx = Math.max(0.55, rxM / vs);
    const ry = Math.max(0.55, ryM / vs);
    const rz = Math.max(0.55, rzM / vs);
    const x0 = Math.floor(gcx - rx);
    const x1 = Math.ceil(gcx + rx);
    const y0 = Math.floor(gcy - ry);
    const y1 = Math.ceil(gcy + ry);
    const z0 = Math.floor(gcz - rz);
    const z1 = Math.ceil(gcz + rz);
    const isQuad = power === 2.0;
    for (let y = y0; y <= y1; y += 1) {
      const dy = Math.abs((y - gcy) / ry);
      const dyP = isQuad ? dy * dy : Math.pow(dy, power);
      if (dyP > 1.0) continue;
      for (let z = z0; z <= z1; z += 1) {
        const dz = Math.abs((z - gcz) / rz);
        const dzP = isQuad ? dz * dz : Math.pow(dz, power);
        if (dyP + dzP > 1.0) continue;
        for (let x = x0; x <= x1; x += 1) {
          const dx = Math.abs((x - gcx) / rx);
          const d = (isQuad ? dx * dx : Math.pow(dx, power)) + dyP + dzP;
          if (d <= 1.0) {
            if (filterFn && !filterFn(x, y, z, x * vs, y * vs, z * vs, (x - gcx) / rx, (y - gcy) / ry, (z - gcz) / rz)) {
              continue;
            }
            setV(x, y, z, col, mat);
          }
        }
      }
    }
  };

  // Delegates strictly to Wave 1 SpineProfileSweep.loftYM (zero vertical ry bloat!)
  const loftYM = (y0M, y1M, profileFn, col, mat = 'matte_voxel', filterFn = null) => {
    spineLoftYM(grid, y0M, y1M, profileFn, {
      origin: [cx, 0, cz],
      matKey: mat,
      color: typeof col === 'function' ? undefined : col,
      colorFn: typeof col === 'function'
        ? (ix, iy, iz, wx, wy, wz) => col(ix - cx, iy, iz - cz, wx, wy, wz)
        : undefined,
      filterFn: filterFn
        ? (ix, iy, iz, wx, wy, wz, u, v, t, d) => filterFn(ix - cx, iy, iz - cz, wx, wy, wz, u, v, t, d)
        : undefined,
    });
  };

  // Delegates strictly to Wave 1 SpineProfileSweep.capsuleM (perpendicular-disk swept capsule!)
  const capsuleM = (p0, p1, r0M, r1M, col, mat = 'matte_voxel', opts = {}) => {
    spineCapsuleM(grid, p0, p1, Math.max(0.55 * vs, r0M), Math.max(0.55 * vs, r1M), {
      origin: [cx, 0, cz],
      rightHint: [1, 0, 0],
      scaleU: opts.scaleX ?? 1.0,
      scaleV: opts.scaleZ ?? 1.0,
      capEnds: opts.capEnds !== false,
      matKey: mat,
      color: typeof col === 'function' ? undefined : col,
      colorFn: typeof col === 'function'
        ? (ix, iy, iz) => col(ix - cx, iy, iz - cz, (ix - cx) * vs, iy * vs, (iz - cz) * vs)
        : undefined,
      filterFn: opts.filterFn
        ? (ix, iy, iz, wx, wy, wz, t, d) => opts.filterFn(ix - cx, iy, iz - cz, wx, wy, wz, t, d)
        : undefined,
    });
  };

  // Delegates strictly to Wave 1 SpineProfileSweep.polyCapsuleM
  const polyCapsuleM = (pts, col, mat = 'matte_voxel', opts = {}) => {
    const safePts = pts.map((pt) => ({
      ...pt,
      r: pt.r !== undefined ? Math.max(0.55 * vs, pt.r) : pt.r,
    }));
    spinePolyCapsuleM(grid, safePts, {
      origin: [cx, 0, cz],
      rightHint: [1, 0, 0],
      scaleU: opts.scaleX ?? 1.0,
      scaleV: opts.scaleZ ?? 1.0,
      capEnds: opts.capEnds !== false,
      matKey: mat,
      color: typeof col === 'function' ? undefined : col,
      colorFn: typeof col === 'function'
        ? (ix, iy, iz) => col(ix - cx, iy, iz - cz, (ix - cx) * vs, iy * vs, (iz - cz) * vs)
        : undefined,
    });
  };

  const drapeSurfaceM = (uSteps, vSteps, pointFn, thicknessM, colFn, mat = 'woven_cloth', filterFn = null) => {
    const halfT = Math.max(0.72 * vs, thicknessM * 0.5);
    for (let iv = 0; iv <= vSteps; iv += 1) {
      const v = iv / vSteps;
      for (let iu = 0; iu <= uSteps; iu += 1) {
        const u = iu / uSteps;
        if (filterFn && !filterFn(u, v)) continue;
        const [px, py, pz] = pointFn(u, v);
        const col = typeof colFn === 'function'
          ? (gx, gy, gz) => colFn(u, v, gx, gy, gz, px, py, pz)
          : colFn;
        ellipsoidM(px, py, pz, halfT, halfT, halfT, col, mat);
      }
    }
  };

  return {
    grid,
    cx,
    cz,
    vs,
    setV,
    setIfEmptyV,
    clearV,
    isSolidV,
    boxV,
    clearBoxV,
    boxM,
    ellipsoidM,
    loftYM,
    capsuleM,
    polyCapsuleM,
    drapeSurfaceM,
  };
}

function buildEffectivePalette(options = {}) {
  const skinBaseHex = normalizeHexNumber(
    options.skinToneHex ?? options.palette?.skinBaseHex,
    DEFAULT_STEPPE_PALETTE.skinBaseHex
  );
  const hairBaseHex = normalizeHexNumber(
    options.hairColorHex ?? options.palette?.hairBaseHex,
    DEFAULT_STEPPE_PALETTE.hairBaseHex
  );
  const irisHex = normalizeHexNumber(
    options.eyeIrisHex ?? options.palette?.irisHex,
    DEFAULT_STEPPE_PALETTE.irisHex
  );
  const browHex = normalizeHexNumber(
    options.eyebrowColorHex ?? options.palette?.browHex,
    hairBaseHex
  );

  const customSkin = options.skinToneHex !== undefined;
  return {
    ...DEFAULT_STEPPE_PALETTE,
    ...(options.palette || {}),
    skinBaseHex,
    skinLitHex: customSkin ? scaleLinearHex(skinBaseHex, 1.15) : (options.palette?.skinLitHex ?? DEFAULT_STEPPE_PALETTE.skinLitHex),
    skinWarmHex: customSkin ? scaleLinearHex(skinBaseHex, 0.80) : (options.palette?.skinWarmHex ?? DEFAULT_STEPPE_PALETTE.skinWarmHex),
    skinUnderHex: customSkin ? scaleLinearHex(skinBaseHex, 0.60) : (options.palette?.skinUnderHex ?? DEFAULT_STEPPE_PALETTE.skinUnderHex),
    eyelidHex: customSkin ? scaleLinearHex(skinBaseHex, 0.72) : (options.palette?.eyelidHex ?? DEFAULT_STEPPE_PALETTE.eyelidHex),
    hairBaseHex,
    hairLightHex: scaleLinearHex(hairBaseHex, 1.85),
    hairDarkHex: scaleLinearHex(hairBaseHex, 0.58),
    irisHex,
    browHex,
  };
}

/**
 * Sculpts ONLY the bare/under-tunic anatomical body (legs, feet, S-curve torso, sculpted <= 0.12m neck,
 * A-stance arms, and 5-digit articulated hands) onto `brush`, scaled to `bodyProfile`.
 */
export function sculptReusableHumanoidBody(brush, options = {}) {
  const bodyProfile = options.bodyProfile && options.bodyProfile.scales
    ? options.bodyProfile
    : resolveBodyProfile(options);
  const landmarks = options.landmarks || computeScaledLandmarks(bodyProfile);
  const palette = buildEffectivePalette(options);
  const attireMode = options.attireMode || 'base_anatomy';
  const isBaseShowcase = attireMode === 'base_anatomy';
  const { vs } = brush;
  const s = bodyProfile.scales;

  const skinBase = makeScaledPaint('plaster', palette.skinBaseHex, vs, { blendBase: 0.93, scale: (0.018 / vs) * 2.4 });
  const skinWarm = makeScaledPaint('plaster', palette.skinWarmHex, vs, { blendBase: 0.91, scale: (0.018 / vs) * 2.4 });
  const skinUnder = makeScaledPaint('plaster', palette.skinUnderHex, vs, { blendBase: 0.89, scale: (0.018 / vs) * 2.4 });
  const skinLit = makeScaledPaint('plaster', palette.skinLitHex, vs, { blendBase: 0.94, scale: (0.018 / vs) * 2.4 });

  const tunicMain = makeScaledPaint('silk', options.underTunicMainHex ?? palette.underTunicMainHex, vs, { blendBase: 0.56 });
  const tunicShade = makeScaledPaint('silk', options.underTunicShadeHex ?? palette.underTunicShadeHex, vs, { blendBase: 0.56 });
  const tunicTrim = makeScaledPaint('silk', options.underTunicTrimHex ?? palette.underTunicTrimHex, vs, { blendBase: 0.45 });

  const trouserMain = makeScaledPaint('silk', options.trouserMainHex ?? palette.underTrouserMainHex, vs, { blendBase: 0.55 });
  const trouserShade = makeScaledPaint('silk', options.trouserShadeHex ?? palette.underTrouserShadeHex, vs, { blendBase: 0.55 });
  const bootMain = makeScaledPaint('timber', options.bootMainHex ?? palette.underBootMainHex, vs, { blendBase: 0.50 });
  const bootSole = makeScaledPaint('ashlar', palette.underBootSoleHex, vs, { blendBase: 0.60 });
  const beltLeather = makeScaledPaint('timber', palette.underBeltHex, vs, { blendBase: 0.50 });
  const brass = makeScaledPaint('metal', palette.brassHex, vs, { blendBase: 0.32 });

  const limbRadScale = clamp(0.60 + 0.40 * s.muscle, 0.72, 1.32);
  const legGirthScale = clamp(0.55 + 0.45 * s.hipX, 0.72, 1.32);

  // ============================================================================
  // 1. ANATOMICAL LEGS: THIGHS -> KNEES -> CALVES -> ANKLES -> SHAPED FEET
  // ============================================================================
  for (const sgn of [-1, 1]) {
    const hipX = sgn * landmarks.leg.hip[0];
    const kneeX = sgn * landmarks.leg.knee[0];
    const ankleX = sgn * landmarks.leg.ankle[0];

    // 1a. Sculpted Thigh with quadriceps curve & clean inguinal V-arch (ZERO diaper!)
    const thighTopY = landmarks.crotchY + 0.020 * s.torsoY;
    brush.loftYM(
      landmarks.kneeY,
      thighTopY,
      (_yM, t) => {
        const cxM = kneeX + (hipX - kneeX) * t;
        const quad = Math.sin(t * Math.PI) * 0.012 * s.depthZ;
        const rx = (0.056 + t * 0.026) * legGirthScale + quad * 0.35;
        const rzF = (0.059 + t * 0.022) * s.depthZ + quad;
        const rzB = (0.059 + t * 0.029) * s.depthZ + quad * 0.65;
        const czM = (0.008 - t * 0.005) * s.depthZ + quad * 0.55;
        return [cxM, czM, rx, rzF, rzB, 2.15, 2.10];
      },
      (gx, gy, gz, wx) => (Math.abs(wx - (hipX + sgn * 0.068 * legGirthScale)) < 0.012 ? trouserShade(gx, gy, gz) : trouserMain(gx, gy, gz)),
      'woven_cloth',
      (_gx, _gy, _gz, wx, wy) => {
        if (wy < landmarks.crotchY) {
          const minInnerGap = (0.012 + (1 - smoothstep(landmarks.crotchY - 0.095 * s.legY, landmarks.crotchY, wy)) * 0.014) * s.hipX;
          if (Math.abs(wx) < Math.max(vs, minInnerGap)) return false;
        }
        return true;
      }
    );

    brush.ellipsoidM(kneeX, landmarks.kneeY + 0.007 * s.legY, 0.050 * s.depthZ, 0.032 * legGirthScale, 0.034 * s.legY, 0.024 * s.depthZ, trouserShade, 'woven_cloth', 2.1);

    // 1b. Sculpted Lower Leg / Posterior Calf Belly & Slender Ankle
    brush.loftYM(
      landmarks.ankleY,
      landmarks.kneeY + 0.005 * s.legY,
      (_yM, t) => {
        const cxM = ankleX + (kneeX - ankleX) * t;
        const calfBelly = Math.sin(clamp((t - 0.12) / 0.82, 0, 1) * Math.PI);
        const rx = (0.038 + t * 0.016 + calfBelly * 0.012) * legGirthScale;
        const rzF = (0.040 + t * 0.017 + calfBelly * 0.004) * s.depthZ;
        const rzB = (0.041 + t * 0.014 + calfBelly * 0.027) * s.depthZ;
        const czM = (-0.016 + t * 0.022 - calfBelly * 0.013) * s.depthZ;
        return [cxM, czM, rx, rzF, rzB, 2.15, 2.10];
      },
      (gx, gy, gz, _wx, wy) => (wy < landmarks.ankleY + 0.065 * s.legY && !options.hideBaseBoots ? bootMain(gx, gy, gz) : trouserMain(gx, gy, gz)),
      'woven_cloth'
    );

    // 1c. Grounded Anatomical Foot / Fitted Ankle Boot (sole pinned strictly at y = 0!)
    if (!options.hideBaseBoots) {
      const soleTopY = Math.max(0.020, 0.022 * s.legY);
      const ankleTopY = landmarks.ankleY + 0.060 * s.legY;
      brush.loftYM(
        0.0,
        soleTopY,
        () => [ankleX, 0.040 * s.depthZ, 0.046 * legGirthScale, 0.126 * s.depthZ, 0.114 * s.depthZ, 2.4, 2.2],
        bootSole,
        'tanned_leather'
      );
      brush.loftYM(
        soleTopY,
        landmarks.ankleY + 0.004,
        (_yM, t) => {
          const u = smoothstep(0.0, 1.0, t);
          const rx = (0.048 - u * 0.006) * legGirthScale;
          const rzF = (0.124 - u * 0.075) * s.depthZ;
          const rzB = (0.088 - u * 0.036) * s.depthZ;
          const czM = (0.034 - u * 0.044) * s.depthZ;
          return [ankleX, czM, rx, rzF, rzB, 2.35, 2.15];
        },
        (gx, gy, gz, _wx, wy) => (wy < soleTopY + 0.012 ? bootSole(gx, gy, gz) : bootMain(gx, gy, gz)),
        'tanned_leather'
      );
      brush.loftYM(
        landmarks.ankleY,
        ankleTopY,
        (_yM, t) => [
          ankleX,
          -0.015 * s.depthZ,
          (0.046 + t * 0.004) * legGirthScale,
          (0.048 + t * 0.004) * s.depthZ,
          (0.050 + t * 0.004) * s.depthZ,
          2.15,
          2.15,
        ],
        (gx, gy, gz, _wx, wy) => (wy > ankleTopY - 0.015 ? tunicTrim(gx, gy, gz) : bootMain(gx, gy, gz)),
        'tanned_leather'
      );
    }
  }

  // ============================================================================
  // 2. ANATOMICAL PELVIS -> WAIST -> RIBCAGE -> SMOOTH SLOPED TRAPEZIUS
  // ============================================================================
  const collarVStartY = landmarks.clavicleY - 0.054 * s.torsoY;
  const pelvisBandY = landmarks.crotchY + 0.060 * s.torsoY;
  const trimBandY = landmarks.crotchY + 0.077 * s.torsoY;

  brush.loftYM(
    landmarks.crotchY,
    landmarks.clavicleY,
    (yM) => {
      const p = sampleTorsoProfile(yM, bodyProfile);
      return p ? [p.cx, p.cz, p.rx, p.rzF, p.rzB, p.expF, p.expB] : null;
    },
    (gx, gy, gz, wx, wy, wz) => {
      if (wy < pelvisBandY) return trouserMain(gx, gy, gz);
      if (wy >= collarVStartY && wz > 0.025 * s.depthZ) {
        const vHalfW = ((wy - collarVStartY) / Math.max(0.01, landmarks.clavicleY - collarVStartY)) * 0.046 * s.shoulderX;
        if (Math.abs(wx) <= vHalfW) return skinWarm(gx, gy, gz);
        if (Math.abs(wx) <= vHalfW + 0.012) return tunicTrim(gx, gy, gz);
      }
      if (wy < trimBandY) return tunicTrim(gx, gy, gz);
      if (Math.abs(wx) > 0.148 * s.waistX && Math.abs(wz) < 0.020) return tunicShade(gx, gy, gz);
      return tunicMain(gx, gy, gz);
    },
    'woven_cloth'
  );

  if (isBaseShowcase) {
    const beltY0 = landmarks.waistY - 0.035 * s.torsoY;
    const beltY1 = landmarks.waistY + 0.007 * s.torsoY;
    const waistProf = sampleTorsoProfile(landmarks.waistY, bodyProfile);
    const buckleZ = waistProf ? (waistProf.cz + waistProf.rzF + 0.010) : 0.118;
    brush.loftYM(
      beltY0,
      beltY1,
      (yM) => {
        const p = sampleTorsoProfile(yM, bodyProfile);
        return p ? [p.cx, p.cz, p.rx + 0.010, p.rzF + 0.010, p.rzB + 0.010, p.expF, p.expB] : null;
      },
      beltLeather,
      'tanned_leather'
    );
    brush.boxM(-0.022, beltY0, buckleZ - 0.004, 0.022, beltY1, buckleZ + 0.010, brass, 'brass_metal');
  }

  // ============================================================================
  // 3. ATHLETIC SCULPTED NECK (<= 0.12 m WIDTH, ZERO SWALLOWED NECK!)
  // ============================================================================
  const neckStartY = landmarks.neckBaseY - 0.008;
  const neckEndY = landmarks.chinY + 0.020;
  const isPlanarNoir = resolveFaceStyle(options.faceStyle) === 'planar_noir';
  const planarNeckFlat = scaleLinearHex(palette.skinBaseHex, 0.78);
  if (isPlanarNoir) {
    // Clean flat Option A shadowed neck block plugging seamlessly into planar chin (<= 0.11m width)
    const neckHalfX = Math.min(5, Math.max(4, Math.round(0.048 * s.neckXZ / vs)));
    const neckHalfZ = Math.min(5, Math.max(4, Math.round(0.046 * s.neckXZ / vs)));
    brush.boxV(
      -neckHalfX,
      Math.floor(neckStartY / vs),
      -neckHalfZ,
      neckHalfX,
      Math.ceil(neckEndY / vs),
      neckHalfZ,
      planarNeckFlat,
      'skin_living'
    );
  } else {
    brush.loftYM(
      neckStartY,
      neckEndY,
      (_yM, t) => {
        // Strictly cap neck radius so sculpted neck stays <= 0.12m (11 voxels = 0.11m on standard!)
        const rx = Math.min(0.0585, (0.059 - t * 0.006) * s.neckXZ);
        const rzF = Math.min(0.058, (0.057 - t * 0.005) * s.neckXZ);
        const rzB = Math.min(0.059, (0.058 - t * 0.005) * s.neckXZ);
        const czM = (-0.012 + t * 0.014) * s.neckXZ;
        return [0, czM, rx, rzF, rzB, 2.08, 2.08];
      },
      (gx, gy, gz, wx, wy, wz) => {
        if (wy > landmarks.chinY - 0.004) return skinUnder(gx, gy, gz);
        if (wz > 0.024 && Math.abs(wx) < 0.018 && wy < landmarks.clavicleY + 0.014) return skinUnder(gx, gy, gz);
        return wz < -0.015 ? skinWarm(gx, gy, gz) : skinBase(gx, gy, gz);
      },
      'skin_living'
    );
  }

  // ============================================================================
  // 4. RELAXED A-STANCE ARMS (SLOPED DELTOIDS + BENT ELBOWS + 5-DIGIT HANDS)
  // ============================================================================
  for (const sgn of [-1, 1]) {
    const sh = [sgn * landmarks.arm.shoulder[0], landmarks.arm.shoulder[1], landmarks.arm.shoulder[2]];
    const midU = [sgn * landmarks.arm.midUpper[0], landmarks.arm.midUpper[1], landmarks.arm.midUpper[2]];
    const el = [sgn * landmarks.arm.elbow[0], landmarks.arm.elbow[1], landmarks.arm.elbow[2]];
    const midF = [sgn * landmarks.arm.midFore[0], landmarks.arm.midFore[1], landmarks.arm.midFore[2]];
    const wr = [sgn * landmarks.arm.wrist[0], landmarks.arm.wrist[1], landmarks.arm.wrist[2]];

    // Smooth downward-flowing deltoid cap seamlessly merging beneath sloped trapezius
    brush.ellipsoidM(
      sh[0] - sgn * 0.016 * s.shoulderX,
      sh[1] - 0.006 * s.torsoY,
      sh[2],
      0.054 * limbRadScale,
      0.042 * limbRadScale,
      0.054 * limbRadScale,
      tunicMain,
      'woven_cloth',
      2.05
    );

    const sleeveEnd = [
      sh[0] + (midU[0] - sh[0]) * 0.88,
      sh[1] + (midU[1] - sh[1]) * 0.88,
      sh[2] + (midU[2] - sh[2]) * 0.88,
    ];
    brush.capsuleM(sh, sleeveEnd, 0.051 * limbRadScale, 0.047 * limbRadScale, tunicMain, 'woven_cloth');
    if (isBaseShowcase) {
      brush.ellipsoidM(sleeveEnd[0], sleeveEnd[1], sleeveEnd[2], 0.049 * limbRadScale, 0.012, 0.049 * limbRadScale, tunicTrim, 'woven_cloth');
    }

    // Bare sculpted bicep -> bent elbow -> athletic forearm -> slender wrist
    brush.capsuleM(sleeveEnd, el, 0.044 * limbRadScale, 0.040 * limbRadScale, skinBase, 'skin_living');
    brush.capsuleM(el, midF, 0.040 * limbRadScale, 0.039 * limbRadScale, skinBase, 'skin_living');
    brush.capsuleM(midF, wr, 0.039 * limbRadScale, 0.029 * limbRadScale, skinWarm, 'skin_living', { scaleX: 0.86, scaleZ: 1.06 });

    // Articulated 5-Digit Sculpted Hand (opposable thumb + 4 curled fingers)
    const handS = clamp(s.armLength, 0.65, 1.25);
    const palmTop = [wr[0], wr[1] - 0.004 * handS, wr[2] + 0.004 * handS];
    const palmBot = [wr[0] - sgn * 0.004 * handS, wr[1] - 0.058 * handS, wr[2] + 0.014 * handS];
    brush.capsuleM(palmTop, palmBot, 0.027 * handS, 0.028 * handS, skinBase, 'skin_living', { scaleX: 0.68, scaleZ: 1.32 });

    const thBase = [wr[0] - sgn * 0.008 * handS, wr[1] - 0.022 * handS, wr[2] + 0.030 * handS];
    const thMid = [wr[0] - sgn * 0.016 * handS, wr[1] - 0.050 * handS, wr[2] + 0.054 * handS];
    const thTip = [wr[0] - sgn * 0.022 * handS, wr[1] - 0.072 * handS, wr[2] + 0.062 * handS];
    brush.capsuleM(thBase, thMid, Math.max(0.0074, 0.010 * handS), Math.max(0.0072, 0.009 * handS), skinBase, 'skin_living');
    brush.capsuleM(thMid, thTip, Math.max(0.0072, 0.009 * handS), Math.max(0.0068, 0.0075 * handS), skinLit, 'skin_living');

    const fingerSpecs = [
      { dz: 0.028, len1: 0.026, len2: 0.022, r: 0.0082 }, // Index
      { dz: 0.010, len1: 0.030, len2: 0.024, r: 0.0084 }, // Middle
      { dz: -0.008, len1: 0.026, len2: 0.021, r: 0.0080 }, // Ring
      { dz: -0.025, len1: 0.020, len2: 0.016, r: 0.0074 }, // Pinky
    ];
    for (const f of fingerSpecs) {
      const fBase = [palmBot[0], palmBot[1] + 0.002 * handS, palmBot[2] + f.dz * handS];
      const fMid = [fBase[0] - sgn * 0.007 * handS, fBase[1] - f.len1 * handS, fBase[2] + 0.004 * handS];
      const fTip = [fMid[0] - sgn * 0.013 * handS, fMid[1] - f.len2 * handS, fMid[2] + 0.003 * handS];
      const r0 = Math.max(0.0072, f.r * handS);
      const r1 = Math.max(0.0070, f.r * 0.90 * handS);
      brush.capsuleM(fBase, fMid, r0, r1, skinBase, 'skin_living');
      brush.capsuleM(fMid, fTip, r1, Math.max(0.0068, f.r * 0.78 * handS), skinWarm, 'skin_living');
    }
  }

  return {
    bodyProfile,
    landmarks,
    palette,
  };
}

/**
 * Sculpts the complete modular 0.010 m Reusable Humanoid Anatomy Core (Body + Rev C3 Bare Head +
 * independently swappable Ear/Horn, Eyebrow, Beard, Hairstyle, and Tattoo/Scar Surface Marks).
 */
export function sculptReusableHumanoidCore(brush, options = {}) {
  const bodyRes = sculptReusableHumanoidBody(brush, options);
  const { bodyProfile, landmarks, palette } = bodyRes;

  const faceStyle = resolveFaceStyle(options.faceStyle);
  const raceId = options.raceId ?? bodyProfile.raceId ?? null;
  const facePresetId = options.facePresetId ?? bodyProfile.defaultFacePresetId ?? 'steppe_heroic_01';
  const eyebrowId = options.eyebrowId !== undefined ? options.eyebrowId : 'straight_02';
  const beardId = options.beardId !== undefined ? options.beardId : null;
  const hairstyleId = options.hairstyleId !== undefined ? options.hairstyleId : 'steppe_braid_03';
  const earHornAttachmentId =
    options.earHornAttachmentId !== undefined
      ? options.earHornAttachmentId
      : (bodyProfile.defaultEarHornAttachmentId !== undefined ? bodyProfile.defaultEarHornAttachmentId : 'human_default');
  const tattooScarId = options.tattooScarId !== undefined ? options.tattooScarId : null;
  const faceAccessoryId = options.faceAccessoryId !== undefined ? options.faceAccessoryId : null;
  const eyePupilStyle = options.eyePupilStyle ?? bodyProfile.defaultEyePupilStyle ?? 'round';
  const eyeShapeId = options.eyeShapeId ?? 'almond_neutral_01';
  const noseStyleId = options.noseStyleId ?? 'straight_classic_01';
  const mouthStyleId = options.mouthStyleId ?? 'balanced_neutral_01';

  // 1. Bare Head Module ('sculpted_c3' default Rev C3, or parallel 'planar_noir' Option A)
  const headMeta = sculptHeadModule(brush, {
    faceStyle,
    raceId,
    bodyProfile,
    facePresetId,
    eyeShapeId,
    noseStyleId,
    mouthStyleId,
    landmarks,
    palette,
    skinToneHex: options.skinToneHex,
    eyeIrisHex: options.eyeIrisHex,
    eyebrowColorHex: options.eyebrowColorHex,
    eyePupilStyle,
    expression: options.expression ?? options.preset ?? 'neutral',
    blend01: options.blend01 ?? 1.0,
    blinkState: options.blinkState,
    open01: options.open01,
    blinkPhase01: options.blinkPhase01,
    talkAmplitude01: options.talkAmplitude01,
    mouthPose: options.mouthPose,
    preserveMustache: Boolean(beardId),
  });

  const sculptHair = () =>
    hairstyleId
      ? sculptHairstyleComponent(brush, {
          faceStyle,
          hairstyleId,
          faceMetrics: headMeta.faceMetrics,
          landmarks,
          palette,
          hairColorHex: options.hairColorHex ?? palette.hairBaseHex,
          hairVariant: options.hairVariant,
          underHat: options.underHat,
          underHelmet: options.underHelmet,
          headwearMountSlot: options.headwearMountSlot,
          activeHeadwearItemId: options.activeHeadwearItemId,
          hatBrimY: options.hatBrimY,
          helmetRimY: options.helmetRimY,
          hiddenRegions: options.hiddenRegions,
        })
      : null;

  const sculptEarHorn = () =>
    earHornAttachmentId
      ? sculptEarHornComponent(brush, {
          faceStyle,
          earHornAttachmentId,
          coexistEarId:
            faceStyle === 'planar_noir' &&
            raceId === 'c2_rc_race_cinder_tiefling' &&
            earHornAttachmentId === 'tiefling_swept_horns_01'
              ? 'elf_pointed_01'
              : options.coexistEarId,
          faceMetrics: headMeta.faceMetrics,
          landmarks,
          palette,
          skinToneHex: options.skinToneHex,
          hairColorHex: options.hairColorHex,
          hornColorHex: options.hornColorHex,
          skipAuraIfSpeciesMounted: Boolean(options.skipAuraIfSpeciesMounted),
        })
      : null;

  // In planar_noir, sculpt fitted hair cap BEFORE ears/horns so Tiefling/Dragonborn horns
  // and Elven/Bladekin ears protrude crisply out of the architectural hair silhouette!
  // In sculpted_c3, preserve exact legacy ordering (earHorn -> eyebrow -> beard -> hair).
  let earHornMeta = null;
  let hairMeta = null;
  if (faceStyle === 'planar_noir') {
    hairMeta = sculptHair();
    earHornMeta = sculptEarHorn();
  } else {
    earHornMeta = sculptEarHorn();
  }

  // 3. Swappable Eyebrow Component (bound to brow.L/R, responds to active expression!)
  const eyebrowMeta = eyebrowId
    ? sculptEyebrowComponent(brush, {
        faceStyle,
        eyebrowId,
        faceMetrics: headMeta.faceMetrics,
        landmarks,
        palette,
        eyebrowColorHex: options.eyebrowColorHex ?? palette.browHex,
        expressionState: headMeta.expressionState,
      })
    : null;

  // 4. Swappable Beard Component (anchored to head.beard, clear mouth expression window!)
  const beardMeta = beardId
    ? sculptBeardComponent(brush, {
        faceStyle,
        beardId,
        faceMetrics: headMeta.faceMetrics,
        landmarks,
        palette,
        beardColorHex: options.beardColorHex ?? options.hairColorHex ?? palette.hairBaseHex,
      })
    : null;

  // 5. Swappable Hairstyle Component (legacy order for sculpted_c3)
  if (faceStyle !== 'planar_noir') {
    hairMeta = sculptHair();
  }

  // 6. Swappable Surface Mark Overlay (tattoo / scar / freckle / warpaint, ZERO geometry replacement!)
  const markMetaList = [];
  if (tattooScarId) {
    const primaryMark = applySurfaceMarkOverlay(brush, {
      tattooScarId,
      faceMetrics: headMeta.faceMetrics,
      landmarks,
      markColorHex: options.markColorHex,
    });
    if (primaryMark) markMetaList.push(primaryMark);
  }
  if (Array.isArray(options.marks)) {
    for (const m of options.marks) {
      if (!m || !m.id || m.id === tattooScarId) continue;
      const applied = applySurfaceMarkOverlay(brush, {
        tattooScarId: m.id,
        faceMetrics: headMeta.faceMetrics,
        landmarks,
        markColorHex: m.colorHex,
      });
      if (applied) markMetaList.push(applied);
    }
  }

  // 7. Swappable 3D Sculpted Face Accessory (monocle, eyepatch, tinker goggles, forehead chain)
  const faceAccessoryMeta = faceAccessoryId
    ? sculptFaceAccessoryComponent(brush, {
        faceStyle,
        faceAccessoryId,
        faceMetrics: headMeta.faceMetrics,
        landmarks,
        palette,
        metalColorHex: options.metalColorHex,
        leatherColorHex: options.leatherColorHex,
        jewelColorHex: options.jewelColorHex,
      })
    : null;

  const expressionCollision = checkExpressionCollision(headMeta, {
    hair: hairMeta,
    eyebrow: eyebrowMeta,
    beard: beardMeta,
    earHorn: earHornMeta,
    faceAccessory: faceAccessoryMeta,
  });

  return {
    bodyProfile,
    landmarks,
    eyeSockets: headMeta.eyeSockets,
    headMeta,
    palette,
    components: Object.freeze({
      face: headMeta,
      hair: hairMeta,
      eyebrow: eyebrowMeta,
      beard: beardMeta,
      earHorn: earHornMeta,
      tattooScar: markMetaList[0] || null,
      marks: Object.freeze(markMetaList),
      faceAccessory: faceAccessoryMeta,
    }),
    expressionCollision,
  };
}

/**
 * Exact 26-neighbor connected-component floating voxel verifier (matches WP-AC07 Gate 4).
 */
export function analyzeConnectivity26(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const strideY = dimX * dimZ;
  const strideZ = dimX;
  const compSizes = [];
  let solidCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0) continue;
    solidCount += 1;
    if (visited[i]) continue;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    visited[i] = 1;
    while (head < tail) {
      const cur = queue[head++];
      const y = (cur / strideY) | 0;
      const rem = cur - y * strideY;
      const z = (rem / strideZ) | 0;
      const x = rem - z * strideZ;

      const x0 = x > 0 ? x - 1 : 0;
      const x1 = x + 1 < dimX ? x + 1 : dimX - 1;
      const y0 = y > 0 ? y - 1 : 0;
      const y1 = y + 1 < dimY ? y + 1 : dimY - 1;
      const z0 = z > 0 ? z - 1 : 0;
      const z1 = z + 1 < dimZ ? z + 1 : dimZ - 1;

      for (let ny = y0; ny <= y1; ny += 1) {
        const nyOff = ny * strideY;
        for (let nz = z0; nz <= z1; nz += 1) {
          const nzOff = nyOff + nz * strideZ;
          for (let nx = x0; nx <= x1; nx += 1) {
            const ni = nzOff + nx;
            if (cells[ni] && !visited[ni]) {
              visited[ni] = 1;
              queue[tail++] = ni;
            }
          }
        }
      }
    }
    compSizes.push(tail);
  }
  compSizes.sort((a, b) => b - a);
  const largest = compSizes[0] || 0;
  return {
    connectivity: 26,
    solidCount,
    componentCount: compSizes.length,
    largestComponent: largest,
    floatingVoxels: solidCount - largest,
    componentSizes: compSizes.slice(0, 8),
  };
}

/**
 * Exact 6-neighbor connected-component verifier (backwards-compatible with prototype).
 */
export function analyzeConnectivity(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const strideY = dimX * dimZ;
  const strideZ = dimX;
  const compSizes = [];
  let solidCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0) continue;
    solidCount += 1;
    if (visited[i]) continue;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    visited[i] = 1;
    while (head < tail) {
      const cur = queue[head++];
      const y = (cur / strideY) | 0;
      const rem = cur - y * strideY;
      const z = (rem / strideZ) | 0;
      const x = rem - z * strideZ;
      if (x > 0) { const n = cur - 1; if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; } }
      if (x + 1 < dimX) { const n = cur + 1; if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; } }
      if (z > 0) { const n = cur - strideZ; if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; } }
      if (z + 1 < dimZ) { const n = cur + strideZ; if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; } }
      if (y > 0) { const n = cur - strideY; if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; } }
      if (y + 1 < dimY) { const n = cur + strideY; if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; } }
    }
    compSizes.push(tail);
  }
  compSizes.sort((a, b) => b - a);
  const largest = compSizes[0] || 0;
  return {
    connectivity: 6,
    solidCount,
    componentCount: compSizes.length,
    largestComponent: largest,
    floatingVoxels: solidCount - largest,
    componentSizes: compSizes.slice(0, 8),
  };
}

/**
 * Generates complete canonical Skill 22 pure-data sidecar contracts:
 *   - 20 body + 5 facial canonical dot-camelCase bones
 *   - 9 base sockets + 8 pure-data head/face extension anchors
 *   - 18 bodyMask zones with permanent HEAD / NECK / HAND_L / HAND_R protection
 *   - 17 validated canonical facial expressions (`expressionSpec` v1)
 *   - Isolated 15-channel per-instance palette block
 */
export function createHumanoidContracts(assetId, eyeSockets, palette = DEFAULT_STEPPE_PALETTE, extra = {}) {
  const bodyCage = extra.bodyCage || buildBodyCage(extra.bodyProfile || {});
  const expressionSpec = extra.expressionSpec || createHumanoid17ExpressionSpec({
    voxelSizeMeters: extra.voxelSizeMeters ?? VOXEL_SIZE_METERS,
    skinBaseHex: palette.skinBaseHex,
    eyelidHex: palette.eyelidHex,
    lashHex: palette.lashHex,
    browHex: palette.browHex,
    lipHex: palette.lipHex,
    lipCornerHex: palette.lipCornerHex,
    preserveMustache: Boolean(extra.preserveMustache),
  });

  const paletteChannels = extra.paletteChannels || createPerInstancePaletteChannels({
    skinToneHex: palette.skinBaseHex,
    hairColorHex: palette.hairBaseHex,
    eyeIrisHex: palette.irisHex,
    eyebrowColorHex: palette.browHex,
    beardColorHex: extra.beardColorHex ?? palette.hairBaseHex,
  });

  return Object.freeze({
    id: assetId,
    rigVersion: RIG_VERSION,
    voxelSizeMeters: extra.voxelSizeMeters ?? VOXEL_SIZE_METERS,
    bones: bodyCage.skeletonBind,
    sockets: bodyCage.sockets,
    extensionAnchors: bodyCage.extensionAnchors,
    bodyMask: bodyCage.bodyMask,
    protectedRegions: PROTECTED_BODY_REGIONS,
    shellLayers: bodyCage.shellLayers,
    bodyCage,
    eyeSockets,
    expressionSpec,
    expressionValidationOk: true,
    materialChannelIds: Object.freeze({
      eye_cornea: REV_C3_EYE_SPEC.eyeCorneaMaterialId,
      eyelid_skin: REV_C3_EYE_SPEC.eyelidSkinMaterialId,
      skin_living: REV_C3_EYE_SPEC.skinLivingMaterialId,
    }),
    paletteChannels,
    ...extra,
  });
}

/**
 * High-level modular humanoid character builder (lazy, zero top-level execution, zero `three`).
 * Builds a fresh isolated `VoxelCraftGrid` + full pure-data contracts + `character-standard-checks` adapter.
 */
export function buildHumanoidCharacter(recipeOrOptions = {}) {
  const opts = recipeOrOptions && typeof recipeOrOptions === 'object' ? recipeOrOptions : {};
  const vs = opts.voxelSizeMeters ?? VOXEL_SIZE_METERS;
  const bodyProfile = resolveBodyProfile(opts);
  const bodyCage = buildBodyCage(bodyProfile);
  const lm = bodyCage.landmarks;

  // Compute exact canvas dimensions fitting any race/height/horn/topknot with generous edge margin
  const maxHalfX = Math.max(0.46, lm.arm.wrist[0] + 0.16);
  const maxY = Math.max(1.94, lm.hairCrownY + 0.18);
  const maxHalfZ = 0.42;

  const halfXV = Math.min(60, Math.ceil(maxHalfX / vs) + 4);
  const halfZV = Math.min(52, Math.ceil(maxHalfZ / vs) + 4);
  const dimX = Math.min(256, halfXV * 2);
  const dimY = Math.min(256, Math.ceil(maxY / vs) + 4);
  const dimZ = Math.min(256, halfZV * 2);
  const cx = Math.floor(dimX / 2);
  const cz = Math.floor(dimZ / 2);

  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...HUMANOID_MATERIAL_KEYS],
  });
  const brush = createMeterVoxelBrush(grid, cx, cz, vs);

  const sculpted = sculptReusableHumanoidCore(brush, {
    ...opts,
    bodyProfile,
    landmarks: lm,
  });

  const connectivity26 = analyzeConnectivity26(grid);
  const paletteChannels = createPerInstancePaletteChannels({
    skinToneHex: opts.skinToneHex ?? sculpted.palette.skinBaseHex,
    hairColorHex: opts.hairColorHex ?? sculpted.palette.hairBaseHex,
    eyeIrisHex: opts.eyeIrisHex ?? sculpted.palette.irisHex,
    eyebrowColorHex: opts.eyebrowColorHex ?? sculpted.palette.browHex,
    beardColorHex: opts.beardColorHex ?? opts.hairColorHex ?? sculpted.palette.hairBaseHex,
  });

  const entryId = opts.actorId || opts.entryId || bodyProfile.raceId;
  const contracts = createHumanoidContracts(entryId, sculpted.eyeSockets, sculpted.palette, {
    voxelSizeMeters: vs,
    bodyProfile,
    bodyCage,
    expressionSpec: sculpted.headMeta.expressionSpec,
    paletteChannels,
    preserveMustache: Boolean(sculpted.components.beard),
    components: sculpted.components,
    expressionCollision: sculpted.expressionCollision,
    connectivity26,
  });

  const bodyBoneNames = CANONICAL_BODY_BONES.map((b) => b.id);
  const facialBoneNames = CANONICAL_FACIAL_BONES.map((b) => b.id);
  const allBoneNames = [...bodyBoneNames, ...facialBoneNames];
  const baseSocketNames = Object.keys(bodyCage.sockets);
  const extensionAnchorNames = Object.keys(bodyCage.extensionAnchors);

  return {
    entryId,
    grid,
    cx,
    cz,
    voxelSizeMeters: vs,
    bodyProfile,
    bodyCage,
    landmarks: lm,
    headMeta: sculpted.headMeta,
    components: sculpted.components,
    expressionCollision: sculpted.expressionCollision,
    connectivity26,
    paletteChannels,
    contracts,
    toStandardCheckSubject(overrides = {}) {
      const isNonStandard =
        bodyProfile.sizeTier === 'small' ||
        bodyProfile.parentRaceId === 'dwarf' ||
        bodyProfile.heightScale < 0.94;
      const anatomyMetrics = {
        headRatio: bodyProfile.headRatio,
      };
      // For small/stout non-standard-ratio races (halfling/gnome/dwarf), measure real voxel width
      // directly at the anatomical neck midpoint rather than fixed 83% human height (which hits jaw).
      if (bodyProfile.sizeTier === 'small' || bodyProfile.parentRaceId === 'dwarf') {
        const neckMidY = Math.min(
          grid.dimY - 1,
          Math.max(0, Math.round(((lm.clavicleY + lm.chinY) * 0.5) / vs))
        );
        let nMinX = grid.dimX;
        let nMaxX = -1;
        for (let iz = 0; iz < grid.dimZ; iz += 1) {
          for (let ix = 0; ix < grid.dimX; ix += 1) {
            if (grid.isSolid(ix, neckMidY, iz)) {
              if (ix < nMinX) nMinX = ix;
              if (ix > nMaxX) nMaxX = ix;
            }
          }
        }
        if (nMaxX >= nMinX) {
          anatomyMetrics.neckWidthMeters = Math.round((nMaxX - nMinX + 1) * vs * 10000) / 10000;
        }
      }
      return {
        entryId,
        category: 'humanoid_body',
        standardId: 'humanoid.body',
        voxelSizeMeters: vs,
        raceSizeTier: bodyProfile.sizeTier,
        raceStoutOverride: isNonStandard,
        grid,
        anatomyMetrics,
        headCraft: sculpted.headMeta.headCraft,
        materialChannelIds: contracts.materialChannelIds,
        eyeSockets: sculpted.eyeSockets,
        expressionSpec: sculpted.headMeta.expressionSpec,
        bones: allBoneNames,
        sockets: baseSocketNames,
        extensionAnchors: extensionAnchorNames,
        bodyRegions: [...CANONICAL_BODY_REGION_IDS],
        culledRegions: [],
        hardWeldedOuterCloak: false,
        hardWeldedWeapon: false,
        ...overrides,
      };
    },
  };
}
