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
// 7. PROTOTYPE V7 OPTION-3 (1.25 CM / 16x20 SKULL, 4x3 OPTION-B EYES) SYSTEM
//    8 Face Shapes | 20 Hairstyles | 8 Beards | 16 Hair Colors | 10 Eyebrows
//    10 Eye Shapes | 16 Iris Colors | 8 Noses | 8 Mouths | 12 Lip Colors
//    12 Dynamic Expressions + 4-Stage Natural Blinking
//    Zero `three` imports; pure VoxelCraftGrid + greedy mesher compatible!
// ============================================================================

export const OPTION3_FACE_STYLE_ID = 'v7_option3';
export const OPTION3_VOXEL_PITCH_M = 0.0625 / 5; // 0.0125 m = 1.25 cm exact
export const OPTION3_BODY_PITCH_M = 0.0625 / 2;  // 0.03125 m = 3.125 cm exact
export const OPTION3_HAND_PITCH_M = 0.0625 / 4;  // 0.015625 m = 1.5625 cm exact

export const OPTION3_MAT_KEYS = Object.freeze([
  'woven_cloth',
  'silk_trim',
  'tanned_leather',
  'hair_strand',
  'forged_metal',
  'matte_voxel',
  'brass_metal',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
  'fur_trim',
  'emissive_lamp',
]);

export const OPTION3_FACE_SHAPES_8 = Object.freeze([
  Object.freeze({ id: 'oval_balanced', labelZh: '匀称鹅蛋', label: 'Oval Balanced', jawScale: 1.0, cheekScale: 1.0, crownScale: 1.0, chinWidthBias: 0.0, jawExp: 3.1, chinLenBias: 0 }),
  Object.freeze({ id: 'angular_heroic', labelZh: '英朗棱颌', label: 'Angular Heroic', jawScale: 0.98, cheekScale: 1.04, crownScale: 1.0, chinWidthBias: -0.25, jawExp: 3.6, chinLenBias: 0 }),
  Object.freeze({ id: 'soft_round', labelZh: '温润圆颜', label: 'Soft Round', jawScale: 1.04, cheekScale: 1.06, crownScale: 1.02, chinWidthBias: 0.45, jawExp: 2.5, chinLenBias: 0 }),
  Object.freeze({ id: 'noble_slender', labelZh: '清雅修颜', label: 'Noble Slender', jawScale: 0.90, cheekScale: 0.96, crownScale: 0.98, chinWidthBias: -0.45, jawExp: 2.9, chinLenBias: 0 }),
  Object.freeze({ id: 'square_sturdy', labelZh: '方颌坚毅', label: 'Square Sturdy', jawScale: 1.08, cheekScale: 1.03, crownScale: 1.01, chinWidthBias: 0.95, jawExp: 4.1, chinLenBias: 0 }),
  Object.freeze({ id: 'heart_delicate', labelZh: '灵秀心形', label: 'Heart Delicate', jawScale: 0.87, cheekScale: 1.04, crownScale: 1.02, chinWidthBias: -0.65, jawExp: 2.6, chinLenBias: 0 }),
  Object.freeze({ id: 'elven_tapered', labelZh: '精灵纤颌', label: 'Elven Tapered', jawScale: 0.85, cheekScale: 0.97, crownScale: 0.98, chinWidthBias: -0.75, jawExp: 2.8, chinLenBias: 0, elvenEars: true }),
  Object.freeze({ id: 'broad_jaw', labelZh: '雄阔宽颌', label: 'Broad Jaw', jawScale: 1.12, cheekScale: 1.08, crownScale: 1.04, chinWidthBias: 1.15, jawExp: 3.9, chinLenBias: 0 }),
]);

export const OPTION3_HAIRSTYLES_20 = Object.freeze([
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
]);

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

export const OPTION3_EYEBROWS_10 = Object.freeze([
  Object.freeze({ id: 'balanced_arch', labelZh: '匀称微拱', label: 'Balanced Arch', thickness: 1, arch: 1, innerBias: 0, outerBias: 0, span: 4 }),
  Object.freeze({ id: 'heroic_straight', labelZh: '英挺剑眉', label: 'Heroic Straight', thickness: 2, arch: 0, innerBias: 0, outerBias: 0, span: 5 }),
  Object.freeze({ id: 'thick_bold', labelZh: '浓密粗眉', label: 'Thick Bold', thickness: 2, arch: 0, innerBias: 0, outerBias: 0, span: 5, fullHeight: true }),
  Object.freeze({ id: 'gentle_soft', labelZh: '柔和弯眉', label: 'Gentle Soft', thickness: 1, arch: 1, innerBias: 0, outerBias: -1, span: 4 }),
  Object.freeze({ id: 'sharp_angled', labelZh: '凌厉挑眉', label: 'Sharp Angled', thickness: 1, arch: 1, innerBias: -1, outerBias: 1, span: 5 }),
  Object.freeze({ id: 'slender_high', labelZh: '细长高眉', label: 'Slender High', thickness: 1, arch: 1, innerBias: 0, outerBias: 0, span: 4, liftBias: 1 }),
  Object.freeze({ id: 'bushy_rugged', labelZh: '豪迈浓眉', label: 'Bushy Rugged', thickness: 2, arch: 0, innerBias: -1, outerBias: 0, span: 5, fullHeight: true }),
  Object.freeze({ id: 'knitted_stern', labelZh: '刚毅压眉', label: 'Knitted Stern', thickness: 2, arch: 0, innerBias: -1, outerBias: 0, span: 5, liftBias: -1 }),
  Object.freeze({ id: 'expressive_curved', labelZh: '灵动弧眉', label: 'Expressive Curved', thickness: 1, arch: 2, innerBias: 0, outerBias: 0, span: 4 }),
  Object.freeze({ id: 'feathered_elven', labelZh: '轻羽长眉', label: 'Feathered Elven', thickness: 1, arch: 1, innerBias: 0, outerBias: 1, span: 5 }),
]);

export const OPTION3_EYE_SHAPES_10 = Object.freeze([
  Object.freeze({ id: 'heroic_almond', labelZh: '英朗杏目', label: 'Heroic Almond', pupilMode: 'round', outerWing: 0, topHood: 0, lowerBoost: 0, luminous: false }),
  Object.freeze({ id: 'gentle_round', labelZh: '温润圆眸', label: 'Gentle Round', pupilMode: 'round', outerWing: 0, topHood: 0, lowerBoost: 1, luminous: false }),
  Object.freeze({ id: 'sharp_fox', labelZh: '锐利狐目', label: 'Sharp Fox', pupilMode: 'round', outerWing: 1, topHood: 0, lowerBoost: 0, luminous: false }),
  Object.freeze({ id: 'stoic_narrow', labelZh: '沉毅窄目', label: 'Stoic Narrow', pupilMode: 'round', outerWing: 0, topHood: 1, lowerBoost: 0, luminous: false }),
  Object.freeze({ id: 'bright_wide', labelZh: '明澈大眼', label: 'Bright Wide', pupilMode: 'round', outerWing: 0, topHood: -1, lowerBoost: 1, luminous: false }),
  Object.freeze({ id: 'noble_elven', labelZh: '优雅长眸', label: 'Noble Elven', pupilMode: 'round', outerWing: 1, topHood: 0, lowerBoost: 0, luminous: false, longLash: true }),
  Object.freeze({ id: 'fierce_slit', labelZh: '凌厉竖瞳', label: 'Fierce Slit', pupilMode: 'vertical_slit', outerWing: 1, topHood: 0, lowerBoost: 0, luminous: false }),
  Object.freeze({ id: 'warm_droop', labelZh: '柔和垂目', label: 'Warm Droop', pupilMode: 'round', outerWing: -1, topHood: 0, lowerBoost: 0, luminous: false }),
  Object.freeze({ id: 'arcane_luminous', labelZh: '秘法辉眸', label: 'Arcane Luminous', pupilMode: 'luminous', outerWing: 0, topHood: 0, lowerBoost: 1, luminous: true }),
  Object.freeze({ id: 'draconic_gold', labelZh: '龙裔炽瞳', label: 'Draconic Gold', pupilMode: 'draconic_slit', outerWing: 1, topHood: 0, lowerBoost: 0, luminous: true }),
]);

