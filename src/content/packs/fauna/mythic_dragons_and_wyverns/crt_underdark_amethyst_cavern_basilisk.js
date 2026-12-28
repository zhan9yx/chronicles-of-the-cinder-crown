/**
 * @file src/content/packs/fauna/mythic_dragons_and_wyverns/crt_underdark_amethyst_cavern_basilisk.js
 * Apex draconic world-boss for `underdark_mycelium_cavern` / `underdark_drow_enclave`:
 *   Underdark Amethyst Cavern Basilisk (`vs = 0.04m`, ~2.48m wide x ~2.36m tall x ~4.68m long).
 *
 * Anatomy & material architecture (3 canonical materials, 12 draw calls <= 12):
 * - `torso` (`stone`, `emissive_rune`): Broad heavy slate-indigo armored carapace
 *   crowned by faceted violet-amethyst dorsal crystal clusters (`emissive_rune`).
 * - `head` (`stone`, `emissive_rune`): Wide plated slate-indigo frilled crest,
 *   powerful hooked jaw with jagged fangs, and piercing violet gaze eyes.
 * - `tail` (`scale`, `emissive_rune`): Armored serpentine tail culminating in a
 *   massive clubbed faceted amethyst crystal mace.
 * - `leg_FL`, `leg_FR`, `leg_ML`, `leg_MR`, `leg_BL`, `leg_BR` (`scale`): Heavy
 *   multi-limb 6-legged subterranean clawed stance grounded at y = 0..2.
 */

import {
  DRAGON_VOXEL_SIZE_METERS,
  buildDragonEntry,
  createDragonRig,
} from './dragonRigHelper.js';

export const ASSET_ID = 'crt_underdark_amethyst_cavern_basilisk';
export const BIOME_ID = 'underdark_mycelium_cavern';
export const FACTION_ID = 'underdark_drow_enclave';
export const VOXEL_SIZE_METERS = DRAGON_VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '幽暗紫晶洞窟蜥龙王';
const ASSET_NAME_EN = 'Underdark Amethyst Cavern Basilisk';
const ASSET_LORE_ZH =
  '潜伏于幽暗菌洞与卓尔飞地深处的六足重甲洞窟蜥龙王，板岩靛青石甲与巨型领盾如盾墙耸立，背脊丛生切面锐利的紫晶簇群，重尾末梢凝结着灼耀紫光的晶锤。';

const SHARED_MATERIALS = Object.freeze(['stone', 'scale', 'emissive_rune', 'eye_luminous']);

// Plated slate-indigo cavern armor, dark violet scales & vivid faceted amethyst crystals
function slateArmor(x, y, z) {
  const band = Math.floor(z / 4) + Math.floor(y / 4);
  if (y <= 14) return 0x242538;
  if (band % 3 === 0) return 0x565b82;
  if (band % 3 === 1) return 0x3b3e5c;
  return 0x2b2d45;
}

function indigoScale(x, y, z) {
  const band = Math.floor(z / 3) + Math.floor(y / 3);
  if (band % 3 === 0) return 0x4d4b78;
  if (band % 3 === 1) return 0x323152;
  return 0x201f36;
}

function crestRimColor(x) {
  return Math.abs(x) >= 14 ? 0x726ba1 : 0x47496e;
}

function fangPale() {
  return 0xdcd4eb;
}

