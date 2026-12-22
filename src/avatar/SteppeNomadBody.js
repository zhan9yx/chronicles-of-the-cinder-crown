/**
 * @file src/avatar/SteppeNomadBody.js
 * Clean, reusable, bare/under-tunic modular Steppe Nomad Human base body (`WP-AC19`).
 *
 * Built strictly via `ReusableHumanoidAnatomyCore.js` + `HumanoidBodyCage.js` +
 * `HeadModule.js` + `AppearanceComponents.js`:
 *   - 0.010 m (10 mm) precision, ~7.1 head ratio, ~1.78 m standard stature (1.76 m skull crown)
 *   - 20 body + 5 facial canonical dot-camelCase bones (`avatar20_face5_v2`)
 *   - 9 base sockets + 8 pure-data head/face extension anchors
 *   - 18-zone `bodyMask` with permanent HEAD / NECK / HAND_L / HAND_R protection
 *   - Rev C3 symmetrical head with 4x2 Option B eyes (`eye_cornea=30`, `eyelid_skin=31`,
 *     `skin_living=32`), 3-state flush shutter blink, and 17 validated expressions
 *   - Full swappable face / hair / eyebrow / beard / ear-horn / tattoo-scar / skin / hairColor /
 *     eyeColor + Petite / Standard / Stout / Tall height & build morphs
 *   - ZERO hardcoded outer outfit, cloak, or weapon fused into the body mesh
 *   - ZERO `three` imports; zero top-level build calls
 */

import paletteSetsData from '../../data/characters/palette_sets.json' with { type: 'json' };
import {
  CANONICAL_BODY_REGION_IDS,
  DEFAULT_STEPPE_PALETTE,
  HUMANOID_MATERIAL_KEYS,
  RIG_VERSION,
  VOXEL_SIZE_METERS,
  VoxelCraftGrid,
  analyzeConnectivity26,
  buildBodyCage,
  buildCraftAssetHandle,
  clamp,
  computeScaledLandmarks,
  createHumanoidContracts,
  createMeterVoxelBrush,
  resolveBodyProfile,
  sculptReusableHumanoidCore,
} from './ReusableHumanoidAnatomyCore.js';
import {
  CANONICAL_BODY_BONES,
  CANONICAL_FACIAL_BONES,
  createPerInstancePaletteChannels,
  normalizeHexNumber,
} from './HumanoidBodyCage.js';
import {
  FACE_PRESET_IDS,
  REV_C3_EYE_SPEC,
} from './HeadModule.js';
import {
  BEARD_IDS,
  EAR_HORN_ATTACHMENT_IDS,
  EYEBROW_IDS,
  HAIRSTYLE_IDS,
  TATTOO_SCAR_IDS,
  resolveHairCoexistenceState,
} from './AppearanceComponents.js';

export const STEPPE_NOMAD_RACE_ID = 'c2_rc_race_steppe_nomad_human';
export const STEPPE_BODY_VOXEL_SIZE_METERS = VOXEL_SIZE_METERS;
export const STEPPE_STANDARD_STATURE_METERS = 1.78;
export const STEPPE_HEAD_RATIO_TARGET = 7.1;

export const STEPPE_SUPPORTED_BUILDS = Object.freeze([
  'petite',
  'standard',
  'stout',
  'tall',
]);

export const STEPPE_BODY_DEFAULTS = Object.freeze({
  raceId: STEPPE_NOMAD_RACE_ID,
  buildId: 'standard',
  heightScale: 1.0,
  facePresetId: 'steppe_heroic_01',
  hairstyleId: 'steppe_braid_03',
  eyebrowId: 'straight_02',
  beardId: null,
  earHornAttachmentId: 'human_default',
  tattooScarId: null,
  eyePupilStyle: 'round',
  skinToneHex: '#dca57c',
  hairColorHex: '#201916',
  eyeIrisHex: '#a16220',
  eyebrowColorHex: '#1e1612',
  beardColorHex: '#201916',
  expression: 'neutral',
  blinkState: 'open',
});

