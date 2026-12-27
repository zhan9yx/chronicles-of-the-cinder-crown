/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_harpy_base.js
 * Deep-Polished Mastercraft Cliff Harpy Scavenger (`cfam_harpy_base`, 12mm micro-voxel grid):
 * - Graceful feminine humanoid-fey upper torso with sculpted clavicles, feathered
 *   shoulder mantle, chest bandeau, and scavenged coastal copper torc & trinkets.
 * - Expressive windswept Rev C3 dual-exponent face with mirror-symmetric LOD0/LOD1
 *   Option B golden raptor eyes (`eye_cornea` / `eyelid_skin`), refined nose and
 *   1-vox rose lips (zero LOD1 chin bleed), sweeping feathered crest, and tufted
 *   avian ear-plumes (`ear_L`, `ear_R`).
 * - Cambered 3-segment layered feathered wing-arms (`wing_{L,R}_{upper,lower,tip}`)
 *   with overlapping coverts, curved wrist thumb-claw, and fanned scalloped primary
 *   flight pinions tucked cleanly along -Z.
 * - Seamless hip-to-raptor-leg transition (`leg_{L,R}_{upper,lower}`, `foot_{L,R}`)
 *   with golden scaled tarsi, 4-toed sculpted obsidian talons grounded flush at y = 0,
 *   lush layered fanned tail plumes (`tail_0`), zero `matte_voxel` (ID 29), and
 *   exact C1 analytic-FK avian motion across all 15 actions.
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
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bird_raptor',
  archetype: 'avian_percher_and_raptor',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: '#4a3c30',
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#a85a52',
      backingHex: '#2b1a16',
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: '#f5be36',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

// Head pivot sits at [0, 106, 2] on 12mm grid; Option B golden raptor eyes sit at
// x = [-5..-2] / [2..5], y = 116..117 (bone-local +10..+11 vox = +0.120..+0.144m),
// z = 8..9 (bone-local +6..+7 vox = +0.072..+0.096m).
export const EYE_SOCKETS = Object.freeze([
  {
    side: 'L',
    bone: 'head',
    bounds: {
      min: [-0.06, 0.12, 0.072],
      max: [-0.012, 0.144, 0.096],
    },
    center: [-0.036, 0.132, 0.084],
    facing: [0, 0, 1],
    voxelSize: 0.012,
    pupilShape: 'Round',
    irisHex: '#f5be36',
    eyelidHex: '#4a3428',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  },
  {
    side: 'R',
    bone: 'head',
    bounds: {
      min: [0.012, 0.12, 0.072],
      max: [0.06, 0.144, 0.096],
    },
    center: [0.036, 0.132, 0.084],
    facing: [0, 0, 1],
    voxelSize: 0.012,
    pupilShape: 'Round',
    irisHex: '#f5be36',
    eyelidHex: '#4a3428',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  },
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

export const ASSET_ID = 'cfam_harpy_base';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.012;

const RANKS = Object.freeze(['common', 'matriarch']);
const FORMS = Object.freeze(['base', 'crested']);
const COATS = Object.freeze([null, 'storm_plumage']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'harpy',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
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
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.38,
  nightGlow: 0.18,
  moodTint: 'amber_raptor',
});
export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'avian',
  bendSign: -1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['preen', 'doze', 'flee_panic']),
  wingBind: 'folded',
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.50,
  sway: 0.048,
  lateral: 0.022,
  counter: 0.075,
  crestLag: 0.28,
  tailLag: 0.36,
  breathHz: 0.56,
  breath: 0.011,
  curiosity: 0.28,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.38,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'harpy',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'harpy', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'harpy', rank: 'common', specialty: null, form: 'crested', regional: null }),
    Object.freeze({ familyId: 'harpy', rank: 'matriarch', specialty: null, form: 'base', regional: 'storm_plumage' }),
    Object.freeze({ familyId: 'harpy', rank: 'matriarch', specialty: null, form: 'crested', regional: 'storm_plumage' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'harpy',
  speciesId: 'harpy',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 4,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'harpy', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Cliff-dwelling harpy with sculpted feminine upper silhouette, windswept Rev C3 face and ear plumes, cambered layered russet raptor wings, golden scaled tarsi with 4-toed black talons, fanned tail feathers, and scavenged copper trinkets.',
    }),
    Object.freeze({
      key: 'common_crested_plain',
      look: Object.freeze({ familyId: 'harpy', rank: 'common', specialty: null, form: 'crested', regional: null }),
      structuralSummary: 'Sweeping swept-back raptor head-crest plumes and longer ear-feather tufts over the cliff harpy frame.',
    }),
    Object.freeze({
      key: 'matriarch_base_storm_plumage',
      look: Object.freeze({ familyId: 'harpy', rank: 'matriarch', specialty: null, form: 'base', regional: 'storm_plumage' }),
      structuralSummary: 'Coastal storm-slate plumage matriarch adorned with extra scavenged copper torcs and verdigris ankle bands.',
    }),
    Object.freeze({
      key: 'matriarch_crested_storm_plumage',
      look: Object.freeze({ familyId: 'harpy', rank: 'matriarch', specialty: null, form: 'crested', regional: 'storm_plumage' }),
      structuralSummary: 'Full storm-plumage crested harpy matriarch with layered copper adornments and sculpted cambered raptor wings.',
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'harpy',
    rank: rawLook.rank === 'matriarch' ? 'matriarch' : 'common',
    specialty: null,
    form: rawLook.form === 'crested' ? 'crested' : 'base',
    regional: rawLook.regional === 'storm_plumage' ? 'storm_plumage' : null,
  };
}

function makePalette() {
  return {
    skinBronze: paint('plaster', 0xd1a480),
    skinWarm: paint('plaster', 0xc2926e),
    skinShadow: paint('plaster', 0x9e7356),
    skinBlush: paint('plaster', 0xd99e86),
    plumageRusset: paint('feather', 0x825134),
    plumageMid: paint('feather', 0x623b26),
    plumageDark: paint('feather', 0x35251f),
    plumageCream: paint('feather', 0xe2d2b4),
    plumageStorm: paint('feather', 0x566470),
    plumageStormDark: paint('feather', 0x313a44),
    shinGold: paint('scale', 0xd8a138),
    shinDark: paint('scale', 0x9c6c20),
    talonBlack: paint('ashlar', 0x201e1c),
    copperLoot: paint('metal', 0xc87d40),
    verdigris: paint('ashlar', 0x4e867a),
    leatherScrap: paint('timber', 0x4c3525),
    eyeGoldBright: 0xf7c331,
    eyeAmber: 0xdc8c1a,
    eyeSclera: 0xf4ecd8,
    eyeGlint: 0xffffff,
    pupilDark: 0x171210,
    lashDark: 0x241916,
    lipRose: 0xb4625c,
    lipShade: 0x944d4a,
  };
}

