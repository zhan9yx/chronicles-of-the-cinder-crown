/**
 * @file src/content/packs/fauna/desert_canyon_mythic_monsters/crt_desert_dunespine_sand_wyrm.js
 * Desert Dunespine Sand Wyrm (`crt_desert_dunespine_sand_wyrm`).
 * Biome: `amber_canyon_badlands` (vs = 0.032m).
 *
 * Giant armored ochre-and-bronze desert sand-burrowing wyrm (`slime_elemental`
 * non-strict grounded rig pinning coiled base at `minY === 0` post-driver,
 * 5 bones, 13 drawCalls):
 * - Massive coiled base & upright S-curved ringed chitin body (`scale`, `brass`,
 *   `sand`) erupting from a sculpted dune crest with segmented bronze armor ribs
 *   and serrated dorsal spines grounded flat at y = 0..3.
 * - Towering flared sun-crest cobra hood (`scale`, `brass`, `glaze`) with radial
 *   bronze collar ribs and inlaid ivory-turquoise chevron bands.
 * - Armored viper-wyrm cranium (`scale`, `brass`, `emissive_rune`) bearing brow
 *   horns and large even-aligned glowing amber `emissive_rune` eyes.
 * - Articulated curved ivory pincer mandibles (`glaze`, `brass`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildDesertCreatureEntry,
  buildDesertCreatureRig,
  hash3,
} from './desertMonsterRigKit.js';

export const ASSET_ID = 'crt_desert_dunespine_sand_wyrm';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'brass', 'glaze', 'emissive_rune', 'sand', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'wyrm_burrower',
  archetype: 'serpent_colossus',
  intelligenceTier: 'Instinct',
  dignityTier: 'CanyonApexMonster',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.85,
  moodTint: Object.freeze([1.0, 0.68, 0.14]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.256, 0.0, 0.16]),
      max: Object.freeze([-0.128, 0.128, 0.288]),
    }),
    center: Object.freeze([-0.192, 0.064, 0.224]),
    facing: Object.freeze([-0.5, 0.12, 0.86]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffaa24',
    eyelidHex: '#5c3416',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.128, 0.0, 0.16]),
      max: Object.freeze([0.256, 0.128, 0.288]),
    }),
    center: Object.freeze([0.192, 0.064, 0.224]),
    facing: Object.freeze([0.5, 0.12, 0.86]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffaa24',
    eyelidHex: '#5c3416',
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
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: Object.freeze(['guard']),
  idle: 'coil',
  strideHz: 0.9,
  sway: 0.055,
  lateral: 0.025,
  counter: 0.06,
  breathHz: 0.42,
  breath: 0.012,
  curiosity: 0.18,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.46,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'dunespine_ochre_sunbronze',
    look: Object.freeze({ form: 'ochre_sunbronze', biome: BIOME_ID }),
    summaryZh: '赭金沙脊沙虫：环甲赭褐甲壳、日轮青铜背棘、象牙青釉蛇冠与炽琥珀眼瞳',
  }),
  Object.freeze({
    id: 'dunespine_obsidian_amber',
    look: Object.freeze({ form: 'obsidian_amber', biome: 'red_mesa' }),
    summaryZh: '赤岩曜甲沙虫：深褐熔岩甲片、锻金骨刺蛇兜、暖骨釉纹与烈金瞳光',
  }),
]);

const P_OCHRE = Object.freeze({
  scaleDark: paint('scale', 0x542c16, { variance: 0.06 }),
  scaleMid: paint('scale', 0x99582a, { variance: 0.06 }),
  scaleOchre: paint('scale', 0xc98842, { variance: 0.06 }),
  scaleBelly: paint('scale', 0xdcb478, { variance: 0.04 }),
  bronzeDark: paint('metal', 0x6b471b, { variance: 0.05 }),
  bronzeMid: paint('metal', 0xb37e2c, { variance: 0.05 }),
  bronzeBright: paint('metal', 0xe0b24e, { variance: 0.04 }),
  ivoryMain: paint('glaze', 0xf0e6d0, { variance: 0.03 }),
  ivoryShade: paint('glaze', 0xc9ba9c, { variance: 0.04 }),
  turquoise: paint('glaze', 0x269c99, { variance: 0.05 }),
  turquoiseLit: paint('glaze', 0x55cfc4, { variance: 0.04 }),
  sandLight: paint('plaster', 0xe0be82, { variance: 0.05 }),
  sandShade: paint('plaster', 0xb89056, { variance: 0.05 }),
  eyeCore: 0xfff5b0,
  eyeAmber: 0xffaa24,
  eyeRim: 0xd9610b,
});

const P_OBSIDIAN = Object.freeze({
  ...P_OCHRE,
  scaleDark: paint('scale', 0x2b1b14, { variance: 0.06 }),
  scaleMid: paint('scale', 0x543222, { variance: 0.06 }),
  scaleOchre: paint('scale', 0x874e2c, { variance: 0.06 }),
  scaleBelly: paint('scale', 0xb88658, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xc98a2e, { variance: 0.05 }),
  bronzeBright: paint('metal', 0xf2c557, { variance: 0.04 }),
  turquoise: paint('glaze', 0x993e26, { variance: 0.05 }),
  turquoiseLit: paint('glaze', 0xd66b3a, { variance: 0.04 }),
  eyeAmber: 0xff7b1a,
});

const WYRM_LIMITS = Object.freeze({
  body_coil: jointLimits('torso', true, { rx: [-0.08, 0.08], ry: [-0.22, 0.22], rz: [-0.08, 0.08], bend: 0.24 }),
  hood_neck: jointLimits('neck', false, { rx: [-0.28, 0.34], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.45 }),
  head: jointLimits('head', false, { rx: [-0.32, 0.4], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.52 }),
  mandible_L: jointLimits('jaw', false, { rx: [-0.18, 0.18], ry: [-0.38, 0.15], rz: [-0.14, 0.14], bend: 0.42 }),
  mandible_R: jointLimits('jaw', false, { rx: [-0.18, 0.18], ry: [-0.15, 0.38], rz: [-0.14, 0.14], bend: 0.42 }),
});

function attachSandWyrmMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);

    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const sway = Math.sin(t * 1.9);

    // Pin coiled sand-wyrm base strictly to grounded rest pivot (minY === 0 post-driver!)
    const base = handle.joints.body_coil;
    if (base) {
      base.position.x = base.pivotLocal.x;
      base.position.y = base.pivotLocal.y;
      base.position.z = base.pivotLocal.z;
      if (clip === 'death') {
        const e = Math.min(1, Math.max(0, actionT / 0.9));
        base.rotation.x = 0.06 * e;
        base.rotation.y = 0;
        base.rotation.z = 0.04 * e;
      } else {
        base.rotation.x = 0;
        base.rotation.y = (clip === 'walk' || clip === 'run' ? 0.14 : 0.06) * sway;
        base.rotation.z = 0;
      }
      base.object3D?.position?.set?.(base.position.x, base.position.y, base.position.z);
      base.object3D?.rotation?.set?.(base.rotation.x, base.rotation.y, base.rotation.z);
    }

    const hood = handle.joints.hood_neck;
    if (hood) {
      const surge = clip === 'attack' || clip === 'attack_charge'
        ? 0.24 * Math.sin(actionT * 5.0)
        : clip === 'special'
          ? -0.18 + 0.12 * Math.sin(actionT * 3.8)
          : clip === 'death'
            ? 0.34 * Math.min(1, Math.max(0, actionT / 0.9))
            : 0.05 * Math.sin(t * 2.1 - 0.5);
      hood.rotation.x = Math.max(-0.28, Math.min(0.34, surge));
      hood.rotation.y = (clip === 'idle' ? 0.12 : 0.18) * Math.sin(t * 1.4);
      hood.rotation.z = 0.05 * Math.cos(t * 1.6);
      hood.object3D?.rotation?.set?.(hood.rotation.x, hood.rotation.y, hood.rotation.z);
    }

    const head = handle.joints.head;
    if (head) {
      head.rotation.x = clip === 'attack' ? -0.14 * Math.sin(actionT * 5.2) : 0.05 * Math.cos(t * 2.2);
      head.rotation.y = 0.12 * Math.sin(t * 1.7 + 0.5);
      head.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    }

    for (const [mName, side] of [['mandible_L', -1], ['mandible_R', 1]]) {
      const m = handle.joints[mName];
      if (!m) continue;
      const snap = clip === 'attack' || clip === 'special'
        ? 0.28 * (0.5 + 0.5 * Math.sin(actionT * 7.5))
        : 0.08 * (0.5 + 0.5 * Math.sin(t * 2.6));
      m.rotation.y = side * snap;
      m.rotation.x = 0.04 * Math.sin(t * 2.6);
      m.object3D?.rotation?.set?.(m.rotation.x, m.rotation.y, m.rotation.z);
    }
    return true;
  };
}

export function buildDesertDunespineSandWyrmVisual(ctx = {}) {
  const form = ctx.look?.form || 'ochre_sunbronze';
  const pal = form === 'obsidian_amber' ? P_OBSIDIAN : P_OCHRE;

  return buildDesertCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'slime_elemental',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: WYRM_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachSandWyrmMotion,
    sculpt(part) {
      // 1. Coiled armored sand-burrowing base & rising ringed torso column (3 draws: scale, brass, sand)
      part('body_coil', 'root', [0, 12, 0], [-24, 0, -24], [24, 38, 22], 'scale', ({ sweep, ellipsoid, rod, box }) => {
        // Organic eruption dune sand ring wrapping the grounded base (y = 0..4)
        for (let a = 0; a < 36; a += 1) {
          const ang = (a / 36) * Math.PI * 2;
          const rOuter = 17.5 + Math.sin(ang * 3.0 + 0.4) * 2.6 + Math.cos(ang * 5.0) * 1.1;
          const sx = Math.cos(ang) * rOuter;
          const sz = Math.sin(ang) * rOuter - 1.5;
          const ry = 2.6 + 1.0 * Math.max(0, Math.sin(ang * 4.0 + 0.8));
          ellipsoid(sx, 1.5, sz, 4.2, ry, 4.2, (x, y, z) => (y <= 1 ? pal.sandShade(x, y, z) : pal.sandLight(x, y, z)), 'sand');
        }
        // Solid flat-bottom sand core pad ensuring exact minY === 0 at LOD0 and LOD1
        box(-14, 0, -14, 14, 2, 12, (x, y, z) => (y === 0 ? pal.sandShade(x, y, z) : pal.sandLight(x, y, z)), 'sand');

        // Heavy lower coil spiraling around rear-to-front grounded base
        sweep(
          [
            { x: -13.0, y: 4.0, z: 6.0, rx: 4.8, ry: 3.8 },
            { x: -15.0, y: 4.8, z: -4.0, rx: 6.0, ry: 4.8 },
            { x: -6.0, y: 5.5, z: -13.5, rx: 7.2, ry: 5.6 },
            { x: 7.0, y: 6.5, z: -12.5, rx: 7.8, ry: 6.0 },
            { x: 14.0, y: 8.5, z: -2.0, rx: 8.2, ry: 6.6 },
            { x: 9.0, y: 12.0, z: 7.0, rx: 8.0, ry: 7.2 },
            { x: 0.0, y: 17.5, z: 4.5, rx: 8.4, ry: 7.8 },
            { x: 0.0, y: 25.5, z: 0.5, rx: 7.6, ry: 7.6 },
            { x: 0.0, y: 34.0, z: 3.5, rx: 7.2, ry: 7.2 },
          ],
          (x, y, z, u, v, info) => {
            const t = info?.t ?? 0;
            const ringPhase = Math.floor(t * 22);
            const isArmoredRing = Math.abs((t * 22) - Math.round(t * 22)) < 0.16;
            const isBelly = z >= 5.0 && y >= 13 && Math.abs(x) <= 5.2;
            if (isArmoredRing && y >= 5.5) return { color: pal.bronzeMid(x, y, z), mat: 'brass' };
            if (isBelly) return { color: ringPhase % 2 === 0 ? pal.scaleBelly(x, y, z) : pal.scaleOchre(x, y, z), mat: 'scale' };
            if (ringPhase % 2 === 0) return { color: pal.scaleMid(x, y, z), mat: 'scale' };
            return { color: hash3(x, y, z) > 0.68 ? pal.scaleDark(x, y, z) : pal.scaleOchre(x, y, z), mat: 'scale' };
          },
          { capStart: true, capEnd: true },
        );

        // Coiled tapered tail tip curling forward over the right dune rim
        rod(
          [
            [-13.0, 4.0, 6.0, 4.2],
            [-6.5, 3.2, 12.5, 3.2],
            [2.0, 2.8, 14.5, 2.4],
            [8.0, 2.4, 13.0, 1.8],
          ],
          (x, y, z, t) => (Math.floor(t * 6) % 2 === 0 ? pal.bronzeDark(x, y, z) : pal.scaleDark(x, y, z)),
          'scale',
        );

        // Grounded bronze armor keel & dorsal spines rising up the curved spine column
        const spines = [
          [0, 15.0, -3.5, 0, 17.5, -10.0],
          [0, 21.0, -6.5, 0, 24.0, -13.0],
          [0, 27.0, -6.0, 0, 30.5, -12.0],
          [0, 32.5, -3.0, 0, 35.5, -8.5],
        ];
        for (const [x0, y0, z0, x1, y1, z1] of spines) {
          rod(
            [[x0, y0, z0, 2.4], [x1, y1, z1, 1.5]],
            (_x, _y, _z, t) => (t > 0.55 ? pal.bronzeBright : pal.bronzeMid),
            'brass',
          );
        }
        // Sculpted layered lower belly armor plates reinforcing column base
        for (const ry of [16, 22, 28]) {
          ellipsoid(0, ry, ry === 16 ? 10.6 : ry === 22 ? 7.4 : 7.8, 5.2, 1.6, 2.0, pal.bronzeBright, 'brass');
        }
      });

      // 2. Flared sun-crest cobra hood & armored rising neck (3 draws: scale, brass, glaze)
      part('hood_neck', 'body_coil', [0, 32, 3], [-24, 28, -10], [24, 58, 16], 'scale', ({ sweep, ellipsoid, rod, box }) => {
        // Thick muscular inner neck pillar
        sweep(
          [
            { x: 0, y: 31.0, z: 3.0, rx: 6.8, ry: 6.6 },
            { x: 0, y: 39.5, z: 4.5, rx: 6.4, ry: 6.0 },
            { x: 0, y: 47.0, z: 6.8, rx: 6.2, ry: 5.8 },
          ],
          (x, y, z) => ({
            color: z >= 7.5 && Math.abs(x) <= 4.5
              ? (Math.floor(y / 3) % 2 === 0 ? pal.scaleBelly(x, y, z) : pal.bronzeMid(x, y, z))
              : (Math.floor(y / 3) % 2 === 0 ? pal.scaleMid(x, y, z) : pal.scaleDark(x, y, z)),
            mat: z >= 8.0 && Math.floor(y / 3) % 2 === 1 ? 'brass' : 'scale',
          }),
          { capStart: true, capEnd: true },
        );

        // Wide concave flared cobra hood wings (4 vox thick in Z for bold silhouette at LOD0 & LOD1)
        for (let y = 32; y <= 55; y += 1) {
          const yt = (y - 32) / 23;
          const halfW = 8.4 + Math.sin(yt * Math.PI * 0.92) * 12.2 + (yt > 0.7 ? (1 - yt) * 4.0 : 0);
          const zBack = 0.0 + yt * 2.2;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            const ax = Math.abs(x);
            const wt = ax / Math.max(1, halfW);
            const curveZ = Math.round(zBack + wt * wt * 3.8);
            const isRim = wt >= 0.85 || y >= 54 || y <= 33;
            const chevronPhase = Math.floor((y - ax * 0.55) / 3.5);
            const isBand = !isRim && ax >= 6 && ax <= halfW - 2.5 && chevronPhase % 2 === 0;
            const isSunEye = ax >= 11 && ax <= 15 && y >= 42 && y <= 47;
            const mat = isRim ? 'brass' : isSunEye ? 'glaze' : isBand ? 'glaze' : 'scale';
            const col = isRim
              ? (wt >= 0.92 ? pal.bronzeBright(x, y, curveZ) : pal.bronzeMid(x, y, curveZ))
              : isSunEye
                ? (Math.hypot(ax - 13, y - 44.5) <= 1.6 ? pal.turquoiseLit(x, y, curveZ) : pal.ivoryMain(x, y, curveZ))
                : isBand
                  ? pal.turquoise(x, y, curveZ)
                  : (chevronPhase % 2 === 0 ? pal.scaleOchre(x, y, curveZ) : pal.scaleMid(x, y, curveZ));
            box(x, y, curveZ - 1, x, y, curveZ + 2, col, mat);
          }
        }

        // Radiating bronze sun-crest hood spines crowning the outer cobra rim (2+ vox thick)
        for (const s of [-1, 1]) {
          const ribs = [
            [s * 16.5, 51.0, 4.5, s * 21.5, 55.5, 4.0],
            [s * 19.0, 46.5, 4.5, s * 23.0, 48.0, 4.5],
            [s * 17.5, 40.5, 4.0, s * 21.5, 40.5, 4.0],
          ];
          for (const [x0, y0, z0, x1, y1, z1] of ribs) {
            rod(
              [[x0, y0, z0, 1.8], [x1, y1, z1, 1.3]],
              (_x, _y, _z, t) => (t > 0.5 ? pal.bronzeBright : pal.bronzeMid),
              'brass',
            );
          }
        }
        // Central dorsal crown spike behind hood
        rod([[0, 52.0, 1.5, 2.2], [0, 57.0, 0.5, 1.6]], (_x, _y, _z, t) => (t > 0.5 ? pal.bronzeBright : pal.bronzeMid), 'brass');
        // Inlaid ivory-turquoise sun-disc collar gem on lower hood face
        ellipsoid(0, 39.0, 9.6, 3.4, 2.8, 1.6, (x, y) => (Math.hypot(x, y - 39) <= 1.6 ? pal.turquoiseLit : pal.ivoryMain), 'glaze');
      });

      // 3. Armored viper-wyrm cranium + brow crest + even-aligned glowing amber eyes (3 draws: scale, brass, emissive_rune)
      part('head', 'hood_neck', [0, 48, 8], [-12, 42, 0], [12, 58, 28], 'scale', ({ sweep, ellipsoid, rod, stampEvenEye }) => {
        // Broad triangular armored viper cranium
        sweep(
          [
            { x: 0, y: 47.0, z: 5.5, rx: 7.4, ry: 5.4 },
            { x: 0, y: 48.0, z: 12.2, rx: 7.8, ry: 5.4 },
            { x: 0, y: 47.4, z: 18.5, rx: 5.6, ry: 4.3 },
            { x: 0, y: 46.2, z: 23.5, rx: 4.2, ry: 3.3 },
          ],
          (x, y, z) => {
            if (y <= 44.2) return { color: pal.scaleBelly(x, y, z), mat: 'scale' };
            if (y >= 52.2 && Math.abs(x) <= 3.5) return { color: pal.bronzeBright(x, y, z), mat: 'brass' };
            return { color: Math.floor(z / 3) % 2 === 0 ? pal.scaleMid(x, y, z) : pal.scaleOchre(x, y, z), mat: 'scale' };
          },
          { capStart: true, capEnd: true },
        );
        // Sculpted heavy lower jaw plate anchored below snout
        ellipsoid(0, 43.8, 17.5, 4.8, 2.0, 6.2, pal.scaleDark, 'scale');

        // Ornate bronze supraorbital brow crests raised cleanly above eye plane + twin swept crown horns
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 5.0, 52.0, 12.8, 1.9],
              [s * 6.8, 52.4, 16.0, 1.7],
              [s * 5.5, 51.0, 20.2, 1.3],
            ],
            pal.bronzeBright,
            'brass',
          );
          rod(
            [
              [s * 5.6, 51.8, 10.0, 2.2],
              [s * 9.0, 54.8, 6.0, 1.8],
              [s * 10.8, 56.8, 2.5, 1.4],
            ],
            (_x, _y, _z, t) => (t > 0.55 ? pal.bronzeBright : pal.bronzeDark),
            'brass',
          );
          // Even-aligned glowing amber emissive_rune eyes (2x2x4 proud forward & lateral, vivid at LOD0 & LOD1!)
          stampEvenEye(s < 0 ? -6 : 4, 48, 19, 4, (ix, iy, _iz, isFront) => {
            if (isFront && iy === 1 && ix === (s < 0 ? 1 : 0)) return pal.eyeCore;
            if (isFront || iy === 1) return pal.eyeAmber;
            return pal.eyeRim;
          }, 'eye_luminous');
          stampEvenEye(s < 0 ? -8 : 6, 48, 17, 4, (ix, iy, _iz, isFront) => {
            if (isFront && iy === 1) return pal.eyeCore;
            return pal.eyeAmber;
          }, 'eye_luminous');
        }
        // Central bronze nasal horn ridge
        rod([[0, 49.6, 19.5, 1.6], [0, 51.8, 24.0, 1.3]], pal.bronzeBright, 'brass');
      });

      // 4-5. Articulated sweeping ivory pincer mandibles (`glaze`, `brass`, 2 draws each)
      for (const [mName, s] of [['mandible_L', -1], ['mandible_R', 1]]) {
        const xLo = Math.min(s * 2, s * 13);
        const xHi = Math.max(s * 2, s * 13);
        part(mName, 'head', [s * 5, 44, 15], [xLo, 39, 13], [xHi, 48, 30], 'glaze', ({ rod, ellipsoid }) => {
          // Armored bronze mandibular hinge socket
          ellipsoid(s * 5.2, 44.5, 16.5, 2.5, 2.4, 2.6, pal.bronzeMid, 'brass');
          // Curved ivory-glazed serrated scythe mandible
          rod(
            [
              [s * 5.6, 44.2, 17.5, 2.1],
              [s * 9.8, 43.2, 21.5, 1.85],
              [s * 9.6, 42.6, 25.5, 1.55],
              [s * 5.4, 42.4, 28.0, 1.3],
            ],
            (_x, _y, _z, t) => (t > 0.72 ? pal.ivoryMain : t > 0.35 ? pal.ivoryShade : pal.ivoryMain),
            'glaze',
          );
          // Inner curved mandible tooth prong for fierce predator silhouette
          rod(
            [
              [s * 8.6, 43.0, 23.0, 1.35],
              [s * 6.0, 43.0, 24.2, 1.15],
            ],
            pal.ivoryMain,
            'glaze',
          );
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildDesertCreatureEntry({
  id: ASSET_ID,
  name: '沙脊青铜巨蟒',
  nameEn: 'Desert Dunespine Sand Wyrm',
  lore: '潜伏于琥珀峡谷赤金沙海中的巨型环甲沙虫。粗壮蟠曲的赭褐甲壳破沙而起，青铜背棘与展开的日轮蛇冠辉映苍穹，象牙巨颚开合间，炽琥珀双目冷睨闯入古道之敌。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'red_mesa'],
  tier: 4,
  rigCategory: 'slime_elemental',
  sizeTier: 'huge_canyon_wyrm',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.784, y: 0, z: -0.864 }),
    max: Object.freeze({ x: 0.784, y: 1.888, z: 0.864 }),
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
      tag: 'dunespine_sand_wyrm_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.68, y: 0, z: -0.62 }),
        max: Object.freeze({ x: 0.68, y: 1.8, z: 0.85 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'monster', 'desert', 'wyrm', 'sand_burrower', 'boss', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 8,
    maxHp: 210,
    ac: 16,
    speed: 10.5,
    abilities: { STR: 20, DEX: 12, CON: 19, INT: 4, WIS: 12, CHA: 9 },
    actions: ['mandible_crush', 'dune_eruption'],
    xpReward: 1650,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.16, z: 0.42 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'hood_center', parentBoneId: 'hood_neck', position: Object.freeze({ x: 0, y: 0.25, z: 0.2 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#5c3416', eyelidHex: '#874e2c' },
    mouth: { bone: 'head', lipHex: '#c9ba9c', backingHex: '#2b1b14' },
    overlays: { eyeGlow01: 0.85, eyeGlowHex: '#ffaa24' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'scale', secondary: 'brass', fixed: 'glaze' },
  buildVisual: buildDesertDunespineSandWyrmVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
