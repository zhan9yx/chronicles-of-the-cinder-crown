/**
 * @file src/content/packs/fauna/volcanic_and_obsidian_beasts/crt_cinder_obsidian_hellhound_alpha.js
 * Cinder Obsidian Hellhound Alpha (`crt_cinder_obsidian_hellhound_alpha`).
 * Biome: `cinder_charred_thicket` | Polity: `cinder_abyss_cult` (`vs = 0.03m`).
 *
 * Armored obsidian-plate volcanic dire hound (`quadruped`, 7 mesh bones, 12 drawCalls):
 * - Muscular charcoal-soot dire hound torso wrapped in a dramatic spiked ruff collar
 *   (`fur`), overlapping glossy obsidian dorsal and flank armor plates (`glaze`),
 *   and blazing ember-orange furnace dorsal vents & chest fissures (`emissive_rune`).
 * - Snarling roaring wolf skull with fiery open jaws & throat core (`emissive_rune`),
 *   glossy obsidian brow-helm, ivory-ash fangs, swept volcanic ear-horns (`glaze`),
 *   and symmetric even-aligned glowing amber eyes.
 * - Segmented obsidian whip-tail tipped with an ember flame spear (`glaze`, `emissive_rune`)
 *   and heavy digitigrade basalt legs ending in clawed paws grounded at y = 0..2 (`stone`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  SYM_CX,
  VOXEL_SIZE_METERS,
  anatomicalProfile,
  buildVolcanicBeastEntry,
  buildVolcanicBeastRig,
  hash3,
} from './volcanicBeastsRigKit.js';

export const ASSET_ID = 'crt_cinder_obsidian_hellhound_alpha';
export const BIOME_ID = 'cinder_charred_thicket';
export const POLITY_ID = 'cinder_abyss_cult';
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'glaze', 'stone', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'canid_volcanic_alpha',
  archetype: 'armored_quadruped',
  intelligenceTier: 'Cunning',
  dignityTier: 'CinderAbyssPackAlpha',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'SlitVertical',
  nocturnalDilate: true,
  nightGlow: 0.92,
  moodTint: Object.freeze([1.0, 0.46, 0.08]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.12, 0.36]),
      max: Object.freeze([-0.12, 0.18, 0.42]),
    }),
    center: Object.freeze([-0.15, 0.15, 0.39]),
    facing: Object.freeze([-0.35, 0, 0.94]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff7e14',
    eyelidHex: '#1b1822',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.12, 0.36]),
      max: Object.freeze([0.18, 0.18, 0.42]),
    }),
    center: Object.freeze([0.15, 0.15, 0.39]),
    facing: Object.freeze([0.35, 0, 0.94]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff7e14',
    eyelidHex: '#1b1822',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_bite',
  'attack_charge',
  'roar',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canine',
  bendSign: -1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Cunning',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'prowl',
  strideHz: 1.65,
  sway: 0.032,
  lateral: 0.015,
  counter: 0.04,
  tailLag: 0.68,
  crestLag: 0.22,
  breathHz: 0.44,
  breath: 0.012,
  curiosity: 0.22,
  windup: 0.36,
  strike: 0.14,
  recovery: 0.42,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'obsidian_ember_alpha',
    look: Object.freeze({ form: 'obsidian_ember', biome: BIOME_ID }),
    summaryZh: '黑曜烬火狼王：乌黑曜石重甲、炭灰刺鬣颈环、炽橙背脊熔孔与烈焰咆哮獠颚',
  }),
  Object.freeze({
    id: 'pyroclast_crimson_alpha',
    look: Object.freeze({ form: 'pyroclast_crimson', biome: 'volcanic_cinder_badlands' }),
    summaryZh: '绯炎碎屑狼王：焦岩青灰护甲、赤金炉火裂纹、深绯颈鬣与灼热玄武巨爪',
  }),
]);

const P_EMBER = Object.freeze({
  coatDark: paint('fur', 0x1c191f, { variance: 0.05 }),
  coatMid: paint('fur', 0x2d2931, { variance: 0.05 }),
  coatAsh: paint('fur', 0x45404a, { variance: 0.05 }),
  ruffTip: paint('fur', 0x5c5259, { variance: 0.04 }),
  obsCore: paint('glaze', 0x15131f, { variance: 0.04 }),
  obsPlate: paint('glaze', 0x262138, { variance: 0.05 }),
  obsEdge: paint('glaze', 0x463d5e, { variance: 0.05 }),
  fangBone: 0xd9cdb8,
  fangTip: 0xf0e8d8,
  basaltDark: paint('ashlar', 0x1f1d24, { variance: 0.05 }),
  basaltMid: paint('ashlar', 0x35323b, { variance: 0.05 }),
  basaltClaw: 0x141219,
  emberDeep: 0xcc370e,
  emberMid: 0xff7314,
  emberBright: 0xffb838,
  emberCore: 0xfff09c,
  eyeIris: 0xff8a18,
  eyeGlint: 0xfff5aa,
});

const P_CRIMSON = Object.freeze({
  ...P_EMBER,
  coatDark: paint('fur', 0x261a1d, { variance: 0.05 }),
  coatMid: paint('fur', 0x3b262a, { variance: 0.05 }),
  coatAsh: paint('fur', 0x593a3e, { variance: 0.05 }),
  ruffTip: paint('fur', 0x784f4a, { variance: 0.04 }),
  obsCore: paint('glaze', 0x1f151b, { variance: 0.04 }),
  obsPlate: paint('glaze', 0x38202c, { variance: 0.05 }),
  obsEdge: paint('glaze', 0x633c4c, { variance: 0.05 }),
  emberDeep: 0x991915,
  emberMid: 0xe6351c,
  emberBright: 0xff9438,
  emberCore: 0xffeb8c,
  eyeIris: 0xff5a22,
});

const HOUND_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.56], ry: [-0.54, 0.54], rz: [-0.28, 0.28], bend: 0.85 }),
  tail: jointLimits('tail', false, { rx: [-0.42, 0.44], ry: [-0.55, 0.55], rz: [-0.22, 0.22], bend: 0.68 }),
});

function buildHoundProfile() {
  return anatomicalProfile([
    { z: -21, cy: 27.5, rx: 4.4, ryTop: 4.8, ryBot: 4.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -13, cy: 28.5, rx: 7.4, ryTop: 7.6, ryBot: 6.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -4, cy: 27.2, rx: 6.2, ryTop: 6.8, ryBot: 5.2, station: ANATOMY_STATIONS.tucked_flank },
    { z: 6, cy: 29.0, rx: 8.6, ryTop: 9.0, ryBot: 8.6, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 14, cy: 31.2, rx: 9.6, ryTop: 10.4, ryBot: 9.4, station: ANATOMY_STATIONS.withers_crest },
    { z: 20, cy: 31.8, rx: 6.6, ryTop: 7.6, ryBot: 6.8, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function emberColor(x, y, z, pal) {
  const w = Math.sin(Math.floor(z / 2) * 0.9 + Math.floor(y / 2) * 0.7) * 0.5 + 0.5;
  if (w > 0.78) return pal.emberCore;
  if (w > 0.46) return pal.emberBright;
  if (w > 0.18) return pal.emberMid;
  return pal.emberDeep;
}

function drawClawedBasaltPaw(point, cx, cz, pal) {
  // Broad heavy basalt wolf paw grounded 3 vox thick (y = 0..2)
  for (let y = 0; y <= 4; y += 1) {
    const rX = y <= 2 ? 3.4 : 2.5;
    const rF = y <= 2 ? 5.2 : 3.2;
    const rB = y <= 2 ? 2.8 : 2.4;
    for (let z = Math.floor(cz - rB - 1); z <= Math.ceil(cz + rF + 1); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - rX - 1); x <= Math.ceil(cx + rX + 1); x += 1) {
        const dx = x - cx;
        if (Math.hypot(dx / rX, dz / rz) > 1.02) continue;
        // Bold separated basalt claw toes on front row while staying 2+ vox thick
        if (y <= 1 && dz >= 3.2 && Math.abs(Math.abs(dx) - 1.2) < 0.45) continue;
        const isClaw = y <= 1 && dz >= 3.6;
        const col = isClaw ? pal.basaltClaw : y >= 3 ? pal.basaltMid(x, y, z) : pal.basaltDark(x, y, z);
        point(x, y, z, col, 'stone');
      }
    }
  }
  // Curved obsidian dewclaw / talon tips protruding forward
  for (const dx of [-2, 0, 2]) {
    point(cx + dx, 0, cz + 5, pal.basaltClaw, 'stone');
    point(cx + dx, 1, cz + 5, pal.basaltClaw, 'stone');
  }
}

function attachHellhoundMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t, clip = 'idle', params = {}) => {
    const res = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    const head = handle.joints.head;
    const tail = handle.joints.tail;
    if (key === 'roar' && head) {
      head.rotation.x = -0.32 + Math.sin(t * 9.0) * 0.08;
      if (head.object3D) head.object3D.rotation.set(head.rotation.x, head.rotation.y, head.rotation.z);
    } else if (key === 'attack_bite' && head) {
      head.rotation.x = 0.24 * Math.sin(t * 7.5);
      if (head.object3D) head.object3D.rotation.set(head.rotation.x, head.rotation.y, head.rotation.z);
    }
    if (tail && key !== 'death') {
      tail.rotation.y += Math.sin(t * 3.8) * 0.16;
      if (tail.object3D) tail.object3D.rotation.set(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    }
    return res;
  };
}

export function buildCinderObsidianHellhoundAlphaVisual(ctx = {}) {
  const form = ctx.look?.form || 'obsidian_ember';
  const pal = form === 'pyroclast_crimson' ? P_CRIMSON : P_EMBER;
  const profile = buildHoundProfile();

  return buildVolcanicBeastRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: HOUND_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachHellhoundMotion,
    sculpt(part) {
      // 1. Torso: muscular charcoal body + spiked ruff collar + obsidian armor + dorsal ember vents
      part('torso', 'root', [0, 29, 0], [-18, 16, -24], [17, 48, 22], 'fur', ({ loft, symEllipsoid, spike, box, mirrorX }) => {
        loft(
          profile,
          -20,
          18,
          (x, y, z, v) => {
            if (v > 0.45) return { color: pal.coatDark(x, y, z), mat: 'fur' };
            if (v < -0.35) return { color: pal.coatAsh(x, y, z), mat: 'fur' };
            const tuft = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 19) > 0.78;
            return { color: tuft ? pal.coatAsh(x, y, z) : pal.coatMid(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Thick spiked charcoal ruff collar framing muscular shoulders & neck base
        symEllipsoid(0, 31.5, 16.5, 10.6, 10.2, 6.2, (x, y, z) => (
          y >= 36 ? pal.ruffTip(x, y, z) : z >= 18 ? pal.coatAsh(x, y, z) : pal.coatDark(x, y, z)
        ), 'fur');
        // Swept radiating charcoal ruff spikes (2+ vox thick!)
        for (const s of [-1, 1]) {
          for (const [ox, oy, oz, tx, ty, tz] of [
            [8.0, 36.0, 15.0, 14.5, 41.5, 11.0],
            [9.5, 31.0, 16.0, 15.5, 33.0, 12.0],
            [7.5, 25.5, 16.0, 13.5, 24.5, 12.5],
          ]) {
            spike(
              [SYM_CX + s * ox, oy, oz],
              [SYM_CX + s * tx, ty, tz],
              2.3,
              1.35,
              (_x, _y, _z, t) => (t > 0.6 ? pal.ruffTip : pal.coatDark),
              'fur',
            );
          }
        }
        // Central proud dorsal ruff mane spike cluster
        spike([SYM_CX, 40.0, 14.5], [SYM_CX, 46.5, 8.5], 2.5, 1.4, (_x, _y, _z, t) => (t > 0.6 ? pal.ruffTip : pal.coatDark), 'fur');

        // 4 overlapping glossy obsidian dorsal carapace armor plates (`glaze`) with dynamic alpha sweep
        const bands = [
          [11, 39.8, 10.4, 6.4, 3.8, 6.2],
          [3, 37.8, 9.6, 6.0, 4.0, 5.4],
          [-6, 35.8, 8.8, 5.6, 3.8, 4.4],
          [-14, 34.4, 8.0, 5.0, 3.6, 3.4],
        ];
        for (const [bz, by, bw, bh, bd, spH] of bands) {
          symEllipsoid(0, by, bz, bw, bh, bd, (x, y, z) => {
            const rim = Math.abs(x - SYM_CX) >= bw - 2.0 || z <= bz - bd + 1.5;
            return rim ? pal.obsEdge(x, y, z) : y >= by + bh - 2.0 ? pal.obsPlate(x, y, z) : pal.obsCore(x, y, z);
          }, 'glaze');
          // Swept jagged obsidian dorsal crest fin stepping dynamically from tall withers to croup
          spike(
            [SYM_CX, by + bh - 1.8, bz + 1.0],
            [SYM_CX, by + bh + spH, bz - 5.2],
            2.2,
            1.25,
            (_x, _y, _z, t) => (t > 0.55 ? pal.obsEdge : pal.obsPlate),
            'glaze',
          );
        }

        // Broad sculpted shoulder & haunch obsidian armor flank pauldrons
        for (const s of [-1, 1]) {
          symEllipsoid(s * 8.5, 32.0, 8.5, 3.2, 5.2, 5.6, (x, y, z) => (
            y >= 34 ? pal.obsEdge(x, y, z) : pal.obsPlate(x, y, z)
          ), 'glaze');
          symEllipsoid(s * 7.2, 29.0, -12.5, 2.8, 4.6, 5.0, (x, y, z) => (
            y >= 31 ? pal.obsEdge(x, y, z) : pal.obsPlate(x, y, z)
          ), 'glaze');
        }

        // Glowing ember-orange dorsal vents cleanly recessed between obsidian plates (2+ vox thick!)
        for (const [vz, vy] of [[7, 40.8], [-1.5, 38.8], [-10, 36.8]]) {
          box(-4, vy - 1, vz - 1, 3, vy + 2, vz + 1, (x, y, z) => emberColor(x, y, z, pal), 'emissive_rune');
          for (const px of [5, 7]) {
            const mx = mirrorX(px);
            box(Math.min(mx, mx), vy - 5, vz - 1, Math.max(mx, mx), vy - 2, vz + 1, (x, y, z) => emberColor(x, y, z, pal), 'emissive_rune');
            box(px, vy - 5, vz - 1, px, vy - 2, vz + 1, (x, y, z) => emberColor(x, y, z, pal), 'emissive_rune');
          }
        }
        // Blazing furnace sternum fissure glowing through chest ruff
        box(-3, 27, 20, 2, 34, 22, (x, y, z) => emberColor(x, y, z, pal), 'emissive_rune');
      });

      // 2. Head: fierce dire hound skull + roaring fiery jaws + obsidian brow helm & ear horns + symmetric eyes
      part('head', 'torso', [0, 34, 14], [-16, 26, 8], [15, 56, 38], 'fur', ({ sweep, symEllipsoid, spike, box, symEyes }) => {
        // Muscular arched wolf neck reaching aggressively forward
        sweep(
          [
            { x: SYM_CX, y: 33.0, z: 13.0, rx: 6.4, ry: 6.6 },
            { x: SYM_CX, y: 36.5, z: 18.0, rx: 5.8, ry: 5.8 },
            { x: SYM_CX, y: 39.0, z: 22.5, rx: 5.4, ry: 5.2 },
          ],
          (x, y, z) => ({
            color: y >= 39 ? pal.coatDark(x, y, z) : z >= 18 ? pal.coatAsh(x, y, z) : pal.coatMid(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Broad fierce wolf cranium + cheek fur flares
        symEllipsoid(0, 39.5, 24.5, 6.2, 5.2, 6.0, pal.coatMid, 'fur');
        for (const s of [-1, 1]) {
          spike([SYM_CX + s * 5.2, 37.5, 22.0], [SYM_CX + s * 10.5, 36.5, 17.5], 2.1, 1.3, pal.coatAsh, 'fur');
        }

        // Upper armored snarling snout (`fur` core + `glaze` obsidian nose bridge)
        sweep(
          [
            { x: SYM_CX, y: 39.2, z: 27.0, rx: 4.8, ry: 3.4 },
            { x: SYM_CX, y: 38.6, z: 32.0, rx: 3.6, ry: 2.6 },
            { x: SYM_CX, y: 38.2, z: 35.8, rx: 2.6, ry: 2.0 },
          ],
          (x, y, z) => ({ color: z >= 34 ? pal.coatDark(x, y, z) : pal.coatMid(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
        // Glossy obsidian brow helm & nasal ridge plate
        symEllipsoid(0, 43.2, 24.5, 6.0, 2.2, 5.4, (x, y, z) => (
          Math.abs(x - SYM_CX) >= 4.2 ? pal.obsEdge(x, y, z) : pal.obsPlate(x, y, z)
        ), 'glaze');
        box(-2, 41, 27, 1, 42, 34, pal.obsPlate, 'glaze');

        // Open roaring lower jaw (`fur`) exposing fiery furnace throat recessed behind bold fangs
        sweep(
          [
            { x: SYM_CX, y: 34.0, z: 24.5, rx: 4.2, ry: 2.2 },
            { x: SYM_CX, y: 31.8, z: 29.8, rx: 3.1, ry: 1.8 },
            { x: SYM_CX, y: 30.8, z: 34.0, rx: 2.2, ry: 1.6 },
          ],
          pal.coatDark,
          { capStart: true, capEnd: true },
        );
        // Deep molten-orange gullet core (rich deep red-orange mouth edge, bright core recessed deep!)
        box(-4, 33, 24, 3, 37, 30, (x, y, z) => (
          z <= 26 ? pal.emberCore : z <= 28 ? pal.emberBright : y >= 35 ? pal.emberMid : pal.emberDeep
        ), 'emissive_rune');
        box(-3, 34, 30, 2, 36, 31, pal.emberDeep, 'emissive_rune');
        // Bold interlocking ivory-ash fangs solidly anchored into upper and lower jaws (`glaze`)
        for (const s of [-1, 1]) {
          const fx = s < 0 ? -4 : 3;
          box(fx, 35, 32, fx + (s < 0 ? 1 : -1), 38, 33, pal.fangTip, 'glaze');
          box(fx, 31, 31, fx, 34, 33, pal.fangBone, 'glaze');
          box(s < 0 ? -5 : 4, 35, 29, s < 0 ? -4 : 3, 38, 30, pal.fangBone, 'glaze');
          // Swept sleek predatory obsidian wolf ear-horns flaring boldly back and slightly wide (LOD1-safe!)
          spike(
            [SYM_CX + s * 4.4, 42.5, 22.0],
            [SYM_CX + s * 11.4, 52.5, 13.5],
            2.7,
            1.55,
            (_x, _y, _z, t) => (t > 0.65 ? pal.obsEdge : t > 0.3 ? pal.obsPlate : pal.obsCore),
            'glaze',
          );
          // Smaller forward obsidian cheek-horn flaring beside jaw
          spike(
            [SYM_CX + s * 5.2, 40.5, 21.0],
            [SYM_CX + s * 10.6, 44.0, 15.0],
            2.1,
            1.4,
            pal.obsPlate,
            'glaze',
          );
        }
        // Central alpha crown crest horn
        spike([SYM_CX, 43.5, 22.0], [SYM_CX, 50.5, 14.5], 2.2, 1.45, pal.obsEdge, 'glaze');

        // Symmetric even-aligned glowing amber eyes shifted forward into z in {26..29} so dead-front LOD0 & LOD1 glare menacingly!
        symEyes(4, 38, 26, pal.eyeIris, pal.eyeGlint, 'eye_luminous', 2);
      });

      // 3. Segmented obsidian whip-tail ending in swept jagged ember flame-spear blade
      part('tail', 'torso', [0, 30, -19], [-6, 16, -46], [5, 42, -16], 'glaze', ({ sweep, spike, symEllipsoid }) => {
        sweep(
          [
            { x: SYM_CX, y: 29.0, z: -18.5, rx: 3.0, ry: 3.0 },
            { x: SYM_CX, y: 24.8, z: -26.5, rx: 2.5, ry: 2.4 },
            { x: SYM_CX, y: 23.8, z: -33.5, rx: 2.2, ry: 2.1 },
            { x: SYM_CX, y: 27.5, z: -39.0, rx: 2.0, ry: 1.9 },
          ],
          (x, y, z) => ({
            color: (Math.floor(z / 3) & 1) === 0 ? pal.obsEdge(x, y, z) : pal.obsCore(x, y, z),
            mat: 'glaze',
          }),
          { capStart: true, capEnd: true },
        );
        // Swept predatory ember flame arrowhead blade curving gracefully backward & up!
        symEllipsoid(0, 29.0, -40.5, 2.3, 2.4, 2.8, (_x, y, z) => (
          z <= -41 ? pal.emberBright : y >= 30 ? pal.emberMid : pal.emberDeep
        ), 'emissive_rune');
        spike([SYM_CX, 29.0, -40.0], [SYM_CX, 35.5, -44.8], 2.1, 1.25, (_x, _y, _z, t) => (
          t > 0.72 ? pal.emberCore : t > 0.35 ? pal.emberBright : pal.emberDeep
        ), 'emissive_rune');
      });

      // 4-7. Digitigrade armored basalt legs & clawed paws (`stone`, 4 draws)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const cx = SYM_CX + s * 8.0; // exact mirror: -8.5 and +7.5
        const xPivot = s < 0 ? -9 : 8;
        const xLo = s < 0 ? -14 : 2;
        const xHi = s < 0 ? -3 : 13;
        for (const [front, zBase] of [[true, 13], [false, -13]]) {
          const tag = (front ? 'F' : 'B') + side;
          part(`leg_${tag}`, 'torso', [xPivot, 25, zBase], [xLo, 0, zBase - 9], [xHi, 34, zBase + 9], 'stone', ({ limb, spike, point }) => {
            limb(
              [
                { x: cx, y: 29, z: zBase, rxLat: 4.0, rxMed: 3.4, rFront: 4.4, rBack: 4.8 },
                { x: cx, y: 20, z: zBase + (front ? 1.2 : -3.4), rxLat: 3.0, rxMed: 2.6, rFront: 3.2, rBack: 3.4 },
                { x: cx, y: 11, z: zBase + (front ? -0.6 : -2.6), rxLat: 2.6, rxMed: 2.4, rFront: 2.6, rBack: 2.8 },
                { x: cx, y: 4.2, z: zBase + 0.5, rxLat: 2.7, rxMed: 2.5, rFront: 2.8, rBack: 2.8 },
              ],
              (x, y, z) => ({
                color: y >= 22 ? pal.basaltMid(x, y, z) : pal.basaltDark(x, y, z),
                mat: 'stone',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Jagged obsidian knee/hock armor spur
            spike(
              [cx, front ? 19 : 13, zBase + (front ? 2.5 : -4.0)],
              [cx + s * 1.2, front ? 22 : 15, zBase + (front ? 5.2 : -7.0)],
              1.6,
              1.2,
              pal.basaltMid,
              'stone',
            );
            drawClawedBasaltPaw(point, Math.round(cx), zBase + 1, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildVolcanicBeastEntry({
  id: ASSET_ID,
  name: '灰烬黑曜地狱犬王',
  nameEn: 'Cinder Obsidian Hellhound Alpha',
  lore: '游荡于焦烬枯林与黑曜祭坛周边的深渊狼群头领，炭灰刺鬣颈环拱卫着重重黑曜石背甲，甲缝熔孔与咆哮獠颚吞吐炽橙炉火，玄武巨爪撕裂焦土。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: [BIOME_ID, 'volcanic_cinder_badlands', 'obsidian_altar_camp'],
  tier: 4,
  rigCategory: 'quadruped',
  sizeTier: 'large_volcanic_alpha_hound',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.51, y: 0, z: -1.245 }),
    max: Object.freeze({ x: 0.51, y: 1.62, z: 1.245 }),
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
      tag: 'hellhound_alpha_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.48, y: 0, z: -1.20 }),
        max: Object.freeze({ x: 0.48, y: 1.56, z: 1.20 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'creature', 'monster', 'volcanic', 'obsidian', 'hellhound', 'quadruped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 10,
    maxHp: 210,
    ac: 17,
    speed: 17.0,
    abilities: { STR: 20, DEX: 17, CON: 18, INT: 8, WIS: 14, CHA: 13 },
    actions: ['ember_jaw_rend', 'cinder_vent_burst', 'alpha_howl'],
    xpReward: 2400,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.16, z: 0.54 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'mouth_ember', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.04, z: 0.62 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#15131f', eyelidHex: '#262138' },
    mouth: { bone: 'head', lipHex: '#2d2931', backingHex: '#ff7314' },
    overlays: { eyeGlow01: 0.92, eyeGlowHex: '#ff8a18' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'glaze', secondary: 'fur', fixed: 'emissive_rune' },
  buildVisual: buildCinderObsidianHellhoundAlphaVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
