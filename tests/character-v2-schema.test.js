/**
 * @file tests/character-v2-schema.test.js
 * Comprehensive contract verification suite for WP-AC02:
 *   - data/characters/appearance.schema.json
 *   - data/characters/garment.schema.json
 *   - data/characters/rig_profiles.json
 *   - data/characters/slot_mapping.json
 *   - rust/seed_core/src/character_v2/mod.rs
 *   - rust/seed_core/src/character_v2/types.rs
 *
 * Verifies Draft 2020-12 JSON schemas, all 7 live Wave-8B hostSlots + gloves/hair hooks,
 * all 4 Opt tiers (G-OPT1 / G-OPT12 / G-OPT13 / G-OPT123), 20+5 canonical bones,
 * 18 bodyMask zones (with permanent HEAD/NECK/HAND_L/HAND_R protection), 9 base sockets +
 * 8 extension anchors, 16 misfiled Wave-8B hairstyles, 17 playable races, Rust-JSON parity,
 * and zero-emoji / zero-spaced-middle-dot character hygiene.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { BODY_REGIONS, FASHION_SLOTS, validateTextHygiene } from '../src/contracts/validators.js';
import {
  CANONICAL_HUMANOID_BONES,
  EXPRESSION_MATERIAL_CHANNELS,
} from '../src/content/packs/shared/FacialExpressionContract.js';
import { RACE_SPECS } from '../src/content/packs/races_classes/raceSpecs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const FILES = {
  appearanceSchema: 'data/characters/appearance.schema.json',
  garmentSchema: 'data/characters/garment.schema.json',
  rigProfiles: 'data/characters/rig_profiles.json',
  slotMapping: 'data/characters/slot_mapping.json',
  rustMod: 'rust/seed_core/src/character_v2/mod.rs',
  rustTypes: 'rust/seed_core/src/character_v2/types.rs',
  testFile: 'tests/character-v2-schema.test.js',
};

function readText(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
}

function readJson(relPath) {
  return JSON.parse(readText(relPath));
}

const appearanceSchema = readJson(FILES.appearanceSchema);
const garmentSchema = readJson(FILES.garmentSchema);
const rigProfiles = readJson(FILES.rigProfiles);
const slotMapping = readJson(FILES.slotMapping);
const rustTypesSrc = readText(FILES.rustTypes);
const rustModSrc = readText(FILES.rustMod);

/**
 * Strict Draft 2020-12 JSON Schema subset evaluator for deterministic, zero-dependency
 * contract verification of all character_v2 schemas and $defs.
 */
function resolveJsonPointer(root, ref) {
  if (ref === '#') return root;
  if (!ref.startsWith('#/')) {
    throw new Error(`Unsupported external $ref: ${ref}`);
  }
  const parts = ref.slice(2).split('/').map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'));
  let cur = root;
  for (const part of parts) {
    assert.ok(cur && typeof cur === 'object' && part in cur, `Unresolvable $ref ${ref}`);
    cur = cur[part];
  }
  return cur;
}

