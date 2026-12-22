/**
 * @file src/content/packs/races_classes/standalone/race_steppe_nomad_human.js
 * Official Modular Tier C (0.010 m) Rev C3 playable race showcase module for
 * Golden Tent Steppe Nomad Human (`c2_rc_race_steppe_nomad_human`, ref `c7_face_human`).
 *
 * Upgraded in-place (`WP-AC19`) to assemble cleanly from:
 *   - `src/avatar/SteppeNomadBody.js`     (reusable bare/under-tunic 0.010 m modular body)
 *   - `src/avatar/SteppeNomadDeel.js`     (user-approved Plan A: Classic Steppe Deel `steppe_deel_a`)
 *   - `src/avatar/SteppeNomadFalconer.js` (user-approved Plan B: Falconer Light Armor `steppe_falconer_b`)
 *   - `data/characters/steppe_outfits.json`
 *
 * Preserves exact original catalog ID (`c2_rc_race_steppe_nomad_human`) and all legacy
 * descriptor/pack exports while supporting live switching between Plan A, Plan B,
 * hat-off hair restoration (`showHat: false`), bare customizable body, mixed Plan A+B
 * piece loadouts, per-instance dye palettes, and arbitrary `appearanceRecipe` morphs.
 *
 * ZERO `three` imports. ZERO top-level voxel/mesh build calls. ZERO other races touched.
 */

import steppeOutfitsManifest from '../../../../../data/characters/steppe_outfits.json' with { type: 'json' };
import {
  HUMANOID_MATERIAL_KEYS,
  PROTECTED_BODY_REGIONS,
  VOXEL_SIZE_METERS as CORE_VOXEL_SIZE_METERS,
  VoxelCraftGrid,
  analyzeConnectivity26,
  buildBodyCage,
  buildCraftAssetHandle,
  createHumanoidContracts,
  createMeterVoxelBrush,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  createPerInstancePaletteChannels,
} from '../../../../avatar/HumanoidBodyCage.js';
import {
  createHumanoid17ExpressionSpec,
} from '../../../../avatar/HeadModule.js';
import {
  STEPPE_NOMAD_RACE_ID,
  attachHeadBoneAnchor,
  buildSteppeNomadBody,
  computeSteppeCanvasLayout,
  resolveSteppeAppearanceRecipe,
  sculptSteppeNomadBody,
} from '../../../../avatar/SteppeNomadBody.js';
import {
  STEPPE_DEEL_OUTFIT_ID,
  STEPPE_DEEL_PIECES,
  assembleSteppeDeelCharacter,
  resolveDeelDyePalette,
  resolveDeelPieceId,
  sculptDeelBoots,
  sculptDeelBracers,
  sculptDeelCoat,
  sculptDeelHat,
  sculptDeelQuiver,
  sculptDeelSash,
} from '../../../../avatar/SteppeNomadDeel.js';
import {
  FALCONER_CLOAK_XPBD_PARTS,
  STEPPE_FALCONER_OUTFIT_ID,
  STEPPE_FALCONER_PIECES,
  assembleSteppeFalconerCharacter,
  resolveFalconerDyePalette,
  resolveFalconerPieceId,
  sculptFalconerBelt,
  sculptFalconerBoots,
  sculptFalconerBrigandine,
  sculptFalconerCloak,
  sculptFalconerGauntlet,
  sculptFalconerHeadband,
} from '../../../../avatar/SteppeNomadFalconer.js';

export const ASSET_ID = 'c2_rc_race_steppe_nomad_human';
export const PACK_ID = 'pack_c2_races_classes_builds';
export const VOXEL_SIZE_METERS = CORE_VOXEL_SIZE_METERS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  refId: 'c7_face_human',
  name: 'Golden Tent Steppe Nomad Human',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  statureMeters: 1.78,
  footPlaneY: 0,
  fittedUnderTunic: true,
  hasWeldedGear: false,
  defaultOutfitId: STEPPE_DEEL_OUTFIT_ID,
  modularOutfits: Object.freeze([STEPPE_DEEL_OUTFIT_ID, STEPPE_FALCONER_OUTFIT_ID]),
  materialChannelRefs: Object.freeze({
    eyeCornea: 30,
    eyelidSkin: 31,
    skinLiving: 32,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'human', 'steppe_nomad', 'tier_c', 'rev_c3', 'standalone', 'modular_wearables']),
});

