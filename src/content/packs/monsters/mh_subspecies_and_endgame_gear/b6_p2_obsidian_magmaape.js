/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_obsidian_magmaape.js
 * Session 5 Phase 2 - Wave P2F46 Seat neon03:
 * `c8_end_obsidian_magmaape` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 黑曜熔拳猿 / Obsidian Magma-Fist Ape (SS-Tier Endgame Subspecies).
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Volcanic caldera apex gorilla subspecies lofted continuously via `axialProfile`
 *   + `sculptor` + `loftSocketPlug` with broad hunched charcoal-furred barrel chest,
 *   crimson-red muscular pectoral hide, cooled obsidian dorsal hump plates, and
 *   blazing magma shoulder plumes.
 * - Colossal articulated arms (`arm_{L,R}_upper -> arm_{L,R}_lower -> fist_{L,R}`)
 *   heavily sheathed in jagged cooled obsidian gauntlets cracked with incandescent
 *   crimson-orange magma seams and glowing knuckle spikes.
 * - Roaring fanged volcanic ape skull carved via `oralSculpt` (`oral: mouth.meta`),
 *   heavy obsidian brow crest, glowing gold eyes, alert ears (`ear_L`, `ear_R`),
 *   and sturdy grounded bipedal legs (`leg_{L,R}_{upper,lower}` + `foot_{L,R}`)
 *   strictly grounded at `y = 0` (`groundOffsetY = 0`) with `motionFit` (`humanoid`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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
      eyeGlowHex: "#ffa62b",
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
        -0.196,
        0,
        0.252
      ],
      "max": [
        -0.112,
        0.056,
        0.308
      ]
    },
    "center": [
      -0.154,
      0.028,
      0.28
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.028,
    "pupilShape": "Round",
    "irisHex": "#facc15",
    "eyelidHex": "#292524",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.14,
        0,
        0.252
      ],
      "max": [
        0.224,
        0.056,
        0.308
      ]
    },
    "center": [
      0.182,
      0.028,
      0.28
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.028,
    "pupilShape": "Round",
    "irisHex": "#facc15",
    "eyelidHex": "#292524",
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


export const ASSET_ID = 'c8_end_obsidian_magmaape';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
const VOXEL_SIZE = 0.028; // 28mm per voxel (SS-tier colossal volcanic ape ~1.8m tall, ~1.9m wide)

/* ============================================================================
 * 1. Volcanic Charcoal Fur, Crimson Chest, Cooled Obsidian & Magma Fissure Palettes
 * ========================================================================== */

const FUR_CHARCOAL = paint('fur', 0x27272a);
const FUR_DARK_ASH = paint('fur', 0x18181b);
const FUR_SLATE_HIGH = paint('fur', 0x3f3f46);
const CHEST_CRIMSON = paint('fur', 0x7f1d1d);
const CHEST_DEEP_RED = paint('fur', 0x450a0a);

const OBSIDIAN_CORE = paint('ashlar', 0x09090b);
const OBSIDIAN_MID = paint('ashlar', 0x18181b);
const OBSIDIAN_EDGE = paint('ashlar', 0x52525b);

const MAGMA_DEEP = 0xdc2626;
const MAGMA_ORANGE = 0xea580c;
const MAGMA_BRIGHT = 0xf97316;
const MAGMA_GOLD = 0xfacc15;
const MAGMA_CORE = 0xfef08a;

const EYE_GOLD = 0xfacc15;
const EYE_PUPIL = 0x09090b;
const FANG_GOLD_IVORY = 0xfef08a;

const ORAL_GUM = 0x881337;
const ORAL_PALATE = 0x9f1239;
const ORAL_TONGUE = 0xbe123c;

/* ============================================================================
 * 2. SS-Tier Magma-Fist Ape Motion Profile, Humanoid Fit & Actions
 * ========================================================================== */


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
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
  nightGlow: 0.48,
  moodTint: Object.freeze([0.98, 0.80, 0.08]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.196, 0, 0.252], max: [-0.112, 0.056, 0.308] }, center: [-0.154, 0.028, 0.28], facing: [0, 0, 1], voxelSize: 0.028, pupilShape: 'Round', irisHex: '#facc15', eyelidHex: '#292524', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.14, 0, 0.252], max: [0.224, 0.056, 0.308] }, center: [0.182, 0.028, 0.28], facing: [0, 0, 1], voxelSize: 0.028, pupilShape: 'Round', irisHex: '#facc15', eyelidHex: '#292524', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'humanoid',
  intelligenceTier: 'High',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'colossal_boss',
  idle: 'guard',
  strideHz: 1.18,
  sway: 0.056,
  stanceRoll: 0.032,
  bob: 0.022,
  headBob: 0.03,
  jawOpen: 0.56,
  breathHz: 0.5,
  breath: 0.016,
  windup: 0.42,
  strike: 0.16,
  recovery: 0.46,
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

