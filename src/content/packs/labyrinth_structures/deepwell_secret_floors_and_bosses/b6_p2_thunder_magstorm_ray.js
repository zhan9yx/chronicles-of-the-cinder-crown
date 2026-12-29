/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_thunder_magstorm_ray.js
 * S5_PHASE2 Wave P2F51 Seat neon01:
 * `c9_dws_mon_thunder_magstorm_ray` (packId: `pack_c9_deepwell_secret_floors_and_bosses`)
 * 雷鸣磁暴浮鳐 / Thunder-Squall Magstorm Gliding Ray (Large Levitating Voltaic Ray).
 *
 * Creature V3.2 upgrades:
 * - Levitating geomagnetic diamond-winged electric ray lofted continuously (`axialProfile` +
 *   `sculptor` + `loftSocketPlug`) with storm-navy carapace plating, brass-ochre conductive
 *   cartilage ridges, thunder-gold capacitor nodes, and crackling electric-blue grounding
 *   lightning tendrils descending from the ventral discharge hub to `y = 0` (`MPAL_STORM_RAY`).
 * - Mandatory 4-segment foldable diamond pectoral wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   laced with honeycomb voltaic veins and bright lightning-white leading edges.
 * - Twin forward cephalic electro-receptor horns, glowing thunder-gold eyes, and wide gaping
 *   ray maw articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`).
 * - Continuous 4-segment flexible electric whip tail (`tail_0 -> tail_1 -> tail_2 -> tail_3`)
 *   ending in a forked voltaic discharge stinger, strictly grounded flush at `y = 0` via its
 *   ventral lightning grounding arcs on both LOD0 and LOD1, paired with `JointConstraints`
 *   and `motionFit` (`preset: 'gel'` + `archetype: 'avian_winged'`).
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
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3f525c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#7cf0ff",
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
        -0.176,
        0.022,
        0.11
      ],
      "max": [
        -0.154,
        0.066,
        0.176
      ]
    },
    "center": [
      -0.165,
      0.044,
      0.143
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#ffe45e",
    "eyelidHex": "#3b5073",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffe45e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.176,
        0.022,
        0.11
      ],
      "max": [
        0.198,
        0.066,
        0.176
      ]
    },
    "center": [
      0.187,
      0.044,
      0.143
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#ffe45e",
    "eyelidHex": "#3b5073",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffe45e",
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


export const ASSET_ID = 'c9_dws_mon_thunder_magstorm_ray';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
export const VOXEL_SIZE = 0.022;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_wing_gust',
  'backstep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.65,
  moodTint: Object.freeze([1.0, 0.89, 0.37]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 }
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.176, 0.022, 0.11], max: [-0.154, 0.066, 0.176] }, center: [-0.165, 0.044, 0.143], facing: [-1, 0, 0], voxelSize: 0.022, pupilShape: 'Round', irisHex: '#ffe45e', eyelidHex: '#3b5073', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.176, 0.022, 0.11], max: [0.198, 0.066, 0.176] }, center: [0.187, 0.044, 0.143], facing: [1, 0, 0], voxelSize: 0.022, pupilShape: 'Round', irisHex: '#ffe45e', eyelidHex: '#3b5073', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  wingLag: 0.4,
  glideRatio: 0.74,
  strideHz: 1.32,
  sway: 0.075,
  bob: 0.024,
  headBob: 0.024,
  jawOpen: 0.46,
  tailLag: 0.66,
  crestLag: 0.2,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.38,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'gel',
  wingBind: 'spread',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const MAGSTORM_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.2, 0.22], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.22, 0.26], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.26 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.48], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.44, 0.44], rz: [-0.16, 0.16], bend: 0.4 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.32, 0.32], ry: [-0.52, 0.52], rz: [-0.18, 0.18], bend: 0.46 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.36, 0.36], ry: [-0.58, 0.58], rz: [-0.2, 0.2], bend: 0.5 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.38, 0.38], ry: [-0.64, 0.64], rz: [-0.22, 0.22], bend: 0.54 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.46, 0.46], ry: [-0.44, 0.44], rz: [-0.92, 0.92] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.46, 0.46], ry: [-0.44, 0.44], rz: [-0.92, 0.92] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.38, 0.38], ry: [-0.42, 0.42], rz: [-0.78, 0.78] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.38, 0.38], ry: [-0.42, 0.42], rz: [-0.78, 0.78] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.34, 0.34], ry: [-0.46, 0.46], rz: [-0.72, 0.72] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.34, 0.34], ry: [-0.46, 0.46], rz: [-0.72, 0.72] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.3, 0.3], ry: [-0.44, 0.44], rz: [-0.64, 0.64] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.3, 0.3], ry: [-0.44, 0.44], rz: [-0.64, 0.64] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -36 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0, 14 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official MPAL_STORM_RAY from secretMonsterAndRelicSpecs.js
const PAL = Object.freeze({
  // Storm-cloud midnight & cobalt ray carapace
  stormAbyss: paint('scale', 0x1c2638),
  stormDark: paint('scale', 0x2a3954),
  stormMid: paint('scale', 0x3b5073),
  stormBlue: paint('scale', 0x4f6a96),
  // Conductive brass-ochre ventral plates & cartilage ribs
  brassDark: paint('metal', 0x695839),
  brassMid: paint('metal', 0x8c764c),
  brassLight: paint('metal', 0xb09560),
  // High-voltage electric-blue arcs, thunder-gold capacitors & white plasma core
  voltBlue: paint('metal', 0x38b6ff),
  voltCyan: paint('metal', 0x78d9ff),
  voltGold: paint('metal', 0xffe45e),
  voltWhite: paint('metal', 0xf5fcff),
  // Eyes & oral cavity
  eyeGold: 0xffe45e,
  eyeCore: 0xf5fcff,
  eyePupil: 0x1c2638,
  throat: 0x1c2638,
  palate: 0x2a3954,
  gum: 0x4f6a96,
  tongue: 0x78d9ff,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeRayBody(x, y, z, ny = 0) {
  if (ny < -0.26) {
    const band = ((Math.round(z) % 4) + 4) % 4;
    return evalColor(band === 0 ? PAL.brassDark : PAL.brassLight, x, y, z);
  }
  const ax = Math.abs(Math.round(x));
  const rz = Math.round(z);
  // Central voltaic dorsal spine conduit
  if (ny > 0.65 && ax <= 2) {
    return evalColor(((rz % 4) + 4) % 4 === 0 ? PAL.voltGold : PAL.voltBlue, x, y, z);
  }
  // Storm chevron plating
  const chev = ((rz + ax) % 5 + 5) % 5;
  if (chev === 0) return evalColor(PAL.stormAbyss, x, y, z);
  if (chev === 4 && ny > 0.15) return evalColor(PAL.stormBlue, x, y, z);
  return evalColor(ny > 0.3 ? PAL.stormMid : PAL.stormDark, x, y, z);
}

function shadeRayHead(x, y, z, ny = 0) {
  if (ny < -0.24) return evalColor(PAL.brassLight, x, y, z);
  if (ny > 0.45 && Math.abs(x) <= 2.5) return evalColor(PAL.voltBlue, x, y, z);
  return evalColor(ny > 0.2 ? PAL.stormMid : PAL.stormDark, x, y, z);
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

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 12) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, (x, y, z) => evalColor(shadeFn, x, y, z, t));
  }
}

function paintLightningTendril(draw, xStart, yStart, zStart, xEnd, zEnd, zigAmp = 2.2) {
  // Jagged multi-segment electric-blue grounding arc descending to y = 0..1 (LOD0 & LOD1 solid)
  const pts = [
    [xStart, yStart, zStart],
    [xStart + zigAmp, Math.round(yStart * 0.72), zStart + (zEnd - zStart) * 0.3],
    [xEnd - zigAmp * 0.8, Math.round(yStart * 0.42), zStart + (zEnd - zStart) * 0.65],
    [xEnd + zigAmp * 0.5, Math.round(yStart * 0.16), zEnd],
    [xEnd, 1, zEnd],
  ];
  for (let i = 0; i < pts.length - 1; i++) {
    fillCapsule(
      draw,
      pts[i],
      pts[i + 1],
      1.6,
      1.3,
      (x, y, z, t) =>
        ((Math.round(y) & 2) === 0 ? PAL.voltWhite(x, y, z) : t > 0.5 ? PAL.voltCyan(x, y, z) : PAL.voltBlue(x, y, z)),
      8
    );
  }
  // Grounding plasma discharge ring strictly at y = 0 and y = 1 (ensures LOD0 & LOD1 minY = 0)
  const gx = Math.round(xEnd);
  const gz = Math.round(zEnd);
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dz) <= 3) {
        const isCore = Math.abs(dx) + Math.abs(dz) <= 1;
        draw.point(gx + dx, 0, gz + dz, isCore ? PAL.voltWhite(gx + dx, 0, gz + dz) : PAL.voltBlue(gx + dx, 0, gz + dz));
        draw.point(gx + dx, 1, gz + dz, isCore ? PAL.voltCyan(gx + dx, 1, gz + dz) : PAL.voltBlue(gx + dx, 1, gz + dz));
      }
    }
  }
}

function paintWingPanel(draw, xStart, xEnd, zFront0, zBack0, zFront1, zBack1, yBase, hasGoldNode = false) {
  const xMin = Math.min(xStart, xEnd);
  const xMax = Math.max(xStart, xEnd);
  const span = Math.max(1, xMax - xMin);
  for (let x = xMin; x <= xMax; x++) {
    const t = Math.abs(x - xStart) / span;
    const zF = Math.round(zFront0 + (zFront1 - zFront0) * t);
    const zB = Math.round(zBack0 + (zBack1 - zBack0) * t);
    const camber = Math.round(Math.sin(t * Math.PI) * 1.4);
    for (let z = zB; z <= zF; z++) {
      const u = (z - zB) / Math.max(1, zF - zB);
      const isLead = z >= zF - 1;
      const isTrail = z <= zB + 1;
      const isVein = ((Math.abs(x) + z) % 5 + 5) % 5 === 0;
      const isGoldCapacitor = hasGoldNode && Math.abs(t - 0.5) < 0.16 && Math.abs(u - 0.55) < 0.18;
      const topCol = isGoldCapacitor
        ? PAL.voltGold(x, yBase + camber + 1, z)
        : isLead
          ? PAL.voltCyan(x, yBase + camber + 1, z)
          : isTrail
            ? PAL.voltBlue(x, yBase + camber + 1, z)
            : isVein
              ? PAL.voltBlue(x, yBase + camber + 1, z)
              : PAL.stormMid(x, yBase + camber + 1, z);
      const botCol = isVein ? PAL.brassLight(x, yBase + camber, z) : PAL.stormDark(x, yBase + camber, z);
      draw.point(x, yBase + camber, z, botCol);
      draw.point(x, yBase + camber + 1, z, topCol);
      if (u > 0.25 && u < 0.78) {
        draw.point(x, yBase + camber - 1, z, PAL.brassDark(x, yBase + camber - 1, z));
      }
    }
  }
}

function buildProfiles() {
  // Levitating diamond-ray central body hovering at y ~ 29 (z = -20..+36, strictly ascending)
  const body = axialProfile([
    [-20, 28.5, 4.6, 3.6],
    [-12, 29.5, 9.8, 5.2],
    [-2, 30.2, 13.4, 6.4],
    [8, 30.4, 14.0, 6.6],
    [18, 29.8, 11.2, 5.6],
    [26, 29.2, 8.2, 4.6],
    [34, 28.6, 5.4, 3.6],
  ]);

  // 4-segment flexible electric whip tail (z = -78..-12, strictly ascending)
  const tail = axialProfile([
    [-78, 25.0, 1.5, 1.4],
    [-62, 25.8, 2.0, 1.8],
    [-46, 26.6, 2.6, 2.2],
    [-30, 27.6, 3.4, 2.8],
    [-12, 29.0, 5.4, 4.2],
  ]);

  return { body, tail };
}

function buildThunderMagstormRayRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, tail } = buildProfiles();

  const mouth = oralSculpt(body, {
    hinge: [0, 28.6, 23.0],
    lip: (z) => 28.6 - (z - 23.0) * 0.04,
    tip: 33.4,
    baleen: false,
    skin: (x, y, z, v) => shadeRayHead(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'avian',
    { ...options, lodLevel },
    {
      oral: { ...mouth.meta, back: 24, tip: 34 },
      limits: MAGSTORM_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
    }
  );
  _i6w12WrapRigMaterials(kernel, 'scale', (() => {
  const _palEntries = [
      [0x1c2638, 'scale'], [0x2a3954, 'scale'], [0x3b5073, 'scale'], [0x4f6a96, 'scale'],
      [0x695839, 'brass'], [0x8c764c, 'brass'], [0xb09560, 'brass'],
      [0x38b6ff, 'emissive_rune'], [0x78d9ff, 'emissive_rune'], [0xffe45e, 'emissive_rune'], [0xf5fcff, 'emissive_rune'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const part = sculptor(kernel);

  // 1. Levitating ray pelvis (`pelvis`, z = -20..0) + ventral blue grounding lightning tendrils to y = 0
  part('pelvis', 'root', [0, 29, -8], [-16, 0, -22], [16, 40, 4], (draw) => {
    draw.loft(body, -20, 0, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    // Dorsal voltaic fin crest
    fillCapsule(draw, [0, 35.2, -10.0], [0, 39.4, -15.5], 1.8, 0.8, PAL.voltBlue, 8);
    // Ventral magnetic discharge node + 3 crackling blue grounding lightning tendrils reaching y = 0
    fillEllipsoid(draw, 0, 23.8, -6.0, 4.0, 2.4, 4.4, (x, y, z) =>
      y <= 22.8 ? PAL.voltWhite(x, y, z) : PAL.voltBlue(x, y, z)
    );
    paintLightningTendril(draw, -3, 23, -6, -7, -10, -2.4);
    paintLightningTendril(draw, 3, 23, -6, 7, -10, 2.4);
    paintLightningTendril(draw, 0, 23, -3, 0, -2, 1.8);
  });

  // 2. Four-segment flexible electric whip tail (`tail_0` -> `tail_3`) + forked thunder stinger
  const tailSegs = [
    { name: 'tail_0', parent: 'pelvis', from: -34, to: -18, pivot: -18 },
    { name: 'tail_1', parent: 'tail_0', from: -48, to: -34, pivot: -34 },
    { name: 'tail_2', parent: 'tail_1', from: -62, to: -48, pivot: -48 },
    { name: 'tail_3', parent: 'tail_2', from: -78, to: -62, pivot: -62 },
  ];

  for (const { name, parent, from, to, pivot } of tailSegs) {
    const plug = loftSocketPlug(tail, pivot, 1, 0.36, 2);
    const [pivotCy] = tail(pivot);
    const isTip = name === 'tail_3';
    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(isTip ? -10 : -6), evenLo(18), evenLo(isTip ? from - 10 : from - 4)],
      [isTip ? 10 : 6, 36, to + 6],
      (draw) => {
        draw.loft(tail, from, to, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
        plug.draw(draw.loft, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
        // Conductive gold capacitor ring at midpoint of each tail segment
        const midZ = Math.round((from + to) * 0.5);
        const [mcy, mrx, mry] = tail(midZ);
        fillEllipsoid(draw, 0, mcy + mry * 0.7, midZ, Math.max(1.4, mrx * 0.7), 1.4, 1.4, PAL.voltGold);

        if (isTip) {
          // Forked high-voltage thunder stinger prongs at tail tip
          for (const sx of [-1, 1]) {
            fillCapsule(
              draw,
              [sx * 1.4, 25.0, -76.0],
              [sx * 7.2, 26.2, -85.5],
              1.4,
              0.7,
              (x, y, z, t) => (t > 0.65 ? PAL.voltWhite(x, y, z) : PAL.voltCyan(x, y, z)),
              8
            );
          }
          fillCapsule(draw, [0, 25.2, -76.0], [0, 25.6, -86.5], 1.2, 0.6, PAL.voltGold, 7);
        }
      }
    );
  }

  // 3. Broad geomagnetic torso (`torso`, z = 0..22) + forward grounding lightning arc
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.32, 2);
  part('torso', 'pelvis', [0, 30, 0], [-16, 0, -4], [16, 44, 24], (draw) => {
    draw.loft(body, 0, 22, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    // Dorsal geomagnetic accumulator spires
    fillCapsule(draw, [0, 36.2, 6.0], [0, 42.4, 1.0], 2.2, 0.9, (x, y, z, t) =>
      t > 0.65 ? PAL.voltGold(x, y, z) : PAL.voltBlue(x, y, z), 9);
    fillCapsule(draw, [0, 35.6, 14.5], [0, 40.2, 10.5], 1.8, 0.8, PAL.voltCyan, 8);
    // Forward ventral grounding lightning arc reaching y = 0
    paintLightningTendril(draw, 0, 23, 12, 0, 15, -2.0);
  });

  // 4. Ray head (`head`, z = 20..34) with twin cephalic electro-receptor horns & glowing gold eyes
  const headPlug = loftSocketPlug(body, 21, -1, 0.3, 2);
  sculptHeadWithMat(kernel, 'head', 'torso', [0, 29, 21], [-14, 22, 16], [14, 38, 44], (draw) => {
    draw.loft(body, 20, 34, mouth.upper);
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeRayHead(x, y, z, ny));
    // Vaulted palate roof & sealed throat bulkhead
    for (let z = 24; z <= 33; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const vault = ax === 0 ? 3 : ax === 1 ? 2 : 0;
        const yRoof = 29 + vault;
        for (let y = 22; y < yRoof; y++) draw.clear(x, y, z);
        draw.point(x, yRoof, z, ax <= 1 ? PAL.palate : PAL.gum);
      }
    }
    for (let z = 20; z <= 24; z++) {
      for (let y = 25; y <= 32; y++) {
        for (let x = -4; x <= 4; x++) draw.point(x, y, z, mouth.meta.throat);
      }
    }

    for (const sx of [-1, 1]) {
      // Forward-curving cephalic electro-receptor manta lobes
      fillCapsule(
        draw,
        [sx * 6.8, 29.2, 28.0],
        [sx * 9.8, 29.6, 36.5],
        2.2,
        1.5,
        PAL.stormBlue,
        8
      );
      fillCapsule(
        draw,
        [sx * 9.8, 29.6, 36.5],
        [sx * 6.4, 29.4, 42.2],
        1.5,
        0.85,
        (x, y, z, t) => (t > 0.55 ? PAL.voltCyan(x, y, z) : PAL.voltBlue(x, y, z)),
        7
      );
      // Option B recessed glowing thunder-gold eyes on natural lateral orbital brow (zero forehead piercing)
      for (let ey = 30; ey <= 31; ey++) {
        for (let ez = 26; ez <= 28; ez++) {
          draw.clear(sx * 9, ey, ez);
          draw.clear(sx * 8, ey, ez);
        }
      }
      // Solid dark orbital backing strictly interior behind cornea (never pierces front forehead)
      for (let ey = 30; ey <= 31; ey++) {
        for (let ez = 26; ez <= 27; ez++) {
          draw.point(sx * 6, ey, ez, 0x141e30);
        }
      }
      // Layered eye_cornea (bright thunder-gold iris, dark pupil, crisp glint) visible from side & front-lateral
      for (let ey = 30; ey <= 31; ey++) {
        for (let ez = 26; ez <= 28; ez++) {
          const isPupil = ey === 31 && ez === 28;
          const isGlint = ey === 31 && ez === 27;
          const col = isPupil ? PAL.eyePupil : isGlint ? PAL.eyeCore : PAL.eyeGold;
          draw.point(sx * 7, ey, ez, col, 'eye_cornea');
        }
      }
      // Natural slate-blue eyelid shutter & 1-voxel brow ridge seamlessly matching head skin
      for (let ez = 26; ez <= 28; ez++) {
        draw.point(sx * 7, 32, ez, evalColor(PAL.stormMid, sx * 7, 32, ez), 'eyelid_skin');
        draw.point(sx * 8, 32, ez, evalColor(PAL.stormBlue, sx * 8, 32, ez), 'eyelid_skin');
        draw.point(sx * 7, 33, ez, evalColor(PAL.stormMid, sx * 7, 33, ez), 'eyelid_skin');
      }
    }
  });

  // 5. Articulated lower ray jaw (`jaw` via oralSculpt, reinforced chin plate for solid LOD1)
  part('jaw', 'head', [0, 28, 23], [-8, 21, 20], [8, 31, 35], (draw) => {
    draw.loft(body, 23, 33, (x, y, z, v, u, depth) => {
      if (z >= 24 && z <= 33 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const troughY = 27 - (ax === 0 ? 3 : ax === 1 ? 2 : 0);
        if (y > troughY) return null;
        if (y === troughY) return ax <= 1 ? PAL.tongue : PAL.gum;
      }
      return mouth.lower(x, y, z, v, u, depth);
    });
    fillCapsule(
      draw,
      [0, 23.0, 24.5],
      [0, 23.2, 32.2],
      1.8,
      1.2,
      PAL.brassLight,
      8
    );
    for (let z = 24; z <= 32; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const troughY = 27 - (ax === 0 ? 3 : ax === 1 ? 2 : 0);
        draw.point(x, troughY, z, ax <= 1 ? PAL.tongue : PAL.gum);
      }
    }
  });

  // 6. Mandatory 4-segment foldable diamond electric-ray wings:
  //    wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  for (const [key, sx] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const x0 = sx * 12;
    const x1 = sx * 24;
    const x2 = sx * 38;
    const x3 = sx * 50;
    const x4 = sx * 60;

    part(
      `wing_${key}_shoulder`,
      'torso',
      [x0, 30, 8],
      [evenLo(Math.min(x0, x1) - 3), evenLo(24), evenLo(-16)],
      [Math.ceil(Math.max(x0, x1) + 3), 36, 24],
      (draw) => {
        fillCapsule(draw, [x0, 30, 14], [x1, 30, 12], 2.6, 2.2, PAL.brassMid, 8);
        paintWingPanel(draw, x0, x1, 20, -12, 16, -12, 30, false);
      }
    );

    part(
      `wing_${key}_inner`,
      `wing_${key}_shoulder`,
      [x1, 30, 6],
      [evenLo(Math.min(x1, x2) - 3), evenLo(24), evenLo(-16)],
      [Math.ceil(Math.max(x1, x2) + 3), 36, 20],
      (draw) => {
        fillCapsule(draw, [x1, 30, 12], [x2, 31, 8], 2.2, 1.9, PAL.brassLight, 8);
        paintWingPanel(draw, x1, x2, 16, -12, 11, -10, 30, true);
      }
    );

    part(
      `wing_${key}_wrist`,
      `wing_${key}_inner`,
      [x2, 31, 4],
      [evenLo(Math.min(x2, x3) - 3), evenLo(25), evenLo(-14)],
      [Math.ceil(Math.max(x2, x3) + 3), 37, 15],
      (draw) => {
        fillCapsule(draw, [x2, 31, 8], [x3, 32, 3], 1.9, 1.5, PAL.voltBlue, 8);
        paintWingPanel(draw, x2, x3, 11, -10, 5, -7, 31, true);
      }
    );

    part(
      `wing_${key}_tip`,
      `wing_${key}_wrist`,
      [x3, 32, 1],
      [evenLo(Math.min(x3, x4) - 3), evenLo(26), evenLo(-10)],
      [Math.ceil(Math.max(x3, x4) + 3), 38, 9],
      (draw) => {
        fillCapsule(draw, [x3, 32, 3], [x4, 33, -2], 1.5, 0.85, PAL.voltCyan, 7);
        paintWingPanel(draw, x3, x4, 5, -7, 0, -4, 32, false);
        // Crackling voltaic diamond wingtip node
        fillEllipsoid(draw, x4, 33, -2, 1.6, 1.4, 1.6, PAL.voltWhite);
      }
    );
  }

  return kernel.complete();
}

function _w8aOrig_buildVisual(ctx = {}) {
  return buildThunderMagstormRayRig(ASSET_ID, {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0),
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
}

function _w8aOrig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w8aOrig_build(idOrCtx = ASSET_ID, ctx = {}) {
  const opts = (idOrCtx && typeof idOrCtx === 'object') ? idOrCtx : ctx;
  return buildVisual(opts);
}

const THUNDER_MAGSTORM_RAY_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '雷鸣磁暴浮鳐',
  nameEn: 'Thunder-Squall Magstorm Gliding Ray',
  category: 'creature',
  rigCategory: 'levitating_ray',
  sizeTier: 'large_beast',
  polityId: 'neutral_steppe_nomad_khanate',
  magicStoneTier: 'B',
  dietCategory: 'mana_parasite',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  pairedRelicId: 'c9_dws_rel_magstorm_ray_voltbone',
  name: '雷鸣磁暴浮鳐',
  nameEn: 'Thunder-Squall Magstorm Gliding Ray',
  lore: '借深层强磁场与上升热风滑翔的菱翼电鳐，腹下垂落蓝色电弧接地导流，掠过头顶时降下麻痹雷网。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'levitating_ray',
  sizeTier: 'large_beast',
  polityId: 'neutral_steppe_nomad_khanate',
  secretFloorRange: Object.freeze([70, 90]),
  primaryStratumIndex: 5,
  dietCategory: 'mana_parasite',
  magicStoneTier: 'B',
  rarityTier: 4,
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'labyrinth_structures',
    'c9_secret_monster',
    'magstorm_ray',
    'voltaic_glide',
    'creature_v3_2',
  ]),
  metadata: Object.freeze({
    pairedRelicId: 'c9_dws_rel_magstorm_ray_voltbone',
    polityId: 'neutral_steppe_nomad_khanate',
    breakableParts: Object.freeze(['voltaic_wing_cartilage', 'thunder_fork_tail']),
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'thunder_magstorm_ray',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: THUNDER_MAGSTORM_RAY_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}


function _i6w12BuildExactMap(palEntries) {
  const m = new Map();
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    if (!m.has(hex)) m.set(hex, key);
  }
  return m;
}

function _i6w12MatchPaletteKey(rgb, exactMap, palEntries, fallback) {
  const hit = exactMap.get(rgb);
  if (hit) return hit;
  const r = (rgb >>> 16) & 255;
  const g = (rgb >>> 8) & 255;
  const b = rgb & 255;
  let bestKey = fallback;
  let bestDist = Infinity;
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    const dr = r - ((hex >>> 16) & 255);
    const dg = g - ((hex >>> 8) & 255);
    const db = b - (hex & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestDist) {
      bestDist = d;
      bestKey = key;
    }
  }
  return bestKey;
}

function _i6w12WrapRigMaterials(rigObj, primaryMat, classifyBoneCell) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (!sculpt) return _origBone(name, parent, origin, dims, anchor, sculpt);
    return _origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculpt(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      const bName = String(name || '');
      for (let i = 0; i < cells.length; i += 1) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const existingMat = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (existingMat === 'eye_cornea' || existingMat === 'eyelid_skin') continue;
        const rgb = val & 0xffffff;
        const matKey = classifyBoneCell(bName, rgb, primaryMat);
        if (matKey && matKey !== existingMat) {
          cells[i] = (g._resolveMatId(matKey) << 24) | rgb;
        }
      }
    });
  };
  return rigObj;
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
