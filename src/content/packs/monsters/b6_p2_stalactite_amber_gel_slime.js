/**
 * @file src/content/packs/monsters/b6_p2_stalactite_amber_gel_slime.js
 * S5_PHASE2 Wave P2F06 Seat neon03:
 * `c2_mon_stalactite_amber_gel_slime` (packId: `pack_c2_monsters_isekai_ecology`)
 * 钟乳琥珀凝胶史莱姆 / Stalactite Amber Gel Slime.
 *
 * V3.2 dual-layer gel anatomy & exact basal grounding:
 * - Main bone `torso` lofted continuously via `axialProfile` + `sculptor` with a
 *   flat spreading amber gel skirt strictly at `y = 0` (pivot `[0, 0, 0]`), concentric
 *   drip-ripple dome contours, and a carved interior chamber housing the nucleus.
 * - Embedded child bone `core` (ancient mineral crystal and fossilized ammonite nucleus)
 *   strictly contained inside the amber cavity with generous radial clearance so it
 *   never protrudes through the outer gel membrane.
 * - Top-mounted child bone `crest` sculpting the calcareous stalactite drip crown
 *   and translucent honey-amber coalescing spires.
 * - Calibrated `motionFit` (`preset: 'gel'`, `contacts: [{ id: 'base', chain: ['torso'], at: [0, 0, 0] }]`)
 *   ensuring LOD0 and LOD1 `bounds.min.y === 0` (<= 1mm).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile,
  sculptor, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amorphous_slime_elemental",
  archetype: "amorphous_slime",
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
      lashHex: '#221b18',
      eyelidHex: "#5c2c18",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#ffbe44",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([]);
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


export const ASSET_ID = 'c2_mon_stalactite_amber_gel_slime';
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
const VOXEL_SIZE = 0.016; // 1.6cm per voxel (~0.72m tall, ~0.77m diameter)

/* ============================================================================
 * 1. Coherent Amber Gel, Mineral Crystal Core & Calcite Drip Palettes
 * ========================================================================== */

const AMBER_LIGHT = paint('glaze', 0xf6c244);
const AMBER_HONEY = paint('glaze', 0xe29824);
const AMBER_DEEP = paint('glaze', 0xb86514);
const AMBER_SKIRT = paint('glaze', 0x995010);
const AMBER_FOAM = 0xffe48f;
const CALCITE_SPECK = paint('ashlar', 0xd8cdb8);

const CORE_CRYSTAL = paint('glaze', 0xffd85e);
const CORE_GLOW = 0xfff0a8;
const CORE_FOSSIL = paint('ashlar', 0x5c3618);
const CORE_MINERAL = paint('metal', 0x8f561c);

/* ============================================================================
 * 2. Slime Motion Profile, Gel Basal Contact Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.1,
  nightGlow: 0.85,
  moodTint: 'arcane_ember',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'core',
    bounds: Object.freeze({
      min: Object.freeze([-0.064, -0.016, 0.064]),
      max: Object.freeze([-0.016, 0.064, 0.112]),
    }),
    center: Object.freeze([-0.032, 0.024, 0.096]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'GlowingCore',
    irisHex: 0xffb833,
    eyelidHex: 0x5c4226,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'core',
    bounds: Object.freeze({
      min: Object.freeze([0.032, -0.016, 0.064]),
      max: Object.freeze([0.08, 0.064, 0.112]),
    }),
    center: Object.freeze([0.048, 0.024, 0.096]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'GlowingCore',
    irisHex: 0xffb833,
    eyelidHex: 0x5c4226,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Instinct',
  attackStyle: 'slime_body_slam',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'gel',
  archetype: 'floating_ethereal',
  idle: 'coil',
  strideHz: 0.78,
  sway: 0.065,
  lateral: 0.024,
  counter: 0.042,
  tailLag: 0.45,
  crestLag: 0.34,
  breathHz: 0.58,
  breath: 0.022,
  curiosity: 0.12,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.44,
});

// `special` resolves to `pulse` for `slime_elemental` in VoxelV3RigKernel
export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'death',
]);

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['torso']),
      at: Object.freeze([0, 0, 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'core',
      bone: 'core',
      at: Object.freeze([0, 0, 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Axial Loft Profile for the Amber Gel Dome
 * ========================================================================== */

// Dome profile spanning z = -22..22, centered around y = 14, clamped cleanly at y >= 0
const GEL_DOME_PROFILE = axialProfile([
  [-22, 10.0, 6.0, 9.5],
  [-16, 13.5, 16.2, 13.8],
  [-8, 15.8, 21.4, 16.5],
  [0, 16.6, 22.8, 17.6],
  [8, 15.8, 21.4, 16.5],
  [16, 13.5, 16.2, 13.8],
  [22, 10.0, 6.0, 9.5],
]);

