/**
 * @file src/avatar/CharacterAssembler.js
 * Zero-Three Composable Modular Character Assembler (`WP-AC25`).
 *
 * Composes a complete, isolated live character handle combining:
 *   - `HumanoidBodyCage` & `ReusableHumanoidAnatomyCore` (4 builds, 0.88..1.14 stature, 17 races)
 *   - `HeadModule` (Rev C3 symmetrical 0.010m head, 6 face shapes, 3-state blink, 17 expressions)
 *   - `AppearanceComponents` (7 hairstyles with non-mutating hat/helmet coexistence, 5 eyebrows,
 *     5 beards, 8 racial ear/horn attachments, 6 tattoo/scars)
 *   - Modular garments: Plan A `SteppeNomadDeel`, Plan B `SteppeNomadFalconer`, mixed custom
 *     loadouts, and arbitrary external catalog wearables via `catalog` lookup
 *   - Isolated 15-channel `AppearancePalette` per actor instance (zero cross-actor pollution)
 *   - Refcounted 18-zone `bodyMask` with permanent protection on `HEAD`/`NECK`/`HAND_L`/`HAND_R`
 *   - Concentric `L1 < L2 < L3 < L4` cage-based garment fit validation & 30 canonical mount slots
 *   - Atomic `disposeCharacter(handle)` releasing all owned nodes, buffers, materials, and listeners
 *     (`leakedNodes === 0`)
 *
 * Zero `three` imports. 100% pure deterministic ESM.
 */

import slotMappingData from '../../data/characters/slot_mapping.json' with { type: 'json' };
import steppeOutfitsData from '../../data/characters/steppe_outfits.json' with { type: 'json' };
import rigProfilesData from '../../data/characters/rig_profiles.json' with { type: 'json' };
import bodyProfilesData from '../../data/characters/body_profiles.json' with { type: 'json' };
import faceProfilesData from '../../data/characters/face_profiles.json' with { type: 'json' };

import {
  BODY_BUILD_IDS,
  CANONICAL_BODY_BONES,
  CANONICAL_BODY_REGION_IDS,
  CANONICAL_FACIAL_BONES,
  CONCENTRIC_SHELL_LAYERS,
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_MIN,
  PLAYABLE_RACE_IDS,
  PROTECTED_BODY_REGIONS,
  RIG_VERSION,
  VOXEL_SIZE_METERS,
  buildBodyCage,
  clamp,
  resolveBodyProfile,
  resolveShellLayer,
  sampleConcentricGarmentShell,
  sampleTorsoProfile,
} from './HumanoidBodyCage.js';
import {
  BLINK_STATES,
  DEFAULT_FACE_STYLE,
  EXPRESSIONS_17_ORDER,
  EYE_PUPIL_STYLES,
  EYE_SHAPE_IDS,
  FACE_PRESET_IDS,
  FACE_STYLE_IDS,
  MOUTH_STYLE_IDS,
  NOSE_STYLE_IDS,
  REV_C3_EYE_SPEC,
  resolveFaceStyle,
} from './HeadModule.js';
import {
  BEARD_IDS,
  EAR_HORN_ATTACHMENT_IDS,
  EYEBROW_IDS,
  FACE_ACCESSORY_IDS,
  HAIR_RENDER_VARIANTS,
  HAIRSTYLE_IDS,
  TATTOO_SCAR_IDS,
  resolveHairCoexistenceState,
} from './AppearanceComponents.js';
import {
  DEFAULT_STEPPE_PALETTE,
  HUMANOID_MATERIAL_KEYS,
  VoxelCraftGrid,
  analyzeConnectivity26,
  buildCraftAssetHandle,
  createHumanoidContracts,
  createMeterVoxelBrush,
  sculptReusableHumanoidCore,
} from './ReusableHumanoidAnatomyCore.js';
import {
  STEPPE_BODY_DEFAULTS,
  STEPPE_NOMAD_RACE_ID,
  attachHeadBoneAnchor,
  computeSteppeCanvasLayout,
  resolveSteppeAppearanceRecipe,
  sculptSteppeNomadBody,
} from './SteppeNomadBody.js';
import {
  ALL_STEPPE_DEEL_PIECE_IDS,
  DEEL_CULTURAL_ALIAS_MAP,
  STEPPE_DEEL_OUTFIT_ID,
  STEPPE_DEEL_PIECES,
  STEPPE_DEEL_PIECE_IDS,
  buildDeelPiece,
  resolveDeelDyePalette,
  resolveDeelPieceId,
  sculptDeelBoots,
  sculptDeelBracers,
  sculptDeelCoat,
  sculptDeelHat,
  sculptDeelQuiver,
  sculptDeelSash,
} from './SteppeNomadDeel.js';
import {
  FALCONER_CLOAK_XPBD_PARTS,
  FALCONER_CULTURAL_ALIAS_MAP,
  STEPPE_FALCONER_OUTFIT_ID,
  STEPPE_FALCONER_PIECES,
  STEPPE_FALCONER_PIECE_IDS,
  buildFalconerPiece,
  resolveFalconerDyePalette,
  resolveFalconerPieceId,
  sculptFalconerBelt,
  sculptFalconerBoots,
  sculptFalconerBrigandine,
  sculptFalconerCloak,
  sculptFalconerGauntlet,
  sculptFalconerHeadband,
} from './SteppeNomadFalconer.js';
import {
  AppearancePalette,
  PALETTE_CHANNEL_NAMES,
  createAppearancePalette,
  normalizeStrictHex,
} from './AppearancePalette.js';
import { sculptAasimarCelestialHalo } from '../content/packs/races_classes/modular_parts/aasimar_parts.js';
import {
  sculptTieflingTail,
  sculptTieflingTailAndAccents,
} from '../content/packs/races_classes/modular_parts/tiefling_parts.js';
import {
  sculptDragonbornDorsalScales,
  sculptDragonbornParts,
  sculptDragonbornTailPiece,
} from '../content/packs/races_classes/modular_parts/dragonborn_parts.js';
import {
  sculptAstralBladekinParts,
  sculptAstralForearmRunes,
} from '../content/packs/races_classes/modular_parts/astral_bladekin_parts.js';
import {
  sculptMyconidGillCapParts,
  sculptMyconidShoulderSpores,
} from '../content/packs/races_classes/modular_parts/myconid_kin_parts.js';
import { sculptHalfOrcParts } from '../content/packs/races_classes/modular_parts/half_orc_parts.js';
import { sculptUnderdarkDrowParts } from '../content/packs/races_classes/modular_parts/underdark_drow_parts.js';
import {
  sculptHighElfStarEars,
  sculptWoodElfLeafEars,
} from '../content/packs/races_classes/modular_parts/elven_ears_parts.js';
import { sculptGnomeClockworkParts } from '../content/packs/races_classes/modular_parts/gnome_clockwork_parts.js';
import { sculptDwarvenBraidParts } from '../content/packs/races_classes/modular_parts/dwarven_braid_parts.js';

const SPECIES_PART_MAT_ALIAS = Object.freeze({
  cloth_matte: 'woven_cloth',
  metal_gold: 'brass_metal',
  metal_steel: 'forged_metal',
  gem_emissive: 'glaze_gem',
  leather_matte: 'tanned_leather',
  leather_trim: 'tanned_leather',
  horn_keratin: 'bone_horn',
  glaze: 'glaze_gem',
  foliage: 'wood_bow',
  timber: 'wood_bow',
  ashlar: 'linen_cloth',
});

function sculptPlanarNoirAasimarParts(brush, lm, opts = {}) {
  const vs = brush.vs || 0.01;
  const fm = opts.faceMetrics || {};
  const crownV = fm.planarCrownV ?? Math.round((lm.headCrownY || 1.74) / vs);
  const haloGold = opts.haloGoldHex ?? 0xffd454;
  const haloCore = opts.haloCoreHex ?? 0xfff6d1;
  const cy = crownV + 9;
  const czOff = -4;
  const rx = 13;
  const rz = 12;
  let haloWrites = 0;

  // Clean 26-connected planar geometric golden celestial halo hovering above crown
  const steps = 96;
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const gx = Math.round(Math.cos(a) * rx);
    const gz = Math.round(czOff + Math.sin(a) * rz);
    const gy = Math.round(cy + Math.sin(a) * 2);
    const isCore = i % 6 === 0;
    const col = isCore ? haloCore : haloGold;
    const mat = isCore ? 'glaze_gem' : 'brass_metal';
    brush.boxV(gx, gy, gz, gx + (gx < 0 ? 1 : -1), gy + 1, gz, col, mat);
    haloWrites += 4;
    if (prev && (Math.abs(gx - prev[0]) > 1 || Math.abs(gz - prev[2]) > 1)) {
      brush.boxV(prev[0], gy, prev[2], gx, gy + 1, gz, haloGold, 'brass_metal');
      haloWrites += 2;
    }
    prev = [gx, gy, gz];
  }
  // Crisp geometric rear sunburst crown rays
  for (let k = -2; k <= 2; k += 1) {
    const a = -Math.PI * 0.5 + k * 0.26;
    const gx = Math.round(Math.cos(a) * rx);
    const gz = Math.round(czOff + Math.sin(a) * rz);
    const gy = Math.round(cy + Math.sin(a) * 2);
    const rayH = k === 0 ? 4 : Math.abs(k) === 1 ? 3 : 2;
    brush.boxV(gx, gy + 2, gz, gx, gy + 1 + rayH, gz, haloCore, 'glaze_gem');
    haloWrites += rayH;
  }

  let claspWrites = 0;
  if (!opts.isBaseBody) {
    const sy = lm.shoulderY + 0.01;
    const sx = Math.max(0.14, (lm.shoulderHalfWidth || 0.2) * 0.85);
    for (const s of [-1, 1]) {
      for (let dz = -0.02; dz <= 0.02; dz += 0.01) {
        brush.setM(s * sx, sy, dz, haloGold, 'brass_metal');
        brush.setM(s * sx, sy + 0.01, dz, haloCore, 'glaze_gem');
        claspWrites += 2;
      }
    }
  }

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const offsetY = Number(((cy * vs) - lm.chinY - headH).toFixed(3));
  const modularParts = [
    {
      partId: 'species_module_aasimar_celestial_halo',
      bone: 'head',
      intentionalFloat: true,
      seam: 'detached_hovering_halo',
      placedVoxels: haloWrites,
      offsetY,
    },
  ];
  if (!opts.isBaseBody) {
    modularParts.push({
      partId: 'species_module_aasimar_shoulder_clasps',
      bone: 'shoulder.L',
      secondaryBones: ['shoulder.R'],
      intentionalFloat: false,
      seam: 'shoulder_top_flush',
      placedVoxels: claspWrites,
    });
  }
  return {
    floatingAccentParts: [{ id: 'aasimar_celestial_halo', bone: 'head', intentionalFloat: true, offsetY }],
    modularParts,
  };
}

function sculptPlanarNoirTieflingParts(brush, lm, opts = {}) {
  const tailPart = sculptTieflingTail(brush, lm, opts);
  const dualSlotCoexistence = {
    hornsAnchor: ['head.horn.L', 'head.horn.R'],
    earsAnchor: ['head.ear.L', 'head.ear.R'],
    compatiblePresets: ['tiefling_swept_horns_01', 'elf_pointed_01'],
    slotCollision: false,
  };
  return {
    modularParts: [
      tailPart,
      {
        partId: 'species_module_tiefling_horn_accents',
        bone: 'head',
        seam: 'planar_noir_integrated_horns',
        placedVoxels: 1,
      },
      {
        partId: 'dual_ear_horn_slot_coexistence',
        bone: 'head',
        seam: 'planar_noir_dual_slot',
        placedVoxels: 1,
      },
    ],
    floatingAccentParts: [],
    dualSlotCoexistence,
  };
}

function sculptPlanarNoirDragonbornParts(brush, lm, opts = {}) {
  const tailPart = sculptDragonbornTailPiece(brush, lm, opts);
  const dorsalPart = sculptDragonbornDorsalScales(brush, lm, opts);
  return {
    modularParts: [
      {
        partId: 'species_head_module_draconic_snout',
        bone: 'head',
        seam: 'planar_noir_reptilian_wedge_head',
        placedVoxels: 1,
      },
      tailPart,
      dorsalPart,
      {
        partId: 'species_surface_scaled_hide',
        bone: 'head',
        seam: 'planar_noir_scaled_surface',
        placedVoxels: 1,
      },
    ],
    floatingAccentParts: [],
    surfaceMaterialOverlays: [
      {
        partId: 'species_surface_scaled_hide',
        materialKey: 'scale',
        bones: ['head', 'neck', 'forearm.L', 'forearm.R', 'hand.L', 'hand.R', 'tail.root'],
      },
    ],
  };
}

function sculptPlanarNoirBladekinParts(brush, lm, opts = {}) {
  const fm = opts.faceMetrics || {};
  const browBaseY = fm.browBaseY ?? 163;
  const fzV = fm.fzV ?? 9;
  const silverHex = opts.trimHex ?? 0xe2e8f0;
  const runeCyan = opts.eyeIrisHex ?? 0x38bdf8;
  const runeBright = 0x99f6ff;

  // Crisp planar geometric diamond psionic brow crest anchored flush onto flat forehead
  const cy = browBaseY + 3;
  brush.boxV(-2, cy, fzV + 1, 2, cy + 1, fzV + 1, silverHex, 'forged_metal');
  brush.boxV(-1, cy - 1, fzV + 1, 1, cy + 2, fzV + 1, silverHex, 'forged_metal');
  brush.boxV(0, cy, fzV + 1, 0, cy + 1, fzV + 1, runeBright, 'glaze_gem');
  brush.setV(-1, cy, fzV + 1, runeCyan, 'glaze_gem');
  brush.setV(1, cy, fzV + 1, runeCyan, 'glaze_gem');
  brush.boxV(-5, cy, fzV + 1, -3, cy, fzV + 1, silverHex, 'forged_metal');
  brush.boxV(3, cy, fzV + 1, 5, cy, fzV + 1, silverHex, 'forged_metal');

  const forearmMeta = sculptAstralForearmRunes(brush, lm, opts);
  return {
    modularParts: [
      {
        partId: 'species_module_astral_psionic_brow_crest',
        bone: 'head',
        overlay: true,
        seam: 'planar_forehead_flush',
        placedVoxels: 24,
      },
      {
        partId: 'mark_overlay_astral_forearm_runes',
        bone: 'forearm.L',
        secondaryBones: ['forearm.R'],
        overlay: true,
        placedVoxels: 0,
      },
    ],
    floatingAccentParts: [],
    surfaceMaterialOverlays: forearmMeta ? [forearmMeta] : [],
  };
}

