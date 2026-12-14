/**
 * @file src/content/packs/pets/index.js
 * Track C Subagent C2-04 Asset Pack: pack_c2_pets_companions
 * 12 Multi-Breed, Multi-Coat Micro-Voxel Companion Pets inheriting from
 * TameablePetArchetypeBase.
 *
 * Strict compliance:
 * - Covers all 4 PET_FIELD_SPECIALTIES (night_camp_bark_watch, truffle_and_chest_sniff,
 *   combat_feint_distract, rodent_and_fish_catch) and all 4 follow gaits
 *   (bounding_trot, padded_feline_prowl, perch_glide_hop, waddle_scurry).
 * - Zero raw numeric affinity leaks: surfaces exclusively wary_sniff, curious_tilt,
 *   loyal_trot, and belly_roll_trust posture tags (exposesRawAffinityNumber === false).
 * - Grounded feet/bottom-center pivot at y = 0, bounds.min.y = 0, stepped greedy
 *   micro-voxel geometry within pet budget (<= 110 primitives, <= 5400 vertices, <= 2 draw calls).
 */

import { TameablePetArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  PetMicroVoxelGrid,
  SHARED_PET_MATERIAL_KEYS,
  greedyMeshPetVoxelGrid,
  hashPetCoatCell,
  pruneFloatingPetVoxels,
} from './petVoxelMesher.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  PET_COMPANION_SPECS,
} from './petSpecs.js';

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
  // Four paws grounded at vy = 0 and four legs rising to torso
  for (const lx of [5, 9]) {
    for (const lz of [6, 13]) {
      const pawCol = spec.coatPattern === 'border_bicolor' || spec.coatPattern === 'husky_masked'
        ? pal.secondary
        : pal.primary;
      vol.box(lx, 0, lz, lx, 1, lz + 1, pawCol, 0);
      vol.box(lx, 2, lz, lx, 4, lz, pal.primary, 0);
    }
  }

  // Torso with breed-specific coat patterning
  vol.box(5, 4, 5, 9, 7, 14, (vx, vy, vz) => {
    if (vy === 4 && vx >= 6 && vx <= 8) return pal.secondary;
    if (spec.coatPattern === 'border_bicolor') {
      if (vz >= 12 && (vy <= 6 || vx === 7)) return pal.secondary;
      const patch = hashPetCoatCell(vx >> 1, vy >> 1, vz >> 1, seed);
      if ((seed & 1) === 1 && (patch % 7) === 0) return pal.accent;
      return pal.primary;
    }
    if (spec.coatPattern === 'husky_masked') {
      if (vy <= 5 && (vx === 5 || vx === 9 || vx === 7)) return pal.secondary;
      return vy === 7 ? pal.accent : pal.primary;
    }
    // golden_feathered
    const h = hashPetCoatCell(vx, vy, vz, seed);
    if (vy === 4) return pal.secondary;
    return (h % 5 === 0) ? pal.accent : pal.primary;
  }, 0);

  // Leather/woven collar and brass ID medal (material bucket 1)
  vol.box(5, 6, 13, 9, 8, 14, pal.gear, 1);
  vol.set(7, 5, 15, pal.hardware, 1);

  // Neck and head
  vol.box(5, 7, 13, 9, 10, 16, (vx, vy, vz) => {
    if (spec.coatPattern === 'border_bicolor' && vx === 7) return pal.secondary;
    if (spec.coatPattern === 'husky_masked' && vy <= 9 && (vx === 6 || vx === 8) && vz === 16) return pal.secondary;
    return pal.primary;
  }, 0);

  // Muzzle and nose
  const muzzleCol = spec.coatPattern === 'golden_feathered' ? pal.secondary : pal.secondary;
  vol.box(6, 7, 17, 8, 8, 18, muzzleCol, 0);
  vol.set(7, 8, 18, pal.nose, 0);

  // Eyes
  vol.set(5, 9, 16, pal.eye, 0);
  vol.set(9, 9, 16, pal.eye, 0);

  // Breed-specific ears
  if (spec.coatPattern === 'husky_masked') {
    vol.box(5, 11, 14, 5, 12, 15, pal.accent, 0);
    vol.box(9, 11, 14, 9, 12, 15, pal.accent, 0);
  } else if (spec.coatPattern === 'border_bicolor') {
    vol.box(4, 9, 14, 5, 11, 15, pal.primary, 0);
    vol.box(9, 9, 14, 10, 11, 15, pal.primary, 0);
  } else {
    // Floppy retriever ears
    vol.box(4, 8, 14, 4, 10, 15, pal.accent, 0);
    vol.box(10, 8, 14, 10, 10, 15, pal.accent, 0);
  }

  // Tail
  if (spec.coatPattern === 'husky_masked') {
    vol.box(7, 7, 3, 7, 10, 5, pal.primary, 0);
    vol.box(7, 10, 4, 7, 10, 6, pal.secondary, 0);
  } else {
    vol.box(7, 6, 3, 7, 7, 4, pal.primary, 0);
    vol.box(7, 5, 2, 7, 6, 3, spec.coatPattern === 'border_bicolor' ? pal.secondary : pal.accent, 0);
  }
}

