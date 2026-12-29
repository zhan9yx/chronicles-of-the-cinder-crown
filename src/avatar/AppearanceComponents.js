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
import { HEAD_MATERIAL_KEYS, resolveFaceStyle } from './HeadModule.js';
import {
  OPTION3_HAIR_COLORS_16,
  OPTION3_IRIS_COLORS_16,
  OPTION3_LIP_COLORS_12,
  deriveHarmonizedFacialColors,
  getOption3HairColor,
  getOption3IrisColor,
  getOption3LipColor,
} from './AppearancePalette.js';
import {
  OPTION3_EXPRESSION_IDS_12,
  OPTION3_EXPRESSION_PRESETS_12,
  resolveOption3ExpressionPreset,
} from './raceFacialExpressionData.js';

export const HAIRSTYLE_IDS = Object.freeze(Object.keys(faceProfilesData.hairstyles));
export const EYEBROW_IDS = Object.freeze(Object.keys(faceProfilesData.eyebrows));
export const BEARD_IDS = Object.freeze(Object.keys(faceProfilesData.beards));
export const EAR_HORN_ATTACHMENT_IDS = Object.freeze(Object.keys(faceProfilesData.earHornAttachments));
export const TATTOO_SCAR_IDS = Object.freeze(Object.keys(faceProfilesData.tattooScars));
export const FACE_ACCESSORY_IDS = Object.freeze(Object.keys(faceProfilesData.faceAccessories));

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

export function getFaceAccessoryPreset(accessoryId = null) {
  if (accessoryId === null || accessoryId === undefined) return null;
  if (Object.prototype.hasOwnProperty.call(faceProfilesData.faceAccessories, accessoryId)) {
    return faceProfilesData.faceAccessories[accessoryId];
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
function isPlanarNoirStyle(options, fm) {
  if (options?.faceStyle) return resolveFaceStyle(options.faceStyle) === 'planar_noir';
  return fm?.faceStyle === 'planar_noir';
}

function drawPlanarTubeBlocks(brush, pts, radV, colFn, mat = 'bone_horn') {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(4, Math.ceil(dist * 2.2));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const u = (i + t) / (pts.length - 1);
      const px = a[0] + (b[0] - a[0]) * t;
      const py = a[1] + (b[1] - a[1]) * t;
      const pz = a[2] + (b[2] - a[2]) * t;
      const r = typeof radV === 'function' ? radV(u) : radV;
      const col = typeof colFn === 'function' ? colFn(u) : colFn;
      const ri = Math.max(0, Math.floor(r));
      brush.boxV(
        Math.round(px) - ri,
        Math.round(py) - ri,
        Math.round(pz) - ri,
        Math.round(px) + ri,
        Math.round(py) + ri,
        Math.round(pz) + ri,
        col,
        mat
      );
    }
  }
}

function sculptPlanarNoirHairstyleComponent(brush, preset, fm, options = {}) {
  const { vs } = brush;
  const chinV = Math.round(fm.chinY / vs);
  const hw = fm.planarHalfW ?? 9;
  const fzV = fm.fzV ?? 9;
  const bz = fm.planarBackZ ?? -7;
  const crownV = fm.planarCrownV ?? (chinV + 18);
  const browBaseY = fm.browBaseY ?? (chinV + 13);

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
  const hairBase = normalizeHexNumber(options.hairColorHex ?? options.palette?.hairBaseHex, 0x4b3324);
  const hairHi = normalizeHexNumber(scaleLinearHex(hairBase, 1.38), 0x6b4b36);
  const hairDark = normalizeHexNumber(scaleLinearHex(hairBase, 0.72), 0x322117);
  const beadTurquoise = normalizeHexNumber(options.beadTurquoiseHex ?? options.palette?.beadTurquoiseHex, 0x2ea698);
  const brassHex = normalizeHexNumber(options.brassHex ?? options.palette?.brassHex, 0xdfa840);
  const kind = preset.styleKind;

  // Bangs/hairline strictly above raised brow clearance
  const hairlineY = Math.max(browBaseY + 2, crownV - 3);

  // Skip painting human hair cap over reptilian Planar Dragonborn cranium unless explicitly forced
  if (fm.isDragonbornPlanar && !options.forceHairOnReptilian) {
    return deepFreeze({
      entryId: preset.hairstyleId,
      componentType: 'hair',
      faceStyle: 'planar_noir',
      hairstyleId: preset.hairstyleId,
      anchorId: preset.anchorId,
      mountSlot: preset.mountSlot,
      scalpBoundary: { ...preset.scalpBoundary },
      hairVariants: [...preset.hairVariants],
      hiddenRegionsUnderHat: [...preset.hiddenRegionsUnderHat],
      browClearanceMinYM: Math.round(hairlineY * vs * 10000) / 10000,
      coexistenceState: coexistence,
      mutatesRecipeHairstyleIdOnHatEquip: false,
      paletteSlots: [...preset.paletteSlots],
    });
  }

  // Tight architectural fitted planar rear wall & upper side band (ZERO tall brick wigs!)
  const capOutX = kind === 'shaved_close' ? hw + 1 : kind === 'coiled_afro' ? hw + 4 : hw + 2;
  const capBackZ = kind === 'shaved_close' ? bz - 1 : kind === 'coiled_afro' ? bz - 4 : bz - 2;
  const rearBotY = kind === 'shaved_close' ? chinV + 6 : chinV + 2;
  const rearTopY = isUnderHelmet ? Math.max(rearBotY + 3, crownV - 6) : isUnderHat ? Math.max(rearBotY + 5, crownV - 2) : crownV + 2;

  // Rear occipital planar block
  brush.boxV(-capOutX, rearBotY, capBackZ, capOutX, rearTopY, bz - 1, hairBase, hairMat);
  // Side temple wrap plates (strictly keeping face and ear anchor open!)
  const sideBotY = isUnderHelmet ? Math.max(rearBotY, chinV + 12) : Math.max(chinV + 12, hairlineY - 3);
  for (const sgn of [-1, 1]) {
    if (kind === 'asymmetric_undercut' && sgn > 0 && !isUnderHelmet) {
      brush.boxV(hw + 1, Math.max(rearBotY, chinV + 13), capBackZ, hw + 1, rearTopY - 1, fzV - 5, hairDark, hairMat);
      continue;
    }
    const sx0 = sgn < 0 ? -capOutX : hw + 1;
    const sx1 = sgn < 0 ? -(hw + 1) : capOutX;
    brush.boxV(sx0, sideBotY, capBackZ, sx1, rearTopY, fzV - 4, hairBase, hairMat);
  }

  // Upper fitted planar cap band (only +2v..+4v above skull crown -> crisp Option A proportion!)
  if (showCrown) {
    const capTopY = kind === 'shaved_close' ? crownV + 1 : kind === 'coiled_afro' ? crownV + 5 : crownV + 2;
    const capStartZ = kind === 'elder_receding' ? bz - 1 : fzV;
    if (kind === 'elder_receding') {
      brush.boxV(-capOutX, hairlineY, capBackZ, capOutX, capTopY - 1, 1, hairBase, hairMat);
    } else {
      brush.boxV(-capOutX, hairlineY, capBackZ, capOutX, capTopY, capStartZ, hairBase, hairMat);
    }
    // Carve clean face opening under hairlineY if anything intruded
    if (kind !== 'shaved_close' && kind !== 'elder_receding') {
      brush.boxV(-hw, capTopY + 1, bz, hw, capTopY + 2, fzV - 2, hairHi, hairMat);
    }
  } else if (showFringe) {
    // Under-hat clean perimeter band below brim
    brush.boxV(-capOutX, hairlineY, capBackZ, capOutX, Math.max(hairlineY, rearTopY), kind === 'elder_receding' ? 0 : fzV - 2, hairBase, hairMat);
  }

  // Swept architectural Option A front fringe block (strictly >= hairlineY above brows!)
  if (
    showFringe &&
    kind !== 'shaved_close' &&
    kind !== 'high_ponytail' &&
    kind !== 'topknot_bun' &&
    kind !== 'elder_receding' &&
    kind !== 'orc_bone_topknot' &&
    kind !== 'asymmetric_undercut'
  ) {
    const bangTopY = showCrown ? crownV + 1 : Math.min(crownV - 1, hairlineY + 1);
    brush.boxV(-(hw - 2), hairlineY, fzV, 2, bangTopY, fzV + 2, hairHi, hairMat);
    brush.boxV(3, hairlineY + 1, fzV, hw - 1, bangTopY, fzV + 1, hairBase, hairMat);
  }

  // Style-specific clean architectural Option A silhouettes for ALL 9 hairstyles
  if (kind === 'short_crop') {
    // Clean tailored Option A sideburns
    if (showFringe) {
      for (const sgn of [-1, 1]) {
        const sx0 = sgn < 0 ? -capOutX : hw + 1;
        const sx1 = sgn < 0 ? -(hw + 1) : capOutX;
        brush.boxV(sx0, chinV + 10, fzV - 5, sx1, hairlineY, fzV - 2, hairBase, hairMat);
      }
    }
  } else if (kind === 'steppe_braid') {
    if (showCrown) {
      // Swept planar diagonal crown crest ridge
      brush.boxV(-4, crownV + 3, -4, 4, crownV + 4, 4, hairHi, hairMat);
    }
    if (showRearExt) {
      // Crisp stepped planar rear warrior braid with turquoise & brass clasps
      brush.boxV(-2, chinV - 14, capBackZ - 2, 2, chinV + 6, capBackZ, hairBase, hairMat);
      brush.boxV(-2, chinV - 2, capBackZ - 2, 2, chinV - 1, capBackZ, beadTurquoise, 'glaze_gem');
      brush.boxV(-2, chinV - 9, capBackZ - 2, 2, chinV - 8, capBackZ, brassHex, 'brass_metal');
      brush.boxV(-1, chinV - 17, capBackZ - 2, 1, chinV - 15, capBackZ, hairDark, hairMat);
    }
  } else if (kind === 'high_ponytail') {
    if (showCrown && showRearExt) {
      // Brass cuff + bold geometric cascading planar ponytail
      brush.boxV(-2, crownV - 2, capBackZ - 2, 2, crownV + 1, capBackZ, brassHex, 'brass_metal');
      brush.boxV(-3, chinV + 2, capBackZ - 6, 3, crownV + 2, capBackZ - 2, hairBase, hairMat);
      brush.boxV(-2, chinV - 8, capBackZ - 5, 2, chinV + 2, capBackZ - 2, hairHi, hairMat);
    } else if (showRearExt) {
      brush.boxV(-2, chinV - 9, capBackZ - 3, 2, chinV + 3, capBackZ, hairBase, hairMat);
    }
  } else if (kind === 'shoulder_waves') {
    // Iconic Option A Wood Elf long rear planar curtain + framing vertical front cheek locks
    brush.boxV(-capOutX, chinV - 6, capBackZ, capOutX, chinV + 2, bz + 1, hairBase, hairMat);
    if (showFringe) {
      for (const sgn of [-1, 1]) {
        const sx0 = sgn < 0 ? -capOutX : hw;
        const sx1 = sgn < 0 ? -hw : capOutX;
        brush.boxV(sx0, chinV - 1, fzV - 5, sx1, hairlineY, fzV - 2, hairHi, hairMat);
      }
    }
  } else if (kind === 'topknot_bun') {
    if (showCrown) {
      // Crisp beveled architectural topknot + brass collar + horizontal hairpin
      brush.boxV(-3, crownV + 3, -5, 3, crownV + 4, 1, brassHex, 'brass_metal');
      brush.boxV(-4, crownV + 5, -6, 4, crownV + 9, 2, hairBase, hairMat);
      brush.boxV(-3, crownV + 10, -5, 3, crownV + 10, 1, hairHi, hairMat);
      brush.boxV(-7, crownV + 7, -3, 7, crownV + 7, -2, brassHex, 'brass_metal');
    }
  } else if (kind === 'twin_braids') {
    if (showRearExt) {
      for (const sgn of [-1, 1]) {
        const bx0 = sgn < 0 ? -7 : 4;
        const bx1 = sgn < 0 ? -4 : 7;
        brush.boxV(bx0, chinV - 11, capBackZ - 2, bx1, chinV + 6, capBackZ, hairBase, hairMat);
        brush.boxV(bx0, chinV - 6, capBackZ - 2, bx1, chinV - 5, capBackZ, brassHex, 'brass_metal');
        brush.boxV(bx0 + 1, chinV - 14, capBackZ - 2, bx1 - 1, chinV - 12, capBackZ, hairDark, hairMat);
      }
    }
  } else if (kind === 'ranger_swept') {
    if (showCrown) {
      // Swept-back architectural ranger crown ridge + clean swept front lock
      brush.boxV(-(hw - 1), crownV + 3, capBackZ + 1, hw - 1, crownV + 4, fzV - 2, hairHi, hairMat);
      brush.boxV(-3, crownV + 3, fzV - 2, 4, crownV + 4, fzV + 1, hairHi, hairMat);
    }
    if (showRearExt) {
      brush.boxV(-(hw - 2), chinV - 4, capBackZ - 2, hw - 2, chinV + 6, capBackZ, hairBase, hairMat);
      brush.boxV(-4, chinV - 8, capBackZ - 2, 4, chinV - 4, capBackZ, hairDark, hairMat);
    }
  } else if (kind === 'braided_crown') {
    if (showCrown) {
      // Crisp stepped architectural braided coronet halo around upper crown
      brush.boxV(-(capOutX + 1), crownV - 1, capBackZ - 1, capOutX + 1, crownV + 1, fzV + 1, hairHi, hairMat);
      brush.boxV(-capOutX, crownV + 2, capBackZ, capOutX, crownV + 3, fzV, hairBase, hairMat);
    }
    if (showRearExt) {
      brush.boxV(-4, chinV + 4, capBackZ - 3, 4, chinV + 10, capBackZ, hairBase, hairMat);
      brush.boxV(-2, chinV + 6, capBackZ - 4, 2, chinV + 8, capBackZ - 3, brassHex, 'brass_metal');
    }
  } else if (kind === 'coiled_afro') {
    if (showCrown) {
      // Sculpted rounded-tiered planar coiled afro crown dome
      brush.boxV(-(hw + 5), hairlineY + 1, bz - 5, hw + 5, crownV + 4, fzV, hairBase, hairMat);
      brush.boxV(-(hw + 3), crownV + 5, bz - 4, hw + 3, crownV + 8, fzV - 1, hairHi, hairMat);
      brush.boxV(-(hw - 1), crownV + 9, bz - 2, hw - 1, crownV + 10, fzV - 3, hairBase, hairMat);
    } else if (showFringe) {
      brush.boxV(-(hw + 4), chinV + 8, bz - 4, hw + 4, hairlineY + 1, bz + 1, hairDark, hairMat);
    }
  } else if (kind === 'noble_ringlets') {
    if (showCrown) {
      brush.boxV(-(hw + 2), crownV + 2, bz - 1, -1, crownV + 4, fzV - 1, hairHi, hairMat);
      brush.boxV(1, crownV + 2, bz - 1, hw + 2, crownV + 4, fzV - 1, hairHi, hairMat);
    }
    if (showFringe) {
      for (const sgn of [-1, 1]) {
        const rx = sgn < 0 ? -(hw + 2) : hw;
        brush.boxV(rx, chinV + 4, fzV - 5, rx + 2, hairlineY, fzV - 2, hairBase, hairMat);
        brush.boxV(rx + (sgn < 0 ? -1 : 1), chinV - 2, fzV - 4, rx + (sgn < 0 ? 1 : 3), chinV + 5, fzV - 2, hairHi, hairMat);
      }
    }
    if (showRearExt) {
      brush.boxV(-capOutX, chinV - 5, capBackZ - 2, capOutX, chinV + 4, bz, hairBase, hairMat);
      brush.boxV(-(hw - 1), chinV - 8, capBackZ - 2, hw - 1, chinV - 5, bz - 1, hairDark, hairMat);
    }
  } else if (kind === 'asymmetric_undercut') {
    if (showCrown) {
      // Swept bold diagonal left-overhanging architectural quiff
      brush.boxV(-(hw + 2), crownV + 1, bz - 1, 2, crownV + 5, fzV + 2, hairHi, hairMat);
      brush.boxV(-(hw + 3), crownV + 2, -2, -3, crownV + 6, fzV + 1, hairBase, hairMat);
    }
    if (showFringe) {
      brush.boxV(-(hw + 2), hairlineY, fzV - 2, 1, crownV + 1, fzV + 2, hairHi, hairMat);
      brush.boxV(-(hw + 2), chinV + 6, fzV - 6, -hw, hairlineY, fzV - 2, hairBase, hairMat);
    }
  } else if (kind === 'orc_bone_topknot') {
    const boneHex = 0xe8e0cf;
    if (showCrown) {
      // Fierce warrior central ridge + bone ring + sweeping topknot plume
      brush.boxV(-3, crownV + 1, bz - 1, 3, crownV + 4, fzV - 1, hairBase, hairMat);
      brush.boxV(-4, crownV + 5, -5, 4, crownV + 6, 1, boneHex, 'bone_horn');
      brush.boxV(-3, crownV + 7, -6, 3, crownV + 10, 0, hairHi, hairMat);
      brush.boxV(-2, crownV + 6, -9, 2, crownV + 9, -6, hairBase, hairMat);
    }
    if (showRearExt) {
      brush.boxV(-2, chinV - 3, capBackZ - 2, 2, chinV + 5, capBackZ, hairDark, hairMat);
    }
  } else if (kind === 'drow_silver_braids') {
    if (showCrown) {
      // Crisp center-parted planar crown ridge
      brush.boxV(-(hw + 1), crownV + 2, bz, -1, crownV + 3, fzV - 1, hairHi, hairMat);
      brush.boxV(1, crownV + 2, bz, hw + 1, crownV + 3, fzV - 1, hairHi, hairMat);
    }
    if (showFringe) {
      for (const sgn of [-1, 1]) {
        const fx = sgn < 0 ? -(hw + 2) : hw;
        brush.boxV(fx, chinV - 4, fzV - 4, fx + 2, hairlineY, fzV - 2, hairHi, hairMat);
        brush.boxV(fx, chinV - 1, fzV - 4, fx + 2, chinV, fzV - 2, brassHex, 'brass_metal');
      }
    }
    if (showRearExt) {
      brush.boxV(-3, chinV - 16, capBackZ - 2, 3, chinV + 4, capBackZ, hairBase, hairMat);
      brush.boxV(-3, chinV - 8, capBackZ - 2, 3, chinV - 7, capBackZ, 0xcbd5e1, 'forged_metal');
      for (const sgn of [-1, 1]) {
        brush.boxV(sgn < 0 ? -8 : 5, chinV - 13, capBackZ - 2, sgn < 0 ? -5 : 8, chinV + 4, capBackZ, hairHi, hairMat);
      }
    }
  } else if (kind === 'elder_receding') {
    if (showFringe) {
      for (const sgn of [-1, 1]) {
        const ex = sgn < 0 ? -(hw + 2) : hw + 1;
        brush.boxV(ex, chinV + 8, capBackZ, ex + (sgn < 0 ? 1 : 0), chinV + 14, 2, hairHi, hairMat);
      }
    }
    // Lower weathered sage fringe around rear occiput
    brush.boxV(-capOutX, chinV + 1, capBackZ - 1, capOutX, chinV + 7, bz - 1, hairDark, hairMat);
  }

  return deepFreeze({
    entryId: preset.hairstyleId,
    componentType: 'hair',
    faceStyle: 'planar_noir',
    hairstyleId: preset.hairstyleId,
    anchorId: preset.anchorId,
    mountSlot: preset.mountSlot,
    scalpBoundary: { ...preset.scalpBoundary },
    hairVariants: [...preset.hairVariants],
    hiddenRegionsUnderHat: [...preset.hiddenRegionsUnderHat],
    browClearanceMinYM: Math.round(hairlineY * vs * 10000) / 10000,
    coexistenceState: coexistence,
    mutatesRecipeHairstyleIdOnHatEquip: false,
    paletteSlots: [...preset.paletteSlots],
  });
}

