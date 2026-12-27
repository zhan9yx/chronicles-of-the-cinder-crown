/**
 * @file src/content/packs/fauna/village_companions_and_working_beasts/pet_tavern_ginger_hearth_cat.js
 * Ginger Tavern Hearth Cat (`pet_tavern_ginger_hearth_cat`).
 * Biomes: `wildflower_meadow`, `kingdom_morningstar` (vs = 0.017m).
 *
 * Cozy marmalade-ginger tabby tavern mouser cat companion
 * (`quadruped`, 10 solid bones + root, 14 drawCalls):
 * - Plump warm marmalade-ginger tabby trunk with rich cinnamon mackerel stripes
 *   and soft cream belly bib.
 * - Teal silk ribbon collar (`silk`) knotted neatly at the neck with a shiny
 *   brass jingle bell (`brass`) hanging proud under the chin.
 * - Wide round feline head with forehead "M" tabby markings, puffy cream
 *   whisker pads, coral-pink glossy nose (`glaze`), pointed pink-lined ears
 *   (`ear_L`, `ear_R`), and luminous emerald slit-pupil 4x4x2 `eye_cornea` eyes.
 * - Signature high upright question-mark curled striped tail (`tail_0`, `tail_1`)
 *   and dainty white-mittened paws grounded flat at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildVillageCompanionEntry,
  buildVillageCompanionRig,
  hash3,
} from './villageCompanionsRigKit.js';

export const ASSET_ID = 'pet_tavern_ginger_hearth_cat';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'kingdom_morningstar';
export const VOXEL_SIZE_METERS = 0.017;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'silk', 'brass', 'glaze', 'eye_cornea']);

export const COMPANION_LINK = Object.freeze({
  assetId: ASSET_ID,
  polityId: POLITY_ID,
  factionOrigin: 'kingdom_morningstar',
  schoolOrigin: 'hearth_tavern_guild',
  rarityTier: 1,
  climateTags: Object.freeze(['temperate', 'hearth', 'homestead']),
  subBiomes: Object.freeze(['wildflower_meadow', 'kingdom_morningstar']),
  companionPerk: Object.freeze({
    id: 'perk_hearth_cat_purr_aura',
    name: '炉畔呼噜',
    nameEn: 'Hearth Cat Purr Aura',
    effect: 'rest_recovery_and_pest_ward',
    magnitude: 0.15,
  }),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'felis_tavern_tabby',
  archetype: 'digitigrade_feline',
  intelligenceTier: 'Medium',
  dignityTier: 'CozyHearthMouser',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.24,
  moodTint: Object.freeze([0.24, 0.86, 0.45]),
});

// Bone-local meter coordinates relative to head pivot [1, 15, 7]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.085, 0.051, 0.136]),
      max: Object.freeze([-0.017, 0.119, 0.17]),
    }),
    center: Object.freeze([-0.051, 0.085, 0.153]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#2eb863',
    eyelidHex: '#a34a1c',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.017, 0.051, 0.136]),
      max: Object.freeze([0.085, 0.119, 0.17]),
    }),
    center: Object.freeze([0.051, 0.085, 0.153]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#2eb863',
    eyelidHex: '#a34a1c',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'feline',
  bendSign: -1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 2.8,
  sway: 0.052,
  lateral: 0.024,
  counter: 0.044,
  tailLag: 0.82,
  crestLag: 0.28,
  breathHz: 0.78,
  breath: 0.02,
  curiosity: 0.5,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.32,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'cat_ginger_marmalade',
    look: Object.freeze({ form: 'ginger_marmalade', biome: BIOME_ID }),
    summaryZh: '橘纹酒馆猫：果酱橘虎斑、奶白肚腩与手套、孔雀青丝带项圈与黄铜小铃',
  }),
  Object.freeze({
    id: 'cat_cream_calico',
    look: Object.freeze({ form: 'cream_calico', biome: BIOME_ID }),
    summaryZh: '奶油三花酒馆猫：暖米底毛、栗橘斑块、莓红丝带项圈与亮金小铃',
  }),
]);

const P_GINGER = Object.freeze({
  gingerDeep: paint('fur', 0xa64a17, { variance: 0.025 }),
  gingerMid: paint('fur', 0xd9792b, { variance: 0.028 }),
  gingerBright: paint('fur', 0xeda34a, { variance: 0.025 }),
  creamWarm: paint('fur', 0xf2dfc2, { variance: 0.02 }),
  creamWhite: paint('fur', 0xfaf0e1, { variance: 0.018 }),
  earPink: paint('fur', 0xe69f9c, { variance: 0.022 }),
  ribbonMain: paint('silk', 0x1e8f89, { variance: 0.022 }),
  ribbonDark: paint('silk', 0x125e5b, { variance: 0.022 }),
  bellBright: paint('metal', 0xf2c957, { variance: 0.02 }),
  bellMid: paint('metal', 0xc9962c, { variance: 0.024 }),
  bellSlot: 0x3b260b,
  nosePink: paint('glaze', 0xd97378, { variance: 0.018 }),
  noseHighlight: paint('glaze', 0xf0a3a8, { variance: 0.018 }),
  pawPad: 0xc27b7e,
  eyeIris: 0x269955,
  eyeLight: 0x67d484,
  eyeDark: 0x145730,
  eyePupil: 0x0b120d,
  eyeGlint: 0xfafff0,
});

const P_CALICO = Object.freeze({
  ...P_GINGER,
  gingerDeep: paint('fur', 0x5c3624, { variance: 0.026 }),
  gingerMid: paint('fur', 0xe0d1bd, { variance: 0.024 }),
  gingerBright: paint('fur', 0xd97a2e, { variance: 0.026 }),
  ribbonMain: paint('silk', 0x8f2848, { variance: 0.022 }),
  ribbonDark: paint('silk', 0x5e182e, { variance: 0.022 }),
  eyeIris: 0x7aad2c,
  eyeLight: 0xc0e364,
  eyeDark: 0x3c5914,
});

const CAT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.38], ry: [-0.66, 0.66], rz: [-0.3, 0.3], bend: 0.78 }),
  ear_L: jointLimits('ear', false, { rx: [-0.26, 0.26], ry: [-0.22, 0.22], rz: [-0.28, 0.22], bend: 0.38 }),
  ear_R: jointLimits('ear', false, { rx: [-0.26, 0.26], ry: [-0.22, 0.22], rz: [-0.22, 0.28], bend: 0.38 }),
  tail_0: jointLimits('tail', false, { rx: [-0.46, 0.46], ry: [-0.54, 0.54], rz: [-0.28, 0.28], bend: 0.72 }),
  tail_1: jointLimits('tail', false, { rx: [-0.5, 0.5], ry: [-0.6, 0.6], rz: [-0.32, 0.32], bend: 0.76 }),
});

function buildCatEar(sideSign, point, pal) {
  // Crisp pointed triangular feline ears tapering cleanly to a neat 1-vox rounded tip!
  for (let y = 21; y <= 29; y += 1) {
    const t = (y - 21) / 8;
    const cx = 0.5 + sideSign * (4.1 + t * 0.9);
    const cz = 10.6;
    const halfW = t >= 0.95 ? 0 : t >= 0.72 ? 1.0 : Math.max(1.2, (1.0 - t * 0.85) * 3.1);
    const iw = Math.floor(halfW);
    for (let u = -iw; u <= iw; u += 1) {
      const wx = Math.round(cx + u);
      const isEdge = iw === 0 || Math.abs(u) === iw || t > 0.68;
      const innerCol = isEdge
        ? (t > 0.7 ? pal.gingerDeep(wx, y, cz + 1) : pal.gingerMid(wx, y, cz + 1))
        : pal.earPink(wx, y, cz + 1);
      point(wx, y, cz + 1, innerCol, 'fur');
      point(wx, y, cz, t > 0.7 ? pal.gingerDeep(wx, y, cz) : pal.gingerBright(wx, y, cz), 'fur');
      if (t < 0.76) {
        point(wx, y, cz - 1, t > 0.6 ? pal.gingerDeep(wx, y, cz - 1) : pal.gingerMid(wx, y, cz - 1), 'fur');
      }
    }
  }
}

function attachCatMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run' || clip === 'prowl';
    const isExcited = clip === 'special' || clip === 'attack';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 10.2 : isMove ? 5.8 : 1.7;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isMove ? 0.014 * Math.abs(Math.sin(t * freq)) : 0);
        r.x = isSleep ? 0.14 : isMove ? 0.036 * Math.sin(t * freq * 2) : 0.018 * Math.sin(t * 1.5);
        r.y = isMove ? 0.055 * Math.sin(t * freq) : 0.018 * Math.sin(t * 1.1);
      } else if (name === 'head') {
        r.y = isSleep ? 0.34 : isExcited ? 0.24 * Math.sin(actionT * 3.5) : 0.16 * Math.sin(t * 1.2 + 0.3);
        r.x = isSleep ? 0.24 : isExcited ? -0.14 : 0.035 * Math.sin(t * 1.8);
        r.z = isExcited ? 0.16 * Math.sin(actionT * 2.4) : 0.05 * Math.cos(t * 1.2);
      } else if (name === 'ear_L' || name === 'ear_R') {
        const s = name === 'ear_L' ? -1 : 1;
        const flick = isExcited ? 0.22 * Math.sin(actionT * 8.0) : 0.06 * Math.sin(t * 2.6 + (s > 0 ? 1.0 : 0));
        r.z = s * flick;
      } else if (name === 'tail_0') {
        r.y = (isExcited ? 0.34 : isMove ? 0.22 : 0.18) * Math.sin(t * (isMove ? freq * 0.9 : 2.3));
        r.x = isSleep ? 0.38 : 0.08 * Math.sin(t * 1.8);
      } else if (name === 'tail_1') {
        r.y = (isExcited ? 0.44 : isMove ? 0.3 : 0.24) * Math.sin(t * (isMove ? freq * 0.9 : 2.3) - 0.85);
        r.x = isSleep ? 0.26 : 0.1 * Math.cos(t * 1.8);
      } else if (name.startsWith('leg_')) {
        const phase = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
        if (isMove) r.x = (clip === 'run' ? 0.36 : 0.24) * Math.sin(t * freq + phase);
        else r.x = isSleep ? 0.28 : 0.02 * Math.sin(t * 1.6 + phase);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildTavernGingerHearthCatVisual(ctx = {}) {
  const form = ctx.look?.form || 'ginger_marmalade';
  const pal = form === 'cream_calico' ? P_CALICO : P_GINGER;

  return buildVillageCompanionRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: CAT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachCatMotion,
    sculpt(part) {
      // 1. Cozy plump tabby hearth-cat torso, teal silk ribbon collar & gleaming brass jingle bell (3 draws)
      part('torso', 'root', [1, 11, 0], [-10, 5, -13], [11, 19, 13], 'fur', ({ ellipsoid, box }) => {
        for (let z = -10; z <= 8; z += 1) {
          const t = (z + 10) / 18;
          const rx = 5.3 + Math.sin(t * Math.PI) * 1.55;
          const ry = 4.9 + Math.sin(t * Math.PI) * 1.25;
          const cy = 10.6 + (t > 0.62 ? (t - 0.62) * 1.4 : 0);
          ellipsoid(0.5, cy, z, rx, ry, 1.05, (x, y, zz, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, zz);
            // Soft cream tavern-cat belly & chest bib
            if (ny < -0.26 || (t > 0.72 && Math.abs(nx) < 0.55 && ny < 0.25)) {
              return n > 0.45 ? pal.creamWhite(mx, y, zz) : pal.creamWarm(mx, y, zz);
            }
            if (form === 'cream_calico') {
              // Charming calico patches
              if (t > 0.16 && t < 0.54 && ny > 0.18) {
                return (mx > 2 && t > 0.34) ? pal.gingerBright(mx, y, zz) : pal.gingerDeep(mx, y, zz);
              }
              return ny > 0.55 ? pal.gingerBright(mx, y, zz) : pal.creamWhite(mx, y, zz);
            }
            // Crisp smooth mackerel tabby dorsal & flank stripes (low confetti)
            const isStripe = Math.sin((zz + Math.abs(nx) * 0.6) * 0.95) > 0.52 && ny > -0.1;
            if (ny > 0.72 && Math.abs(nx) < 0.24) return pal.gingerDeep(mx, y, zz);
            if (isStripe) return pal.gingerDeep(mx, y, zz);
            return ny > 0.15 ? pal.gingerMid(mx, y, zz) : pal.gingerBright(mx, y, zz);
          }, 'fur');
        }
        // Plush rounded cream chest puff
        ellipsoid(0.5, 11.4, 8.2, 4.9, 4.1, 2.4, (x, y, z) => (
          hash3(x, y, z) > 0.35 ? pal.creamWhite(x, y, z) : pal.creamWarm(x, y, z)
        ), 'fur');

        // Teal silk tavern ribbon collar wrapping neck base cleanly
        ellipsoid(0.5, 14.5, 7.6, 5.1, 2.1, 3.6, (x, y, z) => (
          y <= 13.6 ? pal.ribbonDark(x, y, z) : pal.ribbonMain(x, y, z)
        ), 'silk');
        // Ribbon knot front tab & proud spherical brass jingle bell (3x3x3 survives LOD1!)
        box(-3, 13, 10, 4, 14, 11, pal.ribbonMain, 'silk');
        ellipsoid(0.5, 11.6, 10.6, 1.85, 1.85, 1.85, (x, y, z) => {
          if (y === 11 && z >= 11.5 && Math.abs(x - 0.5) <= 1.2) return pal.bellSlot;
          return y >= 12.2 || z >= 11.8 ? pal.bellBright(x, y, z) : pal.bellMid(x, y, z);
        }, 'brass');
      });

      // 2. Plump wide round feline head, cream whisker pads, coral-pink nose & emerald slit 4x4x2 eyes (3 draws)
      part('head', 'torso', [1, 15, 7], [-10, 12, 2], [11, 26, 20], 'fur', ({ ellipsoid, clearBox, placeSymmetricEyePair }) => {
        // Short cozy neck seat inside silk ribbon collar
        ellipsoid(0.5, 15.2, 7.8, 4.5, 3.2, 3.1, (_x, y, z, _nx, ny) => (
          ny < -0.15 ? pal.creamWhite(0, y, z) : pal.gingerMid(0, y, z)
        ), 'fur');

        // Wide chubby rounded cat cranium (slightly fuller forward so eyes sit flush in cheek curve!)
        ellipsoid(0.5, 19.2, 11.4, 6.8, 5.2, 5.6, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          if (ny < -0.22) return ny < -0.45 ? pal.creamWhite(mx, y, z) : pal.creamWarm(mx, y, z);
          // Classic forehead tabby "M" stripes above eyes (cleanly behind front cornea!)
          if (z >= 14.0 && ny > 0.44 && Math.abs(nx) < 0.58) {
            const mStripe = Math.abs(mx - 1) <= 0.6 || (mx >= 3 && mx <= 4);
            if (mStripe) return pal.gingerDeep(mx, y, z);
          }
          if (ny > 0.52 && z < 15.0) return pal.gingerDeep(mx, y, z);
          if (form === 'cream_calico' && mx >= 4 && ny > 0.15) return pal.gingerBright(mx, y, z);
          if (form === 'cream_calico') return ny > 0.1 ? pal.creamWhite(mx, y, z) : pal.creamWarm(mx, y, z);
          return ny > 0.1 ? pal.gingerMid(mx, y, z) : pal.gingerBright(mx, y, z);
        }, 'fur');

        // Plump soft cheeks framing round kitty silhouette & eye outer edges cleanly
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 5.8, 17.8, 12.2, 2.3, 2.4, 2.6, (x, y, z, _nx, ny) => (
            ny > 0.35 ? pal.gingerBright(x, y, z) : pal.creamWhite(x, y, z)
          ), 'fur');
        }

        // Short puffy paired cream whisker pads (unmistakably feline!)
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 1.85, 16.9, 15.8, 2.0, 1.65, 1.9, pal.creamWhite, 'fur');
        }
        // Soft chin beneath whisker pads
        ellipsoid(0.5, 15.8, 15.4, 2.2, 1.25, 1.6, pal.creamWarm, 'fur');

        // Tiny glossy coral-pink feline button nose (2+ vox thick centered on cx=0.5)
        ellipsoid(0.5, 17.6, 17.5, 1.15, 0.95, 1.05, (_x, y) => (
          y >= 18 ? pal.noseHighlight(0, y, 17) : pal.nosePink(0, y, 17)
        ), 'glaze');

        // Clear flush front air pocket strictly in front of eye sockets so cranium never occludes cornea at LOD0/LOD1
        clearBox(-4, 18, 16, -1, 21, 18);
        clearBox(2, 18, 16, 5, 21, 18);

        // Luminous emerald slit-pupil feline eyes (4x4x2 bilateral cx=0.5 even-bin aligned!)
        placeSymmetricEyePair({
          xInnerEven: 2,
          yEven: 18,
          zEven: 14,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          pupilShape: 'slit',
          socketBackHex: 0x3b1f10,
          socketBackMat: 'fur',
          mat: 'eye_cornea',
        });
      });

      // 3-4. Cute upright pointed pink-lined feline ears mirrored around cx = 0.5 (2 draws)
      part('ear_L', 'head', [-4, 22, 10], [-10, 20, 6], [0, 32, 14], 'fur', ({ point }) => {
        buildCatEar(-1, point, pal);
      });
      part('ear_R', 'head', [5, 22, 10], [2, 20, 6], [11, 32, 14], 'fur', ({ point }) => {
        buildCatEar(1, point, pal);
      });

      // 5. Cheerful high upright striped tail base rising smoothly behind rump (1 draw)
      part('tail_0', 'torso', [1, 11, -9], [-4, 8, -19], [5, 23, -6], 'fur', ({ rod }) => {
        rod(
          [
            [0.5, 11.4, -8.8, 2.2],
            [0.5, 14.5, -13.2, 2.0],
            [0.5, 19.8, -14.8, 1.9],
          ],
          (x, y, z, t) => {
            const mx = x < 1 ? 1 - x : x;
            const ring = Math.floor(t * 5) % 2 === 1;
            return ring ? pal.gingerDeep(mx, y, z) : pal.gingerMid(mx, y, z);
          },
          'fur',
        );
      });

      // 6. Signature happy question-mark curled striped tail tip ending in soft cream puff (1 draw)
      part('tail_1', 'tail_0', [1, 20, -14], [-4, 18, -20], [5, 32, -7], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0.5, 19.6, -14.6, 1.9],
            [0.5, 25.0, -15.4, 1.85],
            [0.5, 28.4, -12.6, 1.8],
            [0.5, 27.2, -9.6, 1.65],
          ],
          (x, y, z, t) => {
            const mx = x < 1 ? 1 - x : x;
            if (t > 0.72) return pal.creamWhite(mx, y, z);
            const ring = Math.floor(t * 5) % 2 === 0;
            return ring ? pal.gingerDeep(mx, y, z) : pal.gingerBright(mx, y, z);
          },
          'fur',
        );
        ellipsoid(0.5, 26.8, -9.6, 1.8, 1.8, 1.8, pal.creamWhite, 'fur');
      });

      // 7-10. Neat nimble ginger legs with crisp white mitten paws grounded flat at y = 0..1 (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const fcx = 0.5 + s * 3.6;
        const bcx = 0.5 + s * 3.8;
        const xLo = s < 0 ? -8 : 1;
        const xHi = s < 0 ? 0 : 9;

        part(`leg_F${side}`, 'torso', [Math.round(fcx), 9, 5], [xLo, 0, 1], [xHi, 14, 10], 'fur', ({ ellipsoid, rod }) => {
          ellipsoid(fcx, 9.6, 5.2, 2.2, 2.8, 2.3, pal.gingerMid, 'fur');
          rod(
            [
              [fcx, 9.0, 5.2, 1.9],
              [fcx, 5.2, 5.0, 1.7],
              [fcx, 1.9, 5.6, 1.75],
            ],
            (x, y, z) => (y <= 4.0 ? pal.creamWhite(x, y, z) : Math.round(y) === 6 ? pal.gingerDeep(x, y, z) : pal.gingerBright(x, y, z)),
            'fur',
          );
          ellipsoid(fcx, 1.0, 6.0, 2.15, 1.35, 2.5, (x, y, z) => (
            y === 0 ? pal.pawPad : pal.creamWhite(x, y, z)
          ), 'fur');
        });

        part(`leg_B${side}`, 'torso', [Math.round(bcx), 10, -7], [xLo, 0, -12], [xHi, 15, -2], 'fur', ({ ellipsoid, rod }) => {
          ellipsoid(bcx, 10.2, -7.2, 2.4, 3.3, 2.9, (x, y, z) => (
            Math.round(y) === 11 ? pal.gingerDeep(x, y, z) : pal.gingerMid(x, y, z)
          ), 'fur');
          rod(
            [
              [bcx, 9.4, -6.8, 2.0],
              [bcx, 6.2, -5.2, 1.75],
              [bcx, 3.6, -7.8, 1.7],
              [bcx, 1.7, -7.0, 1.75],
            ],
            (x, y, z) => (y <= 4.0 ? pal.creamWhite(x, y, z) : Math.round(y) === 6 ? pal.gingerDeep(x, y, z) : pal.gingerBright(x, y, z)),
            'fur',
          );
          ellipsoid(bcx, 1.0, -6.6, 2.15, 1.35, 2.5, (x, y, z) => (
            y === 0 ? pal.pawPad : pal.creamWhite(x, y, z)
          ), 'fur');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildVillageCompanionEntry({
  id: ASSET_ID,
  name: '炉畔橘纹酒馆猫',
  nameEn: 'Ginger Tavern Hearth Cat',
  lore: '常年蜷睡在王国酒馆壁炉与面包房门廊的橘纹捕鼠猫。果酱橘虎斑毛皮下藏着软绵奶白肚腩与四只白手套，孔雀青丝带项圈缀着一颗清脆黄铜小铃，翠绿猫瞳灵动又傲娇。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['wildflower_meadow', 'kingdom_morningstar'],
  tier: 1,
  rarityTier: 1,
  rigCategory: 'quadruped',
  sizeTier: 'small_companion',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.136, y: 0, z: -0.306 }),
    max: Object.freeze({ x: 0.136, y: 0.527, z: 0.306 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'tavern_ginger_hearth_cat_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.18, y: 0, z: -0.34 }),
        max: Object.freeze({ x: 0.18, y: 0.56, z: 0.34 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 108,
  declaredVertices: 5200,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['pet', 'companion', 'village', 'homestead', 'tavern', 'cat', 'tabby', 'quadruped', BIOME_ID],
  combatStats: {
    level: 1,
    maxHp: 42,
    ac: 14,
    speed: 14.5,
    abilities: { STR: 6, DEX: 17, CON: 10, INT: 8, WIS: 14, CHA: 17 },
    actions: ['soft_paw_swat', 'hearth_purr', 'nimble_leap'],
    xpReward: 50,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.13, z: 0.12 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'collar_bell', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.01, z: 0.2 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#0b120d', eyelidHex: '#d67428' },
    mouth: { bone: 'head', lipHex: '#d97378', backingHex: '#3b1f10' },
    overlays: { eyeGlow01: 0.24, eyeGlowHex: '#7be895' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  companionLink: COMPANION_LINK,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 18, primary: 'fur', secondary: 'silk', fixed: 'brass' },
  buildVisual: buildTavernGingerHearthCatVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