function sculptFelineCat(vol, spec, pal, seed) {
  // Four dainty paws at vy = 0
  for (const lx of [5, 8]) {
    for (const lz of [6, 12]) {
      vol.box(lx, 0, lz, lx, 0, lz + 1, pal.secondary, 0);
      vol.box(lx, 1, lz, lx, 3, lz, pal.primary, 0);
    }
  }

  // Supple feline torso with calico patches or tabby tiger stripes
  vol.box(5, 3, 5, 8, 6, 13, (vx, vy, vz) => {
    if (spec.coatPattern === 'calico_patched') {
      if (vy === 3) return pal.primary;
      const cellH = hashPetCoatCell(vx >> 1, vy >> 1, (vz + seed) >> 1, seed + 17) % 10;
      if (cellH < 3) return pal.secondary;
      if (cellH < 6) return pal.accent;
      return pal.primary;
    }
    // orange_tabby_striped
    if (vy === 3 && vx >= 6 && vx <= 7) return pal.secondary;
    if (((vz + seed) % 2) === 0 && vy >= 5) return pal.accent;
    return pal.primary;
  }, 0);

  // Tavern/hearth collar with tiny brass bell (material bucket 1)
  vol.box(5, 5, 12, 8, 6, 13, pal.gear, 1);
  vol.set(6, 4, 14, pal.hardware, 1);

  // Rounded stepped feline head
  vol.box(5, 6, 12, 8, 9, 15, (vx, vy, vz) => {
    if (spec.coatPattern === 'calico_patched') {
      if (vx <= 6 && vy >= 8) return pal.secondary;
      if (vx >= 7 && vy >= 8 && vz <= 14) return pal.accent;
      return pal.primary;
    }
    if (vy === 9 && (vx === 6 || vx === 7)) return pal.accent;
    return pal.primary;
  }, 0);

  // Whisker muzzle, nose, eyes, and pointed ears
  vol.box(6, 6, 16, 7, 7, 16, pal.secondary, 0);
  vol.set(6, 7, 16, pal.nose, 0);
  vol.set(5, 8, 15, pal.eye, 0);
  vol.set(8, 8, 15, pal.eye, 0);
  vol.set(5, 10, 13, spec.coatPattern === 'calico_patched' ? pal.secondary : pal.accent, 0);
  vol.set(8, 10, 13, pal.accent, 0);

  // Upright S-curved cat tail
  vol.box(6, 6, 4, 7, 8, 5, pal.primary, 0);
  vol.box(6, 8, 3, 7, 10, 4, spec.coatPattern === 'calico_patched' ? pal.accent : pal.accent, 0);
  vol.set(6, 10, 5, pal.secondary, 0);
}

