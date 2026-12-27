/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_biolume_venomsilk_spider.js
 * Session 5 Phase 2 - Wave P2F33 Seat neon03:
 * `c11_mhb_mon_biolume_venomsilk_spider` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 荧光毒丝蛛 / Biolume Venom-Silk Cavern Spider.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Deep-cavern bioluminescent venom-silk spider lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` across a plump bulbous
 *   abdomen patterned with glowing cyan-emerald venom markings, articulated
 *   silk-spinning spinnerets (`spinneret`), and a midnight-indigo armored
 *   cephalothorax.
 * - Eight-eyed glowing ocelli cluster, articulated venom-dripping chelicerae,
 *   and pharyngeal oral apparatus sculpted via `oralSculpt`
 *   (`oral: mouth.meta`).
 * - Eight multi-jointed slender obsidian carapace legs
 *   (`leg_{L,R}{1..4}_upper -> leg_{L,R}{1..4}_lower`) with glowing emerald
 *   joint rings, all eight tarsi strictly grounded at `y = 0`
 *   (`groundOffsetY = 0`) and arachnid 4-corner `motionFit` (`preset: 'heavy'`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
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
      lashHex: '#221b18',
      eyelidHex: "#3b322e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#78f5e0",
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
        -0.1,
        0.02,
        0.12
      ],
      "max": [
        0,
        0.1,
        0.2
      ]
    },
    "center": [
      -0.06,
      0.06,
      0.16
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Compound",
    "irisHex": "#7dffcf",
    "eyelidHex": "#4b4f82",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7dffcf",
      "catchlightHex": "#ffffff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.02,
        0.02,
        0.12
      ],
      "max": [
        0.12,
        0.1,
        0.2
      ]
    },
    "center": [
      0.08,
      0.06,
      0.16
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Compound",
    "irisHex": "#7dffcf",
    "eyelidHex": "#4b4f82",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7dffcf",
      "catchlightHex": "#ffffff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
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


export const ASSET_ID = 'c11_mhb_mon_biolume_venomsilk_spider';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE = 0.02; // 20mm per voxel (~1.92m leg span, ~0.88m tall, ~1.72m deep)

/* ============================================================================
 * 1. Coherent Midnight-Indigo Carapace & Bioluminescent Venom-Emerald Palettes
 * ========================================================================== */

const CHITIN_INDIGO = paint('ashlar', 0x181c2b);
const CHITIN_DEEP = paint('ashlar', 0x10131f);
const CHITIN_SHEEN = paint('ashlar', 0x2b334d);
const VENTRAL_SLATE = paint('ashlar', 0x22283a);
const BIOLUME_CYAN = 0x2ef2c8;
const VENOM_EMERALD = 0x24d474;
const VENOM_DEEP = 0x127a52;
const SILK_GLOW = 0x8efce6;
const FANG_OBSIDIAN = paint('ashlar', 0x14161e);
const EYE_GLOW = 0x48ffd8;
const EYE_CORE = 0xd8fff6;

const ORAL_GUM = 0x3b2c4e;
const ORAL_PALATE = 0x4d3a64;
const ORAL_TONGUE = 0x26b888;

/* ============================================================================
 * 2. Arachnid Motion Profile, 4-Corner Ground Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: 0.15,
  nightGlow: 0.35,
  moodTint: 'amber_chitin',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0.02, 0.12]),
      max: Object.freeze([0, 0.1, 0.2]),
    }),
    center: Object.freeze([-0.06, 0.06, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Compound',
    irisHex: '#56f59a',
    eyelidHex: '#23254a',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.02, 0.02, 0.12]),
      max: Object.freeze([0.12, 0.1, 0.2]),
    }),
    center: Object.freeze([0.08, 0.06, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Compound',
    irisHex: '#56f59a',
    eyelidHex: '#23254a',
    nocturnal: true,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['web_weave', 'doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'heavy',
  eyeSockets: EYE_SOCKETS,
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.94,
  sway: 0.04,
  lateral: 0.044,
  counter: 0.05,
  tailLag: 0.54,
  crestLag: 0.22,
  breathHz: 0.44,
  breath: 0.008,
  curiosity: 0.24,
  windup: 0.22,
  strike: 0.1,
  recovery: 0.26,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_pounce',
  'attack_breath',
  'spider_web_drop',
  'spider_threat_rear',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Corner arachnid lower-leg knees sit at y = 26 voxels, tips strictly at y = 0 (-26 * 0.02 = -0.52m)
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower']),
      at: Object.freeze([Number((-16 * VOXEL_SIZE).toFixed(5)), Number((-29 * VOXEL_SIZE).toFixed(5)), Number((12 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower']),
      at: Object.freeze([Number((16 * VOXEL_SIZE).toFixed(5)), Number((-29 * VOXEL_SIZE).toFixed(5)), Number((12 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L4_upper', 'leg_L4_lower']),
      at: Object.freeze([Number((-16 * VOXEL_SIZE).toFixed(5)), Number((-28 * VOXEL_SIZE).toFixed(5)), Number((-14 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R4_upper', 'leg_R4_lower']),
      at: Object.freeze([Number((16 * VOXEL_SIZE).toFixed(5)), Number((-28 * VOXEL_SIZE).toFixed(5)), Number((-14 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((-2.0 * VOXEL_SIZE).toFixed(5)),
        Number((12 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'spinneret_tip',
      bone: 'spinneret',
      at: Object.freeze([
        0,
        Number((-1.0 * VOXEL_SIZE).toFixed(5)),
        Number((-6 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Spider Axial Profile (Plump Bulbous Abdomen -> Pedicel -> Cephalothorax)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-38, 22.0, 5.2, 5.0],
  [-30, 24.5, 13.8, 12.6],
  [-18, 25.5, 16.5, 14.5],
  [-6, 23.0, 12.2, 10.6],
  [2, 19.5, 4.4, 4.2],
  [10, 19.8, 10.2, 7.6],
  [20, 19.6, 9.6, 7.0],
  [27, 19.0, 6.8, 5.2],
  [33, 18.2, 4.2, 3.6],
]);

const MOUTH_LIP = (z) => 17.6 - Math.max(0, (z - 25) * 0.12);

function shadeBiolumeSpider(x, y, z, v, u) {
  // Ventral dark-slate sternum and underside
  if (v < -0.45) {
    return VENTRAL_SLATE(x, y, z);
  }
  // Bulbous abdomen glowing cyan-emerald bioluminescent chevron markings (z <= 0)
  if (z <= 0) {
    const chev = Math.abs((z + Math.round(Math.abs(x) * 0.75)) % 9);
    if (v > 0.12 && chev === 0 && Math.abs(x) <= 13) {
      return Math.abs(x) <= 5 ? BIOLUME_CYAN : VENOM_EMERALD;
    }
    if (v > 0.2 && chev === 1 && Math.abs(x) <= 11) {
      return VENOM_DEEP;
    }
    // Glowing dorsal central hourglass dot
    if (v > 0.65 && Math.abs(x) <= 2 && Math.abs(z + 20) <= 5) {
      return BIOLUME_CYAN;
    }
    return ((x + z) & 2) === 0 ? CHITIN_DEEP(x, y, z) : CHITIN_INDIGO(x, y, z);
  }
  // Cephalothorax armored midnight carapace with subtle emerald chevron ribs
  if (v > 0.45 && Math.abs(x) <= 2 && (z % 4 === 0)) {
    return VENOM_EMERALD;
  }
  return v > 0.3 ? CHITIN_SHEEN(x, y, z) : CHITIN_INDIGO(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes & Slender Multi-Joint Arachnid Legs)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn, mat = 'scale') {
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
            const res = shadeFn(px, py, pz, t);
            if (res == null) continue;
            if (Array.isArray(res)) point(px, py, pz, res[0], res[1]);
            else point(px, py, pz, res, mat);
          }
        }
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Biolume Venom-Silk Spider Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 17.4, 23],
    lip: MOUTH_LIP,
    tip: 33,
    skin: shadeBiolumeSpider,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across cephalothorax <-> abdomen and cephalothorax <-> head
  const cephToAbdPlug = loftSocketPlug(BODY_PROFILE, 2, -1, 0.2, 2);
  const abdToCephPlug = loftSocketPlug(BODY_PROFILE, 2, 1, 0.2, 2);
  const cephToHeadPlug = loftSocketPlug(BODY_PROFILE, 22, 1, 0.2, 2);
  const headToCephPlug = loftSocketPlug(BODY_PROFILE, 22, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'arachnid', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isScuttle = clip === 'walk' || clip === 'run' || clip === 'prowl' || clip === 'backstep';
      const isStrike = clip === 'attack' || clip === 'attack_bite' || clip === 'attack_pounce';
      const isWeb = clip === 'attack_breath' || clip === 'special';
      const freq = clip === 'run' ? 9.5 : 5.4;

      if (n.name === 'abdomen') {
        n.rotation.x += isWeb
          ? 0.28 + 0.1 * Math.sin(t * 8.0)
          : 0.05 * Math.sin(t * 2.2);
      } else if (n.name === 'spinneret') {
        n.rotation.y += (isWeb ? 0.35 : 0.08) * Math.sin(t * (isWeb ? 12.0 : 2.6));
      } else if (n.name === 'jaw') {
        n.rotation.x += isStrike || clip === 'roar'
          ? 0.44 * (0.5 + 0.5 * Math.sin(t * 7.8))
          : 0.06 * (0.5 + 0.5 * Math.sin(t * 2.2));
      } else if (n.name.startsWith('leg_')) {
        const isRight = n.name.includes('_R');
        const idx = Number(n.name.charAt(5)) || 1;
        const s = isRight ? 1 : -1;
        // Classic alternating tetrapod wave gait across 8 arachnid legs
        const phase = t * freq + idx * 1.15 + (isRight ? Math.PI : 0);
        if (n.name.endsWith('_upper')) {
          if (isStrike && idx === 1) {
            // Rear up front legs menacingly on strike
            n.rotation.z -= s * 0.55;
            n.rotation.y += s * 0.3 * Math.sin(t * 7.0);
          } else if (isScuttle) {
            n.rotation.y += s * 0.22 * Math.sin(phase);
            n.rotation.z -= s * 0.18 * Math.max(0, Math.cos(phase));
          }
        } else if (n.name.endsWith('_lower') && isScuttle) {
          n.rotation.z += s * 0.16 * Math.max(0, Math.cos(phase));
        }
      }
    },
  });


  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return builder.bone(name, parent, pivot);
      return builder.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'scale',
        );
        return sculptFn(g);
      });
    },
  };

  function sculptorWithMat(r) {
    r.bone('root', null, [0, 0, 0]);
    return (name, parent, pivot, lo, hi, draw, defaultMat = 'scale') => {
      const dims = lo.map((n, i) => hi[i] - n + 1);
      r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
        const [a, b, c] = lo;
        const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
        const point = (x, y, z, color, mat = defaultMat) => {
          const hex = typeof color === 'function' ? color(x, y, z) : color;
          if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, safeMat(mat));
        };
        const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
        const rod = (nodes, color, mat = defaultMat) => g.sculptTaperedSpine(
          nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
          { color: typeof color === 'number' ? color : 0x181c2b, matKey: safeMat(mat), stepsPerSeg: 44 },
        );
        function loft(profile, start, end, shade, mat = defaultMat) {
          const mk = safeMat(mat);
          for (let z = start; z <= end; z++) {
            const [cy, rx, ry] = profile(z);
            for (let x = -Math.floor(rx); x <= rx; x++) {
              const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
              for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
                const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
                if (res == null) continue;
                if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
                else point(x, y, z, res, mk);
              }
            }
          }
        }
        draw({ point, rod, loft, clear });
      });
    };
  }

  const add = sculptorWithMat(semRig);
  const shadeBiolumeMat = (x, y, z, v, u) => {
    const c = shadeBiolumeSpider(x, y, z, v, u);
    if (c === BIOLUME_CYAN || c === VENOM_EMERALD || c === SILK_GLOW) return [c, 'emissive_rune'];
    return [c, 'scale'];
  };

  // 1. Cephalothorax (Root Hub Supporting All 8 Arachnid Legs)
  add('cephalothorax', 'root', [0, 19, 13], [-12, 11, 0], [12, 29, 25], ({ loft }) => {
    loft(BODY_PROFILE, 2, 22, shadeBiolumeMat);
    cephToAbdPlug.draw(loft, CHITIN_INDIGO);
    cephToHeadPlug.draw(loft, CHITIN_INDIGO);
  });

  // 2. Bulbous Bioluminescent Venom-Patterned Abdomen
  add('abdomen', 'cephalothorax', [0, 20, 2], [-18, 10, -40], [18, 42, 5], ({ point, loft }) => {
    loft(BODY_PROFILE, -38, 2, shadeBiolumeMat);
    abdToCephPlug.draw(loft, CHITIN_INDIGO);
    // Glowing dorsal venom pustules along posterior abdomen ridge
    for (const [px, py, pz] of [
      [-6, 36, -16],
      [6, 36, -16],
      [-5, 35, -26],
      [5, 35, -26],
      [0, 38, -21],
    ]) {
      point(px, py, pz, BIOLUME_CYAN, 'emissive_rune');
      point(px, py + 1, pz, SILK_GLOW, 'emissive_rune');
    }
  });

  // 3. Articulated Silk-Spinning Spinnerets (`spinneret`) at Abdomen Tip
  add('spinneret', 'abdomen', [0, 21, -38], [-6, 16, -46], [6, 26, -36], ({ point }) => {
    for (const [ox, oy] of [
      [-3, 21],
      [3, 21],
      [0, 19],
    ]) {
      fillTaperedTube(point, ox * 0.5, oy, -37, ox, oy - 1, -44, 1.8, 0.9, (x, y, z, t) =>
        t > 0.72 ? [SILK_GLOW, 'emissive_rune'] : t > 0.4 ? [BIOLUME_CYAN, 'silk'] : [CHITIN_SHEEN(x, y, z), 'scale'],
      );
    }
  });

  // 4. Head: 8-Eyed Glowing Ocelli Cluster, Venom Chelicerae & Pedipalps
  add('head', 'cephalothorax', [0, 19, 22], [-10, 12, 20], [10, 26, 38], ({ point, loft, clear}) => {
    loft(BODY_PROFILE, 22, 33, mouth.upper);
    mouth.dentition({ point }, true);
    headToCephPlug.draw(loft, CHITIN_INDIGO);

      // Option B recessed eye socket cavity + solid dark backing + 1-vox brow overhang
      for (const _es of [-1, 1]) {
        for (let _ey = 20; _ey <= 22; _ey++) {
          for (let _ez = 28; _ez <= 31; _ez++) {
            for (let _ex = 2; _ex <= 5; _ex++) clear(_es * _ex, _ey, _ez);
            point(_es * 1, _ey, _ez, 0x111014);
          }
          point(_es * 2, _ey, 27, 0x111014);
        }
        for (let _ex = 2; _ex <= 5; _ex++) {
          for (let _ez = 28; _ez <= 31; _ez++) {
            point(_es * _ex, 23, _ez, 0x4b4f82, 'eyelid_skin');
          }
        }
      }
    // Eight glowing cyan-emerald spider ocelli arranged in twin arcs
    for (const sx of [-1, 1]) {
      // Orbital chitin brow/socket rim ('eyelid_skin') & 8 glowing ocelli ('eye_cornea')
      for (let z = 28; z <= 31; z++) {
        for (let dx = 1; dx <= 5; dx++) {
          point(sx * dx, 23, z, dx % 2 === 0 ? 0x4b4f82 : CHITIN_INDIGO(sx * dx, 23, z), 'eyelid_skin');
        }
      }
      // Wave-16C: TRUE 8 glossy obsidian arachnid ocelli (ZERO horizontal bars)
      const ocelliSpec = [
        { x: 1.5, y: 20.5, z: 31, glint: 0xffffff },
        { x: 3.5, y: 20.5, z: 30, glint: 0x7dffcf },
        { x: 2.5, y: 22.5, z: 29, glint: 0x56f59a },
        { x: 5.0, y: 21.5, z: 28, glint: 0x7dffcf },
      ];
      for (const oc of ocelliSpec) {
        const ox = Math.round(sx * oc.x);
        const oy = Math.round(oc.y);
        const oz = Math.round(oc.z);
        point(ox, oy, oz - 1, 0x090b10, 'eyelid_skin');
        point(ox, oy, oz, 0x0f191a, 'eye_cornea');
        point(ox, oy, oz + 1, oc.glint, 'eye_cornea');
        point(ox, oy + 1, oz + 1, oc.glint, 'eye_cornea');
      }
      // Sculpted lateral prosoma bioluminescent rim crest via sweepTransportTube
      __w16cSweep(point, [
        [sx * 5.8, 22.0, 26, 0.95],
        [sx * 6.8, 21.0, 21, 1.05],
        [sx * 6.0, 19.8, 16, 0.9],
      ], VENOM_EMERALD, 'emissive_rune');

      // Curved venom-dripping obsidian chelicerae fangs
      fillTaperedTube(point, sx * 3, 18, 32, sx * 4, 14, 35, 1.8, 0.8, (x, y, z, t) =>
        t > 0.68 ? [BIOLUME_CYAN, 'emissive_rune'] : [FANG_OBSIDIAN(x, y, z), 'scale'],
      );

      // Forward sensory pedipalps
      fillTaperedTube(point, sx * 6, 18, 28, sx * 8, 17, 36, 1.4, 0.9, (x, y, z, t) =>
        t > 0.75 ? [VENOM_EMERALD, 'emissive_rune'] : [CHITIN_SHEEN(x, y, z), 'scale'],
      );
    }
    // Strictly interior oral roof vault (z=29..30) & throat bulkhead (z=27..28), enclosed by solid chitin
    for (let z = 27; z <= 28; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 15; y <= 20; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 29; z <= 30; z++) {
      for (let y = 16; y <= 20; y++) clear(0, y, z);
      point(0, 21, z, ORAL_PALATE);
      for (const sx of [-1, 1]) {
        for (let y = 16; y <= 19; y++) clear(sx, y, z);
        point(sx, 20, z, ORAL_PALATE);
        for (let y = 16; y <= 17; y++) clear(sx * 2, y, z);
        point(sx * 2, 18, z, ORAL_GUM);
      }
    }
  });

  // 5. Jaw: Articulated Lower Labium & Venom Atrium
  add('jaw', 'head', [0, 17, 23], [-5, 13, 22], [5, 19, 34], ({ point, rod, loft, clear }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w16cSweep(point, [[-1.713, 17.4, 23, 3], [1.713, 17.4, 23, 3]], mouth.meta.gum);
    loft(BODY_PROFILE, 23, 33, mouth.lower);
    mouth.dentition({ point }, false);
    // Strictly interior tongue trough (z=29..30, x=-2..2), enclosed by solid ventral chitin & z=31..33 tip
    for (let z = 29; z <= 30; z++) {
      for (let y = 16; y <= 18; y++) clear(0, y, z);
      point(0, 15, z, ORAL_TONGUE);
      point(0, 14, z, VENTRAL_SLATE(0, 14, z));
      for (const sx of [-1, 1]) {
        for (let y = 17; y <= 18; y++) clear(sx, y, z);
        point(sx, 16, z, ORAL_TONGUE);
        point(sx, 14, z, VENTRAL_SLATE(sx, 14, z));
        point(sx * 2, 18, z, ORAL_GUM);
      }
    }
  });

  // 6. Eight Multi-Jointed Slender Obsidian Carapace Legs (All Grounded Strictly at y = 0)
  const legPairs = [
    { idx: 1, hipZ: 20, kneeX: 28, kneeY: 29, kneeZ: 30, footX: 44, footZ: 42 },
    { idx: 2, hipZ: 16, kneeX: 32, kneeY: 29, kneeZ: 18, footX: 49, footZ: 22 },
    { idx: 3, hipZ: 12, kneeX: 32, kneeY: 28, kneeZ: 4, footX: 49, footZ: -2 },
    { idx: 4, hipZ: 8, kneeX: 28, kneeY: 28, kneeZ: -12, footX: 44, footZ: -26 },
  ];

  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    for (const lp of legPairs) {
      const hx = sx * 9;
      const kx = sx * lp.kneeX;
      const fx = sx * lp.footX;

      // 6a. Upper arching femur rising high above the carapace with glowing emerald knee ring
      add(
        `leg_${sideName}${lp.idx}_upper`,
        'cephalothorax',
        [hx, 18, lp.hipZ],
        [Math.min(hx, kx) - 3, 15, Math.min(lp.hipZ, lp.kneeZ) - 3],
        [Math.max(hx, kx) + 3, lp.kneeY + 4, Math.max(lp.hipZ, lp.kneeZ) + 3],
        ({ point }) => {
          fillTaperedTube(point, hx, 18, lp.hipZ, kx, lp.kneeY, lp.kneeZ, 2.3, 1.7, (x, y, z, t) =>
            t > 0.85 ? BIOLUME_CYAN : t > 0.72 ? VENOM_EMERALD : CHITIN_INDIGO(x, y, z),
            'scale',
          );
        },
      );

      // 6b. Lower slender tibia-tarsus descending steeply to sharp ground claw at y = 0
      add(
        `leg_${sideName}${lp.idx}_lower`,
        `leg_${sideName}${lp.idx}_upper`,
        [kx, lp.kneeY, lp.kneeZ],
        [Math.min(kx, fx) - 3, 0, Math.min(lp.kneeZ, lp.footZ) - 3],
        [Math.max(kx, fx) + 3, lp.kneeY + 3, Math.max(lp.kneeZ, lp.footZ) + 3],
        ({ point }) => {
          fillTaperedTube(point, kx, lp.kneeY, lp.kneeZ, fx, 0, lp.footZ, 1.7, 0.9, (x, y, z, t) => {
            if (t > 0.42 && t < 0.54) return VENOM_EMERALD;
            if (y <= 1) return FANG_OBSIDIAN(x, y, z);
            return CHITIN_DEEP(x, y, z);
          }, 'scale');
          // Guarantee clean 2-vox y = 0..1 tarsus claw contact across both LOD0 and LOD1
          for (let dx = -1; dx <= 1; dx++) {
            point(fx + dx, 0, lp.footZ, FANG_OBSIDIAN(fx + dx, 0, lp.footZ), 'scale');
            point(fx + dx, 1, lp.footZ, CHITIN_SHEEN(fx + dx, 1, lp.footZ), 'scale');
          }
        },
      );
    }
  }

  const handle = builder.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec = 1 / 60) => {
    const ok = baseAnimate(timeSec, action, dtSec);
    if (action === 'web_weave') {
      const w = Math.sin(timeSec * 5.0);
      if (handle.joints?.abdomen) handle.joints.abdomen.rotation.x += 0.16;
      if (handle.joints?.spinneret) handle.joints.spinneret.rotation.y += 0.30 * w;
    }
    return ok;
  };
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 2.0,
  height: 0.82,
  depth: 1.8,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.9, y: 0.8, z: 1.75 }),
    offset: Object.freeze({ x: 0, y: 0.4, z: 0 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 100000,
  maxTriangles: 72000,
  maxDrawCalls: 28,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([1.85, 1.25, 1.85]),
  targetOffset: Object.freeze([0, 0.38, 0]),
  fov: 36,
});

export const CREATURE_META = Object.freeze({
  ecosystemBiome: 'underworld_deep_cavern',
  polityId: 'marches_ironthorn',
  sizeTier: 'large',
  bodySizeM: 1.85,
  rigCategory: 'arachnid',
  habitatMedium: 'terrestrial',
  dietCategory: 'carnivore',
  sculptMode: 'carapace_arthropod',
});

function _w8aOrig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w8aOrig_createInstance(config = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    packId: PACK_ID,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    category: ASSET_ENTRY.category,
    subCategory: ASSET_ENTRY.subCategory,
    bounds: DEFAULT_BOUNDS,
    colliders: COLLIDERS,
    config,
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
  name: '荧光毒丝蛛',
  nameEn: 'Biolume Venom-Silk Cavern Spider',
  lore: '在幽暗竖井顶部张挂青绿荧光蛛网的八足猎手，喷射黏丝束缚猎物后注入麻痹毒素，举火烧毁丝网即可断其退路。',
  category: 'creature',
  subCategory: 'arachnid_monster',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'c11_mh_mid_tier_beasts',
    'spider',
    'arachnid',
    'biolume',
    'cavern',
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
