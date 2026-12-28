/**
 * @file src/content/packs/fauna/mythic_dragons_and_wyverns/crt_frostpeak_rime_glacier_drake.js
 * Apex draconic world-boss for `alpine_snowpeak` / `marches_ironthorn`:
 *   Frostpeak Rime Glacier Drake (`vs = 0.04m`, ~2.24m wide x ~2.60m tall x ~4.96m long).
 *
 * Anatomy & material architecture (4 canonical materials, 12 draw calls <= 12):
 * - `torso` (`scale`, `glaze`, `emissive_rune`): Broad pale glacial-blue armored
 *   quadruped chest/barrel body with glossy crystalline dorsal spines (`glaze`)
 *   and blazing cyan frost-core chest sternum (`emissive_rune`).
 * - `head` (`scale`, `glaze`, `emissive_rune`): Thick frosted neck, square-jawed
 *   glacier skull, swept frosted horns (`glaze`), ice-fangs, and glowing cyan eyes.
 * - `tail` (`scale`, `ice`): Armored tail ending in a wide serrated icy tail-fluke.
 * - `leg_FL`, `leg_FR`, `leg_BL`, `leg_BR` (`scale`): Four muscular splayed
 *   alpine legs grounded firmly on 3-toed ice talons at y = 0..2.
 */

import {
  DRAGON_VOXEL_SIZE_METERS,
  buildDragonEntry,
  createDragonRig,
} from './dragonRigHelper.js';

export const ASSET_ID = 'crt_frostpeak_rime_glacier_drake';
export const BIOME_ID = 'alpine_snowpeak';
export const FACTION_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = DRAGON_VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '霜峰寒晶冰川巨龙';
const ASSET_NAME_EN = 'Frostpeak Rime Glacier Drake';
const ASSET_LORE_ZH =
  '蛰伏于高寒雪峰与铁棘边疆绝壁的四足冰川巨龙，淡冰蓝重鳞叠覆肩背，脊柱竖立晶莹琉璃冰刺，胸口嵌有炽亮冰青霜核，宽大锯齿冰晶尾鳍可横扫雪崩。';

const SHARED_MATERIALS = Object.freeze(['scale', 'glaze', 'ice', 'emissive_rune', 'eye_luminous']);

// Pale glacial-blue armored scales, fjord-blue belly, translucent-glaze crystals & cyan frost core
function glacialScale(x, y, z) {
  const plate = Math.floor(z / 4) + Math.floor(y / 4);
  if (y <= 15) return 0x4b7094;
  if (y >= 30 || Math.abs(x) >= 15) return plate % 3 === 0 ? 0xc8e7f8 : 0x9ecae6;
  return plate % 2 === 0 ? 0x82b2d4 : 0x628fb5;
}

function bellyFrost(x, y, z) {
  const rib = Math.floor(z / 3) & 1;
  return rib ? 0xd8effc : 0x99bfd9;
}

function crystalGlaze(x, y, z, t = 0, facet = 0) {
  const band = t > 0.72 ? 2 : t > 0.36 ? 1 : 0;
  const bright = facet % 0.33 < 0.16;
  if (band === 2) return bright ? 0xdaf8ff : 0x9ee8ff;
  if (band === 1) return bright ? 0x6cd1f5 : 0x46b0de;
  return bright ? 0x3b96cc : 0x2876ab;
}

function frostedHorn(x, y, z, t = 0) {
  if (t > 0.7) return 0xe8f9ff;
  if (t > 0.35) return 0xa4cce6;
  return 0x5a7f9e;
}

function iceFluke(x, y, z, u = 0, v = 0) {
  const edge = Math.max(u, v);
  if (edge > 0.72) return 0xdaf7ff;
  if (edge > 0.4) return 0x8cd2f2;
  return 0x4c9ed1;
}

