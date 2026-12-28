/**
 * @file src/content/packs/fauna/steppe_and_canyon_wild_beasts/crt_canyon_spined_manticore_stalker.js
 * Canyon Spined Manticore Stalker (`crt_canyon_spined_manticore_stalker`).
 * Biome: `amber_canyon_badlands` (vs = 0.03m).
 *
 * Fierce ochre-and-bronze winged canyon manticore (`winged_drake`, 9 bones, 14 drawCalls):
 * - Muscular tawny-ochre leonine torso (`fur`) ridged with bronze-and-obsidian
 *   canyon dorsal spines (`scale`, `brass`).
 * - Broad leonine roaring head centered on `x = -0.5` for exact mirror symmetry
 *   at LOD0 and LOD1, crowned by a sweeping layered dark-bronze mane, curved
 *   ivory canines (`glaze`), and glowing amber `emissive_rune` eyes.
 * - Swept dark-leather bat wings (`fur`, 2-3 vox thick) with articulated arm
 *   spar, thumb hook, five finger ribs, and deeply scalloped membranes.
 * - Overarching segmented bronze-chitin scorpion tail (`scale`) terminating in
 *   a glowing amber venom gland and curved lethal stinger (`emissive_rune`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildSteppeBeastEntry,
  buildSteppeBeastRig,
  lerpHex,
} from './steppeBeastsRigKit.js';

export const ASSET_ID = 'crt_canyon_spined_manticore_stalker';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'scale', 'brass', 'glaze', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'manticore_chimera',
  archetype: 'winged_scorpion_lion',
  intelligenceTier: 'High',
  dignityTier: 'CanyonApexStalker',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.88,
  moodTint: Object.freeze([1.0, 0.68, 0.14]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.12, 0.27]),
      max: Object.freeze([-0.12, 0.18, 0.36]),
    }),
    center: Object.freeze([-0.15, 0.15, 0.315]),
    facing: Object.freeze([-0.24, 0.04, 0.97]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffaa22',
    eyelidHex: '#593314',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.12, 0.27]),
      max: Object.freeze([0.18, 0.18, 0.36]),
    }),
    center: Object.freeze([0.15, 0.15, 0.315]),
    facing: Object.freeze([0.24, 0.04, 0.97]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffaa22',
    eyelidHex: '#593314',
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
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.4,
  sway: 0.03,
  lateral: 0.015,
  counter: 0.04,
  tailLag: 0.72,
  wingLag: 0.54,
  crestLag: 0.24,
  breathHz: 0.38,
  breath: 0.011,
  curiosity: 0.28,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.44,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'manticore_ochre_bronze',
    look: Object.freeze({ form: 'ochre_bronze', biome: BIOME_ID }),
    summaryZh: '赤岩棘背蝎尾狮：赭金狮躯、青铜脊刺、深褐革翼与琥珀炎眸',
  }),
  Object.freeze({
    id: 'manticore_obsidian_copper',
    look: Object.freeze({ form: 'obsidian_copper', biome: 'red_mesa' }),
    summaryZh: '黑曜铜甲蝎尾狮：焦褐狮躯、古铜背刺、墨羽蝙翼与炽橙毒尾',
  }),
]);

const P_OCHRE = Object.freeze({
  coatLit: paint('fur', 0xd6933c, { variance: 0.05 }),
  coatMain: paint('fur', 0xb37126, { variance: 0.05 }),
  coatShade: paint('fur', 0x7d4916, { variance: 0.05 }),
  belly: paint('fur', 0xe6c88c, { variance: 0.04 }),
  maneOuter: paint('fur', 0x633312, { variance: 0.05 }),
  maneDark: paint('fur', 0x3b1b09, { variance: 0.04 }),
  maneStreak: paint('fur', 0x99531c, { variance: 0.05 }),
  noseDark: 0x26140b,
  clawIvory: 0xd8c8a8,
  fangIvory: paint('glaze', 0xefe6cf, { variance: 0.02 }),
  fangRoot: paint('glaze', 0xbda57c, { variance: 0.03 }),
  wingBone: paint('fur', 0x2b160d, { variance: 0.04 }),
  wingTrim: paint('fur', 0x452515, { variance: 0.04 }),
  wingMembrane: paint('fur', 0x6b3d24, { variance: 0.05 }),
  wingInner: paint('fur', 0x87502f, { variance: 0.05 }),
  chitinDark: paint('ashlar', 0x382012, { variance: 0.05 }),
  chitinMid: paint('ashlar', 0x6e411d, { variance: 0.05 }),
  chitinEdge: paint('metal', 0xa86b2c, { variance: 0.04 }),
  bronzeDark: paint('metal', 0x784918, { variance: 0.04 }),
  bronzeLit: paint('metal', 0xd69a3a, { variance: 0.04 }),
  amberCore: 0xfff0a8,
  amberMid: 0xffaa22,
  amberDeep: 0xc45a0c,
  pupilDark: 0x2b1004,
});

const P_OBSIDIAN = Object.freeze({
  ...P_OCHRE,
  coatLit: paint('fur', 0x9c6232, { variance: 0.05 }),
  coatMain: paint('fur', 0x6e4020, { variance: 0.05 }),
  coatShade: paint('fur', 0x422411, { variance: 0.05 }),
  belly: paint('fur', 0xb58a59, { variance: 0.04 }),
  maneOuter: paint('fur', 0x2e170b, { variance: 0.05 }),
  maneDark: paint('fur', 0x1a0c06, { variance: 0.04 }),
  wingBone: paint('fur', 0x1c1210, { variance: 0.04 }),
  wingMembrane: paint('fur', 0x36221c, { variance: 0.05 }),
  wingInner: paint('fur', 0x4d3126, { variance: 0.05 }),
  bronzeLit: paint('metal', 0xc97b38, { variance: 0.04 }),
  amberMid: 0xff7b1c,
});

const MANTICORE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.24], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.44], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.72 }),
  wing_L: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.42, 0.42], rz: [-0.9, 0.72], bend: 0.96 }),
  wing_R: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.42, 0.42], rz: [-0.72, 0.9], bend: 0.96 }),
  tail: jointLimits('tail', false, { rx: [-0.42, 0.44], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.65 }),
});

function buildManticoreProfile() {
  return anatomicalProfile([
    { z: -22, cy: 29.0, rx: 4.8, ryTop: 5.4, ryBot: 5.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -13, cy: 29.8, rx: 7.5, ryTop: 7.6, ryBot: 6.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 28.4, rx: 6.4, ryTop: 6.6, ryBot: 5.8, station: ANATOMY_STATIONS.tucked_flank },
    { z: 8, cy: 29.8, rx: 8.6, ryTop: 9.0, ryBot: 9.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 31.2, rx: 9.2, ryTop: 9.8, ryBot: 9.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 32.0, rx: 6.8, ryTop: 7.4, ryBot: 7.2, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawLeatherBatWing(point, rod, s, pal) {
  // Leading edge arm arch: shoulder -> raised elbow/wrist knuckle -> swept wingtip
  const arm = [
    [s * 7.0, 35.0, 10.0, 2.7],
    [s * 14.0, 44.0, 11.5, 2.3],
    [s * 22.0, 53.0, 10.0, 2.1],
    [s * 30.0, 58.0, 5.5, 1.85],
    [s * 39.0, 62.0, -2.0, 1.55],
    [s * 45.0, 63.0, -10.0, 1.3],
  ];

  // Five sweeping bat wing finger ribs curving backward from wrist knuckle & outer arm
  const ribs = [
    [[s * 22.0, 53.0, 10.0], [s * 20.0, 45.0, -2.0], [s * 16.0, 34.0, -14.0]],
    [[s * 22.0, 53.0, 10.0], [s * 26.0, 47.0, -3.0], [s * 25.0, 37.0, -17.0]],
    [[s * 26.0, 55.5, 7.8], [s * 32.0, 50.5, -5.0], [s * 33.0, 42.0, -18.5]],
    [[s * 32.0, 59.0, 3.8], [s * 39.0, 55.0, -7.0], [s * 41.0, 49.0, -17.5]],
    [[s * 39.0, 62.0, -2.0], [s * 44.0, 58.5, -10.0], [s * 45.5, 55.0, -15.5]],
  ];

  // Inner root membrane anchoring tightly onto flank & ribcage (2-3 vox thick)
  const ribSample = (rib, t) => {
    const u = 1 - t;
    return [
      u * u * rib[0][0] + 2 * u * t * rib[1][0] + t * t * rib[2][0],
      u * u * rib[0][1] + 2 * u * t * rib[1][1] + t * t * rib[2][1],
      u * u * rib[0][2] + 2 * u * t * rib[1][2] + t * t * rib[2][2],
    ];
  };

  const stampPanel = (ax, ay, az, bx, by, bz, scallopDepth) => {
    const stepsU = 22;
    const stepsV = 18;
    for (let iu = 0; iu <= stepsU; iu += 1) {
      const ut = iu / stepsU;
      const sx = ax[0] + (bx[0] - ax[0]) * ut;
      const sy = ax[1] + (bx[1] - ax[1]) * ut;
      const sz = ax[2] + (bx[2] - ax[2]) * ut;
      const ex = ay[0] + (by[0] - ay[0]) * ut;
      const ey = ay[1] + (by[1] - ay[1]) * ut;
      const ez = ay[2] + (by[2] - ay[2]) * ut;
      const sag = Math.sin(ut * Math.PI) * scallopDepth;
      for (let iv = 0; iv <= stepsV; iv += 1) {
        const vt = iv / stepsV;
        const maxV = 1.0 - sag * 0.25 * (ut > 0 && ut < 1 ? 1 : 0);
        if (vt > maxV) continue;
        const px = sx + (ex - sx) * vt;
        const py = sy + (ey - sy) * vt + Math.sin(vt * Math.PI) * 1.4 - vt * sag * 0.4;
        const pz = sz + (ez - sz) * vt;
        const col = vt > maxV - 0.14
          ? pal.wingTrim
          : (Math.sin(ut * 12 + vt * 4) > 0.35 ? pal.wingInner : pal.wingMembrane);
        point(px, py, pz, col, 'fur');
        point(px, py - 1, pz, vt > maxV - 0.2 ? pal.wingBone : pal.wingMembrane, 'fur');
        if (vt < 0.35 || iv <= 2) point(px, py + 1, pz, pal.wingTrim, 'fur');
      }
    }
  };

  // Root flap between shoulder-flank edge and rib 0
  const bodyEdge0 = [s * 7.0, 35.0, 10.0];
  const bodyEdge1 = [s * 7.5, 32.0, -9.0];
  for (let iu = 0; iu <= 20; iu += 1) {
    const t = iu / 20;
    const pA = [
      bodyEdge0[0] + (bodyEdge1[0] - bodyEdge0[0]) * t,
      bodyEdge0[1] + (bodyEdge1[1] - bodyEdge0[1]) * t,
      bodyEdge0[2] + (bodyEdge1[2] - bodyEdge0[2]) * t,
    ];
    const pB = ribSample(ribs[0], t);
    for (let iv = 0; iv <= 20; iv += 1) {
      const vt = iv / 20;
      const px = pA[0] + (pB[0] - pA[0]) * vt;
      const py = pA[1] + (pB[1] - pA[1]) * vt + Math.sin(vt * Math.PI) * 1.6;
      const pz = pA[2] + (pB[2] - pA[2]) * vt;
      const col = t > 0.86 ? pal.wingTrim : Math.sin(vt * 10) > 0.2 ? pal.wingInner : pal.wingMembrane;
      point(px, py, pz, col, 'fur');
      point(px, py - 1, pz, pal.wingMembrane, 'fur');
    }
  }

  // Scalloped bat membrane bays between adjacent ribs
  for (let r = 0; r < ribs.length - 1; r += 1) {
    const rA = ribs[r];
    const rB = ribs[r + 1];
    for (let k = 0; k < 10; k += 1) {
      const t0 = k / 10;
      const t1 = (k + 1) / 10;
      stampPanel(
        ribSample(rA, t0),
        ribSample(rA, t1),
        0,
        ribSample(rB, t0),
        ribSample(rB, t1),
        0,
        k >= 8 ? 0.55 : 0.2,
      );
    }
  }

  // Thick bone-dark arm spar & radiating ribs stamped over membrane
  rod(arm, (_x, _y, _z, t) => (t > 0.8 ? pal.wingTrim : pal.wingBone), 'fur');
  for (const rib of ribs) {
    rod(
      [
        [rib[0][0], rib[0][1], rib[0][2], 1.75],
        [rib[1][0], rib[1][1], rib[1][2], 1.4],
        [rib[2][0], rib[2][1], rib[2][2], 1.15],
      ],
      (_x, _y, _z, t) => (t > 0.72 ? pal.wingTrim : pal.wingBone),
      'fur',
    );
  }
  // Sharp curved thumb hook claw projecting forward from wing wrist knuckle (thick grounded base)
  rod(
    [
      [s * 22.0, 52.5, 9.8, 2.2],
      [s * 22.8, 57.5, 11.8, 1.85],
      [s * 22.5, 61.5, 13.4, 1.35],
    ],
    (_x, _y, _z, t) => (t > 0.62 ? pal.clawIvory : pal.wingBone),
    'fur',
  );
}

function attachManticoreMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isFlight = clip === 'fly_flap' || clip === 'fly_glide' || clip === 'attack_wing_gust';
    const isFlap = clip === 'fly_flap' || clip === 'attack_wing_gust';
    const breath = Math.sin(t * 2.1);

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
          const groom = Math.sin(t * 3.0);
          r.z = name === 'wing_L' ? 0.56 + 0.14 * groom : -0.18 - 0.04 * breath;
          r.x = name === 'wing_L' ? 0.12 : 0;
        } else {
          const wave = isFlap ? Math.sin(t * 6.8) * 0.48 : isFlight ? Math.sin(t * 2.0) * 0.1 : Math.sin(t * 1.5) * 0.05;
          const spread = clip === 'sleep' ? -0.34 : isFlight ? 0.16 : 0.03;
          r.z = -side * (spread + wave);
          r.x = isFlap ? 0.12 * Math.cos(t * 6.8) : 0;
        }
      } else if (name === 'tail') {
        if (clip === 'attack' || clip === 'special') r.x = 0.36 * Math.sin(actionT * 5.2);
        else { r.x = 0.08 * Math.sin(t * 2.3); r.y = 0.18 * Math.sin(t * 1.7); }
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.52 + 0.10 * Math.sin(t * 3.0);
          r.x = 0.34 + 0.12 * Math.sin(t * 7.2);
          r.z = -0.14;
        } else if (clip === 'roar' || clip === 'special') r.x = -0.22 + 0.08 * Math.sin(actionT * 6.0);
        else if (clip === 'attack') r.x = 0.18 * Math.sin(actionT * 5.0);
        else { r.y = 0.14 * Math.sin(t * 1.1); r.x = -0.02 * breath; }
      } else if (name === 'torso') {
        if (isFlap) { p.y += VS * 2.2 * Math.sin(t * 6.8 - 0.5); r.x = -0.08; }
        else if (clip === 'fly_glide') { r.x = 0.08; p.y += VS * 1.0 * Math.sin(t * 1.8); }
        else if (clip === 'walk' || clip === 'run') {
          p.y += VS * 0.75 * Math.abs(Math.sin(t * (clip === 'run' ? 5.8 : 3.2)));
          r.x = clip === 'run' ? 0.08 : 0.03;
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.9));
          r.x = -0.68 * e;
          p.y -= VS * 10 * e;
        } else {
          r.x = 0.015 * breath;
        }
      } else if (name.startsWith('leg_')) {
        if (isFlight) r.x = 0.36;
        else if (clip === 'walk' || clip === 'run') {
          const phase = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
          r.x = (clip === 'run' ? 0.44 : 0.26) * Math.sin(t * (clip === 'run' ? 5.8 : 3.2) + phase);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildCanyonSpinedManticoreStalkerVisual(ctx = {}) {
  const form = ctx.look?.form || 'ochre_bronze';
  const pal = form === 'obsidian_copper' ? P_OBSIDIAN : P_OCHRE;
  const profile = buildManticoreProfile();
  const HC = -0.5;

  return buildSteppeBeastRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: MANTICORE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachManticoreMotion,
    sculpt(part) {
      // 1. Muscular ochre-and-bronze lion torso + spined canyon dorsal ridge (3 draws: fur, scale, brass)
      part('torso', 'root', [0, 30, 0], [-14, 18, -24], [14, 48, 26], 'fur', ({ loft, ellipsoid, rod, box }) => {
        loft(
          profile,
          -21,
          21,
          (x, y, z, v) => {
            if (v < -0.4) return { color: pal.belly(x, y, z), mat: 'fur' };
            if (v > 0.56) return { color: pal.coatShade(x, y, z), mat: 'fur' };
            if (v > 0.14) return { color: pal.coatLit(x, y, z), mat: 'fur' };
            return { color: pal.coatMain(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Thick leonine chest ruff transitioning into neck base
        ellipsoid(0, 35.5, 17.8, 7.6, 7.2, 6.8, (x, y, z) => (
          y <= 32 ? pal.maneDark(x, y, z) : pal.maneOuter(x, y, z)
        ), 'fur');

        // Dorsal bronze-and-chitin canyon spines running down spine ridge
        const spineZ = [12, 5, -2, -9, -16];
        for (let i = 0; i < spineZ.length; i += 1) {
          const z = spineZ[i];
          const baseY = i === 0 ? 39 : i === 1 ? 37 : i === 2 ? 34.5 : i === 3 ? 35.5 : 34;
          const h = i <= 1 ? 7.2 : i === 2 ? 6.2 : 5.4;
          rod(
            [
              [0, baseY - 2, z + 1.5, 2.2],
              [0, baseY + h * 0.55, z - 1.2, 1.65],
              [0, baseY + h, z - 4.0, 1.2],
            ],
            (_x, _y, _z, t) => (t > 0.62 ? pal.chitinEdge : t > 0.25 ? pal.chitinMid : pal.chitinDark),
            'scale',
          );
          // Gleaming bronze collar stud seating each dorsal spine
          box(-2, baseY - 1, z - 1, 2, baseY + 1, z + 1, pal.bronzeLit, 'brass');
        }
        // Subtle bronze flank shoulder crest bars
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 7.2, 34.0, 16.0, 1.5],
              [s * 8.4, 32.0, 9.5, 1.4],
              [s * 7.6, 30.0, 4.0, 1.2],
            ],
            (_x, _y, _z, t) => (t > 0.5 ? pal.bronzeLit : pal.bronzeDark),
            'brass',
          );
        }
      });

      // 2. Fierce maned leonine head centered at x = -0.5 for exact LOD0/LOD1 eye symmetry (3 draws: fur, glaze, emissive_rune)
      part('head', 'torso', [0, 39, 17], [-16, 28, 10], [16, 58, 36], 'fur', ({ sweep, ellipsoid, rod, placeSymmetricEyePair }) => {
        sweep(
          [
            { x: HC, y: 36.5, z: 16.5, rx: 6.4, ry: 6.4 },
            { x: HC, y: 41.5, z: 19.5, rx: 5.8, ry: 5.8 },
            { x: HC, y: 44.5, z: 22.0, rx: 5.4, ry: 5.4 },
          ],
          (x, y, z) => ({
            color: z >= 21 ? pal.maneOuter(x, y, z) : pal.maneDark(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Sweeping layered radiating lion mane framing skull (thick tapered mane locks)
        ellipsoid(HC, 43.5, 20.8, 10.6, 10.2, 6.6, (x, y, z) => (
          Math.abs(x - HC) > 7.5 || y < 38 ? pal.maneDark(x, y, z) : pal.maneOuter(x, y, z)
        ), 'fur');
        for (let a = 0; a < 10; a += 1) {
          const ang = (a / 10) * Math.PI * 2;
          const ox = Math.cos(ang) * 9.0;
          const oy = Math.sin(ang) * 8.6;
          if (oy < -7.0 && Math.abs(ox) < 3.0) continue;
          rod(
            [
              [HC + ox * 0.78, 43.5 + oy * 0.78, 22.5, 2.7],
              [HC + ox * 1.15, 43.5 + oy * 1.12, 18.2, 2.3],
              [HC + ox * 1.05, 42.5 + oy * 1.02, 14.0, 1.8],
            ],
            (_x, _y, _z, t) => (t > 0.66 ? pal.maneDark : a % 2 === 0 ? pal.maneOuter : pal.maneStreak),
            'fur',
          );
        }

        // Broad leonine skull & jaw centered on HC = -0.5
        ellipsoid(HC, 44.5, 24.5, 6.8, 5.8, 5.8, (x, y, z) => (
          y >= 48.0 ? pal.coatShade(x, y, z) : y <= 40.5 ? pal.belly(x, y, z) : pal.coatLit(x, y, z)
        ), 'fur');
        // Upper snarling muzzle & dark nose pad
        ellipsoid(HC, 42.6, 29.8, 4.4, 3.0, 3.6, pal.coatLit, 'fur');
        ellipsoid(HC, 43.6, 32.8, 1.9, 1.2, 1.2, pal.noseDark, 'fur');
        // Slightly open fierce lower roaring jaw
        ellipsoid(HC, 38.6, 28.4, 3.6, 1.7, 3.6, (x, y, z) => (
          y >= 39.4 ? pal.noseDark : pal.belly(x, y, z)
        ), 'fur');
        // Rounded tufted lion ears peeking out of upper mane
        for (const s of [-1, 1]) {
          ellipsoid(HC + s * 6.8, 50.8, 22.2, 2.0, 2.5, 1.7, pal.coatShade, 'fur');
        }

        // Curved gleaming ivory fangs upper & lower (`glaze`)
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 2.8, 42.2, 31.4, 1.2],
              [HC + s * 2.8, 39.8, 31.8, 1.0],
            ],
            (_x, _y, _z, t) => (t > 0.45 ? pal.fangIvory : pal.fangRoot),
            'glaze',
          );
          rod(
            [
              [HC + s * 2.4, 39.4, 30.8, 1.05],
              [HC + s * 2.4, 41.2, 31.0, 0.9],
            ],
            pal.fangIvory,
            'glaze',
          );
        }

        // Symmetric glowing amber `emissive_rune` eyes (exact mirror at x = -6..-5 and x = 4..5!)
        placeSymmetricEyePair({
          xEven: 4,
          yEven: 44,
          zEven: 28,
          width: 2,
          height: 2,
          depth: 4,
          face: 'z',
          mirrorAroundHalf: true,
          irisHex: pal.amberMid,
          pupilHex: pal.pupilDark,
          glintHex: pal.amberCore,
          mat: 'eye_luminous',
        });
      });

      // 3-4. Dark leathery swept bat wings (1 draw each: fur, 2-3 vox thick)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -50 : 4;
        const xHi = s < 0 ? -4 : 50;
        part(`wing_${side}`, 'torso', [s * 8, 35, 9], [xLo, 28, -24], [xHi, 68, 18], 'fur', ({ point, rod }) => {
          drawLeatherBatWing(point, rod, s, pal);
        });
      }

      // 5. Dramatic overarching segmented bronze-chitin scorpion stinger tail (2 draws: scale, emissive_rune)
      part('tail', 'torso', [0, 29, -19], [-8, 18, -44], [8, 66, -6], 'scale', ({ rod, ellipsoid }) => {
        const curve = [
          [0, 29.0, -19.5, 3.0],
          [0, 28.0, -27.0, 2.7],
          [0, 32.0, -34.5, 2.6],
          [0, 41.0, -38.0, 2.6],
          [0, 50.5, -35.5, 2.5],
          [0, 56.5, -28.0, 2.4],
          [0, 57.5, -19.5, 2.3],
        ];
        rod(
          curve,
          (_x, _y, _z, t) => {
            const band = Math.floor(t * 14) % 2 === 0;
            return band ? pal.chitinMid : pal.chitinDark;
          },
          'scale',
        );
        // Distinct raised chitin ring plates along each scorpion tail segment
        for (let i = 1; i < curve.length; i += 1) {
          const [cx, cy, cz, cr] = curve[i];
          ellipsoid(cx, cy, cz, cr + 0.9, cr + 0.7, cr + 0.7, (x, y, z) => (
            y >= cy + 1.0 ? pal.chitinEdge(x, y, z) : pal.chitinDark(x, y, z)
          ), 'scale');
        }
        // Bulbous venom gland telson + curved lethal amber-glowing needle stinger
        ellipsoid(0, 57.5, -15.5, 3.4, 3.2, 3.8, (x, y, z) => (
          y >= 58.2 ? pal.chitinEdge(x, y, z) : pal.chitinDark(x, y, z)
        ), 'scale');
        rod(
          [
            [0, 56.5, -12.5, 1.9],
            [0, 53.0, -10.0, 1.55],
            [0, 49.0, -10.8, 1.25],
          ],
          (_x, _y, _z, t) => (t > 0.55 ? pal.amberCore : t > 0.2 ? pal.amberMid : pal.amberDeep),
          'emissive_rune',
        );
      });

      // 6-9. Muscular ochre-and-bronze leonine legs grounded y = 0..2 (1 draw each: fur)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 13], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 6.0;
          part(`leg_${tag}`, 'torso', [xHip, 26, zBase], [xHip - 6, 0, zBase - 8], [xHip + 6, 34, zBase + 9], 'fur', ({ limb, box }) => {
            limb(
              [
                { x: xHip, y: 30.0, z: zBase, rxLat: 4.8, rxMed: 3.9, rFront: 5.0, rBack: 5.4 },
                { x: xHip, y: 20.0, z: zBase + (front ? 0.9 : -3.8), rxLat: 3.6, rxMed: 3.1, rFront: 3.7, rBack: 4.1 },
                { x: xHip, y: 11.0, z: zBase + (front ? 0.3 : -2.4), rxLat: 2.9, rxMed: 2.6, rFront: 3.0, rBack: 3.1 },
                { x: xHip, y: 3.0, z: zBase + 0.6, rxLat: 2.8, rxMed: 2.6, rFront: 3.0, rBack: 2.9 },
              ],
              (x, y, z) => ({
                color: y >= 22 ? pal.coatLit(x, y, z) : y >= 10 ? pal.coatMain(x, y, z) : lerpHex(0x3b1b09, 0x7d4916, y / 10),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Broad grounded leonine paw pad y = 0..2 with pale ivory claw tips
            box(Math.round(xHip - 3), 0, zBase - 1, Math.round(xHip + 3), 2, zBase + 5, (x, y, z) => (
              z >= zBase + 4 && y <= 1 && Math.abs(x - Math.round(xHip)) % 2 === 0
                ? pal.clawIvory
                : y === 0
                  ? pal.maneDark(x, y, z)
                  : pal.coatShade(x, y, z)
            ), 'fur');
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildSteppeBeastEntry({
  id: ASSET_ID,
  name: '赤岩棘背蝎尾狮',
  nameEn: 'Canyon Spined Manticore Stalker',
  lore: '盘踞于琥珀峡谷高岩的凶悍翼兽掠食者。赭金与古铜交织的狮躯背耸青铜骨刺，暗褐革质蝠翼迎风张掠，长节蝎尾高翘蓄满琥珀毒芒，炽金双瞳在暮色峡谷中格外慑人。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'red_mesa'],
  tier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'large_winged_predator',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.395, y: 0, z: -1.125 }),
    max: Object.freeze({ x: 1.395, y: 1.95, z: 1.125 }),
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
      tag: 'canyon_manticore_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.78, y: 0, z: -1.22 }),
        max: Object.freeze({ x: 0.78, y: 1.95, z: 1.02 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'monster', 'manticore', 'canyon', 'winged', 'scorpion', 'lion', BIOME_ID],
  combatStats: {
    level: 8,
    maxHp: 178,
    ac: 16,
    speed: 16.5,
    abilities: { STR: 19, DEX: 17, CON: 17, INT: 9, WIS: 14, CHA: 11 },
    actions: ['tail_spike_volley', 'manticore_dive_rake', 'canyon_roar'],
    xpReward: 1420,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.24, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -0.9, y: 0.42, z: -0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 0.9, y: 0.42, z: -0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'stinger', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.72, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#3b1b09', eyelidHex: '#633312' },
    mouth: { bone: 'head', lipHex: '#7d4916', backingHex: '#26140b' },
    overlays: { eyeGlow01: 0.88, eyeGlowHex: '#ffaa22' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 20, primary: 'fur', secondary: 'scale', fixed: 'brass' },
  buildVisual: buildCanyonSpinedManticoreStalkerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
