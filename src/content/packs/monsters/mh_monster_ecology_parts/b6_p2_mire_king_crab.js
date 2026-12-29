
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
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_mire_king_crab.js
 * S5_PHASE2 Wave P2F29 Seat neon04:
 * `c6_mhe_mire_king_crab` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 沼泥蟹王 / Mire Carapace King Crab.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier giant mire crustacean lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) with a high-domed spiny dark-umber and moss-mottled mudstone carapace
 *   (`body`), serrated anterolateral armor rims, and towering articulated twin eyestalks
 *   (`eyestalk_L`, `eyestalk_R`) with luminous amber compound eyes.
 * - Heavy articulated buccal mandibles (`head` + `jaw` via `oralSculpt`, `oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`, `mouth.dentition`) with sealed rear buccal wall.
 * - Asymmetric giant pincer chelae: massive left serrated hammer-crusher claw
 *   (`arm_L_upper -> claw_L`, breakable crusher chela) paired with a sleeker right shearing
 *   cutter claw (`arm_R_upper -> claw_R`), supporting heavy overhead claw-slam attacks.
 * - Four pairs of thick spiny multi-segment walking legs (`leg_{L,R}{1..4}_upper -> lower`)
 *   strictly flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints`
 *   (`jointLimits`), `motionFit` (`preset: 'heavy'`), and sideways scuttle gait kinematics.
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
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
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
      eyelidHex: "#5a4438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2c852",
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
        0.384,
        0.352
      ],
      "max": [
        -0.256,
        0.48,
        0.416
      ]
    },
    "center": [
      -0.272,
      0.432,
      0.384
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": 5391928,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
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
        0.384,
        0.352
      ],
      "max": [
        0.32,
        0.48,
        0.416
      ]
    },
    "center": [
      0.304,
      0.432,
      0.384
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": 5391928,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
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


export const ASSET_ID = 'c6_mhe_mire_king_crab';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE_M = 0.032; // 3.2cm per voxel (~1.05m tall spiny carapace, ~2.1m leg span)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ============================================================================
 * 1. Mire Carapace King Crab Palette (Dark Umber Chitin, Bog Moss, Calcified Spines)
 * ========================================================================== */

const PAL = Object.freeze({
  shellUmber: paint('ashlar', 0x4e3629),
  shellDark: paint('ashlar', 0x33221a),
  shellRidge: paint('ashlar', 0x6b4a34),
  shellRust: paint('ashlar', 0x7c4328),
  mossDark: paint('fur', 0x3d5432),
  mossBright: paint('fur', 0x5c7a44),
  mudCrust: paint('plaster', 0x5c5346),
  underCore: paint('ashlar', 0x3d2c22),
  plastron: paint('plaster', 0xb8a88c),
  plastronShadow: paint('plaster', 0x8f7f66),
  spineBone: paint('plaster', 0xc9bfa8),
  legUpper: paint('ashlar', 0x5c3c29),
  legBand: paint('ashlar', 0x382419),
  legLower: paint('ashlar', 0x754b32),
  legTip: paint('ashlar', 0x261a14),
  clawCrusher: paint('ashlar', 0x6e3522),
  clawHighlight: paint('ashlar', 0x944a2e),
  clawDark: paint('ashlar', 0x422117),
  clawTooth: paint('plaster', 0xdfd5be),
  stalkArmor: paint('ashlar', 0x6b4d38),
  eyeAmber: paint('glaze', 0xf59e0b),
  eyePupil: 0x161210,
  eyeGlint: 0xfef08a,
  throat: 0x351d29,
  palate: 0x7d3a42,
  gum: 0x2e2420,
  tongue: 0xc2656c,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Heavy Crustacean Contact Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Compound', nocturnalDilate: 0.15, nightGlow: 0.1, moodTint: 'amber_chitin' });

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.32, 0.32, 0.32]),
      max: Object.freeze([-0.224, 0.512, 0.448]),
    }),
    center: Object.freeze([-0.272, 0.432, 0.4]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.032,
    pupilShape: 'Compound',
    irisHex: 0xd49630,
    eyelidHex: 0x524638,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.256, 0.32, 0.32]),
      max: Object.freeze([0.352, 0.512, 0.448]),
    }),
    center: Object.freeze([0.304, 0.432, 0.4]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.032,
    pupilShape: 'Compound',
    irisHex: 0xd49630,
    eyelidHex: 0x524638,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MIRE_CRAB_MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.65,
  sway: 0.052,
  lateral: 0.058,
  counter: 0.036,
  tailLag: 0.22,
  crestLag: 0.16,
  breathHz: 0.42,
  breath: 0.008,
  curiosity: 0.2,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.38,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

export const MIRE_CRAB_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_claw_l',
  'attack_claw_r',
  'roar',
  'graze',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MIRE_CRAB_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.18], rz: [-0.12, 0.12] }),
  eyestalk_L: jointLimits('eyestalk_L', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.32, 0.32] }),
  eyestalk_R: jointLimits('eyestalk_R', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.32, 0.32] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.62, 0.72], ry: [-0.65, 0.65], rz: [-0.48, 0.48] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.56, 0.64], ry: [-0.65, 0.65], rz: [-0.48, 0.48] }),
});

// High-domed spiny mire king crab carapace + heavy buccal mandibles [z, centreY, rx, ry]
const MIRE_CRAB_SECTIONS = axialProfile([
  [-17, 13.0, 10.2, 5.4],
  [-10, 14.8, 18.6, 8.2],
  [-1, 15.6, 20.4, 9.4],
  [6, 15.2, 15.2, 9.2],
  [11, 15.0, 9.6, 8.8],
  [16, 14.4, 7.6, 7.6],
  [20, 13.6, 5.0, 5.0],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const MIRE_CRAB_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower']),
      at: Object.freeze([-5 * VOXEL_SIZE_M, -14 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower']),
      at: Object.freeze([5 * VOXEL_SIZE_M, -14 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower']),
      at: Object.freeze([-5 * VOXEL_SIZE_M, -14 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower']),
      at: Object.freeze([5 * VOXEL_SIZE_M, -14 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.24]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Mud-Crusted Carapace & Moss Shading Helpers
 * ========================================================================== */

function shadeMireCarapace(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.6) return PAL.underCore;
  const ax = Math.abs(x);
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Dirty ochre-ivory ventral plastron
  if (v < -0.34) {
    return n > 0.4 ? PAL.plastron : PAL.plastronShadow;
  }
  // Sculpted H-shaped armored carapace grooves & cardiac ridges
  if (v > 0.42 && (Math.abs(z + 2) <= 1 || (Math.abs(ax - 6) <= 1 && z >= -9 && z <= 4))) {
    return PAL.shellDark;
  }
  // Encrusted bog moss & lichen patches on upper carapace slopes
  const mossPatch = hash3((x + 17) >> 2, (y + 3) >> 2, (z + 11) >> 2);
  if (v > 0.22 && mossPatch > 0.64) {
    return n > 0.5 ? PAL.mossBright : PAL.mossDark;
  }
  // Hardened mire mudstone crust flecks
  if (v > 0.35 && n > 0.78) return PAL.mudCrust;
  if (v > 0.2) return n > 0.48 ? PAL.shellRust : PAL.shellRidge;
  return n > 0.42 ? PAL.shellUmber : PAL.shellDark;
}

function shadeMireMouthpart(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 11) return PAL.plastronShadow;
  if (z >= 17) return n > 0.45 ? PAL.shellRidge : PAL.plastron;
  return n > 0.45 ? PAL.shellUmber : PAL.shellDark;
}

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

/* ============================================================================
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 13, 2];
  const mouth = oralSculpt(MIRE_CRAB_SECTIONS, {
    hinge: jawHinge,
    lip: () => 14,
    tip: 20,
    baleen: false,
    skin: shadeMireMouthpart,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'arachnid', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: MIRE_CRAB_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MIRE_CRAB_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MIRE_CRAB_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? MIRE_CRAB_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isScuttle = clip === 'walk' || clip === 'run';
      const isLeftSlam = clip === 'attack' || clip === 'attack_claw_l' || clip === 'special';
      const isRightSnap = clip === 'attack_claw_r' || clip === 'attack' || clip === 'special';

      // Sideways crab scuttle gait across all 4 pairs of spiny walking legs
      if (n.name.startsWith('leg_')) {
        const isLeft = n.name.includes('_L');
        const idx = Number(n.name.charAt(5) || 1);
        const s = isLeft ? -1 : 1;
        const speed = clip === 'run' ? 10.5 : 7.0;
        const phase = t * speed + idx * 1.45 + (isLeft ? 0 : Math.PI);
        if (isScuttle) {
          if (n.name.endsWith('_upper')) {
            n.rotation.z += s * (0.17 * Math.sin(phase));
            n.rotation.y += 0.13 * Math.cos(phase);
          } else if (n.name.endsWith('_lower')) {
            n.rotation.z += s * (-0.19 * Math.max(0, Math.sin(phase)));
          }
        }
      }

      // Massive left hammer-crusher claw slam & right shearing cutter snap
      if (n.name === 'arm_L_upper') {
        const slam = isLeftSlam ? Math.sin(t * 7.2) : 0.08 * Math.sin(t * 2.1);
        n.rotation.x = isLeftSlam ? -0.45 + 0.58 * slam : -0.1 + 0.05 * slam;
        n.rotation.y = isLeftSlam ? -0.22 * slam : -0.06 * Math.sin(t * 1.8);
      }
      if (n.name === 'arm_R_upper') {
        const snap = isRightSnap ? Math.sin(t * 8.6 + 0.7) : 0.08 * Math.sin(t * 2.3 + 1.0);
        n.rotation.x = isRightSnap ? -0.32 + 0.28 * snap : -0.08 + 0.05 * snap;
        n.rotation.y = isRightSnap ? 0.26 * snap : 0.06 * Math.sin(t * 2.0);
      }
      if (n.name === 'claw_L') {
        n.rotation.y = isLeftSlam ? -0.32 * Math.sin(t * 8.8) : -0.06 * Math.sin(t * 2.4);
      }
      if (n.name === 'claw_R') {
        n.rotation.y = isRightSnap ? 0.36 * Math.sin(t * 10.4) : 0.07 * Math.sin(t * 2.8);
      }

      // Towering eyestalk alertness
      if (n.name === 'eyestalk_L' || n.name === 'eyestalk_R') {
        const s = n.name === 'eyestalk_L' ? -1 : 1;
        n.rotation.z = s * (0.09 * Math.sin(t * 2.2 + s));
      }
    },
  });
  _semWrapRigBones(rigHandle, (b) => 'scale', [[0x4e3629, 'scale'], [0x33221a, 'scale'], [0x6b4a34, 'scale'], [0x7c4328, 'scale'], [0x5c5346, 'scale'], [0x3d2c22, 'scale'], [0xb8a88c, 'scale'], [0x8f7f66, 'scale'], [0x5c3c29, 'scale'], [0x382419, 'scale'], [0x754b32, 'scale'], [0x261a14, 'scale'], [0x6e3522, 'scale'], [0x944a2e, 'scale'], [0x422117, 'scale'], [0x6b4d38, 'scale'], [0x3d5432, 'foliage'], [0x5c7a44, 'foliage'], [0xc9bfa8, 'plaster'], [0xdfd5be, 'plaster'], [0x351d29, 'skin_living'], [0x7d3a42, 'skin_living'], [0x2e2420, 'skin_living'], [0xc2656c, 'skin_living']], null);

  const part = sculptor(rigHandle);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    rigHandle.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // --------------------------------------------------------------------------
  // 1. HIGH-DOMED SPINY MUD-CRUSTED CARAPACE (`body` on `root`)
  // --------------------------------------------------------------------------
  part(
    'body',
    'root',
    [0, 15, -4],
    [evenLo(-25), evenLo(6), evenLo(-20)],
    [25, 31, 12],
    ({ point, loft, rod }) => {
      loft(MIRE_CRAB_SECTIONS, -17, 9, (x, y, z, v, u, depth) =>
        shadeMireCarapace(x, y, z, v, u, depth)
      );

      // Towering dorsal carapace armor spikes (Monster-Hunter silhouette)
      const dorsalSpines = [
        [0, 24, -4, 0, 29.5, -6, 1.9],
        [-7, 23, -3, -9.5, 28.0, -5, 1.7],
        [7, 23, -3, 9.5, 28.0, -5, 1.7],
        [-11, 21, 2, -14.2, 25.5, 1, 1.5],
        [11, 21, 2, 14.2, 25.5, 1, 1.5],
        [-6, 21, -11, -8.2, 25.5, -13.5, 1.5],
        [6, 21, -11, 8.2, 25.5, -13.5, 1.5],
      ];
      for (const [x0, y0, z0, x1, y1, z1, r0] of dorsalSpines) {
        rod(
          [
            [x0, y0, z0, r0],
            [x1, y1, z1, 0.7],
          ],
          (x, y) => (y >= y1 - 2 ? PAL.spineBone : PAL.shellDark)
        );
      }

      // Serrated anterolateral carapace margin spikes
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const sz = -7 + i * 4;
          const sx = s * (19 + (i === 1 || i === 2 ? 2 : 0));
          rod(
            [
              [sx - s * 2, 15, sz, 1.6],
              [sx + s * 2.5, 16.5, sz + 1.5, 0.7],
            ],
            (x) => (Math.abs(x) >= Math.abs(sx) + 1 ? PAL.spineBone : PAL.shellRidge)
          );
        }
      }

      // Thick bog-moss tufts clinging to rear carapace crest
      for (const [mx, my, mz] of [[-5, 23, -8], [4, 24, -6], [10, 20, -4]]) {
        fillEllipsoid(point, mx, my, mz, 2.2, 1.4, 2.2, (x, y, z) =>
          hash3(x, y, z) > 0.45 ? PAL.mossBright : PAL.mossDark
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 2. ANTERIOR CARAPACE & UPPER BUCCAL MANDIBLE SHIELD (`head` on `body`)
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(MIRE_CRAB_SECTIONS, 2, -1, 0.32, 2);
  partEye(
    'head',
    'body',
    [0, 14, 2],
    [evenLo(-21), evenLo(5), evenLo(Math.min(-6, headPlug.from))],
    [21, 31, 23],
    ({ point, loft, rod }, setMat) => {
      headPlug.draw(loft, PAL.underCore);
      // Generous solid posterior buccal housing behind & below jaw hinge (zero throat leaks/tears)
      fillEllipsoid(point, 0, 13.5, 1.0, 12.2, 8.8, 7.6, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(MIRE_CRAB_SECTIONS, 2, 20, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 20) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeMireCarapace(x, y, z, v, u, depth);
      });

      mouth.dentition({ point }, true);

      // Serrated calcified rostrum horns jutting between eye sockets
      for (const rx of [-4, 0, 4]) {
        rod(
          [
            [rx, 19.5, 14.5, 1.3],
            [rx, 20.5, 18.0, 0.6],
          ],
          (x, y, z) => (z >= 17 ? PAL.spineBone : PAL.shellRidge)
        );
      }
      // Twin stalked compound eyes folded onto head (keeps drawCalls <= 24, Option B recessed)
      for (const s of [-1, 1]) {
        const ex = s * 7;
        rod(
          [
            [ex, 19.5, 12.0, 1.6],
            [ex + s * 1.5, 26.5, 13.5, 1.3],
          ],
          PAL.stalkArmor
        );
        const bx = ex + s * 2;
        for (let dx = -1; dx <= 1; dx++) {
          for (let y = 24; y <= 29; y++) {
            for (let z = 12; z <= 15; z++) {
              const isCore = dx === 0 && y >= 26 && y <= 28 && z >= 13 && z <= 14;
              if (isCore) {
                const col = (y === 28 && z === 14) ? PAL.eyeGlint
                  : (y === 27 && z === 14 ? PAL.eyePupil : PAL.eyeAmber);
                setMat(bx + dx, y, z, col, 'eye_cornea');
              } else if (y <= 25 || y === 29 || z === 12 || (z === 15 && (y <= 25 || y === 29 || dx !== 0))) {
                setMat(bx + dx, y, z, PAL.stalkArmor, 'eyelid_skin');
              }
            }
          }
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. HEAVY ARTICULATED LOWER MANDIBLES / MAXILLIPEDS (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-17), evenLo(4), evenLo(-4)],
    [17, 20, 22],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-5, 13, 2, 4], [5, 13, 2, 4]], mouth.meta.gum);
      loft(MIRE_CRAB_SECTIONS, jawHinge[2], 20, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. Twin stalked compound eyes are sculpted onto `head` above to keep draw calls <= 24.

  // --------------------------------------------------------------------------
  // 5. ASYMMETRIC GIANT PINCER CHELAE:
  //    Left (`arm_L_upper -> claw_L`) = MASSIVE SERRATED HAMMER-CRUSHER CHELA
  //    Right (`arm_R_upper -> claw_R`) = SLEEKER SERRATED SHEARING CUTTER CHELA
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const isCrusher = s < 0; // Left giant crusher chela (per lore)
    const shX = s * 16;
    const shZ = 8;
    const wrX = s * (isCrusher ? 23 : 20);
    const wrZ = 17;

    part(
      `arm_${side}_upper`,
      'body',
      [shX, 13, shZ],
      [evenLo(Math.min(shX, wrX) - 7), evenLo(7), evenLo(shZ - 6)],
      [Math.max(shX, wrX) + 7, 22, wrZ + 6],
      ({ rod }) => {
        const rBase = isCrusher ? 4.0 : 3.2;
        rod(
          [
            [shX - s * 4, 13.5, shZ - 3, rBase + 0.5],
            [shX, 13.5, shZ, rBase],
            [wrX + s * 2, 13.8, (shZ + wrZ) * 0.5, rBase * 0.92],
            [wrX, 13.4, wrZ, rBase * 0.95],
          ],
          (x, y, z) => ((Math.round(z) & 2) === 0 ? PAL.clawCrusher : PAL.clawDark)
        );
        // Elbow armor spike
        rod(
          [
            [wrX + s * 2, 15.5, (shZ + wrZ) * 0.5, 1.5],
            [wrX + s * 5.2, 18.5, (shZ + wrZ) * 0.5 - 1, 0.7],
          ],
          PAL.spineBone
        );
      }
    );

    part(
      `claw_${side}`,
      `arm_${side}_upper`,
      [wrX, 13, wrZ],
      [evenLo(Math.min(s * 6, wrX) - 8), evenLo(5), evenLo(wrZ - 6)],
      [Math.max(s * 6, wrX) + 8, 25, wrZ + (isCrusher ? 21 : 17)],
      ({ point, rod }) => {
        const palmR = isCrusher ? 5.6 : 3.7;
        const reach = isCrusher ? 12 : 9;
        const tipX = s * (isCrusher ? 13 : 12);

        // Massive armored chela palm (hammer-club crusher on left, sleeker cutter on right)
        rod(
          [
            [wrX, 13.4, wrZ, isCrusher ? 3.8 : 2.9],
            [wrX - s * 2, 14.0, wrZ + Math.round(reach * 0.45), palmR],
            [tipX + s * 3, 14.2, wrZ + reach, palmR * 0.88],
          ],
          (x, y, z) => {
            if (y >= 17) return PAL.clawHighlight;
            if (hash3(x, y, z) > 0.78) return PAL.mudCrust;
            return PAL.clawCrusher;
          }
        );

        // Armored dorsal knuckle spines on the giant crusher hammer
        if (isCrusher) {
          for (const kz of [wrZ + 4, wrZ + 8, wrZ + 11]) {
            rod(
              [
                [wrX - s * 2, 18.5, kz, 1.6],
                [wrX - s * 3, 22.0, kz + 0.8, 0.7],
              ],
              PAL.spineBone
            );
          }
        }

        // Upper fixed pincer finger curving sharply inward
        rod(
          [
            [tipX + s * 3, 16.5, wrZ + reach, isCrusher ? 2.6 : 1.9],
            [tipX - s * 3, 16.8, wrZ + reach + (isCrusher ? 7 : 5), isCrusher ? 1.5 : 1.1],
          ],
          (x, y, z) => (z >= wrZ + reach + 3 ? PAL.clawTooth : PAL.clawHighlight)
        );

        // Lower movable pincer dactyl curving inward with crushing molar gap
        rod(
          [
            [tipX + s * 3, 11.4, wrZ + reach, isCrusher ? 2.4 : 1.7],
            [tipX - s * 3, 12.0, wrZ + reach + (isCrusher ? 7 : 5), isCrusher ? 1.4 : 1.0],
          ],
          (x, y, z) => (z >= wrZ + reach + 3 ? PAL.clawTooth : PAL.clawDark)
        );

        // Heavy serrated inner crushing molar denticles
        for (let d = 1; d <= 3; d++) {
          const dz = wrZ + reach + d * 2 - 1;
          const dx = tipX + s * (2 - d);
          point(dx, 14, dz, PAL.clawTooth);
          point(dx, 15, dz, PAL.clawTooth);
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 6. FOUR PAIRS OF THICK SPINY WALKING LEGS (grounded strictly flush at y = 0)
  //    leg_{L,R}{1..4}_upper -> leg_{L,R}{1..4}_lower
  // --------------------------------------------------------------------------
  const legZOffsets = [4, -2, -8, -13];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let i = 0; i < 4; i++) {
      const num = i + 1;
      const zRoot = legZOffsets[i];
      const zKnee = zRoot + (i === 0 ? 3 : i === 3 ? -4 : 0);
      const zFoot = zKnee + (i === 0 ? 3 : i === 3 ? -4 : 0);
      const xRoot = s * (i === 3 ? 13 : 17);
      const xKnee = s * (i === 3 ? 25 : 29);
      const xFoot = s * (i === 3 ? 30 : 34);

      const mergeRear = i === 3;
      // Thick armored merus segment arching outward with knee spike (rear pair 4 merged to keep drawCalls <= 24)
      part(
        `leg_${side}${num}_upper`,
        'body',
        [xRoot, 12, zRoot],
        [
          evenLo(Math.min(xRoot, xKnee, mergeRear ? xFoot : xKnee) - 5),
          mergeRear ? 0 : evenLo(7),
          evenLo(Math.min(zRoot, zKnee, mergeRear ? zFoot : zKnee) - 5),
        ],
        [
          Math.max(xRoot, xKnee, mergeRear ? xFoot : xKnee) + 5,
          22,
          Math.max(zRoot, zKnee, mergeRear ? zFoot : zKnee) + 5,
        ],
        ({ point, rod }) => {
          rod(
            [
              [xRoot - s * 3, 12.5, zRoot, 3.0],
              [xRoot, 13.0, zRoot, 2.7],
              [xKnee, 14.5, zKnee, 2.4],
            ],
            (x) => ((Math.abs(Math.round(x)) & 2) === 0 ? PAL.legUpper : PAL.legBand)
          );
          // Sharp dorsal knee armor spike
          rod(
            [
              [xKnee, 15.5, zKnee, 1.3],
              [xKnee + s * 1.5, 19.2, zKnee, 0.6],
            ],
            PAL.spineBone
          );
          if (mergeRear) {
            rod(
              [
                [xKnee, 14.5, zKnee, 2.3],
                [Math.round((xKnee + xFoot) * 0.5), 7.5, Math.round((zKnee + zFoot) * 0.5), 2.0],
                [xFoot, 1.8, zFoot, 1.7],
              ],
              (x, y) => (y <= 4 ? PAL.legTip : PAL.legLower)
            );
            for (let dx = -1; dx <= 1; dx++) {
              for (let dz = -1; dz <= 1; dz++) {
                point(xFoot + dx, 0, zFoot + dz, PAL.legTip);
                point(xFoot + dx, 1, zFoot + dz, PAL.legLower);
              }
            }
          }
        }
      );

      if (mergeRear) continue;

      // Spiny lower propodus + pointed dactyl tip descending strictly flush to y = 0..1
      part(
        `leg_${side}${num}_lower`,
        `leg_${side}${num}_upper`,
        [xKnee, 14, zKnee],
        [evenLo(Math.min(xKnee, xFoot) - 4), 0, evenLo(Math.min(zKnee, zFoot) - 4)],
        [Math.max(xKnee, xFoot) + 4, 18, Math.max(zKnee, zFoot) + 4],
        ({ point, rod }) => {
          rod(
            [
              [xKnee, 14.5, zKnee, 2.3],
              [Math.round((xKnee + xFoot) * 0.5), 7.5, Math.round((zKnee + zFoot) * 0.5), 2.0],
              [xFoot, 1.8, zFoot, 1.7],
            ],
            (x, y) => (y <= 4 ? PAL.legTip : PAL.legLower)
          );
          // Grounded dark chitin dactyl tip pad at y = 0..1 (survives LOD1 step=2)
          for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              point(xFoot + dx, 0, zFoot + dz, PAL.legTip);
              point(xFoot + dx, 1, zFoot + dz, PAL.legLower);
            }
          }
        }
      );
    }
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '沼泥蟹王',
  nameEn: 'Mire Carapace King Crab',
  lore: '潜伏芦苇腐泥深潭，背负硬化泥岩甲壳横行，用锤武器敲碎左巨螯关节可逼其吐泡僵直。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'arachnid',
  sizeTier: 'large_beast',
  threatRank: 'B',
  habitatBiome: 'reed_peat_mire',
  breakableParts: Object.freeze(['crusher_giant_chela', 'mud_crusted_carapace']),
  weaknessDamageType: 'bludgeoning_thunder',
  dietCategory: 'omnivore',
  trophicTier: 3,
  circadianHabit: 'nocturnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'ecology',
    'crustacean',
    'mire_king_crab',
    'giant_chela',
    'creature_v3_2',
  ]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MIRE_CRAB_MOTION_PROFILE,
  motionFit: MIRE_CRAB_MOTION_FIT,
  buildVisual,
  createInstance,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w8aOrig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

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