function frostCore(x, y, z) {
  const w = Math.sin(Math.floor(y / 2) * 0.8 + Math.floor(x / 2) * 0.75) + Math.cos(Math.floor(z / 2) * 0.75);
  if (w > 0.65) return 0xe8ffff;
  if (w > -0.2) return 0x42e8ff;
  return 0x1199e0;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'reptile_drake',
  archetype: 'quadruped_heavy',
  intelligenceTier: 'Cunning',
  dignityTier: 'WorldBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'SlitVertical',
  nocturnalDilate: true,
  nightGlow: 0.98,
  moodTint: Object.freeze([0.24, 0.88, 1.0]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.36, 0.24, 0.72]),
      max: Object.freeze([-0.2, 0.4, 0.88]),
    }),
    center: Object.freeze([-0.28, 0.32, 0.8]),
    facing: Object.freeze([-0.42, 0, 0.9]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#42e8ff',
    eyelidHex: '#5d87ad',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.2, 0.24, 0.72]),
      max: Object.freeze([0.36, 0.4, 0.88]),
    }),
    center: Object.freeze([0.28, 0.32, 0.8]),
    facing: Object.freeze([0.42, 0, 0.9]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#42e8ff',
    eyelidHex: '#5d87ad',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_bite',
  'attack_tail_sweep',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'heavy',
  bendSign: 1,
  attackStyle: 'frost_breath_lunge',
  intelligenceTier: 'Cunning',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['perch', 'slumber']),
  idle: 'guard',
  strideHz: 0.84,
  sway: 0.055,
  lateral: 0.028,
  counter: 0.09,
  tailLag: 0.48,
  crestLag: 0.2,
  breathHz: 0.34,
  breath: 0.02,
  curiosity: 0.16,
  windup: 0.46,
  strike: 0.18,
  recovery: 0.48,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL']), at: Object.freeze([0, -0.88, 0.12]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR']), at: Object.freeze([0, -0.88, 0.12]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL']), at: Object.freeze([0, -0.88, 0.08]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR']), at: Object.freeze([0, -0.88, 0.08]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.16, 1.36]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.72, 0.0]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'torso', at: Object.freeze([0, 0.62, -0.4]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const RIG_PROFILE = Object.freeze({
  archetype: 'quadruped',
  boneCount: 8,
  meshBoneCount: 7,
  wings: 0,
  legs: 4,
  tailSegments: 1,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  maxDrawCalls: 12,
  materialKeys: SHARED_MATERIALS,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'frostpeak_glacier_drake_alpha',
    look: Object.freeze({ familyId: 'glacier_drake', rank: 'world_boss', form: 'rime_crest', regional: BIOME_ID }),
    structuralSummary: 'Four-legged alpine ice drake with pale glacial-blue armored scale plates, translucent-glaze crystalline dorsal spines, glowing cyan frost-core chest and eyes, frosted horns, and serrated icy tail-fluke.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.14, y: 0, z: -2.54 }),
  max: Object.freeze({ x: 1.14, y: 2.6, z: 2.54 }),
});

export function buildFrostpeakRimeGlacierDrakeVisual(ctx = {}) {
  const rig = createDragonRig(ASSET_ID, VOXEL_SIZE_METERS, SHARED_MATERIALS, 'quadruped', ctx, {
    lodStep: 2,
    clips: AVAILABLE_ACTIONS,
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    rigProfileExtra: { wings: 0, legs: 4, tailSegments: 1 },
  });

  // 1. TORSO (scale + glaze + emissive_rune = 3 dc)
  rig.part('torso', 'root', [0, 25, 0], [-22, 10, -28], [22, 66, 26], ({ sweep, ellipsoid, box, facetedCrystal }) => {
    // Massive broad-chested alpine glacier drake torso tapering toward haunches
    sweep(
      [
        [0, 27, 17, 13.8, 12.2, 10.0],
        [0, 26, 6, 15.6, 12.6, 10.8],
        [0, 24, -7, 13.8, 11.2, 10.4],
        [0, 23, -19, 11.4, 9.8, 8.8],
      ],
      glacialScale,
      'scale'
    );

    // Armored overlapping shoulder glacier plates & pale frosted belly keel
    for (const s of [-1, 1]) {
      ellipsoid(s * 14.2, 27.5, 13, 5.2, 6.2, 7.6, glacialScale, 'scale');
      ellipsoid(s * 13.5, 24.5, -13, 4.6, 5.6, 6.8, glacialScale, 'scale');
      // Sculpted angular shoulder ice-pauldron crystals
      facetedCrystal([s * 14, 31, 12], [s * 20, 41, 6], 3.2, 1.45, crystalGlaze, 'glaze', 6);
    }
    for (const rz of [14, 6, -2, -10]) {
      ellipsoid(0, 16.5, rz, 9.8, 3.0, 3.8, bellyFrost, 'scale');
    }

    // Proud blazing cyan FROST-CORE sternum diamond & glowing shoulder veins (`emissive_rune`)
    ellipsoid(0, 27.0, 25.2, 5.8, 6.4, 3.6, frostCore, 'emissive_rune');
    facetedCrystal([0, 26.5, 24.5], [0, 35.5, 26.2], 3.4, 1.5, frostCore, 'emissive_rune', 4);
    box(-10, 24, 20, 10, 27, 25, frostCore, 'emissive_rune');
    box(-8, 19, 14, 8, 22, 21, frostCore, 'emissive_rune');
    for (const s of [-1, 1]) {
      box(s * 12, 24, 6, s * 15, 28, 11, frostCore, 'emissive_rune');
      box(s * 11, 22, -4, s * 14, 25, 1, frostCore, 'emissive_rune');
    }

    // Towering translucent-glaze crystalline dorsal spines erupting along spine (`y = 65`!)
    const mainSpines = [
      [[0, 36, 15], [0, 56, 8], 4.0, 1.6],
      [[0, 37, 5], [0, 64, -2], 4.4, 1.65],
      [[0, 35, -5], [0, 59, -12], 3.8, 1.55],
      [[0, 32, -15], [0, 49, -22], 3.2, 1.45],
    ];
    for (const [b, t, rb, rt] of mainSpines) {
      facetedCrystal(b, t, rb, rt, crystalGlaze, 'glaze', 6);
    }
    // Flanking secondary crystalline dorsal ridge clusters
    for (const s of [-1, 1]) {
      for (const [bz, ty] of [[10, 46], [0, 51], [-10, 43]]) {
        facetedCrystal([s * 6.5, 33, bz], [s * 10.5, ty, bz - 5], 2.5, 1.35, crystalGlaze, 'glaze', 6);
      }
    }
  }, 'scale');

  // 2. HEAD + NECK (scale + glaze + emissive_rune = 3 dc)
  rig.part('head', 'torso', [0, 30, 19], [-20, 18, 12], [20, 60, 60], ({ sweep, ellipsoid, box, facetedCrystal }) => {
    // Powerful muscular alpine dragon neck arcing forward & proudly up
    sweep(
      [
        [0, 29, 18, 9.6, 8.8, 7.6],
        [0, 34, 26, 8.4, 7.8, 7.4],
        [0, 38, 33, 8.6, 7.0, 7.6],
      ],
      glacialScale,
      'scale'
    );
    // Frosted nape crystalline mane spikes
    facetedCrystal([0, 39, 23], [0, 50, 16], 2.8, 1.4, crystalGlaze, 'glaze', 6);
    facetedCrystal([0, 43, 29], [0, 53, 22], 2.5, 1.35, crystalGlaze, 'glaze', 6);

    // Broad armored ice-drake skull + sleek elongated dragon muzzle reaching z = 58
    ellipsoid(0, 39, 36, 9.6, 6.0, 8.2, glacialScale, 'scale');
    sweep(
      [
        [0, 38.8, 38, 8.2, 4.8, 6.6],
        [0, 37.8, 48, 5.6, 3.8, 6.0],
        [0, 37.0, 56, 3.6, 2.6, 3.2],
      ],
      glacialScale,
      'scale'
    );
    // Frosted nasal crest horn
    facetedCrystal([0, 39.5, 52.5], [0, 45.5, 55.0], 2.0, 1.25, frostedHorn, 'glaze', 6);

    // Lower heavy armored jaw angled cleanly open showing luminous frost-maw core
    sweep(
      [
        [0, 33.2, 35, 7.2, 2.6, 5.8],
        [0, 31.2, 45, 5.0, 2.2, 5.6],
        [0, 30.2, 53.5, 3.0, 2.0, 2.8],
      ],
      bellyFrost,
      'scale'
    );
    // Frosted chin icicle beard spikes
    for (const s of [-1, 1]) {
      facetedCrystal([s * 4.2, 31.0, 43], [s * 6.0, 24.0, 39], 1.8, 1.25, frostedHorn, 'glaze', 6);
      // Icy jaw fangs
      box(s * 3.8, 34, 49, s * 3.8 + (s > 0 ? 1 : -1), 36, 51, 0xeafaff, 'glaze');
      box(s * 4.8, 34, 43, s * 4.8 + (s > 0 ? 1 : -1), 36, 45, 0xeafaff, 'glaze');
    }
    // Glowing cyan frost-breath throat lining inside maw
    box(-4, 33, 36, 4, 36, 50, frostCore, 'emissive_rune');

    // Swept frosted alpine drake horns (`glaze`) & flared cheek armor
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 6.2, 42.5, 33, 3.0, 2.8, 3.0],
          [s * 11.4, 47.0, 26, 2.4, 2.4, 2.4],
          [s * 16.0, 51.5, 19, 1.9, 1.9, 2.0],
          [s * 18.2, 55.0, 14, 1.5, 1.5, 1.5],
        ],
        frostedHorn,
        'glaze'
      );
      // Swept frost cheek horn fins
      facetedCrystal([s * 7.8, 37.5, 32], [s * 16.2, 39.0, 23], 2.6, 1.4, frostedHorn, 'glaze', 6);
      // Glowing cyan eyes (2x3x3 thick, proud of brow recess for crisp LOD1 read!)
      const ex0 = s < 0 ? -9 : 6;
      const ex1 = s < 0 ? -6 : 9;
      box(s < 0 ? -9 : 5, 41, 37, s < 0 ? -5 : 9, 43, 41, glacialScale, 'scale');
      box(ex0, 38, 38, ex1, 40, 42, (x, y, z) => (y >= 39 && z >= 40 ? 0xf2ffff : 0x2de0ff), 'eye_luminous');
    }
  }, 'scale');

  // 3. ARMORED TAIL + SERRATED ICY TAIL-FLUKE (`scale` + `ice` = 2 dc)
  rig.part('tail', 'torso', [0, 22, -21], [-16, 10, -68], [16, 46, -15], ({ sweep, facetedCrystal, bladeFin }) => {
    sweep(
      [
        [0, 22.5, -18, 9.6, 8.2, 6.8],
        [0, 20.5, -30, 7.6, 6.4, 6.2],
        [0, 18.5, -42, 5.8, 4.8, 5.6],
        [0, 17.5, -53, 4.2, 3.8, 4.6],
        [0, 18.0, -62, 2.8, 2.8, 3.2],
      ],
      glacialScale,
      'scale'
    );

    // Dorsal glacial tail-crest spines
    for (const [tz, by, ty] of [[-26, 26, 42], [-37, 23, 36], [-48, 20, 31]]) {
      facetedCrystal([0, by, tz], [0, ty, tz - 4], 2.6, 1.35, iceFluke, 'ice', 6);
    }

    // Wide serrated icy twin tail-fluke blades (`ice`, thick 2-vox blades!)
    bladeFin([-1.5, 18.0, -50], [-14.5, 19.5, -60], [-12.0, 18.5, -66], [-1.5, 17.5, -61], 1, iceFluke, 'ice');
    bladeFin([1.5, 18.0, -50], [14.5, 19.5, -60], [12.0, 18.5, -66], [1.5, 17.5, -61], 1, iceFluke, 'ice');
    // Secondary serrated edge teeth fanning out of the icy tail-fluke
    facetedCrystal([-8, 18.5, -58], [-15.5, 22.5, -64], 2.0, 1.3, iceFluke, 'ice', 6);
    facetedCrystal([8, 18.5, -58], [15.5, 22.5, -64], 2.0, 1.3, iceFluke, 'ice', 6);
    // Spearhead terminal glacier tip
    facetedCrystal([0, 18.0, -60], [0, 19.5, -67], 2.6, 1.35, iceFluke, 'ice', 6);
  }, 'scale');

  // 4. FOUR MUSCULAR SPLAYED ALPINE LEGS (`scale` = 1 dc each -> 4 dc total)
  const legDefs = [
    { name: 'leg_FL', s: -1, hipZ: 14, kneeZ: 17, footZ: 18, footX: -22 },
    { name: 'leg_FR', s: 1, hipZ: 14, kneeZ: 17, footZ: 18, footX: 22 },
    { name: 'leg_BL', s: -1, hipZ: -14, kneeZ: -18, footZ: -15, footX: -22 },
    { name: 'leg_BR', s: 1, hipZ: -14, kneeZ: -18, footZ: -15, footX: 22 },
  ];
  for (const lg of legDefs) {
    const s = lg.s;
    const x0 = Math.min(s * 9, lg.footX + s * 7);
    const x1 = Math.max(s * 9, lg.footX + s * 7);
    const zMin = Math.min(lg.hipZ, lg.kneeZ, lg.footZ) - 10;
    const zMax = Math.max(lg.hipZ, lg.kneeZ, lg.footZ) + 12;
    rig.part(lg.name, 'torso', [s * 15, 22, lg.hipZ], [x0, 0, zMin], [x1, 29, zMax], ({ sweep, facetedCrystal, talonFoot }) => {
      sweep(
        [
          [s * 14.5, 22.5, lg.hipZ, 5.4, 5.2, 5.4],
          [s * 19.0, 14.5, lg.kneeZ, 4.4, 4.4, 4.6],
          [lg.footX, 5.0, lg.footZ, 4.2, 4.0, 4.4],
        ],
        glacialScale,
        'scale'
      );
      // Frosted knee/hock armor spur
      facetedCrystal(
        [s * 19.5, 15.0, lg.kneeZ],
        [s * 23.5, 19.0, lg.kneeZ - (lg.hipZ > 0 ? 4 : 4)],
        2.0,
        1.25,
        bellyFrost,
        'scale',
        6
      );
      // Grounded 3-clawed alpine ice-talon (`y = 0..2`)
      talonFoot(lg.footX, lg.footZ, 4.5, 4.5, 6.0, glacialScale, 0xe4f7ff, 'scale', 1);
    }, 'scale');
  }

  return rig.complete();
}

