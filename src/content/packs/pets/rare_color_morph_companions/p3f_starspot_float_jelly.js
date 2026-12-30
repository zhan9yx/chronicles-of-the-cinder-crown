/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_starspot_float_jelly.js
 * Session 5 Phase 3 - Wave P3F25 - Seat neon02
 *
 * Asset: `c9_pet_starspot_float_jelly`
 * Pack: `pack_c9_rare_color_morph_companions`
 * Name: 星点浮水母 / Starspot Float Jelly
 *
 * Creature V3.2 Craft Highlights:
 * - Translucent bioluminescent floating jellyfish companion (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with an ice-blue to violet-amethyst domed umbrella bell (`glass`)
 *   speckled with glowing gold-white starlight spots and radial star-veins (`emissive_rune`).
 * - Suspended warm golden-rose starlight umbrella nucleus (`core`, `emissive_rune` +
 *   `emissive_rune`) visible inside the translucent dome cavity.
 * - Subumbrella oral manubrium & articulated oral aperture (`head` + `jaw`) wired via
 *   `oralSculpt` (`oral: mouth.meta`).
 * - Four-segment continuous undulating central oral-arm ribbon chain (`tail_0 -> tail_1 ->
 *   tail_2 -> tail_3`) plus four graceful multi-segment outer trailing tentacles
 *   (`tentacle_{FL,FR,BL,BR}_{0,1,2}`), with a tiny iridescent pearl-conch nameplate charm
 *   (`glaze` + `brass`) looped on the front-left tentacle.
 * - Lowest tentacle/oral-arm tips grounded strictly flush at `y = 0` on both LOD0 and LOD1,
 *   wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'gel'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amorphous_slime_elemental",
  archetype: "amorphous_slime",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0075,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3a6644",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#8ef26e",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([]);
export const eyeSockets = EYE_SOCKETS;
export const EYELESS_REASON = "eyeless_cnidarian_medusa";
export const eyelessReason = EYELESS_REASON;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
      eyelessReason: EYELESS_REASON,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  handle.eyelessReason = EYELESS_REASON;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
    eyelessReason: EYELESS_REASON,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'c9_pet_starspot_float_jelly';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.0075;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'attack',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ eyeless: true });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  anatomicalPreset: 'floating_ethereal',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep']),
  eyeProfile: EYE_PROFILE,
  strideHz: 0.72,
  sway: 0.068,
  lateral: 0.045,
  counter: 0.04,
  tailLag: 0.82,
  crestLag: 0.34,
  breathHz: 0.58,
  breath: 0.036,
  curiosity: 0.24,
  idle: 'coil',
  windup: 0.3,
  strike: 0.16,
  recovery: 0.42,
  availableActions: AVAILABLE_ACTIONS,
});

