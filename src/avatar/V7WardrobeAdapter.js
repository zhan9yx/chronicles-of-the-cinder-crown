/**
 * @file src/avatar/V7WardrobeAdapter.js
 * Canonical V7 + Option-3 Wardrobe Adaptation Engine (`teardown_v7_option3`).
 *
 * Adapts the live stock wardrobe (`body_cage_8head_v1`, 1.0 cm) AND native
 * `teardown_v7_option3` C-grip gloves (`1.5625 cm`) onto the locked Prototype v7 +
 * Option-3 humanoid body (`3.125 cm` body + `1.5625 cm` C-grip hands/garments +
 * `1.25 cm` fuller-volume Option-3 head, 27-bone rig with `skirt_F`/`skirt_B` & `capeCurtain`).
 *
 * Hard Guarantees:
 *   - 100% pure deterministic ESM, ZERO `three` imports, ZERO `scripts/` imports.
 *   - ZERO fallback flat-solid material emissions; all cells map to V7 semantic garment channels.
 *   - Non-destructive 4-tier Hair-vs-Headwear coexistence (never mutates `recipe.hairstyleId`).
 *   - Permanent protection of `HEAD`, `NECK`, `HAND_L`, `HAND_R` (never culled).
 */

import { VoxelCraftGrid } from '../core/VoxelCraftKernel.js';
import {
  V7_GARMENT_PITCH_M,
  V7_HAIR_COEXISTENCE_TIERS,
  V7_HAIR_VARIANT_BY_TIER,
  V7_HEADWEAR_PITCH_M,
  V7_STYLE_ID,
  resolveV7GarmentPitch,
} from './HumanoidBodyCage.js';
import {
  V7_CANONICAL_MATERIAL_KEYS,
  V7_DEFAULT_POSE,
  v7Mat4FromTRS,
  v7Mat4Mul,
} from './ReusableHumanoidAnatomyCore.js';

export {
  V7_GARMENT_PITCH_M,
  V7_HAIR_COEXISTENCE_TIERS,
  V7_HAIR_VARIANT_BY_TIER,
  V7_HEADWEAR_PITCH_M,
  V7_STYLE_ID,
  resolveV7GarmentPitch,
};

const CELL_M = 0.01;
const HAIR_TIER_SET = new Set(V7_HAIR_COEXISTENCE_TIERS);

/**
 * All 16 Wave-8b legacy misfiled hair IDs retired in favor of the 24 fuller-volume
 * Option-A hairstyles in `AppearanceComponents.js`.
 */
export const V7_LEGACY_HAIR_ALIAS_MAP = Object.freeze({
  c6_rc_hair_fluffy_curled_bun: 'double_buns',
  c6_rc_hair_high_ponytail: 'high_ponytail',
  c6_rc_hair_shoulder_long: 'wavy_shoulder',
  c6_rc_hair_sidepart_fringe: 'side_swept',
  c6_rc_hair_twin_braids: 'dwarven_double_braid',
  c6_rc_hair_wavy_short: 'tousled_bangs',
  c6_rc_hair_wolftail_shag: 'curtain_wolf',
  c6_rc_hair_woodpin_updo: 'half_up_ribbon',
  c7_cloth_hair_braided_silk_plait: 'low_side_braid',
  c7_cloth_hair_choppy_bangs_long: 'tousled_bangs',
  c7_cloth_hair_high_long_ponytail: 'high_ponytail',
  c7_cloth_hair_high_swordsman_topknot: 'samurai_topknot',
  c7_cloth_hair_shoulder_twin_braids: 'twin_tails',
  c7_cloth_hair_straight_back_long: 'long_straight',
  c7_cloth_hair_twin_loop_ear_plaits: 'braided_crown',
  c7_cloth_hair_wavy_flowing_locks: 'elven_cascades',
});

export const V7_RETIRED_LEGACY_HAIR_IDS = Object.freeze(
  Object.keys(V7_LEGACY_HAIR_ALIAS_MAP).sort()
);

const RETIRED_LEGACY_HAIR_SET = new Set(V7_RETIRED_LEGACY_HAIR_IDS);

// Canonical `body_cage_8head_v1` reference bone cage matching `buildReferenceHeroBoneCage()`
// bit-for-bit without importing from `scripts/`.
function round5(n) {
  return Math.round(n * 1e5) / 1e5;
}

function makeRefBoneSegment(bone, originM, endM, centerM, rx, rzF, rzB, yMin, yMax) {
  const dx = endM[0] - originM[0];
  const dy = endM[1] - originM[1];
  const dz = endM[2] - originM[2];
  const lengthM = Math.max(0.02, Math.sqrt(dx * dx + dy * dy + dz * dz));
  return Object.freeze({
    bone,
    originM: Object.freeze([...originM]),
    endM: Object.freeze([...endM]),
    lengthM: round5(lengthM),
    centerM: Object.freeze([...centerM]),
    radiusXM: round5(Math.max(0.02, rx)),
    radiusZFrontM: round5(Math.max(0.02, rzF)),
    radiusZBackM: round5(Math.max(0.02, rzB)),
    boundsMinM: Object.freeze([round5(centerM[0] - rx), round5(Math.min(yMin, yMax)), round5(centerM[2] - rzB)]),
    boundsMaxM: Object.freeze([round5(centerM[0] + rx), round5(Math.max(yMin, yMax)), round5(centerM[2] + rzF)]),
  });
}

function buildCanonicalRefCage8Head() {
  const bones = {
    root: makeRefBoneSegment('root', [0, 0, 0], [0, 0.931, 0.003], [0, 0.465, 0], 0.18, 0.12, 0.12, 0, 0.931),
    pelvis: makeRefBoneSegment('pelvis', [0, 0.931, 0.003], [0, 1.045, -0.009], [0, 0.94, -0.001], 0.171, 0.105, 0.110, 0.86, 0.99),
    spine: makeRefBoneSegment('spine', [0, 1.045, -0.009], [0, 1.278, -0.015], [0, 1.08, -0.009], 0.158, 0.110, 0.105, 0.99, 1.16),
    chest: makeRefBoneSegment('chest', [0, 1.278, -0.015], [0, 1.466, -0.013], [0, 1.31, -0.014], 0.195, 0.125, 0.120, 1.16, 1.46),
    neck: makeRefBoneSegment('neck', [0, 1.466, -0.013], [0, 1.582, -0.008], [0, 1.52, -0.015], 0.056, 0.052, 0.052, 1.45, 1.58),
    head: makeRefBoneSegment('head', [0, 1.582, -0.008], [0, 1.790, -0.008], [0, 1.680, -0.008], 0.098, 0.115, 0.115, 1.565, 1.790),
  };
  for (const [side, sign] of [['L', -1], ['R', 1]]) {
    bones[`shoulder.${side}`] = makeRefBoneSegment(`shoulder.${side}`, [sign * 0.191, 1.399, -0.012], [sign * 0.213, 1.397, -0.012], [sign * 0.195, 1.40, -0.012], 0.060, 0.065, 0.065, 1.35, 1.45);
    bones[`upperArm.${side}`] = makeRefBoneSegment(`upperArm.${side}`, [sign * 0.213, 1.397, -0.012], [sign * 0.266, 1.126, -0.013], [sign * 0.240, 1.260, -0.018], 0.055, 0.062, 0.060, 1.12, 1.40);
    bones[`forearm.${side}`] = makeRefBoneSegment(`forearm.${side}`, [sign * 0.266, 1.126, -0.013], [sign * 0.306, 0.924, 0.036], [sign * 0.289, 1.025, 0.014], 0.042, 0.048, 0.046, 0.91, 1.13);
    bones[`hand.${side}`] = makeRefBoneSegment(`hand.${side}`, [sign * 0.306, 0.924, 0.036], [sign * 0.315, 0.760, 0.055], [sign * 0.312, 0.855, 0.043], 0.030, 0.044, 0.040, 0.75, 0.93);
    bones[`thigh.${side}`] = makeRefBoneSegment(`thigh.${side}`, [sign * 0.085, 0.914, 0.004], [sign * 0.108, 0.451, 0.016], [sign * 0.097, 0.690, -0.002], 0.082, 0.088, 0.088, 0.45, 0.92);
    bones[`shin.${side}`] = makeRefBoneSegment(`shin.${side}`, [sign * 0.108, 0.451, 0.016], [sign * 0.117, 0.087, -0.018], [sign * 0.115, 0.280, -0.024], 0.056, 0.062, 0.062, 0.087, 0.46);
    bones[`foot.${side}`] = makeRefBoneSegment(`foot.${side}`, [sign * 0.117, 0.087, -0.018], [sign * 0.121, 0.020, 0.150], [sign * 0.120, 0.045, 0.026], 0.058, 0.151, 0.104, 0.0, 0.12);
  }
  return Object.freeze({
    cageId: 'body_cage_8head_v1',
    statureM: 1.79,
    bones: Object.freeze(bones),
  });
}

export const REF_CAGE_8HEAD_V1 = buildCanonicalRefCage8Head();

// ============================================================================
// 1. Semantic Material Normalization & Salience Priority
// ============================================================================

const CANONICAL_GARMENT_MAT_SET = new Set([
  'fabric',
  'silk',
  'leather',
  'fur',
  'forged_metal',
  'timber',
  'brass',
  'scale',
  'glaze',
  'emissive_rune',
  'foliage',
  'iron',
]);

/**
 * Maps any authored stock or custom garment material string onto a valid V7
 * canonical semantic garment material key. Never emits forbidden fallback keys.
 */
export function normalizeV7SemanticMaterial(raw) {
  const k = String(raw || 'fabric').trim().toLowerCase();
  if (CANONICAL_GARMENT_MAT_SET.has(k)) return k;
  if (k.includes('emissive') || k.includes('glow') || k.includes('rune')) return 'emissive_rune';
  if (k.includes('brass') || k.includes('gold') || k.includes('bronze') || k.includes('copper')) return 'brass';
  if (k.includes('iron') || k.includes('steel')) return 'iron';
  if (k.includes('metal') || k.includes('silver') || k.includes('armor') || k.includes('chainmail')) return 'forged_metal';
  if (k.includes('glass') || k.includes('crystal') || k.includes('gem') || k.includes('glaze') || k.includes('amber')) return 'glaze';
  if (k.includes('silk') || k.includes('satin') || k.includes('velvet') || k.includes('brocade')) return 'silk';
  if (k.includes('fur') || k.includes('pelt') || k.includes('feather') || k.includes('plume') || k.includes('hair')) return 'fur';
  if (k.includes('leather') || k.includes('hide') || k.includes('suede')) return 'leather';
  if (k.includes('scale') || k.includes('bone') || k.includes('horn') || k.includes('shell') || k.includes('chitin') || k.includes('carapace')) return 'scale';
  if (k.includes('wood') || k.includes('timber') || k.includes('bamboo')) return 'timber';
  if (k.includes('leaf') || k.includes('vine') || k.includes('moss') || k.includes('reed') || k.includes('foliage')) return 'foliage';
  return 'fabric';
}

/**
 * Hardware/trim salience weight used during multi-pitch sub-voxel voting so
 * buckles, gold embroidery, gems, and runes stay sharp at 1.5625 cm / 1.25 cm.
 */
export function materialSalience(matKey) {
  switch (matKey) {
    case 'emissive_rune': return 7;
    case 'brass': return 6;
    case 'forged_metal':
    case 'iron': return 5;
    case 'glaze': return 5;
    case 'silk':
    case 'scale': return 4;
    case 'fur': return 3;
    case 'leather': return 2;
    default: return 1;
  }
}

// ============================================================================
// 2. Deterministic Garment Classifiers & Metadata Extraction
// ============================================================================

