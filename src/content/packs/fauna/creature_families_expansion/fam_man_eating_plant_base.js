/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_man_eating_plant_base.js
 * Session 5 Phase 4 - Wave P4F08 (Man-Eating Plant Base / Marsh Flytrap).
 *
 * Implements the V3.2 Mastercraft articulated serpentine-flora model for the
 * man-eating plant family (`man_eating_plant` / `cfam_man_eating_plant_base`):
 * coiled root-bulb base rooted flush at y = 0, thorny S-curved green stalk,
 * broad radiating serrated marsh leaves, twin articulated strangling vine whips
 * (L = -X, R = +X), and a giant crimson spotted flytrap maw with white serrated
 * fangs sculpted directly in voxels (pure voxel-sculpted maw without condyle helpers).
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
import { sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "botanical_treant_mandrake",
  archetype: "amorphous_slime",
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
      eyelidHex: "#2d4a26",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#98e048",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;
export const EYELESS_REASON = "botanical_predator";
export const eyelessReason = EYELESS_REASON;

export const EYE_SOCKETS = Object.freeze([]);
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


export const ASSET_ID = 'cfam_man_eating_plant_base';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.022;

const RANKS = Object.freeze(['common', 'blooming']);
const FORMS = Object.freeze(['base', 'thorny_vines']);
const COATS = Object.freeze([null, 'nightshade_violet']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'man_eating_plant',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

const ORAL_META = Object.freeze({
  back: 4,
  tip: 23,
  lipY: 59,
  throat: 0x561428,
  palate: 0x7c1624,
  tongue: 0xa8f038,
  gum: 0xb82432,
  teeth: 0xf4f0e4,
  baleen: false,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  eyeless: true,
  nocturnalDilate: 0.0,
  nightGlow: 0.0,
  moodTint: 'none',
});
export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'serpentine',
  bendSign: 1,
  attackStyle: 'tongue_snap',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sun_bask']),
  archetype: 'serpentine',
  idle: 'coil',
  strideHz: 1.46,
  sway: 0.082,
  lateral: 0,
  counter: 0.070,
  crestLag: 0.34,
  tailLag: 0.44,
  breathHz: 0.46,
  breath: 0.018,
  curiosity: 0.26,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.44,
});