// Translucent ice-blue/violet bioluminescent jellyfish & starlight palette (never 0)
const PAL = Object.freeze({
  bellCrown: 0x3b82f6,
  bellIce: 0x38bdf8,
  bellCyan: 0x67e8f9,
  bellMist: 0xa5f3fc,
  bellViolet: 0x8b5cf6,
  bellLilac: 0xc084fc,
  bellRim: 0x7dd3fc,
  starGold: 0xfef9c3,
  starAmber: 0xfde047,
  coreWarm: 0xfbbf24,
  coreRose: 0xf472b6,
  coreWhite: 0xfffbeb,
  veinGlow: 0xbae6fd,
  ribbonLight: 0xd8b4fe,
  ribbonMid: 0xa855f7,
  ribbonCyan: 0x22d3ee,
  tentacleIce: 0x7dd3fc,
  tentacleViolet: 0xa78bfa,
  pearlShell: 0xf1f5f9,
  pearlBlush: 0xfbcfe8,
  goldClasp: 0xf5c84c,
  oralInner: 0x7e22ce,
  oralPalate: 0xa855f7,
  oralGum: 0xc084fc,
  oralTongue: 0xf472b6,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.26], ry: [-0.4, 0.4], rz: [-0.26, 0.26] }),
  core: jointLimits('core', false, { rx: [-0.14, 0.14], ry: [-0.55, 0.55], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.22, 0.22], ry: [-0.28, 0.28], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [-0.08, 0.36], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.42, 0.42], ry: [-0.45, 0.45], rz: [-0.42, 0.42] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.48, 0.48], ry: [-0.5, 0.5], rz: [-0.48, 0.48] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.54, 0.54], ry: [-0.56, 0.56], rz: [-0.54, 0.54] }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.6, 0.6], ry: [-0.62, 0.62], rz: [-0.6, 0.6] }),
  tentacle_FL_0: jointLimits('tentacle_FL_0', false, { rx: [-0.42, 0.42], ry: [-0.35, 0.35], rz: [-0.42, 0.42] }),
  tentacle_FL_1: jointLimits('tentacle_FL_1', false, { rx: [-0.5, 0.5], ry: [-0.4, 0.4], rz: [-0.5, 0.5] }),
  tentacle_FL_2: jointLimits('tentacle_FL_2', false, { rx: [-0.56, 0.56], ry: [-0.45, 0.45], rz: [-0.56, 0.56] }),
  tentacle_FR_0: jointLimits('tentacle_FR_0', false, { rx: [-0.42, 0.42], ry: [-0.35, 0.35], rz: [-0.42, 0.42] }),
  tentacle_FR_1: jointLimits('tentacle_FR_1', false, { rx: [-0.5, 0.5], ry: [-0.4, 0.4], rz: [-0.5, 0.5] }),
  tentacle_FR_2: jointLimits('tentacle_FR_2', false, { rx: [-0.56, 0.56], ry: [-0.45, 0.45], rz: [-0.56, 0.56] }),
  tentacle_BL_0: jointLimits('tentacle_BL_0', false, { rx: [-0.42, 0.42], ry: [-0.35, 0.35], rz: [-0.42, 0.42] }),
  tentacle_BL_1: jointLimits('tentacle_BL_1', false, { rx: [-0.5, 0.5], ry: [-0.4, 0.4], rz: [-0.5, 0.5] }),
  tentacle_BL_2: jointLimits('tentacle_BL_2', false, { rx: [-0.56, 0.56], ry: [-0.45, 0.45], rz: [-0.56, 0.56] }),
  tentacle_BR_0: jointLimits('tentacle_BR_0', false, { rx: [-0.42, 0.42], ry: [-0.35, 0.35], rz: [-0.42, 0.42] }),
  tentacle_BR_1: jointLimits('tentacle_BR_1', false, { rx: [-0.5, 0.5], ry: [-0.4, 0.4], rz: [-0.5, 0.5] }),
  tentacle_BR_2: jointLimits('tentacle_BR_2', false, { rx: [-0.56, 0.56], ry: [-0.45, 0.45], rz: [-0.56, 0.56] }),
});