const SKIN_PALETTES_BY_ID = new Map(
  (paletteSetsData.skinPalettes || []).map((p) => [p.id, p])
);
const HAIR_PALETTES_BY_ID = new Map(
  (paletteSetsData.hairPalettes || []).map((p) => [p.id, p])
);
const EYE_PALETTES_BY_ID = new Map(
  (paletteSetsData.eyePalettes || []).map((p) => [p.id, p])
);
const REGIONAL_DYE_BY_ID = new Map(
  (paletteSetsData.regionalDyePalettes || []).map((p) => [p.id, p])
);

const FACE_PRESET_ALIASES = Object.freeze({
  steppe_face_01: 'steppe_heroic_01',
  steppe_face_03: 'heartland_oval_03',
  face_broad_steppe_04: 'nordic_square_04',
  face_oval_balanced_01: 'heartland_oval_03',
  face_square_jaw_02: 'nordic_square_04',
  face_high_cheek_03: 'steppe_face_02',
  face_angular_long_05: 'elven_refined_05',
  face_soft_round_06: 'heartland_oval_03',
  face_weathered_mariner_07: 'steppe_heroic_01',
  face_rugged_smith_12: 'hearth_broad_06',
});

const HAIRSTYLE_ALIASES = Object.freeze({
  steppe_braid_01: 'steppe_braid_03',
  steppe_braid_02: 'steppe_braid_03',
  hair_cropped_sailor_01: 'short_crop_01',
  hair_close_crop_05: 'shaved_close_07',
  hair_tied_forge_04: 'topknot_bun_05',
  hair_braided_crown_06: 'twin_braids_06',
  c6_rc_hair_high_ponytail: 'high_ponytail_02',
  c6_rc_hair_shoulder_long: 'shoulder_waves_04',
  c6_rc_hair_twin_braids: 'twin_braids_06',
  c6_rc_hair_wavy_short: 'short_crop_01',
  c7_cloth_hair_high_long_ponytail: 'high_ponytail_02',
  c7_cloth_hair_high_swordsman_topknot: 'topknot_bun_05',
  c7_cloth_hair_shoulder_twin_braids: 'twin_braids_06',
});

const EYEBROW_ALIASES = Object.freeze({
  brow_straight_01: 'straight_02',
  brow_straight_02: 'straight_02',
  brow_arched_03: 'arched_refined_01',
  brow_thick_bushy_04: 'thick_veteran_03',
  brow_angled_stern_05: 'stern_angled_04',
  brow_soft_curved_06: 'soft_slender_05',
});

const BEARD_ALIASES = Object.freeze({
  beard_short_stubble: 'stubble_shadow_04',
  beard_neat_trimmed: 'short_trimmed_01',
  beard_steppe_mustache: 'steppe_mustache_goatee_02',
  beard_steppe_twin_goatee: 'steppe_mustache_goatee_02',
  beard_full_sailor: 'full_ranger_03',
  beard_smith_braided: 'dwarf_braided_beard_01',
});

function resolvePresetId(rawId, validList, aliasMap, fallback) {
  if (rawId === null) return null;
  if (typeof rawId !== 'string' || rawId.trim().length === 0) return fallback;
  const trimmed = rawId.trim();
  if (validList.includes(trimmed)) return trimmed;
  if (Object.prototype.hasOwnProperty.call(aliasMap, trimmed)) {
    return aliasMap[trimmed];
  }
  return fallback;
}

/**
 * Looks up a regional dye palette from `data/characters/palette_sets.json` by ID.
 */
export function getRegionalDyePalette(paletteSetId) {
  if (!paletteSetId || typeof paletteSetId !== 'string') return null;
  return REGIONAL_DYE_BY_ID.get(paletteSetId.trim()) || null;
}

/**
 * Resolves a pure, deeply frozen Steppe Nomad appearance recipe + parametric bodyProfile
 * WITHOUT ever mutating the caller's input recipe (preserving saved `hairstyleId` across hat equip/unequip).
 */
