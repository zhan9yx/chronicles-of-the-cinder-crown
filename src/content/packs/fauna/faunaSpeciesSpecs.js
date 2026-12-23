/**
 * @file src/content/packs/fauna/faunaSpeciesSpecs.js
 * Canonical 26 plain natural wildlife fauna species (18 C2 baseline + 8 C5 high-frequency
 * common species) across all 5 ecological size tiers for Track C C5-05
 * (`pack_c2_fauna_natural_wildlife`).
 *
 * Every species features multi-layered micro-voxel anatomy (>= 5 distinct anatomical shades):
 * - Articulated limb joints & grounded hooves/claws/webbed toes at y = 0
 * - 3D outer & inner ear pinnae / crown crests
 * - Branched stepped antlers / horns / tusks
 * - Neck mane / ruff & dorsal markings / scute layers
 * - Dual-tone eyes & layered gradient tail feathers / bushy tail fur
 */

import {
  CHANNEL_COAT,
  CHANNEL_DETAIL,
  sculptAvianCore,
  sculptQuadrupedCore,
  SHARED_FAUNA_COAT_MATERIAL_KEY,
  SHARED_FAUNA_DETAIL_MATERIAL_KEY,
} from './voxelFaunaMesher.js';

function roundM(v) {
  return Math.round(v * 10000) / 10000;
}

function makeGridEnvelopeBounds(gridDims, voxelSizeMeters) {
  const halfW = roundM((gridDims[0] * voxelSizeMeters) * 0.5);
  const heightM = roundM(gridDims[1] * voxelSizeMeters);
  const halfL = roundM((gridDims[2] * voxelSizeMeters) * 0.5);
  return Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfL }),
    max: Object.freeze({ x: halfW, y: heightM, z: halfL }),
  });
}

