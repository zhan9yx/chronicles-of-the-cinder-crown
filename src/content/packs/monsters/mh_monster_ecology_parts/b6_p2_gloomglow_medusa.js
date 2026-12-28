/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_gloomglow_medusa.js
 * Wave-CR-03 clean rebuild using `mythicHumanoidRigKit.js` (`0.025m/v`).
 *
 * Asset: `c6_mhe_gloomglow_medusa` (幽荧浮母 / Gloomglow Drift Medusa)
 * Deep-cavern bioluminescent drift medusa (~1.25m tall x 0.95m wide):
 * - Sculptural translucent deep-indigo & royal-violet domed umbrella bell (`bell_dome`)
 *   built on `glass`/`glaze`/`scale`, ribbed with 8 luminous cyan-magenta radial veins
 *   (`emissive_rune` ID 18) converging into a radiant apical rosette and suspended core
 *   mana nucleus inside the hollow umbrella cavity.
 * - Double-tiered scalloped pulsing umbrella skirt (`bell_rim`) lined with ruffled inner
 *   violet curtains and glowing cyan rhopalia tips (`emissive_rune`).
 * - Graceful forward brow-mantle (`head`) housing **Style B piercing electric-aqua
 *   `eye_luminous` (ID 33)** pelagic ocelli framed by crisp dark indigo `eyelid_skin`
 *   (ID 31) orbits, 100% decoupled from body `emissive_rune` (ID 18).
 * - Central fluted glowing oral stalk (`oral_stalk`) and 4 articulated multi-curve
 *   trailing venomous tentacles (`tentacle_FL`, `tentacle_FR`, `tentacle_BL`,
 *   `tentacle_BR`) studded with cyan-magenta nematocyst beads, anchored flush at `y = 0`
 *   across both LOD0 and LOD1 (`rawPruned === 0`, 1 component per bone).
 * - Exposes `'pulse'` strictly via wrapper mapping to `'idle'` while keeping
 *   `RIG_DECLARED_ACTIONS` clean for `rig(...)`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  buildMythicHumanoidRig,
  computeForwardEyeSockets,
  createMythicExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/mythicHumanoidRigKit.js';

export const ITEM_ID = 'c6_mhe_gloomglow_medusa';
export const ASSET_ID = ITEM_ID;
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE_M = 0.025;
export const VOXEL_SIZE = VOXEL_SIZE_M;
export const VOXEL_SIZE_METERS = VOXEL_SIZE_M;
const VS = VOXEL_SIZE_M;

const MATERIAL_KEYS = Object.freeze([
  'glass',
  'glaze',
  'scale',
  'emissive_rune',
  'eye_luminous',
  'eyelid_skin',
  'skin_living',
]);

// Keep 'pulse' outside RIG_DECLARED_ACTIONS passed into rig(); expose via handle wrapper.
const RIG_DECLARED_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack',
  'special',
  'attack_bite',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const availableActions = Object.freeze([
  ...RIG_DECLARED_ACTIONS,
  'pulse',
]);
export const AVAILABLE_ACTIONS = availableActions;

