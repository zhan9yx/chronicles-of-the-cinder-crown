/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_verdigris_ironeater_golem.js
 * Session 5 Phase 2 - Wave P2F51 Seat neon03:
 * `c9_dws_mon_verdigris_ironeater_golem` (packId: `pack_c9_deepwell_secret_floors_and_bosses`)
 * 铜锈吃铁石魔 / Verdigris Iron-Devouring Lodestone Golem.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Ancient mine-shaft magnetic mineral construct lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` in the official
 *   `MPAL_RUST_GOLEM` palette: dark mine-rock body, rusted riveted scrap-iron
 *   plates, oxidized verdigris patina crust, and an exposed glowing cyan-blue
 *   lodestone magnetic core pulsing inside the chest cavity.
 * - Iron-grinder jawed golem head carved via `oralSculpt` (`oral: mouth.meta`),
 *   luminous lodestone visor eyes, riveted scrap-copper pauldrons, and massive
 *   crushing forearms (`arm_{L,R}_upper -> arm_{L,R}_lower -> fist_{L,R}`)
 *   wrapped in magnetic coils and verdigris armor plates.
 * - Heavy stone-pillar bipedal legs (`leg_{L,R}_{upper,lower}` + `foot_{L,R}`)
 *   strictly grounded at `y = 0` (`groundOffsetY = 0`) with `motionFit` (`humanoid`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
        -0.168,
        0.056,
        0.308
      ],
      "max": [
        -0.056,
        0.112,
        0.336
      ]
    },
    "center": [
      -0.112,
      0.084,
      0.322
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.028,
    "pupilShape": "GlowingCore",
    "irisHex": "#38bdf8",
    "eyelidHex": "#2f5a52",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.084,
        0.056,
        0.308
      ],
      "max": [
        0.196,
        0.112,
        0.336
      ]
    },
    "center": [
      0.14,
      0.084,
      0.322
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.028,
    "pupilShape": "GlowingCore",
    "irisHex": "#38bdf8",
    "eyelidHex": "#2f5a52",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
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


export const ASSET_ID = 'c9_dws_mon_verdigris_ironeater_golem';
export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
const VOXEL_SIZE = 0.028; // 28mm per voxel (~1.95m tall, ~1.85m wide)

/* ============================================================================
 * 1. Official MPAL_RUST_GOLEM Palette (Mine-Rock, Rust Iron, Verdigris & Core)
 * ========================================================================== */

const ROCK_DARK = paint('ashlar', 0x2b2826);
const ROCK_MID = paint('ashlar', 0x3d3936);
const ROCK_LIGHT = paint('ashlar', 0x524c48);

const RUST_DEEP = paint('metal', 0x6b513e);
const RUST_MID = paint('metal', 0x87654c);
const RUST_BRIGHT = paint('metal', 0xa37b5c);

const VERDIGRIS_DEEP = paint('metal', 0x366e5e);
const VERDIGRIS_MID = paint('metal', 0x4b947f);
const VERDIGRIS_LIGHT = paint('metal', 0x6bc4ab);

const CORE_BLUE = 0x52b8ff;
const CORE_WHITE = 0xb8ecff;

const ORAL_GUM = 0x3d3936;
const ORAL_PALATE = 0x2b2826;
const ORAL_TONGUE = 0x52b8ff;

/* ============================================================================
 * 2. Lodestone Construct Motion Profile, Humanoid Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: false,
  nightGlow: 0.85,
  moodTint: Object.freeze([0.24, 0.88, 1.0]),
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
  { side: 'L', bone: 'head', bounds: { min: [-0.168, 0.056, 0.308], max: [-0.056, 0.112, 0.336] }, center: [-0.112, 0.084, 0.322], facing: [0, 0, 1], voxelSize: 0.028, pupilShape: 'GlowingCore', irisHex: '#38bdf8', eyelidHex: '#2f5a52', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.084, 0.056, 0.308], max: [0.196, 0.112, 0.336] }, center: [0.14, 0.084, 0.322], facing: [0, 0, 1], voxelSize: 0.028, pupilShape: 'GlowingCore', irisHex: '#38bdf8', eyelidHex: '#2f5a52', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'colossal_boss',
  idle: 'guard',
  strideHz: 0.96,
  sway: 0.042,
  stanceRoll: 0.026,
  bob: 0.016,
  headBob: 0.024,
  jawOpen: 0.46,
  breathHz: 0.34,
  breath: 0.01,
  windup: 0.52,
  strike: 0.2,
  recovery: 0.56,
  anatomicalPreset: 'humanoid',
  attackStyle: 'club_overhead',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep']),
  eyeProfile: EYE_PROFILE,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'attack_charge',
  'attack_bite',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Heavy stone-slab golem feet pivot at y = 4 voxels, soles strictly at y = 0 (-4 * 0.028 = -0.112m)
const SOLE_Y_M = Number((-4 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2.5 * VOXEL_SIZE).toFixed(5));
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
      at: Object.freeze([
        0,
        Number((-2 * VOXEL_SIZE).toFixed(5)),
        Number((10 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'lodestone_core',
      bone: 'torso',
      at: Object.freeze([
        0,
        Number((8 * VOXEL_SIZE).toFixed(5)),
        Number((14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'crusher_fist_l',
      bone: 'fist_L',
      at: Object.freeze([
        0,
        Number((-5 * VOXEL_SIZE).toFixed(5)),
        Number((2 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'crusher_fist_r',
      bone: 'fist_R',
      at: Object.freeze([
        0,
        Number((-5 * VOXEL_SIZE).toFixed(5)),
        Number((2 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Heavy Mineral-Construct Axial Profile (Pelvis -> Broad Chest -> Visor Head)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-14, 26.0, 10.6, 8.2],
  [-6, 33.4, 13.6, 10.4],
  [2, 42.6, 16.8, 12.6],
  [10, 50.6, 16.2, 11.8],
  [16, 56.8, 10.8, 8.8],
  [22, 60.4, 8.6, 8.2],
  [28, 59.6, 7.6, 7.4],
  [33, 58.6, 5.8, 5.6],
]);

const MOUTH_LIP = (z) => 56.8 - Math.max(0, (z - 24) * 0.06);

function shadeRustGolem(x, y, z, v, u) {
  // Glowing exposed magnetic lodestone core inside the front chest cavity
  if (z >= 4 && z <= 14 && v < -0.15 && Math.abs(u) < 0.36) {
    const coreDist = Math.hypot(x * 0.85, (y - 43) * 0.9);
    if (coreDist < 2.6) return CORE_WHITE;
    if (coreDist < 4.6) return CORE_BLUE;
    return RUST_DEEP(x, y, z);
  }
  // Oxidized verdigris patina crust blooming over upper shoulders, spine, and crevices
  const patina = Math.sin(x * 0.28 + z * 0.22) * Math.cos(y * 0.24 - x * 0.16);
  if (patina > 0.42 || (v > 0.62 && (Math.abs(x) + z) % 3 === 0)) {
    return patina > 0.68 ? VERDIGRIS_LIGHT(x, y, z) : patina > 0.52 ? VERDIGRIS_MID(x, y, z) : VERDIGRIS_DEEP(x, y, z);
  }
  // Riveted scrap-iron armor panels fused onto rock body
  const plateBand = Math.abs((Math.round(y) + Math.round(z)) % 9) < 3;
  if (plateBand && Math.abs(u) > 0.35) {
    if ((Math.round(x) % 4 === 0) && (Math.round(y) % 4 === 0)) {
      return RUST_BRIGHT(x, y, z);
    }
    return v > 0.1 ? RUST_MID(x, y, z) : RUST_DEEP(x, y, z);
  }
  // Ancient dark mine-stone core
  return v > 0.35 ? ROCK_LIGHT(x, y, z) : v < -0.35 ? ROCK_DARK(x, y, z) : ROCK_MID(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Riveted Scrap Plates, Crusher Fists, Feet)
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

function addRivetedScrapPlate(point, cx, cy, cz, rx, ry, rz) {
  for (let dy = -ry; dy <= ry; dy += 1) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        // Beveled boxy riveted metal slab
        const edgeCount = (Math.abs(dx) === rx ? 1 : 0) + (Math.abs(dy) === ry ? 1 : 0) + (Math.abs(dz) === rz ? 1 : 0);
        if (edgeCount >= 3) continue;
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        const pz = Math.round(cz + dz);
        let col;
        if (Math.abs(dx) === rx - 1 && Math.abs(dy) === ry - 1) {
          col = RUST_BRIGHT(px, py, pz); // Corner rivets
        } else if (dy >= ry - 1 && (px + pz) % 3 === 0) {
          col = VERDIGRIS_MID(px, py, pz);
        } else if (edgeCount === 2) {
          col = VERDIGRIS_DEEP(px, py, pz);
        } else {
          col = (py % 3 === 0) ? RUST_MID(px, py, pz) : RUST_DEEP(px, py, pz);
        }
        point(px, py, pz, col);
      }
    }
  }
}

function fillMagneticCrusherFist(point, fx, fy, fz, sx) {
  // Massive blocky scrap-iron & verdigris crusher fist with magnetic blue energy bands
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 6; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const corner = (Math.abs(dx) === 5 ? 1 : 0) + (Math.abs(dy) === 5 ? 1 : 0) + (Math.abs(dz) >= 5 ? 1 : 0);
        if (corner >= 3) continue;
        const px = Math.round(fx + dx);
        const py = Math.round(fy + dy);
        const pz = Math.round(fz + dz);
        let col;
        if (dy === 0 && (Math.abs(dx) === 5 || Math.abs(dz) >= 5)) {
          col = (px + pz) % 2 === 0 ? CORE_WHITE : CORE_BLUE;
        } else if ((dx + dy + dz) % 5 === 0) {
          col = VERDIGRIS_LIGHT(px, py, pz);
        } else if (Math.abs(dx) === 5 || Math.abs(dy) === 5) {
          col = RUST_MID(px, py, pz);
        } else {
          col = ROCK_DARK(px, py, pz);
        }
        point(px, py, pz, col);
      }
    }
  }
  // Magnetically-welded iron-spike knuckles on outer/front face
  for (const kz of [-3, 0, 3]) {
    fillTaperedTube(
      point,
      fx + sx * 4,
      fy + 1,
      fz + kz,
      fx + sx * 8,
      fy + 2,
      fz + kz + 2,
      1.4,
      0.6,
      (x, y, z, t) => (t > 0.65 ? CORE_BLUE : t > 0.3 ? VERDIGRIS_MID(x, y, z) : RUST_BRIGHT(x, y, z)),
    );
  }
}

function fillStoneSlabFoot(point, footX, footZ) {
  // Heavy stone-and-scrap-iron pillar foot strictly grounded at y = 0..4
  for (let y = 0; y <= 4; y += 1) {
    const rx = y <= 1 ? 5 : 4;
    const rz = y <= 1 ? 6 : 5;
    for (let dz = -4; dz <= 6; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.abs(dx) > rx || Math.abs(dz - 1) > rz) continue;
        if (Math.abs(dx) === rx && Math.abs(dz - 1) === rz) continue;
        const px = footX + dx;
        const pz = footZ + dz;
        let col;
        if (y === 0) {
          col = ROCK_DARK(px, y, pz);
        } else if (y === 1 && (px + pz) % 4 === 0) {
          col = VERDIGRIS_DEEP(px, y, pz);
        } else if (y === 3 && Math.abs(dx) === rx) {
          col = RUST_MID(px, y, pz);
        } else {
          col = ROCK_MID(px, y, pz);
        }
        point(px, y, pz, col);
      }
    }
  }
  // Riveted iron toe bumpers resting cleanly on y = 0..1
  for (const ox of [-3, 0, 3]) {
    point(footX + ox, 0, footZ + 7, RUST_DEEP(footX + ox, 0, footZ + 7));
    point(footX + ox, 1, footZ + 7, VERDIGRIS_LIGHT(footX + ox, 1, footZ + 7));
  }
}

/* ============================================================================
 * 5. Articulated V3.2 Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 57.0, 22],
    lip: MOUTH_LIP,
    tip: 33,
    skin: shadeRustGolem,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -4, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -4, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 14, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 14, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 20, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 20, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'biped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isRoar = clip === 'roar' || clip === 'special';
      const isSlam = clip === 'attack_stomp' || clip === 'special';
      const isSwipeL = clip === 'attack_claw_l';
      const isSwipeR = clip === 'attack_claw_r';
      const isBite = clip === 'attack_bite';

      if (n.name === 'jaw') {
        n.rotation.x += isRoar || isBite
          ? 0.5 * (0.5 + 0.5 * Math.sin(t * 5.2))
          : 0.04 * (0.5 + 0.5 * Math.sin(t * 1.4));
      } else if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
        const isL = n.name.includes('_L_');
        const phase = isL ? 0 : Math.PI;
        if (isSlam) {
          n.rotation.x -= 0.92 * Math.sin(t * 4.6);
        } else if (isRoar) {
          n.rotation.z += (isL ? 0.34 : -0.34);
          n.rotation.x -= 0.48 + 0.16 * Math.sin(t * 5.0);
        } else if ((isL && isSwipeL) || (!isL && isSwipeR)) {
          n.rotation.x -= 0.82 * Math.sin(t * 5.8);
          n.rotation.y += (isL ? -0.36 : 0.36) * Math.sin(t * 5.8);
        } else {
          n.rotation.x += 0.07 * Math.sin(t * 1.8 + phase);
        }
      } else if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') {
        n.rotation.x -= isSlam || isRoar ? 0.36 : 0.12;
      } else if (n.name === 'fist_L' || n.name === 'fist_R') {
        n.rotation.x += isSlam ? 0.24 * Math.sin(t * 4.6) : 0.04 * Math.sin(t * 2.0);
      }
    },
  });

  _i6w12WrapRigMaterials(builder, 'forged_metal', (() => {
  const _palEntries = [
      [0x2b2826, 'ashlar'], [0x3d3936, 'ashlar'], [0x524c48, 'ashlar'],
      [0x6b513e, 'forged_metal'], [0x87654c, 'forged_metal'], [0xa37b5c, 'forged_metal'],
      [0x366e5e, 'brass'], [0x4b947f, 'brass'], [0x6bc4ab, 'brass'],
      [0x52b8ff, 'emissive_rune'], [0xb8ecff, 'emissive_rune'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const add = sculptor(builder);

  // 1. Heavy Stone & Scrap-Iron Pelvis (`pelvis`, z = -14..-4)
  add('pelvis', 'root', [0, 27, -9], [-14, 17, -17], [14, 38, 0], ({ point, loft }) => {
    loft(BODY_PROFILE, -14, -4, shadeRustGolem);
    pelvisToTorsoPlug.draw(loft, ROCK_MID);
    // Riveted iron waist-belt plates
    addRivetedScrapPlate(point, 0, 29, -12, 6, 3, 2);
  });

  // 2. Massive Barrel Torso with Exposed Glowing Lodestone Core & Scrap Pauldrons (`torso`, z = -4..14)
  add('torso', 'pelvis', [0, 35, -4], [-25, 25, -9], [25, 68, 22], ({ point, loft }) => {
    loft(BODY_PROFILE, -4, 14, shadeRustGolem);
    torsoToPelvisPlug.draw(loft, ROCK_MID);
    torsoToNeckPlug.draw(loft, ROCK_MID);

    // Protruding crystalline glowing lodestone magnetic core inside chest cavity
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.2) {
          const pz = Math.round(16 + (4.2 - d) * 0.7);
          const col = d < 2.1 ? CORE_WHITE : CORE_BLUE;
          point(dx, 44 + dy, pz, col);
          point(dx, 44 + dy, pz - 1, col);
        }
      }
    }

    // Iron-rib framing bars clamping the exposed lodestone core
    for (const sx of [-1, 1]) {
      fillTaperedTube(point, sx * 7, 48, 14, sx * 4, 44, 18, 1.3, 0.9, (x, y, z) => RUST_MID(x, y, z));
      fillTaperedTube(point, sx * 7, 40, 14, sx * 4, 44, 18, 1.3, 0.9, (x, y, z) => VERDIGRIS_MID(x, y, z));

      // Heavy riveted scrap-copper & verdigris shoulder pauldrons + magnetically trapped ore shards
      addRivetedScrapPlate(point, sx * 15, 53, 5, 5, 5, 6);
      fillTaperedTube(point, sx * 14, 57, 4, sx * 20, 65, 0, 2.2, 0.8, (x, y, z, t) =>
        t > 0.65 ? CORE_BLUE : t > 0.35 ? VERDIGRIS_LIGHT(x, y, z) : RUST_BRIGHT(x, y, z),
      );
    }

    // Dorsal magnetic lodestone ridge crystal erupting from upper back
    fillTaperedTube(point, 0, 56, 2, 0, 66, -4, 2.8, 0.9, (x, y, z, t) =>
      t > 0.55 ? CORE_WHITE : t > 0.25 ? CORE_BLUE : VERDIGRIS_DEEP(x, y, z),
    );
  });

  // 3. Thick Armored Stone Neck Collar (`neck`, z = 14..20)
  add('neck', 'torso', [0, 54, 14], [-13, 46, 10], [13, 66, 23], ({ point, loft }) => {
    loft(BODY_PROFILE, 14, 20, shadeRustGolem);
    neckToTorsoPlug.draw(loft, ROCK_MID);
    neckToHeadPlug.draw(loft, ROCK_DARK);
    addRivetedScrapPlate(point, 0, 62, 16, 5, 2, 3);
  });

  // 4. Iron-Grinder Golem Head with Visor Slit & Glowing Lodestone Eyes (`head`, z = 20..33)
  sculptHeadWithMat(builder, 'head', 'neck', [0, 59, 20], [-11, 51, 17], [11, 70, 36], ({ point, clear, loft }) => {
    const isOralGolem = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    loft(BODY_PROFILE, 20, 33, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(MOUTH_LIP(z));
      if (z >= 29 && z <= 30 && Math.abs(x) <= 2 && Math.abs(u) < 0.60) {
        if (Math.abs(x) <= 1) {
          if (y < lipZ + 3) return null;
          if (y === lipZ + 3) return ORAL_PALATE;
        } else {
          if (y < lipZ) return null;
          if (y === lipZ) return shadeRustGolem(x, y, z, v, u);
        }
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralGolem(c) && (Math.abs(u) >= 0.50 || z >= 31)) return shadeRustGolem(x, y, z, v, u);
      return c;
    });
    // Internal throat bulkhead strictly inside the stone skull behind the oral cavity
    for (let z = 24; z <= 26; z++) {
      for (let y = 54; y <= 58; y++) {
        for (let x = -2; x <= 2; x++) {
          point(x, y, z, mouth.meta.throat);
        }
      }
    }
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, ROCK_DARK);

    // Riveted verdigris helmet brow plate
    addRivetedScrapPlate(point, 0, 66, 26, 6, 2, 5);
    for (const sx of [-1, 1]) {
      // Option B micro-recessed glowing cyan-blue lodestone ocular visor slits
      for (let ex = 3; ex <= 6; ex++) {
        for (let ey = 61; ey <= 64; ey++) {
          clear(sx * ex, ey, 33);
          clear(sx * ex, ey, 32);
          point(sx * ex, ey, 30, 0x0b1620);
        }
      }
      for (let ex = 3; ex <= 6; ex++) {
        point(sx * ex, 65, 32, ROCK_DARK(sx * ex, 65, 32));
        point(sx * ex, 65, 31, ROCK_DARK(sx * ex, 65, 31));
        point(sx * ex, 63, 32, 0x2f5a52, 'eyelid_skin');
        point(sx * ex, 64, 32, 0x2f5a52, 'eyelid_skin');
        point(sx * ex, 63, 31, 0x2f5a52, 'eyelid_skin');
        point(sx * ex, 64, 31, 0x2f5a52, 'eyelid_skin');
      }
      for (let ex = 3; ex <= 6; ex++) {
        for (let ey = 61; ey <= 62; ey++) {
          const isCore = (ex === 4 || ex === 5) && ey === 62;
          point(sx * ex, ey, 31, isCore ? CORE_WHITE : CORE_BLUE, 'eye_luminous');
        }
      }
      // Square iron crusher teeth along upper jaw
      point(sx * 3, 56, 32, RUST_BRIGHT(sx * 3, 56, 32));
      point(sx * 3, 55, 32, RUST_BRIGHT(sx * 3, 55, 32));
    }
  });

  // 5. Heavy Iron-Crusher Lower Jaw (`jaw`)
  add('jaw', 'head', [0, 56, 22], [-7, 50, 21], [7, 58, 34], ({ point, rod, loft }) => {
    const isOralGolemJaw = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    loft(BODY_PROFILE, 22, 32, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(MOUTH_LIP(z));
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 31)) return shadeRustGolem(x, y, z, v, u);
      if (z >= 29 && z <= 30 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return ORAL_TONGUE;
          return shadeRustGolem(x, y, z, v, u);
        }
        return shadeRustGolem(x, y, z, v, u);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralGolemJaw(c) && (Math.abs(u) >= 0.50 || z >= 31)) return shadeRustGolem(x, y, z, v, u);
      return c;
    });
    for (let z = 29; z <= 30; z++) {
      const lipZ = Math.round(MOUTH_LIP(z));
      for (let x = -1; x <= 1; x++) {
        point(x, lipZ - 3, z, ORAL_TONGUE);
        point(x, lipZ - 4, z, ROCK_DARK(x, lipZ - 4, z));
      }
      for (const s of [-2, 2]) {
        point(s, lipZ - 1, z, ROCK_DARK(s, lipZ - 1, z));
      }
    }
    mouth.dentition({ point }, false);
    for (const sx of [-1, 1]) {
      point(sx * 2, 56, 32, RUST_BRIGHT(sx * 2, 56, 32));
      point(sx * 2, 57, 32, VERDIGRIS_LIGHT(sx * 2, 57, 32));
    }
  });

  // 6. Massive Crushing Scrap-Iron & Verdigris Arms (`arm_{L,R}_upper/lower`, `fist_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 17;
    const shY = 50;
    const shZ = 5;
    const elX = sx * 23;
    const elY = 32;
    const elZ = 7;
    const wrX = sx * 24;
    const wrY = 15;
    const wrZ = 13;
    const fiX = sx * 24;
    const fiY = 9;
    const fiZ = 15;

    add(
      `arm_${sideName}_upper`,
      'torso',
      [shX, shY, shZ],
      [Math.min(shX, elX) - 7, elY - 5, Math.min(shZ, elZ) - 6],
      [Math.max(shX, elX) + 7, shY + 6, Math.max(shZ, elZ) + 6],
      ({ point }) => {
        fillTaperedTube(point, shX, shY, shZ, elX, elY, elZ, 5.2, 4.4, (x, y, z) =>
          ((x + y) % 5 === 0) ? VERDIGRIS_MID(x, y, z) : ROCK_MID(x, y, z),
        );
        addRivetedScrapPlate(point, elX + sx * 2, (shY + elY) * 0.5, (shZ + elZ) * 0.5, 3, 5, 4);
      },
    );

    add(
      `arm_${sideName}_lower`,
      `arm_${sideName}_upper`,
      [elX, elY, elZ],
      [Math.min(elX, wrX) - 7, wrY - 5, Math.min(elZ, wrZ) - 7],
      [Math.max(elX, wrX) + 7, elY + 5, Math.max(elZ, wrZ) + 7],
      ({ point }) => {
        fillTaperedTube(point, elX, elY, elZ, wrX, wrY, wrZ, 4.8, 5.4, (x, y, z) => {
          if (Math.abs(y - 22) <= 1) return CORE_BLUE; // Magnetic wrist coil ring
          if ((x + z) % 4 === 0) return VERDIGRIS_LIGHT(x, y, z);
          return (y % 3 === 0) ? RUST_MID(x, y, z) : ROCK_DARK(x, y, z);
        });
        addRivetedScrapPlate(point, wrX + sx * 3, (elY + wrY) * 0.5, (elZ + wrZ) * 0.5, 3, 5, 4);
      },
    );

    add(
      `fist_${sideName}`,
      `arm_${sideName}_lower`,
      [wrX, wrY, wrZ],
      [fiX - 10, 3, fiZ - 8],
      [fiX + 10, wrY + 4, fiZ + 10],
      ({ point }) => {
        fillMagneticCrusherFist(point, fiX, fiY, fiZ, sx);
      },
    );
  }

  // 7. Heavy Stone-Pillar Bipedal Legs (Grounded strictly at y = 0)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const hipX = sx * 9;
    const hipY = 26;
    const hipZ = -8;
    const kneeX = sx * 10;
    const kneeY = 14;
    const kneeZ = -6;
    const footX = sx * 10;
    const footZ = -8;

    add(
      `leg_${sideName}_upper`,
      'pelvis',
      [hipX, hipY, hipZ],
      [Math.min(hipX, kneeX) - 6, kneeY - 4, Math.min(hipZ, kneeZ) - 6],
      [Math.max(hipX, kneeX) + 6, hipY + 5, Math.max(hipZ, kneeZ) + 6],
      ({ point }) => {
        fillTaperedTube(point, hipX, hipY, hipZ, kneeX, kneeY, kneeZ, 4.8, 4.2, (x, y, z) =>
          (y % 4 === 0) ? VERDIGRIS_DEEP(x, y, z) : ROCK_MID(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [kneeX, kneeY, kneeZ],
      [Math.min(kneeX, footX) - 5, 3, Math.min(kneeZ, footZ) - 5],
      [Math.max(kneeX, footX) + 5, kneeY + 4, Math.max(kneeZ, footZ) + 6],
      ({ point }) => {
        fillTaperedTube(point, kneeX, kneeY, kneeZ, footX, 4, footZ, 4.2, 3.8, (x, y, z) =>
          z > footZ + 1 ? RUST_DEEP(x, y, z) : ROCK_DARK(x, y, z),
        );
        addRivetedScrapPlate(point, kneeX, kneeY, kneeZ + 3, 3, 3, 2);
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [footX, 4, footZ],
      [footX - 6, 0, footZ - 6],
      [footX + 6, 5, footZ + 8],
      ({ point }) => {
        fillStoneSlabFoot(point, footX, footZ);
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
  width: 1.9,
  height: 1.96,
  depth: 1.55,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.8, y: 1.92, z: 1.45 }),
    offset: Object.freeze({ x: 0, y: 0.96, z: 0.1 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 135000,
  maxTriangles: 95000,
  maxDrawCalls: 24,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.35, 1.7, 2.5]),
  targetOffset: Object.freeze([0, 0.95, 0.08]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'deepwell_magnetic_construct',
  polityId: 'neutral_clockwork_relic_expedition',
  pairedRelicId: 'c9_dws_rel_ironeater_lodestone_core',
  secretFloorRange: Object.freeze([42, 68]),
  sizeTier: 'large_beast',
  bodySizeM: 1.95,
  rigCategory: 'mineral_construct',
  habitatMedium: 'terrestrial_cavern',
  dietType: 'lithovore',
  magicStoneTier: 'C',
  sculptMode: 'lodestone_golem',
});

function _w8aOrig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w8aOrig_createInstance(config = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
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
  name: '铜锈吃铁石魔',
  nameEn: 'Verdigris Iron-Devouring Lodestone Golem',
  lore: '古矿坑自然磁脉吸附废铜烂铁聚合成的覆绿锈岩偶，胸腔裸露强磁矿核，近身会吸滞铁制刀剑盾牌。',
  category: 'creature',
  subCategory: 'deepwell_secret_golem',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'labyrinth_structures',
    'c9_secret_monster',
    'lodestone_golem',
    'magnetic_disarm',
    'mineral_construct',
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
