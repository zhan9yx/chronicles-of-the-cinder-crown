/**
 * @file src/content/packs/fauna/mythic_dragons_and_wyverns/crt_cinder_crown_ash_wyvern.js
 * Apex draconic world-boss for `volcanic_cinder_badlands` / `cinder_abyss_cult`:
 *   Cinder Crown Ash Wyvern (`vs = 0.04m`, ~5.6m wingspan x ~3.4m tall x ~4.8m long).
 *
 * Anatomy & material architecture (4 canonical materials, 12 draw calls <= 12):
 * - `torso` (`scale`, `emissive_rune`): Muscular charcoal-basalt barrel chest with
 *   glowing amber-orange furnace gullet cracks and jagged obsidian dorsal spines.
 * - `head` (`scale`, `glaze`, `emissive_rune`): S-curved armored neck, roaring
 *   fanged skull, blazing amber eyes & gullet core, and swept glossy obsidian
 *   crown-horns (`glaze`).
 * - `wing_L` / `wing_R` (`fur`, `emissive_rune`): Broad articulated charred-leather
 *   wings with pale-ash hooked wing-claws, 4 sweeping wing-fingers, thick 2x2-safe
 *   scalloped membranes, and glowing amber-orange wing-vein cracks.
 * - `leg_L` / `leg_R` (`scale`): Digitigrade hind talons grounded at y = 0..2.
 * - `tail` (`scale`): Sinuous spined whip-tail ending in a jagged bladed axe-fin.
 */

import {
  DRAGON_VOXEL_SIZE_METERS,
  buildDragonEntry,
  createDragonRig,
} from './dragonRigHelper.js';

export const ASSET_ID = 'crt_cinder_crown_ash_wyvern';
export const BIOME_ID = 'volcanic_cinder_badlands';
export const FACTION_ID = 'cinder_abyss_cult';
export const VOXEL_SIZE_METERS = DRAGON_VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '烬冠灰翼双足飞龙';
const ASSET_NAME_EN = 'Cinder Crown Ash Wyvern';
const ASSET_LORE_ZH =
  '盘踞焦烬荒原与深渊裂谷上空的王者飞龙，头顶黑曜石曲角如燃烧王冠，焦黑玄武鳞甲裂缝间透出炽亮琥珀炉火，宽展皮膜双翼遍布灼热火脉，长尾末端生有锯齿骨刃。';

const SHARED_MATERIALS = Object.freeze(['scale', 'fur', 'glaze', 'emissive_rune', 'eye_luminous']);

// Volcanic charcoal-basalt, scorched crimson leather, obsidian glaze & fiery amber-orange glow
function basaltScale(x, y, z) {
  const bx = Math.floor(x / 2);
  const by = Math.floor(y / 2);
  const bz = Math.floor(z / 2);
  const plate = Math.sin(bz * 0.72 + by * 0.48) + Math.cos(bx * 0.64);
  const ridge = Math.abs(x) <= 2 && y >= 32;
  if (ridge) return 0x524a54;
  if (y <= 22 && Math.abs(x) <= 7) {
    return plate > 0.2 ? 0x5c463d : 0x3b2f2c;
  }
  if (plate > 0.55) return 0x413b45;
  if (plate < -0.55) return 0x1e1b22;
  return 0x2d2831;
}

function bellyPlate(x, y, z) {
  const rib = Math.floor((z + y * 0.4) / 3) & 1;
  return rib ? 0x594237 : 0x382924;
}

function ashBoneColor(x, y, z) {
  if (y >= 54) return 0xded0bc;
  if (y >= 38) return 0xc2b29c;
  return 0x918373;
}

function obsidianCrown(x, y, z, t = 0) {
  const band = t * 0.7 + (Math.sin(Math.floor(y / 3) * 0.85) * 0.5 + 0.5) * 0.3;
  if (band > 0.66) return 0x433a57;
  if (band > 0.33) return 0x272233;
  return 0x14121b;
}

function emberCore(x, y, z) {
  const pulse = Math.sin(Math.floor(y / 3) * 0.7 + Math.floor(z / 3) * 0.65);
  if (pulse > 0.45) return 0xfff08a;
  if (pulse > -0.25) return 0xff9b1a;
  return 0xe64d12;
}

