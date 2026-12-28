/**
 * @file src/content/packs/pets/index.js
 * Track C Subagent C5-05 Asset Pack: `pack_c2_pets_companions`
 * 20 Multi-Breed, Multi-Coat Micro-Voxel Companion Pets (12 C2 baseline + 8 C5
 * high-frequency common companions) inheriting from `TameablePetArchetypeBase`.
 *
 * Strict compliance:
 * - Plain natural animal naming verified on all 20 entries via validatePlainNaturalFaunaName().
 * - Rich anatomical & wearable micro-voxel details (>= 6 distinct color gradations per pet):
 *   articulated paw/hoof joints, 3D outer & inner ear pinnae, moist noses, dual-tone eye
 *   catchlights, layered coat markings/tail plumage, leather collars, brass bells,
 *   miniature saddlebags, acorn pouches, and message scroll cases.
 * - Covers all 4 PET_FIELD_SPECIALTIES and all 4 follow gaits.
 * - Zero raw numeric affinity leaks: surfaces exclusively wary_sniff, curious_tilt,
 *   loyal_trot, and belly_roll_trust posture tags (exposesRawAffinityNumber === false).
 * - Grounded feet/bottom-center pivot at y = 0, bounds.min.y = 0, stepped greedy
 *   micro-voxel geometry within pet budget (<= 110 primitives, <= 5400 vertices, <= 2 draw calls).
 */

import {
  TameablePetArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../registry/PolymorphicBaseClasses.js';
import {
  PetMicroVoxelGrid,
  SHARED_PET_MATERIAL_KEYS,
  enhancePetOrganicAnatomyV2,
  greedyMeshPetVoxelGrid,
  hashPetCoatCell,
  pruneFloatingPetVoxels,
} from './petVoxelMesher.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  PET_COMPANION_SPECS,
} from './petSpecs.js';
import { upgradePetCompanionEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_royal_homing_dove.js';
import * as _p2Mod1 from './b6_p2_steppe_redtail_falcon.js';
import * as _p2Mod2 from './b6_p2_carrier_homing_pigeon.js';
import * as _p2Mod3 from './b6_p2_perch_crested_parakeet.js';
import * as _p3Mod0 from './p3f_border_shepherd_dog.js';
import * as _p3Mod1 from './p3f_calico_mouser_cat.js';
import * as _p3Mod2 from './p3f_copperanvil_mine_badger.js';
import * as _p3Mod3 from './p3f_emeraldbough_white_ferret.js';
import * as _p3Mod4 from './p3f_frost_husky_sled_dog.js';
import * as _p3Mod5 from './p3f_golden_retriever_hound.js';
import * as _p3Mod6 from './p3f_harbor_river_otter.js';
import * as _p3Mod7 from './p3f_mistfen_mossback_terrapin.js';
import * as _p3Mod8 from './p3f_orange_tabby_hearth_cat.js';
import * as _p3Mod9 from './p3f_pack_companion_burro.js';
import * as _p3Mod10 from './p3f_acorn_striped_chipmunk.js';
import * as _p3Mod11 from './p3f_clover_lop_rabbit.js';
import * as _p3Mod12 from './p3f_courtyard_yellow_hound.js';
import * as _p3Mod13 from './p3f_hearth_ginger_cat.js';
import * as _p3Mod14 from './p3f_pack_grey_donkey.js';
import * as _p3Mod15 from './p3f_pasture_sheepdog.js';

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

function makeIdentityQuat() {
  return Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
}

function makeUnitScale() {
  return Object.freeze({ x: 1, y: 1, z: 1 });
}

function makeSocketTransform(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: round3(x), y: round3(y), z: round3(z) }),
    rotation: makeIdentityQuat(),
    scale: makeUnitScale(),
    inheritScale: false,
  });
}

function createTameablePetInstance(spec) {
  return new TameablePetArchetypeBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    petSpeciesKey: spec.id,
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    bodySizeM: spec.bodySizeM,
    voxelSize: spec.voxelSizeMeters,
    habitatMedium: spec.habitatMedium,
    dietType: spec.dietType,
    favoriteBaits: spec.favoriteBaits.map((b) => ({ ...b })),
    dislikedBaitIds: [...spec.dislikedBaitIds],
    followGaitSpec: { ...spec.followGaitSpec },
    fieldSpecialtySpec: { ...spec.fieldSpecialtySpec },
    homePremisesBehaviorSpec: { ...spec.homePremisesBehaviorSpec },
  });
}

function selectCoatPalette(spec, variantSeed) {
  const idx = ((Math.abs(Math.trunc(variantSeed)) % spec.coatPalettes.length) + spec.coatPalettes.length) % spec.coatPalettes.length;
  return { paletteIndex: idx, palette: spec.coatPalettes[idx] };
}