export function resolveSteppeAppearanceRecipe(input = {}) {
  const opts = input && typeof input === 'object' ? input : {};
  const recipe = opts.appearanceRecipe && typeof opts.appearanceRecipe === 'object'
    ? opts.appearanceRecipe
    : {};
  const merged = { ...recipe, ...opts };

  const skinPal = merged.skinPaletteId ? SKIN_PALETTES_BY_ID.get(merged.skinPaletteId) : null;
  const hairPal = merged.hairPaletteId ? HAIR_PALETTES_BY_ID.get(merged.hairPaletteId) : null;
  const eyePal = merged.eyePaletteId ? EYE_PALETTES_BY_ID.get(merged.eyePaletteId) : null;

  const skinToneHex = merged.skinToneHex ?? merged.skinColorHex ?? skinPal?.skinBase ?? STEPPE_BODY_DEFAULTS.skinToneHex;
  const hairColorHex = merged.hairColorHex ?? hairPal?.hairBase ?? STEPPE_BODY_DEFAULTS.hairColorHex;
  const eyeIrisHex = merged.eyeIrisHex ?? merged.eyeColorHex ?? eyePal?.irisBright ?? STEPPE_BODY_DEFAULTS.eyeIrisHex;
  const eyebrowColorHex = merged.eyebrowColorHex ?? hairPal?.browColor ?? hairColorHex;
  const beardColorHex = merged.beardColorHex ?? hairPal?.beardColor ?? hairColorHex;

  const facePresetId = resolvePresetId(
    merged.facePresetId,
    FACE_PRESET_IDS,
    FACE_PRESET_ALIASES,
    STEPPE_BODY_DEFAULTS.facePresetId
  );
  const hairstyleId = merged.hairstyleId === null
    ? null
    : resolvePresetId(
        merged.hairstyleId,
        HAIRSTYLE_IDS,
        HAIRSTYLE_ALIASES,
        STEPPE_BODY_DEFAULTS.hairstyleId
      );
  const rawEyebrowId = merged.eyebrowId !== undefined ? merged.eyebrowId : merged.eyebrowPresetId;
  const eyebrowId = rawEyebrowId === null
    ? null
    : resolvePresetId(
        rawEyebrowId,
        EYEBROW_IDS,
        EYEBROW_ALIASES,
        STEPPE_BODY_DEFAULTS.eyebrowId
      );
  const rawBeardId = merged.beardId !== undefined ? merged.beardId : merged.beardPresetId;
  const beardId = rawBeardId === undefined || rawBeardId === null
    ? null
    : resolvePresetId(rawBeardId, BEARD_IDS, BEARD_ALIASES, null);
  const earHornAttachmentId = merged.earHornAttachmentId === null
    ? null
    : resolvePresetId(
        merged.earHornAttachmentId,
        EAR_HORN_ATTACHMENT_IDS,
        {},
        STEPPE_BODY_DEFAULTS.earHornAttachmentId
      );
  const rawTattooScarId = merged.tattooScarId !== undefined
    ? merged.tattooScarId
    : (merged.tattooId !== undefined ? merged.tattooId : merged.markId);
  const tattooScarId = rawTattooScarId === undefined || rawTattooScarId === null
    ? null
    : resolvePresetId(rawTattooScarId, TATTOO_SCAR_IDS, {}, null);

  const bodyProfile = resolveBodyProfile({
    raceId: merged.raceId || STEPPE_NOMAD_RACE_ID,
    buildId: merged.buildId,
    profileId: merged.profileId,
    archetype: merged.archetype,
    heightScale: merged.heightScale,
    heightPermille: merged.heightPermille,
    shoulderPermille: merged.shoulderPermille,
    waistPermille: merged.waistPermille,
    hipPermille: merged.hipPermille,
    musclePermille: merged.musclePermille,
    bodyProfile: merged.bodyProfile,
  });

  const headwearMountSlot = merged.headwearMountSlot ?? (merged.underHelmet ? 'helmet' : merged.underHat ? 'hat' : null);
  const hairCoexistence = hairstyleId
    ? resolveHairCoexistenceState({
        hairstyleId,
        headwearMountSlot,
        activeHeadwearItemId: merged.activeHeadwearItemId ?? null,
        requestedVariant: merged.hairVariant ?? null,
        hiddenRegions: merged.hiddenRegions ?? null,
      })
    : Object.freeze({
        activeHairstyleId: null,
        renderVariant: 'hair.default',
        hiddenRegions: Object.freeze([]),
        activeHeadwearItemId: merged.activeHeadwearItemId ?? null,
        mutatesRecipeHairstyleIdOnHatEquip: false,
      });

  return Object.freeze({
    raceId: bodyProfile.raceId,
    buildId: bodyProfile.buildId,
    heightScale: bodyProfile.heightScale,
    facePresetId,
    hairstyleId,
    eyebrowId,
    beardId,
    earHornAttachmentId,
    tattooScarId,
    marks: Array.isArray(merged.marks) ? Object.freeze(merged.marks.map((m) => Object.freeze({ ...m }))) : Object.freeze([]),
    eyePupilStyle: merged.eyePupilStyle || STEPPE_BODY_DEFAULTS.eyePupilStyle,
    skinToneHex,
    hairColorHex,
    eyeIrisHex,
    eyebrowColorHex,
    beardColorHex,
    markColorHex: merged.markColorHex ?? null,
    expression: merged.expression ?? merged.preset ?? STEPPE_BODY_DEFAULTS.expression,
    blend01: Number.isFinite(merged.blend01) ? clamp(merged.blend01, 0, 1) : 1.0,
    blinkState: merged.blinkState,
    open01: Number.isFinite(merged.open01)
      ? merged.open01
      : Number.isFinite(merged.eyelidOpen01)
        ? merged.eyelidOpen01
        : undefined,
    talkAmplitude01: Number.isFinite(merged.talkAmplitude01) ? merged.talkAmplitude01 : undefined,
    bodyProfile,
    hairCoexistence,
  });
}

