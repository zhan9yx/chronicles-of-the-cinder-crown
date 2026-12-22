/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_frostfang_tundra_wolf.js
 * S5_PHASE2 Wave P2F35 Seat neon01:
 * `c11_mhb_mon_frostfang_tundra_wolf` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 霜牙苔原狼 / 冰牙雪原狼 / Frost-Fang Tundra Direwolf.
 *
 * Creature V3.2 upgrades:
 * - Agile giant tundra direwolf lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with athletic tucked waist, deep barrel chest, thick silver-grey and
 *   frost-blue shaggy neck-shoulder mane, and crisp snow-white underbelly.
 * - Predatory lupine skull with tall alert ears, jagged ice-crystal brow ridges, glowing
 *   ice-cyan eyes, elongated snout articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`), and long crystalline ice-blue fangs
 *   protruding cleanly from the jaws.
 * - Lush two-segment frosted plume tail (`tail_0 -> tail_1`) and four lean muscular canine
 *   legs (`leg_{FL,FR,BL,BR}_{upper,lower} -> paw_*`) with sharp claws strictly flush at
 *   `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` and `motionFit`
 *   (`preset: 'canid'`).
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
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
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
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#70dcff",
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
        -0.115,
        -0.023,
        0.138
      ],
      "max": [
        -0.069,
        0.092,
        0.207
      ]
    },
    "center": [
      -0.092,
      0.046,
      0.184
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.023,
    "pupilShape": "VerticalSlit",
    "irisHex": "#7ceeff",
    "eyelidHex": "#566474",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ceeff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.092,
        -0.023,
        0.138
      ],
      "max": [
        0.138,
        0.092,
        0.207
      ]
    },
    "center": [
      0.115,
      0.046,
      0.184
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.023,
    "pupilShape": "VerticalSlit",
    "irisHex": "#7ceeff",
    "eyelidHex": "#566474",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ceeff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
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


export const ASSET_ID = 'c11_mhb_mon_frostfang_tundra_wolf';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.023;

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
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.115, -0.023, 0.138]),
      max: Object.freeze([-0.069, 0.092, 0.207]),
    }),
    center: Object.freeze([-0.092, 0.046, 0.184]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.023,
    pupilShape: 'VerticalSlit',
    irisHex: 0x7ceeff,
    eyelidHex: 0x566474,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.092, -0.023, 0.138]),
      max: Object.freeze([0.138, 0.092, 0.207]),
    }),
    center: Object.freeze([0.115, 0.046, 0.184]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.023,
    pupilShape: 'VerticalSlit',
    irisHex: 0x7ceeff,
    eyelidHex: 0x566474,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['pack_howl', 'play_bow', 'paw_lick_groom', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.9,
  sway: 0.044,
  lateral: 0.018,
  counter: 0.052,
  tailLag: 0.54,
  crestLag: 0.2,
  curiosity: 0.34,
  breathHz: 0.62,
  breath: 0.014,
  jawOpen: 0.46,
  windup: 0.26,
  strike: 0.12,
  recovery: 0.32,
  availableActions: AVAILABLE_ACTIONS,
});

const WOLF_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.16, 0.18], ry: [-0.16, 0.16], rz: [-0.12, 0.12] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.54], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.5 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.54], ry: [-0.58, 0.58], rz: [-0.26, 0.26], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.52], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.48], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.42, 0.48], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.46 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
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
      at: Object.freeze([0, -1 * VOXEL_SIZE, 18 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Silver-grey, steel-slate & snow-white tundra direwolf coat
  furSilverGrey: paint('fur', 0x9aa9b8),
  furSlateBack: paint('fur', 0x5c6d80),
  furSnow: paint('fur', 0xedf4fa),
  maneFrostBlue: paint('fur', 0xb6d9f2),
  earInner: paint('fur', 0x8b9dad),
  // Crystalline ice-blue frost fangs & brow crystals
  iceFang: paint('glaze', 0x5ce0ff),
  iceTip: paint('glaze', 0xdcfaff),
  iceDeep: paint('glaze', 0x2688bd),
  // Lupine muzzle, nose & glowing ice-cyan eyes
  noseDark: 0x1b2028,
  eyeIceCyan: 0x72f5ff,
  eyePupil: 0x101820,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x361926,
  palate: 0x8c3c4c,
  gum: 0x2e2420,
  tongue: 0xd46e80,
  // Claws & pads
  clawObsidian: paint('ashlar', 0x222830),
  pawPad: paint('ashlar', 0x2e3540),
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeWolfCoat(x, y, z, ny = 0) {
  const ax = Math.abs(x);
  const h = hash3(x, y, z);

  // Crisp snow-white chest & tucked underbelly
  if (ny < -0.22 || (z > 10 && ny < 0.08 && ax < 5.5)) {
    return evalColor(PAL.furSnow, x, y, z);
  }
  // Shaggy frost-blue & silver shoulder-neck mane
  if (z > 4 && ny > 0.05) {
    return evalColor(h > 0.45 ? PAL.maneFrostBlue : PAL.furSnow, x, y, z);
  }
  // Darker steel-slate dorsal saddle
  if (ny > 0.5 && ax < 4.5) {
    return evalColor(h > 0.65 ? PAL.furSilverGrey : PAL.furSlateBack, x, y, z);
  }
  return evalColor(h > 0.7 ? PAL.maneFrostBlue : PAL.furSilverGrey, x, y, z);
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

function paintIceCrystal(draw, base, tip, rBase) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.45,
    (x, y, z, t) =>
      t > 0.72 ? PAL.iceTip(x, y, z) : t < 0.25 ? PAL.iceDeep(x, y, z) : PAL.iceFang(x, y, z),
    10
  );
}

function buildProfiles() {
  // Athletic direwolf body from rump (-24) through tucked waist (-10), deep chest (+7), and upright neck (+25)
  const body = axialProfile([
    [-24, 26.2, 4.4, 4.2],
    [-18, 26.8, 7.6, 7.4],
    [-10, 26.4, 6.8, 6.6],
    [-2, 27.6, 8.2, 8.4],
    [7, 29.0, 9.6, 10.0],
    [15, 31.8, 8.0, 8.4],
    [21, 35.6, 6.2, 6.4],
    [25, 38.4, 5.6, 5.8],
  ]);

  // Predatory lupine skull & elongated snout (z = 16..44)
  const head = axialProfile([
    [16, 38.2, 5.6, 5.6],
    [22, 39.2, 6.4, 6.0],
    [28, 38.6, 5.4, 5.2],
    [34, 37.2, 3.8, 3.8],
    [39, 36.2, 2.8, 2.9],
    [44, 35.6, 2.1, 2.2],
  ]);

  // Bushy frosted wolf tail (z = -50..-16)
  const tail = axialProfile([
    [-50, 29.2, 1.8, 1.8],
    [-42, 27.8, 4.2, 4.4],
    [-33, 26.4, 4.6, 4.8],
    [-24, 26.0, 3.4, 3.4],
    [-16, 26.6, 4.2, 4.2],
  ]);

  return { body, head, tail };
}

export function buildFrostfangTundraWolfRig(assetId = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodLevel = ctx.lodLevel ?? 0;
  const vs = ctx.voxelSizeMeters ?? VOXEL_SIZE;

  // Predatory fanged lupine jaws articulated via oralSculpt
  const hinge = [0, 35, 29];
  const wolfHeadSkin = (x, y, z, ny) => {
    if (z >= 42 && y >= 35.6) return PAL.noseDark;
    if (ny < -0.15) return evalColor(PAL.furSnow, x, y, z);
    if (ny > 0.45) return evalColor(PAL.furSlateBack, x, y, z);
    return evalColor(PAL.furSilverGrey, x, y, z);
  };
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 35.8 - 0.06 * Math.max(0, z - 29),
    tip: 43,
    baleen: false,
    skin: wolfHeadSkin,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });
  const isOral = (c) => c === mouth.meta.throat || c === PAL.throat || c === PAL.gum || c === PAL.palate || c === PAL.tongue;

  const plugTorsoPelvis = loftSocketPlug(body, -6, -1, 0.24, 4);
  const plugNeckTorso = loftSocketPlug(body, 15, -1, 0.28, 2);
  const plugHeadNeck = loftSocketPlug(head, 22, -1, 0.3, 2);
  const plugTailPelvis = loftSocketPlug(tail, -24, 1, 0.26, 2);
  const plugTail1 = loftSocketPlug(tail, -35, 1, 0.26, 2);

  const kernel = rig(assetId, vs, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: WOLF_JOINT_LIMITS,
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

  // 1. Pelvis (lean muscular hindquarters & tucked loin)
  part('pelvis', 'root', [0, 26, -15], [-10, 17, -26], [10, 36, -4], (draw) => {
    draw.loft(body, -24, -5, shadeWolfCoat);
  });

  // 2. Torso (deep athletic chest & thick shaggy frost-blue shoulder ruff)
  part('torso', 'pelvis', [0, 27, -6], [-12, 17, plugTorsoPelvis.from], [12, 43, 17], (draw) => {
    plugTorsoPelvis.draw(draw.loft, evalColor(PAL.furSilverGrey, 0, 28, -6));
    draw.loft(body, -6, 16, shadeWolfCoat);

    // Swept-back shaggy frost-blue & snow-white shoulder mane tufts
    for (let i = -2; i <= 2; i++) {
      const mx = i * 3.4;
      fillCapsule(
        draw,
        [mx, 36.5 - Math.abs(i) * 1.4, 12.5],
        [mx * 1.15, 39.2 - Math.abs(i) * 1.6, 3.0],
        2.5,
        1.1,
        i === 0 ? PAL.furSnow : PAL.maneFrostBlue,
        10
      );
    }
  });

  // 3. Neck_0 (muscular upright direwolf neck wrapped in frost-blue ruff)
  part('neck_0', 'torso', [0, 34, 16], [-10, 25, plugNeckTorso.from], [10, 46, 26], (draw) => {
    plugNeckTorso.draw(draw.loft, evalColor(PAL.maneFrostBlue, 0, 34, 15));
    draw.loft(body, 14, 25, (x, y, z, ny) =>
      ny < -0.1 ? evalColor(PAL.furSnow, x, y, z) : evalColor(PAL.maneFrostBlue, x, y, z)
    );
    // Shaggy frost ruff spikes fanning behind ears
    for (const s of [-1, 1]) {
      fillCapsule(draw, [s * 5.0, 38.0, 20.0], [s * 8.4, 41.0, 14.5], 2.2, 0.9, PAL.maneFrostBlue, 8);
    }
  });

  // 4. Head (lupine skull, tall ears, frost-crystal brow ridges, ice-cyan eyes & long ice saber fangs)
  part('head', 'neck_0', [0, 38, 24], [-10, 30, plugHeadNeck.from], [10, 52, 46], (draw) => {
    plugHeadNeck.draw(draw.loft, evalColor(PAL.furSilverGrey, 0, 38, 22));
    draw.loft(head, 20, 44, (x, y, z, ny, nx, depth) => {
      if (Math.abs(x) >= 4 && (z - 31) ** 2 + (y - 39) ** 2 <= 2.0) return null;
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOral(c) ? wolfHeadSkin(x, y, z, ny) : c;
    });

    // Seal cranial neck transition behind jaw hinge in natural wolf fur
    for (let z = hinge[2] - 3; z < hinge[2]; z++) {
      for (let x = -3; x <= 3; x++) {
        for (let y = hinge[1] - 2; y <= hinge[1] + 2; y++) {
          draw.point(x, y, z, evalColor(PAL.furSilverGrey, x, y, z));
        }
      }
    }

    for (const s of [-1, 1]) {
      // Tall alert pointed tundra wolf ears
      fillCapsule(draw, [s * 4.2, 42.8, 22.8], [s * 6.4, 50.6, 21.4], 2.2, 0.75, PAL.furSlateBack, 10);
      draw.point(s * 5, 46, 23, evalColor(PAL.earInner, s * 5, 46, 23));

      // Swept crystalline ice-blue frost brow ridges above eyes
      paintIceCrystal(draw, [s * 3.8, 41.2, 32.8], [s * 6.6, 44.6, 26.2], 1.25);

      // Option B recessed eye socket cavity + solid dark backing + 1-vox brow overhang
      for (const _es of [s]) {
        for (let _ey = 38; _ey <= 40; _ey++) {
          for (let _ez = 30; _ez <= 32; _ez++) {
            for (let _ex = 4; _ex <= 5; _ex++) draw.clear(_es * _ex, _ey, _ez);
            draw.point(_es * 3, _ey, _ez, 0x111014);
          }
          draw.point(_es * 4, _ey, 29, 0x111014);
        }
        for (let _ex = 4; _ex <= 5; _ex++) {
          for (let _ez = 30; _ez <= 32; _ez++) {
            draw.point(_es * _ex, 41, _ez, 0x566474, 'eyelid_skin');
          }
        }
      }
      // Orbital eyelid rim ('eyelid_skin') & piercing glowing ice-cyan direwolf eyes ('eye_cornea')
      for (let z = 30; z <= 32; z++) {
        for (let dx = 4; dx <= 5; dx++) {
          draw.point(s * dx, 41, z, PAL.furSlateBack, 'eyelid_skin');
          draw.point(s * dx, 37, z, PAL.furSlateBack, 'eyelid_skin');
        }
      }
      fillEllipsoid(draw, s * 4.5, 39.2, 31.2, 1.2, 1.2, 1.3, PAL.eyeIceCyan, 'eye_cornea');
      draw.point(s * 5, 39, 32, PAL.eyePupil, 'eye_cornea');
      draw.point(s * 5, 40, 32, PAL.eyeGlint, 'eye_cornea');

      // Shaggy white cheek ruffs
      fillCapsule(draw, [s * 5.2, 36.8, 26.5], [s * 8.2, 35.4, 21.5], 2.0, 0.9, PAL.furSnow, 8);

      // Signature long crystalline ice-blue frostfangs protruding from upper jaw corners!
      paintIceCrystal(draw, [s * 2.5, 35.8, 38.6], [s * 3.0, 30.8, 40.4], 1.15);
      // Secondary rear frost fang
      paintIceCrystal(draw, [s * 2.9, 35.8, 34.4], [s * 3.2, 33.2, 35.2], 0.85);
    }
    // Interior-only throat bulkhead (z = 29, enclosed beneath snow-white throat fur at y = 32 and |x| = 3)
    for (let x = -2; x <= 2; x++) {
      for (let y = 33; y <= 37; y++) draw.point(x, y, 29, mouth.meta.throat);
      draw.point(x, 32, 29, evalColor(PAL.furSnow, x, 32, 29));
    }
    for (const s of [-1, 1]) {
      for (let y = 33; y <= 37; y++) draw.point(s * 3, y, 29, evalColor(PAL.furSnow, s * 3, y, 29));
    }
    // Vaulted interior palate (z = 36..40) enclosed under slate snout bridge (y = 39..40) and cheek walls
    for (let z = 36; z <= 40; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 38 : ax === 1 ? 36 : 35;
        for (let y = 30; y < yRoof; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, yRoof, z, PAL.palate);
          draw.point(0, yRoof + 1, z, evalColor(PAL.furSlateBack, 0, yRoof + 1, z));
        } else {
          draw.point(x, yRoof, z, evalColor(PAL.furSilverGrey, x, yRoof, z));
          for (let y = yRoof + 1; y <= 38; y++) draw.point(x, y, z, evalColor(PAL.furSilverGrey, x, y, z));
        }
      }
    }
    // Closed snout front nose bridge at z = 41..42 covers y = 38 while leaving y = 34..35 open airway
    for (let z = 41; z <= 42; z++) {
      draw.point(0, 38, z, evalColor(PAL.furSlateBack, 0, 38, z));
      for (let x = -1; x <= 1; x++) {
        for (let y = 34; y <= 35; y++) draw.clear(x, y, z);
      }
    }
  });

  // 5. Jaw (articulated predatory lower lupine jaw with ice-blue lower canines via oralSculpt)
  part('jaw', 'head', hinge, [-4, 31, 27], [4, 37, 43], (draw) => {
    draw.loft(head, 28, 42, (x, y, z, ny, nx, depth) => {
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOral(c) ? wolfHeadSkin(x, y, z, ny) : c;
    });
    for (const s of [-1, 1]) {
      paintIceCrystal(draw, [s * 1.9, 34.6, 37.6], [s * 2.2, 36.8, 38.6], 0.75);
    }
    // Interior-only cupped tongue trough (z = 36..40) strictly enclosed by snow-white chin (y = 32) and jaw walls
    for (let z = 36; z <= 40; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 0 ? 33 : ax === 1 ? 34 : 36;
        for (let y = yTop + 1; y <= 37; y++) draw.clear(x, y, z);
        draw.point(x, 32, z, evalColor(PAL.furSnow, x, 32, z));
        if (ax === 0) {
          draw.point(0, yTop, z, PAL.tongue);
        } else {
          for (let y = 33; y <= yTop; y++) draw.point(x, y, z, evalColor(ax === 2 ? PAL.furSilverGrey : PAL.furSnow, x, y, z));
        }
      }
    }
    // Closed snow-white lower chin lip at z = 41..42 covers y = 33 in bind pose
    for (let z = 41; z <= 42; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 32, z, evalColor(PAL.furSnow, x, 32, z));
        draw.point(x, 33, z, evalColor(PAL.furSnow, x, 33, z));
      }
    }
  });

  // 6. Lush Bushy Frosted Plume Tail (tail_0 -> tail_1)
  part('tail_0', 'pelvis', [0, 26, -24], [-6, 20, -37], [6, 33, plugTailPelvis.to ?? -18], (draw) => {
    plugTailPelvis.draw(draw.loft, evalColor(PAL.furSilverGrey, 0, 26, -24));
    draw.loft(tail, -36, -23, (x, y, z, ny) =>
      ny > 0.3 ? evalColor(PAL.furSlateBack, x, y, z) : evalColor(PAL.furSilverGrey, x, y, z)
    );
  });

  part('tail_1', 'tail_0', [0, 26, -35], [-6, 21, -52], [6, 35, plugTail1.to ?? -29], (draw) => {
    plugTail1.draw(draw.loft, evalColor(PAL.maneFrostBlue, 0, 26, -35));
    draw.loft(tail, -50, -34, (x, y, z) =>
      z < -43 ? evalColor(PAL.furSnow, x, y, z) : evalColor(PAL.maneFrostBlue, x, y, z)
    );
    // Crystalline frost plume tip
    paintIceCrystal(draw, [0, 29.0, -48.5], [0, 30.8, -51.5], 1.1);
  });

  // 7. Four Lean Athletic Digitigrade Canine Legs & Clawed Paws (strictly flush at y = 0)
  const legSpecs = [
    { side: 'FL', parent: 'torso', sx: evenLo(-7), sz: 9, kneeZ: 7, footZ: 10 },
    { side: 'FR', parent: 'torso', sx: evenLo(7), sz: 9, kneeZ: 7, footZ: 10 },
    { side: 'BL', parent: 'pelvis', sx: evenLo(-7), sz: -16, kneeZ: -20, footZ: -16 },
    { side: 'BR', parent: 'pelvis', sx: evenLo(7), sz: -16, kneeZ: -20, footZ: -16 },
  ];

  for (const lg of legSpecs) {
    const isFront = lg.side.startsWith('F');
    const px = lg.sx;
    const fz = evenLo(lg.footZ);

    // Muscular shoulder/thigh
    part(
      `leg_${lg.side}_upper`,
      lg.parent,
      [px, 24, lg.sz],
      [px - 5, 11, Math.min(lg.sz, lg.kneeZ) - 5],
      [px + 5, 31, Math.max(lg.sz, lg.kneeZ) + 5],
      (draw) => {
        fillCapsule(
          draw,
          [px, 25.5, lg.sz],
          [px, 13.0, lg.kneeZ],
          isFront ? 3.8 : 4.2,
          2.4,
          (x, y, z) =>
            y > 20 ? shadeWolfCoat(x, y, z, 0.2) : evalColor(PAL.furSilverGrey, x, y, z)
        );
      }
    );

    // Lean agile lower leg with frosty ankle feathering
    part(
      `leg_${lg.side}_lower`,
      `leg_${lg.side}_upper`,
      [px, 13, lg.kneeZ],
      [px - 4, 2, Math.min(lg.kneeZ, fz) - 4],
      [px + 4, 15, Math.max(lg.kneeZ, fz) + 4],
      (draw) => {
        fillCapsule(draw, [px, 13.0, lg.kneeZ], [px, 3.6, fz], 2.2, 1.8, (x, y, z) =>
          y < 8 ? PAL.furSnow(x, y, z) : PAL.furSilverGrey(x, y, z)
        );
        // Rear frost tuft at ankle
        fillCapsule(draw, [px, 7.0, lg.kneeZ], [px, 5.0, lg.kneeZ - 2.6], 1.2, 0.6, PAL.maneFrostBlue, 6);
      }
    );

    // 4-toed lupine paw with obsidian claws strictly flush at y = 0 on both LOD0 and LOD1
    part(
      `paw_${lg.side}`,
      `leg_${lg.side}_lower`,
      [px, 3, fz],
      [px - 4, 0, fz - 3],
      [px + 4, 5, fz + 6],
      (draw) => {
        // Paw cushion grounded at y = 0..2
        for (let y = 0; y <= 2; y++) {
          for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
              const col = y === 0 ? evalColor(PAL.pawPad, px + dx, y, fz + dz) : evalColor(PAL.furSnow, px + dx, y, fz + dz);
              draw.point(px + dx, y, fz + dz, col);
            }
          }
        }
        // 3 forward clawed toes grounded at y = 0
        for (const tdx of [-2, 0, 2]) {
          draw.point(px + tdx, 0, fz + 3, evalColor(PAL.furSnow, px + tdx, 0, fz + 3));
          draw.point(px + tdx, 1, fz + 3, evalColor(PAL.furSnow, px + tdx, 1, fz + 3));
          draw.point(px + tdx, 0, fz + 4, evalColor(PAL.clawObsidian, px + tdx, 0, fz + 4));
          draw.point(px + tdx, 0, fz + 5, evalColor(PAL.iceFang, px + tdx, 0, fz + 5));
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
  return buildFrostfangTundraWolfRig(ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildFrostfangTundraWolfRig(ASSET_ID, ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildFrostfangTundraWolfRig(ASSET_ID, ctx);
}

const WOLF_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '霜牙苔原狼',
  nameEn: 'Frost-Fang Tundra Direwolf',
  lore: '借暴风雪掩护猎食的苔原巨型霜牙猎狼，银灰雪白厚毛配霜蓝颈肩鬃毛，嘴角伸出寒冰晶质长獠牙与寒晶眉脊，蓬松长尾缀以冰霜尖簇。',
  tags: [
    'monsters',
    'c11_mid_tier_beast',
    'alpine_snowline',
    'tundra_wolf',
    'frostfang',
    'canid',
  ],
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'C',
  habitatBiome: 'alpine_snowline',
  breakableParts: ['crystalline_frostfangs', 'frost_plume_tail'],
  weaknessDamageType: 'fire_bludgeoning',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildFrostfangTundraWolfRig(ASSET_ID, {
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
  name: '霜牙苔原狼',
  nameEn: 'Frost-Fang Tundra Direwolf',
  lore: '借暴风雪掩护猎食的苔原巨型霜牙猎狼，银灰雪白厚毛配霜蓝颈肩鬃毛，嘴角伸出寒冰晶质长獠牙与寒晶眉脊，蓬松长尾缀以冰霜尖簇。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.56, h: 1.18, d: 2.24 }),
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'alpine_snowline',
    'tundra_wolf',
    'frostfang',
    'canid',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 142,
    maxPrimitives: 202,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'tundra_fur', 'frost_crystal', 'obsidian_claw']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    threatRank: 'C',
    habitatBiome: 'alpine_snowline',
    breakableParts: Object.freeze(['crystalline_frostfangs', 'frost_plume_tail']),
    weaknessDamageType: 'fire_bludgeoning',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'frostfang_tundra_wolf',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: WOLF_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