export const EYELESS_REASON = null;
export const EYE_PROFILE = Object.freeze({
  eyeless: false,
  eyeMaterialKey: 'eye_luminous',
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.72,
  nightGlow: 0.96,
  moodTint: 'pelagic_aqua',
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'aquatic_swimmer',
  subClade: 'cnidarian',
  archetype: 'aquatic_swimmer',
  intelligenceTier: 'Instinct',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const HEAD_PIVOT = Object.freeze([0, 35, 10]);
const HEAD_LO = Object.freeze([-10, 29, 6]);
const HEAD_HI = Object.freeze([10, 42, 18]);

// zCornea = 15 is odd relative to evenLo(HEAD_LO[2]) = 6, so [14, 15] share one LOD1 bin.
// xStartAbs = 4, widthX = 2 places [-5,-4] and [4,5] symmetrically into LOD1 bins -3 and +2.
const EYE_SPEC = Object.freeze({
  xStartAbs: 4,
  yEven: 34,
  zCornea: 15,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
});

const PAL = Object.freeze({
  irisHex: 0x5ef8ff,
  glintHex: 0xffffff,
  lidHex: 0x160f30,
  browHex: 0x0e0922,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'luminous',
  irisHex: PAL.irisHex,
  eyelidHex: PAL.lidHex,
  pupilShape: 'GlowingCore',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMythicExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#160f30',
  lashHex: '#0e0922',
  lipHex: '#4f2f8a',
  backingHex: '#1a0e38',
  eyeGlow01: 0.96,
  eyeGlowHex: '#5ef8ff',
});
export const expressionSpec = EXPRESSION_SPEC;

export const motionProfile = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  tailLag: 0.9,
  strideHz: 0.95,
  sway: 0.11,
  bob: 0.002,
  breath: 0.002,
  jawOpen: 0.25,
  curiosity: 0.12,
  availableActions: RIG_DECLARED_ACTIONS,
  intelligenceTier: 'Instinct',
  attackStyle: 'slime_body_slam',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'gel',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  speciesTaxonomy: SPECIES_TAXONOMY,
});
export const MOTION_PROFILE = motionProfile;

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['bell_dome']),
      at: Object.freeze([0, -34 * VS, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});
export const MOTION_FIT = motionFit;

const TENTACLE_SPECS = Object.freeze([
  Object.freeze({ id: 'FL', sx: -1, sz: 1, angle: Math.PI * 0.72, rBase: 10.6 }),
  Object.freeze({ id: 'FR', sx: 1, sz: 1, angle: Math.PI * 0.28, rBase: 10.6 }),
  Object.freeze({ id: 'BL', sx: -1, sz: -1, angle: -Math.PI * 0.72, rBase: 10.6 }),
  Object.freeze({ id: 'BR', sx: 1, sz: -1, angle: -Math.PI * 0.28, rBase: 10.6 }),
]);

const MEDUSA_LIMITS = Object.freeze({
  bell_dome: jointLimits('bell_dome', true, { rx: [-0.20, 0.20], ry: [-0.22, 0.22], rz: [-0.20, 0.20], bend: 0.30 }),
  bell_rim: jointLimits('bell_rim', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.24 }),
  head: jointLimits('head', false, { rx: [-0.18, 0.18], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.30 }),
  oral_stalk: jointLimits('oral_stalk', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.24, 0.24], bend: 0.34 }),
  tentacle_FL: jointLimits('tentacle_FL', false, { rx: [-0.26, 0.26], ry: [-0.22, 0.22], rz: [-0.26, 0.26], bend: 0.38 }),
  tentacle_FR: jointLimits('tentacle_FR', false, { rx: [-0.26, 0.26], ry: [-0.22, 0.22], rz: [-0.26, 0.26], bend: 0.38 }),
  tentacle_BL: jointLimits('tentacle_BL', false, { rx: [-0.26, 0.26], ry: [-0.22, 0.22], rz: [-0.26, 0.26], bend: 0.38 }),
  tentacle_BR: jointLimits('tentacle_BR', false, { rx: [-0.26, 0.26], ry: [-0.22, 0.22], rz: [-0.26, 0.26], bend: 0.38 }),
});

