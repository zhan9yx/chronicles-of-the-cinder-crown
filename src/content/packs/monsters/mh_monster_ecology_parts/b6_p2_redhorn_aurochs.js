/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_redhorn_aurochs.js
 * S5_PHASE2 Wave P2F31 Seat neon01:
 * `c6_mhe_redhorn_aurochs` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 赤角原牛 / 赤角蛮牛 / Redhorn Wild Aurochs.
 *
 * Creature V3.2 upgrades:
 * - Heavy wild steppe aurochs lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with towering armored shoulder hump, thick shaggy charcoal-brown and
 *   dark russet neck mane, and broad low-set charging skull.
 * - Wide forward-sweeping curved battle horns transitioning from ridged bone bosses through
 *   blood-russet shafts to crimson tips, ember eyes, flared ears, and broad square muzzle
 *   articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`,
 *   `mouth.condyle`).
 * - Two-segment hanging tail (`tail_0 -> tail_1`) with thick shaggy tail tuft.
 * - Four stout muscular ungulate legs (`leg_{FL,FR,BL,BR}_{upper,lower} -> hoof_*`) with
 *   dark-slate cloven hooves strictly flush at `y = 0` on both LOD0 and LOD1, paired with
 *   `JointConstraints` and `motionFit` (`preset: 'ungulate'`).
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
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#544438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#e8b654",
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
        -0.025,
        0.1
      ],
      "max": [
        -0.125,
        0.125,
        0.2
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
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": 2630690,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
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
        -0.025,
        0.1
      ],
      "max": [
        0.2,
        0.125,
        0.2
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
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": 2630690,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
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


export const ASSET_ID = 'c6_mhe_redhorn_aurochs';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE = 0.025;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'graze',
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
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: 'warm_amber',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.175, -0.025, 0.1]),
      max: Object.freeze([-0.125, 0.125, 0.2]),
    }),
    center: Object.freeze([-0.15, 0.0375, 0.15]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.025,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd9481e,
    eyelidHex: 0x282422,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.15, -0.025, 0.1]),
      max: Object.freeze([0.2, 0.125, 0.2]),
    }),
    center: Object.freeze([0.175, 0.0375, 0.15]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.025,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd9481e,
    eyelidHex: 0x282422,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.62,
  sway: 0.048,
  lateral: 0.016,
  counter: 0.052,
  tailLag: 0.62,
  crestLag: 0.14,
  curiosity: 0.2,
  breathHz: 0.52,
  breath: 0.016,
  jawOpen: 0.36,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
});

const AUROCHS_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.26], ry: [-0.2, 0.2], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.54], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.46 }),
  head: jointLimits('head', false, { rx: [-0.48, 0.56], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.42], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.38 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.4, 0.44], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.42 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -4 * VOXEL_SIZE, 13 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Charcoal-brown & dark russet wild aurochs coat
  coatCharcoal: paint('fur', 0x2d2421),
  coatRusset: paint('fur', 0x5c2e22),
  coatDorsal: paint('fur', 0x733a28),
  maneDark: paint('fur', 0x1d1715),
  maneRusset: paint('fur', 0x452219),
  bellyHide: paint('fur', 0x3b2c26),
  earInner: paint('fur', 0x6b453c),
  // Broad leathery bovine muzzle
  muzzleSlate: paint('ashlar', 0x2a2424),
  nostrilDark: 0x141112,
  // Wide crimson-tipped battle horns
  hornBase: paint('ashlar', 0x5c463c),
  hornMid: paint('scale', 0x8f2820),
  hornCrimson: paint('scale', 0xc92622),
  hornTip: 0xe84838,
  // Fierce ember eyes
  eyeEmber: 0xf08c24,
  eyePupil: 0x131112,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x361922,
  palate: 0x8c3f4c,
  gum: 0x2e2420,
  tongue: 0xcf7280,
  // Dark slate cloven hooves
  hoofSlate: paint('ashlar', 0x22262b),
  hoofRim: 0x3c434d,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeAurochsCoat(x, y, z, ny = 0) {
  const ax = Math.abs(x);
  const h = hash3(x, y, z);

  // Shaggy dark charcoal-russet shoulder hump & neck mane
  if (z > 4 && ny > -0.1) {
    if (ny > 0.55 && ax < 5.5) return evalColor(h > 0.4 ? PAL.maneDark : PAL.maneRusset, x, y, z);
    if (z > 10) return evalColor(h > 0.55 ? PAL.maneRusset : PAL.maneDark, x, y, z);
  }

  // Warm russet-brown dorsal ridge stripe
  if (ny > 0.62 && ax < 4.5) {
    return evalColor(h > 0.5 ? PAL.coatDorsal : PAL.coatRusset, x, y, z);
  }

  // Underbelly
  if (ny < -0.42) {
    return evalColor(PAL.bellyHide, x, y, z);
  }

  // Charcoal-brown flanks with dark russet mottling
  return evalColor(h > 0.66 ? PAL.coatRusset : PAL.coatCharcoal, x, y, z);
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

function buildProfiles() {
  // Heavy wild aurochs torso with towering shoulder hump (z = -24..+24)
  const body = axialProfile([
    [-24, 28.0, 5.2, 5.4],
    [-18, 29.6, 10.2, 9.8],
    [-10, 30.8, 11.4, 11.0],
    [-2, 32.4, 12.2, 12.6],
    [6, 35.0, 12.8, 14.4],
    [14, 33.2, 11.2, 12.4],
    [20, 29.8, 8.8, 9.6],
    [24, 28.2, 7.4, 8.0],
  ]);

  // Heavy charging bovine head & square muzzle (z = 15..38)
  const head = axialProfile([
    [15, 29.6, 7.4, 7.8],
    [21, 29.0, 7.6, 8.0],
    [26, 27.6, 6.8, 7.2],
    [31, 25.4, 5.2, 5.4],
    [35, 24.0, 4.4, 4.4],
    [38, 23.4, 3.8, 3.6],
  ]);

  return { body, head };
}

export function buildRedhornAurochsRig(assetId = ASSET_ID, ctx = {}) {
  const { body, head } = buildProfiles();
  const lodLevel = ctx.lodLevel ?? 0;
  const vs = ctx.voxelSizeMeters ?? VOXEL_SIZE;

  // Broad square bovine muzzle & jaw articulated via oralSculpt
  const hinge = [0, 23, 27];
  const shadeAurochsHead = (x, y, z, ny) => {
    if (z >= 34) return evalColor(PAL.muzzleSlate, x, y, z);
    if (ny > 0.45 && z <= 29) return evalColor(PAL.maneDark, x, y, z);
    return shadeAurochsCoat(x, y, z, ny);
  };
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 22.8 - 0.1 * Math.max(0, z - 27),
    tip: 37,
    baleen: false,
    skin: shadeAurochsHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoPelvis = loftSocketPlug(body, -5, -1, 0.36, 3);
  const plugNeckTorso = loftSocketPlug(body, 15, -1, 0.28, 2);
  const plugHeadNeck = loftSocketPlug(head, 21, -1, 0.3, 2);

  const kernel = rig(assetId, vs, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 31, tip: 37 },
    limits: AUROCHS_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });


function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, fn) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, fn);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const point = (x, y, z, color, mat = 1) => {
        if (mat === 'eye_cornea' || mat === 'eyelid_skin') {
          g.clear(x - a, y - b, z - c);
          g.set(x - a, y - b, z - c, 0x161414, 1);
        }
        g.set(x - a, y - b, z - c, color, mat);
      };
      // Same rasterization as AnatomyLoft.sculptor, so the head keeps its canonical silhouette and shading.
      const rod = (nodes, color) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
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
      fn({ point, clear, loft, rod });
    });
  };
}

  const part = sculptorWithEyeMat(kernel);

  // 1. Pelvis (muscular hindquarters)
  part('pelvis', 'root', [0, 29, -14], [-13, 18, -26], [13, 42, -1], (draw) => {
    draw.loft(body, -24, -2, shadeAurochsCoat);
  });

  // 2. Torso (towering armored shoulder hump & shaggy chest mane)
  part('torso', 'pelvis', [0, 31, -5], [-15, 16, plugTorsoPelvis.from], [15, 53, 17], (draw) => {
    plugTorsoPelvis.draw(draw.loft, evalColor(PAL.coatCharcoal, 0, 32, -6));
    draw.loft(body, -6, 16, shadeAurochsCoat);

    // Towering muscular wild aurochs shoulder hump with shaggy mane crest
    fillEllipsoid(draw, 0, 46.0, 7.0, 7.6, 6.2, 8.8, (x, y, z) =>
      y > 48 ? PAL.maneDark(x, y, z) : PAL.maneRusset(x, y, z)
    );
    // Shaggy chest dewlap & mane locks hanging under brisket
    for (let i = -2; i <= 2; i++) {
      fillCapsule(
        draw,
        [i * 3.0, 23.0, 12.0 - Math.abs(i) * 1.4],
        [i * 3.2, 17.4, 13.5 - Math.abs(i) * 1.4],
        2.1,
        1.2,
        i === 0 ? PAL.maneDark : PAL.maneRusset,
        8
      );
    }
  });

  // 3. Neck_0 (thick charging bull neck wrapped in dense mane)
  part('neck_0', 'torso', [0, 30, 16], [-11, 16, plugNeckTorso.from], [11, 44, 25], (draw) => {
    plugNeckTorso.draw(draw.loft, evalColor(PAL.maneDark, 0, 30, 15));
    draw.loft(body, 14, 24, (x, y, z, ny) =>
      ny > -0.2 ? evalColor(PAL.maneDark, x, y, z) : evalColor(PAL.maneRusset, x, y, z)
    );
    // Shaggy nape ridge & thick throat dewlap
    fillEllipsoid(draw, 0, 38.0, 18.5, 5.4, 4.4, 5.4, PAL.maneDark);
    fillCapsule(draw, [0, 23.0, 17.0], [0, 18.2, 22.0], 2.8, 1.8, PAL.maneRusset, 8);
  });

  // 4. Head (broad charging skull, shaggy brow, crimson-tipped battle horns, ember eyes, broad muzzle)
  part('head', 'neck_0', [0, 28, 22], [-27, 17, plugHeadNeck.from], [27, 46, 40], (draw) => {
    plugHeadNeck.draw(draw.loft, evalColor(PAL.maneDark, 0, 28, 21));
    draw.loft(head, 19, 38, (x, y, z, ny) => {
      if (Math.abs(x) >= 5 && (z - 27) ** 2 + (y - 29) ** 2 <= 2.4) return null;
      if (z >= 32 && y < 23) return null;
      return shadeAurochsHead(x, y, z, ny);
    });

    // Strictly enclosed interior throat bulkhead (z = 27..30) + interior-only vaulted palate (z = 33..34)
    for (let z = 24; z <= 26; z++) {
      for (let x = -4; x <= 4; x++) {
        for (let y = 20; y <= 26; y++) draw.point(x, y, z, evalColor(PAL.coatCharcoal, x, y, z));
      }
    }
    for (let z = 27; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 21; y <= 25; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 20, z, evalColor(PAL.coatCharcoal, x, 20, z));
      }
      for (const sx of [-3, 3]) {
        for (let y = 21; y <= 25; y++) draw.point(sx, y, z, evalColor(PAL.coatCharcoal, sx, y, z));
      }
    }
    for (let z = 33; z <= 34; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 25 : 23;
        for (let y = 17; y < roofY; y++) draw.clear(x, y, z);
        draw.point(x, roofY, z, ax === 0 ? PAL.palate : evalColor(PAL.muzzleSlate, x, roofY, z));
      }
    }

    // Thick shaggy forehead mat & brow boss
    fillEllipsoid(draw, 0, 35.4, 25.2, 6.8, 3.0, 4.2, PAL.maneDark);

    // Flared nostrils on square bovine muzzle
    for (const s of [-1, 1]) {
      draw.point(s * 2, 24, 38, PAL.nostrilDark);
      draw.point(s * 3, 24, 37, PAL.nostrilDark);

      // Fierce ember bull eyes & heavy brow ridge
      fillEllipsoid(draw, s * 6.0, 29.0, 27.2, 1.3, 1.4, 1.5, PAL.eyeEmber);
      for (let dx = 6; dx <= 7; dx++) {
        for (let dy = 28; dy <= 30; dy++) {
          for (let dz = 27; dz <= 28; dz++) {
            const c = (dx === 7 && dy === 29 && dz === 28) ? PAL.eyePupil : (dx === 7 && dy === 30 && dz === 28) ? PAL.eyeGlint : PAL.eyeEmber;
            draw.point(s * dx, dy, dz, c, 'eye_cornea');
          }
        }
      }
      for (let dx = 6; dx <= 7; dx++) {
        for (let dz = 26; dz <= 29; dz++) {
          draw.point(s * dx, 31, dz, evalColor(PAL.coatCharcoal, s * dx, 31, dz), 'eyelid_skin');
          draw.point(s * dx, 32, dz, evalColor(PAL.coatCharcoal, s * dx, 32, dz), 'eyelid_skin');
          draw.point(s * dx, 27, dz, evalColor(PAL.coatCharcoal, s * dx, 27, dz), 'eyelid_skin');
        }
      }

      // Flared bovine ears beneath horn bases
      fillCapsule(draw, [s * 6.8, 32.0, 22.0], [s * 12.2, 31.2, 20.5], 1.8, 1.1, PAL.coatCharcoal, 8);
      draw.point(s * 10, 31, 21, evalColor(PAL.earInner, s * 10, 31, 21));

      // Massive wide forward-sweeping battle horns with glowing crimson tips
      // Segment 1: Thick ridged bone horn boss sweeping outward
      fillCapsule(
        draw,
        [s * 5.6, 35.0, 24.4],
        [s * 15.8, 35.4, 24.8],
        3.4,
        2.7,
        (x, y, z, t) => (t > 0.55 ? PAL.hornMid(x, y, z) : PAL.hornBase(x, y, z)),
        12
      );
      // Segment 2: Sweeping outward-forward & slightly upward
      fillCapsule(
        draw,
        [s * 15.8, 35.4, 24.8],
        [s * 23.6, 38.2, 29.8],
        2.7,
        2.0,
        (x, y, z, t) => (t > 0.45 ? PAL.hornCrimson(x, y, z) : PAL.hornMid(x, y, z)),
        12
      );
      // Segment 3: Sharp forward-inward crimson gore tips
      fillCapsule(
        draw,
        [s * 23.6, 38.2, 29.8],
        [s * 22.8, 43.2, 36.8],
        1.95,
        0.75,
        (x, y, z, t) => (t > 0.72 ? PAL.hornTip : PAL.hornCrimson(x, y, z)),
        12
      );
    }
  });

  // 5. Jaw (articulated heavy lower bovine jaw with interior-only tongue)
  part('jaw', 'head', hinge, [-5, 18, 25], [5, 25, 37], (draw) => {
    draw.loft(head, 26, 37, (x, y, z, ny) => (y >= 23 ? null : shadeAurochsHead(x, y, z, ny)));
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-1.574, 23, 27, 1.5], [1.574, 23, 27, 1.5]], evalColor(PAL.coatCharcoal, 0, 23, 27));
    // Shaggy chin beard
    fillEllipsoid(draw, 0, 20.2, 31.0, 2.6, 1.8, 3.2, PAL.maneRusset);
    for (let z = 33; z <= 34; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = ax <= 1 ? 21 : 23;
        for (let y = floorY + 1; y <= 25; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, 20, z, evalColor(PAL.coatCharcoal, 0, 20, z));
          draw.point(0, 21, z, PAL.tongue);
        } else {
          draw.point(x, floorY, z, evalColor(PAL.muzzleSlate, x, floorY, z));
        }
      }
    }
  });

  // 6. Long Tufted Tail (tail_0 -> tail_1)
  part('tail_0', 'pelvis', [0, 31, -23], [-4, 18, -33], [4, 34, -21], (draw) => {
    fillCapsule(draw, [0, 31.0, -23.0], [0, 20.5, -30.5], 2.2, 1.4, PAL.coatCharcoal, 12);
  });

  part('tail_1', 'tail_0', [0, 20, -30], [-5, 8, -38], [5, 22, -28], (draw) => {
    fillCapsule(draw, [0, 20.5, -30.5], [0, 12.0, -34.5], 1.35, 1.1, PAL.coatCharcoal, 10);
    // Thick shaggy dark-russet tail tuft
    fillEllipsoid(draw, 0, 10.6, -35.2, 2.5, 3.4, 2.5, (x, y, z) =>
      y < 10 ? PAL.maneDark(x, y, z) : PAL.maneRusset(x, y, z)
    );
  });

  // 7. Four Stout Muscular Ungulate Legs & Dark-Slate Cloven Hooves (flush at y = 0)
  const legSpecs = [
    { side: 'FL', parent: 'torso', sx: evenLo(-9), sz: 9, kneeZ: 10, footZ: 10 },
    { side: 'FR', parent: 'torso', sx: evenLo(9), sz: 9, kneeZ: 10, footZ: 10 },
    { side: 'BL', parent: 'pelvis', sx: evenLo(-9), sz: -15, kneeZ: -17, footZ: -15 },
    { side: 'BR', parent: 'pelvis', sx: evenLo(9), sz: -15, kneeZ: -17, footZ: -15 },
  ];

  for (const lg of legSpecs) {
    const isFront = lg.side.startsWith('F');
    const px = lg.sx;
    const fz = evenLo(lg.footZ);

    // Massive muscular upper leg / shoulder or haunch
    part(
      `leg_${lg.side}_upper`,
      lg.parent,
      [px, 26, lg.sz],
      [px - 6, 12, Math.min(lg.sz, lg.kneeZ) - 6],
      [px + 6, 34, Math.max(lg.sz, lg.kneeZ) + 6],
      (draw) => {
        fillCapsule(
          draw,
          [px, 28.0, lg.sz],
          [px, 14.0, lg.kneeZ],
          isFront ? 4.8 : 4.6,
          3.1,
          (x, y, z) =>
            isFront && y > 22 ? evalColor(PAL.maneDark, x, y, z) : shadeAurochsCoat(x, y, z, 0.1)
        );
      }
    );

    // Sturdy cannon bone & shaggy fetlock
    part(
      `leg_${lg.side}_lower`,
      `leg_${lg.side}_upper`,
      [px, 14, lg.kneeZ],
      [px - 5, 3, Math.min(lg.kneeZ, fz) - 5],
      [px + 5, 16, Math.max(lg.kneeZ, fz) + 5],
      (draw) => {
        fillCapsule(draw, [px, 14.0, lg.kneeZ], [px, 4.4, fz], 2.9, 2.3, PAL.coatCharcoal, 12);
        // Shaggy fetlock fringe above hoof
        fillEllipsoid(draw, px, 5.4, fz - 1.0, 2.7, 1.8, 2.6, PAL.maneDark);
      }
    );

    // Heavy dark-slate cloven hooves strictly flush at y = 0 on both LOD0 and LOD1
    part(
      `hoof_${lg.side}`,
      `leg_${lg.side}_lower`,
      [px, 4, fz],
      [px - 5, 0, fz - 4],
      [px + 5, 6, fz + 5],
      (draw) => {
        // Two cloven hoof toes separated by a subtle central cleft at the front
        for (let y = 0; y <= 3; y++) {
          for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -2; dz <= 3; dz++) {
              if (dx === 0 && dz >= 2 && y <= 2) continue;
              if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
              const col = y === 3 ? PAL.hoofRim : evalColor(PAL.hoofSlate, px + dx, y, fz + dz);
              draw.point(px + dx, y, fz + dz, col);
            }
          }
        }
        // Dewclaws at rear of fetlock
        for (const s of [-1, 1]) {
          draw.point(px + s * 2, 2, fz - 3, evalColor(PAL.hoofSlate, px + s * 2, 2, fz - 3));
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

function _w8aOrig_buildVisual(ctx = {}) {
  return buildRedhornAurochsRig(ASSET_ID, ctx);
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildRedhornAurochsRig(ASSET_ID, ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildRedhornAurochsRig(ASSET_ID, ctx);
}

const AUROCHS_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '赤角原牛',
  nameEn: 'Redhorn Wild Aurochs',
  lore: '游荡在荒原碎石坡的重型野牛巨兽，炭褐与暗红褐浓密鬃毛覆盖高耸肩峰，宽大前展的赤红角尖巨角蓄力顶撞可碎盾牌。',
  tags: [
    'monster',
    'ecology',
    'bovine',
    'redhorn_aurochs',
    'heavy_charger',
    'quadruped',
  ],
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'B',
  habitatBiome: 'steppe_shale_highlands',
  breakableParts: ['crimson_battle_horns', 'armored_shoulder_hump'],
  weaknessDamageType: 'slashing_ice',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildRedhornAurochsRig(ASSET_ID, {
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
  name: '赤角原牛',
  nameEn: 'Redhorn Wild Aurochs',
  lore: '游荡在荒原碎石坡的重型野牛巨兽，炭褐与暗红褐浓密鬃毛覆盖高耸肩峰，宽大前展的赤红角尖巨角蓄力顶撞可碎盾牌。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 1.32, h: 1.34, d: 1.94 }),
  tags: Object.freeze([
    'monster',
    'ecology',
    'bovine',
    'redhorn_aurochs',
    'heavy_charger',
    'quadruped',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 144,
    maxPrimitives: 204,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'aurochs_coat', 'crimson_horn', 'slate_hoof']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    threatRank: 'B',
    habitatBiome: 'steppe_shale_highlands',
    breakableParts: Object.freeze(['crimson_battle_horns', 'armored_shoulder_hump']),
    weaknessDamageType: 'slashing_ice',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'redhorn_aurochs',
  }),
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: AUROCHS_ARCHETYPE_INSTANCE,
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
