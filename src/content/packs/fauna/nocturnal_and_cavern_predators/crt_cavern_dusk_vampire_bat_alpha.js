/**
 * @file src/content/packs/fauna/nocturnal_and_cavern_predators/crt_cavern_dusk_vampire_bat_alpha.js
 * Cavern Dusk Vampire Bat Alpha (`crt_cavern_dusk_vampire_bat_alpha`).
 * Biome: `deepwell_underdark_cavern` (vs = 0.030m).
 *
 * Giant nocturnal cavern vampire-bat perched menacingly on gnarled clawed wing-knuckles
 * and hind talons (`winged_drake`, 6 bones, 13 drawCalls):
 * - Hunched muscular plum-black barrel chest (`fur`) transitioning into a dark
 *   leathery ribbed ventral membrane and short notched uropatagium tail flap (`scale`).
 * - Broad snarling bat skull centered at `HC = -0.5` for exact L/R mirror symmetry,
 *   crowned by towering flaring leaf-like ears with wine-rose inner pinnae, an upright
 *   spear-shaped leaf-nose crest, twin curved ivory vampire fangs (`glaze`), and
 *   bilateral glowing crimson-amber eyes (`emissive_rune`).
 * - Wide semi-spread plum-black scalloped bat wings (`fur`) with gnarled clawed
 *   wing-knuckles planted solidly at `y = 0..2` (`ashlar` claws) and long dark bone
 *   spars arching high overhead before descending in deeply scalloped wine-plum bays.
 * - Compact digitigrade hind legs ending in hooked cavern-gripping talons (`ashlar`,
 *   grounded flat at `y = 0..2`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildPredatorEntry,
  buildPredatorRig,
  lerpHex,
} from './predatorsRigKit.js';

export const ASSET_ID = 'crt_cavern_dusk_vampire_bat_alpha';
export const BIOME_ID = 'deepwell_underdark_cavern';
export const POLITY_ID = 'commonwealth_copperanvil';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'scale', 'glaze', 'ashlar', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'chiroptera_cavern_alpha',
  archetype: 'knuckle_perched_vampire_bat',
  intelligenceTier: 'Instinct',
  dignityTier: 'CavernApexAmbushPredator',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.94,
  moodTint: Object.freeze([1.0, 0.34, 0.14]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.12, 0.24]),
      max: Object.freeze([-0.12, 0.18, 0.36]),
    }),
    center: Object.freeze([-0.15, 0.15, 0.3]),
    facing: Object.freeze([-0.26, 0.06, 0.96]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ff4e1c',
    eyelidHex: '#281529',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.12, 0.24]),
      max: Object.freeze([0.18, 0.18, 0.36]),
    }),
    center: Object.freeze([0.15, 0.15, 0.3]),
    facing: Object.freeze([0.26, 0.06, 0.96]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ff4e1c',
    eyelidHex: '#281529',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'attack',
  'attack_wing_gust',
  'roar',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.45,
  sway: 0.035,
  lateral: 0.02,
  counter: 0.045,
  tailLag: 0.4,
  wingLag: 0.56,
  crestLag: 0.26,
  breathHz: 0.42,
  breath: 0.014,
  curiosity: 0.34,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.38,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'vampire_bat_plum_obsidian',
    look: Object.freeze({ form: 'plum_obsidian', biome: BIOME_ID }),
    summaryZh: '幽井暮翼吸血蝠王：紫黑绒躯、绛紫锯齿蝠翼、尖耸叶鼻耳廓与赤琥珀夜眸',
  }),
  Object.freeze({
    id: 'vampire_bat_elder_ashen_blood',
    look: Object.freeze({ form: 'elder_ashen_blood', biome: 'underdark_mycelium_cavern' }),
    summaryZh: '灰霜血翼老蝠王：霜灰披肩黑绒、猩紫透光翼膜、苍白巨爪与炽红瞳光',
  }),
]);

const P_PLUM = Object.freeze({
  furDark: paint('fur', 0x1a1221, { variance: 0.05 }),
  furMain: paint('fur', 0x2d1f36, { variance: 0.05 }),
  furLit: paint('fur', 0x4a3454, { variance: 0.05 }),
  chestRuff: paint('fur', 0x5c4261, { variance: 0.05 }),
  earOuter: paint('fur', 0x221629, { variance: 0.05 }),
  earInner: paint('fur', 0x73354b, { variance: 0.05 }),
  noseLeather: paint('fur', 0x472336, { variance: 0.04 }),
  mouthDark: 0x3b1320,
  bellyScale: paint('scale', 0x231726, { variance: 0.05 }),
  wingBone: paint('fur', 0x16111c, { variance: 0.04 }),
  wingBoneHi: paint('fur', 0x382d42, { variance: 0.04 }),
  wingEdge: paint('fur', 0x261529, { variance: 0.04 }),
  wingMembrane: paint('fur', 0x472033, { variance: 0.05 }),
  wingBacklit: paint('fur', 0x6b2f45, { variance: 0.05 }),
  fangIvory: paint('glaze', 0xede3d2, { variance: 0.02 }),
  fangRoot: paint('glaze', 0xb8a38c, { variance: 0.03 }),
  clawDark: paint('ashlar', 0x4d4654, { variance: 0.04 }),
  clawTip: paint('ashlar', 0xcfc7be, { variance: 0.03 }),
  eyeCore: 0xffe49e,
  eyeIris: 0xff4e1c,
  pupilDark: 0x1f0708,
});

const P_ELDER = Object.freeze({
  ...P_PLUM,
  furDark: paint('fur', 0x23202b, { variance: 0.05 }),
  furMain: paint('fur', 0x3c3645, { variance: 0.05 }),
  furLit: paint('fur', 0x695e73, { variance: 0.05 }),
  chestRuff: paint('fur', 0x8f8394, { variance: 0.05 }),
  earInner: paint('fur', 0x872f3f, { variance: 0.05 }),
  wingMembrane: paint('fur', 0x521d2d, { variance: 0.05 }),
  wingBacklit: paint('fur', 0x7d2d40, { variance: 0.05 }),
  eyeIris: 0xff2e2b,
  eyeCore: 0xffc699,
});

const BAT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.44], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.78 }),
  wing_L: jointLimits('wing', false, { rx: [-0.5, 0.5], ry: [-0.38, 0.38], rz: [-0.92, 0.75], bend: 0.98 }),
  wing_R: jointLimits('wing', false, { rx: [-0.5, 0.5], ry: [-0.38, 0.38], rz: [-0.75, 0.92], bend: 0.98 }),
});

function buildBatTorsoProfile() {
  return anatomicalProfile([
    { z: -15, cy: 19.5, rx: 4.2, ryTop: 4.8, ryBot: 4.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -8, cy: 22.8, rx: 6.8, ryTop: 6.8, ryBot: 6.0, station: ANATOMY_STATIONS.tucked_flank },
    { z: 0, cy: 26.8, rx: 8.6, ryTop: 8.4, ryBot: 7.4, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 9, cy: 30.8, rx: 9.8, ryTop: 9.6, ryBot: 8.6, station: ANATOMY_STATIONS.withers_crest },
    { z: 16, cy: 33.4, rx: 7.2, ryTop: 7.4, ryBot: 6.6, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function quadBezier(p0, p1, p2, t) {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2],
  ];
}

function drawKnucklePerchedBatWing({ point, rod, ellipsoid, box }, s, pal) {
  // Grounded gnarled vampire-bat wrist knuckle base sitting solidly on y = 0..3
  const knuckle = [s * 16.5, 4.0, 14.5];
  const shoulder = [s * 8.0, 31.0, 9.5];
  const elbow = [s * 17.5, 22.0, 3.0];

  // Muscular upper arm (shoulder -> rear elbow) and long forearm (elbow -> grounded wrist knuckle)
  rod(
    [
      [shoulder[0], shoulder[1], shoulder[2], 3.2],
      [elbow[0], elbow[1], elbow[2], 2.7],
      [knuckle[0], knuckle[1] + 1.5, knuckle[2] - 1.5, 2.5],
      [knuckle[0], 2.5, knuckle[2], 2.8],
    ],
    (_x, y, _z, t) => (y <= 6 ? pal.wingBoneHi : t < 0.35 ? pal.furDark : pal.wingBone),
    'fur',
  );

  // Heavy gnarled wrist knuckle pad (y = 0..3) and three forward hooked claws (`ashlar`)
  box(
    Math.round(knuckle[0] - 2.5),
    0,
    Math.round(knuckle[2] - 2.0),
    Math.round(knuckle[0] + 2.5),
    3,
    Math.round(knuckle[2] + 3.0),
    (x, y, z) => (y <= 1 ? pal.clawDark(x, y, z) : pal.wingBoneHi(x, y, z)),
    'ashlar',
  );
  // Three fanned hooked knuckle claws gripping the cavern stone at y = 0..2
  for (const offset of [-2.2, 0, 2.2]) {
    rod(
      [
        [knuckle[0] + offset * 0.85, 2.2, knuckle[2] + 2.0, 1.35],
        [knuckle[0] + offset * 1.15, 1.4, knuckle[2] + 5.2, 1.15],
        [knuckle[0] + offset * 1.25, 0.7, knuckle[2] + 7.2, 0.95],
      ],
      (_x, _y, _z, t) => (t > 0.5 ? pal.clawTip : pal.clawDark),
      'ashlar',
    );
  }
  // Raised recurved thumb spur sticking up from the wrist knuckle for ferocious bat silhouette
  rod(
    [
      [knuckle[0], 4.2, knuckle[2] + 0.8, 1.9],
      [knuckle[0] + s * 1.6, 8.6, knuckle[2] + 3.8, 1.45],
      [knuckle[0] + s * 1.9, 11.4, knuckle[2] + 5.4, 1.05],
    ],
    (_x, _y, _z, t) => (t > 0.58 ? pal.clawTip : pal.clawDark),
    'ashlar',
  );

  // Towering main wing arm metacarpal sweeping HIGH above shoulder from grounded knuckle to apex & wingtip
  const apex = [s * 30.0, 56.0, 4.0];
  const outer = [s * 42.0, 53.0, -3.5];
  const tip = [s * 47.0, 39.0, -11.5];

  const leadingEdge = [
    [knuckle[0], 4.2, knuckle[2] - 0.5, 2.45],
    [s * 22.8, 22.5, 11.4, 2.3],
    [s * 27.2, 41.5, 8.0, 2.1],
    [apex[0], apex[1], apex[2], 1.95],
    [outer[0], outer[1], outer[2], 1.7],
    [tip[0], tip[1], tip[2], 1.35],
  ];

  // Four radiating curved bone finger spars drooping down into deeply scalloped gothic bat membranes
  const ribs = [
    [[s * 25.0, 42.0, 8.0], [s * 16.5, 31.5, -1.0], [s * 10.5, 20.5, -11.5]],
    [[apex[0], apex[1], apex[2]], [s * 25.5, 39.5, -5.5], [s * 20.5, 22.5, -13.5]],
    [[s * 36.5, 55.2, 0.5], [s * 34.5, 39.0, -8.5], [s * 31.0, 23.0, -15.5]],
    [[outer[0], outer[1], outer[2]], [s * 42.0, 40.0, -10.0], [s * 40.5, 26.5, -16.0]],
    [[tip[0], tip[1], tip[2]], [s * 46.8, 33.0, -13.5], [s * 44.5, 27.5, -16.5]],
  ];

  // Stamp deep scalloped plum-black wing membrane bays (watertight 6-connected, 2-3 vox thick)
  const stampBay = (rA, rB, scallopRatio) => {
    const stepsU = 38;
    const stepsV = 36;
    for (let iu = 0; iu <= stepsU; iu += 1) {
      const ut = iu / stepsU;
      const pA = quadBezier(rA[0], rA[1], rA[2], ut);
      const pB = quadBezier(rB[0], rB[1], rB[2], ut);
      // Deep gothic scallop arc pulling upward along the trailing edge (ut -> 1)
      const trailingPull = Math.pow(ut, 1.8) * scallopRatio;
      for (let iv = 0; iv <= stepsV; iv += 1) {
        const vt = iv / stepsV;
        const arch = Math.sin(vt * Math.PI);
        if (ut > 0.72 && (1.0 - ut) < arch * trailingPull) continue;
        const px = pA[0] + (pB[0] - pA[0]) * vt;
        const py = pA[1] + (pB[1] - pA[1]) * vt + arch * 1.1;
        const pz = pA[2] + (pB[2] - pA[2]) * vt - arch * 1.8;
        const nearEdge = ut > 0.85 - arch * trailingPull * 0.65;
        const vein = Math.sin(vt * 11 + ut * 6) > 0.42 && !nearEdge;
        const col = nearEdge ? pal.wingEdge : vein ? pal.wingBacklit : pal.wingMembrane;
        const ix = Math.round(px);
        const iy = Math.round(py);
        const iz = Math.round(pz);
        point(ix, iy, iz, col, 'fur');
        point(ix, iy, iz - 1, nearEdge ? pal.wingBone : pal.wingMembrane, 'fur');
        point(ix, iy - 1, iz, pal.wingMembrane, 'fur');
        point(ix + s, iy, iz, pal.wingMembrane, 'fur');
        if (ut < 0.35 || iv <= 2 || iv >= stepsV - 2) {
          point(ix, iy, iz + 1, pal.wingMembrane, 'fur');
        }
      }
    }
  };

  // Inner forearm-to-torso web panel connecting shoulder-flank edge firmly to rib 0
  const flankEdge = [[s * 7.8, 30.8, 9.0], [s * 8.2, 26.5, -2.5], [s * 7.2, 19.5, -10.5]];
  stampBay(flankEdge, ribs[0], 0.14);
  for (let r = 0; r < ribs.length - 1; r += 1) {
    stampBay(ribs[r], ribs[r + 1], r === 1 ? 0.24 : 0.21);
  }

  // Forward strut membrane bridging rising metacarpal back down to elbow/upper-arm
  for (let iu = 0; iu <= 32; iu += 1) {
    const ut = iu / 32;
    const pTop = [
      knuckle[0] + (s * 25.0 - knuckle[0]) * ut,
      4.2 + (42.0 - 4.2) * ut,
      knuckle[2] - 0.5 + (8.0 - (knuckle[2] - 0.5)) * ut,
    ];
    const pLow = [
      knuckle[0] + (shoulder[0] - knuckle[0]) * ut,
      4.0 + (shoulder[1] - 4.0) * ut,
      knuckle[2] + (shoulder[2] - knuckle[2]) * ut,
    ];
    for (let iv = 0; iv <= 24; iv += 1) {
      const vt = iv / 24;
      const ix = Math.round(pTop[0] + (pLow[0] - pTop[0]) * vt);
      const iy = Math.round(pTop[1] + (pLow[1] - pTop[1]) * vt);
      const iz = Math.round(pTop[2] + (pLow[2] - pTop[2]) * vt);
      const c = vt < 0.3 ? pal.wingEdge : pal.wingMembrane;
      point(ix, iy, iz, c, 'fur');
      point(ix, iy, iz - 1, pal.wingMembrane, 'fur');
      point(ix + s, iy, iz, pal.wingMembrane, 'fur');
      point(ix, iy - 1, iz, pal.wingMembrane, 'fur');
    }
  }

  // Stamp bold dark bone spars on top of membrane so bat-wing architecture reads cleanly at every distance
  rod(leadingEdge, (_x, _y, _z, t) => (t > 0.72 ? pal.wingBoneHi : pal.wingBone), 'fur');
  for (const rib of ribs) {
    rod(
      [
        [rib[0][0], rib[0][1], rib[0][2], 1.75],
        [rib[1][0], rib[1][1], rib[1][2], 1.38],
        [rib[2][0], rib[2][1], rib[2][2], 1.15],
      ],
      (_x, _y, _z, t) => (t > 0.76 ? pal.wingBoneHi : pal.wingBone),
      'fur',
    );
  }
  ellipsoid(apex[0], apex[1], apex[2], 2.2, 2.2, 2.0, pal.wingBoneHi, 'fur');
}

function attachBatMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isFlight = clip === 'fly_flap' || clip === 'fly_glide' || clip === 'attack_wing_gust';
    const isFlap = clip === 'fly_flap' || clip === 'attack_wing_gust';
    const breath = Math.sin(t * 2.5);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;

      if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 3.1);
          r.z = name === 'wing_L' ? 0.56 + 0.14 * groom : -0.18 - 0.04 * breath;
          r.x = name === 'wing_L' ? 0.12 : 0;
        } else if (isFlap) {
          r.z = -side * (0.28 + Math.sin(t * 7.2) * 0.52);
          r.x = 0.14 * Math.cos(t * 7.2);
        } else if (clip === 'fly_glide') {
          r.z = -side * (0.2 + Math.sin(t * 2.0) * 0.08);
        } else if (clip === 'roar' || clip === 'special') {
          r.z = -side * (0.14 + 0.08 * Math.sin(actionT * 5.4));
          r.y = -side * 0.12;
        } else if (clip === 'sleep') {
          r.z = side * 0.18;
        } else if (clip === 'walk' || clip === 'run') {
          const ph = side < 0 ? 0 : Math.PI;
          r.x = (clip === 'run' ? 0.24 : 0.14) * Math.sin(t * (clip === 'run' ? 5.6 : 3.4) + ph);
        } else {
          // Grounded menacing ambush mantle breathing on knuckles
          r.z = -side * (0.02 + 0.018 * breath);
        }
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.52 + 0.10 * Math.sin(t * 3.1);
          r.x = 0.34 + 0.12 * Math.sin(t * 7.4);
          r.z = -0.14;
        } else if (clip === 'roar' || clip === 'special') r.x = -0.26 + 0.1 * Math.sin(actionT * 7.0);
        else if (clip === 'attack') r.x = 0.22 * Math.sin(actionT * 6.0);
        else { r.y = 0.18 * Math.sin(t * 1.4); r.x = 0.03 * breath; }
      } else if (name === 'torso') {
        if (isFlap) { p.y += VS * 3.0 * Math.sin(t * 7.2 - 0.5); r.x = -0.1; }
        else if (clip === 'fly_glide') { p.y += VS * 2.0 + VS * 0.8 * Math.sin(t * 2.0); r.x = 0.08; }
        else if (clip === 'walk' || clip === 'run') {
          p.y += VS * 0.65 * Math.abs(Math.sin(t * (clip === 'run' ? 5.6 : 3.4)));
          r.x = 0.05;
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.85));
          r.x = -0.58 * e;
          p.y -= VS * 8 * e;
        } else {
          r.x = 0.022 * breath;
        }
      } else if (name.startsWith('leg_')) {
        if (isFlight) r.x = 0.34;
        else if (clip === 'walk' || clip === 'run') {
          const ph = name === 'leg_L' ? Math.PI : 0;
          r.x = 0.22 * Math.sin(t * (clip === 'run' ? 5.6 : 3.4) + ph);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildCavernDuskVampireBatAlphaVisual(ctx = {}) {
  const form = ctx.look?.form || 'plum_obsidian';
  const pal = form === 'elder_ashen_blood' ? P_ELDER : P_PLUM;
  const profile = buildBatTorsoProfile();
  const HC = -0.5;

  return buildPredatorRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: BAT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachBatMotion,
    sculpt(part) {
      // 1. Hunched barrel-chested bat torso + leathery ventral/uropatagium membrane (2 draws: fur, scale)
      part('torso', 'root', [0, 26, 0], [-14, 10, -22], [14, 46, 22], 'fur', ({ loft, ellipsoid, rod, point }) => {
        loft(
          profile,
          -15,
          16,
          (x, y, z, v) => {
            if (v < -0.44) return { color: pal.bellyScale(x, y, z), mat: 'scale' };
            if (z > 6 && v > -0.2 && Math.abs(x) < 6.5) return { color: pal.chestRuff(x, y, z), mat: 'fur' };
            if (v > 0.54) return { color: pal.furDark(x, y, z), mat: 'fur' };
            if (v > 0.1) return { color: pal.furLit(x, y, z), mat: 'fur' };
            return { color: pal.furMain(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Thick collar ruff across upper chest & hunched shoulders
        ellipsoid(0, 34.0, 11.5, 8.2, 6.2, 6.2, (x, y, z) => (
          z > 12 ? pal.chestRuff(x, y, z) : pal.furDark(x, y, z)
        ), 'fur');

        // Back spine ridge tufts for ferocious hunched gargoyle-bat profile
        for (const [z, y] of [[6, 38.5], [0, 35.5], [-6, 31.5], [-12, 26.5]]) {
          rod(
            [
              [0, y - 2.0, z + 1.0, 2.0],
              [0, y + 3.2, z - 1.5, 1.35],
              [0, y + 5.2, z - 3.6, 0.95],
            ],
            (_x, _y, _z, t) => (t > 0.55 ? pal.furLit : pal.furDark),
            'fur',
          );
        }

        // Notched triangular uropatagium (hind tail membrane) flaring between hips behind torso
        for (let z = -19; z <= -11; z += 1) {
          const u = (-11 - z) / 8;
          const halfW = Math.round(4.5 + u * 2.5);
          const yTop = Math.round(20.5 - u * 5.0);
          for (let x = -halfW; x <= halfW; x += 1) {
            if (u > 0.6 && Math.abs(x) < 2) continue;
            point(x, yTop, z, u > 0.72 ? pal.wingEdge : pal.wingMembrane, 'fur');
            point(x, yTop - 1, z, pal.bellyScale, 'scale');
          }
        }
      });

      // 2. Fierce vampire-bat head centered on HC = -0.5: tall flaring ears, spear leaf-nose, ivory fangs & crimson-amber eyes (3 draws)
      part('head', 'torso', [0, 36, 14], [-18, 26, 8], [18, 62, 34], 'fur', ({ sweep, ellipsoid, rod, point, placeSymmetricEyePair }) => {
        sweep(
          [
            { x: HC, y: 34.0, z: 13.5, rx: 6.2, ry: 6.0 },
            { x: HC, y: 38.0, z: 17.0, rx: 5.8, ry: 5.6 },
            { x: HC, y: 40.5, z: 20.5, rx: 5.8, ry: 5.6 },
          ],
          (x, y, z) => ({ color: y >= 39 ? pal.furLit(x, y, z) : pal.furDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );

        // Broad pug-snout vampire bat skull + scowling brow ridges
        ellipsoid(HC, 40.8, 22.8, 6.8, 5.8, 5.6, (x, y, z) => (
          y >= 44.5 ? pal.furDark(x, y, z) : y <= 37 ? pal.chestRuff(x, y, z) : pal.furMain(x, y, z)
        ), 'fur');
        // Snarling cheek flanges framing wide fanged mouth
        for (const s of [-1, 1]) {
          ellipsoid(HC + s * 5.2, 39.2, 24.4, 2.8, 3.0, 3.2, pal.furLit, 'fur');
          ellipsoid(HC + s * 4.2, 44.2, 25.4, 2.4, 1.5, 2.4, pal.furDark, 'fur');
        }

        // Short upturned bat muzzle & crimson-rimmed open snarl jaw
        ellipsoid(HC, 39.4, 27.6, 4.4, 2.6, 3.2, pal.noseLeather, 'fur');
        ellipsoid(HC, 36.2, 26.8, 3.8, 1.6, 3.4, (x, y, z) => (
          y >= 36.9 ? pal.mouthDark : pal.furDark(x, y, z)
        ), 'fur');

        // Iconic upright spear-shaped vampire bat leaf-nose rising dramatically from snout tip
        rod(
          [
            [HC, 40.0, 29.2, 2.1, 1.8, 1.4],
            [HC, 43.4, 30.0, 1.65, 1.5, 1.2],
            [HC, 46.8, 29.6, 1.15, 1.3, 1.0],
          ],
          (_x, _y, _z, t) => (t > 0.65 ? pal.earInner : pal.noseLeather),
          'fur',
        );
        // Side nostril horse-shoe folds framing the leaf-nose
        for (const s of [-1, 1]) {
          ellipsoid(HC + s * 1.9, 40.4, 29.0, 1.3, 1.4, 1.2, pal.earInner, 'fur');
        }

        // Towering flared cupped bat ears with wine-rose inner pinnae & dark ribbed backs (2-3 vox thick!)
        for (const s of [-1, 1]) {
          const eBaseX = HC + s * 5.2;
          for (let h = 0; h <= 14; h += 1) {
            const ht = h / 14;
            const halfW = Math.max(1.2, 3.8 * (1 - Math.pow(ht, 1.45) * 0.72));
            const cx = eBaseX + s * (ht * 6.2);
            const cy = 44.0 + h;
            const cz = 20.6 - ht * 2.2;
            for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
              const isEdge = Math.abs(dx) >= halfW - 1.0 || ht > 0.85;
              const px = cx + dx;
              point(px, cy, cz, isEdge ? pal.earOuter : pal.earInner, 'fur');
              point(px, cy, cz - 1, pal.earOuter, 'fur');
              if (Math.abs(dx) <= halfW - 0.8 && ht < 0.75) {
                point(px, cy, cz - 2, pal.furDark, 'fur');
              }
            }
          }
          // Prominent pointed tragus lobe inside lower ear notch
          rod(
            [
              [eBaseX + s * 1.5, 44.2, 22.0, 1.3],
              [eBaseX + s * 2.4, 48.2, 22.2, 1.05],
            ],
            pal.earInner,
            'fur',
          );
        }

        // Prominent twin curved ivory vampire fangs (`glaze`) + small lower needle incisors
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 2.6, 39.2, 28.8, 1.2],
              [HC + s * 2.6, 36.2, 29.2, 1.05],
              [HC + s * 2.4, 34.4, 28.6, 0.9],
            ],
            (_x, _y, _z, t) => (t > 0.45 ? pal.fangIvory : pal.fangRoot),
            'glaze',
          );
          rod(
            [
              [HC + s * 1.5, 36.8, 28.2, 0.95],
              [HC + s * 1.5, 38.0, 28.4, 0.85],
            ],
            pal.fangIvory,
            'glaze',
          );
        }

        // Bilateral glowing crimson-amber nocturnal eyes (`emissive_rune`, socketed cleanly under brow ridges!)
        placeSymmetricEyePair({
          xEven: 4,
          yEven: 42,
          zEven: 24,
          width: 2,
          height: 2,
          depth: 4,
          face: 'z',
          mirrorAroundHalf: true,
          irisHex: pal.eyeIris,
          pupilHex: pal.pupilDark,
          glintHex: pal.eyeCore,
          mat: 'eye_luminous',
        });
      });

      // 3-4. Grounded knuckle-perched soaring plum-black scalloped bat wings (2 draws each: fur, ashlar)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -50 : 6;
        const xHi = s < 0 ? -6 : 50;
        part(`wing_${side}`, 'torso', [s * 8, 31, 9], [xLo, 0, -20], [xHi, 62, 26], 'fur', (helpers) => {
          drawKnucklePerchedBatWing(helpers, s, pal);
        });
      }

      // 5-6. Compact powerful digitigrade hind legs ending in hooked cavern talons grounded at y = 0..2 (2 draws each: fur, ashlar)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xHip = s * 5.8;
        part(`leg_${side}`, 'torso', [xHip, 20, -10], [xHip - 6, 0, -18], [xHip + 6, 26, 2], 'fur', ({ limb, box, rod }) => {
          limb(
            [
              { x: xHip, y: 22.0, z: -10.0, rxLat: 4.0, rxMed: 3.4, rFront: 4.4, rBack: 4.6 },
              { x: xHip + s * 0.8, y: 14.0, z: -12.8, rxLat: 3.2, rxMed: 2.8, rFront: 3.4, rBack: 3.4 },
              { x: xHip + s * 0.6, y: 7.5, z: -9.8, rxLat: 2.5, rxMed: 2.2, rFront: 2.6, rBack: 2.6 },
              { x: xHip + s * 0.4, y: 2.5, z: -8.6, rxLat: 2.6, rxMed: 2.3, rFront: 2.8, rBack: 2.6 },
            ],
            (x, y, z) => ({
              color: y >= 15 ? pal.furMain(x, y, z) : lerpHex(0x16111c, 0x2d1f36, y / 15),
              mat: 'fur',
            }),
            { sideSign: s, capStart: true, capEnd: true },
          );
          // Broad grounded hind talon foot pad y = 0..2 + 3 pale hooked cavern-gripping claws (`ashlar`)
          box(Math.round(xHip - 2.5), 0, -11, Math.round(xHip + 2.5), 2, -5, pal.clawDark, 'ashlar');
          for (const dx of [-2.2, 0, 2.2]) {
            rod(
              [
                [xHip + dx, 1.5, -5.5, 1.2],
                [xHip + dx * 1.15, 0.9, -2.5, 0.95],
              ],
              (_x, _y, _z, t) => (t > 0.45 ? pal.clawTip : pal.clawDark),
              'ashlar',
            );
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildPredatorEntry({
  id: ASSET_ID,
  name: '幽井暮翼吸血蝠王',
  nameEn: 'Cavern Dusk Vampire Bat Alpha',
  lore: '盘踞于深井地窟穹顶暗隙的巨型夜间掠食者。以生满钩爪的双翼前指与后足稳稳抓岩蹲伏，紫黑绒躯前耸出锯齿状绛紫宽翼，尖耸耳廓与叶状鼻冠辅以冰牙獠齿，赤琥珀双眸在幽暗岩腔中灼灼锁定猎物。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['deepwell_underdark_cavern', 'underdark_mycelium_cavern'],
  tier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'large_winged_predator',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.455, y: 0, z: -0.765 }),
    max: Object.freeze({ x: 1.455, y: 1.77, z: 0.765 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'cavern_vampire_bat_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.9, y: 0, z: -0.6 }),
        max: Object.freeze({ x: 0.9, y: 1.78, z: 0.92 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'monster', 'nocturnal', 'cavern', 'vampire_bat', 'winged', BIOME_ID],
  combatStats: {
    level: 7,
    maxHp: 146,
    ac: 15,
    speed: 17.0,
    abilities: { STR: 15, DEX: 19, CON: 15, INT: 8, WIS: 15, CHA: 9 },
    actions: ['blood_siphon_bite', 'wing_buffet_dive', 'cavern_shriek'],
    xpReward: 1180,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.18, z: 0.32 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -0.95, y: 0.56, z: -0.15 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 0.95, y: 0.56, z: -0.15 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1a1221', eyelidHex: '#2d1f36' },
    mouth: { bone: 'head', lipHex: '#472336', backingHex: '#3b1320' },
    overlays: { eyeGlow01: 0.94, eyeGlowHex: '#ff4e1c' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'fur', secondary: 'ashlar', fixed: 'glaze' },
  buildVisual: buildCavernDuskVampireBatAlphaVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
