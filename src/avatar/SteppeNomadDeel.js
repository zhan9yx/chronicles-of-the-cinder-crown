/**
 * @file src/avatar/SteppeNomadDeel.js
 * User-Approved Plan A: Classic Golden Tent Steppe Deel Official Modular Wearables (`WP-AC19`).
 *
 * Independently buildable, dyeable, and equippable 0.010 m modular wearable pieces:
 *   - `steppe_deel_coat_a`    (L2 upper_outfit, G-OPT12 split riding skirt, overlapping Mongolian deel robe + fur shoulder trim)
 *   - `steppe_deel_sash_a`    (L3 waist_ornament, crimson-gold woven waist sash + brass medallion clasp + trail pouch + bone dagger)
 *   - `steppe_deel_hat_a`     (L2 headwear_hat, hollow fox-fur brimmed conical steppe cap + tassel, `hair.under_hat` coexistence)
 *   - `steppe_deel_boots_a`   (L2 footwear_shoes, upturned-toe nomadic leather riding boots with embroidered cuffs)
 *   - `steppe_deel_bracers_a` (L3 gloves/bracers, stitched leather archery cuffs with turned-up steppe horse-hoof trim)
 *   - `steppe_deel_quiver_a`  (L4 cloak_backpiece optional showcase piece, back-slung leather quiver + baldric + 5 fletched arrows)
 *
 * Hard Guarantees:
 *   - ZERO `three` imports; ZERO top-level build calls; ZERO forbidden matte/plaster garment materials.
 *   - Concentric L1..L4 clearance shells adapting cleanly to `petite`, `standard`, `stout`, and `tall` body cages.
 *   - Single 26-connected component (`=== 1`) for single pieces and exact balanced pair (`=== 2`) for boots/bracers.
 *   - Per-instance dye palette channels (`primary`, `secondary`, `accent`, `metal`, `leather`) + regional presets.
 */

import steppeOutfitsData from '../../data/characters/steppe_outfits.json' with { type: 'json' };
import {
  HUMANOID_MATERIAL_KEYS,
  PROTECTED_BODY_REGIONS,
  VOXEL_SIZE_METERS,
  VoxelCraftGrid,
  analyzeConnectivity26,
  buildBodyCage,
  buildCraftAssetHandle,
  clamp,
  createHumanoidContracts,
  createMeterVoxelBrush,
  makeScaledPaint,
  resolveBodyProfile,
  sampleTorsoProfile,
  smoothstep,
} from './ReusableHumanoidAnatomyCore.js';
import {
  blendLinearHex,
  createPerInstancePaletteChannels,
  hexNumberToString,
  normalizeHexNumber,
  scaleLinearHex,
} from './HumanoidBodyCage.js';
import {
  STEPPE_NOMAD_RACE_ID,
  attachHeadBoneAnchor,
  computeSteppeCanvasLayout,
  getRegionalDyePalette,
  resolveSteppeAppearanceRecipe,
  sculptSteppeNomadBody,
} from './SteppeNomadBody.js';

export const STEPPE_DEEL_OUTFIT_ID = 'steppe_deel_a';

export const STEPPE_DEEL_PIECE_IDS = Object.freeze([
  'steppe_deel_coat_a',
  'steppe_deel_sash_a',
  'steppe_deel_hat_a',
  'steppe_deel_boots_a',
  'steppe_deel_bracers_a',
]);

export const STEPPE_DEEL_OPTIONAL_PIECE_IDS = Object.freeze([
  'steppe_deel_quiver_a',
]);

export const ALL_STEPPE_DEEL_PIECE_IDS = Object.freeze([
  ...STEPPE_DEEL_PIECE_IDS,
  ...STEPPE_DEEL_OPTIONAL_PIECE_IDS,
]);

export const DEFAULT_DEEL_DYE_PALETTE = Object.freeze({
  primary: '#264666',   // Indigo / slate-blue steppe wool
  secondary: '#9b2c26', // Crimson embroidered lapel & cuffs
  accent: '#dca846',    // Ochre-gold sash & brocade piping
  metal: '#e0ae4b',     // Forged brass buckles, studs & finials
  leather: '#3a2417',   // Espresso tanned riding leather
  fur: '#764c2d',       // Weathered fox-brown steppe fur
  gem: '#2fa093',       // Steppe turquoise cabochon
  bone: '#e3d8c1',      // Carved bone dagger hilt
});

export const DEEL_CULTURAL_ALIAS_MAP = Object.freeze({
  steppe_deel_outer: 'steppe_deel_coat_a',
  steppe_deel_inner: 'steppe_deel_coat_a',
  steppe_deel_belt: 'steppe_deel_sash_a',
  steppe_fur_felt_hat: 'steppe_deel_hat_a',
  steppe_deel_boots: 'steppe_deel_boots_a',
  steppe_deel_cuffs: 'steppe_deel_bracers_a',
  steppe_deel_accessories: 'steppe_deel_quiver_a',
});

function buildPieceDescriptor(itemId) {
  const rec = steppeOutfitsData.wearablePieces[itemId];
  if (!rec) return null;
  return Object.freeze({
    schemaVersion: 2,
    id: rec.itemId,
    itemId: rec.itemId,
    entryId: rec.itemId,
    planId: rec.planId,
    label: rec.label,
    labelZh: rec.labelZh,
    hostSlot: rec.hostSlot,
    mountSlots: Object.freeze([...rec.mountSlots]),
    layer: rec.layer,
    layerToken: rec.layerToken,
    shellOffsetMeters: rec.shellOffsetMeters,
    optTier: rec.optTier,
    hasSplitSkirt: Boolean(rec.hasSplitSkirt),
    hasDynamicCloth: Boolean(rec.hasDynamicCloth),
    voxelSizeMeters: VOXEL_SIZE_METERS,
    requiredBones: Object.freeze([...rec.requiredBones]),
    requiredSockets: Object.freeze([...rec.requiredSockets]),
    coverageMask: Object.freeze([...rec.bodyMask.coverageMask]),
    preserveMask: Object.freeze([...rec.bodyMask.preserveMask]),
    hairCoexistence: Object.freeze({
      ...rec.hairCoexistence,
      supportedVariants: Object.freeze([...(rec.hairCoexistence.supportedVariants || [])]),
      hiddenHairRegions: Object.freeze([...(rec.hairCoexistence.hiddenHairRegions || [])]),
    }),
    paletteSlots: Object.freeze([...rec.paletteChannels]),
    paletteChannels: Object.freeze([...rec.paletteChannels]),
    culturalWardrobeCrossRefs: Object.freeze([...rec.culturalWardrobeCrossRefs]),
    expectedConnectedComponents: rec.expectedConnectedComponents,
    clothParts: Object.freeze([...(rec.clothParts || [])]),
    materialId: rec.hostSlot === 'footwear_shoes' || rec.hostSlot === 'gloves' || rec.hostSlot === 'cloak_backpiece'
      ? 'leather'
      : 'fabric',
  });
}

export const STEPPE_DEEL_PIECES = Object.freeze(
  Object.fromEntries(ALL_STEPPE_DEEL_PIECE_IDS.map((id) => [id, buildPieceDescriptor(id)]))
);

/**
 * Resolves a canonical Plan A `itemId` from either its official ID or a `cultural_wardrobes.json` alias.
 */
export function resolveDeelPieceId(idOrAlias) {
  if (typeof idOrAlias !== 'string') return null;
  const clean = idOrAlias.trim();
  if (STEPPE_DEEL_PIECES[clean]) return clean;
  if (DEEL_CULTURAL_ALIAS_MAP[clean]) return DEEL_CULTURAL_ALIAS_MAP[clean];
  return null;
}

/**
 * Resolves an isolated per-instance Plan A dye palette from optional `paletteSetId` and/or
 * `{ primary, secondary, accent, metal, leather, fur, gem, bone }` channel overrides.
 */