function sculptCanineHound(vol, spec, pal, seed) {
  const isBicolorOrSable =
    spec.coatPattern === 'border_bicolor' ||
    spec.coatPattern === 'husky_masked' ||
    spec.coatPattern === 'sable_collie_mane';

  // Articulated paws grounded at vy = 0, wrist/hock joints at vy = 2, and upper limbs
  for (const lz of [5, 13]) {
    const pawCol = isBicolorOrSable ? pal.secondary : pal.accent;
    vol.mirroredBox(4, 0, lz, 4, 0, lz + 1, pawCol, 0);
    vol.mirroredBox(4, 1, lz, 4, 4, lz, pal.primary, 0);
    vol.mirroredSet(4, 2, lz, pal.accent, 0);
  }

  // Torso with breed-specific dorsal saddle, chest ruff, and underbelly shading
  vol.box(4, 4, 5, 10, 8, 14, (vx, vy, vz) => {
    if (vy === 4 && vx >= 5 && vx <= 9) return pal.secondary;
    if (spec.coatPattern === 'border_bicolor') {
      if (vz >= 12 && (vy <= 7 || vx === 7)) return pal.secondary;
      const patch = hashPetCoatCell(vx >> 1, vy >> 1, vz >> 1, seed);
      if ((seed & 1) === 1 && (patch % 7) === 0) return pal.accent;
      return vy === 8 ? pal.accent : pal.primary;
    }
    if (spec.coatPattern === 'sable_collie_mane') {
      if (vz >= 11 && vy <= 7) return pal.secondary;
      if (vy === 8 && vx >= 5 && vx <= 9) return pal.accent;
      return pal.primary;
    }
    if (spec.coatPattern === 'husky_masked') {
      if (vy <= 5 && (vx === 4 || vx === 10 || vx >= 6 && vx <= 8)) return pal.secondary;
      return vy >= 7 ? pal.accent : pal.primary;
    }
    if (spec.coatPattern === 'courtyard_ochre_hound') {
      if (vy <= 5 && vx >= 5 && vx <= 9) return pal.secondary;
      if (vy === 8 && vx >= 6 && vx <= 8) return pal.accent;
      return pal.primary;
    }
    // golden_feathered
    const h = hashPetCoatCell(vx, vy, vz, seed);
    if (vy <= 5 && vz >= 11) return pal.secondary;
    return (h % 5 === 0 || vy === 8) ? pal.accent : pal.primary;
  }, 0);

  // Fluffy chest mane ruff on collie/retriever
  if (spec.coatPattern === 'sable_collie_mane' || spec.coatPattern === 'golden_feathered') {
    vol.box(5, 4, 14, 9, 6, 15, pal.secondary, 0);
  }

  // Leather/woven collar and hanging brass bell/medal (material bucket 1)
  vol.box(4, 6, 13, 10, 8, 14, pal.gear, 1);
  vol.box(7, 5, 14, 7, 6, 15, pal.hardware, 1);

  // Neck and sculpted cranium
  vol.box(5, 8, 13, 9, 11, 16, (vx, vy, vz) => {
    if ((spec.coatPattern === 'border_bicolor' || spec.coatPattern === 'sable_collie_mane') && vx === 7) {
      return pal.secondary;
    }
    if (spec.coatPattern === 'husky_masked' && vy <= 10 && (vx === 6 || vx === 8) && vz === 16) {
      return pal.secondary;
    }
    return pal.primary;
  }, 0);

  // Stepped muzzle and moist nose tip
  vol.box(6, 8, 17, 8, 9, 18, pal.secondary, 0);
  vol.set(7, 9, 18, pal.nose, 0);

  // Dual-tone eyes with catchlights
  vol.mirroredSet(5, 10, 16, pal.eye, 0);
  vol.mirroredSet(5, 10, 15, pal.eyeHighlight, 0);

  // 3D outer & inner ear pinnae by breed
  if (spec.coatPattern === 'husky_masked' || spec.coatPattern === 'courtyard_ochre_hound') {
    vol.mirroredBox(5, 12, 14, 5, 13, 15, pal.accent, 0);
    vol.mirroredSet(5, 12, 15, pal.innerEar, 0);
  } else if (spec.coatPattern === 'border_bicolor' || spec.coatPattern === 'sable_collie_mane') {
    vol.mirroredBox(4, 10, 14, 5, 12, 15, pal.primary, 0);
    vol.mirroredSet(4, 11, 15, pal.innerEar, 0);
  } else {
    vol.mirroredBox(4, 8, 14, 4, 11, 15, pal.accent, 0);
    vol.mirroredSet(4, 9, 15, pal.innerEar, 0);
  }

  // Multi-tier breed tail
  if (spec.coatPattern === 'husky_masked' || spec.coatPattern === 'courtyard_ochre_hound') {
    vol.box(7, 7, 3, 7, 10, 4, pal.primary, 0);
    vol.box(7, 10, 4, 7, 11, 6, pal.secondary, 0);
  } else {
    vol.box(6, 7, 3, 8, 8, 4, pal.primary, 0);
    vol.box(6, 6, 1, 8, 7, 3, isBicolorOrSable ? pal.secondary : pal.accent, 0);
  }
}

function sculptFelineCat(vol, spec, pal, seed) {
  // Four dainty grounded paws at vy = 0 with wrist joints and white mittens
  for (const lz of [5, 12]) {
    vol.mirroredBox(4, 0, lz, 4, 0, lz + 1, pal.secondary, 0);
    vol.mirroredBox(4, 1, lz, 4, 3, lz, pal.primary, 0);
    vol.mirroredSet(4, 2, lz, pal.accent, 0);
  }

  // Supple feline torso with calico patches, tabby tiger stripes, or ginger bicolor bib
  vol.box(4, 3, 5, 9, 6, 13, (vx, vy, vz) => {
    if (spec.coatPattern === 'calico_patched') {
      if (vy === 3) return pal.primary;
      const cellH = hashPetCoatCell(vx >> 1, vy >> 1, (vz + seed) >> 1, seed + 17) % 10;
      if (cellH < 3) return pal.secondary;
      if (cellH < 6) return pal.accent;
      return pal.primary;
    }
    if (spec.coatPattern === 'ginger_marmalade_bicolor') {
      if (vy === 3 || (vz >= 11 && vy <= 5 && vx >= 5 && vx <= 8)) return pal.secondary;
      if (vy === 6 && ((vz + seed) % 2 === 0)) return pal.accent;
      return pal.primary;
    }
    // orange_tabby_striped
    if (vy === 3 && vx >= 5 && vx <= 8) return pal.secondary;
    if (((vz + seed) % 2) === 0 && vy >= 5) return pal.accent;
    return pal.primary;
  }, 0);

  // Leather collar with hanging brass bell (material bucket 1)
  vol.box(4, 5, 12, 9, 6, 13, pal.gear, 1);
  vol.box(6, 4, 13, 7, 4, 14, pal.hardware, 1);

  // Rounded stepped feline head
  vol.box(4, 6, 12, 9, 9, 15, (vx, vy, vz) => {
    if (spec.coatPattern === 'calico_patched') {
      if (vx <= 6 && vy >= 8) return pal.secondary;
      if (vx >= 7 && vy >= 8 && vz <= 14) return pal.accent;
      return pal.primary;
    }
    if (vy === 9 && (vx === 6 || vx === 7)) return pal.accent;
    return pal.primary;
  }, 0);

  // Plump whisker pads, pink moist nose, dual-tone eyes, and 3D outer/inner pointed ears
  vol.box(5, 6, 16, 8, 7, 16, pal.secondary, 0);
  vol.box(6, 7, 16, 7, 7, 16, pal.nose, 0);
  vol.mirroredSet(4, 8, 15, pal.eye, 0);
  vol.mirroredSet(4, 8, 14, pal.eyeHighlight, 0);

  vol.mirroredBox(4, 10, 13, 5, 11, 14, spec.coatPattern === 'calico_patched' ? pal.secondary : pal.accent, 0);
  vol.mirroredSet(4, 10, 14, pal.innerEar, 0);

  // 3-segment upright S-curved cat tail with contrasting tip
  vol.box(6, 6, 4, 7, 8, 5, pal.primary, 0);
  vol.box(6, 8, 3, 7, 10, 4, pal.accent, 0);
  vol.box(6, 10, 4, 7, 11, 5, pal.secondary, 0);
}