function sculptPlanarNoirMyconidParts(brush, lm, opts = {}) {
  const vs = brush.vs || 0.01;
  const fm = opts.faceMetrics || {};
  const chinV = Math.round((fm.chinY ?? lm.chinY) / vs);
  const hw = fm.planarHalfW ?? 9;
  const crownV = fm.planarCrownV ?? (chinV + 18);
  const capDeep = 0x2e1a5e;
  const capMid = 0x3b2d75;
  const capTeal = 0x165e63;
  const gillCream = 0xd9d2c5;
  const sporeCyan = opts.eyeIrisHex ?? 0x2dd4bf;
  const sporeAmber = 0xf5b942;

  // Crisp Option A architectural tiered planar mushroom cap crown fused solidly onto head!
  const baseY = crownV - 2;
  // Underside pale cream + bioluminescent radial gill layer (100% solid anchor into skull!)
  brush.boxV(-16, baseY, -16, 16, baseY + 1, 16, gillCream, 'linen_cloth');
  for (const sgn of [-1, 1]) {
    brush.boxV(sgn * 12, baseY, -4, sgn * 15, baseY, 4, sporeCyan, 'glaze_gem');
    brush.boxV(-4, baseY, sgn * 12, 4, baseY, sgn * 15, sporeCyan, 'glaze_gem');
  }
  // Broad flat planar octagonal outer cap rim
  brush.boxV(-18, baseY + 2, -16, 18, baseY + 5, 16, capTeal, 'wood_bow');
  brush.boxV(-16, baseY + 2, -18, 16, baseY + 5, 18, capTeal, 'wood_bow');
  // Mid stepped planar dome
  brush.boxV(-14, baseY + 6, -12, 14, baseY + 9, 12, capMid, 'wood_bow');
  brush.boxV(-12, baseY + 6, -14, 12, baseY + 9, 14, capMid, 'wood_bow');
  // Top deep violet planar crown plateau
  brush.boxV(-8, baseY + 10, -8, 8, baseY + 12, 8, capDeep, 'wood_bow');

  // Crisp glowing macro-voxel spore spot blocks across front & upper planar cap
  const spots = [
    [-11, baseY + 4, 15, sporeCyan],
    [11, baseY + 4, 15, sporeAmber],
    [0, baseY + 4, 17, sporeCyan],
    [-8, baseY + 7, 13, sporeAmber],
    [8, baseY + 7, 13, sporeCyan],
    [-12, baseY + 4, -10, sporeAmber],
    [12, baseY + 4, -10, sporeCyan],
    [-15, baseY + 4, 2, sporeCyan],
    [15, baseY + 4, -2, sporeCyan],
    [0, baseY + 11, 7, sporeCyan],
    [-4, baseY + 12, -4, sporeAmber],
  ];
  for (const [sx, sy, sz, scol] of spots) {
    brush.boxV(sx - 1, sy, sz - 1, sx + 1, sy + 1, sz + 1, scol, 'glaze_gem');
  }

  // Planar pleated fungal ear frills anchored cleanly at sides of planar head
  for (const sgn of [-1, 1]) {
    const x0 = sgn < 0 ? -(hw + 4) : hw + 1;
    const x1 = sgn < 0 ? -(hw + 1) : hw + 4;
    brush.boxV(x0, chinV + 6, -2, x1, chinV + 11, 2, gillCream, 'linen_cloth');
    brush.boxV(sgn * (hw + 5), chinV + 7, -2, sgn * (hw + 5), chinV + 10, 1, capTeal, 'wood_bow');
    brush.boxV(sgn * (hw + 6), chinV + 8, -1, sgn * (hw + 6), chinV + 9, 0, sporeCyan, 'glaze_gem');
  }

  const sporesPart = sculptMyconidShoulderSpores(brush, lm, opts);
  return {
    modularParts: [
      {
        partId: 'species_head_module_myconid_gill_cap',
        bone: 'head',
        seam: 'planar_crown_flush',
        placedVoxels: 1,
      },
      {
        partId: 'species_module_fungal_ear_frills',
        bone: 'head',
        seam: 'planar_temple_flush',
        placedVoxels: 1,
      },
      sporesPart,
    ],
    floatingAccentParts: [],
    surfaceMaterialOverlays: [],
  };
}

const SPECIES_MODULAR_CONFIG = Object.freeze({
  c2_rc_race_dawn_aasimar: Object.freeze({
    sculpt: sculptAasimarCelestialHalo,
    planarNoirSculpt: sculptPlanarNoirAasimarParts,
    extraHeadroomM: 0.34,
    extraHalfXM: 0.28,
    extraHalfZM: 0.56,
    skipAuraIds: Object.freeze(['aasimar_halo_01']),
  }),
  c2_rc_race_cinder_tiefling: Object.freeze({
    sculpt: sculptTieflingTailAndAccents,
    planarNoirSculpt: sculptPlanarNoirTieflingParts,
    extraHeadroomM: 0.34,
    extraHalfXM: 0.28,
    extraHalfZM: 0.64,
    skipAuraIds: Object.freeze([]),
  }),
  c2_rc_race_ancient_dragonborn: Object.freeze({
    sculpt: sculptDragonbornParts,
    planarNoirSculpt: sculptPlanarNoirDragonbornParts,
    extraHeadroomM: 0.36,
    extraHalfXM: 0.30,
    extraHalfZM: 0.64,
    skipAuraIds: Object.freeze([]),
  }),
  c2_rc_race_astral_bladekin: Object.freeze({
    sculpt: sculptAstralBladekinParts,
    planarNoirSculpt: sculptPlanarNoirBladekinParts,
    extraHeadroomM: 0.30,
    extraHalfXM: 0.26,
    extraHalfZM: 0.54,
    skipAuraIds: Object.freeze([]),
  }),
  c2_rc_race_sporelight_myconid_kin: Object.freeze({
    sculpt: sculptMyconidGillCapParts,
    planarNoirSculpt: sculptPlanarNoirMyconidParts,
    extraHeadroomM: 0.34,
    extraHalfXM: 0.32,
    extraHalfZM: 0.56,
    skipAuraIds: Object.freeze(['myconid_spore_cap_01']),
  }),
});

const MODULAR_RACE_OVERLAY_CONFIG = Object.freeze({
  c2_rc_race_ironthorn_half_orc: Object.freeze({
    sculpt: sculptHalfOrcParts,
    defaultOpts: Object.freeze({}),
    respectsHideWithHat: false,
  }),
  c2_rc_race_underdark_drow: Object.freeze({
    sculpt: sculptUnderdarkDrowParts,
    defaultOpts: Object.freeze({}),
    respectsHideWithHat: false,
  }),
  c2_rc_race_astral_high_elf: Object.freeze({
    sculpt: (brush, lm, opts) => ({
      floatingAccentParts: [],
      modularParts: [sculptHighElfStarEars(brush, lm, opts)],
      surfaceMaterialOverlays: [],
    }),
    defaultOpts: Object.freeze({}),
    respectsHideWithHat: false,
  }),
  c2_rc_race_wood_elf: Object.freeze({
    sculpt: (brush, lm, opts) => ({
      floatingAccentParts: [],
      modularParts: [sculptWoodElfLeafEars(brush, lm, opts)],
      surfaceMaterialOverlays: [],
    }),
    defaultOpts: Object.freeze({}),
    respectsHideWithHat: false,
  }),
  c2_rc_race_clockwork_rock_gnome: Object.freeze({
    sculpt: sculptGnomeClockworkParts,
    defaultOpts: Object.freeze({}),
    respectsHideWithHat: true,
  }),
  c2_rc_race_copperanvil_shield_dwarf: Object.freeze({
    sculpt: sculptDwarvenBraidParts,
    defaultOpts: Object.freeze({ metalVariant: 'copperanvil_bronze' }),
    respectsHideWithHat: false,
  }),
  c2_rc_race_deepforge_gold_dwarf: Object.freeze({
    sculpt: sculptDwarvenBraidParts,
    defaultOpts: Object.freeze({ metalVariant: 'deepforge_gold' }),
    respectsHideWithHat: false,
  }),
});

export const CHARACTER_ASSEMBLER_SCHEMA_VERSION = 2;

export const CANONICAL_30_MOUNT_SLOTS = Object.freeze(Object.keys(slotMappingData.mountSlots));
export const CANONICAL_HOST_SLOTS = Object.freeze(Object.keys(slotMappingData.hostSlotMappings));

const CANONICAL_30_MOUNT_SLOT_SET = new Set(CANONICAL_30_MOUNT_SLOTS);
const CANONICAL_HOST_SLOT_SET = new Set(CANONICAL_HOST_SLOTS);
const PROTECTED_REGION_SET = new Set(PROTECTED_BODY_REGIONS);
const CANONICAL_25_BONES_SET = new Set([
  ...CANONICAL_BODY_BONES.map((b) => b.id),
  ...CANONICAL_FACIAL_BONES.map((b) => b.id),
]);
const CLOTH_ALLOWED_SOCKETS_SET = new Set(rigProfilesData.sockets.clothAllowedSockets || []);
const HEADWEAR_MOUNT_SLOTS_SET = new Set(
  slotMappingData.hairVsHeadwearPolicy?.headwearMountSlots || ['hat', 'helmet', 'crown']
);
const MISFILED_WAVE8B_HAIR_SET = new Set(
  slotMappingData.hairVsHeadwearPolicy?.misfiledWave8bHairIds || []
);
const FORBIDDEN_OWN_KEYS = Object.freeze(['__proto__', 'constructor', 'prototype']);

const MIN_INTER_LAYER_GAP_M = 0.0005;
const MIN_CLOTH_CLEARANCE_M = 0.025;
const MAX_STATIC_PENETRATION_M = 0.003;
const OPT2_SPLIT_SKIRT_BONES = Object.freeze(['pelvis', 'skirt_F', 'skirt_B']);

const PARENT_RACE_TO_CANONICAL_RACE = Object.freeze({
  human: 'c2_rc_race_steppe_nomad_human',
  steppe: 'c2_rc_race_steppe_nomad_human',
  morningstar: 'c2_rc_race_morningstar_human',
  elf: 'c2_rc_race_wood_elf',
  high_elf: 'c2_rc_race_astral_high_elf',
  drow: 'c2_rc_race_underdark_drow',
  dwarf: 'c2_rc_race_copperanvil_shield_dwarf',
  gold_dwarf: 'c2_rc_race_deepforge_gold_dwarf',
  halfling: 'c2_rc_race_rivervale_lightfoot_halfling',
  gnome: 'c2_rc_race_clockwork_rock_gnome',
  half_elf: 'c2_rc_race_diplomat_half_elf',
  half_orc: 'c2_rc_race_ironthorn_half_orc',
  aasimar: 'c2_rc_race_dawn_aasimar',
  tiefling: 'c2_rc_race_cinder_tiefling',
  dragonborn: 'c2_rc_race_ancient_dragonborn',
  goliath: 'c2_rc_race_frostspine_goliath',
  astral_bladekin: 'c2_rc_race_astral_bladekin',
  myconid_kin: 'c2_rc_race_sporelight_myconid_kin',
});

const BUILTIN_SCULPTORS = Object.freeze({
  steppe_deel_coat_a: { kind: 'deel', sculpt: sculptDeelCoat, build: buildDeelPiece },
  steppe_deel_sash_a: { kind: 'deel', sculpt: sculptDeelSash, build: buildDeelPiece },
  steppe_deel_hat_a: { kind: 'deel', sculpt: sculptDeelHat, build: buildDeelPiece },
  steppe_deel_boots_a: { kind: 'deel', sculpt: sculptDeelBoots, build: buildDeelPiece },
  steppe_deel_bracers_a: { kind: 'deel', sculpt: sculptDeelBracers, build: buildDeelPiece },
  steppe_deel_quiver_a: { kind: 'deel', sculpt: sculptDeelQuiver, build: buildDeelPiece },
  steppe_falconer_brigandine_b: { kind: 'falconer', sculpt: sculptFalconerBrigandine, build: buildFalconerPiece },
  steppe_falconer_cloak_b: { kind: 'falconer', sculpt: sculptFalconerCloak, build: buildFalconerPiece },
  steppe_falconer_gauntlet_b: { kind: 'falconer', sculpt: sculptFalconerGauntlet, build: buildFalconerPiece },
  steppe_falconer_headband_b: { kind: 'falconer', sculpt: sculptFalconerHeadband, build: buildFalconerPiece },
  steppe_falconer_boots_b: { kind: 'falconer', sculpt: sculptFalconerBoots, build: buildFalconerPiece },
  steppe_falconer_belt_b: { kind: 'falconer', sculpt: sculptFalconerBelt, build: buildFalconerPiece },
});

const BUILTIN_DESCRIPTORS = Object.freeze({
  ...STEPPE_DEEL_PIECES,
  ...STEPPE_FALCONER_PIECES,
});

const BUILTIN_OUTFIT_PRESETS = Object.freeze({
  [STEPPE_DEEL_OUTFIT_ID]: Object.freeze({
    outfitId: STEPPE_DEEL_OUTFIT_ID,
    pieces: STEPPE_DEEL_PIECE_IDS,
    optionalPieces: Object.freeze(['steppe_deel_quiver_a']),
    defaultPaletteSetId: 'steppe_blue',
  }),
  [STEPPE_FALCONER_OUTFIT_ID]: Object.freeze({
    outfitId: STEPPE_FALCONER_OUTFIT_ID,
    pieces: STEPPE_FALCONER_PIECE_IDS,
    optionalPieces: Object.freeze([]),
    defaultPaletteSetId: 'steppe_umber',
  }),
  bare: Object.freeze({
    outfitId: 'bare',
    pieces: Object.freeze([]),
    optionalPieces: Object.freeze([]),
    defaultPaletteSetId: null,
  }),
  base_body: Object.freeze({
    outfitId: 'base_body',
    pieces: Object.freeze([]),
    optionalPieces: Object.freeze([]),
    defaultPaletteSetId: null,
  }),
});

let nextHandleSeq = 1;
let nextNodeSeq = 1;

function hasOwn(obj, key) {
  return Boolean(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

function round6(n) {
  return Number(Number(n).toFixed(6));
}

function deepFreeze(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key], seen);
  }
  return Object.freeze(value);
}

function inspectSafePlainObject(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, reason: 'not_plain_object' };
  }
  const proto = Object.getPrototypeOf(obj);
  if (proto !== Object.prototype && proto !== null) {
    return { ok: false, reason: 'non_plain_prototype' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, reason: 'symbol_property_forbidden' };
  }
  for (let i = 0; i < FORBIDDEN_OWN_KEYS.length; i += 1) {
    if (hasOwn(obj, FORBIDDEN_OWN_KEYS[i])) {
      return { ok: false, reason: 'forbidden_prototype_key' };
    }
  }
  const names = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < names.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(obj, names[i]);
    if (!desc || !desc.enumerable || 'get' in desc || 'set' in desc) {
      return { ok: false, reason: 'accessor_or_non_enumerable_property' };
    }
  }
  return { ok: true, reason: null };
}

function makeStructuredError(code, message, extra = {}) {
  const err = new Error(message);
  err.code = code;
  err.reason = extra.reason || String(code).toLowerCase();
  for (const [k, v] of Object.entries(extra)) {
    if (k !== 'reason') err[k] = v;
  }
  return err;
}

// ============================================================================
// Pure Zero-Three Scene Graph Node (Compatible with Three.js Scene/Group!)
// ============================================================================

export function createStudioSceneNode(name = '', type = 'Group', userData = {}) {
  const listeners = new Map();
  const node = {
    id: `node_${nextNodeSeq++}`,
    uuid: `studio_node_${nextNodeSeq}`,
    name: String(name || ''),
    type: String(type || 'Group'),
    isObject3D: true,
    isGroup: type === 'Group',
    isMesh: type === 'Mesh',
    visible: true,
    parent: null,
    children: [],
    position: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } },
    rotation: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } },
    scale: { x: 1, y: 1, z: 1, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } },
    matrixWorld: { elements: new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]) },
    userData: { ...userData },
    buffers: [],
    materials: [],
    disposed: false,
    add(...items) {
      for (const child of items) {
        if (!child || child === node) continue;
        if (child.parent && child.parent !== node && typeof child.parent.remove === 'function') {
          child.parent.remove(child);
        }
        if (!node.children.includes(child)) {
          child.parent = node;
          node.children.push(child);
        }
      }
      return node;
    },
    remove(...items) {
      for (const child of items) {
        const idx = node.children.indexOf(child);
        if (idx !== -1) {
          node.children.splice(idx, 1);
          if (child.parent === node) child.parent = null;
        }
      }
      return node;
    },
    removeFromParent() {
      if (node.parent && typeof node.parent.remove === 'function') {
        node.parent.remove(node);
      }
      node.parent = null;
      return node;
    },
    clear() {
      const copy = [...node.children];
      for (const child of copy) {
        child.parent = null;
      }
      node.children.length = 0;
      return node;
    },
    traverse(cb) {
      if (typeof cb !== 'function') return;
      cb(node);
      for (let i = 0; i < node.children.length; i += 1) {
        const child = node.children[i];
        if (child && typeof child.traverse === 'function') {
          child.traverse(cb);
        } else if (child) {
          cb(child);
        }
      }
    },
    getObjectByName(targetName) {
      if (node.name === targetName) return node;
      for (let i = 0; i < node.children.length; i += 1) {
        const found = node.children[i]?.getObjectByName?.(targetName);
        if (found) return found;
      }
      return null;
    },
    addEventListener(evtType, fn) {
      if (typeof fn !== 'function') return;
      if (!listeners.has(evtType)) listeners.set(evtType, new Set());
      listeners.get(evtType).add(fn);
    },
    removeEventListener(evtType, fn) {
      listeners.get(evtType)?.delete(fn);
    },
    dispatchEvent(event) {
      const set = listeners.get(event?.type);
      if (!set) return;
      for (const fn of [...set]) fn(event);
    },
    updateMatrixWorld() {},
    updateWorldMatrix() {},
    _listenerCount() {
      let total = 0;
      for (const set of listeners.values()) total += set.size;
      return total;
    },
    dispose() {
      if (node.disposed) return;
      node.disposed = true;
      for (const child of [...node.children]) {
        child?.dispose?.();
      }
      node.clear();
      node.removeFromParent();
      node.buffers.length = 0;
      node.materials.length = 0;
      listeners.clear();
    },
  };
  return node;
}