export const ASSET_ENTRY = buildDragonEntry({
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  biomeId: BIOME_ID,
  polityId: FACTION_ID,
  subBiomes: [BIOME_ID, FACTION_ID],
  rigCategory: 'quadruped',
  rigProfile: RIG_PROFILE,
  tier: 4,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  bounds: DEFAULT_BOUNDS,
  sharedMaterialKeys: SHARED_MATERIALS,
  tags: ['fauna', 'creature', 'dragon', 'drake', 'world_boss', 'apex', 'alpine', 'ice', BIOME_ID, FACTION_ID],
  combatStats: {
    level: 13,
    maxHp: 520,
    ac: 20,
    speed: 10.5,
    abilities: { STR: 25, DEX: 12, CON: 24, INT: 11, WIS: 15, CHA: 16 },
    actions: ['glacier_breath', 'frost_core_nova', 'serrated_fluke_sweep', 'rime_claw_crush'],
    xpReward: 6400,
  },
  bodyProfile: {
    raceId: ASSET_ID,
    stature: 2.6,
    shoulderWidth: 2.28,
    bodyLength: 5.08,
    footPlaneY: 0,
  },
  sockets: [
    Object.freeze({ id: 'socket_frost_maw', bone: 'head', offset: Object.freeze({ x: 0, y: 0.16, z: 1.36 }) }),
    Object.freeze({ id: 'socket_frost_core', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.1, z: 0.96 }) }),
    Object.freeze({ id: 'socket_tail_fluke', bone: 'tail', offset: Object.freeze({ x: 0, y: -0.14, z: -1.8 }) }),
  ],
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#3e5e7d', eyelidHex: '#84b3d4' },
    mouth: { bone: 'head', lipHex: '#5d87ad', backingHex: '#42e8ff' },
    overlays: { eyeGlow01: 0.98, eyeGlowHex: '#42e8ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  buildVisual: buildFrostpeakRimeGlacierDrakeVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
