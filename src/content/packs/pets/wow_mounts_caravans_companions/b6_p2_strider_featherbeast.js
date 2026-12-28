/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/b6_p2_strider_featherbeast.js
 * Creature V3.2 riding mount module: Strider Featherbeast (陆行羽兽, c6_mnt_strider_featherbeast).
 * Tall swift-running bipedal hawkstrider/ostrich mount with long S-curved neck, plumed head crest,
 * strong articulated beak via oralSculpt, mandatory 4-segment folded wings
 * (wing_{L,R}_{shoulder,inner,wrist,tip}), fitted leather riding saddle with emerald blanket,
 * brass stirrups and reins, layered colorful tail plumes, and muscular 3-toed running legs.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3f32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e8b638",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.08,
        0.02,
        0.08
      ],
      "max": [
        -0.06,
        0.06,
        0.14
      ]
    },
    "center": [
      -0.07,
      0.04,
      0.11
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#e8edf2",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.08,
        0.02,
        0.08
      ],
      "max": [
        0.1,
        0.06,
        0.14
      ]
    },
    "center": [
      0.09,
      0.04,
      0.11
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#e8edf2",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w7bAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: handle.eyeSockets || EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (!handle.eyeSockets) handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w7bWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w7bAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}
// --- End Wave-7B Canonical Block ---


export const ASSET_ID = 'c6_mnt_strider_featherbeast';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';

function _w16aLoftTube(pointFn, nodes, shadeFn, opts = {}) {
  const rxMul = opts.rxMul ?? 1.04;
  const ryMul = opts.ryMul ?? 1.06;
  const stations = nodes.map((pt) => {
    const [x, y, z, r = 1.0] = pt;
    const rad = Math.max(0.55, r);
    return { x, y, z, rx: rad * rxMul, ry: rad * ryMul };
  });
  const colFn = typeof shadeFn === 'function' ? shadeFn : () => shadeFn;
  return sweepTransportTube(
    (x, y, z, col) => pointFn(x, y, z, col),
    stations,
    (x, y, z, u, v, t) => colFn(x, y, z, u, v, t),
    {
      capStart: opts.capStart ?? true,
      capEnd: opts.capEnd ?? true,
      linear: opts.linear ?? false,
      relief: opts.relief ?? null,
      maxReliefPad: opts.maxReliefPad ?? 2.0,
    }
  );
}

export const VOXEL_SIZE = 0.02;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.18, 0.24, 0.30]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.08, 0.02, 0.08], max: [-0.06, 0.06, 0.14] }, center: [-0.07, 0.04, 0.11], facing: [-1, 0, 0], voxelSize: 0.02, pupilShape: 'Round', irisHex: '#1b2430', eyelidHex: '#e8edf2', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.08, 0.02, 0.08], max: [0.1, 0.06, 0.14] }, center: [0.09, 0.04, 0.11], facing: [1, 0, 0], voxelSize: 0.02, pupilShape: 'Round', irisHex: '#1b2430', eyelidHex: '#e8edf2', nocturnal: false },
]);

export const INTELLIGENCE_TIER = 'Low';
export const ATTACK_STYLE = 'beak_peck_spur';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'preen', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'graze',
  wingLag: 0.34,
  glideRatio: 0.14,
  strideHz: 1.95,
  sway: 0.042,
  bob: 0.024,
  headBob: 0.056,
  jawOpen: 0.38,
  tailLag: 0.36,
  anatomicalPreset: 'avian',
  wingBind: 'folded',
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions: AVAILABLE_ACTIONS,
});