export function sculptHairstyleComponent(brush, options = {}) {
  const preset = getHairstylePreset(options.hairstyleId ?? 'steppe_braid_03');
  if (!preset) return null;

  const { vs } = brush;
  const fm = options.faceMetrics || makeDefaultFaceMetrics(options.landmarks, vs);
  if (isPlanarNoirStyle(options, fm)) {
    return sculptPlanarNoirHairstyleComponent(brush, preset, fm, options);
  }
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
  if (showFringe && kind !== 'shaved_close' && kind !== 'elder_receding') {
    const sideLenT = (kind === 'shoulder_waves' || kind === 'noble_ringlets' || kind === 'drow_silver_braids') ? 0.14 : kind === 'short_crop' ? 0.42 : 0.28;
    for (const sgn of [-1, 1]) {
      if (kind === 'asymmetric_undercut' && sgn > 0) continue;
      brush.polyCapsuleM([
        { x: sgn * 0.095 * sXZ, y: yAt(0.71), z: 0.020 * sXZ, r: 0.018 * sXZ },
        { x: sgn * 0.102 * sXZ, y: yAt(0.48), z: 0.022 * sXZ, r: 0.015 * sXZ },
        { x: sgn * 0.095 * sXZ, y: yAt(sideLenT), z: 0.014 * sXZ, r: 0.011 * sXZ },
      ], hairColFn, hairMat);
    }
  }

  // Smooth continuous bangs (strictly above browClearanceMinYM, ZERO waffle visor!)
  if (
    showFringe &&
    kind !== 'shaved_close' &&
    kind !== 'high_ponytail' &&
    kind !== 'topknot_bun' &&
    kind !== 'elder_receding' &&
    kind !== 'orc_bone_topknot' &&
    kind !== 'asymmetric_undercut'
  ) {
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
  } else if (kind === 'ranger_swept') {
    if (showCrown) {
      // Feathered swept-back ranger ridge locks curving backward from brow line
      for (const [xOff, yPeak, zEnd] of [[-0.056, 1.03, -0.118], [-0.018, 1.05, -0.130], [0.022, 1.05, -0.128], [0.058, 1.02, -0.114]]) {
        brush.polyCapsuleM([
          { x: xOff * sXZ, y: yAt(0.91), z: 0.048 * sXZ, r: 0.021 * sXZ },
          { x: (xOff * 1.12) * sXZ, y: yAt(yPeak), z: -0.026 * sXZ, r: 0.021 * sXZ },
          { x: (xOff * 1.08) * sXZ, y: yAt(0.82), z: zEnd * sXZ, r: 0.016 * sXZ },
        ], Math.abs(xOff) < 0.03 ? hp.sampleLight : hairColFn, hairMat);
      }
    }
    if (showRearExt) {
      // Swept tapered wolf-tail nape drape anchored continuously into occipital shell
      brush.polyCapsuleM([
        { x: 0, y: yAt(0.42), z: -0.094 * sXZ, r: 0.032 * sXZ },
        { x: 0, y: yAt(0.18), z: -0.116 * sXZ, r: 0.026 * sXZ },
        { x: 0, y: chinY - 0.036, z: -0.128 * sXZ, r: 0.020 * sXZ },
        { x: 0, y: chinY - 0.088, z: -0.134 * sXZ, r: 0.014 * sXZ },
      ], hairColFn, hairMat);
      for (const sgn of [-1, 1]) {
        brush.polyCapsuleM([
          { x: sgn * 0.072 * sXZ, y: yAt(0.48), z: -0.068 * sXZ, r: 0.019 * sXZ },
          { x: sgn * 0.088 * sXZ, y: yAt(0.20), z: -0.096 * sXZ, r: 0.015 * sXZ },
          { x: sgn * 0.078 * sXZ, y: chinY - 0.018, z: -0.112 * sXZ, r: 0.011 * sXZ },
        ], hp.sampleDark, hairMat);
      }
    }
  } else if (kind === 'braided_crown') {
    if (showCrown) {
      // Continuous braided coronet halo wrapping smoothly around upper skull perimeter
      const ringSegs = 16;
      for (let i = 0; i < ringSegs; i += 1) {
        const a0 = (i / ringSegs) * Math.PI * 2;
        const a1 = ((i + 1) / ringSegs) * Math.PI * 2;
        const rx = 0.106 * sXZ;
        const rzF = 0.102 * sXZ;
        const rzB = 0.114 * sXZ;
        const z0 = Math.sin(a0) >= 0 ? Math.sin(a0) * rzF : Math.sin(a0) * rzB;
        const z1 = Math.sin(a1) >= 0 ? Math.sin(a1) * rzF : Math.sin(a1) * rzB;
        const p0 = [Math.cos(a0) * rx, yAt(0.84 + Math.sin(a0 * 2) * 0.02), -0.008 * sXZ + z0];
        const p1 = [Math.cos(a1) * rx, yAt(0.84 + Math.sin(a1 * 2) * 0.02), -0.008 * sXZ + z1];
        const r = (i % 2 === 0 ? 0.022 : 0.019) * sXZ;
        brush.capsuleM(p0, p1, r, r, i % 4 === 0 ? hp.sampleLight : hairColFn, hairMat);
      }
    }
    if (showRearExt) {
      // Sculpted braided occipital chignon coil with brass clasp
      brush.ellipsoidM(0, yAt(0.36), -0.114 * sXZ, 0.048 * sXZ, 0.042, 0.036 * sXZ, hairColFn, hairMat);
      brush.ellipsoidM(0, yAt(0.36), -0.144 * sXZ, 0.018 * sXZ, 0.014, 0.012 * sXZ, brassHex, 'brass_metal');
    }
  } else if (kind === 'coiled_afro') {
    if (showCrown) {
      // Lush overlapping coiled crown halo anchored smoothly onto skull dome
      brush.ellipsoidM(0, yAt(0.86), -0.018 * sXZ, 0.132 * sXZ, 0.096 * (headH / 0.24), 0.136 * sXZ, hairColFn, hairMat, 2.05);
      for (const [lx, ly, lz, lr] of [
        [-0.088, 0.96, -0.010, 0.048], [0.088, 0.96, -0.010, 0.048],
        [-0.056, 1.07, -0.024, 0.046], [0.056, 1.07, -0.024, 0.046],
        [0.0, 1.10, -0.020, 0.050],
        [-0.092, 0.78, -0.072, 0.046], [0.092, 0.78, -0.072, 0.046],
        [0.0, 0.80, -0.112, 0.050],
      ]) {
        brush.ellipsoidM(lx * sXZ, yAt(ly), lz * sXZ, lr * sXZ, lr * (headH / 0.24), lr * sXZ, ly > 1.0 ? hp.sampleLight : hairColFn, hairMat);
      }
    } else if (showFringe) {
      brush.ellipsoidM(0, yAt(0.46), -0.106 * sXZ, 0.118 * sXZ, 0.048, 0.048 * sXZ, hp.sampleDark, hairMat);
    }
  } else if (kind === 'noble_ringlets') {
    if (showCrown) {
      for (const sgn of [-1, 1]) {
        brush.capsuleM(
          [sgn * 0.018 * sXZ, yAt(0.98), 0.044 * sXZ],
          [sgn * 0.086 * sXZ, yAt(0.86), -0.046 * sXZ],
          0.024 * sXZ,
          0.022 * sXZ,
          hp.sampleLight,
          hairMat
        );
      }
    }
    if (showFringe) {
      for (const sgn of [-1, 1]) {
        for (const [zOff, dropY] of [[0.018, -0.036], [-0.032, -0.056]]) {
          brush.polyCapsuleM([
            { x: sgn * 0.098 * sXZ, y: yAt(0.56), z: zOff * sXZ, r: 0.024 * sXZ },
            { x: sgn * 0.114 * sXZ, y: yAt(0.28), z: (zOff - 0.012) * sXZ, r: 0.022 * sXZ },
            { x: sgn * 0.102 * sXZ, y: chinY + dropY, z: (zOff - 0.004) * sXZ, r: 0.025 * sXZ },
          ], (gx, gy, gz, wx, wy) => (Math.floor(gy / 3) % 2 === 0 ? hp.sampleLight(gx, gy, gz) : hp.sampleLock(gx, gy, gz, wx, wy)), hairMat);
        }
      }
    }
    if (showRearExt) {
      for (const xOff of [-0.052, 0.0, 0.052]) {
        brush.polyCapsuleM([
          { x: xOff * sXZ, y: yAt(0.46), z: -0.096 * sXZ, r: 0.025 * sXZ },
          { x: xOff * sXZ, y: yAt(0.16), z: -0.114 * sXZ, r: 0.023 * sXZ },
          { x: xOff * sXZ, y: chinY - 0.068, z: -0.122 * sXZ, r: 0.022 * sXZ },
        ], hairColFn, hairMat);
      }
    }
  } else if (kind === 'asymmetric_undercut') {
    if (showCrown) {
      // Sweeping diagonal left-biased corsair quiff anchored smoothly over shaved right temple
      brush.polyCapsuleM([
        { x: 0.026 * sXZ, y: yAt(0.86), z: 0.056 * sXZ, r: 0.024 * sXZ },
        { x: -0.024 * sXZ, y: yAt(1.04), z: 0.028 * sXZ, r: 0.032 * sXZ },
        { x: -0.072 * sXZ, y: yAt(0.98), z: -0.036 * sXZ, r: 0.026 * sXZ },
        { x: -0.088 * sXZ, y: yAt(0.76), z: -0.086 * sXZ, r: 0.019 * sXZ },
      ], hp.sampleLight, hairMat);
      brush.polyCapsuleM([
        { x: 0.008 * sXZ, y: yAt(0.92), z: 0.010 * sXZ, r: 0.022 * sXZ },
        { x: -0.050 * sXZ, y: yAt(0.98), z: -0.048 * sXZ, r: 0.024 * sXZ },
        { x: -0.064 * sXZ, y: yAt(0.68), z: -0.104 * sXZ, r: 0.016 * sXZ },
      ], hairColFn, hairMat);
    }
    if (showFringe) {
      brush.polyCapsuleM([
        { x: -0.016 * sXZ, y: yAt(0.90), z: 0.072 * sXZ, r: 0.020 * sXZ },
        { x: -0.078 * sXZ, y: yAt(0.72), z: 0.078 * sXZ, r: 0.018 * sXZ },
      ], hp.sampleLight, hairMat);
    }
  } else if (kind === 'orc_bone_topknot') {
    const boneHex = 0xe8e0cf;
    if (showCrown) {
      // Shaved-side warrior crest pulling cleanly into a bone-ringed high topknot
      brush.polyCapsuleM([
        { x: 0, y: yAt(0.84), z: 0.050 * sXZ, r: 0.028 * sXZ },
        { x: 0, y: yAt(1.00), z: -0.008 * sXZ, r: 0.032 * sXZ },
        { x: 0, y: yAt(1.08), z: -0.046 * sXZ, r: 0.028 * sXZ },
      ], hp.sampleLight, hairMat);
      brush.ellipsoidM(0, yAt(1.07), -0.048 * sXZ, 0.036 * sXZ, 0.018, 0.036 * sXZ, boneHex, 'bone_horn');
      brush.polyCapsuleM([
        { x: 0, y: yAt(1.09), z: -0.052 * sXZ, r: 0.029 * sXZ },
        { x: 0, y: yAt(1.16), z: -0.088 * sXZ, r: 0.026 * sXZ },
        { x: 0, y: yAt(0.92), z: -0.128 * sXZ, r: 0.019 * sXZ },
      ], hairColFn, hairMat);
    }
    if (showRearExt) {
      brush.polyCapsuleM([
        { x: 0, y: yAt(0.28), z: -0.094 * sXZ, r: 0.020 * sXZ },
        { x: 0, y: chinY - 0.042, z: -0.112 * sXZ, r: 0.014 * sXZ },
      ], hp.sampleDark, hairMat);
    }
  } else if (kind === 'drow_silver_braids') {
    const steelRing = 0xcbd5e1;
    if (showFringe) {
      for (const sgn of [-1, 1]) {
        brush.polyCapsuleM([
          { x: sgn * 0.088 * sXZ, y: yAt(0.62), z: 0.026 * sXZ, r: 0.018 * sXZ },
          { x: sgn * 0.096 * sXZ, y: yAt(0.26), z: 0.030 * sXZ, r: 0.016 * sXZ },
          { x: sgn * 0.086 * sXZ, y: chinY - 0.072, z: 0.026 * sXZ, r: 0.013 * sXZ },
        ], hp.sampleLight, hairMat);
        brush.ellipsoidM(sgn * 0.092 * sXZ, chinY - 0.028, 0.028 * sXZ, 0.018 * sXZ, 0.008, 0.018 * sXZ, steelRing, 'forged_metal');
      }
    }
    if (showRearExt) {
      brush.polyCapsuleM([
        { x: 0, y: yAt(0.38), z: -0.092 * sXZ, r: 0.024 * sXZ },
        { x: 0, y: chinY - 0.046, z: -0.112 * sXZ, r: 0.020 * sXZ },
        { x: 0, y: chinY - 0.148, z: -0.128 * sXZ, r: 0.015 * sXZ },
      ], hairColFn, hairMat);
      brush.ellipsoidM(0, chinY - 0.078, -0.118 * sXZ, 0.022 * sXZ, 0.009, 0.022 * sXZ, steelRing, 'forged_metal');
      for (const sgn of [-1, 1]) {
        brush.polyCapsuleM([
          { x: sgn * 0.056 * sXZ, y: yAt(0.38), z: -0.086 * sXZ, r: 0.019 * sXZ },
          { x: sgn * 0.064 * sXZ, y: chinY - 0.042, z: -0.106 * sXZ, r: 0.016 * sXZ },
          { x: sgn * 0.054 * sXZ, y: chinY - 0.126, z: -0.116 * sXZ, r: 0.012 * sXZ },
        ], hp.sampleLight, hairMat);
      }
    }
  } else if (kind === 'elder_receding') {
    // Scholarly receding hairline ring draping around temples & lower occiput
    for (const sgn of [-1, 1]) {
      brush.polyCapsuleM([
        { x: sgn * 0.098 * sXZ, y: yAt(0.62), z: 0.004 * sXZ, r: 0.018 * sXZ },
        { x: sgn * 0.104 * sXZ, y: yAt(0.42), z: -0.036 * sXZ, r: 0.020 * sXZ },
        { x: sgn * 0.076 * sXZ, y: yAt(0.24), z: -0.092 * sXZ, r: 0.019 * sXZ },
      ], hp.sampleLight, hairMat);
    }
    brush.ellipsoidM(0, yAt(0.28), -0.106 * sXZ, 0.074 * sXZ, 0.032, 0.028 * sXZ, hp.sampleDark, hairMat);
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

function sculptPlanarNoirEyebrowComponent(brush, preset, fm, options = {}) {
  const browHex = normalizeHexNumber(options.eyebrowColorHex ?? options.palette?.browHex, 0x2c1e16);
  const browMat = options.materialKey || 'fur';
  const reliefZ = clamp(preset.reliefZ ?? 0, 0, 2);
  const thicknessV = preset.eyebrowId === 'soft_slender_05' || preset.eyebrowId === 'sharp_elven_08' ? 1 : 2;
  const widthV = preset.eyebrowId === 'soft_slender_05' ? 4 : preset.eyebrowId === 'bushy_sage_06' ? 6 : 6;
  const isScarSplit = preset.eyebrowId === 'scar_split_07';

  // Planar Dragonborn uses armored scale brow ridge instead of fur eyebrows
  if (fm.isDragonbornPlanar) {
    return deepFreeze({
      entryId: preset.eyebrowId,
      componentType: 'eyebrow',
      faceStyle: 'planar_noir',
      eyebrowId: preset.eyebrowId,
      anchorBones: [...preset.anchorBones],
      quantizeConnectivity: preset.quantizeConnectivity,
      widthV,
      thicknessV,
      reliefZ,
      maxAdjacentDy: 0,
      columnOffsets: { L: new Array(widthV).fill(0), R: new Array(widthV).fill(0) },
      paletteSlots: [...preset.paletteSlots],
    });
  }

  const exprBrows = options.expressionState?.brows || {
    L: { raiseV: 0, tiltDeg: 0 },
    R: { raiseV: 0, tiltDeg: 0 },
  };
  const restRaise = preset.restOffset?.raiseV ?? 0;
  const restTilt = preset.restOffset?.tiltDeg ?? 0;

  let maxObservedDy = 0;
  const columnOffsetsBySide = {};
  const innerStart = 2; // L: -7..-2 (6v = 3 macro), R: +2..+7 (6v = 3 macro) centered directly over eyes (-5..-4 / +4..+5)
  const minSafeBrowY = (fm.yTop ?? 161) + 1;

  for (const [side, sgn] of [['L', -1], ['R', 1]]) {
    const bx0 = sgn < 0 ? -(innerStart + widthV - 1) : innerStart;
    const raiseV = clamp(Math.round((exprBrows[side]?.raiseV ?? 0) + restRaise), -1, 1);
    const tiltDeg = clamp((exprBrows[side]?.tiltDeg ?? 0) + restTilt, -18, 18);
    const exprPreset = { ...preset, widthV };
    const cols = computeQuantizedBrowColumns(exprPreset, side, tiltDeg);
    columnOffsetsBySide[side] = cols;

    for (let i = 1; i < cols.length; i += 1) {
      maxObservedDy = Math.max(maxObservedDy, Math.abs(cols[i] - cols[i - 1]));
    }

    const baseY = fm.browBaseY + raiseV;
    for (let ix = 0; ix < widthV; ix += 1) {
      const gx = bx0 + ix;
      const gy = Math.max(minSafeBrowY, baseY + cols[ix]);
      // Scar-split brow carves an upper notch at col 2 on the right brow while keeping base row connected
      const localThick = (isScarSplit && side === 'R' && ix === 2) ? 1 : (preset.eyebrowId === 'bushy_sage_06' && (ix === 0 || ix === widthV - 1) ? thicknessV + 1 : thicknessV);
      brush.boxV(gx, gy, fm.fzV, gx, gy + Math.min(2, localThick) - 1, fm.fzV + reliefZ, browHex, browMat);
    }
    if (preset.eyebrowId === 'bushy_sage_06') {
      const tailX = sgn < 0 ? bx0 : bx0 + widthV - 1;
      const tailY = Math.max(minSafeBrowY, baseY + cols[sgn < 0 ? 0 : widthV - 1]);
      brush.setV(tailX + sgn, tailY + 1, fm.fzV + reliefZ, browHex, browMat);
    }
  }

  return deepFreeze({
    entryId: preset.eyebrowId,
    componentType: 'eyebrow',
    faceStyle: 'planar_noir',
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

export function sculptEyebrowComponent(brush, options = {}) {
  const preset = getEyebrowPreset(options.eyebrowId ?? 'straight_02');
  if (!preset) return null;

  const { vs } = brush;
  const fm = options.faceMetrics || makeDefaultFaceMetrics(options.landmarks, vs);
  if (isPlanarNoirStyle(options, fm)) {
    return sculptPlanarNoirEyebrowComponent(brush, preset, fm, options);
  }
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
      const localThick = (preset.eyebrowId === 'scar_split_07' && side === 'R' && ix === 2) ? 1 : thicknessV;
      // Root cleanly at fzV - 1 into forehead skin and protrude to fzV + reliefZ
      brush.boxV(gx, gy, fm.fzV - 1, gx, gy + localThick - 1, fm.fzV + reliefZ, browHex, browMat);
    }
    if (preset.eyebrowId === 'bushy_sage_06') {
      const tailX = sgn < 0 ? bx0 : bx0 + widthV - 1;
      const tailY = baseY + cols[sgn < 0 ? 0 : widthV - 1];
      brush.setV(tailX + sgn, tailY + 1, fm.fzV, browHex, browMat);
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

function sculptPlanarNoirBeardComponent(brush, preset, fm, options = {}) {
  const { vs } = brush;
  const beardBase = normalizeHexNumber(
    options.beardColorHex ?? options.hairColorHex ?? options.palette?.hairBaseHex,
    0x9c4524
  );
  const beardHi = normalizeHexNumber(scaleLinearHex(beardBase, 1.28), 0xc25f32);
  const beardDark = normalizeHexNumber(scaleLinearHex(beardBase, 0.72), 0x6b2f18);
  const brassHex = normalizeHexNumber(options.brassHex ?? options.palette?.brassHex, 0xdcb452);
  const mat = options.materialKey || 'fur';
  const chinV = Math.round(fm.chinY / vs);
  const mouthY = fm.mouthY ?? (chinV + 3);
  const fzV = fm.fzV ?? 9;
  const hw = fm.planarHalfW ?? 9;
  const kind = preset.styleKind;

  const setBeardBox = (x0, y0, z0, x1, y1, z1, col, m = mat) => {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y += 1) {
      for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z += 1) {
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x += 1) {
          // Strictly preserve mouth expression window
          if (Math.abs(x) <= 2 && y >= mouthY - 1 && y <= mouthY && z >= fzV) continue;
          brush.setV(x, y, z, col, m);
        }
      }
    }
  };

  if (kind === 'dwarf_braided') {
    // Iconic Option A Shield Dwarf geometric planar braided beard with twin brass clasps
    setBeardBox(-8, chinV - 6, fzV - 2, 8, chinV + 2, fzV + 2, beardBase, mat);
    setBeardBox(-6, chinV - 10, fzV, 6, chinV - 6, fzV + 2, beardHi, mat);
    // Crisp mustache bridge above mouth
    setBeardBox(-4, mouthY + 1, fzV + 1, 4, mouthY + 2, fzV + 2, beardHi, mat);
    // Twin gleaming brass braid clasps
    brush.boxV(-6, chinV - 8, fzV + 2, -4, chinV - 7, fzV + 3, brassHex, 'brass_metal');
    brush.boxV(4, chinV - 8, fzV + 2, 6, chinV - 7, fzV + 3, brassHex, 'brass_metal');
  } else if (kind === 'short_trimmed') {
    setBeardBox(-7, chinV - 2, fzV - 2, 7, chinV + 2, fzV + 1, beardBase, mat);
    setBeardBox(-4, mouthY + 1, fzV + 1, 4, mouthY + 2, fzV + 1, beardHi, mat);
  } else if (kind === 'mustache_goatee') {
    setBeardBox(-5, mouthY + 1, fzV + 1, 5, mouthY + 2, fzV + 1, beardBase, mat);
    setBeardBox(-5, mouthY - 1, fzV + 1, -4, mouthY, fzV + 1, beardBase, mat);
    setBeardBox(4, mouthY - 1, fzV + 1, 5, mouthY, fzV + 1, beardBase, mat);
    setBeardBox(-3, chinV - 3, fzV - 1, 3, chinV + 1, fzV + 1, beardHi, mat);
  } else if (kind === 'full_ranger') {
    setBeardBox(-8, chinV - 5, fzV - 2, 8, chinV + 3, fzV + 2, beardBase, mat);
    setBeardBox(-6, chinV - 7, fzV - 1, 6, chinV - 5, fzV + 2, beardDark, mat);
    setBeardBox(-5, mouthY + 1, fzV + 1, 5, mouthY + 2, fzV + 2, beardHi, mat);
  } else if (kind === 'stubble_shadow') {
    setBeardBox(-(hw - 1), chinV, fzV, hw - 1, chinV + 3, fzV, beardDark, mat);
  } else if (kind === 'chin_curtain') {
    setBeardBox(-(hw - 1), chinV - 3, fzV - 2, hw - 1, chinV + 1, fzV + 1, beardBase, mat);
    for (const sgn of [-1, 1]) {
      const sx0 = sgn < 0 ? -(hw + 1) : hw - 1;
      const sx1 = sgn < 0 ? -(hw - 1) : hw + 1;
      setBeardBox(sx0, chinV + 1, fzV - 5, sx1, chinV + 6, fzV, beardBase, mat);
    }
  } else if (kind === 'sea_captain_fork') {
    setBeardBox(-6, mouthY + 1, fzV + 1, 6, mouthY + 2, fzV + 2, beardHi, mat);
    setBeardBox(-7, chinV - 2, fzV - 1, 7, chinV + 1, fzV + 1, beardBase, mat);
    for (const sgn of [-1, 1]) {
      const fx0 = sgn < 0 ? -6 : 2;
      const fx1 = sgn < 0 ? -2 : 6;
      setBeardBox(fx0, chinV - 8, fzV, fx1, chinV - 2, fzV + 2, beardBase, mat);
      brush.boxV(fx0, chinV - 5, fzV + 1, fx1, chinV - 4, fzV + 2, brassHex, 'brass_metal');
    }
  } else if (kind === 'mutton_chops') {
    setBeardBox(-5, mouthY + 1, fzV + 1, 5, mouthY + 2, fzV + 1, beardHi, mat);
    for (const sgn of [-1, 1]) {
      const sx0 = sgn < 0 ? -(hw + 1) : hw - 2;
      const sx1 = sgn < 0 ? -(hw - 2) : hw + 1;
      setBeardBox(sx0, chinV + 2, fzV - 5, sx1, chinV + 7, fzV + 1, beardBase, mat);
    }
  } else if (kind === 'dwarf_twin_braids') {
    // Bold heavy handlebar mustache curving into two wide brass-bound twin braids
    setBeardBox(-7, mouthY + 1, fzV + 1, 7, mouthY + 2, fzV + 2, beardHi, mat);
    setBeardBox(-7, chinV - 2, fzV - 1, 7, chinV + 1, fzV + 1, beardBase, mat);
    for (const sgn of [-1, 1]) {
      const fx0 = sgn < 0 ? -7 : 3;
      const fx1 = sgn < 0 ? -3 : 7;
      setBeardBox(fx0, chinV - 11, fzV, fx1, chinV - 2, fzV + 2, beardBase, mat);
      brush.boxV(fx0, chinV - 6, fzV + 1, fx1, chinV - 5, fzV + 3, brassHex, 'brass_metal');
      brush.boxV(fx0, chinV - 10, fzV + 1, fx1, chinV - 9, fzV + 2, brassHex, 'brass_metal');
    }
  } else if (kind === 'sage_long_beard') {
    // Long flowing tapered wizard beard with silvered ridge
    setBeardBox(-5, mouthY + 1, fzV + 1, 5, mouthY + 2, fzV + 2, beardHi, mat);
    setBeardBox(-6, chinV - 3, fzV - 1, 6, chinV + 2, fzV + 2, beardBase, mat);
    setBeardBox(-5, chinV - 8, fzV, 5, chinV - 4, fzV + 2, beardHi, mat);
    setBeardBox(-3, chinV - 12, fzV, 3, chinV - 9, fzV + 2, beardBase, mat);
    setBeardBox(-1, chinV - 14, fzV, 1, chinV - 13, fzV + 1, beardDark, mat);
  } else if (kind === 'noble_vandyke') {
    // Sharp waxed handlebar mustache + pointed triangular imperial chin goatee
    setBeardBox(-6, mouthY + 1, fzV + 1, 6, mouthY + 2, fzV + 1, beardHi, mat);
    setBeardBox(-2, chinV - 1, fzV, 2, chinV + 1, fzV + 1, beardBase, mat);
    setBeardBox(-1, chinV - 4, fzV + 1, 1, chinV - 2, fzV + 1, beardDark, mat);
  } else if (kind === 'alpine_hermit') {
    // Wide shaggy winter cheek-to-chest beard sweeping outward at jaw corners
    setBeardBox(-6, mouthY + 1, fzV + 1, 6, mouthY + 2, fzV + 2, beardHi, mat);
    setBeardBox(-(hw + 1), chinV - 2, fzV - 4, hw + 1, chinV + 4, fzV + 2, beardBase, mat);
    setBeardBox(-(hw - 1), chinV - 7, fzV - 2, hw - 1, chinV - 3, fzV + 2, beardDark, mat);
    setBeardBox(-(hw - 3), chinV - 10, fzV - 1, hw - 3, chinV - 8, fzV + 1, beardBase, mat);
  }

  return deepFreeze({
    entryId: preset.beardId,
    componentType: 'beard',
    faceStyle: 'planar_noir',
    beardId: preset.beardId,
    anchorId: preset.anchorId,
    jawWeightBinding: { ...preset.jawWeightBinding },
    preserveMustacheWindow: true,
    paletteSlots: [...preset.paletteSlots],
  });
}

export function sculptBeardComponent(brush, options = {}) {
  const preset = getBeardPreset(options.beardId);
  if (!preset) return null;

  const { vs } = brush;
  const fm = options.faceMetrics || makeDefaultFaceMetrics(options.landmarks, vs);
  if (isPlanarNoirStyle(options, fm)) {
    return sculptPlanarNoirBeardComponent(brush, preset, fm, options);
  }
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
  if (kind !== 'stubble_shadow' && kind !== 'chin_curtain') {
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
  } else if (kind === 'chin_curtain') {
    // Clean-shaven upper lip, full jaw-strap curtain connecting both sideburns under the chin
    brush.loftYM(
      chinY - preset.dropBelowChinM,
      (mouthY + 2) * vs,
      (_yM, t) => {
        const rx = (0.068 + smoothstep(0, 1, t) * 0.034) * sXZ;
        const rzF = (0.088 + t * 0.012) * sXZ;
        return [0, 0.010 * sXZ, rx, rzF, 0.034 * sXZ, 2.45, 2.1];
      },
      beardCol,
      mat,
      (gx, gy, gz, wx, wy, wz) => {
        if (isMouthWindow(gx, gy, gz)) return false;
        // Leave clean-shaven cheek front beside nose/mouth
        if (wy > (mouthY - 2) * vs && Math.abs(wx) < 0.052 * sXZ && wz > 0.035 * sXZ) return false;
        return wz > -0.008 * sXZ;
      }
    );
  } else if (kind === 'sea_captain_fork') {
    // Bold waxed handlebar tips + dual flared forked chin points with brass band accent
    for (const sgn of [-1, 1]) {
      brush.capsuleM(
        [sgn * 0.024 * sXZ, (mouthY + 1) * vs, (fzV + 0.5) * vs],
        [sgn * 0.054 * sXZ, (mouthY + 1.5) * vs, (fzV - 0.2) * vs],
        0.012 * sXZ,
        0.009 * sXZ,
        beardCol,
        mat
      );
      brush.polyCapsuleM([
        { x: sgn * 0.032 * sXZ, y: chinY + 0.016, z: (fzV - 1.5) * vs, r: 0.024 * sXZ },
        { x: sgn * 0.036 * sXZ, y: chinY - 0.020, z: (fzV - 0.4) * vs, r: 0.021 * sXZ },
        { x: sgn * 0.044 * sXZ, y: chinY - preset.dropBelowChinM, z: (fzV + 0.2) * vs, r: 0.014 * sXZ },
      ], beardCol, mat);
      brush.ellipsoidM(sgn * 0.039 * sXZ, chinY - 0.036, (fzV - 0.1) * vs, 0.018 * sXZ, 0.008, 0.018 * sXZ, brassHex, 'brass_metal');
    }
    brush.loftYM(
      chinY - 0.010,
      (mouthY - 1) * vs,
      (_yM, t) => [0, 0.016 * sXZ, (0.064 + t * 0.026) * sXZ, (0.088 + t * 0.016) * sXZ, 0.032 * sXZ, 2.5, 2.1],
      beardCol,
      mat,
      (gx, gy, gz, _wx, _wy, wz) => wz > 0.015 * sXZ && !isMouthWindow(gx, gy, gz)
    );
  } else if (kind === 'mutton_chops') {
    // Classic flared side-whisker chops bridging cleanly to handlebar mustache with clean-shaven chin
    for (const sgn of [-1, 1]) {
      brush.polyCapsuleM([
        { x: sgn * 0.088 * sXZ, y: (mouthY + 4) * vs, z: 0.024 * sXZ, r: 0.024 * sXZ },
        { x: sgn * 0.096 * sXZ, y: (mouthY + 1) * vs, z: 0.046 * sXZ, r: 0.028 * sXZ },
        { x: sgn * 0.072 * sXZ, y: chinY + 0.018, z: 0.064 * sXZ, r: 0.022 * sXZ },
      ], beardCol, mat);
      brush.capsuleM(
        [sgn * 0.066 * sXZ, (mouthY + 1) * vs, 0.068 * sXZ],
        [sgn * 0.026 * sXZ, (mouthY + 1) * vs, (fzV + 0.4) * vs],
        0.016 * sXZ,
        0.012 * sXZ,
        beardCol,
        mat
      );
    }
  } else if (kind === 'dwarf_twin_braids') {
    for (const sgn of [-1, 1]) {
      brush.capsuleM(
        [sgn * 0.020 * sXZ, (mouthY + 1) * vs, (fzV + 0.4) * vs],
        [sgn * 0.068 * sXZ, (mouthY - 2) * vs, (fzV - 1.2) * vs],
        0.016 * sXZ,
        0.013 * sXZ,
        hp.sampleLight,
        mat
      );
      brush.polyCapsuleM([
        { x: sgn * 0.044 * sXZ, y: chinY + 0.014, z: (fzV - 1.0) * vs, r: 0.022 * sXZ },
        { x: sgn * 0.052 * sXZ, y: chinY - 0.036, z: (fzV + 0.2) * vs, r: 0.020 * sXZ },
        { x: sgn * 0.048 * sXZ, y: chinY - preset.dropBelowChinM, z: (fzV + 0.6) * vs, r: 0.016 * sXZ },
      ], beardCol, mat);
      brush.ellipsoidM(sgn * 0.050 * sXZ, chinY - 0.038, (fzV + 0.3) * vs, 0.023 * sXZ, 0.009, 0.022 * sXZ, brassHex, 'brass_metal');
      brush.ellipsoidM(sgn * 0.048 * sXZ, chinY - 0.072, (fzV + 0.5) * vs, 0.020 * sXZ, 0.008, 0.020 * sXZ, brassHex, 'brass_metal');
    }
    brush.loftYM(
      chinY - 0.012,
      (mouthY - 1) * vs,
      (_yM, t) => [0, 0.014 * sXZ, (0.068 + t * 0.024) * sXZ, (0.092 + t * 0.014) * sXZ, 0.034 * sXZ, 2.5, 2.1],
      beardCol,
      mat,
      (gx, gy, gz, _wx, _wy, wz) => wz > 0.012 * sXZ && !isMouthWindow(gx, gy, gz)
    );
  } else if (kind === 'sage_long_beard') {
    brush.loftYM(
      chinY - 0.032,
      (mouthY + 1) * vs,
      (_yM, t) => [0, 0.014 * sXZ, (0.058 + t * 0.036) * sXZ, (0.092 + t * 0.018) * sXZ, 0.038 * sXZ, 2.4, 2.1],
      beardCol,
      mat,
      (gx, gy, gz, _wx, _wy, wz) => wz > 0.008 * sXZ && !isMouthWindow(gx, gy, gz)
    );
    brush.polyCapsuleM([
      { x: 0, y: chinY - 0.012, z: (fzV - 1.2) * vs, r: 0.046 * sXZ },
      { x: 0, y: chinY - 0.056, z: (fzV - 0.2) * vs, r: 0.034 * sXZ },
      { x: 0, y: chinY - preset.dropBelowChinM, z: (fzV + 0.5) * vs, r: 0.018 * sXZ },
    ], hp.sampleLight, mat, { scaleX: 1.15, scaleZ: 0.72 });
  } else if (kind === 'noble_vandyke') {
    for (const sgn of [-1, 1]) {
      brush.capsuleM(
        [sgn * 0.018 * sXZ, (mouthY + 1) * vs, (fzV + 0.5) * vs],
        [sgn * 0.056 * sXZ, (mouthY + 2) * vs, (fzV - 0.4) * vs],
        0.010 * sXZ,
        0.007 * sXZ,
        hp.sampleLight,
        mat
      );
    }
    brush.polyCapsuleM([
      { x: 0, y: chinY + 0.008, z: (fzV - 0.8) * vs, r: 0.024 * sXZ },
      { x: 0, y: chinY - preset.dropBelowChinM, z: (fzV + 0.2) * vs, r: 0.011 * sXZ },
    ], beardCol, mat);
  } else if (kind === 'alpine_hermit') {
    brush.loftYM(
      chinY - preset.dropBelowChinM,
      (mouthY + 2) * vs,
      (_yM, t) => {
        const flare = Math.sin(t * Math.PI * 0.85);
        const rx = (0.068 + flare * 0.052) * sXZ;
        const rzF = (0.094 + flare * 0.024) * sXZ;
        return [0, 0.012 * sXZ, rx, rzF, 0.044 * sXZ, 2.35, 2.1];
      },
      beardCol,
      mat,
      (gx, gy, gz, _wx, _wy, wz) => wz > -0.008 * sXZ && !isMouthWindow(gx, gy, gz)
    );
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

function sculptPlanarNoirEarHornComponent(brush, preset, fm, options = {}) {
  const { vs } = brush;
  const chinV = Math.round(fm.chinY / vs);
  const hw = fm.planarHalfW ?? 9;
  const fzV = fm.fzV ?? 9;
  const crownV = fm.planarCrownV ?? (chinV + 18);
  const mouthY = fm.mouthY ?? (chinV + 3);
  const skinBase = normalizeHexNumber(options.skinToneHex ?? options.palette?.skinBaseHex, 0xebc29e);
  const skinShadow = scaleLinearHex(skinBase, 0.78);
  const hairBase = normalizeHexNumber(options.hairColorHex ?? options.palette?.hairBaseHex, 0x231d29);
  const hairHi = scaleLinearHex(hairBase, 1.38);
  const tuskHex = 0xe8e0cf;
  const kind = preset.styleKind;

  const drawPlanarElfEars = () => {
    for (const sgn of [-1, 1]) {
      const e0 = sgn < 0 ? -(hw + 4) : hw + 1;
      const e1 = sgn < 0 ? -(hw + 1) : hw + 4;
      const t0 = sgn < 0 ? -(hw + 6) : hw + 5;
      const t1 = sgn < 0 ? -(hw + 5) : hw + 6;
      // Crisp Option A horizontal swept planar pointed ears
      brush.boxV(e0, chinV + 8, -1, e1, chinV + 11, 2, skinBase, 'skin_living');
      brush.boxV(t0, chinV + 10, -3, t1, chinV + 11, 0, skinBase, 'skin_living');
    }
  };

  if (kind === 'human_ear') {
    for (const sgn of [-1, 1]) {
      const x0 = sgn < 0 ? -(hw + 2) : hw + 1;
      const x1 = sgn < 0 ? -(hw + 1) : hw + 2;
      brush.boxV(x0, chinV + 6, -1, x1, chinV + 11, 2, skinShadow, 'skin_living');
    }
  } else if (kind === 'elf_pointed') {
    drawPlanarElfEars();
  } else if (kind === 'dwarf_sturdy') {
    for (const sgn of [-1, 1]) {
      const x0 = sgn < 0 ? -(hw + 2) : hw + 1;
      const x1 = sgn < 0 ? -(hw + 1) : hw + 2;
      brush.boxV(x0, chinV + 5, -2, x1, chinV + 11, 2, skinShadow, 'skin_living');
    }
  } else if (kind === 'orc_tusk_ear') {
    for (const sgn of [-1, 1]) {
      const e0 = sgn < 0 ? -(hw + 4) : hw + 1;
      const e1 = sgn < 0 ? -(hw + 1) : hw + 4;
      brush.boxV(e0, chinV + 7, -1, e1, chinV + 11, 2, skinShadow, 'skin_living');
      brush.boxV(sgn * (hw + 5), chinV + 9, -2, sgn * (hw + 5), chinV + 11, 0, skinShadow, 'skin_living');
      if (!options.standalonePairOnly) {
        const tx = sgn * 3;
        brush.boxV(tx, mouthY - 2, fzV, tx, mouthY + 2, fzV + 1, tuskHex, 'bone_horn');
      }
    }
  } else if (kind === 'tiefling_horn') {
    // Graceful Option A back-swept solid horns with bone_horn contrast gradient (low heroic profile!)
    const hornRoot = normalizeHexNumber(options.hornColorHex, 0x4d3a3c);
    const hornTip = 0xb27352;
    for (const sgn of [-1, 1]) {
      drawPlanarTubeBlocks(
        brush,
        [
          [sgn * 6, crownV - 1, 5],
          [sgn * 10, crownV + 3, 1],
          [sgn * 12, crownV + 5, -5],
          [sgn * 10, crownV + 7, -11],
        ],
        (u) => (u > 0.72 ? 0.55 : 1.05),
        (u) => lerpColorHex(hornRoot, hornTip, u),
        'bone_horn'
      );
    }
    const coexistEarId = options.coexistEarId ?? options.secondaryEarHornAttachmentId ?? null;
    if (coexistEarId === 'elf_pointed_01') {
      drawPlanarElfEars();
    }
  } else if (kind === 'draconic_horn' || kind === 'dragonborn_forked_horn') {
    // Sweeping back-angled Option A ivory/bone reptilian horns
    const ivoryRoot = 0xe6dcc8;
    const ivoryTip = 0x9e8f76;
    const brassCol = 0xd4a448;
    for (const sgn of [-1, 1]) {
      drawPlanarTubeBlocks(
        brush,
        [
          [sgn * 6, crownV - 1, 2],
          [sgn * 8, crownV + 1, -4],
          [sgn * 10, crownV + 3, -12],
        ],
        (u) => (u > 0.7 ? 0.6 : 1.05),
        (u) => (u > 0.6 ? ivoryTip : ivoryRoot),
        'bone_horn'
      );
      if (kind === 'dragonborn_forked_horn') {
        brush.boxV(sgn * 7, crownV, -5, sgn * 9, crownV + 2, -3, brassCol, 'brass_metal');
        drawPlanarTubeBlocks(
          brush,
          [
            [sgn * 8, crownV + 1, -4],
            [sgn * 11, crownV - 2, -10],
          ],
          0.6,
          ivoryTip,
          'bone_horn'
        );
      }
    }
  } else if (kind === 'cat_ear') {
    for (const sgn of [-1, 1]) {
      const x0 = sgn < 0 ? -9 : 5;
      const x1 = sgn < 0 ? -5 : 9;
      brush.boxV(x0, crownV, -1, x1, crownV + 4, 2, hairBase, 'fur');
      brush.boxV(sgn < 0 ? -8 : 6, crownV + 5, -1, sgn < 0 ? -6 : 8, crownV + 7, 1, hairBase, 'fur');
      brush.boxV(sgn < 0 ? -8 : 6, crownV + 2, 2, sgn < 0 ? -6 : 8, crownV + 4, 2, skinShadow, 'skin_living');
    }
  } else if (kind === 'fox_ear') {
    for (const sgn of [-1, 1]) {
      const x0 = sgn < 0 ? -9 : 5;
      const x1 = sgn < 0 ? -5 : 9;
      brush.boxV(x0, crownV, -2, x1, crownV + 5, 2, hairBase, 'fur');
      brush.boxV(sgn < 0 ? -8 : 6, crownV + 6, -2, sgn < 0 ? -6 : 8, crownV + 9, 1, 0x1a1514, 'fur');
      brush.boxV(sgn < 0 ? -8 : 6, crownV + 2, 2, sgn < 0 ? -6 : 8, crownV + 5, 2, hairHi, 'fur');
    }
  } else if (kind === 'aasimar_halo' && !options.skipAuraIfSpeciesMounted) {
    const haloGold = 0xffd454;
    const haloCore = 0xfff6d1;
    const cy = crownV + 8;
    const czOff = -4;
    const r = 13;
    const steps = 96;
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const gx = Math.round(Math.cos(a) * r);
      const gz = Math.round(czOff + Math.sin(a) * r);
      const gy = Math.round(cy + Math.sin(a) * 2);
      const isCore = i % 6 === 0;
      brush.boxV(gx, gy, gz, gx + (gx < 0 ? 1 : -1), gy + 1, gz, isCore ? haloCore : haloGold, isCore ? 'glaze_gem' : 'brass_metal');
      if (prev && (Math.abs(gx - prev[0]) > 1 || Math.abs(gz - prev[2]) > 1)) {
        brush.boxV(prev[0], gy, prev[2], gx, gy + 1, gz, haloGold, 'brass_metal');
      }
      prev = [gx, gy, gz];
    }
  } else if (kind === 'bladekin_fin_ear') {
    const silverHex = 0xdbe4f0;
    const cyanGlow = 0x52e0ff;
    drawPlanarElfEars();
    for (const sgn of [-1, 1]) {
      const f0 = sgn < 0 ? -(hw + 6) : hw + 2;
      const f1 = sgn < 0 ? -(hw + 2) : hw + 6;
      brush.boxV(f0, chinV + 12, -3, f1, chinV + 13, 0, silverHex, 'forged_metal');
      brush.boxV(sgn * (hw + 6), chinV + 11, -4, sgn * (hw + 7), chinV + 13, -1, cyanGlow, 'glaze_gem');
    }
  } else if (kind === 'myconid_spore_cap' && !options.skipAuraIfSpeciesMounted) {
    const capDeep = 0x2e1a5e;
    const capMid = 0x3b2d75;
    const capTeal = 0x165e63;
    const gillCream = 0xd9d2c5;
    const sporeCyan = 0x2dd4bf;
    const baseY = crownV - 3;
    brush.boxV(-16, baseY, -16, 16, baseY + 1, 16, gillCream, 'linen_cloth');
    brush.boxV(-18, baseY + 2, -18, 18, baseY + 5, 18, capTeal, 'wood_bow');
    brush.boxV(-14, baseY + 6, -14, 14, baseY + 9, 14, capMid, 'wood_bow');
    brush.boxV(-8, baseY + 10, -8, 8, baseY + 11, 8, capDeep, 'wood_bow');
    for (const [sx, sy, sz] of [[-10, baseY + 7, 10], [10, baseY + 7, 10], [-12, baseY + 4, -8], [12, baseY + 4, -8], [0, baseY + 11, 4]]) {
      brush.boxV(sx - 1, sy, sz - 1, sx + 1, sy + 1, sz + 1, sporeCyan, 'glaze_gem');
    }
  }

  return deepFreeze({
    entryId: preset.attachmentId,
    componentType: 'ear_horn',
    faceStyle: 'planar_noir',
    attachmentId: preset.attachmentId,
    kind: preset.kind,
    anchors: [...preset.anchors],
    speciesTopology: preset.speciesTopology,
    accommodationTags: [...preset.accommodationTags],
    paletteSlots: [...preset.paletteSlots],
  });
}

export function sculptEarHornComponent(brush, options = {}) {
  const preset = getEarHornPreset(options.earHornAttachmentId ?? options.attachmentId);
  if (!preset) return null;

  const { vs } = brush;
  const fm = options.faceMetrics || makeDefaultFaceMetrics(options.landmarks, vs);
  if (isPlanarNoirStyle(options, fm)) {
    return sculptPlanarNoirEarHornComponent(brush, preset, fm, options);
  }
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
  } else if (kind === 'aasimar_halo' && !options.skipAuraIfSpeciesMounted) {
    // Hovering luminous golden celestial ring + rear sunburst rays (continuous 26-connected!)
    const haloGold = 0xffd454;
    const haloCore = 0xfff6d1;
    const cy = fm.crownY + 0.072;
    const cz = -0.036 * sXZ;
    const rx = 0.138 * sXZ;
    const rz = 0.132 * sXZ;
    const steps = 160;
    let prevPt = null;
    for (let i = 0; i <= steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const gx = Math.round((Math.cos(a) * rx) / vs);
      const gz = Math.round((cz + Math.sin(a) * rz) / vs);
      const gy = Math.round((cy + Math.sin(a) * 0.026) / vs);
      brush.setV(gx, gy, gz, i % 4 === 0 ? haloCore : haloGold, 'glaze_gem');
      brush.setV(gx, gy + 1, gz, haloGold, 'brass_metal');
      if (prevPt) {
        const dx = gx - prevPt[0];
        const dz = gz - prevPt[2];
        if (Math.abs(dx) > 1 || Math.abs(dz) > 1) {
          brush.boxV(prevPt[0], gy, prevPt[2], gx, gy + 1, gz, haloGold, 'brass_metal');
        }
      }
      prevPt = [gx, gy, gz];
    }
    for (let k = -2; k <= 2; k += 1) {
      const a = -Math.PI * 0.5 + k * 0.28;
      const bx = Math.round((Math.cos(a) * rx) / vs);
      const bz = Math.round((cz + Math.sin(a) * rz) / vs);
      const by = Math.round((cy + Math.sin(a) * 0.026) / vs);
      const rayH = k === 0 ? 3 : 2;
      for (let r = 0; r < rayH; r += 1) {
        brush.setV(bx, by + r + 1, bz, r === rayH - 1 ? haloCore : haloGold, 'glaze_gem');
      }
    }
  } else if (kind === 'dragonborn_forked_horn') {
    const hX = fm.hornX ?? (0.066 * sXZ);
    const hY = fm.hornY ?? (fm.chinY + 0.84 * fm.headH);
    const brassCol = 0xd4a448;
    for (const sgn of [-1, 1]) {
      brush.polyCapsuleM([
        { x: sgn * (hX - 0.010 * sXZ), y: hY - 0.020, z: 0.012 * sXZ, r: 0.023 * sXZ },
        { x: sgn * (hX + 0.024 * sXZ), y: hY + 0.016, z: -0.044 * sXZ, r: 0.019 * sXZ },
        { x: sgn * (hX + 0.046 * sXZ), y: hY + 0.056, z: -0.106 * sXZ, r: 0.014 * sXZ },
        { x: sgn * (hX + 0.058 * sXZ), y: hY + 0.088, z: -0.162 * sXZ, r: 0.008 * sXZ },
      ], hornBaseHex, 'bone_horn');
      // Brass cuff ring around horn root + swept upper secondary fork tine
      brush.ellipsoidM(sgn * (hX + 0.024 * sXZ), hY + 0.016, -0.044 * sXZ, 0.023 * sXZ, 0.012, 0.020 * sXZ, brassCol, 'brass_metal');
      brush.capsuleM(
        [sgn * (hX + 0.026 * sXZ), hY + 0.018, -0.048 * sXZ],
        [sgn * (hX + 0.068 * sXZ), hY - 0.016, -0.126 * sXZ],
        0.013 * sXZ,
        0.007 * sXZ,
        hornTipHex,
        'bone_horn'
      );
    }
  } else if (kind === 'bladekin_fin_ear') {
    const silverHex = 0xdbe4f0;
    const cyanGlow = 0x52e0ff;
    for (const sgn of [-1, 1]) {
      brush.polyCapsuleM([
        { x: sgn * (earX - 0.010 * sXZ), y: earY - 0.004, z: -0.008 * sXZ, r: 0.016 * sXZ },
        { x: sgn * (earX + 0.028 * sXZ), y: earY + 0.014, z: -0.026 * sXZ, r: 0.013 * sXZ },
        { x: sgn * (earX + 0.064 * sXZ), y: earY + 0.042, z: -0.050 * sXZ, r: 0.008 * sXZ },
      ], skinBaseHex, 'skin_living');
      // Silver & cyan astral fin blade edge trailing along upper ear ridge
      brush.capsuleM(
        [sgn * (earX + 0.016 * sXZ), earY + 0.018, -0.020 * sXZ],
        [sgn * (earX + 0.068 * sXZ), earY + 0.056, -0.048 * sXZ],
        0.009 * sXZ,
        0.006 * sXZ,
        silverHex,
        'forged_metal'
      );
      brush.capsuleM(
        [sgn * (earX + 0.032 * sXZ), earY + 0.020, -0.032 * sXZ],
        [sgn * (earX + 0.062 * sXZ), earY + 0.034, -0.066 * sXZ],
        0.008 * sXZ,
        0.006 * sXZ,
        cyanGlow,
        'glaze_gem'
      );
    }
  } else if (kind === 'myconid_spore_cap' && !options.skipAuraIfSpeciesMounted) {
    // Broad spotted mushroom cap crown + pale radial gills resting snugly on dome
    const capMid = 0x3b2d75;
    const capTeal = 0x165e63;
    const gillCream = 0xd9d2c5;
    const sporeCyan = 0x2dd4bf;
    const capBaseY = fm.chinY + fm.headH * 0.72;
    const capRx = 0.205 * sXZ;
    const capRz = 0.205 * sXZ;
    const capH = 0.118;
    for (let iy = 0; iy <= Math.round(capH / vs); iy += 1) {
      const dyM = iy * vs;
      const t = Math.min(1, dyM / capH);
      const rScale = Math.sqrt(Math.max(0.08, 1 - t * t * 0.90));
      for (let gz = -21; gz <= 21; gz += 1) {
        for (let gx = -21; gx <= 21; gx += 1) {
          const xm = gx * vs;
          const zm = gz * vs;
          const r = Math.hypot(xm / (capRx * rScale), zm / (capRz * rScale));
          if (r > 1.0) continue;
          if (iy === 0 && r > 0.36) {
            const gWave = Math.cos(Math.atan2(zm, xm) * 14);
            brush.setV(gx, Math.round((capBaseY + dyM) / vs), gz, gWave > 0.1 ? gillCream : sporeCyan, gWave > 0.1 ? 'linen_cloth' : 'glaze_gem');
          } else if (r > 0.72 || iy >= Math.round(capH / vs) - 2 || (r < 0.44 && iy <= 2)) {
            const ang = Math.atan2(zm, xm);
            const isSpot = iy >= 3 && Math.sin(ang * 5 + iy * 0.7) > 0.80 && Math.cos(r * 6) > 0.25;
            brush.setV(gx, Math.round((capBaseY + dyM) / vs), gz, isSpot ? sporeCyan : (r > 0.78 ? capTeal : capMid), isSpot ? 'glaze_gem' : 'wood_bow');
          }
        }
      }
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
  const attId = options.earHornAttachmentId ?? options.attachmentId ?? 'elf_pointed_01';
  const isWideCrown = attId === 'myconid_spore_cap_01' || attId === 'aasimar_halo_01';
  const dimX = isWideCrown ? 48 : 44;
  const dimY = isWideCrown ? 42 : 34;
  const dimZ = isWideCrown ? 48 : 38;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...HEAD_MATERIAL_KEYS],
  });
  const cx = Math.floor(dimX / 2);
  const cz = isWideCrown ? Math.floor(dimZ / 2) + 2 : 22;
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
    if (fm.faceStyle === 'planar_noir') {
      const yStart = fm.yBot - 2;
      const yEnd = (fm.browBaseY ?? (fm.yTop + 2)) + 2;
      for (let gy = yStart; gy <= yEnd; gy += 1) {
        if (gy >= fm.yBot && gy <= fm.yTop) continue;
        if (paintSurfaceVoxel(4, gy)) voxelsTinted += 1;
      }
    } else {
      for (let dy = -3; dy <= 3; dy += 1) {
        const gy = fm.yTop + dy;
        if (gy === fm.yTop || gy === fm.yBot) continue; // skip recessed eye socket
        if (paintSurfaceVoxel(4, gy)) voxelsTinted += 1;
      }
    }
  } else if (pKind === 'steppe_chevron_R') {
    const pts = [[4, fm.yBot - 3], [5, fm.yBot - 2], [6, fm.yBot - 3], [5, fm.yBot - 4], [6, fm.yBot - 5]];
    for (const [gx, gy] of pts) {
      if (paintSurfaceVoxel(gx, gy)) voxelsTinted += 1;
    }
  } else if (pKind === 'forehead_diamond') {
    const cy = fm.faceStyle === 'planar_noir' ? fm.browBaseY : (fm.browBaseY + 2);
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
  } else if (pKind === 'nose_bridge_slash') {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (paintSurfaceVoxel(dx, fm.yBot - 2, fm.fzV + 3, fm.fzV - 2)) voxelsTinted += 1;
    }
  } else if (pKind === 'temple_rune_bilateral') {
    for (const sgn of [-1, 1]) {
      const pts = [
        [sgn * 7, fm.yTop + 2],
        [sgn * 7, fm.yTop + 1],
        [sgn * 8, fm.yTop],
        [sgn * 7, fm.yTop - 1],
        [sgn * 7, fm.yTop - 2],
      ];
      for (const [gx, gy] of pts) {
        if (paintSurfaceVoxel(gx, gy, fm.fzV + 1, fm.fzV - 6)) voxelsTinted += 1;
      }
    }
  } else if (pKind === 'goliath_lithic_bands') {
    for (const sgn of [-1, 1]) {
      for (let dx = 4; dx <= 8; dx += 1) {
        if (paintSurfaceVoxel(sgn * dx, fm.yBot - 2, fm.fzV + 2, fm.fzV - 5)) voxelsTinted += 1;
        if (paintSurfaceVoxel(sgn * dx, fm.yBot - 4, fm.fzV + 2, fm.fzV - 5)) voxelsTinted += 1;
      }
    }
    const browY = fm.browBaseY + (fm.faceStyle === 'planar_noir' ? 1 : 2);
    for (let dx = -2; dx <= 2; dx += 1) {
      if (paintSurfaceVoxel(dx, browY, fm.fzV + 2, fm.fzV - 3)) voxelsTinted += 1;
    }
  } else if (pKind === 'forge_burn_scar') {
    const pts = [
      [-6, fm.yTop + 2], [-5, fm.yTop + 1], [-6, fm.yBot - 1],
      [-5, fm.yBot - 2], [-4, fm.yBot - 2], [-5, fm.yBot - 3],
      [-4, fm.yBot - 3], [-3, fm.yBot - 4], [-5, fm.yBot - 4],
    ];
    for (const [gx, gy] of pts) {
      if (paintSurfaceVoxel(gx, gy, fm.fzV + 2, fm.fzV - 4)) voxelsTinted += 1;
    }
  } else if (pKind === 'frostbite_blush') {
    for (let dx = -6; dx <= 6; dx += 1) {
      if (Math.abs(dx) === 1 || Math.abs(dx) === 0) {
        if (paintSurfaceVoxel(dx, fm.yBot - 2, fm.fzV + 3, fm.fzV - 2)) voxelsTinted += 1;
      } else if (Math.abs(dx) >= 3 && Math.abs(dx) <= 6) {
        if (paintSurfaceVoxel(dx, fm.yBot - 2, fm.fzV + 2, fm.fzV - 4)) voxelsTinted += 1;
        if (paintSurfaceVoxel(dx, fm.yBot - 3, fm.fzV + 2, fm.fzV - 4)) voxelsTinted += 1;
      }
    }
  } else if (pKind === 'druid_vine_tattoo') {
    for (const sgn of [-1, 1]) {
      const pts = [
        [sgn * 7, fm.yTop + 1], [sgn * 6, fm.yTop + 1],
        [sgn * 7, fm.yBot - 1], [sgn * 6, fm.yBot - 2],
        [sgn * 5, fm.yBot - 3], [sgn * 6, fm.yBot - 4],
      ];
      for (const [gx, gy] of pts) {
        if (paintSurfaceVoxel(gx, gy, fm.fzV + 2, fm.fzV - 5)) voxelsTinted += 1;
      }
    }
  } else if (pKind === 'drow_house_sigil') {
    const cy = fm.faceStyle === 'planar_noir' ? fm.browBaseY + 1 : fm.browBaseY + 2;
    const pts = [
      [0, cy + 1], [-1, cy], [1, cy], [-2, cy + 1], [2, cy + 1],
      [-1, cy - 1], [1, cy - 1], [0, cy - 1],
    ];
    for (const [gx, gy] of pts) {
      if (paintSurfaceVoxel(gx, gy, fm.fzV + 2, fm.fzV - 3)) voxelsTinted += 1;
    }
  } else if (pKind === 'astral_starchart') {
    const cy = fm.faceStyle === 'planar_noir' ? fm.browBaseY + 1 : fm.browBaseY + 2;
    const pts = [
      [0, cy + 1], [-2, cy], [2, cy], [-4, cy + 1], [4, cy + 1],
      [-6, fm.yBot - 2], [6, fm.yBot - 2], [-5, fm.yBot - 4], [5, fm.yBot - 4],
    ];
    for (const [gx, gy] of pts) {
      if (paintSurfaceVoxel(gx, gy, fm.fzV + 2, fm.fzV - 5)) voxelsTinted += 1;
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

// ============================================================================
// 6. 3D SCULPTED FACE ACCESSORIES (Monocle, Eyepatch, Tinker Goggles, Chain)
// ============================================================================

/**
 * Sculpts a 3D standalone face accessory mounted on `head.face` or `head.crown`
 * using canonical metal / leather / crystal materials (ZERO `matte_voxel`).
 */
function sculptPlanarNoirFaceAccessoryComponent(brush, preset, fm, options = {}) {
  const hw = fm.planarHalfW ?? 9;
  const fzV = fm.fzV ?? 9;
  const bz = fm.planarBackZ ?? -7;
  const yBot = fm.yBot ?? 158;
  const yTop = fm.yTop ?? 161;
  const browBaseY = fm.browBaseY ?? (yTop + 2);
  const leftBox = fm.eyeBoxesV?.[0] || { bx0: -5, bx1: -4, yBot, yTop };
  const rightBox = fm.eyeBoxesV?.[1] || { bx0: 4, bx1: 5, yBot, yTop };

  const brassHex = normalizeHexNumber(options.metalColorHex ?? options.brassHex, 0xd8a846);
  const brassHiHex = scaleLinearHex(brassHex, 1.25);
  const leatherHex = normalizeHexNumber(options.leatherColorHex, 0x3b271c);
  const leatherDarkHex = scaleLinearHex(leatherHex, 0.72);
  const lensCyanHex = 0x70d8f0;
  const jewelHex = normalizeHexNumber(options.jewelColorHex, 0x2ec4a6);
  const kind = preset.styleKind;

  if (kind === 'monocle_brass') {
    const rx0 = rightBox.bx0 - 1;
    const rx1 = rightBox.bx1 + 1;
    const rz = fzV + 1;
    brush.boxV(rx0, yTop + 1, rz, rx1, yTop + 1, rz, brassHiHex, 'brass_metal');
    brush.boxV(rx0, yBot - 1, rz, rx1, yBot - 1, rz, brassHex, 'brass_metal');
    brush.boxV(rx0, yBot - 1, rz, rx0, yTop + 1, rz, brassHex, 'brass_metal');
    brush.boxV(rx1, yBot - 1, rz, rx1, yTop + 1, rz, brassHiHex, 'brass_metal');
    brush.setV(rx1, yTop + 1, rz, lensCyanHex, 'glaze_gem');
    // Clean geometric brass temple arm back to ear
    brush.boxV(rx1 + 1, yBot, fzV, hw + 1, yBot, fzV, brassHex, 'brass_metal');
    brush.boxV(hw + 1, yBot, 0, hw + 1, yBot, fzV, brassHiHex, 'brass_metal');
  } else if (kind === 'eyepatch_left') {
    const lx0 = leftBox.bx0;
    const lx1 = leftBox.bx1;
    const pz = fzV + 1;
    brush.boxV(lx0, yBot, pz, lx1, yTop, pz, leatherHex, 'tanned_leather');
    brush.boxV(lx0 - 1, yBot + 1, pz, lx0 - 1, yTop, pz, leatherDarkHex, 'tanned_leather');
    brush.setV(lx0, yTop, pz, brassHex, 'brass_metal');
    // Clean planar head wrap strap around flat cranium
    const strapY = browBaseY + 1;
    brush.boxV(-(hw + 1), strapY, bz - 1, hw + 1, strapY, bz - 1, leatherDarkHex, 'tanned_leather');
    brush.boxV(-(hw + 1), strapY, bz - 1, -(hw + 1), strapY, fzV, leatherDarkHex, 'tanned_leather');
    brush.boxV(hw + 1, strapY, bz - 1, hw + 1, strapY, fzV, leatherDarkHex, 'tanned_leather');
    brush.boxV(-(hw + 1), yTop, fzV, lx0 - 1, strapY, fzV, leatherDarkHex, 'tanned_leather');
    brush.boxV(lx1, strapY, fzV + 1, hw + 1, strapY, fzV + 1, leatherDarkHex, 'tanned_leather');
    brush.boxV(lx1, yTop, pz, lx1, strapY, pz, leatherDarkHex, 'tanned_leather');
  } else if (kind === 'tinker_goggles') {
    const gY = browBaseY + 2;
    const gZ = fzV + 1;
    // Planar wrap leather strap
    brush.boxV(-(hw + 2), gY, bz - 2, hw + 2, gY + 1, bz - 1, leatherHex, 'tanned_leather');
    brush.boxV(-(hw + 2), gY, bz - 2, -(hw + 1), gY + 1, fzV + 1, leatherHex, 'tanned_leather');
    brush.boxV(hw + 1, gY, bz - 2, hw + 2, gY + 1, fzV + 1, leatherHex, 'tanned_leather');
    for (const sgn of [-1, 1]) {
      const cxG = sgn * 4;
      brush.boxV(cxG - 2, gY - 1, gZ, cxG + 2, gY + 2, gZ + 1, brassHex, 'brass_metal');
      brush.boxV(cxG - 1, gY, gZ + 1, cxG + 1, gY + 1, gZ + 1, lensCyanHex, 'glaze_gem');
    }
    brush.boxV(-1, gY, gZ, 1, gY + 1, gZ + 1, brassHiHex, 'brass_metal');
  } else if (kind === 'forehead_chain') {
    const bandY = browBaseY + 2;
    brush.boxV(-(hw + 1), bandY, bz - 1, hw + 1, bandY, bz - 1, brassHex, 'brass_metal');
    brush.boxV(-(hw + 1), bandY, bz - 1, -(hw + 1), bandY, fzV + 1, brassHex, 'brass_metal');
    brush.boxV(hw + 1, bandY, bz - 1, hw + 1, bandY, fzV + 1, brassHex, 'brass_metal');
    brush.boxV(-(hw + 1), bandY, fzV + 1, hw + 1, bandY, fzV + 1, brassHiHex, 'brass_metal');
    brush.boxV(-1, bandY - 2, fzV + 1, 1, bandY - 1, fzV + 1, brassHex, 'brass_metal');
    brush.boxV(0, bandY - 2, fzV + 1, 0, bandY - 1, fzV + 1, jewelHex, 'glaze_gem');
  } else if (kind === 'iron_halfmask') {
    const ironHex = 0x4b5563;
    const ironHi = 0x7c8694;
    const maskTop = yBot - 1;
    const maskBot = Math.max(4, Math.round((fm.chinY ?? 0.04) / (fm.vs ?? 0.01)) + 1);
    const mz = fzV + 1;
    brush.boxV(-(hw - 2), maskBot, mz, hw - 2, maskTop, mz + 1, ironHex, 'forged_metal');
    brush.boxV(-2, maskTop, mz + 1, 2, maskTop + 1, mz + 1, ironHi, 'forged_metal');
    brush.boxV(-(hw - 3), maskBot, mz + 1, hw - 3, maskBot + 1, mz + 1, ironHi, 'forged_metal');
    for (const sgn of [-1, 1]) {
      brush.setV(sgn * (hw - 3), maskTop - 1, mz + 1, brassHex, 'brass_metal');
      const sx = sgn < 0 ? -(hw + 1) : hw + 1;
      brush.boxV(sgn < 0 ? sx : hw - 2, maskTop - 2, fzV, sgn < 0 ? -(hw - 2) : sx, maskTop - 1, mz, leatherDarkHex, 'tanned_leather');
      brush.boxV(sx, maskTop - 2, bz - 1, sx, maskTop - 1, fzV, leatherDarkHex, 'tanned_leather');
    }
    brush.boxV(-(hw + 1), maskTop - 2, bz - 1, hw + 1, maskTop - 1, bz - 1, leatherDarkHex, 'tanned_leather');
  } else if (kind === 'scholar_spectacles') {
    const sz = fzV + 1;
    for (const box of [leftBox, rightBox]) {
      const fx0 = box.bx0 - 1;
      const fx1 = box.bx1 + 1;
      brush.boxV(fx0, yTop + 1, sz, fx1, yTop + 1, sz, brassHiHex, 'brass_metal');
      brush.boxV(fx0, yBot - 1, sz, fx1, yBot - 1, sz, brassHex, 'brass_metal');
      brush.boxV(fx0, yBot - 1, sz, fx0, yTop + 1, sz, brassHex, 'brass_metal');
      brush.boxV(fx1, yBot - 1, sz, fx1, yTop + 1, sz, brassHiHex, 'brass_metal');
      brush.setV(fx1, yTop + 1, sz, lensCyanHex, 'glaze_gem');
    }
    // Nose bridge connecting left & right frames cleanly above cornea
    brush.boxV(leftBox.bx1 + 1, yTop, sz, rightBox.bx0 - 1, yTop, sz, brassHiHex, 'brass_metal');
    for (const sgn of [-1, 1]) {
      const startX = sgn < 0 ? -(hw + 1) : rightBox.bx1 + 2;
      const endX = sgn < 0 ? leftBox.bx0 - 2 : hw + 1;
      brush.boxV(startX, yTop, fzV, endX, yTop, fzV, brassHex, 'brass_metal');
      const ex = sgn < 0 ? -(hw + 1) : hw + 1;
      brush.boxV(ex, yTop, 0, ex, yTop, fzV, brassHiHex, 'brass_metal');
    }
  }

  return deepFreeze({
    entryId: preset.accessoryId,
    componentType: 'face_accessory',
    faceStyle: 'planar_noir',
    accessoryId: preset.accessoryId,
    anchorId: preset.anchorId,
    mountSlot: preset.mountSlot,
    coversLeftEyeOnly: Boolean(preset.coversLeftEyeOnly),
    materials: [...preset.materials],
    paletteSlots: [...preset.paletteSlots],
  });
}

export function sculptFaceAccessoryComponent(brush, options = {}) {
  const preset = getFaceAccessoryPreset(options.faceAccessoryId ?? options.accessoryId);
  if (!preset) return null;

  const { vs } = brush;
  const fm = options.faceMetrics || makeDefaultFaceMetrics(options.landmarks, vs);
  if (isPlanarNoirStyle(options, fm)) {
    return sculptPlanarNoirFaceAccessoryComponent(brush, preset, fm, options);
  }
  const sXZ = fm.headXZScale;
  const fzV = fm.fzV;
  const yBot = fm.yBot;
  const yTop = fm.yTop;
  const browBaseY = fm.browBaseY;
  const bridgeHalf = fm.bridgeHalf ?? 2;

  const brassHex = normalizeHexNumber(options.metalColorHex ?? options.brassHex, 0xd8a846);
  const brassHiHex = scaleLinearHex(brassHex, 1.25);
  const leatherHex = normalizeHexNumber(options.leatherColorHex, 0x3b271c);
  const leatherDarkHex = scaleLinearHex(leatherHex, 0.72);
  const lensCyanHex = 0x70d8f0;
  const jewelHex = normalizeHexNumber(options.jewelColorHex, 0x2ec4a6);

  const kind = preset.styleKind;
  if (kind === 'monocle_brass') {
    // Brass monocle frame around RIGHT eye (gx = +2..+5, NEVER blocking cornea center)
    const rx0 = bridgeHalf - 1;
    const rx1 = bridgeHalf + 4;
    const rz = fzV + 1;
    for (let gx = rx0; gx <= rx1; gx += 1) {
      brush.setV(gx, yTop + 1, rz, brassHiHex, 'brass_metal');
      brush.setV(gx, yBot - 1, rz, brassHex, 'brass_metal');
    }
    for (let gy = yBot - 1; gy <= yTop + 1; gy += 1) {
      brush.setV(rx0, gy, rz, brassHex, 'brass_metal');
      brush.setV(rx1, gy, rz, brassHiHex, 'brass_metal');
    }
    // Delicate glint crystal edge on upper rim so all 8 right-eye cornea voxels shine cleanly
    brush.setV(rx1 - 1, yTop + 1, rz, lensCyanHex, 'glaze_gem');
    // Continuous brass chain curving down right cheek to ear anchor
    const earX = Math.round((fm.earX ?? 0.098 * sXZ) / vs);
    const chainPts = [
      [rx1 + 1, yBot, fzV],
      [rx1 + 1, yBot - 1, fzV - 1],
      [rx1 + 2, yBot - 2, fzV - 2],
      [rx1 + 2, yBot - 3, fzV - 4],
      [Math.min(earX, rx1 + 3), yBot - 3, fzV - 6],
      [Math.min(earX, rx1 + 3), yBot - 2, fzV - 8],
      [Math.min(earX, rx1 + 3), yBot - 1, fzV - 10],
    ];
    for (let i = 0; i < chainPts.length; i += 1) {
      const [px, py, pz] = chainPts[i];
      if (i > 0) {
        const [ox, oy, oz] = chainPts[i - 1];
        const steps = Math.max(Math.abs(px - ox), Math.abs(py - oy), Math.abs(pz - oz));
        for (let s = 1; s <= steps; s += 1) {
          const t = s / steps;
          const ix = Math.round(ox + (px - ox) * t);
          const iy = Math.round(oy + (py - oy) * t);
          const iz = Math.round(oz + (pz - oz) * t);
          brush.setV(ix, iy, iz, s % 2 === 0 ? brassHiHex : brassHex, 'brass_metal');
        }
      } else {
        brush.setV(px, py, pz, brassHiHex, 'brass_metal');
      }
    }
  } else if (kind === 'eyepatch_left') {
    // Sculpted dark leather patch sealing ONLY the LEFT eye (gx = -5..-2), RIGHT eye stays 100% open!
    const lx0 = -(bridgeHalf + 3);
    const lx1 = -bridgeHalf;
    const pz = fzV + 1;
    brush.boxV(lx0, yBot, pz, lx1, yTop, pz, leatherHex, 'tanned_leather');
    brush.boxV(lx0 + 1, yBot - 1, pz, lx1 - 1, yBot - 1, pz, leatherDarkHex, 'tanned_leather');
    brush.boxV(lx0 + 1, yTop + 1, pz, lx1 - 1, yTop + 1, pz, leatherDarkHex, 'tanned_leather');
    brush.setV(lx0, yTop, pz, brassHex, 'brass_metal'); // small brass strap rivet
    // Continuous leather head strap wrapping seamlessly from eyepatch around the cranium
    const strapY = Math.round((fm.chinY + fm.headH * 0.64) / vs);
    brush.boxV(lx1, yTop + 1, pz, lx1 + 1, yTop + 1, pz, leatherDarkHex, 'tanned_leather');
    const segs = 28;
    const strapPts = [];
    for (let i = 0; i <= segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      const px = Math.cos(a) * (0.104 * sXZ);
      const pzM = -0.008 * sXZ + Math.sin(a) * (Math.sin(a) > 0 ? 0.106 * sXZ : 0.118 * sXZ);
      strapPts.push([px, strapY * vs, pzM]);
    }
    for (let i = 0; i < segs; i += 1) {
      // Leave clean open arc across the front center above the right eye; strap joins diagonally from patch edges
      const aMid = ((i + 0.5) / segs) * Math.PI * 2;
      if (aMid > Math.PI * 0.12 && aMid < Math.PI * 0.88) continue;
      brush.capsuleM(strapPts[i], strapPts[i + 1], 0.009, 0.009, leatherDarkHex, 'tanned_leather');
    }
    // Left temple diagonal strap from outer eyepatch edge to left side of wrap band
    const leftBandPt = strapPts[Math.round(segs * 0.5)];
    brush.capsuleM(
      [(lx0 - 0.1) * vs, (yTop + 0.5) * vs, pz * vs],
      [-0.098 * sXZ, strapY * vs, 0.045 * sXZ],
      0.009,
      0.009,
      leatherDarkHex,
      'tanned_leather'
    );
    brush.capsuleM(
      [-0.098 * sXZ, strapY * vs, 0.045 * sXZ],
      leftBandPt,
      0.009,
      0.009,
      leatherDarkHex,
      'tanned_leather'
    );
    // Right temple diagonal strap from inner top eyepatch edge up across forehead to right side of wrap band
    const rightBandPt = strapPts[0];
    brush.capsuleM(
      [(lx1 + 0.5) * vs, (yTop + 1.0) * vs, pz * vs],
      [0.096 * sXZ, strapY * vs, 0.045 * sXZ],
      0.009,
      0.009,
      leatherDarkHex,
      'tanned_leather'
    );
    brush.capsuleM(
      [0.096 * sXZ, strapY * vs, 0.045 * sXZ],
      rightBandPt,
      0.009,
      0.009,
      leatherDarkHex,
      'tanned_leather'
    );
  } else if (kind === 'tinker_goggles') {
    // Brass-rimmed dual tinker goggles resting cleanly ABOVE the brows/eyes on forehead!
    const gY = browBaseY + 3;
    const gZ = fzV + 1;
    // Wrapping leather strap around upper forehead/cranium
    const segs = 28;
    for (let i = 0; i < segs; i += 1) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const p0 = [Math.cos(a0) * 0.108 * sXZ, gY * vs, -0.008 * sXZ + Math.sin(a0) * (Math.sin(a0) >= 0 ? 0.105 * sXZ : 0.118 * sXZ)];
      const p1 = [Math.cos(a1) * 0.108 * sXZ, gY * vs, -0.008 * sXZ + Math.sin(a1) * (Math.sin(a1) >= 0 ? 0.105 * sXZ : 0.118 * sXZ)];
      brush.capsuleM(p0, p1, 0.011, 0.011, leatherHex, 'tanned_leather');
    }
    // Twin brass goggle bezels + luminous cyan crystal lenses
    for (const sgn of [-1, 1]) {
      const cxG = sgn * 4;
      brush.boxV(cxG - 2, gY - 2, gZ, cxG + 2, gY + 2, gZ + 1, brassHex, 'brass_metal');
      brush.boxV(cxG - 1, gY - 1, gZ + 1, cxG + 1, gY + 1, gZ + 1, lensCyanHex, 'glaze_gem');
      brush.setV(cxG - 1, gY + 1, gZ + 1, 0xd8f8ff, 'glaze_gem');
    }
    // Center brass bridge clasp
    brush.boxV(-1, gY - 1, gZ, 1, gY + 1, gZ + 1, brassHiHex, 'brass_metal');
  } else if (kind === 'forehead_chain') {
    // Regal draped gold/brass forehead chain + emerald/teal teardrop forehead jewel
    const bandY = browBaseY + 3;
    const segs = 28;
    for (let i = 0; i < segs; i += 1) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const p0 = [Math.cos(a0) * 0.105 * sXZ, bandY * vs, -0.008 * sXZ + Math.sin(a0) * (Math.sin(a0) >= 0 ? 0.101 * sXZ : 0.114 * sXZ)];
      const p1 = [Math.cos(a1) * 0.105 * sXZ, bandY * vs, -0.008 * sXZ + Math.sin(a1) * (Math.sin(a1) >= 0 ? 0.101 * sXZ : 0.114 * sXZ)];
      brush.capsuleM(p0, p1, 0.007, 0.007, i % 2 === 0 ? brassHiHex : brassHex, 'brass_metal');
    }
    // Center forehead teardrop jewel pendant hanging cleanly above brow line
    brush.boxV(-1, bandY - 1, fzV + 1, 1, bandY, fzV + 1, brassHiHex, 'brass_metal');
    brush.setV(0, bandY - 1, fzV + 1, jewelHex, 'glaze_gem');
    brush.setV(0, bandY - 2, fzV + 1, jewelHex, 'glaze_gem');
    brush.setV(-1, bandY - 2, fzV + 1, brassHex, 'brass_metal');
    brush.setV(1, bandY - 2, fzV + 1, brassHex, 'brass_metal');
  } else if (kind === 'iron_halfmask') {
    const ironHex = 0x4b5563;
    const ironHi = 0x7c8694;
    const maskTop = yBot - 1;
    const maskBot = Math.max(4, Math.round(fm.chinY / vs) + 1);
    const mz = fzV + 1;
    brush.boxV(-6, maskBot, mz, 6, maskTop, mz + 1, ironHex, 'forged_metal');
    brush.boxV(-2, maskTop, mz + 1, 2, maskTop + 1, mz + 1, ironHi, 'forged_metal');
    brush.boxV(-4, maskBot, mz + 1, 4, maskBot + 1, mz + 1, ironHi, 'forged_metal');
    for (const sgn of [-1, 1]) {
      brush.setV(sgn * 5, maskTop - 1, mz + 1, brassHex, 'brass_metal');
      brush.capsuleM(
        [sgn * 6 * vs, (maskTop - 1) * vs, mz * vs],
        [sgn * 0.104 * sXZ, (maskTop - 1) * vs, 0.030 * sXZ],
        0.008,
        0.008,
        leatherDarkHex,
        'tanned_leather'
      );
      brush.capsuleM(
        [sgn * 0.104 * sXZ, (maskTop - 1) * vs, 0.030 * sXZ],
        [sgn * 0.098 * sXZ, (maskTop - 1) * vs, -0.056 * sXZ],
        0.008,
        0.008,
        leatherDarkHex,
        'tanned_leather'
      );
    }
    brush.capsuleM(
      [-0.098 * sXZ, (maskTop - 1) * vs, -0.056 * sXZ],
      [0.098 * sXZ, (maskTop - 1) * vs, -0.056 * sXZ],
      0.008,
      0.008,
      leatherDarkHex,
      'tanned_leather'
    );
  } else if (kind === 'scholar_spectacles') {
    const rz = fzV + 1;
    for (const sgn of [-1, 1]) {
      const fx0 = sgn < 0 ? -(bridgeHalf + 4) : bridgeHalf - 1;
      const fx1 = sgn < 0 ? -(bridgeHalf - 1) : bridgeHalf + 4;
      for (let gx = fx0; gx <= fx1; gx += 1) {
        brush.setV(gx, yTop + 1, rz, brassHiHex, 'brass_metal');
        brush.setV(gx, yBot - 1, rz, brassHex, 'brass_metal');
      }
      for (let gy = yBot - 1; gy <= yTop + 1; gy += 1) {
        brush.setV(fx0, gy, rz, brassHex, 'brass_metal');
        brush.setV(fx1, gy, rz, brassHiHex, 'brass_metal');
      }
      brush.setV(sgn < 0 ? fx0 + 1 : fx1 - 1, yTop + 1, rz, lensCyanHex, 'glaze_gem');
      // Continuous brass temple arm back to ear anchor
      const earX = Math.round((fm.earX ?? 0.098 * sXZ) / vs);
      const outerX = sgn < 0 ? fx0 : fx1;
      brush.capsuleM(
        [outerX * vs, yTop * vs, rz * vs],
        [sgn * (earX * vs), yTop * vs, -0.010 * sXZ],
        0.006,
        0.006,
        brassHex,
        'brass_metal'
      );
    }
    // Center brass bridge over nose
    brush.boxV(-(bridgeHalf - 1), yTop, rz, bridgeHalf - 1, yTop, rz, brassHiHex, 'brass_metal');
  }

  return deepFreeze({
    entryId: preset.accessoryId,
    componentType: 'face_accessory',
    accessoryId: preset.accessoryId,
    anchorId: preset.anchorId,
    mountSlot: preset.mountSlot,
    coversLeftEyeOnly: Boolean(preset.coversLeftEyeOnly),
    materials: [...preset.materials],
    paletteSlots: [...preset.paletteSlots],
  });
}

export function buildStandaloneFaceAccessoryComponent(options = {}) {
  const vs = options.voxelSizeMeters ?? VOXEL_SIZE_METERS;
  const grid = new VoxelCraftGrid(36, 36, 36, {
    voxelSizeMeters: vs,
    materialKeys: [...HEAD_MATERIAL_KEYS],
  });
  const cx = 18;
  const cz = 18;
  const chinY = 0.06;
  const fm = {
    chinY,
    crownY: chinY + 0.24,
    headH: 0.24,
    headXZScale: 1.0,
    eyeCenterY: chinY + 0.11,
    eyeCenterV: 17,
    yBot: 16,
    yTop: 17,
    browBaseY: 19,
    mouthY: 10,
    fzV: 10,
    corneaZ: 9,
    bridgeHalf: 2,
    earX: 0.098,
    earY: chinY + 0.102,
  };
  const brush = createComponentBrush(grid, cx, cz, vs);
  const meta = sculptFaceAccessoryComponent(brush, {
    faceAccessoryId: 'acc_monocle_brass_01',
    ...options,
    faceMetrics: fm,
  });
  return {
    grid,
    cx,
    cz,
    meta,
  };
}

// ============================================================================
// 7. V7 HYBRID OPTION-3 (1.25 CM / 34x38x34 CANVAS, 16x20 SKULL) SYSTEM
//    8 Sculpted Option-B Face Shapes | 24 Option-A Fuller-Volume Hairstyles
//    8 Sculpted Beards | 16 Hair Colors | 12 Hair-Harmonized Eyebrows
//    16 Orthogonal Eye Styles (pixel/narrow/balanced/rpg_exotic) | 16 Iris Colors
//    10 Option-B Sculpted Noses | 10 Orthogonal Mouths | 12 Lip Colors
//    12 High-Contrast Expressions + Creature-Style Skin-Eyelid Shutter Blink
//    Zero `three` imports; ZERO `matte_voxel`; pure VoxelCraftGrid compatible!
// ============================================================================

export const OPTION3_FACE_STYLE_ID = 'v7_option3';
export const OPTION3_VOXEL_PITCH_M = 0.0625 / 5; // 0.0125 m = 1.25 cm exact
export const OPTION3_BODY_PITCH_M = 0.0625 / 2;  // 0.03125 m = 3.125 cm exact
export const OPTION3_HAND_PITCH_M = 0.0625 / 4;  // 0.015625 m = 1.5625 cm exact

export const OPTION3_MAT_KEYS = Object.freeze([
  'fabric',
  'silk',
  'leather',
  'hair_strand',
  'forged_metal',
  'brass',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
  'fur',
  'emissive_rune',
]);

const OPT3_GX = 34;
const OPT3_GY = 38;
const OPT3_GZ = 34;
const OPT3_CX = 17.0; // Exact bilateral symmetry: x=16 (-0.5) mirrors x=17 (+0.5)
const OPT3_Y_BASE = 8; // Chin at y=8, skull top at y=27 (20 vox = 25.0 cm exact)
const OPT3_Z_BACK = 11;
const OPT3_Z_FACE = 26;
const OPT3_HEAD_PIVOT = Object.freeze([OPT3_CX, OPT3_Y_BASE + 0.5, OPT3_Z_BACK + 7.2]);

export const OPTION3_FACE_SHAPES_8 = Object.freeze([
  Object.freeze({
    id: 'oval_balanced',
    labelZh: '匀称鹅蛋',
    label: 'Oval Balanced',
    widths: (ly, isM) => {
      const m = isM ? 0.35 : 0.0;
      if (ly === 0) return 2.9 + m;
      if (ly === 1) return 4.2 + m;
      if (ly === 2) return 5.2 + m;
      if (ly === 3) return 6.0 + m * 0.7;
      if (ly === 4) return 6.7 + m * 0.5;
      if (ly === 5) return 7.15 + m * 0.3;
      if (ly <= 13) return 7.5;
      if (ly === 14) return 7.35;
      if (ly === 15) return 7.1;
      if (ly === 16) return 6.7;
      if (ly === 17) return 6.0;
      if (ly === 18) return 4.9;
      return 3.4;
    },
    jawExp: 2.5,
    cheekExp: 2.6,
    chinForwardBias: 0.0,
    browRidgeBias: 0.0,
    elvenEars: false,
  }),
  Object.freeze({
    id: 'angular_heroic',
    labelZh: '英朗棱颌',
    label: 'Angular Heroic',
    widths: (ly, isM) => {
      const m = isM ? 0.3 : 0.0;
      if (ly === 0) return 3.0 + m;
      if (ly === 1) return 4.5 + m;
      if (ly === 2) return 5.7 + m;
      if (ly === 3) return 6.5 + m * 0.6;
      if (ly === 4) return 6.8 + m * 0.4;
      if (ly === 5) return 7.1 + m * 0.2;
      if (ly === 6) return 7.4;
      if (ly >= 7 && ly <= 10) return 7.8;
      if (ly <= 14) return 7.5;
      if (ly === 15) return 7.15;
      if (ly === 16) return 6.7;
      if (ly === 17) return 6.0;
      if (ly === 18) return 4.9;
      return 3.4;
    },
    jawExp: 3.3,
    cheekExp: 2.75,
    chinForwardBias: 0.45,
    browRidgeBias: 0.55,
    elvenEars: false,
  }),
  Object.freeze({
    id: 'soft_round',
    labelZh: '温润圆颜',
    label: 'Soft Round',
    widths: (ly) => {
      if (ly === 0) return 4.2;
      if (ly === 1) return 5.6;
      if (ly === 2) return 6.7;
      if (ly === 3) return 7.5;
      if (ly === 4) return 8.0;
      if (ly <= 11) return 8.3;
      if (ly <= 14) return 8.0;
      if (ly === 15) return 7.5;
      if (ly === 16) return 6.9;
      if (ly === 17) return 6.1;
      if (ly === 18) return 4.9;
      return 3.4;
    },
    jawExp: 2.1,
    cheekExp: 2.25,
    chinForwardBias: -0.3,
    browRidgeBias: -0.3,
    elvenEars: false,
  }),
  Object.freeze({
    id: 'noble_slender',
    labelZh: '清雅修颜',
    label: 'Noble Slender',
    widths: (ly, isM) => {
      const m = isM ? 0.2 : 0.0;
      if (ly === 0) return 2.15 + m;
      if (ly === 1) return 3.35 + m;
      if (ly === 2) return 4.4 + m;
      if (ly === 3) return 5.3 + m * 0.6;
      if (ly === 4) return 6.0 + m * 0.4;
      if (ly === 5) return 6.55 + m * 0.2;
      if (ly === 6) return 6.95;
      if (ly >= 7 && ly <= 12) return 7.2;
      if (ly <= 14) return 7.1;
      if (ly === 15) return 6.8;
      if (ly === 16) return 6.35;
      if (ly === 17) return 5.65;
      if (ly === 18) return 4.65;
      return 3.2;
    },
    jawExp: 2.45,
    cheekExp: 2.65,
    chinForwardBias: 0.2,
    browRidgeBias: 0.1,
    elvenEars: false,
  }),
  Object.freeze({
    id: 'square_sturdy',
    labelZh: '方颌坚毅',
    label: 'Square Sturdy',
    widths: (ly) => {
      if (ly === 0) return 5.5;
      if (ly === 1) return 6.9;
      if (ly === 2) return 7.55;
      if (ly === 3) return 7.8;
      if (ly === 4) return 7.95;
      if (ly <= 14) return 8.05;
      if (ly === 15) return 7.65;
      if (ly === 16) return 7.15;
      if (ly === 17) return 6.45;
      if (ly === 18) return 5.3;
      return 3.8;
    },
    jawExp: 4.4,
    cheekExp: 3.3,
    chinForwardBias: 0.5,
    browRidgeBias: 0.65,
    elvenEars: false,
  }),
  Object.freeze({
    id: 'heart_delicate',
    labelZh: '灵秀心形',
    label: 'Heart Delicate',
    widths: (ly) => {
      if (ly === 0) return 1.65;
      if (ly === 1) return 2.9;
      if (ly === 2) return 4.1;
      if (ly === 3) return 5.2;
      if (ly === 4) return 6.1;
      if (ly === 5) return 6.85;
      if (ly === 6) return 7.4;
      if (ly >= 7 && ly <= 13) return 7.9;
      if (ly <= 15) return 7.8;
      if (ly === 16) return 7.25;
      if (ly === 17) return 6.45;
      if (ly === 18) return 5.25;
      return 3.6;
    },
    jawExp: 2.2,
    cheekExp: 2.5,
    chinForwardBias: 0.2,
    browRidgeBias: -0.2,
    elvenEars: false,
  }),
  Object.freeze({
    id: 'elven_tapered',
    labelZh: '精灵纤颌',
    label: 'Elven Tapered',
    widths: (ly) => {
      if (ly === 0) return 1.6;
      if (ly === 1) return 2.65;
      if (ly === 2) return 3.75;
      if (ly === 3) return 4.75;
      if (ly === 4) return 5.55;
      if (ly === 5) return 6.15;
      if (ly === 6) return 6.6;
      if (ly >= 7 && ly <= 11) return 7.05;
      if (ly <= 14) return 6.95;
      if (ly === 15) return 6.65;
      if (ly === 16) return 6.2;
      if (ly === 17) return 5.5;
      if (ly === 18) return 4.5;
      return 3.1;
    },
    jawExp: 2.4,
    cheekExp: 2.6,
    chinForwardBias: 0.25,
    browRidgeBias: 0.0,
    elvenEars: true,
  }),
  Object.freeze({
    id: 'broad_jaw',
    labelZh: '雄阔宽颌',
    label: 'Broad Jaw',
    widths: (ly) => {
      if (ly === 0) return 6.0;
      if (ly === 1) return 7.4;
      if (ly === 2) return 8.1;
      if (ly === 3) return 8.4;
      if (ly === 4) return 8.5;
      if (ly <= 13) return 8.45;
      if (ly === 14) return 8.2;
      if (ly === 15) return 7.8;
      if (ly === 16) return 7.25;
      if (ly === 17) return 6.55;
      if (ly === 18) return 5.4;
      return 3.9;
    },
    jawExp: 4.1,
    cheekExp: 3.15,
    chinForwardBias: 0.6,
    browRidgeBias: 0.72,
    elvenEars: false,
  }),
]);

export const OPTION3_HAIRSTYLES_24 = Object.freeze([
  Object.freeze({ id: 'short_crop', labelZh: '利落短发', label: 'Short Crop', genderHint: 'male' }),
  Object.freeze({ id: 'tousled_bangs', labelZh: '蓬松碎刘海', label: 'Tousled Bangs', genderHint: 'unisex' }),
  Object.freeze({ id: 'slick_back', labelZh: '背梳干练', label: 'Slick Back', genderHint: 'male' }),
  Object.freeze({ id: 'side_swept', labelZh: '侧分流海', label: 'Side Swept', genderHint: 'unisex' }),
  Object.freeze({ id: 'high_ponytail', labelZh: '高束马尾', label: 'High Ponytail', genderHint: 'female' }),
  Object.freeze({ id: 'twin_tails', labelZh: '灵动双马尾', label: 'Twin Tails', genderHint: 'female' }),
  Object.freeze({ id: 'braided_crown', labelZh: '盘辫花冠', label: 'Braided Crown', genderHint: 'female' }),
  Object.freeze({ id: 'long_straight', labelZh: '垂顺长直', label: 'Long Straight', genderHint: 'female' }),
  Object.freeze({ id: 'wavy_shoulder', labelZh: '齐肩微卷', label: 'Wavy Shoulder', genderHint: 'female' }),
  Object.freeze({ id: 'bob_cut', labelZh: '齐耳波波', label: 'Bob Cut', genderHint: 'female' }),
  Object.freeze({ id: 'raider_mohawk', labelZh: '掠阵莫霍克', label: 'Raider Mohawk', genderHint: 'male' }),
  Object.freeze({ id: 'wild_mane', labelZh: '狂野长鬃', label: 'Wild Mane', genderHint: 'unisex' }),
  Object.freeze({ id: 'elven_cascades', labelZh: '精灵长瀑', label: 'Elven Cascades', genderHint: 'unisex' }),
  Object.freeze({ id: 'dwarven_double_braid', labelZh: '矮人双编', label: 'Dwarven Double Braid', genderHint: 'unisex' }),
  Object.freeze({ id: 'samurai_topknot', labelZh: '武士发髻', label: 'Samurai Topknot', genderHint: 'male' }),
  Object.freeze({ id: 'half_up_ribbon', labelZh: '半束绸带', label: 'Half-Up Ribbon', genderHint: 'female' }),
  Object.freeze({ id: 'textured_coils', labelZh: '蓬松卷发', label: 'Textured Coils', genderHint: 'unisex' }),
  Object.freeze({ id: 'noble_curls', labelZh: '贵族卷发', label: 'Noble Curls', genderHint: 'female' }),
  Object.freeze({ id: 'ranger_shag', labelZh: '游侠狼尾', label: 'Ranger Shag', genderHint: 'unisex' }),
  Object.freeze({ id: 'clean_shaved', labelZh: '清爽光头', label: 'Clean Shaved', genderHint: 'male' }),
  Object.freeze({ id: 'low_side_braid', labelZh: '低侧麻花辫', label: 'Low Side Braid', genderHint: 'female' }),
  Object.freeze({ id: 'double_buns', labelZh: '灵巧双丸子', label: 'Double Buns', genderHint: 'female' }),
  Object.freeze({ id: 'undercut_quiff', labelZh: '侧削背蓬', label: 'Undercut Quiff', genderHint: 'male' }),
  Object.freeze({ id: 'curtain_wolf', labelZh: '八字蓬狼尾', label: 'Curtain Wolf', genderHint: 'unisex' }),
]);

export const OPTION3_HAIRSTYLES = OPTION3_HAIRSTYLES_24;
export const OPTION3_HAIRSTYLES_20 = Object.freeze(OPTION3_HAIRSTYLES_24.slice(0, 20));

export const OPTION3_BEARDS_8 = Object.freeze([
  Object.freeze({ id: 'none', labelZh: '无胡须', label: 'None' }),
  Object.freeze({ id: 'light_stubble', labelZh: '浅青胡茬', label: 'Light Stubble' }),
  Object.freeze({ id: 'trimmed_goatee', labelZh: '修整山羊须', label: 'Trimmed Goatee' }),
  Object.freeze({ id: 'short_full', labelZh: '短络腮胡', label: 'Short Full' }),
  Object.freeze({ id: 'ranger_beard', labelZh: '游侠浓须', label: 'Ranger Beard' }),
  Object.freeze({ id: 'dwarven_twin_braid', labelZh: '矮人双辫须', label: 'Dwarven Twin Braid' }),
  Object.freeze({ id: 'imperial_mustache', labelZh: '翘尾八字胡', label: 'Imperial Mustache' }),
  Object.freeze({ id: 'sage_long', labelZh: '长者长须', label: 'Sage Long' }),
]);

export const OPTION3_EYEBROWS_12 = Object.freeze([
  Object.freeze({ id: 'pixel_dash', labelZh: '极简短眉', label: 'Pixel Dash', span: 3, thickness: 1, arch: 0, innerBias: 0, outerBias: 0, faint: false }),
  Object.freeze({ id: 'thin_arch', labelZh: '纤细微拱', label: 'Thin Arch', span: 4, thickness: 1, arch: 1, innerBias: 0, outerBias: -1, faint: false }),
  Object.freeze({ id: 'soft_straight', labelZh: '柔和平眉', label: 'Soft Straight', span: 4, thickness: 1, arch: 0, innerBias: 0, outerBias: 0, faint: false }),
  Object.freeze({ id: 'sword_angled', labelZh: '英挺剑眉', label: 'Sword Angled', span: 4, thickness: 1, arch: 0, innerBias: -1, outerBias: 1, boldMid: true }),
  Object.freeze({ id: 'thick_bushy', labelZh: '浓密粗眉', label: 'Thick Bushy', span: 4, thickness: 2, arch: 0, innerBias: 0, outerBias: 0, fullHeight: true }),
  Object.freeze({ id: 'stern_low', labelZh: '刚毅压眉', label: 'Stern Low', span: 4, thickness: 2, arch: 0, innerBias: -1, outerBias: 0, liftBias: -1 }),
  Object.freeze({ id: 'high_gentle', labelZh: '清雅高眉', label: 'High Gentle', span: 4, thickness: 1, arch: 1, innerBias: 0, outerBias: 0, liftBias: 1 }),
  Object.freeze({ id: 'feathered_curve', labelZh: '轻羽弯眉', label: 'Feathered Curve', span: 5, thickness: 1, arch: 1, innerBias: 0, outerBias: 0, feathered: true }),
  Object.freeze({ id: 'short_compact', labelZh: '俏皮短眉', label: 'Short Compact', span: 3, thickness: 1, arch: 1, innerBias: 0, outerBias: 0 }),
  Object.freeze({ id: 'faint_minimal', labelZh: '淡雅浅眉', label: 'Faint Minimal', span: 4, thickness: 1, arch: 0, innerBias: 0, outerBias: 0, faint: true }),
  Object.freeze({ id: 'split_scar', labelZh: '断痕战眉', label: 'Split Scar', span: 4, thickness: 1, arch: 0, innerBias: -1, outerBias: 0, splitScar: true }),
  Object.freeze({ id: 'expressive_curved', labelZh: '灵动弧眉', label: 'Expressive Curved', span: 4, thickness: 1, arch: 2, innerBias: 0, outerBias: -1 }),
]);

export const OPTION3_EYEBROWS_10 = OPTION3_EYEBROWS_12;

export const OPTION3_EYEBROW_ALIASES = Object.freeze({
  balanced_arch: 'thin_arch',
  heroic_straight: 'sword_angled',
  thick_bold: 'thick_bushy',
  gentle_soft: 'soft_straight',
  sharp_angled: 'sword_angled',
  slender_high: 'high_gentle',
  bushy_rugged: 'thick_bushy',
  knitted_stern: 'stern_low',
  feathered_elven: 'feathered_curve',
});

export const OPTION3_EYE_STYLES_16 = Object.freeze([
  Object.freeze({ id: 'pixel_dot_2x2', labelZh: '像素豆豆眼', label: 'Pixel Dot 2x2', styleGroup: 'pixel', w: 2, h: 2, lx0: 12, rx0: 20, eyeY: OPT3_Y_BASE + 8, lashMode: 'clean' }),
  Object.freeze({ id: 'pixel_tall_1x2', labelZh: '像素竖线眼', label: 'Pixel Tall 1x2', styleGroup: 'pixel', w: 1, h: 2, lx0: 12, rx0: 21, eyeY: OPT3_Y_BASE + 8, lashMode: 'none' }),
  Object.freeze({ id: 'pixel_narrow_3x1', labelZh: '像素细眯眼', label: 'Pixel Narrow 3x1', styleGroup: 'pixel', w: 3, h: 1, lx0: 11, rx0: 20, eyeY: OPT3_Y_BASE + 9, lashMode: 'subtle' }),
  Object.freeze({ id: 'pixel_soft_3x2', labelZh: '像素柔和眼', label: 'Pixel Soft 3x2', styleGroup: 'pixel', w: 3, h: 2, lx0: 11, rx0: 20, eyeY: OPT3_Y_BASE + 8, lashMode: 'soft' }),
  Object.freeze({ id: 'pixel_cheer_arc', labelZh: '像素笑弧眼', label: 'Pixel Cheer Arc', styleGroup: 'pixel', w: 3, h: 2, lx0: 11, rx0: 20, eyeY: OPT3_Y_BASE + 8, lashMode: 'cheer_arc' }),
  Object.freeze({ id: 'narrow_blade_4x1', labelZh: '凌厉细刃眼', label: 'Narrow Blade 4x1', styleGroup: 'narrow', w: 4, h: 1, lx0: 11, rx0: 19, eyeY: OPT3_Y_BASE + 9, lashMode: 'sharp' }),
  Object.freeze({ id: 'fox_slanted_4x2', labelZh: '上挑狐狸眼', label: 'Fox Slanted 4x2', styleGroup: 'narrow', w: 4, h: 2, lx0: 11, rx0: 19, eyeY: OPT3_Y_BASE + 8, lashMode: 'fox', outerWing: 1 }),
  Object.freeze({ id: 'stoic_heavy_4x2', labelZh: '沉毅厚睑眼', label: 'Stoic Heavy 4x2', styleGroup: 'narrow', w: 4, h: 2, lx0: 11, rx0: 19, eyeY: OPT3_Y_BASE + 8, lashMode: 'heavy' }),
  Object.freeze({ id: 'weary_calm_4x2', labelZh: '柔和垂尾眼', label: 'Weary Calm 4x2', styleGroup: 'narrow', w: 4, h: 2, lx0: 11, rx0: 19, eyeY: OPT3_Y_BASE + 8, lashMode: 'droop', outerWing: -1 }),
  Object.freeze({ id: 'standard_almond_4x2', labelZh: '标准杏核眼', label: 'Standard Almond 4x2', styleGroup: 'balanced', w: 4, h: 2, lx0: 11, rx0: 19, eyeY: OPT3_Y_BASE + 8, lashMode: 'balanced' }),
  Object.freeze({ id: 'noble_refined_4x2', labelZh: '清雅丹凤眼', label: 'Noble Refined 4x2', styleGroup: 'balanced', w: 4, h: 2, lx0: 11, rx0: 19, eyeY: OPT3_Y_BASE + 8, lashMode: 'refined', outerWing: 1 }),
  Object.freeze({ id: 'warm_gentle_4x2', labelZh: '温润明朗眼', label: 'Warm Gentle 4x2', styleGroup: 'balanced', w: 4, h: 2, lx0: 11, rx0: 19, eyeY: OPT3_Y_BASE + 8, lashMode: 'warm' }),
  Object.freeze({ id: 'rpg_luminous_4x3', labelZh: '灵动大明眸', label: 'RPG Luminous 4x3', styleGroup: 'rpg_exotic', w: 4, h: 3, lx0: 11, rx0: 19, eyeY: OPT3_Y_BASE + 7, lashMode: 'rpg' }),
  Object.freeze({ id: 'round_bright_4x3', labelZh: '清澈圆大眼', label: 'Round Bright 4x3', styleGroup: 'rpg_exotic', w: 4, h: 3, lx0: 11, rx0: 19, eyeY: OPT3_Y_BASE + 7, lashMode: 'round_rpg' }),
  Object.freeze({ id: 'vertical_slit_4x3', labelZh: '锐利竖瞳眼', label: 'Vertical Slit 4x3', styleGroup: 'rpg_exotic', w: 4, h: 3, lx0: 11, rx0: 19, eyeY: OPT3_Y_BASE + 7, lashMode: 'rpg', pupilMode: 'vertical_slit', outerWing: 1 }),
  Object.freeze({ id: 'arcane_glow_4x3', labelZh: '秘法辉光眼', label: 'Arcane Glow 4x3', styleGroup: 'rpg_exotic', w: 4, h: 3, lx0: 11, rx0: 19, eyeY: OPT3_Y_BASE + 7, lashMode: 'rpg', pupilMode: 'arcane_glow', luminous: true }),
]);

export const OPTION3_EYE_SHAPES_10 = OPTION3_EYE_STYLES_16;
export const OPTION3_DEFAULT_EYE_STYLE_ID = 'standard_almond_4x2';

export const OPTION3_EYE_STYLE_ALIASES = Object.freeze({
  heroic_almond: 'standard_almond_4x2',
  gentle_round: 'round_bright_4x3',
  sharp_fox: 'fox_slanted_4x2',
  stoic_narrow: 'stoic_heavy_4x2',
  bright_wide: 'rpg_luminous_4x3',
  noble_elven: 'noble_refined_4x2',
  fierce_slit: 'vertical_slit_4x3',
  warm_droop: 'weary_calm_4x2',
  arcane_luminous: 'arcane_glow_4x3',
  draconic_gold: 'vertical_slit_4x3',
});

export const OPTION3_NOSES_10 = Object.freeze([
  Object.freeze({ id: 'pixel_none_minimal', labelZh: '极简淡鼻', label: 'Pixel Minimal' }),
  Object.freeze({ id: 'pixel_dot', labelZh: '像素小点鼻', label: 'Pixel Dot' }),
  Object.freeze({ id: 'button_upturned', labelZh: '小巧微翘鼻', label: 'Button Upturned' }),
  Object.freeze({ id: 'straight_classic', labelZh: '经典直鼻', label: 'Straight Classic' }),
  Object.freeze({ id: 'aquiline_ridged', labelZh: '俊挺鹰钩鼻', label: 'Aquiline Ridged' }),
  Object.freeze({ id: 'broad_sturdy', labelZh: '宽厚稳鼻', label: 'Broad Sturdy' }),
  Object.freeze({ id: 'long_refined', labelZh: '修长清鼻', label: 'Long Refined' }),
  Object.freeze({ id: 'short_soft', labelZh: '柔和短鼻', label: 'Short Soft' }),
  Object.freeze({ id: 'noble_sharp', labelZh: '高挺清俊鼻', label: 'Noble Sharp' }),
  Object.freeze({ id: 'curved_hook', labelZh: '硬朗弯梁鼻', label: 'Curved Hook' }),
]);

export const OPTION3_NOSES_8 = OPTION3_NOSES_10;

export const OPTION3_NOSE_ALIASES = Object.freeze({
  balanced_straight: 'straight_classic',
  small_button: 'button_upturned',
  noble_aquiline: 'aquiline_ridged',
  upturned_petite: 'button_upturned',
  long_slender: 'long_refined',
  rugged_bridge: 'curved_hook',
  flat_soft: 'short_soft',
});

export const OPTION3_MOUTHS_10 = Object.freeze([
  Object.freeze({ id: 'pixel_line', labelZh: '像素短线唇', label: 'Pixel Line' }),
  Object.freeze({ id: 'pixel_tiny', labelZh: '像素小点唇', label: 'Pixel Tiny' }),
  Object.freeze({ id: 'natural_thin', labelZh: '自然清唇', label: 'Natural Thin' }),
  Object.freeze({ id: 'full_sculpted', labelZh: '丰润雕唇', label: 'Full Sculpted' }),
  Object.freeze({ id: 'gentle_smile', labelZh: '温柔浅笑', label: 'Gentle Smile' }),
  Object.freeze({ id: 'stoic_flat', labelZh: '沉毅平唇', label: 'Stoic Flat' }),
  Object.freeze({ id: 'smirk_corner', labelZh: '自信微扬', label: 'Smirk Corner' }),
  Object.freeze({ id: 'tusked_fierce', labelZh: '獠牙悍唇', label: 'Tusked Fierce' }),
  Object.freeze({ id: 'heart_cupid', labelZh: '樱桃心唇', label: 'Heart Cupid' }),
  Object.freeze({ id: 'wide_warm', labelZh: '爽朗宽唇', label: 'Wide Warm' }),
]);

export const OPTION3_MOUTHS_8 = OPTION3_MOUTHS_10;

export const OPTION3_MOUTH_ALIASES = Object.freeze({
  neutral_natural: 'natural_thin',
  confident_smirk: 'smirk_corner',
  full_soft: 'full_sculpted',
  firm_stoic: 'stoic_flat',
  petite_rose: 'heart_cupid',
});

export const OPTION3_FACE_SHAPE_IDS = Object.freeze(OPTION3_FACE_SHAPES_8.map((p) => p.id));
export const OPTION3_HAIRSTYLE_IDS = Object.freeze(OPTION3_HAIRSTYLES_24.map((p) => p.id));
export const OPTION3_BEARD_IDS = Object.freeze(OPTION3_BEARDS_8.map((p) => p.id));
export const OPTION3_EYEBROW_IDS = Object.freeze(OPTION3_EYEBROWS_12.map((p) => p.id));
export const OPTION3_EYE_STYLE_IDS = Object.freeze(OPTION3_EYE_STYLES_16.map((p) => p.id));
export const OPTION3_EYE_SHAPE_IDS = OPTION3_EYE_STYLE_IDS;
export const OPTION3_NOSE_IDS = Object.freeze(OPTION3_NOSES_10.map((p) => p.id));
export const OPTION3_MOUTH_IDS = Object.freeze(OPTION3_MOUTHS_10.map((p) => p.id));
export const OPTION3_EXPRESSION_IDS = OPTION3_EXPRESSION_IDS_12;

export function listOption3Presets() {
  return Object.freeze({
    faceStyleId: OPTION3_FACE_STYLE_ID,
    voxelPitchM: OPTION3_VOXEL_PITCH_M,
    canvasGrid: `${OPT3_GX}x${OPT3_GY}x${OPT3_GZ}`,
    skullGrid: '16x20x17',
    eyeGrid: 'orthogonal_16_styles',
    defaultEyeStyleId: OPTION3_DEFAULT_EYE_STYLE_ID,
    orbitalSocketDepthVox: 1,
    faceShapes: OPTION3_FACE_SHAPES_8,
    hairstyles: OPTION3_HAIRSTYLES_24,
    hairstyles24: OPTION3_HAIRSTYLES_24,
    beards: OPTION3_BEARDS_8,
    hairColors: OPTION3_HAIR_COLORS_16,
    eyebrows: OPTION3_EYEBROWS_12,
    eyebrows12: OPTION3_EYEBROWS_12,
    eyeStyles: OPTION3_EYE_STYLES_16,
    eyeShapes: OPTION3_EYE_STYLES_16,
    irisColors: OPTION3_IRIS_COLORS_16,
    noses: OPTION3_NOSES_10,
    noses10: OPTION3_NOSES_10,
    mouths: OPTION3_MOUTHS_10,
    mouths10: OPTION3_MOUTHS_10,
    lipColors: OPTION3_LIP_COLORS_12,
    expressions: OPTION3_EXPRESSION_IDS_12.map((id) => OPTION3_EXPRESSION_PRESETS_12[id]),
  });
}

function opt3Lerp(a, b, t) {
  return a + (b - a) * t;
}

function opt3RgbOf(hex) {
  return [(hex >>> 16) & 255, (hex >>> 8) & 255, hex & 255];
}

function opt3PackRgb(r, g, b) {
  return (
    ((clamp(Math.round(r), 0, 255) << 16) |
      (clamp(Math.round(g), 0, 255) << 8) |
      clamp(Math.round(b), 0, 255)) >>>
    0
  );
}

function opt3ShadeHex(hex, factor) {
  const [r, g, b] = opt3RgbOf(hex);
  return opt3PackRgb(r * factor, g * factor, b * factor);
}

function opt3MixHex(a, b, t) {
  const [ar, ag, ab] = opt3RgbOf(a);
  const [br, bg, bb] = opt3RgbOf(b);
  return opt3PackRgb(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

function opt3ShiftTempHex(hex, warmAmt = 0.0) {
  const [r, g, b] = opt3RgbOf(hex);
  if (warmAmt >= 0) {
    return opt3PackRgb(r + 20 * warmAmt, g + 9 * warmAmt, b - 9 * warmAmt);
  }
  const c = -warmAmt;
  return opt3PackRgb(r - 10 * c, g - 5 * c, b + 15 * c);
}

/**
 * Option-A lush macro hair shading: smooth 3-4 voxel lock ribbons + glossy curved
 * crown sheen ribbon + warm top lift + cool lower nape depth. ZERO polka-dot noise!
 */
function opt3MakeOptionAHairColorFn(hairBase, hairHi, hairShadow) {
  const warmHi = opt3ShiftTempHex(hairHi, 0.25);
  const coolShadow = opt3ShiftTempHex(hairShadow, -0.22);

  return (x, y, z) => {
    const ly = y - OPT3_Y_BASE;
    const lockRibbon = Math.sin((x - OPT3_CX) * 0.62) * 0.5 + 0.5;
    const haloBand = Math.abs(ly - 19.6 + Math.abs(x - OPT3_CX) * 0.10 - (z - 18.0) * 0.10);
    const halo = smoothstep(2.6, 0.3, haloBand) * (z > 13 ? 0.52 : 0.28);
    const topLift = smoothstep(17, 22, ly) * 0.22;
    const lowShade = smoothstep(12, 4, ly) * (z < 18 ? 0.38 : 0.20);
    let c = opt3MixHex(hairBase, warmHi, clamp(halo + topLift * 0.55 + lockRibbon * 0.14, 0, 0.68));
    if (lowShade > 0.02) c = opt3MixHex(c, coolShadow, lowShade);
    return c;
  };
}

function opt3SetVox(g, x, y, z, col, mat = 'skin_living') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const c = typeof col === 'function' ? col(ix, iy, iz) : col;
  if (c == null) return;
  const m = typeof mat === 'function' ? mat(ix, iy, iz) : mat;
  g.set(ix, iy, iz, c, m);
}

function opt3ClearVox(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

function opt3FillBox(g, x0, y0, z0, x1, y1, z1, col, mat = 'skin_living') {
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

function opt3ClearBox(g, x0, y0, z0, x1, y1, z1) {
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

function opt3FillSuperEllipsoid(g, cx, cy, cz, rx, ry, rz, exp, colFn, mat = 'hair_strand', filterFn = null) {
  const x0 = Math.max(0, Math.floor(cx - rx - 0.5));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx + 0.5));
  const y0 = Math.max(0, Math.floor(cy - ry - 0.5));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry + 0.5));
  const z0 = Math.max(0, Math.floor(cz - rz - 0.5));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 0.5));
  for (let y = y0; y <= y1; y += 1) {
    const dy = Math.abs((y + 0.5 - cy) / ry);
    if (dy > 1.03) continue;
    const dyP = Math.pow(dy, exp);
    for (let z = z0; z <= z1; z += 1) {
      const dz = Math.abs((z + 0.5 - cz) / rz);
      if (dz > 1.03) continue;
      const dzP = Math.pow(dz, exp);
      if (dyP + dzP > 1.02) continue;
      for (let x = x0; x <= x1; x += 1) {
        const dx = Math.abs((x + 0.5 - cx) / rx);
        const d = Math.pow(dx, exp) + dyP + dzP;
        if (d <= 1.01) {
          if (filterFn && !filterFn(x, y, z, d)) continue;
          const c = typeof colFn === 'function' ? colFn(x, y, z, d) : colFn;
          if (c != null) g.set(x, y, z, c, mat);
        }
      }
    }
  }
}

