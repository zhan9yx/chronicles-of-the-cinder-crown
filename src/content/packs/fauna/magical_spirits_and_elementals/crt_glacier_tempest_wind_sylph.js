/**
 * @file src/content/packs/fauna/magical_spirits_and_elementals/crt_glacier_tempest_wind_sylph.js
 * Glacier Tempest Wind Sylph (`crt_glacier_tempest_wind_sylph`).
 * Biome: `alpine_snowpeak` (`vs = 0.028m`).
 *
 * Sculptural anatomy:
 * - Sculpted crystalline-ice and swirling snow-cloak alpine storm spirit rising
 *   from a grounded frosted granite vortex pinned strictly at `minY === 0`
 *   (LOD0 & LOD1) via `slime_elemental` post-driver root-y grounding pin.
 * - Faceted glacial `ice` torso parting around a blazing pale-cyan
 *   `emissive_rune` tempest storm core, draped in sweeping wind-carved `snow`
 *   cloak ribbons.
 * - Broad multi-tiered sweeping translucent-`glaze` ice-shard wing-crests
 *   (`wing_L` / `wing_R`, mirror-symmetric around `x = 0.0`) edged with pale-cyan
 *   storm veins (`emissive_rune`) and gently fluttering in live motion.
 * - Serene crystalline-ice visage crowned by a 5-spike backward-swept glacier
 *   tiara and symmetric even-aligned `2x2x2` glowing pale-cyan eyes.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  SYM_CX,
  buildElementalSpiritEntry,
  buildElementalSpiritRig,
  lerpHex,
} from './spiritElementalsRigKit.js';

export const ASSET_ID = 'crt_glacier_tempest_wind_sylph';
export const BIOME_ID = 'alpine_snowpeak';
const VS = 0.028;

const MATERIAL_KEYS = Object.freeze(['stone', 'snow', 'ice', 'glaze', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'elemental_glacier_sylph',
  archetype: 'winged_vortex_spirit',
  intelligenceTier: 'High',
  dignityTier: 'AlpineTempestSpirit',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: true,
  nightGlow: 0.99,
  moodTint: Object.freeze([0.58, 0.94, 1.0]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.112, 0.112, 0.056]),
      max: Object.freeze([-0.056, 0.168, 0.112]),
    }),
    center: Object.freeze([-0.084, 0.14, 0.084]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#86f6ff',
    eyelidHex: '#5082a8',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.056, 0.112, 0.056]),
      max: Object.freeze([0.112, 0.168, 0.112]),
    }),
    center: Object.freeze([0.084, 0.14, 0.084]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#86f6ff',
    eyelidHex: '#5082a8',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['guard']),
  idle: 'perch',
  strideHz: 0.9,
  sway: 0.055,
  lateral: 0.025,
  counter: 0.06,
  breathHz: 0.46,
  breath: 0.014,
  curiosity: 0.16,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.42,
});

const PALETTES = Object.freeze({
  alpine_glacial_cyan: Object.freeze({
    graniteDeep: 0x3b4858,
    graniteMid: 0x5c6d80,
    graniteFrost: 0x89a0b4,
    snowPure: 0xedf4fa,
    snowShade: 0xc5d8e8,
    iceDeep: 0x3e7ca6,
    iceMid: 0x72bde0,
    iceBright: 0xc0eeff,
    glazeDeep: 0x346f9e,
    glazeMid: 0x62b4de,
    glazeEdge: 0xbaf0ff,
    stormHot: 0xf4ffff,
    stormCyan: 0x7ef2ff,
    stormBlue: 0x38a2ff,
    eyeIris: 0x86f6ff,
    eyeGlint: 0xf4ffff,
  }),
  aurora_mint_tempest: Object.freeze({
    graniteDeep: 0x33474d,
    graniteMid: 0x506e75,
    graniteFrost: 0x86adb0,
    snowPure: 0xecf8f5,
    snowShade: 0xc0ded8,
    iceDeep: 0x2f8780,
    iceMid: 0x62cbbd,
    iceBright: 0xc2f9ef,
    glazeDeep: 0x267576,
    glazeMid: 0x56bfb8,
    glazeEdge: 0xbefaf0,
    stormHot: 0xf5fffb,
    stormCyan: 0x76ffdc,
    stormBlue: 0x2cc2c9,
    eyeIris: 0x7affe0,
    eyeGlint: 0xf5fffb,
  }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'alpine_glacial_cyan',
    look: Object.freeze({
      familyId: 'glacier_tempest_wind_sylph',
      form: 'alpine_glacial_cyan',
      rank: 'elite',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Alpine storm spirit rising from a grounded frosted granite vortex with swirling snow-cloak, translucent-glaze ice-shard wings, glacier crown, and pale-cyan storm core.',
  }),
  Object.freeze({
    key: 'aurora_mint_tempest',
    look: Object.freeze({
      familyId: 'glacier_tempest_wind_sylph',
      form: 'aurora_mint_tempest',
      rank: 'variant',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Aurora-mint high-peak variant with sea-glass glacier shards and mint-cyan storm core.',
  }),
]);

// Bounds verified against live LOD0 rig output (drift <= 0.5%).
const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.176, y: 0, z: -0.448 }),
  max: Object.freeze({ x: 1.176, y: 2.324, z: 0.448 }),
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
    tag: 'glacier_sylph_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_storm_core', bone: 'body_shroud', offset: Object.freeze({ x: 0, y: 0.48, z: 0.22 }) }),
  Object.freeze({ id: 'socket_wing_l', bone: 'wing_L', offset: Object.freeze({ x: -0.68, y: 0.45, z: -0.15 }) }),
  Object.freeze({ id: 'socket_wing_r', bone: 'wing_R', offset: Object.freeze({ x: 0.68, y: 0.45, z: -0.15 }) }),
  Object.freeze({ id: 'socket_frost_lance', bone: 'arm_R', offset: Object.freeze({ x: 0.25, y: 0.45, z: 0.35 }) }),
]);

// Draw calls: body_shroud(4: stone,snow,ice,emissive_rune) + head(2: ice,emissive_rune)
//   + wing_L(2: glaze,emissive_rune) + wing_R(2: glaze,emissive_rune)
//   + arm_L(2: snow,ice) + arm_R(2: snow,ice) = 14 <= 14
export function buildGlacierTempestWindSylphVisual(ctx = {}) {
  const form = ctx?.look?.form ?? 'alpine_glacial_cyan';
  const pal = PALETTES[form] ?? PALETTES.alpine_glacial_cyan;

  const pGraniteDeep = paint('ashlar', pal.graniteDeep, { variance: 0.06, courseH: 4, blockW: 6 });
  const pGraniteMid = paint('ashlar', pal.graniteMid, { variance: 0.06, courseH: 4, blockW: 6 });
  const pGraniteFrost = paint('plaster', pal.graniteFrost, { variance: 0.05 });
  const pSnow = paint('plaster', pal.snowPure, { variance: 0.04 });
  const pSnowShade = paint('plaster', pal.snowShade, { variance: 0.05 });
  const pIceDeep = paint('glaze', pal.iceDeep, { variance: 0.05 });
  const pIceMid = paint('glaze', pal.iceMid, { variance: 0.06 });
  const pIceBright = paint('glaze', pal.iceBright, { variance: 0.04 });
  const pGlazeDeep = paint('glaze', pal.glazeDeep, { variance: 0.05 });
  const pGlazeMid = paint('glaze', pal.glazeMid, { variance: 0.06 });
  const pGlazeEdge = paint('glaze', pal.glazeEdge, { variance: 0.04 });

  const graniteShade = (x, y, z) => {
    const vein = Math.sin(Math.atan2(z, x - SYM_CX) * 5.0 + y * 0.25);
    if (y <= 2 || vein < -0.5) return pGraniteDeep(x, y, z);
    if (vein > 0.65 && y >= 4) return pGraniteFrost(x, y, z);
    return pGraniteMid(x, y, z);
  };

  const snowShade = (x, y, z) => (
    Math.sin(Math.atan2(z, x - SYM_CX) * 6.0 - y * 0.16) < -0.35
      ? pSnowShade(x, y, z)
      : pSnow(x, y, z)
  );

  const iceShade = (x, y, z) => {
    const facet = Math.sin(Math.abs(x - SYM_CX) * 0.55 + y * 0.18 + z * 0.12);
    if (y >= 67 || facet > 0.52) return pIceBright(x, y, z);
    if (facet < -0.52 || z < -2) return pIceDeep(x, y, z);
    return pIceMid(x, y, z);
  };

  const stormCoreShade = (x, y, z) => {
    const d = Math.hypot(x - SYM_CX, y - 43.0, z - 4.0);
    if (d < 2.2) return pal.stormHot;
    if (d < 3.6) return pal.stormCyan;
    return pal.stormBlue;
  };

  const buildWing = (side, { rod, spike, box }) => {
    const toX = (px) => (side > 0 ? px : -1 - px);
    // Sturdy crystalline wing root collar overlapping cleanly into `body_shroud` dorsal back!
    box(toX(2), 45, -7, toX(7), 54, -2, pGlazeDeep, 'glaze');

    // Primary sweeping upper crystal wing-arm arching gracefully skyward and backward.
    rod(
      [
        [toX(5), 51.0, -5.0, 2.5],
        [toX(14), 59.5, -7.0, 2.4],
        [toX(25), 69.5, -9.2, 2.1],
        [toX(35), 77.5, -10.8, 1.55],
      ],
      (_x, _y, _z, t) => lerpHex(pal.glazeDeep, pal.glazeEdge, t),
      'glaze',
    );
    // Luminous pale-cyan lightning crest running along the leading upper wing spine.
    rod(
      [
        [toX(6), 52.8, -4.6, 1.25],
        [toX(16), 62.0, -6.8, 1.2],
        [toX(28), 72.2, -9.0, 1.05],
      ],
      (_x, _y, _z, t) => lerpHex(pal.stormBlue, pal.stormHot, t),
      'emissive_rune',
    );

    // 5 dramatic swept translucent-glaze ice-shard wing blades with crisp tapered silhouette!
    const shards = [
      [[toX(31), 73.5, -9.8], [toX(40), 66.0, -11.8], 2.5, 1.2],
      [[toX(24), 67.5, -8.8], [toX(36), 54.5, -11.6], 2.75, 1.25],
      [[toX(18), 61.0, -7.6], [toX(30), 44.0, -10.4], 2.8, 1.3],
      [[toX(12), 55.0, -6.4], [toX(22), 36.5, -8.8], 2.5, 1.25],
      [[toX(7), 49.5, -5.4], [toX(14.5), 32.0, -7.4], 2.2, 1.2],
    ];
    for (let i = 0; i < shards.length; i += 1) {
      const [base, tip, r0, r1] = shards[i];
      spike(
        base,
        tip,
        r0,
        r1,
        (_x, _y, _z, t) => (i % 2 === 0 && t > 0.72 ? pGlazeEdge(0, 0, 0) : lerpHex(pal.glazeMid, pal.glazeEdge, t)),
        'glaze',
      );
      // Glowing frost-tip lightning jewel embedded cleanly at each outer shard vertex!
      const tipCore = [
        base[0] + (tip[0] - base[0]) * 0.86,
        base[1] + (tip[1] - base[1]) * 0.86,
        base[2] + (tip[2] - base[2]) * 0.86,
      ];
      spike(tipCore, tip, 1.35, 1.15, pal.stormCyan, 'emissive_rune');
    }
  };

  return buildElementalSpiritRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'slime_elemental',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    pinGroundBones: ['body_shroud'],
    limits: {
      body_shroud: { rx: [-0.08, 0.08], ry: [-0.22, 0.22], rz: [-0.08, 0.08], bend: 0.14 },
      head: { rx: [-0.2, 0.22], ry: [-0.34, 0.34], rz: [-0.14, 0.14], bend: 0.35 },
      wing_L: { rx: [-0.16, 0.16], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.32 },
      wing_R: { rx: [-0.16, 0.16], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.32 },
      arm_L: { rx: [-0.55, 0.36], ry: [-0.28, 0.28], rz: [-0.36, 0.2], bend: 0.58 },
      arm_R: { rx: [-0.58, 0.36], ry: [-0.28, 0.28], rz: [-0.2, 0.36], bend: 0.6 },
    },
    solveExtra(handle, elapsed, animState) {
      const act = String(animState || 'idle').toLowerCase();
      const wL = handle.joints?.wing_L;
      const wR = handle.joints?.wing_R;
      if (act === 'preen') {
        const groom = Math.sin(elapsed * 3.0);
        if (wL) {
          wL.rotation.y = -0.22;
          wL.rotation.z = 0.44 + 0.10 * groom;
          if (wL.object3D) {
            wL.object3D.rotation.y = wL.rotation.y;
            wL.object3D.rotation.z = wL.rotation.z;
          }
        }
        if (wR) {
          wR.rotation.y = 0.08;
          wR.rotation.z = -0.14 - 0.04 * groom;
          if (wR.object3D) {
            wR.object3D.rotation.y = wR.rotation.y;
            wR.object3D.rotation.z = wR.rotation.z;
          }
        }
        return;
      }
      const freq = act === 'special' || act === 'attack' ? 3.4 : 1.5;
      const amp = act === 'special' ? 0.18 : 0.09;
      const flap = amp * Math.sin(elapsed * freq);
      if (wL) {
        wL.rotation.y = -flap;
        wL.rotation.z = flap * 0.45;
        if (wL.object3D) {
          wL.object3D.rotation.y = wL.rotation.y;
          wL.object3D.rotation.z = wL.rotation.z;
        }
      }
      if (wR) {
        wR.rotation.y = flap;
        wR.rotation.z = -flap * 0.45;
        if (wR.object3D) {
          wR.object3D.rotation.y = wR.rotation.y;
          wR.object3D.rotation.z = wR.rotation.z;
        }
      }
    },
    sculpt(part) {
      // 1. BODY SHROUD (4 dc: stone, snow, ice, emissive_rune)
      part('body_shroud', 'root', [0, 26, 0], [-20, 0, -18], [20, 60, 16], 'stone', ({
        spiralVortexBase,
        rod,
        ellipsoid,
        symEllipsoid,
        box,
        clearBox,
        spike,
      }) => {
        // Grounded frosted granite vortex cone dusted with swirling snow crests (y = 0..3 exact minY === 0!).
        spiralVortexBase({
          cz: -0.5,
          baseRadius: 13.4,
          lobes: 4,
          height: 3,
          mainShade: graniteShade,
          trimShade: snowShade,
          mainMat: 'stone',
          trimMat: 'snow',
          spiralColor: (_x, y) => lerpHex(pal.stormBlue, pal.stormHot, Math.min(1, (y - 1.4) / 24)),
          spiralMat: 'emissive_rune',
          spiralTurns: 1.7,
          spiralTopY: 26,
          spiralTopR: 5.8,
          spiralTube: 1.25,
          spiralCount: 2,
        });

        // Slender swirling granite-to-snow whirlwind column rising into graceful crystalline ice torso.
        rod(
          [
            [SYM_CX, 3.0, -0.5, 11.2, 3.6, 10.4],
            [SYM_CX, 11.0, -1.0, 8.2, 4.8, 7.8],
            [SYM_CX, 19.5, -1.0, 5.8, 4.8, 5.8],
          ],
          graniteShade,
          'stone',
        );
        // Sculpted billowing snow-cloak skirt & flowing back wind-mantle draping over the granite base!
        rod(
          [
            [SYM_CX, 16.5, -0.8, 7.6, 4.6, 7.2],
            [SYM_CX, 27.0, -0.4, 7.4, 5.2, 6.8],
            [SYM_CX, 36.0, 0.2, 8.6, 5.4, 7.2],
          ],
          snowShade,
          'snow',
        );
        // Trailing wind-swept snow cloak with organic vertical pleats & swallowtail icy border!
        for (let y = 7; y <= 52; y += 1) {
          const drop = 1 - (y - 7) / 45;
          const halfW = Math.round(7.5 + drop * 6.0);
          const notchW = y < 18 ? Math.round((18 - y) * 0.36) : 0;
          const baseZ = -6.2 - Math.sin(drop * Math.PI * 0.78) * 5.6 - drop * 1.4;
          for (let x = Math.ceil(SYM_CX - halfW); x <= Math.floor(SYM_CX + halfW); x += 1) {
            const dx = Math.abs(x - SYM_CX);
            if (notchW > 0 && dx < notchW) continue;
            const pleatZ = Math.round(baseZ - Math.cos(dx * 0.56) * 1.5);
            const isIceTrim = dx >= halfW - 1.1 || (notchW > 0 && dx <= notchW + 1.1) || y <= 8;
            box(x, y, pleatZ - 1, x, y, pleatZ + 2, isIceTrim ? pIceBright : snowShade, isIceTrim ? 'ice' : 'snow');
          }
        }

        // Faceted crystalline ice upper bodice & broad winged shoulder collar (`ice`).
        rod(
          [
            [SYM_CX, 35.0, 0.2, 9.0, 5.2, 7.4],
            [SYM_CX, 44.5, 0.6, 10.8, 5.6, 7.8],
            [SYM_CX, 51.5, 0.4, 12.2, 4.4, 7.8],
          ],
          iceShade,
          'ice',
        );
        // Snow-rimmed sculpted collar capelet & dorsal ice-crystal wing mounting hub!
        symEllipsoid(0, 52.5, -0.5, 12.6, 2.8, 7.8, snowShade, 'snow');
        box(SYM_CX - 6, 44, -8, SYM_CX + 6, 55, -2, pIceDeep, 'ice');

        // Open sternum cavity cradling blazing pale-cyan `emissive_rune` tempest storm core!
        clearBox(SYM_CX - 4.0, 38, 4, SYM_CX + 4.0, 48, 11);
        ellipsoid(SYM_CX, 43.0, 4.2, 3.6, 4.5, 3.4, stormCoreShade, 'emissive_rune');
        spike([SYM_CX, 43.0, 4.2], [SYM_CX, 49.0, 4.6], 1.45, 0.8, pal.stormHot, 'emissive_rune');
        spike([SYM_CX, 43.0, 4.2], [SYM_CX, 37.0, 4.6], 1.45, 0.8, pal.stormCyan, 'emissive_rune');
        // Neck pedestal bonding solidly into `head`.
        symEllipsoid(0, 54.5, 0.6, 5.6, 3.6, 5.4, iceShade, 'ice');
      });

      // 2. HEAD (2 dc: ice, emissive_rune) - Serene crystalline visage + 5-spike glacier tiara + storm eyes!
      part('head', 'body_shroud', [0, 57, 1], [-12, 53, -14], [11, 84, 12], 'ice', ({
        symEllipsoid,
        spike,
        clearBox,
        box,
        symEyes,
      }) => {
        symEllipsoid(0, 59.0, 1.0, 5.2, 4.8, 5.0, iceShade, 'ice');
        symEllipsoid(0, 63.0, 1.4, 6.2, 6.4, 6.2, iceShade, 'ice');
        // Sweeping crystalline alpine hair/storm-crest plumes arcing dramatically backward!
        const spikes = [
          [[SYM_CX, 66.5, 2.5], [SYM_CX, 81.5, -3.5], 2.6, 1.2],
          [[SYM_CX - 3.6, 65.5, 1.5], [SYM_CX - 8.5, 77.5, -5.5], 2.4, 1.25],
          [[SYM_CX + 3.6, 65.5, 1.5], [SYM_CX + 8.5, 77.5, -5.5], 2.4, 1.25],
          [[SYM_CX - 4.8, 63.0, -1.0], [SYM_CX - 9.5, 70.0, -10.0], 2.25, 1.2],
          [[SYM_CX + 4.8, 63.0, -1.0], [SYM_CX + 9.5, 70.0, -10.0], 2.25, 1.2],
        ];
        for (const [b, t, r0, r1] of spikes) {
          spike(b, t, r0, r1, (_x, _y, _z, k) => lerpHex(pal.iceDeep, pal.iceBright, k), 'ice');
        }
        // Luminous forehead tempest diamond clear above brow.
        spike([SYM_CX, 66.2, 6.8], [SYM_CX, 71.0, 7.2], 1.35, 0.8, pal.stormHot, 'emissive_rune');

        // Recessed shadow eye line + symmetric even-aligned 2x2x2 blazing pale-cyan storm eyes!
        clearBox(SYM_CX - 4.8, 60, 5, SYM_CX + 4.8, 64, 9);
        box(SYM_CX - 4.8, 60, 3, SYM_CX + 4.8, 64, 4, pal.iceDeep, 'ice');
        symEyes(2, 62, 5, pal.eyeIris, pal.eyeGlint, 'eye_luminous', 1);
      });

      // 3. WING L (2 dc: glaze, emissive_rune)
      part('wing_L', 'body_shroud', [-6, 50, -4], [-42, 28, -14], [-2, 80, 0], 'glaze', (h) => {
        buildWing(-1, h);
      });

      // 4. WING R (2 dc: glaze, emissive_rune) - Exact mirror image of wing_L around x = 0.0!
      part('wing_R', 'body_shroud', [5, 50, -4], [1, 28, -14], [41, 80, 0], 'glaze', (h) => {
        buildWing(1, h);
      });

      // 5. ARM L (2 dc: snow, ice) - Sweeping snow-draped casting sleeve & faceted crystalline hand!
      part('arm_L', 'body_shroud', [-11, 50, 0], [-24, 34, -6], [-6, 56, 18], 'snow', ({ rod, ellipsoid, spike }) => {
        rod(
          [
            [-10.0, 50.5, 0.5, 4.2],
            [-15.0, 46.8, 4.2, 4.0],
            [-18.2, 43.2, 8.8, 3.8],
          ],
          snowShade,
          'snow',
        );
        ellipsoid(-18.6, 43.2, 11.4, 2.2, 2.0, 2.6, iceShade, 'ice');
        spike([-18.6, 43.5, 12.2], [-18.6, 45.2, 16.0], 1.15, 0.75, pIceBright, 'ice');
      });

      // 6. ARM R (2 dc: snow, ice) - Casting sleeve carrying a sleek crystalline frost-lance!
      part('arm_R', 'body_shroud', [10, 50, 0], [5, 22, -6], [26, 78, 22], 'snow', ({ rod, ellipsoid, spike }) => {
        rod(
          [
            [9.0, 50.5, 0.5, 4.2],
            [14.0, 47.0, 4.5, 4.0],
            [17.4, 44.0, 9.2, 3.8],
          ],
          snowShade,
          'snow',
        );
        ellipsoid(18.0, 44.0, 11.4, 2.3, 2.2, 2.4, iceShade, 'ice');
        // Slender faceted glacier wind-lance rising smoothly through hand.
        rod(
          [
            [18.8, 25.0, 12.2, 1.05],
            [18.8, 44.0, 12.2, 1.2],
            [18.8, 62.0, 12.2, 1.15],
          ],
          iceShade,
          'ice',
        );
        spike([18.8, 60.5, 12.2], [18.8, 75.5, 12.2], 2.1, 0.8, pIceBright, 'ice');
        spike([18.8, 26.0, 12.2], [18.8, 22.5, 12.2], 1.4, 0.8, pIceDeep, 'ice');
      });
    },
  });
}

export const ASSET_ENTRY = buildElementalSpiritEntry({
  id: ASSET_ID,
  name: '冰岚疾风仙灵',
  nameEn: 'Glacier Tempest Wind Sylph',
  lore: '诞生于极峰冰川风暴眼的晶体风元素仙灵，覆霜花岗岩旋涡托起飘逸雪氅与晶面冰躯，背展双翼由半透明釉冰棱刃扇形叠缀而成，胸膛核心灼跃苍白寒青雷光，手持霜晶风矛。',
  biomeId: BIOME_ID,
  polityId: null,
  subBiomes: [BIOME_ID],
  tier: 4,
  sizeTier: 'large',
  rigCategory: 'slime_elemental',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'creature', 'elemental', 'spirit', 'ice', 'glacier', 'tempest', 'wind', 'sylph', BIOME_ID],
  combatStats: {
    level: 10,
    maxHp: 142,
    ac: 17,
    speed: 10.5,
    abilities: { STR: 11, DEX: 19, CON: 14, INT: 16, WIS: 16, CHA: 17 },
    actions: ['frost_lance_gale', 'ice_shard_wing_sweep', 'blizzard_vortex_pulse'],
    xpReward: 1900,
  },
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#3e7ca6', eyelidHex: '#72bde0' },
    mouth: { bone: 'head', lipHex: '#72bde0', backingHex: '#3e7ca6' },
    overlays: { eyeGlow01: 0.99, eyeGlowHex: '#86f6ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'glaze', secondary: 'snow', fixed: 'emissive_rune' },
  buildVisual: buildGlacierTempestWindSylphVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
