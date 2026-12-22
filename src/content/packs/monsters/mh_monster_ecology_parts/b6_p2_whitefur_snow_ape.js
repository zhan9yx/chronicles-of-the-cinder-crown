/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_whitefur_snow_ape.js
 * S5_PHASE2 Wave P2F33 Seat neon01:
 * `c6_mhe_whitefur_snow_ape` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 白毛雪猿 / Whitefur Glacier Ape.
 *
 * Creature V3.2 upgrades:
 * - Towering alpine glacier ape lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with massive broad hunched shoulders, thick snow-white cape mane,
 *   jagged frost-blue shoulder icicles, and weathered blue-grey primate face.
 * - Fierce fanged roaring jaws articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`) with protruding ivory canine tusks,
 *   overhanging brow ridge, amber eyes, and shaggy frost beard.
 * - Massive knuckle-walking long arms encased in faceted glacial ice-crystal bracers and
 *   short stout plantigrade hindlegs with charcoal palm/sole pads strictly flush at `y = 0`
 *   on both LOD0 and LOD1, paired with `JointConstraints` and `motionFit` (`preset: 'heavy'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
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
  clade: "ogre_troll",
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
      eyelidHex: "#443830",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#e6a83a",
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
        -0.1,
        0.025,
        0.2
      ],
      "max": [
        -0.025,
        0.075,
        0.225
      ]
    },
    "center": [
      -0.0625,
      0.05,
      0.2125
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#ffb424",
    "eyelidHex": "#3b485c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.05,
        0.025,
        0.2
      ],
      "max": [
        0.125,
        0.075,
        0.225
      ]
    },
    "center": [
      0.0875,
      0.05,
      0.2125
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#ffb424",
    "eyelidHex": "#3b485c",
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


export const ASSET_ID = 'c6_mhe_whitefur_snow_ape';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';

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


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      if (mat !== undefined) g.set(x - a, y - b, z - c, color, mat);
      else g.set(x - a, y - b, z - c, color);
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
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
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.25,
  moodTint: Object.freeze([1.0, 0.71, 0.14]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.1, 0.025, 0.2], max: [-0.025, 0.075, 0.225] }, center: [-0.0625, 0.05, 0.2125], facing: [0, 0, 1], voxelSize: 0.025, pupilShape: 'Round', irisHex: '#ffb424', eyelidHex: '#3b485c', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.05, 0.025, 0.2], max: [0.125, 0.075, 0.225] }, center: [0.0875, 0.05, 0.2125], facing: [0, 0, 1], voxelSize: 0.025, pupilShape: 'Round', irisHex: '#ffb424', eyelidHex: '#3b485c', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'heavy',
  intelligenceTier: 'Medium',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.062,
  lateral: 0.022,
  counter: 0.055,
  tailLag: 0.34,
  crestLag: 0.16,
  curiosity: 0.24,
  breathHz: 0.56,
  breath: 0.018,
  jawOpen: 0.48,
  windup: 0.32,
  strike: 0.14,
  recovery: 0.38,
  availableActions: AVAILABLE_ACTIONS,
});

