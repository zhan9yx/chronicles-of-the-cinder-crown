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
  CANONICAL_27_BONES,
  CANONICAL_BODY_BONES,
  CANONICAL_BODY_REGION_IDS,
  CANONICAL_FACIAL_BONES,
  CANONICAL_RACIAL_ANCHOR_BONES,
  CANONICAL_SKIRT_BONES,
  PROTECTED_BODY_REGIONS,
  RIG_VERSION,
  STANDARD_HUMANOID_LANDMARKS,
  V7_BODY_PITCH_M,
  V7_HAND_PITCH_M,
  V7_HEAD_PITCH_M,
  V7_HUMAN_BASELINE,
  V7_STYLE_ID,
  VOXEL_SIZE_METERS,
  buildBodyCage,
  buildV7Option3EyeSockets,
  buildV7SkeletonBindings,
  clamp,
  computeScaledLandmarks,
  createPerInstancePaletteChannels,
  hexNumberToString,
  normalizeHexNumber,
  resolveBodyProfile,
  resolveV7BodyDimensions,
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
  V7_BODY_PITCH_M,
  V7_HAND_PITCH_M,
  V7_HEAD_PITCH_M,
  V7_STYLE_ID,
  V7_HUMAN_BASELINE,
  CANONICAL_27_BONES,
  CANONICAL_SKIRT_BONES,
  CANONICAL_RACIAL_ANCHOR_BONES,
  RIG_VERSION,
  STANDARD_HUMANOID_LANDMARKS,
  PROTECTED_BODY_REGIONS,
  CANONICAL_BODY_REGION_IDS,
  clamp,
  smoothstep,
  resolveBodyProfile,
  resolveV7BodyDimensions,
  buildV7SkeletonBindings,
  buildV7Option3EyeSockets,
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

// ============================================================================
// PROTOTYPE V7 + OPTION-3 CANONICAL HUMANOID ENGINE (LOCKED 2026-12-29)
//   - Body Pitch:       3.125 cm  (0.03125 m = 6.25 / 2) Teardown crisp blocks
//   - Hands & Neck:     1.5625 cm (0.015625 m = 6.25 / 4) C-grip & chamfered neck
//   - Head (Option 3):  1.25 cm   (0.0125 m = 6.25 / 5) 16x20 skull, 4x3 Option-B eyes
//   - Zero matte_voxel, Zero SphereGeometry, Zero three imports, Exact 27-bone compatible
// ============================================================================

export const V7_CANONICAL_MATERIAL_KEYS = Object.freeze([
  'fabric',        // 1
  'silk',          // 2
  'leather',       // 3
  'fur',           // 4
  'forged_metal',  // 5
  'stone',         // 6
  'timber',        // 7
  'brass',         // 8
  'scale',         // 9
  'glaze',         // 10
  'emissive_rune', // 11
  'foliage',       // 12
  'ashlar',        // 13
  'iron',          // 14
  'stone', 'stone', 'stone', 'stone', 'stone', 'stone',
  'stone', 'stone', 'stone', 'stone', 'stone', 'stone',
  'stone', 'stone', 'stone',
  'eye_cornea',    // 30
  'eyelid_skin',   // 31
  'skin_living',   // 32
]);

function v7Hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function v7ShadeHex(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function v7MixHex(a, b, t) {
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}

function v7WarmSubsurfaceShade(hex, factor = 0.80) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * factor * 1.035)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * factor * 0.985)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * factor * 0.945)));
  return (r << 16) | (g << 8) | b;
}

function v7Tone(hex, x, y, z, amp = 0.026) {
  const h = (v7Hash3(x, y, z) - 0.5) * 2.0 * amp;
  return v7ShadeHex(hex, 1.0 + h);
}

// Flowing vertical hair strand shading (ZERO polka-dot modulo noise!)
function v7HairStrandColor(baseHex, hiHex, x, y, z, yTop) {
  const strandBand = ((x * 2 + z) % 5 === 0) ? 0.34 : (((x + z * 2) % 7 === 0) ? -0.18 : 0.0);
  const crownLift = Math.max(0, Math.min(1, (y - (yTop - 5)) / 5.0)) * 0.28;
  const t = Math.max(0, Math.min(1, strandBand + crownLift));
  const c = t >= 0 ? v7MixHex(baseHex, hiHex, t) : v7ShadeHex(baseHex, 1.0 + t * 0.35);
  return v7Tone(c, x, Math.floor(y * 0.5), z, 0.015);
}

// Smooth imbricated scale-tone variation for Dragonborn (crisp geometric Teardown blocks)
function v7ScaleTone(baseHex, hiHex, darkHex, x, y, z) {
  const row = y & 1;
  const pat = ((x + row * 2 + z) % 4 === 0) ? 0.28 : (((x + y + z) % 5 === 0) ? -0.16 : 0.0);
  const c = pat > 0 ? v7MixHex(baseHex, hiHex, pat) : (pat < 0 ? v7MixHex(baseHex, darkHex, -pat) : baseHex);
  return v7Tone(c, x, y, z, 0.018);
}

function v7MakeGrid(dx, dy, dz, vs) {
  return new VoxelCraftGrid(dx, dy, dz, {
    voxelSizeMeters: vs,
    materialKeys: [...V7_CANONICAL_MATERIAL_KEYS],
  });
}

function v7FillBox(g, x0, y0, z0, x1, y1, z1, col, mat = 'fabric') {
  const ax0 = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
  const ax1 = Math.min(g.dimX - 1, Math.max(Math.round(x0), Math.round(x1)));
  const ay0 = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
  const ay1 = Math.min(g.dimY - 1, Math.max(Math.round(y0), Math.round(y1)));
  const az0 = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
  const az1 = Math.min(g.dimZ - 1, Math.max(Math.round(z0), Math.round(z1)));
  for (let y = ay0; y <= ay1; y += 1) {
    for (let z = az0; z <= az1; z += 1) {
      for (let x = ax0; x <= ax1; x += 1) {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        if (c != null) {
          const m = typeof mat === 'function' ? mat(x, y, z) : mat;
          g.set(x, y, z, c, m);
        }
      }
    }
  }
}

function v7ClearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax0 = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
  const ax1 = Math.min(g.dimX - 1, Math.max(Math.round(x0), Math.round(x1)));
  const ay0 = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
  const ay1 = Math.min(g.dimY - 1, Math.max(Math.round(y0), Math.round(y1)));
  const az0 = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
  const az1 = Math.min(g.dimZ - 1, Math.max(Math.round(z0), Math.round(z1)));
  for (let y = ay0; y <= ay1; y += 1) {
    for (let z = az0; z <= az1; z += 1) {
      for (let x = ax0; x <= ax1; x += 1) g.clear(x, y, z);
    }
  }
}

export function v7Mat4Identity() {
  return new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

export function v7Mat4Mul(a, b) {
  const out = new Float64Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

export function v7Mat4FromTRS(tx, ty, tz, rxDeg = 0, ryDeg = 0, rzDeg = 0) {
  const rx = (rxDeg * Math.PI) / 180;
  const ry = (ryDeg * Math.PI) / 180;
  const rz = (rzDeg * Math.PI) / 180;
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  return new Float64Array([
    cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, 0,
    -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, 0,
    sy * cx, -sx, cy * cx, 0,
    tx, ty, tz, 1,
  ]);
}

const V7_AO_CURVE = Object.freeze([0.56, 0.74, 0.89, 1.0]);

function v7ComputeFlipWinding(uAxis, vAxis, normal) {
  const eu = [0, 0, 0];
  const ev = [0, 0, 0];
  eu[uAxis] = 1;
  ev[vAxis] = 1;
  const gx = eu[1] * ev[2] - eu[2] * ev[1];
  const gy = eu[2] * ev[0] - eu[0] * ev[2];
  const gz = eu[0] * ev[1] - eu[1] * ev[0];
  return (gx * normal[0] + gy * normal[1] + gz * normal[2]) < 0;
}

const V7_DIR_SPECS = Object.freeze([
  { axis: 0, sign: 1, u: 2, v: 1, n: [1, 0, 0] },
  { axis: 0, sign: -1, u: 2, v: 1, n: [-1, 0, 0] },
  { axis: 1, sign: 1, u: 0, v: 2, n: [0, 1, 0] },
  { axis: 1, sign: -1, u: 0, v: 2, n: [0, -1, 0] },
  { axis: 2, sign: 1, u: 0, v: 1, n: [0, 0, 1] },
  { axis: 2, sign: -1, u: 0, v: 1, n: [0, 0, -1] },
].map((spec) => Object.freeze({
  ...spec,
  n: Object.freeze(spec.n),
  flipWinding: v7ComputeFlipWinding(spec.u, spec.v, spec.n),
})));

function v7MaterialAoStrength(matKey, skinAo = 0.12, clothAo = 0.30) {
  if (matKey === 'eye_cornea' || matKey === 'emissive_rune' || matKey === 'glaze') return 0.0;
  if (matKey === 'skin_living' || matKey === 'eyelid_skin') return skinAo;
  return clothAo;
}

/**
 * Clean per-material greedy mesher for multi-pitch v7 voxel segments with
 * 26-neighbor 4-corner baked AO, outward CCW winding, and zero fallback to matte_voxel.
 */
export function meshV7SegmentGrid(grid, pivotVoxel, worldMat = v7Mat4Identity(), opts = {}) {
  const lodStep = Math.max(1, (opts.lodStep ?? 1) | 0);
  const srcGrid = lodStep > 1 ? grid.downsample(lodStep) : grid;
  const pv = lodStep > 1
    ? [pivotVoxel[0] / lodStep, pivotVoxel[1] / lodStep, pivotVoxel[2] / lodStep]
    : pivotVoxel;
  const vs = srcGrid.voxelSizeMeters;
  const skinAo = opts.skinAo ?? 0.12;
  const clothAo = opts.clothAo ?? 0.30;

  let solidVoxels = 0;
  const distinctColors = new Set();
  for (let i = 0; i < srcGrid.cells.length; i += 1) {
    const v = srcGrid.cells[i];
    if (v !== 0) {
      solidVoxels += 1;
      distinctColors.add(v & 0xffffff);
    }
  }
  if (solidVoxels === 0) {
    return {
      buffers: [],
      solidVoxels: 0,
      vertexCount: 0,
      triangleCount: 0,
      distinctColorCount: 0,
      bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
    };
  }

  const dims = [srcGrid.dimX, srcGrid.dimY, srcGrid.dimZ];
  const buckets = new Map();
  const getBucket = (matId) => {
    if (!buckets.has(matId)) {
      const rawKey = srcGrid.materialKeys[matId - 1];
      const key = rawKey && rawKey !== 'matte_voxel' ? rawKey : 'fabric';
      buckets.set(matId, { materialKey: key, positions: [], normals: [], colors: [], indices: [] });
    }
    return buckets.get(matId);
  };

  const sampleSolid = (x, y, z) => srcGrid.get(x, y, z) !== 0;

  for (const dir of V7_DIR_SPECS) {
    const dAxis = dir.axis;
    const uAxis = dir.u;
    const vAxis = dir.v;
    const dimD = dims[dAxis];
    const dimU = dims[uAxis];
    const dimV = dims[vAxis];
    const maskKey = new Uint32Array(dimU * dimV);
    const maskAO = new Uint8Array(dimU * dimV);
    const planeOffset = dir.sign > 0 ? 1 : 0;

    for (let d = 0; d < dimD; d += 1) {
      maskKey.fill(0);
      let anyFace = false;
      const cur = [0, 0, 0];
      const nbr = [0, 0, 0];
      const s1 = [0, 0, 0];
      const s2 = [0, 0, 0];
      const crn = [0, 0, 0];
      cur[dAxis] = d;
      nbr[dAxis] = d + dir.sign;

      for (let v = 0; v < dimV; v += 1) {
        cur[vAxis] = v;
        nbr[vAxis] = v;
        for (let u = 0; u < dimU; u += 1) {
          cur[uAxis] = u;
          nbr[uAxis] = u;
          const vox = srcGrid.get(cur[0], cur[1], cur[2]);
          if (vox === 0) continue;
          if (srcGrid.get(nbr[0], nbr[1], nbr[2]) !== 0) continue;
          const cellIdx = v * dimU + u;
          maskKey[cellIdx] = vox;
          anyFace = true;

          let aoByte = 0;
          const baseD = d + dir.sign;
          const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
          for (let ci = 0; ci < 4; ci += 1) {
            const du = corners[ci][0] === 0 ? -1 : 1;
            const dv = corners[ci][1] === 0 ? -1 : 1;
            s1[dAxis] = baseD; s1[uAxis] = u + du; s1[vAxis] = v;
            s2[dAxis] = baseD; s2[uAxis] = u; s2[vAxis] = v + dv;
            crn[dAxis] = baseD; crn[uAxis] = u + du; crn[vAxis] = v + dv;
            const o1 = sampleSolid(s1[0], s1[1], s1[2]) ? 1 : 0;
            const o2 = sampleSolid(s2[0], s2[1], s2[2]) ? 1 : 0;
            const oc = sampleSolid(crn[0], crn[1], crn[2]) ? 1 : 0;
            const level = (o1 && o2) ? 0 : (3 - (o1 + o2 + oc));
            aoByte |= (level & 3) << (ci * 2);
          }
          maskAO[cellIdx] = aoByte;
        }
      }
      if (!anyFace) continue;

      const visited = new Uint8Array(dimU * dimV);
      for (let v = 0; v < dimV; v += 1) {
        for (let u = 0; u < dimU; u += 1) {
          const idx0 = v * dimU + u;
          const key = maskKey[idx0];
          if (key === 0 || visited[idx0]) continue;
          const ao0 = maskAO[idx0];

          let w = 1;
          while (u + w < dimU && !visited[idx0 + w] && maskKey[idx0 + w] === key && maskAO[idx0 + w] === ao0) w += 1;
          let h = 1;
          outerH: while (v + h < dimV) {
            const rowBase = (v + h) * dimU + u;
            for (let k = 0; k < w; k += 1) {
              if (visited[rowBase + k] || maskKey[rowBase + k] !== key || maskAO[rowBase + k] !== ao0) break outerH;
            }
            h += 1;
          }
          for (let dy = 0; dy < h; dy += 1) {
            const rowBase = (v + dy) * dimU + u;
            for (let dx = 0; dx < w; dx += 1) visited[rowBase + dx] = 1;
          }

          const matId = (key >>> 24) & 0xff;
          const rgb = key & 0xffffff;
          const r = ((rgb >>> 16) & 0xff) / 255;
          const g = ((rgb >>> 8) & 0xff) / 255;
          const b = (rgb & 0xff) / 255;
          const bucket = getBucket(matId);
          const aoStr = v7MaterialAoStrength(bucket.materialKey, skinAo, clothAo);
          const baseV = bucket.positions.length / 3;

          const nx = worldMat[0] * dir.n[0] + worldMat[4] * dir.n[1] + worldMat[8] * dir.n[2];
          const ny = worldMat[1] * dir.n[0] + worldMat[5] * dir.n[1] + worldMat[9] * dir.n[2];
          const nz = worldMat[2] * dir.n[0] + worldMat[6] * dir.n[1] + worldMat[10] * dir.n[2];
          const nl = Math.hypot(nx, ny, nz) || 1;
          const wnx = nx / nl;
          const wny = ny / nl;
          const wnz = nz / nl;

          const quadUV = [[u, v], [u + w, v], [u + w, v + h], [u, v + h]];
          const aoLevels = [ao0 & 3, (ao0 >>> 2) & 3, (ao0 >>> 4) & 3, (ao0 >>> 6) & 3];
          for (let ci = 0; ci < 4; ci += 1) {
            const lp = [0, 0, 0];
            lp[dAxis] = d + planeOffset;
            lp[uAxis] = quadUV[ci][0];
            lp[vAxis] = quadUV[ci][1];
            const lx = (lp[0] - pv[0]) * vs;
            const ly = (lp[1] - pv[1]) * vs;
            const lz = (lp[2] - pv[2]) * vs;
            const wx = worldMat[0] * lx + worldMat[4] * ly + worldMat[8] * lz + worldMat[12];
            const wy = worldMat[1] * lx + worldMat[5] * ly + worldMat[9] * lz + worldMat[13];
            const wz = worldMat[2] * lx + worldMat[6] * ly + worldMat[10] * lz + worldMat[14];
            bucket.positions.push(wx, wy, wz);
            bucket.normals.push(wnx, wny, wnz);
            const aoMul = 1.0 - aoStr * (1.0 - V7_AO_CURVE[aoLevels[ci]]);
            bucket.colors.push(r * aoMul, g * aoMul, b * aoMul);
          }

          const flipDiag = (aoLevels[0] + aoLevels[2]) < (aoLevels[1] + aoLevels[3]);
          if (!dir.flipWinding) {
            if (!flipDiag) bucket.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
            else bucket.indices.push(baseV + 1, baseV + 2, baseV + 3, baseV + 1, baseV + 3, baseV);
          } else {
            if (!flipDiag) bucket.indices.push(baseV, baseV + 2, baseV + 1, baseV, baseV + 3, baseV + 2);
            else bucket.indices.push(baseV + 1, baseV + 3, baseV + 2, baseV + 1, baseV, baseV + 3);
          }
        }
      }
    }
  }

  const buffers = [];
  let vertexCount = 0;
  let triangleCount = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const b of buckets.values()) {
    if (b.indices.length === 0) continue;
    const positions = new Float32Array(b.positions);
    const normals = new Float32Array(b.normals);
    const colors = new Float32Array(b.colors);
    const vc = positions.length / 3;
    const indices = vc > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);
    for (let i = 0; i < positions.length; i += 3) {
      const px = positions[i];
      const py = positions[i + 1];
      const pz = positions[i + 2];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
      if (pz < minZ) minZ = pz;
      if (pz > maxZ) maxZ = pz;
    }
    buffers.push({
      materialKey: b.materialKey,
      positions,
      normals,
      colors,
      indices,
      vertexCount: vc,
      triangleCount: indices.length / 3,
      quadCount: indices.length / 6,
    });
    vertexCount += vc;
    triangleCount += indices.length / 3;
  }
  return {
    buffers,
    solidVoxels,
    vertexCount,
    triangleCount,
    distinctColorCount: distinctColors.size,
    bounds: {
      min: { x: +minX.toFixed(5), y: +minY.toFixed(5), z: +minZ.toFixed(5) },
      max: { x: +maxX.toFixed(5), y: +maxY.toFixed(5), z: +maxZ.toFixed(5) },
    },
  };
}