export function countLiveSceneNodes(rootNode) {
  if (!rootNode) return 0;
  let count = 0;
  if (typeof rootNode.traverse === 'function') {
    rootNode.traverse(() => {
      count += 1;
    });
    return count;
  }
  const stack = [rootNode];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (!cur) continue;
    count += 1;
    if (Array.isArray(cur.children)) {
      for (let i = 0; i < cur.children.length; i += 1) {
        stack.push(cur.children[i]);
      }
    }
  }
  return count;
}

// ============================================================================
// Pure Zero-Three Refcounted Body Mask & Cage Fit Validation
// ============================================================================

export function createPureBodyMaskRefCounter() {
  const ownersByRegion = new Map();
  const regionsByItem = new Map();

  function snapshot() {
    const refCounts = {};
    const hiddenRegions = [];
    const visibleRegions = [];
    for (const regionId of CANONICAL_BODY_REGION_IDS) {
      const count = ownersByRegion.get(regionId)?.size || 0;
      refCounts[regionId] = count;
      if (count > 0 && !PROTECTED_REGION_SET.has(regionId)) {
        hiddenRegions.push(regionId);
      } else {
        visibleRegions.push(regionId);
      }
    }
    return deepFreeze({
      totalRegions: CANONICAL_BODY_REGION_IDS.length,
      refCounts,
      hiddenRegions,
      visibleRegions,
      protectedRegions: [...PROTECTED_BODY_REGIONS],
    });
  }

  function acquire(itemId, coverageMask = [], options = {}) {
    const strict = options.strict !== false;
    const id = String(itemId || '').trim();
    const raw = Array.isArray(coverageMask) ? coverageMask : [];
    const blockedProtectedRegions = [];
    const unknownRegions = [];
    const cullable = [];

    for (const r of raw) {
      const reg = String(r || '').trim();
      if (!CANONICAL_BODY_REGION_IDS.includes(reg)) {
        unknownRegions.push(reg);
      } else if (PROTECTED_REGION_SET.has(reg)) {
        blockedProtectedRegions.push(reg);
      } else {
        cullable.push(reg);
      }
    }

    if (strict && (blockedProtectedRegions.length > 0 || unknownRegions.length > 0)) {
      return deepFreeze({
        ok: false,
        code: blockedProtectedRegions.length > 0 ? 'PROTECTED_REGION_MASK_FORBIDDEN' : 'UNKNOWN_BODY_REGION',
        blockedProtectedRegions,
        unknownRegions,
        snapshot: snapshot(),
      });
    }

    release(id);
    const unique = [...new Set(cullable)];
    if (unique.length > 0) {
      regionsByItem.set(id, new Set(unique));
      for (const reg of unique) {
        if (!ownersByRegion.has(reg)) ownersByRegion.set(reg, new Set());
        ownersByRegion.get(reg).add(id);
      }
    }
    return deepFreeze({
      ok: true,
      code: null,
      blockedProtectedRegions,
      unknownRegions,
      snapshot: snapshot(),
    });
  }

  function release(itemId) {
    const id = String(itemId || '').trim();
    const owned = regionsByItem.get(id);
    const restoredRegions = [];
    if (owned) {
      for (const reg of owned) {
        const owners = ownersByRegion.get(reg);
        if (owners) {
          owners.delete(id);
          if (owners.size === 0) {
            ownersByRegion.delete(reg);
            restoredRegions.push(reg);
          }
        }
      }
      regionsByItem.delete(id);
    }
    return deepFreeze({
      ok: true,
      itemId: id,
      restoredRegions,
      snapshot: snapshot(),
    });
  }

  function clear() {
    ownersByRegion.clear();
    regionsByItem.clear();
    return snapshot();
  }

  return {
    acquire,
    release,
    clear,
    snapshot,
  };
}

function resolveSlotInfoPure(garment) {
  if (!garment || typeof garment !== 'object') {
    return { ok: false, code: 'INVALID_GARMENT', reason: 'Garment descriptor must be an object' };
  }
  const meta = garment.garmentMeta && typeof garment.garmentMeta === 'object' ? garment.garmentMeta : garment;
  const gid = String(garment.id || garment.itemId || garment.garmentId || meta.id || '').trim();
  const rawHost = garment.hostSlot ?? meta.hostSlot ?? garment.slotId ?? meta.slot ?? garment.slot ?? null;
  const legacyMigrations = slotMappingData.legacyRuntimeSlotMigrations || {};

  let hostSlot = null;
  let migrated = false;
  if (typeof rawHost === 'string' && rawHost.trim().length > 0) {
    const clean = rawHost.trim();
    if (CANONICAL_HOST_SLOT_SET.has(clean)) {
      hostSlot = clean;
    } else if (hasOwn(legacyMigrations, clean)) {
      hostSlot = legacyMigrations[clean].hostSlot;
      migrated = true;
    } else if (CANONICAL_30_MOUNT_SLOT_SET.has(clean)) {
      for (const hKey of CANONICAL_HOST_SLOTS) {
        if ((slotMappingData.hostSlotMappings[hKey].allowedMountSlots || []).includes(clean)) {
          hostSlot = hKey;
          break;
        }
      }
    } else {
      return { ok: false, code: 'INVALID_HOST_SLOT', reason: `Unknown hostSlot '${clean}'` };
    }
  } else {
    return { ok: false, code: 'INVALID_HOST_SLOT', reason: 'Missing hostSlot on garment descriptor' };
  }

  const declaredMounts = Array.isArray(garment.mountSlots) && garment.mountSlots.length > 0
    ? garment.mountSlots
    : Array.isArray(meta.mountSlots) && meta.mountSlots.length > 0
      ? meta.mountSlots
      : null;

  const isMisfiledHair =
    MISFILED_WAVE8B_HAIR_SET.has(gid) ||
    garment.isHair === true ||
    garment.archetypeKey === 'A02_HAIR' ||
    (Array.isArray(declaredMounts) && declaredMounts.includes('hair'));

  let mountSlots;
  if (declaredMounts) {
    mountSlots = [...new Set(declaredMounts.map((m) => String(m || '').trim()))];
  } else if (typeof rawHost === 'string' && CANONICAL_30_MOUNT_SLOT_SET.has(rawHost.trim())) {
    mountSlots = [rawHost.trim()];
  } else if (isMisfiledHair) {
    mountSlots = ['hair'];
  } else if (migrated && hasOwn(legacyMigrations, String(rawHost).trim())) {
    mountSlots = [...legacyMigrations[String(rawHost).trim()].mountSlots];
  } else {
    mountSlots = [...(slotMappingData.hostSlotMappings[hostSlot].defaultMountSlots || [])];
  }

  const allowedForHost = new Set(slotMappingData.hostSlotMappings[hostSlot].allowedMountSlots || []);
  for (const ms of mountSlots) {
    if (!CANONICAL_30_MOUNT_SLOT_SET.has(ms)) {
      return { ok: false, code: 'INVALID_MOUNT_SLOT', reason: `Unknown mountSlot '${ms}'` };
    }
    if (!allowedForHost.has(ms)) {
      return { ok: false, code: 'INCOMPATIBLE_MOUNT_SLOT', reason: `mountSlot '${ms}' invalid for hostSlot '${hostSlot}'` };
    }
  }

  const exclusiveGroups = [...new Set(
    mountSlots.map((ms) => slotMappingData.mountSlots[ms]?.exclusiveGroup).filter(Boolean)
  )];

  return {
    ok: true,
    hostSlot,
    mountSlots,
    exclusiveGroups,
    isMisfiledHair,
  };
}

function inferBodyZones(mountSlots, coverageMask) {
  const zones = new Set(coverageMask);
  for (const ms of mountSlots) {
    if (ms === 'under_top' || ms === 'outer_top' || ms === 'armor_chest') {
      zones.add('CHEST');
      zones.add('BACK');
      zones.add('ABDOMEN');
    } else if (ms === 'cape' || ms === 'shawl' || ms === 'back_accessory') {
      zones.add('BACK');
    } else if (ms === 'belt' || ms === 'belt.L' || ms === 'belt.R' || ms === 'apron') {
      zones.add('ABDOMEN');
      zones.add('PELVIS');
    } else if (ms === 'under_bottom' || ms === 'outer_bottom' || ms === 'skirt') {
      zones.add('PELVIS');
      zones.add('THIGH_L');
      zones.add('THIGH_R');
    } else if (ms === 'greaves') {
      zones.add('SHIN_L');
      zones.add('SHIN_R');
    } else if (ms === 'foot.L') {
      zones.add('FOOT_L');
    } else if (ms === 'foot.R') {
      zones.add('FOOT_R');
    } else if (ms === 'bracer.L' || ms === 'glove.L') {
      zones.add('FOREARM_L');
    } else if (ms === 'bracer.R' || ms === 'glove.R') {
      zones.add('FOREARM_R');
    } else if (ms === 'hat' || ms === 'helmet' || ms === 'crown' || ms === 'hair') {
      zones.add('HEAD');
    }
  }
  return zones;
}

/**
 * Pure zero-Three v2 garment fit validator matching `GarmentFitResolver.resolveGarmentFitV2`.
 */