/**
 * Computes deterministic, symmetry-aligned 0.010 m voxel grid dimensions accommodating
 * Petite/Standard/Stout/Tall builds plus layered hats, plumes, cloaks, and quivers.
 */
export function computeSteppeCanvasLayout(bodyProfileInput = null, options = {}) {
  const vs = options.voxelSizeMeters ?? STEPPE_BODY_VOXEL_SIZE_METERS;
  const bodyProfile = bodyProfileInput && bodyProfileInput.scales
    ? bodyProfileInput
    : resolveBodyProfile({ raceId: STEPPE_NOMAD_RACE_ID, ...(bodyProfileInput || {}) });
  const lm = computeScaledLandmarks(bodyProfile);

  const extraHeadroomM = options.extraHeadroomM ?? 0.24;
  const extraHalfXM = options.extraHalfXM ?? 0.20;
  const extraHalfZM = options.extraHalfZM ?? 0.48;

  const maxHalfX = Math.max(0.52, lm.arm.wrist[0] + extraHalfXM);
  const maxY = Math.max(2.04, lm.hairCrownY + extraHeadroomM);
  const maxHalfZ = Math.max(0.48, extraHalfZM * Math.max(0.95, bodyProfile.scales.depthZ));

  const halfXV = Math.min(72, Math.ceil(maxHalfX / vs) + 2);
  const halfZV = Math.min(68, Math.ceil(maxHalfZ / vs) + 2);
  const dimX = Math.min(256, halfXV * 2);
  const dimY = Math.min(256, Math.ceil(maxY / vs) + 4);
  const dimZ = Math.min(256, halfZV * 2);
  const cx = Math.floor(dimX / 2);
  const cz = Math.floor(dimZ / 2);

  return Object.freeze({
    voxelSizeMeters: vs,
    dimX,
    dimY,
    dimZ,
    cx,
    cz,
  });
}