function sculptMustelidLow(vol, spec, pal, seed) {
  const isBadger = spec.coatPattern === 'badger_striped';
  const isFerret = spec.coatPattern === 'ferret_ermine';
  const xL = isBadger ? 3 : 4;
  const xR = isBadger ? 10 : 9;

  // Short sturdy clawed/webbed paws on ground plane vy = 0
  for (const lz of [6, 13]) {
    vol.mirroredBox(xL, 0, lz, xL + 1, 0, lz + 1, isBadger ? pal.accent : pal.nose, 0);
    vol.mirroredBox(xL, 1, lz, xL + 1, 2, lz, pal.primary, 0);
  }

  // Low-slung or arched torso connected directly to legs
  vol.box(xL, 2, 5, xR, 5, 14, (vx, vy, vz) => {
    if (isBadger) {
      if (vy === 2) return pal.accent;
      return ((hashPetCoatCell(vx, vy, vz, seed) & 3) === 0) ? pal.secondary : pal.primary;
    }
    if (isFerret) {
      if (vy === 2 && vx >= 5 && vx <= 8) return pal.secondary;
      return pal.primary;
    }
    // otter_sleek
    if (vy === 2 && vx >= 5 && vx <= 8) return pal.secondary;
    return vy === 5 ? pal.accent : pal.primary;
  }, 0);

  if (isFerret) {
    vol.box(4, 6, 8, 9, 6, 11, pal.primary, 0);
  }

  // Harness / collar & brass bell charm (material bucket 1)
  vol.box(xL, 3, 13, xR, 5, 14, pal.gear, 1);
  vol.box(6, 2, 14, 7, 3, 15, pal.hardware, 1);

  // Head & iconic facial markings
  vol.box(4, 3, 14, 9, 6, 17, (vx, vy) => {
    if (isBadger) {
      if (vx === 6 || vx === 7 || vx === 4 || vx === 9) return vy >= 4 ? pal.secondary : pal.accent;
      return pal.accent;
    }
    if (isFerret && (seed % 3) !== 0 && vy === 5 && (vx === 5 || vx === 8)) {
      return pal.accent;
    }
    return vy === 3 ? pal.secondary : pal.primary;
  }, 0);

  // Snout, moist nose, dual-tone eyes, and 3D outer/inner rounded ears
  vol.box(5, 3, 18, 8, 4, 18, isBadger ? pal.secondary : pal.secondary, 0);
  vol.box(6, 4, 18, 7, 4, 18, pal.nose, 0);
  vol.mirroredSet(4, 5, 17, pal.eye, 0);
  vol.mirroredSet(4, 5, 16, pal.eyeHighlight, 0);
  vol.mirroredBox(4, 7, 15, 4, 7, 16, pal.primary, 0);
  vol.mirroredSet(4, 7, 16, pal.innerEar, 0);

  // Species-specific multi-tier tail
  if (isBadger) {
    vol.box(5, 3, 3, 8, 4, 4, pal.primary, 0);
    vol.box(6, 3, 2, 7, 4, 3, pal.secondary, 0);
  } else if (isFerret) {
    vol.box(6, 3, 3, 7, 4, 4, pal.primary, 0);
    vol.box(6, 4, 1, 7, 5, 3, pal.accent, 0);
  } else {
    vol.box(5, 2, 3, 8, 4, 4, pal.primary, 0);
    vol.box(6, 1, 1, 7, 2, 3, pal.accent, 0);
  }
}

function sculptAvianBird(vol, spec, pal, seed) {
  const isFalcon = spec.coatPattern === 'falcon_redtail';
  const isCarrier = spec.coatPattern === 'carrier_slate_pigeon' || spec.coatPattern === 'dove_wingbar';

  // Grounded 3-toe talons on vy = 0 + leather jesses & brass ankle band (material bucket 1)
  vol.mirroredBox(5, 0, 7, 5, 0, 10, pal.nose, 0);
  vol.mirroredBox(5, 1, 8, 5, 3, 9, pal.nose, 0);
  vol.set(5, 1, 9, pal.gear, 1);
  vol.set(8, 1, 9, pal.hardware, 1);

  // Plump avian breast, iridescent neck sheen, and mantle
  vol.box(4, 3, 6, 9, 7, 12, (vx, vy, vz) => {
    if (isFalcon && vz >= 10 && vy <= 6) {
      return ((vy + vx + seed) & 1) === 0 ? pal.secondary : pal.primary;
    }
    if (isCarrier && vz >= 10 && vy >= 6) return pal.innerEar;
    if (!isFalcon && vz >= 10 && vy <= 5) return pal.secondary;
    return pal.primary;
  }, 0);

  // Layered folded wings with covert wingbars and dark primary tips
  vol.mirroredBox(3, 4, 5, 3, 7, 11, (_vx, vy, vz) => {
    if (!isFalcon && (vz === 7 || vz === 9)) return pal.accent;
    if (vy === 4 || vz === 5) return pal.accent;
    return pal.primary;
  }, 0);

  // Leather harness strap & miniature brass scroll message case (for carrier pigeon/dove) or falconry collar
  vol.box(4, 7, 10, 9, 7, 12, pal.gear, 1);
  if (isCarrier) {
    vol.box(5, 8, 7, 8, 8, 9, pal.gear, 1);
    vol.box(6, 9, 7, 7, 9, 9, pal.hardware, 1);
  } else {
    vol.set(6, 6, 12, pal.hardware, 1);
  }

  // Head, crown, dual-tone keen eyes, and stepped beak
  vol.box(5, 8, 10, 8, 10, 13, pal.primary, 0);
  vol.box(5, 11, 11, 8, 11, 12, isFalcon ? pal.innerEar : pal.secondary, 0);
  vol.mirroredSet(5, 9, 12, pal.eye, 0);
  vol.mirroredSet(5, 9, 11, pal.eyeHighlight, 0);

  if (isFalcon) {
    vol.box(6, 9, 14, 7, 9, 14, pal.nose, 0);
    vol.box(6, 8, 14, 7, 8, 15, pal.accent, 0);
    vol.box(6, 7, 15, 7, 7, 15, pal.accent, 0);
  } else {
    vol.box(6, 9, 14, 7, 9, 14, pal.secondary, 0);
    vol.box(6, 8, 14, 7, 8, 15, pal.nose, 0);
  }

  // Graduated 2-tier tail feathers
  vol.box(5, 3, 4, 8, 4, 6, isFalcon ? pal.accent : pal.primary, 0);
  vol.box(4, 2, 1, 9, 3, 4, isFalcon ? pal.accent : pal.accent, 0);
  vol.box(5, 2, 0, 8, 2, 1, pal.secondary, 0);
}