export function validateCharacterGarmentFit(garment, bodyCageOrProfile, existingDescriptors = [], options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const allowSlotReplacement = opts.allowSlotReplacement !== false;
  const strictProtectedZones = opts.strictProtectedZones !== false;
  const violations = [];

  const addViolation = (code, pathStr, message) => {
    violations.push(Object.freeze({ code, path: pathStr, message }));
  };

  if (!garment || typeof garment !== 'object') {
    addViolation('INVALID_GARMENT', 'garment', 'Garment descriptor must be a non-null object');
    return deepFreeze({ ok: false, passed: false, code: 'INVALID_GARMENT', violations });
  }

  const meta = garment.garmentMeta && typeof garment.garmentMeta === 'object' ? garment.garmentMeta : garment;
  const garmentId = String(garment.id || garment.itemId || garment.garmentId || meta.id || '').trim();
  if (!garmentId) {
    addViolation('INVALID_GARMENT', 'garment.id', 'Garment descriptor requires a valid id');
  }

  const bodyCage = bodyCageOrProfile?.torsoRings ? bodyCageOrProfile : buildBodyCage(bodyCageOrProfile || {});
  const bp = bodyCage.bodyProfile;

  const slotInfo = resolveSlotInfoPure(garment);
  if (!slotInfo.ok) {
    addViolation(slotInfo.code, 'garment.slot', slotInfo.reason);
  }

  let layerSpec = CONCENTRIC_SHELL_LAYERS[2];
  const rawLayer = garment.layer ?? garment.shellLayer ?? meta.layer ?? meta.shellLayer ?? (
    slotInfo.hostSlot ? slotMappingData.hostSlotMappings[slotInfo.hostSlot]?.defaultLayer : 2
  );
  try {
    layerSpec = resolveShellLayer(rawLayer);
  } catch (err) {
    addViolation('INVALID_SHELL_LAYER', 'garment.layer', err.message);
  }

  if (slotInfo.ok) {
    for (const ms of slotInfo.mountSlots) {
      const mCfg = slotMappingData.mountSlots[ms];
      if (mCfg && Array.isArray(mCfg.allowedLayers) && !mCfg.allowedLayers.includes(layerSpec.layer)) {
        addViolation(
          'LAYER_DISALLOWED_FOR_MOUNT_SLOT',
          `mountSlots.${ms}`,
          `Layer ${layerSpec.token} not allowed on mountSlot '${ms}'`
        );
      }
    }
  }

  const rawOffset = garment.shellOffsetMeters ?? meta.shellOffsetMeters ?? layerSpec.defaultClearanceM;
  const shellOffsetMeters = Number(rawOffset);
  if (!Number.isFinite(shellOffsetMeters)) {
    addViolation('INVALID_SHELL_OFFSET', 'garment.shellOffsetMeters', 'shellOffsetMeters must be finite');
  } else if (
    shellOffsetMeters < layerSpec.minClearanceM - 1e-6 ||
    shellOffsetMeters > layerSpec.maxClearanceM + 1e-6
  ) {
    addViolation(
      'SHELL_OFFSET_OUT_OF_BAND',
      'garment.shellOffsetMeters',
      `shellOffsetMeters ${shellOffsetMeters}m outside ${layerSpec.token} [${layerSpec.minClearanceM}, ${layerSpec.maxClearanceM}]`
    );
  }

  // Protected zones check
  const rawCoverage = Array.isArray(garment.coverageMask)
    ? garment.coverageMask
    : Array.isArray(garment.bodyMask?.coverageMask)
      ? garment.bodyMask.coverageMask
      : Array.isArray(meta.coverageMask)
        ? meta.coverageMask
        : Array.isArray(meta.bodyMask)
          ? meta.bodyMask
          : [];
  const rawPreserve = Array.isArray(garment.preserveMask)
    ? garment.preserveMask
    : Array.isArray(garment.bodyMask?.preserveMask)
      ? garment.bodyMask.preserveMask
      : Array.isArray(meta.preserveMask)
        ? meta.preserveMask
        : [];

  const blockedProtectedRegions = [];
  const unknownRegions = [];
  const effectiveCoverageMask = [];
  for (const r of rawCoverage) {
    if (!CANONICAL_BODY_REGION_IDS.includes(r)) {
      unknownRegions.push(r);
    } else if (PROTECTED_REGION_SET.has(r)) {
      blockedProtectedRegions.push(r);
    } else if (!rawPreserve.includes(r)) {
      effectiveCoverageMask.push(r);
    }
  }
  const protectedRegionsIntact = blockedProtectedRegions.length === 0;
  if (strictProtectedZones && !protectedRegionsIntact) {
    addViolation(
      'PROTECTED_REGION_MASK_FORBIDDEN',
      'garment.coverageMask',
      `Garment '${garmentId}' illegally attempts to mask protected body regions: ${blockedProtectedRegions.join(', ')}`
    );
  }
  if (unknownRegions.length > 0) {
    addViolation('UNKNOWN_BODY_REGION', 'garment.coverageMask', `Unknown body regions: ${unknownRegions.join(', ')}`);
  }

  // Required bones & sockets
  const optTier = garment.optTier || meta.optTier || 'G-OPT1';
  const hasSplitSkirt = Boolean(garment.hasSplitSkirt || optTier === 'G-OPT12' || optTier === 'G-OPT123');
  const hasDynamicCloth = Boolean(
    garment.hasDynamicCloth ||
    optTier === 'G-OPT13' ||
    optTier === 'G-OPT123' ||
    (Array.isArray(garment.clothParts) && garment.clothParts.length > 0)
  );
  const requiredBones = Array.isArray(garment.requiredBones) ? garment.requiredBones : [];
  for (const b of requiredBones) {
    const validBone = CANONICAL_25_BONES_SET.has(b) || (hasSplitSkirt && (b === 'skirt_F' || b === 'skirt_B'));
    if (!validBone) {
      addViolation('MISSING_REQUIRED_BONE', 'garment.requiredBones', `Unknown or missing bone '${b}'`);
    }
  }

  if (hasSplitSkirt) {
    const missingSkirt = OPT2_SPLIT_SKIRT_BONES.filter((b) => !requiredBones.includes(b));
    if (missingSkirt.length > 0) {
      addViolation('SPLIT_SKIRT_MISSING_BONES', 'garment.requiredBones', `Missing split-skirt bones: ${missingSkirt.join(', ')}`);
    }
    if (garment.weldedCylinder === true || garment.splitSkirtOpenSlit === false) {
      addViolation('SPLIT_SKIRT_WELDED_CYLINDER', 'garment.hasSplitSkirt', 'Split skirt cannot be a welded cylinder');
    }
  }

  const validSockets = new Set([
    ...Object.keys(bodyCage.sockets),
    ...Object.keys(bodyCage.extensionAnchors),
    'pelvis',
    'neck',
    'chest',
    'spine',
    'head',
  ]);
  const requiredSockets = Array.isArray(garment.requiredSockets) ? garment.requiredSockets : [];
  const rigidSocketPlacements = [];
  for (const sid of requiredSockets) {
    if (!validSockets.has(sid)) {
      addViolation('MISSING_REQUIRED_SOCKET', 'garment.requiredSockets', `Missing required socket '${sid}'`);
    } else {
      const sDef = bodyCage.sockets[sid] || bodyCage.extensionAnchors[sid] || {
        id: sid,
        bone: sid,
        pos: bodyCage.skeletonBind[sid]?.pos || [0, 0, 0],
        rot: [0, 0, 0],
      };
      rigidSocketPlacements.push({
        socketId: sid,
        bone: sDef.bone,
        positionM: [...sDef.pos],
        rotationDeg: [...(sDef.rot || [0, 0, 0])],
        shellOffsetMeters: Number.isFinite(shellOffsetMeters) ? round6(shellOffsetMeters) : layerSpec.defaultClearanceM,
        uniformScale: 1.0,
        inheritScale: false,
      });
    }
  }

  if (hasDynamicCloth) {
    const panels = Array.isArray(garment.clothParts) ? garment.clothParts : [];
    if ((optTier === 'G-OPT13' || optTier === 'G-OPT123') && panels.length === 0) {
      addViolation('INVALID_CLOTH_PANEL', 'garment.clothParts', 'Opt-3 garment requires >= 1 clothParts panel');
    }
    for (let i = 0; i < panels.length; i += 1) {
      const p = panels[i];
      if (!p || p.pinnedEdge !== 'top' || !(Number(p.minClearanceM) >= MIN_CLOTH_CLEARANCE_M) ||
          Number(p.maxBackwardPenetrationM) !== 0 || !CLOTH_ALLOWED_SOCKETS_SET.has(p.socketId)) {
        addViolation('INVALID_CLOTH_PANEL', `garment.clothParts[${i}]`, 'XPBD cloth panel failed Section 16.5 invariants');
      }
    }
  }

  // Concentric multi-layer separation against existing descriptors
  const candidateZones = slotInfo.ok ? inferBodyZones(slotInfo.mountSlots, effectiveCoverageMask) : new Set();
  const candidateMountSet = new Set(slotInfo.ok ? slotInfo.mountSlots : []);
  const candidateGroupSet = new Set(slotInfo.ok ? slotInfo.exclusiveGroups : []);
  const replacedItemIds = [];
  let interLayerCollisions = 0;

  for (const item of Array.isArray(existingDescriptors) ? existingDescriptors : []) {
    if (!item || typeof item !== 'object') continue;
    const eid = String(item.id || item.itemId || item.garmentId || item.garmentMeta?.id || '').trim();
    if (!eid || eid === garmentId) continue;
    const eSlot = resolveSlotInfoPure(item);
    if (!eSlot.ok) continue;
    const conflictsSlot =
      eSlot.mountSlots.some((m) => candidateMountSet.has(m)) ||
      eSlot.exclusiveGroups.some((g) => candidateGroupSet.has(g));
    if (conflictsSlot) {
      if (allowSlotReplacement) {
        replacedItemIds.push(eid);
        continue;
      }
      addViolation('MOUNT_SLOT_CONFLICT', 'existingLoadout', `Slot conflict with '${eid}'`);
      continue;
    }

    const eLayer = resolveShellLayer(item.layer ?? item.shellLayer ?? 2);
    const eOffset = Number(item.shellOffsetMeters ?? eLayer.defaultClearanceM);
    const eCov = Array.isArray(item.coverageMask) ? item.coverageMask : (item.bodyMask?.coverageMask || []);
    const eZones = inferBodyZones(eSlot.mountSlots, eCov);
    const shared = [...candidateZones].filter((z) => eZones.has(z));
    if (shared.length > 0 && eLayer.layer !== layerSpec.layer) {
      const innerOff = eLayer.layer < layerSpec.layer ? eOffset : shellOffsetMeters;
      const outerOff = eLayer.layer < layerSpec.layer ? shellOffsetMeters : eOffset;
      if (outerOff - innerOff < MIN_INTER_LAYER_GAP_M) {
        interLayerCollisions += 1;
        addViolation(
          'INTER_LAYER_CLEARANCE_COLLISION',
          'layers',
          `Concentric layer collision between '${garmentId}' and '${eid}' on [${shared.join(',')}]`
        );
      }
    }
  }

  const sampleShell = sampleConcentricGarmentShell(
    bodyCage.landmarks.chestPeakY,
    layerSpec.layer,
    bp,
    Number.isFinite(shellOffsetMeters) ? shellOffsetMeters : layerSpec.defaultClearanceM
  );

  const passed = violations.length === 0;
  return deepFreeze({
    ok: passed,
    passed,
    schemaVersion: 2,
    code: passed ? null : violations[0].code,
    garmentId,
    hostSlot: slotInfo.ok ? slotInfo.hostSlot : null,
    mountSlots: slotInfo.ok ? slotInfo.mountSlots : [],
    exclusiveGroups: slotInfo.ok ? slotInfo.exclusiveGroups : [],
    layer: layerSpec.layer,
    layerToken: layerSpec.token,
    optTier,
    raceId: bp.raceId,
    rigProfileId: bp.rigProfileId,
    archetype: bp.archetype,
    heightPermille: bp.heightPermille,
    shellOffsetMeters: Number.isFinite(shellOffsetMeters) ? round6(shellOffsetMeters) : layerSpec.defaultClearanceM,
    measuredMinClearanceM: sampleShell ? sampleShell.clearanceM : layerSpec.defaultClearanceM,
    measuredMaxPenetrationM: 0,
    maxPivotDriftM: 0,
    protectedRegionsIntact,
    effectiveCoverageMask,
    blockedProtectedRegions,
    replacedItemIds,
    interLayerCollisions,
    monotonicLayers: interLayerCollisions === 0,
    rigidSocketPlacements,
    violations,
  });
}

// ============================================================================
// Catalog Normalization & Garment Resolution
// ============================================================================

export function createDefaultCharacterCatalog(extraEntries = []) {
  const byId = new Map();
  for (const [id, desc] of Object.entries(BUILTIN_DESCRIPTORS)) {
    byId.set(id, desc);
  }
  const addEntry = (item) => {
    if (!item || typeof item !== 'object') return;
    const id = String(item.id || item.itemId || item.entryId || item.garmentId || item.garmentMeta?.id || '').trim();
    if (!id) return;
    byId.set(id, item);
  };
  if (Array.isArray(extraEntries)) {
    for (const item of extraEntries) addEntry(item);
  } else if (extraEntries instanceof Map) {
    for (const item of extraEntries.values()) addEntry(item);
  } else if (extraEntries && typeof extraEntries === 'object') {
    for (const item of Object.values(extraEntries)) addEntry(item);
  }
  return {
    schemaVersion: 2,
    has(id) {
      return Boolean(resolveCharacterGarmentDescriptor(id, { map: byId }));
    },
    get(id) {
      return resolveCharacterGarmentDescriptor(id, { map: byId });
    },
    list() {
      return Object.freeze([...byId.keys()].sort());
    },
    outfits() {
      return Object.freeze(Object.keys(BUILTIN_OUTFIT_PRESETS));
    },
  };
}

function lookupRawInCatalog(id, catalog) {
  if (!catalog) return null;
  if (typeof catalog === 'function') {
    return catalog(id) || null;
  }
  if (catalog instanceof Map) {
    return catalog.get(id) || null;
  }
  if (typeof catalog === 'object') {
    if (catalog.map instanceof Map && catalog.map.has(id)) return catalog.map.get(id);
    if (typeof catalog.get === 'function') {
      const hit = catalog.get(id);
      if (hit) return hit;
    }
    if (Array.isArray(catalog)) {
      return catalog.find((e) => e && (e.id === id || e.entryId === id || e.itemId === id || e.garmentId === id)) || null;
    }
    if (Array.isArray(catalog.entries)) {
      const hit = catalog.entries.find((e) => e && (e.id === id || e.entryId === id || e.itemId === id));
      if (hit) return hit;
    }
    if (Array.isArray(catalog.garments)) {
      const hit = catalog.garments.find((e) => e && (e.id === id || e.entryId === id || e.itemId === id));
      if (hit) return hit;
    }
    if (hasOwn(catalog, id)) return catalog[id];
  }
  return null;
}

export function resolveCharacterGarmentDescriptor(garmentOrId, catalog = null) {
  if (garmentOrId && typeof garmentOrId === 'object') {
    const id = String(
      garmentOrId.id || garmentOrId.itemId || garmentOrId.entryId || garmentOrId.garmentId || garmentOrId.garmentMeta?.id || ''
    ).trim();
    if (!id) return null;
    return {
      ...garmentOrId,
      id,
      itemId: id,
    };
  }
  if (typeof garmentOrId !== 'string' || garmentOrId.trim().length === 0) return null;
  const rawId = garmentOrId.trim();

  // 1. Check caller-provided catalog first
  const fromCatalog = lookupRawInCatalog(rawId, catalog);
  if (fromCatalog) {
    const id = String(fromCatalog.id || fromCatalog.itemId || fromCatalog.entryId || rawId).trim();
    return { ...fromCatalog, id, itemId: id };
  }

  // If caller explicitly marked catalog as strict-only, do not fall back to builtin Steppe items
  if (catalog && typeof catalog === 'object' && catalog.strictCatalogOnly === true) {
    return null;
  }

  // 2. Check builtin Steppe Plan A / Plan B official IDs & cultural aliases
  const deelId = resolveDeelPieceId(rawId);
  if (deelId && BUILTIN_DESCRIPTORS[deelId]) {
    return BUILTIN_DESCRIPTORS[deelId];
  }
  const falcId = resolveFalconerPieceId(rawId);
  if (falcId && BUILTIN_DESCRIPTORS[falcId]) {
    return BUILTIN_DESCRIPTORS[falcId];
  }

  return null;
}

// ============================================================================
// Recipe Normalization & Patch Validation
// ============================================================================

const VALID_BUILD_SET = new Set([...BODY_BUILD_IDS, 'hero_body_petite_088', 'hero_body_standard_100', 'hero_body_stout_114']);
const VALID_EXPRESSION_SET = new Set([
  ...EXPRESSIONS_17_ORDER,
  ...Object.keys(faceProfilesData.expressionAliases || {}),
]);

function normalizeRaceId(rawRaceId) {
  if (!rawRaceId || typeof rawRaceId !== 'string') return STEPPE_NOMAD_RACE_ID;
  const clean = rawRaceId.trim();
  if (hasOwn(bodyProfilesData.raceProfiles, clean)) return clean;
  const low = clean.toLowerCase();
  if (hasOwn(PARENT_RACE_TO_CANONICAL_RACE, low)) return PARENT_RACE_TO_CANONICAL_RACE[low];
  // Check rigProfileId
  for (const rp of Object.values(bodyProfilesData.raceProfiles)) {
    if (rp.rigProfileId === clean || rp.rigProfileId === low) return rp.raceId;
  }
  return null;
}

