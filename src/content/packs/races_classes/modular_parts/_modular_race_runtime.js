/**
 * @file src/content/packs/races_classes/modular_parts/_modular_race_runtime.js
 * Shared zero-conflict 0.010m Modular V2 race assembler for Wave-13B.
 * Wraps ReusableHumanoidAnatomyCore, HumanoidBodyCage, and HeadModule (Rev C3, 17 expressions).
 * Zero `three` imports. Zero top-level voxel grid allocation.
 */

import {
  HUMANOID_MATERIAL_KEYS,
  PROTECTED_BODY_REGIONS,
  VOXEL_SIZE_METERS,
  VoxelCraftGrid,
  analyzeConnectivity26,
  buildBodyCage,
  buildCraftAssetHandle,
  createHumanoidContracts,
  createMeterVoxelBrush,
  sculptReusableHumanoidCore,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  createPerInstancePaletteChannels,
} from '../../../../avatar/HumanoidBodyCage.js';
import {
  createHumanoid17ExpressionSpec,
} from '../../../../avatar/HeadModule.js';
import {
  attachHeadBoneAnchor,
  computeSteppeCanvasLayout,
} from '../../../../avatar/SteppeNomadBody.js';

export { HUMANOID_MATERIAL_KEYS, VOXEL_SIZE_METERS };

function pickHex(override, fallback) {
  if (typeof override === 'number' && Number.isFinite(override)) return override & 0xffffff;
  if (typeof override === 'string') {
    const cleaned = override.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) return parseInt(cleaned, 16);
  }
  return fallback & 0xffffff;
}

function toHexString(num) {
  return '#' + (num & 0xffffff).toString(16).padStart(6, '0');
}

export function resolveModularRaceMode(ctx = {}) {
  const safe = ctx && typeof ctx === 'object' ? ctx : {};
  const raw = String(safe.styleVariant ?? safe.outfitId ?? safe.variant ?? 'modular_v2').trim().toLowerCase();
  if (raw === 'legacy_welded_fallback' || raw === 'legacy' || raw === 'welded') {
    return { mode: 'legacy_welded_fallback', showHat: true };
  }
  if (raw === 'modular_v2_base_body' || raw === 'base_body' || raw === 'bare' || raw === 'anatomy') {
    return { mode: 'modular_v2_base_body', showHat: false };
  }
  if (raw === 'modular_v2_hat_off' || raw === 'hat_off' || raw === 'no_hat') {
    return { mode: 'modular_v2_hat_off', showHat: false };
  }
  return { mode: 'modular_v2', showHat: safe.showHat !== false };
}