function sculptShelledTerrapin(vol, _spec, pal, seed) {
  // Four sturdy clawed terrapin feet resting on vy = 0
  for (const fz of [5, 11]) {
    vol.mirroredBox(3, 0, fz, 4, 1, fz + 1, pal.nose, 0);
    vol.mirroredSet(3, 0, fz + 1, pal.secondary, 0);
  }

  // Plastron lower shell bridging all four legs
  vol.box(4, 1, 5, 10, 2, 12, pal.secondary, 0);

  // Multi-tiered domed mossy scute carapace
  vol.box(3, 2, 4, 11, 3, 13, pal.primary, 0);
  vol.box(4, 4, 5, 10, 5, 12, (vx, vy, vz) => {
    const h = hashPetCoatCell(vx, vy, vz, seed);
    if (h % 4 === 0) return pal.innerEar;
    return (h % 3 === 0) ? pal.accent : pal.primary;
  }, 0);
  vol.box(5, 6, 6, 9, 6, 11, pal.accent, 0);

  // Braided cord & brass warning bell on marginal scute (material bucket 1)
  vol.box(4, 3, 12, 10, 3, 13, pal.gear, 1);
  vol.box(11, 2, 12, 11, 3, 12, pal.hardware, 1);

  // Protruding terrapin neck, head, dual-tone eyes, beak ridge, and tail
  vol.box(6, 2, 13, 8, 4, 16, pal.nose, 0);
  vol.set(7, 3, 16, pal.secondary, 0);
  vol.mirroredSet(6, 4, 16, pal.eye, 0);
  vol.mirroredSet(6, 4, 15, pal.eyeHighlight, 0);
  vol.box(6, 2, 2, 8, 2, 4, pal.nose, 0);
}

function sculptPackBurro(vol, _spec, pal, seed) {
  // Four dark hooves grounded at vy = 0, fetlock joints at vy = 2, and sturdy legs
  for (const lz of [6, 14]) {
    vol.mirroredBox(5, 0, lz, 5, 0, lz + 1, pal.accent, 0);
    vol.mirroredBox(5, 1, lz, 5, 4, lz, pal.primary, 0);
    vol.mirroredSet(5, 2, lz, pal.accent, 0);
  }

  // Stocky donkey barrel with dorsal stripe, shoulder cross-stripe, and cream underbelly
  vol.box(5, 5, 5, 10, 9, 15, (vx, vy, vz) => {
    if (vy === 5 && vx >= 6 && vx <= 9) return pal.secondary;
    if (vy === 9 && (vx === 7 || vx === 8)) return pal.accent;
    if (vz === 12 && vy >= 7) return pal.accent;
    if ((seed & 1) === 1 && (hashPetCoatCell(vx >> 1, vy, vz >> 1, seed) % 9) === 0) {
      return pal.secondary;
    }
    return pal.primary;
  }, 0);

  // Leather cinch saddle blanket, twin side leather saddlebags, brass buckles & collar bell (bucket 1)
  vol.box(5, 9, 8, 10, 10, 12, pal.gear, 1);
  vol.mirroredBox(3, 6, 8, 4, 9, 12, pal.gear, 1);
  vol.mirroredBox(3, 7, 10, 3, 8, 10, pal.hardware, 1);
  vol.box(6, 8, 14, 9, 9, 15, pal.gear, 1);
  vol.box(7, 7, 15, 8, 7, 16, pal.hardware, 1);

  // Upright neck, stiff dark mane ridge, sculpted head, cream muzzle, and moist nostrils
  vol.box(6, 9, 14, 9, 12, 17, pal.primary, 0);
  vol.box(7, 10, 13, 8, 13, 14, pal.accent, 0);
  vol.box(6, 10, 17, 9, 12, 19, pal.primary, 0);
  vol.box(6, 9, 19, 9, 10, 20, pal.secondary, 0);
  vol.mirroredSet(6, 10, 20, pal.nose, 0);

  // Dual-tone eyes with catchlights
  vol.mirroredSet(6, 11, 18, pal.eye, 0);
  vol.mirroredSet(6, 11, 17, pal.eyeHighlight, 0);

  // Iconic tall 3D upright donkey ears with inner ear pinnae
  vol.mirroredBox(6, 13, 15, 6, 16, 16, pal.primary, 0);
  vol.mirroredBox(6, 14, 16, 6, 15, 16, pal.innerEar, 0);
  vol.mirroredSet(6, 16, 15, pal.accent, 0);

  // Tufted switch donkey tail
  vol.box(7, 7, 3, 8, 8, 4, pal.primary, 0);
  vol.box(7, 5, 2, 8, 7, 3, pal.accent, 0);
}

function sculptLopRabbit(vol, _spec, pal, seed) {
  // Long grounded hind hopping paws (vz = 3..6) and dainty forepaws (vz = 10..11) at vy = 0
  vol.mirroredBox(4, 0, 3, 5, 1, 6, pal.secondary, 0);
  vol.mirroredBox(5, 0, 10, 5, 1, 11, pal.secondary, 0);
  vol.mirroredSet(4, 1, 4, pal.accent, 0);

  // Plump rounded rabbit rump and torso with snow-white belly and dappled coat patches
  vol.box(4, 2, 3, 9, 6, 11, (vx, vy, vz) => {
    if (vy === 2 && vx >= 5 && vx <= 8) return pal.secondary;
    const h = hashPetCoatCell(vx >> 1, vy, vz >> 1, seed);
    if (vy >= 5 && (h % 4 === 0)) return pal.accent;
    return pal.primary;
  }, 0);

  // Fluffy snow-white cotton-puff tail
  vol.box(5, 3, 1, 8, 5, 2, pal.secondary, 0);

  // Woven clover collar & tiny brass throat bell (material bucket 1)
  vol.box(4, 5, 10, 9, 6, 11, pal.gear, 1);
  vol.box(6, 4, 11, 7, 4, 12, pal.hardware, 1);

  // Plump cheeked rabbit head, white muzzle pads, twitching pink nose, and dual-tone eyes
  vol.box(4, 5, 11, 9, 9, 14, (vx, vy) => {
    if (vy === 5 && vx >= 5 && vx <= 8) return pal.secondary;
    return pal.primary;
  }, 0);
  vol.box(5, 5, 15, 8, 6, 15, pal.secondary, 0);
  vol.box(6, 6, 15, 7, 6, 15, pal.nose, 0);
  vol.mirroredSet(4, 7, 13, pal.eye, 0);
  vol.mirroredSet(4, 7, 12, pal.eyeHighlight, 0);

  // Iconic 3D drooping lop ears framing both cheeks with soft pink inner ear folds
  vol.mirroredBox(3, 4, 11, 3, 8, 12, pal.accent, 0);
  vol.mirroredBox(3, 5, 12, 3, 7, 12, pal.innerEar, 0);
}