function opt3PaintHairLockSpline(g, points, colFn, mat = 'hair_strand', opts = {}) {
  const stepsPerSeg = opts.steps ?? 16;
  const exp = opts.exp ?? 2.25;
  const filterFn = opts.filterFn || null;
  for (let s = 0; s < points.length - 1; s += 1) {
    const a = points[s];
    const b = points[s + 1];
    for (let i = 0; i <= stepsPerSeg; i += 1) {
      const t = i / stepsPerSeg;
      const px = opt3Lerp(a.x, b.x, t);
      const py = opt3Lerp(a.y, b.y, t);
      const pz = opt3Lerp(a.z, b.z, t);
      const rx = opt3Lerp(a.rx ?? a.r ?? 1.2, b.rx ?? b.r ?? 1.2, t);
      const ry = opt3Lerp(a.ry ?? a.r ?? 1.2, b.ry ?? b.r ?? 1.2, t);
      const rz = opt3Lerp(a.rz ?? a.r ?? 1.2, b.rz ?? b.r ?? 1.2, t);
      opt3FillSuperEllipsoid(g, px, py, pz, rx, ry, rz, exp, colFn, mat, filterFn);
    }
  }
}

/**
 * Removes isolated 1-voxel hair crumbs (<= 1 orthogonal hair neighbor) while preserving eyebrows.
 */