const TONES = Object.freeze({
  indigoDeep: makeTone('silk', 0x1a1340, 0.016),
  indigoMid: makeTone('silk', 0x2c2068, 0.018),
  violetRich: makeTone('silk', 0x483194, 0.018),
  violetBright: makeTone('silk', 0x6f4fd1, 0.016),
  orchidRim: makeTone('silk', 0x8d52cc, 0.016),
  stalkDeep: makeTone('silk', 0x2f1e68, 0.016),
  stalkMid: makeTone('silk', 0x5d3ec2, 0.018),
  stalkTip: makeTone('silk', 0x9b5be8, 0.016),
  tentacleDark: makeTone('ashlar', 0x22174a, 0.015),
  tentacleMid: makeTone('ashlar', 0x4b3498, 0.016),
  tentacleLight: makeTone('ashlar', 0x764ed4, 0.015),
  maskIndigo: makeTone('silk', 0x261a57, 0.014),
  maskRim: makeTone('silk', 0x573ab0, 0.014),
  runeCyan: makeTone('ashlar', 0x3ef2ee, 0.012),
  runeAquaCore: makeTone('ashlar', 0xc2ffff, 0.010),
  runeMagenta: makeTone('ashlar', 0xd654f0, 0.014),
  runeOrchid: makeTone('ashlar', 0xf39cff, 0.012),
});

const BELL_GLASS = makeSegmentedShader({
  lit: () => TONES.violetBright,
  main: () => TONES.indigoMid,
  shade: () => TONES.indigoDeep,
  litThreshold: 0.42,
  shadeThreshold: -0.15,
  mat: 'glass',
});

const SKIRT_GLAZE = makeSegmentedShader({
  lit: () => TONES.orchidRim,
  main: () => TONES.violetRich,
  shade: () => TONES.indigoMid,
  litThreshold: 0.35,
  shadeThreshold: -0.25,
  mat: 'glaze',
});

const MASK_SHADE = makeSegmentedShader({
  lit: () => TONES.maskRim,
  main: () => TONES.maskIndigo,
  shade: () => TONES.indigoDeep,
  litThreshold: 0.38,
  shadeThreshold: -0.22,
  mat: 'glaze',
});

const STALK_SHADE = makeSegmentedShader({
  lit: () => TONES.stalkTip,
  main: () => TONES.stalkMid,
  shade: () => TONES.stalkDeep,
  litThreshold: 0.36,
  shadeThreshold: -0.25,
  mat: 'scale',
});

const TENTACLE_SHADE = makeSegmentedShader({
  lit: () => TONES.tentacleLight,
  main: () => TONES.tentacleMid,
  shade: () => TONES.tentacleDark,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'scale',
});

function resolveActionName(action) {
  if (String(action || '').toLowerCase() === 'pulse') return 'idle';
  return action;
}

