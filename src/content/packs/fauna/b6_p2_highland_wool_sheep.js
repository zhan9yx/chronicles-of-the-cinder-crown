/**
 * @file src/content/packs/fauna/b6_p2_highland_wool_sheep.js
 * S5_PHASE2 | Wave P2F07 | Seat neon04
 *
 * Asset: `c2_fauna_highland_wool_sheep`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 高地长毛绵羊 / Highland Wool Sheep
 *
 * V3.2 Highland Ungulate Craft & Rig Highlights:
 * - Multi-layered plump cream-white and oat-ivory wool fleece lofted continuously via
 *   `axialProfile` + `loft` + `loftSocketPlug` across `pelvis -> torso -> neck_0 -> head`
 *   and fluffy short wool `tail_0`, with warm highland heather-earth belly/rump shading.
 * - Iconic charcoal-black highland face with sculpted grazing muzzle (`oralSculpt`,
 *   `oral: mouth.meta`), independent `jaw` hinge, spiraled ridged highland horns
 *   (`horn_L`, `horn_R`), and softly drooping ears (`ear_L`, `ear_R`).
 * - Sturdy black-legged ungulate limbs (`leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR}`)
 *   with cloven black hooves resting flush at y = 0 on both LOD0 and LOD1, paired with
 *   `motionFit` (`preset: 'ungulate'`, FL/FR/BL/BR contacts + `muzzle` grazing anchor)
 *   and `JointConstraints` limits.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_highland_wool_sheep';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE_M = 0.015;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Highland cream-oat wool, charcoal-black face/legs, ridged amber-keratin horns palette (never 0)
const PAL = Object.freeze({
  // Plump layered highland wool fleece
  woolBright: 0xf4efe2,
  woolCream: 0xe8dfc8,
  woolOat: 0xd8ccb0,
  woolShadow: 0xc2b497,
  woolHeather: 0x9c8e78,
  woolBellySoil: 0x7d6f5d,
  underCore: 0xb8aa8e,
  // Signature charcoal-black / slate highland face, ears & legs
  faceBlack: 0x222226,
  faceSlate: 0x313238,
  faceHighlight: 0x44464e,
  nosePad: 0x18181b,
  // Spiraled ridged keratin highland horns
  hornDark: 0x5c4a36,
  hornMid: 0x876f50,
  hornRidge: 0xb09670,
  hornTip: 0x3f3326,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x843b49,
  gum: 0xad5865,
  tongue: 0xcf7280,
  // Amber sheep eyes & cloven black hooves
  eyeRim: 0x1a1a1e,
  eyeAmber: 0xd8a838,
  hoofBlack: 0x1b1a1d,
  hoofEdge: 0x323036,
});

function shadeWoolFleece(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Warm highland soil & heather-grey gradient along underside and rear rump
  if (v < -0.45) {
    return n > 0.45 ? PAL.woolHeather : PAL.woolBellySoil;
  }
  if (z <= -22 && v < 0.1) {
    return n > 0.5 ? PAL.woolShadow : PAL.woolHeather;
  }
  // Layered tuft shading across back & flanks
  const tuft = Math.sin(x * 0.55) * Math.cos(z * 0.45) + (n - 0.5) * 0.6;
  if (tuft > 0.48) return PAL.woolBright;
  if (tuft > 0.05) return PAL.woolCream;
  if (tuft > -0.38) return PAL.woolOat;
  return PAL.woolShadow;
}

function shadeBlackFace(x, y, z) {
  const n = hash3(x, y, z);
  if (n > 0.78) return PAL.faceHighlight;
  if (n > 0.35) return PAL.faceSlate;
  return PAL.faceBlack;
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
      min: Object.freeze([-0.105, 0, 0.105]),
      max: Object.freeze([-0.075, 0.09, 0.165]),
    }),
    center: Object.freeze([-0.09, 0.0375, 0.135]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: 0xc89b3c,
    eyelidHex: 0x7c7062,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.09, 0, 0.105]),
      max: Object.freeze([0.12, 0.09, 0.165]),
    }),
    center: Object.freeze([0.105, 0.0375, 0.135]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: 0xc89b3c,
    eyelidHex: 0x7c7062,
    nocturnal: false,
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const SHEEP_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.78,
  sway: 0.044,
  lateral: 0.032,
  counter: 0.042,
  tailLag: 0.45,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0.012,
  curiosity: 0.3,
  windup: 0.32,
  strike: 0.14,
  recovery: 0.38,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
});

// Valid CreatureActions.js keys (attack_charge covers headbutt lunge; special maps to graze)
export const SHEEP_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const SHEEP_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.72], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.35, 0.62], ry: [-0.5, 0.5], rz: [-0.22, 0.22] }),
  horn_L: jointLimits('horn_L', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  horn_R: jointLimits('horn_R', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
});

// Continuous plump highland sheep axial profile [z, centreY, rx, ry] from short tail (-38) to muzzle (+48)
const SHEEP_SECTIONS = axialProfile([
  [-38, 37.0, 4.2, 4.2],
  [-30, 38.0, 11.4, 11.2],
  [-20, 38.5, 16.2, 14.4],
  [-4, 39.2, 17.8, 15.2],
  [12, 40.0, 16.8, 14.6],
  [22, 42.5, 11.6, 11.2],
  [30, 45.2, 8.8, 8.8],
  [38, 44.0, 8.2, 8.2],
  [44, 42.8, 7.2, 7.2],
  [50, 41.8, 5.0, 5.2],
]);

// Ungulate motionFit with exact FL/FR/BL/BR black-hoof contacts at y = 0 + grazing muzzle anchor
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const SHEEP_MOTION_FIT = Object.freeze({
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
      at: Object.freeze([0, -0.04, 0.27]),
      ...FIT_FRAME,
    }),
  ]),
});
export const MOTION_FIT = SHEEP_MOTION_FIT;
export const motionFit = SHEEP_MOTION_FIT;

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
  const jawHinge = [0, 41, 31];
  const mouth = oralSculpt(SHEEP_SECTIONS, {
    hinge: jawHinge,
    lip: () => 42,
    tip: 49,
    baleen: false,
    skin: (x, y, z) => (z <= 34 && y >= 47 ? shadeWoolFleece(x, y, z, 0.6) : shadeBlackFace(x, y, z)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: SHEEP_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? SHEEP_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? SHEEP_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SHEEP_AVAILABLE_ACTIONS,
  });

  const { part, eyeBox } = createEyeSculptor(rigHandle);

  // 1. AXIAL WOOL FLEECE CHAIN: pelvis -> torso -> neck_0 + fluffy wool tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -30, to: -6, pivot: -18, bend: 0.36 },
    { name: 'torso', parent: 'pelvis', from: -6, to: 18, pivot: -6, bend: 0.32 },
    { name: 'neck_0', parent: 'torso', from: 18, to: 29, pivot: 18, bend: 0.46 },
    { name: 'tail_0', parent: 'pelvis', from: -38, to: -30, pivot: -30, bend: 0.48 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(SHEEP_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = SHEEP_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-22), evenLo(20), zLo],
      [22, 60, zHi],
      ({ point, loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = SHEEP_SECTIONS(pivot);
          const hubR = Math.max(2.6, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-38, Math.min(50, pivot + dir * 4));
          const [pCy] = SHEEP_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(SHEEP_SECTIONS, from, to, (x, y, z, v) => shadeWoolFleece(x, y, z, v));

        // Plump layered highland wool fleece puffs across torso, rump & neck ruff
        if (name === 'torso') {
          const puffs = [
            [0, 54, 6, 7.2, 4.0, 7.5],
            [-13, 44, 4, 5.8, 6.2, 7.0],
            [13, 44, 4, 5.8, 6.2, 7.0],
            [-12, 43, -4, 5.4, 5.8, 6.0],
            [12, 43, -4, 5.4, 5.8, 6.0],
            [0, 53, -3, 7.0, 3.8, 6.5],
          ];
          for (const [px, py, pz, rx, ry, rz] of puffs) {
            fillEllipsoid(point, px, py, pz, rx, ry, rz, (x, y, z) =>
              shadeWoolFleece(x, y, z, (y - 39) / 15)
            );
          }
        } else if (name === 'pelvis') {
          for (const [px, py, pz, rx, ry, rz] of [
            [0, 52, -16, 6.8, 3.8, 6.8],
            [-12, 42, -16, 5.4, 5.6, 6.4],
            [12, 42, -16, 5.4, 5.6, 6.4],
          ]) {
            fillEllipsoid(point, px, py, pz, rx, ry, rz, (x, y, z) =>
              shadeWoolFleece(x, y, z, (y - 38) / 14)
            );
          }
        } else if (name === 'neck_0') {
          // Thick wool collar ruff framing the charcoal-black head
          fillEllipsoid(point, 0, 44, 23, 12.2, 10.6, 5.2, (x, y, z) =>
            shadeWoolFleece(x, y, z, (y - 42) / 11)
          );
        } else if (isTail) {
          // Fluffy drooping wool bobtail
          fillEllipsoid(point, 0, 35, -35, 4.4, 4.6, 4.2, (x, y, z) =>
            shadeWoolFleece(x, y, z, -0.1)
          );
        }
      }
    );
  }

  // 2. HEAD: Charcoal-black highland face + cream wool crown tuft + vaulted grazing oral cavity (`oralSculpt.upper`)
  const headPlug = loftSocketPlug(SHEEP_SECTIONS, 29, -1, 0.44, 2);
  part(
    'head',
    'neck_0',
    [0, 45, 29],
    [evenLo(-12), evenLo(33), evenLo(Math.min(25, headPlug.from))],
    [12, 58, 52],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.underCore);
      // Solid cranial throat housing behind jaw hinge so oral audit has 0 exposed cells
      fillEllipsoid(point, 0, 41, 30, 8.4, 6.4, 5.8, PAL.throat);

      loft(SHEEP_SECTIONS, 29, 50, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 49) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        // Cream wool topknot between the horns; charcoal-black highland face forward
        if (z <= 35 && y >= 47) return shadeWoolFleece(x, y, z, 0.6);
        return shadeBlackFace(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Soft wool forelock tuft crowning the brow
      fillEllipsoid(point, 0, 52, 32, 4.8, 3.2, 4.2, (x, y, z) =>
        shadeWoolFleece(x, y, z, 0.7)
      );

      // Black muzzle nose leather & twin horizontal amber highland sheep eyes
      fillEllipsoid(point, 0, 42.5, 50.0, 2.8, 2.0, 1.4, PAL.nosePad);
      for (const s of [-1, 1]) {
        eyeBox(s * 6, 49, 36, s * 7, 50, 39, PAL.eyeRim, 'eyelid_skin');
        eyeBox(s * 6, 45, 36, s * 7, 45, 39, PAL.eyeRim, 'eyelid_skin');
        eyeBox(s * 6, 46, 37, s * 7, 48, 38, (x, y, z) => (
          y === 47 && Math.abs(x) === 7 ? PAL.eyeAmber : PAL.eyeRim
        ), 'eye_cornea');
      }
    }
  );

  // 3. JAW: Independent hinged grazing mandible (`oralSculpt.lower` + lower teeth + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(33), evenLo(27)],
    [10, 46, 51],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-2.682, 41, 31, 3], [2.682, 41, 31, 3]], mouth.meta.gum);
      loft(SHEEP_SECTIONS, jawHinge[2], 49, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. HORN_L / HORN_R: Spiraled ridged highland ram horns sweeping outward, back, down & forward
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -22 : 3;
    const hiX = s < 0 ? -3 : 22;
    part(
      `horn_${side}`,
      'head',
      [s * 5, 51, 32],
      [evenLo(loX), evenLo(38), evenLo(20)],
      [hiX, 58, 42],
      ({ rod }) => {
        rod(
          [
            [s * 5, 51, 32, 2.8],
            [s * 11, 53, 29, 2.5],
            [s * 16, 49, 25, 2.2],
            [s * 17, 43, 28, 1.8],
            [s * 15, 42, 34, 1.4],
            [s * 18, 45, 38, 0.9],
          ],
          (x, y, z) => {
            if (z >= 36) return PAL.hornTip;
            // Annular horn growth ridges along the spiral
            return ((Math.abs(x) + y + z) & 2) === 0 ? PAL.hornRidge : (y > 47 ? PAL.hornMid : PAL.hornDark);
          }
        );
      }
    );
  }

  // 5. EAR_L / EAR_R: Softly drooping charcoal-black highland sheep ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 7;
    part(
      `ear_${side}`,
      'head',
      [ex, 48, 31],
      [evenLo(Math.min(ex, ex + s * 7) - 3), evenLo(41), evenLo(27)],
      [Math.max(ex, ex + s * 7) + 3, 51, 35],
      ({ rod }) => {
        rod(
          [
            [ex, 48, 31, 1.7],
            [ex + s * 4, 46, 31, 1.6],
            [ex + s * 7, 44, 32, 1.1],
          ],
          shadeBlackFace
        );
      }
    );
  }

  // 6. FOUR STURDY BLACK-LEGGED UNGULATE LIMBS: leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR}
  // Wool-cuffed upper legs transitioning into slender sturdy charcoal-black shins & cloven black hooves at y = 0.
  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', hipZ: 12, kneeZ: 12, hoofZ: 13 },
    { id: 'FR', s: 1, parent: 'torso', hipZ: 12, kneeZ: 12, hoofZ: 13 },
    { id: 'BL', s: -1, parent: 'pelvis', hipZ: -20, kneeZ: -22, hoofZ: -20 },
    { id: 'BR', s: 1, parent: 'pelvis', hipZ: -20, kneeZ: -22, hoofZ: -20 },
  ];

  for (const { id, s, parent, hipZ, kneeZ, hoofZ } of limbs) {
    const hipX = s * 9;
    const kneeX = s * 9;

    part(
      `leg_${id}_upper`,
      parent,
      [hipX, 32, hipZ],
      [evenLo(hipX - 6), evenLo(16), evenLo(Math.min(hipZ, kneeZ) - 6)],
      [hipX + 6, 38, Math.max(hipZ, kneeZ) + 6],
      ({ point, rod }) => {
        rod(
          [
            [hipX, 34, hipZ, 4.6],
            [kneeX, 26, Math.round((hipZ + kneeZ) * 0.5), 3.6],
            [kneeX, 19, kneeZ, 2.9],
          ],
          (x, y, z) => (y >= 24 ? shadeWoolFleece(x, y, z, -0.25) : shadeBlackFace(x, y, z))
        );
        fillEllipsoid(point, kneeX, 19, kneeZ, 3.0, 2.6, 3.0, shadeBlackFace);
      }
    );

    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [kneeX, 19, kneeZ],
      [evenLo(kneeX - 5), evenLo(6), evenLo(Math.min(kneeZ, hoofZ) - 5)],
      [kneeX + 5, 22, Math.max(kneeZ, hoofZ) + 5],
      ({ point, rod }) => {
        rod(
          [
            [kneeX, 19, kneeZ, 2.9],
            [kneeX, 13, Math.round((kneeZ + hoofZ) * 0.5), 2.5],
            [kneeX, 8, hoofZ, 2.5],
          ],
          shadeBlackFace
        );
        fillEllipsoid(point, kneeX, 8, hoofZ, 2.6, 2.2, 2.6, shadeBlackFace);
      }
    );

    // Cloven black highland sheep hoof resting flush at y = 0..2 (survives LOD1 step=2 at y = 0)
    part(
      `hoof_${id}`,
      `leg_${id}_lower`,
      [kneeX, 8, hoofZ],
      [evenLo(kneeX - 5), 0, evenLo(hoofZ - 5)],
      [kneeX + 5, 10, hoofZ + 6],
      ({ point, rod }) => {
        rod(
          [
            [kneeX, 8, hoofZ, 2.5],
            [kneeX, 4, hoofZ + 0.5, 2.6],
            [kneeX, 2, hoofZ + 1, 2.7],
          ],
          (x, y) => (y <= 3 ? PAL.hoofEdge : shadeBlackFace(x, y, hoofZ))
        );
        for (let z = hoofZ - 2; z <= hoofZ + 3; z++) {
          for (let x = kneeX - 2; x <= kneeX + 2; x++) {
            if (x === kneeX && z === hoofZ + 3) continue;
            point(x, 0, z, PAL.hoofBlack);
            point(x, 1, z, PAL.hoofBlack);
            point(x, 2, z, PAL.hoofEdge);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '高地长毛绵羊',
    nameEn: 'Highland Wool Sheep',
    lore: '栖息于高地风坡与石楠牧场的健壮黑面长毛绵羊，身披多层奶油燕麦色厚绒，头生螺旋棱纹高地弯角，性情温顺却善以头角顶撞驱敌。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'sheep', 'highland', 'ungulate', 'grazer'],
    sizeTier: 'medium_fauna',
    bodySizeM: 1.32,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: SHEEP_MOTION_PROFILE,
        availableActions: SHEEP_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.015,
  speciesRigTarget: 'quadruped_lateral_head',
  speciesClade: 'horse_cattle_swine',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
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
      lipHex: '#5c3c34',
      backingHex: '#241414',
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

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '高地长毛绵羊',
  nameEn: 'Highland Wool Sheep',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'medium_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['fauna', 'wildlife', 'sheep', 'highland', 'ungulate', 'grazer']),
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  motionProfile: SHEEP_MOTION_PROFILE,
  availableActions: SHEEP_AVAILABLE_ACTIONS,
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