function shadeAmberMembrane(x, y, z, v) {
  if (y < 0) return null;
  // Carve wide hollow interior chamber (radius 13.0 around [0, 15, 0]) so the suspended mineral
  // crystal & fossil core shines unmistakably through the translucent honey-amber glass-gel shell!
  const dCore = Math.hypot(x, (y - 15) * 1.08, z);
  const inStalk = x * x + z * z <= 8 && y <= 10;
  if (dCore < 13.0 && y > 3 && !inStalk) return null;

  const rHoriz = Math.hypot(x, z);
  // Soft sunlit translucent honey-amber vertical & ripple gradient
  const ripple = Math.sin(rHoriz * 0.55 - y * 0.35);
  if (y <= 2) return AMBER_SKIRT(x, y, z);
  if (y >= 27 || ripple > 0.72) return AMBER_LIGHT(x, y, z);
  if (v < -0.40) return AMBER_DEEP(x, y, z);
  return AMBER_HONEY(x, y, z);
}

/* ============================================================================
 * 4. Articulated Dual-Layer Amber Gel Rig Builder (Lazy)
 * ========================================================================== */

function fillTaperedSpire(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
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

function _w8aOrig_build(ctx = {}) {
  const builder = rig(ASSET_ID, VOXEL_SIZE, 'slime_elemental', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    solve(n, t, clip) {
      // Translucent Q-elastic gelatinous wobble + gentle floating internal core bob
      if (n.name === 'core') {
        const freq = clip === 'pulse' || clip === 'attack' || clip === 'run' ? 4.8 : 2.1;
        n.position.y = n.pivotLocal.y + VOXEL_SIZE * 1.3 * Math.sin(t * freq - 0.6);
        n.rotation.y += 0.28 * Math.sin(t * freq * 0.5);
        n.rotation.z += 0.10 * Math.cos(t * freq);
      } else if (n.name === 'crest') {
        const wobble = clip === 'pulse' || clip === 'run' ? 0.18 : 0.08;
        n.rotation.x += wobble * Math.sin(t * 3.4 - 0.5);
        n.rotation.z += wobble * Math.cos(t * 2.9 - 0.5);
      }
    },
  });

  function sculptorWithGelMat(r) {
    r.bone('root', null, [0, 0, 0]);
    return (name, parent, pivot, lo, hi, draw, defaultMat = 'glass') => {
      const dims = lo.map((n, i) => hi[i] - n + 1);
      r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
        const [a, b, c] = lo;
        const point = (x, y, z, color, mat = defaultMat) => {
          if (color != null) g.set(x - a, y - b, z - c, color, mat);
        };
        const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
        const rod = (nodes, color, mat = defaultMat) => g.sculptTaperedSpine(
          nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
          { color, material: mat, stepsPerSeg: 44 },
        );
        function loft(profile, start, end, shade, mat = defaultMat) {
          for (let z = start; z <= end; z++) {
            const [cy, rx, ry] = profile(z);
            for (let x = -Math.floor(rx); x <= rx; x++) {
              const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
              for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
                const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
                if (color != null) point(x, y, z, color, mat);
              }
            }
          }
        }
        draw({ point, clear, rod, loft });
      });
    };
  }

  const add = sculptorWithGelMat(builder);

  // 1. Main Bone `torso`: Clean Eyeless Translucent Honey-Amber Gel Outer Membrane ('glass'), Flat Skirt at y = 0
  add('torso', 'root', [0, 0, 0], [-25, 0, -25], [25, 36, 25], ({ point, loft }) => {
    loft(GEL_DOME_PROFILE, -22, 22, shadeAmberMembrane, 'glass');

    // Broad undulating flat translucent basal gel skirt strictly grounded at y = 0..3
    for (let z = -24; z <= 24; z += 1) {
      for (let x = -24; x <= 24; x += 1) {
        const ang = Math.atan2(z, x);
        const r = Math.hypot(x, z);
        const skirtR = 22.8 + 1.6 * Math.sin(ang * 5) + 0.9 * Math.cos(ang * 3);
        if (r <= skirtR) {
          const h = r > skirtR - 3.5 ? 1 : r > skirtR - 6.5 ? 2 : 3;
          for (let y = 0; y <= h; y += 1) {
            const isRim = r > skirtR - 2.2;
            const col = isRim
              ? AMBER_LIGHT(x, y, z)
              : y === 0
                ? AMBER_SKIRT(x, y, z)
                : AMBER_DEEP(x, y, z);
            point(x, y, z, col, 'glass');
          }
        }
      }
    }

    // Scattered luminous suspended amber air-bubbles floating inside the translucent dome wall!
    const bubbles = [
      [-14, 12, 9, 1.5],
      [13, 17, 10, 1.8],
      [-10, 23, -10, 1.6],
      [12, 11, -12, 1.5],
      [5, 25, 11, 1.4],
      [-15, 19, -4, 1.6],
      [0, 16, 15, 1.5],
      [-7, 11, 15, 1.3],
      [9, 22, 11, 1.3],
    ];
    for (const [bx, by, bz, br] of bubbles) {
      const ir = Math.ceil(br);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dz = -ir; dz <= ir; dz++) {
          for (let dx = -ir; dx <= ir; dx++) {
            if (dx * dx + dy * dy + dz * dz <= br * br) {
              point(bx + dx, by + dy, bz + dz, AMBER_FOAM, 'emissive_rune');
            }
          }
        }
      }
    }

    // 8 translucent amber stalactite drip-ribs sweeping gracefully down the glossy dome skirt
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      __w16cSweep(point, [
        [c * 11.0, 26, sn * 11.0, 1.2],
        [c * 16.0, 15, sn * 16.0, 1.55],
        [c * 19.2, 4, sn * 19.2, 1.9],
      ], (x, y, z) => (y < 8 ? AMBER_LIGHT(x, y, z) : AMBER_HONEY(x, y, z)), 'glass');
    }
  }, 'glass');

  // 2. Embedded Child Bone `core`: Ancient Glowing Mineral-Crystal & Fossil Nucleus (Eyeless, Vividly Visible Through Translucent Gel!)
  add('core', 'torso', [0, 15, 0], [-10, 6, -10], [10, 24, 10], ({ point }) => {
    // Faceted octahedral mineral crystal heart (radius <= 7.2, safely inside 13.0 translucent cavity)
    for (let y = 8; y <= 22; y += 1) {
      const dy = Math.abs(y - 15);
      const r = Math.max(0.9, 6.8 - dy * 0.85);
      for (let z = -7; z <= 7; z += 1) {
        for (let x = -7; x <= 7; x += 1) {
          const dist = Math.abs(x) + Math.abs(z);
          if (dist <= r * 1.35 && x * x + z * z <= r * r) {
            const isFossilSpiral =
              dy <= 2 && Math.abs(Math.hypot(x, z) - (2.6 + Math.atan2(z, x) * 0.48)) < 0.95;
            const isGlowHeart = dy <= 2 && dist <= 3.5;
            const col = isFossilSpiral
              ? CORE_FOSSIL(x, y, z)
              : isGlowHeart
                ? CORE_GLOW
                : dist >= r * 1.05
                  ? CORE_MINERAL(x, y, z)
                  : CORE_CRYSTAL(x, y, z);
            const mat = isGlowHeart ? 'emissive_rune' : (isFossilSpiral ? 'ashlar' : 'glaze');
            point(x, y, z, col, mat);
          }
        }
      }
    }
    // Radiating golden crystal shards suspended inside the translucent gel cavity
    fillTaperedSpire(point, 0, 15, 0, 6, 21, 4, 1.9, 0.7, (x, y, z, t) =>
      t > 0.55 ? CORE_GLOW : CORE_CRYSTAL(x, y, z),
    );
    fillTaperedSpire(point, 0, 15, 0, -6, 20, -4, 1.9, 0.7, (x, y, z, t) =>
      t > 0.55 ? CORE_GLOW : CORE_CRYSTAL(x, y, z),
    );
    fillTaperedSpire(point, 0, 15, 0, -5, 19, 5, 1.5, 0.6, (x, y, z, t) =>
      t > 0.55 ? CORE_GLOW : CORE_CRYSTAL(x, y, z),
    );
    // Sculptural internal amber mineral rings framing the floating crystal heart
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const rx = Math.cos(a) * 6.4;
      const rz = Math.sin(a) * 6.4;
      __w16cSweep(point, [
        [rx * 0.5, 10, rz * 0.5, 1.35],
        [rx, 15, rz, 1.15],
        [rx * 0.45, 21, rz * 0.45, 0.9],
      ], i % 2 === 0 ? CORE_CRYSTAL(rx, 15, rz) : CORE_GLOW, i % 2 === 0 ? 'glaze' : 'emissive_rune');
    }
  }, 'emissive_rune');

  // 3. Top-Mounted Child Bone `crest`: Translucent Amber Stalactite Drip Crown ('glass' + glowing honey tips)
  add('crest', 'torso', [0, 32, 0], [-12, 28, -12], [12, 46, 12], ({ point }) => {
    // Concentric translucent ripple collar seating seamlessly into the upper gel dome
    for (let z = -10; z <= 10; z += 1) {
      for (let x = -10; x <= 10; x += 1) {
        const r = Math.hypot(x, z);
        if (r <= 9.5) {
          const h = 30 + Math.round(3.5 * Math.cos((r / 9.5) * Math.PI * 0.5));
          for (let y = 29; y <= h; y += 1) {
            const col =
              r > 7.5 && y === h
                ? AMBER_FOAM
                : r < 3.5
                  ? CALCITE_SPECK(x, y, z)
                  : AMBER_LIGHT(x, y, z);
            point(x, y, z, col, r < 3.0 ? 'ashlar' : 'glass');
          }
        }
      }
    }
    // Central tall translucent amber stalactite drip spire & four satellite drip peaks
    fillTaperedSpire(point, 0, 32, 0, 0, 45, 0, 3.6, 0.8, (x, y, z, t) =>
      t > 0.78 ? AMBER_FOAM : t > 0.4 ? AMBER_LIGHT(x, y, z) : AMBER_HONEY(x, y, z),
    );
    const satellites = [
      [5, 31, 4, 7, 40, 6, 2.2],
      [-5, 31, 4, -7, 39, 5, 2.0],
      [4, 31, -5, 6, 38, -7, 2.0],
      [-4, 31, -5, -6, 39, -6, 2.1],
    ];
    for (const [x0, y0, z0, x1, y1, z1, r0] of satellites) {
      fillTaperedSpire(point, x0, y0, z0, x1, y1, z1, r0, 0.7, (x, y, z, t) =>
        t > 0.7 ? AMBER_FOAM : AMBER_HONEY(x, y, z),
      );
    }
  }, 'glass');

  const handle = builder.complete();
  // Add gentle volume-preserving translucent jelly squash-and-stretch during live animation
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t = 0, clip = 'idle', params = {}) => {
    const ok = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    const isMove = key === 'walk' || key === 'run';
    const isPulse = key === 'pulse' || key === 'special' || key === 'attack';
    const freq = key === 'run' ? 6.0 : isMove ? 3.8 : isPulse ? 5.2 : 2.3;
    const amp = key === 'death' ? 0 : isPulse ? 0.14 : isMove ? 0.12 : 0.055;
    const sy = key === 'death' ? 0.48 : 1 + amp * Math.sin(t * freq);
    const sxz = 1 / Math.sqrt(Math.max(0.4, sy));
    const torso = handle.joints?.torso;
    if (torso) {
      torso.scale = { x: sxz, y: sy, z: sxz };
      torso.object3D?.scale?.set?.(sxz, sy, sxz);
    }
    return ok;
  };
  return handle;
}