function validateAgainstSchema(rootSchema, schemaNode, value, instancePath = '$') {
  const errors = [];

  if (schemaNode.$ref) {
    const target = resolveJsonPointer(rootSchema, schemaNode.$ref);
    errors.push(...validateAgainstSchema(rootSchema, target, value, instancePath));
  }

  if (schemaNode.const !== undefined) {
    if (JSON.stringify(value) !== JSON.stringify(schemaNode.const)) {
      errors.push(`${instancePath}: expected const ${JSON.stringify(schemaNode.const)}, got ${JSON.stringify(value)}`);
    }
  }

  if (schemaNode.enum) {
    const ok = schemaNode.enum.some((opt) => JSON.stringify(opt) === JSON.stringify(value));
    if (!ok) {
      errors.push(`${instancePath}: value ${JSON.stringify(value)} not in enum`);
    }
  }

  if (schemaNode.oneOf) {
    const matches = schemaNode.oneOf.filter(
      (sub) => validateAgainstSchema(rootSchema, sub, value, instancePath).length === 0
    );
    if (matches.length !== 1) {
      errors.push(`${instancePath}: expected exactly 1 oneOf match, got ${matches.length}`);
    }
  }

  if (schemaNode.allOf) {
    for (const sub of schemaNode.allOf) {
      errors.push(...validateAgainstSchema(rootSchema, sub, value, instancePath));
    }
  }

  if (schemaNode.if && schemaNode.then) {
    const condErrors = validateAgainstSchema(rootSchema, schemaNode.if, value, instancePath);
    if (condErrors.length === 0) {
      errors.push(...validateAgainstSchema(rootSchema, schemaNode.then, value, instancePath));
    }
  }

  if (schemaNode.type) {
    const ok = checkJsonType(schemaNode.type, value);
    if (!ok) {
      errors.push(`${instancePath}: expected type ${schemaNode.type}, got ${value === null ? 'null' : typeof value}`);
      return errors;
    }
  }

  if (typeof value === 'string') {
    if (schemaNode.minLength !== undefined && value.length < schemaNode.minLength) {
      errors.push(`${instancePath}: length ${value.length} < minLength ${schemaNode.minLength}`);
    }
    if (schemaNode.maxLength !== undefined && value.length > schemaNode.maxLength) {
      errors.push(`${instancePath}: length ${value.length} > maxLength ${schemaNode.maxLength}`);
    }
    if (schemaNode.pattern !== undefined) {
      const re = new RegExp(schemaNode.pattern);
      if (!re.test(value)) {
        errors.push(`${instancePath}: "${value}" does not match ${schemaNode.pattern}`);
      }
    }
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      errors.push(`${instancePath}: non-finite number`);
    }
    if (schemaNode.minimum !== undefined && value < schemaNode.minimum) {
      errors.push(`${instancePath}: ${value} < minimum ${schemaNode.minimum}`);
    }
    if (schemaNode.maximum !== undefined && value > schemaNode.maximum) {
      errors.push(`${instancePath}: ${value} > maximum ${schemaNode.maximum}`);
    }
    if (schemaNode.exclusiveMinimum !== undefined && value <= schemaNode.exclusiveMinimum) {
      errors.push(`${instancePath}: ${value} <= exclusiveMinimum ${schemaNode.exclusiveMinimum}`);
    }
  }

  if (Array.isArray(value)) {
    if (schemaNode.minItems !== undefined && value.length < schemaNode.minItems) {
      errors.push(`${instancePath}: array length ${value.length} < minItems ${schemaNode.minItems}`);
    }
    if (schemaNode.maxItems !== undefined && value.length > schemaNode.maxItems) {
      errors.push(`${instancePath}: array length ${value.length} > maxItems ${schemaNode.maxItems}`);
    }
    if (schemaNode.uniqueItems) {
      const seen = new Set();
      for (let i = 0; i < value.length; i += 1) {
        const key = JSON.stringify(value[i]);
        if (seen.has(key)) {
          errors.push(`${instancePath}[${i}]: duplicate item ${key}`);
        }
        seen.add(key);
      }
    }
    if (schemaNode.prefixItems) {
      for (let i = 0; i < schemaNode.prefixItems.length && i < value.length; i += 1) {
        errors.push(
          ...validateAgainstSchema(rootSchema, schemaNode.prefixItems[i], value[i], `${instancePath}[${i}]`)
        );
      }
    }
    if (schemaNode.items) {
      for (let i = 0; i < value.length; i += 1) {
        errors.push(
          ...validateAgainstSchema(rootSchema, schemaNode.items, value[i], `${instancePath}[${i}]`)
        );
      }
    }
    if (schemaNode.contains) {
      const anyMatch = value.some(
        (el, i) => validateAgainstSchema(rootSchema, schemaNode.contains, el, `${instancePath}[${i}]`).length === 0
      );
      if (!anyMatch) {
        errors.push(`${instancePath}: array failed contains constraint`);
      }
    }
  }

  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    if (schemaNode.required) {
      for (const reqKey of schemaNode.required) {
        if (!(reqKey in value)) {
          errors.push(`${instancePath}: missing required property "${reqKey}"`);
        }
      }
    }
    const props = schemaNode.properties || {};
    for (const [key, propVal] of Object.entries(value)) {
      if (schemaNode.propertyNames) {
        errors.push(
          ...validateAgainstSchema(rootSchema, schemaNode.propertyNames, key, `${instancePath}.<key:${key}>`)
        );
      }
      if (key in props) {
        errors.push(...validateAgainstSchema(rootSchema, props[key], propVal, `${instancePath}.${key}`));
      } else if (schemaNode.additionalProperties === false) {
        errors.push(`${instancePath}.${key}: additional property forbidden`);
      } else if (schemaNode.additionalProperties && typeof schemaNode.additionalProperties === 'object') {
        errors.push(
          ...validateAgainstSchema(
            rootSchema,
            schemaNode.additionalProperties,
            propVal,
            `${instancePath}.${key}`
          )
        );
      }
    }
  }

  return errors;
}

function checkJsonType(expectedType, value) {
  switch (expectedType) {
    case 'object':
      return value !== null && typeof value === 'object' && !Array.isArray(value);
    case 'array':
      return Array.isArray(value);
    case 'string':
      return typeof value === 'string';
    case 'boolean':
      return typeof value === 'boolean';
    case 'null':
      return value === null;
    case 'integer':
      return typeof value === 'number' && Number.isInteger(value);
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    default:
      return false;
  }
}

function makeValidAppearanceRecipe(overrides = {}) {
  return {
    schemaVersion: 2,
    actorId: 'npc_steppe_0042',
    raceId: 'c2_rc_race_steppe_nomad_human',
    subraceId: 'sub_steppe_eagle_hunter',
    rigVersion: 'avatar20_face5_v2',
    rigProfileId: 'steppe_standard',
    bodyProfile: {
      profileId: 'steppe_standard',
      archetype: 'standard',
      heightPermille: 1000,
      shoulderPermille: 1030,
      waistPermille: 960,
      hipPermille: 1000,
      musclePermille: 1080,
    },
    heightScale: 1.0,
    heightCm: 176,
    facePresetId: 'steppe_face_02',
    hairstyleId: 'c6_rc_hair_twin_braids',
    eyebrowId: 'straight_02',
    beardId: null,
    earHornAttachmentId: 'human_default',
    speciesAttachments: [],
    skinToneHex: '#dca57c',
    hairColorHex: '#201916',
    eyeIrisHex: '#a16220',
    eyePupilStyle: 'round',
    eyebrowColorHex: '#1e1612',
    beardColorHex: null,
    tattooScarId: 'scar_left_cheek_02',
    marks: [
      {
        id: 'scar_left_cheek_02',
        kind: 'scar',
        anchor: 'face.cheek.L',
        colorId: 'scar_healed_01',
        colorHex: '#b17752',
      },
    ],
    paletteIds: {
      skin: 'skin_warm_04',
      hair: 'hair_umber_02',
      iris: 'iris_amber_03',
      brow: 'hair_umber_02',
    },
    paletteChannels: {
      skin_base: '#dca57c',
      hair_base: '#201916',
      iris_bright: '#d48532',
    },
    culturalWardrobeSeed: 2026122201,
    generatorVersion: 1,
    revision: 12,
    ...overrides,
  };
}