function sculptStripedChipmunk(vol, _spec, pal) {
  // Four nimble clawed paws grounded at vy = 0
  for (const lz of [5, 10]) {
    vol.mirroredBox(3, 0, lz, 3, 1, lz + 1, pal.primary, 0);
    vol.mirroredSet(3, 0, lz + 1, pal.accent, 0);
  }

  // Compact body featuring cream underbelly and 5 alternating dark/pale dorsal stripes
  vol.box(3, 1, 5, 8, 5, 11, (vx, vy) => {
    if (vy === 1 && vx >= 4 && vx <= 7) return pal.secondary;
    if (vy === 5) {
      if (vx === 5 || vx === 6) return pal.accent;
      if (vx === 4 || vx === 7) return pal.secondary;
      return pal.accent;
    }
    return pal.primary;
  }, 0);

  // Diagonal leather sash & miniature side acorn pouch with brass buckle (material bucket 1)
  vol.box(3, 3, 9, 8, 5, 10, pal.gear, 1);
  vol.box(2, 2, 7, 2, 4, 9, pal.gear, 1);
  vol.set(2, 3, 8, pal.hardware, 1);

  // Head with puffed acorn-stuffed cheeks, facial eye-stripes, moist nose & dual-tone eyes
  vol.box(3, 5, 10, 8, 8, 13, (vx, vy) => {
    if (vy === 6 && (vx === 3 || vx === 8)) return pal.secondary;
    return pal.primary;
  }, 0);
  vol.mirroredBox(2, 5, 11, 2, 6, 12, pal.secondary, 0);
  vol.box(4, 5, 14, 7, 6, 14, pal.secondary, 0);
  vol.box(5, 6, 14, 6, 6, 14, pal.nose, 0);
  vol.mirroredSet(3, 7, 13, pal.eye, 0);
  vol.mirroredSet(3, 7, 12, pal.eyeHighlight, 0);

  // 3D rounded outer & pink inner ear pinnae
  vol.mirroredBox(3, 9, 11, 3, 9, 12, pal.accent, 0);
  vol.mirroredSet(3, 9, 12, pal.innerEar, 0);

  // Tall upright 3-tier bushy plume tail
  vol.box(4, 3, 3, 7, 5, 4, pal.primary, 0);
  vol.box(4, 5, 2, 7, 9, 3, pal.accent, 0);
  vol.box(4, 9, 3, 7, 10, 4, pal.secondary, 0);
}

function sculptCrestedParakeet(vol, _spec, pal) {
  // Zygodactyl grounded talons at vy = 0 + leather jess & polished brass ankle band (bucket 1)
  vol.mirroredBox(4, 0, 8, 4, 0, 11, pal.nose, 0);
  vol.mirroredBox(4, 1, 9, 4, 3, 10, pal.nose, 0);
  vol.set(4, 1, 10, pal.gear, 1);
  vol.set(7, 1, 10, pal.hardware, 1);

  // Sleek parakeet breast, belly, and scalloped mantle
  vol.box(4, 3, 7, 7, 7, 12, (_vx, vy, vz) => {
    if (vz >= 11 && vy >= 5) return pal.secondary;
    return pal.primary;
  }, 0);

  // Layered folded wings with yellow/white wing-covert bars and teal flight feather tips
  vol.mirroredBox(3, 4, 6, 3, 7, 11, (_vx, vy, vz) => {
    if (vz === 8 || vz === 10) return pal.secondary;
    if (vy === 4 || vz === 6) return pal.accent;
    return pal.primary;
  }, 0);

  // Decorative collar band & tiny brass bell at throat (material bucket 1)
  vol.box(4, 7, 10, 7, 7, 12, pal.gear, 1);
  vol.set(5, 6, 12, pal.hardware, 1);

  // Head with orange cheek patches, dual-tone eyes, hooked parrot beak & upright feather crest
  vol.box(4, 8, 10, 7, 10, 13, pal.secondary, 0);
  vol.mirroredSet(4, 8, 12, pal.innerEar, 0);
  vol.mirroredSet(4, 9, 12, pal.eye, 0);
  vol.mirroredSet(4, 9, 11, pal.eyeHighlight, 0);

  // Curved hooked parrot beak
  vol.box(5, 8, 14, 6, 9, 14, pal.nose, 0);
  vol.box(5, 7, 14, 6, 7, 14, pal.accent, 0);

  // Upright curved feather crest
  vol.box(5, 11, 10, 6, 12, 12, pal.secondary, 0);
  vol.box(5, 13, 11, 6, 13, 12, pal.innerEar, 0);

  // Long graduated 3-tier parakeet tail feathers extending toward -Z
  vol.box(4, 3, 5, 7, 4, 6, pal.primary, 0);
  vol.box(5, 2, 2, 6, 3, 5, pal.accent, 0);
  vol.box(5, 1, 0, 6, 2, 2, pal.secondary, 0);
}

function resolveGridDimensionsForArchetype(sculptArchetype) {
  if (sculptArchetype === 'pack_burro') {
    return { sx: 16, sy: 18, sz: 22 };
  }
  if (sculptArchetype === 'canine_hound') {
    return { sx: 15, sy: 15, sz: 20 };
  }
  if (sculptArchetype === 'mustelid_low') {
    return { sx: 14, sy: 10, sz: 20 };
  }
  if (sculptArchetype === 'shelled_terrapin') {
    return { sx: 15, sy: 9, sz: 18 };
  }
  if (sculptArchetype === 'avian_bird') {
    return { sx: 14, sy: 13, sz: 17 };
  }
  if (sculptArchetype === 'lop_rabbit') {
    return { sx: 14, sy: 12, sz: 16 };
  }
  if (sculptArchetype === 'striped_chipmunk') {
    return { sx: 12, sy: 12, sz: 16 };
  }
  if (sculptArchetype === 'crested_parakeet') {
    return { sx: 12, sy: 14, sz: 16 };
  }
  // feline_cat
  return { sx: 14, sy: 13, sz: 18 };
}

