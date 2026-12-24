/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_mossback_maul_bear.js
 * S5_PHASE2 Wave P2F37 Seat neon01:
 * `c11_mhb_mon_mossback_maul_bear` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 苔背裂爪熊 / 青苔重锤熊 / Mossback Maul Bear.
 *
 * Creature V3.2 upgrades:
 * - Ancient-forest heavy maul bear lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with a towering humped back armored in gnarled deadwood-keratin
 *   plates and thick forest-green moss cushions.
 * - Deep umber-brown shaggy coat, roaring broad ursine skull with rounded ears, amber eyes,
 *   and fanged predatory jaws articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`).
 * - Extra-broad, elongated muscular forearms shielded by bark-keratin bracers and armed
 *   with huge curved bone-white wood-splitting sickle claws, paired with sturdy plantigrade
 *   hindlegs strictly flush at `y = 0` on both LOD0 and LOD1, plus `JointConstraints` and
 *   `motionFit` (`preset: 'plantigrade'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bear_ursid",
  archetype: "heavy_biped",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3e3024",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#eba834",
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
        -0.15,
        0.025,
        0.125
      ],
      "max": [
        -0.1,
        0.1,
        0.2
      ]
    },
    "center": [
      -0.125,
      0.0625,
      0.1625
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#e89b2a",
    "eyelidHex": "#4a382b",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.125,
        0.025,
        0.125
      ],
      "max": [
        0.175,
        0.1,
        0.2
      ]
    },
    "center": [
      0.15,
      0.0625,
      0.1625
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#e89b2a",
    "eyelidHex": "#4a382b",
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


export const ASSET_ID = 'c11_mhb_mon_mossback_maul_bear';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.025;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'roar',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0, 0.125]),
      max: Object.freeze([-0.1, 0.125, 0.225]),
    }),
    center: Object.freeze([-0.125, 0.0625, 0.1625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0xe89b2a,
    eyelidHex: 0x4a382b,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.125, 0, 0.125]),
      max: Object.freeze([0.175, 0.125, 0.225]),
    }),
    center: Object.freeze([0.15, 0.0625, 0.1625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0xe89b2a,
    eyelidHex: 0x4a382b,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['bipedal_stand_roar', 'paw_lick_groom', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.56,
  sway: 0.056,
  lateral: 0.02,
  counter: 0.048,
  tailLag: 0.28,
  crestLag: 0.14,
  curiosity: 0.22,
  breathHz: 0.48,
  breath: 0.016,
  jawOpen: 0.48,
  windup: 0.34,
  strike: 0.15,
  recovery: 0.42,
  availableActions: AVAILABLE_ACTIONS,
});

const BEAR_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.14, 0.16], ry: [-0.14, 0.14], rz: [-0.1, 0.1] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.48], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.44 }),
  head: jointLimits('head', false, { rx: [-0.44, 0.5], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.54], ry: [0, 0], rz: [0, 0] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.82, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.82, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.82], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.82], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.32], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.28 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 15 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Deep umber-brown & chestnut ursine fur
  furUmber: paint('fur', 0x473022),
  furChestnut: paint('fur', 0x63432d),
  furDark: paint('fur', 0x2b1d15),
  earInner: paint('fur', 0x5c3e2e),
  // Deadwood-keratin carapace & lush forest-green moss mantle
  barkCarapace: paint('ashlar', 0x544434),
  barkRidge: paint('ashlar', 0x735e49),
  mossForest: paint('fur', 0x3b6e32),
  mossBright: paint('fur', 0x5c9646),
  mossDeep: paint('fur', 0x254a22),
  // Bone-white sickle wood-splitting claws & fangs
  clawBone: paint('ashlar', 0xe8e0cf),
  clawTip: 0xf7f2e8,
  clawBase: paint('ashlar', 0x8c7f6c),
  fangIvory: 0xf5efe0,
  // Broad ursine nose, amber eyes & dark sole pads
  noseDark: 0x1c1716,
  eyeAmber: 0xf0a629,
  eyePupil: 0x131212,
  eyeGlint: 0xffffff,
  pawPad: paint('ashlar', 0x29221e),
  // Oral cavity
  throat: 0x3b1a24,
  palate: 0x8f3e4b,
  gum: 0x2e2420,
  tongue: 0xd4707d,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeBearCoat(x, y, z, ny = 0) {
  const h = hash3(x, y, z);
  // Thick forest-green moss & deadwood-keratin shell over upper back
  if (ny > 0.52 && z > -16 && z < 16) {
    if (h > 0.7) return evalColor(PAL.mossBright, x, y, z);
    if (h > 0.32) return evalColor(PAL.mossForest, x, y, z);
    return evalColor(PAL.barkCarapace, x, y, z);
  }
  if (ny < -0.35) return evalColor(PAL.furDark, x, y, z);
  return evalColor(h > 0.65 ? PAL.furChestnut : PAL.furUmber, x, y, z);
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, shadeFn, mat = 1) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  const invX = 1 / Math.max(0.5, rx);
  const invY = 1 / Math.max(0.5, ry);
  const invZ = 1 / Math.max(0.5, rz);
  for (let z = z0; z <= z1; z++) {
    const dz = (z - cz) * invZ;
    const dz2 = dz * dz;
    if (dz2 > 1) continue;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * invY;
      const dyz2 = dy * dy + dz2;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * invX;
        if (dx * dx + dyz2 <= 1) {
          draw.point(x, y, z, evalColor(shadeFn, x, y, z), mat);
        }
      }
    }
  }
}

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 14) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, (x, y, z) => evalColor(shadeFn, x, y, z, t));
  }
}