function sculptMustelidLow(vol, spec, pal, seed) {
  const isBadger = spec.coatPattern === 'badger_striped';
  const isFerret = spec.coatPattern === 'ferret_ermine';
  const xL = isBadger ? 4 : 5;
  const xR = isBadger ? 9 : 8;

  // Short sturdy paws on ground plane vy = 0
  for (const lx of [xL, xR]) {
    for (const lz of [6, 13]) {
      vol.box(lx, 0, lz, lx, 1, lz + 1, isBadger ? pal.accent : pal.primary, 0);
    }
  }

  // Low-slung or arched torso connected directly to legs
  const bodyTop = isFerret ? 5 : 5;
  vol.box(xL, 2, 5, xR, bodyTop, 14, (vx, vy, vz) => {
    if (isBadger) {
      if (vy === 2) return pal.accent;
      return ((hashPetCoatCell(vx, vy, vz, seed) & 3) === 0) ? pal.secondary : pal.primary;
    }
    if (isFerret) {
      if ((seed % 3) === 1 && vy === 5 && vz >= 8 && vz <= 11) return pal.secondary;
      return pal.primary;
    }
    // otter_sleek
    if (vy === 2 && vx >= 6 && vx <= 7) return pal.secondary;
    return pal.primary;
  }, 0);

  if (isFerret) {
    // Arched supple spine crest
    vol.box(5, 6, 8, 8, 6, 11, pal.primary, 0);
  }

  // Harness / collar / clam shell charm (material bucket 1)
  vol.box(xL, 3, 13, xR, 5, 14, pal.gear, 1);
  vol.set(6, 3, 15, pal.hardware, 1);

  // Head & iconic facial markings
  vol.box(5, 3, 14, 8, 6, 17, (vx, vy, _vz) => {
    if (isBadger) {
      if (vx === 6 || vx === 7) return vy >= 4 ? pal.secondary : pal.accent;
      return pal.accent;
    }
    if (isFerret && (seed % 3) !== 0 && vy === 5 && (vx === 5 || vx === 8)) {
      return pal.accent;
    }
    return vy === 3 ? pal.secondary : pal.primary;
  }, 0);

  vol.box(6, 3, 18, 7, 4, 18, isBadger ? pal.secondary : pal.primary, 0);
  vol.set(6, 4, 18, pal.nose, 0);
  vol.set(5, 5, 17, pal.eye, 0);
  vol.set(8, 5, 17, pal.eye, 0);
  vol.set(5, 7, 15, pal.primary, 0);
  vol.set(8, 7, 15, pal.primary, 0);

  // Species-specific tail
  if (isBadger) {
    vol.box(6, 3, 3, 7, 4, 4, pal.primary, 0);
  } else if (isFerret) {
    vol.box(6, 3, 3, 7, 4, 4, pal.primary, 0);
    vol.box(6, 4, 1, 7, 5, 2, pal.accent, 0);
  } else {
    // Broad tapered swimmer otter tail
    vol.box(5, 2, 3, 8, 3, 4, pal.primary, 0);
    vol.box(6, 1, 1, 7, 2, 3, pal.accent, 0);
  }
}