function makeClothPanel(overrides = {}) {
  return {
    id: 'cape_drape_main',
    socketId: 'cape.root',
    anchorBones: ['chest', 'shoulder.L', 'shoulder.R'],
    anchorOffset: [0, -0.02, -0.11],
    widthM: 0.62,
    heightM: 0.96,
    pinnedEdge: 'top',
    gridSize: [8, 10],
    thicknessM: 0.008,
    minClearanceM: 0.028,
    maxBackwardPenetrationM: 0,
    collisionCapsules: ['chest', 'upper_back', 'shoulder.L', 'shoulder.R', 'pelvis'],
    stiffness: 0.82,
    damping: 0.14,
    windDrag: 0.45,
    materialId: 'fabric',
    primaryHex: '#3b4a5e',
    trimHex: '#c8a654',
    ...overrides,
  };
}

function makeValidGarment(overrides = {}) {
  return {
    schemaVersion: 2,
    id: 'c3_sk_garment_sable_trim_brocade_deel',
    entryId: 'c3_sk_garment_sable_trim_brocade_deel',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    optTier: 'G-OPT1',
    voxelSizeMeters: 0.01,
    requiredBones: ['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    requiredSockets: [],
    coverageMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
    clearanceByRegionM: {
      CHEST: 0.023,
      BACK: 0.024,
      UPPER_ARM_L: 0.021,
      UPPER_ARM_R: 0.021,
    },
    shellOffsetMeters: 0.023,
    compatibleRigProfiles: ['steppe_standard', 'human_morningstar'],
    excludedTraits: [],
    accommodationIds: [],
    garmentParts: [
      {
        partId: 'deel_torso_shell',
        bone: 'chest',
        rigidity: 'semi_rigid',
        layer: 2,
        clearanceM: 0.023,
        voxelSizeMeters: 0.01,
        materialId: 'fabric',
        cuffThicknessM: 0.008,
        requiresClosedCrown: false,
        declaredOpenings: ['collar_neck', 'waist_hem'],
        splitSkirtSide: null,
        firstPersonVisible: true,
      },
    ],
    clothParts: [],
    paletteSlots: ['fabric_primary', 'fabric_trim'],
    hasSplitSkirt: false,
    hasDynamicCloth: false,
    ...overrides,
  };
}

test('rig_profiles.json freezes 20+5 bones, 9 base sockets + 8 extensions, 18 bodyMask zones, and 17 playable races', () => {
  assert.equal(rigProfiles.schemaVersion, 2);
  assert.equal(rigProfiles.rigVersion, 'avatar20_face5_v2');
  assert.equal(rigProfiles.coordinates.handedness, 'right-handed');
  assert.equal(rigProfiles.coordinates.up, '+Y');
  assert.equal(rigProfiles.coordinates.forward, '+Z');
  assert.equal(rigProfiles.coordinates.footPlaneY, 0);

  // 20 body + 5 facial canonical dot-camelCase bones matching FacialExpressionContract.js 1:1
  const bodyBoneIds = rigProfiles.canonicalBones.body.map((b) => b.id);
  const facialBoneIds = rigProfiles.canonicalBones.facial.map((b) => b.id);
  assert.deepEqual(bodyBoneIds, [...CANONICAL_HUMANOID_BONES.body]);
  assert.deepEqual(facialBoneIds, [...CANONICAL_HUMANOID_BONES.facial]);
  assert.equal(bodyBoneIds.length, 20);
  assert.equal(facialBoneIds.length, 5);
  assert.deepEqual(
    rigProfiles.canonicalBones.opt2SkirtExtensions.map((b) => b.id),
    ['skirt_F', 'skirt_B']
  );

  // Rev C3 semantic material IDs match Skill 22
  assert.equal(rigProfiles.headRevC3Standard.eyeCorneaMaterialId, EXPRESSION_MATERIAL_CHANNELS.eyeCornea.id);
  assert.equal(rigProfiles.headRevC3Standard.eyelidSkinMaterialId, EXPRESSION_MATERIAL_CHANNELS.eyelidSkin.id);
  assert.equal(rigProfiles.headRevC3Standard.skinLivingMaterialId, EXPRESSION_MATERIAL_CHANNELS.livingSkin.id);
  assert.equal(rigProfiles.headRevC3Standard.recessDepthV, 1);
  assert.equal(rigProfiles.headRevC3Standard.eyeWidthV, 4);
  assert.equal(rigProfiles.headRevC3Standard.eyeHeightV, 2);
  assert.deepEqual(rigProfiles.headRevC3Standard.blinkStates, ['open', 'half', 'closed']);

  // 9 base sockets + 8 extension anchors
  const baseSocketIds = rigProfiles.sockets.base.map((s) => s.id);
  const extAnchorIds = rigProfiles.sockets.extensions.map((s) => s.id);
  assert.deepEqual(baseSocketIds, [
    'grip.L',
    'grip.R',
    'belt.L',
    'belt.R',
    'back.high',
    'back.low',
    'cape.root',
    'head.crown',
    'head.face',
  ]);
  assert.deepEqual(extAnchorIds, [
    'head.scalp',
    'head.beard',
    'head.ear.L',
    'head.ear.R',
    'head.horn.L',
    'head.horn.R',
    'face.cheek.L',
    'face.cheek.R',
  ]);

  // 18 bodyMask regions matching HEAD + 17 BODY_REGIONS with exact 4 permanently protected zones
  const regionIds = rigProfiles.bodyMaskRegions.regions.map((r) => r.id);
  assert.equal(regionIds.length, 18);
  assert.deepEqual(new Set(regionIds), new Set(['HEAD', ...BODY_REGIONS]));
  assert.deepEqual(rigProfiles.bodyMaskRegions.permanentlyProtected, ['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
  assert.equal(rigProfiles.bodyMaskRegions.cullable.length, 14);
  for (const reg of rigProfiles.bodyMaskRegions.regions) {
    const shouldProtect = ['HEAD', 'NECK', 'HAND_L', 'HAND_R'].includes(reg.id);
    assert.equal(reg.protected, shouldProtect, `Region ${reg.id} protected flag mismatch`);
  }

  // Exact 17 playable races matching raceSpecs.js
  assert.equal(rigProfiles.playableRaces.length, 17);
  const raceIdsFromSpecs = RACE_SPECS.map((r) => r.id);
  const raceIdsFromRig = rigProfiles.playableRaces.map((r) => r.raceId);
  assert.deepEqual(raceIdsFromRig, raceIdsFromSpecs);
});

test('slot_mapping.json preserves all 7 Wave-8B hostSlots, 287 distribution, 4 layers, 4 Opt tiers, and 16 misfiled hairs', () => {
  assert.equal(slotMapping.schemaVersion, 2);

  const liveSlots = Object.keys(slotMapping.wave8bDistribution.byHostSlot);
  assert.equal(liveSlots.length, 7);
  assert.deepEqual(new Set(liveSlots), new Set(FASHION_SLOTS));

  const sumBySlot = Object.values(slotMapping.wave8bDistribution.byHostSlot).reduce((a, b) => a + b, 0);
  assert.equal(sumBySlot, 287);
  assert.equal(slotMapping.wave8bDistribution.totalGarments, 287);
  assert.equal(
    slotMapping.wave8bDistribution.headwearTrueHatCount + slotMapping.wave8bDistribution.headwearMisfiledHairCount,
    slotMapping.wave8bDistribution.byHostSlot.headwear_hat
  );

  const sumByOpt = Object.values(slotMapping.wave8bDistribution.byOptTier).reduce((a, b) => a + b, 0);
  assert.equal(sumByOpt, 287);
  assert.equal(
    slotMapping.wave8bDistribution.byOptTier['G-OPT12'] + slotMapping.wave8bDistribution.byOptTier['G-OPT123'],
    72
  );
  assert.equal(
    slotMapping.wave8bDistribution.byOptTier['G-OPT13'] + slotMapping.wave8bDistribution.byOptTier['G-OPT123'],
    83
  );
  assert.equal(slotMapping.wave8bDistribution.matrixBenchmarks.baseRaceMatrixCount, 287 * 17);
  assert.equal(slotMapping.wave8bDistribution.matrixBenchmarks.fullStatureMatrixCount, 287 * 17 * 3);

  // Strictly monotonic 4-layer concentric shell clearance hierarchy
  const layers = [1, 2, 3, 4].map((n) => slotMapping.shellLayers[String(n)]);
  assert.deepEqual(
    layers.map((l) => [l.minClearanceM, l.maxClearanceM]),
    [
      [0.008, 0.015],
      [0.018, 0.03],
      [0.032, 0.05],
      [0.052, 0.09],
    ]
  );
  for (let i = 0; i < layers.length - 1; i += 1) {
    assert.ok(layers[i].maxClearanceM < layers[i + 1].minClearanceM, 'Layers must be strictly separated');
  }

  // Dedicated hair vs headwear separation & exact 16 misfiled hairstyles
  const policy = slotMapping.hairVsHeadwearPolicy;
  assert.equal(policy.dedicatedHairMountSlot, 'hair');
  assert.equal(policy.coexistsWithHeadwear, true);
  assert.equal(policy.neverMutatesRecipeHairstyleId, true);
  assert.deepEqual(policy.renderVariants, [
    'hair.default',
    'hair.under_hat',
    'hair.under_helmet',
    'hair.hidden_regions',
  ]);
  assert.equal(policy.misfiledWave8bHairIds.length, 16);
  assert.equal(new Set(policy.misfiledWave8bHairIds).size, 16);

  // New gloves and hair extension hooks exist without polluting the 287 Wave-8B total
  assert.equal(slotMapping.hostSlotMappings.gloves.inWave8bDistribution, false);
  assert.equal(slotMapping.hostSlotMappings.gloves.liveWave8bCount, 0);
  assert.deepEqual(slotMapping.hostSlotMappings.gloves.neverCulls, ['HAND_L', 'HAND_R']);
  assert.equal(slotMapping.hostSlotMappings.hair.inWave8bDistribution, false);
  assert.equal(slotMapping.hostSlotMappings.hair.liveWave8bCount, 0);
  assert.deepEqual(slotMapping.hostSlotMappings.hair.neverCulls, ['HEAD']);
});

test('appearance.schema.json validates AppearanceRecipeV2, EquipmentLoadout, PublicAppearanceState, and rejects invalid payloads', () => {
  const validRecipe = makeValidAppearanceRecipe();
  assert.deepEqual(validateAgainstSchema(appearanceSchema, appearanceSchema, validRecipe), []);

  // Reject invalid hex color
  const badHex = makeValidAppearanceRecipe({ skinToneHex: 'dca57c' });
  assert.ok(validateAgainstSchema(appearanceSchema, appearanceSchema, badHex).length > 0);

  // Reject out-of-range heightScale
  const badHeight = makeValidAppearanceRecipe({ heightScale: 1.25 });
  assert.ok(validateAgainstSchema(appearanceSchema, appearanceSchema, badHeight).length > 0);

  // Reject legacy/unknown rigVersion
  const badRig = makeValidAppearanceRecipe({ rigVersion: 'legacy_cube_v1' });
  assert.ok(validateAgainstSchema(appearanceSchema, appearanceSchema, badRig).length > 0);

  // Reject unsafe seed integer > MAX_SAFE_INTEGER
  const badSeed = makeValidAppearanceRecipe({ culturalWardrobeSeed: -1 });
  assert.ok(validateAgainstSchema(appearanceSchema, appearanceSchema, badSeed).length > 0);

  // Validate EquipmentLoadout with 4-layer separation and hair coexistence
  const validLoadout = {
    schemaVersion: 2,
    actorId: 'npc_steppe_0042',
    revision: 13,
    inventorySlots: {
      headwear_hat: 'inst_hat_01',
      upper_outfit: 'inst_deel_01',
      lower_outfit: 'inst_trousers_01',
      cloak_backpiece: 'inst_cape_01',
      waist_ornament: 'inst_belt_01',
      face_accessory: null,
      footwear_shoes: 'inst_boots_01',
      gloves: 'inst_gloves_01',
      hair: 'inst_hair_braids_01',
    },
    wornLayers: {
      L1: {
        hair: {
          itemInstanceId: 'inst_hair_braids_01',
          garmentId: 'c6_rc_hair_twin_braids',
          hostSlot: 'headwear_hat',
          mountSlots: ['hair'],
          layer: 1,
        },
        under_top: {
          itemInstanceId: 'inst_linen_01',
          garmentId: 'steppe_deel_inner',
          hostSlot: 'upper_outfit',
          mountSlots: ['under_top'],
          layer: 1,
        },
      },
      L2: {
        hat: {
          itemInstanceId: 'inst_hat_01',
          garmentId: 'c2_ward_hat_morningstar_plumed_beret',
          hostSlot: 'headwear_hat',
          mountSlots: ['hat'],
          layer: 2,
        },
        outer_top: {
          itemInstanceId: 'inst_deel_01',
          garmentId: 'c3_sk_garment_sable_trim_brocade_deel',
          hostSlot: 'upper_outfit',
          mountSlots: ['outer_top'],
          layer: 2,
        },
      },
      L3: {
        belt: {
          itemInstanceId: 'inst_belt_01',
          garmentId: 'c4_mf_garment_herb_pouch_sash_apron',
          hostSlot: 'waist_ornament',
          mountSlots: ['belt', 'apron'],
          layer: 3,
        },
      },
      L4: {
        cape: {
          itemInstanceId: 'inst_cape_01',
          garmentId: 'c6_rc_cloak_fur_collar_mantle',
          hostSlot: 'cloak_backpiece',
          mountSlots: ['cape'],
          layer: 4,
        },
      },
    },
    hairState: {
      activeHairstyleId: 'c6_rc_hair_twin_braids',
      renderVariant: 'hair.under_hat',
      hiddenRegions: ['scalp_crown'],
      activeHeadwearItemId: 'inst_hat_01',
    },
  };
  assert.deepEqual(
    validateAgainstSchema(appearanceSchema, appearanceSchema.$defs.EquipmentLoadout, validLoadout),
    []
  );

  // PublicAppearanceState strictly forbids private inventory or server RNG leakage
  const validPublic = {
    actorPublicId: 'pub_steppe_0042',
    appearanceRevision: 13,
    appearanceRecipe: validRecipe,
    visibleEquipmentIds: {
      hair: 'c6_rc_hair_twin_braids',
      hat: 'c2_ward_hat_morningstar_plumed_beret',
      outer_top: 'c3_sk_garment_sable_trim_brocade_deel',
    },
    dyeParameters: { fabric_primary: '#234a6e' },
    rigVersion: 'avatar20_face5_v2',
    catalogVersion: '2026.12.22-w8b',
  };
  assert.deepEqual(
    validateAgainstSchema(appearanceSchema, appearanceSchema.$defs.PublicAppearanceState, validPublic),
    []
  );
  const leakyPublic = { ...validPublic, serverRngState: 12345 };
  assert.ok(
    validateAgainstSchema(appearanceSchema, appearanceSchema.$defs.PublicAppearanceState, leakyPublic).length > 0
  );
});

test('garment.schema.json validates all 7 Wave-8B hostSlots, gloves/hair hooks, and all 4 Opt tiers', () => {
  const cases = [
    // 1. upper_outfit (G-OPT1, L2)
    makeValidGarment(),
    // 2. lower_outfit (G-OPT12 split skirt, L2)
    makeValidGarment({
      id: 'c2_ward_lower_astral_layered_astrologer_skirt',
      entryId: 'c2_ward_lower_astral_layered_astrologer_skirt',
      hostSlot: 'lower_outfit',
      mountSlots: ['skirt'],
      layer: 2,
      optTier: 'G-OPT12',
      requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'skirt_F', 'skirt_B'],
      requiredSockets: ['pelvis'],
      coverageMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
      clearanceByRegionM: { PELVIS: 0.024, THIGH_L: 0.022, THIGH_R: 0.022 },
      shellOffsetMeters: 0.024,
      hasSplitSkirt: true,
      hasDynamicCloth: false,
    }),
    // 3. cloak_backpiece (G-OPT13 dynamic cloth, L4)
    makeValidGarment({
      id: 'c6_rc_cloak_fur_collar_mantle',
      entryId: 'c6_rc_cloak_fur_collar_mantle',
      hostSlot: 'cloak_backpiece',
      mountSlots: ['cape'],
      layer: 4,
      optTier: 'G-OPT13',
      requiredBones: ['chest', 'shoulder.L', 'shoulder.R'],
      requiredSockets: ['cape.root'],
      coverageMask: [],
      clearanceByRegionM: { BACK: 0.064 },
      shellOffsetMeters: 0.064,
      garmentParts: [
        {
          partId: 'mantle_yoke_clasp',
          bone: 'chest',
          rigidity: 'rigid',
          layer: 4,
          clearanceM: 0.064,
          voxelSizeMeters: 0.01,
          materialId: 'fur',
        },
      ],
      clothParts: [makeClothPanel()],
      hasSplitSkirt: false,
      hasDynamicCloth: true,
    }),
    // 4. waist_ornament (G-OPT123 combined Opt1+Opt2+Opt3, L3)
    makeValidGarment({
      id: 'c4_mf_garment_herb_pouch_sash_apron',
      entryId: 'c4_mf_garment_herb_pouch_sash_apron',
      hostSlot: 'waist_ornament',
      mountSlots: ['belt', 'apron'],
      layer: 3,
      optTier: 'G-OPT123',
      requiredBones: ['pelvis', 'skirt_F', 'skirt_B'],
      requiredSockets: ['belt.L', 'belt.R', 'pelvis'],
      coverageMask: ['PELVIS'],
      clearanceByRegionM: { PELVIS: 0.038 },
      shellOffsetMeters: 0.038,
      garmentParts: [
        {
          partId: 'gourd_sash_belt',
          bone: 'pelvis',
          rigidity: 'rigid',
          layer: 3,
          clearanceM: 0.038,
          voxelSizeMeters: 0.01,
          materialId: 'leather',
        },
      ],
      clothParts: [makeClothPanel({ id: 'herb_apron_ribbon', socketId: 'pelvis', anchorBones: ['pelvis', 'skirt_F'] })],
      hasSplitSkirt: true,
      hasDynamicCloth: true,
    }),
    // 5. headwear_hat misfiled Wave-8B hairstyle mounted to dedicated "hair" mountSlot (L1)
    makeValidGarment({
      id: 'c6_rc_hair_twin_braids',
      entryId: 'c6_rc_hair_twin_braids',
      hostSlot: 'headwear_hat',
      mountSlots: ['hair'],
      layer: 1,
      optTier: 'G-OPT1',
      requiredBones: ['head'],
      requiredSockets: ['head.scalp'],
      coverageMask: [],
      clearanceByRegionM: { HEAD: 0.012 },
      shellOffsetMeters: 0.012,
      garmentParts: [
        {
          partId: 'twin_braids_mesh',
          bone: 'head',
          rigidity: 'semi_rigid',
          layer: 1,
          clearanceM: 0.012,
          voxelSizeMeters: 0.01,
          materialId: 'fur',
        },
      ],
    }),
    // 6. face_accessory ear/horn extension anchor (L2)
    makeValidGarment({
      id: 'c6_rc_horn_carved_cuff',
      entryId: 'c6_rc_horn_carved_cuff',
      hostSlot: 'face_accessory',
      mountSlots: ['horn.L', 'horn.R'],
      layer: 2,
      optTier: 'G-OPT1',
      requiredBones: ['head'],
      requiredSockets: ['head.horn.L', 'head.horn.R'],
      coverageMask: [],
      clearanceByRegionM: { HEAD: 0.02 },
      shellOffsetMeters: 0.02,
      garmentParts: [
        {
          partId: 'horn_cuff_ring',
          bone: 'head',
          rigidity: 'rigid',
          layer: 2,
          clearanceM: 0.02,
          voxelSizeMeters: 0.01,
          materialId: 'brass',
        },
      ],
    }),
    // 7. footwear_shoes (L2)
    makeValidGarment({
      id: 'c3_sk_garment_upturned_steppe_riding_boots',
      entryId: 'c3_sk_garment_upturned_steppe_riding_boots',
      hostSlot: 'footwear_shoes',
      mountSlots: ['foot.L', 'foot.R'],
      layer: 2,
      optTier: 'G-OPT1',
      requiredBones: ['shin.L', 'foot.L', 'shin.R', 'foot.R'],
      requiredSockets: [],
      coverageMask: ['FOOT_L', 'FOOT_R'],
      clearanceByRegionM: { FOOT_L: 0.022, FOOT_R: 0.022 },
      shellOffsetMeters: 0.022,
      garmentParts: [
        {
          partId: 'steppe_boot_l',
          bone: 'foot.L',
          rigidity: 'rigid',
          layer: 2,
          clearanceM: 0.022,
          voxelSizeMeters: 0.01,
          materialId: 'leather',
        },
      ],
    }),
    // 8. New gloves hook (L2, preserving HAND_L / HAND_R)
    makeValidGarment({
      id: 'steppe_falconer_bracers',
      entryId: 'steppe_falconer_bracers',
      hostSlot: 'gloves',
      mountSlots: ['glove.L', 'glove.R', 'bracer.L', 'bracer.R'],
      layer: 2,
      optTier: 'G-OPT1',
      requiredBones: ['forearm.L', 'hand.L', 'forearm.R', 'hand.R'],
      requiredSockets: [],
      coverageMask: ['FOREARM_L', 'FOREARM_R'],
      preserveMask: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
      clearanceByRegionM: { FOREARM_L: 0.02, FOREARM_R: 0.02 },
      shellOffsetMeters: 0.02,
      gloveStyle: 'half_finger',
      garmentParts: [
        {
          partId: 'falconer_glove_l',
          bone: 'hand.L',
          rigidity: 'semi_rigid',
          layer: 2,
          clearanceM: 0.02,
          voxelSizeMeters: 0.01,
          materialId: 'leather',
          firstPersonVisible: true,
        },
      ],
    }),
    // 9. Dedicated native hair hook (L1)
    makeValidGarment({
      id: 'steppe_braid_03',
      entryId: 'steppe_braid_03',
      hostSlot: 'hair',
      mountSlots: ['hair'],
      layer: 1,
      optTier: 'G-OPT1',
      requiredBones: ['head'],
      requiredSockets: ['head.scalp'],
      coverageMask: [],
      preserveMask: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
      clearanceByRegionM: { HEAD: 0.01 },
      shellOffsetMeters: 0.01,
      garmentParts: [
        {
          partId: 'steppe_warrior_braid',
          bone: 'head',
          rigidity: 'semi_rigid',
          layer: 1,
          clearanceM: 0.01,
          voxelSizeMeters: 0.01,
          materialId: 'fur',
        },
      ],
    }),
  ];

  for (const garment of cases) {
    const errs = validateAgainstSchema(garmentSchema, garmentSchema, garment);
    assert.deepEqual(errs, [], `Garment ${garment.id} failed schema validation: ${errs.join('; ')}`);
  }
});

test('garment.schema.json rejects protected region culling, out-of-band layers, broken Opt2/Opt3, and illegal materials', () => {
  // 1. Permanent protection of HEAD / NECK / HAND_L / HAND_R in coverageMask
  for (const forbidden of ['HEAD', 'NECK', 'HAND_L', 'HAND_R']) {
    const bad = makeValidGarment({ coverageMask: ['CHEST', forbidden] });
    const errs = validateAgainstSchema(garmentSchema, garmentSchema, bad);
    assert.ok(errs.length > 0, `coverageMask with protected ${forbidden} must be rejected`);
  }

  // 2. Layer clearance band enforcement (L1 8-15mm, L2 18-30mm, L3 32-50mm, L4 52-90mm)
  assert.ok(validateAgainstSchema(garmentSchema, garmentSchema, makeValidGarment({ layer: 1, shellOffsetMeters: 0.02 })).length > 0);
  assert.ok(validateAgainstSchema(garmentSchema, garmentSchema, makeValidGarment({ layer: 2, shellOffsetMeters: 0.012 })).length > 0);
  assert.ok(validateAgainstSchema(garmentSchema, garmentSchema, makeValidGarment({ layer: 3, shellOffsetMeters: 0.06 })).length > 0);
  assert.ok(validateAgainstSchema(garmentSchema, garmentSchema, makeValidGarment({ layer: 4, shellOffsetMeters: 0.04 })).length > 0);

  // 3. G-OPT12 missing skirt_F / skirt_B rejected
  const badOpt12 = makeValidGarment({
    optTier: 'G-OPT12',
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
  });
  assert.ok(validateAgainstSchema(garmentSchema, garmentSchema, badOpt12).length > 0);

  // 4. G-OPT13 with empty clothParts rejected
  const badOpt13 = makeValidGarment({
    optTier: 'G-OPT13',
    clothParts: [],
  });
  assert.ok(validateAgainstSchema(garmentSchema, garmentSchema, badOpt13).length > 0);

  // 5. Cloth panel invariants: pinnedEdge === "top", minClearanceM >= 0.025, maxBackwardPenetrationM === 0
  assert.ok(
    validateAgainstSchema(
      garmentSchema,
      garmentSchema,
      makeValidGarment({ optTier: 'G-OPT13', clothParts: [makeClothPanel({ pinnedEdge: 'bottom' })] })
    ).length > 0
  );
  assert.ok(
    validateAgainstSchema(
      garmentSchema,
      garmentSchema,
      makeValidGarment({ optTier: 'G-OPT13', clothParts: [makeClothPanel({ minClearanceM: 0.02 })] })
    ).length > 0
  );
  assert.ok(
    validateAgainstSchema(
      garmentSchema,
      garmentSchema,
      makeValidGarment({ optTier: 'G-OPT13', clothParts: [makeClothPanel({ maxBackwardPenetrationM: 0.005 })] })
    ).length > 0
  );

  // 6. Forbidden matte_voxel / plaster garment materials rejected
  for (const badMat of ['matte_voxel', 'plaster']) {
    const bad = makeValidGarment({
      garmentParts: [
        {
          partId: 'bad_part',
          bone: 'chest',
          rigidity: 'rigid',
          layer: 2,
          clearanceM: 0.023,
          voxelSizeMeters: 0.01,
          materialId: badMat,
        },
      ],
    });
    assert.ok(validateAgainstSchema(garmentSchema, garmentSchema, bad).length > 0);
  }
});

test('garment.schema.json validates FitReport and PreparedLoadout envelopes', () => {
  const fitReport = {
    schemaVersion: 2,
    garmentId: 'c3_sk_garment_sable_trim_brocade_deel',
    raceId: 'c2_rc_race_steppe_nomad_human',
    rigProfileId: 'steppe_standard',
    archetype: 'standard',
    heightPermille: 1000,
    layer: 2,
    compatibilityStatus: 'native_fit',
    evidenceLevel: 'static_cage_clearance',
    measuredMinClearanceM: 0.021,
    measuredMaxPenetrationM: 0.0,
    maxPivotDriftM: 0.00005,
    maxWeightSumError: 0.00001,
    maxSoftWeightStep: 0.28,
    minCuffThicknessM: 0.008,
    protectedRegionsIntact: true,
    interLayerCollisions: 0,
    evaluatedPoses: ['idle', 'walk', 'crouch'],
    accommodationUsedId: null,
    violations: [],
    passed: true,
  };
  assert.deepEqual(validateAgainstSchema(garmentSchema, garmentSchema.$defs.FitReport, fitReport), []);

  const preparedLoadout = {
    schemaVersion: 2,
    commandId: 'cmd_equip_steppe_001',
    actorId: 'npc_steppe_0042',
    expectedRevision: 12,
    targetRevision: 13,
    transactionState: 'Prepared',
    rigVersion: 'avatar20_face5_v2',
    rigProfileId: 'steppe_standard',
    activeGarments: [
      {
        itemInstanceId: 'inst_deel_01',
        garmentId: 'c3_sk_garment_sable_trim_brocade_deel',
        hostSlot: 'upper_outfit',
        mountSlots: ['outer_top'],
        layer: 2,
        optTier: 'G-OPT1',
        shellOffsetMeters: 0.023,
        boneBindings: { chest: 0.023, spine: 0.023 },
        activeClothZones: [],
        fitReport,
      },
    ],
    hiddenBodyRegions: ['CHEST', 'BACK'],
    bodyMaskRefCounts: { CHEST: 1, BACK: 1 },
    hairState: {
      activeHairstyleId: 'c6_rc_hair_twin_braids',
      renderVariant: 'hair.default',
      hiddenRegions: [],
      activeHeadwearItemId: null,
    },
    firstPersonSync: {
      torsoItemId: 'inst_deel_01',
      cloakItemId: null,
      bracerItemId: null,
      gloveItemId: null,
      gloveStyle: 'none',
      sleevePrimaryHex: '#234a6e',
      sleeveTrimHex: '#c8a654',
    },
    replacedItemInstanceIds: [],
    fitReports: [fitReport],
    allFitsPassed: true,
  };
  assert.deepEqual(
    validateAgainstSchema(garmentSchema, garmentSchema.$defs.PreparedLoadout, preparedLoadout),
    []
  );

  // Reject hiddenBodyRegions attempting to hide protected HEAD
  const badPrepared = { ...preparedLoadout, hiddenBodyRegions: ['HEAD'] };
  assert.ok(
    validateAgainstSchema(garmentSchema, garmentSchema.$defs.PreparedLoadout, badPrepared).length > 0
  );
});

test('Rust character_v2 types.rs and mod.rs maintain exact 1:1 parity with JSON contracts', () => {
  // All 20+5 bones present in Rust types.rs
  for (const bone of [...rigProfiles.canonicalBones.body, ...rigProfiles.canonicalBones.facial]) {
    assert.ok(rustTypesSrc.includes(`"${bone.id}"`), `Rust types.rs missing canonical bone "${bone.id}"`);
  }
  // All 9 base sockets + 8 extension anchors present in Rust types.rs
  for (const sock of [...rigProfiles.sockets.base, ...rigProfiles.sockets.extensions]) {
    assert.ok(rustTypesSrc.includes(`"${sock.id}"`), `Rust types.rs missing socket/anchor "${sock.id}"`);
  }
  // All 18 bodyMask regions present in Rust types.rs
  for (const reg of rigProfiles.bodyMaskRegions.regions) {
    assert.ok(rustTypesSrc.includes(`"${reg.id}"`), `Rust types.rs missing bodyMask region "${reg.id}"`);
  }
  // All 16 misfiled Wave-8B hairstyles present in Rust types.rs
  for (const hairId of slotMapping.hairVsHeadwearPolicy.misfiledWave8bHairIds) {
    assert.ok(rustTypesSrc.includes(`"${hairId}"`), `Rust types.rs missing misfiled hair ID "${hairId}"`);
  }
  // All 7 live hostSlots + gloves + hair + 4 Opt tiers present
  for (const slot of Object.keys(slotMapping.hostSlotMappings)) {
    assert.ok(rustTypesSrc.includes(`"${slot}"`), `Rust types.rs missing hostSlot "${slot}"`);
  }
  for (const tier of ['G-OPT1', 'G-OPT12', 'G-OPT13', 'G-OPT123']) {
    assert.ok(rustTypesSrc.includes(`"${tier}"`), `Rust types.rs missing optTier "${tier}"`);
  }
  // Core public Rust contract types & validators exported
  for (const symbol of [
    'pub struct AppearanceRecipeV2',
    'pub struct EquipmentLoadout',
    'pub struct GarmentDescriptorV2',
    'pub struct FitReport',
    'pub struct PreparedLoadout',
  ]) {
    assert.ok(rustTypesSrc.includes(symbol), `Rust types.rs missing ${symbol}`);
  }
  for (const fnSym of [
    'pub fn validate_appearance_recipe',
    'pub fn validate_garment_descriptor',
    'pub fn validate_equipment_loadout',
    'pub fn validate_fit_report',
    'pub fn resolve_effective_mount_slots',
    'pub fn resolve_hair_coexistence',
    'pub fn build_prepared_loadout',
  ]) {
    assert.ok(rustModSrc.includes(fnSym), `Rust mod.rs missing ${fnSym}`);
  }
});

test('all 7 WP-AC02 files satisfy strict zero-emoji, zero-spaced-middle-dot, and zero-Three.js hygiene', () => {
  const emojiRe = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
  const spacedMiddleDotRe = /\s\u00b7|\u00b7\s/;
  const threeImportRe = /from\s+['"]three(?:\/|['"])/;

  for (const [key, relPath] of Object.entries(FILES)) {
    const content = readText(relPath);
    assert.equal(emojiRe.test(content), false, `${relPath} must contain zero Unicode emoji`);
    assert.equal(spacedMiddleDotRe.test(content), false, `${relPath} must contain zero spaced middle dots`);
    if (key !== 'testFile') {
      assert.equal(threeImportRe.test(content), false, `${relPath} must not import three`);
    }
  }

  for (const jsonObj of [appearanceSchema, garmentSchema, rigProfiles, slotMapping]) {
    const hygiene = validateTextHygiene(jsonObj);
    assert.equal(hygiene.ok, true, `JSON hygiene violation: ${JSON.stringify(hygiene.errors)}`);
  }
});