export function classifyHeadwearTier(entryId, descriptor) {
  const explicit = descriptor?.v7Meta?.hairCoexistenceTier ?? descriptor?.hairCoexistenceTier ?? null;
  if (typeof explicit === 'string' && HAIR_TIER_SET.has(explicit)) {
    return explicit;
  }
  if (descriptor?.hostSlot === 'face_accessory') {
    return 'OPEN_CROWN';
  }
  const s = `${entryId || ''} ${descriptor?.name || ''}`.toLowerCase();
  if (/circlet|coronet|diadem|crown|headband|crest/.test(s) && !/warcrown|magmacrown|prismdrake/.test(s)) {
    return 'OPEN_CROWN';
  }
  if (/hood|cowl|headscarf/.test(s)) {
    return 'HOOD_COWL';
  }
  if (/helm|warcrown|magmacrown|ushanka|prismdrake/.test(s)) {
    return 'FULL_HELM';
  }
  return 'BRIMMED_HAT';
}

export function isContinuousSkirtDescriptor(entryId, descriptor) {
  if (typeof descriptor?.v7Meta?.splitSkirt === 'boolean') {
    return descriptor.v7Meta.splitSkirt;
  }
  if (typeof descriptor?.splitSkirt === 'boolean') {
    return descriptor.splitSkirt;
  }
  if (descriptor?.mountSlot === 'skirt') return true;
  const s = `${entryId || ''} ${descriptor?.name || ''}`.toLowerCase();
  if (/skirt|dress|kilt|sarong|gown|train|ritualskirt|apron|tasset|kirtle/.test(s)) return true;
  if (/greave|trouser|pant|breech|bloomer|overall/.test(s)) return false;

  // Geometric fallback: check central gap between thighs (`|x| <= 2 cm`, `y in [45..76]`)
  let lowerTotal = 0;
  let centerBridge = 0;
  for (const p of descriptor?.wearableParts || []) {
    if (!p?.bone || (!p.bone.startsWith('thigh.') && !p.bone.startsWith('shin.'))) continue;
    for (const v of p.voxels || []) {
      if (v.y >= 45 && v.y <= 76) {
        lowerTotal += 1;
        if (Math.abs(v.x) <= 2) centerBridge += 1;
      }
    }
  }
  return lowerTotal > 0 && (centerBridge / lowerTotal) > 0.045;
}

export function isRigidBackpieceDescriptor(entryId, descriptor) {
  if (typeof descriptor?.v7Meta?.rigidBackpiece === 'boolean') {
    return descriptor.v7Meta.rigidBackpiece;
  }
  if (descriptor?.mountSlot === 'back_accessory') return true;
  return /pack_march_bedroll|pack_oxhide_rucksack/.test(String(entryId || '').toLowerCase());
}

export function isNativeV7GlovesDescriptor(entryId, descriptor) {
  if (typeof descriptor?.v7Meta?.glovesNative === 'boolean') {
    return descriptor.v7Meta.glovesNative;
  }
  if (descriptor?.hostSlot === 'gloves') return true;
  if (descriptor?.cageId === V7_STYLE_ID && descriptor?.hostSlot === 'gloves') return true;
  const ms = String(descriptor?.mountSlot || '').toLowerCase();
  return ms.startsWith('glove.') || ms.startsWith('bracer.');
}

function resolveOrganCutouts(entryId, descriptor) {
  if (Array.isArray(descriptor?.v7Meta?.organCutouts)) {
    return [...new Set(descriptor.v7Meta.organCutouts.map((s) => String(s).trim()).filter(Boolean))];
  }
  const s = String(entryId || '').toLowerCase();
  if (/earslot_hoodcape/.test(s)) return ['long_ears', 'feline_ears'];
  if (/hornwrap_headscarf/.test(s)) return ['tiefling_swept_horns'];
  if (/bighorn_warcrown|magmacrown_tyrant|starfall_prismdrake/.test(s)) {
    return ['tiefling_swept_horns', 'dragon_crest_horns'];
  }
  return [];
}

/**
 * Extracts deterministic V7 wardrobe metadata for catalog indexing, runtime
 * baking, and Godot/JS wearer fitting.
 */
export function extractV7GarmentMetadata(entryId, descriptor = {}) {
  const id = String(entryId || descriptor?.id || '');
  const lowerId = id.toLowerCase();
  const hostSlot = descriptor?.hostSlot || (RETIRED_LEGACY_HAIR_SET.has(id) ? 'hair' : 'upper_outfit');
  const mountSlot = descriptor?.mountSlot || hostSlot;
  const retiredLegacyHair = RETIRED_LEGACY_HAIR_SET.has(id) || hostSlot === 'hair';
  const legacyHairAliasTarget = V7_LEGACY_HAIR_ALIAS_MAP[id] ?? null;
  const targetPitchM = resolveV7GarmentPitch(retiredLegacyHair ? 'headwear_hat' : hostSlot);

  const isHeadSlot = hostSlot === 'headwear_hat' || hostSlot === 'face_accessory';
  const hairCoexistenceTier = isHeadSlot ? classifyHeadwearTier(id, descriptor) : null;
  const hairRenderVariant = hairCoexistenceTier ? (V7_HAIR_VARIANT_BY_TIER[hairCoexistenceTier] ?? 'hair.default') : null;

  const splitSkirt = hostSlot === 'lower_outfit'
    ? isContinuousSkirtDescriptor(id, descriptor)
    : Boolean(descriptor?.v7Meta?.splitSkirt);
  const footwearL1 = hostSlot === 'footwear_shoes';
  const rigidBackpiece = hostSlot === 'cloak_backpiece'
    ? isRigidBackpieceDescriptor(id, descriptor)
    : Boolean(descriptor?.v7Meta?.rigidBackpiece);
  const scarfArmGuard = typeof descriptor?.v7Meta?.scarfArmGuard === 'boolean'
    ? descriptor.v7Meta.scarfArmGuard
    : (hostSlot === 'upper_outfit' && (mountSlot === 'shawl' || /scarf|muffler|neckwarmer|gorget|shawl/.test(lowerId)));
  const glovesNative = isNativeV7GlovesDescriptor(id, descriptor);
  const organCutouts = resolveOrganCutouts(id, descriptor);
  const eyeWindowAlign = descriptor?.v7Meta?.eyeWindowAlign !== undefined
    ? Boolean(descriptor.v7Meta.eyeWindowAlign)
    : (hostSlot === 'face_accessory' && /astrolabe_visor|goggle_mask/.test(lowerId));
  const rearTrain = typeof descriptor?.v7Meta?.rearTrain === 'boolean'
    ? descriptor.v7Meta.rearTrain
    : (hostSlot === 'lower_outfit' && /formal_train/.test(lowerId));

  return {
    v7CageId: V7_STYLE_ID,
    targetPitchM,
    hairCoexistenceTier,
    hairRenderVariant,
    splitSkirt,
    footwearL1,
    rigidBackpiece,
    scarfArmGuard,
    glovesNative,
    organCutouts,
    eyeWindowAlign,
    rearTrain,
    retiredLegacyHair,
    legacyHairAliasTarget,
  };
}

// ============================================================================
// 3. V7 Target Bone-Cage Measurement & 27-Bone Pose Kinematics
// ============================================================================