function sculptAvianBird(vol, spec, pal, seed) {
  const isFalcon = spec.coatPattern === 'falcon_redtail';

  // Grounded talons on vy = 0 + leather jesses / brass message tube (material bucket 1)
  for (const tx of [5, 8]) {
    vol.box(tx, 0, 8, tx, 0, 10, pal.nose, 0);
    vol.box(tx, 1, 9, tx, 2, 9, pal.nose, 0);
  }
  vol.set(5, 1, 9, pal.gear, 1);
  vol.set(8, 1, 9, pal.hardware, 1);

  // Plump avian breast and torso
  vol.box(5, 3, 7, 8, 7, 12, (vx, vy, vz) => {
    if (isFalcon && vz >= 10 && vy <= 6) {
      return ((vy + vx + seed) & 1) === 0 ? pal.secondary : pal.primary;
    }
    if (!isFalcon && vz >= 10 && vy >= 5) return pal.secondary;
    return pal.primary;
  }, 0);

  // Folded stepped wings on left and right flanks
  vol.box(4, 4, 6, 4, 7, 11, (_vx, vy, vz) => {
    if (!isFalcon && (vz === 7 || vz === 9)) return pal.accent;
    return vy === 4 ? pal.accent : pal.primary;
  }, 0);
  vol.box(9, 4, 6, 9, 7, 11, (_vx, vy, vz) => {
    if (!isFalcon && (vz === 7 || vz === 9)) return pal.accent;
    return vy === 4 ? pal.accent : pal.primary;
  }, 0);

  // Neck collar / falconry hood trim
  vol.box(5, 7, 10, 8, 7, 12, pal.gear, 1);

  // Head, keen eyes, and beak
  vol.box(5, 8, 10, 8, 10, 13, pal.primary, 0);
  vol.set(5, 9, 12, pal.eye, 0);
  vol.set(8, 9, 12, pal.eye, 0);
  if (isFalcon) {
    vol.box(6, 8, 14, 7, 9, 14, pal.nose, 0);
    vol.set(6, 7, 14, pal.accent, 0);
  } else {
    vol.box(6, 8, 14, 7, 8, 14, pal.nose, 0);
  }

  // Stepped tail feathers (russet redtail vs pearl-banded dove tail)
  vol.box(5, 3, 4, 8, 4, 6, isFalcon ? pal.accent : pal.primary, 0);
  vol.box(5, 2, 2, 8, 3, 4, isFalcon ? pal.accent : pal.secondary, 0);
}

function sculptShelledTerrapin(vol, _spec, pal, seed) {
  // Four sturdy clawed terrapin feet resting on vy = 0
  for (const fx of [3, 10]) {
    for (const fz of [5, 11]) {
      vol.box(fx, 0, fz, fx + 1, 1, fz + 1, pal.nose, 0);
    }
  }

  // Plastron lower shell bridging all four legs
  vol.box(4, 1, 5, 10, 2, 12, pal.secondary, 0);

  // Stepped domed mossy carapace
  vol.box(3, 2, 4, 11, 3, 13, pal.primary, 0);
  vol.box(4, 4, 5, 10, 5, 12, (vx, vy, vz) => {
    const h = hashPetCoatCell(vx, vy, vz, seed);
    return (h % 3 === 0) ? pal.accent : pal.primary;
  }, 0);
  vol.box(5, 6, 6, 9, 6, 11, pal.accent, 0);

  // Apothecary cord & tiny brass warning bell on marginal scute (material bucket 1)
  vol.box(4, 3, 12, 10, 3, 13, pal.gear, 1);
  vol.set(11, 3, 12, pal.hardware, 1);

  // Protruding terrapin neck, head, eyes, and stubby tail
  vol.box(6, 2, 13, 8, 4, 16, pal.nose, 0);
  vol.set(6, 4, 16, pal.eye, 0);
  vol.set(8, 4, 16, pal.eye, 0);
  vol.box(6, 2, 2, 8, 2, 4, pal.nose, 0);
}