export function resolveDeelDyePalette(input = {}) {
  const opts = input && typeof input === 'object' ? input : {};
  const dye = opts.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : opts;
  const setId = opts.paletteSetId || dye.paletteSetId || null;
  const regional = setId
    ? (steppeOutfitsData.regionalDyePalettes[setId] || getRegionalDyePalette(setId))
    : null;

  const primaryHex = normalizeHexNumber(
    dye.primary ?? dye.fabricPrimary ?? regional?.primary ?? regional?.fabricPrimary,
    normalizeHexNumber(DEFAULT_DEEL_DYE_PALETTE.primary)
  );
  const secondaryHex = normalizeHexNumber(
    dye.secondary ?? regional?.secondary,
    normalizeHexNumber(DEFAULT_DEEL_DYE_PALETTE.secondary)
  );
  const accentHex = normalizeHexNumber(
    dye.accent ?? dye.fabricTrim ?? regional?.accent ?? regional?.fabricTrim,
    normalizeHexNumber(DEFAULT_DEEL_DYE_PALETTE.accent)
  );
  const metalHex = normalizeHexNumber(
    dye.metal ?? regional?.metal,
    normalizeHexNumber(DEFAULT_DEEL_DYE_PALETTE.metal)
  );
  const leatherHex = normalizeHexNumber(
    dye.leather ?? regional?.leather,
    normalizeHexNumber(DEFAULT_DEEL_DYE_PALETTE.leather)
  );
  const furHex = normalizeHexNumber(
    dye.fur,
    normalizeHexNumber(DEFAULT_DEEL_DYE_PALETTE.fur)
  );
  const gemHex = normalizeHexNumber(
    dye.gem,
    normalizeHexNumber(DEFAULT_DEEL_DYE_PALETTE.gem)
  );
  const boneHex = normalizeHexNumber(
    dye.bone,
    normalizeHexNumber(DEFAULT_DEEL_DYE_PALETTE.bone)
  );

  return Object.freeze({
    paletteSetId: setId || 'steppe_deel_classic',
    primary: hexNumberToString(primaryHex),
    secondary: hexNumberToString(secondaryHex),
    accent: hexNumberToString(accentHex),
    metal: hexNumberToString(metalHex),
    leather: hexNumberToString(leatherHex),
    fur: hexNumberToString(furHex),
    gem: hexNumberToString(gemHex),
    bone: hexNumberToString(boneHex),
    hex: Object.freeze({
      primary: primaryHex,
      primaryDeep: scaleLinearHex(primaryHex, 0.56),
      primaryLit: scaleLinearHex(primaryHex, 1.48),
      secondary: secondaryHex,
      secondaryDeep: scaleLinearHex(secondaryHex, 0.58),
      accent: accentHex,
      accentDeep: scaleLinearHex(accentHex, 0.64),
      metal: metalHex,
      leather: leatherHex,
      leatherWarm: scaleLinearHex(leatherHex, 1.95),
      leatherSole: scaleLinearHex(leatherHex, 0.42),
      fur: furHex,
      furLight: scaleLinearHex(furHex, 1.45),
      furDark: scaleLinearHex(furHex, 0.50),
      gem: gemHex,
      bone: boneHex,
      arrowWood: 0x8f663c,
      fletchCream: 0xeee6d6,
    }),
  });
}

function makeDeelPainters(dye, vs) {
  const h = dye.hex;
  const clothScale = (0.018 / vs) * 2.0;
  return {
    deelMain: makeScaledPaint('silk', h.primary, vs, { blendBase: 0.48, scale: clothScale }),
    deelDeep: makeScaledPaint('silk', h.primaryDeep, vs, { blendBase: 0.48, scale: clothScale }),
    deelLit: makeScaledPaint('silk', h.primaryLit, vs, { blendBase: 0.48, scale: clothScale }),
    crimson: makeScaledPaint('silk', h.secondary, vs, { blendBase: 0.42, scale: clothScale }),
    crimsonDark: makeScaledPaint('silk', h.secondaryDeep, vs, { blendBase: 0.44, scale: clothScale }),
    goldTrim: makeScaledPaint('metal', h.accent, vs, { blendBase: 0.34, scale: clothScale }),
    ochreSash: makeScaledPaint('silk', blendLinearHex(h.accent, 0xc89238, 0.35), vs, { blendBase: 0.42, scale: clothScale }),
    ochreDark: makeScaledPaint('silk', h.accentDeep, vs, { blendBase: 0.44, scale: clothScale }),
    leatherDark: makeScaledPaint('timber', h.leather, vs, { blendBase: 0.46, scale: clothScale }),
    leatherWarm: makeScaledPaint('timber', h.leatherWarm, vs, { blendBase: 0.46, scale: clothScale }),
    leatherSole: makeScaledPaint('timber', h.leatherSole, vs, { blendBase: 0.58, scale: clothScale }),
    furBase: makeScaledPaint('fur', h.fur, vs, { blendBase: 0.38 }),
    furLight: makeScaledPaint('fur', h.furLight, vs, { blendBase: 0.36 }),
    furDark: makeScaledPaint('fur', h.furDark, vs, { blendBase: 0.40 }),
    brass: makeScaledPaint('metal', h.metal, vs, { blendBase: 0.28 }),
    boneCol: makeScaledPaint('timber', h.bone, vs, { blendBase: 0.72 }),
    arrowWood: makeScaledPaint('timber', h.arrowWood, vs, { blendBase: 0.50 }),
    fletchCream: makeScaledPaint('fur', h.fletchCream, vs, { blendBase: 0.55 }),
    gemHex: h.gem,
  };
}

function resolveFitContext(options = {}) {
  const bodyProfile = options.bodyProfile && options.bodyProfile.scales
    ? options.bodyProfile
    : resolveBodyProfile({
        raceId: options.raceId || STEPPE_NOMAD_RACE_ID,
        buildId: options.buildId,
        heightScale: options.heightScale,
        heightPermille: options.heightPermille,
        shoulderPermille: options.shoulderPermille,
        waistPermille: options.waistPermille,
        hipPermille: options.hipPermille,
        musclePermille: options.musclePermille,
      });
  const bodyCage = options.bodyCage || buildBodyCage(bodyProfile);
  const landmarks = options.landmarks || bodyCage.landmarks;
  const dye = options.resolvedDye || resolveDeelDyePalette(options);
  return { bodyProfile, bodyCage, landmarks, dye };
}

function surfaceZAt(prof, wx, clearanceM, signZ = 1) {
  const rx = Math.max(0.02, prof.rx + clearanceM);
  const rz = Math.max(0.02, (signZ >= 0 ? prof.rzF : prof.rzB) + clearanceM);
  const exp = signZ >= 0 ? prof.expF : prof.expB;
  const u = Math.min(0.92, Math.abs(wx - prof.cx) / rx);
  const localZ = rz * Math.pow(Math.max(0.06, 1 - Math.pow(u, exp)), 1 / exp);
  return prof.cz + signZ * localZ;
}

// ============================================================================
// PIECE 1: steppe_deel_coat_a (L2 Overlapping Mongolian Deel + Split Skirt)
// ============================================================================

/**
 * Sculpts `steppe_deel_coat_a` (L2 upper_outfit, G-OPT12 split riding skirt) onto `brush`.
 * Hollow interior wraps `bodyProfile` cleanly on petite/standard/stout/tall with zero clipping.
 */
