/**
 * @file src/content/packs/fauna/wilderness_prey_and_herds/crt_emerald_bristleback_woodland_sow.js
 * Emerald Bristleback Woodland Sow (`crt_emerald_bristleback_woodland_sow`).
 * Biome: `whispering_forest` (vs = 0.028m).
 *
 * Stocky forest rooter wild sow (`quadruped`, 7 bones, 14 drawCalls):
 * - Low-slung barrel-chested suid build draped in coarse layered mahogany-brown
 *   bristles (`fur`), accented by warm russet longitudinal flank stripes and a
 *   prominent grizzled frost-tipped dorsal crest ridge running crown to loin.
 * - Heavy wedge-shaped skull with tufted cheek whiskers, upturned rosy-brown
 *   snuffling snout disc (`skin_living`), small curving glossy ivory side-tushes
 *   (`glaze`), pointed hairy ears, and alert dark-hazel `eye_cornea` eyes
 *   surviving LOD1 symmetrically.
 * - Compact curled brush-tipped tail and sturdy cloven trotter legs (`ashlar`)
 *   with rear dewclaws grounded cleanly at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildWildernessHerdEntry,
  buildWildernessHerdRig,
} from './wildernessHerdsRigKit.js';

export const ASSET_ID = 'crt_emerald_bristleback_woodland_sow';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'concord_emerald_bough';
export const VOXEL_SIZE_METERS = 0.028;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'skin_living', 'glaze', 'ashlar', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'suid_woodland_rooter',
  archetype: 'stocky_omnivore_forager',
  intelligenceTier: 'Instinct',
  dignityTier: 'WoodlandBristlebackSow',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.64, 0.4, 0.16]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.196, 0.056, 0.224]),
      max: Object.freeze([-0.14, 0.112, 0.28]),
    }),
    center: Object.freeze([-0.168, 0.084, 0.252]),
    facing: Object.freeze([-0.82, 0, 0.57]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#8a5928',
    eyelidHex: '#2a1a12',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.14, 0.056, 0.224]),
      max: Object.freeze([0.196, 0.112, 0.28]),
    }),
    center: Object.freeze([0.168, 0.084, 0.252]),
    facing: Object.freeze([0.82, 0, 0.57]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#8a5928',
    eyelidHex: '#2a1a12',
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
  attackStyle: 'tusk_gore',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.025,
  lateral: 0.015,
  counter: 0.022,
  tailLag: 0.72,
  crestLag: 0.16,
  breathHz: 0.4,
  breath: 0.011,
  curiosity: 0.42,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.4,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'bristleback_mahogany_russet_sow',
    look: Object.freeze({ form: 'mahogany_russet', biome: BIOME_ID }),
    summaryZh: '翠林赤鬃野母猪：深褐粗硬背鬣配暖赭纵纹，粉褐拱鼻与弯白小獠牙',
  }),
  Object.freeze({
    id: 'bristleback_mossbark_winter_sow',
    look: Object.freeze({ form: 'mossbark_winter', biome: 'mossy_oldgrowth' }),
    summaryZh: '苔皮霜毛冬母猪：霜灰煤褐厚鬃与淡琥珀肋纹，岩泥鼻吻与铁灰偶蹄',
  }),
]);

const P_MAHOGANY = Object.freeze({
  bristleDeep: paint('fur', 0x2b1b13, { variance: 0.05 }),
  bristleMain: paint('fur', 0x4f3021, { variance: 0.05 }),
  bristleLit: paint('fur', 0x6e432c, { variance: 0.05 }),
  russetStripe: paint('fur', 0xa66335, { variance: 0.05 }),
  russetWarm: paint('fur', 0xbd7a48, { variance: 0.04 }),
  grizzleTip: paint('fur', 0x998878, { variance: 0.04 }),
  bellyMud: paint('fur', 0x3b2a22, { variance: 0.05 }),
  earInner: paint('fur', 0xa67465, { variance: 0.04 }),
  snoutPink: paint('plaster', 0xb8766a, { variance: 0.04 }),
  snoutRim: paint('plaster', 0x875148, { variance: 0.04 }),
  nostril: paint('plaster', 0x241413, { variance: 0.02 }),
  tushIvory: paint('glaze', 0xede5cf, { variance: 0.02 }),
  tushBase: paint('glaze', 0xc9bc9f, { variance: 0.03 }),
  hoofWall: paint('ashlar', 0x292320, { variance: 0.04 }),
  hoofSole: paint('ashlar', 0x171312, { variance: 0.03 }),
  hoofRim: paint('ashlar', 0x4d433d, { variance: 0.04 }),
  eyeIris: 0xa3682e,
  eyePupil: 0x140d09,
  eyeGlint: 0xfff1d4,
});

const P_WINTER = Object.freeze({
  ...P_MAHOGANY,
  bristleDeep: paint('fur', 0x262422, { variance: 0.05 }),
  bristleMain: paint('fur', 0x45403b, { variance: 0.05 }),
  bristleLit: paint('fur', 0x696057, { variance: 0.05 }),
  russetStripe: paint('fur', 0x8f6f52, { variance: 0.05 }),
  russetWarm: paint('fur', 0xab8e72, { variance: 0.04 }),
  grizzleTip: paint('fur', 0xb8b2aa, { variance: 0.04 }),
  snoutPink: paint('plaster', 0x99706b, { variance: 0.04 }),
});

const SOW_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.2, 0.2], rz: [-0.1, 0.1], bend: 0.25 }),
  head: jointLimits('head', false, { rx: [-0.32, 0.42], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.56 }),
  tail: jointLimits('tail', false, { rx: [-0.3, 0.35], ry: [-0.52, 0.52], rz: [-0.2, 0.2], bend: 0.62 }),
});

function buildSowProfile() {
  return anatomicalProfile([
    { z: -20, cy: 19.5, rx: 5.5, ryTop: 6.2, ryBot: 5.5, station: ANATOMY_STATIONS.muscular_croup },
    { z: -12, cy: 20.5, rx: 8.8, ryTop: 9.0, ryBot: 8.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -1, cy: 21.0, rx: 9.6, ryTop: 9.6, ryBot: 9.2, station: ANATOMY_STATIONS.tucked_flank },
    { z: 10, cy: 22.2, rx: 10.2, ryTop: 11.4, ryBot: 10.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 18, cy: 22.6, rx: 9.6, ryTop: 11.2, ryBot: 9.6, station: ANATOMY_STATIONS.withers_crest },
    { z: 23, cy: 21.6, rx: 7.4, ryTop: 8.2, ryBot: 7.8, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawTrotterHoof(point, cylinderY, cx, cz, pal) {
  cylinderY(cx, 0, 2, cz + 0.4, 2.55, 2.25, (x, y, z) => (
    y === 0 ? pal.hoofSole(x, y, z) : (z >= cz + 2.3 ? pal.hoofRim(x, y, z) : pal.hoofWall(x, y, z))
  ), 'ashlar');
  // Twin cloven front cleft
  point(cx, 0, cz + 2.8, pal.bristleDeep, 'fur');
  point(cx, 1, cz + 2.7, pal.bristleDeep, 'fur');
  // Rear low suid dewclaws
  point(cx - 1, 3, cz - 1.2, pal.hoofWall, 'ashlar');
  point(cx + 1, 3, cz - 1.2, pal.hoofWall, 'ashlar');
}

function attachSowMotion(handle) {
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
      if (head) head.rotation.x = 0.34 + 0.07 * Math.sin(t * 3.8);
      if (tail) tail.rotation.y = 0.25 * Math.sin(t * 4.2);
    } else if (clip === 'attack' || clip === 'attack_charge') {
      if (head) head.rotation.x = -0.22 * Math.sin(actionT * 5.6);
      if (torso) torso.rotation.x = 0.06 * Math.sin(actionT * 5.6);
    } else if (clip === 'idle' || clip === 'guard') {
      if (head) {
        head.rotation.y = 0.14 * Math.sin(t * 1.0);
        head.rotation.x = 0.04 * Math.sin(t * 2.4);
      }
      if (tail) tail.rotation.y = 0.3 * Math.sin(t * 3.4);
    }
    torso?.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    head?.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    tail?.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    return true;
  };
}

export function buildEmeraldBristlebackWoodlandSowVisual(ctx = {}) {
  const form = ctx.look?.form || 'mahogany_russet';
  const pal = form === 'mossbark_winter' ? P_WINTER : P_MAHOGANY;
  const profile = buildSowProfile();

  return buildWildernessHerdRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: SOW_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachSowMotion,
    sculpt(part) {
      // 1. Stocky barrel-chested wild sow torso with russet flank stripes & grizzled dorsal crest (1 draw: fur)
      part('torso', 'root', [0, 21, 0], [-14, 10, -22], [14, 38, 26], 'fur', ({ loft, rod }) => {
        loft(
          profile,
          -19,
          22,
          (x, y, z, v) => {
            if (v < -0.52) return { color: pal.bellyMud(x, y, z), mat: 'fur' };
            // Warm russet longitudinal flank stripes characteristic of woodland wild swine
            const bandCoord = y + Math.sin(z * 0.14) * 1.1;
            const inStripe = Math.abs(x) >= 4.2 && z >= -16 && z <= 14
              && ((bandCoord >= 22.8 && bandCoord <= 24.4)
                || (bandCoord >= 18.6 && bandCoord <= 20.1)
                || (bandCoord >= 26.8 && bandCoord <= 28.0));
            if (inStripe) return { color: bandCoord > 25 ? pal.russetWarm(x, y, z) : pal.russetStripe(x, y, z), mat: 'fur' };
            const grain = Math.sin(z * 0.65 + y * 0.35);
            if (v > 0.36) return { color: grain > 0.25 ? pal.bristleLit(x, y, z) : pal.bristleMain(x, y, z), mat: 'fur' };
            return { color: grain > -0.1 ? pal.bristleMain(x, y, z) : pal.bristleDeep(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Tall bristled grizzled mahogany dorsal mohawk crest with textured frosted tufts
        rod(
          [
            [0, 32.8, 21.0, 2.4, 3.0, 2.5],
            [0, 34.8, 14.0, 2.2, 3.3, 2.5],
            [0, 33.4, 6.0, 2.0, 2.9, 2.3],
            [0, 31.2, -3.0, 1.85, 2.6, 2.1],
            [0, 28.2, -12.0, 1.6, 2.1, 2.0],
          ],
          (x, y, z, t) => {
            const tuftWave = Math.sin(z * 1.15 + x * 0.6);
            if (tuftWave > 0.35 && t > 0.05 && t < 0.92) return pal.grizzleTip;
            return y >= 34.0 ? pal.bristleLit : pal.bristleDeep;
          },
          'fur',
        );
      });

      // 2. Wedge-shaped boar head, cheek whiskers, upturned rosy snout disc, ivory tushes & hazel eyes (4 draws)
      part('head', 'torso', [0, 22, 20], [-14, 12, 16], [14, 38, 46], 'fur', ({ sweep, ellipsoid, rod, placeSymmetricEyePair }) => {
        // Thick muscular low-slung suid neck joining shoulder hump cleanly
        ellipsoid(0, 23.0, 22.0, 7.2, 7.8, 5.2, (x, y, z) => (
          y >= 28.5 && Math.abs(x) <= 2.2 ? pal.grizzleTip(x, y, z) : pal.bristleMain(x, y, z)
        ), 'fur');

        // Broad wedge cranium with bristled forehead crest
        ellipsoid(0, 23.2, 27.6, 6.2, 6.2, 5.6, (x, y, z) => (
          y >= 27.6 && Math.abs(x) <= 2.2 ? pal.bristleDeep(x, y, z) : pal.bristleMain(x, y, z)
        ), 'fur');

        // Crown bristle tuft matching dorsal crest
        rod(
          [
            [0, 28.4, 22.8, 2.2],
            [0, 29.8, 26.8, 1.9],
            [0, 28.0, 30.2, 1.4],
          ],
          (_x, _y, _z, t) => (t > 0.35 ? pal.grizzleTip : pal.bristleDeep),
          'fur',
        );

        // Tufted bushy cheek whisker ruffs framing lower jaw
        for (const s of [-1, 1]) {
          ellipsoid(s * 6.0, 20.6, 27.4, 2.2, 2.8, 3.0, (x, y, z) => (
            y <= 19.6 ? pal.grizzleTip(x, y, z) : pal.bristleLit(x, y, z)
          ), 'fur');
        }

        // Long sturdy tapered wild-boar snout sloping forward
        sweep(
          [
            { x: 0, y: 22.2, z: 30.6, rx: 4.5, ry: 4.2 },
            { x: 0, y: 21.0, z: 35.6, rx: 3.4, ry: 3.3 },
            { x: 0, y: 20.6, z: 40.0, rx: 2.85, ry: 2.85 },
          ],
          (x, y, z) => ({
            color: y >= 22.8 && Math.abs(x) <= 1.8
              ? pal.bristleDeep(x, y, z)
              : y <= 19.0
                ? pal.bellyMud(x, y, z)
                : pal.bristleMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Sculpted upturned rosy-brown leathery snuffling snout disc (`skin_living`)
        ellipsoid(0, 21.0, 42.2, 2.9, 2.75, 1.75, (x, y, z) => {
          if (z >= 42.9 && Math.abs(x) === 1 && (y === 21 || y === 22)) return pal.nostril(x, y, z);
          if (Math.hypot(x, y - 21.0) >= 2.25) return pal.snoutRim(x, y, z);
          return pal.snoutPink(x, y, z);
        }, 'skin_living');

        // Small curving glossy ivory side-tushes rising neatly from mouth corners (`glaze`, LOD1-safe!)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 2.5, 18.8, 37.8, 1.2],
              [s * 4.5, 20.0, 39.2, 1.1],
              [s * 5.0, 22.8, 39.6, 0.92],
            ],
            (_x, _y, _z, t) => (t < 0.32 ? pal.tushBase : pal.tushIvory),
            'glaze',
          );
        }

        // Alert coarse hairy forward-folded ears flanking crown
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.4, 27.6, 25.4, 1.6],
              [s * 7.2, 30.8, 25.2, 1.75, 1.65, 1.25],
              [s * 8.6, 33.4, 25.8, 1.3, 1.25, 1.05],
            ],
            (_x, _y, z, t) => (t > 0.72 ? pal.bristleDeep : z >= 25.6 ? pal.earInner : pal.bristleLit),
            'fur',
          );
        }

        // Symmetric LOD1-locked alert dark-hazel `eye_cornea` eyes (odd xStart=5, depth=3)
        placeSymmetricEyePair({
          xStart: 5,
          yEven: 24,
          zEven: 28,
          width: 2,
          height: 2,
          depth: 3,
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_cornea',
        });
      });

      // 3. Compact curled suid tail with coarse dark bristle brush tip (1 draw: fur)
      part('tail', 'torso', [0, 21, -18], [-6, 14, -30], [6, 30, -16], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0, 21.4, -18.5, 1.65],
            [0.8, 24.4, -22.2, 1.45],
            [1.4, 26.8, -24.2, 1.35],
            [0, 26.0, -25.6, 1.35],
            [-0.8, 23.2, -25.2, 1.3],
          ],
          (_x, _y, _z, t) => (t > 0.65 ? pal.bristleDeep : pal.bristleMain),
          'fur',
        );
        ellipsoid(-0.8, 21.4, -25.2, 1.7, 2.0, 1.6, pal.bristleDeep, 'fur');
      });

      // 4-7. Short sturdy forest-rooter legs with cloven trotter hooves & dewclaws (2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 15], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * (front ? 6.8 : 6.4);
          part(`leg_${tag}`, 'torso', [xHip, 19, zBase], [xHip - 5, 0, zBase - 6], [xHip + 5, 28, zBase + 6], 'fur', ({ limb, point, cylinderY }) => {
            limb(
              [
                { x: xHip, y: 22.0, z: zBase, rxLat: front ? 4.2 : 4.5, rxMed: 3.4, rFront: front ? 4.2 : 4.6, rBack: front ? 4.4 : 4.8 },
                { x: xHip, y: 13.5, z: zBase + (front ? 0.4 : -2.2), rxLat: 2.7, rxMed: 2.4, rFront: 2.8, rBack: 3.0 },
                { x: xHip, y: 7.0, z: zBase + (front ? 0.1 : -1.0), rxLat: 2.05, rxMed: 1.9, rFront: 2.15, rBack: 2.15 },
                { x: xHip, y: 3.2, z: zBase + 0.3, rxLat: 2.1, rxMed: 1.95, rFront: 2.2, rBack: 2.1 },
              ],
              (x, y, z) => ({
                color: y <= 9.0
                  ? pal.bristleDeep(x, y, z)
                  : y >= 15.0
                    ? pal.bristleMain(x, y, z)
                    : pal.bellyMud(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawTrotterHoof(point, cylinderY, xHip, zBase, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildWildernessHerdEntry({
  id: ASSET_ID,
  name: '翠林赤鬃野母猪',
  nameEn: 'Emerald Bristleback Woodland Sow',
  lore: '穿梭于低语密林腐叶间的敦实野母猪。深褐粗硬背鬣泛着霜灰尖梢，胁侧点缀暖赭纵纹，粉褐拱鼻与弯白小獠牙随时在林间掘觅橡果根茎。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['whispering_forest', 'mossy_oldgrowth'],
  tier: 2,
  rigCategory: 'quadruped',
  sizeTier: 'medium_woodland_suid',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.322, y: 0, z: -0.98 }),
    max: Object.freeze({ x: 0.322, y: 1.092, z: 0.98 }),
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
      tag: 'bristleback_sow_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.32, y: 0, z: -0.98 }),
        max: Object.freeze({ x: 0.32, y: 1.09, z: 0.98 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'creature', 'boar', 'sow', 'suid', 'forest', 'prey', 'herd', BIOME_ID],
  combatStats: {
    level: 2,
    maxHp: 36,
    ac: 12,
    speed: 15.5,
    abilities: { STR: 14, DEX: 11, CON: 15, INT: 2, WIS: 12, CHA: 6 },
    actions: ['tusk_gore', 'rooting_charge'],
    xpReward: 130,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.08, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'back', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.36, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2b1b13', eyelidHex: '#4f3021' },
    mouth: { bone: 'head', lipHex: '#875148', backingHex: '#241413' },
    overlays: { eyeGlow01: 0.06, eyeGlowHex: '#8a5928' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'skin_living', fixed: 'glaze' },
  buildVisual: buildEmeraldBristlebackWoodlandSowVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