export function buildVisual(ctx = {}) {
  const headLoZEven = evenLo(HEAD_LO[2]);
  const zCornea = (EYE_SPEC.zCornea - headLoZEven) % 2 === 1 ? EYE_SPEC.zCornea : EYE_SPEC.zCornea + 1;
  let activeIsPulse = false;

  const animateWithPulse = (handle, t, clip, actionT) => {
    const isPulse = activeIsPulse;
    const dome = handle.joints.bell_dome;
    const rim = handle.joints.bell_rim;
    const stalk = handle.joints.oral_stalk;
    const head = handle.joints.head;
    const freq = isPulse ? 3.2 : (clip === 'swim' || clip === 'run' || clip === 'special' ? 2.8 : 1.6);
    const pulse = Math.sin((isPulse ? actionT : t) * freq);

    if (dome) {
      if (clip === 'special' || clip === 'attack') {
        dome.rotation.x = 0.14 * Math.sin(actionT * 3.8);
        dome.rotation.y = 0.16 * Math.cos(actionT * 2.4);
      } else if (clip === 'dive' || clip === 'swim' || clip === 'run') {
        dome.rotation.x = 0.12 + 0.05 * pulse;
      } else {
        dome.rotation.x = 0.03 * Math.sin(t * 0.9);
        dome.rotation.y = 0.05 * Math.sin(t * 0.6);
      }
    }
    const rimObj = rim?.object3D || rim?.group || rim;
    if (rimObj?.scale?.set) {
      const ampXZ = isPulse ? 0.10 : clip === 'special' ? 0.08 : 0.045;
      const ampY = isPulse ? 0.07 : 0.035;
      rimObj.scale.set(1 + pulse * ampXZ, 1 - pulse * ampY, 1 + pulse * ampXZ);
    }
    if (stalk) {
      stalk.rotation.x = 0.10 * Math.sin(t * freq - 0.5);
      stalk.rotation.z = 0.08 * Math.cos(t * freq - 0.4);
    }
    if (head) {
      head.rotation.y = clip === 'special' ? 0.14 * Math.sin(actionT * 3.2) : 0.04 * Math.sin(t * 0.8);
    }
    const swayAmp = isPulse ? 0.12 : clip === 'special' ? 0.14 : clip === 'swim' || clip === 'run' ? 0.10 : 0.06;
    const tentJoints = [];
    for (let i = 0; i < TENTACLE_SPECS.length; i += 1) {
      const { id, sx, sz } = TENTACLE_SPECS[i];
      const j = handle.joints[`tentacle_${id}`];
      if (!j) continue;
      const ph = i * 1.15;
      j.rotation.x = Math.sin(t * freq - 0.6 + ph) * swayAmp * sz;
      j.rotation.z = Math.cos(t * freq - 0.6 + ph) * swayAmp * sx;
      tentJoints.push(j);
    }
    for (const j of [dome, stalk, head, ...tentJoints]) {
      j?.object3D?.rotation?.set?.(j.rotation.x, j.rotation.y, j.rotation.z);
    }
  };

  const rigCtx = Array.isArray(ctx?.availableActions)
    ? { ...ctx, availableActions: ctx.availableActions.filter((a) => a !== 'pulse') }
    : ctx;

  const handle = buildMythicHumanoidRig({
    id: ITEM_ID,
    voxelSizeMeters: VS,
    archetype: 'floating_ethereal',
    ctx: rigCtx,
    motionProfile,
    motionFit,
    availableActions: RIG_DECLARED_ACTIONS,
    limits: MEDUSA_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    extraAnimate: animateWithPulse,
    sculpt(part) {
      // 1. Sculptural translucent domed umbrella bell (`bell_dome`) + 8 radial glow veins + mana nucleus
      part('bell_dome', 'root', [0, 34, 0], [-18, 28, -18], [18, 50, 18], 'glass', (h) => {
        for (let y = 29; y <= 48; y += 1) {
          const t = (y - 29) / 19;
          // Graceful curved bell contour with slight inward lower lip tuck
          const arch = Math.sin(Math.acos(Math.min(1, t * 0.96)));
          const flute = 1 + 0.045 * Math.cos(t * Math.PI);
          const outerR = Math.max(2.0, arch * 16.0 * flute);
          const innerR = Math.max(0, outerR - (y >= 44 ? 16.5 : 3.2));
          const b = Math.ceil(outerR + 0.6);
          for (let z = -b; z <= b; z += 1) {
            for (let x = -b; x <= b; x += 1) {
              const r = Math.hypot(x, z);
              if (r > outerR || r < innerR) continue;
              const angle = Math.atan2(z, x);
              const vein = Math.abs(Math.sin(angle * 4)) < 0.14 && r > 2.2;
              if (vein) {
                const isApex = y >= 45 || r <= 3.6;
                h.point(x, y, z, isApex ? TONES.runeAquaCore : y >= 37 ? TONES.runeCyan : TONES.runeMagenta, 'emissive_rune');
              } else {
                const mat = y >= 44 ? 'glaze' : 'glass';
                h.point(x, y, z, BELL_GLASS(x, y, z, x / outerR, t, z / outerR).color, mat);
              }
            }
          }
        }
        // Radiant apical crown jewel & suspended internal mana nucleus linked cleanly to dome roof
        h.sculptChain(
          [
            { x: 0, y: 47.0, z: 0, rx: 2.8, ry: 2.4, rz: 2.8, p: 2.1 },
            { x: 0, y: 41.0, z: 0, rx: 3.0, ry: 3.2, rz: 3.0, p: 2.1 },
            { x: 0, y: 35.6, z: 0, rx: 3.6, ry: 3.4, rz: 3.6, p: 2.0 },
          ],
          (x, y, z) => {
            const d = Math.hypot(x, y - 36, z);
            if (y >= 46) return TONES.runeAquaCore;
            if (d <= 2.0) return TONES.runeAquaCore;
            if (d <= 3.2) return TONES.runeOrchid;
            return TONES.runeMagenta;
          },
          'emissive_rune',
        );
        // Inner vertical bridge to keep nucleus & central dome arch smoothly united at LOD1
        h.cylinderY(0, 31, 35, 0, 2.8, 2.8, STALK_SHADE, 'scale');
      });

      // 2. Scalloped pulsing umbrella skirt (`bell_rim`) with cyan rhopalia glow-nodes
      part('bell_rim', 'bell_dome', [0, 29, 0], [-20, 21, -20], [20, 35, 20], 'glaze', (h) => {
        // Solid central collar tying rim continuously into bell dome underside
        h.cylinderY(0, 27, 33, 0, 4.6, 4.6, STALK_SHADE, 'scale');
        // 4 radial inner struts uniting skirt ring cleanly to central collar (1 component at LOD0 & LOD1)
        for (const [dx, dz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
          h.sculptChain(
            [
              { x: 0, y: 29.8, z: 0, rx: 2.2, ry: 2.0, rz: 2.2, p: 2.1 },
              { x: dx * 11.4, y: 29.4, z: dz * 11.4, rx: 2.1, ry: 2.0, rz: 2.1, p: 2.1 },
            ],
            SKIRT_GLAZE,
            'glaze',
          );
        }
        // Double-layered undulating scalloped skirt ring (8 flowing lappets, 1-deg continuous 6-connected)
        for (let deg = 0; deg < 360; deg += 1) {
          const rad = (deg * Math.PI) / 180;
          const scallop = Math.sin(rad * 8);
          const rMid = 16.0 + scallop * 1.3;
          const yBot = Math.round(25.0 - scallop * 1.5);
          for (let y = yBot; y <= 31; y += 1) {
            for (let dr = -1.2; dr <= 1.2; dr += 0.6) {
              const r = rMid + dr;
              const x = Math.round(Math.cos(rad) * r);
              const z = Math.round(Math.sin(rad) * r);
              if (y === yBot) {
                const col = scallop > 0.72 ? TONES.runeAquaCore : TONES.runeCyan;
                h.point(x, y, z, col, 'emissive_rune');
              } else if (y === yBot + 1 && dr > 0.5) {
                h.point(x, y, z, TONES.runeMagenta, 'emissive_rune');
              } else {
                h.point(x, y, z, SKIRT_GLAZE(x, y, z, Math.cos(rad), 0, Math.sin(rad)).color, y >= 30 ? 'glass' : 'glaze');
              }
            }
          }
        }
      });

      // 3. Forward pelagic brow-mantle (`head`) blended seamlessly into curved bell face
      part('head', 'bell_dome', HEAD_PIVOT, HEAD_LO, HEAD_HI, 'glaze', (h) => {
        // Curved organic mantle dome hugging the bell curvature (zero boxy visor, flatEndCap < 0.30)
        h.ellipsoid(0, 35.4, 10.6, 8.2, 4.6, 5.0, MASK_SHADE, 'glaze');
        h.sculptChain(
          [
            { x: 0, y: 39.2, z: 10.4, rx: 2.0, ry: 1.6, rz: 2.2, p: 2.0 },
            { x: 0, y: 35.4, z: 14.6, rx: 1.6, ry: 2.4, rz: 1.8, p: 2.0 },
            { x: 0, y: 32.0, z: 13.4, rx: 2.0, ry: 1.5, rz: 1.8, p: 2.0 },
          ],
          () => TONES.indigoDeep,
          'scale',
        );
        // Subtle swept side mantle cheeks hugging bell rim organically
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 6.4, y: 35.8, z: 12.2, rx: 1.8, ry: 2.2, rz: 2.0, p: 2.05 },
              { x: s * 8.4, y: 33.0, z: 9.8, rx: 1.5, ry: 1.6, rz: 1.8, p: 2.05 },
            ],
            MASK_SHADE,
            'glaze',
          );
        }
        // Style B piercing electric-aqua `eye_luminous` (ID 33) framed cleanly in `eyelid_skin` (ID 31)
        // ZERO emissive_rune inside or bordering the eye sockets!
        h.placeForwardEyePair({
          xStartAbs: EYE_SPEC.xStartAbs,
          yEven: EYE_SPEC.yEven,
          zCornea,
          widthX: EYE_SPEC.widthX,
          heightY: EYE_SPEC.heightY,
          depthZ: EYE_SPEC.depthZ,
          eyeStyle: 'luminous',
          irisHex: PAL.irisHex,
          glintHex: PAL.glintHex,
          lidHex: PAL.lidHex,
          browHex: PAL.browHex,
        });
      });

      // 4. Central fluted glowing oral manubrium stalk (`oral_stalk`) cascading under bell
      part('oral_stalk', 'bell_dome', [0, 29, 0], [-8, 10, -8], [8, 34, 8], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 31.4, z: 0, rx: 3.4, ry: 2.6, rz: 3.4, p: 2.05 },
            { x: 0, y: 24.4, z: 0.4, rx: 3.8, ry: 3.0, rz: 3.8, p: 2.1 },
            { x: 0, y: 17.6, z: -0.4, rx: 4.2, ry: 2.8, rz: 4.2, p: 2.15 },
            { x: 0, y: 12.6, z: 0.2, rx: 2.4, ry: 1.9, rz: 2.4, p: 2.05 },
          ],
          (x, y, z, nx, ny, nz) => {
            const twist = Math.sin(y * 0.45 + Math.atan2(z, x) * 4);
            if (twist > 0.72 && y <= 25 && y >= 13) {
              return { color: y <= 16 ? TONES.runeMagenta : TONES.runeCyan, mat: 'emissive_rune' };
            }
            return STALK_SHADE(x, y, z, nx, ny, nz);
          },
          'scale',
        );
        // 4 swirling ruffled oral petal ribbons clinging along stalk flanks
        for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          h.sculptChain(
            [
              { x: dx * 3.0, y: 27.0, z: dz * 3.0, rx: 1.3, ry: 1.6, rz: 1.3, p: 2.1 },
              { x: dx * 4.4 - dz * 1.4, y: 19.6, z: dz * 4.4 + dx * 1.4, rx: 1.5, ry: 1.8, rz: 1.5, p: 2.1 },
              { x: dx * 2.8, y: 13.6, z: dz * 2.8, rx: 1.2, ry: 1.4, rz: 1.2, p: 2.1 },
            ],
            (_x, y) => (y <= 15 ? TONES.stalkTip : TONES.stalkMid),
            'glass',
          );
        }
      });

      // 5. Four articulated sinuous helical trailing tentacles anchored flush at y = 0..2
      for (let ti = 0; ti < TENTACLE_SPECS.length; ti += 1) {
        const { id, sx, sz, angle, rBase } = TENTACLE_SPECS[ti];
        const swirl = ti % 2 === 0 ? 1 : -1;
        const bx = Math.cos(angle) * rBase;
        const bz = Math.sin(angle) * rBase;
        // True tangential helical S-curve reads gracefully from FRONT (+Z), SIDE (+X), and 3/4!
        const mx1 = Math.cos(angle + swirl * 0.28) * (rBase + 2.4);
        const mz1 = Math.sin(angle + swirl * 0.28) * (rBase + 2.4);
        const mx2 = Math.cos(angle - swirl * 0.24) * (rBase - 1.6);
        const mz2 = Math.sin(angle - swirl * 0.24) * (rBase - 1.6);
        const tx = Math.cos(angle + swirl * 0.08) * (rBase + 0.6);
        const tz = Math.sin(angle + swirl * 0.08) * (rBase + 0.6);

        const loX = Math.floor(Math.min(bx, mx1, mx2, tx) - 4);
        const hiX = Math.ceil(Math.max(bx, mx1, mx2, tx) + 4);
        const loZ = Math.floor(Math.min(bz, mz1, mz2, tz) - 4);
        const hiZ = Math.ceil(Math.max(bz, mz1, mz2, tz) + 4);

        part(`tentacle_${id}`, 'bell_rim', [Math.round(bx), 28, Math.round(bz)], [loX, 0, loZ], [hiX, 31, hiZ], 'scale', (h) => {
          h.sculptChain(
            [
              { x: bx, y: 28.8, z: bz, rx: 2.35, ry: 2.0, rz: 2.35, p: 2.1 },
              { x: mx1, y: 21.0, z: mz1, rx: 2.05, ry: 1.9, rz: 2.05, p: 2.1 },
              { x: mx2, y: 11.4, z: mz2, rx: 1.85, ry: 1.8, rz: 1.85, p: 2.1 },
              { x: tx, y: 2.4, z: tz, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.1 },
            ],
            (x, y, z, nx, ny, nz) => {
              const band = Math.round(y) % 5;
              if (band === 0 && y >= 5 && y <= 24) {
                return { color: y % 2 === 0 ? TONES.runeCyan : TONES.runeMagenta, mat: 'emissive_rune' };
              }
              return TENTACLE_SHADE(x, y, z, nx, ny, nz);
            },
            'scale',
          );
          // Spaced glowing paralytic nematocyst beads along curved outer ribbon
          for (const [ny, px, pz, col] of [
            [23, mx1 + sx * 1.2, mz1 + sz * 0.7, TONES.runeCyan],
            [16, (mx1 + mx2) * 0.5 + sx * 0.5, (mz1 + mz2) * 0.5 + sz * 0.8, TONES.runeMagenta],
            [9, mx2 - sx * 0.9, mz2 - sz * 0.8, TONES.runeAquaCore],
          ]) {
            h.ellipsoid(px, ny, pz, 1.35, 1.25, 1.35, () => col, 'emissive_rune');
          }
          // Graceful tapered luminous lotus-bulb anchor flush at y = 0..2 across LOD0 & LOD1
          h.cylinderY(
            tx,
            0,
            2,
            tz,
            2.15,
            2.15,
            (x, y, z) => {
              const d = Math.hypot(x - tx, z - tz);
              if (y === 0 && d <= 1.1) return { color: TONES.runeAquaCore, mat: 'emissive_rune' };
              if (y <= 1) return { color: TONES.runeCyan, mat: 'emissive_rune' };
              return TENTACLE_SHADE(x, y, z, 0, 1, 0);
            },
            'glaze',
          );
        });
      }
    },
  });

  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec = 0, action = 'idle', dtSec) => {
    const prev = activeIsPulse;
    activeIsPulse = String(action || '').toLowerCase() === 'pulse';
    try {
      return baseAnimate(timeSec, resolveActionName(action), dtSec);
    } finally {
      activeIsPulse = prev;
    }
  };

  if (typeof handle.bindMotion === 'function') {
    const baseBind = handle.bindMotion.bind(handle);
    handle.bindMotion = (opts = {}) => {
      const ctrl = baseBind(opts);
      if (ctrl && typeof ctrl.setAction === 'function') {
        const baseSet = ctrl.setAction.bind(ctrl);
        ctrl.setAction = (action, ...rest) => baseSet(resolveActionName(action), ...rest);
      }
      return ctrl;
    };
  }

  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
  handle.eyeless = false;
  handle.eyelessReason = null;
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.475, y: 0, z: -0.475 }),
  max: Object.freeze({ x: 0.475, y: 1.25, z: 0.475 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.44,
  height: 1.25,
  center: Object.freeze({ x: 0, y: 0.625, z: 0 }),
});

