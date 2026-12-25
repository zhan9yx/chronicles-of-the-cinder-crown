/**
 * @file src/content/packs/fauna/b6_p2_frost_woolly_mammoth.js
 * Wave-10A W10A-05 | Local Batch L2-Creatures #3 Deep Polish
 * Asset: `c2_fauna_frost_woolly_mammoth` (霜毛猛犸象 / Frost Woolly Mammoth)
 * Colossal shaggy mammoth at 0.028m/v: towering domed wool cranium flowing
 * through a defined nuchal saddle into a muscular frost-dusted shoulder hump,
 * sculpted curved ivory tusks (`ashlar`), articulated 2-segment prehensile
 * trunk (`trunk_0`, `trunk_1`), cupped shaggy ears, layered flowing winter
 * wool locks, heavy elephantine pillar feet with broad cushioned pads (`hide`)
 * and sculpted broad keratin toenails (`ashlar`) flush on y=0..1, LOD1-symmetric
 * Option B amber eyes, zero `matte_voxel`, and zero-pop C1-smooth motion logic.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  woolLockField,
  valueNoise3D,
  createAnatomicalSculptor,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec, validateExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_frost_woolly_mammoth';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VS = 0.028;

const MAM = Object.freeze({
  coatUnder: 0x352319,
  coatDeep: 0x472f21,
  coatMid: 0x5f3f2c,
  coatWarm: 0x765139,
  coatTaupe: 0x8e6f56,
  frostEdge: 0xb0a499,
  frostMid: 0xcbc6bf,
  frostSnow: 0xe2e4e8,
  hideDark: 0x2c2420,
  hideMid: 0x3f352f,
  hideRidge: 0x4e423a,
  hidePad: 0x231c19,
  nailBase: 0x6a5e52,
  nailMid: 0x8f8272,
  nailTip: 0xaea08e,
  tuskRoot: 0xb69c75,
  tuskMid: 0xd9cbb0,
  tuskIvory: 0xeee6d3,
  tuskTip: 0xf7f2e6,
  irisDark: 0x6e4318,
  irisBright: 0xd99636,
  pupil: 0x100c0a,
  sclera: 0xe6dfd2,
  catchlight: 0xffffff,
  eyelid: 0x2b1e16,
  earInner: 0x3d2b22,
});

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mixHex(a, b, t) {
  const f = clamp01(t);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * f) << 16) |
    (Math.round(ag + (bg - ag) * f) << 8) |
    Math.round(ab + (bb - ab) * f)
  );
}

function hashM(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

const mamRelief = (x, y, z) => woolLockField(x, y, z, { amp: 1.75, lockSize: 5.8, droop: 0.72, seed: 1607 });

function shadeMammothCoat(x, y, z, vNorm = 0, _uNorm = 0, info = null) {
  const tuft = Number.isFinite(info?.tuftVal)
    ? info.tuftVal
    : valueNoise3D(x * 0.16, y * 0.08, z * 0.16, 1607);
  // Flowing vertical shaggy guard-hair strands (zero random salt-and-pepper speckle)
  const strand = valueNoise3D(x * 0.24, y * 0.055, z * 0.24, 1621);
  const macro = valueNoise3D(x * 0.065, y * 0.05, z * 0.065, 1637);
  const micro = (hashM(x, y, z) - 0.5) * 0.07;

  // Height & belly-skirt shading: deep warm umber skirt underneath, rich chestnut flanks
  const skirtT = clamp01((52 - y) / 18);
  let col = mixHex(MAM.coatDeep, MAM.coatMid, clamp01(0.45 + tuft * 0.32 + strand * 0.26 + micro));
  if (tuft > 0.12) {
    col = mixHex(col, MAM.coatWarm, clamp01((tuft - 0.12) * 0.72 + strand * 0.18));
  }
  if (tuft < -0.15) {
    col = mixHex(col, MAM.coatUnder, clamp01((-tuft - 0.15) * 0.75));
  }
  if (skirtT > 0) {
    col = mixHex(col, MAM.coatUnder, skirtT * 0.62);
  }
  // Subtle weathered ochre highlights along shoulder & upper ribcage
  if (y >= 64 && y <= 92 && z >= -10 && z <= 42) {
    const sh = clamp01(0.35 + macro * 0.45 + tuft * 0.25);
    col = mixHex(col, MAM.coatTaupe, sh * 0.28);
  }
  // Natural tundra snow-frost accumulation on dorsal shoulder hump, cranial dome & upper ridge
  const dorsalMask = clamp01((vNorm - 0.34) / 0.52);
  const heightMask = clamp01((y - 84) / 17);
  const crownFrost = z >= 38 && z <= 58 ? clamp01((y - 90) / 12) : 0;
  const shoulderFrost = z >= -8 && z <= 34 ? clamp01((y - 86) / 14) : 0;
  const frostBase = Math.max(dorsalMask * heightMask, crownFrost * 0.96, shoulderFrost * 0.98);
  const frostNoise = 0.64 + 0.30 * macro + 0.28 * tuft;
  const frostW = clamp01((frostBase * frostNoise - 0.12) * 1.65);
  if (frostW > 0.04) {
    const frostCol = frostW > 0.55
      ? mixHex(MAM.frostMid, MAM.frostSnow, clamp01((frostW - 0.55) / 0.45))
      : mixHex(MAM.frostEdge, MAM.frostMid, clamp01(frostW / 0.55));
    col = mixHex(col, frostCol, clamp01(frostW * 0.95));
  }
  return { color: col, mat: 'fur' };
}

function shadeMammothLimb(x, y, z) {
  const strand = valueNoise3D(x * 0.25, y * 0.06, z * 0.25, 1657);
  const macro = valueNoise3D(x * 0.1, y * 0.08, z * 0.1, 1669);
  const micro = (hashM(x, y, z) - 0.5) * 0.06;
  const lowerDark = clamp01((24 - y) / 16);
  let col = mixHex(MAM.coatDeep, MAM.coatMid, clamp01(0.42 + strand * 0.32 + macro * 0.18 + micro));
  if (y > 42) col = mixHex(col, MAM.coatWarm, clamp01((y - 42) / 20) * 0.35);
  if (lowerDark > 0) col = mixHex(col, MAM.coatUnder, lowerDark * 0.58);
  return { color: col, mat: 'fur' };
}

function shadeTrunkFurry(x, y, z, mat = 'fur') {
  // Transverse skin-fold rings along the hanging trunk with shaggy dorsal hairs
  const ring = Math.sin(y * 1.15 - z * 0.45) * 0.5 + 0.5;
  const strand = valueNoise3D(x * 0.24, y * 0.12, z * 0.2, 1693);
  const micro = (hashM(x, y, z) - 0.5) * 0.06;
  const isDorsal = z > 66 && Math.abs(x) < 5;
  let col = mat === 'hide'
    ? mixHex(MAM.hideDark, MAM.hideRidge, clamp01(0.32 + ring * 0.46 + micro))
    : mixHex(MAM.coatUnder, MAM.coatMid, clamp01(0.38 + ring * 0.28 + strand * 0.24 + micro));
  if (mat === 'fur' && isDorsal && y > 60) {
    col = mixHex(col, MAM.coatWarm, 0.25);
  }
  return { color: col, mat };
}

function shadeIvoryTusk(x, y, z) {
  const t = clamp01((z - 58) / 48);
  const grain = valueNoise3D(x * 0.18, y * 0.18, z * 0.07, 1709) * 0.14;
  const ring = Math.sin(z * 0.65 + y * 0.22) * 0.06;
  let col = t < 0.35
    ? mixHex(MAM.tuskRoot, MAM.tuskMid, clamp01(t / 0.35 + grain))
    : t < 0.78
      ? mixHex(MAM.tuskMid, MAM.tuskIvory, clamp01((t - 0.35) / 0.43 + grain + ring))
      : mixHex(MAM.tuskIvory, MAM.tuskTip, clamp01((t - 0.78) / 0.22 + ring));
  return { color: col, mat: 'ashlar' };
}

function sculptElephantinePillarFoot(point, { cx, cz, front }) {
  // 1. Wrinkled pachyderm ankle cuff (y = 6..10) + broad circular cushioned foot pad (y = 0..6)
  for (let y = 0; y <= 10; y++) {
    const t = y / 10;
    // Broad circular elephantine pillar base flaring smoothly wider than the lower shin
    const flare = y <= 5 ? (1.0 - (y / 5) * 0.13) : (0.87 - ((y - 5) / 5) * 0.08);
    const rx = (front ? 10.6 : 10.2) * flare;
    const rzF = (front ? 10.8 : 10.2) * flare;
    const rzB = (front ? 9.6 : 9.4) * flare;
    const xSpan = Math.ceil(rx + 1);
    const zMin = -Math.ceil(rzB + 1);
    const zMax = Math.ceil(rzF + 1);
    const wrinkle = Math.sin(y * 1.65) * 0.5 + 0.5;

    for (let dz = zMin; dz <= zMax; dz++) {
      const rz = dz >= 0 ? rzF : rzB;
      for (let dx = -xSpan; dx <= xSpan; dx++) {
        const ax = dx / rx;
        const az = dz / rz;
        // Rounded superellipse pillar footprint (p = 2.35 for heavy circular cushion)
        const d = Math.pow(Math.abs(ax), 2.35) + Math.pow(Math.abs(az), 2.35);
        if (d > 1.0) continue;
        const n = (hashM(cx + dx, y, cz + dz) - 0.5) * 0.08;
        let col;
        if (y <= 1) {
          // Grounded 2-voxel-thick cushioned sole flush at y = 0..1
          col = d > 0.78
            ? mixHex(MAM.hideDark, MAM.hideMid, 0.35 + n)
            : mixHex(MAM.hidePad, MAM.hideDark, clamp01(0.4 + n));
        } else if (y <= 5) {
          col = mixHex(MAM.hideDark, MAM.hideRidge, clamp01(0.28 + wrinkle * 0.42 + n));
        } else {
          col = mixHex(MAM.hideDark, MAM.hideMid, clamp01(0.32 + (1 - t) * 0.25 + wrinkle * 0.28 + n));
        }
        point(cx + dx, y, cz + dz, col, 'hide');
      }
    }
  }

  // 2. Broad sculpted curved keratin toenails arrayed around the anterior crescent (ashlar)
  const nailAngles = front ? [-0.88, -0.30, 0.30, 0.88] : [-0.72, 0.0, 0.72];
  const nailRadiusX = front ? 10.2 : 9.8;
  const nailRadiusZ = front ? 10.4 : 9.9;
  for (const ang of nailAngles) {
    const nx = Math.sin(ang) * nailRadiusX;
    const nz = Math.cos(ang) * nailRadiusZ;
    const dirX = Math.sin(ang);
    const dirZ = Math.cos(ang);
    const tanX = Math.cos(ang);
    const tanZ = -Math.sin(ang);

    for (let y = 0; y <= 4; y++) {
      // Sculpted nail narrows gently toward the upper cuticle arch (y = 3..4)
      const halfW = y <= 2 ? 1.85 : y === 3 ? 1.45 : 1.0;
      const outPush = y === 0 ? 1.35 : y === 1 ? 1.2 : y === 2 ? 0.9 : y === 3 ? 0.45 : 0.0;
      for (let w = -2.2; w <= 2.2; w += 0.5) {
        if (Math.abs(w) > halfW) continue;
        for (let d = -0.8; d <= outPush; d += 0.5) {
          const px = Math.round(cx + nx + tanX * w + dirX * d);
          const pz = Math.round(cz + nz + tanZ * w + dirZ * d);
          if (y === 4) {
            // Dark cuticle fold tucking the nail into the hide
            point(px, y, pz, MAM.hidePad, 'hide');
          } else {
            const n = (hashM(px, y, pz) - 0.5) * 0.08;
            const nailCol = y === 0
              ? mixHex(MAM.nailBase, MAM.nailMid, clamp01(0.35 + n))
              : mixHex(MAM.nailMid, MAM.nailTip, clamp01((y / 3) * 0.72 + (d > 0.3 ? 0.2 : 0) + n));
            point(px, y, pz, nailCol, 'ashlar');
          }
        }
      }
    }
  }
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'megafauna_proboscidean', archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium', dignityTier: 'TerritorialGiant',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.2, nightGlow: 0.18,
  moodTint: 'calm_amber', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#201610', eyelidHex: '#2b1e16' },
    mouth: { bone: 'jaw', lipHex: '#3b2c24', backingHex: '#1c1212' },
    overlays: { eyeGlow01: 0.18, eyeGlowHex: '#d99636' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('FrostWoollyMammoth invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 82, 46];
// Exact LOD1 downsample(2) symmetry & color-win parity:
// head lo = [-24, 59, 34] -> even ox (-24), odd oy (59) opposite even EYE_Y (84), even oz (34) same as even EYE_Z (56)
const EYE_X = 17;
const EYE_Y = 84;
const EYE_Z = 56;

function mamEyeSock(side, s) {
  const m = (v, p) => Math.round((v - p) * VS * 10000) / 10000;
  const cx = s * (EYE_X - 1);
  const ox = s * EYE_X;
  return Object.freeze({
    side, bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), HEAD_PIVOT[0]), m(EYE_Y, HEAD_PIVOT[1]), m(EYE_Z - 1, HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, HEAD_PIVOT[0]), m(EYE_Y + 2, HEAD_PIVOT[1]), m(EYE_Z + 3, HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(ox + (s < 0 ? 0.5 : 0.5), HEAD_PIVOT[0]), m(EYE_Y + 1.0, HEAD_PIVOT[1]), m(EYE_Z + 1.0, HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#d99636', eyelidHex: '#2b1e16',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([mamEyeSock('L', -1), mamEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'graze', 'attack', 'attack_charge', 'hit_flinch', 'stagger', 'sleep', 'death',
]);
export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 0.92, sway: 0.052, lateral: 0.032,
  counter: 0.022, tailLag: 0.65, breathHz: 0.22, breath: 0.018,
  anatomicalPreset: 'heavy', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
const HOOF_SOLE_DY = -Math.round(9 * VS * 10000) / 10000;
export const MOTION_FIT = Object.freeze({
  version: 1, preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, HOOF_SOLE_DY, 0.04]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, HOOF_SOLE_DY, 0.04]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, HOOF_SOLE_DY, 0.04]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, HOOF_SOLE_DY, 0.04]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.18, 0.68]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.32, 0.36], ry: [-0.36, 0.36], rz: [-0.28, 0.28], bend: 0.52 }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.32], ry: [-0.32, 0.32], rz: [-0.22, 0.22], bend: 0.48 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.55], ry: [-0.45, 0.45], rz: [-0.18, 0.18], bend: 0.92 }),
  head: jointLimits('head', false, { rx: [-0.45, 0.58], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.95 }),
  trunk_0: jointLimits('trunk_0', false, { rx: [-0.75, 0.85], ry: [-0.55, 0.55], rz: [-0.32, 0.32], bend: 1.15 }),
  trunk_1: jointLimits('trunk_1', false, { rx: [-0.85, 0.95], ry: [-0.65, 0.65], rz: [-0.38, 0.38], bend: 1.25 }),
});

// Massive pachyderm axial silhouette: sloping rump -> shaggy deep barrel -> towering shoulder hump -> nuchal dip
const MAM_TORSO = anatomicalProfile([
  { z: -50, cy: 60.0, rx: 19.5, ryTop: 17.5, ryBot: 19.5, station: ANATOMY_STATIONS.muscular_croup },
  { z: -34, cy: 65.5, rx: 28.5, ryTop: 23.0, ryBot: 26.5, station: ANATOMY_STATIONS.wool_fleece },
  { z: -12, cy: 70.0, rx: 32.0, ryTop: 27.5, ryBot: 31.5, station: ANATOMY_STATIONS.wool_fleece },
  { z: 6, cy: 73.5, rx: 33.0, ryTop: 31.5, ryBot: 32.5, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 22, cy: 76.5, rx: 33.5, ryTop: 32.5, ryBot: 32.0, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.28 },
  { z: 36, cy: 74.5, rx: 25.5, ryTop: 24.5, ryBot: 26.0, station: ANATOMY_STATIONS.chest_keel },
]);

// Iconic domed woolly mammoth cranium with high crown crest sloping into forehead & muscular trunk root
const MAM_HEAD = anatomicalProfile([
  { z: 38, cy: 82.0, rx: 18.8, ryTop: 21.5, ryBot: 16.5, station: ANATOMY_STATIONS.head_cranium },
  { z: 47, cy: 84.5, rx: 19.0, ryTop: 22.8, ryBot: 16.5, station: ANATOMY_STATIONS.head_cranium, dorsalKeel: 0.16 },
  { z: 56, cy: 83.0, rx: 16.4, ryTop: 18.5, ryBot: 15.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 64, cy: 77.5, rx: 12.2, ryTop: 12.0, ryBot: 11.2, station: ANATOMY_STATIONS.head_muzzle },
]);

function sculptMammothOptionBEyes(point, clear) {
  // Exact LOD1 (downsample(2)) Left/Right Symmetry & Color-Win Parity:
  // head lo = [-24, 59, 34]; ox = -24 (EVEN), oy = 59 (ODD), oz = 34 (EVEN)
  // EYE_X = 17 (ODD), EYE_Y = 84 (EVEN -> opposite oy!), EYE_Z = 56 (EVEN -> same as oz!)
  for (const s of [-1, 1]) {
    // 1. Clear outer orbital reveal pocket so shaggy cheek/brow wool NEVER buries the eye at LOD0 or LOD1
    for (let y = EYE_Y - 1; y <= EYE_Y + 2; y++) {
      for (let z = EYE_Z - 1; z <= EYE_Z + 3; z++) {
        for (let ax = EYE_X + 1; ax <= EYE_X + 5; ax++) {
          clear(s * ax, y, z);
        }
      }
    }
    // 2. Recessed dark orbital socket backing (semantic 'hide', ZERO matte_voxel)
    for (let y = EYE_Y - 1; y <= EYE_Y + 2; y++) {
      for (let z = EYE_Z - 1; z <= EYE_Z + 2; z++) {
        point(s * (EYE_X - 2), y, z, MAM.hidePad, 'hide');
      }
    }
    // 3. 2-voxel-deep luminous Option B eye_cornea (s*16 & s*17, y=84..85, z=55..58)
    //    Upper row y=85 maps to dy_bin=0 (LOD1 color winner!) -> bright golden-amber iris + specular catchlight
    //    Lower row y=84 maps to dy_bin=1 -> deep amber + crisp dark horizontal-rect pupil
    for (const ax of [EYE_X - 1, EYE_X]) {
      for (let z = EYE_Z - 1; z <= EYE_Z + 2; z++) {
        const dz = z - EYE_Z;
        // Upper cornea row (y = EYE_Y + 1 = 85 -> LOD1 winner!)
        let colUp = MAM.irisBright;
        if (dz === 1) colUp = MAM.catchlight;
        else if (dz === -1) colUp = MAM.sclera;
        point(s * ax, EYE_Y + 1, z, colUp, 'eye_cornea');

        // Lower cornea row (y = EYE_Y = 84 -> crisp horizontal pupil band + bright corners)
        let colLo = MAM.irisBright;
        if (dz === 0 || dz === 1) colLo = MAM.pupil;
        else if (dz === -1) colLo = MAM.irisDark;
        point(s * ax, EYE_Y, z, colLo, 'eye_cornea');
      }
    }
    // 4. Hard-edge orthogonal eyelid_skin upper/lower rims (flush — never overhanging +X over cornea)
    for (let z = EYE_Z - 1; z <= EYE_Z + 2; z++) {
      point(s * (EYE_X - 1), EYE_Y + 2, z, MAM.eyelid, 'eyelid_skin');
      point(s * EYE_X, EYE_Y + 2, z, MAM.eyelid, 'eyelid_skin');
      point(s * (EYE_X - 1), EYE_Y - 1, z, MAM.eyelid, 'eyelid_skin');
      point(s * EYE_X, EYE_Y - 1, z, MAM.eyelid, 'eyelid_skin');
      // Sculpted supraorbital shaggy fur brow arch cleanly above lid (semantic 'fur')
      point(s * EYE_X, EYE_Y + 3, z, MAM.coatDeep, 'fur');
      point(s * (EYE_X - 1), EYE_Y + 3, z, MAM.coatMid, 'fur');
    }
    // Posterior corner lid anchor (anterior corner kept open for 3/4 + front visibility)
    point(s * EYE_X, EYE_Y, EYE_Z - 2, MAM.eyelid, 'eyelid_skin');
    point(s * EYE_X, EYE_Y + 1, EYE_Z - 2, MAM.eyelid, 'eyelid_skin');
  }
}

function setJointRot(j, rx, ry, rz) {
  if (!j) return;
  if (j.rotation) {
    j.rotation.x = rx;
    j.rotation.y = ry;
    j.rotation.z = rz;
  }
  if (j.object3D?.rotation) {
    j.object3D.rotation.x = rx;
    j.object3D.rotation.y = ry;
    j.object3D.rotation.z = rz;
  }
}

function setJointPos(j, x, y, z) {
  if (!j) return;
  if (j.position) {
    j.position.x = x;
    j.position.y = y;
    j.position.z = z;
  }
  if (j.object3D?.position) {
    j.object3D.position.x = x;
    j.object3D.position.y = y;
    j.object3D.position.z = z;
  }
}

function installMammothMotionPolish(handle) {
  const origAnimate = handle.animate?.bind(handle);
  if (typeof origAnimate !== 'function') return;

  const origStateDesc = Object.getOwnPropertyDescriptor(handle, 'motionState');
  let suppressFittedState = false;
  if (origStateDesc?.get) {
    Object.defineProperty(handle, 'motionState', {
      configurable: true,
      enumerable: true,
      get() {
        return suppressFittedState ? null : origStateDesc.get.call(this);
      },
    });
  }

  const joints = handle.joints || {};
  const restPos = {};
  for (const [k, j] of Object.entries(joints)) {
    restPos[k] = {
      x: j.pivotLocal?.x ?? j.position?.x ?? 0,
      y: j.pivotLocal?.y ?? j.position?.y ?? 0,
      z: j.pivotLocal?.z ?? j.position?.z ?? 0,
    };
  }

  const resetLegsNeutral = () => {
    for (const id of ['FL', 'FR', 'BL', 'BR']) {
      setJointRot(joints[`leg_${id}_upper`], 0, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], 0, 0, 0);
      setJointRot(joints[`hoof_${id}`], 0, 0, 0);
    }
  };

  // Analytic grounded squat brace for massive pillar legs:
  // Upper leg L1 = 25*VS = 0.700m, Lower leg L2 = 20*VS = 0.560m.
  // Keeping pelRx >= 0 & torsoRx >= -0.015 with matched pelvis drop keeps all 4 soles in [0, 0.012m]
  // -> stays smoothly inside ShowcaseSoftIk's 3.5 cm stanceBand with ZERO binary snapping pops!
  const L1 = 25 * VS;
  const L2 = 20 * VS;
  const applyGroundedBrace = (flexFL, flexFR, flexBL, flexBR, pelRx = 0, pelRy = 0, pelRz = 0, pelDz = 0) => {
    const legDrop = (f) => {
      const up = -f * 0.50;
      const lo = f * 1.04;
      const h0 = L1 + L2;
      const h1 = L1 * Math.cos(up) + L2 * Math.cos(up + lo);
      return { up, lo, ankle: -(up + lo), drop: Math.max(0, h0 - h1) };
    };
    const fl = legDrop(flexFL);
    const fr = legDrop(flexFR);
    const bl = legDrop(flexBL);
    const br = legDrop(flexBR);
    const meanDrop = (fl.drop + fr.drop + bl.drop + br.drop) * 0.25;
    const pRest = restPos.pelvis || { x: 0, y: 0, z: 0 };
    const safePelRx = Math.max(0, pelRx);
    setJointPos(joints.pelvis, pRest.x, pRest.y - meanDrop, pRest.z + pelDz);
    setJointRot(joints.pelvis, safePelRx, pelRy, pelRz);

    for (const [id, st] of [['FL', fl], ['FR', fr], ['BL', bl], ['BR', br]]) {
      setJointRot(joints[`leg_${id}_upper`], st.up, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], st.lo, 0, 0);
      setJointRot(joints[`hoof_${id}`], st.ankle, 0, 0);
    }
  };

  handle.animate = (t, rawClip = 'idle', params = undefined) => {
    suppressFittedState = false;
    const out = origAnimate(t, rawClip, params);
    const clip = typeof rawClip === 'string' ? rawClip : 'idle';
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const pRest = restPos.pelvis || { x: 0, y: 0, z: 0 };

    if (clip === 'idle') {
      const w = t * Math.PI;
      const breath = Math.sin(w * 0.65);
      // Keep torso.rx = 0 during resting stance so front hooves lock strictly at y = 0.000m
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0, 0, 0);
      setJointRot(joints.neck_0, 0.02 + breath * 0.024, Math.sin(w * 0.35) * 0.05, 0);
      setJointRot(joints.head, -0.02 + breath * 0.028, Math.sin(w * 0.35 - 0.4) * 0.07, 0);
      setJointRot(joints.trunk_0, 0.06 + Math.sin(w * 0.7) * 0.09, Math.sin(w * 0.45) * 0.14, 0);
      setJointRot(joints.trunk_1, -0.08 + Math.sin(w * 0.7 - 0.6) * 0.14, Math.sin(w * 0.45 - 0.5) * 0.16, 0);
      setJointRot(joints.ear_L, 0, -0.08 - Math.sin(w * 0.5) * 0.08, 0);
      setJointRot(joints.ear_R, 0, 0.08 + Math.sin(w * 0.5) * 0.08, 0);
      setJointRot(joints.tail_0, 0.04, Math.sin(w * 0.9) * 0.14, 0);
      setJointRot(joints.jaw, 0.02 + Math.max(0, breath) * 0.03, 0, 0);
      resetLegsNeutral();
      return out;
    }

    if (clip === 'graze') {
      // Grounded tundra trunk-foraging: 4 pillar legs rock-solid at y=0, trunk uncoils to sweep ground
      const w = (t / 2.4) * Math.PI * 2;
      const reach = 0.85 + 0.15 * Math.sin(w);
      const sweep = Math.sin(w * 0.5);
      const chew = Math.max(0, Math.sin(w * 3.0));
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0, 0, 0);
      setJointRot(joints.neck_0, 0.30 * reach, sweep * 0.08, 0);
      setJointRot(joints.head, 0.26 * reach, sweep * 0.10, 0);
      setJointRot(joints.trunk_0, 0.36 * reach + 0.08 * Math.sin(w * 2), sweep * 0.22, 0);
      setJointRot(joints.trunk_1, 0.40 * reach + 0.14 * Math.sin(w * 2 - 0.5), sweep * 0.28, 0);
      setJointRot(joints.jaw, 0.05 + chew * 0.08, 0, 0);
      setJointRot(joints.ear_L, 0, -0.06 - 0.05 * Math.sin(w), 0);
      setJointRot(joints.ear_R, 0, 0.06 + 0.05 * Math.sin(w), 0);
      setJointRot(joints.tail_0, 0.03, Math.sin(w * 1.5) * 0.12, 0);
      resetLegsNeutral();
      return out;
    }

    if (clip === 'attack') {
      suppressFittedState = true;
      // Colossal Wide Lateral Tusk-Sweep & High Trumpet (once 1.07s, C1-smooth zero-pop)
      // Distinct yaw-sweeping tusk arc + soaring trunk trumpet (contrasts cleanly with Rhino's vertical horn-gore!)
      const u = clamp01(elapsed / 1.07);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const sweepYaw = Math.sin(u * Math.PI * 2 - 0.35);
      const lift = Math.sin(Math.PI * clamp01((u - 0.18) / 0.68));
      const lBrace = (0.14 + Math.max(0, -sweepYaw) * 0.12) * env2;
      const rBrace = (0.14 + Math.max(0, sweepYaw) * 0.12) * env2;
      applyGroundedBrace(lBrace, rBrace, 0.13 * env2, 0.13 * env2, 0.012 * env2, 0.10 * sweepYaw * env, -0.025 * sweepYaw * env, 0.03 * lift * env);
      setJointRot(joints.torso, 0.01 * env2, 0.24 * sweepYaw * env, -0.03 * sweepYaw * env);
      setJointRot(joints.neck_0, -0.34 * lift * env, 0.36 * sweepYaw * env, 0.06 * sweepYaw * env);
      setJointRot(joints.head, -0.38 * lift * env, 0.44 * sweepYaw * env, 0.08 * sweepYaw * env);
      setJointRot(joints.trunk_0, -0.58 * lift * env, 0.42 * sweepYaw * env, 0);
      setJointRot(joints.trunk_1, -0.42 * lift * env, 0.48 * sweepYaw * env, 0);
      setJointRot(joints.jaw, 0.24 * lift * env, 0, 0);
      setJointRot(joints.ear_L, 0, -0.44 * env2, 0);
      setJointRot(joints.ear_R, 0, 0.44 * env2, 0);
      setJointRot(joints.tail_0, -0.20 * env2, -0.34 * sweepYaw * env, 0);
      return out;
    }

    if (clip === 'attack_charge') {
      suppressFittedState = true;
      // Thundering Mammoth Battering Charge (once 1.19s, C1-smooth grounded heavy lumbering drive)
      const u = clamp01(elapsed / 1.19);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const stride = Math.sin(u * Math.PI * 4);
      const baseBrace = 0.18 * env2;
      const altA = Math.max(0, stride) * 0.10 * env2;
      const altB = Math.max(0, -stride) * 0.10 * env2;
      applyGroundedBrace(
        baseBrace + altA,
        baseBrace + altB,
        baseBrace + altB * 0.9,
        baseBrace + altA * 0.9,
        0.02 * env2,
        0.04 * stride * env2,
        0.025 * stride * env2,
        0.10 * Math.sin(Math.PI * u) * env
      );
      setJointRot(joints.torso, 0.05 * env2, -0.05 * stride * env2, -0.025 * stride * env2);
      setJointRot(joints.neck_0, 0.34 * env2 - 0.14 * Math.sin(Math.PI * clamp01((u - 0.62) / 0.34)), 0.06 * stride * env2, 0);
      setJointRot(joints.head, 0.30 * env2 - 0.22 * Math.sin(Math.PI * clamp01((u - 0.62) / 0.34)), 0.08 * stride * env2, 0);
      setJointRot(joints.trunk_0, -0.45 * env2, 0.12 * stride * env2, 0);
      setJointRot(joints.trunk_1, -0.62 * env2, 0.15 * stride * env2, 0);
      setJointRot(joints.jaw, 0.22 * env2, 0, 0);
      setJointRot(joints.ear_L, 0, -0.42 * env2, 0);
      setJointRot(joints.ear_R, 0, 0.42 * env2, 0);
      setJointRot(joints.tail_0, -0.25 * env2, 0.18 * stride * env2, 0);
      return out;
    }

    if (clip === 'attack_claw_l' || clip === 'attack_claw_r') {
      suppressFittedState = true;
      // Distinct Left vs Right Tusk-Hook & Forefoot Stomp (once 0.96s, eliminates duplicate pair!)
      const dir = clip === 'attack_claw_l' ? -1 : 1;
      const u = clamp01(elapsed / 0.96);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const hook = Math.sin(u * Math.PI * 2);
      const lBrace = (dir < 0 ? 0.22 : 0.12) * env2;
      const rBrace = (dir > 0 ? 0.22 : 0.12) * env2;
      applyGroundedBrace(lBrace, rBrace, 0.12 * env2, 0.12 * env2, 0.015 * env2, dir * 0.08 * env2, -dir * 0.035 * env2, 0.04 * env2);
      setJointRot(joints.torso, 0.03 * env2, dir * (0.18 * env2 + 0.06 * hook * env), -dir * 0.035 * env2);
      setJointRot(joints.neck_0, (0.14 - 0.26 * hook) * env2, dir * 0.28 * env2, dir * 0.05 * env2);
      setJointRot(joints.head, (0.10 - 0.30 * hook) * env2, dir * 0.34 * env2, dir * 0.06 * env2);
      setJointRot(joints.trunk_0, -0.32 * env2, dir * 0.38 * env2, 0);
      setJointRot(joints.trunk_1, -0.40 * env2, dir * 0.44 * env2, 0);
      setJointRot(joints.jaw, 0.18 * env2, 0, 0);
      setJointRot(joints.ear_L, 0, (dir < 0 ? -0.44 : -0.18) * env2, 0);
      setJointRot(joints.ear_R, 0, (dir > 0 ? 0.44 : 0.18) * env2, 0);
      setJointRot(joints.tail_0, -0.12 * env2, -dir * 0.24 * env2, 0);
      return out;
    }

    if (clip === 'hit_flinch') {
      suppressFittedState = true;
      // Heavy pachyderm flinch recoil (once 0.36s, C1-smooth zero-pop: keep pelRx >= 0!)
      const u = clamp01(elapsed / 0.36);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      applyGroundedBrace(0.15 * env2, 0.14 * env2, 0.15 * env2, 0.14 * env2, 0.01 * env2, 0.05 * env2, 0.025 * env2, -0.04 * env2);
      setJointRot(joints.torso, 0, 0.10 * env2, 0.04 * env2);
      setJointRot(joints.neck_0, -0.26 * env2, 0.16 * env2, 0.05 * env2);
      setJointRot(joints.head, -0.30 * env2, 0.20 * env2, 0.06 * env2);
      setJointRot(joints.trunk_0, -0.38 * env2, -0.20 * env2, 0);
      setJointRot(joints.trunk_1, -0.50 * env2, -0.24 * env2, 0);
      setJointRot(joints.jaw, 0.18 * env2, 0, 0);
      setJointRot(joints.ear_L, 0, 0.20 * env2, 0);
      setJointRot(joints.ear_R, 0, -0.20 * env2, 0);
      setJointRot(joints.tail_0, 0.12 * env2, -0.16 * env2, 0);
      return out;
    }

    if (clip === 'stagger') {
      suppressFittedState = true;
      // Heavy mammoth listing sway (once 1.00s, C1-smooth grounded stance)
      const u = clamp01(elapsed / 1.0);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const sway = Math.sin(u * Math.PI * 2);
      const lFlex = (0.14 + Math.max(0, sway) * 0.08) * env2;
      const rFlex = (0.14 + Math.max(0, -sway) * 0.08) * env2;
      applyGroundedBrace(lFlex, rFlex, lFlex * 0.9, rFlex * 0.9, 0.015 * env2, 0.06 * sway * env, 0.04 * sway * env, -0.03 * env2);
      setJointRot(joints.torso, 0.03 * env2, -0.10 * sway * env, 0.05 * sway * env);
      setJointRot(joints.neck_0, 0.16 * env2, -0.16 * sway * env, -0.06 * sway * env);
      setJointRot(joints.head, 0.14 * env2, -0.22 * sway * env, -0.08 * sway * env);
      setJointRot(joints.trunk_0, 0.18 * env2, 0.28 * sway * env, 0);
      setJointRot(joints.trunk_1, 0.12 * env2, 0.34 * sway * env, 0);
      setJointRot(joints.jaw, 0.14 * env2, 0, 0);
      setJointRot(joints.ear_L, 0, -0.16 * env2 + 0.12 * sway * env, 0);
      setJointRot(joints.ear_R, 0, 0.16 * env2 + 0.12 * sway * env, 0);
      setJointRot(joints.tail_0, 0.08 * env2, -0.22 * sway * env, 0);
      return out;
    }

    return out;
  };
}

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 68, 48];
  const mouth = oralSculpt(
    (z) => {
      const s = MAM_HEAD(Math.max(38, Math.min(64, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 69.0, tip: 62, baleen: false, skin: () => MAM.coatDeep, gum: 0x472e2c, palate: 0x73383e, tongue: 0xa6626a }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT, motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);

  // 1. Pelvis (sloping muscular rump + heavy shaggy coat skirt)
  part('pelvis', 'root', [0, 64, -30], [-38, 30, -58], [38, 106, 2], ({ loft }) => {
    loft(MAM_TORSO, -50, -4, shadeMammothCoat, { relief: mamRelief, maxReliefPad: 2.3 });
  });

  // 2. Torso (deep shaggy barrel rising to towering frost-dusted muscular shoulder hump)
  part('torso', 'pelvis', [0, 72, -4], [-40, 30, -18], [40, 118, 44], ({ loft, plug }) => {
    plug(MAM_TORSO, -4, -1, 0.25, () => ({ color: MAM.coatUnder, mat: 'fur' }), 2);
    loft(MAM_TORSO, -4, 36, shadeMammothCoat, { relief: mamRelief, maxReliefPad: 2.3 });
  });

  // 3. Neck (defined muscular nuchal saddle smoothly bridging shoulder hump to domed cranium)
  part('neck_0', 'torso', [0, 75, 35], [-26, 48, 26], [26, 104, 48], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 74, z: 27, rx: 12.0, ry: 13.0 },
        { x: 0, y: 75, z: 32, rx: 22.0, ry: 22.0 },
        { x: 0, y: 77, z: 37, rx: 20.0, ry: 19.8 },
        { x: 0, y: 79, z: 42, rx: 18.8, ry: 19.0 },
        { x: 0, y: 80, z: 46, rx: 14.0, ry: 14.5 },
      ],
      (x, y, z) => shadeMammothCoat(x, y, z, (y - 77) / 20),
      { capStart: true, capEnd: true, relief: mamRelief }
    );
  });

  // 4. Shaggy Mammoth Tail with dark guard-hair tassel
  part('tail_0', 'pelvis', [0, 61, -48], [-8, 30, -64], [8, 68, -44], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 61, z: -47, rx: 3.8, ry: 3.8 },
        { x: 0, y: 49, z: -55, rx: 2.7, ry: 2.7 },
        { x: 0, y: 39, z: -57, rx: 3.4, ry: 3.6 },
        { x: 0, y: 34, z: -56, rx: 2.4, ry: 2.6 },
      ],
      (tx, ty, tz) => ({ color: ty < 42 ? MAM.coatUnder : shadeMammothCoat(tx, ty, tz, -0.3).color, mat: 'fur' }),
      { capEnd: true, startCollar: { length: 4, bendRad: 0.3 } }
    );
  });

  // 5. High Domed Woolly Cranium + Maxillary Tusk Sheaths + LOD1-Symmetric Option B Eyes
  //    lo = [-24, 59, 34]: even ox (-24), odd oy (59) opposite even EYE_Y (84), even oz (34) same as even EYE_Z (56)
  part('head', 'neck_0', HEAD_PIVOT, [-24, 59, 34], [24, 114, 72], ({ point, clear, loft, sweep }) => {
    loft(MAM_HEAD, 38, 64, (x, y, z, vNorm, uNorm, info) => shadeMammothCoat(x, y, z, vNorm, uNorm, info), {
      relief: (x, y, z) => {
        const r = mamRelief(x, y, z);
        // Keep eye orbital cheek area sleek so wool never obscures Option B eyes
        if (Math.abs(x) >= 13 && y >= 81 && y <= 88 && z >= 53 && z <= 60) {
          return { disp: 0, tuftVal: r.tuftVal };
        }
        return { disp: r.disp * 0.58, tuftVal: r.tuftVal };
      },
      maxReliefPad: 1.5,
    });
    // Muscular nasal bridge crest transitioning cleanly into trunk_0 root
    sweep(
      [
        { x: 0, y: 80, z: 58, rx: 10.2, ry: 9.8 },
        { x: 0, y: 76, z: 64, rx: 9.2, ry: 8.8 },
      ],
      (tx, ty, tz) => shadeMammothCoat(tx, ty, tz, 0.25),
      { capStart: true, capEnd: true }
    );
    // Maxillary furry tusk-socket sheaths smoothly embracing horn_L / horn_R roots
    for (const s of [-1, 1]) {
      sweep(
        [
          { x: s * 8.5, y: 73, z: 54, rx: 5.8, ry: 5.8 },
          { x: s * 10.5, y: 70, z: 60, rx: 5.4, ry: 5.4 },
        ],
        (tx, ty, tz) => shadeMammothCoat(tx, ty, tz, -0.2),
        { capStart: true, capEnd: true }
      );
    }
    sculptMammothOptionBEyes(point, clear);
  });

  // 6. Articulated 2-Segment Mammoth Trunk (`trunk_0` upper shaggy shaft -> `trunk_1` prehensile curled tip)
  //    Rest curve stays above y >= 38 so V2 sternal sleep NEVER triggers head-floor discrete pop!
  part('trunk_0', 'head', [0, 74, 63], [-12, 42, 56], [12, 84, 80], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 76, z: 60, rx: 9.0, ry: 8.6 },
        { x: 0, y: 66, z: 68, rx: 7.6, ry: 7.2 },
        { x: 0, y: 56, z: 73, rx: 6.4, ry: 6.2 },
        { x: 0, y: 48, z: 75, rx: 5.6, ry: 5.4 },
      ],
      (tx, ty, tz) => shadeTrunkFurry(tx, ty, tz, 'fur'),
      { capStart: true, capEnd: true }
    );
  });

  part('trunk_1', 'trunk_0', [0, 48, 75], [-10, 36, 66], [10, 58, 86], ({ sweep, point }) => {
    sweep(
      [
        { x: 0, y: 49, z: 74, rx: 5.4, ry: 5.2 },
        { x: 0, y: 43, z: 76, rx: 4.5, ry: 4.3 },
        { x: 0, y: 42, z: 79, rx: 3.9, ry: 3.7 },
        { x: 0, y: 46, z: 82, rx: 3.2, ry: 3.0 },
        { x: 0, y: 50, z: 81, rx: 2.3, ry: 2.2 },
      ],
      (tx, ty, tz) => shadeTrunkFurry(tx, ty, tz, 'hide'),
      { capStart: true, capEnd: true }
    );
    // Twin prehensile trunk-tip grasping finger lobes
    for (let dx = -1; dx <= 1; dx++) {
      point(dx, 52, 81, MAM.hideRidge, 'hide');
      point(dx, 51, 80, MAM.hideMid, 'hide');
      point(dx, 49, 82, MAM.hideDark, 'hide');
    }
  });

  // 7. Lower Jaw
  part('jaw', 'head', jawPivot, [-10, 58, 44], [10, 72, 65], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 67, z: 48, rx: 7.4, ry: 4.0 },
        { x: 0, y: 65, z: 58, rx: 5.8, ry: 3.2 },
      ],
      (tx, ty, tz) => ({ color: shadeMammothCoat(tx, ty, tz, -0.6).color, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // 8. Giant Sweeping Curved Ivory Tusks (canonical semantic `ashlar`, ZERO undeclared `horn`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 10, 70, 58], [s < 0 ? -36 : 4, 40, 52], [s < 0 ? -4 : 36, 94, 114], ({ sweep }) => {
      sweep(
        [
          { x: s * 10.0, y: 70.0, z: 58.0, rx: 4.7, ry: 4.7 },
          { x: s * 15.0, y: 57.5, z: 71.0, rx: 4.1, ry: 4.1 },
          { x: s * 22.0, y: 49.5, z: 86.5, rx: 3.5, ry: 3.5 },
          { x: s * 26.0, y: 53.5, z: 100.5, rx: 2.7, ry: 2.7 },
          { x: s * 22.0, y: 65.5, z: 107.5, rx: 1.9, ry: 1.9 },
          { x: s * 15.5, y: 79.5, z: 104.0, rx: 1.2, ry: 1.2 },
        ],
        (tx, ty, tz) => shadeIvoryTusk(tx, ty, tz),
        { capStart: true, capEnd: true }
      );
    });
  }

  // 9. Cupped Shaggy Mammoth Ears (sculpted concave inner concha + frosted outer rim)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 18;
    part(`ear_${side}`, 'head', [ex, 84, 46], [Math.min(ex, ex + s * 11) - 4, 68, 38], [Math.max(ex, ex + s * 11) + 4, 98, 54], ({ sweep, point }) => {
      sweep(
        [
          { x: ex, y: 84, z: 46, rx: 3.2, ry: 7.0 },
          { x: ex + s * 4.5, y: 83, z: 44, rx: 2.5, ry: 8.8 },
          { x: ex + s * 7.5, y: 81, z: 42, rx: 2.0, ry: 7.8 },
          { x: ex + s * 9.0, y: 79, z: 41, rx: 1.4, ry: 5.2 },
        ],
        (tx, ty, tz) => {
          // Concave anterior face slightly darker; upper rim frost-dusted
          if (tz >= 45 && ty <= 86 && ty >= 77) return { color: MAM.earInner, mat: 'fur' };
          return shadeMammothCoat(tx, ty, tz, ty > 88 ? 0.65 : 0.1);
        },
        { capStart: true, capEnd: true }
      );
      // Cupped ear lobe rim
      for (let dy = -6; dy <= 5; dy++) {
        point(ex + s * 6, 82 + dy, 45, MAM.earInner, 'fur');
      }
    });
  }

  // 10. Four Massive Pillar Legs + Genuine Elephantine Cushioned Pillar Feet with Broad Keratin Toenails
  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 24, midZ: 22, kneeZ: 23, footZ: 24, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 24, midZ: 22, kneeZ: 23, footZ: 24, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -34, midZ: -38, kneeZ: -36, footZ: -34, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -34, midZ: -38, kneeZ: -36, footZ: -34, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 19;
    part(`leg_${id}_upper`, parent, [x, 54, topZ], [x - 16, 26, Math.min(topZ, midZ) - 16], [x + 16, 70, Math.max(topZ, midZ) + 16], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 62, z: topZ, rxLat: 11.6, rxMed: 10.6, rFront: 11.8, rBack: 12.0 },
            { x, y: 44, z: midZ, rxLat: 9.8, rxMed: 9.2, rFront: 10.0, rBack: 10.4 },
            { x, y: 29, z: kneeZ, rxLat: 8.6, rxMed: 8.2, rFront: 8.8, rBack: 9.0 },
          ]
          : [
            { x, y: 60, z: topZ, rxLat: 12.0, rxMed: 10.8, rFront: 12.2, rBack: 12.2 },
            { x, y: 44, z: midZ, rxLat: 10.0, rxMed: 9.4, rFront: 10.2, rBack: 10.6 },
            { x, y: 29, z: kneeZ, rxLat: 8.8, rxMed: 8.4, rFront: 9.0, rBack: 9.0 },
          ],
        (lx, ly, lz) => shadeMammothLimb(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 29, kneeZ], [x - 12, 6, Math.min(kneeZ, footZ) - 12], [x + 12, 34, Math.max(kneeZ, footZ) + 12], ({ limb }) => {
      limb(
        [
          { x, y: 30, z: kneeZ, rxLat: 8.6, rxMed: 8.2, rFront: 8.8, rBack: 8.8 },
          { x, y: 19, z: (kneeZ + footZ) * 0.5, rxLat: 8.2, rxMed: 8.0, rFront: 8.4, rBack: 8.5 },
          { x, y: 9, z: footZ, rxLat: 8.8, rxMed: 8.6, rFront: 9.0, rBack: 9.0 },
        ],
        (lx, ly, lz) => shadeMammothLimb(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 9, footZ], [x - 14, 0, footZ - 13], [x + 14, 12, footZ + 14], ({ point }) => {
      sculptElephantinePillarFoot(point, { cx: x, cz: footZ, front });
    });
  }

  const h = rigH.complete();
  h.eyeSockets = EYE_SOCKETS;
  h.expressionSpec = EXPRESSION_SPEC;
  installMammothMotionPolish(h);
  return h;
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export function createInstance(overrides = {}) {
  return { id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, contractVersion: CONTRACT_VERSION, voxelSizeMeters: VS, ...overrides };
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '霜毛猛犸象', nameEn: 'Frost Woolly Mammoth',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile: MOTION_PROFILE, availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
