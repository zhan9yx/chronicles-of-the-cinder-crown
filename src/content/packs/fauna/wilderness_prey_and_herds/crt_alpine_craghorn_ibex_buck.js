/**
 * @file src/content/packs/fauna/wilderness_prey_and_herds/crt_alpine_craghorn_ibex_buck.js
 * Alpine Craghorn Ibex Buck (`crt_alpine_craghorn_ibex_buck`).
 * Biome: `alpine_snowpeak` (vs = 0.030m).
 *
 * Sure-footed highland mountain ibex buck (`quadruped`, 7 bones, 14 drawCalls):
 * - Sturdy compact alpine caprid build draped in dense weathered slate-gray
 *   wool (`fur`) marked with a dark charcoal-umber dorsal spine stripe, cream
 *   belly trim, and dark lower leg socks.
 * - Hero sweeping ridged scimitar-curved horns (`ashlar`) arcing high and cleanly
 *   back over the shoulders with rhythmic annulated growth ridges.
 * - Angular highland goatee chin beard (`fur`), alert narrow mountain ears,
 *   dark velvety muzzle (`eyelid_skin`), and golden horizontal-pupil
 *   mountain-goat `eye_cornea` eyes surviving LOD1 symmetrically.
 * - Sturdy cloven rock-gripping slate hooves (`ashlar`) grounded flat at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildWildernessHerdEntry,
  buildWildernessHerdRig,
} from './wildernessHerdsRigKit.js';

export const ASSET_ID = 'crt_alpine_craghorn_ibex_buck';
export const BIOME_ID = 'alpine_snowpeak';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'ashlar', 'eyelid_skin', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'caprid_alpine_climber',
  archetype: 'surefooted_ungulate',
  intelligenceTier: 'Instinct',
  dignityTier: 'AlpineCraghornBuck',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Horizontal',
  nocturnalDilate: false,
  nightGlow: 0.1,
  moodTint: Object.freeze([0.92, 0.72, 0.16]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.165, 0.12, 0.18]),
      max: Object.freeze([-0.105, 0.18, 0.27]),
    }),
    center: Object.freeze([-0.135, 0.15, 0.225]),
    facing: Object.freeze([-0.88, 0, 0.47]),
    voxelSize: VS,
    pupilShape: 'Horizontal',
    irisHex: '#e6b82e',
    eyelidHex: '#252629',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.105, 0.12, 0.18]),
      max: Object.freeze([0.165, 0.18, 0.27]),
    }),
    center: Object.freeze([0.135, 0.15, 0.225]),
    facing: Object.freeze([0.88, 0, 0.47]),
    voxelSize: VS,
    pupilShape: 'Horizontal',
    irisHex: '#e6b82e',
    eyelidHex: '#252629',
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
  attackStyle: 'horn_butt',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.02,
  lateral: 0.012,
  counter: 0.024,
  tailLag: 0.55,
  crestLag: 0.18,
  breathHz: 0.36,
  breath: 0.01,
  curiosity: 0.34,
  windup: 0.44,
  strike: 0.2,
  recovery: 0.46,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'ibex_crag_slate_summer',
    look: Object.freeze({ form: 'crag_slate', biome: BIOME_ID }),
    summaryZh: '岩角苍灰雄羱羊：厚实岩灰绒毛与乌褐背线，双弯环脊弯刀巨角配山羊须',
  }),
  Object.freeze({
    id: 'ibex_frostpeak_silver_winter',
    look: Object.freeze({ form: 'frost_silver', biome: 'granite_scree_ridge' }),
    summaryZh: '霜峰银绒雄羱羊：冰霜浅银冬披配铁灰前胸，骨白苍角与金黄横瞳',
  }),
]);

const P_SLATE = Object.freeze({
  woolLit: paint('fur', 0x9ca1a6, { variance: 0.05 }),
  woolMain: paint('fur', 0x7b8087, { variance: 0.05 }),
  woolShade: paint('fur', 0x565a61, { variance: 0.05 }),
  stripeDark: paint('fur', 0x2c2928, { variance: 0.04 }),
  beardDark: paint('fur', 0x242120, { variance: 0.04 }),
  bellyCream: paint('fur', 0xd6d2c9, { variance: 0.04 }),
  earInner: paint('fur', 0xbab4ad, { variance: 0.03 }),
  muzzleSkin: paint('plaster', 0x33302f, { variance: 0.03 }),
  nostril: paint('plaster', 0x171515, { variance: 0.02 }),
  hornBase: paint('ashlar', 0x4b443b, { variance: 0.04 }),
  hornRidge: paint('ashlar', 0x2e2924, { variance: 0.03 }),
  hornMain: paint('ashlar', 0x756a5a, { variance: 0.04 }),
  hornTip: paint('ashlar', 0xa69984, { variance: 0.04 }),
  hoofWall: paint('ashlar', 0x2c2e33, { variance: 0.04 }),
  hoofSole: paint('ashlar', 0x1a1b1f, { variance: 0.03 }),
  hoofRim: paint('ashlar', 0x595e66, { variance: 0.04 }),
  eyeIris: 0xdfa61d,
  eyePupil: 0x16100a,
  eyeGlint: 0xfff8dc,
});

const P_SILVER = Object.freeze({
  ...P_SLATE,
  woolLit: paint('fur', 0xd2d5d9, { variance: 0.04 }),
  woolMain: paint('fur', 0xb0b5bd, { variance: 0.05 }),
  woolShade: paint('fur', 0x707782, { variance: 0.05 }),
  stripeDark: paint('fur', 0x383a40, { variance: 0.04 }),
  hornMain: paint('ashlar', 0xa89f90, { variance: 0.04 }),
  hornTip: paint('ashlar', 0xc9c0b2, { variance: 0.03 }),
});

const IBEX_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.15, 0.15], ry: [-0.2, 0.2], rz: [-0.1, 0.1], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.48], ry: [-0.4, 0.4], rz: [-0.18, 0.18], bend: 0.62 }),
  tail: jointLimits('tail', false, { rx: [-0.3, 0.36], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.52 }),
});

function buildIbexProfile() {
  return anatomicalProfile([
    { z: -19, cy: 26.5, rx: 4.8, ryTop: 5.5, ryBot: 4.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -11, cy: 27.0, rx: 7.4, ryTop: 7.8, ryBot: 7.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -1, cy: 26.4, rx: 7.0, ryTop: 7.4, ryBot: 6.6, station: ANATOMY_STATIONS.tucked_flank },
    { z: 9, cy: 27.2, rx: 7.8, ryTop: 8.6, ryBot: 8.2, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 28.0, rx: 7.4, ryTop: 9.2, ryBot: 7.8, station: ANATOMY_STATIONS.withers_crest },
    { z: 21, cy: 27.0, rx: 5.6, ryTop: 6.2, ryBot: 6.2, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawClovenSlateHoof(point, cylinderY, cx, cz, pal) {
  cylinderY(cx, 0, 2, cz + 0.4, 2.5, 2.25, (x, y, z) => (
    y === 0 ? pal.hoofSole(x, y, z) : (z >= cz + 2.2 ? pal.hoofRim(x, y, z) : pal.hoofWall(x, y, z))
  ), 'ashlar');
  // Crisp cloven toe cleft
  point(cx, 0, cz + 2.7, pal.beardDark, 'fur');
  point(cx, 1, cz + 2.6, pal.beardDark, 'fur');
  point(cx, 2, cz + 2.5, pal.stripeDark, 'fur');
  // Small rear dewclaw spur for cliff grip
  point(cx, 3, cz - 1.7, pal.hoofWall, 'ashlar');
}

function attachIbexMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const head = handle.joints.head;
    const torso = handle.joints.torso;
    const tail = handle.joints.tail;
    if (clip === 'graze') {
      if (torso) torso.rotation.x = 0;
      if (head) head.rotation.x = 0.4 + 0.04 * Math.sin(t * 2.0);
    } else if (clip === 'attack' || clip === 'attack_charge') {
      if (head) head.rotation.x = 0.28 * Math.sin(actionT * 5.2);
      if (torso) torso.rotation.x = 0.1 * Math.sin(actionT * 5.2);
    } else if (clip === 'idle' || clip === 'guard') {
      if (head) head.rotation.y = 0.12 * Math.sin(t * 0.85);
      if (tail) tail.rotation.y = 0.18 * Math.sin(t * 2.2);
    }
    torso?.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    head?.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    tail?.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    return true;
  };
}

export function buildAlpineCraghornIbexBuckVisual(ctx = {}) {
  const form = ctx.look?.form || 'crag_slate';
  const pal = form === 'frost_silver' ? P_SILVER : P_SLATE;
  const profile = buildIbexProfile();

  return buildWildernessHerdRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: IBEX_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachIbexMotion,
    sculpt(part) {
      // 1. Sturdy slate-gray wool ibex torso with crisp dark dorsal stripe & chest apron (1 draw: fur)
      part('torso', 'root', [0, 27, 0], [-12, 16, -22], [12, 40, 24], 'fur', ({ loft }) => {
        loft(
          profile,
          -18,
          20,
          (x, y, z, v) => {
            // Continuous dark dorsal stripe along backbone
            if (v >= 0.72 && Math.abs(x) <= 1.55) {
              return { color: pal.stripeDark(x, y, z), mat: 'fur' };
            }
            // Dark highland chest bib and wavy organic lower flank band
            if (z >= 14 && y <= 27.5 && Math.abs(x) <= 5.5) {
              return { color: pal.stripeDark(x, y, z), mat: 'fur' };
            }
            const flankWave = Math.sin(z * 0.32 + x * 0.15) * 0.08;
            if (v < -0.58 + flankWave) return { color: pal.bellyCream(x, y, z), mat: 'fur' };
            if (v < -0.24 + flankWave) return { color: pal.stripeDark(x, y, z), mat: 'fur' };
            const tuft = Math.sin(z * 0.48 + x * 0.35);
            if (v > 0.32) return { color: tuft > 0.25 ? pal.woolLit(x, y, z) : pal.woolMain(x, y, z), mat: 'fur' };
            return { color: tuft > -0.1 ? pal.woolMain(x, y, z) : pal.woolShade(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );
      });

      // 2. Strong highland neck, angular goat skull, goatee beard, ridged scimitar horns & golden eyes (4 draws)
      part('head', 'torso', [0, 31, 16], [-18, 22, -16], [18, 66, 40], 'fur', ({ sweep, ellipsoid, rod, placeSymmetricEyePair }) => {
        // Thick muscular upright mountain-goat neck with dark nape mane
        sweep(
          [
            { x: 0, y: 29.5, z: 16.0, rx: 5.2, ry: 5.6 },
            { x: 0, y: 35.8, z: 19.2, rx: 4.5, ry: 5.0 },
            { x: 0, y: 41.0, z: 21.6, rx: 3.9, ry: 4.2 },
          ],
          (x, y, z) => ({
            color: Math.abs(x) <= 1.5 && z <= 19.5
              ? pal.stripeDark(x, y, z)
              : z >= 20.5 && y <= 35.0
                ? pal.woolShade(x, y, z)
                : pal.woolMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Sturdy highland caprid cranium with wider orbital brow & dark crown crest
        ellipsoid(0, 42.2, 23.8, 4.75, 4.25, 4.9, (x, y, z) => (
          y >= 44.6 && Math.abs(x) <= 2.4
            ? pal.stripeDark(x, y, z)
            : y <= 39.8
              ? pal.woolShade(x, y, z)
              : pal.woolMain(x, y, z)
        ), 'fur');

        // Tapered muzzle bridge angled firmly forward-down
        sweep(
          [
            { x: 0, y: 40.6, z: 26.2, rx: 3.0, ry: 3.0 },
            { x: 0, y: 38.6, z: 30.0, rx: 2.35, ry: 2.35 },
            { x: 0, y: 37.2, z: 33.0, rx: 1.95, ry: 1.85 },
          ],
          (x, y, z) => ({
            color: Math.abs(x) <= 1.1 && y >= 39.4 ? pal.stripeDark(x, y, z) : pal.woolLit(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Dark leathery caprid muzzle & nostrils (`eyelid_skin`)
        ellipsoid(0, 36.8, 34.0, 2.05, 1.8, 1.55, (x, y, z) => (
          z >= 34.8 && Math.abs(x) === 1 && y >= 36.8 ? pal.nostril(x, y, z) : pal.muzzleSkin(x, y, z)
        ), 'eyelid_skin');

        // Classic short tufted ibex goatee chin beard hanging beneath lower jaw
        rod(
          [
            [0, 36.2, 31.8, 1.85],
            [0, 32.8, 31.4, 1.7],
            [0, 29.6, 30.4, 1.35],
            [0, 27.6, 29.4, 1.0],
          ],
          (_x, _y, _z, t) => (t > 0.65 ? pal.beardDark : pal.stripeDark),
          'fur',
        );

        // Narrow alert goat ears sticking out beneath horn bases
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 3.4, 43.2, 22.0, 1.35],
              [s * 6.4, 44.0, 21.6, 1.3, 1.15, 1.05],
              [s * 8.6, 44.8, 21.4, 1.05, 0.95, 0.9],
            ],
            (_x, _y, z, t) => (t > 0.7 ? pal.stripeDark : z >= 21.6 ? pal.earInner : pal.woolShade),
            'fur',
          );
        }

        // Hero sweeping ridged scimitar-curved alpine ibex horns (`ashlar`, thick annuli for LOD1!)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 2.1, 45.2, 23.0, 2.35],
              [s * 3.8, 52.0, 20.6, 2.18],
              [s * 6.6, 58.6, 14.0, 1.98],
              [s * 9.8, 61.6, 4.6, 1.8],
              [s * 12.2, 58.8, -4.8, 1.62],
              [s * 13.6, 51.8, -10.8, 1.44],
              [s * 13.8, 45.4, -12.6, 1.28],
            ],
            (x, y, z, t) => {
              // Crisp rhythmic keratin growth rings along the horn arc
              const ringWave = Math.sin(t * 36.0 + (z * 0.25 - y * 0.2));
              if (t > 0.84) return pal.hornTip(x, y, z);
              if (ringWave > 0.45 && t > 0.08) return pal.hornRidge(x, y, z);
              if (t < 0.22) return pal.hornBase(x, y, z);
              return pal.hornMain(x, y, z);
            },
            'ashlar',
          );
        }

        // Golden horizontal-pupil mountain-goat eyes (odd xStart=3, depth=3, width=3 for horizontal bar!)
        placeSymmetricEyePair({
          xStart: 3,
          yEven: 42,
          zEven: 24,
          width: 3,
          height: 2,
          depth: 3,
          horizontalPupil: true,
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_cornea',
        });
      });

      // 3. Short dark upright caprid tail with pale underside (1 draw: fur)
      part('tail', 'torso', [0, 28, -17], [-6, 24, -26], [6, 36, -14], 'fur', ({ rod }) => {
        rod(
          [
            [0, 28.0, -17.5, 2.0],
            [0, 31.2, -20.6, 1.8],
            [0, 33.4, -22.2, 1.35],
          ],
          (_x, _y, z) => (z <= -20.5 ? pal.bellyCream : pal.stripeDark),
          'fur',
        );
      });

      // 4-7. Sturdy cliff-gripping ibex legs with dark socks, pale knee bands & cloven slate hooves (2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 14], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * (front ? 5.6 : 5.4);
          part(`leg_${tag}`, 'torso', [xHip, 25, zBase], [xHip - 5, 0, zBase - 6], [xHip + 5, 34, zBase + 6], 'fur', ({ limb, point, cylinderY }) => {
            limb(
              [
                { x: xHip, y: 28.0, z: zBase, rxLat: front ? 3.8 : 4.2, rxMed: 3.2, rFront: front ? 3.8 : 4.4, rBack: front ? 4.0 : 4.6 },
                { x: xHip, y: 18.0, z: zBase + (front ? 0.4 : -2.6), rxLat: 2.55, rxMed: 2.3, rFront: 2.7, rBack: 2.9 },
                { x: xHip, y: 9.5, z: zBase + (front ? 0.1 : -1.2), rxLat: 2.0, rxMed: 1.9, rFront: 2.1, rBack: 2.1 },
                { x: xHip, y: 3.5, z: zBase + 0.3, rxLat: 2.1, rxMed: 1.95, rFront: 2.2, rBack: 2.05 },
              ],
              (x, y, z) => ({
                color: y >= 15.5 && y <= 18.5 && z >= zBase + 1.4
                  ? pal.bellyCream(x, y, z)
                  : y <= 15.0 && z >= zBase - 0.5
                    ? pal.stripeDark(x, y, z)
                    : y >= 18.5
                      ? pal.woolMain(x, y, z)
                      : pal.woolShade(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawClovenSlateHoof(point, cylinderY, xHip, zBase, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildWildernessHerdEntry({
  id: ASSET_ID,
  name: '岩角苍灰雄羱羊',
  nameEn: 'Alpine Craghorn Ibex Buck',
  lore: '游走于雪线绝壁的矫健雄羱羊。粗密岩灰绒毛缀有乌黑背线与短须，一对环脊累累的弯刀巨角凌空回弧，金黄横瞳冷静丈量万仞石崖。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['alpine_snowpeak', 'granite_scree_ridge'],
  tier: 2,
  rigCategory: 'quadruped',
  sizeTier: 'medium_alpine_caprid',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.465, y: 0, z: -0.885 }),
    max: Object.freeze({ x: 0.465, y: 1.92, z: 0.885 }),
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
      tag: 'alpine_ibex_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.46, y: 0, z: -0.88 }),
        max: Object.freeze({ x: 0.46, y: 1.92, z: 0.88 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'creature', 'ibex', 'goat', 'alpine', 'herbivore', 'prey', 'herd', BIOME_ID],
  combatStats: {
    level: 2,
    maxHp: 38,
    ac: 13,
    speed: 15.0,
    abilities: { STR: 14, DEX: 14, CON: 14, INT: 2, WIS: 13, CHA: 8 },
    actions: ['horn_butt', 'crag_leap'],
    xpReward: 150,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.36, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'horns', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.72, z: -0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#242120', eyelidHex: '#33302f' },
    mouth: { bone: 'head', lipHex: '#33302f', backingHex: '#171515' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#e6b82e' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'ashlar', fixed: 'eyelid_skin' },
  buildVisual: buildAlpineCraghornIbexBuckVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
