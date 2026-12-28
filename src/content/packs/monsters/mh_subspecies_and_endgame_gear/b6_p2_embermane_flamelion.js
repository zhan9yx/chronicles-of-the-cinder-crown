/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_embermane_flamelion.js
 * Wave CR-02 P2 rebuild of endgame volcanic apex feline:
 * `c8_end_embermane_flamelion` (Embermane Flame-Crag Lion).
 *
 * Micro-voxel craft (`vs = 0.028m`, ~1.48m tall x 2.85m long):
 * - Scorched obsidian-charcoal & burnished-bronze muscular lion body (`fur`)
 *   paired with faceted basalt-obsidian dorsal ridge armor & pauldrons (`scale`).
 * - Massive layered blazing crimson-orange-gold mane (`sculptChunkyMane` + swept
 *   flame lock plumes) mounted on the `head` bone overlapping >= 14 voxels over
 *   the `torso` shoulders so `restSeamGapMeters === 0` and `idleSeamGapMeters === 0`.
 * - Style B `eyeStyle: 'luminous'` (`eye_luminous` ID 33 + `eyelid_skin` ID 31)
 *   bright molten gold-white eyes strictly decoupled from body `emissive_rune`
 *   (ID 18) dorsal magma vents and blazing flame tail plume core.
 * - Broad scorched lion paws grounded strictly at `y = 0..2`, `rawPruned === 0`,
 *   and 1 6-connected component per bone at LOD0 and LOD1.
 */

