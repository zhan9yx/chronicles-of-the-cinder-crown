/**
 * @file src/content/packs/fauna/magical_spirits_and_elementals/crt_cinder_living_ember_djinn.js
 * Cinder Living Ember Djinn (`crt_cinder_living_ember_djinn`).
 * Biome: `cinder_charred_thicket` | Polity: `cinder_abyss_cult` (`vs = 0.030m`).
 *
 * Sculptural anatomy:
 * - Fierce volcanic fire-elemental efreeti rising from a grounded swirling
 *   basalt-and-cinder vortex cone pinned strictly at `minY === 0` (LOD0 & LOD1)
 *   via `slime_elemental` post-driver root-y grounding pin.
 * - ZERO static fluid materials: blazing molten-amber chest core, spiral ember
 *   tornado veins, eyes, flame crown, and curved scimitar blade all use
 *   `emissive_rune` graded from incandescent white-gold to deep ember orange.
 * - Ornate blackened-bronze (`forged_metal`) and antique-gold (`brass`)
 *   waist cinch plates, heavy wrist bracers, and upturned horned pauldrons.
 * - Angular charred-basalt visage (`stone`) with braided ember beard-crest,
 *   gilded horned forehead circlet, blazing curved flame crown, and symmetric
 *   even-aligned `2x2x2` glowing amber eyes.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  SYM_CX,
  buildElementalSpiritEntry,
  buildElementalSpiritRig,
  hash3,
  lerpHex,
} from './spiritElementalsRigKit.js';

export const ASSET_ID = 'crt_cinder_living_ember_djinn';
export const BIOME_ID = 'cinder_charred_thicket';
export const POLITY_ID = 'cinder_abyss_cult';
const VS = 0.03;

const MATERIAL_KEYS = Object.freeze(['stone', 'forged_metal', 'brass', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'elemental_cinder_efreeti',
  archetype: 'vortex_fire_djinn',
  intelligenceTier: 'High',
  dignityTier: 'CinderAbyssChampion',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: true,
  nightGlow: 0.99,
  moodTint: Object.freeze([1.0, 0.58, 0.12]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.12, 0.12, 0.12]),
      max: Object.freeze([-0.06, 0.18, 0.18]),
    }),
    center: Object.freeze([-0.09, 0.15, 0.15]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffaa1f',
    eyelidHex: '#2c2529',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.12, 0.12]),
      max: Object.freeze([0.12, 0.18, 0.18]),
    }),
    center: Object.freeze([0.09, 0.15, 0.15]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffaa1f',
    eyelidHex: '#2c2529',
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
  strideHz: 0.92,
  sway: 0.06,
  lateral: 0.028,
  counter: 0.075,
  breathHz: 0.5,
  breath: 0.015,
  curiosity: 0.16,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.4,
});

const PALETTES = Object.freeze({
  cinder_molten_amber: Object.freeze({
    basaltDeep: 0x1a171a,
    basaltMid: 0x2f292c,
    basaltAsh: 0x4b4244,
    bronzeDark: 0x2d241e,
    bronzeMid: 0x4e3c2f,
    brassTrim: 0xc9943d,
    brassBright: 0xefc062,
    fireHot: 0xfff7c8,
    fireMid: 0xffa61a,
    fireOuter: 0xdf420b,
    eyeIris: 0xffaa1f,
    eyeGlint: 0xfffad6,
  }),
  caldera_bluefire_efreet: Object.freeze({
    basaltDeep: 0x14171f,
    basaltMid: 0x252b38,
    basaltAsh: 0x3e475a,
    bronzeDark: 0x24262c,
    bronzeMid: 0x424752,
    brassTrim: 0xb98d59,
    brassBright: 0xe6be8a,
    fireHot: 0xf2ffff,
    fireMid: 0x52dcff,
    fireOuter: 0x1f6bff,
    eyeIris: 0x62e6ff,
    eyeGlint: 0xffffff,
  }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'cinder_molten_amber',
    look: Object.freeze({
      familyId: 'cinder_living_ember_djinn',
      form: 'cinder_molten_amber',
      rank: 'elite',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Volcanic efreeti rising from a grounded basalt-and-cinder vortex cone with blackened-bronze pauldrons and bracers, blazing molten-amber chest core, flame crown, and ember scimitar.',
  }),
  Object.freeze({
    key: 'caldera_bluefire_efreet',
    look: Object.freeze({
      familyId: 'cinder_living_ember_djinn',
      form: 'caldera_bluefire_efreet',
      rank: 'variant',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Superheated caldera blue-fire variant with ash-slate basalt crust and cyan-white furnace flame.',
  }),
]);

// Bounds verified against live LOD0 rig output (drift <= 0.5%).
const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.87, y: 0, z: -0.555 }),
  max: Object.freeze({ x: 0.87, y: 2.4, z: 0.555 }),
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
    tag: 'ember_djinn_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_scimitar_tip', bone: 'arm_R', offset: Object.freeze({ x: 0.35, y: 0.55, z: 0.42 }) }),
  Object.freeze({ id: 'socket_furnace_core', bone: 'body_shroud', offset: Object.freeze({ x: 0, y: 0.5, z: 0.24 }) }),
  Object.freeze({ id: 'socket_flame_crown', bone: 'head', offset: Object.freeze({ x: 0, y: 0.56, z: 0 }) }),
]);

// Draw calls: body_shroud(4: stone,forged_metal,brass,emissive_rune)
//   + head(3: stone,brass,emissive_rune)
//   + arm_L(3: stone,forged_metal,emissive_rune)
//   + arm_R(4: stone,forged_metal,brass,emissive_rune) = 14 <= 14
export function buildCinderLivingEmberDjinnVisual(ctx = {}) {
  const form = ctx?.look?.form ?? 'cinder_molten_amber';
  const pal = PALETTES[form] ?? PALETTES.cinder_molten_amber;

  const pBasaltDeep = paint('ashlar', pal.basaltDeep, { variance: 0.06, courseH: 4, blockW: 6 });
  const pBasaltMid = paint('ashlar', pal.basaltMid, { variance: 0.07, courseH: 4, blockW: 6 });
  const pBasaltAsh = paint('plaster', pal.basaltAsh, { variance: 0.06 });
  const pBronzeDark = paint('metal', pal.bronzeDark, { variance: 0.05 });
  const pBronzeMid = paint('metal', pal.bronzeMid, { variance: 0.06 });
  const pBrass = paint('metal', pal.brassTrim, { variance: 0.05 });
  const pBrassHi = paint('metal', pal.brassBright, { variance: 0.04 });

  const basaltShade = (x, y, z) => {
    const ridge = Math.sin(Math.atan2(z, x - SYM_CX) * 5.0 + y * 0.26);
    if (y <= 4 || ridge < -0.5) return pBasaltDeep(x, y, z);
    if (ridge > 0.65 && hash3(x, y, z, 7) > 0.52) return pBasaltAsh(x, y, z);
    return pBasaltMid(x, y, z);
  };

  const bronzeShade = (x, y, z) => (hash3(x, y, z, 29) > 0.55 ? pBronzeMid(x, y, z) : pBronzeDark(x, y, z));
  const brassShade = (x, y, z) => (hash3(x, y, z, 11) > 0.6 ? pBrassHi(x, y, z) : pBrass(x, y, z));

  const flameGradient = (t) => {
    if (t < 0.32) return lerpHex(pal.fireHot, pal.fireMid, t / 0.32);
    return lerpHex(pal.fireMid, pal.fireOuter, Math.min(1, (t - 0.32) / 0.68));
  };

  const chestCoreShade = (x, y, z) => {
    const d = Math.hypot(x - SYM_CX, y - 41.5, z - 5.2);
    if (d < 2.8) return pal.fireHot;
    if (d < 4.8) return pal.fireMid;
    return pal.fireOuter;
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
      body_shroud: { rx: [-0.08, 0.08], ry: [-0.26, 0.26], rz: [-0.08, 0.08], bend: 0.14 },
      head: { rx: [-0.22, 0.24], ry: [-0.36, 0.36], rz: [-0.14, 0.14], bend: 0.38 },
      arm_L: { rx: [-0.62, 0.38], ry: [-0.28, 0.28], rz: [-0.36, 0.22], bend: 0.64 },
      arm_R: { rx: [-0.65, 0.38], ry: [-0.32, 0.32], rz: [-0.22, 0.38], bend: 0.66 },
    },
    sculpt(part) {
      // 1. BODY SHROUD (4 dc: stone, forged_metal, brass, emissive_rune)
      part('body_shroud', 'root', [0, 26, 0], [-22, 0, -18], [22, 62, 16], 'stone', ({
        spiralVortexBase,
        rod,
        ellipsoid,
        symEllipsoid,
        box,
        clearBox,
        spike,
        ringArc,
      }) => {
        // Grounded swirling volcanic basalt-and-cinder vortex cone (predominantly dark charred basalt!).
        spiralVortexBase({
          cz: -0.5,
          baseRadius: 13.8,
          lobes: 5,
          height: 3,
          mainShade: basaltShade,
          trimShade: (x, y, z) => (hash3(x, y, z, 3) > 0.58 ? pal.fireOuter : pBasaltAsh(x, y, z)),
          mainMat: 'stone',
          trimMat: 'stone',
          spiralColor: (_x, y) => {
            const k = Math.max(0, Math.min(1, (y - 2) / 26));
            return k < 0.5 ? lerpHex(pal.fireOuter, pal.fireMid, k * 2) : lerpHex(pal.fireMid, pal.fireHot, (k - 0.5) * 0.9);
          },
          spiralMat: 'emissive_rune',
          spiralTurns: 1.5,
          spiralTopY: 24,
          spiralTopR: 7.4,
          spiralTube: 1.32,
          spiralCount: 2,
        });

        // Sculpted roaring tornado shaft widening upward into a mighty V-tapered efreeti chest.
        rod(
          [
            [SYM_CX, 3.0, -0.5, 11.4, 3.5, 10.6],
            [SYM_CX, 11.0, -1.0, 8.2, 5.0, 8.0],
            [SYM_CX, 19.5, -1.0, 6.2, 5.0, 6.2],
            [SYM_CX, 27.5, -0.5, 7.6, 5.0, 6.6],
            [SYM_CX, 36.0, 0.2, 10.8, 5.8, 7.8],
            [SYM_CX, 45.5, 0.4, 14.2, 6.2, 8.6],
            [SYM_CX, 51.5, 0.2, 15.2, 4.4, 8.4],
          ],
          basaltShade,
          'stone',
        );

        // Glowing ember lava-vein core wrapping the waist inside blackened-bronze cinch belt!
        ringArc({
          center: [SYM_CX, 26.5, -0.5],
          uAxis: [1, 0, 0],
          vAxis: [0, 0, 1],
          radiusU: 8.6,
          radiusV: 7.4,
          tubeRadius: 1.9,
          segments: 42,
          colorFn: bronzeShade,
          mat: 'forged_metal',
        });
        ringArc({
          center: [SYM_CX, 28.5, -0.5],
          uAxis: [1, 0, 0],
          vAxis: [0, 0, 1],
          radiusU: 9.0,
          radiusV: 7.8,
          tubeRadius: 1.25,
          segments: 42,
          colorFn: brassShade,
          mat: 'brass',
        });
        // Ornate front brass belt buckle medallion over glowing ember slit.
        box(SYM_CX - 3, 24, 6, SYM_CX + 3, 30, 8.5, brassShade, 'brass');
        box(SYM_CX - 1.5, 25.5, 7.5, SYM_CX + 1.5, 28.5, 9.2, pal.fireMid, 'emissive_rune');

        // Sculpted open chest furnace with dramatic angular V-chevron magma fissures & dark basalt rib framing!
        clearBox(SYM_CX - 5.5, 34, 4, SYM_CX + 5.5, 48, 12);
        ellipsoid(SYM_CX, 41.5, 4.4, 5.2, 6.2, 4.2, chestCoreShade, 'emissive_rune');
        // Sweeping angular basalt pectoral armor plates biting inward over the furnace window.
        for (const s of [-1, 1]) {
          rod(
            [
              [SYM_CX + s * 5.2, 34.0, 6.4, 2.3],
              [SYM_CX + s * 8.2, 41.0, 7.0, 2.6],
              [SYM_CX + s * 6.0, 48.0, 6.6, 2.4],
            ],
            basaltShade,
            'stone',
          );
          // Angular dark rib-bars crossing diagonally over upper furnace edge.
          spike([SYM_CX + s * 6.6, 44.0, 7.6], [SYM_CX + s * 2.2, 40.8, 7.6], 1.15, 0.9, pBasaltDeep, 'stone');
          // Ember fissure radiating up the flank ribs.
          spike([SYM_CX + s * 5.0, 41.5, 4.5], [SYM_CX + s * 11.5, 45.0, 2.0], 1.35, 0.9,
            (_x, _y, _z, t) => lerpHex(pal.fireMid, pal.fireOuter, t), 'emissive_rune');
        }

        // Layered horned blackened-bronze & brass djinn shoulder pauldrons (`forged_metal` + `brass`).
        for (const s of [-1, 1]) {
          symEllipsoid(s * 13.8, 50.5, 0.2, 6.2, 4.2, 6.8, bronzeShade, 'forged_metal');
          spike([SYM_CX + s * 13.5, 52.0, 0.0], [SYM_CX + s * 20.5, 59.5, -1.5], 2.4, 1.0, brassShade, 'brass');
          // Molten vent edge glowing beneath each upturned pauldron flange.
          spike([SYM_CX + s * 11.5, 49.5, 1.2], [SYM_CX + s * 17.5, 55.2, 0.0], 1.3, 0.8,
            (_x, _y, _z, t) => lerpHex(pal.fireMid, pal.fireOuter, t * 0.85), 'emissive_rune');
        }

        // Dramatic flared blackened-bronze collar gorget & sharp crimson-to-gold dorsal ember blades!
        ringArc({
          center: [SYM_CX, 52.0, -0.5],
          uAxis: [1, 0, 0],
          vAxis: [0, 0, 1],
          radiusU: 10.2,
          radiusV: 8.6,
          tubeRadius: 1.8,
          segments: 38,
          colorFn: brassShade,
          mat: 'brass',
        });
        for (const [fy, fz, tipY, tipZ] of [
          [48, -7, 56.5, -14],
          [41, -7.5, 47.5, -14.5],
          [34, -7, 38.5, -13],
        ]) {
          spike([SYM_CX, fy, fz], [SYM_CX, tipY, tipZ], 2.35, 1.2,
            (_x, _y, _z, t) => lerpHex(pal.fireOuter, pal.fireMid, t), 'emissive_rune');
        }
        // Dark volcanic upper-neck pedestal bonding smoothly into `head`.
        symEllipsoid(0, 54.0, 0.5, 6.8, 3.8, 6.2, basaltShade, 'stone');
      });

      // 2. HEAD (3 dc: stone, brass, emissive_rune) - Fierce efreeti visage + roaring jaw slit + flame crown!
      part('head', 'body_shroud', [0, 56, 2], [-12, 51, -12], [12, 80, 14], 'stone', ({
        symEllipsoid,
        rod,
        box,
        clearBox,
        spike,
        symEyes,
        ringArc,
      }) => {
        // Muscular neck seat & angular carved volcanic efreeti skull.
        symEllipsoid(0, 58.0, 1.5, 5.8, 5.2, 5.6, basaltShade, 'stone');
        symEllipsoid(0, 62.5, 1.8, 6.8, 6.6, 6.4, basaltShade, 'stone');
        // High angled cheek ridges & fierce projecting brow framing glowing eyes.
        for (const s of [-1, 1]) {
          box(SYM_CX + s * 4.5, 58.0, 4.5, SYM_CX + s * 7.2, 62.5, 7.6, basaltShade, 'stone');
          spike([SYM_CX + s * 2.5, 63.5, 6.5], [SYM_CX + s * 6.8, 65.8, 6.2], 1.5, 1.0, pBasaltAsh, 'stone');
        }
        // Dark stone nasal/upper-lip bridge separating eyes from fierce glowing horizontal ember maw slit!
        box(SYM_CX - 2.2, 58.2, 6.6, SYM_CX + 2.2, 60.0, 8.2, basaltShade, 'stone');
        box(SYM_CX - 2.8, 56.8, 6.2, SYM_CX + 2.8, 57.8, 7.6, pal.fireMid, 'emissive_rune');
        // Tapered charred-basalt efreeti goatee tucked strictly beneath jaw (zero beak/tongue illusion!).
        rod(
          [
            [SYM_CX, 56.2, 5.8, 2.2],
            [SYM_CX, 53.0, 5.4, 1.3],
          ],
          pBasaltDeep,
          'stone',
        );

        // Gilded-bronze horned forehead circlet above eyes (`y >= 65`).
        ringArc({
          center: [SYM_CX, 66.2, 1.8],
          uAxis: [1, 0, 0],
          vAxis: [0, 0, 1],
          radiusU: 7.1,
          radiusV: 6.9,
          tubeRadius: 1.35,
          segments: 34,
          colorFn: brassShade,
          mat: 'brass',
        });
        for (const s of [-1, 1]) {
          spike([SYM_CX + s * 6.2, 67.2, 3.0], [SYM_CX + s * 10.6, 73.5, -0.5], 1.65, 0.85, pBrassHi, 'brass');
        }

        // Roaring blazing molten-amber flame crown (5 dramatic curling tongues, 100% 6-connected!).
        const tongues = [
          [[SYM_CX, 67.5, 2.0, 3.2], [SYM_CX, 73.0, 0.5, 2.2], [SYM_CX, 78.2, -2.0, 1.0]],
          [[SYM_CX - 3.6, 67.0, 1.5, 2.4], [SYM_CX - 6.0, 72.2, -0.5, 1.7], [SYM_CX - 7.8, 76.0, -3.5, 0.9]],
          [[SYM_CX + 3.6, 67.0, 1.5, 2.4], [SYM_CX + 6.0, 72.2, -0.5, 1.7], [SYM_CX + 7.8, 76.0, -3.5, 0.9]],
          [[SYM_CX - 2.2, 66.5, -2.0, 2.4], [SYM_CX - 3.5, 72.0, -5.2, 1.6], [SYM_CX - 4.2, 75.0, -8.5, 0.9]],
          [[SYM_CX + 2.2, 66.5, -2.0, 2.4], [SYM_CX + 3.5, 72.0, -5.2, 1.6], [SYM_CX + 4.2, 75.0, -8.5, 0.9]],
        ];
        for (const nodes of tongues) {
          rod(nodes, (_x, _y, _z, t) => flameGradient(t), 'emissive_rune');
        }

        // Recessed shadow eye sockets + symmetric even-aligned 2x2x2 blazing amber eyes (clear forward!).
        clearBox(SYM_CX - 5.2, 59, 6, SYM_CX + 5.2, 63, 10);
        box(SYM_CX - 5.2, 59, 4, SYM_CX + 5.2, 63, 5, pal.basaltDeep, 'stone');
        symEyes(2, 60, 6, pal.eyeIris, pal.eyeGlint, 'eye_luminous', 1);
      });

      // 3. ARM L (3 dc: stone, forged_metal, emissive_rune) - Heavy muscular arm, bronze bracer & burning fist!
      part('arm_L', 'body_shroud', [-14, 49, 0], [-28, 28, -8], [-8, 56, 18], 'stone', ({
        rod,
        ellipsoid,
        spike,
      }) => {
        // Broad basalt bicep curving forward into fighting stance.
        rod(
          [
            [-13.0, 49.0, 0.5, 4.4],
            [-18.8, 43.0, 2.5, 3.8],
            [-21.2, 37.0, 7.2, 3.4],
          ],
          basaltShade,
          'stone',
        );
        // Glowing ember bicep fracture band.
        spike([-15.5, 46.5, 3.2], [-19.6, 40.5, 5.2], 1.25, 0.95,
          (_x, _y, _z, t) => flameGradient(0.2 + t * 0.5), 'emissive_rune');
        // Flared heavy blackened-bronze forearm bracer (`forged_metal`).
        rod(
          [
            [-20.8, 38.2, 6.2, 4.2],
            [-21.6, 35.2, 10.6, 4.6],
          ],
          bronzeShade,
          'forged_metal',
        );
        // Blazing clawed ember fist.
        ellipsoid(-21.8, 34.8, 13.5, 3.1, 2.8, 3.2, basaltShade, 'stone');
        for (const ox of [-23.4, -21.8, -20.0]) {
          spike([ox, 35.4, 14.5], [ox, 38.4, 16.5], 1.2, 0.8,
            (_x, _y, _z, t) => flameGradient(t), 'emissive_rune');
        }
      });

      // 4. ARM R (4 dc: stone, forged_metal, brass, emissive_rune) - Raised arm wielding curved flame-scimitar!
      part('arm_R', 'body_shroud', [14, 49, 0], [8, 28, -8], [34, 72, 24], 'stone', ({
        rod,
        ellipsoid,
        spike,
      }) => {
        rod(
          [
            [12.0, 49.0, 0.5, 4.4],
            [18.0, 44.5, 3.5, 3.8],
            [21.5, 41.5, 9.2, 3.4],
          ],
          basaltShade,
          'stone',
        );
        // Heavy blackened-bronze bracer with gilded brass cuff ring.
        rod(
          [
            [20.4, 42.2, 7.6, 4.1],
            [22.4, 41.2, 12.0, 4.4],
          ],
          bronzeShade,
          'forged_metal',
        );
        ellipsoid(22.4, 41.2, 12.8, 4.5, 4.5, 1.3, brassShade, 'brass');
        // Volcanic basalt fist gripping curved brass hilt.
        ellipsoid(23.0, 41.2, 14.8, 2.9, 2.8, 3.0, basaltShade, 'stone');
        // Ornate curved brass crossguard & pommel.
        rod([[23.0, 35.5, 14.8, 1.25], [23.0, 44.8, 15.2, 1.4]], brassShade, 'brass');
        rod([[19.2, 44.5, 15.2, 1.1], [23.0, 44.8, 15.2, 1.6], [26.8, 45.4, 15.2, 1.1]], pBrassHi, 'brass');
        // Sweeping broad curved cinder flame-scimitar blade (incandescent core -> fiery outer arc!).
        rod(
          [
            [23.2, 45.2, 15.2, 1.9, 1.6, 1.3],
            [25.6, 51.5, 16.5, 2.4, 1.8, 1.3],
            [28.5, 58.2, 18.2, 2.5, 1.7, 1.2],
            [29.8, 64.5, 19.6, 1.9, 1.3, 1.0],
            [28.0, 69.5, 20.6, 1.0, 0.9, 0.9],
          ],
          (_x, _y, _z, t) => flameGradient(Math.min(1, t * 0.85)),
          'emissive_rune',
        );
      });
    },
  });
}

export const ASSET_ENTRY = buildElementalSpiritEntry({
  id: ASSET_ID,
  name: '余烬炎灵魔神',
  nameEn: 'Cinder Living Ember Djinn',
  lore: '诞生于灰烬焦林地火裂隙的炽焰元素魔神，玄武岩与余烬旋成的涡流锥体牢牢扎根大地，黑青铜护臂与鎏金飞翼肩铠束缚着胸膛深处熊熊燃动的熔金火核，烈焰冠冕之下双目如炉，右手执起炽炎弯刀。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: [BIOME_ID, 'volcanic_cinder_badlands', 'caldera_rim'],
  tier: 4,
  sizeTier: 'large',
  rigCategory: 'slime_elemental',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 114,
  declaredVertices: 5850,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'creature', 'elemental', 'spirit', 'fire', 'ember', 'djinn', 'efreeti', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 11,
    maxHp: 172,
    ac: 16,
    speed: 9.0,
    abilities: { STR: 18, DEX: 15, CON: 18, INT: 14, WIS: 12, CHA: 17 },
    actions: ['cinder_scimitar_cleave', 'furnace_vortex_burst', 'ember_crown_flare'],
    xpReward: 2100,
  },
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1a171a', eyelidHex: '#2c2529' },
    mouth: { bone: 'head', lipHex: '#4b4244', backingHex: '#1a171a' },
    overlays: { eyeGlow01: 0.99, eyeGlowHex: '#ffaa1f' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'stone', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildCinderLivingEmberDjinnVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