export function sculptDeelCoat(brush, options = {}) {
  const { bodyProfile, landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const s = bodyProfile.scales;
  const p = makeDeelPainters(dye, vs);
  const limbRadScale = clamp(0.60 + 0.40 * s.muscle, 0.72, 1.32);
  const fillInnerSeam = Boolean(options.fillInnerSeam);

  const upperBotY = lm.pelvisY + 0.040 * s.torsoY;
  const upperTopY = lm.clavicleY - 0.008 * s.torsoY;
  const collarTopY = lm.clavicleY + 0.008 * s.torsoY;
  const lapelKneeY = lm.chestPeakY - 0.010 * s.torsoY;
  const clTorso = 0.019;

  // 1. Overlapping Mongolian Deel upper robe following torso S-curve
  brush.loftYM(
    upperBotY,
    upperTopY,
    (yM) => {
      const prof = sampleTorsoProfile(yM, bodyProfile);
      if (!prof) return null;
      return [prof.cx, prof.cz, prof.rx + clTorso, prof.rzF + clTorso, prof.rzB + clTorso, prof.expF, prof.expB];
    },
    (gx, gy, gz, wx, wy, wz) => {
      if (wz > 0.035 * s.depthZ) {
        const diagX = wy > lapelKneeY
          ? (-0.042 + ((upperTopY - wy) / Math.max(0.02, upperTopY - lapelKneeY)) * 0.152) * s.shoulderX
          : (0.110 + ((lapelKneeY - wy) / Math.max(0.02, lapelKneeY - upperBotY)) * 0.014) * s.waistX;
        const dist = wx - diagX;
        if (Math.abs(dist) < 0.008) return p.goldTrim(gx, gy, gz);
        if (dist > 0.008 && dist < 0.026) return p.crimson(gx, gy, gz);
        if (dist > 0.026 && dist < 0.034) return p.goldTrim(gx, gy, gz);
        if (dist < -0.008 && dist > -0.022) return p.deelDeep(gx, gy, gz);
      }
      const pleat = Math.sin(wx * 44);
      if (pleat < -0.55) return p.deelDeep(gx, gy, gz);
      if (pleat > 0.65 && wz > 0) return p.deelLit(gx, gy, gz);
      return p.deelMain(gx, gy, gz);
    },
    'woven_cloth'
  );

  // 2. Forged brass & crimson frog-toggle clasps seated mathematically flush onto curved superellipse wall!
  const toggleSpecs = [
    [0.012, 0.89],
    [0.086, 0.74],
    [0.106, 0.52],
  ];
  for (const [baseX, fracY] of toggleSpecs) {
    const ty = upperBotY + (upperTopY - upperBotY) * fracY;
    const prof = sampleTorsoProfile(clamp(ty, lm.crotchY + 0.02, lm.clavicleY - 0.01), bodyProfile);
    if (!prof) continue;
    const tx = Math.min(prof.rx + clTorso - 0.032, baseX * s.shoulderX);
    const tz = surfaceZAt(prof, tx, clTorso, 1) - 0.004;
    brush.capsuleM([tx - 0.018, ty, tz], [tx + 0.018, ty, tz], 0.008, 0.008, p.crimson, 'silk_trim');
    brush.ellipsoidM(tx, ty, tz + 0.005, 0.009, 0.009, 0.008, p.brass, 'brass_metal');
  }

  // 3. Crisp low standing Mandarin collar (leaves >= 5.5 cm sculpted bare neck & chin!)
  const collarBotY = lm.clavicleY - 0.024 * s.torsoY;
  brush.loftYM(
    collarBotY,
    collarTopY,
    (_yM, t) => [
      0,
      (-0.008 + t * 0.004) * s.neckXZ,
      (0.074 - t * 0.004) * s.neckXZ,
      (0.072 - t * 0.004) * s.neckXZ,
      (0.074 - t * 0.004) * s.neckXZ,
      2.1,
      2.1,
    ],
    (gx, gy, gz, wx, wy, wz) => {
      if (wy > collarTopY - 0.010) return p.goldTrim(gx, gy, gz);
      if (wz > 0.025 && Math.abs(wx) < 0.026 * s.neckXZ) return p.crimson(gx, gy, gz);
      return p.crimsonDark(gx, gy, gz);
    },
    'silk_trim',
    (_gx, _gy, _gz, wx, wy, wz, _nx, _nz, _t, d) => {
      if (d < 0.56) return false;
      if (wz > 0.035 && Math.abs(wx) < 0.010 && wy > collarTopY - 0.012) return false;
      return true;
    }
  );

  // 4. Split Riding Robe Skirts (`skirt_F` / `skirt_B` with REAL open lateral & front/back riding slits!)
  const skirtBotY = lm.kneeY - 0.025 * s.legY;
  const skirtTopY = upperBotY + 0.022 * s.torsoY;
  const slitTopY = lm.crotchY - 0.012 * s.legY;
  const latSlitTopY = lm.crotchY + 0.004 * s.legY;

  brush.loftYM(
    skirtBotY,
    skirtTopY,
    (_yM, t) => {
      const flare = Math.pow(1 - t, 1.15) * 0.068;
      const rx = (0.176 + flare) * s.hipX;
      const rzF = (0.118 + flare * 0.78) * s.depthZ;
      const rzB = (0.142 + flare * 0.96) * s.depthZ;
      const cz = (-0.006 - (1 - t) * 0.014) * s.depthZ;
      return [0, cz, rx, rzF, rzB, 2.4, 2.2];
    },
    (gx, gy, gz, wx, wy, wz) => {
      if (wy < skirtBotY + 0.056) {
        if (wy < skirtBotY + 0.014 || Math.abs(wy - (skirtBotY + 0.048)) < 0.006) return p.goldTrim(gx, gy, gz);
        if (Math.abs(wy - (skirtBotY + 0.030)) < 0.007 && (Math.abs(gx + gz) % 4 === 0)) return p.goldTrim(gx, gy, gz);
        return p.crimson(gx, gy, gz);
      }
      if (wy < slitTopY && wz > 0.04 * s.depthZ) {
        const uSlit = (slitTopY - wy) / Math.max(0.02, slitTopY - skirtBotY);
        const slitW = (0.018 + uSlit * 0.058) * s.hipX;
        if (Math.abs(wx) < slitW + 0.018) {
          return Math.abs(wx) < slitW + 0.009 ? p.goldTrim(gx, gy, gz) : p.crimson(gx, gy, gz);
        }
      }
      // Subtle crimson/gold edge lining along lateral riding vents
      if (wy < latSlitTopY && Math.abs(wx) > 0.13 * s.hipX && Math.abs(wz) < 0.046 * s.depthZ) {
        return Math.abs(wz) < 0.038 * s.depthZ ? p.goldTrim(gx, gy, gz) : p.crimson(gx, gy, gz);
      }
      const pleat = Math.sin(wx * 38 + wz * 18);
      return pleat < -0.45 ? p.deelDeep(gx, gy, gz) : (pleat > 0.55 ? p.deelLit(gx, gy, gz) : p.deelMain(gx, gy, gz));
    },
    'woven_cloth',
    (_gx, _gy, _gz, wx, wy, wz, _nx, _nz, _t, d) => {
      // Hollow skirt interior so riding trousers & boots stay cleanly visible inside
      if (wy < skirtTopY - 0.035 && d < 0.62) return false;
      // Front & rear horse-riding V-slits
      if (wy < slitTopY) {
        const uSlit = (slitTopY - wy) / Math.max(0.02, slitTopY - skirtBotY);
        const frontSlitW = (0.018 + uSlit * 0.058) * s.hipX;
        const backSlitW = (0.014 + uSlit * 0.044) * s.hipX;
        if (wz > 0.03 * s.depthZ && Math.abs(wx) < frontSlitW) return false;
        if (wz < -0.04 * s.depthZ && Math.abs(wx) < backSlitW) return false;
      }
      // Genuine Opt-2 open lateral side riding slits separating skirt_F & skirt_B cleanly!
      if (wy < latSlitTopY && Math.abs(wz) < 0.034 * s.depthZ && Math.abs(wx) > 0.10 * s.hipX) {
        return false;
      }
      return true;
    }
  );

  // 5. Long Tailored Deel Sleeves (down to mid-lower forearm so L3 archery bracers layer cleanly!)
  for (const sgn of [-1, 1]) {
    const sh = [sgn * lm.arm.shoulder[0], lm.arm.shoulder[1], lm.arm.shoulder[2]];
    const el = [sgn * lm.arm.elbow[0], lm.arm.elbow[1], lm.arm.elbow[2]];
    const wr = [sgn * lm.arm.wrist[0], lm.arm.wrist[1], lm.arm.wrist[2]];
    const sleeveEnd = [
      el[0] + (wr[0] - el[0]) * 0.64,
      el[1] + (wr[1] - el[1]) * 0.64,
      el[2] + (wr[2] - el[2]) * 0.64,
    ];
    // Bridge smoothly into upper ribcage/shoulder wall
    const shBridge = [sh[0] - sgn * 0.026 * s.shoulderX, sh[1] - 0.002 * s.torsoY, sh[2]];
    brush.capsuleM(shBridge, sh, 0.056 * limbRadScale, 0.058 * limbRadScale, p.deelMain, 'woven_cloth');
    brush.capsuleM(sh, el, 0.056 * limbRadScale, 0.049 * limbRadScale, p.deelMain, 'woven_cloth');
    brush.capsuleM(el, sleeveEnd, 0.049 * limbRadScale, 0.043 * limbRadScale, p.deelDeep, 'woven_cloth');
  }

  // 6. Downward-Draping Weathered Fox-Brown Fur Shoulder Mantle & Asymmetric Lapel Fur Trim
  const furBotY = lm.chestPeakY + 0.015 * s.torsoY;
  const furTopY = lm.clavicleY - 0.012 * s.torsoY;
  brush.loftYM(
    furBotY,
    furTopY,
    (yM, t) => {
      const prof = sampleTorsoProfile(yM, bodyProfile);
      if (!prof) return null;
      const furThick = 0.028 * (1 - t * 0.24) + Math.sin(t * Math.PI) * 0.010;
      return [
        prof.cx,
        prof.cz - 0.008 * s.depthZ,
        prof.rx + furThick,
        prof.rzF + furThick * 0.65,
        prof.rzB + furThick * 1.15,
        2.25,
        2.1,
      ];
    },
    (gx, gy, gz, wx, wy) => {
      const tuft = Math.sin(wx * 82 + gy * 0.75 + gz * 0.6);
      if (wy < furBotY + 0.022) return p.furDark(gx, gy, gz);
      return tuft > 0.35 ? p.furLight(gx, gy, gz) : (tuft < -0.45 ? p.furDark(gx, gy, gz) : p.furBase(gx, gy, gz));
    },
    'fur',
    (_gx, _gy, _gz, wx, wy, wz, _nx, _nz, _t, d) => {
      if (!fillInnerSeam && d < 0.74) return false;
      // Asymmetric front opening revealing the overlapping indigo/crimson/gold Mongol lapel
      if (wz > 0.022 * s.depthZ && Math.abs(wx) < (0.082 + (furTopY - wy) * 0.42) * s.shoulderX) return false;
      return true;
    }
  );
  for (const sgn of [-1, 1]) {
    brush.capsuleM(
      [sgn * 0.145 * s.shoulderX, lm.clavicleY - 0.042 * s.torsoY, -0.014 * s.depthZ],
      [sgn * 0.224 * s.shoulderX, lm.shoulderY - 0.004 * s.torsoY, -0.016 * s.depthZ],
      0.036 * limbRadScale,
      0.042 * limbRadScale,
      (gx, gy, gz) => ((gx + gy + gz) % 3 === 0 ? p.furLight(gx, gy, gz) : p.furBase(gx, gy, gz)),
      'fur',
      { scaleX: 1.0, scaleZ: 1.30 }
    );
  }

  return STEPPE_DEEL_PIECES.steppe_deel_coat_a;
}

// ============================================================================
// PIECE 2: steppe_deel_sash_a (L3 Crimson-Gold Woven Waist Sash + Clasp + Pouch + Dagger)
// ============================================================================

/**
 * Sculpts `steppe_deel_sash_a` (L3 waist_ornament) cleanly outside L2 coats.
 */
export function sculptDeelSash(brush, options = {}) {
  const { bodyProfile, landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const s = bodyProfile.scales;
  const p = makeDeelPainters(dye, vs);
  const fillInnerSeam = Boolean(options.fillInnerSeam);

  const sashBotY = lm.waistY - 0.085 * s.torsoY;
  const sashTopY = lm.waistY + 0.015 * s.torsoY;
  const cinchBotY = lm.waistY - 0.063 * s.torsoY;
  const cinchTopY = lm.waistY - 0.009 * s.torsoY;
  const beltMidY = (cinchBotY + cinchTopY) * 0.5;

  // 1. Wide crimson-bordered ochre-gold woven waist sash (L3 clearance)
  brush.loftYM(
    sashBotY,
    sashTopY,
    (yM) => {
      const prof = sampleTorsoProfile(clamp(yM, lm.crotchY + 0.01, lm.clavicleY - 0.02), bodyProfile);
      if (!prof) return null;
      return [prof.cx, prof.cz, prof.rx + 0.029, prof.rzF + 0.029, prof.rzB + 0.029, 2.4, 2.2];
    },
    (gx, gy, gz, _wx, wy) => {
      if (wy < sashBotY + 0.012 || wy > sashTopY - 0.012) return p.crimson(gx, gy, gz);
      return Math.abs(Math.round(wy / vs)) % 3 === 0 ? p.ochreDark(gx, gy, gz) : p.ochreSash(gx, gy, gz);
    },
    'silk_trim',
    (_gx, _gy, _gz, _wx, _wy, _wz, _nx, _nz, _t, d) => (fillInnerSeam ? true : d >= 0.78)
  );

  // 2. Studded dark leather over-belt cinch (L3 outer rim)
  brush.loftYM(
    cinchBotY,
    cinchTopY,
    (yM) => {
      const prof = sampleTorsoProfile(clamp(yM, lm.crotchY + 0.01, lm.clavicleY - 0.02), bodyProfile);
      if (!prof) return null;
      return [prof.cx, prof.cz, prof.rx + 0.036, prof.rzF + 0.036, prof.rzB + 0.036, 2.4, 2.2];
    },
    p.leatherDark,
    'tanned_leather',
    (_gx, _gy, _gz, _wx, _wy, _wz, _nx, _nz, _t, d) => (fillInnerSeam ? true : d >= 0.80)
  );

  const pW = sampleTorsoProfile(clamp(beltMidY, lm.crotchY + 0.02, lm.clavicleY - 0.02), bodyProfile);
  if (pW) {
    // 3. Circular forged bronze/brass medallion clasp + turquoise centerpiece
    const frontZ = pW.cz + pW.rzF + 0.036;
    brush.ellipsoidM(0, beltMidY, frontZ, 0.036, 0.034, 0.016, p.brass, 'brass_metal', 2.2);
    brush.ellipsoidM(0, beltMidY, frontZ + 0.010, 0.014, 0.014, 0.008, p.gemHex, 'glaze_gem');

    // 4. Forged brass studs solidly embedded around the leather cinch
    for (let i = 0; i < 12; i += 1) {
      const ang = (i / 12) * Math.PI * 2;
      if (Math.abs(Math.sin(ang)) < 0.28 && Math.cos(ang) > 0) continue;
      const sx = Math.sin(ang) * (pW.rx + 0.034);
      const sz = pW.cz + Math.cos(ang) * ((Math.cos(ang) >= 0 ? pW.rzF : pW.rzB) + 0.034);
      brush.ellipsoidM(sx, beltMidY, sz, 0.009, 0.009, 0.009, p.brass, 'brass_metal');
    }

    // 5. Right hip (+X): Embossed leather trail pouch with brass clasp (compact width <= 0.46m)
    const pouchX = pW.rx + 0.036;
    brush.capsuleM([pW.rx + 0.018, beltMidY, 0.020], [pouchX, beltMidY - 0.036, 0.020], 0.016, 0.018, p.leatherDark, 'tanned_leather');
    brush.ellipsoidM(pouchX, beltMidY - 0.068 * s.torsoY, 0.022, 0.026, 0.048, 0.042, p.leatherWarm, 'tanned_leather', 2.5);
    brush.boxM(pouchX - 0.024, beltMidY - 0.046 * s.torsoY, -0.016, pouchX + 0.026, beltMidY - 0.014 * s.torsoY, 0.062, p.leatherDark, 'tanned_leather');
    brush.ellipsoidM(pouchX + 0.022, beltMidY - 0.048 * s.torsoY, 0.022, 0.009, 0.011, 0.011, p.brass, 'brass_metal');

    // 6. Left hip (-X): Hanging curved bone-handled steppe dagger in brass-tipped leather scabbard
    const dagX = -(pW.rx + 0.028);
    brush.polyCapsuleM([
      { x: -(pW.rx + 0.016), y: beltMidY - 0.014, z: 0.022, r: 0.016 },
      { x: dagX, y: beltMidY - 0.068 * s.torsoY, z: 0.016, r: 0.017 },
      { x: dagX - 0.010, y: beltMidY - 0.155 * s.torsoY, z: -0.026, r: 0.014 },
      { x: dagX - 0.014, y: beltMidY - 0.235 * s.torsoY, z: -0.078, r: 0.011 },
    ], p.leatherDark, 'tanned_leather');
    brush.ellipsoidM(dagX, beltMidY - 0.064 * s.torsoY, 0.018, 0.020, 0.013, 0.020, p.brass, 'brass_metal');
    brush.ellipsoidM(dagX - 0.014, beltMidY - 0.238 * s.torsoY, -0.080, 0.013, 0.014, 0.014, p.brass, 'brass_metal');
    brush.polyCapsuleM([
      { x: dagX + 0.002, y: beltMidY - 0.056 * s.torsoY, z: 0.022, r: 0.012 },
      { x: dagX + 0.008, y: beltMidY + 0.002 * s.torsoY, z: 0.054, r: 0.012 },
      { x: dagX + 0.012, y: beltMidY + 0.034 * s.torsoY, z: 0.076, r: 0.013 },
    ], p.boneCol, 'bone_horn');
    brush.ellipsoidM(dagX + 0.012, beltMidY + 0.038 * s.torsoY, 0.078, 0.014, 0.011, 0.014, p.brass, 'brass_metal');
  }

  return STEPPE_DEEL_PIECES.steppe_deel_sash_a;
}

// ============================================================================
// PIECE 3: steppe_deel_hat_a (L2 Hollow Fox-Fur Brimmed Conical Steppe Cap)
// ============================================================================

/**
 * Sculpts `steppe_deel_hat_a` (L2 headwear_hat) with genuine hollow head cavity (`lowerCoreFillRatio < 0.25`)
 * and seamless `hair.under_hat` coexistence across all builds.
 */
export function sculptDeelHat(brush, options = {}) {
  const { landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const p = makeDeelPainters(dye, vs);
  const fillInnerSeam = Boolean(options.fillInnerSeam);

  const chinY = lm.chinY;
  const headH = Math.max(0.18, lm.headCrownY - chinY);
  const sXZ = Math.max(0.75, lm.faceFrontZ / 0.100);
  const yAt = (t) => chinY + t * headH;

  const brimBotY = yAt(0.708); // ~1.668m on standard (hugs cleanly over hair.under_hat!)
  const brimTopY = yAt(1.058); // ~1.752m
  const crownBotY = yAt(0.958); // ~1.728m
  const crownTopY = yAt(1.500); // ~1.858m

  // 1. Hollow fox-fur brim with classic Golden Tent front V-cleft
  brush.loftYM(
    brimBotY,
    brimTopY,
    (_yM, t) => {
      const puff = Math.sin(t * Math.PI) * 0.015 * sXZ;
      const rx = 0.128 * sXZ + puff;
      const rzF = 0.123 * sXZ + puff * 0.85;
      const rzB = 0.136 * sXZ + puff;
      const cz = (-0.012 - t * 0.007) * sXZ;
      return [0, cz, rx, rzF, rzB, 2.25, 2.1];
    },
    (gx, gy, gz, wx, wy) => {
      const tuft = Math.sin(wx * 85 + gy * 0.85 - gz * 0.5);
      if (wy < brimBotY + 0.014) return p.furDark(gx, gy, gz);
      return tuft > 0.35 ? p.furLight(gx, gy, gz) : p.furBase(gx, gy, gz);
    },
    'fur',
    (_gx, _gy, _gz, wx, wy, wz, _nx, _nz, _t, d) => {
      // Strictly hollow interior head cavity so avatar skull fits inside cleanly
      if (d < 0.62) return false;
      const cleftY = brimBotY + (brimTopY - brimBotY) * 0.66;
      if (wz > 0.082 * sXZ && wy > cleftY && Math.abs(wx) < (wy - cleftY) * 1.15) return false;
      return true;
    }
  );

  // Turquoise & forged brass pin solidly seated right at front fur cleft
  brush.ellipsoidM(0, brimBotY + (brimTopY - brimBotY) * 0.56, 0.121 * sXZ, 0.015 * sXZ, 0.015, 0.011, p.brass, 'brass_metal');
  brush.ellipsoidM(0, brimBotY + (brimTopY - brimBotY) * 0.56, 0.126 * sXZ, 0.008 * sXZ, 0.008, 0.007, p.gemHex, 'glaze_gem');

  // 2. Hollow conical-domed quilted indigo felt crown with crimson & gold piping
  brush.loftYM(
    crownBotY,
    crownTopY,
    (_yM, t) => {
      // Conical-domed Steppe silhouette tapering crisply toward brass finial
      const coneDome = Math.pow(Math.max(0.03, 1 - t * t), 0.62) * (1 - t * 0.14);
      const rx = 0.115 * sXZ * coneDome;
      const rz = 0.119 * sXZ * coneDome;
      return [0, (-0.018 - t * 0.004) * sXZ, rx, rz, rz + 0.004 * sXZ, 2.1, 2.1];
    },
    (gx, gy, gz, wx, wy, wz) => {
      if (wy < crownBotY + 0.016) return p.goldTrim(gx, gy, gz);
      if (Math.abs(wx) < 0.009 || Math.abs(wz + 0.018 * sXZ) < 0.009) return p.crimson(gx, gy, gz);
      return p.deelMain(gx, gy, gz);
    },
    'woven_cloth',
    (_gx, _gy, _gz, _wx, _wy, _wz, _nx, _nz, t, d) => {
      // Keep lower 78% of crown hollow standalone; seal crown cavity when fitted onto skull
      if (!fillInnerSeam && t < 0.78 && d < 0.64) return false;
      return true;
    }
  );

  // 3. Forged brass crown finial & continuously connected crimson silk tassel draping back-right
  const finZ = -0.022 * sXZ;
  brush.ellipsoidM(0, crownTopY + 0.004, finZ, 0.018 * sXZ, 0.016, 0.018 * sXZ, p.brass, 'brass_metal');
  brush.ellipsoidM(0, crownTopY + 0.020, finZ, 0.011 * sXZ, 0.012, 0.011 * sXZ, p.crimson, 'silk_trim');
  brush.polyCapsuleM([
    { x: 0.004 * sXZ, y: crownTopY + 0.014, z: finZ - 0.002, r: 0.011 },
    { x: 0.056 * sXZ, y: crownTopY - 0.016, z: finZ - 0.060 * sXZ, r: 0.011 },
    { x: 0.094 * sXZ, y: crownTopY - 0.070, z: finZ - 0.098 * sXZ, r: 0.011 },
    { x: 0.112 * sXZ, y: crownTopY - 0.130, z: finZ - 0.112 * sXZ, r: 0.014 },
  ], p.crimson, 'silk_trim');
  brush.ellipsoidM(0.112 * sXZ, crownTopY - 0.136, finZ - 0.112 * sXZ, 0.016, 0.018, 0.016, p.goldTrim, 'brass_metal');

  return STEPPE_DEEL_PIECES.steppe_deel_hat_a;
}

// ============================================================================
// PIECE 4: steppe_deel_boots_a (L2 Upturned-Toe Leather Riding Boots)
// ============================================================================

/**
 * Sculpts `steppe_deel_boots_a` (L2 footwear_shoes, exact balanced L/R pair, grounded at y=0).
 */
export function sculptDeelBoots(brush, options = {}) {
  const { bodyProfile, landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const s = bodyProfile.scales;
  const p = makeDeelPainters(dye, vs);
  const legGirthScale = clamp(0.55 + 0.45 * s.hipX, 0.72, 1.32);
  const fillInnerSeam = Boolean(options.fillInnerSeam);

  const bootHeightY = lm.kneeY - 0.085 * s.legY; // ~0.39m mid-calf classic nomadic boot
  const soleTopY = Math.max(0.022, 0.026 * s.legY);
  const vampTopY = lm.ankleY + 0.010 * s.legY;

  for (const sgn of [-1, 1]) {
    const kneeX = sgn * lm.leg.knee[0];
    const ankleX = sgn * lm.leg.ankle[0];

    // 1. Thick grounded riding sole (y = 0..soleTopY)
    brush.loftYM(
      0.0,
      soleTopY,
      (_yM, t) => [
        ankleX,
        0.044 * s.depthZ,
        (0.050 - t * 0.002) * legGirthScale,
        0.126 * s.depthZ,
        0.116 * s.depthZ,
        2.4,
        2.2,
      ],
      p.leatherSole,
      'tanned_leather'
    );

    // 2. Sculpted leather vamp & instep tapering cleanly to toe box
    brush.loftYM(
      soleTopY - 0.002,
      vampTopY,
      (_yM, t) => {
        const u = smoothstep(0, 1, t);
        const rx = (0.052 - u * 0.006) * legGirthScale;
        const rzF = (0.126 - u * 0.072) * s.depthZ;
        const rzB = (0.090 - u * 0.036) * s.depthZ;
        const cz = (0.036 - u * 0.046) * s.depthZ;
        return [ankleX, cz, rx, rzF, rzB, 2.35, 2.15];
      },
      (gx, gy, gz, _wx, wy) => (wy < soleTopY + 0.012 ? p.leatherSole(gx, gy, gz) : p.leatherDark(gx, gy, gz)),
      'tanned_leather'
    );

    // 3. Pronounced upturned Steppe Nomad riding toe tip (solidly merged into vamp)
    brush.polyCapsuleM([
      { x: ankleX, y: 0.032 * s.legY, z: 0.138 * s.depthZ, r: 0.028 * legGirthScale },
      { x: ankleX, y: 0.044 * s.legY, z: 0.168 * s.depthZ, r: 0.020 * legGirthScale },
      { x: ankleX, y: 0.064 * s.legY, z: 0.186 * s.depthZ, r: 0.013 * legGirthScale },
    ], p.leatherDark, 'tanned_leather', { scaleX: 1.12, scaleZ: 0.94 });
    brush.capsuleM(
      [ankleX, 0.018 * s.legY, 0.142 * s.depthZ],
      [ankleX, 0.044 * s.legY, 0.182 * s.depthZ],
      0.015 * legGirthScale,
      0.010 * legGirthScale,
      p.leatherSole,
      'tanned_leather'
    );

    // 4. Hollow sculpted riding boot shaft with flared embroidered turned-down steppe cuff lip
    brush.loftYM(
      lm.ankleY,
      bootHeightY,
      (yM, t) => {
        const legT = clamp((yM - lm.ankleY) / Math.max(0.05, lm.kneeY - lm.ankleY), 0, 1);
        const cx = ankleX + (kneeX - ankleX) * legT;
        const calf = Math.sin(clamp((legT - 0.12) / 0.82, 0, 1) * Math.PI);
        const flare = t > 0.78 ? ((t - 0.78) / 0.22) * 0.016 : 0;
        const rx = (0.047 + legT * 0.017 + calf * 0.011 + flare) * legGirthScale;
        const rzF = (0.049 + legT * 0.017 + calf * 0.005 + flare) * s.depthZ;
        const rzB = (0.049 + legT * 0.015 + calf * 0.027 + flare) * s.depthZ;
        const cz = (-0.015 + legT * 0.020 - calf * 0.012) * s.depthZ;
        return [cx, cz, rx, rzF, rzB, 2.2, 2.1];
      },
      (gx, gy, gz, _wx, wy, wz) => {
        if (wy >= bootHeightY - 0.036) {
          if (Math.abs(wy - (bootHeightY - 0.018)) < 0.006 && (Math.abs(gx + gz) % 3 === 0)) {
            return p.goldTrim(gx, gy, gz);
          }
          if (wy >= bootHeightY - 0.010) return p.goldTrim(gx, gy, gz);
          return p.crimson(gx, gy, gz);
        }
        if (wz > 0.040 * s.depthZ && Math.abs(Math.round(wy / vs)) % 4 === 0) return p.leatherDark(gx, gy, gz);
        return p.leatherWarm(gx, gy, gz);
      },
      'tanned_leather',
      (_gx, _gy, _gz, _wx, wy, _wz, _nx, _nz, _t, d) => {
        if (!fillInnerSeam && wy > vampTopY + 0.015 && d < 0.56) return false;
        return true;
      }
    );
  }

  return STEPPE_DEEL_PIECES.steppe_deel_boots_a;
}

// ============================================================================
// PIECE 5: steppe_deel_bracers_a (L3 Stitched Leather Archery Cuffs)
// ============================================================================

/**
 * Sculpts `steppe_deel_bracers_a` (L3 gloves/bracers, balanced L/R pair, leaving 5 bare fingers open!).
 */
export function sculptDeelBracers(brush, options = {}) {
  const { bodyProfile, landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const s = bodyProfile.scales;
  const p = makeDeelPainters(dye, vs);
  const limbRadScale = clamp(0.60 + 0.40 * s.muscle, 0.72, 1.32);
  const fillInnerSeam = Boolean(options.fillInnerSeam);

  for (const sgn of [-1, 1]) {
    const el = [sgn * lm.arm.elbow[0], lm.arm.elbow[1], lm.arm.elbow[2]];
    const wr = [sgn * lm.arm.wrist[0], lm.arm.wrist[1], lm.arm.wrist[2]];
    const lerpArm = (f) => [
      el[0] + (wr[0] - el[0]) * f,
      el[1] + (wr[1] - el[1]) * f,
      el[2] + (wr[2] - el[2]) * f,
    ];

    const bracerTop = lerpArm(0.46);
    const cuffTop = lerpArm(0.76);
    const cuffBot = lerpArm(0.98);

    // Stitched tanned-leather archery sleeve guard (hollow interior wraps forearm + coat sleeve cleanly!)
    brush.capsuleM(
      bracerTop,
      cuffTop,
      0.049 * limbRadScale,
      0.046 * limbRadScale,
      (gx, gy, gz, _wx, wy) => {
        const band = Math.abs(Math.round(wy / vs)) % 3;
        return band === 0 ? p.leatherDark(gx, gy, gz) : p.leatherWarm(gx, gy, gz);
      },
      'tanned_leather',
      {
        filterFn: fillInnerSeam ? undefined : (_gx, _gy, _gz, _wx, _wy, _wz, _t, d) => d >= 0.46,
      }
    );

    // Lateral brass archery lacing studs seated directly into bracer wall
    for (const frac of [0.54, 0.66]) {
      const pt = lerpArm(frac);
      brush.ellipsoidM(pt[0] + sgn * 0.046 * limbRadScale, pt[1], pt[2] + 0.004, 0.008, 0.008, 0.009, p.brass, 'brass_metal');
    }

    // Ornate turned-up crimson & ochre-gold steppe horse-hoof wrist cuff (leaves 5-digit bare hands 100% open!)
    brush.capsuleM(
      cuffTop,
      cuffBot,
      0.050 * limbRadScale,
      0.053 * limbRadScale,
      (gx, gy, gz, _wx, wy) => (
        wy > cuffTop[1] - 0.010 || wy < cuffBot[1] + 0.010 ? p.goldTrim(gx, gy, gz) : p.crimson(gx, gy, gz)
      ),
      'silk_trim',
      {
        filterFn: fillInnerSeam ? undefined : (_gx, _gy, _gz, _wx, _wy, _wz, _t, d) => d >= 0.44,
      }
    );
  }

  return STEPPE_DEEL_PIECES.steppe_deel_bracers_a;
}

// ============================================================================
// PIECE 6 (Optional Showcase): steppe_deel_quiver_a (L4 Back Quiver + Baldric + 5 Arrows)
// ============================================================================

/**
 * Sculpts `steppe_deel_quiver_a` (L4 cloak_backpiece, single 26-connected piece) matching
 * the iconic arrow-fletching silhouette of the approved Plan A showcase prototype.
 */
export function sculptDeelQuiver(brush, options = {}) {
  const { bodyProfile, landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const s = bodyProfile.scales;
  const p = makeDeelPainters(dye, vs);
  const fillInnerSeam = Boolean(options.fillInnerSeam);

  const strapTopY = lm.clavicleY - 0.048 * s.torsoY;
  const strapBotY = lm.waistY - 0.020 * s.torsoY;

  // 1. Continuous closed cross-chest leather baldric loop hugging superellipse torso contour
  const frontPts = [];
  const backPts = [];
  const baldricCl = fillInnerSeam ? 0.024 : 0.036;
  for (let i = 0; i <= 28; i += 1) {
    const u = i / 28;
    const bx = (0.140 - u * 0.280) * s.shoulderX;
    const by = strapTopY - u * (strapTopY - strapBotY);
    const prof = sampleTorsoProfile(clamp(by, lm.crotchY + 0.02, lm.clavicleY - 0.01), bodyProfile);
    const fz = prof ? surfaceZAt(prof, bx, baldricCl, 1) : 0.145 * s.depthZ;
    const bz = prof ? surfaceZAt(prof, bx, baldricCl, -1) : -0.145 * s.depthZ;
    frontPts.push({ x: bx, y: by, z: fz, r: 0.015 });
    backPts.push({ x: bx, y: by, z: bz, r: 0.015 });
  }
  brush.polyCapsuleM(frontPts, p.leatherDark, 'tanned_leather');
  brush.polyCapsuleM(backPts, p.leatherDark, 'tanned_leather');
  // Connect top over right shoulder (+X) and bottom around left waist (-X) for 1 continuous 26-connected loop!
  const topF = frontPts[0];
  const topB = backPts[0];
  brush.polyCapsuleM([
    { x: topF.x, y: topF.y, z: topF.z, r: 0.015 },
    { x: topF.x + 0.008, y: strapTopY + 0.024 * s.torsoY, z: (topF.z + topB.z) * 0.5, r: 0.015 },
    { x: topB.x, y: topB.y, z: topB.z, r: 0.015 },
  ], p.leatherDark, 'tanned_leather');
  const botF = frontPts[frontPts.length - 1];
  const botB = backPts[backPts.length - 1];
  const botProf = sampleTorsoProfile(clamp(strapBotY, lm.crotchY + 0.02, lm.clavicleY - 0.01), bodyProfile);
  const botSideX = -(botProf ? botProf.rx + 0.038 : 0.185 * s.waistX);
  brush.polyCapsuleM([
    { x: botF.x, y: botF.y, z: botF.z, r: 0.015 },
    { x: botSideX, y: strapBotY, z: 0, r: 0.015 },
    { x: botB.x, y: botB.y, z: botB.z, r: 0.015 },
  ], p.leatherDark, 'tanned_leather');

  // 2. Cylindrical embossed leather quiver mounted solidly to rear baldric strap
  const qTop = [0.118 * s.shoulderX, lm.clavicleY - 0.044 * s.torsoY, -0.175 * s.depthZ];
  const qMid = [0.024 * s.shoulderX, lm.waistY + 0.170 * s.torsoY, -0.182 * s.depthZ];
  const qBot = [-0.072 * s.waistX, lm.waistY - 0.018 * s.torsoY, -0.184 * s.depthZ];

  brush.polyCapsuleM([
    { x: qTop[0], y: qTop[1], z: qTop[2], r: 0.043 },
    { x: qMid[0], y: qMid[1], z: qMid[2], r: 0.039 },
    { x: qBot[0], y: qBot[1], z: qBot[2], r: 0.031 },
  ], p.leatherWarm, 'tanned_leather');

  // Solid mounting loops joining quiver directly to rear baldric
  const bHi = backPts[4];
  const bLo = backPts[22];
  brush.capsuleM([bHi.x, bHi.y, bHi.z], [qTop[0] - 0.016, qTop[1] - 0.036, qTop[2]], 0.018, 0.018, p.leatherDark, 'tanned_leather');
  brush.capsuleM([bLo.x, bLo.y, bLo.z], [qBot[0] + 0.018, qBot[1] + 0.044, qBot[2]], 0.018, 0.018, p.leatherDark, 'tanned_leather');

  // Crimson rim collar & brass quiver bands
  brush.ellipsoidM(qTop[0], qTop[1], qTop[2], 0.047, 0.015, 0.047, p.crimson, 'silk_trim');
  brush.ellipsoidM(qMid[0], qMid[1], qMid[2], 0.043, 0.012, 0.043, p.brass, 'brass_metal');
  brush.ellipsoidM(qBot[0], qBot[1], qBot[2], 0.034, 0.015, 0.034, p.brass, 'brass_metal');

  // 3. 5 Cedar arrows with cream & crimson feather fletchings peeking cleanly above right shoulder
  const qdx = qTop[0] - qBot[0];
  const qdy = qTop[1] - qBot[1];
  const qdz = qTop[2] - qBot[2];
  const qLen = Math.hypot(qdx, qdy, qdz) || 1;
  const ux = qdx / qLen;
  const uy = qdy / qLen;
  const uz = qdz / qLen;

  const arrowOffsets = [
    [-0.015, 0.014, 0.195],
    [0.002, 0.019, 0.220],
    [0.017, 0.010, 0.205],
    [-0.006, -0.010, 0.180],
    [0.012, -0.012, 0.190],
  ];
  for (let i = 0; i < arrowOffsets.length; i += 1) {
    const [ox, oz, ext] = arrowOffsets[i];
    const base = [qTop[0] + ox - ux * 0.04, qTop[1] - uy * 0.04, qTop[2] + oz - uz * 0.04];
    const tip = [qTop[0] + ox + ux * ext, qTop[1] + uy * ext, qTop[2] + oz + uz * ext];
    brush.capsuleM(base, tip, 0.007, 0.007, p.arrowWood, 'wood_bow');
    const fl0 = [tip[0] - ux * 0.060, tip[1] - uy * 0.060, tip[2] - uz * 0.060];
    const fl1 = [tip[0] - ux * 0.012, tip[1] - uy * 0.012, tip[2] - uz * 0.012];
    brush.capsuleM(fl0, fl1, 0.013, 0.015, i % 2 === 0 ? p.fletchCream : p.crimson, 'fur', { scaleX: 1.25, scaleZ: 0.72 });
  }

  return STEPPE_DEEL_PIECES.steppe_deel_quiver_a;
}

const DEEL_SCULPTORS = Object.freeze({
  steppe_deel_coat_a: sculptDeelCoat,
  steppe_deel_sash_a: sculptDeelSash,
  steppe_deel_hat_a: sculptDeelHat,
  steppe_deel_boots_a: sculptDeelBoots,
  steppe_deel_bracers_a: sculptDeelBracers,
  steppe_deel_quiver_a: sculptDeelQuiver,
});

// ============================================================================
// STANDALONE PIECE BUILDER (Independently Buildable & Auditable via checkGarmentStandard)
// ============================================================================

/**
 * Builds any single Plan A modular wearable piece standalone into its own isolated `VoxelCraftGrid`,
 * supporting `petite`/`standard`/`stout`/`tall` body cages, per-instance dye palettes, and LOD0/LOD1 handles.
 */
export function buildDeelPiece(itemIdOrAlias, options = {}) {
  const itemId = resolveDeelPieceId(itemIdOrAlias);
  if (!itemId) {
    throw new Error(`Unknown SteppeNomadDeel piece '${String(itemIdOrAlias)}'`);
  }
  const descriptor = STEPPE_DEEL_PIECES[itemId];
  const fit = resolveFitContext(options);
  const layout = computeSteppeCanvasLayout(fit.bodyProfile, options);

  const grid = new VoxelCraftGrid(layout.dimX, layout.dimY, layout.dimZ, {
    voxelSizeMeters: layout.voxelSizeMeters,
    materialKeys: [...HUMANOID_MATERIAL_KEYS],
  });
  const brush = createMeterVoxelBrush(grid, layout.cx, layout.cz, layout.voxelSizeMeters);

  DEEL_SCULPTORS[itemId](brush, {
    ...options,
    bodyProfile: fit.bodyProfile,
    bodyCage: fit.bodyCage,
    landmarks: fit.landmarks,
    resolvedDye: fit.dye,
  });

  const connectivity26 = analyzeConnectivity26(grid);

  return {
    itemId,
    entryId: itemId,
    descriptor,
    grid,
    cx: layout.cx,
    cz: layout.cz,
    voxelSizeMeters: layout.voxelSizeMeters,
    bodyProfile: fit.bodyProfile,
    bodyCage: fit.bodyCage,
    dyePalette: fit.dye,
    connectivity26,
    toStandardCheckSubject(overrides = {}) {
      return {
        entryId: itemId,
        id: itemId,
        category: 'garment',
        hostSlot: descriptor.hostSlot,
        mountSlots: [...descriptor.mountSlots],
        layer: descriptor.layer,
        shellOffsetMeters: descriptor.shellOffsetMeters,
        optTier: descriptor.optTier,
        hasSplitSkirt: descriptor.hasSplitSkirt,
        hasDynamicCloth: descriptor.hasDynamicCloth,
        requiredBones: [...descriptor.requiredBones],
        requiredSockets: [...descriptor.requiredSockets],
        coverageMask: [...descriptor.coverageMask],
        preserveMask: [...descriptor.preserveMask],
        clothParts: [...descriptor.clothParts],
        materialId: descriptor.materialId,
        voxelSizeMeters: layout.voxelSizeMeters,
        grid,
        ...overrides,
      };
    },
    toAssetHandle(handleOpts = {}) {
      const lod = Math.max(0, Math.min(2, Number(handleOpts.lod ?? handleOpts.lodLevel ?? 0) | 0));
      const handle = buildCraftAssetHandle(itemId, grid, {
        lodLevel: lod,
        aoStrength: handleOpts.aoStrength ?? 0.90,
        heightGroundShade: handleOpts.heightGroundShade ?? 0.06,
        pivotOrigin: 'feet_bottom_center',
      });
      if (handle && typeof handle === 'object' && Object.isExtensible(handle)) {
        handle.wearableDescriptor = descriptor;
        handle.dyePalette = fit.dye;
      }
      return handle;
    },
  };
}

// ============================================================================
// FULL PLAN A OUTFIT LAYERING & CHARACTER ASSEMBLY
// ============================================================================

/**
 * Resolves the ordered list of Plan A pieces to equip given options (`pieces`, `showHat`, `includeQuiver`).
 */
export function resolveDeelLoadoutPieceIds(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  let rawList;
  if (Array.isArray(opts.pieces)) {
    rawList = opts.pieces.map((id) => resolveDeelPieceId(id)).filter(Boolean);
  } else {
    rawList = [...STEPPE_DEEL_PIECE_IDS];
    if (opts.includeQuiver !== false) {
      rawList.push('steppe_deel_quiver_a');
    }
  }
  const unique = [...new Set(rawList)];
  const filtered = opts.showHat === false
    ? unique.filter((id) => id !== 'steppe_deel_hat_a')
    : unique;

  // Sort strictly by concentric shell layer order (L2 -> L3 -> L4)
  filtered.sort((a, b) => STEPPE_DEEL_PIECES[a].layer - STEPPE_DEEL_PIECES[b].layer);
  return filtered;
}

/**
 * Layers selected Plan A modular wearable pieces onto an existing character `brush`
 * strictly in concentric layer order (`L2 -> L3 -> L4`).
 */
export function sculptSteppeDeelOutfit(brush, options = {}) {
  const fit = resolveFitContext(options);
  const pieceIds = resolveDeelLoadoutPieceIds(options);
  const equippedDescriptors = [];

  for (const pieceId of pieceIds) {
    const desc = DEEL_SCULPTORS[pieceId](brush, {
      ...options,
      bodyProfile: fit.bodyProfile,
      bodyCage: fit.bodyCage,
      landmarks: fit.landmarks,
      resolvedDye: fit.dye,
    });
    equippedDescriptors.push(desc);
  }

  return {
    outfitId: STEPPE_DEEL_OUTFIT_ID,
    equippedPieces: Object.freeze(pieceIds),
    equippedDescriptors: Object.freeze(equippedDescriptors),
    dyePalette: fit.dye,
    bodyProfile: fit.bodyProfile,
    bodyCage: fit.bodyCage,
  };
}

/**
 * Composes `SteppeNomadBody` + Plan A `SteppeNomadDeel` modular pieces into a complete,
 * single-grid 0.010 m character while strictly honoring `hair.under_hat` coexistence
 * (never mutating the caller's saved `appearanceRecipe.hairstyleId`).
 */
export function assembleSteppeDeelCharacter(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pieceIds = resolveDeelLoadoutPieceIds(opts);
  const hasHat = pieceIds.includes('steppe_deel_hat_a');
  const hasBoots = pieceIds.includes('steppe_deel_boots_a');

  const dye = resolveDeelDyePalette(opts);
  const recipe = resolveSteppeAppearanceRecipe({
    ...opts,
    headwearMountSlot: hasHat ? 'hat' : null,
    activeHeadwearItemId: hasHat ? 'steppe_deel_hat_a' : null,
  });

  const bodyProfile = recipe.bodyProfile;
  const bodyCage = buildBodyCage(bodyProfile);
  const lm = bodyCage.landmarks;
  const layout = computeSteppeCanvasLayout(bodyProfile, opts);

  const grid = new VoxelCraftGrid(layout.dimX, layout.dimY, layout.dimZ, {
    voxelSizeMeters: layout.voxelSizeMeters,
    materialKeys: [...HUMANOID_MATERIAL_KEYS],
  });
  const brush = createMeterVoxelBrush(grid, layout.cx, layout.cz, layout.voxelSizeMeters);

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const hatBrimY = lm.chinY + 0.725 * headH;

  // 1. Clean reusable bare/under-layer SteppeNomadBody (trousers dark slate matching classic Deel!)
  const body = sculptSteppeNomadBody(brush, {
    ...opts,
    bodyProfile,
    bodyCage,
    attireMode: 'under_layer',
    hideBaseBoots: hasBoots,
    underTunicMainHex: dye.hex.primary,
    underTunicShadeHex: dye.hex.primaryDeep,
    underTunicTrimHex: dye.hex.secondary,
    trouserMainHex: opts.trouserMainHex ?? 0x33373e,
    trouserShadeHex: opts.trouserShadeHex ?? 0x22252b,
    headwearMountSlot: hasHat ? 'hat' : null,
    activeHeadwearItemId: hasHat ? 'steppe_deel_hat_a' : null,
    underHat: hasHat,
    hatBrimY,
  });

  // 2. Layer Plan A modular wearables cleanly in concentric order (sealing inner torso/limb air seams!)
  const outfit = sculptSteppeDeelOutfit(brush, {
    ...opts,
    pieces: pieceIds,
    showHat: hasHat,
    fillInnerSeam: true,
    bodyProfile,
    bodyCage,
    landmarks: lm,
    resolvedDye: dye,
  });

  const connectivity26 = analyzeConnectivity26(grid);
  const entryId = opts.actorId || opts.entryId || STEPPE_NOMAD_RACE_ID;
  const paletteChannels = createPerInstancePaletteChannels({
    skinToneHex: recipe.skinToneHex,
    hairColorHex: recipe.hairColorHex,
    eyeIrisHex: recipe.eyeIrisHex,
    eyebrowColorHex: recipe.eyebrowColorHex,
    beardColorHex: recipe.beardColorHex,
    fabricPrimaryHex: dye.primary,
    fabricTrimHex: dye.accent,
    leatherHex: dye.leather,
    metalHex: dye.metal,
  });

  const clothParts = Object.freeze([]);
  const contracts = createHumanoidContracts(entryId, body.eyeSockets, body.palette, {
    voxelSizeMeters: layout.voxelSizeMeters,
    bodyProfile,
    bodyCage,
    expressionSpec: body.headMeta.expressionSpec,
    paletteChannels,
    preserveMustache: Boolean(body.components.beard),
    components: body.components,
    hairCoexistence: body.hairCoexistence,
    expressionCollision: body.expressionCollision,
    connectivity26,
    outfitId: STEPPE_DEEL_OUTFIT_ID,
    equippedPieces: outfit.equippedPieces,
    dyePalette: dye,
    clothParts,
    protectedRegions: PROTECTED_BODY_REGIONS,
  });

  // Measure real anatomical neck width directly at (clavicleY + chinY) / 2
  const neckMidY = Math.min(
    grid.dimY - 1,
    Math.max(0, Math.round(((lm.clavicleY + lm.chinY) * 0.5) / layout.voxelSizeMeters))
  );
  let neckMinX = grid.dimX;
  let neckMaxX = -1;
  const minNeckZ = Math.max(0, Math.round(layout.cz - 0.09 / layout.voxelSizeMeters));
  const maxNeckZ = Math.min(grid.dimZ - 1, Math.round(layout.cz + 0.09 / layout.voxelSizeMeters));
  for (let iz = minNeckZ; iz <= maxNeckZ; iz += 1) {
    for (let ix = 0; ix < grid.dimX; ix += 1) {
      if (grid.isSolid(ix, neckMidY, iz)) {
        if (ix < neckMinX) neckMinX = ix;
        if (ix > neckMaxX) neckMaxX = ix;
      }
    }
  }
  const neckWidthMeters = neckMaxX >= neckMinX
    ? Math.round((neckMaxX - neckMinX + 1) * layout.voxelSizeMeters * 10000) / 10000
    : 0.11;

  // Measure real anatomical crotch clearance along body centerline x = layout.cx within pelvic Z band
  const crotchMinZ = Math.max(0, Math.round(layout.cz - 0.14 / layout.voxelSizeMeters));
  const crotchMaxZ = Math.min(grid.dimZ - 1, Math.round(layout.cz + 0.14 / layout.voxelSizeMeters));
  const crotchScanMinY = Math.max(0, Math.round(0.35 / layout.voxelSizeMeters));
  const crotchScanMaxY = Math.min(grid.dimY - 1, Math.round(1.15 / layout.voxelSizeMeters));
  let crotchHitY = crotchScanMaxY;
  for (let iy = crotchScanMinY; iy <= crotchScanMaxY; iy += 1) {
    let solidAtCenter = false;
    for (let iz = crotchMinZ; iz <= crotchMaxZ; iz += 1) {
      if (grid.isSolid(layout.cx, iy, iz)) {
        solidAtCenter = true;
        break;
      }
    }
    if (solidAtCenter) {
      crotchHitY = iy;
      break;
    }
  }
  const crotchClearanceMeters = Math.round(crotchHitY * layout.voxelSizeMeters * 10000) / 10000;

  return {
    entryId,
    outfitId: STEPPE_DEEL_OUTFIT_ID,
    grid,
    cx: layout.cx,
    cz: layout.cz,
    voxelSizeMeters: layout.voxelSizeMeters,
    appearanceRecipe: recipe,
    bodyProfile,
    bodyCage,
    landmarks: lm,
    body,
    equippedPieces: outfit.equippedPieces,
    equippedDescriptors: outfit.equippedDescriptors,
    hairCoexistence: body.hairCoexistence,
    dyePalette: dye,
    connectivity26,
    clothParts,
    contracts,
    toStandardCheckSubject(overrides = {}) {
      const isNonStandard = bodyProfile.heightScale < 0.94 || bodyProfile.heightScale > 1.08;
      return {
        entryId,
        category: 'humanoid_npc',
        standardId: 'humanoid.npc.tier_c',
        voxelSizeMeters: layout.voxelSizeMeters,
        raceSizeTier: bodyProfile.sizeTier,
        raceStoutOverride: isNonStandard,
        grid,
        anatomyMetrics: {
          headRatio: bodyProfile.headRatio,
          neckWidthMeters,
          crotchClearanceMeters,
        },
        headCraft: body.headMeta.headCraft,
        materialChannelIds: contracts.materialChannelIds,
        eyeSockets: body.eyeSockets,
        expressionSpec: body.headMeta.expressionSpec,
        bones: Object.keys(bodyCage.skeletonBind),
        sockets: Object.keys(bodyCage.sockets),
        extensionAnchors: Object.keys(bodyCage.extensionAnchors),
        bodyRegions: Object.keys(bodyCage.bodyMask),
        culledRegions: [],
        ...overrides,
      };
    },
    toAssetHandle(handleOpts = {}) {
      const lod = Math.max(0, Math.min(2, Number(handleOpts.lod ?? handleOpts.lodLevel ?? 0) | 0));
      const handle = buildCraftAssetHandle(entryId, grid, {
        lodLevel: lod,
        aoStrength: handleOpts.aoStrength ?? 0.90,
        heightGroundShade: handleOpts.heightGroundShade ?? 0.06,
        pivotOrigin: 'feet_bottom_center',
      });
      if (handle && typeof handle === 'object' && Object.isExtensible(handle)) {
        handle.eyeSockets = body.eyeSockets;
        handle.expressionSpec = body.headMeta.expressionSpec;
        handle.bodyMask = bodyCage.bodyMask;
        handle.bones = bodyCage.skeletonBind;
        handle.sockets = bodyCage.sockets;
        handle.extensionAnchors = bodyCage.extensionAnchors;
        handle.clothParts = clothParts;
        handle.outfitId = STEPPE_DEEL_OUTFIT_ID;
        handle.equippedPieces = outfit.equippedPieces;
        handle.hairCoexistence = body.hairCoexistence;
        handle.dyePalette = dye;
      }
      attachHeadBoneAnchor(handle, lm, body.eyeSockets);
      return handle;
    },
  };
}

/**
 * Lazy visual entry point for Plan A Classic Steppe Deel.
 */
export function buildVisual(ctx = {}) {
  const built = assembleSteppeDeelCharacter(ctx);
  ctx?.inspectGrid?.(built.grid, 'root');
  return built.toAssetHandle(ctx);
}

export default Object.freeze({
  outfitId: STEPPE_DEEL_OUTFIT_ID,
  pieceIds: STEPPE_DEEL_PIECE_IDS,
  optionalPieceIds: STEPPE_DEEL_OPTIONAL_PIECE_IDS,
  pieces: STEPPE_DEEL_PIECES,
  defaultDyePalette: DEFAULT_DEEL_DYE_PALETTE,
  resolveDeelPieceId,
  resolveDeelDyePalette,
  resolveDeelLoadoutPieceIds,
  sculptDeelCoat,
  sculptDeelSash,
  sculptDeelHat,
  sculptDeelBoots,
  sculptDeelBracers,
  sculptDeelQuiver,
  buildDeelPiece,
  sculptSteppeDeelOutfit,
  assembleSteppeDeelCharacter,
  buildVisual,
});