function paintMossMound(draw, cx, cy, cz, rx, ry, rz) {
  fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, (x, y, z) => {
    const h = hash3(x, y, z);
    if (y > cy + ry * 0.35 && h > 0.45) return evalColor(PAL.mossBright, x, y, z);
    if (y < cy - ry * 0.25) return evalColor(PAL.barkCarapace, x, y, z);
    return evalColor(h > 0.65 ? PAL.mossDeep : PAL.mossForest, x, y, z);
  });
}

function buildProfiles() {
  // Heavy humped woodland bear chassis peaking at moss-armored shoulders (z = -23..+23)
  const body = axialProfile([
    [-23, 24.0, 5.4, 5.2],
    [-17, 25.8, 10.4, 9.6],
    [-8, 28.0, 12.6, 11.4],
    [2, 31.4, 14.0, 13.4],
    [9, 32.8, 13.8, 13.8],
    [16, 31.6, 10.6, 10.2],
    [23, 30.2, 8.2, 8.0],
  ]);

  // Broad roaring ursine skull & muzzle (z = 15..38)
  const head = axialProfile([
    [15, 30.8, 8.0, 7.8],
    [21, 31.4, 8.4, 8.0],
    [27, 30.4, 6.8, 6.6],
    [32, 29.0, 4.8, 4.8],
    [36, 28.2, 3.8, 3.8],
    [38, 27.8, 3.2, 3.2],
  ]);

  return { body, head };
}

export function buildMossbackMaulBearRig(assetId = ASSET_ID, ctx = {}) {
  const { body, head } = buildProfiles();
  const lodLevel = ctx.lodLevel ?? 0;
  const vs = ctx.voxelSizeMeters ?? VOXEL_SIZE;

  // Roaring fanged ursine jaws articulated via oralSculpt
  const hinge = [0, 27, 27];
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 27.4 - 0.08 * Math.max(0, z - 27),
    tip: 37,
    baleen: false,
    skin: (x, y, z, ny) => {
      if (z >= 36 && y >= 27.8) return PAL.noseDark;
      if (z >= 31 && ny > -0.1) return evalColor(PAL.furChestnut, x, y, z);
      return shadeBearCoat(x, y, z, ny);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoPelvis = loftSocketPlug(body, -6, -1, 0.24, 4);
  const plugNeckTorso = loftSocketPlug(body, 15, -1, 0.28, 2);
  const plugHeadNeck = loftSocketPlug(head, 21, -1, 0.3, 2);

  const kernel = rig(assetId, vs, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 31, tip: 37 },
    limits: BEAR_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });


function sculptorWithHeadMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
      );
      function loft(profile, start, end, shade) {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (color != null) point(x, y, z, color);
            }
          }
        }
      }
      draw({ point, rod, loft, clear });
    });
  };
}

  const part = sculptorWithHeadMat(kernel);

  // 1. Pelvis (heavy hindquarters with trailing moss & deadwood ridge)
  part('pelvis', 'root', [0, 26, -14], [-14, 14, -29], [14, 42, 4], (draw) => {
    draw.loft(body, -23, -5, shadeBearCoat, { capStart: true, capEnd: true });
    paintMossMound(draw, 0, 36.2, -11.0, 7.6, 3.4, 6.2);
  });

  // 2. Tail_0 (short compact furry bear tail)
  part('tail_0', 'pelvis', [0, 25, -22], [-4, 20, -28], [4, 29, -20], (draw) => {
    fillEllipsoid(draw, 0, 24.5, -24.0, 2.8, 2.8, 3.2, PAL.furUmber);
  });

  // 3. Torso (towering moss-and-deadwood armored shoulder hump)
  part('torso', 'pelvis', [0, 29, -6], [-17, 16, plugTorsoPelvis.from], [17, 51, 17], (draw) => {
    plugTorsoPelvis.draw(draw.loft, evalColor(PAL.furUmber, 0, 31, -6));
    draw.loft(body, -6, 16, shadeBearCoat);

    // Thick deadwood-keratin carapace arch & lush moss mantle over humped shoulders
    fillEllipsoid(draw, 0, 42.5, 6.5, 11.6, 4.8, 9.2, (x, y, z) =>
      y > 43.5 ? PAL.mossForest(x, y, z) : PAL.barkCarapace(x, y, z)
    );
    paintMossMound(draw, 0, 46.2, 6.0, 8.6, 3.6, 7.4);
    for (const s of [-1, 1]) {
      paintMossMound(draw, s * 8.4, 42.6, 7.2, 4.6, 3.4, 6.0);
      // Gnarled deadwood keratin shoulder ridges poking out of moss
      fillCapsule(draw, [s * 7.8, 44.5, 9.0], [s * 11.4, 48.8, 2.5], 2.0, 1.0, PAL.barkRidge, 8);
    }
    // Small bright moss fern crown along dorsal ridge
    fillCapsule(draw, [0, 48.0, 6.5], [0, 50.6, 3.5], 1.6, 0.8, PAL.mossBright, 6);
  });

  // 4. Neck_0 (massive shaggy ursine neck with mossy nape)
  part('neck_0', 'torso', [0, 31, 16], [-11, 20, plugNeckTorso.from], [11, 43, 24], (draw) => {
    plugNeckTorso.draw(draw.loft, evalColor(PAL.furUmber, 0, 31, 15));
    draw.loft(body, 14, 23, shadeBearCoat);
    paintMossMound(draw, 0, 39.2, 17.5, 6.4, 2.6, 4.2);
  });

  // 5. Head (broad roaring ursine skull, rounded furry ears, amber eyes & fanged upper jaw)
  part('head', 'neck_0', [0, 30, 22], [-11, 22, plugHeadNeck.from], [11, 43, 40], (draw) => {
    plugHeadNeck.draw(draw.loft, evalColor(PAL.furUmber, 0, 30, 21));
    const bearHeadSkin = (x, y, z, ny) => {
      if (z >= 36 && y >= 27.8) return PAL.noseDark;
      if (z >= 31 && ny > -0.1) return evalColor(PAL.furChestnut, x, y, z);
      return shadeBearCoat(x, y, z, ny);
    };
    draw.loft(head, 19, 38, (x, y, z, ny, nx, depth) => {
      if (Math.abs(x) >= 5 && (z - 28) ** 2 + (y - 32) ** 2 <= 2.2) return null;
      const col = mouth.upper(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return bearHeadSkin(x, y, z, ny);
      }
      return col;
    });

    // Thick mossy deadwood brow ridge on forehead
    paintMossMound(draw, 0, 38.4, 23.5, 5.4, 2.0, 3.8);

    for (const s of [-1, 1]) {
      // Rounded shaggy bear ears
      fillEllipsoid(draw, s * 6.8, 37.8, 22.0, 2.4, 2.8, 1.8, PAL.furUmber);
      draw.point(s * 7, 38, 23, evalColor(PAL.earInner, s * 7, 38, 23));

      // Option B recessed eye socket cavity + solid dark backing + 1-vox brow overhang
      for (const _es of [s]) {
        for (let _ey = 31; _ey <= 33; _ey++) {
          for (let _ez = 28; _ez <= 29; _ez++) {
            for (let _ex = 5; _ex <= 6; _ex++) draw.clear(_es * _ex, _ey, _ez);
            draw.point(_es * 4, _ey, _ez, 0x111014);
          }
          draw.point(_es * 5, _ey, 27, 0x111014);
        }
        for (let _ex = 5; _ex <= 6; _ex++) {
          for (let _ez = 28; _ez <= 29; _ez++) {
            draw.point(_es * _ex, 34, _ez, 0x4a382b, 'eyelid_skin');
          }
        }
      }
      // Orbital eyelid rim ('eyelid_skin') & fierce amber bear eyes ('eye_cornea')
      for (let z = 27; z <= 30; z++) {
        for (let dx = 5; dx <= 6; dx++) {
          draw.point(s * dx, 34, z, PAL.furUmber, 'eyelid_skin');
          draw.point(s * dx, 30, z, PAL.furUmber, 'eyelid_skin');
        }
      }
      fillEllipsoid(draw, s * 5.2, 32.0, 28.2, 1.2, 1.2, 1.3, PAL.eyeAmber, 'eye_cornea');
      draw.point(s * 6, 32, 29, PAL.eyePupil, 'eye_cornea');
      draw.point(s * 6, 33, 29, PAL.eyeGlint, 'eye_cornea');

      // Shaggy cheek ruffs
      fillEllipsoid(draw, s * 8.0, 30.2, 23.0, 2.4, 3.6, 3.4, PAL.furChestnut);

      // Protruding upper ivory bear fangs
      fillCapsule(draw, [s * 2.8, 27.6, 35.6], [s * 3.0, 24.8, 36.4], 0.9, 0.48, PAL.fangIvory, 6);
    }
    // Interior-only sealed throat bulkhead at z = 27 wrapped in umber bear fur
    for (let x = -2; x <= 2; x++) {
      for (let y = 25; y <= 29; y++) draw.point(x, y, 27, mouth.meta.throat);
      draw.point(x, 24, 27, evalColor(PAL.furUmber, x, 24, 27));
    }
    for (let y = 25; y <= 29; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 27, evalColor(PAL.furUmber, sx, y, 27));
    }
    // Interior-only vaulted palate roof (z = 33..34): palate strictly at x = 0 beneath dorsal muzzle fur
    for (let z = 33; z <= 34; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 30 : 28;
        for (let y = 22; y < yRoof; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, yRoof, z, PAL.palate);
          draw.point(0, yRoof + 1, z, evalColor(PAL.furChestnut, 0, yRoof + 1, z));
        } else {
          for (let y = yRoof; y <= 30; y++) draw.point(x, y, z, evalColor(PAL.furUmber, x, y, z));
        }
      }
    }
    for (let z = 33; z <= 37; z++) {
      draw.clear(0, 27, z);
    }
  });

  // 6. Jaw (articulated heavy roaring lower ursine jaw via oralSculpt)
  part('jaw', 'head', hinge, [-5, 22, 25], [5, 29, 38], (draw) => {
    draw.loft(head, 26, 37, (x, y, z, ny, nx, depth) => {
      const col = mouth.lower(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeBearCoat(x, y, z, ny);
      }
      return col;
    });
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-1.661, 27, 27, 2], [1.661, 27, 27, 2]], evalColor(PAL.furUmber, 0, 27, 27));
    for (const s of [-1, 1]) {
      fillCapsule(draw, [s * 2.4, 26.2, 34.8], [s * 2.6, 28.4, 35.6], 0.8, 0.45, PAL.fangIvory, 6);
    }
    // Interior-only recessed tongue trough (z = 33..34): tongue strictly at x = 0 above fur chin floor
    for (let z = 33; z <= 34; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax <= 1 ? 24 : 26;
        for (let y = yTop + 1; y <= 29; y++) draw.clear(x, y, z);
        draw.point(x, 22, z, evalColor(PAL.furUmber, x, 22, z));
        draw.point(x, 23, z, evalColor(PAL.furUmber, x, 23, z));
        if (ax === 0) {
          draw.point(0, yTop, z, PAL.tongue);
        } else {
          for (let y = 24; y <= yTop; y++) draw.point(x, y, z, evalColor(PAL.furUmber, x, y, z));
        }
      }
    }
    draw.point(0, 24, 35, evalColor(PAL.furUmber, 0, 24, 35));
    draw.point(0, 23, 35, evalColor(PAL.furUmber, 0, 23, 35));
  });

  // 7. Extra-Broad Elongated Forearms with Bark-Keratin Bracers & Huge Bone Sickle Claws (flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'FL' : 'FR';
    const sx = evenLo(s * 12);
    const fx = evenLo(s * 13);

    // Massive muscular shoulder & upper forelimb
    part(
      `leg_${side}_upper`,
      'torso',
      [sx, 28, 9],
      [sx - 6, 13, 2],
      [sx + 6, 37, 17],
      (draw) => {
        fillCapsule(draw, [sx, 30.5, 9.0], [fx, 15.0, 10.5], 5.6, 4.6, (x, y, z) =>
          y > 26 ? PAL.mossForest(x, y, z) : PAL.furUmber(x, y, z)
        );
      }
    );

    // Extra-broad armored forearm with gnarled deadwood keratin bracer & moss patches
    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [fx, 15, 11],
      [fx - 7, 3, 4],
      [fx + 7, 18, 19],
      (draw) => {
        fillCapsule(draw, [fx, 15.5, 10.5], [fx, 4.2, 12.6], 5.0, 4.4, PAL.furUmber, 12);
        // Heavy bark-keratin outer maul guard + moss crust
        fillEllipsoid(draw, fx + s * 2.2, 10.6, 11.4, 3.4, 5.4, 4.6, (x, y, z) =>
          y > 12 ? PAL.mossForest(x, y, z) : PAL.barkCarapace(x, y, z)
        );
        fillCapsule(draw, [fx + s * 3.8, 13.5, 9.8], [fx + s * 5.8, 16.4, 5.8], 1.8, 0.9, PAL.barkRidge, 8);
      }
    );

    // Massive broad forepaw armed with 4 huge curved bone-white sickle wood-splitting claws (y = 0)
    part(
      `paw_${side}`,
      `leg_${side}_lower`,
      [fx, 4, 13],
      [fx - 6, 0, 8],
      [fx + 6, 7, 25],
      (draw) => {
        // Broad bear forepaw cushion grounded strictly at y = 0..3
        for (let y = 0; y <= 3; y++) {
          for (let dx = -4; dx <= 4; dx++) {
            for (let dz = 9; dz <= 16; dz++) {
              if (Math.abs(dx) === 4 && (dz === 9 || dz === 16)) continue;
              const col = y === 0 ? evalColor(PAL.pawPad, fx + dx, y, dz) : evalColor(PAL.furUmber, fx + dx, y, dz);
              draw.point(fx + dx, y, dz, col);
            }
          }
        }
        // 4 massive curved bone-white wood-splitting sickle claws reaching forward to z = 23..24
        const clawX = [-3.0, -1.0, 1.0, 3.0];
        for (let ci = 0; ci < clawX.length; ci++) {
          const cx = Math.round(fx + clawX[ci]);
          const len = ci === 1 || ci === 2 ? 7 : 6;
          for (let i = 1; i <= len; i++) {
            const cz = 16 + i;
            const arch = i <= 3 ? 3 : i <= 5 ? 2 : 1;
            const col = i >= len - 1 ? PAL.clawTip : i <= 2 ? evalColor(PAL.clawBase, cx, arch, cz) : evalColor(PAL.clawBone, cx, arch, cz);
            draw.point(cx, 0, cz, col);
            draw.point(cx, 1, cz, col);
            if (arch >= 2) draw.point(cx, 2, cz, evalColor(PAL.clawBone, cx, 2, cz));
            if (arch >= 3 && (ci === 1 || ci === 2)) draw.point(cx, 3, cz, evalColor(PAL.clawBone, cx, 3, cz));
          }
        }
      }
    );
  }

  // 8. Sturdy Plantigrade Ursine Hindlegs & Broad Clawed Feet (strictly flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'BL' : 'BR';
    const px = evenLo(s * 10);

    part(
      `leg_${side}_upper`,
      'pelvis',
      [px, 23, -14],
      [px - 6, 10, -21],
      [px + 6, 30, -8],
      (draw) => {
        fillCapsule(draw, [px, 24.5, -14.0], [px, 11.8, -16.2], 5.0, 3.8, PAL.furUmber, 12);
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [px, 12, -16],
      [px - 5, 2, -21],
      [px + 5, 14, -11],
      (draw) => {
        fillCapsule(draw, [px, 12.0, -16.2], [px, 3.6, -15.0], 3.8, 3.2, PAL.furUmber, 10);
      }
    );

    part(
      `paw_${side}`,
      `leg_${side}_lower`,
      [px, 3, -15],
      [px - 5, 0, -19],
      [px + 5, 5, -7],
      (draw) => {
        // Broad plantigrade hind bear foot grounded at y = 0..2
        for (let y = 0; y <= 2; y++) {
          for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -18; dz <= -11; dz++) {
              if (Math.abs(dx) === 3 && (dz === -18 || dz === -11)) continue;
              const col = y === 0 ? evalColor(PAL.pawPad, px + dx, y, dz) : evalColor(PAL.furUmber, px + dx, y, dz);
              draw.point(px + dx, y, dz, col);
            }
          }
        }
        // 3 sturdy bone hind claws grounded at y = 0
        for (const cdx of [-2, 0, 2]) {
          for (let dz = -10; dz <= -8; dz++) {
            const col = dz === -8 ? PAL.clawTip : evalColor(PAL.clawBone, px + cdx, 0, dz);
            draw.point(px + cdx, 0, dz, col);
            draw.point(px + cdx, 1, dz, col);
          }
        }
      }
    );
  }

  const handle = kernel.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return Object.assign(handle, {
    oral: mouth.meta,
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    lodLevel,
  });
}