function leatherWing(x, y, z, u = 0, v = 0) {
  const dist = v * 0.85 + Math.abs(u - 0.5) * 0.3;
  if (v > 0.82) return 0x1b1417;
  if (dist > 0.58) return 0x2c1718;
  if (dist > 0.3) return 0x4a201b;
  return 0x65291f;
}

function wingArmBone(x, y, z) {
  return y >= 56 ? 0x4a3f45 : 0x2b2429;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'drake_wyvern',
  archetype: 'winged_drake',
  intelligenceTier: 'Cunning',
  dignityTier: 'WorldBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'SlitVertical',
  nocturnalDilate: true,
  nightGlow: 1.0,
  moodTint: Object.freeze([1.0, 0.58, 0.12]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.32, 0.52, 0.84]),
      max: Object.freeze([-0.16, 0.68, 1.0]),
    }),
    center: Object.freeze([-0.24, 0.6, 0.92]),
    facing: Object.freeze([-0.38, 0, 0.92]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff9d1a',
    eyelidHex: '#251f29',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.16, 0.52, 0.84]),
      max: Object.freeze([0.32, 0.68, 1.0]),
    }),
    center: Object.freeze([0.24, 0.6, 0.92]),
    facing: Object.freeze([0.38, 0, 0.92]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff9d1a',
    eyelidHex: '#251f29',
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
  'fly_flap',
  'fly_glide',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'attack_tail_sweep',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'winged_drake',
  anatomicalPreset: 'avian',
  bendSign: -1,
  attackStyle: 'breath_and_talon',
  intelligenceTier: 'Cunning',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['perch', 'soar']),
  idle: 'perch',
  strideHz: 1.08,
  sway: 0.06,
  lateral: 0.025,
  counter: 0.08,
  wingLag: 0.58,
  glideRatio: 0.52,
  tailLag: 0.72,
  breathHz: 0.42,
  breath: 0.024,
  curiosity: 0.24,
  windup: 0.44,
  strike: 0.16,
  recovery: 0.46,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({ id: 'L', chain: Object.freeze(['leg_L']), at: Object.freeze([0, -1.04, 0.08]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'R', chain: Object.freeze(['leg_R']), at: Object.freeze([0, -1.04, 0.08]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.52, 1.32]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.72, -0.12]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'torso', at: Object.freeze([0, 0.64, -0.36]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const RIG_PROFILE = Object.freeze({
  archetype: 'winged_drake',
  boneCount: 8,
  meshBoneCount: 7,
  wings: 2,
  legs: 2,
  tailSegments: 1,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  maxDrawCalls: 12,
  materialKeys: SHARED_MATERIALS,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'cinder_crown_ash_wyvern_alpha',
    look: Object.freeze({ familyId: 'cinder_wyvern', rank: 'world_boss', form: 'cinder_crown', regional: BIOME_ID }),
    structuralSummary: 'Colossal ash-basalt bipedal wyvern with swept obsidian crown-horns, fiery amber-orange gullet and wing-vein cracks, hooked wing-claws, hind talons, and jagged bladed tail.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -2.86, y: 0, z: -2.44 }),
  max: Object.freeze({ x: 2.86, y: 3.44, z: 2.44 }),
});

export function buildCinderCrownAshWyvernVisual(ctx = {}) {
  const rig = createDragonRig(ASSET_ID, VOXEL_SIZE_METERS, SHARED_MATERIALS, 'winged_drake', ctx, {
    lodStep: 2,
    clips: AVAILABLE_ACTIONS,
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    rigProfileExtra: { wings: 2, legs: 2, tailSegments: 1 },
  });

  // 1. TORSO (scale + emissive_rune = 2 dc)
  rig.part('torso', 'root', [0, 32, 0], [-16, 16, -28], [16, 62, 22], ({ sweep, ellipsoid, box, facetedCrystal }) => {
    // Powerful forward-pitched bipedal wyvern barrel chest -> tapered pelvis
    sweep(
      [
        [0, 42, 12, 11.4, 11.0, 9.5],
        [0, 37, 2, 12.6, 11.8, 10.2],
        [0, 31, -10, 10.8, 9.6, 9.5],
        [0, 27, -21, 8.2, 7.6, 7.4],
      ],
      basaltScale,
      'scale'
    );

    // Armored ribbed chest sternal plates + keel
    for (const [ry, rz, rw] of [[44, 16, 8.2], [38, 14, 9.0], [32, 10, 8.2], [26, 3, 6.8]]) {
      ellipsoid(0, ry, rz, rw, 3.0, 3.6, bellyPlate, 'scale');
    }

    // Proud fiery amber-orange furnace gullet & chest sternum cracks (`emissive_rune`)
    ellipsoid(0, 41, 19.2, 5.0, 6.2, 3.6, emberCore, 'emissive_rune');
    box(-7, 37, 15, 7, 40, 20, emberCore, 'emissive_rune');
    box(-6, 30, 12, 6, 33, 17, emberCore, 'emissive_rune');
    box(-3, 42, 16, 3, 52, 21, emberCore, 'emissive_rune');
    // Armored obsidian keel brackets framing the furnace heart
    for (const s of [-1, 1]) {
      box(s * 6, 34, 15, s * 8, 45, 19, basaltScale, 'scale');
    }

    // Lateral basalt wing-shoulder armor pauldrons anchoring wing joints
    for (const s of [-1, 1]) {
      ellipsoid(s * 10.5, 44.5, 5.5, 4.8, 5.2, 6.2, basaltScale, 'scale');
      ellipsoid(s * 11.2, 28.5, -6, 4.4, 5.4, 6.4, basaltScale, 'scale');
      // Fiery side rib-vents
      box(s * 10, 34, 1, s * 12, 37, 5, emberCore, 'emissive_rune');
      box(s * 9, 30, -6, s * 11, 32, -2, emberCore, 'emissive_rune');
    }

    // Jagged volcanic dorsal ridge spines marching down spine
    const dorsal = [
      [[0, 50, 12], [0, 60, 6], 3.2, 1.5],
      [[0, 46, 2], [0, 59, -4], 3.4, 1.5],
      [[0, 41, -7], [0, 52, -13], 2.9, 1.4],
      [[0, 35, -16], [0, 45, -22], 2.5, 1.4],
    ];
    for (const [b, t, rb, rt] of dorsal) {
      facetedCrystal(b, t, rb, rt, ashBoneColor, 'scale', 6);
    }
  }, 'scale');

  // 2. HEAD + S-NECK (scale + glaze + emissive_rune = 3 dc)
  rig.part('head', 'torso', [0, 44, 12], [-22, 34, 6], [22, 82, 52], ({ sweep, ellipsoid, box, facetedCrystal }) => {
    // Sweeping heroic S-curved wyvern neck lifting high above torso
    sweep(
      [
        [0, 43, 12, 7.6, 7.6, 7.0],
        [0, 50, 19, 6.8, 6.8, 6.4],
        [0, 57, 25, 6.2, 6.2, 6.2],
        [0, 62, 30, 6.8, 6.2, 6.8],
      ],
      basaltScale,
      'scale'
    );

    // Armored neck throat furnace cracks (`emissive_rune`) peeking between chin scutes
    for (const [ny, nz] of [[47, 21], [52, 26], [56, 30]]) {
      box(-3, ny, nz - 2, 3, ny + 2, nz + 2, emberCore, 'emissive_rune');
    }
    // Sharp nape dorsal neck spines
    for (const [b, t] of [
      [[0, 53, 15], [0, 61, 10]],
      [[0, 60, 21], [0, 69, 16]],
    ]) {
      facetedCrystal(b, t, 2.5, 1.4, ashBoneColor, 'scale', 6);
    }

    // Fierce armored dragon cranium & angular snout reaching z = 50
    ellipsoid(0, 62.5, 33, 8.6, 6.0, 7.8, basaltScale, 'scale');
    sweep(
      [
        [0, 62.0, 35, 7.2, 4.4, 5.8],
        [0, 61.0, 43, 5.0, 3.4, 4.8],
        [0, 60.4, 49, 3.2, 2.6, 2.8],
      ],
      basaltScale,
      'scale'
    );
    // Nasal horn blade
    facetedCrystal([0, 62.5, 45.5], [0, 68.5, 47.5], 2.0, 1.25, obsidianCrown, 'glaze', 6);

    // Snarling open lower jaw + fiery amber-orange gullet core inside maw
    sweep(
      [
        [0, 56.5, 32, 6.2, 2.4, 5.2],
        [0, 54.0, 40, 4.4, 2.1, 4.6],
        [0, 53.0, 46.5, 2.8, 1.9, 2.4],
      ],
      bellyPlate,
      'scale'
    );
    // Blazing gullet flame-throat lining (2+ vox thick so glowing maw survives LOD1!)
    box(-4, 55, 32, 4, 59, 43, emberCore, 'emissive_rune');
    // Pale ash dragon fangs framing upper/lower jaws
    for (const s of [-1, 1]) {
      box(s * 3.5, 57, 42, s * 3.5 + (s > 0 ? 1 : -1), 59, 44, ashBoneColor, 'scale');
      box(s * 4.5, 57, 37, s * 4.5 + (s > 0 ? 1 : -1), 59, 39, ashBoneColor, 'scale');
      box(s * 3.0, 54, 41, s * 3.0 + (s > 0 ? 1 : -1), 56, 43, ashBoneColor, 'scale');
    }

    // Swept glossy obsidian CROWN-HORNS (`glaze`) forming the signature Cinder Crown!
    for (const s of [-1, 1]) {
      // Main grand swept crown horns arcing high back to y = 80
      sweep(
        [
          [s * 5.2, 66, 30, 2.8, 2.8, 2.8],
          [s * 10.5, 72, 23, 2.3, 2.3, 2.3],
          [s * 15.5, 77, 16, 1.9, 1.9, 1.9],
          [s * 19.0, 80, 10, 1.5, 1.6, 1.5],
        ],
        obsidianCrown,
        'glaze'
      );
      // Secondary lower flared cheek-crown horns
      facetedCrystal(
        [s * 6.8, 61.5, 29],
        [s * 14.5, 65.5, 21],
        2.4,
        1.35,
        obsidianCrown,
        'glaze',
        6
      );
      // Brow flare horns
      facetedCrystal(
        [s * 3.0, 66.5, 32],
        [s * 5.5, 74.5, 24],
        2.0,
        1.25,
        obsidianCrown,
        'glaze',
        6
      );
    }
    // Central royal crown crest spire
    facetedCrystal([0, 67, 30], [0, 76, 22], 2.2, 1.3, obsidianCrown, 'glaze', 6);

    // Fierce blazing amber-orange slit eyes (2x3x3 thick on even coordinates for LOD1!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -8 : 6;
      const ex1 = s < 0 ? -5 : 9;
      box(s < 0 ? -9 : 5, 64, 34, s < 0 ? -4 : 9, 66, 38, basaltScale, 'scale');
      box(ex0, 61, 35, ex1, 63, 39, (x, y, z) => (y >= 62 && z >= 37 ? 0xfff5a0 : 0xff8c14), 'eye_luminous');
    }
  }, 'scale');

  // 3. BROAD ARTICULATED LEATHER WINGS (`wing_L`, `wing_R`: fur + emissive_rune = 2 dc each)
  for (const [wname, s] of [['wing_L', -1], ['wing_R', 1]]) {
    const x0 = Math.min(s * 6, s * 72);
    const x1 = Math.max(s * 6, s * 72);
    rig.part(wname, 'torso', [s * 10.5, 45, 5], [x0, 18, -32], [x1, 86, 22], ({ sweep, facetedCrystal, wingMembrane, box }) => {
      // Heavy wing root buttress solidly anchoring into torso shoulder
      box(s * 8, 40, 1, s * 13, 49, 9, wingArmBone, 'fur');

      // Powerful muscular wing-arm: shoulder -> bent elbow -> high soaring wrist peak
      const shoulder = [s * 10.5, 45, 5];
      const elbow = [s * 22, 56, -4];
      const wrist = [s * 36, 78, 8];

      sweep(
        [
          [shoulder[0], shoulder[1], shoulder[2], 3.8, 3.8, 4.0],
          [elbow[0], elbow[1], elbow[2], 3.4, 3.4, 3.4],
          [wrist[0], wrist[1], wrist[2], 3.2, 3.2, 3.4],
        ],
        wingArmBone,
        'fur'
      );

      // Iconic hooked pale-ash wing-claw erupting forward from wrist apex!
      facetedCrystal(
        [wrist[0], wrist[1] + 1, wrist[2] + 1],
        [wrist[0] + s * 2, wrist[1] + 7, wrist[2] + 9],
        2.3,
        1.35,
        ashBoneColor,
        'fur',
        6
      );
      facetedCrystal(
        [wrist[0] + s * 1, wrist[1] + 2, wrist[2] - 1],
        [wrist[0] + s * 4, wrist[1] + 6, wrist[2] + 3],
        1.7,
        1.25,
        ashBoneColor,
        'fur',
        6
      );

      // 4 sweeping articulated dragon wing-finger spars
      const tipOuter = [s * 70, 68, -14];
      const tipMid1 = [s * 65, 46, -24];
      const tipMid2 = [s * 51, 30, -24];
      const tipInner = [s * 31, 26, -15];
      const flankBase = [s * 10, 32, -4];

      for (const tip of [tipOuter, tipMid1, tipMid2, tipInner]) {
        sweep(
          [
            [wrist[0], wrist[1], wrist[2], 2.2, 2.2, 2.2],
            [
              (wrist[0] + tip[0]) * 0.5,
              (wrist[1] + tip[1]) * 0.5 + 3.5,
              (wrist[2] + tip[2]) * 0.5 + 1.5,
              1.9,
              1.9,
              1.9,
            ],
            [tip[0], tip[1], tip[2], 1.6, 1.6, 1.6],
          ],
          wingArmBone,
          'fur'
        );
      }

      // Continuous branching fiery amber-orange magma vein cracks radiating cleanly across each bay
      const veinPattern = (u, v) => {
        const arc1 = Math.abs(v - (0.30 + 0.08 * Math.sin(u * Math.PI * 1.6)));
        const arc2 = Math.abs(v - (0.62 - 0.07 * Math.sin(u * Math.PI * 1.3)));
        const branch = Math.abs(u - (0.48 + 0.14 * (v - 0.3))) < 0.055 && v > 0.2 && v < 0.72;
        return (arc1 < 0.065 && u > 0.08 && u < 0.92) || (arc2 < 0.055 && u > 0.14 && u < 0.88) || branch;
      };

      const panelOpts = (scallopAmp) => ({
        scallopAmp,
        scallopZ: 2.0,
        stepsU: 52,
        stepsV: 38,
        thickX: 1,
        thickY: 1,
        thickZ: 1,
        camberZ: 1.5,
        veinFn: veinPattern,
        veinMat: 'emissive_rune',
        veinCol: (vx, vy, vz, vu, vv) => (Math.abs(vv - 0.3) < 0.04 ? 0xffe87a : 0xff7b14),
      });

      // Inner shoulder-to-finger bay
      wingMembrane(shoulder, wrist, tipInner, flankBase, panelOpts(5.5), leatherWing, 'fur');
      // Inner-mid bay
      wingMembrane(wrist, tipMid2, tipInner, [s * 28, 52, -8], panelOpts(5.0), leatherWing, 'fur');
      // Outer-mid bay
      wingMembrane(wrist, tipMid1, tipMid2, [s * 44, 52, -13], panelOpts(5.5), leatherWing, 'fur');
      // Outer leading wingtip sail
      wingMembrane(wrist, tipOuter, tipMid1, [s * 50, 56, -11], panelOpts(6.0), leatherWing, 'fur');

      // Glowing magma ember node at wing wrist joint
      box(
        wrist[0] - 1, wrist[1] - 2, wrist[2] - 2,
        wrist[0] + 1, wrist[1] + 1, wrist[2] + 1,
        emberCore,
        'emissive_rune'
      );
    }, 'fur');
  }

  // 4. CLAWED DIGITIGRADE HIND TALONS (`leg_L`, `leg_R`: scale = 1 dc each)
  for (const [lname, s] of [['leg_L', -1], ['leg_R', 1]]) {
    const x0 = Math.min(s * 6, s * 24);
    const x1 = Math.max(s * 6, s * 24);
    rig.part(lname, 'torso', [s * 11, 28, -5], [x0, 0, -18], [x1, 35, 16], ({ sweep, facetedCrystal, talonFoot }) => {
      sweep(
        [
          [s * 11.0, 28.5, -5.0, 5.4, 5.8, 5.6],
          [s * 14.5, 20.0, 1.5, 4.4, 4.6, 4.4],
          [s * 14.5, 12.0, -7.5, 3.6, 3.8, 3.8],
          [s * 14.0, 3.5, 0.5, 3.5, 3.4, 3.8],
        ],
        basaltScale,
        'scale'
      );
      // Reverse hock bone spur
      facetedCrystal([s * 14.5, 12.5, -8.5], [s * 15.0, 11.0, -14.5], 1.8, 1.25, ashBoneColor, 'scale', 6);
      // Grounded 3-clawed wyvern talon (`y = 0..2`)
      talonFoot(s * 14.0, 0.5, 4.2, 4.5, 7.5, basaltScale, ashBoneColor, 'scale', 1);
    }, 'scale');
  }

  // 5. JAGGED BLADED WHIP-TAIL (`tail`: scale = 1 dc)
  rig.part('tail', 'torso', [0, 27, -21], [-14, 12, -70], [14, 46, -15], ({ sweep, facetedCrystal, bladeFin }) => {
    sweep(
      [
        [0, 27.5, -19, 7.4, 7.0, 6.2],
        [0, 24.0, -30, 5.8, 5.2, 5.8],
        [0, 20.5, -42, 4.6, 4.0, 5.2],
        [0, 21.5, -54, 3.4, 3.2, 4.2],
        [0, 27.0, -64, 2.5, 2.6, 3.0],
      ],
      basaltScale,
      'scale'
    );
    // Jagged dorsal tail spines
    for (const [tz, by, ty] of [[-26, 28, 38], [-36, 24, 34], [-46, 23, 31]]) {
      facetedCrystal([0, by, tz], [0, ty, tz - 4], 2.2, 1.3, ashBoneColor, 'scale', 6);
    }
    // Massive jagged bladed wyvern tail axe/spearhead fin with crisp pale-ash razor bevel edges
    const tailBladeCol = (x, y, z, u = 0, v = 0) => {
      if (v > 0.68 || Math.abs(x) >= 8 || y >= 37 || y <= 19) return 0xcab9a2;
      return obsidianCrown(x, y, z, u);
    };
    bladeFin([-1.5, 27.5, -54], [-1.5, 41.5, -62], [-1.5, 34.5, -69], [-1.5, 26.5, -60], 2, tailBladeCol, 'scale');
    bladeFin([1.5, 27.5, -54], [1.5, 15.5, -61], [1.5, 22.5, -68], [1.5, 26.5, -60], 2, tailBladeCol, 'scale');
    // Broadened lateral razor blade flukes
    bladeFin([0, 26.5, -56], [-11.5, 29.0, -64], [-4.5, 27.5, -69], [0, 25.5, -62], 1, tailBladeCol, 'scale');
    bladeFin([0, 26.5, -56], [11.5, 29.0, -64], [4.5, 27.5, -69], [0, 25.5, -62], 1, tailBladeCol, 'scale');
  }, 'scale');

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
  rigCategory: 'winged_drake',
  rigProfile: RIG_PROFILE,
  tier: 4,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  bounds: DEFAULT_BOUNDS,
  sharedMaterialKeys: SHARED_MATERIALS,
  tags: ['fauna', 'creature', 'dragon', 'wyvern', 'world_boss', 'apex', 'volcanic', BIOME_ID, FACTION_ID],
  combatStats: {
    level: 14,
    maxHp: 460,
    ac: 19,
    speed: 14.0,
    abilities: { STR: 24, DEX: 15, CON: 22, INT: 12, WIS: 14, CHA: 18 },
    actions: ['cinder_breath', 'obsidian_crown_gore', 'wing_gust_slam', 'bladed_tail_rend'],
    xpReward: 6800,
  },
  bodyProfile: {
    raceId: ASSET_ID,
    stature: 3.44,
    shoulderWidth: 5.72,
    bodyLength: 4.88,
    footPlaneY: 0,
  },
  sockets: [
    Object.freeze({ id: 'socket_gullet', bone: 'head', offset: Object.freeze({ x: 0, y: 0.54, z: 1.32 }) }),
    Object.freeze({ id: 'socket_tail_blade', bone: 'tail', offset: Object.freeze({ x: 0, y: 0.04, z: -1.86 }) }),
    Object.freeze({ id: 'socket_crown', bone: 'head', offset: Object.freeze({ x: 0, y: 1.32, z: 0.42 }) }),
  ],
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#18131a', eyelidHex: '#352e3a' },
    mouth: { bone: 'head', lipHex: '#2b242c', backingHex: '#ff8a18' },
    overlays: { eyeGlow01: 1.0, eyeGlowHex: '#ff9d1a' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  buildVisual: buildCinderCrownAshWyvernVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