function amethystCrystal(x, y, z, t = 0, facet = 0) {
  const band = t > 0.7 ? 2 : t > 0.34 ? 1 : 0;
  const bright = facet % 0.33 < 0.16;
  if (band === 2) return bright ? 0xf2b5ff : 0xdc7eff;
  if (band === 1) return bright ? 0xc052ff : 0x9932e0;
  return bright ? 0x7d26c4 : 0x561799;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'reptile_basilisk',
  archetype: 'arachnid_multileg',
  intelligenceTier: 'Instinct',
  dignityTier: 'WorldBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 1.0,
  moodTint: Object.freeze([0.78, 0.34, 1.0]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.36, 0.2, 0.68]),
      max: Object.freeze([-0.2, 0.36, 0.84]),
    }),
    center: Object.freeze([-0.28, 0.28, 0.76]),
    facing: Object.freeze([-0.4, 0, 0.92]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#df6eff',
    eyelidHex: '#393c58',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.2, 0.2, 0.68]),
      max: Object.freeze([0.36, 0.36, 0.84]),
    }),
    center: Object.freeze([0.28, 0.28, 0.76]),
    facing: Object.freeze([0.4, 0, 0.92]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#df6eff',
    eyelidHex: '#393c58',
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
  attackStyle: 'crystal_tail_slam',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['burrow_rest', 'threat_flare']),
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.05,
  lateral: 0.036,
  counter: 0.08,
  tailLag: 0.54,
  crestLag: 0.18,
  breathHz: 0.38,
  breath: 0.016,
  curiosity: 0.18,
  windup: 0.42,
  strike: 0.16,
  recovery: 0.44,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL']), at: Object.freeze([0, -0.76, 0.12]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR']), at: Object.freeze([0, -0.76, 0.12]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'ML', chain: Object.freeze(['leg_ML']), at: Object.freeze([0, -0.72, 0.0]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'MR', chain: Object.freeze(['leg_MR']), at: Object.freeze([0, -0.72, 0.0]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL']), at: Object.freeze([0, -0.76, -0.08]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR']), at: Object.freeze([0, -0.76, -0.08]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.12, 1.16]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.64, 0.0]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'torso', at: Object.freeze([0, 0.56, -0.4]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const RIG_PROFILE = Object.freeze({
  archetype: 'arachnid',
  boneCount: 10,
  meshBoneCount: 9,
  wings: 0,
  legs: 6,
  tailSegments: 1,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  maxDrawCalls: 12,
  materialKeys: SHARED_MATERIALS,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'underdark_amethyst_basilisk_alpha',
    look: Object.freeze({ familyId: 'cavern_basilisk', rank: 'world_boss', form: 'amethyst_cluster', regional: BIOME_ID }),
    structuralSummary: 'Six-legged armored subterranean drake-basilisk with faceted violet-amethyst dorsal crystal clusters, plated slate-indigo frilled crest and powerful jaw, and heavy clubbed crystal tail.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.22, y: 0, z: -2.36 }),
  max: Object.freeze({ x: 1.22, y: 2.28, z: 2.36 }),
});

export function buildUnderdarkAmethystCavernBasiliskVisual(ctx = {}) {
  const rig = createDragonRig(ASSET_ID, VOXEL_SIZE_METERS, SHARED_MATERIALS, 'arachnid', ctx, {
    lodStep: 2,
    clips: AVAILABLE_ACTIONS,
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    rigProfileExtra: { wings: 0, legs: 6, tailSegments: 1 },
  });

  // 1. TORSO (stone + emissive_rune = 2 dc)
  rig.part('torso', 'root', [0, 20, 0], [-22, 8, -28], [22, 60, 26], ({ sweep, ellipsoid, box, facetedCrystal }) => {
    // Low-slung heavy subterranean armored carapace
    sweep(
      [
        [0, 21.5, 17, 13.6, 10.6, 9.6],
        [0, 22.0, 4, 16.4, 11.4, 11.4],
        [0, 21.0, -9, 15.6, 10.8, 10.8],
        [0, 19.5, -21, 12.0, 8.8, 8.8],
      ],
      slateArmor,
      'stone'
    );

    // Overlapping banded dorsal slate-indigo armor carapace slabs
    for (const [cz, cw] of [[14, 13.5], [5, 16.6], [-4, 16.4], [-13, 14.0]]) {
      ellipsoid(0, 25.5, cz, cw, 6.2, 4.4, crestRimColor, 'stone');
    }

    // Thick low armored belly plate
    box(-10, 11, -18, 10, 14, 18, slateArmor, 'stone');

    // Dramatic FACETED VIOLET-AMETHYST dorsal crystal clusters (`emissive_rune`)
    const clusters = [
      // Central tall spire triad
      [[0, 29, 4], [0, 56, -2], 4.8, 1.8],
      [[0, 29, 12], [-2, 46, 6], 3.8, 1.55],
      [[0, 27, -8], [1, 50, -15], 4.2, 1.65],
      // Left angled crystal burst
      [[-7, 27, 8], [-16, 48, 3], 3.8, 1.55],
      [[-8, 27, -2], [-18, 52, -8], 4.0, 1.6],
      [[-6, 24, -14], [-14, 41, -20], 3.2, 1.45],
      // Right angled crystal burst
      [[7, 27, 8], [16, 48, 3], 3.8, 1.55],
      [[8, 27, -2], [18, 52, -8], 4.0, 1.6],
      [[6, 24, -14], [14, 41, -20], 3.2, 1.45],
    ];
    for (const [b, t, rb, rt] of clusters) {
      facetedCrystal(b, t, rb, rt, amethystCrystal, 'emissive_rune', 6);
    }

    // Subtle lateral flank crystal nodules + glowing chest seam tying front to dorsal crystals
    for (const s of [-1, 1]) {
      facetedCrystal([s * 14, 21, 10], [s * 19, 27, 8], 2.5, 1.35, amethystCrystal, 'emissive_rune', 6);
      facetedCrystal([s * 14, 20, -6], [s * 19, 26, -10], 2.6, 1.35, amethystCrystal, 'emissive_rune', 6);
    }
    facetedCrystal([0, 18, 22], [0, 23, 25], 3.0, 1.45, amethystCrystal, 'emissive_rune', 6);
  }, 'stone');

  // 2. HEAD + WIDE ARCHED PLATED SLATE-INDIGO FRILLED CREST + POWERFUL JAW (stone + emissive_rune = 2 dc)
  rig.part('head', 'torso', [0, 22, 19], [-24, 10, 12], [24, 52, 52], ({ sweep, ellipsoid, box, facetedCrystal }) => {
    // Stout thick armored basilisk neck
    sweep(
      [
        [0, 21.5, 18, 10.6, 8.8, 7.6],
        [0, 23.0, 25, 9.8, 8.2, 7.2],
      ],
      slateArmor,
      'stone'
    );

    // Wide swept-back arched triceratops/cobra armored frill shield fanning across X (no boxy ears!)
    ellipsoid(0, 29, 22, 19.5, 14.5, 3.0, (x, y) => {
      const dist = Math.hypot(x / 19.5, (y - 29) / 14.5);
      return dist > 0.72 ? 0x6b6599 : 0x3b3e5c;
    }, 'stone');
    // Radial armored crest buttress ribs fanning outward and slightly backward
    const ribSpecs = [
      [[0, 27, 23], [0, 46, 17], 3.0, 1.6],
      [[-5, 27, 23], [-14, 42, 17], 2.8, 1.5],
      [[5, 27, 23], [14, 42, 17], 2.8, 1.5],
      [[-9, 24, 23], [-21, 33, 18], 2.6, 1.45],
      [[9, 24, 23], [21, 33, 18], 2.6, 1.45],
      [[-10, 20, 23], [-20, 21, 19], 2.3, 1.4],
      [[10, 20, 23], [20, 21, 19], 2.3, 1.4],
    ];
    for (const [b, t, rb, rt] of ribSpecs) {
      facetedCrystal(b, t, rb, rt, crestRimColor, 'stone', 6);
    }

    // Armored crest crown crystal horns glowing violet (`emissive_rune`)
    for (const s of [-1, 1]) {
      facetedCrystal([s * 11, 37, 19], [s * 17, 46, 15], 2.5, 1.35, amethystCrystal, 'emissive_rune', 6);
      facetedCrystal([s * 17, 29, 19], [s * 23, 34, 16], 2.2, 1.3, amethystCrystal, 'emissive_rune', 6);
    }
    facetedCrystal([0, 41, 19], [0, 50, 16], 2.8, 1.4, amethystCrystal, 'emissive_rune', 6);

    // Broad armored basilisk cranium & heavy crushing snout reaching z = 50
    ellipsoid(0, 24.5, 31, 10.8, 7.2, 8.6, slateArmor, 'stone');
    sweep(
      [
        [0, 24.5, 33, 9.6, 5.4, 6.8],
        [0, 23.0, 42, 7.4, 4.4, 5.8],
        [0, 21.5, 48, 4.8, 3.6, 3.4],
      ],
      slateArmor,
      'stone'
    );
    // Heavy hooked nose-beak / prow plate
    box(-3, 18, 47, 3, 23, 51, crestRimColor, 'stone');

    // Powerful gaping lower jaw crushing carapace
    sweep(
      [
        [0, 17.5, 30, 8.8, 3.2, 6.2],
        [0, 15.0, 39, 6.8, 2.8, 5.6],
        [0, 14.5, 46, 4.2, 2.4, 3.0],
      ],
      crestRimColor,
      'stone'
    );
    // Glowing violet-amethyst maw core lining
    box(-5, 17, 34, 5, 20, 44, amethystCrystal, 'emissive_rune');
    // Pale jagged interlocking basilisk fangs
    for (const s of [-1, 1]) {
      box(s * 4.5, 18, 42, s * 4.5 + (s > 0 ? 1 : -1), 21, 44, fangPale, 'stone');
      box(s * 5.8, 18, 37, s * 5.8 + (s > 0 ? 1 : -1), 21, 39, fangPale, 'stone');
      box(s * 4.0, 15, 41, s * 4.0 + (s > 0 ? 1 : -1), 17, 43, fangPale, 'stone');
    }

    // Piercing glowing violet-amethyst gaze eyes with rich magenta iris & centered bright core
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -10 : 7;
      const ex1 = s < 0 ? -7 : 10;
      box(s < 0 ? -10 : 6, 28, 33, s < 0 ? -5 : 10, 30, 37, slateArmor, 'stone');
      box(ex0, 24, 34, ex1, 27, 38, (x, y, z) => (y === 25 && z >= 36 && (x === -8 || x === 8) ? 0xffe8ff : y === 26 ? 0xaa24ff : 0xd95aff), 'eye_luminous');
    }
  }, 'stone');

  // 3. CLUBBED AMETHYST CRYSTAL TAIL (`scale` + `emissive_rune` = 2 dc)
  rig.part('tail', 'torso', [0, 19, -20], [-14, 8, -66], [14, 42, -14], ({ sweep, ellipsoid, facetedCrystal }) => {
    sweep(
      [
        [0, 19.5, -18, 9.6, 7.6, 6.4],
        [0, 17.0, -30, 7.6, 6.0, 6.0],
        [0, 15.5, -42, 6.0, 4.8, 5.4],
        [0, 16.0, -52, 5.2, 4.4, 4.8],
      ],
      indigoScale,
      'scale'
    );

    // Armored tail mace bulb housing
    ellipsoid(0, 17.5, -56, 7.8, 6.8, 7.0, indigoScale, 'scale');

    // Dorsal crystal spines marching down tail into massive CLUBBED CRYSTAL MACE!
    facetedCrystal([0, 22, -28], [0, 35, -34], 2.8, 1.4, amethystCrystal, 'emissive_rune', 6);
    facetedCrystal([0, 20, -40], [0, 32, -46], 2.6, 1.4, amethystCrystal, 'emissive_rune', 6);

    // Massive radiating amethyst crystal mace cluster
    facetedCrystal([0, 19, -56], [0, 34, -61], 4.2, 1.7, amethystCrystal, 'emissive_rune', 6);
    facetedCrystal([-5, 18, -56], [-13, 25, -60], 3.4, 1.5, amethystCrystal, 'emissive_rune', 6);
    facetedCrystal([5, 18, -56], [13, 25, -60], 3.4, 1.5, amethystCrystal, 'emissive_rune', 6);
    facetedCrystal([-4, 16, -59], [-10, 15, -65], 3.0, 1.45, amethystCrystal, 'emissive_rune', 6);
    facetedCrystal([4, 16, -59], [10, 15, -65], 3.0, 1.45, amethystCrystal, 'emissive_rune', 6);
    facetedCrystal([0, 17, -60], [0, 18, -65], 3.8, 1.6, amethystCrystal, 'emissive_rune', 6);
  }, 'scale');

  // 4. SIX MULTI-LIMB CLAWED SUBTERRANEAN LEGS (`scale` = 1 dc each -> 6 dc total)
  const legDefs = [
    { name: 'leg_FL', s: -1, hipZ: 14, kneeZ: 18, footZ: 19, footX: -23 },
    { name: 'leg_FR', s: 1, hipZ: 14, kneeZ: 18, footZ: 19, footX: 23 },
    { name: 'leg_ML', s: -1, hipZ: 0, kneeZ: 1, footZ: 1, footX: -25 },
    { name: 'leg_MR', s: 1, hipZ: 0, kneeZ: 1, footZ: 1, footX: 25 },
    { name: 'leg_BL', s: -1, hipZ: -15, kneeZ: -19, footZ: -16, footX: -23 },
    { name: 'leg_BR', s: 1, hipZ: -15, kneeZ: -19, footZ: -16, footX: 23 },
  ];
  for (const lg of legDefs) {
    const s = lg.s;
    const x0 = Math.min(s * 9, lg.footX + s * 7);
    const x1 = Math.max(s * 9, lg.footX + s * 7);
    const zMin = Math.min(lg.hipZ, lg.kneeZ, lg.footZ) - 9;
    const zMax = Math.max(lg.hipZ, lg.kneeZ, lg.footZ) + 11;
    rig.part(lg.name, 'torso', [s * 14, 19, lg.hipZ], [x0, 0, zMin], [x1, 26, zMax], ({ sweep, talonFoot }) => {
      sweep(
        [
          [s * 13.5, 19.5, lg.hipZ, 4.8, 4.6, 4.8],
          [s * 19.5, 13.0, lg.kneeZ, 3.8, 3.8, 4.0],
          [lg.footX, 4.5, lg.footZ, 3.6, 3.5, 3.8],
        ],
        indigoScale,
        'scale'
      );
      // Heavy splayed 3-clawed subterranean cavern foot grounded at y = 0..2
      talonFoot(lg.footX, lg.footZ, 3.8, 3.8, 5.2, indigoScale, fangPale, 'scale', 1);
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
  rigCategory: 'arachnid',
  rigProfile: RIG_PROFILE,
  tier: 4,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  bounds: DEFAULT_BOUNDS,
  sharedMaterialKeys: SHARED_MATERIALS,
  tags: ['fauna', 'creature', 'basilisk', 'drake', 'world_boss', 'apex', 'underdark', 'amethyst', BIOME_ID, FACTION_ID],
  combatStats: {
    level: 14,
    maxHp: 540,
    ac: 20,
    speed: 9.5,
    abilities: { STR: 24, DEX: 13, CON: 24, INT: 6, WIS: 14, CHA: 14 },
    actions: ['amethyst_petrifying_gaze', 'crystal_mace_slam', 'frill_shield_charge', 'crushing_mandible_bite'],
    xpReward: 6900,
  },
  bodyProfile: {
    raceId: ASSET_ID,
    stature: 2.28,
    shoulderWidth: 2.44,
    bodyLength: 4.72,
    footPlaneY: 0,
  },
  sockets: [
    Object.freeze({ id: 'socket_gaze_maw', bone: 'head', offset: Object.freeze({ x: 0, y: 0.1, z: 1.18 }) }),
    Object.freeze({ id: 'socket_crystal_mace', bone: 'tail', offset: Object.freeze({ x: 0, y: 0.1, z: -1.6 }) }),
    Object.freeze({ id: 'socket_dorsal_cluster', bone: 'torso', offset: Object.freeze({ x: 0, y: 1.32, z: -0.04 }) }),
  ],
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#232438', eyelidHex: '#393c58' },
    mouth: { bone: 'head', lipHex: '#393c58', backingHex: '#c842ff' },
    overlays: { eyeGlow01: 1.0, eyeGlowHex: '#df6eff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  buildVisual: buildUnderdarkAmethystCavernBasiliskVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