function sculptPackBurro(vol, _spec, pal, seed) {
  // Four dark hooves grounded at vy = 0 and sturdy legs
  for (const lx of [5, 10]) {
    for (const lz of [6, 14]) {
      vol.box(lx, 0, lz, lx, 0, lz + 1, pal.accent, 0);
      vol.box(lx, 1, lz, lx, 4, lz, pal.primary, 0);
    }
  }

  // Stocky donkey barrel with dorsal stripe, shoulder cross-stripe, and cream underbelly
  vol.box(5, 5, 5, 10, 9, 15, (vx, vy, vz) => {
    if (vy === 5 && vx >= 6 && vx <= 9) return pal.secondary;
    // Dorsal cross-stripe
    if (vy === 9 && (vx === 7 || vx === 8)) return pal.accent;
    if (vz === 12 && vy >= 7) return pal.accent;
    if ((seed & 1) === 1 && (hashPetCoatCell(vx >> 1, vy, vz >> 1, seed) % 9) === 0) {
      return pal.secondary;
    }
    return pal.primary;
  }, 0);

  // Leather cinch saddle blanket & twin woven wicker side pack-baskets (material bucket 1)
  vol.box(5, 9, 8, 10, 10, 12, pal.gear, 1);
  vol.box(3, 6, 8, 4, 9, 12, pal.gear, 1);
  vol.box(11, 6, 8, 12, 9, 12, pal.gear, 1);
  vol.set(3, 8, 10, pal.hardware, 1);
  vol.set(12, 8, 10, pal.hardware, 1);

  // Upright neck, stiff dark mane, head, cream muzzle, and long upright donkey ears
  vol.box(6, 8, 14, 9, 12, 17, pal.primary, 0);
  vol.box(7, 10, 13, 8, 13, 14, pal.accent, 0);
  vol.box(6, 10, 17, 9, 12, 19, pal.primary, 0);
  vol.box(6, 9, 19, 9, 10, 20, pal.secondary, 0);
  vol.set(7, 10, 20, pal.nose, 0);
  vol.set(6, 11, 18, pal.eye, 0);
  vol.set(9, 11, 18, pal.eye, 0);

  // Iconic long upright donkey ears
  vol.box(6, 13, 15, 6, 16, 16, pal.primary, 0);
  vol.box(9, 13, 15, 9, 16, 16, pal.primary, 0);

  // Tufted donkey tail
  vol.box(7, 7, 3, 8, 8, 4, pal.primary, 0);
  vol.box(7, 5, 2, 8, 7, 3, pal.accent, 0);
}

function resolveGridDimensionsForArchetype(sculptArchetype) {
  if (sculptArchetype === 'pack_burro') {
    return { sx: 16, sy: 18, sz: 22 };
  }
  if (sculptArchetype === 'canine_hound') {
    return { sx: 15, sy: 14, sz: 20 };
  }
  if (sculptArchetype === 'mustelid_low') {
    return { sx: 14, sy: 10, sz: 20 };
  }
  if (sculptArchetype === 'shelled_terrapin') {
    return { sx: 15, sy: 9, sz: 18 };
  }
  if (sculptArchetype === 'avian_bird') {
    return { sx: 14, sy: 12, sz: 16 };
  }
  // feline_cat
  return { sx: 14, sy: 12, sz: 18 };
}

function computePetBounds(spec) {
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
  const vol = new PetMicroVoxelGrid(dims.sx, dims.sy, dims.sz);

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
  } else {
    sculptPackBurro(vol, spec, palette, variantSeed);
  }

  const prunedFloatingVoxels = pruneFloatingPetVoxels(vol);
  const solidVoxelCount = vol.countSolidVoxels();

  const vs = spec.voxelSizeMeters;
  const origin = {
    x: round3(-(dims.sx * vs) * 0.5),
    y: 0,
    z: round3(-(dims.sz * vs) * 0.5),
  };

  const meshData = greedyMeshPetVoxelGrid(vol, {
    voxelSizeMeters: vs,
    origin,
  });

  let disposed = false;
  const object3D = {
    name: spec.id,
    assetId: spec.id,
    category: 'pet',
    domain: 'pets',
    polityId: typeof ctx.polityId === 'string' ? ctx.polityId : spec.polityId,
    variantSeed,
    coatPaletteIndex: paletteIndex,
    coatPattern: spec.coatPattern,
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    position: { x: 0, y: 0, z: 0 },
    bounds,
    voxelStats: {
      gridDimensions: { ...dims },
      voxelSizeMeters: vs,
      solidVoxelCount,
      prunedFloatingVoxels,
      floatingVoxelCount: 0,
    },
    mesh: meshData,
    sharedMaterialKeys: [...SHARED_PET_MATERIAL_KEYS],
    dispose() {
      if (disposed) return;
      disposed = true;
      meshData.subMeshes.length = 0;
    },
    get disposed() {
      return disposed;
    },
  };

  const handle = {
    assetId: spec.id,
    object3D,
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
    list.push(createPetEntryDescriptor(PET_COMPANION_SPECS[i]));
  }
  return Object.freeze(list);
}

const PET_ENTRIES = buildAllPetEntries();

export const pack = Object.freeze({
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

export default pack;