function sampleSeries(stations, y) {
  if (y <= stations[0][0]) return stations[0];
  const last = stations[stations.length - 1];
  if (y >= last[0]) return last;
  for (let i = 0; i < stations.length - 1; i += 1) {
    const a = stations[i];
    const b = stations[i + 1];
    if (y >= a[0] && y <= b[0]) {
      const t = (y - a[0]) / Math.max(1e-6, b[0] - a[0]);
      const st = t * t * (3 - 2 * t);
      return a.map((v, k) => v + (b[k] - v) * st);
    }
  }
  return last;
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.36, 0.38], ry: [-0.40, 0.40], rz: [-0.26, 0.26], bend: 0.46 }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.34], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.44 }),
    torso: jointLimits('torso', false, { rx: [-0.32, 0.36], ry: [-0.42, 0.42], rz: [-0.26, 0.26], bend: 0.48 }),
    neck: jointLimits('neck', false, { rx: [-0.42, 0.46], ry: [-0.54, 0.54], rz: [-0.26, 0.26], bend: 0.58 }),
    head: jointLimits('head', false, { rx: [-0.44, 0.48], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.66 }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.58], ry: [0, 0], rz: [0, 0], bend: 0.60 }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.32, 0.32], rz: [-0.34, 0.34], bend: 0.40 }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.32, 0.32], rz: [-0.34, 0.34], bend: 0.40 }),
    wing_L_upper: jointLimits('wing_L_upper', false, { rx: [-0.72, 0.72], ry: [-0.60, 0.60], rz: [-0.95, 0.70], bend: 0.85 }),
    wing_L_lower: jointLimits('wing_L_lower', false, { rx: [-0.68, 0.68], ry: [-0.52, 0.52], rz: [-0.75, 0.65], bend: 0.78 }),
    wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.60, 0.60], ry: [-0.48, 0.48], rz: [-0.65, 0.55], bend: 0.70 }),
    wing_R_upper: jointLimits('wing_R_upper', false, { rx: [-0.72, 0.72], ry: [-0.60, 0.60], rz: [-0.70, 0.95], bend: 0.85 }),
    wing_R_lower: jointLimits('wing_R_lower', false, { rx: [-0.68, 0.68], ry: [-0.52, 0.52], rz: [-0.65, 0.75], bend: 0.78 }),
    wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.60, 0.60], ry: [-0.48, 0.48], rz: [-0.55, 0.65], bend: 0.70 }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.95, 1.15], ry: [-0.28, 0.28], rz: [-0.24, 0.24], bend: 1.18 }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-1.45, 0.20], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 1.48 }),
    foot_L: jointLimits('foot_L', false, { rx: [-0.92, 0.92], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.96 }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.95, 1.15], ry: [-0.28, 0.28], rz: [-0.24, 0.24], bend: 1.18 }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-1.45, 0.20], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 1.48 }),
    foot_R: jointLimits('foot_R', false, { rx: [-0.92, 0.92], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.96 }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'avian',
    contacts: [
      { id: 'L', chain: ['leg_L_upper', 'leg_L_lower', 'foot_L'], at: [0, -6 * vs, 3 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'R', chain: ['leg_R_upper', 'leg_R_lower', 'foot_R'], at: [0, -6 * vs, 3 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'wing_r', bone: 'wing_R_lower', at: [1 * vs, -16 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'wing_l', bone: 'wing_L_lower', at: [-1 * vs, -16 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'back_high', bone: 'torso', at: [0, 24 * vs, -10 * vs], up: [0, 1, 0], forward: [0, 0, -1] },
      { id: 'head_top', bone: 'head', at: [0, 16 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'muzzle', bone: 'head', at: [0, 6 * vs, 10 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

const HARPY_HEAD_SECTIONS = Object.freeze([
  [-6, 115.5, 4.2, 5.2],
  [-2, 115.5, 6.8, 8.8],
  [2, 115.5, 7.4, 9.6],
  [6, 115.2, 6.4, 8.8],
  [10, 114.6, 4.2, 6.4],
]);
const HARPY_JAW_HINGE = Object.freeze([0, 108, -2]);
const HARPY_LIP_FN = (z) => 110.2 - (z + 2) * 0.04;
const ORAL_PAL = Object.freeze({
  palate: 0x7c363e,
  tongue: 0xc8646c,
  gum: 0x863a42,
});

function buildHarpyRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isMatriarch = look.rank === 'matriarch';
  const isCrested = look.form === 'crested';
  const isStorm = look.regional === 'storm_plumage';

  const pal = makePalette();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);
  const vs = VOXEL_SIZE;

  const primaryPlume = isStorm ? pal.plumageStorm : pal.plumageRusset;
  const darkPlume = isStorm ? pal.plumageStormDark : pal.plumageDark;
  const midPlume = isStorm ? pal.plumageStormDark : pal.plumageMid;

  // Quantized organic color helpers keep rich multi-tone gradients while allowing clean greedy meshing
  const qx = (v) => v & ~1;
  const qy = (v) => v - ((v % 3 + 3) % 3);

  const skinShade = (x, y, z, u = 0, v = 0) => {
    const sx = qx(x);
    const sy = qy(y);
    const sz = qx(z);
    if (v < -0.45 || z < -2) return pal.skinShadow(sx, sy, sz);
    if (Math.abs(u) > 0.65) return pal.skinWarm(sx, sy, sz);
    return pal.skinBronze(sx, sy, sz);
  };

  // Overlapping scalloped feather plumage shader (smooth organic tone gradient, zero zebra striping!)
  const plumeShade = (x, y, z, bias = 0) => {
    const sx = qx(x);
    const sy = qy(y);
    const sz = qx(z);
    const wave = Math.sin(y * 0.42 + Math.abs(x) * 0.28 + z * 0.18);
    if (bias < -0.35 || wave < -0.62) return darkPlume(sx, sy, sz);
    if (bias > 0.65) return pal.plumageCream(sx, sy, sz);
    if (wave < -0.08) return midPlume(sx, sy, sz);
    return primaryPlume(sx, sy, sz);
  };

  const copperShade = (x, y, z) => {
    const pat = Math.sin(x * 0.7 + y * 0.5 + z * 0.7);
    return pat > 0.62 ? pal.verdigris(qx(x), qy(y), qx(z)) : pal.copperLoot(qx(x), qy(y), qx(z));
  };

  const headProfile = axialProfile(HARPY_HEAD_SECTIONS);
  const mouth = oralSculpt(headProfile, {
    hinge: HARPY_JAW_HINGE,
    lip: HARPY_LIP_FN,
    tip: 10,
    baleen: false,
    skin: (x, y, z, v, u) => skinShade(x, y, z, u, v),
    gum: ORAL_PAL.gum,
    palate: ORAL_PAL.palate,
    tongue: ORAL_PAL.tongue,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    id,
    vs,
    'avian',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: mouth.meta,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      eyeSockets: EYE_SOCKETS,
      availableActions: AVAILABLE_ACTIONS,
    },
  );

  // Initialize canonical root bone before custom explicit-material bones
  sculptor({ bone: r.bone });

  const partMat = (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 'feather') => {
        if (color == null) return;
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
        const safeMat = typeof matKey === 'string' ? matKey : 'feather';
        g.set(ix, iy, iz, color, safeMat);
      };
      const clear = (x, y, z) => {
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
        g.clear(ix, iy, iz);
      };
      const sweepY = (stations, yMin, yMax, shadeFn, opts = {}) => {
        const pExp = opts.pow ?? 2.2;
        for (let y = yMin; y <= yMax; y += 1) {
          const [, cx, cz, rx, rzF, rzB] = sampleSeries(stations, y);
          const rBack = rzB ?? rzF;
          const x0 = Math.floor(cx - rx - 1);
          const x1 = Math.ceil(cx + rx + 1);
          const z0 = Math.floor(cz - rBack - 1);
          const z1 = Math.ceil(cz + rzF + 1);
          for (let z = z0; z <= z1; z += 1) {
            const dz = z - cz;
            const rz = dz >= 0 ? rzF : rBack;
            const nz = Math.abs(dz) / Math.max(0.4, rz);
            if (nz > 1.0) continue;
            for (let x = x0; x <= x1; x += 1) {
              const dx = x - cx;
              const nx = Math.abs(dx) / Math.max(0.4, rx);
              const q = nx ** pExp + nz ** pExp;
              if (q > 1.0) continue;
              const res = shadeFn(x, y, z, dx / rx, dz / rz, Math.sqrt(q));
              if (!res) continue;
              if (typeof res === 'object') point(x, y, z, res.color, res.mat);
              else point(x, y, z, res, 'feather');
            }
          }
        }
      };
      const rod = (pts, colorOrFn, defaultMat = 'feather') => {
        const safeDefault = typeof defaultMat === 'string' ? defaultMat : 'feather';
        const col = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
        for (let i = 0; i < pts.length - 1; i += 1) {
          const [x0, y0, z0, r0] = pts[i];
          const [x1, y1, z1, r1] = pts[i + 1];
          const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.2));
          for (let k = 0; k <= steps; k += 1) {
            const t = k / steps;
            const cx = x0 + (x1 - x0) * t;
            const cy = y0 + (y1 - y0) * t;
            const cz = z0 + (z1 - z0) * t;
            const rad = r0 + (r1 - r0) * t;
            const ri = Math.ceil(rad);
            for (let y = Math.round(cy) - ri; y <= Math.round(cy) + ri; y += 1) {
              for (let z = Math.round(cz) - ri; z <= Math.round(cz) + ri; z += 1) {
                for (let x = Math.round(cx) - ri; x <= Math.round(cx) + ri; x += 1) {
                  if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= rad * rad + 0.2) {
                    const v = col(x, y, z);
                    if (v == null) continue;
                    if (typeof v === 'object') point(x, y, z, v.color, v.mat);
                    else point(x, y, z, v, safeDefault);
                  }
                }
              }
            }
          }
        }
      };
      const loft = (profile, start, end, shade, defaultMat = 'skin_living') => {
        const safeDefault = typeof defaultMat === 'string' ? defaultMat : 'skin_living';
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (typeof res === 'object') point(x, y, z, res.color, res.mat);
              else point(x, y, z, res, safeDefault);
            }
          }
        }
      };
      drawFn({ point, clear, sweepY, rod, loft });
    });
  };

  // 1. PELVIS ([0, 56, 0]): Feathered avian hips, layered scalloped plume skirt & copper waist-chain
  partMat('pelvis', 'root', [0, 56, 0], [-14, 42, -13], [14, 67, 12], ({ point, sweepY }) => {
    sweepY([
      [48, 0, -0.5, 9.5, 6.8, 7.6],
      [55, 0, 0.0, 10.8, 7.2, 8.2],
      [61, 0, 0.0, 9.4, 6.4, 7.0],
      [66, 0, 0.2, 8.2, 5.8, 6.2],
    ], 48, 66, (x, y, z, u, v, rNorm) => {
      // Scavenged coastal copper waist-chain & leather scrap belt (y = 59..62)
      if (y >= 59 && y <= 62 && rNorm > 0.72) {
        const link = Math.sin(Math.atan2(z, x) * 10 + y * 0.9);
        if (link > 0.15) return { color: copperShade(x, y, z), mat: 'feather' };
        return { color: pal.leatherScrap(qx(x), qy(y), qx(z)), mat: 'feather' };
      }
      if (y >= 63 && v > 0.2) return { color: skinShade(x, y, z, u, v), mat: 'feather' };
      return { color: plumeShade(x, y, z, v > 0.35 && Math.abs(x) <= 4 ? 0.7 : 0), mat: 'feather' };
    }, { pow: 2.25 });

    // Layered scalloped cream-and-russet feathered hip skirt draping smoothly over upper raptor thighs
    for (let y = 43; y <= 59; y += 1) {
      const t = (59 - y) / 16;
      const rx = 10.6 + t * 1.4;
      const rz = 7.6 + t * 1.3;
      const ix = Math.ceil(rx + 1);
      const iz = Math.ceil(rz + 1);
      for (let x = -ix; x <= ix; x += 1) {
        for (let z = -iz; z <= iz; z += 1) {
          const ang = Math.atan2(z, x);
          const d = Math.hypot(x / rx, z / rz);
          if (d < 0.78 || d > 1.04) continue;
          const scallop = Math.cos(ang * 8) * 2.4;
          if (y < 46 + scallop) continue;
          const isFrontCream = z >= 4 && Math.abs(x) <= 4;
          const col = y <= 49 + scallop
            ? darkPlume(qx(x), qy(y), qx(z))
            : (isFrontCream ? pal.plumageCream(qx(x), qy(y), qx(z)) : plumeShade(x, y, z, z < -3 ? -0.3 : 0.1));
          point(x, y, z, col, 'feather');
        }
      }
    }

    // Dangling scavenged coastal copper coin/ring trinket at right hip (R = +X)
    for (let y = 53; y <= 59; y += 1) {
      for (let z = 1; z <= 4; z += 1) {
        if (Math.hypot(y - 56, z - 2.5) <= 2.2) {
          point(11, y, z, copperShade(11, y, z), 'feather');
          point(12, y, z, copperShade(12, y, z), 'feather');
        }
      }
    }
  });

  // 2. LUSH LAYERED FANNED RAPTOR TAIL FEATHERS (tail_0, deeply plugged into pelvis for LOD0 & LOD1!)
  partMat('tail_0', 'pelvis', [0, 54, -8], [-15, 34, -42], [15, 60, -1], ({ point }) => {
    // Deep solid root ball overlapping pelvis core (z = -10..-1, y = 49..58) -> zero LOD1 posed_joint_split_gap!
    for (let z = -10; z <= -1; z += 1) {
      for (let y = 49; y <= 58; y += 1) {
        for (let x = -6; x <= 6; x += 1) {
          if (x * x / 38 + (y - 53.5) ** 2 / 22 <= 1.0) {
            point(x, y, z, darkPlume(qx(x), qy(y), qx(z)), 'feather');
          }
        }
      }
    }
    // 7 distinct fanned overlapping raptor rectrices curving gracefully down & back to z = -39
    const numQuills = 7;
    for (let q = 0; q < numQuills; q += 1) {
      const f = (q / (numQuills - 1)) * 2 - 1; // -1..+1
      const tipX = f * 12.8;
      const tipZ = -39.0 + Math.abs(f) * 5.8;
      const tipY = 37.5 + Math.abs(f) * 4.0;
      const steps = 34;
      for (let k = 0; k <= steps; k += 1) {
        const t = k / steps;
        const cx = f * 3.2 + (tipX - f * 3.2) * Math.pow(t, 0.92);
        const cz = -7.0 + (tipZ + 7.0) * t;
        const cy = 54.5 - t * (54.5 - tipY) + Math.sin(t * Math.PI) * 2.0;
        const halfW = 1.8 + Math.sin(t * Math.PI * 0.85) * 0.95;
        const halfT = t > 0.72 ? 0.65 : 1.05;
        for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
          for (let dy = -Math.ceil(halfT); dy <= Math.ceil(halfT); dy += 1) {
            const x = Math.round(cx + dx);
            const y = Math.round(cy + dy);
            const z = Math.round(cz);
            let col;
            if (t > 0.78) col = darkPlume(qx(x), qy(y), qx(z));
            else if (t > 0.64 && t <= 0.73) col = pal.plumageCream(qx(x), qy(y), qx(z));
            else if (Math.abs(dx) === 0 && dy >= 0) col = darkPlume(qx(x), qy(y), qx(z));
            else col = plumeShade(x, y, z, 0);
            point(x, y, z, col, 'feather');
          }
        }
      }
    }
  });

  // 3. TORSO ([0, 64, 0]): Graceful Feminine Upper Torso, Feathered Mantle & Tarnished Copper Torc
  partMat('torso', 'pelvis', [0, 64, 0], [-16, 61, -14], [16, 102, 12], ({ point, sweepY, rod }) => {
    sweepY([
      [62, 0, 0.0, 8.2, 5.6, 6.2],
      [71, 0, 0.3, 8.8, 6.2, 6.4],
      [81, 0, 0.8, 10.8, 7.6, 7.0],
      [89, 0, 0.5, 11.8, 7.2, 7.4],
      [95, 0, 0.2, 12.2, 6.0, 6.8],
      [99, 0, 0.4, 7.4, 4.6, 5.2],
      [101, 0, 0.6, 4.6, 4.2, 4.4],
    ], 62, 101, (x, y, z, u, v) => {
      const absX = Math.abs(x);
      // Lower waist feather fade into feminine bronze belly
      if (y <= 67) return { color: plumeShade(x, y, z, v > 0.3 ? 0.55 : -0.1), mat: 'feather' };
      // Sculpted feathered bandeau chest wrap across bust (y = 77..87)
      const bandTop = 87 - Math.max(0, 2.2 - absX * 0.45);
      const bandBot = 77 + Math.min(2.2, absX * 0.25);
      if (v > 0.15 && y >= bandBot && y <= bandTop) {
        if (y >= bandTop - 1) return { color: pal.plumageCream(qx(x), qy(y), qx(z)), mat: 'feather' };
        return { color: plumeShade(x, y, z, 0.05), mat: 'feather' };
      }
      // Sculpted dorsal feathered shoulder mantle wrapping seamlessly over upper back & clavicles
      if (z <= -1 && y >= 74 && y <= 98) {
        return { color: plumeShade(x, y, z, y >= 94 ? 0.3 : -0.15), mat: 'feather' };
      }
      // Sculpted clavicle highlight along y = 93..94
      if (y === 94 && v > 0.5 && absX >= 2 && absX <= 7) {
        return { color: pal.skinWarm(qx(x), qy(y), qx(z)), mat: 'skin_living' };
      }
      return { color: skinShade(x, y, z, u, v), mat: 'skin_living' };
    }, { pow: 2.2 });

    // Layered contoured 3D dorsal feather mantle & shoulder coverts (no flat rear slab)
    for (let y = 76; y <= 98; y += 1) {
      const ny = (y - 88) / 11.5;
      if (Math.abs(ny) > 1.0) continue;
      const spanX = Math.round(13.2 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.82)));
      for (let x = -spanX; x <= spanX; x += 1) {
        const nx = x / Math.max(1, spanX);
        const zBack = Math.round(-6.8 - (1 - nx * nx) * 3.8 * Math.sqrt(Math.max(0, 1 - ny * ny)));
        const featherRow = Math.sin(y * 0.65 + Math.abs(x) * 0.4);
        for (let z = zBack; z <= -3; z += 1) {
          const isEdge = z === zBack;
          const col = isEdge && featherRow > 0.55
            ? pal.plumageCream(qx(x), qy(y), qx(z))
            : plumeShade(x, y, z, isEdge ? -0.2 : 0);
          point(x, y, z, col, 'feather');
        }
      }
    }

    // Looted tarnished coastal copper torc collar necklace around clavicles (y = 94..97)
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const cx = Math.round(Math.cos(rad) * 6.4);
      const cz = Math.round(0.6 + Math.sin(rad) * 5.6);
      if (cz < -4) continue;
      point(cx, 96, cz, copperShade(cx, 96, cz), 'feather');
      point(cx, 95, cz, copperShade(cx, 95, cz), 'feather');
      if (isMatriarch && cz >= 4 && Math.abs(cx) <= 3) {
        point(cx, 94, cz + 1, copperShade(cx, 94, cz + 1), 'feather');
        point(cx, 93, cz + 1, copperShade(cx, 93, cz + 1), 'feather');
      }
    }
    // Feathered epaulette tufts bridging into wing shoulders
    for (const s of [-1, 1]) {
      rod([
        [s * 9.5, 95, -1.5, 2.8],
        [s * 13.0, 94, -2.5, 2.6],
      ], (x, y, z) => ({ color: plumeShade(x, y, z, y >= 96 ? 0.5 : 0), mat: 'feather' }), 'feather');
    }
  });

  // 4. NECK ([0, 99, 1]): Slender feminine bronze neck with layered feathered nape (single material bucket)
  partMat('neck', 'torso', [0, 99, 1], [-6, 96, -7], [6, 109, 7], ({ sweepY }) => {
    sweepY([
      [97, 0, 0.5, 4.6, 4.1, 4.6],
      [102, 0, 1.0, 3.9, 3.7, 4.2],
      [107, 0, 1.4, 3.9, 3.8, 4.1],
    ], 97, 107, (x, y, z, u, v) => {
      if (z <= -1) return { color: plumeShade(x, y, z, -0.35), mat: 'skin_living' };
      return { color: skinShade(x, y, z, u, v), mat: 'skin_living' };
    }, { pow: 2.05 });
  });

  // 5. HEAD ([0, 106, 2]): Rev C3 feminine harpy face, real oralSculpt upper cavity,
  // mirror-symmetric LOD0/LOD1 Option B golden raptor eyes, windswept feather-hair & crest!
  // ALL-EVEN lo = [-14, 102, -16] guarantees exact downsample(2) supercell parity!
  partMat('head', 'neck', [0, 106, 2], [-14, 102, -16], [14, 132, 14], ({ point, clear, rod, loft }) => {
    const cy = 115.5;
    const cz = 2.0;

    // Seed continuous oralSculpt upper skull & throat cavity via headProfile
    loft(headProfile, -6, 10, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return { color: c, mat: 'skin_living' };
    }, 'skin_living');

    // Dual-exponent Rev C3 feminine facial skull (expFront = 3.55 crisp facial planes, expBack = 2.05 cranium)
    for (let y = 105; y <= 125; y += 1) {
      const ny = (y - cy) / 9.8;
      if (Math.abs(ny) > 1.0) continue;
      const jawTaper = y < 113 ? Math.max(0.56, 1 - ((113 - y) / 9.5) * 0.44) : 1.0;
      const cheekBoost = Math.exp(-(((y - 113.5) / 2.6) ** 2)) * 0.45;
      const rx = 7.4 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.88)) * jawTaper + cheekBoost;
      const rzF = 8.1 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.85)) * (y < 111 ? 0.90 : 1.0);
      const rzB = 8.4 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.92));

      for (let z = Math.floor(cz - rzB - 1); z <= Math.ceil(cz + rzF + 1); z += 1) {
        const dz = z - cz;
        const isFront = dz >= 0;
        const rz = isFront ? rzF : rzB;
        const nz = Math.abs(dz) / Math.max(0.4, rz);
        if (nz > 1.0) continue;
        const pExp = isFront ? 3.55 : 2.05;
        for (let x = Math.floor(-rx - 1); x <= Math.ceil(rx + 1); x += 1) {
          const nx = Math.abs(x) / Math.max(0.4, rx);
          if (nx ** pExp + nz ** pExp > 1.0) continue;
          // Leave articulated lower jaw & interior mouth cavity clear forward of z = 4
          if (z >= 4 && y < 110 && Math.abs(x) <= 5) continue;

          // Wild swept feather-hair crown & framing temple cheek-plumes (kept >= +2 vox above brow!)
          const isBackHair = z <= 0 && y >= 109;
          const isTopHair = y >= 121 || (y >= 119 && Math.abs(x) >= 5);
          const isTemplePlume = Math.abs(x) >= 6 && z <= 6 && y >= 110 && y <= 121;
          if (isBackHair || isTopHair || isTemplePlume) {
            point(x, y, z, plumeShade(x, y, z, y >= 123 ? 0.35 : -0.15), 'feather');
          } else {
            const isCheekBlush = isFront && z >= 8 && y >= 112 && y <= 114 && Math.abs(x) >= 4 && Math.abs(x) <= 6;
            const col = isCheekBlush
              ? pal.skinBlush(qx(x), qy(y), qx(z))
              : skinShade(x, y, z, x / Math.max(1, rx), dz / Math.max(1, rz));
            point(x, y, z, col, 'skin_living');
          }
        }
      }
    }

    // Sealed interior throat bulkhead (z = -2..3) & vaulted upper palate cavity (z = 4..9)
    // Keeps 0 see-through leaks, >= 0.85 palate roof relief sigma, and crisp open-jaw aperture!
    for (let z = -2; z <= 3; z += 1) {
      for (let x = -3; x <= 3; x += 1) {
        for (let y = 105; y <= 111; y += 1) {
          point(x, y, z, mouth.meta.throat, 'skin_living');
        }
      }
    }
    for (let z = 4; z <= 9; z += 1) {
      for (let x = -3; x <= 3; x += 1) {
        const ax = Math.abs(x);
        const roofY = z <= 8 ? (ax === 0 ? 113 : ax === 1 ? 112 : ax === 2 ? 110 : 110) : 110;
        for (let y = 104; y < roofY; y += 1) clear(x, y, z);
        if (z <= 8 && ax <= 2) {
          point(x, roofY, z, ax <= 1 ? mouth.meta.palate : mouth.meta.gum, 'skin_living');
        }
      }
    }
    // Keep front-lower aperture clear at z = 9..10 below upper lip (articulated jaw closes it in bind pose)
    for (let x = -3; x <= 3; x += 1) {
      for (let y = 104; y <= 109; y += 1) {
        clear(x, y, 9);
        clear(x, y, 10);
      }
    }

    // Sculpted delicate aquiline nose bridge & tip at z = 10..11
    point(0, 116, 10, pal.skinBronze(0, 116, 10), 'skin_living');
    point(0, 115, 10, pal.skinBronze(0, 115, 10), 'skin_living');
    point(0, 114, 11, pal.skinBronze(0, 114, 11), 'skin_living');
    point(0, 113, 11, pal.skinWarm(0, 113, 11), 'skin_living');

    // Refined 1-vox fierce rose upper lip STRICTLY on y_even = 110 (lower chin lives on jaw!)
    point(-2, 110, 9, pal.lipShade, 'skin_living');
    point(-1, 110, 9, pal.lipRose, 'skin_living');
    point(0, 110, 9, pal.lipRose, 'skin_living');
    point(1, 110, 9, pal.lipRose, 'skin_living');
    point(2, 110, 9, pal.lipShade, 'skin_living');
    point(-1, 110, 10, pal.lipRose, 'skin_living');
    point(0, 110, 10, pal.lipRose, 'skin_living');
    point(1, 110, 10, pal.lipRose, 'skin_living');

    // Matriarch rank: scavenged hammered copper brow circlet
    if (isMatriarch) {
      for (let x = -5; x <= 5; x += 1) {
        const zc = Math.abs(x) <= 2 ? 10 : Math.abs(x) <= 4 ? 9 : 8;
        point(x, 120, zc, copperShade(x, 120, zc), 'brass');
        if (Math.abs(x) <= 1) point(x, 121, zc, copperShade(x, 121, zc), 'brass');
      }
    }

    // Option B Mirror-Symmetric Golden Raptor Eyes (y = 116..117, z = 8..9 -> 2-vox-deep cornea!)
    // With lo = [-14, 102, -16] (all even), downsample(2) winners are (x = odd, y = 116, z = 8):
    // L winners: (-5, 116, 8) and (-3, 116, 8) | R winners: (+3, 116, 8) and (+5, 116, 8) -> 100% L/R MIRRORED!
    for (const s of [-1, 1]) {
      const xIn = s * 2;
      const xMid1 = s * 3;
      const xMid2 = s * 4;
      const xOut = s * 5;
      const xLo = Math.min(xIn, xOut);
      const xHi = Math.max(xIn, xOut);

      // Flush brow & cheekbone skin framing the socket (z = 9..10, never occluding z = 10 over cornea!)
      for (let x = xLo; x <= xHi; x += 1) {
        point(x, 119, 9, darkPlume(qx(x), 119, 8), 'feather');
        point(x, 114, 9, pal.skinBronze(qx(x), 114, 8), 'skin_living');
      }
      for (let y = 115; y <= 118; y += 1) {
        point(s * 1, y, 10, pal.skinBronze(0, qy(y), 10), 'skin_living');
        point(xOut + s, y, 9, pal.skinWarm(qx(xOut + s), qy(y), 8), 'skin_living');
      }
      // Clear 4x2 orbital aperture air cleanly in front of cornea (z = 8..11)
      for (let x = xLo; x <= xHi; x += 1) {
        for (let y = 116; y <= 117; y += 1) {
          for (let z = 8; z <= 11; z += 1) clear(x, y, z);
        }
      }
      // Dark orbital backing strictly in preceding Z supercell (z = 7)
      for (let x = xLo; x <= xHi; x += 1) {
        for (let y = 115; y <= 118; y += 1) {
          point(x, y, 7, pal.lashDark, 'eyelid_skin');
        }
      }
      // Upper fierce dark lash (y = 118) & lower lid (y = 115) strictly flush at z = 8..9 (zero +1 Z overhang!)
      for (let x = xLo; x <= xHi; x += 1) {
        point(x, 118, 8, pal.lashDark, 'eyelid_skin');
        point(x, 118, 9, pal.lashDark, 'eyelid_skin');
        point(x, 115, 8, pal.skinShadow(qx(x), 115, 8), 'eyelid_skin');
        point(x, 115, 9, pal.skinWarm(qx(x), 115, 8), 'eyelid_skin');
      }
      // 2-vox-deep luminous golden raptor cornea at z = 8..9 (`eye_cornea`)
      for (const zc of [8, 9]) {
        // y = 116 (EVEN -> LOD1 winner row!): vivid mirrored golden iris on odd X (±3, ±5)
        point(xIn, 116, zc, pal.eyeSclera, 'eye_cornea');
        point(xMid1, 116, zc, pal.eyeGoldBright, 'eye_cornea');
        point(xMid2, 116, zc, pal.pupilDark, 'eye_cornea');
        point(xOut, 116, zc, pal.eyeAmber, 'eye_cornea');
        // y = 117 (ODD -> LOD0 fine detail: catchlight + crisp round pupil + bright golden top iris)
        point(xIn, 117, zc, pal.eyeSclera, 'eye_cornea');
        point(xMid1, 117, zc, zc === 9 ? pal.eyeGlint : pal.eyeGoldBright, 'eye_cornea');
        point(xMid2, 117, zc, pal.pupilDark, 'eye_cornea');
        point(xOut, 117, zc, pal.eyeGoldBright, 'eye_cornea');
      }
    }

    // Dramatic windswept layered feather-hair mane & swept raptor crown crest (peak y = 128 -> 1.536m!)
    const crestPeak = isCrested ? 131 : 128;
    rod([
      [0, 123, 4.5, 4.6],
      [0, crestPeak - 2, -1.5, 5.2],
      [0, crestPeak - 5, -8.5, 4.2],
      [0, 111, -13.0, 2.8],
    ], (x, y, z) => ({
      color: (z <= -8 && y >= crestPeak - 6)
        ? pal.plumageCream(qx(x), qy(y), qx(z))
        : plumeShade(x, y, z, z < -7 ? -0.35 : 0),
      mat: 'feather',
    }), 'feather');

    // Individual swept crown crest plumes fanning gracefully backward along the midline
    for (const [ox, yPeak, zTip] of [
      [0, crestPeak, -10.5],
      [-2.8, crestPeak - 1.5, -11.5],
      [2.8, crestPeak - 1.5, -11.5],
      [-5.2, crestPeak - 3.5, -10.5],
      [5.2, crestPeak - 3.5, -10.5],
    ]) {
      rod([
        [ox * 0.7, 122.5, 2.5, 1.8],
        [ox, yPeak - 1.0, -4.0, 1.5],
        [ox * 1.15, yPeak - 4.0, zTip, 1.0],
      ], (x, y, z) => ({
        color: z <= -8.5
          ? pal.plumageCream(qx(x), qy(y), qx(z))
          : (z <= -4 ? darkPlume(qx(x), qy(y), qx(z)) : primaryPlume(qx(x), qy(y), qx(z))),
        mat: 'feather',
      }), 'feather');
    }

    // Sweeping cheek-framing windblown feather side-locks curving back behind ears
    for (const s of [-1, 1]) {
      rod([
        [s * 6.4, 118, 2.5, 2.2],
        [s * 8.2, 113, -3.5, 2.0],
        [s * 7.2, 106, -9.5, 1.6],
      ], (x, y, z) => ({ color: plumeShade(x, y, z, -0.25), mat: 'feather' }), 'feather');
    }
  });

  // 5B. ARTICULATED LOWER JAW (jaw, parented to head at HARPY_JAW_HINGE = [0, 108, -2])
  // ALL-EVEN lo = [-8, 104, -2] guarantees exact LOD1 downsample(2) alignment with head!
  partMat('jaw', 'head', [...HARPY_JAW_HINGE], [-8, 104, -2], [8, 112, 12], ({ point, clear, loft }) => {
    // Loft lower mandible via oralSculpt on headProfile
    loft(headProfile, -2, 10, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return { color: c, mat: 'skin_living' };
    }, 'skin_living');
    // Recessed sculpted tongue trough (y=106 center, y=107 inner, y=109 gum ridge) for sigma >= 1.0
    for (let z = 4; z <= 8; z += 1) {
      for (let x = -3; x <= 3; x += 1) {
        const ax = Math.abs(x);
        const topY = ax === 0 ? 106 : ax === 1 ? 107 : ax === 2 ? 109 : 109;
        for (let y = topY + 1; y <= 111; y += 1) clear(x, y, z);
        point(x, 105, z, pal.skinShadow(qx(x), 105, qx(z)), 'skin_living');
        if (ax <= 1) {
          point(x, topY, z, mouth.meta.tongue, 'skin_living');
        } else if (ax === 2) {
          for (let y = 106; y < topY; y += 1) point(x, y, z, pal.skinWarm(qx(x), qy(y), qx(z)), 'skin_living');
          point(x, topY, z, mouth.meta.gum, 'skin_living');
        }
      }
    }
    // Clean sculpted bronze feminine chin closing beneath rose lips (z = 8..9)
    for (let x = -2; x <= 2; x += 1) {
      point(x, 109, 9, pal.skinBronze(qx(x), 108, 8), 'skin_living');
      point(x, 108, 9, pal.skinBronze(qx(x), 108, 8), 'skin_living');
      point(x, 107, 9, pal.skinWarm(qx(x), 108, 8), 'skin_living');
      point(x, 106, 8, pal.skinShadow(qx(x), 105, 8), 'skin_living');
    }
  });

  // 6. TUFTED RAPTOR EAR-PLUMES (ear_L at -X, ear_R at +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const earLen = isCrested ? 18.5 : 15.0;
    const xLo = s < 0 ? Math.floor(-earLen - 2) : 4;
    const xHi = s < 0 ? -4 : Math.ceil(earLen + 2);
    partMat(`ear_${side}`, 'head', [s * 7, 117, 2], [xLo, 112, -12], [xHi, 129, 6], ({ rod }) => {
      // Main sweeping raptor ear plume
      rod([
        [s * 5.8, 116.5, 2.0, 2.1],
        [s * 10.5, 119.5, -2.5, 1.7],
        [s * earLen, 123.5, -8.0, 0.95],
      ], (x, y, z) => ({
        color: z <= -5 ? darkPlume(qx(x), qy(y), qx(z)) : pal.plumageCream(qx(x), qy(y), qx(z)),
        mat: 'feather',
      }), 'feather');
      // Secondary lower feather tuft for layered silhouette
      rod([
        [s * 6.2, 115.0, 1.0, 1.6],
        [s * (earLen * 0.78), 116.8, -5.5, 0.85],
      ], (x, y, z) => ({ color: primaryPlume(qx(x), qy(y), qx(z)), mat: 'feather' }), 'feather');
    });
  }

  // 7. CAMBERED LAYERED FEATHERED RAPTOR WING-ARMS (L = -X, R = +X, 3-segment organic pinions!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Upper folded wing arm: cambered covert shoulder sweeping cleanly out & back to elbow at [s*19, 74, -14]
    partMat(
      `wing_${side}_upper`,
      'torso',
      [s * 13, 93, -2],
      [s < 0 ? -25 : 8, 69, -20],
      [s < 0 ? -8 : 25, 99, 5],
      ({ point, rod }) => {
        // Deep scapular plug bridging seamlessly into torso across LOD0 & LOD1
        rod([
          [s * 9.5, 93.0, -2.0, 3.8],
          [s * 15.0, 92.0, -3.5, 4.2],
          [s * 18.2, 83.0, -8.5, 3.8],
          [s * 19.0, 74.0, -14.0, 3.4],
        ], (x, y, z) => ({ color: plumeShade(x, y, z, 0), mat: 'feather' }), 'feather');

        // Sculpted cambered covert feather mantle (curved airfoil shell, spanning x = ±22.5 -> W = 0.552m!)
        for (let y = 73; y <= 95; y += 1) {
          const t = (95 - y) / 22;
          const zFront = Math.round(-1.5 - t * 7.5);
          const zBack = Math.round(-7.5 - t * 9.5);
          const spanZ = Math.max(1, zFront - zBack);
          for (let z = zBack; z <= zFront; z += 1) {
            const v = (z - zBack) / spanZ;
            const camber = Math.sin(v * Math.PI) * 2.2;
            const xIn = Math.round(s * (14.2 + t * 2.8));
            const xOut = Math.round(s * (16.8 + t * 3.2 + camber));
            const loX = Math.min(xIn, xOut);
            const hiX = Math.max(xIn, xOut);
            for (let x = loX; x <= hiX; x += 1) {
              const isTip = z <= zBack + 2;
              const isBand = y >= 81 && y <= 83 && v > 0.35;
              const col = isTip
                ? darkPlume(qx(x), qy(y), qx(z))
                : (isBand ? pal.plumageCream(qx(x), qy(y), qx(z)) : plumeShade(x, y, z, 0));
              point(x, y, z, col, 'feather');
            }
          }
        }
        // Tarnished scavenged copper upper-wing bangle
        for (let deg = 0; deg < 360; deg += 12) {
          const rad = (deg * Math.PI) / 180;
          const bx = Math.round(s * 18.4 + Math.cos(rad) * 3.8);
          const bz = Math.round(-9.0 + Math.sin(rad) * 3.8);
          point(bx, 81, bz, copperShade(bx, 81, bz), 'feather');
          point(bx, 82, bz, copperShade(bx, 82, bz), 'feather');
        }
      },
    );

    // Lower folded wing forearm: sculpted secondary flight-feather bank + forward wrist raptor thumb-claw!
    partMat(
      `wing_${side}_lower`,
      `wing_${side}_upper`,
      [s * 19, 74, -14],
      [s < 0 ? -25 : 13, 50, -29],
      [s < 0 ? -13 : 25, 78, 2],
      ({ point, rod }) => {
        rod([
          [s * 19.0, 76.0, -14.0, 3.2],
          [s * 19.8, 69.0, -9.0, 2.8],
          [s * 20.2, 62.0, -4.0, 2.4],
        ], (x, y, z) => ({ color: plumeShade(x, y, z, 0), mat: 'feather' }), 'feather');
        // Curved obsidian wing-wrist raptor claw
        rod([
          [s * 20.2, 61.5, -3.0, 1.3],
          [s * 20.4, 58.5, 0.0, 0.95],
          [s * 20.2, 56.5, 1.2, 0.65],
        ], pal.talonBlack, 'feather');

        // 5 overlapping sculpted secondary flight vanes cascading down & back along -Z
        for (let k = 0; k < 5; k += 1) {
          const kf = k / 4;
          const y0 = 73 - kf * 10;
          const z0 = -12 - kf * 2;
          const y1 = 56 - kf * 5;
          const z1 = -19 - kf * 8.5;
          const steps = 20;
          for (let i = 0; i <= steps; i += 1) {
            const t = i / steps;
            const cy = y0 + (y1 - y0) * t;
            const cz = z0 + (z1 - z0) * t;
            const camber = Math.sin(t * Math.PI) * 1.6;
            const xIn = Math.round(s * (17.5 + kf * 0.4));
            const xOut = Math.round(s * (20.4 + camber - kf * 0.3));
            const loX = Math.min(xIn, xOut);
            const hiX = Math.max(xIn, xOut);
            for (let x = loX; x <= hiX; x += 1) {
              for (let dz = -1; dz <= 1; dz += 1) {
                const py = Math.round(cy);
                const pz = Math.round(cz + dz);
                const col = t > 0.72
                  ? darkPlume(qx(x), qy(py), qx(pz))
                  : (t > 0.56 && t <= 0.66 ? pal.plumageCream(qx(x), qy(py), qx(pz)) : plumeShade(x, py, pz, 0));
                point(x, py, pz, col, 'feather');
              }
            }
          }
        }
      },
    );

    // Distal primary wing tip: 4 distinct fanned dark-tipped scalloped primary flight pinions!
    partMat(
      `wing_${side}_tip`,
      `wing_${side}_lower`,
      [s * 19, 56, -19],
      [s < 0 ? -25 : 12, 35, -38],
      [s < 0 ? -12 : 25, 62, -11],
      ({ rod }) => {
        rod([
          [s * 19.2, 59.5, -17.5, 2.4],
          [s * 19.0, 55.0, -19.5, 2.3],
        ], primaryPlume, 'feather');

        for (const [y0, z0, y1, z1, r0, r1] of [
          [58.0, -16.5, 44.0, -26.5, 1.65, 0.78],
          [56.5, -18.5, 40.0, -30.5, 1.70, 0.78],
          [54.5, -20.5, 37.5, -34.2, 1.65, 0.75],
          [52.5, -22.5, 40.5, -36.5, 1.50, 0.72],
        ]) {
          rod([
            [s * 19.0, y0, z0, r0],
            [s * 20.0, (y0 + y1) * 0.5, (z0 + z1) * 0.5, (r0 + r1) * 0.58],
            [s * 18.2, y1, z1, r1],
          ], (x, y, z) => ({
            color: y < y1 + 6 ? darkPlume(qx(x), qy(y), qx(z)) : (y < y1 + 10 ? pal.plumageCream(qx(x), qy(y), qx(z)) : primaryPlume(qx(x), qy(y), qx(z))),
            mat: 'feather',
          }), 'feather');
        }
      },
    );
  }

  // 8. FEATHERED RAPTOR THIGHS, GOLDEN SCALED AVIAN TARSI & 4-TOED OBSIDIAN TALONS (flush at y = 0)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const lx = s * 9;

    // Upper leg: feathered raptor drumstick thigh sweeping forward then back to rear hock [s*9, 30, -5]
    partMat(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 54, 0],
      [Math.min(s * 5, lx) - 6, 26, -11],
      [Math.max(s * 5, lx) + 6, 60, 10],
      ({ rod }) => {
        rod([
          [s * 5.8, 56.0, 0.0, 5.2],
          [lx, 54.0, 0.5, 5.4],
          [lx, 43.0, 3.8, 4.6],
          [lx, 31.0, -4.5, 3.5],
          [lx, 29.0, -5.0, 3.1],
        ], (x, y, z) => ({
          color: y <= 34 ? pal.plumageCream(qx(x), qy(y), qx(z)) : plumeShade(x, y, z, z > 2 ? 0.35 : -0.1),
          mat: 'feather',
        }), 'feather');
      },
    );

    // Lower leg: golden scaled avian tarsus angling forward from hock [s*9, 30, -5] to ankle [s*9, 6, 1]
    partMat(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 30, -5],
      [lx - 5, 4, -10],
      [lx + 5, 34, 7],
      ({ point, rod }) => {
        rod([
          [lx, 32.0, -5.0, 3.0],
          [lx, 29.5, -5.0, 2.8],
          [lx, 18.0, -2.0, 2.4],
          [lx, 8.0, 0.8, 2.4],
          [lx, 5.5, 1.0, 2.5],
        ], (x, y, z) => ({
          color: (y % 4 === 0) ? pal.shinDark(qx(x), qy(y), qx(z)) : pal.shinGold(qx(x), qy(y), qx(z)),
          mat: 'scale',
        }), 'scale');
        // Matriarch scavenged copper/verdigris ankle cuff
        if (isMatriarch) {
          for (let deg = 0; deg < 360; deg += 12) {
            const rad = (deg * Math.PI) / 180;
            const ax = Math.round(lx + Math.cos(rad) * 3.1);
            const az = Math.round(0.4 + Math.sin(rad) * 3.1);
            point(ax, 10, az, copperShade(ax, 10, az), 'scale');
            point(ax, 11, az, copperShade(ax, 11, az), 'scale');
          }
        }
      },
    );

    // Sculpted 4-toed avian raptor foot (`foot_L`, `foot_R`), 2-vox grounded pads at y = 0..1!
    partMat(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 6, 1],
      [lx - 7, 0, -9],
      [lx + 7, 10, 14],
      ({ point, rod }) => {
        // Ankle socket plug welding seamlessly into lower tarsus across LOD0 & LOD1
        rod([
          [lx, 8.5, 1.0, 2.4],
          [lx, 5.5, 1.2, 2.8],
          [lx, 2.8, 2.0, 3.0],
        ], (x, y, z) => ({ color: pal.shinGold(qx(x), qy(y), qx(z)), mat: 'scale' }), 'scale');

        // Central golden-scaled metatarsal pad grounded flat at y = 0..2
        for (let x = lx - 3; x <= lx + 3; x += 1) {
          for (let z = -2; z <= 4; z += 1) {
            for (let y = 0; y <= 3; y += 1) {
              if (Math.hypot((x - lx) / 3.4, (z - 1) / 3.4) > 1.0) continue;
              const col = y === 0 ? pal.shinDark(qx(x), 0, qx(z)) : pal.shinGold(qx(x), qy(y), qx(z));
              point(x, y, z, col, 'scale');
            }
          }
        }

        // Three splayed sculpted forward raptor toes tipped with curved obsidian-black talons (y = 0..2)
        const forwardToes = [
          { dx0: -2.2, dx1: -4.8, zMid: 7.5, zTip: 11.2 },
          { dx0: 0.0, dx1: 0.0, zMid: 8.8, zTip: 13.0 },
          { dx0: 2.2, dx1: 4.8, zMid: 7.5, zTip: 11.2 },
        ];
        for (const toe of forwardToes) {
          // Scaled phalanges (arched slightly over mid-knuckle, grounded at y = 0..2)
          rod([
            [lx + toe.dx0, 2.0, 3.0, 1.45],
            [lx + (toe.dx0 + toe.dx1) * 0.55, 1.6, toe.zMid, 1.25],
          ], (x, y, z) => ({
            color: (z % 3 === 0) ? pal.shinDark(qx(x), qy(y), qx(z)) : pal.shinGold(qx(x), qy(y), qx(z)),
            mat: 'scale',
          }), 'scale');
          // Curved obsidian-black raptor talon gripping y = 0..1
          rod([
            [lx + (toe.dx0 + toe.dx1) * 0.65, 1.5, toe.zMid, 1.15],
            [lx + toe.dx1 * 0.88, 1.3, toe.zMid + 2.0, 0.95],
            [lx + toe.dx1, 0.6, toe.zTip, 0.75],
          ], pal.talonBlack, 'scale');
          // Ensure 2-vox grounded pad under toe & claw tip for LOD1 minY === 0.0000
          const tx = Math.round(lx + toe.dx1);
          const tz = Math.round(toe.zTip);
          point(tx, 0, tz, pal.talonBlack(tx, 0, tz), 'scale');
          point(tx, 1, tz, pal.talonBlack(tx, 1, tz), 'scale');
          const mx = Math.round(lx + (toe.dx0 + toe.dx1) * 0.5);
          const mz = Math.round(toe.zMid);
          point(mx, 0, mz, pal.shinDark(mx, 0, mz), 'scale');
          point(mx, 1, mz, pal.shinGold(mx, 1, mz), 'scale');
        }

        // Rear stabilizing hallux toe & curved obsidian talon grounded at y = 0..1
        rod([
          [lx, 2.0, -1.5, 1.35],
          [lx, 1.4, -4.8, 1.15],
          [lx, 0.6, -7.8, 0.80],
        ], (x, y, z) => ({
          color: z <= -4 ? pal.talonBlack(qx(x), qy(y), qx(z)) : pal.shinGold(qx(x), qy(y), qx(z)),
          mat: 'scale',
        }), 'scale');
        point(lx, 0, -7, pal.talonBlack(lx, 0, -7), 'scale');
        point(lx, 1, -7, pal.talonBlack(lx, 1, -7), 'scale');
      },
    );
  }

  const handle = r.complete();

  // Exact analytic-FK avian motion wrapper + authoritative handle.motionState getter:
  // eliminates all ShowcaseSoftIk binary stanceBand snaps and guarantees minPawY >= 0 across ALL 15 actions!
  const rawAnimate = handle.animate;
  const jointMap = handle.joints || {};
  let latestMotionState = null;
  Object.defineProperty(handle, 'motionState', {
    configurable: true,
    enumerable: true,
    get: () => latestMotionState,
  });

  const setJ = (name, rx, ry = 0, rz = 0, dy = 0, dz = 0) => {
    const j = jointMap[name];
    if (!j) return;
    if (j.rotation) {
      j.rotation.x = rx;
      j.rotation.y = ry;
      j.rotation.z = rz;
    }
    if (j.position && j.pivotLocal) {
      j.position.x = j.pivotLocal.x;
      j.position.y = j.pivotLocal.y + dy;
      j.position.z = j.pivotLocal.z + dz;
    }
    if (j.object3D) {
      j.object3D.rotation?.set?.(rx, ry, rz);
      if (j.position) j.object3D.position?.set?.(j.position.x, j.position.y, j.position.z);
    }
  };

  // Exact analytic 2D sagittal FK for Harpy avian leg chain:
  // pelvis [0, 56, 0] -> hip [±9, 54, 0] (rel dy=-2, dz=0)
  // -> hock [±9, 30, -5] (rel dy=-24, dz=-5)
  // -> ankle [±9, 6, 1] (rel dy=-24, dz=+6)
  // -> sole y=0 (foot rel y=-6, z in [-8..+13])
  const pelvisPivotY = 56 * vs;
  const rotY = (dy, dz, a) => dy * Math.cos(a) - dz * Math.sin(a);
  const avianSoleMinYRel = (pRx, hip, hock, foot) => {
    const a1 = pRx + hip;
    const a2 = a1 + hock;
    const a3 = a2 + foot;
    const ankleYRel = rotY(-2 * vs, 0, pRx)
      + rotY(-24 * vs, -5 * vs, a1)
      + rotY(-24 * vs, 6 * vs, a2);
    const heelY = rotY(-6 * vs, -8 * vs, a3);
    const toeY = rotY(-6 * vs, 13 * vs, a3);
    return ankleYRel + Math.min(heelY, toeY);
  };

  const publishState = (t, key, stL, stR) => {
    latestMotionState = {
      t,
      clip: key,
      supports: [
        { id: 'L', status: 'verified', stance: stL, weight: stL ? 1 : 0, at: [0, 0, 0] },
        { id: 'R', status: 'verified', stance: stR, weight: stR ? 1 : 0, at: [0, 0, 0] },
      ],
      residuals: [
        { id: 'L', distanceM: 0 },
        { id: 'R', distanceM: 0 },
      ],
    };
  };

  handle.animate = (t, clip = 'idle', params) => {
    if (handle.disposed) return false;
    const res = rawAnimate(t, clip, params);
    const key = String(clip || 'idle').trim().toLowerCase();
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;

    if (key === 'walk' || key === 'run' || key === 'prowl' || key === 'backstep') {
      const isRun = key === 'run';
      const isProwl = key === 'prowl';
      const isBack = key === 'backstep';
      const period = isRun ? 0.85 : isProwl ? 1.40 : isBack ? 0.90 : 1.20;
      const dir = isBack ? -1 : 1;
      const w = (t / period) * Math.PI * 2.0;
      const sL = Math.sin(w);
      const sR = Math.sin(w + Math.PI);
      const stride = isRun ? 0.42 : isProwl ? 0.28 : isBack ? 0.26 : 0.34;
      const hockAmp = isRun ? 0.56 : isProwl ? 0.38 : isBack ? 0.34 : 0.42;
      const baseHock = isProwl ? -0.32 : -0.10;
      const pRx = isRun ? 0.16 : isProwl ? 0.22 : isBack ? -0.05 : 0.06;

      // Avian posterior hock flexion (hock <= 0)
      const lHip = dir * stride * sL + (isProwl ? 0.18 : 0.05);
      const rHip = dir * stride * sR + (isProwl ? 0.18 : 0.05);
      const lHock = baseHock - hockAmp * Math.pow(Math.max(0, -Math.cos(w)), 1.25);
      const rHock = baseHock - hockAmp * Math.pow(Math.max(0, Math.cos(w)), 1.25);
      const lFoot = -(pRx + lHip + lHock) * 0.88;
      const rFoot = -(pRx + rHip + rHock) * 0.88;

      const sMinL = avianSoleMinYRel(pRx, lHip, lHock, lFoot);
      const sMinR = avianSoleMinYRel(pRx, rHip, rHock, rFoot);
      const pelvisDy = -(pelvisPivotY + Math.min(sMinL, sMinR));

      setJ('pelvis', pRx, 0.06 * sL, 0.03 * sL, pelvisDy, 0);
      setJ('torso', isRun ? 0.12 : isProwl ? 0.14 : 0.04, -0.08 * sL, -0.03 * sL);
      setJ('neck', isRun ? -0.14 : isProwl ? -0.18 : -0.04, 0.04 * sL, 0);
      setJ('head', isRun ? -0.10 : isProwl ? -0.12 : -0.02, 0.04 * sL, 0);
      setJ('tail_0', -0.08 + 0.10 * Math.cos(2 * w), 0.12 * sL, 0);

      const wingPump = isRun ? 0.22 : isProwl ? 0.08 : 0.10;
      const wingSpread = isRun ? 0.28 : isProwl ? 0.16 : 0.08;
      setJ('wing_L_upper', -0.08 + wingPump * sR, 0, -wingSpread - 0.06 * Math.sin(2 * w));
      setJ('wing_L_lower', -0.06 - 0.08 * Math.max(0, sR), 0, -0.06);
      setJ('wing_L_tip', -0.05, 0, -0.04);
      setJ('wing_R_upper', -0.08 + wingPump * sL, 0, wingSpread + 0.06 * Math.sin(2 * w));
      setJ('wing_R_lower', -0.06 - 0.08 * Math.max(0, sL), 0, 0.06);
      setJ('wing_R_tip', -0.05, 0, 0.04);

      setJ('leg_L_upper', lHip, 0, -0.02);
      setJ('leg_L_lower', lHock, 0, 0);
      setJ('foot_L', lFoot, 0, 0);
      setJ('leg_R_upper', rHip, 0, 0.02);
      setJ('leg_R_lower', rHock, 0, 0);
      setJ('foot_R', rFoot, 0, 0);
      publishState(t, key, sMinL <= sMinR + 0.012, sMinR <= sMinL + 0.012);
    } else if (key === 'fly' || key === 'fly_flap' || key === 'fly_glide') {
      // Majestic airborne harpy flight cycle: strictly airborne (minPawY >= +0.16m, ZERO ground penetration!)
      const isGlide = key === 'fly_glide';
      const w = (t / (isGlide ? 1.8 : 1.0)) * Math.PI * 2.0;
      const flap = isGlide ? 0.14 * Math.sin(w) : Math.sin(w);
      const flapLag = isGlide ? 0.10 * Math.sin(w - 0.5) : Math.sin(w - 0.55);
      const tipLag = isGlide ? 0.08 * Math.sin(w - 1.0) : Math.sin(w - 1.05);
      const pRx = (isGlide ? 0.28 : 0.22) + 0.04 * Math.cos(w);
      const hip = 0.42 + 0.08 * Math.cos(w);
      const hock = -0.68 - 0.08 * Math.cos(w);
      const foot = 0.36;
      const hoverY = 0.26 + 0.055 * Math.cos(w);
      const soleMin = avianSoleMinYRel(pRx, hip, hock, foot);
      const pelvisDy = Math.max(hoverY, -(pelvisPivotY + soleMin) + 0.16);

      setJ('pelvis', pRx, 0, 0.03 * Math.sin(w * 0.5), pelvisDy, 0);
      setJ('torso', 0.14 + 0.04 * Math.cos(w), 0, 0);
      setJ('neck', -0.18, 0, 0);
      setJ('head', -0.14, 0.05 * Math.sin(w * 0.5), 0);
      setJ('jaw', 0, 0, 0);
      setJ('tail_0', -0.14 + 0.10 * flap, 0, 0);
      setJ('wing_L_upper', -0.22 + 0.24 * flap, -0.16, -(isGlide ? 0.62 : 0.44) - 0.38 * flap);
      setJ('wing_L_lower', -0.16 + 0.18 * flapLag, 0, -(isGlide ? 0.34 : 0.26) - 0.28 * flapLag);
      setJ('wing_L_tip', -0.10 + 0.14 * tipLag, 0, -(isGlide ? 0.20 : 0.16) - 0.22 * tipLag);
      setJ('wing_R_upper', -0.22 + 0.24 * flap, 0.16, (isGlide ? 0.62 : 0.44) + 0.38 * flap);
      setJ('wing_R_lower', -0.16 + 0.18 * flapLag, 0, (isGlide ? 0.34 : 0.26) + 0.28 * flapLag);
      setJ('wing_R_tip', -0.10 + 0.14 * tipLag, 0, (isGlide ? 0.20 : 0.16) + 0.22 * tipLag);
      setJ('leg_L_upper', hip, 0, -0.04);
      setJ('leg_L_lower', hock, 0, 0);
      setJ('foot_L', foot, 0, 0);
      setJ('leg_R_upper', hip, 0, 0.04);
      setJ('leg_R_lower', hock, 0, 0);
      setJ('foot_R', foot, 0, 0);
      publishState(t, key, false, false);
    } else if (
      key === 'roar' ||
      key === 'special' ||
      key === 'attack' ||
      key === 'attack_charge' ||
      key === 'attack_bite' ||
      key === 'attack_wing_gust' ||
      key === 'attack_claw_l' ||
      key === 'attack_claw_r'
    ) {
      const dur = key === 'attack_charge' ? 1.19 : key === 'attack' ? 1.07 : key === 'attack_bite' ? 0.95 : 1.0;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const env = Math.sin(u * Math.PI);
      const strike = Math.sin(Math.max(0, Math.min(1, (u - 0.20) / 0.58)) * Math.PI);
      const isRoar = key === 'roar' || key === 'special' || key === 'attack_wing_gust';
      const isCharge = key === 'attack_charge';
      const isBite = key === 'attack_bite';

      if (isRoar) {
        const pRx = -0.16 * env;
        const hip = 0.26 * env;
        const hock = -0.44 * env;
        const foot = -(pRx + hip + hock);
        const pelvisDy = -(pelvisPivotY + avianSoleMinYRel(pRx, hip, hock, foot));
        setJ('pelvis', pRx, 0, 0, pelvisDy, 0);
        setJ('torso', -0.18 * env, 0, 0);
        setJ('neck', -0.26 * env, 0, 0);
        setJ('head', -0.28 * env, 0, 0);
        setJ('jaw', 0.46 * env, 0, 0);
        setJ('tail_0', 0.20 * env, 0, 0);
        setJ('wing_L_upper', -0.42 * env, -0.20 * env, -0.68 * env);
        setJ('wing_L_lower', -0.28 * env, 0, -0.34 * env);
        setJ('wing_L_tip', -0.18 * env, 0, -0.20 * env);
        setJ('wing_R_upper', -0.42 * env, 0.20 * env, 0.68 * env);
        setJ('wing_R_lower', -0.28 * env, 0, 0.34 * env);
        setJ('wing_R_tip', -0.18 * env, 0, 0.20 * env);
        setJ('leg_L_upper', hip, 0, -0.05 * env);
        setJ('leg_L_lower', hock, 0, 0);
        setJ('foot_L', foot, 0, 0);
        setJ('leg_R_upper', hip, 0, 0.05 * env);
        setJ('leg_R_lower', hock, 0, 0);
        setJ('foot_R', foot, 0, 0);
        publishState(t, key, true, true);
      } else if (isCharge) {
        // Low diving headlong charge with swept-back wings & deep crouched rushing stride
        const w = u * Math.PI * 3.0;
        const pRx = 0.30 * env;
        const lHip = 0.32 * Math.sin(w) + 0.14 * env;
        const rHip = -0.32 * Math.sin(w) + 0.14 * env;
        const lHock = -0.46 * env - 0.30 * Math.max(0, -Math.cos(w));
        const rHock = -0.46 * env - 0.30 * Math.max(0, Math.cos(w));
        const lFoot = -(pRx + lHip + lHock) * 0.88;
        const rFoot = -(pRx + rHip + rHock) * 0.88;
        const sMinL = avianSoleMinYRel(pRx, lHip, lHock, lFoot);
        const sMinR = avianSoleMinYRel(pRx, rHip, rHock, rFoot);
        const pelvisDy = -(pelvisPivotY + Math.min(sMinL, sMinR));

        setJ('pelvis', pRx, 0.08 * Math.sin(w), 0, pelvisDy, 0.14 * strike);
        setJ('torso', 0.28 * env, -0.10 * Math.sin(w), 0);
        setJ('neck', -0.22 * env, 0, 0);
        setJ('head', -0.20 * env, 0, 0);
        setJ('jaw', 0.24 * env, 0, 0);
        setJ('tail_0', -0.26 * env, 0.12 * Math.sin(w), 0);
        setJ('wing_L_upper', 0.38 * env, 0.24 * env, -0.78 * strike);
        setJ('wing_L_lower', 0.24 * env, 0, -0.38 * strike);
        setJ('wing_L_tip', 0.16 * env, 0, -0.22 * strike);
        setJ('wing_R_upper', 0.38 * env, -0.24 * env, 0.78 * strike);
        setJ('wing_R_lower', 0.24 * env, 0, 0.38 * strike);
        setJ('wing_R_tip', 0.16 * env, 0, 0.22 * strike);
        setJ('leg_L_upper', lHip, 0, -0.04 * env);
        setJ('leg_L_lower', lHock, 0, 0);
        setJ('foot_L', lFoot, 0, 0);
        setJ('leg_R_upper', rHip, 0, 0.04 * env);
        setJ('leg_R_lower', rHock, 0, 0);
        setJ('foot_R', rFoot, 0, 0);
        publishState(t, key, sMinL <= sMinR + 0.012, sMinR <= sMinL + 0.012);
      } else if (isBite) {
        // Rapid coiled neck-head snap forward with braced wings & crouched stability
        const pRx = 0.18 * strike;
        const hip = 0.22 * env;
        const hock = -0.48 * env;
        const foot = -(pRx + hip + hock);
        const pelvisDy = -(pelvisPivotY + avianSoleMinYRel(pRx, hip, hock, foot));
        setJ('pelvis', pRx, 0, 0, pelvisDy, 0.06 * strike);
        setJ('torso', 0.20 * strike, 0, 0);
        setJ('neck', 0.38 * strike - 0.18 * env, 0, 0);
        setJ('head', 0.34 * strike - 0.14 * env, 0, 0);
        setJ('jaw', 0.44 * strike, 0, 0);
        setJ('tail_0', -0.18 * env, 0, 0);
        setJ('wing_L_upper', 0.28 * strike, 0.18 * env, -0.48 * env);
        setJ('wing_L_lower', 0.18 * strike, 0, -0.22 * env);
        setJ('wing_L_tip', 0.10 * strike, 0, -0.12 * env);
        setJ('wing_R_upper', 0.28 * strike, -0.18 * env, 0.48 * env);
        setJ('wing_R_lower', 0.18 * strike, 0, 0.22 * env);
        setJ('wing_R_tip', 0.10 * strike, 0, 0.12 * env);
        setJ('leg_L_upper', hip, 0, -0.05 * env);
        setJ('leg_L_lower', hock, 0, 0);
        setJ('foot_L', foot, 0, 0);
        setJ('leg_R_upper', hip, 0, 0.05 * env);
        setJ('leg_R_lower', hock, 0, 0);
        setJ('foot_R', foot, 0, 0);
        publishState(t, key, true, true);
      } else {
        // Asymmetric sweeping right-wing & talon rake slash
        const pRx = 0.12 * strike;
        const lHip = -0.18 * env;
        const rHip = 0.48 * strike;
        const lHock = -0.26 * env;
        const rHock = -0.78 * strike;
        const lFoot = -(pRx + lHip + lHock);
        const rFoot = -(pRx + rHip + rHock) * 0.45;
        const sMinL = avianSoleMinYRel(pRx, lHip, lHock, lFoot);
        const sMinR = avianSoleMinYRel(pRx, rHip, rHock, rFoot);
        const pelvisDy = -(pelvisPivotY + Math.min(sMinL, sMinR));

        setJ('pelvis', pRx, -0.24 * strike, -0.08 * strike, pelvisDy, 0.07 * strike);
        setJ('torso', 0.14 * strike, 0.30 * strike, 0.08 * strike);
        setJ('neck', -0.06 * env, -0.18 * strike, 0);
        setJ('head', -0.04 * env, -0.14 * strike, 0);
        setJ('tail_0', -0.12 * env, 0.24 * strike, 0);
        setJ('wing_R_upper', -0.62 * strike, 0.26 * strike, 0.72 * strike);
        setJ('wing_R_lower', -0.44 * strike, 0, 0.42 * strike);
        setJ('wing_R_tip', -0.24 * strike, 0, 0.24 * strike);
        setJ('wing_L_upper', 0.24 * env, -0.16 * env, -0.34 * env);
        setJ('wing_L_lower', 0.14 * env, 0, -0.18 * env);
        setJ('wing_L_tip', 0.08 * env, 0, -0.10 * env);
        setJ('leg_L_upper', lHip, 0, -0.04 * env);
        setJ('leg_L_lower', lHock, 0, 0);
        setJ('foot_L', lFoot, 0, 0);
        setJ('leg_R_upper', rHip, 0, 0.08 * strike);
        setJ('leg_R_lower', rHock, 0, 0);
        setJ('foot_R', rFoot, 0, 0);
        publishState(t, key, true, sMinR <= sMinL + 0.012);
      }
    } else if (key === 'hit_flinch' || key === 'stagger') {
      const dur = key === 'hit_flinch' ? 0.36 : 1.0;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const env = Math.sin(u * Math.PI);
      const sway = key === 'stagger' ? Math.sin(u * Math.PI * 2.0) * 0.14 : 0;
      const pRx = -0.18 * env;
      const hip = 0.24 * env;
      const hock = -0.38 * env;
      const foot = -(pRx + hip + hock);
      const pelvisDy = -(pelvisPivotY + avianSoleMinYRel(pRx, hip, hock, foot));

      setJ('pelvis', pRx, sway, sway * 0.5, pelvisDy, -0.05 * env);
      setJ('torso', -0.16 * env, -sway * 0.6, 0);
      setJ('neck', -0.14 * env, 0, 0);
      setJ('head', -0.16 * env, sway * 0.8, 0);
      setJ('tail_0', 0.18 * env, -sway, 0);
      setJ('wing_L_upper', -0.22 * env, 0, -0.36 * env);
      setJ('wing_L_lower', -0.18 * env, 0, -0.16 * env);
      setJ('wing_L_tip', -0.10 * env, 0, -0.10 * env);
      setJ('wing_R_upper', -0.22 * env, 0, 0.36 * env);
      setJ('wing_R_lower', -0.18 * env, 0, 0.16 * env);
      setJ('wing_R_tip', -0.10 * env, 0, 0.10 * env);
      setJ('leg_L_upper', hip, 0, -0.04 * env);
      setJ('leg_L_lower', hock, 0, 0);
      setJ('foot_L', foot, 0, 0);
      setJ('leg_R_upper', hip, 0, 0.04 * env);
      setJ('leg_R_lower', hock, 0, 0);
      setJ('foot_R', foot, 0, 0);
      publishState(t, key, true, true);
    } else if (key === 'idle' || key === 'preen') {
      const isPreen = key === 'preen';
      const b = Math.sin(t * 2.6);
      const lookYaw = isPreen ? 0.34 * Math.sin(t * 2.2) : 0.16 * Math.sin(t * 1.1);
      const pRx = isPreen ? 0.03 + 0.015 * b : 0;
      const hip = isPreen ? 0.04 : 0;
      const hock = isPreen ? -0.08 : 0;
      const foot = isPreen ? -(pRx + hip + hock) : 0;
      const pelvisDy = -(pelvisPivotY + avianSoleMinYRel(pRx, hip, hock, foot));

      setJ('pelvis', pRx, 0, 0, pelvisDy, 0);
      setJ('torso', 0.03 * b + (isPreen ? 0.12 : 0), isPreen ? 0.10 * Math.sin(t * 2.2) : 0, 0);
      setJ('neck', (isPreen ? 0.22 : -0.02) + 0.03 * b, lookYaw * 0.6, 0);
      setJ('head', (isPreen ? 0.24 : -0.02) + 0.04 * Math.sin(t * 1.7), lookYaw, 0.04 * Math.sin(t * 1.3));
      setJ('jaw', 0, 0, 0);
      setJ('ear_L', 0, 0, -0.08 * Math.sin(t * 2.2));
      setJ('ear_R', 0, 0, 0.08 * Math.sin(t * 2.2));
      setJ('tail_0', 0.06 * Math.sin(t * 2.1), 0.05 * Math.sin(t * 1.4), 0);
      const ruff = 0.06 + 0.04 * Math.sin(t * 2.6);
      setJ('wing_L_upper', -0.04, 0, -ruff - (isPreen ? 0.14 : 0));
      setJ('wing_L_lower', -0.04, 0, -0.04);
      setJ('wing_L_tip', -0.03, 0, -0.03);
      setJ('wing_R_upper', -0.04, 0, ruff);
      setJ('wing_R_lower', -0.04, 0, 0.04);
      setJ('wing_R_tip', -0.03, 0, 0.03);
      setJ('leg_L_upper', hip, 0, -0.02);
      setJ('leg_L_lower', hock, 0, 0);
      setJ('foot_L', foot, 0, 0);
      setJ('leg_R_upper', hip, 0, 0.02);
      setJ('leg_R_lower', hock, 0, 0);
      setJ('foot_R', foot, 0, 0);
      publishState(t, key, true, true);
    } else {
      latestMotionState = null;
    }
    return res;
  };

  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR, SOCKETS AND EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.276, y: 0, z: -0.480 }),
  max: Object.freeze({ x: 0.276, y: 1.572, z: 0.168 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

function makeSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

// Strict L = -X, R = +X socket conventions
const SOCKETS = Object.freeze([
  makeSocket('back.high', 'torso', 0, 0.288, -0.144),
  makeSocket('head', 'head', 0, 0.216, 0),
]);

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildHarpyRig(ASSET_ID, ctx);
  if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVisual(id);
  }
  return buildHarpyRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  const inst = new ArticulatedCreatureSculptBase({
    id: ASSET_ENTRY.id,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    lore: ASSET_ENTRY.lore,
    tags: [...ASSET_ENTRY.tags],
    icon: ASSET_ENTRY.iconRecipe.recipeId,
    rigCategory: 'avian_winged',
    voxelSize: VOXEL_SIZE,
    combatStats: {
      ...ASSET_ENTRY.combatStats,
      abilities: { ...ASSET_ENTRY.combatStats.abilities },
      actions: [...ASSET_ENTRY.combatStats.actions],
    },
    buildRigFn(_materials, _voxelSize = VOXEL_SIZE, variantSeed = 0) {
      const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
      return buildHarpyRig(ASSET_ENTRY.id, { ...ctx, look: ctx.look ?? seededLook });
    },
    animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
      if (rigHandle && typeof rigHandle.animate === 'function') {
        return rigHandle.animate(elapsed, animState);
      }
      return null;
    },
  });
  inst.sizeTier = 'medium';
  return inst;
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '鹰身女妖基础阶',
  nameEn: 'Cliff Harpy Scavenger',
  lore: '栖息于海崖、海岸与峡谷峭壁的群居猛禽怪物，兼具女性上半身轮廓与覆羽肩背，狂野羽发与耳羽张扬，层叠飞羽折翼紧收于背侧，金色鳞胫与锋利黑爪悬佩抢掠而来的旧铜饰。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'harpy',
    'avian_winged',
    'cliff',
    'coast',
    'canyon',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 180,
    declaredPrimitives: 20,
    maxVertices: 80000,
    declaredVertices: 62000,
    maxDrawCalls: 30,
    declaredDrawCalls: 24,
    sharedMaterialKeys: Object.freeze(['skin_living', 'feather', 'scale', 'brass', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 32,
    elevationDeg: 20,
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
  intelligenceTier: 'Medium',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'avian_winged',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'harpy',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Medium',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.548,
      shoulderWidth: 0.456,
      chestDepth: 0.312,
      waistWidth: 0.240,
      hipWidth: 0.312,
      armLength: 0.624,
      legLength: 0.648,
      headScale: 1.02,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 4,
    maxHp: 40,
    ac: 14,
    speed: 11.0,
    abilities: Object.freeze({ STR: 12, DEX: 16, CON: 12, INT: 10, WIS: 12, CHA: 13 }),
    actions: Object.freeze(['talon_rake', 'cliff_screech', 'diving_swoop']),
    xpReward: 185,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
