/**
 * @file src/avatar/AppearanceComponents.js
 * Modular Swappable Pure-Voxel Appearance Components cleanly separated from the bare Rev C3 skull:
 *   1. Hairstyles (`hair.default` / `hair.under_hat` / `hair.under_helmet` / `hair.hidden_regions`
 *      coexistence states; ZERO waffle visors, ZERO checkerboard shading, >= 2v padding, 1 component!)
 *   2. Eyebrow presets (bound to `brow.L` / `brow.R`, strict `adjacent_dy_le_1`, `reliefZ <= 2`)
 *   3. Beard / facial hair presets (anchored to `head.beard`, dual `head`/`jaw` weights, clear mouth window)
 *   4. Ear & Horn racial attachments (human, elf pointed, dwarf sturdy, orc tusk/ear, tiefling horn,
 *      draconic crest horn, feline cat ear, vulpine fox ear)
 *   5. Tattoo & Scar surface mark overlays (semantic surface mask on solid skin, ZERO head replacement)
 *
 * Zero `three` imports.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../core/VoxelCraftKernel.js';
import {
  loftYM as spineLoftYM,
  capsuleM as spineCapsuleM,
  polyCapsuleM as spinePolyCapsuleM,
} from '../core/SpineProfileSweep.js';
import { paint } from '../core/VoxelV3SurfaceCraft.js';
import { computeBrowColumnOffsetsV } from '../content/packs/shared/FacialExpressionContract.js';
import faceProfilesData from '../../data/characters/face_profiles.json' with { type: 'json' };
import slotMappingData from '../../data/characters/slot_mapping.json' with { type: 'json' };
import {
  STANDARD_HUMANOID_LANDMARKS,
  VOXEL_SIZE_METERS,
  blendLinearHex,
  clamp,
  normalizeHexNumber,
  scaleLinearHex,
  smoothstep,
} from './HumanoidBodyCage.js';
import { HEAD_MATERIAL_KEYS } from './HeadModule.js';

export const HAIRSTYLE_IDS = Object.freeze(Object.keys(faceProfilesData.hairstyles));
export const EYEBROW_IDS = Object.freeze(Object.keys(faceProfilesData.eyebrows));
export const BEARD_IDS = Object.freeze(Object.keys(faceProfilesData.beards));
export const EAR_HORN_ATTACHMENT_IDS = Object.freeze(Object.keys(faceProfilesData.earHornAttachments));
export const TATTOO_SCAR_IDS = Object.freeze(Object.keys(faceProfilesData.tattooScars));

export const HAIR_RENDER_VARIANTS = Object.freeze([
  ...slotMappingData.hairVsHeadwearPolicy.renderVariants,
]);

function deepFreeze(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) deepFreeze(value[key], seen);
  return Object.freeze(value);
}

export function getHairstylePreset(hairstyleId = 'steppe_braid_03') {
  if (hairstyleId === null) return null;
  if (hairstyleId && Object.prototype.hasOwnProperty.call(faceProfilesData.hairstyles, hairstyleId)) {
    return faceProfilesData.hairstyles[hairstyleId];
  }
  return faceProfilesData.hairstyles.steppe_braid_03;
}

export function getEyebrowPreset(eyebrowId = 'straight_02') {
  if (eyebrowId === null) return null;
  if (eyebrowId && Object.prototype.hasOwnProperty.call(faceProfilesData.eyebrows, eyebrowId)) {
    return faceProfilesData.eyebrows[eyebrowId];
  }
  return faceProfilesData.eyebrows.straight_02;
}

export function getBeardPreset(beardId = null) {
  if (beardId === null || beardId === undefined) return null;
  if (Object.prototype.hasOwnProperty.call(faceProfilesData.beards, beardId)) {
    return faceProfilesData.beards[beardId];
  }
  return null;
}

export function getEarHornPreset(attachmentId = 'human_default') {
  if (attachmentId === null) return null;
  if (attachmentId && Object.prototype.hasOwnProperty.call(faceProfilesData.earHornAttachments, attachmentId)) {
    return faceProfilesData.earHornAttachments[attachmentId];
  }
  return faceProfilesData.earHornAttachments.human_default;
}

export function getTattooScarPreset(markId = null) {
  if (markId === null || markId === undefined) return null;
  if (Object.prototype.hasOwnProperty.call(faceProfilesData.tattooScars, markId)) {
    return faceProfilesData.tattooScars[markId];
  }
  return null;
}

/**
 * Resolves canonical hair-vs-headwear coexistence state WITHOUT ever mutating
 * the character's saved `hairstyleId` (slot_mapping.json hairVsHeadwearPolicy).
 */
export function resolveHairCoexistenceState({
  hairstyleId = 'steppe_braid_03',
  headwearMountSlot = null,
  activeHeadwearItemId = null,
  requestedVariant = null,
  hiddenRegions = null,
} = {}) {
  const preset = getHairstylePreset(hairstyleId);
  const policy = slotMappingData.hairVsHeadwearPolicy;

  let renderVariant = 'hair.default';
  if (requestedVariant && HAIR_RENDER_VARIANTS.includes(requestedVariant)) {
    renderVariant = requestedVariant;
  } else if (headwearMountSlot && Object.prototype.hasOwnProperty.call(policy.defaultVariantByHeadwearMount, headwearMountSlot)) {
    renderVariant = policy.defaultVariantByHeadwearMount[headwearMountSlot];
  } else if (Array.isArray(hiddenRegions) && hiddenRegions.length > 0) {
    renderVariant = 'hair.hidden_regions';
  }

  let resolvedHidden = [];
  if (Array.isArray(hiddenRegions) && hiddenRegions.length > 0) {
    resolvedHidden = [...new Set(hiddenRegions)];
  } else if (preset) {
    if (renderVariant === 'hair.under_hat') {
      resolvedHidden = [...preset.hiddenRegionsUnderHat];
    } else if (renderVariant === 'hair.under_helmet') {
      resolvedHidden = [...preset.hiddenRegionsUnderHelmet];
    }
  }

  return deepFreeze({
    activeHairstyleId: hairstyleId,
    renderVariant,
    hiddenRegions: resolvedHidden,
    activeHeadwearItemId: activeHeadwearItemId ?? null,
    mutatesRecipeHairstyleIdOnHatEquip: false,
  });
}

function makeSmoothHairPainter(baseHex, vs) {
  const base = normalizeHexNumber(baseHex, 0x201916);
  const light = normalizeHexNumber(scaleLinearHex(base, 1.85), 0x3f322a);
  const dark = normalizeHexNumber(scaleLinearHex(base, 0.58), 0x130f0d);
  // Smooth low-frequency organic lock bands (period >= 7 voxels -> zero checkerboard!)
  const rawBase = paint('fur', base);
  const scale = (0.018 / vs) * 2.2;
  const sampleBase = (gx, gy, gz) => {
    const c = rawBase(Math.round(gx / scale), Math.round(gy / scale) + 12, Math.round(gz / scale));
    return lerpColorHex(c, base, 0.78);
  };
  return {
    baseHex: base,
    lightHex: light,
    darkHex: dark,
    sampleLock(gx, gy, gz, wx, wy) {
      const band = Math.sin(wx * 42 + wy * 9);
      if (band > 0.62) return lerpColorHex(sampleBase(gx, gy, gz), light, 0.55);
      if (band < -0.72) return lerpColorHex(sampleBase(gx, gy, gz), dark, 0.45);
      return sampleBase(gx, gy, gz);
    },
    sampleLight(gx, gy, gz) {
      return lerpColorHex(sampleBase(gx, gy, gz), light, 0.62);
    },
    sampleDark(gx, gy, gz) {
      return lerpColorHex(sampleBase(gx, gy, gz), dark, 0.52);
    },
  };
}