function _w7b_orig_buildVisual(ctx = {}) {
  return buildMossbackMaulBearRig(ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildMossbackMaulBearRig(ASSET_ID, ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildMossbackMaulBearRig(ASSET_ID, ctx);
}

const BEAR_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '苔背裂爪熊',
  nameEn: 'Mossback Knuckle-Maul Bear',
  lore: '盘踞古林溪谷的重装裂爪巨熊，隆起肩背覆满森绿厚苔与朽木角质护壳，格外宽厚粗长的前臂配镰刀状骨白裂木巨爪，咆哮獠牙巨口威势逼人。',
  tags: [
    'monsters',
    'c11_mid_tier_beast',
    'temperate_woodland',
    'maul_bear',
    'mossback',
    'quadruped',
  ],
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'C',
  habitatBiome: 'temperate_woodland',
  breakableParts: ['moss_bark_carapace', 'sickle_bone_foreclaws'],
  weaknessDamageType: 'fire_slashing',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildMossbackMaulBearRig(ASSET_ID, {
      lodLevel: 0,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      motionFit: MOTION_FIT,
      ...opts,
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
  name: '苔背裂爪熊',
  nameEn: 'Mossback Knuckle-Maul Bear',
  lore: '盘踞古林溪谷的重装裂爪巨熊，隆起肩背覆满森绿厚苔与朽木角质护壳，格外宽厚粗长的前臂配镰刀状骨白裂木巨爪，咆哮獠牙巨口威势逼人。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.96, h: 1.28, d: 1.68 }),
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'temperate_woodland',
    'maul_bear',
    'mossback',
    'quadruped',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 148,
    maxPrimitives: 210,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'umber_fur', 'forest_moss', 'bone_claw']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    threatRank: 'C',
    habitatBiome: 'temperate_woodland',
    breakableParts: Object.freeze(['moss_bark_carapace', 'sickle_bone_foreclaws']),
    weaknessDamageType: 'fire_slashing',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'mossback_maul_bear',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: BEAR_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