const APE_JOINT_LIMITS = Object.freeze({
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-1.35, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-1.35, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  torso: jointLimits('torso', false, { rx: [-0.32, 0.36], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.44], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.42 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.48], ry: [-0.54, 0.54], rz: [-0.24, 0.24], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.52], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.3, 0.36], ry: [-0.3, 0.3], rz: [-0.18, 0.18], bend: 0.32 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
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
      at: Object.freeze([0, -2 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Snow-white & ice-grey alpine ape coat
  furSnow: paint('fur', 0xedf3f8),
  furSilver: paint('fur', 0xd6e1eb),
  furIceGrey: paint('fur', 0xb5c3d1),
  furSlate: paint('fur', 0x7e90a3),
  // Weathered blue-grey primate face & ears
  faceSlate: paint('ashlar', 0x48586b),
  faceDark: paint('ashlar', 0x2d3845),
  // Charcoal knuckle/palm pads & soles
  palmCharcoal: paint('ashlar', 0x252a30),
  palmRim: paint('ashlar', 0x3b424c),
  // Frost-blue glacial crystal bracers & shoulder icicles
  iceCore: paint('glaze', 0x67d4f5),
  iceBright: paint('glaze', 0xdaf7ff),
  iceDeep: paint('glaze', 0x2c8dc0),
  // Roaring fangs & amber eyes
  fangIvory: 0xf7f1e1,
  eyeAmber: 0xffb424,
  eyePupil: 0x131418,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x3b1a26,
  palate: 0x8c3c4c,
  gum: 0x344226,
  tongue: 0xd46e7c,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeApeFur(x, y, z, ny = 0) {
  const h = hash3(x, y, z);
  // Thick pure snow-white shoulder mane cape over upper back & chest
  if (z > -2 && ny > 0.1) {
    return evalColor(h > 0.72 ? PAL.furSilver : PAL.furSnow, x, y, z);
  }
  // Darker glacial slate-grey belly & inner thighs
  if (ny < -0.35) {
    return evalColor(h > 0.5 ? PAL.furSlate : PAL.furIceGrey, x, y, z);
  }
  return evalColor(h > 0.6 ? PAL.furSilver : PAL.furIceGrey, x, y, z);
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, shadeFn) {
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
          draw.point(x, y, z, evalColor(shadeFn, x, y, z));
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

function paintIceShard(draw, base, tip, rBase) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.55,
    (x, y, z, t) =>
      t > 0.72 ? PAL.iceBright(x, y, z) : t < 0.28 ? PAL.iceDeep(x, y, z) : PAL.iceCore(x, y, z),
    10
  );
}

function buildProfiles() {
  // Massive knuckle-walking glacier ape torso rising from squat hips (-19) to broad hunched shoulders (+19)
  const body = axialProfile([
    [-19, 17.5, 6.2, 5.8],
    [-13, 19.5, 9.8, 8.8],
    [-5, 25.0, 11.4, 10.6],
    [3, 32.0, 13.8, 12.8],
    [10, 36.5, 13.2, 12.6],
    [15, 39.2, 9.6, 9.2],
    [19, 41.2, 7.6, 7.6],
  ]);

  // Fierce broad primate skull & roaring muzzle (z = 10..29)
  const head = axialProfile([
    [10, 41.0, 7.2, 7.2],
    [15, 42.2, 7.6, 7.6],
    [20, 41.8, 6.8, 6.8],
    [24, 40.4, 5.4, 5.4],
    [27, 39.2, 4.4, 4.4],
    [29, 38.6, 3.6, 3.6],
  ]);

  return { body, head };
}

export function buildWhitefurSnowApeRig(assetId = ASSET_ID, ctx = {}) {
  const { body, head } = buildProfiles();
  const lodLevel = ctx.lodLevel ?? 0;
  const vs = ctx.voxelSizeMeters ?? VOXEL_SIZE;

  // Roaring fanged glacier-ape jaws articulated via oralSculpt
  const hinge = [0, 38, 20];
  const apeFaceSkin = (x, y, z, ny) => {
    if (z >= 21 && Math.abs(x) < 5.6 && y < 44.5) {
      return evalColor(z >= 26 ? PAL.faceDark : PAL.faceSlate, x, y, z);
    }
    if (ny > 0.35) return evalColor(PAL.furSnow, x, y, z);
    return shadeApeFur(x, y, z, ny);
  };
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 38.6 - 0.1 * Math.max(0, z - 20),
    tip: 28,
    baleen: false,
    skin: apeFaceSkin,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });
  const isOral = (c) => c === mouth.meta.throat || c === PAL.throat || c === PAL.gum || c === PAL.palate || c === PAL.tongue;

  const plugTorsoPelvis = loftSocketPlug(body, -5, -1, 0.36, 3);
  const plugNeckTorso = loftSocketPlug(body, 13, -1, 0.28, 2);
  const plugHeadNeck = loftSocketPlug(head, 15, -1, 0.3, 2);

  const kernel = rig(assetId, vs, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 22, tip: 28 },
    limits: APE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const part = sculptor(kernel);

  // 1. Pelvis (compact squat ape hindquarters)
  part('pelvis', 'root', [0, 20, -11], [-12, 10, -21], [12, 32, -1], (draw) => {
    draw.loft(body, -19, -2, shadeApeFur);
  });

  // 2. Tail_0 (short bushy frost-white snow ape tail)
  part('tail_0', 'pelvis', [0, 20, -18], [-4, 14, -27], [4, 25, -16], (draw) => {
    fillCapsule(draw, [0, 20.0, -18.5], [0, 22.8, -25.0], 2.4, 1.5, PAL.furSnow, 10);
  });

  // 3. Torso (broad hunched shoulders, thick snow-white cape mane & dorsal glacier icicles)
  part('torso', 'pelvis', [0, 25, -4], [-17, 17, plugTorsoPelvis.from], [17, 54, 16], (draw) => {
    plugTorsoPelvis.draw(draw.loft, evalColor(PAL.furIceGrey, 0, 31, -5));
    draw.loft(body, -5, 15, shadeApeFur);

    // Massive layered snow-white cape mane draping over hunched shoulders & back
    fillEllipsoid(draw, 0, 44.5, 5.5, 11.5, 6.2, 9.6, PAL.furSnow);
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 10.8, 39.0, 6.8, 5.8, 7.0, 6.6, PAL.furSnow);
      // Jagged glacial ice crystals erupting from shoulder mane
      paintIceShard(draw, [s * 9.5, 45.5, 4.0], [s * 14.2, 52.8, -0.5], 2.2);
      paintIceShard(draw, [s * 6.2, 47.0, 2.0], [s * 9.0, 53.6, -2.5], 1.8);
    }
    paintIceShard(draw, [0, 47.5, 3.0], [0, 53.8, -2.0], 2.0);
    for (const side of [-1, 1]) {
      _w16aLoftTube(
        draw.point,
        [
          [side * 7.5, 36.0, 5.5, 4.5],
          [side * 11.5, 34.5, 1.5, 4.8],
          [side * 10.5, 30.0, -3.0, 3.9],
        ],
        (x, y, z) => (y >= 34 ? evalColor(PAL.iceBright, x, y, z) : evalColor(PAL.furIceGrey, x, y, z)),
        { rxMul: 1.08, ryMul: 1.14, relief: (u, v, t) => Math.sin(t * 12.0 + u * 2.2) * 0.38 }
      );
    }
  });

  // 4. Neck_0 (heavy shaggy frost-white collar ruff)
  part('neck_0', 'torso', [0, 39, 14], [-11, 30, plugNeckTorso.from], [11, 49, 21], (draw) => {
    plugNeckTorso.draw(draw.loft, evalColor(PAL.furSnow, 0, 39, 13));
    draw.loft(body, 13, 19, PAL.furSnow);
    fillEllipsoid(draw, 0, 42.5, 15.0, 9.6, 5.4, 4.8, PAL.furSnow);
  });

  // 5. Head (slate-blue primate face, heavy brow, amber eyes, roaring upper fangs & snow crown)
  sculptMatBone(kernel, 'head', 'neck_0', [0, 41, 16], [-11, 35, plugHeadNeck.from], [11, 54, 31], (draw) => {
    plugHeadNeck.draw(draw.loft, evalColor(PAL.furSnow, 0, 41, 15));
    draw.loft(head, 14, 29, (x, y, z, ny, nx, depth) => {
      if (Math.abs(x) >= 3 && (z - 23) ** 2 + (y - 43) ** 2 <= 2.2) return null;
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOral(c) ? apeFaceSkin(x, y, z, ny) : c;
    });

    // Seal cranial neck transition behind jaw hinge in snow-white fur
    for (let z = hinge[2] - 3; z < hinge[2]; z++) {
      for (let x = -4; x <= 4; x++) {
        for (let y = hinge[1] - 3; y <= hinge[1] + 4; y++) {
          draw.point(x, y, z, evalColor(PAL.furIceGrey, x, y, z));
        }
      }
    }
    // Interior-only throat bulkhead at z = 20 strictly enclosed above snow-white throat fur (y = 35)
    for (let x = -2; x <= 2; x++) {
      for (let y = 36; y <= 40; y++) draw.point(x, y, 20, mouth.meta.throat);
      draw.point(x, 35, 20, evalColor(PAL.furSnow, x, 35, 20));
    }
    // Vaulted interior palate roof (z = 24..25) enclosed under slate face muzzle
    for (let z = 24; z <= 25; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 41 : ax === 1 ? 39 : 38;
        for (let y = 35; y < roofY; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, roofY, z, PAL.palate);
          draw.point(0, roofY + 1, z, evalColor(PAL.faceSlate, 0, roofY + 1, z));
        } else {
          draw.point(x, roofY, z, evalColor(PAL.faceSlate, x, roofY, z));
          for (let y = roofY + 1; y <= 41; y++) draw.point(x, y, z, evalColor(PAL.faceSlate, x, y, z));
        }
      }
    }

    // Thick sagittal snow-white crown crest & windswept cheek ruffs
    fillEllipsoid(draw, 0, 48.2, 16.5, 5.4, 4.2, 6.2, PAL.furSnow);
    fillCapsule(draw, [0, 48.5, 19.0], [0, 52.8, 12.0], 3.2, 1.5, PAL.furSnow, 10);

    // Heavy overhanging slate-blue primate brow ridge
    fillEllipsoid(draw, 0, 44.8, 24.4, 5.2, 1.6, 2.2, PAL.faceDark);

    for (const s of [-1, 1]) {
      // Shaggy frost-white sideburn whiskers framing blue-grey face
      fillEllipsoid(draw, s * 6.8, 41.4, 18.8, 2.8, 4.4, 3.6, PAL.furSnow);
      // Rounded weathered slate primate ears
      fillEllipsoid(draw, s * 7.8, 43.2, 17.5, 1.4, 2.0, 1.4, PAL.faceSlate);
      // Option B recessed warm-amber ape eyes framed by deep slate-charcoal mask (QA W2 fix)
      for (let bx = 2; bx <= 5; bx++) {
        for (let by = 41; by <= 44; by++) {
          draw.clear(s * bx, by, 25);
          draw.clear(s * bx, by, 26);
          draw.point(s * bx, by, 22, 0x0c0e14);
          draw.point(s * bx, by, 23, 0x0c0e14);
        }
      }
      for (let bx = 2; bx <= 4; bx++) {
        draw.point(s * bx, 42, 24, bx === 3 ? 0x100c08 : 0xffaa18, 'eye_cornea');
        draw.point(s * bx, 43, 24, bx === 3 ? 0xfff3c4 : 0xffc63a, 'eye_cornea');
        draw.point(s * bx, 42, 25, bx === 3 ? 0x0a0806 : 0xf29912, 'eye_cornea');
        draw.point(s * bx, 43, 25, bx === 3 ? 0xffffff : 0xffbe2e, 'eye_cornea');
      }
      for (let bx = 2; bx <= 4; bx++) {
        for (let by = 44; by <= 45; by++) {
          draw.point(s * bx, by, 24, 0x1a202c, 'eyelid_skin');
          draw.point(s * bx, by, 25, 0x1a202c, 'eyelid_skin');
        }
      }
      // Protruding upper ivory canine fangs
      fillCapsule(draw, [s * 2.6, 39.2, 27.6], [s * 2.8, 36.4, 28.4], 0.9, 0.5, PAL.fangIvory, 6);
    }
  });

  // 6. Jaw (articulated heavy roaring lower jaw with lower tusks & frost beard)
  sculptMatBone(kernel, 'jaw', 'head', hinge, [-6, 33, 19], [6, 40, 30], (draw) => {
    draw.loft(head, 20, 28, (x, y, z, ny, nx, depth) => {
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOral(c) ? apeFaceSkin(x, y, z, ny) : c;
    });
    // Lower canine tusks & shaggy snow-white chin beard
    for (const s of [-1, 1]) {
      fillCapsule(draw, [s * 2.3, 37.2, 26.8], [s * 2.5, 39.2, 27.8], 0.8, 0.45, PAL.fangIvory, 6);
    }
    fillEllipsoid(draw, 0, 35.0, 23.6, 3.8, 2.2, 3.4, PAL.furSnow);
    for (let z = 24; z <= 25; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = ax === 0 ? 36 : ax === 1 ? 37 : 39;
        for (let y = floorY + 1; y <= 40; y++) draw.clear(x, y, z);
        draw.point(x, 35, z, evalColor(PAL.furSnow, x, 35, z));
        if (ax === 0) {
          draw.point(0, floorY, z, PAL.tongue);
        } else {
          for (let y = 36; y <= floorY; y++) draw.point(x, y, z, evalColor(ax === 2 ? PAL.faceDark : PAL.furSnow, x, y, z));
        }
      }
    }
  });

  // 7. Massive Knuckle-Walking Long Forearms with Glacial Ice Crystal Bracers (flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'FL' : 'FR';
    const sx = evenLo(s * 14);
    const ex = evenLo(s * 17);
    const fx = evenLo(s * 16);

    // Huge muscular shaggy upper arm
    part(
      `leg_${side}_upper`,
      'torso',
      [sx, 36, 7],
      [Math.min(sx, ex) - 6, 17, 0],
      [Math.max(sx, ex) + 6, 43, 16],
      (draw) => {
        fillCapsule(draw, [sx, 36.5, 7.0], [ex, 20.0, 9.5], 5.4, 4.4, (x, y, z) =>
          y > 28 ? PAL.furSnow(x, y, z) : PAL.furSilver(x, y, z)
        );
      }
    );

    // Massive forearm armored in jagged glacial frost-blue ice-crystal bracers
    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [ex, 20, 10],
      [Math.min(ex, fx) - 7, 4, 4],
      [Math.max(ex, fx) + 7, 23, 19],
      (draw) => {
        fillCapsule(draw, [ex, 20.0, 9.5], [fx, 5.4, 12.6], 4.6, 4.0, (x, y, z) =>
          y < 14 ? PAL.furIceGrey(x, y, z) : PAL.furSilver(x, y, z)
        );
        // Faceted ice-crystal gauntlet cuff & jutting frost spikes
        fillEllipsoid(draw, fx + s * 1.6, 11.8, 11.4, 4.2, 5.2, 4.4, (x, y, z) =>
          ((Math.round(y + x) & 3) === 0) ? PAL.iceBright(x, y, z) : PAL.iceCore(x, y, z)
        );
        paintIceShard(draw, [fx + s * 3.6, 14.5, 10.5], [fx + s * 6.8, 19.2, 7.2], 2.0);
        paintIceShard(draw, [fx + s * 3.6, 9.6, 12.0], [fx + s * 6.4, 12.2, 9.2], 1.7);
      }
    );

    // Massive clenched knuckle-walking fist with charcoal pads strictly flush at y = 0
    part(
      `paw_${side}`,
      `leg_${side}_lower`,
      [fx, 5, 13],
      [fx - 6, 0, 7],
      [fx + 6, 8, 20],
      (draw) => {
        // Clenched knuckle block grounded cleanly at y = 0..5
        for (let y = 0; y <= 5; y++) {
          for (let dx = -4; dx <= 4; dx++) {
            for (let dz = 9; dz <= 16; dz++) {
              if (Math.abs(dx) === 4 && (dz === 9 || dz === 16)) continue;
              const isFrostKnuckle = y >= 2 && y <= 4 && dz >= 15;
              const col = isFrostKnuckle
                ? evalColor(PAL.iceCore, fx + dx, y, dz)
                : y <= 1
                  ? evalColor(PAL.palmCharcoal, fx + dx, y, dz)
                  : evalColor(PAL.palmRim, fx + dx, y, dz);
              draw.point(fx + dx, y, dz, col);
            }
          }
        }
        // Protruding frost-ice knuckle studs
        for (const kdx of [-2, 0, 2]) {
          draw.point(fx + kdx, 3, 17, evalColor(PAL.iceBright, fx + kdx, 3, 17));
        }
      }
    );
  }

  // 8. Short Stout Plantigrade Hindlegs & Grasping Charcoal Feet (flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'BL' : 'BR';
    const px = evenLo(s * 9);
    const fx = evenLo(s * 10);

    part(
      `leg_${side}_upper`,
      'pelvis',
      [px, 17, -12],
      [px - 6, 8, -18],
      [px + 6, 23, -5],
      (draw) => {
        fillCapsule(draw, [px, 18.0, -12.0], [fx, 9.6, -9.2], 4.6, 3.6, PAL.furIceGrey, 12);
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [fx, 10, -9],
      [fx - 5, 2, -16],
      [fx + 5, 12, -5],
      (draw) => {
        fillCapsule(draw, [fx, 9.8, -9.2], [fx, 3.2, -12.0], 3.4, 2.8, PAL.furIceGrey, 10);
      }
    );

    part(
      `paw_${side}`,
      `leg_${side}_lower`,
      [fx, 3, -12],
      [fx - 5, 0, -16],
      [fx + 5, 5, -5],
      (draw) => {
        // Broad plantigrade charcoal ape sole strictly flush at y = 0..2
        for (let y = 0; y <= 2; y++) {
          for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -15; dz <= -7; dz++) {
              if (Math.abs(dx) === 3 && (dz === -15 || dz === -7)) continue;
              const col = y === 0 ? evalColor(PAL.palmCharcoal, fx + dx, y, dz) : evalColor(PAL.palmRim, fx + dx, y, dz);
              draw.point(fx + dx, y, dz, col);
            }
          }
        }
        // Opposable inner ape hallux toe at y = 0
        const halluxX = fx - s * 4;
        for (let dz = -10; dz <= -8; dz++) {
          draw.point(halluxX, 0, dz, evalColor(PAL.palmCharcoal, halluxX, 0, dz));
          draw.point(halluxX, 1, dz, evalColor(PAL.palmRim, halluxX, 1, dz));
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
    oral: { ...mouth.meta, back: 22, tip: 28 },
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    lodLevel,
  });
}