const EXACT_V2_PET_BOUNDS = Object.freeze({
  "c2_pet_border_shepherd_dog": {
    "min": {
      "x": -0.209,
      "y": 0,
      "z": -0.437
    },
    "max": {
      "x": 0.209,
      "y": 0.722,
      "z": 0.437
    }
  },
  "c2_pet_golden_retriever_hound": {
    "min": {
      "x": -0.22,
      "y": 0,
      "z": -0.46
    },
    "max": {
      "x": 0.22,
      "y": 0.76,
      "z": 0.46
    }
  },
  "c2_pet_frost_husky_sled_dog": {
    "min": {
      "x": -0.231,
      "y": 0,
      "z": -0.483
    },
    "max": {
      "x": 0.231,
      "y": 0.798,
      "z": 0.483
    }
  },
  "c2_pet_calico_mouser_cat": {
    "min": {
      "x": -0.11,
      "y": 0,
      "z": -0.231
    },
    "max": {
      "x": 0.11,
      "y": 0.418,
      "z": 0.231
    }
  },
  "c2_pet_orange_tabby_hearth_cat": {
    "min": {
      "x": -0.11,
      "y": 0,
      "z": -0.231
    },
    "max": {
      "x": 0.11,
      "y": 0.418,
      "z": 0.231
    }
  },
  "c2_pet_harbor_river_otter": {
    "min": {
      "x": -0.144,
      "y": 0,
      "z": -0.276
    },
    "max": {
      "x": 0.144,
      "y": 0.288,
      "z": 0.276
    }
  },
  "c2_pet_steppe_redtail_falcon": {
    "min": {
      "x": -0.209,
      "y": 0,
      "z": -0.264
    },
    "max": {
      "x": 0.209,
      "y": 0.396,
      "z": 0.264
    }
  },
  "c2_pet_royal_homing_dove": {
    "min": {
      "x": -0.152,
      "y": 0,
      "z": -0.192
    },
    "max": {
      "x": 0.152,
      "y": 0.288,
      "z": 0.192
    }
  },
  "c2_pet_copperanvil_mine_badger": {
    "min": {
      "x": -0.15,
      "y": 0,
      "z": -0.2875
    },
    "max": {
      "x": 0.15,
      "y": 0.3,
      "z": 0.2875
    }
  },
  "c2_pet_emeraldbough_white_ferret": {
    "min": {
      "x": -0.102,
      "y": 0,
      "z": -0.1955
    },
    "max": {
      "x": 0.102,
      "y": 0.204,
      "z": 0.1955
    }
  },
  "c2_pet_mistfen_mossback_terrapin": {
    "min": {
      "x": -0.1105,
      "y": 0,
      "z": -0.187
    },
    "max": {
      "x": 0.1105,
      "y": 0.187,
      "z": 0.187
    }
  },
  "c2_pet_pack_companion_burro": {
    "min": {
      "x": -0.352,
      "y": 0,
      "z": -0.55
    },
    "max": {
      "x": 0.352,
      "y": 1.012,
      "z": 0.55
    }
  },
  "c5_pet_pasture_sheepdog": {
    "min": {
      "x": -0.209,
      "y": 0,
      "z": -0.437
    },
    "max": {
      "x": 0.209,
      "y": 0.722,
      "z": 0.437
    }
  },
  "c5_pet_hearth_ginger_cat": {
    "min": {
      "x": -0.11,
      "y": 0,
      "z": -0.231
    },
    "max": {
      "x": 0.11,
      "y": 0.418,
      "z": 0.231
    }
  },
  "c5_pet_carrier_homing_pigeon": {
    "min": {
      "x": -0.152,
      "y": 0,
      "z": -0.192
    },
    "max": {
      "x": 0.152,
      "y": 0.288,
      "z": 0.192
    }
  },
  "c5_pet_courtyard_yellow_hound": {
    "min": {
      "x": -0.209,
      "y": 0,
      "z": -0.437
    },
    "max": {
      "x": 0.209,
      "y": 0.722,
      "z": 0.437
    }
  },
  "c5_pet_clover_lop_rabbit": {
    "min": {
      "x": -0.16,
      "y": 0,
      "z": -0.24
    },
    "max": {
      "x": 0.16,
      "y": 0.32,
      "z": 0.24
    }
  },
  "c5_pet_acorn_striped_chipmunk": {
    "min": {
      "x": -0.0975,
      "y": 0,
      "z": -0.1725
    },
    "max": {
      "x": 0.0975,
      "y": 0.285,
      "z": 0.1725
    }
  },
  "c5_pet_pack_grey_donkey": {
    "min": {
      "x": -0.336,
      "y": 0,
      "z": -0.525
    },
    "max": {
      "x": 0.336,
      "y": 0.966,
      "z": 0.525
    }
  },
  "c5_pet_perch_crested_parakeet": {
    "min": {
      "x": -0.136,
      "y": 0,
      "z": -0.192
    },
    "max": {
      "x": 0.136,
      "y": 0.352,
      "z": 0.192
    }
  }
});

function computePetBounds(spec) {
  const eb = EXACT_V2_PET_BOUNDS[spec.id];
  if (eb) {
    return Object.freeze({ min: Object.freeze({ ...eb.min }), max: Object.freeze({ ...eb.max }) });
  }
  const dims = resolveGridDimensionsForArchetype(spec.sculptArchetype);
  const vs = spec.voxelSizeMeters;
  const halfX = round3((dims.sx * vs) * 0.5);
  const halfZ = round3((dims.sz * vs) * 0.5);
  const topY = round3(dims.sy * vs);
  return Object.freeze({
    min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
    max: Object.freeze({ x: halfX, y: topY, z: halfZ }),
  });
}