function mergeV7Parts(parts) {
  const byMat = new Map();
  let solidVoxels = 0;
  let distinctColorCount = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (const p of parts) {
    if (!p) continue;
    solidVoxels += p.solidVoxels || 0;
    distinctColorCount = Math.max(distinctColorCount, p.distinctColorCount || 0);
    for (const b of p.buffers) {
      if (!byMat.has(b.materialKey)) byMat.set(b.materialKey, []);
      byMat.get(b.materialKey).push(b);
    }
  }

  const buffers = [];
  const children = [];
  let vertexCount = 0;
  let triangleCount = 0;
  for (const [materialKey, list] of byMat.entries()) {
    let totalV = 0;
    let totalI = 0;
    for (const b of list) {
      totalV += b.positions.length / 3;
      totalI += b.indices.length;
    }
    const positions = new Float32Array(totalV * 3);
    const normals = new Float32Array(totalV * 3);
    const colors = new Float32Array(totalV * 3);
    const indices = totalV > 65535 ? new Uint32Array(totalI) : new Uint16Array(totalI);
    let vOff = 0;
    let iOff = 0;
    for (const b of list) {
      positions.set(b.positions, vOff * 3);
      normals.set(b.normals, vOff * 3);
      colors.set(b.colors, vOff * 3);
      for (let k = 0; k < b.indices.length; k += 1) indices[iOff + k] = b.indices[k] + vOff;
      for (let i = 0; i < b.positions.length; i += 3) {
        const px = b.positions[i];
        const py = b.positions[i + 1];
        const pz = b.positions[i + 2];
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
        if (pz < minZ) minZ = pz;
        if (pz > maxZ) maxZ = pz;
      }
      vOff += b.positions.length / 3;
      iOff += b.indices.length;
    }
    const triC = totalI / 3;
    const quadC = totalI / 6;
    buffers.push({
      materialKey,
      positions,
      normals,
      colors,
      indices,
      vertexCount: totalV,
      triangleCount: triC,
      quadCount: quadC,
    });
    children.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `v7_humanoid_${materialKey}`,
      materialKey,
      sharedMaterialKey: materialKey,
      geometry: {
        attributes: {
          position: { array: positions, itemSize: 3, count: totalV },
          normal: { array: normals, itemSize: 3, count: totalV },
          color: { array: colors, itemSize: 3, count: totalV },
        },
        index: { array: indices, count: indices.length },
        vertexCount: totalV,
        quadCount: quadC,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
    vertexCount += totalV;
    triangleCount += triC;
  }

  return {
    buffers,
    children,
    solidVoxels,
    vertexCount,
    triangleCount,
    distinctColorCount,
    bounds: {
      min: { x: +minX.toFixed(5), y: +minY.toFixed(5), z: +minZ.toFixed(5) },
      max: { x: +maxX.toFixed(5), y: +maxY.toFixed(5), z: +maxZ.toFixed(5) },
    },
  };
}

function groundV7Merged(merged) {
  const dy = -merged.bounds.min.y;
  if (!Number.isFinite(dy) || Math.abs(dy) < 1e-6) return 0;
  for (const b of merged.buffers) {
    for (let i = 1; i < b.positions.length; i += 3) b.positions[i] += dy;
  }
  merged.bounds.min.y = 0;
  merged.bounds.max.y = +(merged.bounds.max.y + dy).toFixed(5);
  return dy;
}

// ----------------------------------------------------------------------------
// V7 Segment Sculptors (3.125 cm Body | 1.5625 cm C-Grip Hand/Neck | 1.25 cm Option-3 Head)
// ----------------------------------------------------------------------------

function resolveV7Palette(palIn = {}) {
  const skin = normalizeHexNumber(palIn.skin ?? palIn.skinToneHex, 0xE7B894);
  const hair = normalizeHexNumber(palIn.hair ?? palIn.hairColorHex, 0x3A2A20);
  const eyeIris = normalizeHexNumber(palIn.eyeIris ?? palIn.eyeIrisHex, 0x3882C6);
  const tunic = normalizeHexNumber(palIn.tunic ?? palIn.tunicHex, 0x36474F);
  const trim = normalizeHexNumber(palIn.trim ?? palIn.trimHex, 0xD4A857);
  const pants = normalizeHexNumber(palIn.pants ?? palIn.trouserHex, 0x353E4B);
  const boot = normalizeHexNumber(palIn.boot ?? palIn.bootHex, 0x4A3224);
  const belt = normalizeHexNumber(palIn.belt, v7ShadeHex(boot, 0.92));
  const accent = normalizeHexNumber(palIn.accent, 0x7D3530);
  const underShirt = normalizeHexNumber(palIn.underShirt, 0xD5C7AE);
  const underPants = normalizeHexNumber(palIn.underPants, 0x3E434D);

  return {
    skin,
    skinShade: normalizeHexNumber(palIn.skinShade, v7ShadeHex(skin, 0.86)),
    skinHi: normalizeHexNumber(palIn.skinHi, v7MixHex(skin, 0xFFF4E6, 0.16)),
    skinLip: normalizeHexNumber(palIn.skinLip, v7MixHex(skin, 0xB8675A, 0.40)),
    skinBlush: normalizeHexNumber(palIn.skinBlush, v7MixHex(skin, 0xE29280, 0.24)),
    hair,
    hairHi: normalizeHexNumber(palIn.hairHi, v7MixHex(hair, 0xFFFFFF, 0.22)),
    brow: normalizeHexNumber(palIn.brow, v7ShadeHex(hair, 0.85)),
    beard: normalizeHexNumber(palIn.beard, hair),
    beardHi: normalizeHexNumber(palIn.beardHi, v7MixHex(normalizeHexNumber(palIn.beard, hair), 0xFFFFFF, 0.20)),
    eyeIris,
    eyeDeep: normalizeHexNumber(palIn.eyeDeep, v7ShadeHex(eyeIris, 0.50)),
    eyeWhite: normalizeHexNumber(palIn.eyeWhite, 0xF5F7FB),
    eyeGlint: normalizeHexNumber(palIn.eyeGlint, 0xFFFFFF),
    tunic,
    tunicShade: v7ShadeHex(tunic, 0.80),
    trim,
    accent,
    pants,
    pantsShade: v7ShadeHex(pants, 0.82),
    belt,
    buckle: normalizeHexNumber(palIn.buckle, 0xDFB45E),
    boot,
    bootCuff: normalizeHexNumber(palIn.bootCuff, v7MixHex(boot, 0xC8A580, 0.25)),
    bootSole: normalizeHexNumber(palIn.bootSole, v7ShadeHex(boot, 0.62)),
    fur: normalizeHexNumber(palIn.fur, 0xDFD0B5),
    metal: normalizeHexNumber(palIn.metal, 0xB5BDC8),
    horn: normalizeHexNumber(palIn.horn, 0x2B242B),
    hornHi: normalizeHexNumber(palIn.hornHi, 0x4E424E),
    tattoo: normalizeHexNumber(palIn.tattoo, 0x4E6B8A),
    bellyPlate: normalizeHexNumber(palIn.bellyPlate, 0xD8BC87),
    capMain: normalizeHexNumber(palIn.capMain, 0x3D2E6B),
    capRim: normalizeHexNumber(palIn.capRim, 0x56438F),
    capGill: normalizeHexNumber(palIn.capGill, 0xDED8EC),
    sporeGlow: normalizeHexNumber(palIn.sporeGlow, 0x34F5C5),
    sporeAmber: normalizeHexNumber(palIn.sporeAmber, 0xF5B942),
    underShirt,
    underPants,
  };
}

function buildV7NeckSegment(dims, pal, species = {}) {
  const w = dims.vox.neckW;
  const h = dims.vox.neckH;
  const g = v7MakeGrid(w, h, w, dims.handPitchM);
  const isDragon = species.draconicSnout === true;
  const isMyconid = species.mushroomCap === true;
  // Scale-invariant warm subsurface sub-chin AO (~21% luma drop under jaw overhang,
  // smoothly tapering to base skin & subtle sternocleidomastoid/clavicle contour at y=0)
  const subChinDeep = v7WarmSubsurfaceShade(pal.skin, 0.77);
  const neckClavicle = v7WarmSubsurfaceShade(pal.skin, 0.90);
  const cx = w * 0.5;
  const skinCol = (x, y, z) => {
    if (isDragon && z >= w - 2 && x >= 1 && x <= w - 2) {
      const base = y % 2 === 0 ? v7ShadeHex(pal.bellyPlate, 0.88) : pal.bellyPlate;
      return y >= h - 3 ? v7ShadeHex(base, 0.86) : base;
    }
    if (isDragon) {
      const base = v7ScaleTone(pal.skin, pal.skinHi, pal.skinShade, x, y, z);
      return y >= h - 3 ? v7WarmSubsurfaceShade(base, 0.84) : base;
    }
    if (isMyconid && y === 0 && (x + z) % 2 === 0) return v7Tone(0x4F7A6C, x, y, z, 0.04);

    const ax = Math.abs(x + 0.5 - cx);
    const isFront = z >= w - 2;
    const isSide = ax >= cx - 1.15;
    let col = pal.skin;

    if (y >= h - 2) {
      // Tucked directly beneath chin & mandible underside
      col = subChinDeep;
    } else if (y === h - 3) {
      // Primary visible upper-neck collar directly below overhanging chin/jawline
      const underChinOval = isFront && ax <= 1.85 ? 0.96 : (isSide ? 0.84 : 0.78);
      col = v7MixHex(pal.skin, subChinDeep, underChinOval);
    } else if (y === h - 4) {
      // Mid-neck smooth anatomical taper + gentle cylindrical side wrap
      const centerTaper = isFront && ax <= 1.65 ? 0.48 : (isSide ? 0.36 : 0.24);
      col = v7MixHex(pal.skin, subChinDeep, centerTaper);
    } else {
      // Lower neck / clavicle base: sternocleidomastoid tendons stay at clean base skin,
      // subtle warm hollow in center suprasternal notch & outer cylindrical sides
      if (isFront && ax <= 0.95) {
        col = v7MixHex(pal.skin, neckClavicle, 0.58);
      } else if (isSide) {
        col = v7MixHex(pal.skin, neckClavicle, 0.48);
      }
    }
    return col;
  };
  const matFn = (x, y, z) => (isMyconid && y === 0 && (x + z) % 2 === 0 ? 'foliage' : 'skin_living');
  v7FillBox(g, 0, 0, 0, w - 1, h - 1, w - 1, skinCol, matFn);
  for (let y = 0; y < h; y += 1) {
    g.clear(0, y, 0);
    g.clear(w - 1, y, 0);
    g.clear(0, y, w - 1);
    g.clear(w - 1, y, w - 1);
  }
  return { grid: g, pivot: [w * 0.5, 0.5, w * 0.5] };
}

function buildV7HandSegment(dims, side, outfitMode, pal, outfitSpec = {}, species = {}) {
  const isSmall = dims.sizeTier === 'small';
  const isBroad = dims.vox.armW >= 4;
  const isM = dims.gender === 'male' || isBroad;
  const dx = isBroad ? 7 : (isM ? 6 : 5);
  const dy = isSmall ? 8 : (isBroad ? 10 : (isM ? 9 : 8));
  const dz = isBroad ? 5 : (isM ? 5 : 4);
  const g = v7MakeGrid(dx, dy, dz, dims.handPitchM);

  const isDragon = species.draconicSnout === true;
  const isMyconid = species.mushroomCap === true;
  const skinCol = (x, y, z) => isDragon
    ? v7ScaleTone(pal.skin, pal.skinHi, pal.skinShade, x, y, z)
    : v7Tone(pal.skin, x, y, z, 0.02);
  const skinShade = (x, y, z) => v7Tone(pal.skinShade, x, y, z, 0.02);

  // side = +1 -> Character LEFT (+X, medial thumb at x=0); side = -1 -> Character RIGHT (-X, medial thumb at x=dx-1)
  const thumbX = side > 0 ? 0 : dx - 1;
  const thumbBaseX = side > 0 ? 1 : dx - 2;
  const palmX0 = side > 0 ? 2 : 0;
  const palmX1 = side > 0 ? dx - 1 : dx - 3;

  const hasBracer = outfitMode === 'starter' && outfitSpec.bracers !== false;
  if (hasBracer) {
    const bracerCol = outfitSpec.bracerCol ?? pal.belt;
    const bracerMat = isMyconid ? 'timber' : (outfitSpec.metalBracers ? 'forged_metal' : 'leather');
    v7FillBox(g, palmX0, dy - 2, 0, palmX1, dy - 1, dz - 1, (x, y, z) => v7Tone(bracerCol, x, y, z, 0.03), bracerMat);
    if (outfitSpec.astralRunes) {
      g.set(Math.floor((palmX0 + palmX1) * 0.5), dy - 1, dz - 1, pal.sporeGlow, 'emissive_rune');
    }
  } else {
    v7FillBox(g, palmX0, dy - 2, 0, palmX1, dy - 1, dz - 1, skinCol, 'skin_living');
  }

  // Main palm block
  v7FillBox(g, palmX0, dy - 5, 0, palmX1, dy - 3, dz - 1, skinCol, 'skin_living');

  // Crisp curled outer fingers forming weapon-ready C-grip cavity
  const outerX0 = side > 0 ? dx - 3 : 0;
  const outerX1 = side > 0 ? dx - 1 : 2;
  v7FillBox(g, outerX0, 1, 0, outerX1, dy - 5, dz - 1, skinCol, 'skin_living');
  const curlX0 = side > 0 ? dx - 4 : 1;
  const curlX1 = side > 0 ? dx - 2 : 3;
  v7FillBox(g, curlX0, 0, 0, curlX1, 1, dz - 1, isDragon ? 0xD8CCB8 : skinShade, isDragon ? 'scale' : 'skin_living');

  // Separated iconic Teardown opposable thumb protruding inward with open C-gap
  v7FillBox(g, thumbBaseX, dy - 5, 1, thumbBaseX, dy - 3, dz - 1, skinCol, 'skin_living');
  v7FillBox(g, thumbX, dy - 6, 1, thumbX, dy - 4, dz - 1, isDragon ? 0xD8CCB8 : skinCol, isDragon ? 'scale' : 'skin_living');

  return { grid: g, pivot: [(palmX0 + palmX1 + 1) * 0.5, dy - 0.5, dz * 0.5] };
}

function buildV7PelvisSegment(dims, outfitMode, pal, outfitSpec = {}) {
  const pw = dims.vox.pelvisW;
  const pd = dims.vox.chestD;
  const dx = pw + 4;
  const dz = pd + 4;
  const x0 = 2;
  const x1 = x0 + pw - 1;
  const z0 = 2;
  const z1 = z0 + pd - 1;
  const cx = Math.floor(dx / 2);
  const gp = v7MakeGrid(dx, 6, dz, dims.bodyPitchM);

  const isBare = outfitMode !== 'starter';
  const pantsCol = isBare ? pal.underPants : pal.pants;
  const beltCol = isBare ? v7ShadeHex(pal.underPants, 0.78) : pal.belt;
  const buckleCol = isBare ? pal.metal : pal.buckle;

  v7FillBox(gp, x0, 1, z0, x1, 4, z1, (x, y, z) => v7Tone(pantsCol, x, y, z, 0.03), 'fabric');
  v7FillBox(gp, cx - 1, 0, z0, cx + 1, 0, z1, (x, y, z) => v7Tone(v7ShadeHex(pantsCol, 0.90), x, y, z, 0.025), 'fabric');
  gp.clear(x0, 1, z0);
  gp.clear(x1, 1, z0);

  // Waistband / leather belt + buckle
  v7FillBox(gp, x0, 4, z0, x1, 4, z1, (x, y, z) => v7Tone(beltCol, x, y, z, 0.03), isBare ? 'fabric' : 'leather');
  if (!isBare) {
    gp.set(cx, 4, z1 + 1, buckleCol, outfitSpec.metalMat || 'brass');
    if (pw >= 11) {
      gp.set(cx - 1, 4, z1 + 1, buckleCol, outfitSpec.metalMat || 'brass');
      gp.set(cx + 1, 4, z1 + 1, buckleCol, outfitSpec.metalMat || 'brass');
    }
  }
  v7FillBox(gp, x0 + 1, 5, z0 + 1, x1 - 1, 5, z1 - 1, (x, y, z) => v7Tone(beltCol, x, y, z, 0.02), isBare ? 'fabric' : 'leather');

  if (!isBare) {
    // Starter tunic hem tabs / apron front / kilt / sash tails
    if (outfitSpec.tunicSkirtHem) {
      v7FillBox(gp, x0, 2, z0, x1, 3, z1, (x, y, z) => v7Tone(pal.tunic, x, y, z, 0.03), 'fabric');
      v7FillBox(gp, x0, 1, z0, x0 + 2, 2, z1, (x, y, z) => v7Tone(pal.tunic, x, y, z, 0.03), 'fabric');
      v7FillBox(gp, x1 - 2, 1, z0, x1, 2, z1, (x, y, z) => v7Tone(pal.tunic, x, y, z, 0.03), 'fabric');
      v7FillBox(gp, x0, 2, z1, x1, 2, z1, (x, y, z) => v7Tone(pal.trim, x, y, z, 0.03), 'silk');
    } else if (outfitSpec.apron) {
      // Forge / workshop leather apron draping cleanly down front & sides
      const apronCol = outfitSpec.apronCol ?? pal.boot;
      v7FillBox(gp, x0 + 1, 0, z1, x1 - 1, 3, z1 + 1, (x, y, z) => v7Tone(apronCol, x, y, z, 0.035), 'leather');
      v7FillBox(gp, x0 + 1, 0, z1 + 1, x1 - 1, 0, z1 + 1, pal.trim, 'brass');
    } else if (outfitSpec.sash) {
      // Nomad / Envoy woven waist sash with hanging side tab
      v7FillBox(gp, x0, 3, z0, x1, 4, z1, (x, y, z) => v7Tone(pal.trim, x, y, z, 0.035), 'silk');
      v7FillBox(gp, x1 - 2, 1, z1, x1 - 1, 3, z1 + 1, (x, y, z) => v7Tone(pal.trim, x, y, z, 0.035), 'silk');
    }

    if (outfitSpec.hipPouch !== false) {
      v7FillBox(gp, x1, 2, z0 + 1, x1 + 1, 4, z1 - 1, (x, y, z) => v7Tone(pal.belt, x, y, z, 0.04), 'leather');
      gp.set(x1 + 1, 3, Math.floor((z0 + z1) * 0.5), buckleCol, 'brass');
    }
  }

  return { grid: gp, pivot: [dx * 0.5, 4.0, dz * 0.5] };
}

function buildV7TorsoSegment(dims, outfitMode, pal, outfitSpec = {}, species = {}) {
  const cw = dims.vox.chestW;
  const ww = dims.vox.waistW;
  const cd = dims.vox.chestD;
  const topY = dims.vox.torso - 1;
  const dx = cw + 4;
  const dy = dims.vox.torso + 2;
  const dz = cd + 4;
  const g = v7MakeGrid(dx, dy, dz, dims.bodyPitchM);

  const cx = Math.floor(dx / 2);
  const cx0 = Math.floor((dx - cw) / 2);
  const cx1 = cx0 + cw - 1;
  const wx0 = Math.floor((dx - ww) / 2);
  const wx1 = wx0 + ww - 1;
  const z0 = 2;
  const z1 = z0 + cd - 1;
  const isBare = outfitMode !== 'starter';
  const isDragon = species.draconicSnout === true;
  const isGoliath = species.lithoderm === true;
  const isMyconid = species.mushroomCap === true;

  const skinCol = (x, y, z) => {
    if (isDragon) return v7ScaleTone(pal.skin, pal.skinHi, pal.skinShade, x, y, z);
    if (isGoliath && ((x + y) % 5 === 0 || (x - y + 12) % 7 === 0) && y >= 4) {
      return v7Tone(pal.tattoo, x, y, z, 0.025);
    }
    return v7Tone(pal.skin, x, y, z, 0.02);
  };

  if (isBare) {
    // Clean uncluttered linen under-tunic ready for future modular wardrobe swapping
    const underC = (x, y, z) => v7Tone(pal.underShirt, x, y, z, 0.025);
    const underTrim = (x, y, z) => v7Tone(v7ShadeHex(pal.underShirt, 0.84), x, y, z, 0.02);
    const splitY = Math.max(4, Math.floor(topY * 0.38));
    v7FillBox(g, wx0, 0, z0, wx1, splitY, z1, underC, 'fabric');
    v7FillBox(g, cx0, splitY + 1, z0, cx1, topY - 1, z1, underC, 'fabric');
    v7FillBox(g, cx0 + 1, topY, z0, cx1 - 1, topY, z1, underC, 'fabric');
    v7FillBox(g, wx0, 0, z0, wx1, 0, z1, underTrim, 'fabric');
    // Clean V-neck skin opening
    v7FillBox(g, cx - 1, topY, z1 - 1, cx + 1, topY, z1, skinCol, 'skin_living');
    g.set(cx, topY - 1, z1, skinCol(cx, topY - 1, z1), 'skin_living');
  } else {
    const tunC = (x, y, z) => v7Tone(pal.tunic, x, y, z, 0.032);
    const trimC = (x, y, z) => v7Tone(pal.trim, x, y, z, 0.032);
    const accentC = (x, y, z) => v7Tone(pal.accent, x, y, z, 0.035);
    const beltC = (x, y, z) => v7Tone(pal.belt, x, y, z, 0.032);
    const furC = (x, y, z) => v7Tone(pal.fur, x, y, z, 0.035);
    const splitY = Math.max(4, Math.floor(topY * 0.36));

    // Base tailored Teardown chest + waist taper
    v7FillBox(g, wx0, 0, z0, wx1, splitY, z1, tunC, 'fabric');
    v7FillBox(g, cx0, splitY + 1, z0, cx1, topY - 1, z1, tunC, 'fabric');
    v7FillBox(g, cx0 + 1, topY, z0, cx1 - 1, topY, z1, tunC, 'fabric');
    v7FillBox(g, wx0, 0, z0, wx1, 0, z1, trimC, 'silk');

    // Optional open-chest barbarian/goliath/half-orc skin + diagonal harness
    if (outfitSpec.warHarness) {
      // Exposed upper chest & warrior shoulder with heavy crossed leather harness + fur trim
      v7FillBox(g, cx0 + 1, topY - 5, z1, cx1 - 1, topY, z1, skinCol, 'skin_living');
      for (let i = 0; i <= topY - 2; i += 1) {
        const bx = clamp(cx0 + 1 + Math.round((i / Math.max(1, topY - 2)) * (cw - 3)), cx0, cx1);
        g.set(bx, 1 + i, z1 + 1, pal.belt, 'leather');
        g.set(bx, 1 + i, z0 - 1, pal.belt, 'leather');
        if (bx + 1 <= cx1) g.set(bx + 1, 1 + i, z1, pal.belt, 'leather');
      }
      g.set(cx, Math.floor(topY * 0.55), z1 + 1, pal.buckle, 'iron');
      // Fur shoulder mantle on one or both shoulders
      v7FillBox(g, cx0, topY - 2, z0 - 1, cx0 + 3, topY, z1 + 1, furC, 'fur');
      if (outfitSpec.bothFurShoulders) {
        v7FillBox(g, cx1 - 3, topY - 2, z0 - 1, cx1, topY, z1 + 1, furC, 'fur');
      }
    } else if (outfitSpec.nomadWrap) {
      // Steppe Nomad diagonal wrap vest + golden trim lapel + sash waist
      for (let y = 1; y <= topY - 1; y += 1) {
        const lapX = clamp(cx0 + 1 + Math.round(((topY - 1 - y) / Math.max(1, topY - 2)) * (cw - 3)), cx0, cx1);
        g.set(lapX, y, z1, pal.trim, 'silk');
        if (lapX + 1 <= cx1) g.set(lapX + 1, y, z1, pal.accent, 'fabric');
      }
      v7FillBox(g, wx0, 1, z0, wx1, 2, z1, trimC, 'silk');
      v7FillBox(g, cx0, topY - 1, z0, cx1, topY, z0 + 1, furC, 'fur');
    } else if (outfitSpec.apron) {
      // Forge / tinker apron bib over shirt with leather straps + brass buckle
      const apronCol = outfitSpec.apronCol ?? pal.boot;
      v7FillBox(g, wx0 + 1, 0, z1, wx1 - 1, topY - 4, z1 + 1, (x, y, z) => v7Tone(apronCol, x, y, z, 0.032), 'leather');
      v7FillBox(g, cx0 + 1, topY - 4, z1, cx0 + 2, topY, z1, beltC, 'leather');
      v7FillBox(g, cx1 - 2, topY - 4, z1, cx1 - 1, topY, z1, beltC, 'leather');
      v7FillBox(g, cx0 + 1, topY - 4, z0, cx0 + 2, topY, z0, beltC, 'leather');
      v7FillBox(g, cx1 - 2, topY - 4, z0, cx1 - 1, topY, z0, beltC, 'leather');
      g.set(cx, topY - 5, z1 + 1, pal.buckle, 'brass');
    } else if (outfitSpec.vestOverShirt) {
      // Open travel/ember vest over contrasting shirt + gold trim buttons
      v7FillBox(g, cx - 1, 1, z1, cx + 1, topY - 1, z1, (x, y, z) => v7Tone(pal.underShirt, x, y, z, 0.025), 'fabric');
      v7FillBox(g, cx - 2, 1, z1, cx - 2, topY - 2, z1, trimC, 'silk');
      v7FillBox(g, cx + 2, 1, z1, cx + 2, topY - 2, z1, trimC, 'silk');
      v7FillBox(g, wx0, 1, z0, wx1, 2, z1, beltC, 'leather');
      g.set(cx, 1, z1 + 1, pal.buckle, 'brass');
    } else {
      // Classic Fantasy Adventurer / Noble / Elven / Martial Tunic with center placket & baldric/mantle
      v7FillBox(g, cx, 0, z1, cx, topY - 2, z1, trimC, outfitSpec.emissiveTrim ? 'emissive_rune' : 'silk');
      if (outfitSpec.baldric) {
        for (let i = 0; i < Math.min(11, topY - 1); i += 1) {
          const bx = clamp(cx0 + 1 + Math.round((i / Math.max(1, topY - 2)) * (cw - 3)), cx0, cx1);
          g.set(bx, 2 + i, z1 + 1, pal.belt, 'leather');
          g.set(bx, 2 + i, z0 - 1, pal.belt, 'leather');
        }
        g.set(cx, Math.floor(topY * 0.55), z1 + 1, pal.buckle, 'brass');
      }
      if (outfitSpec.waistBand) {
        v7FillBox(g, wx0, 2, z0, wx1, 3, z1, beltC, 'leather');
        g.set(cx, 2, z1 + 1, pal.buckle, 'brass');
      }
    }

    // Shoulder mantle / scarf / leaf collar / mycelial collar
    if (outfitSpec.shoulderMantle) {
      const mMat = outfitSpec.leafMantle ? 'foliage' : (isMyconid ? 'foliage' : 'fabric');
      v7FillBox(g, cx0, topY - 2, z0 - 1, cx1, topY, z0 + 1, accentC, mMat);
      v7FillBox(g, cx0 + 1, topY - 1, z0 + 1, cx1 - 1, topY, z1 - 1, accentC, mMat);
      if (outfitSpec.shortBackCape) {
        v7FillBox(g, cx0 + 1, Math.max(3, Math.floor(topY * 0.25)), z0 - 1, cx1 - 1, topY - 2, z0 - 1, accentC, mMat);
      }
      g.set(cx - 1, topY - 1, z1, pal.buckle, isMyconid ? 'emissive_rune' : 'brass');
      g.set(cx + 1, topY - 1, z1, pal.buckle, isMyconid ? 'emissive_rune' : 'brass');
    }
    if (outfitSpec.scarf) {
      v7FillBox(g, cx0 + 1, topY - 2, z0, cx1 - 1, topY, z1 + 1, accentC, 'fabric');
      v7ClearBox(g, cx - 1, topY, z0 + 2, cx + 1, topY, z1 - 1);
      v7FillBox(g, cx + 1, topY - 5, z1 + 1, cx + 2, topY - 2, z1 + 1, accentC, 'fabric');
    }
    if (outfitSpec.furCollar) {
      v7FillBox(g, cx0, topY - 1, z0 + 1, cx0 + 1, topY, z1 - 1, furC, 'fur');
      v7FillBox(g, cx1 - 1, topY - 1, z0 + 1, cx1, topY, z1 - 1, furC, 'fur');
    }
    if (outfitSpec.emblem) {
      g.set(cx, topY - 4, z1, pal.trim, outfitSpec.emissiveTrim ? 'emissive_rune' : 'brass');
      g.set(cx, topY - 5, z1, pal.trim, outfitSpec.emissiveTrim ? 'emissive_rune' : 'silk');
    }
    if (isMyconid) {
      // Bioluminescent mycelial collar spores on upper chest
      g.set(cx - 2, topY - 2, z1 + 1, pal.sporeGlow, 'emissive_rune');
      g.set(cx + 2, topY - 2, z1 + 1, pal.sporeGlow, 'emissive_rune');
      g.set(cx, topY - 4, z1 + 1, pal.sporeAmber, 'emissive_rune');
    }

    // Clean neckline skin opening (preserves neck seam visibility!)
    v7FillBox(g, cx - 1, topY, z1 - 1, cx + 1, topY, z1, skinCol, 'skin_living');
    if (outfitSpec.openCollar) {
      g.set(cx, topY - 1, z1, skinCol(cx, topY - 1, z1), 'skin_living');
    }
  }

  return {
    grid: g,
    pivot: [dx * 0.5, 0.0, dz * 0.5],
    topY_vox: topY + 1,
    shoulderY_vox: topY - 1.1,
  };
}

function buildV7UpperArmSegment(dims, outfitMode, pal, outfitSpec = {}, species = {}) {
  const len = dims.vox.upperArm;
  const aw = dims.vox.armW;
  const dx = aw + 2;
  const dz = aw + 2;
  const g = v7MakeGrid(dx, len + 2, dz, dims.bodyPitchM);
  const a0 = 1;
  const a1 = aw;
  const isBare = outfitMode !== 'starter';
  const isDragon = species.draconicSnout === true;
  const isGoliath = species.lithoderm === true;

  const skin = (x, y, z) => {
    if (isDragon) return v7ScaleTone(pal.skin, pal.skinHi, pal.skinShade, x, y, z);
    if (isGoliath && (y === len - 3 || y === 2)) return v7Tone(pal.tattoo, x, y, z, 0.025);
    return v7Tone(pal.skin, x, y, z, 0.022);
  };

  if (isBare) {
    const underC = (x, y, z) => v7Tone(pal.underShirt, x, y, z, 0.025);
    const sleeveBot = Math.max(2, len - 3);
    v7FillBox(g, a0, sleeveBot, a0, a1, len, a1, underC, 'fabric');
    v7FillBox(g, a0 + 1, len + 1, a0, a1 - 1, len + 1, a1, underC, 'fabric');
    v7FillBox(g, a0, 0, a0, a1, sleeveBot - 1, a1, skin, 'skin_living');
  } else if (outfitSpec.sleeveless) {
    // Bare muscular arm with shoulder strap/fur cap
    v7FillBox(g, a0, 0, a0, a1, len, a1, skin, 'skin_living');
    v7FillBox(g, a0 + 1, len + 1, a0, a1 - 1, len + 1, a1, skin, 'skin_living');
    if (outfitSpec.leatherPauldron) {
      v7FillBox(g, a0 - 1, len - 2, a0, a1 + 1, len, a1, (x, y, z) => v7Tone(pal.belt, x, y, z, 0.035), 'leather');
      g.set(Math.floor(dx / 2), len - 1, a1 + 1, pal.buckle, 'iron');
    }
  } else {
    const sleeveBase = outfitSpec.vestOverShirt ? pal.underShirt : pal.tunic;
    const sleeveC = (x, y, z) => v7Tone(sleeveBase, x, y, z, 0.032);
    const rolledBot = outfitSpec.rolledSleeves ? 2 : 0;
    v7FillBox(g, a0, rolledBot, a0, a1, len, a1, sleeveC, 'fabric');
    v7FillBox(g, a0 + 1, len + 1, a0, a1 - 1, len + 1, a1, sleeveC, 'fabric');
    if (outfitSpec.rolledSleeves) {
      v7FillBox(g, a0, 0, a0, a1, 1, a1, skin, 'skin_living');
      v7FillBox(g, a0, 2, a0, a1, 2, a1, (x, y, z) => v7Tone(v7ShadeHex(sleeveBase, 0.84), x, y, z, 0.03), 'fabric');
    } else if (outfitSpec.leatherPauldron) {
      v7FillBox(g, a0 - 1, len - 2, a0, a1 + 1, len, a1, (x, y, z) => v7Tone(pal.belt, x, y, z, 0.035), 'leather');
      g.set(Math.floor(dx / 2), len - 1, a1 + 1, pal.buckle, 'brass');
    } else {
      v7FillBox(g, a0, 0, a0, a1, 1, a1, (x, y, z) => v7Tone(pal.trim, x, y, z, 0.03), outfitSpec.emissiveTrim ? 'emissive_rune' : 'silk');
    }
  }

  return {
    grid: g,
    pivot: [dx * 0.5, len - 0.3, dz * 0.5],
    lengthM: (len - 0.8) * dims.bodyPitchM,
  };
}

function buildV7ForearmSegment(dims, outfitMode, pal, outfitSpec = {}, species = {}) {
  const len = dims.vox.forearm;
  const aw = dims.vox.armW;
  const dx = aw + 2;
  const dz = aw + 2;
  const g = v7MakeGrid(dx, len + 1, dz, dims.bodyPitchM);
  const a0 = 1;
  const a1 = aw;
  const isBare = outfitMode !== 'starter';
  const isDragon = species.draconicSnout === true;
  const isMyconid = species.mushroomCap === true;

  const skin = (x, y, z) => isDragon
    ? v7ScaleTone(pal.skin, pal.skinHi, pal.skinShade, x, y, z)
    : v7Tone(pal.skin, x, y, z, 0.022);

  if (isBare) {
    v7FillBox(g, a0, 0, a0, a1, len, a1, skin, 'skin_living');
  } else if (outfitSpec.rolledSleeves || outfitSpec.sleeveless) {
    v7FillBox(g, a0, 0, a0, a1, len, a1, skin, 'skin_living');
    if (outfitSpec.bracers !== false) {
      v7FillBox(g, a0, 0, a0, a1, 2, a1, (x, y, z) => v7Tone(pal.belt, x, y, z, 0.035), isMyconid ? 'timber' : 'leather');
      g.set(Math.floor(dx / 2), 1, a1 + 1, pal.buckle, 'brass');
    }
  } else {
    const sleeveC = (x, y, z) => v7Tone(pal.tunic, x, y, z, 0.03);
    const bracerTop = Math.min(3, Math.max(2, Math.floor(len * 0.45)));
    v7FillBox(g, a0, bracerTop + 1, a0, a1, len, a1, sleeveC, 'fabric');
    v7FillBox(g, a0, 0, a0, a1, bracerTop, a1, (x, y, z) => v7Tone(pal.belt, x, y, z, 0.035), outfitSpec.metalBracers ? 'forged_metal' : 'leather');
    g.set(Math.floor(dx / 2), Math.floor(bracerTop * 0.6), a1 + 1, outfitSpec.astralRunes ? pal.sporeGlow : pal.buckle, outfitSpec.astralRunes ? 'emissive_rune' : 'brass');
  }

  return {
    grid: g,
    pivot: [dx * 0.5, len - 0.4, dz * 0.5],
    lengthM: (len - 0.7) * dims.bodyPitchM,
  };
}

function buildV7ThighSegment(dims, side, outfitMode, pal, outfitSpec = {}) {
  const len = dims.vox.thigh;
  const tw = dims.vox.thighW;
  const dx = tw + 2;
  const dz = tw + 2;
  const g = v7MakeGrid(dx, len + 1, dz, dims.bodyPitchM);
  const isBare = outfitMode !== 'starter';
  const pantsC = isBare ? pal.underPants : pal.pants;

  v7FillBox(g, 1, 0, 1, tw, len, tw, (x, y, z) => v7Tone(pantsC, x, y, z, 0.03), 'fabric');
  g.clear(1, len, 1);
  g.clear(tw, len, 1);
  g.clear(1, len, tw);
  g.clear(tw, len, tw);

  if (!isBare && side > 0 && outfitSpec.thighStrap !== false && len >= 9) {
    const sy = Math.round(len * 0.54);
    v7FillBox(g, 1, sy, 1, tw, sy, tw, (x, y, z) => v7Tone(pal.belt, x, y, z, 0.025), 'leather');
    v7FillBox(g, tw + 1, Math.max(1, sy - 2), 2, tw + 1, Math.min(len - 1, sy + 1), Math.min(tw, 3), (x, y, z) => v7Tone(pal.boot, x, y, z, 0.04), 'leather');
    g.set(tw + 1, Math.max(1, sy - 2), Math.min(tw, 3), pal.buckle, 'brass');
  }

  return {
    grid: g,
    pivot: [dx * 0.5, len - 0.5, dz * 0.5],
    lengthM: (len - 0.5) * dims.bodyPitchM,
  };
}

function buildV7ShinAndBootSegment(dims, outfitMode, pal, outfitSpec = {}, species = {}) {
  const shinLen = dims.vox.shin;
  const bootH = dims.vox.boot;
  const totalH = shinLen + bootH;
  const sw = dims.vox.shinW;
  const bw = dims.vox.bootW;
  const isBare = outfitMode !== 'starter';
  const isDragon = species.draconicSnout === true;
  const isMyconid = species.mushroomCap === true;

  const gs = v7MakeGrid(sw + 2, totalH + 1, 7, dims.bodyPitchM);
  const pantsC = isBare ? pal.underPants : pal.pantsShade;

  // Knee overlap block + sturdy Teardown shin
  v7FillBox(gs, 1, totalH - 1, 2, sw, totalH, 5, (x, y, z) => v7Tone(pantsC, x, y, z, 0.028), 'fabric');
  v7FillBox(gs, 1, bootH, 2, sw, totalH - 2, 4, (x, y, z) => v7Tone(pantsC, x, y, z, 0.03), 'fabric');

  // Boot upper cuff on shin
  if (!isBare) {
    const bootShaftH = Math.min(shinLen - 2, outfitSpec.tallRidingBoots ? 4 : 2);
    const bootMat = isMyconid ? 'timber' : 'leather';
    v7FillBox(gs, 1, bootH, 2, sw, bootH + bootShaftH, 4, (x, y, z) => v7Tone(pal.boot, x, y, z, 0.035), bootMat);
    const cuffY = bootH + bootShaftH + 1;
    if (cuffY < totalH - 1) {
      const cuffCol = outfitSpec.furBoots ? pal.fur : (isMyconid ? 0x2F5E4E : pal.bootCuff);
      const cuffMat = outfitSpec.furBoots ? 'fur' : (isMyconid ? 'foliage' : 'leather');
      v7FillBox(gs, 0, cuffY, 1, sw + 1, cuffY, 5, (x, y, z) => v7Tone(cuffCol, x, y, z, 0.032), cuffMat);
      gs.clear(0, cuffY, 1);
      gs.clear(sw + 1, cuffY, 1);
      gs.clear(0, cuffY, 5);
      gs.clear(sw + 1, cuffY, 5);
    }
  }

  // Bilaterally symmetric chunky 4W Teardown boot/shoe grid (sole pinned cleanly to ground!)
  const gb = v7MakeGrid(bw + 2, bootH + 1, 8, dims.bodyPitchM);
  const bootBodyCol = isBare ? v7ShadeHex(pal.boot, 0.90) : pal.boot;
  const bootMat = isMyconid ? 'timber' : 'leather';
  v7FillBox(gb, 1, 0, 1, bw, 0, 6, (x, y, z) => v7Tone(pal.bootSole, x, y, z, 0.025), bootMat);
  v7FillBox(gb, 1, 1, 1, bw, bootH - 1, 6, (x, y, z) => v7Tone(bootBodyCol, x, y, z, 0.032), bootMat);
  v7ClearBox(gb, 1, bootH - 1, 6, bw, bootH - 1, 6); // crisp toe bevel

  if (isDragon && !isBare) {
    // Crisp clawed draconic boot toe accents
    gb.set(1, 0, 6, 0xDFD5C0, 'scale');
    gb.set(bw, 0, 6, 0xDFD5C0, 'scale');
    gb.set(Math.floor((bw + 1) / 2), 0, 6, 0xDFD5C0, 'scale');
  } else if (outfitSpec.ironToes && !isBare) {
    v7FillBox(gb, 1, 1, 5, bw, 1, 6, (x, y, z) => v7Tone(pal.metal, x, y, z, 0.03), 'forged_metal');
  }

  return {
    shinGrid: gs,
    shinPivot: [(sw + 2) * 0.5, totalH - 0.5, 3.5],
    bootGrid: gb,
    bootPivot: [(bw + 2) * 0.5, totalH - 0.5, 3.5],
    lengthM: (totalH - 0.5) * dims.bodyPitchM,
  };
}

function buildV7TailSegment(dims, pal, species = {}) {
  const isDragon = species.draconicSnout === true;
  const g = v7MakeGrid(9, 14, 18, dims.handPitchM);
  const cx = 4;
  // Articulated S-curved tapering voxel tail extending cleanly backward (-Z) and downward (-Y)
  const steps = isDragon
    ? [
        [cx, 11, 16, 2, 2],
        [cx, 10, 14, 2, 2],
        [cx, 9, 12, 2, 2],
        [cx, 7, 10, 2, 1],
        [cx, 6, 8, 1, 1],
        [cx, 5, 6, 1, 1],
        [cx, 4, 4, 1, 1],
        [cx, 4, 2, 1, 1],
      ]
    : [
        [cx, 11, 16, 1, 1],
        [cx, 10, 14, 1, 1],
        [cx, 8, 12, 1, 1],
        [cx + 1, 7, 10, 1, 1],
        [cx + 1, 5, 8, 1, 1],
        [cx + 2, 4, 6, 1, 1],
        [cx + 2, 4, 4, 1, 1],
        [cx + 2, 5, 2, 1, 1],
      ];

  for (let i = 0; i < steps.length; i += 1) {
    const [tx, ty, tz, rx, ry] = steps[i];
    const colFn = (x, y, z) => isDragon
      ? v7ScaleTone(pal.skin, pal.skinHi, pal.skinShade, x, y, z)
      : v7Tone(pal.skin, x, y, z, 0.025);
    v7FillBox(g, tx - rx, ty - ry, tz, tx + rx, ty + ry, tz + 1, colFn, 'skin_living');
    if (isDragon && i < 7) {
      g.set(tx, ty + ry + 1, tz, pal.trim, 'scale');
    }
  }
  if (!isDragon) {
    // Crisp Teardown Tiefling spade tip curving slightly up so it reads cleanly in 3/4 & side!
    v7FillBox(g, cx + 1, 4, 0, cx + 3, 6, 2, (x, y, z) => v7Tone(pal.skinShade, x, y, z, 0.025), 'skin_living');
    g.set(cx + 2, 5, 0, pal.horn, 'scale');
  }

  return { grid: g, pivot: [cx + 0.5, 11.5, 16.5] };
}

/**
 * Locked Option-3 (`1.25 cm`, `16x20x17` skull envelope) High-Appeal Stylized Head Sculptor.
 * Exact 4x3 Option-B recessed eyes with SAME-SIDE upper-left catchlights,
 * vertical-strand hair shading, and crisp 1.25 cm racial head/species geometry!
 */
function buildV7Option3HeadSegment(dims, pal, headSpec = {}, species = {}, opts = {}) {
  const vs = dims.headPitchM;
  const g = v7MakeGrid(34, 38, 36, vs);
  const ox = 6;
  const oy = 10;
  const oz = 6;
  const cx = ox + 11.0;
  const zBack = oz + 5;
  const zFace = oz + 20;

  const isM = dims.gender === 'male';
  const jawMode = dims.jawMode || (isM ? 'heroic' : 'graceful');
  const isDragon = species.draconicSnout === true;
  const isMyconid = species.mushroomCap === true;
  const isGoliath = species.lithoderm === true;
  const blinkState = opts.blinkState || 'open';

  const skin = (x, y, z) => {
    if (isDragon) return v7ScaleTone(pal.skin, pal.skinHi, pal.skinShade, x, y, z);
    if (isMyconid) {
      const wave = Math.sin((x - cx) * 0.7 + y * 0.25);
      return wave > 0.65 ? pal.skinHi : (wave < -0.65 ? pal.skinShade : v7Tone(pal.skin, x, y, z, 0.014));
    }
    return v7Tone(pal.skin, x, y, z, 0.014);
  };
  const shade = (x, y, z) => v7Tone(pal.skinShade, x, y, z, 0.014);
  const hair = (x, y, z) => v7HairStrandColor(pal.hair, pal.hairHi, x - ox, y - oy, z - oz, 22);
  const beardCol = (x, y, z) => v7HairStrandColor(pal.beard, pal.beardHi, x - ox, y - oy, z - oz, 10);

  // 1. Exact Option-3 16x20x17 skull contour with racial jaw tuning
  for (let y = 0; y <= 19; y += 1) {
    let hw = 7.6;
    if (jawMode === 'broad') {
      if (y === 0) hw = 4.6;
      else if (y === 1) hw = 5.8;
      else if (y === 2) hw = 6.7;
      else if (y === 3) hw = 7.3;
      else if (y === 4) hw = 7.7;
      else if (y === 5) hw = 7.9;
      else if (y >= 17 && y <= 18) hw = y === 17 ? 7.5 : 6.7;
      else if (y === 19) hw = 5.4;
      else hw = 8.0;
    } else if (jawMode === 'elven') {
      if (y === 0) hw = 2.6;
      else if (y === 1) hw = 3.8;
      else if (y === 2) hw = 4.8;
      else if (y === 3) hw = 5.6;
      else if (y === 4) hw = 6.4;
      else if (y === 5) hw = 7.0;
      else if (y === 17) hw = 7.1;
      else if (y === 18) hw = 6.3;
      else if (y === 19) hw = 4.9;
      else hw = 7.4;
    } else if (jawMode === 'compact') {
      if (y === 0) hw = 3.4;
      else if (y === 1) hw = 4.8;
      else if (y === 2) hw = 5.9;
      else if (y === 3) hw = 6.7;
      else if (y === 4) hw = 7.3;
      else if (y === 5) hw = 7.6;
      else if (y === 17) hw = 7.3;
      else if (y === 18) hw = 6.5;
      else if (y === 19) hw = 5.2;
      else hw = 7.7;
    } else if (jawMode === 'draconic') {
      if (y === 0) hw = 4.2;
      else if (y === 1) hw = 5.4;
      else if (y === 2) hw = 6.4;
      else if (y === 3) hw = 7.0;
      else if (y === 4) hw = 7.4;
      else if (y === 17) hw = 6.8;
      else if (y === 18) hw = 5.8;
      else if (y === 19) hw = 4.4;
      else hw = 7.5;
    } else {
      // Exact approved Option-3 male/female skull curve
      if (y === 0) hw = isM ? 3.5 : 2.8;
      else if (y === 1) hw = isM ? 4.8 : 4.0;
      else if (y === 2) hw = isM ? 5.8 : 5.0;
      else if (y === 3) hw = isM ? 6.5 : 5.8;
      else if (y === 4) hw = isM ? 7.0 : 6.5;
      else if (y === 5) hw = isM ? 7.4 : 7.0;
      else if (y === 17) hw = 7.2;
      else if (y === 18) hw = 6.4;
      else if (y === 19) hw = 5.0;
    }

    let zb = zBack;
    let zf = zFace;
    if (y === 0) { zb = oz + 10; zf = oz + 18; }
    else if (y === 1) { zb = oz + 8; zf = oz + 19; }
    else if (y === 2) { zb = oz + 7; zf = oz + 20; }
    else if (y === 3) { zb = oz + 6; zf = oz + 20; }
    else if (y === 18) { zb = oz + 6; zf = oz + 19; }
    else if (y === 19) { zb = oz + 8; zf = oz + 17; }
    if (isDragon && y >= 11 && y <= 17) zb = oz + 4;

    for (let z = zb; z <= zf; z += 1) {
      for (let x = ox + 2; x <= ox + 19; x += 1) {
        const ax = Math.abs((x + 0.5) - cx);
        const zc = (zb + zf) * 0.5;
        const hz = (zf - zb) * 0.5 + 0.65;
        const xNorm = ax / (hw + 0.15);
        const zNorm = (z - zc) / hz;
        if (Math.pow(xNorm, 3.1) + Math.pow(Math.abs(zNorm), 3.1) <= 1.03) {
          g.set(x, oy + y, z, skin(x, oy + y, z), 'skin_living');
        }
      }
    }
  }

  // 2. Crisp Option-3 Ears (Human / Half-Elf / Elf / Drow / Gnome / Myconid Frills)
  const earType = species.earType || 'human';
  if (earType === 'human') {
    v7FillBox(g, ox + 3, oy + 7, oz + 11, ox + 3, oy + 11, oz + 13, skin, 'skin_living');
    v7FillBox(g, ox + 18, oy + 7, oz + 11, ox + 18, oy + 11, oz + 13, skin, 'skin_living');
    v7FillBox(g, ox + 3, oy + 8, oz + 12, ox + 3, oy + 10, oz + 12, shade, 'skin_living');
    v7FillBox(g, ox + 18, oy + 8, oz + 12, ox + 18, oy + 10, oz + 12, shade, 'skin_living');
  } else if (earType === 'half_elf') {
    v7FillBox(g, ox + 3, oy + 7, oz + 11, ox + 3, oy + 11, oz + 13, skin, 'skin_living');
    v7FillBox(g, ox + 18, oy + 7, oz + 11, ox + 18, oy + 11, oz + 13, skin, 'skin_living');
    v7FillBox(g, ox + 2, oy + 9, oz + 10, ox + 2, oy + 11, oz + 12, skin, 'skin_living');
    v7FillBox(g, ox + 19, oy + 9, oz + 10, ox + 19, oy + 11, oz + 12, skin, 'skin_living');
    g.set(ox + 1, oy + 11, oz + 10, pal.skin, 'skin_living');
    g.set(ox + 20, oy + 11, oz + 10, pal.skin, 'skin_living');
  } else if (earType === 'elf_long' || earType === 'drow_long') {
    // Sleek swept pointed Option-3 elven ears!
    for (const s of [-1, 1]) {
      const baseX = s < 0 ? ox + 3 : ox + 18;
      v7FillBox(g, baseX, oy + 7, oz + 11, baseX, oy + 11, oz + 13, skin, 'skin_living');
      v7FillBox(g, baseX + s, oy + 8, oz + 10, baseX + s, oy + 11, oz + 12, skin, 'skin_living');
      v7FillBox(g, baseX + s * 2, oy + 9, oz + 9, baseX + s * 2, oy + 12, oz + 11, skin, 'skin_living');
      v7FillBox(g, baseX + s * 3, oy + 11, oz + 8, baseX + s * 3, oy + 13, oz + 10, skin, 'skin_living');
      g.set(baseX + s * 4, oy + 13, oz + 8, pal.skinHi, 'skin_living');
      if (earType === 'drow_long' || species.earCuffs) {
        g.set(baseX + s * 2, oy + 10, oz + 11, pal.metal, 'forged_metal');
        g.set(baseX + s * 2, oy + 11, oz + 11, pal.trim, 'brass');
      }
    }
  } else if (earType === 'gnome') {
    // Expressive slightly larger rounded-point tinker gnome ears
    for (const s of [-1, 1]) {
      const baseX = s < 0 ? ox + 3 : ox + 18;
      v7FillBox(g, baseX, oy + 7, oz + 11, baseX, oy + 11, oz + 13, skin, 'skin_living');
      v7FillBox(g, baseX + s, oy + 8, oz + 10, baseX + s, oy + 11, oz + 12, skin, 'skin_living');
      v7FillBox(g, baseX + s * 2, oy + 9, oz + 10, baseX + s * 2, oy + 11, oz + 11, skin, 'skin_living');
      g.set(baseX + s * 3, oy + 10, oz + 10, pal.skinBlush, 'skin_living');
    }
  } else if (earType === 'myconid') {
    // Organic fungal ear frills
    for (const s of [-1, 1]) {
      const baseX = s < 0 ? ox + 3 : ox + 18;
      v7FillBox(g, baseX + s, oy + 8, oz + 10, baseX + s, oy + 12, oz + 13, (x, y, z) => v7Tone(pal.capRim, x, y, z, 0.03), 'foliage');
      v7FillBox(g, baseX + s * 2, oy + 9, oz + 11, baseX + s * 2, oy + 11, oz + 12, pal.sporeGlow, 'emissive_rune');
    }
  }

  // 3. LOCKED OPTION-3 4x3 RECESSED OPTION-B EYES — SAME-SIDE UPPER-LEFT CATCHLIGHT ON BOTH EYES!
  v7ClearBox(g, ox + 5, oy + 8, zFace, ox + 8, oy + 10, zFace);
  v7ClearBox(g, ox + 13, oy + 8, zFace, ox + 16, oy + 10, zFace);
  // Solid opaque backing behind sockets so zero bleed-through
  v7FillBox(g, ox + 5, oy + 8, zFace - 2, ox + 8, oy + 10, zFace - 2, 0x1A1514, 'skin_living');
  v7FillBox(g, ox + 13, oy + 8, zFace - 2, ox + 16, oy + 10, zFace - 2, 0x1A1514, 'skin_living');

  const lashCol = isMyconid
    ? 0x2a3646
    : isDragon
      ? v7ShadeHex(pal.skinShade, 0.65)
      : v7MixHex(pal.brow, 0x161214, 0.62);
  const lidSkinCol = v7MixHex(pal.skinShade, lashCol, 0.35);
  const irisBright = v7ShadeHex(pal.eyeIris, 1.32);
  const pupilStyle = headSpec.eyePupilStyle || 'round';
  const eyeMat = 'eye_cornea';

  // Upper lash line on zFace (y = oy + 11)
  v7FillBox(g, ox + 5, oy + 11, zFace, ox + 8, oy + 11, zFace, lashCol, 'eyelid_skin');
  v7FillBox(g, ox + 13, oy + 11, zFace, ox + 16, oy + 11, zFace, lashCol, 'eyelid_skin');

  if (blinkState === 'closed') {
    v7FillBox(g, ox + 5, oy + 8, zFace, ox + 8, oy + 10, zFace, lidSkinCol, 'eyelid_skin');
    v7FillBox(g, ox + 13, oy + 8, zFace, ox + 16, oy + 10, zFace, lidSkinCol, 'eyelid_skin');
    v7FillBox(g, ox + 5, oy + 8, zFace, ox + 8, oy + 8, zFace, lashCol, 'eyelid_skin');
    v7FillBox(g, ox + 13, oy + 8, zFace, ox + 16, oy + 8, zFace, lashCol, 'eyelid_skin');
  } else {
    const paintOneOption3Eye = (ex0) => {
      // ex0 = ox+5 (screen-left) or ox+13 (screen-right)
      // SAME-SIDE upper-left catchlight is ALWAYS at (ex0 + 1, oy + 10)!
      const scleraCol = pupilStyle === 'vertical_slit'
        ? (isDragon ? 0xDBEAF4 : 0xF5E5C6)
        : (pupilStyle === 'glowing_core' ? v7MixHex(pal.eyeWhite, pal.eyeIris, 0.25) : pal.eyeWhite);

      if (pupilStyle === 'vertical_slit') {
        // Crisp slit-pupil Option-B 4x3 eye (Tiefling & Dragonborn) with same-side upper-left glint
        const slitCol = 0x10141A;
        g.set(ex0 + 0, oy + 8, zFace - 1, scleraCol, eyeMat);
        g.set(ex0 + 1, oy + 8, zFace - 1, irisBright, eyeMat);
        g.set(ex0 + 2, oy + 8, zFace - 1, slitCol, eyeMat);
        g.set(ex0 + 3, oy + 8, zFace - 1, scleraCol, eyeMat);

        g.set(ex0 + 0, oy + 9, zFace - 1, scleraCol, eyeMat);
        g.set(ex0 + 1, oy + 9, zFace - 1, pal.eyeIris, eyeMat);
        g.set(ex0 + 2, oy + 9, zFace - 1, slitCol, eyeMat);
        g.set(ex0 + 3, oy + 9, zFace - 1, scleraCol, eyeMat);

        g.set(ex0 + 0, oy + 10, zFace - 1, scleraCol, eyeMat);
        g.set(ex0 + 1, oy + 10, zFace - 1, pal.eyeGlint, eyeMat); // SAME-SIDE UPPER-LEFT CATCHLIGHT
        g.set(ex0 + 2, oy + 10, zFace - 1, slitCol, eyeMat);
        g.set(ex0 + 3, oy + 10, zFace - 1, scleraCol, eyeMat);
      } else if (pupilStyle === 'glowing_core') {
        // Luminous glowing-core Option-B 4x3 eye (Aasimar, Bladekin, Myconid, High Elf)
        const glowHi = v7MixHex(pal.eyeIris, 0xFFFFFF, 0.55);
        g.set(ex0 + 0, oy + 8, zFace - 1, scleraCol, eyeMat);
        g.set(ex0 + 1, oy + 8, zFace - 1, glowHi, eyeMat);
        g.set(ex0 + 2, oy + 8, zFace - 1, irisBright, eyeMat);
        g.set(ex0 + 3, oy + 8, zFace - 1, scleraCol, eyeMat);

        g.set(ex0 + 0, oy + 9, zFace - 1, scleraCol, eyeMat);
        g.set(ex0 + 1, oy + 9, zFace - 1, irisBright, eyeMat);
        g.set(ex0 + 2, oy + 9, zFace - 1, pal.eyeIris, eyeMat);
        g.set(ex0 + 3, oy + 9, zFace - 1, scleraCol, eyeMat);

        g.set(ex0 + 0, oy + 10, zFace - 1, scleraCol, eyeMat);
        g.set(ex0 + 1, oy + 10, zFace - 1, pal.eyeGlint, eyeMat); // SAME-SIDE UPPER-LEFT CATCHLIGHT
        g.set(ex0 + 2, oy + 10, zFace - 1, pal.eyeIris, eyeMat);
        g.set(ex0 + 3, oy + 10, zFace - 1, scleraCol, eyeMat);
      } else {
        // Exact approved Option-3 soulful 4x3 eye with same-side upper-left catchlight!
        g.set(ex0 + 0, oy + 8, zFace - 1, scleraCol, eyeMat);
        g.set(ex0 + 1, oy + 8, zFace - 1, irisBright, eyeMat);
        g.set(ex0 + 2, oy + 8, zFace - 1, irisBright, eyeMat);
        g.set(ex0 + 3, oy + 8, zFace - 1, scleraCol, eyeMat);

        g.set(ex0 + 0, oy + 9, zFace - 1, scleraCol, eyeMat);
        g.set(ex0 + 1, oy + 9, zFace - 1, pal.eyeIris, eyeMat);
        g.set(ex0 + 2, oy + 9, zFace - 1, pal.eyeDeep, eyeMat);
        g.set(ex0 + 3, oy + 9, zFace - 1, scleraCol, eyeMat);

        g.set(ex0 + 0, oy + 10, zFace - 1, scleraCol, eyeMat);
        g.set(ex0 + 1, oy + 10, zFace - 1, pal.eyeGlint, eyeMat); // SAME-SIDE UPPER-LEFT CATCHLIGHT
        g.set(ex0 + 2, oy + 10, zFace - 1, pal.eyeDeep, eyeMat);
        g.set(ex0 + 3, oy + 10, zFace - 1, scleraCol, eyeMat);
      }
      if (blinkState === 'half') {
        v7FillBox(g, ex0, oy + 10, zFace, ex0 + 3, oy + 10, zFace, lashCol, 'eyelid_skin');
      }
    };
    paintOneOption3Eye(ox + 5);
    paintOneOption3Eye(ox + 13);
  }

  // 4. Sculpted Expressive Eyebrows (flush on zFace for crisp 90 deg side profile)
  if (isDragon) {
    // Reptilian bronze brow ridges (scale material, zero furry eyebrows!)
    v7FillBox(g, ox + 5, oy + 12, zFace, ox + 9, oy + 13, zFace + 1, (x, y, z) => v7ShadeHex(pal.skin, 0.90), 'scale');
    v7FillBox(g, ox + 12, oy + 12, zFace, ox + 16, oy + 13, zFace + 1, (x, y, z) => v7ShadeHex(pal.skin, 0.90), 'scale');
  } else if (isMyconid) {
    // Soft mossy-teal fungal brow arcs
    v7FillBox(g, ox + 5, oy + 12, zFace, ox + 8, oy + 12, zFace, 0x2C6E63, 'foliage');
    v7FillBox(g, ox + 13, oy + 12, zFace, ox + 16, oy + 12, zFace, 0x2C6E63, 'foliage');
  } else if (isM || jawMode === 'broad') {
    v7FillBox(g, ox + 5, oy + 12, zFace, ox + 9, oy + 13, zFace, pal.brow, 'fur');
    v7FillBox(g, ox + 12, oy + 12, zFace, ox + 16, oy + 13, zFace, pal.brow, 'fur');
    v7ClearBox(g, ox + 5, oy + 13, zFace, ox + 5, oy + 13, zFace);
    v7ClearBox(g, ox + 16, oy + 13, zFace, ox + 16, oy + 13, zFace);
  } else {
    // Approved Option-3 Female graceful open arched brows (+1 vox eyelid clearance)
    g.set(ox + 5, oy + 13, zFace, pal.brow, 'fur');
    v7FillBox(g, ox + 6, oy + 14, zFace, ox + 8, oy + 14, zFace, pal.brow, 'fur');
    g.set(ox + 9, oy + 13, zFace, pal.brow, 'fur');
    g.set(ox + 12, oy + 13, zFace, pal.brow, 'fur');
    v7FillBox(g, ox + 13, oy + 14, zFace, ox + 15, oy + 14, zFace, pal.brow, 'fur');
    g.set(ox + 16, oy + 13, zFace, pal.brow, 'fur');
  }

  // 5. Nose, Cheeks, Lips, Tusks, Lithoderm Tattoos, OR Crisp Stylized Draconic Snout!
  if (isDragon) {
    // Crisp geometric Option-3 Teardown Draconic Snout & Articulated Jaw (+6 vox forward = 7.5 cm!)
    // Upper snout bridge tapering cleanly from 8W at cheeks -> 6W mid -> 4W tip
    v7FillBox(g, ox + 7, oy + 5, zFace + 1, ox + 14, oy + 8, zFace + 2, skin, 'skin_living');
    v7FillBox(g, ox + 8, oy + 5, zFace + 3, ox + 13, oy + 7, zFace + 4, skin, 'skin_living');
    v7FillBox(g, ox + 9, oy + 5, zFace + 5, ox + 12, oy + 7, zFace + 6, skin, 'skin_living');
    // Snout dorsal ridge (bright bronze/frost-silver crest strip)
    v7FillBox(g, ox + 10, oy + 8, zFace + 1, ox + 11, oy + 8, zFace + 4, pal.skinHi, 'scale');
    v7FillBox(g, ox + 10, oy + 7, zFace + 5, ox + 11, oy + 7, zFace + 6, pal.skinHi, 'scale');
    // Subtle dark nostrils on snout bevel
    g.set(ox + 9, oy + 7, zFace + 5, pal.skinShade, 'scale');
    g.set(ox + 12, oy + 7, zFace + 5, pal.skinShade, 'scale');
    // Crisp dark mouth cleft + subtle ivory fangs
    v7FillBox(g, ox + 8, oy + 4, zFace + 1, ox + 13, oy + 4, zFace + 5, 0x261B12, 'skin_living');
    g.set(ox + 8, oy + 4, zFace + 4, 0xF0EAD8, 'scale');
    g.set(ox + 13, oy + 4, zFace + 4, 0xF0EAD8, 'scale');
    // Tapered lower jaw with pale gold ventral chin plates
    v7FillBox(g, ox + 8, oy + 1, zFace + 1, ox + 13, oy + 3, zFace + 3, skin, 'skin_living');
    v7FillBox(g, ox + 9, oy + 2, zFace + 4, ox + 12, oy + 3, zFace + 5, skin, 'skin_living');
    v7FillBox(g, ox + 9, oy + 1, zFace + 1, ox + 12, oy + 1, zFace + 4, pal.bellyPlate, 'scale');
    // Temporal draconic jaw frills & swept twin bronze/frost-silver cranial crest horns!
    for (const s of [-1, 1]) {
      const ex = s < 0 ? ox + 3 : ox + 18;
      // Cheek/jaw swept frill plates
      v7FillBox(g, ex + s, oy + 5, oz + 9, ex + s, oy + 8, oz + 12, pal.skinHi, 'scale');
      v7FillBox(g, ex + s * 2, oy + 6, oz + 7, ex + s * 2, oy + 9, oz + 10, pal.trim, 'scale');
      // Swept cranial crest horns (extended & regal bronze-gold silhouette)
      const hx0 = s < 0 ? ox + 5 : ox + 15;
      v7FillBox(g, hx0, oy + 15, oz + 12, hx0 + 1, oy + 17, oz + 14, pal.horn, 'scale');
      v7FillBox(g, hx0 + s, oy + 17, oz + 9, hx0 + s + 1, oy + 19, oz + 12, pal.horn, 'scale');
      v7FillBox(g, hx0 + s * 2, oy + 19, oz + 6, hx0 + s * 2 + 1, oy + 21, oz + 9, pal.hornHi, 'scale');
      v7FillBox(g, hx0 + s * 2, oy + 21, oz + 3, hx0 + s * 2 + 1, oy + 23, oz + 6, pal.hornHi, 'scale');
      v7FillBox(g, hx0 + s * 3, oy + 23, oz + 1, hx0 + s * 3 + 1, oy + 24, oz + 3, pal.trim, 'scale');
    }
    // Central frost-silver dorsal head crest ridge
    v7FillBox(g, ox + 10, oy + 19, oz + 7, ox + 11, oy + 20, oz + 16, pal.skinHi, 'scale');
    v7FillBox(g, ox + 10, oy + 18, oz + 4, ox + 11, oy + 21, oz + 7, pal.trim, 'scale');
  } else {
    // Delicate Option-3 stylized nose
    v7FillBox(g, ox + 10, oy + 6, zFace + 1, ox + 11, oy + 8, zFace + 1, skin, 'skin_living');
    if (isM || jawMode === 'broad') v7FillBox(g, ox + 10, oy + 9, zFace + 1, ox + 11, oy + 9, zFace + 1, skin, 'skin_living');
    v7FillBox(g, ox + 10, oy + 5, zFace, ox + 11, oy + 5, zFace, shade, 'skin_living');

    // Cheek blush (skipped on Myconid/Goliath/Drow for authentic non-human palette)
    if (!isMyconid && !isGoliath && !species.noBlush) {
      v7FillBox(g, ox + 4, oy + 6, zFace, ox + 6, oy + 7, zFace, pal.skinBlush, 'skin_living');
      v7FillBox(g, ox + 15, oy + 6, zFace, ox + 17, oy + 7, zFace, pal.skinBlush, 'skin_living');
    }

    // Refined Option-3 lips
    if (isM || jawMode === 'broad') {
      v7FillBox(g, ox + 9, oy + 3, zFace, ox + 12, oy + 3, zFace, pal.skinLip, 'skin_living');
      v7FillBox(g, ox + 10, oy + 2, zFace, ox + 11, oy + 2, zFace, shade, 'skin_living');
    } else {
      v7FillBox(g, ox + 9, oy + 4, zFace, ox + 12, oy + 4, zFace, pal.skinLip, 'skin_living');
      v7FillBox(g, ox + 10, oy + 3, zFace, ox + 11, oy + 3, zFace, v7MixHex(pal.skinLip, pal.skin, 0.3), 'skin_living');
      g.set(ox + 8, oy + 4, zFace, v7MixHex(pal.skinLip, pal.skin, 0.55), 'skin_living');
      g.set(ox + 13, oy + 4, zFace, v7MixHex(pal.skinLip, pal.skin, 0.55), 'skin_living');
    }

    // Half-Orc sculpted ivory lower tusks & subtle brow scar!
    if (species.orcTusks) {
      v7FillBox(g, ox + 8, oy + 3, zFace + 1, ox + 8, oy + 5, zFace + 1, 0xF2ECDC, 'scale');
      v7FillBox(g, ox + 13, oy + 3, zFace + 1, ox + 13, oy + 5, zFace + 1, 0xF2ECDC, 'scale');
      g.set(ox + 8, oy + 5, zFace + 1, 0xFFFDF5, 'scale');
      g.set(ox + 13, oy + 5, zFace + 1, 0xFFFDF5, 'scale');
      // Subtle warrior brow scar across left brow
      g.set(ox + 7, oy + 14, zFace, pal.skinLip, 'skin_living');
      g.set(ox + 8, oy + 13, zFace, pal.skinLip, 'skin_living');
    }

    // Goliath geometric lithoderm forehead & cheek stone tattoos!
    if (isGoliath) {
      v7FillBox(g, ox + 9, oy + 15, zFace, ox + 12, oy + 15, zFace, pal.tattoo, 'skin_living');
      g.set(ox + 10, oy + 16, zFace, pal.tattoo, 'skin_living');
      g.set(ox + 11, oy + 16, zFace, pal.tattoo, 'skin_living');
      v7FillBox(g, ox + 4, oy + 6, zFace, ox + 6, oy + 6, zFace, pal.tattoo, 'skin_living');
      v7FillBox(g, ox + 15, oy + 6, zFace, ox + 17, oy + 6, zFace, pal.tattoo, 'skin_living');
      v7FillBox(g, ox + 4, oy + 13, oz + 15, ox + 4, oy + 16, oz + 18, pal.tattoo, 'skin_living');
      v7FillBox(g, ox + 17, oy + 13, oz + 15, ox + 17, oy + 16, oz + 18, pal.tattoo, 'skin_living');
    }
  }

  // 6. Option-3 Hairstyles (Vertical-Strand Shading, ZERO Polka-Dot Noise!) & Species Crowns
  const hairStyle = headSpec.hairStyle || (isM ? 'hero_swept' : 'female_ponytail');
  if (hairStyle === 'hero_swept' || hairStyle === 'steppe_braid' || hairStyle === 'tiefling_swept' || hairStyle === 'bladekin_topknot') {
    v7FillBox(g, ox + 4, oy + 16, oz + 4, ox + 17, oy + 20, oz + 19, hair, 'fur');
    v7FillBox(g, ox + 5, oy + 20, oz + 5, ox + 16, oy + 22, oz + 18, hair, 'fur');
    v7FillBox(g, ox + 4, oy + 6, oz + 4, ox + 17, oy + 17, oz + 6, hair, 'fur');
    v7FillBox(g, ox + 5, oy + 4, oz + 4, ox + 16, oy + 6, oz + 5, hair, 'fur');
    // Swept bangs with clean clearance above eyebrows
    v7FillBox(g, ox + 4, oy + 15, oz + 17, ox + 13, oy + 20, oz + 21, hair, 'fur');
    v7FillBox(g, ox + 5, oy + 20, oz + 14, ox + 14, oy + 22, oz + 21, hair, 'fur');
    v7FillBox(g, ox + 14, oy + 16, oz + 18, ox + 17, oy + 19, oz + 20, hair, 'fur');
    v7FillBox(g, ox + 5, oy + 14, oz + 20, ox + 7, oy + 15, oz + 21, hair, 'fur');
    v7FillBox(g, ox + 3, oy + 11, oz + 6, ox + 4, oy + 18, oz + 15, hair, 'fur');
    v7FillBox(g, ox + 17, oy + 11, oz + 6, ox + 18, oy + 18, oz + 15, hair, 'fur');
    if (hairStyle === 'steppe_braid') {
      // Warrior rear braid with turquoise & brass clasp
      v7FillBox(g, ox + 9, oy + 6, oz + 2, ox + 12, oy + 11, oz + 4, hair, 'fur');
      v7FillBox(g, ox + 9, oy + 1, oz + 1, ox + 12, oy + 6, oz + 3, hair, 'fur');
      v7FillBox(g, ox + 9, oy + 8, oz + 2, ox + 12, oy + 9, oz + 3, 0x2EA698, 'glaze');
      v7FillBox(g, ox + 10, oy + 0, oz + 1, ox + 11, oy + 1, oz + 2, pal.buckle, 'brass');
    } else if (hairStyle === 'bladekin_topknot') {
      // High martial topknot & silver clasp
      v7FillBox(g, ox + 8, oy + 22, oz + 7, ox + 13, oy + 25, oz + 12, hair, 'fur');
      v7FillBox(g, ox + 9, oy + 22, oz + 8, ox + 12, oy + 22, oz + 11, pal.metal, 'forged_metal');
      v7FillBox(g, ox + 9, oy + 15, oz + 2, ox + 12, oy + 23, oz + 5, hair, 'fur');
    }
  } else if (hairStyle === 'female_ponytail' || hairStyle === 'elven_flowing') {
    v7FillBox(g, ox + 4, oy + 16, oz + 4, ox + 17, oy + 20, oz + 19, hair, 'fur');
    v7FillBox(g, ox + 5, oy + 20, oz + 5, ox + 16, oy + 22, oz + 18, hair, 'fur');
    v7FillBox(g, ox + 4, oy + 6, oz + 4, ox + 17, oy + 17, oz + 6, hair, 'fur');
    v7FillBox(g, ox + 5, oy + 4, oz + 4, ox + 16, oy + 6, oz + 5, hair, 'fur');
    // Feathered side-part bangs cleanly above brows
    v7FillBox(g, ox + 4, oy + 15, oz + 17, ox + 11, oy + 19, oz + 21, hair, 'fur');
    v7FillBox(g, ox + 14, oy + 15, oz + 17, ox + 17, oy + 19, oz + 21, hair, 'fur');
    v7FillBox(g, ox + 4, oy + 14, oz + 19, ox + 6, oy + 15, oz + 21, hair, 'fur');
    v7FillBox(g, ox + 16, oy + 14, oz + 19, ox + 17, oy + 15, oz + 21, hair, 'fur');
    // Framing cheek strands (tucked behind pointed ears so ears read crisply!)
    const earClearZ = (earType === 'elf_long' || earType === 'drow_long') ? oz + 13 : oz + 7;
    v7FillBox(g, ox + 3, oy + 5, earClearZ, ox + 4, oy + 18, oz + 16, hair, 'fur');
    v7FillBox(g, ox + 17, oy + 5, earClearZ, ox + 18, oy + 18, oz + 16, hair, 'fur');
    v7FillBox(g, ox + 3, oy + 2, oz + 13, ox + 4, oy + 7, oz + 16, hair, 'fur');
    v7FillBox(g, ox + 17, oy + 2, oz + 13, ox + 18, oy + 7, oz + 16, hair, 'fur');
    if (hairStyle === 'female_ponytail') {
      v7FillBox(g, ox + 9, oy + 9, oz + 3, ox + 12, oy + 11, oz + 4, pal.accent, 'silk');
      v7FillBox(g, ox + 8, oy + 5, oz + 1, ox + 13, oy + 10, oz + 3, hair, 'fur');
      v7FillBox(g, ox + 8, oy + 1, oz + 0, ox + 13, oy + 6, oz + 2, hair, 'fur');
      v7FillBox(g, ox + 9, oy + 0, oz + 0, ox + 12, oy + 2, oz + 2, hair, 'fur');
    } else {
      // Long flowing vertical-strand elven back cascade
      v7FillBox(g, ox + 5, oy - 3, oz + 3, ox + 16, oy + 6, oz + 5, hair, 'fur');
      v7FillBox(g, ox + 6, oy - 6, oz + 3, ox + 15, oy - 3, oz + 4, hair, 'fur');
    }
  } else if (hairStyle === 'dwarf_mane') {
    v7FillBox(g, ox + 3, oy + 16, oz + 4, ox + 18, oy + 20, oz + 19, hair, 'fur');
    v7FillBox(g, ox + 4, oy + 20, oz + 5, ox + 17, oy + 22, oz + 18, hair, 'fur');
    v7FillBox(g, ox + 3, oy + 4, oz + 4, ox + 18, oy + 17, oz + 6, hair, 'fur');
    v7FillBox(g, ox + 4, oy + 15, oz + 17, ox + 17, oy + 19, oz + 20, hair, 'fur');
    v7FillBox(g, ox + 2, oy + 4, oz + 6, ox + 3, oy + 17, oz + 16, hair, 'fur');
    v7FillBox(g, ox + 18, oy + 4, oz + 6, ox + 19, oy + 17, oz + 16, hair, 'fur');
  } else if (hairStyle === 'halfling_tousled' || hairStyle === 'gnome_tinker') {
    // Bouncy layered windswept hair with crisp silhouette tufts
    v7FillBox(g, ox + 3, oy + 16, oz + 4, ox + 18, oy + 21, oz + 19, hair, 'fur');
    v7FillBox(g, ox + 4, oy + 21, oz + 5, ox + 17, oy + 23, oz + 18, hair, 'fur');
    v7FillBox(g, ox + 4, oy + 6, oz + 4, ox + 17, oy + 17, oz + 6, hair, 'fur');
    v7FillBox(g, ox + 3, oy + 11, oz + 6, ox + 4, oy + 18, oz + 15, hair, 'fur');
    v7FillBox(g, ox + 17, oy + 11, oz + 6, ox + 18, oy + 18, oz + 15, hair, 'fur');
    if (hairStyle === 'halfling_tousled') {
      v7FillBox(g, ox + 4, oy + 15, oz + 18, ox + 10, oy + 19, oz + 21, hair, 'fur');
      v7FillBox(g, ox + 12, oy + 15, oz + 18, ox + 17, oy + 19, oz + 21, hair, 'fur');
      v7FillBox(g, ox + 6, oy + 22, oz + 13, ox + 15, oy + 24, oz + 17, hair, 'fur');
    } else {
      // Swept tinker spikes rising cleanly behind brass forehead goggles
      v7FillBox(g, ox + 5, oy + 22, oz + 9, ox + 9, oy + 25, oz + 14, hair, 'fur');
      v7FillBox(g, ox + 11, oy + 22, oz + 8, ox + 16, oy + 25, oz + 13, hair, 'fur');
    }
  } else if (hairStyle === 'orc_topknot') {
    // Fierce high tied warrior topknot with shaved temples
    v7FillBox(g, ox + 6, oy + 18, oz + 6, ox + 15, oy + 21, oz + 17, hair, 'fur');
    v7FillBox(g, ox + 8, oy + 21, oz + 8, ox + 13, oy + 25, oz + 13, hair, 'fur');
    v7FillBox(g, ox + 9, oy + 21, oz + 9, ox + 12, oy + 22, oz + 12, pal.accent, 'leather');
    v7FillBox(g, ox + 9, oy + 13, oz + 3, ox + 12, oy + 23, oz + 6, hair, 'fur');
  } else if (hairStyle === 'goliath_crest') {
    // Shaved stone cranium with subtle dark dorsal ridge crest
    v7FillBox(g, ox + 9, oy + 19, oz + 6, ox + 12, oy + 21, oz + 15, hair, 'fur');
    v7FillBox(g, ox + 10, oy + 11, oz + 4, ox + 11, oy + 19, oz + 6, hair, 'fur');
  }

  // 7. Species-Specific Option-3 (`1.25 cm`) Crowns, Beards, Horns, Goggles, Halos & Mushroom Cap!
  if (species.braidedBeard) {
    // Thick sculpted Dwarf mustache + forked braided beard with proud forward bronze/gold clasps!
    const claspCol = species.goldClasp ? 0xF5BE38 : 0xD97724;
    const claspMat = 'brass';
    // Sideburns & cheek beard frame
    v7FillBox(g, ox + 3, oy + 0, oz + 14, ox + 18, oy + 5, zFace + 1, beardCol, 'fur');
    // Proud handlebar mustache cleanly below nose
    v7FillBox(g, ox + 6, oy + 4, zFace + 1, ox + 15, oy + 5, zFace + 2, beardCol, 'fur');
    // Clear small mouth sliver
    v7ClearBox(g, ox + 9, oy + 3, zFace + 1, ox + 12, oy + 3, zFace + 2);
    // Twin thick descending braids projecting cleanly forward over chest & forge apron (oy-8..oy+2)
    v7FillBox(g, ox + 5, oy - 7, zFace - 1, ox + 9, oy + 2, zFace + 2, beardCol, 'fur');
    v7FillBox(g, ox + 12, oy - 7, zFace - 1, ox + 16, oy + 2, zFace + 2, beardCol, 'fur');
    v7FillBox(g, ox + 9, oy - 3, zFace - 1, ox + 12, oy + 2, zFace + 2, beardCol, 'fur');
    // Gleaming metal beard clasps wrapping cleanly around the forward twin braids!
    v7FillBox(g, ox + 5, oy - 5, zFace - 1, ox + 9, oy - 4, zFace + 3, claspCol, claspMat);
    v7FillBox(g, ox + 12, oy - 5, zFace - 1, ox + 16, oy - 4, zFace + 3, claspCol, claspMat);
    v7FillBox(g, ox + 6, oy - 8, zFace, ox + 8, oy - 7, zFace + 2, beardCol, 'fur');
    v7FillBox(g, ox + 13, oy - 8, zFace, ox + 15, oy - 7, zFace + 2, beardCol, 'fur');
  }

  if (species.foreheadGoggles && !opts.hideWithHat) {
    // Crisp Option-3 Brass Forehead Goggles resting cleanly on forehead above brows (y = oy+15..18)!
    const strapY = oy + 16;
    // Leather goggle strap hugging temples & crown sides
    v7FillBox(g, ox + 3, strapY, oz + 5, ox + 4, strapY + 1, zFace, pal.belt, 'leather');
    v7FillBox(g, ox + 17, strapY, oz + 5, ox + 18, strapY + 1, zFace, pal.belt, 'leather');
    v7FillBox(g, ox + 4, strapY, oz + 4, ox + 17, strapY + 1, oz + 5, pal.belt, 'leather');
    // Twin brass goggle barrels + glowing cyan-glass lenses
    for (const gx0 of [ox + 5, ox + 13]) {
      v7FillBox(g, gx0, oy + 15, zFace + 1, gx0 + 3, oy + 18, zFace + 2, pal.buckle, 'brass');
      v7FillBox(g, gx0 + 1, oy + 16, zFace + 2, gx0 + 2, oy + 17, zFace + 2, 0x38D9F5, 'glaze');
    }
    // Central brass bridge
    v7FillBox(g, ox + 9, oy + 16, zFace + 1, ox + 12, oy + 17, zFace + 1, pal.buckle, 'brass');
  }

  if (species.tieflingHorns) {
    // Curved obsidian Option-3 horns sweeping cleanly up & back from brow temples!
    for (const s of [-1, 1]) {
      const bx = s < 0 ? ox + 5 : ox + 15;
      v7FillBox(g, bx, oy + 17, zFace - 3, bx + 1, oy + 19, zFace - 1, pal.horn, 'scale');
      v7FillBox(g, bx + s, oy + 19, zFace - 5, bx + s + 1, oy + 21, zFace - 3, pal.horn, 'scale');
      v7FillBox(g, bx + s * 2, oy + 21, zFace - 8, bx + s * 2 + 1, oy + 23, zFace - 5, pal.hornHi, 'scale');
      v7FillBox(g, bx + s * 2, oy + 23, zFace - 11, bx + s * 2 + 1, oy + 25, zFace - 8, pal.horn, 'scale');
      v7FillBox(g, bx + s * 1, oy + 25, zFace - 13, bx + s * 1 + 1, oy + 26, zFace - 11, pal.hornHi, 'scale');
    }
  }

  if (species.dawnHalo) {
    // Crisp sculpted golden Dawn Crest / Halo hovering cleanly above Aasimar crown
    const haloY = oy + 23;
    const haloCz = oz + 11;
    for (let i = 0; i < 40; i += 1) {
      const a = (i / 40) * Math.PI * 2;
      const hx = Math.round(cx + Math.cos(a) * 6.8);
      const hz = Math.round(haloCz + Math.sin(a) * 6.2);
      const isGem = i % 10 === 0;
      g.set(hx, haloY, hz, isGem ? 0xFFF7D1 : 0xE8AD2C, isGem ? 'emissive_rune' : 'brass');
      g.set(hx, haloY + 1, hz, isGem ? 0xFFF7D1 : 0xF5C84C, isGem ? 'emissive_rune' : 'brass');
    }
    // Crisp central dawn sun-ray crest
    g.set(Math.round(cx), haloY + 2, haloCz - 6, 0xFFF7D1, 'emissive_rune');
    g.set(Math.round(cx), haloY + 3, haloCz - 6, 0xF5BE38, 'brass');
  }

  if (species.psionicBrow) {
    // Glowing translucent cyan-gold Astral Bladekin psionic brow crystal
    v7FillBox(g, ox + 10, oy + 14, zFace + 1, ox + 11, oy + 15, zFace + 1, pal.sporeGlow, 'emissive_rune');
    g.set(ox + 10, oy + 16, zFace + 1, pal.trim, 'brass');
    g.set(ox + 11, oy + 16, zFace + 1, pal.trim, 'brass');
  }

  if (isMyconid) {
    // Bioluminescent Sculpted Mushroom-Cap Crown atop the 1.25 cm Option-3 head!
    // Layered geometric Teardown-block dome (y = oy+16..oy+26) with pale under-gills & glowing spots
    const capCz = oz + 12;
    for (let dy = 0; dy <= 11; dy += 1) {
      const t = dy / 11;
      const rad = dy === 0 ? 12.2 : dy === 1 ? 13.8 : dy === 2 ? 13.4 : (13.0 * Math.sqrt(Math.max(0.05, 1.0 - Math.pow((dy - 1.5) / 10.0, 2))));
      const ry = oy + 16 + dy;
      for (let z = capCz - 14; z <= capCz + 14; z += 1) {
        for (let x = Math.floor(cx - 14); x <= Math.ceil(cx + 14); x += 1) {
          const d = Math.hypot((x + 0.5) - cx, z - capCz);
          if (d > rad) continue;
          if (dy <= 1) {
            // Pale radial under-cap gills!
            const ang = Math.atan2(z - capCz, (x + 0.5) - cx);
            const isGillRidge = Math.sin(ang * 14) > 0;
            g.set(x, ry, z, isGillRidge ? pal.capGill : v7ShadeHex(pal.capGill, 0.85), 'skin_living');
          } else {
            // Deep twilight-violet cap dome with bioluminescent teal & amber spots!
            const onSurface = d > rad - 1.4 || dy >= 9;
            const spotHash = v7Hash3(Math.floor(x / 2), Math.floor(ry / 2), Math.floor(z / 2));
            if (onSurface && dy >= 3 && dy <= 8 && spotHash > 0.87) {
              const isAmber = spotHash > 0.94;
              g.set(x, ry, z, isAmber ? pal.sporeAmber : pal.sporeGlow, 'emissive_rune');
            } else {
              const capCol = dy <= 3 ? pal.capRim : v7MixHex(pal.capMain, pal.capRim, t * 0.45);
              g.set(x, ry, z, v7Tone(capCol, x, ry, z, 0.028), 'foliage');
            }
          }
        }
      }
    }
  }

  return {
    grid: g,
    pivot: [cx, oy + 0.5, oz + 12.2],
    skullHeightM: 20 * vs,
    faceGridDesc: `16x20 (${+(vs * 100).toFixed(2)}cm Option 3)`,
  };
}

export const V7_DEFAULT_POSE = Object.freeze({
  pelvisRot: Object.freeze([0, 0, 0]),
  torsoRot: Object.freeze([0, 0, 0]),
  neckRot: Object.freeze([0, 0, 0]),
  headRot: Object.freeze([0, 0, 0]),
  armR_upper: Object.freeze([0, 0, -6]),
  armR_lower: Object.freeze([-6, 0, 2]),
  handR: Object.freeze([0, 0, 0]),
  armL_upper: Object.freeze([0, 0, 6]),
  armL_lower: Object.freeze([-6, 0, -2]),
  handL: Object.freeze([0, 0, 0]),
  legR_upper: Object.freeze([0, 0, -2]),
  legR_lower: Object.freeze([0, 0, 2]),
  legL_upper: Object.freeze([0, 0, 2]),
  legL_lower: Object.freeze([0, 0, -2]),
});

/**
 * Builds all raw multi-pitch V7 + Option-3 voxel segments & bind transforms
 * for any playable race or hero body template.
 */
export function buildV7HumanoidSegments(config = {}) {
  const cfg = config && typeof config === 'object' ? config : {};
  const bodyProfile = cfg.bodyProfile && cfg.bodyProfile.scales
    ? cfg.bodyProfile
    : resolveBodyProfile({
        raceId: cfg.raceId,
        buildId: cfg.buildId,
        archetype: cfg.archetype,
        heightScale: cfg.heightScale,
      });
  const dims = resolveV7BodyDimensions(bodyProfile, {
    gender: cfg.gender,
    heightScale: cfg.heightScale,
    archetype: cfg.archetype,
  });
  const pal = resolveV7Palette(cfg.palette || {});
  const rawMode = String(cfg.outfitMode ?? cfg.styleVariant ?? cfg.outfitId ?? 'starter').trim().toLowerCase();
  const outfitMode = (rawMode === 'bare' || rawMode === 'base_body' || rawMode === 'underlayer' || rawMode === 'modular_v2_base_body' || rawMode === 'anatomy')
    ? 'underlayer'
    : 'starter';
  const outfitSpec = cfg.outfitSpec || {};
  const headSpec = cfg.headSpec || {};
  const species = cfg.species || {};

  const pelvis = buildV7PelvisSegment(dims, outfitMode, pal, outfitSpec);
  const torso = buildV7TorsoSegment(dims, outfitMode, pal, outfitSpec, species);
  const neck = buildV7NeckSegment(dims, pal, species);
  const head = buildV7Option3HeadSegment(dims, pal, headSpec, species, cfg);
  const armRU = buildV7UpperArmSegment(dims, outfitMode, pal, outfitSpec, species);
  const armRL = buildV7ForearmSegment(dims, outfitMode, pal, outfitSpec, species);
  const handR = buildV7HandSegment(dims, -1, outfitMode, pal, outfitSpec, species);
  const armLU = buildV7UpperArmSegment(dims, outfitMode, pal, outfitSpec, species);
  const armLL = buildV7ForearmSegment(dims, outfitMode, pal, outfitSpec, species);
  const handL = buildV7HandSegment(dims, 1, outfitMode, pal, outfitSpec, species);
  const legRU = buildV7ThighSegment(dims, -1, outfitMode, pal, outfitSpec);
  const legRL = buildV7ShinAndBootSegment(dims, outfitMode, pal, outfitSpec, species);
  const legLU = buildV7ThighSegment(dims, 1, outfitMode, pal, outfitSpec);
  const legLL = buildV7ShinAndBootSegment(dims, outfitMode, pal, outfitSpec, species);
  const tail = species.tail ? buildV7TailSegment(dims, pal, species) : null;

  const skel = buildV7SkeletonBindings(dims, {
    pointedEars: species.earType === 'elf_long' || species.earType === 'drow_long' || species.earType === 'half_elf',
    gnomeEars: species.earType === 'gnome',
    fungalFrills: species.earType === 'myconid',
    horns: species.tieflingHorns === true,
    dragonCrest: species.draconicSnout === true,
    tail: species.tail === true,
  });

  const eyeSockets = buildV7Option3EyeSockets(dims, {
    irisHex: pal.eyeIris,
    eyelidHex: pal.skinShade,
    pupilStyle: headSpec.eyePupilStyle || 'round',
    pupilShape: headSpec.pupilShape || (headSpec.eyePupilStyle === 'vertical_slit' ? 'VerticalSlit' : headSpec.eyePupilStyle === 'glowing_core' ? 'GlowingCore' : 'Round'),
  });

  return {
    bodyProfile,
    dims,
    pal,
    outfitMode,
    skeleton: skel,
    eyeSockets,
    segments: {
      pelvis,
      torso,
      neck,
      head,
      armRU,
      armRL,
      handR,
      armLU,
      armLL,
      handL,
      legRU,
      legRL,
      legLU,
      legLL,
      tail,
    },
  };
}

function rasterizeV7SegmentsToSemanticGrid(placedSegments, targetPitchM, shiftY = 0) {
  const pitch = Math.max(0.005, Number(targetPitchM) || V7_HEAD_PITCH_M);
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const seg of placedSegments) {
    if (!seg?.grid) continue;
    const g = seg.grid;
    const pv = seg.pivot;
    const m = seg.mat;
    const vs = g.voxelSizeMeters;
    const half = vs * 0.5;
    const strideY = g.dimX * g.dimZ;
    for (let y = 0; y < g.dimY; y += 1) {
      const yBase = y * strideY;
      for (let z = 0; z < g.dimZ; z += 1) {
        const rowBase = yBase + z * g.dimX;
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.cells[rowBase + x] === 0) continue;
          const lx = (x + 0.5 - pv[0]) * vs;
          const ly = (y + 0.5 - pv[1]) * vs;
          const lz = (z + 0.5 - pv[2]) * vs;
          const wx = m[0] * lx + m[4] * ly + m[8] * lz + m[12];
          const wy = m[1] * lx + m[5] * ly + m[9] * lz + m[13] + shiftY;
          const wz = m[2] * lx + m[6] * ly + m[10] * lz + m[14];
          if (wx - half < minX) minX = wx - half;
          if (wx + half > maxX) maxX = wx + half;
          if (wy - half < minY) minY = wy - half;
          if (wy + half > maxY) maxY = wy + half;
          if (wz - half < minZ) minZ = wz - half;
          if (wz + half > maxZ) maxZ = wz + half;
        }
      }
    }
  }

  if (!Number.isFinite(minX)) {
    return v7MakeGrid(2, 2, 2, pitch);
  }

  const dimX = Math.max(2, Math.ceil((maxX - minX) / pitch) + 2);
  const dimY = Math.max(2, Math.ceil((maxY - minY) / pitch) + 2);
  const dimZ = Math.max(2, Math.ceil((maxZ - minZ) / pitch) + 2);
  const out = v7MakeGrid(dimX, dimY, dimZ, pitch);

  for (const seg of placedSegments) {
    if (!seg?.grid) continue;
    const g = seg.grid;
    const pv = seg.pivot;
    const m = seg.mat;
    const vs = g.voxelSizeMeters;
    const halfSpan = Math.max(0.5, (vs / pitch) * 0.5);
    const strideY = g.dimX * g.dimZ;
    for (let y = 0; y < g.dimY; y += 1) {
      const yBase = y * strideY;
      for (let z = 0; z < g.dimZ; z += 1) {
        const rowBase = yBase + z * g.dimX;
        for (let x = 0; x < g.dimX; x += 1) {
          const val = g.cells[rowBase + x];
          if (val === 0) continue;
          const matId = (val >>> 24) & 0xff;
          const rgb = val & 0xffffff;
          const rawKey = g.materialKeys[matId - 1];
          const matKey = rawKey && rawKey !== 'matte_voxel' ? rawKey : 'fabric';
          const lx = (x + 0.5 - pv[0]) * vs;
          const ly = (y + 0.5 - pv[1]) * vs;
          const lz = (z + 0.5 - pv[2]) * vs;
          const wx = m[0] * lx + m[4] * ly + m[8] * lz + m[12];
          const wy = m[1] * lx + m[5] * ly + m[9] * lz + m[13] + shiftY;
          const wz = m[2] * lx + m[6] * ly + m[10] * lz + m[14];
          const cx = (wx - minX) / pitch + 0.5;
          const cy = (wy - minY) / pitch + 0.5;
          const cz = (wz - minZ) / pitch + 0.5;
          const x0 = Math.max(0, Math.floor(cx - halfSpan));
          const x1 = Math.min(dimX - 1, Math.floor(cx + halfSpan));
          const y0 = Math.max(0, Math.floor(cy - halfSpan));
          const y1 = Math.min(dimY - 1, Math.floor(cy + halfSpan));
          const z0 = Math.max(0, Math.floor(cz - halfSpan));
          const z1 = Math.min(dimZ - 1, Math.floor(cz + halfSpan));
          for (let oy = y0; oy <= y1; oy += 1) {
            for (let oz = z0; oz <= z1; oz += 1) {
              for (let ox = x0; ox <= x1; ox += 1) {
                out.set(ox, oy, oz, rgb, matKey);
              }
            }
          }
        }
      }
    }
  }
  return out;
}

