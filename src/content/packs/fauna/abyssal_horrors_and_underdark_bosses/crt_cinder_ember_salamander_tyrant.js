/**
 * @file src/content/packs/fauna/abyssal_horrors_and_underdark_bosses/crt_cinder_ember_salamander_tyrant.js
 * Cinder Ember Salamander Tyrant (`crt_cinder_ember_salamander_tyrant`).
 * Biome: `cinder_charred_thicket` (vs = 0.034m).
 *
 * Colossal volcanic armored salamander boss (`quadruped`, 7 bones, 14 drawCalls):
 * - Broad barrel-chested obsidian-slate plated body (`scale`) armored with
 *   craggy stepped dorsal plates (`ashlar`), scorched bronze rivet-studs (`brass`),
 *   and glowing ember-orange chest, rib-vent, and spine fissures (`emissive_rune`,
 *   strictly zero static fluid placeholders!).
 * - Horned draconic salamander skull centered on `HC = -0.5` with swept-back
 *   curved great-horns & interlocking fangs (`glaze`), glowing throat ember vents,
 *   and blazing molten-gold predator eyes (`emissive_rune`, 4x2x4).
 * - Long sweeping spiked tail (`scale` + `ashlar` spikes & twin-spade club tip +
 *   `emissive_rune` glowing ridge fissures).
 * - Massive splayed volcanic limbs ending in broad clawed digging feet grounded
 *   cleanly at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  BOSS_QUADRUPED_ACTIONS,
  anatomicalProfile,
  buildAbyssalBossEntry,
  buildAbyssalBossRig,
  lerpHex,
  makeSymEyeSockets,
} from './abyssalBossRigKit.js';

export const ASSET_ID = 'crt_cinder_ember_salamander_tyrant';
export const BIOME_ID = 'cinder_charred_thicket';
export const POLITY_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'ashlar', 'brass', 'glaze', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'draconic_volcanic_salamander',
  archetype: 'colossal_armored_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'CinderAbyssDelveBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.96,
  moodTint: Object.freeze([1.0, 0.72, 0.14]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  xEven: 4,
  yEven: 26,
  zEven: 30,
  width: 4,
  height: 2,
  depth: 4,
  headPivotY: 22,
  headPivotZ: 21,
  vs: VS,
  irisHex: '#ffbf26',
  eyelidHex: '#261a1f',
  pupilShape: 'Slit',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'heavy',
  bendSign: -1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.95,
  sway: 0.036,
  lateral: 0.024,
  counter: 0.046,
  tailLag: 0.80,
  crestLag: 0.24,
  breathHz: 0.30,
  breath: 0.013,
  curiosity: 0.20,
  windup: 0.42,
  strike: 0.20,
  recovery: 0.46,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'tyrant_obsidian_ember',
    look: Object.freeze({ form: 'obsidian_ember', biome: BIOME_ID }),
    summaryZh: '烬裂黑曜螈暴君：黑曜石岩甲背脊、焦铜骨钉、炽橙胸腹裂隙与熔金龙瞳',
  }),
  Object.freeze({
    id: 'tyrant_cinder_crimson',
    look: Object.freeze({ form: 'cinder_crimson', biome: 'volcanic_cinder_badlands' }),
    summaryZh: '赤焰玄灰螈暴君：灰岩层甲背棘、古铜肩铆、绯红余烬纹裂与白金炽眸',
  }),
]);

const P_EMBER = Object.freeze({
  scaleDeep: paint('ashlar', 0x131117, { variance: 0.05 }),
  scaleMid: paint('ashlar', 0x242029, { variance: 0.05 }),
  scaleLit: paint('ashlar', 0x3b3340, { variance: 0.05 }),
  bellyPlate: paint('ashlar', 0x3d2a24, { variance: 0.04 }),
  rockDeep: paint('ashlar', 0x1c1a21, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.05 }),
  rockLit: paint('ashlar', 0x3e3a47, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.05 }),
  brassDark: paint('metal', 0x613d1c, { variance: 0.04 }),
  brassLit: paint('metal', 0xc98b34, { variance: 0.04 }),
  hornBase: paint('glaze', 0x3b3230, { variance: 0.03 }),
  hornMid: paint('glaze', 0x8f745c, { variance: 0.03 }),
  hornTip: paint('glaze', 0xede0c7, { variance: 0.02 }),
  emberDeep: 0xb82e08,
  emberMid: 0xff6e1a,
  emberCore: 0xffe066,
  eyeIris: 0xffbf26,
  eyePupil: 0x2b1004,
  eyeGlint: 0xfff8bd,
  clawTipHex: 0xd94c1a,
});

const P_CRIMSON = Object.freeze({
  ...P_EMBER,
  scaleDeep: paint('ashlar', 0x1a1c21, { variance: 0.05 }),
  scaleMid: paint('ashlar', 0x30343d, { variance: 0.05 }),
  scaleLit: paint('ashlar', 0x4c525e, { variance: 0.05 }),
  rockLit: paint('ashlar', 0x525763, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.05 }),
  emberDeep: 0x9e1129,
  emberMid: 0xff3b2f,
  emberCore: 0xffc864,
  eyeIris: 0xffdc66,
  clawTipHex: 0xeb3c28,
});

const TYRANT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.16, 0.18], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.30 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.46, 0.46], rz: [-0.20, 0.20], bend: 0.62 }),
  tail: jointLimits('tail', false, { rx: [-0.26, 0.30], ry: [-0.52, 0.52], rz: [-0.20, 0.20], bend: 0.64 }),
});

function buildTyrantProfile() {
  return anatomicalProfile([
    { z: -24, cy: 17.0, rx: 7.4, ryTop: 6.2, ryBot: 5.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -14, cy: 19.2, rx: 10.6, ryTop: 8.0, ryBot: 6.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: 0, cy: 18.8, rx: 11.4, ryTop: 7.8, ryBot: 6.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 12, cy: 20.5, rx: 11.2, ryTop: 8.4, ryBot: 6.4, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 22.0, rx: 8.6, ryTop: 7.2, ryBot: 5.8, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function attachTyrantMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run' || clip === 'attack_charge';
    const spd = clip === 'run' || clip === 'attack_charge' ? 4.8 : 2.6;
    const breath = Math.sin(t * 1.6);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      if (name === 'root') continue;

      if (name === 'torso') {
        if (isMove) {
          r.y = 0.09 * Math.sin(t * spd);
          p.y += VS * 0.45 * Math.abs(Math.sin(t * spd));
        } else if (clip === 'attack' || clip === 'special') {
          r.y = -0.18 * Math.sin(actionT * 4.8);
        } else if (clip === 'roar') {
          r.x = -0.08 * Math.abs(Math.sin(actionT * 3.0));
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.95));
          r.z = 0.48 * e;
          p.y -= VS * 8 * e;
        } else {
          r.x = 0.014 * breath;
        }
      } else if (name === 'head') {
        if (clip === 'roar') r.x = -0.26 * Math.abs(Math.sin(actionT * 3.2));
        else if (clip === 'attack' || clip === 'special') r.x = -0.16 + 0.14 * Math.sin(actionT * 5.2);
        else { r.y = 0.14 * Math.sin(t * 0.95); r.x = -0.02 * breath; }
      } else if (name === 'tail') {
        if (clip === 'attack' || clip === 'special') r.y = 0.46 * Math.sin(actionT * 4.8);
        else r.y = (isMove ? 0.28 : 0.14) * Math.sin(t * (isMove ? spd : 1.25) - 1.0);
      } else if (name.startsWith('leg_')) {
        if (isMove) {
          const ph = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
          r.x = (clip === 'run' ? 0.34 : 0.22) * Math.sin(t * spd + ph);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

function buildSalamanderTyrantVisual(ctx = {}) {
  const form = ctx.look?.form || 'obsidian_ember';
  const pal = form === 'cinder_crimson' ? P_CRIMSON : P_EMBER;
  const profile = buildTyrantProfile();
  const HC = -0.5;

  return buildAbyssalBossRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: BOSS_QUADRUPED_ACTIONS,
    limits: TYRANT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachTyrantMotion,
    sculpt(part) {
      // 1. Torso: obsidian-slate plated barrel body + craggy dorsal plates + glowing ember chest/spine fissures + bronze studs (4 draws)
      part('torso', 'root', [0, 18, 0], [-18, 8, -28], [18, 44, 28], 'scale', ({ loft, rod, crystalShard, box, ellipsoid }) => {
        loft(
          profile,
          -24,
          22,
          (x, y, z, v) => {
            if (v < -0.45) {
              // Glowing ember-orange chest & sternum fissure pattern
              if (z >= 10 && Math.abs(x - HC) <= 2.2 && (z % 4 === 0 || Math.abs(x - HC) <= 0.8)) {
                return { color: Math.abs(x - HC) <= 0.8 ? pal.emberCore : pal.emberMid, mat: 'emissive_rune' };
              }
              return { color: pal.bellyPlate(x, y, z), mat: 'scale' };
            }
            // Diagonal glowing flank rib-vent fissures (`emissive_rune`)
            const ribWave = Math.sin((z + y * 0.65) * 0.72);
            if (Math.abs(x) >= 8.2 && v > -0.25 && v < 0.42 && ribWave > 0.78) {
              return { color: ribWave > 0.90 ? pal.emberCore : pal.emberMid, mat: 'emissive_rune' };
            }
            const plateRow = Math.floor((z + 28) / 4.5) % 2 === 0;
            if (v > 0.56) return { color: plateRow ? pal.scaleDeep(x, y, z) : pal.scaleMid(x, y, z), mat: 'scale' };
            return { color: plateRow ? pal.scaleLit(x, y, z) : pal.scaleMid(x, y, z), mat: 'scale' };
          },
          { capStart: true, capEnd: true },
        );

        // Front chest blazing ember core fissures (`emissive_rune`)
        ellipsoid(HC, 19.5, 22.8, 4.4, 3.6, 1.6, (_x, _y, _z, nx, ny) => (
          Math.hypot(nx, ny) < 0.48 ? pal.emberCore : Math.hypot(nx, ny) < 0.8 ? pal.emberMid : pal.emberDeep
        ), 'emissive_rune');
        for (const s of [-1, 1]) {
          rod(
            [
              [HC, 20.0, 22.5, 1.35],
              [HC + s * 4.5, 23.0, 20.8, 1.1],
              [HC + s * 7.6, 25.0, 17.5, 0.95],
            ],
            (_x, _y, _z, t) => (t < 0.45 ? pal.emberCore : pal.emberMid),
            'emissive_rune',
          );
        }

        // Craggy obsidian-slate dorsal plates & glowing inter-plate spine fissures (`ashlar` + `emissive_rune`)
        const plates = [
          { z: 16, y: 27.5, h: 11.2, w: 3.4 },
          { z: 7, y: 26.8, h: 12.6, w: 3.8 },
          { z: -2, y: 26.0, h: 11.8, w: 3.6 },
          { z: -11, y: 26.4, h: 10.6, w: 3.2 },
          { z: -19, y: 24.4, h: 8.6, w: 2.8 },
        ];
        for (let i = 0; i < plates.length; i += 1) {
          const sp = plates[i];
          crystalShard(HC, sp.y - 4.0, sp.z + 1.5, HC, sp.y + sp.h, sp.z - 4.2, sp.w, 1.0, (_x, _y, _z, t) => (
            t > 0.65 ? pal.rockLit(0, 0, sp.z) : pal.rockDeep(0, 0, sp.z)
          ), 'ashlar');
          // Flanking craggy side carapace armor ridges seated deep into dorsal muscle
          for (const s of [-1, 1]) {
            crystalShard(HC + s * 3.8, sp.y - 5.2, sp.z, HC + s * 8.6, sp.y + sp.h * 0.40, sp.z - 3.0, 2.5, 0.9, pal.rockLit, 'ashlar');
          }
          // Glowing ember spine fissure nestled solidly between consecutive dorsal plates
          if (i < plates.length - 1) {
            const zMid = Math.round((sp.z + plates[i + 1].z) * 0.5);
            box(-2, Math.round(sp.y - 3.5), zMid - 1, 1, Math.round(sp.y + 0.5), zMid + 1, pal.emberMid, 'emissive_rune');
          }
          // Scorched bronze osteoderm shoulder/spine rivets (`brass`)
          box(-3, Math.round(sp.y - 4.0), sp.z - 1, 2, Math.round(sp.y - 1.4), sp.z + 1, pal.brassLit, 'brass');
        }
        // Heavy lateral scorched-bronze armor studs across both muscular flanks (`brass`)
        for (const s of [-1, 1]) {
          for (const [z, y, rx] of [[15, 20, 10.6], [6, 19, 11.4], [-4, 18.6, 11.1], [-14, 19, 10.2]]) {
            box(
              Math.round(s * (rx - 2.4)),
              y,
              z - 1,
              Math.round(s * (rx + 0.6)),
              y + 2,
              z + 1,
              (_x, _yy, zz) => (zz === z ? pal.brassLit : pal.brassDark),
              'brass',
            );
          }
        }
      });

      // 2. Head: heavy horned draconic salamander skull + curved great-horns + fangs + throat ember vent + molten-gold eyes (3 draws)
      part('head', 'torso', [0, 22, 21], [-18, 12, 14], [18, 48, 48], 'scale', ({ sweep, ellipsoid, rod, crystalShard, placeSymmetricEyePair }) => {
        sweep(
          [
            { x: HC, y: 21.8, z: 18.0, rx: 8.2, ry: 6.8 },
            { x: HC, y: 24.4, z: 22.8, rx: 7.8, ry: 6.4 },
            { x: HC, y: 26.2, z: 27.0, rx: 8.0, ry: 6.2 },
          ],
          (x, y, z) => ({ color: y < 22 ? pal.bellyPlate(x, y, z) : pal.scaleMid(x, y, z), mat: 'scale' }),
          { capStart: true, capEnd: true },
        );

        // Broad armored cranium + wide crocodilian upper snout + snarling gaping lower jaw
        ellipsoid(HC, 27.2, 29.2, 8.0, 5.4, 6.4, (x, y, z) => (
          y >= 30.8 ? pal.scaleDeep(x, y, z) : pal.scaleMid(x, y, z)
        ), 'scale');
        ellipsoid(HC, 25.4, 36.8, 5.6, 3.0, 6.2, pal.scaleMid, 'scale');
        ellipsoid(HC, 26.8, 41.6, 2.8, 1.5, 2.0, pal.scaleDeep, 'scale');
        // Snarling lower jaw angled open revealing glowing ember throat vents
        ellipsoid(HC, 20.4, 35.6, 5.0, 2.0, 6.2, pal.bellyPlate, 'scale');
        ellipsoid(HC, 22.8, 32.0, 3.6, 1.9, 3.4, (_x, _y, _z, nx, _ny, nz) => (
          Math.hypot(nx, nz) < 0.55 ? pal.emberCore : pal.emberMid
        ), 'emissive_rune');

        // Swept-back towering curved draconic great-horns + cheek spikes (`glaze`)
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 5.2, 30.5, 26.8, 2.4],
              [HC + s * 8.4, 35.2, 22.0, 2.0],
              [HC + s * 11.2, 40.4, 18.2, 1.5],
              [HC + s * 12.2, 44.2, 16.0, 1.0],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.hornTip : t > 0.30 ? pal.hornMid : pal.hornBase),
            'glaze',
          );
          crystalShard(HC + s * 7.2, 24.5, 26.0, HC + s * 13.8, 25.5, 20.0, 2.0, 0.75, (_x, _y, _z, t) => (
            t > 0.55 ? pal.hornTip : pal.hornBase
          ), 'glaze');
        }

        // Jagged interlocking upper & lower ivory fangs (`glaze`)
        for (const s of [-1, 1]) {
          for (const [zf, len] of [[39.8, 3.6], [36.0, 3.0], [32.4, 2.4]]) {
            rod(
              [
                [HC + s * 3.8, 24.2, zf, 1.2],
                [HC + s * 3.8, 24.2 - len, zf + 0.3, 0.9],
              ],
              (_x, _y, _z, t) => (t > 0.45 ? pal.hornTip : pal.hornMid),
              'glaze',
            );
          }
          rod(
            [
              [HC + s * 3.2, 21.4, 38.4, 1.1],
              [HC + s * 3.2, 24.2, 38.6, 0.85],
            ],
            pal.hornTip,
            'glaze',
          );
        }

        // Blazing molten-gold predator eyes (`emissive_rune`, 4x2x4, even-aligned flush-proud on brow!)
        placeSymmetricEyePair({
          xEven: 4,
          yEven: 26,
          zEven: 30,
          width: 4,
          height: 2,
          depth: 4,
          face: 'z',
          mirrorAroundHalf: true,
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_luminous',
        });
      });

      // 3. Tail: long sweeping armored spiked volcanic tail + glowing ridge cracks + twin-spade club tip (3 draws)
      part('tail', 'torso', [0, 17, -22], [-16, 4, -66], [16, 36, -18], 'scale', ({ rod, crystalShard, ellipsoid, point }) => {
        const curve = [
          [0.0, 17.0, -21.0, 6.4, 5.4, 5.2],
          [2.5, 14.5, -31.0, 5.2, 4.4, 4.4],
          [5.6, 13.0, -41.5, 4.0, 3.5, 3.6],
          [4.2, 13.6, -51.5, 2.9, 2.6, 2.8],
          [-0.6, 15.8, -60.5, 1.9, 1.8, 2.0],
        ];
        rod(
          curve,
          (_x, y, _z, t) => (y < 13.0 ? pal.bellyPlate : Math.floor(t * 14) % 2 === 0 ? pal.scaleMid : pal.scaleDeep),
          'scale',
        );
        // Serrated volcanic dorsal spikes & glowing lateral ember ridge seams
        for (let i = 0; i < curve.length; i += 1) {
          const [cx, cy, cz, cr] = curve[i];
          crystalShard(cx, cy + cr * 0.45, cz, cx, cy + cr + 6.0 - i * 0.6, cz - 3.2, 1.9, 0.75, pal.rockLit, 'ashlar');
          // Ember fissure crack beads between tail rings (`emissive_rune`)
          if (i < curve.length - 1) {
            const nx = (cx + curve[i + 1][0]) * 0.5;
            const ny = (cy + curve[i + 1][1]) * 0.5;
            const nz = (cz + curve[i + 1][2]) * 0.5;
            for (const s of [-1, 1]) {
              point(nx + s * (cr * 0.78), ny + 0.5, nz, pal.emberMid, 'emissive_rune');
              point(nx + s * (cr * 0.78), ny + 1.5, nz, pal.emberCore, 'emissive_rune');
              point(nx + s * (cr * 0.78), ny + 0.5, nz - 1, pal.emberDeep, 'emissive_rune');
            }
          }
        }
        // Heavy flared volcanic twin-spade club tip (`ashlar`)
        ellipsoid(0.4, 15.6, -58.8, 5.2, 2.4, 3.8, pal.rockDeep, 'ashlar');
        for (const s of [-1, 1]) {
          crystalShard(0.4 + s * 3.0, 15.6, -58.2, 0.4 + s * 8.4, 16.4, -62.0, 2.0, 0.75, pal.rockLit, 'ashlar');
        }
      });

      // 4-7. Massive splayed volcanic limbs centered on HC=-0.5 ending in broad clawed feet grounded at y = 0..2 (1 draw each: scale)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 15], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = Math.round(HC + s * 10.5);
          const footX = HC + s * 15.0;
          part(`leg_${tag}`, 'torso', [xHip, 17, zBase], [s < 0 ? -24 : 2, 0, zBase - 10], [s < 0 ? -2 : 24, 26, zBase + 12], 'scale', ({ limb, box, rod }) => {
            limb(
              [
                { x: xHip, y: 18.2, z: zBase, rxLat: 5.0, rxMed: 4.6, rFront: 5.4, rBack: 5.4 },
                { x: HC + s * 14.5, y: 12.8, z: zBase + (front ? 1.8 : -2.8), rxLat: 4.6, rxMed: 4.0, rFront: 4.6, rBack: 4.6 },
                { x: footX, y: 6.2, z: zBase + (front ? 2.0 : -1.2), rxLat: 4.0, rxMed: 3.4, rFront: 3.8, rBack: 3.6 },
                { x: footX, y: 2.2, z: zBase + 1.5, rxLat: 4.0, rxMed: 3.6, rFront: 3.8, rBack: 3.8 },
              ],
              (x, y, z) => ({
                color: y >= 13 ? pal.scaleLit(x, y, z) : y >= 5 ? pal.scaleMid(x, y, z) : lerpHex(0x131117, 0x3b3340, y / 5),
                mat: 'scale',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Grounded broad volcanic splayed footpad + 3 separated obsidian-and-ember digging claws (`y = 0..2`)
            box(s < 0 ? -20 : 12, 0, zBase - 2, s < 0 ? -13 : 19, 2, zBase + 5, pal.scaleDeep, 'scale');
            for (const dx of [-3.0, 0, 3.0]) {
              const tx = Math.round(footX + dx);
              box(tx - 1, 0, zBase + 4, tx + 1, 2, zBase + 6, pal.scaleMid, 'scale');
              box(tx, 0, zBase + 6, tx, 1, zBase + 8, (_x, _y, z) => (z >= zBase + 7 ? pal.clawTipHex : 0x30262b), 'scale');
              rod(
                [
                  [footX + dx, 1.4, zBase + 5.0, 1.15],
                  [footX + dx, 0.8, zBase + 7.6, 0.85],
                ],
                (_x, _y, _z, t) => (t > 0.55 ? pal.clawTipHex : 0x1e1921),
                'scale',
              );
            }
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildAbyssalBossEntry({
  id: ASSET_ID,
  name: '烬裂黑曜螈暴君',
  nameEn: 'Cinder Ember Salamander Tyrant',
  lore: '蛰伏于余烬深渊焦岩巨窟的火山螈王。嶙峋黑曜背甲以焦铜骨钉锁合，胸膛与肋缝间炽橙火裂脉动不止，角冠森然，挥舞带刺双铲巨尾碾碎一切入侵者。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['cinder_charred_thicket', 'volcanic_cinder_badlands'],
  tier: 5,
  rigCategory: 'quadruped',
  sizeTier: 'colossal_volcanic_boss',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.68, y: 0, z: -1.853 }),
    max: Object.freeze({ x: 0.68, y: 1.564, z: 1.853 }),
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
      tag: 'ember_salamander_tyrant_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.68, y: 0, z: -1.853 }),
        max: Object.freeze({ x: 0.68, y: 1.564, z: 1.853 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 120,
  declaredVertices: 5950,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'boss', 'delve_boss', 'volcanic', 'cinder', 'salamander', 'quadruped', BIOME_ID],
  combatStats: {
    level: 15,
    maxHp: 780,
    ac: 19,
    speed: 12.0,
    abilities: { STR: 24, DEX: 12, CON: 24, INT: 5, WIS: 12, CHA: 9 },
    actions: ['cinder_jaw_crush', 'obsidian_tail_sweep', 'ember_vent_roar'],
    xpReward: 5400,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.22, z: 0.56 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.08, z: -1.32 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: BOSS_QUADRUPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#131117', eyelidHex: '#3b3340' },
    mouth: { bone: 'head', lipHex: '#b82e08', backingHex: '#131117' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#ffbf26' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: { rewardCategory: 'weapon' },
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 20, primary: 'scale', secondary: 'ashlar', fixed: 'emissive_rune' },
  buildVisual: buildSalamanderTyrantVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