/* ============================================================================
 * 5. Asset Entry & Lazy Factory Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.40, y: 0, z: -0.40 }),
  max: Object.freeze({ x: 0.40, y: 0.74, z: 0.40 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.36, y: 0, z: -0.36 }),
      max: Object.freeze({ x: 0.36, y: 0.68, z: 0.36 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  core: Object.freeze({ bone: 'core', offset: Object.freeze([0, 0, 0]) }),
  crest: Object.freeze({ bone: 'crest', offset: Object.freeze([0, 0.2, 0]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 90000,
  maxDrawCalls: 8,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c2_mon_stalactite_amber_gel_slime',
  kind: 'creature_portrait',
  amberHex: 0xf6c244,
  coreHex: 0xffd85e,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'slime_elemental',
  sizeTier: 'small_gel',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = build({
    ...ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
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

function _w8aOrig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '钟乳琥珀凝胶史莱姆',
    nameEn: 'Stalactite Amber Gel Slime',
    lore: '栖息在地下钟乳岩洞中的透亮琥珀金凝胶魔物，平展裙边紧贴湿润石面，体内琥珀腔裹藏古矿晶化石核，顶生钟乳垂滴晶冠。',
    icon: ICON_RECIPE.recipeId,
    tags: ['monster', 'isekai_ecology', 'slime', 'amber_gel', 'stalactite', 'slime_elemental'],
    rigCategory: 'slime_elemental',
    voxelSize: VOXEL_SIZE,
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
  name: '钟乳琥珀凝胶史莱姆',
  nameEn: 'Stalactite Amber Gel Slime',
  lore: '栖息在地下钟乳岩洞中的透亮琥珀金凝胶魔物，平展裙边紧贴湿润石面，体内琥珀腔裹藏古矿晶化石核，顶生钟乳垂滴晶冠。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'isekai_ecology',
    'slime',
    'amber_gel',
    'stalactite',
    'slime_elemental',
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