/**
 * Sculpts ONLY the clean bare/under-tunic modular Steppe Nomad body + Rev C3 head +
 * appearance components onto `brush` (ZERO hardcoded outer outfit or welded gear).
 */
export function sculptSteppeNomadBody(brush, options = {}) {
  const resolved = resolveSteppeAppearanceRecipe(options);
  const bodyProfile = resolved.bodyProfile;
  const bodyCage = options.bodyCage || buildBodyCage(bodyProfile);
  const lm = bodyCage.landmarks;

  const sculpted = sculptReusableHumanoidCore(brush, {
    bodyProfile,
    landmarks: lm,
    attireMode: options.attireMode || 'base_anatomy',
    hideBaseBoots: Boolean(options.hideBaseBoots),
    underTunicMainHex: options.underTunicMainHex ?? DEFAULT_STEPPE_PALETTE.underTunicMainHex,
    underTunicShadeHex: options.underTunicShadeHex ?? DEFAULT_STEPPE_PALETTE.underTunicShadeHex,
    underTunicTrimHex: options.underTunicTrimHex ?? DEFAULT_STEPPE_PALETTE.underTunicTrimHex,
    trouserMainHex: options.trouserMainHex ?? DEFAULT_STEPPE_PALETTE.underTrouserMainHex,
    trouserShadeHex: options.trouserShadeHex ?? DEFAULT_STEPPE_PALETTE.underTrouserShadeHex,
    facePresetId: resolved.facePresetId,
    hairstyleId: resolved.hairstyleId,
    eyebrowId: resolved.eyebrowId,
    beardId: resolved.beardId,
    earHornAttachmentId: resolved.earHornAttachmentId,
    tattooScarId: resolved.tattooScarId,
    marks: resolved.marks,
    eyePupilStyle: resolved.eyePupilStyle,
    skinToneHex: resolved.skinToneHex,
    hairColorHex: resolved.hairColorHex,
    eyeIrisHex: resolved.eyeIrisHex,
    eyebrowColorHex: resolved.eyebrowColorHex,
    beardColorHex: resolved.beardColorHex,
    markColorHex: resolved.markColorHex,
    expression: resolved.expression,
    blend01: resolved.blend01,
    blinkState: resolved.blinkState,
    open01: resolved.open01,
    talkAmplitude01: resolved.talkAmplitude01,
    headwearMountSlot: options.headwearMountSlot,
    activeHeadwearItemId: options.activeHeadwearItemId,
    hairVariant: options.hairVariant ?? resolved.hairCoexistence.renderVariant,
    underHat: options.underHat ?? (resolved.hairCoexistence.renderVariant === 'hair.under_hat'),
    underHelmet: options.underHelmet ?? (resolved.hairCoexistence.renderVariant === 'hair.under_helmet'),
    hatBrimY: options.hatBrimY,
    helmetRimY: options.helmetRimY,
    hiddenRegions: options.hiddenRegions,
  });

  return {
    resolvedRecipe: resolved,
    bodyProfile,
    bodyCage,
    landmarks: lm,
    eyeSockets: sculpted.eyeSockets,
    headMeta: sculpted.headMeta,
    palette: sculpted.palette,
    components: sculpted.components,
    hairCoexistence: sculpted.components.hair?.coexistenceState || resolved.hairCoexistence,
    expressionCollision: sculpted.expressionCollision,
  };
}

/**
 * Attaches a lightweight pure-data `head` BoneAnchor node to `handle.object3D.children` so
 * downstream viewers, exporters, and contact-sheet renderers resolve head-local `eyeSockets`
 * to exact millimeter world coordinates even on asymmetric outfits (zero Three.js imports).
 */