function opt3SmoothHairNubs(g) {
  const hairMatId = g.materialKeys.indexOf('hair_strand') + 1;
  if (hairMatId <= 0) return;
  const toClear = [];
  const dirs = [
    [1, 0, 0], [-1, 0, 0],
    [0, 1, 0], [0, -1, 0],
    [0, 0, 1], [0, 0, -1],
  ];
  for (let y = 1; y < g.dimY - 1; y += 1) {
    for (let z = 1; z < g.dimZ - 1; z += 1) {
      for (let x = 1; x < g.dimX - 1; x += 1) {
        const v = g.get(x, y, z);
        if (v === 0 || ((v >>> 24) & 0xff) !== hairMatId) continue;
        if (z === OPT3_Z_FACE && y >= OPT3_Y_BASE + 11 && y <= OPT3_Y_BASE + 15) continue;
        let nbrs = 0;
        for (const [dx, dy, dz] of dirs) {
          const nv = g.get(x + dx, y + dy, z + dz);
          if (nv !== 0 && ((nv >>> 24) & 0xff) === hairMatId) nbrs += 1;
        }
        if (nbrs <= 1) toClear.push([x, y, z]);
      }
    }
  }
  for (const [x, y, z] of toClear) g.clear(x, y, z);
}

function opt3ApplyBangCastShadow(g, shadowCol) {
  const hairId = g.materialKeys.indexOf('hair_strand') + 1;
  const skinId = g.materialKeys.indexOf('skin_living') + 1;
  if (hairId <= 0 || skinId <= 0) return;
  for (let y = OPT3_Y_BASE + 12; y <= OPT3_Y_BASE + 17; y += 1) {
    for (let x = 10; x <= 23; x += 1) {
      const v = g.get(x, y, OPT3_Z_FACE);
      if (v === 0 || ((v >>> 24) & 0xff) !== skinId) continue;
      const a0 = g.get(x, y + 1, OPT3_Z_FACE);
      const a1 = g.get(x, y + 1, OPT3_Z_FACE + 1);
      const isH = (val) => val !== 0 && ((val >>> 24) & 0xff) === hairId;
      if (isH(a0) || isH(a1)) {
        g.set(x, y, OPT3_Z_FACE, opt3MixHex(v & 0xffffff, shadowCol, 0.36), 'skin_living');
      }
    }
  }
}

