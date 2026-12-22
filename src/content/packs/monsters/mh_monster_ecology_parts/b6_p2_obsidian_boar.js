/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_obsidian_boar.js
 * Session 5 Phase 2 - Wave P2F30 Seat neon03:
 * `c6_mhe_obsidian_boar` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 黑曜野猪 / Obsidian Tusk Boar.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Volcanic heavy-armored charging boar lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across a high-shouldered hunched silhouette
 *   plated in overlapping obsidian keratin armor with warm molten-amber seam
 *   glow, coarse slag-caked hide, broad flat rooting snout, and sweeping
 *   upward-curved obsidian tusks.
 * - Powerful articulated rooting and goring jaw carved via `oralSculpt`
 *   (`oral: mouth.meta`), paired with alert ear bones (`ear_L`, `ear_R`) and
 *   tufted volcanic short tail (`tail`).
 * - Muscular cloven-hoofed ungulate limbs (`leg_{FL,FR,BL,BR}_{upper,lower}` +
 *   `foot_{FL,FR,BL,BR}`) strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   with `motionFit` (`preset: 'ungulate'`, FL/FR/BL/BR contacts).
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
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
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
        -0.168,
        0,
        0.105
      ],
      "max": [
        -0.126,
        0.084,
        0.231
      ]
    },
    "center": [
      -0.147,
      0.021,
      0.189
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.021,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": 2236454,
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
        0.147,
        0,
        0.105
      ],
      "max": [
        0.189,
        0.084,
        0.231
      ]
    },
    "center": [
      0.168,
      0.021,
      0.189
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.021,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": 2236454,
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


export const ASSET_ID = 'c6_mhe_obsidian_boar';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE = 0.021; // 21mm per voxel (~1.85m long, ~0.82m wide, ~1.10m tall)

/* ============================================================================
 * 1. Coherent Obsidian Plate, Molten Amber Seam & Slag Hide Palettes
 * ========================================================================== */

const OBSIDIAN_PLATE = paint('ashlar', 0x1e2028);
const OBSIDIAN_SHEEN = paint('ashlar', 0x353947);
const SLAG_HIDE = paint('fur', 0x3a3230);
const SLAG_MUD = paint('fur', 0x524038);
const BELLY_ASH = paint('fur', 0x4b4340);
const SNOUT_DISC = paint('ashlar', 0x5c4743);
const TUSK_DARK = paint('ashlar', 0x262833);
const TUSK_IVORY = paint('ashlar', 0x9aa0b2);
const HOOF_OBSIDIAN = paint('ashlar', 0x16171c);
const EMBER_AMBER = 0xe87b1e;
const EMBER_DEEP = 0x9e3410;
const EYE_FIERY = 0xff8818;
const EYE_PUPIL = 0x120c0a;

const ORAL_GUM = 0x9e4a4c;
const ORAL_PALATE = 0xb55e60;
const ORAL_TONGUE = 0xc96c6e;

/* ============================================================================
 * 2. Charging Ungulate Motion Profile, 4-Hoof Fit & Action Repertoire
 * ========================================================================== */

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
      min: Object.freeze([-0.168, 0, 0.105]),
      max: Object.freeze([-0.126, 0.084, 0.231]),
    }),
    center: Object.freeze([-0.147, 0.021, 0.189]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.021,
    pupilShape: 'HorizontalRect',
    irisHex: 0xe85a1c,
    eyelidHex: 0x222026,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.147, 0, 0.105]),
      max: Object.freeze([0.189, 0.084, 0.231]),
    }),
    center: Object.freeze([0.168, 0.021, 0.189]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.021,
    pupilShape: 'HorizontalRect',
    irisHex: 0xe85a1c,
    eyelidHex: 0x222026,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.8,
  sway: 0.064,
  lateral: 0.026,
  counter: 0.056,
  tailLag: 0.34,
  crestLag: 0.18,
  breathHz: 0.56,
  breath: 0.012,
  curiosity: 0.28,
  windup: 0.26,
  strike: 0.12,
  recovery: 0.3,
  intelligenceTier: 'Low',
  attackStyle: 'tusk_gore',
  emergentActions: Object.freeze(['snout_root_soil', 'dust_bathe', 'hoof_paw_ground', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'backstep',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Cloven obsidian hooves pivots sit at y = 3 voxels, soles strictly at y = 0 (-3 * 0.021 = -0.063m)
const SOLE_Y_M = Number((-3 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((1.5 * VOXEL_SIZE).toFixed(5));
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
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((-2.5 * VOXEL_SIZE).toFixed(5)),
        Number((18 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'shoulder_crest',
      bone: 'torso',
      at: Object.freeze([
        0,
        Number((19 * VOXEL_SIZE).toFixed(5)),
        Number((12 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous High-Shouldered Obsidian Boar Axial Profile (Rump -> Broad Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-28, 25.0, 7.2, 7.8],
  [-20, 27.0, 11.4, 10.6],
  [-8, 28.5, 13.0, 11.8],
  [6, 30.0, 14.2, 13.4],
  [18, 30.5, 13.6, 13.2],
  [27, 29.0, 11.0, 11.0],
  [35, 27.5, 9.6, 9.6],
  [43, 25.0, 6.6, 6.8],
  [49, 23.6, 4.6, 4.6],
]);

const MOUTH_LIP = (z) => 22.6 - Math.max(0, (z - 36) * 0.1);

function shadeObsidianBoar(x, y, z, v, u) {
  // Broad flat rooting snout disc at nose tip
  if (z >= 48) {
    return SNOUT_DISC(x, y, z);
  }
  // Layered overlapping obsidian keratin dorsal & shoulder plates with warm amber seam glow
  if (v > 0.16 && z >= -22 && z <= 38) {
    const seam = Math.abs((z - Math.round(Math.abs(x) * 0.35)) % 7);
    if (seam === 0) {
      return v > 0.42 ? EMBER_AMBER : EMBER_DEEP;
    }
    if (seam === 1) {
      return OBSIDIAN_SHEEN(x, y, z);
    }
    return OBSIDIAN_PLATE(x, y, z);
  }
  // Volcanic mud-caked underbelly
  if (v < -0.5) {
    return BELLY_ASH(x, y, z);
  }
  // Coarse volcanic slag hide on flanks
  if (Math.abs(u) > 0.55 && ((x + z) & 3) === 0) {
    return SLAG_MUD(x, y, z);
  }
  return SLAG_HIDE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Obsidian Crest Spines & Cloven Hooves)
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

function addObsidianBackBlade(point, z, yBase, height) {
  for (let h = 0; h <= height; h += 1) {
    const u = h / Math.max(1, height);
    const py = yBase + h;
    const pz = Math.round(z - u * 2.0);
    const col = h === 0
      ? EMBER_DEEP
      : u > 0.65
        ? OBSIDIAN_SHEEN(0, py, pz)
        : OBSIDIAN_PLATE(0, py, pz);
    point(0, py, pz, col);
    if (u < 0.6) {
      point(-1, py, pz, OBSIDIAN_PLATE(-1, py, pz));
      point(1, py, pz, OBSIDIAN_PLATE(1, py, pz));
    }
  }
}

function fillClovenBoarHoof(point, footX, footZ) {
  // Stout ankle pastern & twin cloven obsidian hoof toes strictly grounded at y = 0..3
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (dx * dx + dz * dz <= 5) {
        point(footX + dx, 2, footZ + dz, SLAG_HIDE(footX + dx, 2, footZ + dz));
        point(footX + dx, 3, footZ + dz, SLAG_MUD(footX + dx, 3, footZ + dz));
      }
    }
  }
  // Left & right cloven hoof lobes with clear center cleft at y = 0..2
  for (const s of [-1, 1]) {
    for (let dz = -1; dz <= 3; dz += 1) {
      for (let dx = 1; dx <= 2; dx += 1) {
        const px = footX + s * dx;
        const pz = footZ + dz;
        point(px, 0, pz, HOOF_OBSIDIAN(px, 0, pz));
        point(px, 1, pz, dz === 3 ? OBSIDIAN_SHEEN(px, 1, pz) : HOOF_OBSIDIAN(px, 1, pz));
      }
    }
    // Rear dewclaws above heel
    point(footX + s * 2, 2, footZ - 2, HOOF_OBSIDIAN(footX + s * 2, 2, footZ - 2));
  }
}

/* ============================================================================
 * 5. Articulated Obsidian Tusk Boar Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 22.4, 36],
    lip: MOUTH_LIP,
    tip: 47,
    skin: shadeObsidianBoar,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -4, 1, 0.18, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -4, -1, 0.18, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 22, 1, 0.18, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 22, -1, 0.18, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 31, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 31, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isCharge = clip === 'attack_charge' || clip === 'run' || clip === 'special';
      const isGore = clip === 'attack' || clip === 'attack_bite';
      const isGraze = clip === 'graze';

      if (n.name === 'neck') {
        if (isCharge) {
          // Lower head into unstoppable obsidian battering-ram charge
          n.rotation.x += 0.38;
        } else if (isGore) {
          // Upward tusk-goring toss
          n.rotation.x -= 0.32 * Math.sin(t * 6.5);
        } else if (isGraze) {
          n.rotation.x += 0.52 + 0.08 * Math.sin(t * 3.2);
        }
      } else if (n.name === 'jaw') {
        n.rotation.x += isGore || clip === 'roar'
          ? 0.42 * (0.5 + 0.5 * Math.sin(t * 7.2))
          : 0.05 * (0.5 + 0.5 * Math.sin(t * 2.0));
      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * 0.14 * Math.sin(t * 3.6 + (s > 0 ? 0.6 : 0));
      } else if (n.name === 'tail') {
        n.rotation.y += (isCharge ? 0.45 : 0.22) * Math.sin(t * (isCharge ? 8.5 : 3.4));
      }
    },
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

  const add = sculptorWithEyeMat(builder);

  // 1. Pelvis: Compact Muscular Rear Haunches with Obsidian Plates
  add('pelvis', 'root', [0, 27, -15], [-14, 15, -30], [14, 42, -1], ({ point, loft }) => {
    loft(BODY_PROFILE, -28, -4, shadeObsidianBoar);
    pelvisToTorsoPlug.draw(loft, OBSIDIAN_PLATE);
    addObsidianBackBlade(point, -14, 37, 5);
    addObsidianBackBlade(point, -21, 35, 4);
  });

  // 2. Torso: Towering Hunched Shoulders with Layered Obsidian Armor & Jagged Dorsal Crest
  add('torso', 'pelvis', [0, 29, -4], [-16, 15, -8], [16, 51, 26], ({ point, loft }) => {
    loft(BODY_PROFILE, -4, 22, shadeObsidianBoar);
    torsoToPelvisPlug.draw(loft, OBSIDIAN_PLATE);
    torsoToNeckPlug.draw(loft, OBSIDIAN_PLATE);
    // Prominent jagged obsidian dorsal ridge blades along the hunched shoulders
    addObsidianBackBlade(point, 0, 41, 6);
    addObsidianBackBlade(point, 7, 43, 7);
    addObsidianBackBlade(point, 14, 43, 8);
    addObsidianBackBlade(point, 20, 42, 6);
  });

  // 3. Neck: Thick Armored Battering-Ram Boar Neck
  add('neck', 'torso', [0, 29, 22], [-12, 18, 19], [12, 46, 35], ({ point, loft }) => {
    loft(BODY_PROFILE, 22, 31, shadeObsidianBoar);
    neckToTorsoPlug.draw(loft, OBSIDIAN_PLATE);
    neckToHeadPlug.draw(loft, OBSIDIAN_PLATE);
    addObsidianBackBlade(point, 26, 39, 6);
  });

  // 4. Head: Broad Rooting Snout, Fierce Molten Eyes & Sweeping Upward Obsidian Tusks
  add('head', 'neck', [0, 28, 31], [-14, 18, 28], [14, 42, 54], ({ point, clear, loft }) => {
    const isOral = (c) => c === mouth.meta.throat || c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE;
    loft(BODY_PROFILE, 31, 49, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeObsidianBoar(x, y, z, v, u) : c;
    });
    mouth.dentition({ point }, true);
    // Interior-only throat bulkhead at z = 36 strictly enclosed inside obsidian skull
    for (let x = -2; x <= 2; x += 1) {
      for (let y = 20; y <= 24; y += 1) point(x, y, 36, mouth.meta.throat);
      point(x, 19, 36, OBSIDIAN_PLATE(x, 19, 36));
    }
    // Vaulted interior palate (z = 43..44) strictly enclosed beneath snout bridge
    for (let z = 43; z <= 44; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 26 : ax === 1 ? 24 : 23;
        for (let y = 18; y < roofY; y += 1) clear(x, y, z);
        if (ax === 0) {
          point(0, roofY, z, ORAL_PALATE);
          point(0, roofY + 1, z, OBSIDIAN_PLATE(0, roofY + 1, z));
        } else {
          for (let y = roofY; y <= 26; y += 1) point(x, y, z, OBSIDIAN_PLATE(x, y, z));
        }
      }
    }
    headToNeckPlug.draw(loft, OBSIDIAN_PLATE);

    // Broad flat rooting nose disc with dark nostrils
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dy = 21; dy <= 26; dy += 1) {
        if (dx * dx + (dy - 23.5) * (dy - 23.5) <= 10.5) {
          point(dx, dy, 50, SNOUT_DISC(dx, dy, 50));
        }
      }
    }
    point(-2, 24, 50, HOOF_OBSIDIAN(-2, 24, 50));
    point(2, 24, 50, HOOF_OBSIDIAN(2, 24, 50));

    // Fiery molten eyes tucked beneath obsidian brow plates
    for (const sx of [-1, 1]) {
      for (let z = 36; z <= 41; z += 1) {
        point(sx * 7, 31, z, OBSIDIAN_SHEEN(sx * 7, 31, z), 'eyelid_skin');
        point(sx * 8, 31, z, OBSIDIAN_SHEEN(sx * 8, 31, z), 'eyelid_skin');
        point(sx * 7, 30, z, OBSIDIAN_SHEEN(sx * 7, 30, z), 'eyelid_skin');
        point(sx * 8, 30, z, OBSIDIAN_SHEEN(sx * 8, 30, z), 'eyelid_skin');
      }
      for (let dx = 7; dx <= 8; dx += 1) {
        for (let dy = 28; dy <= 29; dy += 1) {
          for (let dz = 39; dz <= 40; dz += 1) {
            point(sx * dx, dy, dz, (dy === 29 && dz === 40) ? EYE_PUPIL : EYE_FIERY, 'eye_cornea');
          }
        }
      }

      // Sweeping heavy upward-curved obsidian tusks emerging from cheek sides
      fillTaperedTube(point, sx * 5, 22, 43, sx * 10, 25, 47, 2.3, 1.8, (x, y, z) =>
        TUSK_DARK(x, y, z),
      );
      fillTaperedTube(point, sx * 10, 25, 47, sx * 12, 33, 51, 1.8, 0.85, (x, y, z, t) =>
        t > 0.5 ? TUSK_IVORY(x, y, z) : TUSK_DARK(x, y, z),
      );
    }
  });

  // 5. Jaw: Heavy Articulated Lower Boar Mandible
  add('jaw', 'head', [0, 22, 36], [-6, 17, 35], [6, 24, 48], ({ point, clear, rod, loft }) => {
    const isOral = (c) => c === mouth.meta.throat || c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE;
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-2.134, 22.4, 36, 3.25], [2.134, 22.4, 36, 3.25]], OBSIDIAN_PLATE);
    loft(BODY_PROFILE, 36, 47, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeObsidianBoar(x, y, z, v, u) : c;
    });
    mouth.dentition({ point }, false);
    // Interior-only cupped tongue trough (z = 43..44) strictly enclosed by obsidian chin & jaw walls
    for (let z = 43; z <= 44; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const floorY = ax === 0 ? 20 : ax === 1 ? 21 : 23;
        for (let y = floorY + 1; y <= 24; y += 1) clear(x, y, z);
        point(x, 19, z, OBSIDIAN_PLATE(x, 19, z));
        if (ax === 0) {
          point(0, floorY, z, ORAL_TONGUE);
        } else {
          for (let y = 20; y <= floorY; y += 1) point(x, y, z, OBSIDIAN_PLATE(x, y, z));
        }
      }
    }
    for (let z = 45; z <= 47; z += 1) {
      point(0, 20, z, OBSIDIAN_PLATE(0, 20, z));
    }
  });

  // 6. Alert Pointed Boar Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 7;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 34, 34],
      [Math.min(ex, ex + sx * 5) - 2, 33, 30],
      [Math.max(ex, ex + sx * 5) + 2, 43, 37],
      ({ point }) => {
        fillTaperedTube(point, ex, 34, 34, ex + sx * 4, 41, 33, 2.1, 0.8, (x, y, z, t) =>
          t > 0.65 ? OBSIDIAN_PLATE(x, y, z) : SLAG_HIDE(x, y, z),
        );
      },
    );
  }

  // 7. Short Tufted Volcanic Boar Tail (`tail`)
  add('tail', 'pelvis', [0, 26, -28], [-4, 17, -38], [4, 29, -26], ({ point }) => {
    fillTaperedTube(point, 0, 26, -27, 0, 21, -34, 1.8, 1.1, (x, y, z) =>
      SLAG_HIDE(x, y, z),
    );
    // Dark obsidian-bristle tail tuft at tip
    fillTaperedTube(point, 0, 21, -34, 0, 18, -36, 2.0, 1.2, (x, y, z) =>
      OBSIDIAN_PLATE(x, y, z),
    );
  });

  // 8. Muscular Cloven-Hoofed Four Limbs (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', hipX: -9, hipY: 23, hipZ: 14, kneeX: -9, kneeY: 12, kneeZ: 15, footX: -9, footZ: 16 },
    { key: 'FR', parent: 'torso', hipX: 9, hipY: 23, hipZ: 14, kneeX: 9, kneeY: 12, kneeZ: 15, footX: 9, footZ: 16 },
    { key: 'BL', parent: 'pelvis', hipX: -8, hipY: 22, hipZ: -17, kneeX: -8, kneeY: 12, kneeZ: -19, footX: -8, footZ: -17 },
    { key: 'BR', parent: 'pelvis', hipX: 8, hipY: 22, hipZ: -17, kneeX: 8, kneeY: 12, kneeZ: -19, footX: 8, footZ: -17 },
  ];

  for (const l of legDefs) {
    // 8a. Upper muscular shoulder/haunch limb
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [l.hipX - 5, l.kneeY - 3, Math.min(l.hipZ, l.kneeZ) - 5],
      [l.hipX + 5, l.hipY + 5, Math.max(l.hipZ, l.kneeZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 4.4, 3.2, (x, y, z) =>
          y > l.kneeY + 4 ? OBSIDIAN_PLATE(x, y, z) : SLAG_HIDE(x, y, z),
        );
      },
    );

    // 8b. Lower stout forearm/shin
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [l.kneeX - 4, 2, Math.min(l.kneeZ, l.footZ) - 4],
      [l.kneeX + 4, l.kneeY + 3, Math.max(l.kneeZ, l.footZ) + 4],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 2.9, 2.3, (x, y, z) =>
          y < 7 ? SLAG_MUD(x, y, z) : SLAG_HIDE(x, y, z),
        );
      },
    );

    // 8c. Cloven obsidian hoof strictly grounded at y = 0
    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 4, 0, l.footZ - 4],
      [l.footX + 4, 4, l.footZ + 5],
      ({ point }) => {
        fillClovenBoarHoof(point, l.footX, l.footZ);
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
  width: 0.72,
  height: 1.09,
  depth: 1.9,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 0.7, y: 1.06, z: 1.85 }),
    offset: Object.freeze({ x: 0, y: 0.53, z: 0.12 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 95000,
  maxTriangles: 68000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([1.55, 1.05, 1.65]),
  targetOffset: Object.freeze([0, 0.52, 0.14]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'volcanic_basin_beast',
  polityId: 'neutral_cinder_caldera',
  sizeTier: 'large_beast',
  bodySizeM: 1.85,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  sculptMode: 'obsidian_boar',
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
  name: '黑曜野猪',
  nameEn: 'Obsidian Tusk Boar',
  lore: '喜在火山泥潭打滚裹满矿渣，低头直线猛冲难以急停，引诱其撞击岩壁便会卡住獠牙眩晕。',
  category: 'creature',
  subCategory: 'armored_boar',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'c6_mh_monster_ecology',
    'obsidian_boar',
    'boar',
    'volcanic',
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
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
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
