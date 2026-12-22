/**
 * @file src/content/packs/fauna/creature_families_core/fam_dog_domestic.js
 * Session 5 Priority 1 Creature Family Modeling - Domestic Dog / Hound (`hound`, 4 of 4 looks).
 *
 * Implements `cfam_hound_domestic_companion` (`TameablePetArchetypeBase`, `v3_mastercraft`)
 * covering upright-ear shepherd (`base`) and lop-ear tracking hound (`folded_ears`) forms
 * across standard village coat (`null`) and autumn oak woodland thick coat (`thick_ruff`).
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
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.17,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.17, dorsalKeel: 0.08, ventralKeel: 0.07,
      flankFlat: 0.19, pearBias: 0.07, croupGroove: 0.04,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.14, 0.27, 18),
  });
}
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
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
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f2b434",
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
        -0.084,
        0.036,
        0.096
      ],
      "max": [
        -0.012,
        0.108,
        0.18
      ]
    },
    "center": [
      -0.066,
      0.054,
      0.156
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "Round",
    "irisHex": "#f2b434",
    "eyelidHex": "#c29864",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b434",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.024,
        0.036,
        0.096
      ],
      "max": [
        0.096,
        0.108,
        0.18
      ]
    },
    "center": [
      0.078,
      0.054,
      0.156
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "Round",
    "irisHex": "#f2b434",
    "eyelidHex": "#c29864",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b434",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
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


const ASSET_ID = 'cfam_hound_domestic_companion';
const VOXEL_SIZE_M = 0.012;

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.26,
  moodTint: Object.freeze([0.54, 0.34, 0.16]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.084, 0.036, 0.096]),
      max: Object.freeze([-0.012, 0.108, 0.18]),
    }),
    center: Object.freeze([-0.066, 0.054, 0.156]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.012,
    pupilShape: 'Round',
    irisHex: 0x8e5620,
    eyelidHex: 0xc29864,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, 0.036, 0.096]),
      max: Object.freeze([0.096, 0.108, 0.18]),
    }),
    center: Object.freeze([0.078, 0.054, 0.156]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.012,
    pupilShape: 'Round',
    irisHex: 0x8e5620,
    eyelidHex: 0xc29864,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'digitigrade',
  attackStyle: 'canid_lunge_bite',
  intelligenceTier,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
  idle: 'forage',
  strideHz: 2.08,
  sway: 0.064,
  lateral: 0.012,
  counter: 0.062,
  tailLag: 0.78,
  crestLag: 0.30,
  breathHz: 0.84,
  breath: 0.006,
  curiosity: 0.24,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
});

const HOUND_FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const HOUND_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HOUND_FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HOUND_FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HOUND_FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HOUND_FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 2 * VOXEL_SIZE_M, 24 * VOXEL_SIZE_M]),
      ...HOUND_FIT_FRAME,
    }),
  ]),
});

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, drawFn) {
  const [a, b, c] = lo;
  const dims = [hi[0] - a + 1, hi[1] - b + 1, hi[2] - c + 1];
  const origin = [pivot[0] - a, pivot[1] - b, pivot[2] - c];
  model.bone(name, parent, pivot, dims, origin, (g) => {
    const setMat = (x, y, z, color, matKey) => {
      if (color == null) return;
      if (matKey != null) g.set(x - a, y - b, z - c, color, matKey);
      else g.set(x - a, y - b, z - c, color);
    };
    const point = (x, y, z, color, matKey) => setMat(x, y, z, color, matKey);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const __legacySweep = (pts, colorOrFn, matKey) => {
      const col = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0, z0, r0] = pts[i];
        const [x1, y1, z1, r1] = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = x0 + (x1 - x0) * t;
          const cy = y0 + (y1 - y0) * t;
          const cz = z0 + (z1 - z0) * t;
          const r = r0 + (r1 - r0) * t;
          const ri = Math.ceil(r);
          const xStart = Math.round(cx) - ri;
          const xEnd = Math.round(cx) + ri;
          const yStart = Math.round(cy) - ri;
          const yEnd = Math.round(cy) + ri;
          const zStart = Math.round(cz) - ri;
          const zEnd = Math.round(cz) + ri;
          for (let z = zStart; z <= zEnd; z++) {
            for (let y = yStart; y <= yEnd; y++) {
              for (let x = xStart; x <= xEnd; x++) {
                if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= r * r + 0.25) {
                  setMat(x, y, z, col(x, y, z), matKey);
                }
              }
            }
          }
        }
      }
    };
    const loft = (sections, zFrom, zTo, shadeFn, matKey) => {
      const z0 = Math.round(Math.min(zFrom, zTo));
      const z1 = Math.round(Math.max(zFrom, zTo));
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = sections(z);
        if (rx <= 0 || ry <= 0) continue;
        const x0 = Math.floor(-rx);
        const x1 = Math.ceil(rx);
        const y0 = Math.floor(cy - ry);
        const y1 = Math.ceil(cy + ry);
        for (let y = y0; y <= y1; y++) {
          const v = (y - cy) / ry;
          for (let x = x0; x <= x1; x++) {
            const u = x / rx;
            const d2 = u * u + v * v;
            if (d2 <= 1) {
              const depth = 1 - Math.sqrt(d2);
              const col = typeof shadeFn === 'function' ? shadeFn(x, y, z, v, u, depth) : shadeFn;
              setMat(x, y, z, col, matKey);
            }
          }
        }
      }
    };
    drawFn({ point, sweepLegacy: __legacySweep, loft , clear });
  });
}

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_tail_sweep',
  'graze',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'hound',
  ranks: Object.freeze(['adult']),
  forms: Object.freeze(['base', 'folded_ears']),
  looks: Object.freeze([
    Object.freeze({ familyId: 'hound', rank: 'adult', specialty: null, form: 'base', regional: 'thick_ruff' }),
    Object.freeze({ familyId: 'hound', rank: 'adult', specialty: null, form: 'folded_ears', regional: 'thick_ruff' }),
  ]),
});

const DEFAULT_LOOK = Object.freeze({
  familyId: 'hound',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'adult_base_standard',
    labelZh: '立耳牧羊家犬',
    look: DEFAULT_LOOK,
  }),
  Object.freeze({
    key: 'adult_folded_ears_standard',
    labelZh: '垂耳嗅猎家犬',
    look: Object.freeze({ familyId: 'hound', rank: 'adult', specialty: null, form: 'folded_ears', regional: null }),
  }),
  Object.freeze({
    key: 'adult_base_thick_ruff',
    labelZh: '秋栎厚领牧羊犬',
    look: CREATURE_FAMILY.looks[0],
  }),
  Object.freeze({
    key: 'adult_folded_ears_thick_ruff',
    labelZh: '秋栎厚领嗅猎犬',
    look: CREATURE_FAMILY.looks[1],
  }),
]);

// Continuous bind-lattice axial profile: upward-curving friendly sickle tail (-48..-23),
// tucked waist and deep brisket (-22..20, shoulder height ~0.56m), rising collar neck (21..30),
// and broad domestic cranium with defined forehead stop and wet black snout tip (31..55).
const HOUND_SECTIONS = axialProfile([
  [-48, 53.2, 2.2, 2.4],
  [-41, 48.2, 3.8, 4.0],
  [-32, 43.2, 4.6, 4.8],
  [-23, 39.8, 5.2, 5.2],
  [-16, 38.4, 8.2, 7.6],
  [-5, 38.6, 7.4, 6.8],
  [7, 37.6, 9.0, 9.2],
  [16, 37.6, 9.4, 9.2],
  [22, 41.6, 8.4, 8.6],
  [29, 46.8, 8.4, 8.4],
  [35, 50.0, 10.2, 9.2],
  [41, 50.2, 8.8, 8.0],
  [46, 49.0, 6.8, 6.0],
  [52, 48.6, 5.4, 4.8],
  [55, 48.6, 4.0, 3.7],
]);

const furSable = paint('fur', 0xb6783c);
const furRusset = paint('fur', 0x94582a);
const furSaddle = paint('fur', 0x362d28);
const furCharcoal = paint('fur', 0x26201d);
const furCream = paint('fur', 0xf0e6d2);
const furBibWhite = paint('fur', 0xf7f2e7);
const furUnderbelly = paint('fur', 0xdec8a4);
const noseLeather = paint('glaze', 0x1b191a);
const pawPadDark = paint('ashlar', 0x2b2524);
const clawHorn = 0x3b322c;
const earInnerPink = paint('fur', 0xc9857d);
const eyeAmber = 0xc87d28;
const eyeDark = 0x161212;
const eyeSpark = 0xfaf6ee;

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: 'hound',
    rank: 'adult',
    specialty: null,
    form: rawLook.form === 'folded_ears' ? 'folded_ears' : 'base',
    regional: rawLook.regional === 'thick_ruff' ? 'thick_ruff' : null,
  };
}

function makeCoatShader(look) {
  const isHound = look.form === 'folded_ears';
  const hasRuff = look.regional === 'thick_ruff';
  return (x, y, z, v, u) => {
    const absX = Math.abs(x);
    // White lantern tail tip characteristic of domestic herding and tracking dogs
    if (z <= -42) {
      return v > 0.25 ? furBibWhite(x, y, z) : furCream(x, y, z);
    }
    // Warm white chest bib, throat blaze, and belly countershading
    if (z >= 10 && z <= 35 && v < -0.18 && absX <= 5.5) {
      return hasRuff && (y + z) % 4 === 0 ? furCream(x, y, z) : furBibWhite(x, y, z);
    }
    if (v < -0.46) {
      return z > -18 && z < 16 ? furCream(x, y, z) : furUnderbelly(x, y, z);
    }
    // Forehead white blaze between eyes and muzzle bridge
    if (z >= 37 && z <= 51 && v > 0.18 && absX <= 1.6) {
      return furBibWhite(x, y, z);
    }
    // Dark wet nose leather at snout apex (strictly above upper lip line y >= 50)
    if (z >= 53 && y >= 50 && absX <= 3) {
      return noseLeather(x, y, z);
    }
    // Dark saddle blanket over back and upper tail base
    const saddleStart = isHound ? -19 : -24;
    const saddleEnd = isHound ? 15 : 19;
    if (z >= saddleStart && z <= saddleEnd && v > (isHound ? 0.16 : 0.06)) {
      return v > 0.58 ? furCharcoal(x, y, z) : furSaddle(x, y, z);
    }
    // Tracking hound russet temple patches vs shepherd dark mask
    if (z >= 32 && z <= 41 && v > 0.35 && absX >= 3) {
      return isHound ? furRusset(x, y, z) : furSaddle(x, y, z);
    }
    if (Math.abs(u) > 0.68 && z >= -14 && z <= 22) {
      return furRusset(x, y, z);
    }
    return furSable(x, y, z);
  };
}

function sculptCanineLimb(part, s, side, front, look) {
  const tag = (front ? 'F' : 'B') + side;
  const thickRuff = look.regional === 'thick_ruff';
  const hip = front ? [s * 8, 36, 15] : [s * 7, 37, -15];
  const knee = front ? [s * 9, 22, 13] : [s * 9, 23, -11];
  const hock = front ? [s * 9, 13, 15] : [s * 9, 13, -18];
  const ankle = front ? [s * 9, 6, 16] : [s * 9, 6, -16];
  const xLo = s < 0 ? -16 : 2;
  const xHi = s < 0 ? -2 : 16;
  const zCenter = front ? 15 : -15;

  part(
    `leg_${tag}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [xLo, 17, zCenter - 11],
    [xHi, 44, zCenter + 11],
    ({ point }) => {
      __w13aSweep(point, [[...hip, front ? 4.5 : 5.2], [...knee, 3.8]], furSable);
      __w13aSweep(point, [[s * 9, hip[1] - 3, hip[2] + (front ? 2 : -2), 4.0], [...knee, 3.2]], furRusset);
      if (!front && thickRuff) {
        // Feathered autumn woodland hind-breeches along rear thigh
        __w13aSweep(point, 
          [
            [s * 8, 35, -18, 3.4],
            [s * 10, 29, -20, 2.8],
            [s * 10, 23, -17, 1.8],
          ],
          furCream
        );
        for (let y = 24; y <= 34; y += 3) {
          point(s * 11, y, -19, furBibWhite(s * 11, y, -19));
        }
      }
    }
  );

  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    knee,
    [xLo, 3, zCenter - 10],
    [xHi, 28, zCenter + 10],
    ({ point, rod }) => {
      __w13aSweep(point, [[...knee, 3.6], [...hock, 2.9], [...ankle, 3.1]], furSable);
      __w13aSweep(point, [[...hock, 2.7], [...ankle, 3.0]], furBibWhite);
    }
  );

  part(
    `paw_${tag}`,
    `leg_${tag}_lower`,
    ankle,
    [xLo, 0, ankle[2] - 6],
    [xHi, 11, ankle[2] + 9],
    ({ point }) => {
      const cx = s * 9;
      const cz = ankle[2];
      __w13aSweep(point, [[cx, 6, cz, 3.1], [cx, 3, cz + 2, 3.3]], furBibWhite);
      // Flat grounded metacarpal/metatarsal cushion and 4 digital toe pads at exact y = 0
      for (let dz = -2; dz <= 5; dz += 1) {
        const halfW = dz <= 0 ? 2 : dz <= 4 ? 3 : 2;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          if (dz === 5 && Math.abs(dx) === 2) continue;
          point(cx + dx, 0, cz + dz, pawPadDark(cx + dx, 0, cz + dz));
          point(cx + dx, 1, cz + dz, dz >= 2 ? furBibWhite(cx + dx, 1, cz + dz) : furCream(cx + dx, 1, cz + dz));
          if (dz <= 4 && Math.abs(dx) <= 2) {
            point(cx + dx, 2, cz + dz, furBibWhite(cx + dx, 2, cz + dz));
          }
        }
      }
      // Four compact arched canine toes with short blunt dark claws on y = 0..2
      for (const toeDx of [-2, -1, 1, 2]) {
        const frontToeZ = cz + (Math.abs(toeDx) === 1 ? 6 : 5);
        point(cx + toeDx, 1, frontToeZ - 1, furBibWhite(cx + toeDx, 1, frontToeZ - 1));
        point(cx + toeDx, 2, frontToeZ - 2, furBibWhite(cx + toeDx, 2, frontToeZ - 2));
        point(cx + toeDx, 0, frontToeZ, clawHorn);
      }
    }
  );
}

export function buildDomesticHoundVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const isFolded = look.form === 'folded_ears';
  const hasThickRuff = look.regional === 'thick_ruff';
  const coat = makeCoatShader(look);

  const hinge = [0, 48, 35];
  const lipLine = () => 50;
  const mouth = oralSculpt(HOUND_SECTIONS, {
    hinge,
    lip: lipLine,
    tip: 55,
    baleen: false,
    skin: coat,
    gum: 0x2b221e,
    palate: 0x9c4652,
    tongue: 0xe37682,
  });

  const r = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionFit: ctx.motionFit ?? HOUND_MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const part = sculptor(r);

  // Axial trunk, neck, and upward-curving sickle tail chain with recessed socket plugs
  const axialChain = [
    ['pelvis', 'root', -22, -1, -12, 0],
    ['torso', 'pelvis', 0, 20, 0, 0.30],
    ['neck_0', 'torso', 21, 30, 21, 0.42],
    ['tail_0', 'pelvis', -31, -23, -23, 0.48],
    ['tail_1', 'tail_0', -40, -32, -32, 0.48],
    ['tail_2', 'tail_1', -48, -41, -41, 0.48],
  ];

  for (const [name, parent, from, to, pivot, bend] of axialChain) {
    const isTail = name.startsWith('tail');
    const plug = parent === 'root' ? null : loftSocketPlug(HOUND_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const zLo = Math.min(from - 4, plug?.from ?? from);
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const xBound = isTail ? 9 : 15;
    const yLo = isTail ? 32 : 22;
    const yHi = 59;

    part(
      name,
      parent,
      [0, Math.round(HOUND_SECTIONS(pivot)[0]), pivot],
      [-xBound, yLo, zLo],
      [xBound, yHi, zHi],
      ({ loft, point }) => {
        plug?.draw(loft, (x, y, z, v) => (v < -0.45 ? furCream(x, y, z) : furRusset(x, y, z)));
        if (parent !== 'root') {
          const [cy, w, h] = HOUND_SECTIONS(pivot);
          const dir = isTail ? 1 : -1;
          const [pCy] = HOUND_SECTIONS(pivot + dir * 4);
          const hubR = Math.max(3.1, Math.min(w, h) - 0.6);
          __w13aSweep(point, [[0, cy, pivot, hubR], [0, pCy, pivot + dir * 4, Math.max(2.6, hubR - 0.8)]], furRusset);
        }
        __w13aLoft(point, HOUND_SECTIONS, from, to, coat);

        // Distal ball-cup bolster on tail segments so LOD1 downsampled child sockets stay seated
        if (name === 'pelvis') {
          const [tCy] = HOUND_SECTIONS(-23);
          __w13aSweep(point, [[0, tCy, -22, 5.0], [0, tCy, -23, 4.8]], furSaddle);
        } else if (name === 'tail_0') {
          const [tCy] = HOUND_SECTIONS(-32);
          __w13aSweep(point, [[0, tCy, -31, 4.6], [0, tCy, -32, 4.5]], furSable);
        } else if (name === 'tail_1') {
          const [tCy] = HOUND_SECTIONS(-41);
          __w13aSweep(point, [[0, tCy, -40, 3.9], [0, tCy, -41, 3.8]], furSable);
        }

        // Limb attachment muscle bolsters inside pelvis and torso (kept strictly clear of axial joint planes)
        if (name === 'torso') {
          for (const s of [-1, 1]) {
            __w13aSweep(point, [[s * 8, 36, 15, 4.4], [s * 7, 38, 12, 3.8]], furSable);
          }
          if (hasThickRuff) {
            // Autumn oak woodland shoulder cape and chest apron bib (z = 8..15, clear of z = 21 neck joint)
            __w13aSweep(point, [[0, 29, 15, 4.2], [0, 27, 12, 3.8], [0, 29, 8, 3.2]], furBibWhite);
            for (const s of [-1, 1]) {
              __w13aSweep(point, [[s * 9, 39, 15, 3.1], [s * 11, 35, 12, 3.0], [s * 10, 32, 9, 2.4]], furRusset);
              __w13aSweep(point, [[s * 5, 29, 15, 2.8], [s * 6, 27, 12, 2.3]], furCream);
            }
          }
        }

        if (name === 'pelvis') {
          for (const s of [-1, 1]) {
            __w13aSweep(point, [[s * 7, 37, -15, 4.8], [s * 6, 39, -18, 4.0]], furSable);
            if (hasThickRuff) {
              __w13aSweep(point, [[s * 8, 39, -15, 3.2], [s * 9, 34, -18, 2.7]], furRusset);
            }
          }
        }

        if (name === 'neck_0' && hasThickRuff) {
          // Double-layered sculpted woodland neck ruff collar and throat mane (z = 25..28, clear of z = 21 & 31)
          for (const s of [-1, 1]) {
            __w13aSweep(point, [[s * 8, 45, 28, 2.8], [s * 10, 42, 26, 3.0]], furSable);
            __w13aSweep(point, [[s * 6, 40, 28, 2.6], [s * 8, 38, 26, 2.8]], furCream);
          }
          __w13aSweep(point, [[0, 39, 28, 3.2], [0, 36, 26, 3.4]], furBibWhite);
        }

        // Shepherd feathered ventral tail plume (kept off joint boundary z = from / to)
        if (!isFolded && (name === 'tail_1' || name === 'tail_2')) {
          const zStart = from + 2;
          const zEnd = to - 2;
          for (let z = zStart; z <= zEnd; z += 1) {
            const [cy, , ry] = HOUND_SECTIONS(z);
            const drop = name === 'tail_1' ? 3 : 4;
            const bottomY = Math.round(cy - ry);
            for (let d = 0; d <= drop; d += 1) {
              const shade = z <= -42 || d >= drop - 1 ? furBibWhite : furCream;
              point(0, bottomY - d, z, shade(0, bottomY - d, z));
              if (d <= drop - 2) {
                point(-1, bottomY - d, z, shade(-1, bottomY - d, z));
                point(1, bottomY - d, z, shade(1, bottomY - d, z));
              }
            }
          }
        }
      }
    );
  }

  // Head bone: broad domestic cranium, vaulted oral palate + sealed throat, wet black nose pad,
  // expressive amber canine eyes, and form-specific ear sockets / scent-hound flews
  const headPlug = loftSocketPlug(HOUND_SECTIONS, 31, -1, 0.48, 2);
  sculptBoneWithMat(
    r,
    'head',
    'neck_0',
    [0, Math.round(HOUND_SECTIONS(31)[0]), 31],
    [-14, 38, Math.min(27, headPlug.from)],
    [14, 62, 57],
    ({ loft, point, clear }) => {
      headPlug.draw(loft, furRusset);
      __w13aSweep(point, [[0, 48, 31, 7.6], [0, 47, 28, 6.6]], furRusset);
      for (const s of [-1, 1]) {
        __w13aSweep(point, [[s * 7, 48, 33, 3.8], [s * 8, 48, 36, 3.6]], furSable);
      }
      __w13aLoft(point, HOUND_SECTIONS, 31, 55, mouth.upper);
      mouth.dentition({ point }, true);

      // Wet black canine rhinarium (nose pad) above lip aperture (y >= 50) with nostrils
      for (let z = 53; z <= 55; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          for (let y = 50; y <= 52; y += 1) {
            if (z === 55 && (Math.abs(x) === 2 || y === 52)) continue;
            point(x, y, z, noseLeather(x, y, z));
          }
        }
      }
      point(-1, 51, 55, eyeDark);
      point(1, 51, 55, eyeDark);

      for (const s of [-1, 1]) {
        // Option B recessed canine eye socket: clear outer recess, dark backing, 2x2x2 cornea, 2-vox brow overhang & lower shutter
        for (let dy = 52; dy <= 53; dy += 1) {
          for (let dz = 43; dz <= 44; dz += 1) {
            clear(s * 7, dy, dz);
            clear(s * 6, dy, dz);
          }
        }
        for (let dy = 51; dy <= 54; dy += 1) {
          for (let dz = 42; dz <= 44; dz += 1) {
            point(s * 4, dy, dz, 0x141012);
          }
        }
        for (let dy = 52; dy <= 53; dy += 1) {
          for (let dz = 43; dz <= 44; dz += 1) {
            const col = (dy === 53 && dz === 43) ? eyeSpark : (dy === 52 && dz === 43) ? eyeDark : eyeAmber;
            point(s * 5, dy, dz, col, 'eye_cornea');
            point(s * 6, dy, dz, col, 'eye_cornea');
            point(s * 7, dy, dz, col, 'eye_cornea');
          }
        }
        __w13aSweep(point, [[s * 4, 54, 41, 2.2], [s * 6, 54, 44, 1.8]], furCream, 'eyelid_skin');
        for (let dz = 43; dz <= 44; dz += 1) {
          point(s * 6, 51, dz, furCream(s * 6, 51, dz), 'eyelid_skin');
          point(s * 7, 51, dz, furCream(s * 7, 51, dz), 'eyelid_skin');
        }

        if (isFolded) {
          __w13aSweep(point, [[s * 8, 53, 36, 3.6], [s * 9, 52, 36, 3.2]], furRusset);
          // Pendulous tracking-hound upper flews along outer muzzle (|x| >= 5, clear of oral probe)
          __w13aSweep(point, [[s * 6, 48, 43, 2.4], [s * 5, 47, 49, 2.2]], furSable);
          strand({ set: (x, y, z, c) => point(x, y, z, c), ellipsoid: () => {} }, [[s * 2, 56, 40], [s * 5, 55, 41]], furRusset);
        } else {
          __w13aSweep(point, [[s * 7, 56, 35, 3.5], [s * 7, 55, 35, 3.2]], furSaddle);
        }
      }
    }
  );

  // Articulated lower jaw with rear condyle, deep U-trough, grooved pink tongue, gums, and teeth
  part(
    'jaw',
    'head',
    hinge,
    [-11, 40, 31],
    [11, 52, 56],
    ({ loft, point }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      __w13aSweep(point, [[-4.721, 48, 35, 4], [4.721, 48, 35, 4]], mouth.meta.gum);
      const mandible = (z) => {
        const [cy, w, h] = HOUND_SECTIONS(z);
        return [cy - 2.0, w * 0.96, h + 1.8];
      };
      // Carve deep central canine panting-tongue basin (y <= 44 in rear trough) vs raised lateral gums/teeth (y = 48..49)
      __w13aLoft(point, mandible, 38, 55, (x, y, z, v, u, depth) => {
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c == null) return null;
        if (z >= 42 && z <= 47 && Math.abs(x) <= 1) {
          if (y > 44) return null;
          if (y === 44) return mouth.meta.tongue;
        }
        return c;
      });
      mouth.dentition({ point }, false);
      for (const s of [-1, 1]) {
        for (const tz of [43, 46, 49, 51]) {
          point(s * 3, 48, tz, mouth.meta.gum);
          point(s * 3, 49, tz, mouth.meta.teeth);
        }
        point(s * 2, 48, 52, mouth.meta.teeth);
      }
    }
  );

  // Genuine 3D structural ear variants + 4 grounded digitigrade limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    if (isFolded) {
      // Tracking Hound form (`folded_ears`): broad pendulous lop ears draping down alongside cheeks
      const earPivot = [s * 8, 53, 36];
      part(
        `ear_${side}`,
        'head',
        earPivot,
        [s < 0 ? -16 : 4, 38, 30],
        [s < 0 ? -4 : 16, 58, 43],
        ({ point }) => {
          __w13aSweep(point, 
            [
              [s * 8, 53, 36, 3.5],
              [s * 11, 51, 37, 3.3],
              [s * 12, 45, 38, 3.6],
              [s * 11, 41, 38, 2.6],
            ],
            furRusset
          );
          __w13aSweep(point, 
            [
              [s * 10, 50, 35, 2.5],
              [s * 12, 45, 35, 2.8],
              [s * 11, 41, 36, 2.0],
            ],
            furSaddle
          );
          for (let y = 42; y <= 50; y += 1) {
            point(s * 9, y, 37, earInnerPink(s * 9, y, 37));
            point(s * 9, y, 38, earInnerPink(s * 9, y, 38));
          }
        }
      );
    } else {
      // Shepherd Dog form (`base`): alert upright triangular prick ears rising to ~0.768m height
      const earPivot = [s * 7, 56, 35];
      part(
        `ear_${side}`,
        'head',
        earPivot,
        [s < 0 ? -13 : 3, 52, 30],
        [s < 0 ? -3 : 13, 64, 40],
        ({ point }) => {
          __w13aSweep(point, 
            [
              [s * 7, 56, 35, 3.4],
              [s * 8, 60, 35, 2.4],
              [s * 8, 62, 36, 1.1],
            ],
            furSaddle
          );
          for (let y = 57; y <= 61; y += 1) {
            point(s * 7, y, 37, earInnerPink(s * 7, y, 37));
            if (y <= 59) {
              point(s * 6, y, 37, furCream(s * 6, y, 37));
            }
          }
        }
      );
    }

    sculptCanineLimb(part, s, side, true, look);
    sculptCanineLimb(part, s, side, false, look);
  }

  return r.complete();
}

function centerGridBuffers(meshGrid) {
  const mesh = meshGrid.meshWithBakedAO();
  const cx = (mesh.bounds.min.x + mesh.bounds.max.x) * 0.5;
  const cy = (mesh.bounds.min.y + mesh.bounds.max.y) * 0.5;
  const cz = (mesh.bounds.min.z + mesh.bounds.max.z) * 0.5;
  for (const b of mesh.buffers) {
    for (let i = 0; i < b.positions.length; i += 3) {
      b.positions[i] -= cx;
      b.positions[i + 1] -= cy;
      b.positions[i + 2] -= cz;
    }
  }
  const bounds = Object.freeze({
    min: Object.freeze({
      x: +(mesh.bounds.min.x - cx).toFixed(5),
      y: +(mesh.bounds.min.y - cy).toFixed(5),
      z: +(mesh.bounds.min.z - cz).toFixed(5),
    }),
    max: Object.freeze({
      x: +(mesh.bounds.max.x - cx).toFixed(5),
      y: +(mesh.bounds.max.y - cy).toFixed(5),
      z: +(mesh.bounds.max.z - cz).toFixed(5),
    }),
  });
  return { bounds, buffers: mesh.buffers, stats: mesh.stats, voxelSizeMeters: meshGrid.voxelSizeMeters };
}

/**
 * Pure-data voxel buffer builder for detachable hound companion equipment.
 * Supports `'hound_brass_bell_collar'` (`neck.collar`) and `'hound_tracker_harness'` (`back.pack`).
 */