function opt3FindById(list, id, aliases = null, defaultId = null) {
  if (typeof id === 'string') {
    const clean = id.trim().toLowerCase();
    const mapped = aliases && Object.prototype.hasOwnProperty.call(aliases, clean) ? aliases[clean] : clean;
    const hit = list.find((item) => item.id === mapped);
    if (hit) return hit;
  }
  if (defaultId) {
    const def = list.find((item) => item.id === defaultId);
    if (def) return def;
  }
  return list[0];
}

/**
 * Option-B sculpted cranial envelope, curved occiput, tapered nape, stereoscopic 90-degree
 * front profile, sealed orbital temple walls, and clean smooth macro skin shading (ZERO hash3 noise!).
 */
function opt3SculptCraniumAndProfile(g, faceDef, isM, skinHex, facialCols, forceElvenEars = false) {
  const { skinShade, skinDeepShade, skinHi, subChinAo } = facialCols;
  const subChinCol = subChinAo ?? skinDeepShade;

  const smoothSkinColor = (x, y, z, hwAtRow) => {
    const ly = y - OPT3_Y_BASE;
    const ax = Math.abs((x + 0.5) - OPT3_CX);
    let col = skinHex;
    const hw = hwAtRow ?? faceDef.widths(clamp(ly, 0, 19), isM);

    // Anatomical sub-chin & lower jawline contour (warm subsurface shadow under the chin rim,
    // luminous chin tip at ly=1 catching key light so the head pops cleanly in 3D off the neck!)
    if (ly === 0) {
      const isFrontRim = z >= OPT3_Z_FACE - 2 && ax <= hw - 1.2;
      col = opt3MixHex(col, subChinCol, isFrontRim ? 0.30 : 0.66);
    } else if (ly === 1) {
      if (z >= OPT3_Z_FACE - 1 && ax <= 2.4) {
        // Subtle chin-tip highlight sitting immediately above the shaded upper neck
        col = opt3MixHex(col, skinHi, 0.10);
      } else {
        const jawRoll = smoothstep(hw - 2.4, hw + 0.1, ax) * 0.28 + smoothstep(OPT3_Z_FACE - 1, OPT3_Z_FACE - 4, z) * 0.14;
        if (jawRoll > 0.02) col = opt3MixHex(col, subChinCol, Math.min(0.42, jawRoll));
      }
    }

    // Soft smoothstepped warm temple/jaw wrap around outer lateral contour (ZERO blocky cheek boxes!)
    const wrapAmt = smoothstep(hw - 1.9, hw + 0.25, ax) * smoothstep(OPT3_Z_FACE - 5, OPT3_Z_FACE - 1, z) * 0.14;
    if (wrapAmt > 0.01) {
      col = opt3MixHex(col, skinShade, wrapAmt);
    }

    // Subtle smooth malar cheekbone & upper forehead warm lift
    const cheekDist = Math.hypot((ax - 5.0) / 1.9, (ly - 8.5) / 1.9);
    const cheekLift = smoothstep(1.15, 0.0, cheekDist) * smoothstep(OPT3_Z_FACE - 2.0, OPT3_Z_FACE, z) * 0.11;
    const foreLift = smoothstep(13.5, 16.5, ly) * smoothstep(OPT3_Z_FACE - 2.5, OPT3_Z_FACE, z) * 0.10;
    const totalLift = Math.min(0.16, cheekLift + foreLift);
    if (totalLift > 0.01) {
      col = opt3MixHex(col, skinHi, totalLift);
    }

    // Soft mentolabial crease beneath lower lip
    if (ly === 2 && ax <= 1.8 && z >= OPT3_Z_FACE - 1) {
      col = opt3MixHex(col, skinDeepShade, 0.22);
    }

    return col;
  };

  for (let ly = 0; ly <= 19; ly += 1) {
    const y = OPT3_Y_BASE + ly;
    let hw = faceDef.widths(ly, isM);
    if (ly === 0) hw *= 0.95;
    if (ly >= 8 && ly <= 10) hw += 0.15;

    // Curved occiput & tapered nape
    let zb = OPT3_Z_BACK;
    if (ly === 0) zb = OPT3_Z_BACK + 6.6;
    else if (ly === 1) zb = OPT3_Z_BACK + 5.2;
    else if (ly === 2) zb = OPT3_Z_BACK + 4.0;
    else if (ly === 3) zb = OPT3_Z_BACK + 3.1;
    else if (ly === 4) zb = OPT3_Z_BACK + 2.4;
    else if (ly === 5) zb = OPT3_Z_BACK + 1.7;
    else if (ly === 6) zb = OPT3_Z_BACK + 1.1;
    else if (ly === 7) zb = OPT3_Z_BACK + 0.5;
    else if (ly >= 8 && ly <= 14) zb = OPT3_Z_BACK - (ly >= 10 && ly <= 13 ? 0.5 : 0.0);
    else if (ly === 15) zb = OPT3_Z_BACK + 0.3;
    else if (ly === 16) zb = OPT3_Z_BACK + 0.9;
    else if (ly === 17) zb = OPT3_Z_BACK + 1.8;
    else if (ly === 18) zb = OPT3_Z_BACK + 3.0;
    else if (ly === 19) zb = OPT3_Z_BACK + 4.8;

    // Option-B stereoscopic 90-degree front profile (curved forehead, brow ridge, lip plane, chin step)
    const chinPush = faceDef.chinForwardBias || 0;
    const browPush = (isM ? 0.45 : 0.1) + (faceDef.browRidgeBias || 0);
    let zf = OPT3_Z_FACE;
    if (ly === 0) zf = OPT3_Z_FACE - 1.15 + chinPush * 0.5;
    else if (ly === 1) zf = OPT3_Z_FACE + 0.05 + chinPush * 0.5;
    else if (ly === 2) zf = OPT3_Z_FACE - 0.65;
    else if (ly === 3 || ly === 4) zf = OPT3_Z_FACE + 0.12;
    else if (ly >= 5 && ly <= 10) zf = OPT3_Z_FACE;
    else if (ly >= 11 && ly <= 13) zf = OPT3_Z_FACE + (browPush > 0.25 ? 0.45 : 0.15);
    else if (ly === 14) zf = OPT3_Z_FACE - 0.15;
    else if (ly === 15) zf = OPT3_Z_FACE - 0.5;
    else if (ly === 16) zf = OPT3_Z_FACE - 1.0;
    else if (ly === 17) zf = OPT3_Z_FACE - 1.8;
    else if (ly === 18) zf = OPT3_Z_FACE - 3.0;
    else if (ly === 19) zf = OPT3_Z_FACE - 4.8;

    const expX = ly <= 5 ? faceDef.jawExp : faceDef.cheekExp;
    const expZ = 2.65;
    const iz0 = Math.floor(zb);
    const iz1 = Math.ceil(zf);
    const zc = (zb + zf) * 0.5;
    const hz = (zf - zb) * 0.5 + 0.55;

    for (let z = iz0; z <= iz1; z += 1) {
      const zNorm = Math.abs((z + 0.5 - zc) / hz);
      if (zNorm > 1.05) continue;
      for (let x = 6; x <= 27; x += 1) {
        const ax = Math.abs((x + 0.5) - OPT3_CX);
        const xNorm = ax / (hw + 0.22);
        if (Math.pow(xNorm, expX) + Math.pow(zNorm, expZ) <= 1.02) {
          g.set(x, y, z, smoothSkinColor(x, y, z, hw), 'skin_living');
        }
      }
    }
  }

  // Solid front facial plane & orbital side-walls so eyeballs NEVER peek out 90-degree temple!
  for (let ly = 5; ly <= 13; ly += 1) {
    const y = OPT3_Y_BASE + ly;
    const hw = faceDef.widths(ly, isM);
    const wHalf = Math.min(6, Math.floor(hw - 0.5));
    for (let x = Math.round(OPT3_CX - wHalf); x <= Math.round(OPT3_CX + wHalf - 1); x += 1) {
      if (g.get(x, y, OPT3_Z_FACE - 1) === 0) g.set(x, y, OPT3_Z_FACE - 1, smoothSkinColor(x, y, OPT3_Z_FACE - 1, hw), 'skin_living');
      if (g.get(x, y, OPT3_Z_FACE - 2) === 0) g.set(x, y, OPT3_Z_FACE - 2, smoothSkinColor(x, y, OPT3_Z_FACE - 2, hw), 'skin_living');
      if (Math.abs((x + 0.5) - OPT3_CX) <= 5.5 && g.get(x, y, OPT3_Z_FACE) === 0) {
        g.set(x, y, OPT3_Z_FACE, smoothSkinColor(x, y, OPT3_Z_FACE, hw), 'skin_living');
      }
    }
  }
  // Explicitly seal outer temple walls at x=10 and x=23 around eye height (ly=7..12, z=Z_FACE-2..Z_FACE-1)
  for (let ly = 7; ly <= 12; ly += 1) {
    const y = OPT3_Y_BASE + ly;
    const hw = faceDef.widths(ly, isM);
    for (const tx of [10, 23]) {
      for (const tz of [OPT3_Z_FACE - 2, OPT3_Z_FACE - 1]) {
        if (g.get(tx, y, tz) === 0) g.set(tx, y, tz, smoothSkinColor(tx, y, tz, hw), 'skin_living');
      }
    }
  }

  // Sculpted tucked human ears OR swept pointed elven ears
  const earAnchorX = Math.round(faceDef.widths(9, isM));
  const leftEarX = Math.round(OPT3_CX - earAnchorX - 1);
  const rightEarX = Math.round(OPT3_CX + earAnchorX);
  const earZ = OPT3_Z_BACK + 6;
  const hasElvenEars = Boolean(faceDef.elvenEars || forceElvenEars);
  for (const [ex, sgn] of [[leftEarX, -1], [rightEarX, 1]]) {
    opt3FillBox(g, ex, OPT3_Y_BASE + 7, earZ, ex, OPT3_Y_BASE + 10, earZ + 2, skinHex, 'skin_living');
    opt3SetVox(g, ex, OPT3_Y_BASE + 8, earZ + 1, skinShade, 'skin_living');
    opt3SetVox(g, ex, OPT3_Y_BASE + 9, earZ + 1, skinShade, 'skin_living');
    opt3ClearVox(g, ex, OPT3_Y_BASE + 7, earZ);
    if (hasElvenEars) {
      opt3FillBox(g, ex + sgn, OPT3_Y_BASE + 8, earZ - 1, ex + sgn, OPT3_Y_BASE + 11, earZ + 1, skinHex, 'skin_living');
      opt3FillBox(g, ex + sgn * 2, OPT3_Y_BASE + 9, earZ - 2, ex + sgn * 2, OPT3_Y_BASE + 12, earZ, skinHex, 'skin_living');
      opt3FillBox(g, ex + sgn * 3, OPT3_Y_BASE + 11, earZ - 3, ex + sgn * 3, OPT3_Y_BASE + 12, earZ - 1, skinHi, 'skin_living');
      opt3SetVox(g, ex + sgn * 4, OPT3_Y_BASE + 12, earZ - 3, skinHi, 'skin_living');
    }
  }
}

/**
 * 16 Orthogonal Eye Styles (100% decoupled from iris color) + Creature-Style Skin-Eyelid Shutter
 * live blink (`blinkMode === 'creature_shutter'`) vs Option-A curved lash resting closed eyes (`blink_closed`).
 */
