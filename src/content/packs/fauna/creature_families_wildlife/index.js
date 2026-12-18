/**
 * @file src/content/packs/fauna/creature_families_wildlife/index.js
 * Session 4 P3+P4 Wildlife and Domestic Creature Families Content Pack:
 * pack_fauna_creature_families_wildlife (14 families, 44 ecological looks).
 *
 * P3 Wild Neutral & Natural Fauna (7 families, 28 looks):
 *   deer, hare, red_fox, sparrow, frog, brook_fish, sand_crab
 * P4 Village Livestock & Poultry (7 families, 16 looks):
 *   donkey, cattle, sheep, goat, pig, chicken, duck
 *
 * Pure local Voxel V3 articulated rigs with LOD0/LOD1 continuity, oral sculpting,
 * and zero-gap ground contact.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { MASTER, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { entry as deerRaw } from './fam_deer.js';
import { entry as hareRaw } from './fam_hare.js';
import { entry as redFoxRaw } from './fam_red_fox.js';
import { entry as sparrowRaw } from './fam_sparrow.js';
import { entry as frogRaw } from './fam_frog.js';
import { entry as brookFishRaw } from './fam_brook_fish.js';
import { entry as sandCrabRaw } from './fam_sand_crab.js';
import { entry as donkeyRaw } from './fam_donkey.js';
import { entry as cattleRaw } from './fam_cattle.js';
import { entry as sheepRaw } from './fam_sheep.js';
import { entry as goatRaw } from './fam_goat.js';
import { entry as pigRaw } from './fam_pig.js';
import { entry as chickenRaw } from './fam_chicken.js';
import { entry as duckRaw } from './fam_duck.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_wildlife_brook_fish.js';
import * as _p2Mod1 from './b6_p2_wildlife_cattle.js';
import * as _p2Mod2 from './b6_p2_wildlife_chicken.js';
import * as _p2Mod3 from './b6_p2_wildlife_deer.js';
import * as _p2Mod4 from './b6_p2_wildlife_donkey.js';
import * as _p2Mod5 from './b6_p2_wildlife_duck.js';
import * as _p2Mod6 from './b6_p2_wildlife_frog.js';
import * as _p2Mod7 from './b6_p2_wildlife_goat.js';
import * as _p2Mod8 from './b6_p2_wildlife_hare.js';
import * as _p2Mod9 from './b6_p2_wildlife_pig.js';
import * as _p2Mod10 from './b6_p2_wildlife_red_fox.js';
import * as _p2Mod11 from './b6_p2_wildlife_sand_crab.js';
import * as _p2Mod12 from './b6_p2_wildlife_sheep.js';

export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'NaturalFaunaSizeTierArchetypeBase',
]);

const SHARED_MATERIAL_KEYS = Object.freeze(['opaque_voxel']);
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const EMPTY_SOCKETS = Object.freeze([]);
const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

const SPARROW_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.18, 0.14, 0.12]),
});

const SPARROW_INTELLIGENCE_TIER = 'Low';
const SPARROW_EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'tantrum', 'flee_panic']);

function createSparrowMotionFit(vs) {
  const footY = +(-5 * vs).toFixed(5);
  const footZ = +(2 * vs).toFixed(5);
  return Object.freeze({
    version: 1,
    preset: 'humanoid',
    contacts: Object.freeze([
      Object.freeze({
        id: 'L',
        chain: Object.freeze(['leg_L', 'foot_L']),
        at: Object.freeze([0, footY, footZ]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
      Object.freeze({
        id: 'R',
        chain: Object.freeze(['leg_R', 'foot_R']),
        at: Object.freeze([0, footY, footZ]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
    ]),
    anchors: Object.freeze([
      Object.freeze({
        id: 'muzzle',
        bone: 'head',
        at: Object.freeze([0, +(1.4 * vs).toFixed(5), +(10 * vs).toFixed(5)]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
    ]),
  });
}

const SPARROW_MOTION_FIT = createSparrowMotionFit(0.007);
const SPARROW_YOUNG_MOTION_FIT = createSparrowMotionFit(0.0055);

function attachSparrowLiveEyes(handle, ctx = {}) {
  const head = handle?.joints?.head;
  if (!head || !Array.isArray(head.buffers)) return;
  // Always anchor live eyes in base LOD0 metric units (0.007 m adult / 0.0055 m young)
  // so LOD1 downsampling (2x stats.voxelSizeMeters) never doubles eye offset into mid-air.
  const isYoung = ctx?.look?.rank === 'young';
  const baseVs = isYoung ? 0.0055 : 0.007;
  const vs = baseVs;
  const g = grid(13, 8, 8, vs);
  const anchor = [6, 0, 0];
  for (const s of [-1, 1]) {
    g.set(anchor[0] + s * 4, 3, 4, 0x161416, 'eye_cornea');
    g.set(anchor[0] + s * 4, 4, 4, 0x161416, 'eye_cornea');
    g.set(anchor[0] + s * 5, 4, 5, 0xffffff, 'eye_cornea');
    g.set(anchor[0] + s * 4, 5, 4, 0x7e3921, 'eyelid_skin');
    g.set(anchor[0] + s * 4, 2, 4, 0xf6f2ea, 'eyelid_skin');
  }
  const mesh = g.meshWithBakedAO();
  const lo = [Infinity, Infinity, Infinity];
  for (let i = 0; i < g.cells.length; i += 1) {
    if (g.cells[i]) {
      lo[0] = Math.min(lo[0], i % g.dimX);
      lo[1] = Math.min(lo[1], Math.floor(i / g._strideY));
      lo[2] = Math.min(lo[2], Math.floor(i / g.dimX) % g.dimZ);
    }
  }
  const axes = ['x', 'y', 'z'];
  for (let i = 0; i < 3; i += 1) {
    const delta = (lo[i] - anchor[i]) * vs - mesh.bounds.min[axes[i]];
    for (const b of mesh.buffers) {
      for (let j = i; j < b.positions.length; j += 3) b.positions[j] += delta;
    }
  }
  for (const b of mesh.buffers) {
    head.buffers.push(b);
  }
  if (handle.stats && mesh.stats) {
    for (const key of ['vertexCount', 'triangleCount', 'drawCalls', 'solidVoxels']) {
      if (typeof handle.stats[key] === 'number' && typeof mesh.stats[key] === 'number') {
        handle.stats[key] += mesh.stats[key];
      }
    }
  }
}

function freezeBounds(hx, hy, hz) {
  return Object.freeze({
    min: Object.freeze({ x: -hx, y: 0, z: -hz }),
    max: Object.freeze({ x: hx, y: hy, z: hz }),
  });
}

function buildWildlifeEntry(raw, meta) {
  const {
    nameEn,
    lore,
    sizeTier,
    rigCategory,
    voxelSizeMeters,
    habitatMedium,
    dietType,
    halfX,
    heightY,
    halfZ,
    extraTags,
    motionFit,
    eyeProfile,
    intelligenceTier,
    emergentActions,
    buildVisualHook,
  } = meta;

  const bounds = freezeBounds(halfX, heightY, halfZ);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${raw.id}_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: raw.id,
      floorId: 0,
      revision: 1,
      tag: 'fauna_hitbox',
      bounds,
    }),
    Object.freeze({
      id: `col_${raw.id}_sense`,
      kind: 'aabb',
      layerMask: 2,
      isTrigger: true,
      ownerId: raw.id,
      floorId: 0,
      revision: 1,
      tag: 'fauna_proximity_trigger',
      bounds,
    }),
  ]);

  const tags = Object.freeze([
    'fauna',
    'creature_family',
    raw.creatureFamily.id,
    rigCategory,
    ...extraTags,
  ]);

  const budget = Object.freeze({
    category: 'fauna',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 120,
    declaredPrimitives: 110,
    maxVertices: 6000,
    declaredVertices: 5600,
    maxDrawCalls: 3,
    declaredDrawCalls: 2,
    sharedMaterialKeys: SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${raw.id}`,
    assetId: raw.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${raw.id}`,
    azimuthDeg: 36,
    elevationDeg: 22,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });

  const creatureMeta = Object.freeze({
    rigCategory,
    sizeTier,
    voxelSizeMeters,
    bodyLengthMeters: +(halfZ * 2).toFixed(4),
    bodyHeightMeters: +heightY.toFixed(4),
    sockets: EMPTY_SOCKETS,
    colliders,
    plainNamingVerified: true,
    animateStates: raw.availableActions,
    ...(eyeProfile ? { eyeProfile } : {}),
    ...(intelligenceTier ? { intelligenceTier } : {}),
    ...(emergentActions ? { emergentActions } : {}),
  });

  const bodySizeM = +Math.max(halfX * 2, heightY, halfZ * 2).toFixed(3);

  return Object.freeze({
    ...raw,
    contractVersion: CONTRACT_VERSION,
    nameEn,
    lore,
    category: 'fauna',
    domain: PACK_DOMAIN,
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
    craftTier: MASTER,
    tags,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    budget,
    iconRecipe,
    creatureMeta,
    ...(motionFit ? { motionFit } : {}),
    ...(eyeProfile ? { eyeProfile } : {}),
    ...(intelligenceTier ? { intelligenceTier } : {}),
    ...(emergentActions ? { emergentActions } : {}),

    createInstance() {
      return new NaturalFaunaSizeTierArchetypeBase({
        id: raw.id,
        name: raw.name,
        nameEn,
        lore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        sizeTier,
        bodySizeM,
        rigCategory,
        voxelSize: voxelSizeMeters,
        habitatMedium,
        dietType,
        buildRigFn() {
          return raw.buildVisual({});
        },
      });
    },

    buildVisual(ctx = {}) {
      const nextCtx = motionFit && ctx?.motionFit === undefined ? { ...ctx, motionFit } : ctx;
      const handle = buildVisualHook ? buildVisualHook(raw, nextCtx) : raw.buildVisual(nextCtx);
      if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed && typeof handle?.dispose === 'function') {
        const rawDispose = handle.dispose.bind(handle);
        const cancel = ctx.scope.onDispose(rawDispose);
        handle.dispose = () => {
          cancel?.();
          rawDispose();
        };
      }
      return handle;
    },
  });
}

const deerEntry = buildWildlifeEntry(deerRaw, {
  nameEn: 'Woodland Sika Deer',
  lore: '警觉敏锐的林间草食兽，晨昏常成群到溪边与林缘啃食嫩叶并轮替警戒，听见折枝声便会集群转向散逃。',
  sizeTier: 'medium_herd_predator',
  rigCategory: 'quadruped',
  voxelSizeMeters: 0.025,
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  halfX: 0.2875,
  heightY: 1.775,
  halfZ: 0.925,
  extraTags: ['wildlife', 'grove', 'deep_forest', 'grassland'],
});

const hareEntry = buildWildlifeEntry(hareRaw, {
  nameEn: 'Meadow Hare',
  lore: '繁殖极快的长耳小型草食兽，常在草丛压出浅窝并竖耳察看动静，受惊时会突然折返急转甩开追兵。',
  sizeTier: 'small_fauna',
  rigCategory: 'quadruped',
  voxelSizeMeters: 0.0095,
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  halfX: 0.13775,
  heightY: 0.4465,
  halfZ: 0.3135,
  extraTags: ['wildlife', 'grassland', 'farmland', 'hills'],
});

const redFoxEntry = buildWildlifeEntry(redFoxRaw, {
  nameEn: 'Woodland Red Fox',
  lore: '机敏狡猾的红毛犬科小兽，常伏耳听声搜捕田鼠与野兔，遇人便借灌木绕行，夜里也爱偷袭禽舍。',
  sizeTier: 'small_fauna',
  rigCategory: 'quadruped',
  voxelSizeMeters: 0.016,
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  halfX: 0.12,
  heightY: 0.688,
  halfZ: 0.6,
  extraTags: ['wildlife', 'grove', 'hills', 'farmland'],
});

const sparrowEntry = buildWildlifeEntry(sparrowRaw, {
  nameEn: 'Eaves Sparrow',
  lore: '常在村镇屋檐、田埂与林枝间成群啄食谷粒，遇惊便齐声群起落回高枝，生性胆小且警觉。',
  sizeTier: 'tiny_critter',
  rigCategory: 'avian',
  voxelSizeMeters: 0.007,
  habitatMedium: 'aerial',
  dietType: 'omnivore',
  halfX: 0.1855,
  heightY: 0.21,
  halfZ: 0.154,
  extraTags: ['wildlife', 'town_village', 'farmland', 'grove'],
  motionFit: SPARROW_MOTION_FIT,
  eyeProfile: SPARROW_EYE_PROFILE,
  intelligenceTier: SPARROW_INTELLIGENCE_TIER,
  emergentActions: SPARROW_EMERGENT_ACTIONS,
  buildVisualHook(raw, ctx) {
    const isYoung = ctx?.look?.rank === 'young';
    const fit = ctx?.motionFit === SPARROW_MOTION_FIT && isYoung ? SPARROW_YOUNG_MOTION_FIT : ctx?.motionFit;
    const handle = raw.buildVisual(fit !== ctx?.motionFit ? { ...ctx, motionFit: fit } : ctx);
    attachSparrowLiveEyes(handle, ctx);
    return handle;
  },
});

const frogEntry = buildWildlifeEntry(frogRaw, {
  nameEn: 'Reedbank Frog',
  lore: '活跃在池塘与湿地草丛的两栖小动物，常伏岸捕食蚊虫并在雨前密集鸣叫，受惊便纵身跃水潜藏泥草间。',
  sizeTier: 'tiny_critter',
  rigCategory: 'quadruped',
  voxelSizeMeters: 0.0068,
  habitatMedium: 'amphibious',
  dietType: 'carnivore',
  halfX: 0.1326,
  heightY: 0.1496,
  halfZ: 0.1428,
  extraTags: ['wildlife', 'river', 'lake', 'marsh'],
});

const brookFishEntry = buildWildlifeEntry(brookFishRaw, {
  nameEn: 'Spotted Brook Trout',
  lore: '栖息在清澈流水与湖湾的成群淡水鱼，常逆流巡游并在晨昏浮到浅水觅食落虫，遇影即躲入深水石隙。',
  sizeTier: 'tiny_critter',
  rigCategory: 'aquatic',
  voxelSizeMeters: 0.006,
  habitatMedium: 'aquatic',
  dietType: 'omnivore',
  halfX: 0.111,
  heightY: 0.222,
  halfZ: 0.24,
  extraTags: ['wildlife', 'river', 'lake'],
});

const sandCrabEntry = buildWildlifeEntry(sandCrabRaw, {
  nameEn: 'Tidal Sand Crab',
  lore: '善辨潮汐进退，涨潮与日间多钻入湿沙躲避，退潮后常在盐池边蜕壳，留下的旧壳中空且带整齐背缝。',
  sizeTier: 'tiny_critter',
  rigCategory: 'arachnid',
  voxelSizeMeters: 0.0072,
  habitatMedium: 'amphibious',
  dietType: 'omnivore',
  halfX: 0.1836,
  heightY: 0.1152,
  halfZ: 0.1188,
  extraTags: ['wildlife', 'tidal_flats', 'salt_pool'],
});

const donkeyEntry = buildWildlifeEntry(donkeyRaw, {
  nameEn: 'Village Pack Donkey',
  lore: '脚力稳健、耐粗饲的家养驮畜，常随商旅和农户走山径、跑官道，稳稳当当驮运粮袋与货箱。',
  sizeTier: 'medium_herd_predator',
  rigCategory: 'quadruped',
  voxelSizeMeters: 0.021,
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  halfX: 0.2415,
  heightY: 1.596,
  halfZ: 0.8715,
  extraTags: ['livestock', 'domestic', 'town_village', 'trade_road'],
});

const cattleEntry = buildWildlifeEntry(cattleRaw, {
  nameEn: 'Pasture Cattle',
  lore: '适合放牧、耕地、拉重车与产奶的温顺家畜，傍晚常沿熟路回栏，步子稳健且耐力充沛。',
  sizeTier: 'large_beast',
  rigCategory: 'quadruped',
  voxelSizeMeters: 0.025,
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  halfX: 0.3875,
  heightY: 1.45,
  halfZ: 0.9,
  extraTags: ['livestock', 'domestic', 'grazing', 'farmland'],
});

const sheepEntry = buildWildlifeEntry(sheepRaw, {
  nameEn: 'Pasture Sheep',
  lore: '成群随牧、遇险靠拢的温顺牲畜，春秋剪毛后须留足时日恢复毛层，是村镇重要的毛皮与肉食来源。',
  sizeTier: 'medium_herd_predator',
  rigCategory: 'quadruped',
  voxelSizeMeters: 0.019,
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  halfX: 0.2565,
  heightY: 0.893,
  halfZ: 0.57,
  extraTags: ['livestock', 'domestic', 'grazing', 'grassland'],
});

const goatEntry = buildWildlifeEntry(goatRaw, {
  nameEn: 'Crag Goat',
  lore: '耐粗饲、善攀坡取食的家养畜类，能产羊奶与耐用羊皮，进出窄道时爱互相挤撞，性子倔强。',
  sizeTier: 'medium_herd_predator',
  rigCategory: 'quadruped',
  voxelSizeMeters: 0.0175,
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  halfX: 0.28,
  heightY: 1.2425,
  halfZ: 0.6825,
  extraTags: ['livestock', 'domestic', 'grazing', 'hills'],
});

const pigEntry = buildWildlifeEntry(pigRaw, {
  nameEn: 'Farmstead Pig',
  lore: '农舍圈养的杂食家畜，善以长吻拱土觅食，进槽时常争食推挤，傍晚听见敲槽声便会归圈。',
  sizeTier: 'medium_herd_predator',
  rigCategory: 'quadruped',
  voxelSizeMeters: 0.018,
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  halfX: 0.243,
  heightY: 0.738,
  halfZ: 0.657,
  extraTags: ['livestock', 'domestic', 'town_village', 'farmland'],
});

const chickenEntry = buildWildlifeEntry(chickenRaw, {
  nameEn: 'Courtyard Chicken',
  lore: '农舍最常饲养的群栖禽类，白昼在院落刨食虫谷、产蛋护窝，黄昏准时上栖歇息。',
  sizeTier: 'small_fauna',
  rigCategory: 'avian',
  voxelSizeMeters: 0.0115,
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  halfX: 0.2702,
  heightY: 0.46,
  halfZ: 0.253,
  extraTags: ['livestock', 'domestic', 'town_village', 'farmland'],
});

const duckEntry = buildWildlifeEntry(duckRaw, {
  nameEn: 'Pond Duck',
  lore: '趾间有蹼、喜近浅水的水禽，常成队入水觅食并沿岸跟群归舍，所产鸭蛋与防水绒羽常供农家使用。',
  sizeTier: 'small_fauna',
  rigCategory: 'avian',
  voxelSizeMeters: 0.0115,
  habitatMedium: 'amphibious',
  dietType: 'omnivore',
  halfX: 0.13225,
  heightY: 0.3795,
  halfZ: 0.3048,
  extraTags: ['livestock', 'domestic', 'town_village', 'river'],
});

export const WILD_NEUTRAL_ENTRIES = Object.freeze([
  deerEntry,
  hareEntry,
  redFoxEntry,
  sparrowEntry,
  frogEntry,
  brookFishEntry,
  sandCrabEntry,
]);

export const DOMESTIC_LIVESTOCK_ENTRIES = Object.freeze([
  donkeyEntry,
  cattleEntry,
  sheepEntry,
  goatEntry,
  pigEntry,
  chickenEntry,
  duckEntry,
]);

export const entries = Object.freeze([
  ...WILD_NEUTRAL_ENTRIES,
  ...DOMESTIC_LIVESTOCK_ENTRIES,
]);

export const entriesByFamilyId = Object.freeze(
  Object.fromEntries(entries.map((entry) => [entry.creatureFamily.id, entry]))
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,

  async load(scope = null) {
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Target WorldContentRegistry must be an object');
    }
    let count = 0;
    for (const entry of entries) {
      const inst = entry.createInstance();
      if (typeof registry.registerNaturalFauna === 'function') {
        registry.registerNaturalFauna(inst);
        count += 1;
      } else if (typeof registry.registerCreatureSculpt === 'function') {
        registry.registerCreatureSculpt(inst);
        count += 1;
      }
    }
    return count;
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c4_wildlife_brook_fish: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.005, bounds: Object.freeze({ min: Object.freeze({ x: -0.0725, y: 0.0, z: -0.2125 }), max: Object.freeze({ x: 0.0725, y: 0.145, z: 0.2125 }) }) }),
  c4_wildlife_cattle: Object.freeze({ mod: _p2Mod1, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.45, y: 0.0, z: -1.15 }), max: Object.freeze({ x: 0.45, y: 1.38, z: 1.15 }) }) }),
  c4_wildlife_chicken: Object.freeze({ mod: _p2Mod2, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.292, y: 0.0, z: -0.2 }), max: Object.freeze({ x: 0.292, y: 0.368, z: 0.2 }) }) }),
  c4_wildlife_deer: Object.freeze({ mod: _p2Mod3, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.279, y: 0.0, z: -0.72 }), max: Object.freeze({ x: 0.279, y: 1.566, z: 0.72 }) }) }),
  c4_wildlife_donkey: Object.freeze({ mod: _p2Mod4, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.23, y: 0.0, z: -0.86 }), max: Object.freeze({ x: 0.23, y: 1.58, z: 0.86 }) }) }),
  c4_wildlife_duck: Object.freeze({ mod: _p2Mod5, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.138, y: 0.0, z: -0.408 }), max: Object.freeze({ x: 0.138, y: 0.468, z: 0.408 }) }) }),
  c4_wildlife_frog: Object.freeze({ mod: _p2Mod6, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.0925, y: 0.0, z: -0.1075 }), max: Object.freeze({ x: 0.0925, y: 0.12, z: 0.1075 }) }) }),
  c4_wildlife_goat: Object.freeze({ mod: _p2Mod7, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.216, y: 0.0, z: -0.584 }), max: Object.freeze({ x: 0.216, y: 1.12, z: 0.584 }) }) }),
  c4_wildlife_hare: Object.freeze({ mod: _p2Mod8, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.084, y: 0.0, z: -0.212 }), max: Object.freeze({ x: 0.084, y: 0.416, z: 0.212 }) }) }),
  c4_wildlife_pig: Object.freeze({ mod: _p2Mod9, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.248, y: 0.0, z: -0.632 }), max: Object.freeze({ x: 0.248, y: 0.688, z: 0.632 }) }) }),
  c4_wildlife_red_fox: Object.freeze({ mod: _p2Mod10, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1155, y: 0.0, z: -0.539 }), max: Object.freeze({ x: 0.1155, y: 0.583, z: 0.539 }) }) }),
  c4_wildlife_sand_crab: Object.freeze({ mod: _p2Mod11, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.228, y: 0.0, z: -0.18 }), max: Object.freeze({ x: 0.228, y: 0.176, z: 0.18 }) }) }),
  c4_wildlife_sheep: Object.freeze({ mod: _p2Mod12, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.27, y: 0.0, z: -0.6 }), max: Object.freeze({ x: 0.27, y: 0.96, z: 0.6 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