function makeDefaultFaceMetrics(landmarks = STANDARD_HUMANOID_LANDMARKS, vs = VOXEL_SIZE_METERS) {
  const chinY = landmarks.chinY;
  const crownY = landmarks.headCrownY;
  const headH = crownY - chinY;
  const headXZScale = Math.max(0.75, landmarks.faceFrontZ / 0.100);
  const eyeCenterY = chinY + 0.4583 * headH;
  const eyeCenterV = Math.round(eyeCenterY / vs);
  const yBot = eyeCenterV - 1;
  const yTop = eyeCenterV;
  const fzV = Math.round(landmarks.faceFrontZ / vs);
  const corneaZ = fzV - 1;
  return {
    chinY,
    crownY,
    headH,
    headXZScale,
    eyeCenterY,
    eyeCenterV,
    yBot,
    yTop,
    browBaseY: yTop + 2,
    mouthY: yBot - 6,
    fzV,
    corneaZ,
    bridgeHalf: 2,
    earX: 0.098 * headXZScale,
    earY: chinY + 0.425 * headH,
    hornX: 0.066 * headXZScale,
    hornY: chinY + 0.86 * headH,
  };
}

function createComponentBrush(grid, cx, cz, vs) {
  const setV = (gx, gy, gz, col, mat = 'fur') => {
    const ix = Math.round(cx + gx);
    const iy = Math.round(gy);
    const iz = Math.round(cz + gz);
    if (!grid.inBounds(ix, iy, iz)) return;
    const c = typeof col === 'function' ? col(gx, gy, gz, gx * vs, gy * vs, gz * vs) : col;
    if (c != null) grid.set(ix, iy, iz, c, mat);
  };

  const boxV = (x0, y0, z0, x1, y1, z1, col, mat = 'fur') => {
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

  const ellipsoidM = (cxM, cyM, czM, rxM, ryM, rzM, col, mat = 'fur', power = 2.0, filterFn = null) => {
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
            if (filterFn && !filterFn(x, y, z, x * vs, y * vs, z * vs)) continue;
            setV(x, y, z, col, mat);
          }
        }
      }
    }
  };

  const loftYM = (y0M, y1M, profileFn, col, mat = 'fur', filterFn = null) => {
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

  const capsuleM = (p0, p1, r0M, r1M, col, mat = 'fur', opts = {}) => {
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
    });
  };

  const polyCapsuleM = (pts, col, mat = 'fur', opts = {}) => {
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

  return { grid, cx, cz, vs, setV, boxV, ellipsoidM, loftYM, capsuleM, polyCapsuleM };
}

// ============================================================================
// 1. HAIRSTYLE MODULE (Cleanly Separated + 4 Coexistence Render Variants)
// ============================================================================

/**
 * Sculpts a modular hairstyle component anchored to `head.scalp` with full support for
 * `hair.default`, `hair.under_hat`, `hair.under_helmet`, and `hair.hidden_regions`.
 *
 * Guarantees:
 *   - 1 single 26-connected component even standalone!
 *   - ZERO forehead waffle grids, ZERO color checkerboards!
 *   - Bangs stay strictly above brow clearance (`>= 1.650m` on standard 1.76m head).
 */