function opt3SculptEyes(g, opts) {
  const { isM, skinHex, facialCols, eyeDef, irisPal, expr, gazeX = 0, gazeY = 0 } = opts;
  const { lashCol, skinShade, lidCrease, shutterLidCrease } = facialCols;

  const irisMain = normalizeHexNumber(irisPal.irisHex, 0x3882c6);
  const irisDeep = normalizeHexNumber(irisPal.deepHex, 0x1f4e82);
  const irisBright = normalizeHexNumber(irisPal.brightHex, 0x62abf0);
  const sclera = opt3MixHex(normalizeHexNumber(irisPal.scleraHex, 0xf3efe9), 0xf0e9df, 0.25);
  const glint = normalizeHexNumber(irisPal.glintHex, 0xffffff);
  const eyeMat = eyeDef.luminous ? 'emissive_rune' : 'eye_cornea';

  const w = eyeDef.w;
  const h = eyeDef.h;
  const eyeY = eyeDef.eyeY;
  const yTop = eyeY + h - 1;
  const lidY = yTop + 1;
  const ez = OPT3_Z_FACE - 1;

  const isCreatureShutter = expr.blinkMode === 'creature_shutter';
  const isClosedExpression = expr.blinkMode === 'closed_expression';
  const blinkStage = expr.blinkStage ?? 0;

  const isLaugh = expr.id === 'laugh' && !isCreatureShutter;
  const isHappy = expr.id === 'happy';
  const isAngry = expr.id === 'angry';
  const isDetermined = expr.id === 'determined';
  const isSurprised = expr.id === 'surprised';
  const isSad = expr.id === 'sad';
  const isSmirk = expr.id === 'smirk';
  const isFear = expr.id === 'fear';
  const isSleepy = expr.id === 'sleepy';

  const shiftX = clamp(Math.round(gazeX || 0), -1, 1);
  const shiftY = clamp(Math.round(gazeY || 0), -1, 0);

  for (const [ex0, side] of [[eyeDef.lx0, -1], [eyeDef.rx0, 1]]) {
    const isLeft = side < 0;
    const xEnd = ex0 + w - 1;

    // 1. Opaque orbital backing (zero bleed-through)
    opt3FillBox(g, ex0, eyeY, OPT3_Z_FACE - 2, xEnd, yTop, OPT3_Z_FACE - 2, 0x261d1b, 'skin_living');

    // 2. Resting Closed-Eye Expression (`blink_closed` with blinkProgress === 0):
    //    Option-A soft curved downward lash crescent (u u) on skin-toned `eyelid_skin`!
    if (isClosedExpression) {
      opt3FillBox(g, ex0, lidY, OPT3_Z_FACE, xEnd, lidY, OPT3_Z_FACE, skinHex, 'skin_living');
      opt3FillBox(g, ex0, eyeY, OPT3_Z_FACE, xEnd, yTop, OPT3_Z_FACE, skinHex, 'eyelid_skin');
      if (h >= 2) {
        opt3FillBox(g, ex0, eyeY + 1, OPT3_Z_FACE, xEnd, eyeY + 1, OPT3_Z_FACE, opt3MixHex(skinHex, skinShade, 0.34), 'eyelid_skin');
      }
      const softLash = opt3MixHex(lashCol, skinHex, 0.38);
      if (w >= 4) {
        opt3SetVox(g, ex0 + 0, Math.min(yTop, eyeY + 1), OPT3_Z_FACE, softLash, 'eyelid_skin');
        opt3SetVox(g, ex0 + 1, eyeY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
        opt3SetVox(g, ex0 + 2, eyeY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
        opt3SetVox(g, ex0 + 3, Math.min(yTop, eyeY + 1), OPT3_Z_FACE, softLash, 'eyelid_skin');
      } else if (w === 3) {
        opt3SetVox(g, ex0 + 0, Math.min(yTop, eyeY + 1), OPT3_Z_FACE, softLash, 'eyelid_skin');
        opt3SetVox(g, ex0 + 1, eyeY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
        opt3SetVox(g, ex0 + 2, Math.min(yTop, eyeY + 1), OPT3_Z_FACE, softLash, 'eyelid_skin');
      } else if (w === 2) {
        opt3SetVox(g, ex0 + 0, eyeY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
        opt3SetVox(g, ex0 + 1, eyeY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
        if (h >= 2) opt3SetVox(g, ex0 + (isLeft ? 0 : 1), eyeY + 1, OPT3_Z_FACE, softLash, 'eyelid_skin');
      } else {
        opt3SetVox(g, ex0, eyeY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
      }
      continue;
    }

    // 3. Live Creature-Style Skin-Eyelid Shutter Full Closure (blinkStage >= 3 / blinkProgress >= 0.85):
    //    100% skin-toned flush closure, ZERO iris leak, ZERO thick dark horizontal bar!
    if (isCreatureShutter && blinkStage >= 3) {
      opt3FillBox(g, ex0, lidY, OPT3_Z_FACE, xEnd, lidY, OPT3_Z_FACE, skinHex, 'skin_living');
      opt3FillBox(g, ex0, eyeY, OPT3_Z_FACE, xEnd, yTop, OPT3_Z_FACE, skinHex, 'eyelid_skin');
      opt3FillBox(g, ex0, eyeY, OPT3_Z_FACE, xEnd, eyeY, OPT3_Z_FACE, shutterLidCrease, 'eyelid_skin');
      continue;
    }

    // 4. Joyful Laughing Crescent Eyes (`^ ^`)
    if (isLaugh) {
      opt3FillBox(g, ex0, lidY, OPT3_Z_FACE, xEnd, lidY, OPT3_Z_FACE, skinHex, 'skin_living');
      opt3FillBox(g, ex0, eyeY, OPT3_Z_FACE, xEnd, yTop, OPT3_Z_FACE, skinHex, 'eyelid_skin');
      const softLash = opt3MixHex(lashCol, skinHex, 0.24);
      const peakY = h >= 3 ? eyeY + 2 : yTop;
      const sideY = Math.max(eyeY, peakY - 1);
      if (w >= 4) {
        opt3SetVox(g, ex0 + 0, sideY, OPT3_Z_FACE, softLash, 'eyelid_skin');
        opt3SetVox(g, ex0 + 1, peakY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
        opt3SetVox(g, ex0 + 2, peakY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
        opt3SetVox(g, ex0 + 3, sideY, OPT3_Z_FACE, softLash, 'eyelid_skin');
      } else if (w === 3) {
        opt3SetVox(g, ex0 + 0, sideY, OPT3_Z_FACE, softLash, 'eyelid_skin');
        opt3SetVox(g, ex0 + 1, peakY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
        opt3SetVox(g, ex0 + 2, sideY, OPT3_Z_FACE, softLash, 'eyelid_skin');
      } else if (w === 2) {
        opt3SetVox(g, ex0 + 0, peakY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
        opt3SetVox(g, ex0 + 1, peakY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
      } else {
        opt3SetVox(g, ex0, peakY, OPT3_Z_FACE, lashCol, 'eyelid_skin');
      }
      continue;
    }

    // 5. Recessed Orbital Socket Cutout on Z_FACE
    opt3ClearBox(g, ex0, eyeY, OPT3_Z_FACE, xEnd, yTop, OPT3_Z_FACE);

    // 6. Upper Lid / Lash Rim on Z_FACE (suppressed to clean skin during live creature-style shutter!)
    if (isCreatureShutter && blinkStage >= 1) {
      opt3FillBox(g, ex0, lidY, OPT3_Z_FACE, xEnd, lidY, OPT3_Z_FACE, skinHex, 'skin_living');
    } else {
      const lm = eyeDef.lashMode || 'balanced';
      if (lm === 'none') {
        // Ultra-minimal pixel vertical eye: pure clean skin above
        opt3FillBox(g, ex0, lidY, OPT3_Z_FACE, xEnd, lidY, OPT3_Z_FACE, skinHex, 'skin_living');
      } else if (lm === 'clean') {
        opt3FillBox(g, ex0, lidY, OPT3_Z_FACE, xEnd, lidY, OPT3_Z_FACE, opt3MixHex(skinHex, skinShade, 0.22), 'eyelid_skin');
      } else if (lm === 'subtle') {
        opt3FillBox(g, ex0, lidY, OPT3_Z_FACE, xEnd, lidY, OPT3_Z_FACE, opt3MixHex(lashCol, skinHex, 0.56), 'eyelid_skin');
      } else if (lm === 'soft') {
        opt3FillBox(g, ex0, lidY, OPT3_Z_FACE, xEnd, lidY, OPT3_Z_FACE, opt3MixHex(lashCol, skinHex, 0.45), 'eyelid_skin');
      } else if (lm === 'cheer_arc') {
        opt3SetVox(g, ex0 + 0, lidY, OPT3_Z_FACE, opt3MixHex(lashCol, skinHex, 0.42), 'eyelid_skin');
        opt3SetVox(g, ex0 + 1, lidY, OPT3_Z_FACE, opt3MixHex(lashCol, skinHex, 0.16), 'eyelid_skin');
        opt3SetVox(g, ex0 + 2, lidY, OPT3_Z_FACE, opt3MixHex(lashCol, skinHex, 0.42), 'eyelid_skin');
      } else if (lm === 'sharp') {
        for (let i = 0; i < w; i += 1) {
          const isOuter = isLeft ? i === 0 : i === w - 1;
          opt3SetVox(g, ex0 + i, lidY, OPT3_Z_FACE, opt3MixHex(lashCol, skinHex, isOuter ? 0.16 : 0.30), 'eyelid_skin');
        }
      } else if (lm === 'heavy') {
        opt3FillBox(g, ex0, lidY, OPT3_Z_FACE, xEnd, lidY, OPT3_Z_FACE, opt3MixHex(skinHex, lidCrease, 0.72), 'eyelid_skin');
      } else if (lm === 'droop') {
        for (let i = 0; i < w; i += 1) {
          const isOuter = isLeft ? i === 0 : i === w - 1;
          opt3SetVox(g, ex0 + i, lidY, OPT3_Z_FACE, isOuter ? skinHex : opt3MixHex(lashCol, skinHex, 0.42), isOuter ? 'skin_living' : 'eyelid_skin');
        }
        const outerX = isLeft ? ex0 : xEnd;
        opt3SetVox(g, outerX, yTop, OPT3_Z_FACE, opt3MixHex(lashCol, skinHex, 0.48), 'eyelid_skin');
      } else if (lm === 'fox' || lm === 'refined') {
        for (let i = 0; i < w; i += 1) {
          const isInner = isLeft ? i === w - 1 : i === 0;
          opt3SetVox(g, ex0 + i, lidY, OPT3_Z_FACE, opt3MixHex(lashCol, skinHex, isInner ? 0.46 : 0.20), 'eyelid_skin');
        }
        const outerX = isLeft ? ex0 - 1 : xEnd + 1;
        if (g.get(outerX, lidY, OPT3_Z_FACE) !== 0) {
          opt3SetVox(g, outerX, lidY, OPT3_Z_FACE, opt3MixHex(lashCol, skinHex, lm === 'fox' ? 0.25 : 0.40), 'eyelid_skin');
        }
        if (lm === 'fox') {
          const innerX = isLeft ? xEnd : ex0;
          opt3SetVox(g, innerX, yTop, OPT3_Z_FACE, opt3MixHex(skinHex, lidCrease, 0.40), 'eyelid_skin');
        }
      } else if (lm === 'warm') {
        for (let i = 0; i < w; i += 1) {
          const isMid = i === 1 || i === 2;
          opt3SetVox(g, ex0 + i, lidY, OPT3_Z_FACE, isMid ? opt3MixHex(lashCol, skinHex, 0.36) : opt3MixHex(skinHex, lidCrease, 0.44), 'eyelid_skin');
        }
        opt3FillBox(g, ex0 + 1, eyeY - 1, OPT3_Z_FACE, ex0 + 2, eyeY - 1, OPT3_Z_FACE, opt3MixHex(skinHex, 0xeba196, 0.16), 'skin_living');
      } else if (lm === 'rpg' || lm === 'round_rpg') {
        for (let i = 0; i < w; i += 1) {
          const isInner = isLeft ? i === w - 1 : i === 0;
          opt3SetVox(g, ex0 + i, lidY, OPT3_Z_FACE, opt3MixHex(lashCol, skinHex, isInner ? 0.36 : 0.16), 'eyelid_skin');
        }
        if (!isM || eyeDef.outerWing > 0) {
          const outerX = isLeft ? ex0 - 1 : xEnd + 1;
          if (g.get(outerX, lidY, OPT3_Z_FACE) !== 0) {
            opt3SetVox(g, outerX, lidY, OPT3_Z_FACE, opt3MixHex(lashCol, skinHex, 0.42), 'eyelid_skin');
          }
        }
      } else {
        // Default `balanced` (Option-B anatomical 4x2 upper lid rim)
        for (let i = 0; i < w; i += 1) {
          const isCenter = i === 1 || i === 2;
          opt3SetVox(g, ex0 + i, lidY, OPT3_Z_FACE, isCenter ? opt3MixHex(lashCol, skinHex, 0.42) : opt3MixHex(skinHex, lidCrease, 0.48), 'eyelid_skin');
        }
        opt3FillBox(g, ex0 + 1, eyeY - 1, OPT3_Z_FACE, ex0 + 2, eyeY - 1, OPT3_Z_FACE, opt3MixHex(skinHex, skinShade, 0.24), 'skin_living');
      }
    }

    // 7. Paint Recessed Eyeball on Z_FACE - 1 (100% orthogonal to iris color; SAME-SIDE upper-left catchlight!)
    const pupilCore = (isSurprised || isFear) ? opt3ShadeHex(irisDeep, 0.62) : opt3ShadeHex(irisDeep, 0.74);
    const scleraTop = opt3MixHex(sclera, 0xc8d0dc, 0.28);

    if (eyeDef.id === 'pixel_tall_1x2') {
      opt3SetVox(g, ex0, eyeY + 0, ez, opt3MixHex(irisMain, irisBright, 0.35), eyeMat);
      opt3SetVox(g, ex0, eyeY + 1, ez, opt3MixHex(irisDeep, 0x16141a, 0.35), eyeMat);
    } else if (eyeDef.id === 'pixel_dot_2x2') {
      opt3SetVox(g, ex0 + 0, eyeY + 0, ez, irisBright, eyeMat);
      opt3SetVox(g, ex0 + 1, eyeY + 0, ez, irisMain, eyeMat);
      opt3SetVox(g, ex0 + 0, eyeY + 1, ez, opt3MixHex(glint, irisBright, 0.22), eyeMat); // Same-side upper-left glint tint
      opt3SetVox(g, ex0 + 1, eyeY + 1, ez, pupilCore, eyeMat);
    } else if (eyeDef.id === 'pixel_narrow_3x1') {
      const scleraX = isLeft ? ex0 : xEnd;
      const ix0 = isLeft ? ex0 + 1 : ex0;
      const ix1 = ix0 + 1;
      opt3SetVox(g, scleraX, eyeY, ez, sclera, eyeMat);
      opt3SetVox(g, ix0, eyeY, ez, irisBright, eyeMat);
      opt3SetVox(g, ix1, eyeY, ez, pupilCore, eyeMat);
    } else if (w === 3 && h === 2) {
      // pixel_soft_3x2 and pixel_cheer_arc
      const scleraX = isLeft ? ex0 : xEnd;
      const ix0 = isLeft ? ex0 + 1 : ex0;
      const ix1 = ix0 + 1;
      const lowerBoost = eyeDef.id === 'pixel_cheer_arc' ? opt3MixHex(irisBright, 0xffffff, 0.22) : irisBright;
      opt3SetVox(g, scleraX, eyeY + 0, ez, sclera, eyeMat);
      opt3SetVox(g, scleraX, eyeY + 1, ez, scleraTop, eyeMat);
      opt3SetVox(g, ix0, eyeY + 0, ez, lowerBoost, eyeMat);
      opt3SetVox(g, ix1, eyeY + 0, ez, irisMain, eyeMat);
      opt3SetVox(g, ix0, eyeY + 1, ez, glint, eyeMat); // Same-side upper-left catchlight
      opt3SetVox(g, ix1, eyeY + 1, ez, pupilCore, eyeMat);
    } else if (w === 4 && h === 1) {
      // narrow_blade_4x1
      const ixL = clamp(1 + shiftX, 0, 2);
      const ixR = ixL + 1;
      opt3FillBox(g, ex0, eyeY, ez, xEnd, eyeY, ez, sclera, eyeMat);
      opt3SetVox(g, ex0 + ixL, eyeY, ez, irisBright, eyeMat);
      opt3SetVox(g, ex0 + ixR, eyeY, ez, pupilCore, eyeMat);
    } else if (w === 4 && h === 2) {
      // Balanced & Narrow 4x2 recessed eyes (including default `standard_almond_4x2`)
      const ixL = clamp(1 + shiftX, 0, 2);
      const ixR = ixL + 1;
      const cleanSclera = eyeDef.id === 'noble_refined_4x2' ? opt3MixHex(sclera, 0xffffff, 0.35) : sclera;
      const lowerL = eyeDef.id === 'warm_gentle_4x2' ? opt3MixHex(irisBright, 0xffffff, 0.24) : irisBright;
      opt3FillBox(g, ex0, eyeY, ez, xEnd, yTop, ez, cleanSclera, eyeMat);
      opt3SetVox(g, ex0 + ixL, eyeY + 0, ez, lowerL, eyeMat);
      opt3SetVox(g, ex0 + ixR, eyeY + 0, ez, irisMain, eyeMat);
      // Same-side upper-left catchlight
      opt3SetVox(g, ex0 + ixL, eyeY + 1, ez, shiftY < 0 ? irisMain : glint, eyeMat);
      opt3SetVox(g, ex0 + ixR, eyeY + 1, ez, pupilCore, eyeMat);
      if (shiftY < 0) {
        opt3SetVox(g, ex0 + ixL, eyeY + 0, ez, glint, eyeMat);
      }
      for (let i = 0; i < w; i += 1) {
        if (i !== ixL && i !== ixR) opt3SetVox(g, ex0 + i, eyeY + 1, ez, scleraTop, eyeMat);
      }
    } else {
      // RPG & Exotic 4x3 recessed eyes (`rpg_luminous_4x3`, `round_bright_4x3`, `vertical_slit_4x3`, `arcane_glow_4x3`)
      const ixL = clamp(1 + shiftX, 0, 2);
      const ixR = ixL + 1;
      const baseSclera = eyeDef.pupilMode === 'arcane_glow' ? opt3MixHex(sclera, irisBright, 0.34) : sclera;
      opt3FillBox(g, ex0, eyeY, ez, xEnd, yTop, ez, baseSclera, eyeMat);

      if (eyeDef.pupilMode === 'vertical_slit') {
        opt3SetVox(g, ex0 + ixL, eyeY + 0, ez, opt3MixHex(irisBright, 0xffffff, 0.16), eyeMat);
        opt3SetVox(g, ex0 + ixR, eyeY + 0, ez, 0x120f10, 'eye_cornea');
        opt3SetVox(g, ex0 + ixL, eyeY + 1, ez, irisMain, eyeMat);
        opt3SetVox(g, ex0 + ixR, eyeY + 1, ez, 0x120f10, 'eye_cornea');
        opt3SetVox(g, ex0 + ixL, eyeY + 2, ez, glint, 'eye_cornea'); // Same-side upper-left catchlight
        opt3SetVox(g, ex0 + ixR, eyeY + 2, ez, 0x120f10, 'eye_cornea');
      } else if (eyeDef.pupilMode === 'arcane_glow') {
        const glowHi = opt3MixHex(irisBright, 0xffffff, 0.36);
        opt3SetVox(g, ex0 + ixL, eyeY + 0, ez, glowHi, 'emissive_rune');
        opt3SetVox(g, ex0 + ixR, eyeY + 0, ez, glowHi, 'emissive_rune');
        opt3SetVox(g, ex0 + ixL, eyeY + 1, ez, irisBright, 'emissive_rune');
        opt3SetVox(g, ex0 + ixR, eyeY + 1, ez, irisMain, 'emissive_rune');
        opt3SetVox(g, ex0 + ixL, eyeY + 2, ez, glint, 'emissive_rune'); // Same-side upper-left catchlight
        opt3SetVox(g, ex0 + ixR, eyeY + 2, ez, irisBright, 'emissive_rune');
      } else {
        const lowerGlow = opt3MixHex(irisBright, 0xffffff, 0.24);
        opt3SetVox(g, ex0 + ixL, eyeY + 0, ez, lowerGlow, eyeMat);
        opt3SetVox(g, ex0 + ixR, eyeY + 0, ez, irisBright, eyeMat);
        opt3SetVox(g, ex0 + ixL, eyeY + 1, ez, irisMain, eyeMat);
        opt3SetVox(g, ex0 + ixR, eyeY + 1, ez, pupilCore, eyeMat);
        opt3SetVox(g, ex0 + ixL, eyeY + 2, ez, shiftY < 0 ? irisMain : glint, eyeMat); // Same-side upper-left catchlight
        opt3SetVox(g, ex0 + ixR, eyeY + 2, ez, pupilCore, eyeMat);
        if (shiftY < 0) opt3SetVox(g, ex0 + ixL, eyeY + 1, ez, glint, eyeMat);
        if (eyeDef.id === 'round_bright_4x3') {
          const innerAdj = isLeft ? ixR + 1 : ixL - 1;
          if (innerAdj >= 0 && innerAdj < w) {
            opt3SetVox(g, ex0 + innerAdj, eyeY + 0, ez, opt3MixHex(sclera, irisBright, 0.36), eyeMat);
          }
        }
        for (let i = 0; i < w; i += 1) {
          if (i !== ixL && i !== ixR) opt3SetVox(g, ex0 + i, eyeY + 2, ez, scleraTop, eyeMat);
        }
      }
    }

    // 8. Expression-driven lid sculpting (when NOT actively blinking)
    if (!isCreatureShutter) {
      if (isAngry && h >= 2) {
        const innerX = isLeft ? xEnd : ex0;
        opt3SetVox(g, innerX, yTop, OPT3_Z_FACE, skinHex, 'eyelid_skin');
        if (w >= 4) {
          const innerX2 = isLeft ? xEnd - 1 : ex0 + 1;
          opt3SetVox(g, innerX2, yTop, OPT3_Z_FACE, opt3MixHex(skinHex, lidCrease, 0.42), 'eyelid_skin');
        }
      } else if (isSad && h >= 2) {
        const outerX = isLeft ? ex0 : xEnd;
        opt3SetVox(g, outerX, yTop, OPT3_Z_FACE, opt3MixHex(skinHex, lidCrease, 0.36), 'eyelid_skin');
      } else if (isSleepy) {
        // Heavy half-closed drooping skin-toned upper lids occluding catchlight cleanly
        opt3FillBox(g, ex0, lidY, OPT3_Z_FACE, xEnd, lidY, OPT3_Z_FACE, skinHex, 'skin_living');
        if (h >= 3) {
          opt3FillBox(g, ex0, yTop, OPT3_Z_FACE, xEnd, yTop, OPT3_Z_FACE, skinHex, 'eyelid_skin');
          opt3FillBox(g, ex0, yTop - 1, OPT3_Z_FACE, xEnd, yTop - 1, OPT3_Z_FACE, shutterLidCrease, 'eyelid_skin');
        } else {
          opt3FillBox(g, ex0, yTop, OPT3_Z_FACE, xEnd, yTop, OPT3_Z_FACE, shutterLidCrease, 'eyelid_skin');
        }
      } else if (isDetermined) {
        opt3FillBox(g, ex0, eyeY - 1, OPT3_Z_FACE, xEnd, eyeY - 1, OPT3_Z_FACE, opt3MixHex(skinHex, lidCrease, 0.45), 'eyelid_skin');
      } else if (isHappy) {
        opt3FillBox(g, ex0, eyeY - 1, OPT3_Z_FACE, xEnd, eyeY - 1, OPT3_Z_FACE, opt3MixHex(skinHex, 0xeba196, 0.22), 'skin_living');
      }
    } else {
      // 9. Live Active Blink (`blinkStage === 1` or `2`): Creature-Style Skin-Toned Eyelid Shutter!
      //    Occludes catchlight at stage >= 1, gently lifts lower lid at stage 2, ZERO dark horizontal bar!
      if (blinkStage === 1) {
        opt3FillBox(g, ex0, yTop, OPT3_Z_FACE, xEnd, yTop, OPT3_Z_FACE, shutterLidCrease, 'eyelid_skin');
      } else if (blinkStage === 2) {
        if (h >= 3) {
          opt3FillBox(g, ex0, yTop, OPT3_Z_FACE, xEnd, yTop, OPT3_Z_FACE, skinHex, 'eyelid_skin');
          opt3FillBox(g, ex0, yTop - 1, OPT3_Z_FACE, xEnd, yTop - 1, OPT3_Z_FACE, shutterLidCrease, 'eyelid_skin');
          opt3FillBox(g, ex0, eyeY - 1, OPT3_Z_FACE, xEnd, eyeY - 1, OPT3_Z_FACE, shutterLidCrease, 'eyelid_skin');
        } else if (h === 2) {
          opt3FillBox(g, ex0, yTop, OPT3_Z_FACE, xEnd, yTop, OPT3_Z_FACE, skinHex, 'eyelid_skin');
          opt3FillBox(g, ex0, eyeY - 1, OPT3_Z_FACE, xEnd, eyeY - 1, OPT3_Z_FACE, shutterLidCrease, 'eyelid_skin');
          opt3SetVox(g, ex0, eyeY, OPT3_Z_FACE, shutterLidCrease, 'eyelid_skin');
          opt3SetVox(g, xEnd, eyeY, OPT3_Z_FACE, shutterLidCrease, 'eyelid_skin');
        } else {
          opt3FillBox(g, ex0, eyeY, OPT3_Z_FACE, xEnd, eyeY, OPT3_Z_FACE, shutterLidCrease, 'eyelid_skin');
        }
      }
    }
  }
}

/**
 * 12 Hair-Luminance-Harmonized Eyebrows with strict horizontal continuity (`|dy| <= 1`)
 * and sleek continuous right-brow diagonal lift on `smirk` (ZERO stepped 2-block stair!).
 */
function opt3SculptBrows(g, opts) {
  const { skinHex, facialCols, browDef, eyeDef, expr, explicitBrowHex = null } = opts;
  const browMain = explicitBrowHex != null ? opt3MixHex(explicitBrowHex, facialCols.browMain, 0.35) : facialCols.browMain;
  const browSoft = opt3MixHex(browMain, skinHex, 0.42);
  const browColor = browDef.faint ? opt3MixHex(browSoft, skinHex, 0.32) : browMain;
  const browTailColor = browDef.faint ? opt3MixHex(browSoft, skinHex, 0.52) : browSoft;

  const browRestY = Math.max(OPT3_Y_BASE + 12, eyeDef.eyeY + eyeDef.h + 2);
  const isAngry = expr.id === 'angry';
  const isDetermined = expr.id === 'determined';
  const isSurprised = expr.id === 'surprised';
  const isSad = expr.id === 'sad';
  const isSmirk = expr.id === 'smirk';
  const isFear = expr.id === 'fear';
  const isHappy = expr.id === 'happy' || expr.id === 'laugh';
  const isSleepy = expr.id === 'sleepy';
  const isTalking = expr.id === 'talking';

  for (const [eyeX0, side] of [[eyeDef.lx0, -1], [eyeDef.rx0, 1]]) {
    const isLeft = side < 0;
    const span = clamp(browDef.span || 4, 3, 5);
    const centerEyeX = eyeX0 + (eyeDef.w - 1) * 0.5;
    const startX = Math.round(centerEyeX - (span - 1) * 0.5);

    let baseY = browRestY + (browDef.liftBias || 0);
    if (isSurprised) baseY += 2;
    else if (isFear) baseY += 1;
    else if (isAngry || isDetermined || isSleepy) baseY -= 1;
    else if (isHappy || isTalking) baseY += 1;

    const ys = [];
    for (let i = 0; i < span; i += 1) {
      const uInner = isLeft ? i / Math.max(1, span - 1) : 1 - i / Math.max(1, span - 1);
      const isOuter = uInner < 0.18;
      const isInner = uInner > 0.82;
      const isMid = !isOuter && !isInner;
      let dy = 0;

      if (browDef.arch >= 2 && isMid) dy += 1;
      else if (browDef.arch >= 1 && span === 3 && isMid) dy += 1;
      else if (browDef.arch >= 1 && isOuter && span >= 4) dy -= 1;
      if (isInner) dy += (browDef.innerBias || 0);
      if (isOuter) dy += (browDef.outerBias || 0);

      if (isAngry) {
        if (isInner) dy = -1;
        else if (isOuter) dy = 1;
        else dy = 0;
      } else if (isDetermined) {
        if (isInner) dy = -1;
        else dy = 0;
      } else if (isSad || isFear) {
        if (isInner) dy = 1;
        else if (isOuter) dy = -1;
        else dy = 0;
      } else if (isSurprised) {
        if (isOuter && span >= 4) dy = -1;
        else dy = 0;
      } else if (isSleepy) {
        if (isOuter) dy = -1;
        else dy = 0;
      } else if (isSmirk) {
        // Sleek continuous smirk: left brow steady cool inner dip, right brow smooth diagonal lift!
        if (isLeft) {
          dy = isInner ? -1 : 0;
        } else {
          dy = isMid ? 2 : 1;
        }
      }

      ys.push(clamp(Math.round(baseY + dy), OPT3_Y_BASE + 11, OPT3_Y_BASE + 15));
    }

    // Strict horizontal continuity (|y[i] - y[i-1]| <= 1, ZERO disconnected 2-block stair!)
    for (let i = 1; i < ys.length; i += 1) {
      if (ys[i] > ys[i - 1] + 1) ys[i] = ys[i - 1] + 1;
      else if (ys[i] < ys[i - 1] - 1) ys[i] = ys[i - 1] - 1;
    }

    for (let i = 0; i < span; i += 1) {
      const x = startX + i;
      // Split scar: clean 1-voxel skin notch break on left brow
      if (browDef.splitScar && isLeft && i === 1) continue;

      const uInner = isLeft ? i / Math.max(1, span - 1) : 1 - i / Math.max(1, span - 1);
      const isOuter = uInner < 0.18;
      const by = ys[i];
      const col = isOuter ? browTailColor : browColor;
      opt3SetVox(g, x, by, OPT3_Z_FACE, col, 'hair_strand');

      // Soft skin-blended bridge voxel when outer corner drops 1 step
      if (isOuter && i > 0 && by < ys[i - 1] && by + 1 <= OPT3_Y_BASE + 15) {
        opt3SetVox(g, x, by + 1, OPT3_Z_FACE, opt3MixHex(browTailColor, skinHex, 0.56), 'skin_living');
      } else if (isOuter && i < span - 1 && by < ys[i + 1] && by + 1 <= OPT3_Y_BASE + 15) {
        opt3SetVox(g, x, by + 1, OPT3_Z_FACE, opt3MixHex(browTailColor, skinHex, 0.56), 'skin_living');
      }

      if ((browDef.thickness >= 2 || (browDef.boldMid && !isOuter && uInner > 0.45)) && by + 1 <= OPT3_Y_BASE + 15) {
        const upperCol = browDef.fullHeight ? browColor : opt3MixHex(browColor, skinHex, 0.34);
        opt3SetVox(g, x, by + 1, OPT3_Z_FACE, upperCol, 'hair_strand');
      }
    }
  }
}

/**
 * 10 Option-B Sculpted Noses with crisp 90-degree profiles.
 */
function opt3SculptNose(g, noseId, skinHex, facialCols) {
  const { skinShade, skinHi } = facialCols;
  const tipHi = opt3MixHex(skinHex, skinHi, 0.50);
  const underShade = opt3MixHex(skinHex, skinShade, 0.56);
  const alarShade = opt3MixHex(skinHex, skinShade, 0.32);

  switch (noseId) {
    case 'pixel_none_minimal':
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE, 17, OPT3_Y_BASE + 6, OPT3_Z_FACE, tipHi, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 5, OPT3_Z_FACE, 17, OPT3_Y_BASE + 5, OPT3_Z_FACE, opt3MixHex(skinHex, skinShade, 0.28), 'skin_living');
      break;
    case 'pixel_dot':
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE + 1, 17, OPT3_Y_BASE + 6, OPT3_Z_FACE + 1, tipHi, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 5, OPT3_Z_FACE, 17, OPT3_Y_BASE + 5, OPT3_Z_FACE, opt3MixHex(skinHex, skinShade, 0.40), 'skin_living');
      break;
    case 'button_upturned':
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE + 1, 17, OPT3_Y_BASE + 8, OPT3_Z_FACE + 1, skinHex, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 7, OPT3_Z_FACE + 2, 17, OPT3_Y_BASE + 7, OPT3_Z_FACE + 2, tipHi, 'skin_living');
      opt3SetVox(g, 15, OPT3_Y_BASE + 6, OPT3_Z_FACE, alarShade, 'skin_living');
      opt3SetVox(g, 18, OPT3_Y_BASE + 6, OPT3_Z_FACE, alarShade, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 5, OPT3_Z_FACE, 17, OPT3_Y_BASE + 5, OPT3_Z_FACE, underShade, 'skin_living');
      break;
    case 'aquiline_ridged':
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE + 1, 17, OPT3_Y_BASE + 10, OPT3_Z_FACE + 1, skinHex, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 7, OPT3_Z_FACE + 2, 17, OPT3_Y_BASE + 9, OPT3_Z_FACE + 2, tipHi, 'skin_living');
      opt3SetVox(g, 15, OPT3_Y_BASE + 6, OPT3_Z_FACE, opt3MixHex(skinHex, skinShade, 0.38), 'skin_living');
      opt3SetVox(g, 18, OPT3_Y_BASE + 6, OPT3_Z_FACE, opt3MixHex(skinHex, skinShade, 0.38), 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 5, OPT3_Z_FACE + 1, 17, OPT3_Y_BASE + 5, OPT3_Z_FACE + 1, underShade, 'skin_living');
      break;
    case 'broad_sturdy':
      opt3FillBox(g, 15, OPT3_Y_BASE + 6, OPT3_Z_FACE + 1, 18, OPT3_Y_BASE + 7, OPT3_Z_FACE + 1, skinHex, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 8, OPT3_Z_FACE + 1, 17, OPT3_Y_BASE + 9, OPT3_Z_FACE + 1, skinHex, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE + 2, 17, OPT3_Y_BASE + 7, OPT3_Z_FACE + 2, tipHi, 'skin_living');
      opt3FillBox(g, 15, OPT3_Y_BASE + 5, OPT3_Z_FACE, 18, OPT3_Y_BASE + 5, OPT3_Z_FACE, underShade, 'skin_living');
      break;
    case 'long_refined':
      opt3FillBox(g, 16, OPT3_Y_BASE + 5, OPT3_Z_FACE + 1, 17, OPT3_Y_BASE + 10, OPT3_Z_FACE + 1, skinHex, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE + 2, 17, OPT3_Y_BASE + 7, OPT3_Z_FACE + 2, tipHi, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 4, OPT3_Z_FACE, 17, OPT3_Y_BASE + 4, OPT3_Z_FACE, underShade, 'skin_living');
      break;
    case 'short_soft':
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE + 1, 17, OPT3_Y_BASE + 7, OPT3_Z_FACE + 1, tipHi, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 8, OPT3_Z_FACE, 17, OPT3_Y_BASE + 8, OPT3_Z_FACE, skinHi, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 5, OPT3_Z_FACE, 17, OPT3_Y_BASE + 5, OPT3_Z_FACE, opt3MixHex(skinHex, skinShade, 0.42), 'skin_living');
      break;
    case 'noble_sharp':
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE + 1, 17, OPT3_Y_BASE + 10, OPT3_Z_FACE + 1, skinHex, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE + 2, 17, OPT3_Y_BASE + 8, OPT3_Z_FACE + 2, tipHi, 'skin_living');
      opt3SetVox(g, 15, OPT3_Y_BASE + 6, OPT3_Z_FACE, alarShade, 'skin_living');
      opt3SetVox(g, 18, OPT3_Y_BASE + 6, OPT3_Z_FACE, alarShade, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 5, OPT3_Z_FACE, 17, OPT3_Y_BASE + 5, OPT3_Z_FACE, underShade, 'skin_living');
      break;
    case 'curved_hook':
      opt3FillBox(g, 16, OPT3_Y_BASE + 5, OPT3_Z_FACE + 1, 17, OPT3_Y_BASE + 10, OPT3_Z_FACE + 1, skinHex, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE + 2, 17, OPT3_Y_BASE + 9, OPT3_Z_FACE + 2, tipHi, 'skin_living');
      opt3SetVox(g, 15, OPT3_Y_BASE + 6, OPT3_Z_FACE + 1, alarShade, 'skin_living');
      opt3SetVox(g, 18, OPT3_Y_BASE + 6, OPT3_Z_FACE + 1, alarShade, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 5, OPT3_Z_FACE + 1, 17, OPT3_Y_BASE + 5, OPT3_Z_FACE + 1, underShade, 'skin_living');
      break;
    case 'straight_classic':
    default:
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE + 1, 17, OPT3_Y_BASE + 9, OPT3_Z_FACE + 1, skinHex, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 6, OPT3_Z_FACE + 2, 17, OPT3_Y_BASE + 7, OPT3_Z_FACE + 2, tipHi, 'skin_living');
      opt3SetVox(g, 15, OPT3_Y_BASE + 6, OPT3_Z_FACE, alarShade, 'skin_living');
      opt3SetVox(g, 18, OPT3_Y_BASE + 6, OPT3_Z_FACE, alarShade, 'skin_living');
      opt3FillBox(g, 16, OPT3_Y_BASE + 5, OPT3_Z_FACE, 17, OPT3_Y_BASE + 5, OPT3_Z_FACE, underShade, 'skin_living');
      break;
  }
}

/**
 * 10 Orthogonal Mouths (decoupled from 12 lip colors) + 12 High-Contrast Expressions.
 */
function opt3SculptCheeksAndMouth(g, opts) {
  const { isM, skinHex, facialCols, lipPal, expr, mouthId = 'natural_thin' } = opts;
  const { skinShade } = facialCols;

  const rawLip = normalizeHexNumber(lipPal?.lipHex, isM ? 0xc9886a : 0xd87d7b);
  const lipNatural = opt3MixHex(rawLip, skinHex, isM ? 0.24 : 0.14);
  const lipSoft = opt3MixHex(lipNatural, skinHex, 0.44);
  const lipLine = opt3MixHex(opt3ShadeHex(lipNatural, 0.76), skinShade, 0.20);
  const lipHighlight = normalizeHexNumber(lipPal?.lowerLipHex, opt3MixHex(lipNatural, 0xf7dcd4, 0.24));
  const oralWarmDark = 0x522126;
  const tongueWarm = 0xa84c54;
  const teethWarm = 0xf4eee4;

  // Soft blended cheek blush (pale zero blush for `fear`, rosy for `happy`/`laugh`)
  const blushAmt = clamp(expr.cheekBlushIntensity ?? (isM ? 0.10 : 0.18), 0.0, 0.85) * 0.44;
  if (blushAmt > 0.03) {
    const blushCol = opt3MixHex(skinHex, 0xe8807c, blushAmt);
    opt3FillBox(g, 11, OPT3_Y_BASE + 5, OPT3_Z_FACE, 12, OPT3_Y_BASE + 6, OPT3_Z_FACE, blushCol, 'skin_living');
    opt3FillBox(g, 21, OPT3_Y_BASE + 5, OPT3_Z_FACE, 22, OPT3_Y_BASE + 6, OPT3_Z_FACE, blushCol, 'skin_living');
  }

  const my = OPT3_Y_BASE + 3; // y = 11
  const shape = expr.mouthShape || 'base';

  if (shape === 'smile') {
    opt3FillBox(g, 15, my, OPT3_Z_FACE, 18, my, OPT3_Z_FACE, lipLine, 'skin_living');
    opt3SetVox(g, 16, my, OPT3_Z_FACE, lipNatural, 'skin_living');
    opt3SetVox(g, 17, my, OPT3_Z_FACE, lipNatural, 'skin_living');
    opt3SetVox(g, 14, my + 1, OPT3_Z_FACE, lipNatural, 'skin_living');
    opt3SetVox(g, 19, my + 1, OPT3_Z_FACE, lipNatural, 'skin_living');
    opt3SetVox(g, 14, my, OPT3_Z_FACE, lipSoft, 'skin_living');
    opt3SetVox(g, 19, my, OPT3_Z_FACE, lipSoft, 'skin_living');
    opt3FillBox(g, 16, my - 1, OPT3_Z_FACE, 17, my - 1, OPT3_Z_FACE, opt3MixHex(lipHighlight, skinHex, 0.26), 'skin_living');
    return;
  }

  if (shape === 'laugh_open') {
    opt3ClearBox(g, 15, my - 1, OPT3_Z_FACE, 18, my, OPT3_Z_FACE);
    opt3FillBox(g, 15, my - 1, OPT3_Z_FACE - 2, 18, my, OPT3_Z_FACE - 2, oralWarmDark, 'skin_living');
    opt3FillBox(g, 15, my, OPT3_Z_FACE - 1, 18, my, OPT3_Z_FACE - 1, teethWarm, 'skin_living');
    opt3FillBox(g, 15, my - 1, OPT3_Z_FACE - 1, 18, my - 1, OPT3_Z_FACE - 1, oralWarmDark, 'skin_living');
    opt3SetVox(g, 16, my - 1, OPT3_Z_FACE - 1, tongueWarm, 'skin_living');
    opt3SetVox(g, 17, my - 1, OPT3_Z_FACE - 1, tongueWarm, 'skin_living');
    opt3SetVox(g, 14, my + 1, OPT3_Z_FACE, lipSoft, 'skin_living');
    opt3SetVox(g, 19, my + 1, OPT3_Z_FACE, lipSoft, 'skin_living');
    opt3SetVox(g, 14, my, OPT3_Z_FACE, lipNatural, 'skin_living');
    opt3SetVox(g, 19, my, OPT3_Z_FACE, lipNatural, 'skin_living');
    opt3FillBox(g, 16, my - 2, OPT3_Z_FACE, 17, my - 2, OPT3_Z_FACE, lipSoft, 'skin_living');
    return;
  }

  if (shape === 'snarl_frown') {
    opt3ClearBox(g, 15, my, OPT3_Z_FACE, 18, my, OPT3_Z_FACE);
    opt3FillBox(g, 15, my, OPT3_Z_FACE - 2, 18, my, OPT3_Z_FACE - 2, oralWarmDark, 'skin_living');
    opt3FillBox(g, 15, my, OPT3_Z_FACE - 1, 18, my, OPT3_Z_FACE - 1, teethWarm, 'skin_living');
    opt3SetVox(g, 15, my, OPT3_Z_FACE - 1, opt3MixHex(oralWarmDark, teethWarm, 0.40), 'skin_living');
    opt3SetVox(g, 18, my, OPT3_Z_FACE - 1, opt3MixHex(oralWarmDark, teethWarm, 0.40), 'skin_living');
    opt3SetVox(g, 14, my - 1, OPT3_Z_FACE, lipLine, 'skin_living');
    opt3SetVox(g, 19, my - 1, OPT3_Z_FACE, lipLine, 'skin_living');
    opt3FillBox(g, 16, my - 1, OPT3_Z_FACE, 17, my - 1, OPT3_Z_FACE, opt3MixHex(skinHex, skinShade, 0.48), 'skin_living');
    return;
  }

  if (shape === 'firm_set') {
    opt3FillBox(g, 14, my, OPT3_Z_FACE, 19, my, OPT3_Z_FACE, lipLine, 'skin_living');
    opt3FillBox(g, 16, my - 1, OPT3_Z_FACE, 17, my - 1, OPT3_Z_FACE, opt3MixHex(skinHex, skinShade, 0.44), 'skin_living');
    return;
  }

  if (shape === 'open_o') {
    opt3ClearBox(g, 16, my - 1, OPT3_Z_FACE, 17, my, OPT3_Z_FACE);
    opt3FillBox(g, 16, my - 1, OPT3_Z_FACE - 2, 17, my, OPT3_Z_FACE - 2, oralWarmDark, 'skin_living');
    opt3FillBox(g, 16, my - 1, OPT3_Z_FACE - 1, 17, my, OPT3_Z_FACE - 1, oralWarmDark, 'skin_living');
    opt3SetVox(g, 15, my, OPT3_Z_FACE, lipSoft, 'skin_living');
    opt3SetVox(g, 18, my, OPT3_Z_FACE, lipSoft, 'skin_living');
    opt3FillBox(g, 16, my - 2, OPT3_Z_FACE, 17, my - 2, OPT3_Z_FACE, lipSoft, 'skin_living');
    return;
  }

  if (shape === 'sad_frown') {
    opt3FillBox(g, 16, my + 1, OPT3_Z_FACE, 17, my + 1, OPT3_Z_FACE, lipLine, 'skin_living');
    opt3SetVox(g, 15, my, OPT3_Z_FACE, lipLine, 'skin_living');
    opt3SetVox(g, 18, my, OPT3_Z_FACE, lipLine, 'skin_living');
    opt3SetVox(g, 14, my - 1, OPT3_Z_FACE, lipSoft, 'skin_living');
    opt3SetVox(g, 19, my - 1, OPT3_Z_FACE, lipSoft, 'skin_living');
    return;
  }

  if (shape === 'smirk_asym') {
    opt3FillBox(g, 15, my, OPT3_Z_FACE, 18, my, OPT3_Z_FACE, lipLine, 'skin_living');
    opt3SetVox(g, 18, my, OPT3_Z_FACE, lipNatural, 'skin_living');
    opt3SetVox(g, 19, my + 1, OPT3_Z_FACE, lipNatural, 'skin_living');
    opt3SetVox(g, 20, my + 1, OPT3_Z_FACE, lipSoft, 'skin_living');
    opt3SetVox(g, 19, my, OPT3_Z_FACE, lipSoft, 'skin_living');
    return;
  }

  if (shape === 'fear_gasp') {
    opt3ClearBox(g, 15, my - 1, OPT3_Z_FACE, 18, my, OPT3_Z_FACE);
    opt3FillBox(g, 15, my - 1, OPT3_Z_FACE - 2, 18, my, OPT3_Z_FACE - 2, oralWarmDark, 'skin_living');
    opt3FillBox(g, 15, my - 1, OPT3_Z_FACE - 1, 18, my, OPT3_Z_FACE - 1, oralWarmDark, 'skin_living');
    opt3SetVox(g, 15, my, OPT3_Z_FACE - 1, teethWarm, 'skin_living');
    opt3SetVox(g, 18, my, OPT3_Z_FACE - 1, teethWarm, 'skin_living');
    opt3SetVox(g, 14, my - 1, OPT3_Z_FACE, lipLine, 'skin_living');
    opt3SetVox(g, 19, my - 1, OPT3_Z_FACE, lipLine, 'skin_living');
    opt3FillBox(g, 16, my - 2, OPT3_Z_FACE, 17, my - 2, OPT3_Z_FACE, lipSoft, 'skin_living');
    return;
  }

  if (shape === 'sleepy_parted') {
    opt3ClearBox(g, 16, my, OPT3_Z_FACE, 17, my, OPT3_Z_FACE);
    opt3FillBox(g, 16, my, OPT3_Z_FACE - 2, 17, my, OPT3_Z_FACE - 2, oralWarmDark, 'skin_living');
    opt3FillBox(g, 16, my, OPT3_Z_FACE - 1, 17, my, OPT3_Z_FACE - 1, oralWarmDark, 'skin_living');
    opt3FillBox(g, 16, my - 1, OPT3_Z_FACE, 17, my - 1, OPT3_Z_FACE, lipSoft, 'skin_living');
    return;
  }

  if (shape === 'talk_open') {
    opt3ClearBox(g, 15, my - 1, OPT3_Z_FACE, 18, my, OPT3_Z_FACE);
    opt3FillBox(g, 15, my - 1, OPT3_Z_FACE - 2, 18, my, OPT3_Z_FACE - 2, oralWarmDark, 'skin_living');
    opt3FillBox(g, 15, my - 1, OPT3_Z_FACE - 1, 18, my, OPT3_Z_FACE - 1, oralWarmDark, 'skin_living');
    opt3FillBox(g, 16, my, OPT3_Z_FACE - 1, 17, my, OPT3_Z_FACE - 1, teethWarm, 'skin_living');
    opt3SetVox(g, 14, my, OPT3_Z_FACE, lipNatural, 'skin_living');
    opt3SetVox(g, 19, my, OPT3_Z_FACE, lipNatural, 'skin_living');
    opt3FillBox(g, 15, my - 2, OPT3_Z_FACE, 18, my - 2, OPT3_Z_FACE, lipSoft, 'skin_living');
    return;
  }

  // Base resting mouths (10 distinct orthogonal shapes, all tinted by independent `lipPal`!)
  switch (mouthId) {
    case 'pixel_line':
      opt3FillBox(g, 15, my, OPT3_Z_FACE, 18, my, OPT3_Z_FACE, lipLine, 'skin_living');
      break;
    case 'pixel_tiny':
      opt3FillBox(g, 16, my, OPT3_Z_FACE, 17, my, OPT3_Z_FACE, lipNatural, 'skin_living');
      break;
    case 'full_sculpted':
      opt3FillBox(g, 15, my, OPT3_Z_FACE, 18, my, OPT3_Z_FACE, lipNatural, 'skin_living');
      opt3FillBox(g, 15, my - 1, OPT3_Z_FACE, 18, my - 1, OPT3_Z_FACE, opt3MixHex(lipHighlight, skinHex, 0.22), 'skin_living');
      opt3SetVox(g, 14, my, OPT3_Z_FACE, lipSoft, 'skin_living');
      opt3SetVox(g, 19, my, OPT3_Z_FACE, lipSoft, 'skin_living');
      break;
    case 'gentle_smile':
      opt3FillBox(g, 15, my, OPT3_Z_FACE, 18, my, OPT3_Z_FACE, lipNatural, 'skin_living');
      opt3SetVox(g, 14, my + 1, OPT3_Z_FACE, lipSoft, 'skin_living');
      opt3SetVox(g, 19, my + 1, OPT3_Z_FACE, lipSoft, 'skin_living');
      opt3FillBox(g, 16, my - 1, OPT3_Z_FACE, 17, my - 1, OPT3_Z_FACE, opt3MixHex(lipHighlight, skinHex, 0.30), 'skin_living');
      break;
    case 'stoic_flat':
      opt3FillBox(g, 14, my, OPT3_Z_FACE, 19, my, OPT3_Z_FACE, lipLine, 'skin_living');
      opt3FillBox(g, 16, my - 1, OPT3_Z_FACE, 17, my - 1, OPT3_Z_FACE, opt3MixHex(skinHex, skinShade, 0.42), 'skin_living');
      break;
    case 'smirk_corner':
      opt3FillBox(g, 15, my, OPT3_Z_FACE, 18, my, OPT3_Z_FACE, lipLine, 'skin_living');
      opt3SetVox(g, 19, my + 1, OPT3_Z_FACE, lipNatural, 'skin_living');
      opt3SetVox(g, 19, my, OPT3_Z_FACE, lipSoft, 'skin_living');
      break;
    case 'tusked_fierce':
      opt3FillBox(g, 14, my, OPT3_Z_FACE, 19, my, OPT3_Z_FACE, lipLine, 'skin_living');
      opt3SetVox(g, 14, my, OPT3_Z_FACE + 1, teethWarm, 'skin_living');
      opt3SetVox(g, 14, my + 1, OPT3_Z_FACE + 1, teethWarm, 'skin_living');
      opt3SetVox(g, 19, my, OPT3_Z_FACE + 1, teethWarm, 'skin_living');
      opt3SetVox(g, 19, my + 1, OPT3_Z_FACE + 1, teethWarm, 'skin_living');
      break;
    case 'heart_cupid':
      opt3FillBox(g, 16, my, OPT3_Z_FACE, 17, my, OPT3_Z_FACE, lipNatural, 'skin_living');
      opt3SetVox(g, 15, my, OPT3_Z_FACE, lipSoft, 'skin_living');
      opt3SetVox(g, 18, my, OPT3_Z_FACE, lipSoft, 'skin_living');
      opt3FillBox(g, 16, my - 1, OPT3_Z_FACE, 17, my - 1, OPT3_Z_FACE, opt3MixHex(lipHighlight, skinHex, 0.24), 'skin_living');
      break;
    case 'wide_warm':
      opt3FillBox(g, 14, my, OPT3_Z_FACE, 19, my, OPT3_Z_FACE, lipNatural, 'skin_living');
      opt3SetVox(g, 13, my, OPT3_Z_FACE, lipSoft, 'skin_living');
      opt3SetVox(g, 20, my, OPT3_Z_FACE, lipSoft, 'skin_living');
      opt3FillBox(g, 15, my - 1, OPT3_Z_FACE, 18, my - 1, OPT3_Z_FACE, opt3MixHex(lipHighlight, skinHex, 0.30), 'skin_living');
      break;
    case 'natural_thin':
    default:
      opt3FillBox(g, 15, my, OPT3_Z_FACE, 18, my, OPT3_Z_FACE, lipNatural, 'skin_living');
      opt3SetVox(g, 15, my, OPT3_Z_FACE, lipSoft, 'skin_living');
      opt3SetVox(g, 18, my, OPT3_Z_FACE, lipSoft, 'skin_living');
      opt3FillBox(g, 16, my - 1, OPT3_Z_FACE, 17, my - 1, OPT3_Z_FACE, isM ? opt3MixHex(skinHex, skinShade, 0.34) : opt3MixHex(lipHighlight, skinHex, 0.32), 'skin_living');
      break;
  }
}

/**
 * 8 Upgraded Sculpted Beards on 34x38x34 canvas with clear mouth window (`x=15..18, y=Y_BASE+3`).
 */
function opt3SculptBeard(g, beardId, opts) {
  if (!beardId || beardId === 'none') return;
  const { beardBase, beardHi, beardShadow, skinHex } = opts;
  const beardFn = opt3MakeOptionAHairColorFn(beardBase, beardHi, beardShadow);
  const brassCol = 0xdba948;
  const brassHi = 0xf4cf76;
  const mouthClear = (x, y, z) => !(z >= OPT3_Z_FACE && y === OPT3_Y_BASE + 3 && x >= 15 && x <= 18);

  if (beardId === 'light_stubble') {
    const stubCol = opt3MixHex(skinHex, beardBase, 0.30);
    for (let ly = 0; ly <= 4; ly += 1) {
      const y = OPT3_Y_BASE + ly;
      for (let x = 10; x <= 23; x += 1) {
        const ax = Math.abs((x + 0.5) - OPT3_CX);
        if (ly === 3 && ax <= 2.2) continue;
        if (g.get(x, y, OPT3_Z_FACE) !== 0 && ax <= 6.4) {
          g.set(x, y, OPT3_Z_FACE, stubCol, 'skin_living');
        }
      }
    }
    return;
  }

  if (beardId === 'trimmed_goatee') {
    opt3PaintHairLockSpline(
      g,
      [
        { x: OPT3_CX - 2.6, y: OPT3_Y_BASE + 4.0, z: OPT3_Z_FACE + 0.4, rx: 1.0, ry: 0.7, rz: 0.8 },
        { x: OPT3_CX + 2.6, y: OPT3_Y_BASE + 4.0, z: OPT3_Z_FACE + 0.4, rx: 1.0, ry: 0.7, rz: 0.8 },
      ],
      beardFn,
      'hair_strand',
      { exp: 2.3, filterFn: mouthClear }
    );
    opt3FillSuperEllipsoid(g, OPT3_CX, OPT3_Y_BASE + 0.8, OPT3_Z_FACE - 0.1, 2.7, 1.9, 1.5, 2.2, beardFn, 'hair_strand', mouthClear);
    return;
  }

  if (beardId === 'imperial_mustache') {
    for (const sgn of [-1, 1]) {
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX + sgn * 0.6, y: OPT3_Y_BASE + 4.1, z: OPT3_Z_FACE + 0.6, rx: 1.0, ry: 0.85, rz: 0.9 },
          { x: OPT3_CX + sgn * 3.4, y: OPT3_Y_BASE + 3.9, z: OPT3_Z_FACE + 0.7, rx: 1.1, ry: 0.8, rz: 0.85 },
          { x: OPT3_CX + sgn * 5.6, y: OPT3_Y_BASE + 4.9, z: OPT3_Z_FACE + 0.5, rx: 0.85, ry: 0.8, rz: 0.75 },
        ],
        beardFn,
        'hair_strand',
        { exp: 2.3, filterFn: mouthClear }
      );
    }
    opt3FillSuperEllipsoid(g, OPT3_CX, OPT3_Y_BASE + 1.4, OPT3_Z_FACE + 0.2, 1.2, 0.9, 0.8, 2.2, beardFn, 'hair_strand');
    return;
  }

  // Full beard jaw/cheek foundation for `short_full`, `ranger_beard`, `dwarven_twin_braid`, `sage_long`
  for (let ly = -1; ly <= 6; ly += 1) {
    const y = OPT3_Y_BASE + ly;
    for (let z = OPT3_Z_FACE - 5; z <= OPT3_Z_FACE + 1; z += 1) {
      for (let x = 9; x <= 24; x += 1) {
        const ax = Math.abs((x + 0.5) - OPT3_CX);
        if (!mouthClear(x, y, z)) continue;
        const maxLyAtAx = ax > 5.5 ? 6 : ax > 3.5 ? 4.5 : 4.2;
        if (ly > maxLyAtAx) continue;
        const maxAx = ly === -1 ? 3.2 : ly === 0 ? 5.0 : ly === 1 ? 6.3 : ly === 2 ? 7.1 : 7.7;
        if (ax > maxAx) continue;
        const frontLim = ly <= 0 ? OPT3_Z_FACE + 0.4 : OPT3_Z_FACE + 0.9;
        if (z > frontLim) continue;
        if (ly >= 1 && z < OPT3_Z_FACE - 1 && ax < 5.6) continue;
        if (ly < 1 && z < OPT3_Z_FACE - 3) continue;
        if (ly === 4 && z >= OPT3_Z_FACE && ax <= 3.6) {
          g.set(x, y, z, beardFn(x, y, z), 'hair_strand');
          continue;
        }
        if (ly <= 3 || ax >= 5.5) {
          g.set(x, y, z, beardFn(x, y, z), 'hair_strand');
        }
      }
    }
  }

  if (beardId === 'ranger_beard') {
    opt3PaintHairLockSpline(
      g,
      [
        { x: OPT3_CX, y: OPT3_Y_BASE + 0.4, z: OPT3_Z_FACE - 0.3, rx: 3.8, ry: 1.6, rz: 1.9 },
        { x: OPT3_CX, y: OPT3_Y_BASE - 2.2, z: OPT3_Z_FACE + 0.0, rx: 2.6, ry: 1.5, rz: 1.5 },
        { x: OPT3_CX, y: OPT3_Y_BASE - 3.8, z: OPT3_Z_FACE + 0.2, rx: 1.4, ry: 1.2, rz: 1.1 },
      ],
      beardFn,
      'hair_strand',
      { exp: 2.25 }
    );
  } else if (beardId === 'dwarven_twin_braid') {
    for (const sgn of [-1, 1]) {
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX + sgn * 2.4, y: OPT3_Y_BASE + 0.4, z: OPT3_Z_FACE + 0.1, rx: 1.9, ry: 1.6, rz: 1.6 },
          { x: OPT3_CX + sgn * 2.7, y: OPT3_Y_BASE - 2.6, z: OPT3_Z_FACE + 0.4, rx: 1.6, ry: 1.5, rz: 1.5 },
          { x: OPT3_CX + sgn * 2.5, y: OPT3_Y_BASE - 5.4, z: OPT3_Z_FACE + 0.5, rx: 1.3, ry: 1.3, rz: 1.3 },
        ],
        beardFn,
        'hair_strand',
        { exp: 2.3 }
      );
      opt3FillSuperEllipsoid(g, OPT3_CX + sgn * 2.6, OPT3_Y_BASE - 2.5, OPT3_Z_FACE + 0.4, 1.75, 0.85, 1.65, 2.4, (x, y) => (y % 2 === 0 ? brassHi : brassCol), 'brass');
      opt3FillSuperEllipsoid(g, OPT3_CX + sgn * 2.5, OPT3_Y_BASE - 4.8, OPT3_Z_FACE + 0.5, 1.45, 0.75, 1.4, 2.4, brassCol, 'brass');
    }
  } else if (beardId === 'sage_long') {
    opt3PaintHairLockSpline(
      g,
      [
        { x: OPT3_CX, y: OPT3_Y_BASE + 0.2, z: OPT3_Z_FACE - 0.2, rx: 4.1, ry: 1.8, rz: 1.9 },
        { x: OPT3_CX, y: OPT3_Y_BASE - 2.8, z: OPT3_Z_FACE + 0.2, rx: 3.1, ry: 1.8, rz: 1.6 },
        { x: OPT3_CX, y: OPT3_Y_BASE - 5.6, z: OPT3_Z_FACE + 0.4, rx: 2.0, ry: 1.5, rz: 1.3 },
        { x: OPT3_CX, y: OPT3_Y_BASE - 7.0, z: OPT3_Z_FACE + 0.5, rx: 1.2, ry: 1.1, rz: 1.0 },
      ],
      beardFn,
      'hair_strand',
      { exp: 2.2 }
    );
  }
}

