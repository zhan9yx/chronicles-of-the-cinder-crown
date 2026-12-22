/**
 * @file src/avatar/SteppeNomadFalconer.js
 * User-Approved Plan B: Golden Tent Falconer Light Armor Official Modular Wearables (`WP-AC19`).
 *
 * Independently buildable, dyeable, and equippable 0.010 m modular wearable pieces:
 *   - `steppe_falconer_brigandine_b` (L3 upper_outfit, ochre/umber riveted lamellar cuirass + articulated shoulder guard)
 *   - `steppe_falconer_cloak_b`      (L4 cloak_backpiece, G-OPT13 fur-mantled asymmetric wind cloak + full 16-field XPBD clothParts)
 *   - `steppe_falconer_gauntlet_b`   (L3 gloves/bracers, reinforced left falconer perch-gauntlet + right archer bracer)
 *   - `steppe_falconer_headband_b`   (L2 headwear_hat, braided leather & bronze brow circlet / hawk-feather plume supporting `hair.default` & `hair.under_hat`)
 *   - `steppe_falconer_boots_b`      (L2 footwear_shoes, strapped lamellar greave riding boots with twin brass buckles)
 *   - `steppe_falconer_belt_b`       (L3 waist_ornament, scout quiver + articulated lamellar thigh tassets + falcon-lure harness belt)
 *
 * Hard Guarantees:
 *   - ZERO `three` imports; ZERO top-level build calls; ZERO forbidden matte/plaster garment materials.
 *   - Concentric L1..L4 clearance shells adapting cleanly to `petite`, `standard`, `stout`, and `tall` body cages.
 *   - Single 26-connected component (`=== 1`) for single pieces and exact balanced pair (`=== 2`) for gauntlets/boots.
 *   - Full 16-field XPBD `clothParts` contract on `steppe_falconer_cloak_b`.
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

export const STEPPE_FALCONER_OUTFIT_ID = 'steppe_falconer_b';

export const STEPPE_FALCONER_PIECE_IDS = Object.freeze([
  'steppe_falconer_brigandine_b',
  'steppe_falconer_cloak_b',
  'steppe_falconer_gauntlet_b',
  'steppe_falconer_headband_b',
  'steppe_falconer_boots_b',
  'steppe_falconer_belt_b',
]);

export const DEFAULT_FALCONER_DYE_PALETTE = Object.freeze({
  primary: '#7c4324',   // Warm chestnut / ochre lamellar leather
  secondary: '#7a2722', // Deep burgundy asymmetric wind cloak
  accent: '#e7decb',    // Cream linen under-sleeves & collar
  metal: '#e2b14d',     // Forged brass rivets, clasps & falcon crest
  leather: '#2e1c12',   // Espresso strapped boots, gauntlets & harness
  fur: '#a89d8e',       // Ivory-taupe steppe wolf fur mantle
  capFur: '#4d433b',    // Dark sable fur brow trim
  gem: '#8f2520',       // Crimson falcon cabochon
});

export const FALCONER_CULTURAL_ALIAS_MAP = Object.freeze({
  steppe_falconer_vest: 'steppe_falconer_brigandine_b',
  steppe_falconer_inner: 'steppe_falconer_brigandine_b',
  steppe_falconer_halfcape: 'steppe_falconer_cloak_b',
  steppe_falconer_bracers: 'steppe_falconer_gauntlet_b',
  steppe_falconer_cap: 'steppe_falconer_headband_b',
  steppe_falconer_boots: 'steppe_falconer_boots_b',
  steppe_falconer_breeches: 'steppe_falconer_belt_b',
});

export const FALCONER_CLOAK_XPBD_PARTS = Object.freeze([
  Object.freeze({
    id: 'steppe_falconer_wind_cloak_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest', 'shoulder.L']),
    anchorOffset: Object.freeze([-0.04, 0.04, -0.04]),
    widthM: 0.44,
    heightM: 0.76,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.016,
    minClearanceM: 0.036,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['chest', 'upper_back', 'pelvis', 'shoulder.L', 'thigh.L']),
    stiffness: 0.62,
    damping: 0.24,
    windDrag: 0.78,
    materialId: 'fabric',
  }),
]);

function buildPieceDescriptor(itemId) {
  const rec = steppeOutfitsData.wearablePieces[itemId];
  if (!rec) return null;
  const clothParts = itemId === 'steppe_falconer_cloak_b'
    ? FALCONER_CLOAK_XPBD_PARTS
    : Object.freeze([]);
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
    ...(rec.gloveStyle ? { gloveStyle: rec.gloveStyle } : {}),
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
    clothParts,
    materialId: rec.hostSlot === 'cloak_backpiece' ? 'fabric' : 'leather',
  });
}

export const STEPPE_FALCONER_PIECES = Object.freeze(
  Object.fromEntries(STEPPE_FALCONER_PIECE_IDS.map((id) => [id, buildPieceDescriptor(id)]))
);

/**
 * Resolves a canonical Plan B `itemId` from either its official ID or a `cultural_wardrobes.json` alias.
 */
export function resolveFalconerPieceId(idOrAlias) {
  if (typeof idOrAlias !== 'string') return null;
  const clean = idOrAlias.trim();
  if (STEPPE_FALCONER_PIECES[clean]) return clean;
  if (FALCONER_CULTURAL_ALIAS_MAP[clean]) return FALCONER_CULTURAL_ALIAS_MAP[clean];
  return null;
}

/**
 * Resolves an isolated per-instance Plan B dye palette from optional `paletteSetId` and/or
 * `{ primary, secondary, accent, metal, leather, fur, capFur, gem }` channel overrides.
 */
export function resolveFalconerDyePalette(input = {}) {
  const opts = input && typeof input === 'object' ? input : {};
  const dye = opts.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : opts;
  const setId = opts.paletteSetId || dye.paletteSetId || null;
  const regional = setId
    ? (steppeOutfitsData.regionalDyePalettes[setId] || getRegionalDyePalette(setId))
    : null;

  const primaryHex = normalizeHexNumber(
    dye.primary ?? dye.fabricPrimary ?? regional?.primary ?? regional?.fabricPrimary,
    normalizeHexNumber(DEFAULT_FALCONER_DYE_PALETTE.primary)
  );
  const secondaryHex = normalizeHexNumber(
    dye.secondary ?? regional?.secondary,
    normalizeHexNumber(DEFAULT_FALCONER_DYE_PALETTE.secondary)
  );
  const accentHex = normalizeHexNumber(
    dye.accent ?? dye.fabricTrim ?? regional?.accent ?? regional?.fabricTrim,
    normalizeHexNumber(DEFAULT_FALCONER_DYE_PALETTE.accent)
  );
  const metalHex = normalizeHexNumber(
    dye.metal ?? regional?.metal,
    normalizeHexNumber(DEFAULT_FALCONER_DYE_PALETTE.metal)
  );
  const leatherHex = normalizeHexNumber(
    dye.leather ?? regional?.leather,
    normalizeHexNumber(DEFAULT_FALCONER_DYE_PALETTE.leather)
  );
  const furHex = normalizeHexNumber(
    dye.fur,
    normalizeHexNumber(DEFAULT_FALCONER_DYE_PALETTE.fur)
  );
  const capFurHex = normalizeHexNumber(
    dye.capFur,
    normalizeHexNumber(DEFAULT_FALCONER_DYE_PALETTE.capFur)
  );
  const gemHex = normalizeHexNumber(
    dye.gem,
    normalizeHexNumber(DEFAULT_FALCONER_DYE_PALETTE.gem)
  );

  return Object.freeze({
    paletteSetId: setId || 'steppe_falconer_classic',
    primary: hexNumberToString(primaryHex),
    secondary: hexNumberToString(secondaryHex),
    accent: hexNumberToString(accentHex),
    metal: hexNumberToString(metalHex),
    leather: hexNumberToString(leatherHex),
    fur: hexNumberToString(furHex),
    capFur: hexNumberToString(capFurHex),
    gem: hexNumberToString(gemHex),
    hex: Object.freeze({
      primary: primaryHex,
      primaryLit: scaleLinearHex(primaryHex, 1.45),
      primaryDark: scaleLinearHex(primaryHex, 0.52),
      secondary: secondaryHex,
      secondaryDeep: scaleLinearHex(secondaryHex, 0.56),
      accent: accentHex,
      accentShade: scaleLinearHex(accentHex, 0.78),
      metal: metalHex,
      leather: leatherHex,
      leatherSole: scaleLinearHex(leatherHex, 0.48),
      fur: furHex,
      furLight: scaleLinearHex(furHex, 1.42),
      furDark: scaleLinearHex(furHex, 0.52),
      capFur: capFurHex,
      capFurTip: scaleLinearHex(capFurHex, 1.58),
      capFurDark: scaleLinearHex(capFurHex, 0.50),
      gem: gemHex,
      bowMaple: 0x9c6b3b,
      fletchIvory: 0xf0e8d8,
      fletchGold: 0xd69a38,
    }),
  });
}

