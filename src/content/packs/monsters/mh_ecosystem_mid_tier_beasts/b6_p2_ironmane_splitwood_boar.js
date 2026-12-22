/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_ironmane_splitwood_boar.js
 * Session 5 Phase 2 - Wave P2F35 Seat neon03:
 * `c11_mhb_mon_ironmane_splitwood_boar` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 铁鬃裂木猪 / Iron-Mane Splitwood Tusker.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Temperate woodland charging mega-boar lofted continuously via `axialProfile`
 *   + `sculptor` + `loftSocketPlug` across a thick deep-brown hide torso,
 *   heavy armored shoulders, erect iron-grey steel-needle dorsal mane running
 *   from forehead to rump, broad rooting snout, and massive axe-blade upward
 *   ivory splitwood tusks.
 * - Powerful articulated goring and rooting jaw carved via `oralSculpt`
 *   (`oral: mouth.meta`), paired with pointed boar ears (`ear_L`, `ear_R`)
 *   and a tufted iron-bristle tail (`tail`).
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
        -0.198,
        -0.044,
        0.11
      ],
      "max": [
        -0.11,
        0.088,
        0.242
      ]
    },
    "center": [
      -0.165,
      0.022,
      0.198
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": 3812904,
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
        0.132,
        -0.044,
        0.11
      ],
      "max": [
        0.22,
        0.088,
        0.242
      ]
    },
    "center": [
      0.187,
      0.022,
      0.198
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": 3812904,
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


export const ASSET_ID = 'c11_mhb_mon_ironmane_splitwood_boar';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE = 0.022; // 22mm per voxel (~1.96m long, ~0.88m wide, ~1.20m tall)

/* ============================================================================
 * 1. Coherent Deep-Brown Hide, Iron-Needle Mane & Ivory Axe-Tusk Palettes
 * ========================================================================== */

const HIDE_DARK = paint('fur', 0x3b2f28);
const HIDE_MID = paint('fur', 0x4f3e34);
const HIDE_WARM = paint('fur', 0x614c3f);
const BELLY_LOAM = paint('fur', 0x735b4b);
const SHOULDER_BARK = paint('ashlar', 0x342822);
const SHOULDER_RIDGE = paint('ashlar', 0x574438);

const IRON_MANE_DARK = paint('metal', 0x454a52);
const IRON_MANE_MID = paint('metal', 0x6b727d);
const IRON_MANE_TIP = paint('metal', 0x949ca8);

const SNOUT_LEATHER = paint('ashlar', 0x6b5347);
const TUSK_BASE = paint('ashlar', 0xd9cbb8);
const TUSK_EDGE = paint('ashlar', 0xf2e8d8);
const HOOF_DARK = paint('ashlar', 0x241d19);

const EYE_AMBER = 0xf4c244;
const EYE_AMBER_RIM = 0xe8b238;
const EYE_GLINT = 0xf5f7fa;
const EYE_PUPIL = 0x17100c;

const ORAL_GUM = 0x9e4c4e;
const ORAL_PALATE = 0xb56062;
const ORAL_TONGUE = 0xc96e70;

/* ============================================================================
 * 2. Charging Woodland Ungulate Motion Profile, 4-Hoof Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: 'warm_amber',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.198, -0.044, 0.11]),
      max: Object.freeze([-0.11, 0.088, 0.242]),
    }),
    center: Object.freeze([-0.165, 0.022, 0.198]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'HorizontalRect',
    irisHex: 0xe89c28,
    eyelidHex: 0x3a2e28,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.132, -0.044, 0.11]),
      max: Object.freeze([0.22, 0.088, 0.242]),
    }),
    center: Object.freeze([0.187, 0.022, 0.198]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'HorizontalRect',
    irisHex: 0xe89c28,
    eyelidHex: 0x3a2e28,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'tusk_gore',
  emergentActions: Object.freeze(['snout_root_soil', 'dust_bathe', 'hoof_paw_ground', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.8,
  sway: 0.062,
  lateral: 0.025,
  counter: 0.055,
  tailLag: 0.34,
  crestLag: 0.16,
  breathHz: 0.54,
  breath: 0.012,
  curiosity: 0.28,
  windup: 0.28,
  strike: 0.12,
  recovery: 0.3,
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

// Cloven hooves pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.022 = -0.066m)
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
      id: 'iron_crest',
      bone: 'torso',
      at: Object.freeze([
        0,
        Number((20 * VOXEL_SIZE).toFixed(5)),
        Number((12 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Heavy-Shouldered Splitwood Boar Axial Profile
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-28, 25.0, 7.4, 8.0],
  [-20, 27.2, 11.6, 10.8],
  [-8, 28.8, 13.4, 12.2],
  [6, 30.6, 14.8, 13.8],
  [18, 31.2, 14.2, 13.6],
  [27, 29.4, 11.4, 11.4],
  [35, 27.8, 9.8, 9.8],
  [43, 25.2, 6.8, 7.0],
  [49, 23.8, 4.8, 4.8],
]);

const MOUTH_LIP = (z) => 22.8 - Math.max(0, (z - 36) * 0.1);

function shadeSplitwoodBoar(x, y, z, v, u) {
  // Broad flat rooting nose disc
  if (z >= 48) {
    return SNOUT_LEATHER(x, y, z);
  }
  // Iron-grey dorsal bristle base strip running from brow down spine
  if (v > 0.62 && Math.abs(u) < 0.36 && z >= -24 && z <= 40) {
    return ((x + z) & 1) === 0 ? IRON_MANE_MID(x, y, z) : IRON_MANE_DARK(x, y, z);
  }
  // Heavy layered bark-brown shoulder armor plates over hunched shoulders
  if (v > 0.12 && z >= 2 && z <= 28 && Math.abs(u) > 0.35) {
    const seam = Math.abs((z - Math.round(Math.abs(x) * 0.3)) % 6);
    if (seam === 0) return SHOULDER_RIDGE(x, y, z);
    return SHOULDER_BARK(x, y, z);
  }
  // Muddy loam-brown underbelly
  if (v < -0.48) {
    return BELLY_LOAM(x, y, z);
  }
  // Coarse deep-brown woodland hide with subtle bristle striations
  if (Math.abs(u) > 0.5 && ((z + Math.round(y * 0.4)) % 5) === 0) {
    return HIDE_WARM(x, y, z);
  }
  return v > 0.25 ? HIDE_DARK(x, y, z) : HIDE_MID(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Iron-Needle Mane, Axe-Blade Tusks, Hooves)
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

function addIronNeedleManeCluster(point, z, yBase, height, halfSpread) {
  // Center towering steel-needle spine + flanking splayed iron bristles
  for (let dx = -halfSpread; dx <= halfSpread; dx += 2) {
    const sideDrop = Math.abs(dx) * 0.65;
    const h = Math.max(3, Math.round(height - sideDrop));
    const leanX = dx * 0.45;
    fillTaperedTube(
      point,
      dx,
      yBase - Math.abs(dx) * 0.25,
      z,
      dx + leanX,
      yBase + h,
      z - h * 0.38,
      dx === 0 ? 1.5 : 1.15,
      0.55,
      (x, y, pz, t) => {
        if (t > 0.72) return IRON_MANE_TIP(x, y, pz);
        if (t > 0.3) return IRON_MANE_MID(x, y, pz);
        return IRON_MANE_DARK(x, y, pz);
      },
    );
  }
}

function addSplitwoodAxeTusk(point, sx) {
  // Extra-broad, heavy upward-curving axe-blade ivory tusks for splitting timber
  const steps = 26;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = sx * (5.2 + 9.2 * Math.pow(t, 0.78));
    const cy = 22.0 + 14.5 * Math.pow(t, 1.38);
    const cz = 43.0 + 9.5 * Math.sin(t * Math.PI * 0.62);
    // Broad flattened wood-splitting blade profile (wider in z/y, tapered to razor tip)
    const rx = (1.9 - 1.1 * t);
    const ry = (2.4 - 1.3 * t);
    const rz = (2.8 - 1.5 * t) * (t < 0.78 ? 1.15 : 0.7);
    const irx = Math.ceil(rx);
    const iry = Math.ceil(ry);
    const irz = Math.ceil(rz);
    for (let dy = -iry; dy <= iry; dy += 1) {
      for (let dz = -irz; dz <= irz; dz += 1) {
        for (let dx = -irx; dx <= irx; dx += 1) {
          const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
          if (d2 <= 1.0) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const isCuttingEdge = dz > rz * 0.35 || t > 0.55;
            point(px, py, pz, isCuttingEdge ? TUSK_EDGE(px, py, pz) : TUSK_BASE(px, py, pz));
          }
        }
      }
    }
  }
}

function fillClovenBoarHoof(point, footX, footZ) {
  // Stout pastern & twin cloven hooves strictly grounded at y = 0..3
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (dx * dx + dz * dz <= 5) {
        point(footX + dx, 2, footZ + dz, HIDE_DARK(footX + dx, 2, footZ + dz));
        point(footX + dx, 3, footZ + dz, HIDE_MID(footX + dx, 3, footZ + dz));
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let dz = -1; dz <= 3; dz += 1) {
      for (let dx = 1; dx <= 2; dx += 1) {
        const px = footX + s * dx;
        const pz = footZ + dz;
        point(px, 0, pz, HOOF_DARK(px, 0, pz));
        point(px, 1, pz, dz === 3 ? IRON_MANE_DARK(px, 1, pz) : HOOF_DARK(px, 1, pz));
      }
    }
    point(footX + s * 2, 2, footZ - 2, HOOF_DARK(footX + s * 2, 2, footZ - 2));
  }
}

/* ============================================================================
 * 5. Articulated Iron-Mane Splitwood Tusker Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 22.6, 36],
    lip: MOUTH_LIP,
    tip: 47,
    skin: shadeSplitwoodBoar,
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
          n.rotation.x += 0.4;
        } else if (isGore) {
          n.rotation.x -= 0.34 * Math.sin(t * 6.4);
        } else if (isGraze) {
          n.rotation.x += 0.5 + 0.08 * Math.sin(t * 3.0);
        }
      } else if (n.name === 'jaw') {
        n.rotation.x += isGore || clip === 'roar'
          ? 0.42 * (0.5 + 0.5 * Math.sin(t * 7.0))
          : 0.05 * (0.5 + 0.5 * Math.sin(t * 2.0));
      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * 0.14 * Math.sin(t * 3.5 + (s > 0 ? 0.6 : 0));
      } else if (n.name === 'tail') {
        n.rotation.y += (isCharge ? 0.46 : 0.22) * Math.sin(t * (isCharge ? 8.4 : 3.3));
      }
    },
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

  const add = sculptorWithHeadMat(builder);

  // 1. Pelvis: Compact Muscular Rear Haunches with Trailing Iron-Needle Spine
  add('pelvis', 'root', [0, 27, -15], [-14, 15, -30], [14, 46, -1], ({ point, loft }) => {
    loft(BODY_PROFILE, -28, -4, shadeSplitwoodBoar);
    pelvisToTorsoPlug.draw(loft, HIDE_DARK);
    addIronNeedleManeCluster(point, -9, 39, 6, 2);
    addIronNeedleManeCluster(point, -17, 37, 5, 2);
    addIronNeedleManeCluster(point, -24, 34, 4, 0);
  });

  // 2. Torso: Towering Hunched Shoulders with Armored Plates & Erect Iron-Needle Mane
  add('torso', 'pelvis', [0, 29, -4], [-17, 15, -8], [17, 55, 26], ({ point, loft }) => {
    loft(BODY_PROFILE, -4, 22, shadeSplitwoodBoar);
    torsoToPelvisPlug.draw(loft, HIDE_DARK);
    torsoToNeckPlug.draw(loft, HIDE_DARK);

    // Dense erect steel-needle mane crest sweeping back across the hunched shoulders
    addIronNeedleManeCluster(point, 0, 42, 7, 2);
    addIronNeedleManeCluster(point, 7, 44, 9, 4);
    addIronNeedleManeCluster(point, 14, 44, 10, 4);
    addIronNeedleManeCluster(point, 20, 43, 9, 4);
  });

  // 3. Neck: Thick Armored Charging Neck Crowned by Iron Needles
  add('neck', 'torso', [0, 29, 22], [-13, 18, 19], [13, 50, 35], ({ point, loft }) => {
    loft(BODY_PROFILE, 22, 31, shadeSplitwoodBoar);
    neckToTorsoPlug.draw(loft, HIDE_DARK);
    neckToHeadPlug.draw(loft, HIDE_DARK);
    addIronNeedleManeCluster(point, 26, 40, 8, 4);
    addIronNeedleManeCluster(point, 31, 38, 7, 2);
  });

  // 4. Head: Broad Snout, Forehead Iron Crest & Massive Splitwood Axe-Blade Tusks
  add('head', 'neck', [0, 28, 31], [-18, 18, 28], [18, 46, 56], ({ point, loft, clear}) => {
    const isOral = (c) => c === mouth.meta.throat || c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE;
    loft(BODY_PROFILE, 31, 49, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeSplitwoodBoar(x, y, z, v, u) : c;
    });
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, HIDE_DARK);

    // Erect iron-needle crest starting right from the forehead
    addIronNeedleManeCluster(point, 36, 36, 6, 2);
    addIronNeedleManeCluster(point, 41, 32, 4, 0);

    // Broad flat rooting nose disc with dark nostrils
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dy = 21; dy <= 26; dy += 1) {
        if (dx * dx + (dy - 23.5) * (dy - 23.5) <= 10.5) {
          point(dx, dy, 50, SNOUT_LEATHER(dx, dy, 50));
        }
      }
    }
    point(-2, 24, 50, HOOF_DARK(-2, 24, 50));
    point(2, 24, 50, HOOF_DARK(2, 24, 50));

      // Option B recessed eye socket cavity + solid dark backing + 1-vox brow overhang
      for (const _es of [-1, 1]) {
        for (let _ey = 28; _ey <= 29; _ey++) {
          for (let _ez = 39; _ez <= 40; _ez++) {
            for (let _ex = 7; _ex <= 9; _ex++) clear(_es * _ex, _ey, _ez);
            point(_es * 6, _ey, _ez, 0x111014);
          }
          point(_es * 7, _ey, 38, 0x111014);
        }
        for (let _ex = 7; _ex <= 9; _ex++) {
          for (let _ez = 39; _ez <= 40; _ez++) {
            point(_es * _ex, 30, _ez, 0x3a2e28, 'eyelid_skin');
          }
        }
      }
    // Fierce amber eyes tucked beneath bark-brown brow ridges & massive splitwood axe-tusks
    for (const sx of [-1, 1]) {
      for (let z = 36; z <= 41; z += 1) {
        for (let dx = 6; dx <= 9; dx += 1) {
          point(sx * dx, 31, z, SHOULDER_RIDGE(sx * dx, 31, z), 'eyelid_skin');
          point(sx * dx, 30, z, SHOULDER_RIDGE(sx * dx, 30, z), 'eyelid_skin');
          point(sx * dx, 27, z, SHOULDER_RIDGE(sx * dx, 27, z), 'eyelid_skin');
          point(sx * dx, 26, z, SHOULDER_RIDGE(sx * dx, 26, z), 'eyelid_skin');
        }
      }
      for (let dx = 7; dx <= 9; dx += 1) {
        point(sx * dx, 29, 39, EYE_AMBER, 'eye_cornea');
        point(sx * dx, 28, 39, EYE_AMBER_RIM, 'eye_cornea');
        point(sx * dx, 29, 40, EYE_GLINT, 'eye_cornea');
        point(sx * dx, 28, 40, dx === 9 ? EYE_PUPIL : EYE_AMBER, 'eye_cornea');
      }

      // Pair of extra-broad axe-blade upward-curved ivory tusks
      addSplitwoodAxeTusk(point, sx);
    }
    // Interior-only throat bulkhead at z = 36 strictly enclosed inside boar skull
    for (let x = -2; x <= 2; x++) {
      for (let y = 20; y <= 24; y++) point(x, y, 36, mouth.meta.throat);
      point(x, 19, 36, HIDE_DARK(x, 19, 36));
    }
    // Vaulted interior palate (z = 43..44) strictly enclosed beneath snout bridge
    for (let z = 43; z <= 44; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 26 : ax === 1 ? 24 : 23;
        for (let y = 18; y < yRoof; y++) clear(x, y, z);
        if (ax === 0) {
          point(0, yRoof, z, ORAL_PALATE);
          point(0, yRoof + 1, z, HIDE_DARK(0, yRoof + 1, z));
        } else {
          for (let y = yRoof; y <= 26; y++) point(x, y, z, HIDE_DARK(x, y, z));
        }
      }
    }
    for (let z = 45; z <= 47; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 21; y <= 23; y++) clear(x, y, z);
      }
    }
  });

  // 5. Jaw: Heavy Articulated Lower Mandible
  add('jaw', 'head', [0, 22, 36], [-6, 17, 35], [6, 24, 48], ({ point, clear, rod, loft }) => {
    const isOral = (c) => c === mouth.meta.throat || c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE;
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-2.283, 22.6, 36, 3.25], [2.283, 22.6, 36, 3.25]], HIDE_DARK);
    loft(BODY_PROFILE, 36, 47, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeSplitwoodBoar(x, y, z, v, u) : c;
    });
    mouth.dentition({ point }, false);
    // Interior-only cupped tongue trough (z = 43..44) strictly enclosed by boar chin & lower jaw walls
    for (let z = 43; z <= 44; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 0 ? 19 : ax === 1 ? 20 : 22;
        for (let y = yTop + 1; y <= 24; y++) clear(x, y, z);
        point(x, 18, z, HIDE_DARK(x, 18, z));
        if (ax === 0) {
          point(0, yTop, z, ORAL_TONGUE);
        } else {
          for (let y = 19; y <= yTop; y++) point(x, y, z, HIDE_DARK(x, y, z));
        }
      }
    }
    for (let z = 45; z <= 47; z++) {
      point(0, 19, z, HIDE_DARK(0, 19, z));
    }
  });

  // 6. Alert Pointed Woodland Boar Ears (`ear_L`, `ear_R`)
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
          t > 0.6 ? IRON_MANE_DARK(x, y, z) : HIDE_MID(x, y, z),
        );
      },
    );
  }

  // 7. Short Iron-Bristle Tufted Tail (`tail`)
  add('tail', 'pelvis', [0, 26, -28], [-4, 17, -38], [4, 29, -26], ({ point }) => {
    fillTaperedTube(point, 0, 26, -27, 0, 21, -34, 1.8, 1.1, (x, y, z) =>
      HIDE_MID(x, y, z),
    );
    fillTaperedTube(point, 0, 21, -34, 0, 18, -36, 2.0, 1.2, (x, y, z) =>
      IRON_MANE_MID(x, y, z),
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
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 4.5, 3.3, (x, y, z) =>
          y > l.kneeY + 5 ? SHOULDER_BARK(x, y, z) : HIDE_MID(x, y, z),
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
          y < 7 ? BELLY_LOAM(x, y, z) : HIDE_DARK(x, y, z),
        );
      },
    );

    // 8c. Cloven hoof strictly grounded at y = 0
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
  width: 0.84,
  height: 1.2,
  depth: 2.02,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 0.8, y: 1.15, z: 1.96 }),
    offset: Object.freeze({ x: 0, y: 0.58, z: 0.14 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 105000,
  maxTriangles: 74000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([1.65, 1.12, 1.75]),
  targetOffset: Object.freeze([0, 0.56, 0.16]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'temperate_woodland_charger',
  polityId: 'concord_emerald_bough',
  sizeTier: 'large',
  bodySizeM: 2.0,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  sculptMode: 'tusked_charger',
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
  name: '铁鬃裂木猪',
  nameEn: 'Iron-Mane Splitwood Tusker',
  lore: '横行温带橡林的披甲巨猪，颈背簇生铁针般硬鬃，冲锋前必定后蹄刨泥蓄力，侧闪诱其撞树即可卡住巨牙。',
  category: 'creature',
  subCategory: 'armored_boar',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'temperate_woodland',
    'splitwood_boar',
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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
