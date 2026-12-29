/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_gobi_longleg_jerboa.js
 * Session 5 Phase 2 - Wave P2F20 Seat neon03:
 * `c10_amb_gobi_longleg_jerboa` (packId: `pack_c10_ambient_wildlife_and_critters`)
 * 戈壁长腿跳鼠 / Gobi Long-Legged Desert Jerboa.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Agile nocturnal desert jerboa lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across the rounded sandy-ochre body with
 *   snow-white underbelly, compact blunt snout, oversized upright translucent-pink
 *   desert ears (`ear_L`, `ear_R`), and large glossy nocturnal dark eyes.
 * - Tiny tucked forepaws (`arm_{L,R}_upper -> arm_{L,R}_lower`) held neatly at
 *   the white chest, elongated spring-loaded bipedal hopping hind legs
 *   (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`) strictly grounded at
 *   `y = 0` (`groundOffsetY = 0`), and a very long 3-segment counterbalancing tail
 *   (`tail_1 -> tail_2 -> tail_3`) tipped with a signature black-and-white flag tuft.
 * - Articulated nibbling rodent jaw carved via `oralSculpt` (`oral: mouth.meta`)
 *   with chisel incisors and bipedal `motionFit` (`preset: 'humanoid'`, L/R
 *   contacts + `muzzle` anchor).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_gobi_longleg_jerboa';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE = 0.005; // 5mm per voxel (~0.25m tall at ear tips, ~0.39m nose-to-tail-tuft)

/* ============================================================================
 * 1. Coherent Gobi Desert Jerboa Fur & Anatomy Palettes
 * ========================================================================== */

const FUR_SAND = paint('fur', 0xd6b078);
const FUR_OCHRE = paint('fur', 0xb88b52);
const FUR_BUFF = paint('fur', 0xe6c896);
const FUR_WHITE = paint('fur', 0xf6f3ea);
const TUFT_BLACK = paint('fur', 0x1c1a1c);
const EAR_PINK = paint('fur', 0xe8b2a8);
const LEG_SAND = paint('fur', 0xd8a888);
const NOSE_PINK = 0xe29292;
const EYE_BLACK = 0x141216;
const EYE_IRIS_GOLD = 0xf5b82e;
const EYE_IRIS_AMBER = 0xd9961e;
const EYE_GLINT = 0xfff5d6;
const INCISOR_WHITE = 0xf8f5eb;
const CLAW_DARK = paint('plaster', 0x56463c);

const ORAL_GUM = 0xc27078;
const ORAL_PALATE = 0xd6848c;
const ORAL_TONGUE = 0xe8949c;

/* ============================================================================
 * 2. Bipedal Hopping Motion Profile, Contact Fit & Action Repertoire
 * ========================================================================== */

export const NIGHT_EYE_STYLE = Object.freeze({
  mode: 'luminous_iris_ring',
  ringHex: '#f5b82e',
  catchlightHex: '#fff5d6',
  maxPupilFillRatio: 0.60,
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
  nightEyeStyle: NIGHT_EYE_STYLE,
});
export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.03,
        0.005,
        0.015
      ],
      "max": [
        -0.025,
        0.02,
        0.03
      ]
    },
    "center": [
      -0.0275,
      0.0125,
      0.0225
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.005,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5b82e",
    "eyelidHex": "#d8ba8c",
    "nocturnal": true,
    "nearLodMode": "option_2",
    "farLodMode": "option_1",
    "corneaMaterialId": 30,
    "eyelidMaterialId": 31,
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b82e",
      "catchlightHex": "#fff5d6",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03,
        0.005,
        0.015
      ],
      "max": [
        0.035,
        0.02,
        0.03
      ]
    },
    "center": [
      0.0325,
      0.0125,
      0.0225
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.005,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5b82e",
    "eyelidHex": "#d8ba8c",
    "nocturnal": true,
    "nearLodMode": "option_2",
    "farLodMode": "option_1",
    "corneaMaterialId": 30,
    "eyelidMaterialId": 31,
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b82e",
      "catchlightHex": "#fff5d6",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'rodent_lagomorph',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
  nightEyeStyle: NIGHT_EYE_STYLE,
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.005,
  speciesRigTarget: 'gobi_jerboa',
  speciesClade: 'rodent_lagomorph',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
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
      eyeGlow01: 0.55,
      eyeGlowHex: '#e8b24c',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'forage',
  strideHz: 2.65,
  sway: 0.032,
  lateral: 0.014,
  counter: 0.056,
  tailLag: 0.64,
  crestLag: 0.28,
  breathHz: 1.1,
  breath: 0.014,
  curiosity: 0.38,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.28,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'digitigrade_biped',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Elongated bipedal hopping feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.005 = -0.01m)
const SOLE_Y_M = Number((-2 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((5 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-1.0 * VOXEL_SIZE).toFixed(5)), Number((10 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Rounded Jerboa Axial Profile (Tail Base -> Plump Body -> Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-14, 21.0, 4.2, 4.0],
  [-8, 24.0, 8.6, 8.2],
  [0, 26.5, 9.2, 8.6],
  [7, 29.0, 7.6, 7.2],
  [12, 31.5, 7.4, 6.8],
  [17, 30.8, 4.8, 4.2],
  [20, 30.0, 2.6, 2.4],
]);

const MOUTH_LIP = (z) => 29.4 - Math.max(0, (z - 14) * 0.05);

function shadeJerboaCoat(x, y, z, v, u) {
  // Bright snow-white ventral belly, chest, and lower cheeks
  if (v < -0.18) return FUR_WHITE(x, y, z);
  // Warm buff-sand flanks grading to ochre-ticked dorsal back
  const grain = Math.sin(x * 0.9 + z * 0.65);
  if (v > 0.25 && grain > 0.35) return FUR_OCHRE(x, y, z);
  if (Math.abs(u) > 0.6) return FUR_BUFF(x, y, z);
  return FUR_SAND(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Elongated Hopping Legs, Giant Desert Ears, Flag Tail)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = shadeFn(px, py, pz, t);
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Gobi Long-Legged Desert Jerboa Rig Builder (Lazy)
 * ========================================================================== */

export function build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 29, 11],
    lip: MOUTH_LIP,
    tip: 20,
    skin: shadeJerboaCoat,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToHeadPlug = loftSocketPlug(BODY_PROFILE, 10, 1, 0.24, 2);
  const headToTorsoPlug = loftSocketPlug(BODY_PROFILE, 10, -1, 0.24, 2);
  const tail1ToTorsoPlug = loftSocketPlug(BODY_PROFILE, -12, 1, 0.24, 2);

  const jerboaLimits = {
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  };
  const builder = rig(ASSET_ID, VOXEL_SIZE, 'biped', ctx, {
    limits: jerboaLimits,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 13, tip: 20 },
    solve(n, t, clip) {
      const isHop =
        clip === 'hop' ||
        clip === 'run' ||
        clip === 'special' ||
        clip === 'attack_pounce';
      const isNibble = clip === 'graze' || clip === 'attack_bite';

      if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name === 'ear_R' ? 1 : -1;
        if (isHop) {
          n.rotation.x -= 0.34;
        } else {
          n.rotation.y += s * 0.2 * Math.sin(t * 2.5 + (s > 0 ? 0 : 1.3));
          n.rotation.z += s * 0.08 * Math.cos(t * 1.9);
        }
      } else if (n.name === 'torso' && isHop) {
        const arc = Math.max(0, Math.sin(t * 9.5));
        n.position.y += arc * 0.045;
        n.rotation.x += 0.22 * Math.sin(t * 9.5);
      } else if (n.name === 'jaw' && isNibble) {
        n.rotation.x += 0.16 * (0.5 + 0.5 * Math.sin(t * 10.0));
      } else if (n.name === 'tail_1' || n.name === 'tail_2' || n.name === 'tail_3') {
        const phase = n.name === 'tail_1' ? 0 : n.name === 'tail_2' ? -0.6 : -1.2;
        n.rotation.x += (isHop ? 0.22 : 0.06) * Math.sin(t * (isHop ? 9.5 : 2.6) + phase);
        n.rotation.y += 0.14 * Math.sin(t * 2.1 + phase);
      }
    },
  });


  // I6-W13: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w13OrigBone = builder.bone;
  const _w13EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  builder.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w13OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = ((n) => (/claw/.test(n) ? 'plaster' : 'fur'))(name);
    return _w13OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val || (val >>> 24) !== 1) continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = ((n, r, g, b, base) => {
      const rgb = (r << 16) | (g << 8) | b;
      if (rgb === 0xf8f5eb || rgb === 0x56463c) return 'plaster'; // incisor / claw
      if (rgb === 0xe29292 || rgb === 0xc27078 || rgb === 0xd6848c || rgb === 0xe8949c) return 'skin_living'; // nose / oral
      if (rgb === 0xe8b2a8 && /ear/.test(n)) return 'skin_living'; // inner ear skin
      if (rgb === 0x1c1a1c) return 'fur'; // tail tuft / dark fur
      if (rgb === 0xd6b078 || rgb === 0xb88b52 || rgb === 0xe6c896 || rgb === 0xf6f3ea || rgb === 0xd8a888) return 'fur';
      return base;
    })(name, r, gr, b, primaryMat);
        if (nextKey !== primaryMat) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const add = sculptor(builder);
  const addEye = (name, parent, pivot, lo, hi, fn) =>
    builder.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. Torso: Plump Rounded Sandy-Ochre Jerboa Body with Snow-White Belly
  add('torso', 'root', [0, 25, -2], [-13, 15, -15], [13, 37, 15], ({ point, loft }) => {
    loft(BODY_PROFILE, -13, 10, shadeJerboaCoat);
    for (const sx of [-1, 1]) {
      __w17cSweep(point, [
        [sx * 4.5, 29.0, 6.0, 1.9],
        [sx * 8.0, 26.5, -2.0, 2.8],
        [sx * 7.2, 25.0, -9.5, 2.5],
      ], FUR_SAND);
    }
    torsoToHeadPlug.draw(loft, FUR_SAND);
  });

  // 2. Head: Large Glossy Nocturnal Eyes, Pink Button Nose & Upper Nibbling Jaw
  addEye('head', 'torso', [0, 31, 10], [-9, 25, 5], [9, 40, 22], ({ point, loft }, setMat, clearMat) => {
    loft(BODY_PROFILE, 10, 20, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === ORAL_PALATE || col === ORAL_GUM) {
        return shadeJerboaCoat(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, true);
    headToTorsoPlug.draw(loft, FUR_SAND);

    // Luminous nocturnal amber-gold iris ring framing bounded dark vertical slit pupil + crisp catchlight
    for (const sx of [-1, 1]) {
      for (let y = 31; y <= 36; y++) {
        for (let z = 12; z <= 17; z++) {
          const isCore = y >= 32 && y <= 34 && z >= 13 && z <= 15;
          clearMat(sx * 7, y, z);
          clearMat(sx * 6, y, z);
          if (isCore) {
            let col;
            if (y === 34 && z === 15) {
              col = EYE_GLINT; // crisp cream-white catchlight
            } else if (z === 14) {
              col = EYE_BLACK; // bounded dark vertical slit pupil (3/9 = 33% fill ratio)
            } else {
              col = y === 32 ? EYE_IRIS_AMBER : EYE_IRIS_GOLD; // luminous amber-gold iris ring
            }
            setMat(sx * 6, y, z, col, 'eye_cornea');
            setMat(sx * 5, y, z, 0x161414, 1);
          } else if (y >= 35 || y === 31 || z === 12 || z === 17) {
            setMat(sx * 7, y, z, FUR_SAND, 'eyelid_skin');
            setMat(sx * 6, y, z, FUR_SAND, 'eyelid_skin');
          }
        }
      }
    }

    // Interior-only sealed throat bulkhead (z = 11..12) + vaulted palate (z = 15..17)
    for (let z = 11; z <= 12; z++) {
      for (let x = -3; x <= 3; x++) point(x, 26, z, FUR_WHITE(x, 26, z));
      for (let y = 27; y <= 31; y++) {
        for (const sx of [-3, 3]) point(sx, y, z, FUR_SAND(sx, y, z));
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 15; z <= 17; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 32 : 30;
        for (let y = 25; y < roofY; y++) clearMat(x, y, z);
        if (ax === 2) {
          for (let y = 30; y <= 32; y++) point(x, y, z, FUR_SAND(x, y, z));
        } else {
          point(x, 32, z, ax === 0 ? ORAL_PALATE : FUR_SAND(x, 32, z));
          point(x, 33, z, FUR_SAND(x, 33, z));
        }
      }
    }

    // Cute pink nose & tiny white upper incisors
    point(0, 30, 20, NOSE_PINK);
    point(-1, 30, 20, NOSE_PINK);
    point(1, 30, 20, NOSE_PINK);
    point(-1, 29, 19, INCISOR_WHITE);
    point(1, 29, 19, INCISOR_WHITE);
  });

  // 3. Jaw: Articulated Small Nibbling Rodent Lower Jaw
  add('jaw', 'head', [0, 29, 11], [-5, 25, 11], [5, 30, 20], ({ point, loft }) => {
    const troughAt = (x) => (Math.abs(x) === 2 ? 29 : 27);
    const inTroughCut = (x, y, z) => z >= 15 && z <= 17 && Math.abs(x) <= 2 && y > troughAt(x);
    for (let z = 11; z <= 13; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 28; y <= 30; y++) point(x, y, z, FUR_WHITE(x, y, z));
      }
    }
    loft(BODY_PROFILE, 12, 19, (x, y, z, v, u, d) => {
      if (inTroughCut(x, y, z)) return null;
      const col = mouth.lower(x, y, z, v, u, d);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === ORAL_TONGUE || col === ORAL_GUM) {
        return FUR_WHITE(x, y, z);
      }
      return col;
    });
    mouth.dentition({ point: (x, y, z, c) => { if (!inTroughCut(x, y, z)) point(x, y, z, c); } }, false);
    for (let z = 15; z <= 17; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 26; y <= 29; y++) point(x, y, z, FUR_WHITE(x, y, z));
        } else {
          point(x, 26, z, FUR_WHITE(x, 26, z));
          point(x, 27, z, ax === 0 ? ORAL_TONGUE : FUR_WHITE(x, 27, z));
        }
      }
    }
    for (let z = 18; z <= 19; z++) {
      for (let x = -1; x <= 1; x++) point(x, 27, z, FUR_WHITE(x, 27, z));
    }
    point(-1, 29, 18, INCISOR_WHITE);
    point(1, 29, 18, INCISOR_WHITE);
  });

  // 4. Huge Upright Desert Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const bx = sx * 4;
    add(
      `ear_${sideName}`,
      'head',
      [bx, 35, 11],
      [bx - 6, 34, 4],
      [bx + 6, 52, 15],
      ({ point }) => {
        const steps = 18;
        for (let i = 0; i <= steps; i += 1) {
          const t = i / steps;
          const cy = 35 + t * 15.5;
          const cx = bx + sx * (t * 3.8);
          const cz = 11 - t * 3.5;
          const halfW = 1.4 + 2.2 * Math.sin(t * Math.PI * 0.9);
          const depthZ = 0.8 + 0.9 * Math.sin(t * Math.PI * 0.88);
          for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
            for (let dz = -Math.ceil(depthZ); dz <= Math.ceil(depthZ); dz += 1) {
              const nx = dx / Math.max(0.5, halfW);
              const nz = dz / Math.max(0.5, depthZ);
              if (nx * nx + nz * nz > 1.05) continue;
              const px = Math.round(cx + dx);
              const py = Math.round(cy);
              const pz = Math.round(cz + dz);
              let col;
              if (dz > 0 && Math.abs(nx) < 0.72 && t > 0.1 && t < 0.88) {
                col = EAR_PINK(px, py, pz);
              } else if (Math.abs(nx) > 0.78) {
                col = FUR_WHITE(px, py, pz);
              } else {
                col = FUR_SAND(px, py, pz);
              }
              point(px, py, pz, col);
            }
          }
        }
      },
    );
  }

  // 5. Tiny Tucked Forepaws (`arm_{L,R}_upper -> arm_{L,R}_lower`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ax = sx * 6;
    add(
      `arm_${sideName}_upper`,
      'torso',
      [ax, 25, 7],
      [ax - 3, 20, 4],
      [ax + 3, 27, 11],
      ({ point }) => {
        fillTaperedLimb(point, ax, 25, 7, sx * 4, 22, 9, 1.4, 1.1, (x, y, z) =>
          FUR_WHITE(x, y, z),
        );
      },
    );

    add(
      `arm_${sideName}_lower`,
      `arm_${sideName}_upper`,
      [sx * 4, 22, 9],
      [sx * 4 - 3, 20, 7],
      [sx * 4 + 3, 25, 13],
      ({ point }) => {
        fillTaperedLimb(point, sx * 4, 22, 9, sx * 3, 23, 12, 1.0, 0.85, (x, y, z) =>
          LEG_SAND(x, y, z),
        );
      },
    );
  }

  // 6. Very Long 3-Segment Counterbalancing Tail with Black-and-White Flag Tuft
  add('tail_1', 'torso', [0, 21, -12], [-4, 12, -29], [4, 24, -7], ({ point, loft }) => {
    tail1ToTorsoPlug.draw(loft, FUR_SAND);
    fillTaperedLimb(point, 0, 21, -12, 0, 14, -27, 1.7, 1.1, (x, y, z) =>
      FUR_SAND(x, y, z),
    );
  });

  add('tail_2', 'tail_1', [0, 14, -27], [-3, 8, -45], [3, 16, -25], ({ point }) => {
    fillTaperedLimb(point, 0, 14, -27, 0, 10, -43, 1.1, 1.0, (x, y, z) =>
      FUR_BUFF(x, y, z),
    );
  });

  add('tail_3', 'tail_2', [0, 10, -43], [-6, 8, -59], [6, 15, -41], ({ point }) => {
    // Signature flat feathered black-and-white jerboa rudder flag tuft!
    const steps = 16;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const cz = -43 - t * 14;
      const cy = 10 + t * 2.2;
      const halfW = 1.0 + 3.6 * Math.sin(t * Math.PI);
      for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
        const px = Math.round(dx);
        const py = Math.round(cy);
        const pz = Math.round(cz);
        // Inner half jet-black band, outer tip crisp snow-white flag!
        const col = t >= 0.56 ? FUR_WHITE(px, py, pz) : t >= 0.14 ? TUFT_BLACK(px, py, pz) : FUR_BUFF(px, py, pz);
        point(px, py, pz, col);
        if (Math.abs(dx) <= 1) point(px, py + 1, pz, col);
      }
    }
  });

  // 7. Elongated Spring-Loaded Bipedal Hopping Hind Legs (`leg_{L,R}_upper -> lower -> foot_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 6;
    // 7a. Muscular angled hopping thigh
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 20, -4],
      [lx - 4, 11, -9],
      [lx + 4, 24, 5],
      ({ point }) => {
        fillTaperedLimb(point, lx, 21, -4, lx, 13, 2, 3.2, 1.7, (x, y, z, t) =>
          t < 0.72 ? FUR_SAND(x, y, z) : FUR_WHITE(x, y, z),
        );
      },
    );

    // 7b. Long slender spring-loaded desert tibia/metatarsus
    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 13, 2],
      [lx - 3, 1, -8],
      [lx + 3, 15, 4],
      ({ point }) => {
        fillTaperedLimb(point, lx, 13, 2, lx, 2, -6, 1.4, 1.0, (x, y, z) =>
          LEG_SAND(x, y, z),
        );
      },
    );

    // 7c. Elongated 3-toed sandy hopping foot strictly grounded at y = 0
    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, -6],
      [lx - 4, 0, -7],
      [lx + 4, 3, 7],
      ({ point }) => {
        // Long narrow foot sole along y = 0..1 from heel (-6) to toes (+5)
        for (let z = -6; z <= 1; z += 1) {
          point(lx, 0, z, LEG_SAND(lx, 0, z));
          point(lx, 1, z, LEG_SAND(lx, 1, z));
          point(lx - 1, 0, z, FUR_WHITE(lx - 1, 0, z));
          point(lx + 1, 0, z, FUR_WHITE(lx + 1, 0, z));
        }
        // Three furry desert hopping toes resting strictly on y = 0
        for (const [tx, tz] of [
          [0, 6],
          [-2, 5],
          [2, 5],
        ]) {
          const steps = 6;
          for (let i = 0; i <= steps; i += 1) {
            const t = i / steps;
            const px = Math.round(lx + tx * t);
            const pz = Math.round(1 + (tz - 1) * t);
            point(px, 0, pz, t > 0.85 ? CLAW_DARK(px, 0, pz) : FUR_WHITE(px, 0, pz));
            if (t < 0.65) point(px, 1, pz, LEG_SAND(px, 1, pz));
          }
        }
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy Pack Entry & Standard Polymorphic Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.09, y: 0, z: -0.3 }),
  max: Object.freeze({ x: 0.09, y: 0.26, z: 0.11 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.07, y: 0, z: -0.15 }),
      max: Object.freeze({ x: 0.07, y: 0.25, z: 0.1 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-1.0 * VOXEL_SIZE).toFixed(5)), Number((10 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail_3', offset: Object.freeze([0, 0.01, -0.07]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 65000,
  maxDrawCalls: 22,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c10_amb_gobi_longleg_jerboa',
  kind: 'creature_portrait',
  coatHex: 0xd6b078,
  eyeHex: 0x101014,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'biped',
  sizeTier: 'tiny_critter',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

export function buildVisual(ctx = {}) {
  const handle = build({
    ...ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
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

export function createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '戈壁长腿跳鼠',
    nameEn: 'Gobi Long-Legged Desert Jerboa',
    lore: '夜间活跃于砾石戈壁与干涸河床的沙黄小跳鼠，后肢修长强劲且尾端具黑白毛穗，连续弹跳即可避开夜枭。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'c10_ambient_wildlife', 'jerboa', 'rodent', 'desert', 'biped'],
    rigCategory: 'biped',
    voxelSize: VOXEL_SIZE,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '戈壁长腿跳鼠',
  nameEn: 'Gobi Long-Legged Desert Jerboa',
  lore: '夜间活跃于砾石戈壁与干涸河床的沙黄小跳鼠，后肢修长强劲且尾端具黑白毛穗，连续弹跳即可避开夜枭。',
  category: 'fauna',
  subCategory: 'desert_rodent',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'jerboa',
    'rodent',
    'desert',
    'biped',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