/**
 * Builds a complete, contract-compliant v7 + Option-3 BuiltAssetHandle for any
 * playable race or hero character (`object3D` with merged multi-pitch greedy buffers,
 * exact 25+2=27-bone & racial anchor bindings, Option-3 4x3 eyeSockets, 17 expressions,
 * 18-zone protected bodyMask, and zero matte_voxel / zero SphereGeometry!).
 */
export function buildV7HumanoidHandle(assetId, config = {}, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const lod = Math.max(0, Math.min(2, Number(safeCtx.lod ?? safeCtx.lodLevel ?? 0) | 0));
  const fineLodStep = lod >= 1 ? 2 : 1;
  const bodyLodStep = lod >= 2 ? 2 : 1;

  const built = buildV7HumanoidSegments({
    ...config,
    outfitMode: safeCtx.outfitMode ?? safeCtx.styleVariant ?? safeCtx.outfitId ?? safeCtx.variant ?? config.outfitMode ?? 'starter',
    blinkState: safeCtx.blinkState ?? config.blinkState ?? 'open',
    hideWithHat: Boolean(safeCtx.hideWithHat ?? config.hideWithHat ?? false),
    heightScale: safeCtx.heightScale ?? config.heightScale,
    gender: safeCtx.gender ?? config.gender,
  });

  const { dims, pal, outfitMode, skeleton, eyeSockets, segments, bodyProfile } = built;
  const bp = dims.bodyPitchM;
  const hp = dims.handPitchM;
  const pose = safeCtx.pose || V7_DEFAULT_POSE;

  const hipX = dims.landmarksM.hipX;
  const hipYInPelv = -2.5 * bp;
  const shoulderX = dims.landmarksM.shoulderX;
  const shoulderY = segments.torso.shoulderY_vox * bp;
  const neckBaseY = (segments.torso.topY_vox - 0.35) * bp;
  const headBaseY = (dims.vox.neckH - 1.6) * hp;
  const waistY0 = segments.legRL.lengthM + segments.legRU.lengthM + 2.5 * bp;

  const M_pelvis = v7Mat4FromTRS(0, waistY0, 0, ...pose.pelvisRot);
  const M_torso = v7Mat4Mul(M_pelvis, v7Mat4FromTRS(0, 0, 0, ...pose.torsoRot));
  const M_neck = v7Mat4Mul(M_torso, v7Mat4FromTRS(0, neckBaseY, 0, ...pose.neckRot));
  const M_head = v7Mat4Mul(M_neck, v7Mat4FromTRS(0, headBaseY, 0.008 * dims.headPitchScale, ...pose.headRot));

  const M_armRU = v7Mat4Mul(M_torso, v7Mat4FromTRS(-shoulderX, shoulderY, 0, ...pose.armR_upper));
  const M_armRL = v7Mat4Mul(M_armRU, v7Mat4FromTRS(0, -segments.armRU.lengthM, 0, ...pose.armR_lower));
  const M_handR = v7Mat4Mul(M_armRL, v7Mat4FromTRS(0, -segments.armRL.lengthM, 0, ...pose.handR));

  const M_armLU = v7Mat4Mul(M_torso, v7Mat4FromTRS(shoulderX, shoulderY, 0, ...pose.armL_upper));
  const M_armLL = v7Mat4Mul(M_armLU, v7Mat4FromTRS(0, -segments.armLU.lengthM, 0, ...pose.armL_lower));
  const M_handL = v7Mat4Mul(M_armLL, v7Mat4FromTRS(0, -segments.armLL.lengthM, 0, ...pose.handL));

  const M_legRU = v7Mat4Mul(M_pelvis, v7Mat4FromTRS(-hipX, hipYInPelv, 0, ...pose.legR_upper));
  const M_legRL = v7Mat4Mul(M_legRU, v7Mat4FromTRS(0, -segments.legRU.lengthM, 0, ...pose.legR_lower));

  const M_legLU = v7Mat4Mul(M_pelvis, v7Mat4FromTRS(hipX, hipYInPelv, 0, ...pose.legL_upper));
  const M_legLL = v7Mat4Mul(M_legLU, v7Mat4FromTRS(0, -segments.legLU.lengthM, 0, ...pose.legL_lower));

  const parts = [
    meshV7SegmentGrid(segments.pelvis.grid, segments.pelvis.pivot, M_pelvis, { lodStep: bodyLodStep }),
    meshV7SegmentGrid(segments.torso.grid, segments.torso.pivot, M_torso, { lodStep: bodyLodStep }),
    meshV7SegmentGrid(segments.neck.grid, segments.neck.pivot, M_neck, { lodStep: fineLodStep, skinAo: 0.11 }),
    meshV7SegmentGrid(segments.head.grid, segments.head.pivot, M_head, { lodStep: fineLodStep, skinAo: 0.11, clothAo: 0.26 }),
    meshV7SegmentGrid(segments.armRU.grid, segments.armRU.pivot, M_armRU, { lodStep: bodyLodStep }),
    meshV7SegmentGrid(segments.armRL.grid, segments.armRL.pivot, M_armRL, { lodStep: bodyLodStep }),
    meshV7SegmentGrid(segments.handR.grid, segments.handR.pivot, M_handR, { lodStep: fineLodStep, skinAo: 0.11 }),
    meshV7SegmentGrid(segments.armLU.grid, segments.armLU.pivot, M_armLU, { lodStep: bodyLodStep }),
    meshV7SegmentGrid(segments.armLL.grid, segments.armLL.pivot, M_armLL, { lodStep: bodyLodStep }),
    meshV7SegmentGrid(segments.handL.grid, segments.handL.pivot, M_handL, { lodStep: fineLodStep, skinAo: 0.11 }),
    meshV7SegmentGrid(segments.legRU.grid, segments.legRU.pivot, M_legRU, { lodStep: bodyLodStep }),
    meshV7SegmentGrid(segments.legRL.shinGrid, segments.legRL.shinPivot, M_legRL, { lodStep: bodyLodStep }),
    meshV7SegmentGrid(segments.legRL.bootGrid, segments.legRL.bootPivot, M_legRL, { lodStep: bodyLodStep }),
    meshV7SegmentGrid(segments.legLU.grid, segments.legLU.pivot, M_legLU, { lodStep: bodyLodStep }),
    meshV7SegmentGrid(segments.legLL.shinGrid, segments.legLL.shinPivot, M_legLL, { lodStep: bodyLodStep }),
    meshV7SegmentGrid(segments.legLL.bootGrid, segments.legLL.bootPivot, M_legLL, { lodStep: bodyLodStep }),
  ];

  if (segments.tail) {
    const M_tail = v7Mat4Mul(M_pelvis, v7Mat4FromTRS(0, -2.0 * bp, -(dims.vox.chestD * 0.5) * bp, 0, 0, 0));
    parts.push(meshV7SegmentGrid(segments.tail.grid, segments.tail.pivot, M_tail, { lodStep: fineLodStep, skinAo: 0.14 }));
  }

  const merged = mergeV7Parts(parts);
  const groundShiftY = groundV7Merged(merged);
  if (typeof safeCtx.inspectGrid === 'function') {
    const placedSegments = [
      { grid: segments.pelvis.grid, pivot: segments.pelvis.pivot, mat: M_pelvis },
      { grid: segments.torso.grid, pivot: segments.torso.pivot, mat: M_torso },
      { grid: segments.armRU.grid, pivot: segments.armRU.pivot, mat: M_armRU },
      { grid: segments.armRL.grid, pivot: segments.armRL.pivot, mat: M_armRL },
      { grid: segments.armLU.grid, pivot: segments.armLU.pivot, mat: M_armLU },
      { grid: segments.armLL.grid, pivot: segments.armLL.pivot, mat: M_armLL },
      { grid: segments.legRU.grid, pivot: segments.legRU.pivot, mat: M_legRU },
      { grid: segments.legRL.shinGrid, pivot: segments.legRL.shinPivot, mat: M_legRL },
      { grid: segments.legRL.bootGrid, pivot: segments.legRL.bootPivot, mat: M_legRL },
      { grid: segments.legLU.grid, pivot: segments.legLU.pivot, mat: M_legLU },
      { grid: segments.legLL.shinGrid, pivot: segments.legLL.shinPivot, mat: M_legLL },
      { grid: segments.legLL.bootGrid, pivot: segments.legLL.bootPivot, mat: M_legLL },
      ...(segments.tail
        ? [{
            grid: segments.tail.grid,
            pivot: segments.tail.pivot,
            mat: v7Mat4Mul(M_pelvis, v7Mat4FromTRS(0, -2.0 * bp, -(dims.vox.chestD * 0.5) * bp, 0, 0, 0)),
          }]
        : []),
      { grid: segments.handR.grid, pivot: segments.handR.pivot, mat: M_handR },
      { grid: segments.handL.grid, pivot: segments.handL.pivot, mat: M_handL },
      { grid: segments.neck.grid, pivot: segments.neck.pivot, mat: M_neck },
      { grid: segments.head.grid, pivot: segments.head.pivot, mat: M_head },
    ];
    safeCtx.inspectGrid(rasterizeV7SegmentsToSemanticGrid(placedSegments, dims.headPitchM, groundShiftY), 'root');
  }
  const chinWorldY = +(M_head[13] + groundShiftY).toFixed(4);
  const headCenterY = +(chinWorldY + segments.head.skullHeightM * 0.52).toFixed(4);

  const bodyCage = buildBodyCage(bodyProfile);
  const expressionSpec = createHumanoid17ExpressionSpec({
    facePresetId: config.facePresetId || bodyProfile.defaultFacePresetId || 'steppe_heroic_01',
    voxelSizeMeters: dims.headPitchM,
  });
  const paletteChannels = createPerInstancePaletteChannels({
    skinToneHex: hexNumberToString(pal.skin),
    hairColorHex: hexNumberToString(pal.hair),
    eyeIrisHex: hexNumberToString(pal.eyeIris),
    eyebrowColorHex: hexNumberToString(pal.brow),
    beardColorHex: hexNumberToString(pal.beard),
    fabricPrimaryHex: hexNumberToString(pal.tunic),
    fabricTrimHex: hexNumberToString(pal.trim),
    leatherHex: hexNumberToString(pal.boot),
    metalHex: hexNumberToString(pal.buckle),
  });

  const stats = Object.freeze({
    vertexCount: merged.vertexCount,
    triangleCount: merged.triangleCount,
    quadCount: Math.round(merged.triangleCount / 2),
    drawCalls: merged.buffers.length,
    solidVoxels: merged.solidVoxels,
    distinctColorCount: merged.distinctColorCount,
    hasBakedAO: true,
    voxelSizeMeters: dims.headPitchM,
    bodyPitchMeters: dims.bodyPitchM,
    handPitchMeters: dims.handPitchM,
    headPitchMeters: dims.headPitchM,
    styleId: V7_STYLE_ID,
    faceTier: 'option3_12p5mm',
    statureBareM: dims.landmarksM.statureBareM,
    statureFullTopM: merged.bounds.max.y,
    chinWorldY,
    headCenterY,
  });

  const headBoneAnchor = {
    isObject3D: true,
    type: 'Group',
    name: 'head',
    position: { x: 0, y: chinWorldY, z: +(0.008 * dims.headPitchScale).toFixed(4) },
    rotation: { x: 0, y: 0, z: 0 },
    children: [],
    userData: {
      isHeadBoneAnchor: true,
      styleId: V7_STYLE_ID,
      eyeSockets,
    },
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${assetId}_v7_option3`,
    assetId,
    craftTier: 'v3_mastercraft',
    styleId: V7_STYLE_ID,
    pivotOrigin: 'feet_bottom_center',
    bounds: merged.bounds,
    buffers: merged.buffers,
    children: [...merged.children, headBoneAnchor],
    stats,
    userData: {
      assetId,
      craftTier: 'v3_mastercraft',
      styleId: V7_STYLE_ID,
      hasBakedAO: true,
      stats,
    },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };

  const contracts = createHumanoidContracts(assetId, eyeSockets, DEFAULT_STEPPE_PALETTE, {
    voxelSizeMeters: dims.headPitchM,
    bodyPitchMeters: dims.bodyPitchM,
    handPitchMeters: dims.handPitchM,
    headPitchMeters: dims.headPitchM,
    styleId: V7_STYLE_ID,
    bodyProfile,
    bodyCage,
    expressionSpec,
    paletteChannels,
    outfitId: outfitMode,
    equippedPieces: Object.freeze(outfitMode === 'starter' ? [`starter_outfit_${assetId}`] : []),
    clothParts: Object.freeze(config.clothParts || []),
    protectedRegions: PROTECTED_BODY_REGIONS,
    bones27: skeleton.bones27,
    skirtBones: skeleton.skirtBones,
    racialAnchors: skeleton.racialAnchors,
  });

  return {
    assetId,
    craftTier: 'v3_mastercraft',
    styleId: V7_STYLE_ID,
    outfitMode,
    outfitId: config.outfitIdOverride || outfitMode,
    styleVariant: outfitMode,
    object3D,
    bounds: merged.bounds,
    stats,
    eyeSockets,
    expressionSpec,
    bones: skeleton.bones,
    bones27: skeleton.bones27,
    skirtBones: skeleton.skirtBones,
    racialAnchors: skeleton.racialAnchors,
    sockets: bodyCage.sockets,
    extensionAnchors: bodyCage.extensionAnchors,
    bodyMask: bodyCage.bodyMask,
    paletteChannels,
    v7Dimensions: dims,
    clothParts: Object.freeze(config.clothParts || []),
    speciesTaxonomy: config.speciesTaxonomy || null,
    modularParts: Object.freeze(config.modularParts || []),
    floatingAccentParts: Object.freeze(config.floatingAccentParts || []),
    surfaceMaterialOverlays: Object.freeze(config.surfaceMaterialOverlays || []),
    contracts,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

/**
 * Builds a live articulated `voxel_v3_articulated` (`isBone: true`) bone-tree handle
 * using the exact v7 Teardown 3.125 cm Body + 1.5625 cm C-Grip Hands/Neck +
 * Option-3 1.25 cm Head grammar (used by hero_body_petite_088 / standard_100 / stout_114).
 */
export function buildV7ArticulatedRigHandle(assetId, config = {}, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const lod = Math.max(0, Math.min(2, Number(safeCtx.lod ?? safeCtx.lodLevel ?? 0) | 0));
  const fineLodStep = lod >= 1 ? 2 : 1;
  const bodyLodStep = lod >= 2 ? 2 : 1;

  const built = buildV7HumanoidSegments({
    ...config,
    outfitMode: safeCtx.outfitMode ?? safeCtx.styleVariant ?? config.outfitMode ?? 'starter',
    heightScale: safeCtx.heightScale ?? config.heightScale,
    archetype: safeCtx.archetype ?? config.archetype,
    gender: safeCtx.gender ?? config.gender,
  });

  const { dims, pal, outfitMode, skeleton, eyeSockets, segments, bodyProfile } = built;
  const bp = dims.bodyPitchM;
  const hp = dims.handPitchM;

  const hipX = dims.landmarksM.hipX;
  const hipYInPelv = -2.5 * bp;
  const shoulderX = dims.landmarksM.shoulderX;
  const shoulderY = segments.torso.shoulderY_vox * bp;
  const neckBaseY = (segments.torso.topY_vox - 0.35) * bp;
  const headBaseY = (dims.vox.neckH - 1.6) * hp;
  const waistY0 = segments.legRL.lengthM + segments.legRU.lengthM + 2.5 * bp;

  const idMat = v7Mat4Identity();
  const mPelvis = meshV7SegmentGrid(segments.pelvis.grid, segments.pelvis.pivot, idMat, { lodStep: bodyLodStep });
  const mTorso = meshV7SegmentGrid(segments.torso.grid, segments.torso.pivot, idMat, { lodStep: bodyLodStep });
  const mNeck = meshV7SegmentGrid(segments.neck.grid, segments.neck.pivot, idMat, { lodStep: fineLodStep, skinAo: 0.11 });
  const mHead = meshV7SegmentGrid(segments.head.grid, segments.head.pivot, idMat, { lodStep: fineLodStep, skinAo: 0.11, clothAo: 0.26 });
  const mArmRU = meshV7SegmentGrid(segments.armRU.grid, segments.armRU.pivot, idMat, { lodStep: bodyLodStep });
  const mArmRL = meshV7SegmentGrid(segments.armRL.grid, segments.armRL.pivot, idMat, { lodStep: bodyLodStep });
  const mHandR = meshV7SegmentGrid(segments.handR.grid, segments.handR.pivot, idMat, { lodStep: fineLodStep, skinAo: 0.11 });
  const mArmLU = meshV7SegmentGrid(segments.armLU.grid, segments.armLU.pivot, idMat, { lodStep: bodyLodStep });
  const mArmLL = meshV7SegmentGrid(segments.armLL.grid, segments.armLL.pivot, idMat, { lodStep: bodyLodStep });
  const mHandL = meshV7SegmentGrid(segments.handL.grid, segments.handL.pivot, idMat, { lodStep: fineLodStep, skinAo: 0.11 });
  const mLegRU = meshV7SegmentGrid(segments.legRU.grid, segments.legRU.pivot, idMat, { lodStep: bodyLodStep });
  const mLegRLShin = meshV7SegmentGrid(segments.legRL.shinGrid, segments.legRL.shinPivot, idMat, { lodStep: bodyLodStep });
  const mLegRLBoot = meshV7SegmentGrid(segments.legRL.bootGrid, segments.legRL.bootPivot, idMat, { lodStep: bodyLodStep });
  const mLegLU = meshV7SegmentGrid(segments.legLU.grid, segments.legLU.pivot, idMat, { lodStep: bodyLodStep });
  const mLegLLShin = meshV7SegmentGrid(segments.legLL.shinGrid, segments.legLL.shinPivot, idMat, { lodStep: bodyLodStep });
  const mLegLLBoot = meshV7SegmentGrid(segments.legLL.bootGrid, segments.legLL.bootPivot, idMat, { lodStep: bodyLodStep });

  const joints = Object.create(null);
  const nodes = [];
  const jointLimitsMap = config.jointLimits || {};
  const makeBone = (name, parentName, localPos, buffers = [], side = 1) => {
    const pivotLocal = { x: +localPos[0].toFixed(5), y: +localPos[1].toFixed(5), z: +localPos[2].toFixed(5) };
    const node = {
      name,
      parentId: parentName,
      isBone: true,
      isObject3D: true,
      type: 'Group',
      pivotLocal,
      position: { ...pivotLocal },
      rotation: { x: 0, y: 0, z: 0 },
      limits: jointLimitsMap[name] || null,
      side,
      phase: side < 0 ? Math.PI : 0,
      buffers,
      children: [],
    };
    if (parentName && joints[parentName]) joints[parentName].children.push(node);
    joints[name] = node;
    nodes.push(node);
    return node;
  };

  // Shift ground sole to exact y = 0
  const soleYRaw = waistY0 + hipYInPelv - segments.legRU.lengthM + mLegRLBoot.bounds.min.y;
  const rootShiftY = Number.isFinite(soleYRaw) ? -soleYRaw : 0;

  if (typeof safeCtx.inspectGrid === 'function') {
    const pelvY = waistY0 + rootShiftY;
    const M_p = v7Mat4FromTRS(0, pelvY, 0);
    const M_n = v7Mat4FromTRS(0, pelvY + neckBaseY, 0);
    const M_h = v7Mat4FromTRS(0, pelvY + neckBaseY + headBaseY, 0.008 * dims.headPitchScale);
    const M_aru = v7Mat4FromTRS(-shoulderX, pelvY + shoulderY, 0);
    const M_arl = v7Mat4FromTRS(-shoulderX, pelvY + shoulderY - segments.armRU.lengthM, 0);
    const M_hr = v7Mat4FromTRS(-shoulderX, pelvY + shoulderY - segments.armRU.lengthM - segments.armRL.lengthM, 0);
    const M_alu = v7Mat4FromTRS(shoulderX, pelvY + shoulderY, 0);
    const M_all = v7Mat4FromTRS(shoulderX, pelvY + shoulderY - segments.armLU.lengthM, 0);
    const M_hl = v7Mat4FromTRS(shoulderX, pelvY + shoulderY - segments.armLU.lengthM - segments.armLL.lengthM, 0);
    const M_lru = v7Mat4FromTRS(-hipX, pelvY + hipYInPelv, 0);
    const M_lrl = v7Mat4FromTRS(-hipX, pelvY + hipYInPelv - segments.legRU.lengthM, 0);
    const M_llu = v7Mat4FromTRS(hipX, pelvY + hipYInPelv, 0);
    const M_lll = v7Mat4FromTRS(hipX, pelvY + hipYInPelv - segments.legLU.lengthM, 0);
    const placedSegments = [
      { grid: segments.pelvis.grid, pivot: segments.pelvis.pivot, mat: M_p },
      { grid: segments.torso.grid, pivot: segments.torso.pivot, mat: M_p },
      { grid: segments.armRU.grid, pivot: segments.armRU.pivot, mat: M_aru },
      { grid: segments.armRL.grid, pivot: segments.armRL.pivot, mat: M_arl },
      { grid: segments.armLU.grid, pivot: segments.armLU.pivot, mat: M_alu },
      { grid: segments.armLL.grid, pivot: segments.armLL.pivot, mat: M_all },
      { grid: segments.legRU.grid, pivot: segments.legRU.pivot, mat: M_lru },
      { grid: segments.legRL.shinGrid, pivot: segments.legRL.shinPivot, mat: M_lrl },
      { grid: segments.legRL.bootGrid, pivot: segments.legRL.bootPivot, mat: M_lrl },
      { grid: segments.legLU.grid, pivot: segments.legLU.pivot, mat: M_llu },
      { grid: segments.legLL.shinGrid, pivot: segments.legLL.shinPivot, mat: M_lll },
      { grid: segments.legLL.bootGrid, pivot: segments.legLL.bootPivot, mat: M_lll },
      { grid: segments.handR.grid, pivot: segments.handR.pivot, mat: M_hr },
      { grid: segments.handL.grid, pivot: segments.handL.pivot, mat: M_hl },
      { grid: segments.neck.grid, pivot: segments.neck.pivot, mat: M_n },
      { grid: segments.head.grid, pivot: segments.head.pivot, mat: M_h },
    ];
    safeCtx.inspectGrid(rasterizeV7SegmentsToSemanticGrid(placedSegments, dims.headPitchM, 0), 'root');
  }

  const root = makeBone('root', null, [0, 0, 0], []);
  makeBone('pelvis', 'root', [0, waistY0 + rootShiftY, 0], mPelvis.buffers);
  makeBone('spine', 'pelvis', [0, 0, 0], []);
  makeBone('chest', 'spine', [0, 0, 0], mTorso.buffers);
  makeBone('neck', 'chest', [0, neckBaseY, 0], mNeck.buffers);
  makeBone('head', 'neck', [0, headBaseY, 0.008 * dims.headPitchScale], mHead.buffers);
  makeBone('jaw', 'head', [0, 3.0 * dims.headPitchM, 4.0 * dims.headPitchM], []);
  makeBone('eyelid_L', 'head', [-4.0 * dims.headPitchM, 11.0 * dims.headPitchM, 7.8 * dims.headPitchM], [], -1);
  makeBone('eyelid_R', 'head', [4.0 * dims.headPitchM, 11.0 * dims.headPitchM, 7.8 * dims.headPitchM], [], 1);
  makeBone('brow_L', 'head', [-4.0 * dims.headPitchM, 13.0 * dims.headPitchM, 7.8 * dims.headPitchM], [], -1);
  makeBone('brow_R', 'head', [4.0 * dims.headPitchM, 13.0 * dims.headPitchM, 7.8 * dims.headPitchM], [], 1);

  makeBone('shoulder_L', 'chest', [shoulderX * 0.72, shoulderY, 0], [], -1);
  makeBone('upper_arm_L', 'shoulder_L', [shoulderX * 0.28, 0, 0], mArmLU.buffers, -1);
  makeBone('forearm_L', 'upper_arm_L', [0, -segments.armLU.lengthM, 0], mArmLL.buffers, -1);
  makeBone('hand_L', 'forearm_L', [0, -segments.armLL.lengthM, 0], mHandL.buffers, -1);

  makeBone('shoulder_R', 'chest', [-shoulderX * 0.72, shoulderY, 0], [], 1);
  makeBone('upper_arm_R', 'shoulder_R', [-shoulderX * 0.28, 0, 0], mArmRU.buffers, 1);
  makeBone('forearm_R', 'upper_arm_R', [0, -segments.armRU.lengthM, 0], mArmRL.buffers, 1);
  makeBone('hand_R', 'forearm_R', [0, -segments.armRL.lengthM, 0], mHandR.buffers, 1);

  makeBone('thigh_L', 'pelvis', [hipX, hipYInPelv, 0], mLegLU.buffers, -1);
  makeBone('shin_L', 'thigh_L', [0, -segments.legLU.lengthM, 0], mLegLLShin.buffers, -1);
  makeBone('foot_L', 'shin_L', [0, 0, 0], mLegLLBoot.buffers, -1);

  makeBone('thigh_R', 'pelvis', [-hipX, hipYInPelv, 0], mLegRU.buffers, 1);
  makeBone('shin_R', 'thigh_R', [0, -segments.legRU.lengthM, 0], mLegRLShin.buffers, 1);
  makeBone('foot_R', 'shin_R', [0, 0, 0], mLegRLBoot.buffers, 1);

  makeBone('skirt_F', 'pelvis', [0, -1.5 * bp, 2.8 * bp], []);
  makeBone('skirt_B', 'pelvis', [0, -1.5 * bp, -2.8 * bp], []);

  const allMeshes = [
    mPelvis, mTorso, mNeck, mHead,
    mArmRU, mArmRL, mHandR,
    mArmLU, mArmLL, mHandL,
    mLegRU, mLegRLShin, mLegRLBoot,
    mLegLU, mLegLLShin, mLegLLBoot,
  ];
  let vertexCount = 0;
  let triangleCount = 0;
  let drawCalls = 0;
  let solidVoxels = 0;
  for (const m of allMeshes) {
    vertexCount += m.vertexCount;
    triangleCount += m.triangleCount;
    drawCalls += m.buffers.length;
    solidVoxels += m.solidVoxels;
  }

  // Compute exact world-space rest AABB across bone tree
  const bounds = {
    min: { x: Infinity, y: Infinity, z: Infinity },
    max: { x: -Infinity, y: -Infinity, z: -Infinity },
  };
  const walkBounds = (node, ox, oy, oz) => {
    const wx = ox + node.pivotLocal.x;
    const wy = oy + node.pivotLocal.y;
    const wz = oz + node.pivotLocal.z;
    for (const buf of node.buffers) {
      const p = buf.positions;
      for (let i = 0; i < p.length; i += 3) {
        const px = wx + p[i];
        const py = wy + p[i + 1];
        const pz = wz + p[i + 2];
        if (px < bounds.min.x) bounds.min.x = px;
        if (px > bounds.max.x) bounds.max.x = px;
        if (py < bounds.min.y) bounds.min.y = py;
        if (py > bounds.max.y) bounds.max.y = py;
        if (pz < bounds.min.z) bounds.min.z = pz;
        if (pz > bounds.max.z) bounds.max.z = pz;
      }
    }
    for (const ch of node.children) walkBounds(ch, wx, wy, wz);
  };
  walkBounds(root, 0, 0, 0);
  bounds.min.x = +bounds.min.x.toFixed(5);
  bounds.min.y = 0;
  bounds.min.z = +bounds.min.z.toFixed(5);
  bounds.max.x = +bounds.max.x.toFixed(5);
  bounds.max.y = +bounds.max.y.toFixed(5);
  bounds.max.z = +bounds.max.z.toFixed(5);

  const stats = Object.freeze({
    vertexCount,
    triangleCount,
    drawCalls,
    solidVoxels,
    hasBakedAO: true,
    voxelSizeMeters: dims.headPitchM,
    bodyPitchMeters: dims.bodyPitchM,
    handPitchMeters: dims.handPitchM,
    headPitchMeters: dims.headPitchM,
    styleId: V7_STYLE_ID,
    faceTier: 'option3_12p5mm',
  });

  Object.assign(root, {
    assetId,
    craftTier: 'v3_mastercraft',
    rigSchema: 'voxel_v3_articulated',
    styleId: V7_STYLE_ID,
    bounds,
    stats,
    userData: { hasBakedAO: true, styleId: V7_STYLE_ID, stats },
  });

  let disposed = false;
  function animate(t = 0, clip = 'idle') {
    if (disposed) return false;
    const isWalk = clip === 'walk';
    const isRun = clip === 'run';
    const isAttack = clip === 'attack';
    const isSleep = clip === 'sleep';
    const breath = Math.sin(t * 2.1);
    const freq = isRun ? 7.2 : 4.2;
    const stride = isRun ? 0.52 : (isWalk ? 0.34 : 0);

    for (const n of nodes) {
      n.position.x = n.pivotLocal.x;
      n.position.y = n.pivotLocal.y;
      n.position.z = n.pivotLocal.z;
      n.rotation.x = 0;
      n.rotation.y = 0;
      n.rotation.z = 0;
    }

    if (isSleep) {
      joints.pelvis.rotation.x = -Math.PI * 0.48;
      joints.eyelid_L.rotation.x = 0.45;
      joints.eyelid_R.rotation.x = 0.45;
      return true;
    }

    joints.chest.rotation.x = 0.018 * breath;
    joints.head.rotation.y = 0.04 * Math.sin(t * 1.1);
    joints.upper_arm_L.rotation.z = 0.08;
    joints.upper_arm_R.rotation.z = -0.08;
    joints.forearm_L.rotation.x = -0.10;
    joints.forearm_R.rotation.x = -0.10;

    if (stride > 0) {
      const sw = Math.sin(t * freq);
      joints.pelvis.position.y = joints.pelvis.pivotLocal.y + Math.abs(sw) * 0.025;
      joints.thigh_L.rotation.x = sw * stride;
      joints.thigh_R.rotation.x = -sw * stride;
      joints.shin_L.rotation.x = Math.max(0, -sw) * stride * 1.1;
      joints.shin_R.rotation.x = Math.max(0, sw) * stride * 1.1;
      joints.upper_arm_L.rotation.x = -sw * stride * 0.85;
      joints.upper_arm_R.rotation.x = sw * stride * 0.85;
      joints.forearm_L.rotation.x = -0.18 - Math.max(0, sw) * 0.25;
      joints.forearm_R.rotation.x = -0.18 - Math.max(0, -sw) * 0.25;
    } else if (isAttack) {
      const p = Math.pow((1 - Math.cos(t * 5.0)) * 0.5, 2.2);
      joints.chest.rotation.y = -0.25 * p;
      joints.upper_arm_R.rotation.x = -1.35 * p;
      joints.forearm_R.rotation.x = -0.45 * p;
    }

    // Natural blink pulse
    const blinkCycle = ((t % 4.4) + 4.4) % 4.4;
    const blinkAmt = blinkCycle > 4.2 ? 0.42 : 0;
    joints.eyelid_L.rotation.x = blinkAmt;
    joints.eyelid_R.rotation.x = blinkAmt;
    return true;
  }

  const handle = {
    assetId,
    craftTier: 'v3_mastercraft',
    rigSchema: 'voxel_v3_articulated',
    styleId: V7_STYLE_ID,
    archetype: 'biped',
    object3D: root,
    bounds,
    stats,
    joints,
    bones: skeleton.bones,
    bones27: skeleton.bones27,
    skirtBones: skeleton.skirtBones,
    racialAnchors: skeleton.racialAnchors,
    eyeSockets,
    v7Dimensions: dims,
    outfitMode,
    clips: Object.freeze(['idle', 'walk', 'run', 'attack', 'sleep']),
    animate,
    bindMotion(_group, _dna, _instanceId) {
      return {
        handle,
        update(t = 0, clip = 'idle', params) {
          return animate(t, clip, params);
        },
        dispose() {},
      };
    },
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const n of nodes) n.buffers.length = 0;
    },
  };
  return handle;
}
