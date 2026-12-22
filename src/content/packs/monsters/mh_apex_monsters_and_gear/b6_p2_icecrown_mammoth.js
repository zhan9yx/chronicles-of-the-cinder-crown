/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_icecrown_mammoth.js
 * Session 5 Phase 2 - Wave P2F43 Seat neon03:
 * `c7_apex_icecrown_mammoth` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 冰冠猛犸兽 / Icecrown Tundra Mammoth (Apex Tier S).
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Colossal tundra permafrost woolly mammoth boss lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` across a high-humped deep
 *   umber-brown and frost-dusted shaggy fur coat with hanging wool fringe.
 * - Domed cranium crowned with a towering glacier-ice crystal tiara, colossal
 *   sweeping upward-curved ivory tusks, a 3-segment flexible prehensile trunk
 *   (`trunk_0 -> trunk_1 -> trunk_2`), articulated giant oral cavity via
 *   `oralSculpt` (`oral: mouth.meta`), woolly ears (`ear_L`, `ear_R`), and
 *   tufted mammoth tail (`tail`).
 * - Four massive columnar pillar limbs (`leg_{FL,FR,BL,BR}_{upper,lower}` +
 *   `foot_{FL,FR,BL,BR}`) strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   with `motionFit` (`preset: 'heavy'`, FL/FR/BL/BR contacts).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "megafauna_proboscidean",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Medium",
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
      eyelidHex: "#4e423a",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#f0be56",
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
        -0.288,
        -0.064,
        0.288
      ],
      "max": [
        -0.256,
        0,
        0.384
      ]
    },
    "center": [
      -0.272,
      -0.032,
      0.336
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "Round",
    "irisHex": "#62eeff",
    "eyelidHex": "#3b2d26",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#62eeff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.288,
        -0.064,
        0.288
      ],
      "max": [
        0.32,
        0,
        0.384
      ]
    },
    "center": [
      0.304,
      -0.032,
      0.336
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "Round",
    "irisHex": "#62eeff",
    "eyelidHex": "#3b2d26",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#62eeff",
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


export const ASSET_ID = 'c7_apex_icecrown_mammoth';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
const VOXEL_SIZE = 0.032; // 32mm per voxel (~3.7m long, ~1.55m wide, ~2.55m tall, Colossal S scale)

/* ============================================================================
 * 1. Coherent Shaggy Umber Wool, Frost Mantle, Ice-Crown & Ivory Palettes
 * ========================================================================== */

const WOOL_ESPRESSO = paint('fur', 0x2e211b);
const WOOL_UMBER = paint('fur', 0x453229);
const WOOL_CHESTNUT = paint('fur', 0x5c4336);
const WOOL_FROST_DUST = paint('fur', 0xdbe7f2);
const WOOL_SNOW = paint('fur', 0xf0f6fc);
const SKIN_TRUNK = paint('ashlar', 0x3b2c25);

const ICE_DEEP = paint('metal', 0x2a88c8);
const ICE_CROWN = paint('metal', 0x52ccff);
const ICE_GLINT = 0x9cecff;
const ICE_CORE = 0xdff7ff;

const TUSK_BASE = paint('ashlar', 0xe6ddc8);
const TUSK_IVORY = paint('ashlar', 0xf7f2e6);
const TUSK_FROST = 0xd8f0ff;
const NAIL_SLATE = paint('ashlar', 0x262220);

const EYE_ICE = 0x62eeff;
const EYE_PUPIL = 0x0e141c;

const ORAL_GUM = 0x9c4850;
const ORAL_PALATE = 0xb55d65;
const ORAL_TONGUE = 0xcc6e76;

/* ============================================================================
 * 2. Colossal Heavy Quadruped Motion Profile, 4-Pillar Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.38, 0.93, 1.0]),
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
  { side: 'L', bone: 'head', bounds: { min: [-0.288, -0.064, 0.288], max: [-0.256, 0, 0.384] }, center: [-0.272, -0.032, 0.336], facing: [-1, 0, 0], voxelSize: 0.032, pupilShape: 'Round', irisHex: '#62eeff', eyelidHex: '#3b2d26', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.288, -0.064, 0.288], max: [0.32, 0, 0.384] }, center: [0.304, -0.032, 0.336], facing: [1, 0, 0], voxelSize: 0.032, pupilShape: 'Round', irisHex: '#62eeff', eyelidHex: '#3b2d26', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 0.78,
  sway: 0.04,
  lateral: 0.048,
  counter: 0.05,
  tailLag: 0.62,
  crestLag: 0.16,
  breathHz: 0.25,
  breath: 0.02,
  curiosity: 0.1,
  windup: 0.42,
  strike: 0.24,
  recovery: 0.68,
  anatomicalPreset: 'ungulate',
  attackStyle: 'tusk_gore',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['graze', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'attack_bite',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Columnar mammoth feet pivot at y = 4 voxels, soles strictly at y = 0 (-4 * 0.032 = -0.128m)
const SOLE_Y_M = Number((-4 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((1.0 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'trunk_tip',
      bone: 'trunk_2',
      at: Object.freeze([
        0,
        Number((-9 * VOXEL_SIZE).toFixed(5)),
        Number((6 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'ice_crown',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((22 * VOXEL_SIZE).toFixed(5)),
        Number((4 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous High-Humped Woolly Mammoth Axial Profile (Rump -> Domed Skull)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-30, 34.0, 8.2, 9.0],
  [-21, 38.5, 13.8, 13.6],
  [-9, 41.5, 16.4, 15.8],
  [5, 45.0, 17.8, 17.4],
  [18, 48.0, 16.8, 17.2],
  [27, 48.5, 13.4, 14.2],
  [35, 50.0, 12.6, 14.4],
  [42, 47.0, 10.2, 11.4],
  [47, 43.0, 6.8, 7.6],
]);

const MOUTH_LIP = (z) => 38.4 - Math.max(0, (z - 35) * 0.14);

function shadeIcecrownMammoth(x, y, z, v, u) {
  // Heavy snow-frosted dorsal mantle across the high shoulder hump and crown
  if (v > 0.52 && z >= -24 && z <= 42) {
    const frostDrift = Math.sin(x * 0.28 + z * 0.22);
    return frostDrift > 0.15 ? WOOL_SNOW(x, y, z) : WOOL_FROST_DUST(x, y, z);
  }
  // Shaggy hanging skirt edge along lower belly
  if (v < -0.58) {
    return ((x + z) & 2) === 0 ? WOOL_FROST_DUST(x, y, z) : WOOL_ESPRESSO(x, y, z);
  }
  // Thick layered woolly brown coat with subtle frost streaks
  const shag = Math.abs((x * 5 + z * 3) % 11);
  if (v > 0.15 && shag === 0) {
    return WOOL_FROST_DUST(x, y, z);
  }
  if (Math.abs(u) > 0.45 && (z % 4 === 0)) {
    return WOOL_CHESTNUT(x, y, z);
  }
  return v > 0.05 ? WOOL_UMBER(x, y, z) : WOOL_ESPRESSO(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Ice Crown Spires, Colossal Tusks, Pillars)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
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

function addIceCrownSpire(point, x0, y0, z0, dx, dy, dz, rBase) {
  fillTaperedTube(point, x0, y0, z0, x0 + dx, y0 + dy, z0 + dz, rBase, 0.75, (x, y, z, t) => {
    if (t > 0.8) return ICE_CORE;
    if (t > 0.5) return ICE_GLINT;
    if (t > 0.2) return ICE_CROWN(x, y, z);
    return ICE_DEEP(x, y, z);
  });
}

function addMammothTusk(point, sx) {
  // Colossal sweeping downward-forward-outward-upward curved mammoth ivory tusk
  const steps = 38;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = sx * (5.5 + 16.5 * Math.sin(t * Math.PI * 0.72));
    const cy = 40.5 - 11.5 * Math.sin(t * Math.PI * 0.65) + 21.0 * Math.pow(t, 2.1);
    const cz = 43.0 + 34.0 * Math.pow(t, 0.85) - 6.0 * Math.pow(t, 2.6);
    const r = 3.1 * (1 - t * 0.72);
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = t > 0.85 ? TUSK_FROST : t > 0.25 ? TUSK_IVORY(px, py, pz) : TUSK_BASE(px, py, pz);
            point(px, py, pz, col);
          }
        }
      }
    }
  }
}

function fillMammothPillarFoot(point, footX, footZ) {
  // Broad circular columnar elephantine pad strictly grounded at y = 0..4
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      if (dx * dx + dz * dz <= 24) {
        for (let y = 0; y <= 4; y += 1) {
          const isFrontNail = y <= 1 && dz >= 3 && (Math.abs(dx) <= 1 || Math.abs(dx) === 3);
          const col = isFrontNail
            ? NAIL_SLATE(footX + dx, y, footZ + dz)
            : y === 4
              ? WOOL_FROST_DUST(footX + dx, y, footZ + dz)
              : y <= 1
                ? SKIN_TRUNK(footX + dx, y, footZ + dz)
                : WOOL_ESPRESSO(footX + dx, y, footZ + dz);
          point(footX + dx, y, footZ + dz, col);
        }
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Icecrown Tundra Mammoth Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 38.0, 35],
    lip: MOUTH_LIP,
    tip: 45,
    skin: shadeIcecrownMammoth,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -6, 1, 0.18, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -6, -1, 0.18, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 22, 1, 0.18, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 22, -1, 0.18, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 31, 1, 0.18, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 31, -1, 0.18, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 35, tip: 44 },
    solve(n, t, clip) {
      const isTrumpet = clip === 'roar' || clip === 'special' || clip === 'attack_stomp';
      const isCharge = clip === 'attack_charge' || clip === 'run';
      const isGraze = clip === 'graze';

      if (n.name === 'trunk_0') {
        n.rotation.x += isTrumpet
          ? -0.68 * (0.5 + 0.5 * Math.sin(t * 4.5))
          : isGraze
            ? 0.35 + 0.08 * Math.sin(t * 2.0)
            : 0.16 * Math.sin(t * 1.9);
      } else if (n.name === 'trunk_1') {
        n.rotation.x += isTrumpet
          ? -0.52 * (0.5 + 0.5 * Math.sin(t * 4.5 - 0.4))
          : 0.18 * Math.sin(t * 1.9 - 0.5);
        n.rotation.y += 0.14 * Math.sin(t * 1.6);
      } else if (n.name === 'trunk_2') {
        n.rotation.x += isTrumpet
          ? -0.45 * (0.5 + 0.5 * Math.sin(t * 4.5 - 0.8))
          : 0.22 * Math.sin(t * 1.9 - 1.0);
      } else if (n.name === 'jaw') {
        n.rotation.x += isTrumpet || clip === 'attack' || clip === 'attack_bite'
          ? 0.36 * (0.5 + 0.5 * Math.sin(t * 5.0))
          : 0.04 * (0.5 + 0.5 * Math.sin(t * 1.4));
      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.y += s * (isTrumpet || isCharge ? 0.35 : 0.12 * Math.sin(t * 2.2));
      } else if (n.name === 'tail') {
        n.rotation.y += 0.22 * Math.sin(t * 2.6);
      }
    },
  });

  const add = sculptor(builder);

  // 1. Pelvis: Sloped Heavy Woolly Hindquarters with Trailing Frost Spines + integrated tufted tail (dc <= 24)
  add('pelvis', 'root', [0, 38, -18], [-17, 15, -40], [17, 61, -3], ({ point, loft }) => {
    loft(BODY_PROFILE, -30, -6, shadeIcecrownMammoth);
    pelvisToTorsoPlug.draw(loft, WOOL_UMBER);
    addIceCrownSpire(point, 0, 52, -14, 0, 7, -3, 2.0);
    // Shaggy tufted mammoth tail integrated into pelvis
    fillTaperedTube(point, 0, 35, -29, 0, 20, -35, 2.1, 1.3, (x, y, z) =>
      WOOL_UMBER(x, y, z),
    );
    fillTaperedTube(point, 0, 20, -35, 0, 16, -37, 2.4, 1.4, (x, y, z) =>
      WOOL_FROST_DUST(x, y, z),
    );
  });

  // 2. Torso: Massive High-Domed Shoulder Hump, Shaggy Skirt & Dorsal Glacier Ridge
  add('torso', 'pelvis', [0, 44, -6], [-20, 22, -10], [20, 76, 26], ({ point, loft }) => {
    loft(BODY_PROFILE, -6, 22, shadeIcecrownMammoth);
    torsoToPelvisPlug.draw(loft, WOOL_UMBER);
    torsoToNeckPlug.draw(loft, WOOL_UMBER);

    // Towering glacier ice ridge plates crowning the mammoth's shoulder hump
    addIceCrownSpire(point, 0, 61, 2, 0, 10, -4, 2.4);
    addIceCrownSpire(point, 0, 64, 13, 0, 12, -4, 2.8);
    for (const sx of [-1, 1]) {
      addIceCrownSpire(point, sx * 7, 60, 12, sx * 5, 8, -3, 2.0);
    }
  });

  // 3. Neck: Massive Shaggy Frost-Mantled Mammoth Neck
  add('neck', 'torso', [0, 48, 22], [-16, 31, 19], [16, 68, 35], ({ loft }) => {
    loft(BODY_PROFILE, 22, 31, shadeIcecrownMammoth);
    neckToTorsoPlug.draw(loft, WOOL_UMBER);
    neckToHeadPlug.draw(loft, WOOL_UMBER);
  });

  // 4. Head: Towering Domed Cranium, Glacier Ice Crown Tiara & Colossal Curved Ivory Tusks
  sculptHeadWithMat(builder, 'head', 'neck', [0, 50, 31], [-26, 26, 28], [26, 80, 76], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 31, 47, mouth.upper);
    // Internal throat bulkhead (z=33..35) & vaulted palate roof strictly inside mammoth skull (z=37..41)
    for (let z = 33; z <= 35; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 36; y <= 40; y += 1) {
          point(x, y, z, z === 35 ? mouth.meta.throat : WOOL_UMBER(x, y, z));
        }
      }
    }
    for (let z = 37; z <= 41; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const roofY = 39 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 35; y < roofY; y += 1) clear(x, y, z);
        point(x, roofY, z, ORAL_PALATE);
      }
    }
    for (let z = 42; z <= 44; z += 1) {
      clear(0, 38, z);
    }
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, WOOL_UMBER);

    // Iconic Glacier Ice Crystal Crown encircling the domed mammoth forehead!
    addIceCrownSpire(point, 0, 63, 36, 0, 15, 2, 3.0);
    for (const sx of [-1, 1]) {
      addIceCrownSpire(point, sx * 6, 61, 37, sx * 5, 13, 2, 2.4);
      addIceCrownSpire(point, sx * 10, 57, 36, sx * 7, 9, 0, 2.0);

      // Option B micro-recessed living eyes: clear outer eye cells first, dark backing, brow ridge, 2x2 cornea + 2x2 eyelid shutter
      for (let ey = 48; ey <= 51; ey++) {
        for (let ez = 40; ez <= 43; ez++) {
          clear(sx * 11, ey, ez);
          clear(sx * 10, ey, ez);
          point(sx * 8, ey, ez, 0x161214);
        }
      }
      for (let ez = 40; ez <= 43; ez++) {
        point(sx * 10, 52, ez, WOOL_UMBER(sx * 10, 52, ez));
        point(sx * 9, 52, ez, WOOL_UMBER(sx * 9, 52, ez));
        point(sx * 10, 50, ez, 0x3b2d26, 'eyelid_skin');
        point(sx * 10, 51, ez, 0x3b2d26, 'eyelid_skin');
        point(sx * 9, 50, ez, 0x3b2d26, 'eyelid_skin');
        point(sx * 9, 51, ez, 0x3b2d26, 'eyelid_skin');
      }
      for (let ey = 48; ey <= 49; ey++) {
        for (let ez = 40; ez <= 42; ez++) {
          const isPupil = ey === 49 && ez === 42;
          const isGlint = ey === 49 && ez === 41;
          const col = isPupil ? EYE_PUPIL : isGlint ? 0xe0fbff : EYE_ICE;
          point(sx * 9, ey, ez, col, 'eye_cornea');
        }
      }

      // Colossal sweeping upward-curved ivory mammoth tusks
      addMammothTusk(point, sx);
    }
  });

  // 5. Jaw: Heavy Articulated Lower Mammoth Mandible + internal tongue trough
  sculptHeadWithMat(builder, 'jaw', 'head', [0, 38, 35], [-8, 31, 34], [8, 40, 46], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 35, 45, mouth.lower);
    // Contoured internal tongue trough strictly inside mammoth lower jaw (z=37..41, x=-2..2)
    for (let z = 37; z <= 41; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const floorY = 38 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 40; y += 1) clear(x, y, z);
        point(x, floorY, z, ORAL_TONGUE);
        for (let y = 32; y < floorY; y += 1) point(x, y, z, WOOL_UMBER(x, y, z));
      }
    }
    mouth.dentition({ point }, false);
  });

  // 6. Multi-Segment Flexible Prehensile Mammoth Trunk (`trunk_0 -> trunk_1 -> trunk_2`)
  add('trunk_0', 'head', [0, 45, 45], [-6, 27, 42], [6, 51, 56], ({ point }) => {
    fillTaperedTube(point, 0, 45, 45, 0, 31, 51, 4.6, 3.5, (x, y, z) =>
      y % 4 === 0 ? WOOL_ESPRESSO(x, y, z) : WOOL_UMBER(x, y, z),
    );
  });

  add('trunk_1', 'trunk_0', [0, 31, 51], [-5, 14, 47], [5, 34, 57], ({ point }) => {
    fillTaperedTube(point, 0, 31, 51, 0, 17, 52, 3.5, 2.7, (x, y, z) =>
      y % 4 === 0 ? SKIN_TRUNK(x, y, z) : WOOL_UMBER(x, y, z),
    );
  });

  add('trunk_2', 'trunk_1', [0, 17, 52], [-4, 6, 48], [4, 20, 62], ({ point }) => {
    // Curled prehensile trunk tip sweeping forward and slightly upward
    fillTaperedTube(point, 0, 17, 52, 0, 9, 55, 2.7, 2.0, (x, y, z) =>
      SKIN_TRUNK(x, y, z),
    );
    fillTaperedTube(point, 0, 9, 55, 0, 11, 60, 2.0, 1.3, (x, y, z) =>
      WOOL_FROST_DUST(x, y, z),
    );
  });

  // 7. Broad Frost-Trimmed Woolly Mammoth Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 12;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 50, 34],
      [Math.min(ex, ex + sx * 9) - 2, 36, 26],
      [Math.max(ex, ex + sx * 9) + 2, 56, 37],
      ({ point }) => {
        for (let dy = -12; dy <= 4; dy += 1) {
          for (let dx = 0; dx <= 8; dx += 1) {
            if ((dx * dx) / 64 + ((dy + 4) * (dy + 4)) / 68 <= 1.0) {
              const px = ex + sx * dx;
              const py = 50 + dy;
              const pz = Math.round(34 - dx * 0.65);
              const col = dx >= 6 ? WOOL_FROST_DUST(px, py, pz) : WOOL_UMBER(px, py, pz);
              point(px, py, pz, col);
              point(px, py, pz - 1, WOOL_ESPRESSO(px, py, pz - 1));
            }
          }
        }
      },
    );
  }

  // (Tail voxels integrated into pelvis above to stay within creature draw-call budget <= 24)

  // 9. Four Massive Columnar Pillar Limbs (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', hipX: -11, hipY: 36, hipZ: 14, kneeX: -11, kneeY: 18, kneeZ: 14, footX: -11, footZ: 14 },
    { key: 'FR', parent: 'torso', hipX: 11, hipY: 36, hipZ: 14, kneeX: 11, kneeY: 18, kneeZ: 14, footX: 11, footZ: 14 },
    { key: 'BL', parent: 'pelvis', hipX: -10, hipY: 33, hipZ: -18, kneeX: -10, kneeY: 17, kneeZ: -19, footX: -10, footZ: -18 },
    { key: 'BR', parent: 'pelvis', hipX: 10, hipY: 33, hipZ: -18, kneeX: 10, kneeY: 17, kneeZ: -19, footX: 10, footZ: -18 },
  ];

  for (const l of legDefs) {
    // 9a. Massive woolly upper pillar leg
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [l.hipX - 7, l.kneeY - 3, Math.min(l.hipZ, l.kneeZ) - 7],
      [l.hipX + 7, l.hipY + 6, Math.max(l.hipZ, l.kneeZ) + 7],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 6.0, 5.0, (x, y, z) =>
          y > l.kneeY + 8 ? WOOL_UMBER(x, y, z) : WOOL_ESPRESSO(x, y, z),
        );
      },
    );

    // 9b. Heavy columnar lower pillar leg
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [l.kneeX - 6, 3, Math.min(l.kneeZ, l.footZ) - 6],
      [l.kneeX + 6, l.kneeY + 3, Math.max(l.kneeZ, l.footZ) + 6],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 4, l.footZ, 4.9, 4.5, (x, y, z) =>
          y < 8 ? WOOL_FROST_DUST(x, y, z) : WOOL_ESPRESSO(x, y, z),
        );
      },
    );

    // 9c. Broad columnar mammoth foot strictly grounded at y = 0
    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 4, l.footZ],
      [l.footX - 6, 0, l.footZ - 6],
      [l.footX + 6, 5, l.footZ + 6],
      ({ point }) => {
        fillMammothPillarFoot(point, l.footX, l.footZ);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 1.56,
  height: 2.52,
  depth: 3.68,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.48, y: 2.42, z: 3.55 }),
    offset: Object.freeze({ x: 0, y: 1.21, z: 0.45 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 125000,
  maxTriangles: 88000,
  maxDrawCalls: 28,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.85, 2.15, 3.1]),
  targetOffset: Object.freeze([0, 1.25, 0.35]),
  fov: 36,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'tundra_permafrost_colossus',
  polityId: 'neutral_frost_peaks',
  sizeTier: 'colossal_megafauna',
  bodySizeM: 3.6,
  rigCategory: 'colossus',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  sculptMode: 'icecrown_mammoth',
});

function _w8aOrig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w8aOrig_createInstance(config = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    packId: PACK_ID,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    category: ASSET_ENTRY.category,
    subCategory: ASSET_ENTRY.subCategory,
    bounds: DEFAULT_BOUNDS,
    colliders: COLLIDERS,
    config,
    buildRigFn() {
      return build({
        lodLevel: 0,
        eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '冰冠猛犸兽',
  nameEn: 'Icecrown Tundra Mammoth',
  lore: '巡行极北永冻冰原的巨型长毛猛犸，踏步扬起雪幕前兆，头顶凝结冰晶王冠，钝器重击上颌可折断冻长牙。',
  category: 'creature',
  subCategory: 'apex_mammoth',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'apex',
    'tundra_permafrost',
    'icecrown_mammoth',
    'mammoth',
    'quadruped',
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
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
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
