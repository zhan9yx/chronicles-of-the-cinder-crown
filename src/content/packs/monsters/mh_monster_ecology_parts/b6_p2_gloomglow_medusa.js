/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_gloomglow_medusa.js
 * S5 Phase 2 (Wave P2F28 / Seat neon02) standalone V3.2 monster ecology module:
 * `c6_mhe_gloomglow_medusa` (pack_c6_mh_monster_ecology_parts).
 *
 * Gloomglow Drift Medusa (deep-cavern bioluminescent floating cnidarian) V3.2 sculpt:
 * - Domed bell-shaped dark indigo-violet umbrella (`bell_dome`) with 8 luminous
 *   cyan-violet radial veins, glowing central mana nucleus, and scalloped
 *   bioluminescent pulsing skirt (`bell_rim`).
 * - Central glowing frilled oral stalk (`oral_stalk`) and articulated feeding mouth
 *   (`jaw`) sculpted via `AnatomyLoft` (`axialProfile`, `loftSocketPlug`) and
 *   `OralSculpt` (`oral: mouth.meta`).
 * - Four multi-segment flexible trailing venomous tentacles
 *   (`tentacle_{FL,FR,BL,BR}_{0,1,2}` = 12 articulated tentacle bones) studded with
 *   paralytic cyan-magenta nematocyst beads, with tips grounded cleanly at `y = 0`.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'gel'`), dual LOD
 *   (`LOD0` / `LOD1`), and graceful pulsing drift animations (`idle`, `swim`, `pulse`,
 *   `run`, `dive`, `surface`, `attack`, `special`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ITEM_ID = 'c6_mhe_gloomglow_medusa';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE_M = 0.025;

const RIG_ACTIONS = Object.freeze([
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
  ...RIG_ACTIONS,
  'pulse',
]);

export const EYELESS_REASON = 'cnidarian_medusa';
export const EYE_SOCKETS = Object.freeze([]);
export const EYE_PROFILE = Object.freeze({
  eyeless: true,
  eyelessReason: EYELESS_REASON,
  eyeSockets: EYE_SOCKETS,
  pupilShape: 'None',
  nocturnalDilate: 0.0,
  nightGlow: 0.0,
  moodTint: 'none',
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'aquatic_swimmer',
  subClade: 'cnidarian',
  archetype: 'aquatic_swimmer',
  intelligenceTier: 'Instinct',
  dignityTier: 'WildPredator',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.02,
  speciesRigTarget: 'bell_pulse_glow',
  speciesClade: 'aquatic_swimmer',
  eyeMode: 'eyeless',
  eyelessReason: EYELESS_REASON,
  sourceVoxelSizeMeters: VOXEL_SIZE_M,
  bellPulseGlow: Object.freeze({
    targetBone: 'bell_dome',
    secondaryBones: Object.freeze(['bell_rim', 'oral_stalk']),
    coreColorHex: '#b0fffd',
    veinColorHex: '#3ef0eb',
    nucleusColorHex: '#f08cff',
    intensityRange: Object.freeze([0.25, 2.0]),
    pulseRateHzRange: Object.freeze([0.2, 4.0]),
    defaultHz: 1.7,
  }),
  channels: {
    eyelids: {
      socketRefs: ['C'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#7a6654',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0,
      eyeGlowHex: '#3ef0eb',
    },
  },
});

export const motionProfile = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  tailLag: 0.94,
  strideHz: 0.95,
  sway: 0.12,
  bob: 0.028,
  jawOpen: 0.34,
  curiosity: 0.10,
  availableActions: RIG_ACTIONS,
  intelligenceTier: 'Instinct',
  attackStyle: 'slime_body_slam',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'gel',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  speciesTaxonomy: SPECIES_TAXONOMY,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['bell_dome']),
      at: Object.freeze([0, -34 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const TENTACLE_DIRS = Object.freeze([
  { id: 'FL', sx: -1, sz: 1, angle: Math.PI * 0.25 },
  { id: 'FR', sx: 1, sz: 1, angle: -Math.PI * 0.25 },
  { id: 'BL', sx: -1, sz: -1, angle: Math.PI * 0.75 },
  { id: 'BR', sx: 1, sz: -1, angle: -Math.PI * 0.75 },
]);

function buildJointLimits() {
  const limits = {
    bell_rim: jointLimits('bell_rim', false, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.14, 0.14] }),
    oral_stalk: jointLimits('oral_stalk', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  };
  for (const { id } of TENTACLE_DIRS) {
    limits[`tentacle_${id}_0`] = jointLimits(`tentacle_${id}_0`, false, { rx: [-0.36, 0.36], ry: [-0.28, 0.28], rz: [-0.36, 0.36] });
    limits[`tentacle_${id}_1`] = jointLimits(`tentacle_${id}_1`, false, { rx: [-0.46, 0.46], ry: [-0.32, 0.32], rz: [-0.46, 0.46] });
    limits[`tentacle_${id}_2`] = jointLimits(`tentacle_${id}_2`, false, { rx: [-0.56, 0.56], ry: [-0.38, 0.38], rz: [-0.56, 0.56] });
  }
  return Object.freeze(limits);
}

const MEDUSA_JOINT_LIMITS = buildJointLimits();

const PALETTE = Object.freeze({
  indigoDeep: 0x1b143b,
  indigoMid: 0x2c2061,
  violetTranslucent: 0x45318c,
  violetLight: 0x674cc2,
  magentaGlow: 0xc94de8,
  cyanGlow: 0x3ef0eb,
  cyanCore: 0xb0fffd,
  nucleusCore: 0xf08cff,
  skirtEdge: 0x573ca6,
  stalkDeep: 0x362473,
  stalkGlow: 0x7b5ee0,
  tentacleDark: 0x281c54,
  tentacleMid: 0x4e399c,
  nematocystCyan: 0x3af5f0,
  nematocystMagenta: 0xd966f2,
  gum: 0x6b3a8a,
  palate: 0x4c2469,
  tongue: 0x9b5cc4,
});

function bellHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Horizontal oral-mouth loft profile for the central frilled manubrium stalk (z = -6..10).
const oralProfile = axialProfile([
  [-6, 19.0, 3.8, 4.2],
  [-2, 18.6, 4.4, 4.6],
  [2, 18.2, 4.2, 4.2],
  [6, 17.8, 3.2, 3.2],
  [9, 17.6, 2.0, 2.0],
]);

function shadeOralStalk(x, y, z, ny = 0) {
  if (Math.abs(x) <= 1 && ny > 0.35) return PALETTE.cyanGlow;
  if (y <= 16) return PALETTE.magentaGlow;
  if (y >= 28) return PALETTE.stalkGlow;
  return (Math.abs(x) + Math.abs(z)) % 4 === 0 ? PALETTE.stalkGlow : PALETTE.stalkDeep;
}

function shadeBellDome(x, y, z) {
  const r = Math.hypot(x, z);
  const angle = Math.atan2(z, x);
  // 8 luminous radial bioluminescent veins converging to apex
  const veinWave = Math.abs(Math.sin(angle * 4));
  const onVein = veinWave < 0.14 && r > 2.2;
  // Glowing central mana nucleus visible through upper-inner dome
  if (r <= 4.2 && y >= 37 && y <= 43) {
    return r <= 2.2 ? PALETTE.cyanCore : PALETTE.nucleusCore;
  }
  if (onVein) {
    return y >= 38 ? PALETTE.cyanGlow : PALETTE.magentaGlow;
  }
  if (y >= 44) return PALETTE.violetLight;
  if (y >= 36) return PALETTE.indigoMid;
  if (y <= 31) return PALETTE.violetTranslucent;
  return PALETTE.indigoDeep;
}

function resolveActionName(action) {
  if (action === 'pulse') return 'idle';
  return action;
}

export function buildVisual(ctx = {}) {
  const hinge = [0, 17, 2];
  const mouth = oralSculpt(oralProfile, {
    hinge,
    lip: (z) => 17.4 - Math.max(0, z - 2) * 0.05,
    tip: 9,
    baleen: false,
    skin: shadeOralStalk,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const oralPlug = loftSocketPlug(oralProfile, -2, -1, 0.34, 2);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    oral: { ...mouth.meta, back: 3, tip: 10 },
    limits: MEDUSA_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions: RIG_ACTIONS,
    lodStep: 2,
  });

  const part = sculptor(model);

  // 1. BELL DOME (`bell_dome`, parented to root, domed indigo-violet umbrella + central mana nucleus)
  part('bell_dome', 'root', [0, 34, 0], [-18, 28, -18], [18, 50, 18], (draw) => {
    for (let y = 29; y <= 48; y++) {
      const t = (y - 29) / 19; // 0 at base, 1 at dome crown
      const outerR = Math.max(1.5, Math.sin(Math.acos(Math.min(1, t * 0.96))) * 16.5);
      const innerR = Math.max(0, outerR - 3.2);
      const bound = Math.ceil(outerR);
      for (let x = -bound; x <= bound; x++) {
        for (let z = -bound; z <= bound; z++) {
          const r = Math.hypot(x, z);
          if (r <= outerR && (r >= innerR || y >= 45)) {
            draw.point(x, y, z, shadeBellDome(x, y, z));
          }
        }
      }
    }
    // Luminous central mana core suspended inside dome cavity
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dz = -3; dz <= 3; dz++) {
          const d = Math.hypot(dx, dy, dz);
          if (d <= 3.3) {
            const col = d <= 1.6 ? PALETTE.cyanCore : d <= 2.5 ? PALETTE.nucleusCore : PALETTE.magentaGlow;
            draw.point(dx, 36 + dy, dz, col);
          }
        }
      }
    }
  });

  // 2. BELL RIM (`bell_rim`, scalloped pulsing fluorescent umbrella skirt parented to `bell_dome`)
  part('bell_rim', 'bell_dome', [0, 29, 0], [-20, 22, -20], [20, 35, 20], (draw) => {
    // Nested inner collar (narrower & capped below y=33 to prevent coplanar z-fighting with bell_dome)
    draw.rod([[0, 28.5, 0, 4.4], [0, 32.5, 0, 4.4]], PALETTE.skirtEdge);
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const scallop = Math.sin(rad * 8);
      const rMid = 16.8 + scallop * 1.4;
      const yBot = Math.round(25.0 - scallop * 1.6);
      for (let y = yBot; y <= 32; y++) {
        for (let dr = -1; dr <= 1; dr++) {
          const r = rMid + dr;
          const x = Math.round(Math.cos(rad) * r);
          const z = Math.round(Math.sin(rad) * r);
          const isBottomFrill = y === yBot;
          const isRhopalia = isBottomFrill && scallop > 0.78;
          const col = isRhopalia
            ? PALETTE.cyanCore
            : isBottomFrill
              ? PALETTE.cyanGlow
              : y === yBot + 1
                ? PALETTE.magentaGlow
                : PALETTE.skirtEdge;
          draw.point(x, y, z, col);
        }
      }
    }
  });

  // 3. CENTRAL GLOWING ORAL STALK (`oral_stalk`, parented to `bell_dome`)
  part('oral_stalk', 'bell_dome', [0, 29, 0], [-7, 13, -8], [7, 36, 11], (draw) => {
    // Upper glowing stalk column connecting central nucleus down to oral mouth (stopped above y=20 to avoid jaw coplanar overlap)
    draw.rod(
      [
        [0, 33.0, 0, 3.0],
        [0, 27.5, 0, 3.4],
        [0, 22.0, 0, 3.5],
        [0, 19.5, 0, 3.1],
      ],
      shadeOralStalk,
    );
    // Sculpted oral mouth hood lofted with oralSculpt upper mask
    oralPlug.draw(draw.loft, PALETTE.stalkDeep);
    draw.loft(oralProfile, -2, 9, (x, y, z, v, u, depth) => {
      if (z >= 4 && z <= 8 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yRoof = 19 + (ax === 0 ? 2 : ax === 1 ? 1 : 0);
        if (y < yRoof) return null;
        if (y === yRoof) return ax <= 1 ? mouth.meta.palate : mouth.meta.gum;
      }
      return mouth.upper(x, y, z, v, u, depth);
    });
    for (let z = 0; z <= 3; z++) {
      for (let y = 15; y <= 20; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
  });

  // 4. ARTICULATED LOWER ORAL FEEDING LOBE (`jaw`, parented to `oral_stalk`)
  part('jaw', 'oral_stalk', hinge, [-5, 12, 0], [5, 19, 10], (draw) => {
    // Inset TMJ hinge pin across the jaw pivot to avoid coplanar face-fighting with oral_stalk
    draw.rod([[-1.0, 16.8, 2, 1.45], [1.0, 16.8, 2, 1.45]], mouth.meta.gum);
    draw.loft(oralProfile, 3, 9, (x, y, z, v, u, depth) => {
      if (z >= 4 && z <= 8 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const troughY = 15 - (ax === 0 ? 2 : ax === 1 ? 1 : 0);
        if (y > troughY) return null;
        if (y === troughY) return ax <= 1 ? mouth.meta.tongue : mouth.meta.gum;
      }
      return mouth.lower(x, y, z, v, u, depth);
    });
  });

  // 5-16. FOUR 3-SEGMENT FLEXIBLE VENOMOUS TENTACLES (`tentacle_{FL,FR,BL,BR}_{0,1,2}`), tips grounded at y = 0
  // Stepped/nested segment radii eliminate coplanar z-fighting at joints and thicken lower stems against LOD1 thinning.
  for (const { id, sx, sz } of TENTACLE_DIRS) {
    const baseX = sx * 9;
    const baseZ = sz * 9;
    const midX = sx * 11;
    const midZ = sz * 11;
    const lowX = sx * 9;
    const lowZ = sz * 9;
    const tipX = sx * 10;
    const tipZ = sz * 10;

    const seg0 = `tentacle_${id}_0`;
    const seg1 = `tentacle_${id}_1`;
    const seg2 = `tentacle_${id}_2`;

    // Upper ribbon tentacle segment (y = 17..28)
    part(
      seg0,
      'bell_rim',
      [baseX, 27, baseZ],
      [Math.min(baseX, midX) - 4, 16, Math.min(baseZ, midZ) - 4],
      [Math.max(baseX, midX) + 4, 29, Math.max(baseZ, midZ) + 4],
      (draw) => {
        draw.rod(
          [
            [baseX, 27.5, baseZ, 2.5],
            [(baseX + midX) * 0.5, 22.5, (baseZ + midZ) * 0.5, 2.2],
            [midX, 17.5, midZ, 2.05],
          ],
          (x, y) => (y >= 25 ? PALETTE.tentacleDark : y % 3 === 0 ? PALETTE.nematocystCyan : PALETTE.tentacleMid),
        );
      },
    );

    // Mid undulating venomous whip segment (y = 8..18), nested inside seg0 joint to prevent z-fighting
    part(
      seg1,
      seg0,
      [midX, 17, midZ],
      [Math.min(midX, lowX) - 4, 7, Math.min(midZ, lowZ) - 4],
      [Math.max(midX, lowX) + 4, 19, Math.max(midZ, lowZ) + 4],
      (draw) => {
        draw.rod(
          [
            [midX, 17.2, midZ, 1.75],
            [(midX + lowX) * 0.5 + sx * 0.8, 12.6, (midZ + lowZ) * 0.5 - sz * 0.5, 1.85],
            [lowX, 8.6, lowZ, 1.75],
          ],
          (x, y) => (y % 4 === 0 ? PALETTE.nematocystMagenta : PALETTE.tentacleMid),
        );
      },
    );

    // Lower trailing stinging tip with thickened >=2-voxel stem and glowing paralytic bulb grounded flush at y = 0
    part(
      seg2,
      seg1,
      [lowX, 8, lowZ],
      [Math.min(lowX, tipX) - 4, 0, Math.min(lowZ, tipZ) - 4],
      [Math.max(lowX, tipX) + 4, 10, Math.max(lowZ, tipZ) + 4],
      (draw) => {
        draw.rod(
          [
            [lowX, 8.2, lowZ, 1.5],
            [(lowX + tipX) * 0.5, 4.6, (lowZ + tipZ) * 0.5, 1.65],
            [tipX, 1.6, tipZ, 1.75],
          ],
          (x, y) => (y <= 2 ? PALETTE.nematocystCyan : y % 3 === 0 ? PALETTE.nematocystMagenta : PALETTE.tentacleMid),
        );
        // Solid paralytic glowing cnidocyte pad touching y = 0 cleanly across both LOD0 and LOD1
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
            const isCenter = Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
            draw.point(tipX + dx, 0, tipZ + dz, isCenter ? PALETTE.cyanCore : PALETTE.nematocystCyan);
            draw.point(tipX + dx, 1, tipZ + dz, PALETTE.nematocystCyan);
          }
        }
      },
    );
  }

  const handle = model.complete();
  const baseAnimate = handle.animate.bind(handle);

  // Graceful umbrella-pulse and phase-lagged trailing tentacle sway layered cleanly on top of aquatic rig
  handle.animate = (timeSec, action = 'idle', dtSec) => {
    const isPulse = action === 'pulse';
    const resolved = resolveActionName(action);
    const res = baseAnimate(timeSec, resolved, dtSec);
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const freq = isPulse
      ? 2.8
      : resolved === 'run' || resolved === 'attack' || resolved === 'special'
        ? 3.2
        : 1.7;
    const pulse = Math.sin(t * freq);

    const dome = handle.joints.bell_dome;
    if (dome?.position && dome?.pivotLocal && (resolved === 'attack' || resolved === 'special' || resolved === 'bank' || resolved === 'hit_flinch' || resolved === 'stagger')) {
      const minY = dome.pivotLocal.y - 0.015;
      if (dome.position.y < minY) dome.position.y = minY;
    }
    const rim = handle.joints.bell_rim;
    const rimNode = rim?.group ?? rim;
    if (rimNode?.scale?.set) {
      const ampXZ = isPulse ? 0.11 : 0.06;
      const ampY = isPulse ? 0.09 : 0.05;
      const sXZ = 1 + pulse * ampXZ;
      const sY = 1 - pulse * ampY;
      rimNode.scale.set(sXZ, sY, sXZ);
    }
    const swayScale = isPulse ? 1.35 : resolved === 'attack' || resolved === 'bank' || resolved === 'hit_flinch' ? 0.65 : 1.0;
    for (let i = 0; i < TENTACLE_DIRS.length; i++) {
      const { id, sx, sz } = TENTACLE_DIRS[i];
      const ph = i * 1.15;
      const n0 = handle.joints[`tentacle_${id}_0`]?.group ?? handle.joints[`tentacle_${id}_0`];
      const n1 = handle.joints[`tentacle_${id}_1`]?.group ?? handle.joints[`tentacle_${id}_1`];
      const n2 = handle.joints[`tentacle_${id}_2`]?.group ?? handle.joints[`tentacle_${id}_2`];
      if (n0?.rotation) {
        n0.rotation.x = Math.sin(t * freq - 0.3 + ph) * 0.14 * swayScale * sz;
        n0.rotation.z = Math.cos(t * freq - 0.3 + ph) * 0.14 * swayScale * sx;
      }
      if (n1?.rotation) {
        n1.rotation.x = Math.sin(t * freq - 0.9 + ph) * 0.2 * swayScale * sz;
        n1.rotation.z = Math.cos(t * freq - 0.9 + ph) * 0.2 * swayScale * sx;
      }
      if (n2?.rotation) {
        n2.rotation.x = Math.sin(t * freq - 1.5 + ph) * 0.26 * swayScale * sz;
        n2.rotation.z = Math.cos(t * freq - 1.5 + ph) * 0.26 * swayScale * sx;
      }
    }
    return res;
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
  handle.eyelessReason = EYELESS_REASON;
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.46, y: 0, z: -0.46 }),
  max: Object.freeze({ x: 0.46, y: 1.24, z: 0.46 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.44,
  height: 1.24,
  center: Object.freeze({ x: 0, y: 0.62, z: 0 }),
});

export function createInstance() {
  const inst = new IsekaiMonsterEcologyArchetypeBase({
    id: ITEM_ID,
    name: '幽荧浮母',
    nameEn: 'Gloomglow Drift Medusa',
    lore: '随地下潮湿气流与暗窟洋流漂浮的发光水母魔兽，穹顶钟状暗靛紫伞盖脉动着青紫荧光脉络，中央魔核与垂落分段毒触须泛着麻痹微光，击穿魔核即可令其坠落。',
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
  lore: '随地下潮湿气流与暗窟洋流漂浮的发光水母魔兽，穹顶钟状暗靛紫伞盖脉动着青紫荧光脉络，中央魔核与垂落分段毒触须泛着麻痹微光，击穿魔核即可令其坠落。',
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
  eyelessReason: EYELESS_REASON,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'large_beast',
    bodySizeM: 1.24,
    withersHeightM: 1.24,
    shoulderHeightM: 1.24,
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