export function attachHeadBoneAnchor(handle, landmarks, eyeSockets) {
  if (!handle?.object3D || !Array.isArray(handle.object3D.children)) return handle;
  if (handle.object3D.children.some((c) => c && c.name === 'head')) return handle;

  let hx = 0;
  let hy = landmarks?.chinY ?? 1.498;
  let hz = 0;

  const eyeBuf = Array.isArray(handle.object3D.buffers)
    ? handle.object3D.buffers.find((b) => b && b.materialKey === 'eye_cornea' && b.positions && b.positions.length >= 3)
    : null;
  if (eyeBuf && Array.isArray(eyeSockets) && eyeSockets.length > 0) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    const pos = eyeBuf.positions;
    for (let i = 0; i < pos.length; i += 3) {
      const px = pos[i];
      const py = pos[i + 1];
      const pz = pos[i + 2];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
      if (pz < minZ) minZ = pz;
      if (pz > maxZ) maxZ = pz;
    }
    if (Number.isFinite(minX)) {
      let lx = 0;
      let ly = 0;
      let lz = 0;
      for (const s of eyeSockets) {
        lx += Number(s?.center?.[0] ?? 0);
        ly += Number(s?.center?.[1] ?? 0);
        lz += Number(s?.center?.[2] ?? 0);
      }
      const n = eyeSockets.length;
      hx = (minX + maxX) * 0.5 - lx / n;
      hy = (minY + maxY) * 0.5 - ly / n;
      hz = (minZ + maxZ) * 0.5 - lz / n;
    }
  }

  handle.object3D.children.push({
    name: 'head',
    isObject3D: true,
    type: 'BoneAnchor',
    position: { x: hx, y: hy, z: hz },
    children: [],
  });
  return handle;
}

/**
 * Builds an isolated, reusable bare/under-tunic Steppe Nomad Human body grid and complete
 * Skill 22 pure-data contracts (ZERO welded gear, ZERO `three` imports).
 */