function validateAndNormalizeRecipe(rawRecipe = {}, baseRecipe = null, options = {}) {
  const strict = options.strict === true;
  if (rawRecipe !== null && rawRecipe !== undefined) {
    const check = inspectSafePlainObject(rawRecipe);
    if (!check.ok) {
      return { ok: false, code: 'INVALID_RECIPE', reason: check.reason };
    }
  }
  const input = rawRecipe || {};
  const prev = baseRecipe || {};

  // Validate numeric height bounds strictly if provided
  if (input.heightScale !== undefined) {
    const hs = Number(input.heightScale);
    if (!Number.isFinite(hs) || hs < HEIGHT_SCALE_MIN - 1e-6 || hs > HEIGHT_SCALE_MAX + 1e-6) {
      return {
        ok: false,
        code: 'INVALID_HEIGHT_SCALE',
        reason: `heightScale ${String(input.heightScale)} outside [${HEIGHT_SCALE_MIN}, ${HEIGHT_SCALE_MAX}]`,
      };
    }
  }
  if (input.heightPermille !== undefined) {
    const hp = Number(input.heightPermille);
    if (!Number.isFinite(hp) || hp < 880 || hp > 1140) {
      return { ok: false, code: 'INVALID_HEIGHT_SCALE', reason: `heightPermille ${String(input.heightPermille)} outside [880, 1140]` };
    }
  }

  // Validate raceId if provided
  let raceId = prev.raceId || STEPPE_NOMAD_RACE_ID;
  if (input.raceId !== undefined) {
    const normRace = normalizeRaceId(input.raceId);
    if (!normRace) {
      return { ok: false, code: 'INVALID_RACE_ID', reason: `Unknown raceId '${String(input.raceId)}'` };
    }
    raceId = normRace;
  }

  // Validate buildId if provided
  if (input.buildId !== undefined && input.buildId !== null) {
    const b = String(input.buildId).trim().toLowerCase();
    if (!VALID_BUILD_SET.has(b)) {
      return { ok: false, code: 'INVALID_BUILD_ID', reason: `Unknown buildId '${String(input.buildId)}'` };
    }
  }

  // Validate strict component preset IDs when patched explicitly
  const checkStrictPreset = (field, rawVal, allowedList, allowNull = false) => {
    if (rawVal === undefined) return { ok: true };
    if (rawVal === null) {
      return allowNull ? { ok: true } : { ok: false, code: 'INVALID_COMPONENT_ID', reason: `${field} cannot be null` };
    }
    if (typeof rawVal !== 'string' || !rawVal.trim()) {
      return { ok: false, code: 'INVALID_COMPONENT_ID', reason: `${field} must be a non-empty string` };
    }
    if (strict && !allowedList.includes(rawVal.trim())) {
      // Allow SteppeNomadBody aliases on face/hair/brow/beard
      return { ok: false, code: 'UNKNOWN_COMPONENT_ID', reason: `Unknown ${field} '${rawVal}'` };
    }
    return { ok: true };
  };

  if (strict) {
    const faceCheck = checkStrictPreset('facePresetId', input.facePresetId, FACE_PRESET_IDS, false);
    if (!faceCheck.ok) return faceCheck;
    const hairCheck = checkStrictPreset('hairstyleId', input.hairstyleId, HAIRSTYLE_IDS, true);
    if (!hairCheck.ok) return hairCheck;
    const browCheck = checkStrictPreset('eyebrowId', input.eyebrowId, EYEBROW_IDS, true);
    if (!browCheck.ok) return browCheck;
    const beardCheck = checkStrictPreset('beardId', input.beardId, BEARD_IDS, true);
    if (!beardCheck.ok) return beardCheck;
    const earCheck = checkStrictPreset('earHornAttachmentId', input.earHornAttachmentId, EAR_HORN_ATTACHMENT_IDS, true);
    if (!earCheck.ok) return earCheck;
    const markCheck = checkStrictPreset('tattooScarId', input.tattooScarId, TATTOO_SCAR_IDS, true);
    if (!markCheck.ok) return markCheck;
    const eyeShapeCheck = checkStrictPreset('eyeShapeId', input.eyeShapeId, EYE_SHAPE_IDS, false);
    if (!eyeShapeCheck.ok) return eyeShapeCheck;
    const noseStyleCheck = checkStrictPreset('noseStyleId', input.noseStyleId, NOSE_STYLE_IDS, false);
    if (!noseStyleCheck.ok) return noseStyleCheck;
    const mouthStyleCheck = checkStrictPreset('mouthStyleId', input.mouthStyleId, MOUTH_STYLE_IDS, false);
    if (!mouthStyleCheck.ok) return mouthStyleCheck;
    const faceAccCheck = checkStrictPreset('faceAccessoryId', input.faceAccessoryId, FACE_ACCESSORY_IDS, true);
    if (!faceAccCheck.ok) return faceAccCheck;
    if (input.faceStyle !== undefined) {
      if (typeof input.faceStyle !== 'string' || !FACE_STYLE_IDS.includes(input.faceStyle.trim().toLowerCase())) {
        return { ok: false, code: 'INVALID_FACE_STYLE', reason: `Unknown faceStyle '${String(input.faceStyle)}'` };
      }
    }
    if (input.eyePupilStyle !== undefined && !EYE_PUPIL_STYLES.includes(input.eyePupilStyle)) {
      return { ok: false, code: 'INVALID_EYE_PUPIL_STYLE', reason: `Unknown eyePupilStyle '${String(input.eyePupilStyle)}'` };
    }
    if (input.blinkState !== undefined && !BLINK_STATES.includes(input.blinkState)) {
      return { ok: false, code: 'INVALID_BLINK_STATE', reason: `Unknown blinkState '${String(input.blinkState)}'` };
    }
    if (input.expression !== undefined && !VALID_EXPRESSION_SET.has(String(input.expression).trim().toLowerCase())) {
      return { ok: false, code: 'INVALID_EXPRESSION', reason: `Unknown expression '${String(input.expression)}'` };
    }
  }

  // Validate explicit hex color fields fail-closed
  const hexFields = [
    'skinToneHex', 'skinColorHex', 'hairColorHex', 'eyebrowColorHex',
    'beardColorHex', 'eyeIrisHex', 'eyeColorHex', 'markColorHex', 'scleraHex',
  ];
  for (const hf of hexFields) {
    if (input[hf] !== undefined && input[hf] !== null && !normalizeStrictHex(input[hf])) {
      return { ok: false, code: 'INVALID_HEX_COLOR', reason: `Invalid hex color for ${hf}: '${String(input[hf])}'` };
    }
  }

  const raceDefaults = bodyProfilesData.raceProfiles[raceId];
  // Never carry stale prev.bodyProfile forward into resolveBodyProfile, otherwise
  // prev.bodyProfile.heightPermille would shadow explicit input.heightScale / buildId updates!
  const prevWithoutBodyProfile = { ...prev };
  delete prevWithoutBodyProfile.bodyProfile;
  if (input.heightScale !== undefined || input.buildId !== undefined) {
    delete prevWithoutBodyProfile.heightPermille;
  }
  const mergedInput = {
    ...prevWithoutBodyProfile,
    ...input,
    raceId,
    // Keep explicit race defaults if switching race without explicit face/ear override
    ...(input.raceId && !input.facePresetId && !prev.facePresetId
      ? { facePresetId: raceDefaults?.defaultFacePresetId || STEPPE_BODY_DEFAULTS.facePresetId }
      : {}),
    ...(input.raceId && input.earHornAttachmentId === undefined && !prev.earHornAttachmentId
      ? { earHornAttachmentId: raceDefaults?.defaultEarHornAttachmentId || STEPPE_BODY_DEFAULTS.earHornAttachmentId }
      : {}),
    ...(input.raceId && !input.eyePupilStyle && !prev.eyePupilStyle
      ? { eyePupilStyle: raceDefaults?.defaultEyePupilStyle || 'round' }
      : {}),
    ...(raceId === 'c2_rc_race_sporelight_myconid_kin' && input.hairstyleId === undefined && prev.hairstyleId === undefined
      ? { hairstyleId: null }
      : {}),
  };

  // Resolve cleanly via SteppeNomadBody's recipe resolver + bodyProfile
  const resolved = resolveSteppeAppearanceRecipe(mergedInput);
  const faceStyle = resolveFaceStyle(mergedInput.faceStyle ?? prev.faceStyle ?? DEFAULT_FACE_STYLE);
  const rawEyeShapeId = mergedInput.eyeShapeId ?? prev.eyeShapeId ?? 'almond_neutral_01';
  const eyeShapeId = EYE_SHAPE_IDS.includes(rawEyeShapeId) ? rawEyeShapeId : 'almond_neutral_01';
  const rawNoseStyleId = mergedInput.noseStyleId ?? prev.noseStyleId ?? 'straight_classic_01';
  const noseStyleId = NOSE_STYLE_IDS.includes(rawNoseStyleId) ? rawNoseStyleId : 'straight_classic_01';
  const rawMouthStyleId = mergedInput.mouthStyleId ?? prev.mouthStyleId ?? 'balanced_neutral_01';
  const mouthStyleId = MOUTH_STYLE_IDS.includes(rawMouthStyleId) ? rawMouthStyleId : 'balanced_neutral_01';
  const rawFaceAccessoryId =
    mergedInput.faceAccessoryId !== undefined
      ? mergedInput.faceAccessoryId
      : (prev.faceAccessoryId !== undefined ? prev.faceAccessoryId : null);
  const faceAccessoryId =
    rawFaceAccessoryId && FACE_ACCESSORY_IDS.includes(rawFaceAccessoryId)
      ? rawFaceAccessoryId
      : null;
  const actorId =
    (typeof mergedInput.actorId === 'string' && mergedInput.actorId.trim())
      ? mergedInput.actorId.trim()
      : `char_${nextHandleSeq}`;

  return {
    ok: true,
    recipe: deepFreeze({
      schemaVersion: 2,
      actorId,
      raceId: resolved.raceId,
      rigVersion: RIG_VERSION,
      buildId: resolved.buildId,
      heightScale: resolved.heightScale,
      heightCm: resolved.bodyProfile.heightCm,
      bodyProfile: resolved.bodyProfile,
      faceStyle,
      facePresetId: resolved.facePresetId,
      hairstyleId: resolved.hairstyleId,
      eyebrowId: resolved.eyebrowId,
      beardId: resolved.beardId,
      earHornAttachmentId: resolved.earHornAttachmentId,
      tattooScarId: resolved.tattooScarId,
      marks: resolved.marks,
      eyePupilStyle: resolved.eyePupilStyle,
      eyeShapeId,
      noseStyleId,
      mouthStyleId,
      faceAccessoryId,
      skinToneHex: resolved.skinToneHex,
      hairColorHex: resolved.hairColorHex,
      eyeIrisHex: resolved.eyeIrisHex,
      eyebrowColorHex: resolved.eyebrowColorHex,
      beardColorHex: resolved.beardColorHex,
      markColorHex: resolved.markColorHex,
      expression: resolved.expression,
      blend01: resolved.blend01,
      blinkState: resolved.blinkState ?? 'open',
      open01: resolved.open01,
      talkAmplitude01: resolved.talkAmplitude01,
      ...(mergedInput.hideWithHat !== undefined ? { hideWithHat: Boolean(mergedInput.hideWithHat) } : {}),
    }),
  };
}

// ============================================================================
// Loadout Expansion Helper
// ============================================================================

function expandLoadoutSpec(loadout, catalog) {
  if (loadout === null || loadout === undefined) {
    return { ok: true, outfitId: null, items: [], headwearMode: null, paletteSetId: null, dyePalette: null };
  }

  let outfitId = null;
  let rawRefs = [];
  let showHat = true;
  let includeQuiver = true;
  let headwearMode = null;
  let paletteSetId = null;
  let dyePalette = null;

  if (typeof loadout === 'string') {
    const clean = loadout.trim();
    if (hasOwn(BUILTIN_OUTFIT_PRESETS, clean)) {
      const preset = BUILTIN_OUTFIT_PRESETS[clean];
      outfitId = preset.outfitId;
      rawRefs = [...preset.pieces, ...preset.optionalPieces];
      paletteSetId = preset.defaultPaletteSetId;
    } else {
      rawRefs = [clean];
    }
  } else if (Array.isArray(loadout)) {
    rawRefs = [...loadout];
  } else if (typeof loadout === 'object') {
    const check = inspectSafePlainObject(loadout);
    if (!check.ok) {
      return { ok: false, code: 'INVALID_LOADOUT', reason: check.reason };
    }
    showHat = loadout.showHat !== false;
    includeQuiver = loadout.includeQuiver !== false;
    headwearMode = typeof loadout.headwearMode === 'string' ? loadout.headwearMode : null;
    paletteSetId = typeof loadout.paletteSetId === 'string' ? loadout.paletteSetId : null;
    dyePalette = loadout.dyePalette && typeof loadout.dyePalette === 'object' ? { ...loadout.dyePalette } : null;

    if (typeof loadout.outfitId === 'string' && loadout.outfitId.trim()) {
      const oid = loadout.outfitId.trim();
      if (!hasOwn(BUILTIN_OUTFIT_PRESETS, oid)) {
        return { ok: false, code: 'UNKNOWN_OUTFIT_ID', reason: `Unknown outfitId '${oid}'` };
      }
      const preset = BUILTIN_OUTFIT_PRESETS[oid];
      outfitId = preset.outfitId;
      if (!Array.isArray(loadout.pieces) && !Array.isArray(loadout.items) && !Array.isArray(loadout.equippedIds)) {
        rawRefs = [...preset.pieces, ...(includeQuiver ? preset.optionalPieces : [])];
      }
      if (!paletteSetId && preset.defaultPaletteSetId) {
        paletteSetId = preset.defaultPaletteSetId;
      }
    }

    if (Array.isArray(loadout.pieces)) rawRefs.push(...loadout.pieces);
    if (Array.isArray(loadout.items)) rawRefs.push(...loadout.items);
    if (Array.isArray(loadout.equippedIds)) rawRefs.push(...loadout.equippedIds);

    if (loadout.slots && typeof loadout.slots === 'object') {
      for (const val of Object.values(loadout.slots)) {
        if (val) rawRefs.push(val);
      }
    }
    if (loadout.inventorySlots && typeof loadout.inventorySlots === 'object') {
      for (const val of Object.values(loadout.inventorySlots)) {
        if (val) rawRefs.push(val);
      }
    }
    if (loadout.wornLayers && typeof loadout.wornLayers === 'object') {
      for (const layerMap of Object.values(loadout.wornLayers)) {
        if (!layerMap || typeof layerMap !== 'object') continue;
        for (const itemRef of Object.values(layerMap)) {
          if (typeof itemRef === 'string') rawRefs.push(itemRef);
          else if (itemRef && typeof itemRef === 'object') rawRefs.push(itemRef.garmentId || itemRef.id || itemRef);
        }
      }
    }
  } else {
    return { ok: false, code: 'INVALID_LOADOUT', reason: 'Loadout must be a string, array, or plain object' };
  }

  const resolvedItems = [];
  const seenIds = new Set();
  for (const ref of rawRefs) {
    if (!ref) continue;
    // Allow expanding nested outfit preset IDs inside arrays
    if (typeof ref === 'string' && hasOwn(BUILTIN_OUTFIT_PRESETS, ref.trim())) {
      const preset = BUILTIN_OUTFIT_PRESETS[ref.trim()];
      outfitId = preset.outfitId;
      for (const pid of [...preset.pieces, ...(includeQuiver ? preset.optionalPieces : [])]) {
        if (!showHat && (pid === 'steppe_deel_hat_a' || pid === 'steppe_falconer_headband_b')) continue;
        if (seenIds.has(pid)) continue;
        const d = resolveCharacterGarmentDescriptor(pid, catalog);
        if (!d) return { ok: false, code: 'UNKNOWN_GARMENT_ID', reason: `Unknown garment '${pid}'`, garmentId: pid };
        seenIds.add(d.id);
        resolvedItems.push(d);
      }
      continue;
    }

    const desc = resolveCharacterGarmentDescriptor(ref, catalog);
    if (!desc) {
      const badId = typeof ref === 'string' ? ref : String(ref?.id || ref?.itemId || 'unknown');
      return { ok: false, code: 'UNKNOWN_GARMENT_ID', reason: `Unknown garment '${badId}'`, garmentId: badId };
    }
    if (!showHat && (desc.id === 'steppe_deel_hat_a' || desc.id === 'steppe_falconer_headband_b')) {
      continue;
    }
    if (!seenIds.has(desc.id)) {
      seenIds.add(desc.id);
      resolvedItems.push(desc);
    }
  }

  return {
    ok: true,
    outfitId,
    items: resolvedItems,
    headwearMode,
    paletteSetId,
    dyePalette,
  };
}

// ============================================================================
// Hair Coexistence & Composite Voxel Reconstruction Engine
// ============================================================================

function computeHairCoexistenceForLoadout(savedHairstyleId, equippedMap, headwearMode = null) {
  let headwearMountSlot = null;
  let activeHeadwearItemId = null;
  let requestedVariant = null;
  let hiddenRegions = null;
  const prio = { crown: 1, hat: 2, helmet: 3 };

  for (const rec of equippedMap.values()) {
    const desc = rec.descriptor;
    for (const ms of rec.mountSlots) {
      if (!HEADWEAR_MOUNT_SLOTS_SET.has(ms)) continue;
      let effMount = ms;
      const hc = desc.hairCoexistence || desc.hairInteraction || null;
      if (desc.id === 'steppe_falconer_headband_b') {
        effMount = headwearMode === 'fur_cap' ? 'hat' : 'crown';
      } else if (hc?.mountSlot && HEADWEAR_MOUNT_SLOTS_SET.has(hc.mountSlot)) {
        effMount = hc.mountSlot;
      }
      const nextPrio = prio[effMount] || 0;
      const curPrio = prio[headwearMountSlot] || 0;
      if (nextPrio >= curPrio) {
        headwearMountSlot = effMount;
        activeHeadwearItemId = rec.itemId;
        if (desc.id === 'steppe_falconer_headband_b') {
          requestedVariant = headwearMode === 'fur_cap' ? 'hair.under_hat' : 'hair.default';
          hiddenRegions = headwearMode === 'fur_cap' ? ['scalp_crown', 'upper_crest_locks'] : [];
        } else {
          requestedVariant = hc?.renderVariant || hc?.mode || null;
          hiddenRegions = Array.isArray(hc?.hiddenHairRegions) && hc.hiddenHairRegions.length > 0
            ? hc.hiddenHairRegions
            : Array.isArray(hc?.hiddenRegions) && hc.hiddenRegions.length > 0
              ? hc.hiddenRegions
              : null;
        }
      }
    }
  }

  return resolveHairCoexistenceState({
    hairstyleId: savedHairstyleId,
    headwearMountSlot,
    activeHeadwearItemId,
    requestedVariant,
    hiddenRegions,
  });
}

function buildWearableNodeForItem(record, handleState) {
  const { itemId, descriptor, fitReport } = record;
  const node = createStudioSceneNode(`wearable/${itemId}`, 'Mesh', {
    ownerHandleId: handleState.handleId,
    actorId: handleState.actorId,
    itemId,
    hostSlot: fitReport.hostSlot,
    mountSlots: [...fitReport.mountSlots],
    layer: fitReport.layer,
    layerToken: fitReport.layerToken,
    shellOffsetMeters: fitReport.shellOffsetMeters,
    optTier: fitReport.optTier,
    isWearableNode: true,
  });

  // Collect optional piece-level buffers from external catalog builder or explicit buffers
  if (typeof descriptor.buildVisual === 'function' && !BUILTIN_SCULPTORS[itemId]) {
    const built = descriptor.buildVisual({
      lod: handleState.lodLevel,
      lodLevel: handleState.lodLevel,
      bodyProfile: handleState.bodyProfile,
      dyePalette: handleState.palette.toDyePalette(),
    });
    if (built?.object3D?.buffers) {
      for (const buf of built.object3D.buffers) {
        node.buffers.push(buf);
      }
    }
    if (Array.isArray(built?.clothParts)) {
      node.userData.clothParts = [...built.clothParts];
    }
  } else if (typeof descriptor.build === 'function' && !BUILTIN_SCULPTORS[itemId]) {
    const built = descriptor.build({
      lod: handleState.lodLevel,
      lodLevel: handleState.lodLevel,
      bodyProfile: handleState.bodyProfile,
      dyePalette: handleState.palette.toDyePalette(),
    });
    if (built?.object3D?.buffers) {
      for (const buf of built.object3D.buffers) {
        node.buffers.push(buf);
      }
    }
  } else if (Array.isArray(descriptor.buffers)) {
    for (const buf of descriptor.buffers) {
      node.buffers.push(buf);
    }
  }

  if (Array.isArray(descriptor.clothParts) && descriptor.clothParts.length > 0 && !node.userData.clothParts) {
    node.userData.clothParts = [...descriptor.clothParts];
  }

  return node;
}