import {
  DEFAULT_MEGAFAUNA_LIMITS,
  buildMegafaunaEntry,
  buildMegafaunaRig,
  computeForwardEyeSockets,
  createMegafaunaExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/megafaunaBeastRigKit.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'c8_end_embermane_flamelion';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE = 0.028;

export const NAME_ZH = '烬鬃炎狮兽';
export const NAME_EN = 'Embermane Flame-Crag Lion';
export const LORE_ZH = '盘踞火山灰原的烬黑燃鬃雄狮，背脊嵌有玄武岩鳞甲与熔岩裂隙，层叠赤金炎鬃如烈火冠冕覆护双肩，炽金双眸洞穿浓烟。';

export const MATERIAL_KEYS = Object.freeze([
  'fur',
  'scale',
  'ashlar',
  'stone',
  'emissive_rune',
  'eye_luminous',
  'eyelid_skin',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cat_felid',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.72,
  moodTint: Object.freeze([1.0, 0.87, 0.33]),
  eyeMaterialKey: 'eye_luminous',
  luminousMaterialId: 33,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 32, 22]);
const EYE_CFG = Object.freeze({
  xStartAbs: 3,
  yEven: 38,
  zCornea: 37,
  widthX: 3,
  heightY: 2,
  depthZ: 3,
  eyeStyle: 'luminous',
  irisHex: 0xffdd55,
  glintHex: 0xfff8cc,
  lidHex: 0x422014,
  browHex: 0x622b18,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VOXEL_SIZE,
  xStartAbs: EYE_CFG.xStartAbs,
  yEven: EYE_CFG.yEven,
  zCornea: EYE_CFG.zCornea,
  widthX: EYE_CFG.widthX,
  heightY: EYE_CFG.heightY,
  depthZ: EYE_CFG.depthZ,
  eyeStyle: 'luminous',
  irisHex: EYE_CFG.irisHex,
  eyelidHex: EYE_CFG.lidHex,
  pupilShape: 'VerticalSlit',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMegafaunaExpressionSpec({
  vs: VOXEL_SIZE,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#26140e',
  lashHex: '#180d0a',
  lipHex: '#331810',
  backingHex: '#150b09',
  eyeGlow01: 0.75,
  eyeGlowHex: '#ffdd55',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  intelligenceTier: 'Medium',
  attackStyle: 'feline_pounce_rake',
  emergentActions: Object.freeze(['doze', 'sleep', 'groom_face', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'cat',
  strideHz: 1.88,
  sway: 0.052,
  lateral: 0.024,
  counter: 0.058,
  tailLag: 0.56,
  crestLag: 0.22,
  breathHz: 0.48,
  breath: 0.002,
  curiosity: 0.28,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.28,
});

export const MOTION_FIT = null;

const LION_LIMITS = Object.freeze({
  ...DEFAULT_MEGAFAUNA_LIMITS,
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.42, 0.42], rz: [-0.16, 0.16], bend: 0.56 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.44], ry: [-0.54, 0.54], rz: [-0.24, 0.24], bend: 0.64 }),
});

// Paint tones (brush style strictly separated from semantic voxel tag)
const T = Object.freeze({
  coatLit: makeTone('fur', 0x8b4c24, 0.022),
  coatMain: makeTone('fur', 0x5c301b, 0.022),
  coatShade: makeTone('fur', 0x351e16, 0.02),
  coatBelly: makeTone('fur', 0x221817, 0.018),
  coatDorsal: makeTone('fur', 0x271b1c, 0.02),
  bronzeMuscle: makeTone('fur', 0xa6612a, 0.02),
  obsidianDark: makeTone('ashlar', 0x1a1920, 0.02),
  obsidianMid: makeTone('ashlar', 0x2d2b36, 0.022),
  obsidianEdge: makeTone('ashlar', 0x4b4248, 0.02),
  basaltTone: makeTone('ashlar', 0x262124, 0.02),
  maneDeep: makeTone('fur', 0x76180f, 0.022),
  maneCrimson: makeTone('fur', 0xab2712, 0.022),
  maneOrange: makeTone('fur', 0xdc4a14, 0.022),
  maneBlaze: makeTone('fur', 0xf2761c, 0.02),
  maneAmber: makeTone('fur', 0xf9ad26, 0.018),
  maneGoldTip: makeTone('fur', 0xffd54f, 0.016),
  emberCore: makeTone('glaze', 0xffa629, 0.015),
  emberHot: makeTone('glaze', 0xffe066, 0.012),
  emberDeep: makeTone('glaze', 0xf05618, 0.016),
  pawPad: makeTone('plaster', 0x1c1414, 0.014),
  noseObsidian: makeTone('plaster', 0x191314, 0.012),
  clawIvory: makeTone('ashlar', 0xe5c89e, 0.018),
  fangIvory: makeTone('ashlar', 0xf2e4cc, 0.014),
  earInner: makeTone('fur', 0x6f3926, 0.018),
  muzzlePad: makeTone('fur', 0x784324, 0.018),
});

const shadeLionCoat = makeSegmentedShader({
  lit: T.coatLit,
  main: T.coatMain,
  shade: T.coatShade,
  belly: T.coatBelly,
  dorsal: T.coatDorsal,
  dorsalHalfW: 2.2,
  bellyThreshold: -0.48,
  litThreshold: 0.36,
  shadeThreshold: -0.22,
  mat: 'fur',
});

const shadeLionFlank = (x, y, z, nx = 0, ny = 0, nz = 0) => {
  // Subtle broad bronze shoulder & haunch highlights (zero harsh striping)
  if (Math.abs(x) >= 6 && y >= 24 && y <= 34 && z >= -18 && z <= 18) {
    const muscleWave = Math.sin((z * 0.42 + y * 0.25));
    if (muscleWave > 0.78 && ny > -0.25) {
      return { color: T.bronzeMuscle(x, y, z), mat: 'fur' };
    }
    if (muscleWave < -0.85 && ny < 0.25) {
      return { color: T.coatShade(x, y, z), mat: 'fur' };
    }
  }
  return shadeLionCoat(x, y, z, nx, ny, nz);
};

const shadeManeInner = (x, y, z, nx = 0, ny = 0, nz = 0, t = 0) => {
  const wave = Math.sin(Math.atan2(y - 33, x) * 5 + z * 0.35);
  if (ny > 0.42 && wave > 0.1) return { color: T.maneBlaze(x, y, z), mat: 'fur' };
  if (ny < -0.35 || t > 0.72) return { color: T.maneDeep(x, y, z), mat: 'fur' };
  return { color: wave > 0 ? T.maneOrange(x, y, z) : T.maneCrimson(x, y, z), mat: 'fur' };
};

const shadeManeOuter = (x, y, z, nx = 0, ny = 0, nz = 0, t = 0) => {
  const crestDist = Math.hypot(x * 0.9, y - 34);
  if (ny > 0.55 || crestDist > 12.2 || t > 0.72) {
    return { color: t > 0.85 ? T.maneGoldTip(x, y, z) : T.maneAmber(x, y, z), mat: 'fur' };
  }
  if (ny > 0.1 || crestDist > 9.5) {
    return { color: T.maneBlaze(x, y, z), mat: 'fur' };
  }
  if (ny < -0.45) {
    return { color: T.maneDeep(x, y, z), mat: 'fur' };
  }
  return { color: T.maneOrange(x, y, z), mat: 'fur' };
};

const shadeObsidianScute = (x, y, z, nx = 0, ny = 0) => {
  if (ny > 0.48) return { color: T.obsidianEdge(x, y, z), mat: 'scale' };
  if (Math.abs(nx) > 0.6) return { color: T.obsidianMid(x, y, z), mat: 'scale' };
  return { color: T.obsidianDark(x, y, z), mat: 'scale' };
};

function sculptObsidianScute(h, cx, cy, cz, rx, ry, rz, withEmberSeam = true) {
  h.superEllipsoid(cx, cy, cz, rx, ry, rz, 2.35, shadeObsidianScute, 'scale');
  if (withEmberSeam) {
    const sy = Math.round(cy - 1);
    const sz = Math.round(cz);
    for (let dx = -1; dx <= 1; dx += 1) {
      h.point(cx + dx, sy, sz, dx === 0 ? T.emberHot : T.emberCore, 'emissive_rune');
    }
    h.point(cx, Math.round(cy), Math.round(cz - rz + 0.5), T.emberDeep, 'emissive_rune');
  }
}

function sculptFlamePlume(h, x0, y0, z0, x1, y1, z1, r0, r1) {
  const xm = (x0 + x1) * 0.5;
  const ym = (y0 + y1) * 0.5 + 1.0;
  const zm = (z0 + z1) * 0.5 - 0.5;
  h.sculptChain(
    [
      { x: x0, y: y0, z: z0, rx: r0, ry: r0 * 1.05, rz: r0 * 1.15, p: 2.0 },
      { x: xm, y: ym, z: zm, rx: (r0 + r1) * 0.56, ry: (r0 + r1) * 0.56, rz: (r0 + r1) * 0.65, p: 2.0 },
      { x: x1, y: y1, z: z1, rx: r1, ry: r1, rz: r1 * 1.08, p: 2.0 },
    ],
    (x, y, z, nx, ny, nz, t) => {
      if (t > 0.72) return { color: T.maneGoldTip(x, y, z), mat: 'fur' };
      if (t > 0.44) return { color: T.maneAmber(x, y, z), mat: 'fur' };
      if (t > 0.2) return { color: T.maneBlaze(x, y, z), mat: 'fur' };
      return { color: T.maneCrimson(x, y, z), mat: 'fur' };
    },
    'fur',
  );
}

export function buildEmbermaneFlamelionRig(id = ASSET_ID, ctx = {}) {
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);

  return buildMegafaunaRig({
    id,
    voxelSizeMeters: vs,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: LION_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. TORSO: Muscular scorched-bronze lion barrel, dorsal obsidian scutes, magma spine cracks & 4 grounded paws
      part('torso', 'root', [0, 28, 0], [-18, 0, -28], [18, 46, 28], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 27.0, z: -24.2, rx: 5.0, ry: 5.0, rz: 3.4, p: 2.0 },
            { x: 0, y: 28.0, z: -19.0, rx: 9.0, ry: 8.6, rz: 6.2, p: 2.2 },
            { x: 0, y: 27.6, z: -6.0, rx: 8.1, ry: 7.9, rz: 7.6, p: 2.25 },
            { x: 0, y: 29.0, z: 7.2, rx: 9.8, ry: 9.4, rz: 7.8, p: 2.25 },
            { x: 0, y: 29.8, z: 16.5, rx: 10.8, ry: 10.0, rz: 7.0, p: 2.2 },
            { x: 0, y: 29.5, z: 22.8, rx: 7.0, ry: 7.0, rz: 4.2, p: 2.0 },
          ],
          shadeLionFlank,
          'fur',
        );

        // Muscular shoulder blades & haunch plates sculpted smoothly into flanks
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 7.8, 28.6, 14.5, 4.2, 5.4, 5.6, shadeLionFlank, 'fur');
          h.ellipsoid(s * 7.2, 27.6, -16.8, 3.8, 5.0, 5.6, shadeLionFlank, 'fur');
          // Faceted basalt-obsidian shoulder pauldrons with thin magma fissure seam
          h.superEllipsoid(s * 10.4, 30.8, 13.5, 2.2, 3.8, 4.2, 2.35, shadeObsidianScute, 'scale');
          h.box(s * 11, 29, 12, s * 11, 31, 12, T.emberCore, 'emissive_rune');
          h.box(s * 11, 30, 14, s * 11, 31, 15, T.emberDeep, 'emissive_rune');
        }

        // Scorched volcanic basalt ridge plates along spine + glowing magma dorsal cracks (body emissive_rune)
        const scutes = [
          { z: -18, y: 35.8, rx: 2.8, ry: 2.2, rz: 3.0 },
          { z: -11, y: 35.2, rx: 3.0, ry: 2.3, rz: 3.2 },
          { z: -3, y: 35.8, rx: 3.3, ry: 2.6, rz: 3.4 },
          { z: 5, y: 37.8, rx: 3.6, ry: 2.8, rz: 3.4 },
          { z: 12, y: 39.2, rx: 3.8, ry: 2.8, rz: 3.4 },
        ];
        for (let i = 0; i < scutes.length; i += 1) {
          const sc = scutes[i];
          sculptObsidianScute(h, 0, sc.y, sc.z, sc.rx, sc.ry, sc.rz, false);
          if (i < scutes.length - 1) {
            const next = scutes[i + 1];
            const gz = Math.round((sc.z + next.z) * 0.5);
            const gy = Math.round((sc.y + next.y) * 0.5 - 0.8);
            h.box(-1, gy, gz - 1, 1, gy + 1, gz + 1, T.emberDeep, 'emissive_rune');
            h.point(0, gy + 1, gz, T.emberHot, 'emissive_rune');
          }
        }
        // Subtle basalt belly keel under sternum
        h.ellipsoid(0, 20.6, 8.5, 4.8, 2.2, 7.6, T.basaltTone, 'stone');

        // Four muscular feline legs strictly grounded at y = 0..3 with ivory claws & ember tufts
        const legs = [
          { x: -7.8, z: 14.5, hipY: 25.2, kneeY: 12.6, ankleY: 5.5, kneeZOff: 0.9, ankleZOff: -0.4, pawZOff: 1.6, rHip: [4.2, 4.8], rKnee: [3.2, 3.4], front: true },
          { x: 7.8, z: 14.5, hipY: 25.2, kneeY: 12.6, ankleY: 5.5, kneeZOff: 0.9, ankleZOff: -0.4, pawZOff: 1.6, rHip: [4.2, 4.8], rKnee: [3.2, 3.4], front: true },
          { x: -7.8, z: -15.6, hipY: 25.6, kneeY: 13.4, ankleY: 5.8, kneeZOff: -3.2, ankleZOff: -2.0, pawZOff: 0.0, rHip: [4.4, 5.2], rKnee: [3.1, 3.4], front: false },
          { x: 7.8, z: -15.6, hipY: 25.6, kneeY: 13.4, ankleY: 5.8, kneeZOff: -3.2, ankleZOff: -2.0, pawZOff: 0.0, rHip: [4.4, 5.2], rKnee: [3.1, 3.4], front: false },
        ];
        for (const lg of legs) {
          h.sculptBeastLeg({
            xHip: lg.x,
            zHip: lg.z,
            hipY: lg.hipY,
            kneeY: lg.kneeY,
            ankleY: lg.ankleY,
            kneeZOff: lg.kneeZOff,
            ankleZOff: lg.ankleZOff,
            pawZOff: lg.pawZOff,
            rHip: lg.rHip,
            rKnee: lg.rKnee,
            rLower: [2.7, 2.9],
            rAnkle: [2.6, 2.7],
            padH: 3,
            padRx: 3.3,
            padRz: 4.1,
            footStyle: 'paw',
            coatShade: (x, y, z, nx, ny, nz) => {
              if (y <= 4) return { color: T.obsidianDark(x, y, z), mat: 'fur' };
              if (y <= 8) return { color: T.coatShade(x, y, z), mat: 'fur' };
              return shadeLionCoat(x, y, z, nx, ny, nz);
            },
            padShade: T.pawPad,
            clawShade: T.clawIvory,
            coatMat: 'fur',
            padMat: 'eyelid_skin',
            clawMat: 'ashlar',
          });
          // Obsidian foreleg bracer plate or hind hock guard
          if (lg.front) {
            h.box(Math.round(lg.x) - 2, 7, Math.round(lg.z + lg.kneeZOff + 2), Math.round(lg.x) + 2, 13, Math.round(lg.z + lg.kneeZOff + 3), shadeObsidianScute, 'scale');
          }
          // Compact glowing flame tuft swept back off elbow / hock
          const tz = lg.z + lg.kneeZOff - 2.0;
          sculptFlamePlume(h, lg.x, lg.kneeY + 0.5, tz, lg.x, lg.kneeY - 2.5, tz - 3.6, 1.8, 0.9);
        }
      });

      // 2. HEAD: Massive blazing mane overlapping >= 14v over torso front shoulders + regal skull + Style B eye_luminous
      part('head', 'torso', [...HEAD_PIVOT], [-18, 16, 6], [18, 56, 48], 'fur', (h) => {
        // Thick muscular neck core seamlessly penetrating backward into torso chest (z = 11..31)
        h.sculptChain(
          [
            { x: 0, y: 31.2, z: 12.2, rx: 8.6, ry: 8.4, rz: 6.4, p: 2.2 },
            { x: 0, y: 33.4, z: 19.5, rx: 8.0, ry: 8.0, rz: 6.2, p: 2.2 },
            { x: 0, y: 35.8, z: 26.8, rx: 7.4, ry: 7.2, rz: 5.8, p: 2.2 },
          ],
          shadeLionCoat,
          'fur',
        );

        // Rear shoulder-draping blazing mane mass (reaches back to z ~ 8..9 over torso ending ~ 26.8 -> ~17v overlap!)
        h.sculptChunkyMane({
          cx: 0,
          cy: 32.8,
          cz: 17.8,
          rx: 12.6,
          ry: 11.8,
          rz: 8.4,
          tuftCount: 12,
          tuftR: 3.1,
          shadeFn: shadeManeInner,
          mat: 'fur',
        });

        // Main outer blazing ember mane crown wrapping neck, cheeks & chest bib
        h.sculptChunkyMane({
          cx: 0,
          cy: 34.8,
          cz: 24.4,
          rx: 11.8,
          ry: 11.4,
          rz: 7.2,
          tuftCount: 14,
          tuftR: 2.9,
          shadeFn: shadeManeOuter,
          mat: 'fur',
        });

        // Dramatic chest flame bib draping gracefully downward
        h.sculptChain(
          [
            { x: 0, y: 29.0, z: 27.6, rx: 8.2, ry: 6.2, rz: 4.4, p: 2.2 },
            { x: 0, y: 23.8, z: 26.4, rx: 5.8, ry: 4.8, rz: 3.6, p: 2.1 },
            { x: 0, y: 19.6, z: 24.8, rx: 3.2, ry: 2.8, rz: 2.5, p: 2.0 },
          ],
          shadeManeOuter,
          'fur',
        );

        // Swept crimson-orange-gold mane flame-lock plumes fanning back & upward
        const plumes = [
          [0, 43.2, 26.0, 0, 50.6, 16.5, 2.8, 1.0],
          [-5.5, 42.2, 25.5, -9.2, 48.4, 16.0, 2.5, 1.0],
          [5.5, 42.2, 25.5, 9.2, 48.4, 16.0, 2.5, 1.0],
          [-9.8, 39.0, 24.5, -14.8, 42.6, 14.2, 2.4, 1.0],
          [9.8, 39.0, 24.5, 14.8, 42.6, 14.2, 2.4, 1.0],
          [-11.2, 33.4, 24.0, -15.8, 33.2, 12.6, 2.4, 1.0],
          [11.2, 33.4, 24.0, 15.8, 33.2, 12.6, 2.4, 1.0],
          [-8.6, 26.8, 24.2, -12.6, 24.2, 14.8, 2.2, 1.0],
          [8.6, 26.8, 24.2, 12.6, 24.2, 14.8, 2.2, 1.0],
        ];
        for (const [x0, y0, z0, x1, y1, z1, r0, r1] of plumes) {
          sculptFlamePlume(h, x0, y0, z0, x1, y1, z1, r0, r1);
        }

        // Regal leonine cranium & powerful broad snout
        h.superEllipsoid(0, 38.2, 31.8, 7.8, 6.6, 6.2, 2.2, shadeLionCoat, 'fur');
        h.superEllipsoid(0, 38.4, 34.4, 7.5, 5.8, 4.6, 2.25, shadeLionCoat, 'fur');
        // Swept obsidian crown brow horns tucked behind upper brow ridge
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 5.0, y: 42.5, z: 31.8, rx: 1.6, ry: 1.6, rz: 1.8, p: 2.1 },
              { x: s * 6.8, y: 45.8, z: 27.6, rx: 1.2, ry: 1.2, rz: 1.4, p: 2.0 },
              { x: s * 7.6, y: 47.4, z: 24.2, rx: 0.9, ry: 0.9, rz: 1.0, p: 2.0 },
            ],
            shadeObsidianScute,
            'scale',
          );
          // Alert rounded lion ears rising cleanly at sides of crown
          h.ellipsoid(s * 6.2, 44.6, 30.0, 2.0, 2.6, 1.6, (x, y, z) => (
            z >= 30.8 ? { color: T.earInner(x, y, z), mat: 'fur' }
              : y >= 46.2 ? { color: T.obsidianDark(x, y, z), mat: 'fur' }
                : { color: T.coatMain(x, y, z), mat: 'fur' }
          ), 'fur');
        }

        // Broad square feline muzzle, nose bridge, whisker pads & wide dark nose pad
        h.superEllipsoid(0, 33.8, 39.2, 4.6, 3.6, 4.0, 2.3, (x, y, z, nx, ny, nz) => {
          if (z >= 40 && y <= 35 && Math.abs(x) >= 1.5) return { color: T.muzzlePad(x, y, z), mat: 'fur' };
          return shadeLionCoat(x, y, z, nx, ny, nz);
        }, 'fur');
        h.superEllipsoid(0, 34.4, 42.4, 3.5, 2.8, 2.6, 2.15, T.muzzlePad, 'fur');
        h.box(-2, 34, 44, 2, 36, 45, T.noseObsidian, 'eyelid_skin');
        h.point(0, 33, 44, T.noseObsidian, 'eyelid_skin');

        // Muscular lower jaw, symmetrical ivory fangs & fiery lion chin beard
        h.superEllipsoid(0, 30.4, 38.4, 3.8, 2.6, 4.2, 2.25, T.coatShade, 'fur');
        for (const s of [-1, 1]) {
          h.box(s * 2, 30, 42, s * 2, 32, 42, T.fangIvory, 'ashlar');
          h.point(s * 2, 31, 41, T.fangIvory, 'ashlar');
          h.point(s * 3, 31, 41, T.coatShade, 'fur');
        }
        sculptFlamePlume(h, 0, 28.8, 39.0, 0, 23.0, 34.0, 2.4, 1.0);

        // Style B bright molten gold-white luminous eyes (ID 33, decoupled from body emissive_rune!)
        h.placeForwardEyePair(EYE_CFG);
        // Round protruding outer eyelid corners naturally back into the lion brow & temples
        for (const s of [-1, 1]) {
          h.clearBox(s * 6, 37, 38, s * 7, 40, 38);
          h.point(s * 6, 39, 37, T.coatMain, 'fur');
          h.point(s * 6, 38, 37, T.coatMain, 'fur');
        }
      });

      // 3. TAIL: S-curved lion whip tail culminating in blazing flame plume w/ emissive_rune heart
      part('tail', 'torso', [0, 27, -20], [-10, 12, -58], [10, 44, -16], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 27.6, z: -18.5, rx: 3.1, ry: 3.0, rz: 3.0, p: 2.1 },
            { x: 0, y: 23.8, z: -27.5, rx: 2.5, ry: 2.5, rz: 2.6, p: 2.1 },
            { x: 0, y: 18.8, z: -37.2, rx: 2.2, ry: 2.2, rz: 2.3, p: 2.0 },
            { x: 0, y: 20.6, z: -45.2, rx: 2.3, ry: 2.3, rz: 2.3, p: 2.0 },
            { x: 0, y: 28.6, z: -49.5, rx: 2.5, ry: 2.5, rz: 2.6, p: 2.0 },
          ],
          (x, y, z, nx, ny, nz, t) => {
            if (t > 0.72) return { color: T.maneDeep(x, y, z), mat: 'fur' };
            return shadeLionCoat(x, y, z, nx, ny, nz);
          },
          'fur',
        );
        // Blazing layered lion tail-brush plume + hot molten ember core
        h.sculptChain(
          [
            { x: 0, y: 31.2, z: -50.6, rx: 3.8, ry: 4.0, rz: 3.8, p: 2.1 },
            { x: 0, y: 36.2, z: -52.8, rx: 3.6, ry: 3.8, rz: 3.6, p: 2.0 },
            { x: 0, y: 40.8, z: -54.0, rx: 1.8, ry: 2.4, rz: 1.8, p: 2.0 },
          ],
          (x, y, z, nx, ny, nz, t) => {
            if (t > 0.7) return { color: T.maneGoldTip(x, y, z), mat: 'fur' };
            if (t > 0.36) return { color: T.maneAmber(x, y, z), mat: 'fur' };
            return { color: T.maneOrange(x, y, z), mat: 'fur' };
          },
          'fur',
        );
        for (const s of [-1, 1]) {
          sculptFlamePlume(h, s * 1.4, 32.0, -51.0, s * 6.4, 38.6, -54.6, 2.0, 0.9);
          h.box(s * 3, 32, -52, s * 3, 34, -50, T.emberCore, 'emissive_rune');
        }
        h.box(-1, 33, -55, 1, 35, -54, T.emberHot, 'emissive_rune');
        h.box(-1, 33, -47, 1, 35, -47, T.emberCore, 'emissive_rune');
      });
    },
  });
}