/**
 * Domed hair cap with FULLER lateral/side volume (`widthPad` 1.9..2.65) so hair crowns & sides
 * sit proudly beyond the temples above the ears — NEVER skin-tight or goofy in 0-degree Front view!
 */
function opt3PaintDomedHairCap(g, hairFn, opts = {}) {
  const crownLift = opts.crownLift ?? 2.6;
  const widthPad = opts.widthPad ?? 2.15;
  const frontCutLy = opts.frontCutLy ?? 15.2;
  const partX = opts.partX ?? null;
  const napeMinLy = opts.napeMinLy ?? 5;
  const sideMinLy = opts.sideMinLy ?? 10;
  const exp = opts.exp ?? 2.2;

  const domeCy = OPT3_Y_BASE + 12.6 + crownLift * 0.35;
  const domeCz = OPT3_Z_BACK + 7.2;
  const rx = 7.6 + widthPad;
  const ry = 8.4 + crownLift * 0.65;
  const rz = 8.4 + widthPad * 0.62;

  opt3FillSuperEllipsoid(g, OPT3_CX, domeCy, domeCz, rx, ry, rz, exp, hairFn, 'hair_strand', (x, y, z, d) => {
    const ly = y - OPT3_Y_BASE;
    const ax = Math.abs((x + 0.5) - OPT3_CX);
    if (z >= OPT3_Z_FACE - 2 && ly < frontCutLy - Math.max(0, (ax - 3.5) * 0.30)) return false;
    if (z >= OPT3_Z_BACK + 9 && ly < sideMinLy) return false;
    if (!opts.coverEars && ly < Math.max(11, sideMinLy)) {
      if (z >= OPT3_Z_BACK + 3.8) return false;
      if (z >= OPT3_Z_BACK + 2.2 && ax >= 5.2) return false;
    }
    if (ly < napeMinLy) return false;
    if (ly < napeMinLy + 3 && z < OPT3_Z_BACK + 2 && ax > 4.8 + (ly - napeMinLy) * 0.85) return false;
    if (partX != null && Math.abs((x + 0.5) - partX) < 0.7 && ly >= 18 && z >= OPT3_Z_BACK + 7 && d > 0.82) return false;
    if (z >= OPT3_Z_FACE && ly < frontCutLy) return false;
    if (g.get(x, y, z) !== 0 && z >= OPT3_Z_FACE - 3 && ly < 16) return false;
    return true;
  });

  if (partX != null) {
    const px = Math.round(partX);
    for (let z = OPT3_Z_BACK + 7; z <= OPT3_Z_FACE - 2; z += 1) {
      for (let y = OPT3_Y_BASE + 17; y <= OPT3_Y_BASE + 23; y += 1) {
        const v = g.get(px, y, z);
        if (v !== 0) g.set(px, y, z, opt3ShadeHex(v & 0xffffff, 0.78), 'hair_strand');
      }
    }
  }
}

/**
 * 24 Option-A Sculpted Hairstyles with lush macro shading, fuller lateral temple volume
 * (so Front view NEVER looks skin-tight/goofy), and unmistakable silhouettes from Front, 3/4, & Rear.
 */
