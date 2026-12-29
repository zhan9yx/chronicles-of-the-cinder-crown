/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_blind_cave_whitefish.js
 * Creature V3.2 subterranean aquatic module: Blind Cave Whitefish (盲眼洞白鱼, c7_life_blind_cave_whitefish).
 * Translucent alabaster-white and pale blush-pink subterranean cave fish with recessed eyeless
 * sockets, four delicate sensory barbels, articulated suction mouth via oralSculpt, continuous
 * multi-segment flexible spine (spine_0..spine_3 + tail_0..tail_2), paired wing-like translucent
 * pectoral and pelvic fins, dorsal fin, and flowing forked caudal fin grounded cleanly at y = 0.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.006,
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
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2ca52",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([]);
export const eyeSockets = EYE_SOCKETS;
export const EYELESS_REASON = "subterranean_blind_fish";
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


export const ASSET_ID = 'c7_life_blind_cave_whitefish';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.006;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_charge',
  'attack_bite',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ eyeless: true });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  tailLag: 0.92,
  strideHz: 1.85,
  sway: 0.16,
  bob: 0.016,
  jawOpen: 0.36,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'gel',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const CAVEFISH_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.22, 0.22], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.3 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.18], ry: [-0.32, 0.32], rz: [-0.14, 0.14], bend: 0.34 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.2, 0.2], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.4 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.22, 0.22], ry: [-0.44, 0.44], rz: [-0.18, 0.18], bend: 0.46 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.48, 0.48], rz: [-0.2, 0.2], bend: 0.5 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.26, 0.26], ry: [-0.54, 0.54], rz: [-0.22, 0.22], bend: 0.56 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.6, 0.6], rz: [-0.24, 0.24], bend: 0.62 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.48, 0.48], ry: [-0.52, 0.52], rz: [-0.58, 0.58] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.48, 0.48], ry: [-0.52, 0.52], rz: [-0.58, 0.58] }),
  pelvic_fin_L: jointLimits('pelvic_fin_L', false, { rx: [-0.36, 0.36], ry: [-0.38, 0.38], rz: [-0.42, 0.42] }),
  pelvic_fin_R: jointLimits('pelvic_fin_R', false, { rx: [-0.36, 0.36], ry: [-0.38, 0.38], rz: [-0.42, 0.42] }),
  dorsal_fin: jointLimits('dorsal_fin', false, { rx: [-0.2, 0.2], ry: [-0.3, 0.3], rz: [-0.34, 0.34] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -14 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout_tip',
      bone: 'head',
      at: Object.freeze([0, 0, 19 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Alabaster-white translucent cavefish skin with faint blush-pink vascular undertone
  alabasterPure: 0xf8fafc,
  alabasterMain: 0xecf1f7,
  alabasterMist: 0xdbe4ef,
  blushPale: 0xf7dce5,
  blushGill: 0xedb8c9,
  gillCleft: 0xd999ae,
  lateralSense: 0xc9d7e8,
  // Recessed vestigial eyeless socket skin
  eyeSocketPale: 0xe6c7d2,
  eyeRimWhite: 0xf2f5fa,
  // Delicate sensory barbels
  barbelBase: 0xf2ccd9,
  barbelTip: 0xfaf5f7,
  // Translucent veil-like fins with milky rays
  finVeil: 0xe8eff8,
  finRay: 0xfbfdff,
  finBlush: 0xf4dce6,
  finEdge: 0xd5e2f0,
  // Oral cavity
  throat: 0x995868,
  palate: 0xc97d8e,
  gum: 0x2e2420,
  tongue: 0xebb0be,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function cavefishShade(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Subtle translucent pink vascular glow along gill region (z = 14..18)
  if (z >= 14 && z <= 18 && Math.abs(nx) > 0.55 && ny < 0.25) {
    return z === 15 ? PAL.gillCleft : PAL.blushGill;
  }
  // Sensitive lateral line running cleanly along mid-flank
  if (Math.abs(ny) < 0.12 && Math.abs(nx) > 0.72 && z > -24 && z < 16) {
    return PAL.lateralSense;
  }
  // Pale blush-white translucent belly
  if (ny < -0.35) {
    return h > 0.5 ? PAL.blushPale : PAL.alabasterPure;
  }
  // Cool misty alabaster dorsal ridge
  if (ny > 0.45) {
    return h > 0.6 ? PAL.alabasterMist : PAL.alabasterMain;
  }
  return h > 0.65 ? PAL.alabasterPure : h < 0.22 ? PAL.blushPale : PAL.alabasterMain;
}

function buildBodyProfile() {
  // Slender fusiform subterranean cavefish tapering gracefully from snout (+34) to peduncle (-26)
  return axialProfile([
    [-26, 14.0, 1.3, 2.0],
    [-20, 14.0, 2.0, 3.0],
    [-12, 14.0, 3.2, 4.6],
    [-4, 14.0, 4.5, 6.2],
    [4, 14.2, 5.4, 7.2],
    [12, 14.2, 5.6, 7.2],
    [19, 14.0, 5.0, 6.4],
    [25, 13.8, 4.0, 5.2],
    [30, 13.4, 2.8, 3.8],
    [33, 13.0, 1.8, 2.4],
    [35, 12.8, 1.1, 1.5],
  ]);
}

function buildCavefishRig(id = ASSET_ID, ctx = {}) {
  const profile = buildBodyProfile();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Articulated subterranean suction mouth via oralSculpt
  const hinge = [0, 12, 23];
  const mouth = oralSculpt(profile, {
    hinge,
    lip: (z) => 12.2 + 0.04 * (z - 23),
    tip: 34,
    baleen: false,
    skin: cavefishShade,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugHead = loftSocketPlug(profile, 15, -1, 0.32, 2);
  const plugS1 = loftSocketPlug(profile, 6, 1, 0.34, 2);
  const plugS2 = loftSocketPlug(profile, -2, 1, 0.38, 2);
  const plugS3 = loftSocketPlug(profile, -10, 1, 0.42, 2);
  const plugT0 = loftSocketPlug(profile, -18, 1, 0.46, 2);

  const kernel = rig(id, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    oral: mouth.meta,
    limits: CAVEFISH_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  _w13WrapBones(
    kernel,
    () => 'skin_living',
    () => 'skin_living',
  );

  const part = sculptor(kernel);
  const sculptOralBone = (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const origin = pivot.map((v, i) => v - lo[i]);
    kernel.bone(name, parent, pivot, dims, origin, (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color) => {
        const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
        if (color != null && ix >= 0 && iy >= 0 && iz >= 0 && ix < dims[0] && iy < dims[1] && iz < dims[2]) g.set(ix, iy, iz, color);
      };
      const clear = (x, y, z) => {
        const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix < dims[0] && iy < dims[1] && iz < dims[2]) g.clear(ix, iy, iz);
      };
      const rod = (nodes, color) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, stepsPerSeg: 44 },
      );
      function loft(prof, start, end, shade) {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = prof(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (color != null) point(x, y, z, color);
            }
          }
        }
      }
      drawFn({ point, clear, rod, loft, g });
    });
  };

  // 1. SPINE_0 (anterior shoulder trunk behind gills, z = 6..16)
  part('spine_0', 'root', [0, 14, 12], [-8, 5, 3], [8, 24, 19], (draw) => {
    draw.loft(profile, 6, 16, cavefishShade);
    const addCap = (zEdge, dir) => {
      const [cy, rx0, ry0] = profile(zEdge);
      for (let i = 1; i <= 3; i++) {
        const z = zEdge + dir * i;
        const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
        const rx = rx0 * scale;
        const ry = ry0 * scale;
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
          for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
            if (Math.hypot(x / rx, (y - cy) / ry) <= 1.0) {
              draw.point(x, y, z, cavefishShade(x, y, z, (y - cy) / ry, x / rx, 0));
            }
          }
        }
      }
    };
    addCap(6, -1);
    addCap(16, 1);
  });

  // 2. HEAD (translucent pink-blushed operculum, recessed eyeless sockets, 4 sensory barbels, oralSculpt snout)
  sculptOralBone('head', 'spine_0', [0, 14, 15], [-10, 5, plugHead.from], [10, 23, 39], (draw) => {
    plugHead.draw(draw.loft, PAL.blushPale);
    draw.loft(profile, 15, 34, (x, y, z, ny, nx, depth) => {
      // Subtle recessed vestigial eyeless sockets (depth === 0 outer voxel omitted to form shallow dimple)
      if (depth === 0 && Math.abs(x) >= 3 && (z - 26) ** 2 + (y - 15) ** 2 <= 2.2) return null;
      return mouth.upper(x, y, z, ny, nx, depth);
    });

    // Soft blush-pink skin lining the recessed blind eye dimples (no dark pupil)
    for (const s of [-1, 1]) {
      draw.point(s * 3, 15, 26, PAL.eyeSocketPale);
      draw.point(s * 3, 15, 25, PAL.eyeSocketPale);
      draw.point(s * 4, 16, 26, PAL.eyeRimWhite);
      draw.point(s * 4, 14, 26, PAL.eyeRimWhite);
    }

    // Strictly enclosed internal throat bulkhead (z=23..25) behind closed mouth inside alabaster head
    for (let z = 23; z <= 25; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 10; y <= 14; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 8, z, PAL.alabasterMain);
        draw.point(x, 9, z, PAL.alabasterMain);
      }
      for (const sx of [-3, 3]) {
        for (let y = 9; y <= 14; y++) draw.point(sx, y, z, PAL.alabasterMain);
      }
    }
    // Strictly interior upper palate vault (z=30..31) within existing snout height (y <= 16)
    for (let z = 30; z <= 31; z++) {
      draw.point(-2, 12, z, PAL.alabasterMain);
      draw.point(2, 12, z, PAL.alabasterMain);
      for (let x = -1; x <= 1; x++) {
        const roofY = x === 0 ? 15 : 14;
        for (let y = 11; y < roofY; y++) draw.clear(x, y, z);
        draw.point(x, roofY, z, PAL.palate);
        draw.point(x, roofY + 1, z, PAL.alabasterMain);
      }
    }
    // Seal front upper snout tip (z=32..34) in solid alabaster so zero palate peeks out
    for (let z = 32; z <= 34; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 13; y <= 14; y++) {
          if (Math.abs(x) <= (z >= 34 ? 0 : 1)) draw.point(x, y, z, PAL.alabasterPure);
        }
      }
    }

    // Two pairs of slender sensitive sensory barbels sweeping forward & outward from snout
    for (const s of [-1, 1]) {
      // Longer lateral rostral barbel
      draw.rod(
        [
          [s * 2.2, 12.6, 32.0, 0.75],
          [s * 5.2, 11.4, 34.8, 0.65],
          [s * 8.2, 10.2, 36.8, 0.55],
        ],
        (x, y, z) => (z >= 35 ? PAL.barbelTip : PAL.barbelBase),
      );
      // Shorter anterior lower-lip feeler barbel
      draw.rod(
        [
          [s * 1.4, 11.8, 33.4, 0.65],
          [s * 3.0, 9.8, 35.8, 0.55],
        ],
        PAL.barbelTip,
      );
    }
  });

  // 3. JAW (articulated lower cavefish jaw carved by oralSculpt)
  sculptOralBone('jaw', 'head', hinge, [-5, 7, hinge[2] - 2], [5, 15, 35], (draw) => {
    draw.loft(profile, hinge[2], 33, mouth.lower);
    // Strictly interior recessed tongue trough (z=30..31) enclosed by solid alabaster lower lip & chin (y >= 9)
    for (let z = 30; z <= 31; z++) {
      draw.point(-2, 13, z, PAL.alabasterPure);
      draw.point(2, 13, z, PAL.alabasterPure);
      draw.point(-2, 12, z, PAL.alabasterPure);
      draw.point(2, 12, z, PAL.alabasterPure);
      draw.point(-2, 11, z, PAL.alabasterPure);
      draw.point(2, 11, z, PAL.alabasterPure);
      for (let x = -1; x <= 1; x++) {
        const floorY = x === 0 ? 10 : 11;
        for (let y = 14; y > floorY; y--) draw.clear(x, y, z);
        draw.point(x, floorY, z, PAL.tongue);
        draw.point(x, floorY - 1, z, PAL.alabasterPure);
      }
    }
    // Seal front lower lip/chin (z=32..33) in solid alabaster
    for (let z = 32; z <= 33; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 9; y <= 12; y++) draw.point(x, y, z, PAL.alabasterPure);
      }
    }
  });

  // 4-5. WING-LIKE TRANSLUCENT PECTORAL FINS (`fin_L`, `fin_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -17 : 4;
    const x1 = s < 0 ? -4 : 17;
    part(`fin_${tag}`, 'spine_0', [s * 5, 10, 14], [x0, 3, 2], [x1, 14, 16], (draw) => {
      // Broad delicate fan-like pectoral wing extending out & back for cave-current sensing
      for (let i = 0; i <= 11; i++) {
        const t = i / 11;
        const x = Math.round(s * (5 + t * 11));
        const yLead = Math.round(10.4 - t * 3.8);
        const zLead = Math.round(14.5 - t * 3.5);
        const chord = Math.max(2, Math.round(7.5 * (1 - t * 0.35)));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const y = Math.round(yLead - dz * 0.15);
          const isRay = dz === 0 || (i % 3 === 0 && dz < chord);
          const col = isRay ? PAL.finRay : dz === chord ? PAL.finEdge : dz % 2 === 0 ? PAL.finVeil : PAL.finBlush;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 6. SPINE_1 (mid-anterior trunk supporting dorsal fin & paired pelvic fins, z = -2..6)
  part('spine_1', 'spine_0', [0, 14, 6], [-7, 5, -4], [7, 23, plugS1.to + 1], (draw) => {
    plugS1.draw(draw.loft, PAL.alabasterMain);
    draw.loft(profile, -2, 6, cavefishShade);
  });

  // 7. DORSAL_FIN (translucent veil-like dorsal crest fin attached to spine_1)
  part('dorsal_fin', 'spine_1', [0, 21, 3], [-2, 19, -11], [2, 31, 6], (draw) => {
    for (let z = -9; z <= 4; z++) {
      const t = (4 - z) / 13;
      const h = Math.round(Math.sin(t * Math.PI) * 8.5 + 1.5);
      for (let dy = 0; dy <= h; dy++) {
        const y = 20 + dy;
        const isRay = dy === 0 || z % 3 === 0;
        const col = isRay ? PAL.finRay : dy === h ? PAL.finEdge : PAL.finVeil;
        draw.point(0, y, z, col);
      }
    }
  });

  // 8-9. PAIRED PELVIC FINS (`pelvic_fin_L`, `pelvic_fin_R`) touching y = 0 cleanly for stable grounding
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -9 : 1;
    const x1 = s < 0 ? -1 : 9;
    part(`pelvic_fin_${tag}`, 'spine_1', [s * 2, 7, 1], [x0, 0, -9], [x1, 9, 4], (draw) => {
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        const x = Math.round(s * (2 + t * 5.5));
        const yBot = Math.max(0, Math.round(6.5 - t * 6.5));
        const zLead = Math.round(2 - t * 3);
        const chord = Math.max(2, Math.round(5.5 * (1 - t * 0.25)));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const col = dz === 0 ? PAL.finRay : dz === chord ? PAL.finEdge : PAL.finVeil;
          draw.point(x, yBot, z, col);
          if (yBot + 1 <= 7) draw.point(x, yBot + 1, z, PAL.finBlush);
        }
      }
    });
  }

  // 10. SPINE_2 (mid-posterior trunk with delicate translucent anal fin, z = -10..-2)
  part('spine_2', 'spine_1', [0, 14, -2], [-6, 2, -12], [6, 22, plugS2.to + 1], (draw) => {
    plugS2.draw(draw.loft, PAL.alabasterMain);
    draw.loft(profile, -10, -2, cavefishShade);
    // Translucent ventral anal fin keel
    for (let z = -10; z <= -3; z++) {
      const t = (-3 - z) / 7;
      const depth = Math.round(Math.sin(t * Math.PI) * 4.5 + 1.5);
      for (let dy = 0; dy <= depth; dy++) {
        draw.point(0, 8 - dy, z, dy === depth ? PAL.finEdge : z % 2 === 0 ? PAL.finRay : PAL.finVeil);
      }
    }
  });

  // 11. SPINE_3 (anterior caudal peduncle, z = -18..-10)
  part('spine_3', 'spine_2', [0, 14, -10], [-5, 6, -20], [5, 21, plugS3.to + 1], (draw) => {
    plugS3.draw(draw.loft, PAL.alabasterMain);
    draw.loft(profile, -18, -10, cavefishShade);
  });

  // 12. TAIL_0 (posterior slender peduncle leading into caudal fan, z = -26..-18)
  part('tail_0', 'spine_3', [0, 14, -18], [-4, 8, -27], [4, 20, plugT0.to + 1], (draw) => {
    plugT0.draw(draw.loft, PAL.alabasterMist);
    draw.loft(profile, -26, -18, cavefishShade);
  });

  // 13. TAIL_1 (broad translucent inner caudal fan web, z = -34..-25)
  part('tail_1', 'tail_0', [0, 14, -26], [-3, 5, -35], [3, 23, -24], (draw) => {
    for (let z = -34; z <= -25; z++) {
      const t = (-25 - z) / 9;
      const halfH = Math.round(2.4 + t * 6.0);
      for (let dy = -halfH; dy <= halfH; dy++) {
        const y = 14 + dy;
        const isRay = Math.abs(dy) === halfH || dy % 3 === 0;
        const col = isRay ? PAL.finRay : Math.abs(dy) < 2 ? PAL.finBlush : PAL.finVeil;
        draw.point(0, y, z, col);
        if (t < 0.35 && Math.abs(dy) <= 2) {
          draw.point(-1, y, z, PAL.alabasterMist);
          draw.point(1, y, z, PAL.alabasterMist);
        }
      }
    }
  });

  // 14. TAIL_2 (flowing forked upper & lower translucent caudal fin lobes, z = -44..-33)
  part('tail_2', 'tail_1', [0, 14, -34], [-2, 2, -45], [2, 26, -32], (draw) => {
    for (let z = -44; z <= -33; z++) {
      const t = (-33 - z) / 11;
      const outerH = Math.round(8.4 + t * 3.0);
      const notchH = Math.round(1.0 + t * 6.5);
      for (let dy = -outerH; dy <= outerH; dy++) {
        // Deep graceful caudal fork notch formed by omitting center voxels
        if (Math.abs(dy) < notchH) continue;
        const y = 14 + dy;
        const isEdge = Math.abs(dy) === outerH || z <= -43;
        const col = isEdge ? PAL.finEdge : dy % 2 === 0 ? PAL.finRay : PAL.finVeil;
        draw.point(0, y, z, col);
      }
    }
  });

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildCavefishRig(ASSET_ID, ctx);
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

const CAVEFISH_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '盲眼洞白鱼',
  nameEn: 'Eyeless Alabaster Karst Cave Whitefish',
  rigCategory: 'serpentine_aquatic',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildCavefishRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '盲眼洞白鱼',
  nameEn: 'Eyeless Alabaster Karst Cave Whitefish',
  lore: '地下溶洞暗河静水潭独有的无色素盲鱼，通体乳白泛浅粉半透光泽，眼位退化浅凹，吻侧生四根灵敏触须与薄翼状胸鳍、宽柔分叉尾鳍。',
  category: 'fauna',
  subCategory: 'subterranean_aquatic',
  domain: 'flora',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.21, h: 0.19, d: 0.49 }),
  tags: Object.freeze(['flora', 'aquatic', 'fish', 'cave_whitefish', 'subterranean_river', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 104,
    maxPrimitives: 156,
    sharedMaterialKeys: Object.freeze(['skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'blind_cave_whitefish',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: CAVEFISH_ARCHETYPE_INSTANCE,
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

function _w13WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v) continue;
          const _s = v >>> 24;
          const _ck = _s > 0 ? g.materialKeys[_s - 1] : undefined;
          if (_ck === 'eye_cornea' || _ck === 'eyelid_skin') continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== _ck) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