export function sculptHairstyleComponent(brush, options = {}) {
  const preset = getHairstylePreset(options.hairstyleId ?? 'steppe_braid_03');
  if (!preset) return null;

  const { vs } = brush;
  const fm = options.faceMetrics || makeDefaultFaceMetrics(options.landmarks, vs);
  const headH = fm.headH;
  const chinY = fm.chinY;
  const sXZ = fm.headXZScale;
  const yAt = (t) => chinY + t * headH;

  const coexistence = resolveHairCoexistenceState({
    hairstyleId: preset.hairstyleId,
    headwearMountSlot: options.headwearMountSlot ?? (options.underHelmet ? 'helmet' : options.underHat ? 'hat' : null),
    activeHeadwearItemId: options.activeHeadwearItemId ?? null,
    requestedVariant: options.hairVariant ?? null,
    hiddenRegions: options.hiddenRegions ?? null,
  });

  const hidden = new Set(coexistence.hiddenRegions);
  const isUnderHat = coexistence.renderVariant === 'hair.under_hat' || hidden.has('scalp_crown');
  const isUnderHelmet = coexistence.renderVariant === 'hair.under_helmet' || (hidden.has('scalp_crown') && hidden.has('temple_fringe'));
  const showCrown = !isUnderHat && !isUnderHelmet && !hidden.has('scalp_crown');
  const showFringe = !isUnderHelmet && !hidden.has('temple_fringe');
  const showRearExt = !hidden.has('rear_braid') && !hidden.has('rear_tail');

  const hairMat = options.materialKey || 'fur';
  const hp = makeSmoothHairPainter(options.hairColorHex ?? options.palette?.hairBaseHex ?? 0x201916, vs);
  const beadTurquoise = normalizeHexNumber(options.beadTurquoiseHex ?? options.palette?.beadTurquoiseHex, 0x2ea698);
  const brassHex = normalizeHexNumber(options.brassHex ?? options.palette?.brassHex, 0xdfa840);

  const hatBrimY = options.hatBrimY ?? yAt(0.75); // ~1.678m on standard head
  const helmetRimY = options.helmetRimY ?? yAt(0.58); // ~1.637m on standard head

  const hairColFn = (gx, gy, gz, wx, wy) => {
    if (wy < yAt(0.20)) return hp.sampleDark(gx, gy, gz);
    return hp.sampleLock(gx, gy, gz, wx, wy);
  };

  // A. Continuous hollow cranial scalp shell (open face cutout, ALWAYS 1 connected volume!)
  const rearBotY = preset.styleKind === 'shaved_close' ? yAt(0.30) : yAt(0.08);
  const rearTopY = isUnderHelmet ? helmetRimY : isUnderHat ? hatBrimY : yAt(0.94);

  brush.loftYM(
    rearBotY,
    rearTopY,
    (yM, t) => {
      const hT = clamp((yM - chinY) / Math.max(1e-6, headH), 0, 1);
      const taper = smoothstep(0.0, 0.34, t);
      const dome = hT > 0.62 && showCrown ? Math.sqrt(Math.max(0.18, 1 - Math.pow((hT - 0.62) / 0.42, 2))) : 1.0;
      const rx = (0.082 + taper * 0.028) * sXZ * dome;
      const rzF = (0.094 + taper * 0.014) * sXZ * dome;
      const rzB = (0.094 + taper * 0.032) * sXZ * dome;
      const czM = (-0.014 - (1 - t) * 0.008) * sXZ;
      return [0, czM, rx, rzF, rzB, 2.15, 2.10];
    },
    hairColFn,
    hairMat,
    (_gx, _gy, _gz, wx, wy, wz) => {
      const hT = (wy - chinY) / Math.max(1e-6, headH);
      // Hollow inner cavity for standalone head shell + clean face cutout!
      const faceCut = wz > 0.018 * sXZ && hT < (isUnderHelmet ? 0.80 : 0.66);
      if (faceCut) return false;
      const rIn = Math.hypot(wx / (0.082 * sXZ), (wz + 0.008 * sXZ) / (0.084 * sXZ));
      if (hT < 0.86 && rIn < 0.82) return false;
      return true;
    }
  );

  // B. Continuous perimeter hairline ring (bridges rear dome to front bangs/sideburns seamlessly!)
  if (showFringe) {
    const bandY0 = yAt(0.665); // safely above browTopY (~1.658m)!
    const bandY1 = Math.min(isUnderHat ? hatBrimY : yAt(0.84), yAt(0.84));
    if (bandY1 >= bandY0) {
      brush.loftYM(
        bandY0,
        bandY1,
        (_yM, t) => {
          const dome = showCrown ? Math.sqrt(Math.max(0.35, 1 - t * t * 0.48)) : 0.96;
          return [0, -0.006 * sXZ, 0.106 * sXZ * dome, 0.104 * sXZ * dome, 0.114 * sXZ * dome, 2.25, 2.10];
        },
        hairColFn,
        hairMat,
        (_gx, _gy, _gz, wx, _wy, wz) => {
          const rIn = Math.hypot(wx / (0.082 * sXZ), (wz + 0.006 * sXZ) / (0.082 * sXZ));
          return rIn >= 0.84;
        }
      );
    }
  }

  // C. Full crown dome (present only in default / non-hat-clipped mode)
  if (showCrown) {
    const crownRadiusScale = preset.styleKind === 'shaved_close' ? 0.96 : 1.0;
    brush.ellipsoidM(
      0,
      yAt(0.80),
      -0.012 * sXZ,
      0.108 * sXZ * crownRadiusScale,
      0.074 * (headH / 0.24) * crownRadiusScale,
      0.118 * sXZ * crownRadiusScale,
      (gx, gy, gz, wx, wy) => (wy > yAt(0.94) && Math.sin(wx * 38) > 0.2 ? hp.sampleLight(gx, gy, gz) : hp.sampleLock(gx, gy, gz, wx, wy)),
      hairMat,
      2.08,
      (_gx, _gy, _gz, wx, wy, wz) => {
        if (wz > 0.048 * sXZ && wy < yAt(0.68)) return false;
        const dx = wx / (0.082 * sXZ);
        const dy = (wy - yAt(0.74)) / (0.056 * (headH / 0.24));
        const dz = (wz + 0.010 * sXZ) / (0.086 * sXZ);
        return dx * dx + dy * dy + dz * dz >= 0.72;
      }
    );
  }

  // D. Style-specific sculpted silhouette features (all anchored continuously into scalp shell!)
  const kind = preset.styleKind;

  // Tapered sideburns / temple locks (when not tucked under helmet)
  if (showFringe && kind !== 'shaved_close') {
    const sideLenT = kind === 'shoulder_waves' ? 0.14 : kind === 'short_crop' ? 0.42 : 0.28;
    for (const sgn of [-1, 1]) {
      brush.polyCapsuleM([
        { x: sgn * 0.095 * sXZ, y: yAt(0.71), z: 0.020 * sXZ, r: 0.018 * sXZ },
        { x: sgn * 0.102 * sXZ, y: yAt(0.48), z: 0.022 * sXZ, r: 0.015 * sXZ },
        { x: sgn * 0.095 * sXZ, y: yAt(sideLenT), z: 0.014 * sXZ, r: 0.011 * sXZ },
      ], hairColFn, hairMat);
    }
  }

  // Smooth continuous bangs (strictly above browClearanceMinYM, ZERO waffle visor!)
  if (showFringe && kind !== 'shaved_close' && kind !== 'high_ponytail' && kind !== 'topknot_bun') {
    const bangTopY = isUnderHat ? Math.min(hatBrimY - 0.002, yAt(0.75)) : yAt(0.92);
    const bangBotY = yAt(0.675); // ~1.660m on standard head (well clear of brows at 1.63m!)
    const sweptBangs = [
      [[-0.044 * sXZ, bangTopY, 0.082 * sXZ], [-0.084 * sXZ, bangBotY, 0.082 * sXZ], 0.016 * sXZ, 0.013 * sXZ],
      [[-0.018 * sXZ, bangTopY, 0.086 * sXZ], [0.020 * sXZ, bangBotY + 0.006, 0.098 * sXZ], 0.017 * sXZ, 0.013 * sXZ],
      [[0.022 * sXZ, bangTopY, 0.086 * sXZ], [0.064 * sXZ, bangBotY + 0.002, 0.092 * sXZ], 0.016 * sXZ, 0.013 * sXZ],
      [[0.058 * sXZ, bangTopY - 0.004, 0.080 * sXZ], [0.092 * sXZ, bangBotY, 0.076 * sXZ], 0.015 * sXZ, 0.012 * sXZ],
    ];
    for (const [p0, p1, r0, r1] of sweptBangs) {
      brush.capsuleM(p0, p1, r0, r1, hairColFn, hairMat);
    }
  }

  if (kind === 'steppe_braid') {
    if (showCrown) {
      // Wind-swept asymmetrical crest locks sweeping diagonally across crown
      brush.polyCapsuleM([
        { x: -0.035 * sXZ, y: yAt(0.98), z: 0.048 * sXZ, r: 0.026 * sXZ },
        { x: -0.062 * sXZ, y: yAt(1.06), z: -0.018 * sXZ, r: 0.022 * sXZ },
        { x: -0.078 * sXZ, y: yAt(0.96), z: -0.086 * sXZ, r: 0.016 * sXZ },
      ], hp.sampleLight, hairMat);
      brush.polyCapsuleM([
        { x: 0.012 * sXZ, y: yAt(1.01), z: 0.044 * sXZ, r: 0.025 * sXZ },
        { x: 0.048 * sXZ, y: yAt(1.06), z: -0.024 * sXZ, r: 0.021 * sXZ },
        { x: 0.074 * sXZ, y: yAt(0.94), z: -0.090 * sXZ, r: 0.015 * sXZ },
      ], hairColFn, hairMat);
      brush.polyCapsuleM([
        { x: -0.010 * sXZ, y: yAt(1.03), z: 0.010 * sXZ, r: 0.024 * sXZ },
        { x: 0.008 * sXZ, y: yAt(1.06), z: -0.058 * sXZ, r: 0.020 * sXZ },
        { x: 0.000, y: yAt(0.90), z: -0.112 * sXZ, r: 0.015 * sXZ },
      ], hp.sampleLight, hairMat);
    }
    if (showRearExt) {
      // Snugly draped rear Steppe warrior braid (rooted cleanly into rear occipital shell!)
      brush.polyCapsuleM([
        { x: 0, y: yAt(0.24), z: -0.090 * sXZ, r: 0.023 * sXZ },
        { x: 0, y: chinY - 0.016, z: -0.096 * sXZ, r: 0.019 * sXZ },
        { x: 0, y: chinY - 0.078, z: -0.112 * sXZ, r: 0.017 * sXZ },
        { x: 0, y: chinY - 0.140, z: -0.128 * sXZ, r: 0.014 * sXZ },
        { x: 0, y: chinY - 0.188, z: -0.136 * sXZ, r: 0.011 * sXZ },
      ], (gx, gy, gz, wx, wy) => (Math.floor(gy / 3) % 2 === 0 ? hp.sampleLock(gx, gy, gz, wx, wy) : hp.sampleDark(gx, gy, gz)), hairMat);
      brush.ellipsoidM(0, chinY - 0.014, -0.096 * sXZ, 0.022 * sXZ, 0.010, 0.022 * sXZ, beadTurquoise, 'glaze_gem');
      brush.ellipsoidM(0, chinY - 0.092, -0.116 * sXZ, 0.019 * sXZ, 0.009, 0.019 * sXZ, brassHex, 'brass_metal');
    }
  } else if (kind === 'short_crop') {
    if (showCrown) {
      brush.polyCapsuleM([
        { x: -0.028 * sXZ, y: yAt(0.97), z: 0.036 * sXZ, r: 0.022 * sXZ },
        { x: 0.018 * sXZ, y: yAt(1.02), z: -0.010 * sXZ, r: 0.021 * sXZ },
        { x: 0.032 * sXZ, y: yAt(0.96), z: -0.068 * sXZ, r: 0.017 * sXZ },
      ], hp.sampleLight, hairMat);
    }
  } else if (kind === 'high_ponytail') {
    if (showCrown && showRearExt) {
      // Brass hair tie + sweeping high warrior ponytail
      brush.ellipsoidM(0, yAt(0.88), -0.108 * sXZ, 0.026 * sXZ, 0.018, 0.024 * sXZ, brassHex, 'brass_metal');
      brush.polyCapsuleM([
        { x: 0, y: yAt(0.88), z: -0.104 * sXZ, r: 0.028 * sXZ },
        { x: 0, y: yAt(0.96), z: -0.142 * sXZ, r: 0.026 * sXZ },
        { x: 0, y: yAt(0.72), z: -0.162 * sXZ, r: 0.024 * sXZ },
        { x: 0, y: yAt(0.32), z: -0.158 * sXZ, r: 0.020 * sXZ },
        { x: 0, y: chinY - 0.060, z: -0.152 * sXZ, r: 0.015 * sXZ },
      ], hairColFn, hairMat);
    } else if (showRearExt) {
      // Under-hat / under-helmet lower tucked tail emerging beneath brim
      brush.polyCapsuleM([
        { x: 0, y: yAt(0.24), z: -0.094 * sXZ, r: 0.024 * sXZ },
        { x: 0, y: chinY - 0.055, z: -0.122 * sXZ, r: 0.018 * sXZ },
        { x: 0, y: chinY - 0.115, z: -0.132 * sXZ, r: 0.014 * sXZ },
      ], hairColFn, hairMat);
    }
  } else if (kind === 'shoulder_waves') {
    // Flowing layered waves cascading down occiput & sides
    for (const xOff of [-0.068, -0.024, 0.024, 0.068]) {
      brush.polyCapsuleM([
        { x: xOff * sXZ, y: yAt(0.56), z: -0.088 * sXZ, r: 0.024 * sXZ },
        { x: (xOff * 1.12) * sXZ, y: yAt(0.22), z: -0.104 * sXZ, r: 0.022 * sXZ },
        { x: (xOff * 1.05) * sXZ, y: chinY - 0.048, z: -0.114 * sXZ, r: 0.018 * sXZ },
      ], hairColFn, hairMat);
    }
  } else if (kind === 'topknot_bun') {
    if (showCrown) {
      // Sculpted crown bun + horizontal brass hairpin cleanly connected to bun
      brush.ellipsoidM(0, yAt(1.12), -0.024 * sXZ, 0.044 * sXZ, 0.038, 0.044 * sXZ, hairColFn, hairMat);
      brush.ellipsoidM(0, yAt(1.01), -0.024 * sXZ, 0.040 * sXZ, 0.014, 0.040 * sXZ, brassHex, 'brass_metal');
      brush.capsuleM([-0.066 * sXZ, yAt(1.12), -0.024 * sXZ], [0.066 * sXZ, yAt(1.12), -0.024 * sXZ], 0.008, 0.008, brassHex, 'brass_metal');
    }
  } else if (kind === 'twin_braids') {
    if (showRearExt) {
      for (const sgn of [-1, 1]) {
        brush.polyCapsuleM([
          { x: sgn * 0.056 * sXZ, y: yAt(0.32), z: -0.082 * sXZ, r: 0.021 * sXZ },
          { x: sgn * 0.068 * sXZ, y: chinY - 0.012, z: -0.096 * sXZ, r: 0.018 * sXZ },
          { x: sgn * 0.062 * sXZ, y: chinY - 0.084, z: -0.108 * sXZ, r: 0.015 * sXZ },
          { x: sgn * 0.054 * sXZ, y: chinY - 0.145, z: -0.116 * sXZ, r: 0.012 * sXZ },
        ], hairColFn, hairMat);
        brush.ellipsoidM(sgn * 0.062 * sXZ, chinY - 0.084, -0.108 * sXZ, 0.018 * sXZ, 0.009, 0.018 * sXZ, brassHex, 'brass_metal');
      }
    }
  }

  return deepFreeze({
    entryId: preset.hairstyleId,
    componentType: 'hair',
    hairstyleId: preset.hairstyleId,
    anchorId: preset.anchorId,
    mountSlot: preset.mountSlot,
    scalpBoundary: { ...preset.scalpBoundary },
    hairVariants: [...preset.hairVariants],
    hiddenRegionsUnderHat: [...preset.hiddenRegionsUnderHat],
    browClearanceMinYM: Math.round(yAt(0.675) * 10000) / 10000,
    coexistenceState: coexistence,
    mutatesRecipeHairstyleIdOnHatEquip: false,
    paletteSlots: [...preset.paletteSlots],
  });
}