export const OPTION3_NOSES_8 = Object.freeze([
  Object.freeze({ id: 'balanced_straight', labelZh: '匀称直鼻', label: 'Balanced Straight' }),
  Object.freeze({ id: 'small_button', labelZh: '小巧圆鼻', label: 'Small Button' }),
  Object.freeze({ id: 'noble_aquiline', labelZh: '俊挺鹰鼻', label: 'Noble Aquiline' }),
  Object.freeze({ id: 'broad_sturdy', labelZh: '宽厚稳鼻', label: 'Broad Sturdy' }),
  Object.freeze({ id: 'upturned_petite', labelZh: '微翘秀鼻', label: 'Upturned Petite' }),
  Object.freeze({ id: 'long_slender', labelZh: '修长清鼻', label: 'Long Slender' }),
  Object.freeze({ id: 'rugged_bridge', labelZh: '刚毅硬鼻', label: 'Rugged Bridge' }),
  Object.freeze({ id: 'flat_soft', labelZh: '柔和低鼻', label: 'Flat Soft' }),
]);

export const OPTION3_MOUTHS_8 = Object.freeze([
  Object.freeze({ id: 'neutral_natural', labelZh: '自然舒唇', label: 'Neutral Natural' }),
  Object.freeze({ id: 'gentle_smile', labelZh: '温柔浅笑', label: 'Gentle Smile' }),
  Object.freeze({ id: 'confident_smirk', labelZh: '自信微扬', label: 'Confident Smirk' }),
  Object.freeze({ id: 'full_soft', labelZh: '丰润柔唇', label: 'Full Soft' }),
  Object.freeze({ id: 'firm_stoic', labelZh: '沉毅薄唇', label: 'Firm Stoic' }),
  Object.freeze({ id: 'petite_rose', labelZh: '樱桃小口', label: 'Petite Rose' }),
  Object.freeze({ id: 'wide_warm', labelZh: '爽朗宽唇', label: 'Wide Warm' }),
  Object.freeze({ id: 'tusked_fierce', labelZh: '獠牙悍唇', label: 'Tusked Fierce' }),
]);

export const OPTION3_FACE_SHAPE_IDS = Object.freeze(OPTION3_FACE_SHAPES_8.map((p) => p.id));
export const OPTION3_HAIRSTYLE_IDS = Object.freeze(OPTION3_HAIRSTYLES_20.map((p) => p.id));
export const OPTION3_BEARD_IDS = Object.freeze(OPTION3_BEARDS_8.map((p) => p.id));
export const OPTION3_EYEBROW_IDS = Object.freeze(OPTION3_EYEBROWS_10.map((p) => p.id));
export const OPTION3_EYE_SHAPE_IDS = Object.freeze(OPTION3_EYE_SHAPES_10.map((p) => p.id));
export const OPTION3_NOSE_IDS = Object.freeze(OPTION3_NOSES_8.map((p) => p.id));
export const OPTION3_MOUTH_IDS = Object.freeze(OPTION3_MOUTHS_8.map((p) => p.id));
export const OPTION3_EXPRESSION_IDS = OPTION3_EXPRESSION_IDS_12;

export function listOption3Presets() {
  return Object.freeze({
    faceStyleId: OPTION3_FACE_STYLE_ID,
    voxelPitchM: OPTION3_VOXEL_PITCH_M,
    skullGrid: '16x20x17',
    eyeGrid: '4x3',
    orbitalSocketDepthVox: 1,
    faceShapes: OPTION3_FACE_SHAPES_8,
    hairstyles: OPTION3_HAIRSTYLES_20,
    beards: OPTION3_BEARDS_8,
    hairColors: OPTION3_HAIR_COLORS_16,
    eyebrows: OPTION3_EYEBROWS_10,
    eyeShapes: OPTION3_EYE_SHAPES_10,
    irisColors: OPTION3_IRIS_COLORS_16,
    noses: OPTION3_NOSES_8,
    mouths: OPTION3_MOUTHS_8,
    lipColors: OPTION3_LIP_COLORS_12,
    expressions: OPTION3_EXPRESSION_IDS_12.map((id) => OPTION3_EXPRESSION_PRESETS_12[id]),
  });
}