export function createModularRaceContracts({
  assetId,
  facePresetId = 'steppe_heroic_01',
  statureMeters = 1.76,
  irisHex = '#a16220',
  eyelidHex = '#3b2920',
  pupilStyle = 'round',
  archetype = 'agile_biped',
}) {
  const bodyCage = buildBodyCage({ raceId: assetId, heightScale: 1.0 });
  const lm = bodyCage.landmarks;
  const eyeY = Number(((lm.chinY + 0.56 * Math.max(0.18, lm.headCrownY - lm.chinY))).toFixed(3));
  const eyeSockets = Object.freeze([
    Object.freeze({
      id: 'eye_L',
      side: 'L',
      bone: 'head',
      facing: Object.freeze([0, 0, 1]),
      recessDepthV: 1,
      eyeWidthV: 4,
      eyeHeightV: 2,
      pupilStyle,
      irisHex,
      eyelidHex,
      center: Object.freeze([-0.035, eyeY, 0.10]),
      bounds: Object.freeze({
        min: Object.freeze([-0.055, eyeY - 0.01, 0.09]),
        max: Object.freeze([-0.015, eyeY + 0.01, 0.11]),
        minX: -0.055,
        maxX: -0.015,
        minY: eyeY - 0.01,
        maxY: eyeY + 0.01,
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
      pupilStyle,
      irisHex,
      eyelidHex,
      center: Object.freeze([0.035, eyeY, 0.10]),
      bounds: Object.freeze({
        min: Object.freeze([0.015, eyeY - 0.01, 0.09]),
        max: Object.freeze([0.055, eyeY + 0.01, 0.11]),
        minX: 0.015,
        maxX: 0.055,
        minY: eyeY - 0.01,
        maxY: eyeY + 0.01,
        minZ: 0.09,
        maxZ: 0.11,
      }),
    }),
  ]);
  const expressionSpec = createHumanoid17ExpressionSpec({
    facePresetId,
    voxelSizeMeters: VOXEL_SIZE_METERS,
  });
  const motionFit = Object.freeze({
    preset: 'humanoid',
    archetype,
    statureMeters,
    strideLengthMeters: Number((statureMeters * 0.42).toFixed(2)),
    contacts: Object.freeze({
      L: Object.freeze({ bone: 'foot.L', offset: Object.freeze([-0.10, 0, 0.02]) }),
      R: Object.freeze({ bone: 'foot.R', offset: Object.freeze([0.10, 0, 0.02]) }),
    }),
  });
  return {
    bodyCage,
    eyeSockets,
    expressionSpec,
    bones: bodyCage.skeletonBind,
    sockets: bodyCage.sockets,
    extensionAnchors: bodyCage.extensionAnchors,
    bodyMask: bodyCage.bodyMask,
    motionFit,
  };
}

export function sculptOutfitBoots(brush, lm, bootHex, trimHex) {
  const footH = Math.max(0.06, lm.ankleY + 0.08);
  const footYTop = Math.min(lm.kneeY - 0.06, footH);
  const hipX = Math.max(0.075, lm.hipHalfWidth * 0.56);
  for (const s of [-1, 1]) {
    const cx = s * hipX;
    for (let y = 0; y <= Math.round(footYTop / 0.01); y++) {
      const ym = y * 0.01;
      const isCuff = ym >= footYTop - 0.025;
      const mat = isCuff ? 'leather_trim' : 'leather_matte';
      const col = isCuff ? trimHex : bootHex;
      const rx = 0.056 + (ym < 0.06 ? 0.010 : 0);
      const rzBack = 0.058 + (ym < 0.05 ? 0.018 : 0);
      const rzFront = ym < 0.06 ? 0.145 : 0.068;
      for (let x = Math.floor((cx - rx) / 0.01); x <= Math.ceil((cx + rx) / 0.01); x++) {
        for (let z = Math.floor(-rzBack / 0.01); z <= Math.ceil(rzFront / 0.01); z++) {
          const dx = (x * 0.01 - cx) / rx;
          const dz = z * 0.01 >= 0 ? (z * 0.01) / rzFront : (z * 0.01) / rzBack;
          if (dx * dx + dz * dz <= 1.0 && Math.abs(dx) <= 1.0) {
            if (ym < 0.02 || Math.abs(dx) > 0.72 || Math.abs(dz) > 0.72 || isCuff) {
              brush.setM(x * 0.01, ym, z * 0.01, col, mat);
            }
          }
        }
      }
    }
  }
}

export function sculptCircletBand(brush, lm, metalHex, gemHex) {
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const hScale = Math.min(1.05, headH / 0.24);
  const cy = lm.chinY + headH * 0.74;
  const rx = 0.104 * hScale;
  const rz = 0.114 * hScale;
  const steps = 64;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const px = Math.sin(a) * rx;
    const pz = Math.cos(a) * rz;
    brush.setM(px, cy, pz, metalHex, 'metal_gold');
    brush.setM(px, cy + 0.01, pz, metalHex, 'metal_gold');
  }
  // Front centerpiece crest
  for (let dx = -0.02; dx <= 0.0201; dx += 0.01) {
    brush.setM(dx, cy + 0.01, rz + 0.005, metalHex, 'metal_gold');
    brush.setM(dx, cy + 0.02, rz + 0.005, Math.abs(dx) < 0.011 ? gemHex : metalHex, Math.abs(dx) < 0.011 ? 'gem_emissive' : 'metal_gold');
  }
  brush.setM(0, cy + 0.03, rz + 0.005, metalHex, 'metal_gold');
}

export function assembleModularRace(raceSpec, legacyBuildFn, ctx = {}) {
  const opts = ctx && typeof ctx === 'object' ? ctx : {};
  const resolvedMode = resolveModularRaceMode(opts);

  if (resolvedMode.mode === 'legacy_welded_fallback') {
    const legacy = legacyBuildFn(opts);
    if (legacy && typeof legacy === 'object' && Object.isExtensible(legacy)) {
      legacy.styleVariant = 'legacy_welded_fallback';
    }
    return legacy;
  }

  const recipeIn = opts.appearanceRecipe && typeof opts.appearanceRecipe === 'object' ? opts.appearanceRecipe : {};
  const dyeIn = opts.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const isBaseBody = resolvedMode.mode === 'modular_v2_base_body';
  const showHat = resolvedMode.showHat && !isBaseBody;

  const skinToneHex = pickHex(recipeIn.skinToneHex ?? opts.skinToneHex, raceSpec.defaults.skinToneHex);
  const hairColorHex = pickHex(recipeIn.hairColorHex ?? opts.hairColorHex, raceSpec.defaults.hairColorHex);
  const eyeIrisHex = pickHex(recipeIn.eyeIrisHex ?? opts.eyeIrisHex, raceSpec.defaults.eyeIrisHex);
  const eyebrowColorHex = pickHex(recipeIn.eyebrowColorHex ?? opts.eyebrowColorHex, raceSpec.defaults.eyebrowColorHex ?? hairColorHex);
  const beardColorHex = pickHex(recipeIn.beardColorHex ?? opts.beardColorHex, raceSpec.defaults.beardColorHex ?? hairColorHex);

  const tunicHex = pickHex(dyeIn.primary ?? dyeIn.tunicHex ?? opts.tunicHex, raceSpec.defaults.underTunicMainHex);
  const tunicShadeHex = pickHex(dyeIn.primaryShade ?? opts.tunicShadeHex, raceSpec.defaults.underTunicShadeHex);
  const trimHex = pickHex(dyeIn.accent ?? dyeIn.trimHex ?? opts.trimHex, raceSpec.defaults.underTunicTrimHex);
  const trouserHex = pickHex(dyeIn.trouserHex ?? dyeIn.secondary ?? opts.trouserHex, raceSpec.defaults.trouserMainHex);
  const trouserShadeHex = pickHex(dyeIn.trouserShadeHex ?? opts.trouserShadeHex, raceSpec.defaults.trouserShadeHex);
  const bootHex = pickHex(dyeIn.bootHex ?? dyeIn.leather ?? opts.bootHex, raceSpec.defaults.bootHex ?? 0x5c3c24);

  const bodyProfile = buildBodyCage({
    raceId: raceSpec.assetId,
    heightScale: recipeIn.heightScale ?? opts.heightScale ?? 1.0,
    buildId: recipeIn.buildId ?? opts.buildId ?? raceSpec.defaults.buildId,
  });
  const bodyCage = bodyProfile;
  const lm = bodyCage.landmarks;
  const layout = computeSteppeCanvasLayout(bodyCage, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    extraHeadroomM: raceSpec.extraHeadroomM ?? 0.34,
    extraHalfXM: raceSpec.extraHalfXM ?? 0.28,
    extraHalfZM: raceSpec.extraHalfZM ?? 0.56,
  });

  const grid = new VoxelCraftGrid(layout.dimX, layout.dimY, layout.dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: [...HUMANOID_MATERIAL_KEYS],
  });
  const brush = createMeterVoxelBrush(grid, layout.cx, layout.cz, VOXEL_SIZE_METERS);
  const MAT_ALIAS = {
    cloth_matte: 'woven_cloth',
    metal_gold: 'brass_metal',
    metal_steel: 'forged_metal',
    gem_emissive: 'glaze_gem',
    leather_matte: 'tanned_leather',
    leather_trim: 'tanned_leather',
    horn_keratin: 'bone_horn',
  };
  const MAT_SET = new Set(HUMANOID_MATERIAL_KEYS);
  brush.setM = (xm, ym, zm, col, mat = 'woven_cloth') => {
    const ix = Math.round(layout.cx + xm / VOXEL_SIZE_METERS);
    const iy = Math.round(ym / VOXEL_SIZE_METERS);
    const iz = Math.round(layout.cz + zm / VOXEL_SIZE_METERS);
    if (!grid.inBounds(ix, iy, iz)) return;
    const mapped = MAT_ALIAS[mat] || mat;
    const m = MAT_SET.has(mapped) ? mapped : 'woven_cloth';
    grid.set(ix, iy, iz, col, m);
  };

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const sculpted = sculptReusableHumanoidCore(brush, {
    bodyProfile: bodyCage.bodyProfile || { raceId: raceSpec.assetId, heightScale: 1.0 },
    landmarks: lm,
    attireMode: isBaseBody ? 'base_anatomy' : 'under_layer',
    hideBaseBoots: false,
    underTunicMainHex: tunicHex,
    underTunicShadeHex: tunicShadeHex,
    underTunicTrimHex: trimHex,
    trouserMainHex: trouserHex,
    trouserShadeHex: trouserShadeHex,
    facePresetId: recipeIn.facePresetId ?? raceSpec.defaults.facePresetId ?? 'steppe_heroic_01',
    hairstyleId: recipeIn.hairstyleId ?? raceSpec.defaults.hairstyleId,
    eyebrowId: recipeIn.eyebrowId ?? raceSpec.defaults.eyebrowId,
    beardId: recipeIn.beardId ?? raceSpec.defaults.beardId ?? 'none',
    earHornAttachmentId: recipeIn.earHornAttachmentId ?? raceSpec.defaults.earHornAttachmentId ?? 'human_default',
    tattooScarId: recipeIn.tattooScarId ?? raceSpec.defaults.tattooScarId ?? 'none',
    eyePupilStyle: recipeIn.eyePupilStyle ?? raceSpec.defaults.eyePupilStyle ?? 'round',
    skinToneHex,
    hairColorHex,
    eyeIrisHex,
    eyebrowColorHex,
    beardColorHex,
    expression: recipeIn.expression ?? opts.expression ?? 'neutral',
    blend01: opts.blend01 ?? 0,
    blinkState: opts.blinkState ?? 'open',
    open01: opts.open01 ?? 1,
    headwearMountSlot: showHat && raceSpec.hasCrownHeadwear ? 'crown' : null,
    activeHeadwearItemId: showHat && raceSpec.hasCrownHeadwear ? `${raceSpec.shortId}_headwear` : null,
    underHat: false,
    hatBrimY: lm.chinY + 0.725 * headH,
  });

  // Sculpt modular boots & race-specific attachments / species-unique parts
  const floatingAccentParts = [];
  if (!isBaseBody) {
    sculptOutfitBoots(brush, lm, bootHex, trimHex);
    if (showHat && raceSpec.hasCrownHeadwear) {
      sculptCircletBand(brush, lm, trimHex, eyeIrisHex);
    }
  }
  if (typeof raceSpec.sculptSpeciesParts === 'function') {
    const partMeta = raceSpec.sculptSpeciesParts(brush, lm, {
      isBaseBody,
      showHat,
      skinToneHex,
      hairColorHex,
      eyeIrisHex,
      tunicHex,
      trimHex,
      trouserHex,
      bootHex,
      grid,
    });
    if (partMeta && Array.isArray(partMeta.floatingAccentParts)) {
      floatingAccentParts.push(...partMeta.floatingAccentParts);
    }
  }

  const connectivity26 = analyzeConnectivity26(grid);
  const entryId = opts.actorId || opts.entryId || raceSpec.assetId;
  const paletteChannels = createPerInstancePaletteChannels({
    skinToneHex: toHexString(skinToneHex),
    hairColorHex: toHexString(hairColorHex),
    eyeIrisHex: toHexString(eyeIrisHex),
    eyebrowColorHex: toHexString(eyebrowColorHex),
    beardColorHex: toHexString(beardColorHex),
    fabricPrimaryHex: toHexString(tunicHex),
    fabricTrimHex: toHexString(trimHex),
    leatherHex: toHexString(bootHex),
    metalHex: toHexString(trimHex),
  });

  const contracts = createHumanoidContracts(entryId, sculpted.eyeSockets, sculpted.palette, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    bodyProfile: bodyCage.bodyProfile,
    bodyCage,
    expressionSpec: sculpted.headMeta.expressionSpec,
    paletteChannels,
    preserveMustache: Boolean(sculpted.components.beard),
    components: sculpted.components,
    hairCoexistence: sculpted.components.hair?.coexistenceState,
    expressionCollision: sculpted.expressionCollision,
    connectivity26,
    outfitId: resolvedMode.mode,
    equippedPieces: Object.freeze(isBaseBody ? [] : [`under_tunic_${raceSpec.shortId}`, `trousers_${raceSpec.shortId}`, `boots_${raceSpec.shortId}`]),
    clothParts: Object.freeze([]),
    protectedRegions: PROTECTED_BODY_REGIONS,
  });

  ctx?.inspectGrid?.(grid, 'root');
  const lod = Math.max(0, Math.min(2, Number(opts.lod ?? opts.lodLevel ?? 0) | 0));
  const handle = buildCraftAssetHandle(entryId, grid, {
    lodLevel: lod,
    aoStrength: opts.aoStrength ?? 0.90,
    heightGroundShade: opts.heightGroundShade ?? 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  if (handle && typeof handle === 'object' && Object.isExtensible(handle)) {
    handle.eyeSockets = sculpted.eyeSockets;
    handle.expressionSpec = sculpted.headMeta.expressionSpec;
    handle.bodyMask = bodyCage.bodyMask;
    handle.bones = bodyCage.skeletonBind;
    handle.sockets = bodyCage.sockets;
    handle.extensionAnchors = bodyCage.extensionAnchors;
    handle.speciesTaxonomy = raceSpec.speciesTaxonomy;
    handle.styleVariant = resolvedMode.mode;
    handle.paletteChannels = paletteChannels;
    handle.floatingAccentParts = Object.freeze(floatingAccentParts);
    handle.connectivity26 = connectivity26;
    handle.contracts = contracts;
  }
  attachHeadBoneAnchor(handle, lm, sculpted.eyeSockets);
  return handle;
}

export function createStyleVariants(raceSpec, buildVisualFn) {
  return Object.freeze({
    modular_v2: Object.freeze({
      id: 'modular_v2',
      label: `${raceSpec.name} (Modular V2)`,
      isDefault: true,
      buildVisual: (ctx = {}) => buildVisualFn({ ...ctx, styleVariant: 'modular_v2' }),
    }),
    modular_v2_base_body: Object.freeze({
      id: 'modular_v2_base_body',
      label: `${raceSpec.name} (Base Body)`,
      isDefault: false,
      buildVisual: (ctx = {}) => buildVisualFn({ ...ctx, styleVariant: 'modular_v2_base_body', showHat: false }),
    }),
    modular_v2_hat_off: Object.freeze({
      id: 'modular_v2_hat_off',
      label: `${raceSpec.name} (Hat Off)`,
      isDefault: false,
      buildVisual: (ctx = {}) => buildVisualFn({ ...ctx, styleVariant: 'modular_v2_hat_off', showHat: false }),
    }),
    legacy_welded_fallback: Object.freeze({
      id: 'legacy_welded_fallback',
      label: `${raceSpec.name} (Legacy Welded Fallback)`,
      isDefault: false,
      buildVisual: (ctx = {}) => buildVisualFn({ ...ctx, styleVariant: 'legacy_welded_fallback' }),
    }),
  });
}