function _w7b_orig_buildVisual(ctx = {}) {
  return buildWhitefurSnowApeRig(ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildWhitefurSnowApeRig(ASSET_ID, ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildWhitefurSnowApeRig(ASSET_ID, ctx);
}

const APE_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '白毛雪猿',
  nameEn: 'Whitefur Glacier Ape',
  lore: '群居于极寒冰川岩架的高山雪原巨猿，厚重霜白披肩鬃毛覆于宽阔微驼肩背，粗壮指节着地长臂配寒蓝冰晶护腕，咆哮獠牙巨口极具威慑。',
  tags: [
    'monster',
    'ecology',
    'primate',
    'whitefur_snow_ape',
    'ice_knuckle',
    'quadruped',
  ],
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'A',
  habitatBiome: 'glacier_ice_shelf',
  breakableParts: ['frost_armored_knuckles', 'icicle_shoulder_mane'],
  weaknessDamageType: 'fire_slashing',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildWhitefurSnowApeRig(ASSET_ID, {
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
  name: '白毛雪猿',
  nameEn: 'Whitefur Glacier Ape',
  lore: '群居于极寒冰川岩架的高山雪原巨猿，厚重霜白披肩鬃毛覆于宽阔微驼肩背，粗壮指节着地长臂配寒蓝冰晶护腕，咆哮獠牙巨口极具威慑。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 1.24, h: 1.38, d: 1.46 }),
  tags: Object.freeze([
    'monster',
    'ecology',
    'primate',
    'whitefur_snow_ape',
    'ice_knuckle',
    'quadruped',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 146,
    maxPrimitives: 208,
    sharedMaterialKeys: Object.freeze(['snow_mane', 'glacial_ice', 'charcoal_palm']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    threatRank: 'A',
    habitatBiome: 'glacier_ice_shelf',
    breakableParts: Object.freeze(['frost_armored_knuckles', 'icicle_shoulder_mane']),
    weaknessDamageType: 'fire_slashing',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'whitefur_snow_ape',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: APE_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