function opt3Hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function opt3ShadeHex(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function opt3MixHex(a, b, t) {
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

function opt3VoxTone(hex, x, y, z, amp = 0.014) {
  const h = (opt3Hash3(x, y, z) - 0.5) * 2.0 * amp;
  return opt3ShadeHex(hex, 1.0 + h);
}

/**
 * Smooth vertical hair-strand shading (ZERO polka-dot / checkerboard noise!).
 * Exact canonical shader formula locked in Prototype v7 Option 3.
 */
function opt3HairStrandColor(baseHex, hiHex, x, y, z, yTop) {
  const strandBand = ((x * 2 + z) % 5 === 0) ? 0.34 : (((x + z * 2) % 7 === 0) ? -0.18 : 0.0);
  const crownLift = Math.max(0, Math.min(1, (y - (yTop - 5)) / 5.0)) * 0.28;
  const t = Math.max(0, Math.min(1, strandBand + crownLift));
  const c = t >= 0 ? opt3MixHex(baseHex, hiHex, t) : opt3ShadeHex(baseHex, 1.0 + t * 0.35);
  return opt3VoxTone(c, x, Math.floor(y * 0.5), z, 0.015);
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

function opt3FindById(list, id) {
  if (typeof id === 'string') {
    const clean = id.trim().toLowerCase();
    const hit = list.find((item) => item.id === clean);
    if (hit) return hit;
  }
  return list[0];
}

function opt3PaintEyebrowSide(g, sideSign, browDef, baseY, tiltOffset, zFace, browHex) {
  // sideSign = -1 -> screen-left eye (x = 7..10, inner = 11), +1 -> screen-right eye (x = 15..18, inner = 14)
  const isLeft = sideSign < 0;
  const xs = isLeft
    ? (browDef.span >= 5 ? [7, 8, 9, 10, 11] : [7, 8, 9, 10])
    : (browDef.span >= 5 ? [14, 15, 16, 17, 18] : [15, 16, 17, 18]);

  const rawYs = [];
  const effBaseY = tiltOffset <= -2 ? Math.max(baseY, 17) : baseY;
  for (let i = 0; i < xs.length; i += 1) {
    // Normalized 0 = outer temple, 1 = inner glabella
    const uInner = isLeft ? i / Math.max(1, xs.length - 1) : 1 - i / Math.max(1, xs.length - 1);
    const isOuter = uInner < 0.26;
    const isInner = uInner > 0.74;
    const isMid = !isOuter && !isInner;

    let dy = 0;
    if (browDef.arch >= 1 && isMid && tiltOffset > -2) dy += 1;
    if (isInner) dy += (browDef.innerBias || 0);
    if (isOuter) dy += (browDef.outerBias || 0);

    // Expression tilt: tiltOffset < 0 = angry V-furrow (inner down, outer up), tiltOffset > 0 = sad/worried (inner up, outer down)
    if (tiltOffset <= -2) {
      if (isInner) dy -= 1;
      else if (isOuter) dy += 1;
    } else if (tiltOffset < 0) {
      if (isInner) dy -= 1;
    } else if (tiltOffset >= 2) {
      if (isInner) dy += 1;
      else if (isOuter) dy -= 1;
    } else if (tiltOffset > 0) {
      if (isInner) dy += 1;
    }

    rawYs.push(clamp(Math.round(effBaseY + (browDef.liftBias || 0) + dy), 16, 20));
  }

  // Enforce strict horizontal brow continuity (|y[i] - y[i-1]| <= 1, ZERO disconnected floating voxels!)
  for (let i = 1; i < rawYs.length; i += 1) {
    if (rawYs[i] > rawYs[i - 1] + 1) rawYs[i] = rawYs[i - 1] + 1;
    else if (rawYs[i] < rawYs[i - 1] - 1) rawYs[i] = rawYs[i - 1] - 1;
  }

  for (let i = 0; i < xs.length; i += 1) {
    const x = xs[i];
    const uInner = isLeft ? i / Math.max(1, xs.length - 1) : 1 - i / Math.max(1, xs.length - 1);
    const isOuter = uInner < 0.26;
    const y = rawYs[i];
    g.set(x, y, zFace, browHex, 'hair_strand');
    if (browDef.thickness >= 2) {
      const addUpper = browDef.fullHeight || !isOuter;
      if (addUpper && y + 1 <= 20) {
        g.set(x, y + 1, zFace, browHex, 'hair_strand');
      }
    }
  }
}

function opt3PaintEye4x3(g, x0, y0, zFace, eyeDef, irisPal, expr, skinHex, lidCol, lashCol, gazeX, gazeY) {
  // Recessed orbital socket (orbital_socket_depth_vox = 1)
  opt3ClearBox(g, x0, y0, zFace, x0 + 3, y0 + 2, zFace);

  const irisMain = normalizeHexNumber(irisPal.irisHex, 0x3882c6);
  const irisDeep = normalizeHexNumber(irisPal.deepHex, 0x1f4e82);
  const irisBright = normalizeHexNumber(irisPal.brightHex, 0x5ba4e8);
  const sclera = normalizeHexNumber(irisPal.scleraHex, 0xf5f7fb);
  const glint = normalizeHexNumber(irisPal.glintHex, 0xffffff);
  const eyeMat = eyeDef.luminous ? 'emissive_lamp' : 'eye_cornea';

  const shutter = clamp(Math.round(expr.effectiveShutterRows ?? 0), 0, 3);
  const lowerLift = clamp(Math.round(expr.lowerLidLift ?? 0), 0, 1);

  // Upper lash line on zFace (y = y0 + 3 = 15) — modulated cleanly by eye shape
  const topY = y0 + 3;
  const isLeft = x0 < 12;
  opt3FillBox(g, x0, topY, zFace, x0 + 3, topY, zFace, lashCol, 'eyelid_skin');
  if (eyeDef.outerWing > 0) {
    const wingX = isLeft ? x0 - 1 : x0 + 4;
    g.set(wingX, topY, zFace, lashCol, 'eyelid_skin');
    if (eyeDef.longLash) {
      g.set(wingX, topY - 1, zFace, opt3MixHex(lashCol, skinHex, 0.35), 'eyelid_skin');
    }
  } else if (eyeDef.outerWing < 0) {
    const outerX = isLeft ? x0 : x0 + 3;
    g.set(outerX, topY, zFace, skinHex, 'skin_living');
    g.set(outerX, topY - 1, zFace, lashCol, 'eyelid_skin');
  }

  // Happy laughing crescent eyes: ONE clean joyful ^ ^ curved closed lid arch (clear top lash first!)
  if (expr.id === 'laugh') {
    opt3FillBox(g, x0 - 1, topY, zFace, x0 + 4, topY, zFace, skinHex, 'skin_living');
    opt3FillBox(g, x0, y0, zFace, x0 + 3, y0 + 2, zFace, skinHex, 'eyelid_skin');
    g.set(x0, y0 + 1, zFace, lashCol, 'eyelid_skin');
    g.set(x0 + 1, y0 + 2, zFace, lashCol, 'eyelid_skin');
    g.set(x0 + 2, y0 + 2, zFace, lashCol, 'eyelid_skin');
    g.set(x0 + 3, y0 + 1, zFace, lashCol, 'eyelid_skin');
    opt3FillBox(g, x0, y0 - 1, zFace, x0 + 3, y0 - 1, zFace, lidCol, 'eyelid_skin');
    return;
  }

  // Paint recessed 4x3 eyeball at z = zFace - 1
  const ez = zFace - 1;
  // Base sclera across all 4x3 cells
  opt3FillBox(g, x0, y0, ez, x0 + 3, y0 + 2, ez, sclera, 'eye_cornea');

  // Gaze-shifted 2-wide iris column inside 0..3 (default col 1..2; clamp cleanly inside 0..3)
  const shiftX = clamp(Math.round(gazeX || 0), -1, 1);
  const ixL = clamp(1 + shiftX, 0, 2);
  const ixR = ixL + 1;
  const shiftY = clamp(Math.round(gazeY || 0), -1, 0);

  if (eyeDef.pupilMode === 'vertical_slit' || eyeDef.pupilMode === 'draconic_slit') {
    const glowCore = eyeDef.pupilMode === 'draconic_slit' ? opt3MixHex(irisBright, 0xfff08a, 0.45) : irisBright;
    // Outer iris halo + sharp dark vertical slit
    g.set(x0 + ixL, y0, ez, glowCore, eyeMat);
    g.set(x0 + ixR, y0, ez, irisDeep, 'eye_cornea');
    g.set(x0 + ixL, y0 + 1, ez, irisMain, eyeMat);
    g.set(x0 + ixR, y0 + 1, ez, 0x120f10, 'eye_cornea');
    g.set(x0 + ixL, y0 + 2, ez, glint, 'eye_cornea'); // SAME-SIDE upper-left catchlight!
    g.set(x0 + ixR, y0 + 2, ez, 0x120f10, 'eye_cornea');
  } else if (eyeDef.pupilMode === 'luminous') {
    const lumBright = opt3MixHex(irisBright, 0xffffff, 0.25);
    g.set(x0 + ixL, y0, ez, lumBright, eyeMat);
    g.set(x0 + ixR, y0, ez, lumBright, eyeMat);
    g.set(x0 + ixL, y0 + 1, ez, irisMain, eyeMat);
    g.set(x0 + ixR, y0 + 1, ez, irisBright, eyeMat);
    g.set(x0 + ixL, y0 + 2, ez, glint, 'eye_cornea'); // SAME-SIDE upper-left catchlight!
    g.set(x0 + ixR, y0 + 2, ez, irisMain, eyeMat);
  } else {
    // Canonical Option-3 4x3 soulful iris with SAME-SIDE upper-left catchlight!
    const lowCol = eyeDef.lowerBoost > 0 ? opt3MixHex(irisBright, 0xffffff, 0.14) : irisBright;
    const pupilDark = expr.id === 'fear' || expr.id === 'surprised' ? opt3ShadeHex(irisDeep, 0.65) : irisDeep;
    g.set(x0 + ixL, y0, ez, lowCol, eyeMat);
    g.set(x0 + ixR, y0, ez, lowCol, eyeMat);

    g.set(x0 + ixL, y0 + 1, ez, irisMain, eyeMat);
    g.set(x0 + ixR, y0 + 1, ez, pupilDark, 'eye_cornea');

    const glintY = y0 + 2 + (shiftY < 0 ? -1 : 0);
    g.set(x0 + ixL, y0 + 2, ez, shiftY < 0 ? irisMain : glint, 'eye_cornea');
    g.set(x0 + ixR, y0 + 2, ez, pupilDark, 'eye_cornea');
    if (shiftY < 0) {
      g.set(x0 + ixL, glintY, ez, glint, 'eye_cornea');
    }
  }

  // Stoic narrow subtle hooding (non-occluding thin top lash edge)
  const effectiveShutter = clamp(shutter + (eyeDef.topHood > 0 && shutter === 0 ? 1 : 0), 0, 3);

  // Lower lid happy lift (subtle warm lower cheek crease)
  if (lowerLift > 0 && effectiveShutter < 3) {
    opt3FillBox(g, x0, y0 - 1, zFace, x0 + 3, y0 - 1, zFace, lidCol, 'eyelid_skin');
  }

  // Flush integer-stepped sliding voxel eyelid shutter (0..3 rows) with catchlight occlusion!
  if (effectiveShutter >= 1) {
    const lidRows = effectiveShutter;
    // Always clear upper lash line back to clean skin crease when eyelid drops, preventing heavy dark blocks!
    opt3FillBox(g, x0, topY, zFace, x0 + 3, topY, zFace, skinHex, 'skin_living');
    for (let r = 0; r < lidRows; r += 1) {
      const sy = y0 + 2 - r;
      const isBottomSeam = r === lidRows - 1;
      const rowCol = isBottomSeam ? lashCol : lidCol;
      opt3FillBox(g, x0, sy, zFace, x0 + 3, sy, zFace, rowCol, 'eyelid_skin');
    }
  }
}

function opt3PaintNose(g, noseId, zFace, skinFn, shadeFn) {
  // Base center columns: x = 12..13, y = 10..13, proud at zFace + 1 = 23
  if (noseId === 'small_button') {
    opt3FillBox(g, 12, 10, zFace + 1, 13, 11, zFace + 1, skinFn, 'skin_living');
    opt3FillBox(g, 12, 9, zFace, 13, 9, zFace, shadeFn, 'skin_living');
  } else if (noseId === 'noble_aquiline') {
    opt3FillBox(g, 12, 10, zFace + 1, 13, 13, zFace + 1, skinFn, 'skin_living');
    opt3FillBox(g, 12, 11, zFace + 2, 13, 12, zFace + 2, skinFn, 'skin_living');
    opt3FillBox(g, 12, 9, zFace, 13, 9, zFace, shadeFn, 'skin_living');
  } else if (noseId === 'broad_sturdy') {
    opt3FillBox(g, 11, 10, zFace + 1, 14, 10, zFace + 1, skinFn, 'skin_living');
    opt3FillBox(g, 12, 11, zFace + 1, 13, 12, zFace + 1, skinFn, 'skin_living');
    opt3FillBox(g, 11, 9, zFace, 14, 9, zFace, shadeFn, 'skin_living');
  } else if (noseId === 'upturned_petite') {
    opt3FillBox(g, 12, 11, zFace + 1, 13, 12, zFace + 1, skinFn, 'skin_living');
    opt3FillBox(g, 12, 10, zFace, 13, 10, zFace, shadeFn, 'skin_living');
  } else if (noseId === 'long_slender') {
    opt3FillBox(g, 12, 9, zFace + 1, 13, 13, zFace + 1, skinFn, 'skin_living');
    opt3FillBox(g, 12, 8, zFace, 13, 8, zFace, shadeFn, 'skin_living');
  } else if (noseId === 'rugged_bridge') {
    opt3FillBox(g, 12, 10, zFace + 1, 13, 14, zFace + 1, skinFn, 'skin_living');
    opt3FillBox(g, 11, 10, zFace + 1, 11, 10, zFace + 1, shadeFn, 'skin_living');
    opt3FillBox(g, 14, 10, zFace + 1, 14, 10, zFace + 1, shadeFn, 'skin_living');
    opt3FillBox(g, 12, 9, zFace, 13, 9, zFace, shadeFn, 'skin_living');
  } else if (noseId === 'flat_soft') {
    opt3FillBox(g, 12, 10, zFace + 1, 13, 10, zFace + 1, skinFn, 'skin_living');
    opt3FillBox(g, 12, 11, zFace, 13, 12, zFace, skinFn, 'skin_living');
    opt3FillBox(g, 12, 9, zFace, 13, 9, zFace, shadeFn, 'skin_living');
  } else {
    // balanced_straight (exact canonical Option-3 nose)
    opt3FillBox(g, 12, 10, zFace + 1, 13, 12, zFace + 1, skinFn, 'skin_living');
    opt3FillBox(g, 12, 9, zFace, 13, 9, zFace, shadeFn, 'skin_living');
  }
}

function opt3PaintMouth(g, mouthId, expr, zFace, isM, skinHex, shadeHex, lipPal) {
  const lipMain = normalizeHexNumber(lipPal.lipHex, isM ? 0xc9886a : 0xd87d7b);
  const lipShade = normalizeHexNumber(lipPal.shadeHex, opt3ShadeHex(lipMain, 0.78));
  const lipLow = normalizeHexNumber(lipPal.lowerLipHex, opt3MixHex(lipMain, skinHex, 0.25));
  const lipSoft = opt3MixHex(lipMain, skinHex, 0.44);
  const oralDark = 0x3b181c;
  const teethCol = 0xf7f3eb;
  const mouthY = isM ? 7 : 8;
  const openY = 8; // Stable y=7..8 oral cavity above chin taper for ALL open expressions!
  const shape = expr.mouthShape || 'base';

  if (shape === 'smile') {
    opt3FillBox(g, 11, mouthY, zFace, 14, mouthY, zFace, lipMain, 'skin_living');
    g.set(10, mouthY + 1, zFace, lipShade, 'skin_living');
    g.set(15, mouthY + 1, zFace, lipShade, 'skin_living');
    opt3FillBox(g, 12, mouthY - 1, zFace, 13, mouthY - 1, zFace, lipLow, 'skin_living');
  } else if (shape === 'laugh_open') {
    opt3ClearBox(g, 11, openY - 1, zFace, 14, openY, zFace);
    opt3FillBox(g, 11, openY, zFace - 1, 14, openY, zFace - 1, teethCol, 'skin_living');
    opt3FillBox(g, 11, openY - 1, zFace - 1, 14, openY - 1, zFace - 1, oralDark, 'skin_living');
    g.set(10, openY + 1, zFace, lipShade, 'skin_living');
    g.set(15, openY + 1, zFace, lipShade, 'skin_living');
    opt3FillBox(g, 11, openY - 2, zFace, 14, openY - 2, zFace, lipMain, 'skin_living');
  } else if (shape === 'snarl_frown') {
    opt3ClearBox(g, 11, openY - 1, zFace, 14, openY - 1, zFace);
    opt3FillBox(g, 11, openY - 1, zFace - 1, 14, openY - 1, zFace - 1, oralDark, 'skin_living');
    opt3FillBox(g, 12, openY - 1, zFace - 1, 13, openY - 1, zFace - 1, teethCol, 'skin_living');
    opt3FillBox(g, 11, openY, zFace, 14, openY, zFace, lipShade, 'skin_living');
    g.set(10, openY - 2, zFace, lipShade, 'skin_living');
    g.set(15, openY - 2, zFace, lipShade, 'skin_living');
  } else if (shape === 'firm_set') {
    opt3FillBox(g, 10, mouthY, zFace, 15, mouthY, zFace, lipShade, 'skin_living');
    opt3FillBox(g, 12, mouthY - 1, zFace, 13, mouthY - 1, zFace, shadeHex, 'skin_living');
  } else if (shape === 'open_o') {
    opt3ClearBox(g, 12, openY - 1, zFace, 13, openY, zFace);
    opt3FillBox(g, 12, openY - 1, zFace - 1, 13, openY, zFace - 1, oralDark, 'skin_living');
    g.set(11, openY, zFace, lipMain, 'skin_living');
    g.set(14, openY, zFace, lipMain, 'skin_living');
    opt3FillBox(g, 12, openY - 2, zFace, 13, openY - 2, zFace, lipLow, 'skin_living');
  } else if (shape === 'sad_frown') {
    opt3FillBox(g, 11, mouthY + 1, zFace, 14, mouthY + 1, zFace, lipShade, 'skin_living');
    g.set(10, mouthY, zFace, lipShade, 'skin_living');
    g.set(15, mouthY, zFace, lipShade, 'skin_living');
  } else if (shape === 'smirk_asym') {
    opt3FillBox(g, 11, mouthY, zFace, 14, mouthY, zFace, lipShade, 'skin_living');
    g.set(15, mouthY + 1, zFace, lipShade, 'skin_living');
    g.set(16, mouthY + 1, zFace, lipMain, 'skin_living');
  } else if (shape === 'fear_gasp') {
    opt3ClearBox(g, 11, openY - 1, zFace, 14, openY, zFace);
    opt3FillBox(g, 11, openY - 1, zFace - 1, 14, openY, zFace - 1, oralDark, 'skin_living');
    g.set(11, openY, zFace - 1, teethCol, 'skin_living');
    g.set(14, openY, zFace - 1, teethCol, 'skin_living');
    g.set(10, openY - 1, zFace, lipShade, 'skin_living');
    g.set(15, openY - 1, zFace, lipShade, 'skin_living');
  } else if (shape === 'sleepy_parted') {
    opt3ClearBox(g, 12, mouthY, zFace, 13, mouthY, zFace);
    opt3FillBox(g, 12, mouthY, zFace - 1, 13, mouthY, zFace - 1, oralDark, 'skin_living');
    opt3FillBox(g, 12, mouthY - 1, zFace, 13, mouthY - 1, zFace, lipLow, 'skin_living');
  } else if (shape === 'talk_open') {
    opt3ClearBox(g, 11, openY - 1, zFace, 14, openY, zFace);
    opt3FillBox(g, 11, openY - 1, zFace - 1, 14, openY, zFace - 1, oralDark, 'skin_living');
    opt3FillBox(g, 12, openY, zFace - 1, 13, openY, zFace - 1, teethCol, 'skin_living');
    g.set(10, openY, zFace, lipMain, 'skin_living');
    g.set(15, openY, zFace, lipMain, 'skin_living');
    opt3FillBox(g, 11, openY - 2, zFace, 14, openY - 2, zFace, lipLow, 'skin_living');
  } else {
    // Base mouth shapes (8 distinct presets)
    if (mouthId === 'gentle_smile') {
      opt3FillBox(g, 11, mouthY, zFace, 14, mouthY, zFace, lipMain, 'skin_living');
      g.set(10, mouthY + 1, zFace, lipSoft, 'skin_living');
      g.set(15, mouthY + 1, zFace, lipSoft, 'skin_living');
      opt3FillBox(g, 12, mouthY - 1, zFace, 13, mouthY - 1, zFace, lipLow, 'skin_living');
    } else if (mouthId === 'confident_smirk') {
      opt3FillBox(g, 11, mouthY, zFace, 14, mouthY, zFace, lipMain, 'skin_living');
      g.set(15, mouthY + 1, zFace, lipMain, 'skin_living');
      opt3FillBox(g, 12, mouthY - 1, zFace, 13, mouthY - 1, zFace, shadeHex, 'skin_living');
    } else if (mouthId === 'full_soft') {
      opt3FillBox(g, 11, mouthY, zFace, 14, mouthY, zFace, lipMain, 'skin_living');
      opt3FillBox(g, 11, mouthY - 1, zFace, 14, mouthY - 1, zFace, lipLow, 'skin_living');
      g.set(10, mouthY, zFace, lipSoft, 'skin_living');
      g.set(15, mouthY, zFace, lipSoft, 'skin_living');
    } else if (mouthId === 'firm_stoic') {
      opt3FillBox(g, 10, mouthY, zFace, 15, mouthY, zFace, lipMain, 'skin_living');
      opt3FillBox(g, 12, mouthY - 1, zFace, 13, mouthY - 1, zFace, shadeHex, 'skin_living');
    } else if (mouthId === 'petite_rose') {
      opt3FillBox(g, 12, mouthY, zFace, 13, mouthY, zFace, lipMain, 'skin_living');
      g.set(11, mouthY, zFace, lipSoft, 'skin_living');
      g.set(14, mouthY, zFace, lipSoft, 'skin_living');
      opt3FillBox(g, 12, mouthY - 1, zFace, 13, mouthY - 1, zFace, lipLow, 'skin_living');
    } else if (mouthId === 'wide_warm') {
      opt3FillBox(g, 10, mouthY, zFace, 15, mouthY, zFace, lipMain, 'skin_living');
      g.set(9, mouthY, zFace, lipSoft, 'skin_living');
      g.set(16, mouthY, zFace, lipSoft, 'skin_living');
      opt3FillBox(g, 11, mouthY - 1, zFace, 14, mouthY - 1, zFace, lipLow, 'skin_living');
    } else if (mouthId === 'tusked_fierce') {
      opt3FillBox(g, 10, mouthY, zFace, 15, mouthY, zFace, lipMain, 'skin_living');
      g.set(10, mouthY, zFace + 1, teethCol, 'skin_living');
      g.set(10, mouthY + 1, zFace + 1, teethCol, 'skin_living');
      g.set(15, mouthY, zFace + 1, teethCol, 'skin_living');
      g.set(15, mouthY + 1, zFace + 1, teethCol, 'skin_living');
    } else {
      // neutral_natural
      opt3FillBox(g, 11, mouthY, zFace, 14, mouthY, zFace, lipMain, 'skin_living');
      opt3FillBox(g, 12, mouthY - 1, zFace, 13, mouthY - 1, zFace, isM ? shadeHex : lipLow, 'skin_living');
      if (!isM) {
        g.set(10, mouthY, zFace, lipSoft, 'skin_living');
        g.set(15, mouthY, zFace, lipSoft, 'skin_living');
      }
    }
  }
}

function opt3PaintHairstyle(g, hairstyleId, hairFn, hairBase, hairHi, zFace) {
  const ribbonCol = 0xb64638;
  const brassCol = 0xd8ad56;

  if (hairstyleId === 'clean_shaved') {
    return;
  }

  // Shared clean crown dome & occipital back shell for non-mohawk styles
  if (hairstyleId !== 'raider_mohawk') {
    opt3FillBox(g, 6, 20, 6, 19, 24, 21, hairFn, 'hair_strand');
    opt3FillBox(g, 7, 24, 7, 18, 26, 20, hairFn, 'hair_strand');
    opt3FillBox(g, 6, 10, 6, 19, 21, 8, hairFn, 'hair_strand');
    opt3FillBox(g, 7, 8, 6, 18, 10, 7, hairFn, 'hair_strand');
  }

  switch (hairstyleId) {
    case 'short_crop':
      opt3FillBox(g, 6, 19, 19, 15, 24, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 7, 24, 16, 16, 26, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 16, 20, 20, 19, 23, 22, hairFn, 'hair_strand');
      opt3FillBox(g, 7, 18, 22, 9, 19, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 12, 18, 22, 13, 19, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 14, 8, 6, 22, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 14, 8, 20, 22, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 12, 15, 5, 15, 17, hairFn, 'hair_strand');
      opt3FillBox(g, 20, 12, 15, 20, 15, 17, hairFn, 'hair_strand');
      break;
    case 'tousled_bangs':
      opt3FillBox(g, 6, 19, 18, 19, 25, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 7, 25, 12, 18, 27, 22, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 18, 21, 9, 19, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 11, 18, 21, 14, 19, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 16, 18, 21, 19, 19, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 13, 8, 6, 22, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 13, 8, 20, 22, 18, hairFn, 'hair_strand');
      break;
    case 'slick_back':
      opt3FillBox(g, 6, 21, 7, 19, 25, 21, hairFn, 'hair_strand');
      opt3FillBox(g, 7, 25, 7, 18, 26, 19, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 11, 5, 19, 22, 7, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 15, 7, 6, 22, 17, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 15, 7, 20, 22, 17, hairFn, 'hair_strand');
      break;
    case 'side_swept':
      opt3FillBox(g, 6, 19, 18, 15, 24, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 18, 20, 12, 19, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 17, 19, 19, 19, 23, 22, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 10, 8, 6, 22, 19, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 13, 8, 20, 22, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 7, 15, 6, 12, 19, hairFn, 'hair_strand');
      break;
    case 'high_ponytail':
      opt3FillBox(g, 6, 20, 19, 19, 24, 22, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 19, 20, 13, 21, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 16, 19, 20, 19, 21, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 11, 9, 6, 22, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 11, 9, 20, 22, 18, hairFn, 'hair_strand');
      // High silk ribbon + sweeping arched ponytail
      opt3FillBox(g, 11, 20, 4, 14, 22, 6, ribbonCol, 'silk_trim');
      opt3FillBox(g, 10, 16, 2, 15, 22, 5, hairFn, 'hair_strand');
      opt3FillBox(g, 10, 9, 1, 15, 17, 4, hairFn, 'hair_strand');
      opt3FillBox(g, 11, 4, 1, 14, 10, 3, hairFn, 'hair_strand');
      break;
    case 'twin_tails':
      opt3FillBox(g, 6, 20, 19, 19, 24, 22, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 19, 20, 12, 21, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 14, 19, 20, 19, 21, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 14, 9, 6, 22, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 14, 9, 20, 22, 18, hairFn, 'hair_strand');
      // Twin side silk ties + playful tails
      opt3FillBox(g, 3, 18, 9, 5, 20, 11, ribbonCol, 'silk_trim');
      opt3FillBox(g, 20, 18, 9, 22, 20, 11, ribbonCol, 'silk_trim');
      opt3FillBox(g, 1, 8, 8, 4, 19, 12, hairFn, 'hair_strand');
      opt3FillBox(g, 21, 8, 8, 24, 19, 12, hairFn, 'hair_strand');
      opt3FillBox(g, 2, 4, 8, 4, 9, 11, hairFn, 'hair_strand');
      opt3FillBox(g, 21, 4, 8, 23, 9, 11, hairFn, 'hair_strand');
      break;
    case 'braided_crown':
      opt3FillBox(g, 6, 20, 19, 19, 23, 22, hairFn, 'hair_strand');
      // Woven crown braid halo ring around upper cranium (smooth strand gradient, zero speckle)
      opt3FillBox(g, 5, 23, 6, 20, 25, 22, (x, y, z) => ((y === 25) ? hairHi : hairFn(x, y, z)), 'hair_strand');
      opt3FillBox(g, 11, 24, 22, 14, 25, 22, brassCol, 'brass_metal');
      opt3FillBox(g, 5, 12, 8, 6, 22, 17, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 12, 8, 20, 22, 17, hairFn, 'hair_strand');
      break;
    case 'long_straight':
      opt3FillBox(g, 6, 20, 19, 19, 24, 22, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 19, 20, 12, 21, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 14, 19, 20, 19, 21, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 3, 7, 6, 22, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 3, 7, 20, 22, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 1, 5, 19, 12, 8, hairFn, 'hair_strand');
      break;
    case 'wavy_shoulder':
      opt3FillBox(g, 6, 20, 19, 19, 24, 22, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 19, 20, 13, 21, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 16, 19, 20, 19, 21, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 4, 7, 8, 6, 21, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 7, 8, 21, 21, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 4, 5, 20, 12, 9, hairFn, 'hair_strand');
      opt3FillBox(g, 4, 5, 13, 6, 9, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 5, 13, 21, 9, 18, hairFn, 'hair_strand');
      break;
    case 'bob_cut':
      opt3FillBox(g, 6, 19, 19, 19, 23, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 8, 7, 6, 22, 19, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 8, 7, 20, 22, 19, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 7, 6, 19, 11, 8, hairFn, 'hair_strand');
      break;
    case 'raider_mohawk':
      // Bold central crest from forehead to nape with clean shaved sides
      opt3FillBox(g, 11, 20, 6, 14, 28, 22, hairFn, 'hair_strand');
      opt3FillBox(g, 12, 27, 8, 13, 29, 21, hairFn, 'hair_strand');
      opt3FillBox(g, 11, 9, 5, 14, 21, 7, hairFn, 'hair_strand');
      opt3FillBox(g, 12, 6, 4, 13, 12, 6, hairFn, 'hair_strand');
      break;
    case 'wild_mane':
      opt3FillBox(g, 5, 19, 18, 20, 26, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 25, 9, 19, 28, 21, hairFn, 'hair_strand');
      opt3FillBox(g, 4, 7, 6, 6, 23, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 7, 6, 21, 23, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 3, 4, 20, 14, 7, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 18, 21, 8, 19, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 17, 18, 21, 19, 19, 23, hairFn, 'hair_strand');
      break;
    case 'elven_cascades':
      opt3FillBox(g, 6, 20, 18, 12, 24, 22, hairFn, 'hair_strand');
      opt3FillBox(g, 14, 20, 18, 19, 24, 22, hairFn, 'hair_strand');
      // Circlet fillet + sleek framing temple strands behind elf ears + long back cascade
      opt3FillBox(g, 6, 21, 22, 19, 21, 22, brassCol, 'brass_metal');
      opt3FillBox(g, 5, 4, 15, 6, 19, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 4, 15, 20, 19, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 1, 5, 19, 13, 7, hairFn, 'hair_strand');
      break;
    case 'dwarven_double_braid':
      opt3FillBox(g, 6, 20, 18, 19, 24, 22, hairFn, 'hair_strand');
      opt3FillBox(g, 4, 4, 13, 6, 20, 17, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 4, 13, 21, 20, 17, hairFn, 'hair_strand');
      // Brass warrior braid clasps
      opt3FillBox(g, 4, 6, 13, 6, 7, 17, brassCol, 'brass_metal');
      opt3FillBox(g, 19, 6, 13, 21, 7, 17, brassCol, 'brass_metal');
      opt3FillBox(g, 4, 12, 14, 6, 13, 17, brassCol, 'brass_metal');
      opt3FillBox(g, 19, 12, 14, 21, 13, 17, brassCol, 'brass_metal');
      break;
    case 'samurai_topknot':
      opt3FillBox(g, 6, 20, 8, 19, 24, 20, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 15, 8, 6, 22, 17, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 15, 8, 20, 22, 17, hairFn, 'hair_strand');
      // Sculpted high topknot bun + brass kanzashi pin
      opt3FillBox(g, 10, 25, 10, 15, 29, 15, hairFn, 'hair_strand');
      opt3FillBox(g, 11, 25, 11, 14, 26, 14, ribbonCol, 'silk_trim');
      opt3FillBox(g, 8, 27, 12, 17, 27, 13, brassCol, 'brass_metal');
      break;
    case 'half_up_ribbon':
      opt3FillBox(g, 6, 19, 19, 13, 23, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 16, 19, 19, 19, 23, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 9, 8, 6, 22, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 9, 8, 20, 22, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 6, 15, 6, 11, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 6, 15, 20, 11, 18, hairFn, 'hair_strand');
      // Ribbon tie + draped rear lock
      opt3FillBox(g, 11, 13, 5, 14, 15, 6, ribbonCol, 'silk_trim');
      opt3FillBox(g, 9, 4, 3, 16, 14, 6, hairFn, 'hair_strand');
      opt3FillBox(g, 10, 2, 2, 15, 6, 5, hairFn, 'hair_strand');
      break;
    case 'textured_coils':
      // Rounded voluminous coiled silhouette with vertical strand-band shading
      for (let y = 17; y <= 28; y += 1) {
        for (let z = 4; z <= 23; z += 1) {
          for (let x = 3; x <= 22; x += 1) {
            const dx = (x + 0.5 - 13.0) / 9.4;
            const dy = (y - 21.5) / 6.8;
            const dz = (z - 13.0) / 9.5;
            if (dx * dx + dy * dy + dz * dz <= 1.0 && !(z >= 18 && y <= 20)) {
              g.set(x, y, z, hairFn(x, y, z), 'hair_strand');
            }
          }
        }
      }
      break;
    case 'noble_curls':
      opt3FillBox(g, 6, 19, 19, 12, 23, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 14, 19, 19, 19, 23, 23, hairFn, 'hair_strand');
      // Sculpted tiered ringlets at temples & shoulder nape
      opt3FillBox(g, 4, 11, 14, 6, 20, 19, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 11, 14, 21, 20, 19, hairFn, 'hair_strand');
      opt3FillBox(g, 3, 6, 13, 6, 12, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 6, 13, 22, 12, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 6, 4, 4, 19, 13, 7, hairFn, 'hair_strand');
      break;
    case 'ranger_shag':
    default:
      opt3FillBox(g, 6, 19, 18, 14, 24, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 15, 19, 19, 19, 23, 22, hairFn, 'hair_strand');
      opt3FillBox(g, 7, 18, 21, 9, 19, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 16, 18, 21, 18, 19, 23, hairFn, 'hair_strand');
      opt3FillBox(g, 5, 10, 7, 6, 22, 18, hairFn, 'hair_strand');
      opt3FillBox(g, 19, 10, 7, 20, 22, 18, hairFn, 'hair_strand');
      // Feathered wolf-tail nape
      opt3FillBox(g, 7, 4, 4, 18, 11, 7, hairFn, 'hair_strand');
      opt3FillBox(g, 9, 2, 3, 16, 5, 6, hairFn, 'hair_strand');
      break;
  }
}

function opt3PaintBeard(g, beardId, beardFn, skinHex, beardBase, zFace) {
  if (!beardId || beardId === 'none') return;
  const brassCol = 0xd8ad56;

  if (beardId === 'light_stubble') {
    const stubCol = opt3MixHex(skinHex, beardBase, 0.34);
    opt3FillBox(g, 8, 5, zFace, 17, 6, zFace, stubCol, 'skin_living');
    opt3FillBox(g, 9, 4, zFace - 1, 16, 4, zFace, stubCol, 'skin_living');
    opt3FillBox(g, 10, 8, zFace, 15, 8, zFace, stubCol, 'skin_living');
    opt3FillBox(g, 7, 6, zFace - 3, 7, 9, zFace - 1, stubCol, 'skin_living');
    opt3FillBox(g, 18, 6, zFace - 3, 18, 9, zFace - 1, stubCol, 'skin_living');
  } else if (beardId === 'trimmed_goatee') {
    opt3FillBox(g, 10, 8, zFace + 1, 15, 8, zFace + 1, beardFn, 'hair_strand');
    opt3FillBox(g, 10, 4, zFace + 1, 15, 6, zFace + 1, beardFn, 'hair_strand');
    opt3FillBox(g, 11, 3, zFace, 14, 4, zFace + 1, beardFn, 'hair_strand');
  } else if (beardId === 'short_full') {
    opt3FillBox(g, 7, 5, zFace - 4, 18, 8, zFace + 1, (x, y, z) => {
      if (z >= zFace && y === 7 && x >= 10 && x <= 15) return null; // mouth clearance!
      return beardFn(x, y, z);
    }, 'hair_strand');
    opt3FillBox(g, 9, 3, zFace - 2, 16, 5, zFace + 1, beardFn, 'hair_strand');
  } else if (beardId === 'ranger_beard') {
    opt3FillBox(g, 6, 5, zFace - 5, 19, 9, zFace + 1, (x, y, z) => {
      if (z >= zFace && y === 7 && x >= 11 && x <= 14) return null;
      if (y === 9 && x >= 9 && x <= 16) return null;
      return beardFn(x, y, z);
    }, 'hair_strand');
    opt3FillBox(g, 8, 2, zFace - 2, 17, 5, zFace + 1, beardFn, 'hair_strand');
    opt3FillBox(g, 10, 1, zFace - 1, 15, 2, zFace + 1, beardFn, 'hair_strand');
  } else if (beardId === 'dwarven_twin_braid') {
    // Full sturdy mustache + twin braided hanging chin plaits with brass rings
    opt3FillBox(g, 7, 5, zFace - 4, 18, 8, zFace + 1, (x, y, z) => {
      if (z >= zFace && y === 7 && x >= 11 && x <= 14) return null;
      return beardFn(x, y, z);
    }, 'hair_strand');
    opt3FillBox(g, 8, 0, zFace, 11, 5, zFace + 1, beardFn, 'hair_strand');
    opt3FillBox(g, 14, 0, zFace, 17, 5, zFace + 1, beardFn, 'hair_strand');
    opt3FillBox(g, 8, 2, zFace, 11, 2, zFace + 1, brassCol, 'brass_metal');
    opt3FillBox(g, 14, 2, zFace, 17, 2, zFace + 1, brassCol, 'brass_metal');
  } else if (beardId === 'imperial_mustache') {
    opt3FillBox(g, 9, 8, zFace + 1, 16, 8, zFace + 1, beardFn, 'hair_strand');
    opt3FillBox(g, 7, 9, zFace + 1, 9, 9, zFace + 1, beardFn, 'hair_strand');
    opt3FillBox(g, 16, 9, zFace + 1, 18, 9, zFace + 1, beardFn, 'hair_strand');
    opt3FillBox(g, 12, 5, zFace + 1, 13, 5, zFace + 1, beardFn, 'hair_strand');
  } else if (beardId === 'sage_long') {
    opt3FillBox(g, 7, 5, zFace - 4, 18, 8, zFace + 1, (x, y, z) => {
      if (z >= zFace && y === 7 && x >= 11 && x <= 14) return null;
      return beardFn(x, y, z);
    }, 'hair_strand');
    opt3FillBox(g, 9, 2, zFace - 1, 16, 5, zFace + 1, beardFn, 'hair_strand');
    opt3FillBox(g, 10, 0, zFace, 15, 2, zFace + 1, beardFn, 'hair_strand');
  }
}

/**
 * Builds the canonical Prototype v7 Option-3 (1.25 cm / 16x20 skull, 4x3 soulful Option-B eyes)
 * modular head VoxelCraftGrid from any combination of the 8 customization axes + 12 expressions + blink!
 */
export function buildOption3HeadGrid(spec = {}) {
  const vs = OPTION3_VOXEL_PITCH_M;
  const isM = String(spec.gender ?? 'male').toLowerCase() !== 'female';

  const faceDef = opt3FindById(OPTION3_FACE_SHAPES_8, spec.faceShapeId || spec.facePresetId);
  const hairDef = opt3FindById(OPTION3_HAIRSTYLES_20, spec.hairstyleId || (isM ? 'short_crop' : 'half_up_ribbon'));
  const beardDef = opt3FindById(OPTION3_BEARDS_8, spec.beardId || 'none');
  const browDef = opt3FindById(OPTION3_EYEBROWS_10, spec.eyebrowId || (isM ? 'heroic_straight' : 'balanced_arch'));
  const eyeDef = opt3FindById(OPTION3_EYE_SHAPES_10, spec.eyeShapeId || 'heroic_almond');
  const noseDef = opt3FindById(OPTION3_NOSES_8, spec.noseStyleId || 'balanced_straight');
  const mouthDef = opt3FindById(OPTION3_MOUTHS_8, spec.mouthStyleId || 'neutral_natural');

  const hairPal = getOption3HairColor(spec.hairColorId || spec.hairColorHex || (isM ? 'obsidian_black' : 'chestnut_warm'));
  const irisPal = getOption3IrisColor(spec.irisColorId || spec.eyeIrisHex || (isM ? 'sapphire_blue' : 'warm_hazel'));
  const lipPal = getOption3LipColor(spec.lipColorId || spec.lipColorHex || (isM ? 'natural_warm' : 'rose_petal'));

  const expr = resolveOption3ExpressionPreset(spec.expressionId || 'neutral', {
    blinkProgress: spec.blinkProgress ?? 0,
  });

  const skinHex = normalizeHexNumber(spec.skinToneHex, isM ? 0xe7b894 : 0xf0c5a4);
  const skinShadeHex = normalizeHexNumber(spec.skinShadeHex, opt3ShadeHex(skinHex, 0.88));
  const hairBase = normalizeHexNumber(spec.hairColorHex, normalizeHexNumber(hairPal.baseHex, 0x292322));
  const hairHi = normalizeHexNumber(hairPal.highlightHex, opt3ShadeHex(hairBase, 1.55));
  const browHex = normalizeHexNumber(spec.eyebrowColorHex, normalizeHexNumber(hairPal.browHex, 0x231d1c));
  const beardBase = normalizeHexNumber(spec.beardColorHex, normalizeHexNumber(hairPal.beardHex, hairBase));
  const beardHi = opt3MixHex(beardBase, hairHi, 0.65);

  const blushRaw = opt3MixHex(skinHex, 0xe86e6c, clamp(expr.cheekBlushIntensity ?? 0.16, 0.04, 0.78) * 0.56);
  const lidCol = opt3MixHex(skinShadeHex, skinHex, 0.35);
  const lashCol = opt3MixHex(browHex, 0x161214, 0.58);

  const g = new VoxelCraftGrid(26, 30, 28, {
    voxelSizeMeters: vs,
    materialKeys: [...OPTION3_MAT_KEYS],
  });

  const skinFn = (x, y, z) => opt3VoxTone(skinHex, x, y, z, 0.014);
  const shadeFn = (x, y, z) => opt3VoxTone(skinShadeHex, x, y, z, 0.014);
  const hairFn = (x, y, z) => opt3HairStrandColor(hairBase, hairHi, x, y, z, 26);
  const beardFn = (x, y, z) => opt3HairStrandColor(beardBase, beardHi, x, y, z, 11);

  const cx = 13.0;
  const yBase = 4; // Chin starts at y = 4 -> skull spans y = 4..23 (20 vox = 25.0 cm!)
  const zBack = 7;
  const zFace = 22;

  // 1. Sculpted 16x20 Option-3 Skull shaped cleanly by Face Shape preset
  for (let ly = 0; ly <= 19; ly += 1) {
    const y = yBase + ly;
    let hw = 7.6 * faceDef.cheekScale;
    if (ly === 0) hw = (isM ? 3.5 : 2.8) * faceDef.jawScale + faceDef.chinWidthBias;
    else if (ly === 1) hw = (isM ? 4.8 : 4.0) * faceDef.jawScale + faceDef.chinWidthBias * 0.85;
    else if (ly === 2) hw = (isM ? 5.8 : 5.0) * faceDef.jawScale + faceDef.chinWidthBias * 0.65;
    else if (ly === 3) hw = (isM ? 6.5 : 5.8) * faceDef.jawScale + faceDef.chinWidthBias * 0.45;
    else if (ly === 4) hw = (isM ? 7.0 : 6.5) * faceDef.jawScale + faceDef.chinWidthBias * 0.25;
    else if (ly === 5) hw = (isM ? 7.4 : 7.0) * faceDef.cheekScale;
    else if (ly === 17) hw = 7.2 * faceDef.crownScale;
    else if (ly === 18) hw = 6.4 * faceDef.crownScale;
    else if (ly === 19) hw = 5.0 * faceDef.crownScale;
    hw = clamp(hw, 2.2, 8.6);

    let zb = zBack;
    let zf = zFace;
    if (ly === 0) { zb = zBack + 5; zf = zFace - 2; }
    else if (ly === 1) { zb = zBack + 3; zf = zFace - 1; }
    else if (ly === 2) { zb = zBack + 2; zf = zFace; }
    else if (ly === 3) { zb = zBack + 1; zf = zFace; }
    else if (ly === 18) { zb = zBack + 1; zf = zFace - 1; }
    else if (ly === 19) { zb = zBack + 3; zf = zFace - 3; }

    const expVal = ly <= 5 ? faceDef.jawExp : 3.1;
    for (let z = zb; z <= zf; z += 1) {
      for (let x = 3; x <= 22; x += 1) {
        const ax = Math.abs((x + 0.5) - cx);
        const zc = (zb + zf) * 0.5;
        const hz = (zf - zb) * 0.5 + 0.65;
        const xNorm = ax / (hw + 0.15);
        const zNorm = (z - zc) / hz;
        if (Math.pow(xNorm, expVal) + Math.pow(Math.abs(zNorm), 3.1) <= 1.03) {
          g.set(x, y, z, skinFn(x, y, z), 'skin_living');
        }
      }
    }
  }

  // 2. Refined Tucked Ears (or sleek Elven tapered ears when faceShape == elven_tapered)
  opt3FillBox(g, 5, 11, 13, 5, 15, 15, skinFn, 'skin_living');
  opt3FillBox(g, 20, 11, 13, 20, 15, 15, skinFn, 'skin_living');
  opt3FillBox(g, 5, 12, 14, 5, 14, 14, shadeFn, 'skin_living');
  opt3FillBox(g, 20, 12, 14, 20, 14, 14, shadeFn, 'skin_living');
  if (faceDef.elvenEars || spec.elvenEars) {
    opt3FillBox(g, 3, 13, 12, 4, 15, 13, skinFn, 'skin_living');
    opt3FillBox(g, 21, 13, 12, 22, 15, 13, skinFn, 'skin_living');
    g.set(2, 15, 11, skinHex, 'skin_living');
    g.set(23, 15, 11, skinHex, 'skin_living');
  }

  // 3. Option-B 4x3 Recessed Soulful Eyes (SAME-SIDE upper-left catchlight + live shutter blink!)
  const gazeX = spec.gazeX ?? expr.gazeBiasX ?? 0;
  const gazeY = spec.gazeY ?? expr.gazeBiasY ?? 0;
  opt3PaintEye4x3(g, 7, 12, zFace, eyeDef, irisPal, expr, skinHex, lidCol, lashCol, gazeX, gazeY);
  opt3PaintEye4x3(g, 15, 12, zFace, eyeDef, irisPal, expr, skinHex, lidCol, lashCol, gazeX, gazeY);

  // 4. Expressive Sculpted Flush Eyebrows (10 presets + live expression pitch/offset)
  const browRestY = isM ? 16 : 17;
  opt3PaintEyebrowSide(g, -1, browDef, browRestY + (expr.browOffsetL || 0), expr.browTiltL || 0, zFace, browHex);
  opt3PaintEyebrowSide(g, +1, browDef, browRestY + (expr.browOffsetR || 0), expr.browTiltR || 0, zFace, browHex);

  // 5. Clean 90-deg Profile Nose (8 presets)
  opt3PaintNose(g, noseDef.id, zFace, skinFn, shadeFn);

  // 6. Subtle Cheek Blush + Articulated Mouth (8 base shapes + 12 lip colors + 12 live expressions)
  opt3FillBox(g, 6, 10, zFace, 8, 11, zFace, blushRaw, 'skin_living');
  opt3FillBox(g, 17, 10, zFace, 19, 11, zFace, blushRaw, 'skin_living');
  opt3PaintMouth(g, mouthDef.id, expr, zFace, isM, skinHex, skinShadeHex, lipPal);

  // 7. Beard / Mustache (8 presets, clear mouth window)
  opt3PaintBeard(g, beardDef.id, beardFn, skinHex, beardBase, zFace);

  // 8. Hairstyle (20 presets, smooth vertical strand shading, ZERO polka-dot noise)
  opt3PaintHairstyle(g, hairDef.id, hairFn, hairBase, hairHi, zFace);

  return {
    grid: g,
    pivot: [cx, yBase + 0.5, 14.2],
    skullHeightM: 20 * vs,
    facePitchM: vs,
    faceGridDesc: '16x20 (1.25cm)',
    resolved: Object.freeze({
      faceStyle: OPTION3_FACE_STYLE_ID,
      gender: isM ? 'male' : 'female',
      faceShapeId: faceDef.id,
      hairstyleId: hairDef.id,
      beardId: beardDef.id,
      hairColorId: hairPal.id,
      eyebrowId: browDef.id,
      eyeShapeId: eyeDef.id,
      irisColorId: irisPal.id,
      noseStyleId: noseDef.id,
      mouthStyleId: mouthDef.id,
      lipColorId: lipPal.id,
      expressionId: expr.id,
      effectiveShutterRows: expr.effectiveShutterRows,
      catchlightOccluded: expr.catchlightOccluded,
      orbitalSocketDepthVox: 1,
    }),
  };
}
