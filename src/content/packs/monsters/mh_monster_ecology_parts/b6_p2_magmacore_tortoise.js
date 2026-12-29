
function _semWrapRigBones(rigObj, bonePrimaryFn, hexTable, overrideFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const bn = String(bName || '');
      const primary = bonePrimaryFn(bn);
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      const out = sculptFn(g, ...rest);
      if (g && g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          let mk = overrideFn ? overrideFn(bn, rgb) : null;
          if (!mk) {
            let bestDist = Infinity;
            mk = primary;
            const r = (rgb >> 16) & 255, gr = (rgb >> 8) & 255, b = rgb & 255;
            for (let j = 0; j < hexTable.length; j += 1) {
              const hx = hexTable[j][0];
              const dr = r - ((hx >> 16) & 255);
              const dg = gr - ((hx >> 8) & 255);
              const db = b - (hx & 255);
              const d = dr * dr + dg * dg + db * db;
              if (d < bestDist) {
                bestDist = d;
                mk = hexTable[j][1];
              }
            }
          }
          if (mk === 'eye_cornea' || mk === 'eyelid_skin') continue;
          if (mk && mk !== primary) {
            g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
          }
        }
      }
      return out;
    }
  );
  return rigObj;
}

/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_magmacore_tortoise.js
 * Session 5 Phase 2 - Wave P2F29 Seat neon03:
 * `c6_mhe_magmacore_tortoise` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 熔核铁龟 / Magmacore Iron Tortoise.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Colossal volcanic iron-armored tortoise lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` across a high-domed
 *   faceted obsidian-basalt carapace laced with glowing orange-red magma
 *   fissures, volcanic fumarole vents along the dorsal crown, and slag-armored
 *   plastron underside.
 * - Retractable scaly neck (`neck`) and heavy ore-crushing beaked head (`head`)
 *   with articulated snapping lower beak (`jaw`) carved via `oralSculpt`
 *   (`oral: mouth.meta`).
 * - Spiked rocky short tail (`tail_0 -> tail_1`) and four massive columnar
 *   stone-armored pillar legs (`leg_{FL,FR,BL,BR}_{upper,lower}` +
 *   `foot_{FL,FR,BL,BR}`) strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   with heavy quadrupedal `motionFit` (`preset: 'heavy'`).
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
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "chelonian_turtle",
  archetype: "ungulate_quadruped",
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
      eyelidHex: "#4d5c48",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#ffb442",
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
        -0.12,
        0.024,
        0.192
      ],
      "max": [
        -0.096,
        0.072,
        0.24
      ]
    },
    "center": [
      -0.108,
      0.048,
      0.216
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "Round",
    "irisHex": "#ffb442",
    "eyelidHex": 3946550,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb442",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.12,
        0.024,
        0.192
      ],
      "max": [
        0.144,
        0.072,
        0.24
      ]
    },
    "center": [
      0.132,
      0.048,
      0.216
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "Round",
    "irisHex": "#ffb442",
    "eyelidHex": 3946550,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb442",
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


export const ASSET_ID = 'c6_mhe_magmacore_tortoise';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE = 0.024; // 24mm per voxel (~2.15m long, ~1.48m wide, ~1.20m tall)

/* ============================================================================
 * 1. Coherent Obsidian Basalt, Molten Magma Vein & Volcanic Hide Palettes
 * ========================================================================== */

const OBSIDIAN_SHELL = paint('ashlar', 0x262428);
const BASALT_PLATE = paint('ashlar', 0x3b373a);
const IRON_RIM = paint('ashlar', 0x524c4f);
const SLAG_PLASTRON = paint('ashlar', 0x624d42);
const HIDE_ASH = paint('ashlar', 0x4a423e);
const HIDE_DARK = paint('ashlar', 0x322c2a);
const CLAW_IRON = paint('ashlar', 0x1d1b1e);
const MAGMA_CORE = 0xffd23f;
const MAGMA_GLOW = 0xff621a;
const MAGMA_CRUST = 0xb82c12;
const EYE_MOLTEN = 0xffaa18;
const EYE_PUPIL = 0x160a06;

const ORAL_GUM = 0x9e3b2e;
const ORAL_PALATE = 0xb8523e;
const ORAL_TONGUE = 0xd66a44;

/* ============================================================================
 * 2. Heavy Volcanic Tortoise Motion Profile, 4-Pillar Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.144, 0, 0.168]),
      max: Object.freeze([-0.096, 0.096, 0.264]),
    }),
    center: Object.freeze([-0.12, 0.048, 0.216]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'Round',
    irisHex: 0xf07824,
    eyelidHex: 0x3c3836,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0, 0.168]),
      max: Object.freeze([0.168, 0.096, 0.264]),
    }),
    center: Object.freeze([0.144, 0.048, 0.216]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'Round',
    irisHex: 0xf07824,
    eyelidHex: 0x3c3836,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 0.86,
  sway: 0.068,
  lateral: 0.036,
  counter: 0.052,
  tailLag: 0.42,
  crestLag: 0.16,
  breathHz: 0.36,
  breath: 0.011,
  curiosity: 0.18,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.44,
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'backstep',
  'attack_bite',
  'attack_stomp',
  'attack_charge',
  'attack_breath',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Pillar tortoise feet pivots sit at y = 3 voxels, soles strictly at y = 0 (-3 * 0.024 = -0.072m)
const SOLE_Y_M = Number((-3 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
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
        Number((-1.0 * VOXEL_SIZE).toFixed(5)),
        Number((12 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'volcano_vent',
      bone: 'torso',
      at: Object.freeze([
        0,
        Number((24 * VOXEL_SIZE).toFixed(5)),
        Number((2 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous High-Domed Volcanic Tortoise Axial Profile (Rear Shell -> Beaked Head)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-28, 17.0, 9.0, 6.0],
  [-22, 22.0, 18.0, 12.0],
  [-12, 25.0, 22.5, 15.5],
  [0, 26.5, 24.0, 17.5],
  [12, 25.0, 21.5, 15.5],
  [20, 21.5, 15.0, 10.5],
  [26, 17.5, 6.2, 5.4],
  [33, 18.5, 6.0, 5.4],
  [41, 18.5, 6.6, 5.8],
  [48, 17.4, 4.2, 4.2],
]);

const MOUTH_LIP = (z) => 16.6 - Math.max(0, (z - 40) * 0.16);

function shadeMagmaTortoise(x, y, z, v, u) {
  // Armored turtle neck & iron-beaked head (z >= 24)
  if (z >= 24) {
    if (z >= 45) return CLAW_IRON(x, y, z);
    if (v > 0.35) return BASALT_PLATE(x, y, z);
    return (z % 3 === 0) ? HIDE_DARK(x, y, z) : HIDE_ASH(x, y, z);
  }
  // Flat slag-armored plastron belly underside
  if (v < -0.52) {
    return (Math.abs(x) % 5 === 0 || Math.abs(z) % 5 === 0)
      ? HIDE_DARK(x, y, z)
      : SLAG_PLASTRON(x, y, z);
  }
  // Thick faceted iron shell rim skirt
  if (v >= -0.52 && v < -0.22) {
    return IRON_RIM(x, y, z);
  }
  // High-domed obsidian-basalt scutes laced with glowing orange-red magma veins
  const hexA = Math.abs((z + Math.round(x * 0.85)) % 9);
  const hexB = Math.abs((z - Math.round(x * 0.85) + 90) % 9);
  if (hexA === 0 || hexB === 0) {
    return (hexA === 0 && hexB === 0) ? MAGMA_CORE : MAGMA_GLOW;
  }
  if (hexA === 1 || hexB === 1) {
    return MAGMA_CRUST;
  }
  return ((Math.floor(z / 9) + Math.floor(x / 9)) & 1) === 0
    ? OBSIDIAN_SHELL(x, y, z)
    : BASALT_PLATE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Volcanic Vents, Tapered Tubes, Pillar Elephantine Feet)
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

function addVolcanicVent(point, cx, yBase, cz, height, rBottom, rTop) {
  for (let h = 0; h <= height; h += 1) {
    const u = h / Math.max(1, height);
    const rOuter = rBottom + (rTop - rBottom) * u;
    const rInner = Math.max(1.1, rOuter - 1.8);
    const ir = Math.ceil(rOuter);
    const py = yBase + h;
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOuter) continue;
        if (d < rInner && h >= height - 2) {
          // Glowing molten vent core inside crater lip
          if (h === height - 2) {
            point(cx + dx, py, cz + dz, d < rInner * 0.55 ? MAGMA_CORE : MAGMA_GLOW);
          }
          continue;
        }
        const isRimGlow = h === height && d <= rInner + 0.8;
        const col = isRimGlow
          ? MAGMA_CRUST
          : ((dx + dz + h) & 2) === 0
            ? OBSIDIAN_SHELL(cx + dx, py, cz + dz)
            : BASALT_PLATE(cx + dx, py, cz + dz);
        point(cx + dx, py, cz + dz, col);
      }
    }
  }
}

function fillPillarTortoiseFoot(point, footX, footZ) {
  // Massive round columnar elephantine tortoise foot strictly grounded at y = 0..3
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 4.8) {
        for (let y = 0; y <= 3; y += 1) {
          const isArmorScale = d > 3.6 && y >= 1;
          const col = isArmorScale
            ? BASALT_PLATE(footX + dx, y, footZ + dz)
            : y === 0
              ? HIDE_DARK(footX + dx, y, footZ + dz)
              : HIDE_ASH(footX + dx, y, footZ + dz);
          point(footX + dx, y, footZ + dz, col);
        }
      }
    }
  }
  // Three blunt armored rock-nails projecting forward at y = 0..1
  for (const dx of [-3, 0, 3]) {
    for (let dz = 4; dz <= 6; dz += 1) {
      point(footX + dx, 0, footZ + dz, CLAW_IRON(footX + dx, 0, footZ + dz));
      if (dz <= 5) {
        point(footX + dx, 1, footZ + dz, CLAW_IRON(footX + dx, 1, footZ + dz));
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Magmacore Iron Tortoise Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 16.4, 39],
    lip: MOUTH_LIP,
    tip: 47,
    skin: shadeMagmaTortoise,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -4, 1, 0.16, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -4, -1, 0.16, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 22, 1, 0.18, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 22, -1, 0.18, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 34, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 34, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 40, tip: 48 },
    limits: {
      leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-1.1, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
      leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-1.1, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
      leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
      leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
    },
    solve(n, t, clip) {
      const isRetract = clip === 'sleep' || clip === 'hit_flinch' || clip === 'special';
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'roar' || clip === 'attack_breath';
      const isStomp = clip === 'attack_stomp';

      if (n.name === 'neck') {
        if (isRetract) {
          // Retract head/neck safely toward armored iron carapace
          n.position.z -= 0.14 * (clip === 'special' ? 0.5 + 0.5 * Math.sin(t * 3.0) : 1.0);
        } else if (isBite) {
          n.position.z += 0.08 * Math.max(0, Math.sin(t * 5.2));
          n.rotation.x -= 0.14 * Math.sin(t * 5.2);
        }
      } else if (n.name === 'jaw') {
        n.rotation.x += isBite
          ? 0.44 * (0.5 + 0.5 * Math.sin(t * 6.0))
          : 0.04 * (0.5 + 0.5 * Math.sin(t * 1.4));
      } else if (n.name === 'torso' && isStomp) {
        n.rotation.x -= 0.22 * Math.max(0, Math.sin(t * 4.2));
      } else if (n.name === 'tail_0') {
        n.rotation.y += 0.18 * Math.sin(t * 2.2);
      } else if (n.name === 'tail_1') {
        n.rotation.y += 0.26 * Math.sin(t * 2.2 - 0.5);
      }
    },
  });
  _semWrapRigBones(builder, (b) => (b === 'torso' || b === 'pelvis') ? 'stone' : 'scale', [[0x262428, 'stone'], [0x3b373a, 'stone'], [0x524c4f, 'stone'], [0x624d42, 'stone'], [0x4a423e, 'scale'], [0x322c2a, 'scale'], [0x1d1b1e, 'plaster'], [0xffd23f, 'emissive_rune'], [0xff621a, 'emissive_rune'], [0xb82c12, 'emissive_rune'], [0x9e3b2e, 'skin_living'], [0xb8523e, 'skin_living'], [0xd66a44, 'skin_living']], null);

  const add = sculptor(builder);
  const addEye = (name, parent, pivot, lo, hi, fn) =>
    builder.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          if (!c) g.clear(ix, iy, iz);
          else g.set(ix, iy, iz, c, mat);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // 1. Pelvis: Rear High-Domed Obsidian Carapace & Posterior Magma Cracks
  add('pelvis', 'root', [0, 22, -14], [-25, 10, -30], [25, 44, 0], ({ point, loft }) => {
    loft(BODY_PROFILE, -28, -4, shadeMagmaTortoise);
    pelvisToTorsoPlug.draw(loft, BASALT_PLATE);
    // Rear twin secondary fumarole chimneys
    addVolcanicVent(point, -9, 36, -13, 5, 4.2, 2.8);
    addVolcanicVent(point, 9, 36, -13, 5, 4.2, 2.8);
  });

  // 2. Torso: Main Colossal Volcanic Carapace Dome & Central Magmacore Crater Vent
  add('torso', 'pelvis', [0, 24, -4], [-26, 9, -8], [26, 51, 25], ({ point, loft }) => {
    loft(BODY_PROFILE, -4, 22, shadeMagmaTortoise);
    torsoToPelvisPlug.draw(loft, BASALT_PLATE);
    torsoToNeckPlug.draw(loft, BASALT_PLATE);

    // Primary towering dorsal volcanic chimney with glowing molten core
    addVolcanicVent(point, 0, 41, 2, 8, 6.2, 4.0);
    // Armored lateral volcanic ridge spurs flanking the carapace rim
    for (const sx of [-1, 1]) {
      for (const zSp of [-2, 8, 16]) {
        for (let i = 1; i <= 3; i += 1) {
          const px = sx * (21 + i);
          point(px, 21, zSp, i === 3 ? IRON_RIM(px, 21, zSp) : OBSIDIAN_SHELL(px, 21, zSp));
          if (i <= 2) point(px, 20, zSp, BASALT_PLATE(px, 20, zSp));
        }
      }
    }
  });

  // 3. Neck: Thick Scaly Retractable Volcanic Tortoise Neck
  const neckMinZ = Math.min(22, neckToTorsoPlug.from ?? 22);
  add('neck', 'torso', [0, 18, 22], [-8, 12, neckMinZ - 4], [8, 26, 36], ({ loft, point }) => {
    loft(BODY_PROFILE, 22, 34, shadeMagmaTortoise);
    neckToTorsoPlug.draw(loft, HIDE_ASH);
    neckToHeadPlug.draw(loft, HIDE_ASH);
    const [cy, rx, ry] = BODY_PROFILE(neckMinZ);
    const caps = [[ neckMinZ - 1, 0.84 ], [ neckMinZ - 2, 0.58 ], [ neckMinZ - 3, 0.28 ]];
    for (const [cz, sc] of caps) {
      const crx = Math.max(1, rx * sc);
      const cry = Math.max(1, ry * sc);
      for (let x = -Math.floor(crx); x <= Math.floor(crx); x++) {
        const dy = cry * Math.sqrt(Math.max(0, 1 - (x / crx) ** 2));
        for (let y = Math.ceil(cy - dy); y <= Math.floor(cy + dy); y++) {
          const c = shadeMagmaTortoise(x, y, cz, (y - cy) / cry, x / crx);
          if (c != null) point(x, y, cz, c);
        }
      }
    }
  });

  // 4. Head: Heavy Armored Ore-Crushing Tortoise Head, Cheek Horns & Upper Beak
  addEye('head', 'neck', [0, 18, 34], [-9, 12, 32], [9, 26, 50], ({ point, loft }, setMat) => {
    loft(BODY_PROFILE, 34, 48, (x, y, z, v, u, depth) => {
      if (z >= 42 && z <= 45 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 19 : ax === 1 ? 17 : 16;
        if (y < yRoof) return null;
        if (ax === 0 && y === yRoof) return mouth.meta.palate;
        return shadeMagmaTortoise(x, y, z, v, u);
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === ORAL_PALATE || c === ORAL_GUM) {
        return shadeMagmaTortoise(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, HIDE_ASH);
    for (let z = 42; z <= 45; z++) {
      point(0, 19, z, mouth.meta.palate);
      point(0, 20, z, BASALT_PLATE(0, 20, z));
      for (const s of [-1, 1]) {
        for (let y = 17; y <= 19; y++) point(s, y, z, HIDE_ASH(s, y, z));
        for (let y = 16; y <= 19; y++) point(s * 2, y, z, HIDE_ASH(s * 2, y, z));
      }
    }
    point(0, 19, 46, CLAW_IRON(0, 19, 46));
    for (let x = -2; x <= 2; x++) {
      for (let y = 14; y <= 18; y++) point(x, y, 39, mouth.meta.throat);
      point(x, 13, 39, HIDE_DARK(x, 13, 39));
    }
    for (const s of [-1, 1]) {
      for (let y = 14; y <= 18; y++) point(s * 3, y, 39, HIDE_ASH(s * 3, y, 39));
    }

    // Armored occipital cheek horns & glowing molten eyes
    for (const sx of [-1, 1]) {
      fillTaperedTube(point, sx * 5, 20, 36, sx * 8, 22, 32, 2.0, 0.9, (x, y, z) =>
        OBSIDIAN_SHELL(x, y, z),
      );
      for (let y = 18; y <= 21; y++) {
        for (let z = 41; z <= 44; z++) {
          const isCore = y >= 19 && y <= 20 && z >= 42 && z <= 43;
          if (isCore) {
            setMat(sx * 6, y, z, 0, 0);
            setMat(sx * 5, y, z, (y === 20 && z === 43) ? EYE_PUPIL : EYE_MOLTEN, 'eye_luminous');
          } else if (y === 21 || y === 18 || z === 41 || z === 44) {
            setMat(sx * 5, y, z, HIDE_ASH, 'eyelid_skin');
            setMat(sx * 6, y, z, HIDE_ASH, 'eyelid_skin');
          }
        }
      }
    }
    // Sharp hooked iron upper beak tip curving downward
    for (let dx = -1; dx <= 1; dx += 1) {
      point(dx, 16, 48, CLAW_IRON(dx, 16, 48));
      point(dx, 15, 48, CLAW_IRON(dx, 15, 48));
    }
  });

  // 5. Jaw: Heavy Articulated Ore-Crushing Lower Beak
  add('jaw', 'head', [0, 16, 39], [-6, 11, 38], [6, 18, 48], ({ point, rod, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-2.274, 16.4, 39, 2.25], [2.274, 16.4, 39, 2.25]], HIDE_DARK(0, 16, 39));
    loft(BODY_PROFILE, 39, 47, (x, y, z, v, u, depth) => {
      if (z >= 42 && z <= 45 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const troughY = ax === 2 ? 16 : 14;
        if (y > troughY) return null;
        if (ax === 0 && y === 14) return mouth.meta.tongue;
        return shadeMagmaTortoise(x, y, z, v, u);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === ORAL_TONGUE || c === ORAL_GUM) return shadeMagmaTortoise(x, y, z, v, u);
      return c;
    });
    for (let z = 42; z <= 45; z++) {
      point(0, 13, z, HIDE_DARK(0, 13, z));
      point(0, 14, z, mouth.meta.tongue);
      for (const s of [-1, 1]) {
        point(s, 13, z, HIDE_DARK(s, 13, z));
        point(s, 14, z, HIDE_DARK(s, 14, z));
        for (let y = 13; y <= 16; y++) point(s * 2, y, z, HIDE_ASH(s * 2, y, z));
      }
    }
    point(0, 14, 46, CLAW_IRON(0, 14, 46));
    mouth.dentition({ point }, false);
  });

  // 6. Short Spiked Basalt Tail (`tail_0 -> tail_1`)
  add('tail_0', 'pelvis', [0, 14, -27], [-6, 9, -37], [6, 20, -25], ({ point }) => {
    fillTaperedTube(point, 0, 14, -26, 0, 12, -35, 4.4, 3.0, (x, y, z) =>
      z % 3 === 0 ? OBSIDIAN_SHELL(x, y, z) : HIDE_ASH(x, y, z),
    );
    // Dorsal rock spur
    for (let y = 16; y <= 19; y += 1) {
      point(0, y, -31, y === 19 ? IRON_RIM(0, y, -31) : OBSIDIAN_SHELL(0, y, -31));
    }
  });

  add('tail_1', 'tail_0', [0, 12, -35], [-5, 8, -44], [5, 17, -33], ({ point }) => {
    fillTaperedTube(point, 0, 12, -34, 0, 11, -43, 3.0, 1.2, (x, y, z) =>
      z <= -41 ? IRON_RIM(x, y, z) : BASALT_PLATE(x, y, z),
    );
    for (let y = 14; y <= 16; y += 1) {
      point(0, y, -38, OBSIDIAN_SHELL(0, y, -38));
    }
  });

  // 7. Four Massive Columnar Stone-Armored Pillar Legs (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', hipX: -16, hipY: 16, hipZ: 14, kneeX: -20, kneeY: 10, kneeZ: 16, footX: -20, footZ: 17 },
    { key: 'FR', parent: 'torso', hipX: 16, hipY: 16, hipZ: 14, kneeX: 20, kneeY: 10, kneeZ: 16, footX: 20, footZ: 17 },
    { key: 'BL', parent: 'pelvis', hipX: -16, hipY: 16, hipZ: -15, kneeX: -20, kneeY: 10, kneeZ: -16, footX: -20, footZ: -16 },
    { key: 'BR', parent: 'pelvis', hipX: 16, hipY: 16, hipZ: -15, kneeX: 20, kneeY: 10, kneeZ: -16, footX: 20, footZ: -16 },
  ];

  for (const l of legDefs) {
    // 7a. Upper armored pillar thigh
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [Math.min(l.hipX, l.kneeX) - 6, l.kneeY - 4, Math.min(l.hipZ, l.kneeZ) - 6],
      [Math.max(l.hipX, l.kneeX) + 6, l.hipY + 6, Math.max(l.hipZ, l.kneeZ) + 6],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 5.4, 4.8, (x, y, z) =>
          ((x + y) & 2) === 0 ? BASALT_PLATE(x, y, z) : HIDE_ASH(x, y, z),
        );
      },
    );

    // 7b. Lower armored pillar shin with obsidian knee plates
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [Math.min(l.kneeX, l.footX) - 6, 2, Math.min(l.kneeZ, l.footZ) - 6],
      [Math.max(l.kneeX, l.footX) + 6, l.kneeY + 4, Math.max(l.kneeZ, l.footZ) + 6],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 4.8, 4.5, (x, y, z) =>
          (y % 3 === 0) ? OBSIDIAN_SHELL(x, y, z) : BASALT_PLATE(x, y, z),
        );
      },
    );

    // 7c. Massive elephantine rock-nailed pillar foot strictly grounded at y = 0
    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 6, 0, l.footZ - 6],
      [l.footX + 6, 4, l.footZ + 8],
      ({ point }) => {
        fillPillarTortoiseFoot(point, l.footX, l.footZ);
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
  width: 1.48,
  height: 1.2,
  depth: 2.25,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.44, y: 1.18, z: 2.2 }),
    offset: Object.freeze({ x: 0, y: 0.59, z: 0.05 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 130000,
  maxTriangles: 92000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([1.95, 1.45, 2.05]),
  targetOffset: Object.freeze([0, 0.52, 0.05]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'volcanic_magma_megafauna',
  polityId: 'neutral_cinder_caldera',
  sizeTier: 'colossal_megafauna',
  bodySizeM: 2.2,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'lithovore',
  sculptMode: 'magmacore_tortoise',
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
  name: '熔核铁龟',
  nameEn: 'Magmacore Iron Tortoise',
  lore: '缓行于深层熔岩河岸啃食铁矿，甲缝喷涌热浪，待其缩壳蓄热后攻击背顶气孔可震露熔核。',
  category: 'creature',
  subCategory: 'armored_tortoise',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'c6_mh_monster_ecology',
    'magmacore_tortoise',
    'tortoise',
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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