/**
 * Builds a standalone padded `0.010 m` hair grid (`>= 4v` padding on all 6 faces,
 * 1 connected component, zero waffle/checkerboard) directly testable by
 * `checkModularComponentStandard({ componentType: 'hair', ... })`.
 */
export function buildStandaloneHairComponent(options = {}) {
  const vs = options.voxelSizeMeters ?? VOXEL_SIZE_METERS;
  const grid = new VoxelCraftGrid(44, 62, 46, {
    voxelSizeMeters: vs,
    materialKeys: [...HEAD_MATERIAL_KEYS],
  });
  const cx = 22;
  const cz = 24;
  const chinY = 0.24; // leaves >= 4v padding even for long rear braids dropping 0.19m below chin!
  const shiftedLandmarks = {
    ...STANDARD_HUMANOID_LANDMARKS,
    chinY,
    eyeCenterY: chinY + 0.110,
    headCrownY: chinY + 0.240,
    hairCrownY: chinY + 0.270,
    faceFrontZ: 0.100,
  };
  const brush = createComponentBrush(grid, cx, cz, vs);
  const meta = sculptHairstyleComponent(brush, {
    ...options,
    landmarks: shiftedLandmarks,
    materialKey: 'fur',
  });

  return {
    grid,
    cx,
    cz,
    meta,
    toStandardCheckSubject() {
      return {
        entryId: meta.hairstyleId,
        componentType: 'hair',
        anchorId: meta.anchorId,
        scalpBoundary: meta.scalpBoundary,
        hairVariants: meta.hairVariants,
        hiddenRegionsUnderHat: meta.hiddenRegionsUnderHat,
        mutatesRecipeHairstyleIdOnHatEquip: false,
        paletteSlots: meta.paletteSlots,
        grid,
      };
    },
  };
}

// ============================================================================
// 2. EYEBROW MODULE (Bound to brow.L/R, Strict adjacent_dy_le_1, reliefZ <= 2)
// ============================================================================