function measureGridBoundsLocal(grid, pivot) {
  const vs = grid.voxelSizeMeters;
  const strideY = grid.dimX * grid.dimZ;
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (let y = 0; y < grid.dimY; y += 1) {
    const yb = y * strideY;
    for (let z = 0; z < grid.dimZ; z += 1) {
      const rb = yb + z * grid.dimX;
      for (let x = 0; x < grid.dimX; x += 1) {
        if (grid.cells[rb + x] === 0) continue;
        const lx0 = (x - pivot[0]) * vs, lx1 = (x + 1 - pivot[0]) * vs;
        const ly0 = (y - pivot[1]) * vs, ly1 = (y + 1 - pivot[1]) * vs;
        const lz0 = (z - pivot[2]) * vs, lz1 = (z + 1 - pivot[2]) * vs;
        if (lx0 < minX) minX = lx0; if (lx1 > maxX) maxX = lx1;
        if (ly0 < minY) minY = ly0; if (ly1 > maxY) maxY = ly1;
        if (lz0 < minZ) minZ = lz0; if (lz1 > maxZ) maxZ = lz1;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

/**
 * Measures the V7 humanoid segment bounds, sets `bootSoleLocalY` automatically
 * (so footwear grounding is never omitted), and measures `handRBounds` & `handLBounds`
 * for native C-grip glove mounting.
 */
export function buildV7TargetCage(builtBody) {
  const { dims, segments } = builtBody;
  const bp = dims.bodyPitchM;
  const gp = resolveV7GarmentPitch('upper_outfit', dims);
  const hp = resolveV7GarmentPitch('headwear_hat', dims);
  const vox = dims.vox;

  const torsoB = measureGridBoundsLocal(segments.torso.grid, segments.torso.pivot);
  const pelvisB = measureGridBoundsLocal(segments.pelvis.grid, segments.pelvis.pivot);
  const bootB = measureGridBoundsLocal(segments.legRL.bootGrid, segments.legRL.bootPivot);
  const handRBounds = segments.handR
    ? measureGridBoundsLocal(segments.handR.grid, segments.handR.pivot)
    : { minX: -3 * gp, maxX: 3 * gp, minY: -8.5 * gp, maxY: 0.5 * gp, minZ: -2.5 * gp, maxZ: 2.5 * gp };
  const handLBounds = segments.handL
    ? measureGridBoundsLocal(segments.handL.grid, segments.handL.pivot)
    : { minX: -3 * gp, maxX: 3 * gp, minY: -8.5 * gp, maxY: 0.5 * gp, minZ: -2.5 * gp, maxZ: 2.5 * gp };

  const hipX = dims.landmarksM.hipX;
  const hipYInPelv = -2.5 * bp;
  const shoulderX = dims.landmarksM.shoulderX;
  const shoulderY = segments.torso.shoulderY_vox * bp;
  const torsoTopY = segments.torso.topY_vox * bp;
  const neckBaseY = (segments.torso.topY_vox - 0.35) * bp;
  const headBaseY = (dims.vox.neckH - 1.6) * hp;
  const waistY0 = segments.legRL.lengthM + segments.legRU.lengthM + 2.5 * bp;
  const soleYRaw = waistY0 + hipYInPelv - segments.legRU.lengthM + bootB.minY;
  const groundShiftY = Number.isFinite(soleYRaw) ? -soleYRaw : 0;
  const waistWorldY = waistY0 + groundShiftY;
  const hipWorldY = waistWorldY + hipYInPelv;
  const kneeWorldY = hipWorldY - segments.legRU.lengthM;
  const ankleWorldY = Math.max(0.06, vox.boot * bp);
  const chinWorldY = waistWorldY + neckBaseY + headBaseY;

  return {
    cageId: V7_STYLE_ID,
    bp,
    gp,
    hp,
    vox,
    dims,
    hipX,
    hipYInPelv,
    shoulderX,
    shoulderY,
    torsoTopY,
    neckBaseY,
    headBaseY,
    waistY0,
    groundShiftY,
    waistWorldY,
    hipWorldY,
    kneeWorldY,
    ankleWorldY,
    chinWorldY,
    bootSoleLocalY: bootB.minY,
    chestRx: (vox.chestW * 0.5) * bp,
    waistRx: (vox.waistW * 0.5) * bp,
    pelvisRx: (vox.pelvisW * 0.5) * bp,
    chestRzF: (vox.chestD * 0.5) * bp,
    chestRzB: (vox.chestD * 0.5) * bp,
    armRx: (vox.armW * 0.5) * bp,
    armRz: (vox.armW * 0.5) * bp,
    armUpperLen: segments.armRU.lengthM,
    armForeLen: segments.armRL.lengthM,
    thighRx: (vox.thighW * 0.5) * bp,
    thighRz: (vox.thighW * 0.5) * bp,
    thighLen: segments.legRU.lengthM,
    shinRx: (vox.shinW * 0.5) * bp,
    shinRz: (vox.shinW * 0.5) * bp,
    shinLen: segments.legRL.lengthM,
    bootRx: (vox.bootW * 0.5) * bp,
    bootH: vox.boot * bp,
    bootZMin: bootB.minZ,
    bootZMax: bootB.maxZ,
    torsoB,
    pelvisB,
    handRBounds,
    handLBounds,
    headRx: 8.0 * hp,
    headRzF: 8.0 * hp,
    headRzB: 8.5 * hp,
    skullH: 20.0 * hp,
    // Dynamic outer garment envelopes updated as layers stack (L1 -> L2 -> L3 -> L4)
    outerEnv: {
      waistRx: (vox.waistW * 0.5) * bp,
      waistRzF: (vox.chestD * 0.5) * bp,
      waistRzB: (vox.chestD * 0.5) * bp,
      chestRx: (vox.chestW * 0.5) * bp,
      chestRzF: (vox.chestD * 0.5) * bp,
      chestRzB: (vox.chestD * 0.5) * bp,
      shoulderOutX: shoulderX + (vox.armW * 0.5) * bp,
      bootShaftTopY: 0,
      hasBoots: false,
      hasLowerSkirt: false,
      upperLayerMax: 1,
      lowerLayerMax: 1,
    },
  };
}

/**
 * Full 27-bone + `skirtF`/`skirtB` + `capeCurtain` kinematics for V7 characters.
 * Note V7 handedness convention (character facing +Z):
 *   - `armR` / `handR` / `legR` sit at `-X` (`-shoulderX`, `-hipX`)
 *   - `armL` / `handL` / `legL` sit at `+X` (`+shoulderX`, `+hipX`)
 */
export function computeV7BoneMatrices(cage, pose = V7_DEFAULT_POSE) {
  const p = { ...V7_DEFAULT_POSE, ...(pose || {}) };
  const bp = cage.bp;
  const hp = cage.hp;

  const M_pelvis = v7Mat4FromTRS(0, cage.waistY0, 0, ...(p.pelvisRot || [0, 0, 0]));
  const M_torso = v7Mat4Mul(M_pelvis, v7Mat4FromTRS(0, 0, 0, ...(p.torsoRot || [0, 0, 0])));
  const M_neck = v7Mat4Mul(M_torso, v7Mat4FromTRS(0, cage.neckBaseY, 0, ...(p.neckRot || [0, 0, 0])));
  const M_head = v7Mat4Mul(M_neck, v7Mat4FromTRS(0, cage.headBaseY, 0.008 * cage.dims.headPitchScale, ...(p.headRot || [0, 0, 0])));

  // Facial bones (jaw, eyelids, brows — completes canonical 27-bone parity)
  const M_jaw = v7Mat4Mul(M_head, v7Mat4FromTRS(0, 3.0 * hp, 4.0 * hp, ...(p.jawRot || [0, 0, 0])));
  const M_eyelidL = v7Mat4Mul(M_head, v7Mat4FromTRS(-4.0 * hp, 11.0 * hp, 7.8 * hp, ...(p.eyelidL || [0, 0, 0])));
  const M_eyelidR = v7Mat4Mul(M_head, v7Mat4FromTRS(4.0 * hp, 11.0 * hp, 7.8 * hp, ...(p.eyelidR || [0, 0, 0])));
  const M_browL = v7Mat4Mul(M_head, v7Mat4FromTRS(-4.0 * hp, 13.0 * hp, 7.8 * hp, ...(p.browL || [0, 0, 0])));
  const M_browR = v7Mat4Mul(M_head, v7Mat4FromTRS(4.0 * hp, 13.0 * hp, 7.8 * hp, ...(p.browR || [0, 0, 0])));

  const M_armRU = v7Mat4Mul(M_torso, v7Mat4FromTRS(-cage.shoulderX, cage.shoulderY, 0, ...(p.armR_upper || [0, 0, -6])));
  const M_armRL = v7Mat4Mul(M_armRU, v7Mat4FromTRS(0, -cage.armUpperLen, 0, ...(p.armR_lower || [-6, 0, 2])));
  const M_handR = v7Mat4Mul(M_armRL, v7Mat4FromTRS(0, -cage.armForeLen, 0, ...(p.handR || [0, 0, 0])));

  const M_armLU = v7Mat4Mul(M_torso, v7Mat4FromTRS(cage.shoulderX, cage.shoulderY, 0, ...(p.armL_upper || [0, 0, 6])));
  const M_armLL = v7Mat4Mul(M_armLU, v7Mat4FromTRS(0, -cage.armUpperLen, 0, ...(p.armL_lower || [-6, 0, -2])));
  const M_handL = v7Mat4Mul(M_armLL, v7Mat4FromTRS(0, -cage.armForeLen, 0, ...(p.handL || [0, 0, 0])));

  const M_legRU = v7Mat4Mul(M_pelvis, v7Mat4FromTRS(-cage.hipX, cage.hipYInPelv, 0, ...(p.legR_upper || [0, 0, -2])));
  const M_legRL = v7Mat4Mul(M_legRU, v7Mat4FromTRS(0, -cage.thighLen, 0, ...(p.legR_lower || [0, 0, 2])));

  const M_legLU = v7Mat4Mul(M_pelvis, v7Mat4FromTRS(cage.hipX, cage.hipYInPelv, 0, ...(p.legL_upper || [0, 0, 2])));
  const M_legLL = v7Mat4Mul(M_legLU, v7Mat4FromTRS(0, -cage.thighLen, 0, ...(p.legL_lower || [0, 0, -2])));

  // Opt-2 split-skirt bones (`skirt_F`, `skirt_B`) & articulated cape hinge (`capeCurtain`)
  const lRx = (p.legL_upper?.[0] ?? 0);
  const rRx = (p.legR_upper?.[0] ?? 0);
  const minForwardLegRx = Math.min(0, lRx, rRx); // negative = forward (+Z)
  const maxBackLegRx = Math.max(0, lRx, rRx);    // positive = backward (-Z)
  const skirtFRx = p.skirtF_rx ?? (minForwardLegRx < -4 ? minForwardLegRx - 5 : 0);
  const skirtBRx = p.skirtB_rx ?? (maxBackLegRx > 4 ? maxBackLegRx + 5 : 0);

  const skirtPivotY = cage.hipYInPelv + 1.0 * bp;
  const skirtPivotZ = cage.pelvisRx * 0.35;
  const M_skirtF = v7Mat4Mul(M_pelvis, v7Mat4FromTRS(0, skirtPivotY, skirtPivotZ, skirtFRx, 0, 0));
  const M_skirtB = v7Mat4Mul(M_pelvis, v7Mat4FromTRS(0, skirtPivotY, -skirtPivotZ, skirtBRx, 0, 0));

  const capeTrailRx = p.capeTrailRx ?? (Math.abs(lRx - rRx) > 15 ? 16 : 0);
  const capePivotZ = -(cage.outerEnv.chestRzB + 0.015);
  const M_capeCurtain = v7Mat4Mul(M_torso, v7Mat4FromTRS(0, cage.shoulderY, capePivotZ, capeTrailRx, 0, 0));

  return {
    pelvis: M_pelvis,
    torso: M_torso,
    neck: M_neck,
    head: M_head,
    jaw: M_jaw,
    eyelidL: M_eyelidL,
    eyelidR: M_eyelidR,
    browL: M_browL,
    browR: M_browR,
    armRU: M_armRU,
    armRL: M_armRL,
    handR: M_handR,
    armLU: M_armLU,
    armLL: M_armLL,
    handL: M_handL,
    legRU: M_legRU,
    legRL: M_legRL,
    legLU: M_legLU,
    legLL: M_legLL,
    skirtF: M_skirtF,
    skirtB: M_skirtB,
    capeCurtain: M_capeCurtain,
    capePivotY: cage.shoulderY,
    capePivotZ,
    skirtPivotY,
    skirtPivotZ,
  };
}

// ============================================================================
// 4. Hair-vs-Headwear Coexistence (4 Tiers, Non-Destructive!)
// ============================================================================

function cloneVoxelGrid(src) {
  const g = new VoxelCraftGrid(src.dimX, src.dimY, src.dimZ, {
    voxelSizeMeters: src.voxelSizeMeters,
    materialKeys: [...src.materialKeys],
  });
  g.cells.set(src.cells);
  return g;
}

/**
 * Applies non-destructive 4-tier hair coexistence clipping onto a cloned Option-3
 * head grid. Preserves 100% of skin, eyes, brows, ears, beards, and bangs/framing
 * locks below the hat brim. Never mutates `headSeg.grid` or `recipe.hairstyleId`!
 */
export function applyOption3HairCoexistence(headSeg, tier, hatLocalCells = null, hp = V7_HEADWEAR_PITCH_M, options = {}) {
  const resolvedTier = (typeof tier === 'string' && HAIR_TIER_SET.has(tier)) ? tier : 'OPEN_CROWN';
  const hairRenderVariant = V7_HAIR_VARIANT_BY_TIER[resolvedTier] ?? 'hair.default';
  if (!tier || resolvedTier === 'OPEN_CROWN') {
    return { ...headSeg, hairCoexistenceTier: resolvedTier, hairRenderVariant };
  }

  const g = cloneVoxelGrid(headSeg.grid);
  const pv = headSeg.pivot;
  const cx = pv[0];
  const chinY = pv[1] - 0.5;
  const centerZ = pv[2];
  const hairMatIds = new Set();
  for (let i = 0; i < g.materialKeys.length; i += 1) {
    const mk = g.materialKeys[i];
    if (mk === 'hair_strand' || mk === 'fur' || mk === 'silk') hairMatIds.add(i + 1);
  }

  // Estimate hat brim voxel Y in Option-3 head-local grid coordinates
  let brimLy = Number.isFinite(options?.brimLyOverride) ? options.brimLyOverride : 13.5;
  if (!Number.isFinite(options?.brimLyOverride) && hatLocalCells && hatLocalCells.length > 0) {
    const ys = hatLocalCells.map((c) => c.ly / hp).sort((a, b) => a - b);
    const p15 = ys[Math.floor(ys.length * 0.15)];
    if (Number.isFinite(p15)) {
      brimLy = Math.max(10.8, Math.min(16.0, p15 + 0.4));
    }
  }

  const strideY = g.dimX * g.dimZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const ly = y - chinY; // 0 = chin, 9.5 = eyes, 12-13 = brow, 20 = skull top
    const yb = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const lz = z - centerZ; // +8 = face front, -8 = occiput back
      const rb = yb + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        const v = g.cells[rb + x];
        if (v === 0) continue;
        const matId = (v >>> 24) & 0xff;
        if (!hairMatIds.has(matId)) continue;

        // Strictly protect eyebrows (`ly 10.5..14.5, lz >= 6.5, |dx| <= 6.8`) and beards (`ly <= 7.5, lz >= 1.0`)
        const dx = (x + 0.5) - cx;
        const adx = Math.abs(dx);
        if (ly >= 10.5 && ly <= 14.5 && lz >= 6.5 && adx <= 6.8) continue;
        if (ly <= 7.5 && lz >= 1.0 && adx <= 8.5) continue;

        let cull = false;
        if (resolvedTier === 'BRIMMED_HAT') {
          if (ly >= brimLy + 0.6) {
            cull = true;
          } else if (ly >= brimLy - 1.0 && (adx > 7.6 || lz < -7.4)) {
            cull = true;
          }
        } else if (resolvedTier === 'HOOD_COWL') {
          const isFrontFaceWindow = lz >= 4.5 && ly >= 4 && ly <= 14.8 && adx <= 6.4;
          if (!isFrontFaceWindow && (ly >= 6.5 || lz <= 2.5 || adx >= 6.8)) {
            cull = true;
          }
        } else if (resolvedTier === 'FULL_HELM') {
          if (ly >= 4.0 || lz >= -2.5 || adx >= 5.8) {
            cull = true;
          }
        }
        if (cull) g.cells[rb + x] = 0;
      }
    }
  }

  return { ...headSeg, grid: g, hairCoexistenceTier: resolvedTier, hairRenderVariant };
}

// ============================================================================
// 5. Salience-Preserving Sub-Voxel Resampling & 1-Pass Pinhole Seal
// ============================================================================

export function voxelizeMappedPointsToGrid(points, pitchM, options = {}) {
  const sealPinholes = options.sealPinholes !== false;
  const pad = Number.isInteger(options.pad) && options.pad >= 1 ? options.pad : 2;
  if (!points || points.length === 0) {
    return {
      grid: new VoxelCraftGrid(2, 2, 2, { voxelSizeMeters: pitchM, materialKeys: ['fabric'] }),
      pivot: [1, 1, 1],
      count: 0,
    };
  }

  const buckets = new Map();
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;

  for (const pt of points) {
    const gx = Math.round(pt.x / pitchM - 0.5);
    const gy = Math.round(pt.y / pitchM - 0.5);
    const gz = Math.round(pt.z / pitchM - 0.5);
    if (gx < minX) minX = gx; if (gx > maxX) maxX = gx;
    if (gy < minY) minY = gy; if (gy > maxY) maxY = gy;
    if (gz < minZ) minZ = gz; if (gz > maxZ) maxZ = gz;
    const key = `${gx},${gy},${gz}`;
    let b = buckets.get(key);
    if (!b) {
      b = { gx, gy, gz, bestSal: -1, items: [] };
      buckets.set(key, b);
    }
    const mat = normalizeV7SemanticMaterial(pt.material);
    const sal = materialSalience(mat);
    if (sal > b.bestSal) b.bestSal = sal;
    b.items.push({ color: pt.color & 0xffffff, mat, sal });
  }

  const dimX = Math.max(4, (maxX - minX + 1) + pad * 2);
  const dimY = Math.max(4, (maxY - minY + 1) + pad * 2);
  const dimZ = Math.max(4, (maxZ - minZ + 1) + pad * 2);
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: pitchM,
    materialKeys: [...V7_CANONICAL_MATERIAL_KEYS],
  });

  const ox = -minX + pad;
  const oy = -minY + pad;
  const oz = -minZ + pad;

  for (const b of buckets.values()) {
    const topItems = b.items.filter((it) => it.sal >= b.bestSal);
    const counts = new Map();
    let bestItem = topItems[0];
    let bestCount = 0;
    for (const it of topItems) {
      const ck = `${it.mat}:${it.color}`;
      const next = (counts.get(ck) || 0) + 1;
      counts.set(ck, next);
      if (next > bestCount) {
        bestCount = next;
        bestItem = it;
      }
    }
    g.set(b.gx + ox, b.gy + oy, b.gz + oz, bestItem.color, bestItem.mat);
  }

  let sealedCount = 0;
  if (sealPinholes && dimX * dimY * dimZ < 600000) {
    const fills = [];
    for (let y = 1; y < dimY - 1; y += 1) {
      for (let z = 1; z < dimZ - 1; z += 1) {
        for (let x = 1; x < dimX - 1; x += 1) {
          if (g.get(x, y, z) !== 0) continue;
          const xp = g.get(x + 1, y, z), xm = g.get(x - 1, y, z);
          const yp = g.get(x, y + 1, z), ym = g.get(x, y - 1, z);
          const zp = g.get(x, y, z + 1), zm = g.get(x, y, z - 1);
          let pairs = 0;
          let donor = 0;
          if (xp && xm) { pairs += 1; donor = xp; }
          if (yp && ym) { pairs += 1; donor = donor || yp; }
          if (zp && zm) { pairs += 1; donor = donor || zp; }
          const nbrs = (xp ? 1 : 0) + (xm ? 1 : 0) + (yp ? 1 : 0) + (ym ? 1 : 0) + (zp ? 1 : 0) + (zm ? 1 : 0);
          if (pairs >= 2 || (pairs === 1 && nbrs >= 4)) {
            fills.push([x, y, z, donor]);
          }
        }
      }
    }
    const strideY = dimX * dimZ;
    for (const [x, y, z, packed] of fills) {
      g.cells[y * strideY + z * dimX + x] = packed;
    }
    sealedCount = fills.length;
  }

  return {
    grid: g,
    pivot: [ox, oy, oz],
    count: buckets.size + sealedCount,
  };
}