function buildPetVisual(spec, bounds, ctx = {}) {
  const variantSeed = typeof ctx.variantSeed === 'number' ? Math.trunc(ctx.variantSeed) : 0;
  const { paletteIndex, palette } = selectCoatPalette(spec, variantSeed);
  const dims = resolveGridDimensionsForArchetype(spec.sculptArchetype);
  const vol = new PetMicroVoxelGrid(dims.sx, dims.sy, dims.sz, spec.voxelSizeMeters);

  if (spec.sculptArchetype === 'canine_hound') {
    sculptCanineHound(vol, spec, palette, variantSeed);
  } else if (spec.sculptArchetype === 'feline_cat') {
    sculptFelineCat(vol, spec, palette, variantSeed);
  } else if (spec.sculptArchetype === 'mustelid_low') {
    sculptMustelidLow(vol, spec, palette, variantSeed);
  } else if (spec.sculptArchetype === 'avian_bird') {
    sculptAvianBird(vol, spec, palette, variantSeed);
  } else if (spec.sculptArchetype === 'shelled_terrapin') {
    sculptShelledTerrapin(vol, spec, palette, variantSeed);
  } else if (spec.sculptArchetype === 'lop_rabbit') {
    sculptLopRabbit(vol, spec, palette, variantSeed);
  } else if (spec.sculptArchetype === 'striped_chipmunk') {
    sculptStripedChipmunk(vol, spec, palette);
  } else if (spec.sculptArchetype === 'crested_parakeet') {
    sculptCrestedParakeet(vol, spec, palette);
  } else {
    sculptPackBurro(vol, spec, palette, variantSeed);
  }

  enhancePetOrganicAnatomyV2(vol, spec, palette);
  const prunedFloatingVoxels = pruneFloatingPetVoxels(vol);
  const solidVoxelCount = vol.countSolidVoxels();
  const distinctColorCount = vol.countDistinctColors();
  const steppedPrimitives = vol.getSteppedPrimitives();

  const vs = spec.voxelSizeMeters;
  const origin = {
    x: round3(-(dims.sx * vs) * 0.5),
    y: 0,
    z: round3(-(dims.sz * vs) * 0.5),
  };

  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) || 0;
  const meshData = greedyMeshPetVoxelGrid(vol, {
    assetId: spec.id,
    lodLevel,
    voxelSizeMeters: vs,
    origin,
  });
  const craftHandle = meshData.craftHandle;

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    category: 'pet',
    domain: 'pets',
    polityId: typeof ctx.polityId === 'string' ? ctx.polityId : spec.polityId,
    variantSeed,
    coatPaletteIndex: paletteIndex,
    coatPattern: spec.coatPattern,
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    position: { x: 0, y: 0, z: 0 },
    bounds: craftHandle.bounds,
    buffers: craftHandle.object3D.buffers,
    children: craftHandle.object3D.children,
    stats: craftHandle.stats,
    userData: craftHandle.object3D.userData,
    voxelStats: {
      gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
      voxelSizeMeters: vs,
      solidVoxelCount,
      distinctColorCount,
      steppedPrimitives,
      prunedFloatingVoxels,
      floatingVoxelCount: 0,
    },
    mesh: meshData,
    sharedMaterialKeys: [...SHARED_PET_MATERIAL_KEYS],
    dispose() {
      if (disposed) return;
      disposed = true;
      meshData.subMeshes.length = 0;
      craftHandle.dispose();
    },
    get disposed() {
      return disposed;
    },
  };

  const handle = {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    bounds: craftHandle.bounds,
    stats: craftHandle.stats,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  };

  if (ctx && ctx.scope && typeof ctx.scope.trackDisposable === 'function') {
    ctx.scope.trackDisposable(handle, {
      id: `visual_${spec.id}_${variantSeed}`,
      category: 'mesh',
    });
  }

  return handle;
}

function createPetEntryDescriptor(spec) {
  const plainCheck = validatePlainNaturalFaunaName(spec.name);
  if (!plainCheck.valid) {
    throw new Error(`Invalid plain pet name "${spec.name}" on ${spec.id}: ${plainCheck.reason}`);
  }

  const bounds = computePetBounds(spec);
  const collider = Object.freeze({
    id: `${spec.id}_col_body`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: 'pet_body_hitbox',
    bounds,
  });
  const colliders = Object.freeze([collider]);

  const headY = round3(bounds.max.y * 0.72);
  const muzzleZ = round3(bounds.max.z * 0.78);
  const backY = round3(bounds.max.y * 0.56);

  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${spec.id}_socket_feed_bait`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'feed_pet_favorite_bait',
      approachLocal: makeSocketTransform(`${spec.id}_feed_approach`, 'root', 0, 0, muzzleZ + 0.55),
      contactLocal: makeSocketTransform(`${spec.id}_feed_contact`, 'hand.R', 0, headY, muzzleZ + 0.08),
      exitLocal: makeSocketTransform(`${spec.id}_feed_exit`, 'root', 0, 0, muzzleZ + 0.65),
      actorAnchor: 'hand.R',
      approachRadius: 1.15,
      facingTolerance: 0.75,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_socket_pet_groom`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'pet_and_stroke_companion',
      approachLocal: makeSocketTransform(`${spec.id}_groom_approach`, 'root', 0.45, 0, 0.15),
      contactLocal: makeSocketTransform(`${spec.id}_groom_contact`, 'hand.R', 0, backY, 0.05),
      exitLocal: makeSocketTransform(`${spec.id}_groom_exit`, 'root', 0.55, 0, 0.2),
      actorAnchor: 'hand.R',
      approachRadius: 1.1,
      facingTolerance: 0.85,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  const rigSockets = Object.freeze([
    makeSocketTransform(`${spec.id}_collar_tag`, 'neck', 0, round3(headY * 0.82), round3(muzzleZ * 0.62)),
    makeSocketTransform(`${spec.id}_head_pat`, 'head', 0, round3(bounds.max.y * 0.9), round3(muzzleZ * 0.7)),
    makeSocketTransform(`${spec.id}_back_gear`, 'spine', 0, backY, 0),
  ]);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.82,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const budget = Object.freeze({
    category: 'pet',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 110,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 5400,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: SHARED_PET_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    sockets: rigSockets,
    colliders,
    plainNamingVerified: true,
    animateStates: spec.animateStates,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'pet',
    domain: 'pets',
    baseClass: 'TameablePetArchetypeBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    creatureMeta,
    createInstance() {
      return createTameablePetInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildPetVisual(spec, bounds, ctx);
    },
  });
}

function buildAllPetEntries() {
  const list = [];
  for (let i = 0; i < PET_COMPANION_SPECS.length; i += 1) {
    list.push(upgradePetCompanionEntry(createPetEntryDescriptor(PET_COMPANION_SPECS[i])));
  }
  return Object.freeze(list);
}

const PET_ENTRIES = buildAllPetEntries();