function opt3SculptHairstyle(g, hairstyleId, opts) {
  if (!hairstyleId || hairstyleId === 'clean_shaved') return;

  const { hairBase, hairHi, hairShadow, facialCols, faceDef, ribbonCol: customRibbon } = opts;
  const hairFn = opt3MakeOptionAHairColorFn(hairBase, hairHi, hairShadow);
  const ribbonCol = customRibbon ?? 0xb84038;
  const ribbonHi = opt3MixHex(ribbonCol, 0xffd2c2, 0.28);
  const brassCol = 0xdba948;
  const brassHi = 0xf4cf76;

  const keepBrowClear = (x, y, z) => {
    if (z === OPT3_Z_FACE && y <= OPT3_Y_BASE + 13 && x >= 11 && x <= 22) return false;
    return true;
  };

  // Outward-flared temple volume & soft sideburns in front of/above ears for balanced 0-deg Front silhouette!
  const paintTempleVolumeLocks = (endLy = 10.5, flareX = 8.8, thickness = 1.0, sides = [-1, 1]) => {
    for (const sgn of sides) {
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX + sgn * (flareX - 0.2), y: OPT3_Y_BASE + 17.6, z: OPT3_Z_BACK + 9.2, rx: 1.55 * thickness, ry: 2.0, rz: 2.4 * thickness },
          { x: OPT3_CX + sgn * (flareX + 0.25), y: OPT3_Y_BASE + 14.2, z: OPT3_Z_BACK + 10.0, rx: 1.45 * thickness, ry: 1.8, rz: 2.0 * thickness },
          { x: OPT3_CX + sgn * (flareX - 0.45), y: OPT3_Y_BASE + endLy, z: OPT3_Z_BACK + 10.4, rx: 1.05 * thickness, ry: 1.25, rz: 1.3 * thickness },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.2 }
      );
    }
  };

  const paintSweptFringe = (dir = 1, fullness = 1.05) => {
    const zF = OPT3_Z_FACE + 0.6;
    opt3PaintHairLockSpline(
      g,
      [
        { x: OPT3_CX - dir * 4.8, y: OPT3_Y_BASE + 20.2, z: zF - 1.5, rx: 3.2, ry: 1.9, rz: 2.1 },
        { x: OPT3_CX - dir * 0.6, y: OPT3_Y_BASE + 18.6, z: zF + 0.5, rx: 3.6 * fullness, ry: 1.85, rz: 1.8 },
        { x: OPT3_CX + dir * 3.1, y: OPT3_Y_BASE + 16.3, z: zF + 0.7, rx: 2.6 * fullness, ry: 1.45, rz: 1.4 },
        { x: OPT3_CX + dir * 6.2, y: OPT3_Y_BASE + 14.3, z: zF - 0.2, rx: 1.55, ry: 1.25, rz: 1.2 },
      ],
      hairFn,
      'hair_strand',
      { exp: 2.25, filterFn: keepBrowClear }
    );
    opt3PaintHairLockSpline(
      g,
      [
        { x: OPT3_CX - dir * 5.2, y: OPT3_Y_BASE + 18.8, z: zF - 0.6, rx: 2.1, ry: 1.65, rz: 1.6 },
        { x: OPT3_CX - dir * 7.4, y: OPT3_Y_BASE + 15.0, z: zF - 0.8, rx: 1.65, ry: 1.65, rz: 1.4 },
        { x: OPT3_CX - dir * 8.1, y: OPT3_Y_BASE + 12.2, z: zF - 1.7, rx: 1.2, ry: 1.25, rz: 1.2 },
      ],
      hairFn,
      'hair_strand',
      { exp: 2.2, filterFn: keepBrowClear }
    );
  };

  const paintFramingLocks = (endLy = 4.5, thickness = 1.0, flareX = 8.6, tuckBehindElvenEars = false) => {
    const zLock = tuckBehindElvenEars ? OPT3_Z_FACE - 2.6 : OPT3_Z_FACE - 2.1;
    for (const sgn of [-1, 1]) {
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX + sgn * (flareX + 0.1), y: OPT3_Y_BASE + 16.0, z: zLock - 0.8, rx: 1.6 * thickness, ry: 1.9, rz: 2.2 * thickness },
          { x: OPT3_CX + sgn * (flareX + 0.35), y: OPT3_Y_BASE + 11.2, z: zLock, rx: 1.45 * thickness, ry: 1.9, rz: 1.85 * thickness },
          { x: OPT3_CX + sgn * (flareX - 0.35), y: OPT3_Y_BASE + Math.max(endLy + 2, 5.5), z: zLock + 0.4, rx: 1.25 * thickness, ry: 1.6, rz: 1.5 * thickness },
          { x: OPT3_CX + sgn * (flareX - 1.1), y: OPT3_Y_BASE + endLy, z: zLock + 0.8, rx: 1.0 * thickness, ry: 1.15, rz: 1.1 * thickness },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.22 }
      );
    }
  };

  switch (hairstyleId) {
    case 'short_crop': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.5, widthPad: 2.0, frontCutLy: 15.2, partX: OPT3_CX - 3.6, napeMinLy: 6, sideMinLy: 10.5 });
      paintSweptFringe(1, 1.05);
      paintTempleVolumeLocks(10.2, 8.7, 0.95);
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX - 1.6, y: OPT3_Y_BASE + 21.0, z: OPT3_Z_BACK + 10.4, rx: 2.9, ry: 1.6, rz: 2.7 },
          { x: OPT3_CX + 1.8, y: OPT3_Y_BASE + 21.8, z: OPT3_Z_BACK + 13.0, rx: 2.6, ry: 1.55, rz: 2.3 },
          { x: OPT3_CX + 4.1, y: OPT3_Y_BASE + 20.0, z: OPT3_Z_BACK + 14.4, rx: 1.6, ry: 1.25, rz: 1.5 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.25 }
      );
      break;
    }

    case 'tousled_bangs': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 3.1, widthPad: 2.35, frontCutLy: 14.8, napeMinLy: 5, sideMinLy: 9.5 });
      paintTempleVolumeLocks(8.8, 9.2, 1.1);
      // Four distinct playful tousled front-tuck locks + crown spikes
      for (const [ox, drop, rzOff] of [[-4.8, 13.8, 0.2], [-1.6, 14.1, 0.8], [1.9, 13.9, 0.8], [5.0, 13.6, 0.1]]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + ox * 0.7, y: OPT3_Y_BASE + 20.4, z: OPT3_Z_FACE - 1.4, rx: 2.0, ry: 1.6, rz: 1.8 },
            { x: OPT3_CX + ox, y: OPT3_Y_BASE + 17.0, z: OPT3_Z_FACE + rzOff, rx: 1.7, ry: 1.5, rz: 1.5 },
            { x: OPT3_CX + ox * 1.12, y: OPT3_Y_BASE + drop, z: OPT3_Z_FACE + rzOff + 0.2, rx: 1.1, ry: 1.1, rz: 1.0 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.2, filterFn: keepBrowClear }
        );
      }
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 3.0, y: OPT3_Y_BASE + 21.8, z: OPT3_Z_BACK + 8.0, rx: 2.2, ry: 1.5, rz: 2.2 },
            { x: OPT3_CX + sgn * 6.8, y: OPT3_Y_BASE + 22.8, z: OPT3_Z_BACK + 6.4, rx: 1.6, ry: 1.3, rz: 1.6 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.2 }
        );
      }
      break;
    }

    case 'slick_back': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.7, widthPad: 2.05, frontCutLy: 16.5, napeMinLy: 5, sideMinLy: 10.5 });
      paintTempleVolumeLocks(10.6, 8.8, 0.92);
      // Swept-back pompadour wave ridges
      for (const ox of [-3.6, 0.0, 3.6]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + ox, y: OPT3_Y_BASE + 18.6, z: OPT3_Z_FACE - 0.6, rx: 2.4, ry: 1.7, rz: 1.8 },
            { x: OPT3_CX + ox * 1.05, y: OPT3_Y_BASE + 22.0, z: OPT3_Z_BACK + 10.0, rx: 2.7, ry: 1.8, rz: 2.6 },
            { x: OPT3_CX + ox * 1.0, y: OPT3_Y_BASE + 19.6, z: OPT3_Z_BACK + 3.0, rx: 2.5, ry: 1.9, rz: 2.2 },
            { x: OPT3_CX + ox * 0.85, y: OPT3_Y_BASE + 8.0, z: OPT3_Z_BACK - 0.4, rx: 2.2, ry: 2.2, rz: 1.8 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.25 }
        );
      }
      break;
    }

    case 'side_swept': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.5, widthPad: 2.25, frontCutLy: 14.8, partX: OPT3_CX - 4.0, napeMinLy: 3, sideMinLy: 8, coverEars: !faceDef?.elvenEars });
      paintSweptFringe(1, 1.14);
      paintTempleVolumeLocks(9.0, 9.1, 1.05);
      // Long graceful swept cheek curtain on right, sleek layered tuck on left
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX + 8.6, y: OPT3_Y_BASE + 16.2, z: OPT3_Z_FACE - 2.2, rx: 1.75, ry: 2.0, rz: 2.5 },
          { x: OPT3_CX + 9.2, y: OPT3_Y_BASE + 10.4, z: OPT3_Z_FACE - 1.6, rx: 1.65, ry: 2.0, rz: 2.2 },
          { x: OPT3_CX + 8.4, y: OPT3_Y_BASE + 5.0, z: OPT3_Z_FACE - 1.1, rx: 1.4, ry: 1.8, rz: 1.8 },
          { x: OPT3_CX + 7.2, y: OPT3_Y_BASE + 1.8, z: OPT3_Z_FACE - 0.5, rx: 1.1, ry: 1.2, rz: 1.2 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.22 }
      );
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX - 8.5, y: OPT3_Y_BASE + 15.8, z: OPT3_Z_FACE - 3.0, rx: 1.5, ry: 1.8, rz: 2.1 },
          { x: OPT3_CX - 8.7, y: OPT3_Y_BASE + 10.2, z: OPT3_Z_FACE - 2.8, rx: 1.35, ry: 1.8, rz: 1.9 },
          { x: OPT3_CX - 7.8, y: OPT3_Y_BASE + 5.6, z: OPT3_Z_FACE - 2.4, rx: 1.15, ry: 1.4, rz: 1.4 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.22 }
      );
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX, y: OPT3_Y_BASE + 10.0, z: OPT3_Z_BACK + 0.4, rx: 7.8, ry: 2.8, rz: 2.2 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 4.4, z: OPT3_Z_BACK - 0.4, rx: 7.0, ry: 2.4, rz: 2.0 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 1.4, z: OPT3_Z_BACK - 0.6, rx: 5.5, ry: 1.5, rz: 1.4 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.22 }
      );
      break;
    }

    case 'high_ponytail': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.4, widthPad: 2.05, frontCutLy: 15.0, partX: OPT3_CX - 3.2, napeMinLy: 6, sideMinLy: 10 });
      paintSweptFringe(1, 1.0);
      paintFramingLocks(4.5, 1.0, 8.8, faceDef?.elvenEars);
      // Sculpted silk ribbon tie & fluttering tails
      opt3FillSuperEllipsoid(g, OPT3_CX, OPT3_Y_BASE + 17.8, OPT3_Z_BACK - 0.5, 2.6, 1.6, 1.8, 2.3, (x, y) => (y >= OPT3_Y_BASE + 18 ? ribbonHi : ribbonCol), 'silk');
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 1.4, y: OPT3_Y_BASE + 16.8, z: OPT3_Z_BACK - 1.3, rx: 0.9, ry: 0.85, rz: 0.8 },
            { x: OPT3_CX + sgn * 2.7, y: OPT3_Y_BASE + 13.2, z: OPT3_Z_BACK - 2.6, rx: 0.85, ry: 0.85, rz: 0.75 },
          ],
          ribbonCol,
          'silk',
          { exp: 2.3 }
        );
      }
      // Dramatic high parabolic arched ponytail
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX, y: OPT3_Y_BASE + 18.4, z: OPT3_Z_BACK - 0.9, rx: 2.3, ry: 2.1, rz: 2.2 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 20.0, z: OPT3_Z_BACK - 3.6, rx: 3.1, ry: 2.5, rz: 2.6 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 16.4, z: OPT3_Z_BACK - 6.3, rx: 3.6, ry: 2.8, rz: 2.7 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 10.4, z: OPT3_Z_BACK - 7.8, rx: 3.4, ry: 2.5, rz: 2.4 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 4.8, z: OPT3_Z_BACK - 7.4, rx: 2.4, ry: 1.9, rz: 1.7 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 1.2, z: OPT3_Z_BACK - 6.0, rx: 1.35, ry: 1.2, rz: 1.1 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.15 }
      );
      break;
    }

    case 'twin_tails': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.4, widthPad: 2.05, frontCutLy: 14.8, partX: OPT3_CX, napeMinLy: 6, sideMinLy: 10 });
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 1.1, y: OPT3_Y_BASE + 19.6, z: OPT3_Z_FACE - 0.5, rx: 2.2, ry: 1.65, rz: 1.7 },
            { x: OPT3_CX + sgn * 3.8, y: OPT3_Y_BASE + 16.9, z: OPT3_Z_FACE + 0.6, rx: 2.3, ry: 1.5, rz: 1.4 },
            { x: OPT3_CX + sgn * 6.4, y: OPT3_Y_BASE + 14.4, z: OPT3_Z_FACE - 0.1, rx: 1.6, ry: 1.35, rz: 1.2 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.2, filterFn: keepBrowClear }
        );
      }
      paintFramingLocks(5.5, 0.92, 8.6, faceDef?.elvenEars);
      for (const sgn of [-1, 1]) {
        opt3FillSuperEllipsoid(g, OPT3_CX + sgn * 9.2, OPT3_Y_BASE + 16.6, OPT3_Z_BACK + 4.4, 1.55, 1.55, 1.75, 2.3, (x, y) => (y >= OPT3_Y_BASE + 17 ? ribbonHi : ribbonCol), 'silk');
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 9.8, y: OPT3_Y_BASE + 17.0, z: OPT3_Z_BACK + 4.0, rx: 1.9, ry: 1.9, rz: 2.0 },
            { x: OPT3_CX + sgn * 12.2, y: OPT3_Y_BASE + 15.8, z: OPT3_Z_BACK + 2.6, rx: 2.3, ry: 2.2, rz: 2.3 },
            { x: OPT3_CX + sgn * 13.4, y: OPT3_Y_BASE + 11.2, z: OPT3_Z_BACK + 1.8, rx: 2.5, ry: 2.3, rz: 2.3 },
            { x: OPT3_CX + sgn * 12.7, y: OPT3_Y_BASE + 5.8, z: OPT3_Z_BACK + 2.4, rx: 2.0, ry: 1.9, rz: 1.8 },
            { x: OPT3_CX + sgn * 13.4, y: OPT3_Y_BASE + 1.8, z: OPT3_Z_BACK + 3.2, rx: 1.3, ry: 1.25, rz: 1.15 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.15 }
        );
      }
      break;
    }

    case 'braided_crown': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.0, widthPad: 2.0, frontCutLy: 15.4, partX: OPT3_CX, napeMinLy: 5, sideMinLy: 10 });
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 1.4, y: OPT3_Y_BASE + 19.4, z: OPT3_Z_FACE - 0.5, rx: 2.1, ry: 1.45, rz: 1.4 },
            { x: OPT3_CX + sgn * 5.0, y: OPT3_Y_BASE + 16.7, z: OPT3_Z_FACE - 0.2, rx: 2.0, ry: 1.35, rz: 1.3 },
            { x: OPT3_CX + sgn * 8.1, y: OPT3_Y_BASE + 13.4, z: OPT3_Z_FACE - 1.6, rx: 1.55, ry: 1.6, rz: 1.4 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.25 }
        );
      }
      paintFramingLocks(5.8, 0.9, 8.7, faceDef?.elvenEars);
      const braidSegs = 36;
      for (let i = 0; i < braidSegs; i += 1) {
        const a = (i / braidSegs) * Math.PI * 2;
        const bx = OPT3_CX + Math.cos(a) * 8.7;
        const bz = OPT3_Z_BACK + 7.4 + Math.sin(a) * 8.4;
        const by = OPT3_Y_BASE + 19.4 + Math.sin(a) * 0.55;
        const plaitPhase = Math.sin(a * 6.0);
        const plaitCol = (x, y, z) =>
          plaitPhase > 0.25
            ? opt3MixHex(hairFn(x, y, z), hairHi, 0.24)
            : plaitPhase < -0.25
              ? opt3MixHex(hairFn(x, y, z), hairShadow, 0.16)
              : hairFn(x, y, z);
        opt3FillSuperEllipsoid(g, bx, by, bz, 1.55, 1.4, 1.55, 2.3, plaitCol, 'hair_strand');
      }
      opt3FillSuperEllipsoid(g, OPT3_CX, OPT3_Y_BASE + 20.0, OPT3_Z_FACE + 0.4, 1.7, 1.05, 0.95, 2.3, (x, y) => (y >= OPT3_Y_BASE + 20 ? brassHi : brassCol), 'brass');
      opt3FillSuperEllipsoid(g, OPT3_CX, OPT3_Y_BASE + 8.4, OPT3_Z_BACK - 1.7, 3.8, 2.9, 2.6, 2.25, hairFn, 'hair_strand');
      break;
    }

    case 'long_straight': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.5, widthPad: 2.25, frontCutLy: 14.9, partX: OPT3_CX - 1.8, napeMinLy: 1, sideMinLy: 6, coverEars: !faceDef?.elvenEars });
      paintSweptFringe(1, 1.0);
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 8.8, y: OPT3_Y_BASE + 15.8, z: OPT3_Z_FACE - 2.5, rx: 1.75, ry: 2.1, rz: 2.5 },
            { x: OPT3_CX + sgn * 9.2, y: OPT3_Y_BASE + 9.0, z: OPT3_Z_FACE - 2.3, rx: 1.7, ry: 2.2, rz: 2.4 },
            { x: OPT3_CX + sgn * 8.9, y: OPT3_Y_BASE + 2.2, z: OPT3_Z_FACE - 1.9, rx: 1.55, ry: 2.0, rz: 2.1 },
            { x: OPT3_CX + sgn * 8.3, y: OPT3_Y_BASE - 3.2, z: OPT3_Z_FACE - 1.3, rx: 1.3, ry: 1.6, rz: 1.5 },
            { x: OPT3_CX + sgn * 7.8, y: OPT3_Y_BASE - 5.8, z: OPT3_Z_FACE - 0.9, rx: 1.0, ry: 1.15, rz: 1.1 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.22 }
        );
      }
      for (const [ox, lenDrop, zWave] of [[-4.3, -5.2, -0.4], [0, -6.4, -0.9], [4.3, -5.2, -0.4]]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + ox, y: OPT3_Y_BASE + 12.2, z: OPT3_Z_BACK + 0.5, rx: 3.4, ry: 2.6, rz: 2.1 },
            { x: OPT3_CX + ox * 1.04, y: OPT3_Y_BASE + 5.0, z: OPT3_Z_BACK - 0.4 + zWave * 0.4, rx: 3.3, ry: 2.6, rz: 2.1 },
            { x: OPT3_CX + ox * 1.06, y: OPT3_Y_BASE - 1.6, z: OPT3_Z_BACK - 1.0 + zWave, rx: 2.9, ry: 2.2, rz: 1.9 },
            { x: OPT3_CX + ox * 1.0, y: OPT3_Y_BASE + lenDrop, z: OPT3_Z_BACK - 0.6 + zWave, rx: 2.0, ry: 1.5, rz: 1.4 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.22 }
        );
      }
      break;
    }

    case 'wavy_shoulder': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.6, widthPad: 2.4, frontCutLy: 14.8, partX: OPT3_CX - 2.4, napeMinLy: 2, sideMinLy: 6, coverEars: true });
      paintSweptFringe(1, 1.08);
      // Wide S-wave flaring shoulder curls on both sides!
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 8.8, y: OPT3_Y_BASE + 16.0, z: OPT3_Z_FACE - 2.8, rx: 1.85, ry: 2.0, rz: 2.8 },
            { x: OPT3_CX + sgn * 10.1, y: OPT3_Y_BASE + 11.4, z: OPT3_Z_FACE - 2.2, rx: 2.0, ry: 2.1, rz: 2.8 },
            { x: OPT3_CX + sgn * 9.0, y: OPT3_Y_BASE + 7.2, z: OPT3_Z_FACE - 2.8, rx: 1.9, ry: 2.0, rz: 2.6 },
            { x: OPT3_CX + sgn * 10.4, y: OPT3_Y_BASE + 3.0, z: OPT3_Z_FACE - 1.8, rx: 1.95, ry: 1.8, rz: 2.3 },
            { x: OPT3_CX + sgn * 9.6, y: OPT3_Y_BASE + 0.4, z: OPT3_Z_FACE - 1.2, rx: 1.4, ry: 1.3, rz: 1.6 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.18 }
        );
      }
      for (const ox of [-4.6, 0, 4.6]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + ox, y: OPT3_Y_BASE + 11.5, z: OPT3_Z_BACK + 0.4, rx: 3.4, ry: 2.6, rz: 2.2 },
            { x: OPT3_CX + ox * 1.12, y: OPT3_Y_BASE + 6.4, z: OPT3_Z_BACK - 1.2, rx: 3.5, ry: 2.4, rz: 2.3 },
            { x: OPT3_CX + ox * 1.05, y: OPT3_Y_BASE + 2.2, z: OPT3_Z_BACK - 0.2, rx: 3.2, ry: 1.9, rz: 2.0 },
            { x: OPT3_CX + ox * 1.16, y: OPT3_Y_BASE - 0.2, z: OPT3_Z_BACK - 1.4, rx: 2.3, ry: 1.4, rz: 1.6 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.18 }
        );
      }
      break;
    }

    case 'bob_cut': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.6, widthPad: 2.45, frontCutLy: 14.6, partX: OPT3_CX - 2.6, napeMinLy: 4, sideMinLy: 5, coverEars: true });
      paintSweptFringe(1, 1.10);
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 9.1, y: OPT3_Y_BASE + 15.6, z: OPT3_Z_BACK + 9.2, rx: 1.95, ry: 2.2, rz: 3.8 },
            { x: OPT3_CX + sgn * 9.6, y: OPT3_Y_BASE + 9.6, z: OPT3_Z_BACK + 9.4, rx: 2.0, ry: 2.4, rz: 4.0 },
            { x: OPT3_CX + sgn * 8.6, y: OPT3_Y_BASE + 5.2, z: OPT3_Z_BACK + 10.4, rx: 1.75, ry: 1.9, rz: 3.5 },
            { x: OPT3_CX + sgn * 7.2, y: OPT3_Y_BASE + 3.4, z: OPT3_Z_BACK + 11.6, rx: 1.35, ry: 1.3, rz: 2.5 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.22 }
        );
      }
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX, y: OPT3_Y_BASE + 10.6, z: OPT3_Z_BACK + 0.3, rx: 8.6, ry: 2.8, rz: 2.4 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 6.2, z: OPT3_Z_BACK - 0.2, rx: 8.0, ry: 2.3, rz: 2.2 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 4.0, z: OPT3_Z_BACK + 1.0, rx: 6.7, ry: 1.5, rz: 1.8 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.22 }
      );
      break;
    }

    case 'raider_mohawk': {
      // Towering dramatic jagged mohawk crest from forehead to nape with sleek buzzed fade strips
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX, y: OPT3_Y_BASE + 17.6, z: OPT3_Z_FACE - 0.6, rx: 2.1, ry: 2.0, rz: 1.8 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 23.6, z: OPT3_Z_FACE - 2.8, rx: 2.3, ry: 2.6, rz: 2.4 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 24.4, z: OPT3_Z_BACK + 8.0, rx: 2.3, ry: 2.8, rz: 3.0 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 22.0, z: OPT3_Z_BACK + 2.4, rx: 2.1, ry: 2.5, rz: 2.4 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 13.0, z: OPT3_Z_BACK - 1.2, rx: 1.9, ry: 2.4, rz: 2.0 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 4.5, z: OPT3_Z_BACK - 2.2, rx: 1.4, ry: 1.8, rz: 1.5 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.3 }
      );
      // Forward-swept punk fin spikes along the crest
      for (const [sy, sz] of [[25.5, OPT3_Z_FACE - 3.6], [26.2, OPT3_Z_BACK + 8.6], [24.6, OPT3_Z_BACK + 4.0]]) {
        opt3FillSuperEllipsoid(g, OPT3_CX, OPT3_Y_BASE + sy, sz, 1.35, 1.8, 1.7, 2.3, hairFn, 'hair_strand');
      }
      // Subtle dark fade band hugging upper temples so sides look intentional & badass
      const fadeCol = opt3MixHex(hairBase, hairShadow, 0.35);
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 3.8, y: OPT3_Y_BASE + 19.6, z: OPT3_Z_BACK + 10.6, rx: 1.1, ry: 0.9, rz: 2.6 },
            { x: OPT3_CX + sgn * 3.8, y: OPT3_Y_BASE + 19.0, z: OPT3_Z_BACK + 4.8, rx: 1.1, ry: 1.0, rz: 2.4 },
          ],
          fadeCol,
          'hair_strand',
          { exp: 2.3 }
        );
      }
      break;
    }

    case 'wild_mane': {
      // Untamed explosive lion-like crown & radiating shoulder mane!
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 3.6, widthPad: 2.65, frontCutLy: 14.5, napeMinLy: 1, sideMinLy: 6, coverEars: true });
      paintSweptFringe(1, 1.18);
      for (const sgn of [-1, 1]) {
        // Dramatic radiating cheek & shoulder mane spikes
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 8.6, y: OPT3_Y_BASE + 17.5, z: OPT3_Z_BACK + 9.0, rx: 2.2, ry: 2.2, rz: 2.8 },
            { x: OPT3_CX + sgn * 11.2, y: OPT3_Y_BASE + 12.6, z: OPT3_Z_BACK + 7.2, rx: 2.4, ry: 2.4, rz: 2.8 },
            { x: OPT3_CX + sgn * 11.8, y: OPT3_Y_BASE + 6.4, z: OPT3_Z_BACK + 5.6, rx: 2.3, ry: 2.4, rz: 2.6 },
            { x: OPT3_CX + sgn * 10.2, y: OPT3_Y_BASE + 0.5, z: OPT3_Z_BACK + 4.8, rx: 1.7, ry: 1.8, rz: 2.0 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.15 }
        );
        // Wild top crown tufts
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 3.2, y: OPT3_Y_BASE + 22.0, z: OPT3_Z_BACK + 8.5, rx: 2.5, ry: 2.0, rz: 2.5 },
            { x: OPT3_CX + sgn * 8.4, y: OPT3_Y_BASE + 23.6, z: OPT3_Z_BACK + 6.0, rx: 2.0, ry: 1.6, rz: 2.0 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.2 }
        );
      }
      for (const ox of [-5.2, 0, 5.2]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + ox, y: OPT3_Y_BASE + 13.0, z: OPT3_Z_BACK - 0.2, rx: 3.6, ry: 2.8, rz: 2.5 },
            { x: OPT3_CX + ox * 1.18, y: OPT3_Y_BASE + 5.5, z: OPT3_Z_BACK - 2.0, rx: 3.8, ry: 2.8, rz: 2.6 },
            { x: OPT3_CX + ox * 1.24, y: OPT3_Y_BASE - 1.5, z: OPT3_Z_BACK - 3.2, rx: 2.9, ry: 2.1, rz: 2.0 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.15 }
        );
      }
      break;
    }

    case 'elven_cascades': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.3, widthPad: 2.1, frontCutLy: 15.2, partX: OPT3_CX, napeMinLy: 1, sideMinLy: 8, coverEars: false });
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 1.4, y: OPT3_Y_BASE + 19.6, z: OPT3_Z_FACE - 0.5, rx: 2.2, ry: 1.5, rz: 1.5 },
            { x: OPT3_CX + sgn * 5.2, y: OPT3_Y_BASE + 17.2, z: OPT3_Z_FACE - 0.2, rx: 2.1, ry: 1.5, rz: 1.4 },
            { x: OPT3_CX + sgn * 8.6, y: OPT3_Y_BASE + 13.6, z: OPT3_Z_FACE - 2.0, rx: 1.6, ry: 1.8, rz: 1.8 },
            { x: OPT3_CX + sgn * 8.9, y: OPT3_Y_BASE + 4.5, z: OPT3_Z_FACE - 2.4, rx: 1.4, ry: 2.0, rz: 1.8 },
            { x: OPT3_CX + sgn * 8.2, y: OPT3_Y_BASE - 4.0, z: OPT3_Z_FACE - 1.8, rx: 1.15, ry: 1.5, rz: 1.4 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.2 }
        );
      }
      // Ultra-long shimmering rear waterfall
      for (const [ox, lenDrop] of [[-4.4, -5.8], [0, -7.2], [4.4, -5.8]]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + ox, y: OPT3_Y_BASE + 12.5, z: OPT3_Z_BACK + 0.3, rx: 3.5, ry: 2.6, rz: 2.0 },
            { x: OPT3_CX + ox * 1.05, y: OPT3_Y_BASE + 4.0, z: OPT3_Z_BACK - 0.8, rx: 3.3, ry: 2.6, rz: 2.0 },
            { x: OPT3_CX + ox * 1.08, y: OPT3_Y_BASE - 2.5, z: OPT3_Z_BACK - 1.5, rx: 2.8, ry: 2.2, rz: 1.7 },
            { x: OPT3_CX + ox * 1.0, y: OPT3_Y_BASE + lenDrop, z: OPT3_Z_BACK - 1.2, rx: 1.9, ry: 1.4, rz: 1.2 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.2 }
        );
      }
      // Gilded curved elven circlet fillet + central jewel crest
      for (let i = -8; i <= 8; i += 1) {
        const a = (i / 8) * 1.15;
        const cx = OPT3_CX + Math.sin(a) * 8.2;
        const cz = OPT3_Z_BACK + 7.8 + Math.cos(a) * 8.0;
        const cy = OPT3_Y_BASE + 17.6 - Math.abs(i) * 0.08;
        opt3SetVox(g, cx, cy, cz, Math.abs(i) <= 1 ? brassHi : brassCol, 'brass');
      }
      opt3SetVox(g, OPT3_CX - 0.5, OPT3_Y_BASE + 16.8, OPT3_Z_FACE + 0.2, brassHi, 'brass');
      opt3SetVox(g, OPT3_CX + 0.5, OPT3_Y_BASE + 16.8, OPT3_Z_FACE + 0.2, brassHi, 'brass');
      break;
    }

    case 'dwarven_double_braid': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.4, widthPad: 2.25, frontCutLy: 15.2, partX: OPT3_CX, napeMinLy: 4, sideMinLy: 9, coverEars: true });
      paintSweptFringe(1, 0.95);
      // Thick proud twin warrior braids flanking cheeks with gilded brass rings!
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 8.9, y: OPT3_Y_BASE + 15.6, z: OPT3_Z_FACE - 2.6, rx: 1.9, ry: 2.0, rz: 2.2 },
            { x: OPT3_CX + sgn * 9.5, y: OPT3_Y_BASE + 9.2, z: OPT3_Z_FACE - 1.4, rx: 2.0, ry: 2.0, rz: 2.0 },
            { x: OPT3_CX + sgn * 9.2, y: OPT3_Y_BASE + 2.8, z: OPT3_Z_FACE - 0.6, rx: 1.85, ry: 1.8, rz: 1.85 },
            { x: OPT3_CX + sgn * 8.8, y: OPT3_Y_BASE - 3.6, z: OPT3_Z_FACE - 0.2, rx: 1.5, ry: 1.5, rz: 1.5 },
          ],
          (x, y, z) => (Math.sin(y * 1.1) > 0.25 ? opt3MixHex(hairFn(x, y, z), hairHi, 0.22) : hairFn(x, y, z)),
          'hair_strand',
          { exp: 2.25 }
        );
        for (const ringLy of [9.0, 2.5, -2.0]) {
          opt3FillSuperEllipsoid(
            g,
            OPT3_CX + sgn * 9.2,
            OPT3_Y_BASE + ringLy,
            OPT3_Z_FACE - (ringLy > 5 ? 1.4 : 0.4),
            2.1,
            0.85,
            2.0,
            2.4,
            (x, y) => (y % 2 === 0 ? brassHi : brassCol),
            'brass'
          );
        }
      }
      // Woven nape plait
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX, y: OPT3_Y_BASE + 10.0, z: OPT3_Z_BACK - 0.4, rx: 4.5, ry: 2.4, rz: 2.1 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 3.0, z: OPT3_Z_BACK - 1.2, rx: 3.4, ry: 2.0, rz: 1.9 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.25 }
      );
      break;
    }

    case 'samurai_topknot': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 1.9, widthPad: 1.95, frontCutLy: 16.2, napeMinLy: 7, sideMinLy: 11.2 });
      // Proud swept-up temple wing fullness so Front view looks regal & never pin-headed!
      paintTempleVolumeLocks(11.4, 8.6, 0.92);
      // Graceful stray temple accent strand
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX + 4.4, y: OPT3_Y_BASE + 18.8, z: OPT3_Z_FACE - 0.8, rx: 1.25, ry: 1.25, rz: 1.15 },
          { x: OPT3_CX + 6.4, y: OPT3_Y_BASE + 15.2, z: OPT3_Z_FACE + 0.0, rx: 1.05, ry: 1.15, rz: 1.05 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.3 }
      );
      // High sculpted warrior topknot bun + silk band + sweeping rear tuft + brass kanzashi hairpin
      opt3FillSuperEllipsoid(g, OPT3_CX, OPT3_Y_BASE + 22.4, OPT3_Z_BACK + 6.2, 3.2, 2.7, 3.2, 2.15, hairFn, 'hair_strand');
      opt3FillSuperEllipsoid(g, OPT3_CX, OPT3_Y_BASE + 20.5, OPT3_Z_BACK + 6.2, 2.8, 1.0, 2.8, 2.3, ribbonCol, 'silk');
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX, y: OPT3_Y_BASE + 22.6, z: OPT3_Z_BACK + 4.2, rx: 2.0, ry: 1.7, rz: 1.8 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 21.2, z: OPT3_Z_BACK + 1.0, rx: 1.8, ry: 1.5, rz: 1.6 },
          { x: OPT3_CX, y: OPT3_Y_BASE + 18.4, z: OPT3_Z_BACK - 1.2, rx: 1.3, ry: 1.2, rz: 1.2 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.3 }
      );
      opt3FillBox(g, OPT3_CX - 5.4, OPT3_Y_BASE + 22.4, OPT3_Z_BACK + 6.0, OPT3_CX + 4.8, OPT3_Y_BASE + 22.4, OPT3_Z_BACK + 6.0, brassCol, 'brass');
      opt3SetVox(g, OPT3_CX - 5.4, OPT3_Y_BASE + 22.4, OPT3_Z_BACK + 6.0, brassHi, 'brass');
      opt3SetVox(g, OPT3_CX + 4.8, OPT3_Y_BASE + 22.4, OPT3_Z_BACK + 6.0, brassHi, 'brass');
      break;
    }

    case 'half_up_ribbon': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.5, widthPad: 2.25, frontCutLy: 14.9, partX: OPT3_CX - 2.6, napeMinLy: 2, sideMinLy: 7, coverEars: !faceDef?.elvenEars });
      paintSweptFringe(1, 1.06);
      paintFramingLocks(3.0, 1.05, 8.9, faceDef?.elvenEars);
      // Wide silk ribbon bow at mid-occiput + trailing ribbon ends
      opt3FillSuperEllipsoid(g, OPT3_CX, OPT3_Y_BASE + 13.0, OPT3_Z_BACK - 1.2, 3.8, 1.5, 1.5, 2.3, (x, y) => (y >= OPT3_Y_BASE + 13 ? ribbonHi : ribbonCol), 'silk');
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 1.8, y: OPT3_Y_BASE + 12.2, z: OPT3_Z_BACK - 1.6, rx: 0.9, ry: 0.9, rz: 0.85 },
            { x: OPT3_CX + sgn * 3.4, y: OPT3_Y_BASE + 7.2, z: OPT3_Z_BACK - 2.4, rx: 0.85, ry: 0.9, rz: 0.8 },
          ],
          ribbonCol,
          'silk',
          { exp: 2.3 }
        );
      }
      // Flowing lower rear cascade below the half-up tie
      for (const [ox, drop] of [[-3.8, -3.4], [0, -4.8], [3.8, -3.4]]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + ox, y: OPT3_Y_BASE + 12.2, z: OPT3_Z_BACK - 0.8, rx: 3.1, ry: 2.4, rz: 2.1 },
            { x: OPT3_CX + ox * 1.08, y: OPT3_Y_BASE + 4.4, z: OPT3_Z_BACK - 1.8, rx: 3.2, ry: 2.4, rz: 2.1 },
            { x: OPT3_CX + ox * 1.04, y: OPT3_Y_BASE + drop, z: OPT3_Z_BACK - 1.4, rx: 2.1, ry: 1.5, rz: 1.4 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.2 }
        );
      }
      break;
    }

    case 'textured_coils': {
      // Voluminous rounded afro/coil crown with lush clustered coil puffs & clean hairline framing!
      opt3FillSuperEllipsoid(g, OPT3_CX, OPT3_Y_BASE + 16.5, OPT3_Z_BACK + 6.4, 11.2, 9.4, 10.6, 2.05, hairFn, 'hair_strand', (x, y, z) => {
        const ly = y - OPT3_Y_BASE;
        const ax = Math.abs((x + 0.5) - OPT3_CX);
        if (z >= OPT3_Z_FACE - 2 && ly < 15.2 - Math.max(0, (ax - 4.0) * 0.25)) return false;
        if (z >= OPT3_Z_BACK + 9 && ly < 10.0) return false;
        if (ly < 6.0) return false;
        if (g.get(x, y, z) !== 0 && z >= OPT3_Z_FACE - 3 && ly < 16) return false;
        return true;
      });
      // Sculpted rounded coil lobes around perimeter for rich organic silhouette
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2;
        const cx = OPT3_CX + Math.cos(a) * 8.6;
        const cz = OPT3_Z_BACK + 6.6 + Math.sin(a) * 8.0;
        const cy = OPT3_Y_BASE + 18.6 + Math.cos(a * 2) * 1.4;
        if (cz < OPT3_Z_FACE - 1.5) {
          opt3FillSuperEllipsoid(g, cx, cy, cz, 3.0, 2.9, 3.0, 2.05, hairFn, 'hair_strand');
        }
      }
      break;
    }

    case 'noble_curls': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.6, widthPad: 2.35, frontCutLy: 15.0, partX: OPT3_CX, napeMinLy: 3, sideMinLy: 7, coverEars: true });
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 1.2, y: OPT3_Y_BASE + 19.6, z: OPT3_Z_FACE - 0.5, rx: 2.2, ry: 1.6, rz: 1.6 },
            { x: OPT3_CX + sgn * 4.8, y: OPT3_Y_BASE + 17.2, z: OPT3_Z_FACE + 0.4, rx: 2.2, ry: 1.5, rz: 1.5 },
            { x: OPT3_CX + sgn * 8.2, y: OPT3_Y_BASE + 15.0, z: OPT3_Z_FACE - 1.0, rx: 1.8, ry: 1.6, rz: 1.7 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.2, filterFn: keepBrowClear }
        );
        // Sculpted twin corkscrew spiral ringlets flanking face!
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 9.0, y: OPT3_Y_BASE + 15.2, z: OPT3_Z_FACE - 1.8, rx: 1.8, ry: 1.8, rz: 2.0 },
            { x: OPT3_CX + sgn * 10.6, y: OPT3_Y_BASE + 11.4, z: OPT3_Z_FACE - 0.8, rx: 2.1, ry: 1.9, rz: 2.1 },
            { x: OPT3_CX + sgn * 8.8, y: OPT3_Y_BASE + 7.6, z: OPT3_Z_FACE - 2.2, rx: 2.0, ry: 1.9, rz: 2.0 },
            { x: OPT3_CX + sgn * 10.8, y: OPT3_Y_BASE + 3.8, z: OPT3_Z_FACE - 0.6, rx: 2.1, ry: 1.8, rz: 2.0 },
            { x: OPT3_CX + sgn * 9.2, y: OPT3_Y_BASE + 0.2, z: OPT3_Z_FACE - 1.4, rx: 1.55, ry: 1.4, rz: 1.55 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.12 }
        );
      }
      // Curled back ringlet cascade + decorative gilded side comb
      for (const ox of [-4.2, 0, 4.2]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + ox, y: OPT3_Y_BASE + 11.5, z: OPT3_Z_BACK + 0.2, rx: 3.1, ry: 2.4, rz: 2.2 },
            { x: OPT3_CX + ox * 1.05, y: OPT3_Y_BASE + 6.0, z: OPT3_Z_BACK - 1.4, rx: 3.0, ry: 2.3, rz: 2.3 },
            { x: OPT3_CX + ox, y: OPT3_Y_BASE + 1.2, z: OPT3_Z_BACK - 0.4, rx: 2.6, ry: 1.8, rz: 1.9 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.15 }
        );
      }
      opt3FillSuperEllipsoid(g, OPT3_CX + 6.5, OPT3_Y_BASE + 19.6, OPT3_Z_FACE - 2.2, 1.5, 1.0, 1.1, 2.3, brassHi, 'brass');
      break;
    }

    case 'ranger_shag': {
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.9, widthPad: 2.3, frontCutLy: 14.8, partX: OPT3_CX - 3.4, napeMinLy: 1, sideMinLy: 8, coverEars: false });
      paintSweptFringe(1, 1.12);
      // Spiky outward-feathered temple layers
      for (const sgn of [-1, 1]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 8.4, y: OPT3_Y_BASE + 16.4, z: OPT3_Z_BACK + 9.2, rx: 1.8, ry: 2.0, rz: 2.4 },
            { x: OPT3_CX + sgn * 10.2, y: OPT3_Y_BASE + 11.4, z: OPT3_Z_BACK + 9.6, rx: 1.7, ry: 1.8, rz: 2.0 },
            { x: OPT3_CX + sgn * 9.6, y: OPT3_Y_BASE + 6.4, z: OPT3_Z_BACK + 10.2, rx: 1.3, ry: 1.5, rz: 1.5 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.2 }
        );
      }
      // Rugged flared wolf-mullet tail at nape
      for (const [ox, flareX, drop] of [[-4.8, -7.2, -1.2], [0, 0, -3.4], [4.8, 7.2, -1.2]]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + ox, y: OPT3_Y_BASE + 11.0, z: OPT3_Z_BACK - 0.2, rx: 3.1, ry: 2.4, rz: 2.1 },
            { x: OPT3_CX + (ox + flareX) * 0.5, y: OPT3_Y_BASE + 4.8, z: OPT3_Z_BACK - 1.4, rx: 3.0, ry: 2.2, rz: 2.0 },
            { x: OPT3_CX + flareX, y: OPT3_Y_BASE + drop, z: OPT3_Z_BACK - 2.4, rx: 2.0, ry: 1.4, rz: 1.4 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.2 }
        );
      }
      break;
    }

    case 'low_side_braid': {
      // Fuller asymmetric dome + thick woven braid draping forward over the left shoulder with silk ribbon tip!
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.4, widthPad: 2.25, frontCutLy: 14.9, partX: OPT3_CX + 3.2, napeMinLy: 4, sideMinLy: 8, coverEars: !faceDef?.elvenEars });
      paintSweptFringe(-1, 1.08);
      paintTempleVolumeLocks(8.6, 9.1, 1.0, [1]);
      // Soft cheek lock on right side
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX + 8.8, y: OPT3_Y_BASE + 15.2, z: OPT3_Z_FACE - 2.2, rx: 1.5, ry: 1.8, rz: 2.0 },
          { x: OPT3_CX + 8.4, y: OPT3_Y_BASE + 7.2, z: OPT3_Z_FACE - 1.4, rx: 1.25, ry: 1.6, rz: 1.5 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.2 }
      );
      // Thick woven low side braid sweeping from nape behind left ear forward over left shoulder!
      const braidPts = [
        { x: OPT3_CX - 2.0, y: OPT3_Y_BASE + 8.8, z: OPT3_Z_BACK - 0.6, rx: 2.6, ry: 2.2, rz: 2.2 },
        { x: OPT3_CX - 7.8, y: OPT3_Y_BASE + 7.6, z: OPT3_Z_BACK + 2.6, rx: 2.4, ry: 2.2, rz: 2.3 },
        { x: OPT3_CX - 9.4, y: OPT3_Y_BASE + 5.2, z: OPT3_Z_FACE - 5.2, rx: 2.3, ry: 2.1, rz: 2.3 },
        { x: OPT3_CX - 9.0, y: OPT3_Y_BASE + 1.0, z: OPT3_Z_FACE - 2.4, rx: 2.1, ry: 2.0, rz: 2.1 },
        { x: OPT3_CX - 8.4, y: OPT3_Y_BASE - 3.6, z: OPT3_Z_FACE - 1.2, rx: 1.75, ry: 1.7, rz: 1.75 },
      ];
      opt3PaintHairLockSpline(
        g,
        braidPts,
        (x, y, z) => (Math.sin((y + z) * 1.05) > 0.2 ? opt3MixHex(hairFn(x, y, z), hairHi, 0.25) : hairFn(x, y, z)),
        'hair_strand',
        { exp: 2.2 }
      );
      // Silk ribbon tie + feathered braid tassel tip
      opt3FillSuperEllipsoid(g, OPT3_CX - 8.3, OPT3_Y_BASE - 4.4, OPT3_Z_FACE - 1.0, 1.8, 1.0, 1.8, 2.3, (x, y) => (y % 2 === 0 ? ribbonHi : ribbonCol), 'silk');
      opt3FillSuperEllipsoid(g, OPT3_CX - 8.2, OPT3_Y_BASE - 5.8, OPT3_Z_FACE - 0.9, 1.35, 1.4, 1.35, 2.15, hairFn, 'hair_strand');
      break;
    }

    case 'double_buns': {
      // Playful center-parted fuller dome + TWO proud high round buns wrapped in silk bands!
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.3, widthPad: 2.15, frontCutLy: 14.8, partX: OPT3_CX, napeMinLy: 6, sideMinLy: 10 });
      for (const sgn of [-1, 1]) {
        // Wispy parted curtain bangs
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 1.1, y: OPT3_Y_BASE + 19.6, z: OPT3_Z_FACE - 0.5, rx: 2.2, ry: 1.6, rz: 1.7 },
            { x: OPT3_CX + sgn * 4.0, y: OPT3_Y_BASE + 16.8, z: OPT3_Z_FACE + 0.5, rx: 2.2, ry: 1.5, rz: 1.4 },
            { x: OPT3_CX + sgn * 6.8, y: OPT3_Y_BASE + 14.2, z: OPT3_Z_FACE - 0.3, rx: 1.6, ry: 1.35, rz: 1.2 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.2, filterFn: keepBrowClear }
        );
      }
      paintFramingLocks(5.0, 0.95, 8.8, faceDef?.elvenEars);
      for (const sgn of [-1, 1]) {
        // Crisp contrasting silk tie collar creating a clear neck between dome and circular bun
        opt3FillSuperEllipsoid(g, OPT3_CX + sgn * 7.4, OPT3_Y_BASE + 19.6, OPT3_Z_BACK + 6.4, 2.35, 1.0, 2.35, 2.1, (x, y) => (y >= OPT3_Y_BASE + 20 ? ribbonHi : ribbonCol), 'silk');
        // Unmistakably round spherical twin odango buns perched slightly wider & higher
        opt3FillSuperEllipsoid(g, OPT3_CX + sgn * 8.6, OPT3_Y_BASE + 22.3, OPT3_Z_BACK + 6.4, 3.35, 3.3, 3.3, 1.95, hairFn, 'hair_strand');
        // Delicate silk ribbon streamer draping neatly behind each bun
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 9.8, y: OPT3_Y_BASE + 19.2, z: OPT3_Z_BACK + 5.2, rx: 0.85, ry: 0.85, rz: 0.85 },
            { x: OPT3_CX + sgn * 11.0, y: OPT3_Y_BASE + 15.6, z: OPT3_Z_BACK + 4.4, rx: 0.8, ry: 0.8, rz: 0.75 },
          ],
          ribbonCol,
          'silk',
          { exp: 2.2 }
        );
      }
      break;
    }

    case 'undercut_quiff': {
      // Dramatic asymmetric pompadour overhang sweeping over closely tapered right temple!
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 2.2, widthPad: 1.9, frontCutLy: 16.0, partX: OPT3_CX + 4.4, napeMinLy: 6, sideMinLy: 11.5 });
      // Tapered right temple (short neat trim), fuller left swept wing
      paintTempleVolumeLocks(11.4, 8.4, 0.78, [1]);
      paintTempleVolumeLocks(10.0, 9.2, 1.05, [-1]);
      // Bold high swept-left pompadour quiff overhang projecting proudly forward & upward!
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX + 3.2, y: OPT3_Y_BASE + 20.4, z: OPT3_Z_BACK + 9.4, rx: 3.4, ry: 2.0, rz: 3.2 },
          { x: OPT3_CX - 0.6, y: OPT3_Y_BASE + 23.4, z: OPT3_Z_FACE - 2.6, rx: 4.5, ry: 2.4, rz: 3.4 },
          { x: OPT3_CX - 4.4, y: OPT3_Y_BASE + 24.4, z: OPT3_Z_FACE - 0.6, rx: 4.1, ry: 2.3, rz: 2.9 },
          { x: OPT3_CX - 7.8, y: OPT3_Y_BASE + 20.6, z: OPT3_Z_FACE - 1.2, rx: 2.5, ry: 2.0, rz: 2.2 },
          { x: OPT3_CX - 9.2, y: OPT3_Y_BASE + 15.6, z: OPT3_Z_FACE - 2.0, rx: 1.7, ry: 1.7, rz: 1.8 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.2, filterFn: keepBrowClear }
      );
      // Secondary pompadour crest ridge
      opt3PaintHairLockSpline(
        g,
        [
          { x: OPT3_CX + 1.0, y: OPT3_Y_BASE + 22.8, z: OPT3_Z_BACK + 5.6, rx: 3.6, ry: 2.1, rz: 3.2 },
          { x: OPT3_CX - 3.6, y: OPT3_Y_BASE + 24.8, z: OPT3_Z_FACE - 3.0, rx: 3.4, ry: 2.2, rz: 2.8 },
        ],
        hairFn,
        'hair_strand',
        { exp: 2.2 }
      );
      break;
    }

    case 'curtain_wolf':
    default: {
      // Fluffy trendy wide center-parted curtain bangs sweeping outward past temples + feathered wolf-tail nape!
      opt3PaintDomedHairCap(g, hairFn, { crownLift: 3.0, widthPad: 2.45, frontCutLy: 14.8, partX: OPT3_CX, napeMinLy: 2, sideMinLy: 7.5, coverEars: true });
      for (const sgn of [-1, 1]) {
        // Wide fluffy center-parted curtain bangs flaring gracefully past temples
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 1.4, y: OPT3_Y_BASE + 20.6, z: OPT3_Z_FACE - 1.0, rx: 2.5, ry: 1.9, rz: 2.0 },
            { x: OPT3_CX + sgn * 4.8, y: OPT3_Y_BASE + 18.0, z: OPT3_Z_FACE + 0.6, rx: 2.6, ry: 1.8, rz: 1.8 },
            { x: OPT3_CX + sgn * 8.4, y: OPT3_Y_BASE + 14.8, z: OPT3_Z_FACE - 0.6, rx: 2.2, ry: 1.9, rz: 2.0 },
            { x: OPT3_CX + sgn * 10.2, y: OPT3_Y_BASE + 10.2, z: OPT3_Z_FACE - 1.8, rx: 1.9, ry: 1.9, rz: 2.1 },
            { x: OPT3_CX + sgn * 9.0, y: OPT3_Y_BASE + 5.8, z: OPT3_Z_FACE - 1.0, rx: 1.5, ry: 1.6, rz: 1.7 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.18, filterFn: keepBrowClear }
        );
        // Fluffy upper-side wolf crown bounce
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + sgn * 6.0, y: OPT3_Y_BASE + 20.2, z: OPT3_Z_BACK + 8.6, rx: 2.4, ry: 2.0, rz: 2.8 },
            { x: OPT3_CX + sgn * 9.8, y: OPT3_Y_BASE + 16.4, z: OPT3_Z_BACK + 7.8, rx: 2.2, ry: 2.1, rz: 2.6 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.18 }
        );
      }
      // Wide feathered wolf-tail nape flaring softly outward at shoulders
      for (const [ox, flareX, drop] of [[-5.0, -7.8, -1.8], [0, 0, -3.6], [5.0, 7.8, -1.8]]) {
        opt3PaintHairLockSpline(
          g,
          [
            { x: OPT3_CX + ox, y: OPT3_Y_BASE + 11.4, z: OPT3_Z_BACK - 0.1, rx: 3.3, ry: 2.5, rz: 2.2 },
            { x: OPT3_CX + (ox + flareX) * 0.55, y: OPT3_Y_BASE + 4.8, z: OPT3_Z_BACK - 1.5, rx: 3.2, ry: 2.3, rz: 2.1 },
            { x: OPT3_CX + flareX, y: OPT3_Y_BASE + drop, z: OPT3_Z_BACK - 2.2, rx: 2.1, ry: 1.5, rz: 1.5 },
          ],
          hairFn,
          'hair_strand',
          { exp: 2.18 }
        );
      }
      break;
    }
  }

  opt3SmoothHairNubs(g);
  opt3ApplyBangCastShadow(g, facialCols.browShadowSkin);
}

/**
 * Builds the canonical V7 Hybrid Option-3 (1.25 cm / 34x38x34 canvas, 16x20 Option-B skull)
 * modular head VoxelCraftGrid combining:
 *   - 8 Option-B sculpted face shapes with clean smooth macro skin shading (ZERO noise!)
 *   - 24 Option-A fuller-volume sculpted hairstyles
 *   - 16 orthogonal eye styles (pixel / narrow / balanced 4x2 default / rpg_exotic) decoupled from 16 iris colors
 *   - 12 hair-luminance-harmonized eyebrows + 10 Option-B noses + 10 orthogonal mouths + 8 beards
 *   - 12 high-contrast expressions + creature-style skin-eyelid shutter blink vs Option-A curved resting closed eyes
 */
export function buildOption3HeadGrid(spec = {}) {
  const vs = OPTION3_VOXEL_PITCH_M;
  const isM = String(spec.gender ?? 'male').toLowerCase() !== 'female';

  const faceDef = opt3FindById(OPTION3_FACE_SHAPES_8, spec.faceShapeId || spec.facePresetId, null, 'oval_balanced');
  const hairDef = opt3FindById(OPTION3_HAIRSTYLES_24, spec.hairstyleId || (isM ? 'short_crop' : 'half_up_ribbon'), null, isM ? 'short_crop' : 'half_up_ribbon');
  const beardDef = opt3FindById(OPTION3_BEARDS_8, spec.beardId || 'none', null, 'none');
  const browDef = opt3FindById(OPTION3_EYEBROWS_12, spec.eyebrowId || (isM ? 'sword_angled' : 'thin_arch'), OPTION3_EYEBROW_ALIASES, isM ? 'sword_angled' : 'thin_arch');
  const eyeDef = opt3FindById(OPTION3_EYE_STYLES_16, spec.eyeStyleId || spec.eyeShapeId || OPTION3_DEFAULT_EYE_STYLE_ID, OPTION3_EYE_STYLE_ALIASES, OPTION3_DEFAULT_EYE_STYLE_ID);
  const noseDef = opt3FindById(OPTION3_NOSES_10, spec.noseStyleId || 'straight_classic', OPTION3_NOSE_ALIASES, 'straight_classic');
  const mouthDef = opt3FindById(OPTION3_MOUTHS_10, spec.mouthStyleId || 'natural_thin', OPTION3_MOUTH_ALIASES, 'natural_thin');

  const hairPal = getOption3HairColor(spec.hairColorId || spec.hairColorHex || (isM ? 'chestnut_warm' : 'honey_blonde'));
  const irisPal = getOption3IrisColor(spec.irisColorId || spec.eyeIrisHex || (isM ? 'sapphire_blue' : 'emerald_green'));
  const lipPal = getOption3LipColor(spec.lipColorId || spec.lipColorHex || (isM ? 'natural_warm' : 'rose_petal'));

  const expr = resolveOption3ExpressionPreset(spec.expressionId || 'neutral', {
    blinkProgress: spec.blinkProgress,
    blinkPhase: spec.blinkPhase,
    blinkStage: spec.blinkStage,
  });

  const skinHex = normalizeHexNumber(spec.skinToneHex, isM ? 0xe4b590 : 0xf0c5a5);
  const hairBase = normalizeHexNumber(spec.hairColorHex, normalizeHexNumber(hairPal.baseHex, 0x573626));
  const hairHi = normalizeHexNumber(hairPal.highlightHex, opt3MixHex(hairBase, 0xfff0d8, 0.30));
  const hairShadow = normalizeHexNumber(hairPal.shadowHex, opt3ShadeHex(hairBase, 0.62));
  const beardBase = normalizeHexNumber(spec.beardColorHex, normalizeHexNumber(hairPal.beardHex, opt3ShadeHex(hairBase, 0.94)));
  const beardHi = opt3MixHex(beardBase, hairHi, 0.65);
  const beardShadow = opt3ShadeHex(beardBase, 0.62);
  const explicitBrowHex = spec.eyebrowColorHex != null ? normalizeHexNumber(spec.eyebrowColorHex, null) : null;

  const facialCols = deriveHarmonizedFacialColors(skinHex, hairBase);

  const g = new VoxelCraftGrid(OPT3_GX, OPT3_GY, OPT3_GZ, {
    voxelSizeMeters: vs,
    materialKeys: [...OPTION3_MAT_KEYS],
  });

  // 1. Option-B Sculpted Cranium, 90-Degree Profile & Clean Smooth Skin Shading
  opt3SculptCraniumAndProfile(g, faceDef, isM, skinHex, facialCols, Boolean(spec.elvenEars));

  // 2. Orthogonal 16 Eye Styles + Creature-Style Skin-Eyelid Shutter Blink / Resting Closed Crescent
  const gazeX = spec.gazeX ?? expr.gazeBiasX ?? 0;
  const gazeY = spec.gazeY ?? expr.gazeBiasY ?? 0;
  opt3SculptEyes(g, { isM, skinHex, facialCols, eyeDef, irisPal, expr, gazeX, gazeY });

  // 3. 12 Hair-Luminance-Harmonized Eyebrows
  opt3SculptBrows(g, { skinHex, facialCols, browDef, eyeDef, expr, explicitBrowHex });

  // 4. 10 Option-B Sculpted Noses
  opt3SculptNose(g, noseDef.id, skinHex, facialCols);

  // 5. Cheek Blush & 10 Orthogonal Mouths + 12 High-Contrast Expressions
  opt3SculptCheeksAndMouth(g, { isM, skinHex, facialCols, lipPal, expr, mouthId: mouthDef.id });

  // 6. 8 Upgraded Sculpted Beards (clear mouth window)
  opt3SculptBeard(g, beardDef.id, { beardBase, beardHi, beardShadow, skinHex });

  // 7. 24 Option-A Fuller-Volume Sculpted Hairstyles + Bang Cast Shadow
  opt3SculptHairstyle(g, hairDef.id, {
    hairBase,
    hairHi,
    hairShadow,
    facialCols,
    faceDef,
    ribbonCol: spec.ribbonCol != null ? normalizeHexNumber(spec.ribbonCol, 0xb84038) : undefined,
  });

  return {
    grid: g,
    pivot: [...OPT3_HEAD_PIVOT],
    skullHeightM: 20 * vs,
    facePitchM: vs,
    faceGridDesc: '16x20 (1.25cm) in 34x38x34',
    resolved: Object.freeze({
      faceStyle: OPTION3_FACE_STYLE_ID,
      gender: isM ? 'male' : 'female',
      faceShapeId: faceDef.id,
      hairstyleId: hairDef.id,
      beardId: beardDef.id,
      hairColorId: hairPal.id,
      eyebrowId: browDef.id,
      eyeStyleId: eyeDef.id,
      eyeStyleGroup: eyeDef.styleGroup,
      eyeShapeId: eyeDef.id,
      irisColorId: irisPal.id,
      noseStyleId: noseDef.id,
      mouthStyleId: mouthDef.id,
      lipColorId: lipPal.id,
      expressionId: expr.id,
      blinkMode: expr.blinkMode,
      blinkProgress: expr.blinkProgress,
      blinkStage: expr.blinkStage,
      effectiveShutterRows: expr.effectiveShutterRows,
      catchlightOccluded: expr.catchlightOccluded,
      orbitalSocketDepthVox: 1,
    }),
  };
}
