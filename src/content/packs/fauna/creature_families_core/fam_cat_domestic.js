/**
 * @file src/content/packs/fauna/creature_families_core/fam_cat_domestic.js
 * Session 5 Priority 1 Creature Family Modeling - Domestic Mouser Cat (`cat`, 2 of 2 looks).
 *
 * Implements `cfam_cat_mouser_domestic` (`TameablePetArchetypeBase`, `v3_mastercraft`)
 * covering sleek short-haired calico-ginger tavern mouser (`base`) and harbor longhair
 * lynx-tufted mouser (`tufted_ears`) forms with continuous axial lofting, recessed
 * socket plugs, articulated feline oral cavity, and detachable fishbone charm collar.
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
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.1,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.1, dorsalKeel: 0.07, ventralKeel: 0.08,
      flankFlat: 0.21, pearBias: 0.06, croupGroove: 0.04,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.11, 0.27, 25),
  });
}
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "cat_felid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3c2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#f5be32",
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
        -0.04,
        0.016,
        0.136
      ],
      "max": [
        -0.016,
        0.064,
        0.152
      ]
    },
    "center": [
      -0.028,
      0.036,
      0.144
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.008,
    "pupilShape": "VerticalSlit",
    "irisHex": "#62b846",
    "eyelidHex": "#2c2420",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#62b846",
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
        0.016,
        0.136
      ],
      "max": [
        0.048,
        0.064,
        0.152
      ]
    },
    "center": [
      0.036,
      0.036,
      0.144
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.008,
    "pupilShape": "VerticalSlit",
    "irisHex": "#62b846",
    "eyelidHex": "#2c2420",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#62b846",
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


const ASSET_ID = 'cfam_cat_mouser_domestic';
const VOXEL_SIZE_M = 0.008;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.04, 0.016, 0.136]),
      max: Object.freeze([-0.016, 0.064, 0.152]),
    }),
    center: Object.freeze([-0.028, 0.036, 0.144]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.008,
    pupilShape: 'VerticalSlit',
    irisHex: 0x62b846,
    eyelidHex: 0x2c2420,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, 0.016, 0.136]),
      max: Object.freeze([0.048, 0.064, 0.152]),
    }),
    center: Object.freeze([0.036, 0.036, 0.144]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.008,
    pupilShape: 'VerticalSlit',
    irisHex: 0x62b846,
    eyelidHex: 0x2c2420,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'digitigrade',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Low',
  eyeProfile: Object.freeze({
    pupilShape: 'VerticalSlit',
    nocturnalDilate: true,
    nightGlow: 0.48,
    moodTint: Object.freeze([0.46, 0.86, 0.34]),
  }),
  eyeSockets: EYE_SOCKETS,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'prowl',
  strideHz: 1.98,
  sway: 0.094,
  lateral: 0.009,
  counter: 0.086,
  tailLag: 1.30,
  crestLag: 0.34,
  breathHz: 0.78,
  breath: 0.004,
  curiosity: 0.26,
  windup: 0.30,
  strike: 0.14,
  recovery: 0.38,
});

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_tail_sweep',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.48,
  moodTint: Object.freeze([0.46, 0.86, 0.34]),
});

export const INTELLIGENCE_TIER = 'Low';

export const EMERGENT_ACTIONS = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);
const CAT_SOLE_Y_M = Number((-5 * VOXEL_SIZE_M).toFixed(5));
const CAT_SOLE_Z_M = Number((1 * VOXEL_SIZE_M).toFixed(5));

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, CAT_SOLE_Y_M, CAT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, CAT_SOLE_Y_M, CAT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, CAT_SOLE_Y_M, CAT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, CAT_SOLE_Y_M, CAT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((2 * VOXEL_SIZE_M).toFixed(5)), Number((22 * VOXEL_SIZE_M).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'cat',
  ranks: Object.freeze(['adult']),
  forms: Object.freeze(['base', 'tufted_ears']),
});

const DEFAULT_LOOK = Object.freeze({
  familyId: 'cat',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'adult_base_mouser',
    labelZh: '短毛三花橘纹巡鼠猫',
    look: DEFAULT_LOOK,
  }),
  Object.freeze({
    key: 'adult_tufted_ears_harbor',
    labelZh: '港船丛耳长毛巡鼠猫',
    look: Object.freeze({
      familyId: 'cat',
      rank: 'adult',
      specialty: null,
      form: 'tufted_ears',
      regional: null,
    }),
  }),
]);

// Continuous bind-lattice axial profile at 0.008m pitch (z = -41..40 -> 82 cells ~ 0.66m):
// expressive upright S-curved feline tail (-41..-19, joint radii >= 4.1 voxels for LOD1 contact),
// supple arched lumbar pelvis and lithe feline ribcage (-18..10), graceful rising neck (11..17),
// rounded feline cranium (18..33), and short delicate pink-tipped muzzle (34..40).
const CAT_SECTIONS = axialProfile([
  [-41, 43.2, 2.5, 2.5],
  [-38, 43.6, 3.4, 3.4],
  [-35, 41.6, 4.2, 4.2],
  [-31, 38.8, 4.3, 4.3],
  [-27, 35.6, 4.4, 4.4],
  [-23, 32.0, 4.5, 4.5],
  [-19, 29.0, 4.6, 4.6],
  [-14, 26.8, 6.8, 7.0],
  [-7, 27.0, 6.2, 6.4],
  [0, 26.0, 6.6, 6.8],
  [7, 25.4, 6.8, 7.2],
  [12, 27.2, 6.8, 6.8],
  [17, 31.6, 7.2, 7.0],
  [22, 34.8, 9.6, 8.2],
  [28, 35.2, 9.8, 8.2],
  [33, 34.4, 8.2, 7.0],
  [36, 33.4, 6.0, 5.0],
  [39, 33.0, 4.5, 3.8],
  [40, 33.0, 3.6, 3.2],
]);

const furGinger = paint('fur', 0xd67a32);
const furAmber = paint('fur', 0xb65d22);
const furCalicoDark = paint('fur', 0x2e2420);
const furTabbyBrown = paint('fur', 0x52392b);
const furSilver = paint('fur', 0xa69e94);
const furSlate = paint('fur', 0x5b5550);
const furCream = paint('fur', 0xefe3ce);
const furMittenWhite = paint('fur', 0xf8f4ec);
const nosePink = paint('glaze', 0xd97b84);
const pawPadPink = paint('ashlar', 0xd17e86);
const earInnerPink = paint('fur', 0xd48c88);
const clawIvory = 0xeee4cf;
const eyeEmerald = 0x42b864;
const eyeGold = 0xd9982c;
const eyeSlitDark = 0x131614;
const eyeCatchlight = 0xfafcf8;

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: 'cat',
    rank: 'adult',
    specialty: null,
    form: rawLook.form === 'tufted_ears' ? 'tufted_ears' : 'base',
    regional: null,
  };
}

function makeFelineCoatShader(look) {
  const isTufted = look.form === 'tufted_ears';
  return (x, y, z, v, u) => {
    const absX = Math.abs(x);

    // Snowy white lantern tail tip with dark/ginger sub-terminal ring band
    if (z <= -37) {
      return furMittenWhite(x, y, z);
    }
    if (z <= -33 && z > -37) {
      return isTufted ? furSlate(x, y, z) : furCalicoDark(x, y, z);
    }

    // Crisp white tuxedo chest bib, chin, whisker muzzle pads, and soft belly countershading
    if (z >= 7 && z <= 32 && v < -0.16 && absX <= 4.8) {
      return furMittenWhite(x, y, z);
    }
    if (v < -0.42) {
      return z >= -16 && z <= 14 ? furMittenWhite(x, y, z) : furCream(x, y, z);
    }

    // White inverted-V facial blaze between eyes down onto delicate whisker pads
    if (z >= 33 && z <= 39 && absX <= 2.4 && y >= 33 && y <= 37) {
      if (z >= 38 && y >= 34 && absX <= 1.6) {
        return nosePink(x, y, z);
      }
      return furMittenWhite(x, y, z);
    }

    // Rose-pink feline nose leather strictly above lip aperture (y >= 33)
    if (z >= 39 && y >= 33 && absX <= 2) {
      return nosePink(x, y, z);
    }

    if (isTufted) {
      // Harbor longhair silver-cream & warm tortie-amber mackerel tabby coat
      const tabbyBand = Math.floor((z + Math.round(y * 0.35)) / 3) % 3 === 0;
      if (v > 0.52) {
        return tabbyBand ? furSlate(x, y, z) : furSilver(x, y, z);
      }
      if (Math.abs(u) > 0.62 && z >= -15 && z <= 15) {
        return tabbyBand ? furAmber(x, y, z) : furCream(x, y, z);
      }
      return tabbyBand ? furSilver(x, y, z) : furCream(x, y, z);
    }

    // Sleek tavern calico / ginger-tabby patchwork with mackerel stripes
    if ((z >= -15 && z <= -4 && x >= -1 && v > 0.08) || (z >= 21 && z <= 30 && x < -1 && v > 0.28)) {
      return v > 0.55 ? furCalicoDark(x, y, z) : furTabbyBrown(x, y, z);
    }
    const gingerStripe = Math.floor((z + Math.round(y * 0.3)) / 3) % 3 === 0;
    if (gingerStripe && v > -0.25) {
      return furAmber(x, y, z);
    }
    return furGinger(x, y, z);
  };
}

function sculptFelineLimb(part, s, side, front, look) {
  const tag = (front ? 'F' : 'B') + side;
  const isTufted = look.form === 'tufted_ears';
  const primaryFur = isTufted ? furSilver : furGinger;
  const accentFur = isTufted ? furSlate : furAmber;

  const hip = front ? [s * 6, 24, 7] : [s * 6, 25, -13];
  const knee = front ? [s * 7, 14, 5] : [s * 7, 15, -9];
  const hock = front ? [s * 7, 9, 6] : [s * 7, 9, -15];
  const ankle = front ? [s * 7, 5, 7] : [s * 7, 5, -13];
  const xLo = s < 0 ? -12 : 2;
  const xHi = s < 0 ? -2 : 12;
  const zCenter = front ? 7 : -13;

  part(
    `leg_${tag}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [xLo, 11, zCenter - 9],
    [xHi, 31, zCenter + 9],
    ({ point }) => {
      __w13aSweep(point, [[...hip, front ? 3.8 : 4.4], [...knee, 3.1]], primaryFur);
      __w13aSweep(point, [[s * 7, hip[1] - 2, hip[2] + (front ? 1 : -2), 3.2], [...knee, 2.7]], accentFur);
      if (!front && isTufted) {
        // Feathered harbor-longhair hind breeches along rear thigh
        __w13aSweep(point, 
          [
            [s * 7, 23, -16, 2.9],
            [s * 9, 18, -17, 2.4],
            [s * 8, 14, -15, 1.7],
          ],
          furCream
        );
        for (let y = 16; y <= 23; y += 2) {
          point(s * 9, y, -16, furMittenWhite(s * 9, y, -16));
        }
      }
    }
  );

  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    knee,
    [xLo, 2, zCenter - 9],
    [xHi, 19, zCenter + 9],
    ({ point, rod }) => {
      __w13aSweep(point, [[...knee, 3.0], [...hock, 2.5], [...ankle, 2.7]], primaryFur);
      __w13aSweep(point, [[...hock, 2.4], [...ankle, 2.7]], furMittenWhite);
    }
  );

  part(
    `paw_${tag}`,
    `leg_${tag}_lower`,
    ankle,
    [xLo, 0, ankle[2] - 5],
    [xHi, 9, ankle[2] + 7],
    ({ point }) => {
      const cx = s * 7;
      const cz = ankle[2];
      __w13aSweep(point, [[cx, 5, cz, 2.7], [cx, 2, cz + 1, 2.8]], furMittenWhite);
      // Soft rounded feline mitten cushion and pink toe-bean pads grounded on exact y = 0
      for (let dz = -2; dz <= 4; dz += 1) {
        const halfW = dz <= -1 || dz === 4 ? 2 : 3;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          if (dz === 4 && Math.abs(dx) === 2) continue;
          const isBean = dz >= 0 && dz <= 3 && Math.abs(dx) <= 2;
          point(
            cx + dx,
            0,
            cz + dz,
            isBean ? pawPadPink(cx + dx, 0, cz + dz) : furMittenWhite(cx + dx, 0, cz + dz)
          );
          point(cx + dx, 1, cz + dz, furMittenWhite(cx + dx, 1, cz + dz));
          if (dz <= 3 && Math.abs(dx) <= 2) {
            point(cx + dx, 2, cz + dz, furMittenWhite(cx + dx, 2, cz + dz));
          }
        }
      }
      // Four compact arched feline toes with neat sheathed ivory claws on y = 0..1
      for (const toeDx of [-2, -1, 1, 2]) {
        const toeZ = cz + (Math.abs(toeDx) === 1 ? 5 : 4);
        point(cx + toeDx, 1, toeZ - 1, furMittenWhite(cx + toeDx, 1, toeZ - 1));
        point(cx + toeDx, 0, toeZ, clawIvory);
      }
    }
  );
}

function sculptMatBone(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  if (dims.some((n) => n < 2 || n > 256)) throw RangeError('Split oversized bone ' + name);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, matKey = 1) => g.set(x - a, y - b, z - c, color, matKey);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const __legacySweep = (nodes, color, matKey = 1) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, matKey, stepsPerSeg: 44 }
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
    draw({ point, sweepLegacy: __legacySweep, loft, clear });
  });
}

export function buildDomesticCatVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const isTufted = look.form === 'tufted_ears';
  const coat = makeFelineCoatShader(look);
  const coreFur = isTufted ? furSilver : furAmber;
  const eyeColor = isTufted ? eyeGold : eyeEmerald;

  const hinge = [0, 31, 22];
  const lipLine = () => 33;
  const mouth = oralSculpt(CAT_SECTIONS, {
    hinge,
    lip: lipLine,
    tip: 40,
    baleen: false,
    skin: coat,
    gum: 0x2e2420,
    palate: 0xa84c5a,
    tongue: 0xe67c8a,
  });

  const r = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
  });

  const part = sculptor(r);

  // Supple feline axial spine, neck, and expressive upright S-curved tail with recessed socket plugs
  const axialChain = [
    ['pelvis', 'root', -18, -2, -10, 0],
    ['torso', 'pelvis', -1, 10, -1, 0.30],
    ['neck_0', 'torso', 11, 17, 11, 0.44],
    ['tail_0', 'pelvis', -26, -19, -19, 0.48],
    ['tail_1', 'tail_0', -34, -27, -27, 0.48],
    ['tail_2', 'tail_1', -41, -35, -35, 0.48],
  ];

  for (const [name, parent, from, to, pivot, bend] of axialChain) {
    const isTail = name.startsWith('tail');
    const plug = parent === 'root' ? null : loftSocketPlug(CAT_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const zLo = Math.min(from - 4, plug?.from ?? from);
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const xBound = isTail ? 9 : 13;
    const yLo = isTail ? 21 : 14;
    const yHi = 50;

    part(
      name,
      parent,
      [0, Math.round(CAT_SECTIONS(pivot)[0]), pivot],
      [-xBound, yLo, zLo],
      [xBound, yHi, zHi],
      ({ loft, point }) => {
        plug?.draw(loft, (x, y, z, v) => (v < -0.4 ? furCream(x, y, z) : coreFur(x, y, z)));
        if (parent !== 'root') {
          const [cy, w, h] = CAT_SECTIONS(pivot);
          const dir = isTail ? 1 : -1;
          const [pCy] = CAT_SECTIONS(pivot + dir * 4);
          const hubR = Math.max(3.2, Math.min(w, h) - 0.5);
          __w13aSweep(point, [[0, cy, pivot, hubR], [0, pCy, pivot + dir * 4, Math.max(2.8, hubR - 0.6)]], coreFur);
        }
        __w13aLoft(point, CAT_SECTIONS, from, to, coat);

        // Distal ball-cup bolsters on axial joints so LOD1 downsampled child sockets stay seated
        if (name === 'pelvis') {
          const [tCy] = CAT_SECTIONS(-19);
          __w13aSweep(point, [[0, tCy, -18, 4.6], [0, tCy, -19, 4.5]], coreFur);
        } else if (name === 'tail_0') {
          const [tCy] = CAT_SECTIONS(-27);
          __w13aSweep(point, [[0, tCy, -26, 4.4], [0, tCy, -27, 4.3]], coreFur);
        } else if (name === 'tail_1') {
          const [tCy] = CAT_SECTIONS(-35);
          __w13aSweep(point, [[0, tCy, -34, 4.2], [0, tCy, -35, 4.1]], coreFur);
        } else if (name === 'neck_0') {
          const [nCy] = CAT_SECTIONS(17);
          const [hCy] = CAT_SECTIONS(18);
          __w13aSweep(point, [[0, nCy, 16, 6.8], [0, hCy, 18, 6.9]], coreFur);
        }

        // Limb attachment shoulder & haunch muscle bolsters strictly clear of axial joint planes
        if (name === 'torso') {
          for (const s of [-1, 1]) {
            __w13aSweep(point, [[s * 6, 24, 7, 3.6], [s * 5, 26, 4, 3.2]], coreFur);
          }
          if (isTufted) {
            // Harbor longhair fluffy fore-chest bib apron (z = 4..8, clear of z = 11 neck joint)
            __w13aSweep(point, [[0, 19, 8, 3.4], [0, 18, 5, 3.0]], furMittenWhite);
            for (const s of [-1, 1]) {
              __w13aSweep(point, [[s * 4, 20, 8, 2.4], [s * 5, 19, 5, 2.1]], furCream);
            }
          }
        }

        if (name === 'pelvis') {
          for (const s of [-1, 1]) {
            __w13aSweep(point, [[s * 6, 25, -13, 4.0], [s * 5, 27, -15, 3.5]], coreFur);
          }
        }

        if (name === 'neck_0' && isTufted) {
          // Luxuriant sculpted longhair chest ruff bib on neck_0 (z = 13..15, clear of z = 11 & 18)
          __w13aSweep(point, [[0, 24, 15, 3.4], [0, 22, 13, 3.6]], furMittenWhite);
          for (const s of [-1, 1]) {
            __w13aSweep(point, [[s * 6, 28, 15, 2.6], [s * 8, 26, 14, 2.8]], furCream);
            __w13aSweep(point, [[s * 5, 24, 15, 2.5], [s * 6, 22, 13, 2.6]], furMittenWhite);
          }
        }

        if (isTail && isTufted) {
          // Thick plumed harbor-longhair brush tail (kept >= 2 cells clear of joint planes)
          const zStart = from + 2;
          const zEnd = to - 2;
          for (let z = zStart; z <= zEnd; z += 1) {
            const [cy, rx, ry] = CAT_SECTIONS(z);
            const plumeShade = z <= -37 ? furMittenWhite : furCream;
            const sideShade = z <= -37 ? furMittenWhite : furSilver;
            const botY = Math.round(cy - ry);
            for (let d = 1; d <= 3; d += 1) {
              point(0, botY - d, z, plumeShade(0, botY - d, z));
              if (d <= 2) {
                point(-1, botY - d, z, plumeShade(-1, botY - d, z));
                point(1, botY - d, z, plumeShade(1, botY - d, z));
              }
            }
            const outX = Math.round(rx) + 1;
            const midY = Math.round(cy);
            for (const s of [-1, 1]) {
              point(s * outX, midY, z, sideShade(s * outX, midY, z));
              point(s * outX, midY - 1, z, plumeShade(s * outX, midY - 1, z));
              point(s * (outX + 1), midY - 1, z, plumeShade(s * (outX + 1), midY - 1, z));
            }
          }
        }
      }
    );
  }

  // Rounded feline head with vaulted oral palate, sealed dark throat, pink nose pad,
  // plump whisker pads, luminous slit-pupil emerald/amber eyes, and optional cheek whisker-ruffs
  const headPlug = loftSocketPlug(CAT_SECTIONS, 18, -1, 0.56, 2);
  sculptMatBone(
    r,
    'head',
    'neck_0',
    [0, Math.round(CAT_SECTIONS(18)[0]), 18],
    [-15, 24, Math.min(11, headPlug.from)],
    [15, 46, 42],
    ({ loft, point, clear }) => {
      headPlug.draw(loft, coreFur);
      __w13aSweep(point, [[0, 32, 18, 6.8], [0, 29, 13, 6.0]], coreFur);
      // Lateral cheek bolsters kept strictly forward of z = 18 neck socket while enveloping jaw condyle
      for (const s of [-1, 1]) {
        __w13aSweep(point, [[s * 6, 31, 21, 3.4], [s * 7, 31, 24, 3.6]], coreFur);
      }
      __w13aLoft(point, CAT_SECTIONS, 18, 40, (x, y, z, v, u, depth) => {
        const col = mouth.upper(x, y, z, v, u, depth);
        if (col == null) return null;
        if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
          return coreFur(x, y, z);
        }
        return col;
      });
      // Interior-only sealed throat bulkhead (z = 25..26) & midline palate roof (z = 30..34)
      for (let z = 25; z <= 26; z += 1) {
        for (let x = -3; x <= 3; x += 1) point(x, 28, z, furMittenWhite(x, 28, z));
        for (let y = 29; y <= 33; y += 1) {
          for (const sx of [-3, 3]) point(sx, y, z, coreFur(sx, y, z));
          for (let x = -2; x <= 2; x += 1) point(x, y, z, mouth.meta.throat);
        }
      }
      for (let z = 30; z <= 34; z += 1) {
        for (let y = 24; y < 36; y += 1) clear(0, y, z);
        point(0, 36, z, mouth.meta.palate);
        point(0, 37, z, coreFur(0, 37, z));
      }
      mouth.dentition({ point }, true);

      // Delicate rose-pink triangular feline rhinarium strictly above lip line (y >= 33)
      for (let z = 39; z <= 40; z += 1) {
        for (let x = -1; x <= 1; x += 1) {
          point(x, 34, z, nosePink(x, 34, z));
          if (x === 0) {
            point(0, 33, z, nosePink(0, 33, z));
          }
        }
      }

      for (const s of [-1, 1]) {
        // Plump feline whisker pads on outer muzzle (|x| >= 3, y >= 33 so mouth aperture stays open)
        __w13aSweep(point, [[s * 3, 34, 37, 1.8], [s * 5, 34, 35, 2.0]], furMittenWhite);
        point(s * 5, 34, 37, furCream(s * 5, 34, 37));
        point(s * 6, 33, 35, furCream(s * 6, 33, 35));

        // Option B recessed forward-facing feline eye socket: clear outer recess, dark backing, 2x3x2 cornea, 2-vox brow overhang & lower shutter
        for (const dy of [-1, 0, 1]) {
          for (const dx of [3, 4, 5]) {
            clear(s * dx, 36 + dy, 36);
          }
        }
        for (let dy = 34; dy <= 38; dy += 1) {
          for (const dx of [3, 4, 5]) {
            point(s * dx, dy, 34, 0x141012);
          }
        }
        for (const dy of [-1, 0, 1]) {
          for (const z of [35, 36]) {
            point(s * 4, 36 + dy, z, eyeSlitDark, 'eye_cornea');
            point(s * 3, 36 + dy, z, eyeColor, 'eye_cornea');
            point(s * 5, 36 + dy, z, eyeColor, 'eye_cornea');
          }
        }
        point(s * 4, 37, 36, eyeCatchlight, 'eye_cornea');
        const lidRim = isTufted ? furSlate : furCalicoDark;
        for (const dx of [3, 4, 5]) {
          for (const by of [38, 39]) {
            point(s * dx, by, 35, lidRim(s * dx, by, 35), 'eyelid_skin');
            point(s * dx, by, 36, lidRim(s * dx, by, 36), 'eyelid_skin');
          }
          point(s * dx, 34, 35, furCream(s * dx, 34, 35), 'eyelid_skin');
          point(s * dx, 34, 36, furCream(s * dx, 34, 36), 'eyelid_skin');
        }

        // Ear root cushion on upper cranium
        __w13aSweep(point, [[s * 6, 41, 25, 2.8], [s * 7, 40, 25, 2.5]], isTufted ? furSlate : furCalicoDark);

        if (isTufted) {
          // Flared fluffy harbor-longhair cheek whisker-ruffs framing face (z = 25..31)
          __w13aSweep(point, 
            [
              [s * 9, 34, 28, 2.8],
              [s * 12, 32, 27, 2.4],
              [s * 13, 30, 26, 1.4],
            ],
            furCream
          );
          __w13aSweep(point, 
            [
              [s * 9, 31, 29, 2.3],
              [s * 11, 29, 28, 1.8],
            ],
            furMittenWhite
          );
        }
      }
    }
  );

  // Articulated feline mandible with rear condyle, deep U-trough, barbed pink tongue, and needle fangs
  part(
    'jaw',
    'head',
    hinge,
    [-10, 24, 18],
    [10, 36, 41],
    ({ loft, point }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      __w13aSweep(point, [[-2.961, 31, 22, 3], [2.961, 31, 22, 3]], coreFur);
      const mandible = (z) => {
        const [cy, w, h] = CAT_SECTIONS(z);
        return [cy - 1.8, w * 0.94, h + 1.6];
      };
      // Sculpt central feline barbed-tongue basin (y <= 28 in rear trough) wrapped in clean fur walls
      __w13aLoft(point, mandible, 25, 40, (x, y, z, v, u, depth) => {
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c == null) return null;
        if (z >= 29 && z <= 33 && Math.abs(x) <= 1) {
          if (y > 28) return null;
          if (y === 28 && x === 0) return mouth.meta.tongue;
        }
        if (c === mouth.meta.throat || c === mouth.meta.tongue || c === mouth.meta.gum) {
          return furMittenWhite(x, y, z);
        }
        return c;
      });
      mouth.dentition({ point }, false);
      // Sharp feline needle canines and carnassials along lateral mandible rim
      for (const s of [-1, 1]) {
        for (const tz of [29, 32, 35]) {
          point(s * 3, 31, tz, furMittenWhite(s * 3, 31, tz));
          point(s * 3, 32, tz, mouth.meta.teeth);
        }
        point(s * 2, 31, 37, furMittenWhite(s * 2, 31, 37));
        point(s * 2, 32, 37, mouth.meta.teeth);
      }
    }
  );

  // Genuine 3D structural ear variants (clean triangular ears vs lynx-style plumed ear tufts) + 4 limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * 6, 41, 25];
    const earOuter = isTufted ? furSlate : furCalicoDark;

    part(
      `ear_${side}`,
      'head',
      earPivot,
      [s < 0 ? -14 : 2, 38, 20],
      [s < 0 ? -2 : 14, isTufted ? 53 : 48, 30],
      ({ point }) => {
        // Upright triangular feline pinna flaring gracefully outward to |x| = 11 (~0.184m span)
        __w13aSweep(point, 
          [
            [s * 6, 41, 25, 2.9],
            [s * 9, 44, 25, 2.2],
            [s * 10, 46, 26, 1.3],
          ],
          earOuter
        );
        for (let y = 42; y <= 45; y += 1) {
          const ex = y >= 44 ? 9 : 8;
          point(s * ex, y, 27, earInnerPink(s * ex, y, 27));
          if (y <= 44) {
            point(s * (ex - 1), y, 27, furMittenWhite(s * (ex - 1), y, 27));
          }
        }
        if (isTufted) {
          // Tall lynx-style plumed ear tufts extending from ear tips + inner ear furnishings
          __w13aSweep(point, 
            [
              [s * 10, 46, 26, 1.4],
              [s * 11, 50, 25, 1.1],
              [s * 12, 51, 24, 0.8],
            ],
            furMittenWhite
          );
          strand(
            { set: (x, y, z, c) => point(x, y, z, c), ellipsoid: () => {} },
            [
              [s * 10, 46, 26],
              [s * 12, 51, 25],
              [s * 13, 52, 24],
            ],
            furCream
          );
          strand(
            { set: (x, y, z, c) => point(x, y, z, c), ellipsoid: () => {} },
            [
              [s * 8, 44, 27],
              [s * 11, 45, 28],
            ],
            furMittenWhite
          );
        }
      }
    );

    sculptFelineLimb(part, s, side, true, look);
    sculptFelineLimb(part, s, side, false, look);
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
 * Pure-data voxel buffer builder for detachable domestic mouser cat equipment.
 * Supports `'cat_fishbone_charm_collar'` (`neck.collar`).
 */