// Pure-data canonical contracts (zero top-level voxel grid / mesh allocation)
const _DEFAULT_BODY_CAGE = buildBodyCage({ raceId: STEPPE_NOMAD_RACE_ID, heightScale: 1.0 });

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'eye_L',
    side: 'L',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    eyeWidthV: 4,
    eyeHeightV: 2,
    irisHex: '#a16220',
    eyelidHex: '#3b2920',
    center: Object.freeze([-0.035, 1.608, 0.10]),
    bounds: Object.freeze({
      min: Object.freeze([-0.055, 1.598, 0.09]),
      max: Object.freeze([-0.015, 1.618, 0.11]),
      minX: -0.055,
      maxX: -0.015,
      minY: 1.598,
      maxY: 1.618,
      minZ: 0.09,
      maxZ: 0.11,
    }),
  }),
  Object.freeze({
    id: 'eye_R',
    side: 'R',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    eyeWidthV: 4,
    eyeHeightV: 2,
    irisHex: '#a16220',
    eyelidHex: '#3b2920',
    center: Object.freeze([0.035, 1.608, 0.10]),
    bounds: Object.freeze({
      min: Object.freeze([0.015, 1.598, 0.09]),
      max: Object.freeze([0.055, 1.618, 0.11]),
      minX: 0.015,
      maxX: 0.055,
      minY: 1.598,
      maxY: 1.618,
      minZ: 0.09,
      maxZ: 0.11,
    }),
  }),
]);

export const EXPRESSION_SPEC = createHumanoid17ExpressionSpec({
  facePresetId: 'steppe_heroic_01',
  voxelSizeMeters: VOXEL_SIZE_METERS,
});

export const BONES = _DEFAULT_BODY_CAGE.skeletonBind;
export const SOCKETS = _DEFAULT_BODY_CAGE.sockets;
export const EXTENSION_ANCHORS = _DEFAULT_BODY_CAGE.extensionAnchors;
export const BODY_MASK = _DEFAULT_BODY_CAGE.bodyMask;

export const MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 1.78,
  strideLengthMeters: 0.74,
  contacts: Object.freeze({
    L: Object.freeze({ bone: 'foot.L', offset: Object.freeze([-0.106, 0, 0.02]) }),
    R: Object.freeze({ bone: 'foot.R', offset: Object.freeze([0.106, 0, 0.02]) }),
  }),
});

export const OUTFITS_MANIFEST = steppeOutfitsManifest;

const MIXED_PIECE_REGISTRY = Object.freeze({
  steppe_deel_coat_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_coat_a, sculpt: sculptDeelCoat }),
  steppe_deel_sash_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_sash_a, sculpt: sculptDeelSash }),
  steppe_deel_hat_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_hat_a, sculpt: sculptDeelHat }),
  steppe_deel_boots_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_boots_a, sculpt: sculptDeelBoots }),
  steppe_deel_bracers_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_bracers_a, sculpt: sculptDeelBracers }),
  steppe_deel_quiver_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_quiver_a, sculpt: sculptDeelQuiver }),
  steppe_falconer_brigandine_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_brigandine_b, sculpt: sculptFalconerBrigandine }),
  steppe_falconer_cloak_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_cloak_b, sculpt: sculptFalconerCloak }),
  steppe_falconer_gauntlet_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_gauntlet_b, sculpt: sculptFalconerGauntlet }),
  steppe_falconer_headband_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_headband_b, sculpt: sculptFalconerHeadband }),
  steppe_falconer_boots_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_boots_b, sculpt: sculptFalconerBoots }),
  steppe_falconer_belt_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_belt_b, sculpt: sculptFalconerBelt }),
});

function resolveAnySteppePieceId(idOrAlias) {
  return resolveDeelPieceId(idOrAlias) || resolveFalconerPieceId(idOrAlias);
}

/**
 * Resolves a requested outfit or showcase variant token to a canonical build mode.
 */
export function resolveSteppeOutfitMode(ctx = {}) {
  const safe = ctx && typeof ctx === 'object' ? ctx : {};
  const raw = String(safe.outfitId ?? safe.styleVariant ?? safe.variant ?? STEPPE_DEEL_OUTFIT_ID).trim().toLowerCase();
  if (raw === 'base_body' || raw === 'bare' || raw === 'base' || raw === 'anatomy') {
    return { mode: 'base_body', showHat: false, headwearMode: null };
  }
  if (raw === 'steppe_falconer_b_cap' || raw === 'plan_b_cap') {
    return {
      mode: STEPPE_FALCONER_OUTFIT_ID,
      showHat: safe.showHat !== false,
      headwearMode: safe.headwearMode ?? 'fur_cap',
    };
  }
  if (raw === 'steppe_falconer_b' || raw === 'plan_b' || raw === 'falconer') {
    return {
      mode: STEPPE_FALCONER_OUTFIT_ID,
      showHat: safe.showHat !== false,
      headwearMode: safe.headwearMode ?? 'headband',
    };
  }
  if (raw === 'steppe_deel_a_hat_off' || raw === 'plan_a_hat_off') {
    return {
      mode: STEPPE_DEEL_OUTFIT_ID,
      showHat: false,
      headwearMode: null,
    };
  }
  return {
    mode: STEPPE_DEEL_OUTFIT_ID,
    showHat: safe.showHat !== false,
    headwearMode: safe.headwearMode ?? null,
  };
}