export const DEFAULT_BOUNDS = Object.freeze({
  width: 1.008,
  height: 1.484,
  depth: 2.884,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.0, y: 1.48, z: 2.86 }),
    offset: Object.freeze({ x: 0, y: 0.74, z: -0.15 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 125000,
  maxTriangles: 85000,
  maxDrawCalls: 36,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.15, 1.5, 2.35]),
  targetOffset: Object.freeze([0, 0.72, 0.1]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'caldera_apex_predator',
  variantClassification: 'elemental_subspecies',
  habitatBiome: 'cinder_ash_caldera',
  threatTier: 'S',
  weaknessDamageType: 'water_slashing',
  sizeTier: 'large_beast',
  bodySizeM: 2.85,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  circadianHabit: 'nocturnal',
  sculptMode: 'ember_maned_apex',
});

export function buildVisual(ctx = {}) {
  return buildEmbermaneFlamelionRig(ASSET_ID, ctx);
}

export function build(ctx = {}) {
  return buildEmbermaneFlamelionRig(ASSET_ID, ctx);
}

const BASE_ENTRY = buildMegafaunaEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: NAME_ZH,
  nameEn: NAME_EN,
  lore: LORE_ZH,
  category: 'creature',
  rigCategory: 'quadruped',
  vs: VOXEL_SIZE,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: ['monster', 'subspecies', 'endgame', 'embermane_flamelion', 'flame_lion', 'quadruped'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  contractVersion: CONTRACT_VERSION,
  itemId: ITEM_ID,
  subCategory: 'endgame_subspecies_feline',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  colliders: COLLIDERS,
  budget: Object.freeze({
    ...BASE_ENTRY.budget,
    ...BUDGET,
  }),
  iconRecipe: ICON_RECIPE,
  creatureMeta: Object.freeze({
    ...BASE_ENTRY.creatureMeta,
    ...CREATURE_META,
  }),
  build,
  createInstance: BASE_ENTRY.createInstance,
});

export function createInstance(ctx = {}) {
  return BASE_ENTRY.createInstance(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
