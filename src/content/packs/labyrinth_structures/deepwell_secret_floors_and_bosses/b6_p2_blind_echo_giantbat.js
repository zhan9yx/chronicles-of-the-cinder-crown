/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_blind_echo_giantbat.js
 * Session 5 Phase 2 - Wave P2F49 Seat neon03:
 * `c9_dws_mon_blind_echo_giantbat` (packId: `pack_c9_deepwell_secret_floors_and_bosses`)
 * 盲渊回声巨蝠 / Blind-Chasm Echo Giant Chiroptera.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Abyssal lightless-shaft giant bat lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` in the official `MPAL_ECHO_BAT` palette:
 *   dusk-indigo furred body, mauve-umber leathery patagium wing membranes,
 *   pale bone claws/fangs, and luminous cyan echolocation resonance rings.
 * - Full 4-segment articulated folding chiropteran wings
 *   (`wing_{L,R}_{shoulder,inner,wrist,tip}`) with thumb hook-claws, radiating
 *   finger struts, and scalloped acoustic-veined leathery membranes.
 * - Giant copper-basin parabolic radar ears (`ear_L`, `ear_R`) with concentric
 *   sonar ridges, atrophied blind vestigial eye sockets, luminous high-frequency
 *   nose-leaf lancet, shrieking fanged jaws carved via `oralSculpt`
 *   (`oral: mouth.meta`), short uropatagium tail (`tail_0 -> tail_1`), and
 *   hooked-talon hind legs (`leg_{L,R}_{upper,lower}` + `foot_{L,R}`) strictly
 *   grounded at `y = 0` (`groundOffsetY = 0`) with `motionFit` (`humanoid`).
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "chiroptera_bat",
  archetype: "avian_percher_and_raptor",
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
      eyelidHex: "#362d38",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f5a632",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;
export const EYELESS_REASON = "subterranean_echolocating_bat";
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


export const ASSET_ID = 'c9_dws_mon_blind_echo_giantbat';
export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
const VOXEL_SIZE = 0.025; // 25mm per voxel (~3.75m wingspan, ~1.55m tall)

/* ============================================================================
 * 1. Official MPAL_ECHO_BAT Palette (Dusk Fur, Mauve Patagium & Sonar Cyan)
 * ========================================================================== */

const FUR_VOID = paint('fur', 0x22202b);
const FUR_DUSK = paint('fur', 0x333040);
const FUR_SLATE = paint('fur', 0x454157);
const FUR_PLUM = paint('fur', 0x595470);

const MEMBRANE_DARK = paint('fur', 0x4f3a3e);
const MEMBRANE_MID = paint('fur', 0x6b4e54);
const MEMBRANE_LIGHT = paint('fur', 0x8a656d);

const BONE_ASH = paint('plaster', 0x9e8f88);
const FANG_CREAM = 0xfff0d9;
const CLAW_BONE = paint('plaster', 0xfff0d9);

const SONAR_CYAN = 0x66c7e6;
const SONAR_BRIGHT = 0xa8ebff;

const ORAL_GUM = 0x6b4e54;
const ORAL_PALATE = 0x4f3a3e;
const ORAL_TONGUE = 0x8a656d;

/* ============================================================================
 * 2. Blind Echo Chiroptera Motion Profile, Humanoid 2-Foot Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  eyeless: true,
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'avian',
  wingBind: 'spread',
  intelligenceTier: 'Medium',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'prowl',
  strideHz: 1.56,
  sway: 0.064,
  lateral: 0.032,
  counter: 0.058,
  tailLag: 0.48,
  crestLag: 0.24,
  breathHz: 0.5,
  breath: 0.015,
  curiosity: 0.44,
  windup: 0.26,
  strike: 0.11,
  recovery: 0.32,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'attack_breath',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Hooked bat hind-feet pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.025 = -0.075m)
const SOLE_Y_M = Number((-3 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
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
        Number((-2 * VOXEL_SIZE).toFixed(5)),
        Number((14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'sonar_noseleaf',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((4 * VOXEL_SIZE).toFixed(5)),
        Number((13 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_1',
      at: Object.freeze([
        0,
        Number((-2 * VOXEL_SIZE).toFixed(5)),
        Number((-8 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Hunched Chiropteran Axial Profile (Pelvis -> Chest -> Bat Head)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-18, 22.0, 6.2, 6.2],
  [-10, 27.6, 8.8, 8.6],
  [0, 34.4, 11.4, 10.6],
  [10, 40.4, 10.8, 10.0],
  [17, 44.2, 7.8, 7.6],
  [24, 46.6, 7.4, 7.2],
  [31, 45.2, 5.8, 5.6],
  [37, 43.8, 4.0, 4.0],
]);

const MOUTH_LIP = (z) => 43.0 - Math.max(0, (z - 26) * 0.08);

function shadeEchoBat(x, y, z, v, u) {
  // Subtle paler plum-slate furred chest & belly
  if (v < -0.34 && z >= -10 && z <= 18) {
    return v < -0.62 ? FUR_PLUM(x, y, z) : FUR_SLATE(x, y, z);
  }
  // Dorsal acoustic spine ridge with faint cyan resonance nodes
  if (v > 0.64 && Math.abs(u) < 0.34 && z >= -12 && z <= 18) {
    if (Math.abs(x) <= 1 && ((z + 18) % 6 === 0)) {
      return SONAR_CYAN;
    }
    return FUR_VOID(x, y, z);
  }
  // Dusty mauve leathery muzzle skin on bat face
  if (z >= 27) {
    return v > 0.2 ? MEMBRANE_DARK(x, y, z) : FUR_DUSK(x, y, z);
  }
  // Shaggy dark dusk-indigo bat pelt
  const tuft = Math.abs((Math.round(x) + Math.round(y * 0.5) + Math.round(z)) % 6);
  if (tuft === 0) return FUR_SLATE(x, y, z);
  return v > 0.2 ? FUR_VOID(x, y, z) : FUR_DUSK(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Bat Wing Membranes, Radar Ears, Hook Feet)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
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
            const col = shadeFn(px, py, pz, t);
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

function fillPatagiumSheet(point, pA, pB, pC, steps = 22, shadeFn) {
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    for (let j = 0; j <= steps - i; j += 1) {
      const v = j / steps;
      const w = 1 - u - v;
      const x = Math.round(pA[0] * w + pB[0] * u + pC[0] * v);
      const y = Math.round(pA[1] * w + pB[1] * u + pC[1] * v);
      const z = Math.round(pA[2] * w + pB[2] * u + pC[2] * v);
      const col = shadeFn(x, y, z, u, v, w);
      if (col != null) {
        point(x, y, z, col);
      }
    }
  }
}

function fillRadarEarBasin(point, sx, ex, ey, ez) {
  // Huge copper-basin parabolic radar bat ear flaring upward and outward
  const cx = ex + sx * 9;
  const cy = ey + 11;
  const cz = ez - 2;
  const rx = 8.5;
  const ry = 10.5;
  for (let dy = -11; dy <= 11; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const rNorm = Math.hypot(dx / rx, dy / ry);
      if (rNorm <= 1.0) {
        // Parabolic concave dish depth facing forward (+z)
        const dishZ = Math.round(cz + (rNorm * rNorm) * 4.5);
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        // Outer dark rim & dusky shell back
        point(px, py, dishZ - 1, FUR_DUSK(px, py, dishZ - 1));
        if (rNorm > 0.85) {
          point(px, py, dishZ, FUR_VOID(px, py, dishZ));
        } else if (Math.abs(rNorm - 0.62) < 0.08 || Math.abs(rNorm - 0.32) < 0.08) {
          // Concentric glowing cyan echolocation resonance rings inside ear basin
          point(px, py, dishZ, rNorm < 0.45 ? SONAR_BRIGHT : SONAR_CYAN);
        } else {
          point(px, py, dishZ, rNorm < 0.45 ? MEMBRANE_LIGHT(px, py, dishZ) : MEMBRANE_MID(px, py, dishZ));
        }
      }
    }
  }
  // Prominent upright acoustic tragus flap in front of ear canal
  fillTaperedTube(point, ex + sx * 3, ey + 2, ez + 1, ex + sx * 5, ey + 9, ez + 3, 1.3, 0.55, (x, y, z, t) =>
    t > 0.6 ? SONAR_BRIGHT : BONE_ASH(x, y, z),
  );
}

function fillBatHookFoot(point, footX, footZ) {
  // Hooked-talon bat hind foot strictly grounded at y = 0..3
  for (let y = 0; y <= 3; y += 1) {
    const padR = y <= 1 ? 2.8 : 2.3;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= padR) {
          const px = footX + dx;
          const pz = footZ + dz;
          point(px, y, pz, y === 0 ? MEMBRANE_DARK(px, y, pz) : FUR_DUSK(px, y, pz));
        }
      }
    }
  }
  // 4 long curved pale-bone hooked hanging claws resting cleanly at y = 0..2
  for (const ox of [-3, -1, 1, 3]) {
    point(footX + ox, 2, footZ + 3, BONE_ASH(footX + ox, 2, footZ + 3));
    point(footX + ox, 1, footZ + 4, CLAW_BONE(footX + ox, 1, footZ + 4));
    point(footX + ox, 0, footZ + 5, CLAW_BONE(footX + ox, 0, footZ + 5));
  }
  // Rear perching hook claw
  point(footX, 1, footZ - 3, CLAW_BONE(footX, 1, footZ - 3));
  point(footX, 0, footZ - 4, CLAW_BONE(footX, 0, footZ - 4));
}

/* ============================================================================
 * 5. Articulated V3.2 Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 43.2, 26],
    lip: MOUTH_LIP,
    tip: 36,
    skin: shadeEchoBat,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -6, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -6, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 14, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 14, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 21, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 21, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isFly = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide' || clip === 'land';
      const isSonar = clip === 'roar' || clip === 'special' || clip === 'attack_breath';
      const isBite = clip === 'attack_bite';

      if (n.name === 'jaw') {
        n.rotation.x += isSonar || isBite
          ? 0.66 * (0.5 + 0.5 * Math.sin(t * 7.8))
          : 0.08 * (0.5 + 0.5 * Math.sin(t * 2.2));
      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        // Radar ears twitch & swivel rapidly when scanning or emitting sonar shriek
        const s = n.name.endsWith('_R') ? 1 : -1;
        const scan = isSonar ? 0.22 * Math.sin(t * 11.0) : 0.1 * Math.sin(t * 3.4 + (s > 0 ? 1.1 : 0));
        n.rotation.y += s * scan;
        n.rotation.z += s * (isSonar ? 0.12 : 0.04 * Math.sin(t * 2.5));

      } else if (n.name === 'tail_0') {
        n.rotation.x += 0.08 * Math.sin(t * 2.6);
      } else if (n.name === 'tail_1') {
        n.rotation.x += 0.12 * Math.sin(t * 2.6 - 0.5);
      }
    },
  });

  _i6w12WrapRigMaterials(builder, 'fur', (() => {
  const _palEntries = [
      [0x22202b, 'fur'], [0x333040, 'fur'], [0x454157, 'fur'], [0x595470, 'fur'],
      [0x4f3a3e, 'fur'], [0x6b4e54, 'fur'], [0x8a656d, 'fur'],
      [0x9e8f88, 'plaster'], [0xfff0d9, 'plaster'],
      [0x66c7e6, 'emissive_rune'], [0xa8ebff, 'emissive_rune'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      if (rgb === 0xa8ebff || rgb === 0x66c7e6) return 'emissive_rune';
      if (/head|jaw/.test(bName)) {
        if (rgb === 0x6b4e54 || rgb === 0x4f3a3e || rgb === 0x8a656d) return 'skin_living';
        if (rgb === 0xfff0d9 || rgb === 0x9e8f88) return 'plaster';
      }
      if (/wing|foot|claw|wrist|tip/.test(bName) && (rgb === 0xfff0d9 || rgb === 0x9e8f88)) return 'plaster';
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const add = sculptor(builder);
  const addClear = (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    builder.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color) => g.set(x - a, y - b, z - c, color);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, stepsPerSeg: 44 },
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
      drawFn({ point, clear, rod, loft });
    });
  };

  // 1. Slender Chiropteran Pelvis (`pelvis`, z = -18..-6)
  add('pelvis', 'root', [0, 24, -12], [-11, 15, -21], [11, 36, -2], ({ loft }) => {
    loft(BODY_PROFILE, -18, -6, shadeEchoBat);
    pelvisToTorsoPlug.draw(loft, FUR_DUSK);
  });

  // 2. Deep Barrel Bat Chest & Shaggy Dusk Mantle (`torso`, z = -6..14)
  add('torso', 'pelvis', [0, 30, -6], [-15, 20, -10], [15, 50, 18], ({ point, loft }) => {
    loft(BODY_PROFILE, -6, 14, shadeEchoBat);
    torsoToPelvisPlug.draw(loft, FUR_DUSK);
    torsoToNeckPlug.draw(loft, FUR_SLATE);

    // Shaggy dusk-indigo ruff tufts flanking chest and shoulders
    for (const sx of [-1, 1]) {
      fillTaperedTube(point, sx * 8, 39, 10, sx * 13, 36, 4, 2.5, 0.9, (x, y, z) =>
        FUR_VOID(x, y, z),
      );
    }
  });

  // 3. Agile Bat Neck (`neck`, z = 14..21)
  add('neck', 'torso', [0, 42, 14], [-11, 34, 11], [11, 53, 24], ({ loft }) => {
    loft(BODY_PROFILE, 14, 21, shadeEchoBat);
    neckToTorsoPlug.draw(loft, FUR_DUSK);
    neckToHeadPlug.draw(loft, FUR_DUSK);
  });

  // 4. Blind Echo Bat Head, Luminous Sonar Nose-Leaf & Vampire Fangs (`head`, z = 21..37)
  addClear('head', 'neck', [0, 46, 21], [-10, 37, 18], [10, 59, 41], ({ point, clear, loft }) => {
    const isOral = (c) => c === mouth.meta.throat || c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE;
    loft(BODY_PROFILE, 21, 37, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeEchoBat(x, y, z, v, u) : c;
    });
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, FUR_DUSK);

    // Atrophied blind vestigial eye sockets (scarred dusky skin folds, no eyes)
    for (const sx of [-1, 1]) {
      for (let dz = 29; dz <= 32; dz += 1) {
        point(sx * 5, 47, dz, MEMBRANE_DARK(sx * 5, 47, dz));
        point(sx * 5, 48, dz, FUR_VOID(sx * 5, 48, dz));
      }
      // Long curved vampire canine fangs
      point(sx * 3, 42, 35, FANG_CREAM);
      point(sx * 3, 41, 35, FANG_CREAM);
      point(sx * 3, 40, 35, FANG_CREAM);
      point(sx * 2, 42, 33, FANG_CREAM);
    }

    // Iconic leaf-nosed bat glowing acoustic nose-leaf (horseshoe + spear lancet)
    for (let dx = -3; dx <= 3; dx += 1) {
      point(dx, 45, 37, SONAR_CYAN);
      point(dx, 46, 37, Math.abs(dx) <= 1 ? SONAR_BRIGHT : SONAR_CYAN);
    }
    fillTaperedTube(point, 0, 46, 37, 0, 56, 38, 1.8, 0.55, (x, y, z, t) =>
      t > 0.5 ? SONAR_BRIGHT : t > 0.2 ? SONAR_CYAN : MEMBRANE_LIGHT(x, y, z),
    );
    // Interior-only throat bulkhead at z = 26 enclosed above dusky fur throat (y = 40)
    for (let x = -2; x <= 2; x++) {
      for (let y = 41; y <= 45; y++) point(x, y, 26, mouth.meta.throat);
      point(x, 40, 26, FUR_DUSK(x, 40, 26));
    }
    // Vaulted interior palate at z = 33 strictly enclosed beneath snout bridge (y = 48)
    for (let x = -2; x <= 2; x++) {
      const ax = Math.abs(x);
      const yRoof = ax === 0 ? 47 : ax === 1 ? 45 : 44;
      for (let y = 37; y < yRoof; y++) clear(x, y, 33);
      if (ax === 0) {
        point(0, yRoof, 33, ORAL_PALATE);
        point(0, yRoof + 1, 33, FUR_DUSK(0, yRoof + 1, 33));
      } else {
        point(x, yRoof, 33, FUR_DUSK(x, yRoof, 33));
        for (let y = yRoof + 1; y <= 47; y++) point(x, y, 33, FUR_DUSK(x, y, 33));
      }
    }
    for (let z = 34; z <= 37; z++) {
      point(0, 47, z, FUR_DUSK(0, 47, z));
      for (let x = -1; x <= 1; x++) {
        for (let y = 42; y <= 44; y++) clear(x, y, z);
      }
    }
  });

  // 5. Articulated Shrieking Lower Jaw with Lower Fangs (`jaw`)
  addClear('jaw', 'head', [0, 43, 26], [-6, 37, 25], [6, 45, 37], ({ point, clear, rod, loft }) => {
    const isOral = (c) => c === mouth.meta.throat || c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE;
    loft(BODY_PROFILE, 26, 36, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeEchoBat(x, y, z, v, u) : c;
    });
    mouth.dentition({ point }, false);
    for (const sx of [-1, 1]) {
      point(sx * 2, 43, 35, FANG_CREAM);
      point(sx * 2, 44, 35, FANG_CREAM);
    }
    // Interior-only cupped tongue trough at z = 33 strictly enclosed by dusky fur chin & side walls
    for (let x = -2; x <= 2; x++) {
      const ax = Math.abs(x);
      const yTop = ax === 0 ? 40 : ax === 1 ? 41 : 43;
      for (let y = yTop + 1; y <= 45; y++) clear(x, y, 33);
      point(x, 39, 33, FUR_DUSK(x, 39, 33));
      if (ax === 0) {
        point(0, yTop, 33, ORAL_TONGUE);
      } else {
        for (let y = 40; y <= yTop; y++) point(x, y, 33, FUR_DUSK(x, y, 33));
      }
    }
    for (let z = 34; z <= 36; z++) {
      point(0, 40, z, FUR_DUSK(0, 40, z));
    }
  });

  // 6. Colossal Copper-Basin Parabolic Sonar Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 6;
    const ey = 49;
    const ez = 26;
    add(
      `ear_${sideName}`,
      'head',
      [ex, ey, ez],
      [sx < 0 ? ex - 21 : 2, ey - 4, ez - 6],
      [sx < 0 ? -2 : ex + 21, ey + 23, ez + 8],
      ({ point }) => {
        fillTaperedTube(point, sx * 3, 48, 26, sx * 6, 50, 26, 2.4, 2.2, (x, y, z) => FUR_DUSK(x, y, z));
        fillRadarEarBasin(point, sx, ex, ey, ez);
      },
    );
  }

  // 7. 4-Segment Folding Leathery Chiropteran Wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const sh = [sx * 11, 39, 9];
    const el = [sx * 27, 42, 4];
    const wr = [sx * 48, 49, 10];
    const tip = [sx * 74, 44, -2];

    // 7a. Wing Shoulder (`wing_{L,R}_shoulder`)
    add(
      `wing_${sideName}_shoulder`,
      'torso',
      sh,
      [Math.min(sh[0], el[0]) - 4, 20, -10],
      [Math.max(sh[0], el[0]) + 4, 46, 14],
      ({ point }) => {
        fillTaperedTube(point, sh[0], sh[1], sh[2], el[0], el[1], el[2], 2.8, 2.2, (x, y, z) =>
          FUR_DUSK(x, y, z),
        );
        fillPatagiumSheet(point, sh, el, [sx * 13, 24, -8], 20, (x, y, z, u, v) =>
          v > 0.78 ? MEMBRANE_DARK(x, y, z) : MEMBRANE_MID(x, y, z),
        );
      },
    );

    // 7b. Wing Inner (`wing_{L,R}_inner`) with Thumb Hook-Claw at Wrist
    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      el,
      [Math.min(el[0], wr[0]) - 4, 18, -12],
      [Math.max(el[0], wr[0]) + 4, 56, 17],
      ({ point }) => {
        fillTaperedTube(point, el[0], el[1], el[2], wr[0], wr[1], wr[2], 2.2, 1.8, (x, y, z) =>
          FUR_VOID(x, y, z),
        );
        // Curved bone thumb hook-claw at leading wrist edge
        fillTaperedTube(point, wr[0], wr[1], wr[2], wr[0] + sx * 2, wr[1] + 5, wr[2] + 5, 1.2, 0.5, (x, y, z, t) =>
          t > 0.45 ? CLAW_BONE(x, y, z) : BONE_ASH(x, y, z),
        );
        fillPatagiumSheet(point, el, wr, [sx * 33, 22, -10], 22, (x, y, z, u, v) => {
          if (Math.abs(u - 0.5) < 0.04 && v > 0.25) return SONAR_CYAN;
          return v > 0.75 ? MEMBRANE_DARK(x, y, z) : MEMBRANE_MID(x, y, z);
        });
      },
    );

    // 7c. Wing Wrist (`wing_{L,R}_wrist`) with Radiating Finger Phalanges & Scalloped Membrane
    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      wr,
      [Math.min(wr[0], wr[0] + sx * 15) - 4, 16, -16],
      [Math.max(wr[0], wr[0] + sx * 15) + 4, 52, 14],
      ({ point }) => {
        const midTip = [sx * 61, 47, 5];
        const digA = [sx * 52, 23, -12];
        const digB = [sx * 60, 20, -14];
        fillTaperedTube(point, wr[0], wr[1], wr[2], midTip[0], midTip[1], midTip[2], 1.7, 1.3, (x, y, z) =>
          FUR_VOID(x, y, z),
        );
        fillTaperedTube(point, wr[0], wr[1], wr[2], digA[0], digA[1], digA[2], 1.1, 0.65, (x, y, z) =>
          BONE_ASH(x, y, z),
        );
        fillTaperedTube(point, wr[0], wr[1], wr[2], digB[0], digB[1], digB[2], 1.1, 0.65, (x, y, z) =>
          BONE_ASH(x, y, z),
        );
        fillPatagiumSheet(point, wr, midTip, digB, 22, (x, y, z, u, v) => {
          if (v > 0.85) return SONAR_CYAN;
          return (u + v > 0.9) ? MEMBRANE_DARK(x, y, z) : MEMBRANE_LIGHT(x, y, z);
        });
        fillPatagiumSheet(point, wr, digA, digB, 18, (x, y, z, u, v) =>
          v > 0.7 ? MEMBRANE_DARK(x, y, z) : MEMBRANE_MID(x, y, z),
        );
      },
    );

    // 7d. Wing Tip (`wing_{L,R}_tip`) with Outer Bat Finger Strut & Cyan Acoustic Trailing Edge
    const midTip = [sx * 61, 47, 5];
    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      midTip,
      [Math.min(midTip[0], tip[0]) - 5, 18, -16],
      [Math.max(midTip[0], tip[0]) + 5, 50, 10],
      ({ point }) => {
        const rearTip = [sx * 68, 22, -13];
        fillTaperedTube(point, midTip[0], midTip[1], midTip[2], tip[0], tip[1], tip[2], 1.3, 0.6, (x, y, z, t) =>
          t > 0.72 ? SONAR_BRIGHT : FUR_VOID(x, y, z),
        );
        fillPatagiumSheet(point, midTip, tip, rearTip, 20, (x, y, z, u, v) => {
          if (v > 0.84) return SONAR_BRIGHT;
          if (v > 0.68) return SONAR_CYAN;
          return MEMBRANE_LIGHT(x, y, z);
        });
      },
    );
  }

  // 8. 2-Segment Short Uropatagium Tail (`tail_0..tail_1`)
  add('tail_0', 'pelvis', [0, 21, -18], [-6, 15, -28], [6, 25, -16], ({ point }) => {
    fillTaperedTube(point, 0, 21, -17, 0, 18, -26, 2.0, 1.3, (x, y, z) => FUR_DUSK(x, y, z));
    for (const sx of [-1, 1]) {
      fillPatagiumSheet(point, [0, 21, -18], [0, 18, -26], [sx * 5, 19, -20], 10, (x, y, z) =>
        MEMBRANE_DARK(x, y, z),
      );
    }
  });

  add('tail_1', 'tail_0', [0, 18, -26], [-3, 13, -35], [3, 21, -24], ({ point }) => {
    fillTaperedTube(point, 0, 18, -25, 0, 15, -33, 1.3, 0.55, (x, y, z, t) =>
      t > 0.65 ? SONAR_CYAN : FUR_VOID(x, y, z),
    );
  });

  // 9. Hooked-Talon Chiropteran Hind Legs (Grounded strictly at y = 0)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const hipX = sx * 7;
    const hipY = 22;
    const hipZ = -11;
    const kneeX = sx * 9;
    const kneeY = 12;
    const kneeZ = -14;
    const footX = sx * 8;
    const footZ = -10;

    add(
      `leg_${sideName}_upper`,
      'pelvis',
      [hipX, hipY, hipZ],
      [Math.min(hipX, kneeX) - 5, kneeY - 3, Math.min(hipZ, kneeZ) - 5],
      [Math.max(hipX, kneeX) + 5, hipY + 4, Math.max(hipZ, kneeZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, hipX, hipY, hipZ, kneeX, kneeY, kneeZ, 3.4, 2.4, (x, y, z) =>
          FUR_DUSK(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [kneeX, kneeY, kneeZ],
      [Math.min(kneeX, footX) - 4, 2, Math.min(kneeZ, footZ) - 4],
      [Math.max(kneeX, footX) + 4, kneeY + 3, Math.max(kneeZ, footZ) + 4],
      ({ point }) => {
        fillTaperedTube(point, kneeX, kneeY, kneeZ, footX, 3, footZ, 2.3, 1.8, (x, y, z) =>
          MEMBRANE_DARK(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [footX, 3, footZ],
      [footX - 4, 0, footZ - 5],
      [footX + 4, 4, footZ + 6],
      ({ point }) => {
        fillBatHookFoot(point, footX, footZ);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 3.8,
  height: 1.85,
  depth: 1.9,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.6, y: 1.8, z: 1.7 }),
    offset: Object.freeze({ x: 0, y: 0.9, z: 0.1 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 125000,
  maxTriangles: 85000,
  maxDrawCalls: 28,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.6, 1.75, 2.75]),
  targetOffset: Object.freeze([0, 0.9, 0.1]),
  fov: 38,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'deepwell_chasm_sonic_hunter',
  polityId: 'marches_ironthorn',
  pairedRelicId: 'c9_dws_rel_giantbat_echo_earbone',
  secretFloorRange: Object.freeze([62, 78]),
  sizeTier: 'large_beast',
  bodySizeM: 3.7,
  rigCategory: 'winged_chiroptera',
  habitatMedium: 'aerial_cavern',
  dietType: 'carnivore',
  magicStoneTier: 'C',
  sculptMode: 'echo_chiroptera',
});

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w7b_orig_createInstance(config = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '盲渊回声巨蝠',
  nameEn: 'Blind-Chasm Echo Giant Chiroptera',
  lore: '倒挂在七十层无光竖井顶壁的退化视觉巨蝠，双耳宽如铜盆，靠高频声波锁定金属碰撞声俯冲掠食。',
  category: 'creature',
  subCategory: 'deepwell_secret_chiroptera',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'labyrinth_structures',
    'c9_secret_monster',
    'echo_bat',
    'sonic_hunter',
    'winged_chiroptera',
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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }

function _i6w12BuildExactMap(palEntries) {
  const m = new Map();
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    if (!m.has(hex)) m.set(hex, key);
  }
  return m;
}

function _i6w12MatchPaletteKey(rgb, exactMap, palEntries, fallback) {
  const hit = exactMap.get(rgb);
  if (hit) return hit;
  const r = (rgb >>> 16) & 255;
  const g = (rgb >>> 8) & 255;
  const b = rgb & 255;
  let bestKey = fallback;
  let bestDist = Infinity;
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    const dr = r - ((hex >>> 16) & 255);
    const dg = g - ((hex >>> 8) & 255);
    const db = b - (hex & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestDist) {
      bestDist = d;
      bestKey = key;
    }
  }
  return bestKey;
}

function _i6w12WrapRigMaterials(rigObj, primaryMat, classifyBoneCell) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (!sculpt) return _origBone(name, parent, origin, dims, anchor, sculpt);
    return _origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculpt(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      const bName = String(name || '');
      for (let i = 0; i < cells.length; i += 1) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const existingMat = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (existingMat === 'eye_cornea' || existingMat === 'eyelid_skin') continue;
        const rgb = val & 0xffffff;
        const matKey = classifyBoneCell(bName, rgb, primaryMat);
        if (matKey && matKey !== existingMat) {
          cells[i] = (g._resolveMatId(matKey) << 24) | rgb;
        }
      }
    });
  };
  return rigObj;
}

export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