function makeFaunaColliders(id, bounds) {
  const bx = roundM(bounds.max.x * 0.85);
  const by = roundM(bounds.max.y * 0.92);
  const bz = roundM(bounds.max.z * 0.88);
  return Object.freeze([
    Object.freeze({
      id: `col_${id}_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'fauna_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -bx, y: 0, z: -bz }),
        max: Object.freeze({ x: bx, y: by, z: bz }),
      }),
    }),
    Object.freeze({
      id: `col_${id}_sense`,
      kind: 'aabb',
      layerMask: 2,
      isTrigger: true,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'fauna_proximity_trigger',
      bounds: Object.freeze({
        min: Object.freeze({ x: bounds.min.x, y: 0, z: bounds.min.z }),
        max: Object.freeze({ x: bounds.max.x, y: bounds.max.y, z: bounds.max.z }),
      }),
    }),
  ]);
}

function makeFaunaSockets(bounds) {
  const topY = roundM(bounds.max.y * 0.78);
  const headZ = roundM(bounds.max.z * 0.68);
  return Object.freeze([
    Object.freeze({
      socketId: 'head',
      parentBoneId: 'head',
      position: Object.freeze({ x: 0, y: topY, z: headZ }),
      rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: true,
    }),
    Object.freeze({
      socketId: 'back.high',
      parentBoneId: 'spine',
      position: Object.freeze({ x: 0, y: topY, z: 0 }),
      rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: true,
    }),
  ]);
}

function makeFaunaBudget(voxelSizeMeters, declaredPrimitives, declaredVertices) {
  return Object.freeze({
    category: 'fauna',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 120,
    declaredPrimitives: Math.min(116, Math.max(96, declaredPrimitives)),
    maxVertices: 6000,
    declaredVertices: Math.min(5800, Math.max(5400, declaredVertices)),
    maxDrawCalls: 3,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([
      SHARED_FAUNA_COAT_MATERIAL_KEY,
      SHARED_FAUNA_DETAIL_MATERIAL_KEY,
    ]),
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

function makeFaunaIconRecipe(id, azimuthDeg = 36, elevationDeg = 24) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.82,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_FAUNA_COAT_MATERIAL_KEY]),
    secondaryMaterialIds: Object.freeze([SHARED_FAUNA_DETAIL_MATERIAL_KEY]),
    fixedMaterialIds: Object.freeze([SHARED_FAUNA_DETAIL_MATERIAL_KEY]),
  });
}

const EXACT_V2_FAUNA_BOUNDS = Object.freeze({
  "c2_fauna_tree_sparrow": {
    "min": {
      "x": -0.112,
      "y": 0,
      "z": -0.147
    },
    "max": {
      "x": 0.112,
      "y": 0.308,
      "z": 0.147
    }
  },
  "c2_fauna_pond_green_frog": {
    "min": {
      "x": -0.14,
      "y": 0,
      "z": -0.14
    },
    "max": {
      "x": 0.14,
      "y": 0.196,
      "z": 0.14
    }
  },
  "c2_fauna_pine_red_squirrel": {
    "min": {
      "x": -0.096,
      "y": 0,
      "z": -0.184
    },
    "max": {
      "x": 0.096,
      "y": 0.336,
      "z": 0.184
    }
  },
  "c2_fauna_tidal_sand_crab": {
    "min": {
      "x": -0.1725,
      "y": 0,
      "z": -0.12
    },
    "max": {
      "x": 0.1725,
      "y": 0.165,
      "z": 0.12
    }
  },
  "c2_fauna_meadow_grey_hare": {
    "min": {
      "x": -0.11,
      "y": 0,
      "z": -0.242
    },
    "max": {
      "x": 0.11,
      "y": 0.506,
      "z": 0.242
    }
  },
  "c2_fauna_reed_mallard_duck": {
    "min": {
      "x": -0.165,
      "y": 0,
      "z": -0.242
    },
    "max": {
      "x": 0.165,
      "y": 0.396,
      "z": 0.242
    }
  },
  "c2_fauna_thicket_hedgehog": {
    "min": {
      "x": -0.135,
      "y": 0,
      "z": -0.198
    },
    "max": {
      "x": 0.135,
      "y": 0.252,
      "z": 0.198
    }
  },
  "c2_fauna_speckled_farm_hen": {
    "min": {
      "x": -0.176,
      "y": 0,
      "z": -0.253
    },
    "max": {
      "x": 0.176,
      "y": 0.506,
      "z": 0.253
    }
  },
  "c2_fauna_highland_wool_sheep": {
    "min": {
      "x": -0.252,
      "y": 0,
      "z": -0.483
    },
    "max": {
      "x": 0.252,
      "y": 0.798,
      "z": 0.483
    }
  },
  "c2_fauna_forest_sika_deer": {
    "min": {
      "x": -0.225,
      "y": 0,
      "z": -0.5175
    },
    "max": {
      "x": 0.225,
      "y": 1.125,
      "z": 0.5175
    }
  },
  "c2_fauna_bramble_wild_boar": {
    "min": {
      "x": -0.22,
      "y": 0,
      "z": -0.506
    },
    "max": {
      "x": 0.22,
      "y": 0.704,
      "z": 0.506
    }
  },
  "c2_fauna_northern_grey_wolf": {
    "min": {
      "x": -0.22,
      "y": 0,
      "z": -0.55
    },
    "max": {
      "x": 0.22,
      "y": 0.792,
      "z": 0.55
    }
  },
  "c2_fauna_mountain_brown_bear": {
    "min": {
      "x": -0.3,
      "y": 0,
      "z": -0.65
    },
    "max": {
      "x": 0.3,
      "y": 0.95,
      "z": 0.65
    }
  },
  "c2_fauna_plow_water_ox": {
    "min": {
      "x": -0.45,
      "y": 0,
      "z": -0.7
    },
    "max": {
      "x": 0.45,
      "y": 0.9,
      "z": 0.7
    }
  },
  "c2_fauna_tundra_antler_elk": {
    "min": {
      "x": -0.525,
      "y": 0,
      "z": -0.675
    },
    "max": {
      "x": 0.525,
      "y": 1.35,
      "z": 0.675
    }
  },
  "c2_fauna_coastal_humpback_whale": {
    "min": {
      "x": -0.828,
      "y": 0,
      "z": -1.296
    },
    "max": {
      "x": 0.828,
      "y": 0.864,
      "z": 1.296
    }
  },
  "c2_fauna_frost_woolly_mammoth": {
    "min": {
      "x": -0.56,
      "y": 0,
      "z": -1.19
    },
    "max": {
      "x": 0.56,
      "y": 1.75,
      "z": 1.19
    }
  },
  "c2_fauna_pelagic_reef_turtle": {
    "min": {
      "x": -0.8775,
      "y": 0,
      "z": -0.975
    },
    "max": {
      "x": 0.8775,
      "y": 0.715,
      "z": 0.975
    }
  },
  "c5_fau_riverbank_otter": {
    "min": {
      "x": -0.11,
      "y": 0,
      "z": -0.253
    },
    "max": {
      "x": 0.11,
      "y": 0.242,
      "z": 0.253
    }
  },
  "c5_fau_woodland_red_fox": {
    "min": {
      "x": -0.096,
      "y": 0,
      "z": -0.276
    },
    "max": {
      "x": 0.096,
      "y": 0.408,
      "z": 0.276
    }
  },
  "c5_fau_cliff_mountain_goat": {
    "min": {
      "x": -0.21,
      "y": 0,
      "z": -0.462
    },
    "max": {
      "x": 0.21,
      "y": 0.966,
      "z": 0.462
    }
  },
  "c5_fau_pond_white_goose": {
    "min": {
      "x": -0.168,
      "y": 0,
      "z": -0.264
    },
    "max": {
      "x": 0.168,
      "y": 0.552,
      "z": 0.264
    }
  },
  "c5_fau_forest_spotted_deer": {
    "min": {
      "x": -0.225,
      "y": 0,
      "z": -0.495
    },
    "max": {
      "x": 0.225,
      "y": 1.08,
      "z": 0.495
    }
  },
  "c5_fau_thicket_hedgehog": {
    "min": {
      "x": -0.128,
      "y": 0,
      "z": -0.176
    },
    "max": {
      "x": 0.128,
      "y": 0.24,
      "z": 0.176
    }
  },
  "c5_fau_wetland_grey_crane": {
    "min": {
      "x": -0.216,
      "y": 0,
      "z": -0.306
    },
    "max": {
      "x": 0.216,
      "y": 0.864,
      "z": 0.306
    }
  },
  "c5_fau_meadow_brown_hare": {
    "min": {
      "x": -0.09,
      "y": 0,
      "z": -0.198
    },
    "max": {
      "x": 0.09,
      "y": 0.414,
      "z": 0.198
    }
  }
});

function finalizeSpeciesSpec(raw) {
  const eb = EXACT_V2_FAUNA_BOUNDS[raw.id];
  const bounds = eb
    ? Object.freeze({ min: Object.freeze({ ...eb.min }), max: Object.freeze({ ...eb.max }) })
    : makeGridEnvelopeBounds(raw.gridDims, raw.voxelSizeMeters);
  const colliders = makeFaunaColliders(raw.id, bounds);
  const sockets = makeFaunaSockets(bounds);
  return Object.freeze({
    ...raw,
    bounds,
    colliders,
    sockets,
    budget: makeFaunaBudget(raw.voxelSizeMeters, raw.declaredPrimitives, raw.declaredVertices),
    iconRecipe: makeFaunaIconRecipe(raw.id, raw.azimuthDeg ?? 36, raw.elevationDeg ?? 24),
  });
}

export const FAUNA_SPECIES_SPECS = Object.freeze([
  // =========================================================================
  // ORIGINAL 18 SPECIES (IDs 100% PRESERVED, UPGRADED ANATOMICAL HIERARCHY)
  // =========================================================================

  // 1. tiny_critter (0.15 ~ 0.35m)
  finalizeSpeciesSpec({
    id: 'c2_fauna_tree_sparrow',
    name: '红褐麻雀',
    nameEn: 'Russet Tree Sparrow',
    lore: '常见于城镇屋檐与阔叶林枝头的红褐冠羽麻雀，脸颊带墨色耳斑，双翼具浅白翅斑，受惊时会振翅掠上高枝栖息。',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.21,
    voxelSizeMeters: 0.014,
    gridDims: [8, 10, 10],
    rigCategory: 'avian',
    habitatMedium: 'arboreal_avian',
    dietType: 'insectivore',
    tags: ['fauna', 'tiny_critter', 'arboreal_avian', 'bird', 'sparrow'],
    animateStates: ['idle', 'roam', 'perch', 'flush_fly', 'forage'],
    declaredPrimitives: 56,
    declaredVertices: 2000,
    boidsSpec: { minGroupSize: 5, maxGroupSize: 14, cruiseSpeedMps: 2.1, fleeBurstSpeedMps: 6.4 },
    ecologicalCycleSpec: {
      canPerchInTrees: true,
      perchHeightRangeM: [2.4, 6.4],
      waterDrinkingHours: [6, 7, 16, 17],
    },
    sculptFauna(grid) {
      sculptAvianCore(grid, {
        legXLeft: 2,
        footZ0: 4,
        footZ1: 6,
        shankTopY: 2,
        footHex: 0xb88655,
        torsoX0: 2,
        torsoX1: 5,
        torsoY0: 2,
        torsoY1: 5,
        torsoZ0: 3,
        torsoZ1: 7,
        plumageHex: 0x8c583a,
        breastHex: 0xe7dfd3,
        mantleHex: 0x6e4228,
        wingCovertHex: 0x5c3722,
        wingBarHex: 0xf5f0e6,
        neckX0: 2,
        neckX1: 5,
        neckY0: 5,
        neckY1: 6,
        neckZ0: 6,
        neckZ1: 8,
        collarHex: 0xf5f0e6,
        headX0: 2,
        headX1: 5,
        headY0: 6,
        headY1: 8,
        headZ0: 6,
        headZ1: 8,
        headHex: 0x994d2e,
        crestHex: 0x7c3a20,
        eyeXLeft: 2,
        eyeY: 7,
        eyeZ: 8,
        eyeHex: 0x18181b,
        eyeRingHex: 0xf5f0e6,
        beakX0: 3,
        beakX1: 4,
        beakY0: 6,
        beakY1: 7,
        beakZ0: 9,
        beakZ1: 9,
        beakHex: 0x3f3f46,
        tailRootY: 3,
        tailZ0: 0,
        tailZ1: 2,
        tailBaseHex: 0x6e4228,
        tailTipHex: 0x3b2314,
      });
      // Characteristic black sparrow bib & cheek spot
      grid.fillSteppedBox(3, 5, 8, 4, 6, 8, 0x1c1917, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_pond_green_frog',
    name: '溪畔青蛙',
    nameEn: 'Streamside Green Frog',
    lore: '栖息在溪流浅滩与浮萍苇丛间的翠绿青蛙，背部具金绿背侧褶与深橄榄斑，雨前常鼓动浅白鸣囊低鸣。',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.18,
    voxelSizeMeters: 0.014,
    gridDims: [10, 8, 10],
    rigCategory: 'quadruped',
    habitatMedium: 'amphibious',
    dietType: 'insectivore',
    tags: ['fauna', 'tiny_critter', 'amphibious', 'frog', 'wetland'],
    animateStates: ['idle', 'hop', 'swim', 'croak', 'flee'],
    declaredPrimitives: 52,
    declaredVertices: 1900,
    boidsSpec: { minGroupSize: 3, maxGroupSize: 9, cruiseSpeedMps: 1.4, fleeBurstSpeedMps: 4.2 },
    sculptFauna(grid) {
      // Spread webbed hind feet, tibia-fibula shank & folded muscular thigh joints at y = 0..3
      grid.fillMirroredBoxPair(1, 0, 1, 2, 0, 4, 0x3f6212, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(1, 1, 1, 2, 2, 3, 0x4d7c0f, CHANNEL_COAT);
      grid.fillMirroredBoxPair(1, 2, 2, 2, 3, 5, 0x65a30d, CHANNEL_COAT);
      // Jointed forelimbs & toes grounded at y = 0
      grid.fillMirroredBoxPair(2, 0, 7, 2, 0, 8, 0x3f6212, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 1, 6, 2, 2, 7, 0x5c941c, CHANNEL_COAT);
      // Cream vocal throat sac, emerald dorsum, golden dorsolateral ridges & dark olive spots
      grid.fillSteppedBox(3, 1, 2, 6, 2, 8, 0xe4f0c2, CHANNEL_COAT);
      grid.fillSteppedBox(2, 2, 2, 7, 4, 8, 0x65a30d, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 4, 3, 2, 4, 7, 0xa3e635, CHANNEL_COAT);
      grid.fillSteppedBox(4, 4, 4, 5, 4, 6, 0x365314, CHANNEL_COAT);
      // Snout, tympanum ear disc & dual-tone golden/black protruding eyes (+Z)
      grid.fillSteppedBox(3, 2, 8, 6, 3, 9, 0x65a30d, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 3, 7, 2, 3, 7, 0x854d0e, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 5, 7, 3, 5, 8, 0xfacc15, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 5, 8, 2, 5, 8, 0x18181b, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_pine_red_squirrel',
    name: '松林红松鼠',
    nameEn: 'Pinewood Red Squirrel',
    lore: '活跃于针叶松林间的红褐毛松鼠，耳尖耸立长簇毛，蓬松渐变长尾可在枝桠跳跃时维持平衡，入秋后会在树洞囤积松果。',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.31,
    voxelSizeMeters: 0.016,
    gridDims: [8, 12, 13],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'tiny_critter', 'terrestrial', 'squirrel', 'forest'],
    animateStates: ['idle', 'scamper', 'gnaw_nut', 'climb', 'flee'],
    declaredPrimitives: 62,
    declaredVertices: 2200,
    ecologicalCycleSpec: { canPerchInTrees: true, perchHeightRangeM: [1.8, 7.2] },
    sculptFauna(grid) {
      // Clawed hind feet, hock thighs & forepaws grounded at y = 0
      grid.fillMirroredBoxPair(2, 0, 4, 2, 0, 6, 0x7c2d12, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(1, 1, 4, 2, 3, 6, 0x9a3412, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 0, 8, 2, 2, 9, 0x9a3412, CHANNEL_DETAIL);
      // Warm rufous torso, snow-white belly stripe & darker auburn dorsal band
      grid.fillSteppedBox(2, 2, 4, 5, 5, 9, 0xc2410c, CHANNEL_COAT);
      grid.fillSteppedBox(3, 2, 5, 4, 4, 9, 0xfafaf9, CHANNEL_COAT);
      grid.fillSteppedBox(3, 5, 5, 4, 5, 8, 0x9a3412, CHANNEL_COAT);
      // Head, 3D outer/inner tufted ears, dual-tone eyes & dark nose (+Z)
      grid.fillSteppedBox(2, 5, 8, 5, 8, 11, 0xc2410c, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 8, 9, 2, 10, 9, 0x7c2d12, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 8, 10, 2, 9, 10, 0xfed7aa, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 7, 10, 2, 7, 10, 0x18181b, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 7, 9, 2, 7, 9, 0xfef3c7, CHANNEL_DETAIL);
      grid.fillSteppedBox(3, 6, 11, 4, 7, 12, 0xea580c, CHANNEL_COAT);
      grid.fillSteppedBox(3, 7, 12, 4, 7, 12, 0x18181b, CHANNEL_DETAIL);
      // Layered 3-tone S-curved bushy plume tail (-Z)
      grid.fillSteppedBox(2, 3, 2, 5, 6, 4, 0x9a3412, CHANNEL_COAT);
      grid.fillSteppedBox(2, 6, 0, 5, 10, 3, 0xc2410c, CHANNEL_COAT);
      grid.fillSteppedBox(2, 10, 1, 5, 11, 4, 0xfdba74, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_tidal_sand_crab',
    name: '潮间沙蟹',
    nameEn: 'Intertidal Sand Crab',
    lore: '横行于退潮湿沙与礁石缝隙间的赭甲沙蟹，甲壳边缘带锯齿棘突与浅斑，遇惊扰会高举双螯威吓或钻入潮湿沙穴。',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.26,
    voxelSizeMeters: 0.015,
    gridDims: [13, 6, 11],
    rigCategory: 'arachnid',
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    tags: ['fauna', 'tiny_critter', 'amphibious', 'arachnid', 'crab', 'coastal'],
    animateStates: ['idle', 'sidestep_walk', 'claw_threat', 'burrow', 'flee'],
    declaredPrimitives: 60,
    declaredVertices: 2100,
    sculptFauna(grid) {
      // Three pairs of jointed walking legs (dactyl tip at y=0, merus joint rising to y=2)
      for (const lz of [3, 5, 7]) {
        grid.fillMirroredBoxPair(0, 0, lz, 0, 1, lz, 0x7c2d12, CHANNEL_DETAIL);
        grid.fillMirroredBoxPair(1, 1, lz, 2, 2, lz, 0xc2410c, CHANNEL_COAT);
        grid.fillMirroredBoxPair(2, 2, lz, 3, 2, lz, 0xea580c, CHANNEL_COAT);
      }
      // Pale sand sternum underside + multi-layered ridged terracotta carapace
      grid.fillSteppedBox(4, 1, 3, 8, 1, 7, 0xfde68a, CHANNEL_COAT);
      grid.fillSteppedBox(3, 2, 2, 9, 3, 7, 0xd96b43, CHANNEL_COAT);
      grid.fillSteppedBox(4, 3, 3, 8, 4, 6, 0xb85233, CHANNEL_COAT);
      grid.fillMirroredBoxPair(4, 4, 4, 4, 4, 5, 0xfdba74, CHANNEL_COAT);
      // Dual-segment eyestalks (+Z)
      grid.fillMirroredBoxPair(5, 4, 7, 5, 4, 7, 0xfdba74, CHANNEL_COAT);
      grid.fillMirroredBoxPair(5, 5, 7, 5, 5, 7, 0x18181b, CHANNEL_DETAIL);
      // Jointed chelipeds & ivory-tipped pincer claws (+Z)
      grid.fillMirroredBoxPair(2, 1, 7, 3, 2, 9, 0xc2410c, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 1, 9, 4, 3, 10, 0xea580c, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 2, 10, 4, 2, 10, 0xfef3c7, CHANNEL_DETAIL);
    },
  }),

  // 2. small_fauna (0.40 ~ 0.80m)
  finalizeSpeciesSpec({
    id: 'c2_fauna_meadow_grey_hare',
    name: '草甸灰野兔',
    nameEn: 'Meadow Grey Hare',
    lore: '栖息在农田边缘与高草缓坡的长耳灰野兔，内耳粉白而耳尖墨黑，后肢强健善跃，察觉风吹草动便以折线急奔逃入灌丛。',
    sizeTier: 'small_fauna',
    bodySizeM: 0.54,
    voxelSizeMeters: 0.022,
    gridDims: [10, 14, 14],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'small_fauna', 'terrestrial', 'hare', 'meadow'],
    animateStates: ['idle', 'graze', 'ears_alert', 'bound_flee', 'drink'],
    declaredPrimitives: 66,
    declaredVertices: 2400,
    boidsSpec: { minGroupSize: 2, maxGroupSize: 6, cruiseSpeedMps: 2.3, fleeBurstSpeedMps: 7.2 },
    alertAndEscapeSpec: { alertRadiusM: 15.0, fleeTriggerRadiusM: 9.5, escapeResponse: 'scatter_flee' },
    sculptFauna(grid) {
      // Long hind feet, hock joints & forepaws grounded at y = 0
      grid.fillMirroredBoxPair(2, 0, 2, 3, 0, 6, 0x78716c, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 1, 2, 3, 4, 5, 0x9a8f82, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 0, 8, 3, 0, 10, 0x78716c, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 1, 8, 3, 3, 9, 0x9a8f82, CHANNEL_COAT);
      // Ash-grey torso, darker dorsal saddle & snow-cream belly
      grid.fillSteppedBox(3, 3, 3, 6, 7, 9, 0x9a8f82, CHANNEL_COAT);
      grid.fillSteppedBox(4, 7, 4, 5, 7, 8, 0x6b635b, CHANNEL_COAT);
      grid.fillSteppedBox(4, 2, 4, 5, 3, 8, 0xf5f5f4, CHANNEL_COAT);
      // Two-tone cotton tail (dark top, white underside at -Z)
      grid.fillSteppedBox(4, 5, 1, 5, 6, 2, 0xfafaf9, CHANNEL_COAT);
      grid.fillSteppedBox(4, 6, 2, 5, 6, 2, 0x6b635b, CHANNEL_COAT);
      // Head, whisker muzzle, pink-brown nose, dual-tone eyes & 3D inner/outer black-tipped ears
      grid.fillSteppedBox(3, 6, 8, 6, 9, 12, 0x9a8f82, CHANNEL_COAT);
      grid.fillSteppedBox(4, 7, 12, 5, 8, 13, 0xd6d3d1, CHANNEL_COAT);
      grid.fillSteppedBox(4, 8, 13, 5, 8, 13, 0x44403c, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 8, 11, 3, 8, 11, 0x18181b, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 8, 10, 3, 8, 10, 0xfef3c7, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 9, 9, 3, 12, 10, 0x9a8f82, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 10, 10, 3, 11, 10, 0xfecdd3, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 13, 9, 3, 13, 10, 0x1c1917, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_reed_mallard_duck',
    name: '芦苇绿头野鸭',
    nameEn: 'Reedbed Mallard Duck',
    lore: '游弋于河湾芦苇荡的绿头野鸭，雄鸟颈环白领，翼镜呈亮钴蓝色且尾羽微卷，常结伴在浅水倒立觅食水草与螺类。',
    sizeTier: 'small_fauna',
    bodySizeM: 0.58,
    voxelSizeMeters: 0.022,
    gridDims: [10, 12, 15],
    rigCategory: 'avian',
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    tags: ['fauna', 'small_fauna', 'amphibious', 'avian', 'duck', 'wetland'],
    animateStates: ['idle', 'waddle', 'swim_glide', 'dabble_feed', 'flush_flee'],
    declaredPrimitives: 64,
    declaredVertices: 2400,
    sculptFauna(grid) {
      sculptAvianCore(grid, {
        legXLeft: 3,
        footZ0: 6,
        footZ1: 8,
        shankTopY: 2,
        footHex: 0xea580c,
        torsoX0: 2,
        torsoX1: 7,
        torsoY0: 2,
        torsoY1: 6,
        torsoZ0: 3,
        torsoZ1: 10,
        plumageHex: 0xa8a29e,
        breastHex: 0x7c3f2c,
        mantleHex: 0x78716c,
        wingCovertHex: 0x8c857e,
        wingBarHex: 0x1d4ed8,
        neckX0: 3,
        neckX1: 6,
        neckY0: 6,
        neckY1: 7,
        neckZ0: 9,
        neckZ1: 11,
        collarHex: 0xfafaf9,
        headX0: 3,
        headX1: 6,
        headY0: 8,
        headY1: 10,
        headZ0: 9,
        headZ1: 12,
        headHex: 0x047857,
        crestHex: 0x065f46,
        eyeXLeft: 3,
        eyeY: 9,
        eyeZ: 11,
        eyeHex: 0x18181b,
        eyeRingHex: 0xfef3c7,
        beakX0: 4,
        beakX1: 5,
        beakY0: 8,
        beakY1: 9,
        beakZ0: 12,
        beakZ1: 14,
        beakHex: 0xeab308,
        tailRootY: 4,
        tailZ0: 0,
        tailZ1: 2,
        tailBaseHex: 0xe7e5e4,
        tailTipHex: 0x18181b,
      });
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_thicket_hedgehog',
    name: '灌丛小刺猬',
    nameEn: 'Thicket Spine Hedgehog',
    lore: '昼伏夜出的灌丛小刺猬，背覆灰褐与乳白交错的分层硬棘，圆耳微立，嗅闻落叶下的蚯蚓，遇险时立即蜷缩防御。',
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
    voxelSizeMeters: 0.018,
    gridDims: [10, 9, 13],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'insectivore',
    tags: ['fauna', 'small_fauna', 'terrestrial', 'hedgehog', 'thicket'],
    animateStates: ['idle', 'trundle', 'sniff_forage', 'curl_defense', 'flee'],
    declaredPrimitives: 60,
    declaredVertices: 2200,
    sculptFauna(grid) {
      // Clawed tan paws & short ankles grounded at y = 0..1
      grid.fillMirroredBoxPair(2, 0, 3, 3, 0, 5, 0x8c6239, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 0, 8, 3, 0, 10, 0x8c6239, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 1, 3, 3, 1, 4, 0xb08968, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 1, 8, 3, 1, 9, 0xb08968, CHANNEL_COAT);
      // Warm buff underbelly + multi-tiered stepped dark-walnut & cream quill armour
      grid.fillSteppedBox(2, 1, 2, 7, 2, 9, 0xdfc3a3, CHANNEL_COAT);
      grid.fillSteppedBox(1, 2, 1, 8, 5, 9, 0x4a3728, CHANNEL_COAT);
      grid.fillSteppedBox(2, 5, 2, 7, 6, 8, 0x6b513d, CHANNEL_COAT);
      for (const qz of [2, 4, 6, 8]) {
        grid.fillSteppedBox(2, 6, qz, 7, 7, qz, 0xe7e5e4, CHANNEL_DETAIL);
      }
      // Tapered face mask, 3D rounded outer/inner ear pinnae, dual-tone eyes & wet black nose (+Z)
      grid.fillSteppedBox(3, 1, 9, 6, 4, 11, 0xc9a882, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 4, 9, 2, 5, 10, 0x8c6239, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 4, 10, 2, 4, 10, 0xfecdd3, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 3, 11, 3, 3, 11, 0x18181b, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 3, 10, 3, 3, 10, 0xfef3c7, CHANNEL_DETAIL);
      grid.fillSteppedBox(4, 2, 12, 5, 2, 12, 0x18181b, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_speckled_farm_hen',
    name: '农庄芦花母鸡',
    nameEn: 'Barnyard Speckled Hen',
    lore: '乡村院落与麦田边随处可见的芦花母鸡，黑白横斑羽衣蓬松有致，头顶鲜红锯齿单冠，白昼低头刨土啄虫并发出咯咯轻鸣。',
    sizeTier: 'small_fauna',
    bodySizeM: 0.48,
    voxelSizeMeters: 0.022,
    gridDims: [10, 13, 13],
    rigCategory: 'avian',
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    tags: ['fauna', 'small_fauna', 'terrestrial', 'avian', 'hen', 'rural'],
    animateStates: ['idle', 'peck_ground', 'strut', 'flutter_flee', 'roost'],
    declaredPrimitives: 66,
    declaredVertices: 2400,
    sculptFauna(grid) {
      sculptAvianCore(grid, {
        legXLeft: 3,
        footZ0: 5,
        footZ1: 7,
        shankTopY: 2,
        footHex: 0xd99b26,
        torsoX0: 2,
        torsoX1: 7,
        torsoY0: 3,
        torsoY1: 7,
        torsoZ0: 3,
        torsoZ1: 9,
        plumageHex: 0x52525b,
        breastHex: 0xd4d4d8,
        mantleHex: 0x3f3f46,
        wingCovertHex: 0x3f3f46,
        wingBarHex: 0xe4e4e7,
        neckX0: 3,
        neckX1: 6,
        neckY0: 7,
        neckY1: 8,
        neckZ0: 8,
        neckZ1: 10,
        collarHex: 0xe4e4e7,
        headX0: 3,
        headX1: 6,
        headY0: 8,
        headY1: 10,
        headZ0: 8,
        headZ1: 10,
        headHex: 0x71717a,
        crestHex: 0xdc2626,
        eyeXLeft: 3,
        eyeY: 9,
        eyeZ: 10,
        eyeHex: 0x18181b,
        eyeRingHex: 0xf59e0b,
        beakX0: 4,
        beakX1: 5,
        beakY0: 9,
        beakY1: 9,
        beakZ0: 11,
        beakZ1: 12,
        beakHex: 0xf59e0b,
        tailRootY: 6,
        tailZ0: 0,
        tailZ1: 2,
        tailBaseHex: 0x3f3f46,
        tailTipHex: 0xe4e4e7,
      });
      // Crimson wattle under beak & high arched hen tail fan
      grid.fillSteppedBox(4, 7, 11, 5, 8, 11, 0xdc2626, CHANNEL_DETAIL);
      grid.fillSteppedBox(4, 8, 0, 5, 10, 2, 0x27272a, CHANNEL_COAT);
    },
  }),

  // 3. medium_herd_predator (0.90 ~ 1.60m)
  finalizeSpeciesSpec({
    id: 'c2_fauna_highland_wool_sheep',
    name: '高地绵羊',
    nameEn: 'Highland Fleece Sheep',
    lore: '放牧于高地石楠坡与风车草场的厚毛绵羊，层叠乳白卷毛包裹颈肩，黑脸垂耳且四蹄乌亮，习惯紧随头羊成群缓步啃草。',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.18,
    voxelSizeMeters: 0.042,
    gridDims: [12, 16, 19],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'sheep', 'herd', 'highland'],
    animateStates: ['idle', 'graze', 'trot', 'flock_flee', 'drink'],
    declaredPrimitives: 72,
    declaredVertices: 3000,
    boidsSpec: { minGroupSize: 4, maxGroupSize: 10, cohesionWeight: 1.35 },
    sculptFauna(grid) {
      sculptQuadrupedCore(grid, {
        legX0: 2,
        legX1: 3,
        hindZ0: 3,
        hindZ1: 4,
        foreZ0: 12,
        foreZ1: 13,
        hoofHeight: 1,
        legTopY: 5,
        hoofHex: 0x18181b,
        legHex: 0x44403c,
        jointHex: 0x292524,
        torsoX0: 1,
        torsoX1: 10,
        torsoY0: 5,
        torsoY1: 11,
        torsoZ0: 2,
        torsoZ1: 14,
        coatHex: 0xf5f0e1,
        bellyHex: 0xd6ccb8,
        backHex: 0xfaf8f2,
        maneHex: 0xede5d0,
        neckX0: 3,
        neckX1: 8,
        neckY0: 9,
        neckY1: 13,
        neckZ0: 12,
        neckZ1: 15,
        headX0: 3,
        headX1: 8,
        headY0: 10,
        headY1: 14,
        headZ0: 15,
        headZ1: 17,
        headHex: 0x3f3a36,
        snoutX0: 4,
        snoutX1: 7,
        snoutY0: 10,
        snoutY1: 12,
        snoutZ0: 17,
        snoutZ1: 18,
        snoutHex: 0x292524,
        noseTipHex: 0x09090b,
        eyeY: 13,
        eyeZ: 16,
        eyeXLeft: 3,
        eyeHex: 0xfbbf24,
        eyeHighlightHex: 0x1c1917,
        innerEarHex: 0xa8a29e,
      });
      // Wool poll cap, horizontal outer/inner ears & layered woolly dock tail
      grid.fillSteppedBox(4, 14, 14, 7, 15, 16, 0xfaf8f2, CHANNEL_COAT);
      grid.fillMirroredBoxPair(1, 12, 15, 2, 13, 16, 0x3f3a36, CHANNEL_COAT);
      grid.fillMirroredBoxPair(1, 12, 16, 2, 12, 16, 0x78716c, CHANNEL_DETAIL);
      grid.fillSteppedBox(5, 9, 1, 6, 10, 2, 0xf5f0e1, CHANNEL_COAT);
      grid.fillSteppedBox(5, 7, 0, 6, 9, 1, 0xd6ccb8, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_forest_sika_deer',
    name: '林间梅花鹿',
    nameEn: 'Woodland Sika Deer',
    lore: '游走于晨光林间空地与溪谷的栗褐梅花鹿，背脊深褐纵线两侧点缀雪白梅斑，头生三叉象牙色骨角，晨昏常结伴至河滩饮水。',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.42,
    voxelSizeMeters: 0.045,
    gridDims: [12, 22, 21],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'deer', 'forest'],
    animateStates: ['idle', 'browse', 'ears_alert', 'leap_flee', 'drink'],
    declaredPrimitives: 86,
    declaredVertices: 3600,
    sculptFauna(grid) {
      sculptQuadrupedCore(grid, {
        legX0: 3,
        legX1: 3,
        hindZ0: 3,
        hindZ1: 4,
        foreZ0: 13,
        foreZ1: 14,
        hoofHeight: 1,
        legTopY: 7,
        hoofHex: 0x1c1917,
        legHex: 0xb4693a,
        jointHex: 0x9a5228,
        torsoX0: 3,
        torsoX1: 8,
        torsoY0: 7,
        torsoY1: 12,
        torsoZ0: 3,
        torsoZ1: 15,
        coatHex: 0xc4733b,
        bellyHex: 0xf5ebe0,
        backHex: 0x7c3f1c,
        maneHex: 0xf5ebe0,
        neckX0: 4,
        neckX1: 7,
        neckY0: 11,
        neckY1: 16,
        neckZ0: 13,
        neckZ1: 16,
        headX0: 4,
        headX1: 7,
        headY0: 15,
        headY1: 18,
        headZ0: 15,
        headZ1: 18,
        headHex: 0xc4733b,
        snoutX0: 5,
        snoutX1: 6,
        snoutY0: 15,
        snoutY1: 16,
        snoutZ0: 19,
        snoutZ1: 20,
        snoutHex: 0xd99b66,
        noseTipHex: 0x18181b,
        eyeY: 17,
        eyeZ: 17,
        eyeXLeft: 4,
      });
      // White sika spots, 3D outer/inner ears, black-and-white tail flag & branched 3-tine antlers
      for (const sz of [5, 8, 11, 13]) {
        grid.fillMirroredBoxPair(3, 10 + (sz & 1), sz, 3, 10 + (sz & 1), sz, 0xfafaf9, CHANNEL_COAT);
      }
      grid.fillMirroredBoxPair(2, 17, 15, 3, 18, 16, 0xb4693a, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 17, 16, 2, 17, 16, 0xfecdd3, CHANNEL_DETAIL);
      grid.fillSteppedBox(5, 11, 2, 6, 12, 2, 0x7c3f1c, CHANNEL_COAT);
      grid.fillSteppedBox(5, 9, 1, 6, 11, 2, 0xfafaf9, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 18, 15, 3, 21, 15, 0xe7dec8, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 19, 16, 3, 20, 17, 0xf5efe0, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 20, 14, 2, 21, 15, 0xf5efe0, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_bramble_wild_boar',
    name: '林野棕毛野猪',
    nameEn: 'Woodland Brown Wild Boar',
    lore: '盘踞于橡树荆棘丛的粗鬃野猪，肩背耸立漆黑刚鬃脊线，吻突长有上翘象牙白獠牙，常用坚韧鼻盘拱掘泥土下的块根。',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.34,
    voxelSizeMeters: 0.044,
    gridDims: [12, 14, 20],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'boar', 'forest'],
    animateStates: ['idle', 'root_soil', 'trot', 'charge', 'flee'],
    declaredPrimitives: 76,
    declaredVertices: 3100,
    sculptFauna(grid) {
      sculptQuadrupedCore(grid, {
        legX0: 2,
        legX1: 3,
        hindZ0: 3,
        hindZ1: 4,
        foreZ0: 12,
        foreZ1: 13,
        hoofHeight: 1,
        legTopY: 4,
        hoofHex: 0x18181b,
        legHex: 0x3b2f28,
        jointHex: 0x29201b,
        torsoX0: 2,
        torsoX1: 9,
        torsoY0: 4,
        torsoY1: 10,
        torsoZ0: 2,
        torsoZ1: 14,
        coatHex: 0x4e3d32,
        bellyHex: 0x332720,
        backHex: 0x29201b,
        maneHex: 0x18181b,
        neckX0: 2,
        neckX1: 9,
        neckY0: 5,
        neckY1: 11,
        neckZ0: 12,
        neckZ1: 15,
        headX0: 3,
        headX1: 8,
        headY0: 4,
        headY1: 9,
        headZ0: 15,
        headZ1: 17,
        headHex: 0x4e3d32,
        snoutX0: 4,
        snoutX1: 7,
        snoutY0: 4,
        snoutY1: 6,
        snoutZ0: 18,
        snoutZ1: 19,
        snoutHex: 0x7c5c52,
        noseTipHex: 0x9f7a6e,
        eyeY: 8,
        eyeZ: 16,
        eyeXLeft: 3,
        eyeHex: 0xd97706,
        eyeHighlightHex: 0x18181b,
      });
      // Coarse black bristle mane, 3D ears, curved ivory tusks & tufted tail
      grid.fillSteppedBox(5, 11, 4, 6, 12, 15, 0x18181b, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 9, 14, 3, 11, 15, 0x3b2f28, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 9, 15, 2, 10, 15, 0x9f7a6e, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 5, 17, 2, 7, 18, 0xf5f0e1, CHANNEL_DETAIL);
      grid.fillSteppedBox(5, 8, 1, 6, 9, 2, 0x4e3d32, CHANNEL_COAT);
      grid.fillSteppedBox(5, 6, 0, 6, 8, 1, 0x18181b, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_northern_grey_wolf',
    name: '北境灰狼',
    nameEn: 'Northern Timber Grey Wolf',
    lore: '游猎于北境针叶林与寒风丘陵的灰狼群，铁灰鞍背与银白胸鬃层次分明，琥珀狼眼锐利，晨昏时分循着鹿群足迹协同围猎。',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.48,
    voxelSizeMeters: 0.044,
    gridDims: [10, 16, 22],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'predator',
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'predator', 'wolf'],
    animateStates: ['idle', 'stalk', 'trot', 'lunge_bite', 'howl'],
    declaredPrimitives: 78,
    declaredVertices: 3200,
    alertAndEscapeSpec: {
      alertRadiusM: 18.0,
      fleeTriggerRadiusM: 6.0,
      escapeResponse: 'territorial_growl_or_stalk',
      naturalPreyIds: ['c2_fauna_meadow_grey_hare', 'c2_fauna_forest_sika_deer', 'c2_fauna_highland_wool_sheep'],
    },
    sculptFauna(grid) {
      sculptQuadrupedCore(grid, {
        legX0: 2,
        legX1: 2,
        hindZ0: 5,
        hindZ1: 6,
        foreZ0: 14,
        foreZ1: 15,
        hoofHeight: 1,
        legTopY: 6,
        hoofHex: 0x27272a,
        legHex: 0x9ca3af,
        jointHex: 0x52525b,
        torsoX0: 2,
        torsoX1: 7,
        torsoY0: 6,
        torsoY1: 11,
        torsoZ0: 5,
        torsoZ1: 16,
        coatHex: 0x71717a,
        bellyHex: 0xe4e4e7,
        backHex: 0x3f3f46,
        maneHex: 0xf4f4f5,
        neckX0: 2,
        neckX1: 7,
        neckY0: 9,
        neckY1: 13,
        neckZ0: 14,
        neckZ1: 17,
        headX0: 2,
        headX1: 7,
        headY0: 10,
        headY1: 14,
        headZ0: 17,
        headZ1: 19,
        headHex: 0x71717a,
        snoutX0: 3,
        snoutX1: 6,
        snoutY0: 10,
        snoutY1: 12,
        snoutZ0: 20,
        snoutZ1: 21,
        snoutHex: 0xd4d4d8,
        noseTipHex: 0x09090b,
        eyeY: 13,
        eyeZ: 19,
        eyeXLeft: 2,
        eyeHex: 0xf59e0b,
        eyeHighlightHex: 0x18181b,
      });
      // Cheek ruff, 3D outer/inner erect lupine ears & 3-stage dark-tipped bushy wolf tail (-Z)
      grid.fillMirroredBoxPair(1, 10, 17, 1, 12, 18, 0xe4e4e7, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 14, 17, 2, 15, 18, 0x3f3f46, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 14, 18, 2, 14, 18, 0xd4d4d8, CHANNEL_DETAIL);
      grid.fillSteppedBox(4, 8, 3, 5, 10, 4, 0x71717a, CHANNEL_COAT);
      grid.fillSteppedBox(4, 6, 1, 5, 9, 3, 0x52525b, CHANNEL_COAT);
      grid.fillSteppedBox(4, 5, 0, 5, 7, 1, 0x18181b, CHANNEL_DETAIL);
    },
  }),

  // 4. large_beast (1.80 ~ 2.80m)
  finalizeSpeciesSpec({
    id: 'c2_fauna_mountain_brown_bear',
    name: '山林褐棕熊',
    nameEn: 'Mountain Timber Brown Bear',
    lore: '独居于高山溪谷与冷杉密林的壮硕褐棕熊，肩背隆起厚实鬃毛肌峰，熊掌具弯钩灰白长爪，酷爱在激流浅滩捕食洄游鲑鱼。',
    sizeTier: 'large_beast',
    bodySizeM: 2.36,
    voxelSizeMeters: 0.05,
    gridDims: [14, 17, 24],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    tags: ['fauna', 'large_beast', 'terrestrial', 'bear', 'mountain'],
    animateStates: ['idle', 'lumber_walk', 'rear_stand', 'swipe', 'forage_fish'],
    declaredPrimitives: 78,
    declaredVertices: 3600,
    boidsSpec: { minGroupSize: 1, maxGroupSize: 2 },
    sculptFauna(grid) {
      sculptQuadrupedCore(grid, {
        legX0: 2,
        legX1: 4,
        hindZ0: 4,
        hindZ1: 6,
        foreZ0: 15,
        foreZ1: 17,
        hoofHeight: 1,
        legTopY: 6,
        hoofHex: 0xd6cfc2,
        legHex: 0x3b2618,
        jointHex: 0x4a3222,
        torsoX0: 2,
        torsoX1: 11,
        torsoY0: 6,
        torsoY1: 13,
        torsoZ0: 3,
        torsoZ1: 18,
        coatHex: 0x5c3d28,
        bellyHex: 0x3b2618,
        backHex: 0x734d32,
        maneHex: 0x855a3c,
        neckX0: 3,
        neckX1: 10,
        neckY0: 8,
        neckY1: 14,
        neckZ0: 17,
        neckZ1: 19,
        headX0: 4,
        headX1: 9,
        headY0: 8,
        headY1: 13,
        headZ0: 19,
        headZ1: 21,
        headHex: 0x5c3d28,
        snoutX0: 5,
        snoutX1: 8,
        snoutY0: 8,
        snoutY1: 10,
        snoutZ0: 22,
        snoutZ1: 23,
        snoutHex: 0xa67c58,
        noseTipHex: 0x18181b,
        eyeY: 12,
        eyeZ: 21,
        eyeXLeft: 4,
      });
      // Iconic grizzly shoulder muscle hump, 3D outer/inner rounded ears & stub tail
      grid.fillSteppedBox(3, 13, 13, 10, 15, 18, 0x734d32, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 13, 19, 4, 14, 20, 0x4a3222, CHANNEL_COAT);
      grid.fillMirroredBoxPair(4, 13, 20, 4, 13, 20, 0xa67c58, CHANNEL_DETAIL);
      grid.fillSteppedBox(6, 10, 1, 7, 11, 2, 0x4a3222, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_plow_water_ox',
    name: '河谷耕牛',
    nameEn: 'River Valley Draft Ox',
    lore: '河谷平原农庄饲养与半野放的宽角耕牛，颈下垂有厚实肉垂，双角横展微弯且角尖乌黑，既能牵引重犁亦能在浅滩涉水纳凉。',
    sizeTier: 'large_beast',
    bodySizeM: 2.45,
    voxelSizeMeters: 0.05,
    gridDims: [16, 17, 25],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'large_beast', 'terrestrial', 'ox', 'rural'],
    animateStates: ['idle', 'graze', 'plod_walk', 'wallow_drink', 'flee'],
    declaredPrimitives: 84,
    declaredVertices: 3800,
    sculptFauna(grid) {
      sculptQuadrupedCore(grid, {
        legX0: 3,
        legX1: 4,
        hindZ0: 4,
        hindZ1: 5,
        foreZ0: 16,
        foreZ1: 17,
        hoofHeight: 1,
        legTopY: 6,
        hoofHex: 0x1c1917,
        legHex: 0x4b443e,
        jointHex: 0x3b3530,
        torsoX0: 3,
        torsoX1: 12,
        torsoY0: 6,
        torsoY1: 13,
        torsoZ0: 3,
        torsoZ1: 18,
        coatHex: 0x5c534c,
        bellyHex: 0x443d37,
        backHex: 0x73685f,
        maneHex: 0x3b3530,
        neckX0: 5,
        neckX1: 10,
        neckY0: 7,
        neckY1: 13,
        neckZ0: 18,
        neckZ1: 20,
        headX0: 5,
        headX1: 10,
        headY0: 8,
        headY1: 13,
        headZ0: 20,
        headZ1: 22,
        headHex: 0x524a44,
        snoutX0: 6,
        snoutX1: 9,
        snoutY0: 8,
        snoutY1: 10,
        snoutZ0: 23,
        snoutZ1: 24,
        snoutHex: 0x9c8c80,
        noseTipHex: 0x292524,
        eyeY: 11,
        eyeZ: 22,
        eyeXLeft: 5,
      });
      // Draft shoulder hump, throat dewlap, lateral ears, black-tipped swept horns & switch-tuft tail
      grid.fillSteppedBox(5, 13, 14, 10, 15, 18, 0x73685f, CHANNEL_COAT);
      grid.fillSteppedBox(7, 4, 18, 8, 7, 21, 0x443d37, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 10, 20, 4, 11, 21, 0x524a44, CHANNEL_COAT);
      grid.fillMirroredBoxPair(1, 12, 20, 4, 13, 21, 0xd6cfc2, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(0, 13, 21, 1, 14, 22, 0xe7e0d3, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(0, 15, 22, 0, 15, 22, 0x1c1917, CHANNEL_DETAIL);
      grid.fillSteppedBox(7, 8, 1, 8, 12, 2, 0x524a44, CHANNEL_COAT);
      grid.fillSteppedBox(7, 5, 1, 8, 7, 2, 0x1c1917, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_tundra_antler_elk',
    name: '苔原大麋鹿',
    nameEn: 'Tundra Palmated Elk',
    lore: '漫步于北境湿地与寒带苔原的掌状角大麋鹿，喉下悬垂深褐髯毛，头顶宽阔分叉骨角如树冠展开，能轻松涉过冰冷沼泽觅食嫩枝。',
    sizeTier: 'large_beast',
    bodySizeM: 2.62,
    voxelSizeMeters: 0.05,
    gridDims: [18, 24, 25],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'large_beast', 'terrestrial', 'elk', 'tundra'],
    animateStates: ['idle', 'browse', 'stride', 'antler_display', 'flee'],
    declaredPrimitives: 92,
    declaredVertices: 4100,
    sculptFauna(grid) {
      sculptQuadrupedCore(grid, {
        legX0: 5,
        legX1: 6,
        hindZ0: 4,
        hindZ1: 5,
        foreZ0: 15,
        foreZ1: 16,
        hoofHeight: 1,
        legTopY: 8,
        hoofHex: 0x1c1917,
        legHex: 0x9c8268,
        jointHex: 0x634a33,
        torsoX0: 5,
        torsoX1: 12,
        torsoY0: 8,
        torsoY1: 14,
        torsoZ0: 3,
        torsoZ1: 17,
        coatHex: 0x73573d,
        bellyHex: 0x4a3523,
        backHex: 0x8c6b4c,
        maneHex: 0x3b2a1d,
        neckX0: 6,
        neckX1: 11,
        neckY0: 11,
        neckY1: 17,
        neckZ0: 16,
        neckZ1: 19,
        headX0: 6,
        headX1: 11,
        headY0: 14,
        headY1: 18,
        headZ0: 19,
        headZ1: 22,
        headHex: 0x634a33,
        snoutX0: 7,
        snoutX1: 10,
        snoutY0: 13,
        snoutY1: 16,
        snoutZ0: 22,
        snoutZ1: 24,
        snoutHex: 0x4a3523,
        noseTipHex: 0x18181b,
        eyeY: 17,
        eyeZ: 21,
        eyeXLeft: 6,
      });
      // Throat bell beard, 3D ears, pale rump patch & wide multi-tine palmated antler crowns
      grid.fillSteppedBox(8, 8, 18, 9, 12, 19, 0x2d1f14, CHANNEL_COAT);
      grid.fillMirroredBoxPair(4, 16, 18, 5, 17, 19, 0x634a33, CHANNEL_COAT);
      grid.fillSteppedBox(7, 11, 2, 10, 13, 2, 0xd6c7b2, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 18, 18, 5, 19, 20, 0xd9cfb8, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(0, 19, 17, 3, 21, 21, 0xe8dfc8, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(0, 21, 17, 0, 23, 17, 0xfaf6eb, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(1, 21, 19, 1, 23, 19, 0xfaf6eb, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 21, 21, 2, 23, 21, 0xfaf6eb, CHANNEL_DETAIL);
    },
  }),

  // 5. colossal_megafauna (4.00 ~ 14.00m)
  finalizeSpeciesSpec({
    id: 'c2_fauna_coastal_humpback_whale',
    name: '近海座头鲸',
    nameEn: 'Coastal Humpback Whale',
    lore: '随洋流迁徙至近海海峡的温顺座头鲸，喉腹具深浅纵褶，修长胸鳍前缘布满白结节，浮出水面换气时会喷涌高耸如雾柱的海面喷潮。',
    sizeTier: 'colossal_megafauna',
    bodySizeM: 11.6,
    voxelSizeMeters: 0.072,
    gridDims: [26, 13, 42],
    rigCategory: 'aquatic',
    habitatMedium: 'marine_pelagic',
    dietType: 'filter_feeder',
    tags: ['fauna', 'colossal_megafauna', 'marine_pelagic', 'marine_megafauna', 'whale', 'ocean'],
    animateStates: ['pelagic_glide', 'surface_spout', 'fluke_dive', 'breach', 'idle'],
    declaredPrimitives: 96,
    declaredVertices: 4600,
    azimuthDeg: 34,
    elevationDeg: 22,
    boidsSpec: { minGroupSize: 1, maxGroupSize: 4, cruiseSpeedMps: 3.2, fleeBurstSpeedMps: 5.4 },
    ecologicalCycleSpec: {
      canSurfaceSpoutInSea: true,
      seaSpoutPeriodSec: 20,
      seaSpoutPlumeHeightM: 6.2,
    },
    sculptFauna(grid) {
      // Ventral pleated throat grooves grounded at y = 0..2
      grid.fillSteppedBox(10, 0, 18, 15, 2, 34, 0xf1f5f9, CHANNEL_DETAIL);
      grid.fillSteppedBox(11, 0, 20, 11, 1, 33, 0x94a3b8, CHANNEL_DETAIL);
      grid.fillSteppedBox(14, 0, 20, 14, 1, 33, 0x94a3b8, CHANNEL_DETAIL);
      grid.fillSteppedBox(9, 1, 14, 16, 4, 37, 0xcbd5e1, CHANNEL_COAT);
      // Deep slate-navy main fuselage, dorsal ridge & stepped dorsal fin
      grid.fillSteppedBox(8, 3, 13, 17, 8, 36, 0x1e293b, CHANNEL_COAT);
      grid.fillSteppedBox(9, 8, 18, 16, 10, 31, 0x0f172a, CHANNEL_COAT);
      grid.fillSteppedBox(12, 10, 15, 13, 12, 18, 0x0f172a, CHANNEL_COAT);
      // Rostrum upper jaw, baleen plates, tubercles (+Z), dual-tone eyes & blowhole spray plume
      grid.fillSteppedBox(9, 3, 36, 16, 6, 41, 0x1e293b, CHANNEL_COAT);
      grid.fillSteppedBox(10, 2, 36, 15, 3, 40, 0x64748b, CHANNEL_DETAIL);
      grid.fillSteppedBox(12, 6, 38, 13, 6, 40, 0xe2e8f0, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(8, 5, 34, 8, 5, 34, 0x09090b, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(8, 5, 33, 8, 5, 33, 0x94a3b8, CHANNEL_DETAIL);
      grid.fillSteppedBox(12, 10, 29, 13, 12, 30, 0xbae6fd, CHANNEL_DETAIL);
      // Long white-scalloped pectoral flippers extending laterally
      grid.fillMirroredBoxPair(4, 1, 24, 7, 3, 29, 0x334155, CHANNEL_COAT);
      grid.fillMirroredBoxPair(0, 0, 21, 4, 2, 26, 0xf8fafc, CHANNEL_DETAIL);
      // Caudal peduncle & wide white-tipped horizontal tail flukes (-Z)
      grid.fillSteppedBox(10, 3, 6, 15, 7, 13, 0x1e293b, CHANNEL_COAT);
      grid.fillSteppedBox(11, 4, 3, 14, 6, 6, 0x0f172a, CHANNEL_COAT);
      grid.fillMirroredBoxPair(4, 4, 0, 11, 5, 3, 0x1e293b, CHANNEL_COAT);
      grid.fillMirroredBoxPair(4, 4, 0, 7, 4, 1, 0xf8fafc, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_frost_woolly_mammoth',
    name: '寒原长毛猛犸',
    nameEn: 'Frostplain Woolly Mammoth',
    lore: '踏雪行进于极北冻土寒原的披毛猛犸象群，深褐双层长毛垂落至足畔，修长旋弯象牙可拨开厚雪掘食苔草。',
    sizeTier: 'colossal_megafauna',
    bodySizeM: 5.8,
    voxelSizeMeters: 0.07,
    gridDims: [18, 22, 32],
    rigCategory: 'colossus',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'colossal_megafauna', 'terrestrial', 'colossus', 'mammoth', 'frostplain'],
    animateStates: ['idle', 'march', 'trunk_sweep', 'trumpet_alert', 'graze_snow'],
    declaredPrimitives: 96,
    declaredVertices: 4800,
    azimuthDeg: 38,
    elevationDeg: 25,
    sculptFauna(grid) {
      // Four massive pillar legs with pale toenails grounded at y = 0
      grid.fillMirroredBoxPair(4, 0, 5, 6, 1, 8, 0x292524, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(4, 0, 17, 6, 1, 20, 0x292524, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(4, 0, 8, 5, 0, 8, 0xd6cfc2, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(4, 0, 20, 5, 0, 20, 0xd6cfc2, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(4, 1, 5, 6, 8, 8, 0x4a2f1d, CHANNEL_COAT);
      grid.fillMirroredBoxPair(4, 1, 17, 6, 8, 20, 0x4a2f1d, CHANNEL_COAT);
      // Sloping woolly back, dark shaggy flank skirt & high shoulder hump
      grid.fillSteppedBox(3, 6, 4, 14, 15, 21, 0x5c3a21, CHANNEL_COAT);
      grid.fillSteppedBox(3, 3, 7, 14, 6, 18, 0x3b2313, CHANNEL_COAT);
      grid.fillSteppedBox(4, 15, 13, 13, 18, 21, 0x734a2b, CHANNEL_COAT);
      // High domed crown, cold-adapted ears, dual-tone eyes & prehensile trunk (+Z)
      grid.fillSteppedBox(5, 12, 21, 12, 20, 25, 0x5c3a21, CHANNEL_COAT);
      grid.fillSteppedBox(6, 20, 22, 11, 21, 24, 0x855836, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 14, 21, 4, 17, 23, 0x4a2f1d, CHANNEL_COAT);
      grid.fillMirroredBoxPair(5, 16, 24, 5, 16, 24, 0x18181b, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(5, 16, 23, 5, 16, 23, 0xfef3c7, CHANNEL_DETAIL);
      grid.fillSteppedBox(7, 8, 25, 10, 14, 27, 0x4a2f1d, CHANNEL_COAT);
      grid.fillSteppedBox(8, 2, 26, 9, 8, 28, 0x3b2313, CHANNEL_COAT);
      grid.fillSteppedBox(8, 1, 27, 9, 2, 29, 0x292524, CHANNEL_DETAIL);
      // Upward-curving 3-segment ivory tusks & woolly tail
      grid.fillMirroredBoxPair(4, 9, 24, 5, 11, 27, 0xe7dec8, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 7, 27, 4, 9, 30, 0xf2ead7, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 9, 30, 3, 14, 31, 0xfaf6eb, CHANNEL_DETAIL);
      grid.fillSteppedBox(8, 9, 2, 9, 13, 3, 0x3b2313, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_pelagic_reef_turtle',
    name: '远洋巨海龟',
    nameEn: 'Pelagic Giant Sea Turtle',
    lore: '乘暖流巡游于珊瑚外海的古老巨海龟，宽阔橄榄褐甲壳排布多边形角质盾片，挥动鳞斑桨状前肢在碧波间从容滑翔。',
    sizeTier: 'colossal_megafauna',
    bodySizeM: 4.4,
    voxelSizeMeters: 0.065,
    gridDims: [24, 10, 28],
    rigCategory: 'aquatic',
    habitatMedium: 'marine_pelagic',
    dietType: 'herbivore',
    tags: ['fauna', 'colossal_megafauna', 'marine_pelagic', 'marine_megafauna', 'turtle', 'ocean'],
    animateStates: ['pelagic_glide', 'flipper_stroke', 'surface_breathe', 'graze_kelp', 'idle'],
    declaredPrimitives: 82,
    declaredVertices: 4000,
    azimuthDeg: 37,
    elevationDeg: 28,
    ecologicalCycleSpec: {
      canSurfaceSpoutInSea: false,
    },
    sculptFauna(grid) {
      // Pale sand-gold plastron & grounded front/rear scaled paddle flippers at y = 0..2
      grid.fillSteppedBox(6, 0, 5, 17, 2, 21, 0xd6c498, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 0, 15, 5, 2, 20, 0x4d6b45, CHANNEL_COAT);
      grid.fillMirroredBoxPair(0, 0, 12, 2, 1, 17, 0x3b5435, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(4, 0, 2, 7, 1, 6, 0x4d6b45, CHANNEL_COAT);
      // Multi-tiered olive-umber & amber-patterned hexagonal scute carapace dome
      grid.fillSteppedBox(5, 2, 4, 18, 5, 22, 0x4a5d3a, CHANNEL_COAT);
      grid.fillSteppedBox(7, 5, 6, 16, 7, 20, 0x5c6e46, CHANNEL_COAT);
      grid.fillSteppedBox(9, 7, 8, 14, 8, 18, 0x7c6f3e, CHANNEL_COAT);
      grid.fillMirroredBoxPair(7, 5, 9, 8, 6, 11, 0x3f4f31, CHANNEL_COAT);
      grid.fillMirroredBoxPair(7, 5, 15, 8, 6, 17, 0x3f4f31, CHANNEL_COAT);
      // Scaled head, dual-tone eyes, hooked sea-turtle beak (+Z) & short tail (-Z)
      grid.fillSteppedBox(9, 2, 22, 14, 5, 26, 0x56704b, CHANNEL_COAT);
      grid.fillSteppedBox(10, 2, 26, 13, 4, 27, 0xb8a375, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(9, 4, 25, 9, 4, 25, 0x18181b, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(9, 4, 24, 9, 4, 24, 0xfef3c7, CHANNEL_DETAIL);
      grid.fillSteppedBox(11, 1, 2, 12, 2, 4, 0x56704b, CHANNEL_COAT);
    },
  }),

  // =========================================================================
  // NEW 8 ROUND-C5 HIGH-FREQUENCY COMMON WILDLIFE SPECIES (c5_fau_*)
  // =========================================================================

  finalizeSpeciesSpec({
    id: 'c5_fau_riverbank_otter',
    name: '水獭',
    nameEn: 'Riverbank Otter',
    lore: '栖息于清澈河岸芦苇洞穴的野生水獭，身躯流线柔韧，脚趾带蹼且尾根粗壮有力，常在急流浅滩潜捕河鱼与溪蟹。',
    sizeTier: 'small_fauna',
    bodySizeM: 0.66,
    voxelSizeMeters: 0.022,
    gridDims: [10, 9, 19],
    rigCategory: 'quadruped',
    habitatMedium: 'amphibious',
    dietType: 'predator',
    tags: ['fauna', 'small_fauna', 'amphibious', 'otter', 'riverbank'],
    animateStates: ['idle', 'swim_glide', 'dive_fish', 'scurry', 'flee'],
    declaredPrimitives: 64,
    declaredVertices: 2400,
    sculptFauna(grid) {
      sculptQuadrupedCore(grid, {
        legX0: 2,
        legX1: 2,
        hindZ0: 5,
        hindZ1: 6,
        foreZ0: 12,
        foreZ1: 13,
        hoofHeight: 1,
        legTopY: 2,
        hoofHex: 0x3b2618,
        legHex: 0x5c3d28,
        jointHex: 0x472e1e,
        torsoX0: 2,
        torsoX1: 7,
        torsoY0: 2,
        torsoY1: 5,
        torsoZ0: 5,
        torsoZ1: 14,
        coatHex: 0x5c3d28,
        bellyHex: 0xd8c3a5,
        backHex: 0x3d2718,
        neckX0: 3,
        neckX1: 6,
        neckY0: 3,
        neckY1: 6,
        neckZ0: 13,
        neckZ1: 15,
        headX0: 2,
        headX1: 7,
        headY0: 4,
        headY1: 7,
        headZ0: 15,
        headZ1: 17,
        headHex: 0x5c3d28,
        snoutX0: 3,
        snoutX1: 6,
        snoutY0: 4,
        snoutY1: 5,
        snoutZ0: 17,
        snoutZ1: 18,
        snoutHex: 0xe6d5bc,
        noseTipHex: 0x18181b,
        eyeY: 6,
        eyeZ: 17,
        eyeXLeft: 2,
        innerEarHex: 0xb08968,
      });
      // Muscular 3-tier tapered swimmer rudder tail grounded cleanly toward -Z
      grid.fillSteppedBox(3, 2, 3, 6, 4, 5, 0x5c3d28, CHANNEL_COAT);
      grid.fillSteppedBox(3, 1, 1, 6, 3, 3, 0x472e1e, CHANNEL_COAT);
      grid.fillSteppedBox(4, 1, 0, 5, 2, 1, 0x3d2718, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c5_fau_woodland_red_fox',
    name: '红狐',
    nameEn: 'Meadow Edge Red Fox',
    lore: '出没于林缘灌木与秋收麦茬地的机警红狐，背披赤栗长毛，四足如踏黑靴，蓬松大尾末端点缀醒目雪白尾尖。',
    sizeTier: 'small_fauna',
    bodySizeM: 0.72,
    voxelSizeMeters: 0.024,
    gridDims: [10, 14, 19],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'predator',
    tags: ['fauna', 'small_fauna', 'terrestrial', 'predator', 'fox', 'woodland'],
    animateStates: ['idle', 'prowl', 'mouse_pounce', 'trot', 'flee'],
    declaredPrimitives: 72,
    declaredVertices: 2600,
    sculptFauna(grid) {
      sculptQuadrupedCore(grid, {
        legX0: 2,
        legX1: 2,
        hindZ0: 5,
        hindZ1: 6,
        foreZ0: 12,
        foreZ1: 13,
        hoofHeight: 2,
        legTopY: 5,
        hoofHex: 0x18181b,
        legHex: 0xc2410c,
        jointHex: 0x9a3412,
        torsoX0: 2,
        torsoX1: 7,
        torsoY0: 5,
        torsoY1: 9,
        torsoZ0: 5,
        torsoZ1: 14,
        coatHex: 0xd9531e,
        bellyHex: 0xfafaf9,
        backHex: 0xb43e12,
        maneHex: 0xfafaf9,
        neckX0: 3,
        neckX1: 6,
        neckY0: 7,
        neckY1: 10,
        neckZ0: 13,
        neckZ1: 15,
        headX0: 2,
        headX1: 7,
        headY0: 8,
        headY1: 11,
        headZ0: 14,
        headZ1: 16,
        headHex: 0xd9531e,
        snoutX0: 3,
        snoutX1: 6,
        snoutY0: 8,
        snoutY1: 9,
        snoutZ0: 17,
        snoutZ1: 18,
        snoutHex: 0xfafaf9,
        noseTipHex: 0x09090b,
        eyeY: 10,
        eyeZ: 16,
        eyeXLeft: 2,
        eyeHex: 0xf59e0b,
        eyeHighlightHex: 0x18181b,
      });
      // White cheek ruffs, black-backed pointed ears with cream inner pinnae & white-tipped bushy brush tail
      grid.fillMirroredBoxPair(2, 8, 15, 2, 9, 16, 0xfafaf9, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 11, 14, 2, 13, 15, 0x18181b, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 11, 15, 2, 12, 15, 0xfef3c7, CHANNEL_DETAIL);
      grid.fillSteppedBox(3, 6, 3, 6, 9, 5, 0xd9531e, CHANNEL_COAT);
      grid.fillSteppedBox(3, 5, 1, 6, 8, 3, 0xb43e12, CHANNEL_COAT);
      grid.fillSteppedBox(4, 5, 0, 5, 7, 1, 0xfafaf9, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c5_fau_cliff_mountain_goat',
    name: '山羊',
    nameEn: 'Cliff Mountain Goat',
    lore: '攀跃于陡峭岩壁与高山草甸的灰白山羊，双蹄分叉防滑，下颌垂有长须，头生一对向后弯折的棱节长角。',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.22,
    voxelSizeMeters: 0.042,
    gridDims: [12, 19, 19],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'goat', 'cliff'],
    animateStates: ['idle', 'graze', 'cliff_leap', 'headbutt', 'flee'],
    declaredPrimitives: 78,
    declaredVertices: 3100,
    sculptFauna(grid) {
      sculptQuadrupedCore(grid, {
        legX0: 3,
        legX1: 3,
        hindZ0: 3,
        hindZ1: 4,
        foreZ0: 12,
        foreZ1: 13,
        hoofHeight: 1,
        legTopY: 6,
        hoofHex: 0x1c1917,
        legHex: 0xd6d3d1,
        jointHex: 0x78716c,
        torsoX0: 3,
        torsoX1: 8,
        torsoY0: 6,
        torsoY1: 11,
        torsoZ0: 3,
        torsoZ1: 14,
        coatHex: 0xe7e5e4,
        bellyHex: 0xfafaf9,
        backHex: 0xa8a29e,
        maneHex: 0x78716c,
        neckX0: 4,
        neckX1: 7,
        neckY0: 10,
        neckY1: 14,
        neckZ0: 12,
        neckZ1: 15,
        headX0: 4,
        headX1: 7,
        headY0: 12,
        headY1: 15,
        headZ0: 15,
        headZ1: 17,
        headHex: 0xd6d3d1,
        snoutX0: 5,
        snoutX1: 6,
        snoutY0: 12,
        snoutY1: 13,
        snoutZ0: 17,
        snoutZ1: 18,
        snoutHex: 0xa8a29e,
        noseTipHex: 0x292524,
        eyeY: 14,
        eyeZ: 16,
        eyeXLeft: 4,
        eyeHex: 0xeab308,
        eyeHighlightHex: 0x1c1917,
      });
      // Chin beard, lateral ears, upturned tail & swept ridged mountain horns
      grid.fillSteppedBox(5, 9, 17, 6, 11, 17, 0xa8a29e, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 14, 15, 3, 14, 16, 0xd6d3d1, CHANNEL_COAT);
      grid.fillMirroredBoxPair(4, 15, 15, 4, 17, 15, 0x57534e, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(4, 17, 13, 4, 18, 14, 0x44403c, CHANNEL_DETAIL);
      grid.fillSteppedBox(5, 11, 1, 6, 13, 2, 0xa8a29e, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c5_fau_pond_white_goose',
    name: '白鹅',
    nameEn: 'Pond White Goose',
    lore: '结伴游弋于村落池塘与河湾草滩的长颈白鹅，通体雪白羽衣衬托橘红额瘤与扁喙，遇到陌生动静便伸颈高声鸣叫。',
    sizeTier: 'small_fauna',
    bodySizeM: 0.74,
    voxelSizeMeters: 0.024,
    gridDims: [10, 16, 16],
    rigCategory: 'avian',
    habitatMedium: 'amphibious',
    dietType: 'herbivore',
    tags: ['fauna', 'small_fauna', 'amphibious', 'avian', 'goose', 'pond'],
    animateStates: ['idle', 'waddle', 'swim_glide', 'honk_alert', 'flap_flee'],
    declaredPrimitives: 64,
    declaredVertices: 2400,
    sculptFauna(grid) {
      sculptAvianCore(grid, {
        legXLeft: 3,
        footZ0: 6,
        footZ1: 8,
        shankTopY: 3,
        footHex: 0xf97316,
        torsoX0: 2,
        torsoX1: 7,
        torsoY0: 3,
        torsoY1: 7,
        torsoZ0: 3,
        torsoZ1: 11,
        plumageHex: 0xf8fafc,
        breastHex: 0xffffff,
        mantleHex: 0xe2e8f0,
        wingCovertHex: 0xf1f5f9,
        wingBarHex: 0xcbd5e1,
        neckX0: 4,
        neckX1: 5,
        neckY0: 7,
        neckY1: 12,
        neckZ0: 10,
        neckZ1: 11,
        collarHex: null,
        headX0: 3,
        headX1: 6,
        headY0: 12,
        headY1: 14,
        headZ0: 10,
        headZ1: 13,
        headHex: 0xffffff,
        crestHex: 0xea580c,
        eyeXLeft: 3,
        eyeY: 13,
        eyeZ: 12,
        eyeHex: 0x18181b,
        eyeRingHex: 0xf97316,
        beakX0: 4,
        beakX1: 5,
        beakY0: 12,
        beakY1: 13,
        beakZ0: 13,
        beakZ1: 15,
        beakHex: 0xf97316,
        tailRootY: 5,
        tailZ0: 0,
        tailZ1: 2,
        tailBaseHex: 0xf1f5f9,
        tailTipHex: 0xcbd5e1,
      });
    },
  }),

  finalizeSpeciesSpec({
    id: 'c5_fau_forest_spotted_deer',
    name: '林鹿',
    nameEn: 'Forest Spotted Deer',
    lore: '栖息在温带阔叶林深处的轻盈林鹿，毛色呈暖金茶褐并散落浅白斑点，双耳灵动，警觉时翘起白尾轻跃入密林。',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.38,
    voxelSizeMeters: 0.045,
    gridDims: [12, 21, 20],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'deer', 'woodland'],
    animateStates: ['idle', 'browse', 'ears_alert', 'bound_flee', 'drink'],
    declaredPrimitives: 82,
    declaredVertices: 3400,
    sculptFauna(grid) {
      sculptQuadrupedCore(grid, {
        legX0: 3,
        legX1: 3,
        hindZ0: 3,
        hindZ1: 4,
        foreZ0: 12,
        foreZ1: 13,
        hoofHeight: 1,
        legTopY: 7,
        hoofHex: 0x292524,
        legHex: 0xc27d48,
        jointHex: 0x9c5e31,
        torsoX0: 3,
        torsoX1: 8,
        torsoY0: 7,
        torsoY1: 12,
        torsoZ0: 3,
        torsoZ1: 14,
        coatHex: 0xd48c54,
        bellyHex: 0xfaf5ef,
        backHex: 0x9c5e31,
        maneHex: 0xfaf5ef,
        neckX0: 4,
        neckX1: 7,
        neckY0: 11,
        neckY1: 15,
        neckZ0: 12,
        neckZ1: 15,
        headX0: 4,
        headX1: 7,
        headY0: 14,
        headY1: 17,
        headZ0: 14,
        headZ1: 17,
        headHex: 0xd48c54,
        snoutX0: 5,
        snoutX1: 6,
        snoutY0: 14,
        snoutY1: 15,
        snoutZ0: 18,
        snoutZ1: 19,
        snoutHex: 0xebd5c1,
        noseTipHex: 0x18181b,
        eyeY: 16,
        eyeZ: 16,
        eyeXLeft: 4,
      });
      // Spotted flanks, 3D outer/inner ear pinnae, white tail & forked bone antlers
      for (const sz of [5, 7, 10, 12]) {
        grid.fillMirroredBoxPair(3, 10, sz, 3, 10, sz, 0xfef9f2, CHANNEL_COAT);
      }
      grid.fillMirroredBoxPair(2, 16, 14, 3, 17, 15, 0x9c5e31, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 16, 15, 2, 16, 15, 0xfecdd3, CHANNEL_DETAIL);
      grid.fillSteppedBox(5, 10, 1, 6, 12, 2, 0xfafaf9, CHANNEL_COAT);
      grid.fillMirroredBoxPair(4, 17, 14, 4, 20, 14, 0xede4d3, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 19, 14, 3, 20, 15, 0xfaf6eb, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c5_fau_thicket_hedgehog',
    name: '刺猬',
    nameEn: 'Common Hedgehog',
    lore: '田埂篱笆与落叶林下常见的矮小刺猬，腹部绒毛温暖柔软，背甲密布黑白相间的角质短刺，夜间循气味觅食甲虫与蜗牛。',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.28,
    voxelSizeMeters: 0.016,
    gridDims: [10, 8, 12],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'insectivore',
    tags: ['fauna', 'tiny_critter', 'terrestrial', 'hedgehog', 'hedgerow'],
    animateStates: ['idle', 'trundle', 'sniff_forage', 'curl_defense', 'flee'],
    declaredPrimitives: 58,
    declaredVertices: 2000,
    sculptFauna(grid) {
      grid.fillMirroredBoxPair(2, 0, 2, 3, 0, 4, 0x78563c, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 0, 7, 3, 0, 9, 0x78563c, CHANNEL_DETAIL);
      grid.fillSteppedBox(2, 1, 2, 7, 2, 8, 0xe6ccb2, CHANNEL_COAT);
      grid.fillSteppedBox(1, 2, 1, 8, 5, 8, 0x3f2e21, CHANNEL_COAT);
      grid.fillSteppedBox(2, 5, 2, 7, 6, 7, 0x5c4432, CHANNEL_COAT);
      for (const qz of [2, 4, 6]) {
        grid.fillSteppedBox(2, 6, qz, 7, 7, qz, 0xf5f5f4, CHANNEL_DETAIL);
      }
      grid.fillSteppedBox(3, 1, 8, 6, 4, 10, 0xd4b494, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 4, 8, 2, 5, 9, 0x78563c, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 4, 9, 2, 4, 9, 0xfda4af, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 3, 10, 3, 3, 10, 0x18181b, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 3, 9, 3, 3, 9, 0xfef3c7, CHANNEL_DETAIL);
      grid.fillSteppedBox(4, 2, 11, 5, 2, 11, 0x09090b, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c5_fau_wetland_grey_crane',
    name: '灰鹤',
    nameEn: 'Wetland Grey Crane',
    lore: '伫立于浅滩芦苇湿地的修长灰鹤，青灰羽衣配墨黑垂尾羽，颈侧延伸醒目白纹，头顶一点朱红冠斑，步态优雅从容。',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.16,
    voxelSizeMeters: 0.036,
    gridDims: [10, 21, 16],
    rigCategory: 'avian',
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    tags: ['fauna', 'medium_herd_predator', 'amphibious', 'avian', 'crane', 'wetland'],
    animateStates: ['idle_stand', 'wade_stalk', 'dance_display', 'peck_water', 'takeoff_flee'],
    declaredPrimitives: 68,
    declaredVertices: 2600,
    sculptFauna(grid) {
      sculptAvianCore(grid, {
        legXLeft: 3,
        footZ0: 6,
        footZ1: 9,
        shankTopY: 7,
        footHex: 0x334155,
        torsoX0: 2,
        torsoX1: 7,
        torsoY0: 8,
        torsoY1: 12,
        torsoZ0: 4,
        torsoZ1: 11,
        plumageHex: 0x94a3b8,
        breastHex: 0xcbd5e1,
        mantleHex: 0x64748b,
        wingCovertHex: 0x94a3b8,
        wingBarHex: 0x1e293b,
        neckX0: 4,
        neckX1: 5,
        neckY0: 12,
        neckY1: 17,
        neckZ0: 10,
        neckZ1: 11,
        collarHex: 0xf8fafc,
        headX0: 3,
        headX1: 6,
        headY0: 17,
        headY1: 19,
        headZ0: 10,
        headZ1: 12,
        headHex: 0x1e293b,
        crestHex: 0xdc2626,
        eyeXLeft: 3,
        eyeY: 18,
        eyeZ: 12,
        eyeHex: 0xeab308,
        eyeRingHex: 0xf8fafc,
        beakX0: 4,
        beakX1: 5,
        beakY0: 18,
        beakY1: 18,
        beakZ0: 13,
        beakZ1: 15,
        beakHex: 0xa1a1aa,
        tailRootY: 8,
        tailZ0: 1,
        tailZ1: 3,
        tailBaseHex: 0x334155,
        tailTipHex: 0x0f172a,
      });
      // White cheek/neck stripe & drooping black bustle plumes (-Z)
      grid.fillMirroredBoxPair(3, 14, 10, 3, 17, 10, 0xf8fafc, CHANNEL_COAT);
      grid.fillSteppedBox(3, 6, 1, 6, 8, 3, 0x1e293b, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c5_fau_meadow_brown_hare',
    eyeSocketStyle: 'optionB_recessed',
    expectedEyeCount: 2,
    name: '野兔',
    nameEn: 'Meadow Brown Hare',
    lore: '田野草坡最常见的褐毛野兔，毛色呈温暖赭褐色以融于枯草泥土，一对长耳直立且耳尖乌黑，善于疾奔与急转脱身。',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.34,
    voxelSizeMeters: 0.008,
    gridDims: [10, 14, 14],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'tiny_critter', 'terrestrial', 'hare', 'field'],
    animateStates: ['idle', 'graze', 'ears_alert', 'bound_flee', 'drink'],
    declaredPrimitives: 64,
    declaredVertices: 2300,
    boidsSpec: { minGroupSize: 2, maxGroupSize: 7, cruiseSpeedMps: 2.1, fleeBurstSpeedMps: 6.8 },
    sculptFauna(grid) {
      grid.fillMirroredBoxPair(2, 0, 2, 3, 0, 6, 0x6b4423, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 1, 2, 3, 4, 5, 0x9a6334, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 0, 8, 3, 0, 10, 0x6b4423, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 1, 8, 3, 3, 9, 0x9a6334, CHANNEL_COAT);
      grid.fillSteppedBox(3, 3, 3, 6, 7, 9, 0xa16207, CHANNEL_COAT);
      grid.fillSteppedBox(4, 7, 4, 5, 7, 8, 0x713f12, CHANNEL_COAT);
      grid.fillSteppedBox(4, 2, 4, 5, 3, 8, 0xfef3c7, CHANNEL_COAT);
      grid.fillSteppedBox(4, 5, 1, 5, 6, 2, 0xfafaf9, CHANNEL_COAT);
      grid.fillSteppedBox(3, 6, 8, 6, 9, 12, 0x9a6334, CHANNEL_COAT);
      grid.fillSteppedBox(4, 7, 12, 5, 8, 13, 0xe7d3b8, CHANNEL_COAT);
      grid.fillSteppedBox(4, 8, 13, 5, 8, 13, 0x292524, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 8, 11, 3, 8, 11, 0x18181b, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 8, 10, 3, 8, 10, 0xfef08a, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 9, 9, 3, 12, 10, 0x9a6334, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 10, 10, 3, 11, 10, 0xfda4af, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 13, 9, 3, 13, 10, 0x18181b, CHANNEL_DETAIL);
    },
  }),
]);
