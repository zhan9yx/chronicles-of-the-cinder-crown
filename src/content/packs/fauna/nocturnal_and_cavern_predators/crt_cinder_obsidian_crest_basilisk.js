/**
 * @file src/content/packs/fauna/nocturnal_and_cavern_predators/crt_cinder_obsidian_crest_basilisk.js
 * Cinder Obsidian Crest Basilisk (`crt_cinder_obsidian_crest_basilisk`).
 * Biome: `cinder_charred_thicket` (vs = 0.032m).
 *
 * Low-slung armored volcanic basilisk lizard (`quadruped`, 7 bones, 13 drawCalls,
 * strictly zero static fluids!):
 * - Broad low-slung obsidian-black plated body (`scale`) armored with jagged basalt
 *   dorsal keel osteoderms (`ashlar`) and scorched bronze flank studs (`brass`).
 * - Menacing horned reptilian skull centered on `HC = -0.5`, framed by a wide flaring
 *   crimson-and-amber crested neck frill with radiating obsidian bone struts, jagged
 *   jaw fangs (`glaze`), and piercing glowing molten-gold eyes (`emissive_rune`).
 * - Long sweeping armored spiked whip-tail (`scale` + `ashlar`) carrying dorsal
 *   volcanic spikes and twin heavy tail-tip barbs.
 * - Splayed muscular reptilian limbs ending in wide clawed volcanic digging feet
 *   grounded solidly at `y = 0..2`.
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

export const ASSET_ID = 'crt_cinder_obsidian_crest_basilisk';
export const BIOME_ID = 'cinder_charred_thicket';
export const POLITY_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'ashlar', 'glaze', 'brass', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'squamata_volcanic_basilisk',
  archetype: 'frilled_obsidian_basilisk',
  intelligenceTier: 'Instinct',
  dignityTier: 'CinderApexReptile',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.94,
  moodTint: Object.freeze([1.0, 0.72, 0.16]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.224, 0.096, 0.256]),
      max: Object.freeze([-0.16, 0.16, 0.384]),
    }),
    center: Object.freeze([-0.192, 0.128, 0.32]),
    facing: Object.freeze([-0.32, 0.08, 0.94]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffbf26',
    eyelidHex: '#261a1f',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.16, 0.096, 0.256]),
      max: Object.freeze([0.224, 0.16, 0.384]),
    }),
    center: Object.freeze([0.192, 0.128, 0.32]),
    facing: Object.freeze([0.32, 0.08, 0.94]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffbf26',
    eyelidHex: '#261a1f',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'heavy',
  bendSign: -1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.25,
  sway: 0.036,
  lateral: 0.028,
  counter: 0.048,
  tailLag: 0.78,
  crestLag: 0.26,
  breathHz: 0.34,
  breath: 0.011,
  curiosity: 0.24,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.42,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'basilisk_obsidian_crimson',
    look: Object.freeze({ form: 'obsidian_crimson', biome: BIOME_ID }),
    summaryZh: '曜鳞赤冠烬蜥蜴：黑曜重甲脊板、猩红琥珀扇领、焦铜肩刺与熔金凶瞳',
  }),
  Object.freeze({
    id: 'basilisk_charred_ash_amber',
    look: Object.freeze({ form: 'charred_ash_amber', biome: 'volcanic_cinder_badlands' }),
    summaryZh: '灰烬硫冠岩蜥蜴：炭灰玄武背甲、锈橙硫金颈冠、赤铜鳞棘与白金炽眸',
  }),
]);

const P_CRIMSON = Object.freeze({
  scaleDark: paint('ashlar', 0x15121a, { variance: 0.05 }),
  scaleMain: paint('ashlar', 0x26202e, { variance: 0.05 }),
  scaleLit: paint('ashlar', 0x3f3445, { variance: 0.05 }),
  bellyPlate: paint('ashlar', 0x45352e, { variance: 0.04 }),
  spineRock: paint('ashlar', 0x2d2830, { variance: 0.05 }),
  spineTip: paint('ashlar', 0xb83820, { variance: 0.05 }),
  frillBase: paint('ashlar', 0x7d1919, { variance: 0.05 }),
  frillMid: paint('ashlar', 0xd1361b, { variance: 0.05 }),
  frillAmber: paint('ashlar', 0xf29624, { variance: 0.05 }),
  frillStrut: paint('ashlar', 0x1b161f, { variance: 0.04 }),
  brassDark: paint('metal', 0x6b451f, { variance: 0.04 }),
  brassLit: paint('metal', 0xc98b34, { variance: 0.04 }),
  fangIvory: paint('glaze', 0xebe0c9, { variance: 0.02 }),
  fangRoot: paint('glaze', 0x9c8266, { variance: 0.03 }),
  eyeIris: 0xffbf26,
  eyeCore: 0xfff5ad,
  pupilDark: 0x241004,
});

const P_ASH = Object.freeze({
  ...P_CRIMSON,
  scaleDark: paint('ashlar', 0x1e2026, { variance: 0.05 }),
  scaleMain: paint('ashlar', 0x343842, { variance: 0.05 }),
  scaleLit: paint('ashlar', 0x525663, { variance: 0.05 }),
  spineTip: paint('ashlar', 0xd4761e, { variance: 0.05 }),
  frillBase: paint('ashlar', 0x873b14, { variance: 0.05 }),
  frillMid: paint('ashlar', 0xcf691b, { variance: 0.05 }),
  frillAmber: paint('ashlar', 0xf0c23a, { variance: 0.05 }),
  eyeIris: 0xffe066,
});

const BASILISK_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.2], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.68 }),
  tail: jointLimits('tail', false, { rx: [-0.28, 0.32], ry: [-0.56, 0.56], rz: [-0.22, 0.22], bend: 0.68 }),
});

function buildBasiliskProfile() {
  // Low-slung broad muscular armored lizard torso (y centered around 14..18!)
  return anatomicalProfile([
    { z: -20, cy: 13.5, rx: 5.8, ryTop: 4.8, ryBot: 4.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -12, cy: 15.2, rx: 8.6, ryTop: 6.4, ryBot: 5.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -1, cy: 14.8, rx: 9.2, ryTop: 6.2, ryBot: 4.8, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 10, cy: 16.0, rx: 8.8, ryTop: 6.6, ryBot: 5.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 19, cy: 18.0, rx: 6.4, ryTop: 5.6, ryBot: 4.8, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function attachBasiliskMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run' || clip === 'attack_charge';
    const spd = clip === 'run' || clip === 'attack_charge' ? 5.8 : 3.2;
    const breath = Math.sin(t * 2.0);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;

      if (name === 'torso') {
        if (isMove) {
          r.y = 0.1 * Math.sin(t * spd);
          p.y += VS * 0.55 * Math.abs(Math.sin(t * spd));
        } else if (clip === 'attack' || clip === 'special') {
          r.y = -0.18 * Math.sin(actionT * 5.6);
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.9));
          r.z = 0.5 * e;
          p.y -= VS * 7 * e;
        } else {
          r.x = 0.015 * breath;
        }
      } else if (name === 'head') {
        if (clip === 'attack' || clip === 'special') r.x = -0.18 + 0.14 * Math.sin(actionT * 6.0);
        else { r.y = 0.18 * Math.sin(t * 1.15); r.x = -0.025 * breath; }
      } else if (name === 'tail') {
        if (clip === 'attack' || clip === 'special') r.y = 0.48 * Math.sin(actionT * 5.6);
        else r.y = (isMove ? 0.28 : 0.14) * Math.sin(t * (isMove ? spd : 1.5) - 1.1);
      } else if (name.startsWith('leg_')) {
        if (isMove) {
          const ph = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
          r.x = (clip === 'run' ? 0.38 : 0.24) * Math.sin(t * spd + ph);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildCinderObsidianCrestBasiliskVisual(ctx = {}) {
  const form = ctx.look?.form || 'obsidian_crimson';
  const pal = form === 'charred_ash_amber' ? P_ASH : P_CRIMSON;
  const profile = buildBasiliskProfile();
  const HC = -0.5;

  return buildPredatorRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: BASILISK_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachBasiliskMotion,
    sculpt(part) {
      // 1. Low-slung obsidian-black plated basilisk body + jagged basalt dorsal crest + bronze flank osteoderms (3 draws: scale, ashlar, brass)
      part('torso', 'root', [0, 15, 0], [-14, 7, -24], [14, 34, 24], 'scale', ({ loft, rod, box }) => {
        loft(
          profile,
          -20,
          19,
          (x, y, z, v) => {
            if (v < -0.45) return { color: pal.bellyPlate(x, y, z), mat: 'scale' };
            // Stepped dark obsidian armor plate rows
            const plateRow = Math.floor((z + 24) / 4.5) % 2 === 0;
            if (v > 0.56) return { color: plateRow ? pal.scaleDark(x, y, z) : pal.scaleMain(x, y, z), mat: 'scale' };
            return { color: plateRow ? pal.scaleLit(x, y, z) : pal.scaleMain(x, y, z), mat: 'scale' };
          },
          { capStart: true, capEnd: true },
        );

        // Tall jagged volcanic obsidian-and-ember dorsal ridge plates along spine (`ashlar`)
        const spinePts = [
          { z: 14, y: 22.0, h: 7.4 },
          { z: 7, y: 21.6, h: 8.6 },
          { z: 0, y: 20.6, h: 7.8 },
          { z: -7, y: 21.2, h: 7.2 },
          { z: -14, y: 20.0, h: 6.0 },
        ];
        for (const sp of spinePts) {
          rod(
            [
              [0, sp.y - 2.0, sp.z + 1.8, 2.2],
              [0, sp.y + sp.h * 0.55, sp.z - 0.8, 1.7],
              [0, sp.y + sp.h, sp.z - 3.2, 1.15],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.spineTip : pal.spineRock),
            'ashlar',
          );
          // Bronze osteoderm shoulder/spine collar stud (`brass`)
          box(-2, Math.round(sp.y - 1.5), sp.z - 1, 2, Math.round(sp.y), sp.z + 1, pal.brassLit, 'brass');
        }

        // Lateral rows of scorched-bronze armor studs across both muscular flanks (`brass`)
        for (const s of [-1, 1]) {
          for (const [z, y, rx] of [[12, 17, 8.6], [4, 16, 9.2], [-4, 15.8, 8.9], [-12, 16, 8.4]]) {
            box(
              Math.round(s * (rx - 0.5)),
              y,
              z - 1,
              Math.round(s * (rx + 0.8)),
              y + 1,
              z + 1,
              (_x, _yy, zz) => (zz === z ? pal.brassLit : pal.brassDark),
              'brass',
            );
          }
        }
      });

      // 2. Horned obsidian skull centered on HC = -0.5 + wide flaring crimson-and-amber crested neck frill + jagged fangs + molten-gold eyes (4 draws)
      part('head', 'torso', [0, 19, 17], [-22, 8, 10], [22, 44, 38], 'scale', ({ sweep, ellipsoid, rod, point, placeSymmetricEyePair }) => {
        sweep(
          [
            { x: HC, y: 18.0, z: 16.5, rx: 6.2, ry: 5.4 },
            { x: HC, y: 20.4, z: 20.0, rx: 5.8, ry: 5.2 },
            { x: HC, y: 22.0, z: 23.0, rx: 6.0, ry: 5.2 },
          ],
          (x, y, z) => ({ color: y < 18.5 ? pal.bellyPlate(x, y, z) : pal.scaleMain(x, y, z), mat: 'scale' }),
          { capStart: true, capEnd: true },
        );

        // Wide dramatic flaring crimson-and-amber crested neck frill (broad rounded scalloped fan behind skull!)
        const fanCX = HC;
        const fanCY = 22.0;
        const fanZ = 19.6;
        for (let i = 0; i <= 56; i += 1) {
          const u = i / 56;
          const ang = -0.1 * Math.PI + u * (1.2 * Math.PI);
          const sc = 0.9 + 0.14 * Math.sin(u * Math.PI * 5);
          const radX = 18.0 * sc;
          const radY = 14.8 * sc;
          const tipX = fanCX + Math.cos(ang) * radX;
          const tipY = fanCY + Math.sin(ang) * radY;
          const isStrut = i === 0 || i === 14 || i === 28 || i === 42 || i === 56;
          const steps = 32;
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            const ix = Math.round(fanCX + (tipX - fanCX) * t);
            const iy = Math.round(fanCY + (tipY - fanCY) * t);
            const iz = Math.round(fanZ - t * 3.0);
            const col = isStrut
              ? (t > 0.72 ? pal.brassLit : pal.frillStrut)
              : t > 0.72
                ? pal.frillAmber
                : t > 0.36
                  ? pal.frillMid
                  : pal.frillBase;
            const mat = isStrut && t > 0.72 ? 'brass' : 'scale';
            point(ix, iy, iz, col, mat);
            point(ix, iy, iz - 1, isStrut ? pal.frillStrut : (t > 0.6 ? pal.frillAmber : pal.frillBase), 'scale');
            point(ix, iy - 1, iz, isStrut ? pal.frillStrut : (t > 0.55 ? pal.frillMid : pal.frillBase), 'scale');
            point(ix + (ix >= fanCX ? -1 : 1), iy, iz, col, 'scale');
          }
          if (isStrut) {
            rod(
              [
                [fanCX + Math.cos(ang) * 5.2, fanCY + Math.sin(ang) * 4.8, fanZ - 0.5, 1.55],
                [tipX, tipY, fanZ - 3.0, 1.25],
                [tipX + Math.cos(ang) * 2.0, tipY + Math.sin(ang) * 2.0, fanZ - 4.0, 1.05],
              ],
              (_x, _y, _z, t) => (t > 0.66 ? pal.brassLit : pal.frillStrut),
              'brass',
            );
          }
        }

        // Broad angular armored reptilian skull & jagged snout
        ellipsoid(HC, 22.8, 25.0, 6.4, 4.8, 5.8, (x, y, z) => (
          y >= 26.0 ? pal.scaleDark(x, y, z) : y <= 19.6 ? pal.bellyPlate(x, y, z) : pal.scaleMain(x, y, z)
        ), 'scale');
        // Swept-back curved brow horns framing head
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 4.4, 26.0, 25.2, 1.6],
              [HC + s * 6.4, 28.6, 22.0, 1.3],
              [HC + s * 7.2, 30.8, 19.2, 1.0],
            ],
            (_x, _y, _z, t) => (t > 0.5 ? pal.brassLit : pal.scaleDark),
            'brass',
          );
        }

        // Long fierce crocodile-like volcanic upper snout + snarling gaping lower jaw
        ellipsoid(HC, 21.4, 30.8, 4.4, 2.5, 4.8, pal.scaleMain, 'scale');
        ellipsoid(HC, 22.6, 34.4, 2.2, 1.2, 1.6, pal.scaleDark, 'scale');
        ellipsoid(HC, 17.6, 29.8, 3.8, 1.6, 4.6, (x, y, z) => (
          y >= 18.2 ? pal.frillBase(x, y, z) : pal.bellyPlate(x, y, z)
        ), 'scale');

        // Jagged interlocking upper and lower ivory-obsidian jaw fangs (`glaze`)
        for (const s of [-1, 1]) {
          for (const [zf, len] of [[33.4, 2.8], [30.2, 2.4], [27.4, 1.9]]) {
            rod(
              [
                [HC + s * 3.1, 20.6, zf, 1.05],
                [HC + s * 3.1, 20.6 - len, zf + 0.3, 0.85],
              ],
              (_x, _y, _z, t) => (t > 0.45 ? pal.fangIvory : pal.fangRoot),
              'glaze',
            );
          }
          rod(
            [
              [HC + s * 2.6, 18.4, 32.0, 0.95],
              [HC + s * 2.6, 20.6, 32.2, 0.82],
            ],
            pal.fangIvory,
            'glaze',
          );
        }

        // Bilateral glowing molten-gold gaze (`emissive_rune`, socketed flush inside brow armor!)
        placeSymmetricEyePair({
          xEven: 4,
          yEven: 22,
          zEven: 26,
          width: 2,
          height: 2,
          depth: 3,
          face: 'z',
          mirrorAroundHalf: true,
          irisHex: pal.eyeIris,
          pupilHex: pal.pupilDark,
          glintHex: pal.eyeCore,
          mat: 'eye_luminous',
        });
      });

      // 3. Long sweeping armored spiked whip-tail with alternating dorsal spikes & twin tail barbs (2 draws: scale, ashlar)
      part('tail', 'torso', [0, 14, -18], [-14, 4, -56], [14, 30, -14], 'scale', ({ rod, ellipsoid }) => {
        const curve = [
          [0, 13.5, -18.5, 5.2, 4.4, 4.2],
          [1.8, 11.4, -27.5, 4.1, 3.6, 3.6],
          [4.2, 10.6, -36.5, 3.2, 2.8, 3.0],
          [3.6, 11.6, -45.5, 2.3, 2.1, 2.3],
          [-0.5, 13.8, -53.0, 1.5, 1.4, 1.6],
        ];
        rod(
          curve,
          (_x, y, _z, t) => (y < 10.5 ? pal.bellyPlate : Math.floor(t * 12) % 2 === 0 ? pal.scaleMain : pal.scaleDark),
          'scale',
        );
        // Jagged dorsal volcanic spikes marching down the whip-tail (`ashlar`)
        for (let i = 0; i < curve.length; i += 1) {
          const [cx, cy, cz, cr] = curve[i];
          rod(
            [
              [cx, cy + cr * 0.4, cz, 1.5],
              [cx, cy + cr + 4.0 - i * 0.45, cz - 2.0, 1.0],
            ],
            (_x, _y, _z, t) => (t > 0.55 ? pal.spineTip : pal.spineRock),
            'ashlar',
          );
        }
        // Heavy twin flared volcanic tail-spade barbs near whip tip (`ashlar`)
        ellipsoid(0.6, 13.6, -50.8, 3.8, 1.8, 2.8, pal.spineRock, 'ashlar');
        for (const s of [-1, 1]) {
          rod(
            [
              [0.6 + s * 2.4, 13.6, -50.0, 1.5],
              [0.6 + s * 6.2, 14.0, -52.5, 1.0],
            ],
            (_x, _y, _z, t) => (t > 0.45 ? pal.spineTip : pal.spineRock),
            'ashlar',
          );
        }
      });

      // 4-7. Splayed muscular reptilian limbs ending in wide clawed volcanic feet grounded at y = 0..2 (1 draw each: scale)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 12], [false, -12]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 7.8;
          const footX = s * 11.4;
          part(`leg_${tag}`, 'torso', [xHip, 14, zBase], [s < 0 ? -19 : 2, 0, zBase - 9], [s < 0 ? -2 : 19, 22, zBase + 10], 'scale', ({ limb, box, rod }) => {
            limb(
              [
                { x: xHip, y: 15.0, z: zBase, rxLat: 4.5, rxMed: 3.8, rFront: 4.5, rBack: 4.6 },
                { x: s * 11.0, y: 11.0, z: zBase + (front ? 1.5 : -2.6), rxLat: 3.6, rxMed: 3.1, rFront: 3.7, rBack: 3.8 },
                { x: footX, y: 5.5, z: zBase + (front ? 1.8 : -1.0), rxLat: 2.8, rxMed: 2.5, rFront: 2.9, rBack: 2.9 },
                { x: footX, y: 2.2, z: zBase + 1.2, rxLat: 3.0, rxMed: 2.6, rFront: 3.2, rBack: 3.0 },
              ],
              (x, y, z) => ({
                color: y >= 11 ? pal.scaleLit(x, y, z) : y >= 5 ? pal.scaleMain(x, y, z) : lerpHex(0x15121a, 0x3f3445, y / 5),
                mat: 'scale',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Grounded broad reptilian splayed foot + 3 curved ember-tipped obsidian claws (`y = 0..2`)
            box(Math.round(footX - 3.0), 0, zBase - 1, Math.round(footX + 3.0), 2, zBase + 5, pal.scaleDark, 'scale');
            for (const dx of [-2.2, 0, 2.2]) {
              rod(
                [
                  [footX + dx, 1.4, zBase + 4.2, 1.2],
                  [footX + dx * 1.15, 0.8, zBase + 7.2, 0.9],
                ],
                (_x, _y, _z, t) => (t > 0.45 ? pal.spineTip : pal.scaleDark),
                'scale',
              );
            }
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildPredatorEntry({
  id: ASSET_ID,
  name: '曜鳞赤冠烬蜥蜴',
  nameEn: 'Cinder Obsidian Crest Basilisk',
  lore: '伏行于焦炭荆丛黑岩间的重甲火山蜥兽。低矮宽阔的躯干披覆玄黑曜甲与青铜骨钉，怒张时猩红至琥珀渐变的锯齿扇领骤然撑开，獠牙森森，熔金双瞳如余烬灼穿夜幕。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['cinder_charred_thicket', 'volcanic_cinder_badlands'],
  tier: 4,
  rigCategory: 'quadruped',
  sizeTier: 'large_armored_reptile',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.608, y: 0, z: -1.456 }),
    max: Object.freeze({ x: 0.608, y: 1.312, z: 1.456 }),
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
      tag: 'cinder_basilisk_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.608, y: 0, z: -1.456 }),
        max: Object.freeze({ x: 0.608, y: 1.312, z: 1.456 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'monster', 'nocturnal', 'volcanic', 'basilisk', 'reptile', 'quadruped', BIOME_ID],
  combatStats: {
    level: 8,
    maxHp: 172,
    ac: 17,
    speed: 14.0,
    abilities: { STR: 18, DEX: 14, CON: 18, INT: 4, WIS: 12, CHA: 7 },
    actions: ['obsidian_jaw_snap', 'frill_ember_glare', 'barbed_whip_sweep'],
    xpReward: 1340,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.16, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.08, z: -0.96 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#15121a', eyelidHex: '#3f3445' },
    mouth: { bone: 'head', lipHex: '#7d1919', backingHex: '#15121a' },
    overlays: { eyeGlow01: 0.94, eyeGlowHex: '#ffbf26' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 22, primary: 'scale', secondary: 'ashlar', fixed: 'brass' },
  buildVisual: buildCinderObsidianCrestBasiliskVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