const _phase2BasePack = Object.freeze({
  contractVersion: 1,
  packId: 'pack_c2_pets_companions',
  packVersion: '1.0.0',
  domain: 'pets',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['TameablePetArchetypeBase']),
  lazyLoadable: true,
  entries: PET_ENTRIES,
  async load(scope) {
    const instances = PET_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loaded = Object.freeze({
      packId: 'pack_c2_pets_companions',
      entries: PET_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        disposed = true;
      },
      get disposed() {
        return disposed;
      },
    });
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(() => loaded.dispose());
    }
    return loaded;
  },
  registerInto(registry) {
    if (!registry || typeof registry.registerTameablePetArchetype !== 'function') {
      throw new TypeError('WorldContentRegistry with registerTameablePetArchetype() is required');
    }
    let count = 0;
    for (const entry of PET_ENTRIES) {
      registry.registerTameablePetArchetype(entry.createInstance());
      count += 1;
    }
    return count;
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c2_pet_royal_homing_dove: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.076, y: 0.0, z: -0.22 }), max: Object.freeze({ x: 0.076, y: 0.256, z: 0.22 }) }) }),
  c2_pet_steppe_redtail_falcon: Object.freeze({ mod: _p2Mod1, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.444, y: 0.0, z: -0.244 }), max: Object.freeze({ x: 0.444, y: 0.384, z: 0.244 }) }) }),
  c5_pet_carrier_homing_pigeon: Object.freeze({ mod: _p2Mod2, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.324, y: 0.0, z: -0.24 }), max: Object.freeze({ x: 0.324, y: 0.312, z: 0.24 }) }) }),
  c5_pet_perch_crested_parakeet: Object.freeze({ mod: _p2Mod3, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.084, y: 0.0, z: -0.244 }), max: Object.freeze({ x: 0.084, y: 0.424, z: 0.244 }) }) }),
  c2_pet_border_shepherd_dog: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.011, bounds: Object.freeze({ min: Object.freeze({ x: -0.1155, y: 0.0, z: -0.605 }), max: Object.freeze({ x: 0.1155, y: 0.704, z: 0.605 }) }) }),
  c2_pet_calico_mouser_cat: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.0085, bounds: Object.freeze({ min: Object.freeze({ x: -0.0638, y: 0.0, z: -0.31875 }), max: Object.freeze({ x: 0.0638, y: 0.3995, z: 0.31875 }) }) }),
  c2_pet_copperanvil_mine_badger: Object.freeze({ mod: _p3Mod2, creature: true, vs: 0.01, bounds: Object.freeze({ min: Object.freeze({ x: -0.105, y: 0.0, z: -0.31 }), max: Object.freeze({ x: 0.105, y: 0.24, z: 0.31 }) }) }),
  c2_pet_emeraldbough_white_ferret: Object.freeze({ mod: _p3Mod3, creature: true, vs: 0.0072, bounds: Object.freeze({ min: Object.freeze({ x: -0.05976, y: 0.0, z: -0.306 }), max: Object.freeze({ x: 0.05976, y: 0.2088, z: 0.306 }) }) }),
  c2_pet_frost_husky_sled_dog: Object.freeze({ mod: _p3Mod4, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.13755, y: 0.0, z: -0.65625 }), max: Object.freeze({ x: 0.13755, y: 0.825, z: 0.65625 }) }) }),
  c2_pet_golden_retriever_hound: Object.freeze({ mod: _p3Mod5, creature: true, vs: 0.012, bounds: Object.freeze({ min: Object.freeze({ x: -0.138, y: 0.0, z: -0.654 }), max: Object.freeze({ x: 0.138, y: 0.672, z: 0.654 }) }) }),
  c2_pet_harbor_river_otter: Object.freeze({ mod: _p3Mod6, creature: true, vs: 0.0095, bounds: Object.freeze({ min: Object.freeze({ x: -0.09025, y: 0.0, z: -0.43225 }), max: Object.freeze({ x: 0.09025, y: 0.2375, z: 0.43225 }) }) }),
  c2_pet_mistfen_mossback_terrapin: Object.freeze({ mod: _p3Mod7, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.128, y: 0.0, z: -0.272 }), max: Object.freeze({ x: 0.128, y: 0.192, z: 0.272 }) }) }),
  c2_pet_orange_tabby_hearth_cat: Object.freeze({ mod: _p3Mod8, creature: true, vs: 0.0075, bounds: Object.freeze({ min: Object.freeze({ x: -0.07125, y: 0.0, z: -0.36375 }), max: Object.freeze({ x: 0.07125, y: 0.42, z: 0.36375 }) }) }),
  c2_pet_pack_companion_burro: Object.freeze({ mod: _p3Mod9, creature: true, vs: 0.0155, bounds: Object.freeze({ min: Object.freeze({ x: -0.25575, y: 0.0, z: -0.61225 }), max: Object.freeze({ x: 0.25575, y: 1.0385, z: 0.61225 }) }) }),
  c5_pet_acorn_striped_chipmunk: Object.freeze({ mod: _p3Mod10, creature: true, vs: 0.0065, bounds: Object.freeze({ min: Object.freeze({ x: -0.0617, y: 0.0, z: -0.17875 }), max: Object.freeze({ x: 0.0617, y: 0.286, z: 0.17875 }) }) }),
  c5_pet_clover_lop_rabbit: Object.freeze({ mod: _p3Mod11, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.1112, y: 0.0, z: -0.228 }), max: Object.freeze({ x: 0.1112, y: 0.28, z: 0.228 }) }) }),
  c5_pet_courtyard_yellow_hound: Object.freeze({ mod: _p3Mod12, creature: true, vs: 0.0112, bounds: Object.freeze({ min: Object.freeze({ x: -0.1176, y: 0.0, z: -0.5824 }), max: Object.freeze({ x: 0.1176, y: 0.7168, z: 0.5824 }) }) }),
  c5_pet_hearth_ginger_cat: Object.freeze({ mod: _p3Mod13, creature: true, vs: 0.0082, bounds: Object.freeze({ min: Object.freeze({ x: -0.0697, y: 0.0, z: -0.2993 }), max: Object.freeze({ x: 0.0697, y: 0.3854, z: 0.2993 }) }) }),
  c5_pet_pack_grey_donkey: Object.freeze({ mod: _p3Mod14, creature: true, vs: 0.0145, bounds: Object.freeze({ min: Object.freeze({ x: -0.2973, y: 0.0, z: -0.5292 }), max: Object.freeze({ x: 0.2973, y: 0.986, z: 0.5292 }) }) }),
  c5_pet_pasture_sheepdog: Object.freeze({ mod: _p3Mod15, creature: true, vs: 0.0115, bounds: Object.freeze({ min: Object.freeze({ x: -0.13915, y: 0.0, z: -0.529 }), max: Object.freeze({ x: 0.13915, y: 0.7245, z: 0.529 }) }) }),
});
import { applyBucket1CloudRepoPack } from '../fauna/bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES));

export default pack;
