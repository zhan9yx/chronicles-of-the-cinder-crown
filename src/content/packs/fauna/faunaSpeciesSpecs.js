/**
 * @file src/content/packs/fauna/faunaSpeciesSpecs.js
 * Canonical 18 plain natural wildlife fauna species across all 5 ecological size tiers
 * (`tiny_critter`, `small_fauna`, `medium_herd_predator`, `large_beast`, `colossal_megafauna`)
 * for Track C `pack_c2_fauna_natural_wildlife` (C2-03).
 */

import {
  CHANNEL_COAT,
  CHANNEL_DETAIL,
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
    declaredPrimitives,
    maxVertices: 6000,
    declaredVertices,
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

function finalizeSpeciesSpec(raw) {
  const bounds = makeGridEnvelopeBounds(raw.gridDims, raw.voxelSizeMeters);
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
  // TIER 1: tiny_critter (0.15 ~ 0.35m, 4 species)
  // =========================================================================
  finalizeSpeciesSpec({
    id: 'c2_fauna_tree_sparrow',
    name: '红褐麻雀',
    nameEn: 'Russet Tree Sparrow',
    lore: '常见于城镇屋檐与阔叶林枝头的红褐冠羽麻雀，成群啄食草籽与甲虫，受惊时会振翅掠上高枝栖息。',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.21,
    voxelSizeMeters: 0.022,
    gridDims: [8, 9, 10],
    rigCategory: 'avian',
    habitatMedium: 'arboreal_avian',
    dietType: 'insectivore',
    tags: ['fauna', 'tiny_critter', 'arboreal_avian', 'bird', 'sparrow'],
    animateStates: ['idle', 'roam', 'perch', 'flush_fly', 'forage'],
    declaredPrimitives: 42,
    declaredVertices: 1600,
    boidsSpec: { minGroupSize: 5, maxGroupSize: 14, cruiseSpeedMps: 2.1, fleeBurstSpeedMps: 6.4 },
    ecologicalCycleSpec: {
      canPerchInTrees: true,
      perchHeightRangeM: [2.4, 6.4],
      waterDrinkingHours: [6, 7, 16, 17],
    },
    sculptFauna(grid) {
      // Grounded slender talons & shanks at y = 0..1
      grid.fillMirroredBoxPair(2, 0, 4, 2, 0, 6, 0xc28e5c, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 1, 5, 2, 2, 5, 0xa87648, CHANNEL_DETAIL);
      // Plump buff-white belly & russet-brown back
      grid.fillSteppedBox(2, 2, 3, 5, 5, 7, 0xd8cfc2, CHANNEL_COAT);
      grid.fillSteppedBox(2, 4, 3, 5, 5, 6, 0x8c583a, CHANNEL_COAT);
      // Folded dark-streaked wings
      grid.fillMirroredBoxPair(1, 3, 3, 1, 5, 6, 0x6e4228, CHANNEL_COAT);
      // Tail feathers (-Z)
      grid.fillSteppedBox(3, 3, 0, 4, 4, 2, 0x5c3722, CHANNEL_COAT);
      // Chestnut crown head, black cheek spot, eyes, and dark seed-cracking beak (+Z)
      grid.fillSteppedBox(2, 5, 6, 5, 8, 8, 0x994d2e, CHANNEL_COAT);
      grid.fillSteppedBox(3, 5, 8, 4, 6, 8, 0x27272a, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 6, 7, 2, 6, 7, 0x18181b, CHANNEL_DETAIL);
      grid.fillSteppedBox(3, 6, 9, 4, 6, 9, 0x3f3f46, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_pond_green_frog',
    name: '溪畔青蛙',
    nameEn: 'Streamside Green Frog',
    lore: '栖息在溪流浅滩与浮萍苇丛间的翠绿青蛙，雨前常鼓动浅白鸣囊低鸣，遇人靠近便蹬腿跃入水中。',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.18,
    voxelSizeMeters: 0.02,
    gridDims: [10, 7, 10],
    rigCategory: 'quadruped',
    habitatMedium: 'amphibious',
    dietType: 'insectivore',
    tags: ['fauna', 'tiny_critter', 'amphibious', 'frog', 'wetland'],
    animateStates: ['idle', 'hop', 'swim', 'croak', 'flee'],
    declaredPrimitives: 38,
    declaredVertices: 1500,
    boidsSpec: { minGroupSize: 3, maxGroupSize: 9, cruiseSpeedMps: 1.4, fleeBurstSpeedMps: 4.2 },
    sculptFauna(grid) {
      // Crouched webbed hind feet & folded thighs grounded at y = 0
      grid.fillMirroredBoxPair(1, 0, 1, 2, 0, 4, 0x4d7c0f, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(1, 1, 2, 2, 3, 4, 0x5c941c, CHANNEL_COAT);
      // Short forelimbs grounded at y = 0
      grid.fillMirroredBoxPair(2, 0, 6, 2, 2, 7, 0x5c941c, CHANNEL_COAT);
      // Cream throat/belly & mossy emerald dorsum with olive dorsal stripe
      grid.fillSteppedBox(3, 1, 2, 6, 2, 8, 0xd9e8b5, CHANNEL_COAT);
      grid.fillSteppedBox(2, 2, 2, 7, 4, 8, 0x65a30d, CHANNEL_COAT);
      grid.fillSteppedBox(4, 4, 3, 5, 4, 7, 0x84cc16, CHANNEL_COAT);
      // Broad snout & protruding golden-dark eyes (+Z)
      grid.fillSteppedBox(3, 2, 8, 6, 3, 9, 0x65a30d, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 5, 7, 3, 5, 8, 0xeab308, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 5, 8, 2, 5, 8, 0x18181b, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_pine_red_squirrel',
    name: '松林红松鼠',
    nameEn: 'Pinewood Red Squirrel',
    lore: '活跃于针叶松林间的红褐毛松鼠，蓬松长尾可在枝桠跳跃时维持平衡，入秋后会在树洞囤积松果与榛子。',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.31,
    voxelSizeMeters: 0.024,
    gridDims: [8, 12, 13],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'tiny_critter', 'terrestrial', 'squirrel', 'forest'],
    animateStates: ['idle', 'scamper', 'gnaw_nut', 'climb', 'flee'],
    declaredPrimitives: 46,
    declaredVertices: 1800,
    ecologicalCycleSpec: { canPerchInTrees: true, perchHeightRangeM: [1.8, 7.2] },
    sculptFauna(grid) {
      // Four nimble paws at y = 0
      grid.fillMirroredBoxPair(2, 0, 4, 2, 2, 6, 0x9a3412, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 0, 8, 2, 2, 9, 0x9a3412, CHANNEL_DETAIL);
      // Warm rufous body & white chest patch
      grid.fillSteppedBox(2, 2, 4, 5, 5, 9, 0xc2410c, CHANNEL_COAT);
      grid.fillSteppedBox(3, 2, 6, 4, 4, 9, 0xf5f5f4, CHANNEL_COAT);
      // Head, tufted pointed ear tips, dark bead eyes & nose (+Z)
      grid.fillSteppedBox(2, 5, 8, 5, 8, 11, 0xc2410c, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 8, 9, 2, 10, 9, 0x9a3412, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 7, 10, 2, 7, 10, 0x18181b, CHANNEL_DETAIL);
      grid.fillSteppedBox(3, 6, 12, 4, 6, 12, 0x27272a, CHANNEL_DETAIL);
      // Tall S-stepped bushy plume tail (-Z)
      grid.fillSteppedBox(2, 3, 2, 5, 6, 4, 0xb45309, CHANNEL_COAT);
      grid.fillSteppedBox(2, 6, 0, 5, 10, 3, 0xc2410c, CHANNEL_COAT);
      grid.fillSteppedBox(2, 9, 1, 5, 11, 4, 0xd97706, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_tidal_sand_crab',
    name: '潮间沙蟹',
    nameEn: 'Intertidal Sand Crab',
    lore: '横行于退潮湿沙与礁石缝隙间的赭甲沙蟹，遇惊扰会高举双螯威吓或迅速钻入潮湿沙穴躲避海鸟。',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.26,
    voxelSizeMeters: 0.022,
    gridDims: [13, 6, 11],
    rigCategory: 'arachnid',
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    tags: ['fauna', 'tiny_critter', 'amphibious', 'arachnid', 'crab', 'coastal'],
    animateStates: ['idle', 'sidestep_walk', 'claw_threat', 'burrow', 'flee'],
    declaredPrimitives: 48,
    declaredVertices: 1700,
    sculptFauna(grid) {
      // Three pairs of stepped walking legs touching ground y = 0 laterally
      for (const lz of [3, 5, 7]) {
        grid.fillMirroredBoxPair(0, 0, lz, 1, 1, lz, 0xc2593f, CHANNEL_DETAIL);
        grid.fillMirroredBoxPair(1, 1, lz, 3, 2, lz, 0xd96b43, CHANNEL_COAT);
      }
      // Broad stepped ochre-terracotta carapace
      grid.fillSteppedBox(3, 1, 2, 9, 3, 7, 0xd96b43, CHANNEL_COAT);
      grid.fillSteppedBox(4, 3, 3, 8, 4, 6, 0xb85233, CHANNEL_COAT);
      // Raised eyestalks (+Z)
      grid.fillMirroredBoxPair(5, 4, 7, 5, 5, 7, 0x18181b, CHANNEL_DETAIL);
      // Forward cheliped arms & heavy pincer claws (+Z)
      grid.fillMirroredBoxPair(2, 1, 7, 3, 2, 9, 0xd96b43, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 1, 9, 4, 3, 10, 0xe78458, CHANNEL_DETAIL);
    },
  }),

  // =========================================================================
  // TIER 2: small_fauna (0.40 ~ 0.80m, 4 species)
  // =========================================================================
  finalizeSpeciesSpec({
    id: 'c2_fauna_meadow_grey_hare',
    name: '草甸灰野兔',
    nameEn: 'Meadow Grey Hare',
    lore: '栖息在农田边缘与高草缓坡的长耳灰野兔，听觉极其敏锐，察觉风吹草动便以折线急奔逃入灌丛。',
    sizeTier: 'small_fauna',
    bodySizeM: 0.54,
    voxelSizeMeters: 0.038,
    gridDims: [10, 14, 14],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'small_fauna', 'terrestrial', 'hare', 'meadow'],
    animateStates: ['idle', 'graze', 'ears_alert', 'bound_flee', 'drink'],
    declaredPrimitives: 52,
    declaredVertices: 2100,
    boidsSpec: { minGroupSize: 2, maxGroupSize: 6, cruiseSpeedMps: 2.3, fleeBurstSpeedMps: 7.2 },
    alertAndEscapeSpec: { alertRadiusM: 15.0, fleeTriggerRadiusM: 9.5, escapeResponse: 'scatter_flee' },
    sculptFauna(grid) {
      // Long hind feet & forepaws grounded at y = 0
      grid.fillMirroredBoxPair(2, 0, 2, 3, 1, 6, 0x8c8276, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 1, 2, 3, 4, 5, 0x9a8f82, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 0, 8, 3, 3, 9, 0x9a8f82, CHANNEL_COAT);
      // Rounded ash-grey torso & pale cream belly
      grid.fillSteppedBox(3, 3, 3, 6, 7, 9, 0x9a8f82, CHANNEL_COAT);
      grid.fillSteppedBox(4, 2, 4, 5, 3, 8, 0xe7e5e4, CHANNEL_COAT);
      // White cotton tail puff (-Z)
      grid.fillSteppedBox(4, 5, 1, 5, 6, 2, 0xf5f5f4, CHANNEL_COAT);
      // Head, dark side eyes, nose & tall black-tipped upright ears (+Z)
      grid.fillSteppedBox(3, 6, 8, 6, 9, 12, 0x9a8f82, CHANNEL_COAT);
      grid.fillSteppedBox(4, 7, 12, 5, 8, 13, 0x78716c, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 8, 10, 3, 8, 10, 0x18181b, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 9, 9, 3, 12, 10, 0xa89f91, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 13, 9, 3, 13, 10, 0x27272a, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_reed_mallard_duck',
    name: '芦苇绿头野鸭',
    nameEn: 'Reedbed Mallard Duck',
    lore: '游弋于河湾芦苇荡的绿头野鸭，雄鸟颈部带有醒目白领，常结伴在浅水倒立觅食水草与螺类。',
    sizeTier: 'small_fauna',
    bodySizeM: 0.58,
    voxelSizeMeters: 0.04,
    gridDims: [10, 12, 15],
    rigCategory: 'avian',
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    tags: ['fauna', 'small_fauna', 'amphibious', 'avian', 'duck', 'wetland'],
    animateStates: ['idle', 'waddle', 'swim_glide', 'dabble_feed', 'flush_flee'],
    declaredPrimitives: 54,
    declaredVertices: 2200,
    sculptFauna(grid) {
      // Orange webbed feet & legs at y = 0..2
      grid.fillMirroredBoxPair(2, 0, 6, 3, 0, 8, 0xea580c, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 1, 7, 3, 2, 7, 0xea580c, CHANNEL_DETAIL);
      // Buoyant grey-buff body, chestnut breast (+Z) & upturned tail curl (-Z)
      grid.fillSteppedBox(2, 2, 3, 7, 6, 10, 0xa8a29e, CHANNEL_COAT);
      grid.fillSteppedBox(3, 3, 8, 6, 6, 11, 0x7c3f2c, CHANNEL_COAT);
      grid.fillSteppedBox(4, 5, 1, 5, 7, 3, 0x27272a, CHANNEL_COAT);
      // Folded wings with cobalt-blue speculum bar
      grid.fillMirroredBoxPair(1, 4, 4, 1, 6, 9, 0x78716c, CHANNEL_COAT);
      grid.fillMirroredBoxPair(1, 4, 5, 1, 5, 7, 0x1d4ed8, CHANNEL_DETAIL);
      // White neck collar band & iridescent emerald head + flat yellow bill (+Z)
      grid.fillSteppedBox(3, 6, 9, 6, 7, 11, 0xf5f5f4, CHANNEL_COAT);
      grid.fillSteppedBox(3, 7, 9, 6, 11, 12, 0x047857, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 9, 11, 3, 9, 11, 0x18181b, CHANNEL_DETAIL);
      grid.fillSteppedBox(4, 8, 12, 5, 9, 14, 0xeab308, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_thicket_hedgehog',
    name: '灌丛小刺猬',
    nameEn: 'Thicket Spine Hedgehog',
    lore: '昼伏夜出的灌丛小刺猬，背覆灰褐与浅白交错的硬棘，嗅闻落叶下的蚯蚓，遇险时立即蜷缩防御。',
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
    voxelSizeMeters: 0.034,
    gridDims: [10, 8, 13],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'insectivore',
    tags: ['fauna', 'small_fauna', 'terrestrial', 'hedgehog', 'thicket'],
    animateStates: ['idle', 'trundle', 'sniff_forage', 'curl_defense', 'flee'],
    declaredPrimitives: 48,
    declaredVertices: 2000,
    sculptFauna(grid) {
      // Short tan paws at y = 0
      grid.fillMirroredBoxPair(2, 0, 3, 3, 1, 4, 0xb08968, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 0, 8, 3, 1, 9, 0xb08968, CHANNEL_DETAIL);
      // Soft buff belly & stepped brown-and-cream spiny mantle
      grid.fillSteppedBox(2, 1, 2, 7, 2, 9, 0xd6b899, CHANNEL_COAT);
      grid.fillSteppedBox(1, 2, 1, 8, 5, 9, 0x5c4738, CHANNEL_COAT);
      grid.fillSteppedBox(2, 5, 2, 7, 6, 8, 0x7c624e, CHANNEL_COAT);
      // Stepped dorsal quill ridge strips
      for (const qz of [2, 4, 6, 8]) {
        grid.fillSteppedBox(2, 6, qz, 7, 7, qz, 0xcbd5c0, CHANNEL_DETAIL);
      }
      // Tapered tan face, dark bead eyes & wet black nose tip (+Z)
      grid.fillSteppedBox(3, 1, 9, 6, 4, 11, 0xc9a882, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 3, 10, 3, 3, 10, 0x18181b, CHANNEL_DETAIL);
      grid.fillSteppedBox(4, 2, 12, 5, 2, 12, 0x18181b, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_speckled_farm_hen',
    name: '农庄芦花母鸡',
    nameEn: 'Barnyard Speckled Hen',
    lore: '乡村院落与麦田边随处可见的芦花母鸡，黑白斑纹羽毛蓬松厚实，白昼低头刨土啄虫并发出咯咯轻鸣。',
    sizeTier: 'small_fauna',
    bodySizeM: 0.48,
    voxelSizeMeters: 0.036,
    gridDims: [10, 13, 13],
    rigCategory: 'avian',
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    tags: ['fauna', 'small_fauna', 'terrestrial', 'avian', 'hen', 'rural'],
    animateStates: ['idle', 'peck_ground', 'strut', 'flutter_flee', 'roost'],
    declaredPrimitives: 54,
    declaredVertices: 2200,
    sculptFauna(grid) {
      // Yellow-ochre clawed feet & shanks at y = 0..2
      grid.fillMirroredBoxPair(3, 0, 5, 3, 0, 7, 0xd99b26, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 1, 6, 3, 2, 6, 0xd99b26, CHANNEL_DETAIL);
      // Plump speckled slate-grey & cream barred hen body
      grid.fillSteppedBox(2, 3, 3, 7, 7, 9, 0x52525b, CHANNEL_COAT);
      grid.fillSteppedBox(2, 5, 4, 7, 6, 8, 0xd4d4d8, CHANNEL_COAT);
      grid.fillMirroredBoxPair(1, 4, 4, 1, 6, 8, 0x3f3f46, CHANNEL_COAT);
      // Upright fanned tail feathers (-Z)
      grid.fillSteppedBox(3, 6, 1, 6, 10, 3, 0x3f3f46, CHANNEL_COAT);
      grid.fillSteppedBox(4, 8, 0, 5, 11, 2, 0xd4d4d8, CHANNEL_COAT);
      // Neck, head, crimson comb & wattle, amber beak (+Z)
      grid.fillSteppedBox(3, 7, 8, 6, 10, 10, 0x71717a, CHANNEL_COAT);
      grid.fillSteppedBox(4, 10, 8, 5, 12, 10, 0xdc2626, CHANNEL_DETAIL);
      grid.fillSteppedBox(4, 7, 11, 5, 8, 11, 0xdc2626, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(3, 9, 10, 3, 9, 10, 0x18181b, CHANNEL_DETAIL);
      grid.fillSteppedBox(4, 9, 11, 5, 9, 12, 0xf59e0b, CHANNEL_DETAIL);
    },
  }),

  // =========================================================================
  // TIER 3: medium_herd_predator (0.90 ~ 1.60m, 4 species)
  // =========================================================================
  finalizeSpeciesSpec({
    id: 'c2_fauna_highland_wool_sheep',
    name: '高地绵羊',
    nameEn: 'Highland Fleece Sheep',
    lore: '放牧于高地石楠坡与风车草场的厚毛绵羊，乳白卷毛可抵御凛冽山风，习惯紧随头羊成群缓步啃草。',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.18,
    voxelSizeMeters: 0.062,
    gridDims: [12, 16, 19],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'sheep', 'herd', 'highland'],
    animateStates: ['idle', 'graze', 'trot', 'flock_flee', 'drink'],
    declaredPrimitives: 58,
    declaredVertices: 2600,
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
        hoofHex: 0x1c1917,
        legHex: 0x44403c,
        torsoX0: 1,
        torsoX1: 10,
        torsoY0: 5,
        torsoY1: 11,
        torsoZ0: 2,
        torsoZ1: 14,
        coatHex: 0xf5f0e1,
        bellyHex: 0xe6dec8,
        backHex: 0xfaf7ef,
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
        eyeY: 13,
        eyeZ: 16,
        eyeXLeft: 3,
        eyeHex: 0xfbbf24,
      });
      // Wool crown tuft, horizontal ears & woolly dock tail
      grid.fillSteppedBox(4, 14, 14, 7, 15, 16, 0xf5f0e1, CHANNEL_COAT);
      grid.fillMirroredBoxPair(1, 12, 15, 2, 13, 16, 0x3f3a36, CHANNEL_COAT);
      grid.fillSteppedBox(5, 8, 0, 6, 10, 2, 0xe6dec8, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_forest_sika_deer',
    name: '林间梅花鹿',
    nameEn: 'Woodland Sika Deer',
    lore: '游走于晨光林间空地与溪谷的栗褐梅花鹿，背脊点缀白色星斑，晨昏时分常结伴至河滩饮水。',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.42,
    voxelSizeMeters: 0.066,
    gridDims: [12, 22, 21],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'deer', 'forest'],
    animateStates: ['idle', 'browse', 'ears_alert', 'leap_flee', 'drink'],
    declaredPrimitives: 72,
    declaredVertices: 3200,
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
        hoofHex: 0x292524,
        legHex: 0xb4693a,
        torsoX0: 3,
        torsoX1: 8,
        torsoY0: 7,
        torsoY1: 12,
        torsoZ0: 3,
        torsoZ1: 15,
        coatHex: 0xc4733b,
        bellyHex: 0xf5ebe0,
        backHex: 0xa85d2c,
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
        snoutHex: 0x292524,
        eyeY: 17,
        eyeZ: 17,
        eyeXLeft: 4,
      });
      // White sika dorsal spots, white rump & ears
      for (const sz of [5, 8, 11]) {
        grid.fillMirroredBoxPair(3, 11, sz, 3, 11, sz, 0xfafaf9, CHANNEL_COAT);
      }
      grid.fillSteppedBox(5, 10, 1, 6, 12, 2, 0xfafaf9, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 17, 15, 3, 18, 16, 0xc4733b, CHANNEL_COAT);
      // Branched stepped ivory antlers
      grid.fillMirroredBoxPair(3, 18, 15, 3, 21, 15, 0xe7dec8, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 20, 16, 2, 21, 17, 0xe7dec8, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_bramble_wild_boar',
    name: '灌木野猪',
    nameEn: 'Bramble Thicket Wild Boar',
    lore: '盘踞于橡树荆棘丛的粗鬃野猪，肩背厚实且长有上翘白獠牙，用坚韧鼻盘拱掘泥土下的块根与松露。',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.34,
    voxelSizeMeters: 0.065,
    gridDims: [12, 14, 20],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'boar', 'forest'],
    animateStates: ['idle', 'root_soil', 'trot', 'charge', 'flee'],
    declaredPrimitives: 62,
    declaredVertices: 2800,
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
        hoofHex: 0x1c1917,
        legHex: 0x3b2f28,
        torsoX0: 2,
        torsoX1: 9,
        torsoY0: 4,
        torsoY1: 10,
        torsoZ0: 2,
        torsoZ1: 14,
        coatHex: 0x4e3d32,
        bellyHex: 0x3b2f28,
        backHex: 0x2d231c,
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
        eyeY: 8,
        eyeZ: 16,
        eyeXLeft: 3,
      });
      // Coarse dark dorsal bristle crest, upturned ivory tusks & tail
      grid.fillSteppedBox(5, 11, 5, 6, 12, 14, 0x1c1917, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 5, 17, 2, 7, 18, 0xf5f0e1, CHANNEL_DETAIL);
      grid.fillSteppedBox(5, 7, 0, 6, 9, 1, 0x3b2f28, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_northern_grey_wolf',
    name: '北境灰狼',
    nameEn: 'Northern Timber Grey Wolf',
    lore: '游猎于北境针叶林与寒风丘陵的灰狼群，铁灰背毛与浅银胸毛分明，晨昏时分循着鹿群足迹协同围猎。',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.48,
    voxelSizeMeters: 0.066,
    gridDims: [10, 16, 22],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'predator',
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'predator', 'wolf'],
    animateStates: ['idle', 'stalk', 'trot', 'lunge_bite', 'howl'],
    declaredPrimitives: 64,
    declaredVertices: 2900,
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
        hoofHex: 0x3f3f46,
        legHex: 0x9ca3af,
        torsoX0: 2,
        torsoX1: 7,
        torsoY0: 6,
        torsoY1: 11,
        torsoZ0: 5,
        torsoZ1: 16,
        coatHex: 0x71717a,
        bellyHex: 0xd4d4d8,
        backHex: 0x3f3f46,
        neckX0: 3,
        neckX1: 6,
        neckY0: 9,
        neckY1: 13,
        neckZ0: 15,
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
        snoutHex: 0x27272a,
        eyeY: 13,
        eyeZ: 19,
        eyeXLeft: 2,
        eyeHex: 0xf59e0b,
      });
      // Erect lupine ears & low trailing bushy tail (-Z)
      grid.fillMirroredBoxPair(2, 14, 17, 2, 15, 18, 0x52525b, CHANNEL_COAT);
      grid.fillSteppedBox(4, 7, 2, 5, 10, 4, 0x52525b, CHANNEL_COAT);
      grid.fillSteppedBox(4, 5, 0, 5, 8, 2, 0x3f3f46, CHANNEL_COAT);
    },
  }),

  // =========================================================================
  // TIER 4: large_beast (1.80 ~ 2.80m, 3 species)
  // =========================================================================
  finalizeSpeciesSpec({
    id: 'c2_fauna_mountain_brown_bear',
    name: '山林褐棕熊',
    nameEn: 'Mountain Timber Brown Bear',
    lore: '独居于高山溪谷与冷杉密林的壮硕褐棕熊，肩背隆起厚实肌肉，酷爱在激流浅滩捕食洄游鲑鱼与浆果。',
    sizeTier: 'large_beast',
    bodySizeM: 2.36,
    voxelSizeMeters: 0.095,
    gridDims: [14, 17, 24],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    tags: ['fauna', 'large_beast', 'terrestrial', 'bear', 'mountain'],
    animateStates: ['idle', 'lumber_walk', 'rear_stand', 'swipe', 'forage_fish'],
    declaredPrimitives: 66,
    declaredVertices: 3400,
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
        hoofHex: 0x1c1917,
        legHex: 0x4a3222,
        torsoX0: 2,
        torsoX1: 11,
        torsoY0: 6,
        torsoY1: 13,
        torsoZ0: 3,
        torsoZ1: 18,
        coatHex: 0x5c3d28,
        bellyHex: 0x4a3222,
        backHex: 0x6e4930,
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
        snoutHex: 0x9c7656,
        eyeY: 12,
        eyeZ: 21,
        eyeXLeft: 4,
      });
      // Characteristic brown bear shoulder hump, short ears & stub tail
      grid.fillSteppedBox(3, 13, 13, 10, 15, 18, 0x6e4930, CHANNEL_COAT);
      grid.fillMirroredBoxPair(4, 13, 19, 4, 14, 20, 0x4a3222, CHANNEL_COAT);
      grid.fillSteppedBox(6, 10, 1, 7, 11, 2, 0x4a3222, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_plow_water_ox',
    name: '河谷耕牛',
    nameEn: 'River Valley Draft Ox',
    lore: '河谷平原农庄饲养与半野放的宽角耕牛，体格沉稳强健，既能牵引重犁翻垦水田，亦能在泥沼浅滩涉水纳凉。',
    sizeTier: 'large_beast',
    bodySizeM: 2.45,
    voxelSizeMeters: 0.098,
    gridDims: [16, 17, 25],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'large_beast', 'terrestrial', 'ox', 'rural'],
    animateStates: ['idle', 'graze', 'plod_walk', 'wallow_drink', 'flee'],
    declaredPrimitives: 70,
    declaredVertices: 3600,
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
        torsoX0: 3,
        torsoX1: 12,
        torsoY0: 6,
        torsoY1: 13,
        torsoZ0: 3,
        torsoZ1: 18,
        coatHex: 0x5c534c,
        bellyHex: 0x47403a,
        backHex: 0x6b6159,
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
        snoutHex: 0x292524,
        eyeY: 11,
        eyeZ: 22,
        eyeXLeft: 5,
      });
      // Draft shoulder hump, throat dewlap, wide swept pale horns & hanging tail
      grid.fillSteppedBox(5, 13, 15, 10, 15, 18, 0x6b6159, CHANNEL_COAT);
      grid.fillSteppedBox(7, 5, 18, 8, 7, 21, 0x47403a, CHANNEL_COAT);
      grid.fillMirroredBoxPair(1, 12, 20, 4, 13, 21, 0xd6cfc2, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(0, 13, 21, 1, 15, 22, 0xe7e0d3, CHANNEL_DETAIL);
      grid.fillSteppedBox(7, 6, 1, 8, 12, 2, 0x3f3833, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_tundra_antler_elk',
    name: '苔原大麋鹿',
    nameEn: 'Tundra Palmated Elk',
    lore: '漫步于北境湿地与寒带苔原的掌状角大麋鹿，头顶宽阔分叉骨角如树冠展开，能轻松涉过冰冷沼泽觅食水生嫩枝。',
    sizeTier: 'large_beast',
    bodySizeM: 2.62,
    voxelSizeMeters: 0.1,
    gridDims: [18, 24, 25],
    rigCategory: 'quadruped',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'large_beast', 'terrestrial', 'elk', 'tundra'],
    animateStates: ['idle', 'browse', 'stride', 'antler_display', 'flee'],
    declaredPrimitives: 78,
    declaredVertices: 3900,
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
        legHex: 0x8c735b,
        torsoX0: 5,
        torsoX1: 12,
        torsoY0: 8,
        torsoY1: 14,
        torsoZ0: 3,
        torsoZ1: 17,
        coatHex: 0x73573d,
        bellyHex: 0x59422e,
        backHex: 0x856649,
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
        snoutHex: 0x3f2e20,
        eyeY: 17,
        eyeZ: 21,
        eyeXLeft: 6,
      });
      // Dark neck bell dewlap & wide palmated multi-tine stepped antler shovels
      grid.fillSteppedBox(8, 9, 18, 9, 12, 19, 0x3b2a1d, CHANNEL_COAT);
      grid.fillMirroredBoxPair(2, 18, 18, 5, 19, 20, 0xd9cfb8, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(0, 19, 17, 3, 21, 21, 0xe8dfc8, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(0, 21, 17, 0, 23, 17, 0xf5efe0, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(1, 21, 19, 1, 23, 19, 0xf5efe0, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 21, 21, 2, 23, 21, 0xf5efe0, CHANNEL_DETAIL);
    },
  }),

  // =========================================================================
  // TIER 5: colossal_megafauna (4.00 ~ 14.00m, 3 species)
  // =========================================================================
  finalizeSpeciesSpec({
    id: 'c2_fauna_coastal_humpback_whale',
    name: '近海座头鲸',
    nameEn: 'Coastal Humpback Whale',
    lore: '随洋流迁徙至近海海峡的温顺座头鲸，修长胸鳍边缘泛白，浮出水面换气时会喷涌高耸如雾柱的海面喷潮。',
    sizeTier: 'colossal_megafauna',
    bodySizeM: 11.6,
    voxelSizeMeters: 0.28,
    gridDims: [26, 13, 42],
    rigCategory: 'aquatic',
    habitatMedium: 'marine_pelagic',
    dietType: 'filter_feeder',
    tags: ['fauna', 'colossal_megafauna', 'marine_pelagic', 'aquatic', 'whale', 'ocean'],
    animateStates: ['pelagic_glide', 'surface_spout', 'fluke_dive', 'breach', 'idle'],
    declaredPrimitives: 84,
    declaredVertices: 4400,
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
      grid.fillSteppedBox(10, 0, 18, 15, 2, 34, 0xe2e8f0, CHANNEL_DETAIL);
      grid.fillSteppedBox(9, 1, 14, 16, 4, 37, 0xcbd5e1, CHANNEL_COAT);
      // Deep slate-navy main whale fuselage & arched dorsal hump
      grid.fillSteppedBox(8, 3, 13, 17, 8, 36, 0x1e293b, CHANNEL_COAT);
      grid.fillSteppedBox(9, 8, 18, 16, 10, 31, 0x0f172a, CHANNEL_COAT);
      grid.fillSteppedBox(12, 10, 16, 13, 11, 19, 0x0f172a, CHANNEL_COAT);
      // Rostrum upper jaw & baleen tubercles (+Z) + eyes + blowhole mist crest
      grid.fillSteppedBox(9, 3, 36, 16, 6, 41, 0x1e293b, CHANNEL_COAT);
      grid.fillSteppedBox(10, 2, 36, 15, 3, 40, 0x94a3b8, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(8, 5, 34, 8, 5, 34, 0x09090b, CHANNEL_DETAIL);
      grid.fillSteppedBox(12, 10, 29, 13, 12, 30, 0xe0f2fe, CHANNEL_DETAIL);
      // Long wing-like white-edged pectoral flippers extending laterally
      grid.fillMirroredBoxPair(4, 1, 24, 7, 3, 29, 0x334155, CHANNEL_COAT);
      grid.fillMirroredBoxPair(0, 0, 21, 4, 2, 26, 0xf1f5f9, CHANNEL_DETAIL);
      // Tapering caudal peduncle & broad notched horizontal tail flukes (-Z)
      grid.fillSteppedBox(10, 3, 6, 15, 7, 13, 0x1e293b, CHANNEL_COAT);
      grid.fillSteppedBox(11, 4, 3, 14, 6, 6, 0x0f172a, CHANNEL_COAT);
      grid.fillMirroredBoxPair(5, 4, 0, 11, 5, 3, 0x1e293b, CHANNEL_COAT);
      grid.fillMirroredBoxPair(5, 4, 0, 8, 4, 1, 0xe2e8f0, CHANNEL_DETAIL);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_frost_woolly_mammoth',
    name: '寒原长毛猛犸',
    nameEn: 'Frostplain Woolly Mammoth',
    lore: '踏雪行进于极北冻土寒原的披毛猛犸象群，深褐长毛垂落至足畔，修长旋弯象牙可拨开厚雪掘食苔草。',
    sizeTier: 'colossal_megafauna',
    bodySizeM: 5.8,
    voxelSizeMeters: 0.18,
    gridDims: [18, 22, 32],
    rigCategory: 'colossus',
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    tags: ['fauna', 'colossal_megafauna', 'terrestrial', 'colossus', 'mammoth', 'frostplain'],
    animateStates: ['idle', 'march', 'trunk_sweep', 'trumpet_alert', 'graze_snow'],
    declaredPrimitives: 88,
    declaredVertices: 4600,
    azimuthDeg: 38,
    elevationDeg: 25,
    sculptFauna(grid) {
      // Four massive pillar legs & shaggy skirt fur grounded at y = 0
      grid.fillMirroredBoxPair(4, 0, 5, 6, 1, 8, 0x292524, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(4, 0, 17, 6, 1, 20, 0x292524, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(4, 1, 5, 6, 8, 8, 0x4a2f1d, CHANNEL_COAT);
      grid.fillMirroredBoxPair(4, 1, 17, 6, 8, 20, 0x4a2f1d, CHANNEL_COAT);
      // Sloping woolly back, shaggy flank skirt & high shoulder/head dome
      grid.fillSteppedBox(3, 6, 4, 14, 15, 21, 0x5c3a21, CHANNEL_COAT);
      grid.fillSteppedBox(3, 4, 7, 14, 6, 18, 0x3f2717, CHANNEL_COAT);
      grid.fillSteppedBox(4, 15, 13, 13, 18, 21, 0x6e4628, CHANNEL_COAT);
      // High domed woolly crown, small cold-adapted ears & eyes (+Z)
      grid.fillSteppedBox(5, 12, 21, 12, 20, 25, 0x5c3a21, CHANNEL_COAT);
      grid.fillSteppedBox(6, 20, 22, 11, 21, 24, 0x734a2b, CHANNEL_COAT);
      grid.fillMirroredBoxPair(3, 14, 21, 4, 17, 23, 0x4a2f1d, CHANNEL_COAT);
      grid.fillMirroredBoxPair(5, 16, 24, 5, 16, 24, 0x18181b, CHANNEL_DETAIL);
      // Long segmented prehensile trunk reaching down near y = 1 (+Z)
      grid.fillSteppedBox(7, 8, 25, 10, 14, 27, 0x4a2f1d, CHANNEL_COAT);
      grid.fillSteppedBox(8, 2, 26, 9, 8, 28, 0x3f2717, CHANNEL_COAT);
      grid.fillSteppedBox(8, 1, 27, 9, 2, 29, 0x3f2717, CHANNEL_DETAIL);
      // Monumental upward-curving stepped ivory tusks (+Z)
      grid.fillMirroredBoxPair(4, 9, 24, 5, 11, 27, 0xe7dec8, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 7, 27, 4, 9, 30, 0xf2ead7, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(2, 9, 30, 3, 14, 31, 0xfaf6eb, CHANNEL_DETAIL);
      // Short woolly tail (-Z)
      grid.fillSteppedBox(8, 9, 2, 9, 13, 3, 0x3f2717, CHANNEL_COAT);
    },
  }),

  finalizeSpeciesSpec({
    id: 'c2_fauna_pelagic_reef_turtle',
    name: '远洋巨海龟',
    nameEn: 'Pelagic Giant Sea Turtle',
    lore: '乘暖流巡游于珊瑚外海的古老巨海龟，宽阔橄榄褐甲壳覆有海藻纹理，挥动桨状前肢在碧波间从容滑翔。',
    sizeTier: 'colossal_megafauna',
    bodySizeM: 4.4,
    voxelSizeMeters: 0.16,
    gridDims: [24, 10, 28],
    rigCategory: 'aquatic',
    habitatMedium: 'marine_pelagic',
    dietType: 'herbivore',
    tags: ['fauna', 'colossal_megafauna', 'marine_pelagic', 'aquatic', 'turtle', 'ocean'],
    animateStates: ['pelagic_glide', 'flipper_stroke', 'surface_breathe', 'graze_kelp', 'idle'],
    declaredPrimitives: 74,
    declaredVertices: 3800,
    azimuthDeg: 37,
    elevationDeg: 28,
    ecologicalCycleSpec: {
      canSurfaceSpoutInSea: false,
    },
    sculptFauna(grid) {
      // Pale sand-ochre plastron & grounded front/rear paddle flippers at y = 0..1
      grid.fillSteppedBox(6, 0, 5, 17, 2, 21, 0xd6c498, CHANNEL_DETAIL);
      // Swept broad front paddle flippers
      grid.fillMirroredBoxPair(2, 0, 15, 5, 2, 20, 0x4d6b45, CHANNEL_COAT);
      grid.fillMirroredBoxPair(0, 0, 12, 2, 1, 17, 0x3b5435, CHANNEL_DETAIL);
      // Rear steering flippers (-Z)
      grid.fillMirroredBoxPair(4, 0, 2, 7, 1, 6, 0x4d6b45, CHANNEL_COAT);
      // Multi-tiered stepped olive-umber scute carapace dome
      grid.fillSteppedBox(5, 2, 4, 18, 5, 22, 0x4a5d3a, CHANNEL_COAT);
      grid.fillSteppedBox(7, 5, 6, 16, 7, 20, 0x5c6e46, CHANNEL_COAT);
      grid.fillSteppedBox(9, 7, 8, 14, 8, 18, 0x3f4f31, CHANNEL_COAT);
      // Armored scaled neck, head, dark eyes & hooked sea-turtle beak (+Z)
      grid.fillSteppedBox(9, 2, 22, 14, 5, 26, 0x56704b, CHANNEL_COAT);
      grid.fillSteppedBox(10, 2, 26, 13, 4, 27, 0xb8a375, CHANNEL_DETAIL);
      grid.fillMirroredBoxPair(9, 4, 25, 9, 4, 25, 0x18181b, CHANNEL_DETAIL);
    },
  }),
]);