/**
 * Assembles a Steppe Nomad Human character with arbitrary modular piece lists
 * (Plan A, Plan B, mixed Plan A + Plan B pieces, or bare customizable base body).
 */
export function assembleModularSteppeNomad(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const explicitPieces = Array.isArray(opts.pieces)
    ? opts.pieces
    : Array.isArray(opts.equippedPieces)
      ? opts.equippedPieces
      : null;

  // Custom mixed Plan A + Plan B modular assembly path
  if (explicitPieces) {
    const resolvedIds = [...new Set(explicitPieces.map(resolveAnySteppePieceId).filter(Boolean))];
    const filteredIds = opts.showHat === false
      ? resolvedIds.filter((id) => MIXED_PIECE_REGISTRY[id].desc.hostSlot !== 'headwear_hat')
      : resolvedIds;
    filteredIds.sort((a, b) => MIXED_PIECE_REGISTRY[a].desc.layer - MIXED_PIECE_REGISTRY[b].desc.layer);

    if (filteredIds.length === 0) {
      return buildSteppeNomadBody({ ...opts, actorId: opts.actorId || ASSET_ID });
    }

    const activeHeadId = filteredIds.find((id) => MIXED_PIECE_REGISTRY[id].desc.hostSlot === 'headwear_hat') || null;
    const isDeelHat = activeHeadId === 'steppe_deel_hat_a';
    const isWinterCap = activeHeadId === 'steppe_falconer_headband_b' && opts.headwearMode === 'fur_cap';
    const needsUnderHat = isDeelHat || isWinterCap;
    const headwearMountSlot = !activeHeadId ? null : needsUnderHat ? 'hat' : 'crown';
    const hasBoots = filteredIds.some((id) => MIXED_PIECE_REGISTRY[id].desc.hostSlot === 'footwear_shoes');
    const hasCloak = filteredIds.includes('steppe_falconer_cloak_b');

    const recipe = resolveSteppeAppearanceRecipe({
      ...opts,
      headwearMountSlot,
      activeHeadwearItemId: activeHeadId,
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
    const body = sculptSteppeNomadBody(brush, {
      ...opts,
      bodyProfile,
      bodyCage,
      attireMode: 'under_layer',
      hideBaseBoots: hasBoots,
      headwearMountSlot,
      activeHeadwearItemId: activeHeadId,
      underHat: needsUnderHat,
      hatBrimY: lm.chinY + 0.725 * headH,
    });

    const dyeA = resolveDeelDyePalette(opts);
    const dyeB = resolveFalconerDyePalette(opts);
    const equippedDescriptors = [];
    for (const id of filteredIds) {
      const rec = MIXED_PIECE_REGISTRY[id];
      rec.sculpt(brush, {
        ...opts,
        fillInnerSeam: true,
        bodyProfile,
        bodyCage,
        landmarks: lm,
        resolvedDye: rec.plan === 'A' ? dyeA : dyeB,
      });
      equippedDescriptors.push(rec.desc);
    }

    const connectivity26 = analyzeConnectivity26(grid);
    const entryId = opts.actorId || opts.entryId || ASSET_ID;
    const clothParts = hasCloak ? FALCONER_CLOAK_XPBD_PARTS : Object.freeze([]);
    const paletteChannels = createPerInstancePaletteChannels({
      skinToneHex: recipe.skinToneHex,
      hairColorHex: recipe.hairColorHex,
      eyeIrisHex: recipe.eyeIrisHex,
      eyebrowColorHex: recipe.eyebrowColorHex,
      beardColorHex: recipe.beardColorHex,
      fabricPrimaryHex: dyeA.primary,
      fabricTrimHex: dyeA.accent,
      leatherHex: dyeB.leather,
      metalHex: dyeB.metal,
    });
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
      outfitId: 'steppe_mixed_modular',
      equippedPieces: Object.freeze(filteredIds),
      clothParts,
      protectedRegions: PROTECTED_BODY_REGIONS,
    });

    return {
      entryId,
      outfitId: 'steppe_mixed_modular',
      grid,
      cx: layout.cx,
      cz: layout.cz,
      voxelSizeMeters: layout.voxelSizeMeters,
      appearanceRecipe: recipe,
      bodyProfile,
      bodyCage,
      landmarks: lm,
      body,
      equippedPieces: Object.freeze(filteredIds),
      equippedDescriptors: Object.freeze(equippedDescriptors),
      hairCoexistence: body.hairCoexistence,
      connectivity26,
      clothParts,
      contracts,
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
          handle.outfitId = 'steppe_mixed_modular';
          handle.equippedPieces = Object.freeze(filteredIds);
          handle.hairCoexistence = body.hairCoexistence;
        }
        attachHeadBoneAnchor(handle, lm, body.eyeSockets);
        return handle;
      },
    };
  }

  const resolved = resolveSteppeOutfitMode(opts);
  if (resolved.mode === 'base_body') {
    return buildSteppeNomadBody({
      ...opts,
      actorId: opts.actorId || ASSET_ID,
    });
  }
  if (resolved.mode === STEPPE_FALCONER_OUTFIT_ID) {
    return assembleSteppeFalconerCharacter({
      ...opts,
      actorId: opts.actorId || ASSET_ID,
      showHat: resolved.showHat,
      headwearMode: resolved.headwearMode,
    });
  }
  return assembleSteppeDeelCharacter({
    ...opts,
    actorId: opts.actorId || ASSET_ID,
    showHat: resolved.showHat,
  });
}