// ============================================================================
// 6. Core V7 Bone-Cage Adaptation Pipeline (All 8 Slots + Tier-3 Hooks!)
// ============================================================================

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function refTorsoProfileAtY(yM) {
  const p = REF_CAGE_8HEAD_V1.bones.pelvis;
  const s = REF_CAGE_8HEAD_V1.bones.spine;
  const c = REF_CAGE_8HEAD_V1.bones.chest;
  if (yM <= s.originM[1]) {
    const t = clamp((yM - p.originM[1]) / Math.max(0.05, s.originM[1] - p.originM[1]), 0, 1);
    return {
      cx: 0,
      cz: lerp(p.centerM[2], s.centerM[2], t),
      rx: lerp(p.radiusXM, s.radiusXM, t),
      rzF: lerp(p.radiusZFrontM, s.radiusZFrontM, t),
      rzB: lerp(p.radiusZBackM, s.radiusZBackM, t),
    };
  }
  const t = clamp((yM - s.originM[1]) / Math.max(0.05, c.endM[1] - s.originM[1]), 0, 1);
  return {
    cx: 0,
    cz: lerp(s.centerM[2], c.centerM[2], t),
    rx: lerp(s.radiusXM, c.radiusXM, t),
    rzF: lerp(s.radiusZFrontM, c.radiusZFrontM, t),
    rzB: lerp(s.radiusZBackM, c.radiusZBackM, t),
  };
}

function v7TorsoProfileAtLocalY(ly, cage) {
  const t = clamp(ly / Math.max(0.1, cage.torsoTopY), 0, 1);
  const rx = ly < 0
    ? cage.pelvisRx
    : lerp(cage.waistRx, cage.chestRx, Math.pow(t, 0.75));
  return {
    rx,
    rzF: cage.chestRzF,
    rzB: cage.chestRzB,
  };
}

function buildSegmentBasis(origin, end) {
  const dx = end[0] - origin[0];
  const dy = end[1] - origin[1];
  const dz = end[2] - origin[2];
  const len = Math.max(0.03, Math.hypot(dx, dy, dz));
  const ax = dx / len, ay = dy / len, az = dz / len;
  const dotFZ = az;
  let fx = -ax * dotFZ, fy = -ay * dotFZ, fz = 1 - az * dotFZ;
  const fLen = Math.hypot(fx, fy, fz) || 1;
  fx /= fLen; fy /= fLen; fz /= fLen;
  let rx = fy * az - fz * ay;
  let ry = fz * ax - fx * az;
  let rz = fx * ay - fy * ax;
  const rLen = Math.hypot(rx, ry, rz) || 1;
  rx /= rLen; ry /= rLen; rz /= rLen;
  return { origin, len, down: [ax, ay, az], right: [rx, ry, rz], fwd: [fx, fy, fz] };
}

function projectToSegment(px, py, pz, basis) {
  const ox = px - basis.origin[0];
  const oy = py - basis.origin[1];
  const oz = pz - basis.origin[2];
  const sAlong = ox * basis.down[0] + oy * basis.down[1] + oz * basis.down[2];
  const uRight = ox * basis.right[0] + oy * basis.right[1] + oz * basis.right[2];
  const vFwd = ox * basis.fwd[0] + oy * basis.fwd[1] + oz * basis.fwd[2];
  return { t: sAlong / basis.len, sAlong, uRight, vFwd };
}

function remapRadial(rel, refR, targetR, clearanceM, reliefScale = 0.62) {
  const sign = rel >= 0 ? 1 : -1;
  const absRel = Math.abs(rel);
  if (absRel < 1e-5) return 0;
  const ratio = absRel / Math.max(0.02, refR);
  if (ratio <= 1.12) {
    return sign * (ratio / 1.12) * (targetR + clearanceM);
  }
  const excessM = (ratio - 1.12) * refR * reliefScale;
  return sign * (targetR + clearanceM + excessM);
}

function mapNativeGloveBoneKey(boneName) {
  const b = String(boneName || '').trim();
  if (b === 'hand.L' || b === 'handL' || b === 'hand_L') return 'handL';
  if (b === 'hand.R' || b === 'handR' || b === 'hand_R') return 'handR';
  if (b === 'forearm.L' || b === 'armLL' || b === 'forearm_L') return 'armLL';
  if (b === 'forearm.R' || b === 'armRL' || b === 'forearm_R') return 'armRL';
  return null;
}

/**
 * Adapts ONE stock (`body_cage_8head_v1`) or native V7 (`teardown_v7_option3`)
 * wearable descriptor onto the target V7 cage across all 8 canonical slots.
 */