/**
 * Computes combined brow column Y offsets respecting `|dy[i] - dy[i-1]| <= 1`.
 */
export function computeQuantizedBrowColumns(preset, side, tiltDeg = 0) {
  const widthV = preset.widthV ?? 5;
  const baseDy = Array.isArray(preset.baseShapeDy) && preset.baseShapeDy.length === widthV
    ? [...preset.baseShapeDy]
    : new Array(widthV).fill(0);
  const exprDy = computeBrowColumnOffsetsV(widthV, side, tiltDeg);
  const out = new Array(widthV);
  for (let i = 0; i < widthV; i += 1) {
    out[i] = clamp(baseDy[i] + exprDy[i], -1, 1);
  }
  for (let i = 1; i < widthV; i += 1) {
    const diff = out[i] - out[i - 1];
    if (diff > 1) out[i] = out[i - 1] + 1;
    else if (diff < -1) out[i] = out[i - 1] - 1;
  }
  return out;
}

export function sculptEyebrowComponent(brush, options = {}) {
  const preset = getEyebrowPreset(options.eyebrowId ?? 'straight_02');
  if (!preset) return null;

  const { vs } = brush;
  const fm = options.faceMetrics || makeDefaultFaceMetrics(options.landmarks, vs);
  const browHex = normalizeHexNumber(options.eyebrowColorHex ?? options.palette?.browHex, 0x1e1612);
  const browMat = options.materialKey || 'fur';
  const reliefZ = clamp(preset.reliefZ ?? 0, 0, 2);
  const thicknessV = clamp(preset.thicknessV ?? 1, 1, 2);
  const widthV = clamp(preset.widthV ?? 5, 3, 6);
  const bridgeHalf = fm.bridgeHalf ?? 2;

  const exprBrows = options.expressionState?.brows || {
    L: { raiseV: 0, tiltDeg: 0 },
    R: { raiseV: 0, tiltDeg: 0 },
  };
  const restRaise = preset.restOffset?.raiseV ?? 0;
  const restTilt = preset.restOffset?.tiltDeg ?? 0;

  let maxObservedDy = 0;
  const columnOffsetsBySide = {};

  for (const [side, sgn] of [['L', -1], ['R', 1]]) {
    const bx0 = sgn < 0 ? -(bridgeHalf + widthV - 1) : bridgeHalf;
    const raiseV = clamp(Math.round((exprBrows[side]?.raiseV ?? 0) + restRaise), -1, 1);
    const tiltDeg = clamp((exprBrows[side]?.tiltDeg ?? 0) + restTilt, -18, 18);
    const cols = computeQuantizedBrowColumns(preset, side, tiltDeg);
    columnOffsetsBySide[side] = cols;

    for (let i = 1; i < cols.length; i += 1) {
      maxObservedDy = Math.max(maxObservedDy, Math.abs(cols[i] - cols[i - 1]));
    }

    const baseY = fm.browBaseY + raiseV;
    for (let ix = 0; ix < widthV; ix += 1) {
      const gx = bx0 + ix;
      const gy = baseY + cols[ix];
      // Root cleanly at fzV - 1 into forehead skin and protrude to fzV + reliefZ
      brush.boxV(gx, gy, fm.fzV - 1, gx, gy + thicknessV - 1, fm.fzV + reliefZ, browHex, browMat);
    }
  }

  return deepFreeze({
    entryId: preset.eyebrowId,
    componentType: 'eyebrow',
    eyebrowId: preset.eyebrowId,
    anchorBones: [...preset.anchorBones],
    quantizeConnectivity: preset.quantizeConnectivity,
    widthV,
    thicknessV,
    reliefZ,
    maxAdjacentDy: maxObservedDy,
    columnOffsets: columnOffsetsBySide,
    paletteSlots: [...preset.paletteSlots],
  });
}

export function buildStandaloneEyebrowComponent(options = {}) {
  const vs = options.voxelSizeMeters ?? VOXEL_SIZE_METERS;
  const grid = new VoxelCraftGrid(24, 14, 16, {
    voxelSizeMeters: vs,
    materialKeys: [...HEAD_MATERIAL_KEYS],
  });
  const cx = 12;
  const cz = 6;
  const fm = {
    browBaseY: 7,
    fzV: 2,
    bridgeHalf: 2,
  };
  const brush = createComponentBrush(grid, cx, cz, vs);
  const meta = sculptEyebrowComponent(brush, { ...options, faceMetrics: fm });
  return {
    grid,
    cx,
    cz,
    meta,
    toStandardCheckSubject() {
      return {
        entryId: meta.eyebrowId,
        componentType: 'eyebrow',
        anchorBones: meta.anchorBones,
        quantizeConnectivity: meta.quantizeConnectivity,
        maxAdjacentDy: meta.maxAdjacentDy,
        reliefZ: meta.reliefZ,
        paletteSlots: meta.paletteSlots,
        grid,
      };
    },
  };
}

// ============================================================================
// 3. BEARD / FACIAL HAIR MODULE (head.beard, Dual head/jaw Weights, Clear Mouth)
// ============================================================================