// Broad gorilla feet pivot at y = 4 voxels, soles strictly at y = 0 (-4 * 0.028 = -0.112m)
const SOLE_Y_M = Number((-4 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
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
        Number((12 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'magma_fist_l',
      bone: 'fist_L',
      at: Object.freeze([
        0,
        Number((-5 * VOXEL_SIZE).toFixed(5)),
        Number((3 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'magma_fist_r',
      bone: 'fist_R',
      at: Object.freeze([
        0,
        Number((-5 * VOXEL_SIZE).toFixed(5)),
        Number((3 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Hunched Gorilla-Brawler Axial Profile (Pelvis -> Chest -> Skull)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-18, 25.0, 9.6, 8.2],
  [-10, 31.2, 12.2, 10.0],
  [0, 39.6, 15.4, 12.4],
  [10, 47.6, 16.2, 12.0],
  [17, 53.6, 12.0, 9.6],
  [23, 56.8, 9.4, 8.8],
  [30, 55.6, 7.6, 7.6],
  [36, 54.0, 5.4, 5.4],
]);

const MOUTH_LIP = (z) => 52.4 - Math.max(0, (z - 25) * 0.08);

function shadeMagmaApe(x, y, z, v, u) {
  // Muscular volcanic crimson-red bare chest & abdominal plate
  if (z >= -2 && z <= 18 && v < -0.1 && Math.abs(u) < 0.62) {
    if (Math.abs(x) <= 1 && (Math.round(y) % 5 === 0)) {
      return MAGMA_ORANGE;
    }
    return v < -0.5 ? CHEST_DEEP_RED(x, y, z) : CHEST_CRIMSON(x, y, z);
  }
  // Cooled obsidian dorsal armor ridge with glowing magma veins along back & crown
  if (v > 0.56 && Math.abs(u) < 0.48 && z >= -14 && z <= 27) {
    if ((Math.abs(x) + Math.round(z)) % 6 === 0 && v > 0.7) {
      return MAGMA_BRIGHT;
    }
    return (z % 4 === 0) ? OBSIDIAN_EDGE(x, y, z) : OBSIDIAN_CORE(x, y, z);
  }
  // Darker charred muzzle and brow skin on face
  if (z >= 24) {
    return v > 0.2 ? OBSIDIAN_MID(x, y, z) : FUR_DARK_ASH(x, y, z);
  }
  // Coarse volcanic charcoal gorilla pelt with slate shoulder highlights
  const tuft = Math.abs((Math.round(x) + Math.round(y) + Math.round(z)) % 7);
  if (v > 0.25 && tuft === 0) {
    return FUR_SLATE_HIGH(x, y, z);
  }
  return v < -0.35 ? FUR_DARK_ASH(x, y, z) : FUR_CHARCOAL(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Obsidian Armor Plates, Magma Fists, Feet)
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

function addObsidianCragPlate(point, cx, cy, cz, rx, ry, rz, withMagmaVeins = true) {
  for (let dy = -ry; dy <= ry; dy += 1) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01) + (dz * dz) / (rz * rz + 0.01);
        if (d <= 1.0) {
          const px = Math.round(cx + dx);
          const py = Math.round(cy + dy);
          const pz = Math.round(cz + dz);
          const isVein = withMagmaVeins && ((Math.abs(dx + dy) === rx && Math.abs(dz) <= 1) || (dy === 0 && dz === 0 && Math.abs(dx) >= rx - 1));
          const col = isVein
            ? MAGMA_BRIGHT
            : dy >= ry - 1
              ? OBSIDIAN_EDGE(px, py, pz)
              : OBSIDIAN_CORE(px, py, pz);
          point(px, py, pz, col);
        }
      }
    }
  }
}

function fillObsidianMagmaFist(point, fx, fy, fz, sx) {
  // Colossal jagged cooled-obsidian gauntlet fist cracked with glowing magma veins
  const rx = 5.6;
  const ry = 5.2;
  const rz = 5.8;
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d <= 1.0) {
          const px = Math.round(fx + dx);
          const py = Math.round(fy + dy);
          const pz = Math.round(fz + dz);
          // Branching glowing magma fissures across cooled obsidian shell
          const fissureA = Math.abs((dx + dy * 2 - dz) % 7) === 0;
          const fissureB = Math.abs((dy - dz * 2 + sx * dx) % 9) === 0;
          let col;
          if (fissureA && fissureB) {
            col = MAGMA_CORE;
          } else if (fissureA) {
            col = dy < 0 ? MAGMA_DEEP : MAGMA_ORANGE;
          } else if (fissureB) {
            col = MAGMA_BRIGHT;
          } else if (d > 0.84 && (px + py + pz) % 3 === 0) {
            col = OBSIDIAN_EDGE(px, py, pz);
          } else {
            col = OBSIDIAN_CORE(px, py, pz);
          }
          point(px, py, pz, col);
        }
      }
    }
  }

  // Three jagged glowing obsidian-magma knuckle spikes protruding forward/outward
  for (const kz of [-3, 0, 3]) {
    fillTaperedTube(
      point,
      fx + sx * 3.5,
      fy + 1.5,
      fz + kz,
      fx + sx * 7.8,
      fy + 4.5,
      fz + kz + 2.2,
      1.6,
      0.65,
      (x, y, z, t) => {
        if (t > 0.72) return MAGMA_CORE;
        if (t > 0.38) return MAGMA_GOLD;
        return t > 0.18 ? MAGMA_BRIGHT : OBSIDIAN_CORE(x, y, z);
      },
    );
  }
}

function fillApeFoot(point, footX, footZ) {
  // Broad heavy plantigrade ape foot strictly grounded at y = 0..4
  for (let y = 0; y <= 4; y += 1) {
    const rx = y <= 1 ? 4.4 : y === 2 ? 4.2 : 3.4;
    const rz = y <= 1 ? 5.6 : y === 2 ? 5.2 : 4.0;
    for (let dz = -4; dz <= 6; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = (dx * dx) / (rx * rx) + ((dz - 1.0) * (dz - 1.0)) / (rz * rz);
        if (d <= 1.0) {
          const px = footX + dx;
          const pz = footZ + dz;
          const col = y === 0
            ? OBSIDIAN_CORE(px, y, pz)
            : y === 4
              ? FUR_CHARCOAL(px, y, pz)
              : OBSIDIAN_MID(px, y, pz);
          point(px, y, pz, col);
        }
      }
    }
  }
  // 3 stout obsidian-sheathed ape toes resting cleanly on y = 0..1
  for (const ox of [-3, 0, 3]) {
    point(footX + ox, 1, footZ + 6, OBSIDIAN_EDGE(footX + ox, 1, footZ + 6));
    point(footX + ox, 0, footZ + 6, OBSIDIAN_CORE(footX + ox, 0, footZ + 6));
    point(footX + ox, 0, footZ + 7, OBSIDIAN_EDGE(footX + ox, 0, footZ + 7));
  }
}

/* ============================================================================
 * 5. Articulated V3.2 Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 52.8, 25],
    lip: MOUTH_LIP,
    tip: 36,
    skin: shadeMagmaApe,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -6, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -6, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 16, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 16, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 23, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 23, -1, 0.2, 2);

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
      const isCharge = clip === 'attack_charge' || clip === 'run';

      if (n.name === 'jaw') {
        n.rotation.x += isRoar || isBite || isSlam
          ? 0.64 * (0.5 + 0.5 * Math.sin(t * 6.0))
          : 0.06 * (0.5 + 0.5 * Math.sin(t * 1.9));
      } else if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
        const isL = n.name.includes('_L_');
        const phase = isL ? 0 : Math.PI;
        if (isRoar) {
          // Gorilla chest-beating / volcanic roar arms-raised pose
          n.rotation.x -= 0.72 + 0.24 * Math.sin(t * 8.0 + phase);
          n.rotation.z += (isL ? 0.35 : -0.35);
        } else if (isSlam) {
          n.rotation.x -= 0.95 * Math.sin(t * 5.2);
        } else if ((isL && isSwipeL) || (!isL && isSwipeR)) {
          n.rotation.x -= 0.85 * Math.sin(t * 6.5);
          n.rotation.y += (isL ? -0.42 : 0.42) * Math.sin(t * 6.5);
        } else if (isCharge) {
          n.rotation.x += 0.45 * Math.sin(t * 5.5 + phase);
        } else {
          n.rotation.x += 0.09 * Math.sin(t * 2.2 + phase);
        }
      } else if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') {
        const isL = n.name.includes('_L_');
        n.rotation.x -= isRoar || isSlam ? 0.42 : 0.14;
        n.rotation.z += (isL ? -0.06 : 0.06) * Math.sin(t * 2.4);
      } else if (n.name === 'fist_L' || n.name === 'fist_R') {
        n.rotation.x += isSlam ? 0.28 * Math.sin(t * 5.2) : 0.06 * Math.sin(t * 2.4);
      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * (isRoar ? -0.2 : 0.05 * Math.sin(t * 2.4));
      }
    },
  });

  const add = sculptor(builder);

  // 1. Heavy Gorilla Pelvis (`pelvis`, z = -18..-6)
  add('pelvis', 'root', [0, 26, -12], [-15, 16, -21], [15, 38, -2], ({ point, loft }) => {
    loft(BODY_PROFILE, -18, -6, shadeMagmaApe);
    pelvisToTorsoPlug.draw(loft, FUR_CHARCOAL);
    addObsidianCragPlate(point, 0, 34, -14, 4, 3, 4, true);
  });

  // 2. Massive Barrel Chest, Crimson Pecs, Obsidian Dorsal Hump & Magma Shoulder Plumes (`torso`, z = -6..16)
  add('torso', 'pelvis', [0, 34, -6], [-24, 24, -10], [24, 66, 21], ({ point, loft }) => {
    loft(BODY_PROFILE, -6, 16, shadeMagmaApe);
    torsoToPelvisPlug.draw(loft, FUR_CHARCOAL);
    torsoToNeckPlug.draw(loft, FUR_CHARCOAL);

    // Rugged cooled-obsidian dorsal plates & volcanic hump spikes
    addObsidianCragPlate(point, 0, 48, -2, 6, 4, 5, true);
    addObsidianCragPlate(point, 0, 56, 6, 7, 5, 5, true);
    addObsidianCragPlate(point, 0, 60, 12, 6, 4, 4, true);

    // Swept blazing magma-plume shoulder spikes erupting from trapezius
    for (const sx of [-1, 1]) {
      addObsidianCragPlate(point, sx * 13, 52, 9, 4, 4, 5, true);
      fillTaperedTube(point, sx * 12, 54, 10, sx * 21, 64, 3, 2.8, 0.85, (x, y, z, t) => {
        if (t > 0.72) return MAGMA_CORE;
        if (t > 0.4) return MAGMA_GOLD;
        return t > 0.15 ? MAGMA_BRIGHT : OBSIDIAN_CORE(x, y, z);
      });
      fillTaperedTube(point, sx * 11, 51, 5, sx * 18, 60, -2, 2.2, 0.7, (x, y, z, t) =>
        t > 0.55 ? MAGMA_GOLD : MAGMA_ORANGE,
      );
    }
  });

  // 3. Thick Volcanic-Maned Gorilla Neck (`neck`, z = 16..23)
  add('neck', 'torso', [0, 52, 16], [-16, 42, 12], [16, 66, 26], ({ point, loft }) => {
    loft(BODY_PROFILE, 16, 23, shadeMagmaApe);
    neckToTorsoPlug.draw(loft, FUR_CHARCOAL);
    neckToHeadPlug.draw(loft, FUR_DARK_ASH);
    // Volcanic obsidian nape crest with glowing magma ridge
    addObsidianCragPlate(point, 0, 62, 19, 4, 4, 4, true);
  });

  // 4. Roaring Volcanic Ape Skull, Obsidian Sagittal Crest, Gold Eyes & Upper Fangs (`head`, z = 23..36)
  sculptMatBone(builder, 'head', 'neck', [0, 56, 23], [-13, 46, 20], [13, 68, 39], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 23, 36, mouth.upper);
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, FUR_DARK_ASH);

    // Heavy obsidian sagittal crest & volcanic brow ridge
    addObsidianCragPlate(point, 0, 64, 27, 4, 3, 5, true);
    for (const sx of [-1, 1]) {
      // Protruding obsidian brow bar
      for (let z = 29; z <= 34; z += 1) {
        point(sx * 5, 59, z, OBSIDIAN_CORE(sx * 5, 59, z));
        point(sx * 6, 59, z, OBSIDIAN_EDGE(sx * 6, 59, z));
        point(sx * 4, 60, z, OBSIDIAN_CORE(sx * 4, 60, z));
      }
      // Option B micro-recessed blazing gold eyes under obsidian brow
      for (let ey = 56; ey <= 58; ey += 1) {
        for (let ex = 5; ex <= 7; ex += 1) {
          clear(sx * ex, ey, 33);
          clear(sx * ex, ey, 34);
        }
      }
      for (let ey = 56; ey <= 57; ey += 1) {
        for (let ex = 5; ex <= 7; ex += 1) {
          point(sx * ex, ey, 31, 0x09090b);
          const isPupil = ex === 6 && ey === 57;
          const isGlint = ex === 5 && ey === 57;
          const col = isGlint ? 0xffffff : isPupil ? EYE_PUPIL : EYE_GOLD;
          point(sx * ex, ey, 32, col, 'eye_cornea');
          point(sx * ex, ey, 33, col, 'eye_cornea');
        }
      }
      for (let ex = 5; ex <= 7; ex += 1) {
        point(sx * ex, 58, 32, 0x292524, 'eyelid_skin');
        point(sx * ex, 58, 33, 0x292524, 'eyelid_skin');
        point(sx * ex, 59, 33, 0x292524, 'eyelid_skin');
        point(sx * ex, 59, 34, 0x292524, 'eyelid_skin');
      }

      // Swept magma-ember cheek tufts
      fillTaperedTube(point, sx * 8, 54, 27, sx * 12, 53, 22, 1.8, 0.7, (x, y, z, t) =>
        t > 0.6 ? MAGMA_BRIGHT : FUR_DARK_ASH(x, y, z),
      );

      // Heavy protruding upper gorilla fangs
      point(sx * 3, 51, 34, FANG_GOLD_IVORY);
      point(sx * 3, 50, 34, FANG_GOLD_IVORY);
      point(sx * 3, 49, 34, FANG_GOLD_IVORY);
    }
    // Strictly interior throat bulkhead (z=29..30) & oral roof vault (z=31..33)
    for (let z = 29; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 50; y <= 56; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 31; z <= 33; z++) {
      for (let y = 52; y <= 55; y++) clear(0, y, z);
      point(0, 56, z, ORAL_PALATE);
      for (const sx of [-1, 1]) {
        for (let y = 52; y <= 54; y++) clear(sx, y, z);
        point(sx, 55, z, ORAL_PALATE);
        clear(sx * 2, 52, z);
        point(sx * 2, 53, z, ORAL_GUM);
      }
    }
  });

  // 5. Articulated Heavy Lower Mandible with Lower Fangs & Charred Chin Beard (`jaw`)
  sculptMatBone(builder, 'jaw', 'head', [0, 52, 25], [-7, 44, 24], [7, 55, 37], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 25, 36, mouth.lower);
    mouth.dentition({ point }, false);
    // Strictly interior tongue trough (z=31..33, x=-2..2) enclosed by solid ape chin & lips
    for (let z = 31; z <= 33; z++) {
      for (let y = 51; y <= 53; y++) clear(0, y, z);
      point(0, 50, z, ORAL_TONGUE);
      for (const sx of [-1, 1]) {
        for (let y = 52; y <= 53; y++) clear(sx, y, z);
        point(sx, 51, z, ORAL_TONGUE);
        point(sx * 2, 53, z, ORAL_GUM);
      }
    }
    for (const sx of [-1, 1]) {
      point(sx * 2, 52, 34, FANG_GOLD_IVORY);
      point(sx * 2, 53, 34, FANG_GOLD_IVORY);
    }
    fillTaperedTube(point, 0, 48, 32, 0, 45, 29, 2.2, 0.9, (x, y, z, t) =>
      t > 0.65 ? MAGMA_ORANGE : FUR_DARK_ASH(x, y, z),
    );
    // Resting closed front lip seal on jaw (rotates open with jaw; zero exterior pink bleed at rest)
    for (let z = 34; z <= 36; z++) {
      for (let x = -2; x <= 2; x++) {
        point(x, 51, z, FUR_DARK_ASH(x, 51, z));
        point(x, 52, z, OBSIDIAN_MID(x, 52, z));
      }
    }
  });

  // 6. Stout Ape Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 9;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 57, 26],
      [Math.min(ex, ex + sx * 3) - 2, 54, 23],
      [Math.max(ex, ex + sx * 3) + 2, 61, 29],
      ({ point }) => {
        fillTaperedTube(point, ex, 57, 26, ex + sx * 2, 58, 25, 1.8, 1.1, (x, y, z) =>
          FUR_DARK_ASH(x, y, z),
        );
      },
    );
  }

  // 7. Colossal Obsidian-Armored Gorilla Arms & Magma-Fissured Fists (`arm_{L,R}_upper/lower`, `fist_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 16;
    const shY = 48;
    const shZ = 8;
    const elX = sx * 22;
    const elY = 30;
    const elZ = 12;
    const wrX = sx * 23;
    const wrY = 14;
    const wrZ = 18;
    const fiX = sx * 23;
    const fiY = 9;
    const fiZ = 21;

    // 7a. Massive muscular upper arm with cooled obsidian bicep guard
    add(
      `arm_${sideName}_upper`,
      'torso',
      [shX, shY, shZ],
      [Math.min(shX, elX) - 7, elY - 5, Math.min(shZ, elZ) - 6],
      [Math.max(shX, elX) + 7, shY + 6, Math.max(shZ, elZ) + 6],
      ({ point }) => {
        fillTaperedTube(point, shX, shY, shZ, elX, elY, elZ, 5.4, 4.6, (x, y, z) =>
          (x * sx > Math.abs(elX) - 1 && (y + z) % 5 === 0) ? MAGMA_ORANGE : FUR_CHARCOAL(x, y, z),
        );
        addObsidianCragPlate(point, elX + sx * 2, (shY + elY) * 0.5, (shZ + elZ) * 0.5, 3, 5, 4, true);
      },
    );

    // 7b. Heavily armored obsidian-magma forearm
    add(
      `arm_${sideName}_lower`,
      `arm_${sideName}_upper`,
      [elX, elY, elZ],
      [Math.min(elX, wrX) - 7, wrY - 5, Math.min(elZ, wrZ) - 7],
      [Math.max(elX, wrX) + 7, elY + 5, Math.max(elZ, wrZ) + 7],
      ({ point }) => {
        fillTaperedTube(point, elX, elY, elZ, wrX, wrY, wrZ, 4.8, 5.2, (x, y, z) => {
          const crack = Math.abs((x + y * 2 - z) % 6) === 0;
          if (crack) return (y < 20) ? MAGMA_BRIGHT : MAGMA_ORANGE;
          return ((x + z) % 4 === 0) ? OBSIDIAN_EDGE(x, y, z) : OBSIDIAN_CORE(x, y, z);
        });
        // Jagged obsidian elbow spur with glowing core
        fillTaperedTube(point, elX, elY, elZ - 2, elX + sx * 4, elY + 3, elZ - 7, 2.2, 0.7, (x, y, z, t) =>
          t > 0.65 ? MAGMA_GOLD : OBSIDIAN_CORE(x, y, z),
        );
      },
    );

    // 7c. Colossal obsidian magma-fissured fist with glowing knuckle spikes (strictly above y = 2)
    add(
      `fist_${sideName}`,
      `arm_${sideName}_lower`,
      [wrX, wrY, wrZ],
      [fiX - 10, 2, fiZ - 8],
      [fiX + 10, wrY + 4, fiZ + 10],
      ({ point }) => {
        fillObsidianMagmaFist(point, fiX, fiY, fiZ, sx);
      },
    );
  }

  // 8. Sturdy Grounded Bipedal Ape Legs (`leg_{L,R}_{upper,lower}`, `foot_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const hipX = sx * 9;
    const hipY = 25;
    const hipZ = -10;
    const kneeX = sx * 11;
    const kneeY = 14;
    const kneeZ = -7;
    const footX = sx * 10;
    const footZ = -10;

    add(
      `leg_${sideName}_upper`,
      'pelvis',
      [hipX, hipY, hipZ],
      [Math.min(hipX, kneeX) - 6, kneeY - 4, Math.min(hipZ, kneeZ) - 6],
      [Math.max(hipX, kneeX) + 6, hipY + 5, Math.max(hipZ, kneeZ) + 6],
      ({ point }) => {
        fillTaperedTube(point, hipX, hipY, hipZ, kneeX, kneeY, kneeZ, 4.8, 3.8, (x, y, z) =>
          FUR_CHARCOAL(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [kneeX, kneeY, kneeZ],
      [Math.min(kneeX, footX) - 5, 3, Math.min(kneeZ, footZ) - 5],
      [Math.max(kneeX, footX) + 5, kneeY + 4, Math.max(kneeZ, footZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, kneeX, kneeY, kneeZ, footX, 4, footZ, 3.8, 3.2, (x, y, z) =>
          z > footZ + 1 ? OBSIDIAN_MID(x, y, z) : FUR_DARK_ASH(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [footX, 4, footZ],
      [footX - 6, 0, footZ - 5],
      [footX + 6, 5, footZ + 8],
      ({ point }) => {
        fillApeFoot(point, footX, footZ);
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
  height: 1.9,
  depth: 1.65,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.8, y: 1.85, z: 1.55 }),
    offset: Object.freeze({ x: 0, y: 0.92, z: 0.15 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 135000,
  maxTriangles: 95000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.3, 1.65, 2.5]),
  targetOffset: Object.freeze([0, 0.92, 0.1]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'volcanic_chasm_apex_brawler',
  variantClassification: 'elemental_subspecies',
  habitatBiome: 'basalt_lava_chasm',
  threatTier: 'SS',
  weaknessDamageType: 'ice_bludgeoning',
  sizeTier: 'large_beast',
  bodySizeM: 1.9,
  rigCategory: 'biped',
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  circadianHabit: 'diurnal',
  sculptMode: 'obsidian_magma_brawler',
});

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w7b_orig_createInstance(config = {}) {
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '黑曜熔拳猿',
  nameEn: 'Obsidian Magma-Fist Ape',
  lore: '横行火山熔岩洞的暴烈巨猿亚种，双臂裹满冷却黑曜石与赤红岩浆，冰刃急冻脆化拳壳后猛击前臂可碎黑曜甲。',
  category: 'creature',
  subCategory: 'endgame_subspecies_ape',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'subspecies',
    'endgame',
    'obsidian_magmaape',
    'magma_ape',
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
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