export const INTELLIGENCE_TIER = 'Instinct';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'man_eating_plant',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'man_eating_plant', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'man_eating_plant', rank: 'common', specialty: null, form: 'thorny_vines', regional: null }),
    Object.freeze({ familyId: 'man_eating_plant', rank: 'blooming', specialty: null, form: 'base', regional: 'nightshade_violet' }),
    Object.freeze({ familyId: 'man_eating_plant', rank: 'blooming', specialty: null, form: 'thorny_vines', regional: 'nightshade_violet' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'man_eating_plant',
  speciesId: 'man_eating_plant',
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
      look: Object.freeze({ familyId: 'man_eating_plant', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Carnivorous marsh flytrap rooted on a coiled root-bulb base with thorny green stalk, broad serrated marsh leaves, twin strangling vine whips, and a giant scarlet spotted maw lined with white serrated teeth.',
    }),
    Object.freeze({
      key: 'common_thorny_vines_plain',
      look: Object.freeze({ familyId: 'man_eating_plant', rank: 'common', specialty: null, form: 'thorny_vines', regional: null }),
      structuralSummary: 'Heavier barbed purple thorns bristling along the stalk and twin strangling whip tendrils.',
    }),
    Object.freeze({
      key: 'blooming_base_nightshade_violet',
      look: Object.freeze({ familyId: 'man_eating_plant', rank: 'blooming', specialty: null, form: 'base', regional: 'nightshade_violet' }),
      structuralSummary: 'Deep-forest nightshade violet trap petals with pale cream spots and wider flaring calyx sepals.',
    }),
    Object.freeze({
      key: 'blooming_thorny_vines_nightshade_violet',
      look: Object.freeze({ familyId: 'man_eating_plant', rank: 'blooming', specialty: null, form: 'thorny_vines', regional: 'nightshade_violet' }),
      structuralSummary: 'Full blooming nightshade violet predator with barbed strangling vines and glistening acid-nectar gullet.',
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'man_eating_plant',
    rank: rawLook.rank === 'blooming' ? 'blooming' : 'common',
    specialty: null,
    form: rawLook.form === 'thorny_vines' ? 'thorny_vines' : 'base',
    regional: rawLook.regional === 'nightshade_violet' ? 'nightshade_violet' : null,
  };
}

function makePalette() {
  return {
    rootEarth: paint('ashlar', 0x3b2d22),
    bulbBark: paint('timber', 0x4e4228),
    stemGreen: paint('fur', 0x386e2e),
    stemDark: paint('fur', 0x244a1e),
    leafLush: paint('fur', 0x4c8c32),
    leafEdge: paint('fur', 0x6ea838),
    thornPurple: paint('ashlar', 0x5c2444),
    petalCrimson: paint('glaze', 0xb82432),
    petalDark: paint('glaze', 0x7c1624),
    petalViolet: paint('glaze', 0x7a2468),
    spotCream: paint('plaster', 0xf2e4b8),
    toothWhite: paint('plaster', 0xf4f0e4),
    mawThroat: paint('glaze', 0x561428),
    nectarGlow: paint('glaze', 0xa8f038),
  };
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn, mat) {
  const sx = Math.floor(Math.min(x0, x1));
  const ex = Math.ceil(Math.max(x0, x1));
  const sy = Math.floor(Math.min(y0, y1));
  const ey = Math.ceil(Math.max(y0, y1));
  const sz = Math.floor(Math.min(z0, z1));
  const ez = Math.ceil(Math.max(z0, z1));
  for (let x = sx; x <= ex; x += 1) {
    for (let y = sy; y <= ey; y += 1) {
      for (let z = sz; z <= ez; z += 1) {
        const res = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        if (res == null || res === 0) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1] ?? mat);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.22], ry: [-0.36, 0.36], rz: [-0.22, 0.22] }),
    torso: jointLimits('torso', false, { rx: [-0.36, 0.42], ry: [-0.46, 0.46], rz: [-0.34, 0.34], bend: 0.48 }),
    neck: jointLimits('neck', false, { rx: [-0.42, 0.48], ry: [-0.52, 0.52], rz: [-0.36, 0.36], bend: 0.54 }),
    head: jointLimits('head', false, { rx: [-0.40, 0.46], ry: [-0.56, 0.56], rz: [-0.30, 0.30], bend: 0.56 }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.72], ry: [0, 0], rz: [0, 0] }),
    vine_L_upper: jointLimits('vine_L_upper', false, { rx: [-0.88, 0.88], ry: [-0.72, 0.72], rz: [-0.78, 0.54] }),
    vine_L_lower: jointLimits('vine_L_lower', false, { rx: [-0.96, 0.76], ry: [-0.66, 0.66], rz: [-0.64, 0.64] }),
    vine_R_upper: jointLimits('vine_R_upper', false, { rx: [-0.88, 0.88], ry: [-0.72, 0.72], rz: [-0.54, 0.78] }),
    vine_R_lower: jointLimits('vine_R_lower', false, { rx: [-0.96, 0.76], ry: [-0.66, 0.66], rz: [-0.64, 0.64] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'gel',
    contacts: [
      { id: 'base', chain: ['pelvis'], at: [0, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'hand_r', bone: 'vine_R_lower', at: [10 * vs, 4 * vs, 10 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'hand_l', bone: 'vine_L_lower', at: [-10 * vs, 4 * vs, 10 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'back_high', bone: 'torso', at: [0, 20 * vs, -8 * vs], up: [0, 1, 0], forward: [0, 0, -1] },
      { id: 'head_top', bone: 'head', at: [0, 18 * vs, 6 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyPlantMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Serpentine stalk sway & lashing twin strangling vines
  const lash = a === 'death' ? 0 : (a === 'attack' || a === 'attack_bite' || a === 'special') ? 0.42 : 0.16;
  if (n.name === 'vine_L_upper') n.rotation.y += lash * Math.sin(t * 3.6);
  if (n.name === 'vine_R_upper') n.rotation.y -= lash * Math.sin(t * 3.6 + 0.6);
  if (n.name === 'vine_L_lower') n.rotation.x += lash * 0.8 * Math.cos(t * 4.0);
  if (n.name === 'vine_R_lower') n.rotation.x += lash * 0.8 * Math.cos(t * 4.0 + 0.6);

  if (a === 'attack' || a === 'attack_bite') {
    const snap = Math.max(0, Math.sin(t * 6.4));
    if (n.name === 'torso') n.rotation.x += 0.24 * snap;
    if (n.name === 'neck') n.rotation.x += 0.30 * snap;
    if (n.name === 'jaw') n.rotation.x += 0.64 * snap;
  } else if (a === 'roar' || a === 'special') {
    const gape = 0.5 + 0.5 * Math.sin(t * 4.4);
    if (n.name === 'neck') n.rotation.x -= 0.22 * gape;
    if (n.name === 'jaw') n.rotation.x += 0.68 * gape;
  } else if (a === 'sleep') {
    // Coiled dormant bud posture
    if (n.name === 'torso') n.rotation.x += 0.20;
    if (n.name === 'head') n.rotation.x += 0.26;
  }
}

function buildManEatingPlantRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isBlooming = look.rank === 'blooming';
  const isThorny = look.form === 'thorny_vines';
  const isViolet = look.regional === 'nightshade_violet';

  const pal = makePalette();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const primaryPetal = isViolet ? pal.petalViolet : pal.petalCrimson;

  const petalShader = (x, y, z) => {
    // Pale cream-yellow flytrap spots dotting outer crimson/violet dome
    const h = Math.abs(x * 7 + y * 13 + z * 11) % 19;
    if (h === 0 || h === 1) return pal.spotCream(x, y, z);
    if (z < 6 || y < 56) return pal.petalDark(x, y, z);
    return primaryPetal(x, y, z);
  };

  const leafShader = (x, y, z) => {
    const edge = ((Math.abs(x) + Math.abs(z)) % 4 === 0);
    if (edge) return pal.leafEdge(x, y, z);
    return y < 6 ? pal.stemDark(x, y, z) : pal.leafLush(x, y, z);
  };

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    id,
    VOXEL_SIZE,
    'serpentine',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      rooted: true,
      oral: ORAL_META,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyPlantMotion,
    },
  );

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return r.bone(name, parent, pivot);
      return r.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'foliage',
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });

  // 1. PELVIS ([0, 0, 0]) - Coiled Root-Bulb Base Flush at Y = 0 & Four Broad Radiating Serrated Marsh Leaves
  part('pelvis', 'root', [0, 0, 0], [-22, 0, -22], [22, 18, 22], ({ point, rod }) => {
    // Wide swollen root-bulb base firmly rooted at y = 0..14 (guarantees min.y === 0 on LOD0 & LOD1)
    box(point, -12, 0, -12, 12, 12, 12, (x, y, z) => {
      const r2 = Math.hypot(x, z);
      const maxR = 11.5 - y * 0.45;
      if (r2 > maxR) return null;
      if (y <= 2) return [pal.rootEarth(x, y, z), 'soil'];
      if (y <= 6) return [pal.bulbBark(x, y, z), 'timber'];
      return [pal.stemDark(x, y, z), 'foliage'];
    });

    // Six coiled surface roots gripping the marsh humus at y = 0..3
    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2 + 0.25;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      rod(
        [
          [ca * 7, 5, sa * 7, 2.6],
          [ca * 13, 2, sa * 13, 2.0],
          [ca * 17, 0.8, sa * 17, 1.4],
        ],
        pal.rootEarth,
      );
    }

    // Four broad serrated marsh leaves radiating diagonally outward (solid 2-3 voxels thick)
    for (const [dx, dz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      for (let t = 6; t <= 19; t += 1) {
        const cx = Math.round(dx * t);
        const cz = Math.round(dz * t);
        const cy = Math.round(9 + Math.sin(((t - 6) / 13) * Math.PI) * 5);
        const w = Math.round(2.5 + Math.sin(((t - 6) / 13) * Math.PI) * 3.0);
        // Serrated margin notch every 3 voxels
        const serrate = t % 3 === 0 ? 1 : 0;
        box(point, cx - w - serrate, cy - 1, cz - w, cx + w, cy + 1, cz + w + serrate, leafShader);
      }
    }
  });

  // 2. TORSO ([0, 14, 0]) - Thick S-Curved Thorny Green Stalk & Elevated Marsh Fronds
  part('torso', 'pelvis', [0, 14, 0], [-14, 10, -12], [14, 42, 12], ({ point, rod }) => {
    rod(
      [
        [0, 10, 0, 6.2],
        [0, 22, -2.5, 5.4],
        [0, 31, -3.5, 5.0],
        [0, 40, -2.0, 4.8],
      ],
      (x, y, z) => (z < -4 ? pal.stemDark(x, y, z) : pal.stemGreen(x, y, z)),
    );
    // Sharp recurved purple thorns bristling up the stalk
    const thornStep = isThorny ? 4 : 6;
    for (let y = 18; y <= 36; y += thornStep) {
      box(point, -6, y, -3, -4, y + 2, -1, pal.thornPurple);
      box(point, 4, y + 2, -3, 6, y + 4, -1, pal.thornPurple);
      box(point, -1, y + 1, 2, 1, y + 3, 5, pal.thornPurple);
    }
  });

  // 3. TWIN ARTICULATED STRANGLING WHIP-VINE TENDRILS (L = -X, R = +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    part(`vine_${side}_upper`, 'torso', [s * 4, 27, -2], [s * 4 - 16, 20, -8], [s * 4 + 16, 42, 14], ({ point, rod }) => {
      rod(
        [
          [s * 1.5, 27.0, -2.5, 3.2],
          [s * 11.0, 31.0, 3.5, 2.6],
          [s * 18.0, 36.0, 8.0, 2.3],
        ],
        pal.stemGreen,
      );
      // Barbed purple thorns along whip vine
      box(point, s * 12 - 1, 32, 3, s * 12 + 1, 35, 5, pal.thornPurple);
      if (isThorny) {
        box(point, s * 15 - 1, 34, 6, s * 15 + 1, 37, 8, pal.thornPurple);
      }
    });

    part(`vine_${side}_lower`, `vine_${side}_upper`, [s * 18, 36, 8], [s * 18 - 14, 24, 2], [s * 18 + 14, 50, 22], ({ point, rod }) => {
      rod(
        [
          [s * 15.5, 34.5, 6.5, 2.4],
          [s * 18.0, 36.0, 8.0, 2.2],
          [s * 24.0, 41.0, 14.0, 1.8],
          [s * 21.0, 46.0, 18.0, 1.5],
          [s * 17.0, 43.0, 17.0, 1.2],
        ],
        (x, y, z) => (z > 15 ? pal.leafEdge(x, y, z) : pal.stemGreen(x, y, z)),
      );
      // Sharp thorn barb near curling whip tip
      box(point, s * 24 - 1, 41, 14, s * 24 + 1, 43, 16, pal.thornPurple);
    });
  }

  // 4. NECK ([0, 38, -2]) - Sinuous Upper Stalk & Flared Green Sepal Calyx Collar
  part('neck', 'torso', [0, 38, -2], [-12, 34, -10], [12, 62, 12], ({ point, rod }) => {
    rod(
      [
        [0, 35, -2.5, 5.0],
        [0, 47, 1.0, 4.4],
        [0, 58, 5.5, 5.0],
      ],
      pal.stemGreen,
    );
    // Flared leafy sepal calyx petals cradling the giant flower head
    const calyxReach = isBlooming ? 11 : 9;
    for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [-0.7, -0.7], [0.7, -0.7]]) {
      rod(
        [
          [0, 55, 5, 2.2],
          [dx * calyxReach, 52, 5 + dz * calyxReach, 1.8],
        ],
        pal.leafLush,
      );
    }
    box(point, -2, 46, -2, 2, 48, 0, pal.thornPurple);
  });

  // 5. HEAD ([0, 56, 6]) - Giant Open Scarlet-Spotted Flytrap Upper Jaw & Jagged White Fangs (Direct Voxels)
  part('head', 'neck', [0, 56, 6], [-15, 51, -5], [15, 80, 26], ({ point }) => {
    // Calyx base socket & rear jaw-hinge enclosure (prevents neck split & jaw_hinge_throat_tear)
    box(point, -6, 52, 0, 6, 63, 5, (x, y, z) => {
      if (z >= 2 && Math.abs(x) <= 5 && y >= 54) return ORAL_META.throat;
      return pal.stemDark(x, y, z);
    });

    // Vaulted scarlet-crimson spotted upper flytrap dome (open underside forming cavernous mouth!)
    for (let z = -3; z <= 24; z += 1) {
      const u = (z + 3) / 27;
      const rx = Math.round(5.5 + Math.sin(u * Math.PI) * 8.0);
      const ry = Math.round(4.5 + Math.sin(u * Math.PI) * 9.5);
      const baseY = 60 + Math.round(u * 4);
      for (let x = -rx; x <= rx; x += 1) {
        const nx = x / Math.max(1, rx);
        const domeH = Math.round(ry * Math.sqrt(Math.max(0, 1 - nx * nx)));
        for (let dy = 0; dy <= domeH; dy += 1) {
          const y = baseY + dy;
          const isShell = dy >= domeH - 3 || Math.abs(x) >= rx - 2 || z <= 3 || z >= 22;
          if (isShell) {
            point(x, y, z, petalShader(x, y, z));
          } else if (z === 4) {
            point(x, y, z, ORAL_META.throat);
          } else if (dy === domeH - 4 || (dy === domeH - 5 && (z % 3 === 0 || Math.abs(x) <= 1))) {
            point(x, y, z, z % 3 === 0 ? ORAL_META.gum : ORAL_META.palate);
          }
        }
      }
    }

    // Thickened green sepal ridge cresting back of upper trap dome
    box(point, -4, 62, -4, 4, 70, 2, pal.leafLush);

    // Row of jagged white serrated flytrap fangs hanging along upper jaw rim
    for (let z = 9; z <= 23; z += 4) {
      const u = (z + 3) / 27;
      const rx = Math.max(2, Math.round(4.5 + Math.sin(u * Math.PI) * 7.2));
      const lipY = 60 + Math.round(u * 4);
      for (const s of [-1, 1]) {
        box(point, s * rx - 1, lipY - 4, z - 1, s * rx + 1, lipY, z, pal.toothWhite);
      }
    }
    // Front central upper fangs
    box(point, -3, 59, 22, -2, 64, 24, pal.toothWhite, 'ashlar');
    box(point, 2, 59, 22, 3, 64, 24, pal.toothWhite, 'ashlar');
    // Blooming rank: radiant glowing nectar crown buds along upper flytrap crest
    if (isBlooming) {
      for (const bx of [-5, 0, 5]) {
        box(point, bx - 1, 75, 8, bx + 1, 78, 11, pal.nectarGlow, 'emissive_rune');
      }
    }
  });

  // 6. JAW ([0, 58, 4]) - Articulated Giant Scarlet Flytrap Lower Jaw, Lure Tongue & Upward Fangs
  part('jaw', 'head', [0, 58, 4], [-14, 46, 3], [14, 64, 26], ({ point, rod }) => {
    // Solid curved lower crimson spotted bowl (starts at z = 4 inside head hinge socket)
    for (let z = 4; z <= 24; z += 1) {
      const u = (z - 4) / 20;
      const rx = Math.round(5.0 + Math.sin(u * Math.PI) * 7.2);
      const depth = Math.round(3.5 + Math.sin(u * Math.PI) * 5.0);
      const topY = 58 - Math.round(u * 3);
      for (let x = -rx; x <= rx; x += 1) {
        const nx = x / Math.max(1, rx);
        const bowlD = Math.round(depth * Math.sqrt(Math.max(0, 1 - nx * nx)));
        for (let dy = 0; dy <= bowlD; dy += 1) {
          const y = topY - dy;
          const isRim = dy >= bowlD - 2 || Math.abs(x) >= rx - 2 || z <= 5 || z >= 22;
          if (isRim) {
            point(x, y, z, petalShader(x, y, z), 'foliage');
          } else if (dy === bowlD - 3) {
            point(x, y, z, Math.abs(x) <= 3 ? ORAL_META.throat : ORAL_META.gum, 'foliage');
          }
        }
      }
    }

    // Glistening acidic chartreuse lure-tongue curling out of the lower maw
    rod([[0, 55, 7, 2.4], [0, 56, 15, 2.0], [0, 54, 22, 1.4]], ORAL_META.tongue);
    box(point, -1, 54, 20, 1, 56, 23, pal.nectarGlow, 'emissive_rune');

    // Upward-pointing jagged white serrated fangs lining lower jaw rim
    for (let z = 9; z <= 22; z += 4) {
      const u = (z - 3) / 21;
      const rx = Math.max(2, Math.round(4.5 + Math.sin(u * Math.PI) * 6.5));
      const topY = 58 - Math.round(u * 3);
      for (const s of [-1, 1]) {
        box(point, s * rx - 1, topY, z - 1, s * rx + 1, topY + 4, z, pal.toothWhite, 'ashlar');
      }
    }
    box(point, -2, 55, 22, -1, 60, 24, pal.toothWhite, 'ashlar');
    box(point, 1, 55, 22, 2, 60, 24, pal.toothWhite, 'ashlar');
  });

  const handle = r.complete();
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);

  function applySwimOverlay(joints, t, clip) {
    if (String(clip || '').toLowerCase() !== 'special' || !joints) return;
    const byName = Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
    const wave = Math.sin(t * 4.2);
    const waveLag = Math.sin(t * 4.2 - 0.75);
    const sweep = Math.cos(t * 4.2);
    const apply = (name, dx, dy, dz) => {
      const j = byName[name];
      if (!j) return;
      if (dx) j.rotation.x += dx;
      if (dy) j.rotation.y += dy;
      if (dz) j.rotation.z += dz;
      commitJoint(j);
    };
    apply('pelvis', 0.08, 0.14 * wave, 0.08 * sweep);
    apply('torso', 0.14, 0.24 * wave, 0.12 * sweep);
    apply('neck', -0.10, 0.28 * waveLag, 0.10 * wave);
    apply('head', -0.08, 0.22 * waveLag, 0);
    apply('vine_L_upper', 0.26 * sweep, 0.36 * wave, -0.18 * sweep);
    apply('vine_R_upper', -0.26 * sweep, -0.36 * wave, 0.18 * sweep);
    apply('vine_L_lower', 0.30 * waveLag, 0.22 * sweep, 0);
    apply('vine_R_lower', -0.30 * waveLag, -0.22 * sweep, 0);
  }

  handle.animate = function animatePlantBase(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) applySwimOverlay(handle.joints, t, clip);
    return out;
  };
  handle.bindMotion = function bindPlantBaseMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updatePlantBase(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) applySwimOverlay(driver.handle?.joints, t, clip);
      return out;
    };
    return driver;
  };
  return handle;
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR, SOCKETS AND EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.572, y: 0, z: -0.484 }),
  max: Object.freeze({ x: 0.572, y: 1.760, z: 0.572 }),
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
  makeSocket('vine.R', 'vine_R_lower', 0.220, 0.088, 0.220),
  makeSocket('vine.L', 'vine_L_lower', -0.220, 0.088, 0.220),
  makeSocket('back.high', 'torso', 0, 0.440, -0.176),
  makeSocket('head', 'head', 0, 0.396, 0.132),
]);

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildManEatingPlantRig(ASSET_ID, ctx);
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
  return buildManEatingPlantRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  const inst = new ArticulatedCreatureSculptBase({
    id: ASSET_ENTRY.id,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    lore: ASSET_ENTRY.lore,
    tags: [...ASSET_ENTRY.tags],
    icon: ASSET_ENTRY.iconRecipe.recipeId,
    rigCategory: 'serpentine',
    voxelSize: VOXEL_SIZE,
    combatStats: {
      ...ASSET_ENTRY.combatStats,
      abilities: { ...ASSET_ENTRY.combatStats.abilities },
      actions: [...ASSET_ENTRY.combatStats.actions],
    },
    buildRigFn(_materials, _voxelSize = VOXEL_SIZE, variantSeed = 0) {
      const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
      return buildManEatingPlantRig(ASSET_ENTRY.id, { ...ctx, look: ctx.look ?? seededLook });
    },
    animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
      if (rigHandle && typeof rigHandle.animate === 'function') {
        return rigHandle.animate(elapsed, animState);
      }
      return null;
    },
  });
  inst.sizeTier = 'large';
  return inst;
}