export function sculptBeardComponent(brush, options = {}) {
  const preset = getBeardPreset(options.beardId);
  if (!preset) return null;

  const { vs } = brush;
  const fm = options.faceMetrics || makeDefaultFaceMetrics(options.landmarks, vs);
  const beardHex = normalizeHexNumber(
    options.beardColorHex ?? options.hairColorHex ?? options.palette?.hairBaseHex,
    0x201916
  );
  const hp = makeSmoothHairPainter(beardHex, vs);
  const brassHex = normalizeHexNumber(options.brassHex ?? options.palette?.brassHex, 0xdfa840);
  const mat = options.materialKey || 'fur';
  const sXZ = fm.headXZScale;
  const chinY = fm.chinY;
  const mouthY = fm.mouthY;
  const fzV = fm.fzV;

  // Strictly preserve the mouth expression plate window (gx in -2..2, gy in mouthY-1..mouthY)
  const isMouthWindow = (gx, gy, gz) =>
    Math.abs(gx) <= 2 && gy >= mouthY - 1 && gy <= mouthY && gz >= fzV - 1;

  const beardCol = (gx, gy, gz, wx, wy) => hp.sampleLock(gx, gy, gz, wx, wy);
  const kind = preset.styleKind;

  // Upper mustache bridge cleanly above mouth window (mouthY + 1)
  if (kind !== 'stubble_shadow') {
    for (let gx = -3; gx <= 3; gx += 1) {
      const yOff = Math.abs(gx) === 3 ? -1 : 0;
      const gy = mouthY + 1 + yOff;
      if (!isMouthWindow(gx, gy, fzV)) {
        brush.boxV(gx, gy, fzV - 1, gx, gy, fzV + 1, beardCol, mat);
      }
    }
  }

  if (kind === 'stubble_shadow') {
    // Close-cropped 1v-flush jaw & chin trim anchored cleanly into lower jaw
    brush.loftYM(
      chinY - 0.004,
      (mouthY - 1) * vs,
      (_yM, t) => [0, 0.018 * sXZ, (0.056 + t * 0.032) * sXZ, (0.082 + t * 0.020) * sXZ, 0.024 * sXZ, 2.5, 2.1],
      hp.sampleDark,
      mat,
      (gx, gy, gz, _wx, _wy, wz) => wz > 0.022 * sXZ && !isMouthWindow(gx, gy, gz)
    );
  } else if (kind === 'mustache_goatee') {
    // Tapered Steppe nomad mustache tips + sculpted chin goatee
    for (const sgn of [-1, 1]) {
      brush.capsuleM(
        [sgn * 0.025 * sXZ, (mouthY + 1) * vs, (fzV + 0.4) * vs],
        [sgn * 0.048 * sXZ, (mouthY - 2) * vs, (fzV - 0.6) * vs],
        0.011 * sXZ,
        0.008 * sXZ,
        beardCol,
        mat
      );
    }
    brush.ellipsoidM(0, chinY - 0.004, (fzV - 1.2) * vs, 0.032 * sXZ, 0.024, 0.024 * sXZ, beardCol, mat, 2.2, (gx, gy, gz) => !isMouthWindow(gx, gy, gz));
  } else if (kind === 'short_trimmed') {
    // Sculpted jaw & chin boxed beard connecting smoothly to upper mustache sides
    brush.loftYM(
      chinY - preset.dropBelowChinM,
      (mouthY + 1) * vs,
      (_yM, t) => {
        const rx = (0.056 + smoothstep(0, 1, t) * 0.040) * sXZ;
        const rzF = (0.084 + t * 0.022) * sXZ;
        return [0, 0.012 * sXZ, rx, rzF, 0.036 * sXZ, 2.6, 2.1];
      },
      beardCol,
      mat,
      (gx, gy, gz, _wx, _wy, wz) => wz > 0.008 * sXZ && !isMouthWindow(gx, gy, gz)
    );
  } else if (kind === 'full_ranger') {
    brush.loftYM(
      chinY - preset.dropBelowChinM,
      (mouthY + 2) * vs,
      (_yM, t) => {
        const taper = smoothstep(0, 0.35, t);
        const rx = (0.048 + taper * 0.052) * sXZ;
        const rzF = (0.088 + taper * 0.024) * sXZ;
        return [0, 0.014 * sXZ, rx, rzF, 0.042 * sXZ, 2.5, 2.1];
      },
      beardCol,
      mat,
      (gx, gy, gz, _wx, _wy, wz) => wz > 0.002 * sXZ && !isMouthWindow(gx, gy, gz)
    );
  } else if (kind === 'dwarf_braided') {
    // Iconic hearth-dwarf full upper beard + dual tapered braided front plaits with brass cuffs
    brush.loftYM(
      chinY - 0.022,
      (mouthY + 2) * vs,
      (_yM, t) => {
        const rx = (0.052 + smoothstep(0, 1, t) * 0.044) * sXZ;
        const rzF = (0.098 + t * 0.016) * sXZ;
        return [0, 0.014 * sXZ, rx, rzF, 0.040 * sXZ, 2.5, 2.1];
      },
      beardCol,
      mat,
      (gx, gy, gz, _wx, _wy, wz) => wz > 0.005 * sXZ && !isMouthWindow(gx, gy, gz)
    );
    for (const sgn of [-1, 1]) {
      brush.polyCapsuleM([
        { x: sgn * 0.028 * sXZ, y: chinY - 0.014, z: (fzV - 0.5) * vs, r: 0.020 * sXZ },
        { x: sgn * 0.030 * sXZ, y: chinY - 0.048, z: (fzV + 0.4) * vs, r: 0.018 * sXZ },
        { x: sgn * 0.026 * sXZ, y: chinY - preset.dropBelowChinM, z: (fzV + 0.6) * vs, r: 0.013 * sXZ },
      ], beardCol, mat);
      brush.ellipsoidM(sgn * 0.030 * sXZ, chinY - 0.052, (fzV + 0.4) * vs, 0.020 * sXZ, 0.009, 0.020 * sXZ, brassHex, 'brass_metal');
    }
  }

  return deepFreeze({
    entryId: preset.beardId,
    componentType: 'beard',
    beardId: preset.beardId,
    anchorId: preset.anchorId,
    jawWeightBinding: { ...preset.jawWeightBinding },
    preserveMustacheWindow: true,
    paletteSlots: [...preset.paletteSlots],
  });
}

export function buildStandaloneBeardComponent(options = {}) {
  const vs = options.voxelSizeMeters ?? VOXEL_SIZE_METERS;
  const grid = new VoxelCraftGrid(32, 28, 28, {
    voxelSizeMeters: vs,
    materialKeys: [...HEAD_MATERIAL_KEYS],
  });
  const cx = 16;
  const cz = 12;
  const chinY = 0.12;
  const fm = {
    chinY,
    headH: 0.24,
    headXZScale: 1.0,
    mouthY: Math.round((chinY + 0.042) / vs),
    fzV: 10,
  };
  const brush = createComponentBrush(grid, cx, cz, vs);
  const meta = sculptBeardComponent(brush, {
    beardId: 'short_trimmed_01',
    ...options,
    faceMetrics: fm,
    materialKey: 'fur',
  });
  return {
    grid,
    cx,
    cz,
    meta,
    toStandardCheckSubject() {
      return {
        entryId: meta.beardId,
        componentType: 'beard',
        anchorId: meta.anchorId,
        jawWeightBinding: meta.jawWeightBinding,
        preserveMustacheWindow: meta.preserveMustacheWindow,
        paletteSlots: meta.paletteSlots,
        grid,
      };
    },
  };
}

// ============================================================================
// 4. EAR & HORN RACIAL ATTACHMENTS (All 8 Species Types)
// ============================================================================

