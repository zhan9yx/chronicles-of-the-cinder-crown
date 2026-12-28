/**
 * @file src/content/packs/fauna/primordial_biome_titans_and_beasts/crt_canyon_sunsteel_scarab_colossus.js
 * Canyon Sunsteel Scarab Colossus (`crt_canyon_sunsteel_scarab_colossus`).
 * Biome: `amber_canyon_badlands` (vs = 0.034m).
 *
 * Armored desert giant golden-and-lapis solar scarab beetle (`arachnid` /
 * `crustacean_arachnid`, 7 bones, 12 drawCalls):
 * - Massive domed lapis-lazuli glazed elytra wing-shells (`glaze`) framed by a
 *   gleaming sunsteel golden pronotum shield and central dorsal suture ridge
 *   (`brass`), inlaid with radiant amber solar glyphs (`emissive_rune`).
 * - Broad armored royal-bronze head centered on `HC = -0.5` brandishing towering
 *   curved twin rhinoceros-horn mandibles (`forged_metal` inner blades with
 *   sunsteel tips), lamellate golden antennae, and symmetric amber compound eyes
 *   (`emissive_rune`).
 * - Flared gilded rear pygidium sun-crest plate (`brass` + `glaze`).
 * - Six massive spiked heavy chitin legs split across `legs_FL` / `legs_FR`
 *   (front + middle pairs) and `legs_BL` / `legs_BR` (rear armored kicking pair),
 *   grounded solidly at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildPrimordialEntry,
  buildPrimordialRig,
} from './primordialsRigKit.js';

export const ASSET_ID = 'crt_canyon_sunsteel_scarab_colossus';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['brass', 'glaze', 'scale', 'forged_metal', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'scarabaeidae_solar_colossus',
  archetype: 'desert_armored_scarab_titan',
  attackFlavor: 'pincer_crush',
  intelligenceTier: 'Instinct',
  dignityTier: 'AmberCanyonApexColossus',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.88,
  moodTint: Object.freeze([1.0, 0.72, 0.2]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.34, 0.0, 0.238]),
      max: Object.freeze([-0.272, 0.068, 0.408]),
    }),
    center: Object.freeze([-0.306, 0.034, 0.323]),
    facing: Object.freeze([-0.35, 0.08, 0.93]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffae2b',
    eyelidHex: '#261e12',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.272, 0.0, 0.238]),
      max: Object.freeze([0.34, 0.068, 0.408]),
    }),
    center: Object.freeze([0.306, 0.034, 0.323]),
    facing: Object.freeze([0.35, 0.08, 0.93]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffae2b',
    eyelidHex: '#261e12',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.05,
  sway: 0.032,
  lateral: 0.024,
  counter: 0.04,
  tailLag: 0.35,
  crestLag: 0.16,
  breathHz: 0.32,
  breath: 0.01,
  curiosity: 0.2,
  windup: 0.44,
  strike: 0.2,
  recovery: 0.44,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'sunsteel_scarab_lapis_noon',
    look: Object.freeze({ form: 'lapis_noon', biome: BIOME_ID }),
    summaryZh: '赤峡曜金圣甲虫：曜金胸盾、青金石釉翅鞘、烈珀日纹与双弯犀角巨颚',
  }),
  Object.freeze({
    id: 'sunsteel_scarab_vermilion_dusk',
    look: Object.freeze({ form: 'vermilion_dusk', biome: 'red_mesa' }),
    summaryZh: '暮赤铜甲圣甲虫：赤铜太阳甲壳、深松石釉背甲、熔金符刻与黑铁锯颚',
  }),
]);

const P_LAPIS = Object.freeze({
  goldDeep: paint('metal', 0x7d581c, { variance: 0.04 }),
  goldMain: paint('metal', 0xc99632, { variance: 0.04 }),
  goldBright: paint('metal', 0xf0c95e, { variance: 0.03 }),
  lapisDeep: paint('glaze', 0x102247, { variance: 0.04 }),
  lapisMain: paint('glaze', 0x1c3f80, { variance: 0.05 }),
  lapisLit: paint('glaze', 0x3b6bc2, { variance: 0.04 }),
  chitinDark: paint('ashlar', 0x1e1812, { variance: 0.04, mortar: false }),
  chitinMid: paint('ashlar', 0x382a1d, { variance: 0.05, mortar: false }),
  chitinEdge: paint('ashlar', 0x61482c, { variance: 0.04, mortar: false }),
  steelDark: paint('metal', 0x262930, { variance: 0.04 }),
  steelEdge: paint('metal', 0x9aa4b5, { variance: 0.04 }),
  glyphCore: 0xfff0b3,
  glyphHalo: 0xffa61f,
  eyeCore: 0xfff7cc,
  eyeIris: 0xffae2b,
  pupilDark: 0x241403,
});

const P_VERMILION = Object.freeze({
  ...P_LAPIS,
  goldDeep: paint('metal', 0x63331b, { variance: 0.04 }),
  goldMain: paint('metal', 0xb35b32, { variance: 0.04 }),
  goldBright: paint('metal', 0xe6955a, { variance: 0.03 }),
  lapisDeep: paint('glaze', 0x0e2c33, { variance: 0.04 }),
  lapisMain: paint('glaze', 0x18525c, { variance: 0.05 }),
  lapisLit: paint('glaze', 0x388b94, { variance: 0.04 }),
  glyphCore: 0xfff2c2,
  glyphHalo: 0xff7b29,
  eyeIris: 0xff8f2e,
});

const SCARAB_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.16], ry: [-0.2, 0.2], rz: [-0.1, 0.1], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.34], ry: [-0.42, 0.42], rz: [-0.16, 0.16], bend: 0.56 }),
  tail: jointLimits('tail', false, { rx: [-0.22, 0.22], ry: [-0.26, 0.26], rz: [-0.12, 0.12], bend: 0.34 }),
});

function attachScarabMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run' || clip === 'attack_charge';
    const spd = clip === 'run' || clip === 'attack_charge' ? 7.2 : 4.2;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;

      if (name === 'torso') {
        if (isMove) {
          p.y += VS * 0.45 * Math.abs(Math.sin(t * spd));
          r.z = 0.03 * Math.sin(t * spd);
        } else if (clip === 'attack' || clip === 'special') {
          r.x = -0.14 * Math.sin(actionT * 5.2);
          p.y += VS * 0.55 * Math.sin(actionT * 5.2);
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.9));
          r.z = 0.52 * e;
          p.y -= VS * 4 * e;
        } else {
          r.x = 0.015 * Math.sin(t * 2.0);
        }
      } else if (name === 'head') {
        if (clip === 'attack' || clip === 'attack_charge') {
          r.x = -0.26 * Math.sin(actionT * 6.0);
        } else if (clip === 'special') {
          r.x = -0.3 * Math.sin(actionT * 4.2);
        } else {
          r.y = 0.1 * Math.sin(t * 1.4);
          r.x = 0.03 * Math.sin(t * 2.0);
        }
      } else if (name === 'tail') {
        r.x = 0.06 * Math.sin(t * 2.0);
      } else if (name.startsWith('legs_')) {
        const isFront = name.includes('_F');
        const phase = (isFront ? 0 : Math.PI * 0.7) + (side < 0 ? 0 : Math.PI);
        if (isMove) {
          r.y = 0.16 * Math.sin(t * spd + phase);
          r.z = side * 0.08 * Math.max(0, Math.cos(t * spd + phase));
        } else if (clip === 'sleep') {
          r.z = side * -0.06;
        } else {
          r.z = side * 0.018 * Math.sin(t * 2.0 + phase);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildCanyonSunsteelScarabColossusVisual(ctx = {}) {
  const form = ctx.look?.form || 'lapis_noon';
  const pal = form === 'vermilion_dusk' ? P_VERMILION : P_LAPIS;
  const HC = -0.5;

  return buildPrimordialRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'arachnid',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: SCARAB_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachScarabMotion,
    sculpt(part) {
      // 1. Massive domed royal lapis & sunsteel solar carapace with glowing amber solar glyphs (3 draws: brass, glaze, emissive_rune)
      part('torso', 'root', [0, 18, 0], [-24, 6, -34], [24, 42, 26], 'brass', ({ ellipsoid, point, box }) => {
        // Dark bronze armored ventral sternum grounding belly mass firmly between legs
        ellipsoid(0, 14.5, -2.0, 16.5, 6.2, 22.0, (x, y, z) => (
          y < 12 ? pal.goldDeep(x, y, z) : pal.goldMain(x, y, z)
        ), 'brass');

        // Sculpted golden domed pronotum shoulder shield (anterior collar z = 6..24)
        ellipsoid(0, 21.5, 14.0, 18.2, 11.4, 10.6, (x, y, z) => {
          const ridge = Math.abs(x) <= 1.2 && y > 26;
          const rim = z > 21.5 || Math.abs(x) > 15.8;
          if (y > 28 && Math.abs(x) >= 4 && Math.abs(x) <= 12 && z >= 10 && z <= 18 && (Math.abs(x) + Math.abs(z - 14)) % 6 <= 1) {
            return { color: pal.lapisMain(x, y, z), mat: 'glaze' };
          }
          return ridge || rim ? pal.goldBright(x, y, z) : pal.goldMain(x, y, z);
        }, 'brass');

        // Massive twin domed lapis-lazuli glazed elytra wing-cases with raised bronze chevron ribs & central golden suture!
        for (let z = -30; z <= 10; z += 1) {
          const zNorm = (z + 10) / 21.5;
          const w = 21.2 * Math.sqrt(Math.max(0.18, 1 - zNorm * zNorm * 0.78));
          const h = 15.6 * Math.sqrt(Math.max(0.22, 1 - zNorm * zNorm * 0.72));
          for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx += 1) {
            const xNorm = dx / Math.max(1, w);
            if (xNorm * xNorm > 1.0) continue;
            const archY = Math.sqrt(Math.max(0, 1 - xNorm * xNorm)) * h;
            const yTop = 18.5 + archY;
            const absX = Math.abs(dx);
            const isSuture = absX <= 1.5;
            const isPerimeter = Math.abs(xNorm) > 0.87 || z >= 8 || z <= -28;
            const chevronPhase = Math.sin((z + absX * 0.55) * 0.42);
            const isBronzeRib = chevronPhase > 0.82 && !isSuture && yTop > 22;

            // Fill inner shell solid slightly down so zero hollow artifacts appear
            for (let y = Math.floor(17.5 + archY * 0.55); y <= Math.ceil(yTop); y += 1) {
              const surf = y >= Math.floor(yTop) - 1;
              if (!surf) {
                point(dx, y, z, pal.goldDeep, 'brass');
              } else if (isSuture || isPerimeter) {
                point(dx, y, z, pal.goldBright(dx, y, z), 'brass');
              } else if (isBronzeRib) {
                point(dx, y, z, pal.goldMain(dx, y, z), 'brass');
              } else if (absX < 7 && z < 4 && z > -24) {
                point(dx, y, z, pal.lapisLit(dx, y, z), 'glaze');
              } else if (Math.abs(xNorm) > 0.65) {
                point(dx, y, z, pal.lapisDeep(dx, y, z), 'glaze');
              } else {
                point(dx, y, z, pal.lapisMain(dx, y, z), 'glaze');
              }
            }
          }
        }

        // Bold glowing amber solar glyphs inlaid symmetrically into BOTH elytra wing domes (flush +1 proud!)
        for (const s of [-1, 1]) {
          // Primary solar-disk glyph on upper wing-case
          for (let dz = -5; dz <= 5; dz += 1) {
            for (let dx = -4; dx <= 4; dx += 1) {
              const d = Math.hypot(dx / 3.8, dz / 4.8);
              if (d > 1.0 && (Math.abs(dx) > 1.2 || Math.abs(dz) > 6.5)) continue;
              const wx = s * 9 + dx;
              const wz = -10 + dz;
              const zNorm = (wz + 10) / 21.5;
              const w = 21.2 * Math.sqrt(Math.max(0.18, 1 - zNorm * zNorm * 0.78));
              const h = 15.6 * Math.sqrt(Math.max(0.22, 1 - zNorm * zNorm * 0.72));
              const xNorm = Math.min(0.95, Math.abs(wx) / Math.max(1, w));
              const surfY = Math.round(18.5 + Math.sqrt(Math.max(0, 1 - xNorm * xNorm)) * h);
              if (d <= 0.56 || (d >= 0.8 && d <= 1.02)) {
                box(wx, surfY - 1, wz, wx, surfY, wz, d <= 0.56 ? pal.glyphCore : pal.glyphHalo, 'emissive_rune');
              }
            }
          }
          // Twin flared glowing wing-chevron ray bars behind & ahead of the solar disk
          for (let k = 0; k <= 7; k += 1) {
            const wxF = s * (5 + k);
            const wzF = 1 - Math.round(k * 0.35);
            const wxB = s * (4 + k);
            const wzB = -20 + Math.round(k * 0.3);
            for (const [wx, wz] of [[wxF, wzF], [wxB, wzB]]) {
              const zNorm = (wz + 10) / 21.5;
              const w = 21.2 * Math.sqrt(Math.max(0.18, 1 - zNorm * zNorm * 0.78));
              const h = 15.6 * Math.sqrt(Math.max(0.22, 1 - zNorm * zNorm * 0.72));
              const xNorm = Math.min(0.95, Math.abs(wx) / Math.max(1, w));
              const surfY = Math.round(18.5 + Math.sqrt(Math.max(0, 1 - xNorm * xNorm)) * h);
              box(wx, surfY - 1, wz, wx, surfY, wz + 1, k % 2 === 0 ? pal.glyphCore : pal.glyphHalo, 'emissive_rune');
            }
          }
        }
        // Central dorsal sun-gem crest right along pronotum peak
        box(-2, 31, 12, 1, 33, 16, (x, y) => (Math.abs(x + 0.5) < 1 && y === 33 ? pal.glyphCore : pal.glyphHalo), 'emissive_rune');
      });

      // 2. Armored head centered on HC = -0.5 + towering curved twin rhinoceros-horn mandibles & glowing amber eyes (3 draws: brass, forged_metal, emissive_rune)
      part('head', 'torso', [0, 18, 21], [-22, 8, 16], [22, 50, 52], 'brass', ({ ellipsoid, rod, placeSymmetricEyePair }) => {
        // Broad sunsteel cranial armor shield strictly behind eye front z = 29..32
        ellipsoid(HC, 17.5, 25.0, 11.4, 6.2, 6.8, (x, y, z) => (
          Math.abs(x - HC) < 2.2 || y > 21.0 ? pal.goldBright(x, y, z) : pal.goldMain(x, y, z)
        ), 'brass');
        // Lower armored clypeus lip shelf
        ellipsoid(HC, 14.0, 29.0, 9.6, 3.2, 4.2, pal.goldDeep, 'brass');

        // Iconic twin towering curved rhinoceros-horn mandibles flared slightly outward to frame amber eyes cleanly!
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 8.2, 14.4, 28.2, 3.0],
              [HC + s * 13.0, 15.2, 36.2, 2.7],
              [HC + s * 12.2, 21.8, 43.8, 2.2],
              [HC + s * 8.6, 32.0, 47.2, 1.75],
              [HC + s * 5.0, 42.2, 44.5, 1.2],
            ],
            (_x, _y, _z, t) => (t > 0.72 ? pal.steelEdge : t > 0.25 ? pal.steelDark : pal.steelEdge),
            'forged_metal',
          );
          // Heavy golden collar flange around each horn-mandible socket
          ellipsoid(HC + s * 8.4, 14.4, 28.6, 3.4, 3.0, 2.8, pal.goldBright, 'brass');
          // Inner serrated forged-steel crusher tooth spurs facing inward
          rod(
            [
              [HC + s * 11.4, 17.6, 38.2, 1.5],
              [HC + s * 7.0, 17.8, 39.2, 1.1],
            ],
            pal.steelEdge,
            'forged_metal',
          );
          rod(
            [
              [HC + s * 10.4, 24.4, 44.2, 1.4],
              [HC + s * 6.6, 25.0, 44.6, 1.05],
            ],
            pal.steelEdge,
            'forged_metal',
          );
          // Fan-tipped scarab antennae curving outward beneath brow ridge
          rod(
            [
              [HC + s * 9.2, 18.0, 27.6, 1.25],
              [HC + s * 14.2, 19.6, 30.8, 1.1],
              [HC + s * 17.6, 19.2, 29.8, 1.5, 1.1, 1.6],
            ],
            pal.goldMain,
            'brass',
          );
        }

        // Bilateral even-aligned glowing amber compound eyes (`emissive_rune`, exact L/R mirror on x = -10..-9 and x = 8..9!)
        placeSymmetricEyePair({
          xEven: 8,
          yEven: 18,
          zEven: 28,
          width: 2,
          height: 2,
          depth: 5,
          face: 'z',
          mirrorAroundHalf: true,
          irisHex: pal.eyeIris,
          pupilHex: pal.pupilDark,
          glintHex: pal.eyeCore,
          mat: 'eye_luminous',
        });
      });

      // 3. Flared gilded rear pygidium sun-crest plate (2 draws: brass, glaze)
      part('tail', 'torso', [0, 17, -28], [-12, 10, -40], [12, 26, -24], 'brass', ({ ellipsoid }) => {
        ellipsoid(0, 16.5, -31.8, 9.6, 5.2, 4.6, (x, y, z) => (
          Math.abs(x) < 2.2 || y > 19.6 ? pal.goldBright(x, y, z) : pal.goldMain(x, y, z)
        ), 'brass');
        ellipsoid(0, 18.0, -33.6, 5.8, 3.0, 2.8, pal.lapisLit, 'glaze');
      });

      // 4-7. Six massive spiked heavy chitin legs grounded cleanly y = 0..2 (1 draw each: scale)
      // `legs_FL` / `legs_FR` hold front + middle pairs (4 legs), `legs_BL` / `legs_BR` hold hind pair (2 massive legs).
      const banks = [
        { name: 'legs_FL', side: -1, zList: [14, -2], zLo: -12, zHi: 28 },
        { name: 'legs_FR', side: 1, zList: [14, -2], zLo: -12, zHi: 28 },
        { name: 'legs_BL', side: -1, zList: [-18], zLo: -34, zHi: -8 },
        { name: 'legs_BR', side: 1, zList: [-18], zLo: -34, zHi: -8 },
      ];
      for (const bank of banks) {
        const s = bank.side;
        const xLo = s < 0 ? -34 : 10;
        const xHi = s < 0 ? -10 : 34;
        const midZ = bank.zList[0];
        part(bank.name, 'torso', [s * 15, 14, midZ], [xLo, 0, bank.zLo], [xHi, 26, bank.zHi], 'scale', ({ rod, box }) => {
          if (bank.zList.length > 1) {
            // Buried sternite bridge linking front + middle leg sockets into 1 single 6-connected component
            rod(
              bank.zList.map((z) => [s * 14.5, 14.0, z, 2.3]),
              pal.chitinDark,
              'scale',
            );
          }
          for (const z of bank.zList) {
            const zDir = z > 10 ? 1.0 : z < -10 ? -1.15 : 0.1;
            const reach = z < -10 ? 30.0 : z > 10 ? 27.5 : 29.0;
            const footZ = Math.round(z + zDir * 9.5);
            rod(
              [
                [s * 14.8, 14.2, z, 3.0],
                [s * 22.8, 19.6, z + zDir * 3.0, 2.7],
                [s * (reach - 1.5), 11.2, z + zDir * 7.2, 2.2],
                [s * reach, 2.0, footZ, 1.9],
              ],
              (_x, y, _z, t) => (y <= 3 ? pal.chitinDark : t > 0.3 && t < 0.65 ? pal.chitinEdge : pal.chitinMid),
              'scale',
            );
            // Bold beetle tibial armor spikes protruding outward along mid-leg!
            for (const frac of [0.38, 0.64]) {
              const sx = s * (24.0 + frac * 5.0);
              const sy = 15.0 - frac * 6.5;
              const sz = z + zDir * (4.0 + frac * 3.8);
              rod(
                [
                  [sx, sy, sz, 1.3],
                  [sx + s * 3.4, sy - 0.5, sz + zDir * 1.4, 0.9],
                ],
                pal.chitinEdge,
                'scale',
              );
            }
            // Heavy flat armored beetle tarsus pad grounded y = 0..1 ensuring LOD1 minY === 0!
            box(
              Math.round(s * (reach - 2.0)),
              0,
              footZ - 2,
              Math.round(s * (reach + 2.5)),
              1,
              footZ + 2,
              (x) => (Math.abs(x - s * (reach + 2)) < 1.2 ? pal.chitinEdge : pal.chitinDark),
              'scale',
            );
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildPrimordialEntry({
  id: ASSET_ID,
  name: '赤峡曜金甲虫巨像',
  nameEn: 'Canyon Sunsteel Scarab Colossus',
  lore: '横行于琥珀赤峡荒原的远古巨型日轮甲虫。青金石釉质翅鞘上镶嵌着炽烈琥珀日纹，厚重曜金胸盾下伸出双弯钢锯犀角巨颚，六条倒刺重甲足踏碎赤砂缓缓行进。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'red_mesa'],
  tier: 4,
  rigCategory: 'arachnid',
  sizeTier: 'colossal_armored_beetle',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.122, y: 0, z: -1.445 }),
    max: Object.freeze({ x: 1.122, y: 1.496, z: 1.445 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'sunsteel_scarab_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.122, y: 0, z: -1.445 }),
        max: Object.freeze({ x: 1.122, y: 1.496, z: 1.445 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'monster', 'mini_boss', 'primordial', 'desert', 'scarab', 'beetle', 'arachnid', BIOME_ID],
  discoveryMeta: Object.freeze({
    schemaVersion: 1,
    rarityTier: 4,
    provenanceEligible: true,
    familyId: 'fam_primordial_scarab_colossus',
    variantId: 'sunsteel_scarab_lapis_noon',
    biomeTags: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    climateTags: Object.freeze(['arid', 'badlands']),
    cultureTags: Object.freeze(['neutral_steppe_nomad_khanate']),
    sourceEventTags: Object.freeze(['overworld_apex_encounter']),
  }),
  combatStats: {
    level: 14,
    maxHp: 680,
    ac: 20,
    speed: 11.5,
    abilities: { STR: 24, DEX: 10, CON: 23, INT: 4, WIS: 14, CHA: 8 },
    actions: ['pincer_crush', 'solar_glyph_flare', 'carapace_ram'],
    xpReward: 4350,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.34, z: 0.72 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.08, z: -0.26 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#261e12', eyelidHex: '#c99632' },
    mouth: { bone: 'head', lipHex: '#382a1d', backingHex: '#1e1812' },
    overlays: { eyeGlow01: 0.88, eyeGlowHex: '#ffae2b' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 24, primary: 'brass', secondary: 'glaze', fixed: 'forged_metal' },
  buildVisual: buildCanyonSunsteelScarabColossusVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
