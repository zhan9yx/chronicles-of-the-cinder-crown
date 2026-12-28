/**
 * @file src/content/packs/fauna/highland_and_woodland_exotic_wildlife/crt_wld_meadow_spotted_fallow_buck.js
 * Meadow Spotted Fallow Buck (`crt_wld_meadow_spotted_fallow_buck`).
 * Sub-biome: `wildflower_meadow`, Polity: `kingdom_morningstar` (vs = 0.025m).
 *
 * Graceful dappled fallow deer stag (`quadruped`, 7 bones + root, 14 drawCalls):
 * - Warm chestnut-ginger coat (`fur`) patterned with crisp cream-white dappled
 *   flank spots, rich dark-umber dorsal stripe, snowy chest bib/belly, and a
 *   signature framed white rump mirror at the rear haunches.
 * - Hero broad cupped palmated ivory antlers (`ashlar`) flaring upward and outward
 *   with sculpted fingered tine crenellations authored 2+ voxels thick for clean
 *   LOD1 survival.
 * - Alert slightly-folded leaf ears, velvety dark deer nose pad (`eyelid_skin`),
 *   symmetric bright amber-chestnut `eye_cornea` eyes, dark-tipped white flag tail,
 *   and cloven slate hooves (`ashlar`) grounded flat at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildExoticWildlifeEntry,
  buildExoticWildlifeRig,
  hash3,
} from './exoticWildlifeRigKit.js';

export const ASSET_ID = 'crt_wld_meadow_spotted_fallow_buck';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'kingdom_morningstar';
export const VOXEL_SIZE_METERS = 0.025;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'ashlar', 'eyelid_skin', 'eye_cornea']);

export const WILDLIFE_LINK = Object.freeze({
  assetId: ASSET_ID,
  subBiome: BIOME_ID,
  polity: POLITY_ID,
  belt: 'temperate_heartland',
  rarityTier: 1,
  trophicRole: 'herbivore',
  activityCycle: 'crepuscular',
  climateTags: Object.freeze(['temperate', 'meadow', 'woodland']),
  subBiomes: Object.freeze([BIOME_ID, 'sunlit_glade', 'morningstar_heartlands']),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cervid_palmated_fallow_buck',
  archetype: 'graceful_antlered_ungulate',
  intelligenceTier: 'Instinct',
  dignityTier: 'MeadowFallowBuck',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.76, 0.46, 0.16]),
});

// Bone-local meter coordinates relative to head pivot [1, 33, 14]
// Recessed Option-B cornea: R x=4 (local 3..4), L x=-3 (local -4..-3), y=48..49 (local 15..17), z=21..22 (local 7..9)
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-4 * VS, 15 * VS, 7 * VS]),
      max: Object.freeze([-3 * VS, 17 * VS, 9 * VS]),
    }),
    center: Object.freeze([-3.5 * VS, 16 * VS, 8 * VS]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#a86220',
    eyelidHex: '#2f2017',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([3 * VS, 15 * VS, 7 * VS]),
      max: Object.freeze([4 * VS, 17 * VS, 9 * VS]),
    }),
    center: Object.freeze([3.5 * VS, 16 * VS, 8 * VS]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#a86220',
    eyelidHex: '#2f2017',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'graze',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'antler_gore',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.82,
  sway: 0.022,
  lateral: 0.014,
  counter: 0.026,
  tailLag: 0.72,
  crestLag: 0.2,
  breathHz: 0.4,
  breath: 0.009,
  curiosity: 0.44,
  windup: 0.42,
  strike: 0.22,
  recovery: 0.44,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'fallow_buck_chestnut_royal',
    look: Object.freeze({ form: 'chestnut_royal', biome: BIOME_ID }),
    summaryZh: '栗斑阔掌黇鹿雄兽：暖栗夏毛点缀乳白梅花斑，宽掌象牙巨角与镶边白臀镜',
  }),
  Object.freeze({
    id: 'fallow_buck_menil_gold',
    look: Object.freeze({ form: 'menil_gold', biome: 'sunlit_glade' }),
    summaryZh: '金麦淡斑黇鹿雄兽：暖麦浅金披毛配明亮乳斑，日光骨白掌状双角',
  }),
]);

const P_CHESTNUT = Object.freeze({
  coatLit: paint('fur', 0xd68949, { variance: 0.045 }),
  coatMain: paint('fur', 0xb3642e, { variance: 0.045 }),
  coatShade: paint('fur', 0x87451e, { variance: 0.045 }),
  dorsalDeep: paint('fur', 0x452614, { variance: 0.035 }),
  rumpBorder: paint('fur', 0x3b2113, { variance: 0.03 }),
  creamLit: paint('fur', 0xf6f0e3, { variance: 0.025 }),
  creamShade: paint('fur', 0xdad0bc, { variance: 0.035 }),
  spotCream: paint('fur', 0xfaf5e8, { variance: 0.02 }),
  earInner: paint('fur', 0xe0b6a2, { variance: 0.03 }),
  earEdge: paint('fur', 0x3c2519, { variance: 0.035 }),
  muzzleDark: paint('plaster', 0x2b1e19, { variance: 0.03 }),
  nostril: paint('plaster', 0x16100e, { variance: 0.02 }),
  antlerBase: paint('ashlar', 0x8e795f, { variance: 0.04 }),
  antlerMain: paint('ashlar', 0xe3d8c4, { variance: 0.035 }),
  antlerTip: paint('ashlar', 0xf5efe4, { variance: 0.02 }),
  hoofWall: paint('ashlar', 0x2d2927, { variance: 0.04 }),
  hoofSole: paint('ashlar', 0x181615, { variance: 0.03 }),
  hoofRim: paint('ashlar', 0x524b45, { variance: 0.04 }),
  eyeIris: 0xa86220,
  eyeLight: 0xd99240,
  eyeDark: 0x592d0c,
  eyePupil: 0x140b06,
  eyeGlint: 0xfff8e2,
});

const P_MENIL = Object.freeze({
  ...P_CHESTNUT,
  coatLit: paint('fur', 0xe3bc7e, { variance: 0.04 }),
  coatMain: paint('fur', 0xc99c5e, { variance: 0.045 }),
  coatShade: paint('fur', 0x9e743f, { variance: 0.045 }),
  dorsalDeep: paint('fur', 0x734e26, { variance: 0.04 }),
  rumpBorder: paint('fur', 0x694622, { variance: 0.035 }),
});

const BUCK_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.15, 0.15], ry: [-0.22, 0.22], rz: [-0.1, 0.1], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.56], ry: [-0.5, 0.5], rz: [-0.22, 0.22], bend: 0.72 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.42], ry: [-0.48, 0.48], rz: [-0.2, 0.2], bend: 0.6 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.88, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.88, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.88, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.88, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
});

const FALLOW_SPOTS = Object.freeze([
  [-12.5, 32.8], [-8.4, 31.4], [-4.4, 33.2], [-0.4, 31.2], [3.6, 33.0], [7.6, 31.4],
  [-14.2, 29.8], [-10.0, 29.2], [-6.0, 30.2], [-2.0, 29.4], [2.0, 30.2], [6.0, 29.4],
  [-11.2, 34.4], [-6.6, 34.2], [-1.8, 34.0], [2.6, 34.2], [9.6, 32.8], [11.4, 30.2],
]);

function isFallowSpot(mx, y, z) {
  if (mx < 3.4 || y < 27.2 || y > 35.6 || z < -15.6 || z > 12.6) return false;
  for (let i = 0; i < FALLOW_SPOTS.length; i += 1) {
    const [sz, sy] = FALLOW_SPOTS[i];
    if (Math.hypot(z - sz, (y - sy) * 1.1) <= 1.2) return true;
  }
  return false;
}

function drawClovenHoof(point, cylinderY, cx, cz, pal) {
  cylinderY(cx, 3, 4, cz + 0.4, 1.9, 1.7, pal.coatShade, 'fur');
  cylinderY(cx, 0, 2, cz + 0.5, 2.2, 1.95, (x, y, z) => (
    y === 0 ? pal.hoofSole(x, y, z) : (z >= cz + 2.0 ? pal.hoofRim(x, y, z) : pal.hoofWall(x, y, z))
  ), 'ashlar');
  // Subtle cloven toe notch
  point(cx, 0, cz + 2.4, pal.dorsalDeep, 'fur');
  point(cx, 1, cz + 2.3, pal.dorsalDeep, 'fur');
  // Delicate dewclaws behind pastern
  point(cx, 3, cz - 1.1, pal.hoofWall, 'ashlar');
  point(cx, 4, cz - 1.1, pal.hoofWall, 'ashlar');
}

function attachBuckMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const head = handle.joints.head;
    const tail = handle.joints.tail;
    const torso = handle.joints.torso;
    if (clip === 'graze') {
      if (torso) torso.rotation.x = 0;
      if (head) head.rotation.x = 0.46 + 0.04 * Math.sin(t * 2.0);
      if (tail) tail.rotation.x = -0.08 + 0.06 * Math.sin(t * 2.8);
    } else if (clip === 'idle' || clip === 'guard') {
      if (head) {
        head.rotation.y = 0.16 * Math.sin(t * 0.85);
        head.rotation.x = -0.04 + 0.03 * Math.sin(t * 1.4);
      }
      if (tail) tail.rotation.y = 0.22 * Math.sin(t * 2.6);
    } else if (clip === 'attack' || clip === 'attack_charge') {
      if (torso) torso.rotation.x = 0.08 * Math.sin(actionT * 5.0);
      if (head) head.rotation.x = 0.34 * Math.sin(actionT * 5.0);
    }
    torso?.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    head?.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    tail?.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    return true;
  };
}

function drawPalmatedAntlers(rod, bridge, ellipsoid, pal) {
  const shadeAntler = (x, y, z, t = 0.5) => {
    if (y <= 53.5) return pal.antlerBase(x, y, z);
    if (t > 0.72 || y >= 65.5) return pal.antlerTip(x, y, z);
    return pal.antlerMain(x, y, z);
  };

  for (const s of [-1, 1]) {
    const cx = (u) => 0.5 + s * u;
    // Burred pedicle coronet firmly seated in skull
    ellipsoid(cx(2.2), 51.8, 20.6, 1.8, 1.7, 1.8, pal.antlerBase, 'ashlar');

    // Main swept beam flaring outward & gently back into the broad palmate shovel
    rod(
      [
        [cx(2.2), 52.0, 20.6, 1.65],
        [cx(4.6), 54.6, 20.2, 1.55],
        [cx(7.4), 57.4, 18.6, 1.6],
        [cx(9.8), 60.4, 16.4, 1.7],
      ],
      shadeAntler,
      'ashlar',
    );

    // Signature forward-projecting brow tine + mid trez tine (2-vox+ robust for LOD1!)
    rod(
      [
        [cx(4.2), 54.2, 20.4, 1.45],
        [cx(5.2), 55.6, 23.4, 1.35],
        [cx(5.8), 57.6, 25.0, 1.2],
      ],
      shadeAntler,
      'ashlar',
    );
    rod(
      [
        [cx(7.0), 57.0, 19.0, 1.4],
        [cx(8.6), 58.6, 21.6, 1.3],
        [cx(9.6), 60.8, 22.8, 1.2],
      ],
      shadeAntler,
      'ashlar',
    );

    // Broad iconic FALLOW-BUCK PALMATED SHOVEL-BLADE (thick solid cupped fan)
    const palmRows = [
      { y: 59.0, z0: 14.0, z1: 19.0, uBase: 9.2 },
      { y: 61.0, z0: 12.2, z1: 19.8, uBase: 10.6 },
      { y: 63.0, z0: 11.4, z1: 20.4, uBase: 11.8 },
      { y: 65.0, z0: 11.8, z1: 20.6, uBase: 12.4 },
      { y: 66.8, z0: 12.8, z1: 19.8, uBase: 12.8 },
    ];
    for (const row of palmRows) {
      const zMid = (row.z0 + row.z1) * 0.5;
      const zRad = (row.z1 - row.z0) * 0.5;
      ellipsoid(
        cx(row.uBase),
        row.y,
        zMid,
        1.75,
        1.75,
        zRad,
        (x, y, z) => (y >= 65.2 || z <= 12.8 ? pal.antlerTip(x, y, z) : pal.antlerMain(x, y, z)),
        'ashlar',
      );
    }

    // Crisp fingered rear & crown tine crenellations crowning the palmated blade (thick=2 keeps LOD1 unbroken!)
    const tines = [
      { from: [cx(11.6), 62.6, 12.2], to: [cx(13.0), 63.8, 9.4] },
      { from: [cx(12.4), 64.8, 12.6], to: [cx(13.8), 67.2, 10.2] },
      { from: [cx(12.8), 66.4, 14.8], to: [cx(14.0), 70.0, 14.2] },
      { from: [cx(12.6), 66.6, 17.6], to: [cx(13.6), 70.4, 18.2] },
      { from: [cx(12.0), 65.2, 19.8], to: [cx(13.0), 68.4, 21.6] },
    ];
    for (const tn of tines) {
      bridge(tn.from[0], tn.from[1], tn.from[2], tn.to[0], tn.to[1], tn.to[2], 'ashlar', pal.antlerTip, 2);
    }
  }
}

export function buildMeadowSpottedFallowBuckVisual(ctx = {}) {
  const form = ctx.look?.form || 'chestnut_royal';
  const pal = form === 'menil_gold' ? P_MENIL : P_CHESTNUT;

  return buildExoticWildlifeRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: BUCK_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachBuckMotion,
    sculpt(part) {
      // 1. Graceful dappled chestnut fallow buck torso with dorsal stripe & bordered white rump mirror (1 draw: fur)
      part('torso', 'root', [1, 29, 0], [-10, 18, -24], [11, 42, 24], 'fur', ({ ellipsoid }) => {
        const sections = [
          { z: -18.5, cy: 29.8, rx: 5.0, ryTop: 4.8, ryBot: 4.6 },
          { z: -14.0, cy: 30.0, rx: 6.8, ryTop: 6.4, ryBot: 6.2 },
          { z: -8.0, cy: 29.5, rx: 7.0, ryTop: 6.5, ryBot: 6.2 },
          { z: -1.0, cy: 29.0, rx: 6.6, ryTop: 6.2, ryBot: 5.8 },
          { z: 6.0, cy: 29.4, rx: 7.1, ryTop: 6.8, ryBot: 6.8 },
          { z: 12.5, cy: 30.4, rx: 6.8, ryTop: 7.4, ryBot: 6.6 },
          { z: 17.5, cy: 29.8, rx: 5.5, ryTop: 5.8, ryBot: 5.5 },
        ];
        for (let z = -20; z <= 19; z += 1) {
          let s0 = sections[0];
          let s1 = sections[sections.length - 1];
          for (let i = 0; i < sections.length - 1; i += 1) {
            if (z >= sections[i].z && z <= sections[i + 1].z) {
              s0 = sections[i];
              s1 = sections[i + 1];
              break;
            }
          }
          const span = Math.max(1e-4, s1.z - s0.z);
          const t = Math.max(0, Math.min(1, (z - s0.z) / span));
          const cy = s0.cy + (s1.cy - s0.cy) * t;
          const rx = s0.rx + (s1.rx - s0.rx) * t;
          const ryTop = s0.ryTop + (s1.ryTop - s0.ryTop) * t;
          const ryBot = s0.ryBot + (s1.ryBot - s0.ryBot) * t;
          ellipsoid(0.5, cy, z, rx, Math.max(ryTop, ryBot), 1.4, (x, y, zz) => {
            const dy = y - cy;
            if (dy > ryTop + 0.5 || dy < -(ryBot + 0.5)) return null;
            const mx = Math.abs(x - 0.5);
            const nyNorm = dy >= 0 ? dy / ryTop : dy / ryBot;
            // Crisp wide white rump mirror framed by dark umber horseshoe rim on rear haunches
            if (zz <= -15.4 && y <= 33.4 && y >= 25.4) {
              if (mx <= 3.7 && y <= 32.4) return pal.creamLit(mx, y, zz);
              if (mx <= 4.9) return pal.rumpBorder(mx, y, zz);
            }
            // Snowy underbelly & proud chest bib
            if (y <= 24.8 || (zz >= 15.0 && y <= 28.8 && mx <= 3.5)) {
              return nyNorm < -0.55 ? pal.creamShade(mx, y, zz) : pal.creamLit(mx, y, zz);
            }
            // Dark umber dorsal ridge line
            if (nyNorm > 0.72 && mx <= 1.6) {
              return pal.dorsalDeep(mx, y, zz);
            }
            // Crisp cream dappled fallow spots across chestnut flanks
            if (isFallowSpot(mx, y, zz)) {
              return pal.spotCream(mx, y, zz);
            }
            if (nyNorm > 0.35) return pal.coatLit(mx, y, zz);
            if (nyNorm < -0.22) return pal.coatShade(mx, y, zz);
            return hash3(mx, y, zz) > 0.55 ? pal.coatLit(mx, y, zz) : pal.coatMain(mx, y, zz);
          }, 'fur');
        }
      });

      // 2. Proud arched fallow buck neck, folded leaf ears, recessed amber eyes, dark muzzle & palmated ivory antlers
      part('head', 'torso', [1, 33, 14], [-16, 26, 6], [17, 74, 38], 'fur', ({ rod, bridge, ellipsoid, point, clearBox }) => {
        // Strong arched rutting buck neck with snowy throat bib
        rod(
          [
            [0.5, 31.8, 14.0, 4.7, 4.6, 5.2],
            [0.5, 38.4, 17.0, 4.1, 4.0, 4.5],
            [0.5, 44.4, 19.2, 3.6, 3.6, 3.9],
            [0.5, 48.2, 20.8, 3.4, 3.4, 3.6],
          ],
          (x, y, z) => {
            const mx = Math.abs(x - 0.5);
            if (z >= 20.2 && mx <= 2.3 && y <= 46.8) return pal.creamLit(mx, y, z);
            if (y >= 41.5 && mx <= 1.4 && z <= 19.0) return pal.dorsalDeep(mx, y, z);
            return hash3(mx, y, z) > 0.5 ? pal.coatMain(mx, y, z) : pal.coatShade(mx, y, z);
          },
          'fur',
        );

        // Noble oval deer cranium with cheek bone width matching lateral eyes
        ellipsoid(0.5, 48.8, 22.0, 4.5, 4.0, 4.6, (x, y, z) => {
          const mx = Math.abs(x - 0.5);
          if (y >= 51.4 && mx <= 1.5) return pal.dorsalDeep(mx, y, z);
          if (y <= 46.4 && z >= 22.4) return pal.creamLit(mx, y, z);
          return pal.coatMain(mx, y, z);
        }, 'fur');

        // Tapered graceful cervid snout angling softly downward with clean snowy chin
        rod(
          [
            [0.5, 47.6, 24.4, 2.9, 2.6, 2.8],
            [0.5, 46.2, 28.0, 2.3, 2.2, 2.4],
            [0.5, 45.0, 31.2, 1.9, 1.85, 2.0],
          ],
          (x, y, z) => {
            const mx = Math.abs(x - 0.5);
            if (y <= 45.2) return pal.creamLit(mx, y, z);
            if (mx <= 1.1 && y >= 47.0) return pal.coatShade(mx, y, z);
            return pal.coatLit(mx, y, z);
          },
          'fur',
        );

        // Velvety dark nose pad limited cleanly to upper snout tip (zero chin beard bleed!)
        ellipsoid(0.5, 45.2, 32.8, 1.75, 1.35, 1.3, (x, y, z) => {
          const mx = Math.abs(x - 0.5);
          if (y <= 44.1) return { color: pal.creamLit(mx, y, z), mat: 'fur' };
          return z >= 33.5 && mx >= 0.4 && mx <= 1.4 && y >= 45.0 ? pal.nostril(x, y, z) : pal.muzzleDark(x, y, z);
        }, 'eyelid_skin');

        // Alert slightly-folded leaf ears tucked gracefully below the antler beams
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 2.8, 50.0, 19.6, 1.45, 1.35, 1.3],
              [0.5 + s * 5.6, 51.6, 18.2, 1.55, 1.45, 1.2],
              [0.5 + s * 7.8, 52.2, 17.0, 1.2, 1.25, 1.05],
            ],
            (_x, _y, z, t) => (
              t > 0.78
                ? pal.earEdge
                : z >= 18.2 && t > 0.2 && t < 0.75
                  ? pal.earInner
                  : pal.coatMain
            ),
            'fur',
          );
        }

        // Recessed brow-guarded Option-B lateral amber-chestnut deer eyes (R x=4, L x=-3, y=48..49, z=21..22)
        for (const [xC, outDir] of [[4, 1], [-3, -1]]) {
          const xOut = xC + outDir;
          const xBack = xC - outDir;
          for (let dy = 0; dy <= 1; dy += 1) {
            for (let dz = 0; dz <= 1; dz += 1) {
              clearBox(xOut, 48 + dy, 21 + dz, xOut + outDir, 48 + dy, 21 + dz);
              point(xBack, 48 + dy, 21 + dz, 0x2f2017, 'eyelid_skin');
              const col = (dy === 1 && dz === 1) ? pal.eyeGlint : (dy === 0 && dz === 1) ? pal.eyePupil : pal.eyeIris;
              point(xC, 48 + dy, 21 + dz, col, 'eye_cornea');
            }
          }
          for (let dz = -1; dz <= 2; dz += 1) {
            point(xC, 50, 21 + dz, 0x2f2017, 'eyelid_skin');
            point(xOut, 50, 21 + dz, pal.coatShade, 'fur');
            if (dz >= 0 && dz <= 1) {
              point(xC, 47, 21 + dz, 0x2f2017, 'eyelid_skin');
              point(xOut, 47, 21 + dz, pal.coatMain, 'fur');
            }
          }
          for (let dy = 0; dy <= 1; dy += 1) {
            point(xC, 48 + dy, 20, 0x2f2017, 'eyelid_skin');
            point(xC, 48 + dy, 23, 0x2f2017, 'eyelid_skin');
            point(xOut, 48 + dy, 20, pal.coatMain, 'fur');
          }
        }

        // Broad iconic cupped PALMATED IVORY ANTLERS with fingered edge tines (`ashlar`)
        drawPalmatedAntlers(rod, bridge, ellipsoid, pal);
      });

      // 3. Sleek dark-topped, white-underside fallow flag tail hanging over the white rump mirror (1 draw: fur)
      part('tail', 'torso', [1, 30, -18], [-4, 18, -28], [5, 34, -14], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0.5, 30.0, -18.0, 1.9, 1.8, 1.9],
            [0.5, 27.6, -21.2, 1.9, 1.8, 1.6],
            [0.5, 23.6, -22.2, 1.6, 1.6, 1.4],
            [0.5, 20.6, -22.0, 1.2, 1.3, 1.2],
          ],
          (_x, _y, z) => (z <= -21.4 ? pal.dorsalDeep : pal.creamLit),
          'fur',
        );
        ellipsoid(0.5, 29.0, -19.6, 2.0, 2.0, 1.6, pal.creamLit, 'fur');
      });

      // 4-11. True 2-segment slender articulated deer legs (`upper -> lower`) socketed cleanly INSIDE torso!
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 12], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = 0.5 + s * 3.8; // +4.3 (R) and -3.3 (L) — snugly inside torso width [-6..7]!
          const pX = Math.round(xHip);
          const kneeY = front ? 15 : 16;
          const kneeZ = zBase + (front ? 0.5 : -2.2);

          part(`leg_${tag}_upper`, 'torso', [pX, 27, zBase], [pX - 4, kneeY - 3, zBase - 7], [pX + 4, 32, zBase + 6], 'fur', ({ rod, ellipsoid }) => {
            // Rounded shoulder/haunch joint ball embedded cleanly inside torso flank
            ellipsoid(xHip, 27.2, zBase + (front ? 0.3 : -0.4), front ? 2.4 : 2.7, 3.2, front ? 3.2 : 3.8, (x, y, z) => pal.coatMain(x, y, z), 'fur');
            rod(
              [
                [xHip, 28.0, zBase, front ? 2.3 : 2.7, 2.6, front ? 2.8 : 3.4],
                [xHip, 21.5, zBase + (front ? 0.5 : -1.8), 1.9, 2.0, 2.2],
                [xHip, kneeY, kneeZ, 1.65, 1.7, 1.85],
              ],
              (x, y, z) => {
                if (s * (x - 0.5) < 0 && y >= 15.5) return pal.creamLit(x, y, z);
                return y >= 21 ? pal.coatMain(x, y, z) : pal.coatLit(x, y, z);
              },
              'fur',
            );
          });

          part(`leg_${tag}_lower`, `leg_${tag}_upper`, [pX, kneeY, Math.round(kneeZ)], [pX - 4, 0, zBase - 7], [pX + 4, kneeY + 4, zBase + 6], 'fur', ({ rod, point, cylinderY }) => {
            rod(
              [
                [xHip, kneeY + 2, kneeZ, 1.65, 1.7, 1.8],
                [xHip, 10.2, zBase + (front ? 0.1 : -1.1), 1.45, 1.5, 1.55],
                [xHip, 4.4, zBase + 0.4, 1.55, 1.55, 1.55],
              ],
              (x, y, z) => {
                if (y <= 9.5) return pal.coatShade(x, y, z);
                return pal.coatLit(x, y, z);
              },
              'fur',
            );
            drawClovenHoof(point, cylinderY, xHip, zBase, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildExoticWildlifeEntry({
  id: ASSET_ID,
  name: '草甸梅花掌角黇鹿',
  nameEn: 'Meadow Spotted Fallow Buck',
  lore: '漫步于晨星王国野花草甸的雄性黇鹿。暖栗色夏毛点缀清晰乳白梅花斑，深褐背线直通白臀镜，头顶那对宽大如掌、边缘带指状锯齿的象牙巨角在林间光影中尤为醒目。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: [BIOME_ID, 'sunlit_glade', 'morningstar_heartlands'],
  tier: 1,
  rarityTier: 1,
  rigCategory: 'quadruped',
  sizeTier: 'medium_palmated_cervid',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.3875, y: 0, z: -0.725 }),
    max: Object.freeze({ x: 0.3875, y: 1.8, z: 0.725 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'meadow_spotted_fallow_buck_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.3875, y: 0, z: -0.725 }),
        max: Object.freeze({ x: 0.3875, y: 1.8, z: 0.725 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5500,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 18,
  tags: ['fauna', 'wildlife', 'deer', 'buck', 'fallow', 'antlers', 'herbivore', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 2,
    maxHp: 38,
    ac: 13,
    speed: 19.0,
    abilities: { STR: 13, DEX: 16, CON: 12, INT: 2, WIS: 14, CHA: 11 },
    actions: ['antler_gore', 'fleet_dash'],
    xpReward: 110,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.44, z: 0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'back', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.16, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2f2017', eyelidHex: '#3c2519' },
    mouth: { bone: 'head', lipHex: '#2b1e19', backingHex: '#16100e' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#a86220' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  wildlifeLink: WILDLIFE_LINK,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'ashlar', fixed: 'eyelid_skin' },
  buildVisual: buildMeadowSpottedFallowBuckVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