export const eyelessWaiver = true;
export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyelessWaiver: true,
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '食人花基础阶',
  nameEn: 'Marsh Man-Eating Plant',
  lore: '扎根沼泽与深林湿润腐土的肉食魔植，盘根球茎紧抓地面，粗壮带刺绿茎托起宽大锯齿叶与左右绞杀藤蔓鞭，顶冠猩红斑点巨型捕蝇花颚密布白色锯齿利牙。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'man_eating_plant',
    'serpentine',
    'marsh',
    'deep_forest',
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
    maxPrimitives: 160,
    declaredPrimitives: 10,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['foliage', 'timber', 'soil', 'ashlar', 'emissive_rune']),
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
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  motionFit: makeMotionFit(),
  availableActions: AVAILABLE_ACTIONS,
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'man_eating_plant',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.760,
      shoulderWidth: 0.748,
      chestDepth: 0.528,
      waistWidth: 0.264,
      hipWidth: 0.528,
      armLength: 0.704,
      legLength: 0.308,
      headScale: 1.45,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'attack', 'attack_bite', 'roar', 'sleep']),
  }),
  combatStats: Object.freeze({
    level: 4,
    maxHp: 62,
    ac: 13,
    speed: 4.5,
    abilities: Object.freeze({ STR: 16, DEX: 11, CON: 16, INT: 3, WIS: 10, CHA: 5 }),
    actions: Object.freeze(['serrated_maw_snap', 'vine_whip_lash', 'acid_nectar_spray']),
    xpReward: 200,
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