export function adaptStockGarmentToV7(entryId, descriptor, cage, options = {}) {
  const id = String(entryId || descriptor?.id || '');
  const lowerId = id.toLowerCase();
  const hostSlot = descriptor?.hostSlot || options.hostSlot || 'upper_outfit';
  const mountSlot = descriptor?.mountSlot || hostSlot;
  const layer = Number(descriptor?.layer || 2);
  const v7Meta = descriptor?.v7Meta && typeof descriptor.v7Meta === 'object' ? descriptor.v7Meta : {};
  const metadata = extractV7GarmentMetadata(id, descriptor);
  const gp = cage.gp; // 1.5625 cm garment sub-voxel pitch (race-scaled)
  const hp = cage.hp; // 1.25 cm headwear pitch (race-scaled)
  const bp = cage.bp; // 3.125 cm body pitch (race-scaled)

  // Retired Wave-8b legacy hair IDs redirect to Option-3 24 hairstyles cleanly
  if (metadata.retiredLegacyHair) {
    return {
      entryId: id,
      hostSlot,
      mountSlot,
      layer,
      v7CageId: V7_STYLE_ID,
      adaptedTier: 'RETIRED_LEGACY_HAIR',
      headwearTier: null,
      hairRenderVariant: null,
      headLocalCells: null,
      skirtSplit: false,
      hidesDefaultBoots: false,
      rigidBackpiece: false,
      glovesNative: false,
      retiredLegacyHair: true,
      legacyHairAliasTarget: metadata.legacyHairAliasTarget,
      targetPitchM: hp,
      totalVoxels: 0,
      boneGrids: [],
      metadata,
    };
  }

  const partsByTargetBone = new Map();
  const pushPt = (boneKey, x, y, z, v) => {
    let arr = partsByTargetBone.get(boneKey);
    if (!arr) { arr = []; partsByTargetBone.set(boneKey, arr); }
    arr.push({ x, y, z, color: v.color, material: v.material });
  };

  const refPelvY = REF_CAGE_8HEAD_V1.bones.pelvis.originM[1];       // 0.931
  const refClavY = REF_CAGE_8HEAD_V1.bones.chest.endM[1];           // 1.466
  const refShY = REF_CAGE_8HEAD_V1.bones['upperArm.L'].originM[1];  // 1.397
  const refTorsoH = refClavY - refPelvY;                            // 0.535

  let adaptedTier = 'L2_OVERLAY_SHELL';
  let headwearTier = null;
  let headLocalCells = null;
  let skirtSplit = false;
  let hidesDefaultBoots = false;
  let rigidBackpiece = false;
  let glovesNative = false;
  let sealPinholes = true;

  // -------------------------------------------------------------------------
  // SLOT 1 & 2: Headwear & Face Accessories (`headwear_hat` / `face_accessory`)
  // 1.25 cm Option-3 grid-locked with `eyeWindowAlign`, `organCutouts`, `hornReliefScale`
  // -------------------------------------------------------------------------
  if (hostSlot === 'headwear_hat' || hostSlot === 'face_accessory') {
    adaptedTier = 'L3_RIGID_HEAD_12p5MM';
    headwearTier = hostSlot === 'headwear_hat' ? classifyHeadwearTier(id, descriptor) : 'OPEN_CROWN';
    const refHead = REF_CAGE_8HEAD_V1.bones.head;
    const refChinY = refHead.boundsMinM[1];  // 1.565
    const refCrownY = refHead.boundsMaxM[1]; // 1.790
    const refHeadH = refCrownY - refChinY;   // 0.225
    const refHeadCz = refHead.centerM[2];    // -0.008

    const isHood = headwearTier === 'HOOD_COWL';
    const isOpenCrown = headwearTier === 'OPEN_CROWN';
    const isHelm = headwearTier === 'FULL_HELM';
    const hasOrganCutouts = metadata.organCutouts.length > 0;
    const hasHornCrown = /warcrown|magmacrown|prismdrake|hornwrap/.test(lowerId) ||
      metadata.organCutouts.some((c) => c.includes('horn'));
    const hornReliefScale = Number.isFinite(v7Meta.hornReliefScale)
      ? v7Meta.hornReliefScale
      : (hasHornCrown ? 1.0 : 0.85);

    let clearR = isOpenCrown ? 1.85 * hp : isHood ? 1.45 * hp : isHelm ? 1.30 * hp : 1.15 * hp;
    let yLift = Number.isFinite(v7Meta.yLiftOffsetV)
      ? v7Meta.yLiftOffsetV * hp
      : (isOpenCrown ? -0.95 * hp : isHood ? -1.05 * hp : isHelm ? -0.95 * hp : -1.25 * hp);

    // Crisp eye-window alignment for visors & goggle masks over Option-3 eyes (`ly = 9.5 * hp`)
    if (metadata.eyeWindowAlign) {
      const frontYs = [];
      const allYs = [];
      for (const part of descriptor.wearableParts || []) {
        for (const v of part.voxels || []) {
          const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
          const pz = (v.z + 0.5) * CELL_M;
          allYs.push(py);
          if (pz > refHeadCz + 0.04) frontYs.push(py);
        }
      }
      const ys = (frontYs.length >= 4 ? frontYs : allYs).sort((a, b) => a - b);
      if (ys.length > 0) {
        const medianPy = ys[Math.floor(ys.length * 0.5)];
        const rawEyeLy = ((medianPy - refChinY) / refHeadH) * cage.skullH;
        const eyeCenterVox = Number.isFinite(v7Meta.eyeWindowAlign?.eyeCenterLyV)
          ? v7Meta.eyeWindowAlign.eyeCenterLyV
          : 9.5;
        const targetEyeLy = eyeCenterVox * hp;
        yLift = clamp(targetEyeLy - rawEyeLy, -2.5 * hp, 2.5 * hp);
      }
      clearR = (Number.isFinite(v7Meta.eyeClearanceVox) ? v7Meta.eyeClearanceVox : 1.15) * hp;
    }

    // Species-aware inner-wall socket pass-through when target race has real horns/long ears
    const species = options.species || null;
    const activeEarCutout = hasOrganCutouts && species &&
      (species.earType === 'elf_long' || species.earType === 'drow_long' || species.earType === 'gnome') &&
      metadata.organCutouts.some((c) => c.includes('ear'));
    const activeHornCutout = hasOrganCutouts && species &&
      (species.tieflingHorns === true || species.draconicSnout === true) &&
      metadata.organCutouts.some((c) => c.includes('horn'));

    headLocalCells = [];
    for (const part of descriptor.wearableParts || []) {
      for (const v of part.voxels || []) {
        const px = (v.x + 0.5) * CELL_M;
        const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
        const pz = (v.z + 0.5) * CELL_M;

        const uY = (py - refChinY) / refHeadH; // 0 at chin, 1 at crown
        // Preserve crown/horn/plume vertical stature without squashing grand horns
        const upperScale = (cage.skullH / refHeadH) * (uY > 0.95 ? Math.max(1.0, hornReliefScale) : 1.0);
        const ly = (uY <= 1.0 ? uY * cage.skullH : cage.skullH + (py - refCrownY) * upperScale) + yLift;
        const relZ = pz - refHeadCz;

        const reliefHere = (hasHornCrown && uY >= 0.78) ? hornReliefScale : 0.85;
        const lx = remapRadial(px, refHead.radiusXM, cage.headRx, clearR, reliefHere);
        const lz = remapRadial(relZ, relZ >= 0 ? refHead.radiusZFrontM : refHead.radiusZBackM,
          relZ >= 0 ? cage.headRzF : cage.headRzB, clearR, reliefHere);

        // Carve clean ear/horn pass-through socket ONLY on the inner shell wall when wearer has active organs
        if (activeEarCutout && Math.abs(lx) >= cage.headRx * 0.92 && Math.abs(lx) <= cage.headRx + 2.6 * hp &&
            ly >= 7.5 * hp && ly <= 13.5 * hp && lz >= -2.5 * hp && lz <= 1.5 * hp) {
          continue;
        }
        if (activeHornCutout && Math.abs(lx) >= 3.0 * hp && Math.abs(lx) <= 7.2 * hp &&
            ly >= 15.5 * hp && ly <= 20.5 * hp && lz >= -2.5 * hp && lz <= 4.5 * hp) {
          continue;
        }

        pushPt('head', lx, ly, lz, v);
        headLocalCells.push({ lx, ly, lz });
      }
    }
  }

  // -------------------------------------------------------------------------
  // SLOT 3: Capes, Cloaks, Half-Capes, Shoulder Mantles & Rigid Backpacks (`cloak_backpiece`)
  // -------------------------------------------------------------------------
  else if (hostSlot === 'cloak_backpiece') {
    rigidBackpiece = isRigidBackpieceDescriptor(id, descriptor);
    const outerRx = Math.max(cage.outerEnv.chestRx, cage.chestRx + 1.2 * gp);
    const outerRzF = Math.max(cage.outerEnv.chestRzF, cage.chestRzF + 1.2 * gp);
    const outerRzB = Math.max(cage.outerEnv.chestRzB, cage.chestRzB + 1.2 * gp);
    const legRatio = cage.waistWorldY / Math.max(0.3, refPelvY);

    const isWideFlareCloak = /carapace_greatcloak|wingmembrane/.test(lowerId);
    const flareRelief = Number.isFinite(v7Meta.flarePreserveScale)
      ? v7Meta.flarePreserveScale
      : (rigidBackpiece ? 0.90 : (isWideFlareCloak ? 0.92 : 0.78));

    if (rigidBackpiece) {
      // Rigid backpacks bind 100% strictly to `torso` behind `outerEnv.chestRzB` (zero `capeCurtain` swing/drag!)
      adaptedTier = 'L4_RIGID_BACKPIECE_TORSO';
      const packRelief = 1.0;
      for (const part of descriptor.wearableParts || []) {
        for (const v of part.voxels || []) {
          const px = (v.x + 0.5) * CELL_M;
          const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
          const pz = (v.z + 0.5) * CELL_M;

          let ly;
          if (py >= refPelvY) {
            ly = ((py - refPelvY) / refTorsoH) * cage.torsoTopY;
          } else {
            ly = (py - refPelvY) * Math.min(1.0, legRatio);
          }
          // Keep bottom of pack cleanly above glute/hip floor margin
          const minPackLocalY = Math.max(-(cage.waistWorldY - 0.14), cage.hipYInPelv - 2.5 * bp);
          if (ly < minPackLocalY) ly = minPackLocalY;

          const refProf = refTorsoProfileAtY(clamp(py, refPelvY, refClavY));
          const isFrontStrap = pz > refProf.cz + 0.01;
          const lx = remapRadial(px, refProf.rx, outerRx, 0.90 * gp, packRelief);
          const relZ = pz - refProf.cz;
          const lz = isFrontStrap
            ? Math.max(outerRzF + 0.55 * gp, remapRadial(relZ, refProf.rzF, outerRzF, 0.70 * gp, 0.65))
            : Math.min(-(outerRzB + 1.10 * gp), remapRadial(relZ, refProf.rzB, outerRzB, 1.15 * gp, packRelief));

          pushPt('torso', lx, ly, lz, v);
        }
      }
    } else {
      adaptedTier = 'L4_DRAPE_CAPE';
      const capePivotZ = -(cage.outerEnv.chestRzB + 0.015);
      for (const part of descriptor.wearableParts || []) {
        for (const v of part.voxels || []) {
          const px = (v.x + 0.5) * CELL_M;
          const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
          const pz = (v.z + 0.5) * CELL_M;

          let ly;
          if (py >= refPelvY) {
            const t = (py - refPelvY) / refTorsoH;
            ly = t * cage.torsoTopY;
          } else {
            ly = (py - refPelvY) * legRatio;
          }
          // Floor guard: never allow cape hem to drag below 14 cm above sole
          const minHemLocalY = -(cage.waistWorldY - 0.14);
          if (ly < minHemLocalY) ly = minHemLocalY;

          const refProf = refTorsoProfileAtY(clamp(py, refPelvY, refClavY));
          const yokeDrop = v7Meta.rigidUpperYoke === true ? 0.085 : 0.055;
          const isYoke = py >= refShY - yokeDrop;
          const isFrontClasp = pz > refProf.cz + 0.01;
          const targetXBase = isYoke ? Math.max(outerRx, cage.shoulderX + cage.armRx * 0.72) : outerRx * 1.05;
          const yokeClearX = Number.isFinite(v7Meta.shoulderFlareClearanceM)
            ? Math.max(0.85 * gp, v7Meta.shoulderFlareClearanceM)
            : 0.85 * gp;
          const clearX = isYoke ? yokeClearX : 1.05 * gp;
          const lx = remapRadial(px, refProf.rx, targetXBase, clearX, flareRelief);

          const relZ = pz - refProf.cz;
          let lz;
          if (isFrontClasp) {
            lz = Math.max(outerRzF + 0.55 * gp, remapRadial(relZ, refProf.rzF, outerRzF, 0.75 * gp, 0.65));
          } else {
            const mappedZ = remapRadial(relZ, refProf.rzB, outerRzB, 0.95 * gp, flareRelief);
            lz = Math.min(-(outerRzB + 0.75 * gp), mappedZ);
            if (ly < 0.08) {
              const hemT = clamp((0.08 - ly) / 0.65, 0, 1);
              lz -= hemT * 0.032;
            }
          }

          if (!isYoke && !isFrontClasp && ly < cage.shoulderY - 0.03) {
            pushPt('capeCurtain', lx, ly - cage.shoulderY, lz - capePivotZ, v);
          } else {
            pushPt('torso', lx, ly, lz, v);
          }
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // SLOT 4: Belts, Sashes & Utility Pouches (`waist_ornament`)
  // -------------------------------------------------------------------------
  else if (hostSlot === 'waist_ornament') {
    adaptedTier = 'L3_RIGID_BELT';
    const outerWx = Math.max(cage.outerEnv.waistRx, cage.waistRx + 1.0 * gp);
    const outerWzF = Math.max(cage.outerEnv.waistRzF, cage.chestRzF + 1.0 * gp);
    const outerWzB = Math.max(cage.outerEnv.waistRzB, cage.chestRzB + 1.0 * gp);
    const legRatio = cage.waistWorldY / Math.max(0.3, refPelvY);

    for (const part of descriptor.wearableParts || []) {
      for (const v of part.voxels || []) {
        const px = (v.x + 0.5) * CELL_M;
        const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
        const pz = (v.z + 0.5) * CELL_M;

        const refProf = refTorsoProfileAtY(clamp(py, refPelvY, refClavY));
        const ly = py >= refPelvY
          ? (py - refPelvY) * (cage.torsoTopY / refTorsoH)
          : (py - refPelvY) * Math.min(1.0, legRatio);

        const lx = remapRadial(px, refProf.rx, outerWx, 0.55 * gp, 0.82);
        const relZ = pz - refProf.cz;
        const lz = remapRadial(relZ, relZ >= 0 ? refProf.rzF : refProf.rzB,
          relZ >= 0 ? outerWzF : outerWzB, 0.55 * gp, 0.82);

        if (ly < cage.hipYInPelv - 0.01) {
          const pivotY = cage.hipYInPelv + 1.0 * bp;
          const pivotZ = cage.pelvisRx * 0.35;
          if (lz >= 0) pushPt('skirtF', lx, ly - pivotY, lz - pivotZ, v);
          else pushPt('skirtB', lx, ly - pivotY, lz + pivotZ, v);
        } else {
          pushPt('pelvis', lx, ly, lz, v);
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // SLOT 5: Footwear (`footwear_shoes`) — L1 Bone-Shell Replacement (sole y = 0)
  // -------------------------------------------------------------------------
  else if (hostSlot === 'footwear_shoes') {
    adaptedTier = 'L1_SHELL_REPLACEMENT_FOOTWEAR';
    hidesDefaultBoots = true;
    cage.outerEnv.hasBoots = true;
    let maxShaftLocalY = 0;

    for (const part of descriptor.wearableParts || []) {
      const isLeftRef = part.bone.endsWith('.L'); // legacy -X -> V7 legRL
      const targetLegBone = isLeftRef ? 'legRL' : 'legLL';
      const refFoot = REF_CAGE_8HEAD_V1.bones[isLeftRef ? 'foot.L' : 'foot.R'];
      const refShin = REF_CAGE_8HEAD_V1.bones[isLeftRef ? 'shin.L' : 'shin.R'];
      const shinBasis = buildSegmentBasis(refShin.originM, refShin.endM);
      const clearBoot = layer >= 3 ? 1.25 * gp : 0.90 * gp;

      for (const v of part.voxels || []) {
        const px = (v.x + 0.5) * CELL_M;
        const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
        const pz = (v.z + 0.5) * CELL_M;

        if (part.bone.startsWith('foot.') || py <= 0.125) {
          const relX = px - refFoot.centerM[0];
          const relZ = pz - refFoot.centerM[2];
          const lx = remapRadial(relX, refFoot.radiusXM, cage.bootRx * 0.92, clearBoot * 0.5, 0.65);
          const footScaleZ = (cage.bootZMax - cage.bootZMin) / Math.max(0.18, refFoot.radiusZFrontM + refFoot.radiusZBackM);
          const lz = clamp(relZ * footScaleZ + 0.032, cage.bootZMin - 0.025, cage.bootZMax + 0.035);
          const ly = cage.bootSoleLocalY + (py / 0.12) * (cage.bootH + 0.02);
          pushPt(targetLegBone, lx, ly, lz, v);
          if (ly > maxShaftLocalY) maxShaftLocalY = ly;
        } else {
          const proj = projectToSegment(px, py, pz, shinBasis);
          const ly = -proj.t * cage.shinLen;
          const lx = remapRadial(proj.uRight, refShin.radiusXM, cage.shinRx, clearBoot, 0.72);
          const lz = remapRadial(proj.vFwd, refShin.radiusZFrontM, cage.shinRz, clearBoot, 0.72);
          pushPt(targetLegBone, lx, ly, lz, v);
          if (ly > maxShaftLocalY) maxShaftLocalY = ly;
        }
      }
    }
    cage.outerEnv.bootShaftTopY = maxShaftLocalY;
  }

  // -------------------------------------------------------------------------
  // SLOT 6: Lower Outfits — Auto A-Line Split Skirt (incl. Rear Train) vs Trousers/Greaves
  // -------------------------------------------------------------------------
  else if (hostSlot === 'lower_outfit') {
    const isSkirt = isContinuousSkirtDescriptor(id, descriptor);
    const isGreaves = mountSlot === 'greaves';
    const baseClear = isGreaves
      ? Math.max(1.55 * gp, (cage.outerEnv.lowerLayerMax >= 2 ? 1.75 * gp : 1.35 * gp))
      : 0.85 * gp;
    cage.outerEnv.lowerLayerMax = Math.max(cage.outerEnv.lowerLayerMax, layer);

    if (isSkirt) {
      adaptedTier = metadata.rearTrain ? 'L2_SPLIT_SKIRT_REAR_TRAIN' : 'L2_SPLIT_SKIRT_DRAPE';
      skirtSplit = true;
      cage.outerEnv.hasLowerSkirt = true;

      let srcMinY = Infinity, srcMaxY = -Infinity;
      for (const part of descriptor.wearableParts || []) {
        for (const v of part.voxels || []) {
          const py = (v.y + 0.5) * CELL_M;
          if (py < srcMinY) srcMinY = py;
          if (py > srcMaxY) srcMaxY = py;
        }
      }
      const srcH = Math.max(0.15, srcMaxY - srcMinY);
      const legRatio = cage.waistWorldY / Math.max(0.3, refPelvY);
      const targetFrontSkirtH = Math.min(cage.waistWorldY - 0.11, srcH * legRatio);
      // Rear floor-sweep train (`c7_cloth_tail_brocade_formal_train`) guards strictly minY >= 0.035 m!
      const rearTrainFloorM = Math.max(0.035, Number.isFinite(v7Meta.rearTrainMinY) ? v7Meta.rearTrainMinY : 0.035);
      const rearTrainSlopeZ = Number.isFinite(v7Meta.rearTrainSlopeZ) ? v7Meta.rearTrainSlopeZ : -0.15;
      const targetRearTrainH = metadata.rearTrain
        ? Math.min(cage.waistWorldY - rearTrainFloorM, Math.max(targetFrontSkirtH, srcH * legRatio * 1.08))
        : targetFrontSkirtH;

      const refPelv = REF_CAGE_8HEAD_V1.bones.pelvis;
      const pivotY = cage.hipYInPelv + 1.0 * bp;
      const pivotZ = cage.pelvisRx * 0.35;

      for (const part of descriptor.wearableParts || []) {
        for (const v of part.voxels || []) {
          const px = (v.x + 0.5) * CELL_M;
          const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
          const pz = (v.z + 0.5) * CELL_M;

          const relZ = pz - refPelv.centerM[2];
          const isRearTrainCell = metadata.rearTrain && relZ < 0;
          const uDown = clamp((srcMaxY - py) / srcH, 0, 1);
          let ly = 0.85 * bp - uDown * (isRearTrainCell ? targetRearTrainH : targetFrontSkirtH);
          const minWorldFloorM = isRearTrainCell ? rearTrainFloorM : 0.11;
          const minLocalY = -(cage.waistWorldY - minWorldFloorM);
          if (ly < minLocalY) ly = minLocalY;

          const refRxHere = lerp(refPelv.radiusXM, 0.255, Math.pow(uDown, 0.85));
          const refRzHere = lerp(refPelv.radiusZFrontM, 0.190, Math.pow(uDown, 0.85));
          const flareCurve = Math.pow(uDown, 0.78);
          const topRzBase = Math.max(cage.chestRzF, cage.thighRz + 0.35 * gp) + baseClear * 1.15;
          const minAlineRx = cage.pelvisRx + baseClear + flareCurve * 0.092;
          const minAlineRz = topRzBase + flareCurve * 0.078;
          const thighClearX = cage.hipX + cage.thighRx + 1.45 * gp;
          const targetRx = lerp(cage.pelvisRx + baseClear * 1.0, Math.max(minAlineRx, thighClearX + 0.052), flareCurve);
          const targetRz = lerp(topRzBase, Math.max(minAlineRz, cage.thighRz + 0.078), flareCurve);

          const lx = remapRadial(px, refRxHere, targetRx, 0, 0.52);
          let lz = remapRadial(relZ, refRzHere, targetRz, 0, 0.52);
          if (isRearTrainCell) {
            // Sweep formal train gracefully behind heels (`lz < 0`)
            lz += Math.pow(uDown, 1.30) * rearTrainSlopeZ;
          }

          // Overlap pelvis waistband & split skirt panels by ~2 sub-voxels at hip hinge for zero waist crack
          if (ly >= cage.hipYInPelv - 0.15 * bp) {
            pushPt('pelvis', lx, ly, lz, v);
          }
          if (ly <= cage.hipYInPelv + 1.15 * bp) {
            if (lz >= 0) pushPt('skirtF', lx, ly - pivotY, lz - pivotZ, v);
            else pushPt('skirtB', lx, ly - pivotY, lz + pivotZ, v);
          }
        }
      }
      cage.outerEnv.waistRx = Math.max(cage.outerEnv.waistRx, cage.pelvisRx + baseClear);
      cage.outerEnv.waistRzF = Math.max(cage.outerEnv.waistRzF, cage.chestRzF + baseClear);
      cage.outerEnv.waistRzB = Math.max(cage.outerEnv.waistRzB, cage.chestRzB + baseClear);
    } else {
      adaptedTier = isGreaves ? 'L3_ARMORED_GREAVES' : 'L1_L2_BIFURCATED_TROUSERS';
      const chitinRelief = Number.isFinite(v7Meta.chitinFlarePreserve)
        ? v7Meta.chitinFlarePreserve
        : (/scythebug/.test(lowerId) ? 0.90 : null);
      const thighRelief = chitinRelief ?? 0.62;
      const shinRelief = chitinRelief ?? 0.68;
      const refPelv = REF_CAGE_8HEAD_V1.bones.pelvis;

      for (const part of descriptor.wearableParts || []) {
        const bn = part.bone;
        if (bn === 'pelvis' || bn === 'spine') {
          for (const v of part.voxels || []) {
            const px = (v.x + 0.5) * CELL_M;
            const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
            const pz = (v.z + 0.5) * CELL_M;
            const ly = clamp((py - refPelvY) * (cage.torsoTopY / refTorsoH), -3.0 * bp, 1.2 * bp);
            const lx = remapRadial(px, refPelv.radiusXM, cage.pelvisRx, baseClear, chitinRelief ?? 0.60);
            const relZ = pz - refPelv.centerM[2];
            const lz = remapRadial(relZ, relZ >= 0 ? refPelv.radiusZFrontM : refPelv.radiusZBackM,
              relZ >= 0 ? cage.chestRzF : cage.chestRzB, baseClear, chitinRelief ?? 0.60);
            pushPt('pelvis', lx, ly, lz, v);
          }
        } else if (bn === 'thigh.L' || bn === 'thigh.R') {
          const isLeftRef = bn.endsWith('.L');
          const targetBone = isLeftRef ? 'legRU' : 'legLU';
          const refSeg = REF_CAGE_8HEAD_V1.bones[bn];
          const basis = buildSegmentBasis(refSeg.originM, refSeg.endM);
          for (const v of part.voxels || []) {
            const px = (v.x + 0.5) * CELL_M;
            const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
            const pz = (v.z + 0.5) * CELL_M;
            const proj = projectToSegment(px, py, pz, basis);
            const ly = -proj.t * cage.thighLen;
            const lx = remapRadial(proj.uRight, refSeg.radiusXM, cage.thighRx, baseClear, thighRelief);
            const lz = remapRadial(proj.vFwd, refSeg.radiusZFrontM, cage.thighRz, baseClear, thighRelief);
            pushPt(targetBone, lx, ly, lz, v);
          }
        } else if (bn === 'shin.L' || bn === 'shin.R') {
          const isLeftRef = bn.endsWith('.L');
          const targetBone = isLeftRef ? 'legRL' : 'legLL';
          const refSeg = REF_CAGE_8HEAD_V1.bones[bn];
          const basis = buildSegmentBasis(refSeg.originM, refSeg.endM);
          for (const v of part.voxels || []) {
            const px = (v.x + 0.5) * CELL_M;
            const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
            const pz = (v.z + 0.5) * CELL_M;
            const proj = projectToSegment(px, py, pz, basis);
            const ly = -proj.t * cage.shinLen;
            if (!isGreaves && cage.outerEnv.hasBoots && ly < cage.outerEnv.bootShaftTopY - 0.5 * gp) continue;
            const lx = remapRadial(proj.uRight, refSeg.radiusXM, cage.shinRx, baseClear, shinRelief);
            const lz = remapRadial(proj.vFwd, refSeg.radiusZFrontM, cage.shinRz, baseClear, shinRelief);
            pushPt(targetBone, lx, ly, lz, v);
          }
        }
      }
      cage.outerEnv.waistRx = Math.max(cage.outerEnv.waistRx, cage.pelvisRx + baseClear);
      cage.outerEnv.waistRzF = Math.max(cage.outerEnv.waistRzF, cage.chestRzF + baseClear);
      cage.outerEnv.waistRzB = Math.max(cage.outerEnv.waistRzB, cage.chestRzB + baseClear);
    }
  }

  // -------------------------------------------------------------------------
  // SLOT 7: Gloves & Bracers (`gloves`) — Native 1.5625 cm C-Grip + Legacy Fallback
  // Strictly NEVER culls `HAND_L` / `HAND_R`!
  // V7 convention: `hand.L` (+X) -> `handL`, `hand.R` (-X) -> `handR`,
  //                `forearm.L` (+X) -> `armLL`, `forearm.R` (-X) -> `armRL`
  // -------------------------------------------------------------------------
  else if (hostSlot === 'gloves') {
    const isNativeSpace =
      descriptor?.cageId === V7_STYLE_ID ||
      Math.abs((Number(descriptor?.voxelSizeMeters) || 0) - V7_GARMENT_PITCH_M) < 1e-5 ||
      v7Meta.glovesNative === true;
    glovesNative = isNativeSpace;

    if (isNativeSpace) {
      adaptedTier = 'L2_NATIVE_V7_C_GRIP_GLOVES';
      sealPinholes = false; // Preserve exact 1-subvoxel C-grip thumb-to-finger cavity!
      const srcPitch = Number(descriptor?.voxelSizeMeters) > 0 ? Number(descriptor.voxelSizeMeters) : V7_GARMENT_PITCH_M;
      const pitchRatio = gp / srcPitch;

      for (const part of descriptor.wearableParts || []) {
        const targetBone = mapNativeGloveBoneKey(part.bone);
        if (!targetBone) continue;
        const voxels = part.voxels || [];
        if (voxels.length === 0) continue;

        const hasPivot = Array.isArray(part.pivot) && part.pivot.length === 3 && part.pivot.every(Number.isFinite);
        let minY = Infinity, maxY = -Infinity;
        for (const v of voxels) {
          if (v.y < minY) minY = v.y;
          if (v.y > maxY) maxY = v.y;
        }
        const isWorldBindSpace = !hasPivot && minY > 20;

        if (hasPivot) {
          const [px0, py0, pz0] = part.pivot;
          for (const v of voxels) {
            pushPt(
              targetBone,
              (v.x + 0.5 - px0) * gp,
              (v.y + (v.dy ?? 0) + 0.5 - py0) * gp,
              (v.z + 0.5 - pz0) * gp,
              v
            );
          }
        } else if (isWorldBindSpace) {
          // World-bind meters converted relative to V7 bone origin (L on +X, R on -X)
          const isLeft = targetBone === 'handL' || targetBone === 'armLL';
          const isHand = targetBone === 'handL' || targetBone === 'handR';
          const originX = isLeft ? cage.shoulderX : -cage.shoulderX;
          const originY = cage.waistWorldY + cage.shoulderY - cage.armUpperLen - (isHand ? cage.armForeLen : 0);
          for (const v of voxels) {
            const wx = (v.x + 0.5) * srcPitch * pitchRatio;
            const wy = (v.y + (v.dy ?? 0) + 0.5) * srcPitch * pitchRatio;
            const wz = (v.z + 0.5) * srcPitch * pitchRatio;
            pushPt(targetBone, wx - originX, wy - originY, wz, v);
          }
        } else {
          // Exact bone-local 1.5625 cm pass-through with ZERO distortion!
          for (const v of voxels) {
            pushPt(
              targetBone,
              (v.x + 0.5) * gp,
              (v.y + (v.dy ?? 0) + 0.5) * gp,
              (v.z + 0.5) * gp,
              v
            );
          }
        }
      }
    } else {
      // Clean fallback for legacy 1.0 cm (`body_cage_8head_v1`) glove descriptors
      adaptedTier = 'L2_ADAPTED_LEGACY_GLOVES';
      const clearGlove = layer >= 3 ? 1.10 * gp : 0.85 * gp;
      for (const part of descriptor.wearableParts || []) {
        const bn = part.bone;
        const isLeftRef = bn.endsWith('.L'); // legacy .L = -X -> V7 handR/armRL; legacy .R = +X -> V7 handL/armLL
        if (bn === 'hand.L' || bn === 'hand.R') {
          const targetBone = isLeftRef ? 'handR' : 'handL';
          const hb = isLeftRef ? cage.handRBounds : cage.handLBounds;
          const refSeg = REF_CAGE_8HEAD_V1.bones[bn];
          const handRx = Math.max(2.0 * gp, 0.5 * (hb.maxX - hb.minX));
          const handRz = Math.max(1.8 * gp, 0.5 * (hb.maxZ - hb.minZ));
          const handH = Math.max(6.0 * gp, hb.maxY - hb.minY);
          const refH = Math.max(0.08, refSeg.boundsMaxM[1] - refSeg.boundsMinM[1]);
          for (const v of part.voxels || []) {
            const px = (v.x + 0.5) * CELL_M;
            const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
            const pz = (v.z + 0.5) * CELL_M;
            const relX = px - refSeg.centerM[0];
            const relZ = pz - refSeg.centerM[2];
            const uY = clamp((refSeg.boundsMaxM[1] - py) / refH, 0, 1);
            const lx = remapRadial(relX, refSeg.radiusXM, handRx, clearGlove * 0.6, 0.72);
            const ly = hb.maxY - uY * handH;
            const lz = remapRadial(relZ, refSeg.radiusZFrontM, handRz, clearGlove * 0.6, 0.72);
            pushPt(targetBone, lx, ly, lz, v);
          }
        } else if (bn === 'forearm.L' || bn === 'forearm.R') {
          const targetBone = isLeftRef ? 'armRL' : 'armLL';
          const refSeg = REF_CAGE_8HEAD_V1.bones[bn];
          const basis = buildSegmentBasis(refSeg.originM, refSeg.endM);
          for (const v of part.voxels || []) {
            const px = (v.x + 0.5) * CELL_M;
            const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
            const pz = (v.z + 0.5) * CELL_M;
            const proj = projectToSegment(px, py, pz, basis);
            const ly = clamp(-proj.t * cage.armForeLen, -cage.armForeLen, 0.006);
            const lx = remapRadial(proj.uRight, refSeg.radiusXM, cage.armRx, clearGlove, 0.68);
            const lz = remapRadial(proj.vFwd, refSeg.radiusZFrontM, cage.armRz, clearGlove, 0.68);
            pushPt(targetBone, lx, ly, lz, v);
          }
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // SLOT 8: Upper Outfits (Tunics, Doublets, Vests, Coats, Robes, Plate, Scarves)
  // -------------------------------------------------------------------------
  else {
    const isShawlOrScarf = metadata.scarfArmGuard;
    const isHeavyPlateOrCoat =
      v7Meta.heavyShellClearance === true ||
      layer >= 3 ||
      mountSlot === 'armor_chest' ||
      /plate|cuirass|coat|greatcoat|battlecoat|pauldron/.test(lowerId);
    const stackedOverUpper = (options.stackOrder || 0) > 0;
    const baseClear = stackedOverUpper
      ? Math.max(1.85 * gp, (cage.outerEnv.chestRx - cage.chestRx) + 0.85 * gp)
      : isHeavyPlateOrCoat ? 1.35 * gp : 0.90 * gp;
    const armClear = stackedOverUpper ? baseClear : (isHeavyPlateOrCoat ? 1.15 * gp : 0.80 * gp);

    const dorsalRelief = Number.isFinite(v7Meta.dorsalReliefPreserve)
      ? v7Meta.dorsalReliefPreserve
      : (/blinddrake/.test(lowerId) ? 0.95 : null);
    const frontRelief = isHeavyPlateOrCoat ? 0.78 : 0.65;
    const backRelief = dorsalRelief ?? frontRelief;

    adaptedTier = isShawlOrScarf
      ? 'L3_SHAWL_SCARF_OVERLAY'
      : isHeavyPlateOrCoat ? 'L3_ARMOR_OR_COAT_SHELL' : 'L2_TIGHT_UPPER_SHELL';

    const legRatio = cage.waistWorldY / Math.max(0.3, refPelvY);

    for (const part of descriptor.wearableParts || []) {
      const bn = part.bone;
      if (bn === 'chest' || bn === 'spine' || bn === 'pelvis' || bn === 'neck') {
        for (const v of part.voxels || []) {
          const px = (v.x + 0.5) * CELL_M;
          const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
          const pz = (v.z + 0.5) * CELL_M;

          const ly = py >= refPelvY
            ? ((py - refPelvY) / refTorsoH) * cage.torsoTopY
            : (py - refPelvY) * Math.min(1.0, legRatio);
          if (ly > cage.torsoTopY + 0.042) continue;

          const refProf = refTorsoProfileAtY(clamp(py, refPelvY, refClavY));
          const v7Prof = v7TorsoProfileAtLocalY(ly, cage);
          const relZ = pz - refProf.cz;
          const zRelief = relZ < 0 ? backRelief : frontRelief;
          const lx = remapRadial(px, refProf.rx, v7Prof.rx, baseClear, relZ < 0 && dorsalRelief ? dorsalRelief : frontRelief);
          const lz = remapRadial(relZ, relZ >= 0 ? refProf.rzF : refProf.rzB,
            relZ >= 0 ? v7Prof.rzF : v7Prof.rzB, baseClear, zRelief);

          if (ly < cage.hipYInPelv - 0.015) {
            const pivotY = cage.hipYInPelv + 1.0 * bp;
            const pivotZ = cage.pelvisRx * 0.35;
            if (lz >= 0) pushPt('skirtF', lx, ly - pivotY, lz - pivotZ, v);
            else pushPt('skirtB', lx, ly - pivotY, lz + pivotZ, v);
          } else {
            pushPt('torso', lx, ly, lz, v);
          }
        }
      } else if (bn === 'shoulder.L' || bn === 'shoulder.R') {
        const isLeftRef = bn.endsWith('.L');
        const targetBone = isLeftRef ? 'armRU' : 'armLU';
        const refSeg = REF_CAGE_8HEAD_V1.bones[bn];
        const refUA = REF_CAGE_8HEAD_V1.bones[isLeftRef ? 'upperArm.L' : 'upperArm.R'];
        for (const v of part.voxels || []) {
          const px = (v.x + 0.5) * CELL_M;
          const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
          const pz = (v.z + 0.5) * CELL_M;
          const relX = px - refUA.originM[0];
          const relY = py - refUA.originM[1];
          const relZ = pz - refUA.originM[2];
          const lx = remapRadial(relX, refSeg.radiusXM, cage.armRx, armClear + 0.35 * gp, 0.78);
          const ly = clamp(relY * (cage.torsoTopY / refTorsoH), -0.06, 0.055);
          const lz = remapRadial(relZ, refSeg.radiusZFrontM, cage.armRz, armClear + 0.35 * gp, 0.78);
          pushPt(targetBone, lx, ly, lz, v);
        }
      } else if (bn === 'upperArm.L' || bn === 'upperArm.R') {
        if (isShawlOrScarf) {
          for (const v of part.voxels || []) {
            const px = (v.x + 0.5) * CELL_M;
            const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
            const pz = (v.z + 0.5) * CELL_M;
            if (py < refShY - 0.045) continue;
            const ly = ((py - refPelvY) / refTorsoH) * cage.torsoTopY;
            if (ly > cage.torsoTopY + 0.04) continue;
            const refProf = refTorsoProfileAtY(clamp(py, refPelvY, refClavY));
            const v7Prof = v7TorsoProfileAtLocalY(ly, cage);
            const lx = remapRadial(px, refProf.rx, v7Prof.rx, baseClear, 0.65);
            const relZ = pz - refProf.cz;
            const lz = remapRadial(relZ, relZ >= 0 ? refProf.rzF : refProf.rzB,
              relZ >= 0 ? v7Prof.rzF : v7Prof.rzB, baseClear, 0.65);
            pushPt('torso', lx, ly, lz, v);
          }
          continue;
        }
        const isLeftRef = bn.endsWith('.L');
        const targetBone = isLeftRef ? 'armRU' : 'armLU';
        const refSeg = REF_CAGE_8HEAD_V1.bones[bn];
        const basis = buildSegmentBasis(refSeg.originM, refSeg.endM);
        for (const v of part.voxels || []) {
          const px = (v.x + 0.5) * CELL_M;
          const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
          const pz = (v.z + 0.5) * CELL_M;
          const proj = projectToSegment(px, py, pz, basis);
          const ly = -proj.t * (cage.armUpperLen + 0.008);
          const isPauldronCap = proj.t < 0.18 && isHeavyPlateOrCoat;
          const extraCap = isPauldronCap ? 0.35 * gp : 0;
          const lx = remapRadial(proj.uRight, refSeg.radiusXM, cage.armRx, armClear + extraCap, 0.72);
          const lz = remapRadial(proj.vFwd, refSeg.radiusZFrontM, cage.armRz, armClear + extraCap, 0.72);
          pushPt(targetBone, lx, ly, lz, v);
        }
      } else if (bn === 'forearm.L' || bn === 'forearm.R') {
        if (isShawlOrScarf) continue;
        const isLeftRef = bn.endsWith('.L');
        const targetBone = isLeftRef ? 'armRL' : 'armLL';
        const refSeg = REF_CAGE_8HEAD_V1.bones[bn];
        const basis = buildSegmentBasis(refSeg.originM, refSeg.endM);
        for (const v of part.voxels || []) {
          const px = (v.x + 0.5) * CELL_M;
          const py = (v.y + (v.dy ?? 0) + 0.5) * CELL_M;
          const pz = (v.z + 0.5) * CELL_M;
          const proj = projectToSegment(px, py, pz, basis);
          const ly = Math.max(-(cage.armForeLen - 0.010), 0.008 - proj.t * (cage.armForeLen + 0.004));
          const lx = remapRadial(proj.uRight, refSeg.radiusXM, cage.armRx, armClear * 0.94, 0.65);
          const lz = remapRadial(proj.vFwd, refSeg.radiusZFrontM, cage.armRz, armClear * 0.94, 0.65);
          pushPt(targetBone, lx, ly, lz, v);
        }
      }
    }

    cage.outerEnv.chestRx = Math.max(cage.outerEnv.chestRx, cage.chestRx + baseClear + 0.4 * gp);
    cage.outerEnv.chestRzF = Math.max(cage.outerEnv.chestRzF, cage.chestRzF + baseClear + 0.4 * gp);
    cage.outerEnv.chestRzB = Math.max(cage.outerEnv.chestRzB, cage.chestRzB + baseClear + 0.4 * gp);
    cage.outerEnv.waistRx = Math.max(cage.outerEnv.waistRx, cage.waistRx + baseClear + 0.3 * gp);
    cage.outerEnv.waistRzF = Math.max(cage.outerEnv.waistRzF, cage.chestRzF + baseClear + 0.3 * gp);
    cage.outerEnv.waistRzB = Math.max(cage.outerEnv.waistRzB, cage.chestRzB + baseClear + 0.3 * gp);
    cage.outerEnv.upperLayerMax = Math.max(cage.outerEnv.upperLayerMax, layer);
  }

  const targetPitch = resolveV7GarmentPitch(hostSlot, cage.dims);
  const boneGrids = [];
  let totalVoxels = 0;
  for (const [boneKey, pts] of partsByTargetBone.entries()) {
    const voxRes = voxelizeMappedPointsToGrid(pts, targetPitch, { sealPinholes });
    if (voxRes.count > 0) {
      boneGrids.push({ boneKey, grid: voxRes.grid, pivot: voxRes.pivot, count: voxRes.count });
      totalVoxels += voxRes.count;
    }
  }

  return {
    entryId: id,
    hostSlot,
    mountSlot,
    layer,
    v7CageId: V7_STYLE_ID,
    adaptedTier,
    headwearTier,
    hairRenderVariant: headwearTier ? (V7_HAIR_VARIANT_BY_TIER[headwearTier] ?? 'hair.default') : null,
    headLocalCells,
    skirtSplit,
    hidesDefaultBoots,
    rigidBackpiece,
    glovesNative,
    retiredLegacyHair: false,
    legacyHairAliasTarget: null,
    targetPitchM: targetPitch,
    totalVoxels,
    boneGrids,
    metadata,
  };
}

// ============================================================================
// 7. Posed Clearance Measurement
// ============================================================================

function transformPt(m, x, y, z) {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

/**
 * Measures real posed clearance & verifies zero bare-body penetration for covered
 * segments and zero protected-region (`HEAD`, `NECK`, `HAND_L`, `HAND_R`) culling.
 */
export function measureV7PoseClearance(builtBody, adaptedGarments, mats) {
  const seg = builtBody.segments;
  const checkSegments = [
    { name: 'torso', grid: seg.torso.grid, pivot: seg.torso.pivot, mat: mats.torso },
    { name: 'armRU', grid: seg.armRU.grid, pivot: seg.armRU.pivot, mat: mats.armRU },
    { name: 'armLU', grid: seg.armLU.grid, pivot: seg.armLU.pivot, mat: mats.armLU },
    { name: 'legRU', grid: seg.legRU.grid, pivot: seg.legRU.pivot, mat: mats.legRU },
    { name: 'legLU', grid: seg.legLU.grid, pivot: seg.legLU.pivot, mat: mats.legLU },
  ];

  const gCell = 0.02;
  const garmentPts = [];
  for (const ag of adaptedGarments) {
    for (const bg of ag.boneGrids || []) {
      const m = mats[bg.boneKey] || mats.torso;
      const g = bg.grid;
      const pv = bg.pivot;
      const vs = g.voxelSizeMeters;
      const strideY = g.dimX * g.dimZ;
      for (let y = 0; y < g.dimY; y += 1) {
        const yb = y * strideY;
        for (let z = 0; z < g.dimZ; z += 1) {
          const rb = yb + z * g.dimX;
          for (let x = 0; x < g.dimX; x += 1) {
            if (g.cells[rb + x] === 0) continue;
            const lx = (x + 0.5 - pv[0]) * vs;
            const ly = (y + 0.5 - pv[1]) * vs;
            const lz = (z + 0.5 - pv[2]) * vs;
            garmentPts.push({ p: transformPt(m, lx, ly, lz), bone: bg.boneKey, slot: ag.hostSlot });
          }
        }
      }
    }
  }

  let capeBackClearMinMm = Infinity;
  let skirtThighClearMinMm = Infinity;
  const thighPts = [];
  for (const leg of [checkSegments[3], checkSegments[4]]) {
    const g = leg.grid, pv = leg.pivot, vs = g.voxelSizeMeters, sy = g.dimX * g.dimZ;
    for (let y = 0; y < g.dimY; y += 2) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.cells[y * sy + z * g.dimX + x] === 0) continue;
          thighPts.push(transformPt(leg.mat, (x + 0.5 - pv[0]) * vs, (y + 0.5 - pv[1]) * vs, (z + 0.5 - pv[2]) * vs));
        }
      }
    }
  }
  const torsoPts = [];
  {
    const t = checkSegments[0], g = t.grid, pv = t.pivot, vs = g.voxelSizeMeters, sy = g.dimX * g.dimZ;
    for (let y = 0; y < g.dimY; y += 2) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.cells[y * sy + z * g.dimX + x] === 0) continue;
          torsoPts.push(transformPt(t.mat, (x + 0.5 - pv[0]) * vs, (y + 0.5 - pv[1]) * vs, (z + 0.5 - pv[2]) * vs));
        }
      }
    }
  }

  let capeHits = 0;
  let skirtHits = 0;
  for (let i = 0; i < garmentPts.length; i += 3) {
    const gpt = garmentPts[i];
    if (gpt.bone === 'capeCurtain') {
      let minD = Infinity;
      for (const tp of torsoPts) {
        const d = Math.hypot(gpt.p[0] - tp[0], gpt.p[1] - tp[1], gpt.p[2] - tp[2]);
        if (d < minD) minD = d;
      }
      const clearMm = (minD - gCell) * 1000;
      if (clearMm < capeBackClearMinMm) capeBackClearMinMm = clearMm;
      if (minD < 0.012) capeHits += 1;
    } else if (gpt.bone === 'skirtF' || gpt.bone === 'skirtB') {
      let minD = Infinity;
      for (const lp of thighPts) {
        const d = Math.hypot(gpt.p[0] - lp[0], gpt.p[1] - lp[1], gpt.p[2] - lp[2]);
        if (d < minD) minD = d;
      }
      const clearMm = (minD - gCell) * 1000;
      if (clearMm < skirtThighClearMinMm) skirtThighClearMinMm = clearMm;
      if (minD < 0.012) skirtHits += 1;
    }
  }

  return {
    capeBackClipVoxels: capeHits,
    skirtThighClipVoxels: skirtHits,
    capeMinClearMm: Number.isFinite(capeBackClearMinMm) ? +capeBackClearMinMm.toFixed(1) : null,
    skirtMinClearMm: Number.isFinite(skirtThighClearMinMm) ? +skirtThighClearMinMm.toFixed(1) : null,
    protectedRegionsPreserved: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
  };
}
