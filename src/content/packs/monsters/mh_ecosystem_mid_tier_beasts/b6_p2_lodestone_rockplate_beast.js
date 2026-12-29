/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_lodestone_rockplate_beast.js
 * S5_PHASE2 Wave P2F36 Seat neon01:
 * `c11_mhb_mon_lodestone_rockplate_beast` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 磁石岩甲兽 / 吸铁岩甲兽 / Lodestone Magnetic Rockplate Beast.
 *
 * Creature V3.2 upgrades:
 * - Heavy subterranean magnetite quadruped lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) beneath thick black-iron rockplate slabs, glowing magnetic-blue and
 *   indigo-violet ore fissures, and hovering magnetic-crystal dorsal spines.
 * - Broad heavy-jawed armored skull with overhanging magnetite brow plates, glowing cyan
 *   eyes, and wide crushing jaws articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`).
 * - Three-segment armored tail (`tail_0 -> tail_1 -> tail_2`) terminating in a massive
 *   faceted lodestone hammer club veined with glowing magnetic-indigo energy.
 * - Four stout pillar-like armored legs (`leg_{FL,FR,BL,BR}_{upper,lower} -> paw_*`) with
 *   heavy iron-clawed feet strictly flush at `y = 0` on both LOD0 and LOD1, paired with
 *   `JointConstraints` and `motionFit` (`preset: 'heavy'`).
 */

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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "construct_golem",
  archetype: "heavy_biped",
  intelligenceTier: "Low",
  dignityTier: "StoicConstruct",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4a4642",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#6ef2d8",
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
        -0.175,
        0,
        0.125
      ],
      "max": [
        -0.125,
        0.075,
        0.175
      ]
    },
    "center": [
      -0.15,
      0.0375,
      0.15
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#6ef2d8",
    "eyelidHex": 3948616,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#6ef2d8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.15,
        0,
        0.125
      ],
      "max": [
        0.2,
        0.075,
        0.175
      ]
    },
    "center": [
      0.175,
      0.0375,
      0.15
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#6ef2d8",
    "eyelidHex": 3948616,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#6ef2d8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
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
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'c11_mhb_mon_lodestone_rockplate_beast';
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.175, -0.025, 0.1]),
      max: Object.freeze([-0.125, 0.1, 0.2]),
    }),
    center: Object.freeze([-0.15, 0.0375, 0.15]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0x5ae4ff,
    eyelidHex: 0x3c4048,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.15, -0.025, 0.1]),
      max: Object.freeze([0.2, 0.1, 0.2]),
    }),
    center: Object.freeze([0.175, 0.0375, 0.15]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0x5ae4ff,
    eyelidHex: 0x3c4048,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'heavy',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.36,
  sway: 0.048,
  lateral: 0.015,
  counter: 0.038,
  tailLag: 0.58,
  crestLag: 0.14,
  curiosity: 0.16,
  breathHz: 0.44,
  breath: 0.014,
  jawOpen: 0.44,
  windup: 0.4,
  strike: 0.18,
  recovery: 0.46,
  availableActions: AVAILABLE_ACTIONS,
});

const LODESTONE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.12, 0.14], ry: [-0.12, 0.12], rz: [-0.1, 0.1] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.34, 0.4], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.38 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.48], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.3, 0.34], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.38 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.32, 0.36], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.42 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.3, 0.34], ry: [-0.52, 0.52], rz: [-0.2, 0.2], bend: 0.44 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 14 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Black-iron magnetite & deep basalt rockplate armor
  rockDark: paint('ashlar', 0x282d36),
  rockMid: paint('ashlar', 0x434b57),
  rockLight: paint('ashlar', 0x626c7b),
  bellyStone: paint('ashlar', 0x343842),
  // Glowing magnetic-blue & indigo-violet mineral ore veins
  magBlue: paint('glaze', 0x3b8eff),
  magCyan: paint('glaze', 0x82dcff),
  magIndigo: paint('glaze', 0x7b4dff),
  // Eyes & crushing teeth
  eyeGlow: 0x6ee7ff,
  eyePupil: 0x131826,
  eyeGlint: 0xffffff,
  toothRock: 0xc2ccd6,
  // Oral cavity
  throat: 0x221b36,
  palate: 0x4c3a73,
  gum: 0x644f94,
  tongue: 0x8168b8,
  // Heavy iron claws
  clawIron: paint('ashlar', 0x1c2027),
  clawEdge: 0x7d8ca0,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeLodestoneHide(x, y, z, ny = 0) {
  if (ny < -0.35) return evalColor(PAL.bellyStone, x, y, z);

  // Geometric basalt plate seams with glowing magnetic ore veins
  const veinWave = Math.sin(z * 0.42 + Math.abs(x) * 0.35);
  const crossWave = Math.cos(z * 0.25 - Math.abs(x) * 0.48);
  if (Math.abs(veinWave) < 0.12 && ny > 0.05) {
    return evalColor(crossWave > 0 ? PAL.magBlue : PAL.magIndigo, x, y, z);
  }

  const plateBand = ((Math.round(z) % 6) + 6) % 6;
  if (plateBand === 0) return evalColor(PAL.rockDark, x, y, z);
  if (plateBand === 5 && ny > 0.2) return evalColor(PAL.rockLight, x, y, z);
  return evalColor(ny > 0.45 ? PAL.rockDark : PAL.rockMid, x, y, z);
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

function paintArmorSlab(draw, cx, cy, cz, rx, ry, rz) {
  fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, (x, y, z) => {
    const dx = Math.abs(x - cx) / Math.max(1, rx);
    const dz = Math.abs(z - cz) / Math.max(1, rz);
    if (dx + dz > 1.15) return evalColor(PAL.rockLight, x, y, z);
    if (Math.abs(x - cx) < 0.9 && y > cy) return evalColor(PAL.magIndigo, x, y, z);
    return evalColor(PAL.rockDark, x, y, z);
  });
}

function paintMagneticCrystal(draw, base, tip, rBase) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.55,
    (x, y, z, t) =>
      t > 0.72 ? PAL.magCyan(x, y, z) : t < 0.3 ? PAL.magIndigo(x, y, z) : PAL.magBlue(x, y, z),
    10
  );
}

function buildProfiles() {
  // Massive heavy rockplate fortress torso (z = -22..+22)
  const body = axialProfile([
    [-22, 18.8, 7.6, 6.8],
    [-16, 20.4, 11.4, 9.2],
    [-8, 22.0, 13.8, 10.6],
    [2, 23.4, 14.8, 11.8],
    [10, 22.4, 13.2, 10.8],
    [16, 20.4, 10.0, 8.6],
    [22, 19.0, 8.2, 7.4],
  ]);

  // Wide heavy-jawed magnetite crushing skull (z = 13..34)
  const head = axialProfile([
    [13, 19.6, 8.2, 7.2],
    [19, 19.2, 8.6, 7.2],
    [25, 18.2, 7.8, 6.4],
    [30, 17.2, 6.4, 5.4],
    [34, 16.6, 5.2, 4.4],
  ]);

  // Heavy armored 3-segment tail leading into lodestone hammer club (z = -48..-14)
  const tail = axialProfile([
    [-48, 15.6, 3.8, 3.4],
    [-38, 16.4, 4.8, 4.2],
    [-28, 17.6, 6.2, 5.4],
    [-18, 19.2, 7.8, 6.6],
    [-14, 20.0, 8.8, 7.4],
  ]);

  return { body, head, tail };
}

export function buildLodestoneRockplateBeastRig(assetId = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodLevel = ctx.lodLevel ?? 0;
  const vs = ctx.voxelSizeMeters ?? VOXEL_SIZE;

  // Wide crushing magnetite jaws articulated via oralSculpt
  const hinge = [0, 16, 23];
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 16.2 - 0.06 * Math.max(0, z - 23),
    tip: 33,
    baleen: false,
    skin: (x, y, z, ny) => shadeLodestoneHide(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoPelvis = loftSocketPlug(body, -6, -1, 0.24, 4);
  const plugNeckTorso = loftSocketPlug(body, 15, -1, 0.28, 2);
  const plugHeadNeck = loftSocketPlug(head, 19, -1, 0.3, 2);
  const plugTailPelvis = loftSocketPlug(tail, -21, 1, 0.26, 2);
  const plugTail1 = loftSocketPlug(tail, -32, 1, 0.26, 2);
  const plugTail2 = loftSocketPlug(tail, -42, 1, 0.26, 2);

  const kernel = rig(assetId, vs, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 27, tip: 33 },
    limits: LODESTONE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_kernel = kernel.bone.bind(kernel);
  const _w12PrimaryMat = (b) => {
    return (b.includes('paw') || b.includes('claw') || b.includes('foot')) ? 'stone' : (b.includes('torso') || b.includes('spine') || b.includes('plate')) ? 'iron' : 'stone';
  };
  const _w12PalMap = [
    [0x82dcff, 'emissive_rune', null],
    [0x3b8eff, 'glass', null],
    [0x7b4dff, 'glass', null],
    [0x7d8ca0, 'forged_metal', 'paw'],
    [0x1c2027, 'forged_metal', 'paw'],
    [0xc2ccd6, 'plaster', 'oral'],
    [0x221b36, 'skin_living', 'oral'],
    [0x4c3a73, 'skin_living', 'oral'],
    [0x644f94, 'skin_living', 'oral'],
    [0x8168b8, 'skin_living', 'oral'],
    [0x282d36, 'stone', null],
    [0x434b57, 'stone', null],
    [0x626c7b, 'stone', null],
    [0x343842, 'stone', null],
  ];
  const _w12Nearest = (rgb, b) => {
    const isOral = b === 'head' || b === 'jaw';
    const isPaw = b.includes('paw') || b.includes('claw') || b.includes('foot');
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = _w12PrimaryMat(b);
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      if (e[2] === 'oral' && !isOral) continue;
      if (e[2] === 'paw' && !isPaw) continue;
      const hx = e[0];
      const dr = r - ((hx >>> 16) & 0xff), dg = gr - ((hx >>> 8) & 0xff), db = bl - (hx & 0xff);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestM = e[1]; }
    }
    return bestM;
  };
  const _w12Classify = (g, b) => {
    const cells = g?.cells;
    if (!cells) return;
    const pm = _w12PrimaryMat(b);
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _w12Nearest(rgb, b);
      if (mk && mk !== pm) cells[i] = (g._resolveMatId(mk) << 24) | rgb;
    }
  };
  kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) =>
    (!dims || typeof drawFn !== 'function')
      ? _w12OrigBone_kernel(boneName, parentName, pivot, dims, origin, drawFn)
      :     _w12OrigBone_kernel(boneName, parentName, pivot, dims, origin, (g) => {
      const pm = _w12PrimaryMat(boneName);
      g.materialKeys = [pm];
      g._matIndexByKey = new Map([[pm, 1]]);
      if (typeof drawFn === 'function') drawFn(g);
      _w12Classify(g, boneName);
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

  // 1. Pelvis (heavy armored hindquarters with magnetic ore slabs & hovering crystal spine)
  part('pelvis', 'root', [0, 20, -13], [-15, 10, -24], [15, 40, -4], (draw) => {
    draw.loft(body, -22, -5, shadeLodestoneHide);
    paintArmorSlab(draw, 0, 30.0, -12.0, 9.6, 3.2, 7.0);
    // Slightly levitating dorsal magnetic crystal prism above recessed glowing socket
    fillEllipsoid(draw, 0, 32.8, -13.0, 2.2, 1.0, 2.2, PAL.magBlue);
    paintMagneticCrystal(draw, [0, 34.8, -13.0], [0, 39.2, -16.0], 1.8);
  });

  // 2. Torso (fortress-like magnetite backplates, shoulder slabs & hovering magnetic crystal spines)
  part('torso', 'pelvis', [0, 22, -6], [-18, 10, plugTorsoPelvis.from], [18, 46, 17], (draw) => {
    plugTorsoPelvis.draw(draw.loft, evalColor(PAL.rockDark, 0, 23, -6));
    draw.loft(body, -6, 16, shadeLodestoneHide);

    // Thick overlapping black-iron magnetite backplate slabs
    paintArmorSlab(draw, 0, 34.0, 5.0, 11.4, 3.6, 8.2);
    paintArmorSlab(draw, 0, 33.0, -3.5, 10.6, 3.2, 6.2);

    // Massive armored shoulder pauldrons & hovering magnetic crystal spines
    for (const s of [-1, 1]) {
      paintArmorSlab(draw, s * 12.6, 28.5, 6.0, 4.6, 5.2, 7.6);
      // Hovering shoulder magnetic crystal shard (1.5-voxel magnetic levitation gap)
      fillEllipsoid(draw, s * 11.4, 33.4, 5.0, 1.8, 0.9, 1.8, PAL.magIndigo);
      paintMagneticCrystal(draw, [s * 12.6, 35.6, 5.0], [s * 16.4, 42.4, 1.0], 1.9);
    }

    // Twin central hovering magnetic crystal dorsal spines
    fillEllipsoid(draw, 0, 37.2, 6.5, 2.4, 1.0, 2.4, PAL.magBlue);
    paintMagneticCrystal(draw, [0, 39.2, 6.5], [0, 45.2, 2.8], 2.2);

    fillEllipsoid(draw, 0, 36.2, -2.5, 2.2, 1.0, 2.2, PAL.magIndigo);
    paintMagneticCrystal(draw, [0, 38.2, -2.5], [0, 43.4, -6.2], 2.0);
  });

  // 3. Neck_0 (short thick armored magnetite collar)
  part('neck_0', 'torso', [0, 20, 16], [-11, 11, plugNeckTorso.from], [11, 33, 23], (draw) => {
    plugNeckTorso.draw(draw.loft, evalColor(PAL.rockDark, 0, 20, 15));
    draw.loft(body, 14, 22, shadeLodestoneHide);
    paintArmorSlab(draw, 0, 27.6, 17.5, 7.8, 2.6, 4.6);
  });

  // 4. Head (broad armored skull, overhanging magnetite brow, magnetic-cyan eyes & rock-crushing upper jaw)
  part('head', 'neck_0', [0, 19, 20], [-11, 12, plugHeadNeck.from], [11, 32, 36], (draw) => {
    plugHeadNeck.draw(draw.loft, evalColor(PAL.rockDark, 0, 19, 19));
    draw.loft(head, 17, 34, (x, y, z, ny) => {
      if (Math.abs(x) >= 6 && (z - 25) ** 2 + (y - 20) ** 2 <= 2.2) return null;
      if (z >= 28 && y < 17) return null;
      return shadeLodestoneHide(x, y, z, ny);
    });

    // Seal cranial neck/throat wall behind oral cavity (exterior stone-wrapped)
    for (let z = hinge[2] - 3; z <= 22; z++) {
      for (let x = -4; x <= 4; x++) {
        for (let y = hinge[1] - 2; y <= hinge[1] + 2; y++) {
          draw.point(x, y, z, evalColor(PAL.rockDark, x, y, z));
        }
      }
    }

    // Thick armored magnetite forehead crest & swept cheek horns
    paintArmorSlab(draw, 0, 25.4, 23.5, 6.8, 2.6, 6.2);
    paintMagneticCrystal(draw, [0, 27.8, 22.0], [0, 31.2, 18.0], 1.5);

    for (const s of [-1, 1]) {
      // Swept magnetite cheek armor spikes
      fillCapsule(draw, [s * 7.2, 21.0, 21.5], [s * 10.6, 22.8, 16.5], 2.2, 1.1, PAL.rockLight, 8);
      // Option B recessed eye socket cavity + solid dark backing + 1-vox brow overhang
      for (const _es of [s]) {
        for (let _ey = 19; _ey <= 21; _ey++) {
          for (let _ez = 25; _ez <= 26; _ez++) {
            for (let _ex = 6; _ex <= 7; _ex++) draw.clear(_es * _ex, _ey, _ez);
            draw.point(_es * 5, _ey, _ez, 0x111014);
          }
          draw.point(_es * 6, _ey, 24, 0x111014);
        }
        for (let _ex = 6; _ex <= 7; _ex++) {
          for (let _ez = 25; _ez <= 26; _ez++) {
            draw.point(_es * _ex, 22, _ez, 0x3c4048, 'eyelid_skin');
          }
        }
      }
      // Orbital eyelid rim ('eyelid_skin') & glowing magnetic-cyan eyes ('eye_cornea')
      for (let z = 24; z <= 27; z++) {
        for (let dx = 6; dx <= 7; dx++) {
          draw.point(s * dx, 22, z, PAL.rockDark, 'eyelid_skin');
          draw.point(s * dx, 18, z, PAL.rockDark, 'eyelid_skin');
        }
      }
      fillEllipsoid(draw, s * 6.8, 20.0, 25.4, 1.2, 1.2, 1.3, PAL.eyeGlow, 'eye_luminous');
      draw.point(s * 7, 20, 26, PAL.eyePupil, 'eye_luminous');
      draw.point(s * 7, 21, 26, PAL.eyeGlint, 'eye_luminous');
      // Heavy crushing upper rock-molars / tusks
      fillCapsule(draw, [s * 3.8, 16.4, 31.4], [s * 4.0, 14.4, 32.0], 0.9, 0.55, PAL.toothRock, 5);
    }
    // Strictly enclosed interior throat bulkhead + vaulted centerline palate
    for (let z = 23; z <= 26; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 14; y <= 18; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 13, z, evalColor(PAL.rockDark, x, 13, z));
      }
      for (const sx of [-3, 3]) {
        for (let y = 14; y <= 18; y++) draw.point(sx, y, z, evalColor(PAL.rockDark, sx, y, z));
      }
    }
    for (let z = 29; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 19 : 17;
        for (let y = 12; y < yRoof; y++) draw.clear(x, y, z);
        draw.point(x, yRoof, z, ax === 0 ? PAL.palate : evalColor(PAL.rockDark, x, yRoof, z));
      }
    }
  });

  // 5. Jaw (broad heavy crushing lower jaw with interior-only tongue)
  part('jaw', 'head', hinge, [-7, 11, 21], [7, 18, 34], (draw) => {
    draw.loft(head, 22, 33, (x, y, z, ny) => (y > 15 ? null : shadeLodestoneHide(x, y, z, ny)));
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-1.827, 16, 23, 3], [1.827, 16, 23, 3]], evalColor(PAL.rockDark, 0, 16, 23));
    // Heavy armored stone chin block
    fillEllipsoid(draw, 0, 13.0, 29.0, 4.8, 2.0, 4.0, PAL.rockDark);
    for (const s of [-1, 1]) {
      fillCapsule(draw, [s * 3.4, 15.6, 30.8], [s * 3.6, 17.2, 31.4], 0.85, 0.5, PAL.toothRock, 5);
    }
    for (let z = 29; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax <= 1 ? 14 : 16;
        for (let y = yTop + 1; y <= 18; y++) draw.clear(x, y, z);
        if (ax === 0) {
          for (let y = 11; y <= 13; y++) draw.point(0, y, z, evalColor(PAL.rockDark, 0, y, z));
          draw.point(0, 14, z, PAL.tongue);
        } else {
          draw.point(x, yTop, z, evalColor(PAL.rockDark, x, yTop, z));
        }
      }
    }
  });

  // 6. Three-Segment Armored Tail Terminating in Massive Lodestone Hammer Club (tail_0..tail_2)
  part('tail_0', 'pelvis', [0, 19, -21], [-10, 11, -34], [10, 28, plugTailPelvis.to ?? -15], (draw) => {
    plugTailPelvis.draw(draw.loft, evalColor(PAL.rockDark, 0, 19, -21));
    draw.loft(tail, -33, -20, shadeLodestoneHide);
    paintArmorSlab(draw, 0, 24.4, -26.0, 5.2, 2.0, 5.2);
  });

  part('tail_1', 'tail_0', [0, 17, -32], [-8, 10, -44], [8, 25, plugTail1.to ?? -26], (draw) => {
    plugTail1.draw(draw.loft, evalColor(PAL.rockDark, 0, 17, -32));
    draw.loft(tail, -43, -31, shadeLodestoneHide);
    paintArmorSlab(draw, 0, 21.6, -37.0, 4.2, 1.8, 4.8);
  });

  part('tail_2', 'tail_1', [0, 16, -42], [-10, 8, -58], [10, 25, plugTail2.to ?? -37], (draw) => {
    plugTail2.draw(draw.loft, evalColor(PAL.rockDark, 0, 16, -42));
    draw.loft(tail, -48, -41, shadeLodestoneHide);
    // Massive faceted lodestone tail hammer club laced with glowing magnetic-blue & indigo veins
    fillEllipsoid(draw, 0, 16.0, -51.5, 7.6, 6.2, 6.2, (x, y, z) => {
      if (Math.abs(y - 16.0) < 1.1) return evalColor(PAL.magBlue, x, y, z);
      if (Math.abs(x) < 1.1 && z < -48) return evalColor(PAL.magIndigo, x, y, z);
      if (Math.abs(x) > 5.8) return evalColor(PAL.rockLight, x, y, z);
      return evalColor(PAL.rockDark, x, y, z);
    });
    // Protruding magnetic crystal studs on both sides of the lodestone hammer
    for (const s of [-1, 1]) {
      paintMagneticCrystal(draw, [s * 6.5, 16.0, -51.5], [s * 9.8, 17.6, -52.5], 1.8);
    }
    paintMagneticCrystal(draw, [0, 21.0, -51.5], [0, 24.4, -53.5], 1.6);
  });

  // 7. Four Heavy Armored Pillar Legs & Iron-Clawed Feet (strictly flush at y = 0)
  const legSpecs = [
    { side: 'FL', parent: 'torso', sx: evenLo(-12), sz: 9, footZ: 10 },
    { side: 'FR', parent: 'torso', sx: evenLo(12), sz: 9, footZ: 10 },
    { side: 'BL', parent: 'pelvis', sx: evenLo(-11), sz: -14, footZ: -14 },
    { side: 'BR', parent: 'pelvis', sx: evenLo(11), sz: -14, footZ: -14 },
  ];

  for (const lg of legSpecs) {
    const px = lg.sx;
    const fz = evenLo(lg.footZ);

    // Massive rock-armored columnar upper leg
    part(
      `leg_${lg.side}_upper`,
      lg.parent,
      [px, 18, lg.sz],
      [px - 6, 9, lg.sz - 6],
      [px + 6, 25, lg.sz + 6],
      (draw) => {
        fillCapsule(draw, [px, 20.5, lg.sz], [px, 11.0, fz], 5.0, 4.2, (x, y, z) =>
          shadeLodestoneHide(x, y, z, 0.25)
        );
      }
    );

    // Thick basalt pillar lower leg with glowing magnetic knee ring
    part(
      `leg_${lg.side}_lower`,
      `leg_${lg.side}_upper`,
      [px, 11, fz],
      [px - 6, 2, fz - 6],
      [px + 6, 13, fz + 6],
      (draw) => {
        fillCapsule(draw, [px, 11.2, fz], [px, 3.6, fz], 4.2, 3.8, (x, y, z) =>
          Math.abs(y - 9.0) < 0.9 ? evalColor(PAL.magBlue, x, y, z) : evalColor(PAL.rockDark, x, y, z)
        );
      }
    );

    // Broad columnar foot with 3 heavy iron claws strictly flush at y = 0 on both LOD0 and LOD1
    part(
      `paw_${lg.side}`,
      `leg_${lg.side}_lower`,
      [px, 4, fz],
      [px - 6, 0, fz - 5],
      [px + 6, 6, fz + 7],
      (draw) => {
        for (let y = 0; y <= 3; y++) {
          for (let dx = -4; dx <= 4; dx++) {
            for (let dz = -4; dz <= 3; dz++) {
              if (Math.abs(dx) === 4 && Math.abs(dz) >= 3) continue;
              const col = y === 3 ? evalColor(PAL.rockLight, px + dx, y, fz + dz) : evalColor(PAL.rockDark, px + dx, y, fz + dz);
              draw.point(px + dx, y, fz + dz, col);
            }
          }
        }
        // 3 thick forward iron claws grounded flush at y = 0
        for (const cdx of [-3, 0, 3]) {
          for (let dz = 4; dz <= 6; dz++) {
            const col = dz === 6 ? PAL.clawEdge : evalColor(PAL.clawIron, px + cdx, 0, fz + dz);
            draw.point(px + cdx, 0, fz + dz, col);
            draw.point(px + cdx, 1, fz + dz, col);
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
    oral: { ...mouth.meta, back: 27, tip: 33 },
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    lodLevel,
  });
}

function _w8aOrig_buildVisual(ctx = {}) {
  return buildLodestoneRockplateBeastRig(ASSET_ID, ctx);
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildLodestoneRockplateBeastRig(ASSET_ID, ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildLodestoneRockplateBeastRig(ASSET_ID, ctx);
}

const LODESTONE_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '磁石岩甲兽',
  nameEn: 'Lodestone Magnetic Rockplate Beast',
  lore: '背负厚重黑铁磁石板甲与微浮磁晶脊刺的深窟重装巨兽，粗壮重柱四肢与宽阔重颚口腔极具压迫感，长尾末端缀有泛着磁蓝靛紫矿脉辉光的磁铁石锤。',
  tags: [
    'monsters',
    'c11_mid_tier_beast',
    'underworld_deep_cavern',
    'lodestone_beast',
    'magnetic_armor',
    'quadruped',
  ],
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'B',
  habitatBiome: 'underworld_deep_cavern',
  breakableParts: ['lodestone_backplates', 'magnetic_tail_hammer'],
  weaknessDamageType: 'water_bludgeoning',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildLodestoneRockplateBeastRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '磁石岩甲兽',
  nameEn: 'Lodestone Magnetic Rockplate Beast',
  lore: '背负厚重黑铁磁石板甲与微浮磁晶脊刺的深窟重装巨兽，粗壮重柱四肢与宽阔重颚口腔极具压迫感，长尾末端缀有泛着磁蓝靛紫矿脉辉光的磁铁石锤。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.92, h: 1.18, d: 2.3 }),
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'underworld_deep_cavern',
    'lodestone_beast',
    'magnetic_armor',
    'quadruped',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 154,
    maxPrimitives: 218,
    sharedMaterialKeys: Object.freeze(['stone', 'iron', 'glass', 'emissive_rune', 'forged_metal', 'plaster']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    threatRank: 'B',
    habitatBiome: 'underworld_deep_cavern',
    breakableParts: Object.freeze(['lodestone_backplates', 'magnetic_tail_hammer']),
    weaknessDamageType: 'water_bludgeoning',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'lodestone_rockplate_beast',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: LODESTONE_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
