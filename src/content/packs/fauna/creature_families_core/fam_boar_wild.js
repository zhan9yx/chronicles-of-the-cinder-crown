/**
 * @file src/content/packs/fauna/creature_families_core/fam_boar_wild.js
 * Session 5 Priority 1 Creature Family Modeling - Wild Bramble Boar Family (`wild_boar`).
 *
 * Covers all 4 canonical FamilyCatalog looks (`adult` / `young` x `base` / `wide_snout`)
 * on one continuous axial-lofted quadruped rig with cloven hooves, dewclaws,
 * coarse dorsal bristle ridge, flat rooting-disc snout, curved ivory tusks, and sealed oral cavity.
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
import {
  NaturalFaunaSizeTierArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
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
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        0.045,
        0.12
      ],
      "max": [
        -0.105,
        0.075,
        0.15
      ]
    },
    "center": [
      -0.1125,
      0.06,
      0.135
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.015,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#261d18",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.12,
        0.045,
        0.12
      ],
      "max": [
        0.135,
        0.075,
        0.15
      ]
    },
    "center": [
      0.1275,
      0.06,
      0.135
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.015,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#261d18",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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


const ASSET_ID = 'cfam_boar_bramble_wild';
const ASSET_NAME_ZH = '荆棘巨獠狂猪';
const ASSET_NAME_EN = 'Bramble-Tusked Ravager Boar';
const ASSET_LORE_ZH =
  '成群在林缘与农田边拱土觅食的厚皮野猪，背生粗硬鬃脊、嘴挑弯曲白獠牙，远处闻声多先让路避开，一旦受惊或护群护崽便会猛然低头反冲。';

const VOXEL_SIZE_METERS = 0.015;
const MAT_COAT_KEY = 'mat_cfam_boar_bramble_wild_coat';
const MAT_DETAIL_KEY = 'mat_cfam_boar_bramble_wild_detail';

const PLAIN_NAME_CHECK = validatePlainNaturalFaunaName(ASSET_NAME_ZH);
if (!PLAIN_NAME_CHECK.valid) {
  throw new Error(`Invalid plain natural fauna name "${ASSET_NAME_ZH}": ${PLAIN_NAME_CHECK.reason}`);
}

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'wild_boar',
  ranks: Object.freeze(['adult', 'young']),
  forms: Object.freeze(['base', 'wide_snout']),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.12, 0.03, 0.12]),
      max: Object.freeze([-0.075, 0.105, 0.165]),
    }),
    center: Object.freeze([-0.0975, 0.06, 0.135]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: 0x9c5c20,
    eyelidHex: 0x261d18,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.09, 0.03, 0.12]),
      max: Object.freeze([0.135, 0.105, 0.165]),
    }),
    center: Object.freeze([0.1125, 0.06, 0.135]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: 0x9c5c20,
    eyelidHex: 0x261d18,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'tusk_gore',
  intelligenceTier: 'Low',
  eyeProfile: Object.freeze({
    pupilShape: 'HorizontalRect',
    nocturnalDilate: false,
    nightGlow: 0.18,
    moodTint: Object.freeze([0.58, 0.28, 0.16]),
  }),
  eyeSockets: EYE_SOCKETS,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'forage',
  strideHz: 1.96,
  sway: 0.052,
  lateral: 0.016,
  counter: 0.048,
  tailLag: 0.88,
  crestLag: 0.22,
  breathHz: 0.72,
  breath: 0.008,
  curiosity: 0.11,
  windup: 0.46,
  strike: 0.18,
  recovery: 0.50,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_bite',
  'attack_stomp',
  'graze',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.18,
  moodTint: Object.freeze([0.58, 0.28, 0.16]),
});

export const INTELLIGENCE_TIER = 'Low';

export const EMERGENT_ACTIONS = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);
const BOAR_SOLE_Y_M = Number((-5 * VOXEL_SIZE_METERS).toFixed(5));
const BOAR_SOLE_Z_M = Number((1 * VOXEL_SIZE_METERS).toFixed(5));

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, BOAR_SOLE_Y_M, BOAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, BOAR_SOLE_Y_M, BOAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, BOAR_SOLE_Y_M, BOAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, BOAR_SOLE_Y_M, BOAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0, Number((24 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

export const DEFAULT_LOOK = Object.freeze({
  familyId: 'wild_boar',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'wild_boar_adult_base',
    look: DEFAULT_LOOK,
    summaryZh: '成年普通灌丛野猪：厚重楔形前躯、高耸粗硬黑褐背鬃、标准拱土鼻盘与上挑白獠牙',
  }),
  Object.freeze({
    id: 'wild_boar_adult_wide_snout',
    look: Object.freeze({
      familyId: 'wild_boar',
      rank: 'adult',
      specialty: null,
      form: 'wide_snout',
      regional: null,
    }),
    summaryZh: '成年宽吻拱土野猪：外扩宽阔软骨拱土鼻盘、加厚颊部护皮凸脊与宽展外弯长獠牙',
  }),
  Object.freeze({
    id: 'wild_boar_young_base',
    look: Object.freeze({
      familyId: 'wild_boar',
      rank: 'young',
      specialty: null,
      form: 'base',
      regional: null,
    }),
    summaryZh: '亚成年条纹野猪：紧致修长胸腹、低矮初生背鬃、短小萌出獠牙与纵向黄褐幼纹毛色',
  }),
  Object.freeze({
    id: 'wild_boar_young_wide_snout',
    look: Object.freeze({
      familyId: 'wild_boar',
      rank: 'young',
      specialty: null,
      form: 'wide_snout',
      regional: null,
    }),
    summaryZh: '亚成年宽吻野猪：纵向黄褐幼纹身形配宽展拱土鼻盘、厚实颊脊与初生外撇短獠牙',
  }),
]);

const PALETTE = Object.freeze({
  bristleBlack: paint('fur', 0x25201f),
  umberHide: paint('fur', 0x43342b),
  brambleFlank: paint('fur', 0x5c4738),
  grizzleGuard: paint('fur', 0x846d57),
  mudBelly: paint('fur', 0x362b25),
  juvenileOchre: paint('fur', 0xba905a),
  juvenileRusset: paint('fur', 0x7b563a),
  legSoot: paint('fur', 0x2d2522),
  legUmber: paint('fur', 0x4b3b31),
  snoutDisc: 0x6a4d49,
  snoutRim: 0x4d3735,
  nostrilDeep: 0x181213,
  tuskIvory: 0xf4e4be,
  tuskBase: 0xc2a574,
  flangeCallus: 0x4c3c34,
  hoofHorn: 0x1d1a1b,
  dewclawHorn: 0x312b2c,
  eyeAmber: 0xdea84c,
  eyePupil: 0x161210,
  eyeRim: 0x241d1b,
  innerEar: 0x9c8672,
  underCore: 0x352a24,
  gum: 0x332722,
  palate: 0x823b48,
  tongue: 0xd46773,
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function resolveBoarMorph(ctx = {}) {
  const look = ctx.look ?? DEFAULT_LOOK;
  const rank = look.rank === 'young' ? 'young' : 'adult';
  const form = look.form === 'wide_snout' ? 'wide_snout' : 'base';
  return {
    young: rank === 'young',
    wideSnout: form === 'wide_snout',
    pal: PALETTE,
  };
}

function buildBoarSections({ young, wideSnout }) {
  const bodyW = young ? 0.85 : 1.0;
  const bodyH = young ? 0.86 : 1.0;
  const snoutW = wideSnout ? 1.28 : 1.0;
  const cheekW = wideSnout ? 1.15 : 1.0;
  const tailS = young ? 0.84 : 1.0;
  const yDrop = young ? -1.4 : 0;

  return axialProfile([
    [-37, 23.8 + yDrop, 2.0 * tailS, 2.3 * tailS],
    [-33, 25.8 + yDrop, 2.7 * tailS, 3.0 * tailS],
    [-29, 28.4 + yDrop, 2.3 * tailS, 2.5 * tailS],
    [-24, 31.2 + yDrop, 2.8 * tailS, 2.9 * tailS],
    [-19, 33.8 + yDrop, 3.4 * Math.max(0.9, tailS), 3.5 * Math.max(0.9, tailS)],
    [-12, 33.2 + yDrop, 10.2 * bodyW, 10.2 * bodyH],
    [-2, 33.6 + yDrop, 11.0 * bodyW, 11.4 * bodyH],
    [8, 34.4 + yDrop, 12.6 * bodyW, 13.8 * bodyH],
    [18, 35.4 + yDrop, 13.4 * bodyW, 15.2 * bodyH],
    [25, 36.0 + yDrop, 12.6 * bodyW, 14.3 * bodyH],
    [31, 36.3 + yDrop * 0.7, 11.3 * Math.max(0.9, bodyW), 12.0 * Math.max(0.9, bodyH)],
    [37, 36.6 + yDrop * 0.45, 10.0 * Math.max(0.92, bodyW), 10.0 * Math.max(0.92, bodyH)],
    [42, 36.6 + yDrop * 0.25, 9.6 * cheekW, 9.4],
    [47, 36.2 + yDrop * 0.15, 8.8 * cheekW, 8.2],
    [53, 35.8 + yDrop * 0.1, 7.2 * snoutW, 6.1],
    [58, 35.6, 5.8 * snoutW, 4.9],
    [62, 35.6, 4.9 * snoutW, 4.3],
  ]);
}

function makeBoarCoatShader(pal, { young, wideSnout }) {
  return function coat(x, y, z, v, u) {
    const ax = Math.abs(u);
    // Tufted wild-boar tail: coarse dark terminal brush and umber shaft
    if (z < -18) {
      if (z <= -32) return pal.bristleBlack(x, y, z);
      if (v > 0.35) return pal.umberHide(x, y, z);
      return pal.brambleFlank(x, y, z);
    }
    // Wedge skull, grizzled cheek whisker band, and snout bridge
    if (z >= 38) {
      if (z >= 61 && y >= 35) return pal.snoutDisc;
      if (z >= 49 && v > 0.42 && Math.abs(x) <= 4) return pal.bristleBlack(x, y, z);
      if (z >= 41 && z <= 51 && ax > 0.66 && v > -0.28 && v < 0.32) {
        return pal.grizzleGuard(x, y, z);
      }
      if (v < -0.35) return pal.mudBelly(x, y, z);
      if (wideSnout && z >= 46 && ax > 0.74) return pal.umberHide(x, y, z);
      return young ? pal.juvenileRusset(x, y, z) : pal.umberHide(x, y, z);
    }
    // Juvenile longitudinal tawny-ochre sounder pelage stripes
    if (young) {
      if (v > 0.66) return pal.umberHide(x, y, z);
      if (v < -0.44) return pal.mudBelly(x, y, z);
      const stripeBand = Math.floor((y + z * 0.06) / 2.6);
      if (ax > 0.34 && v > -0.26 && v < 0.58 && ((stripeBand % 3) + 3) % 3 === 0) {
        return pal.juvenileOchre(x, y, z);
      }
      return pal.juvenileRusset(x, y, z);
    }
    // Adult coarse dorsal bristle saddle, grizzled shoulder guard hair, and mud-dusted belly
    if (v > 0.62) return pal.bristleBlack(x, y, z);
    if (v < -0.42) return pal.mudBelly(x, y, z);
    if (z >= 14 && z <= 33 && ax > 0.64 && v > -0.18 && v < 0.34) {
      return pal.grizzleGuard(x, y, z);
    }
    if (v > 0.22) return pal.umberHide(x, y, z);
    return pal.brambleFlank(x, y, z);
  };
}

function sculptClovenLimb(part, s, side, front, morph, sections) {
  const { young, pal } = morph;
  const tag = (front ? 'F' : 'B') + side;
  const legScale = young ? 0.88 : 1.0;
  const zBase = front ? 20 : -11;
  const [bodyCy] = sections(zBase);
  const xHip = s * (front ? (young ? 9 : 10) : young ? 8 : 9);
  const xFoot = s * (young ? 8 : 9);

  const hip = [xHip, Math.round(bodyCy - (front ? 4 : 2)), zBase];
  const midJoint = front
    ? [xHip, 17, zBase - 3]
    : [xHip, 18, zBase + 4];
  const hock = [xFoot, 11, zBase - 2];
  const ankle = front
    ? [xFoot, 5, zBase]
    : [xFoot, 5, zBase - 1];

  const xLo = evenLo(s < 0 ? -18 : 0);
  const xHi = s < 0 ? 0 : 18;

  part(
    `leg_${tag}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [xLo, evenLo(12), evenLo(zBase - 10)],
    [xHi, 44, zBase + 10],
    ({ rod, point }) => {
      const rTop = (front ? 5.2 : 5.6) * legScale;
      const rMid = (front ? 3.7 : 3.9) * legScale;
      rod(
        [
          [...hip, rTop],
          [
            Math.round((hip[0] + midJoint[0]) * 0.5),
            Math.round((hip[1] + midJoint[1]) * 0.5),
            zBase + (front ? -1 : 2),
            (rTop + rMid) * 0.53,
          ],
          [...midJoint, rMid],
        ],
        (x, y, z) => (y < 22 ? pal.legUmber(x, y, z) : young ? pal.juvenileRusset(x, y, z) : pal.umberHide(x, y, z))
      );
      if (front) {
        rod(
          [
            [...midJoint, 2.6 * legScale],
            [midJoint[0], midJoint[1] + 1, midJoint[2] - 2, 1.9 * legScale],
          ],
          pal.umberHide
        );
      } else {
        rod(
          [
            [hip[0], hip[1] - 2, hip[2] - 3, 4.4 * legScale],
            [midJoint[0], midJoint[1] + 2, midJoint[2] - 3, 2.7 * legScale],
          ],
          young ? pal.juvenileRusset : pal.brambleFlank
        );
      }
      point(hip[0], hip[1], hip[2], pal.underCore);
    }
  );

  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    midJoint,
    [xLo, evenLo(2), evenLo(zBase - 10)],
    [xHi, 24, zBase + 10],
    ({ rod, point }) => {
      if (front) {
        rod(
          [
            [...midJoint, 3.6 * legScale],
            [xFoot, 11, zBase - 1, 2.9 * legScale],
            [...ankle, 2.7 * legScale],
          ],
          (x, y, z) => (y <= 13 ? pal.legSoot(x, y, z) : pal.legUmber(x, y, z))
        );
      } else {
        rod(
          [
            [...midJoint, 3.7 * legScale],
            [...hock, 2.9 * legScale],
            [...ankle, 2.6 * legScale],
          ],
          (x, y, z) => (y <= 12 ? pal.legSoot(x, y, z) : pal.legUmber(x, y, z))
        );
        rod(
          [
            [...hock, 2.3 * legScale],
            [hock[0], hock[1] + 2, hock[2] - 2, 1.6 * legScale],
          ],
          pal.legSoot
        );
      }
      point(midJoint[0], midJoint[1], midJoint[2], pal.underCore);
    }
  );

  const footZ = ankle[2];
  part(
    `hoof_${tag}`,
    `leg_${tag}_lower`,
    ankle,
    [xLo, 0, evenLo(footZ - 6)],
    [xHi, 10, footZ + 8],
    ({ rod, point }) => {
      // Compact ungulate pastern descending from fetlock into cloven hoof crown
      rod(
        [
          [...ankle, 2.6],
          [xFoot, 3, footZ + 1, 2.7],
          [xFoot, 2, footZ + 2, 2.5],
        ],
        pal.legSoot
      );
      // Paired posterior wild-boar dewclaws (y = 1..3, strictly above ground plane y = 0)
      for (const dewDx of [-2, 2]) {
        point(xFoot + dewDx, 3, footZ - 1, pal.legSoot(xFoot + dewDx, 3, footZ - 1));
        point(xFoot + dewDx, 2, footZ - 2, pal.dewclawHorn);
        point(xFoot + dewDx, 1, footZ - 2, pal.dewclawHorn);
      }
      // Flat grounded cloven hooves on y = 0..2 with anterior interdigital cleft at dx = 0
      for (let dz = -1; dz <= 4; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (dx === 0 && dz >= 2) continue;
          if (Math.abs(dx) === 2 && dz === 4) continue;
          const hx = xFoot + dx;
          const hz = footZ + dz;
          point(hx, 0, hz, pal.hoofHorn);
          point(hx, 1, hz, dz >= 2 ? pal.hoofHorn : pal.legSoot(hx, 1, hz));
          if (dz <= 2) {
            point(hx, 2, hz, pal.legSoot(hx, 2, hz));
          }
        }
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
    const rod = (nodes, color, matKey = 1) => g.sculptTaperedSpine(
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
    draw({ point, rod, loft, clear });
  });
}

export function buildBrambleWildBoarVisual(ctx = {}) {
  const morph = resolveBoarMorph(ctx);
  const { young, wideSnout, pal } = morph;
  const sections = buildBoarSections(morph);
  const coat = makeBoarCoatShader(pal, morph);

  const hinge = [0, 34, 41];
  const mouth = oralSculpt(sections, {
    hinge,
    lip: () => 35,
    tip: 62,
    baleen: false,
    skin: coat,
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });
  const part = sculptor(r);

  const axialChain = [
    ['pelvis', 'root', -18, 2, -9],
    ['torso', 'pelvis', 3, 26, 3],
    ['neck_0', 'torso', 27, 37, 27],
    ['tail_0', 'pelvis', -24, -19, -19],
    ['tail_1', 'tail_0', -30, -25, -25],
    ['tail_2', 'tail_1', -37, -31, -31],
  ];

  for (const [name, parent, from, to, pivot] of axialChain) {
    const isTail = name.startsWith('tail');
    const bend = isTail ? 0.54 : name === 'torso' ? 0.36 : 0.52;
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(sections, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = sections(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + (name === 'pelvis' ? 7 : 4), plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-20), evenLo(14), zLo],
      [20, 60, zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, (x, y, z, v) => (v < -0.38 ? pal.mudBelly(x, y, z) : pal.underCore));
        if (parent !== 'root') {
          const [cy, w, h] = sections(pivot);
          const hubR = Math.max(2.2, Math.min(w, h) - 0.6);
          const dir = isTail ? 1 : -1;
          const reach = name === 'neck_0' ? 5 : 3;
          const [pCy] = sections(pivot + dir * reach);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pivot + dir * reach, Math.max(1.9, hubR * 0.86)],
            ],
            pal.underCore
          );
        }

        loft(sections, from, to, coat);
        if (name === 'pelvis') {
          const [cy0, rx0, ry0] = sections(to);
          const capLen = 5;
          loft((z) => {
            const t = Math.max(0, Math.min(1, (z - to) / capLen));
            const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
            return [cy0, rx0 * k, ry0 * k];
          }, to + 1, to + capLen, coat);
        }

        if (name === 'pelvis') {
          const [hCy] = sections(-11);
          const hx = young ? 8 : 9;
          for (const s of [-1, 1]) {
            rod(
              [
                [s * (hx - 2), hCy - 1, -11, 4.4],
                [s * hx, hCy - 2, -11, 3.8],
              ],
              young ? pal.juvenileRusset : pal.brambleFlank
            );
          }
          // Low rump bristle continuation clear of z = 2..3 waist hinge
          for (let z = -10; z <= -2; z += 4) {
            const [cy, , ry] = sections(z);
            rod(
              [
                [0, cy + ry - 1.2, z, 1.8],
                [0, cy + ry + (young ? 1.0 : 2.0), z - 2, 1.0],
              ],
              pal.bristleBlack
            );
          }
        }

        if (name === 'torso') {
          const [sCy] = sections(20);
          const sx = young ? 9 : 10;
          for (const s of [-1, 1]) {
            // Heavy muscular boar shoulder armor shield ("boar shield" callus)
            rod(
              [
                [s * (sx - 1), sCy + 1, 19, young ? 4.4 : 5.2],
                [s * (sx + (young ? 2.0 : 3.2)), sCy - 2, 17, young ? 2.8 : 3.3],
              ],
              young ? pal.juvenileRusset : pal.umberHide
            );
            // Coarse lateral flank guard-hair fringe
            if (!young) {
              rod(
                [
                  [s * 12.0, sCy - 4, 22, 2.5],
                  [s * 14.0, sCy - 7, 14, 1.7],
                ],
                pal.grizzleGuard
              );
            }
          }
          // Tall jagged coarse dorsal bristle mane ridge (kept clear of z = 3 and z = 27 pivots)
          for (let z = 6; z <= 24; z += 3) {
            const [cy, , ry] = sections(z);
            const arch = z >= 15 && z <= 21 ? 1.0 : z >= 12 ? 0.78 : 0.52;
            const jag = (z / 3) % 2 === 0 ? 1.0 : 0.76;
            const crestRise = (young ? 2.4 : 5.6) * arch * jag;
            rod(
              [
                [0, cy + ry - 1.4, z, young ? 2.0 : 2.6],
                [0, cy + ry + crestRise, z - 1.5, young ? 1.0 : 1.3],
              ],
              pal.bristleBlack
            );
          }
        }

        if (name === 'neck_0') {
          // Muscular neck bristle crest & grizzled jowl ruff (clear of z = 27 and z = 38 pivots)
          for (let z = 30; z <= 35; z += 2.5) {
            const [cy, , ry] = sections(z);
            const crestRise = young ? 2.0 : 4.6;
            rod(
              [
                [0, cy + ry - 1.3, z, young ? 2.0 : 2.5],
                [0, cy + ry + crestRise, z - 1.2, 1.2],
              ],
              pal.bristleBlack
            );
          }
          for (const s of [-1, 1]) {
            const [nCy, nRx] = sections(33);
            rod(
              [
                [s * (nRx - 1.4), nCy - 2, 34, wideSnout ? 3.2 : 2.6],
                [s * (nRx + (young ? 0.6 : 1.5)), nCy - 5, 30, 1.8],
              ],
              pal.grizzleGuard
            );
          }
        }

        if (name === 'tail_2') {
          // Coarse splayed wild-boar tail-tip bristle tuft (strictly bounded at z >= -37)
          const [tCy] = sections(-34);
          rod(
            [
              [0, tCy, -32, young ? 1.9 : 2.3],
              [0, tCy - 1.4, -35, young ? 1.4 : 1.7],
            ],
            pal.bristleBlack
          );
        }
      }
    );
  }

  // Sculpt long wedge boar skull, flat rooting-disc snout plate, cheek flanges, and curved ivory tusks
  const [headPivotCy] = sections(38);
  const headPlug = loftSocketPlug(sections, 38, -1, 0.56, 2);
  sculptMatBone(
    r,
    'head',
    'neck_0',
    [0, Math.round(headPivotCy), 38],
    [evenLo(-20), evenLo(24), evenLo(Math.min(28, headPlug.from))],
    [20, 56, 64],
    ({ loft, rod, point, clear }) => {
      headPlug.draw(loft, pal.underCore);
      const [neckBackCy] = sections(33);
      rod(
        [
          [0, headPivotCy, 38, 8.2],
          [0, neckBackCy, 33, 7.4],
        ],
        pal.underCore
      );

      loft(sections, 38, 62, mouth.upper);
      mouth.dentition({ point }, true);

      // Cranial dorsal bristle tuft between ears (clear of z = 38 pivot)
      rod(
        [
          [0, 44.5, 43, young ? 1.8 : 2.3],
          [0, young ? 47.0 : 49.2, 40.5, 1.1],
        ],
        pal.bristleBlack
      );

      for (const s of [-1, 1]) {
        // Cheek callous ridge & grizzled jowl flare (extra broad on wide_snout form)
        rod(
          [
            [s * (wideSnout ? 10.0 : 8.2), 36, 44, wideSnout ? 3.4 : 2.5],
            [s * (wideSnout ? 9.2 : 7.2), 35.5, 50, wideSnout ? 2.9 : 2.0],
          ],
          wideSnout ? pal.umberHide : pal.grizzleGuard
        );

        // Maxillary tusk-socket flange callus at side of snout (|x| >= 5, clear of oral vault)
        rod(
          [
            [s * (wideSnout ? 7.4 : 5.8), 36.2, 52, wideSnout ? 2.6 : 2.0],
            [s * (wideSnout ? 7.8 : 6.0), 35.8, 55, wideSnout ? 2.5 : 1.9],
          ],
          pal.flangeCallus
        );

        // Curved upturned upper ivory boar tusks
        if (young) {
          // Short budding sub-adult ivory tusk tips
          rod(
            [
              [s * (wideSnout ? 7.2 : 5.8), 35.5, 54, 1.4],
              [s * (wideSnout ? 10.2 : 7.6), 37.8, 54, 0.95],
            ],
            pal.tuskIvory
          );
        } else {
          // Full out-swept upward-curving adult ivory tusks (broader out-sweep on wide_snout)
          const midX = wideSnout ? 12.2 : 9.4;
          const tipX = wideSnout ? 15.8 : 12.2;
          const tipY = wideSnout ? 44.2 : 42.2;
          rod(
            [
              [s * (wideSnout ? 7.2 : 5.8), 35.4, 54, 1.85],
              [s * midX, 37.8, 54, 1.5],
              [s * tipX, tipY, 52.8, 0.95],
            ],
            (x, y) => (y <= 36 ? pal.tuskBase : pal.tuskIvory)
          );
        }

        // Deep-set bristled supraorbital brow ridge and small keen amber boar eyes
        rod(
          [
            [s * 5.2, 41.8, 48.5, 1.8],
            [s * (wideSnout ? 7.4 : 6.6), 42.4, 45.0, 2.0],
          ],
          pal.bristleBlack
        );
        // Option B recessed boar eye socket: clear outer recess, dark backing, 2x2x2 cornea, 2-vox brow overhang & lower shutter
        const eyeX = s * (wideSnout ? 8 : 7);
        for (let dy = 40; dy <= 41; dy += 1) {
          for (let dz = 46; dz <= 47; dz += 1) {
            clear(eyeX + s, dy, dz);
            clear(eyeX, dy, dz);
          }
        }
        for (let dy = 39; dy <= 42; dy += 1) {
          for (let dz = 45; dz <= 47; dz += 1) {
            point(eyeX - 2 * s, dy, dz, 0x141012);
          }
        }
        for (let dy = 40; dy <= 41; dy += 1) {
          for (let dz = 46; dz <= 47; dz += 1) {
            const col = (dy === 40 && dz === 46) ? pal.eyePupil : pal.eyeAmber;
            point(eyeX - s, dy, dz, col, 'eye_cornea');
            point(eyeX, dy, dz, col, 'eye_cornea');
            point(eyeX + s, dy, dz, col, 'eye_cornea');
          }
        }
        for (let dz = 46; dz <= 48; dz += 1) {
          for (let by = 42; by <= 43; by += 1) {
            point(eyeX, by, dz, pal.eyeRim, 'eyelid_skin');
            point(eyeX + s, by, dz, pal.eyeRim, 'eyelid_skin');
          }
          point(eyeX, 39, dz, pal.eyeRim, 'eyelid_skin');
          point(eyeX + s, 39, dz, pal.eyeRim, 'eyelid_skin');
        }
      }

      // Flat oblique cartilaginous rooting-disc snout plate at z = 61..62 (strictly y >= 35)
      const discRx = wideSnout ? 6 : 4;
      const discTopY = wideSnout ? 41 : 40;
      for (let x = -discRx; x <= discRx; x += 1) {
        for (let y = 35; y <= discTopY; y += 1) {
          const norm = (x / (discRx + 0.6)) ** 2 + ((y - 37.8) / (discTopY - 34.2)) ** 2;
          if (norm > 1.08) continue;
          const isRim = norm > 0.72 || y === discTopY;
          point(x, y, 62, isRim ? pal.snoutRim : pal.snoutDisc);
          point(x, y, 61, isRim ? pal.snoutRim : pal.snoutDisc);
        }
      }
      if (wideSnout) {
        // Extra dorsal cartilaginous plowing rim crest on wide_snout form
        for (let x = -4; x <= 4; x += 1) {
          point(x, 42, 61, pal.snoutRim);
          if (Math.abs(x) <= 3) point(x, 42, 62, pal.snoutRim);
        }
      }
      // Paired round rooting-disc nostrils
      const nostrilX = wideSnout ? 2 : 1;
      for (const s of [-1, 1]) {
        point(s * nostrilX, 37, 62, pal.nostrilDeep);
        point(s * nostrilX, 38, 62, pal.nostrilDeep);
        if (wideSnout) {
          point(s * (nostrilX + 1), 37, 62, pal.nostrilDeep);
        }
      }
    }
  );

  // Sculpt heavy articulated mandible with U-trough floor, tongue, cheek molars, and lower razor tusks
  part(
    'jaw',
    'head',
    hinge,
    [evenLo(-18), evenLo(24), evenLo(36)],
    [18, 44, 62],
    ({ loft, rod, point }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-4.025, 34, 41, 4], [4.025, 34, 41, 4]], mouth.meta.gum);
      const mandible = (z) => {
        const [cy, w, h] = sections(z);
        return [cy - 2, w, h + 2];
      };
      loft(mandible, 44, 60, mouth.lower);
      mouth.dentition({ point }, false);

      // Lingual boar cheek molar/premolar crowns along alveolar margin (x = +-3, outside openRays aperture)
      for (const z of [49, 50, 53, 54, 57, 58]) {
        for (const s of [-1, 1]) {
          point(s * 3, 33, z, pal.gum);
          point(s * 3, 34, z, 0xf6deae);
          point(s * 3, 35, z, 0xf6deae);
          point(s * 3, 36, z, 0xf6deae);
        }
      }

      // Upturned lower razor tusks interlocking ahead of upper tusks (|x| >= 4.5, clear of oral probe)
      for (const s of [-1, 1]) {
        if (young) {
          rod(
            [
              [s * (wideSnout ? 5.8 : 4.8), 33.0, 56, 1.15],
              [s * (wideSnout ? 8.2 : 6.2), 35.6, 56, 0.85],
            ],
            pal.tuskIvory
          );
        } else {
          rod(
            [
              [s * (wideSnout ? 6.0 : 4.8), 32.8, 56, 1.45],
              [s * (wideSnout ? 11.2 : 8.4), wideSnout ? 40.2 : 38.6, 56, 0.9],
            ],
            pal.tuskIvory
          );
        }
      }
    }
  );

  // Hairy forward-angled boar ears + 4 cloven-hoofed ungulate limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * 7, 42, 41];
    const earOuterX = young ? 13.5 : 15;
    const earTipY = young ? 49 : 50;

    part(
      `ear_${side}`,
      'head',
      earPivot,
      [evenLo(s < 0 ? -20 : 2), evenLo(38), evenLo(36)],
      [s < 0 ? -2 : 20, 54, 48],
      ({ rod, point }) => {
        // Thick connected hairy ear base sweeping upward, outward, and slightly forward
        rod(
          [
            [s * 7, 42, 41, 3.0],
            [s * 11, 46.5, 42.5, 2.5],
            [s * earOuterX, earTipY, 44, 1.3],
          ],
          pal.umberHide
        );
        // Pale grizzled inner ear concha fringe
        rod(
          [
            [s * 7.5, 42.5, 42, 2.0],
            [s * 11, 46.5, 43.5, 1.5],
            [s * (earOuterX - 1), earTipY - 1, 44.5, 1.0],
          ],
          pal.innerEar
        );
        // Coarse dark bristle fringe along upper ear helix
        strand(
          {
            set(lx, ly, lz, c) {
              point(lx, ly, lz, c);
            },
          },
          [
            [s * 9, 45, 41],
            [s * 12, 48, 42],
            [s * Math.round(earOuterX), earTipY, 43],
          ],
          pal.bristleBlack
        );
      }
    );

    sculptClovenLimb(part, s, side, true, morph, sections);
    sculptClovenLimb(part, s, side, false, morph, sections);
  }

  return r.complete();
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.2475, y: 0, z: -0.75 }),
  max: Object.freeze({ x: 0.2475, y: 0.87, z: 0.75 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'fauna_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.225, y: 0, z: -0.66 }),
      max: Object.freeze({ x: 0.225, y: 0.795, z: 0.66 }),
    }),
  }),
  Object.freeze({
    id: `col_${ASSET_ID}_sense`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: true,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'fauna_proximity_trigger',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.12, z: 0.12 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.225, z: 0.24 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 110,
  maxVertices: 6000,
  declaredVertices: 5600,
  maxDrawCalls: 3,
  declaredDrawCalls: 2,
  sharedMaterialKeys: Object.freeze([MAT_COAT_KEY, MAT_DETAIL_KEY]),
  instanced: false,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  usesSmoothPrimitives: false,
  geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 36,
  elevationDeg: 22,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze([MAT_COAT_KEY]),
  secondaryMaterialIds: Object.freeze([MAT_DETAIL_KEY]),
  fixedMaterialIds: Object.freeze([MAT_DETAIL_KEY]),
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  shoulderHeightMeters: 0.87,
  bodyLengthMeters: 1.32,
  totalLengthMeters: 1.5,
  sockets: SOCKETS,
  colliders: COLLIDERS,
  plainNamingVerified: true,
  animateStates: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'wild_boar',
    'boar',
    'bramble_boar',
    'quadruped',
    'forest_edge',
    'creature_family',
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
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,

  createInstance() {
    return new NaturalFaunaSizeTierArchetypeBase({
      id: ASSET_ID,
      name: ASSET_NAME_ZH,
      nameEn: ASSET_NAME_EN,
      lore: ASSET_LORE_ZH,
      icon: ICON_RECIPE.recipeId,
      tags: [...this.tags],
      sizeTier: 'medium_herd_predator',
      bodySizeM: 1.32,
      rigCategory: 'quadruped',
      voxelSize: VOXEL_SIZE_METERS,
      habitatMedium: 'terrestrial',
      dietType: 'omnivore',
      boidsSpec: {
        minGroupSize: 3,
        maxGroupSize: 8,
        cruiseSpeedMps: 2.3,
        fleeBurstSpeedMps: 6.8,
      },
      alertAndEscapeSpec: {
        alertRadiusM: 14.0,
        fleeTriggerRadiusM: 7.5,
        safeResumeDistanceM: 22.0,
      },
      buildRigFn(_materials, _voxelSize, variantSeed = 0) {
        const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
        return buildBrambleWildBoarVisual({ look: variant.look });
      },
    });
  },

  buildVisual(ctx = {}) {

    return _w7bAttachContracts(buildBrambleWildBoarVisual(ctx));

  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