function makeFalconerPainters(dye, vs) {
  const h = dye.hex;
  const clothScale = (0.018 / vs) * 2.0;
  return {
    chestLeather: makeScaledPaint('timber', h.primary, vs, { blendBase: 0.44, scale: clothScale }),
    chestLit: makeScaledPaint('timber', h.primaryLit, vs, { blendBase: 0.44, scale: clothScale }),
    chestDark: makeScaledPaint('timber', h.primaryDark, vs, { blendBase: 0.46, scale: clothScale }),
    espressoLth: makeScaledPaint('timber', h.leather, vs, { blendBase: 0.46, scale: clothScale }),
    soleLth: makeScaledPaint('timber', h.leatherSole, vs, { blendBase: 0.60, scale: clothScale }),
    linenCream: makeScaledPaint('silk', h.accent, vs, { blendBase: 0.56, scale: clothScale }),
    linenShade: makeScaledPaint('silk', h.accentShade, vs, { blendBase: 0.54, scale: clothScale }),
    capeBurgundy: makeScaledPaint('silk', h.secondary, vs, { blendBase: 0.45, scale: clothScale }),
    capeDeep: makeScaledPaint('silk', h.secondaryDeep, vs, { blendBase: 0.46, scale: clothScale }),
    capeGoldTrim: makeScaledPaint('metal', h.metal, vs, { blendBase: 0.34, scale: clothScale }),
    wolfFurLight: makeScaledPaint('fur', h.furLight, vs, { blendBase: 0.36, scale: clothScale }),
    wolfFurBase: makeScaledPaint('fur', h.fur, vs, { blendBase: 0.38, scale: clothScale }),
    wolfFurDark: makeScaledPaint('fur', h.furDark, vs, { blendBase: 0.40, scale: clothScale }),
    capFurBase: makeScaledPaint('fur', h.capFur, vs, { blendBase: 0.38, scale: clothScale }),
    capFurTip: makeScaledPaint('fur', h.capFurTip, vs, { blendBase: 0.38, scale: clothScale }),
    capFurDark: makeScaledPaint('fur', h.capFurDark, vs, { blendBase: 0.40, scale: clothScale }),
    brass: makeScaledPaint('metal', h.metal, vs, { blendBase: 0.26 }),
    bowMaple: makeScaledPaint('timber', h.bowMaple, vs, { blendBase: 0.44 }),
    fletchIvory: makeScaledPaint('fur', h.fletchIvory, vs, { blendBase: 0.55 }),
    fletchGold: makeScaledPaint('fur', h.fletchGold, vs, { blendBase: 0.46 }),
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
  const dye = options.resolvedDye || resolveFalconerDyePalette(options);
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
// PIECE 1: steppe_falconer_brigandine_b (L3 Lamellar & Quilted Scout Cuirass + Shoulder Guard)
// ============================================================================

/**
 * Sculpts `steppe_falconer_brigandine_b` (L3 upper_outfit) with riveted lamellar chest plates,
 * laced linen V-neck, articulated lamellar shoulder guard, and bloused upper-arm linen sleeves.
 */
export function sculptFalconerBrigandine(brush, options = {}) {
  const { bodyProfile, landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const s = bodyProfile.scales;
  const p = makeFalconerPainters(dye, vs);
  const limbRadScale = clamp(0.60 + 0.40 * s.muscle, 0.72, 1.32);
  const fillInnerSeam = Boolean(options.fillInnerSeam);

  const vestBotY = lm.pelvisY + 0.045 * s.torsoY;
  const vestTopY = lm.clavicleY - 0.022 * s.torsoY;
  const vNeckStartY = lm.chestPeakY - 0.035 * s.torsoY;

  // 1. Riveted ochre/chestnut lamellar cuirass hugging torso S-curve at L3
  brush.loftYM(
    vestBotY,
    vestTopY,
    (yM) => {
      const prof = sampleTorsoProfile(yM, bodyProfile);
      if (!prof) return null;
      const plateStep = ((Math.round((yM - vestBotY) * 100) % 8) < 2) ? 0.004 : 0;
      const cl = 0.021 + plateStep;
      return [prof.cx, prof.cz, prof.rx + cl, prof.rzF + cl, prof.rzB + cl, prof.expF, prof.expB];
    },
    (gx, gy, gz, wx, wy, wz) => {
      // Crisp laced cream-linen V-neck opening at upper chest
      if (wz > 0.035 * s.depthZ && wy >= vNeckStartY) {
        const halfV = ((wy - vNeckStartY) / Math.max(0.02, vestTopY - vNeckStartY)) * 0.068 * s.shoulderX;
        if (Math.abs(wx) <= halfV) {
          if (Math.abs(wx) < halfV - 0.010 && Math.abs(((wy - vNeckStartY) * 100) % 3.4 - 1.7) < 0.45) {
            return p.chestDark(gx, gy, gz);
          }
          return p.linenCream(gx, gy, gz);
        }
        if (Math.abs(wx) <= halfV + 0.014) return p.chestDark(gx, gy, gz);
      }
      // Horizontal overlapping riveted lamellar plate bands
      const bandPhase = Math.round((wy - vestBotY) * 100) % 8;
      if (bandPhase === 0) return p.chestDark(gx, gy, gz);
      if (bandPhase === 1) return p.chestLit(gx, gy, gz);
      if (bandPhase === 4 && (Math.abs(gx) % 5 === 2) && Math.abs(wx) < 0.175 * s.shoulderX) {
        return p.brass(gx, gy, gz);
      }
      if (wz > 0.055 * s.depthZ && wy < vNeckStartY && Math.abs(wx) < 0.018) return p.chestDark(gx, gy, gz);
      return p.chestLeather(gx, gy, gz);
    },
    'tanned_leather',
    (_gx, _gy, _gz, _wx, wy, _wz, _nx, _nz, _t, d) => {
      if (!fillInnerSeam && wy > vestBotY + 0.016 && wy < vestTopY - 0.016 && d < 0.72) return false;
      return true;
    }
  );

  // 2. Reinforced shoulder straps & right-side forged brass strap buckle seated on superellipse surface
  for (const sgn of [-1, 1]) {
    const profTop = sampleTorsoProfile(clamp(vestTopY - 0.01, lm.crotchY + 0.02, lm.clavicleY - 0.01), bodyProfile);
    const sx = sgn * 0.106 * s.shoulderX;
    const fz = profTop ? surfaceZAt(profTop, sx, 0.018, 1) : 0.085 * s.depthZ;
    const bz = profTop ? surfaceZAt(profTop, sx, 0.018, -1) : -0.085 * s.depthZ;
    brush.capsuleM(
      [sx, vestTopY - 0.020 * s.torsoY, fz],
      [sgn * 0.124 * s.shoulderX, vestTopY - 0.008 * s.torsoY, bz],
      0.022,
      0.022,
      p.chestDark,
      'tanned_leather'
    );
  }
  const buckleY = vestTopY - 0.044 * s.torsoY;
  const profBuckle = sampleTorsoProfile(clamp(buckleY, lm.crotchY + 0.02, lm.clavicleY - 0.01), bodyProfile);
  const buckleX = 0.104 * s.shoulderX;
  const buckleZ = profBuckle ? surfaceZAt(profBuckle, buckleX, 0.021, 1) : 0.122 * s.depthZ;
  brush.boxM(
    buckleX - 0.013,
    buckleY - 0.013,
    buckleZ - 0.010,
    buckleX + 0.013,
    buckleY + 0.013,
    buckleZ + 0.010,
    p.brass,
    'brass_metal'
  );

  // 3. Bloused cream-linen upper-arm sleeves + articulated lamellar leather shoulder guards
  for (const sgn of [-1, 1]) {
    const sh = [sgn * lm.arm.shoulder[0], lm.arm.shoulder[1], lm.arm.shoulder[2]];
    const el = [sgn * lm.arm.elbow[0], lm.arm.elbow[1], lm.arm.elbow[2]];
    const wr = [sgn * lm.arm.wrist[0], lm.arm.wrist[1], lm.arm.wrist[2]];
    const gatherPt = [
      el[0] + (wr[0] - el[0]) * 0.12,
      el[1] + (wr[1] - el[1]) * 0.12,
      el[2] + (wr[2] - el[2]) * 0.12,
    ];
    const shBridge = [sh[0] - sgn * 0.028 * s.shoulderX, sh[1] - 0.002 * s.torsoY, sh[2]];

    brush.capsuleM(shBridge, sh, 0.052 * limbRadScale, 0.055 * limbRadScale, p.linenCream, 'linen_cloth');
    brush.capsuleM(
      sh,
      el,
      0.055 * limbRadScale,
      0.050 * limbRadScale,
      (gx, gy, gz) => ((gy % 4 === 0) ? p.linenShade(gx, gy, gz) : p.linenCream(gx, gy, gz)),
      'linen_cloth'
    );
    // Rolled linen elbow gather above L3 gauntlets
    brush.ellipsoidM(gatherPt[0], gatherPt[1] + 0.014, gatherPt[2], 0.053 * limbRadScale, 0.016, 0.053 * limbRadScale, p.linenCream, 'linen_cloth');

    // Articulated 2-tier lamellar leather pauldron cap on shoulder (stronger armored right draw-side!)
    const capR = (sgn > 0 ? 0.064 : 0.058) * limbRadScale;
    brush.ellipsoidM(
      sh[0] - sgn * 0.006,
      sh[1] + 0.010 * s.torsoY,
      sh[2],
      capR,
      0.042 * limbRadScale,
      capR * 1.04,
      (gx, gy, gz, _wx, wy) => {
        const tier = Math.round((wy - sh[1]) * 100) % 4;
        if (tier === 0) return p.espressoLth(gx, gy, gz);
        if (tier === 2 && Math.abs(gz) < 2) return p.brass(gx, gy, gz);
        return p.chestLeather(gx, gy, gz);
      },
      'tanned_leather',
      2.15,
      (_gx, _gy, _gz, _wx, wy) => wy >= sh[1] - 0.024 * s.torsoY
    );
  }

  return STEPPE_FALCONER_PIECES.steppe_falconer_brigandine_b;
}

// ============================================================================
// PIECE 2: steppe_falconer_cloak_b (L4 Fur-Mantled Asymmetric Wind Cloak + XPBD)
// ============================================================================

/**
 * Sculpts `steppe_falconer_cloak_b` (L4 cloak_backpiece, G-OPT13 with 16-field XPBD clothParts).
 * Single 26-connected asymmetric left-shoulder wolf-fur shawl + brass falcon clasp + wind cloak.
 */
export function sculptFalconerCloak(brush, options = {}) {
  const { bodyProfile, landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const s = bodyProfile.scales;
  const p = makeFalconerPainters(dye, vs);

  const shawlY = lm.clavicleY - 0.048 * s.torsoY;
  const profUpper = sampleTorsoProfile(clamp(shawlY, lm.crotchY + 0.02, lm.clavicleY - 0.01), bodyProfile);
  const fzRef = profUpper ? profUpper.cz + profUpper.rzF + 0.032 : 0.140 * s.depthZ;
  const bzRef = profUpper ? profUpper.cz - profUpper.rzB - 0.032 : -0.140 * s.depthZ;

  // 1. Snugly draped ivory-taupe wolf-fur turnover shawl hugging trapezius & left shoulder (-X)
  brush.polyCapsuleM([
    { x: -0.098 * s.shoulderX, y: shawlY - 0.044 * s.torsoY, z: fzRef, r: 0.028 },
    { x: -0.172 * s.shoulderX, y: shawlY - 0.012 * s.torsoY, z: 0.078 * s.depthZ, r: 0.036 },
    { x: -0.228 * s.shoulderX, y: shawlY - 0.008 * s.torsoY, z: -0.014 * s.depthZ, r: 0.042 },
    { x: -0.180 * s.shoulderX, y: shawlY + 0.006 * s.torsoY, z: bzRef + 0.020, r: 0.040 },
    { x: -0.065 * s.shoulderX, y: shawlY + 0.016 * s.torsoY, z: bzRef - 0.008, r: 0.038 },
    { x: 0.056 * s.shoulderX, y: shawlY + 0.006 * s.torsoY, z: bzRef - 0.004, r: 0.034 },
    { x: 0.132 * s.shoulderX, y: shawlY - 0.016 * s.torsoY, z: bzRef + 0.022, r: 0.028 },
  ], (gx, gy, gz, wx, wy) => {
    const tuft = Math.sin(wx * 75 + gy * 0.9 + gz * 0.7);
    if (wy < shawlY - 0.032 * s.torsoY) return p.wolfFurDark(gx, gy, gz);
    return tuft > 0.25 ? p.wolfFurLight(gx, gy, gz) : p.wolfFurBase(gx, gy, gz);
  }, 'fur');

  // 2. Forged brass falcon-crest cloak clasp + crimson cabochon + conformal draped chest chain
  const claspX = -0.096 * s.shoulderX;
  const claspY = shawlY - 0.038 * s.torsoY;
  const profClasp = sampleTorsoProfile(clamp(claspY, lm.crotchY + 0.02, lm.clavicleY - 0.01), bodyProfile);
  const claspZ = profClasp ? surfaceZAt(profClasp, claspX, 0.027, 1) : fzRef;
  brush.ellipsoidM(claspX, claspY, claspZ + 0.004, 0.026, 0.026, 0.012, p.brass, 'brass_metal', 2.2);
  brush.ellipsoidM(claspX, claspY, claspZ + 0.011, 0.012, 0.012, 0.007, p.gemHex, 'glaze_gem');

  const chainPts = [];
  for (let i = 0; i <= 14; i += 1) {
    const u = i / 14;
    const cx = (-0.090 + u * 0.214) * s.shoulderX;
    const cy = claspY - Math.sin(u * Math.PI) * 0.024 * s.torsoY;
    const tp = sampleTorsoProfile(clamp(cy, lm.crotchY + 0.02, lm.clavicleY - 0.01), bodyProfile);
    const cz = tp ? surfaceZAt(tp, cx, 0.027, 1) : fzRef;
    chainPts.push({ x: cx, y: cy, z: cz, r: 0.009 });
  }
  // Anchor right end of chain continuously over right trapezius back to the fur shawl so 100% 1-component!
  const chainEnd = chainPts[chainPts.length - 1];
  chainPts.push(
    { x: 0.130 * s.shoulderX, y: shawlY + 0.004 * s.torsoY, z: 0.020 * s.depthZ, r: 0.010 },
    { x: 0.132 * s.shoulderX, y: shawlY - 0.016 * s.torsoY, z: bzRef + 0.022, r: 0.012 }
  );
  void chainEnd;
  brush.polyCapsuleM(chainPts, p.brass, 'brass_metal');

  // 3. Sculpted asymmetric burgundy wind-cloak cascading smoothly over left shoulder & left back
  const capeTopY = shawlY - 0.008 * s.torsoY;
  const capeDropBase = (capeTopY - (lm.kneeY + 0.10 * s.legY));

  brush.drapeSurfaceM(
    36,
    46,
    (u, v) => {
      const angle = -0.10 + u * 1.75;
      const radX = (0.242 + v * 0.062) * s.shoulderX;
      const radZ = (0.158 + v * 0.092) * s.depthZ;
      const fold = Math.sin(u * Math.PI * 4.5 + v * 1.2) * 0.015 * (0.25 + 0.75 * v);
      const px = -0.036 * s.shoulderX - Math.cos(angle) * radX * (0.85 + 0.18 * v);
      const pz = -0.032 * s.depthZ - Math.sin(angle) * radZ - v * v * 0.068 * s.depthZ + fold;
      const dropLen = capeDropBase * (1.0 - Math.pow(Math.max(0, u - 0.35), 1.4) * 0.44);
      const py = capeTopY - v * dropLen;
      return [px, py, pz];
    },
    0.022,
    (u, v, gx, gy, gz) => {
      if (v > 0.92 || u < 0.04 || u > 0.96) return p.capeGoldTrim(gx, gy, gz);
      if (v > 0.86 && Math.round(u * 20) % 2 === 0) return p.wolfFurLight(gx, gy, gz);
      const foldTone = Math.sin(u * Math.PI * 4.5 + v * 1.2);
      return foldTone < -0.35 ? p.capeDeep(gx, gy, gz) : p.capeBurgundy(gx, gy, gz);
    },
    'woven_cloth'
  );

  return STEPPE_FALCONER_PIECES.steppe_falconer_cloak_b;
}

// ============================================================================
// PIECE 3: steppe_falconer_gauntlet_b (L3 Reinforced Left Perch-Gauntlet + Right Archer Bracer)
// ============================================================================

/**
 * Sculpts `steppe_falconer_gauntlet_b` (L3 gloves/bracers, balanced L/R asymmetric functional pair).
 */
export function sculptFalconerGauntlet(brush, options = {}) {
  const { bodyProfile, landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const s = bodyProfile.scales;
  const p = makeFalconerPainters(dye, vs);
  const limbRadScale = clamp(0.60 + 0.40 * s.muscle, 0.72, 1.32);
  const fillInnerSeam = Boolean(options.fillInnerSeam);

  for (const sgn of [-1, 1]) {
    const isFalconArm = sgn < 0;
    const el = [sgn * lm.arm.elbow[0], lm.arm.elbow[1], lm.arm.elbow[2]];
    const wr = [sgn * lm.arm.wrist[0], lm.arm.wrist[1], lm.arm.wrist[2]];
    const lerpArm = (f) => [
      el[0] + (wr[0] - el[0]) * f,
      el[1] + (wr[1] - el[1]) * f,
      el[2] + (wr[2] - el[2]) * f,
    ];

    const startFrac = isFalconArm ? 0.14 : 0.24;
    const brTop = lerpArm(startFrac);
    const brR0 = (isFalconArm ? 0.055 : 0.048) * limbRadScale;
    const brR1 = (isFalconArm ? 0.047 : 0.041) * limbRadScale;

    // Hollow armored forearm sleeve
    brush.capsuleM(
      brTop,
      wr,
      brR0,
      brR1,
      (gx, gy, gz, _wx, wy) => {
        const band = Math.abs(Math.round(wy / vs)) % 6;
        if (band === 0) return p.espressoLth(gx, gy, gz);
        return isFalconArm ? p.chestDark(gx, gy, gz) : p.chestLeather(gx, gy, gz);
      },
      'tanned_leather',
      {
        filterFn: fillInnerSeam ? undefined : (_gx, _gy, _gz, _wx, _wy, _wz, _t, d) => d >= 0.44,
      }
    );

    // Extra flared perch-cuff lip & claw-guard dorsal ridge on LEFT falconer arm (-X)
    if (isFalconArm) {
      const cuffMid = lerpArm(0.24);
      brush.capsuleM(brTop, cuffMid, brR0 + 0.008, brR0 + 0.003, p.espressoLth, 'tanned_leather', {
        filterFn: fillInnerSeam ? undefined : (_gx, _gy, _gz, _wx, _wy, _wz, _t, d) => d >= 0.56,
      });
      const ridgeA = lerpArm(0.32);
      const ridgeB = lerpArm(0.88);
      brush.capsuleM(
        [ridgeA[0] - 0.044 * limbRadScale, ridgeA[1], ridgeA[2] + 0.010],
        [ridgeB[0] - 0.038 * limbRadScale, ridgeB[1], ridgeB[2] + 0.010],
        0.014 * limbRadScale,
        0.012 * limbRadScale,
        p.espressoLth,
        'tanned_leather'
      );
    }

    // Twin forged brass strap buckles seated solidly into forearm wall
    for (const frac of [0.36, 0.72]) {
      const pt = lerpArm(frac);
      brush.ellipsoidM(pt[0] + sgn * (brR1 + 0.002), pt[1], pt[2] + 0.006, 0.009, 0.009, 0.011, p.brass, 'brass_metal');
    }

    // Conformal half-finger riding palm guard (exposes all 5 bare sculpted fingers cleanly!)
    const handS = clamp(s.armLength, 0.65, 1.25);
    const palmMid = [wr[0] - sgn * 0.002 * handS, wr[1] - 0.028 * handS, wr[2] + 0.008 * handS];
    brush.capsuleM(wr, palmMid, brR1 * 0.82, 0.032 * handS, p.espressoLth, 'tanned_leather', {
      scaleX: 0.72,
      scaleZ: 1.24,
    });
    brush.ellipsoidM(palmMid[0] + sgn * 0.017 * handS, palmMid[1] - 0.010 * handS, palmMid[2] + 0.004, 0.007, 0.007, 0.024 * handS, p.brass, 'brass_metal');
  }

  return STEPPE_FALCONER_PIECES.steppe_falconer_gauntlet_b;
}

// ============================================================================
// PIECE 4: steppe_falconer_headband_b (L2 Braided Leather & Bronze Circlet / Hawk Plume)
// ============================================================================

/**
 * Sculpts `steppe_falconer_headband_b` (L2 headwear_hat).
 * Supports BOTH:
 *   - Default (`headwearMode !== 'fur_cap'`): Open-crown braided leather & sable-fur brow circlet
 *     with forged brass sun-falcon forehead medallion & sweeping hawk-feather plume (`hair.default` coexistence!).
 *   - Optional `headwearMode === 'fur_cap'`: Prototype 6-panel carved leather dome + sable fur brow cuff +
 *     ear-flaps (`hair.under_hat` coexistence!).
 */
export function sculptFalconerHeadband(brush, options = {}) {
  const { landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const p = makeFalconerPainters(dye, vs);
  const fillInnerSeam = Boolean(options.fillInnerSeam);

  const chinY = lm.chinY;
  const headH = Math.max(0.18, lm.headCrownY - chinY);
  const sXZ = Math.max(0.75, lm.faceFrontZ / 0.100);
  const yAt = (t) => chinY + t * headH;

  const isWinterFurCap = options.headwearMode === 'fur_cap';

  if (isWinterFurCap) {
    // Approved prototype Plan B 6-panel carved leather dome + dark sable fur brow cuff (strictly hollow!)
    const brimBotY = yAt(0.708);
    const brimTopY = yAt(1.033);
    const domeBotY = yAt(0.966);
    const domeTopY = yAt(1.425);

    brush.loftYM(
      brimBotY,
      brimTopY,
      (_yM, t) => {
        const puff = Math.sin(t * Math.PI) * 0.015 * sXZ;
        return [0, (-0.010 - t * 0.005) * sXZ, 0.125 * sXZ + puff, 0.121 * sXZ + puff * 0.8, 0.131 * sXZ + puff, 2.3, 2.1];
      },
      (gx, gy, gz, wx, wy) => {
        const tuft = Math.sin(wx * 88 + gy * 0.9 - gz * 0.6);
        if (wy < brimBotY + 0.014) return p.capFurDark(gx, gy, gz);
        return tuft > 0.32 ? p.capFurTip(gx, gy, gz) : p.capFurBase(gx, gy, gz);
      },
      'fur',
      (_gx, _gy, _gz, _wx, _wy, _wz, _nx, _nz, _t, d) => d >= 0.62
    );
    for (const sgn of [-1, 1]) {
      brush.capsuleM(
        [sgn * 0.115 * sXZ, yAt(0.738), -0.012 * sXZ],
        [sgn * 0.119 * sXZ, yAt(0.458), -0.020 * sXZ],
        0.022 * sXZ,
        0.016 * sXZ,
        p.capFurBase,
        'fur',
        { scaleX: 0.72, scaleZ: 1.35 }
      );
      brush.capsuleM(
        [sgn * 0.122 * sXZ, yAt(0.725), -0.012 * sXZ],
        [sgn * 0.125 * sXZ, yAt(0.488), -0.020 * sXZ],
        0.014 * sXZ,
        0.011 * sXZ,
        p.chestLeather,
        'tanned_leather',
        { scaleX: 0.60, scaleZ: 1.10 }
      );
    }
    brush.loftYM(
      domeBotY,
      domeTopY,
      (_yM, t) => {
        const dome = Math.pow(Math.max(0.03, 1 - t * t), 0.58);
        return [0, (-0.015 - t * 0.004) * sXZ, 0.113 * sXZ * dome, 0.117 * sXZ * dome, 0.121 * sXZ * dome, 2.15, 2.1];
      },
      (gx, gy, gz, wx, wy, wz) => {
        if (wy < domeBotY + 0.014) return p.brass(gx, gy, gz);
        const ang = Math.atan2(wx, wz + 0.015 * sXZ);
        return Math.abs(Math.sin(ang * 3)) < 0.09 ? p.espressoLth(gx, gy, gz) : p.chestLeather(gx, gy, gz);
      },
      'tanned_leather',
      (_gx, _gy, _gz, _wx, _wy, _wz, _nx, _nz, t, d) => (fillInnerSeam ? true : !(t < 0.76 && d < 0.64))
    );
    brush.ellipsoidM(0, domeTopY + 0.006, -0.018 * sXZ, 0.018 * sXZ, 0.013, 0.018 * sXZ, p.brass, 'brass_metal');
    brush.ellipsoidM(0, yAt(0.892), 0.125 * sXZ, 0.026 * sXZ, 0.024, 0.010, p.brass, 'brass_metal', 2.4);
    brush.ellipsoidM(0, yAt(0.892), 0.132 * sXZ, 0.011 * sXZ, 0.011, 0.006, p.gemHex, 'glaze_gem');
    return STEPPE_FALCONER_PIECES.steppe_falconer_headband_b;
  }

  // Default: Braided Chestnut Leather & Bronze Brow Circlet + Forged Sun-Falcon Crest + Hawk-Feather Plume
  // Open crown lets full windswept hairstyle (`hair.default`) flow freely above the brow band!
  const bandBotY = yAt(0.700); // ~1.666m on standard (cleanly above brows!)
  const bandTopY = yAt(0.950); // ~1.726m (0.060m tall sculpted circlet)
  const bandMidY = (bandBotY + bandTopY) * 0.5;

  brush.loftYM(
    bandBotY,
    bandTopY,
    (_yM, t) => {
      const braidWave = Math.sin(t * Math.PI) * 0.008 * sXZ;
      const rx = 0.124 * sXZ + braidWave;
      const rzF = 0.120 * sXZ + braidWave * 0.85;
      const rzB = 0.130 * sXZ + braidWave;
      const cz = (-0.010 - t * 0.004) * sXZ;
      return [0, cz, rx, rzF, rzB, 2.28, 2.12];
    },
    (gx, gy, gz, wx, wy) => {
      // Sable-fur upper/lower trim edges framing braided leather & bronze-studded band
      if (wy < bandBotY + 0.010 || wy > bandTopY - 0.010) {
        return ((gx + gz) & 2) === 0 ? p.capFurTip(gx, gy, gz) : p.capFurBase(gx, gy, gz);
      }
      const braid = Math.sin(wx * 95 + gy * 1.4 + gz * 0.9);
      if (Math.abs(wy - bandMidY) < 0.008 && Math.abs(gx + gz) % 4 === 0) return p.brass(gx, gy, gz);
      return braid > 0.2 ? p.chestLit(gx, gy, gz) : (braid < -0.35 ? p.espressoLth(gx, gy, gz) : p.chestLeather(gx, gy, gz));
    },
    'tanned_leather',
    (_gx, _gy, _gz, _wx, _wy, _wz, _nx, _nz, _t, d) => d >= 0.72
  );

  // Forged Bronze Sun-Falcon Forehead Medallion + Crimson Cabochon centered on brow band
  brush.ellipsoidM(0, bandMidY + 0.004, 0.122 * sXZ, 0.028 * sXZ, 0.025, 0.011, p.brass, 'brass_metal', 2.4);
  brush.ellipsoidM(0, bandMidY + 0.004, 0.130 * sXZ, 0.011 * sXZ, 0.011, 0.007, p.gemHex, 'glaze_gem');
  // Subtle curved bronze brow wings flanking forehead medallion
  for (const sgn of [-1, 1]) {
    brush.capsuleM(
      [sgn * 0.022 * sXZ, bandMidY + 0.006, 0.120 * sXZ],
      [sgn * 0.072 * sXZ, bandMidY + 0.014, 0.106 * sXZ],
      0.008,
      0.0065,
      p.brass,
      'brass_metal'
    );
  }

  // Sculpted two-tone sweeping steppe hawk-feather plume anchored solidly at left temple bronze clasp (-X)
  const claspX = -0.118 * sXZ;
  const claspZ = 0.018 * sXZ;
  brush.ellipsoidM(claspX, bandMidY + 0.006, claspZ, 0.014, 0.016, 0.014, p.brass, 'brass_metal');
  brush.polyCapsuleM([
    { x: claspX - 0.004, y: bandMidY + 0.012, z: claspZ, r: 0.013 },
    { x: claspX - 0.022 * sXZ, y: bandTopY + 0.036, z: claspZ - 0.036 * sXZ, r: 0.015 },
    { x: claspX - 0.028 * sXZ, y: bandTopY + 0.078, z: claspZ - 0.076 * sXZ, r: 0.014 },
    { x: claspX - 0.020 * sXZ, y: bandTopY + 0.104, z: claspZ - 0.118 * sXZ, r: 0.009 },
  ], (gx, gy, gz, _wx, wy) => (
    wy > bandTopY + 0.068 ? p.capFurDark(gx, gy, gz) : (wy > bandTopY + 0.032 ? p.fletchIvory(gx, gy, gz) : p.fletchGold(gx, gy, gz))
  ), 'fur', { scaleX: 0.68, scaleZ: 1.38 });

  // Secondary shorter ochre accent feather nestled alongside primary plume
  brush.polyCapsuleM([
    { x: claspX - 0.002, y: bandMidY + 0.010, z: claspZ - 0.008, r: 0.011 },
    { x: claspX - 0.014 * sXZ, y: bandTopY + 0.028, z: claspZ - 0.048 * sXZ, r: 0.012 },
    { x: claspX - 0.012 * sXZ, y: bandTopY + 0.056, z: claspZ - 0.088 * sXZ, r: 0.008 },
  ], p.fletchGold, 'fur', { scaleX: 0.65, scaleZ: 1.30 });

  return STEPPE_FALCONER_PIECES.steppe_falconer_headband_b;
}

// ============================================================================
// PIECE 5: steppe_falconer_boots_b (L2 Strapped Lamellar Greave Riding Boots)
// ============================================================================

/**
 * Sculpts `steppe_falconer_boots_b` (L2 footwear_shoes, knee-high lamellar greave riding boots).
 * Distinct armored silhouette from Plan A boots (tall knee-cop shield + twin buckled straps + heel lug).
 */
export function sculptFalconerBoots(brush, options = {}) {
  const { bodyProfile, landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const s = bodyProfile.scales;
  const p = makeFalconerPainters(dye, vs);
  const legGirthScale = clamp(0.55 + 0.45 * s.hipX, 0.72, 1.32);
  const fillInnerSeam = Boolean(options.fillInnerSeam);

  const bootHeightY = lm.kneeY - 0.012 * s.legY; // ~0.46m knee-high armored greave boots
  const soleTopY = Math.max(0.022, 0.028 * s.legY);
  const vampTopY = lm.ankleY + 0.010 * s.legY;

  for (const sgn of [-1, 1]) {
    const kneeX = sgn * lm.leg.knee[0];
    const ankleX = sgn * lm.leg.ankle[0];

    // 1. Rugged stirrup-notched sole & heel block grounded strictly at y = 0
    brush.loftYM(
      0.0,
      soleTopY,
      (_yM, t) => [
        ankleX,
        0.042 * s.depthZ,
        (0.051 - t * 0.002) * legGirthScale,
        0.128 * s.depthZ,
        0.118 * s.depthZ,
        2.4,
        2.2,
      ],
      p.soleLth,
      'tanned_leather'
    );

    // 2. Reinforced two-tone leather vamp & instep
    brush.loftYM(
      soleTopY - 0.002,
      vampTopY,
      (_yM, t) => {
        const u = smoothstep(0, 1, t);
        const rx = (0.053 - u * 0.006) * legGirthScale;
        const rzF = (0.126 - u * 0.072) * s.depthZ;
        const rzB = (0.092 - u * 0.036) * s.depthZ;
        const cz = (0.035 - u * 0.045) * s.depthZ;
        return [ankleX, cz, rx, rzF, rzB, 2.35, 2.15];
      },
      (gx, gy, gz, _wx, wy) => (wy < soleTopY + 0.012 ? p.soleLth(gx, gy, gz) : p.espressoLth(gx, gy, gz)),
      'tanned_leather'
    );

    // 3. Armored combat toe cap with subtle upturned steppe riding tip
    brush.polyCapsuleM([
      { x: ankleX, y: 0.032 * s.legY, z: 0.136 * s.depthZ, r: 0.029 * legGirthScale },
      { x: ankleX, y: 0.038 * s.legY, z: 0.164 * s.depthZ, r: 0.020 * legGirthScale },
      { x: ankleX, y: 0.048 * s.legY, z: 0.176 * s.depthZ, r: 0.012 * legGirthScale },
    ], p.espressoLth, 'tanned_leather', { scaleX: 1.15, scaleZ: 0.95 });

    // 4. Hollow tall knee-high two-tone riding shaft + front laminated shin-greave ridge!
    brush.loftYM(
      lm.ankleY,
      bootHeightY,
      (yM, t) => {
        const legT = clamp((yM - lm.ankleY) / Math.max(0.05, lm.kneeY - lm.ankleY), 0, 1);
        const cx = ankleX + (kneeX - ankleX) * legT;
        const calf = Math.sin(clamp((legT - 0.12) / 0.82, 0, 1) * Math.PI);
        const greavePlate = t > 0.25 ? 0.009 : 0;
        const rx = (0.047 + legT * 0.018 + calf * 0.011) * legGirthScale;
        const rzF = (0.049 + legT * 0.018 + calf * 0.005 + greavePlate) * s.depthZ;
        const rzB = (0.049 + legT * 0.015 + calf * 0.027) * s.depthZ;
        const cz = (-0.015 + legT * 0.022 - calf * 0.012) * s.depthZ;
        return [cx, cz, rx, rzF, rzB, 2.25, 2.1];
      },
      (gx, gy, gz, _wx, wy, wz) => {
        if (wy >= bootHeightY - 0.030) {
          if (Math.abs(wy - (bootHeightY - 0.015)) < 0.006 && Math.abs(gx + gz) % 3 === 0) return p.brass(gx, gy, gz);
          return p.chestDark(gx, gy, gz);
        }
        if (wy < lm.ankleY + 0.115 * s.legY) return p.espressoLth(gx, gy, gz);
        // Horizontal laminated shin-greave rivets on front face
        const row = Math.round(wy / vs) % 5;
        if (wz > 0.038 * s.depthZ && row === 0) return p.espressoLth(gx, gy, gz);
        if (wz > 0.042 * s.depthZ && row === 2 && Math.abs(gx) % 3 === 0) return p.brass(gx, gy, gz);
        return p.chestLeather(gx, gy, gz);
      },
      'tanned_leather',
      (_gx, _gy, _gz, _wx, wy, _wz, _nx, _nz, _t, d) => {
        if (!fillInnerSeam && wy > vampTopY + 0.015 && d < 0.56) return false;
        return true;
      }
    );

    // 5. Sculpted forward patella knee-cop shield rising cleanly at top front of greave
    brush.ellipsoidM(
      kneeX,
      bootHeightY + 0.010 * s.legY,
      0.062 * s.depthZ,
      0.044 * legGirthScale,
      0.032 * s.legY,
      0.020 * s.depthZ,
      p.chestDark,
      'tanned_leather',
      2.3
    );
    brush.ellipsoidM(kneeX, bootHeightY + 0.010 * s.legY, 0.078 * s.depthZ, 0.010, 0.010, 0.008, p.brass, 'brass_metal');

    // 6. Twin dark leather cinch straps & forged brass side buckles
    for (const frac of [0.34, 0.68]) {
      const sy = lm.ankleY + (bootHeightY - lm.ankleY) * frac;
      const legT = clamp((sy - lm.ankleY) / Math.max(0.05, lm.kneeY - lm.ankleY), 0, 1);
      const cx = ankleX + (kneeX - ankleX) * legT;
      const calf = Math.sin(clamp((legT - 0.12) / 0.82, 0, 1) * Math.PI);
      const cz = (-0.015 + legT * 0.022 - calf * 0.012) * s.depthZ;
      const rx = (0.054 + legT * 0.018 + calf * 0.011) * legGirthScale;
      const rz = (0.058 + legT * 0.018 + calf * 0.016) * s.depthZ;
      brush.loftYM(
        sy - 0.009,
        sy + 0.009,
        () => [cx, cz, rx, rz, rz + 0.004, 2.2, 2.1],
        p.espressoLth,
        'tanned_leather',
        (_gx, _gy, _gz, _wx, _wy, _wz, _nx, _nz, _t, d) => (fillInnerSeam ? true : d >= 0.72)
      );
      brush.ellipsoidM(cx + sgn * (rx + 0.003), sy, cz + 0.008, 0.010, 0.013, 0.014, p.brass, 'brass_metal');
    }
  }

  return STEPPE_FALCONER_PIECES.steppe_falconer_boots_b;
}

// ============================================================================
// PIECE 6: steppe_falconer_belt_b (L3 Scout Quiver / Falcon-Lure Harness Belt + Tassets)
// ============================================================================

/**
 * Sculpts `steppe_falconer_belt_b` (L3 waist_ornament): heavy studded leather belt, rectangular
 * forged brass buckle, 4 articulated riveted lamellar thigh tassets, right-hip scout quiver + 5 arrows,
 * and left-hip braided falcon-lure harness pouch. Single 26-connected volume (`=== 1`).
 */
export function sculptFalconerBelt(brush, options = {}) {
  const { bodyProfile, landmarks: lm, dye } = resolveFitContext(options);
  const { vs } = brush;
  const s = bodyProfile.scales;
  const p = makeFalconerPainters(dye, vs);
  const fillInnerSeam = Boolean(options.fillInnerSeam);

  const beltBotY = lm.waistY - 0.080 * s.torsoY;
  const beltTopY = lm.waistY - 0.003 * s.torsoY;
  const beltMidY = (beltBotY + beltTopY) * 0.5;
  const tassBotY = lm.crotchY - 0.115 * s.legY;
  const tassTopY = beltBotY + 0.014 * s.torsoY;

  // 1. Studded dark-leather rider belt (L3 clearance outside L2/L3 chest armor!)
  brush.loftYM(
    beltBotY,
    beltTopY,
    (yM) => {
      const prof = sampleTorsoProfile(clamp(yM, lm.crotchY + 0.01, lm.clavicleY - 0.02), bodyProfile);
      return prof ? [prof.cx, prof.cz, prof.rx + 0.036, prof.rzF + 0.036, prof.rzB + 0.036, 2.45, 2.2] : null;
    },
    (gx, gy, gz, _wx, wy) => (wy < beltBotY + 0.011 || wy > beltTopY - 0.011 ? p.espressoLth(gx, gy, gz) : p.chestDark(gx, gy, gz)),
    'tanned_leather',
    (_gx, _gy, _gz, _wx, _wy, _wz, _nx, _nz, _t, d) => (fillInnerSeam ? true : d >= 0.78)
  );

  const pW = sampleTorsoProfile(clamp(beltMidY, lm.crotchY + 0.02, lm.clavicleY - 0.02), bodyProfile);
  if (pW) {
    // 2. Hammered rectangular forged brass nomad belt buckle
    const frontZ = pW.cz + pW.rzF + 0.032;
    brush.boxM(-0.036, beltBotY, frontZ - 0.008, 0.036, beltTopY, frontZ + 0.012, p.brass, 'brass_metal');
    brush.boxM(-0.020, beltBotY + 0.014, frontZ + 0.004, 0.020, beltTopY - 0.014, frontZ + 0.015, p.espressoLth, 'tanned_leather');
    brush.boxM(-0.006, beltMidY - 0.008, frontZ + 0.008, 0.024, beltMidY + 0.008, frontZ + 0.018, p.brass, 'brass_metal');

    // 3. 4 Articulated Riveted Lamellar Thigh Tassets hanging smoothly from waist belt
    brush.loftYM(
      tassBotY,
      tassTopY,
      (_yM, t) => {
        const flare = (1 - t) * 0.032;
        return [
          0,
          -0.004 * s.depthZ,
          (0.184 + flare) * s.hipX,
          (0.128 + flare * 0.75) * s.depthZ,
          (0.146 + flare * 0.85) * s.depthZ,
          2.4,
          2.2,
        ];
      },
      (gx, gy, gz, _wx, wy) => {
        const row = Math.round((wy - tassBotY) * 100) % 6;
        if (wy < tassBotY + 0.015) return p.capeGoldTrim(gx, gy, gz);
        if (row === 0) return p.espressoLth(gx, gy, gz);
        if (row === 3 && Math.abs(gx + gz) % 4 === 0) return p.brass(gx, gy, gz);
        return p.chestLeather(gx, gy, gz);
      },
      'tanned_leather',
      (_gx, _gy, _gz, wx, wy, wz, _nx, _nz, _t, d) => {
        if (wy < tassTopY - 0.030 && d < 0.68 && (!fillInnerSeam || wy < lm.crotchY + 0.012)) return false;
        // Distinct articulated front, back, and lateral riding slits
        if (wy < tassTopY - 0.035 && Math.abs(wx) < 0.034 * s.hipX) return false;
        if (wy < tassTopY - 0.065 && Math.abs(wz) < 0.022 * s.depthZ && Math.abs(wx) > 0.14 * s.hipX) return false;
        return true;
      }
    );

    // 4. Right Hip (+X): Compact angled saddle-leather scout hip quiver + 5 fletched arrows (compact width <= 0.46m!)
    const hqTop = [pW.rx + 0.044, beltMidY - 0.020 * s.torsoY, -0.046 * s.depthZ];
    const hqMid = [pW.rx + 0.050, beltMidY - 0.155 * s.torsoY, -0.098 * s.depthZ];
    const hqBot = [pW.rx + 0.052, beltMidY - 0.275 * s.torsoY, -0.146 * s.depthZ];

    // Solid hanger mount into right belt ring
    brush.capsuleM([pW.rx + 0.018, beltMidY, -0.026 * s.depthZ], [hqTop[0], hqTop[1] - 0.008, hqTop[2]], 0.018, 0.018, p.espressoLth, 'tanned_leather');
    brush.polyCapsuleM([
      { x: hqTop[0], y: hqTop[1], z: hqTop[2], r: 0.032 },
      { x: hqMid[0], y: hqMid[1], z: hqMid[2], r: 0.029 },
      { x: hqBot[0], y: hqBot[1], z: hqBot[2], r: 0.022 },
    ], p.chestLeather, 'tanned_leather');
    brush.ellipsoidM(hqTop[0], hqTop[1], hqTop[2], 0.035, 0.013, 0.035, p.brass, 'brass_metal');
    brush.ellipsoidM(hqMid[0], hqMid[1], hqMid[2], 0.032, 0.011, 0.032, p.espressoLth, 'tanned_leather');
    brush.ellipsoidM(hqBot[0], hqBot[1], hqBot[2], 0.025, 0.013, 0.025, p.brass, 'brass_metal');

    const hdx = hqTop[0] - hqBot[0];
    const hdy = hqTop[1] - hqBot[1];
    const hdz = hqTop[2] - hqBot[2];
    const hLen = Math.hypot(hdx, hdy, hdz) || 1;
    const hux = hdx / hLen;
    const huy = hdy / hLen;
    const huz = hdz / hLen;

    const hipArrows = [
      [-0.010, 0.012, 0.145],
      [0.006, 0.014, 0.165],
      [0.012, -0.004, 0.152],
      [-0.006, -0.012, 0.138],
      [0.002, -0.002, 0.172],
    ];
    for (let i = 0; i < hipArrows.length; i += 1) {
      const [ox, oz, ext] = hipArrows[i];
      const base = [hqTop[0] + ox - hux * 0.035, hqTop[1] - huy * 0.035, hqTop[2] + oz - huz * 0.035];
      const tip = [hqTop[0] + ox + hux * ext, hqTop[1] + huy * ext, hqTop[2] + oz + huz * ext];
      brush.capsuleM(base, tip, 0.0065, 0.0065, p.bowMaple, 'wood_bow');
      const fl0 = [tip[0] - hux * 0.048, tip[1] - huy * 0.048, tip[2] - huz * 0.048];
      const fl1 = [tip[0] - hux * 0.010, tip[1] - huy * 0.010, tip[2] - huz * 0.010];
      brush.capsuleM(fl0, fl1, 0.011, 0.013, i % 2 === 0 ? p.fletchIvory : p.fletchGold, 'fur', { scaleX: 1.15, scaleZ: 0.78 });
    }

    // 5. Left Hip (-X): Falcon-Lure Harness Pouch + Brass Swivel Ring + Hanging Winged Falcon Lure
    const lureX = -(pW.rx + 0.042);
    brush.capsuleM([-(pW.rx + 0.018), beltMidY, -0.008], [lureX, beltMidY - 0.036 * s.torsoY, -0.012], 0.016, 0.018, p.espressoLth, 'tanned_leather');
    brush.ellipsoidM(lureX, beltMidY - 0.072 * s.torsoY, -0.014, 0.025, 0.044, 0.042, p.chestDark, 'tanned_leather', 2.4);
    brush.ellipsoidM(lureX - 0.018, beltMidY - 0.052 * s.torsoY, -0.014, 0.011, 0.014, 0.014, p.brass, 'brass_metal');
    // Hanging braided leather falcon lure cord & feathered wing-pad
    brush.polyCapsuleM([
      { x: lureX - 0.008, y: beltMidY - 0.105 * s.torsoY, z: -0.016, r: 0.010 },
      { x: lureX - 0.012, y: beltMidY - 0.168 * s.torsoY, z: -0.042, r: 0.014 },
      { x: lureX - 0.010, y: beltMidY - 0.214 * s.torsoY, z: -0.062, r: 0.019 },
    ], p.fletchIvory, 'fur', { scaleX: 0.72, scaleZ: 1.35 });
    brush.ellipsoidM(lureX - 0.010, beltMidY - 0.174 * s.torsoY, -0.044, 0.015, 0.012, 0.020, p.capeBurgundy, 'silk_trim');
  }

  return STEPPE_FALCONER_PIECES.steppe_falconer_belt_b;
}

const FALCONER_SCULPTORS = Object.freeze({
  steppe_falconer_brigandine_b: sculptFalconerBrigandine,
  steppe_falconer_cloak_b: sculptFalconerCloak,
  steppe_falconer_gauntlet_b: sculptFalconerGauntlet,
  steppe_falconer_headband_b: sculptFalconerHeadband,
  steppe_falconer_boots_b: sculptFalconerBoots,
  steppe_falconer_belt_b: sculptFalconerBelt,
});

// ============================================================================
// STANDALONE PIECE BUILDER (Independently Buildable & Auditable via checkGarmentStandard)
// ============================================================================

/**
 * Builds any single Plan B Falconer modular wearable piece standalone into its own isolated `VoxelCraftGrid`,
 * supporting `petite`/`standard`/`stout`/`tall` body cages, per-instance dye palettes, and LOD0/LOD1 handles.
 */
export function buildFalconerPiece(itemIdOrAlias, options = {}) {
  const itemId = resolveFalconerPieceId(itemIdOrAlias);
  if (!itemId) {
    throw new Error(`Unknown SteppeNomadFalconer piece '${String(itemIdOrAlias)}'`);
  }
  const descriptor = STEPPE_FALCONER_PIECES[itemId];
  const fit = resolveFitContext(options);
  const layout = computeSteppeCanvasLayout(fit.bodyProfile, options);

  const grid = new VoxelCraftGrid(layout.dimX, layout.dimY, layout.dimZ, {
    voxelSizeMeters: layout.voxelSizeMeters,
    materialKeys: [...HUMANOID_MATERIAL_KEYS],
  });
  const brush = createMeterVoxelBrush(grid, layout.cx, layout.cz, layout.voxelSizeMeters);

  FALCONER_SCULPTORS[itemId](brush, {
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
        handle.clothParts = descriptor.clothParts;
        handle.dyePalette = fit.dye;
      }
      return handle;
    },
  };
}

// ============================================================================
// FULL PLAN B OUTFIT LAYERING & CHARACTER ASSEMBLY
// ============================================================================

/**
 * Resolves the ordered list of Plan B pieces to equip given options (`pieces`, `showHat`).
 */
export function resolveFalconerLoadoutPieceIds(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const rawList = Array.isArray(opts.pieces)
    ? opts.pieces.map((id) => resolveFalconerPieceId(id)).filter(Boolean)
    : [...STEPPE_FALCONER_PIECE_IDS];
  const unique = [...new Set(rawList)];
  const filtered = opts.showHat === false
    ? unique.filter((id) => id !== 'steppe_falconer_headband_b')
    : unique;

  filtered.sort((a, b) => STEPPE_FALCONER_PIECES[a].layer - STEPPE_FALCONER_PIECES[b].layer);
  return filtered;
}

/**
 * Layers selected Plan B modular wearable pieces onto an existing character `brush`
 * strictly in concentric layer order (`L2 -> L3 -> L4`).
 */
export function sculptSteppeFalconerOutfit(brush, options = {}) {
  const fit = resolveFitContext(options);
  const pieceIds = resolveFalconerLoadoutPieceIds(options);
  const equippedDescriptors = [];

  for (const pieceId of pieceIds) {
    const desc = FALCONER_SCULPTORS[pieceId](brush, {
      ...options,
      bodyProfile: fit.bodyProfile,
      bodyCage: fit.bodyCage,
      landmarks: fit.landmarks,
      resolvedDye: fit.dye,
    });
    equippedDescriptors.push(desc);
  }

  return {
    outfitId: STEPPE_FALCONER_OUTFIT_ID,
    equippedPieces: Object.freeze(pieceIds),
    equippedDescriptors: Object.freeze(equippedDescriptors),
    dyePalette: fit.dye,
    bodyProfile: fit.bodyProfile,
    bodyCage: fit.bodyCage,
  };
}

/**
 * Composes `SteppeNomadBody` + Plan B `SteppeNomadFalconer` modular pieces into a complete,
 * single-grid 0.010 m character supporting both open brow-circlet (`hair.default`) and
 * winter fur-cap (`hair.under_hat`) coexistence without ever mutating saved `hairstyleId`.
 */
export function assembleSteppeFalconerCharacter(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pieceIds = resolveFalconerLoadoutPieceIds(opts);
  const hasHeadwear = pieceIds.includes('steppe_falconer_headband_b');
  const hasBoots = pieceIds.includes('steppe_falconer_boots_b');
  const hasCloak = pieceIds.includes('steppe_falconer_cloak_b');
  const isWinterFurCap = hasHeadwear && opts.headwearMode === 'fur_cap';

  const headwearMountSlot = !hasHeadwear ? null : isWinterFurCap ? 'hat' : 'crown';
  const dye = resolveFalconerDyePalette(opts);
  const recipe = resolveSteppeAppearanceRecipe({
    ...opts,
    headwearMountSlot,
    activeHeadwearItemId: hasHeadwear ? 'steppe_falconer_headband_b' : null,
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

  // 1. Clean reusable SteppeNomadBody with cream linen under-shirt & olive-charcoal riding breeches
  const body = sculptSteppeNomadBody(brush, {
    ...opts,
    bodyProfile,
    bodyCage,
    attireMode: 'under_layer',
    hideBaseBoots: hasBoots,
    underTunicMainHex: dye.hex.accent,
    underTunicShadeHex: dye.hex.accentShade,
    underTunicTrimHex: dye.hex.primary,
    trouserMainHex: opts.trouserMainHex ?? 0x3b3e36,
    trouserShadeHex: opts.trouserShadeHex ?? 0x2a2c26,
    headwearMountSlot,
    activeHeadwearItemId: hasHeadwear ? 'steppe_falconer_headband_b' : null,
    underHat: isWinterFurCap,
    hatBrimY,
  });

  // 2. Layer Plan B modular wearables cleanly in concentric order (sealing inner torso/limb air seams!)
  const outfit = sculptSteppeFalconerOutfit(brush, {
    ...opts,
    pieces: pieceIds,
    showHat: hasHeadwear,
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
    fabricTrimHex: dye.secondary,
    leatherHex: dye.leather,
    metalHex: dye.metal,
  });

  const clothParts = hasCloak ? FALCONER_CLOAK_XPBD_PARTS : Object.freeze([]);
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
    outfitId: STEPPE_FALCONER_OUTFIT_ID,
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
    outfitId: STEPPE_FALCONER_OUTFIT_ID,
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
        handle.outfitId = STEPPE_FALCONER_OUTFIT_ID;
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
 * Lazy visual entry point for Plan B Falconer Light Armor.
 */
export function buildVisual(ctx = {}) {
  const built = assembleSteppeFalconerCharacter(ctx);
  ctx?.inspectGrid?.(built.grid, 'root');
  return built.toAssetHandle(ctx);
}

export default Object.freeze({
  outfitId: STEPPE_FALCONER_OUTFIT_ID,
  pieceIds: STEPPE_FALCONER_PIECE_IDS,
  pieces: STEPPE_FALCONER_PIECES,
  clothParts: FALCONER_CLOAK_XPBD_PARTS,
  defaultDyePalette: DEFAULT_FALCONER_DYE_PALETTE,
  resolveFalconerPieceId,
  resolveFalconerDyePalette,
  resolveFalconerLoadoutPieceIds,
  sculptFalconerBrigandine,
  sculptFalconerCloak,
  sculptFalconerGauntlet,
  sculptFalconerHeadband,
  sculptFalconerBoots,
  sculptFalconerBelt,
  buildFalconerPiece,
  sculptSteppeFalconerOutfit,
  assembleSteppeFalconerCharacter,
  buildVisual,
});