/**
 * Lazy showcase entry builder preserving `c2_rc_race_steppe_nomad_human` catalog contract.
 * Defaults to Plan A (`steppe_deel_a`) with live switching to Plan B (`steppe_falconer_b`),
 * hat-off hair restoration (`showHat: false`), bare customizable base, mixed modular pieces,
 * dye palettes, and arbitrary `appearanceRecipe`.
 */
export function buildVisual(ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const built = assembleModularSteppeNomad(safeCtx);
  safeCtx?.inspectGrid?.(built.grid, 'root');
  return built.toAssetHandle(safeCtx);
}

export const STYLE_VARIANTS = Object.freeze({
  steppe_deel_a: Object.freeze({
    id: STEPPE_DEEL_OUTFIT_ID,
    label: 'Plan A: Classic Steppe Deel',
    labelZh: '方案A 经典金帐游牧袍',
    isDefault: true,
    buildVisual: (ctx = {}) => buildVisual({ ...ctx, outfitId: STEPPE_DEEL_OUTFIT_ID }),
  }),
  steppe_falconer_b: Object.freeze({
    id: STEPPE_FALCONER_OUTFIT_ID,
    label: 'Plan B: Falconer Light Armor',
    labelZh: '方案B 猎鹰骑手轻甲',
    isDefault: false,
    buildVisual: (ctx = {}) => buildVisual({ ...ctx, outfitId: STEPPE_FALCONER_OUTFIT_ID }),
  }),
  steppe_falconer_b_cap: Object.freeze({
    id: 'steppe_falconer_b_cap',
    label: 'Plan B: Falconer Fur Cap',
    labelZh: '方案B 雕花皮帽猎鹰甲',
    isDefault: false,
    buildVisual: (ctx = {}) => buildVisual({ ...ctx, outfitId: STEPPE_FALCONER_OUTFIT_ID, headwearMode: 'fur_cap' }),
  }),
  steppe_deel_a_hat_off: Object.freeze({
    id: 'steppe_deel_a_hat_off',
    label: 'Plan A: Hat Off (Hair Restored)',
    labelZh: '方案A 脱帽全发还原',
    isDefault: false,
    buildVisual: (ctx = {}) => buildVisual({ ...ctx, outfitId: STEPPE_DEEL_OUTFIT_ID, showHat: false }),
  }),
  base_body: Object.freeze({
    id: 'base_body',
    label: 'Base Modular Anatomy Body',
    labelZh: '通用模块化素模基体',
    isDefault: false,
    buildVisual: (ctx = {}) => buildVisual({ ...ctx, outfitId: 'base_body' }),
  }),
});

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  meta: ASSET_META,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  motionFit: MOTION_FIT,
  speciesTaxonomy: SPECIES_TAXONOMY,
  bodyMask: BODY_MASK,
  bones: BONES,
  sockets: SOCKETS,
  extensionAnchors: EXTENSION_ANCHORS,
  styleVariants: STYLE_VARIANTS,
  outfitsManifest: OUTFITS_MANIFEST,
  materialKeys: HUMANOID_MATERIAL_KEYS,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