export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;
  const crimsonRibbon = paint('silk', 0xa62e2e);
  const darkTrim = paint('fur', 0x5c1a1c);
  const brass = paint('metal', 0xdcb04a);
  const boneCharm = paint('plaster', 0xf0e9d8);

  if (itemId === 'cat_fishbone_charm_collar') {
    const g = grid(24, 28, 14, 0.006);
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.round(12 + Math.cos(rad) * 8);
      const ry = Math.round(17 + Math.sin(rad) * 8);
      g.box(rx - 1, ry - 1, 5, rx + 1, ry + 1, 8, deg % 40 < 10 ? darkTrim : crimsonRibbon);
    }
    // Dorsal brass buckle & ventral jump-ring
    g.box(10, 24, 5, 14, 26, 9, brass);
    g.box(11, 7, 6, 13, 9, 8, brass);
    // Dangling carved ivory fishbone charm (head, central spine, ribs, and forked tail)
    g.box(10, 5, 6, 14, 7, 8, boneCharm);
    g.box(11, 1, 6, 13, 6, 8, boneCharm);
    g.box(9, 4, 6, 15, 4, 8, boneCharm);
    g.box(10, 2, 6, 14, 2, 8, boneCharm);
    g.box(9, 0, 6, 10, 1, 8, boneCharm);
    g.box(14, 0, 6, 15, 1, 8, boneCharm);
    const meshGrid = step === 1 ? g : g.downsample(step);
    return {
      itemId,
      socketId: 'neck.collar',
      ...centerGridBuffers(meshGrid),
    };
  }

  return null;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.092, y: 0, z: -0.328 }),
  max: Object.freeze({ x: 0.092, y: 0.384, z: 0.328 }),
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
    position: Object.freeze({ x: 0, y: 0.016, z: 0.028 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.068, z: 0.056 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.ribbon',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.056, z: 0.04 }),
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
  name: '家养巡鼠猫',
  nameEn: 'Domestic Granary Mouser Cat',
  lore: '粮仓、旅馆与港口货船常养的灵巧家猫，脊柱柔韧、步履无声，雨天喜寻屋檐避雨、夜间伏击巡鼠，熟络后亲近蹭腿，受惊则会弓背躲藏。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'fauna',
    'cat',
    'mouser',
    'feline',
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
    declaredPrimitives: 86,
    maxVertices: 5400,
    declaredVertices: 4600,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['mat_fauna_cat_coat', 'mat_fauna_cat_detail']),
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
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.66,
    shoulderHeightM: 0.25,
    crownHeightM: 0.38,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    sockets: DETACHABLE_SOCKETS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentActions: EMERGENT_ACTIONS,
  }),
  companionSpecialtyMeta: Object.freeze({
    utilitySkillTag: 'granary_rodent_ambush_and_prowl',
    favoriteTreatTag: 'dried_harbor_sprat',
    perchOrFollowMode: 'padded_feline_prowl',
    moodIdleAnimTag: 'preen_paw_lick_and_tail_curl',
  }),
  createInstance() {
    const inst = new TameablePetArchetypeBase({
      id: ASSET_ID,
      name: '家养巡鼠猫',
      nameEn: 'Domestic Granary Mouser Cat',
      lore: '粮仓、旅馆与港口货船常养的灵巧家猫，脊柱柔韧、步履无声，雨天喜寻屋檐避雨、夜间伏击巡鼠，熟络后亲近蹭腿，受惊则会弓背躲藏。',
      icon: `icon_${ASSET_ID}`,
      tags: [...ASSET_ENTRY.tags],
      rigCategory: 'quadruped',
      sizeTier: 'small_fauna',
      bodySizeM: 0.66,
      voxelSize: VOXEL_SIZE_M,
      habitatMedium: 'terrestrial',
      dietType: 'carnivore',
      enforcePlainNaming: true,
      petSpeciesKey: 'cat',
      favoriteBaits: [
        { itemId: 'dried_harbor_sprat', labelZh: '风干港湾小银鱼', latentBondShift: 24 },
        { itemId: 'warm_cream_saucer', labelZh: '温热鲜奶碟', latentBondShift: 18 },
      ],
      followGaitSpec: {
        gaitStyle: 'padded_feline_prowl',
        idealFollowDistM: 1.45,
        catchUpSprintDistM: 4.4,
        strideFreqHz: 2.26,
        bobAmplitudeM: 0.028,
      },
      fieldSpecialtySpec: {
        specialtyType: 'rodent_and_fish_catch',
        detectionRadiusM: 15.0,
        cooldownSec: 22,
        baseSkillCheckBonus: 4,
        cueActionZh: '压低柔韧脊背悄无声息伏地潜行，竖起耳尖锁定暗角鼠影后迅捷扑击',
      },
      homePremisesBehaviorSpec: {
        customerFootfallBonusPct: 0.16,
        pestAndRodentSuppressionPct: 0.92,
        nightBurglaryDeterrenceBonus: 0.12,
        preferredRestSlotType: 'sunny_window_sill',
        idleShopBehaviorZh: '晴日蜷在窗台暖阳下舔爪理毛，雨天躲入屋檐木梁避雨，入夜悄步巡仓捕鼠',
      },
    });
    inst.companionSpecialtyMeta = ASSET_ENTRY.companionSpecialtyMeta;
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildDomesticCatVisual(ctx);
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
