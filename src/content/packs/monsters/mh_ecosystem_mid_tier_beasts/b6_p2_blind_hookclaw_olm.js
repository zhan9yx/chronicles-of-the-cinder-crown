/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_blind_hookclaw_olm.js
 * S5_PHASE2 Wave P2F33 Seat neon04:
 * `c11_mhb_mon_blind_hookclaw_olm` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 盲眼钩爪螈 / Blind Hook-Claw Cavern Olm.
 *
 * Creature V3.2 upgrades:
 * - Subterranean cavern giant olm lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a lithe 4-segment translucent ribbon-fin tail
 *   (`tail_0 -> tail_1 -> tail_2 -> tail_3`) through slender pale jade-pink amphibian pelvis,
 *   elongated torso, gill-bearing neck (`neck_0`), and flattened eyeless sensory snout (`head`).
 * - Prominent symmetrical crimson feathery external gill plumes (`gill_L`, `gill_R`) behind the
 *   head that pulse and flutter in cave drafts and currents.
 * - Eyeless electro-sensory snout with recessed sensory pits and wide fanged jaws articulated via
 *   `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`,
 *   `mouth.dentition`) with sealed cranial throat wall.
 * - Oversized, razor-curved bone-white digging hook-claws on muscular forelimbs
 *   (`leg_{FL,FR}_upper -> lower -> claw_{FL,FR}`) paired with slender sprawling hindlimbs
 *   (`leg_{BL,BR}_upper -> lower -> foot_{BL,BR}`), all resting strictly flush at `y = 0` on both
 *   LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit`
 *   (`preset: 'plantigrade'`, FL/FR/BL/BR contacts + `muzzle` anchor).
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
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amphibian_frog",
  archetype: "digitigrade_predator",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3a4a30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#e8c438",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;
export const EYELESS_REASON = "subterranean_blind_amphibian";
export const eyelessReason = EYELESS_REASON;

export const EYE_SOCKETS = Object.freeze([]);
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


export const ASSET_ID = 'c11_mhb_mon_blind_hookclaw_olm';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE_M = 0.024; // 2.4cm per voxel (~0.75m tall gill crown, ~1.2m claw span, ~2.7m long)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ============================================================================
 * 1. Blind Hook-Claw Olm Palette (Pale Jade-Pink Skin, Crimson Gills, Bone Hook-Claws)
 * ========================================================================== */

const PAL = Object.freeze({
  skinJadePink: paint('glaze', 0xf2d5d0),
  skinPale: paint('glaze', 0xf7e6e0),
  skinGreyTint: paint('glaze', 0xc9bec2),
  skinVeined: paint('glaze', 0xdba9ad),
  bellyPearl: paint('glaze', 0xfaf0ec),
  underCore: paint('glaze', 0xc4a5a8),
  gillCrimson: paint('feather', 0xdc2626),
  gillScarlet: paint('feather', 0xf43f5e),
  gillDeep: paint('feather', 0x881337),
  finPearl: paint('glaze', 0xe8d5d5),
  finRim: paint('glaze', 0xfda4af),
  clawBone: paint('plaster', 0xf5f0e1),
  clawRidge: paint('ashlar', 0xc8bfa8),
  clawTip: paint('ashlar', 0x6b645c),
  sensoryPit: 0x8c5a63,
  throat: 0x351d29,
  palate: 0x9e3f52,
  gum: 0x9c868a,
  tongue: 0xe0748a,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Sprawling Plantigrade Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  eyeless: true,
  pupilShape: 'None',
  nocturnalDilate: 0,
  nightGlow: 0,
  moodTint: 'none',
});

export const OLM_MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'plantigrade',
  intelligenceTier: 'Low',
  attackStyle: 'tongue_snap',
  emergentActions: Object.freeze(['throat_sac_croak', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.62,
  sway: 0.072,
  lateral: 0.052,
  counter: 0.064,
  tailLag: 0.66,
  crestLag: 0.28,
  curiosity: 0.34,
  breathHz: 0.54,
  breath: 0.012,
  windup: 0.3,
  strike: 0.13,
  recovery: 0.34,
});

export const OLM_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'roar',
  'prowl',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const OLM_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.2, 0.22], ry: [-0.34, 0.34], rz: [-0.15, 0.15] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.26, 0.32], ry: [-0.34, 0.34], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.32, 0.36], ry: [-0.42, 0.42], rz: [-0.2, 0.2] }),
  gill_L: jointLimits('gill_L', false, { rx: [-0.24, 0.24], ry: [-0.46, 0.26], rz: [-0.42, 0.34] }),
  gill_R: jointLimits('gill_R', false, { rx: [-0.24, 0.24], ry: [-0.26, 0.46], rz: [-0.34, 0.42] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.2, 0.24], ry: [-0.34, 0.34], rz: [-0.16, 0.16] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.16, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.16, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.78, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.78, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.78], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.78], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.16, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
});

// Elongated slender cavern olm axial profile [z, centreY, rx, ry] from ribbon tail (-68) to eyeless snout (+40)
const OLM_SECTIONS = axialProfile([
  [-68, 13.5, 1.4, 3.4],
  [-56, 14.0, 2.2, 4.8],
  [-44, 14.6, 3.4, 5.4],
  [-32, 15.2, 5.0, 5.8],
  [-22, 15.8, 7.2, 6.6],
  [-10, 16.4, 8.4, 7.2],
  [2, 17.0, 9.0, 7.6],
  [12, 17.6, 8.8, 7.6],
  [18, 18.0, 7.8, 7.4],
  [22, 18.6, 9.4, 8.6],
  [28, 18.4, 8.8, 8.2],
  [34, 18.0, 7.4, 7.0],
  [40, 17.6, 4.8, 4.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const OLM_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'claw_FL']),
      at: Object.freeze([-4 * VOXEL_SIZE_M, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'claw_FR']),
      at: Object.freeze([4 * VOXEL_SIZE_M, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([-3 * VOXEL_SIZE_M, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([3 * VOXEL_SIZE_M, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.44]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Translucent Pale Jade-Pink Olm Skin Shading
 * ========================================================================== */

function shadeOlmBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.2) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Soft pearlescent albino underbelly
  if (v < -0.35) return PAL.bellyPearl;
  // Subtle translucent subcutaneous pink veining along flanks
  if (Math.abs(v) < 0.25 && n > 0.72) return PAL.skinVeined;
  // Cool damp cavern grey-pink dorsal shading
  if (v > 0.42) return n > 0.5 ? PAL.skinGreyTint : PAL.skinPale;
  return n > 0.45 ? PAL.skinJadePink : PAL.skinPale;
}

function shadeOlmHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Subtle lateral-line electro-sensory pit dimples along eyeless snout (no eyes)
  if (z >= 31 && z <= 37 && (z & 1) === 1 && ax >= 5 && ax <= 7 && y === 19) {
    return PAL.sensoryPit;
  }
  if (y >= 22) return n > 0.5 ? PAL.skinGreyTint : PAL.skinPale;
  if (y <= 15) return PAL.bellyPearl;
  return n > 0.55 ? PAL.skinVeined : PAL.skinJadePink;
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

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 16, 22];
  const mouth = oralSculpt(OLM_SECTIONS, {
    hinge: jawHinge,
    lip: () => 17,
    tip: 40,
    baleen: false,
    skin: shadeOlmHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: OLM_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? OLM_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? OLM_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? OLM_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isAlert = clip === 'roar' || clip === 'special' || clip === 'attack' || clip === 'attack_bite';
      const isMove = clip === 'walk' || clip === 'run';

      // Rhythmic crimson external gill plume flutter & threat flare
      if (n.name === 'gill_L' || n.name === 'gill_R') {
        const s = n.name === 'gill_L' ? -1 : 1;
        const pulse = isAlert
          ? 0.36 + 0.14 * Math.sin(t * 9.5)
          : 0.1 * Math.sin(t * 3.0 + s * 0.4);
        n.rotation.y = s * (-pulse);
        n.rotation.z = s * (-pulse * 0.5);
      }

      // Continuous sinusoidal eel-like undulation along 4-segment ribbon fin tail
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.split('_')[1] || 0);
        const speed = clip === 'run' ? 7.2 : isMove ? 4.8 : 2.4;
        const amp = isMove ? 0.22 : 0.11;
        n.rotation.y += Math.sin(t * speed - idx * 0.65) * amp;
      }
    },
  });
  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_rigHandle = rigHandle.bone.bind(rigHandle);
  const _w12PrimaryMat = (b) => {
    return 'skin_living';
  };
  const _w12PalMap = [
    [0xf5f0e1, 'plaster', 'claw_foot'],
    [0xc8bfa8, 'plaster', 'claw_foot'],
    [0x6b645c, 'plaster', 'claw_foot'],
    [0xf2d5d0, 'skin_living', null],
    [0xf7e6e0, 'skin_living', null],
    [0xc9bec2, 'skin_living', null],
    [0xdba9ad, 'skin_living', null],
    [0xfaf0ec, 'skin_living', null],
    [0xc4a5a8, 'skin_living', null],
    [0xdc2626, 'skin_living', null],
    [0xf43f5e, 'skin_living', null],
    [0x881337, 'skin_living', null],
    [0xe8d5d5, 'skin_living', null],
    [0xfda4af, 'skin_living', null],
    [0x8c5a63, 'skin_living', null],
    [0x351d29, 'skin_living', null],
    [0x9e3f52, 'skin_living', null],
    [0x9c868a, 'skin_living', null],
    [0xe0748a, 'skin_living', null],
  ];
  const _w12Nearest = (rgb, b) => {
    const isCF = b.includes('claw') || b.includes('foot');
    if (!isCF) return 'skin_living';
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = 'skin_living';
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      const hx = e[0];
      const dr = r - ((hx >>> 16) & 0xff), dg = gr - ((hx >>> 8) & 0xff), db = bl - (hx & 0xff);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestM = e[1]; }
    }
    return bestM;
  };
  const _w12Classify = (g, b) => {
    const cells = g?.cells;
    if (!cells) return;
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _w12Nearest(rgb, b);
      if (mk && mk !== 'skin_living') cells[i] = (g._resolveMatId(mk) << 24) | rgb;
    }
  };
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) =>
    (!dims || typeof drawFn !== 'function')
      ? _w12OrigBone_rigHandle(boneName, parentName, pivot, dims, origin, drawFn)
      :     _w12OrigBone_rigHandle(boneName, parentName, pivot, dims, origin, (g) => {
      const pm = _w12PrimaryMat(boneName);
      g.materialKeys = [pm];
      g._matIndexByKey = new Map([[pm, 1]]);
      if (typeof drawFn === 'function') drawFn(g);
      _w12Classify(g, boneName);
    });


  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Slender Pale Olm Pelvis, Torso, Neck & 4-Segment Ribbon Fin Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -24, to: -6, pivot: -14, bend: 0.26 },
    { name: 'torso', parent: 'pelvis', from: -6, to: 14, pivot: -6, bend: 0.28 },
    { name: 'neck_0', parent: 'torso', from: 14, to: 22, pivot: 14, bend: 0.56 },
    { name: 'tail_0', parent: 'pelvis', from: -34, to: -24, pivot: -24, bend: 0.62 },
    { name: 'tail_1', parent: 'tail_0', from: -45, to: -34, pivot: -34, bend: 0.68 },
    { name: 'tail_2', parent: 'tail_1', from: -57, to: -45, pivot: -45, bend: 0.72 },
    { name: 'tail_3', parent: 'tail_2', from: -68, to: -57, pivot: -57, bend: 0.76 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(OLM_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = OLM_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = OLM_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = OLM_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 4;
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 5);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 8;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(OLM_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeOlmBody(x, y, z, v, u, depth)
        );
        if (name === 'pelvis' || name === 'neck_0') {
          const [cyE, rxE, ryE] = OLM_SECTIONS(to);
          for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
            const zc = to + dz;
            loft(() => [cyE, Math.max(1, rxE * sc), Math.max(1, ryE * sc)], zc, zc, (x, y, z, v, u, depth) =>
              shadeOlmBody(x, y, z, v, u, depth)
            );
          }
        }

        // Translucent pearl-rose dorsal & caudal ribbon swimming fin
        const finFrom = plug && !isTail ? Math.min(from, plug.from) : from;
        const finTo = plug && isTail ? Math.max(to, plug.to) : to;
        for (let z = finFrom; z <= finTo; z++) {
          if (z > 8) continue;
          const [cy, , ry] = OLM_SECTIONS(z);
          const finBase = Math.round(cy + ry) - 1;
          const finH = isTail
            ? Math.round(4 + 2.5 * Math.sin(((z + 68) / 44) * Math.PI))
            : 3;
          for (let h = 0; h <= finH; h++) {
            point(0, finBase + h, z, h >= finH - 1 ? PAL.finRim : PAL.finPearl);
          }
          if (isTail && z <= -30) {
            const keelBase = Math.round(cy - ry) + 1;
            for (let k = 0; k <= 3; k++) {
              point(0, keelBase - k, z, k >= 2 ? PAL.finRim : PAL.finPearl);
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. FEATHERY CRIMSON EXTERNAL GILL PLUMES (`gill_L`, `gill_R` on `neck_0`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const gx0 = s * 7;
    const gx1 = s * 22;
    part(
      `gill_${side}`,
      'neck_0',
      [gx0, 20, 20],
      [evenLo(Math.min(gx0, gx1) - 3), evenLo(13), evenLo(6)],
      [Math.max(gx0, gx1) + 3, 35, 22],
      ({ point, rod }) => {
        // Three iconic branched olm external crimson gill stalks sweeping up, out, and back
        const branches = [
          [gx0, 22, 20, s * 17, 32, 12],
          [gx0, 20, 19, s * 21, 24, 10],
          [gx0, 18, 19, s * 18, 16, 11],
        ];
        for (const [x0, y0, z0, x1, y1, z1] of branches) {
          __w17cSweep(point, 
            [
              [x0, y0, z0, 1.4],
              [x1, y1, z1, 0.8],
            ],
            (x) => (Math.abs(x) >= 16 ? PAL.gillScarlet : PAL.gillDeep)
          );
          // Feathery scarlet gill fimbriae branching off each stalk
          for (let k = 2; k <= 9; k++) {
            const t = k / 9;
            const bx = Math.round(x0 + (x1 - x0) * t);
            const by = Math.round(y0 + (y1 - y0) * t);
            const bz = Math.round(z0 + (z1 - z0) * t);
            for (let f = 1; f <= 3; f++) {
              const col = f === 3 ? PAL.gillScarlet : PAL.gillCrimson;
              point(bx, by + f, bz - 1, col);
              point(bx, by - Math.min(2, f), bz - 1, PAL.gillCrimson);
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 3. HEAD: Eyeless Sensory Cavern Olm Skull & Needle-Fanged Upper Jaw (`head` on `neck_0`)
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(OLM_SECTIONS, 22, -1, 0.34, 2);
  part(
    'head',
    'neck_0',
    [0, 18, 22],
    [evenLo(-12), evenLo(9), evenLo(Math.min(16, headPlug.from))],
    [12, 29, 43],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.underCore);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks/tears)
      fillEllipsoid(point, 0, 16.5, 21.0, 9.6, 8.6, 7.6, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(OLM_SECTIONS, 22, 40, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 40) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeOlmHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Recessed vestigial eyeless skin hollows & nostrils (strictly blind cavern predator)
      for (const s of [-1, 1]) {
        point(s * 3, 21, 38, PAL.sensoryPit);
        point(s * 6, 22, 29, PAL.skinGreyTint);
        point(s * 6, 22, 30, PAL.skinVeined);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. JAW: Wide Articulated Fanged Lower Jaw (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(9), evenLo(16)],
    [10, 22, 42],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      __w17cSweep(point, [[-3.327, 16, 22, 4], [3.327, 16, 22, 4]], mouth.meta.gum);
      loft(OLM_SECTIONS, jawHinge[2], 40, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 5. OVERSIZED MUSCULAR HOOK-CLAW FORELIMBS (`leg_{FL,FR}_upper -> lower -> claw_{FL,FR}`)
  //    Signature giant curved bone-white climbing/digging hook-claws strictly flush at y = 0
  // --------------------------------------------------------------------------
  for (const [id, s] of [['FL', -1], ['FR', 1]]) {
    const xHip = s * 8;
    const xKnee = s * 17;
    const xClaw = s * 20;
    const zHip = 10;
    const zKnee = 13;
    const zClaw = 17;

    part(
      `leg_${id}_upper`,
      'torso',
      [xHip, 14, zHip],
      [evenLo(Math.min(xHip, xKnee) - 5), evenLo(8), evenLo(Math.min(zHip, zKnee) - 5)],
      [Math.max(xHip, xKnee) + 5, 22, Math.max(zHip, zKnee) + 5],
      ({ point }) => {
        __w17cSweep(point, 
          [
            [xHip - s * 2, 15.0, zHip, 4.0],
            [xHip, 15.0, zHip, 3.6],
            [xKnee, 14.0, zKnee, 3.3],
          ],
          (x, y, z) => (hash3(x, y, z) > 0.65 ? PAL.skinVeined : PAL.skinJadePink)
        );
      }
    );

    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [xKnee, 14, zKnee],
      [evenLo(Math.min(xKnee, xClaw) - 5), evenLo(4), evenLo(Math.min(zKnee, zClaw) - 5)],
      [Math.max(xKnee, xClaw) + 5, 18, Math.max(zKnee, zClaw) + 5],
      ({ point }) => {
        __w17cSweep(point, 
          [
            [xKnee, 14.0, zKnee, 3.2],
            [Math.round((xKnee + xClaw) * 0.5), 9.0, Math.round((zKnee + zClaw) * 0.5), 2.9],
            [xClaw, 5.0, zClaw, 2.8],
          ],
          (x, y) => (y <= 7 ? PAL.clawRidge : PAL.skinPale)
        );
      }
    );

    // Oversized curved 3-talon bone-white hook-claws grounded flush at y = 0..1
    part(
      `claw_${id}`,
      `leg_${id}_lower`,
      [xClaw, 5, zClaw],
      [evenLo(xClaw - 6), 0, evenLo(zClaw - 4)],
      [xClaw + 6, 9, zClaw + 14],
      ({ point, rod }) => {
        __w17cSweep(point, 
          [
            [xClaw, 5.0, zClaw, 2.8],
            [xClaw, 2.2, zClaw + 2, 3.0],
          ],
          PAL.skinGreyTint
        );
        // Solid palm base resting flush at y = 0..2
        for (let dx = -3; dx <= 3; dx++) {
          for (let dz = -2; dz <= 3; dz++) {
            point(xClaw + dx, 0, zClaw + dz, PAL.clawRidge);
            point(xClaw + dx, 1, zClaw + dz, PAL.skinJadePink);
            point(xClaw + dx, 2, zClaw + dz, PAL.skinPale);
          }
        }
        // Three massive overarching bone-white curved digging hook-claws hooking down to y = 0
        for (const [txOff, reach] of [[-3, 9], [0, 11], [3, 9]]) {
          const cx = xClaw + txOff;
          __w17cSweep(point, 
            [
              [cx, 3.0, zClaw + 3, 1.3],
              [cx, 4.8, zClaw + Math.round(reach * 0.6), 1.2],
              [cx, 1.2, zClaw + reach, 0.9],
            ],
            (x, y, z) => (z >= zClaw + reach - 1 ? PAL.clawTip : PAL.clawBone)
          );
          point(cx, 0, zClaw + reach, PAL.clawTip);
          point(cx, 1, zClaw + reach, PAL.clawBone);
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 6. SLENDER SPRAWLING AMPHIBIAN HINDLIMBS (`leg_{BL,BR}_upper -> lower -> foot_{BL,BR}`)
  // --------------------------------------------------------------------------
  for (const [id, s] of [['BL', -1], ['BR', 1]]) {
    const xHip = s * 7;
    const xKnee = s * 14;
    const xFoot = s * 17;
    const zHip = -16;
    const zKnee = -19;
    const zFoot = -16;

    part(
      `leg_${id}_upper`,
      'pelvis',
      [xHip, 13, zHip],
      [evenLo(Math.min(xHip, xKnee) - 4), evenLo(8), evenLo(Math.min(zHip, zKnee) - 4)],
      [Math.max(xHip, xKnee) + 4, 19, Math.max(zHip, zKnee) + 4],
      ({ point }) => {
        __w17cSweep(point, 
          [
            [xHip - s * 2, 13.5, zHip, 2.8],
            [xHip, 13.5, zHip, 2.5],
            [xKnee, 12.0, zKnee, 2.1],
          ],
          PAL.skinJadePink
        );
      }
    );

    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [xKnee, 12, zKnee],
      [evenLo(Math.min(xKnee, xFoot) - 4), evenLo(3), evenLo(Math.min(zKnee, zFoot) - 4)],
      [Math.max(xKnee, xFoot) + 4, 15, Math.max(zKnee, zFoot) + 4],
      ({ point }) => {
        __w17cSweep(point, 
          [
            [xKnee, 12.0, zKnee, 2.1],
            [Math.round((xKnee + xFoot) * 0.5), 7.5, Math.round((zKnee + zFoot) * 0.5), 1.9],
            [xFoot, 3.5, zFoot, 1.8],
          ],
          PAL.skinPale
        );
      }
    );

    part(
      `foot_${id}`,
      `leg_${id}_lower`,
      [xFoot, 3, zFoot],
      [evenLo(xFoot - 5), 0, evenLo(zFoot - 4)],
      [xFoot + 5, 5, zFoot + 6],
      ({ point, rod }) => {
        __w17cSweep(point, 
          [
            [xFoot, 3.5, zFoot, 1.8],
            [xFoot, 1.2, zFoot + 1, 1.9],
          ],
          PAL.skinGreyTint
        );
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            point(xFoot + dx, 0, zFoot + dz, PAL.skinGreyTint);
            point(xFoot + dx, 1, zFoot + dz, PAL.skinJadePink);
          }
        }
        for (const txOff of [-2, 0, 2]) {
          for (let dz = 2; dz <= 4; dz++) {
            point(xFoot + txOff, 0, zFoot + dz, dz === 4 ? PAL.clawBone : PAL.skinPale);
            point(xFoot + txOff, 1, zFoot + dz, dz === 4 ? PAL.clawBone : PAL.skinPale);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const MOTION_PROFILE = OLM_MOTION_PROFILE;
export const MOTION_FIT = OLM_MOTION_FIT;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '盲眼钩爪螈',
  nameEn: 'Blind Hook-Claw Cavern Olm',
  lore: '栖息下界暗河溶洞的苍白无眼巨螈，外鳃鲜红敏锐，攀附湿滑钟乳石壁悄然接近，投石入水制造假声即可诱其扑空。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'aquatic',
  sizeTier: 'large',
  ecosystemBiome: 'underworld_deep_cavern',
  polityId: 'neutral_astral_monastic_order',
  magicStoneTier: 'C',
  weaknessTag: 'lightning',
  dietCategory: 'carnivore',
  trophicTier: 3,
  circadianHabit: 'subterranean_aseasonal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'underworld_deep_cavern',
    'blind_olm',
    'creature_v3_2',
  ]),
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w7b_orig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
