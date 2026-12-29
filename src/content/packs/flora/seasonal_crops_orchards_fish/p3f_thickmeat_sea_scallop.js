/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p3f_thickmeat_sea_scallop.js
 * Session 5 Phase 3 - Wave P3F20 - Seat neon02
 *
 * Asset: `c7_life_thickmeat_sea_scallop`
 * Pack: `pack_c7_seasonal_crops_orchards_fish`
 * Name: 厚肉扇贝 / Radiant-Ribbed Thick-Adductor Scallop
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted fan-shaped coastal sea scallop (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) featuring 13 sculpted radiant fluted ribs in coral-orange and terracotta-red
 *   (`glaze` wet luster), crisp symmetric hinge ears (auricles), scalloped wave rim,
 *   plump snow-white adductor muscle (scallop meat), crescent coral-orange roe, and ruffled
 *   mantle margins studded with tiny luminous sapphire eyespots (`emissive_rune`).
 * - Hinged upper/lower fan valves & mantle cavity via `oralSculpt` (`oral: mouth.meta`), paired
 *   with articulating mantle rim joints (`mantle_L`, `mantle_R`, `mantle_front`) for jet-clapping
 *   swimming (`swim`, `dive`, `surface`, `bank`, `attack_bite`).
 * - Wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'gel'`), with the
 *   lower valve base grounded strictly flush at `y = 0` on both LOD0 and LOD1.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0085,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#38464c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#ecc03c",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;
export const EYELESS_REASON = "bivalve_mantle_ocelli";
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


export const ASSET_ID = 'c7_life_thickmeat_sea_scallop';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.0085;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack',
  'special',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ eyeless: true });
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'aquatic',
  intelligenceTier: 'Instinct',
  attackStyle: 'slime_body_slam',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  strideHz: 1.35,
  sway: 0.08,
  lateral: 0.05,
  counter: 0.04,
  tailLag: 0.45,
  crestLag: 0.32,
  breathHz: 0.55,
  breath: 0.025,
  curiosity: 0.25,
  idle: 'prowl',
  windup: 0.2,
  strike: 0.1,
  recovery: 0.32,
  availableActions: AVAILABLE_ACTIONS,
});

// Radiant-ribbed coral-orange sea scallop, snow-white adductor & sapphire eyespot palette (never 0)
const PAL = Object.freeze({
  shellDeep: 0x7a3022,
  shellRust: 0xa6442e,
  shellCoral: 0xcf5d3e,
  shellWarm: 0xe67e53,
  shellCream: 0xf0c29e,
  earTan: 0xb86646,
  innerPorcelain: 0xf5efe8,
  innerBlush: 0xf2dcd4,
  adductorWhite: 0xfdfaf2,
  adductorCream: 0xf0e7d5,
  roeOrange: 0xf28c28,
  roeDeep: 0xd9661a,
  mantleCream: 0xf2d9cc,
  mantleFrill: 0xe6baa8,
  eyeSapphire: 0x38aaff,
  throat: 0x8f4844,
  palate: 0xf5ebe4,
  gum: 0x2e2420,
  tongue: 0xfcf8ef,
});

/**
 * Compute radial scallop fluted rib wave [-1, +1] around hinge origin (0, -14).
 */
function ribWave(x, z) {
  const angle = Math.atan2(x, Math.max(1, z + 15));
  return Math.cos(angle * 22.0);
}

/**
 * Exterior fluted coral-orange & terracotta scallop shell shader.
 */
function shadeScallopOuter(x, y, z) {
  const dist = Math.hypot(x, z + 14.5);
  const wave = ribWave(x, z);
  const ring = Math.sin(dist * 1.1);
  if (dist < 4.5) return PAL.shellCream;
  if (wave > 0.35) return ring > 0.5 ? PAL.shellCream : PAL.shellWarm;
  if (wave > -0.25) return PAL.shellCoral;
  return ring > 0.4 ? PAL.shellRust : PAL.shellDeep;
}

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.22], ry: [-0.26, 0.26], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.52, 0.22], ry: [-0.1, 0.1], rz: [-0.1, 0.1] }),
  jaw: jointLimits('jaw', false, { rx: [-0.08, 0.4], ry: [-0.08, 0.08], rz: [-0.06, 0.06] }),
  mantle_L: jointLimits('mantle_L', false, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.25, 0.25] }),
  mantle_R: jointLimits('mantle_R', false, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.25, 0.25] }),
  mantle_front: jointLimits('mantle_front', false, { rx: [-0.28, 0.28], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
});

// Aquatic gel-base motionFit contact anchored to lower scallop valve resting flush at y = 0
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

// Fan-shaped coastal sea scallop axial profile [z, centreY, rx, ry] (-15 to +15)
const SCALLOP_PROFILE = axialProfile([
  [-15, 7.0, 7.8, 3.2], // Symmetric hinge ears (auricles)
  [-11, 7.2, 8.6, 4.8],
  [-6, 7.6, 13.0, 6.8],
  [1, 7.8, 15.6, 7.4],
  [8, 7.6, 14.2, 6.2],
  [13, 7.2, 9.6, 4.2],
  [15, 7.0, 5.0, 2.8],
]);

// Material-aware bone sculptor for glossy ribbed shells & luminous sapphire eyespots
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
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

function _w7b_orig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(SCALLOP_PROFILE, {
    hinge: [0, 7.2, -13],
    lip: () => 7.4,
    tip: 14,
    baleen: false,
    skin: (x, y, z) => shadeScallopOuter(x, y, z),
    gum: PAL.mantleCream,
    palate: PAL.innerPorcelain,
    tongue: PAL.adductorWhite,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'slime_elemental', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: mouth.meta,
    lodStep: 2,
  });

  const _SCALLOP_SOFT_HEX = new Set([
    PAL.adductorWhite,
    PAL.adductorCream,
    PAL.roeOrange,
    PAL.roeDeep,
    PAL.mantleCream,
    PAL.mantleFrill,
    PAL.throat,
    PAL.tongue,
    PAL.gum,
    PAL.palate,
  ]);
  const _SCALLOP_SHELL_HEX = new Set([
    PAL.shellDeep,
    PAL.shellRust,
    PAL.shellCoral,
    PAL.shellWarm,
    PAL.shellCream,
    PAL.earTan,
    PAL.innerPorcelain,
    PAL.innerBlush,
  ]);
  _i6w13WrapRigMaterials(rigHandle, 'plaster', (bn, p, _x, _y, _z, _sx, _sy, _sz) => {
    const rgb = ((p.r & 0xff) << 16) | ((p.g & 0xff) << 8) | (p.b & 0xff);
    if (/mantle|jaw/i.test(bn)) return 'skin_living';
    if (_SCALLOP_SOFT_HEX.has(rgb)) return 'skin_living';
    if (_SCALLOP_SHELL_HEX.has(rgb)) return 'plaster';
    return 'plaster';
  });

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugHinge = loftSocketPlug(SCALLOP_PROFILE, -12, 1, 0.3, 2);

  // 1. TORSO: Lower fluted fan valve flush at y = 0 + hinge ears + thick white adductor + orange roe
  partMat('torso', 'root', [0, 7, 0], [-17, 0, -17], [17, 11, 17], ({ point, loft }) => {
    loft(SCALLOP_PROFILE, -15, 15, (x, y, z, v, u) => {
      if (y > 6) return null;
      const rNorm = Math.hypot(u, (z - 1) / 14.5);
      // Hollow interior dish holding the thick adductor meat & roe
      if (y >= 4 && rNorm < 0.8 && z > -11) return null;
      if (y >= 3 && rNorm < 0.88 && z > -12) return PAL.innerPorcelain;
      return [shadeScallopOuter(x, y, z), 'scale'];
    });

    // Sculpted lower hinge ears (auricles) flanking z = -15..-12
    for (const s of [-1, 1]) {
      fillBox(point, s * 4, 4, -15, s * 10, 6, -12, (x, y, z) => {
        if (Math.abs(x) === 10 && z === -12) return null;
        return PAL.earTan;
      });
    }

    // Broad ribbed resting keel strictly flush at y = 0..1 (survives LOD1 step=2)
    fillBox(point, -8, 0, -7, 8, 1, 8, (x, y, z) => {
      const dx = x / 8.2;
      const dz = (z - 0.5) / 7.8;
      if (dx * dx + dz * dz > 1.0) return null;
      return [shadeScallopOuter(x, y, z), 'scale'];
    });

    // Plump snow-white adductor muscle cylinder (thick scallop meat) centered at (0, 6, -1)
    fillBox(point, -5, 3, -6, 5, 9, 4, (x, y, z) => {
      const dx = x / 5.0;
      const dz = (z + 1.0) / 5.0;
      if (dx * dx + dz * dz > 1.0) return null;
      return y >= 8 ? PAL.adductorWhite : PAL.adductorCream;
    });

    // Crescent coral-orange roe (gonad) hugging the anterior rim of the white adductor
    fillBox(point, -7, 4, 2, 7, 8, 9, (x, y, z) => {
      const rOuter = Math.hypot(x / 7.5, (z + 1.0) / 9.5);
      const rInner = Math.hypot(x / 5.0, (z + 1.0) / 5.6);
      if (rOuter > 1.0 || rInner < 0.95) return null;
      return y >= 7 ? PAL.roeOrange : PAL.roeDeep;
    });
  });

  // 2. HEAD: Hinged upper radiant-ribbed fan valve angled open (~20 deg) with symmetric hinge ears
  partMat('head', 'torso', [0, 7, -14], [-17, 5, -17], [17, 23, 17], ({ point, clear, loft }) => {
    plugHinge.draw(loft, (x, y, z) => [shadeScallopOuter(x, y, z), 'plaster']);

    // Symmetric upper hinge ears (auricles)
    for (const s of [-1, 1]) {
      fillBox(point, s * 4, 7, -15, s * 10, 9, -12, (x, y, z) => {
        if (Math.abs(x) === 10 && z === -12) return null;
        return [PAL.earTan, 'plaster'];
      });
    }

    // Domed upper fan shell tilted open from hinge z = -14 with 3D fluted radial ribs
    for (let z = -14; z <= 15; z++) {
      const [cy, rx, ry] = SCALLOP_PROFILE(z);
      const lift = Math.max(0, (z + 14) * 0.28);
      for (let x = -Math.floor(rx); x <= rx; x++) {
        const u = x / rx;
        const wave = ribWave(x, z);
        const ribBump = wave > 0.25 ? 1 : 0;
        const dy = ry * Math.sqrt(Math.max(0, 1 - u * u)) + ribBump;
        const yBot = Math.round(cy + lift);
        const yTop = Math.round(cy + dy + lift);
        for (let y = yBot; y <= yTop; y++) {
          const rNorm = Math.hypot(u, (z - 1) / 14.5);
          const isHollow = y < yTop - 2 && rNorm < 0.78 && z > -11;
          if (isHollow) continue;
          const isInner = y <= yBot + 1 && rNorm < 0.9;
          if (isInner) {
            point(x, y, z, (x + z) % 2 === 0 ? PAL.innerPorcelain : PAL.innerBlush);
          } else {
            point(x, y, z, shadeScallopOuter(x, y - Math.round(lift), z), 'scale');
          }
        }
      }
    }
    for (let z = -13; z <= -10; z++) {
      for (let x = -4; x <= 4; x++) {
        for (let y = 5; y <= 9; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = -8; z <= 11; z++) {
      for (let x = -5; x <= 5; x++) {
        const ax = Math.abs(x);
        const yRoof = 8 + (ax <= 1 ? 4 : ax <= 3 ? 2 : 0);
        for (let y = 5; y < yRoof; y++) clear(x, y, z);
        point(x, yRoof, z, PAL.innerPorcelain);
      }
    }
    for (let z = 1; z <= 14; z++) {
      for (let x = -4; x <= 4; x++) {
        for (let y = 5; y <= 9; y++) clear(x, y, z);
      }
    }
  });

  // 3. JAW: Articulated inner mantle cavity rim via oralSculpt
  partMat('jaw', 'head', [0, 7.2, -13], [-12, 4, -14], [12, 10, 15], ({ point, clear, rod, loft }) => {
    loft(SCALLOP_PROFILE, -11, 13, (x, y, z, v, u, depth) => {
      if (y < 5 || y > 7) return null;
      const rNorm = Math.hypot(u, (z - 1) / 14.5);
      if (rNorm < 0.76 || rNorm > 0.92) return null;
      return mouth.lower(x, y, z, v, u, depth) ? PAL.mantleCream : null;
    });
    for (let z = -8; z <= 11; z++) {
      for (let x = -5; x <= 5; x++) {
        const ax = Math.abs(x);
        const yTop = 8 - (ax <= 1 ? 4 : ax <= 3 ? 2 : 0);
        for (let y = 5; y <= 10; y++) clear(x, y, z);
        for (let y = 4; y <= yTop; y++) point(x, y, z, PAL.adductorWhite);
      }
    }
    for (let z = -13; z <= -11; z++) {
      for (let x = -4; x <= 4; x++) {
        for (let y = 5; y <= 8; y++) point(x, y, z, PAL.mantleCream);
      }
    }
  });

  // 4 & 5. MANTLE_L / MANTLE_R: Ruffled lateral mantle curtains studded with luminous sapphire eyespots
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -17 : 7;
    const hiX = s < 0 ? -7 : 17;
    partMat(`mantle_${side}`, 'torso', [s * 12, 7, 2], [loX, 3, -6], [hiX, 11, 12], ({ point }) => {
      for (let z = -4; z <= 8; z++) {
        for (let x = 8; x <= 12; x++) {
          for (let y = 4; y <= 6; y++) point(s * x, y, z, PAL.mantleCream);
        }
      }
      for (let z = -5; z <= 10; z++) {
        const t = (z + 5) / 15;
        const cx = Math.round(s * (11.2 + Math.sin(t * Math.PI) * 4.2));
        const cy = Math.round(7.2 + Math.sin(z * 1.4) * 0.8);
        point(cx, cy, z, PAL.mantleCream);
        point(cx, cy - 1, z, PAL.mantleFrill);
        // Tiny luminous sapphire ocelli (scallop eyespots) spaced cleanly along the mantle rim
        if ((z + 5) % 3 === 0) {
          point(cx + s, cy, z, PAL.eyeSapphire, 'emissive_rune');
        } else {
          point(cx + s, cy, z, PAL.mantleFrill);
        }
      }
    });
  }

  // 6. MANTLE_FRONT: Ruffled anterior fan-rim mantle curtain with sapphire eyespots
  partMat('mantle_front', 'torso', [0, 7, 13], [-11, 5, 10], [11, 11, 17], ({ point }) => {
    for (let x = -9; x <= 9; x++) {
      const t = x / 9.5;
      const cz = Math.round(11.5 + Math.cos(t * Math.PI * 0.5) * 3.8);
      const cy = Math.round(7.4 + Math.sin(x * 1.3) * 0.8);
      point(x, cy, cz, PAL.mantleCream);
      point(x, cy - 1, cz, PAL.mantleFrill);
      if (Math.abs(x) % 3 === 0) {
        point(x, cy, cz + 1, PAL.eyeSapphire, 'emissive_rune');
      } else {
        point(x, cy, cz + 1, PAL.mantleFrill);
      }
    }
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

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '厚肉扇贝',
  nameEn: 'Radiant-Ribbed Thick-Adductor Scallop',
  lore: '浅海洁净砾石海床开合喷水游动的折扇形红褐海贝，放射状扇肋分明、铰链双耳清晰，壳内藏硕大雪白瑶柱、橙黄生殖腺与带蓝宝石感光眼点的褶皱外套膜。',
  category: 'fauna',
  domain: 'flora',
  rigCategory: 'aquatic',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['flora', 'aquatic', 'shellfish', 'sea_scallop', 'gravel_seabed']),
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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }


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