export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;
  const leather = paint('fur', 0x6e3b20);
  const darkStrap = paint('fur', 0x422213);
  const brass = paint('metal', 0xd9a843);
  const oilcloth = paint('silk', 0x556b45);

  if (itemId === 'hound_brass_bell_collar') {
    const g = grid(28, 28, 16, 0.008);
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.round(14 + Math.cos(rad) * 10);
      const ry = Math.round(15 + Math.sin(rad) * 10);
      g.box(rx - 1, ry - 1, 5, rx + 1, ry + 1, 9, deg % 45 < 10 ? darkStrap : leather);
    }
    g.box(12, 24, 5, 16, 26, 10, brass);
    g.box(13, 3, 7, 15, 5, 9, brass);
    g.ellipsoid(14, 2, 8, 2.4, 2.2, 2.4, brass);
    const meshGrid = step === 1 ? g : g.downsample(step);
    return {
      itemId,
      socketId: 'neck.collar',
      ...centerGridBuffers(meshGrid),
    };
  }

  if (itemId === 'hound_tracker_harness') {
    const g = grid(34, 28, 34, 0.0085);
    for (const gz of [8, 24]) {
      for (let deg = 0; deg < 360; deg += 5) {
        const rad = (deg * Math.PI) / 180;
        const rx = Math.round(17 + Math.cos(rad) * 12);
        const ry = Math.round(13 + Math.sin(rad) * 11);
        g.box(rx - 1, ry - 1, gz - 1, rx + 1, ry + 1, gz + 1, leather);
      }
    }
    g.box(13, 23, 6, 21, 25, 26, darkStrap);
    g.box(15, 25, 14, 19, 27, 18, brass);
    for (const sx of [4, 27]) {
      g.box(sx, 14, 10, sx + 3, 21, 22, oilcloth);
      g.box(sx, 17, 15, sx + 3, 18, 17, brass);
    }
    const meshGrid = step === 1 ? g : g.downsample(step);
    return {
      itemId,
      socketId: 'back.pack',
      ...centerGridBuffers(meshGrid),
    };
  }

  return null;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.162, y: 0, z: -0.624 }),
  max: Object.freeze({ x: 0.162, y: 0.768, z: 0.624 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  id: `col_${ASSET_ID}`,
  kind: 'aabb',
  layerMask: 1,
  isTrigger: false,
  ownerId: ASSET_ID,
  floorId: 0,
  revision: 1,
  bounds: DEFAULT_BOUNDS,
});