export function sculptEarHornComponent(brush, options = {}) {
  const preset = getEarHornPreset(options.earHornAttachmentId ?? options.attachmentId);
  if (!preset) return null;

  const { vs } = brush;
  const fm = options.faceMetrics || makeDefaultFaceMetrics(options.landmarks, vs);
  const sXZ = fm.headXZScale;
  const skinBaseHex = normalizeHexNumber(options.skinToneHex ?? options.palette?.skinBaseHex, 0xdca57c);
  const skinWarmHex = normalizeHexNumber(options.skinWarmHex ?? options.palette?.skinWarmHex, scaleLinearHex(skinBaseHex, 0.80));
  const skinUnderHex = normalizeHexNumber(options.skinUnderHex ?? options.palette?.skinUnderHex, scaleLinearHex(skinBaseHex, 0.60));
  const hairBaseHex = normalizeHexNumber(options.hairColorHex ?? options.palette?.hairBaseHex, 0x201916);
  const hairLightHex = normalizeHexNumber(scaleLinearHex(hairBaseHex, 1.75), 0x4b3b2f);
  const hornBaseHex = normalizeHexNumber(options.hornColorHex, blendLinearHex(skinUnderHex, 0x2c221e, 0.65));
  const hornTipHex = scaleLinearHex(hornBaseHex, 0.62);
  const tuskHex = 0xe8e0cf;

  const kind = preset.styleKind;
  const earX = fm.earX ?? (0.098 * sXZ);
  const earY = fm.earY ?? (fm.chinY + 0.425 * fm.headH);

  if (kind === 'human_ear') {
    for (const sgn of [-1, 1]) {
      brush.ellipsoidM(sgn * earX, earY, -0.010 * sXZ, 0.015 * sXZ, 0.028, 0.018 * sXZ, skinWarmHex, 'skin_living');
      brush.ellipsoidM(sgn * (earX + 0.004 * sXZ), earY, -0.006 * sXZ, 0.008 * sXZ, 0.015, 0.008 * sXZ, skinUnderHex, 'skin_living');
    }
  } else if (kind === 'elf_pointed') {
    for (const sgn of [-1, 1]) {
      brush.polyCapsuleM([
        { x: sgn * (earX - 0.010 * sXZ), y: earY - 0.004, z: -0.008 * sXZ, r: 0.016 * sXZ },
        { x: sgn * (earX + 0.024 * sXZ), y: earY + 0.008, z: -0.024 * sXZ, r: 0.013 * sXZ },
        { x: sgn * (earX + 0.056 * sXZ), y: earY + 0.022, z: -0.044 * sXZ, r: 0.008 * sXZ },
      ], skinBaseHex, 'skin_living');
      brush.ellipsoidM(sgn * (earX + 0.005 * sXZ), earY, -0.012 * sXZ, 0.009 * sXZ, 0.013, 0.008 * sXZ, skinWarmHex, 'skin_living');
    }
  } else if (kind === 'dwarf_sturdy') {
    for (const sgn of [-1, 1]) {
      brush.ellipsoidM(sgn * earX, earY - 0.004, -0.010 * sXZ, 0.020 * sXZ, 0.032, 0.022 * sXZ, skinWarmHex, 'skin_living');
      brush.ellipsoidM(sgn * (earX + 0.006 * sXZ), earY - 0.004, -0.006 * sXZ, 0.010 * sXZ, 0.018, 0.010 * sXZ, skinUnderHex, 'skin_living');
    }
  } else if (kind === 'orc_tusk_ear') {
    for (const sgn of [-1, 1]) {
      // Sturdy pointed orc ears
      brush.polyCapsuleM([
        { x: sgn * (earX - 0.010 * sXZ), y: earY, z: -0.008 * sXZ, r: 0.017 * sXZ },
        { x: sgn * (earX + 0.020 * sXZ), y: earY + 0.006, z: -0.018 * sXZ, r: 0.014 * sXZ },
        { x: sgn * (earX + 0.040 * sXZ), y: earY + 0.016, z: -0.028 * sXZ, r: 0.009 * sXZ },
      ], skinWarmHex, 'skin_living');
      // Bilateral upturned ivory lower-jaw tusks (rooted solidly into jaw!)
      if (!options.standalonePairOnly) {
        const tuskX = sgn * 2;
        brush.boxV(tuskX, fm.mouthY - 2, fm.fzV - 1, tuskX, fm.mouthY + 1, fm.fzV + 1, tuskHex, 'bone_horn');
        brush.setV(tuskX, fm.mouthY + 2, fm.fzV + 1, tuskHex, 'bone_horn');
      }
    }
  } else if (kind === 'tiefling_horn') {
    const hX = fm.hornX ?? (0.066 * sXZ);
    const hY = fm.hornY ?? (fm.chinY + 0.86 * fm.headH);
    for (const sgn of [-1, 1]) {
      // Root firmly inside upper frontal cranium so assembled head stays 1 connected component
      brush.polyCapsuleM([
        { x: sgn * (hX - 0.012 * sXZ), y: hY - 0.018, z: 0.026 * sXZ, r: 0.020 * sXZ },
        { x: sgn * (hX + 0.014 * sXZ), y: hY + 0.018, z: 0.020 * sXZ, r: 0.018 * sXZ },
        { x: sgn * (hX + 0.036 * sXZ), y: hY + 0.050, z: -0.016 * sXZ, r: 0.014 * sXZ },
        { x: sgn * (hX + 0.044 * sXZ), y: hY + 0.068, z: -0.064 * sXZ, r: 0.010 * sXZ },
        { x: sgn * (hX + 0.032 * sXZ), y: hY + 0.088, z: -0.098 * sXZ, r: 0.007 * sXZ },
      ], (_gx, gy) => (gy % 2 === 0 ? hornBaseHex : hornTipHex), 'bone_horn');
    }
    const coexistEarId = options.coexistEarId ?? options.secondaryEarHornAttachmentId ?? null;
    if (coexistEarId === 'elf_pointed_01') {
      for (const sgn of [-1, 1]) {
        brush.polyCapsuleM([
          { x: sgn * (earX - 0.010 * sXZ), y: earY - 0.004, z: -0.008 * sXZ, r: 0.016 * sXZ },
          { x: sgn * (earX + 0.024 * sXZ), y: earY + 0.008, z: -0.024 * sXZ, r: 0.013 * sXZ },
          { x: sgn * (earX + 0.056 * sXZ), y: earY + 0.022, z: -0.044 * sXZ, r: 0.008 * sXZ },
        ], skinBaseHex, 'skin_living');
        brush.ellipsoidM(sgn * (earX + 0.005 * sXZ), earY, -0.012 * sXZ, 0.009 * sXZ, 0.013, 0.008 * sXZ, skinWarmHex, 'skin_living');
      }
    }
  } else if (kind === 'draconic_horn') {
    const hX = fm.hornX ?? (0.066 * sXZ);
    const hY = fm.hornY ?? (fm.chinY + 0.84 * fm.headH);
    for (const sgn of [-1, 1]) {
      // Swept heavy draconic crest horns + secondary lower cheek-crest ridge
      brush.polyCapsuleM([
        { x: sgn * (hX - 0.010 * sXZ), y: hY - 0.020, z: 0.010 * sXZ, r: 0.022 * sXZ },
        { x: sgn * (hX + 0.022 * sXZ), y: hY + 0.006, z: -0.036 * sXZ, r: 0.019 * sXZ },
        { x: sgn * (hX + 0.038 * sXZ), y: hY + 0.024, z: -0.094 * sXZ, r: 0.014 * sXZ },
        { x: sgn * (hX + 0.046 * sXZ), y: hY + 0.036, z: -0.140 * sXZ, r: 0.009 * sXZ },
      ], hornBaseHex, 'bone_horn');
      brush.capsuleM(
        [sgn * (hX + 0.010 * sXZ), hY - 0.038, -0.018 * sXZ],
        [sgn * (hX + 0.034 * sXZ), hY - 0.026, -0.084 * sXZ],
        0.013 * sXZ,
        0.008 * sXZ,
        hornTipHex,
        'bone_horn'
      );
    }
  } else if (kind === 'cat_ear') {
    const topY = fm.crownY - 0.026;
    for (const sgn of [-1, 1]) {
      brush.polyCapsuleM([
        { x: sgn * 0.056 * sXZ, y: topY - 0.014, z: 0.006 * sXZ, r: 0.024 * sXZ },
        { x: sgn * 0.072 * sXZ, y: topY + 0.022, z: 0.004 * sXZ, r: 0.017 * sXZ },
        { x: sgn * 0.082 * sXZ, y: topY + 0.052, z: -0.002 * sXZ, r: 0.009 * sXZ },
      ], hairBaseHex, 'fur');
      // Soft inner pinna
      brush.capsuleM(
        [sgn * 0.064 * sXZ, topY + 0.002, 0.018 * sXZ],
        [sgn * 0.074 * sXZ, topY + 0.034, 0.012 * sXZ],
        0.010 * sXZ,
        0.006 * sXZ,
        skinWarmHex,
        'skin_living'
      );
    }
  } else if (kind === 'fox_ear') {
    const topY = fm.crownY - 0.024;
    for (const sgn of [-1, 1]) {
      brush.polyCapsuleM([
        { x: sgn * 0.052 * sXZ, y: topY - 0.014, z: 0.004 * sXZ, r: 0.025 * sXZ },
        { x: sgn * 0.072 * sXZ, y: topY + 0.034, z: -0.002 * sXZ, r: 0.018 * sXZ },
        { x: sgn * 0.086 * sXZ, y: topY + 0.080, z: -0.010 * sXZ, r: 0.008 * sXZ },
      ], (_gx, _gy, _gz, _wx, wy) => (wy > topY + 0.056 ? 0x1a1514 : hairBaseHex), 'fur');
      brush.capsuleM(
        [sgn * 0.062 * sXZ, topY + 0.004, 0.018 * sXZ],
        [sgn * 0.076 * sXZ, topY + 0.052, 0.008 * sXZ],
        0.011 * sXZ,
        0.006 * sXZ,
        hairLightHex,
        'fur'
      );
    }
  }

  return deepFreeze({
    entryId: preset.attachmentId,
    componentType: 'ear_horn',
    attachmentId: preset.attachmentId,
    kind: preset.kind,
    anchors: [...preset.anchors],
    speciesTopology: preset.speciesTopology,
    accommodationTags: [...preset.accommodationTags],
    paletteSlots: [...preset.paletteSlots],
  });
}

