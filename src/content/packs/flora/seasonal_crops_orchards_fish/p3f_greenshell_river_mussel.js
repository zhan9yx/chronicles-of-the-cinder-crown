/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p3f_greenshell_river_mussel.js
 * Session 5 Phase 3 - Wave P3F19 - Seat neon02
 *
 * Asset: `c7_life_greenshell_river_mussel`
 * Pack: `pack_c7_seasonal_crops_orchards_fish`
 * Name: 青壳河蚌 / Jade-Shell Lake Silt Mussel
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted broad freshwater bivalve (`axialProfile`, `sculptor`, `loftSocketPlug`)
 *   with jade-green and olive-brown exterior shells sculpted with crisp concentric growth rings
 *   (`glaze` wet luster), warm mother-of-pearl iridescent nacre interior, ruffled
 *   pink-white mantle fringes (`mantle_L/R`), cream muscular digging foot (`foot_0 -> foot_1`),
 *   filter-feeding siphons (`siphon_0 -> siphon_1`), and a lustrous glowing river pearl
 *   (`emissive_rune` + `glaze`) nestled inside the lower valve.
 * - Hinged upper/lower valve & filter-feeding mantle cavity via `oralSculpt` (`oral: mouth.meta`).
 * - Wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'gel'`), with the
 *   lower valve base grounded strictly flush at `y = 0` on both LOD0 and LOD1.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3f525c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2ca52",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([]);
export const eyeSockets = EYE_SOCKETS;
export const EYELESS_REASON = "eyeless_bivalve_mollusk";
export const eyelessReason = EYELESS_REASON;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
      eyelessReason: EYELESS_REASON,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  handle.eyelessReason = EYELESS_REASON;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
    eyelessReason: EYELESS_REASON,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'c7_life_greenshell_river_mussel';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.008;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'swim',
  'dive',
  'surface',
  'attack',
  'special',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ eyeless: true });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'aquatic',
  intelligenceTier: 'Instinct',
  attackStyle: 'slime_body_slam',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep']),
  strideHz: 0.72,
  sway: 0.045,
  lateral: 0.025,
  counter: 0.02,
  tailLag: 0.5,
  crestLag: 0.35,
  breathHz: 0.38,
  breath: 0.022,
  curiosity: 0.22,
  idle: 'prowl',
  windup: 0.22,
  strike: 0.1,
  recovery: 0.36,
  availableActions: AVAILABLE_ACTIONS,
});

// Jade-shell river mussel, iridescent nacre & lustrous river pearl palette (never 0)
const PAL = Object.freeze({
  shellAbyss: 0x1d2b22,
  shellOlive: 0x2f4736,
  shellJade: 0x3f664b,
  shellEmerald: 0x52825e,
  shellRidge: 0x6b7c54,
  umboBrown: 0x4d432e,
  nacreWhite: 0xf4eff5,
  nacreAqua: 0xd8f0ea,
  nacreLilac: 0xe8dcf2,
  nacreRose: 0xf5e0e6,
  pearlCore: 0xfffcf2,
  pearlGlow: 0xf7ebd6,
  mantlePink: 0xf0c2c5,
  mantleFrill: 0xf7dce0,
  mantleDeep: 0xd4969c,
  footCream: 0xf6eedf,
  footShade: 0xe3d1b8,
  siphonTan: 0xc9b498,
  siphonTip: 0x9c8268,
  throat: 0x7d5868,
  palate: 0xe6d8eb,
  gum: 0x2e2420,
  tongue: 0xf5ece0,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Exterior bivalve shell shader with crisp concentric growth rings radiating from the umbo.
 */
function shadeOuterShell(x, y, z) {
  const dist = Math.hypot(x * 0.78, (y - 8) * 0.45, z + 14);
  if (dist < 4.8) return PAL.umboBrown;
  const ring = Math.sin(dist * 1.45);
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (ring > 0.62) return PAL.shellAbyss;
  if (ring > 0.25) return n > 0.5 ? PAL.shellRidge : PAL.shellOlive;
  if (ring > -0.35) return n > 0.45 ? PAL.shellJade : PAL.shellOlive;
  return PAL.shellEmerald;
}

/**
 * Warm mother-of-pearl nacre interior shader shifting softly between aqua, rose, and lilac.
 */
function shadeNacre(x, y, z) {
  const wave = Math.sin(x * 0.35 + z * 0.3 + y * 0.4);
  if (wave > 0.45) return PAL.nacreAqua;
  if (wave > -0.1) return PAL.nacreWhite;
  if (wave > -0.55) return PAL.nacreRose;
  return PAL.nacreLilac;
}

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.16, 0.16], ry: [-0.22, 0.22], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.42, 0.18], ry: [-0.1, 0.1], rz: [-0.1, 0.1] }),
  jaw: jointLimits('jaw', false, { rx: [-0.08, 0.35], ry: [-0.08, 0.08], rz: [-0.06, 0.06] }),
  mantle_L: jointLimits('mantle_L', false, { rx: [-0.2, 0.2], ry: [-0.25, 0.25], rz: [-0.22, 0.22] }),
  mantle_R: jointLimits('mantle_R', false, { rx: [-0.2, 0.2], ry: [-0.25, 0.25], rz: [-0.22, 0.22] }),
  foot_0: jointLimits('foot_0', false, { rx: [-0.28, 0.32], ry: [-0.35, 0.35], rz: [-0.22, 0.22] }),
  foot_1: jointLimits('foot_1', false, { rx: [-0.32, 0.36], ry: [-0.4, 0.4], rz: [-0.25, 0.25] }),
  siphon_0: jointLimits('siphon_0', false, { rx: [-0.22, 0.22], ry: [-0.3, 0.3], rz: [-0.2, 0.2] }),
  siphon_1: jointLimits('siphon_1', false, { rx: [-0.26, 0.26], ry: [-0.35, 0.35], rz: [-0.22, 0.22] }),
});

// Aquatic gel-base motionFit contact anchored to lower mussel shell resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['torso']),
      at: Object.freeze([0, -7 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Broad elliptical freshwater river mussel axial profile [z, centreY, rx, ry] (-16 to +16)
const MUSSEL_PROFILE = axialProfile([
  [-16, 7.6, 5.2, 4.2],
  [-11, 8.2, 10.6, 7.4],
  [-4, 8.6, 13.8, 8.6],
  [4, 8.6, 14.0, 8.4],
  [11, 8.2, 10.8, 6.8],
  [16, 7.8, 5.4, 3.8],
]);

// Material-aware bone sculptor for iridescent nacre, wet jade shell, and glowing pearl
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(x - a, y - b, z - c);
      };
      const rod = (nodes, color, mat = 1) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, material: mat, stepsPerSeg: 44 }
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 1);
            }
          }
        }
      };
      draw({ point, clear, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  // Oral cavity represents the mussel's gaping filter-feeding mantle cavity between valves
  const mouth = oralSculpt(MUSSEL_PROFILE, {
    hinge: [0, 8.2, -13],
    lip: () => 8.4,
    tip: 15,
    baleen: false,
    skin: (x, y, z) => shadeOuterShell(x, y, z),
    gum: PAL.mantlePink,
    palate: PAL.nacreWhite,
    tongue: PAL.footCream,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'serpentine_aquatic', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: -11, tip: -4 },
    lodStep: 2,
  });

  _i6w13WrapRigMaterials(rigHandle, 'plaster', (bn) => {
    if (/mantle|foot|siphon/i.test(bn)) return 'skin_living';
    return 'plaster';
  });

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugHinge = loftSocketPlug(MUSSEL_PROFILE, -12, 1, 0.32, 2);

  // 1. TORSO: Lower cupped jade valve resting strictly flush at y = 0 + nacre interior + glowing pearl
  partMat('torso', 'root', [0, 7, 0], [-16, 0, -18], [16, 12, 18], ({ point, loft }) => {
    loft(MUSSEL_PROFILE, -16, 16, (x, y, z, v, u, depth) => {
      // Lower valve bowl occupies bottom half (y <= 7)
      if (y > 7) return null;
      // Carve hollow cupped nacre interior so pearl & soft tissue sit inside
      const rNorm = Math.hypot(u, z / 15.5);
      if (y >= 4 && rNorm < 0.78 && z > -12) return null;
      // Inner mother-of-pearl nacre floor & rim lining
      if (y >= 3 && rNorm < 0.88 && z > -13) {
        return [shadeNacre(x, y, z), 'plaster'];
      }
      // Outer jade shell with concentric growth rings
      return [shadeOuterShell(x, y, z), 'scale'];
    });

    // Ensure a stable broad resting keel strictly flush at y = 0..1 (survives LOD1 step=2)
    fillBox(point, -7, 0, -8, 7, 1, 8, (x, y, z) => {
      const dx = x / 7.2;
      const dz = z / 8.2;
      if (dx * dx + dz * dz > 1.0) return null;
      return [shadeOuterShell(x, y, z), 'scale'];
    });

    // Lustrous river pearl cradled in the iridescent nacre dish at (0, 6.5, 2)
    fillBox(point, -3, 4, -1, 3, 9, 5, (x, y, z) => {
      const dx = x;
      const dy = y - 6.5;
      const dz = z - 2.0;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > 8.2) return null;
      if (d2 <= 3.5) return [PAL.pearlCore, 'emissive_rune'];
      return [PAL.pearlGlow, 'plaster'];
    });
  });

  // 2. HEAD: Hinged upper jade valve angled slightly open to reveal iridescent nacre & pearl
  partMat('head', 'torso', [0, 8, -14], [-16, 6, -18], [16, 22, 18], ({ point, clear, loft }) => {
    plugHinge.draw(loft, (x, y, z) => [shadeOuterShell(x, y, z), 'plaster']);

    // Sculpt domed upper shell tilted upward (~18 deg) from the posterior hinge at z = -14
    for (let z = -16; z <= 16; z++) {
      const [cy, rx, ry] = MUSSEL_PROFILE(z);
      const lift = Math.max(0, (z + 14) * 0.24);
      for (let x = -Math.floor(rx); x <= rx; x++) {
        const u = x / rx;
        const dy = ry * Math.sqrt(Math.max(0, 1 - u * u));
        const yBot = Math.round(cy + lift);
        const yTop = Math.round(cy + dy + lift);
        for (let y = yBot; y <= yTop; y++) {
          const rNorm = Math.hypot(u, z / 15.5);
          // Hollow domed underside lined with mother-of-pearl nacre
          const isHollow = y < yTop - 2 && rNorm < 0.78 && z > -12;
          if (isHollow) continue;
          const isInner = y <= yBot + 1 && rNorm < 0.9;
          if (isInner) {
            point(x, y, z, shadeNacre(x, y, z), 'plaster');
          } else {
            point(x, y, z, shadeOuterShell(x, y - Math.round(lift), z), 'scale');
          }
        }
      }
    }
    // Sealed posterior hinge bulkhead + vaulted inner nacre roof
    for (let z = -14; z <= -11; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 6; y <= 10; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = -9; z <= -7; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 9 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 6; y < roofY; y++) clear(x, y, z);
        point(x, roofY, z, PAL.nacreWhite);
      }
    }
    for (let z = -6; z <= 17; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 7; y <= 8; y++) clear(x, y, z);
      }
    }
  });

  // 3. JAW: Articulated inner ventral mantle lip & filter-feeding cavity via oralSculpt
  part('jaw', 'head', [0, 8, -13], [-10, 4, -13], [10, 10, 15], ({ point, rod, loft }) => {
    const troughAt = (x) => {
      const ax = Math.abs(x);
      return 7 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
    };
    for (let z = -13; z <= -11; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 7; y <= 9; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    loft(MUSSEL_PROFILE, -12, 13, (x, y, z, v, u, depth) => {
      if (z >= -9 && z <= -7 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      if (y < 5 || y > 7) return null;
      const rNorm = Math.hypot(u, z / 14.5);
      if (rNorm < 0.72 || rNorm > 0.92) return null;
      return mouth.lower(x, y, z, v, u, depth) ? PAL.mantlePink : null;
    });
    for (let z = -9; z <= -7; z++) {
      for (let x = -2; x <= 2; x++) {
        point(x, troughAt(x), z, PAL.footCream);
      }
    }
  });

  // 4 & 5. MANTLE_L / MANTLE_R: Ruffled pink-white velvet mantle fringes peeking out of valve gape
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -15 : 8;
    const hiX = s < 0 ? -8 : 15;
    part(`mantle_${side}`, 'torso', [s * 11, 7, 2], [loX, 5, -7], [hiX, 11, 13], ({ point }) => {
      for (let z = -6; z <= 12; z++) {
        const t = (z + 6) / 18;
        const arcX = s * (10.5 + Math.sin(t * Math.PI) * 3.2);
        const ripple = Math.sin(z * 1.3) * 0.9;
        const cx = Math.round(arcX);
        const cy = Math.round(7.4 + ripple);
        point(cx, cy, z, PAL.mantlePink);
        point(cx + s, cy, z, PAL.mantleFrill);
        point(cx, cy - 1, z, PAL.mantleDeep);
      }
    });
  }

  // 6 & 7. FOOT_0 -> FOOT_1: Muscular cream digging foot extending gently from anterior gape
  part('foot_0', 'torso', [0, 6, 11], [-5, 3, 9], [5, 9, 19], ({ rod }) => {
    rod(
      [
        [0, 6.2, 11, 2.8],
        [0, 5.4, 15, 2.5],
        [0, 4.4, 18, 2.2],
      ],
      (x, y) => (y <= 5 ? PAL.footShade : PAL.footCream)
    );
  });

  part('foot_1', 'foot_0', [0, 4.4, 18], [-4, 1, 16], [4, 7, 24], ({ rod }) => {
    rod(
      [
        [0, 4.4, 18, 2.1],
        [0, 3.2, 20.5, 1.8],
        [0, 2.4, 22.8, 1.1],
      ],
      (x, y) => (y <= 3 ? PAL.footShade : PAL.footCream)
    );
  });

  // 8 & 9. SIPHON_0 -> SIPHON_1: Twin delicate filter-feeding siphons near posterior margin
  part('siphon_0', 'torso', [0, 8, -14], [-4, 5, -19], [4, 11, -12], ({ rod }) => {
    rod(
      [
        [-1.5, 8.0, -14, 1.4],
        [-1.8, 8.4, -17.5, 1.3],
      ],
      PAL.siphonTan
    );
    rod(
      [
        [1.5, 8.0, -14, 1.4],
        [1.8, 8.4, -17.5, 1.3],
      ],
      PAL.siphonTan
    );
  });

  part('siphon_1', 'siphon_0', [0, 8.4, -17.5], [-4, 6, -22], [4, 12, -16], ({ rod }) => {
    rod(
      [
        [-1.8, 8.4, -17.5, 1.2],
        [-2.0, 9.0, -20.5, 1.0],
      ],
      PAL.siphonTip
    );
    rod(
      [
        [1.8, 8.4, -17.5, 1.2],
        [2.0, 9.0, -20.5, 1.0],
      ],
      PAL.siphonTip
    );
  });

  const handle = rigHandle.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '青壳河蚌',
  nameEn: 'Jade-Shell Lake Silt Mussel',
  lore: '半埋在湖湾细沙淤泥中滤食浮游藻类的宽壳双壳蚌，外壳泛青褐与翡翠水光、带清晰同心生长纹，内壁呈温润珍珠虹彩，蚌壳微张露出粉白褶皱外套膜、奶白斧足与一颗莹润河珠。',
  category: 'fauna',
  domain: 'flora',
  rigCategory: 'aquatic',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['flora', 'aquatic', 'shellfish', 'river_mussel', 'pearl']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'slime_body_slam',
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
  build,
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


function _i6w13RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w13WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w13RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