/**
 * Rebuilds the isolated composite voxel grid, craft handle, head/expression contracts,
 * scene graph children, and region visibility on `handle` from its current state.
 */
function rebuildCharacterVisuals(handle) {
  const recipe = handle._recipe;
  const palette = handle.palette;
  const bodyProfile = recipe.bodyProfile;
  const bodyCage = buildBodyCage(bodyProfile);
  const lm = bodyCage.landmarks;
  const speciesCfg = hasOwn(SPECIES_MODULAR_CONFIG, recipe.raceId)
    ? SPECIES_MODULAR_CONFIG[recipe.raceId]
    : null;
  const layout = computeSteppeCanvasLayout(bodyProfile, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    ...(speciesCfg
      ? {
          extraHeadroomM: speciesCfg.extraHeadroomM,
          extraHalfXM: speciesCfg.extraHalfXM,
          extraHalfZM: speciesCfg.extraHalfZM,
        }
      : {}),
  });

  const hairCoexistence = computeHairCoexistenceForLoadout(
    recipe.hairstyleId,
    handle._equippedById,
    handle._headwearMode
  );

  const grid = new VoxelCraftGrid(layout.dimX, layout.dimY, layout.dimZ, {
    voxelSizeMeters: layout.voxelSizeMeters,
    materialKeys: [...HUMANOID_MATERIAL_KEYS],
  });
  const brush = createMeterVoxelBrush(grid, layout.cx, layout.cz, layout.voxelSizeMeters);
  const validMatSet = new Set(HUMANOID_MATERIAL_KEYS);
  brush.setM = (xm, ym, zm, col, mat = 'woven_cloth') => {
    const ix = Math.round(layout.cx + xm / layout.voxelSizeMeters);
    const iy = Math.round(ym / layout.voxelSizeMeters);
    const iz = Math.round(layout.cz + zm / layout.voxelSizeMeters);
    if (!grid.inBounds(ix, iy, iz)) return;
    const mapped = SPECIES_PART_MAT_ALIAS[mat] || mat;
    const safeMat = (validMatSet.has(mapped) || grid._matIndexByKey?.has(mapped)) ? mapped : 'woven_cloth';
    grid.set(ix, iy, iz, col, safeMat);
  };

  const palOpts = palette.toSculptorOptions();
  const equippedSorted = [...handle._equippedById.values()].sort((a, b) => {
    if (a.layer !== b.layer) return a.layer - b.layer;
    return a.itemId < b.itemId ? -1 : a.itemId > b.itemId ? 1 : 0;
  });

  const hasOuterGarments = equippedSorted.length > 0;
  const hasBoots = equippedSorted.some((r) => r.hostSlot === 'footwear_shoes');
  const hasHatOrHelmet =
    hairCoexistence.renderVariant === 'hair.under_hat' ||
    hairCoexistence.renderVariant === 'hair.under_helmet' ||
    hairCoexistence.headwearMountSlot === 'hat' ||
    hairCoexistence.headwearMountSlot === 'helmet' ||
    equippedSorted.some((r) => r.mountSlots.includes('hat') || r.mountSlots.includes('helmet'));
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const hatBrimY = lm.chinY + 0.725 * headH;

  const isSteppe = recipe.raceId === STEPPE_NOMAD_RACE_ID;
  const dyePal = palette.toDyePalette();
  const deelDye = resolveDeelDyePalette({
    dyePalette: {
      primary: dyePal.primary,
      secondary: dyePal.secondary,
      accent: dyePal.accent,
      metal: dyePal.metal,
      leather: dyePal.leather,
      fur: dyePal.fur,
    },
  });
  const falconerDye = resolveFalconerDyePalette({
    dyePalette: {
      primary: dyePal.primary,
      secondary: dyePal.secondary,
      accent: dyePal.accent,
      metal: dyePal.metal,
      leather: dyePal.leather,
      fur: dyePal.fur,
    },
  });

  // 1. Sculpt clean modular body + dual-style head ('sculpted_c3' or 'planar_noir') + appearance components
  const faceStyle = resolveFaceStyle(recipe.faceStyle);
  const bodySculptOpts = {
    bodyProfile,
    bodyCage,
    landmarks: lm,
    raceId: recipe.raceId,
    faceStyle,
    attireMode: hasOuterGarments ? 'under_layer' : 'base_anatomy',
    hideBaseBoots: hasBoots,
    facePresetId: recipe.facePresetId,
    hairstyleId: recipe.hairstyleId,
    eyebrowId: recipe.eyebrowId,
    beardId: recipe.beardId,
    earHornAttachmentId: recipe.earHornAttachmentId,
    tattooScarId: recipe.tattooScarId,
    marks: recipe.marks,
    eyePupilStyle: recipe.eyePupilStyle,
    eyeShapeId: recipe.eyeShapeId ?? 'almond_neutral_01',
    noseStyleId: recipe.noseStyleId ?? 'straight_classic_01',
    mouthStyleId: recipe.mouthStyleId ?? 'balanced_neutral_01',
    faceAccessoryId: recipe.faceAccessoryId ?? null,
    skipAuraIfSpeciesMounted: Boolean(
      speciesCfg && recipe.earHornAttachmentId && speciesCfg.skipAuraIds.includes(recipe.earHornAttachmentId)
    ),
    skinToneHex: palOpts.skinToneHex,
    hairColorHex: palOpts.hairColorHex,
    eyebrowColorHex: palOpts.eyebrowColorHex,
    beardColorHex: palOpts.beardColorHex,
    eyeIrisHex: palOpts.eyeIrisHex,
    markColorHex: palOpts.markColorHex,
    expression: recipe.expression,
    blend01: recipe.blend01,
    blinkState: recipe.blinkState,
    open01: recipe.open01,
    talkAmplitude01: recipe.talkAmplitude01,
    hairVariant: hairCoexistence.renderVariant,
    underHat: hairCoexistence.renderVariant === 'hair.under_hat',
    underHelmet: hairCoexistence.renderVariant === 'hair.under_helmet',
    activeHeadwearItemId: hairCoexistence.activeHeadwearItemId,
    hatBrimY,
    hiddenRegions: hairCoexistence.hiddenRegions,
    ...(hasOuterGarments
      ? {
          underTunicMainHex: deelDye.hex.primary,
          underTunicShadeHex: deelDye.hex.primaryDeep,
          underTunicTrimHex: deelDye.hex.secondary,
        }
      : {}),
  };

  // Call sculptReusableHumanoidCore directly for ALL 17 races (including Steppe Nomad)
  // so every new optional 8-axis sculpting parameter flows cleanly without dropping fields.
  const sculptedBody = sculptReusableHumanoidCore(brush, bodySculptOpts);

  // 1b. Mount separated zero-three species modular split parts for the 5 species-unique races
  const modularParts = [];
  const floatingAccentParts = [];
  const surfaceMaterialOverlays = [];
  let dualSlotCoexistence = null;
  if (speciesCfg) {
    const fm = sculptedBody.headMeta.faceMetrics;
    const vs = layout.voxelSizeMeters;
    const speciesLm = {
      ...lm,
      shoulderHalfWidth: Math.abs(lm.arm.shoulder[0]),
      eyeCenterY: fm.eyeCenterY,
      faceFrontZ: fm.fzV * vs,
    };
    const speciesSculptFn =
      faceStyle === 'planar_noir' && typeof speciesCfg.planarNoirSculpt === 'function'
        ? speciesCfg.planarNoirSculpt
        : speciesCfg.sculpt;
    const partMeta = speciesSculptFn(brush, speciesLm, {
      isBaseBody: !hasOuterGarments,
      faceStyle,
      faceMetrics: fm,
      skinToneHex: parseInt(String(palOpts.skinToneHex || '#dca57c').replace(/^#/, ''), 16),
      hairColorHex: parseInt(String(palOpts.hairColorHex || '#201916').replace(/^#/, ''), 16),
      eyeIrisHex: parseInt(String(palOpts.eyeIrisHex || '#a16220').replace(/^#/, ''), 16),
      trimHex: parseInt(String(dyePal.metal || '#e0ae4b').replace(/^#/, ''), 16),
      earHornAttachmentId: recipe.earHornAttachmentId ?? 'human_default',
      skipInlinePointedEars: Boolean(
        recipe.raceId === 'c2_rc_race_cinder_tiefling' &&
        recipe.earHornAttachmentId &&
        recipe.earHornAttachmentId !== 'tiefling_swept_horns_01'
      ),
      eyeCenterY: fm.eyeCenterY,
      eyeTopY: fm.yTop * vs,
      faceFrontZ: fm.fzV * vs,
      grid,
    });
    if (partMeta && Array.isArray(partMeta.modularParts)) modularParts.push(...partMeta.modularParts);
    if (partMeta && Array.isArray(partMeta.floatingAccentParts)) floatingAccentParts.push(...partMeta.floatingAccentParts);
    if (partMeta && Array.isArray(partMeta.surfaceMaterialOverlays)) surfaceMaterialOverlays.push(...partMeta.surfaceMaterialOverlays);
    if (partMeta && partMeta.dualSlotCoexistence) dualSlotCoexistence = Object.freeze({ ...partMeta.dualSlotCoexistence });
  }

  // 1c. Mount non-destructive Wave 3B modular race anatomy & ornament overlays (both sculpted_c3 & planar_noir)
  const overlayCfg = hasOwn(MODULAR_RACE_OVERLAY_CONFIG, recipe.raceId)
    ? MODULAR_RACE_OVERLAY_CONFIG[recipe.raceId]
    : null;
  if (overlayCfg) {
    const fm = sculptedBody.headMeta.faceMetrics;
    const vs = layout.voxelSizeMeters;
    const overlayLm = {
      ...lm,
      shoulderHalfWidth: Math.abs(lm.arm.shoulder[0]),
      eyeCenterY: fm.eyeCenterY,
      faceFrontZ: fm.fzV * vs,
    };
    const hideWithHat = overlayCfg.respectsHideWithHat
      ? Boolean(hasHatOrHelmet || recipe.hideWithHat)
      : false;
    const overlayMeta = overlayCfg.sculpt(brush, overlayLm, {
      ...overlayCfg.defaultOpts,
      raceId: recipe.raceId,
      isBaseBody: !hasOuterGarments,
      showHat: !hasHatOrHelmet,
      hideWithHat,
      faceStyle,
      faceMetrics: fm,
      skinToneHex: parseInt(String(palOpts.skinToneHex || '#dca57c').replace(/^#/, ''), 16),
      hairColorHex: parseInt(String(palOpts.hairColorHex || '#201916').replace(/^#/, ''), 16),
      eyeIrisHex: parseInt(String(palOpts.eyeIrisHex || '#a16220').replace(/^#/, ''), 16),
      earHornAttachmentId: recipe.earHornAttachmentId ?? 'human_default',
      eyeCenterY: fm.eyeCenterY,
      eyeTopY: fm.yTop * vs,
      faceFrontZ: fm.fzV * vs,
      grid,
    });
    if (overlayMeta && Array.isArray(overlayMeta.modularParts)) modularParts.push(...overlayMeta.modularParts);
    if (overlayMeta && Array.isArray(overlayMeta.floatingAccentParts)) floatingAccentParts.push(...overlayMeta.floatingAccentParts);
    if (overlayMeta && Array.isArray(overlayMeta.surfaceMaterialOverlays)) surfaceMaterialOverlays.push(...overlayMeta.surfaceMaterialOverlays);
  }

  // 2. Layer all equipped garments strictly in concentric shell layer order (L1 -> L2 -> L3 -> L4)
  const clothParts = [];
  for (const rec of equippedSorted) {
    const builtin = BUILTIN_SCULPTORS[rec.itemId];
    if (builtin) {
      const pieceDye = rec.dyeOverride
        ? (builtin.kind === 'deel' ? resolveDeelDyePalette({ dyePalette: rec.dyeOverride }) : resolveFalconerDyePalette({ dyePalette: rec.dyeOverride }))
        : (builtin.kind === 'deel' ? deelDye : falconerDye);
      builtin.sculpt(brush, {
        bodyProfile,
        bodyCage,
        landmarks: lm,
        resolvedDye: pieceDye,
        fillInnerSeam: true,
        headwearMode: handle._headwearMode,
      });
    } else if (typeof rec.descriptor.sculpt === 'function') {
      rec.descriptor.sculpt(brush, {
        bodyProfile,
        bodyCage,
        landmarks: lm,
        dyePalette: rec.dyeOverride || dyePal,
        palette: palOpts,
      });
    }
    if (Array.isArray(rec.descriptor.clothParts) && rec.descriptor.clothParts.length > 0) {
      for (const cp of rec.descriptor.clothParts) clothParts.push(cp);
    }
  }

  const connectivity26 = analyzeConnectivity26(grid);
  const lod = handle._lodLevel;
  const assetHandle = buildCraftAssetHandle(recipe.actorId, grid, {
    lodLevel: lod,
    aoStrength: 0.90,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const bodyMaskSnapshot = handle._bodyMaskCounter.snapshot();
  const schemaPaletteChannels = palette.toSchemaPaletteChannels();

  const contracts = createHumanoidContracts(recipe.actorId, sculptedBody.eyeSockets, sculptedBody.palette, {
    voxelSizeMeters: layout.voxelSizeMeters,
    bodyProfile,
    bodyCage,
    expressionSpec: sculptedBody.headMeta.expressionSpec,
    paletteChannels: schemaPaletteChannels,
    preserveMustache: Boolean(sculptedBody.components.beard),
    components: sculptedBody.components,
    hairCoexistence,
    expressionCollision: sculptedBody.expressionCollision,
    connectivity26,
    modularParts: Object.freeze(modularParts),
    floatingAccentParts: Object.freeze(floatingAccentParts),
    surfaceMaterialOverlays: Object.freeze(surfaceMaterialOverlays),
    dualSlotCoexistence,
    equippedPieces: Object.freeze(equippedSorted.map((r) => r.itemId)),
    clothParts: Object.freeze(clothParts),
    protectedRegions: PROTECTED_BODY_REGIONS,
  });

  if (assetHandle && typeof assetHandle === 'object' && Object.isExtensible(assetHandle)) {
    assetHandle.eyeSockets = sculptedBody.eyeSockets;
    assetHandle.expressionSpec = sculptedBody.headMeta.expressionSpec;
    assetHandle.bodyMask = bodyCage.bodyMask;
    assetHandle.bones = bodyCage.skeletonBind;
    assetHandle.sockets = bodyCage.sockets;
    assetHandle.extensionAnchors = bodyCage.extensionAnchors;
    assetHandle.clothParts = Object.freeze(clothParts);
    assetHandle.appearanceRecipe = recipe;
    assetHandle.hairCoexistence = hairCoexistence;
    assetHandle.paletteSnapshot = palette.snapshot();
  }
  attachHeadBoneAnchor(assetHandle, lm, sculptedBody.eyeSockets);

  // 3. Synchronize isolated scene graph nodes (0 leaked nodes!)
  const hiddenSet = new Set(bodyMaskSnapshot.hiddenRegions);
  for (const [regionId, regNode] of handle._regionNodes) {
    regNode.visible = PROTECTED_REGION_SET.has(regionId) ? true : !hiddenSet.has(regionId);
  }

  handle._headNode.userData = {
    ...handle._headNode.userData,
    faceStyle,
    facePresetId: recipe.facePresetId,
    hairstyleId: recipe.hairstyleId,
    hairRenderVariant: hairCoexistence.renderVariant,
    eyebrowId: recipe.eyebrowId,
    beardId: recipe.beardId,
    earHornAttachmentId: recipe.earHornAttachmentId,
    tattooScarId: recipe.tattooScarId,
    eyeShapeId: recipe.eyeShapeId,
    noseStyleId: recipe.noseStyleId,
    mouthStyleId: recipe.mouthStyleId,
    faceAccessoryId: recipe.faceAccessoryId,
    expression: recipe.expression,
    blinkState: recipe.blinkState,
  };

  // Replace bodyNode buffers cleanly (owned exclusively by this handle)
  handle._bodyNode.buffers.length = 0;
  for (const buf of assetHandle.object3D?.buffers || []) {
    handle._bodyNode.buffers.push(buf);
  }

  // Reconcile wearable child nodes in wearablesGroup (remove stale, keep/create active)
  const activeItemIds = new Set(equippedSorted.map((r) => r.itemId));
  for (const [oldId, oldNode] of [...handle._wearableNodesById.entries()]) {
    if (!activeItemIds.has(oldId)) {
      oldNode.dispose();
      handle._wearableNodesById.delete(oldId);
    }
  }
  handle._wearableNodesByMountSlot.clear();
  for (const rec of equippedSorted) {
    let wNode = handle._wearableNodesById.get(rec.itemId);
    if (!wNode) {
      wNode = buildWearableNodeForItem(rec, {
        handleId: handle.handleId,
        actorId: handle.actorId,
        lodLevel: lod,
        bodyProfile,
        palette,
      });
      handle._wearablesGroup.add(wNode);
      handle._wearableNodesById.set(rec.itemId, wNode);
    } else {
      wNode.userData.paletteRevision = palette.revision;
      wNode.userData.bodyHeightScale = bodyProfile.heightScale;
    }
    for (const ms of rec.mountSlots) {
      handle._wearableNodesByMountSlot.set(ms, wNode);
    }
  }

  // Update public read-only handle projections
  const byMountSlot = {};
  const byLayer = { L1: [], L2: [], L3: [], L4: [] };
  const byItemId = {};
  const fitReports = {};
  for (const rec of equippedSorted) {
    byItemId[rec.itemId] = rec.descriptor;
    fitReports[rec.itemId] = rec.fitReport;
    byLayer[rec.layerToken].push(rec.itemId);
    for (const ms of rec.mountSlots) {
      byMountSlot[ms] = rec.itemId;
    }
  }

  handle.recipe = recipe;
  handle.bodyProfile = bodyProfile;
  handle.bodyCage = bodyCage;
  handle.landmarks = lm;
  handle.headMeta = sculptedBody.headMeta;
  handle.eyeSockets = sculptedBody.eyeSockets;
  handle.expressionSpec = sculptedBody.headMeta.expressionSpec;
  handle.expressionCollision = sculptedBody.expressionCollision;
  handle.components = sculptedBody.components;
  handle.hairCoexistence = hairCoexistence;
  handle.bodyMask = bodyMaskSnapshot;
  handle.connectivity26 = connectivity26;
  handle.modularParts = Object.freeze(modularParts);
  handle.floatingAccentParts = Object.freeze(floatingAccentParts);
  handle.surfaceMaterialOverlays = Object.freeze(surfaceMaterialOverlays);
  handle.dualSlotCoexistence = dualSlotCoexistence;
  handle.contracts = contracts;
  handle.grid = grid;
  handle.cx = layout.cx;
  handle.cz = layout.cz;
  handle.assetHandle = assetHandle;
  handle.clothParts = Object.freeze(clothParts);
  handle.loadout = deepFreeze({
    outfitId: handle._outfitId,
    equippedIds: equippedSorted.map((r) => r.itemId),
    byMountSlot,
    byLayer,
    fitReports,
  });
  handle.meshHandles = Object.freeze({
    root: handle.sceneRoot,
    body: handle._bodyNode,
    head: handle._headNode,
    wearables: handle._wearablesGroup,
    regions: Object.freeze(Object.fromEntries(handle._regionNodes.entries())),
    byItemId: Object.freeze(Object.fromEntries(handle._wearableNodesById.entries())),
    byMountSlot: Object.freeze(Object.fromEntries(handle._wearableNodesByMountSlot.entries())),
    buffers: Object.freeze([...(assetHandle.object3D?.buffers || [])]),
  });

  // Track owned buffers for atomic release on dispose
  handle._ownedBuffers.clear();
  for (const buf of assetHandle.object3D?.buffers || []) {
    handle._ownedBuffers.add(buf);
  }
  for (const wNode of handle._wearableNodesById.values()) {
    for (const buf of wNode.buffers) handle._ownedBuffers.add(buf);
  }

  return handle;
}

// ============================================================================
// Public CharacterAssembler API
// ============================================================================

/**
 * Composes a complete, isolated live modular character handle (`WP-AC25`).
 */
export function buildCharacter(recipe = {}, loadout = null, catalog = null, options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const recipeRes = validateAndNormalizeRecipe(recipe, null, { strict: Boolean(opts.strictRecipe) });
  if (!recipeRes.ok) {
    throw makeStructuredError(recipeRes.code, recipeRes.reason);
  }

  const normalizedRecipe = recipeRes.recipe;
  const expanded = expandLoadoutSpec(loadout, catalog);
  if (!expanded.ok) {
    throw makeStructuredError(expanded.code, expanded.reason, { garmentId: expanded.garmentId || null });
  }

  // Create strictly isolated per-instance 15-channel AppearancePalette.
  // Only forward explicit hex overrides from caller input so preset IDs & palette maps are never clobbered by defaults.
  const recipeInput = recipe && typeof recipe === 'object' ? recipe : {};
  const explicitHexOverrides = {};
  const explicitSkinHex = recipeInput.skinToneHex ?? recipeInput.skinColorHex ?? recipeInput.appearanceRecipe?.skinToneHex ?? null;
  const explicitHairHex = recipeInput.hairColorHex ?? recipeInput.appearanceRecipe?.hairColorHex ?? null;
  const explicitBrowHex = recipeInput.eyebrowColorHex ?? recipeInput.appearanceRecipe?.eyebrowColorHex ?? null;
  const explicitBeardHex = recipeInput.beardColorHex ?? recipeInput.appearanceRecipe?.beardColorHex ?? null;
  const explicitIrisHex = recipeInput.eyeIrisHex ?? recipeInput.eyeColorHex ?? recipeInput.appearanceRecipe?.eyeIrisHex ?? null;
  const explicitMarkHex = recipeInput.markColorHex ?? recipeInput.appearanceRecipe?.markColorHex ?? null;
  if (explicitSkinHex !== null && explicitSkinHex !== undefined) explicitHexOverrides.skinToneHex = explicitSkinHex;
  if (explicitHairHex !== null && explicitHairHex !== undefined) explicitHexOverrides.hairColorHex = explicitHairHex;
  if (explicitBrowHex !== null && explicitBrowHex !== undefined) explicitHexOverrides.eyebrowColorHex = explicitBrowHex;
  if (explicitBeardHex !== null && explicitBeardHex !== undefined) explicitHexOverrides.beardColorHex = explicitBeardHex;
  if (explicitIrisHex !== null && explicitIrisHex !== undefined) explicitHexOverrides.eyeIrisHex = explicitIrisHex;
  if (explicitMarkHex !== null && explicitMarkHex !== undefined) explicitHexOverrides.markColorHex = explicitMarkHex;
  if (recipeInput.scleraHex !== null && recipeInput.scleraHex !== undefined) explicitHexOverrides.scleraHex = recipeInput.scleraHex;
  for (const ch of PALETTE_CHANNEL_NAMES) {
    if (hasOwn(recipeInput, ch) && recipeInput[ch] !== undefined && recipeInput[ch] !== null) {
      explicitHexOverrides[ch] = recipeInput[ch];
    }
  }

  const palette = createAppearancePalette({
    actorId: normalizedRecipe.actorId,
    skinPaletteId: recipeInput.skinPaletteId ?? recipeInput.paletteIds?.skin ?? null,
    hairPaletteId: recipeInput.hairPaletteId ?? recipeInput.paletteIds?.hair ?? null,
    eyePaletteId: recipeInput.eyePaletteId ?? recipeInput.irisPaletteId ?? recipeInput.paletteIds?.iris ?? null,
    browPaletteId: recipeInput.browPaletteId ?? recipeInput.paletteIds?.brow ?? null,
    markPaletteId: recipeInput.markPaletteId ?? null,
    paletteSetId:
      recipeInput.paletteSetId ??
      recipeInput.regionalDyePaletteId ??
      expanded.paletteSetId ??
      null,
    ...(expanded.dyePalette ? { dyePalette: expanded.dyePalette } : {}),
    ...(recipeInput.dyePalette ? { dyePalette: recipeInput.dyePalette } : {}),
    ...(recipeInput.palette && typeof recipeInput.palette === 'object' ? { channels: recipeInput.palette } : {}),
    ...(recipeInput.paletteChannels && typeof recipeInput.paletteChannels === 'object'
      ? { paletteChannels: recipeInput.paletteChannels }
      : {}),
    ...explicitHexOverrides,
  });

  // Synchronize normalizedRecipe color fields with resolved isolated palette snapshot
  const initPalSnap = palette.snapshot();
  const syncedInitRecipe = deepFreeze({
    ...normalizedRecipe,
    skinToneHex: initPalSnap.channels.skin_living,
    hairColorHex: initPalSnap.channels.hair,
    eyebrowColorHex: initPalSnap.channels.eyebrow,
    beardColorHex: initPalSnap.channels.beard,
    eyeIrisHex: initPalSnap.channels.eye_iris,
    markColorHex: initPalSnap.channels.tattoo_mark,
  });

  const bodyCage = buildBodyCage(normalizedRecipe.bodyProfile);
  const bodyMaskCounter = createPureBodyMaskRefCounter();
  const equippedById = new Map();

  // Validate and stage all initial loadout items atomically (fail-closed!)
  for (const desc of expanded.items) {
    const existingList = [...equippedById.values()].map((r) => r.descriptor);
    const fitReport = validateCharacterGarmentFit(desc, bodyCage, existingList, {
      allowSlotReplacement: true,
      strictProtectedZones: true,
    });
    if (!fitReport.ok) {
      palette.dispose();
      throw makeStructuredError(
        fitReport.code || 'GARMENT_FIT_FAILED',
        fitReport.violations[0]?.message || `Garment '${desc.id}' failed fit validation`,
        { garmentId: desc.id, fitReport }
      );
    }

    for (const rid of fitReport.replacedItemIds) {
      equippedById.delete(rid);
      bodyMaskCounter.release(rid);
    }
    const maskRes = bodyMaskCounter.acquire(fitReport.garmentId, fitReport.effectiveCoverageMask, { strict: true });
    if (!maskRes.ok) {
      palette.dispose();
      throw makeStructuredError(maskRes.code, `Garment '${desc.id}' failed bodyMask check`, {
        garmentId: desc.id,
        blockedProtectedRegions: maskRes.blockedProtectedRegions,
      });
    }

    equippedById.set(fitReport.garmentId, {
      itemId: fitReport.garmentId,
      hostSlot: fitReport.hostSlot,
      mountSlots: [...fitReport.mountSlots],
      exclusiveGroups: [...fitReport.exclusiveGroups],
      layer: fitReport.layer,
      layerToken: fitReport.layerToken,
      shellOffsetMeters: fitReport.shellOffsetMeters,
      descriptor: desc,
      fitReport,
      dyeOverride: null,
    });
  }

  // Construct isolated scene graph root & sub-groups
  const handleId = `char_handle_${nextHandleSeq++}`;
  const sceneRoot = createStudioSceneNode(`character/${normalizedRecipe.actorId}`, 'Group', {
    handleId,
    actorId: normalizedRecipe.actorId,
    raceId: normalizedRecipe.raceId,
    isCharacterRoot: true,
  });
  const bodyNode = createStudioSceneNode('body_base', 'Mesh', {
    handleId,
    actorId: normalizedRecipe.actorId,
    isBaseBodyNode: true,
  });
  const headNode = createStudioSceneNode('head_module', 'Group', {
    handleId,
    actorId: normalizedRecipe.actorId,
    isHeadModuleNode: true,
  });
  const wearablesGroup = createStudioSceneNode('wearables', 'Group', {
    handleId,
    actorId: normalizedRecipe.actorId,
    isWearablesGroup: true,
  });
  const regionNodes = new Map();
  for (const regionId of CANONICAL_BODY_REGION_IDS) {
    const regNode = createStudioSceneNode(`region/${regionId}`, 'Mesh', {
      handleId,
      actorId: normalizedRecipe.actorId,
      bodyRegionId: regionId,
      protected: PROTECTED_REGION_SET.has(regionId),
      isBaseBodyRegionMesh: true,
    });
    bodyNode.add(regNode);
    regionNodes.set(regionId, regNode);
  }
  sceneRoot.add(bodyNode, headNode, wearablesGroup);

  const handle = {
    schemaVersion: CHARACTER_ASSEMBLER_SCHEMA_VERSION,
    handleId,
    actorId: normalizedRecipe.actorId,
    disposed: false,
    revision: 1,
    palette,
    sceneRoot,
    _recipe: syncedInitRecipe,
    _catalog: catalog || createDefaultCharacterCatalog(),
    _lodLevel: Math.max(0, Math.min(2, Number(opts.lod ?? opts.lodLevel ?? 0) | 0)),
    _outfitId: expanded.outfitId,
    _headwearMode: expanded.headwearMode,
    _equippedById: equippedById,
    _bodyMaskCounter: bodyMaskCounter,
    _bodyNode: bodyNode,
    _headNode: headNode,
    _wearablesGroup: wearablesGroup,
    _regionNodes: regionNodes,
    _wearableNodesById: new Map(),
    _wearableNodesByMountSlot: new Map(),
    _ownedBuffers: new Set(),
    _ownedMaterials: new Set(),
    _listeners: new Set(),
    _parentScene: null,
    // Public fields populated by rebuildCharacterVisuals
    recipe: syncedInitRecipe,
    bodyProfile: syncedInitRecipe.bodyProfile,
    bodyCage,
    landmarks: bodyCage.landmarks,
    headMeta: null,
    eyeSockets: null,
    expressionSpec: null,
    expressionCollision: null,
    components: null,
    hairCoexistence: null,
    bodyMask: bodyMaskCounter.snapshot(),
    connectivity26: null,
    contracts: null,
    grid: null,
    cx: 0,
    cz: 0,
    assetHandle: null,
    clothParts: Object.freeze([]),
    loadout: null,
    meshHandles: null,
  };

  rebuildCharacterVisuals(handle);

  if (opts.scene && typeof opts.scene.add === 'function') {
    opts.scene.add(handle.sceneRoot);
    handle._parentScene = opts.scene;
  }

  return handle;
}

/**
 * Applies a validated, atomic appearance patch to `handle` (face, hair, brow, beard,
 * ear/horn, tattoo/scar, skin/hair/eye/dye palette, expression, blink, height, build, race)
 * WITHOUT ever touching any sibling character handle.
 */
export function patchCharacterAppearance(handle, patch = {}, options = {}) {
  if (!handle || handle.disposed) {
    return Object.freeze({ ok: false, code: 'DISPOSED', reason: 'character_disposed' });
  }
  const safeCheck = inspectSafePlainObject(patch);
  if (!safeCheck.ok) {
    return Object.freeze({ ok: false, code: 'INVALID_APPEARANCE_PATCH', reason: safeCheck.reason });
  }

  // 1. Validate recipe changes before mutating anything
  const recipeCheck = validateAndNormalizeRecipe(patch, handle._recipe, {
    strict: options.strict !== false,
  });
  if (!recipeCheck.ok) {
    return Object.freeze({ ok: false, code: recipeCheck.code, reason: recipeCheck.reason });
  }

  // 2. Validate palette changes on a temporary clone BEFORE touching handle.palette
  const palettePatch = {};
  const paletteKeys = [
    'skinPaletteId', 'hairPaletteId', 'eyePaletteId', 'irisPaletteId', 'browPaletteId',
    'markPaletteId', 'paletteSetId', 'regionalDyePaletteId', 'dyePaletteId', 'paletteIds',
    'paletteChannels', 'dyePalette', 'channels', 'overrides',
    'skinToneHex', 'skinColorHex', 'hairColorHex', 'eyebrowColorHex', 'beardColorHex',
    'eyeIrisHex', 'eyeColorHex', 'scleraHex', 'markColorHex', 'tattooHex', 'scarHex',
    ...PALETTE_CHANNEL_NAMES,
  ];
  for (const k of paletteKeys) {
    if (hasOwn(patch, k)) palettePatch[k] = patch[k];
  }
  if (hasOwn(patch, 'palette') && patch.palette && typeof patch.palette === 'object') {
    const pCheck = inspectSafePlainObject(patch.palette);
    if (!pCheck.ok) {
      return Object.freeze({ ok: false, code: 'INVALID_PALETTE_PATCH', reason: pCheck.reason });
    }
    palettePatch.channels = patch.palette;
  }

  const probePalette = handle.palette.clone(handle.actorId);
  const palRes = probePalette.patch(palettePatch, { strict: options.strict !== false });
  probePalette.dispose();
  if (!palRes.ok) {
    return Object.freeze({ ok: false, code: palRes.code, reason: palRes.reason });
  }

  // 3. Re-validate currently equipped garments against the updated body cage if body/race changed
  const nextBodyCage = buildBodyCage(recipeCheck.recipe.bodyProfile);
  const nextEquipped = new Map();
  for (const [eid, rec] of handle._equippedById) {
    const others = [...handle._equippedById.values()]
      .filter((o) => o.itemId !== eid)
      .map((o) => o.descriptor);
    const reFit = validateCharacterGarmentFit(rec.descriptor, nextBodyCage, others, {
      allowSlotReplacement: true,
      strictProtectedZones: true,
    });
    if (!reFit.ok) {
      return Object.freeze({
        ok: false,
        code: reFit.code || 'GARMENT_FIT_FAILED',
        reason: reFit.violations[0]?.message || 'Equipped garment incompatible with patched body',
        fitReport: reFit,
      });
    }
    nextEquipped.set(eid, { ...rec, fitReport: reFit });
  }

  // 4. Commit atomically
  handle.palette.patch(palettePatch, { strict: options.strict !== false });
  const snap = handle.palette.snapshot();
  // Keep recipe hex fields synchronized with resolved palette channels
  const syncedRecipe = deepFreeze({
    ...recipeCheck.recipe,
    skinToneHex: snap.channels.skin_living,
    hairColorHex: snap.channels.hair,
    eyebrowColorHex: snap.channels.eyebrow,
    beardColorHex: snap.channels.beard,
    eyeIrisHex: snap.channels.eye_iris,
  });

  handle._recipe = syncedRecipe;
  handle._equippedById = nextEquipped;
  handle.revision += 1;
  rebuildCharacterVisuals(handle);

  return Object.freeze({
    ok: true,
    revision: handle.revision,
    recipe: handle.recipe,
    palette: handle.palette.snapshot(),
    bodyProfile: handle.bodyProfile,
    hairCoexistence: handle.hairCoexistence,
  });
}

/**
 * Equips a single garment, outfit preset, or array of garments onto `handle`.
 * Fail-closed: rejects unknown/missing garment IDs, protected-zone masking attempts,
 * or concentric layer collisions without mutating `handle`.
 */
export function equipCharacterGarment(handle, garmentIdOrSpec, options = {}) {
  if (!handle || handle.disposed) {
    return Object.freeze({ ok: false, code: 'DISPOSED', reason: 'character_disposed' });
  }
  const opts = options && typeof options === 'object' ? options : {};
  const catalog = opts.catalog || handle._catalog;

  // Support outfit preset IDs (e.g. 'steppe_deel_a', 'steppe_falconer_b') or single/array garment IDs
  const expanded = expandLoadoutSpec(garmentIdOrSpec, catalog);
  if (!expanded.ok) {
    return Object.freeze({
      ok: false,
      code: expanded.code,
      reason: expanded.reason,
      garmentId: expanded.garmentId || null,
    });
  }

  if (expanded.items.length === 0 && expanded.outfitId !== 'bare' && expanded.outfitId !== 'base_body') {
    return Object.freeze({
      ok: false,
      code: 'UNKNOWN_GARMENT_ID',
      reason: 'No valid garment specified to equip',
    });
  }

  // Stage changes on copies so failure leaves handle 100% untouched
  const stagedEquipped = opts.replaceAll || expanded.outfitId
    ? new Map()
    : new Map(handle._equippedById);
  const stagedMask = createPureBodyMaskRefCounter();
  for (const rec of stagedEquipped.values()) {
    stagedMask.acquire(rec.itemId, rec.fitReport.effectiveCoverageMask, { strict: true });
  }

  const replacedItemIds = [];
  const equippedItemIds = [];
  const fitReports = {};

  for (const desc of expanded.items) {
    const existingList = [...stagedEquipped.values()].map((r) => r.descriptor);
    const fitReport = validateCharacterGarmentFit(desc, handle.bodyCage, existingList, {
      allowSlotReplacement: opts.allowSlotReplacement !== false,
      strictProtectedZones: opts.strictProtectedZones !== false,
    });
    if (!fitReport.ok) {
      return Object.freeze({
        ok: false,
        code: fitReport.code || 'GARMENT_FIT_FAILED',
        reason: fitReport.violations[0]?.message || `Garment '${desc.id}' failed fit validation`,
        garmentId: desc.id,
        fitReport,
      });
    }

    for (const rid of fitReport.replacedItemIds) {
      if (stagedEquipped.has(rid)) {
        stagedEquipped.delete(rid);
        stagedMask.release(rid);
        replacedItemIds.push(rid);
      }
    }

    const maskRes = stagedMask.acquire(fitReport.garmentId, fitReport.effectiveCoverageMask, { strict: true });
    if (!maskRes.ok) {
      return Object.freeze({
        ok: false,
        code: maskRes.code,
        reason: `Protected bodyMask violation on '${desc.id}'`,
        garmentId: desc.id,
        blockedProtectedRegions: maskRes.blockedProtectedRegions,
      });
    }

    stagedEquipped.set(fitReport.garmentId, {
      itemId: fitReport.garmentId,
      hostSlot: fitReport.hostSlot,
      mountSlots: [...fitReport.mountSlots],
      exclusiveGroups: [...fitReport.exclusiveGroups],
      layer: fitReport.layer,
      layerToken: fitReport.layerToken,
      shellOffsetMeters: fitReport.shellOffsetMeters,
      descriptor: desc,
      fitReport,
      dyeOverride: opts.dyePalette ? { ...opts.dyePalette } : null,
    });
    equippedItemIds.push(fitReport.garmentId);
    fitReports[fitReport.garmentId] = fitReport;
  }

  // Optional paletteSetId or dyePalette update when switching full outfits
  if (opts.paletteSetId || opts.dyePalette || (expanded.outfitId && expanded.paletteSetId && opts.applyOutfitPalette)) {
    const palRes = handle.palette.patch({
      ...(opts.paletteSetId ? { paletteSetId: opts.paletteSetId } : expanded.paletteSetId && opts.applyOutfitPalette ? { paletteSetId: expanded.paletteSetId } : {}),
      ...(opts.dyePalette ? { dyePalette: opts.dyePalette } : {}),
    });
    if (!palRes.ok) {
      return Object.freeze({ ok: false, code: palRes.code, reason: palRes.reason });
    }
  }

  // Commit staged state atomically (NEVER mutates handle._recipe.hairstyleId!)
  handle._equippedById = stagedEquipped;
  handle._bodyMaskCounter = stagedMask;
  if (expanded.outfitId) handle._outfitId = expanded.outfitId;
  if (opts.headwearMode !== undefined) handle._headwearMode = opts.headwearMode;
  handle.revision += 1;
  rebuildCharacterVisuals(handle);

  return Object.freeze({
    ok: true,
    revision: handle.revision,
    equippedItemIds: Object.freeze(equippedItemIds),
    replacedItemIds: Object.freeze([...new Set(replacedItemIds)]),
    fitReports: Object.freeze(fitReports),
    bodyMask: handle.bodyMask,
    hairCoexistence: handle.hairCoexistence,
    loadout: handle.loadout,
  });
}

/**
 * Unequips one or more garments by `itemId`, any of the 30 canonical `mountSlots`,
 * `hostSlot`, or `'*'` / `'all'`, restoring refcounted `bodyMask` and saved hairstyle
 * (`hair.default`) with zero leftover scene nodes.
 */
export function unequipCharacterGarment(handle, slotOrItemId) {
  if (!handle || handle.disposed) {
    return Object.freeze({ ok: false, code: 'DISPOSED', reason: 'character_disposed' });
  }
  const target = String(slotOrItemId || '').trim();
  if (!target) {
    return Object.freeze({ ok: false, code: 'INVALID_TARGET', reason: 'slotOrItemId must be non-empty' });
  }

  const toRemove = [];
  if (target === '*' || target.toLowerCase() === 'all') {
    for (const eid of handle._equippedById.keys()) toRemove.push(eid);
  } else if (handle._equippedById.has(target)) {
    toRemove.push(target);
  } else {
    // Also check Steppe cultural alias resolution
    const aliasId = resolveDeelPieceId(target) || resolveFalconerPieceId(target);
    if (aliasId && handle._equippedById.has(aliasId)) {
      toRemove.push(aliasId);
    } else {
      for (const [eid, rec] of handle._equippedById) {
        if (rec.mountSlots.includes(target) || rec.hostSlot === target) {
          toRemove.push(eid);
        }
      }
    }
  }

  if (toRemove.length === 0) {
    return Object.freeze({
      ok: false,
      code: 'NOT_EQUIPPED',
      reason: `No equipped garment matches '${target}'`,
      target,
    });
  }

  const restoredRegions = [];
  for (const eid of toRemove) {
    handle._equippedById.delete(eid);
    const rel = handle._bodyMaskCounter.release(eid);
    for (const reg of rel.restoredRegions) restoredRegions.push(reg);
  }

  if (handle._equippedById.size === 0) {
    handle._outfitId = null;
  }

  handle.revision += 1;
  rebuildCharacterVisuals(handle);

  // Confirm 0 leftover scene nodes for removed items
  const removedSet = new Set(toRemove);
  let leftoverNodes = 0;
  handle.sceneRoot.traverse((node) => {
    if (node.userData && removedSet.has(node.userData.itemId)) {
      leftoverNodes += 1;
    }
  });

  return Object.freeze({
    ok: true,
    revision: handle.revision,
    removedItemIds: Object.freeze(toRemove),
    restoredRegions: Object.freeze([...new Set(restoredRegions)]),
    bodyMask: handle.bodyMask,
    hairCoexistence: handle.hairCoexistence,
    loadout: handle.loadout,
    leftoverNodes,
  });
}

/**
 * Atomically disposes a modular character handle, releasing all owned scene nodes,
 * voxel buffers, materials, palette state, and listener references (`leakedNodes === 0`).
 * Idempotent on repeated calls.
 */
export function disposeCharacter(handle) {
  if (!handle || typeof handle !== 'object') {
    return Object.freeze({ ok: false, code: 'INVALID_HANDLE', disposed: false, leakedNodes: 0 });
  }
  if (handle.disposed) {
    return Object.freeze({
      ok: true,
      handleId: handle.handleId,
      actorId: handle.actorId,
      disposed: true,
      alreadyDisposed: true,
      leakedNodes: 0,
      releasedBuffers: 0,
      releasedMaterials: 0,
      releasedListeners: 0,
    });
  }

  handle.disposed = true;
  const parentScene = handle._parentScene || handle.sceneRoot?.parent || null;

  // Release listener callbacks
  let releasedListeners = 0;
  for (const cleanup of handle._listeners || []) {
    try {
      cleanup();
    } catch {
      // ignore
    }
    releasedListeners += 1;
  }
  handle._listeners?.clear();

  // Release owned materials
  let releasedMaterials = 0;
  for (const mat of handle._ownedMaterials || []) {
    mat?.dispose?.();
    releasedMaterials += 1;
  }
  handle._ownedMaterials?.clear();

  // Release owned buffers
  const releasedBuffers = handle._ownedBuffers ? handle._ownedBuffers.size : 0;
  handle._ownedBuffers?.clear();

  // Dispose every wearable node & region node & detach sceneRoot from parent scene
  for (const wNode of handle._wearableNodesById?.values() || []) {
    wNode.dispose();
  }
  handle._wearableNodesById?.clear();
  handle._wearableNodesByMountSlot?.clear();
  for (const rNode of handle._regionNodes?.values() || []) {
    rNode.dispose();
  }
  handle._regionNodes?.clear();
  handle._equippedById?.clear();
  handle._bodyMaskCounter?.clear();

  if (handle.sceneRoot) {
    handle.sceneRoot.dispose();
  }
  handle._parentScene = null;
  handle.palette?.dispose?.();
  handle.assetHandle?.dispose?.();

  // Clear heavy voxel grid memory references
  handle.grid = null;
  handle.assetHandle = null;
  handle.meshHandles = Object.freeze({
    root: null,
    body: null,
    head: null,
    wearables: null,
    regions: Object.freeze({}),
    byItemId: Object.freeze({}),
    byMountSlot: Object.freeze({}),
    buffers: Object.freeze([]),
  });

  // Verify 0 leftover nodes owned by this handle remain inside parentScene or sceneRoot
  let leakedNodes = 0;
  if (handle.sceneRoot && handle.sceneRoot.children.length > 0) {
    leakedNodes += handle.sceneRoot.children.length;
  }
  if (parentScene && typeof parentScene.traverse === 'function') {
    parentScene.traverse((node) => {
      if (node === parentScene) return;
      if (node === handle.sceneRoot || node.userData?.handleId === handle.handleId || node.userData?.ownerHandleId === handle.handleId) {
        leakedNodes += 1;
      }
    });
  }

  return Object.freeze({
    ok: true,
    handleId: handle.handleId,
    actorId: handle.actorId,
    disposed: true,
    alreadyDisposed: false,
    leakedNodes,
    releasedBuffers,
    releasedMaterials,
    releasedListeners,
  });
}

export {
  AppearancePalette,
  BEARD_IDS,
  BLINK_STATES,
  BODY_BUILD_IDS,
  CANONICAL_BODY_REGION_IDS,
  DEFAULT_FACE_STYLE,
  EAR_HORN_ATTACHMENT_IDS,
  EXPRESSIONS_17_ORDER,
  EYEBROW_IDS,
  EYE_PUPIL_STYLES,
  EYE_SHAPE_IDS,
  FACE_ACCESSORY_IDS,
  FACE_PRESET_IDS,
  FACE_STYLE_IDS,
  HAIR_RENDER_VARIANTS,
  HAIRSTYLE_IDS,
  MOUTH_STYLE_IDS,
  NOSE_STYLE_IDS,
  PALETTE_CHANNEL_NAMES,
  PLAYABLE_RACE_IDS,
  PROTECTED_BODY_REGIONS,
  REV_C3_EYE_SPEC,
  RIG_VERSION,
  STEPPE_DEEL_OUTFIT_ID,
  STEPPE_FALCONER_OUTFIT_ID,
  STEPPE_NOMAD_RACE_ID,
  TATTOO_SCAR_IDS,
  VOXEL_SIZE_METERS,
  createAppearancePalette,
  resolveFaceStyle,
};

export default Object.freeze({
  schemaVersion: CHARACTER_ASSEMBLER_SCHEMA_VERSION,
  buildCharacter,
  patchCharacterAppearance,
  equipCharacterGarment,
  unequipCharacterGarment,
  disposeCharacter,
  createDefaultCharacterCatalog,
  createPureBodyMaskRefCounter,
  createStudioSceneNode,
  countLiveSceneNodes,
  resolveCharacterGarmentDescriptor,
  validateCharacterGarmentFit,
});