export function buildStandaloneEarHornComponent(options = {}) {
  const vs = options.voxelSizeMeters ?? VOXEL_SIZE_METERS;
  const grid = new VoxelCraftGrid(44, 34, 38, {
    voxelSizeMeters: vs,
    materialKeys: [...HEAD_MATERIAL_KEYS],
  });
  const cx = 22;
  const cz = 22;
  const chinY = 0.04;
  const fm = {
    chinY,
    crownY: chinY + 0.20,
    headH: 0.24,
    headXZScale: 1.0,
    earX: 0.098,
    earY: chinY + 0.10,
    hornX: 0.066,
    hornY: chinY + 0.16,
    mouthY: 8,
    fzV: 10,
  };
  const brush = createComponentBrush(grid, cx, cz, vs);
  const meta = sculptEarHornComponent(brush, {
    earHornAttachmentId: 'elf_pointed_01',
    ...options,
    faceMetrics: fm,
    standalonePairOnly: true,
  });
  return {
    grid,
    cx,
    cz,
    meta,
    toStandardCheckSubject() {
      return {
        entryId: meta.attachmentId,
        componentType: 'ear_horn',
        anchors: meta.anchors,
        kind: meta.kind,
        speciesTopology: meta.speciesTopology,
        accommodationTags: meta.accommodationTags,
        paletteSlots: meta.paletteSlots,
        grid,
      };
    },
  };
}

// ============================================================================
// 5. TATTOO & SCAR SURFACE MARK OVERLAYS (Zero Head Mesh Replacement)
// ============================================================================

/**
 * Applies a surface mark (scar, tattoo, warpaint, freckle) strictly as a semantic surface
 * paint overlay onto ALREADY-SOLID exterior `skin_living` voxels. Never adds or removes
 * geometry and never replaces the head mesh.
 */
export function applySurfaceMarkOverlay(brush, options = {}) {
  const preset = getTattooScarPreset(options.tattooScarId ?? options.markId);
  if (!preset) return null;

  const { grid, cx, cz, vs } = brush;
  const fm = options.faceMetrics || makeDefaultFaceMetrics(options.landmarks, vs);
  const skinMatId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const markHex = normalizeHexNumber(options.markColorHex ?? preset.defaultColorHex, 0xb47c6a);
  const blendAlpha = preset.kind === 'scar' ? 0.62 : preset.kind === 'freckle' ? 0.45 : 0.78;

  const paintSurfaceVoxel = (gx, gy, zSearchStart = fm.fzV + 1, zSearchEnd = fm.fzV - 3) => {
    const ix = Math.round(cx + gx);
    const iy = Math.round(gy);
    for (let gz = zSearchStart; gz >= zSearchEnd; gz -= 1) {
      const iz = Math.round(cz + gz);
      if (!grid.inBounds(ix, iy, iz)) continue;
      const cell = grid.get(ix, iy, iz);
      if (cell === 0) continue;
      const matId = (cell >>> 24) & 0xff;
      if (matId !== skinMatId) return false; // Never paint over eye_cornea, eyelid_skin, or hair!
      const existingRgb = cell & 0x00ffffff;
      const blended = lerpColorHex(existingRgb, markHex, blendAlpha);
      grid.set(ix, iy, iz, blended, 'skin_living');
      return true;
    }
    return false;
  };

  let voxelsTinted = 0;
  const pKind = preset.patternKind;
  if (pKind === 'diagonal_cheek_scar_L') {
    for (let k = 0; k < 5; k += 1) {
      if (paintSurfaceVoxel(-6 + k, fm.yBot - 2 - k)) voxelsTinted += 1;
    }
  } else if (pKind === 'brow_slash_R') {
    for (let dy = -3; dy <= 3; dy += 1) {
      const gy = fm.yTop + dy;
      if (gy === fm.yTop || gy === fm.yBot) continue; // skip recessed eye socket
      if (paintSurfaceVoxel(4, gy)) voxelsTinted += 1;
    }
  } else if (pKind === 'steppe_chevron_R') {
    const pts = [[4, fm.yBot - 3], [5, fm.yBot - 2], [6, fm.yBot - 3], [5, fm.yBot - 4], [6, fm.yBot - 5]];
    for (const [gx, gy] of pts) {
      if (paintSurfaceVoxel(gx, gy)) voxelsTinted += 1;
    }
  } else if (pKind === 'forehead_diamond') {
    const cy = fm.browBaseY + 2;
    const pts = [[0, cy + 1], [-1, cy], [0, cy], [1, cy], [0, cy - 1]];
    for (const [gx, gy] of pts) {
      if (paintSurfaceVoxel(gx, gy)) voxelsTinted += 1;
    }
  } else if (pKind === 'bilateral_cheek_stripes') {
    for (const sgn of [-1, 1]) {
      for (let dx = 4; dx <= 7; dx += 1) {
        if (paintSurfaceVoxel(sgn * dx, fm.yBot - 2)) voxelsTinted += 1;
        if (paintSurfaceVoxel(sgn * dx, fm.yBot - 4)) voxelsTinted += 1;
      }
    }
  } else if (pKind === 'nose_cheek_freckles') {
    const pts = [[-4, fm.yBot - 2], [-3, fm.yBot - 3], [-2, fm.yBot - 2], [2, fm.yBot - 2], [3, fm.yBot - 3], [4, fm.yBot - 2]];
    for (const [gx, gy] of pts) {
      if (paintSurfaceVoxel(gx, gy)) voxelsTinted += 1;
    }
  }

  return deepFreeze({
    entryId: preset.markId,
    componentType: 'tattoo_scar',
    markId: preset.markId,
    anchorId: preset.anchorId,
    kind: preset.kind,
    colorId: preset.colorId,
    surfaceMaskMode: preset.surfaceMaskMode,
    forbidHeadMeshReplacement: true,
    voxelsTinted,
    paletteSlots: [...preset.paletteSlots],
  });
}

export function createSurfaceMarkDescriptor(markId) {
  const preset = getTattooScarPreset(markId);
  if (!preset) return null;
  return deepFreeze({
    entryId: preset.markId,
    componentType: 'tattoo_scar',
    anchorId: preset.anchorId,
    kind: preset.kind,
    colorId: preset.colorId,
    surfaceMaskMode: preset.surfaceMaskMode,
    forbidHeadMeshReplacement: true,
    paletteSlots: [...preset.paletteSlots],
  });
}