export function createInstance() {
  const inst = new IsekaiMonsterEcologyArchetypeBase({
    id: ITEM_ID,
    name: '幽荧浮母',
    nameEn: 'Gloomglow Drift Medusa',
    lore: '随地下潮湿气流与暗窟洋流漂浮的发光水母魔兽，穹顶钟状暗靛紫半透明伞盖脉动着八道青紫荧光脉络，前冠生有一对幽蓝发光单眼，中央魔核与垂落毒触须泛着麻痹微光，击穿魔核即可令其坠落。',
    tags: ['monster', 'ecology', 'cnidarian', 'gloomglow_medusa', 'floating_core', 'bioluminescent'],
    icon: `icon_${ITEM_ID}`,
    rigCategory: 'serpentine_aquatic',
    voxelSize: VOXEL_SIZE_M,
    combatStats: {
      level: 8,
      maxHp: 112,
      ac: 16,
      speed: 6.5,
      abilities: { STR: 10, DEX: 16, CON: 14, INT: 5, WIS: 12, CHA: 11 },
      actions: ['attack', 'special', 'attack_bite', 'attack_tail_sweep'],
      xpReward: 510,
    },
    primaryStratumIndex: 4,
    habitatStrata: ['fungal_glowforest_dome', 'subterranean_mist_grotto'],
    dietCategory: 'mana_parasite',
    trophicTier: 3,
    preyIds: ['cave_glow_moth', 'mana_spores'],
    predatorIds: ['abyss_lantern_shark'],
    circadianHabit: 'mana_tide_cycle',
    magicStoneTier: 'B',
    ecologicalWeaknesses: [
      {
        id: 'wk_medusa_pierce_nucleus',
        mechanismType: 'piercing_fire_core_burst',
        triggerTags: ['piercing', 'fire', 'ranged'],
        requiredToolOrElement: 'piercing_fire',
        checkSkill: '自然',
        checkDc: 14,
        damageMultiplier: 1.65,
      },
    ],
  });
  inst.sizeTier = 'large_beast';
  return inst;
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.c6_mh_ecology.${ITEM_ID}.name`,
  i18nLoreKey: `pack.c6_mh_ecology.${ITEM_ID}.lore`,
  name: '幽荧浮母',
  nameEn: 'Gloomglow Drift Medusa',
  lore: '随地下潮湿气流与暗窟洋流漂浮的发光水母魔兽，穹顶钟状暗靛紫半透明伞盖脉动着八道青紫荧光脉络，前冠生有一对幽蓝发光单眼，中央魔核与垂落毒触须泛着麻痹微光，击穿魔核即可令其坠落。',
  category: 'monster',
  subCategory: 'floating_cnidarian_monster',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  craftTier: MASTER,
  rigCategory: 'serpentine_aquatic',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze([
    'monster',
    'ecology',
    'cnidarian',
    'gloomglow_medusa',
    'floating_core',
    'bioluminescent',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeProfile: EYE_PROFILE,
  eyelessReason: null,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile,
  motionFit,
  availableActions,
  budget: Object.freeze({
    category: 'monster',
    geometryMode: 'greedy_micro_voxel',
    voxelSizeMeters: VOXEL_SIZE_M,
    sharedMaterialKeys: Object.freeze([...MATERIAL_KEYS]),
    usesSmoothPrimitives: false,
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'large_beast',
    bodySizeM: 1.25,
    withersHeightM: 1.25,
    shoulderHeightM: 1.25,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
