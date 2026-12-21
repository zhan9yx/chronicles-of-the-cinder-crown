/**
 * @file src/content/packs/fauna/b6_p2_bramble_wild_boar.js
 * S5_PHASE2 | Wave P2F06 | Seat neon04
 *
 * Asset: `c2_fauna_bramble_wild_boar`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 荆棘荒野猪 / Bramble Wild Boar
 *
 * V3.2 Continuous-Dorsal & Rooting-Boar Craft Highlights:
 * - Seamless continuous axial loft (`axialProfile` + `loft` + `loftSocketPlug`) from
 *   pelvis -> ribcage -> hunched bramble-bristle shoulder crest -> thick short neck ->
 *   wedge-shaped rooting snout, with zero sausage-pinches and zero neck gaps.
 * - Vaulted oral cavity, curved ivory tusks & independent `jaw` hinge sculpted via
 *   `oralSculpt` (`oral: mouth.meta`), plus independent `ear_L`/`ear_R` and tufted `tail_0`.
 * - Four grounded ungulate limbs (`leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR}`)
 *   with cloven dark-keratin hooves flush at y = 0 on both LOD0 and LOD1, paired with
 *   `motionFit` (`preset: 'ungulate'`, FL/FR/BL/BR contacts + `muzzle` rooting anchor).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_bramble_wild_boar';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE_M = 0.016;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Mud-caked wild boar bristle, forest bramble, rooting snout & ivory tusk palette (never 0)
const PAL = Object.freeze({
  // Coarse charcoal-russet wild boar bristle coat
  coatDark: 0x2d221c,
  coatMid: 0x463529,
  coatRusset: 0x614734,
  coatBelly: 0x705844,
  mudCrust: 0x574838,
  maneBlack: 0x1e1815,
  underCore: 0x2b2019,
  // Snagged forest bramble twigs & dry thicket leaves on dorsal crest
  brambleVine: 0x3b4d2b,
  brambleThorn: 0x5a4028,
  brambleLeaf: 0x4f7533,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x7b333f,
  gum: 0xa44a55,
  tongue: 0xc96672,
  // Rooting snout disc, eyes, curved tusks & cloven hooves
  snoutDisc: 0x6e4a47,
  nostrilDark: 0x291a1a,
  eyeRim: 0x211814,
  eyeAmber: 0xc98228,
  tuskBase: 0xdccfa8,
  tuskTip: 0xf7f1dc,
  hoofDark: 0x241f1e,
  hoofEdge: 0x3c3430,
});

function shadeBoarCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Dark stiff bristle mane along dorsal ridge
  if (v > 0.64 && Math.abs(x) <= 3 && z >= -20 && z <= 30) {
    return n > 0.72 ? PAL.coatDark : PAL.maneBlack;
  }
  // Dried forest mud crusting along lower flanks & belly
  if (v < -0.42 && y <= 26) {
    return n > 0.45 ? PAL.mudCrust : PAL.coatBelly;
  }
  if (n > 0.72) return PAL.coatRusset;
  if (n > 0.28) return PAL.coatMid;
  return PAL.coatDark;
}

function shadeLegCoat(x, y, z) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (y <= 14 && n > 0.48) return PAL.mudCrust;
  if (n > 0.65) return PAL.coatRusset;
  if (n > 0.28) return PAL.coatMid;
  return PAL.coatDark;
}

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'eye_L' || name === 'eye_R') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) {
        eyeG.clear(lx, ly, lz);
        eyeG.set(lx, ly, lz, 0x161414, 1);
        eyeG.set(lx, ly, lz, c, mat);
      }
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  return { part, eyeSet, eyeBox };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: 'warm_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.128, 0.016, 0.112]),
      max: Object.freeze([-0.096, 0.112, 0.176]),
    }),
    center: Object.freeze([-0.112, 0.056, 0.144]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.016,
    pupilShape: 'HorizontalRect',
    irisHex: 0x6b3e1e,
    eyelidHex: 0x3b2c22,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.112, 0.016, 0.112]),
      max: Object.freeze([0.144, 0.112, 0.176]),
    }),
    center: Object.freeze([0.128, 0.056, 0.144]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.016,
    pupilShape: 'HorizontalRect',
    irisHex: 0x6b3e1e,
    eyelidHex: 0x3b2c22,
    nocturnal: false,
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.016,
  speciesRigTarget: 'swine_boar',
  speciesClade: 'horse_cattle_swine',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 3,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#211814',
      eyelidHex: '#7a6654',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#463529',
      backingHex: '#351d29',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.12,
      eyeGlowHex: '#e8b24c',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const BOAR_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.92,
  sway: 0.042,
  lateral: 0.036,
  counter: 0.046,
  tailLag: 0.55,
  crestLag: 0.22,
  breathHz: 0.48,
  breath: 0.012,
  curiosity: 0.24,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.38,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'tusk_gore',
  emergentActions: Object.freeze(['snout_root_soil', 'dust_bathe', 'hoof_paw_ground', 'doze', 'sleep', 'flee_panic']),
});

export const BOAR_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_bite',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

// Smooth continuous boar profile [z, centreY, rx, ry] from tail (-44) to rooting snout (+50)
// Hunched shoulder hump at z = 10..16, thick short neck at z = 22..28, sloped wedge snout to z = 50
const BOAR_SECTIONS = axialProfile([
  [-44, 30.0, 2.2, 2.2],
  [-36, 31.0, 7.6, 7.4],
  [-28, 32.0, 12.6, 11.4],
  [-14, 32.8, 14.6, 13.0],
  [0, 34.2, 15.6, 14.0],
  [12, 35.8, 16.0, 14.6],
  [22, 34.6, 13.8, 12.8],
  [30, 33.2, 11.2, 10.6],
  [38, 31.8, 8.6, 8.2],
  [46, 30.6, 6.2, 5.8],
  [50, 30.2, 4.6, 4.4],
]);

// Ungulate motionFit with exact FL/FR/BL/BR cloven hoof contacts at y = 0 + muzzle rooting anchor
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const BOAR_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.05, 0.36]),
      ...FIT_FRAME,
    }),
  ]),
});
export const MOTION_FIT = BOAR_MOTION_FIT;
export const motionFit = BOAR_MOTION_FIT;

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

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 30, 31];
  const mouth = oralSculpt(BOAR_SECTIONS, {
    hinge: jawHinge,
    lip: () => 31,
    tip: 48,
    baleen: false,
    skin: (x, y, z, v) => shadeBoarCoat(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionFit: ctx.motionFit ?? BOAR_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? BOAR_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? BOAR_AVAILABLE_ACTIONS,
  });

  const { part, eyeBox } = createEyeSculptor(rigHandle);

  // 1. AXIAL SPINE CHAIN: pelvis -> torso -> neck_0 + tail_0 (continuous loft + socket plugs)
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -34, to: -6, pivot: -18, bend: 0.38 },
    { name: 'torso', parent: 'pelvis', from: -6, to: 18, pivot: -6, bend: 0.34 },
    { name: 'neck_0', parent: 'torso', from: 18, to: 28, pivot: 18, bend: 0.44 },
    { name: 'tail_0', parent: 'pelvis', from: -44, to: -34, pivot: -34, bend: 0.5 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(BOAR_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = BOAR_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-20), evenLo(14), zLo],
      [20, 58, zHi],
      ({ point, loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = BOAR_SECTIONS(pivot);
          const hubR = Math.max(2.4, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-44, Math.min(50, pivot + dir * 4));
          const [pCy] = BOAR_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(BOAR_SECTIONS, from, to, (x, y, z, v) => shadeBoarCoat(x, y, z, v));

        // Hunched stiff dorsal bristle crest + snagged forest bramble thorns on torso & neck
        if (name === 'torso' || name === 'neck_0') {
          for (let z = from; z <= to; z += 2) {
            const [cy, , ry] = BOAR_SECTIONS(z);
            const crestY = Math.round(cy + ry);
            const bristleH = name === 'torso' && z >= 4 ? 6 : 4;
            for (let dy = 0; dy < bristleH; dy++) {
              point(0, crestY + dy, z, dy >= bristleH - 2 ? PAL.coatRusset : PAL.maneBlack);
              if (dy < bristleH - 2) {
                point(-1, crestY + dy, z, PAL.maneBlack);
                point(1, crestY + dy, z, PAL.maneBlack);
              }
            }
          }
          // Tangled forest bramble vines & leaves caught on the boar's shoulder hump
          if (name === 'torso') {
            rod(
              [
                [-8, 45, 6, 1.3],
                [0, 51, 10, 1.4],
                [9, 46, 14, 1.2],
              ],
              (x, y, z) => ((x + z) % 3 === 0 ? PAL.brambleLeaf : PAL.brambleVine)
            );
            for (const [bx, by, bz] of [[-5, 49, 8], [4, 50, 12], [-2, 52, 11]]) {
              point(bx, by, bz, PAL.brambleLeaf);
              point(bx, by + 1, bz, PAL.brambleThorn);
            }
          }
        }
        // Terminal bristle tuft at tail tip
        if (isTail) {
          fillEllipsoid(point, 0, 29, -43, 2.4, 2.6, 2.4, PAL.maneBlack);
        }
      }
    );
  }

  // 2. HEAD: Sloped wedge-shaped wild boar skull with vaulted oral cavity (`oralSculpt.upper`), snout disc & eyes
  const headPlug = loftSocketPlug(BOAR_SECTIONS, 28, -1, 0.44, 2);
  part(
    'head',
    'neck_0',
    [0, 33, 28],
    [evenLo(-14), evenLo(20), evenLo(Math.min(24, headPlug.from))],
    [14, 48, 52],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.underCore);
      // Solid cranial base behind jaw hinge so oral audit has 0 exposed cells
      fillEllipsoid(point, 0, 30, 29, 8.2, 6.2, 5.2, PAL.throat);

      loft(BOAR_SECTIONS, 28, 50, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 48) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeBoarCoat(x, y, z, v);
      });

      mouth.dentition({ point }, true);

      // Broad flat rooting snout disc at z = 49..50 with twin dark nostrils
      fillEllipsoid(point, 0, 30.6, 49.6, 4.2, 3.6, 1.4, PAL.snoutDisc);
      point(-2, 31, 51, PAL.nostrilDark);
      point(2, 31, 51, PAL.nostrilDark);

      // Fierce deep-set amber boar eyes (`eye_cornea`) under bristled orbital brow (`eyelid_skin`)
      for (const s of [-1, 1]) {
        eyeBox(s * 7, 38, 35, s * 8, 39, 38, PAL.eyeRim, 'eyelid_skin');
        eyeBox(s * 7, 34, 35, s * 8, 34, 38, PAL.eyeRim, 'eyelid_skin');
        eyeBox(s * 7, 35, 36, s * 8, 37, 37, (x, y, z) => (
          y === 36 && Math.abs(x) === 8 && z === 37 ? PAL.eyeAmber : PAL.eyeRim
        ), 'eye_cornea');
      }
    }
  );

  // 3. JAW: Independent hinged boar mandible (`oralSculpt.lower` + signature upward-curving ivory tusks!)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-12), evenLo(20), evenLo(28)],
    [12, 40, 50],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-4.912, 30, 31, 4], [4.912, 30, 31, 4]], mouth.meta.gum);
      loft(BOAR_SECTIONS, jawHinge[2], 48, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);

      // Iconic curved ivory lower boar tusks sweeping outward and upward from the cheeks
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 6, 28, 41, 1.6],
            [s * 9, 31, 43, 1.4],
            [s * 10, 36, 44, 0.9],
          ],
          (x, y) => (y >= 33 ? PAL.tuskTip : PAL.tuskBase)
        );
      }
    }
  );

  // 4. EAR_L / EAR_R: Independent tufted forward-canting wild boar ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 8;
    part(
      `ear_${side}`,
      'head',
      [ex, 41, 31],
      [evenLo(ex - 5), evenLo(38), evenLo(27)],
      [ex + 5, 49, 36],
      ({ point, rod }) => {
        rod(
          [
            [ex, 41, 31, 2.2],
            [ex + s * 2, 45, 32, 1.9],
            [ex + s * 3, 47, 33, 1.1],
          ],
          (x, y) => (y >= 46 ? PAL.maneBlack : shadeBoarCoat(x, y, 32, 0.2))
        );
      }
    );
  }

  // 5. FOUR GROUNDED UNGULATE LIMBS: leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR}
  // Sturdy overlapping legs and cloven hooves flush at y = 0 on both LOD0 and LOD1.
  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', hipZ: 12, kneeZ: 12, hoofZ: 13 },
    { id: 'FR', s: 1, parent: 'torso', hipZ: 12, kneeZ: 12, hoofZ: 13 },
    { id: 'BL', s: -1, parent: 'pelvis', hipZ: -22, kneeZ: -24, hoofZ: -22 },
    { id: 'BR', s: 1, parent: 'pelvis', hipZ: -22, kneeZ: -24, hoofZ: -22 },
  ];

  for (const { id, s, parent, hipZ, kneeZ, hoofZ } of limbs) {
    const hipX = s * 10;
    const kneeX = s * 10;

    part(
      `leg_${id}_upper`,
      parent,
      [hipX, 28, hipZ],
      [evenLo(hipX - 7), evenLo(14), evenLo(Math.min(hipZ, kneeZ) - 7)],
      [hipX + 7, 36, Math.max(hipZ, kneeZ) + 7],
      ({ point, rod }) => {
        rod(
          [
            [hipX, 30, hipZ, 5.4],
            [kneeX, 23, Math.round((hipZ + kneeZ) * 0.5), 4.4],
            [kneeX, 17, kneeZ, 3.8],
          ],
          shadeLegCoat
        );
        fillEllipsoid(point, kneeX, 17, kneeZ, 3.8, 3.2, 3.8, shadeLegCoat);
      }
    );

    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [kneeX, 17, kneeZ],
      [evenLo(kneeX - 6), evenLo(5), evenLo(Math.min(kneeZ, hoofZ) - 6)],
      [kneeX + 6, 21, Math.max(kneeZ, hoofZ) + 6],
      ({ point, rod }) => {
        rod(
          [
            [kneeX, 18, kneeZ, 3.8],
            [kneeX, 13, Math.round((kneeZ + hoofZ) * 0.5), 3.3],
            [kneeX, 8, hoofZ, 3.2],
          ],
          shadeLegCoat
        );
        fillEllipsoid(point, kneeX, 8, hoofZ, 3.2, 2.6, 3.2, shadeLegCoat);
      }
    );

    // Cloven wild boar hoof resting flush at y = 0..2 (survives LOD1 step=2 at y = 0)
    part(
      `hoof_${id}`,
      `leg_${id}_lower`,
      [kneeX, 8, hoofZ],
      [evenLo(kneeX - 6), 0, evenLo(hoofZ - 6)],
      [kneeX + 6, 11, hoofZ + 7],
      ({ point, rod }) => {
        rod(
          [
            [kneeX, 9, hoofZ, 3.2],
            [kneeX, 5, hoofZ + 0.5, 3.2],
            [kneeX, 2, hoofZ + 1, 3.4],
          ],
          (x, y) => (y <= 4 ? PAL.hoofEdge : shadeLegCoat(x, y, hoofZ))
        );
        // Flat grounded cloven hoof sole at y = 0..2
        for (let z = hoofZ - 2; z <= hoofZ + 4; z++) {
          for (let x = kneeX - 3; x <= kneeX + 3; x++) {
            // Subtle central cleft at very front tip
            if (x === kneeX && z === hoofZ + 4) continue;
            point(x, 0, z, PAL.hoofDark);
            point(x, 1, z, PAL.hoofDark);
            point(x, 2, z, PAL.hoofEdge);
          }
        }
        // Rear dewclaws at y = 4..5
        point(kneeX - 2, 4, hoofZ - 2, PAL.hoofDark);
        point(kneeX + 2, 4, hoofZ - 2, PAL.hoofDark);
      }
    );
  }

  const handle = rigHandle.complete();
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '荆棘荒野猪',
    nameEn: 'Bramble Wild Boar',
    lore: '活跃在荆棘林缘与低地荒坡的粗毛野猪，肩峰拱起且常缠挂棘藤枯叶，平日低头拱土寻根，受惊或护崽时会压低獠牙猛然冲撞。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'boar', 'ungulate', 'forager'],
    sizeTier: 'medium_fauna',
    bodySizeM: 1.54,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: BOAR_MOTION_PROFILE,
        availableActions: BOAR_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '荆棘荒野猪',
  nameEn: 'Bramble Wild Boar',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'medium_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['fauna', 'wildlife', 'boar', 'ungulate', 'forager']),
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile: BOAR_MOTION_PROFILE,
  availableActions: BOAR_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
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