const STRIDER_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.56], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.54 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.48, 0.54], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.52 }),
  head: jointLimits('head', false, { rx: [-0.44, 0.48], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.5 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.3, 0.3], rz: [-0.2, 0.2], bend: 0.36 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.4, 0.4], ry: [-0.34, 0.34], rz: [-0.22, 0.22], bend: 0.4 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.45, 0.45], ry: [-0.5, 0.5], rz: [-0.95, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.45, 0.45], ry: [-0.5, 0.5], rz: [-0.95, 0.95] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.36, 0.36], ry: [-0.45, 0.45], rz: [-0.8, 0.8] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.36, 0.36], ry: [-0.45, 0.45], rz: [-0.8, 0.8] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.75, 0.75] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.75, 0.75] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.28, 0.28], ry: [-0.45, 0.45], rz: [-0.65, 0.65] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.28, 0.28], ry: [-0.45, 0.45], rz: [-0.65, 0.65] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'beak_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 16 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Sunlit golden-ochre & amber strider plumage
  plumageBright: 0xf4cf74,
  plumageMain: 0xd89a28,
  plumageDark: 0xa86b16,
  plumageCream: 0xf7e7be,
  // Flame-orange, vermilion & teal accent plumes
  flameOrange: 0xd95a1b,
  flameCrimson: 0xc4361c,
  tealPlume: 0x167a6e,
  tealBright: 0x229c8e,
  tealDeep: 0x0f534c,
  // Beak & eyes
  beakMain: 0xc77222,
  beakBright: 0xe3943b,
  beakDark: 0x7d4312,
  sclera: 0xf6f0df,
  eyeDark: 0x1b2430,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0x2e2420,
  tongue: 0xdc7b82,
  // Fitted riding saddle, emerald saddle blanket, reins & brass tack
  leather: 0x5d3a20,
  leatherLight: 0x784c2c,
  leatherDark: 0x3f2512,
  blanket: 0x1d7540,
  blanketDark: 0x13522c,
  trimGold: 0xdfad3c,
  brass: 0xc99633,
  brassBright: 0xf0c95c,
  // Muscular scaly legs & 3-toed talons
  legScale: 0x7a5334,
  legScaleLight: 0x996b45,
  legScaleDark: 0x593a23,
  claw: 0x26211d,
  clawEdge: 0x3d352e,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function fillEllipsoid({ point }, cx, cy, cz, rx, ry, rz, shadeFn) {
  const ix0 = Math.floor(cx - rx);
  const ix1 = Math.ceil(cx + rx);
  const iy0 = Math.floor(cy - ry);
  const iy1 = Math.ceil(cy + ry);
  const iz0 = Math.floor(cz - rz);
  const iz1 = Math.ceil(cz + rz);
  for (let z = iz0; z <= iz1; z++) {
    const dz = (z - cz) / rz;
    for (let y = iy0; y <= iy1; y++) {
      const dy = (y - cy) / ry;
      for (let x = ix0; x <= ix1; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = typeof shadeFn === 'function' ? shadeFn(x, y, z, dx, dy, dz) : shadeFn;
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function shadeStriderPlumage(x, y, z, ny = 0) {
  const h = hash3(x, y, z);
  // Cream-gold breast & belly undercoat
  if (ny < -0.35) {
    return h > 0.55 ? PAL.plumageCream : PAL.plumageBright;
  }
  // Subtle fiery-orange dorsal hackle streaks
  if (ny > 0.55 && Math.abs(x) <= 4 && (z + x) % 4 === 0) {
    return PAL.flameOrange;
  }
  return h > 0.72 ? PAL.plumageBright : h < 0.24 ? PAL.plumageDark : PAL.plumageMain;
}

function buildProfiles() {
  // Deep aerodynamic running-bird barrel torso rising into lower S-neck base (z = -24..24)
  const body = axialProfile([
    [-24, 49.0, 4.4, 4.6],
    [-19, 49.6, 8.6, 8.4],
    [-11, 49.0, 11.4, 10.6],
    [-1, 48.2, 12.2, 11.4],
    [9, 49.4, 11.0, 10.6],
    [16, 52.6, 8.4, 8.6],
    [21, 56.8, 6.0, 6.4],
    [24, 60.0, 5.2, 5.4],
  ]);

  // Sleek swift strider head tapering into strong pointed beak along +Z (z = 16..42)
  const head = axialProfile([
    [16, 78.0, 4.4, 4.6],
    [21, 82.0, 5.4, 5.6],
    [26, 83.2, 5.2, 5.2],
    [30, 82.4, 3.8, 4.0],
    [35, 81.4, 2.5, 2.8],
    [39, 80.6, 1.6, 1.9],
    [42, 80.0, 1.0, 1.2],
  ]);

  // Sweeping layered tail plume base extending behind torso (z = -46..-18)
  const tail = axialProfile([
    [-46, 44.0, 2.2, 1.6],
    [-38, 46.8, 4.8, 2.4],
    [-30, 48.6, 6.2, 3.2],
    [-24, 49.4, 6.0, 4.2],
    [-18, 49.6, 5.4, 4.6],
  ]);

  return { body, head, tail };
}

function buildStriderRig(id = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Strong articulated strider beak with interior-only oral cavity
  const hinge = [0, 81, 27];
  const shadeStriderHead = (x, y, z, ny) => {
    if (z >= 39) return PAL.beakDark;
    if (z >= 30) return ny > 0.15 ? PAL.beakBright : PAL.beakMain;
    return shadeStriderPlumage(x, y, z, ny);
  };
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 80.2 - 0.05 * (z - 27),
    tip: 41,
    baleen: false,
    skin: shadeStriderHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugNeck0Torso = loftSocketPlug(body, 16, -1, 0.36, 3);
  const plugHeadNeck1 = loftSocketPlug(head, 21, -1, 0.36, 2);
  const plugTailTorso = loftSocketPlug(tail, -23, 1, 0.32, 2);

  const kernel = rig(id, VOXEL_SIZE, 'avian', ctx, {
    oral: { ...mouth.meta, back: 29, tip: 35 },
    limits: STRIDER_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const part = sculptor(kernel);

  // 1. TORSO (golden-ochre strider barrel + fitted emerald blanket, leather saddle, brass stirrups & cinch)
  part('torso', 'root', [0, 48, 0], [-16, 30, -27], [16, 67, 20], (draw) => {
    draw.loft(body, -24, 18, shadeStriderPlumage);
    // Solid rear tail-base socket housing so tail_0 never separates at limits on LOD1
    _w16aLoftTube(draw.point, [[0, 49, -18, 5.4], [0, 49, -25.5, 4.8]], PAL.plumageDark, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });

    // Emerald-green woven saddle blanket draped cleanly over dorsal back (z = -12..10)
    for (let z = -12; z <= 10; z++) {
      const [cy, rx, ry] = body(z);
      const isBorder = z === -12 || z === 10;
      for (let a = -0.95; a <= 0.95; a += 0.14) {
        const bx = Math.round(Math.sin(a) * (rx + 0.9));
        const by = Math.round(cy + Math.cos(a) * (ry + 0.8));
        const edgeSide = Math.abs(a) > 0.82;
        const col = isBorder || edgeSide ? PAL.trimGold : (z + bx) % 3 === 0 ? PAL.blanketDark : PAL.blanket;
        draw.point(bx, by, z, col);
        draw.point(bx, by + 1, z, col);
      }
    }

    // Fitted mahogany leather riding saddle seat, raised pommel (front), and high cantle (rear)
    for (let z = -9; z <= 7; z++) {
      const halfW = z >= -6 && z <= 4 ? 7 : 5;
      const seatY = z <= -7 ? 63 : z >= 5 ? 62 : 60;
      for (let x = -halfW; x <= halfW; x++) {
        for (let y = 59; y <= seatY; y++) {
          const isTrim = (z === -9 || z === 7 || Math.abs(x) === halfW) && y === seatY;
          draw.point(x, y, z, isTrim ? PAL.brass : y === seatY ? PAL.leatherLight : PAL.leather);
        }
      }
    }
    // High curved cantle crest and brass-studded pommel horn
    fillEllipsoid(draw, 0, 63.5, -8.2, 5.2, 2.4, 2.0, (x, y) => (y >= 65 ? PAL.brass : PAL.leatherDark));
    fillEllipsoid(draw, 0, 63.0, 6.2, 4.0, 2.6, 1.8, (x, y) => (y >= 64.5 ? PAL.brassBright : PAL.leatherDark));

    // Leather cinch girth strap wrapping cleanly under the barrel chest (z = 2..4)
    for (let z = 2; z <= 4; z++) {
      const [cy, rx, ry] = body(z);
      for (let a = 0; a < Math.PI * 2; a += 0.16) {
        const gx = Math.round(Math.sin(a) * (rx + 0.7));
        const gy = Math.round(cy + Math.cos(a) * (ry + 0.7));
        draw.point(gx, gy, z, z === 3 && Math.abs(gx) > rx - 1 ? PAL.brass : PAL.leatherDark);
      }
    }

    // Saddle flaps & hanging leather stirrup straps with bright brass stirrup irons (L & R)
    for (const s of [-1, 1]) {
      const sx = s * 13;
      // Saddle flap
      for (let z = -5; z <= 4; z++) {
        for (let y = 49; y <= 57; y++) {
          draw.point(sx, y, z, y === 49 ? PAL.leatherDark : PAL.leather);
        }
      }
      // Hanging stirrup strap down to y = 36
      for (let y = 36; y <= 50; y++) {
        draw.point(sx + s, y, 0, PAL.leatherDark);
        draw.point(sx + s, y, 1, PAL.leather);
      }
      // Brass stirrup iron loop (y = 32..36, z = -1..2)
      for (let z = -1; z <= 2; z++) {
        draw.point(sx + s, 32, z, PAL.brassBright);
        draw.point(sx + s, 33, z, PAL.brass);
      }
      for (let y = 33; y <= 36; y++) {
        draw.point(sx + s, y, -1, PAL.brass);
        draw.point(sx + s, y, 2, PAL.brass);
      }
    }
  });

  // 2. NECK_0 (lower sweeping S-curve neck + leather breast collar & lower reins)
  part('neck_0', 'torso', [0, 56, 15], [-9, 46, plugNeck0Torso.from], [9, 72, 27], (draw) => {
    plugNeck0Torso.draw(draw.loft, PAL.plumageDark);
    _w16aLoftTube(draw.point, 
      [
        [0, 55.5, 16.5, 6.2],
        [0, 61.5, 20.5, 5.2],
        [0, 68.0, 22.8, 4.6],
      ],
      (x, y, z) => {
        // Leather breast-strap collar with brass medallion at y = 57..59
        if (y >= 57 && y <= 59 && z >= 18) {
          return Math.abs(x) <= 1 ? PAL.brassBright : PAL.leatherDark;
        }
        return shadeStriderPlumage(x, y, z, (y - 60) * 0.05);
      }, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
    // Leather reins curving gracefully down each side of neck toward saddle pommel
    for (const s of [-1, 1]) {
      _w16aLoftTube(draw.point, 
        [
          [s * 4.8, 69.0, 22.0, 0.75],
          [s * 5.6, 64.0, 17.0, 0.75],
          [s * 4.4, 62.5, 10.5, 0.75],
        ],
        PAL.leatherDark, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
    }
  });

  // 3. NECK_1 (tall upper S-curved neck sweeping back-up into head with golden hackle ruff)
  part('neck_1', 'neck_0', [0, 68, 22], [-7, 64, 15], [7, 84, 27], (draw) => {
    _w16aLoftTube(draw.point, 
      [
        [0, 67.5, 22.6, 4.6],
        [0, 73.5, 22.2, 4.2],
        [0, 79.0, 20.8, 4.0],
        [0, 82.0, 21.6, 4.2],
      ],
      (x, y, z) => {
        if (z < 18 && y > 72) return hash3(x, y, z) > 0.5 ? PAL.flameOrange : PAL.plumageBright;
        return shadeStriderPlumage(x, y, z, 0.2);
      }, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
    // Upper leather reins connecting from bridle down to neck_0
    for (const s of [-1, 1]) {
      _w16aLoftTube(draw.point, 
        [
          [s * 4.4, 80.5, 23.0, 0.7],
          [s * 4.8, 74.5, 23.2, 0.7],
          [s * 4.8, 69.0, 22.0, 0.7],
        ],
        PAL.leatherDark, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
    }
  });

  // 4. HEAD (sleek swift strider head, leather bridle, dramatic plumed crest, strong upper beak)

function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const resolveMat = (matOrOpts, fallback = 'feather') => {
      if (typeof matOrOpts === 'string') return matOrOpts;
      if (typeof matOrOpts === 'number' && matOrOpts !== 1) return matOrOpts;
      if (matOrOpts && typeof matOrOpts === 'object') {
        const inner = matOrOpts.material ?? matOrOpts.mat;
        if (typeof inner === 'string') return inner;
        if (typeof inner === 'number' && inner !== 1) return inner;
      }
      return fallback;
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = 'feather') => {
      if (color != null) g.set(x - a, y - b, z - c, color, resolveMat(mat, 'feather'));
    };
    const rod = (nodes, color, mat = 'feather') => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, material: resolveMat(mat, 'feather'), stepsPerSeg: 44 },
      );
    };
    const loft = (profile, from, to, colorFn, matOrOpts = 'feather') => {
      const mat = resolveMat(matOrOpts, 'feather');
      const z0 = Math.min(from, to);
      const z1 = Math.max(from, to);
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = profile(z);
        const m = Math.ceil(rx);
        const n = Math.ceil(ry);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -m; dx <= m; dx++) {
            const x = dx;
            const y = Math.round(cy) + dy;
            const d = Math.hypot(dx / Math.max(0.5, rx), dy / Math.max(0.5, ry));
            if (d > 1) continue;
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], resolveMat(res[1], mat));
            else g.set(x - a, y - b, z - c, res, mat);
          }
        }
      }
    };
    draw({ point, rod, loft, clear });
  });
}

  sculptBoneWithMat(kernel, 'head', 'neck_1', [0, 81, 21], [-7, 74, plugHeadNeck1.from], [7, 98, 44], (draw) => {
    plugHeadNeck1.draw(draw.loft, PAL.plumageMain);
    // 6-connected occipital socket collar overlapping neck_1 top at LOD0 and LOD1
    draw.rod([[0, 77.5, 20.8, 3.8], [0, 81.5, 21.6, 4.4]], PAL.plumageMain, 'feather');
    draw.loft(head, 20, 41, (x, y, z, ny) => {
      // Recessed orbital eye sockets
      if (Math.abs(x) >= 3 && (z - 26) ** 2 + (y - 83) ** 2 <= 2.2) return null;
      if (z >= 30 && y < 81) return null;
      if (z >= 31 && z <= 32 && Math.abs(x) <= 1 && y < 83) return null;
      return shadeStriderHead(x, y, z, ny);
    });

    // Strictly enclosed interior throat bulkhead (z = 27..29) + interior-only vaulted palate (z = 31..32)
    for (let z = 24; z <= 26; z++) {
      for (let x = -3; x <= 3; x++) {
        for (let y = 78; y <= 83; y++) draw.point(x, y, z, PAL.plumageMain);
      }
    }
    for (let z = 27; z <= 29; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 79; y <= 83; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 78, z, PAL.plumageMain);
      }
      for (const sx of [-3, 3]) {
        for (let y = 79; y <= 83; y++) draw.point(sx, y, z, PAL.plumageMain);
      }
    }
    for (let z = 31; z <= 32; z++) {
      draw.point(0, 83, z, PAL.palate);
      draw.point(0, 84, z, PAL.beakBright);
      for (const sx of [-1, 1]) draw.point(sx, 83, z, PAL.beakMain);
      for (const sx of [-2, 2]) draw.point(sx, 81, z, PAL.beakMain);
    }

    // Sweeping hawkstrider plumed head crest (layered golden, fiery orange & teal-tipped plumes)
    const crestSpecs = [
      // Tall primary sweeping crest plume
      [
        [0, 86.5, 24.5, 1.6],
        [0, 91.0, 21.0, 1.4],
        [0, 94.5, 16.5, 1.1],
        [0, 96.5, 12.0, 0.8],
      ],
      // Secondary mid plume
      [
        [0, 85.5, 21.5, 1.4],
        [0, 88.8, 17.5, 1.2],
        [0, 91.2, 13.0, 0.9],
      ],
      // Flanking left & right crest plumes
      [
        [-2.0, 86.0, 23.0, 1.1],
        [-2.8, 89.5, 19.0, 0.95],
        [-3.0, 92.2, 14.5, 0.75],
      ],
      [
        [2.0, 86.0, 23.0, 1.1],
        [2.8, 89.5, 19.0, 0.95],
        [3.0, 92.2, 14.5, 0.75],
      ],
    ];
    for (const plume of crestSpecs) {
      _w16aLoftTube(draw.point, plume, (x, y, z) => {
        if (z <= 14.5) return PAL.tealBright;
        if (z <= 19.5) return PAL.flameCrimson;
        return PAL.flameOrange;
      }, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
    }

    // Fitted leather bridle noseband, cheekstraps & brass bit rings
    for (const s of [-1, 1]) {
      _w16aLoftTube(draw.point, 
        [
          [s * 4.4, 84.0, 23.0, 0.7],
          [s * 4.2, 81.5, 28.0, 0.7],
        ],
        PAL.leatherDark, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
      draw.point(s * 4, 81, 29, PAL.brassBright);
      draw.point(s * 4, 80, 29, PAL.brass);
    }
    for (let x = -3; x <= 3; x++) {
      draw.point(x, 84, 29, PAL.leatherDark);
    }

    // Option B micro-recessed alert eyes (eye_cornea) + upper eyelid shutter (eyelid_skin) + brow ridge
    for (const s of [-1, 1]) {
      for (const dz of [25, 26, 27]) {
        for (const dy of [82, 83]) {
          draw.clear(s * 5, dy, dz);
          draw.point(s * 3, dy, dz, PAL.eyeDark, 1);
          const col = (dy === 83 && dz === 27) ? PAL.eyeGlint : PAL.eyeDark;
          draw.point(s * 4, dy, dz, col, 'eye_cornea');
        }
        draw.point(s * 4, 84, dz, PAL.sclera, 'eyelid_skin');
        draw.point(s * 5, 84, dz, PAL.sclera, 'eyelid_skin');
        draw.point(s * 4, 85, dz, PAL.leatherDark, 1);
      }
    }
  });

  // 5. JAW (articulated lower strider beak & interior-only tongue)
  part('jaw', 'head', hinge, [-5, 75, hinge[2] - 2], [5, 83, 41], (draw) => {
    _w16aLoftTube(draw.point, [[-1.6, hinge[1], hinge[2], 1.5], [1.6, hinge[1], hinge[2], 1.5]], PAL.plumageMain, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
    draw.loft(head, hinge[2] + 1, 39, (x, y, z, ny) => {
      if (y >= 81) return null;
      if (z >= 31 && z <= 32 && Math.abs(x) <= 1 && y > 79) return null;
      return shadeStriderHead(x, y, z, ny);
    });
    for (let z = 31; z <= 32; z++) {
      draw.point(0, 78, z, PAL.beakMain);
      draw.point(0, 79, z, PAL.tongue);
      for (const sx of [-1, 1]) draw.point(sx, 79, z, PAL.beakMain);
      for (const sx of [-2, 2]) {
        draw.point(sx, 80, z, PAL.beakMain);
        draw.point(sx, 81, z, PAL.beakMain);
      }
    }
  });

  // 6-13. MANDATORY 4-SEGMENT FOLDED WINGS (wing_{L,R}_shoulder -> inner -> wrist -> tip)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const xPad = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Segment 1: wing_{L,R}_shoulder (golden-ochre covert shoulder tucked below saddle flap)
    const [sx0, sx1] = xPad(8, 16);
    part(`wing_${side}_shoulder`, 'torso', [s * 10, 49, 4], [sx0, 42, -5], [sx1, 55, 11], (draw) => {
      fillEllipsoid(draw, s * 11.4, 48.5, 3.0, 3.2, 4.6, 5.4, (x, y, z) =>
        y > 50 ? PAL.plumageBright : PAL.plumageMain,
      );
    });

    // Segment 2: wing_{L,R}_inner (layered golden & flame-orange secondary coverts)
    const [ix0, ix1] = xPad(9, 17);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 12, 47, -2], [ix0, 38, -14], [ix1, 53, 3], (draw) => {
      fillEllipsoid(draw, s * 12.0, 47.2, -1.6, 2.4, 3.6, 3.2, PAL.plumageDark);
      for (let z = -13; z <= 1; z++) {
        const t = (1 - z) / 14;
        const yTop = Math.round(51.5 - t * 4.2);
        const yBot = Math.round(43.2 - t * 3.8);
        const xCenter = s * (12.6 + Math.sin(t * Math.PI) * 1.0);
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = y <= yBot + 1 ? PAL.flameOrange : y >= yTop - 1 ? PAL.plumageBright : PAL.plumageMain;
            draw.point(x, y, z, col);
          }
        }
      }
    });

    // Segment 3: wing_{L,R}_wrist (flame-crimson barred wing bend & teal-edged secondaries)
    const [wx0, wx1] = xPad(8, 17);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 12, 45, -11], [wx0, 36, -23], [wx1, 50, -7], (draw) => {
      fillEllipsoid(draw, s * 12.2, 45.2, -10.8, 2.2, 3.0, 2.8, PAL.flameOrange);
      for (let z = -22; z <= -9; z++) {
        const t = (-9 - z) / 13;
        const yTop = Math.round(48.4 - t * 3.8);
        const yBot = Math.round(40.8 - t * 3.6);
        const xCenter = s * (12.2 - t * 2.2);
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = y <= yBot + 1 ? PAL.tealBright : y >= yTop - 2 ? PAL.flameOrange : PAL.flameCrimson;
            draw.point(x, y, z, col);
          }
        }
      }
    });

    // Segment 4: wing_{L,R}_tip (swept emerald-teal & crimson primary flight tips)
    const [tx0, tx1] = xPad(4, 14);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 10, 42, -20], [tx0, 34, -32], [tx1, 47, -17], (draw) => {
      fillEllipsoid(draw, s * 10.0, 42.4, -19.8, 1.9, 2.4, 2.4, PAL.flameCrimson);
      for (let z = -31; z <= -19; z++) {
        const t = (-19 - z) / 12;
        const yTop = Math.round(45.0 - t * 3.4);
        const yBot = Math.round(39.4 - t * 3.2);
        const xCenter = s * (10.0 - t * 4.4);
        const halfThick = t > 0.65 ? 0 : 1;
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -halfThick; dx <= halfThick; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = t > 0.55 ? PAL.tealDeep : y === yTop ? PAL.flameOrange : PAL.tealPlume;
            draw.point(x, y, z, col);
          }
        }
      }
    });
  }

  // 14-15. LAYERED COLORFUL TAIL PLUMES (tail_0 -> tail_1)
  part('tail_0', 'torso', [0, 49, -23], [-9, 43, -34], [9, 55, -14], (draw) => {
    _w16aLoftTube(draw.point, [[0, 49, -26, 4.4], [0, 49, -16, 4.2]], PAL.plumageDark, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
    plugTailTorso.draw(draw.loft, PAL.plumageDark);
    draw.loft(tail, -33, -22, (x, y, z) => {
      if (Math.abs(x) >= 4) return PAL.flameOrange;
      return hash3(x, y, z) > 0.5 ? PAL.plumageBright : PAL.plumageMain;
    });
  });

  part('tail_1', 'tail_0', [0, 48, -32], [-11, 38, -50], [11, 56, -29], (draw) => {
    draw.loft(tail, -46, -30, (x, y, z) => {
      if (z <= -42) return PAL.tealBright;
      if (Math.abs(x) >= 3) return PAL.flameCrimson;
      return PAL.flameOrange;
    });
    // Sweeping arched colorful outer & central tail feather plumes
    const plumes = [
      [[0, 48.0, -32.0, 1.5], [0, 50.5, -40.0, 1.3], [0, 48.0, -48.5, 0.95]],
      [[-4.0, 47.6, -32.0, 1.3], [-6.8, 48.6, -40.0, 1.1], [-8.6, 44.5, -47.0, 0.85]],
      [[4.0, 47.6, -32.0, 1.3], [6.8, 48.6, -40.0, 1.1], [8.6, 44.5, -47.0, 0.85]],
    ];
    for (const pl of plumes) {
      _w16aLoftTube(draw.point, pl, (x, y, z) => (z <= -44 ? PAL.tealBright : z <= -38 ? PAL.flameCrimson : PAL.plumageBright), { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
    }
  });

  // 16-21. POWERFUL MUSCULAR RUNNING LEGS WITH 3-TOED TALONS (grounded cleanly at y = 0)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xHip = s * 7.8;
    const zHip = -1.5;
    const xKnee = s * 7.6;
    const zKnee = -5.5;
    const xAnkle = s * 7.5;
    const zAnkle = -0.5;
    const cx = Math.round(xAnkle);
    const cz = Math.round(zAnkle);

    // Heavy feathered golden-ochre running drumstick thigh
    part(
      `leg_${side}_upper`,
      'torso',
      [xHip, 42, zHip],
      [Math.floor(xHip - 6), 21, Math.floor(zHip - 9)],
      [Math.ceil(xHip + 6), 50, Math.ceil(zHip + 7)],
      (draw) => {
        fillEllipsoid(draw, xHip, 41.5, zHip, 4.6, 7.6, 6.2, (x, y, z) =>
          hash3(x, y, z) > 0.55 ? PAL.plumageBright : PAL.plumageMain,
        );
        _w16aLoftTube(draw.point, 
          [
            [xHip, 41.0, zHip, 4.4],
            [xKnee, 32.0, zHip - 1.5, 3.4],
            [xKnee, 24.0, zKnee, 2.6],
          ],
          (x, y, z) => {
            if (y >= 31) return hash3(x, y, z) > 0.5 ? PAL.plumageMain : PAL.plumageDark;
            return hash3(x, y, z) > 0.6 ? PAL.legScaleLight : PAL.legScale;
          }, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
      },
    );

    // Long muscular scaly running tarsometatarsus sweeping forward to ankle
    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [xKnee, 24, zKnee],
      [Math.floor(xKnee - 4), 2, Math.floor(zKnee - 4)],
      [Math.ceil(xKnee + 4), 27, Math.ceil(zAnkle + 4)],
      (draw) => {
        _w16aLoftTube(draw.point, 
          [
            [xKnee, 24.8, zKnee, 2.5],
            [xAnkle, 14.0, (zKnee + zAnkle) * 0.5, 2.0],
            [xAnkle, 4.0, zAnkle, 2.1],
          ],
          (x, y, z) => {
            // Segmented anterior scute scales
            if (z > (zKnee + zAnkle) * 0.5 && Math.floor(y) % 2 === 0) return PAL.legScaleLight;
            return hash3(x, y, z) > 0.65 ? PAL.legScaleDark : PAL.legScale;
          }, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
      },
    );

    // Wide 3-toed running talons + rear dewclaw spur, flush at y = 0 on both LOD0 and LOD1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [xAnkle, 3, zAnkle],
      [cx - 6, 0, cz - 6],
      [cx + 6, 6, cz + 11],
      (draw) => {
        // Solid ankle pad at y = 0..4
        _w16aLoftTube(draw.point, 
          [
            [cx, 4.5, cz, 2.0],
            [cx, 1.5, cz + 0.5, 2.2],
          ],
          PAL.legScale, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 11.0 + u * 1.8) * 0.25 });
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            draw.point(cx + dx, 0, cz + dz, PAL.legScaleDark);
            draw.point(cx + dx, 1, cz + dz, PAL.legScale);
          }
        }

        // 1. Long muscular central running toe (+Z) with curved dark talon
        for (let dz = 1; dz <= 9; dz++) {
          const isClaw = dz >= 8;
          const halfW = dz <= 5 ? 1 : 0;
          for (let dx = -halfW; dx <= halfW; dx++) {
            draw.point(cx + dx, 0, cz + dz, isClaw ? PAL.claw : PAL.legScale);
            draw.point(cx + dx, 1, cz + dz, isClaw ? PAL.clawEdge : dz % 2 === 0 ? PAL.legScaleLight : PAL.legScale);
            if (!isClaw && dz <= 4 && dx === 0) draw.point(cx, 2, cz + dz, PAL.legScaleLight);
          }
        }

        // 2 & 3. Splayed inner and outer side toes with curved talons
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 7; i++) {
            const tx = cx + ts * Math.round(1 + i * 0.55);
            const tz = cz + i;
            const isClaw = i >= 6;
            draw.point(tx, 0, tz, isClaw ? PAL.claw : PAL.legScale);
            draw.point(tx, 1, tz, isClaw ? PAL.clawEdge : PAL.legScaleLight);
            if (!isClaw && i <= 4) {
              draw.point(tx - ts, 0, tz, PAL.legScaleDark);
            }
          }
        }

        // Rear stabilizing spur toe (-Z)
        for (let dz = -1; dz >= -4; dz--) {
          const isClaw = dz <= -3;
          draw.point(cx, 0, cz + dz, isClaw ? PAL.claw : PAL.legScale);
          draw.point(cx, 1, cz + dz, isClaw ? PAL.clawEdge : PAL.legScaleDark);
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildStriderRig(ASSET_ID, ctx);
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

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const STRIDER_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '陆行羽兽',
  nameEn: 'Strider Featherbeast',
  rigCategory: 'avian',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildStriderRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '陆行羽兽',
  nameEn: 'Strider Featherbeast',
  lore: '双腿强健善跑的高原走禽坐骑，金褐与赤焰青碧羽冠鲜明，长颈优雅弯曲，背配祖母绿毛毡鞍垫、皮革骑鞍与黄铜马镫缰绳，三趾利爪稳健急奔。',
  category: 'fauna',
  subCategory: 'avian_mount',
  domain: 'pets',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.72, h: 1.96, d: 1.88 }),
  tags: Object.freeze(['pets', 'mount', 'fauna', 'strider_featherbeast', 'avian_mount', 'overland', 'saddle']),
  interactionSockets: Object.freeze([
    Object.freeze({
      socketId: 'saddle_rider_primary',
      socketType: 'mount_saddle',
      localPosition: Object.freeze({ x: 0, y: 1.22, z: -0.02 }),
    }),
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 132,
    maxPrimitives: 192,
    sharedMaterialKeys: Object.freeze(['golden_plumage', 'saddle_leather', 'brass_tack']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'strider_featherbeast',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: STRIDER_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