export function buildSteppeNomadBody(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const resolved = resolveSteppeAppearanceRecipe(opts);
  const bodyProfile = resolved.bodyProfile;
  const bodyCage = buildBodyCage(bodyProfile);
  const layout = computeSteppeCanvasLayout(bodyProfile, opts);

  const grid = new VoxelCraftGrid(layout.dimX, layout.dimY, layout.dimZ, {
    voxelSizeMeters: layout.voxelSizeMeters,
    materialKeys: [...HUMANOID_MATERIAL_KEYS],
  });
  const brush = createMeterVoxelBrush(grid, layout.cx, layout.cz, layout.voxelSizeMeters);

  const sculpted = sculptSteppeNomadBody(brush, {
    ...opts,
    bodyProfile,
    bodyCage,
  });

  const connectivity26 = analyzeConnectivity26(grid);
  const paletteChannels = createPerInstancePaletteChannels({
    skinToneHex: resolved.skinToneHex,
    hairColorHex: resolved.hairColorHex,
    eyeIrisHex: resolved.eyeIrisHex,
    eyebrowColorHex: resolved.eyebrowColorHex,
    beardColorHex: resolved.beardColorHex,
    fabricPrimaryHex: opts.underTunicMainHex ?? DEFAULT_STEPPE_PALETTE.underTunicMainHex,
    fabricTrimHex: opts.underTunicTrimHex ?? DEFAULT_STEPPE_PALETTE.underTunicTrimHex,
    leatherHex: DEFAULT_STEPPE_PALETTE.underBeltHex,
    metalHex: DEFAULT_STEPPE_PALETTE.brassHex,
  });

  const entryId = opts.actorId || opts.entryId || STEPPE_NOMAD_RACE_ID;
  const contracts = createHumanoidContracts(entryId, sculpted.eyeSockets, sculpted.palette, {
    voxelSizeMeters: layout.voxelSizeMeters,
    bodyProfile,
    bodyCage,
    expressionSpec: sculpted.headMeta.expressionSpec,
    paletteChannels,
    preserveMustache: Boolean(sculpted.components.beard),
    components: sculpted.components,
    hairCoexistence: sculpted.hairCoexistence,
    expressionCollision: sculpted.expressionCollision,
    connectivity26,
    fittedUnderTunic: true,
    hasWeldedGear: false,
  });

  const allBoneNames = [
    ...CANONICAL_BODY_BONES.map((b) => b.id),
    ...CANONICAL_FACIAL_BONES.map((b) => b.id),
  ];
  const baseSocketNames = Object.keys(bodyCage.sockets);
  const extensionAnchorNames = Object.keys(bodyCage.extensionAnchors);

  // Measure real anatomical neck width directly at (clavicleY + chinY) / 2
  const lm = bodyCage.landmarks;
  const neckMidY = Math.min(
    grid.dimY - 1,
    Math.max(0, Math.round(((lm.clavicleY + lm.chinY) * 0.5) / layout.voxelSizeMeters))
  );
  let neckMinX = grid.dimX;
  let neckMaxX = -1;
  for (let iz = 0; iz < grid.dimZ; iz += 1) {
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

  return {
    entryId,
    grid,
    brush,
    cx: layout.cx,
    cz: layout.cz,
    voxelSizeMeters: layout.voxelSizeMeters,
    appearanceRecipe: resolved,
    bodyProfile,
    bodyCage,
    landmarks: lm,
    headMeta: sculpted.headMeta,
    eyeSockets: sculpted.eyeSockets,
    components: sculpted.components,
    hairCoexistence: sculpted.hairCoexistence,
    expressionCollision: sculpted.expressionCollision,
    connectivity26,
    paletteChannels,
    contracts,
    measuredNeckWidthMeters: neckWidthMeters,
    toStandardCheckSubject(overrides = {}) {
      const isNonStandard = bodyProfile.heightScale < 0.94 || bodyProfile.heightScale > 1.08;
      return {
        entryId,
        category: 'humanoid_body',
        standardId: 'humanoid.body',
        voxelSizeMeters: layout.voxelSizeMeters,
        raceSizeTier: bodyProfile.sizeTier,
        raceStoutOverride: isNonStandard,
        grid,
        anatomyMetrics: {
          headRatio: bodyProfile.headRatio,
          neckWidthMeters,
        },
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
    toAssetHandle(handleOpts = {}) {
      const lod = Math.max(0, Math.min(2, Number(handleOpts.lod ?? handleOpts.lodLevel ?? 0) | 0));
      const handle = buildCraftAssetHandle(entryId, grid, {
        lodLevel: lod,
        aoStrength: handleOpts.aoStrength ?? 0.90,
        heightGroundShade: handleOpts.heightGroundShade ?? 0.06,
        pivotOrigin: 'feet_bottom_center',
      });
      if (handle && typeof handle === 'object' && Object.isExtensible(handle)) {
        handle.eyeSockets = sculpted.eyeSockets;
        handle.expressionSpec = sculpted.headMeta.expressionSpec;
        handle.bodyMask = bodyCage.bodyMask;
        handle.bones = bodyCage.skeletonBind;
        handle.sockets = bodyCage.sockets;
        handle.extensionAnchors = bodyCage.extensionAnchors;
        handle.appearanceRecipe = resolved;
        handle.hairCoexistence = sculpted.hairCoexistence;
      }
      attachHeadBoneAnchor(handle, lm, sculpted.eyeSockets);
      return handle;
    },
  };
}

/**
 * Lazy showcase entry point returning a pure-data craft handle for the bare Steppe Nomad body.
 */
export function buildVisual(ctx = {}) {
  const built = buildSteppeNomadBody(ctx);
  ctx?.inspectGrid?.(built.grid, 'root');
  return built.toAssetHandle(ctx);
}

export {
  HUMANOID_MATERIAL_KEYS,
  REV_C3_EYE_SPEC,
  RIG_VERSION,
  normalizeHexNumber,
};

export default Object.freeze({
  raceId: STEPPE_NOMAD_RACE_ID,
  voxelSizeMeters: STEPPE_BODY_VOXEL_SIZE_METERS,
  defaults: STEPPE_BODY_DEFAULTS,
  supportedBuilds: STEPPE_SUPPORTED_BUILDS,
  resolveSteppeAppearanceRecipe,
  computeSteppeCanvasLayout,
  sculptSteppeNomadBody,
  buildSteppeNomadBody,
  buildVisual,
});