const DETACHABLE_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'neck.collar',
    parentBoneId: 'neck_0',
    position: Object.freeze({ x: 0, y: 0.036, z: 0.06 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.108, z: 0.084 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.pack',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.096, z: 0.12 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  i18nKey: `pack.fauna.creature_families_core.${ASSET_ID}.name`,
  i18nLoreKey: `pack.fauna.creature_families_core.${ASSET_ID}.lore`,
  name: '家养牧猎犬',
  nameEn: 'Domestic Shepherd and Tracking Hound',
  lore: '村镇农舍与猎户常养的家犬，兼具立耳牧羊犬与垂耳嗅猎犬品系，善嗅迹寻道、看家护院与听哨召回，遇猛兽威压或受惊时会退避自保。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'fauna',
    'hound',
    'dog',
    'shepherd',
    'companion',
    'domestic',
    'creature_family',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  budget: Object.freeze({
    category: 'pet',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 110,
    declaredPrimitives: 88,
    maxVertices: 5400,
    declaredVertices: 4800,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['mat_fauna_hound_coat', 'mat_fauna_hound_detail']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 38,
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  motionFit: HOUND_MOTION_FIT,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_fauna',
    bodySizeM: 1.24,
    shoulderHeightM: 0.56,
    crownHeightM: 0.76,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    sockets: DETACHABLE_SOCKETS,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  companionSpecialtyMeta: Object.freeze({
    utilitySkillTag: 'trail_scent_tracking_and_watch',
    favoriteTreatTag: 'smoked_marrow_bone',
    perchOrFollowMode: 'loyal_heeling_trot',
    moodIdleAnimTag: 'forage_sniff_and_tail_wag',
  }),
  createInstance() {
    const inst = new TameablePetArchetypeBase({
      id: ASSET_ID,
      name: '家养牧猎犬',
      nameEn: 'Domestic Shepherd and Tracking Hound',
      lore: '村镇农舍与猎户常养的家犬，兼具立耳牧羊犬与垂耳嗅猎犬品系，善嗅迹寻道、看家护院与听哨召回，遇猛兽威压或受惊时会退避自保。',
      icon: `icon_${ASSET_ID}`,
      tags: [...ASSET_ENTRY.tags],
      rigCategory: 'quadruped',
      sizeTier: 'medium_fauna',
      bodySizeM: 1.24,
      voxelSize: VOXEL_SIZE_M,
      habitatMedium: 'terrestrial',
      dietType: 'omnivore',
      enforcePlainNaming: true,
      petSpeciesKey: 'hound',
      favoriteBaits: [
        { itemId: 'smoked_marrow_bone', labelZh: '熏烤牛髓骨', latentBondShift: 24 },
        { itemId: 'dried_meat_strip', labelZh: '风干肉条', latentBondShift: 18 },
      ],
      followGaitSpec: {
        gaitStyle: 'bounding_trot',
        idealFollowDistM: 1.65,
        catchUpSprintDistM: 4.8,
        strideFreqHz: 2.08,
        bobAmplitudeM: 0.045,
      },
      fieldSpecialtySpec: {
        specialtyType: 'truffle_and_chest_sniff',
        detectionRadiusM: 18.0,
        cooldownSec: 24,
        baseSkillCheckBonus: 4,
        cueActionZh: '湿黑鼻尖贴地循味轻嗅，摇动上弯镰尾朝踪迹方向低吠示意',
      },
      homePremisesBehaviorSpec: {
        customerFootfallBonusPct: 0.14,
        pestAndRodentSuppressionPct: 0.65,
        nightBurglaryDeterrenceBonus: 0.36,
        preferredRestSlotType: 'pet_bed',
        idleShopBehaviorZh: '守在院门廊下警觉竖耳巡看，听见主人哨声便欢快摇尾奔来',
      },
    });
    inst.companionSpecialtyMeta = ASSET_ENTRY.companionSpecialtyMeta;
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildDomesticHoundVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
