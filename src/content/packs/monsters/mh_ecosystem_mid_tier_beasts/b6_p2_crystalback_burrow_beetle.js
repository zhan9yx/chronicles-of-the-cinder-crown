/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_crystalback_burrow_beetle.js
 * S5_PHASE2 Wave P2F34 Seat neon04:
 * `c11_mhb_mon_crystalback_burrow_beetle` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 晶背掘地虫 / Crystal-Back Subterranean Burrow Beetle.
 *
 * Creature V3.2 upgrades:
 * - Subterranean heavy-armored burrowing scarab lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a broad domed dark-bronze and basalt-black abdomen (`abdomen`)
 *   through a ridged armored pronotum (`thorax`) to a stout horned head (`head`).
 * - Articulated crystal-encrusted elytra plates (`elytron_L`, `elytron_R`) bristling with an
 *   oblique cluster of vivid amethyst-violet and pale-cyan quartz crystal spires.
 * - Heavy forward-curved burrowing horn (`horn`), twin clubbed antennae (`antenna_L`, `antenna_R`),
 *   flanking rock-crushing pincer mandibles, and articulated mouthparts (`jaw` via `oralSculpt`,
 *   `oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`) with sealed throat wall.
 * - Six multi-segment beetle legs (`leg_{L,R}{1..3}_upper -> lower`): broad flat serrated
 *   shovel-blade burrowing forelegs (`leg_L1`, `leg_R1`) and sturdy barbed bracing legs, all
 *   grounded strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'heavy'`).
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
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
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
      eyelidHex: "#2e2624",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.45,
      eyeGlowHex: "#e8be3c",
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
        -0.208,
        0.052,
        0.208
      ],
      "max": [
        -0.182,
        0.13,
        0.26
      ]
    },
    "center": [
      -0.195,
      0.091,
      0.234
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "Compound",
    "irisHex": "#ffa828",
    "eyelidHex": "#2d2b34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffa828",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.208,
        0.052,
        0.208
      ],
      "max": [
        0.234,
        0.13,
        0.26
      ]
    },
    "center": [
      0.221,
      0.091,
      0.234
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "Compound",
    "irisHex": "#ffa828",
    "eyelidHex": "#2d2b34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffa828",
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


export const ASSET_ID = 'c11_mhb_mon_crystalback_burrow_beetle';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE_M = 0.026; // 2.6cm per voxel (~1.25m tall crystal cluster, ~1.7m wide, ~1.9m long)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ============================================================================
 * 1. Crystal-Back Burrow Beetle Palette (Dark Bronze/Basalt Armor, Amethyst & Cyan Quartz)
 * ========================================================================== */

const PAL = Object.freeze({
  shellBronze: paint('ashlar', 0x5c3a24),
  shellBasalt: paint('ashlar', 0x262124),
  shellCopper: paint('ashlar', 0x855233),
  shellRust: paint('ashlar', 0x452b1c),
  bellyPlate: paint('ashlar', 0x3b312d),
  underCore: paint('ashlar', 0x292220),
  amethystDeep: paint('glaze', 0x6b21a8),
  amethystBright: paint('glaze', 0xa855f7),
  amethystGlow: paint('glaze', 0xd8b4fe),
  quartzCyan: paint('glaze', 0x67e8f9),
  quartzWhite: paint('glaze', 0xe0f2fe),
  shovelBronze: paint('ashlar', 0x6e472d),
  shovelEdge: paint('plaster', 0xc9b99b),
  legDark: paint('ashlar', 0x2b2220),
  clawBasalt: paint('ashlar', 0x1c181a),
  eyeAmber: paint('glaze', 0xf59e0b),
  eyeCore: 0x161210,
  eyeGlint: 0xfef08a,
  throat: 0x351d29,
  palate: 0x7d3a44,
  gum: 0x2e2420,
  tongue: 0xc2656e,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Heavy Burrowing Hexapod Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: 0.15,
  nightGlow: 0.1,
  moodTint: 'amber_chitin',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.208, 0, 0.156]),
      max: Object.freeze([-0.156, 0.182, 0.312]),
    }),
    center: Object.freeze([-0.182, 0.091, 0.234]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.026,
    pupilShape: 'Compound',
    irisHex: 0xffa828,
    eyelidHex: 0x2d2b34,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.182, 0, 0.156]),
      max: Object.freeze([0.234, 0.182, 0.312]),
    }),
    center: Object.freeze([0.208, 0.091, 0.234]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.026,
    pupilShape: 'Compound',
    irisHex: 0xffa828,
    eyelidHex: 0x2d2b34,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const BURROW_BEETLE_MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'hoof_kick',
  emergentActions: Object.freeze(['hoof_paw_ground', 'dust_bathe', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.58,
  sway: 0.048,
  lateral: 0.036,
  counter: 0.042,
  tailLag: 0.18,
  crestLag: 0.2,
  breathHz: 0.44,
  breath: 0.008,
  curiosity: 0.2,
  windup: 0.36,
  strike: 0.14,
  recovery: 0.38,
});

export const BURROW_BEETLE_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'attack_bite',
  'roar',
  'graze',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const BURROW_BEETLE_JOINT_LIMITS = Object.freeze({
  thorax: jointLimits('thorax', false, { rx: [-0.2, 0.26], ry: [-0.22, 0.22], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.42, 0.42], ry: [-0.34, 0.34], rz: [-0.18, 0.18] }),
  horn: jointLimits('horn', false, { rx: [-0.16, 0.16], ry: [-0.1, 0.1], rz: [-0.08, 0.08] }),
  elytron_L: jointLimits('elytron_L', false, { rx: [-0.26, 0.18], ry: [-0.36, 0.12], rz: [-0.15, 0.44] }),
  elytron_R: jointLimits('elytron_R', false, { rx: [-0.26, 0.18], ry: [-0.12, 0.36], rz: [-0.44, 0.15] }),
});

// Stocky heavy subterranean burrow beetle axial profile [z, centreY, rx, ry] from dome (-26) to mandibles (+38)
const BURROW_SECTIONS = axialProfile([
  [-26, 17.0, 7.6, 5.8],
  [-19, 20.8, 15.2, 10.4],
  [-8, 22.6, 17.8, 12.2],
  [2, 22.2, 16.6, 11.4],
  [8, 21.4, 15.6, 10.6],
  [15, 21.0, 14.2, 10.0],
  [20, 20.6, 10.8, 9.4],
  [25, 20.4, 9.6, 9.2],
  [32, 20.2, 8.2, 8.0],
  [38, 19.6, 4.8, 4.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const BURROW_BEETLE_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower']),
      at: Object.freeze([-4 * VOXEL_SIZE_M, -17 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower']),
      at: Object.freeze([4 * VOXEL_SIZE_M, -17 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower']),
      at: Object.freeze([-4 * VOXEL_SIZE_M, -17 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower']),
      at: Object.freeze([4 * VOXEL_SIZE_M, -17 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.36]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Dark Bronze/Basalt Carapace & Amethyst/Cyan Crystal Shading
 * ========================================================================== */

function shadeAmethystCrystal(x, y, z, isCyan = false) {
  if (isCyan) {
    return y >= 39 ? PAL.quartzWhite : PAL.quartzCyan;
  }
  if (y >= 41) return PAL.amethystGlow;
  if (y >= 34) return ((x + z) & 1) === 0 ? PAL.amethystBright : PAL.amethystGlow;
  return PAL.amethystDeep;
}

function shadeBurrowBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.6) return PAL.underCore;
  const ax = Math.abs(x);
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Dark segmented sternite underbelly
  if (v < -0.32) {
    return (z & 2) === 0 ? PAL.bellyPlate : PAL.shellBasalt;
  }
  // Central basalt elytra seam along back
  if (z <= 5 && v > 0.52 && ax <= 1) return PAL.shellBasalt;
  // Burnished copper dorsal armor ridges on pronotum & flanks
  if (v > 0.4 && (z === 12 || z === 16 || n > 0.78)) return PAL.shellCopper;
  if (v > 0.35) return n > 0.45 ? PAL.shellBronze : PAL.shellBasalt;
  return n > 0.42 ? PAL.shellRust : PAL.shellBasalt;
}

function shadeBurrowHead(x, y, z) {
  const n = hash3(x, y, z);
  if (y >= 24 && n > 0.6) return PAL.shellCopper;
  return n > 0.45 ? PAL.shellBronze : PAL.shellBasalt;
}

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

/* ============================================================================
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 18, 20];
  const mouth = oralSculpt(BURROW_SECTIONS, {
    hinge: jawHinge,
    lip: () => 19,
    tip: 38,
    baleen: false,
    skin: shadeBurrowHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'arachnid', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: BURROW_BEETLE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? BURROW_BEETLE_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? BURROW_BEETLE_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? BURROW_BEETLE_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isMove = clip === 'walk' || clip === 'run';
      const isDig = clip === 'attack' || clip === 'attack_charge' || clip === 'special';
      const isRoar = clip === 'roar' || clip === 'special';

      // Heavy tripod burrowing gait & front-shovel scooping
      if (n.name.startsWith('leg_')) {
        const isLeft = n.name.includes('_L');
        const idx = Number(n.name.charAt(5) || 1);
        const s = isLeft ? -1 : 1;
        const speed = clip === 'run' ? 9.8 : 6.4;
        const tripodOffset = ((idx + (isLeft ? 0 : 1)) % 2) * Math.PI;
        const phase = t * speed + tripodOffset;
        if (isMove) {
          if (n.name.endsWith('_upper')) {
            n.rotation.y += 0.16 * Math.sin(phase);
            n.rotation.z += s * (0.14 * Math.max(0, Math.cos(phase)));
          } else if (n.name.endsWith('_lower')) {
            n.rotation.z += s * (-0.16 * Math.max(0, Math.cos(phase)));
          }
        } else if (isDig && idx === 1) {
          if (n.name.endsWith('_upper')) {
            n.rotation.x += -0.24 * Math.sin(t * 8.5 + (isLeft ? 0 : Math.PI));
          }
        }
      }

      // Crystalback elytra tremor & slight threat flare
      if (n.name === 'elytron_L' || n.name === 'elytron_R') {
        const s = n.name === 'elytron_L' ? -1 : 1;
        const tremor = isRoar ? 0.06 * Math.sin(t * 22.0) : 0.015 * Math.sin(t * 2.0);
        n.rotation.z = s * (isRoar ? -0.28 + tremor : -0.02 + tremor);
        n.rotation.y = s * (isRoar ? 0.22 : 0.0);
      }

      // Shovel-horn bulldozer scoop on charge / attack
      if (n.name === 'head' && isDig) {
        n.rotation.x += -0.28 * Math.sin(t * 7.2);
      }
    },
  });
  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_rigHandle = rigHandle.bone.bind(rigHandle);
  const _w12PrimaryMat = (b) => {
    return 'scale';
  };
  const _w12PalMap = [
    [0x6b21a8, 'glass', null],
    [0xa855f7, 'glass', null],
    [0x67e8f9, 'glass', null],
    [0xd8b4fe, 'emissive_rune', null],
    [0xe0f2fe, 'emissive_rune', null],
    [0xc9b99b, 'plaster', null],
    [0x351d29, 'skin_living', 'oral'],
    [0x7d3a44, 'skin_living', 'oral'],
    [0x2e2420, 'skin_living', 'oral'],
    [0xc2656e, 'skin_living', 'oral'],
    [0x5c3a24, 'scale', null],
    [0x262124, 'scale', null],
    [0x855233, 'scale', null],
    [0x452b1c, 'scale', null],
    [0x3b312d, 'scale', null],
    [0x292220, 'scale', null],
    [0x6e472d, 'scale', null],
    [0x2b2220, 'scale', null],
    [0x1c181a, 'scale', null],
  ];
  const _w12Nearest = (rgb, b) => {
    const isOral = b === 'head' || b === 'jaw';
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = 'scale';
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      if (e[2] === 'oral' && !isOral) continue;
      const hx = e[0];
      const dr = r - ((hx >>> 16) & 0xff), dg = gr - ((hx >>> 8) & 0xff), db = bl - (hx & 0xff);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestM = e[1]; }
    }
    return bestM;
  };
  const _w12Classify = (g, b) => {
    const cells = g?.cells;
    if (!cells) return;
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _w12Nearest(rgb, b);
      if (mk && mk !== 'scale') cells[i] = (g._resolveMatId(mk) << 24) | rgb;
    }
  };
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) =>
    (!dims || typeof drawFn !== 'function')
      ? _w12OrigBone_rigHandle(boneName, parentName, pivot, dims, origin, drawFn)
      :     _w12OrigBone_rigHandle(boneName, parentName, pivot, dims, origin, (g) => {
      const pm = _w12PrimaryMat(boneName);
      g.materialKeys = [pm];
      g._matIndexByKey = new Map([[pm, 1]]);
      if (typeof drawFn === 'function') drawFn(g);
      _w12Classify(g, boneName);
    });



function sculptorWithHeadMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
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
  };
}

  const part = sculptorWithHeadMat(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Heavy Domed Abdomen (`abdomen`) & Armored Pronotum (`thorax`)
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'abdomen', parent: 'root', from: -26, to: 6, pivot: -10, bend: 0.24 },
    { name: 'thorax', parent: 'abdomen', from: 6, to: 20, pivot: 6, bend: 0.28 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isThorax = name === 'thorax';
    const plug =
      parent === 'root' ? null : loftSocketPlug(BURROW_SECTIONS, pivot, -1, bend, 2);
    const [pivotCy] = BURROW_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = BURROW_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = BURROW_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 6;
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 12;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ loft, rod, point }) => {
        if (plug) plug.draw(loft, PAL.shellBasalt);
        loft(BURROW_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeBurrowBody(x, y, z, v, u, depth)
        );
        if (name === 'abdomen') {
          const [cyF, rxF, ryF] = BURROW_SECTIONS(to);
          for (let step = 1; step <= 3; step++) {
            const zc = to + step;
            const sc = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
            const rrx = Math.max(1, rxF * sc);
            const rry = Math.max(1, ryF * sc);
            for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
              for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
                if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
                  point(dx, Math.round(cyF + dy), zc, PAL.shellBasalt);
                }
              }
            }
          }
        }

        // Pronotum thorax: heavy bronze excavator ridge & flanking quartz crystal nubs
        if (isThorax) {
          rod(
            [
              [-9, 30.5, 13, 2.2],
              [0, 32.0, 15, 2.6],
              [9, 30.5, 13, 2.2],
            ],
            PAL.shellCopper
          );
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 10, 27, 11, 2.0],
                [s * 14.5, 33.5, 8.5, 1.1],
              ],
              (x, y, z) => shadeAmethystCrystal(x, y, z, true)
            );
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. CRYSTAL-CRUSTED DOMED ELYTRA (`elytron_L`, `elytron_R` on `abdomen`)
  //    Oblique erupting cluster of tall amethyst-violet & pale-cyan quartz spires
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex0 = s * 2;
    const ex1 = s * 19;
    part(
      `elytron_${side}`,
      'abdomen',
      [s * 6, 32, 4],
      [evenLo(Math.min(ex0, ex1) - 4), evenLo(22), evenLo(-28)],
      [Math.max(ex0, ex1) + 4, 50, 8],
      ({ point, rod }) => {
        // Thick bronze-and-basalt domed elytron armor plate
        for (let z = -23; z <= 5; z++) {
          const tz = (z + 23) / 28;
          const xOuter = Math.round(7 + Math.sin(tz * Math.PI) * 10.5);
          for (let xi = 2; xi <= xOuter; xi++) {
            const tx = (xi - 2) / Math.max(1, xOuter - 2);
            const archY = Math.round(34.5 - tx * tx * 7.5 - (1 - Math.sin(tz * Math.PI)) * 3.5);
            const x = s * xi;
            const isRim = xi >= xOuter - 1 || z <= -22;
            const col = isRim ? PAL.shellCopper : ((xi + z) & 2) === 0 ? PAL.shellBronze : PAL.shellBasalt;
            point(x, archY, z, col);
            point(x, archY + 1, z, isRim ? PAL.shellCopper : PAL.shellRust);
          }
        }

        // Signature oblique cluster of towering amethyst & pale-cyan quartz crystal spires!
        const crystalCluster = [
          // Main tall royal-amethyst pillar angling up, out, and back
          { pts: [[s * 5, 33, -4, 3.0], [s * 9.5, 41.0, -8.5, 2.3], [s * 12.5, 47.0, -12.0, 1.0]], cyan: false },
          // Secondary mid-flank amethyst spire
          { pts: [[s * 10, 31, -11, 2.5], [s * 15.5, 38.5, -16.0, 1.8], [s * 18.0, 43.0, -19.0, 0.8]], cyan: false },
          // Rear-angled amethyst spire
          { pts: [[s * 5, 31, -16, 2.3], [s * 8.0, 38.0, -22.0, 1.6], [s * 9.5, 42.0, -25.5, 0.7]], cyan: false },
          // Accent pale-cyan quartz crystal needles piercing through the amethyst base
          { pts: [[s * 9, 32, -2, 1.8], [s * 14.0, 39.5, -4.5, 0.8]], cyan: true },
          { pts: [[s * 4, 32, -10, 1.7], [s * 5.5, 40.5, -13.5, 0.7]], cyan: true },
        ];
        for (const { pts, cyan } of crystalCluster) {
          rod(pts, (x, y, z) => shadeAmethystCrystal(x, y, z, cyan));
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 3. HEAD: Heavy Armored Head, Pincer Mandibles & Glowing Amber Eyes (`head` on `thorax`)
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(BURROW_SECTIONS, 20, -1, 0.34, 2);
  part(
    'head',
    'thorax',
    [0, 20, 20],
    [evenLo(-13), evenLo(10), evenLo(Math.min(14, headPlug.from))],
    [13, 32, 43],
    ({ point, loft, rod, clear}) => {
      headPlug.draw(loft, PAL.shellBasalt);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks/tears)
      fillEllipsoid(point, 0, 18.5, 19.0, 10.6, 9.0, 7.6, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(BURROW_SECTIONS, 20, 38, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 38) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeBurrowHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Heavy rock-crushing pincer mandibles curving inward in front of the mouth
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 7.2, 19.5, 31.0, 2.3],
            [s * 9.0, 19.0, 36.5, 1.8],
            [s * 5.6, 19.0, 40.8, 1.1],
          ],
          (x, y, z) => (z >= 38 ? PAL.shovelEdge : PAL.shellBasalt)
        );
      }

      // Option B recessed eye socket cavity + solid dark backing + 1-vox brow overhang
      for (const _es of [-1, 1]) {
        for (let _ey = 22; _ey <= 24; _ey++) {
          for (let _ez = 28; _ez <= 29; _ez++) {
            for (let _ex = 7; _ex <= 8; _ex++) clear(_es * _ex, _ey, _ez);
            point(_es * 6, _ey, _ez, 0x111014);
          }
          point(_es * 7, _ey, 27, 0x111014);
        }
        for (let _ex = 7; _ex <= 8; _ex++) {
          for (let _ez = 28; _ez <= 29; _ez++) {
            point(_es * _ex, 25, _ez, 0x2d2b34, 'eyelid_skin');
          }
        }
      }
      // Orbital chitin brow/socket rim ('eyelid_skin') & luminous amber compound eyes ('eye_cornea')
      for (const s of [-1, 1]) {
        for (let bz = 26; bz <= 31; bz++) {
          for (let dx = 7; dx <= 8; dx++) {
            point(s * dx, 25, bz, PAL.shellBasalt, 'eyelid_skin');
            point(s * dx, 26, bz, PAL.shellBasalt, 'eyelid_skin');
            point(s * dx, 21, bz, PAL.shellBasalt, 'eyelid_skin');
            point(s * dx, 20, bz, PAL.shellBasalt, 'eyelid_skin');
          }
        }
        for (let dy = 0; dy <= 2; dy++) {
          for (let dx = 7; dx <= 8; dx++) {
            point(s * dx, 22 + dy, 28, PAL.eyeAmber, 'eye_cornea');
            point(s * dx, 22 + dy, 29, dy === 1 && dx === 8 ? PAL.eyeCore : PAL.eyeAmber, 'eye_cornea');
          }
        }
        point(s * 8, 24, 29, PAL.eyeGlint, 'eye_cornea');
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. ARTICULATED LOWER MANDIBLE / LABIUM (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-11), evenLo(10), evenLo(14)],
    [11, 24, 40],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-4.841, 18, 20, 4], [4.841, 18, 20, 4]], mouth.meta.gum);
      loft(BURROW_SECTIONS, jawHinge[2], 38, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 5. STOUT CURVED BURROWING SHOVEL-HORN (`horn` on `head`)
  // --------------------------------------------------------------------------
  part(
    'horn',
    'head',
    [0, 26, 30],
    [evenLo(-7), evenLo(24), evenLo(28)],
    [7, 41, 48],
    ({ rod }) => {
      // Broad forward-and-up curved rock-breaker horn with amethyst-veined tip
      rod(
        [
          [0, 26.0, 30.0, 3.6],
          [0, 28.0, 36.5, 3.0],
          [0, 32.5, 42.0, 2.3],
          [0, 37.5, 45.5, 1.3],
        ],
        (x, y, z) => (y >= 34 ? PAL.amethystBright : y >= 30 ? PAL.shellCopper : PAL.shellBasalt)
      );
      // Twin lateral horn chisel flanges
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 2.5, 29.0, 38.0, 1.4],
            [s * 4.8, 33.0, 42.5, 0.8],
          ],
          PAL.shovelEdge
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 6. TWIN CLUBBED CAVERN ANTENNAE (`antenna_L`, `antenna_R` on `head`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ax0 = s * 7;
    part(
      `antenna_${side}`,
      'head',
      [ax0, 21, 31],
      [evenLo(Math.min(ax0, s * 16) - 3), evenLo(19), evenLo(29)],
      [Math.max(ax0, s * 16) + 3, 27, 41],
      ({ point, rod }) => {
        rod(
          [
            [ax0, 21.0, 31.0, 1.1],
            [s * 12.0, 22.5, 35.0, 0.9],
            [s * 14.5, 23.5, 38.5, 0.8],
          ],
          PAL.shellCopper
        );
        for (let k = 0; k < 3; k++) {
          point(s * 14, 23 + k, 38, PAL.amethystGlow);
          point(s * 15, 23 + k, 39, PAL.quartzCyan);
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 7. SIX MULTI-SEGMENT BEETLE LEGS (strictly flush at y = 0):
  //    Front pair (`leg_L1`, `leg_R1`) = BROAD SERRATED SHOVEL-BLADE DIGGING FORELEGS
  //    Mid & Rear pairs (`leg_{L,R}{2,3}`) = STURDY BARBED BRACING LEGS
  // --------------------------------------------------------------------------
  const legSpecs = [
    { num: 1, parent: 'thorax', isShovel: true, zRoot: 14, zKnee: 20, zFoot: 25, xRoot: 13, xKnee: 24, xFoot: 29 },
    { num: 2, parent: 'abdomen', isShovel: false, zRoot: 0, zKnee: 0, zFoot: 0, xRoot: 15, xKnee: 27, xFoot: 32 },
    { num: 3, parent: 'abdomen', isShovel: false, zRoot: -14, zKnee: -19, zFoot: -24, xRoot: 13, xKnee: 24, xFoot: 29 },
  ];

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const { num, parent, isShovel, zRoot, zKnee, zFoot, xRoot, xKnee, xFoot } of legSpecs) {
      const xr = s * xRoot;
      const xk = s * xKnee;
      const xf = s * xFoot;

      part(
        `leg_${side}${num}_upper`,
        parent,
        [xr, 15, zRoot],
        [evenLo(Math.min(xr, xk) - 6), evenLo(8), evenLo(Math.min(zRoot, zKnee) - 6)],
        [Math.max(xr, xk) + 6, 23, Math.max(zRoot, zKnee) + 6],
        ({ rod }) => {
          const rThick = isShovel ? 3.5 : 3.0;
          rod(
            [
              [xr - s * 3, 15.5, zRoot, rThick + 0.3],
              [xr, 16.0, zRoot, rThick],
              [xk, 17.0, zKnee, rThick * 0.85],
            ],
            (x) => ((Math.abs(Math.round(x)) & 2) === 0 ? PAL.shellBronze : PAL.legDark)
          );
        }
      );

      part(
        `leg_${side}${num}_lower`,
        `leg_${side}${num}_upper`,
        [xk, 17, zKnee],
        [evenLo(Math.min(xk, xf) - 6), 0, evenLo(Math.min(zKnee, zFoot) - 6)],
        [Math.max(xk, xf) + 6, 20, Math.max(zKnee, zFoot) + 7],
        ({ point, rod }) => {
          const xm = Math.round((xk + xf) * 0.5);
          const zm = Math.round((zKnee + zFoot) * 0.5);
          rod(
            [
              [xk, 17.0, zKnee, isShovel ? 2.8 : 2.3],
              [xm, 9.0, zm, isShovel ? 2.6 : 2.0],
              [xf, 1.8, zFoot, isShovel ? 2.2 : 1.7],
            ],
            (x, y) => (y <= 4 ? PAL.clawBasalt : PAL.shovelBronze)
          );

          // Broad flat serrated shovel-blade excavating paddle on front pair (`leg_L1`, `leg_R1`)
          if (isShovel) {
            for (let y = 2; y <= 14; y++) {
              const t = (14 - y) / 12;
              const bx = Math.round(xk + (xf - xk) * t);
              const bz = Math.round(zKnee + (zFoot - zKnee) * t);
              for (let dz = -2; dz <= 2; dz++) {
                point(bx, y, bz + dz, PAL.shovelBronze);
                point(bx + s, y, bz + dz, PAL.shellCopper);
              }
              // Four sharp rock-cutting serrated shovel teeth along outer digging edge
              if (y === 3 || y === 6 || y === 9 || y === 12) {
                point(bx + s * 2, y, bz + 2, PAL.shovelEdge);
                point(bx + s * 3, y, bz + 3, PAL.shovelEdge);
                point(bx + s * 2, y - 1, bz + 2, PAL.shovelEdge);
              }
            }
          }

          // Grounded tarsal pad strictly flush at y = 0..1 (survives LOD1 step=2)
          for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              point(xf + dx, 0, zFoot + dz, PAL.clawBasalt);
              point(xf + dx, 1, zFoot + dz, PAL.shellCopper);
            }
          }
        }
      );
    }
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const MOTION_PROFILE = BURROW_BEETLE_MOTION_PROFILE;
export const MOTION_FIT = BURROW_BEETLE_MOTION_FIT;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '晶背掘地虫',
  nameEn: 'Crystal-Back Subterranean Burrow Beetle',
  lore: '在地下矿脉层啃噬岩壁的掘进巨甲虫，背壳簇生高纯度紫晶柱，使用鹤嘴镐或钝锤敲击背晶可收获完整晶簇并破防。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'arachnid',
  sizeTier: 'large',
  ecosystemBiome: 'underworld_deep_cavern',
  polityId: 'commonwealth_copperanvil',
  magicStoneTier: 'C',
  weaknessTag: 'pickaxe',
  dietCategory: 'lithovore',
  trophicTier: 3,
  circadianHabit: 'subterranean_aseasonal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'underworld_deep_cavern',
    'crystal_beetle',
    'creature_v3_2',
  ]),
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w7b_orig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