// Floating ethereal gel motionFit: base contact anchored cleanly on torso
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['torso']),
      at: Object.freeze([0, -14 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Jellyfish bell loft profile [z, centreY, rx, ry] spanning z = -15..+15
const BELL_PROFILE = axialProfile([
  [-15, 38.0, 4.5, 4.2],
  [-12, 41.5, 10.6, 8.2],
  [-7, 44.5, 14.2, 11.2],
  [0, 45.6, 15.6, 12.2],
  [7, 44.5, 14.2, 11.2],
  [12, 41.5, 10.6, 8.2],
  [15, 38.0, 4.5, 4.2],
]);

// Subumbrella oral manubrium profile [z, centreY, rx, ry] for oralSculpt (-5..+6)
const ORAL_PROFILE = axialProfile([
  [-5, 32.0, 3.6, 3.4],
  [-1, 31.8, 5.0, 4.2],
  [3, 31.4, 4.6, 3.8],
  [6, 31.0, 3.2, 2.8],
]);

// Material-aware bone sculptor supporting canonical PBR channels (glass, emissive_rune, glaze, silk, brass)
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 'glass') => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const rod = (nodes, color, mat = 'glass') => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, material: mat, stepsPerSeg: 40 }
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 'glass');
            }
          }
        }
      };
      draw({ point, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'glass') {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(ORAL_PROFILE, {
    hinge: [0, 30.2, 0],
    lip: () => 30.8,
    tip: 5,
    baleen: false,
    skin: () => PAL.ribbonLight,
    gum: PAL.oralGum,
    palate: PAL.oralPalate,
    tongue: PAL.oralTongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'floating_ethereal', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 0, tip: 6 },
    lodStep: 2,
  });

  _i6w14WrapRigMaterials(rigHandle, 'glass', (bn, p) => {
  if (/tentacle|ribbon|frill/i.test(bn)) return p.lum > 185 ? 'silk' : 'glaze';
  return 'glass'; // Keep outer bell dome homogeneously 'glass' for low vertex count
});

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugOral = loftSocketPlug(ORAL_PROFILE, -1, -1, 0.3, 2);

  // 1. TORSO: Translucent domed astral jellyfish umbrella bell with starspot bioluminescence & radial veins
  partMat('torso', 'root', [0, 14, 0], [-18, 32, -18], [18, 59, 18], ({ point, rod, loft }) => {
    // Translucent central mesoglea suspension stalk anchoring dome apex to core and subumbrella manubrium
    rod([[0, 34, 0, 3.6], [0, 45, 0, 3.8], [0, 56, 0, 3.2]], PAL.bellLilac, 'glass');
    loft(BELL_PROFILE, -15, 15, (x, y, z, v) => {
      // Sculpt hollow dome bell (keep upper umbrella dome y >= 37 and hollow inner cavity so glowing core shines through)
      const rXZ = Math.hypot(x, z);
      const rNorm = Math.hypot(x / 15.6, (y - 38.0) / 19.5, z / 15.6);
      if (y < 37) return null;
      // Hollow out interior bell chamber while keeping a sturdy 2.5-voxel shell
      if (rNorm < 0.72 && y < 53) return null;

      const angle = Math.atan2(z, x);
      const veinWave = Math.abs(Math.sin(angle * 4));
      const isRadialVein = veinWave > 0.94 && rXZ > 3.5 && y >= 39 && y <= 55;
      const starHash = hash3(x * 3 + 17, y * 5 + 11, z * 7 + 23);

      // Glowing gold-white starlight speckles across the outer bell
      if (rNorm > 0.85 && starHash > 0.945 && y >= 40) {
        return [starHash > 0.975 ? PAL.starGold : PAL.starAmber, 'emissive_rune'];
      }
      // Subtle luminous cyan radial canals running down the umbrella
      if (isRadialVein && rNorm > 0.82) {
        return [PAL.veinGlow, 'emissive_rune'];
      }
      // Ice-blue crown -> royal sapphire/violet mid-bell -> pale cyan mist lower margin
      if (y >= 52) return [PAL.bellCrown, 'glass'];
      if (y >= 46) return [v > 0.2 ? PAL.bellIce : PAL.bellViolet, 'glass'];
      if (y >= 41) return [Math.sin(angle * 4) > 0 ? PAL.bellCyan : PAL.bellLilac, 'glass'];
      return [PAL.bellMist, 'glass'];
    });

    // Scalloped luminous bioluminescent bell margin skirt (y = 33..37)
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const scallop = Math.round(Math.sin(rad * 8) * 1.4);
      const rEdge = 15.2 + Math.cos(rad * 8) * 0.6;
      const rx = Math.round(Math.cos(rad) * rEdge);
      const rz = Math.round(Math.sin(rad) * rEdge);
      const botY = 35 - Math.max(0, scallop);
      for (let y = botY; y <= 37; y++) {
        const isTip = y === botY;
        const col = isTip
          ? (deg % 24 === 0 ? PAL.starGold : PAL.bellRim)
          : PAL.bellCyan;
        point(rx, y, rz, col, isTip ? 'emissive_rune' : 'glass');
      }
    }
  });

  // 2. CORE: Warm luminous four-lobed starlight umbrella nucleus suspended inside the dome cavity
  partMat('core', 'torso', [0, 45, 0], [-9, 39, -9], [9, 56, 9], ({ point, rod }) => {
    // Luminous suspension stem fusing core into upper dome mesoglea
    rod([[0, 45, 0, 3.0], [0, 54, 0, 2.4]], PAL.coreRose, 'emissive_rune');
    // Central glowing golden-white astral core orb
    for (let z = -5; z <= 5; z++) {
      for (let y = 41; y <= 50; y++) {
        for (let x = -5; x <= 5; x++) {
          const d = Math.hypot(x / 4.6, (y - 45.5) / 4.2, z / 4.6);
          if (d > 1.0) continue;
          if (d < 0.48) {
            point(x, y, z, PAL.coreWhite, 'emissive_rune');
          } else if (d < 0.78) {
            point(x, y, z, PAL.coreWarm, 'emissive_rune');
          } else {
            point(x, y, z, PAL.coreRose, 'emissive_rune');
          }
        }
      }
    }
    // Four radiant horseshoe starlight gonad petals around the nucleus
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      const px = Math.round(Math.cos(a) * 5.6);
      const pz = Math.round(Math.sin(a) * 5.6);
      fillBox(point, px - 1, 43, pz - 1, px + 1, 47, pz + 1, (x, y) => {
        return y === 45 ? [PAL.starGold, 'emissive_rune'] : [PAL.coreRose, 'emissive_rune'];
      });
    }
  });

  // 3. HEAD: Subumbrella luminous oral manubrium chamber (upper oral sculpt)
  partMat('head', 'torso', [0, 34, 0], [-6, 27, -6], [6, 43, 7], ({ point, rod, loft }) => {
    // Translucent suspension collar anchoring subumbrella manubrium into torso mesoglea stalk
    rod([[0, 34, -1, 3.2], [0, 41, -1, 3.0]], PAL.bellLilac, 'glass');
    plugOral.draw(loft, () => [PAL.ribbonLight, 'glass']);
    loft(ORAL_PROFILE, -5, 6, (x, y, z, v, u, depth) => {
      if (z >= 2 && z <= 3) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 34 : 32;
        if (ax <= 2 && y < roofY) return null;
      }
      if (z >= 0) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
      }
      return [y >= 33 ? PAL.bellLilac : PAL.ribbonLight, 'glass'];
    });
    // Ensure interior-only vaulted palate roof & solid oral throat bulkhead behind aperture
    for (let z = 2; z <= 3; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 32; y <= 34; y++) point(x, y, z, PAL.bellLilac, 'glass');
        } else {
          point(x, 34, z, ax === 0 ? PAL.oralPalate : PAL.bellLilac, ax === 0 ? 'emissive_rune' : 'glass');
          point(x, 35, z, PAL.bellLilac, 'glass');
        }
      }
    }
    for (let z = -2; z <= 0; z++) {
      for (let y = 27; y <= 36; y++) {
        for (let x = -3; x <= 3; x++) {
          const isThroat = z === 0 && Math.abs(x) <= 2 && y >= 28 && y <= 32;
          point(x, y, z, isThroat ? mouth.meta.throat : PAL.ribbonLight, 'glass');
        }
      }
    }
    // Four tiny bioluminescent rhopalia sensory star-dots around the manubrium rim
    for (const [rx, rz] of [[-4, 2], [4, 2], [-3, -3], [3, -3]]) {
      point(rx, 33, rz, PAL.starGold, 'emissive_rune');
    }
  });

  // 4. JAW: Articulated lower oral lobe via oralSculpt
  part('jaw', 'head', [0, 30.2, 0], [-5, 26, -2], [5, 33, 6], ({ point, rod, loft }) => {
    rod([[-2.0, 30.2, -0.5, 1.6], [2.0, 30.2, -0.5, 1.6]], PAL.ribbonLight);
    loft(ORAL_PROFILE, 0, 5, (x, y, z, v, u, depth) => {
      if (z >= 2 && z <= 3 && Math.abs(x) <= 2) {
        const yTop = Math.abs(x) === 2 ? 31 : 29;
        if (y > yTop) return null;
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.oralTongue || col === PAL.oralGum || col === PAL.oralInner) {
        return PAL.ribbonLight;
      }
      return col;
    });
    for (let z = 2; z <= 3; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 27; y <= 31; y++) point(x, y, z, PAL.ribbonLight);
        } else {
          point(x, 27, z, PAL.ribbonLight);
          point(x, 28, z, PAL.ribbonLight);
          point(x, 29, z, ax === 0 ? PAL.oralTongue : PAL.ribbonLight);
        }
      }
    }
    for (let z = 4; z <= 5; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 28, z, PAL.ribbonLight);
        point(x, 29, z, PAL.ribbonLight);
      }
    }
  });

  // 5..8. FOUR-SEGMENT CONTINUOUS CENTRAL ORAL-ARM RIBBON CHAIN (tail_0 -> tail_1 -> tail_2 -> tail_3)
  // Flows gracefully down from subumbrella y = 29 to strictly flush at y = 0..2
  const ribbonSegments = [
    { name: 'tail_0', parent: 'head', yTop: 29, yBot: 22, phase: 0.0, width: 3.6 },
    { name: 'tail_1', parent: 'tail_0', yTop: 22, yBot: 15, phase: 1.1, width: 3.1 },
    { name: 'tail_2', parent: 'tail_1', yTop: 15, yBot: 8, phase: 2.2, width: 2.6 },
    { name: 'tail_3', parent: 'tail_2', yTop: 8, yBot: 0, phase: 3.3, width: 2.2 },
  ];

  for (const seg of ribbonSegments) {
    partMat(seg.name, seg.parent, [0, seg.yTop, 0], [-7, seg.yBot, -7], [7, seg.yTop + 2, 7], ({ point }) => {
      for (let y = seg.yBot; y <= seg.yTop; y++) {
        const t = (seg.yTop - y) / Math.max(1, seg.yTop - seg.yBot);
        const wave = seg.phase + t * 1.1;
        const cx = Math.round(Math.sin(wave) * 1.6);
        const cz = Math.round(Math.cos(wave * 0.8) * 1.4);
        const w = Math.max(1, Math.round(seg.width * (1 - t * 0.25)));
        // Frilled cruciform ribbon cross-section (4 fluttering translucent oral-arm pleats)
        for (let dx = -w; dx <= w; dx++) {
          const isEdge = Math.abs(dx) === w;
          const isStar = isEdge && y % 3 === 0;
          point(
            cx + dx,
            y,
            cz,
            isStar ? PAL.starGold : isEdge ? PAL.ribbonCyan : PAL.ribbonLight,
            isStar ? 'emissive_rune' : 'glass'
          );
        }
        for (let dz = -w; dz <= w; dz++) {
          const isEdge = Math.abs(dz) === w;
          const isStar = isEdge && (y + 1) % 3 === 0;
          point(
            cx,
            y,
            cz + dz,
            isStar ? PAL.starAmber : isEdge ? PAL.bellLilac : PAL.ribbonMid,
            isStar ? 'emissive_rune' : 'glass'
          );
        }
      }
      // Ensure tail_3 luminous basal tip pad sits strictly flush at y = 0..2 (survives LOD1 step=2)
      if (seg.name === 'tail_3') {
        fillBox(point, -2, 0, -2, 2, 2, 2, (x, y, z) => {
          if (Math.abs(x) === 2 && Math.abs(z) === 2) return null;
          return y === 0 ? [PAL.starGold, 'emissive_rune'] : [PAL.ribbonCyan, 'glass'];
        });
      }
    });
  }

  // 9..20. FOUR 3-SEGMENT FLEXIBLE OUTER TRAILING TENTACLES (tentacle_{FL,FR,BL,BR}_{0,1,2})
  // Plus a tiny iridescent pearl-conch nameplate charm looped on tentacle_FL_1!
  const tentacleSpecs = [
    { id: 'FL', sx: -10, sz: 10, phase: 0.2, hasCharm: true },
    { id: 'FR', sx: 10, sz: 10, phase: 1.6, hasCharm: false },
    { id: 'BL', sx: -10, sz: -10, phase: 3.0, hasCharm: false },
    { id: 'BR', sx: 10, sz: -10, phase: 4.4, hasCharm: false },
  ];

  for (const { id, sx, sz, phase, hasCharm } of tentacleSpecs) {
    const segs = [
      { idx: 0, parent: 'torso', yTop: 36, yBot: 25, r: 1.5 },
      { idx: 1, parent: `tentacle_${id}_0`, yTop: 25, yBot: 14, r: 1.3 },
      { idx: 2, parent: `tentacle_${id}_1`, yTop: 14, yBot: 3, r: 1.1 },
    ];
    for (const s of segs) {
      const lo = [sx - 5, s.yBot - 2, sz - 5];
      const hi = [sx + 5, s.yTop + 3, sz + 5];
      partMat(`tentacle_${id}_${s.idx}`, s.parent, [sx, s.yTop, sz], lo, hi, ({ point, rod }) => {
        const yMid = Math.round((s.yTop + s.yBot) * 0.5);
        const ox1 = Math.round(Math.sin(phase + s.idx * 1.2) * 1.6);
        const oz1 = Math.round(Math.cos(phase + s.idx * 1.2) * 1.6);
        const ox2 = s.idx === 2 ? Math.round(Math.sin(phase + (s.idx + 1) * 1.2) * 1.8) : 0;
        const oz2 = s.idx === 2 ? Math.round(Math.cos(phase + (s.idx + 1) * 1.2) * 1.8) : 0;
        rod(
          [
            [sx, s.yTop + 2, sz, Math.max(1.7, s.r + 0.4)],
            [sx, s.yTop, sz, Math.max(1.6, s.r + 0.3)],
            [sx + ox1, yMid, sz + oz1, Math.max(1.3, s.r)],
            [sx + ox2, s.yBot, sz + oz2, Math.max(1.4, s.r)],
          ],
          s.idx === 1 ? PAL.tentacleViolet : PAL.tentacleIce,
          'glass'
        );
        // Bioluminescent star-bead nodes spaced along each trailing tentacle
        point(sx + ox1, yMid, sz + oz1, PAL.starGold, 'emissive_rune');
        point(sx + ox2, s.yBot, sz + oz2, s.idx === 2 ? PAL.starGold : PAL.bellCyan, 'emissive_rune');

        // Tiny iridescent pearl-conch nameplate charm looped on front-left tentacle
        if (hasCharm && s.idx === 1) {
          const cx = sx + ox1;
          const cy = yMid;
          const cz = sz + oz1;
          fillBox(point, cx - 2, cy - 2, cz - 1, cx + 2, cy + 1, cz + 2, (x, y, z) => {
            if (Math.abs(x - cx) === 2 && (y === cy - 2 || y === cy + 1)) return null;
            if (y === cy + 1 && x === cx) return [PAL.goldClasp, 'brass'];
            return (x + y + z) % 2 === 0
              ? [PAL.pearlShell, 'glaze']
              : [PAL.pearlBlush, 'glaze'];
          });
        }
      });
    }
  }

  const handle = rigHandle.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '星点浮水母',
  nameEn: 'Starspot Float Jelly',
  lore: '外海荧光潮池偶遇的半透明星点浮水母，晶莹冰蓝与紫罗兰渐层伞盖缀满金白星斑与荧光脉络，内腔暖光伞核熠熠生辉，触腕轻系珍珠海螺铭牌，可在海风中悠然低浮随行。',
  category: 'pet',
  domain: 'pets',
  rigCategory: 'floating_ethereal',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pet', 'companion', 'rare_morph', 'starspot_jelly', 'bioluminescent']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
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


function _i6w14RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w14WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w14RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
